"""Gambar dekat untuk adegan cerita. python3 adegan.py"""
import sys; PILIH = sys.argv[1:]; sys.argv = ['adegan']
import tokoh as T
from tokoh import *
HALUS[0] = .55; spp = int(os.environ.get('SPP', 48))
def go(nm, r, box, ppu): t = shoot(nm, *box, ppu, spp, 5); [bpy.data.objects.remove(l) for l in r.L]; r.clear(); print(nm, round(t, 1), flush=True)
for i in range(10 if 'tuyul' in PILIH or not PILIH else 0): go(f'adegan/tuyul{i:02d}', tuyul(i / 10, 'ejek'), (-.62, .62, .28, 1.14), 520)
P = campur([(0, D(ph=0, wind=.3, lean=4, bungkuk=8, nod=16, toleh=0, L=(12, 15, 0), R=(-9, 9, 0), AL=(12, 48), AR=(-12, 36), buka=.05, alis=0., senyum=0., kedip=1)), (.35, D(ph=.2, wind=.3, lean=3, bungkuk=4, nod=6, toleh=-8, L=(12, 15, 0), R=(-9, 9, 0), AL=(14, 70), AR=(-8, 60), buka=.05, alis=-.2, senyum=.0, kedip=.4)), (.6, D(ph=.3, wind=.5, lean=5, bungkuk=3, nod=2, toleh=-26, L=(12, 15, 0), R=(-9, 9, 0), AL=(22, 98), AR=(4, 92), buka=.05, alis=-.8, senyum=.2, kedip=0)), (1, D(ph=.5, wind=.6, lean=8, bungkuk=3, nod=1, toleh=-30, L=(12, 15, 0), R=(-9, 9, 0), AL=(26, 104), AR=(8, 100), buka=.05, alis=-1., senyum=.9, kedip=0))], 12)
for i, p in enumerate(P if 'sari' in PILIH or not PILIH else []): go(f'adegan/sari{i:02d}', sari(p), (-.72, .62, .72, 1.62), 520)
