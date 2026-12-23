"""Ronda Malam: desa malam hari (Blender/bpy). python3 desa.py render|bake  → gambar kunci atau GLB dengan cahaya yang sudah dipanggang."""
import bpy, math, random, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.modules['desa'] = sys.modules[__name__]
from mathutils import Vector, Matrix, noise
OUT = os.environ.get('OUT', '/home/claude/ronda'); os.makedirs(OUT, exist_ok=True); random.seed(4); R = random.random
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'
def U(a, b): return a + (b - a) * R()
# ---------- bahan ----------
MATS = {}
def mat(name, c1, c2=None, rough=.8, scale=6, kind='noise', bump=.15, emit=0, spec=.3):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); MATS[name] = m; m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; h = lambda c: tuple(((int(c[i:i+2], 16) / 255) ** 2.2) for i in (1, 3, 5)) + (1,)
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    if emit: b.inputs['Emission Color'].default_value = h(c1); b.inputs['Emission Strength'].default_value = emit
    if not c2: b.inputs['Base Color'].default_value = h(c1); return m
    tc = N.new('ShaderNodeTexCoord')
    if kind == 'noise': t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6; f = t.outputs[0]
    elif kind == 'wave': t = N.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = scale; t.inputs['Distortion'].default_value = 1.5; t.inputs['Detail'].default_value = 3; t.bands_direction = 'Z'; f = t.outputs[1]
    elif kind == 'wood': t = N.new('ShaderNodeTexWave'); t.inputs['Scale'].default_value = scale; t.inputs['Distortion'].default_value = 5; t.inputs['Detail'].default_value = 4; t.bands_direction = 'X'; f = t.outputs[1]
    elif kind == 'weave': t = N.new('ShaderNodeTexChecker'); t.inputs['Scale'].default_value = scale; f = t.outputs[1]
    elif kind == 'stone': t = N.new('ShaderNodeTexVoronoi'); t.feature = 'DISTANCE_TO_EDGE'; t.inputs['Scale'].default_value = scale; f = t.outputs[0]
    L.new(tc.outputs['Object'], t.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = h(c1); r.color_ramp.elements[1].color = h(c2)
    if kind == 'stone': r.color_ramp.elements[1].position = .12
    if kind == 'noise': r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .68
    L.new(f, r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    if bump: bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .05; L.new(f, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    return m
WOOD = mat('kayu', '#4a2c18', '#8a5a30', scale=3, kind='wood', bump=.25); WOOD2 = mat('kayu2', '#2e1b10', '#5a371e', scale=4, kind='wood'); WEAVE = mat('gedek', '#a87f4a', '#d8b578', scale=22, kind='weave', bump=.3)
TILE = mat('genteng', '#6e2a1a', '#c0603a', scale=3.4, kind='wave', bump=.6); THATCH = mat('ijuk', '#5a4630', '#b09468', scale=5, kind='wave', bump=.8); STONE = mat('batu', '#3a3a3c', '#8d8f92', scale=2.6, kind='stone', bump=.5)
BAMBOO = mat('bambu', '#8f8a3c', '#cdbb62', scale=2, kind='wave', bump=.2); LEAF = mat('daun', '#1d4a22', '#5c9a3c', scale=1.6); LEAF2 = mat('daun2', '#2c6a2a', '#8cc152', scale=1.2); PALM = mat('kelapa', '#2a5a2a', '#7fae48', scale=2); TRUNK = mat('batang', '#4a3b2c', '#8a7458', scale=2.5, kind='wave', bump=.6)
RICE = mat('padi', '#7a9a30', '#e0c455', scale=1.5); WATER = mat('air', '#0e2a3c', '#1b4a5c', scale=1.2, rough=.06, bump=.03, spec=.8); WIN = mat('jendela', '#ffb347', emit=5); FLAME = mat('api', '#ff9a2e', emit=26); CLOTH = mat('kain', '#b03a3a', '#d8d0c0', scale=9, kind='weave'); SACK = mat('karung', '#b59a68', '#e2cc98', scale=14, kind='weave', bump=.3); CLAY = mat('gerabah', '#7a3a20', '#b4643c', scale=3)
BUILD, GREEN, LIT = [], [], []
def add(me, m, group, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), smooth=False):
    o = bpy.data.objects.new(me.name, me); S.collection.objects.link(o); o.matrix_world = Matrix.LocRotScale(Vector(loc), __import__('mathutils').Euler(rot), Vector(sc if hasattr(sc, '__len__') else (sc,) * 3))
    if m and not me.materials: me.materials.append(m)
    if smooth: me.shade_smooth()
    group.append(o); return o
def mesh(name, v, f):
    import bmesh; me = bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in v], [], f); me.update(); bm = bmesh.new(); bm.from_mesh(me)
    if name in ('f', 'c', 'atap', 'l'): bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free(); return me
