"""Fog Hound. python3 hound.py <a|b> [lihat|panggang]   a = kartun cerah, b = gelap realistis"""
import sys; GY = sys.argv[1] if len(sys.argv) > 1 else 'a'
from alat import *
r = random.Random(5); a = GY == 'a'; BATAS[0][:] = (-.9, -.2, -1.6); BATAS[1][:] = (.9, 1.9, 1.5)
def ce(f): return lambda p: f(np.column_stack([np.abs(p[:, 0]), p[:, 1:]]))
# ---------- ukuran: a = kepala besar, kaki pendek tebal; b = serigala kurus berpunggung bungkuk ----------
if a: Dd, Pg, Bh, Kp, HK, tk = A(0, .62, .26), A(0, .60, -.34), .215, A(0, .86, .56), 1.32, 1.25
else: Dd, Pg, Bh, Kp, HK, tk = A(0, .80, .28), A(0, .77, -.46), .150, A(0, .98, .70), 1.0, 1.0
bx, hx_ = (.155, .145) if a else (.115, .105); fy = Dd[1]
TULANG.update(root=((0, 0, 0), (0, .12, 0), None), panggul=(Pg, (Pg + Dd) / 2, 'root'), dada=((Pg + Dd) / 2, Dd + A(0, .04, .10), 'panggul'), leher=(Dd + A(0, .06, .10), Kp, 'dada'), kepala=(Kp, Kp + A(0, -.02, .30 * HK), 'leher'), rahang=(Kp + A(0, -.06, .05) * HK, Kp + A(0, -.13, .25) * HK, 'kepala'))
ek0 = Pg + A(0, .05, -.10); EK = [ek0, ek0 + A(0, -.02, -.20), ek0 + A(0, -.10, -.40), ek0 + A(0, -.13, -.62)] if not a else [ek0, ek0 + A(0, .12, -.14), ek0 + A(0, .27, -.22), ek0 + A(0, .42, -.20)]
for i in range(3): TULANG[f'ekor{i + 1}'] = (EK[i], EK[i + 1], f'ekor{i}' if i else 'panggul')
KK = {}
for s, n in ((1, 'L'), (-1, 'R')):
    if a: d = [A(s * bx, .60, .30), A(s * (bx + .01), .37, .24), A(s * (bx + .01), .13, .30), A(s * (bx + .01), .045, .38)]; b_ = [A(s * hx_, .60, -.36), A(s * (hx_ + .02), .38, -.28), A(s * (hx_ + .02), .20, -.46), A(s * (hx_ + .02), .045, -.37)]
    else: d = [A(s * bx, .80, .30), A(s * bx, .50, .20), A(s * bx, .15, .27), A(s * bx, .04, .36)]; b_ = [A(s * hx_, .76, -.48), A(s * hx_, .50, -.36), A(s * hx_, .27, -.62), A(s * hx_, .04, -.52)]
    KK[n] = (d, b_)
    for nm, q, ind in (('depan', d, 'dada'), ('blkg', b_, 'panggul')):
        for i in range(3): TULANG[f'{nm}{i + 1}{n}'] = (q[i], q[i + 1], f'{nm}{i}{n}' if i else ind)
# ---------- bahan ----------
def bulu(nama, c1, c2, c3, kuat=.35, skl=26):
    b = B(nama, .78, 0, .3); q = b.bising(skl, 4, .6, b.koor((1.6, .35, 1.0)), .5); f = b.bising(2.6, 4); b.warna(b.camp(lin(c1), lin(c2), b.peta(f, .30, .66))); b.lapis(lin(c3), b.peta(q, .52, .74, 0, .55 if a else .40)); z = b.tinggi(); b.lapis(lin(c3), b.peta(z, .52, .20, 0, .55)); b.lapis((.010, .012, .025, 1), b.peta(b.celah(.09), .2, .85, .78, 0)); return b.relief(q, kuat, .02)
