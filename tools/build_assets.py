"""Refresh the main figure previews and PDFs from their saved exports."""
import json
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from PIL import Image

SITE = Path(__file__).resolve().parents[1]
FIGURE1_EXPORT = SITE.parent / 'figures'
if not (FIGURE1_EXPORT / 'figure1_11.30.png').is_file():
    FIGURE1_EXPORT = SITE.parent / '投稿' / 'figures'


def save_figure(name, image_source, pdf_source):
    with Image.open(image_source) as source:
        image = source.convert('RGB')
    image.thumbnail((2800, 2800))
    image.save(SITE / 'assets' / 'figures' / f'{name}.webp', quality=94, method=6)
    shutil.copy2(pdf_source, SITE / 'assets' / 'pdfs' / f'{name}.pdf')


def save_framework_panels(image_source):
    manifest = json.loads((SITE / 'docs' / 'asset-manifest.json').read_text())
    figure = next(asset for asset in manifest['assets'] if asset['figure'] == 'Figure 1')
    with Image.open(image_source) as source:
        image = source.convert('RGB')
    for panel in figure['panels']:
        crop = image.crop(panel['crop'])
        crop.thumbnail((2200, 2200), Image.Resampling.LANCZOS)
        crop.save(SITE / panel['preview'], quality=94, method=6)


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
    figure1_image = FIGURE1_EXPORT / 'figure1_11.30.png'
    save_figure('figure1', figure1_image, FIGURE1_EXPORT / 'figure1_11.30.pdf')
    save_framework_panels(figure1_image)
    save_result_figures()
    print('Refreshed main figure previews and PDFs. Caption updates follow the manuscript.')


if __name__ == '__main__':
    main()
