import bpy, math, random
from mathutils import Vector, Matrix, noise
V=Vector
def bersih():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,warna,kasar=.5,logam=0,pancar=None,kuat=0,sss=0,lapis=0,ramp=None,moss=None,bintik=None):
    m=bpy.data.materials.new(n); m.use_nodes=True; T=m.node_tree; b=T.nodes['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=(*warna,1); I['Roughness'].default_value=kasar; I['Metallic'].default_value=logam; I['Coat Weight'].default_value=lapis; I['Coat Roughness'].default_value=.12
    if sss: I['Subsurface Weight'].default_value=sss; I['Subsurface Radius'].default_value=(.25,.2,.3)
    if pancar: I['Emission Color'].default_value=(*pancar,1); I['Emission Strength'].default_value=kuat
    src=None
    if ramp: # warna bawah -> atas menurut tinggi dunia (z0,z1,bawah)
        z0,z1,bw=ramp; g=T.nodes.new('ShaderNodeNewGeometry'); s=T.nodes.new('ShaderNodeSeparateXYZ'); r=T.nodes.new('ShaderNodeMapRange'); x=T.nodes.new('ShaderNodeMix'); x.data_type='RGBA'
        T.links.new(g.outputs['Position'],s.inputs[0]); T.links.new(s.outputs['Z'],r.inputs['Value']); r.inputs['From Min'].default_value=z0; r.inputs['From Max'].default_value=z1; r.interpolation_type='SMOOTHSTEP'
        T.links.new(r.outputs[0],x.inputs['Factor']); x.inputs['A'].default_value=(*bw,1); x.inputs['B'].default_value=(*warna,1); src=x.outputs['Result']
    if bintik: # variasi warna halus
        w,sk,am=bintik; o=T.nodes.new('ShaderNodeTexNoise'); o.inputs['Scale'].default_value=sk; o.inputs['Detail'].default_value=5; c=T.nodes.new('ShaderNodeMapRange'); c.inputs['From Min'].default_value=.42; c.inputs['From Max'].default_value=.62; c.inputs['To Max'].default_value=am
        tc=T.nodes.new('ShaderNodeTexCoord'); T.links.new(tc.outputs['Object'],o.inputs['Vector']); T.links.new(o.outputs[0],c.inputs['Value']); x=T.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; T.links.new(c.outputs[0],x.inputs['Factor'])
        if src: T.links.new(src,x.inputs['A'])
        else: x.inputs['A'].default_value=(*warna,1)
        x.inputs['B'].default_value=(*w,1); src=x.outputs['Result']
        bp=T.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.35; bp.inputs['Distance'].default_value=.03; T.links.new(o.outputs[0],bp.inputs['Height']); T.links.new(bp.outputs[0],I['Normal'])
    if moss: # lumut di sisi atas
        w,a0,a1=moss; g=T.nodes.new('ShaderNodeNewGeometry'); s=T.nodes.new('ShaderNodeSeparateXYZ'); T.links.new(g.outputs['Normal'],s.inputs[0]); o=T.nodes.new('ShaderNodeTexNoise'); o.inputs['Scale'].default_value=7; ad=T.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; T.links.new(o.outputs[0],ad.inputs[0]); ad.inputs[1].default_value=.7; T.links.new(s.outputs['Z'],ad.inputs[2])
        r=T.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=a0; r.inputs['From Max'].default_value=a1; T.links.new(ad.outputs[0],r.inputs['Value']); x=T.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; T.links.new(r.outputs[0],x.inputs['Factor'])
        if src: T.links.new(src,x.inputs['A'])
        else: x.inputs['A'].default_value=(*warna,1)
        x.inputs['B'].default_value=(*w,1); src=x.outputs['Result']
    if src: T.links.new(src,I['Base Color'])
    return m
def obj(me,n,m=None,induk=None,halus=True):
    o=bpy.data.objects.new(n,me); bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    if halus and hasattr(me,'polygons'):
        for p in me.polygons: p.use_smooth=True
    if induk: o.parent=induk
    return o
def kosong(n,induk=None,p=(0,0,0)):
    o=bpy.data.objects.new(n,None); bpy.context.collection.objects.link(o); o.location=p
    if induk: o.parent=induk
    return o
def bola(n,p,sk,m,induk=None,rot=(0,0,0),seg=48):
    import bmesh; bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=seg//2,radius=1); me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free()
    o=obj(me,n,m,induk); o.location=p; o.scale=sk if hasattr(sk,'__len__') else (sk,)*3; o.rotation_euler=rot; return o
def tabung(n,p,r1,r2,h,m,induk=None,rot=(0,0,0),bevel=.02,seg=48):
    import bmesh; bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r1,radius2=max(r2,.001),depth=h); me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free()
    o=obj(me,n,m,induk); o.location=p; o.rotation_euler=rot
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=3; b.limit_method='ANGLE'
    return o
