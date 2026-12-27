"""Maakt productfoto's uit de echte foto's van de armband. Gebruik: python3 maak_fotos.py <uitvoermap> [pols bord beige set jaar kaart]
De vorm komt altijd uit een echte foto. Alleen de achtergrond (beige) of de steenkleur (pols, bord) verandert,
en die steenkleur wordt gemeten op de echte productfoto van die maand."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1]; WANT = sys.argv[2:] or ['pols', 'bord', 'beige', 'set', 'jaar', 'kaart']; os.makedirs(OUT, exist_ok=True)
MAAND = 'januari februari maart april mei juni juli augustus september oktober november december'.split()
load = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(np.float32) / 255
save = lambda a, n: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{OUT}/{n}.jpg', quality=92, subsampling=0)
lum = lambda a: a @ np.array([.299, .587, .114], np.float32)
def poly(shape, pts, soft=.8):
    k = 4; im = Image.new('L', (shape[1] * k, shape[0] * k)); ImageDraw.Draw(im).polygon([(x * k, y * k) for x, y in pts], fill=255)
    return nd.gaussian_filter(np.asarray(im.resize((shape[1], shape[0]), Image.BOX)).astype(np.float32) / 255, soft)
# stenen op de productfoto (1920 x 1920)
SQ = [(888, 1431), (975, 1442), (950, 1580), (868, 1565)]
DR = [(998, 1448), (1022, 1462), (1046, 1488), (1064, 1520), (1066, 1548), (1050, 1572), (1024, 1584), (998, 1576), (982, 1552), (976, 1520), (982, 1482)]
DROP = [(998, 1446), (1020, 1461), (1045, 1487), (1064, 1518), (1070, 1548), (1061, 1571), (1041, 1584), (1018, 1590), (992, 1584), (978, 1558), (974, 1520), (981, 1480)]  # ruimer, voor het uitknippen
bron = {}
def src(m):
    if m not in bron: bron[m] = load(f'{H}/bron/{m:02d}.jpg')
    return bron[m]
def ramp(m, pts):
    """Kleuren van een steen, van donker naar licht."""
    a = src(m); px = a[poly(a.shape, pts, .1) > .95]; px = px[np.argsort(lum(px))][:int(len(px) * .94)]
    bins = np.array([c.mean(0) for c in np.array_split(px, 64)]); return nd.gaussian_filter1d(bins, 1.2, axis=0, mode='nearest')
def recolour(a, pts, colours, keep=.0):
    x0, y0 = (int(min(p[i] for p in pts)) - 6 for i in (0, 1)); x1, y1 = (int(max(p[i] for p in pts)) + 7 for i in (0, 1))
    box = a[y0:y1, x0:x1]; m = poly(box.shape, [(x - x0, y - y0) for x, y in pts], .6)
    L = lum(box); ref = np.sort(L[m > .6]); rank = np.searchsorted(ref, L) / len(ref) * 63
    new = np.stack([np.interp(rank, np.arange(64), colours[:, c]) for c in range(3)], -1)
    a[y0:y1, x0:x1] = box * (1 - m[..., None]) + (new * (1 - keep) + box * keep) * m[..., None]
z = lambda ox, oy, k, pts: [(ox + x / k, oy + y / k) for x, y in pts]
FOTO = {  # twee stenen in de sfeerfoto's, nagetekend
    'pols': (z(790, 710, 7, [(384, 160), (578, 300), (560, 350), (372, 556), (342, 578), (170, 432), (186, 380)]),
             z(790, 710, 7, [(622, 392), (652, 420), (684, 494), (682, 602), (648, 690), (570, 720), (474, 702), (430, 645), (422, 566), (446, 505), (508, 442), (572, 402)])),
    'bord': (z(700, 860, 3.2, [(282, 134), (518, 190), (532, 214), (440, 384), (398, 428), (338, 446), (328, 478), (165, 432), (146, 388), (160, 336), (206, 250), (244, 190)]),
             z(700, 860, 3.2, [(588, 256), (626, 276), (678, 336), (706, 404), (708, 474), (652, 500), (642, 546), (575, 554), (518, 548), (478, 530), (452, 482), (434, 436), (434, 384), (476, 318), (536, 268)]))}
C = f'{H}/../content/images'
def sfeer(naam, bestand):
    basis = load(f'{C}/{bestand}')
    for m in range(1, 13):
        a = basis.copy()
        if m != 11: recolour(a, FOTO[naam][0], ramp(m, SQ)); recolour(a, FOTO[naam][1], ramp(m, DR))
        save(a, f'{naam}-{m:02d}-{MAAND[m - 1]}')

# ---- nieuwe foto's op beige
BEIGE = np.array([229, 217, 200], np.float32) / 255
def pleister(h, w, seed=3):
    """Gestuct vlak: grote vlekken, fijn reliëf en korrel."""
    r = np.random.default_rng(seed); n = np.zeros((h, w), np.float32)
    for s, k in ((190, 1.), (70, .55), (22, .4), (7, .22)):
        q = max(1, int(s / 5)); g = nd.gaussian_filter(r.standard_normal((h // q + 2, w // q + 2)).astype(np.float32), s / q); g = nd.zoom(g, q, order=1)[:h, :w]; n += k * g / g.std()
    relief = nd.sobel(nd.gaussian_filter(n, 1.6), 0) - nd.sobel(nd.gaussian_filter(n, 1.6), 1); relief = np.clip(relief / relief.std(), -2.5, 2.5)
    korrel = nd.gaussian_filter(r.standard_normal((h, w)).astype(np.float32), .7); v = 1 + .007 * n / n.std() + .0035 * relief + .006 * korrel / korrel.std()
    return BEIGE * v[..., None]
def armband(m, schaal):
    """Knipt de armband uit de witte productfoto: vorm, dekking en de zachte schaduw die er al in zat."""
    a = src(m)[250:1640, 370:1590]; box = (370, 250)
    chroma = a.max(-1) - a.min(-1); d = np.clip((chroma - .09) / .1, 0, 1)
    donker = np.clip((.5 - lum(a)) / .15, 0, 1); d = np.maximum(d, donker)
    for p in (SQ, DROP): d = np.maximum(d, poly(a.shape, [(x - box[0], y - box[1]) for x, y in p], .8))
    d = np.maximum(d, poly(a.shape, [(x - box[0], y - box[1]) for x, y in [(888, 1431), (1002, 1446), (978, 1586), (868, 1565)]], .8))
    d = nd.grey_closing(d, size=(3, 3)); lab, k = nd.label(d > .3); maat = nd.sum(d > .3, lab, range(1, k + 1)); d *= np.isin(lab, 1 + np.flatnonzero(maat > 60)) | (d <= .3) & (nd.grey_dilation(np.isin(lab, 1 + np.flatnonzero(maat > 60)).astype(np.float32), size=(5, 5)) > 0)
    f = lambda x: np.asarray(Image.fromarray(x).resize((round(a.shape[1] * schaal), round(a.shape[0] * schaal)), Image.LANCZOS))
    kleur = np.stack([f(a[..., c]) for c in range(3)], -1); dek = np.clip(f(d.astype(np.float32)), 0, 1)
    if schaal > 1: kleur = kleur + .5 * (kleur - nd.gaussian_filter(kleur, (1.4, 1.4, 0)))
    rand = 70; return np.pad(np.clip(kleur, 0, 1), ((rand, rand), (rand, rand), (0, 0)), constant_values=1), np.pad(dek, rand)
def leg(vlak, stuk, x, y, deel=None):
    """Legt een armband op het vlak met een slagschaduw. deel = masker om hem maar gedeeltelijk bovenop te leggen."""
    kleur, dek = stuk; h, w = dek.shape; y, x = round(y), round(x); y0, x0 = max(y, 0), max(x, 0); y1, x1 = min(y + h, vlak.shape[0]), min(x + w, vlak.shape[1])
    sn = np.s_[y0 - y:y1 - y, x0 - x:x1 - x]; v = vlak[y0:y1, x0:x1]; pad = 60; e = np.pad(dek, pad)
    def sch(dx, dy, b): return nd.gaussian_filter(nd.shift(e, (dy, dx), order=1), b)[pad:-pad, pad:-pad][sn]
    if deel is None:
        k = h / 1600; s = 1 - .40 * np.clip(sch(-7 * k, 8 * k, 3.2 * k + .8), 0, 1) - .22 * np.clip(sch(-15 * k, 18 * k, 11 * k), 0, 1) - .16 * np.clip(sch(-3 * k, 3 * k, 1.6 * k), 0, 1); v *= np.clip(s, .3, 1)[..., None] ** np.array([.9, 1., 1.12], np.float32)
        dk = dek[sn][..., None]; v[:] = v * (1 - dk) + kleur[sn] * dk
    else:
        dk = (dek * deel)[sn][..., None]; v[:] = v * (1 - dk) + kleur[sn] * dk
def raam(h, w, hoek=.42, x=.30, breed=.27, kier=.035, zacht=44):
    """Zonlicht door een raam met een spijl."""
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32); u = X / w + hoek * (Y / h - .5); d = zacht / w * (.6 + 1.5 * Y / h)
    band = lambda a, b: 1 / (1 + np.exp(np.clip(-(u - a) / d * 2.2, -60, 60))) / (1 + np.exp(np.clip((u - b) / d * 2.2, -60, 60)))
    return np.clip(band(x - breed, x - kier / 2) + band(x + kier / 2, x + breed) + band(x + breed + kier, x + 2 * breed), 0, 1)
def licht(vlak, L, schaduw=.84):
    k = schaduw + (1.03 - schaduw) * L; return vlak * np.stack([k, k * (.99 + .01 * L), k * (.985 + .005 * L)], -1)
if 'pols' in WANT: sfeer('pols', 'pols.jpg')
if 'bord' in WANT: sfeer('bord', 'detail.jpg')
if 'beige' in WANT:
    ondergrond = pleister(2000, 2000)
    for m in range(1, 13):
        v = ondergrond.copy(); st = armband(m, 1.18); leg(v, st, 1000 - st[1].shape[1] / 2 + 6, 1000 - st[1].shape[0] / 2); save(licht(v, raam(2000, 2000)), f'beige-{m:02d}-{MAAND[m - 1]}')
def schakel(v, stukken, x, y, stap):
    """Legt armbanden naast elkaar en haakt ze echt in elkaar: boven gaat de linker eroverheen, onder de rechter."""
    for i, st in enumerate(stukken): leg(v, st, x + i * stap, y)
    for i, st in enumerate(stukken[:-1]):
        h, w = st[1].shape; deel = np.zeros((h, w), np.float32); deel[:int(h * .5), int(w * .5):] = 1; leg(v, st, x + i * stap, y, deel)
if 'set' in WANT:
    for a, b in ((7, 3), (10, 5), (1, 11)):
        v = pleister(2000, 2000, 5); st = [armband(a, .92), armband(b, .92)]; h, w = st[0][1].shape; stap = (w - 140) * .80; schakel(v, st, 1000 - (w + stap) / 2, 1000 - h / 2, stap); save(licht(v, raam(2000, 2000, x=.36)), f'set-{MAAND[a - 1]}-{MAAND[b - 1]}')
if 'jaar' in WANT:
    v = pleister(2500, 2500, 9)
    for rij in range(3):
        st = [armband(rij * 4 + k + 1, .52) for k in range(4)]; h, w = st[0][1].shape; stap = (w - 140) * .84; schakel(v, st, 1250 - (w + 3 * stap) / 2, 1250 + (rij - 1) * 775 - h / 2, stap)
    save(licht(v, raam(2500, 2500, x=.33, breed=.25), .87), 'alle-maanden-op-beige')
if 'kaart' in WANT:
    from fontTools.ttLib import TTFont
    pad = f'{H}/../preview/node_modules/@fontsource/marcellus/files/marcellus-latin-400-normal.woff2'; t = TTFont(pad); t.flavor = None; t.save(f'{OUT}/_m.ttf'); f1, f2 = (ImageFont.truetype(f'{OUT}/_m.ttf', n) for n in (52, 96)); os.remove(f'{OUT}/_m.ttf')
    v = pleister(2400, 2000, 12); im = None
    for m in range(1, 13):
        k, r = (m - 1) % 3, (m - 1) // 3; kleur, dek = armband(m, 1.5); y0, x0 = int((1395 - 250) * 1.5) + 70 - 40, int((770 - 370) * 1.5) + 70; st = (kleur[y0:y0 + 410, x0:x0 + 580], dek[y0:y0 + 410, x0:x0 + 580].copy()); n = st[1].shape[1]; st[1][:] *= np.clip(np.minimum(np.arange(n), n - 1 - np.arange(n)) / 70, 0, 1)[None]
        leg(v, st, 330 + k * 670 - n / 2, 380 + r * 490)
    im = Image.fromarray((np.clip(licht(v, raam(2400, 2000, x=.33, breed=.25), .86), 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(im); d.text((1000, 190), 'Welke maand ben jij?', font=f2, fill=(43, 33, 26), anchor='mm')
    for m in range(1, 13): d.text((330 + (m - 1) % 3 * 670, 775 + (m - 1) // 3 * 490), MAAND[m - 1].capitalize(), font=f1, fill=(43, 33, 26), anchor='mm')
    im.save(f'{OUT}/stenen-per-maand.jpg', quality=92, subsampling=0)
print('klaar', WANT)
