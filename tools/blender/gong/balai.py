"""Balai kota (Finn bab 3): halaman bertingkat di luar, lalu ruang sidang dengan balok atap yang bisa diinjak. Dua tempat terpisah supaya HP hanya memuat satu.
python3 balai.py halaman|sidang lihat [nomor] | panggang      Lantai dan rintangan harus sama dengan lab/silent-gong/dunia.js"""
import sys, os; TP = sys.argv[1]; MB_ = sys.argv[2] if len(sys.argv) > 2 else 'lihat'; NB = sys.argv[3:]; SINI = os.path.dirname(os.path.abspath(__file__)); sys.argv = ['kantor.py', 'pakai']
_q = open(SINI + '/kantor.py').read(); _q = _q[:_q.index('# ============ gudang arsip')].replace('os.path.dirname(os.path.abspath(__file__))', repr(SINI)); exec(_q); MD = MB_
BAG = {n: [] for n in (('halaman', 'jauhC') if TP == 'halaman' else ('sidang', 'kuda'))}; LAMPU.clear(); r.seed(31)
UBN = B('ubn', .80, 0, .4); f_ = UBN.bising(2.6, 8, .65); g_ = UBN.bising(13, 6, .6); UBN.warna(UBN.camp(lin('#4b463e'), lin('#8a8070'), UBN.peta(f_, .30, .70))); UBN.lapis(lin('#2f3a22'), UBN.peta(UBN.bising(1.5, 6, .7), .58, .72, 0, .55)); UBN.lapis((.006, .006, .006, 1), UBN.peta(UBN.celah(.10), .15, .85, .8, 0)); UBN.relief(f_, .6, .02).relief(g_, .5, .006)
PLS = B('pls', .88, 0, .3); f_ = PLS.bising(1.6, 8, .65); g_ = PLS.bising(9, 6, .6); PLS.warna(PLS.camp(lin('#8d8068'), lin('#c0b294'), PLS.peta(f_, .28, .70))); PLS.lapis(lin('#5a4a36'), PLS.peta(g_, .62, .78, 0, .55)); PLS.lapis((.02, .016, .012, 1), PLS.peta(PLS.celah(.2), .2, .9, .75, 0)); PLS.relief(f_, .5, .015).relief(g_, .35, .005)
MRH, HTM = kain('mrh', '#8a2c22', '#4c140f'), polos('htm', '#1c1a1a', .6)
def ubin(x0, x1, z0, z1, y=0, s=.62, m=None):
    nx, nz = round((x1 - x0) / s), round((z1 - z0) / s)
    for j in range(nz):
        for i in range(nx): balok((x0 + (i + .5) * (x1 - x0) / nx, y - .06 + U(-.006, .004), z0 + (j + .5) * (z1 - z0) / nz), ((x1 - x0) / nx - .018, .12, (z1 - z0) / nz - .018), m or UBN, .014, .006, ry=U(-.006, .006))
def susunBatu(x0, x1, y0, y1, z, d=.34, t=.30, arah='x'): # dinding batu bata besar
    k = 0; y = y0
    while y < y1 - .02:
        h = min(t, y1 - y); u = x0 - U(0, .4)
        while u < x1: L = U(.45, .85); a, b = max(u, x0), min(u + L, x1); (b - a > .08) and balok(((a + b) / 2, y + h / 2, z + U(-.012, .012)) if arah == 'x' else (z + U(-.012, .012), y + h / 2, (a + b) / 2), ((b - a) - .014, h - .012, d) if arah == 'x' else (d, h - .012, (b - a) - .014), BATU if r.random() < .75 else UBN, .02, .012); u += L
        y += h
