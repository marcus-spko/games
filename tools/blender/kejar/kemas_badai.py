"""Mengemas hasil kalong.py ke lab/jamu-badai/img."""
import cv2, numpy as np, json, os
I, O = '/home/claude/kt/naga', os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/jamu-badai/img'; os.makedirs(O, exist_ok=True)
def rd(f): a = cv2.imread(f, -1); return a.astype(np.float32) / (65535 if a.dtype == np.uint16 else 255)
def simpan(n, a, q=88): cv2.imwrite(f'{O}/{n}.webp', (np.clip(a, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, a.shape[:2], os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def kecil(a, w): a = a.copy(); a[..., :3] *= a[..., 3:]; a = cv2.resize(a, (w, round(a.shape[0] * w / a.shape[1])), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); return a
def lembar(nm, J, K, W, pj):
    A, idx, g = [], {}, None
    for n, c in J.items():
        idx[n] = [len(A), c]
        for i in range(c): f = f'{I}/kl_{n}{i:0{pj}d}.png'; f = f if os.path.exists(f) else f'{I}/kl_' + ('sarang' if n in ('sakit', 'kaget', 'sembuh') else n) + '.png'; g = kecil(rd(f), W) if os.path.exists(f) else g; A.append(g)
    h, w = A[0].shape[:2]; S = np.zeros((h * -(-len(A) // K), w * K, 4), np.float32)
    for i, a in enumerate(A): a = a if a.shape[0] == h else cv2.resize(a, (w, h)); S[i // K * h:(i // K + 1) * h, i % K * w:(i % K + 1) * w] = a
    simpan(nm, S); return w, h, idx
w, h, a = lembar('raja1', dict(terbang=12, isi=12), 6, 540, 2); _, _, b = lembar('raja2', dict(lempar=5, kena=6, bebas=12), 6, 540, 2); idx = {k: ['raja1', *v] for k, v in a.items()} | {k: ['raja2', *v] for k, v in b.items()}
w2, h2, c = lembar('sarang', dict(sakit=8, kaget=4, sembuh=8), 5, 480, 1)
t = rd(f'{I}/kl_tebing.png'); g = np.linspace(1.15, .55, t.shape[0], dtype=np.float32)[:, None, None]; t[..., :3] *= g * np.float32([1.05, .95, .88]); simpan('tebing', kecil(t, 900), 86)
json.dump(dict(raja13=dict(fw=w, fh=h, cols=6, box=[-4.6, 4.3, -1.0, 5.9], idx=idx), sarang=dict(fw=w2, fh=h2, cols=5, box=[-4.1, 4.0, -.35, 3.6], idx=c)), open(f'{O}/meta.json', 'w'))
