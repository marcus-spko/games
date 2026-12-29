"""Suara film penutup Jamu Run (13,5 detik), dihitung dari kode: air terjun, suling pagi, langkah berat Raja, lalu gending hangat. Musiknya satu lagu utuh yang tidak pernah terputus. python3 sinema_akhir_suara.py keluar.wav"""
import numpy as np, sys, wave
from scipy.signal import butter, sosfilt, resample_poly
R = 44100; L = 13.5; N = int(R * L); rg = np.random.RandomState(9); KI, KA = np.zeros(N), np.zeros(N); B, C, J = 4.0, 8.0, 11.5; K = .5 # adegan A 0, B 4, C 8, tulisan Tamat 11,5; satu ketuk setengah detik
def tambah(y, t, v=1, pan=0): i = int(t * R); y = y[:max(0, N - i)] * v; KI[i:i + len(y)] += y * np.sqrt((1 - pan) / 2) * 1.414; KA[i:i + len(y)] += y * np.sqrt((1 + pan) / 2) * 1.414
T = lambda d: np.arange(int(R * d)) / R; saring = lambda x, a, b=None, o=2: sosfilt(butter(o, [a, b] if b else a, 'band' if b else 'low', fs=R, output='sos'), x); derau = lambda d: rg.normal(0, 1, int(R * d))
def amplop(t, a, p): return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / p)
def gong(v=1, f=72): t = T(6); return v * sum(k * np.sin(2 * np.pi * f * h * t + 1.6 * np.sin(2 * np.pi * .9 * t) * (h < 1.2)) * np.exp(-t / d) for h, k, d in ((1, 1, 2.4), (1.014, .7, 2.2), (2.02, .38, 1.3), (2.76, .2, .8), (4.1, .10, .4))) * np.minimum(1, t / .012)
def suling(f, d, v=.2): t = T(d + .25); vib = 1 + .010 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .5); ph = 2 * np.pi * np.cumsum(f * vib) / R; e = np.minimum(1, t / .09) * np.minimum(1, np.maximum(0, d + .22 - t) / .2); return v * e * (np.sin(ph) + .22 * np.sin(2 * ph) + .06 * np.sin(3 * ph)) + .05 * v * e * saring(derau(d + .25)[:len(t)], f * .9, f * 2.4)
def saron(f, d=.5, v=.2): t = T(d); return v * amplop(t, .002, d * .28) * (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .06) + .25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / .02))
def kendang(jenis, v=.5): t = T(.35); f = {'dung': 92, 'tak': 330, 'tong': 175}[jenis]; y = np.sin(2 * np.pi * (f * t + f * .35 * .05 * (1 - np.exp(-t / .05)))) * np.exp(-t / (.13 if jenis == 'dung' else .055)); return v * (y + .5 * saring(derau(.35)[:len(t)], 900, 4000) * np.exp(-t / .014))
def desir(d=.7, v=.3, a=500, b=3200): t = T(d); k = np.sin(np.pi * t / d) ** 2.2; return v * k * (saring(derau(d)[:len(t)], a, b))
t = np.arange(N) / R; H = [0, 262, 294, 330, 392, 440, 523, 587, 659, 784, 880] # nada pentatonik terang: C D E G A
# air: deras di adegan A, menjauh di B, tipis di C
air = saring(rg.normal(0, 1, N), 350, 2600) * .10 + saring(rg.normal(0, 1, N), 2600, 7000) * .035; g_ = np.interp(t, [0, .5, 3.6, 4.4, 8, L], [.25, 1, 1, .30, .14, .10]); KI += air * g_ * .36; KA += np.roll(air, 1700) * g_ * .55
def kicau(x, f, pan, v=.030): # burung pagi: tiga siulan pendek melengkung
    for i in range(3): q = T(.10); tambah(v * np.sin(np.pi * q / .10) ** 2 * np.sin(2 * np.pi * np.cumsum(f * (1 + .22 * np.sin(np.pi * q / .10) - .05 * i)) / R), x + i * .15, 1, pan)
