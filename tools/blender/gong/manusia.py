"""Tokoh manusia The Silent Gong, gaya gelap realistis. Badan dan wajah dari data MakeHuman (CC0); rambut, pakaian, perlengkapan, dan ekspresi disusun di sini.
python3 manusia.py <finn|wren|rowan|kapten|nan|pip> [lihat|panggang]"""
import sys; N = sys.argv[1] if len(sys.argv) > 1 else 'finn'
from alat import *
import alat
import json, cv2, bmesh
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates, label
from mathutils.bvhtree import BVHTree
MH = os.environ.get('MAKEHUMAN', '/tmp/mh') + '/makehuman/data'; r = random.Random(4); D_ = math.radians
M_ = 'macrodetails/'; U_ = M_ + 'universal-'
# ---------- siapa ----------
CFG = {
 # Wajah: tiap tokoh muda punya satu ciri bentuk, satu ciri hidung, satu ciri alis, dan satu tanda kulit sendiri. Jangan dipakai dua kali.
 # Finn: rubah. Muka tirus, mata sipit naik, hidung panjang, telinga caping, alis kanan terbelah bekas luka.
 'finn': dict(tinggi=1.60, bentuk=[(.75, M_ + 'asian-male-young'), (.25, M_ + 'caucasian-male-young'), (.60, U_ + 'male-young-averagemuscle-averageweight'), (.40, U_ + 'male-young-averagemuscle-minweight'), (.75, 'head/head-invertedtriangular'), (.35, 'head/head-scale-horiz-decr'), (.55, 'chin/chin-width-decr'), (.35, 'chin/chin-prominent-incr'), (.35, 'nose/nose-scale-vert-incr'), (.45, 'nose/nose-width2-decr'), (.35, 'nose/nose-point-up'), (.30, 'nose/nose-greek-incr'), (.40, 'mouth/mouth-scale-horiz-incr'), (.45, 'mouth/mouth-upperlip-volume-decr'), (.35, 'mouth/mouth-lowerlip-volume-decr'), (.45, 'mouth/mouth-angles-up')], ganda=[(.35, 'eyes/*-eye-scale-incr'), (.80, 'eyes/*-eye-corner2-up'), (.15, 'eyes/*-eye-height2-decr'), (.60, 'cheek/*-cheek-bones-incr'), (.55, 'cheek/*-cheek-volume-decr'), (.75, 'ears/*-ear-wing-incr'), (.35, 'ears/*-ear-scale-incr')], kulit=(.37, .175, .088), rambut=('#120b09', '#4a3022'), iris=(.16, .080, .020), jenggot=.10, alis='#1c1210', lebat=.75, alisb=dict(naik=.55, lengkung=.6, tebal=.8, panjang=.92, belah=(-1, .55)), rona=.35, tanda=[('luka', (-.040, .030), .017, .0013, 72)]),
 # Wren: pemburu. Pucat berbintik, tulang pipi tinggi, hidung lurus tegas, mata hijau, bibir tipis.
 'wren': dict(tinggi=1.56, bentuk=[(.25, M_ + 'asian-female-young'), (.75, M_ + 'caucasian-female-young'), (.72, U_ + 'female-young-averagemuscle-averageweight'), (.28, U_ + 'female-young-averagemuscle-minweight'), (.28, M_ + 'proportions/female-young-averagemuscle-averageweight-idealproportions'), (.60, 'head/head-diamond'), (.25, 'head/head-scale-vert-incr'), (.40, 'chin/chin-width-decr'), (.35, 'chin/chin-prominent-incr'), (.35, 'nose/nose-greek-incr'), (.30, 'nose/nose-hump-incr'), (.55, 'nose/nose-width3-decr'), (.40, 'nose/nose-scale-horiz-decr'), (.25, 'nose/nose-scale-depth-incr'), (.25, 'mouth/mouth-scale-horiz-incr'), (.25, 'mouth/mouth-lowerlip-volume-incr'), (.25, 'mouth/mouth-upperlip-volume-decr')], ganda=[(.75, 'eyes/*-eye-scale-incr'), (.85, 'cheek/*-cheek-bones-incr'), (.45, 'cheek/*-cheek-volume-decr'), (.35, 'eyes/*-eye-corner2-up')], kulit=(.48, .265, .165), rambut=('#2a0f08', '#8a3a1e'), iris=(.05, .15, .045), jenggot=0, alis='#5a2a16', lebat=.45, alisb=dict(naik=.10, lengkung=.60, tebal=.75, panjang=.80), rona=.8, tanda=[('bintik',)]),
 # Rowan: tembok. Rahang persegi, dagu berbelah, hidung lebar, alis rendah lurus, kulit paling gelap, bekas luka di pipi kiri.
 'rowan': dict(tinggi=1.76, bentuk=[(.15, M_ + 'asian-male-young'), (.20, M_ + 'caucasian-male-young'), (.65, M_ + 'african-male-young'), (.25, U_ + 'male-young-averagemuscle-averageweight'), (.75, U_ + 'male-young-maxmuscle-averageweight'), (.60, 'head/head-square'), (.30, 'chin/chin-width-incr'), (.35, 'chin/chin-prominent-incr'), (.90, 'chin/chin-cleft-incr'), (.05, 'chin/chin-height-incr'), (.25, 'chin/chin-bones-incr'), (.40, 'nose/nose-width2-incr'), (.25, 'nose/nose-hump-incr'), (.65, 'eyebrows/eyebrows-trans-down'), (.55, 'eyebrows/eyebrows-trans-forward')], ganda=[(.10, 'eyes/*-eye-scale-decr'), (.25, 'eyes/*-eye-trans-in'), (.35, 'cheek/*-cheek-bones-incr')], kulit=(.185, .078, .038), rambut=('#0a0706', '#2a1c16'), iris=(.05, .024, .010), jenggot=.70, alis='#0c0705', lebat=1.5, alisb=dict(naik=-.05, lengkung=.25, tebal=1.15, turun=.0040, panjang=.82), rona=.0, tanda=[('luka', (.046, -.030), .030, .0017, 24)]),
 'kapten': dict(tinggi=1.70, bentuk=[(.75, M_ + 'caucasian-male-old'), (.25, M_ + 'caucasian-male-young'), (.55, U_ + 'male-old-averagemuscle-maxweight'), (.45, U_ + 'male-old-averagemuscle-averageweight'), (.40, 'nose/nose-hump-incr'), (.35, 'nose/nose-scale-vert-incr'), (.3, 'head/head-rectangular')], ganda=[(.25, 'eyes/*-eye-scale-incr'), (.55, 'eyes/*-eye-bag-incr'), (.2, 'cheek/*-cheek-inner-decr')], kulit=(.42, .20, .130), rambut=('#4a4846', '#b5b0a8'), iris=(.10, .16, .20), jenggot=0, alis='#8a8580', lebat=1.5),
 'nan': dict(tinggi=1.46, bentuk=[(.95, M_ + 'asian-female-old'), (.05, M_ + 'asian-female-young'), (.55, U_ + 'female-old-averagemuscle-averageweight'), (.45, U_ + 'female-old-averagemuscle-maxweight'), (.45, 'head/head-round'), (.35, 'nose/nose-width3-incr')], ganda=[(.35, 'eyes/*-eye-scale-incr'), (.35, 'cheek/*-cheek-volume-incr'), (.4, 'eyes/*-eye-bag-incr')], kulit=(.345, .160, .085), rambut=('#5a5652', '#c9c4bc'), iris=(.06, .032, .016), jenggot=0, alis='#6a6460', lebat=.8),
 # Pip: bocah. Pipi tembam, mata besar, hidung kancing, telinga caping, alis tipis.
 'pip': dict(tinggi=1.16, bentuk=[(1.0, M_ + 'asian-male-child'), (1.0, U_ + 'male-child-averagemuscle-averageweight'), (.85, 'head/head-round'), (.40, 'nose/nose-scale-vert-decr'), (.45, 'nose/nose-point-up'), (.35, 'nose/nose-volume-incr'), (.35, 'chin/chin-height-decr'), (.30, 'mouth/mouth-scale-horiz-decr')], ganda=[(1.05, 'eyes/*-eye-scale-incr'), (.95, 'cheek/*-cheek-volume-incr'), (.95, 'ears/*-ear-wing-incr'), (.30, 'ears/*-ear-scale-incr')], kulit=(.36, .170, .088), rambut=('#0f0908', '#38241a'), iris=(.08, .040, .016), jenggot=0, alis='#1c1210', lebat=.5, alisb=dict(naik=.15, lengkung=1.1, tebal=.7), rona=1.15),
 'ringer': dict(tinggi=2.62, bentuk=[(.85, M_ + 'asian-male-old'), (.15, M_ + 'caucasian-male-old'), (.75, U_ + 'male-old-averagemuscle-minweight'), (.25, U_ + 'male-old-averagemuscle-averageweight'), (.5, 'head/head-invertedtriangular')], ganda=[(-.5, 'cheek/*-cheek-volume-incr'), (.9, 'cheek/*-cheek-bones-incr'), (.9, 'eyes/*-eye-bag-incr'), (.3, 'eyes/*-eye-scale-incr')], kulit=(.115, .175, .170), rambut=('#0c1512', '#33463c'), iris=(.30, .85, .95), jenggot=0, alis='#1c2a26', lebat=1.4),
}
SINI = os.path.dirname(os.path.abspath(__file__)); LUAR = os.path.exists(f'{SINI}/tokoh/{N}.py') # tokoh baru: satu berkas di tokoh/ berisi DATA, rambut_(), busana_(); berkas ini tidak perlu diubah
DATA = {}
if LUAR: exec(compile(open(f'{SINI}/tokoh/{N}.py').read(), f'tokoh/{N}.py', 'exec')); CFG[N] = DATA['cfg']
WNT = N == 'wren' or bool(DATA.get('wanita')) # wajah dan rambut halus
C = CFG[N]; tua = N in ('kapten', 'nan', 'ringer'); KC_ = C['tinggi'] / 1.60; alat.RES = KC_ if N == 'ringer' else 1. # skala ukuran pakaian
# ---------- badan ----------
V, Gp, g = [], {}, None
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
P = V.copy()
for w, n in C['bentuk']: P += w * tgt(n)
for w, n in C['ganda']: P += w * LR(n)
J0 = lambda n: P[sorted({i for f in Gp['joint-' + n] for i in f})].mean(0)
SK = C['tinggi'] / (P[[i for f in Gp['body'] for i in f]][:, 1].max() - J0('ground')[1]); OF = np.array([0, J0('ground')[1], J0('l-ankle')[2] * .5 + J0('pelvis')[2] * .5]); P = (P - OF) * SK; J = lambda n: P[sorted({i for f in Gp['joint-' + n] for i in f})].mean(0)
X_ = 'expression/units/asian/'; two = lambda a: [X_ + a.replace('*', 'left'), X_ + a.replace('*', 'right')]
EKS = {k: sum(w * sum(tgt(q) for q in (two(n) if '*' in n else [n if '/' in n else X_ + n])) for w, n in L) * SK for k, L in dict(
    kedip=[(1.0, 'eye-*-closure')],
    marah=[(1.15, 'eyebrows-*-down'), (.35, 'eye-*-slit'), (.6, 'nose-compression'), (.55, 'mouth-compression'), (.35, 'mouth-depression')],
    takut=[(1.1, 'eyebrows-*-inner-up'), (.5, 'eyebrows-*-up'), (.95, 'eye-*-opened-up'), (.12, 'mouth-open'), (.55, 'mouth-depression-retraction')],
    heran=[(1.15, 'eyebrows-*-up'), (.4, 'eyebrows-*-extern-up'), (.6, 'eye-*-opened-up'), (.20, 'mouth-open')],
    senang=[(1.0, 'mouth-corner-puller'), (.30, 'eye-*-slit'), (.25, 'eyebrows-*-extern-up'), (.12, 'mouth-open')],
    bicara=[(.50, 'mouth-open'), (.15, 'mouth-protusion')]).items()}