def frus(w1, d1, w2, d2, h, z=0, ox=0): # limas terpancung
    v = [(-w1, -d1, z), (w1, -d1, z), (w1, d1, z), (-w1, d1, z), (-w2 + ox, -d2, z + h), (w2 + ox, -d2, z + h), (w2 + ox, d2, z + h), (-w2 + ox, d2, z + h)]
    return mesh('f', v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
def cyl(r1, r2, h, n=8):
    v = [(math.cos(i / n * 6.2832) * r1, math.sin(i / n * 6.2832) * r1, 0) for i in range(n)] + [(math.cos(i / n * 6.2832) * r2, math.sin(i / n * 6.2832) * r2, h) for i in range(n)]
    return mesh('c', v, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)])
def ico(sub, jit=0):
    import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    for v in bm.verts: v.co *= 1 + jit * noise.noise(v.co * 2.3 + Vector((R() * 9, 0, 0)))
    me = bpy.data.meshes.new('i'); bm.to_mesh(me); bm.free(); return me
class P: # penempatan relatif satu bangunan
    def __init__(s, x, y, rot=0, sc=1, z=0): s.m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(sc, 4)
    def __call__(s, me, m, loc=(0, 0, 0), rot=(0, 0, 0), sc=(1, 1, 1), g=None, smooth=False): o = add(me, m, BUILD if g is None else g, loc, rot, sc, smooth); o.matrix_world = s.m @ o.matrix_world; return o
def light(kind, loc, col, e, size=.15):
    l = bpy.data.lights.new('l', kind); l.energy = e; l.color = col; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = loc
    if kind == 'POINT': l.shadow_soft_size = size
    return o
WARM = (1, .55, .2)
# ---------- tanah & jalan ----------
ROADS = [(-8.6, 13.5), (0, 16), (8.6, 13.5)]; GRAN = Vector((0, -3.2))
def road_d(x, y): # jarak ke jalan terdekat
    best = 9; p = Vector((x, y))
    for r in ROADS:
        a = GRAN; b = Vector(r) * 1.25 - GRAN * .25; t = max(0, min(1, (p - a).dot(b - a) / (b - a).length_squared)); q = a.lerp(b, t); q.x += math.sin(t * 6 + r[0]) * .35; best = min(best, (p - q).length)
    return min(best, max(0, (p - GRAN).length - 2.7))
def gz(x, y): d = road_d(x, y); k = min(1, max(0, (d - .75) / .9)); return k * (.16 + .16 * noise.noise(Vector((x * .35, y * .35, 0)))) + .02 * noise.noise(Vector((x * 2, y * 2, 3)))
nx, ny, X0, X1, Y0, Y1 = 110, 130, -15, 15, -11, 24
v = []; cols = []
for j in range(ny + 1):
    for i in range(nx + 1): x, y = X0 + (X1 - X0) * i / nx, Y0 + (Y1 - Y0) * j / ny; v.append((x, y, gz(x, y))); cols.append(road_d(x, y))
