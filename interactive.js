'use strict';

(() => {
  const $ = (selector) => document.querySelector(selector);
  const datasets = (window.INTERACTIVE_DATASETS || []).filter(
    ({ data }) => data?.frames?.length && data?.observed?.length && data?.curve?.length
  );

  const panel = $('#explorer-panel');
  const status = $('#explorer-status');
  if (!panel) return;

  if (!datasets.length) {
    panel.hidden = true;
    if (status) {
      status.hidden = false;
      status.textContent = 'Interactive data could not be loaded.';
    }
    return;
  }
  if (status && datasets.length < window.INTERACTIVE_DATASETS.length) {
    status.hidden = false;
    status.textContent = 'Some interactive datasets could not be loaded.';
  }

  const tabs = $('#dataset-tabs');
  const slider = $('#time-slider');
  const play = $('#play');
  const canvas = $('#population-plot');
  const svg = $('#score-plot');
  const stageBadge = $('#stage-badge');
  const frameDay = $('#frame-day');
  const background = document.createElement('canvas');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

  const width = 640;
  const height = 410;
  const padLeft = 56;
  const padRight = 22;
  const padTop = 22;
  const padBottom = 54;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const svgNamespace = 'http://www.w3.org/2000/svg';
  const palette = [
    '#6e3f98', '#634ba3', '#535aa8', '#3c6ea3', '#278196',
    '#239686', '#42ab70', '#69bc53', '#95c938', '#becf2b', '#dfc624'
  ];
  const colors = palette.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  const boundsByDataset = new Map();

  let current;
  let timeMin;
  let timeMax;
  let bounds;
  let pixelRatio;
  let scoreX;
  let scoreY;
  let scoreReveal;
  let cursor;
  let cursorHalo;
  let cursorDot;
  let frameIndex = 0;
  let timer = null;

  function timeLabel(time) {
    return current.timeUnit === 'h'
      ? `${Number(time.toFixed(1))} h`
      : `Day ${Number(time.toFixed(3))}`;
  }

  function colorAt(time) {
    const span = timeMax - timeMin || 1;
    const t = Math.max(0, Math.min(1, (time - timeMin) / span));
    const position = t * (colors.length - 1);
    const low = Math.floor(position);
    const high = Math.min(low + 1, colors.length - 1);
    const frac = position - low;
    const rgb = colors[low].map((val, ch) => Math.round(val + (colors[high][ch] - val) * frac));
    return `rgb(${rgb.join(',')})`;
  }

  function getBounds({ key, data }) {
    if (boundsByDataset.has(key)) return boundsByDataset.get(key);
    let xmin = Infinity;
    let xmax = -Infinity;
    let ymin = Infinity;
    let ymax = -Infinity;

    function include(points) {
      for (const [x, y] of points) {
        if (x < xmin) xmin = x;
        if (x > xmax) xmax = x;
        if (y < ymin) ymin = y;
        if (y > ymax) ymax = y;
      }
    }

    include(data.observed);
    for (const frame of data.frames) include(frame.points);

    const xpad = (xmax - xmin) * 0.085 || 1;
    const ypad = (ymax - ymin) * 0.095 || 1;
    const padded = [xmin - xpad, xmax + xpad, ymin - ypad, ymax + ypad];
    boundsByDataset.set(key, padded);
    return padded;
  }

  function drawPoints(ctx, points, radius) {
    const [xmin, xmax, ymin, ymax] = bounds;
    const invX = plotW / (xmax - xmin);
    const invY = plotH / (ymax - ymin);
    const bottomY = padTop + plotH;
    for (const [x, y] of points) {
      const plotX = padLeft + (x - xmin) * invX;
      const plotY = bottomY - (y - ymin) * invY;
      ctx.beginPath();
      ctx.arc(plotX, plotY, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function buildBackground() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = background.width = width * pixelRatio;
    canvas.height = background.height = height * pixelRatio;

    const ctx = background.getContext('2d');
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    // Outer white frame + soft inner plot card
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#fafcfe';
    ctx.fillRect(padLeft, padTop, plotW, plotH);

    // Subtle interior grid
    ctx.strokeStyle = '#edf1f7';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    for (let i = 1; i <= 3; i++) {
      const gx = padLeft + (plotW * i) / 4;
      const gy = padTop + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(gx, padTop);
      ctx.lineTo(gx, padTop + plotH);
      ctx.moveTo(padLeft, gy);
      ctx.lineTo(padLeft + plotW, gy);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Observed background manifold
    ctx.fillStyle = 'rgba(156, 170, 190, 0.36)';
    drawPoints(ctx, current.data.observed, 1.85);

    // Architectural axes
    ctx.strokeStyle = '#d3dce8';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, padTop + plotH);
    ctx.lineTo(padLeft + plotW, padTop + plotH);
    ctx.stroke();

    // Axis titles
    ctx.fillStyle = '#47586e';
    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(current.axes[0], padLeft + plotW / 2, height - 13);
    ctx.save();
    ctx.translate(18, padTop + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(current.axes[1], 0, 0);
    ctx.restore();
  }

  function drawPopulation(frame) {
    if (pixelRatio !== Math.min(window.devicePixelRatio || 1, 2)) buildBackground();
    const ctx = canvas.getContext('2d');
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.drawImage(background, 0, 0, width, height);

    const color = colorAt(frame.time);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.14;
    drawPoints(ctx, frame.points, 4.3);
    ctx.globalAlpha = 0.88;
    drawPoints(ctx, frame.points, 2.5);
    ctx.globalAlpha = 1;

    const sampled = current.data.measurementTimes.some((t) => Math.abs(t - frame.time) < 1e-6);
    if (frameDay) {
      frameDay.textContent = timeLabel(frame.time);
      frameDay.style.color = color;
    }
    if (stageBadge) {
      stageBadge.textContent = sampled ? 'Sampled' : 'Interpolated';
      stageBadge.classList.toggle('is-interpolated', !sampled);
    }
    const frameNote = $('#frame-note');
    if (frameNote) {
      frameNote.textContent = `${frame.points.length} displayed reconstruction points · ${sampled ? 'sampled time' : 'unsampled time'}`;
    }
    canvas.setAttribute(
      'aria-label',
      `${frame.points.length} reconstructed points at ${timeLabel(frame.time)} on the fixed ${current.projection} reference, against ${current.data.observed.length} observed cells. ${sampled ? 'Measurements exist at this time.' : 'This time was not sampled.'}`
    );
    const keyDot = $('.reconstructed-key');
    if (keyDot) keyDot.style.background = color;
  }

  function svgElement(tag, attributes, text) {
    const element = document.createElementNS(svgNamespace, tag);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, String(value)));
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function renderScore() {
    const { score, data, timeTicks, timeUnit } = current;
    svg.replaceChildren();

    const plotRight = width - padRight;
    const plotBottom = padTop + plotH;
    const yCeiling = score.maximum * 1.04;

    scoreX = (t) => padLeft + ((t - timeMin) / (timeMax - timeMin || 1)) * plotW;
    scoreY = (v) => plotBottom - (v / yCeiling) * plotH;

    const defs = svgElement('defs', {});
    const areaGrad = svgElement('linearGradient', { id: 'score-area-grad', x1: '0', y1: '0', x2: '0', y2: '1' });
    areaGrad.append(
      svgElement('stop', { offset: '0%', 'stop-color': '#6d479d', 'stop-opacity': '0.20' }),
      svgElement('stop', { offset: '85%', 'stop-color': '#6d479d', 'stop-opacity': '0.03' }),
      svgElement('stop', { offset: '100%', 'stop-color': '#6d479d', 'stop-opacity': '0.00' })
    );
    const clip = svgElement('clipPath', { id: 'score-time-clip' });
    scoreReveal = svgElement('rect', { x: padLeft, y: 0, width: 0, height });
    clip.append(scoreReveal);
    defs.append(areaGrad, clip);
    svg.append(defs);

    // Soft interior backdrop
    svg.append(svgElement('rect', {
      x: padLeft, y: padTop, width: plotW, height: plotH,
      fill: '#fafcfe', rx: 2
    }));

    // Horizontal gridlines & Y ticks
    for (let value = 0; value <= score.maximum + 1e-9; value += score.tick) {
      const yPos = scoreY(value);
      svg.append(svgElement('line', {
        x1: padLeft, x2: plotRight, y1: yPos, y2: yPos,
        stroke: value === 0 ? '#d3dce8' : '#eaeff6',
        'stroke-width': value === 0 ? 1.1 : 1
      }));
      svg.append(svgElement('text', {
        x: padLeft - 10, y: yPos + 5,
        fill: '#56677d', 'text-anchor': 'end',
        'font-size': 13.5, 'font-family': 'ui-monospace, "SF Mono", Menlo, monospace'
      }, Number(value.toFixed(2))));
    }

    // Left axis hairline
    svg.append(svgElement('line', {
      x1: padLeft, x2: padLeft, y1: padTop, y2: plotBottom,
      stroke: '#d3dce8', 'stroke-width': 1.1
    }));

    // X ticks
    for (const tick of timeTicks) {
      if (tick < timeMin - 1e-9 || tick > timeMax + 1e-9) continue;
      const xPos = scoreX(tick);
      svg.append(svgElement('line', {
        x1: xPos, x2: xPos, y1: plotBottom, y2: plotBottom + 5,
        stroke: '#c6d1e0', 'stroke-width': 1
      }));
      svg.append(svgElement('text', {
        x: xPos, y: plotBottom + 22,
        fill: '#56677d', 'text-anchor': 'middle',
        'font-size': 13.5, 'font-family': 'ui-monospace, "SF Mono", Menlo, monospace'
      }, tick));
    }

    // Axis titles
    svg.append(svgElement('text', {
      x: padLeft + plotW / 2, y: height - 12,
      fill: '#47586e', 'text-anchor': 'middle',
      'font-size': 15, 'font-weight': 600,
      'font-family': '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
    }, `Time (${timeUnit})`));

    svg.append(svgElement('text', {
      transform: `translate(16,${padTop + plotH / 2}) rotate(-90)`,
      fill: '#47586e', 'text-anchor': 'middle',
      'font-size': 15, 'font-weight': 600,
      'font-family': '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif'
    }, score.heading));

    const curvePath = data.curve
      .map(([t, v], i) => `${i ? 'L' : 'M'}${scoreX(t).toFixed(2)},${scoreY(v).toFixed(2)}`)
      .join(' ');
    const startX = scoreX(data.curve[0][0]).toFixed(2);
    const endX = scoreX(data.curve.at(-1)[0]).toFixed(2);
    const areaPath = `${curvePath} L${endX},${plotBottom} L${startX},${plotBottom} Z`;

    // Faint full-course guide trace (gives instant spatial context & scrubbing target)
    svg.append(svgElement('path', {
      d: curvePath, fill: 'none',
      stroke: 'rgba(109, 71, 157, 0.22)',
      'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));

    // Progressive area & active score stroke clipped to current playback time
    svg.append(svgElement('path', {
      d: areaPath, fill: 'url(#score-area-grad)', 'clip-path': 'url(#score-time-clip)'
    }));
    svg.append(svgElement('path', {
      d: curvePath, fill: 'none', stroke: '#6d479d',
      'clip-path': 'url(#score-time-clip)',
      'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));

    // Cursor & glowing active dot
    cursor = svgElement('line', {
      x1: padLeft, x2: padLeft, y1: padTop, y2: plotBottom,
      stroke: '#155f7c', 'stroke-width': 1.25, 'stroke-dasharray': '3 4'
    });
    cursorHalo = svgElement('circle', {
      cx: padLeft, cy: scoreY(1), r: 9, fill: 'rgba(21, 95, 124, 0.14)'
    });
    cursorDot = svgElement('circle', {
      cx: padLeft, cy: scoreY(1), r: 5, fill: '#ffffff', stroke: '#6d479d', 'stroke-width': 2.6
    });
    svg.append(cursor, cursorHalo, cursorDot);
  }

  function updateScore(time) {
    const x = scoreX(time);
    scoreReveal.setAttribute('width', Math.max(0, x - padLeft));
    cursor.setAttribute('x1', x);
    cursor.setAttribute('x2', x);

    const { score, data: { curve } } = current;
    const available = time >= curve[0][0] - 1e-9 && time <= curve.at(-1)[0] + 1e-9;
    cursorDot.setAttribute('visibility', available ? 'visible' : 'hidden');
    cursorHalo.setAttribute('visibility', available ? 'visible' : 'hidden');

    if (!available) {
      $('#score-value').textContent = 'Unavailable';
      svg.setAttribute(
        'aria-label',
        `${score.heading} unavailable at ${timeLabel(time)}. Cached scores are available from ${timeLabel(curve[0][0])} to ${timeLabel(curve.at(-1)[0])}.`
      );
      return;
    }

    const clamped = Math.max(curve[0][0], Math.min(curve.at(-1)[0], time));
    const right = curve.findIndex(([sampleTime]) => sampleTime >= clamped);
    let value = curve[right][1];
    if (right > 0 && clamped < curve[right][0]) {
      const [leftTime, leftScore] = curve[right - 1];
      const [rightTime, rightScore] = curve[right];
      value = leftScore + ((rightScore - leftScore) * (clamped - leftTime)) / (rightTime - leftTime);
    }

    const y = scoreY(value);
    cursorHalo.setAttribute('cx', x);
    cursorHalo.setAttribute('cy', y);
    cursorDot.setAttribute('cx', x);
    cursorDot.setAttribute('cy', y);
    $('#score-value').textContent = `${score.symbol} = ${value.toFixed(2)}`;
    svg.setAttribute('aria-label', `${score.heading} through ${timeLabel(time)}, current value ${value.toFixed(2)}`);
  }

  function updateFrame(index) {
    frameIndex = Math.max(0, Math.min(index, current.data.frames.length - 1));
    const frame = current.data.frames[frameIndex];
    const label = timeLabel(frame.time);
    slider.value = frameIndex;
    slider.setAttribute('aria-valuetext', label);
    $('#time-output').textContent = label;
    drawPopulation(frame);
    updateScore(frame.time);
  }

  function stop() {
    window.clearInterval(timer);
    timer = null;
    play.textContent = '▶ Play';
    play.setAttribute('aria-label', 'Play population reconstruction');
  }

  function selectDataset(next) {
    stop();
    current = next;
    timeMin = next.data.frames[0].time;
    timeMax = next.data.frames.at(-1).time;
    bounds = getBounds(next);

    $('#explorer-title').textContent = next.title;
    $('#dataset-badge').textContent = next.badge;
    $('#observed-legend').textContent = next.observedLegend || 'All observed cells';
    $('#score-heading').textContent = next.score.heading;
    $('#score-legend').textContent = next.score.legend;
    $('#explorer-footnote').textContent = next.details;

    tabs.querySelectorAll('button').forEach((button) => {
      const active = button.dataset.dataset === next.key;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });

    panel.setAttribute('aria-labelledby', `tab-dataset-${next.key}`);
    slider.max = next.data.frames.length - 1;
    buildBackground();
    renderScore();
    updateFrame(0);
  }

  // Build 5 dataset switcher tabs
  datasets.forEach((entry, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'dataset-tab';
    button.id = `tab-dataset-${entry.key}`;
    button.dataset.dataset = entry.key;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', panel.id);
    button.textContent = entry.tab;

    button.addEventListener('click', () => selectDataset(entry));
    button.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % datasets.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + datasets.length) % datasets.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = datasets.length - 1;
      else return;
      event.preventDefault();
      selectDataset(datasets[next]);
      $(`#tab-dataset-${datasets[next].key}`).focus();
    });
    tabs.append(button);
  });

  // Direct pointer scrubbing on the score SVG syncs both plots
  let scrubbing = false;
  function scrubFromPointer(event) {
    const rect = svg.getBoundingClientRect();
    if (!rect.width) return;
    const viewX = ((event.clientX - rect.left) / rect.width) * width;
    const frac = Math.max(0, Math.min(1, (viewX - padLeft) / plotW));
    const targetTime = timeMin + frac * (timeMax - timeMin);
    const nearestIdx = current.data.frames.reduce(
      (best, frame, i) => (Math.abs(frame.time - targetTime) < Math.abs(current.data.frames[best].time - targetTime) ? i : best),
      0
    );
    stop();
    updateFrame(nearestIdx);
  }

  svg.addEventListener('pointerdown', (event) => {
    scrubbing = true;
    svg.setPointerCapture?.(event.pointerId);
    scrubFromPointer(event);
  });
  svg.addEventListener('pointermove', (event) => {
    if (scrubbing) scrubFromPointer(event);
  });
  svg.addEventListener('pointerup', () => { scrubbing = false; });
  svg.addEventListener('pointercancel', () => { scrubbing = false; });

  slider.addEventListener('input', () => {
    stop();
    updateFrame(Number(slider.value));
  });

  play.addEventListener('click', () => {
    if (timer !== null) {
      stop();
      return;
    }
    const lastFrame = current.data.frames.length - 1;
    if (frameIndex === lastFrame) updateFrame(0);
    play.textContent = 'Ⅱ Pause';
    play.setAttribute('aria-label', 'Pause population reconstruction');
    const [normalDelay, reducedDelay] = current.frameDelays || [100, 180];
    timer = window.setInterval(() => {
      updateFrame(frameIndex + 1);
      if (frameIndex === lastFrame) stop();
    }, motionPreference.matches ? reducedDelay : normalDelay);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });

  if (typeof IntersectionObserver === 'function') {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    }, { threshold: 0.1 }).observe(panel);
  }

  selectDataset(datasets[0]);
})();
