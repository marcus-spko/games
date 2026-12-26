"""Sudut pasar Port Saffron. python3 kota.py <a|b> [lihat|panggang|langit]"""
import sys; GY = sys.argv[1] if len(sys.argv) > 1 else 'a'
from alat import *
import bmesh
WK = os.environ.get('WAKTU', '') # pagi | sore: hanya cahaya yang dihitung ulang, warna dan bentuk memakai hasil malam
r = random.Random(8); a = GY == 'a'; U = r.uniform; LAMPU = []; DEKAT, JAUH = [], []; KEL = [DEKAT]
# ---------- bahan ----------
def kayu(nama, c1, c2, c3, kasar=.75, skl=1., arah='X', lumut=0):
    b = B(nama, kasar, 0, .4); i = b.n('ObjectInfo').outputs['Random']; sc = {'X': (.35, 5, 5), 'Y': (5, .35, 5), 'Z': (5, 5, .35)}[arah]; v = b.koor(tuple(x * skl for x in sc)); ad = b.n('VectorMath'); b.L.new(v, ad.inputs[0]); cb = b.n('CombineXYZ'); b.L.new(b.hit('MULTIPLY', i, 37.), cb.inputs[0]); b.L.new(b.hit('MULTIPLY', i, 11.), cb.inputs[1]); b.L.new(cb.outputs[0], ad.inputs[1]); v = ad.outputs[0]
    s = b.bising(3.2, 7, .62, v, .9); h = b.bising(16, 3, .5, v); b.warna(b.camp(lin(c1), lin(c2), b.peta(s, .33, .64))); b.lapis(lin(c3), b.peta(h, .58, .72, 0, .55 if a else .7)); b.lapis(b.camp(lin(c3), (0, 0, 0, 1), .25), b.peta(i, 0, 1, 0, .62)); b.lapis((.015, .010, .018, 1) if a else (.004, .004, .005, 1), b.peta(b.celah(.10), .15, .85, .80, 0))
    if lumut: b.lapis(lin('#6f8a4a' if a else '#1f2a1c'), b.peta(b.hit('MULTIPLY', b.bising(2.1, 5), b.peta(b.tinggi(), .1, -.7, .6, 1.5)), .42, .60, 0, .8))
    return b.relief(s, .35 if a else .7, .012).relief(h, .25 if a else .6, .005)