W8 = json.load(open(MH + '/rigs/default_weights.mhw'))['weights']; KEL = {'pinggul': 'root pelvis spine05'.split(), 'perut': 'spine04 spine03'.split(), 'dada': 'spine02 spine01 breast clavicle shoulder01'.split(), 'leher': 'neck01 neck02 neck03'.split(), 'lengan': 'upperarm01 upperarm02'.split(), 'hasta': 'lowerarm01 lowerarm02'.split(), 'tangan': ['wrist', 'metacarpal', 'finger'], 'paha': 'upperleg01 upperleg02'.split(), 'betis': 'lowerleg01 lowerleg02'.split(), 'kaki': ['foot', 'toe']}
NT = ['pinggul', 'perut', 'dada', 'leher', 'kepala'] + [k + s for k in ('lengan', 'hasta', 'tangan', 'paha', 'betis', 'kaki') for s in 'LR']; WB = np.zeros((len(P), len(NT)))
for b, q in W8.items():
    dsr, s = (b[:-2], b[-1]) if b[-2:] in ('.L', '.R') else (b, ''); k = next((k for k, L in KEL.items() if any(dsr == x or (x in ('metacarpal', 'finger', 'toe') and dsr.startswith(x)) for x in L)), 'kepala'); k = k if k in NT else k + s; q = np.array(q); np.add.at(WB[:, NT.index(k)], q[:, 0].astype(int), q[:, 1])
WB /= np.maximum(WB.sum(1, keepdims=True), 1e-6)
def rotm(a, t): a = a / np.linalg.norm(a); K_ = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + math.sin(t) * K_ + (1 - math.cos(t)) * K_ @ K_
HD = {}; GENG = dict(finn=(.45, 1.), wren=(1., .40), rowan=(.6, 1.), kapten=(.4, .4), nan=(.35, .35), pip=(.35, .35), ringer=(.7, 1.), **({N: DATA['genggam']} if LUAR else {}))[N]
for s, lip in (('L', GENG[0]), ('R', GENG[1])): # jari digenggam sebagian
    l = s.lower(); pj = J(f'{l}-hand'); mid = J(f'{l}-finger-3-1'); ax = mid - pj; ax /= np.linalg.norm(ax); sm = J(f'{l}-finger-2-1') - J(f'{l}-finger-5-1'); sm -= ax * (sm @ ax); sm /= np.linalg.norm(sm); pl = np.cross(ax, sm); pl = -pl if pl[0] * pj[0] > 0 else pl; HD[s] = [pj, ax, sm, pl, mid]; Q = P.copy()
    for a_ in range(1, 6):
        R0, o0 = np.eye(3), np.zeros(3)
        for b_, sd_ in enumerate((.55, .35, .55) if a_ == 1 else (1.05, 1.45, .75)):
            p0 = J(f'{l}-finger-{a_}-{b_ + 1}'); sumbu = np.cross(ax, pl) if a_ > 1 else np.cross(J(f'{l}-finger-1-4') - J(f'{l}-finger-1-2'), pl * .6 - sm * .8); R1 = rotm(sumbu, sd_ * lip); q0 = R0 @ p0 + o0; Rn = R1 @ R0; on = q0 - Rn @ p0
            w = np.zeros(len(P)); q_ = np.array(W8[f'finger{a_}-{b_ + 1}.{s}']); w[q_[:, 0].astype(int)] = q_[:, 1]; Q += w[:, None] * (P @ Rn.T + on - P); R0, o0 = Rn, on
    P = Q
# ---------- tulang ----------
TULANG.update(root=((0, 0, 0), (0, .12, 0), None), pinggul=(J('pelvis'), J('spine-4') * .4 + J('spine-3') * .6, 'root')); TULANG['perut'] = (TULANG['pinggul'][1], J('spine-2'), 'pinggul'); TULANG['dada'] = (J('spine-2'), J('neck'), 'perut'); TULANG['leher'] = (J('neck'), J('head'), 'dada'); TULANG['kepala'] = (J('head'), J('head') + A(0, .2, 0), 'leher')
for s in 'LR':
    l = s.lower(); TULANG.update({'lengan' + s: (J(l + '-shoulder'), J(l + '-elbow'), 'dada'), 'hasta' + s: (J(l + '-elbow'), J(l + '-hand'), 'lengan' + s), 'tangan' + s: (J(l + '-hand'), J(l + '-finger-3-1'), 'hasta' + s), 'paha' + s: (J(l + '-upper-leg'), J(l + '-knee'), 'pinggul'), 'betis' + s: (J(l + '-knee'), J(l + '-ankle'), 'paha' + s), 'kaki' + s: (J(l + '-ankle'), J(l + '-foot-1'), 'betis' + s), 'mata' + s: (J(l + '-eye'), J(l + '-eye') + A(0, 0, .05), 'kepala')})
