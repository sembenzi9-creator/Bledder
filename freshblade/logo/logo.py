"""logo.py : tekent de logo's van Mois & Moi als SVG, naast dit bestand. De letters zijn omtrekken, dus de SVG werkt overal zonder lettertype.

Lettertype: Marcellus (SIL Open Font License, ook voor een winkel vrij te gebruiken). Daarna maakt `node png.cjs` er PNG's van."""
import math, random
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

FB = Path(__file__).resolve().parents[1]; UIT = Path(__file__).resolve().parent
F = TTFont(FB / 'preview/node_modules/@fontsource/marcellus/files/marcellus-latin-400-normal.woff2'); G = F.getGlyphSet(); C = F.getBestCmap(); EM = F['head'].unitsPerEm
INKT, ZAND, LICHT = '#211b17', '#ecdfca', '#f6eddf'


def tekst(s, maat, x=0, y=0, spatie=0, anker='midden'):
    """Geeft een pad met de tekst; y is de basislijn. Ook de breedte en de echte hoogte."""
    k = maat / EM; breed = 0; plek = []
    for i, c in enumerate(s):
        g = C[ord(c)]; plek.append((g, breed)); breed += G[g].width * k + (spatie if i < len(s) - 1 else 0)
    b = BoundsPen(G)
    for g, dx in plek: G[g].draw(TransformPen(b, (k, 0, 0, k, dx, 0)))
    l, o, r, h = b.bounds; x0 = x - (l + r) / 2 if anker == 'midden' else x - l
    p = SVGPathPen(G, ntos=lambda v: f'{v:.2f}'.rstrip('0').rstrip('.'))
    for g, dx in plek: G[g].draw(TransformPen(p, (k, 0, 0, -k, x0 + dx, y)))
    return p.getCommands(), r - l, h, -o


def meng(a, b, t):
    A, B = ([int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b)); return '#' + ''.join(f'{round(u + (v - u) * t):02x}' for u, v in zip(A, B))


def tint(kleuren, w):
    """w van 0 (donker) tot 1 (licht) over een rijtje kleuren"""
    w = min(max(w, 0), .9999) * (len(kleuren) - 1); i = int(w); return meng(kleuren[i], kleuren[i + 1], w - i)


def vlak(pts, kleur, lijn=None, dik=.6):
    d = 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in pts) + 'Z'; return f'<path d="{d}" fill="{kleur}" stroke="{lijn or kleur}" stroke-width="{dik}" stroke-linejoin="round"/>'


def rechthoek(w, h, c):
    a, b = w / 2, h / 2; return [(-a + c, -b), (a - c, -b), (a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c)]


def druppel(b, h, n):
    """Omtrek van een druppel met de punt boven, middelpunt ongeveer in het midden van de buik"""
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n; s = math.sin(t / 2); x = b / 2 * math.sin(t) * s ** .62 * 1.045; y = -h / 2 + h * (1 - math.cos(t)) / 2; pts.append((x, y))
    return pts


def draai(pts, hoek, dx=0, dy=0, k=1):
    a = math.radians(hoek); return [((x * math.cos(a) - y * math.sin(a)) * k + dx, (x * math.sin(a) + y * math.cos(a)) * k + dy) for x, y in pts]