if a: P1, P2, P3 = ('#b06c3e', '#d9985a', '#7a4326'), ('#8c4f32', '#b6714a', '#5c3020'), ('#6b3f35', '#8f5a48', '#442622')
else: P1, P2, P3 = ('#3f342b', '#6a5b4b', '#1c1613'), ('#2c231d', '#4a3d32', '#130f0d'), ('#1f1a18', '#383029', '#0d0b0a')
LT = kayu('lt', *P1, arah='Y', kasar=.7 if a else .5); KY = kayu('ky', *P2, arah='Z', lumut=1); KX = kayu('kx', *P2, arah='X'); KG = kayu('kg', *P3, arah='X'); PT = kayu('pt', *(('#c98a4e', '#e8b676', '#8a5530') if a else ('#4c3d2e', '#75624c', '#221a14')), arah='X')
def polos(nama, c, k=.7, e=0, metal=0): b = B(nama, k, metal).warna(lin(c)); e and b.nyala(lin(c), e); b.lapis((.02, .01, .02, 1), b.peta(b.celah(.06), .2, .85, .7, 0)); return b
def kain(nama, c, g, det=60): b = B(nama, .9, 0, .2); f = b.bising(4, 4, .55, b.koor((1, 1, .5)), .4); w = b.ombak(det, .3, 'X'); b.warna(b.camp(lin(g), lin(c), b.peta(f, .28, .62))); b.lapis(lin(g), b.peta(w, 0, .3, .22, 0)); not a and b.lapis(lin('#17130f'), b.peta(b.bising(1.7, 6), .5, .68, 0, .6)); b.lapis((.02, .01, .02, 1), b.peta(b.celah(.10), .2, .85, .6, 0)); return b.relief(f, .3, .02)
MRH, PTH = (kain('mrh', '#ef5a42', '#c23a34'), kain('pth', '#fff0d2', '#e6c79a')) if a else (kain('mrh', '#5e1f1b', '#381210'), kain('pth', '#8a7d68', '#574c3d')); TLK = kain('tlk', *(('#3fb0a4', '#26807f') if a else ('#24403f', '#142726'))); KNG = kain('kng', *(('#ffc247', '#dc8a2a') if a else ('#7a5a26', '#4a3414'))); GON = kain('gon', *(('#d9b47c', '#a87f4c') if a else ('#6a5a42', '#3e3324')), 90)
TAL = kain('tal', *(('#e0bd84', '#a98050') if a else ('#6b5a40', '#38301f')), 160); GRB = polos('grb', '#c66a42' if a else '#4a2c20', .55); GRB.relief(GRB.ombak(9, 1.2, 'Z'), .2, .01); BSI = polos('bsi', '#55525e' if a else '#17171a', .45, metal=.6)
GTG = B('gtg', .75, 0, .4); w_ = GTG.n('ObjectInfo').outputs['Random']; f_ = GTG.bising(3, 6); GTG.warna(GTG.camp(lin('#a8483a' if a else '#2a1c1a'), lin('#d9714c' if a else '#4a3430'), GTG.peta(f_, .3, .66))); GTG.lapis(lin('#6f4f70' if a else '#131518'), GTG.peta(GTG.bising(.9, 3), .45, .62, 0, .5)); GTG.lapis((.02, .01, .02, 1), GTG.peta(GTG.celah(.12), .15, .85, .75, 0)); GTG.relief(f_, .4, .02)
LMP = B('lmp', .6).warna(lin('#ffb55a')); LMP.nyala(lin('#ff9a3c' if a else '#ff8428'), 2.2 if a else 4); JDL = B('jdl', .6).warna(lin('#ffcf7a')); JDL.nyala(lin('#ffa94e' if a else '#ff8a30'), 1.5 if a else 2.6)
BH = [polos('bh%d' % i, c, .38) for i, c in enumerate(('#ff8a2a', '#ffd23f', '#e33f36', '#8ccf4a', '#c65a9c') if a else ('#7a3c14', '#8a6a1e', '#5a1614', '#3a4a1c', '#4a2038'))]
DND = [kayu('dn%d' % i, *c, arah='X') for i, c in enumerate((('#d98e5c', '#f0b27c', '#a45f3c'), ('#5fa39a', '#86c4b4', '#3c7674'), ('#d9b25c', '#f2d488', '#a8803a'), ('#c26a58', '#e08c74', '#8a4238')) if a else (('#3a2e26', '#54463a', '#1a1411'), ('#26302e', '#3a4642', '#111716'), ('#3d3526', '#5a4e38', '#1a160f'), ('#38241f', '#523832', '#180f0d')))]
# ---------- bentuk ----------
def taruh(me, m, p=(0, 0, 0), ry=0, rx=0, rz=0, s=1, halus=False, tumpul=0, seg=2):
    me.materials.clear(); me.materials.append(m.m); o = bpy.data.objects.new('b', me); S.collection.objects.link(o)
    M = Matrix.Translation(ke(p).tolist()) @ Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))).to_4x4() @ (Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Scale(s, 4)); o.matrix_world = M
    if tumpul: q = o.modifiers.new('t', 'BEVEL'); q.width = tumpul; q.segments = seg; q.limit_method = 'ANGLE'
    if halus or tumpul: me.shade_smooth(); 
    if tumpul: n = o.modifiers.new('n', 'WEIGHTED_NORMAL'); n.keep_sharp = False
    KEL[0].append(o); return o
def balok(p, u, m, tumpul=.012, goyang=0, ry=0, rx=0, rz=0): # pusat, ukuran penuh; tepi sedikit tak rata
    x, y, z = [q / 2 for q in u]; V = [(sx * x, sy * y, sz * z) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]; V = [tuple(c + U(-goyang, goyang) for c in v) for v in V]; me = bpy.data.meshes.new('k'); me.from_pydata(V, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); return taruh(me, m, p, ry, rx, rz, tumpul=min(tumpul, min(u) * .3))
def putar(prof, m, p=(0, 0, 0), n=18, s=1, goyang=0, ry=0, rx=0, rz=0): # benda bubut dari profil (r, y)
    V, F = [], []
    for (q, y) in prof: V += [(q * math.cos(i / n * 6.28318) * (1 + U(-goyang, goyang)), y, q * math.sin(i / n * 6.28318) * (1 + U(-goyang, goyang))) for i in range(n)]
    for j in range(len(prof) - 1): F += [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for i in range(n)]
    F += [tuple(range(n)), tuple(range((len(prof) - 1) * n, len(prof) * n))[::-1]]; me = bpy.data.meshes.new('p'); me.from_pydata(V, [], F); o = taruh(me, m, p, ry, rx, rz, s, halus=True); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .75; return o
