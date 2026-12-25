"""Pasar Malam Gaib (Level 4): kios, tenda pantul, perahu ayun, gerobak, lampion, bianglala, lapisan latar, dan latar adegan cerita.
python3 pasar.py benda|latar|film [nama ...]"""
import sys, os; Q = sys.argv[1]; PILIH = sys.argv[2:]; sys.argv = ['x']; SPPX = int(os.environ.get('SPP', 32)); ya = lambda n: not PILIH or n in PILIH
from dunia import *
kain = lambda n, c, e=0: (lambda m: m)(mat(n, c[0], c[1], scale=5, bump=.12, rough=.8))
MRH, PTH, BRU, KNG = kain('kmr', ('#8e1f1a', '#c93a2c')), kain('kpt', ('#c9b893', '#efe2c0')), kain('kbr', ('#1d4a66', '#3a86a0')), kain('kkn', ('#b9771c', '#f0b23c'))
PPN = mat('ppn', '#4a2d18', '#96683a', scale=6, kind='wood', bump=.5); ATP = mat('atp', '#2c1c12', '#5e4028', scale=6, kind='wood', bump=.6, rough=.95); PRH = mat('prh', '#6e1410', '#b83020', scale=4, kind='wood', bump=.3, rough=.5); BSI = mat('bsi', '#3a3634', '#8a7a68', scale=14, bump=.3, rough=.4); GNI = mat('gnp', '#8a6a3c', '#c8a468', scale=60, kind='weave', bump=.6)
LMP = {k: mat('lmp' + k, c, emit=e) for k, c, e in (('m', '#ff2a10', 1.5), ('k', '#ff9414', 1.9), ('h', '#2fc070', 1.1), ('b', '#ffb350', 3))}
def balok(x0, x1, y0, y1, z0, z1, m, rot=(0, 0, 0)): cx, cy, cz = (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2; a, b_, c = (x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2; return put(frus(a, b_, a, b_, 2 * c, -c), m, (cx, cy, cz), rot)
def batang(a, b, r, m, n=10): a, b = Vector(a), Vector(b); d = b - a; o = put(cyl(r, r, d.length, n), m, a, smooth=True); o.matrix_world = Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o
def lampu(x, y, z, k='k', s=1.0, e=9):
    put(sdf([ell((0, 0, 0), (.12 * s, .12 * s, .14 * s))], .01, .012 * s), LMP[k], (x, y, z)); [put(cyl(.055 * s, .055 * s, .03 * s, 12), KY, (x, y, z + q * s)) for q in (.125, -.155)]
    if e: lamp((x, y - .2, z), e, size=.12)
def dagangan(jenis, y=-.62, z=.95):
    if jenis == 'buah':
        for bx, c in ((-.85, ('#c8541a', '#f59a3a')), (0, ('#8e1f1a', '#d84a34')), (.85, ('#5f8a24', '#b4cf4a'))):
            m = mat('bh' + c[0], *c, scale=5, rough=.35); put(cyl(.34, .27, .12, 18), WEAVE, (bx, y, z), smooth=True); [put(ico(2), m, (bx + U(-.22, .22), y + U(-.18, .16), z + .15 + U(0, .10)), sc=.085, smooth=True) for _ in range(17)]
    if jenis == 'toples':
        for i in range(6): x = -1.05 + i * .42; put(cyl(.13, .13, .32, 16), mat('tpl', '#9fc4c0', '#d8efe8', rough=.08), (x, y, z), smooth=True); put(cyl(.135, .135, .05, 16), MRH, (x, y, z + .32), smooth=True); [put(ico(1), KNG, (x + U(-.07, .07), y - .09 + U(-.04, 0), z + U(.05, .25)), sc=.05, smooth=True) for _ in range(9)]
    if jenis == 'topeng':
        for i in range(5):
            x = -1.0 + i * .5; m = [MRH, PTH, BRU, KNG, MRH][i]; put(sdf([ell((0, 0, 0), (.15, .07, .19)), cap((0, -.07, .0), (0, -.1, -.05), .025)], .03, .01), m, (x, -.55, 1.72)); [put(ico(2), PUPIL, (x + s_ * .055, -.615, 1.755), sc=(.032, .02, .022), smooth=True) for s_ in (-1, 1)]; put(sdf([cap((-.05, 0, 0), (.05, 0, 0), .014)], .01, .006), PUPIL, (x, -.625, 1.64))
        for i in range(4): put(sdf([ell((0, 0, .1), (.13, .1, .12)), cap((0, 0, .2), (0, 0, .3), .04, .06)], .03, .012), [BRU, KNG, MRH, PTH][i], (-.9 + i * .6, y, z))
def rangka_kios(jenis, w=1.62):
    for x in (-w + .08, w - .08):
        for y in (-.7, .75): put(cyl(.06, .055, 2.32, 10), BM, (x, y, 0), smooth=True)
    balok(-w + .02, w - .02, -.86, .1, .86, .94, PPN); [balok(-w + .06 + i * .31, -w + .06 + i * .31 + .29, -.84, -.78, .06, .86, PPN) for i in range(10)]
    balok(-w + .1, w - .1, .7, .74, 0, 2.2, WEAVE); dagangan(jenis); lampu(-.7, -.5, 2.02, 'b', .7, 16); lampu(.7, -.5, 2.02, 'b', .7, 16)
def kios(jenis='toples'): # atap papan, bisa diinjak; permukaan atas di z = 2.45
    rangka_kios(jenis); [balok(-1.78 + i * .356, -1.78 + i * .356 + .34, -1.0, .95, 2.35, 2.42 + U(-.01, .02), ATP) for i in range(10)]; balok(-1.8, 1.8, -1.06, -.98, 2.24, 2.45, KY); n = 14
    for i in range(n): x = -1.75 + 3.5 * (i + .5) / n; put(mesh('jb', [(x - .125, -1.09, 2.27), (x + .125, -1.09, 2.27), (x + .125, -1.10, 2.10), (x, -1.12, 1.98), (x - .125, -1.10, 2.10)], [(0, 1, 2, 3, 4)]), [BRU, PTH][i % 2])
def tenda(jenis='buah', a=None, b=None): # terpal menggembung yang memantul; puncak z = 2.45
    a, b = a or MRH, b or PTH; rangka_kios(jenis); n = 12
    for i in range(n):
        x0, x1 = -1.8 + 3.6 * i / n, -1.8 + 3.6 * (i + 1) / n; vv, ff = [], []
        for j in range(9):
            t = j / 8; y = -1.12 + 2.1 * t; z = 2.26 + .19 * math.sin(math.pi * min(1, .12 + t * .8)); s_ = lambda x: -.09 * (x / 1.8) ** 4; vv += [(x0, y, z + s_(x0)), ((x0 + x1) / 2, y, z + s_((x0 + x1) / 2) + .022), (x1, y, z + s_(x1))]
            if j: k = j * 3; ff += [(k - 3, k - 2, k + 1, k), (k - 2, k - 1, k + 2, k + 1)]
        k = len(vv); z = 2.26 + .19 * math.sin(math.pi * .12); xm = (x0 + x1) / 2; q = -.09 * (x0 / 1.8) ** 4; vv += [(x0, -1.13, z + q), (x1, -1.13, z + q), (x1, -1.15, z - .2 + q), (xm + .08, -1.16, z - .29 + q), (xm - .08, -1.16, z - .29 + q), (x0, -1.15, z - .2 + q)]; ff += [(k, k + 1, k + 2, k + 3, k + 4, k + 5)]; put(mesh('tnd', vv, ff), b if i % 2 else a, smooth=True)
def ayun(): # perahu ayun: geladak datar di z = 0
    P = []; n = 30
    for sd in (-1, 1):
        vv, ff = [], []
        for i in range(n + 1):
            t = i / n * 2 - 1; x = 1.62 * t; dl = .62 * (1 - abs(t) ** 2.6) + .05; up = .34 * abs(t) ** 4
            for j in range(6): q = j / 5; vv.append((x, sd * (.62 * (1 - abs(t) ** 3) + .03) * math.sqrt(max(0, 1 - q * q * .98)), .10 + up - (dl + up * .6) * q))
            if i: k = i * 6; ff += [(k - 6 + j, k - 5 + j, k + 1 + j, k + j) for j in range(5)]
        put(mesh('lam', vv, ff), PRH, smooth=True); pt = [np.array([1.62 * t, sd * (.62 * (1 - abs(t) ** 3) + .03), .10 + .34 * abs(t) ** 4]) for t in np.linspace(-1, 1, 26)]; put(sdf([cap(a, b, .035) for a, b in zip(pt, pt[1:])], .01, .014), KNG)
    [balok(-1.3 + i * .2, -1.3 + i * .2 + .185, -.55, .55, -.05, .0, PPN) for i in range(13)]; [lampu(-1.2 + i * .48, -.68, -.12 + .05 * abs(i - 2.5), 'mkh'[i % 3], .55, 0) for i in range(6)]
    for s_ in (-1, 1): put(sdf([cap((s_ * 1.6, 0, .42), (s_ * 1.72, 0, .72), .07, .05), cap((s_ * 1.72, 0, .72), (s_ * 1.55, 0, .86), .05, .02)], .04, .012), KNG)
    lamp((0, -1.3, .5), 16)
def rangka(): # penyangga perahu ayun; poros di z = 4.2
    for s_ in (-1, 1): batang((s_ * 1.9, .5, -4.6), (s_ * .10, .5, 4.2), .085, BSI); batang((s_ * 1.16, .45, -.9), (-s_ * 1.16, .45, -.9), .05, BSI); batang((s_ * .62, .45, 1.7), (-s_ * .62, .45, 1.7), .045, BSI)
    put(cyl(.24, .24, .5, 24), KNG, (0, .6, 4.2), (1.5708, 0, 0), smooth=True); put(cyl(.12, .12, .56, 18), MRH, (0, .62, 4.2), (1.5708, 0, 0), smooth=True)
    for s_ in (-1, 1): [lampu(s_ * (.24 + 1.66 * i / 9), .36, 3.9 - 7.9 * i / 9, 'mk'[i % 2], .5, 0) for i in range(7)]
    lamp((0, -.8, 3.6), 30)
def karung(x, y, z, s_=1): put(sdf([ell((x, y, z + .26 * s_), (.30 * s_, .24 * s_, .27 * s_)), cap((x, y, z + .46 * s_), (x + .03, y, z + .58 * s_), .06 * s_, .10 * s_)], .07, .016), GNI); put(sdf([cap((x - .05, y - .05, z + .49 * s_), (x + .06, y - .05, z + .49 * s_), .055 * s_)], .02, .014), MRH)
def gerobak():
    balok(-1.25, 1.15, -.55, .55, .62, .72, PPN); [balok(-1.25, 1.15, y0, y0 + .06, .72, .98, PPN) for y0 in (-.58, .52)]
    for s_ in (-1, 1): batang((1.1, s_ * .42, .68), (1.95, s_ * .34, .78), .04, BM)
    for y in (-.66, .66):
        P = [np.array([-.05 + .55 * math.cos(t), y, .55 + .55 * math.sin(t)]) for t in np.linspace(0, 6.2832, 40)]; put(sdf([cap(a, b, .05) for a, b in zip(P, P[1:])], .01, .018), KY); [batang((-.05, y, .55), (-.05 + .52 * math.cos(t), y, .55 + .52 * math.sin(t)), .028, PPN, 8) for t in np.linspace(0, 6.2832, 9)[:-1]]; put(cyl(.1, .1, .12, 14), BSI, (-.05, y + .06, .55), (1.5708, 0, 0), smooth=True)
    for x, y, z in ((-.9, -.2, .7), (-.35, -.25, .7), (.25, -.2, .7), (.78, -.22, .7), (-.65, .15, 1.1), (-.05, .05, 1.12), (.5, .1, 1.1), (-.35, .0, 1.5), (.2, .05, 1.5)): karung(x, y, z, 1.0)
    for x in (-1.15, 1.05): put(cyl(.035, .035, 1.5, 8), BM, (x, .45, .7), smooth=True); lampu(x, .38, 2.1, 'm', .8, 10)
    lamp((0, -1.6, 1.4), 34)
def gerobak5(): # Level 5: Raja berdiri di belakang gerobak, karung di depan
    global karung; asli = karung; karung = lambda x, y, z, s_=1: asli(x, y, z, s_) if x > -.1 else None; gerobak(); karung = asli
def gerobak0(): # Level 5 babak jaga: karung digambar satu-satu oleh game
    global karung; asli = karung; karung = lambda *a: None; gerobak(); karung = asli
def lampion(k): return lambda: (put(sdf([ell((0, 0, 0), (.19, .19, .17))], .01, .01), LMP[k]), [put(sdf([cap(a, b, .008) for a, b in zip(R_, R_[1:])], .004, .006), KY) for z in (-.09, 0, .09) for r_ in [math.sqrt(1 - (z / .17) ** 2) * .19] for R_ in [[np.array([r_ * math.cos(t), r_ * math.sin(t), z]) for t in np.linspace(0, 6.2832, 24)]]], put(cyl(.08, .08, .035, 14), KY, (0, 0, .15)), put(cyl(.08, .08, .035, 14), KY, (0, 0, -.185)), [put(cyl(.007, .004, .14, 5), KNG, (U(-.03, .03), U(-.03, .03), -.32)) for _ in range(9)])
def roda(): # roda bianglala tanpa gerbong, dilihat dari depan
    for R_, r_ in ((3.0, .05), (2.55, .035)): P = [np.array([R_ * math.cos(t), 0, R_ * math.sin(t)]) for t in np.linspace(0, 6.2832, 73)]; [batang(a, b, r_, BSI, 6) for a, b in zip(P, P[1:])]
    for i in range(16): t = i / 16 * 6.2832; batang((0, 0, 0), (3 * math.cos(t), 0, 3 * math.sin(t)), .03, BSI, 6); [lampu(q * math.cos(t), -.12, q * math.sin(t), 'mkbh'[(i + j) % 4], .62, 0) for j, q in enumerate((1.1, 1.9, 2.55))]
    for i in range(32): t = (i + .5) / 32 * 6.2832; lampu(3.02 * math.cos(t), -.1, 3.02 * math.sin(t), 'km'[i % 2], .62, 0)
    put(cyl(.42, .42, .3, 28), KNG, (0, .1, 0), (1.5708, 0, 0), smooth=True); lampu(0, -.3, 0, 'm', 1.7, 0); lamp((0, -2.5, 0), 120, size=.8)
def gerbong(m): return lambda: (put(sdf([ell((0, 0, .18), (.36, .3, .26)), cap((-.2, 0, .1), (.2, 0, .1), .2)], .06, .016), m), balok(-.36, .36, -.3, .3, .34, .40, KNG), [put(cyl(.022, .022, .55, 6), BSI, (x, 0, .38), (0, -x * .9, 0)) for x in (-.3, .3)], put(frus(.44, .34, .08, .06, .2, .86), m), lampu(0, -.36, .22, 'b', .55, 5))
def kakiroda(): [batang((s_ * 1.7, .3, -3.9), (0, .3, 0), .09, BSI) for s_ in (-1, 1)]; batang((-1.0, .3, -2.3), (1.0, .3, -2.3), .06, BSI); [lampu(s_ * (.3 + i * .27), .15, -.7 - i * .62, 'mk'[i % 2], .6, 0) for s_ in (-1, 1) for i in range(5)]; lamp((0, -1.5, -2), 60)
def lat_p(film=False): # deret kios pasar malam di kejauhan
    def g():
        n = 11
        for i in range(n):
            x = -16.4 + i * 3.27 + U(-.3, .3); n0 = len(ALL); [tenda, kios, tenda][i % 3](['buah', 'toples', 'topeng'][int(R() * 3)], *([(MRH, PTH), (), (BRU, KNG)][i % 3])); M_ = Matrix.Translation((x, 12 + U(-.6, .9), -1.05)) @ Matrix.Rotation(U(-.22, .22), 4, 'Z') @ Matrix.Scale(U(.98, 1.2), 4)
            for o in ALL[n0:]:
                o.matrix_world = M_ @ o.matrix_world
                if o.type == 'LIGHT': o.data.energy *= 2.6
        for x in (-15, -6.2, 3.4, 11.6): # tenda besar kerucut di belakang
            z = -1; m1, m2 = (MRH, PTH) if x < 0 else (BRU, KNG); k = 16
            for i in range(k): a0, a1 = i / k * 6.2832, (i + 1) / k * 6.2832; p_ = lambda r_, a, h: (x + r_ * math.cos(a), 17 + r_ * math.sin(a), z + h); put(mesh('krc', [p_(2.7, a0, 0), p_(2.7, a1, 0), p_(2.6, a1, 2.5), p_(2.6, a0, 2.5), p_(2.95, a0, 2.4), p_(2.95, a1, 2.4), p_(.9, a1, 4.1), p_(.9, a0, 4.1), p_(.03, 0, 5.7)], [(0, 1, 2, 3), (4, 5, 6, 7), (7, 6, 8)]), m1 if i % 2 else m2, smooth=False)
            lamp((x, 13.6, 2.2), 260, size=.6); put(mesh('bdr', [(x, 17, 4.6), (x, 17, 5.5), (x + .9, 17, 5.2)], [(0, 1, 2)]), KNG)
        for x in (-12.9, -3.4, 7.2, 15.4): kelapa(x, U(15, 18), U(5, 6), -1.1, sc=1.0)
        T_ = [-18, -13.2, -8.4, -3.6, 1.2, 6, 10.8, 15.6]
        for i, x in enumerate(T_): # tiang & untaian lampu
            put(cyl(.06, .05, 5.0, 8), BM, (x, 10.2, -1.1), smooth=True); x1 = x + 4.8 if i < 7 else 18
            for k in range(9): t = (k + .5) / 9; lampu(x + (x1 - x) * t, 10.2, 3.8 - 1.0 * 4 * t * (1 - t), 'mkbkh'[(k + i) % 5], .85, 0)
            lamp(((x + x1) / 2, 9.4, 2.6), 70, size=.4)
    rep(g); put(frus(60, 3, 60, 3, 1.2, -2.2), DIRT, (0, 12, 0))
def benda_(nm, fn, box, ppu, pitch=7, seed=3): random.seed(seed); reset(); GREEN.clear(); BUILD.clear(); LIT.clear(); fn(); [ALL.append(o) for o in GREEN + BUILD if o not in ALL]; print(nm, len(ALL), round(shoot(f'benda/{nm}', *box, ppu, SPPX, pitch)), 'dtk', flush=True)
KEY[0].data.energy = 5
if Q == 'benda':
    KB = (-1.95, 1.95, -.15, 2.75)
    for nm, fn, box, ppu in (('kios', kios, KB, 130), ('kios2', lambda: kios('topeng'), KB, 130), ('tenda', tenda, KB, 130), ('tenda2', lambda: tenda('toples', BRU, KNG), KB, 130), ('ayun', ayun, (-1.95, 1.95, -.75, 1.0), 130), ('rangka', rangka, (-2.1, 2.1, -4.7, 4.6), 90), ('gerobak', gerobak, (-1.9, 2.1, -.12, 2.5), 150), ('gerobak5', gerobak5, (-1.9, 2.1, -.12, 2.5), 200), ('gerobak0j', gerobak0, (-1.9, 2.1, -.7, 2.6), 130), ('karungj', lambda: karung(0, 0, 0), (-.42, .42, -.3, .75), 130), ('karung', lambda: karung(0, 0, 0), (-.40, .40, -.06, .74), 170), ('lampm', lampion('m'), (-.26, .26, -.48, .22), 130), ('lampk', lampion('k'), (-.26, .26, -.48, .22), 130), ('lamph', lampion('h'), (-.26, .26, -.48, .22), 130), ('roda', roda, (-3.25, 3.25, -3.25, 3.25), 72), ('gerbong', gerbong(MRH), (-.55, .55, -.15, 1.15), 80), ('gerbong2', gerbong(BRU), (-.55, .55, -.15, 1.15), 80), ('kakiroda', kakiroda, (-2, 2, -3.95, .3), 60)):
        if ya(nm): benda_(nm, fn, box, ppu, 0 if nm in ('roda', 'gerbong', 'gerbong2', 'kakiroda') else 35 if nm.endswith('j') else 7)
if Q == 'latar': S.view_settings.exposure = .9; random.seed(4); reset(); lat_p(); print('p', len(ALL), round(shoot('latar/p', -18, 18, -1.6, 7.7, 60, SPPX, 4)), 'dtk', flush=True)
if Q == 'film': # latar adegan: kamera perspektif, buram di kejauhan seperti lensa film
    C_ = CAM.data; C_.type = 'PERSP'; C_.lens = 52; C_.dof.use_dof = True; C_.dof.aperture_fstop = .32; C_.dof.focus_distance = 5.2; S.render.resolution_x, S.render.resolution_y = 1440, 648; S.cycles.samples = int(os.environ.get('SPP', 48)); S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; BL = BG.inputs[0], BG.inputs[1]
    def tanah_(): put(frus(60, 14, 60, 14, 1, -1.02), MOSS, (0, 12, 0)); grass_strip(-9, 9, 3.5, 9, 9000, .3)
    def desa(): lat_c(); [lamp((x, 9.0, 1.2), 150, size=.3) for x in (-8, -3.2, 1.2, 5)]; bukit(34, 0, 4, 8.1, FOR, fr=.045, ridge=False, dep=9)
    def bambu_():
        tanah_()
        for i in range(120): x, y = U(-11, 11), U(5.5, 16); h = U(7, 10); batang((x, y, 0), (x + U(-.5, .5), y, h), U(.05, .085), BM, 8); [put(LB[int(R() * 4)], None, (x + U(-.7, .7), y - .1, U(1.2, h)), (0, 0, R() * 6), U(.3, .55)) for _ in range(9)]
        for x in (-5, -2.4, 3.2, 6): pisang(x, U(5, 7), U(1.1, 1.6))
        lamp((-4.5, 4.6, 2.2), 420, size=.3); [lamp((x, y, 3.4), 900, (.40, .78, 1), size=.8) for x, y in ((5, 8), (-1, 12), (1.5, 17))]; lamp((3.6, 5.2, 1.4), 90, size=.2)
    def pasar_(): tanah_(); lat_p(); [lamp((U(-12, 12), U(9, 11), U(1, 3.4)), 40, size=.1) for _ in range(12)]
    def sawah(): # jejak kaki raksasa di sawah: petunjuk Bab 2
        AIR = mat('airs', '#5a4a52', rough=.06, spec=.9); LPR = mat('lpr', '#2a1c12', '#4e3622', scale=5, bump=.8, rough=.55); put(frus(60, 40, 60, 40, 1, -1.09), AIR, (0, 20, 0)) # air tergenang
        jj = [(0, -.75, .56, .62), (.06, .15, .66, .85)] + [(-.66 + i * .37, 1.66 - .085 * abs(i - .7) ** 1.6, (.215, .155, .145, .135, .12)[i], (.27, .21, .19, .175, .155)[i]) for i in range(5)]
        dl = lambda x, y: min(math.hypot((x - a) / c, (y - 7.9 - b) / d) for a, b, c, d in jj)
        nx, ny = 460, 330; V_ = []
        for j in range(ny):
            for i in range(nx): x, y = -9 + i * .039, 2.2 + j * .039; q = dl(x, y); h = .09 * noise.noise(Vector((x * .8, y * .8, 3))) + .035 * noise.noise(Vector((x * 4, y * 4, 1))) + .02; h += .10 * math.exp(-((q - 1.17) / .09) ** 2); h -= .40 * min(1, max(0, (1.03 - q) * 9)); V_.append((x, y, h - .10))
        put(mesh('lumpur', V_, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]), LPR, smooth=True)
        PD = [mat(f'pd{i}', c, rough=.7) for i, c in enumerate(('#3f7a2c', '#5a9a3a', '#7ab048'))]; vv, ff = [[], [], []], [[], [], []]
        for ry in np.arange(2.8, 15, .52):
            for rx in np.arange(-9, 9, .40):
                x, y = rx + U(-.06, .06), ry + U(-.06, .06)
                if y < 15 and dl(x, y) < 1.55: continue
                for _ in range(11): g = int(R() * 3); a, H = U(-.35, .35), U(.32, .62); k = len(vv[g]); vv[g] += [(x - .010, y, -.1), (x + .010, y, -.1), (x + a * .35 + .007, y + a * .2, H * .6), (x + a * .35 - .007, y + a * .2, H * .6), (x + a, y + a * .4, H)]; ff[g] += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]
        for g in range(3): put(mesh('pdi', vv[g], ff[g]), PD[g])
        for x, y in ((-6.5, 17), (5.8, 18), (9, 21)): kelapa(x, y, U(5, 6), 0, sc=1.0)
        gubuk(); G_ = [o for o in ALL if o.type != 'LIGHT'][-1]
        bukit(34, 0, 4, 8.1, FOR, fr=.045, ridge=False, dep=9)
    for nm, fn, lt, kuat, matahari in (('lf_sawah', sawah, (.85, .48, .30), .9, (1, .62, .36)), ('lf_desa', desa, (.035, .10, .19), .7, (.55, .8, 1)), ('lf_bambu', bambu_, (.03, .08, .13), .6, (.5, .78, 1)), ('lf_fajar', desa, (.85, .42, .24), .9, (1, .62, .36)), ('lf_pasar', pasar_, (.05, .06, .16), .6, (.55, .65, 1))):
        if not ya(nm): continue
        random.seed(6); reset(); GREEN.clear(); BUILD.clear(); LIT.clear(); fn(); [ALL.append(o) for o in GREEN + BUILD if o not in ALL]; BL[0].default_value = (*lt, 1); BL[1].default_value = kuat; KEY[0].data.color = matahari; C_.dof.aperture_fstop = 2.2 if fn is sawah else .32; CAM.location, CAM.rotation_euler, C_.dof.focus_distance = ((-1.2, -9, .9), (math.radians(94), 0, 0), 9) if fn is desa else ((0, 1.0, 15.4), (math.radians(25), 0, 0), 17) if fn is sawah else ((0, -2.2, 1.55), (math.radians(93.5), 0, 0), 5.2); S.view_settings.exposure = .75; S.render.filepath = f'{OUT}/film_latar/{nm}'; os.makedirs(OUT + '/film_latar', exist_ok=True); t = time.time(); bpy.ops.render.render(write_still=True); print(nm, len(ALL), round(time.time() - t), 'dtk', flush=True)
