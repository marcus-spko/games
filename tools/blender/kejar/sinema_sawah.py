"""Adegan contoh ke-2 Jamu Run: Bu Sari mengejar tuyul di pematang sawah saat senja.
python3 sinema_sawah.py /tmp/saw/sawah.blend [halus]  -> membangun dunia + satu putaran lari tiap tokoh, lalu menyimpannya. Gambar dihitung oleh sinema_sawah_render.py (Blender biasa, laptop maupun ruang kerja)."""
import sys; A = sys.argv[1:]; sys.argv = ['x']
from dunia import *
import tokoh as TK
from tokoh import *
KELUAR = A[0]; HAL = float(A[1]) if len(A) > 1 else .5; F0, F1 = map(int, A[2].split(':')) if len(A) > 2 else (0, 120); LONCAT = int(A[3]) if len(A) > 3 else 1; T0 = time.time()
for o in [o for o in S.objects]: bpy.data.objects.remove(o)
random.seed(21); ALL.clear(); GREEN.clear(); BUILD.clear(); LIT.clear(); rg = np.random.RandomState(5)
def larik(name, V, F, m, smooth=False): # jala besar langsung dari numpy; F = muka segi empat
    me = bpy.data.meshes.new(name); V = np.asarray(V, np.float32); F = np.asarray(F, np.int32); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F), dtype=np.int32) * 4); me.update(calc_edges=True); smooth and me.shade_smooth(); return put(me, m)
def kisi(nx, ny): i, j = np.meshgrid(np.arange(nx - 1), np.arange(ny - 1)); a = (j * nx + i).ravel(); return np.stack([a, a + 1, a + nx + 1, a + nx], 1)
def bilah(name, P, H, W, m, rebah=.35, ruas=3): # helai daun: tiap helai melengkung, menipis ke ujung
    n = len(P); a = rg.uniform(0, 6.283, n); d = np.stack([np.cos(a), np.sin(a)], 1); s_ = np.stack([-d[:, 1], d[:, 0]], 1); L = rg.uniform(.3, 1, n) * rebah; V = []
    for k in range(ruas + 1):
        t = k / ruas; c = P + np.concatenate([d * (L * H * t ** 1.8)[:, None], (H * (t - .28 * L * t ** 3))[:, None]], 1); w = np.concatenate([s_ * (W * (1 - t) ** .7 + .0006)[:, None], np.zeros((n, 1))], 1); V += [c - w, c + w]
    V = np.stack(V, 1); b = (np.arange(n) * (2 * ruas + 2))[:, None]; F = np.concatenate([b + np.array([[2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2]]) for k in range(ruas)]); return larik(name, V.reshape(-1, 3), F, m)
