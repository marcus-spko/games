# Sawah (penghasil beras): petak berair dengan pematang lumpur, 3x3 rumpun padi menguning, orang-orangan sawah di belakang.
import math
from mathutils import Vector
import mwg_build as W

def build(slot=0.0):
    b = W.Builder('Sawah')
    MUD, WATER, LEAF, GRAIN = '#7a5b3a', '#7cc3d1', '#7fc24f', '#f2c94c'
    w, d = 1.62, 1.45
    for sx in (-1, 1):
        b.add(f'bund_x{sx}', W.box(), MUD, (sx*(w/2 - 0.06), 0, 0.07), scale=(0.12, d, 0.14), smooth=False, ol=0.025)
        b.add(f'bund_y{sx}', W.box(), MUD, (0, sx*(d/2 - 0.06), 0.07), scale=(w, 0.12, 0.14), smooth=False, ol=0.025)
    b.add('water', W.box(), WATER, (0, 0, 0.05), scale=(w - 0.2, d - 0.2, 0.04), smooth=False, ol=0)
    for ix in (-1, 0, 1):
        for iy in (-1, 0, 1):
            cx, cy = ix*0.42, iy*0.36 - 0.05
            for k in range(4):
                a = k*math.pi/2 + 0.4
                tip = Vector((cx + 0.09*math.cos(a), cy + 0.09*math.sin(a), 0.48))
                b.add(f'leaf_{ix}{iy}{k}', W.tube([(cx, cy, 0.06), ((cx + tip.x)/2, (cy + tip.y)/2, 0.3), tuple(tip)], [0.03, 0.022, 0.006], 5), LEAF, ol=0.018)
            b.add(f'grain_{ix}{iy}', W.sphere(0.06, 8, 6), GRAIN, (cx + 0.04, cy - 0.02, 0.5), scale=(0.8, 0.8, 1.5), ol=0.018)
    # orang-orangan sawah: tiang, palang, kepala karung dengan wajah sederhana, topi caping kecil
    b.add('pole', W.cone(0.03, 0.03, 1.0, 6), '#8a6a45', (0, 0.62, 0.5), smooth=False, ol=0.02)
    b.add('crossbar', W.tube([(-0.32, 0.62, 0.78), (0.32, 0.62, 0.78)], [0.025, 0.025], 6), '#8a6a45', ol=0.02)
    b.add('shirt', W.cone(0.18, 0.13, 0.32, 10), '#d8533c', (0, 0.62, 0.70), smooth=False)
    HC = (0, 0.62, 1.02); R = 0.15
    b.add('sack', W.sphere(R, 14, 10), '#e7d3a6', HC)
    b.face(HC, R, 1.03, dx=0.055, r=0.035, brow=None, mouth='line', look=0.0)
    b.add('hat', W.cone(0.27, 0.03, 0.09, 16), '#e3b75c', (0, 0.62, 1.16), smooth=False)
    return b.finish(slot=slot)
