"""Suara film pembuka Jamu Run (17 detik), dihitung dari kode: malam, gong, suling, langkah, desir, lalu lagu "lari" milik gamenya. python3 sinema_pembuka_suara.py lari.npz keluar.wav"""
import numpy as np, sys, wave
from scipy.signal import butter, sosfilt, resample_poly
R = 44100; L = 17.0; N = int(R * L); rg = np.random.RandomState(4); KI, KA = np.zeros(N), np.zeros(N); A, B, C, D, E = 0, 92 / 24, 148 / 24, 208 / 24, 328 / 24
def tambah(y, t, v=1, pan=0):
    i = int(t * R); y = y[:max(0, N - i)] * v; KI[i:i + len(y)] += y * np.sqrt((1 - pan) / 2) * 1.414; KA[i:i + len(y)] += y * np.sqrt((1 + pan) / 2) * 1.414
T = lambda d: np.arange(int(R * d)) / R; saring = lambda x, a, b=None, o=2: sosfilt(butter(o, [a, b] if b else a, 'band' if b else 'low', fs=R, output='sos'), x); derau = lambda d: rg.normal(0, 1, int(R * d))
def amplop(t, a, p): return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / p)
def gong(v=1, f=72): t = T(6); return v * sum(k * np.sin(2 * np.pi * f * h * t + 1.6 * np.sin(2 * np.pi * .9 * t) * (h < 1.2)) * np.exp(-t / d) for h, k, d in ((1, 1, 2.4), (1.014, .7, 2.2), (2.02, .38, 1.3), (2.76, .2, .8), (4.1, .10, .4))) * np.minimum(1, t / .012)
def suling(f, d, v=.2): t = T(d + .25); vib = 1 + .010 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .5); ph = 2 * np.pi * np.cumsum(f * vib) / R; e = np.minimum(1, t / .09) * np.minimum(1, np.maximum(0, d + .22 - t) / .2); return v * e * (np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph)) + .05 * v * e * saring(derau(d + .25)[:len(t)], f * .9, f * 2.4)
def saron(f, d=.5, v=.2): t = T(d); return v * amplop(t, .002, d * .28) * (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .06) + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .02))
def kendang(jenis, v=.5): t = T(.35); f = {'dung': 92, 'tak': 330, 'tong': 175}[jenis]; y = np.sin(2 * np.pi * (f * t + f * .35 * .05 * (1 - np.exp(-t / .05)))) * np.exp(-t / (.13 if jenis == 'dung' else .055)); return v * (y + .5 * saring(derau(.35)[:len(t)], 900, 4000) * np.exp(-t / .014))
def desir(d=.7, v=.3, a=500, b=3200): t = T(d); k = np.sin(np.pi * t / d) ** 2.2; return v * k * (saring(derau(d)[:len(t)], a, b))
def langkah(v=.16): t = T(.09); return v * np.exp(-t / .016) * saring(derau(.09)[:len(t)], 260, 1500) * 2.4 + v * .8 * np.sin(2 * np.pi * 105 * t) * np.exp(-t / .02)
def mendaki(d, v=.2): t = T(d); return v * (t / d) ** 2.4 * saring(derau(d)[:len(t)], 700, 6000)
P = [0, 262, 294, 311, 392, 415, 523, 587, 622, 784] # nada pelog kira-kira
# malam: angin rendah, air, jangkrik
t = T(L)[:N]; w = saring(rg.normal(0, 1, N), 90, 420) * (.030 + .012 * np.sin(2 * np.pi * .13 * t)); redup = np.interp(t, [0, 1, C + 2.3, D, L], [.2, 1, 1, .25, .25]); KI += w * redup; KA += np.roll(w, 900) * redup
# serangga malam di kejauhan: desis rata yang bergetar halus. Versi pertama memakai nada tunggal 4 kHz yang terdengar seperti burung aneh (dr. Marcus, 26 Des)
for sisi, KN in ((0, KI), (1, KA)): q = saring(rg.normal(0, 1, N), 4300, 6200) * (.55 + .45 * np.sin(2 * np.pi * (13.1 + sisi * .7) * t)) * (.7 + .3 * np.sin(2 * np.pi * (.31 + .07 * sisi) * t + sisi)); KN += .0075 * q * redup
# A: gong dan suling di atas nada panjang
tambah(gong(.24), .12); q = T(4.4); e = np.sin(np.pi * np.minimum(1, q / 4.4)) ** .8; tambah(.055 * e * (np.sin(2 * np.pi * 131 * q) + .7 * np.sin(2 * np.pi * 196.4 * q) + .5 * np.sin(2 * np.pi * 262.7 * q)), 0)
for x, n, d in ((.75, 6, .75), (1.5, 5, .35), (1.85, 4, .95), (2.8, 5, .30), (3.1, 3, .75)): tambah(suling(P[n], d, .15), x, 1, .15)
# B: mengendap: saron pendek, langkah kecil cepat, desir tiap tuyul lewat kamera
k8 = 60 / 146 / 2
for i, n in enumerate((3, 0, 3, 4, 0, 3, 1, 0, 3, 0, 4, 5, 0, 4, 3, 0)[:int((C - B) / k8) + 1]):
    if n and B + i * k8 < C: tambah(saron(P[n], .22, .22), B + i * k8, 1, -.2 + .4 * (i % 2)); 
    if i % 4 == 0: tambah(kendang('dung', .46), B + i * k8)
    if i % 4 == 2: tambah(kendang('tak', .22), B + i * k8, 1, .3)
