"""Level 13: Raja Kelelawar menunggang Naga Awan, dan Naga Wayang yang dirawat di sarang. python3 kalong.py contoh | gerak [nama ...] | sarang | tebing · keluaran /home/claude/kt/naga/"""
import sys, os; KN_ = sys.argv[1]; AR2 = sys.argv[2:]; sys.argv = ['x', 'impor']
import cakil as CK
from cakil import *
BLG = mat('klb', '#5a2c14', '#b8683a', scale=34, kind='wave', rough=.75, bump=.45); BLT = mat('klt', '#d89a5a', '#f6cf94', scale=34, kind='wave', rough=.75, bump=.4); SLP = mat('kls', '#2a1040', '#6a3490', scale=2.6, rough=.5, bump=.18); TLJ = mat('klj', '#3a1a30', '#6a3858', scale=8, rough=.5, bump=.1); TLG_ = mat('klg', '#7a3a3a', '#d88a80', scale=5, rough=.5); JBH = mat('kljb', '#5a0f2a', '#b02a50', scale=5, rough=.45, bump=.06); BLP = mat('klp', '#d8d8e8', '#ffffff', scale=26, kind='wave', rough=.7, bump=.4); IRK = mat('klir', '#e0a010', '#ffe860', scale=14, rough=.15, emit=.5)
def raja_kalong(r, at, lean=.10, sy=.5, maju=0., nod=0., toleh=.30, rahang=.3, lebar=0., sk=1.5, kaki=0., kk_=0.):
    """sy = sayap: 0 turun, 1 terangkat tinggi; maju = tangan ke depan"""
    at = n(at, float); B = lambda x, y, z: at + sk * n([x * math.cos(lean) + z * math.sin(lean), y, -x * math.sin(lean) + z * math.cos(lean)]); O = lambda v: at + sk * n(v)
    for s_ in (-1, 1): a = B(.04, s_ * .15, .08); k_ = O((.44, s_ * .40, .10 + .3 * kaki)); f = O((.36 + .3 * kaki, s_ * .46, -.26 + .5 * kaki)); r(sdf([cap(a, k_, .17, .11), cap(k_, f, .09, .07)], .03, .014), BLG); r(sdf([cap(f, f + n([.17, s_ * (.02 + .07 * g), -.06]), .05, .022) for g in (-1, 0, 1)], .01, .011), TLJ)
    r(sdf([ell(B(0, 0, .30), (.30, .31, .36)), ell(B(.02, 0, .66), (.25, .29, .24))], .08, .016), BLG); r(sdf([ell(B(.15, 0, .34), (.20, .23, .30))], .06, .016), BLT)
    r(sdf([ell(B(.02 + .27 * math.cos(t), .30 * math.sin(t), .80 + .02 * math.sin(3 * t)), (.11, .11, .10)) for t in np.linspace(0, 6.2832, 13)[:-1]], .05, .015), BLP); r(sdf([ell(B(.30, 0, .66), (.06, .09, .09))], .01, .011), EM); r(sdf([ell(B(.345, 0, .66), (.035, .05, .055))], .005, .010), HIJ)
    # jubah pendek di punggung
    V, F = [], []; m = 12
    for i in range(m + 1):
        for j in range(m + 1): u, v_ = i / m - .5, j / m; V.append(tuple(B(-.16 - .34 * v_ - .05 * math.cos(u * 9), u * (.50 + .55 * v_), .84 - .95 * v_)))
    F = [(i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j) for i in range(m) for j in range(m)]; me = mesh('jb', V, F); me.shade_smooth(); r(me, JBH)
    for s_ in (-1, 1): # lengan bersayap
        a = B(.0, s_ * .26, .70); W_ = lambda x, y, z: a + sk * n([x - (.42 * min(1, max(0, y - .3) / .6) if s_ > 0 else 0), s_ * y * (1.12 if s_ > 0 else 1), z]); e = W_(-.10 + .35 * maju, .40, -.16 + .62 * sy); w = W_(.06 + .62 * maju, .62, -.10 + 1.20 * sy); h1 = 1.55 * sy - .25; tp = [W_(-.20 + .55 * maju, 1.30, h1 + .30), W_(-.62 + .25 * maju, 1.34, h1 - .22), W_(-.80, .98, h1 * .6 - .48), W_(-.46, .16, -.52)]
        r(sdf([cap(a, e, .095, .070), cap(e, w, .070, .055)] + [cap(w, t, .036, .014) for t in tp[:3]], .03, .013), TLJ); r(sdf([cap(w, w + sk * n([.11, 0, .09]), .034, .010), cap(w, w + sk * n([.13, s_ * .05, .01]), .030, .010)], .01, .010), TLJ); V, F = [], []
        for p0, p1 in zip(tp, tp[1:]):
            k = len(V)
            for i in range(m + 1):
                for j in range(m + 1): u, v_ = i / m, j / m; ed = p0 * (1 - u) + p1 * u; ed = ed + (w - ed) * .24 * math.sin(math.pi * u); V.append(tuple(w * (1 - v_) + ed * v_ + n([-.07 * math.sin(math.pi * u) * math.sin(math.pi * v_), 0, 0])))
            F += [(k + i * (m + 1) + j, k + i * (m + 1) + j + 1, k + (i + 1) * (m + 1) + j + 1, k + (i + 1) * (m + 1) + j) for i in range(m) for j in range(m)]
        k = len(V); V += [tuple((a * (1 - v_) + tp[3] * v_) * (1 - u) + (w * (1 - v_) + tp[3] * v_) * u) for u in np.linspace(0, 1, m + 1) for v_ in np.linspace(0, 1, m + 1)]; F += [(k + i * (m + 1) + j, k + i * (m + 1) + j + 1, k + (i + 1) * (m + 1) + j + 1, k + (i + 1) * (m + 1) + j) for i in range(m) for j in range(m)]; me = mesh('sy', V, F); me.shade_smooth(); r(me, SLP)
    c = B(.10, 0, 1.10); ct, st = math.cos(toleh), math.sin(toleh); cn, sn = math.cos(nod), math.sin(nod)
    def q(x, y, z): x, z = x * cn + z * sn, -x * sn + z * cn; return c + sk * 1.24 * n([x * ct + y * st, -x * st + y * ct, z + .05])
    EL = lambda c_, r_: ell(c_, tuple(x_ * 1.38 for x_ in r_)); CP = lambda a_, b_, r1, r2=None: cap(a_, b_, r1 * 1.38, (r2 if r2 is not None else r1) * 1.38)
    J = rahang; r(sdf([EL(q(0, 0, .04), (.30, .30, .28)), EL(q(.24, 0, -.05), (.20, .16, .13)), CP(q(.30, 0, -.04), q(.46, 0, -.02), .115, .085)] + [EL(q(.08, s_ * .19, -.06), (.15, .12, .12)) for s_ in (-1, 1)], .07, .014), BLG); r(sdf([EL(q(.33, s_ * .06, -.075), (.13, .085, .07)) for s_ in (-1, 1)] + [EL(q(.02, 0, -.16), (.20, .20, .12))], .04, .013), BLT); r(sdf([EL(q(.535, 0, .03), (.055, .075, .05))], .02, .010), MH)
    r(sdf([EL(q(.24, 0, -.17 - .05 * J), (.18, .11, .04 + .08 * J))], .02, .011), MUL); r(sdf([CP(q(.06, 0, -.18), q(.38, 0, -.20 - .15 * J), .085, .060)], .04, .012), BLT); r(sdf([CP(q(.16, 0, -.15 - .09 * J), q(.36, 0, -.15 - .14 * J), .05, .035)], .02, .010), LID)
    for s_ in (-1, 1):
        r(sdf([CP(q(.40, s_ * .07, -.11), q(.41, s_ * .075, -.205), .030, .009)], .005, .009), GIG); e = (.19, s_ * .145, .12); d = nm(n([.92, s_ * .14, 0])); r(sdf([EL(q(*e), (.115, .112, .118 + .03 * lebar))], .01, .011), IRK); r(sdf([EL(q(*(n(e) + d * .075)), (.056 - .02 * lebar, .05 - .02 * lebar, .072 - .03 * lebar))], .005, .008), MH); r(sdf([EL(q(*(n(e) + d * .125 + n([0, -.03, .045]))), (.021,) * 3)], .003, .005), KIL)
        r(sdf([CP(q(.27, s_ * .03, .225 + .08 * lebar), q(.20, s_ * .25, .285 + .07 * lebar), .040, .022)], .02, .011), TLJ)
        b0, b1 = q(-.04, s_ * .17, .24), q(-.10, s_ * .36, .68); r(sdf([CP(b0, b1, .135, .025), CP(b0 + (b1 - b0) * .35 + sk * n([0, s_ * .05, 0]), b1, .10, .02)], .04, .013), BLG); r(sdf([CP(b0 + sk * n([.085, 0, .03]), b0 + (b1 - b0) * .80 + sk * n([.03, 0, 0]), .075, .018)], .02, .012), TLG_)
    mk = 30; pr = [(.155, .30), (.165, .36), (.165, .40)]; vv = [tuple(q(-.04 + R_ * math.cos(i / mk * 6.2832), R_ * math.sin(i / mk * 6.2832), z)) for R_, z in pr for i in range(mk)]; me = mesh('mkr', vv, [(j * mk + i, j * mk + (i + 1) % mk, (j + 1) * mk + (i + 1) % mk, (j + 1) * mk + i) for j in range(2) for i in range(mk)]); me.shade_smooth(); r(me, EM); r(sdf([CP(q(-.04 + .165 * math.cos(t), .165 * math.sin(t), .385), q(-.04 + .185 * math.cos(t), .185 * math.sin(t), .56), .050, .014) for t in np.linspace(0, 6.2832, 7)[:-1]], .01, .010), EM); r(sdf([EL(q(.125, 0, .35), (.025, .035, .038))], .003, .008), MER); r(sdf([EL(q(-.04, 0, .33), (.145, .145, .05))], .01, .011), JBH)
