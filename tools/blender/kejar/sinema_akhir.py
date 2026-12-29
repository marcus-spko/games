"""Film penutup Jamu Run, 13 detik: fajar, air kembali. A: desa dan Buto. B: Raja memikul air. C: Bu Sari, Ucil, dan Buto membuka lapak jamu.
python3 sinema_akhir.py dunia <keluar.blend>              dunia fajar + Buto + air terjun + lapak
python3 sinema_akhir.py pose <B|C> <keluar.pak> [a:b]     bentuk tokoh tiap gambar, bahannya di <keluar.pak>.blend (a:b = nomor gambar untuk C)
Gambar dihitung oleh sinema_akhir_render.py (Blender biasa, laptop maupun ruang kerja)."""
import sys, os; ARG = sys.argv[1:]; SINI = os.path.dirname(os.path.abspath(__file__)); KERJA = ARG[0]
sys.argv = ['x', '/tmp/ak/x.blend', '.5', '0:1']; src0 = open(f'{SINI}/sinema_sawah.py').read()
exec(src0.split('# ---------- tokoh: satu putaran lari')[0] if KERJA == 'dunia' else src0.split('# ---------- bahan ----------')[0])
import time; HALUS[0] = .5
def rekam(r, nama): # satu bentuk masuk paket, lalu dibuang dari memori
    inv = r.m.inverted(); bpy.context.view_layer.update()
    for o in r.o: o.matrix_world = inv @ o.matrix_world
    PK.tambah(nama, r.o); [bpy.data.objects.remove(l) for l in getattr(r, 'L', [])]
    for o in list(r.o): d = o.data; bpy.data.objects.remove(o); d.users or (bpy.data.meshes if isinstance(d, bpy.types.Mesh) else bpy.data.curves).remove(d)
def kumpul(L, nama):
    c = bpy.data.collections.new(nama)
    for o in L: [k.objects.unlink(o) for k in list(o.users_collection)]; c.objects.link(o)
    c.use_fake_user = True; return c
def bakar(L): # letak dan ukuran benda dipindahkan ke jalanya
    bpy.context.view_layer.update()
    for o in L: M = o.matrix_world.copy(); o.data = o.data.copy(); o.data.transform(M); o.matrix_world = Matrix.Identity(4)