def rumpun(x, y, z, n, H, sebar=.045): i = np.repeat(np.arange(len(x)), n); P = np.stack([x[i], y[i], z[i]], 1); P[:, :2] += rg.normal(0, sebar, (len(P), 2)); return P, H * rg.uniform(.65, 1.15, len(P))
# ---------- bahan ----------
AIR = mat('air_sawah', '#0b1016', rough=.035, spec=.9); nt = AIR.node_tree; b_ = nt.nodes['Principled BSDF']; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.1, 3.2, 1); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 5; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .10; bp.inputs['Distance'].default_value = .05
for a_, c_ in ((tc.outputs['Object'], mp.inputs[0]), (mp.outputs[0], no.inputs['Vector']), (no.outputs[0], bp.inputs['Height']), (bp.outputs[0], b_.inputs['Normal'])): nt.links.new(a_, c_)
PMT = mat('pematang', '#33421a', '#7c8434', scale=2.2, bump=.9, rough=.95, spec=.1); TNL = mat('tanah_liat', '#3a2415', '#8a5f3a', scale=3.2, bump=.9, rough=.85, spec=.25)
MUDA = [mat(f'padi_muda{i}', a, b__, scale=1.5, rough=.55, spec=.25) for i, (a, b__) in enumerate((('#4d7a1e', '#a9c93e'), ('#5f8a22', '#c4d350')))]; TUA = [mat(f'padi_tua{i}', a, b__, scale=1.2, rough=.6, spec=.2) for i, (a, b__) in enumerate((('#a8892a', '#ecd05c'), ('#86912c', '#d8c452')))]
# ---------- teras ----------
XA, XB = -34., 74.; X = np.arange(XA, XB, .16); LB = [3.2, 3.4, 3.8, 4.4, 5.2, 6.2, 7.5]; NK = np.array([.20, .24, .28, .33, .38, .44, .52]); E0 = 3.7
def tepi(n, x): return E0 + sum(LB[:n]) + .75 * np.sin(x * .115 + n * 1.7) + .38 * np.sin(x * .29 + n * 2.9) + .0 * x # tepi depan teras ke-n
ZT = np.concatenate([[.05], .05 + np.cumsum(NK)]); sm = lambda t: (lambda k: k * k * (3 - 2 * k))(np.clip(t, 0, 1))
Y = np.arange(.9, E0 + sum(LB) + 9, .11); GX, GY = np.meshgrid(X, Y); Z = np.full(GX.shape, ZT[0] - .10)
for n in range(7): d = GY - tepi(n, GX); Z = np.where(d > 0, ZT[n] - .10 + (NK[n] + .18) * sm(d / .24) - .20 * sm((d - .42) / .22), Z)
Z += .03 * np.sin(GX * 3.1 + GY * 2) * np.sin(GY * 4.3) + rg.normal(0, .008, Z.shape); larik('teras', np.stack([GX, GY, Z], -1).reshape(-1, 3), kisi(len(X), len(Y)), PMT, True)
for n in range(8): # air tiap petak
    a_ = np.full(len(X), .3) if n == 0 else tepi(n - 1, X) + .45; b__ = tepi(n, X) + .06 if n < 7 else np.full(len(X), Y[-1]); W_ = np.stack([np.concatenate([X, X]), np.concatenate([a_, b__]), np.full(2 * len(X), ZT[n] + .0)], 1); larik(f'air{n}', W_, kisi(len(X), 2), AIR)
put(frus(70, 13, 70, 13, .02, -.02), AIR, (20, -13.2, 0)) # petak depan
# pematang utama tempat berlari
xs_ = np.arange(XA, XB, .07); ys_ = np.linspace(-1.05, 1.05, 34); GX, GY = np.meshgrid(xs_, ys_); r_ = np.abs(GY + .06 * np.sin(GX * .9)); Zp = .27 * sm((.98 - r_) / .42) - .06 + .022 * np.sin(GX * 2.1 + 1) * np.cos(GY * 3) + rg.normal(0, .006, GX.shape); larik('pematang_utama', np.stack([GX, GY, Zp], -1).reshape(-1, 3), kisi(len(xs_), len(ys_)), TNL, True); TINGGI = .215
n = 30000; x = rg.uniform(-14, 40, n); sisi = rg.choice([-1, 1], n); y = sisi * (.44 + np.abs(rg.normal(0, .17, n))); z = .27 * sm((.98 - np.abs(y)) / .42) - .07
for g in range(3): k = rg.randint(0, 3, n) == g; bilah(f'rumput{g}', np.stack([x, y, z], 1)[k], rg.uniform(.07, .24, k.sum()), rg.uniform(.004, .008, k.sum()), BLADE[g], .8)
for g in range(3): # rumput di bibir teras
    P_ = []
    for q in range(5): m_ = 5200 - q * 500; x = rg.uniform(-26, 60, m_); P_.append(np.stack([x, tepi(q, x) + rg.uniform(.02, .50, m_), np.full(m_, ZT[q + 1] + .0)], 1))
    P_ = np.concatenate(P_); bilah(f'rumput_teras{g}', P_, rg.uniform(.10, .34, len(P_)), rg.uniform(.007, .013, len(P_)), BLADE[g], .9)
