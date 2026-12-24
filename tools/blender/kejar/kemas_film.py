"""Mengemas gambar akting menjadi img/film/<nama>.bin + film.json"""
import cv2, glob, os, json, numpy as np
I, O = '/home/claude/kt/film', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../lab/kejar-tuyul/img/cerita'); os.makedirs(O, exist_ok=True); M = {}
for d in sorted(glob.glob(I + '/*')):
    n = os.path.basename(d); off = [0]; data = b''
    for f in sorted(glob.glob(d + '/*.png')):
        a = cv2.imread(f, -1); a[a[..., 3] == 0, :3] = 0; ok, e = cv2.imencode('.webp', a, [cv2.IMWRITE_WEBP_QUALITY, 78]); data += e.tobytes(); off.append(len(data)); h, w = a.shape[:2]
    open(f'{O}/{n}.bin', 'wb').write(data); M[n] = dict(w=w, h=h, fps=10, n=len(off) - 1, off=off); print(n, len(off) - 1, len(data) // 1024, 'KB')
json.dump(M, open(O + '/film.json', 'w'))
