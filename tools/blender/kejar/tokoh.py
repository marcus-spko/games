"""Tokoh: Bu Sari, Tuyul, Celeng. python3 tokoh.py [sari|tuyul|celeng|uji]"""
from dasar import *
import sys
SKIN = mat('k1', '#a86a42', '#c68a5c', scale=9, rough=.5, bump=.03); KEB = mat('keb', '#a81f45', '#d1386a', scale=16, rough=.6, bump=.12); BATIK = mat('bat', '#2a1a12', '#b8894e', scale=24, kind='stone', bump=.04); HAIR = mat('ram', '#0d0908', '#2c201a', scale=9, kind='wave', rough=.4, bump=.15); RED = mat('ikat', '#d8342c', rough=.6); SEL = mat('sel', '#e0a030', '#f3c968', scale=70, kind='weave', bump=.1); BAK = mat('bak', '#6e4520', '#bb8748', scale=85, kind='weave', bump=.8); JAMU = mat('jamu', '#ff8a12', emit=1.5); KACA = mat('kaca', '#ffb340', emit=.8); SHOE = mat('sep', '#ece7da', rough=.5); EYE = mat('mt', '#f7f3ea', rough=.25); PUP = mat('pp', '#0a0706', rough=.12); LIP = mat('bb', '#7c2f2c', rough=.5); GAB = mat('gab', '#6b3a1c', rough=.7)
TSK = mat('tk', '#93b7a4', '#b9d3bf', scale=7, rough=.45, bump=.05); TCL = mat('tcl', '#d9d4c4', '#f2eee0', scale=14, bump=.15); GONI = mat('gon', '#8a6a3c', '#c8a468', scale=80, kind='weave', bump=.8); TEY = mat('tey', '#ffd84a', emit=2.2); BRIST = mat('br', '#3a2a1e', '#8a6648', scale=14, bump=1.0, rough=.75); SNT = mat('snt', '#7a5145', rough=.6); TUSK = mat('tus', '#e9dfc4', rough=.35); HOOF = mat('hf', '#15100d')
d2 = math.radians
def lerpkeys(K, p): # interpolasi mulus berulang
    n = len(K); p %= 1; xs = [k[0] for k in K]
    for i in range(n):
        a, b = K[i], K[(i + 1) % n]; xb = b[0] + (1 if i == n - 1 else 0)
        if a[0] <= p < xb: t = (p - a[0]) / (xb - a[0]); t = t * t * (3 - 2 * t); return a[1] + (b[1] - a[1]) * t
    return K[-1][1]
