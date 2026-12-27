"""Seluruh Port Saffron gaya gelap: menara gong, pasar, halaman gudang, dermaga besar. Ukuran dan rintangan sama dengan lab/silent-gong/dunia.js.
python3 kota_penuh.py lihat | panggang      Warna dipanggang sekali; cahaya tiap waktu disimpan terpisah supaya game bisa berpindah waktu dengan halus."""
import sys, os; MD = sys.argv[1] if len(sys.argv) > 1 else 'lihat'; WKT = sys.argv[2:]; sys.argv = ['kota.py', 'b']; os.environ.pop('WAKTU', None)
import textwrap; _k = open(os.path.dirname(os.path.abspath(__file__)) + '/kota.py').read(); _a = lambda p, q: _k[_k.index(p):_k.index(q)]
exec(_k[:_k.index('dermaga(-7.4')] + _a('def lapak(', 'lapak(-4.1') + _a('def untai(', 'untai((-5.9') + _a('def perahu(', 'DNP = ') + _a('def rumah(', 'B0 = [') + textwrap.dedent(_a('        def lebur(', '        P = [lebur(')).replace('L, nama, arah=True', 'L, nama, dg, arah=True'))
BAG = {n: [] for n in ('menara', 'pasar', 'gudang', 'besar', 'jauhA', 'jauhB')}
def ke_bag(n): KEL[0] = BAG[n]
BATU = B('batu', .82, 0, .4); f_ = BATU.bising(2.2, 8, .65); g_ = BATU.bising(11, 6, .6); BATU.warna(BATU.camp(lin('#26282b'), lin('#54534e'), BATU.peta(f_, .30, .68))); BATU.lapis(lin('#7c776a'), BATU.peta(g_, .60, .76, 0, .6)); BATU.lapis(lin('#253019'), BATU.peta(BATU.bising(1.3, 6, .7), .52, .66, 0, .8)); BATU.lapis((.004, .004, .005, 1), BATU.peta(BATU.celah(.12), .15, .85, .85, 0)); BATU.relief(f_, .8, .03).relief(g_, .5, .008)
PRG = B('prg', .34, .0, .7); f_ = PRG.bising(7, 7, .7); PRG.warna(PRG.camp(lin('#4a3010'), lin('#a8752c'), PRG.peta(f_, .30, .62))); PRG.lapis(lin('#2f5a4c'), PRG.peta(PRG.bising(3.4, 7, .7), .56, .70, 0, .7)); PRG.lapis(lin('#d8a850'), PRG.peta(PRG.tepi(), .53, .60, 0, .9)); PRG.lapis((.004, .003, .003, 1), PRG.peta(PRG.celah(.08), .2, .85, .8, 0)); PRG.relief(f_, .4, .01)
KRM = polos('krm', '#8f8877', .35); KUAH = polos('kuah', '#8a5a1c', .15); DAUN = B('daun', .6, 0, .35); f_ = DAUN.bising(5, 5); DAUN.warna(DAUN.camp(lin('#1b2c16'), lin('#4a6428'), DAUN.peta(f_, .3, .7))); BIRU, KRL, MRL = kain('biru', '#28508a', '#142a4c'), kain('krl', '#94866a', '#5c503c'), kain('mrl', '#7c2a20', '#48140f')
def nyiur(x, z, h, ry=0, y=-.6, cond=.09):
    P = [(x + cond * h * (t ** 1.8) * math.cos(ry), y + h * t, z + cond * h * (t ** 1.8) * math.sin(ry)) for t in np.linspace(0, 1, 9)]; pipa(P, .105, GON, 8, 3); T_ = A(*P[-1])
    for i in range(13): bola(T_ + A(math.cos(i * 2.4) * .13, -.10 - .03 * (i % 3), math.sin(i * 2.4) * .13), .085, KX, n=1) if i < 5 else None
    for i in range(11):
        az = i * 2.4 + ry; L_ = U(1.5, 2.0); an = U(.25, .85); C = [T_ + A(math.cos(az) * L_ * t * math.cos(an * .4), L_ * (math.sin(an) * t - .95 * t * t), math.sin(az) * L_ * t * math.cos(an * .4)) for t in np.linspace(0, 1, 13)]; pipa([tuple(c) for c in C], .013, DAUN, 4, 1); sm = A(-math.sin(az), 0, math.cos(az)); V, F = [], []
        for j in range(1, 13):
            for s in (-1, 1): d = C[j] - C[j - 1]; d /= np.linalg.norm(d); lb = .42 * math.sin(min(1, j / 12 * 1.25 + .15) * 2.7) ** .8 + .06; u = C[j - 1]; k = len(V); V += [tuple(u), tuple(C[j]), tuple(C[j] + sm * s * lb + d * lb * .55 + A(0, -lb * .42, 0))]; F.append((k, k + 1, k + 2) if s > 0 else (k + 1, k, k + 2))
        me = bpy.data.meshes.new('dn'); me.from_pydata(V, [], F); taruh(me, DAUN)
