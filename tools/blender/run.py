# Dijalankan di Blender: python run.py-style loader. Contoh: RUN(['samurai'])
import sys, importlib, bpy
ROOT = r'C:\Users\marcu\Downloads\MW Games'
for p in (ROOT, ROOT + r'\units'):
    if p not in sys.path: sys.path.insert(0, p)
import mwg_build as W
importlib.reload(W)
def RUN(names, slots=None):
    out = {}
    for i, n in enumerate(names):
        m = importlib.import_module(n); importlib.reload(m)
        out[n] = m.build(slot=(slots[i] if slots else i * 2.6))
    bpy.data.orphans_purge(do_recursive=True)
    W.save()
    return out
