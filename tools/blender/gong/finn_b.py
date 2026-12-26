"""Finn, gaya B (gelap realistis): badan dan wajah dari data MakeHuman (CC0), pakaian dari kode. python3 finn_b.py [lihat|panggang]"""
from alat import *
import json, cv2
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
r = random.Random(4); MH = '/tmp/mh/makehuman/data'; V, Gp, g = [], {}, None
for l in open(MH + '/3dobjs/base.obj'):
    if l[:2] == 'v ': V.append([float(x) for x in l.split()[1:4]])
    elif l[:2] == 'g ': g = l[2:].strip()
    elif l[:2] == 'f ': Gp.setdefault(g, []).append([int(q.split('/')[0]) - 1 for q in l.split()[1:]])
V = np.array(V)
def tgt(n):
    D = np.zeros_like(V)
    for l in open(f'{MH}/targets/{n}.target'):
        if l[0] in '#\n': continue
        i, x, y, z = l.split(); D[int(i)] = float(x), float(y), float(z)
    return D
LR = lambda n: tgt(n.replace('*', 'l')) + tgt(n.replace('*', 'r'))
P = V + .60 * tgt('macrodetails/asian-male-young') + .40 * tgt('macrodetails/caucasian-male-young') + .80 * tgt('macrodetails/universal-male-young-averagemuscle-averageweight') + .20 * tgt('macrodetails/universal-male-young-maxmuscle-averageweight')
for w, n in ((.35, 'head/head-oval'), (.25, 'chin/chin-width-decr'), (-.15, 'nose/nose-width3-incr')): P += w * tgt(n)
for w, n in ((.45, 'eyes/*-eye-scale-incr'), (.35, 'cheek/*-cheek-bones-incr')): P += w * LR(n)
J0 = lambda n: P[sorted({i for f in Gp['joint-' + n] for i in f})].mean(0)
SK = 1.60 / (P[[i for f in Gp['body'] for i in f]][:, 1].max() - J0('ground')[1]); OF = np.array([0, J0('ground')[1], J0('l-ankle')[2] * .5 + J0('pelvis')[2] * .5]); P = (P - OF) * SK; J = lambda n: P[sorted({i for f in Gp['joint-' + n] for i in f})].mean(0)
W8 = json.load(open(MH + '/rigs/default_weights.mhw'))['weights']; KEL = {'pinggul': 'root pelvis spine05'.split(), 'perut': 'spine04 spine03'.split(), 'dada': 'spine02 spine01 breast clavicle shoulder01'.split(), 'leher': 'neck01 neck02 neck03'.split(), 'lengan': 'upperarm01 upperarm02'.split(), 'hasta': 'lowerarm01 lowerarm02'.split(), 'tangan': ['wrist', 'metacarpal', 'finger'], 'paha': 'upperleg01 upperleg02'.split(), 'betis': 'lowerleg01 lowerleg02'.split(), 'kaki': ['foot', 'toe']}
NT = ['pinggul', 'perut', 'dada', 'leher', 'kepala'] + [k + s for k in ('lengan', 'hasta', 'tangan', 'paha', 'betis', 'kaki') for s in 'LR']; WB = np.zeros((len(P), len(NT)))
for b, q in W8.items():
    dsr, s = (b[:-2], b[-1]) if b[-2:] in ('.L', '.R') else (b, ''); k = next((k for k, L in KEL.items() if any(dsr == x or (x in ('metacarpal', 'finger', 'toe') and dsr.startswith(x)) for x in L)), 'kepala'); k = k if k in NT else k + s; q = np.array(q); np.add.at(WB[:, NT.index(k)], q[:, 0].astype(int), q[:, 1])
WB /= np.maximum(WB.sum(1, keepdims=True), 1e-6)
# ---------- jari digenggam ----------
def rotm(a, t): a = a / np.linalg.norm(a); K_ = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + math.sin(t) * K_ + (1 - math.cos(t)) * K_ @ K_
HD = {}
for s, lip in (('L', .45), ('R', 1.0)):
    l = s.lower(); pj = J(f'{l}-hand'); mid = J(f'{l}-finger-3-1'); ax = mid - pj; ax /= np.linalg.norm(ax); sm = J(f'{l}-finger-2-1') - J(f'{l}-finger-5-1'); sm -= ax * (sm @ ax); sm /= np.linalg.norm(sm); pl = np.cross(ax, sm) * (1 if s == 'L' else -1); pl = -pl if pl @ (np.array([0, 0, 0]) - np.array([pj[0], 0, 0])) < 0 else pl; HD[s] = [pj, ax, sm, pl]; Q = P.copy()
    for a_ in range(1, 6):
        R0, o0 = np.eye(3), np.zeros(3)
        for b_, (sd_, bk) in enumerate(((.55, .25), (.35, .0), (.55, .0)) if a_ == 1 else ((1.05, 0), (1.45, 0), (.75, 0))):
            p0 = J(f'{l}-finger-{a_}-{b_ + 1}'); sumbu = np.cross(ax, pl) if a_ > 1 else np.cross(J(f'{l}-finger-1-4') - J(f'{l}-finger-1-2'), pl * .6 - sm * .8); R1 = rotm(sumbu, sd_ * lip); q0 = R0 @ p0 + o0; Rn = R1 @ R0; on = q0 - Rn @ p0
            w = np.zeros(len(P)); q_ = np.array(W8[f'finger{a_}-{b_ + 1}.{s}']); w[q_[:, 0].astype(int)] = q_[:, 1]; Q += w[:, None] * (P @ Rn.T + on - P); R0, o0 = Rn, on
    P = Q
