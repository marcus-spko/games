"""Level 7 Hutan Bambu: tanah hutan, hutan bambu berlapis, bambu raksasa, bambu lentur, sulur, dahan. python3 bambu.py [g|jauh|tengah|raksasa|lentur|sulur|dahan|potong] ... · keluaran /home/claude/kt/bambu/"""
import sys, os; PL7 = sys.argv[1:]; sys.argv = ['x']
from sawah import *
SPP = int(os.environ.get('SPP', 28)); PPU = float(os.environ.get('PPU', 110))
TNH = mat('tnh7', '#2a2018', '#64503a', scale=2.4, bump=.75, rough=.9); AKR = mat('akr7', '#3a2c1e', '#7d6446', scale=6, kind='wave', bump=.5, rough=.8)
SRS = [mat(f'srs{i}', a, b_, scale=1.5, rough=.7) for i, (a, b_) in enumerate((('#6d5a2a', '#b89a52'), ('#4f4a22', '#8c8440'), ('#7a4a22', '#b87c42')))]
HB = [mat(f'hb{i}', a, b_, scale=2.2, bump=.12, rough=.35) for i, (a, b_) in enumerate((('#3f6a2c', '#8fb64a'), ('#557a30', '#b4c65c'), ('#2f5a34', '#6fa352')))]; BRG = mat('brg7', '#6a7a2e', '#c3c364', scale=1.3, bump=.18, rough=.38); RUA = mat('rua7', '#39401a', '#7a7a3a', scale=4, bump=.3, rough=.6); TLR = mat('tlr7', '#8a1f14', '#d8442c', scale=14, kind='wave', bump=.4, rough=.8)
SLR = mat('slr7', '#4a3a20', '#8f7a42', scale=9, kind='wave', bump=.7, rough=.75); DP = [mat(f'dp7{i}', a, b_, scale=2, rough=.45) for i, (a, b_) in enumerate((('#2c6a2a', '#76b83e'), ('#3f8030', '#a2cf52')))]
def titik(P, r0, r1, m, seg=10): # batang mengikuti titik-titik
    n = len(P) - 1
    for i in range(n): a, b_ = Vector(P[i]), Vector(P[i + 1]); d = b_ - a; o = put(cyl(r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, d.length * 1.03, seg), m, a, smooth=True); o.matrix_world = Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
def daun(x, y, z, a, L=.3, w=.035, m=None, jt=.5): # daun bambu lancip menjuntai
    c, s_ = math.cos(a), math.sin(a); vv = []; tw = U(-.6, .6)
    for t, q in ((0, .3), (.3, 1), (.65, .75), (1, .02)): xx = x + c * L * t; zz = z + s_ * L * t - jt * L * t * t; yy = y + tw * .2 * L * t; vv += [(xx - s_ * w * q, yy, zz + c * w * q), (xx + s_ * w * q, yy, zz - c * w * q)]
    return vv
def gugus(P, n, m, L=(.22, .42), w=.036, sebar=.35): # banyak daun dalam satu benda supaya cepat
    vv, ff = [], []
    for x, y, z in P:
        for _ in range(n): k = len(vv); vv += daun(x + U(-sebar, sebar), y + U(-.25, .25), z + U(-sebar, sebar) * .7, U(-2.6, .4), U(*L), w * U(.8, 1.2)); ff += [(k + 2 * i, k + 2 * i + 1, k + 2 * i + 3, k + 2 * i + 2) for i in range(3)]
    put(mesh('gg', vv, ff), m)
def batang(x, y, z, h, r, m, miring=0, ruas=.62): # satu batang bambu beruas
    put(cyl(r, r * .8, h, 14), m, (x, y, z), (0, miring, 0), smooth=True); k = ruas * .6
    while k < h: q = r * (1 - .2 * k / h); put(cyl(q * 1.13, q * 1.13, .035 + r * .12, 14), RUA, (x + math.sin(miring) * k, y, z + math.cos(miring) * k), (0, miring, 0), smooth=True); k += ruas * U(.9, 1.1)
def paku(x, y, z, sc=1): # tanaman paku
    for i in range(9):
        a = U(0, 6.28); L = U(.35, .6) * sc; vv, ff = [], []
        for j in range(9):
            t = j / 9; px, pz = L * t, L * (.9 * t - .85 * t * t); w = .11 * sc * math.sin(math.pi * min(1, .15 + .85 * t)) * (1 - t * .5)
            for sd in (-1, 1): k = len(vv); vv += [(px, 0, pz), (px + .035 * sc, 0, pz + .01), (px + .05 * sc, sd * w, pz - .03 * sc)]; ff.append((k, k + 1, k + 2))
        put(mesh('pk', vv, ff), DP[i % 2], (x, y, z), (U(-.3, .3), 0, a))
