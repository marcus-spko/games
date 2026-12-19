# Pagar Bambu (penghalang murah). Diekspor dalam 2 bagian:
#   Pagar_stalk = SATU batang bambu tinggi 1,0 (dipakai ulang 5× di game, tinggi diatur per batang; patah satu per satu)
#   Pagar_frame = 2 palang depan + ikatan tali.
# Posisi 5 batang di game: x = -0.66, -0.33, 0, 0.33, 0.66; tinggi 0.98, 1.08, 1.02, 1.12, 0.96.
import mwg_build as W

PIV = {'Pagar_stalk': (0, 0.04, 0), 'Pagar_frame': (0, 0, 0)}

def build(slot=0.0):
    b = W.Builder('Pagar')
    G, NODE, CUT, BAR, ROPE = '#6bb04a', '#4e8a35', '#d6e8a6', '#7cbc56', '#c9a46a'
    S = 'Pagar_stalk'
    b.add('stalk', W.cone(0.11, 0.105, 1.0, 12), G, (0, 0.04, 0.5), smooth=False, group=S)
    b.add('cut', W.cone(0.085, 0.085, 0.012, 12), CUT, (0, 0.04, 1.002), smooth=False, ol=0, group=S)
    for z in (0.3, 0.62, 0.92): b.add(f'node_{z}', W.cone(0.118, 0.118, 0.03, 12), NODE, (0, 0.04, z), smooth=False, ol=0, group=S)
    F = 'Pagar_frame'
    for z in (0.36, 0.76):
        b.add(f'bar_{z}', W.tube([(-0.86, -0.12, z), (0.86, -0.12, z)], [0.06, 0.06], 10), BAR, ol=0.03, group=F)
        for x in (-0.66, -0.33, 0.0, 0.33, 0.66):
            b.add(f'rope_{z}_{x}', W.cone(0.075, 0.075, 0.05, 10), ROPE, (x, -0.10, z), rot=(1.5708, 0, 0), smooth=False, ol=0, group=F)
    return b.finish(slot=slot, pivots=PIV)