g = mesh('tanah', v, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]); g.shade_smooth()
at = g.color_attributes.new('jalan', 'FLOAT_COLOR', 'POINT')
for i, d in enumerate(cols): k = min(1, max(0, (d - .7 - .25 * noise.noise(Vector((v[i][0] * 1.7, v[i][1] * 1.7, 1)))) / .45)); at.data[i].color = (k, k, k, 1)
uv = g.uv_layers.new(name='UVMap')
for l in g.loops: c = v[l.vertex_index]; uv.data[l.index].uv = ((c[0] - X0) / (X1 - X0), (c[1] - Y0) / (Y1 - Y0))
gm = bpy.data.materials.new('tanah'); gm.use_nodes = True; N, L = gm.node_tree.nodes, gm.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = .9
def ramp(sc, a, c, det=8): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], n.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .32, .7; e[0].color, e[1].color = a, c; L.new(n.outputs[0], r.inputs[0]); return r, n
gr, gn = ramp(3.2, (.022, .07, .014, 1), (.13, .24, .045, 1)); dr, dn = ramp(2.4, (.13, .075, .035, 1), (.36, .23, .12, 1)); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; ca = N.new('ShaderNodeVertexColor'); ca.layer_name = 'jalan'
L.new(ca.outputs[0], mx.inputs[0]); L.new(dr.outputs[0], mx.inputs[6]); L.new(gr.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], b.inputs['Base Color']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .08; fn = N.new('ShaderNodeTexNoise'); fn.inputs['Scale'].default_value = 9; fn.inputs['Detail'].default_value = 8; L.new(fn.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
GROUND = add(g, gm, [])
# ---------- bangunan ----------
def lantern(p, x, y, z, e=55):
    p(cyl(.09, .09, .22, 8), WIN, (x, y, z)); p(cyl(.15, .02, .1, 8), WOOD2, (x, y, z + .22)); w = p.m @ Vector((x, y, z + .1)); light('POINT', w + p.m.to_3x3() @ Vector((0, -.22, -.12)), WARM, e, .12); LIT.append((*w, .8))
def house(x, y, rot, sc=1, roof=TILE, lit=True):
    p = P(x, y, rot, sc, gz(x, y) - .05); p(frus(1.75, 1.35, 1.65, 1.25, .28), STONE); p(frus(1.3, .95, 1.3, .95, 1.35, .28), WEAVE)
    for a in (-1.33, 0, 1.33):
        for c in (-.97, .97): p(cyl(.07, .06, 1.4, 6), WOOD, (a, c, .26))
    for a in (-1.6, 1.6): p(cyl(.055, .05, 1.2, 6), WOOD, (a, -1.2, .28))
    p(frus(2.15, 1.75, 1.05, .75, .55, 1.42), roof); p(frus(1.07, .77, .62, .08, .85, 1.95), roof); p(frus(.66, .1, .7, .07, .1, 2.78), WOOD2)
    p(frus(.3, .03, .3, .03, .95), WOOD2, (0, -.97, .3))
    for a in (-.82, .82): p(frus(.24, .03, .24, .03, .42), WIN if lit else WOOD2, (a, -.965, .75)); p(frus(.29, .02, .29, .02, .06), WOOD, (a, -.98, 1.18)); p(frus(.02, .02, .02, .02, .42), WOOD, (a, -1.0, .75))
    if lit: lantern(p, 1.05, -1.3, 1.1)
    p(cyl(.2, .26, .3, 10), CLAY, (-1.45, -1.05, .28), smooth=True); p(cyl(.14, .19, .22, 10), CLAY, (-1.05, -1.15, .28), smooth=True)
def lumbung(x, y):
    p = P(x, y, 0, .92, 0)
    for a in (-.95, .95):
        for c in (-.65, 0, .65): p(cyl(.24, .2, .12, 10), STONE, (a, c, 0)); p(cyl(.1, .09, .75, 8), WOOD, (a, c, .1)); p(cyl(.22, .22, .06, 12), WOOD2, (a, c, .72))
    p(frus(1.15, .85, 1.15, .85, .12, .8), WOOD); p(frus(1.02, .72, 1.4, .95, 1.35, .92), WEAVE)
    for a in (-1, 0, 1): p(frus(.05, .04, .05, .04, 1.4), WOOD, (a * 1.2, -.86, .92), (-.17, -a * .27, 0))
    p(frus(.28, .03, .28, .03, .55), WOOD2, (0, -.86, 1.2), (-.17, 0, 0)); 
    n = 10; vv = []; ff = [] # atap ijuk melengkung ala leuit
    for i in range(n + 1):
        t = i / n * 2 - 1; hh = 1.55 + .42 * t * t; wd = 1.28 + .08 * t * t; xx = t * 1.85
        vv += [(xx, -wd, 2.12 + .1 * t * t), (xx, -wd * .55, 2.12 + hh * .5), (xx, 0, 2.2 + hh), (xx, wd * .55, 2.12 + hh * .5), (xx, wd, 2.12 + .1 * t * t), (xx, 0, 2.0)]
        if i:
            for k in range(6): a, bq = (i - 1) * 6 + k, (i - 1) * 6 + (k + 1) % 6; ff.append((a, bq, bq + 6, a + 6))
    ff += [tuple(range(6))[::-1], tuple(range(n * 6, n * 6 + 6))]; p(mesh('atap', vv, ff), THATCH)
    for a in (-1.88, 1.88): p(frus(.04, .05, .04, .05, .75), WOOD, (a, .0, 3.9), (.5, 0, 0)); p(frus(.04, .05, .04, .05, .75), WOOD, (a, .0, 3.9), (-.5, 0, 0))
    for a in (-.2, .2): p(cyl(.04, .04, 1.35, 6), BAMBOO, (a, -1.45, 0), (-.5, 0, 0))
    for i in range(5): p(cyl(.025, .025, .44, 5), BAMBOO, (-.22, -1.38 + i * .125, .2 + i * .22), (0, 1.5708, 0))
    for i, (a, c, z) in enumerate([(1.75, -.9, 0), (2.15, -.6, 0), (1.9, -.75, .32), (-1.8, -.95, 0), (-2.1, -.55, 0)]): p(ico(2, .15), SACK, (a, c, z + .2), (0, 0, i), (.3, .24, .26), smooth=True)
    lantern(p, -1.35, -1.05, 1.55, 70); lantern(p, 1.35, -1.05, 1.55, 70)
def pos(x, y, rot):
    p = P(x, y, rot, 1, gz(x, y)); p(frus(.95, .8, .95, .8, .1, .45), WOOD)
    for a in (-.88, .88):
        for c in (-.73, .73): p(cyl(.055, .05, 2.0, 6), BAMBOO, (a, c, 0))
    p(frus(.9, .03, .9, .03, .6), WEAVE, (0, .74, .55)); p(frus(1.25, 1.1, .1, .1, .75, 1.95), TILE); p(cyl(.13, .13, .62, 10), WOOD2, (-1.08, -.5, 1.05), smooth=True); p(frus(.03, .02, .03, .02, .4), WIN, (-1.08, -.63, 1.15)); p(frus(.01, .01, .01, .01, .3), WOOD, (-1.08, -.5, 1.65)); lantern(p, .5, -.6, 1.5, 60)
def torch(x, y): z = gz(x, y); p = P(x, y, 0, 1, z); p(cyl(.05, .045, 1.35, 6), BAMBOO); p(cyl(.07, .1, .18, 8), WOOD2, (0, 0, 1.3)); p(ico(2, .3), FLAME, (0, 0, 1.6), sc=(.09, .09, .17), smooth=True); light('POINT', (x, y, z + 1.95), WARM, 120, .12); LIT.append((x, y, z + 1.6, 1.15))
def fence(a, bq):
    a, bq = Vector(a), Vector(bq); n = max(2, int((bq - a).length / .42)); d = (bq - a).normalized(); an = math.atan2(d.y, d.x)
    for i in range(n + 1): q = a.lerp(bq, i / n); add(cyl(.045, .04, U(.62, .8), 6), BAMBOO, BUILD, (q.x, q.y, gz(q.x, q.y) - .05), (U(-.06, .06), U(-.06, .06), 0))
    for h in (.25, .5): c = a.lerp(bq, .5); add(cyl(.03, .03, (bq - a).length, 5), BAMBOO, BUILD, (a.x, a.y, gz(a.x, a.y) + h), (0, 1.5708 - math.atan2(gz(bq.x, bq.y) - gz(a.x, a.y), (bq - a).length), an))
# ---------- tanaman ----------
def frond(L=2.0, w=.3, droop=1.0, n=7, seg=True):
    vv, ff = [], []
    for i in range(n + 1): t = i / n; z = .55 * math.sin(t * 1.9) - droop * t * t * 1.15; ww = w * math.sin(math.pi * (.08 + .9 * t)) ; vv += [(t * L, -ww, z - ww * .55), (t * L, 0, z), (t * L, ww, z - ww * .55)]; ff += [(i * 3 - 3, i * 3 - 2, i * 3 + 1, i * 3), (i * 3 - 2, i * 3 - 1, i * 3 + 2, i * 3 + 1)] if i else []
    return mesh('pelepah', vv, ff)
FR = [frond(U(1.7, 2.2), .24, U(.8, 1.3)) for _ in range(4)]; BN = [frond(U(1.0, 1.4), .3, U(.4, .8), 5) for _ in range(4)]
for q in FR: q.materials.append(PALM)
for q in BN: q.materials.append(LEAF2)
def palm(x, y, h=4.6):
    z = gz(x, y); lx, ly = U(-.8, .8), U(-.5, .3); pr = Vector((x, y, z - .1)); n = 6
    for i in range(1, n + 1): t = i / n; q = Vector((x + lx * t * t, y + ly * t * t, z + h * t)); d = q - pr; o = add(cyl(.17 - .07 * (t - 1 / n), .17 - .07 * t, d.length * 1.03, 8), TRUNK, GREEN, pr, smooth=True); o.matrix_world = Matrix.Translation(pr) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); pr = q
    for i in range(13): add(FR[i % 4], None, GREEN, pr, (U(-.15, .15), U(-.55, .15), i / 13 * 6.283 + U(-.15, .15)), U(.85, 1.1))
    for i in range(4): add(ico(1), CLAY, GREEN, pr + Vector((U(-.2, .2), U(-.2, .2), -.15)), sc=.13, smooth=True)
