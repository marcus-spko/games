# Samurai (penjaga jarak dekat, nyawa tebal): helm merah, tanduk emas, zirah merah, hakama biru tua, katana.
# Diekspor per bagian: Samurai_torso (pinggang), Samurai_head (leher), Samurai_armL / Samurai_armR (bahu; katana ikut lengan kanan).
import bmesh
from mathutils import Vector
import mwg_build as W

PIV = {'Samurai_torso': (0, 0, 0.42), 'Samurai_head': (0, 0, 0.80), 'Samurai_armL': (-0.27, 0, 0.66), 'Samurai_armR': (0.27, 0, 0.68)}
T, H, AL, AR = 'Samurai_torso', 'Samurai_head', 'Samurai_armL', 'Samurai_armR'

def build(slot=0.0):
    b = W.Builder('Samurai')
    b.add('hakama', W.cone(0.40, 0.28, 0.40, 16), '#2f3760', (0, 0, 0.22), smooth=False, group=T)
    for sx in (-1, 1): b.add(f'foot_{sx}', W.box(), '#141418', (sx*0.13, -0.20, 0.035), scale=(0.12, 0.17, 0.07), smooth=False, ol=0.022, group=T)
    b.add('obi', W.cone(0.30, 0.30, 0.06, 16), '#efe4cc', (0, 0, 0.44), smooth=False, ol=0, group=T)
    b.add('do', W.cone(0.29, 0.31, 0.30, 16), '#c43a40', (0, 0, 0.60), smooth=False, group=T)
    for z, r in ((0.54, 0.307), (0.64, 0.317)): b.add(f'band_{int(z*100)}', W.cone(r, r, 0.028, 16), '#f0b632', (0, 0, z), smooth=False, ol=0, group=T)
    for sx in (-1, 1):
        b.add(f'sode_{sx}', W.box(), '#c43a40', (sx*0.40, 0.0, 0.64), rot=(0, sx*0.55, 0), scale=(0.07, 0.30, 0.26), smooth=False, group=T)
        b.add(f'sode_trim_{sx}', W.box(), '#f0b632', (sx*0.455, 0.0, 0.545), rot=(0, sx*0.55, 0), scale=(0.075, 0.31, 0.035), smooth=False, ol=0, group=T)
    b.add('arm_L', W.tube([(-0.27, 0, 0.66), (-0.36, -0.05, 0.55), (-0.38, -0.10, 0.46)], [0.08, 0.075, 0.07]), '#c43a40', group=AL)
    b.add('hand_L', W.sphere(0.085, 10, 6), '#f6cfa4', (-0.38, -0.12, 0.43), group=AL)
    b.add('arm_R', W.tube([(0.27, 0, 0.68), (0.38, -0.06, 0.74), (0.42, -0.12, 0.82)], [0.08, 0.075, 0.07]), '#c43a40', group=AR)
    b.add('hand_R', W.sphere(0.085, 10, 6), '#f6cfa4', (0.43, -0.14, 0.84), group=AR)
    d = Vector((0.30, -0.10, 1.0)).normalized(); hand = Vector((0.43, -0.14, 0.84))
    b.add('tsuka', W.cone(0.032, 0.032, 0.20, 8), '#3b2a3f', hand, rot=W.aim(d), smooth=False, ol=0.022, group=AR)
    b.add('tsuba', W.cone(0.065, 0.065, 0.022, 14), '#f0b632', hand + d*0.11, rot=W.aim(d), smooth=False, ol=0.022, group=AR)
    b.add('blade', W.box(), '#e4ebf3', hand + d*0.46, rot=W.aim(d), scale=(0.028, 0.07, 0.68), smooth=False, ol=0.022, group=AR)
    HC = (0, 0, 1.02); R = 0.34
    b.add('head', W.sphere(R, 20, 14), '#f6cfa4', HC, group=H)
    b.face(HC, R, 1.0, brow='determined', group=H)
    b.add('kabuto', W.hemi(0.375, 0.10), '#e5484d', HC, group=H)
    bm = W.cone(0.47, 0.37, 0.16, 20)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -0.20], context='VERTS')
    b.add('shikoro', bm, '#a8282f', (0, 0.02, 1.06), smooth=False, group=H)
    b.add('crest', W.sphere(0.055, 12, 8), '#f0b632', (0, -0.385, 1.16), scale=(1, 0.5, 1.0), ol=0.022, group=H)
    for sx in (-1, 1):
        pts = [(sx*0.02, -0.39, 1.17), (sx*0.11, -0.40, 1.25), (sx*0.21, -0.39, 1.35), (sx*0.29, -0.37, 1.46), (sx*0.34, -0.35, 1.56)]
        b.add(f'horn_{sx}', W.tube(pts, [0.04, 0.036, 0.03, 0.022, 0.008]), '#f0b632', ol=0.022, group=H)
    return b.finish(slot=slot, pivots=PIV)
