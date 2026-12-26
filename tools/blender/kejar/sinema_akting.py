"""Akting versi 2 untuk Bu Sari di adegan C: mata bergerak lebih dulu, kepala menyusul dengan pegas, badan paling akhir.
Pandangan dihitung dari letak tuyul yang sebenarnya, jadi ia sungguh melihat mereka lewat. Jalankan dengan WAJAH_BARU=1.
python3 sinema_akting.py keluar.blend [halus] [awal:akhir] [loncat]"""
import sys; A = sys.argv[1:]; sys.argv = ['x']
from dunia import *
import tokoh as TK
from tokoh import *
HALUS[0] = float(A[1]) if len(A) > 1 else .5; F0, F1 = map(int, A[2].split(':')) if len(A) > 2 else (0, 60); LON = int(A[3]) if len(A) > 3 else 1; T0 = time.time()
mul = lambda q: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, q)))
# ---------- sasaran badan per ketukan cerita (derajat); pegas yang menghaluskannya ----------
K = [(0.00, dict(lean=3, bungkuk=3, bahu=-3, pinggul=2, miring=.03, Lt=13, Lk=16, Rt=-9, Rk=8, ALb=10, ALs=46, ARb=-10, ARs=36, buka=.05, kz=0, nod=2, gel=3, goyang=0)), # santai
     (0.47, dict(lean=6, bungkuk=7, bahu=-6, pinggul=2, miring=0, Lt=20, Lk=30, Rt=-4, Rk=24, ALb=6, ALs=52, ARb=-6, ARs=46, buka=.03, kz=-.012, nod=8, gel=0, goyang=3)), # menciut sesaat sebelum kaget
     (0.58, dict(lean=-11, bungkuk=-5, bahu=16, pinggul=7, miring=0, Lt=20, Lk=18, Rt=-6, Rk=8, ALb=44, ALs=74, ARb=-34, ARs=70, buka=.16, kz=.016, nod=-7, gel=-5, goyang=-8)), # kaget
     (1.02, dict(lean=-5, bungkuk=0, bahu=5, pinggul=3, miring=0, Lt=16, Lk=18, Rt=-7, Rk=12, ALb=34, ALs=66, ARb=-24, ARs=60, buka=.12, kz=.006, nod=0, gel=4, goyang=2)),
     (1.42, dict(lean=4, bungkuk=5, bahu=-4, pinggul=0, miring=0, Lt=16, Lk=22, Rt=-10, Rk=16, ALb=16, ALs=58, ARb=-14, ARs=54, buka=.07, kz=0, nod=6, gel=-4, goyang=0)), # sadar: berasnya!
     (1.74, dict(lean=13, bungkuk=10, bahu=-14, pinggul=8, miring=0, Lt=46, Lk=70, Rt=2, Rk=48, ALb=-36, ALs=70, ARb=24, ARs=58, buka=.07, kz=-.008, nod=3, gel=0, goyang=3)), # merendah
     (2.04, dict(lean=26, bungkuk=7, bahu=12, pinggul=-9, miring=0, Lt=24, Lk=44, Rt=-24, Rk=26, ALb=-50, ALs=74, ARb=34, ARs=62, buka=.05, kz=.004, nod=-3, gel=0, goyang=-3)), # menolak
     (2.26, dict(lean=20, bungkuk=6, bahu=22, pinggul=-14, miring=0, Lt=-30, Lk=14, Rt=50, Rk=68, ALb=28, ALs=84, ARb=-58, ARs=74, buka=.04, kz=0, nod=0, gel=0, goyang=0))]
W = dict(lean=13, bungkuk=12, bahu=12, pinggul=15, Lt=16, Lk=17, Rt=16, Rk=17, ALb=10.5, ARb=10, ALs=9, ARs=8.5, buka=10, kz=17, nod=13, gel=9, goyang=9, miring=9); TUNDA = dict(ALs=.05, ARs=.06, nod=.03, gel=.05, goyang=.06, bungkuk=.02)
# muka: (waktu, nilai) dengan waktu naik sendiri-sendiri supaya tidak semua berubah serempak
MK = dict(mulut=[(0, .0), (.55, .0), (.63, .72), (.95, .50), (1.30, .22), (1.46, .02), (2.5, .05)], alis=[(0, .05), (.42, .25), (.60, 1.0), (1.15, .75), (1.36, .1), (1.52, -.85), (2.5, -1.0)], senyum=[(0, .75), (.36, .70), (.50, 0), (2.5, 0)], sipit=[(0, .05), (1.40, 0), (1.60, .34), (2.5, .30)], tekan=[(0, 0), (1.40, 0), (1.58, .65), (2.0, .45), (2.3, .1), (2.5, 0)], monyong=[(0, 0), (.58, 0), (.68, .30), (1.2, .10), (1.4, 0), (2.5, 0)], alisL=[(0, 0), (.95, 0), (1.10, .35), (1.35, 0), (2.5, 0)], hidung=[(0, 0), (1.45, 0), (1.62, .35), (2.5, .30)], gigi=[(0, 0), (2.05, 0), (2.25, .35), (2.5, .35)])
KEDIP = [(.16, .06), (.49, .06), (1.36, .07)]
def nilai(L, t):
    for (a, x), (b, y) in zip(L, L[1:]):
        if t <= b: return x + (y - x) * mul((t - a) / (b - a))
    return L[-1][1]
