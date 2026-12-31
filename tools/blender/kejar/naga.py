"""Naga Bab 3. python3 naga.py contoh <A|B|C ...> · keluaran /home/claude/kt/naga/
A Naga Wayang (bermahkota, tanpa sayap), B Naga Awan (gembul berbulu, tanpa sayap), C Naga Gunung (bersayap)."""
import sys, os; KJ = sys.argv[1]; PL = sys.argv[2:]; sys.argv = ['x']; SPP = int(os.environ.get('SPP', 30)); PPU = float(os.environ.get('PPU', 110))
import tokoh as T
from tokoh import *
n = np.array; hx = lambda c: n([(int(c[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)])
def bahan_titik(nm, rough=.38, spec=.55): # warna diambil dari tiap titik
    m = bpy.data.materials.new(nm); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; a = N.new('ShaderNodeAttribute'); a.attribute_name = 'warna'; L.new(a.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec; return m
SISIK = bahan_titik('sisik')
def sisik_mat(nm, a, b_, sc=9): # kulit kepala: sisik kecil
    m = mat(nm, a, b_, scale=3, rough=.38, spec=.55, bump=0); N, L = m.node_tree.nodes, m.node_tree.links; tc = N.new('ShaderNodeTexCoord'); v = N.new('ShaderNodeTexVoronoi'); v.feature = 'SMOOTH_F1'; v.inputs['Scale'].default_value = sc; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .38; bp.inputs['Distance'].default_value = .035; bp.invert = True; L.new(tc.outputs['Object'], v.inputs['Vector']); L.new(v.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], N['Principled BSDF'].inputs['Normal']); return m
MP = mat('nmp', '#fffaf0', rough=.12, spec=.7); MH = mat('nmh', '#120a08', rough=.1, spec=.8); IR = dict(A=mat('nirA', '#e08a10', '#ffd040', scale=14, rough=.15), B=mat('nirB', '#1f8fd0', '#7fe0ff', scale=14, rough=.15), C=mat('nirC', '#3f9a2a', '#b8e84a', scale=14, rough=.15)); KIL = mat('nkl', '#ffffff', emit=1.2)
MUL = mat('nmul', '#5a1218', '#8a2228', scale=5, rough=.5); LID = mat('nlid', '#d84a50', '#f07a78', scale=6, rough=.35); GIG = mat('ngig', '#f2e8cc', '#fffaf0', scale=6, rough=.3); EM = mat('nem', '#c98a18', '#ffd75e', scale=9, rough=.22, spec=.9, bump=.02); MER = mat('nmer', '#a00f14', '#e8323a', scale=4, rough=.12, spec=.9); HIJ = mat('nhij', '#0f6a4a', '#3fc890', scale=4, rough=.12, spec=.9)
def kurva3(K, m): # titik kunci → titik rapat berjarak sama
    K = n(K, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(K, axis=0), axis=1))]; c = CubicSpline(t, K, bc_type='natural'); q = c(np.linspace(0, t[-1], 900)); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; u = np.linspace(0, s[-1], m); return np.c_[[np.interp(u, s, q[:, i]) for i in range(3)]].T, s[-1]
def badan(r, K, jari, W, nu=13, perut=.60, amp=.055, baris=.17):
    """tabung bersisik mengikuti titik kunci K (ekor → leher). jari(t) garis tengah/2; W = (gelap, terang, perut gelap, perut terang)"""
    _, L = kurva3(K, 9); ns = int(L / .014); na = 176; P, L = kurva3(K, ns); s = np.linspace(0, L, ns); TG = np.gradient(P, axis=0); TG /= np.linalg.norm(TG, axis=1)[:, None]; Y = n([0, 1., 0]); UP = np.cross(TG, Y); UP /= np.linalg.norm(UP, axis=1)[:, None]; SD = np.cross(UP, TG); RD = n([jari(q) for q in s / L]); th = np.linspace(-np.pi, np.pi, na, endpoint=False); TH_, S_ = np.meshgrid(th, s); v = (L - S_) / baris; u = TH_ / (2 * np.pi) * nu * 2; H = np.zeros_like(u)
    for k0 in range(3): # sisik bertumpuk seperti genteng, ujungnya ke arah ekor
        k = np.floor(v) - k0; of = .5 * (k % 2); du = u - (np.round(u - of) + of); q = v - k; w = np.clip(1 - (np.abs(du) / .56) ** 2.2, 0, 1); ujung = .75 + 1.05 * w; dl = q < ujung; h = np.where(dl, (.42 + .58 * (q / 1.8)) * (.62 + .38 * w) * np.clip((ujung - q) / .10, 0, 1) ** .5, 0); H = np.maximum(H, h * (dl * 1.0))
    b = np.clip((np.abs(TH_) / np.pi - perut) / .035, 0, 1); lp = (v * .62) % 1; Hb = .35 + .65 * np.clip(np.minimum(lp / .16, (1 - lp) / .30), 0, 1) ** .6; H = H * (1 - b) + Hb * b; R_ = RD[:, None] * (1 + amp * (H - .5)); R_ = R_ * (1 - .06 * b)
    V = P[:, None] + R_[..., None] * (np.cos(TH_)[..., None] * UP[:, None] + np.sin(TH_)[..., None] * SD[:, None]); g, t_, pg, pt = map(hx, W); mx = np.clip((H - .25) / .7, 0, 1)[..., None] ** 1.3; at = np.clip(1 - np.abs(TH_) / np.pi / .5, 0, 1)[..., None]; C = (g * (1 - mx) + t_ * mx) * (1.0 - .38 * at) * (1 - b[..., None]) + (pg * (1 - mx) + pt * mx) * b[..., None]
    idx = np.arange(ns * na).reshape(ns, na); a_, b_ = idx[:-1], idx[1:]; F = np.stack([a_, np.roll(a_, -1, 1), np.roll(b_, -1, 1), b_], -1).reshape(-1, 4); me = bpy.data.meshes.new('bdn'); me.from_pydata(V.reshape(-1, 3).tolist(), [], F.tolist() + [idx[0].tolist()[::-1], idx[-1].tolist()]); me.update(); me.shade_smooth(); at_ = me.attributes.new('warna', 'FLOAT_COLOR', 'POINT'); at_.data.foreach_set('color', np.c_[C.reshape(-1, 3), np.ones(ns * na)].astype(np.float32).ravel()); r(me, SISIK); return P, TG, UP, RD
