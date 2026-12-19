# Oni (pasukan kirim lambat, nyawa tebal, perusak menara): raksasa biru bertanduk, cawat loreng, gada berduri.
# Diekspor per bagian: Oni_torso, Oni_head, Oni_armL, Oni_armR (dengan gada), Oni_legL, Oni_legR.
from mathutils import Vector
import mwg_build as W

PIV = {'Oni_torso': (0, 0, 0.40), 'Oni_head': (0, -0.02, 1.12), 'Oni_armL': (-0.45, 0, 1.0), 'Oni_armR': (0.45, 0, 1.0), 'Oni_legL': (-0.24, 0, 0.33), 'Oni_legR': (0.24, 0, 0.33)}
T, H, AL, AR = 'Oni_torso', 'Oni_head', 'Oni_armL', 'Oni_armR'

def build(slot=0.0):
    b = W.Builder('Oni')
    BLUE, BELLY, YEL, K = '#4a7fd6', '#8fb3ee', '#f2b431', '#1e1e24'
    for sx in (-1, 1):
        b.add(f'leg_{sx}', W.cone(0.15, 0.17, 0.32, 12), BLUE, (sx*0.24, 0, 0.17), smooth=False, group=('Oni_legL' if sx < 0 else 'Oni_legR'))
        b.add(f'foot_{sx}', W.box(), '#2d4f94', (sx*0.25, -0.08, 0.04), scale=(0.2, 0.28, 0.08), smooth=False, ol=0.025, group=('Oni_legL' if sx < 0 else 'Oni_legR'))
    b.add('body', W.sphere(0.56, 18, 12), BLUE, (0, 0, 0.78), scale=(1.0, 0.85, 0.95), group=T)
    b.add('belly', W.sphere(0.33, 14, 10), BELLY, (0, -0.36, 0.72), scale=(1.0, 0.4, 1.0), ol=0, group=T)
    b.add('loincloth', W.cone(0.52, 0.47, 0.24, 18), YEL, (0, 0, 0.34), smooth=False, group=T)
    import math
    for i in range(7):
        a = -math.pi/2 + (i - 3)*0.38
        b.add(f'stripe_{i}', W.box(), K, (0.52*math.cos(a), 0.5*math.sin(a), 0.34), rot=(0, 0, a), scale=(0.04, 0.05, 0.2), smooth=False, ol=0, group=T)
    # lengan tebal; tangan kanan memanggul gada
    b.add('arm_L', W.tube([(-0.45, 0, 1.0), (-0.66, -0.08, 0.80), (-0.68, -0.18, 0.62)], [0.14, 0.13, 0.12]), BLUE, group=AL)
    b.add('hand_L', W.sphere(0.14, 12, 8), BLUE, (-0.68, -0.22, 0.56), group=AL)
    b.add('arm_R', W.tube([(0.45, 0, 1.0), (0.66, -0.10, 0.92), (0.70, -0.20, 0.84)], [0.14, 0.13, 0.12]), BLUE, group=AR)
    hand = Vector((0.70, -0.24, 0.84)); b.add('hand_R', W.sphere(0.14, 12, 8), BLUE, hand, group=AR)
    top = Vector((0.92, -0.18, 1.82))
    b.add('kanabo', W.tube([hand - (top - hand).normalized()*0.12, hand + (top - hand)*0.35, top], [0.05, 0.09, 0.13], 10), '#3a3a46', ol=0.03, group=AR)
    d = (top - hand).normalized()
    for i, f in enumerate((0.45, 0.62, 0.80, 0.95)):
        c = hand + (top - hand)*f
        for k, off in enumerate(((0.10, 0, 0), (-0.10, 0, 0), (0, -0.10, 0))):
            b.add(f'stud_{i}_{k}', W.cone(0.03, 0.0, 0.07, 6), '#d8dde6', c + Vector(off)*(0.7 + f*0.5), rot=W.aim(off), smooth=False, ol=0, group=AR)
    # kepala, wajah marah, mulut bertaring, tanduk, rambut liar
    HC = (0, -0.02, 1.42); R = 0.40
    b.add('head', W.sphere(R, 20, 14), BLUE, HC, group=H)
    surf = b.face(HC, R, 1.47, dx=0.15, r=0.1, brow='angry', mouth=None, look=0.0, group=H)
    b.add('mouth', W.sphere(0.13, 14, 8), '#5a1a26', (0, surf(0, 1.28) + 0.04, 1.28), scale=(1.5, 0.5, 0.75), ol=0.025, group=H)
    for sx in (-1, 1): b.add(f'fang_{sx}', W.cone(0.035, 0.0, 0.10, 6), '#ffffff', (sx*0.09, surf(sx*0.09, 1.27) - 0.015, 1.27), smooth=False, ol=0.015, group=H)
    for sx in (-1, 1):
        b.add(f'horn_{sx}', W.tube([(sx*0.17, -0.06, 1.72), (sx*0.25, -0.09, 1.88), (sx*0.27, -0.06, 2.02)], [0.075, 0.05, 0.01], 8), '#f3e7c4', ol=0.025, group=H)
    for i, (x, y, z) in enumerate(((0, 0.18, 1.76), (-0.16, 0.22, 1.70), (0.16, 0.22, 1.70), (0, 0.30, 1.60))):
        b.add(f'hair_{i}', W.sphere(0.13, 10, 8), '#f08a2a', (x, y, z), group=H)
    return b.finish(slot=slot, pivots=PIV)