def banana(x, y):
    z = gz(x, y); add(cyl(.12, .07, 1.1, 8), LEAF2, GREEN, (x, y, z), smooth=True)
    for i in range(8): add(BN[i % 4], None, GREEN, (x, y, z + 1.05), (0, U(-.75, -.25), i / 8 * 6.283 + R()), U(.8, 1.1))
def leafball(n=150):
    vv, ff = [], []
    for i in range(n):
        a, c = R() * 6.283, 2 * R() - 1; s_ = math.sqrt(1 - c * c); q = Vector((s_ * math.cos(a), s_ * math.sin(a), abs(c) * .9)) * U(.78, 1.05); t = q.cross(Vector((U(-1, 1), U(-1, 1), U(-1, 1)))).normalized(); u_ = q.normalized().cross(t); l = U(.13, .22); k = len(vv); vv += [q - t * l, q + u_ * l * .55 + q.normalized() * .05, q + t * l, q - u_ * l * .55 + q.normalized() * .05]; ff.append((k, k + 1, k + 2, k + 3))
    return mesh('semak', vv, ff)
LB = [leafball() for _ in range(4)]
for i, q in enumerate(LB): q.materials.append(LEAF if i % 2 else LEAF2)
CORE = ico(1); CORE.materials.append(LEAF)
def bush(x, y, s_=.6): z = gz(x, y); add(LB[int(R() * 4)], None, GREEN, (x, y, z), (0, 0, R() * 6), (s_, s_, s_ * .85)); add(CORE, None, GREEN, (x, y, z), sc=s_ * .8)
def tree(x, y, s_=1):
    z = gz(x, y); add(cyl(.2 * s_, .12 * s_, 1.7 * s_, 8), TRUNK, GREEN, (x, y, z), smooth=True)
    for a, c, h, q in [(0, 0, 2.2, 1.05), (.7, .2, 1.8, .75), (-.65, -.1, 1.85, .8), (.1, -.6, 1.75, .65)]: add(LB[int(R() * 4)], None, GREEN, (x + a * s_, y + c * s_, z + h * s_), (0, 0, R() * 6), q * s_); add(CORE, None, GREEN, (x + a * s_, y + c * s_, z + h * s_), sc=q * s_ * .85)