# ---------- tulang ----------
TULANG.update(root=((0, 0, 0), (0, .12, 0), None), pinggul=(J('pelvis'), J('spine-4') * .4 + J('spine-3') * .6, 'root')); TULANG['perut'] = (TULANG['pinggul'][1], J('spine-2'), 'pinggul'); TULANG['dada'] = (J('spine-2'), J('neck'), 'perut'); TULANG['leher'] = (J('neck'), J('head'), 'dada'); TULANG['kepala'] = (J('head'), J('head') + A(0, .2, 0), 'leher')
for s in 'LR':
    l = s.lower(); TULANG.update({'lengan' + s: (J(l + '-shoulder'), J(l + '-elbow'), 'dada'), 'hasta' + s: (J(l + '-elbow'), J(l + '-hand'), 'lengan' + s), 'tangan' + s: (J(l + '-hand'), J(l + '-finger-3-1'), 'hasta' + s), 'paha' + s: (J(l + '-upper-leg'), J(l + '-knee'), 'pinggul'), 'betis' + s: (J(l + '-knee'), J(l + '-ankle'), 'paha' + s), 'kaki' + s: (J(l + '-ankle'), J(l + '-foot-1'), 'betis' + s)})
nk = J('neck'); TULANG['syal1'] = (nk + A(.04, .0, -.09), nk + A(.05, -.24, -.17), 'dada'); TULANG['syal2'] = (TULANG['syal1'][1], nk + A(.06, -.50, -.20), 'syal1')
# ---------- badan sebagai rumus jarak ----------
Fb = [f for f in Gp['body']]; iu = sorted({i for f in Fb for i in f}); mu = {o: n for n, o in enumerate(iu)}; me = bpy.data.meshes.new('b'); me.from_pydata(P[iu].tolist(), [], [[mu[i] for i in f] for f in Fb]); me.update(); ob = bpy.data.objects.new('b', me); S.collection.objects.link(ob); q = ob.modifiers.new('s', 'SUBSURF'); q.levels = 3; dg = bpy.context.evaluated_depsgraph_get(); m2 = ob.evaluated_get(dg).to_mesh(); SV = np.empty(len(m2.vertices) * 3); m2.vertices.foreach_get('co', SV); SN = SV.copy(); m2.vertices.foreach_get('normal', SN); SV, SN = SV.reshape(-1, 3), SN.reshape(-1, 3); pk = np.linalg.norm(SN, axis=1) > .5; SV, SN = SV[pk], SN[pk]; ob.evaluated_get(dg).to_mesh_clear(); bpy.data.objects.remove(ob); T1 = cKDTree(SV); TW = cKDTree(P[sorted({i for f in Fb for i in f})]); IW = np.array(sorted({i for f in Fb for i in f}))
hG = .010; lo = SV.min(0) - .09; n_ = np.ceil((SV.max(0) + .09 - lo) / hG).astype(int) + 1; gx = np.stack(np.meshgrid(*[lo[i] + np.arange(n_[i]) * hG for i in range(3)], indexing='ij'), -1).reshape(-1, 3); dd, ii = T1.query(gx, k=4, workers=2); sg = np.einsum('ijk,ijk->ij', gx[:, None] - SV[ii], SN[ii]).mean(1); from scipy.ndimage import label; d0 = dd[:, 0]; jh = (d0 > .013).reshape(n_); lb, _ = label(jh); sN = np.where((lb == lb[0, 0, 0]) & jh, 1, -1).ravel(); ma = np.maximum(np.minimum(np.abs(sg), d0), np.sqrt(np.maximum(0, d0 ** 2 - .010 ** 2))); GRD = np.where(jh.ravel(), sN * ma, np.clip(sg, -d0, d0)).reshape(n_).astype(np.float32)
def tubuh(p): return map_coordinates(GRD, ((p - lo) / hG).T, order=1, mode='nearest').astype(np.float32)
def bobotB(v, tambah=None): d_, i_ = TW.query(v, k=5, workers=2); w = 1 / (d_ + 1e-3) ** 2; return np.einsum('ij,ijk->ik', w / w.sum(1, keepdims=True), WB[IW[i_]])
def pakai(nama, f, m, res=.008, muka=6000, hilang=()): # pakaian: bobot tulang diambil dari kulit terdekat
    v, t = permukaan(f, res, muka); W = bobotB(v); [W[:, NT.index(h)].fill(0) for h in hilang]; W[W < .03] = 0; W /= np.maximum(W.sum(1, keepdims=True), 1e-6); return benda(nama, v, t, m, NT, W=W)
