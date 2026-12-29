"""Bentuk tokoh tiap gambar disimpan ringkas (±2 MB per gambar, bukan 11 MB), lalu dibangun kembali satu per satu supaya memori laptop cukup."""
import bpy, bmesh, lzma, pickle, hashlib, numpy as np
from mathutils import Matrix
Q = 131072. # lebih kasar dari ini membuat segitiga mungil gepeng dan kulit berbintik
class Tulis:
    def __init__(s): s.A = {}; s.F = {}
    def arr(s, a): # larik yang sama persis hanya disimpan sekali
        a = np.ascontiguousarray(a); k = hashlib.md5(a.tobytes() + str((a.dtype, a.shape)).encode()).hexdigest()
        if k not in s.A:
            b = a.reshape(len(a), -1); d = b.copy(); d[1:] = b[1:] - b[:-1]; s.A[k] = (str(a.dtype), a.shape, lzma.compress(np.frombuffer(d.T.tobytes(), np.uint8).reshape(-1, a.itemsize).T.tobytes(), preset=4)) # selisih antartitik, bait dipisah
        return k
    def tambah(s, nama, objs):
        bpy.context.view_layer.update(); L = []
        for o in objs:
            d = o.data; assert not o.modifiers and len(o.material_slots) <= 1, o.name
            q = dict(t=o.type, m=[list(r) for r in o.matrix_world], b=o.material_slots[0].name if o.material_slots else None)
            if o.type == 'MESH' and ('warna' not in d.attributes or nama[0] == 'U'): # segitiga mungil gepeng membuat kulit berbintik: titik yang nyaris berimpit disatukan
                bm = bmesh.new(); bm.from_mesh(d); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=4e-4); bm.to_mesh(d); bm.free(); d.update()
            if o.type == 'MESH':
                n = len(d.vertices); P = np.zeros(n * 3, np.float32); d.vertices.foreach_get('co', P); q['P'] = s.arr(np.round(P.reshape(-1, 3) * Q).astype(np.int32)); lt = np.zeros(len(d.polygons), np.int32); d.polygons.foreach_get('loop_total', lt); lv = np.zeros(len(d.loops), np.int32); d.loops.foreach_get('vertex_index', lv); q['F'] = s.arr(lv.reshape(-1, lt[0]) if len(lt) and (lt == lt[0]).all() else lv); q['T'] = s.arr(lt); sm = np.zeros(len(lt), bool); d.polygons.foreach_get('use_smooth', sm); q['S'] = s.arr(sm.astype(np.int8)); q['X'] = {}
                for a in d.attributes:
                    if a.name.startswith('.') or a.name in ('position', 'sharp_face', 'material_index'): continue
                    k = {'FLOAT_COLOR': ('color', 4), 'FLOAT2': ('vector', 2), 'FLOAT_VECTOR': ('vector', 3), 'FLOAT': ('value', 1)}[a.data_type]; v = np.zeros(len(a.data) * k[1], np.float32); a.data.foreach_get(k[0], v); q['X'][a.name] = (a.data_type, a.domain, *k, s.arr(np.round(v.reshape(-1, k[1]) * 4096).astype(np.int32)))
            else:
                assert all(z.type == 'POLY' for z in d.splines); q['N'] = [len(z.points) for z in d.splines]; q['P'] = s.arr(np.round(np.array([[*p.co[:3], p.radius] for z in d.splines for p in z.points]) * Q).astype(np.int32)); q['K'] = {k: getattr(d, k) for k in ('dimensions', 'bevel_depth', 'bevel_resolution', 'resolution_u', 'fill_mode', 'use_fill_caps')}
            L.append(q)
        s.F[nama] = L
    def simpan(s, p): pickle.dump((s.A, s.F), open(p, 'wb'))
class Baca:
    def __init__(s, *ps):
        s.A, s.F, s.c = {}, {}, {}
        for p in ps: a, f = pickle.load(open(p, 'rb')); s.A.update(a); s.F.update(f)
    def arr(s, k): dt, sh, z = s.A[k]; it = np.dtype(dt).itemsize; b = np.frombuffer(lzma.decompress(z), np.uint8).reshape(it, -1).T.tobytes(); n = sh[0]; d = np.frombuffer(b, dt).reshape(-1, n).T; return np.cumsum(d, 0, dtype=dt).reshape(sh)
    def bangun(s, nama):
        c = bpy.data.collections.new(nama)
        for q in s.F[nama]:
            if q['t'] == 'MESH':
                P = s.arr(q['P']).astype(np.float32) / Q; lv = s.arr(q['F']).ravel(); lt = s.arr(q['T']); d = bpy.data.meshes.new('pk'); d.vertices.add(len(P)); d.vertices.foreach_set('co', P.ravel()); d.loops.add(len(lv)); d.loops.foreach_set('vertex_index', lv); d.polygons.add(len(lt)); d.polygons.foreach_set('loop_start', np.cumsum(lt) - lt); d.update(calc_edges=True); d.polygons.foreach_set('use_smooth', s.arr(q['S']).astype(bool))
                for nm, (ty, dm, f, w, k) in q['X'].items(): a = d.attributes.new(nm, ty, dm); a.data.foreach_set(f, (s.arr(k).astype(np.float32) / 4096).ravel())
                d.update()
            else:
                d = bpy.data.curves.new('pk', 'CURVE'); P = s.arr(q['P']) / (Q); i = 0; [setattr(d, k, v) for k, v in q['K'].items()]
                for n in q['N']: z = d.splines.new('POLY'); z.points.add(n - 1); z.points.foreach_set('co', np.c_[P[i:i + n, :3], np.ones(n)].astype(np.float32).ravel()); z.points.foreach_set('radius', P[i:i + n, 3].astype(np.float32)); i += n
            q['b'] and d.materials.append(bpy.data.materials[q['b']]); o = bpy.data.objects.new('pk', d); o.matrix_world = Matrix(q['m']); c.objects.link(o)
        return c
def buang(c):
    for o in list(c.objects): d = o.data; bpy.data.objects.remove(o); (bpy.data.meshes if isinstance(d, bpy.types.Mesh) else bpy.data.curves).remove(d)
    bpy.data.collections.remove(c)
