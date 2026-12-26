# Lyra, Juru Mantra dari perguruan di hutan bakau. Dijalankan dari manusia.py: python3 manusia.py lyra [lihat|panggang]
# Siluet pembeda: rambut hitam sebatas dagu, jubah nila berlengan lebar, tongkat akar bakau lebih tinggi dari badannya.
DATA = dict(wanita=True, genggam=(.42, 1.), dahi=.060, cfg=dict(tinggi=1.62, bentuk=[(.80, M_ + 'asian-female-young'), (.20, M_ + 'african-female-young'), (.75, U_ + 'female-young-averagemuscle-averageweight'), (.25, U_ + 'female-young-averagemuscle-minweight'), (.22, M_ + 'proportions/female-young-averagemuscle-averageweight-idealproportions'), (.55, 'head/head-oval'), (.45, 'chin/chin-width-decr'), (.15, 'chin/chin-height-decr'), (.40, 'mouth/mouth-upperlip-volume-incr'), (.45, 'mouth/mouth-lowerlip-volume-incr'), (.20, 'nose/nose-width3-decr'), (.25, 'nose/nose-scale-horiz-decr'), (.15, 'nose/nose-scale-vert-decr')],
    ganda=[(1.05, 'eyes/*-eye-scale-incr'), (.55, 'cheek/*-cheek-bones-incr'), (.30, 'eyes/*-eye-corner2-up')], kulit=(.315, .150, .080), rambut=('#07070b', '#23232f'), iris=(.045, .030, .020), jenggot=0, alis='#0e0c10', lebat=.45))

def rambut_(): # sebatas dagu, poni rata tipis, satu untai lebih panjang di depan telinga
    for i in range(210): az = U(64, 296); jurai(az, az + U(-5, 5), U(16, 84), U(-20, -10), U(.075, .105), U(.0075, .012), U(.004, .011), U(.010, .020), n1=8, n2=7, sebar=U(-.012, .006), omb=U(.001, .004), luar=U(.016, .030), fa=az * .06)
    for i in range(70): s_ = r.choice((-1, 1)); jurai(s_ * U(30, 62), s_ * U(60, 78), U(40, 74), U(-16, -6), U(.085, .125), U(.006, .010), U(.006, .012), U(.012, .020), n1=8, n2=7, sebar=U(-.010, .002), omb=U(.001, .004), luar=.018, fa=i, maju=U(.0, .012))
    for i in range(110): u = U(-.86, .86); lewatAtas(u, U(28, 62), U(150, 176), U(.007, .012), U(.006, .012), U(.008, .016))
    for i in range(95): az = U(-56, 56); sisir(az, U(58, 80), U(5, 11) + abs(az) * .05, U(-5, 5), U(.010, .020), U(.006, .010), n=9, off=U(.006, .011))

def kupas(nama, f): # membuang bagian jala yang tidak pernah terlihat supaya gambar kulit tidak habis untuknya
    o = next(o for o in OBJ if o.name == nama); bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); v = np.array([q.co for q in bm.verts], np.float32); m = f(np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)); n = len(bm.faces)
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(m)[0]], context='VERTS'); print('kupas', nama, n, '→', len(bm.faces), flush=True); bm.to_mesh(o.data); bm.free()