for x, f, pn in ((.7, 2500, -.6), (2.3, 2900, .5), (3.2, 2400, -.3), (8.6, 2700, .6), (10.4, 2500, -.6), (12.6, 2850, .5)): kicau(x, f, pn)
# dasar: nada panjang berganti tiap 2 detik, dari awal sampai akhir
for x, (a, b, c) in zip(range(0, 14, 2), ((131, 196, 330), (110, 165, 262), (131, 196, 330), (98, 147, 247), (131, 196, 330), (110, 165, 262), (131, 196, 330))):
    q = T(2.5); e = np.minimum(1, q / .35) * np.minimum(1, (2.5 - q) / .5); tambah(.050 * e * (np.sin(2 * np.pi * a * q) * 1.2 + .8 * np.sin(2 * np.pi * b * q) + .45 * np.sin(2 * np.pi * c * 1.001 * q) + .2 * np.sin(2 * np.pi * a * 2 * q)), x)
# lagu: suling di A dan C, saron ringan sepanjang film
tambah(gong(.20), .05)
for k, n, d in ((1, 4, .9), (3, 5, .45), (4, 6, 1.0), (6, 5, .4), (7, 4, .5)): tambah(suling(H[n], d, .17), k * K, 1, .15)
for k, n, d in ((16, 6, .9), (18, 7, .45), (19, 8, .9), (21, 7, .4), (22, 6, .5), (23, 9, 1.5)): tambah(suling(H[n], d, .18), k * K, 1, .15)
for i, n in enumerate((3, 5, 6, 5, 3, 5, 6, 8, 2, 4, 5, 4, 2, 4, 5, 6)): tambah(saron(H[n], .5, .085), i * K / 2, 1, -.3 + .6 * (i % 2))
for i, n in enumerate((1, 0, 1, 2, 3, 0, 2, 0, 1, 0, 1, 2, 4, 3, 2, 1)): n and tambah(saron(H[n], .45, .17), B + i * K / 2, 1, -.2 + .4 * (i % 2)) # nada rendah jenaka untuk Raja
for i, n in enumerate((6, 8, 9, 8, 6, 8, 10, 9, 6, 8, 9, 8, 7, 8)): tambah(saron(H[n], .55, .16), C + i * K / 2, 1, -.35 + .7 * (i % 2)); tambah(saron(H[max(1, n - 5)], .5, .10), C + i * K / 2)
for i in range(8): tambah(kendang('dung', .40), B + i * K); tambah(kendang('tak', .15), B + i * K + K / 2, 1, .3)
for i in range(7): tambah(kendang('dung', .42), C + i * K); tambah(kendang('tak', .22), C + i * K + K / 2, 1, .3); i % 2 and tambah(kendang('tong', .22), C + i * K + K * .75, 1, -.3)
# langkah berat Raja tiap 10 gambar, air ember beriak
for i in range(10):
    x = B + .1 + i * 10 / 24
    if x < C - .1: q = T(.16); tambah(.30 * np.sin(2 * np.pi * (74 * q - 90 * q * q)) * np.exp(-q / .045), x); q = T(.28); tambah(.16 * np.sin(np.pi * q / .28) ** 1.5 * saring(derau(.28)[:len(q)], 700, 2400), x + .06, 1, .5 * (-1) ** i)
# Tamat
for i in range(6): tambah(kendang('tong' if i % 2 else 'dung', .16 + .05 * i), J - .5 + i * .083)
tambah(gong(.55, 66), J); tambah(kendang('dung', .7), J); [tambah(saron(f, 2.0, .15), J + i * .03, 1, (-.4, 0, .4, .1)[i]) for i, f in enumerate((262, 392, 523, 784))]
for i, n in enumerate((6, 8, 9, 10)): tambah(saron(H[n], 1.2, .09), J + .5 + i * .16, 1, -.3 + .2 * i)
X = np.stack([KI, KA]); X = X / max(abs(X).max(), 1e-9); X = np.tanh(X * 2.0) / np.tanh(2.0) * .89; X[:, -int(.5 * R):] *= np.linspace(1, 0, int(.5 * R)) ** 1.5; X[:, :int(.05 * R)] *= np.linspace(0, 1, int(.05 * R))
W = wave.open(sys.argv[1], 'wb'); W.setnchannels(2); W.setsampwidth(2); W.setframerate(R); W.writeframes((X.T * 32767).astype('<i2').tobytes()); W.close()
q = [float(np.sqrt((X[:, int(a * R):int((a + .25) * R)] ** 2).mean())) for a in np.arange(0, L - .6, .25)]; print('keras tiap 0,25 dtk: paling pelan %.3f di %.2f, tengah %.3f, paling keras %.3f' % (min(q), q.index(min(q)) * .25, np.median(q), max(q))); print([round(z, 2) for z in q])