def lantai(L, seed, dep=5.0):
    random.seed(seed); put(gumpal(L, dep, r=.34, seed=seed), TNH, (L / 2, .1, -dep / 2 - .02))
    put(mesh('ts', [(.03 + i / 40 * (L - .06), -.93 + j * .22, .035 * noise.noise(Vector((i * .35 + seed, j * .7, 0)))) for j in range(9) for i in range(41)], [(j * 41 + i, j * 41 + i + 1, (j + 1) * 41 + i + 1, (j + 1) * 41 + i) for j in range(8) for i in range(40)]), MOSS, (0, 0, .01), smooth=True)
    grass_strip(.02, L - .02, -1.0, -.75, int(L * 70), .10); grass_strip(.02, L - .02, .3, 1.0, int(L * 80), .16)
    for g in range(3): gugus([(U(.1, L - .1), U(-.8, .6), .03) for _ in range(int(L * 5))], 1, SRS[g], (.14, .26), .026, .02) # serasah daun bambu kering
    for i in range(int(L * 6)): x = U(.05, L - .05); put(ico(2, .5), MOSS, (x, -1.02, -U(0, .5) * R()), sc=(U(.08, .24), .09, U(.05, .24)), smooth=True)
    for i in range(int(L * 2.6)): # akar menembus tebing
        x = U(.2, L - .2); P_ = [(x, -.95, U(-.3, -.05))]; [P_.append((P_[-1][0] + U(-.18, .18), -1.42 - U(0, .1), P_[-1][2] - U(.18, .4))) for _ in range(int(U(3, 7)))]; titik(P_, U(.04, .08), .012, AKR, 7)
    for i in range(int(L * 3)): put(rockmesh(U(.1, .3), U(.07, .2), .14, R() * 50), ROCK[int(R() * 4)], (U(.25, L - .25), -1.36, -U(.5, dep - .4)))
    for i in range(int(L * .55) + 1): paku(U(.2, L - .2), U(.75, 1.15), 0, U(.7, 1.1))
    for i in range(int(L * 1.3)): paku(U(.2, L - .2), -1.42, -U(.25, 2.6), U(.5, .95))
    for i in range(int(L * .6)): x = U(.3, L - .3); r = U(.045, .075); batang(x, U(1.0, 1.2), -.05, U(.18, .5), r, HB[int(R() * 3)], U(-.05, .05), .2) # tunggul bambu
def hutan(y0, y1, n, r, h, sd, z0=-1.5, daunan=1.0):
    random.seed(sd)
    def g():
        P = [[], [], []]
        for i in range(n):
            x = -18 + 36 * (i + U(-.35, .35)) / n; y = U(y0, y1); ln = U(-.09, .09); q = r * U(.7, 1.3); H = h * U(.85, 1.1); batang(x, y, z0, H, q, HB[i % 3], ln, U(.6, .95))
            for j in range(int(16 * daunan)): t = U(.42, 1); P[i % 3].append((x + math.sin(ln) * H * t + U(-.6, .6), y - U(-.2, .5), z0 + math.cos(ln) * H * t))
        for k in range(3): gugus(P[k], 7, DP[k % 2] if k < 2 else HB[2], (.3, .55), .045, .4)
        for i in range(int(n * .9)): paku(U(-18, 18), U(y0 - 1, y1), z0 + .05, U(1.2, 2.2))
        for i in range(int(n * .35)): before = set(bpy.data.objects); bush(U(-18, 18), U(y0, y1), U(.45, .85)); [(setattr(o, 'matrix_world', Matrix.Translation((0, 0, z0)) @ o.matrix_world), ALL.append(o)) for o in set(bpy.data.objects) - before]
    rep(g)
def raksasa7(H=10.6): # tegak lurus sumbu z; dipakai juga rebah sebagai jembatan
    random.seed(5); k = 0; r = .43
    while k < H - .05: h = min(U(.95, 1.2), H - k); q = r * (1 - .10 * k / H); put(cyl(q, q * .99, h, 30), BRG, (0, 0, k), smooth=True); put(cyl(q * 1.1, q * 1.1, .07, 30), RUA, (0, 0, k), smooth=True); put(cyl(q * 1.05, q * 1.05, .05, 30), BRG, (0, 0, k + .09), smooth=True); k += h
    for i in range(16): z = U(.2, H - .3); a = U(-2.4, -.7); put(ico(3), MOSS, (math.cos(a) * r * .95, math.sin(a) * r * .95, z), sc=(U(.05, .14), .05, U(.08, .3)), smooth=True)
    for z in (H * .33, H * .62, H * .9): gugus([(U(-.42, .42), -.3, z + U(-.15, .15)) for _ in range(3)], 6, DP[0], (.25, .42), .045, .12)
    for z in (1.28, 1.40): put(cyl(r * 1.07, r * 1.07, .10, 30), TLR, (0, 0, z), smooth=True) # kain merah: titik tabrak
