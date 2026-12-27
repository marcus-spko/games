"""Bagian dalam kantor pelabuhan (Finn bab 2): gudang arsip lalu kamar kerja Kapten Harrow. Dinding depan sengaja tidak ada supaya kamera bisa melihat ke dalam.
python3 kantor.py lihat [nomor] | panggang | susun      Lantai dan rintangan harus sama dengan TEMPAT.kantor di lab/silent-gong/dunia.js"""
import sys, os; MD_ = sys.argv[1] if len(sys.argv) > 1 else 'lihat'; NO = sys.argv[2:]; SINI = os.path.dirname(os.path.abspath(__file__)); sys.argv = ['kota_penuh.py', 'pakai']
_q = open(SINI + '/kota_penuh.py').read(); _q = _q[:_q.index('# ================= menara gong')].replace('__file__', repr(SINI + '/kota_penuh.py')); exec(_q); MD = MD_
BAG = {n: [] for n in ('arsip', 'ruang')}; LAMPU.clear(); r.seed(5)
KTS = polos('kts', '#a8997a', .8); KTS2 = polos('kts2', '#8c7a58', .8); KLT = [polos(f'klt{i}', c, .55) for i, c in enumerate(('#5a2c1c', '#2c3f3a', '#3a3350', '#6b4a22', '#4a1f22'))]; LLN = polos('lln', '#c9a65a', .5); KCA = B('kca', .1).warna(lin('#1b2a33')); KRP = kain('krp', '#5a2a26', '#32120f'); PRM = kain('prm', '#7a5a2c', '#4a3216'); PTR = polos('ptr', '#7b7d80', .35, metal=.9); KRS = polos('krs', '#6a5c40', .85); LAN = polos('lan', '#2c4a52', .85); KUL = kain('kul', '#a33a2c', '#6a1f18')
API = B('api', .5).warna(lin('#ffc060')); API.nyala(lin('#ff9a38'), 9)
def lilin(x, y, z, h=.12, r_=.022, nyala=True): # lilin menyala: ikut daftar lampu
    putar([(r_ * 1.5, 0), (r_ * 1.1, .012), (r_, h * .5), (r_ * .95, h), (.004, h + .003)], LLN, (x, y, z), 10); putar([(r_ * 2.6, 0), (r_ * 3, .008), (r_ * 2.8, .014)], PRG, (x, y - .008, z), 14)
    if nyala: bola((x, y + h + .022, z), .013, API, (.75, 1.9, .75), 1); LAMPU.append((x, y + h + .03, z, .62))
def buku(x, y, z, n, arah=1, d=.20): # sebaris buku besar
    for i in range(n): t = U(.035, .065); h = U(.24, .33); balok((x + t / 2, y + h / 2, z + U(-.01, .015)), (t * .94, h, d), KLT[r.randrange(5)], .006, .002, rz=U(-.02, .02)); (r.random() < .5 and balok((x + t / 2, y + h * .78, z + d / 2 + .003), (t * .8, .016, .008), PRG, 0)); x += t
    return x
def rak(x, z, w=1.9, h=2.35, isi='buku', d=.42):
    for s in (-1, 1): balok((x + s * (w / 2 - .03), h / 2, z), (.06, h, d), KY, .008, .003)
    balok((x, h / 2, z - d / 2 + .015), (w, h, .03), KG, .004); balok((x, h + .02, z), (w + .1, .06, d + .06), KX, .01)
    for k in range(5):
        y = .10 + k * (h - .15) / 5; balok((x, y, z), (w - .08, .04, d - .02), KX, .006, .002)
        if isi == 'buku': buku(x - w / 2 + .08, y + .02, z, int((w - .3) / .052 * U(.65, .95)))
        elif isi == 'lilin': [balok((x - w / 2 + .20 + i * .27, y + .02 + j * .085 + .04, z + U(-.02, .02)), (.24, .08, .27), LLN, .012, .004, ry=U(-.08, .08)) for i in range(int((w - .2) / .27)) for j in range(r.randrange(1, 4)) if r.random() < .82]
        else:
            u = x - w / 2 + .20
            while u < x + w / 2 - .18: q = r.random(); (putar([(.05, 0), (.075, .05), (.07, .14), (.04, .18), (.045, .20)], GRB, (u, y + .02, z), 12) if q < .35 else balok((u, y + .11, z), (.22, .18, .26), PT, .008, .003, ry=U(-.1, .1)) if q < .75 else [pipa([(u - .10 + .05 * i, y + .05, z - .15), (u - .10 + .05 * i, y + .05, z + .16)], .024, KTS, 8) for i in range(4)]); u += U(.24, .34)