nk = J('neck'); ME_ = (J('l-eye') + J('r-eye')) / 2
# ---------- badan sebagai rumus jarak ----------
Fb = Gp['body']; iu = sorted({i for f in Fb for i in f}); mu = {o: n for n, o in enumerate(iu)}; me = bpy.data.meshes.new('b'); me.from_pydata(P[iu].tolist(), [], [[mu[i] for i in f] for f in Fb]); me.update(); ob = bpy.data.objects.new('b', me); S.collection.objects.link(ob); q = ob.modifiers.new('s', 'SUBSURF'); q.levels = 3; dg = bpy.context.evaluated_depsgraph_get(); m2 = ob.evaluated_get(dg).to_mesh(); SV = np.empty(len(m2.vertices) * 3); m2.vertices.foreach_get('co', SV); SN = SV.copy(); m2.vertices.foreach_get('normal', SN); SV, SN = SV.reshape(-1, 3), SN.reshape(-1, 3); ob.evaluated_get(dg).to_mesh_clear(); bpy.data.objects.remove(ob); T1 = cKDTree(SV); IW = np.array(iu); TW = cKDTree(P[IW])
hG = .010 * alat.RES; lo = SV.min(0) - .13; n_ = np.ceil((SV.max(0) + .13 - lo) / hG).astype(int) + 1; SMP = f"{OUT}/badan_{N}{'2' if N == 'wren' else ''}.npz"
if os.path.exists(SMP) and np.load(SMP)['n'].tolist() == n_.tolist() and abs(np.load(SMP)['c'] - P[iu].sum()) < 1e-6: GRD = np.load(SMP)['g']
else: # hanya titik di dekat kulit yang dihitung teliti
    ax_ = [lo[i] + np.arange(n_[i]) * hG for i in range(3)]; H = .04; nc = np.ceil((n_ - 1) * hG / H).astype(int) + 1; gc_ = np.stack(np.meshgrid(*[lo[i] + np.arange(nc[i]) * H for i in range(3)], indexing='ij'), -1).reshape(-1, 3); dc = T1.query(gc_, workers=2)[0].reshape(nc); ci = [np.clip(np.round(np.arange(n_[i]) * hG / H).astype(int), 0, nc[i] - 1) for i in range(3)]; d0 = dc[np.ix_(*ci)].astype(np.float32); m = d0 < .115; ix = np.nonzero(m); gx = np.stack([ax_[i][ix[i]] for i in range(3)], 1); dd, ii = T1.query(gx, k=4, workers=2); sg = np.einsum('ijk,ijk->ij', gx[:, None] - SV[ii], SN[ii]).mean(1); dn = dd[:, 0]; d0[ix] = dn; jh = d0 > .013; lb, _ = label(jh); sN = np.where((lb == lb[0, 0, 0]) & jh, 1, -1); GRD = (sN * d0).astype(np.float32); s1 = sN[ix]; GRD[ix] = np.where(dn > .013, s1 * np.maximum(np.minimum(np.abs(sg), dn), np.sqrt(np.maximum(0, dn ** 2 - .010 ** 2))), np.clip(sg, -dn, dn)); np.savez(SMP, g=GRD, n=n_, c=P[iu].sum())
def tubuh(p): return map_coordinates(GRD, ((p - lo) / hG).T, order=1, mode='nearest').astype(np.float32)
def bobotB(v): d_, i_ = TW.query(v, k=5, workers=2); w = 1 / (d_ + 1e-3) ** 2; return np.einsum('ij,ijk->ik', w / w.sum(1, keepdims=True), WB[IW[i_]])
def pakai(nama, f, m, res=.008, muka=6000):
    v, t = permukaan(f, res, muka); W = bobotB(v); W[W < .03] = 0; W /= np.maximum(W.sum(1, keepdims=True), 1e-6); return benda(nama, v, t, m, NT, W=W)
BATAS[0][:] = (-1.05, -.05, -.60); BATAS[1][:] = (1.05, 2.1, .60)
if N == 'ringer': BATAS[0][:] = (-2.1, -.08, -1.4); BATAS[1][:] = (2.1, 3.6, 1.7)
def lipat(p, pusat, sumbu, f=60, amp=.006, lebar=.10, acak=0.): q = p - A(*pusat); s_ = A(*sumbu) / np.linalg.norm(sumbu); t = q @ s_; th = q[:, 0] * 9 + q[:, 2] * 13 + acak; w = np.exp(-(t / lebar) ** 2); return amp * w * (1 - np.abs(np.sin(t * f * .5 + 1.4 * np.sin(th) + .5 * np.sin(q[:, 1] * 31 + acak))) ** .7 * 1.6 + .6)
def lingkar(y, xm=.30): k = (np.abs(SV[:, 1] - y) < .012) & (np.abs(SV[:, 0]) < xm); q = SV[k]; return np.abs(q[:, 0]).max(), (q[:, 2].max() - q[:, 2].min()) / 2, (q[:, 2].max() + q[:, 2].min()) / 2
# ---------- bahan ----------
def kain(nama, c, gelap, benang=420, kotor='#0c0a08', rel=.5, motif=None, kot=.65):
    b = B(nama, .92, 0, .18); f = b.bising(5, 5, .6, b.koor((1, 1, .4)), .6); f2 = b.bising(23, 4, .6); b.warna(b.camp(lin(gelap), lin(c), b.peta(f, .30, .68))); w = b.hit('MULTIPLY', b.ombak(benang, .4, 'X'), b.ombak(benang, .4, 'Z')); b.lapis(lin(gelap), b.peta(w, 0, .3, .35, 0))
    if motif: k1 = b.sel(motif[2], None, 'F1'); k2 = b.ombak(motif[2] * .55, 1.2, 'DIAGONAL'); b.lapis(lin(motif[0]), b.peta(k1, .30, .26, 0, .85)); b.lapis(lin(motif[1]), b.peta(k1, .13, .09, 0, .9)); b.lapis(lin(motif[1]), b.peta(k2, .90, .97, 0, .55))
    b.lapis(lin(kotor), b.peta(b.bising(2.4, 7, .7), .50, .72, 0, kot)); b.lapis(b.camp(lin(c), (.6, .55, .5, 1), .35), b.peta(b.tepi(), .53, .60, 0, .5)); b.lapis((.003, .003, .004, 1), b.peta(b.celah(.05), .15, .85, .8, 0)); return b.relief(f, rel, .012).relief(f2, .35, .004).relief(w, .18, .0012)
def kulitB(nama, c, tua, terang, kasar=.55):
    b = B(nama, kasar, 0, .5); f = b.bising(8, 7, .65); g_ = b.sel(140); r_ = b.bising(38, 5, .7, None, 1.2); b.warna(b.camp(lin(tua), lin(c), b.peta(f, .30, .66))); b.lapis(lin(terang), b.peta(b.tepi(), .525, .59, 0, .75)); b.lapis(lin(terang), b.peta(r_, .62, .72, 0, .5)); b.lapis((.002, .002, .002, 1), b.peta(b.celah(.04), .2, .85, .85, 0)); b.kasar(b.peta(f, .3, .7, kasar + .16, kasar - .12)); return b.relief(g_, .25, .0016).relief(f, .4, .005).relief(r_, .3, .002)
