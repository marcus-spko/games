"""Level 6 Jejak di Sawah: pematang, lumpur, kerbau berjalan, orang-orangan sawah berputar, latar teras. python3 sawah.py [q|l|kerbau|orang|latar] ... · keluaran /home/claude/kt/sawah/"""
import sys, os; PL6 = sys.argv[1:]; sys.argv = ['x']
from buto import *
SPP = int(os.environ.get('SPP', 28)); PPU = float(os.environ.get('PPU', 110))
TNL = mat('tnl6', '#4a2d18', '#946238', scale=2.6, bump=.7, rough=.85); LPR = mat('lpr6', '#2e1d12', '#5e4028', scale=1.6, bump=.35, rough=.32); AIR6 = mat('air6', '#2c3438', '#4a4a44', scale=.8, bump=.05, rough=.06)
PTU = [mat(f'ptu{i}', a, b_, scale=1.2, rough=.6) for i, (a, b_) in enumerate((('#a8892a', '#ecd05c'), ('#86912c', '#d8c452'), ('#5f8a22', '#c4d350')))]
def rumpun_padi(x, y, z, H=.55, n=16):
    for g in range(3):
        vv, ff = [], []
        for i in range(n // 3 + 1):
            a = U(0, 6.28); L = U(.12, .34); h = H * U(.7, 1.15); k = len(vv); w = .011; c, s_ = math.cos(a), math.sin(a)
            for t in (0, .35, .7, 1): r = L * t ** 2; zz = h * (t - .32 * t ** 3); ww = w * (1 - .7 * t); vv += [(x + c * r - s_ * ww, y + s_ * r + c * ww, z + zz), (x + c * r + s_ * ww, y + s_ * r - c * ww, z + zz)]
            for t in range(3): ff.append((k + t * 2, k + t * 2 + 1, k + t * 2 + 3, k + t * 2 + 2))
        put(mesh('pdr', vv, ff), PTU[g])
def pematang(L, seed, dep=5.0):
    random.seed(seed); put(gumpal(L, dep, r=.3, seed=seed), TNL, (L / 2, .1, -dep / 2 - .02))
    put(mesh('ts', [(.03 + i / 40 * (L - .06), -.93 + j * .22, .03 * noise.noise(Vector((i * .35 + seed, j * .7, 0)))) for j in range(9) for i in range(41)], [(j * 41 + i, j * 41 + i + 1, (j + 1) * 41 + i + 1, (j + 1) * 41 + i) for j in range(8) for i in range(40)]), MOSS, (0, 0, .01), smooth=True)
    grass_strip(.02, L - .02, -1.0, -.72, int(L * 130), .15); grass_strip(.02, L - .02, -.7, 1.0, int(L * 150), .12)
    for i in range(int(L * 4.2)): rumpun_padi(U(.12, L - .12), U(.75, 1.25), -.04, U(.42, .6)) # padi di sisi belakang pematang
    for i in range(int(L * 1.6)): x = U(.15, L - .15); z = -U(.5, dep - .4); put(rockmesh(U(.06, .15), U(.05, .1), .1, R() * 50), ROCK[int(R() * 4)], (x, -1.22, z))
def lumpur(L, seed, dep=4.2):
    random.seed(seed); put(gumpal(L, dep, r=.12, seed=seed), LPR, (L / 2, .1, -dep / 2 - .05))
    V = [(i / 60 * L, -1.02 + j * .19, .035 * noise.noise(Vector((i / 60 * L * 1.7 + seed, j * .5, 0))) + .02) for j in range(12) for i in range(61)]; put(mesh('lps', V, [(j * 61 + i, j * 61 + i + 1, (j + 1) * 61 + i + 1, (j + 1) * 61 + i) for j in range(11) for i in range(60)]), LPR, smooth=True); put(frus(L / 2, 1.05, L / 2, 1.05, .01, .018), AIR6, (L / 2, 0, 0))
    for i in range(int(L * 2.4)): rumpun_padi(U(.15, L - .15), U(.55, 1.1), 0, U(.25, .42), 9)
    for i in range(int(L * 2)): x = U(.1, L - .1); put(ico(3), LPR, (x, U(-1.0, .4), .01), sc=(U(.08, .26), U(.05, .12), U(.02, .05)), smooth=True)
H_ = mat('krb6', '#332c2b', '#6e625c', scale=5, bump=.4, rough=.5); TN = mat('tndk6', '#2a241f', '#8d7f70', scale=10, kind='wave'); MK = mat('mk6', '#0a0706', rough=.08); LMP = mat('lmp6', '#4a3220', '#77543a', scale=4, bump=.4, rough=.5)
def kerbau6(t): # t 0..1 = satu langkah
    a = t * 6.2832; bb = .018 * math.sin(a * 2); hd = .035 * math.sin(a * 2 + 1)
    P = [ell((-.38, 0, .80 + bb), (.62, .37, .40)), ell((.36, 0, .84 + bb), (.52, .37, .40)), ell((-.05, 0, .74 + bb), (.7, .38, .36)), ell((.96, 0, .95 + hd), (.27, .2, .23)), cap((1.04, 0, .90 + hd), (1.32, 0, .74 + hd), .15, .12), cap((.55, 0, .95 + bb), (.9, 0, .95 + hd), .26, .2)]
    for x, y, ph in ((.55, .2, 0), (.62, -.2, .5), (-.70, .2, .75), (-.62, -.2, .25)):
        u = a + ph * 6.2832; f = .17 * math.sin(u); l = max(0, math.cos(u)) * .12; kx = x + f * .5 + (.05 if x > 0 else -.06); P += [cap((x, y, .62 + bb), (kx, y, .34 + l * .7), .135, .085), cap((kx, y, .34 + l * .7), (x + f, y, .05 + l), .085, .08)]
    P += [cap((.9, s_ * .16, 1.05 + hd), (.82, s_ * .42, 1.0 + hd + .02 * math.sin(a * 2)), .05, .03) for s_ in (-1, 1)]; tl = .18 * math.sin(a); P += [cap((-.97, 0, .95 + bb), (-1.08, tl * .3, .6), .035, .025), cap((-1.08, tl * .3, .6), (-1.06, tl, .4), .025, .05)]; put(sdf(P, .08, .02), H_)
    for s_ in (-1, 1): P_ = [np.array([.92 - .30 * k - .34 * math.sin(k * 1.6), s_ * (.10 + .5 * math.sin(k * 2.3)), 1.12 + hd + .07 * k + .34 * k ** 2.4]) for k in np.linspace(0, 1, 9)]; put(sdf([cap(p, q, .078 * (1 - i / 9.6), .078 * (1 - (i + 1) / 9.6)) for i, (p, q) in enumerate(zip(P_, P_[1:]))], .02, .012), TN); put(ico(2), MK, (1.10, s_ * .185, 1.0 + hd), sc=.034, smooth=True); put(ico(2), MK, (1.42, s_ * .05, .77 + hd), sc=(.02, .022, .018), smooth=True)
    random.seed(4); put(ico(3), MOSS, (-.05, 0, 1.17 + bb), sc=(.62, .24, .035), smooth=True) # lumut dan rumput di punggung = tanda boleh diinjak
    for i in range(26): rumpun_padi(U(-.6, .5), U(-.18, .18), 1.17 + bb, .12, 6)
    for i in range(9): put(ico(2), LMP, (U(-.8, .7), -U(.3, .37), U(.45, .75)), sc=(U(.05, .13), .04, U(.04, .1)), smooth=True)
JRM = mat('jrm', '#a57f2e', '#f0cf6a', scale=22, kind='wave', bump=.7, rough=.8); KRG = mat('krg', '#8a6b42', '#d6b884', scale=26, kind='wave', bump=.5, rough=.9); LRK = mat('lrk', '#26365a', '#c9bfa4', scale=9, kind='wave', bump=.2, rough=.8); BSI = mat('bsi', '#70777d', '#d5dbe0', scale=4, rough=.25); MNY = mat('mny', '#ff5a2a', emit=9); HT6 = mat('ht6', '#100805', rough=.6)
def orang(yaw):
    global_m = Matrix.Rotation(yaw, 4, 'Z'); n0 = len(ALL); random.seed(8) # menghadap -Y saat yaw 0
    put(cyl(.055, .05, 1.0, 10), KY, (0, 0, 0), smooth=True); put(cyl(.05, .045, 2.0, 10), KY, (-1.0, 0, 1.38), (0, 1.5708, 0), smooth=True)
    put(sdf([cap((0, 0, .85), (0, 0, 1.38), .27, .30), cap((0, 0, 1.4), (-.62, 0, 1.40), .19, .15), cap((0, 0, 1.4), (.62, 0, 1.40), .19, .15), ell((0, 0, .82), (.34, .27, .16))], .08, .02), LRK)
    for x, d in ((-.70, -1), (.70, 1)):
        for i in range(26): a = U(-.5, .5); put(strip([(x, U(-.06, .06), 1.40 + U(-.07, .07)), (x + d * .14, a * .12, 1.40 + a * .12), (x + d * U(.22, .34), a * .3, 1.38 + a * .32)], [.012, .010, .004], (0, 1, .3)), JRM)
    for i in range(70): a = U(0, 6.28); r = .26; put(strip([(math.cos(a) * r, math.sin(a) * r * .85, .86), (math.cos(a) * r * 1.3, math.sin(a) * r * 1.1, .68), (math.cos(a) * r * 1.4, math.sin(a) * r * 1.2, U(.42, .54))], [.016, .014, .004], (-math.sin(a), math.cos(a), 0)), JRM)
    put(sdf([ell((0, 0, 1.84), (.27, .26, .29)), cap((0, 0, 1.55), (0, 0, 1.7), .1, .12)], .06, .015), KRG); put(cyl(.13, .13, .05, 12), TALI, (0, 0, 1.58), smooth=True)
    for s_ in (-1, 1): put(ico(2), HT6, (s_ * .105, -.225, 1.88), (0, s_ * .5, 0), (.075, .04, .06), smooth=True); put(ico(2), MNY, (s_ * .105, -.255, 1.875), (0, s_ * .5, 0), (.045, .03, .028), smooth=True)
    put(sdf([cap((-.13, -.225, 1.70), (-.05, -.255, 1.735), .018), cap((-.05, -.255, 1.735), (.05, -.255, 1.735), .018), cap((.05, -.255, 1.735), (.13, -.225, 1.70), .018)], .01, .008), HT6); [put(cyl(.007, .007, .09, 5), HT6, (x, -.26, 1.68)) for x in (-.09, -.03, .03, .09)]
    put(frus(.02, .02, .52, .52, .001, 2.02) if False else cyl(.50, .02, .30, 28), IJ, (0, .02, 1.99), (.08, 0, 0), smooth=False); [put(cyl(.505 - .16 * k, .50 - .16 * k, .012, 28), TALI, (0, .02 - .008 * k, 1.99 + .1 * k), (.08, 0, 0)) for k in range(3)]
    P_ = [np.array([.80 + .02 * math.cos(k), -.04 - .34 * math.sin(k * 1.0), 1.42 + .34 * (1 - math.cos(k)) + .1 * k]) for k in np.linspace(0, 2.2, 9)]; put(cyl(.028, .028, .3, 8), KY, (.80, -.03, 1.18), smooth=True); put(sdf([cap(p, q, .045 * (1 - i / 9.4), .045 * (1 - (i + 1) / 9.4)) for i, (p, q) in enumerate(zip(P_, P_[1:]))], .02, .010), BSI) # arit
    put(ico(2), PNT, (0, .285, 1.18), sc=(.17, .03, .17), smooth=True) # tambalan merah di punggung: titik lemah
    for o in ALL[n0:]: o.matrix_world = global_m @ o.matrix_world
def lat_s(): # teras sawah menguning
    random.seed(12); w_ = lambda x, n: .5 * math.sin(x / PER * 6.2832 * 2 + n * 1.7) + .3 * math.sin(x / PER * 6.2832 * 3 + n * 2.9); D_ = 1.75
    def g():
        for n in range(7):
            y0 = 9.4 + n * D_; z = -1.15 + n * .36; V, F = [], []; N = 120
            for i in range(N + 1): x = -18 + PER * i / N; e = y0 + w_(x, n); V += [(x, e - .12, z - .42), (x, e, z), (x, e + D_ + 1.4, z)]; F += [(3 * i - 3, 3 * i, 3 * i + 1, 3 * i - 2), (3 * i - 2, 3 * i + 1, 3 * i + 2, 3 * i - 1)] if i else []
            put(mesh('trs', V, F), MOSS if n % 2 else TNL); vv, ff = [[], [], []], [[], [], []]
            for i in range(1500):
                x = U(-18, 18); y = y0 + w_(x, n) + U(.1, D_ + .3); g_ = int(R() * 3) if n != 2 else 2; H = U(.24, .42); a = U(-.5, .5); w = .035; k = len(vv[g_]); vv[g_] += [(x - w, y, z), (x + w, y, z), (x + a * H + w * .6, y, z + H * .8), (x + a * H * 1.5, y, z + H)]; ff[g_].append((k, k + 1, k + 2, k + 3))
            for k in range(3): put(mesh('pds', vv[k], ff[k]), PTU[k])
        for x in (-15.5, -4.2, 7.6): kelapa(x, 21.5, U(4.6, 5.6), .9, sc=U(.8, 1))
        for x, y, z in ((-9, 13.4, -.5), (12.4, 17, .28)): n0 = len(ALL); gubuk(); [setattr(o, 'matrix_world', Matrix.Translation((x, y, z)) @ Matrix.Scale(.9, 4) @ o.matrix_world) for o in ALL[n0:]]
        for x, y, z in ((1.5, 11.4, -.72), (15.2, 13, -.4)): n0 = len(ALL); kerbau6(.2); [setattr(o, 'matrix_world', Matrix.Translation((x, y, z)) @ Matrix.Scale(.8, 4) @ o.matrix_world) for o in ALL[n0:]]
        for i in range(9): x = U(-18, 18); pohon(x, 22.5, .9, U(.8, 1.3))
    rep(g); put(frus(60, .5, 60, .5, 1.2, -2.4), TNL, (0, 9, 0))
if __name__ == '__main__':
    ya = lambda n: not PL6 or n in PL6
    if ya('q'): [(reset(), pematang(L, 31 + i * 5), print('q', i, round(shoot(f'sawah/q{i}', -.35, L + .35, -4.4, .9, PPU, SPP, 7)), flush=True)) for i, L in enumerate([2.4, 4, 7, 12])]
    if ya('l'): [(reset(), lumpur(L, 51 + i * 5), print('l', i, round(shoot(f'sawah/l{i}', 0, L, -3.4, .5, PPU, SPP, 7)), flush=True)) for i, L in enumerate([2.4, 4, 7, 12])]
    if ya('kerbau'): [(reset(), kerbau6(i / 12), print('kerbau', i, round(shoot(f'sawah/kerbau{i:02d}', -1.3, 1.6, -.05, 1.75, PPU * 1.1, SPP, 7)), flush=True)) for i in range(12)]
    if ya('orang'): [(reset(), orang(math.radians(-62 + (62 + 118) * i / 11)), print('orang', i, round(shoot(f'sawah/orang{i:02d}', -1.25, 1.25, -.05, 2.45, PPU * 1.1, SPP, 7)), flush=True)) for i in range(12)]
    if ya('latar'): S.view_settings.exposure = .9; random.seed(12); reset(); GREEN.clear(); BUILD.clear(); LIT.clear(); lat_s(); print('latar', len(ALL), round(shoot('sawah/latar', -18, 18, -1.6, 8.4, 60, SPP, 4)), flush=True)