def atapG(x, y0, z, w, d, rh, ov=.5, nb=7, m=None):
    HW, dz0 = w / 2 + ov, d / 2 + ov; lk = lambda u: .34 * abs(u) ** 2.6
    for sd in (1, -1):
        for j in range(nb): v0, v1 = j / nb, min((j + 1.22) / nb, 1.04); lembar(lambda u, v, v0=v0, v1=v1: (x + (2 * u - 1) * HW * (1 + .07 * (v0 + (v1 - v0) * v)), y0 + rh * (v0 + (v1 - v0) * v) + lk(2 * u - 1) * (.35 + .65 * (v0 + (v1 - v0) * v)) + .055 * (1 - v) + .016 * math.sin(u * w * 26), z + sd * dz0 * (1 - (v0 + (v1 - v0) * v))), max(20, int(w * 14)), 1, GTG, .03)
    pipa([(x + (2 * u - 1) * HW * 1.10, y0 + rh + .05 + lk(2 * u - 1), z) for u in np.linspace(0, 1, 11)], .075, GTG)
    for e in (-1, 1): lembar(lambda u, v: (x + e * w / 2, y0 + rh * .92 * v, z + (2 * u - 1) * (d / 2) * (1 - v)), 4, 4, m or DND[0], .04)
def lampu_tiang(x, z, h=1.95, arah=1): batang((x, 0, z), (x + .01, h, z), .045, KY, .036); batang((x, h - .06, z), (x + .30 * arah, h - .02, z), .024, KX); lampion(x + .30 * arah, h - .32, z, 1.05, .14)
def gelang_tali(x, z, y=.0): [pipa([(x + math.cos(t) * (.26 - .012 * k), y + .03 + k * .042, z + math.sin(t) * (.26 - .012 * k)) for t in np.linspace(k, k + 6.6, 20)], .024, TAL) for k in range(4)]
def jembatan(x0, x1):
    dermaga(x0, x1, -1.05, 1.05); n = max(2, round((x1 - x0) / 2)); X = [x0 + (x1 - x0) * i / n for i in range(1, n)]; [tiang(x, s * 1.18, .78, .085) for x in X for s in (-1, 1)]
    for s in (-1.18, 1.18): Q = [x0 + .05, *X, x1 - .05]; P = []; [P.extend([(a_, .62, s), ((a_ + b_) / 2, .46, s)]) for a_, b_ in zip(Q, Q[1:])]; pipa(P + [(Q[-1], .62, s)], .022, TAL)
def tepi(x0, x1, z, n, h=.42): [tiang(x0 + (x1 - x0) * i / n, z, h + U(-.02, .05)) for i in range(n + 1)]
def tali_tepi(X, z): [pipa([(a_, .30, z), ((a_ + b_) / 2, .02, z + .08), (b_, .30, z)], .024, TAL) for a_, b_ in X]
# ================= menara gong di pulau batu =================
ke_bag('menara'); r.seed(21)
for ring in range(3): # tebing batu
    for i in range(26 + ring * 3):
        t = i / (26 + ring * 3) * 6.283 + ring * .1; R1 = 5.0 + ring * .42; q = (-30.7 + math.cos(t) * R1 * 1.02, -.22 - ring * .34, math.sin(t) * (3.15 + ring * .42)); balok(q, (U(.9, 1.35), U(.42, .60), U(.7, 1.05)), BATU, .09, .10, ry=-t + 1.57 + U(-.2, .2), rx=U(-.1, .1), rz=U(-.08, .08))