if a: BL, GL, KR, HD, CK, GG, LD = bulu('bl', '#4a62a0', '#6486c8', '#a9cbee', .35, 60), bulu('gl', '#2f3f74', '#48609c', '#7f9fd6', .35, 60), None, B('hd', .3).warna(lin('#20203c')), B('ck', .4).warna(lin('#e9f2f8')), B('gg', .3).warna(lin('#fff8e6')), B('ld', .4).warna(lin('#d8607c'))
else: BL, GL, KR, HD, CK, GG, LD = bulu('bl', '#1c2026', '#363c44', '#6d757c', .75, 34), bulu('gl', '#0e1014', '#20242a', '#454b52', .8, 34), None, B('hd', .22, 0, .6).warna(lin('#0b0b0d')), B('ck', .35).warna(lin('#2a2622')), B('gg', .30).warna(lin('#cfc09a')), B('ld', .22, 0, .7).warna(lin('#5e1c20'))
KRS = B('krs', .16, 0, .7); e_ = KRS.bising(7, 3); KRS.warna(KRS.camp(lin('#5fb9dc' if a else '#3c6f80'), lin('#e6fbff' if a else '#b4d4da'), KRS.peta(e_, .3, .7)))
MTA = B('mta', .3).warna(lin('#ff7a3c' if a else '#9fe8ff'))
# ---------- badan ----------
t = tk; dada = ell(Dd + A(0, -.03, .0), (Bh * 1.05, Bh * 1.28, .27)); perut = ell((Dd + Pg) / 2 + A(0, .03 if a else -.0, 0), (Bh * .86, Bh * (.95 if a else .80), .34)); pgl = ell(Pg + A(0, .01, .03), (Bh * .95, Bh * 1.12, .22)); lhr = cap(Dd + A(0, .06, .06), Kp + A(0, -.02, -.02), .165 if a else .125, .150 if a else .098)
def kaki(q, r_, paha): return G(.05 if a else .035, *[cap(q[i], q[i + 1], r_[i], r_[i + 1]) for i in range(2)], paha, cap(q[2], q[3], r_[2] * 1.02, r_[2] * 1.05))
dL, bL = KK['L']; kd = kaki(dL, [.10 * t, .062 * t, .042 * t], ell(dL[0] + A(0, -.05, 0), (.075 * t, .15, .115 * t))); kb = kaki(bL, [.10 * t, .058 * t, .038 * t], ell(bL[0] + A(0, -.10, .03), (.080 * t, .17, .145 * t)))
cakar = lambda q: G(.018, ell(q[3] + A(0, .0, .0), (.062 * t, .042, .085)), *[ell(q[3] + A((i - 1.5) * .030 * t, -.006, .070), (.019 * t, .026, .034)) for i in range(4)])
badan = G(.09, dada, perut, pgl, lhr); badan = G(.06, badan, ce(kd), ce(kb)); badan = G(.025, badan, ce(cakar(dL)), ce(cakar(bL)))
if not a: # rusuk dan tulang punggung samar
    b0 = badan; badan = lambda p: b0(p) + .006 * np.sin(p[:, 2] * 62) * np.clip(1 - np.abs(p[:, 1] - .78) / .13, 0, 1) * np.clip(1 - np.abs(p[:, 2] + .02) / .26, 0, 1) * np.clip(np.abs(p[:, 0]) * 14, 0, 1)
semua = ['panggul', 'dada', 'leher'] + [f'{n}{i}{s}' for n in ('depan', 'blkg') for i in (1, 2, 3) for s in 'LR']
bentuk('badan', lambda p: np.maximum(badan(p), -(p[:, 1] - .004)), BL, semua, .013, 20000, .05)
for q, n in ((dL, 'depan'), (bL, 'blkg')):
    for s, k in ((1, 'L'), (-1, 'R')): m_ = A(s, 1, 1); bentuk('kuku' + n + k, lambda p: np.minimum.reduce([cap(q[3] + A((i - 1.5) * .031 * t, -.004, .092), q[3] + A((i - 1.5) * .034 * t, -.024, .128 if a else .140), .0115, .002)(p * m_) for i in range(4)]), CK, [f'{n}3{k}'], .006, 500)