def logam(nama, c, tua_, k=.3, karat=None): b = B(nama, k, .95, .5); f = b.bising(18, 7, .7); b.warna(b.camp(lin(tua_), lin(c), b.peta(f, .32, .60))); karat and b.lapis(lin(karat), b.peta(b.bising(5, 7, .7), .54, .70, 0, .7)); b.lapis(lin(c), b.peta(b.tepi(), .53, .60, 0, 1)); b.lapis((.004, .003, .003, 1), b.peta(b.celah(.03), .2, .8, .8, 0)); b.kasar(b.peta(f, .3, .65, k + .3, k)); return b.relief(f, .25, .002)
RM, BT, SL = kulitB('rm', '#4a2f1e', '#23150d', '#8a6242'), kulitB('bt', '#33231a', '#170f0b', '#6f5240', .5), kulitB('sl', '#17120f', '#0c0908', '#2c241e', .8); KN, BJA = logam('kn', '#a07a3c', '#4a3418'), logam('bja', '#b9c0c6', '#5d666e', .24)
# ---------- kulit ----------
lh = nk[1]; TG = WB[:, NT.index('tanganL')] + WB[:, NT.index('tanganR')]; HT = TG + WB[:, NT.index('hastaL')] + WB[:, NT.index('hastaR')]
def topeng(*n): m = sum(np.linalg.norm(tgt(k), axis=1) for k in n); return np.clip(m / np.percentile(m[m > 1e-6], 80), 0, 1)
BIB = np.clip(topeng('mouth/mouth-lowerlip-volume-incr', 'mouth/mouth-upperlip-volume-incr') * 1.5 - .35, 0, 1); PPI = np.maximum(topeng('cheek/l-cheek-volume-incr'), topeng('cheek/r-cheek-volume-incr')); HDG = topeng('nose/nose-volume-incr')
KU = B('kulit', .5, 0, .45); at = KU.n('VertexColor'); at.layer_name = 'warna'; n1 = KU.bising(26, 6, .6); n2 = KU.bising(420, 3); n3 = KU.sel(260); KU.warna(KU.camp(at.outputs[0], tuple(x * .55 for x in C['kulit']) + (1,), KU.peta(n1, .50, .75, 0, .22 if not tua else .42))); KU.lapis(tuple(x * .30 for x in C['kulit']) + (1,), KU.peta(KU.celah(.018), .25, .85, .55 if tua else .35, 0)); KU.relief(n3, .16, .0012).relief(n2, .12, .0008)
if tua: kr = KU.bising(30, 5, .65, KU.koor((.5, .5, 2.2)), 1.5); KU.relief(kr, .55, .0035); KU.lapis(tuple(x * .5 for x in C['kulit']) + (1,), KU.peta(kr, .46, .36, 0, .35))
KU.kasar(KU.peta(n1, .3, .7, .44, .60)); KU.b.inputs['Subsurface Weight'].default_value = .12; KU.b.inputs['Subsurface Scale'].default_value = .012
def warnaKulit(p, bib, ppi, hdg):
    k = np.array(C['kulit']); c = np.tile(k, (len(p), 1)); wn = WNT or N in ('nan', 'pip'); c += (ppi[:, None] * C.get('rona', 1) * (.62 if wn else .5) + hdg[:, None] * .5) * np.array([.09, -.012, -.006]); bw = k * np.array([.95, .50, .62]) if WNT else k * np.array([.76, .52, .77]); c = c * (1 - bib[:, None]) + bib[:, None] * bw; y, z = p[:, 1] - ME_[1], p[:, 2]
    if C['jenggot']: jg = np.clip((-.048 * KC_ - y) / .02, 0, 1) * np.clip((z - (ME_[2] - .085)) / .03, 0, 1) * np.clip((.13 * KC_ + y) / .02, 0, 1) * (1 - bib); c = c * (1 - C['jenggot'] * jg[:, None]) + C['jenggot'] * jg[:, None] * k * np.array([.28, .5, .9])
    return c
DELTA = {} # nama benda → {ekspresi: geseran titik}
def kulitnya(nama, F_, raut=False):
    I_ = sorted({i for f in F_ for i in f}); M2 = {o: n for n, o in enumerate(I_)}; v = P[I_]; W = WB[I_].copy(); W[W < .03] = 0; W /= W.sum(1, keepdims=True); o = benda(nama, v, [[M2[i] for i in f] for f in F_], KU, NT, W=W); a_ = o.data.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); a_.data.foreach_set('color', np.c_[np.clip(warnaKulit(v, BIB[I_], PPI[I_], HDG[I_]), 0, 1), np.ones(len(v))].astype(np.float32).ravel())
    if raut: DELTA[nama] = {k: D[I_] for k, D in EKS.items()}
    return o, v, F_, I_
sy = {'wren': .035, 'nan': .10, 'pip': .095}.get(N, DATA.get('kulitLeher', .035 if WNT else .05)); lb_ = {'wren': .11, 'nan': .11, 'pip': .13}.get(N, .11 if WNT else .15) * KC_
_, VK, _, IK = kulitnya('muka', [f for f in Fb if min(P[i][1] for i in f) > lh - sy * KC_ and max(abs(P[i][0]) for i in f) < lb_], True); lgT = {'nan': .02, 'pip': .02}.get(N, 0); kulitnya('tgn', [f for f in Fb if (min(HT[i] for i in f) > .6 if lgT else min(TG[i] for i in f) > .3)])
BV = BVHTree.FromPolygons([Vector(v) for v in P], [f for f in Fb if min(P[i][1] for i in f) > lh - .05]); depanZ = lambda x, y: (lambda h: h[0][2] if h[0] else ME_[2])(BV.ray_cast(Vector((x, y, 1)), Vector((0, 0, -1)))); TK = cKDTree(VK)
def noda(c_, uk, putar_=0.): # topeng lonjong lembut di kulit: 1 di pusat, 0 di tepi; c_ dalam sumbu tokoh, uk = setengah panjang, tinggi, dalam
    m1 = KU.koor(rot=(0, math.radians(putar_), 0)); n_ = m1.node; q = Vector(ke(A(*c_))); from_ = n_.inputs['Rotation'].default_value.to_matrix() @ q; n_.inputs['Location'].default_value = -from_; m2 = KU.n('Mapping'); m2.inputs['Scale'].default_value = (1 / uk[0], 1 / uk[2], 1 / uk[1]); KU.L.new(m1, m2.inputs[0]); L_ = KU.n('VectorMath'); L_.operation = 'LENGTH'; KU.L.new(m2.outputs[0], L_.inputs[0]); return KU.peta(L_.outputs['Value'], .55, 1., 1, 0)
for td in C.get('tanda', ()):
    kk_ = C['kulit']
    if td[0] == 'bintik': # bintik matahari melintang di hidung dan pipi
        y0 = ME_[1] - .026; mt = noda((0, y0, depanZ(0, y0) - .010), (.058, .021, .060)); b1 = KU.peta(KU.sel(330), .30, .16, 0, 1); b2 = KU.peta(KU.sel(210), .24, .12, 0, 1); f_ = KU.hit('MULTIPLY', KU.hit('MAXIMUM', b1, b2), KU.hit('MULTIPLY', mt, KU.peta(KU.bising(90, 2), .38, .60, .15, .85))); KU.lapis((kk_[0] * .50, kk_[1] * .30, kk_[2] * .22, 1), f_)
    if td[0] in ('luka', 'tahi'): # luka: (x, y dari mata), setengah panjang, setengah lebar, derajat · tahi: (x, y), jari-jari
        x, y = td[1][0], ME_[1] + td[1][1]; z = depanZ(x, y)
        if td[0] == 'tahi': KU.lapis((.030, .012, .008, 1), noda((x, y, z), (td[2], td[2], td[2])))
        else: f_ = noda((x, y, z), (td[2], td[3], .02), td[4]); KU.lapis((min(1, kk_[0] * 1.55), min(1, kk_[1] * 1.55), min(1, kk_[2] * 1.75), 1), f_); KU.relief(f_, .5, .0012)
def ikut(nama, v): # benda di wajah (alis, kumis) ikut bergerak bersama kulit terdekat
    d_, i_ = TK.query(v, k=3); w = 1 / (d_ + 5e-4) ** 2; w /= w.sum(1, keepdims=True); DELTA[nama] = {k: np.einsum('ij,ijk->ik', w, D[IK][i_]) for k, D in EKS.items() if k != 'kedip'}
