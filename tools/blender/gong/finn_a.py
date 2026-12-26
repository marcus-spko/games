"""Finn, gaya A (kartun cerah): 3,2 kepala, bahan kain, kulit, logam. python3 finn_a.py [lihat|panggang]"""
from alat import *
r = random.Random(3)
# ---------- tulang (pose dasar: lengan terbuka 40 derajat) ----------
BH = .155; sL = A(BH, .775, -.005); d = A(math.sin(.72), -math.cos(.72), 0); siku = sL + d * .165; prg = siku + d * .150 + A(0, 0, .012); ujg = prg + d * .10
TULANG.update(root=((0, 0, 0), (0, .12, 0), None), pinggul=((0, .455, 0), (0, .56, 0), 'root'), perut=((0, .56, 0), (0, .68, 0), 'pinggul'), dada=((0, .68, 0), (0, .83, 0), 'perut'), leher=((0, .83, 0), (0, .89, .0), 'dada'), kepala=((0, .89, 0), (0, 1.34, 0), 'leher'), syal1=((.05, .84, -.12), (.07, .64, -.20), 'dada'), syal2=((.07, .64, -.20), (.09, .42, -.24), 'syal1'))
for s, n in ((1, 'L'), (-1, 'R')):
    m = A(s, 1, 1); TULANG.update({f'lengan{n}': (sL * m, siku * m, 'dada'), f'hasta{n}': (siku * m, prg * m, f'lengan{n}'), f'tangan{n}': (prg * m, ujg * m, f'hasta{n}'), f'paha{n}': ((s * .075, .455, 0), (s * .085, .265, .012), 'pinggul'), f'betis{n}': ((s * .085, .265, .012), (s * .09, .075, -.005), f'paha{n}'), f'kaki{n}': ((s * .09, .075, -.005), (s * .10, .03, .11), f'betis{n}')})
def ce(f): return lambda p: f(np.column_stack([np.abs(p[:, 0]), p[:, 1:]]))
# ---------- bahan ----------
def kain(nama, c, gelap, benang=160, lipat=5, ukir=.35):
    b = B(nama, .85, 0, .25); f = b.bising(lipat, 3, .5, b.koor((1, 1, .45)), .6); b.warna(b.camp(lin(gelap), lin(c), b.peta(f, .30, .62))); w = b.hit('MULTIPLY', b.ombak(benang, 0, 'X'), b.ombak(benang, 0, 'Z')); b.lapis(lin(gelap), b.hit('MULTIPLY', b.peta(w, 0, .35, .30, 0), 1.)); b.lapis(b.camp(lin(gelap), (0.02, .01, .04, 1), .45), b.peta(b.celah(.06), .25, .85, .75, 0)); return b.relief(f, ukir, .02).relief(w, .10, .002)
def kulitB(nama, c, tua, kasar=.5):
    b = B(nama, kasar, 0, .5); f = b.bising(9, 6, .6); b.warna(b.camp(lin(tua), lin(c), b.peta(f, .30, .65))); g = b.sel(75); b.lapis(b.camp(lin(c), (1, .9, .7, 1), .35), b.peta(b.tepi(), .53, .60, 0, .55)); b.lapis(lin('#1c1018'), b.peta(b.celah(.05), .2, .8, .75, 0)); return b.relief(g, .14, .003).relief(f, .18, .006)