BATAS[0][:] = (-.95, -.05, -.45); BATAS[1][:] = (.95, 1.75, .45)
# lipatan kain: gelombang tajam searah melingkar
def lipat(p, pusat, sumbu, f=60, amp=.006, lebar=.10, acak=0.): q = p - A(*pusat); s_ = A(*sumbu) / np.linalg.norm(sumbu); t = q @ s_; u = np.linalg.norm(q - t[:, None] * s_, axis=1); th = q[:, 0] * 9 + q[:, 2] * 13 + acak; w = np.exp(-(t / lebar) ** 2); return amp * w * (1 - np.abs(np.sin(t * f * .5 + 1.4 * np.sin(th) + .5 * np.sin(q[:, 1] * 31 + acak))) ** .7 * 1.6 + .6)
# ---------- bahan ----------
def kain(nama, c, gelap, benang=420, kotor='#0c0a08', rel=.5):
    b = B(nama, .92, 0, .18); f = b.bising(5, 5, .6, b.koor((1, 1, .4)), .6); f2 = b.bising(23, 4, .6); b.warna(b.camp(lin(gelap), lin(c), b.peta(f, .30, .68))); w = b.hit('MULTIPLY', b.ombak(benang, .4, 'X'), b.ombak(benang, .4, 'Z')); b.lapis(lin(gelap), b.peta(w, 0, .3, .35, 0)); b.lapis(lin(kotor), b.peta(b.bising(2.4, 7, .7), .50, .72, 0, .65)); b.lapis(b.camp(lin(c), (.6, .55, .5, 1), .35), b.peta(b.tepi(), .53, .60, 0, .5)); b.lapis((.003, .003, .004, 1), b.peta(b.celah(.05), .15, .85, .8, 0)); return b.relief(f, rel, .012).relief(f2, .35, .004).relief(w, .18, .0012)
def kulitB(nama, c, tua, terang, kasar=.55):
    b = B(nama, kasar, 0, .5); f = b.bising(8, 7, .65); g_ = b.sel(140); r_ = b.bising(38, 5, .7, None, 1.2); b.warna(b.camp(lin(tua), lin(c), b.peta(f, .30, .66))); b.lapis(lin(terang), b.peta(b.tepi(), .525, .59, 0, .75)); b.lapis(lin(terang), b.peta(r_, .62, .72, 0, .5)); b.lapis((.002, .002, .002, 1), b.peta(b.celah(.04), .2, .85, .85, 0)); b.kasar(b.peta(f, .3, .7, kasar + .16, kasar - .12)); return b.relief(g_, .25, .0016).relief(f, .4, .005).relief(r_, .3, .002)
def logam(nama, c, tua, k=.3): b = B(nama, k, .95, .5); f = b.bising(18, 7, .7); b.warna(b.camp(lin(tua), lin(c), b.peta(f, .32, .60))); b.lapis(lin(c), b.peta(b.tepi(), .53, .60, 0, 1)); b.lapis((.004, .003, .003, 1), b.peta(b.celah(.02), .2, .8, .8, 0)); b.kasar(b.peta(f, .3, .65, k + .3, k)); return b.relief(f, .2, .002)
BJ, SH, CL, SY, PB = kain('bj', '#27484c', '#142a2e'), kain('sh', '#8f8268', '#574c3a'), kain('cl', '#3a3038', '#1e191f', 300), kain('sy', '#a9772a', '#5f3c12', 260), kain('pb', '#9b8d74', '#5a4e3c', 340)
RM, BT, SL = kulitB('rm', '#4a2f1e', '#23150d', '#8a6242'), kulitB('bt', '#33231a', '#170f0b', '#6f5240', .5), kulitB('sl', '#17120f', '#0c0908', '#2c241e', .8); KN, BJA = logam('kn', '#a07a3c', '#4a3418'), logam('bja', '#b9c0c6', '#5d666e', .24)
# ---------- kulit: kepala, leher, tangan ----------
lh = nk[1]; KPL = P[:, 1] > lh - .06; TG = WB[:, NT.index('tanganL')] + WB[:, NT.index('tanganR')]; jl, jr = [f for f in Fb if min(P[i][1] for i in f) > lh - .05 and max(abs(P[i][0]) for i in f) < .15], [f for f in Fb if min(TG[i] for i in f) > .3]
def topeng(*N): m = sum(np.linalg.norm(tgt(n), axis=1) for n in N); return np.clip(m / np.percentile(m[m > 1e-6], 80), 0, 1)
BIB = np.clip(topeng('mouth/mouth-lowerlip-volume-incr', 'mouth/mouth-upperlip-volume-incr') * 1.5 - .35, 0, 1); PPI = np.maximum(topeng('cheek/l-cheek-volume-incr'), topeng('cheek/r-cheek-volume-incr')); HDG = topeng('nose/nose-volume-incr') if os.path.exists(MH + '/targets/nose/nose-volume-incr.target') else np.zeros(len(P)); ME_ = (J('l-eye') + J('r-eye')) / 2; mx = J('l-eye')[0]
KU = B('kulit', .5, 0, .45); at = KU.n('VertexColor'); at.layer_name = 'warna'; n1 = KU.bising(26, 6, .6); n2 = KU.bising(420, 3); n3 = KU.sel(260); KU.warna(KU.camp(at.outputs[0], (.20, .075, .04, 1), KU.peta(n1, .50, .75, 0, .22))); KU.relief(n3, .16, .0012).relief(n2, .12, .0008); KU.kasar(KU.peta(n1, .3, .7, .44, .60)); KU.b.inputs['Subsurface Weight'].default_value = .15; KU.b.inputs['Subsurface Scale'].default_value = .012
def warnaKulit(p, bib, ppi, hdg): # kulit sawo matang, bibir, bakal janggut, alis dilukis helai demi helai lewat bising
    c = np.tile(np.array([.36, .165, .085]), (len(p), 1)); c += (ppi[:, None] * .5 + hdg[:, None] * .5) * np.array([.09, -.012, -.006]); c = c * (1 - bib[:, None]) + bib[:, None] * np.array([.27, .085, .065]); x, y, z = p[:, 0], p[:, 1] - ME_[1], p[:, 2]
    jg = np.clip((-.048 - y) / .02, 0, 1) * np.clip((z - (ME_[2] - .085)) / .03, 0, 1) * np.clip((.13 + y) / .02, 0, 1) * (1 - bib); c = c * (1 - .28 * jg[:, None]) + .28 * jg[:, None] * np.array([.10, .085, .08]); return c
