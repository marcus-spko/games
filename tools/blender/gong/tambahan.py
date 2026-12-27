"""Tempat tambahan bab 1 dan 2: rumah gong di puncak menara, atap kota untuk kejar-kejaran, dan lantai dua kantor Harrow.
python3 tambahan.py gonga|atap|loteng lihat [nomor] | panggang      Lantai dan rintangan harus sama dengan lab/silent-gong/dunia.js dan kejar.js"""
import sys, os; TPT = sys.argv[1]; MS_ = sys.argv[2] if len(sys.argv) > 2 else 'lihat'; NS = sys.argv[3:]; SINI = os.path.dirname(os.path.abspath(__file__)); sys.argv = ['balai.py', 'sidang', 'pakai']
_q = open(SINI + '/balai.py').read(); _q = _q[:_q.index('# ================= halaman:')].replace('SINI = os.path.dirname(os.path.abspath(__file__))', 'SINI = ' + repr(SINI), 1); exec(_q); MD = MS_
_kp = open(SINI + '/kota_penuh.py').read(); _bg = lambda a, b: _kp[_kp.index(a):_kp.index(b)]; exec(_bg('def nyiur(', 'def lampu_tiang(')) if 'atapG' not in globals() else None
ISI = dict(gonga=('gonga',), atap=('ata', 'atb', 'atc', 'atd', 'atj'), loteng=('loteng', 'kamar'))[TPT]; WK = dict(gonga='senja', atap='larut', loteng='loteng')[TPT]
BAG = {n: [] for n in ISI}; LAMPU.clear(); r.seed(5); BSJ = polos('bsj', '#2a2826', .42, metal=.8); KPR = polos('kpr', '#8a4526', .35, metal=.9); BR2 = polos('br2', '#3a5670', .8); KPS = polos('kps', '#c9c0a8', .85)
def papan(x0, x1, z0, z1, y=0, lb=.36, m=None, lewati=()): # lantai papan melintang (memanjang ke arah z)
    n = round((x1 - x0) / lb)
    for i in range(n):
        x = x0 + (i + .5) * (x1 - x0) / n; a = z0
        while a < z1 - .05:
            b = min(z1, a + U(1.5, 2.6)); (not any(abs(x - q[0]) < .30 and a < q[1] + .6 and b > q[1] - .6 for q in lewati)) and balok((x, y - .05 + U(-.006, .004), (a + b) / 2), ((x1 - x0) / n - .014, .10, b - a - .014), m or PT, .010, .004); a = b
