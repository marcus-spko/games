"""Adegan pembuka Jamu Run memakai dunia sawah.blend yang sama. A: desa saat senja. B: tuyul keluar membawa karung. C: Bu Sari dilewati tuyul. (D: kejar-kejaran, sinema_sawah_render.py.) E: Bu Sari berlari ke arah kamera.
blender -b sawah.blend -P sinema_pembuka_render.py -- <CYCLES|HIP> <bingkai "0:84" atau "0,40"> <lebar> <sampel> <folder keluar> <A|B|C|E> [poseC.blend]"""
import bpy, sys, os, time, math
SK = sys.argv[sys.argv.index('--') + 6]; PC = sys.argv[sys.argv.index('--') + 7] if len(sys.argv) > sys.argv.index('--') + 7 else None
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sinema_sawah_render.py')).read().split('if __name__')[0])
from mathutils import noise
JAUH = Matrix.Translation((0, 0, -60)); C_ = bpy.data.collections; RZ = lambda a: Matrix.Rotation(a, 4, 'Z')
if PC and SK == 'C':
    with bpy.data.libraries.load(PC) as (src, dst): dst.collections = [c for c in src.collections if c.startswith('C')]
def taruh(e, koleksi, x=0, y=0, z=0, rot=0, sk=1): e = O[e]; e.instance_collection = C_.get(koleksi) if koleksi else None; e.matrix_world = Matrix.Translation((x, y, z)) @ RZ(rot) @ Matrix.Scale(sk, 4) if koleksi else JAUH
def lihat(c, tg, lensa, f, miring=0, f_=5.6, exp_=.45):
    c, tg = Vector(c), Vector(tg); K.location = c; K.rotation_euler = ((tg - c).to_track_quat('-Z', 'Y').to_matrix() @ Matrix.Rotation(math.radians(miring), 3, 'Z')).to_euler(); K.data.lens = lensa; K.data.dof.focus_distance = f; K.data.dof.aperture_fstop = f_; S.view_settings.exposure = exp_
def cahaya_isi(p, tg, e=560): O['isi'].location = p; O['isi'].rotation_euler = (Vector(tg) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); O['isi'].data.energy = e
def butir(L, t): # L = [(t0, x, y, z, vx, vy, vz)]
    for i in range(150):
        o = O[f'butir{i:03d}']
        if i >= len(L) or t < L[i][0]: o.location = (0, 0, -9); continue
        t0, x, y, z, vx, vy, vz = L[i]; h = z - Z0 - .01; lama = (vz + math.sqrt(vz * vz + 19.6 * h)) / 9.8; q = min(t - t0, lama); o.location = (x + vx * q, y + vy * q, z + vz * q - 4.9 * q * q); o.rotation_euler = (i + q * 9, q * 7, i)
def dasar(f):
    C_.get(f'S{f:03d}') or C_.new(f'S{f:03d}'); atur(f); [taruh(n, None) for n in ('Sari', 'Tuyul0', 'Tuyul1', 'Tuyul2')]
def goyang(t, a): return Vector([a * noise.noise(Vector((t * 1.7, k * 9.1, 0))) for k in range(3)])
rb = random.Random(8)
def A_(f):
    t = f / 24; m = hal(t / 4.2); dasar(f); butir([], t)
    for i in range(9):
        k = f'kuntul{i}'; p = Vector((-3.5 + 1.5 * abs(i - 4) * -1.0 + 4.4 * t, 3.5 + i * .8, 5.2 + .25 * math.sin(i * 2.1 + t * 1.5) + (i - 4) * .22 + .15 * t)); fl = math.sin(t * 13 + i * 1.3) * .5 + .12; O[k].location = p; O[k].rotation_euler = (0, -.08, .1)
        for sd, nm in ((-1, 'L'), (1, 'R')): w = O[k + nm]; w.location = p; w.rotation_euler = (sd * fl, 0, .1)
    c = Vector((-6.5 + 5.0 * m, -12.5 + 5.0 * m, 7.6 - 4.9 * m)) + goyang(t, .03); tg = Vector((3.2 + 3.0 * m, 22, 4.3 - 1.0 * m)); lihat(c, tg, 25, 24, 1.5 - 1.5 * m, 11, .75); cahaya_isi((c.x - 3, -15, 13), (c.x + 6, 8, 0), 5200)