def kulitnya(nama, F_, sub, tul):
    I_ = sorted({i for f in F_ for i in f}); M_ = {o: n for n, o in enumerate(I_)}; me = bpy.data.meshes.new('t'); me.from_pydata(P[I_].tolist(), [], [[M_[i] for i in f] for f in F_]); at_ = me.color_attributes.new('m', 'FLOAT_COLOR', 'POINT'); at_.data.foreach_set('color', np.c_[BIB[I_], PPI[I_], HDG[I_], np.ones(len(I_))].astype(np.float32).ravel()); o = bpy.data.objects.new('t', me); S.collection.objects.link(o); m = o.modifiers.new('s', 'SUBSURF'); m.levels = sub; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q = e.to_mesh(); v = np.empty(len(q.vertices) * 3); q.vertices.foreach_get('co', v); v = v.reshape(-1, 3); k = np.empty(len(v) * 4, np.float32); q.color_attributes['m'].data.foreach_get('color', k); k = k.reshape(-1, 4); F2 = [tuple(p.vertices) for p in q.polygons]; e.to_mesh_clear(); bpy.data.objects.remove(o)
    W = bobotB(v); W[W < .03] = 0; W /= W.sum(1, keepdims=True); o = benda(nama, v, F2, KU, NT, W=W); a_ = o.data.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); a_.data.foreach_set('color', np.c_[np.clip(warnaKulit(v, k[:, 0], k[:, 1], k[:, 2]), 0, 1), np.ones(len(v))].astype(np.float32).ravel()); return o, v, F2
OK_, VK, FK = kulitnya('muka', jl, 1, None); kulitnya('tgn', jr, 0, None)
from mathutils.bvhtree import BVHTree
BV = BVHTree.FromPolygons([Vector(v) for v in VK], FK); depanZ = lambda x, y: (lambda h: h[0][2] if h[0] else ME_[2])(BV.ray_cast(Vector((x, y, 1)), Vector((0, 0, -1))))
# mata
EM, EP = B('bolamata', .08, 0, .6), {}; tx = EM.n('VertexColor'); tx.layer_name = 'warna'; EM.warna(tx.outputs[0]); BL = B('bulu', .7).warna(lin('#1c1210'))
for s, sd in (('l', 1), ('r', -1)):
    ids = sorted({i for f in Gp[f'helper-{s}-eye'] for i in f}); q = P[ids]; c = (q.max(0) + q.min(0)) / 2; R_ = (q[:, 1].max() - q[:, 1].min()) / 2; v, f, col = [], [], []; n = 28; ring = [0, .10, .20, .215, .32, .43, .50, .54, .8, 1.1, 1.5]; rg_ = np.random.RandomState(3); se = rg_.uniform(.7, 1.3, n); a_ = A(-.03 * sd, -.02, 1); a_ /= np.linalg.norm(a_); t_ = np.cross([0, 1, 0], a_); t_ /= np.linalg.norm(t_); b_ = np.cross(a_, t_)
    for th in ring:
        for i in range(n): e = i / n * 6.28318; v.append(c + R_ * (1 + .03 * max(0, 1 - (th / .52) ** 2)) * (a_ * math.cos(th) + (t_ * math.cos(e) + b_ * math.sin(e)) * math.sin(th))); col.append([.002] * 3 if th < .21 else [x * se[i] * (1.3 if .3 < th < .4 else .8) for x in (.115, .052, .018)] if th < .46 else [.012, .008, .006] if th < .52 else [.52 * (1 - .25 * max(0, th - .6)), .47 * (1 - .3 * max(0, th - .6)), .43 * (1 - .3 * max(0, th - .6))])
    for j in range(len(ring) - 1): f += [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for i in range(n)]
    o = benda('mt' + s, np.array(v), f, EM, ['kepala']); w_ = o.data.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); w_.data.foreach_set('color', np.c_[np.array(col), np.ones(len(col))].astype(np.float32).ravel())
    for k in (2,): F_ = Gp[f'helper-{s}-eyelashes-{k}']; I_ = sorted({i for f in F_ for i in f}); M_ = {o: n for n, o in enumerate(I_)}; benda(f'bm{s}{k}', P[I_], [[M_[i] for i in f] for f in F_], BL, ['kepala'])
