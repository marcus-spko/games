"""Tokoh Ronda Malam: gaya boneka, menghadap -y. CH[nama] = daftar objek (koordinat lokal sebelum ditempatkan)."""
import math, bpy
from mathutils import Vector, Matrix, Euler
from desa import mat, mesh, ico, cyl, frus, S, gz
CH = {}
SK = mat('kulit', '#c98a5c', rough=.55); SK2 = mat('kulit2', '#b87b52', rough=.55); TY = mat('kulit_tuyul', '#a9cdb0', rough=.5); GR = mat('hansip', '#3f6b34', '#4f7f40', scale=9, bump=.05); GRD = mat('hansip2', '#24401f'); BLK = mat('hitam', '#15100e', rough=.35); WHT = mat('putih', '#f4f0e6', rough=.5); GOLD = mat('emas', '#e0a92e', rough=.3)
MAG = mat('kebaya', '#c23a6a', '#d6527f', scale=14, bump=.05); BAT = mat('batik', '#4a2a16', '#c08a48', scale=8, kind='stone', bump=0); PUR = mat('kebaya2', '#6a4aa0', '#8161b8', scale=14, bump=.05); GREY = mat('uban', '#c9c6c2', '#8f8c8a', scale=8, kind='wave'); HAIR = mat('rambut', '#1a1210', '#33231d', scale=8, kind='wave'); RED = mat('merah', '#c9302c'); LIP = mat('bibir', '#8c3a32'); JAMU = mat('jamu', '#e39a2a', rough=.2); BSK = mat('bakul', '#9a6a34', '#d4a55e', scale=26, kind='weave', bump=.3); SARG = mat('sarung', '#2b4a8c', '#c8d2ea', scale=12, kind='weave', bump=0); BOWW = mat('busur', '#6a3a1a', '#a8683a', scale=4, kind='wood'); CHK = mat('pipi', '#e08a70', rough=.6); SCK = mat('karung2', '#b59a68', '#e2cc98', scale=20, kind='weave', bump=.2)
class K:
    def __init__(s, n): s.L = CH.setdefault(n, [])
    def __call__(s, me, m, loc=(0, 0, 0), rot=(0, 0, 0), sc=1, smooth=True):
        o = bpy.data.objects.new('k', me); S.collection.objects.link(o); o.matrix_world = Matrix.LocRotScale(Vector(loc), Euler(rot), Vector(sc if hasattr(sc, '__len__') else (sc,) * 3)); me.materials.append(m); smooth and me.shade_smooth(); s.L.append(o); return o
    def sph(s, loc, sc, m, sub=3): return s(ico(sub), m, loc, sc=sc)
    def lathe(s, prof, m, loc=(0, 0, 0), sc=1, rot=(0, 0, 0), n=20): # prof: [(jari, tinggi)]
        v = [(math.cos(i / n * 6.28319) * r, math.sin(i / n * 6.28319) * r, z) for r, z in prof for i in range(n)]; f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
        return s(mesh('l', v, f + [tuple(range(n))[::-1], tuple(range(len(v) - n, len(v)))]), m, loc, rot, sc)
    def limb(s, a, b, r1, r2, m, cap=True):
        a, b = Vector(a), Vector(b); d = b - a; o = s(cyl(r1, r2, d.length, 12), m); o.matrix_world = Matrix.Translation(a) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        if cap: s.sph(a, r1, m, 2); s.sph(b, r2, m, 2)
    def tube(s, pts, r, m):
        for a, b in zip(pts, pts[1:]): s.limb(a, b, r, r, m)
    def face(s, z, skin, look=0, brow=0, R=.36, eye=.062, old=False):
        s.sph((0, 0, z), (R, R * .94, R * .97), skin, 4); [s.sph((a * R * .98, .02, z - .02), (.05, .07, .09), skin, 2) for a in (-1, 1)]; s.sph((0, -R * .97, z - .05), (.045, .05, .04), skin, 2)
        for a in (-1, 1):
            e = Vector((a * .135, -R * .87, z + .02)); s.sph(e, (eye * 1.2, .035, eye * 1.45), WHT, 3); s.sph(e + Vector((look * .02, -.026, -.005)), (eye * .72, .022, eye * .95), BLK, 3); s.sph(e + Vector((look * .02 - .015, -.047, .025)), .014, WHT, 1)
            s.limb(e + Vector((-.055 * 1, -.015, .115 - a * brow * -1 * .03)), e + Vector((.055, -.015, .115 + a * brow * -1 * .03)), .014, .014, GREY if old else HAIR); s.sph((a * .215, -R * .78, z - .1), (.05, .02, .032), CHK, 2)