# ekor
Re = [.075, .095, .085, .012] if a else [.060, .062, .045, .006]; bentuk('ekor', G(.03, *[cap(EK[i], EK[i + 1], Re[i], Re[i + 1]) for i in range(3)]), GL, ['panggul', 'ekor1', 'ekor2', 'ekor3'], .011, 2600)
# ---------- kepala ----------
H = lambda x, y, z: Kp + A(x, y, z) * HK
if a: tkr = G(.05 * HK, ell(H(0, .02, .02), (.150 * HK, .128 * HK, .140 * HK)), cap(H(0, -.020, .12), H(0, -.036, .235), .078 * HK, .058 * HK), ce(ell(H(.090, -.03, .06), (.070 * HK, .070 * HK, .085 * HK)))); pass
else: tkr = G(.045, ell(H(0, .02, .01), (.105, .098, .135)), cap(H(0, .000, .12), H(0, -.028, .330), .058, .038), ce(ell(H(.062, -.012, .06), (.052, .060, .090)))); tkr = G(.018, tkr, ce(cap(H(.022, .062, .125), H(.080, .068, .060), .018, .014)), ce(cap(H(.020, -.005, .20), H(.028, -.030, .30), .020, .014)))
mlt = (lambda p: np.maximum(np.maximum(p[:, 1] - H(0, -.052 if a else -.030, 0)[1] + (p[:, 2] - H(0, 0, .15)[2]) * .12, H(0, 0, .085)[2] - p[:, 2]), -.2 - p[:, 1])); tkr = K(tkr, mlt, .012)
rgA = A(0, -.055 if a else -.070, 0); rh = I(G(.03 * HK, cap(H(0, -.085 if a else -.070, .07), H(0, -.110 if a else -.124, .22 if a else .295), .058 * HK if a else .044, .040 * HK if a else .026), ce(ell(H(.05, -.07, .05), (.045 * HK, .05 * HK, .06 * HK)))), lambda p: p[:, 1] - H(0, -.078 if a else -.055, 0)[1] + (p[:, 2] - H(0, 0, .15)[2]) * .30, .006)
bentuk('kepala', tkr, BL, ['leher', 'kepala'], .0085, 9000); bentuk('rahang', rh, BL, ['kepala', 'rahang'], .0085, 2600, .015)
bentuk('hidung', G(.01, ell(H(0, -.005 if a else -.006, .285 if a else .362), (.034 * HK, .024 * HK, .024 * HK))), HD, ['kepala'], .006, 700)
bentuk('lidah', skala(cap(H(0, -.088, .08), H(0, -.112, .21 if a else .28), .030 * HK, .022 * HK), (1, 1, 1)), LD, ['rahang'], .008, 700)
YA, YB = (-.046, -.088) if a else (-.014, -.066)
gA = [cap(H(x, YA - (z - .15) * .12, z), H(x * .98, YA - L_ - (z - .15) * .12, z + .006), .0095 * HK, .0015) for x0, z, L_ in (((.034, .232, .052), (.050, .185, .022), (.056, .150, .022), (.014, .262, .018)) if a else ((.019, .312, .056), (.028, .270, .026), (.034, .230, .030), (.040, .190, .024), (.007, .336, .020))) for x in (x0, -x0)]
gB = [cap(H(x, YB - (z - .15) * .30, z), H(x, YB + L_ - (z - .15) * .30, z + .006), .008 * HK, .0015) for x0, z, L_ in (((.030, .205, .040), (.042, .165, .020), (.012, .225, .014)) if a else ((.014, .286, .046), (.022, .250, .022), (.028, .210, .024), (.005, .300, .016))) for x in (x0, -x0)]
bentuk('gigiA', lambda p: np.minimum.reduce([g(p) for g in gA]), GG, ['kepala'], .0045, 1500); bentuk('gigiB', lambda p: np.minimum.reduce([g(p) for g in gB]), GG, ['rahang'], .0045, 1100)
tl = lambda x0, y0, z0, x1, y1, z1, w: (lambda p: K(ell(((H(x0, y0, z0) + H(x1, y1, z1)) / 2), (w * HK, .001, .001)), ell((0, 0, 0), (.1, .1, .1)))(p))
def telinga(p): # kerucut pipih berongga
    a0, a1 = H(.085, .085, -.01), H(.130, .245, -.050) if a else H(.098, .215, -.075); d = a1 - a0; L = np.linalg.norm(d); d = d / L; u = np.clip((p - a0) @ d, 0, L); q = p - a0 - u[:, None] * d; w = .060 * HK * (1 - (u / L) ** 1.5) + .002; e = np.sqrt((q[:, 0] / 1.0) ** 2 + (q[:, 1]) ** 2 + (q[:, 2] / .55) ** 2) - w; q2 = q - A(.012, 0, .030) * HK; e2 = np.sqrt(q2[:, 0] ** 2 + q2[:, 1] ** 2 + (q2[:, 2] / .55) ** 2) - w * .72; return np.maximum(np.maximum(e, -e2) * .6, -(p - a0) @ d - .02)