def derap(t0, t1, dekat, laju=9.2, v=.24):
    for j in range(3):
        x = t0 + j * .037
        while x < t1: g = np.exp(-((x - dekat[j]) / .55) ** 2); tambah(langkah(v * (.16 + g)), x, 1, float(np.clip((x - dekat[j]) * 1.2, -.8, .8))); x += 1 / laju * rg.uniform(.92, 1.08)
lwB = [B + z for z in (1.2, 1.75, 2.22)]; derap(B, C, lwB); [tambah(desir(.55, .26), z - .30, 1, .5) for z in lwB]
lwC = [C + z for z in (.63, .89, 1.12)]; derap(C, C + 1.9, lwC); [tambah(desir(.5, .30, 600, 4200), z - .25, 1, -.4 + .4 * i) for i, z in enumerate(lwC)]
# butir padi berjatuhan
for i in range(90): x = rg.uniform(B + .2, C + 1.6); q = T(.02); p_ = rg.uniform(900, 1900); tambah(.05 * saring(derau(.02)[:len(q)], p_, p_ * 2.2) * np.exp(-q / .0035), x, 1, rg.uniform(-.6, .6))
# C: kaget, hening sebentar, lalu ancang-ancang
tambah(kendang('tak', .5), C + .72); [tambah(saron(P[n], .4, .15), C + .72 + i * .035) for i, n in enumerate((3, 5, 6, 8))]; tambah(kendang('dung', .34), C + 1.42); tambah(kendang('dung', .42), C + 1.80)
for i in range(7): tambah(kendang('tong' if i % 2 else 'dung', .20 + .05 * i), D - .52 + i * .074)
tambah(mendaki(.7, .22), D - .7)
# D–E: lagu lari dari gamenya, langkah Bu Sari, desir kamera
z = np.load(sys.argv[1]); y = resample_poly(z['a'].astype(float), 441, int(z['sr']) // 100); akhir = E + 1.62; m = y[:int((akhir - D) * R)].copy(); m[-int(.05 * R):] *= np.linspace(1, 0, int(.05 * R)); tambah(m, D, .95); tambah(gong(.42), D)
x = D + .10
while x < akhir: tambah(langkah(.11), x, 1, .08 * (-1) ** int(x * 6)); x += 7 / 24
tambah(desir(.9, .34, 400, 3000), E + .75, 1, .1); tambah(desir(.5, .26, 700, 5200), E + .10, 1, .4)
# judul
tambah(mendaki(.5, .26), akhir - .5); tambah(gong(.62, 66), akhir); tambah(kendang('dung', .8), akhir); [tambah(saron(P[n] * o, 1.6, .15), akhir + i * .02, 1, (-.4, 0, .4, .1)[i]) for i, (n, o) in enumerate(((3, 1), (5, 1), (3, 2), (6, 2)))]
X = np.stack([KI, KA]); X = X / max(abs(X).max(), 1e-9); X = np.tanh(X * 2.1) / np.tanh(2.1) * .89; X[:, -int(.35 * R):] *= np.linspace(1, 0, int(.35 * R)); X[:, :int(.02 * R)] *= np.linspace(0, 1, int(.02 * R))
W = wave.open(sys.argv[2], 'wb'); W.setnchannels(2); W.setsampwidth(2); W.setframerate(R); W.writeframes((X.T * 32767).astype('<i2').tobytes()); W.close()
for n_, a_, b_ in (('A', A, B), ('B', B, C), ('C', C, D), ('D', D, E), ('E', E, L)): s_ = X[:, int(a_ * R):int(b_ * R)]; print(n_, 'rms %.3f puncak %.2f' % (np.sqrt((s_ ** 2).mean()), abs(s_).max()))
