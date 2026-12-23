"""Dunia: potongan tanah, benda, dan latar berlapis. python3 dunia.py [tanah|benda|latar] ..."""
from dasar import *
ROCK = [mat(f'btu{i}', a, b_, scale=2.2 + i * .5, bump=.7, rough=.85) for i, (a, b_) in enumerate([('#2c2a2b', '#75706a'), ('#332c28', '#857868'), ('#25282c', '#666c70'), ('#3a2f26', '#8c7658')])]; DIRT = mat('tnh', '#1d140e', '#4d3a28', scale=5, bump=.8, rough=.95); MOSS = mat('lumut', '#1c3016', '#5c7c30', scale=7, bump=.9, rough=.95); BLADE = [mat(f'bil{i}', a, b_, scale=3, rough=.6) for i, (a, b_) in enumerate([('#2f5a22', '#86b040'), ('#3f6a26', '#b4c653'), ('#24481f', '#5f9038')])]
BM = mat('bmb', '#6f7a34', '#b9b35e', scale=2.5, bump=.12, rough=.4); KY = mat('ky', '#3a2417', '#8a5c36', scale=5, kind='wood', bump=.5); IJ = mat('ij', '#4c3b28', '#a58a5e', scale=9, kind='wave', bump=.9); TALI = mat('tali', '#8b7146', '#c9ac74', scale=30, kind='wave', bump=.5); FIRE = mat('fr', '#ff8a24', emit=14); KTN = mat('ktn', '#ffb45a', emit=5); GOLD = mat('pdi', '#c98f1e', '#f6cf58', scale=8, bump=.2); PNT = mat('pnt', '#b3261e', '#e0483a', scale=8, bump=.1)
ALL = []
PLM = [mat(f'pl{i}', a, b_, scale=2, rough=.45) for i, (a, b_) in enumerate([('#1c3f1c', '#4f8436'), ('#28501f', '#739c3c')])]
def pelepah(L, droop, n=26):
    # pelepah kelapa sungguhan: tulang daun + puluhan anak daun
    vv, ff = [], []; pt = lambda t: Vector((t * L * (1 - .12 * droop * t), 0, .5 * math.sin(t * 1.8) - droop * 1.25 * t * t))
    for i in range(n):
        t = .1 + .9 * i / n; a = pt(t); d = (pt(t + .02) - a).normalized(); ln = .62 * math.sin(math.pi * min(1, .12 + t * .86)) ** .7 * U(.85, 1.1)
        for sd in (-1, 1): e = a + d * ln * .55 + Vector((0, sd * ln * .8, -ln * U(.25, .5))); m_ = a.lerp(e, .5) + Vector((0, 0, .05)); w = d * .035; k = len(vv); vv += [a - w, a + w, m_ - w * .9, m_ + w * .9, e]; ff += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 4)]
    for i in range(10): a, b_ = pt(i / 10), pt((i + 1) / 10); k = len(vv); w = Vector((0, .02, 0)); u_ = Vector((0, 0, .02)); vv += [a - w, a + w, b_ + w, b_ - w, a - u_, a + u_, b_ + u_, b_ - u_]; ff += [(k, k + 1, k + 2, k + 3), (k + 4, k + 5, k + 6, k + 7)]
    return mesh('plp', vv, ff)
def kelapa(x, y, h=5.0, z=0, lean=None, sc=1):
    lx = U(-.9, .9) if lean is None else lean; pr = Vector((x, y, z - .1)); n = 14
    for i in range(1, n + 1): t = i / n; q = Vector((x + lx * t * t, y, z + h * sc * t)); d = q - pr; r_ = (.17 - .075 * t) * sc; o = put(cyl(r_ * 1.12, r_ * .96, d.length * 1.02, 12), TRUNK, pr, smooth=False); o.matrix_world = Matrix.Translation(pr) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); pr = q
    for i in range(19): put(pelepah(U(1.9, 2.5), U(.35, 1.25)), PLM[i % 2], pr, (U(-.2, .2), U(-.55, .25), i / 19 * 6.283 * 2.4 + U(-.2, .2)), sc * U(.9, 1.1))
    for i in range(5): put(ico(2), CLAY, pr + Vector((U(-.2, .2), U(-.25, .1), -.18)) * sc, sc=.14 * sc, smooth=True)