def batang(p, q, r1, m, r2=None, n=10): p, q = np.array(p, float), np.array(q, float); d = q - p; L = np.linalg.norm(d); d /= L; ry = math.atan2(d[0], d[2]); rx = math.acos(np.clip(d[1], -1, 1)); return putar([(r1, 0), (r2 or r1, L)], m, p, n, ry=ry, rx=rx, goyang=.03)
def pipa(P, r_, m, n=7, res=3):
    c = bpy.data.curves.new('k', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r_; c.bevel_resolution = 1; s = c.splines.new('NURBS'); s.points.add(len(P) - 1); s.use_endpoint_u = True; s.order_u = 3; s.resolution_u = res
    for i, q in enumerate(P): s.points[i].co = (*q, 1)
    o = bpy.data.objects.new('k', c); me = bpy.data.meshes.new_from_object(o); bpy.data.objects.remove(o); return taruh(me, m, halus=True)
def lembar(f, nu, nv, m, tebal=.006): # kain/permukaan dari rumus (u, v)
    V = [f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)]; F = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]; me = bpy.data.meshes.new('l'); me.from_pydata(V, [], F); o = taruh(me, m, halus=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = tebal; q.offset = 0; return o
def bola(p, r_, m, s=(1, 1, 1), n=2): bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=r_); [setattr(v, 'co', Vector((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))) for v in bm.verts]; me = bpy.data.meshes.new('o'); bm.to_mesh(me); bm.free(); return taruh(me, m, p, U(0, 6), halus=True)
def lampion(x, y, z, k=1.0, tali=.25): # lampion anyaman bulat: badan menyala dengan rusuk bambu
    q = .15 * k; pr = [(q * math.sin(t), -q * 1.05 * math.cos(t)) for t in np.linspace(.35, 2.79, 9)]; putar(pr, LMP, (x, y, z), 16)
    for i in range(8): t = i * .7854; pipa([(x + math.cos(t) * q * 1.03 * math.sin(e), y - q * 1.08 * math.cos(e), z + math.sin(t) * q * 1.03 * math.sin(e)) for e in np.linspace(.35, 2.79, 6)], .0045 * k, KG)
    for s in (-1, 1): putar([(q * .40, 0), (q * .44, .02), (q * .40, .04)], KG, (x, y + s * q * .98 - .02, z), 14)
    pipa([(x, y - q * 1.1, z), (x + .005, y - q * 1.5, z), (x, y - q * 1.9, z)], .010 * k, MRH); tali and batang((x, y + q, z), (x, y + q + tali, z), .006, TAL, n=5); LAMPU.append((x, y, z, k))
def tiang(x, z, h=.45, r_=.105, tali=True, bawah=-1.6):
    putar([(r_ * 1.05, 0), (r_ * 1.02, .4), (r_, (h - bawah) * .7), (r_ * .97, h - bawah - .02), (r_ * .85, h - bawah)], KY, (x, bawah, z), 12, goyang=.035)
    if tali:
        for i in range(4): t0 = U(0, 6); pipa([(x + math.cos(t0 + t) * (r_ + .014), h - .20 + i * .030 + .006 * math.sin(t * 2), z + math.sin(t0 + t) * (r_ + .014)) for t in np.linspace(0, 6.4, 12)], .016, TAL)
def peti(x, y, z, s, ry=0):
    c, q = math.cos(ry), math.sin(ry); L = lambda dx, dy, dz: (x + dx * c + dz * q, y + dy, z - dx * q + dz * c); balok(L(0, s / 2, 0), (s * .93, s * .93, s * .93), PT, .004, ry=ry)
    for sd in (0, 1, 2, 3):
        t = sd * 1.5708; f = lambda u, v: L(*(A(u * math.cos(t) + s * .48 * math.sin(t), v, -u * math.sin(t) + s * .48 * math.cos(t))))
        for v in (.09, .91): balok(f(0, v * s), (s * 1.0, s * .17, s * .07), KX, .008, .003, ry=ry + t)
        for u in (-.42, .42): balok(f(u * s, s / 2), (s * .15, s * .70, s * .06), KX, .008, .003, ry=ry + t)
        balok(f(0, s / 2), (s * .92, s * .11, s * .045), KX, .006, .002, ry=ry + t, rz=.72)
    for i in range(3): balok(L((i - 1) * s * .31, s * .965, 0), (s * .295, s * .06, s * .98), PT, .006, .003, ry=ry)
def tong(x, y, z, s=1): n = 14; putar([(.225 * s, 0), (.268 * s, .14 * s), (.285 * s, .30 * s), (.268 * s, .46 * s), (.225 * s, .60 * s), (.205 * s, .60 * s), (.205 * s, .565 * s), (.01, .565 * s)], PT, (x, y, z), 16); [putar([(q * s, 0), (q * s + .012, .008), (q * s + .012, .042), (q * s, .05)], BSI, (x, y + h * s, z), 20) for q, h in ((.250, .06), (.283, .22), (.283, .335), (.250, .485))]
def keranjang(x, y, z, r_, buah, k=16, br=.055):
    putar([(r_ * .72, 0), (r_ * .95, .07), (r_, .15), (r_ * 1.05, .16), (r_ * .97, .15), (r_ * .85, .08)], GON, (x, y, z), 18); [pipa([(x + math.cos(t) * r_ * (1.0 + .02 * math.sin(t * 14 + i)), y + .035 + i * .035, z + math.sin(t) * r_ * (.86 + .05 * i)) for t in np.linspace(0, 6.3, 26)], .010, TAL) for i in range(4)]
    for i in range(k): t = i * 2.4; q = r_ * .80 * math.sqrt((i + .5) / k); bola((x + math.cos(t) * q, y + .150 + (1 - (q / r_) ** 2) * r_ * .42 + U(-.008, .008), z + math.sin(t) * q), br * U(.88, 1.1), buah, (1, U(.86, 1), 1))