def tali(p, q, k=.12, r_=.016, n=9): pipa([tuple(np.array(p) * (1 - t) + np.array(q) * t - np.array([0, k * 4 * t * (1 - t), 0])) for t in np.linspace(0, 1, n)], r_, TAL)
DERIT = [(4.75, .75), (4.75, -.75), (6.0, 1.75), (6.0, .15), (8.95, .55), (8.95, -.85), (10.3, 1.35), (10.3, -.55)] # papan berderit: sama dengan DERIT_G di dunia.js
if TPT == 'gonga':
    ke_bag('gonga'); papan(-.4, 12.9, -3.15, 2.75, 0, .36, None, DERIT); balok((6.25, -.22, -.2), (13.4, .22, 6.0), KX, .02); balok((6.25, -.14, 2.80), (13.4, .34, .16), KX, .02)
    PTL = polos('ptl', '#7d6a4a', .75)
    for x, z in DERIT: [balok((x + d, -.030 + U(0, .012), z), (.215, .10, 1.16), PTL, .012, .010, ry=U(-.03, .03), rz=U(-.03, .03)) for d in (-.13, .13)]; balok((x, -.10, z), (.60, .05, 1.24), HTM, 0)
    for x in (-.35, 3.1, 6.55, 10.0, 12.85): batang((x, 0, -3.05), (x, 3.75, -3.05), .13, KY); [batang((x, 2.95, -3.05), (x + s * .75, 3.68, -3.05), .055, KX, n=7) for s in (-1, 1) if -.4 < x + s * .75 < 13]
    balok((6.25, 3.78, -3.05), (13.6, .22, .26), KX, .02); [balok((x, 3.62, -1.0), (.20, .22, 4.4), KX, .02) for x in (1.4, 4.85, 10.2)]; pagar(-.35, 12.85, -3.08, 0, .95)
    [lembar(lambda u, v, x0=x0: (x0 + .05 + 1.0 * u * (1 - .55 * math.sin(v * 3.1) ** .8), 3.60 - 1.75 * v, -2.95 + .06 * math.sin(u * 14)), 14, 10, m, .01) for x0, m in ((-.25, MRH), (11.6, MRH))]
    # gong besar pada rangkanya
    for s in (-1, 1): batang((7.6 + s * 1.62, 0, -1.45), (7.6 + s * 1.50, 3.30, -1.45), .135, KY, .115); [batang((7.6 + s * 1.60, .55, -1.45), (7.6 + s * 1.60, .04, -1.45 + t * .75), .07, KX) for t in (-1, 1)]; balok((7.6 + s * 1.6, .06, -1.45), (.30, .14, 1.7), KX, .02); putar([(.05, 0), (.09, .05), (.05, .14), (.08, .22), (.02, .36)], PRG, (7.6 + s * 1.5, 3.36, -1.45), 14)
    balok((7.6, 3.28, -1.45), (3.7, .24, .26), KX, .03); [batang((7.6 + s * .55, 2.88, -1.42), (7.6 + s * .55, 3.2, -1.45), .024, TAL, n=7) for s in (-1, 1)]
    gp = [(.004, .20), (.10, .20), (.17, .17), (.20, .11), (.30, .09), (.50, .10), (.60, .115), (.70, .10), (.80, .03), (.83, -.05), (.82, -.16), (.76, -.16)]; putar([(a * 1.42, b * 1.42) for a, b in gp[::-1]], PRG, (7.6, 1.78, -1.40), 56, rx=1.5708)
    pipa([(7.6 + 1.02 * math.cos(t), 1.78 + 1.02 * math.sin(t), -1.27) for t in np.linspace(0, 6.3, 60)], .014, KPR, 5)
    batang((5.05, 1.62, -1.20), (6.15, 1.62, -1.20), .085, KY, n=14); batang((6.05, 1.62, -1.20), (6.30, 1.62, -1.20), .135, MRH, n=16); [tali((x, 1.68, -1.20), (x, 3.55, -1.10), 0, .016, 3) for x in (5.3, 5.95)]; balok((5.6, 3.60, -1.1), (1.2, .14, .14), KX, .02) # kayu pemukul tergantung
    balok((7.6, .10, -1.05), (1.15, .20, .72), KX, .02); balok((7.6, .215, -1.05), (1.0, .03, .58), MRH, .004) # alas di bawah gong
    # pojok jaga Rowan
    meja(3.35, -2.35, 1.35, .70); putar([(.030, 0), (.040, .05), (.036, .05), (.024, .008)], KTS, (3.05, .82, -2.18), 12); putar([(.05, 0), (.095, .03), (.105, .09), (.07, .15), (.03, .165), (.035, .19), (.012, .20)], KPR, (3.6, .82, -2.45), 16); lilin(2.80, .82, -2.52, .14)
    putar([(.17, 0), (.18, .04), (.05, .10), (.05, .38), (.17, .42), (.175, .46), (.01, .47)], KX, (2.05, 0, -1.75), 16); [balok((1.35 + k * .02, .06 + k * .055, -2.55), (.95, .055, .62), KTS if k % 2 else BR2, .02, .01) for k in range(3)]
    putar([(.42, 0), (.40, .05), (.30, .09), (.10, .13), (.02, .14)], KPR, (1.4, 1.25, -2.97), 28, rx=1.35); batang((4.35, 0, -2.75), (4.45, 2.35, -2.98), .020, KX); putar([(.001, .24), (.035, .06), (.018, 0)], BSJ, (4.45, 2.33, -2.98), 8)
    lampion(4.75, 2.55, -2.6, 1.15, .75); lampion(10.9, 2.55, -2.4, 1.15, .75); LAMPU[-1] = LAMPU[-1]
    # lubang tangga dari bawah, tong air, gulungan tali, pintu balkon di kanan
    [balok((9.35 + a, .10, 2.05 + b), u, KX, .02) for a, b, u in ((0, -.55, (1.5, .20, .10)), (-.72, 0, (.10, .20, 1.1)), (.72, 0, (.10, .20, 1.1)), (0, .55, (1.5, .20, .10)))]; balok((9.35, .02, 2.05), (1.36, .05, 1.0), HTM, 0); [batang((9.05 + s, -.1, 1.75), (9.05 + s, .75, 1.60), .035, KY) for s in (0, .55)]; batang((9.05, .55, 1.63), (9.6, .55, 1.63), .026, KY)
    tong(11.9, 0, -2.45, 1.05); tong(11.25, 0, -2.65, .85); karung(.35, 0, -2.45, .9, .4); gelang_tali(5.35, -2.55); peti(10.35, 0, -2.6, .62, .2)
    balok((12.95, 1.2, -1.9), (.22, 2.4, 2.1), KG, .02); balok((12.95, 1.2, 1.75), (.22, 2.4, 1.9), KG, .02); balok((12.95, 2.45, .0), (.26, .22, 5.6), KX, .02); [batang((12.95, 0, z), (12.95, 2.4, z), .08, KY) for z in (-.85, .8)]; papan(12.95, 14.6, -1.2, 1.2, 0, .33); pagar(-1.15, 1.15, 14.5, 0, .85, arah='z')