KLT = B('klt', .55, 0, .35); f_ = KLT.bising(3.2, 3); KLT.warna(KLT.camp(lin('#e09a72'), lin('#f3b98d'), KLT.peta(f_, .3, .62))); KLT.lapis(lin('#b5563f'), KLT.peta(KLT.celah(.045), .35, .95, .60, 0)); KLT.b.inputs['Subsurface Weight'].default_value = .12; KLT.b.inputs['Subsurface Scale'].default_value = .03
RBT = B('rbt', .52, 0, .5); q_ = RBT.bising(34, 3, .5, RBT.koor((1, 1, .16)), .4); RBT.warna(RBT.camp(lin('#2e1a2c'), lin('#5e3644'), RBT.peta(q_, .32, .68))); RBT.lapis(lin('#9a6468'), RBT.peta(RBT.tepi(), .525, .60, 0, .5)); RBT.lapis(lin('#170c18'), RBT.peta(RBT.celah(.07), .25, .85, .8, 0)); RBT.relief(q_, .16, .006)
BAJU = kain('baju', '#2f93a0', '#1c5a72'); DALAM = kain('dalam', '#f4e6c8', '#cfae86', 190); SYAL = kain('syal', '#ffbc3a', '#d8791e', 120, 7, .5); CEL = kain('cel', '#6b5180', '#432f58', 150, 6, .5); PERBAN = kain('perban', '#f6ead2', '#c8a67e', 210)
KUL = kulitB('kul', '#a8653c', '#6d3a24'); KUL2 = kulitB('kul2', '#7e4a30', '#472418'); SOL = kulitB('sol', '#3c2a2c', '#20161a', .8)
def logam(nama, c, tua, k=.28): b = B(nama, k, .9, .5); f = b.bising(14, 5); b.warna(b.camp(lin(tua), lin(c), b.peta(f, .3, .6))); b.lapis((1, .97, .9, 1), b.peta(b.tepi(), .53, .62, 0, .8)); b.lapis(lin('#1c1420'), b.peta(b.celah(.03), .2, .8, .6, 0)); return b
MAS = logam('mas', '#f0b445', '#a8671e'); BAJA = logam('baja', '#dbe6ee', '#8fa3b5', .22)
# ---------- kepala ----------
kep = G(.10, ell((0, 1.105, -.005), (.205, .205, .195)), ell((0, 1.005, .035), (.165, .125, .150)), ell((0, .955, .070), (.075, .050, .070)))
kep = G(.035, kep, ell((0, 1.020, .200), (.017, .014, .022)), ce(ell((.105, .995, .125), (.060, .050, .055))))
tel = ce(K(ell((.208, 1.045, -.015), (.036, .058, .026)), ell((.232, 1.048, .012), (.018, .036, .016)), .015))
mlt = lambda p: np.maximum(np.abs(p[:, 0]) - .040, np.abs(p[:, 1] - (.960 + 3.2 * p[:, 0] ** 2 + .10 * p[:, 0])) - .0035)
muka = G(.02, kep, tel, cap((0, .84, -.005), (0, .93, 0), .060, .066)); bentuk('muka', muka, KLT, ['leher', 'kepala'], .0085, 9000, .02)
# rambut: gumpalan runcing yang disisir ke belakang-atas, jambul jatuh ke dahi kiri
dasarR = I(K(T(kep, .022), lambda p: np.maximum(np.maximum(p[:, 1] - (1.150 - .25 * np.abs(p[:, 0] + .03)), np.abs(p[:, 0]) - .188), .035 - p[:, 2]), .02), atas(1.00), .02)
def helai(P, R0): return G(.012, *[cap(a, b, R0 * (1 - .92 * i / (len(P) - 1)) , R0 * (1 - .92 * (i + 1) / (len(P) - 1))) for i, (a, b) in enumerate(zip(P, P[1:]))])
def lock(a, c, b, R0, n=6): a, c, b = A(*a), A(*c), A(*b); return helai([(1 - t) ** 2 * a + 2 * t * (1 - t) * c + t * t * b for t in np.linspace(0, 1, n)], R0)
C0 = A(0, 1.108, -.008); RK = A(.212, .214, .205); arh = lambda az, e: A(math.sin(az) * math.cos(e), math.sin(e), math.cos(az) * math.cos(e)); D_ = math.radians
def kunci(az, e1, sapu=0, angkat=.05, R0=.044, e0=78, n=8, tebal=1.02): # helai dari pusaran di ubun-ubun, menyusur kepala, ujungnya sedikit terangkat
    P = []
    for i in range(n): t = i / (n - 1); e = D_(e0 + (e1 - e0) * t); P.append(C0 + RK * arh(D_(az + sapu * t ** 1.4), e) * (tebal + angkat * max(0, t - .55) ** 1.6 * 4 / 1.1) + A(0, .02 * math.sin(t * 3.1), 0))
    return G(.010, *[cap(a, b, R0 * (.75 + .5 * math.sin(3.0 * min(1, (i / (n - 1)) * 1.1 + .1))) * (1 - .90 * (i / (n - 1)) ** 2.6), R0 * (.75 + .5 * math.sin(3.0 * min(1, ((i + 1) / (n - 1)) * 1.1 + .1))) * (1 - .90 * ((i + 1) / (n - 1)) ** 2.6)) for i, (a, b) in enumerate(zip(P, P[1:]))])