if KERJA == 'dunia':
    W_ = S.world.node_tree
    # ---------- fajar ----------
    def ganti(ramp, L): [setattr(e, 'color', (*c, 1)) for e, c in zip(ramp.color_ramp.elements, L)]
    ganti(langit, [(1.0, .60, .26), (.98, .50, .28), (.74, .42, .40), (.38, .38, .56), (.16, .30, .58), (.07, .17, .42)]); ganti(wa, [(1.0, .74, .44), (1.0, .66, .46), (1.0, .60, .52), (.86, .60, .64), (.55, .55, .72)])
    sn_.data.color = (1, .74, .46); sn_.data.energy = 7.0; sn_.rotation_euler = (-Vector((MT.x, MT.y, .30))).to_track_quat('-Z', 'Y').to_euler()
    for m in bpy.data.materials:
        if m.use_nodes:
            for nd in m.node_tree.nodes:
                if nd.type == 'EMISSION' and tuple(round(v, 3) for v in nd.inputs[0].default_value[:3]) == (.42, .095, .085): nd.inputs[0].default_value = (.60, .42, .36, 1)
    for o in list(S.objects):
        if o.name.startswith('nyala'): o.data.energy = 0
        if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('api_'): o.hide_render = True
        if o.name.startswith('butir'): o.location = (0, 0, -9)
    for m in bpy.data.materials: # udara pagi lebih bening daripada senja
        if m.use_nodes:
            for nd in m.node_tree.nodes:
                if nd.type == 'MATH' and nd.operation == 'MULTIPLY' and abs(nd.inputs[1].default_value + 1 / 260) < 1e-6: nd.inputs[1].default_value = -1 / 430
    KLT = mat('kbt', '#7a3a28', '#b4623f', scale=1.1, rough=.6, bump=.35); TND = mat('tnd', '#8d7f63', '#e3d5b0', scale=6, rough=.4, bump=.25); MTA = mat('mta2', '#fff0c8', rough=.25, spec=.6); HTM = mat('htm', '#150a08', rough=.4); BTR = KLT
    src = open(f'{SINI}/raja10.py').read(); a = src.index('    def butoB('); b = src.index('    F = lambda nm'); exec('\n'.join(l[4:] for l in src[a:b].split('\n')))
    KYU = mat('kayu_p', '#4a2c14', '#94643a', scale=7, kind='wood', bump=.4); BBU = mat('bambu_p', '#8a7a34', '#d0bc62', scale=4, rough=.45); AIRB = mat('air_ember', '#8fdcf2', rough=.05, spec=1.0, emit=.35); TLI = mat('tali_p', '#a88a58', rough=.9)
    # ---------- Buto: badan diam + kunci bentuk (menoleh, mengangguk, napas, kedip, senyum, lirik) ----------
    n0 = len(ALL); butoB(True); HZ = 3.95
    for s_ in (-1, 1): o = put(ico(5), KLT, (s_ * .48, -1.47, HZ + .16), sc=(.325, .265, .265), smooth=True); o['kelopak'] = 1
    LB_ = list(ALL[n0:]); bakar(LB_); lembut = lambda q: (lambda k: k * k * (3 - 2 * k))(np.clip(q, 0, 1))
    def putar(P, sb, a, pusat): c, s_ = np.cos(a), np.sin(a); Q = P - pusat; R_ = Q.copy(); i, j = {'z': (0, 1), 'x': (1, 2)}[sb]; R_[:, i] = Q[:, i] * c - Q[:, j] * s_; R_[:, j] = Q[:, i] * s_ + Q[:, j] * c; return R_ + pusat
    for o in LB_:
        me = o.data; P = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); lo, hi = P.min(0), P.max(0); u_ = hi - lo; bahan_ = me.materials[0].name; w = lembut((P[:, 2] - 2.75) / .85); kel = 'kelopak' in o
        if kel: dasar_ = P.copy(); top = hi[2] - .015; dasar_[:, 2] = top - (top - P[:, 2]) * .02; dasar_[:, 1] = P[:, 1] + .09; me.vertices.foreach_set('co', dasar_.ravel()); me.update()
        o.shape_key_add(name='Basis'); D0 = dasar_ if kel else P
        def kunci(nm, Q): k = o.shape_key_add(name=nm); k.data.foreach_set('co', Q.astype(np.float32).ravel())
        kunci('toleh', putar(D0, 'z', d2(24) * w, np.array([0, -.25, 0]))); kunci('angguk', putar(D0, 'x', d2(14) * w, np.array([0, -.10, 3.0])))
        B = D0.copy(); b_ = lembut((D0[:, 2] + .6) / 1.6); B[:, :2] *= (1 + .022 * b_ * (1 - w))[:, None]; B[:, 2] += .075 * b_; kunci('napas', B)
        if kel: kunci('kedip', P)
        if bahan_.startswith('htm') and u_[0] > 1: Q = D0.copy(); Q[:, 2] += .30 * np.clip(np.abs(Q[:, 0]) / .72, 0, 1) ** 2 - .05; kunci('senyum', Q)
        if bahan_.startswith('htm') and u_[0] < .2: Q = D0.copy(); Q[:, 0] += .075; kunci('lirik', Q)
    kumpul(LB_, 'BUTO'); del ALL[n0:]
    # ---------- mata air: bukit batu dengan air terjun ----------
    AT = bpy.data.materials.new('air_terjun'); AT.use_nodes = True; nt = AT.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = lambda a_, b__: nt.links.new(a_, b__); tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); mp.name = 'alir'; mp.inputs['Scale'].default_value = (5.5, 5.5, .55); no = N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 7; no.inputs['Roughness'].default_value = .62; rp = N('ShaderNodeValToRGB'); e = rp.color_ramp.elements; e[0].position = .34; e[0].color = (.10, .34, .46, 1); e[1].position = .66; e[1].color = (.96, 1, 1, 1); pr = N('ShaderNodeBsdfPrincipled'); pr.inputs['Roughness'].default_value = .18; pr.inputs['Emission Strength'].default_value = .22; ou = N('ShaderNodeOutputMaterial'); bp = N('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .06
    for a_, b__ in ((tc.outputs['Object'], mp.inputs[0]), (mp.outputs[0], no.inputs['Vector']), (no.outputs[0], rp.inputs[0]), (rp.outputs[0], pr.inputs['Base Color']), (rp.outputs[0], pr.inputs['Emission Color']), (no.outputs[0], bp.inputs['Height']), (bp.outputs[0], pr.inputs['Normal']), (pr.outputs[0], ou.inputs[0])): L(a_, b__)
    BUI = mat('buih', '#eefaff', '#ffffff', emit=.30, rough=.6); TB_ = mat('tebing', '#3d3a30', '#9a9078', scale=.9, bump=1.1, rough=.92, spec=.15); BT = [mat(f'tbg{i}', a_, b__, scale=1.7, bump=1.0, rough=.9) for i, (a_, b__) in enumerate((('#4a443a', '#a09680'), ('#39352c', '#857a66')))]; HJU = mat('semak', '#2f5a1e', '#8fae3c', scale=3, rough=.85, bump=.6)
    n0 = len(ALL); random.seed(8); H_ = 6.6
    def lebar_(z): return 5.4 - 3.0 * (z / H_) ** 1.25 # setengah lebar bukit
    def muka(x, z): # kedalaman muka tebing (y), dengan ceruk air di tengah
        v = Vector((x * .55, z * .55, 3.1)); g = .85 * noise.fractal(v, .9, 2.1, 5) + .28 * abs(noise.noise(Vector((x * 1.7, z * .9, 7)))) + .10 * noise.noise(Vector((x * 5, z * 5, 1))); r_ = x / max(.3, lebar_(max(0, min(H_, z)))); return 1.9 * r_ * r_ + .34 * z - g + .75 * math.exp(-(x / .85) ** 2)
    nx, nz = 170, 120; V = []
    for j in range(nz + 1):
        z = H_ * j / nz
        for i in range(nx + 1): r_ = -1 + 2 * i / nx; x = r_ * lebar_(z) * 1.05; V.append((x, muka(x, z), z + .55 * noise.noise(Vector((x * .5, 2, 0))) * (j / nz) ** 3 - .25))
    q = len(V); V += [(V[nz * (nx + 1) + i][0] * .9, V[nz * (nx + 1) + i][1] + 3.2, V[nz * (nx + 1) + i][2] - .5) for i in range(nx + 1)]; F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)] + [(nz * (nx + 1) + i, nz * (nx + 1) + i + 1, q + i + 1, q + i) for i in range(nx)]
    put(mesh('bukitair', V, F), TB_, smooth=True)
    for i in range(70): z = U(0, .9) ** 1.4 * H_; x = U(-1, 1) * lebar_(z); abs(x) > 1.62 and put(rockmesh(U(.3, .95), U(.3, .6), U(.25, .6), i * 7), BT[i % 2], (x, muka(x, z) - .05, z), (0, U(-.25, .25), 0))
    for i in range(26): a_ = U(-1, 1) * 1.5; put(rockmesh(U(.25, .7), U(.25, .5), U(.2, .4), i * 5 + 1), BT[i % 2], (math.sin(a_) * U(1.5, 2.4), -1.4 - math.cos(a_) * U(.2, .7), U(-.05, .12)))
    for i in range(150): z = H_ * U(.25, 1.02); x = U(-1, 1) * lebar_(z) * .98; abs(x) > .95 and put(ico(3), HJU if i % 3 else MOSS, (x, muka(x, min(H_, z)) - .08, z), sc=(U(.18, .55), U(.18, .4), U(.12, .32)), smooth=True)
    for x, h in ((-2.1, 2.3), (1.9, 2.6), (2.7, 1.9), (-1.2, 1.7)): put(PHN[0], None, (x, 2.2, H_ - .55), (0, 0, x), h * .34)
    kumpul(ALL[n0:], 'TEBING'); del ALL[n0:]
    Zt = H_ - .35; JT = []; m_ = 9.0 # garis jatuh air: selalu di depan batu, makin ke bawah makin maju
    for j in range(47): z = Zt * (1 - j / 46) + .02; m_ = min(m_, min(muka(x_, min(H_, max(0, z + dz))) for x_ in np.linspace(-1.05, 1.05, 9) for dz in (-.12, 0, .12)) - .10 - .22 * min(1, j / 12)); JT.append(m_)
    JT = list(np.convolve(np.pad(JT, 3, mode='edge'), np.ones(7) / 7, 'valid')); S['jatuh'] = [float(q_) for q_ in JT]; S['jatuh_z'] = Zt
    for lap_ in range(3): # tiga lapis tirai air
        w0 = (.62, .46, .30)[lap_]; V = []; ny_ = 46; nx_ = 16
        for j in range(ny_ + 1):
            v = j / ny_; z = Zt * (1 - v) + .02; y0 = JT[j] - .07 * lap_
            for i in range(nx_ + 1): u = -1 + 2 * i / nx_; V.append((u * w0 * (1 + .55 * v) + .05 * math.sin(v * 9 + lap_ * 2) + (.12, -.14, .05)[lap_], y0 + .16 * u * u + .03 * math.sin(i * 2.3 + v * 14 + lap_), z))
        o = put(mesh('tirai', V, [(j * (nx_ + 1) + i, j * (nx_ + 1) + i + 1, (j + 1) * (nx_ + 1) + i + 1, (j + 1) * (nx_ + 1) + i) for j in range(ny_) for i in range(nx_)]), AT, smooth=True); o.name = f'tirai{lap_}'
    b0 = ico(2); b0.materials.append(BUI)
    for i in range(230): o = put(b0, None); o.name = f'tetes{i:03d}'
    kumpul(ALL[n0:], 'AIRT'); print('muka tebing', round(muka(0, .1), 2), round(muka(0, H_ - .6), 2)); del ALL[n0:]
    b1 = ico(2); b1.materials.append(mat('cip', '#a8e4f6', '#e4faff', rough=.05, spec=1.0, emit=.3))
    for i in range(26): o = put(b1, None); o.name = f'cip{i:02d}'; o.location = (0, 0, -9)
    KCA = mat('kaca_jamu', '#c8741a', '#f0a83a', scale=2, rough=.12, spec=.9); TTP = mat('tutup_b', '#5a3018', rough=.7); KNG = mat('kain_meja', '#8a1f2a', '#c8404a', scale=9, rough=.8)
    def lapak(x, y, z): # meja jamu sederhana: kaki bambu, papan, kain, botol, gelas
        for sx in (-.72, .72):
            for sy in (-.20, .20): put(cyl(.032, .030, .62, 10), BBU, (x + sx, y + sy, z), smooth=True)
        put(frus(1.66, .56, 1.66, .56, .045, 0), KYU, (x, y, z + .62)); put(frus(1.50, .02, 1.50, .02, .30, 0), KNG, (x, y - .285, z + .335))
        for i, (dx, dy, h) in enumerate(((-.58, .02, .30), (-.42, -.08, .27), (-.27, .06, .31), (.44, .03, .30), (.60, -.05, .27))): put(cyl(.052, .052, h * .68, 16), KCA, (x + dx, y + dy, z + .665), smooth=True); put(cyl(.052, .020, h * .20, 16), KCA, (x + dx, y + dy, z + .665 + h * .68), smooth=True); put(cyl(.022, .022, h * .14, 12), TTP, (x + dx, y + dy, z + .665 + h * .88), smooth=True)
        for dx in (-.06, .08, .22): put(cyl(.032, .040, .085, 14), KCA, (x + dx, y - .12, z + .665), smooth=True)
    n0 = len(ALL); lapak(0, 0, 0); kumpul(ALL[n0:], 'LAPAK'); del ALL[n0:]
    n0 = len(ALL); put(cyl(.032, .040, .085, 18), KCA, smooth=True); kumpul(ALL[n0:], 'GELAS'); del ALL[n0:]
    for nm in ('Sari', 'Raja', 'Kecil', 'Ucil', 'Buto', 'Tebing', 'Airt', 'Lapak'): e = bpy.data.objects.new(nm, None); S.collection.objects.link(e); e.instance_type = 'COLLECTION'; e.location = (0, 0, -60)
    for nm, k in (('Buto', 'BUTO'), ('Tebing', 'TEBING'), ('Airt', 'AIRT'), ('Lapak', 'LAPAK')): bpy.data.objects[nm].instance_collection = bpy.data.collections[k]
    K = bpy.data.objects.new('Kam', bpy.data.cameras.new('Kam')); S.collection.objects.link(K); S.camera = K
    bpy.ops.wm.save_as_mainfile(filepath=ARG[1], compress=True); print('simpan', os.path.getsize(ARG[1]) // 2**20, 'MB', round(time.time() - T0), flush=True)

if KERJA == 'pose':
    import jaga_aset_lib as JL, sinema_paket
    PK = sinema_paket.Tulis()
    import muka as MU
    from scipy.interpolate import PchipInterpolator
    for o in [o for o in S.objects]: bpy.data.objects.remove(o)
    ALL.clear()
    KYU = mat('kayu_p', '#4a2c14', '#94643a', scale=7, kind='wood', bump=.4); BBU = mat('bambu_p', '#8a7a34', '#d0bc62', scale=4, rough=.45); AIRB = mat('air_ember', '#8fdcf2', rough=.05, spec=1.0, emit=.35); TLI = mat('tali_p', '#a88a58', rough=.9)
    def kulit(c1, c2, eye='#ffd84a'): TK.TSK = mat('tk' + c1, c1, c2, scale=7, rough=.55, bump=.08); TK.TEY = mat('te' + eye, eye, emit=1.0)
    class Alis: # alis galak tanpa karung di punggung
        def __init__(s): s.n = 0
        def __bool__(s): s.n += 1; return s.n <= 2
    def pikulan(r, hd, hf, hu, Y, p): # bambu di pundak melentur, dua ember berayun
        JL.tanduk(r, hd, hf, hu, Y, p); z = np.array([0, 0, 1.]); x = np.array([1., 0, 0]); len_ = .075 + .035 * wave(p, 2, .06); c = hd - hu * .215 + Y * .10 + z * .01; lk = [c + x * .78 * t - z * len_ * t * t for t in np.linspace(-1, 1, 13)]; r(sdf([cap(a, b, .021) for a, b in zip(lk, lk[1:])], .008, .007), BBU)
        for i, e_ in enumerate((lk[0], lk[-1])):
            ay = d2(7 * wave(p, 1, .15 + .30 * i) + 3 * wave(p, 2, .2 * i)); ar = np.array([math.sin(ay), 0, -math.cos(ay)]); sd = np.array([math.cos(ay), 0, math.sin(ay)]); d_ = e_ + ar * .225; r(sdf([cap(e_, d_ + Y * s_ * .10, .006) for s_ in (-1, 1)], .002, .005), TLI); Rm = Matrix.Rotation(-ay, 4, 'Y')
            for (a, b, h, n), m_, t_ in (((.100, .125, .19, 28), KYU, .16), ((.128, .128, .018, 28), TLI, .03), ((.112, .112, .012, 28), AIRB, -.022)): r(cyl(a, b, h, n), m_, Matrix.Translation(Vector(d_ + ar * t_)) @ Rm)
    LK = lambda T_, V_: (lambda f: lambda p: float(f(p % 1)))(PchipInterpolator(*map(np.array, (T_, V_))))
    JTH = LK([0, .15, .35, .58, .72, .88, 1], [23, 17, 2, -20, -4, 25, 23]); JKN = LK([0, .12, .35, .55, .70, .86, 1], [6, 15, 6, 14, 58, 34, 6]); JFT = LK([0, .10, .40, .56, .68, .85, 1], [14, 1, 0, -24, -14, 10, 14])
    def jalan(p, sk):
        L0 = (TK.TH, TK.KN, TK.FT); TK.TH, TK.KN, TK.FT = JTH, lambda q: JKN(q) / .85, JFT
        r = tuyul(p, 'lari'); TK.TH, TK.KN, TK.FT = L0; me = r.o[0].data; P = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', P); lo = P.reshape(-1, 3)[:, 2].min()
        for o in r.o: o.matrix_world = Matrix.Translation((0, 0, -lo)) @ o.matrix_world
        return r
    if ARG[1] == 'B':
        TK.KARUNG[0] = False
        for i in range(20): kulit('#4a3264', '#7e5aa0', '#ffb84a'); TK.HIAS.append(pikulan); r = jalan(i / 20, 1.45); TK.HIAS.pop(); rekam(r, f'R{i:02d}'); print('R', i, flush=True)
        for i in range(16): kulit('#86a89c', '#bcd6ca'); TK.KARUNG[0] = Alis(); rekam(jalan(i / 16, 1.1), f'P{i:02d}')
    if ARG[1] == 'C':
        HALUS[0] = .44; KCA = mat('kca2', '#f2a35a', '#ffc98c', rough=.12, spec=.8); JAMU_ = mat('jm2', '#7a3a0e', '#a85a1c', rough=.1); NT = 6411; GA, GS, GN = [float(q_) for q_ in os.environ.get('GELAS', '.080,-.024,-.032').split(',')]
        a, b = map(int, ARG[3].split(':')) if len(ARG) > 3 else (0, 132); mul = lambda q: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, q))); bk = lambda t, a, b, c, e: mul((t - a) / (b - a)) * (1 - mul((t - c) / (e - c)))
        for f in range(a, b):
            t = f / 24; nafas = math.sin(t * 2.6); tw = mul((t - 1.1) / .55); kd = max([max(0, 1 - abs(t - x) / .085) for x in (.42, 1.22, 2.9, 4.4)]); q = diam((t * .22) % 1); q['kedip'] = 0
            q.update(ph=t * .22, wind=.30, lean=d2(3 + .8 * nafas + 3 * tw), bungkuk=d2(3 + 1.2 * nafas + 2 * tw), nod=d2(5 - 6 * tw + 1.5 * math.sin(t * 2.1) + 3 * bk(t, 1.9, 2.15, 2.25, 2.6)), toleh=d2(30 * (1 - tw) - 4 + 2 * math.sin(t * 1.3)), gel=d2(4 * bk(t, 2.6, 3.0, 5.0, 5.4)), senyum=.85 + .20 * tw, mulut=.02 + .08 * bk(t, 1.5, 1.8, 2.3, 2.7), alis=.12 + .16 * bk(t, 1.2, 1.5, 2.4, 3.0), kedip=kd, buka=.05, AL=(d2(24 + 24 * tw + 2 * nafas + 7 * bk(t, 2.7, 3.2, 3.6, 4.2)), d2(70 - 24 * tw + 2 * math.sin(t * 2.0) - 6 * bk(t, 2.7, 3.2, 3.6, 4.2))), AR=(d2(-10 - 3 * nafas), d2(44 + 4 * nafas)))
            q['kepal'] = .62; r = sari(q); T_ = [o for o in r.o if len(o.data.vertices if o.type == 'MESH' else []) == NT][0]; M_ = T_.matrix_world.copy(); a_ = Vector(M_.col[0][:3]); k_ = a_.length; a_.normalize(); c_ = Vector(M_.col[3][:3]); s0 = Vector((0, 0, 1)) - a_ * a_.z; s0.normalize(); n_ = a_.cross(s0); T_.matrix_world = Matrix([[*(k_ * v_[i] for v_ in (a_, s0, n_)), c_[i]] for i in range(3)] + [[0, 0, 0, 1]]); G = c_ + a_ * GA + s0 * GS + n_ * GN; gl = put(cyl(.027, .034, .080, 28), KCA, smooth=True); gl.matrix_world = Matrix.Translation(G); isi_ = put(cyl(.031, .031, .004, 24), JAMU_, smooth=True); isi_.matrix_world = Matrix.Translation(G + Vector((0, 0, .064))); r.o += [gl, isi_]; rekam(r, f'S{f:03d}')
            w = bk(t, .25, .60, 4.6, 5.0); lam = math.sin(t * 11.5); lo_ = abs(math.sin(t * 5.75)); lh = mul((t - 3.0) / .4); sen = .75 + .25 * w
            E = dict(mata=1.0 - .22 * w * lo_ - .15 * lh, alis=.45 + .15 * w, alisz=.5, senyum=sen, buka=.16 + .24 * w + .08 * w * lo_, taring=0., telinga=.30 + .18 * w * lam, angguk=-.05 + .05 * lam * w * .6, miring=.10 * math.sin(t * 5.75) * w + .06, toleh=.42 * (1 - mul((t - .1) / .5)) - .25 * bk(t, 3.0, 3.4, 4.1, 4.5), lebar=1.08 + .10 * w, pupil=.55, merah=.35, naik=.022 * lo_ * w, napas=math.sin(t * 5) * .6, kuncir=.35 * math.sin(t * 9), condong=.02, lx=-.15 * bk(t, 3.0, 3.4, 4.1, 4.5), lz=.0, mataL=1., mataR=1., airmata=0., bahu=.0, lidah=0., sipit=0., kerut=0., tk=(.11, .15, -.17), tn=(.11 - .02 * w, -.14 - .20 * w - .075 * lam * w, -.15 + .36 * w - .02 * abs(lam) * w), lipatK=.45, lipatN=.4 - .36 * w)
            for x in (.95, 2.45, 3.9): E['mata'] *= 1 - max(0, 1 - abs(t - x) / .09)
            r = MU.tuyul_akting(E, MU.UCIL, -1.12, karung=False); rekam(r, f'U{f:03d}'); print('C', f, round(time.time() - T0), flush=True)
    PK.simpan(ARG[2]); [setattr(m, 'use_fake_user', True) for m in bpy.data.materials]; bpy.ops.wm.save_as_mainfile(filepath=ARG[2] + '.blend', compress=True); print('simpan', round(os.path.getsize(ARG[2]) / 2**20, 1), 'MB', round(time.time() - T0), flush=True)
