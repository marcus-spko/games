"""Menggabungkan warna dan cahaya sudut pasar untuk satu waktu. python3 susun_waktu.py <pagi|sore|malam> <kuat>"""
import sys, cv2, numpy as np, os
w = sys.argv[1]; EK = float(sys.argv[2]); I = os.environ.get('OUT', '/tmp/gg'); O = os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/gong-b/img'; os.makedirs(O, exist_ok=True)
for n, u in (('dekat', 4096), ('jauh', 2048)):
    c = cv2.imread(f'{I}/b_{n}_c.png').astype(np.float32) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); l = np.load(f"{I}/b{'' if w == 'malam' else w}_{n}_l.npy").astype(np.float32)[..., ::-1].copy(); k = float(np.percentile(l, 99.7))
    s = np.sqrt(np.maximum(np.minimum(l, k * 1.5) / k, 0)); q = (np.clip(s, 0, 1.3) / 1.3 * 255).astype(np.uint8); q = cv2.bilateralFilter(cv2.fastNlMeansDenoisingColored(q, None, 5, 7, 5, 11), 5, 14, 3); d = (q.astype(np.float32) / 255 * 1.3) ** 2 * k; d = np.where(l > k, l, d); d = cv2.resize(d, (u, u), interpolation=cv2.INTER_CUBIC)
    e = np.sqrt(np.clip(c * np.maximum(d, 0) * EK, 0, 4) / 4); cv2.imwrite(f'{O}/{w}_{n}.webp', (e * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(w, n, 'p99.7', round(k, 2), 'tutup sama', round(float(((l.sum(2) > 0) == (np.load(f'{I}/b_{n}_l.npy').sum(2) > 0)).mean()), 4), os.path.getsize(f'{O}/{w}_{n}.webp') // 1024, 'KB', flush=True)