def pisang(x=0, y=0, sc=1, z=0):
    put(cyl(.13 * sc, .08 * sc, 1.2 * sc, 12), mat('btpis', '#4a5a24', '#93a04a', scale=4, bump=.2), (x, y, z), smooth=True)
    for i in range(9):
        L, dr, n = U(1.0, 1.5), U(.5, 1.25), 12; vv, ff = [], []
        for j in range(n + 1): t = j / n; z_ = .75 * math.sin(t * 2.0) - dr * t * t * 1.05; w = .2 * math.sin(math.pi * min(1, .1 + .9 * t)) ** .6 * (1 - .15 * R()); vv += [(t * L, -w, z_ - w * .5 + U(-.02, .02)), (t * L, 0, z_), (t * L, w, z_ - w * .5 + U(-.02, .02))]; ff += [(j * 3 - 3, j * 3 - 2, j * 3 + 1, j * 3), (j * 3 - 2, j * 3 - 1, j * 3 + 2, j * 3 + 1)] if j else []
        put(mesh('dpis', vv, ff), LEAF2 if i % 2 else BLADE[0], (x, y, z + 1.12 * sc), (0, U(-.5, .05), i * 2.4 + R() * .5), sc, smooth=True)
def reset():
    for o in ALL: bpy.data.objects.remove(o)
    ALL.clear()
def put(me, m, loc=(0, 0, 0), rot=(0, 0, 0), sc=1, smooth=False): o = add(me, m, ALL, loc, rot, sc, smooth); return o
def lamp(loc, e, col=WARM, size=.12): o = light('POINT', loc, col, e, size); ALL.append(o); return o
def rockmesh(w, h, d, seed):
    import bmesh; bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=7, use_grid_fill=True); of = Vector((seed * 3.7, seed * 1.3, 0))
    for v in bm.verts: c = v.co.copy(); c = c * (1 - .16 * (c.length / 1.732) ** 4); c = Vector((c.x * w, c.y * d, c.z * h)); n = c.normalized(); v.co = c + n * (.09 * noise.noise(c * 2.1 + of) + .035 * noise.noise(c * 6 + of))
    me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); me.shade_smooth(); return me
def grass_strip(x0, x1, y0, y1, n, h=.17, z=0):
    vv, ff = [[], [], []], [[], [], []]
    for i in range(n):
        g = int(R() * 3); x, y = U(x0, x1), U(y0, y1); H = h * U(.5, 1.35) * (1.25 if y < y0 + .15 else 1); a = U(-.5, .5) + (.0); w = U(.007, .014); k = len(vv[g]); dr = -.12 * R() if y < y0 + .1 else U(-.03, .03); over = y < y0 + .1 and R() < .5
        pts = [(0, 0), (.5, .62), (1, 1)] if not over else [(0, .0), (.6, .25), (1.2, -.45 * R())]
        for t, q in pts: ww = w * (1 - t * .8); xx = x + a * H * t * t * 1.4; yy = y + dr * t; vv[g] += [(xx - ww, yy, z + H * q), (xx + ww, yy, z + H * q)]
        ff[g] += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 5, k + 4)]
    for g in range(3): put(mesh('rmp', vv[g], ff[g]), BLADE[g])