balok((-30.6, -.36, 0), (9.0, .46, 5.9), BATU, .05, .04)
for i in range(17): # lantai batu pecah
    for j in range(11):
        x, z = -34.9 + i * .54 + .27 * (j % 2), -2.75 + j * .55
        if x < -26.1: balok((x, -.075 + U(-.010, .010), z), (.52 * U(.92, .99), .16, .53 * U(.92, .99)), BATU, .025, .016, ry=U(-.03, .03))
X_, Z_ = -32.6, -3.0
for lv in range(5): # kaki menara: susunan batu mengecil
    w, d = 3.7 - lv * .07, 3.3 - lv * .07
    for i in range(6):
        for s in (1, -1): x = X_ - w / 2 + (i + .5 + (.25 if lv % 2 else 0) - .125) * w / 6; ((abs(x - X_) > .52 or lv > 3 or s < 0) and balok((x, .15 + lv * .30, Z_ + s * (d / 2 - .20)), (w / 6 - .02, .29, .42), BATU, .03, .02))
        for s in (1, -1): balok((X_ + s * (w / 2 - .2), .15 + lv * .30, Z_ - d / 2 + .3 + (i + .5) * (d - .6) / 6), (.42, .29, (d - .6) / 6 - .02), BATU, .03, .02)
balok((X_, .75, Z_ + .9), (1.2, 1.4, .3), KG, .01); [balok((X_ + e * .52, .62, Z_ + 1.62), (.13, 1.24, .16), KX, .012) for e in (-1, 1)]; balok((X_, 1.27, Z_ + 1.62), (1.25, .14, .18), KX, .012); [balok((X_ - .36 + i * .24, .58, Z_ + 1.46), (.225, 1.12, .05), DND[3], .008, .004) for i in range(4)]
balok((X_, 1.60, Z_), (3.9, .16, 3.5), KX, .02)
for sx in (-1, 1): # tingkat dua: ruang penjaga
    for sz in (-1, 1): batang((X_ + sx * 1.35, 1.66, Z_ + sz * 1.15), (X_ + sx * 1.32, 3.6, Z_ + sz * 1.12), .10, KY)
balok((X_, 2.55, Z_), (2.5, 1.75, 2.0), KG, .01); n = 11
for i in range(n):
    u = -1.28 + (i + .5) * 2.56 / n
    if -.05 < u < .95: balok((X_ + u, 1.90, Z_ + 1.05), (2.56 / n - .012, .48, .05), DND[3], .008, .004); balok((X_ + u, 3.32, Z_ + 1.05), (2.56 / n - .012, .26, .05), DND[3], .008, .004)
    else: balok((X_ + u, 2.56, Z_ + 1.05), (2.56 / n - .012, 1.80, .05), DND[3], .008, .004)
balok((X_ + .45, 2.66, Z_ + 1.03), (.98, 1.04, .02), JDL, 0); [balok((X_ + e, 2.66, Z_ + 1.09), (.07, 1.12, .07), KX, .008) for e in (-.07, .97)]; [balok((X_ + .45, e, Z_ + 1.09), (1.16, .07, .09), KX, .008) for e in (2.13, 3.20)]; balok((X_ - .30, 2.66, Z_ + 1.20), (.05, 1.04, .46), DND[3], .008, ry=-.5)
for sx in (-1, 1): [balok((X_ + sx * 1.28, 2.56, Z_ - 1.0 + (i + .5) * .25), (.05, 1.8, .24), DND[3], .008) for i in range(8)]
[batang((X_ - 1.85 + i * .37, 1.68, Z_ + 1.68), (X_ - 1.85 + i * .37, 2.14, Z_ + 1.68), .022, KX, n=6) for i in range(11) if not 4 < i < 8]; batang((X_ - 1.85, 2.16, Z_ + 1.68), (X_ - .28, 2.16, Z_ + 1.68), .03, KX, n=6); batang((X_ + 1.05, 2.16, Z_ + 1.68), (X_ + 1.85, 2.16, Z_ + 1.68), .03, KX, n=6)
atapG(X_, 3.48, Z_, 3.0, 2.7, .62, .62, 6, DND[3]); balok((X_, 3.98, Z_), (2.5, .14, 2.2), KX, .02) # tingkat tiga: rumah gong terbuka
for sx in (-1, 1):
    for sz in (-1, 1): batang((X_ + sx * 1.08, 4.0, Z_ + sz * .92), (X_ + sx * 1.05, 6.05, Z_ + sz * .90), .085, KY)
    batang((X_ + sx * 1.08, 4.42, Z_ + .95), (X_ + sx * 1.08, 4.42, Z_ - .95), .03, KX, n=6)
