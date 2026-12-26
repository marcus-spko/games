"""Pose Bu Sari untuk adegan C pembuka: berdiri, kaget dilewati tuyul, menoleh, alis turun, lalu mulai berlari.
python3 sinema_pembuka_pose.py keluar.blend [halus] [awal:akhir]"""
import sys; A = sys.argv[1:]; sys.argv = ['x']
from dunia import *
import tokoh as TK
from tokoh import *
HALUS[0] = float(A[1]) if len(A) > 1 else .5; F0, F1 = map(int, A[2].split(':')) if len(A) > 2 else (0, 60); LON = int(A[3]) if len(A) > 3 else 1; T0 = time.time()
for o in [o for o in S.objects]: bpy.data.objects.remove(o)
ALL.clear(); d = d2; mul = lambda q: (lambda k: k * k * (3 - 2 * k))(min(1, max(0, q))); bk = lambda t, a, b, c, e: mul((t - a) / (b - a)) * (1 - mul((t - c) / (e - c)))
KC = [(0, D(ph=0, wind=.25, lean=3, bungkuk=3, nod=3, toleh=-30, L=(13, 16, 0), R=(-9, 8, 0), AL=(12, 50), AR=(-10, 38), buka=.05, senyum=.5)),
      (.20, D(ph=.3, wind=.25, lean=2, bungkuk=3, nod=0, toleh=-32, L=(13, 15, 0), R=(-9, 9, 0), AL=(14, 54), AR=(-12, 40), buka=.05, senyum=.5)),
      (.30, D(ph=.6, wind=.45, lean=-9, bungkuk=-3, nod=-8, toleh=-44, bahu=14, pinggul=6, L=(20, 22, 6), R=(-4, 14, 0), AL=(46, 78), AR=(-34, 74), buka=.15, mulut=.75, alis=1.0, pantul=.03, goyang=-6)),
      (.45, D(ph=.9, wind=.65, lean=-6, bungkuk=-1, nod=-4, toleh=-14, bahu=4, L=(18, 20, 4), R=(-6, 14, 0), AL=(40, 72), AR=(-30, 66), buka=.13, mulut=.55, alis=.8, pantul=-.01, goyang=3)),
      (.58, D(ph=1.2, wind=.5, lean=3, bungkuk=4, nod=3, toleh=0, L=(16, 20, 0), R=(-10, 14, 0), AL=(18, 56), AR=(-16, 50), buka=.07, mulut=.12, alis=-.5)),
      (.74, D(ph=1.5, wind=.4, lean=11, bungkuk=9, nod=6, toleh=-4, bahu=-12, pinggul=8, L=(44, 66, 0), R=(2, 46, -14), AL=(-34, 84), AR=(40, 78), buka=.07, mulut=.10, alis=-1.0, pantul=-.02)),
      (.86, D(ph=1.8, wind=.6, lean=24, bungkuk=8, nod=2, toleh=-4, bahu=10, pinggul=-8, L=(24, 44, 0), R=(-22, 30, -36), AL=(-50, 80), AR=(52, 84), buka=.05, mulut=.25, alis=-1.0, pantul=.02)),
      (1, D(ph=2.1, wind=.85, lean=20, bungkuk=6, nod=2, toleh=-4, bahu=22, pinggul=-14, L=(-28, 14, -34), R=(48, 66, 6), AL=(30, 92), AR=(-60, 78), buka=.03, mulut=.3, alis=-1.0, pantul=.01))]
P = campur(KC, 60)
def rekam(r, nama):
    c = bpy.data.collections.new(nama); inv = r.m.inverted(); bpy.context.view_layer.update()
    for o in r.o: o.matrix_world = inv @ o.matrix_world; [k.objects.unlink(o) for k in list(o.users_collection)]; c.objects.link(o)
    c.use_fake_user = True
for i in range(F0, F1, LON):
    q = dict(P[i]); t = i / 24; k = max([max(0, 1 - abs(t - x) / .085) for x in (.30, 1.28, 2.05)]); q['kedip'] = k; q['gel'] = d(5) * bk(t, .65, .85, 1.1, 1.4); q['bungkuk'] += d(.8) * wave(t * .9); q['konde'] = .02 * bk(t, .72, .80, .86, 1.0)
    rekam(sari(q), f'C{i:03d}'); print(i, round(time.time() - T0), flush=True)
for o in [o for o in S.objects if o.type == 'LIGHT']: bpy.data.objects.remove(o)
bpy.ops.wm.save_as_mainfile(filepath=A[0], compress=True); print('simpan', os.path.getsize(A[0]) // 2**20, 'MB', round(time.time() - T0), flush=True)
