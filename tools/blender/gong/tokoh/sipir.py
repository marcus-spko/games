# Sipir (The Warden), penjaga sel balai kota: bos Finn bab 3. python3 manusia.py sipir [lihat|panggang]
# Siluet pembeda: badan paling besar, topeng jeruji besi dengan mata menyala, celemek kulit panjang, rantai melilit di badan dan lengan kiri, gada berbentuk kunci raksasa.
DATA = dict(kulitTubuh=lambda c: abs(c[0]) > .235 and c[1] > 1.0, res=1.22, genggam=(.80, 1.), dahi=.062, janggut=.9, cfg=dict(tinggi=2.30, bentuk=[(.55, M_ + 'caucasian-male-old'), (.45, M_ + 'african-male-young'), (.70, U_ + 'male-young-maxmuscle-maxweight'), (.30, U_ + 'male-old-averagemuscle-maxweight'), (.45, 'head/head-square'), (.40, 'chin/chin-width-incr'), (.30, 'nose/nose-width3-incr')], ganda=[(.10, 'eyes/*-eye-scale-incr'), (.55, 'eyes/*-eye-bag-incr'), (.30, 'cheek/*-cheek-bones-incr')], kulit=(.22, .19, .165), rambut=('#1b1a19', '#4a4744'), iris=(.30, .85, .95), jenggot=.6, alis='#1b1918', lebat=1.3))

def rambut_(): # hampir gundul, sisa rambut di belakang
    for i in range(150): az = r.choice((-1, 1)) * U(80, 180); e0 = U(-20, 26); sisir(az, e0, e0 - U(8, 14), U(-6, 6), U(.004, .009), U(.007, .011), n=5, off=.002)