def lentur7(k): # k 0 tertekan … 1 melengkung penuh: tiga bilah bambu di antara dua tunggul
    random.seed(3); t0 = .12 + .42 * k
    for y in (-.24, 0, .24): P_ = [(-.78 + 1.56 * i / 14, y, .10 + t0 * math.sin(math.pi * i / 14)) for i in range(15)]; titik(P_, .075, .075, HB[1] if y else BRG, 12); [put(cyl(.088, .088, .04, 12), RUA, P_[i], (0, 1.57 - math.cos(math.pi * i / 14) * t0 * 1.8, 0), smooth=True) for i in (3, 7, 11)]
    for x in (-.8, .8): batang(x, -.1, -.1, .42, .13, HB[0], -.12 * x, .24); put(cyl(.15, .15, .09, 14), TALI, (x, -.1, .12), smooth=True)
    P_ = [(-.26 + .52 * i / 8, 0, .10 + t0 * math.sin(math.pi * (i / 8 * .333 + .333)) + .085) for i in range(9)]; put(mesh('kn', [(x, y, z) for x, _, z in P_ for y in (-.36, .36)] + [(x, -.37, z - .16) for x, _, z in P_], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(8)] + [(2 * i, 2 * i + 2, 19 + i, 18 + i) for i in range(8)]), TLR, smooth=True)
    gugus([(-.9, -.1, .3), (.9, -.1, .3)], 7, DP[1], (.18, .32), .035, .1)
def sulur7(L=4.6): # puncak di z=0, ujung bawah z=-L; gelang pegangan di ujung
    random.seed(9); N = 60
    for ph in (0, 2.1, 4.2): titik([(.055 * math.sin(i * .42 + ph), .055 * math.cos(i * .42 + ph), -(L - .5) * i / N) for i in range(N + 1)], .034, .034, SLR, 7)
    titik([(.17 * math.sin(a), 0, -L + .27 + .24 * math.cos(a)) for a in np.linspace(0, 6.2832, 25)], .055, .055, JRM, 10); put(cyl(.09, .09, .2, 14), TLR, (0, 0, -L + .46), smooth=True)
    for g in range(2): gugus([(U(-.05, .05), -.05, -U(.1, L - .8)) for _ in range(17)], 2, DP[g], (.16, .3), .06, .06)
def dahan7(): # bambu melengkung penuh daun, tempat sulur bergantung
    random.seed(11)
    for s_, m, z in ((-1, HB[0], 0), (1, HB[1], .1), (-1, BRG, .22)): titik([(s_ * (-3.0 + 6.0 * i / 16), .1 * s_, z + .55 - .5 * (i / 16) ** 1.0 - .55 * (1 - math.sin(math.pi * i / 16)) * .6) for i in range(17)], .11, .06, m, 12)
    put(cyl(.17, .17, .24, 14), TALI, (0, 0, .1), smooth=True)
    for g in range(3): gugus([(U(-2.9, 2.9), U(-.4, .4), .25 + U(-.35, .75)) for _ in range(34)], 6, DP[g % 2] if g < 2 else HB[2], (.28, .5), .05, .3)
def potong7(): random.seed(2); batang(0, 0, -.6, 1.2, .14, HB[1], 0, .5); gugus([(.1, -.1, .3)], 5, DP[1], (.18, .3), .035, .1)
if __name__ == '__main__':
    os.makedirs('/home/claude/kt/bambu', exist_ok=True); ya = lambda n: not PL7 or n in PL7; F = lambda n, fn, *b, ppu=PPU, spp=None: (reset(), fn(), print(n, len(ALL), round(shoot(f'bambu/{n}', *b, ppu, spp or SPP, 7)), flush=True))
    if ya('raksasa'): F('raksasa', raksasa7, -.95, .95, -.05, 10.6)
    if ya('lentur'): [F(f'lentur{i}', lambda: lentur7(k), -1.3, 1.3, -.1, 1.15) for i, k in enumerate((.35, .0, 1.0, .7))]
    if ya('sulur'): F('sulur', sulur7, -.55, .55, -4.7, .1)
    if ya('dahan'): F('dahan', dahan7, -3.6, 3.6, -.9, 1.5)
    if ya('potong'): F('potong', potong7, -.45, .45, -.7, .7)
    if ya('g'): [F(f'g{i}', lambda: lantai(L, 71 + i * 5), -.35, L + .35, -4.4, .9) for i, L in enumerate([2.4, 4, 7, 12])]
    if ya('jauh') or ya('tengah'): S.view_settings.exposure = .9
    if ya('jauh'): F('jauh', lambda: hutan(17, 24, 62, .13, 12.5, 21, -1.3, .8), -18, 18, -1.6, 8.4, ppu=60)
    if ya('tengah'): F('tengah', lambda: hutan(9.5, 13, 25, .17, 12, 22, -1.5, .7), -18, 18, -1.6, 8.4, ppu=60)
