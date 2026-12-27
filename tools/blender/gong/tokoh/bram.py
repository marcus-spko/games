# Bram, bekas rekan Finn, sekarang kuli angkut di kantor pelabuhan. Dijalankan dari manusia.py: python3 manusia.py bram [lihat|panggang]
# Siluet pembeda: badan paling besar, ikat kepala dengan dua ujung simpul, lengan telanjang, sarung terlipat di pinggang, dayung sebagai senjata dan tameng.
DATA = dict(kulitTubuh=lambda c: (abs(c[0]) > .185 and c[1] > .80) or (c[2] > -.02 and abs(c[0]) < .17 and c[1] > 1.05), genggam=(.55, 1.), dahi=.058, kulitLeher=.11, janggut=.62, cfg=dict(tinggi=1.84, bentuk=[(.45, M_ + 'asian-male-young'), (.30, M_ + 'african-male-young'), (.25, M_ + 'asian-male-old'), (.55, U_ + 'male-young-maxmuscle-maxweight'), (.45, U_ + 'male-young-maxmuscle-averageweight'), (.40, 'head/head-square'), (.45, 'head/head-round'), (.45, 'chin/chin-width-incr'), (.35, 'nose/nose-width3-incr'), (.25, 'nose/nose-scale-horiz-incr')], ganda=[(-.10, 'eyes/*-eye-scale-incr'), (.45, 'cheek/*-cheek-volume-incr'), (.25, 'cheek/*-cheek-bones-incr'), (.20, 'eyes/*-eye-bag-incr')],
    kulit=(.235, .108, .056), rambut=('#0b0808', '#2e2420'), iris=(.055, .030, .014), jenggot=1.0, alis='#100b09', lebat=1.5))

def rambut_(): # cepak sangat pendek; sebagian besar tertutup ikat kepala
    for i in range(210): az = U(-180, 180); lo_ = 34 if abs(az) < 45 else 8 if abs(az) < 80 else -26; e0 = U(lo_ + 4, 88); sisir(az, e0, e0 - U(6, 11), U(-6, 6), U(.003, .006), U(.005, .008), n=4, off=.001)

