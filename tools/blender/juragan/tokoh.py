"""Empat dokter Juragan Klinik: bentuk halus dari rumus jarak (SDF) → segitiga → tokoh.bin (posisi, arah permukaan, warna per tulang).
python3 tokoh.py  → lab/juragan-3d/img/tokoh.bin + tokoh.json. Sumbu: x kanan, y atas, z depan."""
import numpy as np, json, os
from skimage.measure import marching_cubes
import fast_simplification as fs
A = lambda *v: np.array(v, np.float32)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../lab/juragan-3d/img')
def ell(c, r): c, r = A(*c), A(*r); return lambda p: (lambda k0, k1: k0 * (k0 - 1) / np.maximum(k1, 1e-6))(np.linalg.norm((p - c) / r, axis=1), np.linalg.norm((p - c) / r ** 2, axis=1))
def cap(a, b, r1, r2=None):
    a, b = A(*a), A(*b); r2 = r1 if r2 is None else r2; d = b - a; L = max(1e-9, float(d @ d))
    def f(p): t = np.clip((p - a) @ d / L, 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1) - (r1 + (r2 - r1) * t)
    return f
def box(c, h, r=.02, rot=None):
    c, h = A(*c), A(*h) - r; M = None
    if rot: ax, an = rot; s, q = np.sin(an), np.cos(an); M = {'x': [[1, 0, 0], [0, q, -s], [0, s, q]], 'y': [[q, 0, s], [0, 1, 0], [-s, 0, q]], 'z': [[q, -s, 0], [s, q, 0], [0, 0, 1]]}[ax]; M = np.array(M, np.float32)
    def f(p): q_ = p - c; q_ = q_ @ M if M is not None else q_; q_ = np.abs(q_) - h; return np.linalg.norm(np.maximum(q_, 0), axis=1) + np.minimum(q_.max(1), 0) - r
    return f
def tor(c, R, r, ax='y'):
    c = A(*c); i = 'xyz'.index(ax)
    def f(p): q = p - c; o = np.delete(q, i, 1); return np.hypot(np.linalg.norm(o, axis=1) - R, q[:, i]) - r
    return f
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def G(k, *F): # gabung halus
    def f(p):
        d = F[0](p)
        for g in F[1:]: d = smin(d, g(p), k) if k > 0 else np.minimum(d, g(p))
        return d
    return f
