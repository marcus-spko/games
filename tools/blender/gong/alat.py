"""The Silent Gong, contoh gambar 3D: alat bersama. Sumbu rancangan: x kanan, y atas, z ke arah kamera (sama seperti di game)."""
import bpy, os, math, time, random, sys, numpy as np
from mathutils import Vector, Matrix
from skimage.measure import marching_cubes
import fast_simplification as fs
_s = open(os.path.dirname(os.path.abspath(__file__)) + '/../juragan/tokoh.py').read(); exec(_s[_s.index('def ell('):_s.index('hx = lambda')].replace('import', '#') if 0 else "A = lambda *v: np.array(v, np.float32)\n" + _s[_s.index('def ell('):_s.index('def grid(')])
HEMAT = float(os.environ.get('HEMAT', 1)); OUT = os.environ.get('OUT', '/tmp/gg'); os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.use_denoising = True
KE = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], np.float64) # rancangan → Blender
def ke(p): return np.asarray(p, np.float64) @ KE.T
lin = lambda c: tuple(((int(c[i:i + 2], 16) / 255) / 12.92 if int(c[i:i + 2], 16) / 255 <= .04045 else ((int(c[i:i + 2], 16) / 255 + .055) / 1.055) ** 2.4) for i in (1, 3, 5)) + (1,)
# ---------- jala dari rumus jarak, beserta bobot tulang ----------
def kisi(lo, hi, h): n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]; return np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3).astype(np.float32), n
RES = 1.
BATAS = [A(-1.2, -.3, -1.6), A(1.2, 2.4, 1.6)]
def permukaan(f, res=.012, muka=None):
    res = res * RES; H = .04; g, n = kisi(BATAS[0], BATAS[1], H); dk = np.concatenate([f(c) for c in np.array_split(g, 8)]).reshape(n); nz = np.argwhere(dk < .05); a0, a1 = np.maximum(nz.min(0) - 1, 0), np.minimum(nz.max(0) + 1, n - 1); lo = BATAS[0] + a0 * H; hi = BATAS[0] + a1 * H; nf = np.ceil((hi - lo) / res).astype(int) + 1 # hanya sel di dekat permukaan yang dihitung halus
    ci = [np.clip(np.round(np.arange(nf[k]) * res / H).astype(int) + a0[k], 0, n[k] - 1) for k in range(3)]; d = dk[np.ix_(*ci)].astype(np.float32); m = np.abs(d) < .05; ix = np.nonzero(m); w = np.empty(len(ix[0]), np.float32); st = 400000
    for k in range(0, len(w), st): w[k:k + st] = f(np.stack([lo[q] + ix[q][k:k + st] * res for q in range(3)], 1).astype(np.float32))
    d[ix] = w
    v, t, _, _ = marching_cubes(d, 0, spacing=(res,) * 3); v = (v + lo).astype(np.float32); t = t.astype(np.int32)
    muka = muka and int(muka * HEMAT)
    if muka and len(t) > muka: v, t = fs.simplify(v, t, target_count=muka, agg=2)
    v = v.astype(np.float32)
    for _ in range(2): # tarik titik kembali ke permukaan sebenarnya
        N = normal(f, v); v = v - N * np.clip(f(v), -.02, .02)[:, None]
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; w = (np.cross(b - a, c - a) * N[t].mean(1)).sum(1) < 0; t[w] = t[w][:, ::-1]; return v, t
def normal(f, v, e=2e-3): N = np.stack([f(v + e * A(*np.eye(3)[i])) - f(v - e * A(*np.eye(3)[i])) for i in range(3)], 1); return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
TULANG = {} # nama → (pangkal, ujung, induk)
def bobot(v, L, k=.035): # pengaruh tulang dari jarak ke ruas tulang; L = daftar nama
    D = np.stack([cap(TULANG[n][0], TULANG[n][1], 0)(v) for n in L], 1); D = D - D.min(1, keepdims=True); W = np.exp(-(D / k) ** 1.0); W[W < .04] = 0; return W / W.sum(1, keepdims=True)
