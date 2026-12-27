"""Sel bawah tanah balai kota (Finn bab 3, sidang diskors): pos jaga, tiga sel, ruang barang bukti.
python3 sel.py lihat [nomor] | panggang      Lantai dan rintangan harus sama dengan lab/silent-gong/dunia.js"""
import sys, os; MS_ = sys.argv[1] if len(sys.argv) > 1 else 'lihat'; NS = sys.argv[2:]; SINI = os.path.dirname(os.path.abspath(__file__)); sys.argv = ['balai.py', 'sidang', 'pakai']
_q = open(SINI + '/balai.py').read(); _q = _q[:_q.index('# ================= halaman:')].replace('SINI = os.path.dirname(os.path.abspath(__file__))', 'SINI = ' + repr(SINI), 1); exec(_q); MD = MS_
BAG = {n: [] for n in ('lorong', 'simpan')}; LAMPU.clear(); r.seed(77)
BSJ = polos('bsj', '#2a2826', .42, metal=.8); BSK = polos('bsk', '#5a3a26', .7, metal=.4); JRM = polos('jrm', '#a8935a', .95); ARG = polos('arg', '#0b0a0a', .9); LGT = B('lgt', .5).warna(lin('#dfe9f4')); LGT.nyala(lin('#cfe2ff'), 5)
def obor(x, y, z): # obor di dinding belakang
    batang((x, y - .34, z + .10), (x, y + .02, z + .26), .030, KX, .042); putar([(.045, 0), (.075, .05), (.085, .11), (.06, .11), (.02, .06)], BSJ, (x, y, z + .26), 12); [bola((x + U(-.02, .02), y + .14 + k * .055, z + .26), .055 - k * .014, API, (.85, 1.5, .85), 1) for k in range(3)]; balok((x, y - .28, z + .06), (.12, .22, .05), BSJ, .008); LAMPU.append((x, y + .22, z + .34, .95))
def jeruji(x0, x1, z, h=2.45, arah='x'):
    n = max(2, round(abs(x1 - x0) / .165)); P = lambda t, y: (x0 + (x1 - x0) * t, y, z) if arah == 'x' else (z, y, x0 + (x1 - x0) * t)
    [batang(P(i / n, 0), P(i / n, h), .020, BSJ, n=7) for i in range(n + 1)]; [batang(P(0, y), P(1, y), .028, BSJ, n=7) for y in (.10, 1.18, h - .06)]
zb = -3.62; ke_bag('lorong'); balok((5.9, 1.7, -3.98), (13.4, 3.8, .2), BATU, .01); balok((-.95, 1.7, -2.1), (.2, 3.8, 3.4), BATU, .01); ubin(-.6, 12.4, -3.5, 3.4, 0, .74); balok((5.9, -.2, 0), (13.2, .2, 7.0), BATU, .01)
susunBatu(-.6, 12.4, -.1, 3.5, zb, .5, .36); susunBatu(-3.6, 1.2, -.1, 3.5, -.75, .4, .36, arah='z'); balok((5.9, 3.56, zb), (13.2, .16, .62), UBN, .02)
for x in (6.05, 8.0, 10.0, 11.95): susunBatu(-3.4, -1.12, -.05, 2.75, x, .24, .34, arah='z'); balok((x, 2.80, -2.2), (.34, .12, 2.5), UBN, .02); balok((x, 1.4, -1.02), (.30, 2.85, .22), UBN, .03)
balok((9.0, 2.80, -1.02), (6.3, .16, .30), KX, .02); [balok((x, 3.35, -1.9), (.22, .24, 3.4), KX, .025) for x in (2.4, 5.0)]
jeruji(6.16, 7.88, -1.02); jeruji(8.10, 8.52, -1.02); jeruji(9.48, 9.90, -1.02); jeruji(10.10, 10.52, -1.02); jeruji(11.48, 11.84, -1.02); jeruji(-.98, -.06, 11.50, arah='z') # pintu sel ketiga terbuka ke lorong
for x in (7.0, 9.0, 11.0): # tiap sel: ranjang papan, jerami, cincin rantai
    s = -1 if x == 9 else 1; balok((x + s * .52, .40, -2.55), (.70, .07, 1.75), PT, .012); [batang((x + s * .52 + a, .02, -2.55 + b), (x + s * .52 + a, .38, -2.55 + b), .03, KX) for a in (-.28, .28) for b in (-.75, .75)]
    for _ in range(46): a, q = U(-.8, .8), U(0, 6.28); batang((x + a, .012 + U(0, .02), -2.5 + U(-.75, .8)), (x + a + .16 * math.cos(q), .02 + U(0, .03), -2.5 + U(-.75, .8) * .2 + U(-.6, .6)), .0045, JRM, n=4)
    pipa([(x - s * .45 + .06 * math.cos(t), 1.35 + .06 * math.sin(t), zb + .30) for t in np.linspace(0, 6.3, 13)], .013, BSJ, 5); [pipa([(x - s * .45 + (.022 * math.cos(t) if k % 2 else 0), 1.27 - k * .055 + .034 * math.sin(t), zb + .31 + (0 if k % 2 else .022 * math.cos(t))) for t in np.linspace(0, 6.3, 9)], .006, BSJ, 4) for k in range(9)]
