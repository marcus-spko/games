"""Buto untuk uji Level 9: potongan punggung (kulit berlumut), telapak tangan, kepala. python3 buto.py [k|tangan|kepala] ... · keluaran /home/claude/kt/buto/"""
import sys, os; PILIH = sys.argv[1:]; sys.argv = ['x']
from dunia import *
import bmesh
area((0, -14, 3), (3, 0, -2), (1, .80, .62), 420, 8); SPP = int(os.environ.get('SPP', 28)); PPU = float(os.environ.get('PPU', 110))
KLT = mat('kbt', '#7a3a28', '#b4623f', scale=1.1, rough=.55, bump=.35); KLT2 = mat('kbt2', '#5c2a1e', '#b8694a', scale=3.2, rough=.6, bump=.35); TND = mat('tnd', '#8d7f63', '#e3d5b0', scale=6, rough=.4, bump=.25); MTA = mat('mta', '#ffcf5a', emit=5); HTM = mat('htm', '#150a08', rough=.5)
def gumpal(L, dep, d=1.0, r=.42, seed=1):
    """balok daging bersudut tumpul: lebar tepat 0..L supaya tepi yang terlihat = tepi yang bisa diinjak"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=47, use_grid_fill=True); h = Vector((L / 2, d, dep / 2)); of = Vector((seed * 3.1, seed, 0))
    for v in bm.verts:
        c = Vector((v.co.x * h.x, v.co.y * h.y, v.co.z * h.z)); i = Vector([max(-h[k] + r, min(h[k] - r, c[k])) for k in range(3)]); q = c - i; n = q.normalized() if q.length > 1e-6 else Vector(); p = i + n * min(r, q.length)
        a = abs(math.sin(p.x * 1.25 + seed + .35 * math.sin(p.z * 1.3) + .4 * p.z)) ** .55; l_ = abs(math.sin(p.z * 1.9 + .5 * math.sin(p.x * 1.1 + seed))) ** .4; b_ = noise.noise(p * 1.1 + of) * .10 + noise.noise(p * 3.4 + of) * .03; f = max(0, -v.co.y) * min(1, max(0, (h.z - p.z) / .5)); v.co = p + Vector((0, -f * (a * .34 + l_ * .16 + b_), 0))
    me = bpy.data.meshes.new('g'); bm.to_mesh(me); bm.free(); me.shade_smooth(); return me
def potong(L, seed, dep=5.0):
    random.seed(seed); put(gumpal(L, dep, seed=seed), KLT, (L / 2, .1, -dep / 2 - .02))
    for i in range(int(L * 1.3)): x, z = U(.4, L - .4), -U(.7, dep - .6); s_ = U(.10, .24); put(ico(3), TND if R() < .45 else KLT2, (x, -1.32, z), (0, U(-.3, .3), 0), (s_, .12, s_ * U(.7, 1.1)), smooth=True) # sisik tulang dan kutil
    put(mesh('ts', [(.03 + i / 40 * (L - .06), -.93 + j * .22, .03 * noise.noise(Vector((i * .35 + seed, j * .7, 0)))) for j in range(9) for i in range(41)], [(j * 41 + i, j * 41 + i + 1, (j + 1) * 41 + i + 1, (j + 1) * 41 + i) for j in range(8) for i in range(40)]), MOSS, (0, 0, .01), smooth=True)
    for i in range(int(L * 6)): x = U(.05, L - .05); put(ico(2, .5), MOSS, (x, -.98, -U(0, .45) * R()), sc=(U(.08, .22), .07, U(.05, .2)), smooth=True)
    grass_strip(.02, L - .02, -1.0, -.72, int(L * 150), .17); grass_strip(.02, L - .02, -.7, 1.0, int(L * 200), .14)
def telapak():
    p = [ell((0, 0, -.42), (1.55, .95, .40)), cap((-1.0, 0, -.5), (-1.9, .2, -3.6), .52, .80), cap((-1.9, .2, -3.6), (-3.6, .8, -9.6), .80, 1.05)]
    for i, y in enumerate((-.66, -.22, .22, .64)): a, b_, c = (1.1, y, -.36), (1.75, y * 1.05, -.34), (2.12, y * 1.05, -.05 + .04 * i); p += [cap(a, b_, .23, .21), cap(b_, c, .21, .16)]
    p += [cap((-.5, -.75, -.5), (.15, -1.25, -.42), .25, .21), cap((.15, -1.25, -.42), (.62, -1.38, -.30), .21, .16)]; put(sdf(p, .12, .035), KLT)
    for i, y in enumerate((-.66, -.22, .22, .64)): put(ico(2), TND, (2.2, y * 1.05 - .03, .05 + .04 * i), sc=(.09, .10, .12), smooth=True)
    put(ico(2), TND, (.72, -1.42, -.26), sc=(.11, .08, .09), smooth=True); put(ico(3), MOSS, (0, 0, -.06), sc=(1.28, .80, .075), smooth=True); grass_strip(-1.2, 1.2, -.7, .6, 190, .10)
def kepala():
    p = [ell((0, 0, 0), (2.0, 1.7, 1.9)), ell((1.1, 0, -.9), (1.35, 1.25, 1.0)), ell((1.45, 0, -1.55), (1.15, 1.15, .72)), ell((1.75, 0, -.25), (.62, .55, .52)), cap((.6, -1.12, .62), (1.85, -.80, .34), .36, .28), ell((-.45, -1.62, -.2), (.50, .20, .62)), cap((-.45, -1.6, .1), (-1.05, -1.75, 1.0), .34, .10), cap((-.9, 0, -1.2), (-2.6, .3, -3.0), 1.5, 1.9)]
    put(sdf(p, .28, .05), KLT); e = (1.28, -1.22, .05); put(ico(3), HTM, e, sc=(.40, .16, .30), smooth=True); put(ico(3), MTA, (e[0] + .08, e[1] - .10, e[2]), sc=(.21, .09, .20), smooth=True); put(ico(2), HTM, (e[0] + .14, e[1] - .18, e[2]), sc=(.06, .05, .11), smooth=True)
    put(sdf([cap((.9, -1.12, -1.35), (2.45, -.45, -1.25), .07, .05)], .03, .02), HTM); [put(sdf([cap((x, y, -1.45), (x + .06, y - .06, -.72), .16, .03)], .03, .02), TND) for x, y in ((1.35, -1.08), (2.05, -.80))]
    for y in (-.95, .9): P_ = [(.35 + 1.0 * t * t - .5 * t, y * (1 + .35 * math.sin(t * 2)), 1.35 + 2.1 * t) for t in np.linspace(0, 1, 9)]; put(sdf([cap(a, b_, .42 * (1 - i / 9.5), .42 * (1 - (i + 1) / 9.5)) for i, (a, b_) in enumerate(zip(P_, P_[1:]))], .05, .035), TND)
    for i in range(46): a = U(-2.7, .5); put(ico(2), MOSS, (a * .7, -U(.2, 1.35), math.sqrt(max(.05, 1 - (a / 2.9) ** 2)) * 1.78 - .1), sc=(U(.15, .4), .22, U(.1, .28)), smooth=True)
if __name__ == '__main__':
    ya = lambda n: not PILIH or n in PILIH
    if ya('k'):
        for i, L in enumerate([2.4, 4, 7, 12]): reset(); potong(L, 21 + i * 5); print('k', i, round(shoot(f'buto/k{i}', -.35, L + .35, -4.4, .5, PPU, SPP, 7)), flush=True)
    if ya('tangan'): random.seed(3); reset(); telapak(); print('tangan', round(shoot('buto/tangan', -5.2, 2.5, -9, .6, PPU, SPP, 7)), flush=True)
    if ya('kepala'): random.seed(4); reset(); kepala(); print('kepala', round(shoot('buto/kepala', -4.2, 3.4, -4.2, 4.0, PPU, SPP, 4)), flush=True)
