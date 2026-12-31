"""Gambar Level 11 (lab/jamu-ladang/img): ladang kering dari ubin sawah, Tuyul Bara dari tuyul ketapel, dan Cory di darat dari naga.py darat."""
import cv2, numpy as np, json, os, sys
D = os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/'; I, O = '/home/claude/kt/naga', D + 'jamu-ladang/img'; os.makedirs(O, exist_ok=True)
rd = lambda f: cv2.imread(f, -1).astype(np.float32) / 255
def simpan(n, a, q=88): cv2.imwrite(f'{O}/{n}.webp', (np.clip(a, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, a.shape[:2], os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def kecil(a, w): a = a.copy(); a[..., :3] *= a[..., 3:]; a = cv2.resize(a, (w, round(a.shape[0] * w / a.shape[1])), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); return a
def warna(a, f): h = cv2.cvtColor(np.clip(a[..., :3], 0, 1), cv2.COLOR_BGR2HSV); f(h); a = a.copy(); a[..., :3] = cv2.cvtColor(h, cv2.COLOR_HSV2BGR); return a
halus = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
def kering(h): # hijau menjadi jerami, ujung bawah menghitam
    k = halus(h[..., 0], 50, 75) * (1 - halus(h[..., 0], 170, 200)); h[..., 0] = h[..., 0] * (1 - k) + (34 + (h[..., 0] - 90) * .12) * k; h[..., 1] *= 1 - .22 * k; h[..., 2] = np.clip(h[..., 2] * (1 + .22 * k), 0, 1)
for i in range(4): simpan(f'k{i}', warna(rd(D + f'jamu-sawah/img/q{i}.webp'), kering))
for w in ('malam', 'subuh'):
    a = rd(D + f'jamu-sawah/img/s_{w}.webp'); a = warna(a, kering); a[..., :3] = np.clip(a[..., :3] * np.float32([.62, .74, 1.08]) + np.float32([.0, .015, .05]), 0, 1); simpan(f'e_{w}', a, 84)
b = rd(D + 'kejar-tuyul/img/ketapel.webp') # kulit hijau tuyul menjadi merah bara
def bara(h): k = halus(h[..., 0], 60, 80) * (1 - halus(h[..., 0], 165, 185)) * halus(h[..., 1], .12, .25); h[..., 0] = np.where(k > .5, 9 + (h[..., 0] - 110) * .1, h[..., 0]) % 360; h[..., 1] = np.clip(h[..., 1] * (1 + .7 * k), 0, 1); h[..., 2] = np.clip(h[..., 2] * (1 + .12 * k), 0, 1)
simpan('bara', warna(b, bara), 90)
if os.path.exists(f'{I}/d_terbang11.png') and '--darat' in sys.argv:
    meta = json.load(open(D + 'jamu-naga/img/meta.json')); J = dict(diam=8, ancang=5, sembur=6, nganga=8, telan=6); A = []; idx = {}
    for n, c in J.items(): idx[n] = [len(A), c]; A += [kecil(rd(f'{I}/d_{n}{i}.png'), 560) for i in range(c)]
    h, w = A[0].shape[:2]; k = 6; S = np.zeros((h * -(-len(A) // k), w * k, 4), np.float32)
    for i, a in enumerate(A): S[i // k * h:(i // k + 1) * h, i % k * w:(i % k + 1) * w] = a
    simpan('cory', S); T = [kecil(rd(f'{I}/d_terbang{i:02d}.png'), 600) for i in range(12)]; th, tw = T[0].shape[:2]; S = np.zeros((th * 3, tw * 4, 4), np.float32)
    for i, a in enumerate(T): S[i // 4 * th:(i // 4 + 1) * th, i % 4 * tw:(i % 4 + 1) * tw] = a
    simpan('coryt', S); simpan('daging', kecil(rd(f'{I}/daging.png'), 150), 90)
    json.dump(dict(cory=dict(fw=w, fh=h, cols=k, idx=idx, box=[-4.9, 4.1, -.25, 5.0]), coryt=dict(fw=tw, fh=th, cols=4, idx=dict(terbang=[0, 12]), box=[-5.3, 4.2, -1.0, 4.75])), open(f'{O}/meta.json', 'w'))
# api yang berulang mulus: derau yang menyambung ke atas digeser satu putaran penuh dalam 16 gambar
def derau(h, w, fy, fx, rng): g = rng.random((fy, fx)); g = np.tile(g, (3, 3)); return cv2.resize(g.astype(np.float32), (w * 3, h * 3), interpolation=cv2.INTER_CUBIC)[h:2 * h, w:2 * w]
def api(nm, w, h, lidah, seed, N=16):
    r = np.random.default_rng(seed); n1, n2, n3 = derau(h, w, 3, lidah + 1, r), derau(h, w, 5, lidah * 2 + 1, r), derau(h, w, 10, lidah * 4, r); y, x = np.mgrid[0:h, 0:w].astype(np.float32); v = 1 - y / h; u = (x / w - .5) * 2; S = np.zeros((h * 4, w * 4, 4), np.float32)
    for i in range(N):
        g = lambda n, k=1: np.roll(n, -int(round(i / N * h)) * k, 0)
        b = .5 * g(n1) + .33 * g(n2, 2) + .17 * g(n3, 2); lengkung = (np.roll(n2, -int(round(i / N * h)), 0) - .5) * .28 * v; uu = u + lengkung; bentuk = np.clip(1 - np.abs(uu) ** 2.6 * 1.25, 0, 1) * (1 - .30 * (.5 - .5 * np.cos(uu * np.pi * lidah + 1.2 * np.sin(i / N * 6.283))) * halus(v, .1, .5))
        t = bentuk * 1.45 - v * 1.28 - (1 - b) * .95 * (.25 + v) + .22; t *= halus(v, 0, .05); a = halus(t, .0, .16); k = np.clip(t * .62 + (b - .5) * .75 - v * .28 + .14, 0, 1)
        c = np.stack([np.interp(k, [0, .25, .55, .85, 1], z) for z in ([.02, .05, .10, .42, .72], [.10, .30, .62, .90, .98], [.62, .95, 1, 1, 1])], -1); o = np.dstack([c, a * np.clip(.55 + t * 2, 0, 1)]).astype(np.float32); S[i // 4 * h:(i // 4 + 1) * h, i % 4 * w:(i % 4 + 1) * w] = o
    simpan(nm, S, 84)
api('apilebar', 256, 160, 5, 3); api('apitegak', 128, 208, 2, 8)
b = rd(D + 'jamu-raja/img/batu10.webp'); l = halus(b[..., :3].mean(-1), 0, .75); r = np.random.default_rng(5); H, W = l.shape; P = r.random((26, 2)) * [H, W]; yy, xx = np.mgrid[0:H, 0:W]; xx = xx + 10 * np.sin(yy / 17.); yy = yy + 10 * np.sin(xx / 21.); d = np.sort(np.stack([np.hypot(yy - p[0], xx - p[1]) for p in P]), 0); e = d[1] - d[0]; r1, r2 = np.exp(-(e / 5.) ** 2), np.exp(-(e / 17.) ** 2) # retakan menyala di batu hitam
b[..., 0] = .07 * l + .55 * r1 * r1; b[..., 1] = .08 * l + .20 * r2 + .62 * r1; b[..., 2] = .16 * l + .75 * r2 + .5 * r1; simpan('batuapi', b, 88)