EM = B('bolamata', .06, 0, .6); tx = EM.n('VertexColor'); tx.layer_name = 'warna'; EM.warna(tx.outputs[0]); BL = B('bulu', .7).warna(lin(C['alis'])); BLM = B('bulumata', .7).warna(lin('#14100e')); GGI = B('gigi', .25, 0, .5).warna(lin('#cfc3ac')); LDH = B('lidah', .3, 0, .5).warna((.25, .05, .045, 1)); W1 = lambda n, k: np.tile(np.eye(len(k))[0], (n, 1))
for s, sd in (('l', 1), ('r', -1)):
    ids = sorted({i for f in Gp[f'helper-{s}-eye'] for i in f}); q = P[ids]; c = (q.max(0) + q.min(0)) / 2; R_ = (q[:, 1].max() - q[:, 1].min()) / 2; v, f, col = [], [], []; n = 28; ring = [0, .10, .20, .215, .32, .43, .50, .54, .8, 1.1, 1.5]; se = np.random.RandomState(3).uniform(.7, 1.3, n); a_ = A(-.03 * sd, -.02, 1); a_ /= np.linalg.norm(a_); t_ = np.cross([0, 1, 0], a_); t_ /= np.linalg.norm(t_); b_ = np.cross(a_, t_)
    for th in ring:
        for i in range(n): e = i / n * 6.28318; v.append(c + R_ * (1 + .03 * max(0, 1 - (th / .52) ** 2)) * (a_ * math.cos(th) + (t_ * math.cos(e) + b_ * math.sin(e)) * math.sin(th))); col.append([.002] * 3 if th < .21 else [x * se[i] * (1.5 if .3 < th < .4 else .9) for x in C['iris']] if th < .46 else [.012, .008, .006] if th < .52 else [(.52 - .06 * tua) * (1 - .25 * max(0, th - .6)), .47 * (1 - .3 * max(0, th - .6)) - .05 * tua, .43 * (1 - .3 * max(0, th - .6)) - .08 * tua])
    for j in range(len(ring) - 1): f += [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for i in range(n)]
    o = benda('mt' + s, np.array(v), f, EM, ['mata' + s.upper()], W=np.ones((len(v), 1))); w_ = o.data.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); w_.data.foreach_set('color', np.c_[np.array(col), np.ones(len(col))].astype(np.float32).ravel())
    F_ = Gp[f'helper-{s}-eyelashes-2']; I_ = sorted({i for f in F_ for i in f}); M2 = {o: n for n, o in enumerate(I_)}; benda(f'bm{s}', P[I_], [[M2[i] for i in f] for f in F_], BLM, ['kepala']); DELTA[f'bm{s}'] = {k: D[I_] for k, D in EKS.items()}
for nm, gr, bh in (('gigiA', 'helper-upper-teeth', GGI), ('gigiB', 'helper-lower-teeth', GGI), ('lidah', 'helper-tongue', LDH)): F_ = Gp[gr]; I_ = sorted({i for f in F_ for i in f}); M2 = {o: n for n, o in enumerate(I_)}; benda(nm, P[I_], [[M2[i] for i in f] for f in F_], bh, ['kepala']); DELTA[nm] = {k: D[I_] for k, D in EKS.items()}
# ---------- rambut ----------
RB = B('rambut', .56, 0, .45); ca = RB.n('VertexColor'); ca.layer_name = 'warna'; sx = RB.n('SeparateColor'); RB.L.new(ca.outputs[0], sx.inputs[0]); cc = RB.n('CombineXYZ'); RB.L.new(RB.hit('MULTIPLY', sx.outputs[0], 9.), cc.inputs[0]); RB.L.new(RB.hit('MULTIPLY', sx.outputs[1], 1.6), cc.inputs[1]); RB.L.new(RB.hit('MULTIPLY', sx.outputs[2], 60.), cc.inputs[2]); st = RB.bising(2.2, 4, .6, cc.outputs[0]); RB.warna(RB.camp(lin(C['rambut'][0]), lin(C['rambut'][1]), RB.peta(st, .35, .68))); RB.lapis(tuple(x * .5 for x in lin(C['rambut'][0])[:3]) + (1,), RB.peta(sx.outputs[1], .0, .35, .7, 0)); RB.relief(st, .5, .002)
Vh, Fh, Ch, LK, HELAI = [], [], [], [], {}; KC = J('head') + A(0, .062 * KC_, .004); ct = P[iu]; ct = ct[ct[:, 1] > KC[1]]; RX, RY, RZ = np.abs(ct[:, 0]).max(), ct[:, 1].max() - KC[1], (ct[:, 2].max() - ct[:, 2].min()) / 2; KC[2] = (ct[:, 2].max() + ct[:, 2].min()) / 2 - .002
def lokan(P_, w0, tb=.35, n=6, pusat=None, runcing=3.0):
    P_ = np.array(P_); k0 = len(Vh); m = len(P_); LK.append((m, n)); acak = r.random(); ps = KC if pusat is None else pusat
    for j, p in enumerate(P_):
        t = j / (m - 1); d = P_[min(j + 1, m - 1)] - P_[max(j - 1, 0)]; d /= np.linalg.norm(d) + 1e-9; lu = p - ps; lu -= d * (lu @ d); lu /= np.linalg.norm(lu) + 1e-9; sp = np.cross(d, lu); w = w0 * (.55 + .45 * math.sin(min(1, t * 1.6 + .25) * 1.57)) * (1 - t ** runcing) * (min(1, .25 + t * 8) if WNT else 1) + .0004
        for i in range(n): e = i / n * 6.28318; Vh.append(p + sp * math.cos(e) * w + lu * math.sin(e) * w * tb); Ch.append((i / n, t, acak))
    for j in range(m - 1): Fh.extend([(k0 + j * n + i, k0 + j * n + (i + 1) % n, k0 + (j + 1) * n + (i + 1) % n, k0 + (j + 1) * n + i) for i in range(n)])
def tumpah(nama, m=None, tul=('kepala',), k=.05, raut=False, W=None):
    v = np.array(Vh); o = benda(nama, v, list(Fh), m or RB, list(tul), k, W=W); a_ = o.data.color_attributes.new('warna', 'FLOAT_COLOR', 'POINT'); a_.data.foreach_set('color', np.c_[np.array(Ch), np.ones(len(Ch))].astype(np.float32).ravel()); raut and ikut(nama, v); HELAI[nama] = list(LK); LK.clear(); Vh.clear(); Fh.clear(); Ch.clear(); return o
arh = lambda az, e: A(math.sin(az) * math.cos(e) * RX, math.sin(e) * RY, math.cos(az) * math.cos(e) * RZ)
def sisir(az, e0, e1, sapu, ang, w, n=9, off=.006, jatuh=0): lokan([KC + arh(D_(az + sapu * t ** 1.3), D_(e0 + (e1 - e0) * t)) * (1 + (off + ang * math.sin(min(1, t * 1.25) * 3.14 * .62)) / RX) + A(0, -jatuh * t * t, 0) for t in np.linspace(0, 1, n)], w * KC_)
def lewatAtas(u, t0, t1, w, off=.006, ang=.012, n=11, geser_=0): lokan([KC + A(RX * u * (1 - .35 * max(0, (t - .55)) * 2 * (abs(u) > 0)), RY * math.sin(D_(t0 + (t1 - t0) * t)) * math.sqrt(1 - u * u * .8), RZ * math.cos(D_(t0 + (t1 - t0) * t)) * math.sqrt(1 - u * u * .5)) * (1 + (off + ang * math.sin(3.14 * t)) / RX) + A(geser_ * t, 0, 0) for t in np.linspace(0, 1, n)], w * KC_) # disisir dari dahi melewati ubun-ubun ke belakang
U = r.uniform; dahi = {'finn': .068, 'wren': .072, 'rowan': .058, 'kapten': .062, 'nan': .060, 'pip': .046, 'ringer': .066, **({N: DATA['dahi']} if LUAR else {})}[N] * KC_
topi = lambda p: np.maximum(np.maximum(tubuh(p) - .005, np.abs(p[:, 0]) - RX), np.maximum(-(p[:, 1] - (ME_[1] + np.where(p[:, 2] > KC[2] + .01, dahi - .20 * np.abs(p[:, 0]) * (np.abs(p[:, 0]) > .045), (-.010 if WNT else -.045) * KC_))), -.2 - p[:, 1])); hr = lin(C['rambut'][0]); TPI = B('topi', .7).warna(tuple(x * .8 for x in hr[:3]) + (1,)); pakai('topi', topi, TPI, .007, 1500)
if N == 'finn':
    for i in range(120): az = U(62, 298); sisir(az, U(50, 86), (U(-52, -30) if 120 < az < 240 else U(-14, 4)), U(-14, 14), U(.002, .012), U(.009, .015), off=U(.002, .012))
    for i in range(60): sisir(U(-75, 285), U(70, 92), U(14, 34), U(-20, 26), U(.010, .026), U(.010, .016), off=.012)
    for i in range(44): az = U(-52, 46); sisir(az, U(48, 72), U(-4, 18) if az > -10 else U(10, 24), U(26, 48) if az > -28 else -U(18, 34), U(.010, .024), U(.008, .013), off=.007)
    for i in range(16): sisir(U(-20, 20), 58, U(-14, 0), U(26, 44), U(.012, .022), U(.004, .007), off=.010)
