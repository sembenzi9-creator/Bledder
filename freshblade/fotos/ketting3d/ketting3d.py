"""Bouwt de naamketting in 3D (Blender) en maakt er een foto van. Maten in millimeters.
python ketting3d.py <opdracht.json> <uitvoer.png>
Met "film" in de opdracht komt er een map vol beelden: python ketting3d.py <opdracht.json> <map> [van tot]"""
import bpy, json, math, random, sys, os
from mathutils import Vector, Matrix
M = os.path.dirname(os.path.abspath(__file__)); AR = sys.argv[1:]; O = json.load(open(AR[0])); UIT = AR[1]; random.seed(O.get('seed', 4))
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; col = sc.collection
def obj(naam, data, mat=None, plek=None):
    o = bpy.data.objects.new(naam, data); col.objects.link(o)
    if mat: data.materials.clear(); data.materials.append(mat)
    if plek is not None: o.matrix_world = plek
    return o
# ---- materialen
def principled(naam, **k):
    m = bpy.data.materials.new(naam); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    for a, v in k.items(): b.inputs[a.replace('_', ' ')].default_value = v
    return m, b
METAAL = {'goud': (.96, .68, .35, 1), 'zilver': (.86, .87, .89, 1)}
def metaal(k):
    m, b = principled(k, Base_Color=METAAL[k], Metallic=1., Roughness=.17); t = m.node_tree; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.1; bu = t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .035; bu.inputs['Distance'].default_value = .2; t.links.new(n.outputs[0], bu.inputs['Height']); t.links.new(bu.outputs[0], b.inputs['Normal']); return m
MAAND = {1: (.55, .01, .025), 2: (.25, .07, .55), 3: (.22, .66, .84), 4: (.97, .98, 1.), 5: (.01, .42, .13), 6: (.20, .10, .56), 7: (.66, .012, .10), 8: (.36, .44, .03), 9: (.02, .07, .50), 10: (.92, .36, .58), 11: (.96, .55, .03), 12: (.03, .30, .74), 'blauw': (.012, .20, .60), 'roze': (.94, .36, .56)}
# kleuren van de tennisarmband, naar de foto's van de leverancier
MAAND.update({'r1': (.42, .009, .022), 'r2': (.43, .23, .79), 'r3': (.21, .51, 1.), 'r4': (.97, .98, 1.), 'r5': (.007, .28, .10), 'r6': (.21, .009, .16), 'r7': (.83, .08, .26), 'r8': (.31, .41, .06), 'r9': (.011, .042, .37), 'r10': (.86, .43, .70), 'r11': (.99, .85, .56), 'r12': (.008, .35, .68)})
def steen(m):
    ma = bpy.data.materials.new(f'steen{m}'); ma.use_nodes = True; t = ma.node_tree; t.nodes.clear(); uit = t.nodes.new('ShaderNodeOutputMaterial'); g = t.nodes.new('ShaderNodeBsdfGlass'); g.inputs['Color'].default_value = (*[c ** O.get('diepte', .20) for c in MAAND[m]], 1); g.inputs['IOR'].default_value = 2.1; g.inputs['Roughness'].default_value = 0
    # schaduw van de steen: gekleurd licht in plaats van zwart
    tr = t.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs['Color'].default_value = (*[c ** .8 * .75 + .05 for c in MAAND[m]], 1); lp = t.nodes.new('ShaderNodeLightPath'); mx = t.nodes.new('ShaderNodeMixShader'); t.links.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); t.links.new(g.outputs[0], mx.inputs[1]); t.links.new(tr.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], uit.inputs[0]); return ma