def duri(r, P, UP, TG, RD, m, dari, sampai, tiap, tg=.45, lb=.16, miring=.7): # sirip punggung
    ns = len(P); step = max(1, int(tiap / np.linalg.norm(P[1] - P[0])))
    for i in range(int(dari * ns), int(sampai * ns), step): h = tg * (.35 + .65 * min(1, RD[i] / .4)); a = P[i] + UP[i] * RD[i] * .93; e = a + UP[i] * h - TG[i] * h * miring; r(sdf([cap(a - TG[i] * lb * .6, e, lb * .55, .012), cap(a + TG[i] * lb * .6, e, lb * .55, .012)], .05, .014), m)
def mata(r, q, gy, s_, at, R_=.22, lirik=(0, 0), kelopak=None, turun=.0):
    c = n(at, float); c[1] *= s_; r(sdf([ell(q(*c), (R_, R_ * .9, R_ * 1.06))], .01, .012), MP); d = n([.80, -.46 + s_ * .16 + lirik[0], .04 + lirik[1]]); d /= np.linalg.norm(d); f = lambda k: q(*(c + d * R_ * k)); r(sdf([ell(f(.42), (R_ * .68,) * 3)], .01, .010), IR[gy]); r(sdf([ell(f(.66), (R_ * .50, R_ * .46, R_ * .54))], .01, .009), MH); r(sdf([ell(f(1.02) + n([0, -.05, .07]) * R_ * 4 * .35, (R_ * .15,) * 3)], .004, .006), KIL)
    if kelopak: r(sdf([cap(q(c[0] - .02, c[1] - .20 * s_ * 0 + a * .16, c[2] + R_ * (1.02 - turun) - .55 * a * a * .3), q(c[0] + .06, c[1] + (a + .33) * .16, c[2] + R_ * (1.02 - turun) - .55 * (a + .33) ** 2 * .3), .055) for a in (-1.1, -.77, -.44, -.11, .22, .55, .88)], .03, .012), kelopak)
def rambut(r, pts, m, seed=1): # gumpalan rambut melengkung: (awal, arah, panjang, tebal, lengkung)
    for a, d, L, w, k in pts: a, d, k = n(a, float), n(d, float), n(k, float); d = d / np.linalg.norm(d); Q = [a + d * L * t + k * L * t * t for t in np.linspace(0, 1, 7)]; r(sdf([cap(p, q_, w * (1 - .95 * (i / 6) ** 1.6), max(.008, w * (1 - .95 * ((i + 1) / 6) ** 1.6))) for i, (p, q_) in enumerate(zip(Q, Q[1:]))], .03, .014), m)
def bingkai(c, naik=0., sk=1.): cr, sr = math.cos(naik), math.sin(naik); c = n(c, float); return lambda x, y, z: c + sk * n([x * cr - z * sr, y, x * sr + z * cr])
def mulut(r, q, kul, prt, buka, p0=.15, pj=.95, lb=.30, taring=.20, senyum=.08):
    """rahang atas-bawah, lidah, gigi. buka 0..1"""
    zb = -.30 - .34 * buka
    r(sdf([ell(q(p0 + .34, 0, -.16 - .12 * buka), (.42, lb * .92, .12 + .16 * buka))], .02, .014), MUL)
    r(sdf([cap(q(p0 - .05, 0, -.24), q(pj * .78, 0, zb), .24, .15), ell(q(pj * .80, 0, zb), (.17, lb * .72, .10)), ell(q(p0 + .30, 0, zb * .5 - .17), (.34, lb * .84, .13))], .06, .014), prt)
    r(sdf([cap(q(p0 + .2, 0, -.20 - .20 * buka), q(pj * .72, 0, zb + .15), .12, .10), cap(q(pj * .72, 0, zb + .15), q(pj * .96, 0, zb + .16 - .05 * buka), .10, .05)], .04, .012), LID)
    for s_ in (-1, 1):
        r(sdf([cap(q(pj * .86, s_ * lb * .60, -.10), q(pj * .90, s_ * lb * .66, -.10 - taring), .055, .012), cap(q(pj * .42, s_ * lb * .92, -.13), q(pj * .42, s_ * lb * .96, -.13 - taring * .62), .045, .012), cap(q(pj * .80, s_ * lb * .50, zb + .06), q(pj * .84, s_ * lb * .52, zb + .06 + taring * .55), .038, .010)], .008, .010), GIG)
        r(sdf([cap(q(p0 + .10, s_ * lb * 1.02, -.14 - .05 * buka), q(p0 - .14, s_ * lb * 1.18, -.14 + senyum * 1.6), .035, .02)], .01, .010), MUL)