def busana_():
    RP, SR, CL, IK, TL = kain('rp', '#5d4a6b', '#2c2136', 260, kot=.45), kain('sr', '#8c7a5c', '#4d402c', 380, motif=('#5a3a24', '#3f2a1c', 30), kot=.4), kain('cl', '#33302e', '#191716', 300), kain('ik', '#9c4f27', '#542510', 340, kot=.35), kain('tl', '#9a8560', '#5a4a30', 520, kot=.3); KYU = kulitB('kyu', '#7a5534', '#3b2615', '#b08a5c', .7)
    # rompi terbuka tanpa lengan
    buka = lambda p: np.maximum(np.abs(p[:, 0]) - (.045 + .16 * np.clip(p[:, 1] - (YB + .16), 0, .40)), -p[:, 2]) # rompi terbuka di depan, melebar ke atas
    pakai('rompi', lambda p: np.maximum(np.minimum(np.maximum(np.maximum(tubuh(p) - .024 - kr2(p) * .8, badanA(p, .02, .006)), tdkTgn(p)), np.maximum(tubuh(p) - .026 - kerut(p) * .5, lgn(p, -.10, .26, .16))), -buka(p)), RP, .0080, 11000)
    celana(CL, .016, ak['L'][1] + .13); rok('sarung', SR, .40, .10, dl=.036, tebal=.009, lp=.020, n=6, muka=9000, tul=('pinggul', 'pahaL', 'pahaR'), k=.09, belah=lambda p: np.maximum(np.abs(p[:, 0] - .05) - .05 - .30 * np.clip(YB - .08 - p[:, 1], 0, 1), -p[:, 2]))
    pakai('lipatan', lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .058 - .006 * np.sin(p[:, 0] * 40 + p[:, 1] * 60), np.abs(p[:, 0]) - XT - .06), np.abs(p[:, 1] - (YB + .012)) - .046), -(tubuh(p) - .034)), SR, .0085, 5200); zz = depanX(.045, YB, .062); pita('ujungS', [(.045, YB + .03, zz), (.050, YB - .08, zz + .020), (.055, YB - .20, zz + .030)], [.040, .055, .062], SR, ['pinggul', 'pahaL'], .008, .012, 10)
    pakai('tali', lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .070, np.abs(p[:, 0]) - XT - .08), np.abs(p[:, 1] - (YB + .020)) - .010), -(tubuh(p) - .054)), TL, .0065, 1800)
    [bot(s, .19, tali=(.04, .10)) for s in 'LR']; [gelang(s, .55, .96, (.62, .75, .88), m=KYU, mt=TL) for s in 'LR']
    # ikat kepala: lilitan di dahi dan dua ujung simpul di belakang samping
    yk = ME_[1] + .073 * KC_; HL = lambda p: np.hypot(p[:, 0] / (RX + .012), (p[:, 2] - KC[2]) / (RZ + .012)); gr = lambda p: .0035 * np.sin((p[:, 1] - yk) * 210 + np.arctan2(p[:, 0], p[:, 2] - KC[2]) * 2)
    bentuk('ikat', lambda p: np.maximum(np.abs(HL(p) - 1.03) * RX - .0095 - gr(p), np.abs(p[:, 1] - yk - .20 * np.clip(KC[2] - p[:, 2], -.12, .12)) - .026), IK, ['kepala'], .0058, 5200)
    kub = lambda p: np.sqrt((p[:, 0] / (RX + .020)) ** 2 + ((p[:, 1] - KC[1]) / (RY + .022)) ** 2 + ((p[:, 2] - KC[2]) / (RZ + .020)) ** 2); bentuk('tudungK', lambda p: np.maximum(np.maximum(np.abs(kub(p) - 1.0) * RX - .0120, yk - .004 - p[:, 1] + .20 * np.clip(KC[2] - p[:, 2], -.12, .12)), .0 * p[:, 0]), IK, ['kepala'], .0060, 5200)
    ks = A(.052, yk + .018, KC[2] - RZ - .022); bentuk('simpul', ell(tuple(ks), (.026, .020, .017)), IK, ['kepala'], .0050, 900)
    for i, (dx, dy) in enumerate(((.075, .055), (.060, -.085))): pita(f'ujungI{i}', [ks, ks + A(dx * .5, dy * .5 + .012, -.020), ks + A(dx, dy, -.030)], [.013, .024, .010], IK, ['kepala'], .0050, .006, 8)
    # tali karung menyilang di dada dan pengait besi di pinggang
    pakai('selempang', lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .038, np.abs((p[:, 1] - (nk[1] - .20)) * .80 + p[:, 0] * .72) - .014), np.maximum(badanA(p, .03, .02), tdkTgn(p))), -(tubuh(p) - .024)), TL, .0065, 3200)
    # dayung: gagang panjang digenggam tangan kanan, daun lebar di atas
    pj, ax, sm, pl, mid = HD['R']; c0 = (mid + pj) / 2 + ax * .034 + pl * .034; fw = sm; BATAS[0][0] = -1.5; BATAS[0][2] = -1.4; BATAS[1][2] = 1.35; BATAS[0][1] = -.25; BATAS[1][1] = 2.6
    bentuk('gagang', cap(c0 - fw * .62, c0 + fw * .66, .0195, .0185), KYU, ['tanganR'], .0060, 2200); bentuk('tumpu', G(.008, cap(c0 - fw * .62 - ax * .055, c0 - fw * .62 + ax * .055, .017), cap(c0 - fw * .66, c0 - fw * .58, .020)), KYU, ['tanganR'], .0060, 700)
    def daun(p): q = p - A(*(c0 + fw * .92)); t = q @ A(*fw); w = q @ A(*ax); d = q @ A(*pl); lb = .098 * np.clip(1 - np.abs(t / .30) ** 4, 0, 1) ** .5 * (1 + .18 * t / .3); return np.maximum(np.maximum(np.abs(w) - lb, np.abs(d) - .011 - .012 * np.clip(1 - np.abs(w) / .03, 0, 1)), np.abs(t) - .30)
    bentuk('daunD', daun, KYU, ['tanganR'], .0062, 3000)
    for k, t in enumerate((-.10, .02, .12)): bentuk(f'lilit{k}', cap(c0 + fw * (t - .014), c0 + fw * (t + .014), .0245), TL, ['tanganR'], .0055, 400)
