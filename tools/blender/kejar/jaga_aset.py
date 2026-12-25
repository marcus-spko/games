"""Gambar untuk level Jaga (kamera miring 35 derajat), Level 2, dan cerita. python3 jaga_aset.py tokoh|dekat|dunia"""
import sys, os; Q = sys.argv[1]; PILIH = sys.argv[2:]; sys.argv = ['x']; SPPX = int(os.environ.get('SPP', 32)); MIR = 35
ya = lambda n: not PILIH or n in PILIH
if Q in ('tokoh', 'dekat'):
    import tokoh as T
    from tokoh import *
    def go(nm, r, box, ppu, pitch=MIR, spp=None): t = shoot(nm, *box, ppu, spp or SPPX, pitch); [bpy.data.objects.remove(l) for l in getattr(r, 'L', [])]; r.clear(); print(nm, round(t, 1), flush=True)
    from jaga_aset_lib import tanduk, mahkota
    def kulit(c1, c2, eye='#ffd84a'): T.TSK = mat('tk' + c1, c1, c2, scale=7, rough=.5, bump=.08); T.TEY = mat('te' + eye, eye, emit=2.4)
def kelelawar(p):
    r = Rig(-.5); B = mat('klw', '#3a2a4a', '#5c4470', scale=9, rough=.7); W_ = mat('klws', '#5a3560', '#7a4a78', scale=5, rough=.6); a = math.sin(p * 6.28318) * 1.0; z = .35 + .06 * math.cos(p * 6.28318); c = np.array([0, 0, z])
    r(sdf([ell(c, (.15, .11, .11)), ell(c + [.13, 0, .05], (.09, .085, .085))] + [cap(c + [.12, s_ * .05, .11], c + [.11, s_ * .08, .22], .03, .008) for s_ in (-1, 1)], .03, .009), B)
    for s_ in (-1, 1):
        e = c + [.20, s_ * .042, .07]; r(sdf([ell(e, (.018, .022, .024))], .01, .005), mat('kle', '#ff6a3a', emit=3)); v, f = [], []; n = 9
        for i in range(n):
            t = i / (n - 1); an = a * (.55 + .45 * t); y = s_ * (.07 + .46 * t * math.cos(an)); zz = z + .46 * t * math.sin(an) + .02; ch = .15 * (1 - t * .55); sc = .05 * abs(math.sin(t * 9.4))
            v += [(.08 - .06 * t * t, y, zz + .01), (.08 - .06 * t * t - ch * .5, y, zz + .02), (-ch + sc, y, zz - .01)]
        for i in range(n - 1): f += [(3 * i, 3 * i + 1, 3 * i + 4, 3 * i + 3), (3 * i + 1, 3 * i + 2, 3 * i + 5, 3 * i + 4)]
        r(mesh('syp', v, f), W_)
    r.L = []; return r
