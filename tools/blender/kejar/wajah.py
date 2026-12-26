"""Wajah dan tangan manusia untuk Bu Sari. Bentuk dasar: MakeHuman (data CC0), dibentuk ulang dan diberi ekspresi di sini.
Butuh salinan data: git clone https://github.com/makehumancommunity/makehuman ke $MAKEHUMAN (bawaan /tmp/mh)."""
import os, math, numpy as np, bpy, json
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
MH = os.environ.get('MAKEHUMAN', '/tmp/mh') + '/makehuman/data'
V, G, g = [], {}, None
for l in open(MH + '/3dobjs/base.obj'):
    if l[:2] == 'v ': V.append([float(x) for x in l.split()[1:4]])
    elif l[:2] == 'g ': g = l[2:].strip()
    elif l[:2] == 'f ': G.setdefault(g, []).append([int(q.split('/')[0]) - 1 for q in l.split()[1:]])
V = np.array(V)
def tgt(n):
    D = np.zeros_like(V)
    for l in open(f'{MH}/targets/{n}.target'):
        if l[0] in '#\n': continue
        i, x, y, z = l.split(); D[int(i)] = float(x), float(y), float(z)
    return D
LR = lambda n: tgt(n.replace('*', 'l')) + tgt(n.replace('*', 'r'))
DASAR = V + .72 * tgt('macrodetails/asian-female-young') + .28 * tgt('macrodetails/asian-female-old') + .75 * tgt('macrodetails/universal-female-young-averagemuscle-averageweight') + .25 * tgt('macrodetails/universal-female-old-averagemuscle-averageweight')
for w, n in ((.45, 'head/head-oval'), (.35, 'nose/nose-width3-incr'), (.30, 'mouth/mouth-lowerlip-volume-incr'), (.30, 'mouth/mouth-upperlip-volume-incr'), (.35, 'chin/chin-width-decr'), (.25, 'mouth/mouth-angles-up')): DASAR = DASAR + w * tgt(n)
for w, n in ((1.35, 'eyes/*-eye-scale-incr'), (.35, 'eyes/*-eye-height2-incr'), (.35, 'cheek/*-cheek-bones-incr'), (.25, 'cheek/*-cheek-volume-incr'), (.3, 'eyes/*-eye-corner2-up')): DASAR = DASAR + w * LR(n)
BARU = bool(os.environ.get('WAJAH_BARU')) # wajah versi 2 (26 Des 2026): mata lebih besar, garis rambut turun, alis lembut; versi lama tetap untuk gambar yang sudah jadi
if BARU:
    for w, n in ((.30, 'head/head-round'), (.30, 'chin/chin-height-decr'), (.25, 'chin/chin-width-decr'), (-.20, 'nose/nose-width3-incr'), (.25, 'mouth/mouth-scale-horiz-incr')): DASAR = DASAR + w * tgt(n)
    for w, n in ((1.7, 'eyes/*-eye-scale-incr'), (.45, 'eyes/*-eye-height2-incr'), (.15, 'cheek/*-cheek-volume-incr')): DASAR = DASAR + w * LR(n)
