# Pemanah (penjaga jarak jauh, murah): topi caping jerami lebar (jelas dari atas), baju hijau, busur panjang, tabung panah.
# Diekspor per bagian: Pemanah_torso, Pemanah_head (dengan topi), Pemanah_armL (dengan busur), Pemanah_armR.
from mathutils import Vector
import mwg_build as W

PIV = {'Pemanah_torso': (0, 0, 0.40), 'Pemanah_head': (0, 0, 0.78), 'Pemanah_armL': (-0.25, 0, 0.70), 'Pemanah_armR': (0.25, 0, 0.70)}
T, H, AL, AR = 'Pemanah_torso', 'Pemanah_head', 'Pemanah_armL', 'Pemanah_armR'

def build(slot=0.0):
    b = W.Builder('Pemanah')
    b.add('hakama', W.cone(0.36, 0.26, 0.38, 16), '#6b4a2e', (0, 0, 0.21), smooth=False, group=T)
    for sx in (-1, 1): b.add(f'foot_{sx}', W.box(), '#2a1e16', (sx*0.12, -0.18, 0.035), scale=(0.11, 0.16, 0.07), smooth=False, ol=0.022, group=T)
    b.add('obi', W.cone(0.275, 0.275, 0.06, 16), '#e9d9b4', (0, 0, 0.42), smooth=False, ol=0, group=T)
    b.add('kimono', W.cone(0.26, 0.28, 0.30, 16), '#3f9a4f', (0, 0, 0.58), smooth=False, group=T)
    b.add('collar', W.cone(0.20, 0.17, 0.05, 16), '#e9d9b4', (0, 0, 0.745), smooth=False, ol=0, group=T)
    # tali tabung panah melintang di dada + tabung di punggung
    b.add('strap', W.box(), '#5a3a22', (0, -0.02, 0.6), rot=(0, 0.8, 0), scale=(0.05, 0.58, 0.05), smooth=False, ol=0, group=T)
    b.add('quiver', W.cone(0.085, 0.10, 0.5, 10), '#8a5a2e', (0.17, 0.26, 0.78), rot=(-0.35, 0.35, 0), smooth=False, group=T)
    for i, dx in enumerate((-0.04, 0.0, 0.04)):
        top = Vector((0.27 + dx, 0.38, 1.13 + i*0.03))
        b.add(f'arrow_{i}', W.cone(0.012, 0.012, 0.25, 5), '#d9c49a', top - Vector((0.04, 0.05, 0.12)), rot=(-0.35, 0.35, 0), smooth=False, ol=0, group=T)
        b.add(f'fletch_{i}', W.cone(0.045, 0.01, 0.10, 4), '#e0353d', top, rot=(-0.35, 0.35, 0), smooth=False, ol=0.018, group=T)
    # lengan: kiri memegang busur di depan, kanan di samping
    grip = Vector((-0.46, -0.16, 0.72))
    b.add('arm_L', W.tube([(-0.25, 0, 0.70), (-0.36, -0.08, 0.72), (grip.x + 0.03, grip.y + 0.02, grip.z)], [0.075, 0.07, 0.065]), '#3f9a4f', group=AL)
    b.add('hand_L', W.sphere(0.08, 10, 6), '#f6cfa4', grip, group=AL)
    b.add('arm_R', W.tube([(0.25, 0, 0.70), (0.33, -0.04, 0.58), (0.35, -0.08, 0.47)], [0.075, 0.07, 0.065]), '#3f9a4f', group=AR)
    b.add('hand_R', W.sphere(0.08, 10, 6), '#f6cfa4', (0.36, -0.10, 0.44), group=AR)
    # busur (yumi): lengkung tinggi di sisi kiri, ujung dan tali
    pts = W.arc(grip.x + 0.55, grip.z, 0.62, 2.45, 3.83, 9, y=grip.y)
    b.add('bow', W.tube(pts, [0.022, 0.028, 0.032, 0.035, 0.036, 0.035, 0.032, 0.028, 0.022], 6), '#5a3a22', ol=0.022, group=AL)
    b.add('string', W.tube([pts[0], pts[-1]], [0.007, 0.007], 4), '#f3ead4', ol=0, group=AL)
    # kepala, wajah tenang-fokus, topi caping lebar (dimiringkan ke belakang agar wajah tetap terlihat)
    HC = (0, 0, 1.0); R = 0.33
    b.add('head', W.sphere(R, 20, 14), '#f6cfa4', HC, group=H)
    b.face(HC, R, 0.98, dx=0.12, r=0.08, brow='calm', look=0.3, group=H)
    b.add('hair', W.hemi(0.345, 0.12), '#2a1e1a', (0, 0.015, 1.0), group=H)
    b.add('kasa', W.cone(0.56, 0.07, 0.17, 24), '#e3b75c', (0, 0.02, 1.32), rot=(-0.22, 0, 0), smooth=False, group=H)
    b.add('kasa_rim', W.cone(0.565, 0.55, 0.025, 24), '#a87a32', (0, 0.02 + 0.0, 1.24), rot=(-0.22, 0, 0), smooth=False, ol=0, group=H)
    b.add('kasa_top', W.sphere(0.05, 8, 6), '#a87a32', (0, -0.005, 1.42), ol=0.02, group=H)
    return b.finish(slot=slot, pivots=PIV)