# padi: baris tanam di petak depan (muda) dan di teras (muda sampai kuning)
gx, gy = np.meshgrid(np.arange(-16, 42, .36), np.arange(-13, -4.1, .33)); x, y = gx.ravel() + rg.normal(0, .03, gx.size), gy.ravel() + rg.normal(0, .03, gx.size); k = (np.sin(x * .35) + np.sin(y * .9 + 2) > .1); x, y = x[k], y[k]
P_, H_ = rumpun(x, y, np.full(len(x), -.02), 16, .40); g_ = rg.randint(0, 2, len(P_)); [bilah(f'padi_depan{g}', P_[g_ == g], H_[g_ == g], np.full((g_ == g).sum(), .0052), MUDA[g], .55, 4) for g in (0, 1)]
for n in range(7):
    gx, gy = np.meshgrid(np.arange(-28 - n * 2, 62, .40 + n * .02), np.arange(0, 9, .36 + n * .02)); x = gx.ravel() + rg.normal(0, .03, gx.size); y0 = np.full(len(x), 1.35) if n == 0 else tepi(n - 1, x) + .75; y = y0 + gy.ravel(); k = y < tepi(n, x) - .15; x, y = x[k], y[k]; padat = (9, 12, 14, 12, 10, 8, 7)[n]; tg_ = (.24, .40, .52, .55, .5, .55, .6)[n]
    P_, H_ = rumpun(x, y, np.full(len(x), ZT[n] - .02), padat, tg_, .06); g_ = rg.randint(0, 2, len(P_)); M_ = MUDA if n in (0, 1, 4) else TUA; [bilah(f'padi{n}_{g}', P_[g_ == g], H_[g_ == g], np.full((g_ == g).sum(), .007 + n * .0016), M_[g], .7, 3) for g in (0, 1)]
print('sawah', len(ALL), round(time.time() - T0), flush=True)
# ---------- kelapa, rumah, gubuk ----------
def jadi_satu(fn, nama): # bangun benda di titik nol, gabung menjadi satu jala
    n0 = len(ALL); sbl = set(bpy.data.objects); fn(); bpy.context.view_layer.update(); L = [o for o in bpy.data.objects if o not in sbl]; me_ = [o for o in L if o.type == 'MESH']; [bpy.data.objects.remove(o) for o in L if o.type != 'MESH']; del ALL[n0:]
    for o in me_: o.data = o.data.copy()
    with bpy.context.temp_override(active_object=me_[0], selected_editable_objects=me_, object=me_[0], selected_objects=me_): bpy.ops.object.join()
    o = me_[0]; M = o.matrix_world.copy(); o.data.transform(M); d_ = o.data; d_.name = nama; bpy.data.objects.remove(o); return d_
def tanam(me, x, y, z, rot=0, sc=1): return put(me, None, (x, y, z), (0, 0, rot), sc)
KLP = [jadi_satu(lambda h=h, l=l: kelapa(0, 0, h, 0, l), f'klp{i}') for i, (h, l) in enumerate(((5.6, .8), (6.8, -.6), (6.2, 1.2), (7.6, .4)))]; PSG = [jadi_satu(lambda: pisang(0, 0, 1.0), f'psg{i}') for i in range(2)]; PHN = [jadi_satu(lambda: pohon(0, 0, 0, 1.0), f'phn{i}') for i in range(2)]
RMH = [jadi_satu(lambda r_=r_: rumah(0, 0, 0, 1.25, 0, r_), f'rmh{i}') for i, r_ in enumerate((None, IJ))]; GBK = jadi_satu(gubuk, 'gbk')
def zt(x, y): return float(ZT[sum(1 for n in range(7) if y > tepi(n, x))])
for i in range(40): x, y = U(-26, 66), U(20, 46); tanam(KLP[i % 4], x, y, zt(x, y) - .1, U(0, 6.28), U(.75, 1.15))
for x, y, s_ in ((-7.5, 8.6, .95), (7.6, 9.8, 1.0), (13.8, 13.2, 1.1), (27.5, 8.9, .95), (33, 13, 1.1)): tanam(KLP[int(x) % 4], x, y, zt(x, y) - .1, U(0, 6), s_)
for x, y, q, r_ in ((-4.5, 23, 0, .25), (7.0, 29, 1, -.15), (20.5, 25, 0, -.25), (30, 31, 0, .3), (37, 24, 1, .1), (-14, 28, 1, .3), (47, 27, 0, -.1)): tanam(RMH[q], x, y, zt(x, y) - .05, r_, 1.0)
for x, y, r_ in ((10.9, 5.6, -.25), (24.5, 6.2, .2)): tanam(GBK, x, y, zt(x, y) - .02, r_, .95)
for i in range(16): x, y = U(-24, 60), U(12, 26); tanam(PSG[i % 2], x, y, zt(x, y) - .05, U(0, 6), U(1.0, 1.6))
for i in range(30): x, y = U(-34, 76), U(40, 56); tanam(PHN[i % 2], x, y, 2.0 + U(0, .5), U(0, 6), U(.8, 1.5))
# ---------- hutan bukit dan gunung di kejauhan ----------
HTN = mat('hutan', '#1c3018', '#3e5c2c', scale=.5, bump=.9, rough=1, spec=0); GNG = mat('gunung_', '#2d2a38', '#5a4a58', scale=.05, bump=.6, rough=1, spec=0)
for q, (y0, ting, amp, dal) in enumerate(((62, 4.6, 2.6, 30), (110, 8, 6, 40), (175, 13, 10, 50))):
    xs2 = np.linspace(-190, 260, 700); ys2 = np.linspace(0, 1, 22); V = []
    for t in ys2: V.append([(x, y0 + dal * t, (ting + amp * noise.fractal(Vector((x * .012 + q * 7, t * .6, q * 3.)), .9, 2.1, 6) + .55 * (1 + q) * noise.noise(Vector((x * .5 / (1 + q * .6), t * 7, q)))) * math.sin(min(1, t * 1.25 + .02) * 1.5708) - 1) for x in xs2])
    larik(f'bukit{q}', np.array(V).reshape(-1, 3), kisi(700, 22), HTN, True)
