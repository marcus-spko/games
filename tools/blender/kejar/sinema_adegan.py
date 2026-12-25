"""Adegan contoh sinematik Jamu Run, 4,5 detik: satu dunia 3D utuh, kamera berjalan. python3 sinema_adegan.py "0,1.5,3" 640 32 /tmp/sin/f  (atau rentang "0:54/12" = gambar 0-53 pada 12 per detik)"""
import sys; A = sys.argv[1:]; sys.argv = ['x']
from dunia import *
import tokoh as TK
from tokoh import *
AW = A[0] if A else '0'; WKT = [i / float(AW.split('/')[1]) for i in range(*map(int, AW.split('/')[0].split(':')))] if ':' in AW else [float(x) for x in AW.split(',')]; DT = 0; LB_ = int(A[1]) if len(A) > 1 else 640; SP = int(A[2]) if len(A) > 2 else 48; KELUAR = A[3] if len(A) > 3 else '/tmp/sin/a.png'
for o in [o for o in S.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o) # lampu studio tokoh dimatikan: cahaya harus datang dari dunia
random.seed(11); reset(); GREEN.clear(); BUILD.clear(); LIT.clear()
# tanah becek: gelombang tanah di atas muka air, jadi genangan muncul sendiri
nx, ny = 420, 520; jl = lambda y: .55 * math.sin(y * .22) * min(1, y / 6)
def tinggi(x, y): d = abs(x - jl(y)); return .10 * noise.noise(Vector((x * .9, y * .7, 5))) + .035 * noise.noise(Vector((x * 3.2, y * 3.2, 1))) + .012 * noise.noise(Vector((x * 11, y * 11, 1))) + .20 * min(1, max(0, (d - 1.15) / 1.1)) - (.05 if abs(d - .55) < .16 else 0)
V_ = [(-9 + i * .043, -4 + j * .056, tinggi(-9 + i * .043, -4 + j * .056)) for j in range(ny) for i in range(nx)]
LUM = mat('lumpurs', '#1c130c', '#4a3522', scale=4, bump=.7, rough=.42, spec=.6); put(mesh('tanahs', V_, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]), LUM, smooth=True)
put(frus(80, 60, 80, 60, .5, -.525), mat('airg', '#0a141c', rough=.03, spec=1.0), (0, 20, .055)); put(frus(200, 90, 200, 90, .5, -.42), LUM, (0, 70, 0))
grass_strip(-8, -1.6, -2.5, 12, 26000, .30, .10); grass_strip(1.7, 8, -2.5, 12, 26000, .30, .10)
def taruh(fn, x, y, rot=0, sc=1, z=0): # pindahkan benda jadi ke tempatnya
    n0 = len(ALL); fn(); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(sc, 4); bpy.context.view_layer.update()
    for o in ALL[n0:]: o.matrix_world = M @ o.matrix_world