def tanah(L, dep=4.6, seed=1):
    random.seed(seed); put(frus(L / 2 - .12, .85, L / 2 - .12, .85, dep, -dep - .05), DIRT, (L / 2, .1, 0)); z = -.12
    while z > -dep:
        h = U(.17, .3) * (1 + .1 * abs(z)); x = U(-.1, .05)
        while x < L - .08:
            w = min(U(.26, .62), (L - x) / 2 + .02); q = put(rockmesh(w, h, .3, R() * 90), ROCK[int(R() * 4)], (x + w, -.72 + U(-.07, .05), z - h), (U(-.05, .05), U(-.07, .07), U(-.06, .06))); x += 2 * w + .015
        z -= 2 * h + .012
    top = put(mesh('ts', [(i / 40 * L, -.95 + j * .25, .0 + .035 * noise.noise(Vector((i * .35 + seed, j * .7, 0)))) for j in range(9) for i in range(41)], [(j * 41 + i, j * 41 + i + 1, (j + 1) * 41 + i + 1, (j + 1) * 41 + i) for j in range(8) for i in range(40)]), MOSS, (0, 0, .01), smooth=True)
    for i in range(int(L * 5)): x = U(.05, L - .05); put(ico(2, .5), MOSS, (x, -.98, U(-.16, .0)), sc=(U(.08, .2), .07, U(.04, .12)), smooth=True) # lumut menggantung
    grass_strip(.02, L - .02, -1.0, -.72, int(L * 150), .17); grass_strip(.02, L - .02, -.7, 1.0, int(L * 210), .14)
    for i in range(int(L * .8)): x = U(.2, L - .2); put(rockmesh(U(.05, .13), U(.04, .08), .08, R() * 50), ROCK[int(R() * 4)], (x, U(-.6, .8), .03))
def obor_tiang(h=1.5, on=True):
    put(cyl(.05, .042, h, 10), BM, smooth=True); [put(cyl(.056, .056, .025, 10), BM, (0, 0, k)) for k in (.35, .75, 1.15)]; put(cyl(.06, .1, .2, 12), KY, (0, 0, h - .05), smooth=True)
    for a in (0, 2.1, 4.2): put(cyl(.008, .008, .3, 4), TALI, (math.cos(a) * .06, math.sin(a) * .06, h - .22), (.0, 0, 0))
    if on: lamp((0, -.12, h + .35), 26)
def pagar():
    for x in (-.32, 0, .32): put(cyl(.05, .046, .74 + U(-.04, .04), 10), BM, (x, 0, 0), (U(-.04, .04), U(-.05, .05), 0), smooth=True)
    for z in (.26, .55): put(cyl(.036, .036, 1.0, 10), BM, (-.5, -.06, z), (0, 1.5708, 0), smooth=True)
    for x in (-.32, 0, .32):
        for z in (.26, .55): put(ico(2), TALI, (x, -.07, z), sc=(.06, .05, .05), smooth=True)
def padi():
    m = bpy.data.materials.new('paditerang'); m.use_nodes = True; n = m.node_tree.nodes['Principled BSDF']; n.inputs['Base Color'].default_value = (.80, .36, .035, 1); n.inputs['Roughness'].default_value = .45; n.inputs['Emission Color'].default_value = (1, .42, .03, 1); n.inputs['Emission Strength'].default_value = .10
    n.inputs['Base Color'].default_value = (.9, .45, .05, 1)
    for i in range(70): # ikat padi: tangkai rapat, bulir menjuntai di atas
        a = -.5 + 1 * i / 69; y = U(-.09, .09) * (1 - abs(a)); L = U(.40, .5) * (1 - .25 * abs(a)); d = 1 if a > 0 else -1; put(strip([(-math.sin(a) * .22, y, .0), (math.sin(a) * .03, y * .5, .2), (math.sin(a) * L * .75, y, .2 + math.cos(a) * L * .6)], [.02, .016, .02], (0, 1, 0)), m)
        for k in range(9): t = k / 8; put(ico(2), m, (math.sin(a) * L * (.55 + .5 * t) + d * .07 * t * t, y - .03, .2 + math.cos(a) * L * (.42 + .58 * t) - .16 * t * t * (abs(a) + .15)), (U(-.3, .3), a + d * .4, 0), (.02, .02, .036), smooth=True)
    put(sdf([cap((-.055, 0, .2), (.055, 0, .2), .045)], .01, .01), PNT)