def busana_():
    BATAS[0][0] = -1.3; BATAS[0][2] = -1.1; BATAS[1][2] = 1.0; BATAS[0][1] = -.25 # tongkat menjulur ke luar batas badan
    JN, DL, KI, ST, SL_, CL = kain('jn', '#2b3560', '#141a33', 260, kot=.35), kain('dl', '#b8ab90', '#74694f', 420, kot=.3), kain('ki', '#4a2a1c', '#23130c', 420, motif=('#9a6d33', '#a5834d', 40), kot=.3), kain('st', '#7a2f45', '#3c1420', 320, kot=.3), kain('sl', '#2f7f78', '#164541', 300, kot=.3), kain('cl', '#2e2a35', '#17151b', 300)
    LIS = kain('lis', '#b98d3f', '#6e4c1c', 520, rel=.9, kot=.3); AKR = kulitB('akr', '#5a4332', '#2a1d15', '#8f7258', .75); PRG = logam('prg', '#b08a48', '#4f3a1a', .36, '#3f6a5a'); KCA = B('kca', .12, 0, .7).warna(lin('#5fe0d0')).nyala(lin('#38d8c4'), 2.2)
    lgT_ = lambda p: np.maximum(-(p[:, 1] - (YB - .05)), p[:, 1] - (nk[1] + .026)); lubang = lambda p: np.hypot(p[:, 0], p[:, 2] - nk[2] - .004) - .084 + .55 * np.clip(nk[1] + .005 - p[:, 1], 0, .2) # lubang leher bundar
    buka = lambda p: np.minimum(np.where(p[:, 1] > nk[1] - .16, lubang(p), 9.), np.maximum(np.abs(p[:, 0]) - (.030 + .20 * np.clip(p[:, 1] - (YB + .17), 0, .22)), .0 - p[:, 2])) # belahan depan jubah
    pakai('kemben', lambda p: np.maximum(np.maximum(tubuh(p) - .013, badanA(p, -.02, .020)), np.maximum(np.abs(p[:, 0]) - .15, -vL(p, .075, .75) * .8)), DL, .0065, 6000)
    lebar = lambda p, k=0.: tubuh(p) - .024 - k - kerut(p) * .9 - .060 * np.clip(LG(p), 0, 1.1) ** 1.5 # lengan melebar ke pergelangan
    def LG(p): # 0 di siku, 1 di pergelangan
        o = np.zeros(len(p), np.float32)
        for s in 'LR': v = hn[s] - el[s]; L2 = np.linalg.norm(v); x = p[:, 0] * (1 if s == 'L' else -1); o = np.maximum(o, np.where(x > 0, ((p - el[s]) @ (v / L2)) / L2 * 1.15, 0))
        return o
    lenganF = lambda p, k=0.: np.maximum(lebar(p, k), lgn(p, -.22, 1.80, .19))
    dadaF = lambda p: np.maximum(np.maximum(tubuh(p) - .028 - kr2(p) * .8, lgT_(p)), tdkTgn(p))
    jbF = lambda p: np.maximum(np.minimum(dadaF(p), lenganF(p)), np.maximum(-buka(p), -(lebar(p) + .013)))
    pakai('jubahA', jbF, JN, .0072, 16000)
    kupas('jubahA', lambda p: (np.abs(lebar(p) + .013) < .0045) & (LG(p) < .45)) # lapisan dalam yang tertutup badan dibuang
    pakai('lisL', lambda p: np.maximum(np.maximum(lebar(p, .005), -(lebar(p) + .013)), lgn(p, 1.70, 1.82, .20) * 1.0), LIS, .0055, 2400)
    pakai('kerahL', lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .038 - kr2(p) * .8, np.abs(buka(p) - .010) - .013), np.maximum(lgT_(p), YB + .10 - p[:, 1])), np.maximum(tdkTgn(p) + .02, -(tubuh(p) - .020))), LIS, .0060, 3600)
    rok('kain', KI, YB - ak['L'][1] - .055, .060, dl=.016, tebal=.0075, lp=.013, n=6, belah=lambda p: np.maximum(np.abs(p[:, 0] - .060) - .26 * np.clip(YB - .26 - p[:, 1], 0, 1), -p[:, 2]), muka=9000, tul=('pinggul', 'pahaL', 'pahaR', 'betisL', 'betisR'), k=.09)
    rok('jubahB', JN, YB - kn_['L'][1] + .10, .175, dl=.036, tebal=.0075, lp=.022, n=8, belah=lambda p: np.maximum(np.abs(p[:, 0]) - .075 - .34 * np.clip(YB - p[:, 1], 0, 1), -p[:, 2]), muka=9000, tul=('pinggul', 'pahaL', 'pahaR', 'betisL', 'betisR'), k=.10); kupas('jubahB', lambda p: (rokF(p, .036, .175, .022, 8) < -.004) & (p[:, 1] > kn_['L'][1] + .22) & (p[:, 2] < .02)); kupas('kain', lambda p: (rokF(p, .016, .060, .013, 6) < -.004) & (p[:, 2] < .0) & (p[:, 1] > YB - .45))
    pakai('stagen', lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .046 - .0022 * np.sign(np.sin(p[:, 1] * 150 + p[:, 0] * 14)), np.abs(p[:, 0]) - XT - .03), np.abs(p[:, 1] - (YB + .055)) - .062), -(tubuh(p) - .026)), ST, .0068, 5200)
    pakai('ikat', lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .053, np.abs(p[:, 0]) - XT - .04), np.abs(p[:, 1] - (YB + .050)) - .009), -(tubuh(p) - .040)), LIS, .0060, 1800)
    zz = depanX(-.050, YB + .02, .050); pita('ujung1', [(-.050, YB + .045, zz + .004), (-.056, YB - .06, zz + .020), (-.062, YB - .20, zz + .040), (-.060, YB - .33, zz + .048)], [.016, .024, .030, .030], ST, ['pinggul', 'pahaR'], .005, .009, 8); pita('ujung2', [(-.030, YB + .045, zz + .006), (-.030, YB - .05, zz + .024), (-.034, YB - .17, zz + .040)], [.013, .019, .024], ST, ['pinggul', 'pahaR'], .005, .007, 8)
    celana(CL, .011); kupas('celana', lambda p: ((p[:, 2] < kn_['L'][2] - .005) & (p[:, 1] > ak['L'][1] + .10)) | (p[:, 1] > YB - .16)); kupas('kemben', lambda p: (p[:, 2] < nk[2] + .01) & (p[:, 1] < nk[1] - .06) | (p[:, 1] < YB + .03)); [bot(s, .15, tali=(.03,)) for s in 'LR']
    # selendang di bahu kiri, ujungnya jatuh ke punggung dan memakai tulang yang sama dengan syal Finn
    a0 = nk + A(.060, -.010, .070); Q = [nk + A(-.045, -.185, 0), nk + A(.012, -.095, 0), nk + A(.075, -.028, 0), nk + A(.112, .004, 0)]; Q = [A(q[0], q[1], depanX(q[0], q[1], .046)) for q in Q[:3]] + [nk + A(.112, .010, .000), nk + A(.098, -.045, -.085)]
    ekor(); pita('selendang', [A(*q) for q in dorong(Q, .044)], [.034, .046, .052, .052, .056], SL_, ['dada'], .0065, .008, 12); q0 = nk + A(.098, -.040, -.090); q0[2] = belakX(q0[0], q0[1], .046); pita('selendangB', [q0 + A(0, .010, .004), q0 + A(.004, -.14, -.045), q0 + A(.008, -.32, -.075), q0 + A(.010, -.50, -.085)], [.056, .064, .070, .066], SL_, ['dada', 'syal1', 'syal2'], .0060, .014, 12)
    # berkas lontar di pinggul kiri
    px = XT * .92; c_ = A(px, YB - .055, .035); [bentuk(f'lontar{i}', box(tuple(c_ + A(.012 * i, .002 * (i % 2), 0)), (.0045, .030, .078), .002), DL, ['pinggul'], .004, 300) for i in range(4)]; bentuk('ikatl', K(box(tuple(c_ + A(.018, 0, 0)), (.029, .034, .012), .004), box(tuple(c_ + A(.018, 0, 0)), (.024, .031, .03), .002), .001), ST, ['pinggul'], .0045, 700); bentuk('gantungl', G(.003, cap(c_ + A(.006, .030, 0), c_ + A(-.018, .090, 0), .004)), BT, ['pinggul'], .004, 260)
    # mahkota perunggu tipis dan anting
    HL = lambda p: np.hypot(p[:, 0] / (RX + .031), (p[:, 2] - KC[2]) / (RZ + .031)); yk = ME_[1] + .072
    bentuk('mahkota', lambda p: np.maximum(np.abs(HL(p) - 1) * .085 - .0035, np.abs(p[:, 1] - yk - .10 * np.clip(KC[2] - p[:, 2], -.1, .1) * .6) - .0055), PRG, ['kepala'], .0038, 3000); zt = KC[2] + RZ + .031; bentuk('permata', ell((0, yk - .010, zt + .002), (.007, .011, .006)), KCA, ['kepala'], .0032, 300)
    # tongkat akar bakau: digenggam tangan kanan; ujung atasnya cakar akar yang memegang gong kecil dan kaca bercahaya
    pj, ax, sm, pl, mid = HD['R']; c0 = (mid + pj) / 2 + ax * .030 + pl * .030; fw = sm; g_ = lambda t: ax * (.010 * math.sin(t * 7.) + .006 * math.sin(t * 17.)) + pl * (.008 * math.sin(t * 9. + 1.)); TT = np.linspace(-.93, .62, 34); nl = g_(0.); PT = [c0 + fw * t + (g_(t) - nl) * min(1, abs(t) * 6) for t in TT]
    bentuk('tongkat', G(.006, *[cap(a_, b_, .0145 + .0030 * math.sin(t * 23) + .004 * max(0, t - .3), .0145 + .0030 * math.sin((t + .047) * 23) + .004 * max(0, t - .25)) for t, a_, b_ in zip(TT, PT, PT[1:])]), AKR, ['tanganR'], .0050, 5200)
    lt = lambda t, r0=.017: cap(c0 + fw * (t - .045), c0 + fw * (t + .045), r0); bentuk('genggaman', lambda p: lt(0.)(p) - .0016 * np.abs(np.sin(((p - A(*c0)) @ A(*fw)) * 250)), BT, ['tanganR'], .0048, 1000)
    pc = PT[-1]; R_ = .085
    for i, (x0, th) in enumerate(((1, 2.55), (-1, 2.05), (.25, 1.3))): # tiga akar melengkung
        ar = ax * x0 * (1 if i < 2 else .3) + pl * (0 if i < 2 else -1.); ar = ar / np.linalg.norm(ar); L_ = [pc + ar * R_ * math.sin(t) * (1.05 if i < 2 else .8) + fw * (R_ * (1 - math.cos(t))) for t in np.linspace(0, th, 12)]; bentuk(f'akar{i}', G(.004, *[cap(a_, b_, .0125 * (1 - .062 * j), .0125 * (1 - .062 * (j + 1))) for j, (a_, b_) in enumerate(zip(L_, L_[1:]))]), AKR, ['tanganR'], .0045, 1500)
    cg = pc + fw * R_ * .98; f_ = pl # gong kecil menghadap depan
    def gongF(p): q = p - A(*cg); d = q @ A(*f_); rr = np.linalg.norm(q - d[:, None] * A(*f_), axis=1); return np.minimum(np.maximum(np.abs(d) - .0065, rr - .046), np.maximum(np.abs(d) - .010, np.abs(rr - .046) - .0045))
    bentuk('gong', gongF, PRG, ['tanganR'], .0036, 2400); bentuk('kaca', cap(cg, cg + A(0, .002, 0), .020), KCA, ['tanganR'], .0040, 700)
    pakai('gelangL', lambda p: np.maximum(np.maximum(tubuh(p) - .010, np.abs((p - hn['L']) @ ((hn['L'] - el['L']) / np.linalg.norm(hn['L'] - el['L'])) + .012) - .006), np.maximum(-(tubuh(p) + .002), .1 - p[:, 0])), PRG, .0042, 700)