def pilar(x, z, y0, h, r_=.19): putar([(r_ * 1.55, 0), (r_ * 1.55, .16), (r_ * 1.2, .20), (r_ * 1.05, .28), (r_, h * .5), (r_ * .94, h - .30), (r_ * 1.15, h - .22), (r_ * 1.5, h - .14), (r_ * 1.5, h)], PLS, (x, y0, z), 18)
def panji(x, y, z, w=.72, h=2.3, m=None): # panji kota: kain panjang dengan lambang kunci di atas ombak
    batang((x - w / 2 - .10, y, z), (x + w / 2 + .10, y, z), .024, PRG); lembar(lambda u, v: (x + (u - .5) * w, y - h * v - (.16 * (1 - abs(2 * u - 1)) if v > .97 else 0), z + .035 + .035 * math.sin(u * 9 + v * 3) * (.2 + v)), 16, 18, m or MRH, .010); zf = z + .10
    putar([(.105, 0), (.105, .016), (.075, .016), (.075, 0)], PRG, (0, 0, 0), 20) if 0 else None; pipa([(x + .085 * math.cos(t), y - h * .34 + .085 * math.sin(t), zf) for t in np.linspace(0, 6.3, 17)], .017, PRG, 6); batang((x, y - h * .34 - .085, zf), (x, y - h * .34 - .42, zf), .017, PRG); [batang((x, y - h * .34 - d_, zf), (x + .10, y - h * .34 - d_, zf), .015, PRG) for d_ in (.32, .40)]; [pipa([(x - .20 + .40 * t, y - h * .60 - k * .09 + .028 * math.sin(t * 12.6 + k), zf + .01) for t in np.linspace(0, 1, 15)], .013, PRG, 5) for k in range(3)]
def bangku(x, z0, z1, y=0): # menghadap ke kanan
    balok((x, y + .46, (z0 + z1) / 2), (.40, .06, z1 - z0), PT, .014); balok((x - .20, y + .80, (z0 + z1) / 2), (.05, .34, z1 - z0), KG, .014); [balok((x + s * .13, y + .22, z), (.08, .44, .10), KX, .01) for s in (-1, 1) for z in (z0 + .18, z1 - .18)]; [balok((x - .20, y + .72, z), (.07, .60, .08), KX, .01) for z in (z0 + .10, z1 - .10)]
def pagar(x0, x1, z, y=0, h=.92, n=None, arah='x'):
    P = lambda t: (x0 + (x1 - x0) * t, y, z) if arah == 'x' else (z, y, x0 + (x1 - x0) * t); n = n or max(2, round(abs(x1 - x0) / .16)); u = (lambda w: (abs(x1 - x0) + .08, w, .09)) if arah == 'x' else (lambda w: (.09, w, abs(x1 - x0) + .08)); m = P(.5)
    balok((m[0], y + h, m[2]), u(.08), KX, .014); balok((m[0], y + .10, m[2]), u(.07), KX, .012)
    for i in range(n + 1): p = P(i / n); putar([(.020, 0), (.030, .10), (.016, .22), (.032, .40), (.016, .56), (.026, .70), (.020, h - .13)], PT, (p[0], y + .10, p[2]), 8) if 0 < i < n else balok((p[0], y + h / 2, p[2]), (.10, h + .06, .10), KX, .014)