def hidung(r, q, x, y, z, s=.05):
    for s_ in (-1, 1): r(sdf([ell(q(x, s_ * y, z), (s, s * .7, s))], .01, .010), MH)
def lintas(p, x0, am=.42, z0=.95): # titik kunci tubuh saat terbang, x0 = ujung ekor
    K = []
    for x in np.linspace(x0, 2.0, 11): u = max(0, (x - .55) / 1.45); K.append((x, 0, z0 + (.05 + am * min(1, max(0, (.9 - x) / 3))) * math.sin(6.2832 * (x / 4.9 + p)) + 1.25 * u ** 1.7))
    return K
def kursi(P, UP, RD, x=.05): i = int(np.argmin(abs(P[:, 0] - x) + 9 * (P[:, 2] > 2.2))); return P[i] + UP[i] * RD[i] * .78 + n([0, 0, .06])
# ---------- A Naga Wayang ----------
KA, PA = sisik_mat('kA', '#0f6a3c', '#3fae5c'), mat('pA', '#e0a93a', '#ffe08a', scale=3, rough=.4, bump=.05); SA = mat('sA', '#c01a1c', '#f2503a', scale=3, rough=.4, bump=.1); WA = ('#063a20', '#34b050', '#b87818', '#ffe08a')
def kepalaA(r, c, naik=0., buka=.35, lirik=(0, 0), kedip=0.):
    q = bingkai(c, naik, 1.22); r(sdf([ell(q(0, 0, .12), (.52, .45, .46)), ell(q(.46, 0, .02), (.42, .33, .23)), ell(q(.82, 0, .05), (.20, .25, .17)), cap(q(.90, 0, .16), q(1.03, 0, .36), .12, .075), cap(q(1.03, 0, .36), q(.92, 0, .50), .075, .035)] + [ell(q(.30, s_ * .25, .34), (.24, .20, .20)) for s_ in (-1, 1)] + [ell(q(.05, s_ * .36, -.10), (.26, .16, .22)) for s_ in (-1, 1)], .09, .014), KA); mulut(r, q, KA, PA, buka); hidung(r, q, .985, .13, .14)
    for s_ in (-1, 1):
        mata(r, q, 'A', s_, (.40, .27, .40), .205, lirik); r(sdf([cap(q(.30, s_ * .10, .60), q(.46, s_ * .30, .68), .055, .065), cap(q(.46, s_ * .30, .68), q(.34, s_ * .50, .58), .065, .03)], .03, .012), SA)
        r(sdf([cap(q(-.10, s_ * .44, .10), q(-.42, s_ * .78, .46), .13, .05), cap(q(-.12, s_ * .44, .02), q(-.54, s_ * .74, .14), .11, .04), cap(q(-.12, s_ * .42, -.08), q(-.46, s_ * .66, -.16), .09, .03)], .05, .014), EM); r(sdf([ell(q(-.05, s_ * .52, .10), (.08, .06, .08))], .01, .010), MER) # sumping
        Q = [q(.95 - .05 * t, s_ * (.22 + .30 * t), -.02 + .30 * math.sin(t * 2.6) - .25 * t * t) for t in np.linspace(0, 1.7, 10)]; r(sdf([cap(a, b_, .032 * (1 - i / 11), .032 * (1 - (i + 1) / 11)) for i, (a, b_) in enumerate(zip(Q, Q[1:]))], .01, .010), SA)
    m = 40 # mahkota bertingkat
    pr = [(.40, .40), (.44, .46), (.44, .52), (.36, .55), (.38, .60), (.38, .66), (.29, .70), (.31, .75), (.30, .80), (.21, .85), (.22, .90), (.20, .95), (.11, 1.04), (.13, 1.09), (.07, 1.17), (.02, 1.32)]; vv = [tuple(q(-.12 - (z - .4) * .28 + R_ * math.cos(i / m * 6.2832), R_ * .95 * math.sin(i / m * 6.2832), z)) for R_, z in pr for i in range(m)]; me = mesh('mk', vv, [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for j in range(len(pr) - 1) for i in range(m)]); me.shade_smooth(); r(me, EM)
    for i in range(7): a = (i - 3) * .52; z = .50; x0 = -.15; p0 = q(x0 + .44 * math.cos(a), .43 * math.sin(a), z); p1 = q(x0 + .47 * math.cos(a), .47 * math.sin(a), z + .30 - .05 * abs(i - 3)); r(sdf([cap(p0, p1, .085, .015)], .02, .012), EM); r(sdf([ell(q(x0 + .50 * math.cos(a), .49 * math.sin(a), z + .06), (.05, .05, .06))], .01, .009), MER if i % 2 else HIJ)
