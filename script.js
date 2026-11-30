'use strict';

(() => {
  const $ = (selector) => document.querySelector(selector);
  const figures = window.FIGURES;
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

  let selectedFigure = figures[0];
  let dialogMode = 'figure';

  /* ------------------------------------------------------------------------
     1. Mobile menu, reading progress bar, header state & accurate scroll-spy
     ------------------------------------------------------------------------ */
  const menuToggle = $('.menu-toggle');
  const nav = $('#navigation');
  const header = $('#site-header');
  const progressBar = $('#scroll-progress');
  const headerLetterAction = $('#header-letter-action');

  function closeMenu() {
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(expanded));
    nav.classList.toggle('is-open', expanded);
  });

  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      menuToggle.focus();
    }
  });

  const sectionIds = ['overview', 'model', 'interactive', 'evidence', 'figures', 'letter'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  const navLinks = Array.from(nav.querySelectorAll('a'));

  function updateScrollState() {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / maxScroll))})`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 14);
    }

    const threshold = Math.max(140, window.innerHeight * 0.28);
    let activeId = sections[0]?.id || 'overview';
    if (scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
      activeId = 'letter';
    } else {
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= threshold) {
          activeId = section.id;
        }
      }
    }

    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });

    if (headerLetterAction) {
      headerLetterAction.classList.toggle('is-active', activeId === 'letter');
    }
  }

  let scrollScheduled = false;
  function onScroll() {
    if (scrollScheduled) return;
    scrollScheduled = true;
    requestAnimationFrame(() => {
      scrollScheduled = false;
      updateScrollState();
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollState();

  /* ------------------------------------------------------------------------
     2. Subtle progressive scroll-reveal
     ------------------------------------------------------------------------ */
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));
  if (!motionPreference.matches && 'IntersectionObserver' in window && revealNodes.length) {
    document.documentElement.classList.add('js-ready');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -32px 0px', threshold: 0.04 });

    revealNodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        node.classList.add('is-visible');
      } else {
        revealObserver.observe(node);
      }
    });
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     3. Safe text rendering for Cover Letter & Typeset Figure Legends
     ------------------------------------------------------------------------ */
  function paragraphNodes(text) {
    const fragment = document.createDocumentFragment();
    text.split(/\n\n+/).forEach((part) => {
      const p = document.createElement('p');
      part.split('\n').forEach((line, i) => {
        if (i) p.append(document.createElement('br'));
        p.append(document.createTextNode(line));
      });
      fragment.append(p);
    });
    return fragment;
  }

  function legendNodes(text) {
    const fragment = document.createDocumentFragment();
    const parts = text.split(/\n\n+/);
    parts.forEach((part, index) => {
      const p = document.createElement('p');
      if (index === 0) {
        p.append(document.createTextNode(part));
      } else {
        const pattern = /(^|\s)([a-k],)(?=\s)/g;
        let lastIndex = 0;
        let match;
        while ((match = pattern.exec(part)) !== null) {
          const prefixStart = match.index;
          const letterStart = prefixStart + match[1].length;
          if (letterStart > lastIndex) {
            p.append(document.createTextNode(part.slice(lastIndex, letterStart)));
          }
          const strong = document.createElement('strong');
          strong.className = 'legend-panel-letter';
          strong.textContent = match[2];
          p.append(strong);
          lastIndex = letterStart + match[2].length;
        }
        if (lastIndex < part.length) {
          p.append(document.createTextNode(part.slice(lastIndex)));
        }
      }
      fragment.append(p);
    });
    return fragment;
  }

  $('#letter-body').append(paragraphNodes(window.COVER_LETTER));
  $('#print-letter').addEventListener('click', () => window.print());

  const copyLetterButton = $('#copy-letter');
  if (copyLetterButton) {
    let copyTimeout = null;
    copyLetterButton.addEventListener('click', async () => {
      const text = window.COVER_LETTER;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          const area = document.createElement('textarea');
          area.value = text;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          area.remove();
        }
        copyLetterButton.textContent = 'Copied ✓';
        window.clearTimeout(copyTimeout);
        copyTimeout = window.setTimeout(() => {
          copyLetterButton.textContent = 'Copy text';
        }, 2200);
      } catch {
        copyLetterButton.textContent = 'Copy unavailable — use Download';
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Manuscript Figure Browser & Gallery Lightbox Dialog
     ------------------------------------------------------------------------ */
  const figureImage = $('#figure-image');
  const dialog = $('#image-dialog');
  const dialogTitle = $('#dialog-title');
  const dialogImage = $('#dialog-image');
  const dialogWrap = $('#dialog-image-wrap');
  const dialogNavGroup = $('#dialog-nav-group');
  const dialogZoom = $('#dialog-zoom');
  const dialogPdf = $('#dialog-pdf');
  const dialogHint = $('#dialog-hint');

  function selectFigure(id, updateLocation = false) {
    const figure = figures.find((f) => f.id === id);
    if (!figure) return;
    selectedFigure = figure;

    $('#figure-title').textContent = `${figure.label} · ${figure.title}`;
    if (figureImage.getAttribute('src') !== figure.image) {
      const clearSwitch = () => figureImage.classList.remove('is-switching');
      figureImage.classList.add('is-switching');
      figureImage.onload = clearSwitch;
      figureImage.onerror = clearSwitch;
      figureImage.src = figure.image;
      if (figureImage.complete) clearSwitch();
    }
    figureImage.alt = `${figure.label}: ${figure.title}`;

    const pdfLink = $('#figure-pdf');
    pdfLink.href = figure.pdf;
    pdfLink.replaceChildren(document.createTextNode(`Open ${figure.format || 'PDF'} `));
    const arrow = document.createElement('span');
    arrow.className = 'btn-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    pdfLink.append(arrow);
    pdfLink.setAttribute('aria-label', `Open ${figure.label} ${figure.format || 'PDF'}`);

    $('#figure-panel').setAttribute('aria-labelledby', `tab-${figure.id}`);
    $('#figure-legend').replaceChildren(legendNodes(figure.legend));

    $('#figure-tabs').querySelectorAll('button').forEach((button) => {
      const active = button.dataset.figure === id;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });

    if (updateLocation) history.replaceState(null, '', `#${id}`);
  }

  figures.forEach((figure, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'figure-tab';
    button.id = `tab-${figure.id}`;
    button.dataset.figure = figure.id;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', 'figure-panel');

    const label = document.createElement('span');
    label.textContent = figure.label;
    const title = document.createElement('strong');
    title.textContent = figure.short;

    button.append(label, title);
    button.addEventListener('click', () => selectFigure(figure.id, true));
    button.addEventListener('keydown', (event) => {
      let next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % figures.length;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + figures.length) % figures.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = figures.length - 1;
      else return;
      event.preventDefault();
      selectFigure(figures[next].id, true);
      $(`#tab-${figures[next].id}`).focus();
    });
    $('#figure-tabs').append(button);
  });

  function setDialogZoom(zoomed) {
    dialogWrap.classList.toggle('is-zoomed', zoomed);
    dialogZoom.setAttribute('aria-pressed', String(zoomed));
    dialogZoom.textContent = zoomed ? 'Fit to screen' : 'Zoom 150%';
    if (!zoomed) {
      dialogWrap.scrollTop = 0;
      dialogWrap.scrollLeft = 0;
    }
  }

  function renderDialogFigure() {
    dialogTitle.textContent = `${selectedFigure.label} · ${selectedFigure.title}`;
    dialogImage.src = selectedFigure.image;
    dialogImage.alt = `${selectedFigure.label}: ${selectedFigure.title}`;
    dialogPdf.href = selectedFigure.pdf;
    dialogNavGroup.hidden = false;
    if (dialogHint) dialogHint.textContent = 'Click image to toggle zoom · ← / → to browse figures · Escape to close';
    setDialogZoom(false);
  }

  function openFigure(id, panelButton = null) {
    if (id) selectFigure(id);
    if (panelButton) {
      dialogMode = 'panel';
      const panelImage = panelButton.querySelector('img');
      const label = selectedFigure.label + (panelButton.dataset.panel || '');
      const title = panelButton.closest('figure')?.querySelector('h3')?.textContent || selectedFigure.title;
      dialogTitle.textContent = `${label} · ${title}`;
      dialogImage.src = panelImage?.getAttribute('src') || selectedFigure.image;
      dialogImage.alt = panelImage?.alt || `${label}: ${title}`;
      dialogPdf.href = selectedFigure.pdf;
      dialogNavGroup.hidden = true;
      if (dialogHint) dialogHint.textContent = 'Click image to toggle zoom · Escape to close';
      setDialogZoom(false);
    } else {
      dialogMode = 'figure';
      renderDialogFigure();
    }

    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
  }

  function stepDialogFigure(delta) {
    if (dialogMode !== 'figure') return;
    const currentIndex = figures.findIndex((f) => f.id === selectedFigure.id);
    const nextIndex = (currentIndex + delta + figures.length) % figures.length;
    selectFigure(figures[nextIndex].id, false);
    renderDialogFigure();
  }

  $('#figure-image-button').addEventListener('click', () => openFigure());
  $('#enlarge-figure').addEventListener('click', () => openFigure());
  document.querySelectorAll('.open-figure').forEach((button) => {
    button.addEventListener('click', () => openFigure(button.dataset.figure, button.dataset.panel ? button : null));
  });
  document.querySelectorAll('[data-select-figure]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = link.dataset.selectFigure;
      selectFigure(targetId, true);
      $('#figures').scrollIntoView({ behavior: motionPreference.matches ? 'auto' : 'smooth' });
    });
  });

  $('#dialog-prev').addEventListener('click', () => stepDialogFigure(-1));
  $('#dialog-next').addEventListener('click', () => stepDialogFigure(1));
  dialogZoom.addEventListener('click', () => setDialogZoom(!dialogWrap.classList.contains('is-zoomed')));
  dialogImage.addEventListener('click', () => setDialogZoom(!dialogWrap.classList.contains('is-zoomed')));
  $('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.style.overflow = '';
    setDialogZoom(false);
  });
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
      dialog.close();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (!dialog.open || dialogMode !== 'figure') return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepDialogFigure(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepDialogFigure(1);
    }
  });

  function readHash() {
    const id = location.hash.slice(1);
    if (figures.some((f) => f.id === id)) {
      selectFigure(id);
      $('#figures').scrollIntoView({ behavior: 'instant' });
    }
  }
  selectFigure(figures[0].id);
  window.addEventListener('hashchange', readHash);
  if (location.hash.startsWith('#figure')) requestAnimationFrame(readHash);
})();
