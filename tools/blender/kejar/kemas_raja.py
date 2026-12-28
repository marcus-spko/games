"""Mengemas hasil raja10.py ke lab/jamu-raja/img (malam dan subuh)."""
import cv2, numpy as np, glob, json, os
I, O = '/home/claude/kt/raja', os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/jamu-raja/img'; M = {}
rd = lambda f: cv2.imread(f, -1).astype(np.float32) / 255
def simpan(n, a, q=86): cv2.imwrite(f'{O}/{n}.webp', (np.clip(a, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, a.shape[:2], os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def warna(a, k): a = a.copy(); a[..., :3] = np.clip(a[..., :3] * np.array(k, np.float32), 0, 1); return a
def kecil(a, k): a = a.copy(); a[..., :3] *= a[..., 3:]; a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); return a
F, idx = [], {}
for c in ('diam', 'angkat', 'lempar'): g = sorted(glob.glob(f'{I}/boss/{c}*.png')); idx[c] = [len(F), len(g)]; F += g
A = [warna(kecil(rd(f), .82), (1.12, 1.12, 1.12)) for f in F]; h, w = A[0].shape[:2]; S = np.zeros((-(-len(F) // 7) * h, 7 * w, 4), np.float32)
for i, a in enumerate(A): S[i // 7 * h:(i // 7 + 1) * h, i % 7 * w:(i % 7 + 1) * w] = a
simpan('boss', S, 88); M['boss'] = dict(fw=w, fh=h, cols=7, idx=idx)
simpan('topeng', warna(kecil(rd(f'{I}/topeng.png'), .82), (1.12, 1.12, 1.12)), 88); simpan('batu10', warna(rd(f'{I}/batu.png'), (1.12, 1.2, 1.28)), 86); simpan('runcing', warna(rd(f'{I}/runcing.png'), (1.12, 1.18, 1.22)), 88)
for i in range(2): simpan(f'buto{i}', warna(rd(f'{I}/buto{i}.png'), (1.0, 1.06, 1.12)), 86)
for i in range(4): a = rd(f'{I}/g{i}.png'); a[..., :3] *= (1.36 - .3 * np.linspace(0, 1, a.shape[0])[:, None, None]); simpan(f'g{i}', warna(a, (1.0, 1.02, 1.08)))
a = rd(f'{I}/dekat.png'); hgt = np.linspace(0, 1, a.shape[0])[:, None, None]; hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (5, 3, 1)], np.float32) / 255
for n, lit, kabut, k in (('malam', (1.15, .85, .72), '#55688f', .22), ('subuh', (.86, 1.12, 1.42), '#f2bd9a', .26)): f = np.clip(k + .75 * np.clip((hgt - .5) / .5, 0, 1) ** 1.4, 0, 1); o = a.copy(); o[..., :3] = np.clip(a[..., :3] * np.array(lit, np.float32) * 1.15, 0, 1) * (1 - f) + hx(kabut) * f; simpan(f'h_{n}', o, 80)
json.dump(M, open(f'{O}/meta.json', 'w'))
