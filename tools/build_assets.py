"""Refresh the main figure previews and PDFs from their saved exports."""
import argparse
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from PIL import Image

SITE = Path(__file__).resolve().parents[1]


def save_framework_panels():
    """Render the full figure and all three panels from the bundled PDF."""
    manifest = json.loads((SITE / 'docs' / 'asset-manifest.json').read_text())
    figure = next(asset for asset in manifest['assets'] if asset['figure'] == 'Figure 1')
    with TemporaryDirectory(prefix='micter-framework-') as directory:
        prefix = Path(directory) / 'page'
        subprocess.run([
            'pdftoppm', '-f', '1', '-l', '1', '-cropbox', '-scale-to',
            str(figure['render_edge']), '-png', '-singlefile',
            str(SITE / figure['pdf']), str(prefix),
        ], check=True)
        with Image.open(prefix.with_suffix('.png')) as rendered:
            image = rendered.convert('RGB')
    if list(image.size) != figure['render_size']:
        raise ValueError('Check the Figure 1 panel bounds against the new PDF dimensions.')
    for item in [figure, *figure['panels']]:
        source = image.crop(item['crop']) if 'crop' in item else image
        preview = source.resize(tuple(item['preview_size']), Image.Resampling.LANCZOS)
        preview.save(SITE / item['preview'], quality=94, method=6)


def save_result_figures():
    manifest = json.loads((SITE / 'docs' / 'asset-manifest.json').read_text())
    with TemporaryDirectory(prefix='micter-figure-render-') as directory:
        prefix = Path(directory) / 'page'
        for figure in manifest['assets']:
            if 'render_crop' not in figure:
                continue
            pdf_source = SITE / figure['source']
            subprocess.run([
                'pdftoppm', '-f', '1', '-l', '1', '-cropbox', '-scale-to',
                str(manifest['result_pdf_render_edge']), '-png', '-singlefile',
                str(pdf_source), str(prefix),
            ], check=True)
            with Image.open(prefix.with_suffix('.png')) as rendered:
                preview = rendered.convert('RGB').crop(figure['render_crop'])
            preview.thumbnail((2800, 2800), Image.Resampling.LANCZOS)
            preview.save(SITE / figure['preview'], quality=94, method=6)
            shutil.copy2(pdf_source, SITE / figure['pdf'])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--figure1-only', action='store_true')
    args = parser.parse_args()
    save_framework_panels()
    if not args.figure1_only:
        save_result_figures()
    print('Refreshed figure assets.')


if __name__ == '__main__':
    main()