BB = [(rb.uniform(-1, 2.4), rb.randrange(3), rb.uniform(-.4, .5), rb.uniform(-.6, .6), rb.uniform(.3, 1.6)) for _ in range(120)]; X0B = (10.2, 8.2, 6.4); YB = (.16, -.22, .22)
xb = lambda i, t: X0B[i] + (3.5, 3.55, 3.6)[i] * t
def B_(f):
    t = f / 24; dasar(f)
    for i in range(3): taruh(f'Tuyul{i}', f'T{(f * 3 // 2 + i * 5) % 12:02d}', xb(i, t), YB[i], Z0, -.10 + .05 * i, 1.12)
    butir([(t0, xb(j, t0) - .40, YB[j] + .05, Z0 + .66, 2.2 + vx, vy, vz) for t0, j, vx, vy, vz in BB], t)
    c = Vector((14.4 + .5 * t, -.72 - .10 * t, Z0 + .30 + .03 * t)) + goyang(t, .025); tg = Vector((9.6 + .9 * t, .10, Z0 + .74)); jr = min((abs(xb(i, t) + .2 - c.x) for i in range(3) if xb(i, t) < c.x - .5), default=3.5); lihat(c, tg, 26, max(1.0, min(4.5, jr)), -4 + 2 * t, 4.5, .55); cahaya_isi((15.5, -5.5, 3.6), (11, 0, .8), 620)
XC = 7.3; CB = [(rb.uniform(.1, 1.3), rb.randrange(3), rb.uniform(-.5, .3), rb.uniform(-.35, .35), rb.uniform(.2, 1.0)) for _ in range(110)]; YC = (-.50, -.38, -.56); xc = lambda i, t: XC - (2.6, 3.65, 4.6)[i] + 4.1 * t
def C2(f):
    t = f / 24; dasar(f); s_ = max(0, t - 2.12); taruh('Sari', f'C{f:03d}', XC + 1.9 * s_ ** 1.35, .16, Z0, -.42)
    for i in range(3): taruh(f'Tuyul{i}', f'T{(f * 3 // 2 + i * 5) % 12:02d}', xc(i, t), YC[i], Z0, -.18, 1.12)
    butir([(t0, xc(j, t0) - .42, YC[j], Z0 + .64, 2.3 + vx, vy, vz) for t0, j, vx, vy, vz in CB], t)
    m = hal(t / 2.4); c = Vector((XC + 1.05 - .15 * m, -4.15 + .65 * m, 1.20 + .06 * m)) + goyang(t, .02); tg = Vector((XC + .22 + .12 * m, 0, 1.06 + .06 * m)); lihat(c, tg, 36 + 3 * m, (Vector((XC, .1, 1.2)) - c).length, 1.2 - 1.8 * m, 4.0, .5); cahaya_isi((XC + 2.4, -6.5, 4.2), (XC, 0, 1.1), 800)
xe = lambda t: 6.0 + 3.72 * t; EB = (3.1, 4.0, 4.85)
def E_(f): # f 0..59 memakai pose lari 60..119 (sawah 60:90 dan 90:120)
    t = f / 24; g = f + 60; dasar(f); taruh('Sari', f'S{g:03d}', xe(t), -.02, Z0, -.16)
    cx = xe(0) + 4.5; ar = math.atan2(xe(t) + .25 - cx, 1.25); lalu_ = hal((t - .75) / 1.0) # kamera diam di tepi pematang, menoleh mengikuti Bu Sari yang lewat
    c = Vector((cx + .25 * t, -1.32, Z0 + .42 + .10 * t)) + goyang(t, .03); tg = Vector((c.x + math.sin(ar) * 3, c.y + math.cos(ar) * 3, c.z + 3 * (.62 / max(1.3, math.hypot(xe(t) - c.x, 1.3)) - .02))); lihat(c, tg, 24 + 5 * abs(math.sin(ar)), max(1.2, math.hypot(xe(t) - c.x, 1.3)), 4 - 6 * lalu_, 5.0, .5); cahaya_isi((c.x + .4, -6.0, 4.0), (c.x, 0, 1.1), 760)
    for i in range(3): taruh(f'Tuyul{i}', f'T{(f * 3 // 2 + i * 5) % 12:02d}', xe(t) + EB[i] + .12 * t, (.40, .26, .46)[i], Z0, -.05, 1.12)
    butir([], t)
SHOT = {'A': A_, 'B': B_, 'C': C2, 'E': E_}[SK]
def baterai():
    try:
        import ctypes; b = (ctypes.c_ubyte * 12)(); ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(b)); return b[0] == 1, b[2]
    except Exception: return True, 100
if ':' in BK: BKS = sorted(BKS)
for f in BKS:
    cas, isi_ = baterai(); p = f'{OUT}/{SK}{f:04d}.png'
    if os.path.exists(f'{OUT}/BERHENTI') or (not cas and isi_ < 35): print('BERHENTI', cas, isi_, flush=True); break
    if os.path.exists(p) and os.path.getsize(p) > 10000: continue
    t0 = time.time(); SHOT(f); bpy.context.view_layer.update(); R.filepath = p; bpy.ops.render.render(write_still=True); print(f'BINGKAI {SK}{f} {time.time() - t0:.1f}', flush=True)
