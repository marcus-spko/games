"""Uji adegan sinematik: satu dunia 3D utuh, tokoh, kabut, dan cahaya dalam satu gambar. python3 sinema_uji.py [detik] [lebar] [spp]"""
import sys; A = sys.argv[1:]; sys.argv = ['x']
from dunia import *
import tokoh as TK
from tokoh import *
DT = float(A[0]) if A else 0; LB_ = int(A[1]) if len(A) > 1 else 640; SP = int(A[2]) if len(A) > 2 else 48; KELUAR = A[3] if len(A) > 3 else '/tmp/sin/a.png'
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
HALUS[0] = .5; pasang(sari({**diam((.1 + DT * .3) % 1), 'wind': .55}), -.50, .62, 1.32)
for i, (x, y) in enumerate(((1.15, 5.6), (1.95, 6.3), (.55, 6.6))): pasang(tuyul((DT * 2.6 + i * .37) % 1, 'lari'), x + DT * .5, y, .25, 1.05)
C_ = CAM.data; C_.type = 'PERSP'; C_.lens = 34; C_.sensor_width = 36; C_.dof.use_dof = True; C_.dof.aperture_fstop = 1.7; C_.dof.focus_distance = 3.6; c0 = Vector((.75 - DT * .16, -2.75 + DT * .22, .74 + DT * .03)); tg = Vector((.12, 6.0, 1.42)); CAM.location = c0; CAM.rotation_euler = (tg - c0).to_track_quat('-Z', 'Y').to_euler()
S.render.resolution_x, S.render.resolution_y = LB_, round(LB_ / 2.2); S.render.film_transparent = False; S.cycles.samples = SP; S.cycles.max_bounces = 5; S.cycles.volume_bounces = 0; S.cycles.adaptive_threshold = .06; S.cycles.volume_step_rate = 4; S.view_settings.exposure = .15; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGB'; S.render.filepath = KELUAR; t = time.time(); bpy.ops.render.render(write_still=True); print('RENDER', round(time.time() - t, 1), 'dtk', len(S.objects), 'benda', flush=True)
