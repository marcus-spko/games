"""Memundurkan dan menggelapkan gigi supaya tidak menonjol di depan bibir. python3 gigi.py <nama>  (membaca /tmp/gg/<nama>.glb, menulis <nama>_g.glb dan <nama>_cg.webp)"""
import sys, json, struct, re, os; import numpy as np, cv2; from scipy.spatial import cKDTree
N = sys.argv[1]; B_ = N; N = 'wren' if N.startswith('wren') else N; s = open(os.path.dirname(os.path.abspath(__file__)) + '/manusia.py').read(); s = s[s.index('MH = '):s.index('W8 = json')]; import math, random
class _: pass
alat = _(); ns = dict(sys=sys, N=N, __file__=os.path.dirname(os.path.abspath(__file__)) + '/manusia.py', json=json, os=os, np=np, math=math, random=random, alat=alat, D_=math.radians); s = s.split('\n'); exec('\n'.join(s), ns); P, Gp = ns['P'], ns['Gp']
b = open(f'/tmp/gg/{B_}.glb', 'rb').read(); L = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + L]); B = bytearray(b[20 + L + 8:])
def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; t = {5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a['componentType']]; assert not v.get('byteStride'); return np.frombuffer(B, t, a['count'] * k, o).reshape(-1, k)
im = cv2.imread(f'/tmp/gg/{B_}_c.webp'); m = np.zeros(im.shape[:2], np.uint8)
for q in j['meshes']:
    for p in q['primitives']:
        if not p.get('targets'): continue
        V, uv, I = acc(p['attributes']['POSITION']), acc(p['attributes']['TEXCOORD_0']), acc(p['indices']).reshape(-1, 3)
        for g, dz, dy in (('helper-upper-teeth', -.0040, .0010), ('helper-lower-teeth', -.0065, -.0025)):
            T_ = P[sorted({i for f in Gp[g] for i in f})]; d = cKDTree(T_).query(V)[0]; k = d < 2e-4; V[k] += np.array([0, dy, dz], np.float32) * ns['KC_']; f = I[k[I].all(1)]; print(N, g, 'titik', int(k.sum()), 'segitiga', len(f)); [cv2.fillConvexPoly(m, (uv[t] * im.shape[0]).astype(np.int32), 255) for t in f]
if N == 'wren': # segitiga kemeja yang tersembunyi di bawah tunik dibuang supaya tidak menyembul saat badan membungkuk
    ka = cv2.imread(f'/tmp/gg/{B_}_k.webp'); q = max((p for q in j['meshes'] for p in q['primitives'] if not p.get('targets')), key=lambda p: j['accessors'][p['indices']]['count']); V, uv, I = acc(q['attributes']['POSITION']), acc(q['attributes']['TEXCOORD_0']), acc(q['indices']); T3 = I.reshape(-1, 3); ct = V[T3].mean(1); ut = uv[T3].mean(1); H, W = im.shape[:2]; c = im[(ut[:, 1] * H).astype(int).clip(0, H - 1), (ut[:, 0] * W).astype(int).clip(0, W - 1)].astype(float); h, w = ka.shape[:2]; ao = ka[(ut[:, 1] * h).astype(int).clip(0, h - 1), (ut[:, 0] * w).astype(int).clip(0, w - 1), 2]
    lh = P[sorted({i for f in Gp['joint-neck'] for i in f})].mean(0); R_, G_, B2 = c[:, 2], c[:, 1], c[:, 0]; k = (G_ / (R_ + 1) > .74) & (G_ / (R_ + 1) < 1.0) & (B2 < G_) & (ao < int(os.environ.get('AO', 24))) & (np.abs(ct[:, 0]) < .20) & (ct[:, 1] > lh[1] - .16) & (ct[:, 1] < lh[1] + .02); T3[k] = 0; print(np.histogram(ao[(G_ / (R_ + 1) > .74) & (G_ / (R_ + 1) < 1.0) & (np.abs(ct[:, 0]) < .20) & (ct[:, 1] > lh[1] - .16) & (ct[:, 1] < lh[1] + .02)], 12, (0, 240))[0]); print('kemeja dibuang', int(k.sum()), 'dari', len(T3))
m = cv2.dilate(m, np.ones((3, 3), np.uint8)); im[m > 0] = (im[m > 0] * .55).astype(np.uint8); cv2.imwrite(f'/tmp/gg/{B_}_cg.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 92]); open(f'/tmp/gg/{B_}_g.glb', 'wb').write(b[:20 + L + 8] + bytes(B)); print('tekstur gigi', int((m > 0).sum()))
