"""Tokoh: Bu Sari, Tuyul, Celeng. python3 tokoh.py [sari|tuyul|celeng|uji]"""
from dasar import *
import sys
import wajah as WJ
SKIN = mat('k1', '#a86a42', '#c68a5c', scale=9, rough=.5, bump=.03); KEB = WJ.kain('keb', (.46, .035, .10), (.62, .10, .19), (.85, .50, .18), 'brokat', 24); EMAS = mat('emas', '#c98a2a', '#e8b659', scale=60, rough=.4); BATIK = WJ.kain('bat', (.045, .020, .010), (.30, .155, .060), (.62, .42, .20), 'kawung', 44); HAIR = mat('ram', '#0d0908', '#2c201a', scale=9, kind='wave', rough=.4, bump=.15); RED = mat('ikat', '#d8342c', rough=.6); SEL = mat('sel', '#cf8d24', '#e2aa42', scale=90, kind='weave', bump=.1); BAK = mat('bak', '#6e4520', '#bb8748', scale=85, kind='weave', bump=.8); JAMU = mat('jamu', '#d06a08', emit=.16, rough=.15); KACA = mat('kaca', '#c98c10', emit=.12, rough=.15); SHOE = mat('sep', '#ece7da', rough=.5); EYE = mat('mt', '#f7f3ea', rough=.25); PUP = mat('pp', '#0a0706', rough=.12); LIP = mat('bb', '#7c2f2c', rough=.5); GAB = mat('gab', '#6b3a1c', rough=.7)
TSK = mat('tk', '#93b7a4', '#b9d3bf', scale=7, rough=.45, bump=.05); TCL = mat('tcl', '#d9d4c4', '#f2eee0', scale=14, bump=.15); GONI = mat('gon', '#8a6a3c', '#c8a468', scale=80, kind='weave', bump=.8); TEY = mat('tey', '#ffd84a', emit=2.2); BRIST = mat('br', '#3a2a1e', '#8a6648', scale=14, bump=1.0, rough=.75); SNT = mat('snt', '#7a5145', rough=.6); TUSK = mat('tus', '#e9dfc4', rough=.35); HOOF = mat('hf', '#15100d')
d2 = math.radians
from scipy.interpolate import CubicSpline
def kurva(K, periodik=True): # gerak mengalir tanpa berhenti di tiap pose
    x = [k[0] for k in K]; y = [k[1] for k in K]
    if periodik: c = CubicSpline(x + [x[0] + 1], y + [y[0]], bc_type='periodic'); return lambda p: float(c((p - x[0]) % 1 + x[0]))
    c = CubicSpline(x, y, bc_type='natural'); return lambda p: float(c(p))
# satu putaran lari (paha, lutut): 0 menapak, .17 tumpuan, .34 tolakan, .5 lipat, .68 ayun, .85 jangkau
TH = kurva([(0, 34), (.17, 3), (.34, -33), (.5, -8), (.68, 46), (.85, 58)]); KN = kurva([(0, 14), (.17, 34), (.34, 12), (.5, 98), (.68, 118), (.85, 52)]); FT = kurva([(0, 14), (.12, -2), (.34, -34), (.5, -20), (.8, 16)])
SHD = kurva([(0, -64), (.25, -16), (.5, 34), (.75, -6)]); ELB = kurva([(0, 74), (.25, 82), (.5, 98), (.75, 88)])
wave = lambda p, k=1, o=0: math.sin((p * k + o) * 6.28318)
def fk(o, a, l, y=0): return np.array([o[0] + math.sin(a) * l, o[1] + y, o[2] - math.cos(a) * l])
def tapak(pose): # titik terendah sol bila pinggul di 0
    lo = 9
    for th, kn, ft in (pose['L'], pose['R']): a = fk(fk(np.zeros(3), th, .33), th - kn, .31); lo = min(lo, a[2] + min(math.sin(ft) * .13, -math.sin(ft) * .03) - .075)
    return lo - .01
