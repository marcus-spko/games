"""Menggabungkan hasil panggang menjadi berkas untuk HP. python3 susun.py <a|b>"""
import sys, cv2, numpy as np, shutil, os
g = sys.argv[1]; G = g.upper(); I = os.environ.get('OUT', '/tmp/gg'); O = os.path.dirname(os.path.abspath(__file__)) + f'/../../../lab/gaya-gong/img/{G}'; os.makedirs(O, exist_ok=True); EK = float(os.environ.get('EK', 1.0))
for n, u in (('dekat', 4096), ('jauh', 2048)):
    c = cv2.imread(f'{I}/{g}_{n}_c.png').astype(np.float32) / 255; c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); l = np.load(f'{I}/{g}_{n}_l.npy').astype(np.float32)[..., ::-1].copy(); k = float(np.percentile(l, 99.7)); l = np.minimum(l, k * 1.5) / k
    s = np.sqrt(np.maximum(l, 0)); q = (np.clip(s, 0, 1.3) / 1.3 * 255).astype(np.uint8); q2 = cv2.bilateralFilter(cv2.fastNlMeansDenoisingColored(q, None, 5, 7, 5, 11), 5, 14, 3); d = (q2.astype(np.float32) / 255 * 1.3) ** 2 * k; d = np.where(l * k > k, l * k, d); d = cv2.resize(d, (u, u), interpolation=cv2.INTER_CUBIC)
    r = np.clip(c * np.maximum(d, 0) * EK, 0, 4); e = np.sqrt(r / 4); cv2.imwrite(f'{O}/{n}.webp', (e * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(n, 'cahaya p99.7', round(k, 2), 'rata', r.mean().round(3), os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
for a, b in ((f'kota{G}.glb', 'kota.glb'), (f'finn{G}.glb', 'finn.glb'), (f'hound{G}.glb', 'hound.glb'), (f'{g}_lampu.json', 'lampu.json')) + tuple((f'{t}{G}_{x}.webp', f'{t}_{x}.webp') for t in ('finn', 'hound') for x in 'cnk'): shutil.copy(f'{I}/{a}', f'{O}/{b}') if os.path.exists(f'{I}/{a}') else print('belum ada', a)
if g == 'a': cv2.imwrite(O + '/mata.webp', cv2.imread(I + '/mata_a.png'), [cv2.IMWRITE_WEBP_QUALITY, 92])
