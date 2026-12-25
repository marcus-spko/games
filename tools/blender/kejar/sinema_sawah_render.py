"""blender -b sawah.blend -P sinema_sawah_render.py -- <CYCLES|HIP|EEVEE> <bingkai "0,40,80" atau "0:120"> <lebar> <sampel> <folder keluar>"""
import bpy, sys, math, os, time, random
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; S = bpy.context.scene; MES, BK, LEB, SP, OUT = A[0], A[1], int(A[2]), int(A[3]), A[4]; FPS = 24; O = bpy.data.objects; os.makedirs(OUT, exist_ok=True)
BKS = list(range(*map(int, BK.split(':'))))[::-1 if A[0] == 'HIP' else 1] if ':' in BK else [int(q) for q in BK.split(',')]
hal = lambda q: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, q)))
xs = lambda t: -2.75 + 3.72 * t
xt = lambda i, t: (.55, 1.85, 3.15)[i] + (3.40, 3.46, 3.53)[i] * t
yt = (.10, -.12, .12); Z0 = .215
rd = random.Random(3); BUTIR = [(rd.uniform(-1.2, 5), rd.randrange(3), rd.uniform(-.5, .3), rd.uniform(-.35, .35), rd.uniform(.2, .9), rd.uniform(0, 6)) for _ in range(150)]
def atur(f):
    t = f / FPS; e = O['Sari']; e.instance_collection = bpy.data.collections[f'S{f % 14:02d}']; e.matrix_world = Matrix.Translation((xs(t), -.10, Z0)) @ Matrix.Rotation(-.34, 4, 'Z')
    for i in range(3): e = O[f'Tuyul{i}']; e.instance_collection = bpy.data.collections[f'T{(f * 3 // 2 + i * 5) % 12:02d}']; e.matrix_world = Matrix.Translation((xt(i, t), yt[i], Z0)) @ Matrix.Rotation(-.22, 4, 'Z') @ Matrix.Scale(1.12, 4)
    for i, (t0, j, vx, vy, vz, r) in enumerate(BUTIR): # butir jatuh dari karung lalu diam di tanah
        o = O[f'butir{i:03d}']; u = t - t0
        if u < 0: o.location = (0, 0, -5); continue
        lama = (vz + math.sqrt(vz * vz + 2 * 9.8 * .55)) / 9.8; q = min(u, lama); o.location = (xt(j, t0) - .42 + (2.0 + vx) * q, yt[j] + vy * q, Z0 + .62 + vz * q - 4.9 * q * q); o.rotation_euler = (r + q * 9, q * 7, r)
    for i in range(9):
        k = f'kuntul{i}'; p = Vector((9 + 1.9 * (abs(i - 4) * -1.0) + 4.6 * t, 15 + i * .75, 5.6 + .25 * math.sin(i * 2.1 + t * 1.5) + (i - 4) * .22 + .18 * t)); fl = math.sin(t * 13 + i * 1.3) * .5 + .12; O[k].location = p; O[k].rotation_euler = (0, -.08, .1)
        for sd, nm in ((-1, 'L'), (1, 'R')): w = O[k + nm]; w.location = p; w.rotation_euler = (sd * fl, 0, .1)
    for i in range(5):
        l = O.get(f'nyala{i}')
        if l: l.data.energy = 34 * (1 + .16 * math.sin(t * 19 + i * 2) + .10 * math.sin(t * 31 + i))
    for i, o in enumerate(APIAPI): k = 1 + .14 * math.sin(t * 23 + i * 2) + .09 * math.sin(t * 41 + i); o.scale = (.050 / k ** .5, .050 / k ** .5, .135 * k); o.rotation_euler = (0, -.22 - .12 * math.sin(t * 17 + i), 0)
def kamera(f):
    t = f / FPS; m = hal(t / 4.6); mid = xs(t) * .5 + xt(1, t) * .5; c = Vector((mid - 1.1 + 1.0 * m, -8.4 + 2.2 * m, .52 + .10 * m + .015 * math.sin(t * 2.3))); tg = Vector((mid + .75 - .30 * m, 0, 1.36 - .20 * m)); return c, ((tg - c).to_track_quat('-Z', 'Y').to_matrix() @ Matrix.Rotation(math.radians(2.2 - 3.0 * m), 3, 'Z')).to_euler(), 30 + 3 * m, (tg - c).length
APIAPI = [o for o in O if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name == 'api_']; b_ = bpy.data.materials['api_'].node_tree.nodes['Principled BSDF']; b_.inputs['Emission Color'].default_value = (1, .22, .025, 1); b_.inputs['Emission Strength'].default_value = 11
K = O['Kam']; K.data.sensor_width = 36; K.data.clip_end = 900; K.data.clip_start = .05; K.data.dof.use_dof = True; K.data.dof.aperture_fstop = 5.6; K.rotation_mode = 'XYZ'
def pasang(f, kunci=False):
    c, r, l, d = kamera(f); K.location, K.rotation_euler, K.data.lens, K.data.dof.focus_distance = c, r, l, d
    O['isi'].location = (c.x + 1.5, -8.5, 5.5); O['isi'].rotation_euler = (Vector((c.x, 0, .8)) - O['isi'].location).to_track_quat('-Z', 'Y').to_euler()
R = S.render; R.resolution_x, R.resolution_y = LEB, round(LEB / 2.2 / 2) * 2; R.resolution_percentage = 100; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGB'; R.film_transparent = False; R.use_persistent_data = True
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - High Contrast'; S.view_settings.exposure = .45
if MES in ('CYCLES', 'HIP'): R.engine = 'CYCLES'; S.cycles.samples = SP; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.cycles.adaptive_threshold = .05
if MES == 'HIP':
    pf = bpy.context.preferences.addons['cycles'].preferences; pf.compute_device_type = 'HIP'; pf.get_devices(); [setattr(d, 'use', d.type == 'HIP') for d in pf.devices]; S.cycles.device = 'GPU'; print('alat', [(d.name, d.use) for d in pf.devices], flush=True)
if MES == 'EEVEE':
    R.engine = 'BLENDER_EEVEE'; E = S.eevee; E.taa_render_samples = SP; E.use_raytracing = True; E.use_shadows = True
    for k, v in (('ray_tracing_method', 'SCREEN'), ('shadow_ray_count', 2), ('shadow_step_count', 6), ('use_fast_gi', True), ('fast_gi_method', 'GLOBAL_ILLUMINATION'), ('gi_diffuse_bounces', 1), ('shadow_resolution_scale', 1.0)):
        try: setattr(E, k, v)
        except Exception as x: print('lewati', k, x)
    try: o_ = E.ray_tracing_options; o_.resolution_scale = '1'; o_.use_denoise = True; o_.trace_max_roughness = .5
    except Exception as x: print('rt', x)
if __name__ == '__main__' or True:
    def baterai(): # laptop tanpa colokan listrik: berhenti sebelum baterai menipis
        try:
            import ctypes; b = (ctypes.c_ubyte * 12)(); ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(b)); return b[0] == 1, b[2]
        except Exception: return True, 100
    for f in BKS:
        cas, isi_ = baterai()
        if os.path.exists(f'{OUT}/BERHENTI') or (not cas and isi_ < 35): print('BERHENTI', cas, isi_, flush=True); break
        p = f'{OUT}/{f:04d}.png'; t0 = time.time(); atur(f); pasang(f); bpy.context.view_layer.update(); R.filepath = p; bpy.ops.render.render(write_still=True); print(f'BINGKAI {f} {time.time() - t0:.1f}', flush=True)