def awan_bara(p, kal=True, **k): # Naga Awan terbang dengan Kalung Bara
    simp = {}; G_badan = G.badan
    def badan_(*a, **q): simp['b'] = G_badan(*a, **q); return simp['b']
    G.badan = badan_; r, at = G.nagaB(p, True, **k); G.badan = G_badan; b = simp['b']
    if kal: kalung_bara(r, b[0], b[2], b[1], b[3])
    return r, kursi(b[0], b[2], b[3], -.55)
BOX_R = (-4.6, 4.3, -1.0, 5.9)
GERAK2 = dict(
    terbang=(12, lambda p: dict(sy=.45 + .18 * w(p), lean=.08 + .05 * w(p, 2), nod=.04 * w(p, 2), rahang=.35 + .45 * max(0, w(p, 2)))),
    isi=(12, lambda p: dict(sy=1.0 + .05 * w(p, 3), maju=.12, lean=-.06 + .03 * w(p, 2), nod=-.28, rahang=.75 + .25 * w(p, 3), lebar=.4)),
    lempar=(5, lambda u: dict(sy=1.05 - .85 * u, maju=.15 + .95 * u, lean=-.10 + .50 * u, nod=-.25 + .30 * u, rahang=1.)),
    kena=(6, lambda p: dict(sy=.75 + .25 * w(p), maju=-.2, lean=-.42, nod=-.30, rahang=1., lebar=1., kaki=.5)))