# ================= halaman: alun-alun rendah x 0..6,2 ; tangga 6,2..8,2 ; teras tinggi 1,2 m x 8,2..16 =================
if TP == 'halaman':
    TG = 1.2; ke_bag('halaman'); balok((2.6, -.24, .15), (7.6, .2, 7.0), BATU, .01); balok((12.75, TG - .24, .1), (9.2, .2, 7.0), BATU, .01); ubin(-1.2, 6.2, -3.4, 3.7); ubin(8.25, 17.4, -3.4, 3.7, TG); susunBatu(-1.2, 6.3, -1.1, -.10, 3.72); susunBatu(6.2, 17.4, -1.1, TG - .10, 3.72)
    susunBatu(-3.4, -1.75, -.05, TG - .10, 8.12, arah='z'); susunBatu(1.95, 3.7, -.05, TG - .10, 8.12, arah='z'); balok((8.12, TG - .05, -2.58), (.42, .12, 1.68), UBN, .02); balok((8.12, TG - .05, 2.82), (.42, .12, 1.78), UBN, .02)
    ubin(6.2, 8.1, -3.4, -1.75); ubin(6.2, 8.1, 1.95, 3.7)
    for i in range(6): balok((6.37 + i * .333, .10 + i * .20 - .05 - .10 * i, .10), (.36, .10 + .20 * (i + 1), 3.66), UBN, .016, .004) if 0 else balok((6.37 + i * .333, (.20 * (i + 1)) / 2 - .05, .10), (.345, .20 * (i + 1) + .10, 3.66), UBN, .016, .004)
    for z in (-1.86, 2.06): # pipi tangga dan dua tungku perunggu
        P = [(6.05, .12), (8.15, TG + .12)]; [balok((6.2 + i * .333 + .16, (.20 * (i + 1) + .14) / 2, z), (.35, .20 * (i + 1) + .14, .24), BATU, .02, .006) for i in range(6)]; balok((6.08, .34, z), (.36, .70, .36), BATU, .03); putar([(.05, 0), (.14, .04), (.20, .14), (.22, .20), (.18, .20), (.02, .12)], PRG, (6.08, .70, z), 18); bola((6.08, .90, z), .055, API, (.8, 1.7, .8), 2); LAMPU.append((6.08, .98, z, .85))
    # muka balai: dinding plester di atas kaki batu, pilar, pintu besar, jendela tinggi, atap
    z0 = -3.75; susunBatu(8.0, 17.6, TG - .05, TG + .75, z0, .5)
    for a, b in ((8.0, 9.25), (10.55, 11.1), (13.1, 13.65), (14.95, 17.6)): balok(((a + b) / 2, TG + 2.35, z0), (b - a, 3.3, .40), PLS, .02)
    balok((12.8, TG + 4.1, z0), (9.6, 1.2, .40), PLS, .02); balok((12.8, TG + 3.62, z0 + .24), (9.8, .16, .20), KX, .02); balok((12.8, TG + 4.62, z0 + .26), (9.9, .20, .28), KX, .02)
    for x in (9.9, 14.3): # jendela tinggi berteralis
        balok((x, TG + 1.05, z0), (1.3, .62, .40), PLS, .02); [balok((x + s * .65, TG + 2.4, z0 + .16), (.12, 2.3, .22), KX, .014) for s in (-1, 1)]; [balok((x, TG + y, z0 + .16), (1.46, .12, .26), KX, .014) for y in (1.32, 3.52)]; [balok((x + d_, TG + 2.4, z0 + .10), (.045, 2.2, .045), HTM, .006) for d_ in (-.33, 0, .33)]; [balok((x, TG + y, z0 + .10), (1.24, .045, .045), HTM, .006) for y in (1.95, 2.75)]; balok((x, TG + 2.4, z0 - .30), (1.4, 2.4, .04), HTM, .004)
    for s in (-1, 1): # daun pintu tertutup
        for k in range(4): balok((12.1 + s * (.125 + k * .245), TG + 1.55, z0 + .10), (.235, 3.05, .10), DND[k % 2 * 3], .012, .003)
        [balok((12.1 + s * .50, TG + y, z0 + .17), (.98, .13, .05), HTM, .010) for y in (.45, 1.55, 2.7)]; putar([(.075, 0), (.085, .02), (.075, .04), (.055, .04), (.055, 0)], PRG, (0, -50, 0), 14); pipa([(12.1 + s * .20 + .075 * math.cos(t), TG + 1.42 + .085 * math.sin(t), z0 + .22) for t in np.linspace(0, 6.3, 15)], .014, PRG, 6)
        balok((12.1 + s * 1.08, TG + 1.6, z0 + .12), (.18, 3.25, .34), KX, .02)
    balok((12.1, TG + 3.26, z0 + .14), (2.5, .24, .40), KX, .02); putar([(.34, 0), (.36, .03), (.30, .05), (.12, .055), (.09, .09), (.004, .10)], PRG, (0, -60, 0), 24)
    [pilar(x, -2.95, TG, 3.5) for x in (8.75, 11.0, 13.2, 15.6)]; balok((12.2, TG + 3.62, -2.95), (7.9, .26, .42), KX, .02); atapG(12.4, TG + 4.55, -3.9, 9.0, 2.6, 1.9, .6, 8); atapG(12.2, TG + 3.72, -2.9, 7.7, .9, .55, .35, 3)
    panji(9.9 - 1.15 + .15, TG + 3.5, -2.72, .62, 2.1) if 0 else None; panji(8.75, TG + 3.25, -2.72, .46, 1.9); panji(15.6, TG + 3.25, -2.72, .46, 1.9)
    # perancah bambu di sudut kanan: jalan naik Finn
    BMB = polos('bmb', '#9a8748', .55)
    for x in (15.35, 16.95):
        for z in (-3.0, -2.1): batang((x, TG, z), (x + U(-.03, .03), TG + 4.9, z), .045, BMB)
    for k in range(5): y = TG + .55 + k * .92; [batang((15.1, y, z), (17.2, y + U(-.03, .03), z), .036, BMB) for z in (-3.0, -2.1)]; [batang((x, y + .05, -3.2), (x, y + .05, -1.9), .034, BMB) for x in (15.35, 16.95)]; [pipa([(x + .06 * math.cos(t), y + .03 * math.sin(t * 2), z + .06 * math.sin(t)) for t in np.linspace(0, 6.3, 9)], .014, TAL, 5) for x in (15.35, 16.95) for z in (-3.0, -2.1)]
    batang((15.35, TG + .1, -2.08), (16.95, TG + 2.9, -2.08), .032, BMB); [balok((16.15, TG + 2.45 + U(-.01, .01), -2.95 + i * .27), (1.9, .04, .24), PT, .008) for i in range(4)]; karung(16.4, TG, -1.4, .9, .4); keranjang(15.6, TG, -1.45, .24, KTS, 10)
    # sumur tua di alun-alun
    for ring in range(3):
        for i in range(11): t = i / 11 * 6.283 + ring * .28; balok((3.4 + math.cos(t) * .66, .14 + ring * .26, -1.55 + math.sin(t) * .66), (.24, .25, .36), BATU, .035, .02, ry=-t)
    putar([(.60, .20), (.02, .20)], HTM, (3.4, 0, -1.55), 18); [batang((3.4 + s * .78, 0, -1.55), (3.4 + s * .74, 1.9, -1.55), .06, KX) for s in (-1, 1)]; batang((2.52, 1.72, -1.55), (4.28, 1.72, -1.55), .055, KG); atapG(3.4, 1.86, -1.55, 1.5, .8, .5, .22, 3); pipa([(3.4, 1.70, -1.55), (3.4, 1.2, -1.55), (3.42, .95, -1.55)], .016, TAL, 5); putar([(.10, 0), (.13, .22), (.12, .22), (.09, .02)], KY, (3.42, .74, -1.55), 14)
    # papan pengumuman
    [batang((x, 0, -2.95), (x, 2.05, -2.95), .05, KX) for x in (-.05, 1.55)]; balok((.75, 1.38, -2.95), (1.66, 1.02, .05), KG, .008); balok((.75, 1.95, -2.92), (1.9, .08, .24), KX, .012, rx=.3); [balok((.28 + i * .31 + U(-.03, .03), 1.42 + U(-.12, .12), -2.912), (U(.20, .27), U(.30, .42), .008), KTS if i % 2 else KTS2, .002, rz=U(-.07, .07)) for i in range(4)]
    # kereta tahanan, peti, tanaman, bangku
    KRX, KRZ = 16.2, 2.55 # kereta tahanan di ujung teras, tidak menghalangi pandangan ke alun-alun
    balok((KRX, TG + .62, KRZ), (1.5, .10, .92), PT, .012); [balok((KRX + a_, TG + 1.12, KRZ + b_), (.05, .95, .05), HTM, .006) for a_ in np.linspace(-.7, .7, 6) for b_ in (-.42, .42)]; [balok((KRX, TG + 1.60, KRZ + b_), (1.52, .07, .07), KX, .01) for b_ in (-.42, .42)]
    for s in (-1, 1): pipa([(KRX + .40 * math.cos(t), TG + .40 + .40 * math.sin(t), KRZ + s * .56) for t in np.linspace(0, 6.3, 25)], .036, KX, 7); [batang((KRX, TG + .40, KRZ + s * .56), (KRX + .38 * math.cos(t), TG + .40 + .38 * math.sin(t), KRZ + s * .56), .018, KG) for t in np.linspace(0, 5.5, 8)]
    peti(9.2, TG, 2.75, .72, .12); tempayan(10.1, TG, 2.9, .9); tempayan(8.9, TG, -2.55, .8) if 0 else None; bendera(5.4, -3.0, MRH) if 0 else None; lampu_tiang(5.2, -2.95); lampion(11.0, TG + 2.75, -2.62, 1., .2); lampion(13.2, TG + 2.75, -2.62, 1., .2)
    balok((14.35, TG + .42, 2.85), (1.5, .08, .42), PT, .014); [balok((14.35 + s * .6, TG + .19, 2.85), (.14, .40, .34), BATU, .02) for s in (-1, 1)]
    # tembok rendah di belakang alun-alun, pohon, rumah kota
    susunBatu(-1.6, 8.0, -.1, .95, -3.85, .36); balok((3.2, 1.0, -3.85), (9.7, .12, .50), UBN, .02); ke_bag('jauhC'); nyiur(6.7, -5.0, 6.2, 2.4, -.2); nyiur(-1.6, -4.9, 5.4, .7, -.2)
    for i in range(6): rumah(-4.2 + i * 3.9 + U(-.3, .3), -8.0 - (i % 2) * 1.2, U(2.7, 3.3), 2.3, U(1.6, 2.0), DND[i % 4], U(-.10, .10), .9 + (i % 2) * .5, True) if not 9 < -4.2 + i * 3.9 < 17 else None
    [balok((-13 + i * 2.6, -.42 + U(-.03, .03), -5.4 - j * 2.3), (2.56, .5, 2.26), UBN if (i + j) % 3 else BATU, .04, .02) for i in range(17) for j in range(3)]
