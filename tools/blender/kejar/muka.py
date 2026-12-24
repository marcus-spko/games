"""Wajah tuyul yang bisa berakting: kelopak, alis, mulut berongga dengan gigi dan lidah, telinga, air mata, tangan berjari.
Dipakai oleh akting.py. Koordinat kepala: x depan, y kiri, z atas."""
from tokoh import *
def rotx(a): c, s_ = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s_], [0, s_, c]])
def rotv(ax, a): return WJ.rotm(np.array(ax, float), a)
def er(c, r, R=None): return ('r', np.array(c, float), np.array(r, float), np.eye(3) if R is None else R)
def jarak(p, P):
    if p[0] == 'c': ab = p[2] - p[1]; t = np.clip(((P - p[1]) @ ab) / max(1e-9, ab @ ab), 0, 1); return np.linalg.norm(P - p[1] - t[..., None] * ab, axis=-1) - (p[3] + (p[4] - p[3]) * t)
    Q = P - p[1]; Q = Q @ p[3] if p[0] == 'r' else Q; q = np.linalg.norm(Q / p[2], axis=-1); return (q - 1) * p[2].min()
def gab(prims, P, k):
    D = None
    for p in prims:
        d = jarak(p, P); kk = p[4] if p[0] == 'r' and len(p) > 4 else k
        if D is None: D = d
        else: h = np.clip(.5 + .5 * (D - d) / kk, 0, 1); D = D * (1 - h) + d * h - kk * h * (1 - h)
    return D
def padat(prims, potong, k=.03, kp=.006, res=.0055):
    """gabungan halus dikurangi rongga → (jala, titik, jarak ke rongga)"""
    lo, hi = np.full(3, 9.), np.full(3, -9.)
    for p in prims:
        if p[0] == 'c': r = max(p[3], p[4]); lo = np.minimum(lo, np.minimum(p[1], p[2]) - r); hi = np.maximum(hi, np.maximum(p[1], p[2]) + r)
        else: m = p[2].max() if p[0] == 'r' else p[2]; lo = np.minimum(lo, p[1] - m); hi = np.maximum(hi, p[1] + m)
    lo -= .02; hi += .02; ax = [np.arange(lo[i], hi[i], res, dtype=np.float32) for i in range(3)]; D = np.full([len(a) for a in ax], .12, np.float32)
    def kotak(p, m): # hanya hitung di sekitar benda
        a, b = (np.minimum(p[1], p[2]) - max(p[3], p[4]), np.maximum(p[1], p[2]) + max(p[3], p[4])) if p[0] == 'c' else ((p[1] - p[2], p[1] + p[2]) if p[0] == 'e' else (lambda e: (p[1] - e, p[1] + e))(np.sqrt(((p[3] * p[2]) ** 2).sum(1))))
        sl = tuple(slice(max(0, int((a[i] - m - lo[i]) / res)), int((b[i] + m - lo[i]) / res) + 2) for i in range(3)); return sl, np.stack(np.meshgrid(*[ax[i][sl[i]] for i in range(3)], indexing='ij'), -1)
    for p in prims:
        kk = p[4] if p[0] == 'r' and len(p) > 4 else k; sl, G_ = kotak(p, kk * 1.2 + .012)
        if 0 in G_.shape: continue
        d = jarak(p, G_); D0 = D[sl]; h = np.clip(.5 + .5 * (D0 - d) / kk, 0, 1); D[sl] = D0 * (1 - h) + d * h - kk * h * (1 - h)
    if potong:
        Dp = np.full_like(D, .12)
        for p in potong:
            sl, G_ = kotak(p, .015)
            if 0 not in G_.shape: Dp[sl] = np.minimum(Dp[sl], jarak(p, G_))
        h = np.clip(.5 - .5 * (D + Dp) / kp, 0, 1); D = D * (1 - h) - Dp * h + kp * h * (1 - h)
    v, f, _, _ = marching_cubes(D, 0, spacing=(res,) * 3); v = v + lo; return v, f[:, ::-1]
