"""blender -b akhir.blend -P sinema_akhir_render.py -- <CYCLES|HIP> <A|B|C> <bingkai "0:96" atau "0,40"> <lebar> <sampel> <folder keluar> [pose.pak ...]"""
import bpy, sys, math, os, time, random
from mathutils import Vector, Matrix, noise
A = sys.argv[sys.argv.index('--') + 1:]; MES, SK, BK, LEB, SP, OUT = A[0], A[1], A[2], int(A[3]), int(A[4]), A[5]; S = bpy.context.scene; O, C_ = bpy.data.objects, bpy.data.collections; os.makedirs(OUT, exist_ok=True)
BKS = list(range(*map(int, BK.split(':')))) if ':' in BK else [int(q) for q in BK.split(',')]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import sinema_paket
PK = sinema_paket.Baca(*A[6:]) if A[6:] else None; PAKAI = {}
for q in A[6:]: # bahan tokoh memakai nama dari paketnya
    with bpy.data.libraries.load(q + '.blend') as (src, dst): nm_ = list(src.materials); dst.materials = list(src.materials)
    BH = dict(zip(nm_, dst.materials))
    for nm, L_ in PK.F.items():
        for z in L_:
            if z['b'] in BH and not z.get('ok'): z['b'] = BH[z['b']].name; z['ok'] = 1
JAUH = Matrix.Translation((0, 0, -60)); RZ = lambda a: Matrix.Rotation(a, 4, 'Z'); Z0 = .215; hal = lambda q: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, q))); bk = lambda t, a, b, c, e: hal((t - a) / (b - a)) * (1 - hal((t - c) / (e - c)))
def taruh(e, x, y, z, rot=0, sk=1, kol=None):
    e = O[e]; e.matrix_world = Matrix.Translation((x, y, z)) @ RZ(rot) @ Matrix.Scale(sk, 4)
    if kol and PAKAI.get(e.name) != kol:
        lama = C_.get(PAKAI.get(e.name, '')); e.instance_collection = PK.bangun(kol); lama and sinema_paket.buang(lama); e.instance_collection.name = kol; PAKAI[e.name] = kol
def goyang(t, a): return Vector([a * noise.noise(Vector((t * .9, k * 9.1, 0))) for k in range(3)])
K = O['Kam']; K.data.sensor_width = 36; K.data.clip_end = 900; K.data.clip_start = .05; K.data.dof.use_dof = True; K.rotation_mode = 'XYZ'; isi = O['isi']
def lihat(c, tg, lensa, fokus, f_, ex, isi_e, isi_p, miring=0):
    c, tg = Vector(c), Vector(tg); K.location = c; K.rotation_euler = ((tg - c).to_track_quat('-Z', 'Y').to_matrix() @ Matrix.Rotation(math.radians(miring), 3, 'Z')).to_euler(); K.data.lens = lensa; K.data.dof.focus_distance = fokus; K.data.dof.aperture_fstop = f_; S.view_settings.exposure = ex
    p = Vector(isi_p); isi.location = p; isi.rotation_euler = (tg - p).to_track_quat('-Z', 'Y').to_euler(); isi.data.energy = isi_e; isi.data.color = (1, .90, .80)
def buto(**v):
    for o in C_['BUTO'].objects:
        for k in o.data.shape_keys.key_blocks[1:]: k.value = v.get(k.name, 0)
for o in C_['BUTO'].objects:
    for k in o.data.shape_keys.key_blocks[1:]: k.slider_min = -1.5; k.slider_max = 1.5
kd = lambda t, *L: max([max(0, 1 - abs(t - x) / .11) for x in L])
def kuntul(t, x0, y0, z0, v):
    for i in range(9):
        k = f'kuntul{i}'; p = Vector((x0 + 1.7 * (abs(i - 4) * -1.0) + v * t, y0 + i * .8, z0 + .25 * math.sin(i * 2.1 + t * 1.5) + (i - 4) * .22 + .15 * t)); fl = math.sin(t * 13 + i * 1.3) * .5 + .12; O[k].location = p; O[k].rotation_euler = (0, -.08, .1)
        for sd, nm in ((-1, 'L'), (1, 'R')): w = O[k + nm]; w.location = p; w.rotation_euler = (sd * fl, 0, .1)