LK = [kunci(az, e, sp, an, r0) for az, e, sp, an, r0 in [(-34, 16, 44, .10, .046), (-16, 9, 46, .14, .048), (4, 6, 44, .16, .046), (24, 6, 40, .12, .044), (-50, 14, -22, .10, .044), (-66, -8, -18, .10, .044), (72, -10, 16, .10, .044)]]
for az in range(95, 270, 19): LK.append(kunci(az + r.uniform(-5, 5), r.uniform(-52, -36) if 125 < az < 240 else r.uniform(-26, -16), r.uniform(-9, 9), r.uniform(.10, .20), .047, tebal=1.03))
for az in range(80, 285, 24): LK.append(kunci(az + r.uniform(-6, 6), r.uniform(-14, 4), r.uniform(-14, 14), r.uniform(.18, .30), .048, tebal=1.10))
for az in range(60, 310, 36): LK.append(kunci(az + r.uniform(-6, 6), r.uniform(26, 40), r.uniform(-16, 16), r.uniform(.22, .34), .046, tebal=1.15))
LK += [kunci(-30, 34, 50, .16, .044, tebal=1.10), kunci(10, 32, 46, .16, .044, tebal=1.12), kunci(-70, 22, -20, .20, .044, tebal=1.10)]
dasarR = I(K(T(kep, .020), lambda p: np.maximum(np.maximum(p[:, 1] - (1.185 - .5 * np.abs(p[:, 0]) ** 1.5), np.abs(p[:, 0]) - .185), .02 - p[:, 2]), .02), lambda p: (np.where(p[:, 2] > -.03, 1.12, 1.12 - .75 * (-.03 - p[:, 2])).clip(1.0, 2) - p[:, 1]), .03)
bentuk('rambut', G(.012, dasarR, *LK), RBT, ['kepala'], .0075, 17000)
# mata, alis
MT = B('mata', .15, 0, .7); bpy.data.images
def gambarMata(n=256):
    import cv2; k = 4; N_ = n * k; im = np.zeros((N_, N_, 3), np.uint8); im[:] = (255, 252, 246)[::-1]; c = lambda x, y: (int(x * N_), int(y * N_)); el = lambda x, y, a, b, w: cv2.ellipse(im, c(x, y), (int(a * N_), int(b * N_)), 0, 0, 360, w[::-1], -1, cv2.LINE_AA)
    im[:int(.34 * N_)] = (im[:int(.34 * N_)] * np.linspace(.62, 1, int(.34 * N_))[:, None, None]).astype(np.uint8); el(.5, .58, .355, .47, (52, 26, 32)); el(.5, .60, .32, .43, (142, 74, 38)); el(.5, .74, .27, .27, (222, 138, 58)); el(.5, .82, .18, .15, (255, 196, 104)); el(.5, .57, .16, .22, (30, 14, 22)); el(.385, .40, .105, .115, (255, 255, 255)); el(.635, .76, .055, .055, (255, 246, 226)); cv2.ellipse(im, c(.5, .56), (int(.545 * N_), int(.545 * N_)), 0, 188, 352, (44, 22, 34)[::-1], int(.13 * N_), cv2.LINE_AA); return cv2.resize(im, (n, n), interpolation=cv2.INTER_AREA)
