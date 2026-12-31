"""Level 12: Buto Cakil menunggang Naga Wayang. python3 cakil.py contoh | gerak [nama ...] | benda · keluaran /home/claude/kt/naga/"""
import sys, os; KM = sys.argv[1]; AR = sys.argv[2:]; sys.argv = ['x', 'impor']
import naga as G
from naga import *
KUL = mat('ckk', '#7d1410', '#d8432c', scale=5, rough=.42, bump=.06, spec=.5); KUT = mat('ckt', '#d8744a', '#f2a070', scale=5, rough=.45, bump=.05); RMB = mat('ckr', '#0c0708', '#2a1a1e', scale=14, kind='wave', rough=.35, bump=.3); KNP = WJ.kain('ckp', (.012, .012, .016), (.05, .04, .06), (.85, .80, .70), 'kawung', 26); SLD = mat('cks', '#4a1470', '#9a3fd0', scale=5, rough=.5, bump=.05); BLD = mat('ckb', '#5a6270', '#d8e0ea', scale=22, kind='wave', rough=.22, spec=.9, bump=.25); GGG = mat('ckg', '#4a2410', '#8a4a20', scale=8, kind='wave', rough=.35, bump=.2); BRA = mat('ckbara', '#ff3a08', '#ff8a1c', scale=6, rough=.35, emit=.55); BTU = mat('ckbtu', '#180c0a', '#3a1c14', scale=7, rough=.7, bump=.6)
Y = n([0, 1., 0]); nm = lambda v: v / np.linalg.norm(v)
def keris(r, pg, ar, sm, k=1.): # pg = tempat genggam, ar = arah bilah, sm = sisi lebar
    ar = nm(n(ar, float)); sm = n(sm, float); sm = nm(sm - ar * (sm @ ar)); tp = np.cross(ar, sm); N_ = 60; V, F = [], []
    for i in range(N_): t = i / (N_ - 1); c = pg + ar * k * (.17 + .92 * t) + sm * k * .040 * math.sin(t * 6.2832 * 3.2) * min(1, t * 5); lb = k * (.115 * math.exp(-(t / .07) ** 2) + .060 * (1 - t ** 3.2) + .002); V += [tuple(c + sm * lb), tuple(c + tp * k * .018 * (1 - t * .7)), tuple(c - sm * lb * (1 + .5 * math.exp(-(t / .06) ** 2))), tuple(c - tp * k * .018 * (1 - t * .7))]
    F = [(i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j) for i in range(N_ - 1) for j in range(4)] + [(3, 2, 1, 0)]; r(mesh('bld', V, F), BLD)
    r(sdf([cap(pg + ar * k * .13, pg - ar * k * .05, k * .038, k * .045), cap(pg - ar * k * .05, pg - ar * k * .17 + sm * k * .07, k * .045, k * .055)], .02, .010), GGG); r(sdf([ell(pg + ar * k * .145, (k * .06,) * 3)], .01, .010), EM)
def kalung_bara(r, P, UP, TG, RD, pecah=0.): # kalung batu membara di leher naga
    i = int(.895 * len(P)); c, R_ = P[i], RD[i]; Q = [c + (UP[i] * math.cos(a) + Y * math.sin(a)) * R_ * 1.22 for a in np.linspace(0, 6.2832, 15)[:-1]]
    r(sdf([cap(a, b_, .055) for a, b_ in zip(Q, Q[1:] + Q[:1])], .02, .016), BRA)
    for j, a in enumerate(Q): r(sdf([ell(a, (.135, .135, .13))], .02, .016), BTU if j % 2 else BRA)
    b = c - UP[i] * R_ * 1.25; r(sdf([ell(b + TG[i] * .05, (.24, .22, .26))], .02, .016), BTU); r(sdf([ell(b + n([.10, -.14, .02]), (.15, .11, .17))], .02, .014), BRA)
def lengan(r, s0, w, lt, sd): # bahu → tangan w, siku turun
    d = w - s0; L = np.linalg.norm(d); p = max(0., .46 ** 2 - (min(L, .90) / 2) ** 2) ** .5; e = (s0 + w) / 2 + nm(n([-.25, sd * .55, -1.]) - nm(d) * (nm(d) @ n([-.25, sd * .55, -1.]))) * p
    r(sdf([cap(s0, e, .105, .080), cap(e, w, .080, .058), ell(w, (.092, .080, .092))] + [cap(w, w + nm(w - e) * .13 + Y * .05 * (g_ - 1) + n([0, 0, .015]), .034, .026) for g_ in range(3)], .04, .013), KUL); q = s0 + (e - s0) * .45; ax = nm(e - s0); r(sdf([cap(q - ax * .03, q + ax * .03, .125)], .01, .012), EM); q = e + (w - e) * .78; ax = nm(w - e); r(sdf([cap(q - ax * .05, q + ax * .05, .092)], .01, .012), EM); return w, nm(w - e)