if Q == 'tokoh':
    if ya('sari'):
        for m, L in (('lari', [run(i / 16) for i in range(16)]), ('diam', [diam(i / 10) for i in range(10)]), ('kilat', KILAT), ('jatuh', JATUH), ('menang', [menang(i / 10) for i in range(10)])): [go(f'jaga/sari/{m}{i:02d}', sari(p), SB, 120) for i, p in enumerate(L)]
    if ya('tuyul'): [go(f'jaga/tuyul/{m}{i:02d}', tuyul(i / n, m), TB, 120) for m, n in (('lari', 12), ('ejek', 8), ('takut', 8)) for i in range(n)]
    if ya('buto'): kulit('#7a3226', '#b05a3c', '#ffe08a'); HIAS.append(tanduk); [go(f'jaga/buto/{m}{i:02d}', tuyul(i / n, m), TB, 200) for m, n in (('lari', 14),) for i in range(n)]; HIAS.pop()
    if ya('celeng'): [go(f'jaga/celeng/{m}{i:02d}', celeng(i / 10), (-1, 1.1, -.1, 1.1), 120) for m in ('lari',) for i in range(10)]
    if 'ucil' in PILIH: T.KARUNG[0] = False; [go(f'ucil/{m}{i:02d}', tuyul(i / (n - (m == 'lompat')), m), TB, 170, 7) for m, n in (('lari', 18), ('lompat', 8), ('panggil', 16)) for i in range(n)]
    if 'raja' in PILIH: T.KARUNG[0] = False; kulit('#3c2a52', '#6a4a86', '#ff5a3a'); HIAS.append(mahkota); [go(f'raja/{m}{i:02d}', tuyul(i / n, m), (-.6, .6, -.08, 1.40), 210, 7) for m, n in (('lari', 18),) for i in range(n)]; HIAS.pop()
    if 'raja5' in PILIH: # Level 5: melempar karung, kaget terkena Jamu, lalu kabur tanpa mahkota
        T.KARUNG[0] = False; kulit('#3c2a52', '#6a4a86', '#ff5a3a'); BK = (-.75, .75, -.08, 1.72)
        HIAS.append(mahkota); [go(f'rajak/{nm}{i:02d}', tuyul(i / n, m), BK, 200, 7) for nm, m, n in (('lempar', 'lempar', 12), ('kaget', 'takut', 8)) for i in range(n)]; [go(f'jaga/raja/lempar{i:02d}', tuyul(i / 10, 'lempar'), BK, 160) for i in range(10)]; HIAS.pop()
        HIAS.append(tanduk); [go(f'rajab/{nm}{i:02d}', tuyul(i / n, m), (-.6, .6, -.08, 1.40), 210, 7) for nm, m, n in (('lari', 'lari', 18), ('kaget', 'takut', 8)) for i in range(n)]; HIAS.pop()
        import jaga_aset_lib as JL; JL.tanduk = lambda *a: None; q_ = Rig(-.6); JL.mahkota(q_, np.array([0, 0, 0.]), np.array([1., 0, .0]), np.array([0, 0, 1.]), np.array([0, 1., 0]), 0); [bpy.data.objects.remove(o) for o in q_.o[-1:]]; q_.o.pop(); go('benda/mahkota', q_, (-.26, .26, .02, .34), 420, 14)
    if 'ketapel' in PILIH:
        def ikat(r, hd, hf, hu, Y, p): pr = [hd + hf * .186 * math.cos(t) + Y * .180 * math.sin(t) + hu * (.075 + .01 * math.cos(t)) for t in np.linspace(0, 6.2832, 30)]; r(sdf([cap(a, b, .017) for a, b in zip(pr, pr[1:])], .008, .008), RED); k = hd - hf * .19 + hu * .07; r(strip([k, k - hf * .08 - hu * .03, k - hf * .15 - hu * (.08 + .02 * wave(p))], [.02, .03, .035], Y), RED)
        T.KARUNG[0] = False; kulit('#4f7a3c', '#8fb862', '#ffd84a'); HIAS.append(ikat); [go(f'ketapel/{m}{i:02d}', tuyul(i / (n - 1), m), TB, 170, 7) for m, n in (('bidik', 9), ('tembak', 6)) for i in range(n)]; HIAS.pop()
    if ya('kelelawar'): [go(f'jaga/kelelawar/terbang{i:02d}', kelelawar(i / 8), (-.5, .5, -.05, .85), 120) for i in range(8)]
if Q == 'dekat':
    HALUS[0] = .55
    if ya('kaget'):
        B = dict(wind=.4, L=(12, 15, 0), R=(-9, 9, 0), buka=.05); P = campur([(0, D(ph=0, **B, lean=8, bungkuk=10, nod=20, toleh=-4, AL=(20, 60), AR=(6, 54), alis=-.2, mulut=0.)), (.45, D(ph=.2, **B, lean=6, bungkuk=8, nod=14, toleh=-14, AL=(24, 70), AR=(10, 64), alis=0., mulut=.1)), (.7, D(ph=.3, **B, lean=-3, bungkuk=0, nod=-2, toleh=-28, AL=(34, 100), AR=(16, 96), alis=1., mulut=1.)), (1, D(ph=.4, **B, lean=-2, bungkuk=0, nod=0, toleh=-30, AL=(34, 104), AR=(16, 100), alis=.9, mulut=.7))], 10); [go(f'adegan/kaget{i:02d}', sari(p), (-.72, .62, .72, 1.62), 520, 5, 40) for i, p in enumerate(P)]
    if ya('ucil'): [go(f'adegan/ucil{i:02d}', tuyul(i / 8, 'takut'), (-.62, .62, .18, 1.04), 520, 5, 40) for i in range(8)]
    if ya('raja'): kulit('#3c2a52', '#6a4a86', '#ffb030'); HIAS.append(mahkota); [go(f'adegan/raja{i:02d}', tuyul(i / 10 * .5, 'marah'), (-.62, .62, .22, 1.18), 520, 5, 40) for i in range(8)]