hx = lambda s_: np.array([(int(s_[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)])
class Ras: # warna tiap tokoh
    def __init__(s, kulit, gelap, pipi, mata='#ffe27a', iris='#3a2408'): s.kulit, s.gelap, s.pipi, s.mata, s.iris = map(hx, (kulit, gelap, pipi, mata, iris))
UCIL = Ras('#9cc0b4', '#5d7f86', '#c08f9a'); RAJA = Ras('#6b4a8e', '#33204c', '#8a3f6a', '#ffcf5a', '#5a0f0a')
LIDAH = WJ.polos('lidah', (.55, .07, .08), .3); GG = WJ.polos('gigit', (.86, .82, .68), .22); AIR = bpy.data.materials.new('airmata'); AIR.use_nodes = True; _b = AIR.node_tree.nodes['Principled BSDF']; _b.inputs['Base Color'].default_value = (.75, .9, 1, 1); _b.inputs['Roughness'].default_value = .03; _b.inputs['Transmission Weight'].default_value = .85; _b.inputs['IOR'].default_value = 1.33; _b.inputs['Emission Color'].default_value = (.7, .88, 1, 1); _b.inputs['Emission Strength'].default_value = .12
KULT = WJ.bahan(); KULT.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .40
def rinci(m, pori, kuat, bercak): # pori, kerut halus, dan bercak kulit supaya tidak seperti plastik
    N, L = m.node_tree.nodes, m.node_tree.links; b = N['Principled BSDF']; mr = [n for n in N if n.type == 'MAP_RANGE'][0]; mr.inputs[3].default_value, mr.inputs[4].default_value = bercak; ns = [n for n in N if n.type == 'TEX_NOISE' and n.inputs['Scale'].default_value < 100][0]; ns.inputs['Scale'].default_value = 13; ns.inputs['Detail'].default_value = 9; ns.inputs['Roughness'].default_value = .68; tc = N.new('ShaderNodeTexCoord')
    v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = pori; v.feature = 'SMOOTH_F1'; L.new(tc.outputs['Object'], v.inputs['Vector']); n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = pori * .45; n2.inputs['Detail'].default_value = 7; L.new(tc.outputs['Object'], n2.inputs['Vector']); ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(v.outputs[0], ad.inputs[0]); L.new(n2.outputs[0], ad.inputs[1]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = kuat; bp.inputs['Distance'].default_value = .004; L.new(ad.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    rg = N.new('ShaderNodeMapRange'); rg.inputs[3].default_value = .28; rg.inputs[4].default_value = .62; L.new(n2.outputs[0], rg.inputs[0]); L.new(rg.outputs[0], b.inputs['Roughness']); b.inputs['Subsurface Weight'].default_value = .22
rinci(KULT, 105, .32, (.66, 1.26)); rinci(WJ.KULIT, 230, .16, (.84, 1.12))
BMB = mat('bmbk', '#5f5a2c', '#8f8648', scale=5, rough=.4)
def mata_bola(c, r, arah, ras, pupil, n=40):
    v, f, col = [], [], []; a = np.array(arah, float); a /= np.linalg.norm(a); t = np.cross(a, [0, 0, 1.]); t /= np.linalg.norm(t); b = np.cross(t, a); pr = .13 + .24 * pupil; ring = [0, pr * .6, pr, pr + .03, (pr + .52) / 2, .52, .56, .8, 1.1, 1.5, 2.0]
    for th in ring:
        for i in range(n):
            p = i / n * 6.28318; v.append(c + r * (a * math.cos(th) + (t * math.cos(p) + b * math.sin(p)) * math.sin(th) * (1 if th > pr + .01 else 1))); g = .8 + .35 * abs(math.sin(i * 2.7)); col.append(np.array([.004, .003, .003]) if th <= pr else ras.iris * g * (2.6 if th < .45 else 1.3) if th <= .52 else ras.iris * .4 if th <= .56 else ras.mata * (1 - .22 * max(0, th - .8)))
    for j in range(len(ring) - 1): f += [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for i in range(n)]
    return WJ.jala(v, f, np.array(col))
BOLAT = WJ.warna_mat('bolat', .12, .6, 1.); BOLAT.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .25; BOLAT.node_tree.links.new(BOLAT.node_tree.nodes['Color Attribute'].outputs[0] if 'Color Attribute' in BOLAT.node_tree.nodes else [n for n in BOLAT.node_tree.nodes if n.type == 'VERTEX_COLOR'][0].outputs[0], BOLAT.node_tree.nodes['Principled BSDF'].inputs['Emission Color'])
def kepala_tuyul(E, ras, res=.0052):
    g = lambda k, d=0.: E.get(k, d); bk, lb, sn = max(0, g('buka')), g('lebar', 1.), g('senyum'); al, at = g('alis'), g('alisz'); mt = max(0, g('mata', 1.)); out = []; sip = g('sipit')
    P = [er((0, 0, .045), (.186, .180, .172)), er((.03, 0, -.02), (.165, .165, .14)), er((.07, 0, -.098 - .030 * bk), (.110, .108 + .012 * lb, .072))]
    P += [er((.088, sg * .083, -.050 + .020 * max(0, sn) + .012 * sip), (.080, .070, .060 + .012 * max(0, sn))) for sg in (-1, 1)] + [er((.140, 0, -.150 - .045 * bk), (.045, .050, .036)), er((.186, 0, -.012), (.034, .030, .026)), er((.170, .026, -.020), (.022, .018, .017)), er((.170, -.026, -.020), (.022, .018, .017))]
    EY = {}; C = []
    for sg in (-1, 1):
        k = g('mataL' if sg > 0 else 'mataR', 1.); op = mt * k * (1 - .45 * sip); c = np.array([.118, sg * .076, .030]); r = .055; EY[sg] = (c, r, op); P.append(er(c, (.064, .064, .062)))
        # tepi kelopak miring mengikuti alis: al<0 marah (dalam turun), al>0 sedih (dalam naik)
        ti = (al * .42) * (1 if sg > 0 else -1) * -1; naikb = .016 * sip + .010 * max(0, sn); C.append(er(c + [.045, sg * .002, .002 + naikb * .5 - .004 * max(0, -al)], (.075, .054, max(.0022, .046 * op - naikb * .35)), rotx(ti)))
        zb = c[2] + .062 + .022 * at + (.018 if al > 0 else .0) * al * .4; pd = np.array([.158, sg * .034, zb + .030 * al - .012 * max(0, -al)]); pl = np.array([.108, sg * .128, zb - .014 - .022 * al]); P.append(('c', pd - [.014, 0, .004], pl - [.012, 0, .004], .017, .012))
    # mulut: lengkung dari ellipsoid berjajar
    zm = -.086 - .012 * bk; Wm = .062 * lb; M_ = []
    for t in np.linspace(-1, 1, 11): z = zm + sn * .034 * t * t - .006 * sn; hh = max(.0026, (.050 * bk) * (1 - t * t) ** .6 + .0038 * (1 - .5 * t * t)); M_.append(er((.150 - .28 * (t * Wm) ** 2 / .06, t * Wm, z - hh * .55 * (bk > .03)), (.075, Wm * .15 + .004, hh)))
    xs_ = np.arange(.26, .02, -.002)
    def X_(y, z): q = gab(P, np.stack([xs_, np.full(len(xs_), y), np.full(len(xs_), z)], 1), .03) < 0; return xs_[q.argmax()] if q.any() else .1
    if bk > .03 or 1: # bibir
        for s_ in (1, -1):
            pts = []
            for t in np.linspace(-1.06, 1.06, 9): z = zm + sn * .034 * t * t - .006 * sn; hh = max(.0026, (.050 * bk) * max(0, 1 - t * t) ** .6 + .0022); zz = z - hh * .55 * (bk > .03) + s_ * (hh + .004); y = t * Wm; pts.append(np.array([X_(y, zz) - .004, y, zz]))
            P += [('c', a, b, .0085, .0085) for a, b in zip(pts, pts[1:])]
    if g('kerut') > .05: P += [('c', np.array([.183, sg * .012, .030]), np.array([.150, sg * .030, .052]), .007 * g('kerut'), .004) for sg in (-1, 1)]
    te = g('telinga')
    for sg in (-1, 1): # telinga lancip, bisa terkulai atau tegak
        a0 = np.array([-.01, sg * .165, .02]); L = [a0 + np.array([-.055 * t, sg * .215 * t * (1 - .12 * abs(te)), .20 * te * t + .04 * math.sin(t * 3.14)]) for t in np.linspace(0, 1, 7)]
        for i, q in enumerate(L[:-1]): d = L[i + 1] - q; d = d / np.linalg.norm(d); up = np.array([0, 0, 1.]) - d * d[2]; up /= np.linalg.norm(up); fr = np.cross(d, up); P.append(('r', q + d * .018, np.array([.034, (.054 - .0075 * i) * (1.1 if i else 1), .0165 - .0018 * i]), np.stack([d, up, fr], 1), .022))
    P.append(('c', np.array([-.03, 0, -.12]), np.array([-.045, 0, -.24]), .062, .058)); v, f = padat(P, C + M_, .030, .005, res)
    # warna kulit
    nrm = lambda c, r: np.exp(-(np.linalg.norm((v - np.array(c)) / np.array(r), axis=1)) ** 2); col = np.tile(ras.kulit, (len(v), 1)); mixw = lambda w, c: col * (1 - w[:, None]) + w[:, None] * c
    for sg in (-1, 1):
        c = EY[sg][0]; col = mixw(.60 * nrm(c, (.09, .078, .070)), ras.gelap); col = mixw(.55 * nrm((.11, sg * .115, -.045), (.06, .045, .034)), ras.pipi); te_ = np.clip((np.abs(v[:, 1]) - .20) / .1, 0, 1) * (np.sign(v[:, 1]) == sg); col = mixw(.55 * te_, ras.pipi)
    col = mixw(.5 * nrm((.205, 0, -.012), (.03, .034, .026)), ras.pipi); dm = np.min([jarak(p, v) for p in M_], axis=0); xs = .185 - .9 * v[:, 1] ** 2 / .06 * .28; dalam = (np.abs(dm) < .007) & (v[:, 0] < .152 - .28 * v[:, 1] ** 2 / .06) & (v[:, 0] > .0); col[dalam] = np.array([.10, .010, .014]); grs = np.clip(1.3 - np.abs(dm) / .0035, 0, 1) * (v[:, 0] > .09); col = mixw(.85 * grs * (1 if bk < .05 else .4), np.array([.05, .012, .02])); bib = np.clip(1 - np.abs(dm - .004) / .010, 0, 1) * (~dalam) * (v[:, 0] > .09); col = mixw(.55 * bib, ras.gelap * .5 + np.array([.12, .02, .03]))
    de = np.min([jarak(p, v) for p in C], axis=0); tl = np.clip(1 - np.abs(de) / .004, 0, 1) * (v[:, 0] > .08); col = mixw(.65 * tl, ras.gelap * .45); ker = g('merah'); col = mixw(ker * .5 * nrm((.12, 0, -.03), (.12, .14, .07)), np.array([.5, .10, .10]))
    out.append((WJ.jala(v, f.tolist(), col), KULT))
    dep = np.array([1., 0, 0]); gx, gz = g('lx'), g('lz')
    for sg in (-1, 1): c, r, op = EY[sg]; out.append((mata_bola(c, .0545, (1, gx + sg * .16 + g('juling') * -sg, gz), ras, g('pupil', .5)), BOLAT))
    for sg in (-1, 1): # garis mata terpejam: melengkung ke atas saat tertawa, ke bawah saat tidur
        c, r, op = EY[sg]
        if op < .22: lk = .016 if sn > .1 else -.012; q = [(sg * (.076 + .046 * t), c[2] + .004 + lk * (1 - t * t) - lk * .4) for t in np.linspace(-1, 1, 9)]; q = [np.array([X_(y, z) + .001, y, z]) for y, z in q]; vv, ff = padat([('c', a, b, .0058, .0058) for a, b in zip(q, q[1:])], [], .003, .005, .0032); out.append((WJ.jala(vv, ff.tolist()), HAIR))
    # alis tebal
    for sg in (-1, 1):
        c = EY[sg][0]; zb = c[2] + .066 + .024 * at + .008 * max(0, al); pts = []
        for t in np.linspace(0, 1, 7): y = sg * (.026 + .112 * t); z = zb + al * (.034 - .062 * t) + .016 * math.sin(t * 3.0) - .010 * max(0, -al); pts.append(np.array([X_(y, z) + .003, y, z]))
        rr = [.0125, .0145, .0145, .013, .011, .008, .003]; vv, ff = padat([('c', a, b, rr[i], rr[i + 1]) for i, (a, b) in enumerate(zip(pts, pts[1:]))], [], .006, .005, .004); out.append((WJ.jala(vv, ff.tolist()), HAIR))
    if bk > .05: # gigi & lidah
        hh = .050 * bk; zt = zm - .006 * sn + hh * .45; tg = []
        for y, h_ in ((-.026, .020), (-.009, .013), (.009, .013), (.026, .020)): tg.append(er((.148 - .2 * abs(y), y * min(1.2, lb), zt - h_ * .3), (.0085, .0082, h_ * (.7 if abs(y) > .02 else .62))))
        vv, ff = padat(tg, [], .0015, .005, .003); out.append((WJ.jala(vv, ff.tolist()), GG)); li = g('lidah'); L = [er((.100, 0, zm - hh * 1.35 + .004), (.050, .034, .016))]
        if li > .05: L += [er((.135 + .062 * li * t, 0, zm - hh * 1.15 - .060 * li * t * t), (.026, .036 - .006 * t, .015)) for t in np.linspace(0, 1, 9)]
        vv, ff = padat(L, [], .02, .005, .004); out.append((WJ.jala(vv, ff.tolist()), LIDAH))
    tt = g('taring', 0)
    if tt: vv, ff = padat([('c', np.array([.158, sg * .044, zm - .020]), np.array([.186, sg * .050, zm + .042 * tt]), .0125, .0025) for sg in (-1, 1)], [], .002, .005, .0035); out.append((WJ.jala(vv, ff.tolist()), GG))
    am = g('airmata')
    if am > .02: # genangan di kelopak dan butir yang meluncur
        A_ = []
        for sg in (-1, 1): c, r, op = EY[sg]; A_ += [er((.170, sg * .076 + dy, c[2] - .040 * op - .003), (.007, .016, .0055)) for dy in (-.012, .012)]; tq = (am * 1.0 + (.35 if sg > 0 else 0)) % 1; z = c[2] - .045 - .11 * tq; y = sg * (.088 + .012 * tq); A_.append(('c', np.array([X_(y, z) + .003, y, z]), np.array([X_(y, z + .020) + .001, y, z + .022]), .0085, .003))
        vv, ff = padat(A_, [], .004, .005, .003); out.append((WJ.jala(vv, ff.tolist()), AIR))
    R_ = g('kuncir'); S_ = [[np.array([-.015 + .010 * math.sin(q * 2.1) + (.09 * R_ - .03) * t * t, .010 * math.cos(q * 2.1) + .02 * R_ * t, .205 + .150 * t]) for t in np.linspace(0, 1, 8)] for q in range(9)]; out.append((WJ.helai(S_, .0050, WJ.RAMBUT), WJ.RAMBUT)); return out
def tangan_tuyul(w, arah, atas, sisi, lipat): # telapak + 3 jari + jempol
    a = arah / np.linalg.norm(arah); u = atas - a * (atas @ a); u /= np.linalg.norm(u); n = np.cross(a, u); P = [er(w + a * .020, (.030, .028, .019), np.stack([a, u, n], 1))]
    for i, k in enumerate((-1, 0, 1)):
        b = w + a * .036 + u * k * .018; c1 = lipat * 1.2; d1 = a * math.cos(c1) + n * sisi * math.sin(c1); d2_ = a * math.cos(c1 * 2.1) + n * sisi * math.sin(c1 * 2.1); m = b + d1 * .030; P += [('c', b, m, .0118, .0112), ('c', m, m + d2_ * .024, .0112, .0095)]
    b = w + a * .012 + u * .026; m = b + (u * .8 + a * .5 + n * sisi * lipat * .6) * .022; P += [('c', b, m, .0122, .011), ('c', m, m + (a * .8 + n * sisi * lipat) * .022, .011, .0092)]; return P
def tuyul_akting(E, ras=UCIL, yaw=-1.12, karung=True, hias=None, jeruji=False):
    """badan + kepala; tangan dituju lewat titik (tk = kiri, tn = kanan) dalam koordinat badan"""
    g = lambda k, d=0.: E.get(k, d); r = Rig(yaw); Y = np.array([0, 1., 0]); ln = g('condong', .02); H = np.array([0, 0, .25 + g('naik')]); u = np.array([math.sin(ln), 0, math.cos(ln)]); f = np.array([math.cos(ln), 0, -math.sin(ln)]); nf = g('napas'); T_ = H + u * .19; Rk = rotv(u, g('toleh')) @ rotv(Y, g('angguk')) @ rotv(f, g('miring')) @ np.stack([f, Y, u], 1); hd = T_ + u * (.262 + g('ciut') * -.03) + f * .045; MK = Matrix([[*map(float, Rk[i]), float(hd[i])] for i in range(3)] + [[0, 0, 0, 1]])
    for me, m in kepala_tuyul(E, ras, .0052 * (HALUS[0] / .55)): r(me, m, MK)
    if hias: hias(r, hd + Rk[:, 2] * .035, Rk[:, 0], Rk[:, 2], Rk[:, 1], 0)
    up = g('bahu') * .03; P = [er(T_ - u * .10, (.095, .100, .115 + .006 * nf)), er(H + f * .03 + u * .02, (.100, .104, .095)), er(T_ - u * .02 + f * .008, (.080 + .008 * nf, .105, .060)), ('c', T_, T_ + u * .10 + f * .02, .052, .050)]
    for sg, nm in ((1, 'tk'), (-1, 'tn')):
        s0 = T_ + Y * sg * .098 + u * (.012 + up); q = np.array(g(nm, (.10, .13, -.10)) if isinstance(E.get(nm), tuple) else (.10, sg * .13, -.10), float); w = T_ + f * q[0] + Y * q[1] + u * q[2]; d = w - s0; Lg = np.linalg.norm(d); L1 = .118; mx = L1 * 2 * .985
        if Lg > mx: w = s0 + d / Lg * mx; d = w - s0; Lg = mx
        md = (s0 + w) / 2; hq = math.sqrt(max(0, L1 ** 2 - (Lg / 2) ** 2)); bn = Y * sg * .8 - u * .7 - f * .2; bn = bn - d * (bn @ d) / (Lg ** 2); bn /= np.linalg.norm(bn); e = md + bn * hq; P += [('c', s0, e, .036, .030), ('c', e, w, .029, .0235)]; lp = g('lipatK' if sg > 0 else 'lipatN', .35); P += tangan_tuyul(w, w - e, u * .6 + f * .2 if not jeruji else u, sg, lp)
    v, ff = padat(P, [], .022, .005, .0068); col = np.tile(ras.kulit, (len(v), 1)); pr = np.exp(-(np.linalg.norm((v - (H + f * .10 + u * .05)) / np.array([.06, .08, .09]), axis=1)) ** 2); col = col * (1 - .35 * pr[:, None]) + .35 * pr[:, None] * np.minimum(1, ras.kulit * 1.5); r(WJ.jala(v, ff.tolist(), col), KULT)
    r(sdf([cap(H - u * .05, H + u * .03, .112, .106)], .02, .01), TCL)
    if karung: sk = T_ - f * .20 + u * (.0 + .012 * nf); r(sdf([ell(sk, (.17, .17, .19)), ell(sk - u * .07 - f * .02, (.18, .18, .14)), cap(sk + u * .17, sk + u * .25 + f * .04, .035, .06)], .05, .012), GONI); r(sdf([cap(sk + u * .165 - Y * .045, sk + u * .165 + Y * .045, .043)], .02, .01), RED)
    if jeruji:
        for i, yb in enumerate((-.57, -.215, .215, .57)): b0 = np.array([.255, yb, -.2]); r(sdf([cap(b0, b0 + np.array([0, 0, 1.6]), .0225)] + [cap(b0 + np.array([0, 0, z]), b0 + np.array([0, 0, z + .012]), .0265) for z in (.28 + .07 * (i % 3), .66 + .05 * (i % 2), 1.04)], .008, .008), BMB)
    # lampu isi supaya ekspresi terbaca + kilau mata
    lp = r.m @ Vector(hd); r.L = [light('POINT', lp + Vector((.62, -1.0, .28)), g('lampu') or (1, .82, .62), 6.4, .16), light('POINT', lp + Vector((-.80, -.35, .30)), (.42, .72, 1), 3.0, .12), light('POINT', lp + Vector((-.45, .62, .42)), (.62, .9, 1), 15., .10), light('POINT', lp + Vector((.75, .50, .05)), (1, .55, .22), 9., .10)]; return r