def dinding(x0, x1, jendela=(), h=3.3, z=-3.42): # papan tegak dengan lubang jendela (x, lebar, y0, y1)
    n = round((x1 - x0) / .30)
    for i in range(n):
        x = x0 + (i + .5) * (x1 - x0) / n; j = next((q for q in jendela if abs(x - q[0]) < q[1] / 2), None); b = (x1 - x0) / n - .012
        for a_, c_ in ((0, h),) if not j else ((0, j[2]), (j[3], h)): balok((x, (a_ + c_) / 2, z + U(-.006, .006)), (b, c_ - a_, .06), DND[(i * 7 // 5) % 2 * 3], .008, .004)
    for y in (.12, h - .08): balok(((x0 + x1) / 2, y, z + .06), (x1 - x0, .16, .08), KX, .012)
    for q in jendela:
        for s in (-1, 1): balok((q[0] + s * q[1] / 2, (q[2] + q[3]) / 2, z + .05), (.10, q[3] - q[2] + .16, .14), KX, .012)
        for y in (q[2], q[3]): balok((q[0], y, z + .06), (q[1] + .26, .10, .18), KX, .012)
        balok((q[0], (q[2] + q[3]) / 2, z + .03), (.05, q[3] - q[2], .05), KX, .006); balok((q[0], (q[2] + q[3]) / 2, z + .03), (q[1], .05, .05), KX, .006)
def lantai(x0, x1, z0=-3.4, z1=3.4):
    n = round((z1 - z0) / .30)
    for j in range(n):
        x = x0
        while x < x1 - .05: L = min(U(1.6, 3.0), x1 - x); L = x1 - x if x1 - x - L < .5 else L; balok((x + L / 2, -.045 + U(-.003, .003), z0 + (j + .5) * (z1 - z0) / n), (L - .012, .09, (z1 - z0) / n - .010), LT2, .008, .002); x += L
    balok(((x0 + x1) / 2, -.28, z1 + .02), (x1 - x0, .40, .14), KX, .02); [balok((x, -.55, z), (.22, 1.0, .22), KY, .02) for x in np.arange(x0 + .5, x1, 3.) for z in (z1 - .1, z0 + .2)]
LT2 = kayu('lt2', '#4a3423', '#775640', '#241811', arah='X', kasar=.34)
def tiangR(x, z=-3.2, h=3.3): batang((x, 0, z), (x, h, z), .11, KY); balok((x, .12, z), (.34, .24, .34), KX, .02); [batang((x, h - .7, z), (x + s * .6, h - .02, z), .05, KX) for s in (-1, 1)]
def meja(x, z, w=2.0, d=.95, h=.80):
    balok((x, h, z), (w, .07, d), PT, .016); [balok((x + sx * (w / 2 - .28), h / 2 - .02, z), (.46, h - .06, d - .14), KG, .012) for sx in (-1, 1)]
    for sx in (-1, 1): [(balok((x + sx * (w / 2 - .28), .16 + k * .23, z + d / 2 - .06), (.38, .20, .03), PT, .01), bola((x + sx * (w / 2 - .28), .16 + k * .23, z + d / 2 - .035), .018, PRG, n=1)) for k in range(3)]
def kursi(x, z, ry=0): c, s = math.cos(ry), math.sin(ry); L = lambda a_, y, b_: (x + a_ * c + b_ * s, y, z - a_ * s + b_ * c); balok(L(0, .46, 0), (.52, .06, .50), PT, .014, ry=ry); balok(L(0, .85, -.23), (.50, .62, .05), KRP, .02, ry=ry); [balok(L(a_, .23, b_), (.055, .46, .055), KX, .008, ry=ry) for a_ in (-.21, .21) for b_ in (-.20, .20)]
# ============ gudang arsip, x 0..17 ============
ke_bag('arsip'); lantai(0, 17.0); dinding(0, 17.0, [(5.6, 1.5, 1.35, 2.55), (12.4, 1.5, 1.35, 2.55)]); [tiangR(x) for x in (.15, 8.4, 16.9)]
for z in np.arange(-3.0, 3.4, .30): balok((-.05, 1.65, z), (.07, 3.3, .29), DND[0], .008, .004) if not -.75 < z < .75 else balok((-.05, 2.85, z), (.07, .9, .29), DND[0], .008, .004)
[balok((-.03, 1.2, z), (.12, 2.4, .14), KX, .012) for z in (-.85, .85)]; balok((-.03, 2.42, 0), (.12, .14, 1.84), KX, .012)
rak(2.0, -3.05, 2.2, isi='lain'); rak(4.2 - .15, -3.05, 1.2, isi='lain'); rak(7.3, -3.05, 1.5, isi='lilin'); rak(9.9, -3.05, 2.2, isi='lilin'); rak(14.6, -3.05, 2.3, isi='buku')
# tumpukan di tengah ruangan: tempat bersembunyi
peti(4.6, 0, 1.0, .95, .08); peti(4.7, .95, 1.05, .62, -.2); peti(5.5, 0, 1.2, .70, .3); tong(3.85, 0, 1.35, 1.05)
tong(9.1, 0, .85, 1.1); tong(9.7, 0, 1.05, 1.0); tong(9.35, 0, 1.55, .95); karung(8.5, 0, 1.35, 1.0, .5); karung(8.55, 0, .75, .9, 1.7)
peti(13.2, 0, .95, .98, -.06); peti(14.1, 0, 1.1, .82, .15); peti(13.3, .98, .95, .60, .3); gelang_tali(12.5, 1.5)
peti(11.4, 0, -2.95, .7, .1); peti(12.3, 0, -3.0, .85, -.15); tempayan(13.1, 0, -3.0, .9); karung(5.7, 0, -3.0, 1., .3); tong(6.2, 0, -3.05, .95); karung(16.2, 0, -2.9, .95, .8)
lampion(1.0, 2.35, -2.0, 1.0, .9); lampion(8.4, 2.45, -1.9, 1.0, .85); lampion(15.4, 2.40, -1.9, 1.0, .9); [batang((x, 3.28, -3.3), (x, 3.32, 3.2), .085, KX) for x in ()]
# sekat dengan pintu terkunci ke kamar Harrow
for z in np.arange(-3.25, 3.45, .30):
    if abs(z) > .80 and z < 1.9: balok((17.0, 1.65, z), (.09, 3.3, .29), DND[3], .008, .004)
    elif z < 1.9: balok((17.0, 2.88, z), (.09, .84, .29), DND[3], .008, .004)
[balok((17.0, 1.24, z), (.16, 2.48, .14), KX, .014) for z in (-.86, .86)]; balok((17.0, 2.48, 0), (.18, .16, 1.9), KX, .014)
# ============ kamar kerja Harrow, x 17..31 ============
ke_bag('ruang'); r.seed(9); lantai(17.0, 31.0); dinding(17.0, 31.0, [(24.0, 3.6, .95, 2.75)]); tiangR(20.4); tiangR(27.6); tiangR(30.9)
for z in np.arange(-3.25, 3.45, .30): balok((31.05, 1.65, z), (.08, 3.3, .29), DND[3], .008, .004) if not -.75 < z < .75 else balok((31.05, 2.9, z), (.08, .8, .29), DND[3], .008, .004)
[balok((31.03, 1.24, z), (.14, 2.48, .14), KX, .014) for z in (-.84, .84)]; balok((31.03, 2.48, 0), (.16, .16, 1.86), KX, .014)
rak(18.6, -3.05, 2.1, 2.5, 'buku'); rak(29.3, -3.05, 2.0, 2.5, 'buku')
lembar(lambda u, v: (21.6 + 4.9 * u, .012 + .004 * math.sin(u * 30) * (v < .03 or v > .97), -1.7 + 2.7 * v), 20, 10, KRP, .012); lembar(lambda u, v: (21.8 + 4.5 * u, .020, -1.52 + 2.34 * v), 4, 4, PRM, .004); lembar(lambda u, v: (22.0 + 4.1 * u, .026, -1.36 + 2.02 * v), 4, 4, KRP, .004)
meja(24.1, -1.35, 2.3, 1.0); kursi(24.2, -2.35, 0)
balok((23.9, .865, -1.22), (.62, .035, .44), KTS, .006, .002, ry=.12); balok((23.75, .885, -1.23), (.28, .012, .40), KTS, .004, ry=.12); balok((24.06, .885, -1.20), (.28, .012, .40), KTS, .004, ry=.12) # buku besar terbuka
[balok((24.75 + .03 * i, .845 + .012 * i, -1.10 - .02 * i), (.26, .010, .34), KTS2 if i % 2 else KTS, .002, ry=.3 - .14 * i) for i in range(4)]; putar([(.045, 0), (.05, .03), (.035, .05), (.03, .06)], KCA, (24.42, .835, -1.48), 14); pipa([(24.42, .88, -1.48), (24.47, 1.0, -1.50), (24.55, 1.10, -1.50)], .006, KTS, 5)
lilin(23.25, .84, -1.55, .15); lilin(23.40, .84, -1.42, .08); lilin(25.0, .84, -1.6, .13)
putar([(.06, 0), (.075, .02), (.078, .12), (.05, .14), (.055, .155)], LAN, (24.95, .835, -1.22), 16) # kaleng teh
# dinding: peta laut dan selendang merah di gantungan
balok((21.35, 1.80, -3.37), (1.30, 1.75, .03), KG, .006)
for i in range(13): balok((21.35 + U(-.01, .01), 2.60 - i * .125, -3.34), (1.10, .095, .025), PT, .006, .002, rz=U(-.01, .01)); [balok((20.95 + k * .12 + U(0, .03), 2.60 - i * .125, -3.324), (U(.05, .10), .022, .006), KRS, 0) for k in range(r.randrange(4, 7))] # papan nama orang yang hilang di laut
batang((26.4, 2.25, -3.36), (26.4, 2.25, -3.22), .02, PRG); lembar(lambda u, v: (26.4 + (.10 + .16 * v) * (2 * u - 1) + .02 * math.sin(v * 7), 2.26 - 1.05 * v - .05 * abs(2 * u - 1), -3.26 + .035 * math.sin(u * 14) * (.3 + v)), 16, 14, KUL, .008) # selendang
balok((27.0, 1.95, -3.35), (.44, .56, .04), KX, .010); balok((27.0, 1.95, -3.325), (.34, .46, .02), KRL, .004) # bingkai
peti(19.6, 0, 1.9, .75, .2); lampion(19.3, 2.45, -1.9, 1.0, .8); lampion(28.9, 2.45, -1.9, 1.0, .8); balok((29.4, .42, -.2 + 1.9), (1.0, .84, .62), KG, .02); balok((29.4, .87, 1.7), (1.06, .06, .68), PT, .016); lilin(29.15, .90, 1.65, .12); balok((29.6, .97, 1.7), (.36, .15, .24), KG, .01) # peti besi kecil
karung(20.3, 0, -2.75, .85, .7)
print('benda', {k: len(v) for k, v in BAG.items()}, 'lampu', len(LAMPU), flush=True)
def terangiK(): # malam: bulan lewat jendela + lampion + lilin
    [bpy.data.objects.remove(o) for o in list(S.objects) if o.type == 'LIGHT']; langit((.06, .10, .20), .75); cahaya('SUN', (.10, .55, -.80), (.50, .70, 1), 2.6, .02, (0, 0, 0)); [cahaya('POINT', (x, y - .02, z + .22), (1, .52, .19), 40 * k ** 2, .10) for x, y, z, k in LAMPU]
SG = ('arsip', 'ruang')
if MD == 'lihat':
    terangiK(); K_ = [((4.7, 6.0, 11.3), (4.7, .75, .1), 34), ((13.7, 6.0, 11.3), (13.7, .75, .1), 34), ((24, 5.4, 11.3), (24, .85, .1), 34), ((22.6, 1.7, 3.2), (24.4, 1.1, -2.4), 40)]
    for i in ([int(q) for q in NO] or range(len(K_))): kamera(*K_[i]); potret(f'kk_{i}.jpg', 960, 540, 16, 'AgX', .4)
if MD == 'panggang':
    import cv2, json; SPP = int(os.environ.get('SPP', 64)); dg = bpy.context.evaluated_depsgraph_get(); P = {n: lebur(L, n, dg) for n, L in BAG.items()}; [bpy.data.objects.remove(o) for L in BAG.values() for o in L]; json.dump([[round(float(q), 3) for q in p] for p in LAMPU], open(f'{OUT}/kk_lampu.json', 'w'))
    for n, (o, _) in P.items(): uv(o, 60, .0014)
    ekspor('kk_kantor.glb', [q for p in P.values() for q in p]); W_ = {}; print('EKSPOR', flush=True); _b = open(SINI + '/kota_penuh.py').read(); _b = _b[_b.index("    for n, (o, _) in P.items():\n        f = f'{OUT}/kp_"):_b.index("    for w in WKT or")].replace('kp_', 'kk_').replace('UC[n]', '3072').replace('WKT', '0'); exec(textwrap.dedent(_b)); terangiK()
    for n, (o, _) in P.items():
        u = 1280; im = bpy.data.images.new(n + 'k', u, u, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'
        for sl in o.material_slots: N = sl.material.node_tree.nodes; t = N.get('PANGGANG') or N.new('ShaderNodeTexImage'); t.name = 'PANGGANG'; t.image = im; N.active = t; t.select = True
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True); l = np.empty(u * u * 4, np.float32); im.pixels.foreach_get(l); np.save(f'{OUT}/kk_{n}_dalam.npy', l.reshape(u, u, 4)[::-1, :, :3].astype(np.float16)); print('CAHAYA', n, flush=True)
    print('TAMAT', flush=True)