def goudpuntjes(pts, r, goud):
    return ''.join(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{goud}" stroke="#8a5f25" stroke-opacity=".35" stroke-width=".7"/><circle cx="{x - r * .28:.2f}" cy="{y - r * .32:.2f}" r="{r * .34:.2f}" fill="#fffaf0" opacity=".9"/>' for x, y in pts)


def stenen(kl_a, kl_b, goud='url(#goud)'):
    """De vierkante steen en de druppel naast elkaar, zoals bij de Toi et Moi. Ongeveer 200 breed en 136 hoog, rond (0, 0)."""
    A = dict(hoek=5, dx=-45, dy=0); B = dict(hoek=-10, dx=50, dy=6); uit = []; rnd = random.Random(11)
    licht = lambda x, y: .52 - .34 * (x * .5 + y * .86) / 62
    v = lambda q, w, kl, plek: uit.append(vlak(draai(q, **plek), tint(kl, w), '#ffffff', .55).replace('stroke="#ffffff"', 'stroke="#ffffff" stroke-opacity=".28"'))
    # vierkante steen: rand met driehoeken, tafel met een kiel in het midden, zoals een radiant slijpsel
    O = rechthoek(92, 124, 13); T = rechthoek(60, 90, 10); uit.append(vlak(draai(O, **A), tint(kl_a, .4)))
    for n in range(8):
        a, b, c, d = O[n], O[(n + 1) % 8], T[(n + 1) % 8], T[n]
        if n % 2: v([a, b, c, d], licht((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) + .10, kl_a, A); continue
        for k, (q, e) in enumerate((([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), d], -.13), ([((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), c, d], .16), ([((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), b, c], -.05))):
            v(q, licht(sum(p[0] for p in q) / 3, sum(p[1] for p in q) / 3) + e, kl_a, A)
    kb, ko = (0, -19), (0, 19); M = [(0, -45), (30, -14), (30, 14), (0, 45), (-30, 14), (-30, -14)]
    for q, w in (([T[0], M[0], kb], .82), ([M[0], T[1], kb], .50), ([T[1], T[2], kb], .28), ([T[2], M[1], kb], .60), ([M[1], M[2], kb], .20), ([M[2], ko, kb], .42), ([M[2], T[3], ko], .12), ([T[3], T[4], ko], .34), ([T[4], M[3], ko], .08), ([M[3], T[5], ko], .30), ([T[5], T[6], ko], .56), ([T[6], M[4], ko], .24), ([M[4], M[5], ko], .50), ([M[5], kb, ko], .74), ([M[5], T[7], kb], .94), ([T[7], T[0], kb], .62)): v(q, w, kl_a, A)
    # druppel: krans van vlakjes en een stervormige tafel
    N = 18; vorm = lambda n: druppel(88, 122, n); bin = lambda pts, k, z: [(x * k, y * k + z) for x, y in pts]; bo, bi, bt = vorm(N), bin(vorm(N), .66, 5), bin(vorm(N), .30, 10); uit.append(vlak(draai(vorm(120), **B), tint(kl_b, .42)))
    for n in range(N):
        m = (n + 1) % N; h = ((bi[n][0] + bi[m][0]) / 2 * 1.13, (bi[n][1] - 5 + bi[m][1] - 5) / 2 * 1.13 + 5)
        for q, e in (([bo[n], bo[m], h], -.06), ([bo[n], bi[n], h], .20), ([bo[m], bi[m], h], -.16), ([bi[n], bi[m], h], .06)):
            v(q, licht(sum(p[0] for p in q) / 3, sum(p[1] for p in q) / 3) + e + rnd.uniform(-.06, .06), kl_b, B)
    for n in range(N):
        m = (n + 1) % N; hoog = .50 + (.26 if n % 3 == 0 else -.24 if n % 3 == 1 else .04) + (.12 if n in (0, 1, 16, 17) else -.10 if 7 <= n <= 11 else 0)
        v([bi[n], bi[m], bt[m], bt[n]], hoog + rnd.uniform(-.05, .05), kl_b, B); v([bt[n], bt[m], (0, 11)], .64 - hoog * .3 + (.22 if n % 2 else -.12), kl_b, B)
    # glans
    uit.append(vlak(draai([(-27, -36), (-20, -44), (-8, -44), (-29, 2)], **A), '#ffffff', dik=0).replace('/>', ' opacity=".55"/>')); uit.append(vlak(draai([(-19, 12), (-12, -10), (-9, -14), (-15, 22)], **B), '#ffffff', dik=0).replace('/>', ' opacity=".6"/>'))
    rand = lambda pts, **k: 'M' + 'L'.join(f'{x:.2f} {y:.2f}' for x, y in draai(pts, **k)) + 'Z'; zet = f'fill="{goud}" stroke="{goud}" stroke-width="5.4" stroke-linejoin="round"'
    uit.insert(0, f'<path d="{rand(O, **A)}" {zet}/><path d="{rand(vorm(120), **B)}" {zet}/>')
    h4 = [((O[a][0] + O[b][0]) / 2, (O[a][1] + O[b][1]) / 2) for a, b in ((0, 7), (1, 2), (3, 4), (5, 6))]; uit.append(goudpuntjes(draai(h4, **A), 5.6, goud)); uit.append(goudpuntjes(draai([(0, -61), (38, 31), (-38, 31)], **B), 5.2, goud))
    return ''.join(uit)


def ketting(r, cy, links, rechts, n=74, cx=540, m=1.0):
    """Fijne ketting in een cirkel, met onderaan een opening voor de stenen. Om en om een open schakel en een schakel van opzij."""
    van, tot = 90 + links, 450 - rechts; uit = []
    for k in range(n):
        a = math.radians(van + (tot - van) * (k + .5) / n); x, y = cx + r * math.cos(a), cy + r * math.sin(a); d = math.degrees(a) + 90; stap = r * math.radians((tot - van) / n)
        if k % 2: uit.append(f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="{stap * .76:.2f}" ry="{2.7 * m}" transform="rotate({d:.2f} {x:.2f} {y:.2f})" fill="url(#goud)" stroke="#8a5f25" stroke-opacity=".25" stroke-width=".6"/>')
        else: uit.insert(0, f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="{stap * .80:.2f}" ry="{7.6 * m}" transform="rotate({d:.2f} {x:.2f} {y:.2f})" fill="none" stroke="url(#goud)" stroke-width="{4.4 * m}"/>')
    return ''.join(uit)


BLAUW = ['#04264b', '#08477f', '#1168ad', '#3f9bd6', '#a8d9f2', '#eefaff']; ROZE = ['#8a3a60', '#bd5f88', '#dc8caf', '#efb7cd', '#fbdfe9', '#fffafc']
GOUD = '<linearGradient id="goud" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dca4"/><stop offset=".38" stop-color="#d3a659"/><stop offset=".62" stop-color="#b5833c"/><stop offset="1" stop-color="#e3bf7c"/></linearGradient>'
GRIJS = f'<radialGradient id="zand" cx=".42" cy=".36" r=".78"><stop offset="0" stop-color="#f8f0e3"/><stop offset=".62" stop-color="#eee1cc"/><stop offset="1" stop-color="#e0cfb3"/></radialGradient>'


def svg(naam, inhoud, vlak='url(#zand)', m=1080):
    (UIT / f'{naam}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {m} {m}" width="{m}" height="{m}"><defs>{GOUD}{GRIJS}</defs>' + (f'<rect width="{m}" height="{m}" fill="{vlak}"/>' if vlak else '') + inhoud + '</svg>')


def pad(t, kleur=INKT): return f'<path d="{t[0]}" fill="{kleur}"/>'


schaduw = '<filter id="s" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3.2" stdDeviation="3.4" flood-color="#6b4a22" flood-opacity=".32"/></filter>'
GRIJS += schaduw
DIEP = '<radialGradient id="diep" cx=".42" cy=".34" r=".82"><stop offset="0" stop-color="#3a3029"/><stop offset=".6" stop-color="#29211c"/><stop offset="1" stop-color="#1c1613"/></radialGradient>'
GRIJS += DIEP
steen = lambda x, y, k: f'<g transform="translate({x} {y}) scale({k})"><g filter="url(#s)">{stenen(BLAUW, ROZE)}</g></g>'
blok = lambda kl, en: pad(tekst('Mois', 208, 540, 418), kl) + pad(tekst('&', 106, 540, 527), en) + pad(tekst('Moi', 208, 540, 714), kl)
armband = lambda kl, en: ketting(388, 494, 18.6, 18.4) + blok(kl, en) + steen(540, 876, 1.36)
svg('logo-1-armband', armband(INKT, '#a9783a'))
svg('logo-2-armband-donker', armband('#f6eddf', '#d9b06a'), 'url(#diep)')
svg('logo-3-stenen', steen(538, 440, 2.72) + pad(tekst('Mois & Moi', 124, 540, 806, 2)))
svg('logo-4-naam', pad(tekst('Mois', 262, 540, 410)) + pad(tekst('&', 138, 540, 552), '#a9783a') + pad(tekst('Moi', 262, 540, 792)))
svg('logo-1-armband-doorzichtig', armband(INKT, '#a9783a'), None)
print([p.name for p in sorted(UIT.glob('*.svg'))])