taruh(gubuk, .9, 11.2, -.10, 1.35, .12); taruh(gubuk, -6.0, 15.5, .5, 1.2, .15); rumah(6.6, 17, .1, 1.2, -.4); rumah(-2.6, 23, .1, 1.3, .1)
for x, y, h in ((-3.4, 7.5, 5.6), (4.6, 8.6, 6.0), (-5.2, 11, 5.2), (6.2, 13, 6.4), (-1.9, 17, 6.6), (3.6, 19, 6.8), (-8, 20, 6), (9, 22, 7)): kelapa(x, y, h, .1)
for x, y, s_ in ((-2.7, 4.6, .9), (3.0, 5.2, .85), (-4.2, 8.5, 1.1), (4.9, 11, 1.1), (-3.2, 13.8, 1.2)): pisang(x, y, s_, .1)
for x, y, s_ in ((-7, 14, 1.4), (8, 15, 1.5), (-9, 26, 2.2), (3, 29, 2.4), (10, 30, 2.3), (-3, 31, 2.2)): pohon(x, y, 0, s_)
taruh(obor_tiang, -1.75, 3.6, 0, 1.0, .1); taruh(obor_tiang, 2.0, 7.0, 0, 1.0, .1); [taruh(pagar, -2.3, 5.8 + i * 1.25, 1.57, .9, .1) for i in range(3)]
for i in range(60): x, y = U(-3, 3), U(-1, 11); put(rockmesh(U(.03, .10), U(.03, .08), .05, i), ROCK[i % 4], (x, y, tinggi(x, y)))
# cahaya: bulan dari belakang (tepi biru), api hangat dari obor dan lumbung
sn_ = light('SUN', (0, 0, 30), (.36, .62, 1), 2.4); sn_.data.angle = .01; sn_.rotation_euler = (Vector((.19, -1, -.29))).to_track_quat('-Z', 'Y').to_euler()
for p, e in (((-1.75, 3.5, 1.75), 26), ((2.0, 6.9, 1.75), 60), ((.9, 9.6, 1.5), 170), ((-6, 14, 1.6), 120), ((6.4, 15, 1.6), 120), ((-2.6, 21, 1.6), 160)): lamp(p, e, (1, .52, .20), .10)
BG.inputs[0].default_value = (.03, .09, .20, 1); BG.inputs[1].default_value = .16
bl = bpy.data.materials.new('bulan'); bl.use_nodes = True; nt = bl.node_tree; nt.nodes.clear(); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (.80, .92, 1, 1); em.inputs[1].default_value = 5; ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], ou.inputs[0]); put(ico(4), bl, (-17, 90, 27), sc=4.0, smooth=True)
# kabut sungguhan di udara
kb = bpy.data.materials.new('kabut'); kb.use_nodes = True; nt = kb.node_tree; nt.nodes.clear(); vs = nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = .011; vs.inputs['Anisotropy'].default_value = .55; vs.inputs['Color'].default_value = (.50, .74, 1, 1); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(vs.outputs[0], ou.inputs['Volume']); put(frus(140, 60, 140, 60, 40, -.3), kb, (0, 52, 0))
def pasang(r, x, y, hadap, sc=1): # tokoh dibuat menghadap +x; hadap = sudut di dunia
    M = Matrix.Translation((x, y, tinggi(x, y) + .02)) @ Matrix.Rotation(hadap, 4, 'Z') @ Matrix.Scale(sc, 4) @ r.m.inverted(); bpy.context.view_layer.update()
    for o in r.o: o.matrix_world = M @ o.matrix_world
HALUS[0] = .5
# kain dan daun tidak mengilap seperti plastik
for n_, m in MATS.items():
    if m.use_nodes and 'Principled BSDF' in m.node_tree.nodes and n_ not in ('airg', 'lumpurs', 'emas', 'emasr'): b_ = m.node_tree.nodes['Principled BSDF']; b_.inputs['Specular IOR Level'].default_value = min(.18, b_.inputs['Specular IOR Level'].default_value); b_.inputs['Roughness'].default_value = max(.62, b_.inputs['Roughness'].default_value)
taruh(lambda: pisang(0, 0, .72, 0), 1.95, -1.25, 2.2, 1.0, .12) # pisang gelap dekat kamera: tepi kanan pada detik pertama, lalu terlewati
KB = bpy.data.materials.new('kunang'); KB.use_nodes = True; nt = KB.node_tree; nt.nodes.clear(); em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (.75, 1, .35, 1); em.inputs[1].default_value = 26; ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(em.outputs[0], ou.inputs[0])
KN_ = [(put(ico(1), KB, sc=.013), U(-4, 4), U(-.6, 8), U(.35, 2.3), U(0, 6), U(.4, .9)) for _ in range(46)]
def aduk(a, b, k): return {q: (tuple(x + (y - x) * k for x, y in zip(a.get(q, (0,) * len(b.get(q, a.get(q))) if isinstance(b.get(q, a.get(q)), tuple) else 0), b.get(q, a[q] if q in a else 0))) if isinstance(b.get(q, a.get(q)), tuple) else a.get(q, 0) + (b.get(q, 0) - a.get(q, 0)) * k) for q in set(a) | set(b)}
halus = lambda x: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, x)))
JONGKOK = {**diam(.3), 'lean': d2(24), 'bungkuk': d2(12), 'nod': d2(-10), 'L': (d2(56), d2(78), d2(4)), 'R': (d2(-20), d2(38), d2(-26)), 'AL': (d2(-58), d2(70)), 'AR': (d2(62), d2(74)), 'wind': .5}
def langkah(t): # siaga -> ancang-ancang -> melesat; mengembalikan pose dan jarak tempuh
    a = {**diam((.1 + t * .3) % 1), 'wind': .5, 'toleh': d2(-22 + 10 * halus((t - .9) / .6)), 'senyum': 0, 'alis': -.6 * halus((t - .9) / .6), 'buka': .07}; k1, k2 = halus((t - 2.45) / .5), halus((t - 3.05) / .28); u = max(0, t - 3.05); lari_ = run((.12 + u * 1.75) % 1); q = aduk(a, JONGKOK, k1) if k2 <= 0 else aduk(JONGKOK, lari_, k2); return q, (3.7 * (u - .16 * (1 - math.exp(-u / .16))) if u else 0) - .06 * k1 * (1 - k2)