batang((X_ - 1.1, 5.85, Z_ + .1), (X_ + 1.1, 5.85, Z_ + .1), .075, KX); atapG(X_, 5.98, Z_, 2.35, 2.05, 1.05, .62, 8, DND[3]); putar([(.05, 0), (.07, .1), (.03, .3), (.05, .42), (.005, .8)], PRG, (X_, 7.05, Z_), 10)
gp = [(.004, .20), (.10, .20), (.17, .17), (.20, .11), (.30, .09), (.50, .10), (.60, .115), (.70, .10), (.80, .03), (.83, -.05), (.82, -.16), (.76, -.16)]; putar(gp[::-1], PRG, (X_, 4.98, Z_ + .10), 40, rx=1.5708); [batang((X_ + s * .30, 5.70, Z_ + .10), (X_ + s * .30, 5.86, Z_ + .10), .02, TAL, n=6) for s in (-1, 1)]
lampu_tiang(-29.0, -2.55, 2.0); lampu_tiang(-26.6, 1.75, 1.9, -1); lampu_tiang(-34.6, 1.9, 1.9); tempayan(-34.4, 0, -1.6, .9); tempayan(-30.35, 0, -2.6, .8); karung(-34.6, 0, 1.2, .9, .4); nyiur(-36.6, -4.2, 5.0, 2.5); nyiur(-28.0, -5.0, 5.6, .6); nyiur(-29.4, -5.4, 4.3, 2.0)
jembatan(-26.2, -20.2); perahu(-22.8, -.62, -3.0, .30, DND[1], None, .95)
# ================= pasar terapung =================
ke_bag('pasar'); r.seed(8); dermaga(-20.2, -5.9, -3.45, 3.45); tepi(-20.0, -6.0, 3.58, 5); tepi(-20.0, -6.0, -3.62, 5, .40); tali_tepi([(-17.2, -14.4), (-11.6, -8.8)], 3.60)
lapak(-18.0, -2.45, MRH, PTH, (0, 1, 2, 3)); lapak(-14.5, -2.55, TLK, PTH, (4, 3, 1), 2.3); lapak(-10.4, -2.50, KNG, PTH, (2, 0, 4), 2.3)
tong(-18.6, 0, 2.8); tong(-18.0, 0, 3.0, .92); karung(-19.2, 0, 2.6, .95, .8); peti(-12.45, 0, -2.9, .55, .2); karung(-16.3, 0, -2.9, .9, 1.1); tempayan(-8.7, 0, -2.9, .95); tempayan(-8.3, 0, -2.5, .65); keranjang(-6.7, 0, -2.7, .26, BH[1], 14); peti(-7.3, 0, -3.0, .6, -.2); gelang_tali(-6.8, 2.9)
for x in (-19.9, -13.0, -6.1): batang((x, 0, -3.35), (x + .02, 3.25, -3.35), .062, KY, .048)
untai((-19.9, 3.2, -3.35), (-13.0, 3.2, -3.35), 5); untai((-13.0, 3.2, -3.35), (-6.1, 3.2, -3.35), 5)
perahu(-16.0, -.62, 5.6, .06, DND[3], None, 1.0); perahu(-9.6, -.62, 5.7, -.10, DND[2], None, 1.0); jembatan(-5.9, .1); perahu(-3.0, -.62, -3.3, .45, DND[1], KRL, .95); nyiur(-5.0, -5.2, 5.0, 1.2)
# ================= halaman gudang, dermaga kecil =================
ke_bag('gudang'); r.seed(31); dermaga(.1, 12.1, -3.65, 3.65); tepi(.2, 12.0, -3.80, 5, .40); [tiang(x, 3.78, .44) for x in (.2, 2.2, 7.9, 10.0, 12.0)]; dermaga(3.8, 6.0, 3.70, 9.65, .37); [tiang(x, z, .42) for z in (5.0, 7.0, 9.4) for x in (3.70, 6.10)]; tali_tepi([(.2, 2.2), (7.9, 10.0)], 3.80)
kx, kz = 2.2, -2.75 # kedai mi Nan
for dx in (-1.15, 1.15): batang((kx + dx, 0, kz + .55), (kx + dx, 1.95, kz + .55), .045, KY); batang((kx + dx, 0, kz - .55), (kx + dx, 2.30, kz - .55), .045, KY)
for i in range(8): balok((kx - 1.02 + i * .292, .36, kz + .44), (.275, .70, .05), DND[3], .008, .005)
balok((kx, .75, kz + .06), (2.45, .07, 1.02), PT, .014); [balok((kx + s * 1.14, .36, kz), (.05, .70, .85), DND[3], .008) for s in (-1, 1)]
putar([(.24, 0), (.31, .06), (.33, .20), (.33, .34), (.35, .36), (.31, .36), (.30, .27), (.01, .27)], BSI, (kx - .58, .79, kz + .02), 24); putar([(.295, 0), (.01, .002)], KUAH, (kx - .58, 1.065, kz + .02), 20)
for dx, dz in ((.12, .22), (.46, .26), (.80, .20), (.62, -.12)): putar([(.06, 0), (.10, .03), (.145, .10), (.135, .10), (.09, .045), (.01, .04)], KRM, (kx + dx, .79, kz + dz), 18); putar([(.118, 0), (.01, .004)], KUAH, (kx + dx, .862, kz + dz), 14)
[putar([(.10, 0), (.135, .05), (.14, .11), (.13, .11), (.01, .10)], GON, (kx + .95, .79 + i * .10, kz - .22), 16) for i in range(3)]
n = 9
for i in range(n): lembar(lambda u, v, i=i: (kx - 1.40 + 2.80 * (i + u) / n, 2.42 - .55 * v - .09 * math.sin(v * 3.14159), kz - .72 + 1.60 * v), 3, 10, MRH if i % 2 == 0 else PTH); lembar(lambda u, v, i=i: (kx - 1.40 + 2.80 * (i + u) / n, 1.87 - v * .20 * (.55 + .45 * math.sin(u * 3.14159) ** .6), kz + .885 + .016 * math.sin(u * 6 + i) * v), 6, 3, MRH if i % 2 == 0 else PTH)
batang((kx - 1.36, 1.90, kz + .60), (kx + 1.36, 1.90, kz + .60), .034, KX); lampion(kx - 1.22, 1.60, kz + .80, 1.1, .16); lampion(kx + 1.22, 1.60, kz + .80, 1.1, .16); [balok((kx - .7 + i * .7, .20, kz + 1.05), (.30, .05, .30), PT, .012) for i in range(0)]
peti(9.4, 0, -2.85, .9, .1); peti(10.3, 0, -2.9, .66, -.2); peti(9.48, .92, -2.85, .55, .5); tong(8.55, 0, -3.0); peti(11.1, 0, 2.8, .72, .3); peti(11.15, .73, 2.82, .48, -.2); tong(10.35, 0, 3.05, .95); karung(11.6, 0, 2.1, .85, .4); karung(6.2, 0, -3.05, 1.05, .4); karung(5.75, 0, -2.85, .9, 1.4); tempayan(7.2, 0, -3.0, .95); gelang_tali(.8, 3.1); tempayan(.75, 0, 2.5, .7)
for x in (.0, 6.0, 12.1): batang((x, 0, -3.72), (x + .02, 3.15, -3.72), .062, KY, .048)
untai((.0, 3.1, -3.72), (6.0, 3.1, -3.72), 4); untai((6.0, 3.1, -3.72), (12.1, 3.1, -3.72), 4)
def bendera(x, z, m): batang((x, -.3, z), (x, 1.35, z), .028, KY, n=8); lembar(lambda u, v: (x + .03 + .62 * u, 1.30 - .36 * v - .03 * u, z + .05 * math.sin(u * 5) * u), 8, 5, m, .006)
perahu(2.0, -.62, 6.0, 1.571, DND[1], None, .90); bendera(2.0, 7.35, MRL); perahu(7.75, -.62, 6.0, 1.571, DND[3], KRL, .90); bendera(7.75, 7.35, BIRU); perahu(7.8, -.62, 9.9, 1.571, DND[2], BIRU, .90); bendera(7.8, 11.2, KNG); [lampion(x, .02, z, .8, .0) for x, z in ((2.0, 5.1), (7.75, 5.1), (7.8, 9.0))]
jembatan(12.1, 18.1); perahu(14.9, -.62, -3.2, -.25, DND[3], KNG, .95); nyiur(13.2, -5.4, 5.2, .4)
# ================= dermaga besar =================
ke_bag('besar'); r.seed(47); dermaga(18.1, 33.5, -3.65, 3.65); tepi(18.2, 33.4, -3.80, 6, .40); tepi(18.2, 33.4, 3.78, 6, .46); [tiang(33.6, z, .55, .12) for z in (-2.4, 0, 2.4)]; tali_tepi([(20.73, 23.27), (28.33, 30.87)], 3.80)
peti(20.0, 0, -2.95, .9, .1); peti(19.1, 0, -3.05, .62, -.2); peti(19.95, .92, -2.95, .56, .45); tong(20.95, 0, -3.0, 1.05); tong(21.5, 0, -3.1, .9); peti(31.8, 0, 2.95, .72, -.2); tong(31.1, 0, 3.1); peti(31.7, 0, -2.9, .82, .2); peti(32.5, 0, -2.6, .55, .5); karung(30.8, 0, -3.05, 1.0, .6); karung(26.2, 0, -3.1, 1.0, .3); karung(26.7, 0, -2.95, .85, 1.3); gelang_tali(22.4, 3.05); gelang_tali(28.8, -3.05); keranjang(24.2, 0, -3.1, .27, GON if 0 else BH[1], 0)
for x in (18.2, 25.5, 32.8): batang((x, 0, -3.72), (x + .02, 3.05, -3.72), .066, KY, .05)
untai((18.2, 3.0, -3.72), (25.5, 3.0, -3.72), 5); untai((25.5, 3.0, -3.72), (32.8, 3.0, -3.72), 5); batang((29.4, 0, -3.45), (29.5, 4.2, -3.45), .10, KY, .08); batang((29.45, 3.9, -3.45), (31.6, 4.7, -3.2), .06, KX, .04); batang((29.45, 2.4, -3.45), (30.9, 4.42, -3.28), .04, KX); pipa([(31.6, 4.68, -3.2), (31.62, 3.6, -3.15), (31.6, 2.9, -3.15)], .018, TAL); karung(31.6, 2.35, -3.15, .8, .3) # derek barang
perahu(24.0, -.62, 5.9, .05, DND[1], None, 1.05); perahu(35.9, -.62, 2.6, 1.40, DND[2], KRL, 1.15)
# ================= rumah panggung di seberang air =================
r.seed(8)
for r_ in range(2):
    for i in range(18):
        x = -39.5 + i * 4.45 + r_ * 2.0 + U(-.35, .35); z = -8.3 - r_ * 5.2 + U(-.4, .4); ke_bag('jauhA' if x < -3 else 'jauhB')
        if r_ == 0 and (x < -25 or x > 28.5): continue
        rumah(x, z, U(2.6, 3.3), U(2.1, 2.4), U(1.45, 1.65) + r_ * .5, DND[r.randrange(4)], U(-.12, .12), .75 + r_ * .6, r_ == 0 or i % 2 == 0)
        if r_ == 0 and r.random() < .35: nyiur(x + 2.25, z - 1.2, U(4.6, 6.0), U(0, 6), -1.2)