def karung(x, y, z, s=1, ry=0): f = lambda p: G(.12, ell((0, .17, 0), (.225, .18, .185)), ell((.01, .34, 0), (.205, .15, .165)), cap((-.10, .47, 0), (.11, .49, .0), .050, .045))(p) + .006 * np.sin(p[:, 0] * 48 + 4 * p[:, 1] * 6); v, t = permukaan(f, .022); me = bpy.data.meshes.new('kr'); me.from_pydata(v.tolist(), [], t.tolist()); taruh(me, GON, (x, y, z), ry, s=s, halus=True); None
def tempayan(x, y, z, s=1): putar([(.13 * s, 0), (.235 * s, .13 * s), (.27 * s, .27 * s), (.22 * s, .41 * s), (.145 * s, .48 * s), (.165 * s, .53 * s), (.140 * s, .53 * s), (.12 * s, .47 * s), (.01, .45 * s)], GRB, (x, y, z), 22)
# ---------- dermaga: bilah satu per satu ----------
def dermaga(x0, x1, z0, z1, lb=.36):
    n = round((x1 - x0) / lb); w = (x1 - x0) / n
    for i in range(n):
        x = x0 + w * (i + .5); pt = [z0 + U(-.10, .06), z1 + U(-.06, .10)]; tg = z0 + (z1 - z0) * U(.3, .7); seg = [(pt[0], tg - .006), (tg + .006, pt[1])] if z1 - z0 > 3 and r.random() < .7 else [tuple(pt)]
        for p, q in seg:
            balok((x, -.045 + U(-.006, .006), (p + q) / 2), (w - .022, .085, q - p), LT, .011, .004, rx=U(-.002, .002), rz=U(-.012, .012))
            for zz in (p + .10, q - .10): [putar([(.013, 0), (.011, .006), (.001, .008)], BSI, (x + s * w * .25, -.004, zz), 7) for s in (-1, 1)]
    for z in np.arange(z0 + .25, z1, .95): balok(((x0 + x1) / 2, -.17, z), (x1 - x0 + .1, .15, .16), KX, .012)
dermaga(-7.4, 5.6, -3.4, 3.5); dermaga(5.6, 9.6, -1.05, 1.05); dermaga(-11, -7.4, -1.05, 1.05)
for x in (-7.3, -4.7, -2.1, .5, 3.0, 5.5): tiang(x, 3.62, .42 if x != .5 else .50)
for x in (-7.3, -4.4, -1.4, 1.6, 5.5): tiang(x, -3.52, .40)
for x in (6.4, 8.2, -8.6): [tiang(x, s * 1.18, .78, .085) for s in (-1, 1)]
for z in (-1.18, 1.18): pipa([(5.6, .60, z), (6.4, .66, z), (7.3, .50, z), (8.2, .66, z), (9.4, .52, z)], .022, TAL)
for x0, x1 in ((-7.3, -4.7), (3.0, 5.5)): pipa([(x0, .30, 3.62), ((x0 + x1) / 2, .02, 3.70), (x1, .30, 3.62)], .024, TAL)
# ---------- lapak ----------
def lapak(x, z, m1, m2, buah, lb=2.5):
    h = lb / 2
    for dx in (-h + .12, h - .12): batang((x + dx, 0, z + .42), (x + dx, 1.90, z + .42), .042, KY); batang((x + dx, 0, z - .52), (x + dx, 2.42, z - .52), .042, KY); batang((x + dx, 1.86, z + .46), (x + dx, 2.36, z - .56), .034, KX)
    batang((x - h, 1.86, z + .44), (x + h, 1.86, z + .44), .034, KX); batang((x - h, 2.40, z - .54), (x + h, 2.40, z - .54), .034, KX); balok((x, .70, z), (lb - .1, .06, 1.02), PT, .012)
    for i in range(7): balok((x - h + .23 + i * (lb - .46) / 6, .36, z + .46), ((lb - .46) / 6 - .02, .62, .035), KX, .008, .004)
    n = 9; fA = lambda u, v, i0=0, i1=1: (x - h - .12 + (lb + .24) * (i0 + (i1 - i0) * u), 2.45 - .62 * v - .10 * math.sin(v * 3.14159) - .018 * math.sin((i0 + (i1 - i0) * u) * 40) * v, z - .60 + 1.52 * v + .02 * math.sin((i0 + (i1 - i0) * u) * 23))
    for i in range(n):
        m = m1 if i % 2 == 0 else m2; lembar(lambda u, v: fA(u, v, i / n, (i + 1) / n), 3, 12, m); p0 = fA(0, 1, i / n, 0); w = (lb + .24) / n
        lembar(lambda u, v: (p0[0] + w * u, p0[1] - v * .20 * (.55 + .45 * math.sin(u * 3.14159) ** .6), p0[2] + .012 + .018 * math.sin(u * 6 + i) * v), 6, 3, m)
    for i, b in enumerate(buah): keranjang(x - h + .42 + i * (lb - .84) / (len(buah) - 1), .73, z + .14 + .05 * (i % 2), .235, BH[b])
    for i in range(3): keranjang(x - h + .60 + i * .62, .73, z - .30, .17, BH[buah[(i + 1) % len(buah)]], 9, .05)
    lampion(x - h + .30, 1.66, z + .60, .95, .16); lampion(x + h - .30, 1.70, z + .60, .85, .14)
    for i in range(6): t = x - .55 + i * .20; pipa([(t, 1.88, z + .44), (t + .01, 1.84, z + .45), (t, 1.76, z + .45)], .005, TAL); bola((t, 1.70, z + .45), .045, BH[2 if i % 2 else 3], (.62, 1.5, .62), 1)