import cv2; cv2.imwrite(f'{OUT}/mata_a.png', gambarMata()); im_ = MT.n('TexImage'); im_.image = bpy.data.images.load(f'{OUT}/mata_a.png'); MT.warna(im_.outputs[0])
def matanya(s, n=14): # lempeng cembung mengikuti wajah
    cx, cy, w, h = s * .082, 1.058, .044, .055; V, F, UV = [], [], []
    for j in range(n + 1):
        for i in range(n + 1):
            u, v = 2 * i / n - 1, 2 * j / n - 1; q = max(abs(u), abs(v)); l = math.hypot(u, v); k = q / l if l else 0; u, v = u * k, v * k; sq = abs(v) ** 2.2; x, y = cx + u * w * (1 + .04 * sq), cy + v * h; V.append((x, y, .3)); UV.append((.5 + .5 * u * (1 if s > 0 else 1), .5 + .5 * v))
    V = np.array(V, np.float32); z = np.full(len(V), .30, np.float32)
    for _ in range(40): z -= np.clip(kep(np.column_stack([V[:, :2], z])), -.02, .02)
    rr = np.array([(a[0] - .5) ** 2 + (a[1] - .5) ** 2 for a in UV]) * 4; V[:, 2] = z + .0045 + .006 * (1 - rr); F = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    o = benda(f'mata{s}', V, F, MT.m, ['kepala']); l = o.data.uv_layers.new(name='UVMap'); [l.data[li].uv.__init__(UV[o.data.loops[li].vertex_index]) or setattr(l.data[li], 'uv', UV[o.data.loops[li].vertex_index]) for li in range(len(o.data.loops))]; return o