def batu(n,p,sk,m,induk=None,rot=(0,0,0),kasar=.16,biji=0,det=3,bevel=.05):
    import bmesh; bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=det,use_grid_fill=True)
    for v in bm.verts:
        q=v.co.copy(); u=q.normalized()*1.18; q=q.lerp(u,.62); k=noise.noise_vector(q*.95+V((biji*7.3,biji*3.1,biji)))*kasar*1.6; v.co=q+k
    me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o=obj(me,n,m,induk,False); o.location=p; o.scale=sk if hasattr(sk,'__len__') else (sk,)*3; o.rotation_euler=rot
    d=o.modifiers.new('d','DECIMATE'); d.decimate_type='DISSOLVE'; d.angle_limit=math.radians(17)
    b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=3; b.limit_method='ANGLE'; b.angle_limit=math.radians(12); b.harden_normals=False
    for pl in me.polygons: pl.use_smooth=False
    return o
def garis(n,titik,tebal,m,induk=None,tutup=False,lonjong=None):
    c=bpy.data.curves.new(n,'CURVE'); c.dimensions='3D'; c.bevel_depth=tebal; c.bevel_resolution=6; c.use_fill_caps=True; s=c.splines.new('NURBS' if len(titik)>2 else 'POLY'); s.points.add(len(titik)-1)
    for a,b in zip(s.points,titik): a.co=(b[0],b[1],b[2],1); a.radius=b[3] if len(b)>3 else 1
    s.use_endpoint_u=True; s.order_u=min(4,len(titik)); s.use_cyclic_u=tutup; s.resolution_u=10; o=bpy.data.objects.new(n,c); bpy.context.collection.objects.link(o); c.materials.append(m)
    if induk: o.parent=induk
    return o
def gabung_bola(n,B,m,induk=None,kisi=.05): # awan: gabungan bola halus
    mb=bpy.data.metaballs.new(n); mb.resolution=kisi; mb.render_resolution=kisi; mb.threshold=.35; o=bpy.data.objects.new(n,mb); bpy.context.collection.objects.link(o)
    for x,y,z,r in B: e=mb.elements.new(); e.co=(x,y,z); e.radius=r*1.32; e.stiffness=5
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); return obj(me,n+'m',m,induk)
def panggung(px,py,ortho,pusat=(0,0,.95),sampel=40,cahaya=1,tema=((1,.95,.86),(.45,.75,1),(1,.55,.45))):
    S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=sampel; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.cycles.use_adaptive_sampling=True; S.render.film_transparent=True; S.render.resolution_x=px; S.render.resolution_y=py; S.render.resolution_percentage=100
    S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Punchy'; S.view_settings.exposure=.32; S.render.use_persistent_data=True
    w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.55,.72,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55*cahaya
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=ortho; k=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(k); p=V(pusat); k.location=p+V((0,-12,1.5)); k.rotation_euler=(p-k.location).to_track_quat('-Z','Y').to_euler(); S.camera=k
    for n,po,uk,en,wr in(('kunci',(-2.6,-5,6),2.6,620,tema[0]),('isi',(4.5,-5,1.5),4,120,tema[1]),('tepi1',(3.4,4.2,3.8),2,560,tema[1]),('tepi2',(-3.8,4,2.6),2,420,tema[2])):
        l=bpy.data.lights.new(n,'AREA'); l.size=uk; l.energy=en*cahaya; l.color=wr; o=bpy.data.objects.new(n,l); bpy.context.collection.objects.link(o); o.location=po; o.rotation_euler=(p-o.location).to_track_quat('-Z','Y').to_euler()
def mata_pancar(induk,jenis,m,lebar=.1,tinggi=.17,sisi=1,tebal=.035):
    # bentuk mata sederhana yang bisa berganti ekspresi, digambar di bidang x-z lokal
    A=[]
    if jenis in('buka','tekad','kaget'):
        t=tinggi*(1.12 if jenis=='kaget' else 1); o=bola('mt',(0,0,0),(lebar,tebal,t),m,induk,seg=32); A.append(o)
    elif jenis=='kedip': A.append(garis('mt',[(-lebar,0,0),(0,-.01,-.015),(lebar,0,0)],tebal*.8,m,induk))
    elif jenis=='senang': A.append(garis('mt',[(-lebar*1.15,0,-.05),(-lebar*.6,-.01,.09),(lebar*.6,-.01,.09),(lebar*1.15,0,-.05)],tebal,m,induk))
    elif jenis=='sakit': s=sisi; A.append(garis('mt',[(-s*lebar,0,.1),(s*lebar*.9,0,0)],tebal*.9,m,induk)); A.append(garis('mt',[(s*lebar*.9,0,0),(-s*lebar,0,-.1)],tebal*.9,m,induk))
    elif jenis=='tumbang': A.append(garis('mt',[(-lebar*.9,0,.09),(lebar*.9,0,-.09)],tebal*.9,m,induk)); A.append(garis('mt',[(-lebar*.9,0,-.09),(lebar*.9,0,.09)],tebal*.9,m,induk))
    return A
