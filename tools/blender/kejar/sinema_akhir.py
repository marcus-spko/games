"""Film penutup Jamu Run (rancangan): fajar, air kembali. A: desa dan Buto. B: Raja memikul air. C: Bu Sari, Ucil, dan Buto minum jamu.
python3 sinema_akhir.py <A|B|C ...> <lebar> <sampel> <folder keluar>   (contoh gambar diam; dunia sama dengan sinema_sawah.py)"""
import sys, os; ARG = sys.argv[1:]; SINI = os.path.dirname(os.path.abspath(__file__)); LEB, SP, KE = int(ARG[-3]), int(ARG[-2]), ARG[-1]; PILIH = ARG[:-3]; os.makedirs(KE, exist_ok=True)
sys.argv = ['x', '/tmp/ak/x.blend', '.5', '0:1']; exec(open(f'{SINI}/sinema_sawah.py').read().split('# ---------- tokoh: satu putaran lari')[0])
import time; HALUS[0] = .5; W_ = S.world.node_tree
# ---------- fajar ----------
def ganti(ramp, L): [setattr(e, 'color', (*c, 1)) for e, c in zip(ramp.color_ramp.elements, L)]
ganti(langit, [(1.0, .60, .26), (.98, .50, .28), (.74, .42, .40), (.38, .38, .56), (.16, .30, .58), (.07, .17, .42)]); ganti(wa, [(1.0, .74, .44), (1.0, .66, .46), (1.0, .60, .52), (.86, .60, .64), (.55, .55, .72)])
sn_.data.color = (1, .74, .46); sn_.data.energy = 7.0; sn_.rotation_euler = (-Vector((MT.x, MT.y, .30))).to_track_quat('-Z', 'Y').to_euler()
for m in bpy.data.materials:
    if m.use_nodes:
        for nd in m.node_tree.nodes:
            if nd.type == 'EMISSION' and tuple(round(v, 3) for v in nd.inputs[0].default_value[:3]) == (.42, .095, .085): nd.inputs[0].default_value = (.60, .42, .36, 1)
for o in list(S.objects):
    if o.name.startswith('nyala'): o.data.energy = 0
    if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('api_'): o.hide_render = True
    if o.name.startswith('butir'): o.location = (0, 0, -9)
# ---------- Buto (dari gambar Level 10) ----------
KLT = mat('kbt', '#7a3a28', '#b4623f', scale=1.1, rough=.6, bump=.35); TND = mat('tnd', '#8d7f63', '#e3d5b0', scale=6, rough=.4, bump=.25); MTA = mat('mta2', '#fff0c8', rough=.25, spec=.6); HTM = mat('htm', '#150a08', rough=.4); BTR = KLT
src = open(f'{SINI}/raja10.py').read(); a = src.index('    def butoB('); b = src.index('    F = lambda nm'); exec('\n'.join(l[4:] for l in src[a:b].split('\n')))
def buto(x, y, z, sk, rot=0):
    n0 = len(ALL); butoB(True); bpy.context.view_layer.update(); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(sk, 4)
    for o in ALL[n0:]: o.matrix_world = M @ o.matrix_world
# ---------- tokoh kecil ----------
import jaga_aset_lib as JL
import muka as MU
KYU = mat('kayu_p', '#4a2c14', '#94643a', scale=7, kind='wood', bump=.4); BBU = mat('bambu_p', '#8a7a34', '#d0bc62', scale=4, rough=.45); AIRB = mat('air_ember', '#8fdcf2', rough=.05, spec=1.0, emit=.35); TLI = mat('tali_p', '#a88a58', rough=.9)
def pikulan(r, hd, hf, hu, Y, p): # bambu di pundak, dua ember penuh
    JL.tanduk(r, hd, hf, hu, Y, p); z = np.array([0, 0, 1.]); x = np.array([1., 0, 0]); c = hd - hu * .215 + Y * .10; lk = [c + x * .74 * t - z * .07 * t * t for t in np.linspace(-1, 1, 9)]; r(sdf([cap(a, b, .021) for a, b in zip(lk, lk[1:])], .008, .008), BBU)
    for e_ in (lk[0], lk[-1]):
        d_ = e_ + z * -.30; r(sdf([cap(e_, d_ + Y * s_ * .10, .006) for s_ in (-1, 1)], .002, .005), TLI)
        M = Matrix.Translation(Vector(d_ + z * -.16)); r(cyl(.100, .125, .19, 20), KYU, M); r(cyl(.128, .128, .018, 20), TLI, Matrix.Translation(Vector(d_ + z * -.03))); r(cyl(.112, .112, .012, 20), AIRB, Matrix.Translation(Vector(d_ + z * .022)))