v, f = kerucut(1.0 * 72, 135, 1); V = np.array(v); put(mesh('gnapi', V.tolist(), f), GNG, (52, 330, -4), smooth=True); v, f = kerucut(36, 90, 2); put(mesh('gnapi2', v, f), GNG, (-95, 380, -4), smooth=True)
# ---------- obor di tepi pematang ----------
OBR = jadi_satu(lambda: obor_tiang(1.5, False), 'obr')
API = mat('api_', '#ff7a1a', emit=4); INT = mat('api_inti', '#ffd27a', emit=9); NYL = ico(4)
for v_ in NYL.vertices: z_ = v_.co.z; k_ = (1 - .92 * max(0, z_) ** .8); v_.co.x *= k_; v_.co.y *= k_; v_.co.z = z_ * (1.9 if z_ > 0 else .55) # tetes api: bulat di bawah, runcing di atas
for i, x in enumerate((-5.6, 1.9, 9.4, 16.9, 24.4)): tanam(OBR, x, .72, .10); put(NYL, API, (x, .72, 1.80), sc=1, smooth=True).scale = (.07, .07, .11); put(NYL, INT, (x, .70, 1.80), sc=1, smooth=True).scale = (.035, .035, .055); o = light('POINT', (x, .66, 1.95), (1, .50, .18), 34, .10); o.name = f'nyala{i}'
# ---------- langit senja ----------
W = S.world or bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; nt = W.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = lambda a_, b__: nt.links.new(a_, b__)
MT = Vector((math.cos(math.radians(75)), math.sin(math.radians(75)), math.tan(math.radians(4.5)))).normalized() # arah matahari
geo = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Generated'], sp.inputs[0])
def ramp_(pts): r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = pts[0][0], (*pts[0][1], 1); e[1].position, e[1].color = pts[-1][0], (*pts[-1][1], 1); [setattr(e.new(p), 'color', (*c, 1)) for p, c in pts[1:-1]]; return r
def hit(op, a_, b__=None, c_=None): m = N('ShaderNodeMath'); m.operation = op; [(L(v_, m.inputs[i]) if hasattr(v_, 'links') else setattr(m.inputs[i], 'default_value', v_)) for i, v_ in enumerate((a_, b__, c_)) if v_ is not None]; return m.outputs[0]
langit = ramp_([(0, (.95, .24, .035)), (.05, (.74, .13, .035)), (.12, (.34, .055, .08)), (.22, (.10, .030, .115)), (.40, (.030, .020, .10)), (.9, (.020, .026, .095))]); L(sp.outputs[2], langit.inputs[0])
dt = N('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'; L(geo.outputs['Generated'], dt.inputs[0]); dt.inputs[1].default_value = MT; dot = hit('MAXIMUM', dt.outputs['Value'], 0); halo = hit('ADD', hit('MULTIPLY', hit('POWER', dot, 9), .55), hit('MULTIPLY', hit('POWER', dot, 120), 1.6))
zz = hit('ADD', hit('MAXIMUM', sp.outputs[2], 0), .10); cu = N('ShaderNodeCombineXYZ'); L(hit('DIVIDE', sp.outputs[0], zz), cu.inputs[0]); L(hit('DIVIDE', sp.outputs[1], zz), cu.inputs[1]); mp = N('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, .42); mp.inputs['Scale'].default_value = (.42, 1.25, 1); L(cu.outputs[0], mp.inputs[0])
aw = N('ShaderNodeTexNoise'); aw.inputs['Scale'].default_value = .85; aw.inputs['Detail'].default_value = 9; aw.inputs['Roughness'].default_value = .58; aw.inputs['Distortion'].default_value = .7; L(mp.outputs[0], aw.inputs['Vector']); tb = N('ShaderNodeMapRange'); tb.interpolation_type = 'SMOOTHSTEP'; tb.inputs['From Min'].default_value = .46; tb.inputs['From Max'].default_value = .64; L(aw.outputs[0], tb.inputs[0])
wa = ramp_([(0, (1.0, .40, .10)), (.10, (1.0, .30, .12)), (.24, (.80, .20, .20)), (.45, (.40, .12, .24)), (1, (.10, .05, .18))]); L(sp.outputs[2], wa.inputs[0]); mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; L(hit('MULTIPLY', tb.outputs[0], .82), mx.inputs[0]); L(langit.outputs[0], mx.inputs[6]); L(wa.outputs[0], mx.inputs[7])
hl = N('ShaderNodeMix'); hl.data_type = 'RGBA'; hl.blend_type = 'ADD'; hl.clamp_factor = False; L(halo, hl.inputs[0]); L(mx.outputs[2], hl.inputs[6]); hl.inputs[7].default_value = (1.0, .46, .14, 1); bg = N('ShaderNodeBackground'); L(hl.outputs[2], bg.inputs[0]); lp = N('ShaderNodeLightPath'); L(hit('SUBTRACT', 1.0, hit('MULTIPLY', lp.outputs['Is Camera Ray'], .42)), bg.inputs[1]); ou = N('ShaderNodeOutputWorld'); L(bg.outputs[0], ou.inputs[0])
sn_ = light('SUN', (0, 0, 40), (1, .50, .22), 5.5); sn_.name = 'matahari'; sn_.data.angle = .02; sn_.rotation_euler = (-Vector((MT.x, MT.y, .20))).to_track_quat('-Z', 'Y').to_euler()
isi = light('AREA', (0, -9, 5), (.80, .66, 1.0), 560, 7); isi.name = 'isi'
# udara: benda jauh melebur ke warna langit
for m in bpy.data.materials:
    if not m.use_nodes or 'Principled BSDF' not in m.node_tree.nodes: continue
    nt = m.node_tree; ou = next(n_ for n_ in nt.nodes if n_.type == 'OUTPUT_MATERIAL'); s0 = ou.inputs[0].links[0].from_socket; cd = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = -1 / 260; ex = nt.nodes.new('ShaderNodeMath'); ex.operation = 'EXPONENT'; sb = nt.nodes.new('ShaderNodeMath'); sb.operation = 'SUBTRACT'; sb.inputs[0].default_value = .84; mc = nt.nodes.new('ShaderNodeMath'); mc.operation = 'MAXIMUM'; mc.inputs[1].default_value = 0; em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (.42, .095, .085, 1); mi = nt.nodes.new('ShaderNodeMixShader')
    for a_, b__ in ((cd.outputs['View Distance'], mr.inputs[0]), (mr.outputs[0], ex.inputs[0]), (ex.outputs[0], sb.inputs[1]), (sb.outputs[0], mc.inputs[0]), (mc.outputs[0], mi.inputs[0]), (s0, mi.inputs[1]), (em.outputs[0], mi.inputs[2]), (mi.outputs[0], ou.inputs[0])): nt.links.new(a_, b__)
# burung kuntul dan butir padi yang tercecer
PTH = mat('kuntul', '#fff2e4', rough=.8); BTR = mat('butir', '#e8a83a', rough=.5, spec=.3)
for i in range(9):
    b0 = put(ico(2), PTH, smooth=True); b0.scale = (.15, .042, .045); b0.name = f'kuntul{i}'
    for sd in (-1, 1): w = put(larik('syp', [(-.07, 0, 0), (.08, 0, 0), (.05, sd * .22, .0), (-.05, sd * .22, 0), (-.02, sd * .46, 0), (-.07, sd * .45, 0)], [(0, 1, 2, 3), (3, 2, 4, 5)], PTH).data, None); w.name = f'kuntul{i}{"L" if sd < 0 else "R"}'
bt = ico(1); bt.materials.append(BTR)
for i in range(150): o = put(bt, None); o.name = f'butir{i:03d}'; o.scale = (.018, .010, .010)
for o in [o for o in S.objects if o.name.startswith('syp')]: bpy.data.objects.remove(o)
print('dunia', len(S.objects), round(time.time() - T0), flush=True)
# ---------- tokoh: satu putaran lari ----------
HALUS[0] = HAL; KH = [c for c in ()]
def rekam(r, nama):
    c = bpy.data.collections.new(nama); inv = r.m.inverted(); bpy.context.view_layer.update()
    for o in r.o: o.matrix_world = inv @ o.matrix_world; [k.objects.unlink(o) for k in list(o.users_collection)]; c.objects.link(o)
    c.use_fake_user = True; return c
lampu = {o.name for o in S.objects if o.type == 'LIGHT'}
# akting Bu Sari: tiap gambar berbeda. Kepala terlambat mengikuti badan, melawan putaran bahu, melirik jalan, berkedip saat menoleh, lalu menunduk dan mengejar lebih keras
mul = lambda q: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, q))); bukit_ = lambda t, a, b, c, d: mul((t - a) / (b - a)) * (1 - mul((t - c) / (d - c)))
def lakon(f):
    t = f / 24; p = f / 14; q = run(p % 1); q['ph'] = p; lir = bukit_(t, 1.25, 1.55, 2.05, 2.4); keras = mul((t - 2.6) / .5); kd = max([max(0, 1 - abs(t - x) / .075) for x in (.55, 1.36, 2.22, 3.35, 4.3)])
    q.update(wind=min(1., .86 + .05 * math.sin(t * 5) + .06 * keras), lean=q['lean'] + d2(5) * keras, bungkuk=q['bungkuk'] + d2(2 * wave(p, 1, .1)) - d2(3) * lir, nod=d2(4 + 6.5 * wave(p, 2, .40) + 1.5 * wave(p, 1, .2) + 9 * lir + 4 * keras), toleh=d2(-6 - 5.5 * wave(p, 1, .16) - 20 * lir), gel=d2(4.5 * wave(p, 1, -.05) + 6 * lir), kz=.011 * wave(p, 2, -.22), kx=.010 * wave(p, 2, .12), ky=-.008 * wave(p, 1, .1), konde=.022 * wave(p, 2, -.40), mulut=.18 + .30 * max(0, wave(p, 1, .1)) + .12 * keras, alis=-.45 - .5 * keras + .75 * lir, kedip=kd, buka=.03 + .03 * wave(p, 1, .3)); return q