def guci(): put(sdf([ell((0, 0, .22), (.2, .2, .2)), cap((0, 0, .38), (0, 0, .45), .1, .12), cap((0, 0, .02), (0, 0, .06), .11)], .05, .012), mat('gci', '#5e2c18', '#b8683e', scale=5, bump=.2, rough=.4))
def rakit():
    for i in range(7): put(cyl(.1, .1, 2.6, 10), BM, (-1.3, -.55 + i * .18, -.1), (0, 1.5708, 0), smooth=True); [put(cyl(.106, .106, .03, 10), BM, (x, -.55 + i * .18, -.1), (0, 1.5708, 0)) for x in (-.8, -.15, .5, 1.0)]
    for x in (-.95, .95): put(cyl(.05, .05, 1.35, 8), BM, (x, -.65, .02), (-1.5708, 0, 0), smooth=True); [put(ico(2), TALI, (x, -.55 + i * .18, .03), sc=(.08, .07, .05), smooth=True) for i in range(7)]
    put(cyl(.022, .022, .8, 6), KY, (-1.1, .3, 0)); put(cyl(.09, .1, .2, 8), KTN, (-1.1, .3, .62)); put(cyl(.14, .03, .1, 8), KY, (-1.1, .3, .82)); lamp((-1.05, -.1, .7), 14)
def kerbau():
    H_ = mat('krb', '#2a2626', '#5c5552', scale=8, bump=.5, rough=.55); put(sdf([ell((-.35, 0, .78), (.62, .36, .4)), ell((.4, 0, .82), (.5, .36, .4)), ell((.95, 0, .9), (.27, .2, .23)), cap((1.05, 0, .86), (1.32, 0, .72), .15, .12)] + [cap((x, y, .6), (x + .02, y, .06), .12, .07) for x, y in ((.55, .18), (.62, -.18), (-.68, .18), (-.6, -.18))] + [cap((.9, s_ * .16, 1.0), (.84, s_ * .42, .96), .05, .03) for s_ in (-1, 1)], .08, .02), H_); TN = mat('tndk', '#1d1916', '#6d6256', scale=10, kind='wave')
    for s_ in (-1, 1): P_ = [np.array([.92 - .42 * t * t, s_ * (.12 + .42 * math.sin(t * 2.2)), 1.08 + .1 * t + .3 * t * t]) for t in np.linspace(0, 1, 8)]; put(sdf([cap(a, b_, .055 * (1 - i / 9), .055 * (1 - (i + 1) / 9)) for i, (a, b_) in enumerate(zip(P_, P_[1:]))], .02, .012), TN)
    for s_ in (-1, 1): put(ico(2), mat('mk', '#120d0a', rough=.1), (1.1, s_ * .18, .95), sc=.032, smooth=True)
def gubuk():
    for a in (-1.15, 1.15):
        for c in (-.6, .6): put(cyl(.07, .06, 2.1, 10), KY, (a, c, 0), smooth=True)
    put(frus(1.3, .75, 1.3, .75, .1, .55), KY); put(frus(1.15, .03, 1.15, .03, .7, .62), WEAVE, (0, .6, 0)); put(frus(1.75, 1.25, .12, .1, .95, 2.0), IJ); grass_n = 0
    vv, ff = [], [] # tepi ijuk berjumbai
    for i in range(420): x = U(-1.75, 1.75); k = len(vv); vv += [(x - .02, -1.25, 2.06), (x + .02, -1.25, 2.06), (x + U(-.03, .03), -1.28, 1.9 - U(0, .12))]; ff.append((k, k + 1, k + 2))
    put(mesh('jmb', vv, ff), IJ); put(sdf([cap((-.62, -.55, 1.0), (-.62, -.55, 1.55), .13)], .02, .015), KY); put(frus(.035, .02, .035, .02, .42), PUPIL, (-.62, -.68, 1.07)); put(cyl(.012, .012, .5, 4), TALI, (-.62, -.55, 1.6)); put(cyl(.09, .1, .22, 10), KTN, (.5, -.75, 1.5)); put(cyl(.15, .03, .1, 10), KY, (.5, -.75, 1.72)); put(cyl(.008, .008, .3, 4), TALI, (.5, -.75, 1.8)); lamp((.5, -1.1, 1.45), 45); lamp((0, 0, 1.3), 18)