def cakil(r, at, lean=.12, kn=(.55, -.32, .75), kr=(.50, .34, .62), nod=0., toleh=.35, rahang=.35, lebar=0., kris=None, sk=1.55, kaki=0., jatuh=False):
    at = n(at, float); B = lambda x, y, z: at + sk * n([x * math.cos(lean) + z * math.sin(lean), y, -x * math.sin(lean) + z * math.cos(lean)]); O = lambda v: at + sk * n(v)
    pg, dd = B(0, 0, .10), B(.05, 0, .62)
    lg = []
    for s_ in (-1, 1): a = B(.02, s_ * .13, .08); k_ = O((.52 + .1 * kaki, s_ * .44, .12 + kaki * .35)); f = O((.40 + .35 * kaki, s_ * .52, -.36 + kaki * .5)); lg.append((a, k_, f)); r(sdf([cap(a, k_, .175, .125), cap(k_, k_ + (f - k_) * .35, .125, .10)], .03, .014), KNP); r(sdf([cap(k_ + (f - k_) * .3, f, .085, .06), cap(f, f + n([.22, s_ * .03, -.05]), .072, .055)], .03, .013), KUL); r(sdf([cap(k_ + (f - k_) * .82, k_ + (f - k_) * .92, .088)], .01, .012), EM)
    r(sdf([cap(pg, dd, .185, .235), ell(B(.10, 0, .52), (.21, .25, .17)), cap(dd, B(.06, 0, .86), .13, .10)] + [ell(B(.02, s_ * .27, .70), (.135, .125, .125)) for s_ in (-1, 1)], .06, .015), KUL)
    r(sdf([cap(B(0, 0, .06), B(.01, 0, .20), .225, .205)], .02, .014), SLD); r(sdf([cap(B(.01, 0, .19), B(.01, 0, .235), .222)], .01, .012), EM); r(sdf([ell(B(.20, -.04, .20), (.07, .10, .09))], .01, .012), MER); r(sdf([cap(B(-.05, -.22, .16), B(-.42, -.40, -.30), .06, .10), cap(B(-.05, .22, .16), B(-.46, .38, -.26), .06, .10)], .03, .014), SLD)
    kl = [B(.06 + .22 * math.cos(t), .225 * math.sin(t), .74 - .09 * max(0, math.cos(t))) for t in np.linspace(0, 6.2832, 21)]; r(sdf([cap(a, b_, .042) for a, b_ in zip(kl, kl[1:])], .01, .012), EM); r(sdf([ell(B(.29, 0, .62), (.05, .10, .10))], .01, .012), EM); r(sdf([ell(B(.33, 0, .62), (.035, .05, .055))], .005, .010), HIJ)
    # kepala: dagu bawah menjorok panjang, taring ke atas, hidung mancung mendongak
    c = B(.12, 0, 1.12); ct, st = math.cos(toleh), math.sin(toleh); cn, sn = math.cos(nod), math.sin(nod)
    def q(x, y, z): x, z = x * cn + z * sn, -x * sn + z * cn; return c + sk * n([x * ct + y * st, -x * st + y * ct, z])
    J = rahang; r(sdf([ell(q(0, 0, .05), (.31, .27, .30)), ell(q(.16, 0, -.08), (.25, .20, .14)), cap(q(.22, 0, .06), q(.50, 0, .16), .095, .060), ell(q(.51, 0, .17), (.075, .07, .062))] + [ell(q(.14, s_ * .16, -.02), (.13, .10, .10)) for s_ in (-1, 1)] + [cap(q(-.02, s_ * .24, .06), q(-.16, s_ * .46, .22), .085, .02) for s_ in (-1, 1)], .06, .013), KUL)
    r(sdf([ell(q(.22, 0, -.20 - .06 * J), (.25, .15, .07 + .08 * J))], .02, .012), MUL)
    zj = -.27 - .17 * J; r(sdf([cap(q(-.04, 0, -.16), q(.38, 0, zj), .165, .115), cap(q(.38, 0, zj), q(.66, 0, zj + .13), .115, .082), ell(q(.68, 0, zj + .17), (.085, .08, .075))], .05, .013), KUL); r(sdf([cap(q(.20, 0, zj + .10), q(.48, 0, zj + .15), .07, .05)], .03, .011), LID)
    for s_ in (-1, 1):
        r(sdf([cap(q(.60, s_ * .075, zj + .17), q(.59, s_ * .115, zj + .37), .055, .014)] + [cap(q(.33 + .12 * i, s_ * .105, zj + .10 + .02 * i), q(.33 + .12 * i, s_ * .11, zj + .155 + .02 * i), .042, .034) for i in range(2)] + [cap(q(.26 + .12 * i, s_ * .125, -.15), q(.26 + .12 * i, s_ * .125, -.19), .042, .034) for i in range(2)], .008, .010), GIG)
        e = (.205, s_ * .135, .13); r(sdf([ell(q(*e), (.125, .120, .125 + .03 * lebar))], .01, .011), MP); d = nm(n([.92, -.25 * 0 + s_ * .12, -.02])); r(sdf([ell(q(*(n(e) + d * .082)), (.066 - .018 * lebar,) * 3)], .005, .008), MH); r(sdf([ell(q(*(n(e) + d * .140 + n([0, -.03, .04]))), (.020,) * 3)], .003, .005), KIL)
        r(sdf([cap(q(.30, s_ * .035, .235 + .09 * lebar), q(.24, s_ * .16, .315 + .06 * lebar), .040, .036), cap(q(.24, s_ * .16, .315 + .06 * lebar), q(.08, s_ * .28, .30 + .06 * lebar), .036, .012)], .02, .011), RMB); r(sdf([cap(q(.40, s_ * .05, .02), q(.36, s_ * .20, .03), .030, .026), cap(q(.36, s_ * .20, .03), q(.28, s_ * .34, .13), .026, .008)], .01, .010), RMB)
        r(sdf([cap(q(-.04, s_ * .28, .10), q(-.20, s_ * .40, .42), .085, .03), cap(q(-.05, s_ * .28, .04), q(-.30, s_ * .42, .18), .07, .02)], .04, .013), EM); r(sdf([ell(q(.0, s_ * .31, .02), (.05, .045, .07))], .01, .011), EM)
    jm = [q(-.02 + .30 * math.cos(t), .275 * math.sin(t), .27 + .04 * max(0, math.cos(t))) for t in np.linspace(0, 6.2832, 25)]; r(sdf([cap(a, b_, .045) for a, b_ in zip(jm, jm[1:])], .01, .012), EM)
    for i in range(5): t = (i - 2) * .48; r(sdf([cap(q(-.02 + .31 * math.cos(t), .28 * math.sin(t), .30), q(-.02 + .33 * math.cos(t), .30 * math.sin(t), .48 - .035 * abs(i - 2)), .062, .012)], .01, .011), EM)
    r(sdf([ell(q(.315, 0, .335), (.035, .045, .05))], .005, .010), MER); r(sdf([ell(q(-.04, 0, .28), (.28, .255, .17))], .02, .013), RMB); GL = [q(-.18, 0, .36), q(-.40, 0, .46), q(-.52, 0, .66), q(-.38, 0, .84), q(-.18, 0, .78)]; r(sdf([cap(a, b_, [.15, .15, .13, .10][i], [.15, .13, .10, .04][i]) for i, (a, b_) in enumerate(zip(GL, GL[1:]))], .03, .013), RMB); r(sdf([cap(GL[1], GL[1] + (GL[2] - GL[1]) * .25, .122)], .01, .012), EM)
    wn = lengan(r, B(.02, -.30, .70), O(kn), 0, -1); lengan(r, B(.02, .30, .70), O(kr), 0, 1)
    if kris is not None: keris(r, wn[0], kris, np.cross(kris, (-.44, .90, 0)), sk * 1.0)