OBJ = []
def benda(nama, v, t, m, tul, k=.035, halus=True, W=None):
    me = bpy.data.meshes.new(nama); me.from_pydata(ke(v).tolist(), [], t.tolist() if hasattr(t, "tolist") else [tuple(int(i) for i in q) for q in t]); me.update()
    if halus: me.shade_smooth()
    me.materials.append(getattr(m, "m", m)); o = bpy.data.objects.new(nama, me); S.collection.objects.link(o)
    if tul:
        L = tul if isinstance(tul, (list, tuple)) else [tul]; W = bobot(np.asarray(v), L, k) if W is None else W
        for j, n in enumerate(L):
            g = o.vertex_groups.new(name=n)
            for i in np.nonzero(W[:, j])[0]: g.add([int(i)], float(W[i, j]), 'REPLACE')
    OBJ.append(o); return o
def bentuk(nama, f, m, tul, res=.012, muka=None, k=.035): v, t = permukaan(f, res, muka); return benda(nama, v, t, m, tul, k)
def rangka(nama='rangka'):
    a = bpy.data.armatures.new(nama); o = bpy.data.objects.new(nama, a); S.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT')
    for n, (p, q, ind) in TULANG.items():
        b = a.edit_bones.new(n); b.head = ke(p).tolist(); b.tail = ke(q).tolist(); b.use_deform = True
        if ind: b.parent = a.edit_bones[ind]
    bpy.ops.object.mode_set(mode='OBJECT'); return o