TH = [(0, 34), (.15, 8), (.32, -28), (.45, -20), (.62, 22), (.78, 58), (.9, 50)]; KN = [(0, 16), (.15, 36), (.32, 10), (.45, 62), (.62, 112), (.78, 84), (.9, 34)]
def fk(o, a, l): return np.array([o[0] + math.sin(a) * l, o[1], o[2] - math.cos(a) * l])
def sari(pose):
    r = Rig(-.5); ln = pose['lean']; H = np.array([0, 0, pose['hip']]); u = np.array([math.sin(ln), 0, math.cos(ln)]); f = np.array([math.cos(ln), 0, -math.sin(ln)]); C = H + u * .3; N = H + u * .44
    legs, feet, arms, sl, hands = [ell(H + u * .02, (.125, .135, .11))], [], [], [], []
    for sd, (th, kn) in ((1, pose['L']), (-1, pose['R'])):
        h = H + np.array([0, sd * .07, -.01]); k = fk(h, th, .33); an = fk(k, th - kn, .31); fa = pose.get('foot', None); ft = th - kn * .75 if fa is None else fa; toe = an + np.array([math.cos(ft) * .13, 0, math.sin(ft) * .13 - .03]); heel = an + np.array([-math.cos(ft) * .03, 0, -math.sin(ft) * .03 - .03])
        legs += [cap(h, k, .1, .078), cap(k, k + (an - k) * .62, .078, .07)]; feet += [(heel, toe)]; arms.append(cap(k + (an - k) * .55, an, .045, .036))
    for sd, (sh, el) in ((1, pose['AL']), (-1, pose['AR'])):
        s0 = H + u * .4 + np.array([0, sd * .145, 0]); e = fk(s0, sh, .2); w = fk(e, sh + el, .19); sl += [cap(H + u * .39 + np.array([0, sd * .08, 0]), s0, .07, .066), cap(s0, e, .064, .055), cap(e, e + (w - e) * .35, .055, .056)]; arms += [cap(e + (w - e) * .3, w, .04, .033)]; hands.append(w); arms += [ell(w + (w - e) * .16, (.045, .035, .045))]
    r(sdf(legs, .035), BATIK); r(sdf([cap(H + u * .05, C, .13, .118), ell(H + u * .32 + f * .035, (.115, .135, .1)), cap(H - u * .05, H + u * .06, .155, .128), cap(C, N - u * .03, .1, .055)] + sl, .03), KEB)
    hd = N + u * .2 + f * .035; hf = f * math.cos(pose.get('nod', .1)) + u * math.sin(pose.get('nod', .1)); hu = u * math.cos(pose.get('nod', .1)) - f * math.sin(pose.get('nod', .1)); Y = np.array([0, 1., 0])
    face = [cap(N - u * .03, N + u * .09, .05, .048), ell(hd, (.142, .13, .158)), ell(hd + hf * .045 - hu * .075, (.095, .088, .085)), cap(hd + hf * .135 - hu * .0, hd + hf * .165 - hu * .035, .016, .022)] + [ell(hd + Y * s_ * .13 - hu * .01 - hf * .01, (.026, .02, .036)) for s_ in (-1, 1)]
    r(sdf(face, .022, .010), SKIN); r(sdf(arms, .02, .011), SKIN)
    r(sdf([ell(hd - hf * .03 + hu * .035, (.158, .146, .155)), ell(hd - hf * .1 - hu * .02, (.1, .125, .12))], .03, .011), HAIR); bun = hd - hf * .17 + hu * .06; r(sdf([ell(bun, (.075, .07, .072))], .02, .011), HAIR)
    ring = [hd + hf * .152 * math.cos(t) + Y * .141 * math.sin(t) + hu * (.072 + .012 * math.cos(t)) for t in np.linspace(0, 6.2832, 27)]; r(sdf([cap(a, b, .019) for a, b in zip(ring, ring[1:])], .008, .009), RED)
    for s_ in (-1, 1): # mata, alis
        e = hd + hf * .125 + Y * s_ * .058 + hu * .008; r(sdf([ell(e, (.02, .026, .03))], .01, .005), EYE); r(sdf([ell(e + hf * .013 + Y * s_ * -.002, (.012, .015, .02))], .01, .004), PUP); r(sdf([cap(e + hu * .044 + hf * .008 - Y * .024, e + hu * .046 + hf * .008 + Y * .024, .0065)], .01, .004), HAIR)
    r(sdf([cap(hd + hf * .135 - hu * .083 - Y * .022, hd + hf * .135 - hu * .083 + Y * .022, .008)], .01, .004), LIP)
    for h_, t_ in feet: r(sdf([cap(h_, t_, .044, .036), ell((h_ + t_) / 2 + np.array([0, 0, .015]), (.06, .042, .035))], .02, .011), SHOE); r(sdf([cap(h_ + [0, 0, -.036], t_ + [0, 0, -.03], .02, .018)], .01, .01), RED)
    # bakul jamu di punggung + selendang berkibar
    B = H + u * .24 - f * .235; q = Vector(u).to_track_quat('Z', 'Y').to_matrix().to_4x4(); n = 18; pr = [(.085, 0), (.125, .06), (.14, .16), (.13, .165), (.11, .06)]; vv = [(math.cos(i / n * 6.2832) * R_, math.sin(i / n * 6.2832) * R_, z) for R_, z in pr for i in range(n)]; me = mesh('l', vv, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(4) for i in range(n)] + [tuple(range(n))[::-1]]); me.shade_smooth(); r(me, BAK, Matrix.Translation(Vector(B - u * .06)) @ q)
    for x, y, h in ((-.05, .05, .0), (.05, .045, .015), (-.045, -.05, .01), (.05, -.05, 0)): b0 = B + f * x + Y * y + u * (.02 + h); r(sdf([cap(b0, b0 + u * .12, .035, .034), cap(b0 + u * .13, b0 + u * .19, .02, .014)], .02, .009), JAMU if y < 0 else KACA); r(sdf([cap(b0 + u * .2, b0 + u * .215, .017)], .01, .008), GAB)
    r(sdf([cap(N - u * .03 - f * .06 + Y * .06, C + f * .1 - Y * .02, .024), cap(C + f * .1 - Y * .02, H + u * .1 - Y * .13 + f * .02, .024), cap(H + u * .1 - Y * .13 + f * .02, H + u * .16 - f * .2, .022)], .02, .01), SEL)
    for k0, (bs, m, wd, L) in enumerate(((bun - hu * .03 + Y * -.02, RED, .026, .42), (H + u * .12 - f * .1 - Y * .15, SEL, .05, .5))): # ujung ikat kepala & selendang
        P = []; g_ = pose['wind']
        for i in range(13): s_ = i / 12; w_ = math.sin(pose['ph'] * 6.2832 * 2 - i * .62 + k0 * 1.7) * .05 * s_ ** .7; P.append(bs + np.array([-L * s_ * g_, -.02 * s_ + w_ * .6, -L * s_ * (1 - g_) * .95 + w_ + .02 * s_]))
        r(strip(P, [wd * (1 - .35 * i / 12) for i in range(13)], (0, .5, .86)), m)
    l = light('POINT', r.m @ Vector(B + u * .1 - Y * .32), (1, .55, .18), 3.2, .08); r.o.append(l) if False else r.__dict__.setdefault('L', []).append(l); return r