X = 'expression/units/asian/'
EKS = {k: sum(tgt(X + n) for n in v) for k, v in dict(kedip=['eye-left-closure', 'eye-right-closure'], lebar=['eye-left-opened-up', 'eye-right-opened-up'], turun=['eyebrows-left-down', 'eyebrows-right-down'], naik=['eyebrows-left-up', 'eyebrows-right-up'], sedih=['eyebrows-left-inner-up', 'eyebrows-right-inner-up'], senyum=['mouth-corner-puller'], buka=['mouth-open'], tekan=['mouth-compression'], monyong=['mouth-pursing'], bicara=['mouth-parling'], cibir=['mouth-depression'], gigi=['mouth-upward-retraction'], tarik=['mouth-retraction'], hidung=['nose-compression'], leher=['neck-platysma'], alisL=['eyebrows-left-up', 'eyebrows-left-extern-up'], alisR=['eyebrows-right-up', 'eyebrows-right-extern-up'], sipit=['eye-left-slit', 'eye-right-slit']).items()}
J = lambda n: DASAR[sorted({i for f in G['joint-' + n] for i in f})].mean(0)
MATA = {s: J(f'{s}-eye') for s in 'lr'}
ROLL = np.array([[0, 0, 1.], [1, 0, 0], [0, 1, 0]]) # (x kiri, y atas, z depan) → (depan, kiri, atas)
PUS = (MATA['l'] + MATA['r']) / 2 + np.array([0, .12, -.75]); SK = .146 # pusat kepala, skala ke satuan game
lok = lambda P: ((np.asarray(P) - PUS) @ ROLL.T) * SK
leher = J('neck')[1] + .05
KEP = [f for f in G['body'] if min(DASAR[i][1] for i in f) > leher - .42 and max(abs(DASAR[i][0]) for i in f) < (9 if min(DASAR[i][1] for i in f) > leher + .35 else .62)]
IDX = sorted({i for f in KEP for i in f}); NEW = {o: n for n, o in enumerate(IDX)}; KEPF = [[NEW[i] for i in f] for f in KEP]
def topeng(*N):
    m = sum(np.linalg.norm(tgt(n), axis=1) for n in N); return np.clip(m / np.percentile(m[m > 1e-6], 80), 0, 1)[IDX]
BIBIR = topeng('mouth/mouth-lowerlip-volume-incr', 'mouth/mouth-upperlip-volume-incr'); PIPI = np.maximum(topeng('cheek/l-cheek-volume-incr'), topeng('cheek/r-cheek-volume-incr')); KELOPAK = np.maximum(topeng(X + 'eye-left-closure'), topeng(X + 'eye-right-closure')); HIDUNG = topeng('nose/nose-volume-incr')
def bahan():
    m = bpy.data.materials.new('kulit'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; at = N.new('ShaderNodeVertexColor'); at.layer_name = 'warna'
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 22; n1.inputs['Detail'].default_value = 5; r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = .90; r.inputs[4].default_value = 1.10; L.new(n1.outputs[0], r.inputs[0]); mx = N.new('ShaderNodeVectorMath'); mx.operation = 'SCALE'; L.new(at.outputs[0], mx.inputs[0]); L.new(r.outputs[0], mx.inputs['Scale']); L.new(mx.outputs[0], b.inputs['Base Color'])
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 420; n2.inputs['Detail'].default_value = 3; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .09; bp.inputs['Distance'].default_value = .002; L.new(n2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = .56 if BARU else .47; b.inputs['Specular IOR Level'].default_value = .42; b.inputs['Subsurface Weight'].default_value = .32 if BARU else .18; b.inputs['Subsurface Radius'].default_value = (.9, .32, .16); b.inputs['Subsurface Scale'].default_value = .02; return m
def warna_mat(nm, rough, spec=.5, coat=0):
    m = bpy.data.materials.new(nm); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; at = N.new('ShaderNodeVertexColor'); at.layer_name = 'warna'; L.new(at.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .02; return m
def polos(nm, c, rough=.5):
    m = bpy.data.materials.new(nm); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; return m
KULIT = bahan(); BOLA = warna_mat('bola', .25, .5, 1.); BULU = polos('bulu', (.030, .017, .012), .6); KILAU = polos('kilau', (1, 1, 1), .2); KILAU.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .96, .9, 1); KILAU.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1.6; ALIS = polos('alis', (.060, .030, .018), .7); GIGI = polos('gigi', (.78, .74, .66), .3); MULUT = polos('dalam', (.10, .015, .015), .6)
RAMBUT = polos('helai', (.016, .011, .010), .34); RAMBUT.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value = .6
DASARW = np.array([.50, .232, .112]); lin = lambda *c: np.array(c)
def jala(v, f, col=None, sub=0):
    me = bpy.data.meshes.new('w'); me.from_pydata(np.asarray(v).tolist(), [], f); me.update()
    if col is not None: a = me.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[np.clip(col, 0, 1), np.ones(len(col))].astype(np.float32).ravel())
    me.shade_smooth(); return me
def beri(me): a = me.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile(np.r_[DASARW, 1.], len(me.vertices)).astype(np.float32))
def halus(me, n):
    """haluskan jala (subdivisi) lalu jadikan jala biasa"""
    if not n: return me
    o = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = n; d = bpy.context.evaluated_depsgraph_get(); r = bpy.data.meshes.new_from_object(o.evaluated_get(d)); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); r.shade_smooth(); return r