def tuft(n=5, h=.3, w=.03):
    vv, ff = [], []
    for i in range(n): a = R() * 6.283; c, s_ = math.cos(a), math.sin(a); r = U(0, .08); H = h * U(.7, 1.2); ln = U(.05, .16); k = len(vv); vv += [(r * c - s_ * w, r * s_ + c * w, 0), (r * c + s_ * w, r * s_ - c * w, 0), ((r + ln) * c, (r + ln) * s_, H)]; ff.append((k, k + 1, k + 2))
    return mesh('rumput', vv, ff)
TF = [tuft() for _ in range(4)]; PD = [tuft(7, .42, .022) for _ in range(4)]
for i, q in enumerate(TF): q.materials.append(LEAF2 if i % 2 else LEAF)
for q in PD: q.materials.append(RICE)
def sawah(x, y, w, d, rot, z0):
    p = P(x, y, rot, 1, z0); p(frus(w + .34, d + .34, w + .12, d + .12, .34, -.16), mat('pematang', '#2c4a1c', '#6f8a3a', scale=3)); p(frus(w, d, w, d, .02, .17), WATER)
    for i in range(int(w * 2 / .33)):
        for j in range(int(d * 2 / .33)): p(PD[int(R() * 4)], None, (-w + .2 + i * .33 + U(-.04, .04), -d + .2 + j * .33 + U(-.04, .04), .17), (0, 0, R() * 6), U(.85, 1.1), g=GREEN)