K_SAKIT = lambda p, hz=.60, hx=2.25: [(-3.15, 0, 1.15 + .05 * w(p)), (-2.85, 0, .62), (-2.1, 0, .46), (-1.25, 0, .72 + .03 * w(p)), (-.35, 0, .92 + .06 * w(p)), (.50, 0, .66 + .04 * w(p)), (1.15, 0, .50 + (hz - .6) * .15), (1.75, 0, .52 + (hz - .6) * .5), (hx, 0, hz + .02 * w(p))]
def sarang(p, hz=.60, hx=2.25, buka=.05, perban=True, lirik=(0, -.2), naik=0., kantuk=0.):
    simp = {}; G_b, G_l, G_k = G.badan, G.lintas, G.kepalaA
    def badan_(*a, **q): simp['b'] = G_b(*a, **q); return simp['b']
    G.badan = badan_; G.lintas = lambda *a: K_SAKIT(p, hz, hx); G.kepalaA = lambda r, c, n_=0., **k: G_k(r, c + n([.10, 0, -.06]), naik, **k); r, _ = G.nagaA(p, True, buka=buka, lirik=lirik); G.badan, G.lintas, G.kepalaA = G_b, G_l, G_k; P, TG, UP, RD = simp['b']
    if kantuk:
        q = bingkai(P[-1] + n([.24, 0, .30]), naik, 1.22); [r(sdf([ell(q(.405, s_ * .272, .40 + .215 * (1 - kantuk) + .03), (.222, .205, .205))], .01, .012), KA) for s_ in (-1, 1)]
    if perban:
        for t_ in (.50, .535, .57): i = int(t_ * len(P)); c, R_ = P[i], RD[i]; Q = [c + (UP[i] * math.cos(a) + Y * math.sin(a)) * R_ * 1.10 + TG[i] * .05 * math.sin(a * 2 + t_ * 40) for a in np.linspace(0, 6.2832, 25)]; r(sdf([cap(a, b_, .075) for a, b_ in zip(Q, Q[1:])], .02, .016), PRB)
    rg = random.Random(4); J_ = [] # sarang jerami
    for i in range(150): a = rg.uniform(0, 6.2832); R1, R2 = 3.15 + rg.uniform(-.25, .25), 1.35 + rg.uniform(-.2, .2); c = n([-.35 + R1 * math.cos(a), R2 * math.sin(a), .22 + rg.uniform(-.16, .20) + .10 * abs(math.cos(a))]); d = nm(n([-R1 * math.sin(a), R2 * math.cos(a), rg.uniform(-.35, .35)])); L_ = rg.uniform(.30, .62); J_.append(cap(c - d * L_, c + d * L_, .050, .030))
    for k in range(0, 150, 50): r(sdf(J_[k:k + 50], .03, .020), JRM)
    return r