def naga_bara(p, kal=True, sk=1., **k): # Naga Wayang terbang dengan Kalung Bara
    asl = G.kepalaA; simp = {}
    def badan_(*a, **q): simp['b'] = G_badan(*a, **q); return simp['b']
    G_badan = G.badan; G.badan = badan_; r, at = G.nagaA(p, True, **k); G.badan = G_badan
    at = kursi(simp['b'][0], simp['b'][2], simp['b'][3], -.80)
    if kal: kalung_bara(r, *[simp['b'][i] for i in (0, 2, 1, 3)])
    return r, at
BOX_K = (-5.1, 4.5, -1.0, 5.6)
w = wave
GERAK = dict( # nama: (banyak gambar, naga(i/n) → sudah dalam cakil)
    tantang=(12, lambda p: dict(kn=(-.02 + .05 * w(p, 2), -.72, 1.12 + .06 * w(p, 2)), kr=(.55, .46 + .06 * w(p), .55), lean=.10 + .05 * w(p, 2), nod=.05 * w(p, 2), rahang=.25 + .35 * max(0, w(p, 2)), kris=(-.45 + .2 * w(p, 2), -.25, 1.))),
    ancang=(6, lambda u: dict(kn=(-.02 - .55 * u, -.72, 1.12 + .10 * u), kr=(.55 + .25 * u, .30, .70 + .15 * u), lean=.10 - .34 * u, nod=.1 * u, rahang=.3 + .3 * u, kris=(-.45 + 1.2 * u, -.25 - .35 * u, 1. - .75 * u))),
    lempar=(5, lambda u: dict(kn=(-.55 + 1.50 * u, -.72 + .25 * u, 1.22 - .50 * u), kr=(.50 - .6 * u, .45, .75 - .1 * u), lean=-.24 + .72 * u, nod=-.15 * u, rahang=.6 + .4 * u, kris=None)),
    tunggu=(12, lambda p: dict(kn=(-.20 + .10 * w(p, 2), -.90, .72 + .30 * w(p, 2)), kr=(.72 - .06 * w(p, 2), .50, .78 - .28 * w(p, 2)), lean=.05 + .10 * w(p, 2), nod=-.12, toleh=.35 + .30 * w(p), rahang=.55 + .45 * w(p, 2), kris=None)),
    tangkap=(12, lambda p: dict(kn=(-.28 + .20 * w(p, 2), -.60, 1.40 + .10 * w(p, 4)), kr=(.30 - .20 * w(p, 2), .62, 1.40 - .10 * w(p, 4)), lean=-.22 + .14 * w(p, 2), nod=-.55, toleh=.35, rahang=.7, lebar=1, kris=None, kaki=.18 + .1 * w(p, 2))),
    kena=(6, lambda p: dict(kn=(.0 + .15 * w(p), -.75, 1.05 + .25 * w(p)), kr=(-.1 - .15 * w(p), .75, 1.05 - .25 * w(p)), lean=-.55, nod=-.3, rahang=1, lebar=1, kris=None, kaki=.6)))