def nagaA(p=0., tb=False, **k):
    r = Rig(-.46); r.L = []; w = lambda o: .10 * wave(p, 1, o); K = [(-4.6, 0, 1.75 + w(0)), (-4.15, .1, .95 + w(.1)), (-3.3, .1, .35 + w(.2)), (-2.3, 0, .75 + w(.3)), (-1.45, 0, 1.30 + w(.4)), (-.5, 0, 1.10), (.45, 0, .78), (1.30, 0, 1.15), (1.72, 0, 2.02), (2.0, 0, 2.72)]; K = lintas(p, -4.6) if tb else K; J = lambda t: .035 + .43 * min(1, t / .42) ** .8 - .10 * max(0, (t - .78) / .22); P, TG, UP, RD = badan(r, K, J, WA); duri(r, P, UP, TG, RD, SA, .06, .93, .25, .34, .13)
    i = int(.90 * len(P)) # kalung emas
    for d in (0, .10, .20): j = i - int(d / np.linalg.norm(P[1] - P[0])); c, R_ = P[j], RD[j]; Q = [c + (UP[j] * math.cos(a) + n([0, 1, 0]) * math.sin(a)) * R_ * 1.06 - TG[j] * .10 * (1 - math.cos(a)) for a in np.linspace(0, 6.2832, 33)]; r(sdf([cap(a, b_, .045) for a, b_ in zip(Q, Q[1:])], .02, .014), EM if d != .10 else MER)
    e = P[0]; r(sdf([cap(e, e + n([-.18, 0, .30]), .05, .16), cap(e + n([-.18, 0, .30]), e + n([.02, 0, .78]), .16, .02), cap(e + n([-.12, 0, .2]), e + n([-.52, 0, .46]), .10, .02), cap(e + n([-.05, 0, .2]), e + n([.28, 0, .42]), .08, .02)], .05, .014), SA); kepalaA(r, P[-1] + n([.14, 0, .36]), .02, **k); return r, kursi(P, UP, RD) if tb else n([-.02, 0, 1.36])
# ---------- B Naga Awan ----------
KB, PB = sisik_mat('kB', '#0d62a0', '#3fb0e0', 8), mat('pB', '#f2dcae', '#fff6dc', scale=3, rough=.45, bump=.05); BLU = mat('blB', '#cfe4ee', '#ffffff', scale=26, kind='wave', rough=.6, bump=.35); TDB = mat('tdB', '#e8704a', '#ffb07a', scale=5, rough=.35, bump=.12); WB = ('#0a4478', '#4cb8ea', '#d8b878', '#fff6dc')
def kepalaB(r, c, naik=0., buka=.35, lirik=(0, 0), kedip=0.):
    q = bingkai(c, naik, 1.22); r(sdf([ell(q(0, 0, .14), (.60, .56, .52)), ell(q(.48, 0, -.02), (.40, .40, .25)), ell(q(.74, 0, .05), (.22, .30, .17))] + [ell(q(.10, s_ * .40, -.10), (.30, .20, .24)) for s_ in (-1, 1)] + [ell(q(.84, s_ * .15, .13), (.10, .10, .09)) for s_ in (-1, 1)], .10, .014), KB); mulut(r, q, KB, PB, buka, lb=.36, taring=.12, senyum=.14); hidung(r, q, .93, .15, .15, .042)
    for s_ in (-1, 1):
        mata(r, q, 'B', s_, (.40, .31, .38), .25, lirik); r(sdf([cap(q(-.18, s_ * .30, .55), q(-.40, s_ * .44, .98), .085, .06), cap(q(-.40, s_ * .44, .98), q(-.62, s_ * .50, 1.30), .06, .025), cap(q(-.36, s_ * .42, .88), q(-.14, s_ * .56, 1.16), .055, .025)], .03, .014), TDB); r(sdf([cap(q(-.16, s_ * .52, .30), q(-.52, s_ * .96, .40), .13, .04)], .04, .014), KB)
        rambut(r, [(q(.30, s_ * (.20 + .13 * i), .66 - .03 * i), (.2, s_ * .5, .55), .26, .075, (-.5, s_ * .2, -.1)) for i in range(3)], BLU); Q = [q(.86 + .10 * math.sin(t * 2), s_ * (.26 + .42 * t), .02 + .22 * math.sin(t * 2.4) - .10 * t) for t in np.linspace(0, 1.8, 12)]; r(sdf([cap(a, b_, .034 * (1 - i / 13), .034 * (1 - (i + 1) / 13)) for i, (a, b_) in enumerate(zip(Q, Q[1:]))], .01, .010), BLU)
        rambut(r, [(q(-.12 + .05 * i, s_ * .56, .16 - .17 * i), (-.7, s_ * .55, -.05 - .16 * i), .50 - .04 * i, .13, (-.1, 0, .35)) for i in range(4)], BLU)
    rambut(r, [(q(.10 - .13 * i, .10 * (-1) ** i, .64 - .02 * i * i), (-.45, .1 * (-1) ** i, .8), .46, .14, (-.55, 0, -.10)) for i in range(5)], BLU); rambut(r, [(q(.38, y_, -.52 - .10 * buka), (-.25, y_, -.9), .34, .085, (.3, 0, .1)) for y_ in (-.14, 0, .14)], BLU)