if TPT == 'atap':
    AL = polos('al', '#0c0f14', .95); AWL = {}
    def rumahA(n, L, m, tinggi=5.6, rusak=None, datar=False): # satu rumah: bubungan di y 0 sepanjang x 0..L, atap miring ke depan dan belakang
        ke_bag(n); AWL[n] = len(LAMPU); LB, TR = 2.5, 1.55; nb = 8; HW = L / 2 + .12; xc = L / 2; ada = lambda a, b: rusak is None or b < rusak[0] or a > rusak[1]
        if not datar:
            nx = max(4, round(L / 1.05))
            for sd in (1, -1):
                for j in range(nb if sd > 0 else 4):
                    v0, v1 = j / nb, min((j + 1.22) / nb, 1.04)
                    for i in range(nx):
                        a_, b_ = -.12 + (L + .24) * i / nx, -.12 + (L + .24) * (i + 1) / nx; js = 0 if ada(a_ + .1, b_ - .1) else (.25 if v0 < .55 else 0)
                        if not ada(a_ + .1, b_ - .1) and v0 < .62: continue
                        lembar(lambda u, v, v0=v0, v1=v1, a_=a_, b_=b_: (a_ + (b_ - a_) * u, -.10 - TR * (v0 + (v1 - v0) * v) - .055 * v * 0 + .050 * v + .017 * math.sin((a_ + (b_ - a_) * u) * 24), sd * (.16 + LB * (v0 + (v1 - v0) * v))), 16, 1, GTG, .03)
            R_ = [(0, L)] if rusak is None else [(0, rusak[0]), (rusak[1], L)]
            for a_, b_ in R_:
                k = max(1, round((b_ - a_) / 1.6))
                for i in range(k): u0, u1 = a_ + (b_ - a_) * i / k, a_ + (b_ - a_) * (i + 1) / k; balok(((u0 + u1) / 2, -.055, 0), (u1 - u0 - .02, .11, .56), KX, .02, .006); [balok(((u0 + u1) / 2, -.075, s * .30), (u1 - u0 - .02, .10, .07), KY, .02) for s in (-1, 1)]
                [putar([(.06, 0), (.10, .05), (.05, .16), (.02, .34)], GTG, (x_, -.03, -.42), 10) for x_ in (a_ + .12, b_ - .12)]
            if rusak: # atap ambrol: usuk patah dan gelap di dalam
                for i in range(5): x_ = rusak[0] + .25 + i * (rusak[1] - rusak[0] - .5) / 4; [batang((x_ + U(-.05, .05), -.35 - U(0, .2), sd * .55), (x_ + U(-.1, .1), -1.0, sd * 1.65), .045, KX, .035, 6) for sd in (1, -1)]
                balok(((rusak[0] + rusak[1]) / 2, -1.80, 0), (rusak[1] - rusak[0] + 2.4, .06, 4.2), AL, 0); balok(((rusak[0] + rusak[1]) / 2, -1.0, -1.5), (rusak[1] - rusak[0] + 2.4, 1.6, .06), AL, 0); batang((rusak[0] - .1, -.25, .1), (rusak[0] + .75, -.95, .3), .06, KX, .04)
        else:
            papan(0, L, -1.7, 1.75, 0, .36, KG); balok((xc, -.20, 0), (L, .20, 3.6), KX, .02); [balok((xc, -.10, z), (L + .1, .26, .12), KX, .02) for z in (-1.75, 1.80)]; pagar(0, L, -1.70, 0, .75)
        yt = -.35 - (TR if not datar else 0); zf = 2.05 if not datar else 1.62
        JD = [L * q for q in ((.24, .72) if L > 8.5 else (.5,))]; balok((xc, (yt - tinggi) / 2, zf - .10), (L, tinggi + yt + .1, .04), AL, 0)
        for x_ in np.linspace(.15, L - .15, max(3, round(L / 2.3))): any(abs(x_ - q) < .75 for q in JD) or batang((x_, -tinggi, zf + .06), (x_, yt + .1, zf + .06), .085, KY, n=8)
        nb_ = round(L / .30)
        for i in range(nb_):
            x_ = (i + .5) * L / nb_
            if any(abs(x_ - q) < .55 for q in JD): balok((x_, -3.62, zf), (L / nb_ - .012, 3.0, .06), m, .008, .004); balok((x_, yt - .06, zf), (L / nb_ - .012, .30, .06), m, .008); continue
            balok((x_, (yt - tinggi) / 2, zf), (L / nb_ - .012, tinggi + yt, .06), m, .008, .005)
        for q in JD: yj = (yt - .21 - 2.12) / 2; hj = abs(-2.12 - (yt - .21)); balok((q, yj, zf - .02), (1.05, hj, .02), JDL, 0); [balok((q + e, yj, zf + .05), (.055, hj, .05), KX, .006) for e in (-.52, -.17, .17, .52)]; [balok((q, e, zf + .06), (1.25, .08, .09), KX, .008) for e in (yt - .21, -2.12)]; LAMPU.append((q, yj, zf + .25, .75))
        balok((-.02, -tinggi / 2 - .8, 0), (.12, tinggi - 1.4, 3.6), KG, .01); balok((L + .02, -tinggi / 2 - .8, 0), (.12, tinggi - 1.4, 3.6), KG, .01)
        if not datar: [lembar(lambda u, v, e=e: (e, -.22 - TR * v, (2 * u - 1) * (.14 + 2.1 * v)), 6, 6, m, .05) for e in (.02, L - .02)]
    rumahA('ata', 8.0, DND[0]); [lembar(lambda u, v, x_=x_, m_=m_: (x_ + .62 * u, -1.0 - .05 - .75 * v, 1.80 + .05 * math.sin(u * 7 + v * 3)), 8, 8, m_, .006) for x_, m_ in ((1.1, KPS), (1.95, BR2), (2.8, MRH), (3.65, KPS))] if 0 else None; lampion(6.6, -1.95, 2.55, 1.0, .25)
    rumahA('atb', 10.0, DND[1]); susunBatu(5.25, 5.95, -.12, .42, 0, .56, .18); balok((5.6, .47, 0), (.86, .09, .70), UBN, .02); lampion(2.4, -1.95, 2.55, 1.0, .25); lampion(7.4, -1.95, 2.55, 1.0, .25) # cerobong rendah di x 5,6
    rumahA('atc', 7.0, DND[2], datar=True); tong(1.0, 0, -1.25, .9); tong(6.1, 0, -1.2, 1.0); karung(1.6, 0, -1.3, .8, .4); tempayan(5.4, 0, -1.3, .8); [batang((x_, 0, -1.55), (x_, 2.5, -1.55), .05, KY) for x_ in (.3, 6.7)]; untai((.3, 2.45, -1.55), (6.7, 2.45, -1.55), 4, .85, .3)
    rumahA('atd', 12.0, DND[3], rusak=(5.0, 7.3)); lampion(3.2, -1.95, 2.55, 1.0, .25); panji(10.2, -.55 - 1.2, 2.45, .6, 1.5)
    ke_bag('atj'); r.seed(12); AWL['atj'] = len(LAMPU)
    for r_ in range(2):
        for i in range(9 - r_): rumah(2.2 + i * 4.45 + r_ * 2.1 + U(-.3, .3), -9.5 - r_ * 5.5 + U(-.4, .4), U(2.8, 3.4), U(2.1, 2.5), U(1.5, 1.9) + r_ * .5, DND[r.randrange(4)], U(-.08, .08), -4.6 + r_ * 1.1 + U(-.4, .5), True)
    PJG = dict(ata=8.0, atb=10.0, atc=7.0, atd=12.0, atj=40.0); ASAL = {n: i * 60.0 for i, n in enumerate(ISI)}; [setattr(o, 'location', (o.location.x + ASAL[n], o.location.y, o.location.z)) for n, L in BAG.items() for o in L]
    _u = [AWL[n] for n in ISI] + [len(LAMPU)]; LJ = {n: [[round(float(q), 3) for q in p] for p in LAMPU[_u[i]:_u[i + 1]]] for i, n in enumerate(ISI)}; LAMPU[:] = [(x + ASAL[n], y, z, k) for n in ISI for x, y, z, k in LJ[n]]