def bola(c, r, arah, n=48):
    v, f, col = [], [], []; a = arah / np.linalg.norm(arah); t = np.cross(a, [0, 0, 1.]); t /= np.linalg.norm(t); b = np.cross(t, a); rng = np.random.RandomState(3); ser = rng.uniform(.7, 1.25, n)
    if BARU: col = []; k_ = 1.22
    else: k_ = 1
    ring = [0, *[z * k_ for z in (.10, .19, .205, .3, .4, .47, .5, .53)], .75, 1, 1.4, 1.9]
    for th in ring:
        for i in range(n):
            p = i / n * 6.28318; tonjol = 1.0 + (.035 * max(0, 1 - (th / k_ / .52) ** 2)); v.append(c + r * tonjol * (a * math.cos(th) + (t * math.cos(p) + b * math.sin(p)) * math.sin(th)))
            t_ = th / k_; col.append(lin(.006, .005, .005) if t_ < .2 else lin(.10, .042, .018) * ser[i] * (1.35 if .28 < t_ < .42 else .9) * (1.5 if BARU else 1) if t_ < .46 else lin(.018, .010, .008) if t_ < .51 else lin(.74, .70, .66) * (1 - .18 * max(0, th - .7)))
    for j in range(len(ring) - 1): f += [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for i in range(n)]
    return jala(v, f, np.array(col))