bentuk('telinga', ce(telinga), GL, ['kepala'], .0075, 2200)
def dpnZ(x, y): z = np.linspace(-.1, .4, 501); P_ = np.stack([np.full(501, x * HK), np.full(501, Kp[1] + y * HK), Kp[2] + z * HK], 1).astype(np.float32); q = np.nonzero(tkr(P_) < 0)[0]; return z[q[-1]]
ex, ey = (.068, .042) if a else (.045, .034); ez = dpnZ(ex, ey); mm = B('soket', .5).warna(lin('#141830' if a else '#060608')).m
bentuk('soket', ce(ell(H(ex, ey, ez - .004), (.044 * HK, .036 * HK, .022 * HK) if a else (.025, .017, .016))), mm, ['kepala'], .006, 900)
bentuk('mata', ce(ell(H(ex, ey - .003, ez + .004), (.033 * HK, .025 * HK, .022 * HK) if a else (.0165, .0105, .016))), MTA, ['kepala'], .0045, 900)
if a: bentuk('biji', ce(ell(H(ex - .003, ey - .004, ez + .0205), (.0085 * HK, .019 * HK, .008 * HK))), mm, ['kepala'], .0035, 400)
bentuk('kelopak', ce(G(.012, cap(H(ex - .040, ey + .012, dpnZ(ex - .040, ey + .012)), H(ex + .004, ey + .034, dpnZ(ex, ey + .03) + .004), .020 * HK, .021 * HK), cap(H(ex + .004, ey + .034, dpnZ(ex, ey + .03) + .004), H(ex + .046, ey + .052, dpnZ(ex + .046, ey + .05) - .004), .021 * HK, .010 * HK)) if a else cap(H(ex - .026, ey + .010, dpnZ(ex - .026, ey + .01)), H(ex + .026, ey + .026, dpnZ(ex + .026, ey + .026)), .0125, .009)), GL if a else BL, ['kepala'], .0065, 1500)
# ---------- surai: gumpalan bulu + kristal kabut di punggung ----------
def jumbai(p0, arah, L, R0, m, tul, melengkung=.4): d = arah / np.linalg.norm(arah); P = [p0 + d * L * t_ + A(0, -melengkung * L * t_ ** 2, 0) for t_ in (0, .3, .6, 1.)]; return [cap(P[i], P[i + 1], R0 * [1, .92, .55, .05][i], R0 * [1, .92, .55, .05][i + 1]) for i in range(3)]
J = []; n1 = 46 if a else 90
for i in range(n1):
    t_ = r.random(); p0 = (Kp + A(0, .03, -.05)) * (1 - t_) + (Dd + A(0, .10, -.12)) * t_; an = r.uniform(-1.9, 1.9); R1 = .11 if a else .085; p0 = p0 + A(math.sin(an) * R1, math.cos(an) * R1 * .9, 0); J += jumbai(p0, A(math.sin(an) * .9, math.cos(an) * .55 + .1, -1.0), r.uniform(.13, .22) * (1 if a else .95), .038 if a else .020, GL, ['leher', 'dada'])