def busana_():
    BATAS[0][:] = (-1.75, -.08, -1.75); BATAS[1][:] = (1.45, 3.5, 1.75)
    KM, CL, KLT, TLK = kain('km', '#4b4a42', '#23231f', 260, kot=.7), kain('cl', '#2c2a28', '#141312', 300), kulitB('klt', '#3b241a', '#1a0f0b', '#6e4a34', .6), kulitB('tlk', '#241a16', '#0f0b09', '#4c3a30', .55); BSI = logam('bsi', '#6c7074', '#2a2c2f', .42, '#5a3220'); PRG = logam('prg', '#8a6a30', '#3a2a14', .40, '#2f5a4c'); KRT = kain('krt', '#6a2a20', '#34120e', 300, kot=.6)
    pakai('kemeja', kemejaF(.62), KM, .0085, 7000); celana(CL, .018); [bot(s, .27, tali=(.03, .10, .17)) for s in 'LR']
    # celemek kulit panjang, menggantung dari dada sampai betis
    pakai('celemekA', lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .034 - kr2(p) * .5, -(tubuh(p) - .016)), np.maximum(np.abs(p[:, 0]) - .165 * q_ - .10 * np.clip(YB + .30 - p[:, 1], 0, .3), .02 - p[:, 2])), np.maximum(p[:, 1] - nk[1] + .115, YB - .02 - p[:, 1])), KLT, .0080, 6500)
    rok('celemekB', KLT, .66, .06, dl=.050, tebal=.011, lp=.012, n=4, muka=7000, tul=('pinggul', 'pahaL', 'pahaR', 'betisL', 'betisR'), k=.10, belah=lambda p: np.maximum(np.abs(p[:, 0]) - .012, 9 * 0 + np.where(p[:, 2] > 0, .08 - p[:, 2], -p[:, 2] * 0 - (.03 - p[:, 2])) * 0 + (p[:, 2] + .04)))
    [pakai(f'tcl{s}', lambda p, s=s: np.maximum(np.maximum(tubuh(p) - .044, -(tubuh(p) - .026)), np.maximum(np.abs(p[:, 0] - s * .115 * q_) - .022, np.maximum(YB + .05 - p[:, 1], p[:, 1] - nk[1] - .06))), TLK, .0075, 2200) for s in (-1, 1)]
    sabuk(.082, .034, TLK, BSI, YB + .02); [gelang(s, .42, .98, (.52, .70, .88), m=TLK, mt=BSI) for s in 'LR']
    # pelindung bahu besi dengan paku
    for s in 'LR':
        m_ = 1 if s == 'L' else -1; c_ = sh[s] + A(m_ * .012, .030, 0); bentuk('bahu' + s, lambda p: np.maximum(np.maximum(ell(tuple(c_), (.165, .135, .160))(p), -ell(tuple(c_), (.148, .118, .143))(p)), c_[1] - .030 - p[:, 1]), BSI, ['lengan' + s, 'dada'], .0090, 3200, .10); bentuk('lisB' + s, lambda p: np.maximum(np.abs(np.hypot(p[:, 0] - c_[0], (p[:, 2] - c_[2]) * 1.02) - .158) - .012, np.abs(p[:, 1] - c_[1] + .024) - .014), PRG, ['lengan' + s, 'dada'], .0080, 1500, .10)
        for k in range(3): t = (-.6 + .6 * k); d_ = A(m_ * .62, .72, t * .8); d_ /= np.linalg.norm(d_); q = c_ + d_ * A(.150, .122, .146); bentuk(f'paku{s}{k}', cap(q, q + d_ * .070, .020, .002), BSI, ['lengan' + s, 'dada'], .0070, 260, .10)
    # rantai: mata rantai elips menyusuri lintasan
    def rantai(nama, Q, tul, rr=.030, tb=.0085):
        Q = np.array(Q); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; n = int(d[-1] / (rr * 1.45)); L_ = []
        for i in range(n): t = (i + .5) / n * d[-1]; c = np.array([np.interp(t, d, Q[:, k]) for k in range(3)]); e = np.array([np.interp(min(t + .01, d[-1]), d, Q[:, k]) - np.interp(max(t - .01, 0), d, Q[:, k]) for k in range(3)]); e /= np.linalg.norm(e); b = np.cross(e, A(0, 1, .3) if i % 2 else A(1, .2, 0)); b /= np.linalg.norm(b); L_.append((c, e, b))
        def f(p):
            o = np.full(len(p), 9., np.float32)
            for c, e, b in L_: v = p - c; m = (np.abs(v) < rr * 1.9).all(1); w = v[m]; u, h = w @ e, w @ b; g_ = w @ np.cross(e, b); o[m] = np.minimum(o[m], np.hypot(np.hypot(np.maximum(np.abs(u) - rr * .45, 0) , h) - rr * .62, g_) - tb)
            return o
        bentuk(nama, f, BSI, tul, .0062, min(9000, n * 230), .08)
    zD = lambda x, y: depanX(x, y, .060); zB = lambda x, y: belakX(x, y, .050)
    a0, a1 = sh['L'] + A(.0, .09, .0), A(-XT * .92, YB + .10, 0); D_ = [a0 + (a1 - a0) * t for t in np.linspace(0, 1, 11)]; rantai('rantaiD', [A(q[0], q[1], zD(q[0], q[1])) if 0 < i < 10 else A(q[0], q[1], .02) for i, q in enumerate(D_)], ['dada', 'perut', 'pinggul']); rantai('rantaiB', [A(q[0], q[1], zB(q[0], q[1])) if 0 < i < 10 else A(q[0], q[1], -.02) for i, q in enumerate(D_)], ['dada', 'perut', 'pinggul'])
    u = (hn['L'] - el['L']); L2 = np.linalg.norm(u); u = u / L2; n1_ = np.cross(u, A(0, 0, 1)); n1_ /= np.linalg.norm(n1_); n2_ = np.cross(u, n1_); rantai('rantaiL', [el['L'] + u * L2 * (.20 + .70 * t) + (n1_ * math.cos(t * 25) + n2_ * math.sin(t * 25)) * (.098 - .024 * t) for t in np.linspace(0, 1, 90)], ['hastaL'], .026, .0078)
    pjL = HD['L'][0]; rantai('rantaiG', [HD['L'][4] + A(0, -.03, 0) + A(.02 * math.sin(t * 5), -.62 * t, .03 * t) for t in np.linspace(0, 1, 12)], ['tanganL'], .034, .0095); bentuk('kait', G(.006, *[cap(a_, b_, .015) for a_, b_ in zip(*(lambda K_: (K_, K_[1:]))([HD['L'][4] + A(.03 + .055 * math.cos(t), -.70 - .06 * math.sin(t), .03) for t in np.linspace(-1.3, 2.7, 9)]))]), BSI, ['tanganL'], .0075, 900)
    # gelang kunci di pinggang
    kc = A(XT * .95, YB - .11, .10); bentuk('ringK', lambda p: np.hypot(np.hypot(p[:, 1] - kc[1], p[:, 2] - kc[2]) - .070, p[:, 0] - kc[0]) - .0075, BSI, ['pinggul', 'pahaL'], .0070, 1200)
    for k in range(4): t = -2.3 + k * .50; q = kc + A(0, .070 * math.sin(t), .070 * math.cos(t)); bentuk(f'kunci{k}', G(.002, cap(q, q + A(0, -.105, .012 * (k - 1.5)), .0065), box(tuple(q + A(0, -.092, .014 + .012 * (k - 1.5))), (.004, .012, .013), .002)), PRG if k % 2 else BSI, ['pinggul', 'pahaL'], .0062, 420)
    # topeng: helm besi dengan jeruji tegak di depan wajah
    kz = lambda p, d: np.sqrt((p[:, 0] / (RX + d)) ** 2 + ((p[:, 1] - KC[1]) / (RY + d)) ** 2 + ((p[:, 2] - KC[2]) / (RZ + d)) ** 2); yM = ME_[1]; q3 = KC_
    bentuk('helm', lambda p: np.maximum(np.maximum(np.abs(kz(p, .030) - 1) * RX - .0085, yM + .052 * q3 - p[:, 1] - 3. * np.clip(KC[2] + .01 - p[:, 2], 0, .05)), 0 * p[:, 0] + yM - .10 * q3 - p[:, 1]), BSI, ['kepala'], .0072, 6500)
    rM = lambda p: np.hypot(p[:, 0] / (RX + .036), (p[:, 2] - KC[2]) / (RZ + .040))
    for nm, y, h in (('lisT', yM + .056 * q3, .015), ('lisM', yM - .034 * q3, .010), ('lisW', yM - .098 * q3, .015)): bentuk(nm, lambda p, y=y, h=h: np.maximum(np.maximum(np.abs(rM(p) - 1) * .09 - .0085, np.abs(p[:, 1] - y) - h), KC[2] - .02 - p[:, 2]), PRG if nm == 'lisT' else BSI, ['kepala'], .0062, 1700)
    for k in range(9): t = (k - 4) * .30; x, z = (RX + .037) * math.sin(t), KC[2] + (RZ + .041) * math.cos(t); bentuk(f'jeruji{k}', cap((x, yM - .100 * q3, z), (x, yM + .060 * q3, z), .0072), BSI, ['kepala'], .0058, 420)
    bentuk('jambul', lambda p: np.maximum(np.maximum(kz(p, .062) - 1, 1 - kz(p, .030)) * RX, np.maximum(np.abs(p[:, 0]) - .011, yM + .055 * q3 - p[:, 1])), PRG, ['kepala'], .0068, 1500)
    # gada kunci raksasa di tangan kanan: gagang, cincin pegangan bawah, kepala bergerigi
    pj, ax, sm, pl, mid = HD['R']; c0 = (mid + pj) / 2 + ax * .040 + pl * .044; fw = sm
    bentuk('gagang', cap(c0 - fw * .30, c0 + fw * 1.02, .027, .030), BSI, ['tanganR'], .0085, 2400); [bentuk(f'cin{k}', cap(c0 + fw * (t - .020), c0 + fw * (t + .020), .043), PRG, ['tanganR'], .0085, 700) for k, t in enumerate((.24, .54, 1.02))]
    cr = c0 - fw * .44
    def ringG(p): v = p - cr; a_, b_, d_ = v @ fw, v @ ax, v @ pl; return np.hypot(np.hypot(a_, b_) - .135, d_) - .026
    bentuk('ringG', ringG, PRG, ['tanganR'], .0085, 3000)
    def gigiF(p):
        v = p - c0; a_, b_, d_ = v @ fw, v @ ax, np.abs(v @ pl) - .038; kot = lambda x0, x1, y0, y1: np.maximum(np.maximum(x0 - a_, a_ - x1), np.maximum(y0 - b_, b_ - y1)); f = np.minimum.reduce([kot(.62, .74, .0, .30), kot(.86, .98, .0, .30), kot(.62, .98, .0, .105), kot(.62, .69, .27, .38), kot(.91, .98, .27, .38)]); return np.maximum(f, d_)
    bentuk('gigi', gigiF, BSI, ['tanganR'], .0085, 5200); ekor()
