# Pagoda 3 lantai (menara yang dijaga): diekspor per lantai (Pagoda_base, Pagoda_L1, _L2, _L3) agar bisa runtuh satu per satu.
import math
import mwg_build as W

def roof(b, g, side, h, z, col='#3b4a6b'):
    r = side / math.sqrt(2)
    b.add(f'{g}_roof', W.cone(r, 0.02, h, 4), col, (0, 0, z + h/2), rot=(0, 0, math.pi/4), smooth=False, group=g)
    b.add(f'{g}_trim', W.cone(r*1.0, r*0.98, 0.035, 4), '#f0b632', (0, 0, z + 0.017), rot=(0, 0, math.pi/4), smooth=False, ol=0, group=g)
    for sx in (-1, 1):
        for sy in (-1, 1):   # ujung atap melengkung ke atas
            p = (sx*side/2*0.98, sy*side/2*0.98, z + 0.03)
            b.add(f'{g}_tip_{sx}{sy}', W.cone(0.05, 0.0, 0.18, 6), '#f0b632', p, rot=W.aim((sx*0.5, sy*0.5, 1)), smooth=False, ol=0.02, group=g)

def floor(b, g, side, h, z, door=False):
    b.add(f'{g}_wall', W.box(), '#f3ecdc', (0, 0, z + h/2), scale=(side, side, h), smooth=False, group=g)
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.add(f'{g}_post_{sx}{sy}', W.box(), '#5a3a2a', (sx*side/2, sy*side/2, z + h/2), scale=(0.09, 0.09, h), smooth=False, ol=0, group=g)
    b.add(f'{g}_beam', W.box(), '#5a3a2a', (0, 0, z + h - 0.04), scale=(side + 0.04, side + 0.04, 0.07), smooth=False, ol=0, group=g)
    ww, wh = (0.42, h*0.72) if door else (side*0.34, h*0.42)
    wz = z + (wh/2 + 0.02 if door else h*0.52)
    b.add(f'{g}_door', W.box(), '#c43a40', (0, -side/2 - 0.012, wz), scale=(ww, 0.03, wh), smooth=False, ol=0, group=g)
    b.add(f'{g}_frame', W.box(), '#f0b632', (0, -side/2 - 0.006, wz), scale=(ww + 0.06, 0.02, wh + 0.06), smooth=False, ol=0, group=g)

def build(slot=0.0):
    b = W.Builder('Pagoda')
    b.add('base_stone', W.box(), '#9aa0a6', (0, 0, 0.15), scale=(2.3, 2.3, 0.3), smooth=False, group='Pagoda_base')
    b.add('base_step', W.box(), '#b7bcc2', (0, -1.27, 0.08), scale=(0.8, 0.26, 0.16), smooth=False, group='Pagoda_base')
    floor(b, 'Pagoda_L1', 1.55, 0.72, 0.30, door=True); roof(b, 'Pagoda_L1', 2.3, 0.34, 1.02)
    floor(b, 'Pagoda_L2', 1.15, 0.56, 1.30); roof(b, 'Pagoda_L2', 1.8, 0.30, 1.86)
    floor(b, 'Pagoda_L3', 0.82, 0.46, 2.10); roof(b, 'Pagoda_L3', 1.36, 0.42, 2.56)
    b.add('spire', W.cone(0.045, 0.025, 0.62, 8), '#f0b632', (0, 0, 3.26), smooth=False, ol=0.02, group='Pagoda_L3')
    for i, z in enumerate((3.05, 3.18, 3.31)):
        b.add(f'ring_{i}', W.cone(0.09, 0.09, 0.03, 10), '#f0b632', (0, 0, z), smooth=False, ol=0, group='Pagoda_L3')
    b.add('jewel', W.sphere(0.08, 10, 8), '#e5484d', (0, 0, 3.6), ol=0.02, group='Pagoda_L3')
    return b.finish(slot=slot)