# ---------- helai rambut: pita runcing berpenampang pipih ----------
RB = B('rambut', .42, 0, .55); ca = RB.n('VertexColor'); ca.layer_name = 'warna'; sx = RB.n('SeparateColor'); RB.L.new(ca.outputs[0], sx.inputs[0]); cc = RB.n('CombineXYZ'); RB.L.new(RB.hit('MULTIPLY', sx.outputs[0], 9.), cc.inputs[0]); RB.L.new(RB.hit('MULTIPLY', sx.outputs[1], 1.6), cc.inputs[1]); RB.L.new(RB.hit('MULTIPLY', sx.outputs[2], 60.), cc.inputs[2]); st = RB.bising(2.2, 4, .6, cc.outputs[0]); RB.warna(RB.camp(lin('#120b09'), lin('#4a3022'), RB.peta(st, .35, .68))); RB.lapis(lin('#0a0605'), RB.peta(sx.outputs[1], .0, .35, .7, 0)); RB.relief(st, .5, .002)
Vh, Fh, Ch = [], [], []
def lokan(P_, w0, tb=.35, n=6):
    P_ = np.array(P_); k0 = len(Vh); m = len(P_); acak = r.random()
    for j, p in enumerate(P_):
        t = j / (m - 1); d = P_[min(j + 1, m - 1)] - P_[max(j - 1, 0)]; d /= np.linalg.norm(d); lu = p - (J('head') + A(0, .055, .0)); lu -= d * (lu @ d); lu /= np.linalg.norm(lu) + 1e-9; sp = np.cross(d, lu); w = w0 * (.55 + .45 * math.sin(min(1, t * 1.6 + .25) * 1.57)) * (1 - t ** 3.0) + .0004
        for i in range(n): e = i / n * 6.28318; Vh.append(p + sp * math.cos(e) * w + lu * math.sin(e) * w * tb); Ch.append((i / n, t, acak))
    for j in range(m - 1): Fh.extend([(k0 + j * n + i, k0 + j * n + (i + 1) % n, k0 + (j + 1) * n + (i + 1) % n, k0 + (j + 1) * n + i) for i in range(n)])
KC = J('head') + A(0, .062, .004); ct = VK[VK[:, 1] > KC[1]]; RX, RY, RZ = np.abs(ct[:, 0]).max(), ct[:, 1].max() - KC[1], (ct[:, 2].max() - ct[:, 2].min()) / 2; KC[2] = (ct[:, 2].max() + ct[:, 2].min()) / 2 - .002
arh = lambda az, e: A(math.sin(az) * math.cos(e) * RX, math.sin(e) * RY, math.cos(az) * math.cos(e) * RZ); D_ = math.radians
def sisir(az, e0, e1, sapu, ang, w, n=9, off=.006, jatuh=0): lokan([KC + arh(D_(az + sapu * t ** 1.3), D_(e0 + (e1 - e0) * t)) * (1 + (off + ang * math.sin(min(1, t * 1.25) * 3.14 * .62) ** 1.0) / RX) + A(0, -jatuh * t * t, 0) for t in np.linspace(0, 1, n)], w)
for i in range(120): az = r.uniform(62, 298); sisir(az, r.uniform(50, 86), (r.uniform(-52, -30) if 120 < az < 240 else r.uniform(-14, 4)), r.uniform(-14, 14), r.uniform(.002, .012), r.uniform(.009, .015), off=r.uniform(.002, .012))
for i in range(60): az = r.uniform(-75, 285); sisir(az, r.uniform(70, 92), r.uniform(14, 34), r.uniform(-20, 26), r.uniform(.010, .026), r.uniform(.010, .016), off=.012)
for i in range(44): az = r.uniform(-52, 46); sisir(az, r.uniform(48, 72), r.uniform(-4, 18) if az > -10 else r.uniform(10, 24), r.uniform(26, 48) if az > -28 else -r.uniform(18, 34), r.uniform(.010, .024), r.uniform(.008, .013), off=.007)
for i in range(16): az = r.uniform(-20, 20); sisir(az, 58, r.uniform(-14, 0), r.uniform(26, 44), r.uniform(.012, .022), r.uniform(.004, .007), off=.010)
o = benda('rambut', np.array(Vh), Fh, RB, ['kepala']); a_ = o.data.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); a_.data.foreach_set('color', np.c_[np.array(Ch), np.ones(len(Ch))].astype(np.float32).ravel())
topi = lambda p: np.maximum(np.maximum(tubuh(p) - .005, np.abs(p[:, 0]) - RX * 1.0), np.maximum(-(p[:, 1] - (ME_[1] + np.where(p[:, 2] > KC[2] + .01, .052 - .20 * np.abs(p[:, 0]) * (np.abs(p[:, 0]) > .045), -.045))), -.2 - p[:, 1])); TPI = B('topi', .7).warna(lin('#0d0807')); pakai('topi', topi, TPI, .007, 1500)
for s in (1, -1): # alis
    for i in range(80):
        t = i / 79; x = s * (.013 + .046 * t); y = ME_[1] + .0215 + .0085 * math.sin(min(1, t * 1.15) * 1.9) - .006 * t * t + r.uniform(-.0034, .0034) * (1 - .6 * t); an = 1.0 - 1.0 * t + r.uniform(-.2, .2); Q = []
        for w in (0, .5, 1): xx, yy = x + s * math.cos(an) * w * .010, y + math.sin(an) * w * .008; Q.append((xx, yy, depanZ(xx, yy) + .0006 + .0012 * w))
        lk = len(Vh); Vh.clear(); Fh.clear(); Ch.clear(); lokan(Q, .0007, .7, 3); benda(f'al{s}{i}', np.array(Vh), Fh, BL, ['kepala'])
