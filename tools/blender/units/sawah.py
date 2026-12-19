# Sawah (penghasil beras): petak berair dengan pematang lumpur, 3x3 rumpun padi menguning (orang-orangan sawah dihapus atas permintaan dr. Marcus).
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
    return b.finish(slot=slot)
