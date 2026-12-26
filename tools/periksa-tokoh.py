"""Pemeriksa tokoh The Silent Gong: python3 tools/periksa-tokoh.py [nama ...] [--foto folder]
Memeriksa berkas (tulang, bentuk wajah, segitiga, ukuran, warna di Buku Tokoh sama dengan skrip), lalu membuka halaman Buku Tokoh di peramban
dan memeriksa tinggi badan serta kaki menapak di semua pose. Keluar dengan kode 1 bila ada yang gagal. Butuh: playwright, opencv."""
import base64, functools, http.server, json, os, re, struct, subprocess, sys, threading
AK = os.path.abspath(os.path.dirname(__file__) + '/..'); IMG = AK + '/lab/gong-b/img/'; arg = sys.argv[1:]; foto = None
if '--foto' in arg: i = arg.index('--foto'); foto = arg[i + 1]; del arg[i:i + 2]; os.makedirs(foto, exist_ok=True)
BUKU = json.load(open(AK + '/lab/gong/tokoh.json')); TK = BUKU['tokoh']; BT = BUKU['batas']
for k, v in TK.items():
    if 'ikut' in v: TK[k] = {**TK[v['ikut']], **v}
GR = json.loads(subprocess.check_output(['node', '-e', f"import('{AK}/lab/gong/gerak.js').then((m) => console.log(JSON.stringify({{ inti: m.TULANG_INTI, tambah: m.TULANG_TAMBAHAN, gerak: Object.fromEntries({json.dumps(list(TK))}.map((k) => [k, m.daftarGerak(k)])), udara: Object.keys(m.POSE).filter((k) => m.POSE[k].udara) }})))"]))
SEMUA = {'kedip', 'marah', 'takut', 'heran', 'senang', 'bicara'}; gagal = []; catat = []
def cek(id, ok, teks): (None if ok else gagal.append(f'{id}: {teks}'))
def glb(p): b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), len(b)
nama = arg or list(TK)
for id in nama:
    C = TK[id]; j, uk = glb(IMG + id + '.glb'); tl = {j['nodes'][i]['name'] for s in j['skins'] for i in s['joints']}; hilang = set(GR['inti']) - tl; lebih = tl - set(GR['inti'])
    bt = {n for m in j['meshes'] for n in m.get('extras', {}).get('targetNames', [])}; sg = sum(j['accessors'][p['indices']]['count'] // 3 for m in j['meshes'] for p in m['primitives']); gb = sum(os.path.getsize(IMG + f'{id}_{x}.webp') for x in 'cnk') // 1024
    cek(id, not hilang, f'tulang hilang {sorted(hilang)}'); cek(id, lebih == set(C['tambahan']), f'tulang tambahan {sorted(lebih)}, di buku {sorted(C["tambahan"])}'); cek(id, lebih <= set(GR['tambah']), f'tulang tak dikenal pustaka gerak {sorted(lebih - set(GR["tambah"]))}')
    cek(id, bt >= SEMUA, f'bentuk wajah kurang {sorted(SEMUA - bt)}'); cek(id, sg <= BT['segitiga'], f'{sg} segitiga, batas {BT["segitiga"]}'); cek(id, uk // 1024 <= BT['glbKB'], f'berkas {uk // 1024} KB, batas {BT["glbKB"]}'); cek(id, gb <= BT['gambarKB'], f'gambar {gb} KB, batas {BT["gambarKB"]}')
    for x in 'cnk': cek(id, os.path.exists(IMG + f'{id}_{x}_s.webp'), f'gambar kecil {x} tidak ada')
    skrip = open(f'{AK}/tools/blender/gong/{C["sumber"]}').read()
    if C['sumber'] == 'busana.py': skrip = skrip.split(f"if N == '{'wren' if id.startswith('wren') else id}':")[1].split("\nif N == '")[0]
    for k, w in C['warna'].items(): cek(id, w in skrip, f'warna {k} {w} tidak ada di {C["sumber"]}')
    catat.append((id, sg, uk // 1024, gb))
# ---------- di peramban ----------
from playwright.sync_api import sync_playwright
H = functools.partial(type('Diam', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}), directory=AK); S = http.server.ThreadingHTTPServer(('localhost', 0), H); threading.Thread(target=S.serve_forever, daemon=True).start(); TG = {}; rusak = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); pg = b.new_page(viewport={'width': 380, 'height': 850}); pg.on('pageerror', lambda e: rusak.append(str(e))); pg.on('console', lambda m: rusak.append(m.text) if m.type == 'error' and 'favicon' not in m.text else None); pg.goto(f'http://localhost:{S.server_port}/lab/gong/?uji=1'); pg.wait_for_function('window.__siap', timeout=60000)
    for id in nama:
        pg.evaluate('(i) => __buku.foto(i, "diam", "biasa", 0)', id); k = pg.evaluate('(i) => __buku.kotak(i)', id); TG[id] = t = k['kepala'] ; bd = TK[id]['tinggi']; cek(id, abs(t - bd) <= max(BT['tinggiSelisih'], .035 * bd) + .10 and t > bd - .06, f'puncak wajah/kulit kepala {t:.2f} m, tinggi di buku {bd:.2f}'); L = []
        for g in GR['gerak'][id]:
            pg.evaluate('([i, g]) => __buku.foto(i, g, "biasa", 0.6)', [id, g]); y = pg.evaluate('(i) => __buku.telapak(i)', id)
            if g in GR['udara'] or g == 'lari': cek(id, y > -.05, f'{g}: kaki menembus lantai {y * 100:.0f} cm')
            else: cek(id, -.05 < y < .035, f'{g}: badan {"melayang" if y > 0 else "menembus lantai"} {abs(y) * 100:.0f} cm')
            if foto: L.append((g, pg.evaluate('document.querySelector("#c").toDataURL("image/jpeg", .88)')))
        if foto:
            import cv2, numpy as np
            for w in ('senang', 'marah', 'sakit'): pg.evaluate('([i, w]) => __buku.foto(i, "diam", w, 0, true)', [id, w]); L.append((w, pg.evaluate('document.querySelector("#c").toDataURL("image/jpeg", .88)')))
            G = [cv2.imdecode(np.frombuffer(base64.b64decode(d.split(',')[1]), np.uint8), 1) for _, d in L]; [cv2.putText(q, n, (8, 22), 0, .6, (255, 255, 255), 1, 16) for q, (n, _) in zip(G, L)]; kol = 8
            while len(G) % kol: G.append(np.zeros_like(G[0]))
            cv2.imwrite(f'{foto}/{id}.jpg', np.vstack([np.hstack(G[i:i + kol]) for i in range(0, len(G), kol)]))
    b.close()
for e in rusak: gagal.append('halaman: ' + e)
print(f'{"tokoh":8}{"segitiga":>10}{"model KB":>10}{"gambar KB":>11}{"gerak":>7}'); [print(f'{i:8}{a:>10,}{u:>10,}{g:>11,}{len(GR["gerak"][i]):>7}') for i, a, u, g in catat]
print('\nLULUS' if not gagal else '\nGAGAL ' + str(len(gagal)) + '\n- ' + '\n- '.join(gagal)); sys.exit(bool(gagal))