C_ = CAM.data; C_.type = 'PERSP'; C_.sensor_width = 36; C_.dof.use_dof = True; C_.dof.aperture_fstop = 4.0
S.render.resolution_x, S.render.resolution_y = LB_, round(LB_ / 2.2 / 2) * 2; S.render.film_transparent = False; S.cycles.samples = SP; S.cycles.max_bounces = 4; S.cycles.volume_bounces = 0; S.cycles.adaptive_threshold = .08; S.cycles.volume_step_rate = 6; S.view_settings.exposure = .25; S.render.use_persistent_data = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGB'
LAMPU = {o.name for o in S.objects if o.type == 'LIGHT'}; HD = 1.18; isi = light('AREA', (2.6, -1.6, 2.6), (.62, .80, 1), 34, 2.2); isi.rotation_euler = (Vector((-3.0, 2.2, -1.9))).to_track_quat('-Z', 'Y').to_euler(); hangat = light('AREA', (1.9, 2.6, 1.3), (1, .60, .28), 26, 1.0); hangat.rotation_euler = (Vector((-2.4, -2.0, -.4))).to_track_quat('-Z', 'Y').to_euler(); LAMPU |= {isi.name, hangat.name}; ar = Vector((math.cos(HD), math.sin(HD)))
for nomor, t in enumerate(WKT):
    t0 = time.time(); RG = []; q, jauh = langkah(t); sx, sy = -.46 + ar.x * jauh, .62 + ar.y * jauh; r_ = sari(q); pasang(r_, sx, sy, .80 + (HD - .80) * halus((t - 2.5) / .7)); RG.append(r_)
    for i, (x, y, v, f0) in enumerate(((.10, 4.7, .78, 0), (-.85, 5.3, .84, .37), (-1.75, 4.9, .80, .71))): r_ = tuyul((t * 1.9 + f0) % 1, 'lari'); pasang(r_, x + t * v, y + t * .12, .15, 1.15); RG.append(r_)
    for o in [o for o in S.objects if o.type == 'LIGHT' and o.name not in LAMPU]: bpy.data.objects.remove(o) # lampu studio milik tokoh: tidak dipakai di dunia ini
    for o, x, y, z, f, k in KN_: o.location = (x + .35 * math.sin(t * k + f), y + .3 * math.cos(t * k * .8 + f), z + .18 * math.sin(t * k * 1.3 + f * 2)); s__ = .013 * (.35 + .65 * max(0, math.sin(t * 2.2 * k + f * 3))); o.scale = (s__,) * 3
    m = halus(t / 4.6); k = halus((t - 3.05) / 1.2); c0 = Vector((.98 - .42 * m, -2.75 + 1.15 * m + 1.0 * k, .98 + .10 * m)); tg = Vector((.32 + .25 * k, 6.0, 1.10 + .015 * math.sin(t * 1.3))); CAM.location = c0; CAM.rotation_euler = ((tg - c0).to_track_quat('-Z', 'Y').to_matrix() @ Matrix.Rotation(d2(-1.2 + 1.6 * m), 3, 'Z')).to_euler(); C_.lens = 36 - 3 * k; C_.dof.focus_distance = max(2.2, (Vector((sx, sy, 1.1)) - c0).length)
    S.render.filepath = f'{KELUAR}{round(t * 1000):05d}.png'; t1 = time.time(); bpy.ops.render.render(write_still=True); print(f'BINGKAI {t:.3f} rakit {t1 - t0:.1f} gambar {time.time() - t1:.1f}', flush=True)
    for r_ in RG:
        for o in r_.o: me = o.data; bpy.data.objects.remove(o); me.users == 0 and hasattr(me, 'vertices') and bpy.data.meshes.remove(me)