# ---------- pakaian ----------
sh = {s: J(s.lower() + '-shoulder') for s in 'LR'}; el = {s: J(s.lower() + '-elbow') for s in 'LR'}; hn = {s: J(s.lower() + '-hand') for s in 'LR'}; kn_ = {s: J(s.lower() + '-knee') for s in 'LR'}; ak = {s: J(s.lower() + '-ankle') for s in 'LR'}; pg = J('pelvis'); YB = pg[1] + .045
def lgn(p, t0, t1): # potongan lengan dari bahu (0) ke pergelangan (2)
    o = np.full(len(p), 9., np.float32)
    for s in 'LR':
        a_, b_, c_ = A(*sh[s]), A(*el[s]), A(*hn[s]); u, v = (b_ - a_) / np.linalg.norm(b_ - a_), (c_ - b_) / np.linalg.norm(c_ - b_); x = p[:, 0] * (1 if s == 'L' else -1); ta = ((p - a_) @ u) / np.linalg.norm(b_ - a_); tb = 1 + ((p - b_) @ v) / np.linalg.norm(c_ - b_); t = np.where(ta < 1, ta, np.maximum(1, tb)); o = np.minimum(o, np.maximum(np.maximum((t0 - t) * .25, (t - t1) * .25), np.maximum(-x, np.where(ta < 1, np.linalg.norm(p - a_ * np.array([1, 1, 1], np.float32) - ((p - a_) @ u)[:, None] * u, axis=1), np.linalg.norm(p - b_ - ((p - b_) @ v)[:, None] * v, axis=1)) - .105)))
    return o
kerut = lambda p: sum(lipat(p, el[s], el[s] - sh[s], 95, .0075, .07, 3.) + lipat(p, (sh[s] + el[s]) / 2, el[s] - sh[s], 60, .005, .10, 7.) for s in 'LR')
badanA = lambda p: np.maximum(-(p[:, 1] - (YB - .06)), np.minimum(p[:, 1] - (nk[1] + .012 - .9 * np.maximum(0, p[:, 2] - nk[2]) - 0 * p[:, 0]), 9))
tdkTgn = lambda p: np.maximum(np.abs(p[:, 0]) - .205, p[:, 1] - 1.6)
kemeja = lambda p: np.minimum(np.maximum(np.maximum(tubuh(p) - .012 - kerut(p) * 1.0, badanA(p)), tdkTgn(p)), np.maximum(tubuh(p) - .015 - kerut(p) * 1.25 - .006 * np.sin(p[:, 1] * 60) ** 2, lgn(p, .05, 1.42))) ; pakai('kemeja', G(.02, kemeja, lambda p: np.full(len(p), 9., np.float32)), SH, .0075, 9000)
# tunik luar tanpa lengan panjang: badan + ujung bahu + rok berbelah dengan lipatan
cz = pg[2] - .005; rk = lambda p: (np.hypot(p[:, 0] / 1.0, (p[:, 2] - cz) / .80) - (.158 + .30 * np.clip(YB - p[:, 1], 0, .5) + .020 * np.clip((YB - p[:, 1]) * 5, 0, 1) * (np.abs(np.sin(np.arctan2(p[:, 2] - cz, p[:, 0]) * 8 + 1.3 * np.sin(p[:, 1] * 9))) ** .8 - .5))) * .75
bl = lambda p: np.maximum(np.abs(p[:, 0] - .02) - .34 * np.clip(YB - .03 - p[:, 1], 0, 1), cz - p[:, 2]); rok = K(I(I(T(rk, .008), atas(YB - .30)), bawah(YB + .02)), T(rk, -.007), .003); rok = K(rok, bl, .008); rok2 = lambda p: rok(p) + .004 * np.sin(p[:, 0] * 70) * np.sin(p[:, 1] * 50) * 0
vL = lambda p: np.maximum(np.abs(p[:, 0]) - .50 * (p[:, 1] - (nk[1] - .20)), .0 - p[:, 2]); kr2 = lambda p: lipat(p, (0, YB + .06, 0), (0, 1, 0), 70, .006, .07, 1.) + lipat(p, (0, YB + .26, 0), (.5, 1, .2), 40, .0045, .12, 5.)
tnk = lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .024 - kr2(p), badanA(p)), np.minimum(tdkTgn(p) + .02, lgn(p, -.4, .34))), -vL(p) * .8); tnk2 = lambda p: np.minimum(np.maximum(np.maximum(tubuh(p) - .024 - kr2(p), badanA(p)), np.maximum(tdkTgn(p), -vL(p) * .8)), np.maximum(tubuh(p) - .026 - kerut(p) * .8, lgn(p, .02, .42)))
pakai('tunik', tnk2, BJ, .0075, 11000); o = bentuk('rok', rok, BJ, ['pinggul', 'pahaL', 'pahaR'], .0085, 8000, .07)
# rompi kulit + tali + sabuk
rmp = lambda p: np.maximum(np.maximum(tubuh(p) - .033 - kr2(p) * .5, np.maximum(-(p[:, 1] - (YB - .005)), p[:, 1] - (nk[1] - .055))), np.maximum(np.maximum(np.abs(p[:, 0]) - (.150 - .30 * np.maximum(0, p[:, 1] - (nk[1] - .20))), -(np.maximum(np.abs(p[:, 0]) - (.012 + .42 * np.maximum(0, p[:, 1] - (YB + .17))), 0 - p[:, 2])) * .9), -(tubuh(p) - .020))); pakai('rompi', rmp, RM, .007, 7000)
tk = pg[2]; sbk = I(I(T(rk, .012), lambda p: np.abs(p[:, 1] - (YB + .005) + .05 * p[:, 0]) - .024, .004), lambda p: -(T(rk, -.004)(p))); sbk2 = I(lambda p: np.maximum(tubuh(p) - .044, np.abs(p[:, 0]) - .24), lambda p: np.abs(p[:, 1] - (YB + .010)) - .024, .004); pakai('sabuk', sbk2, BT, .007, 3000)
zB = max([z for z in np.linspace(0, .3, 301) if tubuh(A(0, YB + .01, z).reshape(1, 3))[0] < .044]); bentuk('gesper', K(box((0, YB + .01, zB + .004), (.030, .029, .005), .004), box((0, YB + .01, zB + .004), (.019, .018, .03), .003), .002), KN, ['pinggul'], .005, 900)
for i, (x, an) in enumerate(((-.125, -.9), (.135, .95))): z_ = max([z for z in np.linspace(-.1, .3, 401) if tubuh(A(x, YB - .01, z).reshape(1, 3))[0] < .040] or [.05]); bentuk(f'kantong{i}', G(.010, box((x, YB - .045, z_ + .012), (.036, .042, .022), .012, ('y', an)), box((x, YB - .018, z_ + .017), (.039, .020, .025), .009, ('y', an))), RM, ['pinggul'], .006, 1800); bentuk(f'kc{i}', ell((x + .02 * math.sin(an), YB - .032, z_ + .044), (.007, .007, .006)), KN, ['pinggul'], .004, 160)
sil = lambda p: np.maximum(np.maximum(tubuh(p) - .041 - kr2(p) * .4, np.abs(p[:, 0] * .74 + (p[:, 1] - (YB + .20)) * .67) - .019), np.maximum(np.maximum(np.abs(p[:, 0]) - .19, p[:, 1] - (nk[1] + .02)), -(tubuh(p) - .030))); pakai('tali', sil, BT, .0065, 3200)
# celana, sepatu bot, pelindung lutut
kl = lambda p: sum(lipat(p, kn_[s], kn_[s] - ak[s], 85, .005, .07, 2.) + lipat(p, kn_[s] * .55 + ak[s] * .45, kn_[s] - ak[s], 75, .006, .06, 4.) for s in 'LR'); cln = lambda p: np.maximum(np.maximum(tubuh(p) - .013 - kl(p), p[:, 1] - (YB + .0)), -(p[:, 1] - (ak['L'][1] + .13))); pakai('celana', lambda p: np.maximum(cln(p), np.abs(p[:, 0]) - .30), CL, .0085, 9000)
YBt = ak['L'][1] + .235
def bot(s):
    m_ = 1 if s == 'L' else -1; a_ = ak[s]; t1, t2 = J(s.lower() + '-foot-1'), J(s.lower() + '-toe-2-4') if 0 else J(s.lower() + '-foot-2'); toe = J(s.lower() + '-toe-2-3'); f = G(.035, cap(a_ + A(0, .0, -.006), a_ + A(0, .10, -.010), .050, .054), cap((a_[0], .045, a_[2] - .035), (toe[0], .034, toe[2] - .01), .043, .038), ell((toe[0] - .002 * m_, .034, toe[2] + .004), (.046, .034, .050))); g_ = lambda p: np.minimum(f(p), 9); lp = lambda p: lipat(p, a_ + A(0, .03, .02), (0, 1, .4), 95, .006, .045, 5.)
    return lambda p: np.maximum(G(.03, lambda p: g_(p) - lp(p), lambda p: np.maximum(np.maximum(tubuh(p) - .020 - lp(p), p[:, 1] - YBt), a_[1] - .02 - p[:, 1]))(p), np.maximum(-p[:, 0] * m_, .012 - p[:, 1]))