def helai(garis, tebal, mat, res=2):
    c = bpy.data.curves.new('h', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = tebal; c.bevel_resolution = 0; c.resolution_u = res
    for P in garis: s = c.splines.new('POLY'); s.points.add(len(P) - 1); s.points.foreach_set('co', np.c_[P, np.ones(len(P))].ravel()); s.points.foreach_set('radius', np.linspace(1, .35, len(P)))
    c.materials.append(mat); return c
def kepala(E, sub=1, helai_alis=46, lirik=0.):
    """E: kekuatan ekspresi 0..1 → daftar (jala, bahan) dalam koordinat kepala (depan x, kiri y, atas z)"""
    P = DASAR + sum(E.get(k, 0) * D for k, D in EKS.items() if E.get(k, 0)); L_ = lok(P); out = []; pp = max(E.get('senyum', 0), 0)
    kul = np.tile(DASARW, (len(IDX), 1)); kul += (PIPI[:, None] * (.72 if BARU else .5)) * lin(.10, -.014, -.004) + (HIDUNG[:, None] * .4) * lin(.06, -.01, -.004); kul += PIPI[:, None] * pp * lin(.05, -.01, 0); kul *= 1 - KELOPAK[:, None] * .16; bb = np.clip(BIBIR * 1.5 - .35, 0, 1)[:, None]; kul = kul * (1 - bb) + bb * lin(.40, .075, .065)
    me = halus(jala(L_[IDX], KEPF, kul), sub); me.materials.append(KULIT); out.append((me, KULIT)); bv = BVHTree.FromPolygons([Vector(v) for v in L_[IDX]], KEPF)
    for s in 'lr':
        ids = sorted({i for f in G[f'helper-{s}-eye'] for i in f}); q = L_[ids]; c = (q.max(0) + q.min(0)) / 2; r = (q[:, 2].max() - q[:, 2].min()) / 2; out.append((bola(c, r, np.array([1, lirik + E.get('lx', 0) + (.03 if s == 'l' else -.03) * -1, -.02 + E.get('lz', 0)])), BOLA))
        if BARU: # pantulan cahaya kecil di mata, tanda hidup
            for dy, dz, rr in ((.24, .26, .115), (-.20, -.20, .055)): d_ = np.array([1., lirik + E.get('lx', 0) + dy, .0 + E.get('lz', 0) + dz]); d_ /= np.linalg.norm(d_); v_, f_ = [], []; [v_.append(c + d_ * r * (1.045 + .012 * math.cos(b_)) + r * rr * math.sin(b_) * (np.array([0, 1, 0]) * math.cos(a_) + np.array([0, 0, 1]) * math.sin(a_))) for b_ in (0, .8, 1.5) for a_ in np.linspace(0, 6.283, 12, endpoint=False)]; f_ = [(j_ * 12 + i_, j_ * 12 + (i_ + 1) % 12, (j_ + 1) * 12 + (i_ + 1) % 12, (j_ + 1) * 12 + i_) for j_ in range(2) for i_ in range(12)]; out.append((jala(v_, f_), KILAU)) if E.get('kedip', 0) < .55 else None
        for k in ((2,) if BARU else (1, 2)):
            F = G[f'helper-{s}-eyelashes-{k}']; I_ = sorted({i for f in F for i in f}); M_ = {o: n for n, o in enumerate(I_)}; out.append((jala(L_[I_], [[M_[i] for i in f] for f in F]), BULU))
        # alis: helai pendek menempel di kulit
        sg = 1 if s == 'l' else -1; g_ = []; rng = np.random.RandomState(5 if s == 'l' else 6); tr = E.get('turun', 0); nk = E.get('naik', 0) + E.get('sedih', 0) * .6 + E.get('alisL' if s == 'l' else 'alisR', 0)
        for i in range(helai_alis):
            t = i / (helai_alis - 1); y0 = (.12 + .375 * t) * SK; z0 = (.225 + .075 * math.sin(min(1, t * 1.2) * 1.7) - .06 * t * t) * SK + (nk * .07 - tr * .07 * (1 - t * 1.1) + E.get('sedih', 0) * .06 * (1 - t)) * SK; lb = ((.040 * min(1, t * 6 + .35) * (1 - t) ** .5 + .008) if BARU else .034 * math.sin((.2 + .8 * t) * 2.7) + .004) * SK
            for u in range(3):
                zz = z0 + rng.uniform(-1, 1) * lb * .9; yy = y0 + rng.uniform(-.02, .02) * SK; pts = []; an = .95 - 1.0 * t + rng.uniform(-.15, .15) - (zz - z0) / lb * .35
                for w in (0, .5, 1):
                    yb = yy + math.cos(an) * w * .075 * SK; zb = zz + math.sin(an) * w * .05 * SK; h = bv.ray_cast(Vector((.4, MATA_Y0 + sg * yb, MATA_Z + zb)), Vector((-1, 0, 0)))
                    if h[0]: pts.append(np.array(h[0]) + np.array([.0016 + .0016 * w, 0, 0]))
                if len(pts) == 3: g_.append(pts)
        out.append((helai(g_, .00085 if BARU else .0007, ALIS if BARU else BULU), ALIS if BARU else BULU))
    if E.get('buka', 0) > .08:
        for n in ('helper-upper-teeth', 'helper-lower-teeth'): F = G[n]; I_ = sorted({i for f in F for i in f}); M_ = {o: k for k, o in enumerate(I_)}; out.append((halus(jala(L_[I_], [[M_[i] for i in f] for f in F]), 1), GIGI))
    return out, bv
MATA_Z = lok(MATA['l'])[2]; MATA_Y0 = 0.
# ---------- tangan ----------
W8 = json.load(open(MH + '/rigs/default_weights.mhw'))['weights']; BN = [k for k in W8]
def tangan():
    T = {}
    for s in 'LR':
        l = s.lower(); w = {}
        for k in BN:
            if k.endswith('.' + s) and (k.startswith('finger') or k.startswith('metacarpal') or k.startswith('wrist')): a = np.zeros(len(V)); q = np.array(W8[k]); a[q[:, 0].astype(int)] = q[:, 1]; w[k[:-2]] = a
        tot = sum(w.values()); F = [f for f in G['body'] if min(tot[i] for i in f) > .35]; I_ = sorted({i for f in F for i in f}); M_ = {o: n for n, o in enumerate(I_)}; pj = J(f'{l}-hand'); mid = J(f'{l}-finger-3-1'); f5, f2 = J(f'{l}-finger-5-1'), J(f'{l}-finger-2-1')
        ax = mid - pj; ax /= np.linalg.norm(ax); sm = f2 - f5; sm -= ax * (sm @ ax); sm /= np.linalg.norm(sm); nr = np.cross(ax, sm); T[s] = dict(P=DASAR[I_], F=[[M_[i] for i in f] for f in F], w={k: a[I_] for k, a in w.items()}, tot=np.maximum(1e-6, tot[I_]), o=pj, R=np.stack([ax, sm, nr]), j={(a, b): J(f'{l}-finger-{a}-{b}') for a in range(1, 6) for b in (1, 2, 3, 4)}, sg=1 if s == 'L' else -1)
    return T
TGN = tangan()
def rotm(a, t): a = a / np.linalg.norm(a); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + math.sin(t) * K + (1 - math.cos(t)) * K @ K
def telapak(s, lipat, sub=1):
    """tangan dengan jari dilipat; lipat 0 = terbuka, 1 = mengepal → jala: x = arah jari, y = ke telunjuk, z = punggung/telapak"""
    t = TGN[s]; P = t['P']; ax, sm, nr = t['R']; acc = np.zeros_like(P); used = np.zeros(len(P))
    for a in range(1, 6):
        R, o = np.eye(3), np.zeros(3) # transformasi terkumpul: p → R p + o
        for b in (1, 2, 3):
            j0, j1 = t['j'][(a, b)], t['j'][(a, b + 1)]; dr = j1 - j0
            if a == 1: th = (.18, .55, .75)[b - 1] * lipat; hx = np.cross(dr, nr * .4 + sm * 0 - sm * .6) if b == 1 else np.cross(dr, -sm)
            else: th = (1.25, 1.55, 1.0)[b - 1] * lipat + .10; hx = np.cross(dr, nr * -t['sg'])
            Rl = rotm(hx, th); Ol = j0 - Rl @ j0; o = R @ Ol + o; R = R @ Rl; w = t['w'].get(f'finger{a}-{b}')
            if w is None: continue
            w = w / t['tot']; acc += w[:, None] * (P @ R.T + o); used += w
    Q = acc + np.clip(1 - used, 0, 1)[:, None] * P; L_ = (Q - t['o']) @ t['R'].T * SK * .82; col = np.tile(DASARW, (len(P), 1)); return halus(jala(L_, t['F'], col), sub)

# ---------- rambut & ikat kepala ----------
def _garis(x): return np.interp(x, [-.12, -.05, .0, .042, .080, .16], [-.105, -.095, -.03, .012, .058, .060] if BARU else [-.105, -.095, -.03, .022, .080, .083]) * (SK / .1335) # batas rambut menurut posisi depan-belakang
KULITK = lok(DASAR)[IDX]; KUL = [f for f in KEPF if all(KULITK[i][2] > _garis(KULITK[i][0]) and not (abs(KULITK[i][1]) > .098 * SK / .1335 and KULITK[i][2] < .02) for i in f)]
PUSR = np.array([.0, 0, .01]); BK = BVHTree.FromPolygons([Vector(v) for v in KULITK], KEPF)
def _perm(d, tb): d = d / np.linalg.norm(d); h = BK.ray_cast(Vector(PUSR + d * .5), Vector(-d)); return (np.array(h[0]) if h[0] else PUSR + d * .12) + d * tb
KONDE = np.array([-.158, 0, .052]) * SK / .1335
def rambut(n=420, tebal=.0024, gerak=0., lepas=5):
    out = []; I_ = sorted({i for f in KUL for i in f}); M_ = {o: k for k, o in enumerate(I_)}; P = KULITK[I_]; nn = P - PUSR; nn /= np.linalg.norm(nn, axis=1)[:, None]; dalam = np.clip((P[:, 2] - _garis(P[:, 0])) / .02, 0, 1)[:, None]; out.append((halus(jala(P + nn * (.002 + (.017 if BARU else .008) * dalam), [[M_[i] for i in f] for f in KUL]), 1), RAMBUT))
    rng = np.random.RandomState(8); L = []; kd = KONDE + np.array([0, 0, gerak]); dk = (KONDE - PUSR) / np.linalg.norm(KONDE - PUSR)
    for i in range(n):
        u = i / n * 6.28318 + rng.uniform(-.01, .01); x = .012 + .112 * math.cos(u) * (1 if math.cos(u) > 0 else .9); z = _garis(x) + rng.uniform(-.001, .006); y = math.sin(u); d0 = np.array([x, y * .105, z]) - PUSR; d0 = d0 / np.linalg.norm(d0)
        if d0 @ dk > .93: continue
        g_ = rng.uniform(.0, 1); w = math.acos(np.clip(d0 @ dk, -1, 1)); sam = rng.uniform(-.05, .05); pts = []
        for t in np.linspace(0, .9, 12): d = (math.sin((1 - t) * w) * d0 + math.sin(t * w) * dk) / math.sin(w); d = d + np.cross(d, dk) * sam * math.sin(t * 3.14); pts.append(_perm(d, .004 + ((.015 if BARU else .006) + .005 * g_) * min(1, t * 5) + .004 * math.sin(t * 3.14)))
        pts += [kd + (pts[-1] - kd) * .55, kd + (pts[-1] - kd) * .2]; L.append(pts)
    out.append((helai(L, tebal, RAMBUT), RAMBUT))
    B = [] # konde: gulungan melingkar
    ax = dk; e1 = np.cross(ax, [0, 1, 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1)
    for i in range(max(40, n // 5)): ph = rng.uniform(.12, 1.45); rr = .062 * math.sin(ph) + .006; a0 = rng.uniform(0, 6.28); hh = .046 * math.cos(ph); B.append([kd + ax * (hh + .004 * math.sin(3 * t + i)) + (e1 * math.cos(a0 + t) + e2 * math.sin(a0 + t)) * rr * (1 + .05 * math.sin(2 * t + i)) for t in np.linspace(0, 4.6, 16)])
    out.append((helai(B, tebal * 1.7, RAMBUT), RAMBUT)); import bmesh; bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=.054); me = bpy.data.meshes.new('kd'); bm.to_mesh(me); bm.free(); me.transform(Matrix.Translation(Vector(kd))); me.shade_smooth(); out.append((me, RAMBUT))
    if BARU: # belahan depan: rambut menyapu dari tengah dahi ke atas telinga
        T_ = []
        for sg in (-1, 1):
            for i in range(max(70, n // 3)):
                q = rng.uniform(0, 1); y0 = .010 + .040 * q; turun_ = .020 + .018 * (1 - q) + rng.uniform(-.003, .003); pts = []
                for t in np.linspace(0, 1, 11): a_ = (.10 + .42 * q) + (1.72 - .42 * q - .10) * t; z_ = .074 - (.030 + turun_) * math.sin(t * 1.57) ** 1.5 - .010 * t; x_ = .115 * math.cos(a_); d = np.array([x_, sg * .100 * math.sin(a_), z_ * SK / .1335]) - PUSR; pts.append(_perm(d, .0085 + .006 * math.sin(t * 3.14) + rng.uniform(0, .0015)))
                T_.append(pts)
        out.append((helai(T_, tebal * 1.15, RAMBUT), RAMBUT)); lepas = 2
    S_ = [] # anak rambut di pelipis
    for i in range(lepas * 2): sg = 1 if i % 2 else -1; q = i // 2; p0 = _perm(np.array([.060 - q * .006, sg * .090, .052 - q * .006]) - PUSR, .006); S_.append([p0 + np.array([.004 * t + .010 * math.sin(t * 2 + q), sg * (.004 * t), -.052 * t]) for t in np.linspace(0, 1, 8)])
    if S_: out.append((helai(S_, tebal * .5, RAMBUT), RAMBUT))
    return out
def ikat(n=96):
    v, f = [], []; prof = [(-1, .0), (-.75, .7), (-.2, 1), (.3, .92), (.8, .7), (1, 0)]; m = len(prof)
    for i in range(n):
        a = i / n * 6.28318; x, y = math.cos(a), math.sin(a); zc = (.069 if BARU else .070) + (-.004 if BARU else .010) * x + .002 * math.sin(a * 5)
        for h, b in prof: d = np.array([x * .115, y * .098, (zc + h * .0135) * SK / .1335]) - PUSR; v.append(_perm(d, (.0185 if BARU else .0105) + .0062 * b + .0012 * math.sin(a * 23 + h * 4) * b))
    for i in range(n): f += [(i * m + j, ((i + 1) % n) * m + j, ((i + 1) % n) * m + j + 1, i * m + j + 1) for j in range(m - 1)]
    return jala(v, f)

def kain(nm, c1, c2, c3, pola, skala, rough=.65):
    """kain yang polanya menempel di tubuh (atribut 'uvk'), tidak bergeser saat bergerak"""
    m = bpy.data.materials.new(nm); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; b.inputs['Roughness'].default_value = rough; b.inputs['Sheen Weight'].default_value = .25; at = N.new('ShaderNodeAttribute'); at.attribute_name = 'uvk'
    def M(op, a, b_=None):
        q = N.new('ShaderNodeMath'); q.operation = op
        for i, v in enumerate((a, b_)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L.new(v, q.inputs[i])
        return q.outputs[0]
    x = N.new('ShaderNodeSeparateXYZ'); L.new(at.outputs['Vector'], x.inputs[0]); mix = lambda f, A, B: (lambda q: (setattr(q, 'data_type', 'RGBA'), L.new(f, q.inputs[0]), [L.new(v, q.inputs[i]) if hasattr(v, 'links') else setattr(q.inputs[i], 'default_value', (*v, 1)) for i, v in ((6, A), (7, B))], q.outputs[2])[-1])(N.new('ShaderNodeMix'))
    if pola == 'kawung': # empat kelopak lonjong, titik di tengah
        a, c = M('MULTIPLY', M('ADD', x.outputs[0], x.outputs[1]), skala), M('MULTIPLY', M('SUBTRACT', x.outputs[0], x.outputs[1]), skala); sa, sc = M('ABSOLUTE', M('SINE', a)), M('ABSOLUTE', M('SINE', c)); d = M('ABSOLUTE', M('SUBTRACT', sa, sc)); f = M('SMOOTH_MIN', M('MULTIPLY', M('SUBTRACT', d, .30), 5.), 1.); f.node.inputs[2].default_value = .1; f2 = M('MINIMUM', M('MAXIMUM', f, 0.), 1.); t = M('GREATER_THAN', d, .86); col = mix(t, mix(f2, c1, c2), c3)
    else: # brokat: bunga kecil bertebar
        v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = skala; v.inputs['Randomness'].default_value = .25; L.new(at.outputs['Vector'], v.inputs['Vector']); f = M('LESS_THAN', v.outputs[0], .27); f1 = M('LESS_THAN', v.outputs[0], .11); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; L.new(at.outputs['Vector'], n.inputs['Vector']); col = mix(f1, mix(f, mix(n.outputs[0], tuple(k * .8 for k in c1), tuple(k * 1.2 for k in c1)), c2), c3)
    L.new(col, b.inputs['Base Color']); nb = N.new('ShaderNodeTexNoise'); nb.inputs['Scale'].default_value = 330; nb.inputs['Detail'].default_value = 4; L.new(at.outputs['Vector'], nb.inputs['Vector']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .003; L.new(nb.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
def pasang(me, U): a = me.attributes.new('uvk', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', U.astype(np.float32).ravel()); return me
def titik(me): v = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', v); return v.reshape(-1, 3)
def uv_tulang(P, tulang):
    """koordinat kain dari ruas tulang terdekat: (melingkar, sepanjang)"""
    best = np.full(len(P), 9.); U = np.zeros((len(P), 3))
    for a, b, r, mulai, geser in tulang:
        d = b - a; Ls = np.linalg.norm(d); d = d / Ls; t = np.clip((P - a) @ d, -.02, Ls + .02); Q = P - a - t[:, None] * d; dist = np.linalg.norm(Q, axis=1) / r; e1 = np.cross([0, 1., 0], d); e1 /= np.linalg.norm(e1); an = np.arctan2(Q[:, 1], Q @ e1); k = dist < best; best[k] = dist[k]; U[k] = np.c_[an * r + geser, mulai + t, np.zeros(len(P))][k]
    return U
LHR = lok(J('neck')); LHR2 = lok(J('neck') + np.array([0, .5, .05]))
