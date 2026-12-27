"""Mengemas hasil bambu.py ke lab/jamu-bambu/img (malam berkabut, cahaya bulan)."""
import cv2, numpy as np, json, os
I, O = '/home/claude/kt/bambu', os.path.dirname(os.path.abspath(__file__)) + '/../../../lab/jamu-bambu/img'; M = {}
rd = lambda f: cv2.imread(f'{I}/{f}.png', -1).astype(np.float32) / 255
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (5, 3, 1)], np.float32) / 255
def simpan(n, a, q=84): cv2.imwrite(f'{O}/{n}.webp', (np.clip(a, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, a.shape[:2], os.path.getsize(f'{O}/{n}.webp') // 1024, 'KB')
def warna(a, k): a = a.copy(); a[..., :3] = np.clip(a[..., :3] * np.array(k, np.float32), 0, 1); return a
def kecil(a, k): a = a.copy(); a[..., :3] *= a[..., 3:]; a = cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); return a
for i in range(4): a = rd(f'g{i}'); a[..., :3] *= (1.12 - .1 * np.linspace(0, 1, a.shape[0])[:, None, None]); simpan(f'g{i}', warna(a, (1.16, 1.0, .88)))
simpan('raksasa', np.ascontiguousarray(np.rot90(warna(rd('raksasa'), (.95, 1.08, 1.08)), -1)), 86); simpan('sulur', rd('sulur'), 88); simpan('dahan', kecil(warna(rd('dahan'), (1.05, .88, .8)), .8)); simpan('potong', rd('potong'), 88)
A = [kecil(warna(rd(f'lentur{i}'), (.95, 1.05, 1.08)), .9) for i in range(4)]; h, w = A[0].shape[:2]; simpan('lentur', np.concatenate(A, 1), 88); M['lentur'] = dict(fw=w, fh=h, cols=4, idx=dict(pegas=[0, 4]))
G = [rd(f'gantung{i:02d}') for i in range(9)]; h, w = G[0].shape[:2]; simpan('gantung', np.concatenate(G, 1), 90); M['gantung'] = dict(fw=w, fh=h, cols=9, idx=dict(gantung=[0, 9]), jk=[[[round(v, 4) for v in q] for q in a] for a in json.load(open(f'{I}/gantung.json'))])
def lapis(n): # sambungan kiri-kanan rapi
    a = rd(n); a[..., :3] *= a[..., 3:]; b = cv2.GaussianBlur(np.concatenate([a[:, -60:], a, a[:, :60]], 1), (0, 0), 1.0 if n == 'jauh' else .6)[:, 60:-60]; return b[..., :3] / np.maximum(b[..., 3:], 1e-4), b[..., 3:]
rng = np.random.default_rng(7)
def awan(h, w, s, sd): r = np.random.default_rng(sd).random((h // s + 2, w // s)).astype(np.float32); r = np.concatenate([r, r[:, :1]], 1); return cv2.resize(r, (w + s, (h // s + 2) * s), interpolation=cv2.INTER_CUBIC)[:h, :w]
def malam(n, sat, lit, kabut, hz, k0, k1):
    c, al = lapis(n); h, w = al.shape[:2]; yy = np.linspace(0, 1, h)[:, None, None]; g = (c @ np.array([.11, .59, .3], np.float32))[..., None]; q = (g * (1 - sat) + c * sat) * np.array(lit, np.float32); f = np.clip(hz + k0 * np.clip((yy - .35) / .65, 0, 1) ** 1.5, 0, 1) * k1; return q * (1 - f) + hx(kabut) * f, al, yy, h, w
q, al, yy, h, w = malam('jauh', .55, (.95, .72, .42), '#3c7f8c', .42, .5, 1.0) # hutan jauh: menutup penuh, bulan samar dan berkas cahaya
xx = np.arange(w)[None, :, None] / w; bg = hx('#0c2436') * (1 - yy) + hx('#4f98a0') * yy; aw = (awan(h, w, 120, 3) * .6 + awan(h, w, 48, 4) * .4)[..., None]; bg = bg * (.72 + .56 * aw); o = q * al + bg * (1 - al)
sinar = np.zeros((h, w, 1), np.float32); Y = np.arange(h)[:, None]
for x0, lb, kuat in ((.12, .035, .5), (.21, .02, .35), (.47, .05, .55), (.55, .018, .3), (.79, .04, .45), (.9, .02, .3)):
    d = ((np.arange(w)[None, :] - x0 * w + Y * .55 + w / 2) % w - w / 2) / (lb * w * (1 + .5 * Y / h)); sinar += (np.exp(-d ** 2 * 1.6) * kuat)[..., None].astype(np.float32)
o = o + sinar * hx('#8fd6d0') * .34 * (1 - .35 * yy); o = o * (1 - .35 * np.clip(yy - .72, 0, 1) * aw); simpan('h_malam', np.clip(o, 0, 1), 78)
q, al, yy, h, w = malam('tengah', .8, (.80, .74, .5), '#2f6f7c', .12, .62, 1.0); kb = np.clip((yy - .70) / .24, 0, 1) ** 1.3 * (.62 + .5 * (awan(h, w, 72, 9)[..., None])); kb = np.clip(kb, 0, .97); a2 = al + kb * (1 - al); o = (q * al * (1 - kb * .75) + hx('#3f8791') * (kb * (1 - al) + al * kb * .75)) / np.maximum(a2, 1e-4); simpan('t_malam', np.concatenate([o, a2], 2), 80)
json.dump(M, open(f'{O}/meta.json', 'w'))
