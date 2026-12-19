# mwg_build.py: pustaka kecil untuk membuat tokoh Benteng Samurai di Blender 5.x.
# Arah: depan = -Y (jadi +Z di glTF/Three.js), atas = +Z, kaki di z = 0.
# Setiap bagian diberi tebal garis tepi ('ol'); finish() membuat cangkang hitam terbalik,
# menggabungkan bagian menjadi satu objek per grup, lalu mengekspor .glb ke folder models.
import bpy, bmesh, math, os
from mathutils import Vector, Matrix

ROOT = r'C:\Users\marcu\Downloads\MW Games'
MODELS = os.path.join(ROOT, 'models')
OLC = (0.012, 0.006, 0.008, 1.0)


def lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def mat(hexcol, rough=0.55):
    name = 'C_' + hexcol.lstrip('#').lower()
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    col = (*[lin(int(hexcol[i:i + 2], 16) / 255) for i in (1, 3, 5)], 1.0)
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = col; b.inputs['Roughness'].default_value = rough
    m.diffuse_color = col
    return m


def outline_mat():
    m = bpy.data.materials.get('OUTLINE') or bpy.data.materials.new('OUTLINE')
    m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = OLC
    m.diffuse_color = OLC; m.use_backface_culling = True
    return m


# ---------- bentuk dasar (bmesh) ----------
def sphere(r, u=16, v=10):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r); return bm


def cone(r1, r2, h, seg=16):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=h); return bm


def box():
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); return bm


def hemi(r, zcut, u=20, v=12):
    bm = sphere(r, u, v); bmesh.ops.delete(bm, geom=[x for x in bm.verts if x.co.z < zcut], context='VERTS'); return bm