def mouth(k, z, w=.07, up=.02, R=.36): k.tube([(x * w, -R * .945 + abs(x) * .012, z - .15 + up * x * x) for x in (-1, -.5, 0, .5, 1)], .011, LIP)
# Pak Darto: hansip, mantan pesilat
k = K('darto'); [k.limb((a, 0, .1), (a, 0, .42), .085, .1, GRD) for a in (-.12, .12)]; [k.sph((a, -.05, .06), (.09, .14, .07), BLK) for a in (-.12, .12)]
k.lathe([(.2, .38), (.25, .44), (.27, .6), (.25, .78), (.17, .9), (.08, .95)], GR); k.lathe([(.262, 0), (.275, .02), (.275, .06), (.262, .08)], BLK, (0, 0, .46)); k(frus(.05, .015, .05, .015, .07), GOLD, (0, -.28, .465), smooth=False)
k.face(1.22, SK, brow=1); [k.limb((a * .02, -.35, 1.13), (a * .12, -.325, 1.1), .024, .012, HAIR) for a in (-1, 1)]; mouth(k, 1.21, .05, .015)
k.lathe([(.385, 0), (.395, .05), (.37, .14), (.27, .25), (.1, .3), (.01, .305)], GR, (0, .01, 1.33)); k.lathe([(.36, 0), (.47, .005), (.47, .025), (.36, .05)], GRD, (0, -.03, 1.335)); k.sph((0, -.375, 1.47), (.05, .02, .06), GOLD)
k.tube([(.25 * math.cos(t), .27 * math.sin(t) * -1, .86 - .34 * (1 + math.cos(t)) / 2 * 1.0) for t in [i / 14 * 6.283 for i in range(15)]], .05, SARG)
k.limb((-.25, 0, .82), (-.42, -.12, .66), .075, .065, GR); k.limb((-.42, -.12, .66), (-.38, -.32, .74), .06, .055, SK); k.sph((-.38, -.36, .75), .07, SK); k.limb((-.38, -.34, .62), (-.4, -.42, 1.22), .035, .045, BOWW)
k.limb((.25, 0, .82), (.4, -.1, .62), .075, .065, GR); k.limb((.4, -.1, .62), (.36, -.32, .6), .06, .055, SK); k.sph((.36, -.36, .6), .07, SK); k.lathe([(.04, 0), (.04, .18), (.07, .26)], BLK, (.36, -.34, .6), rot=(1.45, 0, 0)); k.sph((.36, -.6, .63), (.06, .02, .06), mat('senter', '#fff0b0', emit=9), 2)
# Bu Sari: penjual jamu, mantan pelari
k = K('sari'); k.lathe([(.2, .1), (.21, .2), (.24, .46), (.2, .56)], BAT); [k.sph((a, -.06, .06), (.085, .15, .07), WHT) for a in (-.1, .1)]; [k(frus(.06, .02, .06, .02, .03), RED, (a, -.17, .06), smooth=False) for a in (-.1, .1)]
k.lathe([(.2, .52), (.215, .6), (.215, .74), (.15, .87), (.07, .93)], MAG); k.face(1.2, SK, look=.5, R=.34); mouth(k, 1.2, .08, .035, .34)
k.sph((0, .07, 1.27), (.365, .35, .34), HAIR, 4); k.sph((0, .37, 1.3), (.17, .15, .17), HAIR); k.lathe([(.352, 0), (.362, .02), (.362, .05), (.352, .07)], RED, (0, .02, 1.36), rot=(-.12, 0, 0), n=28)
k.tube([(-.2, -.08, .84), (-.06, -.215, .72), (.12, -.2, .58), (.21, .02, .54)], .042, mat('selendang', '#e8b84a', '#c98a2e', scale=10, kind='weave')); k.lathe([(.16, 0), (.24, .1), (.26, .2), (.245, .2)], BSK, (0, .37, .5))
for a, c, h in [(-.1, .33, .34), (.1, .35, .36), (0, .47, .38)]: k.lathe([(.05, 0), (.055, .12), (.05, .17), (.02, .23), (.022, .28)], JAMU, (a, c, .55)); k.sph((a, c, .85), .024, BOWW, 1)
k.limb((-.19, 0, .8), (-.33, -.08, .64), .06, .055, MAG); k.limb((-.33, -.08, .64), (-.26, -.26, .72), .048, .045, SK); k.sph((-.25, -.29, .74), .058, SK); k.limb((.19, 0, .8), (.35, .06, .66), .06, .055, MAG); k.limb((.35, .06, .66), (.42, -.1, .56), .048, .045, SK); k.sph((.42, -.13, .55), .058, SK)
# Mbah Wulan: pemilik warung, mantan pemanah
k = K('wulan'); k.lathe([(.23, .05), (.235, .16), (.25, .42), (.21, .52)], BAT); [k.sph((a, -.12, .05), (.08, .12, .05), BOWW) for a in (-.1, .1)]
k.lathe([(.21, .48), (.23, .56), (.23, .7), (.16, .83), (.07, .88)], PUR); k.face(1.13, SK2, old=True, R=.34); mouth(k, 1.13, .06, .03, .34)
k.sph((0, .07, 1.2), (.365, .35, .34), GREY, 4); k.sph((0, .2, 1.52), (.14, .13, .12), GREY); k.limb((-.2, .2, 1.56), (.2, .2, 1.5), .014, .014, GOLD)
for a in (-1, 1): k.tube([(a * .135 + .085 * math.cos(t), -.345 - .012 * math.sin(t), 1.15 + .085 * math.sin(t)) for t in [i / 12 * 6.283 for i in range(13)]], .011, BLK)
k.limb((-.05, -.35, 1.15), (.05, -.35, 1.15), .01, .01, BLK)
k.limb((-.2, 0, .76), (-.4, -.14, .76), .062, .055, PUR); k.limb((-.4, -.14, .76), (-.46, -.32, .82), .048, .045, SK2); k.sph((-.47, -.36, .83), .058, SK2); b_ = [(-.47 + .02 * 0, -.36 - .2 * math.cos(t) + .16, .83 + .52 * math.sin(t)) for t in [-1.45 + i / 10 * 2.9 for i in range(11)]]; k.tube(b_, .024, BOWW); k.limb(b_[0], b_[-1], .006, .006, WHT)
k.limb((.2, 0, .76), (.33, -.06, .58), .062, .055, PUR); k.limb((.33, -.06, .58), (.24, -.25, .56), .048, .045, SK2); k.sph((.22, -.28, .56), .058, SK2); k.lathe([(.06, 0), (.075, .42)], BSK, (.12, .3, .55), rot=(0, .3, 0)); [k.limb((.24 + i * .03, .3 + (i % 2) * .03, .95), (.29 + i * .03, .3, 1.16), .008, .008, WHT) for i in range(-1, 3)]
# Tuyul
k = K('tuyul'); [k.limb((a, 0, .05), (a * 1.05, 0, .24), .05, .055, TY) for a in (-.08, .08)]; [k.sph((a, -.04, .035), (.055, .085, .04), TY) for a in (-.085, .085)]; k.lathe([(.12, .2), (.165, .26), (.15, .36), (.13, .4)], WHT); k.sph((0, 0, .44), (.15, .13, .14), TY)
k.face(.8, TY, look=-.8, brow=-1, R=.31, eye=.075); k.tube([(x * .12, -.292 + abs(x) * .03, .67 + .045 * x * x) for x in (-1, -.5, 0, .5, 1)], .012, LIP); [k.limb((a * .28, .02, .84), (a * .47, .06, .93), .075, .012, TY) for a in (-1, 1)]; k.limb((0, 0, 1.09), (.03, -.02, 1.2), .012, .006, HAIR)
k.sph((.12, .26, .58), (.24, .2, .27), SCK, 3); k.lathe([(.05, 0), (.04, .05), (.08, .1)], SCK, (.06, .16, .8), rot=(.5, 0, 0)); k.limb((-.13, 0, .48), (-.24, -.13, .5), .042, .038, TY); k.sph((-.25, -.16, .52), .045, TY); k.limb((.13, 0, .48), (.16, .06, .7), .042, .038, TY); k.sph((.12, .1, .76), .045, TY)
def place(n, x, y, rot, sc, copy=False):
    M = Matrix.Translation((x, y, gz(x, y))) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Scale(sc, 4); out = []
    for o in CH[n]:
        q = o.copy(); S.collection.objects.link(q); q.matrix_world = M @ o.matrix_world; out.append(q)
    return out
def hide_src():
    for L in CH.values():
        for o in L: o.hide_render = True