JK = {}
def sari(pose, jangkar=None):
    r = Rig(-.5); g = lambda k, d=0: pose.get(k, d); ln = g('lean'); hip = pose['hip'] if 'hip' in pose else -tapak(pose) + g('naik'); H = np.array([0, 0, hip]); u = np.array([math.sin(ln), 0, math.cos(ln)]); f = np.array([math.cos(ln), 0, -math.sin(ln)]); l2 = ln + g('bungkuk'); u2 = np.array([math.sin(l2), 0, math.cos(l2)]); f2 = np.array([math.cos(l2), 0, -math.sin(l2)]); C = H + u * .28; N = C + u2 * .16; Y = np.array([0, 1., 0])
    yp, ys = g('pinggul'), g('bahu'); Yp = Y * math.cos(yp) + f * math.sin(yp) + u * g('miring'); Ys = Y * math.cos(ys) + f2 * math.sin(ys) - u2 * g('miring') * .8 # panggul & bahu memutar berlawanan
    TL = []; legs, feet, arms, sl, tgn = [ell(H + u * .02, (.125, .135, .11))], [], [], [], []
    for sd, (th, kn, ft) in ((1, pose['L']), (-1, pose['R'])):
        h = H + Yp * sd * .07 + u * -.01; k = fk(h, th, .33); an = fk(k, th - kn, .31); toe = an + np.array([math.cos(ft) * .13, 0, math.sin(ft) * .13 - .03]); heel = an + np.array([-math.cos(ft) * .03, 0, -math.sin(ft) * .03 - .03])
        TL += [(h, k, .09, 0, sd * .3), (k, k + (an - k) * .62, .075, .33, sd * .3)]; legs += [cap(h, k, .1, .078), cap(k, k + (an - k) * .62, .078, .07)]; feet += [(heel, toe)]; arms.append(cap(k + (an - k) * .55, an, .045, .036))
    for sd, (sh, el) in ((1, pose['AL']), (-1, pose['AR'])):
        s0 = C + u2 * .12 + Ys * sd * .145; e = fk(s0, sh, .2, sd * g('buka', .03)); w = fk(e, sh + el, .19, -sd * .03); sl += [cap(C + u2 * .11 + Ys * sd * .08, s0, .07, .066), cap(s0, e, .064, .055), cap(e, e + (w - e) * .35, .055, .056)]; arms += [cap(e + (w - e) * .3, w, .038, .026)]; tgn.append(('L' if sd > 0 else 'R', w, e, g('kepal', .72)))
    ml = sdf(legs, .035); r(WJ.pasang(ml, WJ.uv_tulang(WJ.titik(ml), TL)), BATIK); mk = sdf([cap(H + u * .05, C, .13, .118), ell(H + u * .32 + f * .035, (.115, .135, .1)), cap(H - u * .05, H + u * .06, .155, .128), cap(C, N - u2 * .03, .1, .055)] + sl, .03); Pm = WJ.titik(mk) - H; r(WJ.pasang(mk, np.c_[Pm @ f, Pm @ Y, Pm @ u]), KEB)
    leh = [N - u2 * .012 + f2 * (.064 * math.cos(t) + .012) + Y * .068 * math.sin(t) + u2 * (.020 - .045 * max(0, math.cos(t)) ** 2) for t in np.linspace(0, 6.2832, 25)]; r(sdf([cap(a, b, .012) for a, b in zip(leh, leh[1:])], .008, .008), EMAS)
    na = g('nod', .1); hf = np.array([math.cos(na), 0, -math.sin(na)]) if g('kepala_lurus', 1) else f; hu = np.array([math.sin(na), 0, math.cos(na)]); hd = N + u2 * (.12 + g('kz')) + hu * .08 + hf * (.03 + g('kx')) + Y * g('ky'); ry = g('toleh'); Yh = Y * math.cos(ry) - hf * math.sin(ry); hf = hf * math.cos(ry) + Y * math.sin(ry); gl_ = g('gel'); Yh = Yh * math.cos(gl_) + np.cross(hf, Yh) * math.sin(gl_) # gel: kepala miring ke bahu
    KK = WJ.SK / .1335; dekat = HALUS[0] < .8; hu = np.cross(hf, Yh); hu /= np.linalg.norm(hu); MK = Matrix([[hf[0], Yh[0], hu[0], hd[0]], [hf[1], Yh[1], hu[1], hd[1]], [hf[2], Yh[2], hu[2], hd[2]], [0, 0, 0, 1]]) # wajah anatomis (wajah.py)
    al = g('alis'); E = dict(kedip=min(1, g('kedip')), buka=.65 * g('mulut'), senyum=.75 * g('senyum'), turun=max(0, -al) * .8, naik=max(0, al) * .7, sedih=max(0, al) * .4, lebar=.25 + .5 * max(0, al) + (.15 if al < 0 else 0)); E.update(pose.get('E', {})); E = {k: v for k, v in E.items() if (abs(v) > .02 if k in ('lx', 'lz') else v > .02) and not (k == 'lebar' and E.get('kedip', 0) > .3)}
    for me, m in WJ.kepala(E, 2 if dekat else 1, 60 if dekat else 34, g('lirik') * 8)[0]: r(me, m, MK)
    for me, m in WJ.rambut(1000 if dekat else 300, .0016 if dekat else .0030, g('konde'), 0): r(me, m, MK)
    bun = np.array(MK @ Vector(WJ.KONDE + np.array([0, 0, g('konde')]))); r(WJ.ikat(), RED, MK); simpul = np.array(MK @ Vector((-.118 * KK, 0, .050))); r(sdf([ell(simpul, (.022, .026, .020))], .01, .008), RED)
    kulit = lambda me: (WJ.beri(me), r(me, WJ.KULIT)); lh = np.array(MK @ Vector(WJ.LHR)); lt = np.array(MK @ Vector(WJ.LHR2)); kulit(sdf([cap(N - u2 * .06 + f2 * .01, lh, .052, .049), cap(lh, lt, .049, .044)] + ([ell(N - u2 * .040 + f2 * .014, (.066, .072, .048)), cap(N - u2 * .03 + f2 * .020, lh + f2 * .012, .054, .047)] if WJ.BARU else []), .02, .010)); kulit(sdf(arms, .02, .011))
    for s_, w, e, k_ in tgn:
        a_ = w - e; a_ /= np.linalg.norm(a_); s0 = f2 + u2 * .35; s0 = s0 - a_ * (s0 @ a_); s0 /= np.linalg.norm(s0); n_ = np.cross(a_, s0); c_ = w - a_ * .012; r(WJ.telapak(s_, k_, 1), WJ.KULIT, Matrix([[a_[0], s0[0], n_[0], c_[0]], [a_[1], s0[1], n_[1], c_[1]], [a_[2], s0[2], n_[2], c_[2]], [0, 0, 0, 1]]))
    for h_, t_ in feet: r(sdf([cap(h_, t_, .044, .036), ell((h_ + t_) / 2 + np.array([0, 0, .015]), (.06, .042, .035))], .02, .011), SHOE); r(sdf([cap(h_ + [0, 0, -.036], t_ + [0, 0, -.03], .02, .018)], .01, .01), RED)
    # bakul jamu: memantul terlambat terhadap badan
    ub = u2 * math.cos(g('goyang')) + f2 * math.sin(g('goyang')); B = C - u2 * .04 - f2 * .235 + u2 * g('pantul') - Ys * .0; q = Vector(ub).to_track_quat('Z', 'Y').to_matrix().to_4x4(); n = 18; pr = [(.085, 0), (.125, .06), (.14, .16), (.13, .165), (.11, .06)]; vv = [(math.cos(i / n * 6.2832) * R_, math.sin(i / n * 6.2832) * R_, z) for R_, z in pr for i in range(n)]; me = mesh('l', vv, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(4) for i in range(n)] + [tuple(range(n))[::-1]]); me.shade_smooth(); r(me, BAK, Matrix.Translation(Vector(B - ub * .06)) @ q)
    for x, y, h in ((-.05, .05, .0), (.05, .045, .015), (-.045, -.05, .01), (.05, -.05, 0)): b0 = B + f2 * x + Y * y + ub * (.02 + h + g('pantul') * .5); r(sdf([cap(b0, b0 + ub * .12, .035, .034), cap(b0 + ub * .13, b0 + ub * .19, .02, .014)], .02, .009), JAMU if y < 0 else KACA); r(sdf([cap(b0 + ub * .2, b0 + ub * .215, .017)], .01, .008), GAB)
    r(sdf([cap(N - u2 * .03 - f2 * .06 + Ys * .06, C + f * .1 - Y * .02, .024), cap(C + f * .1 - Y * .02, H + u * .1 - Y * .13 + f * .02, .024), cap(H + u * .1 - Y * .13 + f * .02, H + u * .16 - f * .2, .022)], .02, .01), SEL)
    bs = [simpul - hf * .015, H + u * .12 - f * .1 - Y * .15]
    if jangkar is not None: jangkar.append([layar(r.m @ Vector(b_), SB, 5) for b_ in bs]) # pita digambar hidup di game
    else:
        for k0, (b_, m, wd, L) in enumerate(((bs[0], RED, .026, .42), (bs[1], SEL, .05, .5))):
            P = []; g_ = pose['wind']
            for i in range(13): s_ = i / 12; w_ = math.sin(pose['ph'] * 12.566 - i * .62 + k0 * 1.7) * .05 * s_ ** .7; P.append(b_ + np.array([-L * s_ * g_, -.02 * s_ + w_ * .6, -L * s_ * (1 - g_) * .95 + w_ + .02 * s_]))
            r(strip(P, [wd * (1 - .35 * i / 12) for i in range(13)], (0, .5, .86)), m)
    l = light('POINT', r.m @ Vector(B + u2 * .1 - Y * .32), (1, .55, .18), .9, .08); r.__dict__.setdefault('L', []).append(l); hw = r.m @ Vector(hd); r.L += [light('POINT', hw + Vector((.62, -1.0, .26)), (1, .80, .60), 6.0, .16), light('POINT', hw + Vector((-.45, .62, .40)), (.62, .88, 1), 13., .10), light('POINT', hw + Vector((.75, .50, .05)), (1, .55, .22), 7., .10)] if dekat else [light('POINT', hw + Vector((.45, -1.1, .12)), (1, .86, .70), 5.5, .35)]; return r
