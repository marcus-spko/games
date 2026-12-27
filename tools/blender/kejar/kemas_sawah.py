"""Mengemas hasil sawah.py ke lab/jamu-sawah/img (warna senja, lembar gerak kerbau dan orang-orangan)."""
import cv2, numpy as np, glob, json, os
I, O = '/home/claude/kt/sawah', os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/jamu-sawah/img'; M = {}
rd = lambda f: cv2.imread(f, -1).astype(np.float32) / 255
def simpan(n, a, q=84): cv2.imwrite(f'{O}/{n}.webp', (np.clip(a, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, a.shape[:2], os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def hangat(a, k=(.86, 1.0, 1.13)): a = a.copy(); a[..., :3] *= np.array(k, np.float32); return a
for i in range(4): simpan(f'q{i}', hangat(rd(f'{I}/q{i}.png'))); simpan(f'l{i}', hangat(rd(f'{I}/l{i}.png'), (.95, 1.05, 1.2)))
def lembar(n, pola, ppu_skala, cols, nama):
    F = sorted(glob.glob(f'{I}/{pola}*.png')); A = [rd(f) for f in F]; h, w = A[0].shape[:2]; w_, h_ = round(w * ppu_skala), round(h * ppu_skala); rows = -(-len(F) // cols); S = np.zeros((rows * h_, cols * w_, 4), np.float32)
    for i, a in enumerate(A): a = hangat(a, (.93, 1, 1.07)); a[..., :3] *= a[..., 3:]; a = cv2.resize(a, (w_, h_), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); S[i // cols * h_:(i // cols + 1) * h_, i % cols * w_:(i % cols + 1) * w_] = a
    simpan(n, S, 88); M[n] = dict(fw=w_, fh=h_, cols=cols, idx={nama: [0, len(F)]})
lembar('kerbau', 'kerbau', .95, 4, 'jalan'); lembar('orang', 'orang', .95, 4, 'putar')
a = rd(f'{I}/latar.png'); h, w = a.shape[:2]; pm = a.copy(); pm[..., :3] *= pm[..., 3:]; pm = cv2.GaussianBlur(np.concatenate([pm[:, -60:], pm, pm[:, :60]], 1), (0, 0), .8)[:, 60:-60]; al = pm[..., 3:]; c = pm[..., :3] / np.maximum(al, 1e-4); yy = np.linspace(0, 1, h)[:, None, None]
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (5, 3, 1)], np.float32) / 255
for k, sat, lit, haze, hz in (('malam', .7, (1.05, .8, .6), '#3f7f92', .34), ('subuh', 1.05, (.72, 1.02, 1.35), '#f0a868', .30)):
    q = c * 1.15; g = (q @ np.array([.11, .59, .3], np.float32))[..., None]; q = (g * (1 - sat) + q * sat) * np.array(lit, np.float32); f = np.clip(hz + .38 * (1 - yy) ** 1.6, 0, .85); simpan(f's_{k}', np.concatenate([q * (1 - f) + hx(haze) * f, al], 2), 80)
json.dump(M, open(f'{O}/meta.json', 'w'))
