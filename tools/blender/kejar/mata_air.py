"""Level 8 Jaga Mata Air (kamera miring 35 derajat). python3 mata_air.py tokoh|dunia [nama ...] · keluaran /home/claude/kt/mata/"""
import sys, os; Q8 = sys.argv[1]; PL8 = sys.argv[2:]; sys.argv = ['x']; SPP8 = int(os.environ.get('SPP', 32)); MIR = 35
ya = lambda n: not PL8 or n in PL8
if Q8 == 'tokoh':
    import tokoh as T
    from tokoh import *
    def go(nm, r, box, ppu=130): t = shoot('mata/' + nm, *box, ppu, SPP8, MIR); [bpy.data.objects.remove(l) for l in getattr(r, 'L', [])]; r.clear(); print(nm, round(t, 1), flush=True)
    def kulit(c1, c2, eye='#ffd84a'): T.TSK = mat('tk' + c1, c1, c2, scale=7, rough=.5, bump=.08); T.TEY = mat('te' + eye, eye, emit=2.4)
    def syal(r, hd, hf, hu, Y, p): # syal emas: tanda Ucil di pihak kita
        c = hd - hu * .215 - hf * .01; pr = [c + hf * .115 * math.cos(t) + Y * .125 * math.sin(t) for t in np.linspace(0, 6.2832, 25)]; r(sdf([cap(a, b, .038) for a, b in zip(pr, pr[1:])], .012, .009), SEL); k = c - hf * .11 + Y * .05; r(strip([k, k - hf * .07 - hu * .04, k - hf * .13 - hu * (.10 + .03 * wave(p)), k - hf * .17 - hu * (.18 - .04 * wave(p, 1, .2))], [.03, .042, .045, .03], Y), SEL)
    def ikat(r, hd, hf, hu, Y, p): pr = [hd + hf * .186 * math.cos(t) + Y * .180 * math.sin(t) + hu * (.075 + .01 * math.cos(t)) for t in np.linspace(0, 6.2832, 30)]; r(sdf([cap(a, b, .017) for a, b in zip(pr, pr[1:])], .008, .008), RED); k = hd - hf * .19 + hu * .07; r(strip([k, k - hf * .08 - hu * .03, k - hf * .15 - hu * (.08 + .02 * wave(p))], [.02, .03, .035], Y), RED)
    GERAK = (('lari', 12), ('bidik', 6), ('tembak', 5)); BU = (-.65, .65, -.08, 1.14)
    if ya('ucil'): T.KARUNG[0] = False; HIAS.append(syal); [go(f'ucil/{m}{i:02d}', tuyul(i / (n if m in ('lari', 'ejek') else n - 1), m), BU) for m, n in GERAK + (('ejek', 8),) for i in range(n)]; HIAS.pop()
    if ya('ketapel'): T.KARUNG[0] = False; kulit('#4f7a3c', '#8fb862', '#ffd84a'); HIAS.append(ikat); [go(f'ketapel/{m}{i:02d}', tuyul(i / (n if m == 'lari' else n - 1), m), BU) for m, n in GERAK for i in range(n)]; HIAS.pop()
    KS = mat('kls8', '#6a3f58', '#a96a86', scale=6, rough=.45, bump=.06); BT8 = mat('bt8', '#3c4246', '#8b948f', scale=1.6, bump=.9, rough=.85); LM8 = mat('lm8', '#1f3a18', '#5d8a34', scale=5, bump=.7, rough=.9); CW = mat('cw8', '#c9852c', '#eab35a', scale=20, kind='weave', bump=.3)
    def gumpal8(c, sc, seed): # batu besar bersudut
        rg = np.random.RandomState(seed); P = [ell(c, (.62 * sc, .58 * sc, .44 * sc))]; [P.append(ell(c + np.array([math.cos(a) * .34, math.sin(a) * .32, z]) * sc, np.array([.34, .32, .28]) * sc * rg.uniform(.8, 1.15))) for a, z in zip(np.linspace(0, 6.28, 8)[:-1], rg.uniform(-.14, .2, 7))]; return P
    def sumbat(angkat=1., p=0., jalan=False, kaget=0.): # angkat 1 = batu di atas kepala (perut terlihat), 0 = meringkuk di bawah batu
        r = Rig(-1.15 if not jalan else -.55); Y = np.array([0, 1., 0]); w2, w1 = wave(p, 2), wave(p); g = .05 * w1 if jalan else 0; k = angkat; n = np.array; b = .02 * w2 if k > .5 else 0; z0 = .16 if jalan else 0
        Hb = n([0, g, .40 + z0 + b * .5]); hd = n([.12 * k + .05, g * .6, (.96 + z0 + b) * k + .52 * (1 - k)]); leg = []
        for s_, o in ((1, 0), (-1, .5)):
            if jalan: a = d2(28 * wave(p, 1, o)); h = Hb + Y * s_ * .22 - n([0, 0, .12]); f_ = h + n([math.sin(a) * .3, 0, -.30 + max(0, wave(p, 1, o + .25)) * .08]); leg += [cap(h, f_, .15, .11), cap(f_, f_ + n([.13, 0, -.03]), .10, .08)]
            else: h = Hb + Y * s_ * .26 - n([0, 0, .2]); f_ = n([.46, s_ * .34, .10]); leg += [cap(h, f_, .16, .11), cap(f_, f_ + n([.05, s_ * .02, .12]), .10, .085)]
        r(sdf([ell(Hb, (.50, .50 + .02 * w2, .40)), ell(Hb + n([.16, 0, -.03]), (.42, .43, .33)), ell(hd, (.29, .33, .27)), ell(hd + n([.10, 0, -.10]), (.21, .25, .14)), cap(Hb + n([0, 0, .25]), hd, .30, .22)] + [cap(hd + Y * s_ * .24, hd + Y * s_ * .42 + n([-.05, 0, .06]), .08, .02) for s_ in (-1, 1)] + leg, .06, .016), KS)
        r(sdf([cap(Hb - n([0, 0, .20]), Hb - n([0, 0, .06]), .44, .50)], .03, .02), CW); r(sdf([ell(Hb + n([.555, 0, .02]), (.02, .035, .035))], .005, .008), LIP)
        by = (1.58 + z0 + .035 * w2) * k + .60 * (1 - k); cb = n([-.40 * k, g * .8, by])
        for s_ in (-1, 1): s0 = Hb + n([0, s_ * .40, .28]); tg = cb + n([.20, s_ * .54, -.20 if k > .4 else -.30]); e = (s0 + tg) / 2 + n([.04, s_ * .16, -.03]); r(sdf([cap(s0, e, .11, .095), cap(e, tg, .095, .075), ell(tg, (.10, .08, .09))], .03, .014), KS)
        r(sdf(gumpal8(cb, 1.12, 5), .16, .02), BT8); r(sdf([ell(cb + n([-.10, .16, .47]), (.36, .30, .09)), ell(cb + n([.30, -.32, .33]), (.20, .16, .09)), ell(cb + n([.02, -.10, .50]), (.18, .22, .07))], .08, .018), LM8)
        for s_ in (-1, 1): # mata: mengintip lewat celah bila meringkuk
            e = hd + n([.275, s_ * .115, .055]) if k > .35 else n([.74, s_ * .13, .24]); m_ = .062 if kaget else .048
            if k <= .35 and s_ > 0: r(sdf([ell(n([.70, 0, .24]), (.05, .30, .10))], .02, .012), HAIR)
            r(sdf([ell(e, (.03, .055, m_ if k > .35 else .03))], .01, .007), TEY); r(sdf([ell(e + n([.027, 0, 0]), (.01, .02, .022 if kaget else .03 if k > .35 else .02))], .005, .005), PUP)
            if k > .35: q = .03 if kaget else -.02; r(sdf([cap(e + n([.02, -s_ * .05, .07 + q * -.6]), e + n([.0, s_ * .06, .085 + q]), .015)], .01, .007), HAIR)
        if k > .35:
            mo = hd + n([.30, 0, -.12]); r(sdf([ell(mo, (.04, .10, .05 + .02 * w2 + .03 * kaget))], .01, .008), LIP); r(sdf([cap(mo + n([.02, 0, -.02]), mo + n([.08, 0, -.10 - .015 * w2]), .045, .04)], .01, .008), RED)
            for s_ in (-1, 1): r(sdf([ell(hd + n([.17, s_ * .21, .13]), (.018, .018, .028))], .005, .006), KACA) # keringat
        hw = r.m @ Vector(hd); r.L = [light('POINT', hw + Vector((.15, -1.2, .5)), (1, .86, .70), 9, .3)]; return r
    BSB = (-1.2, 1.2, -.3, 2.5)
    if ya('sumbat'):
        for i in range(10): go(f'sumbat/jalan{i:02d}', sumbat(1, i / 10, True), BSB, 120)
        for i in range(8): go(f'sumbat/buka{i:02d}', sumbat(1, i / 8), BSB, 120)
        for i in range(6): t_ = i / 5; go(f'sumbat/tutup{i:02d}', sumbat(1 - t_ * t_ * (3 - 2 * t_), 0), BSB, 120)
        for i in range(4): go(f'sumbat/kaget{i:02d}', sumbat(1, i / 4, True, 1), BSB, 120)
