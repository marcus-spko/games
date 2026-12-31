import sys; sys.path.insert(0,'.')
from tokoh import *
F=[('diam',i/8) for i in range(8)]+[('kedip',0)]+[('bidik',i/4) for i in range(5)]+[('tembak',i/4) for i in range(4)]+[('kena',i/4) for i in range(4)]+[('menang',i/6) for i in range(6)]+[('kalah',0)]
for id in sys.argv[1].split(','):
    if len(sys.argv)<3:
        for i,(g,f) in enumerate(F): bersih(); panggung(360,360,3.05,pusat=(0,0,1.1),sampel=32); buat(id,g,f); bpy.context.scene.render.filepath=f'r/{id}_{i:02d}.png'; bpy.ops.render.render(write_still=True)
    bersih(); panggung(620,560,2.35,pusat=(.12,0,1.12),sampel=48); buat(id,'bidik',1.0); bpy.context.scene.render.filepath=f'r/{id}_ult.png'; bpy.ops.render.render(write_still=True)