MATA = [matanya(1), matanya(-1)]
ALS = B('als', .6).warna(lin('#3a2030'))
alis = ce(G(.01, cap((.040, 1.130, .207), (.082, 1.143, .195), .0065, .0090), cap((.082, 1.143, .195), (.128, 1.128, .163), .0090, .003)))
bentuk('alis', alis, ALS.m, ['kepala'], .005, 900)
zm = lambda x, y: float(np.max([z for z in np.linspace(.10, .24, 141) if kep(A([x, y, z]).reshape(1, 3))[0] < 0] or [.15]))
MP = [A(x, .966 + 2.6 * x * x + .16 * x, zm(x, .966 + 2.6 * x * x + .16 * x) + .0005) for x in np.linspace(-.044, .050, 9)]; bentuk('mulut', G(.004, *[cap(a, b, .0042 * (1 - .5 * abs(i / 4 - 1)), .0042 * (1 - .5 * abs((i + 1) / 4 - 1))) for i, (a, b) in enumerate(zip(MP, MP[1:]))]), B('mlt', .6).warna(lin('#7a2f33')).m, ['kepala'], .0018, 700)
# ---------- badan ----------
trs = lambda *P: G(.05, *P)
bdn = skala(G(.06, cap((0, .56, 0), (0, .73, 0), .150, .148), cap((0, .73, 0), (0, .80, 0), .148, .085)), (1, 1, .80))
bdn = G(.05, bdn, ce(cap((.08, .775, 0), sL, .062, .060)))
leherV = lambda p: np.maximum(np.abs(p[:, 0]) - .55 * (p[:, 1] - .690), .02 - p[:, 2])
rok = lambda p: (np.hypot(p[:, 0], p[:, 2] / .84) - (.150 + .30 * np.clip(.56 - p[:, 1], 0, .3) + .0085 * np.sin(np.arctan2(p[:, 2], p[:, 0]) * 11) * np.clip((.56 - p[:, 1]) * 9, 0, 1))) * .8
belah = lambda p: np.maximum(np.abs(p[:, 0]) - .35 * np.clip(.50 - p[:, 1], 0, 1) * 1.1, atas(.50)(p) * -1 if 0 else p[:, 1] - .50)
rokT = K(I(I(T(rok, .010), atas(.375)), bawah(.60)), T(rok, -.012), .004); rokT = K(rokT, belah, .01)
sleeve = lambda t0, t1, r0, r1: ce(cap(sL + d * t0, sL + d * t1, r0, r1))
dlm = I(G(.03, T(bdn, -.002), cap((0, .80, 0), (0, .845, 0), .075, .070)), bawah(.855), .006)
bentuk('dalam', lambda p: np.maximum(dlm(p), np.where(p[:, 1] > .825, -9, np.maximum(.03 - p[:, 2], np.abs(p[:, 0]) - .09))), DALAM.m, ['perut', 'dada', 'leher'], .011, 3500)
bentuk('baju', G(.012, K(T(bdn, .012), leherV, .012), rokT, I(sleeve(.0, .16, .067, .080), ce(lambda p: (p - sL) @ d - .152), .004)), BAJU.m, ['pinggul', 'perut', 'dada', 'lenganL', 'lenganR', 'pahaL', 'pahaR'], .0095, 15000, .03)
bentuk('strip', ce(K(I(cap(sL + d * .05, sL + d * .16, .078, .086), lambda p: np.abs((p - sL) @ d - .150) - .012, .005), cap(sL + d * .05, sL + d * .20, .058, .066), .003)), SYAL.m, ['lenganL', 'lenganR'], .007, 3000)
# sabuk, gesper, kantong, tali silang
sb = I(T(skala(cap((0, .50, 0), (0, .62, 0), .163, .161), (1, 1, .83)), .008), lambda p: np.abs(p[:, 1] - .562 + .10 * p[:, 0] * 0) - .026, .006); bentuk('sabuk', sb, KUL2.m, ['pinggul'], .009, 3000)
bentuk('gesper', K(box((0, .562, .148), (.036, .031, .010), .006), box((0, .562, .15), (.021, .017, .03), .004), .003), MAS.m, ['pinggul'], .006, 900)
ktg = G(.012, box((-.140, .520, .070), (.034, .040, .026), .014, ('y', -.9)), box((-.146, .545, .076), (.037, .018, .029), .010, ('y', -.9))); bentuk('kantong', ktg, KUL.m, ['pinggul'], .008, 1800); bentuk('kancing', ell((-.166, .532, .096), (.009, .009, .009)), MAS.m, ['pinggul'], .005, 200)
silang = I(I(T(bdn, .026), lambda p: np.abs((p[:, 0] * .72 + (p[:, 1] - .695) * .69)) - .020, .006), bawah(.80)); bentuk('tali', silang, KUL.m, ['perut', 'dada'], .009, 3500)
# syal: gulungan di leher dan dua ekor
R_ = [(.098 * math.sin(a), .842 + .016 * math.cos(a * 1.0 + .4) - .020 * max(0, math.cos(a)), .088 * math.cos(a) - .004) for a in np.linspace(0, 6.2832, 19)]; R2 = [(.112 * math.sin(a), .808 - .030 * max(0, math.cos(a)) + .006 * math.sin(a * 2), .102 * math.cos(a) + .004) for a in np.linspace(0, 6.2832, 19)]
gul = G(.012, *[cap(a, b, .033 + .006 * math.sin(i * 1.9), .033 + .006 * math.sin(i * 1.9 + 1.9)) for i, (a, b) in enumerate(zip(R_, R_[1:]))], *[cap(a, b, .034 + .004 * math.sin(i * 2.3), .034 + .004 * math.sin(i * 2.3 + 2.3)) for i, (a, b) in enumerate(zip(R2, R2[1:]))]); bentuk('syal', gul, SYAL.m, ['dada', 'leher'], .009, 6000)
def pita(nama, P, W, m, tul, tb=.007, gel=.012, n=6): # pita kain tebal berombak
    P = np.array(P, np.float32); t = np.linspace(0, 1, 22); Q = np.stack([np.interp(t, np.linspace(0, 1, len(P)), P[:, i]) for i in range(3)], 1); Q = np.stack([np.convolve(np.pad(Q[:, i], 2, 'edge'), np.ones(5) / 5, 'valid') for i in range(3)], 1); V, F = [], []
    for sd in (1, -1):
        for j, q in enumerate(Q):
            for i in range(n + 1): u = 2 * i / n - 1; w = np.interp(t[j], np.linspace(0, 1, len(W)), W); V.append(q + A(u * w, 0, gel * math.sin(u * 4 + t[j] * 7) * (0.4 + t[j]) - sd * tb * (1 - abs(u) ** 6)))
    k = n + 1; m1 = len(Q) * k
    for j in range(len(Q) - 1):
        for i in range(n): a = j * k + i; F.append((a, a + 1, a + k + 1, a + k)); F.append((m1 + a, m1 + a + k, m1 + a + k + 1, m1 + a + 1))
        F += [(j * k, (j + 1) * k, m1 + (j + 1) * k, m1 + j * k), (j * k + n, m1 + j * k + n, m1 + (j + 1) * k + n, (j + 1) * k + n)]
    j = len(Q) - 1; F += [(j * k + i, j * k + i + 1, m1 + j * k + i + 1, m1 + j * k + i) for i in range(n)]
    o = benda(nama, np.array(V), F, m, tul, .05); import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
