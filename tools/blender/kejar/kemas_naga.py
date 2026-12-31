"""Mengemas hasil naga.py ke lab/jamu-naga/img."""
import cv2, numpy as np, json, os
I, O = '/home/claude/kt/naga', os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/jamu-naga/img'; os.makedirs(O, exist_ok=True)
rd = lambda f: cv2.imread(f, -1).astype(np.float32) / 255
def simpan(n, a, q=88): cv2.imwrite(f'{O}/{n}.webp', (np.clip(a, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, a.shape[:2], os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def kecil(a, w): a = a.copy(); a[..., :3] *= a[..., 3:]; a = cv2.resize(a, (w, round(a.shape[0] * w / a.shape[1])), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); return a
BOX = (-5.3, 4.2, -1.0, 4.75)
for k, nm in (('C', 'nagaC'), ('Cr', 'raungC')): # Cory: terbang dan meraung (Naga Wayang dan Naga Awan tidak dipakai, bisa dirender ulang)
    A = [kecil(rd(f'{I}/{k}/t{i:02d}.png'), 760) for i in range(12)]; h, w = A[0].shape[:2]; S = np.zeros((h * 3, w * 4, 4), np.float32)
    for i, a in enumerate(A): S[i // 4 * h:(i // 4 + 1) * h, i % 4 * w:(i % 4 + 1) * w] = a
    simpan(nm, S)
def pangkas(a): ys, xs = np.where(a[..., 3] > .01); return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
for i in range(3): simpan(f'awan{i}', kecil(pangkas(rd(f'{I}/awan{i}.png')), (300, 480, 760)[i]), 82)
for n in ('cincin_blk', 'cincin_dpn'): simpan(n, rd(f'{I}/{n}.png'), 84)
simpan('layang', rd(f'{I}/layang.png'), 90)
json.dump(dict(naga=dict(fw=w, fh=h, cols=4, box=BOX, px=round((.045 - BOX[0]) / (BOX[1] - BOX[0]), 4), py=round((BOX[3] - 1.35) / (BOX[3] - BOX[2]), 4))), open(f'{O}/meta.json', 'w'))