if not a:
    for i in range(46): t_ = r.random(); p0 = Dd * (1 - t_) + Pg * t_ + A(r.uniform(-.05, .05), Bh * 1.0, 0); J += jumbai(p0, A(r.uniform(-.3, .3), .45, -1), r.uniform(.09, .16), .016, GL, ['dada'])
    for s in (1, -1):
        for i in range(16): t_ = r.random(); J += jumbai(EK[0] * (1 - t_) + EK[2] * t_ + A(s * .03, 0, 0), A(s * r.uniform(.2, .7), r.uniform(-.7, .2), -1), r.uniform(.12, .2), .017, GL, ['ekor1'])
surai = G(.012, *J[:]) if a else (lambda p: np.minimum.reduce([g(p) for g in J])); bentuk('surai', surai, GL, ['leher', 'dada', 'panggul', 'ekor1', 'ekor2'], .0095, 13000 if a else 17000, .06)
V, F = [], [] # kristal bersudut tajam
for i in range(9 if a else 8):
    t_ = i / (8 if a else 7); p0 = Dd * (1 - t_) + Pg * t_ + A(r.uniform(-.03, .03), Bh * (1.10 if a else 1.0) + (.02 if a else 0), .02); L = (.20 + .10 * math.sin(t_ * 3.1)) * r.uniform(.85, 1.15) * (1.05 if a else .95); d = A(r.uniform(-.16, .16), 1, -.62 - .2 * t_); d /= np.linalg.norm(d); u = np.cross(d, A(1, 0, 0)); u /= np.linalg.norm(u); w = np.cross(d, u); R0 = .040 * r.uniform(.8, 1.2) * (1.15 if a else .8); k = len(V)
    V += [p0 - d * .05 + (u * math.cos(q) + w * math.sin(q)) * R0 for q in np.arange(6) * 1.0472] + [p0 + d * L * .68 + (u * math.cos(q) + w * math.sin(q)) * R0 * .85 for q in np.arange(6) * 1.0472] + [p0 + d * L]; F += [(k + j, k + (j + 1) % 6, k + 6 + (j + 1) % 6, k + 6 + j) for j in range(6)] + [(k + 6 + j, k + 6 + (j + 1) % 6, k + 12) for j in range(6)]
kr = benda('kristal', np.array(V), F, KRS, ['dada', 'panggul'], .1, halus=False)
print('segitiga', sum(len(p.vertices) - 2 for o in OBJ for p in o.data.polygons))
md = sys.argv[2] if len(sys.argv) > 2 else 'lihat'
if md == 'panggang': o = satukan(list(OBJ), 'hound'); rg = rangka(); uv(o); rampung('hound' + GY.upper(), o, 2048, rg)
else:
    if a: langit((.45, .55, .9), .55); cahaya('SUN', (-2, 3, 2.5), (1, .86, .66), 4.2, .08, (0, 0, 0))
    else: langit((.10, .16, .28), .35); cahaya('SUN', (2, 3, -2.0), (.6, .75, 1), 2.6, .05, (0, 0, 0)); cahaya('POINT', (-1.8, 1.4, 1.8), (1, .55, .22), 75, .15)
    cahaya('AREA', (1.8, 1.4, -1.6), (.5, .7, 1), 60, 1.2, (0, .8, 0)); pl = bpy.data.meshes.new('l'); pl.from_pydata([(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [], [(0, 1, 2, 3)]); o = bpy.data.objects.new('l', pl); S.collection.objects.link(o); pl.materials.append(B('l').warna(lin('#8a6a58' if a else '#3a3430')).m)
    for i, (p, l, f_) in enumerate([((-2.5, 1.1, 2.9), (0, .62, 0), 27), ((-.9, 1.15, 1.9), Kp + A(0, -.02, .08), 25)]): kamera(p, l, f_); potret(f'hound{GY.upper()}_{i}.jpg', 760, 640, 20, 'Standard', -.35 if a else 0)
