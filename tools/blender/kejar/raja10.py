"""Level 10 Raja Kembali. python3 raja10.py tokoh|dunia [nama ...] · keluaran /home/claude/kt/raja/"""
import sys, os; Q10 = sys.argv[1]; PL10 = sys.argv[2:]; sys.argv = ['x']; SPP10 = int(os.environ.get('SPP', 30)); PPU10 = float(os.environ.get('PPU', 110))
ya = lambda n: not PL10 or n in PL10
if Q10 == 'tokoh':
    import tokoh as T
    from tokoh import *
    MRH = mat('mrh10', '#8a1712', '#d8402a', scale=2.2, rough=.32, spec=.6, bump=.12); MR2 = mat('mr210', '#5a0d10', '#a32018', scale=3, rough=.4, bump=.2); EMS = mat('ems10', '#c98a18', '#ffd45a', scale=9, rough=.25, spec=.8, bump=.15); PTH = mat('pth10', '#e8dcb8', '#fff6dc', scale=5, rough=.3); IJK = [mat(f'ijk{i}', a, b_, scale=8, rough=.7) for i, (a, b_) in enumerate((('#120c10', '#3a2a30'), ('#1c1216', '#54383a')))]; MTB = mat('mtb10', '#ffe9a0', emit=1.6); KUL = mat('kul10', '#3c2a52', '#6a4a86', scale=7, rough=.5, bump=.08); HTP = mat('htp10', '#0c0608', rough=.4); HJ = mat('hj10', '#1f6a4a', '#58b07a', scale=4, rough=.35, spec=.6)
    n = np.array
    def topeng(r, c, buka=.2, rot=0., p=0.): # muka raksasa menghadap +x, lebar ±1,7
        cr, sr = math.cos(rot), math.sin(rot); q = lambda x, y, z: c + n([x * cr + z * sr, y, z * cr - x * sr]); C = lambda a, b_, ra, rb=None: cap(q(*a), q(*b_), ra, rb if rb is not None else ra)
        r(sdf([ell(q(0, 0, .12), (.50, .80, .74)), ell(q(.20, 0, -.28), (.42, .66, .40)), ell(q(.44, 0, -.02), (.22, .24, .18))] + [ell(q(.40, s_ * .24, -.08), (.12, .13, .10)) for s_ in (-1, 1)] + [ell(q(.30, s_ * .52, -.12), (.20, .22, .20)) for s_ in (-1, 1)], .09, .024), MRH)
        r(sdf([C((.30, s_ * .10, .34), (.36, s_ * .38, .50), .085, .10) for s_ in (-1, 1)] + [C((.36, s_ * .38, .50), (.10, s_ * .72, .66), .10, .03) for s_ in (-1, 1)], .04, .016), EMS)
        for s_ in (-1, 1):
            r(sdf([ell(q(.40, s_ * .32, .20), (.13, .20, .19))], .01, .014), HTP); r(sdf([ell(q(.47, s_ * .32, .20), (.12, .155, .150))], .01, .012), MTB); r(sdf([ell(q(.585, s_ * .30, .19), (.03, .055, .065))], .005, .008), HTP)
            r(sdf([C((.10, s_ * .80, .10), (.02, s_ * 1.08, .34), .12, .03), C((.10, s_ * .80, -.05), (.04, s_ * .96, -.22), .11, .05)], .04, .016), MR2); r(sdf([ell(q(.10, s_ * .90, -.32), (.05, .07, .10))], .01, .012), EMS)
        r(sdf([ell(q(.44, 0, -.42 - buka * .10), (.18, .44, .10 + .16 * buka))], .02, .016), HTP); r(sdf([C((.30, -.40, -.56 - buka * .26), (.52, 0, -.62 - buka * .30), .10), C((.52, 0, -.62 - buka * .30), (.30, .40, -.56 - buka * .26), .10)], .05, .018), MRH); r(sdf([C((.46, 0, -.44 - buka * .1), (.70, .02 + .03 * wave(p), -.72 - buka * .22), .11, .07)], .04, .014), RED)
        r(sdf([ell(q(.54 - abs(i - 2.5) * .035, (i - 2.5) * .135, -.36), (.045, .058, .065)) for i in range(6)], .008, .010), PTH); r(sdf([C((.50, s_ * .40, -.40), (.62, s_ * .46, -.06), .065, .015) for s_ in (-1, 1)] + [C((.50, s_ * .22, -.60 - buka * .28), (.60, s_ * .24, -.36 - buka * .2), .055, .014) for s_ in (-1, 1)], .01, .012), PTH)
        r(sdf([C(a, b_, .055) for a, b_ in zip([(.40 * math.cos(t * 1.1), .74 * math.sin(t), .62 + .10 * math.cos(t)) for t in np.linspace(-1.4, 1.4, 13)], [(.40 * math.cos(t * 1.1), .74 * math.sin(t), .62 + .10 * math.cos(t)) for t in np.linspace(-1.4, 1.4, 13)][1:])], .02, .016), EMS)
        for i, t in enumerate(np.linspace(-1.15, 1.15, 7)): h = .52 - .10 * abs(i - 3); a = (.38 * math.cos(t), .70 * math.sin(t), .70 + .08 * math.cos(t)); r(sdf([C(a, (a[0] - .04, a[1] * 1.18, a[2] + h * .55), .11, .10), C((a[0] - .04, a[1] * 1.18, a[2] + h * .55), (a[0] - .10, a[1] * 1.30, a[2] + h), .10, .015)], .03, .015), EMS if i % 2 == 0 else MR2); r(sdf([ell(q(a[0] + .08, a[1] * 1.08, a[2] + .10), (.04, .055, .055))], .005, .010), HJ)
        vv, ff = [[], []], [[], []]; rg = np.random.RandomState(4) # rambut ijuk
        for i in range(620):
            t = rg.uniform(-1.9, 1.9); a = n([-.12 - rg.uniform(0, .28), .74 * math.sin(t) * rg.uniform(.6, 1.0), .52 * math.cos(t) + .12]); L = rg.uniform(.45, .95); o = n([-.45, math.sin(t) * .8, .35 + .3 * math.cos(t)]); g = i % 2; w = .017; k = len(vv[g]); sw = .06 * wave(p, 1, t * .2)
            for u in (0, .35, .7, 1): b_ = a + o * L * u + n([0, sw * u, -L * .85 * u * u]); ww = w * (1 - u * .85); vv[g] += [q(*(b_ + n([0, -ww, 0]))), q(*(b_ + n([0, ww, 0])))]
            ff[g] += [(k + 2 * j, k + 2 * j + 1, k + 2 * j + 3, k + 2 * j + 2) for j in range(3)]
        for g in range(2): r(mesh('ij', vv[g], ff[g]), IJK[g])
    def raja(p, m='diam', t=0.): # badan kecil Raja di bawah topeng besar
        r = Rig(-.62); r.L = []; Y = n([0, 1., 0]); w2 = wave(p, 2); up = t if m == 'angkat' else max(0, 1 - t * 2.2) if m == 'lempar' else 0; md = (t * 2 if t < .5 else 1) if m == 'lempar' else 0; rot = -.20 * up + .34 * md * (1 - .5 * t if m == 'lempar' else 1); b = .035 * abs(wave(p)); c = n([.06 - .10 * up + .18 * md, .03 * wave(p), 1.42 + b + .10 * up - .10 * md])
        topeng(r, c, .15 + .30 * abs(w2) if m == 'diam' else .2 + .7 * up if m == 'angkat' else .9 - .5 * t, rot, p); H = n([-.06, 0, .52 + b]); leg = []
        for s_ in (-1, 1): h = H + Y * s_ * .16; k = h + n([.12 + .02 * s_, s_ * .06, -.22]); f = n([.04 + .10 * s_, s_ * .24, .07]); leg += [cap(h, k, .13, .10), cap(k, f, .095, .07), cap(f, f + n([.16, s_ * .02, -.02]), .07, .055)]
        r(sdf([cap(H, H + n([0, 0, .30]), .24, .22), ell(H + n([.05, 0, .08]), (.23, .25, .22))] + leg, .05, .016), KUL); r(sdf([cap(H - n([0, 0, .06]), H + n([0, 0, .06]), .26, .25)], .03, .016), T.TCL)
        for s_ in (-1, 1): # tangan memegang sisi topeng, atau terangkat memanggul batu
            s0 = H + n([.02, s_ * .24, .26]); d_ = c + n([.12, s_ * .86, -.34]); u_ = c + n([.05, s_ * .62, 1.20]); w = d_ * (1 - up) + u_ * up + n([.45, 0, -.25]) * md * (1 - up); e = (s0 + w) / 2 + n([-.02, s_ * (.16 + .30 * up), -.06]); r(sdf([cap(s0, e, .095, .085), cap(e, w, .08, .07), ell(w, (.10, .08, .10))], .03, .014), KUL); r(sdf([cap(e * .25 + w * .75, e * .15 + w * .85, .095)], .02, .012), EMS)
        return r
    BR = (-1.75, 1.75, -.12, 3.35)
    def go(nm, r, box, ppu=110): t = shoot('raja/' + nm, *box, ppu, SPP10, 6); r.clear(); print(nm, round(t, 1), flush=True)
    if ya('raja'): [go(f'boss/{m}{i:02d}', raja(i / k if m == 'diam' else 0, m, i / (k - 1)), BR) for m, k in (('diam', 8), ('angkat', 6), ('lempar', 5)) for i in range(k)]
    if ya('topeng'): r = Rig(-.62); r.L = []; topeng(r, n([0, 0, 0]), .3); go('topeng', r, (-1.45, 1.45, -1.25, 1.55))
