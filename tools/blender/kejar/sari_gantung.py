"""Bu Sari bergantung di sulur (Level 7): 9 gambar dari ayunan belakang ke depan. python3 sari_gantung.py · keluaran /home/claude/kt/bambu/gantung*.png"""
import os
from tokoh import *
def gantung(k): # k -1 belakang … 1 depan: tungkai tertinggal lalu menendang ke depan
    a = -k; return D(ph=.3 + .2 * k, wind=.45 + .25 * abs(k), hip=.70, lean=5 + 9 * k, bungkuk=-4 + 2 * k, nod=-10 + 5 * k, pinggul=6 * k, bahu=-8, L=(34 + 30 * k, 44 - 14 * k, 6), R=(2 + 30 * k, 58 - 22 * k, -20 + 12 * k), AL=(166 + 6 * k, 10), AR=(178 + 6 * k, 6), buka=-.02, mulut=.35 + .3 * k, senyum=.4 + .5 * max(0, k), alis=.3, pantul=.02 * k, goyang=-7 * k)
if __name__ == '__main__':
    n = 9; J = []
    for i in range(n): r = sari(gantung(-1 + 2 * i / (n - 1)), J); shoot(f'bambu/gantung{i:02d}', *SB, 170, int(os.environ.get('SPP', 40)), 5); [bpy.data.objects.remove(l) for l in getattr(r, 'L', [])]; r.clear()
    import json; json.dump(J, open('/home/claude/kt/bambu/gantung.json', 'w'))