def noleh(f): t = f / 24; k = bukit_(t, 2.35, 2.75, 3.25, 3.6); return -d2(128) * k, d2(10) * bukit_(t, 2.6, 2.8, 3.1, 3.4)
for i in range(F0, F1, LONCAT):
    rekam(sari(lakon(i)), f'S{i:03d}'); a_, b__ = noleh(i)
    if a_: rekam(tuyul(((i * 3 // 2) % 12) / 12, 'lari', a_, b__), f'K{i:03d}')
print('sari', round(time.time() - T0), flush=True)
for i in range(12): rekam(tuyul(i / 12, 'lari'), f'T{i:02d}')
for o in [o for o in S.objects if o.type == 'LIGHT' and o.name not in lampu]: bpy.data.objects.remove(o)
for nm in ('Sari', 'Tuyul0', 'Tuyul1', 'Tuyul2'): e = bpy.data.objects.new(nm, None); S.collection.objects.link(e); e.instance_type = 'COLLECTION'
cd = bpy.data.cameras.new('Kam'); co = bpy.data.objects.new('Kam', cd); S.collection.objects.link(co); S.camera = co
bpy.ops.outliner.orphans_purge(do_recursive=True) if False else None
bpy.ops.wm.save_as_mainfile(filepath=KELUAR, compress=True); print('simpan', os.path.getsize(KELUAR) // 2**20, 'MB', sum(len(o.data.polygons) for o in S.objects if o.type == 'MESH'), 'muka', round(time.time() - T0), flush=True)