SB = (-.9, .9, -.12, 1.68)
def kaki(p): return (d2(TH(p)), d2(KN(p)), d2(FT(p)))
def run(p):
    # melayang di antara tolakan (.34) dan tapak berikutnya (.5)
    q = (p % .5) / .5; ly = 0 if q < .66 else math.sin((q - .66) / .34 * math.pi) * .055
    return dict(ph=p, wind=.86, naik=ly, lean=d2(13 + 3 * wave(p, 2, .1)), bungkuk=d2(5 + 3 * wave(p, 2, .3)), nod=d2(5 + 3 * wave(p, 2, .45)), pinggul=d2(-13 * math.cos(p * 6.2832)), bahu=d2(20 * math.cos(p * 6.2832 - .2)), miring=.10 * math.cos(p * 6.2832 - .9), L=kaki(p), R=kaki(p + .5), AL=(d2(SHD(p)), d2(ELB(p))), AR=(d2(SHD(p + .5)), d2(ELB(p + .5))), pantul=.022 * wave(p, 2, -.32), goyang=d2(7 * wave(p, 2, -.2)), konde=.012 * wave(p, 2, -.35), mulut=.25 + .25 * wave(p), alis=-.6)
def diam(p):
    b = wave(p, 2); s = wave(p); kd = max(0, 1 - abs(p - .30) / .035) + max(0, 1 - abs(p - .82) / .035)
    return dict(ph=p, wind=.28, lean=d2(3 + 1.2 * b), bungkuk=d2(3 + 1.6 * b), nod=d2(2 - 2 * b), miring=.10 * s, pinggul=d2(3 * s), bahu=d2(-6 * s), toleh=d2(-16 * max(0, wave(p, 1, -.05)) ** .7), L=(d2(12 + 3 * s), d2(15 + 7 * s), 0), R=(d2(-9 + 3 * s), d2(9 - 6 * s), 0), AL=(d2(12 + 4 * b), d2(48 + 6 * b)), AR=(d2(-12 - 4 * b), d2(36 + 5 * b)), buka=.05, pantul=.006 * b, goyang=d2(1.5 * s), kedip=min(1, kd), senyum=.5)