def K(a, b, k=.02): return lambda p: -smin(-a(p), b(p), k) if k > 0 else np.maximum(a(p), -b(p)) # a dikurangi b
def I(a, b, k=.0): return lambda p: -smin(-a(p), -b(p), k) if k > 0 else np.maximum(a(p), b(p))
def T(f, t): return lambda p: f(p) - t # tebalkan
def skala(f, s): s = A(*s); return lambda p: f(p / s) * s.min()
def geser(f, o): o = A(*o); return lambda p: f(p - o)
def cermin(f): return lambda p: f(np.column_stack([np.abs(p[:, 0]), p[:, 1:]]))
bawah = lambda y: (lambda p: p[:, 1] - y); atas = lambda y: (lambda p: y - p[:, 1]); depan = lambda z: (lambda p: z - p[:, 2]); belakang = lambda z: (lambda p: p[:, 2] - z)
def grid(lo, hi, h): n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3).astype(np.float32); return g, n
def jala(f, res=.017, target=None):
    g, n = grid(A(-.9, -.75, -.9), A(.9, 1.1, .9), .06); d = f(g); q = g[d < .075]
    if not len(q): return None
    lo, hi = q.min(0) - .05, q.max(0) + .05; g, n = grid(lo, hi, res); d = np.concatenate([f(c) for c in np.array_split(g, max(1, len(g) // 400000))]).reshape(n)
    v, t, _, _ = marching_cubes(d, 0, spacing=(res,) * 3); v = (v + lo).astype(np.float32); t = t.astype(np.int32)
    tt = target or max(160, int(len(t) * .30)); v, t = fs.simplify(v, t, target_count=min(tt, len(t) - 1), agg=3) if len(t) > tt else (v, t)
    v = v.astype(np.float32); e = 2e-3; N = np.stack([f(v + e * A(*(np.eye(3)[i]))) - f(v - e * A(*(np.eye(3)[i]))) for i in range(3)], 1); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; w = (np.cross(b - a, c - a) * N[t].mean(1)).sum(1) < 0; t[w] = t[w][:, ::-1]; return v, N, t
hx = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
# ---------- bagian bersama (koordinat lokal tulang) ----------
KEP = G(.10, ell((0, .33, .0), (.345, .325, .315)), ell((0, .23, .035), (.325, .225, .275))) # kepala, poros di leher
TLG = cermin(ell((.345, .27, -.01), (.055, .075, .045)))
HID = ell((0, .235, .318), (.036, .030, .036))
BDN = skala(cap((0, .02, 0), (0, .36, 0), .215, .165), (1, 1, .82)) # badan, poros di pinggul
def lengan(kain, kulit, manset=None, r=.076): # poros di bahu, menggantung ke bawah
    o = [(G(.02, cap((0, 0, 0), (0, -.20, 0), r, r + .016)), kain, 0), (G(.035, ell((0, -.285, .0), (.070, .075, .066)), cap((0, -.27, .03), (0, -.262, .075), .026)), kulit, 0)]
    if manset: o.append((I(I(T(cap((0, 0, 0), (0, -.20, 0), r, r + .016), .014), bawah(-.175)), atas(-.235)), manset, 0))
    return o
def kaki(celana, sepatu, sol='#fff4e0'): return [(cap((0, .02, 0), (0, -.20, 0), .095, .088), celana, 0), (I(G(.05, ell((0, -.285, .045), (.098, .075, .150)), cap((0, -.22, -.01), (0, -.27, -.01), .085)), atas(-.31)), sepatu, .4), (I(I(T(ell((0, -.285, .045), (.098, .075, .150)), .016), bawah(-.305)), atas(-.345)), sol, 0)]
def jas(warna, dalam, panjang=-.06, buka=.085): # jas dokter terbuka di depan
    luar = G(.06, T(BDN, .034), skala(cap((0, panjang, 0), (0, .12, 0), .262, .225), (1, 1, .84))); luar = I(luar, atas(panjang - .10), .03); lubang = lambda p: np.maximum(np.abs(p[:, 0]) - (buka + .10 * np.clip(p[:, 1] - .16, 0, 1) + .10 * np.clip(.05 - p[:, 1], 0, 1)), .02 - p[:, 2])
    kerah = cermin(I(T(BDN, .058), box((.105, .315, .16), (.036, .115, .16), .012, ('z', -.42)), .01)); saku = I(T(BDN, .052), box((-.135, .07, .2), (.055, .05, .12), .012), .008); saku2 = I(T(BDN, .050), box((.135, .235, .2), (.042, .034, .12), .010), .006)
    return [(BDN, dalam, 0), (K(luar, lubang, .012), warna, 0), (kerah, warna, 0), (saku, warna, 0), (saku2, warna, 0), (I(T(BDN, .062), box((.120, .262, .2), (.008, .035, .12), .004)), '#e8443a', 0), (I(T(BDN, .062), box((.143, .258, .2), (.008, .030, .12), .004)), '#2f6fe0', 0)]
def stetoskop(w='#26415c', kepala='#dfe8ee'):
    R = [(.172 * np.sin(a), .395 - .045 * np.cos(a) * (1 if np.cos(a) > 0 else .4), .135 * np.cos(a) + .012) for a in np.linspace(.75, 5.53, 14)]; j = [(.118, .33, .165), (.122, .24, .208), (.085, .15, .222)]; k = [(-.118, .33, .165), (-.128, .22, .212), (-.10, .10, .232)]
    seg = lambda P, r: [cap(a, b, r) for a, b in zip(P, P[1:])]; return [(G(.012, *seg(R, .019), *seg([R[0]] + j, .017), *seg([R[-1]] + k, .017)), w, .5), (G(.01, cap((-.10, .10, .222), (-.10, .10, .262), .048)), kepala, 1), (cap((-.10, .10, .262), (-.10, .10, .272), .030), '#e8443a', .5)]
MUKA = lambda p: np.maximum(((p[:, 0] / .272) ** 2 + ((p[:, 1] - .235) / .235) ** 2 - 1) * .1, .05 - p[:, 2]) # daerah wajah yang terbuka
def rambut(t=.032, y0=.10, dahi=.44, samping=.27): # rambut dasar: kepala ditebalkan, dibuka di wajah
    buka = lambda p: np.maximum(np.maximum(p[:, 1] - (dahi - .35 * p[:, 0] ** 2 * 3), np.abs(p[:, 0]) - samping), .03 - p[:, 2]); return I(K(T(KEP, t), buka, .03), atas(y0), .03)
TOKOH = {}
# 1. dr. Bima, ortopedi yang gemar lari: jambul, ikat kepala, jersey
rb = '#2a1c2c'; jb = G(.05, rambut(.030, .20, .47), *[cap(a, b, r1, r2) for a, b, r1, r2 in (((-.20, .56, .16), (-.10, .74, .24), .10, .045), ((-.06, .60, .18), (.06, .80, .25), .115, .05), ((.10, .58, .16), (.22, .75, .20), .105, .045), ((.0, .62, .0), (.10, .76, -.02), .12, .06), ((-.16, .58, .0), (-.10, .70, -.04), .10, .05), ((.18, .54, -.02), (.28, .66, -.06), .09, .04))])
TOKOH['bima'] = dict(kulit='#eeb286', warna='#ff5b4d', nama='dr. Bima', kepala=[(G(.03, KEP, TLG), '#eeb286', 0), (HID, '#e39b70', 0), (jb, rb, .35), (I(I(T(KEP, .046), atas(.455)), bawah(.525)), '#ff5b4d', 0), (G(.02, cap((.27, .47, -.18), (.40, .40, -.30), .035, .045), cap((.27, .47, -.18), (.36, .33, -.27), .03, .04)), '#ff5b4d', 0)], badan=jas('#fbf7ef', '#12b3a6') + stetoskop(), lengan=lengan('#fbf7ef', '#eeb286'), kaki=kaki('#274a78', '#ff5b4d'))
# 2. dr. Ayu, dokter anak: rambut bob, bando telinga beruang, rok
rb = '#5a2c1c'; bob = G(.05, rambut(.040, .02, .415, .245), cermin(cap((.30, .30, .02), (.325, .04, .06), .085, .070)), ell((0, .18, -.17), (.30, .24, .18)), cermin(cap((.05, .50, .27), (.20, .40, .25), .055, .035)))
TOKOH['ayu'] = dict(kulit='#ffd0a8', warna='#ffb31f', nama='dr. Ayu', kepala=[(G(.03, KEP, TLG), '#ffd0a8', 0), (HID, '#f5b78c', 0), (bob, rb, .45), (I(I(T(KEP, .062), lambda p: np.abs(p[:, 2] + .02) - .035), atas(.32)), '#ffb31f', 0), (cermin(ell((.225, .655, -.02), (.105, .105, .055))), '#c98242', 0), (cermin(ell((.228, .655, .028), (.062, .062, .030))), '#ffd9c0', 0)], badan=jas('#fff1c9', '#ff7f9a', -.03) + [(I(skala(cap((0, -.12, 0), (0, .08, 0), .285, .20), (1, 1, .86)), atas(-.165), .02), '#ff7f9a', 0)] + stetoskop('#ff5f86', '#ffe9a8'), lengan=lengan('#fff1c9', '#ffd0a8', '#ffb31f', .070), kaki=kaki('#ffd0a8', '#ffb31f'))
# 3. Prof. Broto, penyakit dalam: botak, rambut samping dan kumis putih, kacamata, dasi kupu
pt = '#f6f1ea'; tuft = cermin(G(.05, ell((.335, .34, -.05), (.085, .125, .14)), ell((.37, .25, -.09), (.070, .085, .10)), ell((.27, .30, -.20), (.12, .16, .12)))); kumis = cermin(G(.03, cap((.03, .175, .315), (.13, .150, .30), .046, .038), cap((.13, .150, .30), (.215, .195, .25), .036, .014))); alis = cermin(cap((.07, .395, .315), (.185, .385, .275), .026, .018))
TOKOH['broto'] = dict(kulit='#d99a6c', warna='#22b573', nama='Prof. Broto', kepala=[(G(.03, KEP, TLG), '#d99a6c', .25), (ell((0, .238, .325), (.050, .042, .045)), '#cf8558', 0), (tuft, pt, 0), (kumis, pt, 0), (alis, pt, 0), (cermin(tor((.125, .285, .318), .088, .013, 'z')), '#d9a22e', 1), (G(.01, cap((-.035, .29, .335), (.035, .29, .335), .012)), '#d9a22e', 1), (cermin(cap((.213, .295, .305), (.345, .305, .06), .011)), '#d9a22e', 1)], badan=jas('#fbf7ef', '#7a4a2c', -.12, .10) + [(cermin(G(.02, ell((.062, .375, .175), (.062, .045, .034)))), '#e8443a', 0), (ell((0, .375, .188), (.026, .030, .030)), '#b92c28', 0), (cap((0, .22, .176), (0, .22, .186), .014), '#ffd35a', 1), (cap((0, .12, .182), (0, .12, .192), .014), '#ffd35a', 1)], lengan=lengan('#fbf7ef', '#d99a6c'), kaki=kaki('#5a4636', '#4a2c22'))
# 4. dr. Sekar, dokter bedah: hijab, baju bedah, sarung tangan
wajah = lambda p: np.maximum(((p[:, 0] / .262) ** 2 + ((p[:, 1] - .235) / .242) ** 2 - 1) * .12, .02 - p[:, 2]); hj = G(.07, T(KEP, .050), ell((0, .10, -.10), (.30, .30, .25)), skala(cap((0, -.10, .0), (0, .08, 0), .275, .22), (1, 1, .86))); hj = I(K(hj, wajah, .035), atas(-.165), .03)
TOKOH['sekar'] = dict(kulit='#f2bd92', warna='#8a5cf0', nama='dr. Sekar', kepala=[(KEP, '#f2bd92', 0), (HID, '#e6a376', 0), (hj, '#8a5cf0', 0), (G(.03, cap((.02, -.02, .235), (-.20, -.06, .17), .034, .02), cap((.10, .02, .225), (-.12, -.12, .215), .03, .018)), '#7446dc', 0), (ell((.19, .0, .222), (.034, .034, .02)), '#ffd35a', 1)], badan=[(G(.05, T(BDN, .022), skala(cap((0, -.02, 0), (0, .10, 0), .245, .215), (1, 1, .84))), '#24c0c9', 0), (I(T(BDN, .044), box((.115, .08, .2), (.060, .055, .12), .012), .008), '#1aa7b2', 0), (I(T(BDN, .060), box((.115, .085, .2), (.034, .011, .12), .004)), '#ffffff', 0), (I(T(BDN, .060), box((.115, .085, .2), (.011, .034, .12), .004)), '#ffffff', 0)], lengan=[(cap((0, 0, 0), (0, -.10, 0), .088, .100), '#24c0c9', 0), (cap((0, -.05, 0), (0, -.21, 0), .070, .070), '#8a5cf0', 0), (G(.035, ell((0, -.285, 0), (.074, .078, .068)), cap((0, -.27, .03), (0, -.262, .078), .027), cap((0, -.215, 0), (0, -.24, 0), .078)), '#9be8f2', .4)], kaki=kaki('#24c0c9', '#ffffff', '#8a5cf0'))
def main():
    J, B, off, tot = {}, [], 0, 0
    for nm, k in TOKOH.items():
        J[nm] = dict(nama=k['nama'], warna=k['warna'], tulang={})
        for tl in ('kepala', 'badan', 'lengan', 'kaki'):
            V, N, C, F, n = [], [], [], [], 0
            for f, w, gl in k[tl]:
                r = jala(f)
                if r is None: print('kosong', nm, tl, w); continue
                v, no, t = r; V.append(v); N.append(no); C.append(np.tile(np.array(hx(w) + [int(gl * 255)], np.uint8), (len(v), 1))); F.append(t + n); n += len(v)
            V, N, C, F = map(np.concatenate, (V, N, C, F)); assert n < 65536; P = np.round(V * 20000).clip(-32767, 32767).astype('<i2'); P = np.column_stack([P, np.zeros(n, '<i2')]); Q = np.column_stack([np.round(N * 127), np.zeros(n)]).astype(np.int8); X = F.astype('<u2').reshape(-1); blk = P.tobytes() + Q.tobytes() + C.tobytes() + X.tobytes(); blk += b'\0' * (-len(blk) % 4); J[nm]['tulang'][tl] = [off, n, len(X)]; off += len(blk); B.append(blk); tot += len(F)
        # selembar wajah yang menempel di depan kepala
        nu, nv = 21, 19; U_, W_ = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv)); x, y = (U_.ravel() - .5) * .56, .235 + (W_.ravel() - .5) * .50; z = np.full(len(x), .6, np.float32); hd = KEP
        for _ in range(60): z -= hd(np.column_stack([x, y, z]).astype(np.float32)) * .8
        J[nm]['wajah'] = [round(float(q), 4) for q in np.column_stack([x, y, z + .006]).ravel()]; J[nm]['nw'] = [nu, nv]; print(nm, {t: J[nm]['tulang'][t][2] // 3 for t in J[nm]['tulang']}, flush=True)
    os.makedirs(OUT, exist_ok=True); open(OUT + '/tokoh.bin', 'wb').write(b''.join(B)); json.dump(J, open(OUT + '/tokoh.json', 'w'), separators=(',', ':')); print('segitiga', tot, 'KB', off // 1024)
if __name__ == '__main__': main()