for s in 'LR':
    f = bot(s); m_ = 1 if s == 'L' else -1; bentuk('bot' + s, f, BT, [f'betis{s}', f'kaki{s}'], .0075, 5200, .03); bentuk('sol' + s, lambda p: np.maximum(np.maximum(f(A(1, 0, 1) * p + A(0, .034, 0)) - .006, p[:, 1] - .024), .001 - p[:, 1]), SL, [f'kaki{s}'], .0075, 1200)
    for y in (YBt - .030, YBt - .110): bentuk(f'ik{s}{y:.2f}', lambda p: np.maximum(np.maximum(f(p) - .008, np.abs(p[:, 1] - y + .08 * (p[:, 2] - ak[s][2])) - .010), -(f(p) + .002)), RM, [f'betis{s}'], .006, 1200)
    # pelindung lengan kulit + lilitan
    a_, b_ = A(*el[s]), A(*hn[s]); u = (b_ - a_) / np.linalg.norm(b_ - a_); L_ = np.linalg.norm(b_ - a_); tt = lambda p, a_=a_, u=u: (p - a_) @ u; pj = lambda p, m_=m_, a_=a_, u=u: np.maximum(-p[:, 0] * m_, np.linalg.norm(p - a_ - ((p - a_) @ u)[:, None] * u, axis=1) - .075)
    pakai('gelang' + s, lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .013, np.maximum(L_ * .40 - tt(p), tt(p) - L_ * .97)), pj(p)), -(tubuh(p) - .001)), RM, .006, 2600)
    for q in (.50, .68, .86): pakai(f'tl{s}{q}', lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .018, np.abs(tt(p) - L_ * q) - .0065), pj(p)), -(tubuh(p) - .008)), BT, .005, 700)
