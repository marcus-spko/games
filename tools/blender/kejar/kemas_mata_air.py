"""Mengemas hasil mata_air.py ke lab/jamu-mata-air/img."""
import cv2, numpy as np, glob, json, os
I, O = '/home/claude/kt/mata', os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/jamu-mata-air/img'; M = {}
rd = lambda f: cv2.imread(f, -1).astype(np.float32) / 255
def simpan(n, a, q=86): cv2.imwrite(f'{O}/{n}.webp', (np.clip(a, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, a.shape[:2], os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def kecil(a, k): a = a.copy(); a[..., :3] *= a[..., 3:]; a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); return a
def lembar(n, dir_, klip, k, cols=8, naik=1.0):
    F, idx = [], {}
    for c in klip: g = sorted(glob.glob(f'{I}/{dir_}/{c}*.png')); assert g, c; idx[c] = [len(F), len(g)]; F += g
    A = [kecil(rd(f), k) for f in F]; h, w = A[0].shape[:2]; S = np.zeros((-(-len(F) // cols) * h, cols * w, 4), np.float32)
    for i, a in enumerate(A): a[..., :3] *= naik; S[i // cols * h:(i // cols + 1) * h, i % cols * w:(i % cols + 1) * w] = a
    simpan(n, S, 88); M[n] = dict(fw=w, fh=h, cols=cols, idx=idx)
lembar('ucil_j', 'ucil', ['lari', 'bidik', 'tembak', 'ejek'], .85); lembar('ketapel_j', 'ketapel', ['lari', 'bidik', 'tembak'], .85, naik=1.12); lembar('sumbat_j', 'sumbat', ['jalan', 'buka', 'tutup', 'kaget'], .9, 7, 1.08)
simpan('pancuran', np.clip(kecil(rd(f'{I}/pancuran.png'), .85) * np.array([1.12, 1.12, 1.12, 1], np.float32), 0, 1), 88); simpan('batu8', np.clip(rd(f'{I}/batu.png') * np.array([1.05, 1.1, 1.15, 1], np.float32), 0, 1), 88)
a = rd(f'{I}/arena.png')[..., :3]; h, w = a.shape[:2]; g = (a @ np.array([.11, .59, .3], np.float32))[..., None]; a = g + (a - g) * 1.12
t = np.clip((g - .42) / .5, 0, 1); a = a * (1 - .30 * t) * 1.42; a = np.where(a > .75, .75 + (a - .75) * .4, a); yy = np.linspace(0, 1, h)[:, None, None]; a *= 1 - .55 * np.clip((.09 - yy) / .09, 0, 1); simpan('arena8', a, 80)
json.dump(M, open(f'{O}/meta.json', 'w'))
