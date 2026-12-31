"""Mengemas hasil cakil.py ke lab/jamu-cakil/img (dua lembar supaya tidak lebih dari 4096 piksel)."""
import cv2, numpy as np, json, os
I, O = '/home/claude/kt/naga', os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/jamu-cakil/img'; os.makedirs(O, exist_ok=True)
def rd(f): a = cv2.imread(f, -1); return a.astype(np.float32) / (65535 if a.dtype == np.uint16 else 255)
def simpan(n, a, q=88): cv2.imwrite(f'{O}/{n}.webp', (np.clip(a, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, a.shape[:2], os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def kecil(a, w): a = a.copy(); a[..., :3] *= a[..., 3:]; a = cv2.resize(a, (w, round(a.shape[0] * w / a.shape[1])), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); return a
KLIP = dict(cakil1=dict(tantang=12, ancang=6, lempar=5, tunggu=12), cakil2=dict(tangkap=12, kena=6, bebas=12)); K = 6; idx = {}; g = None
for nm, J in KLIP.items():
    A = []
    for n, c in J.items():
        idx[n] = [nm, len(A), c]
        for i in range(c): f = f'{I}/ck_{n}{i:02d}.png'; f = f if os.path.exists(f) else f'{I}/ck_{n}.png'; g = kecil(rd(f), 560) if os.path.exists(f) else g; A.append(g)
    h, w = A[0].shape[:2]; S = np.zeros((h * -(-len(A) // K), w * K, 4), np.float32)
    for i, a in enumerate(A): S[i // K * h:(i // K + 1) * h, i % K * w:(i % K + 1) * w] = a
    simpan(nm, S)
simpan('keris', kecil(rd(f'{I}/ck_keris.png'), 260), 90); J = [kecil(rd(f'{I}/ck_jatuh{i}.png'), 260) for i in range(4)]; simpan('jatuh', np.hstack(J)); json.dump(dict(cakil=dict(fw=w, fh=h, cols=K, box=[-5.1, 4.5, -1.0, 5.6], idx=idx), jatuh=dict(fw=260, fh=J[0].shape[0], n=4)), open(f'{O}/meta.json', 'w'))