if Q == 'dunia':
    import dunia as Dn
    from dunia import *
    def cek(nm, fn, box, ppu, pitch, seed=3): random.seed(seed); reset(); GREEN.clear(); BUILD.clear(); LIT.clear(); fn(); [ALL.append(o) for o in GREEN + BUILD if o not in ALL]; print(nm, round(shoot(f'benda/{nm}', *box, ppu, SPPX, pitch)), flush=True)
    def bilah(): [put(cyl(.062, .062, 1.5, 10), BM, (-.42 + i * .14, .75, -.06), (1.5708, 0, 0), smooth=True) for i in range(7)]; [put(cyl(.045, .045, 1.02, 8), BM, (-.51, y, -.14), (0, 1.5708, 0), smooth=True) for y in (-.6, .5)]; [put(ico(2), TALI, (-.42 + i * .14, -.62, -.02), sc=(.055, .05, .07), smooth=True) for i in range(7)]
    def tiangjembatan(): put(cyl(.09, .075, 5.0, 10), BM, (0, 0, -5.0), smooth=True); put(cyl(.05, .05, .8, 8), BM, (-.4, -.1, -.35), (0, 1.5708, 0), smooth=True); put(ico(2), TALI, (0, -.1, -.33), sc=(.12, .1, .1), smooth=True)
    def bambu(): put(cyl(.05, .046, 1.25, 10), BM, smooth=True); [put(cyl(.056, .056, .025, 10), BM, (0, 0, k)) for k in (.3, .65, 1.0)]
    def lumbung():
        gubuk(); G_ = mat('gonil', '#8a6a3c', '#c8a468', scale=60, kind='weave', bump=.6)
        for x, y, z in ((-.6, -.2, .68), (0, -.15, .68), (.6, -.2, .68), (-.3, 0, 1.02), (.35, 0, 1.02), (-1.3, -1.0, 0), (-1.75, -.8, 0), (1.45, -1.0, 0)): put(sdf([ell((x, y, z + .2), (.25, .2, .22)), cap((x, y, z + .38), (x + .03, y, z + .48), .05, .08)], .06, .018), G_)
        lamp((.5, -1.1, 1.6), 40)
    def alas(): # alas kurungan
        put(cyl(.98, .98, .07, 40), mat('als', '#6b4a24', '#a8793c', scale=8, kind='wood', bump=.4)); P = [np.array([.95 * math.cos(t), .95 * math.sin(t), .08]) for t in np.linspace(0, 6.2832, 40)]; put(sdf([cap(a, b, .04) for a, b in zip(P, P[1:])], .01, .015), TALI)
    def karungbatu():
        G_ = mat('gonib', '#8a6a3c', '#c8a468', scale=60, kind='weave', bump=.8); put(sdf([ell((0, 0, .34), (.52, .4, .34)), ell((0, .05, .55), (.40, .34, .26))], .12, .012), G_); P = [np.array([.36 * math.cos(t), .05 + .28 * math.sin(t), .74 + .03 * math.sin(t * 5)]) for t in np.linspace(0, 6.2832, 40)]; put(sdf([cap(a, b, .055) for a, b in zip(P, P[1:])], .03, .012), G_)
        for i in range(26): a = U(0, 6.28); d = U(0, .27) ** .9; put(rockmesh(U(.07, .13), U(.06, .1), U(.07, .1), i), ROCK[i % 4], (d * math.cos(a) * 1.1, .05 + d * math.sin(a) * .8, .74 + U(-.05, .13)), (U(0, 3), U(0, 3), 0))
        for x, y in ((.62, -.35), (.8, -.2), (-.66, -.3)): put(rockmesh(.11, .09, .09, x * 9), ROCK[1], (x, y, .08))
    if ya('kecil'):
        cek('bilah', bilah, (-.56, .56, -.55, .25), 130, 7); cek('tiang', tiangjembatan, (-.5, .5, -4.6, .1), 100, 7); cek('bambu', bambu, (-.12, .12, -.1, 1.3), 130, MIR); cek('alas', alas, (-1.1, 1.1, -.75, .85), 120, MIR); cek('lumbung', lumbung, (-2.3, 2.3, -1.4, 3.3), 110, MIR); cek('karungbatu', karungbatu, (-1.0, 1.0, -.12, 1.08), 420, 18)
        cek('pagarj', pagar, (-.65, .65, -.2, .95), 120, MIR); cek('oborj', obor_tiang, (-.4, .4, -.2, 1.9), 110, MIR); cek('gucij', guci, (-.35, .35, -.25, .65), 120, MIR)
    if ya('arena'):
        random.seed(5); reset(); GREEN.clear(); BUILD.clear(); LIT.clear(); LX, LY = 19, 15.5
        TNH = mat('tnhj', '#3a2b1c', '#6d5236', scale=1.1, bump=.5); jr = lambda x, y: math.hypot(x / 9.6, y / 7.4) + .16 * noise.noise(Vector((x * .35, y * .35, 2))) # halaman tanah di tengah, rumput di tepi
        nx, ny = 330, 270; Vh = [(-LX - 4 + i * .15, -LY - 6 + j * .15, .05 * noise.noise(Vector((i * .094, j * .094, 0)))) for j in range(ny) for i in range(nx)]; hl = mesh('hlm', Vh, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)])
        at = hl.color_attributes.new('lumut', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.array([[min(1, max(0, (jr(v[0], v[1]) + .10 * noise.noise(Vector((v[0] * 1.6, v[1] * 1.6, 4))) - .92) * 4.5))] * 3 + [1] for v in Vh], np.float32).ravel()) # tanah berangsur menjadi rumput
        N_, L_ = TNH.node_tree.nodes, TNH.node_tree.links; bs = N_['Principled BSDF']; asal = bs.inputs['Base Color'].links[0].from_socket; vc = N_.new('ShaderNodeVertexColor'); vc.layer_name = 'lumut'; mx = N_.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L_.new(vc.outputs[0], mx.inputs[0]); L_.new(asal, mx.inputs[6]); mx.inputs[7].default_value = (.022, .050, .012, 1); L_.new(mx.outputs[2], bs.inputs['Base Color']); put(hl, TNH, smooth=True)
        vv, ff = [[], [], []], [[], [], []]; n = 0
        while n < 95000:
            x, y = U(-LX - 2, LX + 2), U(-LY - 3, LY + 7); q = jr(x, y)
            if R() > min(1, max(.02, (q - .78) * 3.2)): continue
            n += 1; g = int(R() * 3); H = U(.10, .26) * (1 + .6 * min(1, max(0, q - 1))); a = U(-.5, .5); w = U(.012, .022); k = len(vv[g]); dy = U(-.08, .08)
            for t, z in ((0, 0), (.5, .62), (1, 1)): ww = w * (1 - t * .8); xx = x + a * H * t * t * 1.4; vv[g] += [(xx - ww, y + dy * t, H * z), (xx + ww, y + dy * t, H * z)]
            ff[g] += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 5, k + 4)]
        for g in range(3): put(mesh('rj', vv[g], ff[g]), BLADE[g])
        for i in range(150): x, y = U(-LX, LX), U(-LY, LY + 4); put(rockmesh(U(.05, .16), U(.05, .12), .07, i), ROCK[i % 4], (x, y, .02))
        for i in range(46): # semak & pohon di pinggir
            a = i / 46 * 6.28318; x, y = math.cos(a) * U(16.0, 18.5), math.sin(a) * U(12.4, 14.5) + .6
            if y < -11: pisang(x, y, U(.5, .8)) if i % 4 == 0 else None; continue
            pohon(x, y, 0, U(1.0, 1.7)) if i % 3 else pisang(x, y, U(.8, 1.2))
        for x, y, s_ in ((-11, 13.5, 1.0), (0, 14.5, 1.1), (10.5, 13.2, 1.0)): rumah(x, y, 0, s_, 0)
        for x, y in ((-9.5, 6.6), (9.5, 6.6), (-9.8, -6.4), (9.8, -6.4)): lamp((x, y, 1.9), 170, size=.3)
        lamp((0, -1.5, 3.2), 260, size=.6); [ALL.append(o) for o in GREEN + BUILD if o not in ALL]; S.view_settings.exposure = .75; p = math.radians(MIR); hz = 13.5; print('arena', len(ALL), round(shoot('jaga/arena', -LX, LX, -hz * .72, hz * .72 + 2.0, 54, SPPX, MIR, solid=True)), flush=True)
