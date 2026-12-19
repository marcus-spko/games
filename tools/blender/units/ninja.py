# Ninja (pasukan kirim cepat, nyawa tipis): baju hitam, ikat kepala & syal merah berkibar, merunduk, pedang di punggung.
from mathutils import Vector
import mwg_build as W

def build(slot=0.0):
    b = W.Builder('Ninja')
    K, RED, SKIN = '#26262e', '#e0353d', '#f6cfa4'
    # kaki menekuk (lari/merunduk)
    for sx in (-1, 1):
        b.add(f'leg_{sx}', W.tube([(sx*0.13, 0.02, 0.42), (sx*0.16, -0.12, 0.24), (sx*0.15, -0.06, 0.06)], [0.085, 0.075, 0.07]), K)
        b.add(f'foot_{sx}', W.box(), '#141418', (sx*0.15, -0.12, 0.035), scale=(0.11, 0.18, 0.07), smooth=False, ol=0.022)
    b.add('torso', W.sphere(0.29, 16, 10), K, (0, -0.04, 0.58), rot=(0.25, 0, 0), scale=(1.0, 0.85, 1.1))
    b.add('belt', W.cone(0.27, 0.27, 0.05, 16), RED, (0, -0.02, 0.44), rot=(0.25, 0, 0), smooth=False, ol=0)
    # lengan ke depan-bawah (gaya lari ninja)
    for sx in (-1, 1):
        b.add(f'arm_{sx}', W.tube([(sx*0.24, -0.05, 0.74), (sx*0.34, -0.14, 0.58), (sx*0.36, -0.30, 0.48)], [0.07, 0.065, 0.06]), K)
        b.add(f'hand_{sx}', W.sphere(0.07, 10, 6), '#141418', (sx*0.36, -0.34, 0.46))
    # pedang di punggung (miring), gagang merah
    b.add('saya', W.tube([(-0.30, 0.26, 0.40), (0.30, 0.26, 1.08)], [0.035, 0.035], 6), '#4a4a58', ol=0.022)
    b.add('tsuka', W.tube([(0.30, 0.26, 1.08), (0.40, 0.26, 1.20)], [0.03, 0.03], 6), RED, ol=0.02)
    # kepala bertudung hitam, pita kulit di sekitar mata, ikat kepala & syal merah
    HC = Vector((0, -0.10, 0.98)); R = 0.30
    b.add('head', W.sphere(R, 20, 14), K, HC)
    b.add('eyeband', W.sphere(0.2, 16, 8), SKIN, (0, HC.y - R*0.78, 0.99), scale=(1.38, 0.5, 0.56))
    b.face(HC, R + 0.045, 0.99, dx=0.115, r=0.092, brow='angry', mouth=None, look=0.0)
    b.add('headband', W.cone(0.305, 0.305, 0.06, 20), RED, (0, HC.y, 1.10), rot=(0.15, 0, 0), smooth=False, ol=0.022)
    for sx in (-1, 1):
        b.add(f'ribbon_{sx}', W.tube([(sx*0.05, HC.y + 0.29, 1.10), (sx*0.16, HC.y + 0.48, 1.04), (sx*0.22, HC.y + 0.66, 0.92)], [0.035, 0.03, 0.012], 6), RED, ol=0.02)
    b.add('scarf', W.cone(0.23, 0.2, 0.09, 16), RED, (0, -0.06, 0.78), smooth=False, ol=0.03)
    b.add('scarf_tail', W.tube([(0.08, 0.15, 0.78), (0.20, 0.36, 0.72), (0.28, 0.55, 0.60)], [0.06, 0.05, 0.02], 6), RED, ol=0.025)
    return b.finish(slot=slot)