PRB = mat('klprb', '#d8d0c0', '#fffdf4', scale=18, kind='wave', rough=.8, bump=.2); JRM = mat('kljr', '#9a6a20', '#f0c860', scale=9, kind='wave', rough=.7, bump=.25)
BOX_S = (-4.1, 4.0, -.35, 3.6)
if KN_ == 'contoh':
    HALUS[0] = float(os.environ.get('HL', 1.3)); cahaya()
    for a in AR2 or list(GERAK2) + ['sarang']:
        if a == 'sarang': r = sarang(.2, kantuk=.42); shoot('naga/kl_sarang', *BOX_S, PPU, SPP, 6)
        else: m, f = GERAK2[a]; r, at = awan_bara(.3, buka=.3); raja_kalong(r, at + n([0, 0, .08]), **f(.6)); shoot(f'naga/kl_{a}', *BOX_R, PPU, SPP, 6)
        bersih(r); print(a, flush=True)
if KN_ == 'gerak':
    HALUS[0] = float(os.environ.get('HL', 1)); cahaya()
    for a in AR2 or list(GERAK2) + ['bebas']:
        if a == 'bebas':
            for i in range(12): r, at = awan_bara(i / 12, False, buka=.28 + .1 * w(i / 12), lirik=(0, .1)); shoot(f'naga/kl_bebas{i:02d}', *BOX_R, PPU, SPP, 6); bersih(r)
        else:
            m, f = GERAK2[a]; sekali = a == 'lempar'
            for i in range(m): p = i / m; r, at = awan_bara(.25 + .25 * p if sekali else p, buka=.55 if a == 'kena' else .22 + .10 * w(p)); raja_kalong(r, at + n([0, 0, .08]), **f(i / (m - 1) if sekali else p)); shoot(f'naga/kl_{a}{i:02d}', *BOX_R, PPU, SPP, 6); bersih(r)
        print('gerak', a, flush=True)