if TPT == 'loteng':
    zb = -3.30; BRP = polos('brp', '#5a7486', .85); SLM = kain('slm', '#54708a', '#2c3f54')
    ke_bag('loteng'); lantai(-.6, 7.3, -3.4, 3.1); dinding(-.6, 7.3, ((5.55, 1.3, 1.15, 2.45),), 3.3, zb - .12); [balok(((a + b) / 2, 1.65, zb - .24), (b - a, 3.4, .05), HTM, 0) for a, b in ((-.7, 4.88), (6.22, 7.3))]; balok((5.55, .55, zb - .24), (1.4, 1.15, .05), HTM, 0); balok((5.55, 2.9, zb - .24), (1.4, .8, .05), HTM, 0); balok((3.3, 3.30, zb + .02), (8.0, .20, .30), KX, .02); [tiangR(x, zb + .08) for x in (-.4, 3.0, 7.1)]
    pagar(-.6, 1.55, 1.15, 0, .95); pagar(-3.0, 1.1, 1.62, 0, .01) if 0 else None; [balok((.95 - i * .24, -.12 - i * .19, 2.1), (.26, .08, 1.5), PT, .012) for i in range(5)]; balok((.45, .004, 2.1), (1.95, .02, 1.6), HTM, 0) # lubang tangga
    meja(3.6, -1.75, 2.1, 1.05); [(putar([(.10, 0), (.15, .02), (.155, .03), (.02, .015)], KPS, (3.6 + d, .82, -1.75 + e), 18), putar([(.030, 0), (.040, .06), (.036, .06), (.024, .008)], KTS, (3.6 + d + .20, .82, -1.75 + e - .08), 10)) for d, e in ((-.70, 0), (0, -.25), (.70, 0))]; lilin(3.6, .82, -1.55, .16); putar([(.05, 0), (.08, .06), (.06, .16), (.035, .20), (.05, .24)], KPR, (3.15, .82, -2.1), 14); [bola((3.15 + .06 * math.cos(k * 2.1), 1.12 + .03 * k, -2.1 + .06 * math.sin(k * 2.1)), .045, BH[k % 5], (1, .7, 1), 1) for k in range(4)]
    kursi(2.35, -1.7, 1.4); kursi(4.85, -1.7, -1.4); kursi(3.6, -.72, 3.14)
    rak(6.35, -2.95, 1.25, 2.1); [putar([(.02, 0), (.09, .03), (.10, .09), (.05, .15), (.01, .20)], KPS, (.75 + i * .33, 1.42, zb + .22), 12, rx=.5, ry=i) for i in range(4)]; balok((1.25, 1.38, zb + .20), (1.7, .05, .30), PT, .01); [batang((x, 1.1, zb + .08), (x, 1.36, zb + .30), .02, KX) for x in (.55, 1.95)]
    balok((1.25, 2.12, zb + .06), (.86, .66, .05), KX, .012); balok((1.25, 2.12, zb + .095), (.72, .52, .02), KTS2, .004); [bola((1.25 + d, 2.08 + h_, zb + .11), .055, BH[k], (.8, 1, .25), 1) for k, (d, h_) in enumerate(((-.2, .08), (0, .0), (.18, .1)))] # potret keluarga
    lampion(5.0, 2.6, -2.2, 1.0, .7); karung(.2, 0, -2.5, .8, .3); lembar(lambda u, v: (2.2 + 2.9 * u, .012, -2.35 + 1.9 * v), 10, 8, MRH, .012)
    balok((-.72, 1.65, -.15), (.14, 3.3, 6.4), KG, .012); [balok((-.63, 1.65, z), (.06, 3.3, .10), KX, .01) for z in (-1.8, -.2, 1.4)]
    ke_bag('kamar'); lantai(7.3, 15.0, -3.4, 3.1); dinding(7.3, 15.0, ((13.9, 1.7, .95, 2.65),), 3.3, zb - .12); [balok(((a + b) / 2, 1.65, zb - .24), (b - a, 3.4, .05), HTM, 0) for a, b in ((7.2, 13.02), (14.78, 15.1))]; balok((13.9, .45, zb - .24), (1.8, .95, .05), HTM, 0); balok((13.9, 3.0, zb - .24), (1.8, .6, .05), HTM, 0); balok((11.15, 3.30, zb + .02), (7.7, .20, .30), KX, .02); tiangR(14.85, zb + .08)
    balok((15.10, 1.65, -.15), (.14, 3.3, 6.4), KG, .012); [balok((15.01, 1.65, z), (.06, 3.3, .10), KX, .01) for z in (-1.8, -.2, 1.4)]
    [balok((7.32, 1.65, z), (.16, 3.3, 1.7), KG, .012) for z in (-2.6,)]; balok((7.32, 2.95, -.6), (.18, .55, 5.4), KX, .02); [batang((7.32, 0, z), (7.32, 2.8, z), .08, KY) for z in (-1.72, 1.9)]
    # lemari, tempat tidur Elsie, mainan
    balok((8.25, 1.02, -2.78), (1.25, 2.04, .72), KG, .02); [balok((8.25 + s * .30, 1.02, -2.40), (.56, 1.80, .05), DND[2], .012) for s in (-1, 1)]; [bola((8.25 + s * .07, 1.0, -2.35), .028, PRG, (1, 1, 1), 1) for s in (-1, 1)]; balok((8.25, 2.08, -2.76), (1.38, .08, .82), KX, .015)
    balok((10.35, .30, -2.35), (1.85, .16, 1.05), KX, .02); balok((10.35, .47, -2.35), (1.75, .20, .98), KPS, .06, .01); lembar(lambda u, v: (9.92 + 1.38 * u, .635 + .015 * math.sin(u * 9) - .30 * max(0, abs(2 * v - 1) - .82) * 5, -2.35 + 1.12 * (v - .5)), 14, 18, SLM, .02); balok((9.68, .64, -2.35), (.36, .14, .62), KTS, .06); balok((9.42, .62, -2.35), (.08, 1.0, 1.1), KG, .02); balok((11.28, .45, -2.35), (.08, .70, 1.1), KG, .02)
    bola((9.80, .78, -2.15), .075, KTS, (1, 1, .9), 2); batang((9.82, .62, -2.15), (9.90, .74, -2.15), .05, MRH) # boneka
    [(tali((9.6 + i * .42, 3.2, -2.35), (9.6 + i * .42, 2.25 - .16 * (i % 2), -2.35), 0, .006, 3), balok((9.6 + i * .42, 2.20 - .16 * (i % 2), -2.35), (.24, .05, .08), BH[i % 5], .02), lembar(lambda u, v, i=i: (9.6 + i * .42 - .08 + .16 * u, 2.23 - .16 * (i % 2) + .17 * v * (1 - .7 * u), -2.35), 4, 4, KPS, .004)) for i in range(4)] # perahu gantung
    [pipa([(8.95 + .42 * t * 8, 1.52 + .055 * math.sin(t * 25 + k), zb + .02) for t in np.linspace(0, 1, 40)], .020, BRP, 5) for k in range(1)]
    balok((9.35, .10, -.95), (.30, .07, .12), BH[1], .03); bola((9.48, .20, -.95), .055, BH[1], (1, 1, .9), 2); batang((9.52, .20, -.95), (9.58, .195, -.95), .018, BH[0], .010); [batang((9.35 + a, .05, -.95 + b), (9.35 + a, .05, -.95 + b * 1.35), .045, KX, n=10) for a in (-.10, .10) for b in (-.07, .07)] # bebek kayu beroda
    # meja, bagan kabut, kerang besar, teropong
    meja(12.05, -2.70, 1.5, .72); balok((11.97, 1.95, zb + .03), (1.75, 1.20, .05), KX, .012); balok((11.97, 1.95, zb + .065), (1.60, 1.05, .015), KTS, .003); [balok((11.34 + i * .18, 1.52 + h_ / 2, zb + .08), (.09, h_, .01), BR2 if i % 7 in (2, 5, 6) else KTS2, 0) for i, h_ in enumerate((.12, .10, .42, .14, .12, .55, .72, .16))]; [bola((11.34 + i * .18, 2.36, zb + .085), .035, MRH, (1, 1, .3), 1) for i in (2, 5, 6)]
    [balok((11.60 + i * .34, .835, -2.62 + U(-.08, .08)), (.28, .02, .36), KTS if i % 2 else KTS2, .002, ry=U(-.4, .4)) for i in range(3)]; lilin(12.62, .82, -2.85, .13); kursi(12.0, -1.75, 3.0)
    putar([(.17, 0), (.19, .05), (.06, .12), (.05, .70), (.14, .78), (.15, .82), (.01, .83)], KY, (13.45, 0, -1.75), 16); [putar([(.01, 0), (.10 * k_, .05 * k_), (.13 * k_, .13 * k_), (.07 * k_, .20 * k_), (.02, .23 * k_)], KPS, (13.45 - .10 + .07 * i, .84, -1.75), 16, rz=-.9, ry=.3) for i, k_ in enumerate((1.25, 1.0, .72, .45))]
    [batang((14.35, .95, -2.35), (14.35 + .32 * math.cos(t), 0, -2.35 + .32 * math.sin(t)), .020, KX) for t in (.4, 2.5, 4.6)]; batang((14.50, 1.02, -2.15), (14.12, 1.28, -2.85), .05, KPR, .038, 14)
    lampion(9.0, 2.55, -1.3, .9, .7); lembar(lambda u, v: (9.1 + 2.6 * u, .012, -1.6 + 1.7 * v), 10, 8, SLM, .012); [lembar(lambda u, v, s=s: (13.9 + s * .96 + .34 * (u - .5) * (1 - .3 * v), 2.85 - 2.55 * v, zb + .24 + .05 * math.sin(u * 16)), 16, 8, BR2, .012) for s in (-1, 1)] # tirai