lapak(-4.1, -2.35, MRH, PTH, (0, 1, 2, 3)); lapak(-.55, -2.55, TLK, PTH, (4, 3, 1), 2.2)
# barang di sekeliling
peti(3.7, 0, -2.45, .85, .12); peti(4.62, 0, -2.6, .62, -.2); peti(3.78, .86, -2.42, .55, .5); tong(4.75, 0, -1.72); karung(2.75, 0, -2.55, 1.15, .4); karung(2.35, 0, -2.2, .95, 1.4); tempayan(1.62, 0, -2.75, 1.0); tempayan(1.25, 0, -2.25, .72); keranjang(3.75, 1.42, -2.42, .20, BH[0], 10, .055)
peti(-6.75, 0, -2.5, .75, -.15); tong(-6.6, 0, -1.72, .95); karung(-6.95, .76, -2.5, .85, .2); peti(4.85, 0, 2.55, .72, .3); peti(4.9, .73, 2.6, .48, -.2); tong(4.15, 0, 2.95, .92); tempayan(-6.7, 0, 2.75, 1.0); tempayan(-6.15, 0, 3.05, .68); karung(-7.0, 0, 2.2, .95, .9)
for k in range(5): pipa([(5.0 - .0 + math.cos(t) * (.26 - .012 * k), .03 + k * .042, 1.55 + math.sin(t) * (.26 - .012 * k)) for t in np.linspace(k, k + 6.6, 20)], .024, TAL) # gulungan tali
# tiang lampu dan untaian
for x, z in ((-5.9, -3.25), (1.95, -3.25), (5.35, -3.25)): batang((x, 0, z), (x + .02, 3.25, z), .062, KY, .048)
def untai(p, q, n, k=.8, kendur=.55):
    P = [tuple(np.array(p) * (1 - t) + np.array(q) * t - np.array([0, kendur * 4 * t * (1 - t), 0])) for t in np.linspace(0, 1, 14)]; pipa(P, .010, TAL)
    for i in range(n): t = (i + .5) / n; c = np.array(p) * (1 - t) + np.array(q) * t - np.array([0, kendur * 4 * t * (1 - t), 0]); lampion(c[0], c[1] - .24, c[2], k * U(.85, 1.1), .08)
untai((-5.9, 3.2, -3.25), (1.95, 3.2, -3.25), 6); untai((1.95, 3.2, -3.25), (5.35, 3.2, -3.25), 3); untai((-9.5, 3.4, -3.6), (-5.9, 3.2, -3.25), 2); untai((5.35, 3.2, -3.25), (10.2, 3.5, -4.2), 4)
# jala kering di antara dua tiang
batang((-7.25, 0, -3.3), (-7.25, 2.2, -3.3), .045, KY)
# ---------- perahu ----------
def perahu(x, y, z, ry, m, layar=None, s=1.0):
    c, q = math.cos(ry), math.sin(ry); L = lambda p: (x + (p[0] * c + p[2] * q) * s, y + p[1] * s, z + (-p[0] * q + p[2] * c) * s); W_ = lambda t: .50 * max(0, 1 - abs(2 * t - 1) ** 2.5) ** .6 + .012; Y_ = lambda t: .42 + .55 * abs(2 * t - 1) ** 3
    for sd in (-1, 1): lembar(lambda u, v: L((-2.0 + 4.0 * u, Y_(u) * v ** 1.0 + (1 - v) * (.02 + .42 * abs(2 * u - 1) ** 3.2), sd * W_(u) * v ** .55)), 22, 6, m, .035); pipa([L((-2.0 + 4.0 * t, Y_(t) + .015, sd * W_(t))) for t in np.linspace(0, 1, 16)], .030 * s, KX)
    for t in (.3, .5, .7): balok(L((-2.0 + 4 * t, .33, 0)), (.20 * s, .035 * s, W_(t) * 1.85 * s), PT, .008, ry=ry)
    for sd in (-1, 1): pipa([L((-1.5 + 3.0 * t, -.02 + .12 * (2 * t - 1) ** 4, sd * 1.15)) for t in np.linspace(0, 1, 10)], .055 * s, PT)
    for t in (-.75, .75): pipa([L((t, .12, -1.15)), L((t, .52, -.6)), L((t, .55, 0)), L((t, .52, .6)), L((t, .12, 1.15))], .028 * s, KX)
    if layar: batang(L((.15, .1, 0)), L((.22, 3.0, 0)), .045 * s, KY, .03 * s); batang(L((-1.15, .75, .05)), L((1.35, 2.95, .05)), .028 * s, KX); lembar(lambda u, v: L((-1.10 + 2.40 * u * (1 - .0 * v) + .15 * v, .80 + 2.1 * u - 1.7 * v * u ** .8 * .72, .06 + .28 * math.sin(3.14 * v) * math.sin(3.14 * u))), 14, 12, layar, .008)