# ---------- susunan ----------
lumbung(0, -3.2); house(-5.6, -1.6, .55); house(5.6, -1.4, -.6); house(-2.95, 8.7, .1, .82); house(3.05, 9.3, -.1, .84, THATCH); house(-10.6, 8.2, .7, .95, THATCH); house(11.2, 5.0, -.8, .95); pos(2.15, 4.9, -.1)
sawah(-8.9, 2.6, 1.5, 1.2, .1, .3); sawah(-11.8, 1.4, 1.2, 1.3, .1, .48); sawah(8.6, 1.4, 1.35, 1.1, -.12, .3); sawah(-3.6, 12.2, 1.2, .9, .05, .25)
for x, y in [(-2.35, -.2), (2.35, -.6), (-4.8, 3.0), (-1.15, 4.4), (1.15, 7.0), (4.9, 3.4), (-7.6, 9.3), (7.4, 9.6), (-1.1, 12.0)]: torch(x, y)
for a, c in [((-7.4, -3.4), (-3.9, -4.4)), ((7.4, -3.2), (3.9, -4.4)), ((-6.3, 4.4), (-5.2, 5.0)), ((-2.9, 5.2), (-1.7, 6.6)), ((1.35, 10.8), (3.4, 11.4)), ((6.4, 4.4), (8.6, 7.2))]: fence(a, c)
for x, y, h in [(-7.6, .4, 4.8), (7.7, -3.0, 4.4), (-8.4, -4.0, 5.0), (9.6, 8.6, 5.2), (-10.4, 12.6, 5.2), (2.7, 13.0, 5.0), (4.9, 13.0, 4.6), (-12.8, 6.0, 5), (12.8, 1.4, 5)]: palm(x, y, h)
for x, y in [(-4.9, 1.2), (4.7, 1.4), (7.6, .0), (-8.3, 7.0), (7.4, 6.2), (-1.7, 10.9)]: banana(x, y)
for x, y, s_ in [(-9.8, 11.6, 1.2), (10.6, 11.2, 1.3), (-4.4, 14, 1.2), (4.6, 14.6, 1.3), (-12.6, 14, 1.4), (12.8, 14.6, 1.4), (-10.8, -1.6, 1.1), (10.8, -1.4, 1.1), (-8, 17, 1.5), (0, 20, 1.5), (8, 17.5, 1.5)]: tree(x, y, s_)
k = 0
while k < 60:
    x, y = U(-13, 13), U(-7, 19)
    if road_d(x, y) > 1.5 and all((Vector((x, y)) - Vector(q)).length > 2.4 for q in [(-5.6, -1.6), (5.6, -1.4), (-2.95, 8.7), (3.05, 9.3), (-10.6, 8.2), (11.2, 5), (-8.9, 2.6), (-11.8, 1.4), (8.6, 1.4), (-3.6, 12.2), (0, -3.2), (2.15, 4.9)]): bush(x, y, U(.28, .62)); k += 1
k = 0
while k < 2600:
    x, y = U(-13, 13), U(-8, 18)
    if road_d(x, y) > .95: add(TF[int(R() * 4)], None, GREEN, (x, y, gz(x, y) - .02), (0, 0, R() * 6), U(.6, 1.25)); k += 1
for i in range(70): # batu tepi jalan
    x, y = U(-9, 9), U(-6, 15); d = road_d(x, y)
    if .7 < d < 1.25: add(ico(1, .4), STONE, BUILD, (x, y, gz(x, y)), (R(), R(), R()), (U(.08, .2), U(.08, .2), U(.05, .12)))
# ---------- langit, bulan, latar ----------
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; bg = W.node_tree.nodes['Background']; bg.inputs[0].default_value = (.045, .085, .2, 1); bg.inputs[1].default_value = .62
WN, WL = W.node_tree.nodes, W.node_tree.links; wt = WN.new('ShaderNodeTexCoord'); wx = WN.new('ShaderNodeSeparateXYZ'); wr = WN.new('ShaderNodeValToRGB'); e = wr.color_ramp.elements; e[0].position, e[1].position = 0, .55; e[0].color, e[1].color = (.16, .15, .30, 1), (.012, .03, .10, 1); m_ = wr.color_ramp.elements.new(.2); m_.color = (.05, .085, .23, 1); WL.new(wt.outputs['Generated'], wx.inputs[0]); WL.new(wx.outputs[2], wr.inputs[0]); WL.new(wr.outputs[0], bg.inputs[0])
moon = light('SUN', (0, 0, 10), (.5, .66, 1), .95); moon.data.angle = .02; moon.rotation_euler = (math.radians(40), math.radians(-26), 0)
SKY = []
def silhouette(y, pts, m): vv = [(x, y, -1) for x, _ in pts] + [(x, y, z) for x, z in pts]; n = len(pts); add(mesh('gunung', vv, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]), m, SKY)
silhouette(90, [(-120, 6), (-70, 9), (-40, 16), (-22, 30), (-14, 33), (-8, 31), (10, 17), (34, 10), (60, 14), (120, 7)], mat('g1', '#31487a', emit=.32)); silhouette(60, [(-90, 5), (-50, 9), (-30, 6), (-5, 8), (18, 6), (34, 11), (52, 8), (90, 5)], mat('g2', '#1d3058', emit=.2))
add(ico(4), mat('bulan', '#fff1cf', emit=2.4), SKY, (24, 88, 40), sc=4.2, smooth=True)
for i in range(170): add(ico(1), mat('bintang', '#dfe8ff', emit=3), SKY, (U(-110, 110), 95, U(14, 85)), sc=U(.08, .24))
tri = lambda os_: sum(len(o.data.loop_triangles) or sum(len(p.vertices) - 2 for p in o.data.polygons) for o in os_)
print('segitiga bangunan', tri(BUILD), 'tanaman', tri(GREEN), 'tanah', tri([GROUND]), 'lampu', len(LIT), flush=True)
def cam(loc, tgt, lens, rx, ry):
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(c); c.location = loc; c.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = lens; c.data.sensor_fit = 'VERTICAL'; c.data.sensor_height = 24; S.camera = c; S.render.resolution_x, S.render.resolution_y = rx, ry; return c
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .55
S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 2; S.cycles.sample_clamp_indirect = 3; S.cycles.use_light_tree = True
import warga  # tokoh
if __name__ == '__main__' and 'render' in sys.argv: # lampu tambahan khusus film: cahaya wajah hangat + cahaya tepi biru
    FL = []
    for loc, tgt, col, e, sz in [((-4.5, -10.5, 4.2), (-.2, -6.2, 1), (1, .72, .45), 130, 2.2), ((5.5, -1.5, 5), (0, -6, 1), (.45, .6, 1), 330, 1.5)]:
        o = light('AREA', loc, col, e); o.data.size = sz; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); FL.append(o)