def tube(pts, radii, seg=8, ref=(0, 1, 0), cap=True):
    bm = bmesh.new(); rings = []; ref = Vector(ref)
    for i, (p, r) in enumerate(zip(pts, radii)):
        p = Vector(p); t = (Vector(pts[min(i + 1, len(pts) - 1)]) - Vector(pts[max(i - 1, 0)])).normalized()
        u = t.cross(ref).normalized(); w = t.cross(u).normalized()
        rings.append([bm.verts.new(p + r * (math.cos(2 * math.pi * k / seg) * u + math.sin(2 * math.pi * k / seg) * w)) for k in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for k in range(seg): bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    if cap: bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm


def aim(d):
    return Vector((0, 0, 1)).rotation_difference(Vector(d).normalized()).to_euler()


def arc(cx, cz, rad, a0, a1, n, y=0.0):
    """titik-titik busur di bidang XZ (sudut dalam radian, 0 = arah +X)"""
    return [(cx + rad * math.cos(a0 + (a1 - a0) * i / (n - 1)), y, cz + rad * math.sin(a0 + (a1 - a0) * i / (n - 1))) for i in range(n)]


# ---------- pembuat satu model ----------
class Builder:
    def __init__(self, name):
        self.name = name
        c = bpy.data.collections.get(name)
        if c:
            for ob in list(c.objects): bpy.data.objects.remove(ob, do_unlink=True)
        else:
            c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
        self.c = c; self.parts = []

    def add(self, name, bm, color, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True, ol=0.04, group=None):
        me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = smooth
        me.materials.append(mat(color) if isinstance(color, str) else color)
        ob = bpy.data.objects.new(name, me); self.c.objects.link(ob)
        ob.location = loc; ob.rotation_euler = rot; ob.scale = scale
        ob['ol'] = ol; ob['group'] = group or self.name; self.parts.append(ob); return ob

    # wajah di bola kepala (pusat HC, jari-jari R); depan = -Y
    def face(self, HC, R, z, dx=0.125, r=0.085, look=0.25, brow='determined', mouth='line', eye_ol=0.012, group=None):
        hc = Vector(HC)
        def surf(x, zz):
            dz = zz - hc.z; return hc.y - math.sqrt(max(R * R - x * x - dz * dz, 0.0))
        tilt = {'determined': 0.32, 'angry': 0.5, 'calm': 0.0, 'worried': -0.32}
        for sx in (-1, 1):
            x = sx * dx; y = surf(x, z)
            self.add(f'eye_{sx}', sphere(r, 12, 8), '#ffffff', (hc.x + x, y + r * 0.15, z), scale=(1, 0.6, 1.15), ol=eye_ol, group=group)
            self.add(f'pupil_{sx}', sphere(r * 0.5, 10, 6), '#141418', (hc.x + x * 0.97, y - r * 0.33, z + r * look), scale=(1, 0.6, 1.1), ol=0, group=group)
            self.add(f'glint_{sx}', sphere(r * 0.17, 6, 4), '#ffffff', (hc.x + x * 0.97 + r * 0.16, y - r * 0.6, z + r * (look + 0.2)), ol=0, group=group)
            if brow:
                bz = z + r * 1.05
                self.add(f'brow_{sx}', box(), '#141418', (hc.x + x * 0.98, surf(x, bz) - 0.012, bz), rot=(0, -sx * tilt[brow], 0),
                         scale=(r * 1.4, 0.03, r * 0.38), smooth=False, ol=0, group=group)
        if mouth == 'line':
            mz = z - 0.105
            self.add('mouth', box(), '#141418', (hc.x, surf(0, mz) - 0.006, mz), scale=(0.075, 0.02, 0.022), smooth=False, ol=0, group=group)
        return surf

    def finish(self, slot=0.0, export=True, pivots=None):
        """pivots: {nama_grup: (x, y, z)} titik sendi; mesh grup itu digeser agar titik asalnya di sendi
        (posisi node glTF = sendi), sehingga game bisa memutar bagian itu di sekitar sendinya."""
        pivots = pivots or {}
        bpy.context.view_layer.update()  # pastikan posisi/rotasi/skala objek baru sudah dihitung (matrix_world)
        groups = {}
        for ob in self.parts: groups.setdefault(ob['group'], []).append(ob)
        out = []
        for gname, objs in groups.items():
            bm_all = bmesh.new()
            for ob in objs:
                t = ob['ol']
                if t <= 0: continue
                bm = bmesh.new(); bm.from_mesh(ob.data); bm.transform(ob.matrix_basis); bm.normal_update()
                for v in bm.verts: v.co += v.normal * t
                bmesh.ops.reverse_faces(bm, faces=bm.faces)
                tmp = bpy.data.meshes.new('tmp'); bm.to_mesh(tmp); bm.free(); bm_all.from_mesh(tmp); bpy.data.meshes.remove(tmp)
            ol_me = bpy.data.meshes.new(gname + '_outline'); bm_all.to_mesh(ol_me); bm_all.free()
            for p in ol_me.polygons: p.use_smooth = True
            ol_me.materials.append(outline_mat())
            ol_ob = bpy.data.objects.new(gname + '_outline', ol_me); self.c.objects.link(ol_ob)
            target = objs[0]
            if len(objs) > 1:
                with bpy.context.temp_override(active_object=target, selected_editable_objects=objs, selected_objects=objs):
                    bpy.ops.object.join()
            with bpy.context.temp_override(active_object=target, selected_editable_objects=[target], selected_objects=[target]):
                bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
            target.name = gname; target.data.name = gname
            pv = Vector(pivots.get(gname, (0, 0, 0)))
            for o in (target, ol_ob):
                o.data.transform(Matrix.Translation(-pv)); o['pivot'] = list(pv)
            out += [target, ol_ob]
        info = {}
        for o in out: info[o.name] = sum(len(p.vertices) - 2 for p in o.data.polygons)
        if export:
            os.makedirs(MODELS, exist_ok=True)
            for o in bpy.context.view_layer.objects: o.select_set(False)
            for o in out: o.location = Vector(o['pivot']); o.select_set(True)
            bpy.context.view_layer.objects.active = out[0]
            path = os.path.join(MODELS, self.name.lower() + '.glb')
            bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                                      export_materials='EXPORT', export_normals=True, export_texcoords=False, export_cameras=False, export_lights=False)
            for o in out: o.select_set(False)
            info['_glb_bytes'] = os.path.getsize(path)
        for o in out: o.location = Vector(o['pivot']) + Vector((slot, 0, 0))
        return info


def save():
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, 'benteng-samurai.blend'))