# jendela kecil tinggi di sel tengah: satu-satunya cahaya siang
balok((9.0, 2.95, zb + .22), (.86, .52, .10), UBN, .02); balok((9.0, 2.95, zb + .275), (.62, .32, .02), LGT, .002); [batang((9.0 + d, 2.78, zb + .31), (9.0 + d, 3.12, zb + .31), .012, BSJ) for d in (-.18, 0, .18)]
# tangga batu naik di kiri belakang
for i in range(9): balok((.62, .10 + i * .20 - .02, -1.55 - i * .235), (1.75, .22, .27), UBN, .018, .004)
susunBatu(-3.5, -1.4, -.05, 1.0, 1.62, .22, .3, arah='z')
# pos jaga: meja, kursi, teko, papan kunci
meja(3.75, -2.35, 1.9, .85); kursi(3.4, -1.45, .15) if 0 else None; putar([(.05, 0), (.095, .03), (.105, .09), (.07, .15), (.03, .165), (.035, .19), (.012, .20)], KY if 0 else BSK, (4.25, .82, -2.35), 16); pipa([(4.34, .88, -2.35), (4.42, .92, -2.35), (4.45, .99, -2.35)], .012, BSK, 6); [putar([(.030, 0), (.040, .05), (.036, .05), (.024, .008)], KTS, (3.6 + d, .82, -2.18), 12) for d in (-.35, .12)]; lilin(3.05, .82, -2.5, .13)
balok((3.75, 1.75, zb + .29), (1.5, .62, .05), KG, .01); [batang((3.2 + i * .22, 1.90, zb + .32), (3.2 + i * .22, 1.90, zb + .40), .008, BSJ) for i in range(6)]; [(pipa([(3.2 + i * .22 + .03 * math.cos(t), 1.84 + .03 * math.sin(t), zb + .37) for t in np.linspace(0, 6.3, 11)], .006, PRG, 5), batang((3.2 + i * .22, 1.81, zb + .37), (3.2 + i * .22, 1.66, zb + .37), .008, PRG)) for i in (0, 1, 3, 4)]
balok((3.55, .24, -1.35), (.95, .48, .42), KG, .02); tong(5.35, 0, -2.85, .95); tong(5.5, 0, -2.05, .8); balok((1.2, .24, 2.75), (.01, .01, .01), KX) if 0 else None; peti(.35, 0, 2.65, .72, .15); karung(1.35, 0, 2.9, .9, .3)
for d in (-.28, 0, .28): batang((2.35 + d, .05, zb + .55), (2.35 + d, 2.35, zb + .34), .020, KX); putar([(.001, .24), (.035, .06), (.018, 0)], BSJ, (2.35 + d, 2.33, zb + .34), 8)
# saluran air di lantai lorong: dari sini kabut naik
balok((8.95, .008, 1.55), (1.15, .035, .80), BSJ, .01); [balok((8.95 - .46 + i * .115, .032, 1.55), (.050, .025, .70), BSK, .006) for i in range(9)]; [balok((8.95 - .46 + .057 + i * .115, .028, 1.55), (.060, .012, .68), ARG, 0) for i in range(8)]
[obor(x, 1.95, zb + .24) for x in (1.95, 5.25)]; [obor(x, 2.0, -1.02) for x in (8.0, 11.95)]
# ---------- ruang barang bukti x 12,4..18 ----------
ke_bag('simpan'); balok((15.4, 1.7, -3.98), (6.2, 3.8, .2), BATU, .01); balok((18.6, 1.7, -1.0), (.2, 3.8, 5.6), BATU, .01); ubin(12.4, 18.2, -3.5, 3.4, 0, .74); balok((15.3, -.2, 0), (6.0, .2, 7.0), BATU, .01); susunBatu(12.4, 18.2, -.1, 3.5, zb, .5, .36); balok((15.3, 3.56, zb), (6.0, .16, .62), UBN, .02); susunBatu(-3.6, 1.6, -.1, 3.5, 18.28, .4, .36, arah='z')
susunBatu(-3.4, -.30, -.05, 3.0, 12.4, .34, .34, arah='z'); balok((12.4, 3.05, -1.85), (.44, .12, 3.2), UBN, .02); susunBatu(1.42, 3.4, -.05, .95, 12.4, .34, .32, arah='z'); balok((12.4, .98, 2.4), (.46, .10, 2.05), UBN, .02); balok((12.4, 1.35, -.24), (.40, 2.8, .20), UBN, .03); balok((12.4, 1.35, 1.38), (.40, 2.8, .20), UBN, .03); balok((12.4, 2.80, .57), (.42, .18, 1.9), UBN, .02)
rak(13.65, -3.05, 1.7, 2.35); rak(17.2, -3.05, 1.7, 2.35, 'kotak') if 0 else rak(17.2, -3.05, 1.7, 2.35)
meja(15.35, -.75, 2.2, 1.0); lilin(14.55, .82, -.95, .15); [balok((15.1 + i * .42, .835, -.72 + U(-.1, .1)), (.30, .02, .40), KTS if i % 2 else KTS2, .002, ry=U(-.3, .3)) for i in range(3)]; balok((16.15, .87, -.9), (.34, .09, .26), KLT[1], .01, ry=.3)
balok((15.4, 1.55, zb + .30), (1.35, .10, .10), KX, .012); balok((15.4, .95, zb + .30), (1.35, .10, .10), KX, .012); [balok((15.4 + s * .62, 1.05, zb + .30), (.09, 1.5, .12), KX, .012) for s in (-1, 1)] # rak senjata: pedang Rowan ditaruh oleh game
peti(13.2, 0, 2.55, .80, .1); peti(14.05, 0, 2.75, .62, -.2); peti(13.35, .80, 2.55, .52, .4); peti(17.5, 0, 2.6, .78, .1); tong(17.55, 0, 1.55, .9); keranjang(16.6, 0, 2.85, .26, KTS, 8); karung(15.2, 0, 2.95, 1., .2)
balok((17.75, .45, .15), (.62, .90, .85), KG, .02); [balok((17.42, .28 + k * .30, .15), (.03, .25, .74), PT, .008) for k in range(3)]; balok((17.72, .93, .15), (.40, .05, .52), KTS2, .004) # laci laporan fajar
[obor(x, 2.0, zb + .24) for x in (14.75, 16.05)]
print('benda', {k: len(v) for k, v in BAG.items()}, 'lampu', len(LAMPU), flush=True)
def terangiS():
    [bpy.data.objects.remove(o) for o in list(S.objects) if o.type == 'LIGHT']; langit((.18, .22, .32), .95); cahaya('SUN', (.18, .72, .67), (.55, .70, 1.0), .55, .10, (0, 0, 0)); [cahaya('POINT', (x, y - .02, z + .10), (1, .50, .17), 44 * k ** 2, .10) for x, y, z, k in LAMPU]
    d = bpy.data.lights.new('jendela', 'SPOT'); d.energy = 420; d.color = (.72, .86, 1); d.spot_size = .62; d.spot_blend = .35; d.shadow_soft_size = .12; o = bpy.data.objects.new('jendela', d); S.collection.objects.link(o); from mathutils import Vector; _ref = [q for q in S.objects if q.type == 'LIGHT' and q.data.type == 'POINT'][0]; a_, b_ = Vector((9.0, 3.25, .0)), None; tukar = lambda x, y, z: Vector((x, -z, y)); o.location = tukar(9.0, 2.95, -3.18); arah = tukar(9.05, 0, -1.55) - o.location; o.rotation_euler = arah.to_track_quat('-Z', 'Y').to_euler()