rd = random.Random(5); TT = [(rd.random(), rd.uniform(-1, 1), rd.uniform(-.25, .25), rd.uniform(.5, 1), rd.uniform(0, 6.28)) for _ in range(230)]
JT, ZT = list(S['jatuh']), S['jatuh_z']; jy = lambda v: JT[min(46, max(0, int(v * 46)))]
def air(t): # tirai mengalir ke bawah, tetes jatuh, buih menyembur di dasar
    bpy.data.materials['air_terjun'].node_tree.nodes['alir'].inputs['Location'].default_value = (0, 0, 2.9 * t)
    for i, (a, u, dy, s_, f) in enumerate(TT):
        o = O[f'tetes{i:03d}']
        if i < 90: q = (a + t * .95) % 1; v = q * q; o.location = (u * (.62 + .5 * v), jy(v) - .20 + dy * .5, ZT * (1 - v)); r = .028 * s_ * (.6 + q); o.scale = (r, r, r * (1 + 2.4 * q))
        else: q = (a + t * (.8 + .5 * s_)) % 1; o.location = (u * (.75 + .9 * q) + .1 * math.sin(f + t), JT[46] - .25 + dy * 1.8 - .7 * q * s_, .06 + (.75 * s_ * 4 * q * (1 - q)) * (.35 + .65 * (1 - abs(u)))); r = (.16 if i < 170 else .06) * s_ * (1 - q) ** .6 * min(1, q * 6 + .15); o.scale = (r, r, r * .8)
def A_(f):
    t = f / 24; m = hal(t / 4.6); taruh('Buto', 17.0, 19.0, 1.25, -.10, 1.24); taruh('Tebing', 26.4, 20.4, 1.25, -.14); taruh('Airt', 26.4, 20.4, 1.30, -.14); air(t); kuntul(t, 7, 16, 9.2, 3.2)
    tl = -.75 * bk(t, .5, 1.5, 2.6, 3.7); buto(toleh=-tl * 1.25, angguk=-.35 * bk(t, 2.9, 3.4, 5, 6) + .12 * math.sin(t * 1.6), napas=.5 + .5 * math.sin(t * 2.2), kedip=max(.16, kd(t, .35, 1.25, 2.75)), senyum=.25 + .75 * hal((t - 1.6) / .8), lirik=.9 * bk(t, .3, .6, 2.4, 2.9))
    c = Vector((12.6 + 1.9 * m, -8.6 + 1.3 * m, .95 + 1.0 * m)) + goyang(t, .03); lihat(c, (18.9 + .7 * m, 12, 2.75 + .45 * m), 27 + 2 * m, 25, 16, .62, 5200, (c.x - 7, -13, 9), .8 - .8 * m)
def B_(f):
    t = f / 24; v = .64; x = 5.55 + v * t; i = f % 20; taruh('Raja', x, -.05, Z0 - .02, -.26, 1.45, f'R{i:02d}'); taruh('Kecil', x - 1.95 + .06 * math.sin(t * 2), .06, Z0 - .02, -.22, 1.10, f'P{(f * 13 // 10) % 16:02d}'); kuntul(t, 2, 20, 6.4, 3.0)
    taruh('Buto', 13.4, 20.5, .9, -.45, 1.0); buto(toleh=-.8, napas=.5 + .5 * math.sin(t * 2.2), kedip=max(.16, kd(t, 1.1)), senyum=1)
    for j in range(26): # percik dari ember tiap langkah
        o = O[f'cip{j:02d}']; q = (t * 2.4 + j * .137) % 1; sisi = 1 if j % 2 else -1; h0 = Z0 + .39; k = int(t * 2.4 + j * .137); r_ = random.Random(j * 31 + k); ang = r_.uniform(0, 6.28); vx, vy, vz = .28 * math.cos(ang), .28 * math.sin(ang), r_.uniform(.7, 1.25); u = q * .42; t0 = t - u
        x0 = 5.82 + v * t0 + sisi * 1.08 * math.cos(-.26); y0 = -.05 + sisi * 1.08 * math.sin(-.26); o.location = (x0 + (v + vx) * u, y0 + vy * u, h0 + vz * u - 4.9 * u * u) if r_.random() < .62 else (0, 0, -9); s_ = r_.uniform(.008, .017) * (1 - .4 * q); o.scale = (s_, s_, s_ * 1.4)
    m = hal(t / 4); c = Vector((x + .85 - .35 * m, -4.35 + .45 * m, 1.12 + .06 * m)) + goyang(t, .02); lihat(c, (x - .42 + .22 * m, 0, .83), 33 + 2 * m, 4.4, 9, .58, 840, (x + 2.2, -6.6, 4.2), .6 - 1.0 * m)