def kulit(c1, c2, eye='#ffd84a'): TK.TSK = mat('tk' + c1, c1, c2, scale=7, rough=.55, bump=.08); TK.TEY = mat('te' + eye, eye, emit=1.0)
def pasang(r, x, y, z, rot, sc=1):
    bpy.context.view_layer.update(); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(sc, 4) @ r.m.inverted()
    for o in r.o: o.matrix_world = M @ o.matrix_world
    [bpy.data.objects.remove(l) for l in getattr(r, 'L', [])]
Z0 = .215; ASLI = {o.name for o in S.objects if o.type == 'LIGHT'}
K = bpy.data.objects.new('Kam', bpy.data.cameras.new('Kam')); S.collection.objects.link(K); S.camera = K; K.data.sensor_width = 36; K.data.clip_end = 900; K.data.dof.use_dof = True
def lihat(c, tg, lensa, fokus, f_=5.6, ex=.3, isi_e=700, isi_p=None):
    c, tg = Vector(c), Vector(tg); K.location = c; K.rotation_euler = (tg - c).to_track_quat('-Z', 'Y').to_euler(); K.data.lens = lensa; K.data.dof.focus_distance = fokus; K.data.dof.aperture_fstop = f_; S.view_settings.exposure = ex
    p = Vector(isi_p or (c.x - 2, c.y - 1.5, 5)); isi.location = p; isi.rotation_euler = (tg - p).to_track_quat('-Z', 'Y').to_euler(); isi.data.energy = isi_e; isi.data.color = (1, .90, .80)
R = S.render; R.engine = 'CYCLES'; R.resolution_x, R.resolution_y = LEB, round(LEB / 2.2 / 2) * 2; R.film_transparent = False; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGB'; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - High Contrast'; S.cycles.samples = SP; S.cycles.use_denoising = True; S.cycles.max_bounces = 4; S.cycles.adaptive_threshold = .05
def bersih(n0):
    for o in ALL[n0:]:
        try: bpy.data.objects.remove(o)
        except ReferenceError: pass
    del ALL[n0:]
# ---------- air yang kembali mengalir: air terjun di tebing dekat Buto ----------
def terjun(x, y, z, t=6.4, w=1.5):
    JR = mat('jeram', '#bfe6f4', '#ffffff', scale=1.2, rough=.2, spec=.8, bump=.4); b_ = JR.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Color'].default_value = (.70, .90, 1, 1); b_.inputs['Emission Strength'].default_value = .30; BUI = mat('buih', '#ffffff', emit=.35); BT = [mat(f'tbg{i}', a_, b__, scale=1.6, bump=1.0, rough=.9) for i, (a_, b__) in enumerate((('#4a443c', '#9a8d78'), ('#3a3631', '#7c7060'), ('#565044', '#a89a80')))]
    for i in range(150):
        u = U(-1, 1); h = U(0, 1); px = x + u * (3.6 - 1.7 * h); 
        if abs(px - x) < w * .55 and h > .06: py = y + .9
        else: py = y + U(-.25, .5)
        put(rockmesh(U(.5, 1.2), U(.4, .8), U(.4, .9), i * 7), BT[i % 3], (px, py, z + h * t - .2))
    for i in range(40): u = U(-1, 1); put(ico(2), MOSS, (x + u * 2.4, y - .1, z + t * U(.55, 1.02) - abs(u)), sc=(U(.25, .7), .35, U(.12, .3)), smooth=True)
    for k in range(9): # untaian air
        cx = x + (k - 4) / 4 * w * .46; V = []; n_ = 34; lb = w * U(.10, .17); f0 = U(0, 6)
        for j in range(n_): v = j / (n_ - 1); yy = y - .10 - .55 * math.sqrt(v) - .05 * (k % 3); zz_ = z + t * (1 - v) + .02; g = .05 * math.sin(v * 11 + f0); V += [(cx + g - lb * (1 + .5 * v), yy, zz_), (cx + g, yy - .10, zz_), (cx + g + lb * (1 + .5 * v), yy, zz_)]
        put(mesh('jr', V, [(3 * j + i, 3 * j + i + 1, 3 * j + i + 4, 3 * j + i + 3) for j in range(n_ - 1) for i in range(2)]), JR, smooth=True)
    for i in range(120): a_ = U(0, 6.28); d_ = U(0, 1) ** .6; put(ico(2), BUI, (x + math.cos(a_) * d_ * w * 1.1, y - .75 + math.sin(a_) * d_ * .7, z + U(0, .5) * (1 - d_)), sc=U(.06, .24), smooth=True)