print('benda', {k: len(v) for k, v in BAG.items()}, 'lampu', len(LAMPU), flush=True)
def terangiT():
    [bpy.data.objects.remove(o) for o in list(S.objects) if o.type == 'LIGHT']
    if TPT == 'gonga': langit((.40, .34, .46), .70); cahaya('SUN', (-.62, .30, -.72), (1, .52, .24), 5.0, .03, (0, 0, 0)); E_ = 16
    elif TPT == 'atap': langit((.06, .11, .22), .75); cahaya('SUN', (.50, .80, .36), (.52, .70, 1), 1.9, .03, (0, 0, 0)); E_ = 40
    else: langit((.06, .11, .21), 1.0); cahaya('SUN', (.10, .55, -.80), (.52, .70, 1), 2.4, .03, (0, 0, 0)); E_ = 56
    if TPT != 'atap': [cahaya('POINT', (x, y - .02, z + .20), (1, .50, .17), E_ * k ** 2, .10) for x, y, z, k in LAMPU]
if MD == 'lihat':
    terangiT(); K_ = dict(gonga=[((2.7, 6.0, 11.0), (2.7, .95, 0), 34), ((8.6, 6.0, 11.0), (8.6, .95, 0), 34), ((12.0, 6.0, 11.0), (11.5, .95, 0), 34), ((5.4, 1.7, 5.2), (7.4, 1.5, -1.2), 40)], atap=[((4 + 0, 3.0, 10.0), (4.5, -.2, 0), 34), ((65, 3.0, 10), (65.5, -.2, 0), 34), ((123.5, 3.0, 10), (124, -.2, 0), 34), ((186, 3.0, 10), (186.5, -.2, 0), 34), ((255, 3, 8), (255, -3, -10), 50)], loteng=[((3.0, 6.0, 11.0), (3.0, .95, 0), 34), ((9.2, 6.0, 11.0), (9.2, .95, 0), 34), ((13.0, 6.0, 11.0), (12.6, .95, 0), 34), ((10.6, 1.7, 3.0), (11.8, 1.3, -2.6), 45)])[TPT]
    if TPT == 'atap': _ = [cahaya('POINT', (x, y - .02, z + .20), (1, .50, .17), 30 * k ** 2, .10) for x, y, z, k in LAMPU]
    for i in ([int(q) for q in NS] or range(len(K_))): kamera(*K_[i]); potret(f'tb_{TPT}_{i}.jpg', 960, 540, 16, 'AgX', .2)