DNP = [DND[3], DND[1], DND[2]]; perahu(7.6, -.62, -2.75, -.12, DNP[0], KNG, .95); perahu(-9.6, -.62, 2.9, .5, DNP[1], None, .95)
# ---------- rumah panggung di seberang air ----------
KEL[0] = JAUH
def rumah(x, z, w, d, t, m, ry=0, y=.75, lampu=True):
    c, q = math.cos(ry), math.sin(ry); L = lambda dx, dy, dz: (x + dx * c + dz * q, dy, z - dx * q + dz * c); K_ = lambda p, u, m_, tb=.02, **k: balok(L(*p), u, m_, tb, ry=ry + k.pop('ry', 0), **k)
    for dx in (-.44, 0, .44):
        for dz in (-.42, .42): batang(L(dx * w, -1.9, dz * d), L(dx * w, y, dz * d), .085, KY, n=8)
    batang(L(-.44 * w, -.7, .42 * d), L(0, y - .1, .42 * d), .045, KY, n=6); batang(L(.44 * w, -.7, .42 * d), L(0, y - .1, .42 * d), .045, KY, n=6)
    K_((0, y, .18), (w + .5, .12, d + .9), KX, .02); K_((0, y + .06 + t / 2, 0), (w, t, d), KG, .01); n = max(6, round(w / .26)); F_ = lambda i: -w / 2 + (i + .5) * w / n
    pintu = r.choice((-.27, .27)) * w; jdl = -pintu
    for i in range(n):
        u = F_(i)
        if abs(u - pintu) < .30: K_((u, y + .06 + t - .16, d / 2 + .03), (w / n - .012, .32, .05), m); continue
        if abs(u - jdl) < .36: K_((u, y + .06 + .24, d / 2 + .03), (w / n - .012, .48, .05), m); K_((u, y + .06 + t - .14, d / 2 + .03), (w / n - .012, .28, .05), m); continue
        K_((u, y + .06 + t / 2, d / 2 + .03), (w / n - .012, t, .05), m, .008, goyang=.004)
    K_((jdl, y + .06 + (t + .2) / 2, d / 2 + .012), (.66, t - .70, .02), JDL, 0); K_((pintu, y + .06 + (t - .32) / 2, d / 2 + .0), (.56, t - .32, .02), JDL if r.random() < .4 else KG, 0)
    for e in (-.36, 0, .36): K_((jdl + e, y + .06 + (t + .2) / 2, d / 2 + .06), (.05 if e else .03, t - .66, .05), KX, .006)
    for e in (.50, t - .27): K_((jdl, y + .06 + e, d / 2 + .06), (.80, .06, .07), KX, .006)
    for e in (-.31, .31): K_((pintu + e, y + .06 + (t - .3) / 2, d / 2 + .06), (.07, t - .28, .07), KX, .008)
    for sd in (-1, 1): [K_((sd * (w / 2 + .02), y + .06 + t / 2, -d / 2 + (i + .5) * d / 6), (.05, t, d / 6 - .012), m, .008) for i in range(6)]
    for i in range(int((w + .5) / .42) + 1): dx = -w / 2 - .22 + i * .42; (abs(dx - pintu) > .35) and batang(L(dx, y + .05, d / 2 + .58), L(dx, y + .52, d / 2 + .58), .022, KX, n=6)
    batang(L(-w / 2 - .22, y + .54, d / 2 + .58), L(pintu - .36, y + .54, d / 2 + .58), .028, KX, n=6); batang(L(pintu + .36, y + .54, d / 2 + .58), L(w / 2 + .22, y + .54, d / 2 + .58), .028, KX, n=6)
    # atap: genteng bertumpuk, bubungan melengkung
    rh = .95 + .12 * w * .5; ov = .55; y0 = y + t - .02; HW = w / 2 + .42; dz0 = d / 2 + ov + .25; lk = lambda u: .30 * abs(u) ** 2.6
    for sd in (1, -1):
        nb = 7
        for j in range(nb):
            v0, v1 = j / nb, (j + 1.22) / nb; f = lambda u, v, v0=v0, v1=min(v1, 1.04): L((2 * u - 1) * HW * (1 + .07 * (v0 + (v1 - v0) * v)), y0 + rh * (1 - (1 - (v0 + (v1 - v0) * v)) ** 1.0) * 1.0 + lk(2 * u - 1) * (.35 + .65 * (v0 + (v1 - v0) * v)) + .055 * (1 - v) + .016 * math.sin(u * w * 26), sd * dz0 * (1 - (v0 + (v1 - v0) * v)))
            lembar(f, max(20, int(w * 15)), 1, GTG, .03)
    pipa([L((2 * u - 1) * HW * 1.10, y0 + rh + .05 + lk(2 * u - 1), 0) for u in np.linspace(0, 1, 11)], .075, GTG)
    for e in (-1, 1): lembar(lambda u, v: L(e * (w / 2 + .02), y0 + rh * .92 * v, (2 * u - 1) * (d / 2) * (1 - v)), 4, 4, m, .04)
    if lampu: lampion(*L(pintu + .52, y + t - .32, d / 2 + .50), .95, .2)
