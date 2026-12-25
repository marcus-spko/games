"""Menyusun hasil render menjadi berkas game: kabut per lapis, versi malam & subuh, lembar gerak tokoh."""
import cv2, numpy as np, glob, os, json, sys
I = '/home/claude/kt'; O = os.path.abspath(os.path.dirname(__file__) + '/../../../lab/kejar-tuyul/img'); os.makedirs(O, exist_ok=True); META = {}
rd = lambda p: cv2.imread(p, cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
def save(n, a, q=86): cv2.imwrite(f'{O}/{n}.webp', (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q])
hx = lambda c: np.array([int(c[i:i+2], 16) / 255 for i in (5, 3, 1)], np.float32)
def fbm(w, h, s0, seed, oct=5, ax=1):
    g = np.random.RandomState(seed); out = np.zeros((h, w), np.float32); a = 1; t = 0
    for o in range(oct):
        nx, ny = max(2, int(s0 * 2 ** o)), max(2, int(s0 * 2 ** o * h / w * ax)); q = g.rand(ny + 1, nx).astype(np.float32); q = np.concatenate([q, q[:, :1]], 1); out += a * cv2.resize(q, (w, h), interpolation=cv2.INTER_CUBIC); t += a; a *= .52
    return out / t
# tema: warna langit atas/bawah, kabut, tingkat warna benda
T = {'malam': dict(top='#071a30', mid='#164a63', bot='#5f9fa6', haze='#5b9aa4', lit=(1, 1, 1), sat=.75, glow='#d8f4ff'), 'subuh': dict(top='#3d4f86', mid='#e08a5c', bot='#ffd58c', haze='#f3b478', lit=(.80, .98, 1.22), sat=.95, glow='#fff0c4')}
def langit(t, name):
    w, h = 1600, 900; y = np.linspace(0, 1, h)[:, None, None]; A, M, B = hx(t['top']), hx(t['mid']), hx(t['bot']); k = np.clip(y / .52, 0, 1) ** .9; k2 = np.clip((y - .42) / .4, 0, 1) ** .8; im = (A * (1 - k) + M * k) * (1 - k2) + B * k2; im = np.repeat(im, w, 1).astype(np.float32)
    cx, cy = 1130, 330 if name == 'malam' else 560; X, Y = np.meshgrid(np.arange(w), np.arange(h)); d = np.hypot(X - cx, Y - cy); G = hx(t['glow']); im += G * (np.exp(-d / 95) * .55 + np.exp(-d / 330) * .34)[..., None]
    c = fbm(w, h, 3, 4, 6, 3.4); c2 = fbm(w, h, 5, 9, 5, 4); cl = np.clip((c * .6 + c2 * .4 - .5) * 3.4, 0, 1) * np.clip(1.15 - abs(y[..., 0] - .32) * 1.7, 0, 1); near = np.exp(-d / 420); cc = (M * .8 + B * .25)[None, None] * (1 - near[..., None]) + (G * .92) * near[..., None]; im = im * (1 - cl[..., None] * .62) + cc * cl[..., None] * .62
    if name == 'malam':
        g = np.random.RandomState(3)
        for _ in range(260): x, yy, b = g.randint(w), int(g.rand() ** 1.5 * 430), g.rand(); im[yy, x] += b * .8 * (1 - cl[yy, x]) * (d[yy, x] > 190)
    r_ = 46 if name == 'malam' else 60; disk = np.clip((r_ - d) / 1.5 + .5, 0, 1); tx = 1 - .16 * np.clip((fbm(w, h, 34, 12, 4, 1) - .47) * 5, 0, 1); im = im * (1 - disk[..., None]) + (np.array([.86, .97, 1.0] if name == 'malam' else [.78, .95, 1.0]) * tx[..., None]) * disk[..., None]
    im += (np.random.RandomState(1).rand(h, w, 1) - .5) / 170; save(f'langit_{name}', im.astype(np.float32), 90)
def lapis(n, haze, blur, ppu_out, bright, floor):
    a = rd(f'{I}/latar/{n}.png'); s = ppu_out / 60; h, w = a.shape[:2]; pm = a.copy(); pm[..., :3] *= pm[..., 3:]; pad = 60; pm = np.concatenate([pm[:, -pad:], pm, pm[:, :pad]], 1)
    if blur: pm = cv2.GaussianBlur(pm, (0, 0), blur)
    pm = pm[:, pad:-pad]; pm = cv2.resize(pm, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA); al = pm[..., 3:]; c = pm[..., :3] / np.maximum(al, 1e-4); H = al.shape[0]; yy = np.linspace(0, 1, H)[:, None, None]
    lum = c.max(2, keepdims=True); warm = np.clip((c[..., 2:3] - c[..., :1]) * 2.2 * lum, 0, 1) * (lum > .55) # jendela menyala tetap menembus kabut
    for k, t in T.items():
        q = c * bright; g = q @ np.array([.11, .59, .3], np.float32); q = g[..., None] * (1 - t['sat']) + q * t['sat']; q = q * np.array(t['lit'][::1], np.float32); hz = np.clip(haze + (1 - haze) * floor * yy ** 2.2, 0, 1); hz = hz * (1 - .62 * warm); im = q * (1 - hz) + hx(t['haze']) * hz; save(f'{n}_{k}', np.concatenate([im, al], 2), 84)
    META[n] = dict(w=al.shape[1], h=H)
def lembar(n, pola, ppu, dari=None, asal=170):
    F = [f for p in pola for f in sorted(glob.glob(f'{I}/{dari or n}/{p}*.png'))]; ims = [rd(f) for f in F]; s = ppu / asal; h, w = ims[0].shape[:2]; W_, H_ = round(w * s), round(h * s); cols = 8; rows = -(-len(F) // cols); S_ = np.zeros((rows * H_, cols * W_, 4), np.float32)
    for i, a in enumerate(ims): a = a.copy(); a[..., :3] *= a[..., 3:]; a = cv2.resize(a, (W_, H_), interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); S_[i // cols * H_:(i // cols + 1) * H_, i % cols * W_:(i % cols + 1) * W_] = a
    save(n, S_, 90); idx = {}; [idx.setdefault(''.join(c for c in os.path.basename(f)[:-4] if not c.isdigit()), []).append(i) for i, f in enumerate(F)]; META[n] = dict(fw=W_, fh=H_, cols=cols, idx={k: [v[0], len(v)] for k, v in idx.items()})
for k, t in T.items(): langit(t, k)
lapis('a', .60, 1.2, 44, 1.0, .9); lapis('b', .52, 1.4, 52, 1.0, .75); lapis('c', .34, 1.1, 60, 1.05, .55); lapis('d', .16, .8, 60, .62, .30)
if len(glob.glob(f'{I}/celeng/*.png')) == 16: lembar('sari', ['lari', 'diam', 'lompat', 'darat', 'rem', 'kilat', 'jatuh', 'menang'], 170); META['sari']['jk'] = json.load(open(f'{I}/sari/jangkar.json')); lembar('tuyul', ['lari', 'lompat', 'ejek', 'takut'], 170); lembar('celeng', ['lari'], 150)
for n_, pl_ in (('ucil', ['lari', 'lompat', 'panggil']), ('ketapel', ['bidik', 'tembak']), ('raja', ['lari']), ('rajak', ['lempar', 'kaget']), ('rajab', ['lari', 'kaget'])): glob.glob(f'{I}/{n_}/*.png') and lembar(n_, pl_, *((210, None, 210) if n_ in ('raja', 'rajab') else (200, None, 200) if n_ == 'rajak' else (170, None, 170)))
def dekat(n, cols):
    ims = [rd(f) for f in sorted(glob.glob(f'{I}/adegan/{n}*.png'))]; h, w = ims[0].shape[:2]; rows = -(-len(ims) // cols); S_ = np.zeros((rows * h, cols * w, 4), np.float32)
    for i, a in enumerate(ims): S_[i // cols * h:(i // cols + 1) * h, i % cols * w:(i % cols + 1) * w] = a
    save('dekat_' + n, S_, 82); META['dekat_' + n] = dict(fw=w, fh=h, cols=cols, n=len(ims))
if False: [dekat(n, 4) for n in ('tuyul', 'sari', 'kaget', 'ucil', 'raja') if glob.glob(f'{I}/adegan/{n}*.png')]
if os.path.isdir(f'{I}/jaga/sari'):
    for n, pola, ppu, asal in (('sari', ['lari', 'diam', 'kilat', 'jatuh', 'menang'], 110, 120), ('tuyul', ['lari', 'ejek', 'takut'], 100, 120), ('buto', ['lari'], 170, 200), ('celeng', ['lari'], 100, 120), ('kelelawar', ['terbang'], 100, 120), ('raja', ['lempar'], 150, 160)): lembar(n + '_j', pola, ppu, 'jaga/' + n, asal)
    a = cv2.imread(f'{I}/jaga/arena.png')[..., :3]; cv2.imwrite(f'{O}/arena.webp', a, [cv2.IMWRITE_WEBP_QUALITY, 80])
if os.path.exists(f'{I}/latar/p.png'): lapis('p', .16, .7, 60, 1.0, .5); os.path.exists(O + '/p_subuh.webp') and os.remove(O + '/p_subuh.webp') # pasar hanya malam
def latar_film(n, langit_, atas, bawah, tambah): # gabungkan render dengan langit, lalu warna film: bayangan kebiruan, cahaya hangat, mekar cahaya
    a = rd(f'{I}/film_latar/{n}.png'); h, w = a.shape[:2]; L = cv2.imread(f'{O}/{langit_}.webp').astype(np.float32) / 255; L = L[90:90 + 720]; L = cv2.GaussianBlur(cv2.resize(L, (w, h)), (0, 0), 5); al = a[..., 3:]; im = a[..., :3] * al + L * (1 - al); y = np.linspace(0, 1, h)[:, None, None]; hz = hx(tambah); im = im + (hz - im) * (.10 + .22 * np.exp(-((y - .62) / .2) ** 2)); q = cv2.resize(np.clip(im - .55, 0, 1), (w // 4, h // 4), interpolation=cv2.INTER_AREA); q = cv2.resize(cv2.GaussianBlur(q, (0, 0), 14), (w, h)); im = 1 - (1 - np.clip(im, 0, 1)) * (1 - np.clip(q * 1.5, 0, 1)); g = im @ np.array([.11, .59, .3], np.float32); g = g[..., None]; im = im + (1 - g) ** 2 * (hx(bawah) - .10) * .22 + g ** 2 * (hx(atas) - .8) * .10; im = cv2.GaussianBlur(np.clip(im, 0, 1), (0, 0), .7 if n == 'lf_sawah' else 2.2) * (.66 if n == 'lf_bambu' else 1); im += (np.random.RandomState(2).rand(h, w, 1) - .5) / 110; cv2.imwrite(f'{O}/cerita/{n}.webp', (np.clip(im, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
for q in (('lf_desa', 'langit_malam', '#ffd9a0', '#123a5a', '#3f7f8e'), ('lf_bambu', 'langit_malam', '#cfeeff', '#0e3a52', '#4a8c98'), ('lf_fajar', 'langit_subuh', '#ffe0a8', '#4a3a6a', '#f0b080'), ('lf_pasar', 'langit_malam', '#ffd9a0', '#1a2a5e', '#4a6a90'), ('lf_sawah', 'langit_subuh', '#ffe6b0', '#3a4a6a', '#c89a78')): os.path.exists(f'{I}/film_latar/{q[0]}.png') and latar_film(*q)
for f in glob.glob(f'{I}/benda/*.png') + glob.glob(f'{I}/tanah/*.png'):
    n = os.path.basename(f)[:-4]
    if n == 'kerbau': continue
    a = rd(f)
    if n in ('karung', 'karungj'): a[..., :3] = np.clip(a[..., :3] * np.array([.95, 1.45, 1.85], np.float32), 0, 1) # diterangi hangat, sama dengan karung di gerobak
    save(n, a, 88); META[n] = dict(w=a.shape[1], h=a.shape[0])
json.dump(META, open(O + '/meta.json', 'w')); print('total', sum(os.path.getsize(f) for f in glob.glob(O + '/*')) // 1024, 'KB', {os.path.basename(f): os.path.getsize(f) // 1024 for f in glob.glob(O + '/*.webp')})