def campur(K, n): # pose kunci → n gambar mulus
    nm = sorted({k for _, q in K for k in q}); xs = [t for t, _ in K]; out = []
    cur = {}
    for k in nm:
        v = [q.get(k, 0) for _, q in K]; arr = np.array(v, float); from scipy.interpolate import PchipInterpolator; cur[k] = (PchipInterpolator(xs, arr, axis=0), arr.ndim)
    for i in range(n): t = xs[0] + (xs[-1] - xs[0]) * i / (n - 1); out.append({k: (tuple(float(x) for x in c(t)) if nd > 1 else float(c(t))) for k, (c, nd) in cur.items()})
    return out
D = lambda **k: {a: (tuple(d2(x) for x in v) if isinstance(v, tuple) else d2(v) if a in ('lean', 'bungkuk', 'nod', 'pinggul', 'bahu', 'toleh', 'goyang') else v) for a, v in k.items()}
# lompat: tolakan → naik → puncak → turun → siap mendarat
TUKAR = lambda Q: [{**{k: v for k, v in q.items() if k not in ('L', 'R', 'AL', 'AR')}, 'L': q['R'], 'R': q['L'], 'AL': q['AR'], 'AR': q['AL'], 'pinggul': -q.get('pinggul', 0), 'bahu': -q.get('bahu', 0)} for q in Q] # lengan dekat kamera ke belakang supaya wajah terlihat
LOMPAT = TUKAR(campur([(0, D(ph=.0, wind=.6, hip=.70, lean=16, bungkuk=-2, nod=-12, pinggul=-14, bahu=20, L=(70, 86, 6), R=(-30, 8, -52), AL=(-66, 60), AR=(128, 38), mulut=.5, alis=.4, pantul=-.03)), (.25, D(ph=.2, wind=.8, hip=.66, lean=13, bungkuk=6, nod=2, pinggul=-10, bahu=14, L=(84, 104, 2), R=(-6, 62, -34), AL=(-58, 66), AR=(104, 52), mulut=.3, alis=-.2, pantul=-.02)), (.5, D(ph=.4, wind=.6, hip=.64, lean=9, bungkuk=10, nod=10, L=(74, 92, 8), R=(22, 82, -20), AL=(-78, 42), AR=(88, 40), buka=.08, mulut=.1, alis=-.4)), (.75, D(ph=.6, wind=.4, hip=.64, lean=5, bungkuk=8, nod=18, pinggul=6, bahu=-6, L=(48, 46, 14), R=(8, 54, -6), AL=(-116, 22), AR=(112, 24), buka=.12, mulut=.4, alis=.3, pantul=.03)), (1, D(ph=.8, wind=.3, hip=.66, lean=7, bungkuk=6, nod=20, pinggul=4, L=(30, 20, 14), R=(4, 28, 4), AL=(-128, 16), AR=(130, 14), buka=.13, mulut=.5, alis=.4, pantul=.045))], 14))
DARAT = campur([(0, D(ph=0, wind=.3, lean=16, bungkuk=12, nod=6, L=(58, 88, 0), R=(18, 74, 0), AL=(56, 40), AR=(-60, 34), buka=.12, pantul=-.05, alis=-.5, kedip=.3)), (.35, D(ph=.2, wind=.3, lean=24, bungkuk=16, nod=4, L=(72, 112, 0), R=(28, 98, 0), AL=(24, 52), AR=(-34, 44), buka=.1, pantul=-.02, kedip=.8, alis=-.6)), (1, D(ph=.6, wind=.3, lean=3, bungkuk=3, nod=2, L=(12, 15, 0), R=(-9, 9, 0), AL=(12, 48), AR=(-12, 36), buka=.05, senyum=.5))], 7)
REM = campur([(0, D(ph=0, wind=.5, lean=2, bungkuk=4, nod=4, pinggul=-10, bahu=14, L=(38, 20, 14), R=(-10, 40, -10), AL=(50, 60), AR=(-30, 70), alis=-.4, mulut=.3)), (.5, D(ph=.3, wind=.2, lean=-14, bungkuk=10, nod=8, pinggul=-14, bahu=20, L=(52, 22, 16), R=(16, 66, -6), AL=(78, 34), AR=(-64, 40), buka=.1, alis=-.6, mulut=.4, pantul=.03, goyang=12)), (1, D(ph=.6, wind=.2, lean=0, bungkuk=4, nod=4, L=(22, 24, 4), R=(-4, 26, 0), AL=(6, 50), AR=(6, 44), buka=.06, goyang=-5))], 6)
KILAT = campur([(0, D(ph=0, wind=.95, hip=.52, lean=40, bungkuk=12, nod=-6, L=(74, 60, -10), R=(-56, 18, -62), AL=(-84, 12), AR=(-70, 14), buka=.05, alis=-1, mulut=.2)), (.5, D(ph=.3, wind=.98, hip=.5, lean=50, bungkuk=10, nod=-4, L=(66, 46, -14), R=(-64, 10, -70), AL=(-96, 6), AR=(-84, 8), buka=.06, alis=-1)), (1, D(ph=.6, wind=.95, hip=.54, lean=34, bungkuk=10, nod=0, L=(70, 74, 0), R=(-44, 34, -50), AL=(-60, 30), AR=(-30, 40), buka=.05, alis=-1))], 5)
JATUH = TUKAR(campur([(0, D(ph=0, wind=.2, hip=.58, lean=-14, bungkuk=-6, nod=-14, L=(62, 30, 20), R=(36, 56, 10), AL=(70, 40), AR=(110, 20), buka=.14, mulut=1, alis=1, pantul=.05)), (.5, D(ph=.3, wind=.2, hip=.54, lean=-30, bungkuk=4, nod=8, L=(82, 40, 24), R=(56, 74, 12), AL=(96, 20), AR=(134, 6), buka=.18, mulut=.9, alis=1, kedip=1, pantul=.06, goyang=-14)), (1, D(ph=.6, wind=.2, hip=.52, lean=-20, bungkuk=10, nod=12, L=(70, 60, 10), R=(40, 84, 0), AL=(60, 44), AR=(90, 40), buka=.12, mulut=.6, alis=.8, kedip=.5))], 5))
def menang(p): b = max(0, wave(p)); s = wave(p, 2); return D(ph=p, wind=.3, lean=-4 + 5 * s, bungkuk=-3 * s, nod=-6 - 6 * b, pinggul=8 * wave(p), bahu=-10 * wave(p), L=(14 + 46 * b, 20 + 62 * b, -24 * b), R=(-6 - 12 * b, 12 + 48 * b, -34 * b), AL=(158 + 14 * s, 18), AR=(208 - 12 * s, -14), buka=.08, mulut=.7, senyum=1, alis=.8, naik=.16 * b, pantul=.03 * wave(p, 1, -.12), goyang=6 * wave(p, 1, -.1))
HIAS = [] # tambahan untuk Buto dan Raja Tuyul
KARUNG = [True]
def tuyul(p, mode='lari', tengok=0, angkat=0):
    lm = mode == 'lempar'; kl = min(1, max(0, (p - .5) / .28)); kl = kl * kl * (3 - 2 * kl); pg, bd, tb = mode == 'panggil', mode == 'bidik', mode == 'tembak'; kt = bd or tb; tarik = p if bd else max(0, 1 - p * 5) if tb else 0
    ej, tk, lp = mode == 'ejek', mode in ('takut', 'marah'), mode == 'lompat'; mr = mode == 'marah'; r = Rig(-1.0 if ej or tk else -.75 if pg or lm else -.45); run_ = mode == 'lari'; gerak = run_ or lp; Y = np.array([0, 1., 0]); s1_, s2_ = wave(p), wave(p, 2)
    ln = d2(17 + 4 * wave(p, 2, .1)) if run_ else d2(24 - 34 * p) if lp else d2(-4 + 5 * s2_) if ej else d2(-3 + 4 * s2_) if pg else d2(6 - 12 * tarik) if kt else d2(-15 + 40 * kl) if lm else d2(9 + 2 * wave(p, 5)); u = np.array([math.sin(ln), 0, math.cos(ln)]); f = np.array([math.cos(ln), 0, -math.sin(ln)])
    q = (p % .5) / .5; ly = 0 if q < .66 else math.sin((q - .66) / .34 * math.pi); gy = .045 * s1_ if ej else 0
    H = np.array([0, gy, .255 + .035 * ly + .012 * wave(p, 2, -.2) if run_ else .30 if lp else .25 + .055 * abs(s1_) if ej else .25 + .05 * abs(s1_) if pg else .225 + .008 * wave(p, 7)]); legs = []; feet = []
    if ej: u = u + np.array([0, -.16 * s1_, 0]); u /= np.linalg.norm(u)
    for sd, o in ((1, 0), (-1, .5)):
        if run_: th, kn, ft = d2(TH(p + o) * 1.05), d2(KN(p + o) * .85), d2(FT(p + o))
        elif lp: th = d2(62 - 26 * p if sd > 0 else -44 + 52 * p); kn = d2(96 - 70 * p if sd > 0 else 40 + 10 * p); ft = d2(-30 + 40 * p)
        elif ej: up = max(0, sd * s1_); th, kn, ft = d2(12 + 48 * up), d2(16 + 62 * up), d2(-18 * up)
        else: th, kn, ft = d2(26 + sd * 4), d2(48 + 4 * wave(p, 7)), 0
        h = H + Y * sd * .06; k = fk(h, th, .125, sd * (.03 if ej else -.02 if tk else 0)); an = fk(k, th - kn, .12, 0 if not tk else sd * .02); legs += [cap(h, k, .056, .048), cap(k, an, .046, .034)]; legs.append(cap(an, an + np.array([math.cos(ft) * .075, 0, math.sin(ft) * .075 - .012]), .032, .027))
    T = H + u * .19; lag = .02 * wave(p, 2, -.3) if run_ else .012 * s2_ if ej else 0; hd = T + u * (.27 + lag) + f * .03; hf = f if gerak else np.array([1., 0, .1]); hu = np.cross(Y, hf) * -1; hu = hu if hu[2] > 0 else -hu
    if pg: hd = hd + Y * .03 * s1_
    if ej: hd = hd + Y * -.05 * s1_
    if tk: hd = hd + (u * .008 * wave(p, 2) if mr else np.array([.0, .012 * wave(p, 6), 0]) - u * .03)
    if run_: hd = hd - f * .015
    arms = []
    A = ((SHD(p), ELB(p)), None) if run_ else ((-70 + 190 * p, 50 - 20 * p), None) if lp else ((152 + 24 * s2_, 30 + 22 * wave(p, 2, .15)), None) if ej else ((60 + 4 * wave(p, 2), 96) if mr else (30, 60) if pg else (164 - 104 * kl, 14) if lm else (72, 10) if kt else (120 + 6 * wave(p, 6), 70), None)
    s0 = T + Y * .1 + u * .03; e = fk(s0, d2(A[0][0]), .11); w = fk(e, d2(A[0][0] + A[0][1]), .1); arms += [cap(s0, e, .036, .031), cap(e, w, .03, .026), ell(w, (.036, .03, .036))]
    s1 = T - Y * .1 + u * .03; e1 = s1 + f * -.02 - Y * .03 - u * .07; w1 = T - f * .1 + u * .1 - Y * .07
    if pg: e1 = s1 - Y * .10 + u * .05 + f * .02; w1 = e1 - Y * .05 + u * .10 + f * (.05 + .07 * wave(p, 2))
    if lm: e1 = fk(s1, d2(A[0][0]), .11); w1 = fk(e1, d2(A[0][0] + A[0][1]), .1)
    if kt: w1 = w * (.72 - .62 * tarik) + (hd - hf * .02 - Y * .21 - hu * .12) * (.28 + .62 * tarik); e1 = (s1 + w1) / 2 - Y * (.05 + .05 * tarik) - u * .05
    arms += [cap(s1, e1, .036, .031), cap(e1, w1, .03, .026), ell(w1, (.036, .03, .036))]
    if tengok or angkat: hf0 = hf; hf = hf0 * math.cos(tengok) + Y * math.sin(tengok); Y = Y * math.cos(tengok) - hf0 * math.sin(tengok); hf, hu = hf * math.cos(angkat) + hu * math.sin(angkat), hu * math.cos(angkat) - hf * math.sin(angkat) # kepala menoleh, badan tetap
    r(sdf([cap(H, T, .092, .082), ell(H + f * .035 + u * .05, (.09, .095, .085)), cap(T, T + u * .1, .045, .045), ell(hd, (.195, .185, .185)), ell(hd + hf * .06 - hu * .09, (.13, .13, .09)), cap(hd + hf * .185 - hu * .02, hd + hf * .215 - hu * .035, .02, .026)] + [cap(hd + Y * s_ * .16, hd + Y * s_ * .3 + hu * .07 - hf * .04, .058, .012) for s_ in (-1, 1)] + legs + arms, .022, .011), TSK)
    r(sdf([cap(H - u * .03, H + u * .045, .108, .102)], .02, .01), TCL)
    for s_ in (-1, 1): e = hd + hf * .158 + Y * s_ * .078 + hu * .02; ez = .058 if tk and not mr else .034 if ej and s2_ > .2 else .052; r(sdf([ell(e, (.032, .046, ez))], .01, .006), TEY); r(sdf([ell(e + hf * .026 + hu * -.004, (.012, .011, .013) if tk and not mr else (.012, .018, ez * .52))], .01, .004), PUP); da, db = (.082, .05) if tk and not mr or not KARUNG[0] and not kt else (.038, .078); r(sdf([cap(e + hf * .02 + hu * (da if not tk else .092) - Y * s_ * .045, e + hf * .008 + hu * (db if not tk else .066) + Y * s_ * .045, .011)], .01, .005), HAIR)
    mo = hd + hf * .172 - hu * .1
    if pg: r(sdf([ell(mo, (.03, .06, .034 + .012 * s2_))], .01, .005), LIP)
    if tk and not mr or lp or lm: r(sdf([ell(mo, (.03, .055, .042 if tk and not mr else .026))], .01, .005), LIP)
    if ej: r(sdf([cap(mo + hf * .01, mo + hf * .06 - hu * (.05 + .02 * s2_), .024, .02)], .01, .005), RED)
    mt = [hd + hf * (.183 - .05 * abs(t) ** 2) + Y * t * .085 + hu * (-.088 + .03 * t * t) for t in np.linspace(-1, 1, 9)]; r(sdf([cap(a, b, .011) for a, b in zip(mt, mt[1:])], .008, .005), LIP); tt = hd + hf * .19 - hu * .083 + Y * .025; r(sdf([cap(tt, tt - hu * .016, .011)], .01, .004), EYE); r(sdf([cap(hd + hu * .17, hd + hu * .27 - hf * .05, .014, .005)], .01, .006), HAIR)
    if kt: # ketapel kayu bercabang, karet, dan batu
        w = w + hf * .02; g0 = w - hu * .05; g1 = w + hu * .10; KA = mat('ktp', '#4a2a14', '#8a5a30', scale=9, kind='wood', bump=.4); tp = [g1 + Y * s_ * .13 + hu * .13 + hf * .02 for s_ in (-1, 1)]; r(sdf([cap(g0 - hu * .06, g1, .027), cap(g1, tp[0], .025, .021), cap(g1, tp[1], .025, .021)], .012, .007), KA); r(sdf([cap(q, w1 + hu * .01, .012) for q in tp], .003, .006), RED)
        if bd: r(sdf([ell(w1 + hf * .03 + hu * .01, (.048, .048, .048))], .01, .009), mat('btk', '#5a5752', '#a8a29a', scale=12, bump=.4))
    if lm and p < .66: c_ = (w + w1) / 2 + (w - s0) / np.linalg.norm(w - s0) * .17; r(sdf([ell(c_, (.22, .20, .17)), cap(c_ + u * .12, c_ + u * .24 + f * .04, .05, .08)], .06, .012), GONI); r(sdf([cap(c_ + u * .165 - Y * .03, c_ + u * .165 + Y * .03, .055)], .02, .01), RED)
    if not KARUNG[0]: r.L = []; HIAS and HIAS[-1](r, hd, hf, hu, Y, p); return r
    sk = T - f * .19 + u * (.02 + .028 * wave(p, 2, -.3) if not lp else .05 - .07 * p); r(sdf([ell(sk, (.17, .16, .19)), ell(sk - u * .07 - f * .02, (.18, .17, .14)), cap(sk + u * .17, sk + u * .25 + f * .04, .035, .06)], .05, .012), GONI); r(sdf([cap(sk + u * .185 - Y * .03, sk + u * .185 + Y * .03, .042)], .02, .009), RED); r.L = []; HIAS and HIAS[-1](r, hd, hf, hu, Y, p); return r