# syal: lilitan tebal dan dua ekor
ck = nk + A(0, .012, .012); R1 = [ck + A(.092 * math.sin(t), .020 * math.cos(t + .4) - .030 * max(0, math.cos(t)), .082 * math.cos(t)) for t in np.linspace(0, 6.2832, 21)]; R2 = [ck + A(.112 * math.sin(t), -.036 - .040 * max(0, math.cos(t)) + .008 * math.sin(2 * t), .100 * math.cos(t) + .004) for t in np.linspace(0, 6.2832, 21)]
gul = G(.022, *[cap(a_, b_, .033, .033) for a_, b_ in zip(R1, R1[1:])], *[cap(a_, b_, .030, .030) for a_, b_ in zip(R2, R2[1:])]); gl2 = lambda p: gul(p) - .0065 * (np.abs(np.sin(p[:, 1] * 150 + 3.5 * np.sin(np.arctan2(p[:, 0], p[:, 2] - ck[2]) * 3) + 2 * p[:, 0] * 20)) ** .7 - .5); bentuk('syal', gl2, SY, ['dada', 'leher'], .0065, 9000)
exec(open(os.path.dirname(os.path.abspath(__file__)) + '/finn_a.py').read().split('def pita(')[1].join(['def pita(', '']).split('\npita(')[0])
q0 = nk + A(.03, -.01, -.085); pita('ekor1', [q0, q0 + A(.01, -.10, -.050), q0 + A(.03, -.26, -.085), q0 + A(.05, -.42, -.10), q0 + A(.055, -.56, -.095)], [.034, .050, .060, .064, .050], SY, ['dada', 'syal1', 'syal2'], .0055, .014, 10); pita('ekor2', [q0 + A(-.05, 0, 0), q0 + A(-.055, -.11, -.055), q0 + A(-.06, -.24, -.075), q0 + A(-.075, -.38, -.09)], [.030, .042, .048, .044], SY, ['dada', 'syal1', 'syal2'], .0055, .014, 10)
# ---------- belati ----------
pj, ax, sm, pl = HD['R']; c0 = (J('r-finger-3-1') + pj) / 2 + ax * .030 + pl * .030; fw = sm; gg_ = lambda p: cap(c0 - fw * .060, c0 + fw * .062, .0125, .0115)(p) - .0016 * np.abs(np.sin(((p - c0) @ fw) * 260)); bentuk('gagang', gg_, BT, ['tanganR'], .005, 1200); bentuk('pommel', G(.005, ell(c0 - fw * .070, (.016, .016, .016)), cap(c0 + fw * .066 - ax * .034, c0 + fw * .066 + ax * .038, .0085, .0085)), KN, ['tanganR'], .005, 900)
VB, FB = [], []; LB = .30; nB = 26 # bilah melengkung bermata satu, dibuat langsung dari penampang
for i in range(nB + 1): t = i / nB; w = .021 * (1 - t ** 3.2) + .0006; c_ = c0 + fw * (.074 + LB * t) + ax * (.045 * t * t); tb = .0042 * (1 - .75 * t); VB += [c_ + ax * w, c_ + pl * tb + ax * w * .1, c_ - ax * w * .82 + pl * tb * .8, c_ - ax * w * .82 - pl * tb * .8, c_ - pl * tb + ax * w * .1]
for i in range(nB): FB += [(i * 5 + k, i * 5 + (k + 1) % 5, i * 5 + 5 + (k + 1) % 5, i * 5 + 5 + k) for k in range(5)]
o = benda('bilah', np.array(VB), FB + [(4, 3, 2, 1, 0)], BJA, ['tanganR'], halus=False); import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
for o_ in list(OBJ):
    if o_.name.startswith('al') and False: pass
print({o_.name: len(o_.data.polygons) for o_ in OBJ if len(o_.data.polygons) > 2500}); print('segitiga', sum(len(p.vertices) - 2 for o in OBJ for p in o.data.polygons), 'tinggi', P[:, 1].max(), flush=True)
if __name__ == '__main__':
    md = sys.argv[1] if len(sys.argv) > 1 else 'lihat'
    if md == 'panggang':
        for o_ in OBJ:
            if o_.name in ('muka',): q_ = o_.modifiers.new('d', 'DECIMATE'); q_.ratio = .5; bpy.context.view_layer.objects.active = o_; bpy.ops.object.modifier_apply(modifier='d')
        o = satukan(list(OBJ), 'finn'); rg = rangka(); uv(o); rampung('finnB', o, 2048, rg)
    else:
        langit((.10, .16, .28), .5); cahaya('SUN', (2, 3, -2.0), (.6, .75, 1), 2.6, .05, (0, 0, 0)); cahaya('POINT', (-1.8, 1.9, 1.9), (1, .60, .30), 95, .15); cahaya('AREA', (1.8, 1.4, 1.6), (.5, .7, 1), 14, 1.2, (0, .8, 0)); pq = bpy.data.meshes.new('l'); pq.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('l', pq); S.collection.objects.link(o); pq.materials.append(B('l').warna(lin('#3a3430')).m)
        for i, (p, l, f_) in enumerate([((.9, 1.15, 3.9), (0, .82, 0), 26), ((-.25, ME_[1] + .02, 1.05), (0, ME_[1] - .02, 0), 24), ((-2.4, 1.2, -2.8), (0, .82, 0), 26)]): kamera(p, l, f_); potret(f'finnB_{i}.jpg', 620, 760, 24, 'AgX', .7)