PUPIL = mat('gelap', '#070504')
def gapura():
    BT = mat('bata', '#5a2616', '#b5603c', scale=7, kind='wave', bump=.8, rough=.9); w_ = [(.62, .5, .35), (.52, .42, 1.5), (.6, .5, .2), (.46, .38, .3), (.52, .42, .16), (.34, .3, .3), (.4, .34, .14), (.22, .2, .3), (.12, .12, .28)]; z = 0
    for a, d_, h in w_: put(frus(a, d_, a * .96, d_ * .96, h, z), BT if h > .22 else ROCK[1]); z += h
    lamp((0, -1.2, 1.4), 30)
def palem_depan(): kelapa(0, 0, 5.0, lean=.5)
KEY = [sun(-50, -30, (.62, .88, 1), 9), area((-5, -9, 5), (0, 0, -1), (1, .74, .5), 160, 4), area((6, -9, 1), (0, 0, -1.5), (.3, .55, .8), 90, 5)]
def benda(nm, fn, box, ppu=130, seed=3, **k): random.seed(seed); reset(); GREEN.clear(); BUILD.clear(); LIT.clear(); fn(**k); [ALL.append(o) for o in GREEN + BUILD if o not in ALL]; print(nm, round(shoot(f'benda/{nm}', *box, ppu, SPP, 7)), 'dtk', flush=True)

# ---------- latar berlapis, bisa disambung melingkar (periode 36 satuan) ----------
PER = 36
def bukit(y, base, amp, sd, m, nx=150, ny=36, dep=10, fr=.12, ridge=True):
    v = []
    for j in range(ny + 1):
        for i in range(nx * 2 + 1):
            x = -PER / 2 + 2 * PER * i / (nx * 2) - PER / 2; a = x / PER * 6.28318; p = Vector((math.cos(a) * PER * fr, math.sin(a) * PER * fr, sd + j * .06)); n_ = noise.noise(p * 1.0) + .5 * noise.noise(p * 2.1) + .22 * noise.noise(p * 4.3) + .06 * noise.noise(p * 9); n_ = (1 - abs(n_) * 1.3) if ridge else .5 + .6 * n_; t = j / ny; v.append((x, y + dep * t, base + amp * n_ * math.sin(math.pi * min(1, t * .9 + .05)) - 1.2 * (1 - t)))
    w_ = nx * 2 + 1; put(mesh('bk', v, [(j * w_ + i, j * w_ + i + 1, (j + 1) * w_ + i + 1, (j + 1) * w_ + i) for j in range(ny) for i in range(nx * 2)]), m, smooth=True)
def rep(fn): # gambar benda pada kedua sisi sambungan
    n0 = len(ALL); fn(); new = ALL[n0:]
    for o in new:
        if o.type != 'MESH' and o.type != 'LIGHT': continue
        for dx in (-PER, PER):
            q = o.copy(); S.collection.objects.link(q); q.matrix_world = Matrix.Translation((dx, 0, 0)) @ o.matrix_world; ALL.append(q)