TB = (-.6, .6, -.08, 1.12)
def celeng(p):
    r = Rig(-.38); b = math.sin(p * 6.2832); Y = np.array([0, 1., 0]); z = .5 + .035 * b; pit = .09 * math.sin(p * 6.2832 + .9); X = lambda x, dz=0, y=0: np.array([x * math.cos(pit), y, z + x * math.sin(pit) + dz]); P = [ell(X(-.18), (.34, .23, .25)), ell(X(.2, .05), (.3, .235, .28)), ell(X(.52, .0), (.2, .16, .18)), cap(X(.6, -.02), X(.84, -.09), .11, .065)] + [cap(X(.46, .13, s_ * .1), X(.42, .28, s_ * .15), .045, .012) for s_ in (-1, 1)] + [cap(X(-.5, .08), X(-.68, .16 + .05 * b), .02, .012)]
    lg = []; hf_ = []
    for x, o, sd in ((.28, 0, 1), (.24, .12, -1), (-.32, .5, 1), (-.36, .62, -1)):
        a = d2(46 * math.sin((p + o) * 6.2832)); kn = d2(max(0, 60 * math.sin((p + o) * 6.2832 + 1.2))); h = X(x, -.12, sd * .12); k = fk(h, a, .2); an = fk(k, a - kn, .17); lg += [cap(h, k, .085, .05), cap(k, an, .046, .034)]; hf_.append(cap(an, an + [.02, 0, -.035], .038, .042))
    r(sdf(P + lg, .05, .016), BRIST); r(sdf(hf_, .005, .012), HOOF); r(sdf([cap(X(.84, -.09), X(.87, -.1), .062, .06)], .01, .01), SNT); r(sdf([c_ for s_ in (-1, 1) for c_ in (cap(X(.74, -.15, s_ * .06), X(.82, -.1, s_ * .1), .022, .018), cap(X(.82, -.1, s_ * .1), X(.83, .0, s_ * .11), .018, .005))], .01, .008), TUSK)
    for s_ in (-1, 1): r(sdf([ell(X(.6, .07, s_ * .125), (.022, .018, .024))], .01, .005), TEY)
    vv, ff = [], []
    for i in range(170): x = U(-.45, .5); q = X(x, .24 - .25 * (x - .05) ** 2, U(-.05, .05)); k = len(vv); vv += [q + [-.012, 0, 0], q + [.012, 0, 0], q + [-.07, U(-.03, .03), U(.05, .13)]]; ff.append((k, k + 1, k + 2))
    r(mesh('surai', vv, ff), HAIR); r.L = []; return r