if __name__ == '__main__' and 'render' in sys.argv:
    S.cycles.samples = int(os.environ.get('SPP', 24))
    warga.hide_src(); sets = {'game': [('darto', -.3, 3.4, 2.9, 1.25), ('sari', -4.0, 2.3, 2.6, 1.25), ('wulan', 3.6, 2.4, -2.7, 1.25), ('tuyul', .3, 8.6, 0, 1.3), ('tuyul', -5.4, 7.6, .5, 1.3)], 'film': [('darto', -.4, -6.4, -.25, 1.15), ('sari', -1.75, -6.1, .1, 1.1), ('wulan', .95, -6.1, -.45, 1.1), ('tuyul', 2.75, -4.7, -.9, 1.1)]}
    placed = {k_: [o for q in v_ for o in warga.place(*q)] for k_, v_ in sets.items()}
    for n, a in {'game': ((0, -13.2, 16.5), (0, 2.7, 0), 25, 540, 960), 'film': ((-1.6, -10.6, 1.35), (.35, -3.0, 1.75), 27, 960, 540)}.items():
        cam(*a); [setattr(o, 'hide_render', n == 'game') for o in SKY + FL]; [setattr(o, 'hide_render', k_ != n) for k_, v_ in placed.items() for o in v_]; S.render.filepath = f'{OUT}/k_{n}.png'; t = time.time(); bpy.ops.render.render(write_still=True); print(n, round(time.time() - t), 'dtk', flush=True)