def nagaB(p=0., tb=False, **k):
    r = Rig(-.46); r.L = []; w = lambda o: .09 * wave(p, 1, o); K = [(-3.7, 0, 1.75 + w(0)), (-3.25, 0, 1.0 + w(.1)), (-2.45, 0, .72 + w(.2)), (-1.5, 0, 1.12 + w(.35)), (-.5, 0, 1.04), (.5, 0, .84), (1.30, 0, 1.20), (1.62, 0, 1.92), (1.80, 0, 2.30)]; K = lintas(p, -3.7) if tb else K; J = lambda t: .06 + .54 * min(1, t / .40) ** .75 - .12 * max(0, (t - .75) / .25); P, TG, UP, RD = badan(r, K, J, WB, nu=11, baris=.20, amp=.05); ds = np.linalg.norm(P[1] - P[0]); st = int(.17 / ds)
    for j, i in enumerate(range(int(.05 * len(P)), int(.95 * len(P)), st)): rambut(r, [(P[i] + UP[i] * RD[i] * .90 + n([0, .08 * (-1) ** j, 0]), UP[i] * .75 - TG[i] * .8, .30 + .22 * RD[i], .10 + .06 * RD[i], -TG[i] * .3)], BLU)
    for x_, s_ in ((.36, -1), (.36, 1), (.70, -1), (.70, 1)): i = int(x_ * len(P)); a = P[i] + n([0, s_ * RD[i] * .72, -RD[i] * .45]); b_ = a + n([.16, s_ * .16, -.34]); f = b_ + n([.26, s_ * .02, -.10]); r(sdf([cap(a, b_, .19, .13), cap(b_, f, .12, .13)] + [cap(f, f + n([.17, s_ * .08 * g, -.05]), .07, .045) for g in (-1, 0, 1)], .05, .014), KB); r(sdf([cap(f + n([.17, s_ * .08 * g, -.05]), f + n([.27, s_ * .10 * g, -.10]), .038, .010) for g in (-1, 0, 1)], .008, .010), GIG)
    e = P[0]; rambut(r, [(e, (-.5 + .32 * i, .12 * (i - 2), .9), .62 - .06 * abs(i - 2), .15, (.25 * (i - 2), 0, -.1)) for i in range(5)], BLU); kepalaB(r, P[-1] + n([.12, 0, .40]), .03, **k); return r, kursi(P, UP, RD) if tb else n([-.02, 0, 1.52])
# ---------- C Naga Gunung ----------
KC, PC = sisik_mat('kC', '#a8260e', '#f26a2a', 8), mat('pC', '#e8b45a', '#ffe6a8', scale=3, rough=.42, bump=.05); TDC = mat('tdC', '#d8c49a', '#fff2d4', scale=7, kind='wave', rough=.35, bump=.2); SYP = mat('syC', '#7a1a30', '#d8486a', scale=2.4, rough=.45, bump=.15); WC = ('#6a1006', '#f8662a', '#c8883a', '#ffe6a8')
def kepalaC(r, c, naik=0., buka=.35, lirik=(0, 0), kedip=0.):
    q = bingkai(c, naik, 1.22); r(sdf([ell(q(0, 0, .14), (.54, .50, .48)), ell(q(.50, 0, -.01), (.44, .36, .24)), ell(q(.80, 0, .06), (.20, .27, .18))] + [ell(q(.08, s_ * .36, -.12), (.28, .18, .24)) for s_ in (-1, 1)] + [ell(q(.88, s_ * .14, .18), (.10, .09, .09)) for s_ in (-1, 1)] + [cap(q(.18, s_ * .22, .56), q(.44, s_ * .40, .62), .10, .06) for s_ in (-1, 1)], .09, .014), KC); mulut(r, q, KC, PC, buka, lb=.33, taring=.18, senyum=.12); hidung(r, q, .97, .14, .20, .045)
    for s_ in (-1, 1):
        mata(r, q, 'C', s_, (.40, .29, .38), .22, lirik); H_ = [q(-.16 - .62 * t, s_ * (.28 + .20 * t), .52 + .55 * t - .22 * t * t * 0 + .10 * math.sin(t * 3)) for t in np.linspace(0, 1, 7)]; r(sdf([cap(a, b_, .125 * (1 - i / 7.4), .125 * (1 - (i + 1) / 7.4)) for i, (a, b_) in enumerate(zip(H_, H_[1:]))], .02, .014), TDC)
        a, e1, e2 = q(-.14, s_ * .46, .16), q(-.56, s_ * .90, .42), q(-.52, s_ * .82, .0); r(sdf([cap(a, e1, .10, .03), cap(a, e2, .09, .03), cap(e1 * .5 + a * .5, e2 * .5 + a * .5, .06)], .06, .014), SYP)