def stuc():
    m, b = principled('stuc', Roughness=.95); b.inputs['Specular IOR Level'].default_value = .15; t = m.node_tree; N = t.nodes.new; tc = N('ShaderNodeTexCoord'); hoogte = None
    for schaal, kracht in ((.035, 1.), (.16, .5), (1.2, .10)):
        n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = schaal; n.inputs['Detail'].default_value = 6; n.inputs['Distortion'].default_value = .6; t.links.new(tc.outputs['Object'], n.inputs['Vector']); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = kracht; t.links.new(n.outputs[0], mu.inputs[0])
        if hoogte: ad = N('ShaderNodeMath'); ad.operation = 'ADD'; t.links.new(hoogte, ad.inputs[0]); t.links.new(mu.outputs[0], ad.inputs[1]); hoogte = ad.outputs[0]
        else: hoogte = mu.outputs[0]
    bu = N('ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = O.get('relief', 2.2); t.links.new(hoogte, bu.inputs['Height']); t.links.new(bu.outputs[0], b.inputs['Normal'])
    n = N('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .03; n.inputs['Detail'].default_value = 5; t.links.new(tc.outputs['Object'], n.inputs['Vector']); r = N('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .3; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = (.655, .575, .475, 1); r.color_ramp.elements[1].color = (.72, .64, .54, 1); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Base Color']); return m
# ---- vormen
def buis(punten, straal, dicht=False, res=10):
    c = bpy.data.curves.new('buis', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = straal; c.bevel_resolution = 6; c.use_fill_caps = True; s = c.splines.new('POLY'); s.points.add(len(punten) - 1)
    for p, q in zip(s.points, punten): p.co = (*q, 1)
    s.use_cyclic_u = dicht; s.use_smooth = True; return c
def schakelvorm(L, B, r, n=14):
    b, l = B / 2 - r, L / 2 - r; h = l - b; pts = [Vector((h + b * math.sin(a), b * math.cos(a), 0)) for a in [math.pi * i / n for i in range(n + 1)]] + [Vector((-h - b * math.sin(a), -b * math.cos(a), 0)) for a in [math.pi * i / n for i in range(n + 1)]]; return buis(pts, r, True)
def ring(plek, R, r, mat, normaal=(0, 0, 1)):
    q = Vector((0, 0, 1)).rotation_difference(Vector(normaal).normalized()); pts = [Vector((R * math.cos(a), R * math.sin(a), 0)) for a in [2 * math.pi * i / 40 for i in range(40)]]; return obj('ring', buis(pts, r, True), mat, Matrix.Translation(plek) @ q.to_matrix().to_4x4())
def bezier(p, n=400): return [((1 - t) ** 3) * p[0] + 3 * ((1 - t) ** 2) * t * p[1] + 3 * (1 - t) * t * t * p[2] + t ** 3 * p[3] for t in [i / n for i in range(n + 1)]]
L_, B_, R_ = O.get('schakel', [2.9, 2.15, .27]); STAP = L_ - 4 * R_ + .06
def ketting(pts, vorm, mat, op=None, stap_=None):
    d = [0]; [d.append(d[-1] + (b - a).length) for a, b in zip(pts, pts[1:])]; n = round(d[-1] / (stap_ or STAP)); stap = d[-1] / n; i = 0
    for k in range(n):
        s = (k + .5) * stap
        while d[i + 1] < s: i += 1
        f = (s - d[i]) / max(d[i + 1] - d[i], 1e-9); p = pts[i].lerp(pts[i + 1], f); x = (pts[i + 1] - pts[i]).normalized(); y = (op(p) if op else Vector((0, 0, 1))).cross(x).normalized(); zz = x.cross(y); rol = math.radians((44 if k % 2 else -44) + random.uniform(-7, 7))
        o = obj('schakel', vorm, None, Matrix.Translation(p + Vector((0, 0, random.uniform(-.05, .05)))) @ Matrix((x, y, zz)).transposed().to_4x4() @ Matrix.Rotation(rol, 4, 'X') @ Matrix.Rotation(math.radians(random.uniform(-3, 3)), 4, 'Z'))
def naam(tekst, maat, mat):
    from fontTools.ttLib import TTFont; from fontTools.pens.recordingPen import DecomposingRecordingPen; from shapely.geometry import Polygon; from shapely.ops import unary_union
    for kern in (-.06, -.09, -.12, -.15, -.18, -.21, -.25):
        f = TTFont(f'{M}/sacramento.ttf'); gs = f.getGlyphSet(); cm = f.getBestCmap(); sch = maat / f['head'].unitsPerEm; x = 0; delen = []
        for n, t in enumerate(tekst):
            g = cm[ord(t)]; pen = DecomposingRecordingPen(gs); gs[g].draw(pen); ringen = []; cur = []
            for op, a in pen.value:
                if op == 'moveTo': cur = [a[0]]
                elif op == 'lineTo': cur.append(a[0])
                elif op == 'qCurveTo':
                    p0 = cur[-1]; q = list(a)
                    for k in range(len(q) - 1):
                        c = q[k]; e = q[k + 1] if k == len(q) - 2 else ((q[k][0] + q[k + 1][0]) / 2, (q[k][1] + q[k + 1][1]) / 2)
                        cur += [((1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * c[0] + u * u * e[0], (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * c[1] + u * u * e[1]) for u in [v / 14 for v in range(1, 15)]]; p0 = e
                elif op in ('closePath', 'endPath') and len(cur) > 2: ringen.append([((px + x) * sch, py * sch) for px, py in cur])
            vlak = None
            for r in sorted(ringen, key=lambda r: -abs(Polygon(r).area)):
                p = Polygon(r).buffer(0); vlak = p if vlak is None else (vlak.difference(p) if vlak.buffer(.01).contains(p) else vlak.union(p))
            if vlak is not None: delen.append(vlak)
            x += f['hmtx'][g][0] + (kern * f['head'].unitsPerEm if n == 0 and t.isupper() else 0)
        v = unary_union([d.buffer(.02) for d in delen]).buffer(O.get('dik', .06)); v = v.buffer(-.06).buffer(.06).simplify(.004); stukken = list(v.geoms) if v.geom_type == 'MultiPolygon' else [v]
        if len(stukken) == 1: break
        if kern < -.24: print('LOSSE DELEN in', tekst, [round(p.area, 2) for p in stukken])
    c = bpy.data.curves.new('naam', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = .32; c.bevel_depth = .13; c.bevel_resolution = 4; c.offset = -.13
    for p in stukken:
        for r in [p.exterior, *p.interiors]:
            q = list(r.coords)[:-1]; sp = c.splines.new('POLY'); sp.points.add(len(q) - 1); sp.use_cyclic_u = True
            for a, b in zip(sp.points, q): a.co = (*b, 0, 1)
    o = obj('naam', c, mat); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return me
pear = json.load(open(f'{M}/druppel.json'))
def omtrek(sch, n=80):  # rand van de steen op z = 0
    P = []
    for i in range(n):
        t = 2 * math.pi * i / n; r = max(math.sin(t / 2), 0) ** .80; P.append(Vector((.70 * math.sin(t) * r * 1.06 * sch, math.cos(t) * .96 * sch, 0)))
    return P
def hanger(J, maand, mat, draai=0, sch=5.2, basis=None):
    """Oogje, steen en zetting. De punt van de druppel wijst naar J."""
    basis = basis or Matrix.Translation(J) @ Matrix.Rotation(math.radians(draai), 4, 'Z'); H = Vector((0, -sch * .96 - 3.1, 2.75)); W = basis @ Matrix.Translation(H)
    me = bpy.data.meshes.new('steen'); me.from_pydata([Vector(v) * sch for v in pear['v']], [], pear['f']); me.update(); obj('steen', me, steen(maand), W)
    om = omtrek(sch); obj('rand', buis([p * .93 + Vector((0, 0, -.95)) for p in om], .27, True), mat, W); obj('rand2', buis([p * .60 + Vector((0, -.15 * sch * .4, -2.1)) for p in om], .22, True), mat, W)
    for t in (.0, .36, .64):  # drie klauwen: de punt en twee onderaan
        i = int(t * len(om)); p = om[i]; u = (p - Vector((0, -.25 * sch, 0))).normalized(); q = [p * .60 + Vector((0, -.06 * sch, -2.1)), p * .93 + Vector((0, 0, -.95)), p + u * .22 + Vector((0, 0, -.1)), p + u * .16 + Vector((0, 0, .42)), p - u * .38 + Vector((0, 0, .78)), p - u * .72 + Vector((0, 0, .86))]; s = []
        for a, b in zip(q, q[1:]): s += [a.lerp(b, k / 6) for k in range(6)]
        for _ in range(3): s = [s[0]] + [(s[k - 1] + s[k] * 2 + s[k + 1]) / 4 for k in range(1, len(s) - 1)] + [s[-1]]
        obj('klauw', buis(s, .34), mat, W); bm = bpy.data.meshes.new('bol'); import bmesh; b_ = bmesh.new(); bmesh.ops.create_uvsphere(b_, u_segments=20, v_segments=12, radius=.36); [setattr(f, 'smooth', True) for f in b_.faces]; b_.to_mesh(bm); obj('bol', bm, mat, W @ Matrix.Translation(s[-1]))
    # oog: een langwerpige lus van de punt naar het knooppunt
    top = om[0] + Vector((0, .35, -.35)); lus = [Vector((1.0 * math.sin(a), 1.75 * -math.cos(a) + 1.45, 0)) for a in [2 * math.pi * i / 48 for i in range(48)]]; obj('oog', buis(lus, .36, True), mat, W @ Matrix.Translation(top) @ Matrix.Rotation(math.radians(38), 4, 'Y'))
def compleet(k):
    """Een hele ketting: J is het punt waar naam, ketting en steen samenkomen."""
    J = Vector((*k['J'], 0)); mat = metaal(k.get('metaal', 'goud')); vorm = schakelvorm(L_, B_, R_); vorm.materials.append(mat); h = math.radians(k.get('hoek', -43)); zk = 1.15
    me = naam(k['naam'], k.get('maat', 15), mat); v = [w.co for w in me.vertices]; l = min(v, key=lambda c: c.x); r = max(v, key=lambda c: c.x)
    richting = Vector((math.cos(h), math.sin(h), 0)); rot = Matrix.Rotation(h, 4, 'Z'); eind = J - richting * 3.9 + Vector((0, 0, .75)); T = Matrix.Translation(eind) @ rot @ Matrix.Translation(-Vector((r.x + .55, r.y, 0))); obj('naam', me, mat, T)
    ring(T @ Vector((r.x + .55, r.y, 0)), .72, .25, mat); A = T @ Vector((l.x - .55, l.y, 0)); ring(A, .72, .25, mat)
    ring(J + Vector((0, 0, 1.2)), 1.05, .30, mat, (.35, .2, 1))
    s0 = T @ Vector((r.x + .85, r.y, .35)); ketting([s0.lerp(J + Vector((-.35, .35, zk)), i / 60) for i in range(61)], vorm, mat)
    a = [Vector((*q, zk)) for q in k['links']]; ketting(bezier([A + (a[0] - A).normalized() * .35 + Vector((0, 0, .4)), *a]), vorm, mat); b = [Vector((*q, zk)) for q in k['rechts']]; ketting(bezier([J + (b[0] - J).normalized() * .6, *b]), vorm, mat)
    hanger(J, k['maand'], mat, k.get('draai', 0), k.get('steen', 5.2))

import numpy as np
SLEUTEL = np.array([(140, 53, 55, -4), (70, 53, 55, -4), (30, 56, 58, -1), (8, 64, 62, 3), (-12, 86, 68, 8), (-34, 122, 74, 12), (-60, 156, 80, 14), (-100, 176, 88, 17), (-160, 178, 95, 20), (-260, 165, 97, 18)], float)[::-1]
def _spl(y, k):
    Y, V = SLEUTEL[:, 0], SLEUTEL[:, k]; d = np.gradient(V, Y); y = np.clip(y, Y[0], Y[-1]); i = np.clip(np.searchsorted(Y, y) - 1, 0, len(Y) - 2); h = Y[i + 1] - Y[i]; t = (y - Y[i]) / h
    return (2 * t ** 3 - 3 * t ** 2 + 1) * V[i] + (t ** 3 - 2 * t ** 2 + t) * h * d[i] + (-2 * t ** 3 + 3 * t ** 2) * V[i + 1] + (t ** 3 - t ** 2) * h * d[i + 1]
def vorm_(p): return np.sqrt((p[..., 0] / _spl(p[..., 1], 1)) ** 2 + ((p[..., 2] - _spl(p[..., 1], 3)) / _spl(p[..., 1], 2)) ** 2)
def norm_(p, h=.5):
    g = np.stack([(vorm_(p + e) - vorm_(p - e)) / (2 * h) for e in np.eye(3) * h], -1); l = np.linalg.norm(g, axis=-1, keepdims=True); return g / l, l[..., 0]
def baan(k, kant):
    """Halve ketting vanaf het knooppunt: in een V over de borst, langs de hals naar achteren. Ligt altijd op de buste."""
    J = np.array(k.get('J', [0, -60]), float); P = [J, J + [21 * kant, 27], [46 * kant, -16], [58.6 * kant, 17]]; t = np.linspace(0, 1, 500)[:, None]; q = (1 - t) ** 3 * P[0] + 3 * (1 - t) ** 2 * t * P[1] + 3 * (1 - t) * t * t * P[2] + t ** 3 * P[3]
    a, b, c = (_spl(q[:, 1], n) for n in (1, 2, 3)); z = c + b * np.sqrt(np.maximum(1 - (q[:, 0] / a) ** 2, 0)); p = np.stack([q[:, 0], q[:, 1], z], 1); th = np.arcsin(np.clip(q[-1, 0] / a[-1], -1, 1)); u = np.linspace(0, 1, 260)[1:]; ho = th + (np.pi * kant - th) * u; y = 17 + 20 * np.sin(u * np.pi / 2)
    p = np.concatenate([p, np.stack([_spl(y, 1) * np.sin(ho), y, _spl(y, 3) + _spl(y, 2) * np.cos(ho)], 1)]); return p + norm_(p)[0] * 1.05
def assen(x, z): z = z.normalized(); x = (x - z * x.dot(z)).normalized(); return Matrix((x, z.cross(x), z)).transposed().to_4x4()
def op_buste(k):
    mat = metaal(k.get('metaal', 'goud')); lv = schakelvorm(L_, B_, R_); lv.materials.append(mat); me = naam(k['naam'], k.get('maat', 14), mat); vv = [w.co for w in me.vertices]; l = min(vv, key=lambda c: c.x); r = max(vv, key=lambda c: c.x); breed = r.x - l.x + 1.1
    V3 = lambda q: Vector(q.tolist()); op = lambda q: V3(norm_(np.array([q]))[0][0]); re_, li_ = baan(k, 1), baan(k, -1); J = V3(re_[0]); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(li_, axis=0), axis=1))]); a1, a0 = np.searchsorted(d, 3.9), np.searchsorted(d, 3.9 + breed); A, E = V3(li_[a0]), V3(li_[a1])
    mid = (A + E) / 2; z = op(mid); R = assen(E - A, z); T = Matrix.Translation(E + z * .35) @ R @ Matrix.Translation(-Vector((r.x + .55, (r.y + l.y) / 2, 0))); h = math.atan2(l.y - r.y, breed); obj('naam', me, mat, T)
    re, ra = T @ Vector((r.x + .55, r.y, 0)), T @ Vector((l.x - .55, l.y, 0)); ring(re, .72, .25, mat, z); ring(ra, .72, .25, mat, z); zJ = op(J); ring(J + zJ * .3, 1.05, .30, mat, zJ + Vector((.3, .15, 0)))
    ketting([re.lerp(J, i / 60) for i in range(3, 60)], lv, mat, op); rechts = [V3(q) for q in re_]; verder = next(i for i in range(a0, len(li_)) if (V3(li_[i]) - ra).length > 7); links = [ra.lerp(V3(li_[verder]), i / 14) for i in range(14)] + [V3(q) for q in li_[verder:]]
    def fijn(P): return [P[i].lerp(P[i + 1], f / 4) for i in range(len(P) - 1) for f in range(4)] + [P[-1]]
    ketting(fijn(rechts)[4:], lv, mat, op); ketting(fijn(links)[2:], lv, mat, op)
    y = Vector((0, 1, 0)); y = (y - zJ * y.dot(zJ)).normalized(); F = Matrix((y.cross(zJ), y, zJ)).transposed().to_4x4(); hanger(Vector((0, 0, 0)), k['maand'], mat, 0, k.get('steen', 5.0), Matrix.Translation(J - zJ * .6) @ F)
if O.get('buste'):
    na, nh = 260, 420; Y = np.linspace(-255, 138, nh); T_ = 2 * np.pi * np.arange(na) / na; pts = np.stack([np.outer(_spl(Y, 1), np.sin(T_)), np.outer(Y, np.ones(na)), np.outer(_spl(Y, 2), np.cos(T_)) + _spl(Y, 3)[:, None]], -1).reshape(-1, 3); me = bpy.data.meshes.new('buste'); me.from_pydata(pts.tolist(), [], [(i * na + j, i * na + (j + 1) % na, (i + 1) * na + (j + 1) % na, (i + 1) * na + j) for i in range(nh - 1) for j in range(na)]); [setattr(f, 'use_smooth', True) for f in me.polygons]; me.update(); obj('buste', me, stuc())
def zetting(me, om, klauwen, W, mat, m):
    """Steen met twee randen en klauwen op de aangegeven plekken van de omtrek."""
    obj('steen', me, steen(m), W); obj('rand', buis([p * .94 + Vector((0, 0, -.55)) for p in om], .19, True), mat, W); obj('rand2', buis([p * .70 + Vector((0, 0, -1.25)) for p in om], .17, True), mat, W); import bmesh
    for i in klauwen:
        p = om[i % len(om)]; u = p.normalized(); q = [p * .70 + Vector((0, 0, -1.25)), p * .94 + Vector((0, 0, -.55)), p + u * .14 + Vector((0, 0, 0)), p + u * .10 + Vector((0, 0, .32)), p - u * .30 + Vector((0, 0, .58)), p - u * .52 + Vector((0, 0, .62))]; t = []
        for a, b in zip(q, q[1:]): t += [a.lerp(b, k / 6) for k in range(6)]
        for _ in range(3): t = [t[0]] + [(t[k - 1] + t[k] * 2 + t[k + 1]) / 4 for k in range(1, len(t) - 1)] + [t[-1]]
        obj('klauw', buis(t, .26), mat, W); b_ = bmesh.new(); bmesh.ops.create_uvsphere(b_, u_segments=20, v_segments=12, radius=.29); [setattr(f, 'smooth', True) for f in b_.faces]; bm = bpy.data.meshes.new('bol'); b_.to_mesh(bm); obj('bol', bm, mat, W @ Matrix.Translation(t[-1]))
# ---- tennisarmband: ronde stenen van 2 mm in vierkante bakjes, met karabijnsluiting en verlengkettinkje
def brilliant(R):
    """Rond geslepen steen met 57 vlakken. De rand ligt op z = 0."""
    import bmesh; hoog, tafel, diep = .30 * R, .56 * R, .86 * R; c = math.cos(math.pi / 8); P = [(0, 0, -diep)]; schuin = lambda q: hoog * (1 - (q - tafel) / (R - tafel))
    for k in range(8):
        a, h = k * math.pi / 4, (k + .5) * math.pi / 4; P += [(tafel * math.cos(a), tafel * math.sin(a), hoog), (.79 * R * math.cos(h), .79 * R * math.sin(h), schuin(.79 * R * c)), (.22 * R * math.cos(h), .22 * R * math.sin(h), -diep + .22 * c * (diep - .05 * R))]
    for k in range(16): a = k * math.pi / 8; P += [(R * math.cos(a), R * math.sin(a), 0), (R * math.cos(a), R * math.sin(a), -.05 * R)]
    b = bmesh.new(); [b.verts.new(p) for p in P]; b.verts.ensure_lookup_table(); bmesh.ops.convex_hull(b, input=b.verts); me = bpy.data.meshes.new('brilliant'); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); return me
def samen(delen):
    """Voegt krommen en bollen samen tot een vorm, zodat elk bakje dezelfde vorm kan gebruiken."""
    import bmesh; b = bmesh.new()
    for d, T in delen:
        o = bpy.data.objects.new('t', d); col.objects.link(o); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.transform(T); b.from_mesh(me); bpy.data.objects.remove(o)
    for f in b.faces: f.smooth = True
    me = bpy.data.meshes.new('samen'); b.to_mesh(me); return me
def bol(R):
    import bmesh; b = bmesh.new(); bmesh.ops.create_uvsphere(b, u_segments=16, v_segments=10, radius=R); me = bpy.data.meshes.new('bol'); b.to_mesh(me); return me
RS, RP = .93, 2.10
def bakje():
    h, q = .95, .30; hoek = [Vector((sx * (h - q) + q * math.cos(a), sy * (h - q) + q * math.sin(a), 0)) for sx, sy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in [math.radians(a0 + 15 * i) for i in range(7)]]
    c = buis(hoek, .085, True); c.extrude = .42; D = [(c, Matrix.Translation((0, 0, -.62)))]
    for k in range(4):
        a = math.radians(45 + 90 * k); e = Vector((math.cos(a), math.sin(a), 0)); p = [e * 1.13 + Vector((0, 0, -.55)), e * 1.12 + Vector((0, 0, -.1)), e * 1.07 + Vector((0, 0, .10)), e * .97 + Vector((0, 0, .215)), e * .86 + Vector((0, 0, .25))]; D += [(buis(p, .15), Matrix()), (bol(.165), Matrix.Translation(p[-1]))]
    return samen(D)
VAST = {}
def rij(pts, maand, mat, op=None, hoogte=1.12, wiebel=4.0):
    """Zet bakjes met stenen op een lijn. pts ligt op de ondergrond."""
    if 'bak' not in VAST: VAST['bak'] = bakje(); VAST['steen'] = brilliant(RS)
    bak = VAST.setdefault(('bak', mat.name), VAST['bak'].copy()); bak.materials.clear(); bak.materials.append(mat)
    if ('st', maand) not in VAST: VAST[('st', maand)] = VAST['steen'].copy(); VAST[('st', maand)].materials.append(steen(f'r{maand}'))
    d = [0]; [d.append(d[-1] + (b - a).length) for a, b in zip(pts, pts[1:])]; n = round(d[-1] / RP); stap = d[-1] / n; i = 0; w_ = random.Random(11)
    for k in range(n):
        s = (k + .5) * stap
        while d[i + 1] < s: i += 1
        p = pts[i].lerp(pts[i + 1], (s - d[i]) / max(d[i + 1] - d[i], 1e-9)); x = (pts[i + 1] - pts[i]).normalized(); z = op(p) if op else Vector((0, 0, 1)); y = z.cross(x).normalized(); zz = x.cross(y)
        W = Matrix.Translation(p + zz * hoogte) @ Matrix((x, y, zz)).transposed().to_4x4() @ Matrix.Rotation(math.radians(w_.uniform(-wiebel, wiebel)), 4, 'X') @ Matrix.Rotation(math.radians(w_.uniform(-wiebel, wiebel) * .7), 4, 'Y'); obj('bak', bak, None, W); obj('steen', VAST[('st', maand)], None, W @ Matrix.Rotation(math.radians(w_.uniform(0, 45)), 4, 'Z'))
def slot(T, mat):
    """Karabijnsluiting: een lus die aan de achterkant dik is, met een klein hendeltje."""
    P = [(4.7, 0, .62), (3.4, 1.35, 1.05), (1.3, 2.35, 1.22), (-1.2, 2.5, 1.02), (-3.4, 1.5, .84), (-4.4, -.3, .76), (-3.5, -1.95, .72), (-1.6, -2.45, .66), (.4, -2.05, .56), (2.4, -1.15, .66)]
    c = bpy.data.curves.new('slot', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 8; c.resolution_u = 10; sp = c.splines.new('NURBS'); sp.points.add(len(P) - 1); sp.order_u = 4; sp.use_cyclic_u = True
    for a, (x, y, r_) in zip(sp.points, P): a.co = (x, y, 0, 1); a.radius = r_ * .92
    obj('slot', c, mat, T); obj('hendel', buis([Vector((-.2, 2.9, .3)), Vector((-.5, 3.7, .75)), Vector((-.55, 4.1, .85))], .46), mat, T); obj('knop', bol(.52), mat, T @ Matrix.Translation((-.55, 4.15, .85)))
def rond_plat(k):
    """De hele armband plat neergelegd, sluiting boven, met verlengkettinkje."""
    mat = metaal(k.get('metaal', 'goud')); X, Y = k.get('plek', (0, 0)); a, b = k.get('maat', (25.4, 22.8)); g = k.get('open', 16.5); D = Matrix.Translation((X, Y, 0)) @ Matrix.Rotation(math.radians(k.get('draai', 0)), 4, 'Z'); f0 = math.radians(g); golf = lambda f: 1 + .012 * math.sin(3 * f + .6) + .008 * math.sin(5 * f)
    el = lambda f: D @ Vector((a * math.sin(f) * golf(f), b * math.cos(f) * golf(f), 0)); N = 900; pts = [el(f0 + (2 * math.pi - 2 * f0) * i / N) for i in range(N + 1)]; rij(pts, k['maand'], mat)
    R_e, L_e = pts[0], pts[-1]; op = Vector((0, 0, 1.0)); z = lambda v, h: Vector((v.x, v.y, h)); hart = D @ Vector((.2, b * 1.005, 0)); S = Matrix.Translation(z(hart, 1.35)) @ Matrix.Rotation(math.radians(k.get('draai', 0) + 4), 4, 'Z') @ Matrix.Rotation(math.radians(7), 4, 'X') @ Matrix.Scale(.80, 4)
    slot(S, mat); rechts, links = S @ Vector((4.9, 0, 0)), S @ Vector((-3.9, -1.0, 0)); ring(rechts.lerp(R_e + op, .45), 1.35, .24, mat, (.2, .3, 1)); ring(links.lerp(L_e + op, .55), 1.35, .24, mat, (-.25, .2, 1))
    kl = schakelvorm(2.05, 1.5, .2); kl.materials.append(mat); st = 2.05 - .8 + .06; u = D.to_3x3(); p0 = z(L_e, .9) + u @ Vector((.2, 1.4, 0)); p1 = p0 + u @ Vector((3.2, 7.4, 0)); p2 = p1 + u @ Vector((15.6, .9, 0))
    ketting(bezier([p0, p0 + u @ Vector((-2.2, 2.6, 0)), p1 + u @ Vector((-3.6, -1.6, 0)), p1]), kl, mat, None, st); ring(p1 + u @ Vector((1.7, .55, 0)), 1.75, .24, mat, (.1, -.12, 1)); ketting(bezier([p1 + u @ Vector((3.4, .9, 0)), p1 + u @ Vector((7, -1.0, 0)), p2 + u @ Vector((-5, 1.4, 0)), p2]), kl, mat, None, st); ring(p2 + u @ Vector((1.75, .1, 0)), 1.75, .24, mat, (-.12, .1, 1))
if O.get('arm'):
    A = O['arm']; T_arm = Matrix.Translation((*A.get('plek', (0, 0)), 0)) @ Matrix.Rotation(math.radians(A.get('hoek', 35)), 4, 'Z'); Ti = T_arm.inverted(); half = lambda u: (27 + .035 * u, 20 + .025 * u)
    nu, nf = 200, 180; vs = []
    for i in range(nu + 1):
        u = -260 + 520 * i / nu; a, b = half(u); vs += [T_arm @ Vector((u, a * math.sin(2 * math.pi * j / nf), b * math.cos(2 * math.pi * j / nf))) for j in range(nf)]
    me = bpy.data.meshes.new('arm'); me.from_pydata(vs, [], [(i * nf + j, i * nf + (j + 1) % nf, (i + 1) * nf + (j + 1) % nf, (i + 1) * nf + j) for i in range(nu) for j in range(nf)]); [setattr(f, 'use_smooth', True) for f in me.polygons]; me.update(); obj('arm', me, stuc())
    def op_arm(p): q = Ti @ p; a, b = half(q.x); return (T_arm.to_3x3() @ Vector((0, q.y / a ** 2, q.z / b ** 2))).normalized()
    def rond(f, u0, hoog, zak): u = u0 + zak * (1 - math.cos(f)); a, b = half(u); return T_arm @ Vector((u, (a + hoog) * math.sin(f), (b + hoog) * math.cos(f)))
    vk = json.load(open(f'{M}/vierkant.json'))
    for k in A.get('rijen', []):
        u0, zak, f0 = k.get('u', 0), k.get('zak', 7), math.radians(k.get('draai', 0)); rij([rond(f0 + (i - 300) * .0045, u0, 0, zak) for i in range(601)], k['maand'], metaal(k.get('metaal', 'goud')), op_arm, 1.12, 5)
    for k in A.get('armbanden', []):
        mat = metaal(k.get('metaal', 'goud')); lv = schakelvorm(L_, B_, R_); lv.materials.append(mat); u0, zak, f0 = k.get('u', 0), k.get('zak', 7), math.radians(k.get('draai', 0)); P0 = rond(f0, u0, 0, zak); z = op_arm(P0); x = (rond(f0 - .02, u0, 0, zak) - rond(f0 + .02, u0, 0, zak)).normalized(); F = Matrix.Translation(P0) @ assen(x, z) @ Matrix.Rotation(math.radians(k.get('scheef', -8)), 4, 'Z')
        r_, s_ = 3.15, 3.3; me = bpy.data.meshes.new('vierkant'); me.from_pydata([Vector(v) * r_ for v in vk['v']], [], vk['f']); me.update(); rm = [Vector((*v, 0)) * r_ for v in vk['rand']]; dicht = []
        for a, b in zip(rm, rm[1:] + rm[:1]): dicht += [a.lerp(b, t / 8) for t in range(8)]
        zetting(me, dicht, [4, 20, 36, 52], F @ Matrix.Translation((-2.22, 0, 2.1)), mat, k['stenen'][0]); me = bpy.data.meshes.new('druppel'); me.from_pydata([Vector(v) * s_ for v in pear['v']], [], pear['f']); me.update(); zetting(me, omtrek(s_), [0, 30, 50], F @ Matrix.Translation((2.12, -.1, 2.1)), mat, k['stenen'][1])
        for kant, ex in ((1, -4.75), (-1, 4.75)):
            E = F @ Vector((ex, 0, 1.0)); ring(E, .62, .19, mat, op_arm(E) + Vector((.2, .1, 0))); f1 = f0 + kant * 4.9 / 27; ketting([E.lerp(rond(f1 + kant * .06, u0, .85, zak), t / 10) for t in range(2, 10)] + [rond(f1 + kant * (.06 + t * .01), u0, .85, zak) for t in range(0, 200)], lv, mat, op_arm)
for k in O.get('rondjes', []): rond_plat(k)
for k in O.get('strengen', []): rij([Vector(q) for q in bezier([Vector((*q, k.get('z', 0))) for q in k['lijn']], 700)], k['maand'], metaal(k.get('metaal', 'goud')))
if O.get('steentjes'):
    VAST['steen'] = brilliant(RS); ste = VAST['steen']; ste.materials.append(steen(f"r{O['steentjes'][0]}")); obj('steen', ste, None, Matrix.Translation((0, 0, 1.1)) @ Matrix.Rotation(math.radians(11), 4, 'Z'))
for h_ in O.get('hangers', []): hanger(Vector((*h_['J'], 0)), h_['maand'], metaal(h_.get('metaal', 'goud')), h_.get('draai', 0), h_.get('steen', 5.2))
for k in O.get('kettingen', []): (op_buste if O.get('buste') else compleet)(k)

# ---- ondergrond, licht en camera
if O.get('zand'):
    Z = O['zand']; n = 700; g = np.linspace(-150, 150, n); X_, Y_ = np.meshgrid(g, g); rs = np.random.default_rng(Z.get('seed', 5)); buig = sum(a_ * np.sin(X_ * np.cos(t_) * f_ + Y_ * np.sin(t_) * f_ + p_) for a_, f_, t_, p_ in [(rs.uniform(1.2, 3.4), rs.uniform(.012, .05), rs.uniform(0, 6.28), rs.uniform(0, 6.28)) for _ in range(14)])
    fase = (Y_ * .92 + X_ * .30 + buig * .95) / Z.get('golf', 15); w_ = fase - np.floor(fase); prof = np.where(w_ < .68, .5 - .5 * np.cos(np.pi * w_ / .68), .5 + .5 * np.cos(np.pi * (w_ - .68) / .32)); sterk = .62 + .38 * np.sin(X_ * .021 + 1.3) * np.sin(Y_ * .017 + .4); H_ = prof * sterk * Z.get('hoog', 2.0)
    pts = np.stack([X_, Y_, H_], -1).reshape(-1, 3); me = bpy.data.meshes.new('zand'); me.from_pydata(pts.tolist(), [], [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(n - 1) for j in range(n - 1)]); [setattr(f, 'use_smooth', True) for f in me.polygons]; me.update(); obj('zand', me, stuc())
else:
    me = bpy.data.meshes.new('vlak'); q = 600; me.from_pydata([(-q, -q, 0), (q, -q, 0), (q, q, 0), (-q, q, 0)], [], [(0, 1, 2, 3)]); obj('vlak', me, stuc(), Matrix.Translation((0, 0, O.get('muur', 0))))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; 
t = w.node_tree; bg = t.nodes['Background']; bg.inputs[1].default_value = O.get('wereld', .55); tc = t.nodes.new('ShaderNodeTexCoord'); sx = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(tc.outputs['Generated'], sx.inputs[0]); r_ = t.nodes.new('ShaderNodeValToRGB'); e = r_.color_ramp.elements; e[0].position = .05; e[0].color = (.16, .12, .09, 1); e[1].position = 1; e[1].color = (1.25, 1.18, 1.08, 1); x_ = e.new(.62); x_.color = (.42, .36, .30, 1); x_ = e.new(.86); x_.color = (1.05, .97, .87, 1); t.links.new(sx.outputs[2], r_.inputs[0]); t.links.new(r_.outputs[0], bg.inputs[0])
if O.get('studio'):  # lichte en donkere vlekken rondom, zodat elk vlakje van de steen iets anders spiegelt
    ST = O['studio']; n_ = t.nodes.new('ShaderNodeTexNoise'); n_.inputs['Scale'].default_value = ST.get('schaal', 2.6); n_.inputs['Detail'].default_value = 1.5; t.links.new(tc.outputs['Generated'], n_.inputs['Vector']); r2 = t.nodes.new('ShaderNodeValToRGB'); q_ = r2.color_ramp.elements; q_[0].position = ST.get('van', .47); q_[0].color = (.012, .012, .014, 1); q_[1].position = ST.get('tot', .54); q_[1].color = (*[ST.get('licht', 2.4)] * 3, 1); t.links.new(n_.outputs[0], r2.inputs[0]); t.links.new(r2.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1
def lamp(soort, plek, doel, kracht, maat, kleur=(1, .96, .9)):
    l = bpy.data.lights.new('l', soort); l.energy = kracht; l.color = kleur
    if soort == 'AREA': l.shape = 'RECTANGLE'; l.size, l.size_y = maat
    else: l.angle = math.radians(maat)
    o = obj('l', l); o.location = plek; o.rotation_euler = (Vector(doel) - Vector(plek)).to_track_quat('-Z', 'Y').to_euler(); return o
C = Vector((*O.get('midden', (0, 0)), O.get('voor', 0))); zon = Vector(O.get('zonplek', (-150, 130, 190)))
zonlamp = lamp('SUN', C + zon, C, O.get('zon', 3.3), O.get('zonzacht', 1.3), O.get('zonkleur', (1, .93, .83))); lamp('AREA', C + Vector((-120, 60, 150)), C, 90000 * O.get('zacht', 1), (60, 160)); lamp('AREA', C + Vector((130, -30, 120)), C, 26000 * O.get('zacht', 1), (22, 150), (.95, .97, 1))
for i, (x, y, z, m_) in enumerate([(-60, 20, 150, 9), (30, 70, 160, 7), (70, -60, 130, 8), (-20, -90, 140, 10), (10, 10, 190, 6), (-95, -40, 110, 9), (95, 45, 100, 8)]): lo = lamp('AREA', C + Vector((x, y, z)), C, 9000 * O.get('vonk', 1), (m_, m_), (1, .98, .95)); lo.visible_diffuse = False
zw = principled('zwart', Base_Color=(.02, .017, .014, 1), Roughness=1.)[0]
# raam: latten die de zon breken, buiten beeld
u = zon.normalized(); e1 = u.cross(Vector((.55, .83, 0))).normalized(); e2 = u.cross(e1).normalized()
for a, b in O.get('latten', [(-95, -34), (34, 50), (88, 190)]):
    c = C + u * 330; me = bpy.data.meshes.new('lat'); me.from_pydata([c + e1 * s + e2 * t for s, t in ((a, -300), (b, -300), (b, 300), (a, 300))], [], [(0, 1, 2, 3)]); o = obj('lat', me, zw); o.visible_camera = o.visible_glossy = o.visible_diffuse = o.visible_transmission = False
if O.get('blad'):
    rb = random.Random(O['blad'].get('seed', 1))
    for bx, by, hoek, lang in O['blad']['takken']:
        for i in range(26):
            t = i / 25; k = 1 if i % 2 else -1; mid = Vector((bx, by)) + Vector((math.cos(math.radians(hoek)), math.sin(math.radians(hoek)))) * lang * t; ha = math.radians(hoek + k * (62 - 26 * t) + rb.uniform(-4, 4)); lb = lang * (.62 - .38 * t) * rb.uniform(.85, 1.1); br = lang * .030; ri = Vector((math.cos(ha), math.sin(ha))); dw = Vector((-ri.y, ri.x)); pu = [mid, mid + ri * lb * .35 + dw * br, mid + ri * lb, mid + ri * lb * .35 - dw * br]
            me = bpy.data.meshes.new('blad'); me.from_pydata([C + u * 260 + e1 * p.x + e2 * p.y for p in pu], [], [(0, 1, 2, 3)]); o = obj('blad', me, zw); o.visible_camera = o.visible_glossy = o.visible_diffuse = o.visible_transmission = False
me = bpy.data.meshes.new('kaart'); me.from_pydata([C + Vector(p) for p in ((-40, -170, 60), (90, -170, 60), (90, -150, 150), (-40, -150, 150))], [], [(0, 1, 2, 3)]); o = obj('kaart', me, zw); o.visible_diffuse = o.visible_shadow = False
cam = bpy.data.cameras.new('c'); cam.lens = 90; cam.sensor_width = O.get('sensor', 36); camo = obj('c', cam); sc.camera = camo
def camera(k):
    """Zet de camera: afstand, kijk (van onderen), opzij en midden. Een film schuift langzaam van de ene naar de andere stand."""
    c = Vector((*k.get('midden', O.get('midden', (0, 0))), O.get('voor', 0))); af = k.get('afstand', O.get('afstand', 170)); ki = math.radians(k.get('kijk', O.get('kijk', 12))); zi = math.radians(k.get('opzij', O.get('opzij', 0)))
    camo.location = c + Vector((math.sin(zi) * math.cos(ki) * af, -math.sin(ki) * af, math.cos(zi) * math.cos(ki) * af)); zr = (camo.location - c).normalized(); xr = Vector((0, 1, 0)).cross(zr).normalized(); rol = Matrix.Rotation(math.radians(k.get('rol', 0)), 3, zr)
    camo.rotation_euler = (rol @ Matrix((xr, zr.cross(xr), zr)).transposed()).to_euler(); cam.dof.use_dof = O.get('scherpte', 0) > 0; cam.dof.focus_distance = af - 3; cam.dof.aperture_fstop = O.get('scherpte', 0) or 8
camera(O)
if O.get('los'):  # alleen het voorwerp, met een doorzichtige achtergrond
    for o in col.objects:
        if o.name.startswith('vlak'): o.visible_camera = False
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = O.get('stralen', 64); cy.use_adaptive_sampling = True; cy.adaptive_threshold = O.get('drempel', .03); cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 24; cy.transmission_bounces = 24; cy.glossy_bounces = 8; cy.diffuse_bounces = 3; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 8
r = sc.render; r.resolution_x, r.resolution_y = O.get('beeld', [900, 900]); r.threads_mode = 'FIXED'; r.threads = 4; r.image_settings.file_format = 'PNG'; r.film_transparent = bool(O.get('los')); sc.view_settings.view_transform = O.get('kleur', 'AgX'); sc.view_settings.look = O.get('look', 'AgX - Medium High Contrast') if O.get('kleur', 'AgX') == 'AgX' else 'None'; sc.view_settings.exposure = O.get('belichting', 0); r.filepath = UIT
if O.get('film'):
    # langzaam op gang komen en langzaam stoppen: heen en terug afgespeeld loopt de film vanzelf rond
    F = O['film']; n = F['beelden']; van, tot = (int(a) for a in AR[2:4]) if len(AR) > 3 else (0, n); os.makedirs(UIT, exist_ok=True); r.use_persistent_data = True; r.image_settings.color_mode = 'RGB'; cy.seed = 7
    mix = lambda a, b, t: [x + (y - x) * t for x, y in zip(a, b)] if isinstance(a, list) else a + (b - a) * t
    for i in range(van, tot):
        t = i / (n - 1); t = .5 - .5 * math.cos(math.pi * t); camera({k: mix(F['van'][k], F['naar'][k], t) for k in F['van']})
        if F.get('zon'): zonlamp.rotation_euler = (-Vector(mix(F['zon'][0], F['zon'][1], t))).to_track_quat('-Z', 'Y').to_euler()
        r.filepath = f'{UIT}/{i:03d}.png'; bpy.ops.render.render(write_still=True)
elif O.get('reeks') or O.get('steentjes'):
    # dezelfde foto in alle kleuren: alleen de kleur van steen en metaal verandert
    os.makedirs(UIT, exist_ok=True); r.use_persistent_data = True; r.image_settings.color_mode = 'RGBA' if O.get('los') else 'RGB'; cy.seed = 7; st = [m for m in bpy.data.materials if m.name.startswith('steenr')][0].node_tree.nodes; mt = [m for m in bpy.data.materials if m.name.split('.')[0] in METAAL]
    for maand, soort in O.get('reeks') or [(m, '') for m in O['steentjes']]:
        c = MAAND[f'r{maand}']; [n for n in st if n.type == 'BSDF_GLASS'][0].inputs['Color'].default_value = (*[q ** O.get('diepte', .20) for q in c], 1); [n for n in st if n.type == 'BSDF_TRANSPARENT'][0].inputs['Color'].default_value = (*[q ** .8 * .75 + .05 for q in c], 1)
        for m in mt if soort else []: m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = METAAL[soort]
        r.filepath = f'{UIT}/{maand:02d}{"-" if soort else ""}{soort}.png'
        if not os.path.exists(r.filepath): bpy.ops.render.render(write_still=True)
else: bpy.ops.render.render(write_still=True)