if __name__ == '__main__' and 'bake' in sys.argv:
    import numpy as np
    spp = int(os.environ.get('SPP', 48)); TX = int(os.environ.get('TX', 2048)); warga.hide_src(); [setattr(o, 'hide_render', True) for o in SKY]; cam((0, -13.2, 16.5), (0, 2.7, 0), 25, 540, 960)
    def join(L, name, uv=False):
        bpy.ops.object.select_all(action='DESELECT')
        for o in L: o.data = o.data.copy(); o.select_set(True)
        bpy.context.view_layer.objects.active = L[0]
        if len(L) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.name = name; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
    def smart(L, m=.003):
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
        for o in L:
            while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
            o.data.uv_layers.new(name='UVMap')
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=m); bpy.ops.object.mode_set(mode='OBJECT')
    def bake(L, img, typ, spp_, filt=None):
        for o in L:
            for sl in o.material_slots: nt = sl.material.node_tree; n = nt.nodes.get('BAKE') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'BAKE'; n.image = img; nt.nodes.active = n
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; S.cycles.samples = spp_; t = time.time()
        kw = dict(type=typ, margin=8, use_clear=True); 
        if filt: kw['pass_filter'] = filt
        S.render.bake.view_from = 'ACTIVE_CAMERA' if typ == 'COMBINED' else 'ABOVE_SURFACE'
        bpy.ops.object.bake(**kw); print('panggang', L[0].name, typ, round(time.time() - t), 'dtk', flush=True)
    def view(img, path, fmt='JPEG'): # terapkan warna film (AgX) lalu simpan sebagai gambar siap pakai
        S.render.image_settings.file_format = fmt; S.render.image_settings.quality = 88; S.render.image_settings.color_mode = 'RGB'; img.save_render(path, scene=S)
    B, G_ = join(BUILD, 'bangunan'), join(GREEN, 'tanaman'); smart([B], .0015)
    bpy.context.view_layer.update()
    ig = bpy.data.images.new('b_tanah', TX, TX, float_buffer=True); bake([GROUND], ig, 'COMBINED', spp); ib = bpy.data.images.new('b_bangunan', TX, TX, float_buffer=True); bake([B], ib, 'COMBINED', spp)
    from PIL import Image, ImageFilter
    import cv2
    for im, n in ((ig, 'tanah'), (ib, 'bangunan')): # bersihkan bintik sebelum disimpan
        a = np.empty(TX * TX * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(TX, TX, 4); c = a[..., :3].copy(); c = cv2.bilateralFilter(np.log1p(c * 8), 5, .12, 2.0) if n == 'tanah' else cv2.bilateralFilter(np.log1p(c * 8), 5, .10, 1.4); a[..., :3] = np.expm1(c) / 8; im.pixels.foreach_set(a.ravel()); view(im, f'{OUT}/{n}.jpg')
    # tanaman: warna per titik
    at = G_.data.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); G_.data.color_attributes.active_color = at; bpy.ops.object.select_all(action='DESELECT'); G_.select_set(True); bpy.context.view_layer.objects.active = G_; S.cycles.samples = 64; t = time.time(); S.render.bake.target = 'VERTEX_COLORS'; S.render.bake.view_from = 'ACTIVE_CAMERA'; bpy.ops.object.bake(type='COMBINED', target='VERTEX_COLORS'); S.render.bake.target = 'IMAGE_TEXTURES'; print('panggang tanaman', round(time.time() - t), 'dtk', flush=True)
    n = len(at.data); col = np.empty(n * 4, np.float32); at.data.foreach_get('color', col); w_ = 512; h_ = -(-n // w_); im = bpy.data.images.new('vc', w_, h_, float_buffer=True); buf = np.ones(w_ * h_ * 4, np.float32); buf[:n * 4] = col; im.pixels.foreach_set(buf); view(im, f'{OUT}/_vc.png', 'PNG'); px = np.asarray(Image.open(f'{OUT}/_vc.png').convert('RGB'), np.float32)[::-1].reshape(-1, 3)[:n] / 255
    out = np.ones((n, 4), np.float32); out[:, :3] = np.where(px <= .04045, px / 12.92, ((px + .055) / 1.055) ** 2.4); at.data.foreach_set('color', out.ravel())
    # tokoh: warna asli x bayangan lipatan, satu atlas bersama
    for o in [GROUND, B, G_]: o.hide_render = True
    W_ = []
    for i, (nm, L) in enumerate(warga.CH.items()): [setattr(o, 'hide_render', False) for o in L]; o = join(L, nm); o.location.x = 0; W_.append(o)
    for i, o in enumerate(W_): o.location.x = i * 6
    smart(W_, .004); bpy.context.view_layer.update(); ic = bpy.data.images.new('b_warna', 1024, 1024); bake(W_, ic, 'DIFFUSE', 4, {'COLOR'}); ia = bpy.data.images.new('b_ao', 1024, 1024, float_buffer=True); bake(W_, ia, 'AO', 48)
    A = np.empty(1024 * 1024 * 4, np.float32); ic.pixels.foreach_get(A); Z = np.empty_like(A); ia.pixels.foreach_get(Z); A = A.reshape(1024, 1024, 4)[::-1, :, :3]; Z = Z.reshape(1024, 1024, 4)[::-1, :, :1]; Image.fromarray((np.clip(A * (.45 + .55 * Z), 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/warga.jpg', quality=90)
    for o in W_: o.location.x = 0
    def flat(o, name): m = bpy.data.materials.new(name); o.data.materials.clear(); o.data.materials.append(m)
    flat(GROUND, 'tanah'); flat(B, 'bangunan'); flat(G_, 'tanaman'); [flat(o, 'warga') for o in W_]; GROUND.name = 'tanah'
    while GROUND.data.color_attributes: GROUND.data.color_attributes.remove(GROUND.data.color_attributes[0])
    for L, f, nrm in (([GROUND, B, G_], 'desa', False), (W_, 'warga', True)):
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
        bpy.ops.export_scene.gltf(filepath=f'{OUT}/{f}.glb', use_selection=True, export_normals=nrm, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_materials='PLACEHOLDER', export_yup=True)
    import json; json.dump([[round(a, 2) for a in (l[0], l[2], -l[1], l[3])] for l in LIT], open(f'{OUT}/lampu.json', 'w'))