WAKTU = dict(sore=((.50, .42, .62), .60, (-.80, .36, .52), (1, .60, .32), 4.2, 16, (1, .52, .20)), malam=((.05, .10, .20), .55, (.55, .85, -.62), (.52, .70, 1), 1.5, 44, (1, .50, .17)), siang=((.40, .60, .95), 1.0, (.42, .86, .46), (1, .94, .82), 5.6, 0, (1, .55, .25)), subuh=((.42, .50, .74), .62, (.80, .34, .50), (1, .70, .50), 3.2, 12, (1, .52, .20)))
def terangi(w):
    [bpy.data.objects.remove(o) for o in list(S.objects) if o.type == 'LIGHT']; lg, le, arah, wr, e, LE, LW = WAKTU[w]; langit(lg, le); cahaya('SUN', arah, wr, e, .03, (0, 0, 0)); [cahaya('POINT', (x, y, z + .24), LW, LE * k ** 2, .10) for x, y, z, k in LAMPU]
air = bpy.data.meshes.new('air'); air.from_pydata([(-90, -40, -.62), (90, -40, -.62), (90, 80, -.62), (-90, 80, -.62)], [], [(0, 1, 2, 3)]); ao = bpy.data.objects.new('air', air); S.collection.objects.link(ao); AR = B('air', .08, 0, .6); AR.warna(lin('#06131a')).relief(AR.bising(2.2, 4, .5, AR.koor((.6, 1.6, 1))), .35, .05); air.materials.append(AR.m)
print('benda', {k: len(v) for k, v in BAG.items()}, 'lampu', len(LAMPU), flush=True)
if MD == 'lihat':
    terangi(os.environ.get('W', 'sore')); K_ = [((-31.5, 3.6, 13.5), (-35.2, 3.7, -2), 40), ((-31.0, 6.6, 11.2), (-31.0, 1.5, 0), 34), ((-13, 6.6, 11.2), (-13, .75, 0), 34), ((5.6, 6.6, 13.2), (5.6, .75, 1.5), 34), ((26, 6.6, 11.2), (26, .75, 0), 34)]
    for i in ([int(q) for q in WKT] or range(len(K_))): kamera(*K_[i]); potret(f'kp_{i}.jpg', 960, 540, 16, 'AgX', 0)
