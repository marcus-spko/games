"""Memundurkan dan menggelapkan gigi supaya tidak menonjol di depan bibir. python3 gigi.py <nama>  (membaca /tmp/gg/<nama>.glb, menulis <nama>_g.glb dan <nama>_cg.webp)"""
import sys, json, struct, re, os; import numpy as np, cv2; from scipy.spatial import cKDTree
N = sys.argv[1]; B_ = N; N = 'wren' if N.startswith('wren') else N; s = open(os.path.dirname(os.path.abspath(__file__)) + '/manusia.py').read(); s = s[s.index('MH = '):s.index('W8 = json')]; import math, random
class _: pass
alat = _(); ns = dict(sys=sys, N=N, json=json, os=os, np=np, math=math, random=random, alat=alat, D_=math.radians); s = s.split('\n'); exec('\n'.join(s), ns); P, Gp = ns['P'], ns['Gp']
b = open(f'/tmp/gg/{B_}.glb', 'rb').read(); L = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + L]); B = bytearray(b[20 + L + 8:])
def acc(i): a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; t = {5123: np.uint16, 5125: np.uint32, 5126: np.float32}[a['componentType']]; assert not v.get('byteStride'); return np.frombuffer(B, t, a['count'] * k, o).reshape(-1, k)
im = cv2.imread(f'/tmp/gg/{B_}_c.webp'); m = np.zeros(im.shape[:2], np.uint8)
for q in j['meshes']:
    for p in q['primitives']:
        if not p.get('targets'): continue
        V, uv, I = acc(p['attributes']['POSITION']), acc(p['attributes']['TEXCOORD_0']), acc(p['indices']).reshape(-1, 3)
        for g, dz, dy in (('helper-upper-teeth', -.0040, .0010), ('helper-lower-teeth', -.0065, -.0025)):
            T_ = P[sorted({i for f in Gp[g] for i in f})]; d = cKDTree(T_).query(V)[0]; k = d < 2e-4; V[k] += np.array([0, dy, dz], np.float32) * ns['KC_']; f = I[k[I].all(1)]; print(N, g, 'titik', int(k.sum()), 'segitiga', len(f)); [cv2.fillConvexPoly(m, (uv[t] * im.shape[0]).astype(np.int32), 255) for t in f]
m = cv2.dilate(m, np.ones((3, 3), np.uint8)); im[m > 0] = (im[m > 0] * .55).astype(np.uint8); cv2.imwrite(f'/tmp/gg/{B_}_cg.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 92]); open(f'/tmp/gg/{B_}_g.glb', 'wb').write(b[:20 + L + 8] + bytes(B)); print('tekstur gigi', int((m > 0).sum()))