RBT = os.environ.get('RAMBUT', 'A') # pilihan rambut Wren: A panjang terurai, B ekor kuda tinggi, C kepang besar di depan bahu
def dorong(Q, off, y_=None): # rambut terdorong keluar dari badan dan baju
    Q = np.array(Q, np.float32); e = .004
    for _ in range(14):
        Q[1:-1] = Q[1:-1] * .4 + (Q[:-2] + Q[2:]) * .3; d = tubuh(Q); g_ = np.stack([tubuh(Q + np.eye(3, dtype=np.float32)[k] * e) - d for k in range(3)], 1); g_ /= np.linalg.norm(g_, axis=1, keepdims=True) + 1e-6; Q = Q + g_ * np.clip((off if np.ndim(off) else np.full(len(Q), off)) - d, 0, .03)[:, None]
    return Q
lm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def jurai(az0, az1, e0, e1, L_, w, off=.006, ang=.012, n1=7, n2=12, sebar=0., omb=.006, luar=.052, fa=0., maju=0.): # helai dari kulit kepala lalu jatuh
    Q = [KC + arh(D_(az0 + (az1 - az0) * t ** 1.2), D_(e0 + (e1 - e0) * t)) * (1 + (off + ang * math.sin(min(1, t * 1.15) * 3.14 * .6)) / RX) for t in np.linspace(0, 1, n1)]; q = Q[-1]; d0 = (Q[-1] - Q[-2]) / np.linalg.norm(Q[-1] - Q[-2]); lr = A(q[0], 0, q[2] - KC[2]); lr /= np.linalg.norm(lr) + 1e-6
    H = [q + A(0, -L_ * t, 0) + (d0 - A(0, d0[1], 0)) * .03 * math.sin(min(1, t * 3) * 1.57) + lr * (sebar * t + omb * math.sin(t * 9 + fa) * min(1, t * 2)) + A(omb * .7 * math.cos(t * 8 + fa) * t, 0, maju * t) for t in np.linspace(0, 1, n2 + 1)[1:]]
    H = dorong(np.vstack([Q[-1], H]), np.r_[0, luar * lm(0, .22, np.linspace(0, 1, n2)) + .008])[1:]; lokan(list(Q) + [A(*h) for h in H], w, .40, 4, runcing=6)
if N == 'wren':
    if RBT == 'A': # terurai melewati bahu, sebagian atas dijepit ke belakang
        for i in range(190): az = r.choice((-1, 1)) * U(84, 180); L_ = U(.40, .56); jurai(az, az + U(-6, 6), U(20, 84), U(-32, -20), L_, U(.0075, .012), U(.004, .011), U(.008, .018), sebar=U(.0, .02), omb=U(.004, .010), luar=U(.058, .080), fa=az * .06)
        for i in range(110): s_ = r.choice((-1, 1)); az = s_ * U(62, 90); jurai(s_ * U(16, 60), az, U(40, 72), U(-26, -14), U(.28, .44), U(.0055, .010), U(.006, .012), U(.014, .022), omb=U(.005, .011), luar=U(.056, .070), fa=s_ + i % 5 * .25, maju=U(.02, .05))
        for i in range(90): az = r.choice((-1, 1)) * U(8, 70); sisir(az, U(14, 38) if abs(az) < 45 else U(8, 40), U(34, 52), (176 - abs(az)) * (1 if az > 0 else -1), U(.010, .020), U(.008, .012), n=11, off=U(.008, .014))
        for i in range(100): u = U(-.86, .86); lewatAtas(u, U(24, 60), U(138, 158), U(.007, .011), U(.007, .013), U(.006, .016))
        for i in range(18): s_ = r.choice((-1, 1)); jurai(s_ * U(26, 40), s_ * U(54, 66), U(30, 40), U(-34, -20), U(.10, .22), U(.0035, .006), .010, .022, omb=.008, luar=.03, fa=i)
        TULANG['rambut1'] = (nk + A(0, .02, -.10), nk + A(0, -.20, -.15), 'dada'); TULANG['rambut2'] = (TULANG['rambut1'][1], nk + A(0, -.42, -.16), 'rambut1')
    if RBT == 'B': # ekor kuda tinggi
        E_ = 44; TR = KC + arh(D_(180), D_(E_)) * 1.13
        for i in range(170): az = U(-180, 180); e0 = U(20, 38) if abs(az) < 45 else U(0, 26) if abs(az) < 85 else U(-52, 20); sisir(az, e0, U(40, 48), (180 - abs(az)) * (1 if az > 0 else -1) * .95, U(.005, .013), U(.007, .011), n=12, off=U(.003, .008))
        for i in range(90): u = U(-.86, .86); lewatAtas(u, U(26, 60), U(130, 138), U(.008, .012), U(.004, .009), U(.006, .012))
        for i in range(110):
            a_, rr = U(0, 6.28), math.sqrt(U(0, 1)); s0 = A(math.cos(a_) * rr, math.sin(a_) * rr, 0); L_ = U(.52, .70); Q = []
            for t in np.linspace(0, 1, 20): lb = .014 + .050 * math.sin(min(1, t * 1.5) * 1.57) * (1 - .45 * t); c = TR + A(0, .030 * math.sin(min(1, t * 6) * 1.57) - L_ * max(0, t - .05) ** 1.12, -.075 * math.sin(min(1, t * 3.2) * 1.57) - .02 * t); Q.append(c + s0 * A(lb, lb * .5 * (1 - t), 0) + A(.012 * math.sin(t * 6 + s0[0]) * t, 0, s0[1] * lb * .8 + .010 * math.sin(t * 7)))
            lokan([*Q[:5], *[A(*h) for h in dorong(Q[5:], .055)]], U(.007, .011), .5, 6, runcing=6, pusat=TR + A(0, -.2, -.05))
        for i in range(40): az = U(-44, 50); sisir(az, U(44, 62), U(2, 14) if abs(az) > 24 else U(12, 22), U(18, 40) if az > -8 else -U(14, 30), U(.012, .024), U(.006, .010), off=.008)
        for i in range(26): s_ = r.choice((-1, 1)); jurai(s_ * U(38, 56), s_ * U(66, 80), U(26, 40), U(-30, -18), U(.09, .20), U(.004, .008), .008, .020, omb=.008, luar=.02, fa=i)
        TULANG['rambut1'] = (TR, TR + A(0, -.26, -.08), 'kepala'); TULANG['rambut2'] = (TULANG['rambut1'][1], TR + A(0, -.62, -.10), 'rambut1')
    if RBT == 'C': # kepang tebal di depan bahu kiri, poni samping
        for i in range(150): az = U(-78, 78); tj = 180 if az < -14 else 170; e0 = U(26, 42) if abs(az) < 40 else U(8, 36); sisir(az, e0, U(-30, -10), (tj - az if az > -14 else -(190 + az)) * U(.86, 1.0), U(.012, .026), U(.009, .014), n=12, off=U(.005, .012))
        for i in range(70): az = U(88, 272); sisir(az, U(-46, 4), U(-40, -22), (158 - az) * .9, U(.006, .014), U(.008, .012), n=8, off=U(.003, .008))
        for i in range(80): az = U(95, 265); sisir(az, U(30, 88), U(-36, -14), (170 - az) * .8, U(.008, .018), U(.010, .015), n=9, off=U(.004, .012))
        for i in range(90): u = U(-.86, .86); lewatAtas(u, U(30, 60), U(188, 206), U(.009, .014), U(.006, .012), U(.008, .018))
        for i in range(44): az = U(-40, 34); sisir(az, U(46, 64), U(0, 12) if abs(az) > 22 else U(12, 22), -U(20, 42) if az < 8 else U(14, 30), U(.012, .026), U(.006, .010), off=.009)
        for i in range(24): s_ = r.choice((-1, 1)); jurai(s_ * U(36, 54), s_ * U(62, 78), U(26, 40), U(-32, -18), U(.08, .19), U(.004, .007), .008, .022, omb=.008, luar=.02, fa=i)
        q0 = KC + arh(D_(150), D_(-26)) * 1.12; q1 = J('l-shoulder') * .55 + nk * .45 + A(.0, .055, -.030); q2 = nk + A(.095, -.05, .115); q3 = nk + A(.085, -.40, .135); ts = np.linspace(0, 1, 90); pz = lambda t: (1 - t) ** 3 * q0 + 3 * (1 - t) ** 2 * t * q1 + 3 * (1 - t) * t * t * q2 + t ** 3 * q3; PZ = dorong([pz(t) for t in ts], .078); PZ = np.stack([np.convolve(np.pad(PZ[:, k], 4, 'edge'), np.ones(9) / 9, 'valid') for k in range(3)], 1); DZ = np.gradient(PZ, axis=0); DZ /= np.linalg.norm(DZ, axis=1, keepdims=True)
        for k in range(3):
            for hl in range(6):
                Q = []
                for t, c, d in zip(ts, PZ, DZ): u = np.cross(d, A(1, 0, .3)); u /= np.linalg.norm(u); v_ = np.cross(d, u); f_ = t * 21 + k * 2.0944; rr = .0215 * (1 - .40 * t) * (.75 + .25 * min(1, t * 6)); Q.append(A(*c) + u * rr * .80 * math.sin(2 * f_) + v_ * rr * 1.35 * math.sin(f_) + (u * math.cos(hl * 1.047) + v_ * math.sin(hl * 1.047)) * .0085 * (1 - .3 * t))
                lokan(Q, .0115, .8, 6, runcing=16)
        pk = [A(*PZ[-1]) + A(U(-.006, .006), 0, U(-.006, .006)) for _ in range(20)]; [lokan([a_, a_ + A(U(-.012, .012), -.045, U(-.004, .010)), a_ + A(U(-.020, .020), -.100, U(-.006, .012))], .008, .5) for a_ in pk]
        TULANG['rambut1'] = (A(*PZ[45]), A(*PZ[68]), 'dada'); TULANG['rambut2'] = (A(*PZ[68]), A(*PZ[-1]), 'rambut1')
    v = np.array(Vh); y = v[:, 1]; TR1 = ['kepala', 'dada', 'rambut1', 'rambut2']; W_ = np.zeros((len(v), 4)); a1, a2, a3 = (TULANG['rambut1'][0][1], TULANG['rambut1'][1][1], TULANG['rambut2'][1][1])
    if RBT == 'B': ek = np.linalg.norm(v - TR, axis=1) > .03; ek &= v[:, 2] < TR[2] + .012; ek &= (y < a1 - .03) | (v[:, 2] < TR[2] - .02); g1 = lm(.02, .10, a1 - y) * ek; g2 = lm(0, 1, (a1 - .12 - y) / .30) * g1; W_[:, 0], W_[:, 2], W_[:, 3] = 1 - g1, g1 - g2, g2
    else:
        kp_ = lm(nk[1] + .005, nk[1] + .095, y); sisa = 1 - kp_; bl = lm(.02, -.05, v[:, 2] - nk[2]) if RBT == 'A' else ((v[:, 2] > nk[2]) & (np.linalg.norm(v[:, None, ::2] - PZ[None, ::3, ::2], axis=2).min(1) < .07)).astype(float); g = lm(a1 + .02, a2, y) * bl; g2 = lm(a2 + .06, a3, y) * bl; W_[:, 0], W_[:, 1], W_[:, 2], W_[:, 3] = kp_, sisa * (1 - g), sisa * (g - g2 * g), sisa * g * g2
    TWR = (TR1, W_)
