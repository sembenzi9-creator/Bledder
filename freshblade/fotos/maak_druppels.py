"""Maakt 12 geslepen druppelstenen voor de naamketting. Gebruik: python3 maak_druppels.py <uitvoermap>
Er komt geen foto aan te pas: het programma volgt lichtstralen door een geslepen druppel (breking en weerkaatsing)
en kleurt ze per maand. De kleuren zijn gekozen naar de kleurenkaart van de leverancier."""
import sys, numpy as np
from PIL import Image
OUT = sys.argv[1]; W, H, K = 300, 400, 2
# doorlatendheid per maand (rood, groen, blauw): hoe lager, hoe meer kleur het licht onderweg verliest
KLEUR = {1: (.80, .050, .075), 2: (.44, .19, .74), 3: (.36, .80, .94), 4: (.955, .965, .985), 5: (.045, .58, .27), 6: (.33, .20, .70), 7: (.86, .065, .20), 8: (.50, .56, .10), 9: (.065, .17, .66), 10: (.97, .55, .75), 11: (.98, .69, .10), 12: (.09, .46, .86)}
def omtrek(n=720):
    t = np.linspace(0, 2 * np.pi, n, endpoint=False); r = np.maximum(np.sin(t / 2), 0) ** .80; x = .70 * np.sin(t) * r * 1.06; y = np.cos(t) * .96; return np.stack([x, y], -1)
P = omtrek(); P[:, 1] = P[:, 1] * 1.0
steun = lambda f: (P @ np.array([np.cos(f), np.sin(f)])).max()
def vlakken():
    v = []; g = .035
    def rij(n, a, z, s=1., off=0., boven=True):
        for i in range(n):
            f = 2 * np.pi * (i + off) / n + np.pi / 2; h = steun(f) * s; k = 1 if boven else -1; no = np.array([np.cos(f) * np.sin(a), np.sin(f) * np.sin(a), k * np.cos(a)]); v.append((no, h * np.sin(a) + z * np.cos(a)))
    r = np.radians
    rij(72, r(90), 0); rij(16, r(43), g, off=.5); rij(16, r(36), g + .012); rij(8, r(35), g + .010, off=.5); rij(8, r(22), .165, .74)  # kroon
    v.append((np.array([0, 0, 1.]), .235))  # tafel
    rij(16, r(45.5), g, off=.5, boven=False); rij(8, r(42.5), g + .012, boven=False); rij(8, r(39.5), .30, .62, off=.5, boven=False); return np.array([a for a, _ in v]), np.array([b for _, b in v])
N, D = vlakken()
def omgeving(d):
    """Een fotostudio: groot zacht licht linksboven, smalle strip rechts, wat spots en een donkere kamer."""
    x, y, z = d[..., 0], d[..., 1], d[..., 2]; L = np.full(x.shape, .16) + .34 * np.clip(z, 0, 1)
    vak = lambda cx, cy, b, s: 1 / (1 + np.exp(((x - cx) ** 2 + (y - cy) ** 2 - b * b) / s))
    boven = z > 0; L += boven * (2.7 * vak(-.52, .50, .40, .045) + 1.7 * vak(.70, .10, .17, .02) + 1.3 * vak(.12, -.72, .20, .03) + 2.4 * vak(-.05, .88, .13, .015)); L -= boven * .20 * vak(.0, .0, .26, .03); return np.clip(L, .02, None)
def spoor(ri=1.95, stoten=9):
    hx, hy = .80, 1.02; X, Y = np.meshgrid((np.arange(W * K) + .5) / (W * K) * 2 - 1, 1 - (np.arange(H * K) + .5) / (H * K) * 2); X = X.ravel() * hx; Y = Y.ravel() * hy
    o = np.stack([X, Y, np.full_like(X, 3.)], -1); d = np.tile([0, 0, -1.], (len(X), 1))
    def raak(o, d, binnen):
        nd_ = d @ N.T; no = D - o @ N.T; t = no / np.where(np.abs(nd_) < 1e-9, 1e-9, nd_)
        if binnen: t = np.where(nd_ > 1e-9, t, np.inf); i = t.argmin(1); return t[np.arange(len(t)), i], i, None
        tin = np.where(nd_ < -1e-9, t, -np.inf); tuit = np.where(nd_ > 1e-9, t, np.inf); i = tin.argmax(1); a = tin[np.arange(len(t)), i]; return a, i, a < tuit.min(1)
    t, i, ok = raak(o, d, False); lagen = []; n = N[i]; c = -(d * n).sum(-1); F0 = ((ri - 1) / (ri + 1)) ** 2; F = F0 + (1 - F0) * (1 - np.clip(c, 0, 1)) ** 5
    spiegel = F * omgeving(d + 2 * c[:, None] * n); p = o + t[:, None] * d; e = 1 / ri; q = np.sqrt(np.clip(1 - e * e * (1 - c * c), 0, 1)); d = e * d + (e * c - q)[:, None] * n; kracht = (1 - F) * ok; weg = np.zeros(len(X))
    for _ in range(stoten):
        t, i, _x = raak(p + d * 1e-6, d, True); p = p + d * t[:, None]; weg = weg + t; n = N[i]; c = (d * n).sum(-1); s2 = ri * ri * (1 - c * c); tot = s2 >= 1; q = np.sqrt(np.clip(1 - s2, 0, 1)); F = np.where(tot, 1., F0 + (1 - F0) * (1 - q) ** 5)
        uit = ri * d + (q - ri * c)[:, None] * n; lagen.append((kracht * (1 - F) * omgeving(uit), weg.copy())); kracht = kracht * F; d = d - 2 * c[:, None] * n
    lagen.append((kracht * .25, weg)); return ok, spiegel, lagen
ok, spiegel, lagen = spoor(); alles = []
for m, k in KLEUR.items():
    a = -np.log(np.array(k)) / 1.55; kl = sum(g[:, None] * np.exp(-a[None] * w[:, None]) for g, w in lagen) * (2.35 if m != 4 else 1.75) + spiegel[:, None] * .42; kl = kl / (1 + .22 * kl); kl = np.clip(kl, 0, 1) ** (1 / 1.6)
    rgba = np.concatenate([np.clip(kl, 0, 1), ok[:, None]], -1).reshape(H * K, W * K, 4); rgba[..., :3] *= rgba[..., 3:]; r = rgba.reshape(H, K, W, K, 4).mean((1, 3)); r[..., :3] /= np.maximum(r[..., 3:], 1e-3)
    if m == 4: r[..., :3] = 1 - (1 - r[..., :3]) * .60; r[..., 0] *= .985  # april: helder wit
    im = Image.fromarray((np.clip(r, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA'); b = Image.fromarray((r[..., 3] > .02).astype(np.uint8) * 255).getbbox(); im = im.crop(b).resize((360, 480), Image.LANCZOS); im.save(f'{OUT}/druppel-{m:02d}.webp', quality=90, method=6); alles.append(im)
o = Image.new('RGB', (6 * 250, 2 * 330), '#e9ddcb')
for n, s in enumerate(alles): o.paste(s.resize((225, 300), Image.LANCZOS), ((n % 6) * 250 + 12, (n // 6) * 330 + 15), s.resize((225, 300), Image.LANCZOS))
o.save(f'{OUT}/_overzicht.png'); print('klaar')