KCA = mat('kaca_jamu', '#c8741a', '#f0a83a', scale=2, rough=.12, spec=.9); TTP = mat('tutup_b', '#5a3018', rough=.7); KNG = mat('kain_meja', '#8a1f2a', '#c8404a', scale=9, rough=.8)
def lapak(x, y, z): # meja jamu sederhana: kaki bambu, papan, kain, botol, gelas
    for sx in (-.72, .72):
        for sy in (-.20, .20): put(cyl(.032, .030, .62, 10), BBU, (x + sx, y + sy, z), smooth=True)
    put(frus(1.66, .56, 1.66, .56, .045, 0), KYU, (x, y, z + .62)); put(frus(1.50, .02, 1.50, .02, .30, 0), KNG, (x, y - .285, z + .335))
    for i, (dx, dy, h) in enumerate(((-.58, .02, .30), (-.42, -.08, .27), (-.27, .06, .31), (.44, .03, .30), (.60, -.05, .27))): put(cyl(.052, .052, h * .68, 16), KCA, (x + dx, y + dy, z + .665), smooth=True); put(cyl(.052, .020, h * .20, 16), KCA, (x + dx, y + dy, z + .665 + h * .68), smooth=True); put(cyl(.022, .022, h * .14, 12), TTP, (x + dx, y + dy, z + .665 + h * .88), smooth=True)
    for dx in (-.06, .08, .22): put(cyl(.032, .040, .085, 14), KCA, (x + dx, y - .12, z + .665), smooth=True)
for sk in PILIH:
    t0 = time.time(); n0 = len(ALL); RG = []
    if sk == 'A': # desa saat fajar, Buto duduk di belakang teras, air turun lewat jeram
        buto(17.2, 19.0, 1.2, 1.22, -.10); terjun(26.2, 19.4, 1.5); lihat((13.4, -8.4, 1.45), (17.6, 10, 3.0), 26, 24, 9, .75, 5200, (6, -13, 9))
    if sk == 'B': # Raja memikul air, satu tuyul kecil mengawasi
        TK.KARUNG[0] = False; kulit('#4a3264', '#7e5aa0', '#ffb84a'); TK.HIAS.append(pikulan); r = tuyul(.10, 'lari'); TK.HIAS.pop(); pasang(r, 7.0, -.05, Z0, -.30, 1.45); RG.append(r)
        kulit('#86a89c', '#bcd6ca'); r = tuyul(.62, 'lari'); pasang(r, 5.15, .10, Z0, -.25, 1.10); RG.append(r)
        lihat((7.7, -4.2, 1.30), (6.8, 0, .80), 34, 4.3, 4.0, .70, 800, (9, -6.5, 4))
    if sk == 'C': # berjualan jamu bertiga
        for o in S.objects:
            if o.type == 'MESH' and o.data.name.startswith('obr') and abs(o.location.x - 9.4) < .3: o.hide_render = True
        buto(9.75, 4.9, -.35, .56, -.16); lapak(7.25, -.95, .10); r = sari({**diam(.15), 'toleh': d2(-20), 'senyum': 1.0, 'AL': (d2(38), d2(58)), 'AR': (d2(-14), d2(40)), 'mulut': .10, 'alis': .30}); pasang(r, 6.62, -.10, Z0, -1.10, 1.0); RG.append(r)
        r = MU.tuyul_akting(dict(mata=1., alis=.45, senyum=1., buka=.30, taring=0., telinga=.35, angguk=-.05, lebar=1.05, pupil=.42, miring=.10, toleh=.0, tk=(.10, .17, -.17), tn=(.06, -.24, .27), lipatK=.4, lipatN=0.), MU.UCIL, -1.12, karung=False); pasang(r, 7.55, -.42, Z0 + .22, -1.35, 1.18); RG.append(r)
        lihat((7.75, -4.5, 1.25), (7.85, 0, 1.12), 32, 4.0, 5.0, .70, 900, (10, -7, 4.5))
    for o in [o for o in S.objects if o.type == 'LIGHT' and o.name not in ASLI]: bpy.data.objects.remove(o)
    bpy.context.view_layer.update(); R.filepath = f'{KE}/{sk}.png'; t1 = time.time(); bpy.ops.render.render(write_still=True); print(f'GAMBAR {sk} rakit {t1 - t0:.0f} hitung {time.time() - t1:.0f}', flush=True)
    for r in RG:
        for o in r.o:
            try: bpy.data.objects.remove(o)
            except ReferenceError: pass
    bersih(n0)
