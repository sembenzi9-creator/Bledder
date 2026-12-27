"""Maakt de scherpe close-ups voor de grote foto's op de homepage: python3 maak_groot.py <uitvoermap>
Bron: bron/scherp/ (de echte productfoto's, 4x vergroot met Real-ESRGAN x4plus). ketting.jpg is voor elke maand gelijk, de stenen verschillen.
groot-NN.webp is een uitsnede van armband-NN.webp (1200 x 1380): van 3% tot 86% breed en van 60% tot 100% hoog. sluiting.webp is 20% tot 72% breed en 0% tot 27% hoog."""
import sys, os
UIT = sys.argv[1]; sys.argv = ['x', UIT, 'geen']
H0 = os.path.dirname(os.path.abspath(__file__)); exec(open(f'{H0}/maak_fotos.py').read())
DROP_FIJN = [(1000, 1446), (1006, 1452.5), (1017.5, 1458), (1030, 1467.5), (1042.5, 1480.5), (1054.5, 1494.5), (1063.5, 1509), (1070, 1523), (1073, 1535), (1073, 1546), (1071.5, 1556), (1067.5, 1565.5), (1058, 1576), (1043, 1585.5), (1027.5, 1590), (1010, 1589.5), (995, 1584.5), (978, 1558), (974, 1520), (981, 1480)]  # rand van de druppel, nagetekend op de grote versie
K = 4; OX, OY = 360, 240  # linkerbovenhoek van ketting.jpg op de productfoto
kleur1, dek1 = armband(6, 1); ys, xs = np.where(dek1 > .5); VX, VY = 370 - 70 - (39 - xs.min()), 250 - 70 - (39 - ys.min())  # plek op de foto = plek op het doek + V
heel = load(f'{H0}/bron/scherp/ketting.jpg')
def knip(m, x0, y0, x1, y1):
    """Uitsnede van het doek (in doekmaten), 4x zo groot, met kleur en dekking."""
    p = 40; sx, sy = (x0 - p + VX - OX) * K, (y0 - p + VY - OY) * K; a = np.ones(((y1 - y0 + 2 * p) * K, (x1 - x0 + 2 * p) * K, 3), np.float32)
    def leg_(b, bx, by):
        X0, Y0 = max(bx, 0), max(by, 0); X1, Y1 = min(bx + b.shape[1], a.shape[1]), min(by + b.shape[0], a.shape[0])
        if X1 > X0 and Y1 > Y0: a[Y0:Y1, X0:X1] = b[Y0 - by:Y1 - by, X0 - bx:X1 - bx]
    leg_(heel, -sx, -sy)
    if m: leg_(load(f'{H0}/bron/scherp/steen-{m:02d}.jpg'), (830 - OX) * K - sx, (1390 - OY) * K - sy)
    naar = lambda pts: [(((x - VX) - x0 + p) * K, ((y - VY) - y0 + p) * K) for x, y in pts]
    zacht = np.stack([nd.gaussian_filter(a[..., c], .8) for c in range(3)], -1); hoogste = zacht.max(-1); sat = (hoogste - zacht.min(-1)) / np.maximum(hoogste, .05)
    d = np.clip((sat - .19) / .10, 0, 1); d = np.maximum(d, np.clip((.5 - lum(a)) / .15, 0, 1))
    if m:
        for q in (SQ, DROP_FIJN, [(888, 1431), (1002, 1446), (978, 1586), (868, 1565)]): d = np.maximum(d, poly_groot(a.shape, naar(q), 1.6))
    # glimlichtjes in het goud zijn bijna wit: kleine gaatjes dichtmaken, de openingen van de schakels blijven open
    d = nd.grey_closing(d, size=(7, 7)); lab, k = nd.label(d < .5); maat = nd.sum(d < .5, lab, range(1, k + 1)); d = np.maximum(d, nd.gaussian_filter(np.isin(lab, 1 + np.flatnonzero(maat < 330)).astype(np.float32), .7))
    if not m: yy, xx = np.mgrid[:d.shape[0], :d.shape[1]]; d = np.maximum(d, (((xx / K + x0 - p - 624) / 9) ** 2 + ((yy / K + y0 - p - 247) / 12) ** 2 < 1).astype(np.float32))  # glimlicht op de sluiting
    lab, k = nd.label(d > .3); maat = nd.sum(d > .3, lab, range(1, k + 1)); goed = np.isin(lab, 1 + np.flatnonzero(maat > 1500)); d *= nd.binary_dilation(goed, iterations=4)
    d = np.clip((nd.gaussian_filter(d, 1.1) - .25) / .6, 0, 1); return a, d, p * K
def poly_groot(shape, pts, soft):
    im = Image.new('L', (shape[1], shape[0])); ImageDraw.Draw(im).polygon(pts, fill=255); return nd.gaussian_filter(np.asarray(im).astype(np.float32) / 255, soft)
def maak(naam, m, vak, breed, q=82):
    a, d, p = knip(m, *vak); kern = np.where(d > .9, d, 0) + 1e-4; vol = np.stack([nd.gaussian_filter(a[..., c] * kern, 4) for c in range(3)], -1) / nd.gaussian_filter(kern, 4)[..., None]
    r = np.clip((.99 - nd.gaussian_filter(d, 1.5)) / .35, 0, 1)[..., None]; kl = a * (1 - r) + vol * r
    sch = lambda x, y, b: nd.gaussian_filter(nd.shift(d, (y * K, x * K), order=0), b * K, truncate=2.5)
    s = np.clip(1 - (1 - .40 * sch(-6, 7, 3.4)) * (1 - .24 * sch(-12, 15, 9)) * (1 - .2 * sch(-3, 3, 1.6)), 0, .8); xx = np.arange(d.shape[1]) - p; s *= np.clip(np.minimum(xx, d.shape[1] - 2 * p - 1 - xx) / 110, 0, 1)[None] ** .8  # schaduw loopt uit aan de zijkanten
    al = d + s * (1 - d)
    uit = (kl * d[..., None] + np.array([62, 42, 24], np.float32) / 255 * (s * (1 - d))[..., None]) / np.maximum(al, 1e-4)[..., None]
    beeld = np.clip(np.dstack([uit, al]), 0, 1)[p:-p, p:-p]; hoog = round(breed * beeld.shape[0] / beeld.shape[1])
    # kleur en dekking samen verkleinen, zodat de randen schoon blijven
    v = np.dstack([beeld[..., :3] * beeld[..., 3:], beeld[..., 3]]); v = np.dstack([np.asarray(Image.fromarray(v[..., c]).resize((breed, hoog), Image.LANCZOS)) for c in range(4)]); v[..., :3] /= np.maximum(v[..., 3:], 1e-3)
    im = Image.fromarray((np.clip(v, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA'); im.save(f'{UIT}/{naam}.webp', quality=q, alpha_quality=85, method=5); print(naam, im.size, os.path.getsize(f'{UIT}/{naam}.webp') // 1024, 'kB', flush=True)
os.makedirs(UIT, exist_ok=True)
MND = [int(x) for x in os.environ.get('MND', '').split(',') if x] or range(1, 13)
for m in MND: maak(f'groot-{m:02d}', m, (36, 828, 1032, 1380), 2400)
if not os.environ.get('MND'): maak('sluiting', 0, (240, 0, 864, 372), 1700)