def rumah(x, y, z, sc, rot=0, roof=None):
    n0 = len(BUILD), len(GREEN); st = globals()['LIT']; k0 = len(bpy.data.lights); before = set(bpy.data.objects); house(x, y, rot, sc, roof or TILE); 
    for o in set(bpy.data.objects) - before:
        if o.type == 'LIGHT': o.data.energy *= sc * sc * 2.2
        o.matrix_world = Matrix.Translation((0, 0, z)) @ o.matrix_world; ALL.append(o)
FOR = mat('htn', '#16301a', '#3f6a34', scale=1.4, bump=.8); GUN = mat('gng', '#2c3a44', '#6d7f80', scale=.5, bump=.8)
def pohon(x, y, z, s_):
    before = set(bpy.data.objects); tree(x, y, s_); [(setattr(o, 'matrix_world', Matrix.Translation((0, 0, z)) @ o.matrix_world), ALL.append(o)) for o in set(bpy.data.objects) - before]
def lat_a(): # barisan gunung api, alur lereng memancar dari puncak
    def g():
        for x, y, h, r, sd in ((5, 78, 8.6, 12.5, 1), (-12.5, 84, 6.6, 11, 2), (-5, 92, 4.9, 9, 3), (15.5, 90, 5.6, 10, 4)): put(mesh('gn', *kerucut(h, r, sd)), GUN, (x, y, -4.1 - y * .075), smooth=True)
    rep(g); bukit(56, -1.6, 2.0, 3.3, GUN, fr=.045, ridge=False)
def kerucut(H=8.8, R=13.5, sd=0):
    v, f = [], []; n, m_ = 220, 70
    for j in range(m_ + 1):
        t = j / m_
        for i in range(n):
            a = i / n * 6.28318; c, s_ = math.cos(a), math.sin(a); r_ = R * ((1 - t) ** 1.28 * .93 + .055); w = noise.noise(Vector((c * 2.2, s_ * 2.2, t * 1.6 + sd * 9))) * 1.5; k = abs(math.sin(a * 8 + w * 2.2 + sd)); k2 = abs(math.sin(a * 19 + w * 5 + sd * 2)); amp = math.sin(math.pi * min(1, (1 - t) * 1.15)) ** .7; rr = r_ * (1 + .06 * noise.noise(Vector((c * 1.3, s_ * 1.3, sd * 5)))); v.append((c * rr, s_ * rr, (H + 4.1) * t - amp * (.55 * (1 - k) ** 2 + .22 * (1 - k2) ** 2) * (H / 8) - (.22 * (1 + math.sin(a * 2 + sd)) if j == m_ else 0)))
        if j: f += [((j - 1) * n + i, (j - 1) * n + (i + 1) % n, j * n + (i + 1) % n, j * n + i) for i in range(n)]
    return v, f
def lat_b(): # lereng bertingkat, hutan, rumah kecil
    bukit(30, -1.2, 2.4, 8.1, FOR, fr=.045, ridge=False, dep=9)
    def g():
        for i in range(26): kelapa(U(-18, 18), U(24, 29), 5, U(-.9, -.2), sc=U(.3, .48))
        for i in range(46): pohon(U(-18, 18), U(24, 30), U(-1.2, .0), U(.35, .7))
        for x in (-14, -11.6, -3, 5, 7.6, 14.6): rumah(x + U(-.5, .5), 24, -.7 + U(-.1, .3), .42, U(-.4, .4))
    rep(g)
def lat_c(): # desa
    def g():
        for x, sc_, rf in ((-15, .95, TILE), (-10.6, .85, THATCH), (-1.5, 1.0, TILE), (3.2, .85, TILE), (12.5, 1.0, THATCH)): rumah(x, 12, -1.0, sc_, U(-.35, .35), rf)
        for x in (-17.2, -12.9, -7.2, -5.4, 6.2, 8.7, 10.2, 15.8): kelapa(x, U(11, 14), U(4.4, 5.6), -1.1, sc=U(.85, 1.05))
        for x in (-8.6, -4, 1.2, 7.4, 15.2): pohon(x, 14.5, -1.1, U(1.1, 1.6))
        for x in (-13.6, -6.4, 5.4, 9.8): pisang(x, 10.8, U(.9, 1.15), -1.05)
    rep(g); put(frus(60, 3, 60, 3, 1.2, -2.2), MOSS, (0, 12, 0)); rep(lambda: [put(o_, BLADE[i % 3], (U(-18, 18), 9.6, -1.05), sc=2.6) for i, o_ in enumerate([tuft(9, .3, .02) for _ in range(130)])])