def bersih(r): r.clear(); [bpy.data.objects.remove(l) for l in getattr(r, 'L', [])]
if KM == 'contoh':
    HALUS[0] = float(os.environ.get('HL', 1.3)); cahaya()
    for a in AR or GERAK: m, f = GERAK[a]; r, at = naga_bara(.3, buka=.3); cakil(r, at + n([.0, 0, .10]), **f(.6)); shoot(f'naga/ck_{a}', *BOX_K, PPU, SPP, 6); bersih(r); print(a, flush=True)
if KM == 'gerak':
    HALUS[0] = float(os.environ.get('HL', 1)); cahaya()
    for a in AR or list(GERAK) + ['bebas']:
        if a == 'bebas':
            for i in range(12): r, at = naga_bara(i / 12, False, buka=.25 + .1 * w(i / 12), lirik=(0, .1)); shoot(f'naga/ck_bebas{i:02d}', *BOX_K, PPU, SPP, 6); bersih(r)
        else:
            m, f = GERAK[a]; sekali = a in ('ancang', 'lempar')
            for i in range(m): p = i / m; r, at = naga_bara(.25 + .25 * p if sekali else p, buka=.55 if a == 'kena' else .22 + .10 * w(p)); cakil(r, at + n([.0, 0, .10]), **f(i / (m - 1) if sekali else p)); shoot(f'naga/ck_{a}{i:02d}', *BOX_K, PPU, SPP, 6); bersih(r)
        print('gerak', a, flush=True)
if KM == 'benda':
    HALUS[0] = .8; cahaya(); r = Rig(0); r.L = []; keris(r, n([0, 0, 0]), (1, 0, 0), (0, 0, 1.), 1.); shoot('naga/ck_keris', -.32, 1.22, -.28, .28, 260, SPP, 3); bersih(r)
    for i in range(4): p = i / 4; r = Rig(-.46); r.L = []; cakil(r, (0, 0, 0), kn=(.2, -.85, .95 + .3 * w(p)), kr=(-.1, .85, .95 - .3 * w(p)), lean=-.35, nod=-.4, rahang=1, lebar=1, kaki=.8 + .3 * w(p)); shoot(f'naga/ck_jatuh{i}', -1.5, 1.7, -.9, 2.3, 120, SPP, 5); bersih(r)
