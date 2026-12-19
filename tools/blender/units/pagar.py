# Pagar Bambu (penghalang murah): 5 batang bambu dengan ruas, 2 palang depan, ikatan tali.
import mwg_build as W

def build(slot=0.0):
    b = W.Builder('Pagar')
    G, NODE, CUT, BAR, ROPE = '#6bb04a', '#4e8a35', '#d6e8a6', '#7cbc56', '#c9a46a'
    for i, x in enumerate((-0.66, -0.33, 0.0, 0.33, 0.66)):
        h = (0.98, 1.08, 1.02, 1.12, 0.96)[i]
        b.add(f'stalk_{i}', W.cone(0.11, 0.105, h, 12), G, (x, 0.04, h / 2), smooth=False)
        b.add(f'cut_{i}', W.cone(0.085, 0.085, 0.012, 12), CUT, (x, 0.04, h + 0.002), smooth=False, ol=0)
        for z in (0.3, 0.62, 0.92):
            if z < h - 0.05: b.add(f'node_{i}_{z}', W.cone(0.118, 0.118, 0.03, 12), NODE, (x, 0.04, z), smooth=False, ol=0)
    for z in (0.36, 0.76):
        b.add(f'bar_{z}', W.tube([(-0.86, -0.12, z), (0.86, -0.12, z)], [0.06, 0.06], 10), BAR, ol=0.03)
        for x in (-0.66, -0.33, 0.0, 0.33, 0.66):
            b.add(f'rope_{z}_{x}', W.cone(0.075, 0.075, 0.05, 10), ROPE, (x, -0.10, z), rot=(1.5708, 0, 0), smooth=False, ol=0)
    return b.finish(slot=slot)