if N == 'rowan': # cepak pendek
    for i in range(330): az = U(-180, 180); lo_ = 30 if abs(az) < 45 else 6 if abs(az) < 80 else -30; e0 = U(lo_ + 6, 90); sisir(az, e0, e0 - U(9, 17), U(-9, 9), U(.004, .010) * (1.8 if e0 > 55 else 1), U(.006, .010), n=4, off=.001)
    for i in range(60): sisir(U(-60, 60), U(66, 88), U(40, 54), U(-30, 40), U(.014, .026), U(.007, .011), n=5, off=.004)
if N == 'kapten':
    for i in range(110): az = r.choice((-1, 1)) * U(72, 180); sisir(az, U(10, 34), U(-46, -26) if abs(az) > 110 else U(-22, -8), U(-8, 8), U(.004, .014), U(.008, .013), off=U(.002, .008))
if N == 'nan':
    for i in range(150): az = U(-180, 180); e0 = U(24, 38) if abs(az) < 45 else U(4, 26) if abs(az) < 85 else U(-34, 30); sisir(az, e0, U(52, 60), (180 - abs(az)) * (1 if az > 0 else -1) * .92 * (abs(az) > 0), U(.004, .012), U(.007, .011), n=11, off=U(.002, .007))
    for i in range(80): u = U(-.86, .86); lewatAtas(u, U(26, 60), U(126, 134), U(.008, .012), U(.003, .008), U(.003, .008))
    ks = KC + arh(D_(180), D_(48)) * 1.16
    for i in range(64): f0, th = U(0, 6.28), U(-.9, 1.35); u0 = arh(D_(180), D_(48)); u0 = u0 / np.linalg.norm(u0); ax_ = np.cross(u0, A(1, 0, 0)); ax_ /= np.linalg.norm(ax_); lokan([ks + (np.cos(f0 + t * 2.6) * A(1, 0, 0) + np.sin(f0 + t * 2.6) * ax_) * .042 * math.cos(th) + u0 * (.030 * math.sin(th) + .018) for t in np.linspace(0, 1, 9)], .0085, .5, pusat=ks)
if N == 'pip': # potongan mangkuk
    for i in range(190): az = U(-180, 180); sisir(az, U(70, 90), (U(6, 13) if abs(az) < 62 else U(-16, -8) if abs(az) < 120 else U(-34, -24)), U(-12, 12), U(.010, .020), U(.010, .016), off=U(.004, .010))
if N == 'ringer': # rambut basah menjuntai dan janggut rumput laut
    for i in range(120): az = r.choice((-1, 1)) * U(48, 180); sisir(az, U(20, 60), U(-60, -30), U(-10, 10), U(.004, .020), U(.006, .012), n=11, off=U(.003, .012), jatuh=U(.03, .20) * KC_)
TWR = globals().get('TWR'); LUAR and rambut_(); tumpah('rambut', tul=TWR[0] if TWR else ('kepala',), W=TWR[1] if TWR else None)
# alis: bentuknya dari C['alisb']: naik (ujung luar naik), lengkung, tebal, turun (meter), panjang, belah (sisi, letak) untuk bekas luka
AB = dict(naik=0., lengkung=1., tebal=1., turun=0., panjang=1., belah=None); AB.update(C.get('alisb', {})); nal = int(80 * C['lebat'])
for s in (1, -1):
    for i in range(nal):
        t = i / (nal - 1); x = s * (.013 + .046 * AB['panjang'] * t) * KC_ ** .6; y = ME_[1] - AB['turun'] + (.0215 + .0085 * AB['lengkung'] * math.sin(min(1, t * 1.15) * 1.9) - .006 * t * t + AB['naik'] * .013 * (t - .25)) * KC_ ** .6 + r.uniform(-.0034, .0034) * AB['tebal'] * (1 - .6 * t) * (1.35 if C['lebat'] > 1.2 else .7 if WNT else 1); an = 1.0 - 1.0 * t + r.uniform(-.2, .2) + AB['naik'] * .35; Q = []
        if AB['belah'] and s == AB['belah'][0] and abs(t - AB['belah'][1]) < .055: continue
        for w in (0, .5, 1): xx, yy = x + s * math.cos(an) * w * .010, y + math.sin(an) * w * .008; Q.append((xx, yy, depanZ(xx, yy) + .0006 + (.0012 + .0025 * (N == 'kapten')) * w))
        lokan(Q, .0008, .7, 3)