def sayap(r, a, s_, buka=.75): # lengan sayap, tiga jari, selaput
    B = lambda x, y, z: a + n([x, s_ * y, z]); ang = buka; e = B(-.30, .55, .95 * ang + .2); w = B(-.05, 1.05, 1.75 * ang + .30); tp = [B(-.95, 2.10, 2.05 * ang + .15), B(-1.55, 1.80, 1.15 * ang + .05), B(-1.65, 1.15, .45 * ang - .05), B(-1.05, .25, -.05)]; r(sdf([cap(a, e, .13, .10), cap(e, w, .10, .08)] + [cap(w, t, .06, .02) for t in tp[:3]], .04, .016), KC); r(sdf([cap(w, w + n([.16, s_ * .04, .22]), .06, .012)], .01, .012), TDC); V, F = [], []
    for (p0, p1) in zip(tp, tp[1:]):
        k = len(V); m = 12
        for i in range(m + 1):
            for j in range(m + 1): u, v_ = i / m, j / m; ed = p0 * (1 - u) + p1 * u; ed = ed + (w - ed) * .24 * math.sin(math.pi * u); V.append(tuple(w * (1 - v_) + ed * v_ + n([0, s_ * .10 * math.sin(math.pi * u) * math.sin(math.pi * v_ * .9), -.06 * math.sin(math.pi * u) * v_])))
        F += [(k + i * (m + 1) + j, k + i * (m + 1) + j + 1, k + (i + 1) * (m + 1) + j + 1, k + (i + 1) * (m + 1) + j) for i in range(m) for j in range(m)]
    k = len(V); m = 10; V += [tuple((a * (1 - v_) + tp[3] * v_) * (1 - u) + ((e if v_ < .0 else w) * (1 - v_) + tp[3] * v_) * u) for u in np.linspace(0, 1, m + 1) for v_ in np.linspace(0, 1, m + 1)]; F += [(k + i * (m + 1) + j, k + i * (m + 1) + j + 1, k + (i + 1) * (m + 1) + j + 1, k + (i + 1) * (m + 1) + j) for i in range(m) for j in range(m)]; me = mesh('slp', V, F); me.shade_smooth(); r(me, SYP)
def nagaC(p=0., tb=False, KK=None, sy=None, **k):
    r = Rig(-.46); r.L = []; w = lambda o: .08 * wave(p, 1, o); K = [(-4.0, 0, 1.55 + w(0)), (-3.5, 0, .95 + w(.1)), (-2.7, 0, .72 + w(.2)), (-1.7, 0, .92 + w(.3)), (-.7, 0, 1.02), (.35, 0, .95), (1.10, 0, 1.35), (1.50, 0, 2.02), (1.72, 0, 2.52)]; K = KK or (lintas(p, -4.0) if tb else K); J = lambda t: .05 + .24 * min(1, t / .35) + .38 * math.exp(-((t - .60) / .17) ** 2); P, TG, UP, RD = badan(r, K, J, WC, nu=12, baris=.19, amp=.05); duri(r, P, UP, TG, RD, TDC, .10, .95, .33, .26, .13)
    for x_, s_ in ((.50, -1), (.50, 1), (.72, -1), (.72, 1)): i = int(x_ * len(P)); a = P[i] + n([0, s_ * RD[i] * .70, -RD[i] * .40]); b_ = a + n([-.12, s_ * .18, -.42]); f = b_ + n([.26, s_ * .02, -.12]); r(sdf([cap(a, b_, .23, .15), cap(b_, f, .13, .13)] + [cap(f, f + n([.17, s_ * .08 * g, -.05]), .07, .045) for g in (-1, 0, 1)], .06, .014), KC); r(sdf([cap(f + n([.17, s_ * .08 * g, -.05]), f + n([.28, s_ * .10 * g, -.11]), .042, .010) for g in (-1, 0, 1)], .008, .010), TDC)
    i = int(.50 * len(P)); [sayap(r, P[i] + UP[i] * RD[i] * .55 + n([0, s_ * RD[i] * .55, 0]), s_, sy if sy is not None else .62 + .48 * wave(p) if tb else .80 + .25 * wave(p)) for s_ in (-1, 1)]; e = P[0]; r(sdf([cap(e, e + n([-.12, 0, .16]), .07, .08), cap(e + n([-.12, 0, .16]), e + n([-.02, 0, .56]), .10, .015), cap(e + n([-.12, 0, .16]), e + n([-.50, 0, .30]), .10, .015)], .07, .014), SYP); kepalaC(r, P[-1] + n([.14, 0, .36]), .03, **k); return r, kursi(P, UP, RD) if tb else n([.12, 0, 1.52])
NAGA = dict(A=nagaA, B=nagaB, C=nagaC)
def duduk(**k): return D(ph=.3, wind=.7, hip=.13, lean=10, bungkuk=3, nod=-4, toleh=-22, L=(74, 62, 8), R=(66, 56, 8), AL=(38, 52), AR=(52, 40), buka=.02, mulut=.05, senyum=.9, alis=.2)
def naik(r, at, sk=1.28): # Bu Sari di punggung naga
    s = sari(duduk()); M = Matrix.Translation(r.m @ Vector(at)) @ Matrix.Scale(sk, 4)
    for o in s.o + s.L: o.matrix_world = M @ o.matrix_world
    r.o += s.o; r.L += s.L