def lat_d(): # bambu & semak dekat, gelap
    def g():
        for cx in (-15, -13.6, 1.4, 2.6, 11.2):
            for i in range(9):
                x, ln, h = cx + U(-.7, .7), U(-.22, .22), U(6, 8.4); o = put(cyl(.062, .04, h, 8), BM, (x, U(3.8, 5), -1.6), (0, ln, 0), smooth=True)
                for j in range(12): t = U(.35, 1); put(LB[int(R() * 4)], None, (x + math.sin(ln) * h * t + U(-.35, .35), U(3.6, 5), -1.6 + math.cos(ln) * h * t), (0, 0, R() * 6), U(.22, .42))
        for x in (-9.5, -6.6, 6.4, 8.2, 16.2): pisang(x, 4.4, U(1.2, 1.55), -1.5)
        for i in range(24): before = set(bpy.data.objects); bush(U(-18, 18), 4, U(.5, .95)); [(setattr(o, 'matrix_world', Matrix.Translation((0, 0, -1.55)) @ o.matrix_world), ALL.append(o)) for o in set(bpy.data.objects) - before]
    rep(g)
SPP = 40
if __name__ == "__main__":
    SPP = int(os.environ.get('SPP', 40)); q = sys.argv[1]
    if q == 'tanah':
        for i, L in enumerate([2.4, 4, 7, 12]): reset(); tanah(L, seed=11 + i * 7); print(L, round(shoot(f'tanah/t{i}', -.35, L + .35, -4.4, .5, 110, SPP, 7)), 'dtk', flush=True)
    if q == 'padi': benda('padi', padi, (-.48, .48, -.06, .72), 170) # nmz
    if q == 'benda':
        benda('obor0', obor_tiang, (-.4, .4, -.1, 1.9), on=False); benda('obor1', obor_tiang, (-.4, .4, -.1, 1.9)); benda('pagar', pagar, (-.65, .65, -.12, .95), 160); benda('padi', padi, (-.48, .48, -.06, .72), 170); benda('guci', guci, (-.35, .35, -.08, .65), 160); benda('rakit', rakit, (-1.5, 1.5, -.4, 1.05), 130); benda('gubuk', gubuk, (-2, 2, -.15, 3.1), 115); benda('gapura', gapura, (-.8, .8, -.15, 3.9), 115)
        benda('palem', palem_depan, (-3, 3, -.2, 6.6), 90); benda('pisang', pisang, (-1.6, 1.6, -.15, 2.3), 110); benda('semak', lambda: (bush(0, 0, .55), bush(.6, .2, .4), bush(-.55, .1, .42)), (-1.3, 1.3, -.1, .85), 120)

    if q == 'latar':
        S.view_settings.exposure = .9
        for nm, fn, sd, z0, z1 in (('a', lat_a, 5, -1.5, 10), ('b', lat_b, 6, -1.5, 5.6), ('c', lat_c, 7, -1.6, 6.4), ('d', lat_d, 9, -1.7, 7.3)):
            if len(sys.argv) > 2 and nm not in sys.argv[2]: continue
            random.seed(sd); reset(); GREEN.clear(); BUILD.clear(); LIT.clear(); fn(); print(nm, len(ALL), round(shoot(f'latar/{nm}', -18, 18, z0, z1, 60, SPP, 4)), 'dtk', flush=True)