tumpah('alis', BL, raut=True)
if N == 'kapten': # janggut: helai dari kulit rahang
    n_v = np.zeros_like(P); [n_v.__setitem__(i, n_v[i] + np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]])) for f in Fb if min(P[i][1] for i in f) > lh - .02 for i in f]; n_v /= np.maximum(np.linalg.norm(n_v, axis=1, keepdims=True), 1e-9); y = P[:, 1] - ME_[1]; my = P[(BIB > .7)][:, 1].mean() - ME_[1]
    dg_ = (y < (-.028 if N == 'kapten' else -.045) * KC_) & (y > -.135 * KC_) & (P[:, 2] > ME_[2] - .095) & (n_v[:, 2] > -.75) & (BIB < .15) & (np.abs(P[:, 0]) < .085) & np.isin(np.arange(len(P)), IW); dg_ &= ~((y > my - .004) & (np.abs(P[:, 0]) < .045) & (y > my + .030 * KC_)) & ~((np.abs(P[:, 0]) < .055) & (y > my + .012)) | ((np.abs(P[:, 0]) < .034) & (y > my + .008) & (y < my + .021) & dg_); I2 = np.nonzero(dg_)[0]; I2 = I2[[depanZ(P[i][0], P[i][1]) - P[i][2] < .012 or P[i][2] < ME_[2] - .03 for i in I2]]
    for t_ in range(420 if N == 'kapten' else 260):
        i = r.choice(list(I2)); p = P[i] + A(U(-.004, .004), U(-.004, .004), 0); nn = n_v[i]; pj_ = (U(.035, .065) * (1.35 if P[i][1] - ME_[1] < my - .02 else .7)) if N == 'kapten' else U(.008, .014); d_ = nn * .45 + A(p[0] * 1.2, -1, .10); d_ /= np.linalg.norm(d_); lokan([p, p + nn * .006 + d_ * pj_ * .4, p + nn * .007 + d_ * pj_ + A(-p[0] * .12, 0, 0)], .0042 if N == 'kapten' else .0016, .5, 4 if N == 'kapten' else 3, runcing=2.2)
    if N == 'kapten':
        for s in (1, -1):
            for i in range(46): t = U(0, 1); x = s * (.003 + .026 * t); y0 = ME_[1] + my + .0150 - .003 * t + U(-.003, .004); z0 = depanZ(x, y0); lokan([A(x, y0, z0), A(x + s * .010, y0 - .003, z0 + .008), A(x + s * .024, y0 - .012, z0 + .002 - .006 * t)], .0034, .6, 4)
    tumpah('janggut', raut=True)
if N == 'ringer':
    bw = [i for i in IW if P[i][1] < ME_[1] - .085 * KC_ and P[i][1] > ME_[1] - .135 * KC_ and P[i][2] > ME_[2] - .070 * KC_ and abs(P[i][0]) < .060 * KC_]
    for t_ in range(110):
        p = P[r.choice(bw)]; L_ = U(.16, .42) * KC_; sw = U(-.03, .03); lokan([p + A(sw * t + .012 * math.sin(t * 9 + t_), -L_ * t, (.045 * math.sin(min(1, t * 2.2) * 1.57) + .012 * math.sin(t * 7 + t_)) * KC_) for t in np.linspace(0, 1, 12)], U(.005, .012) * KC_, .25, 5, runcing=5)
    tumpah('janggut', raut=True)
exec(open(os.path.dirname(os.path.abspath(__file__)) + '/busana.py').read())
LUAR and busana_()
print('segitiga', sum(len(p.vertices) - 2 for o in OBJ for p in o.data.polygons), {o.name: len(o.data.polygons) for o in OBJ if len(o.data.polygons) > 4000}, flush=True)
if __name__ == '__main__':
    md = sys.argv[2] if len(sys.argv) > 2 else 'lihat'
    if md == 'panggang':
        WJ = {'muka', 'mtl', 'mtr', 'bml', 'bmr', 'gigiA', 'gigiB', 'lidah', 'alis', 'janggut'}
        for o in OBJ:
            n = len(o.data.vertices); a_ = o.data.attributes.new('wajah', 'FLOAT', 'POINT'); a_.data.foreach_set('value', np.full(n, 1. if o.name in WJ else 0., np.float32))
            for k in EKS: q = o.data.attributes.new('e_' + k, 'FLOAT_VECTOR', 'POINT'); q.data.foreach_set('vector', ke(DELTA.get(o.name, {}).get(k, np.zeros((n, 3)))).astype(np.float32).ravel())
        # peta gambar dibagi tiga: helai rambut berjajar rapi di kiri bawah, wajah dan mata di kanan bawah, badan dan baju di atas; tanpa ini ribuan pulau helai membuat mata buram
        nH = sum(len(q) for q in HELAI.values()); kol = max(1, int(math.ceil(math.sqrt(nH * 2.6)))); brs = math.ceil(nH / kol); cw, ch = .52 / kol, .30 / brs; px = 1.2 / 2048; ke_ = 0
        for nm, L_ in HELAI.items():
            o = next(o for o in OBJ if o.name == nm); u_ = o.data.uv_layers.new(name='UVMap'); q = []
            for m, n in L_:
                x0, y0 = (ke_ % kol) * cw + px, (ke_ // kol) * ch + px; w_, h_ = cw - 2 * px, ch - 2 * px; ke_ += 1
                for j in range(m - 1):
                    for i in range(n): a_, b_, c_, d_ = x0 + w_ * i / n, x0 + w_ * (i + 1) / n, y0 + h_ * j / (m - 1), y0 + h_ * (j + 1) / (m - 1); q += [a_, c_, b_, c_, b_, d_, a_, d_]
            assert len(q) == len(u_.data) * 2, (nm, len(q), len(u_.data) * 2); u_.data.foreach_set('uv', q)
        rb_ = [o for o in OBJ if o.name in HELAI]; wj_ = [o for o in OBJ if o.name in WJ and o.name not in HELAI]; bd_ = [o for o in OBJ if o not in rb_ and o not in wj_]
        def letak(L_, nama, x0, y0, x1, y1, sd=66, jr=.004): o = satukan(L_, nama); uv(o, sd, jr); d = o.data.uv_layers['UVMap'].data; q = np.empty(len(d) * 2, np.float32); d.foreach_get('uv', q); q[::2] = x0 + (x1 - x0) * q[::2]; q[1::2] = y0 + (y1 - y0) * q[1::2]; d.foreach_set('uv', q); return o
        o = satukan([letak(bd_, 'bdn', 0, .304, 1, 1, 78, .0022), letak(wj_, 'wjh', .524, 0, 1, .30)] + rb_, N); rg = rangka(); print('helai', nH, 'kolom', kol, flush=True)
        def pisah(o): # wajah menjadi jala sendiri dengan ekspresi
            f = np.empty(len(o.data.vertices), np.float32); o.data.attributes['wajah'].data.foreach_get('value', f); q = o.copy(); q.data = o.data.copy(); q.name = 'wajah'; S.collection.objects.link(q)
            for ob, buang in ((o, f > .5), (q, f < .5)): bm = bmesh.new(); bm.from_mesh(ob.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(buang)[0]], context='VERTS'); bm.to_mesh(ob.data); bm.free()
            n = len(q.data.vertices); q.shape_key_add(name='Basis'); v0 = np.empty(n * 3, np.float32); q.data.vertices.foreach_get('co', v0)
            for k in EKS: d = np.empty(n * 3, np.float32); q.data.attributes['e_' + k].data.foreach_get('vector', d); sk = q.shape_key_add(name=k); sk.data.foreach_set('co', v0 + d)
            for ob in (o, q): [ob.data.attributes.remove(ob.data.attributes[a_]) for a_ in ['wajah'] + ['e_' + k for k in EKS]]
            return [q]
        rampung(N, o, 2048, rg, pisah=pisah)
    else:
        def ekspresi(k, w=1): # untuk pratinjau: geser titik sementara
            for o in OBJ:
                D = DELTA.get(o.name, {}).get(k)
                if D is not None: v = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', v); o.data.vertices.foreach_set('co', v + ke(D).ravel() * w); o.data.update()
        langit((.16, .20, .28), .6); cahaya('SUN', (2, 3, -2.0), (.7, .8, 1), 2.6, .05, (0, 0, 0)); cahaya('POINT', (-1.8, 1.9, 1.9), (1, .72, .46), 110, .2); cahaya('AREA', (1.8, 1.4, 1.6), (.6, .75, 1), 22, 1.2, (0, .8, 0)); pq = bpy.data.meshes.new('l'); pq.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('l', pq); S.collection.objects.link(o); pq.materials.append(B('l').warna(lin('#3a3430')).m); h = C['tinggi']
        kamera((.9, h * .72, h * 2.45), (0, h * .51, 0), 26); potret(f'{N}_0.jpg', 520, 760, 20, 'AgX', .8); kamera((-1.5 * h, h * .75, -1.75 * h), (0, h * .51, 0), 26); potret(f'{N}_2.jpg', 520, 760, 16, 'AgX', .8); kamera((-.22, ME_[1] + .02, ME_[2] + .95), (0, ME_[1] - .015, ME_[2] - .05), 22); potret(f'{N}_1.jpg', 520, 560, 20, 'AgX', .8)
        if len(sys.argv) > 3:
            for k in sys.argv[3].split(','): ekspresi(k); potret(f'{N}_e_{k}.jpg', 380, 410, 12, 'AgX', .8); ekspresi(k, -1)
