"""Tekent 12 geslepen druppelstenen voor de naamketting. Gebruik: python3 maak_druppels.py <uitvoermap>
Alles is zelf getekend. Alleen de kleuren zijn afgelezen van de kleurenkaart van de leverancier."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1]; W, H, K = 360, 480, 3
# donker, midden, licht per maand
KLEUR = {1: ('#3a0408', '#a5101c', '#f05a5c'), 2: ('#22103f', '#6a3a9c', '#c6a3ea'), 3: ('#0f6c93', '#4fbfe2', '#d3f4ff'), 4: ('#8790a8', '#d9deea', '#ffffff'), 5: ('#02331a', '#0c8242', '#5fd58f'), 6: ('#1f1147', '#5b3aa0', '#b59be8'),
         7: ('#52041f', '#c4133f', '#ff7a93'), 8: ('#23260a', '#6c7a1c', '#c9d667'), 9: ('#060f3d', '#1f3f9b', '#7fa0f0'), 10: ('#a03a6e', '#ee92bd', '#ffe0ef'), 11: ('#8a4a00', '#f2ab17', '#ffe588'), 12: ('#04305f', '#1672c4', '#86cdf8')}
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def rand(t):  # peervorm: punt boven, rond onder
    r = np.maximum(np.sin(t / 2), 0) ** .62; x = .94 * np.sin(t) * r * 1.02; y = -np.cos(t); return x * (1.02 - .10 * np.cos(t)), y
def punt(t, s, cy=.16):
    x, y = rand(t); return x * s, cy + (y - cy) * s
def px(p): return ((p[0] * .47 + .5) * W * K, (p[1] * .485 + .5) * H * K)
def steen(m):
    d, c, l = map(rgb, KLEUR[m]); r = np.random.default_rng(11); im = Image.new('RGB', (W * K, H * K), tuple(c.astype(int))); g = ImageDraw.Draw(im)
    def verf(pts, v):
        v = float(np.clip(v, 0, 1)); k = d + (c - d) * (v / .5) if v < .5 else c + (l - c) * ((v - .5) / .5); g.polygon([px(p) for p in pts], fill=tuple(k.astype(int)))
    N = 16; T = [2 * np.pi * i / N for i in range(N)]; half = np.pi / N
    ring = [1.0, .80, .60, .34, .0]
    def licht(t, s): x, y = punt(t, s); return .50 + .22 * (-x * .75 - y * .55)
    for i, t in enumerate(T):  # kroon
        a, b = t - half, t + half; L = licht(t, .9)
        verf([punt(a, ring[0]), punt(t, ring[0]), punt(a, ring[1] - .02)], L + r.normal(0, .10) + .10); verf([punt(t, ring[0]), punt(b, ring[0]), punt(b, ring[1] - .02)], L + r.normal(0, .10) - .12)
        verf([punt(a, ring[1] - .02), punt(t, ring[0]), punt(b, ring[1] - .02), punt(t, ring[2])], L + r.normal(0, .13) + (.12 if i % 2 else -.05)); verf([punt(a, ring[1] - .02), punt(t, ring[2]), punt(t - 2 * half, ring[2])], L + r.normal(0, .16) - .06)
    for i, t in enumerate(T):  # tafel, met het spiegelende onderste deel erdoorheen
        n = t + 2 * half; a = t + half; wissel = [.16, .78, .34, .62][i % 4]
        verf([punt(t, ring[2]), punt(a, ring[2] - .005), punt(a, ring[3])], wissel + r.normal(0, .10)); verf([punt(a, ring[2] - .005), punt(n, ring[2]), punt(a, ring[3])], 1 - wissel + r.normal(0, .12) - .12)
        verf([punt(t, ring[2]), punt(a, ring[3]), punt(t, .10)], .50 - .5 * (wissel - .5) + r.normal(0, .10)); verf([punt(a, ring[3]), punt(t, .10), punt(n, .10)], wissel * .8 + r.normal(0, .12))
    for t, s, v in ((5.35, .70, 1), (5.75, .86, .97), (2.2, .48, .95), (3.6, .44, 1)):  # glinsteringen
        verf([punt(t - .13, s), punt(t, s + .12), punt(t + .15, s - .01), punt(t + .02, s - .09)], v)
    im = im.filter(ImageFilter.GaussianBlur(1.5)); a = np.asarray(im).astype(float); Y, X = np.mgrid[0:H * K, 0:W * K]; u, v = (X / (W * K) - .5) / .47, (Y / (H * K) - .5) / .485
    a *= (1.10 - .30 * np.clip(u * .55 + v * .5, -.4, 1))[..., None]; glans = np.exp(-(((u + .30) / .20) ** 2 + ((v + .02) / .34) ** 2)); a += (255 - a) * .22 * glans[..., None]
    mk = Image.new('L', (W * K, H * K), 0); ImageDraw.Draw(mk).polygon([px(punt(t, 1.0)) for t in np.linspace(0, 2 * np.pi, 400)], fill=255); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); im.putalpha(mk); return im.resize((W, H), Image.LANCZOS)
sheet = Image.new('RGB', (12 * 130, 170), '#f3ebdf')
for m in KLEUR:
    s = steen(m); s.save(f'{OUT}/druppel-{m:02d}.webp', quality=88, method=6); q = s.resize((120, 160), Image.LANCZOS); sheet.paste(q, ((m - 1) * 130 + 5, 5), q)
sheet.save(f'{OUT}/_overzicht.png')