pita('ekor1', [(.04, .84, -.115), (.05, .76, -.155), (.075, .62, -.200), (.10, .47, -.235), (.115, .36, -.240)], [.036, .050, .060, .068, .062], SYAL.m, ['dada', 'syal1', 'syal2']); pita('ekor2', [(.00, .84, -.115), (.005, .75, -.165), (.0, .63, -.190), (-.02, .52, -.215)], [.030, .042, .050, .050], SYAL.m, ['dada', 'syal1', 'syal2'])
# ---------- lengan dan tangan ----------
def lgn(s, n):
    M_ = A(s, 1, 1); f = lambda g: (lambda p: g(p * M_)); u = A(math.cos(.72), math.sin(.72), 0)  # u = sisi luar
    bentuk('kulitL' + n, f(G(.02, cap(sL + d * .10, siku, .047, .044), cap(siku, siku + d * .05, .044, .043))), KLT.m, [f'lengan{n}', f'hasta{n}'], .009, 1400)
    gel = lambda p: cap(siku + d * .035, prg + d * .004, .049, .040)(p) + .0035 * np.sin(((p - siku) @ d) * 230 + 2.2 * p[:, 2] * 30); bentuk('perban' + n, f(gel), PERBAN.m, [f'lengan{n}', f'hasta{n}'], .007, 3200)
    h0 = prg + d * .045; z = A(0, 0, 1); tel_ = G(.02, ell(h0, (.045, .047, .046)), cap(prg, h0, .036, .042)); bentuk('sarung' + n, f(G(.012, tel_, cap(h0 + d * .024 + z * .034, h0 + d * .030 - z * .034, .021))), KUL.m, [f'hasta{n}', f'tangan{n}'], .007, 2400)
    J = [G(.008, cap(h0 + d * .030 + z * (.034 - .023 * i), h0 + d * .062 - u * .010 + z * (.034 - .023 * i), .0145), cap(h0 + d * .062 - u * .010 + z * (.034 - .023 * i), h0 + d * .050 - u * .040 + z * (.034 - .023 * i), .0135, .0125)) for i in range(4)] + [G(.008, cap(h0 + z * .036 - u * .01, h0 + z * .054 + d * .030 - u * .022, .017, .0155), cap(h0 + z * .054 + d * .030 - u * .022, h0 + z * .040 + d * .050 - u * .040, .0155, .013))]
    bentuk('jari' + n, f(lambda p: np.minimum.reduce([g(p) for g in J])), KLT.m, [f'tangan{n}'], .0055, 3000)
    return h0