if Q10 == 'dunia':
    from buto import *
    from dunia import *
    TNG = mat('tng10', '#3a3230', '#8a7866', scale=1.3, bump=.9, rough=.9); KRK = [mat(f'krk{i}', a, b_, scale=2, bump=.7, rough=.85) for i, (a, b_) in enumerate((('#4a4442', '#9c8e80'), ('#35302f', '#776a60'), ('#5a4c44', '#b09a86')))]; BTR = mat('btr10', '#4c4440', '#a4917e', scale=1.8, bump=1.0, rough=.88); RTK = mat('rtk10', '#1a1210', rough=.9); RKR = [mat(f'rkr{i}', a, b_, scale=2, rough=.6) for i, (a, b_) in enumerate((('#5a7a34', '#a8bc56'), ('#7a7a36', '#c8b85c'), ('#3f6636', '#88a850')))]; CMR = [mat(f'cmr{i}', a, b_, scale=3, rough=.7) for i, (a, b_) in enumerate((('#1e4a34', '#4a8a56'), ('#2a5a3a', '#6a9e58')))]
    DP10 = lambda *a, **k: None
    def lantai(L, seed, dep=5.0):
        random.seed(seed); put(gumpal(L, dep, r=.30, seed=seed), TNG, (L / 2, .1, -dep / 2 - .02))
        for i in range(int(L * 13)): # lempeng batu berlapis di tebing
            z = -U(.25, dep - .3); put(rockmesh(U(.28, .75), U(.14, .34), U(.16, .42), R() * 60), KRK[int(R() * 3)], (U(.5, L - .5), -1.26 + U(-.1, .1), z), (0, U(-.12, .12), 0))
        put(mesh('ts', [(.03 + i / 40 * (L - .06), -.93 + j * .22, .03 * noise.noise(Vector((i * .35 + seed, j * .7, 0)))) for j in range(9) for i in range(41)], [(j * 41 + i, j * 41 + i + 1, (j + 1) * 41 + i + 1, (j + 1) * 41 + i) for j in range(8) for i in range(40)]), KRK[2], (0, 0, .01), smooth=True)
        for i in range(int(L * 3)): x = U(.1, L - .1); put(ico(2, .5), MOSS, (x, -1.0, -U(0, .3) * R()), sc=(U(.12, .34), .10, U(.05, .16)), smooth=True)
        vv, ff = [[], [], []], [[], [], []]
        for i in range(int(L * 30)): # rumpun rumput gunung
            x, y = U(.08, L - .08), U(-.95, .95); hh = U(.12, .30)
            for b_ in range(9): g = int(R() * 3); a = U(-.9, .9); k = len(vv[g]); w = .014; [vv[g].extend([(x + a * hh * t - w * (1 - t * .9), y, hh * t * (1 - .25 * t * abs(a))), (x + a * hh * t + w * (1 - t * .9), y, hh * t * (1 - .25 * t * abs(a)))]) for t in (0, .5, 1)]; ff[g] += [(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 5, k + 4)]
        for g in range(3): put(mesh('rp', vv[g], ff[g]), RKR[g])
        for i in range(int(L * .9)): put(rockmesh(U(.08, .2), U(.08, .16), U(.08, .16), R() * 60), KRK[int(R() * 3)], (U(.3, L - .3), U(.5, 1.0), .04))
    def batu(): # batu bulat beretak, garis tengah 1,2
        me = ico(6); s_ = .60
        for v in me.vertices: c = v.co.normalized(); f = 1 + .10 * noise.noise(c * 1.6) + .06 * noise.noise(c * 4.1) - .10 * max(0, 1 - abs(noise.noise(c * 1.3 + Vector((3, 1, 2)))) * 14) ; v.co = c * s_ * f
        me.shade_smooth(); put(me, BTR)
    def runcing(): random.seed(6); [put(rockmesh(w, d_, h, i * 9), KRK[i % 3], (x, y, h * .8), (0, U(-.1, .1), 0)) for i, (x, y, w, d_, h) in enumerate(((0, 0, .30, .26, .46), (-.24, -.12, .20, .18, .26), (.26, -.10, .20, .18, .30)))]
    def cemara(x, y, z, h):
        put(cyl(.05 * h, .02 * h, h, 8), TLB if 'TLB' in globals() else RTK, (x, y, z)); vv, ff = [[], []], [[], []]
        for i in range(int(70 * h)):
            t = U(.18, 1) ** .8; L = (1 - t) * .34 * h + .07; a = U(0, 6.28); k0 = z + h * t
            for b_ in range(5): g = int(R() * 2); u = U(.25, 1); k = len(vv[g]); px, py, pz = x + math.cos(a) * L * u, y + math.sin(a) * L * u, k0 - .30 * L * u; s_ = U(.05, .10) * (.6 + .3 * h); vv[g] += [(px, py, pz + s_ * .4), (px + U(-1, 1) * s_, py, pz - s_ * 1.6), (px + U(-1, 1) * s_ * 1.4, py, pz - s_ * .6)]; ff[g].append((k, k + 1, k + 2))
        for g in range(2): put(mesh('cm', vv[g], ff[g]), CMR[g])
    def punggung(sd=5): # lapisan dekat: punggung bukit berbatu dan cemara, menyambung kiri-kanan
        random.seed(sd)
        def g():
            f = lambda x: 1.0 + 1.5 * math.sin(x / 36 * 6.2832 * 2 + .6) * .5 + .9 * math.sin(x / 36 * 6.2832 * 3 + 2) * .5 + .5 * math.sin(x / 36 * 6.2832 * 7); mx_, mz_ = 240, 30; V = [(-18 + 36 * i / mx_, 11 - .9 * math.sin(j / mz_ * 2.2) + .35 * noise.noise(Vector((math.cos(i / mx_ * 6.2832) * 6, math.sin(i / mx_ * 6.2832) * 6, j * .16))) , -2.6 + (f(-18 + 36 * i / mx_) + 2.6) * j / mz_) for j in range(mz_ + 1) for i in range(mx_ + 1)]
            put(mesh('pg', V, [(j * (mx_ + 1) + i, j * (mx_ + 1) + i + 1, (j + 1) * (mx_ + 1) + i + 1, (j + 1) * (mx_ + 1) + i) for j in range(mz_) for i in range(mx_)]), TNG, smooth=True)
            for i in range(170): x = U(-17.8, 17.8); z = f(x) - abs(random.gauss(0, 1.1)); put(rockmesh(U(.3, 1.1), U(.2, .5), U(.3, .9), i * 3), KRK[i % 3], (x, 10.2, z - .1), (0, U(-.2, .2), 0))
            for i in range(90): x = U(-17.8, 17.8); put(ico(2, .5), MOSS, (x, 9.9, f(x) - U(0, .8)), sc=(U(.3, .8), .3, U(.08, .24)), smooth=True)
            for i in range(34): x = U(-17.6, 17.6); cemara(x, U(10.4, 11.6), f(x) - .4, U(1.3, 3.0))
        rep(g)
    def butoB(senang=False): # Buto dari depan, setengah badan; senang = batu sudah diletakkan
        random.seed(4); P = [ell((0, .3, .2), (2.5, 1.5, 2.3)), ell((0, .1, 2.0), (2.7, 1.25, 1.1)), ell((0, -.9, .3), (1.8, .9, 1.7)), cap((0, 0, 2.3), (0, -.35, 3.2), 1.0, .85)]
        hz = 3.95; P += [ell((0, -.5, hz), (1.20, 1.05, 1.08)), ell((0, -1.05, hz - .55), (.98, .70, .55)), ell((0, -1.55, hz - .10), (.36, .34, .28)), cap((-.75, -1.25, hz + .52), (-.12, -1.42, hz + (.40 if not senang else .56)), .19, .17), cap((.75, -1.25, hz + .52), (.12, -1.42, hz + (.40 if not senang else .56)), .19, .17)]
        for s_ in (-1, 1): P += [cap((s_ * 1.12, -.3, hz + .05), (s_ * 1.72, -.2, hz + .38), .30, .08)]; P += [cap((s_ * 2.3, 0, 2.2), (s_ * 3.35, -.2, 3.6), .85, .62), cap((s_ * 3.35, -.2, 3.6), (s_ * 2.35, -.5, 5.75), .62, .48), ell((s_ * 2.15, -.55, 6.0), (.55, .55, .42))] if not senang else [cap((s_ * 2.3, 0, 2.1), (s_ * 3.2, -.5, .7), .85, .62), cap((s_ * 3.2, -.5, .7), (s_ * 2.2, -1.5, -.6), .60, .5)]
        put(sdf(P, .28, .055), KLT); zm = hz - .62
        for s_ in (-1, 1):
            e = (s_ * .48, -1.42, hz + .16); put(ico(3), HTM, e, sc=(.30, .18, .24), smooth=True); put(ico(3), MTA, (e[0], e[1] - .10, e[2]), sc=(.21, .12, .19 if not senang else .15), smooth=True); put(ico(2), HTM, (e[0], e[1] - .20, e[2] - .02), sc=(.07, .04, .11), smooth=True)
            put(sdf([cap((s_ * .52, -1.62, zm - .06), (s_ * .60, -1.74, zm + .40), .13, .03)], .03, .02), TND); P_ = [(s_ * (.72 + .85 * math.sin(t * 1.5)), -.35, hz + .85 + 1.0 * t) for t in np.linspace(0, 1, 8)]; put(sdf([cap(a, b_, .27 * (1 - i / 8.5), .27 * (1 - (i + 1) / 8.5)) for i, (a, b_) in enumerate(zip(P_, P_[1:]))], .05, .03), TND)
        put(sdf([cap((x, -1.70 + .25 * x * x, zm + (.10 if senang else -.10) * (x * x * 2.2)), (x + .14, -1.70 + .25 * (x + .14) ** 2, zm + (.10 if senang else -.10) * ((x + .14) ** 2 * 2.2)), .07) for x in np.linspace(-.72, .58, 10)], .03, .022), HTM)
        for i in range(70): a = U(-1, 1); put(ico(2), MOSS, (a * 2.7, -.55 - U(0, .5), 2.75 - .75 * a * a + U(-.25, .2)), sc=(U(.2, .55), .3, U(.12, .3)), smooth=True)
        for i in range(26): a = U(-1, 1); put(ico(2), MOSS, (a * .95, -.8, hz + 1.0 - .35 * a * a), sc=(U(.15, .35), .3, U(.08, .2)), smooth=True)
        if not senang:
            me = ico(6)
            for v in me.vertices: c = v.co.normalized(); v.co = Vector((c.x * 2.75, c.y * 2.1, c.z * 1.75)) * (1 + .10 * noise.noise(c * 1.6) + .06 * noise.noise(c * 4.3) - .07 * max(0, 1 - abs(noise.noise(c * 1.5 + Vector((3, 1, 2)))) * 14))
            me.shade_smooth(); put(me, BTR, (0, -.2, 7.45)); [put(ico(3), MOSS, (U(-1.6, 1.6), -1.0, 8.85 + U(-.1, .15)), sc=(U(.3, .8), .4, U(.12, .3)), smooth=True) for i in range(16)]
    F = lambda nm, fn, *b, ppu=PPU10, a=7: (reset(), fn(), print(nm, len(ALL), round(shoot(f'raja/{nm}', *b, ppu, SPP10, a)), flush=True))
    if ya('batu'): F('batu', batu, -.72, .72, -.72, .72, ppu=230)
    if ya('runcing'): F('runcing', runcing, -.62, .62, -.08, 1.05, ppu=130)
    if ya('buto'): F('buto0', butoB, -4.4, 4.4, -.6, 9.8, ppu=62, a=5); F('buto1', lambda: butoB(True), -4.4, 4.4, -.6, 9.8, ppu=62, a=5)
    if ya('g'): [F(f'g{i}', lambda: lantai(L, 81 + i * 5), -.35, L + .35, -4.4, .9) for i, L in enumerate([2.4, 4, 7, 12])]
    if ya('dekat'): F('dekat', punggung, -18, 18, -2.6, 6.4, ppu=60)