for o in C_['TEBING'].objects: # pohon di tepi puncak digeser supaya akarnya di batu
    if abs(o.location.y - 2.2) < 1e-3 and abs(o.location.x) > 1.0: o.location.x *= .62; o.location.y += .5; o.location.z -= .45
for o in S.objects: # obor yang menutupi lapak
    if SK == 'C' and o.type == 'MESH' and o.data.name.startswith('obr') and abs(o.location.x - 9.4) < .3: o.hide_render = True
    if SK == 'A' and o.type == 'MESH' and o.data.name.startswith('obr') and 16.5 < o.location.x < 21: o.hide_render = True
def C2(f):
    t = f / 24; taruh('Sari', 6.62, -.10, Z0, -1.10, 1.0, f'S{f:03d}'); taruh('Ucil', 7.55, -.42, Z0 + .22, -1.35, 1.18, f'U{f:03d}'); taruh('Lapak', 7.25, -.95, .10); taruh('Buto', 9.75, 4.9, -.35, -.16, .56); kuntul(t, 0, 24, 7.5, 3.2)
    buto(toleh=.95 * (1 - hal((t - 1.0) / .8)) - .25 * bk(t, 3.0, 3.5, 4.2, 4.8), angguk=.55 * (1 - hal((t - 1.0) / .8)) + .45 * bk(t, 2.0, 2.25, 2.4, 2.8), napas=.5 + .5 * math.sin(t * 2.2 + 1), kedip=max(.16, kd(t, .9, 2.15, 3.6)), senyum=.3 + .7 * hal((t - 1.2) / .7), lirik=-.9 * (1 - hal((t - .9) / .3)))
    m = hal(t / 5.6); up = hal((t - 2.6) / 1.9); c = Vector((7.55 + .30 * m, -4.75 + .35 * m, 1.22 + .10 * up)) + goyang(t, .015); lihat(c, (7.85, 0, 1.13 + .20 * up), 32 - 2.5 * up, 4.5, 11, .60, 940, (10, -7, 4.5))
SHOT = {'A': A_, 'B': B_, 'C': C2}[SK]
R = S.render; R.engine = 'CYCLES'; R.resolution_x, R.resolution_y = LEB, round(LEB / 2.2 / 2) * 2; R.resolution_percentage = 100; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGB'; R.image_settings.compression = 60; R.film_transparent = False; R.use_persistent_data = True; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - High Contrast'
S.cycles.samples = SP; S.cycles.use_denoising = True; S.cycles.denoiser = 'OPENIMAGEDENOISE'; S.cycles.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; S.cycles.denoising_prefilter = 'ACCURATE'; S.cycles.max_bounces = 4; S.cycles.adaptive_threshold = .03; S.cycles.filter_width = 1.2
S.cycles.denoising_use_gpu = MES == 'HIP' and not os.environ.get('CPUDN'); S.cycles.use_auto_tile = False
if MES == 'HIP':
    pf = bpy.context.preferences.addons['cycles'].preferences; pf.compute_device_type = 'HIP'; pf.get_devices(); [setattr(d, 'use', d.type == 'HIP') for d in pf.devices]; S.cycles.device = 'GPU'; print('alat', [(d.name, d.use) for d in pf.devices], flush=True)
def baterai():
    try:
        import ctypes; b = (ctypes.c_ubyte * 12)(); ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(b)); return b[0] == 1, b[2]
    except Exception: return True, 100
for f in BKS:
    cas, isi_ = baterai(); p = f'{OUT}/{SK}{f:04d}.png'
    if os.path.exists(f'{OUT}/BERHENTI') or (not cas and isi_ < 35): print('BERHENTI', cas, isi_, flush=True); break
    if os.path.exists(p) and os.path.getsize(p) > 10000: continue
    t0 = time.time(); SHOT(f); bpy.context.view_layer.update(); R.filepath = p; bpy.ops.render.render(write_still=True); print(f'BINGKAI {SK}{f} {time.time() - t0:.1f}', flush=True)