# ================= ruang sidang x 17..34, balok atap setinggi 3,5 m =================
else:
    ke_bag('sidang'); lantai(17.0, 30.2); balok((25.6, -.15, -.02), (17.4, .09, 7.1), KX, .01); balok((25.6, .0, -3.52), (17.3, .16, .16), KX, .01); balok((17.0, .03, 0), (.14, .16, 6.9), KX, .01); H_ = 5.0; zb = -3.62
    JD = [(20.2, 1.35), (23.35, 1.35), (26.5, 1.35), (29.65, 1.35)]
    n = round(17.2 / .9); balok((25.6, .42, zb), (17.3, .84, .26), KG, .012); [balok((17.4 + i * .86, .46, zb + .15), (.66, .52, .04), PT, .014) for i in range(20)]; balok((25.6, .88, zb + .10), (17.3, .09, .22), KX, .014)
    ed = [17.0] + [q for x, w in JD for q in (x - w / 2, x + w / 2)] + [34.2]
    for a, b in zip(ed[::2], ed[1::2]): balok(((a + b) / 2, (.92 + H_) / 2, zb), (b - a, H_ - .92, .22), PLS, .014)
    for x, w in JD:
        balok((x, 1.12, zb), (w, .40, .22), PLS, .012); balok((x, 4.68, zb), (w, .64, .22), PLS, .012); [balok((x + s * w / 2, 2.84, zb + .06), (.13, 3.2, .30), KX, .014) for s in (-1, 1)]; [balok((x, y, zb + .08), (w + .24, .12, .34), KX, .014) for y in (1.32, 4.36)]; [balok((x + d_, 2.84, zb), (.05, 3.0, .05), KX, .006) for d_ in (-.22, .22)]; [balok((x, y, zb), (w, .05, .05), KX, .006) for y in (2.1, 2.9, 3.7)]
    [balok((x, 2.5, zb + .20), (.26, 5.0, .24), KX, .02) for x in (17.15, 18.75, 21.75, 24.95, 28.05, 31.1, 34.0)]
    # dinding kiri dengan pintu ganda, dinding kanan di belakang meja hakim
    for z in np.arange(-3.4, 3.5, .30): balok((16.98, 2.5 if abs(z) > 1.0 else 3.95, z), (.08, 5.0 if abs(z) > 1.0 else 2.1, .29), DND[0 if int(z * 10) % 2 else 3], .008, .004) if z < 2.0 else None
    [balok((17.0, 1.45, z), (.16, 2.9, .16), KX, .014) for z in (-1.06, 1.06)]; balok((17.0, 2.92, 0), (.20, .18, 2.3), KX, .014); [balok((16.95, 1.42, s * .5), (.07, 2.8, .96), DND[1], .012) for s in (-1, 1)]; [pipa([(17.03, 1.35 + .07 * math.sin(t), s * .16 + .06 * math.cos(t)) for t in np.linspace(0, 6.3, 13)], .013, PRG, 6) for s in (-1, 1)]
    for z in np.arange(-3.45, 2.2, .30): balok((34.22, 2.5, z), (.08, 5.0, .29), KG if int(z * 10) % 2 else PT, .008, .003)
    # panggung hakim setinggi 0,5 m dan meja tinggi
    balok((32.2, .22, 0), (4.0, .44, 7.0), KG, .014); [balok((30.42 + i * .60, .47, 0), (.585, .06, 7.0), PT, .008) for i in range(7)]; balok((29.98, .12, .1), (.46, .25, 4.2), PT, .016)
    balok((32.0, 1.02, -.75), (.72, 1.02, 2.5), KG, .02); balok((31.96, 1.57, -.75), (.94, .09, 2.75), KX, .016); [balok((31.62, 1.02, -1.62 + i * .58), (.04, .74, .46), PT, .012) for i in range(4)]; balok((33.35, 1.25, -.75), (.12, 1.7, .95), KRP, .05); balok((33.42, 1.35, -.75), (.10, 1.95, 1.15), KX, .03)
    putar([(.035, 0), (.05, .02), (.028, .05), (.03, .12)], KY, (31.85, 1.62, -.1), 12); balok((31.95, 1.65, -1.05), (.34, .035, .46), KTS, .004); batang((31.8, 1.66, .05), (31.8, 1.66, .24), .035, KX); batang((31.8, 1.66, .14), (32.02, 1.66, .14), .016, KX); lilin(31.8, 1.62, -1.75, .16); lilin(31.8, 1.62, .42, .10)
    putar([(.62, 0), (.66, .03), (.60, .07), (.40, .055), (.22, .06), (.18, .12), (.04, .15), (.004, .15)], PRG, (0, -70, 0), 30); pipa([(34.12, 3.0 + .50 * math.sin(t), -.75 + .50 * math.cos(t)) for t in np.linspace(0, 6.3, 33)], .055, PRG, 8); pipa([(34.10, 3.18 + .12 * math.sin(t), -.75 + .12 * math.cos(t)) for t in np.linspace(0, 6.3, 17)], .03, PRG, 7); batang((34.10, 3.06, -.75), (34.10, 2.62, -.75), .03, PRG); [batang((34.10, y, -.75), (34.10, y, -.58), .026, PRG) for y in (2.66, 2.76)]; [pipa([(34.10, 2.50 - k * .10 + .03 * math.sin(t * 12.6 + k), -1.12 + .74 * t) for t in np.linspace(0, 1, 17)], .02, PRG, 6) for k in range(2)]
    for z_ in (-2.75, 1.25): lembar(lambda u, v: (34.10 - .035 * math.sin(u * 9 + v * 3) * (.2 + v), 4.4 - 2.9 * v - (.18 * (1 - abs(2 * u - 1)) if v > .97 else 0), z_ + (u - .5) * .85), 14, 18, MRH, .010)
    # kursi terdakwa berpagar, mimbar saksi, meja bukti
    pagar(24.55, 26.45, -1.55, 0, .95); pagar(-3.3, -1.55, 24.55, 0, .95, arah='z'); pagar(-3.3, -1.55, 26.45, 0, .95, arah='z'); balok((25.5, .06, -2.45), (1.8, .12, 1.7), PT, .012); balok((28.05, .10, -2.2), (1.35, .20, 1.35), PT, .014); pagar(27.42, 28.68, -1.60, .16, .88)
    # bangku hadirin
    [bangku(x, -3.25, -1.05) for x in (18.9, 20.1, 21.3, 22.5)]
    lampion(18.2, 2.55, -2.9, 1., .5); lampion(24.0, 2.55, -3.1, 1., .5); lampion(27.2, 2.55, -3.1, 1., .5); peti(17.7, 0, 2.6, .6, .2); tempayan(29.3, 0, 2.7, .85)
    # ---------- kuda-kuda: harus sama dengan ATAP_L di dunia.js ----------
    ke_bag('kuda'); Y = 3.5; BL = kayu('bl', '#3a281b', '#5d4330', '#1d130c', arah='X', kasar=.6); BZ = kayu('bz', '#3a281b', '#5d4330', '#1d130c', arah='Z', kasar=.6); ATAP = [[18.4, 25.1, -2.6, -1.9], [27.4, 33.6, -2.6, -1.9], [21.4, 31.1, -.1, .6], [18.4, 22.1, 1.4, 2.1], [24.4, 33.6, 1.4, 2.1], [18.4, 19.1, -2.6, 2.1], [21.4, 22.1, -.1, 2.1], [24.4, 25.1, -2.6, .6], [27.4, 28.1, -2.6, .6], [30.4, 31.1, -.1, 2.1], [32.9, 33.6, -2.6, 2.1]]
    for i, (a, b, c, d) in enumerate(ATAP):
        px = b - a > d - c; L = (b - a) if px else (d - c); u = a if px else c; y = Y - (.0 if px else .012)
        balok(((a + b) / 2, y - .24, (c + d) / 2), (b - a, .34, .46) if px else (.46, .34, d - c), BL if px else BZ, .03, .008)
        while u < (b if px else d) - .05: # papan titian di atas balok
            l_ = min(U(.9, 1.7), (b if px else d) - u)
            for k in range(3): o = -.235 + k * .235; balok((u + l_ / 2, y - .035 + U(-.006, .002), (c + d) / 2 + o) if px else ((a + b) / 2 + o, y - .035 + U(-.006, .002), u + l_ / 2), (l_ - .014, .06, .222) if px else (.222, .06, l_ - .014), PT if r.random() < .6 else KY, .008, .004)
            u += l_
    for x in (18.75, 24.75, 27.75, 33.25): batang((x, Y, -2.62), (x, 5.2, -2.62), .085, KX); [batang((x, Y + .15, -2.66), (x + s * .85, 4.95, -2.70), .05, KX) for s in (-1, 1)]
    for x in np.arange(17.6, 34.2, 1.05): balok((x, 5.02, -2.78), (.12, .12, 2.0), KX, .012, rx=.62) # kaso
    for j in range(5): # sirap di lereng belakang, berlubang di beberapa tempat supaya matahari masuk
        for i in range(38):
            x = 17.2 + i * .45; (abs(x - 21.6) < .5 or abs(x - 29.0) < .5) and 1 <= j <= 3 or r.random() < .03 or balok((x, 4.52 + j * .30 + U(-.01, .01), -3.60 + j * .42), (.44, .035, .56), GTG if 0 else (KY if r.random() < .5 else KG), .006, .003, rx=.62 + U(-.03, .03))
    balok((25.6, 4.98, -3.55), (17.2, .18, .26), KX, .02); gelang_tali(20.0, -2.25, Y) if 0 else None; pipa([(27.75 + .2 * math.cos(t), Y + .03 + .03 * (t // 6.28), .25 + .16 * math.sin(t)) for t in np.linspace(0, 18, 40)], .02, TAL, 5) if 0 else None
print('benda', {k: len(v) for k, v in BAG.items()}, 'lampu', len(LAMPU), flush=True)
def terangiB(w):
    [bpy.data.objects.remove(o) for o in list(S.objects) if o.type == 'LIGHT']; lg, le, ar, wr, e, LE = dict(pagi=((.46, .56, .80), .85, (-.56, .52, .64), (1, .80, .58), 4.6, 5), terang=((.42, .54, .80), 1.0, (.34, .62, -.70), (1, .82, .60), 7.5, 9), padam=((.14, .20, .27), .85, (.34, .62, -.70), (.55, .75, .95), .5, 42))[w]
    langit(lg, le); cahaya('SUN', ar, wr, e, .02, (0, 0, 0)); [cahaya('POINT', (x, y - .02, z + .22), (1, .52, .19), LE * k ** 2, .10) for x, y, z, k in LAMPU]
if MD == 'lihat':
    terangiB(os.environ.get('W', 'pagi' if TP == 'halaman' else 'terang')); K_ = [((3.7, 6.6, 11.3), (3.7, .75, 0), 34), ((11.5, 7.8, 11.3), (11.5, 1.95, 0), 34), ((8, 4.2, 17), (8, 2.6, -2), 40)] if TP == 'halaman' else [((21.5, 5.0, 11.3), (21.5, 1.0, 0), 38), ((29, 5.0, 11.3), (29, 1.0, 0), 38), ((22.5, 10.1, 11.3), (22.5, 4.2, 0), 34), ((30, 10.1, 11.3), (30, 4.2, 0), 34), ((24.0, 1.7, 5.4), (32.5, 2.0, -1.4), 44)]
    for i in ([int(q) for q in NB] or range(len(K_))): kamera(*K_[i]); potret(f'bl_{TP}_{i}.jpg', 960, 540, 16, 'AgX', .2)
if MD == 'panggang':
    import cv2, json; SPP = int(os.environ.get('SPP', 64)); dg = bpy.context.evaluated_depsgraph_get(); P = {n: lebur(L, n, dg) for n, L in BAG.items()}; [bpy.data.objects.remove(o) for L in BAG.values() for o in L]; json.dump([[round(float(q), 3) for q in p] for p in LAMPU], open(f'{OUT}/bl_lampu_{TP}.json', 'w'))
    for n, (o, _) in P.items(): uv(o, 60, .0014)
    ekspor(f'bl_{TP}.glb', [q for p in P.values() for q in p]); W_ = {}; print('EKSPOR', flush=True); _b = open(SINI + '/kota_penuh.py').read(); _b = _b[_b.index("    for n, (o, _) in P.items():\n        f = f'{OUT}/kp_"):_b.index("    for w in WKT or")].replace('kp_', 'bl_').replace('UC[n]', '(2048 if n == "jauhC" else 3072)').replace('WKT', '0'); exec(textwrap.dedent(_b))
    for w in (('pagi',) if TP == 'halaman' else ('terang', 'padam')):
        terangiB(w)
        for n, (o, _) in P.items():
            u = 1024 if n == 'jauhC' else 1280; im = bpy.data.images.new(n + w, u, u, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'
            for sl in o.material_slots: N = sl.material.node_tree.nodes; t = N.get('PANGGANG') or N.new('ShaderNodeTexImage'); t.name = 'PANGGANG'; t.image = im; N.active = t; t.select = True
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True); l = np.empty(u * u * 4, np.float32); im.pixels.foreach_get(l); np.save(f'{OUT}/kp_{n}_{w}.npy', l.reshape(u, u, 4)[::-1, :, :3].astype(np.float16)); bpy.data.images.remove(im); print('CAHAYA', w, n, flush=True)
    print('TAMAT', flush=True)