# ---------- bahan ----------
class B:
    """bahan bertumpuk: warna dasar + variasi + relief; dipakai untuk render dan dipanggang ke gambar"""
    def __init__(s, nama, rough=.7, metal=0, spec=.4): s.m = bpy.data.materials.new(nama); s.m.use_nodes = True; s.N, s.L = s.m.node_tree.nodes, s.m.node_tree.links; s.b = s.N['Principled BSDF']; s.b.inputs['Roughness'].default_value = rough; s.b.inputs['Metallic'].default_value = metal; s.b.inputs['Specular IOR Level'].default_value = spec; s.tc = s.n('TexCoord'); s.h = None; s.c = None
    def n(s, t, **k):
        o = s.N.new('ShaderNode' + t)
        for a, v in k.items():
            if a in [i.name.replace(' ', '_') for i in o.inputs]: o.inputs[a.replace('_', ' ')].default_value = v
            else: setattr(o, a, v)
        return o
    def koor(s, sc=(1, 1, 1), rot=(0, 0, 0), jenis='Object'): m = s.n('Mapping'); m.inputs['Scale'].default_value = sc; m.inputs['Rotation'].default_value = rot; s.L.new(s.tc.outputs[jenis], m.inputs[0]); return m.outputs[0]
    def bising(s, sc=6, det=5, kasar=.55, vek=None, dist=0): t = s.n('TexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = det; t.inputs['Roughness'].default_value = kasar; t.inputs['Distortion'].default_value = dist; s.L.new(vek or s.koor(), t.inputs['Vector']); return t.outputs[0]
    def ombak(s, sc=6, dist=2, arah='X', vek=None, det=2): t = s.n('TexWave'); t.bands_direction = arah; t.inputs['Scale'].default_value = sc; t.inputs['Distortion'].default_value = dist; t.inputs['Detail'].default_value = det; s.L.new(vek or s.koor(), t.inputs['Vector']); return t.outputs[1]
    def sel(s, sc=6, vek=None, fitur='F1'): t = s.n('TexVoronoi'); t.feature = fitur; t.inputs['Scale'].default_value = sc; s.L.new(vek or s.koor(), t.inputs['Vector']); return t.outputs[0]
    def peta(s, f, a, b, c=0., d=1.): r = s.n('MapRange'); r.clamp = True; s.L.new(f, r.inputs[0]); [r.inputs[i].__setattr__('default_value', v) for i, v in ((1, a), (2, b), (3, c), (4, d))]; return r.outputs[0]
    def hit(s, op, a, b=None): m = s.n('Math'); m.operation = op; [s.L.new(x, m.inputs[i]) if hasattr(x, 'is_linked') else m.inputs[i].__setattr__('default_value', x) for i, x in enumerate((a, b)) if x is not None]; return m.outputs[0]
    def camp(s, a, b, f, mode='MIX'): m = s.n('Mix'); m.data_type = 'RGBA'; m.blend_type = mode; [s.L.new(x, m.inputs[i]) if hasattr(x, 'is_linked') else m.inputs[i].__setattr__('default_value', x) for i, x in ((0, f), (6, a), (7, b))]; return m.outputs[2]
    def warna(s, c): s.c = c; s.L.new(c, s.b.inputs['Base Color']) if hasattr(c, 'is_linked') else s.b.inputs['Base Color'].__setattr__('default_value', c); return s
    def lapis(s, c, f): return s.warna(s.camp(s.c, c, f))
    def kasar(s, f): s.L.new(f, s.b.inputs['Roughness']); return s
    def relief(s, f, kuat=.3, jarak=.01): bp = s.n('Bump'); bp.inputs['Strength'].default_value = kuat; bp.inputs['Distance'].default_value = jarak; s.L.new(f, bp.inputs['Height']); s.h and s.L.new(s.h, bp.inputs['Normal']); s.h = bp.outputs[0]; s.L.new(s.h, s.b.inputs['Normal']); return s
    def nyala(s, c, e): s.b.inputs['Emission Color'].default_value = c; s.b.inputs['Emission Strength'].default_value = e; return s
    def celah(s, j=.05): a = s.n('AmbientOcclusion'); a.samples = 8; a.inputs['Distance'].default_value = j; return a.outputs[1]
    def tepi(s): g = s.n('NewGeometry'); return g.outputs['Pointiness']
    def tinggi(s): x = s.n('SeparateXYZ'); s.L.new(s.tc.outputs['Object'], x.inputs[0]); return x.outputs[2]
def cahaya(jenis, p, warna, e, uk=.2, ke_=None):
    l = bpy.data.lights.new('l', jenis); l.energy = e; l.color = warna; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = ke(p).tolist()
    if jenis == 'SUN': l.angle = uk
    elif jenis == 'AREA': l.size = uk
    else: l.shadow_soft_size = uk
    if ke_ is not None: o.rotation_euler = (Vector(ke(ke_)) - Vector(ke(p))).to_track_quat('-Z', 'Y').to_euler()
    return o
def kamera(p, l, fov=30): c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); S.collection.objects.link(o); c.angle_y = math.radians(fov); c.sensor_fit = 'VERTICAL'; o.location = ke(p).tolist(); o.rotation_euler = (Vector(ke(l)) - Vector(ke(p))).to_track_quat('-Z', 'Y').to_euler(); S.camera = o; return o
def langit(c, e): w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*c, 1); w.node_tree.nodes['Background'].inputs[1].default_value = e
def potret(nama, w=700, h=700, spp=24, tr='AgX', ev=0): S.render.resolution_x, S.render.resolution_y = w, h; S.cycles.samples = spp; S.view_settings.view_transform = tr; S.view_settings.exposure = ev; S.render.filepath = f'{OUT}/{nama}'; S.render.image_settings.file_format = 'JPEG' if nama.endswith('jpg') else 'PNG'; t = time.time(); bpy.ops.render.render(write_still=True); print(nama, round(time.time() - t, 1), 'dtk', flush=True)
# ---------- panggang ----------
def satukan(L, nama):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.join(); L[0].name = nama; return L[0]
def uv(o, sudut=66, jarak=.004, nama='UVMap'):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; u = o.data.uv_layers.get(nama) or o.data.uv_layers.new(name=nama); o.data.uv_layers.active = u; u.active_render = True; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(sudut), island_margin=jarak, area_weight=0, correct_aspect=True, scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT')
def panggang(o, jenis, uk, spp=16, margin=6, terang=True, nama=None, warnaSaja=False):
    im = bpy.data.images.new(nama or jenis, uk, uk, float_buffer=jenis not in ('DIFFUSE', 'ROUGHNESS') or terang); im.colorspace_settings.name = 'Non-Color' if jenis in ('NORMAL', 'ROUGHNESS', 'AO') else 'Linear Rec.709' if im.is_float else 'sRGB'
    for m in {s.material for s in o.material_slots if s.material}:
        N = m.node_tree.nodes; t = N.get('PANGGANG') or N.new('ShaderNodeTexImage'); t.name = 'PANGGANG'; t.image = im; N.active = t; t.select = True
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; S.cycles.samples = spp; S.render.bake.margin = margin; k = {}
    if jenis == 'DIFFUSE': k['pass_filter'] = {'COLOR'}
    t0 = time.time(); bpy.ops.object.bake(type=jenis, use_clear=True, **k); a = np.empty(uk * uk * 4, np.float32); im.pixels.foreach_get(a); print('panggang', nama or jenis, uk, round(time.time() - t0, 1), 'dtk', flush=True); return a.reshape(uk, uk, 4)[::-1, :, :3]