if MD == 'panggang':
    import cv2, json; SPP = int(os.environ.get('SPP', 64)); UC = dict(menara=3072, pasar=3072, gudang=3072, besar=3072, jauhA=2048, jauhB=2048); UC = {k: 1024 for k in UC} if WKT else UC; UL = dict(menara=1280, pasar=1280, gudang=1280, besar=1280, jauhA=1024, jauhB=1024)
    dg = bpy.context.evaluated_depsgraph_get(); P = {}; [P.__setitem__(n, lebur(L, n, dg)) for n, L in BAG.items()]; [bpy.data.objects.remove(o) for L in BAG.values() for o in L]; json.dump([[round(float(q), 3) for q in p] for p in LAMPU], open(f'{OUT}/kp_lampu.json', 'w'))
    for n, (o, _) in P.items(): uv(o, 60, .0014)
    WKT or ekspor('kp_kota.glb', [q for p in P.values() for q in p]); W_ = {}
    for n, (o, _) in P.items():
        f = f'{OUT}/kp_{n}_c.png' if not WKT else f'{OUT}/kp_sementara.png'; c = panggang(o, 'DIFFUSE', UC[n], 3, 5, terang=False, nama=n + 'c'); cv2.imwrite(f, (np.clip(c, 0, 1)[..., ::-1] * 255 + .5).astype(np.uint8)); u = UC[n]; me = o.data; mi = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mi); ls = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_start', ls); q = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', q); q = q.reshape(-1, 2)[ls]; px = c[np.clip(((1 - q[:, 1]) * u).astype(int), 0, u - 1), np.clip((q[:, 0] * u).astype(int), 0, u - 1)]
        for k, sl in enumerate(o.material_slots): W_.setdefault(sl.material, []).append((px[mi == k].mean(0), (mi == k).sum())) if (mi == k).any() else None
    for m, L in W_.items(): # cahaya dihitung dengan warna rata-rata tiap bahan
        w = sum(a_ * n for a_, n in L) / sum(n for _, n in L); w = np.where(w <= .04045, w / 12.92, ((w + .055) / 1.055) ** 2.4); b = m.node_tree.nodes['Principled BSDF']
        for n in ('Base Color', 'Normal', 'Roughness'): [m.node_tree.links.remove(l) for l in list(b.inputs[n].links)]
        b.inputs['Base Color'].default_value = (*[float(x) for x in w], 1); b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Metallic'].default_value = 0
    S.cycles.sample_clamp_indirect = 3; S.cycles.max_bounces = 3; S.render.bake.margin = 3; S.cycles.samples = SPP; S.cycles.use_adaptive_sampling = False
    for w in WKT or ('malam', 'sore', 'subuh'):
        terangi(w)
        for n, (o, _) in P.items():
            u = UL[n]; im = bpy.data.images.new(n + w, u, u, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'
            for sl in o.material_slots: N = sl.material.node_tree.nodes; t = N.get('PANGGANG') or N.new('ShaderNodeTexImage'); t.name = 'PANGGANG'; t.image = im; N.active = t; t.select = True
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; t0 = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True); l = np.empty(u * u * 4, np.float32); im.pixels.foreach_get(l); np.save(f'{OUT}/kp_{n}_{w}.npy', l.reshape(u, u, 4)[::-1, :, :3].astype(np.float16)); bpy.data.images.remove(im); print('CAHAYA', w, n, round(time.time() - t0), 'dtk', flush=True)
    print('TAMAT', flush=True)
