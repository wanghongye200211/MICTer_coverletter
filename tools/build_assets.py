"""Refresh the main figure previews and PDFs from their saved exports."""
from pathlib import Path
import shutil
from PIL import Image

SITE = Path(__file__).resolve().parents[1]
FIGURE1_EXPORT = SITE.parent / '投稿' / 'figures'
RESULT_EXPORT = SITE.parent / 'MICTer图' / 'exports_20261113'
if not RESULT_EXPORT.exists():
    RESULT_EXPORT = SITE.parent / '投稿' / 'MICTer图' / 'exports_20261113'


def save_figure(name, image_source, pdf_source):
    with Image.open(image_source) as source:
        image = source.convert('RGB')
    image.thumbnail((2800, 2800))
    image.save(SITE / 'assets' / 'figures' / f'{name}.webp', quality=94, method=6)
    shutil.copy2(pdf_source, SITE / 'assets' / 'pdfs' / f'{name}.pdf')


def main():
    save_figure('figure1', FIGURE1_EXPORT / 'figure1_11.30.png', FIGURE1_EXPORT / 'figure1_11.30.pdf')
    for n in range(2, 7):
        name = f'figure{n}'
        save_figure(name, RESULT_EXPORT / 'png' / f'{name}.png', RESULT_EXPORT / 'pdf' / f'{name}.pdf')
    print('Refreshed main figure previews and PDFs. Caption updates follow the manuscript.')


if __name__ == '__main__':
    main()
