"""Zet de maanden onder de stenen: python kaart.py <F6-stenen.png> <uit.png>"""
import sys, json, os; MAP = os.path.dirname(os.path.abspath(__file__)); from PIL import Image, ImageDraw, ImageFont
im = Image.open(sys.argv[1]).convert('RGB'); W = im.size[0]; o = json.load(open(f'{MAP}/F6-stenen.json')); mm = W / (36 / 90 * o['afstand']); d = ImageDraw.Draw(im)
T = json.load(open(f'{MAP}/../../base/locales/nl.default.json')); M = 'Januari Februari Maart April Mei Juni Juli Augustus September Oktober November December'.split()
def zoek(x):
    if isinstance(x, dict):
        if 'm1' in x and x['m1'] == 'granaatrood': return x
        for v in x.values():
            r = zoek(v)
            if r: return r
K = zoek(T); a = ImageFont.truetype(f'{MAP}/marcellus.ttf', round(W * .0285)); b = ImageFont.truetype(f'{MAP}/cabin.ttf', round(W * .0185)); cx, cy = o['midden']
for h in o['hangers']:
    x = W / 2 + (h['J'][0] - cx) * mm; y = W / 2 - (h['J'][1] - cy - .96 * 2 * h['steen'] - 3.1 - 2.2) * mm; d.text((x, y), M[h['maand'] - 1], font=a, fill='#2b211a', anchor='mt'); d.text((x, y + W * .036), K[f"m{h['maand']}"], font=b, fill='#5a4c40', anchor='mt')
im.save(sys.argv[2])