sun(-50, -30, (.62, .88, 1), 11); area((-3.2, -4.6, 2.6), (0, 0, .6), (1, .72, .46), 70, 1.8); area((3, -5, .2), (0, 0, .5), (.3, .55, .8), 26, 3) # bulan dari belakang, lentera hangat, pantulan kabut
SETS = {'sari': [('lari', [run(i / 20) for i in range(20)]), ('diam', [diam(i / 24) for i in range(24)]), ('lompat', LOMPAT), ('darat', DARAT), ('rem', REM), ('kilat', KILAT), ('jatuh', JATUH), ('menang', [menang(i / 14) for i in range(14)])]}
if __name__ == '__main__':
    q = sys.argv[1]; spp = int(os.environ.get('SPP', 40))
    def go(nm, r, box, ppu=170): t = shoot(nm, *box, ppu, spp, 5); [bpy.data.objects.remove(l) for l in getattr(r, 'L', [])]; r.clear(); return t
    if q == 'uji':
        HALUS[0] = 1.3
        for i, ps in enumerate([run(j / 8) for j in range(8)] + LOMPAT[::3] + [diam(.1), DARAT[2], REM[3], KILAT[2], JATUH[2], menang(.2)]): t = go(f'uji/s{i:02d}', sari(ps), SB, 130)
        [go(f'uji/t{i}', tuyul(v, m), TB, 200) for i, (v, m) in enumerate([(0, 'lari'), (.17, 'lari'), (.34, 'lari'), (.44, 'lari'), (0, 'lompat'), (.5, 'lompat'), (1, 'lompat'), (0, 'ejek'), (.25, 'ejek'), (.75, 'ejek'), (.1, 'takut'), (.4, 'takut')])]; t = go('uji/c0', celeng(.1), (-1, 1.1, -.1, 1.1), 260); print('dtk/gambar', t)
    if q == 'sari':
        import json; pilih = sys.argv[2:]; JF = f'{OUT}/sari/jangkar.json'; J = json.load(open(JF)) if pilih and os.path.exists(JF) else {}
        for nm, L in SETS['sari']:
            if pilih and nm not in pilih: continue
            J[nm] = []; [go(f'sari/{nm}{i:02d}', sari(p, J[nm]), SB) for i, p in enumerate(L)]; print(nm, len(L), flush=True)
        json.dump(J, open(JF, 'w'))
    if q == 'tuyul': [go(f'tuyul/{m}{i:02d}', tuyul(i / (n - (m == 'lompat')), m), TB) for m, n in (('lari', 18), ('lompat', 8), ('ejek', 20), ('takut', 10)) for i in range(n)]
    if q == 'celeng': [go(f'celeng/lari{i:02d}', celeng(i / 16), (-1, 1.1, -.1, 1.1)) for i in range(16)]