if Q8 == 'dunia':
    import dunia as Dn
    from dunia import *
    TNL = mat('tnl8', '#2b2a24', '#6a6650', scale=1.1, bump=.5); BC = mat('bc8', '#3d4345', '#8f968c', scale=2.6, bump=.7, rough=.85); BC2 = mat('bc82', '#2c3234', '#6f7a72', scale=1.4, bump=.9, rough=.9); AIR8 = mat('air8', '#0d3f4c', '#2a8a96', scale=1.2, bump=.12, rough=.06); LMP = mat('lmp8', '#241a12', '#4a3826', scale=2, bump=.5, rough=.5); PER_ = mat('per8', '#d8c68a', emit=.5)
    def cek(nm, fn, box, ppu, seed=3): random.seed(seed); reset(); GREEN.clear(); BUILD.clear(); LIT.clear(); fn(); [ALL.append(o) for o in GREEN + BUILD if o not in ALL]; print(nm, round(shoot('mata/' + nm, *box, ppu, SPP8, MIR)), flush=True)
    def cincin_batu(rx, ry, n, w, h, z=0, m=None):
        for i in range(n): a = (i + .5) / n * 6.2832; o = put(rockmesh(w * U(.92, 1.08), h * U(.9, 1.12), .15, R() * 60), m or BC, (math.cos(a) * rx, math.sin(a) * ry, z + h), (0, 0, a + 1.5708))
    def pancuran(): # jaladwara: pilar batu candi, kepala makara memancurkan air ke kolam
        cincin_batu(1.28, .98, 19, .20, .15); put(cyl(1.24, 1.24, .12, 48), AIR8, (0, 0, .04), sc=(1, .76, 1), smooth=True)
        for i in range(26): a = U(0, 6.28); put(ico(2, .5), MOSS, (math.cos(a) * 1.33, math.sin(a) * 1.02, U(.12, .32)), sc=(U(.10, .26), U(.08, .16), U(.04, .10)), smooth=True)
        y = 1.02
        for hx_, hy, h, z in ((.72, .34, .24, 0), (.62, .28, .16, .24), (.50, .22, 1.02, .40), (.60, .27, .10, 1.42), (.70, .31, .12, 1.52), (.56, .25, .14, 1.64), (.38, .18, .16, 1.78), (.20, .12, .22, 1.94)): o = put(frus(hx_, hy, hx_ * .96, hy * .96, h, 0), BC, (0, y, z))
        for s_ in (-1, 1): put(frus(.09, .06, .07, .05, .24, 0), BC, (s_ * .60, y - .22, 1.64)); put(sdf([ell((s_ * .36, y - .24, .62), (.08, .03, .10)), ell((s_ * .36, y - .24, .86), (.06, .03, .07))], .03, .014), BC2)
        c = np.array([0, y - .30, 1.12]); P = [ell(c, (.27, .24, .25)), cap(c + [0, -.10, .02], c + [0, -.42, .08], .17, .12), cap(c + [0, -.42, .08], c + [0, -.50, .24], .11, .07), cap(c + [0, -.50, .24], c + [0, -.40, .33], .07, .04), cap(c + [0, -.08, -.14], c + [0, -.36, -.16], .13, .09)] + [ell(c + [s_ * .15, -.16, .15], (.085, .08, .08)) for s_ in (-1, 1)] + [q for s_ in (-1, 1) for q in (cap(c + [s_ * .22, .02, .06], c + [s_ * .36, .06, .20], .09, .06), cap(c + [s_ * .36, .06, .20], c + [s_ * .30, .04, .34], .06, .035), ell(c + [s_ * .27, 0, -.12], (.08, .08, .10)))]
        put(sdf(P, .035, .013), BC, smooth=True); put(sdf([ell(c + [0, -.38, -.03], (.085, .10, .045))], .01, .01), LMP)
        for s_ in (-1, 1): put(ico(2), PER_, tuple(c + np.array([s_ * .155, -.235, .165])), sc=.032, smooth=True); put(sdf([cap(c + [s_ * .07, -.41, .02], c + [s_ * .075, -.43, -.07], .022, .006)], .005, .006), BC)
        for x, z in ((-.5, 1.6), (.42, 1.72), (-.2, 1.98), (.58, .3), (-.62, .28), (0, 1.42)): put(ico(2, .5), MOSS, (x, y - .20, z), sc=(U(.12, .26), .12, U(.04, .09)), smooth=True)
        grass_strip(-1.5, 1.5, .85, 1.5, 150, .24); grass_strip(-1.75, -1.3, -.7, .8, 50, .2); grass_strip(1.3, 1.75, -.7, .8, 50, .2)
    def batu(): put(rockmesh(.26, .20, .23, 4), ROCK[1], (0, 0, .20)); put(ico(2, .5), MOSS, (-.04, .02, .385), sc=(.16, .14, .03), smooth=True)
    if ya('pancuran'): cek('pancuran', pancuran, (-1.9, 1.9, -1.0, 2.8), 120)
    if ya('batu'): cek('batu', batu, (-.4, .4, -.2, .55), 130)
    JALUR = [(6, 0), (5.7, -1.6), (4.6, -3.2), (2.6, -4.6), (.9, -6.0), (.25, -7.6), (0, -10), (0, -18)]
    def jpar(x, y): # jarak ke parit terdekat
        x = abs(x); d = 9
        for (a, b), (c, e) in zip(JALUR, JALUR[1:]): L = (c - a) ** 2 + (e - b) ** 2; t = max(0, min(1, ((x - a) * (c - a) + (y - b) * (e - b)) / L)); d = min(d, math.hypot(x - a - t * (c - a), y - b - t * (e - b)))
        return d
    if ya('arena'):
        random.seed(8); reset(); GREEN.clear(); BUILD.clear(); LIT.clear(); LX, LY = 19, 15.5
        jr = lambda x, y: math.hypot(x / 11.0, (y + .4) / 6.6) + .16 * noise.noise(Vector((x * .35, y * .35, 7))); nx, ny = 440, 360; q8 = .1125
        Vh = []
        for j in range(ny):
            for i in range(nx): x, y = -LX - 4 + i * q8, -LY - 6 + j * q8; d = jpar(x, y); Vh.append((x, y, .05 * noise.noise(Vector((x * .63, y * .63, 0))) - .34 * max(0, 1 - (d / .52) ** 2) + .07 * max(0, 1 - abs(d - .72) / .22)))
        hl = mesh('hlm', Vh, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]); at = hl.color_attributes.new('lumut', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.array([[min(1, max(0, (jr(v[0], v[1]) + .12 * noise.noise(Vector((v[0] * 1.6, v[1] * 1.6, 4))) - .80) * 3.6)) * (0 if jpar(v[0], v[1]) < .5 else 1)] * 3 + [1] for v in Vh], np.float32).ravel())
        N_, L_ = TNL.node_tree.nodes, TNL.node_tree.links; bs = N_['Principled BSDF']; asal = bs.inputs['Base Color'].links[0].from_socket; vc = N_.new('ShaderNodeVertexColor'); vc.layer_name = 'lumut'; mx = N_.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L_.new(vc.outputs[0], mx.inputs[0]); L_.new(asal, mx.inputs[6]); mx.inputs[7].default_value = (.018, .050, .022, 1); L_.new(mx.outputs[2], bs.inputs['Base Color']); put(hl, TNL, smooth=True)
        for (a, b), (c, e) in zip(JALUR, JALUR[1:]): # batu tepi parit
            L = math.hypot(c - a, e - b)
            for k in range(int(L / .36)):
                t = (k + .5) * .36 / L; ux, uy = (c - a) / L, (e - b) / L
                for sd in (-1, 1):
                    x, y = a + (c - a) * t - uy * sd * .66, b + (e - b) * t + ux * sd * .66
                    if jpar(x, y) < .56 or math.hypot((x - 6) / 1.5, (y - 1.2) / 1.2) < 1 or R() < .12: continue
                    for m_ in (1, -1): put(rockmesh(U(.12, .19), U(.08, .13), U(.10, .15), R() * 60), BC if R() < .6 else BC2, (x * m_, y, .05), (0, 0, math.atan2(uy, ux) * m_ + U(-.2, .2)))
        vv, ff = [[], [], []], [[], [], []]; n = 0
        while n < 80000:
            x, y = U(-LX - 2, LX + 2), U(-LY - 3, LY + 2); q = jr(x, y)
            if R() > min(1, max(.03, (q - .72) * 3.0)) or jpar(x, y) < .62: continue
            n += 1; g = int(R() * 3); H = U(.10, .27) * (1 + .7 * min(1, max(0, q - 1))); a = U(-.5, .5); w = U(.012, .022); k = len(vv[g]); dy = U(-.08, .08)
            for t, z in ((0, 0), (.5, .62), (1, 1)): ww = w * (1 - t * .8); xx = x + a * H * t * t * 1.4; vv[g] += [(xx - ww, y + dy * t, H * z), (xx + ww, y + dy * t, H * z)]
            ff[g] += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 5, k + 4)]
        for g in range(3): put(mesh('rj', vv[g], ff[g]), BLADE[g])
        for i in range(120): x, y = U(-LX, LX), U(-LY, 8); jpar(x, y) > .8 and put(rockmesh(U(.06, .2), U(.05, .12), .09, i), ROCK[i % 4], (x, y, .02))
        for i in range(70): x, y = U(-11, 11), U(-7.5, 7); jpar(x, y) > 1.0 and math.hypot(abs(x) - 6, y - 1.2) > 2.2 and put(rockmesh(U(.28, .55), .05, U(.22, .4), i + 9), BC2 if i % 2 else BC, (x, y, .0), (0, 0, U(0, 3))) # lempeng batu tua di lantai
        def hb(x): return 3.4 + 3.6 * math.exp(-((x - .5) / 8.5) ** 2) + 1.0 * noise.noise(Vector((x * .35, 3, 1))) # siluet tebing: seperti punggung yang membungkuk
        KT = mat('kt8', '#26302a', '#5f7060', scale=.7, bump=.9, rough=.9); V = []; mx_, mz_ = 260, 60
        for j in range(mz_ + 1):
            for i in range(mx_ + 1): x = -23 + 46 * i / mx_; t = j / mz_; h = hb(x); a_ = t * 1.75; y = 10.2 + 3.0 * (1 - math.cos(a_)) - .9 * math.sin(a_ * 1.1); z = h * math.sin(min(a_, 1.5708)) - .2; d_ = .55 * noise.noise(Vector((x * .55, z * .7, 2))) + .30 * noise.noise(Vector((x * 1.5, z * 1.9, 5))) - .42 * abs(math.sin(x * .62 + .5 * math.sin(z * 1.2))) ** 6; V.append((x, y - d_, z))
        put(mesh('tbg', V, [(j * (mx_ + 1) + i, j * (mx_ + 1) + i + 1, (j + 1) * (mx_ + 1) + i + 1, (j + 1) * (mx_ + 1) + i) for j in range(mz_) for i in range(mx_)]), KT, smooth=True)
        for i in range(330): x = U(-20, 20); t = U(.05, 1.0) ** .8; h = hb(x); put(ico(3, .5), MOSS, (x, 9.75 + 3.0 * (1 - math.cos(t * 1.57)) - .3 * math.sin(t * 1.7), h * math.sin(t * 1.57)), sc=(U(.25, .9), U(.25, .45), U(.10, .32)), smooth=True)
        for i in range(60): x = U(-18, 18); put(rockmesh(U(.3, .9), U(.3, .7), U(.3, .6), i * 7), KT, (x, 9.4 + U(-.4, .3), .1), (0, 0, U(0, 3)))
        for i in range(70): # akar dan sulur menggantung di tebing
            x = U(-17, 17); t = U(.55, .95); h = hb(x); z = h * math.sin(t * 1.57); y = 9.35 + 3.0 * (1 - math.cos(t * 1.57)); L = U(.8, 2.4); put(strip([(x + .06 * math.sin(k * 1.3 + i), y - .25 - .10 * k, max(.1, z - L * k / 6)) for k in range(7)], [.03] * 7, (1, 0, 0)), PLM[i % 2])
            for k in range(1, 7): put(LB[int(R() * 4)], None, (x + U(-.1, .1), y - .3 - .10 * k, max(.1, z - L * k / 6)), (0, 0, R() * 6), U(.10, .18))
        for i in range(44): a = i / 44 * 6.28318; x, y = math.cos(a) * U(16.2, 18.6), math.sin(a) * U(12.6, 14.6) + .6; (pisang(x, y, U(.5, .8)) if y < -11 and i % 4 == 0 else None) if y < -11 else None if y > 8.5 else pohon(x, y, 0, U(1.0, 1.7)) if i % 3 else pisang(x, y, U(.9, 1.3))
        put(mesh('blk', [(-40, 17, -5), (40, 17, -5), (40, 17, 40), (-40, 17, 40)], [(0, 1, 2, 3)]), mat('blk8', '#07130f', '#0f241c', scale=.4, rough=1)); [pohon(x, 14.6 + (i % 2), hb(x) * .55 - 1.2, U(1.5, 2.2)) for i, x in enumerate(np.linspace(-19, 19, 17))]
        for cx in (-12.6, 12.4, -15.4, 15.6):
            for i in range(8): x, ln, h = cx + U(-.7, .7), U(-.16, .16), U(5, 7.4); put(cyl(.10, .07, h, 10), BM, (x, U(6.5, 8), 0), (0, ln, 0), smooth=True); [put(LB[int(R() * 4)], None, (x + math.sin(ln) * h * t + U(-.4, .4), U(6.4, 8), math.cos(ln) * h * t), (0, 0, R() * 6), U(.25, .45)) for t in (.5, .6, .7, .8, .9, 1)]
        for x, y in ((-6, 3.4), (6, 3.4), (-10, -5.4), (10, -5.4)): lamp((x, y, 1.9), 95, size=.3)
        lamp((0, -1.5, 3.4), 70, (.75, .9, 1), .8); [lamp((x, 9.4, 2.4), 120, (.35, .85, .95), .8) for x in (-4.5, 4.5)]; [ALL.append(o) for o in GREEN + BUILD if o not in ALL]; S.view_settings.exposure = .8; hz = 13.5; print('arena', len(ALL), round(shoot('mata/arena', -LX, LX, -hz * .72, hz * .72 + 2.0, int(os.environ.get('PPU', 54)), SPP8, MIR, solid=True)), flush=True)