h0 = lgn(1, 'L'); lgn(-1, 'R')
# ---------- kaki ----------
for s, n in ((1, 'L'), (-1, 'R')):
    M_ = A(s, 1, 1); f = lambda g, M_=M_: (lambda p: g(p * M_)); q = lambda p: G(.05, cap((.066, .46, 0), (.088, .30, .012), .080, .086), ell((.090, .225, .010), (.092, .062, .090)))(p) + .005 * np.sin(p[:, 1] * 75 + 5 * p[:, 0] * 8) * np.clip((.36 - p[:, 1]) * 8, 0, 1); bentuk('celana' + n, f(I(q, bawah(.475))), CEL.m, ['pinggul', f'paha{n}', f'betis{n}'], .010, 4200, .03)
    bot = G(.035, cap((.090, .20, .004), (.090, .09, -.004), .066, .056), ell((.094, .060, .040), (.062, .056, .105)), ell((.092, .052, -.012), (.056, .052, .058))); bentuk('bot' + n, f(I(bot, atas(.026), .004)), KUL2.m, [f'betis{n}', f'kaki{n}'], .009, 4200, .025)
    bentuk('lipat' + n, f(G(.008, K(I(I(T(cap((.090, .24, .006), (.090, .16, .002), .076, .070), 0), bawah(.226), .006), atas(.172), .006), cap((.09, .30, .006), (.09, .2, .004), .060), .004))), KUL.m, [f'betis{n}'], .008, 2200); bentuk('sol' + n, f(I(I(T(bot, .010), bawah(.032)), atas(.004), .003)), SOL.m, [f'kaki{n}'], .009, 1400); bentuk('ikat' + n, f(I(T(bot, .008), lambda p: np.abs(p[:, 1] - .108 + .25 * (p[:, 2] - .0)) - .011, .004)), KUL.m, [f'betis{n}', f'kaki{n}'], .008, 1500)
# ---------- belati melengkung di tangan kanan ----------
M_ = A(-1, 1, 1); c0 = (h0 + d * .038 - A(math.cos(.72), math.sin(.72), 0) * .024); fw = A(0, 0, 1)
gag = cap(c0 - fw * .055, c0 + fw * .070, .0155, .0135); bentuk('gagang', lambda p: gag(p * M_), KUL2.m, ['tanganR'], .006, 700); bentuk('pommel', lambda p: G(.006, ell(c0 - fw * .066, (.020, .020, .018)), box(c0 + fw * .078, (.012, .044, .010), .007, ('z', .72)))(p * M_), MAS.m, ['tanganR'], .006, 900)
u_ = A(math.cos(.72), math.sin(.72), 0)
def bilah(p): q = p * M_ - c0; z = q @ fw - .085; y = q @ d; x = q @ u_; t = np.clip(z / .30, 0, 1); y = y - .055 * t * t * -1; w = .027 * np.sqrt(np.clip(1 - t ** 3, 0, 1)) + .001; return np.maximum(np.maximum(np.abs(x) + np.abs(y) * .28 - .0085 * (1 - .5 * t), np.abs(y) - w), np.maximum(-z, z - .30)) * .8
bentuk('bilah', bilah, BAJA.m, ['tanganR'], .0045, 2600)
print('segitiga', sum(len(p.vertices) - 2 for o in OBJ for p in o.data.polygons))
if __name__ == '__main__':
    md = sys.argv[1] if len(sys.argv) > 1 else 'lihat'
    if md == 'panggang':
        for m in MATA: OBJ.remove(m)
        o = satukan(list(OBJ), 'finn'); mt = satukan(MATA, 'mata'); rg = rangka(); uv(o); rampung('finnA', o, 2048, rg, [mt])
    if md == 'lihat':
        langit((.45, .55, .9), .55); cahaya('SUN', (-2, 3, 2.5), (1, .86, .66), 4.2, .08, (0, 0, 0)); cahaya('AREA', (1.8, 1.4, -1.6), (.5, .7, 1), 60, 1.2, (0, .8, 0)); pl = bpy.data.meshes.new('l'); pl.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('l', pl); S.collection.objects.link(o); pl.materials.append(B('l').warna(lin('#8a6a58')).m)
        for i, (p, l, f_) in enumerate([((1.1, 1.15, 3.6), (0, .70, 0), 26), ((.35, 1.18, 1.6), (0, 1.09, 0), 24), ((-2.6, 1.2, -2.6), (0, .70, 0), 26)]): kamera(p, l, f_); potret(f'finnA_{i}.jpg', 620, 720, 20, 'Standard', -.35)
