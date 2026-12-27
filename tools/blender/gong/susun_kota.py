"""Cahaya hasil panggang kota_penuh.py dibersihkan lalu disimpan untuk HP. python3 susun_kota.py [waktu...]   nilai = akar(cahaya * EK / 8)"""
import sys, os, shutil, subprocess, cv2, numpy as np
I = os.environ.get('OUT', '/tmp/gg'); O = os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/silent-gong/img'; os.makedirs(O, exist_ok=True); EK = dict(malam=2.1, sore=1., subuh=1.25, siang=.8, dalam=3.0, pagi=.85, terang=1.15, padam=2.4, sel=2.6, senja=1.0, larut=2.1, loteng=2.8); B = ('menara', 'pasar', 'gudang', 'besar', 'jauhA', 'jauhB'); W = sys.argv[1:] or ('sore', 'malam', 'subuh'); GT = os.environ.get('GLTF', '/tmp/npx/node_modules/.bin/gltf-transform')
if 'dalam' in W: # kantor pelabuhan (kantor.py panggang): jala, warna, lampu, lalu cahayanya dengan pembersihan yang sama
    B = ('arsip', 'ruang')
    for n in B: cv2.imwrite(f'{O}/kota_{n}.webp', cv2.resize(cv2.imread(f'{I}/kk_{n}_c.png'), (2048, 2048), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80]); os.path.exists(f'{I}/kk_{n}_dalam.npy') and shutil.copy(f'{I}/kk_{n}_dalam.npy', f'{I}/kp_{n}_dalam.npy')
    shutil.copy(f'{I}/kk_lampu.json', O + '/lampu_kantor.json'); print(subprocess.run([GT, 'meshopt', f'{I}/kk_kantor.glb', O + '/kantor.glb', '--level', 'medium'], capture_output=True, text=True).stdout[-160:])
for tp, bg, wk in (('halaman', ('halaman', 'jauhC'), ('pagi',)), ('sidang', ('sidang', 'kuda'), ('terang', 'padam')), ('sel', ('lorong', 'simpan'), ('sel',)), ('gonga', ('gonga',), ('senja',)), ('atap', ('ata', 'atb', 'atc', 'atd', 'atj'), ('larut',)), ('loteng', ('loteng', 'kamar'), ('loteng',))): # balai kota (balai.py panggang)
    if tp in W:
        for n in bg: q = 1024 if n in ('jauhC', 'ata', 'atb', 'atc', 'atd', 'atj') else 2048; cv2.imwrite(f'{O}/kota_{n}.webp', cv2.resize(cv2.imread(f'{I}/bl_{n}_c.png'), (q, q), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
        shutil.copy(f'{I}/bl_lampu_{tp}.json', f'{O}/lampu_{tp}.json'); print(subprocess.run([GT, 'meshopt', f'{I}/bl_{tp}.glb', f'{O}/{tp}.glb', '--level', 'medium'], capture_output=True, text=True).stdout[-160:]); B = bg; W = [w for w in W if w != tp] + list(wk)
if 'dasar' in W:
    for n in B: cv2.imwrite(f'{O}/kota_{n}.webp', cv2.imread(f'{I}/kp_{n}_c.png'), [cv2.IMWRITE_WEBP_QUALITY, 80]); print(n, os.path.getsize(f'{O}/kota_{n}.webp') // 1024, 'KB')
    shutil.copy(f'{I}/kp_lampu.json', O + '/lampu.json'); print(subprocess.run([GT, 'meshopt', f'{I}/kp_kota.glb', O + '/kota.glb', '--level', 'medium'], capture_output=True, text=True).stdout[-200:])
for w in W:
    if w == 'dasar': continue
    for n in B:
        f = f'{I}/kp_{n}_{w}.npy'
        if not os.path.exists(f): print('belum ada', w, n); continue
        l = np.load(f).astype(np.float32)[..., ::-1].copy(); kosong = l.sum(2) <= 0; k = float(np.percentile(l[~kosong], 99.7)); s = np.sqrt(np.clip(l, 0, k * 1.6) / k); q = (np.clip(s, 0, 1.27) / 1.27 * 255).astype(np.uint8); q = cv2.bilateralFilter(cv2.fastNlMeansDenoisingColored(q, None, 5, 7, 5, 13), 5, 14, 3); d = (q.astype(np.float32) / 255 * 1.27) ** 2 * k
        for _ in range(3): # tepi pulau diisi warna tetangga supaya tidak ada garis gelap
            m = (d.sum(2) > 0).astype(np.float32); g = cv2.blur(d, (3, 3)); c = cv2.blur(m, (3, 3)); d = np.where((m == 0)[..., None], g / np.maximum(c, 1e-3)[..., None], d)
        e = np.sqrt(np.clip(d * EK[w] / 8, 0, 1)); cv2.imwrite(f'{O}/{w}_{n}.webp', (e * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86]); print(w, n, 'p99.7', round(k, 2), os.path.getsize(f'{O}/{w}_{n}.webp') // 1024, 'KB', flush=True)