if KN_ == 'sarang':
    HALUS[0] = float(os.environ.get('HL', 1)); cahaya()
    for nm_, m, f in (('sakit', 8, lambda p: dict(kantuk=.42 + .06 * w(p))), ('kaget', 4, lambda p: dict(hz=1.25 + .08 * w(p), hx=2.05, buka=.9, lirik=(0, .25), naik=.15)), ('sembuh', 8, lambda p: dict(hz=1.75 + .06 * w(p), hx=1.95, buka=.35, perban=False, lirik=(0, .1)))):
        for i in range(m): r = sarang(i / m, **f(i / m)); shoot(f'naga/kl_{nm_}{i}', *BOX_S, PPU, SPP, 6); bersih(r)
        print('sarang', nm_, flush=True)
if KN_ == 'tebing': # birai batu, memanjang keluar layar ke kiri dan ke bawah
    HALUS[0] = float(os.environ.get('HL', 1)); cahaya(); r = Rig(0); r.L = []; rg = random.Random(11); BT = mat('kltb', '#1c1a22', '#6a6470', scale=1.1, rough=.92, bump=.9); LMT = mat('klmt', '#1c3a1a', '#5a8a3a', scale=5, rough=.95, bump=.5)
    from mathutils import noise as NS
    def retak(me, am, sc=1., atas=True): # permukaan batu: bongkah-bongkah bersudut dan gerigi halus
        V_ = n([v.co[:] for v in me.vertices]); N_ = n([v.normal[:] for v in me.vertices]); h = []
        for v in V_: d, _ = NS.voronoi(Vector((v[0] * .55 * sc, v[1] * .55 * sc, v[2] * .95 * sc))); f = NS.fractal(Vector(v * 2.3 * sc), .9, 2.1, 4); h.append(am * (1.25 * min(.55, d[1] - d[0]) - .30 + .28 * f))
        h = n(h); k = np.clip(1 - np.clip((N_[:, 2] - .55) / .35, 0, 1) * (V_[:, 2] > -.45), .12, 1) if atas else 1; V2 = V_ + N_ * (h * k)[:, None]; me.vertices.foreach_set('co', V2.ravel()); me.update(); return me
    BL = [ell((-2.2, 0, -.80), (5.6, 2.2, .78)), ell((2.3, -.2, -.66), (2.1, 1.5, .58))] + [ell((-2.9 - .55 * i + rg.uniform(-.3, .3), 0, -1.7 - 1.0 * i), (4.9 - .42 * i, 2.0, 1.15)) for i in range(7)] + [ell((rg.uniform(-4, 2.2 - .7 * i), -1.2, -1.3 - .9 * i), (rg.uniform(.7, 1.3), .9, rg.uniform(.5, .9))) for i in range(7) for _ in range(3)]
    r(retak(sdf(BL, .18, .045), .55), BT)
    r(sdf([ell((x_, -1.75 + .25 * abs(x_ + 1) / 5, -.20 + rg.uniform(-.05, .05)), (rg.uniform(.22, .5), .30, rg.uniform(.10, .24))) for x_ in np.linspace(-6.5, 3.6, 30)], .10, .03), LMT)
    RMT = []
    for _ in range(170): x_ = rg.uniform(-6.8, 3.9); z_ = -.10 + rg.uniform(-.04, .02); a_ = n([x_, rg.uniform(-2.0, -1.3), z_]); RMT.append(cap(a_, a_ + n([rg.uniform(-.12, .12), rg.uniform(-.1, .05), rg.uniform(.14, .36)]), .030, .006))
    for k in range(0, 170, 57): r(sdf(RMT[k:k + 57], .01, .016), LMT)
    shoot('naga/kl_tebing', -7.2, 4.9, -7.6, .45, 90, SPP, 8)