B0 = [(-12.6, -8.4, 3.0, 2.3, 1.55, 0, .10), (-8.6, -8.0, 2.7, 2.2, 1.45, 1, -.06), (-4.7, -8.5, 3.2, 2.4, 1.6, 2, .05), (-.7, -8.0, 2.6, 2.1, 1.45, 3, -.08), (3.2, -8.6, 3.1, 2.4, 1.6, 0, .06), (7.2, -8.1, 2.7, 2.2, 1.5, 1, -.05), (11.4, -8.7, 3.2, 2.4, 1.6, 2, -.12)]
for x, z, w, d, t, m, ry in B0: rumah(x, z, w, d, t, DND[m], ry)
for i in range(8): rumah(-16.5 + i * 4.5 + U(-.4, .4), -13.6 + U(-.6, .6), U(2.8, 3.5), 2.3, U(1.7, 2.3), DND[(i * 3 + 1) % 4], U(-.12, .12), 1.35, i % 2 == 0)
if __name__ == '__main__':
    md = sys.argv[2] if len(sys.argv) > 2 else 'lihat'; print('benda', len(DEKAT), len(JAUH), 'lampu', len(LAMPU), flush=True)
    if a: langit((.50, .50, .86), .75); cahaya('SUN', (-.62, .72, .58), (1, .80, .56), 4.4, .035, (0, 0, 0)); LE, LW = 7, (1, .58, .24)
    elif WK == 'pagi': langit((.58, .72, .95), .95); cahaya('SUN', (.72, .62, .60), (1, .85, .66), 3.6, .03, (0, 0, 0)); LE, LW = 0, (1, .5, .2)
    elif WK == 'sore': langit((.50, .42, .62), .60); cahaya('SUN', (-.80, .36, .52), (1, .60, .32), 4.2, .03, (0, 0, 0)); LE, LW = 16, (1, .52, .20)
    else: langit((.05, .10, .20), .55); cahaya('SUN', (.55, .85, -.62), (.52, .70, 1), 1.5, .03, (0, 0, 0)); LE, LW = 44, (1, .50, .17)
    for x, y, z, k in LAMPU if LE else []: cahaya('POINT', (x, y - .0, z + .24), LW, LE * k ** 2, .10)
    air = bpy.data.meshes.new('air'); air.from_pydata([(-60, -40, -.62), (60, -40, -.62), (60, 80, -.62), (-60, 80, -.62)], [], [(0, 1, 2, 3)]); ao = bpy.data.objects.new('air', air); S.collection.objects.link(ao); AR = B('air', .08, 0, .6); AR.warna(lin('#1f7f92' if a else '#06131a')).relief(AR.bising(2.2, 4, .5, AR.koor((.6, 1.6, 1))), .35, .05); air.materials.append(AR.m)
    if md == 'lihat':
        for i, (p, l, f_) in enumerate([((0, 4.2, 11.2), (.4, .42, 0), 30), ((-3.2, 1.5, 2.2), (-3.9, 1.05, -2.4), 40)]): kamera(p, l, f_); potret(f'kota{GY.upper()}_{i}.jpg', 960, 450, 20, 'AgX' if not a else 'Standard', -.4 if a else .8)
    if md == 'panggang':
        import cv2, gc
        def siapkan(o):
            for m in {q.material for q in o.material_slots}: t = m.node_tree.nodes.get('PANGGANG') or m.node_tree.nodes.new('ShaderNodeTexImage'); t.name = 'PANGGANG'
        dg = bpy.context.evaluated_depsgraph_get()
        def lebur(L, nama, arah=True): # terapkan bentuk, buang muka yang tidak pernah terlihat kamera, pisahkan benda menyala
            bm, ly, ms = bmesh.new(), None, []; V, F, M, N = [], [], [], 0; menyala = [[], [], 0]
            for o in L:
                e = o.evaluated_get(dg); me = e.to_mesh(); W = np.array(o.matrix_world); v = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3]; m = o.data.materials[0]
                if m not in ms: ms.append(m)
                k = ms.index(m); nyl = m in (LMP.m, JDL.m)
                for p in me.polygons:
                    q = [v[i] for i in p.vertices]; n = np.cross(q[1] - q[0], q[2] - q[0]) + (np.cross(q[2] - q[0], q[3] - q[0]) if len(q) > 3 else 0); l = np.linalg.norm(n)
                    if l < 1e-10: continue
                    n = n / l; c = np.mean(q, 0) # Blender: -y = ke kamera, z = atas
                    if arah and (n[1] > .45 and n[2] < .30 or n[2] < -.80 and c[2] < 1.2 or max(z[2] for z in q) < -1.0): continue
                    if nyl: menyala[1].append(tuple(i + menyala[2] for i in p.vertices)); continue
                    F.append(tuple(i + N for i in p.vertices)); M.append((k, p.use_smooth))
                if nyl: menyala[0] += v.tolist(); menyala[2] += len(v)
                else: pass
                V += v.tolist(); N += len(v); e.to_mesh_clear()
            me = bpy.data.meshes.new(nama); me.from_pydata(V, [], F); [me.materials.append(m) for m in ms]; me.polygons.foreach_set('material_index', [k for k, _ in M]); me.polygons.foreach_set('use_smooth', [h for _, h in M]); me.update(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(nama, me); S.collection.objects.link(o)
            mn = bpy.data.meshes.new(nama + 'N'); mn.from_pydata(menyala[0], [], menyala[1]); mn.shade_smooth(); mn.materials.append(LMP.m); bm = bmesh.new(); bm.from_mesh(mn); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.to_mesh(mn); bm.free(); n_ = bpy.data.objects.new(nama + 'N', mn); S.collection.objects.link(n_); print(nama, 'segi', len(F), 'segitiga', sum(len(f) - 2 for f in F), flush=True); return o, n_
        P = [lebur(DEKAT, 'dekat'), lebur(JAUH, 'jauh')]; [bpy.data.objects.remove(o) for o in DEKAT + JAUH]
        for (o, n), uk, uc in zip(P, (2048, 1536), (4096, 2048)):
            t0 = time.time(); uv(o, 60, .0012); print('uv', round(time.time() - t0), 'dtk', flush=True); c = panggang(o, 'DIFFUSE', uc, 3, 4, terang=False, nama=o.name + 'c') if not WK else cv2.imread(f'{OUT}/{GY}_{o.name}_c.png')[..., ::-1].astype(np.float32) / 255; WK and siapkan(o); im = bpy.data.images.new(o.name + 'l', uk, uk, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'
            me = o.data; mi = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('material_index', mi); ls = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_start', ls); uvs = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uvs); uvs = uvs.reshape(-1, 2)[ls]; px = c[np.clip(((1 - uvs[:, 1]) * uc).astype(int), 0, uc - 1), np.clip((uvs[:, 0] * uc).astype(int), 0, uc - 1)]
            for k, q in enumerate(o.material_slots): # cahaya dihitung dengan bahan polos berwarna rata-rata: jauh lebih cepat, pantulan warnanya tetap ada
                m = q.material; t = m.node_tree.nodes['PANGGANG']; t.image = im; m.node_tree.nodes.active = t; b = m.node_tree.nodes['Principled BSDF']; w = (px[mi == k].mean(0) if (mi == k).any() else np.array([.3] * 3)); w = np.where(w <= .04045, w / 12.92, ((w + .055) / 1.055) ** 2.4)
                for n in ('Base Color', 'Normal', 'Roughness'): [m.node_tree.links.remove(l) for l in list(b.inputs[n].links)]
                b.inputs['Base Color'].default_value = (*[float(x) for x in w], 1); b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0; b.inputs['Metallic'].default_value = 0
            S.cycles.samples = int(os.environ.get('SPP', 96)); S.render.bake.margin = 3; S.cycles.sample_clamp_indirect = 3; S.cycles.max_bounces = 4; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; t0 = time.time(); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True); print('cahaya', round(time.time() - t0), 'dtk', flush=True)
            l = np.empty(uk * uk * 4, np.float32); im.pixels.foreach_get(l); l = l.reshape(uk, uk, 4)[::-1, :, :3].copy(); np.save(f'{OUT}/{GY}{WK}_{o.name}_l.npy', l.astype(np.float16)); WK or cv2.imwrite(f'{OUT}/{GY}_{o.name}_c.png', (np.clip(c, 0, 1)[..., ::-1] * 255 + .5).astype(np.uint8))
        if WK: sys.exit()
        import json; json.dump([[round(float(q), 3) for q in p] for p in LAMPU], open(f'{OUT}/{GY}_lampu.json', 'w')); ekspor(f'kota{GY.upper()}.glb', [q for p in P for q in p])
