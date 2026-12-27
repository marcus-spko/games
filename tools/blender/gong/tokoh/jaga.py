# Penjaga malam kantor pelabuhan (dipakai berulang, jadi dibuat hemat). python3 manusia.py jaga [lihat|panggang]
# Siluet pembeda: caping lebar menutup mata, mantel pendek biru kelabu, tongkat pentung di pinggang. Lentera dipasang oleh game di tangan kiri.
DATA = dict(genggam=(.85, .5), dahi=.060, cfg=dict(tinggi=1.68, bentuk=[(.80, M_ + 'asian-male-young'), (.20, M_ + 'caucasian-male-young'), (.7, U_ + 'male-young-averagemuscle-averageweight'), (.3, U_ + 'male-young-averagemuscle-maxweight'), (.45, 'head/head-rectangular'), (.25, 'nose/nose-hump-incr'), (.25, 'chin/chin-width-incr')], ganda=[(.10, 'eyes/*-eye-scale-incr'), (.25, 'eyes/*-eye-bag-incr')], kulit=(.30, .140, .072), rambut=('#0c0908', '#2a211c'), iris=(.05, .03, .015), jenggot=.75, alis='#120d0b', lebat=1.1))

def rambut_():
    for i in range(200): az = U(-180, 180); lo_ = 34 if abs(az) < 45 else 8 if abs(az) < 80 else -28; e0 = U(lo_ + 4, 80); sisir(az, e0, e0 - U(7, 13), U(-6, 6), U(.003, .007), U(.006, .009), n=4, off=.001)

def busana_():
    MT, KM, CL, SB, CP = kain('mt', '#3f4c5e', '#1c242f', 260, kot=.45), kain('km', '#8a806c', '#4f483a', 380), kain('cl', '#35322f', '#1a1817', 300), kain('sb', '#7a3b2a', '#3c1a12', 320), kain('cp', '#8f7748', '#54411f', 620, rel=1., kot=.45)
    pakai('kemeja', kemejaF(1.30), KM, .0080, 5000); pakai('mantel', lambda p: np.minimum(np.maximum(np.maximum(tubuh(p) - .030 - kr2(p), badanA(p, -.02, .016)), np.maximum(tdkTgn(p), -vL(p, .13, .42) * .8)), np.maximum(tubuh(p) - .030 - kerut(p), lgn(p, .02, 1.45, .14))), MT, .0080, 10000)
    rok('ekorM', MT, .30, .16, dl=.030, tebal=.008, lp=.016, n=6, muka=6000, belah=lambda p: np.maximum(np.abs(p[:, 0]) - .012 - .22 * np.clip(YB - p[:, 1], 0, 1), -p[:, 2])); pakai('sabukK', lambda p: np.maximum(np.maximum(np.maximum(tubuh(p) - .050 - .003 * np.sin(p[:, 1] * 160), np.abs(p[:, 0]) - XT - .05), np.abs(p[:, 1] - (YB + .015)) - .042), -(tubuh(p) - .030)), SB, .0075, 3000)
    celana(CL, .013); [bot(s, .24, tali=(.03, .12)) for s in 'LR']; [gelang(s, .55, .97, (.65, .85)) for s in 'LR']
    for i in range(4): y = YB + .10 + i * .060; z = depanX(.030, y, .032); bentuk(f'kc{i}', ell((.030, y, z + .003), (.010, .010, .007)), KN, ['perut', 'dada'], .0045, 160, .06)
    px = -XT * .95; bentuk('pentung', cap((px, YB - .02, -.02), (px - .03, YB - .40, -.05), .017, .024), kulitB('kyp', '#4a3020', '#22140c', '#7a5a3c', .6), ['pinggul', 'pahaR'], .0065, 900)
    HK_ = KC + A(0, .008, .004); Rk = .235 # caping: kerucut landai dari anyaman
    def cpF(p): q = p - A(*HK_); y, z = q[:, 1] * .985 - q[:, 2] * .17, q[:, 1] * .17 + q[:, 2] * .985; rr = np.hypot(q[:, 0], z); return np.maximum((np.abs(y - (.128 - .118 * (rr / Rk) ** .82) - .0015 * np.sin(rr * 260) * np.sin(np.arctan2(q[:, 0], z) * 26)) - .0050) * .82, rr - Rk)
    bentuk('caping', cpF, CP, ['kepala'], .0065, 6500); bentuk('lingkarC', lambda p: (lambda q: np.hypot(np.hypot(q[:, 0], q[:, 1] * .17 + q[:, 2] * .985) - Rk, (q[:, 1] * .985 - q[:, 2] * .17) - .010) - .0075)(p - A(*HK_)), KX_ if 'KX_' in globals() else BT, ['kepala'], .0060, 1800)
    for s in (-1, 1): bentuk(f'taliC{s}', G(.003, *[cap(a_, b_, .0042) for a_, b_ in zip([ME_ + A(s * .084, .05, -.040), ME_ + A(s * .062, -.055, -.02), ME_ + A(s * .012, -.112, .012)], [ME_ + A(s * .062, -.055, -.02), ME_ + A(s * .012, -.112, .012), ME_ + A(0, -.118, .014)])]), BT, ['kepala'], .0045, 500)