def run(p): b = abs(math.sin((p + .06) * 6.2832)); return dict(ph=p, wind=.86, lean=d2(15), hip=.63 + .075 * b, nod=.16, L=(d2(lerpkeys(TH, p)), d2(lerpkeys(KN, p))), R=(d2(lerpkeys(TH, p + .5)), d2(lerpkeys(KN, p + .5))), AL=(d2(-8 - 52 * math.cos(p * 6.2832 - .25)), d2(88)), AR=(d2(-8 + 52 * math.cos(p * 6.2832 - .25)), d2(88)))
def idle(p): b = math.sin(p * 6.2832); return dict(ph=p, wind=.28, lean=d2(4), hip=.665 + .006 * b, nod=.02, foot=.0, L=(d2(9), d2(12)), R=(d2(-7), d2(5)), AL=(d2(14 + b * 2), d2(52)), AR=(d2(-14 - b * 2), d2(38)))
JUMP = [dict(ph=.1, wind=.6, lean=d2(20), hip=.60, nod=.35, L=(d2(62), d2(72)), R=(d2(-32), d2(22)), AL=(d2(-62), d2(70)), AR=(d2(105), d2(50))), dict(ph=.3, wind=.8, lean=d2(14), hip=.62, nod=.2, L=(d2(74), d2(88)), R=(d2(-20), d2(66)), AL=(d2(-70), d2(60)), AR=(d2(88), d2(45))), dict(ph=.5, wind=.55, lean=d2(9), hip=.62, nod=-.05, L=(d2(48), d2(50)), R=(d2(4), d2(62)), AL=(d2(-95), d2(30)), AR=(d2(96), d2(28))), dict(ph=.7, wind=.35, lean=d2(6), hip=.63, nod=-.15, L=(d2(28), d2(26)), R=(d2(-6), d2(40)), AL=(d2(-112), d2(24)), AR=(d2(112), d2(24)))]
HURT = [dict(ph=.2, wind=.3, lean=d2(-22), hip=.56, nod=.3, L=(d2(58), d2(40)), R=(d2(30), d2(62)), AL=(d2(80), d2(40)), AR=(d2(118), d2(20)))]
WIN = [dict(ph=i / 6, wind=.3, lean=d2(-3), hip=.665 + .03 * abs(math.sin(i / 6 * 3.1416)), nod=.12, foot=0, L=(d2(10), d2(14)), R=(d2(-8), d2(6)), AL=(d2(205 + 8 * math.sin(i / 6 * 6.28)), d2(-18)), AR=(d2(150), d2(18))) for i in range(6)]
def tuyul(p, mode='lari'):
    r = Rig(-.45 if mode != 'ejek' else -1.0); run_ = mode == 'lari'; Y = np.array([0, 1., 0]); ln = d2(17 if run_ else -4); u = np.array([math.sin(ln), 0, math.cos(ln)]); f = np.array([math.cos(ln), 0, -math.sin(ln)]); b = abs(math.sin((p + .06) * 6.2832)); H = np.array([0, 0, .27 + (.05 * b if run_ else .012 * math.sin(p * 6.28))]); legs = []; feet = []
    for sd, o in ((1, 0), (-1, .5)):
        th, kn = (d2(lerpkeys(TH, p + o) * 1.1), d2(lerpkeys(KN, p + o) * .9)) if run_ else (d2(sd * 7), d2(6)); h = H + Y * sd * .06; k = fk(h, th, .125); an = fk(k, th - kn, .12); legs += [cap(h, k, .056, .048), cap(k, an, .046, .034)]; ft = th - kn * .75 if run_ else 0; legs.append(cap(an, an + np.array([math.cos(ft) * .075, 0, math.sin(ft) * .075 - .012]), .032, .027))
    T = H + u * .19; hd = T + u * .27 + f * .03; hf = f if run_ else np.array([1., 0, .1]); hu = np.cross(Y, hf) * -1; hu = hu if hu[2] > 0 else -hu
    arms = []
    A = ((-60 * math.cos(p * 6.28), 80), None) if run_ else ((150 + 18 * math.sin(p * 12.56), 25), None)
    s0 = T + Y * .1 + u * .03; e = fk(s0, d2(A[0][0]), .11); w = fk(e, d2(A[0][0] + A[0][1]), .1); arms += [cap(s0, e, .036, .031), cap(e, w, .03, .026), ell(w, (.036, .03, .036))]
    s1 = T - Y * .1 + u * .03; e1 = s1 + f * -.02 - Y * .03 - u * .07; w1 = T - f * .1 + u * .1 - Y * .07; arms += [cap(s1, e1, .036, .031), cap(e1, w1, .03, .026), ell(w1, (.036, .03, .036))]
    r(sdf([cap(H, T, .092, .082), ell(H + f * .035 + u * .05, (.09, .095, .085)), cap(T, T + u * .1, .045, .045), ell(hd, (.195, .185, .185)), ell(hd + hf * .06 - hu * .09, (.13, .13, .09)), cap(hd + hf * .185 - hu * .02, hd + hf * .215 - hu * .035, .02, .026)] + [cap(hd + Y * s_ * .16, hd + Y * s_ * .3 + hu * .07 - hf * .04, .058, .012) for s_ in (-1, 1)] + legs + arms, .022, .011), TSK)
    r(sdf([cap(H - u * .03, H + u * .045, .108, .102)], .02, .01), TCL)
    for s_ in (-1, 1): e = hd + hf * .158 + Y * s_ * .078 + hu * .02; r(sdf([ell(e, (.032, .046, .052))], .01, .006), TEY); r(sdf([ell(e + hf * .026 + hu * -.004, (.012, .018, .027))], .01, .004), PUP); r(sdf([cap(e + hf * .02 + hu * .038 - Y * s_ * .045, e + hf * .008 + hu * .078 + Y * s_ * .045, .011)], .01, .005), HAIR)
    mt = [hd + hf * (.183 - .05 * abs(t) ** 2) + Y * t * .085 + hu * (-.088 + .03 * t * t) for t in np.linspace(-1, 1, 9)]; r(sdf([cap(a, b, .011) for a, b in zip(mt, mt[1:])], .008, .005), LIP); tt = hd + hf * .19 - hu * .083 + Y * .025; r(sdf([cap(tt, tt - hu * .016, .011)], .01, .004), EYE); r(sdf([cap(hd + hu * .17, hd + hu * .27 - hf * .05, .014, .005)], .01, .006), HAIR)
    sk = T - f * .19 + u * (.02 + .015 * math.sin(p * 12.56)); r(sdf([ell(sk, (.17, .16, .19)), ell(sk - u * .07 - f * .02, (.18, .17, .14)), cap(sk + u * .17, sk + u * .25 + f * .04, .035, .06)], .05, .012), GONI); r(sdf([cap(sk + u * .185 - Y * .03, sk + u * .185 + Y * .03, .042)], .02, .009), RED); r.L = []; return r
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
SETS = {'sari': [('lari', [run(i / 14) for i in range(14)]), ('diam', [idle(i / 8) for i in range(8)]), ('lompat', JUMP), ('jatuh', HURT), ('menang', WIN)]}
if __name__ == '__main__':
    q = sys.argv[1]; spp = int(os.environ.get('SPP', 40))
    def go(nm, r, box, ppu=170): t = shoot(nm, *box, ppu, spp, 5); [bpy.data.objects.remove(l) for l in getattr(r, 'L', [])]; r.clear(); return t
    if q == 'uji':
        for i, ps in enumerate([run(0), run(.15), run(.32), run(.62), JUMP[0], idle(0), HURT[0], WIN[0]]): t = go(f'uji/s{i}', sari(ps), (-.9, .9, -.12, 1.68), 260)
        go('uji/t0', tuyul(.1), (-.6, .6, -.08, 1.12), 260); go('uji/t1', tuyul(.0, 'ejek'), (-.6, .6, -.08, 1.12), 260); go('uji/c0', celeng(.1), (-1, 1.1, -.1, 1.1), 260); print('dtk/gambar', t)
    if q == 'sari':
        for nm, L in SETS['sari']: [go(f'sari/{nm}{i:02d}', sari(p), (-.9, .9, -.12, 1.68)) for i, p in enumerate(L)]
    if q == 'tuyul': [go(f'tuyul/lari{i:02d}', tuyul(i / 12), (-.6, .6, -.08, 1.12)) for i in range(12)]; [go(f'tuyul/ejek{i:02d}', tuyul(i / 8, 'ejek'), (-.6, .6, -.08, 1.12)) for i in range(8)]
    if q == 'celeng': [go(f'celeng/lari{i:02d}', celeng(i / 10), (-1, 1.1, -.1, 1.1)) for i in range(10)]
