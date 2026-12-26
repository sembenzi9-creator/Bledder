"""Tekent de naam als vectorlogo in de letter van elk ontwerp.
Gebruik: python3 preview/wordmark.py "Mois & Moi"   (na npm install, vanuit de map freshblade)"""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
N = os.path.join(root, 'preview/node_modules/')
V, F = '@fontsource-variable/', '@fontsource/'
FONTS = {
  '01-maandkleur': (V + 'grenze-gotisch/files/grenze-gotisch-latin-wght-normal.woff2', {'wght': 700}, str),
  '02-cover': (V + 'bodoni-moda/files/bodoni-moda-latin-standard-normal.woff2', {'wght': 600, 'opsz': 28}, str),
  '03-nacht': (F + 'italiana/files/italiana-latin-400-normal.woff2', {}, str),
  '04-kalender': (V + 'archivo/files/archivo-latin-standard-normal.woff2', {'wght': 800, 'wdth': 75}, str),
  '05-luid': (F + 'dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2', {}, str.upper),
  '06-stil': (V + 'albert-sans/files/albert-sans-latin-wght-normal.woff2', {'wght': 400}, str),
  '07-snoep': (F + 'bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2', {}, str),
  '08-kaartspel': (F + 'young-serif/files/young-serif-latin-400-normal.woff2', {}, str),
  '09-stijl': (V + 'big-shoulders/files/big-shoulders-latin-wght-normal.woff2', {'wght': 800}, str),
  '10-post': (F + 'reenie-beanie/files/reenie-beanie-latin-400-normal.woff2', {}, str),
  '11-boutique': (F + 'marcellus/files/marcellus-latin-400-normal.woff2', {}, str)}
for slug, (path, axes, case) in FONTS.items():
    font = TTFont(N + path)
    if axes: font = instancer.instantiateVariableFont(font, axes)
    gs, cmap, hmtx, upm = font.getGlyphSet(), font.getBestCmap(), font['hmtx'], font['head'].unitsPerEm
    x, d, box, k = 0, [], [1e9, 1e9, -1e9, -1e9], 1000 / upm
    for ch in case(sys.argv[1]):
        g = cmap[ord(ch)]
        t = (k, 0, 0, -k, x, 0)
        pen = SVGPathPen(gs, ntos=lambda v: ('%.1f' % v).rstrip('0').rstrip('.')); gs[g].draw(TransformPen(pen, t)); d.append(pen.getCommands())
        b = BoundsPen(gs); gs[g].draw(TransformPen(b, t))
        if b.bounds: box = [min(box[0], b.bounds[0]), min(box[1], b.bounds[1]), max(box[2], b.bounds[2]), max(box[3], b.bounds[3])]
        x += hmtx[g][0] * k
    vb = '%d %d %d %d' % (box[0] - 4, box[1] - 4, box[2] - box[0] + 8, box[3] - box[1] + 8)
    os.makedirs(f'{root}/designs/{slug}/snippets', exist_ok=True)
    open(f'{root}/designs/{slug}/snippets/wordmark.liquid', 'w').write(f'<svg class="wordmark" viewBox="{vb}" role="img" aria-label="{{{{ shop.name | escape }}}}" fill="currentColor"><path d="{"".join(d)}"/></svg>\n')
    print(slug, vb)