if KJ == 'contoh':
    HALUS[0] = float(os.environ.get('HL', 1)); S.view_settings.exposure = .28; area((-6, -14, 12), (0, 0, 1.5), (1, .82, .62), 2600, 7); area((9, -9, 3), (0, 0, 1.5), (.62, .78, 1), 700, 6); area((4, 12, 8), (0, 0, 2), (1, .72, .45), 2600, 5)
    for g in PL: r, at = NAGA[g](.1); naik(r, at); t = shoot(f'naga/contoh{g}', -4.6, 3.6, -.7, 4.9, PPU, SPP, 7); r.clear(); [bpy.data.objects.remove(l) for l in r.L]; print(g, round(t), flush=True)

BOX_T = (-5.3, 4.2, -1.0, 4.75)
def cahaya(): S.view_settings.exposure = .34; area((-6, -14, 12), (0, 0, 1.5), (1, .84, .66), 2600, 7); area((9, -9, 3), (0, 0, 1.5), (.66, .80, 1), 700, 6); area((4, 12, 8), (0, 0, 2), (1, .72, .45), 2600, 5)
if KJ == 'terbang': # 12 gambar satu gelombang, Bu Sari menunggang
    cahaya()
    for g in PL:
        for i in range(12): p = i / 12; r, at = NAGA[g](p, True, buka=.18 + .10 * wave(p)); naik(r, at); shoot(f'naga/{g}/t{i:02d}', *BOX_T, PPU, SPP, 6); r.clear(); [bpy.data.objects.remove(l) for l in r.L]
        print('terbang', g, flush=True)
BOX_D = (-4.9, 4.1, -.25, 5.0)
def darat(p, hx, hz, tw=0., nf=.05, **k): # berdiri di tanah: kepala di (hx, hz), ekor mengibas
    w = math.sin(6.2832 * p); K = [(-4.1, .5 * w, .55 + .10 * w), (-3.5, .3 * w, .30), (-2.7, .1 * w, .42), (-1.75, 0, .92 + nf * .5 * w), (-.75, 0, 1.12 + nf * w), (.30, 0, 1.10 + nf * w), (.98, 0, 1.38 + nf * w)]; K += [((.98 + hx) / 2 + .16 + tw, 0, (1.38 + hz) / 2 + .05), (hx, 0, hz)]; return nagaC(p, KK=K, sy=k.pop('sy', .30 + .04 * w), **k)
DARAT = dict( # nama: (banyak gambar, fungsi 0..1)
    diam=(8, lambda p: darat(p, 1.62, 2.55 + .05 * wave(p), buka=.12, lirik=(0, -.15))),
    ancang=(5, lambda u: darat(u * .5, 1.62 - .75 * u, 2.55 + .42 * u, tw=.25 * u, buka=.15 + .35 * u, sy=.30 + .55 * u, nf=.05 + .16 * u, lirik=(0, -.2))),
    sembur=(6, lambda p: darat(p, 2.15 + .05 * wave(p, 2), 1.55 + .05 * wave(p, 3), tw=-.10, buka=1.0, sy=.70 + .08 * wave(p, 2), lirik=(0, -.1))),
    nganga=(8, lambda p: darat(p, 1.95, 1.78 + .10 * wave(p, 2), buka=.90 + .10 * wave(p, 2), lirik=(0, .30))),
    telan=(6, lambda p: darat(p, 1.55, 2.75 + .12 * wave(p, 2), buka=.10 + .25 * max(0, wave(p, 2)), lirik=(0, .35), sy=.35 + .10 * wave(p, 2))))
if KJ == 'darat':
    cahaya()
    for a in PL or DARAT:
        m, f = DARAT[a]
        for i in range(m): r, _ = f(i / (m - 1) if a == 'ancang' else i / m); shoot(f'naga/d_{a}{i}', *BOX_D, PPU, SPP, 6); r.clear(); [bpy.data.objects.remove(l) for l in r.L]
        print('darat', a, flush=True)
    if not PL:
        for i in range(12): r, _ = nagaC(i / 12, True, buka=.35); shoot(f'naga/d_terbang{i:02d}', *BOX_T, PPU, SPP, 6); r.clear(); [bpy.data.objects.remove(l) for l in r.L]
        MRH = mat('dgm', '#5a1a10', '#a83a24', scale=3.2, rough=.38, bump=.25, spec=.6); LMK = mat('dgl', '#e8c8a0', '#fff0d8', scale=5, rough=.4, bump=.1); TLG = mat('dgt', '#e0d2b4', '#fffaf0', scale=5, rough=.45, bump=.08); r = Rig(-.35) # daging sapi bertulang
        r(sdf([ell((0, 0, .10), (.62, .34, .46)), ell((-.30, 0, .24), (.36, .30, .34)), ell((.28, .02, -.06), (.38, .30, .30))], .10, .014), MRH); r(sdf([ell((.02, .02, .13), (.66, .24, .49)), ell((-.32, .02, .27), (.39, .22, .37))], .10, .014), LMK); r(sdf([cap((.35, 0, -.10), (1.02, 0, -.42), .10, .09), ell((1.10, 0, -.36), (.14, .12, .12)), ell((1.02, 0, -.54), (.13, .12, .12))], .05, .012), TLG); shoot('naga/daging', -.95, 1.45, -.85, .95, 130, SPP, 5); r.clear()