# ---------- arah pandang ----------
XT, YT = (2.6, 3.65, 4.6), (-.50, -.38, -.56); PUTAR = -.42; MATA_ = np.array([.06, .16, 1.46])
def sasaran(t): # titik yang dilihat, dalam meter dari Bu Sari
    T = lambda i: np.array([-XT[i] + 4.1 * t + .10, YT[i], .74])
    if t < .36: return np.array([4.0, -1.2, 1.35]) # memandang jalan pulang
    if t < .88: return T(0)
    if t < 1.40: return T(2) # melompat ke tuyul terakhir, lalu mengikutinya
    return np.array([-XT[1] + 4.1 * t + .1, -.45, .80 if t < 1.7 else 1.05])
def arah(t): d = sasaran(t) - MATA_; c, s = math.cos(-PUTAR), math.sin(-PUTAR); x, y = d[0] * c - d[1] * s, d[0] * s + d[1] * c; return math.atan2(y, x), math.atan2(-d[2], math.hypot(x, y)) # (menoleh, menunduk)
# ---------- simulasi pegas 240 langkah per detik ----------
DT = 1 / 240; nm = list(W); v = dict(K[0][1]); dv = {k: 0. for k in nm}; hy = hp = 0.; hy, hp = arah(0); hy *= .7; hp *= .6; dhy = dhp = 0.; ey, ep = 0., 0.; REK = []
for n in range(int(2.55 / DT)):
    t = n * DT
    for k in nm:
        tk = t - TUNDA.get(k, 0); q = [z for z in K if z[0] <= tk]; g_ = (q[-1] if q else K[0])[1][k]; w = W[k]; dv[k] += (w * w * (g_ - v[k]) - 2 * .62 * w * dv[k]) * DT; v[k] += dv[k] * DT
    ty, tp = arah(t); a_, b__ = arah(t - .07); a_ = max(-1.15, min(.5, a_ * .74)); b__ = max(-.1, min(.62, b__ * .62)) # kepala menyusul 0,07 detik kemudian dan hanya menempuh sebagian jalan
    dhy += (15 ** 2 * (a_ - hy) - 2 * .70 * 15 * dhy) * DT; hy += dhy * DT; dhp += (13 ** 2 * (b__ - hp) - 2 * .72 * 13 * dhp) * DT; hp += dhp * DT
    sy, sp_ = max(-.62, min(.62, ty - hy)), max(-.34, min(.40, tp - hp)); cepat = 1 - math.exp(-DT / .014); ey += (sy - ey) * cepat; ep += (sp_ - ep) * cepat # mata: loncat dalam 1-2 gambar
    if n % 10 == 0: REK.append((dict(v), hy, hp, ey, ep, dv['lean']))
def lakon2(f):
    v, hy, hp, ey, ep, dl = REK[min(f, len(REK) - 1)]; t = f / 24; nafas = math.sin(t * 5.2) * .8
    kd = max([max(0, 1 - abs(t - a) / b) for a, b in KEDIP]); kelopak = min(1, max(kd, .08 + .9 * max(0, ep) * .28 - .25 * max(0, nilai(MK['alis'], t)))) # kelopak ikut turun bila memandang ke bawah
    q = dict(ph=t * .9, wind=.25 + .55 * mul((t - 1.95) / .4) + .25 * mul((t - .55) / .1) * (1 - mul((t - .8) / .4)), L=(d2(v['Lt']), d2(v['Lk']), 0 if t < 2.0 else d2(-20 * mul((t - 2.05) / .3))), R=(d2(v['Rt']), d2(v['Rk']), d2(-14 * mul((t - 1.75) / .3))), AL=(d2(v['ALb']), d2(v['ALs'])), AR=(d2(v['ARb']), d2(v['ARs'])))
    for k in ('lean', 'bahu', 'pinggul', 'goyang'): q[k] = d2(v[k])
    q.update(bungkuk=d2(v['bungkuk'] + nafas), miring=v['miring'], buka=max(.02, v['buka']), kz=v['kz'], kx=.008 * mul((t - .55) / .1) * -1, gel=d2(v['gel']) + .10 * (ey if abs(ey) < .5 else math.copysign(.5, ey)), toleh=hy, nod=hp * .8 + d2(v['nod']) - (d2(v['lean'] + v['bungkuk']) * .0), pantul=max(-.03, min(.04, -.0006 * dl)), konde=max(-.02, min(.02, -.0003 * dl)), kedip=kelopak, mulut=nilai(MK['mulut'], t), alis=nilai(MK['alis'], t), senyum=nilai(MK['senyum'], t), kepal=.35 + .5 * mul((t - 1.5) / .2) - .15 * mul((t - .55) / .08) * (1 - mul((t - 1.2) / .2)))
    q['E'] = {k: nilai(MK[k], t) for k in ('sipit', 'tekan', 'monyong', 'alisL', 'hidung', 'gigi')}; q['E'].update(lx=math.tan(ey), lz=-math.tan(ep)); return q
if __name__ == '__main__':
    for o in [o for o in S.objects]: bpy.data.objects.remove(o)
    ALL.clear()
    def rekam(r, nama):
        c = bpy.data.collections.new(nama); inv = r.m.inverted(); bpy.context.view_layer.update()
        for o in r.o: o.matrix_world = inv @ o.matrix_world; [k.objects.unlink(o) for k in list(o.users_collection)]; c.objects.link(o)
        c.use_fake_user = True
    for i in range(F0, F1, LON): rekam(sari(lakon2(i)), f'C{i:03d}'); print(i, round(time.time() - T0), flush=True)
    for o in [o for o in S.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
    bpy.ops.wm.save_as_mainfile(filepath=A[0], compress=True); print('simpan', os.path.getsize(A[0]) // 2**20, 'MB', round(time.time() - T0), flush=True)