def srgb(x): x = np.clip(x, 0, 1); return np.where(x <= .0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - .055)
def tulis(nama, a, mutu=90):
    import cv2; cv2.imwrite(f'{OUT}/{nama}', (np.clip(a, 0, 1)[..., ::-1] * 255 + .5).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, mutu] if nama.endswith('jpg') else [cv2.IMWRITE_WEBP_QUALITY, mutu] if nama.endswith('webp') else [])
def ekspor(nama, L):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.ops.export_scene.gltf(filepath=f'{OUT}/{nama}', export_format='GLB', use_selection=True, export_materials='NONE', export_yup=True, export_skins=True, export_animations=False, export_texcoords=True, export_normals=True, export_tangents=False, export_def_bones=True, export_morph=True, export_morph_normal=False, export_morph_tangent=False, export_apply=False, export_vertex_color='NONE'); print(nama, os.path.getsize(f'{OUT}/{nama}') // 1024, 'KB', flush=True)

def rampung(nama, o, uk, rg, lain=(), mutu=88, aoJ=.12, ao=.55, pisah=None): # warna + celah gelap, relief, kasar/logam → gambar; lalu GLB berangka
    langit((1, 1, 1), 1); S.world.light_settings.distance = aoJ
    mtl = {m: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value for m in {s.material for s in o.material_slots}}
    for m in mtl: m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0
    c = panggang(o, 'DIFFUSE', uk, 6, terang=False, nama=nama + 'c'); a = panggang(o, 'AO', uk // 2, 24, nama=nama + 'a'); n = panggang(o, 'NORMAL', uk, 4, nama=nama + 'n'); k = panggang(o, 'ROUGHNESS', uk // 2, 2, nama=nama + 'k')
    for m, v in mtl.items(): b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Strength'].default_value = 1; [m.node_tree.links.remove(l) for l in list(b.inputs['Emission Color'].links)]; b.inputs['Emission Color'].default_value = (v, v, v, 1)
    e = panggang(o, 'EMIT', uk // 2, 1, nama=nama + 'e'); import cv2
    a = cv2.GaussianBlur(a, (0, 0), 1.2); np.save(f'{OUT}/{nama}_mentah.npy', np.zeros(1)); tulis(nama + '_c.webp', c if c.max() <= 1.001 and False else srgb(c) if False else c, mutu); tulis(nama + '_n.webp', n, mutu); tulis(nama + '_k.webp', np.stack([a[..., 0], k[..., 0], e[..., 0]], -1), mutu)
    lain = [*lain, *(pisah(o) if pisah else [])]
    for x in [o, *lain]:
        x.parent = rg; md = x.modifiers.new('r', 'ARMATURE'); md.object = rg
        while len(x.data.uv_layers) > 1: x.data.uv_layers.remove(next(l for l in x.data.uv_layers if not l.active_render))
    ekspor(nama + '.glb', [o, *lain, rg])
