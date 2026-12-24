"""Kejar Tuyul: alat bersama. Memakai ulang bahan & bangunan dari ../ronda/desa.py, ditambah pembuat bentuk organik (SDF) dan perender gambar tembus latar."""
import os, sys, math, time, random
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); src = open(HERE + '/../ronda/desa.py').read()
a, b, c = src.index('# ---------- tanah & jalan'), src.index('# ---------- bangunan'), src.index('# ---------- susunan')
exec(src[:a].replace("sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.modules['desa'] = sys.modules[__name__]", ''), globals())
def gz(x, y): return 0
def road_d(x, y): return 9
exec(src[b:c], globals())
OUT = '/home/claude/kt'; os.makedirs(OUT, exist_ok=True)
from skimage.measure import marching_cubes
def cap(a, b, r1, r2=None): return ('c', np.array(a, float), np.array(b, float), r1, r1 if r2 is None else r2)
def ell(c, r): return ('e', np.array(c, float), np.array(r, float))
HALUS = [1.0] # pengali kerapatan jala; < 1 = lebih halus (untuk gambar dekat)
def sdf(prims, k=.03, res=.014, pad=.06):
    """gabungan halus kapsul/elips → jala mulus"""
    res = res * HALUS[0]; lo, hi = np.full(3, 9.), np.full(3, -9.)
    for p in prims:
        if p[0] == 'c': r = max(p[3], p[4]); lo = np.minimum(lo, np.minimum(p[1], p[2]) - r); hi = np.maximum(hi, np.maximum(p[1], p[2]) + r)
        else: lo = np.minimum(lo, p[1] - p[2]); hi = np.maximum(hi, p[1] + p[2])
    lo -= pad; hi += pad; ax = [np.arange(lo[i], hi[i], res) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(np.float32); D = None
    for p in prims:
        if p[0] == 'c':
            ab = p[2] - p[1]; t = np.clip(((G - p[1]) @ ab) / max(1e-9, ab @ ab), 0, 1); d = np.linalg.norm(G - p[1] - t[..., None] * ab, axis=-1) - (p[3] + (p[4] - p[3]) * t)
        else: q = np.linalg.norm((G - p[1]) / p[2], axis=-1); d = (q - 1) * p[2].min()
        if D is None: D = d
        else: h = np.clip(.5 + .5 * (D - d) / k, 0, 1); D = D * (1 - h) + d * h - k * h * (1 - h)
    v, f, _, _ = marching_cubes(D, 0, spacing=(res,) * 3); me = bpy.data.meshes.new('sdf'); me.from_pydata((v + lo).tolist(), [], f[:, ::-1].tolist()); me.update(); me.shade_smooth(); return me
def strip(P, W, up=(0, 1, 0)):
    """pita kain: titik tengah P, lebar W"""
    vv, ff = [], []; up = Vector(up)
    for i, (p, w) in enumerate(zip(P, W)): p = Vector(p); vv += [p - up * w, p + up * w]; ff += [(2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i)] if i else []
    me = bpy.data.meshes.new('pita'); me.from_pydata([tuple(q) for q in vv], [], ff); me.update(); me.shade_smooth(); return me
class Rig:
    """satu tokoh dalam satu pose; semua bagian diputar menghadap agak ke kamera"""
    def __init__(s, yaw=-.45): s.o = []; s.m = Matrix.Rotation(yaw, 4, 'Z')
    def __call__(s, me, m, M=None):
        if not me.materials: me.materials.append(m)
        o = bpy.data.objects.new('t', me); S.collection.objects.link(o); o.matrix_world = s.m @ (M or Matrix()); s.o.append(o); return o
    def clear(s):
        for o in s.o: me = o.data; bpy.data.objects.remove(o); me.users == 0 and (bpy.data.curves if isinstance(me, bpy.types.Curve) else bpy.data.meshes).remove(me)
CAM = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); S.collection.objects.link(CAM); S.camera = CAM; CAM.data.type = 'ORTHO'; CAM.data.clip_end = 400
def shoot(name, x0, x1, z0, z1, ppu, spp=40, pitch=7, solid=False, fmt='PNG'):
    w, h = x1 - x0, z1 - z0; S.render.resolution_x, S.render.resolution_y = round(w * ppu), round(h * ppu); CAM.data.ortho_scale = max(w, h); p = math.radians(pitch); c = Vector(((x0 + x1) / 2, 0, (z0 + z1) / 2)); CAM.rotation_euler = (math.pi / 2 - p, 0, 0); CAM.location = c + Vector((0, -math.cos(p), math.sin(p))) * 120
    S.render.film_transparent = not solid; S.cycles.samples = spp; CAM.data.shift_x = CAM.data.shift_y = 0; S.render.image_settings.file_format = fmt; S.render.image_settings.color_mode = 'RGBA' if fmt == 'PNG' else 'RGB'; S.render.filepath = f'{OUT}/{name}'; os.makedirs(os.path.dirname(S.render.filepath), exist_ok=True); t = time.time(); bpy.ops.render.render(write_still=True); return time.time() - t
S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 2; S.cycles.sample_clamp_indirect = 3; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = .03; S.render.use_persistent_data = False
S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .6
W = bpy.data.worlds.new('w'); S.world = W; W.use_nodes = True; BG = W.node_tree.nodes['Background']; BG.inputs[0].default_value = (.10, .22, .34, 1); BG.inputs[1].default_value = .55
def sun(rx, rz, col, e, ang=.05): o = light('SUN', (0, 0, 30), col, e); o.data.angle = ang; o.rotation_euler = (math.radians(rx), 0, math.radians(rz)); return o
def area(loc, tgt, col, e, size): o = light('AREA', loc, col, e); o.data.size = size; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def layar(P, box, pitch): # titik 3D → koordinat gambar (satuan dunia, x dari tengah kotak, z dari kaki)
    p = math.radians(pitch); zc = (box[2] + box[3]) / 2; return [round(P[0] - (box[0] + box[1]) / 2, 4), round((P[2] - zc) * math.cos(p) + P[1] * math.sin(p) + zc, 4)]