if KJ == 'raung': # mulut terbuka lebar, memanggil hujan meteor
    cahaya()
    for g in PL:
        for i in range(12): p = i / 12; r, at = NAGA[g](p, True, buka=.92 + .08 * wave(p, 3), lirik=(0, .25)); naik(r, at); shoot(f'naga/{g}r/t{i:02d}', *BOX_T, PPU, SPP, 6); r.clear(); [bpy.data.objects.remove(l) for l in r.L]
if KJ == 'benda':
    cahaya(); AW = mat('awan', '#e8eef6', '#ffffff', scale=1.2, rough=1, bump=.0, spec=0); AW.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .93, .86, 1); AW.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .22
    def awan(sd, w, m): rg = random.Random(sd); return sdf([ell((x := rg.uniform(-w, w), rg.uniform(-.5, .5), .35 * (1 - (x / w) ** 2) * rg.uniform(.2, 1.6)), (rr := rg.uniform(.38, .85) * (1.15 - .6 * abs(x) / w), rr, rr * .82)) for _ in range(m)], .10, .045)
    def sekali(nm, L, box, a=6): r = Rig(0); [r(me, m, M) for me, m, *M_ in L for M in [M_[0] if M_ else None]]; shoot('naga/' + nm, *box, PPU, SPP, a); r.clear(); print(nm, flush=True)
    for i, (w, m) in enumerate(((1.5, 13), (2.6, 24), (4.2, 44))): sekali(f'awan{i}', [(awan(3 + i * 5, w, m), AW)], (-w - 1, w + 1, -1.1, 1.9))
    def cincin(lo, hi): return sdf([ell((.42 * math.cos(a) , 1.5 * math.cos(a) * 0 + 0, 0) if 0 else (.55 * math.cos(a), 0, 1.75 * math.sin(a)), (q := .30 + .07 * math.sin(i * 2.4), q, q)) for i, a in enumerate(np.linspace(lo, hi, 13))], .06, .03) # cincin awan dilihat menyerong
    sekali('cincin_blk', [(cincin(-1.62, 1.62), AW)], (-1.1, 1.1, -2.2, 2.2)); sekali('cincin_dpn', [(cincin(1.52, 4.76), AW)], (-1.1, 1.1, -2.2, 2.2))
    KR = mat('krt', '#8a1810', '#d8382a', scale=3, rough=.7, bump=.05); KN = mat('krn', '#e0a020', '#ffd860', scale=4, rough=.7); HTK = mat('htk', '#140806', rough=.6); PTK = mat('ptk', '#fff4d8', rough=.6)
    BM = BAMBOO
    def layang(): # layang-layang raksasa bermuka galak, menghadap kiri-depan
        L = []; tp = lambda pts, y=.0: mesh('ly', [(x, y, z) for x, z in pts], [tuple(range(len(pts)))]); hl = [(0, 1.5), (.35, .95), (1.75, .62), (1.95, .28), (1.2, .05), (.45, -.25), (.30, -.75), (.75, -1.35), (0, -1.10), (-.75, -1.35), (-.30, -.75), (-.45, -.25), (-1.2, .05), (-1.95, .28), (-1.75, .62), (-.35, .95)]; L.append((tp(hl), KR)); L.append((tp([(x * .80, z * .80 + .03) for x, z in hl], -.02), KN)); L.append((tp([(x * .66, z * .66 + .04) for x, z in hl], -.04), KR))
        bb = lambda a, b_, w=.035: sdf([cap((a[0], -.07, a[1]), (b_[0], -.07, b_[1]), w)], .01, .012); L += [(bb((0, 1.5), (0, -1.15)), BM), (bb((-1.9, .30), (1.9, .30)), BM), (bb((-.7, -1.3), (.7, -1.3), .025), BM)]
        for s_ in (-1, 1): L += [(sdf([ell((s_ * .36, -.12, .42), (.25, .10, .22))], .01, .012), PTK), (sdf([ell((s_ * .33, -.22, .38), (.10, .05, .11))], .01, .010), HTK), (sdf([cap((s_ * .08, -.20, .56), (s_ * .62, -.18, .80), .07, .05)], .01, .012), HTK), (sdf([cap((s_ * .28, -.14, -.12), (s_ * .24, -.18, -.34), .06, .012)], .01, .010), PTK)]
        L.append((sdf([ell((0, -.08, -.10), (.42, .06, .13))], .01, .012), HTK)); return L
    sekali('layang', [(me, m, Matrix.Rotation(-.30, 4, 'Z')) for me, m in layang()], (-2.1, 2.1, -1.6, 1.7))
    DG = mat('dgg', '#6a1a12', '#c04a34', scale=2.5, rough=.45, bump=.15); LMK = mat('lmk', '#f2d8b8', '#fff2dc', rough=.4); TLG = mat('tlg', '#e8dcc0', '#fffaf0', rough=.4)