if MD == 'lihat':
    terangiS(); K_ = [((3.7, 6.6, 11.3), (3.7, .75, 0), 34), ((9.2, 6.6, 11.3), (9.2, .75, 0), 34), ((14.9, 6.6, 11.3), (14.9, .75, 0), 34), ((8.6, 1.7, 2.4), (9.2, 1.3, -2.4), 40)]
    for i in ([int(q) for q in NS] or range(len(K_))): kamera(*K_[i]); potret(f'sl_{i}.jpg', 960, 540, 16, 'AgX', .2)
if MD == 'panggang':
    import cv2, json; SPP = int(os.environ.get('SPP', 64)); dg = bpy.context.evaluated_depsgraph_get(); P = {n: lebur(L, n, dg) for n, L in BAG.items()}; [bpy.data.objects.remove(o) for L in BAG.values() for o in L]; json.dump([[round(float(q), 3) for q in p] for p in LAMPU], open(f'{OUT}/bl_lampu_sel.json', 'w'))
    for n, (o, _) in P.items(): uv(o, 60, .0014)
    ekspor('bl_sel.glb', [q for p in P.values() for q in p]); W_ = {}; print('EKSPOR', flush=True); _b = open(SINI + '/kota_penuh.py').read(); _b = _b[_b.index("    for n, (o, _) in P.items():\n        f = f'{OUT}/kp_"):_b.index("    for w in WKT or")].replace('kp_', 'bl_').replace('UC[n]', '3072').replace('WKT', '0'); exec(textwrap.dedent(_b)); terangiS()
    for n, (o, _) in P.items():
        u = 1280; w = 'sel'; im = bpy.data.images.new(n + w, u, u, float_buffer=True); im.colorspace_settings.name = 'Linear Rec.709'
        for sl in o.material_slots: N = sl.material.node_tree.nodes; t = N.get('PANGGANG') or N.new('ShaderNodeTexImage'); t.name = 'PANGGANG'; t.image = im; N.active = t; t.select = True
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, use_clear=True); l = np.empty(u * u * 4, np.float32); im.pixels.foreach_get(l); np.save(f'{OUT}/kp_{n}_{w}.npy', l.reshape(u, u, 4)[::-1, :, :3].astype(np.float16)); bpy.data.images.remove(im); print('CAHAYA', w, n, flush=True)
    print('TAMAT', flush=True)
