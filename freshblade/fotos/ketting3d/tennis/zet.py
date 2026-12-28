"""zet.py <map met gemaakte beelden> : zet de foto's van de tennisarmband klaar voor het voorbeeld (webp) en voor Shopify (jpg).

In de map staan hoofd/NN-goud.png en hoofd/NN-zilver.png (1400 x 1400), breed.png (2000 x 1400), rond/NN.png, pols.png,
dichtbij.png en twaalf-maanden.png. De vierkante foto's worden in de brede foto geplakt, met een zachte naad.
"""
import sys
from pathlib import Path

from PIL import Image

U = Path(sys.argv[1])
FB = Path(__file__).resolve().parents[3]
WEB, JPG, STENEN = FB / 'preview/img', FB / 'content/images', FB / 'designs/11-boutique/assets/tennis-stenen.webp'

breed = Image.open(U / 'breed.png').convert('RGB')
rand = Image.new('L', (1400, 1400), 255)
for x in range(30):
    v = int(255 * (x + .5) / 30)
    rand.paste(v, (x, 0, x + 1, 1400))
    rand.paste(v, (1399 - x, 0, 1400 - x, 1400))


def bewaar(foto, naam):
    foto.save(WEB / f'{naam}.webp', quality=82, method=5)
    foto.save(JPG / f'{naam}.jpg', quality=89, optimize=True, progressive=True)


for m in range(1, 13):
    for kleur in ('goud', 'zilver'):
        foto = breed.copy()
        foto.paste(Image.open(U / f'hoofd/{m:02d}-{kleur}.png').convert('RGB'), (300, 0), rand)
        bewaar(foto, f'tennis-{m:02d}-{kleur}')
for naam in ('pols', 'dichtbij', 'twaalf-maanden'):
    bewaar(Image.open(U / f'{naam}.png').convert('RGB'), f'tennis-{naam}')

strook = Image.new('RGBA', (1536, 128))
for m in range(1, 13):
    steen = Image.open(U / f'rond/{m:02d}.png').convert('RGBA')
    steen = steen.crop(steen.getchannel('A').getbbox()).resize((124, 124), Image.LANCZOS)
    strook.paste(steen, ((m - 1) * 128 + 2, 2), steen)
strook.save(STENEN, quality=90, method=5)
strook.save(JPG / 'tennis-stenen.png', optimize=True)
