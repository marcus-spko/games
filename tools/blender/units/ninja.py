# Ninja (pasukan kirim cepat, nyawa tipis): baju hitam, ikat kepala & syal merah, pisau kunai di tangan kanan.
# Diekspor PER BAGIAN dengan titik sendi agar bisa berjalan & menyerang di game:
# Ninja_torso (pinggul), Ninja_head (leher), Ninja_scarf (tengkuk), Ninja_armL/armR (bahu), Ninja_legL/legR (pangkal paha).
from mathutils import Vector
import mwg_build as W

PIV = {
    'Ninja_torso': (0, 0, 0.42), 'Ninja_head': (0, -0.06, 0.80), 'Ninja_scarf': (0.06, 0.12, 0.78),
    'Ninja_armL': (-0.24, -0.04, 0.74), 'Ninja_armR': (0.24, -0.04, 0.74),
    'Ninja_legL': (-0.13, 0.0, 0.42), 'Ninja_legR': (0.13, 0.0, 0.42),
}

def build(slot=0.0):
    b = W.Builder('Ninja')
    K, RED, SKIN = '#26262e', '#e0353d', '#f6cfa4'
    for sx, g in ((-1, 'Ninja_legL'), (1, 'Ninja_legR')):
        b.add(f'leg_{sx}', W.tube([(sx*0.13, 0.0, 0.44), (sx*0.14, -0.05, 0.22), (sx*0.14, -0.02, 0.07)], [0.085, 0.075, 0.07]), K, group=g)
        b.add(f'foot_{sx}', W.box(), '#141418', (sx*0.14, -0.08, 0.035), scale=(0.11, 0.18, 0.07), smooth=False, ol=0.022, group=g)
    T = 'Ninja_torso'
    b.add('torso', W.sphere(0.29, 16, 10), K, (0, -0.02, 0.60), rot=(0.12, 0, 0), scale=(1.0, 0.85, 1.05), group=T)
    b.add('belt', W.cone(0.27, 0.27, 0.05, 16), RED, (0, -0.01, 0.46), rot=(0.12, 0, 0), smooth=False, ol=0, group=T)
    b.add('saya', W.tube([(-0.30, 0.26, 0.40), (0.30, 0.26, 1.08)], [0.035, 0.035], 6), '#4a4a58', ol=0.022, group=T)
    b.add('tsuka', W.tube([(0.30, 0.26, 1.08), (0.40, 0.26, 1.20)], [0.03, 0.03], 6), RED, ol=0.02, group=T)
    b.add('scarf', W.cone(0.23, 0.2, 0.09, 16), RED, (0, -0.04, 0.79), smooth=False, ol=0.03, group=T)
    b.add('scarf_tail', W.tube([(0.06, 0.12, 0.78), (0.18, 0.33, 0.72), (0.26, 0.52, 0.60)], [0.06, 0.05, 0.02], 6), RED, ol=0.025, group='Ninja_scarf')
    for sx, g in ((-1, 'Ninja_armL'), (1, 'Ninja_armR')):
        b.add(f'arm_{sx}', W.tube([(sx*0.24, -0.04, 0.74), (sx*0.33, -0.10, 0.60), (sx*0.35, -0.22, 0.50)], [0.07, 0.065, 0.06]), K, group=g)
        b.add(f'hand_{sx}', W.sphere(0.07, 10, 6), '#141418', (sx*0.35, -0.26, 0.48), group=g)
    b.add('kunai', W.box(), '#dfe6ee', (0.35, -0.42, 0.48), scale=(0.03, 0.26, 0.05), smooth=False, ol=0.018, group='Ninja_armR')
    b.add('kunai_ring', W.cone(0.035, 0.035, 0.02, 8), '#e0353d', (0.35, -0.29, 0.48), rot=(1.5708, 0, 0), smooth=False, ol=0, group='Ninja_armR')
    H = 'Ninja_head'
    HC = Vector((0, -0.08, 0.98)); R = 0.30
    b.add('head', W.sphere(R, 20, 14), K, HC, group=H)
    b.add('eyeband', W.sphere(0.2, 16, 8), SKIN, (0, HC.y - R*0.78, 0.99), scale=(1.38, 0.5, 0.56), group=H)
    b.face(HC, R + 0.045, 0.99, dx=0.115, r=0.092, brow='angry', mouth=None, look=0.0, group=H)
    b.add('headband', W.cone(0.305, 0.305, 0.06, 20), RED, (0, HC.y, 1.10), rot=(0.15, 0, 0), smooth=False, ol=0.022, group=H)
    for sx in (-1, 1):
        b.add(f'ribbon_{sx}', W.tube([(sx*0.05, HC.y + 0.29, 1.10), (sx*0.16, HC.y + 0.48, 1.04), (sx*0.22, HC.y + 0.66, 0.92)], [0.035, 0.03, 0.012], 6), RED, ol=0.02, group=H)
    return b.finish(slot=slot, pivots=PIV)