if MD == 'panggang':
    import cv2, json; SPP = int(os.environ.get('SPP', 64)); NK = 30 if TPT == 'atap' else 0; [setattr(o, 'location', (o.location.x, o.location.y, o.location.z + NK)) for L in BAG.values() for o in L if NK]; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = {n: lebur(L, n, dg) for n, L in BAG.items()}; from mathutils import Matrix; [q.data.transform(Matrix.Translation((0, 0, -NK))) for p in P.values() for q in p if NK]; # lebur membuang muka di bawah permukaan air, sedangkan dinding rumah di sini menjulur jauh ke bawah
    [bpy.data.objects.remove(o) for L in BAG.values() for o in L]; json.dump(dict(asal=ASAL, panjang=PJG, lampu=LJ) if TPT == 'atap' else [[round(float(q), 3) for q in p] for p in LAMPU], open(f'{OUT}/bl_lampu_{TPT}.json', 'w'))
    for n, (o, _) in P.items(): uv(o, 60, .0014)
    ekspor(f'bl_{TPT}.glb', [q for p in P.values() for q in p]); W_ = {}; print('EKSPOR', flush=True); _b = _kp[_kp.index("    for n, (o, _) in P.items():\n        f = f'{OUT}/kp_"):_kp.index("    for w in WKT or")].replace('kp_', 'bl_').replace('UC[n]', '3072' if TPT != 'atap' else '2048').replace('WKT', '0'); exec(textwrap.dedent(_b)); terangiT()
    if TPT == 'atap': [cahaya('POINT', (x, y - .02, z + .20), (1, .50, .17), 40 * k ** 2, .10) for x, y, z, k in LAMPU]
    for n, (o, _) in P.items():
        u = 1280 if TPT != 'atap' else 1024; w = WK; im = bpy.data.images.new(n + w, u, u, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'
        for sl in o.material_slots: N = sl.material.node_tree.nodes; t = N.get('PANGGANG') or N.new('ShaderNodeTexImage'); t.name = 'PANGGANG'; t.image = im; N.active = t; t.select = True
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True); l = np.empty(u * u * 4, np.float32); im.pixels.foreach_get(l); np.save(f'{OUT}/kp_{n}_{w}.npy', l.reshape(u, u, 4)[::-1, :, :3].astype(np.float16)); bpy.data.images.remove(im); print('CAHAYA', w, n, flush=True)
    print('TAMAT', flush=True)
