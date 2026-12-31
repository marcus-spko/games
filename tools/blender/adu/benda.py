import sys; sys.path.insert(0,'.')
from dasar import *
random.seed(4)
def batu_mat(): return mat('b',(.30,.20,.30),.85,bintik=((.18,.11,.22),3,.8),moss=((.10,.50,.32),.95,1.15))
def jamur(ind,p,s,wt,bw,am):
    k=kosong('j',ind,p); k.scale=(s,)*3; bt=mat('bt',(.92,.86,.72),.6,sss=.2,ramp=(0,1.4,(.55,.45,.55))); tp=mat('tp',wt,.35,sss=.15,lapis=.5); bh=mat('bh',bw,.6); tt=mat('tt',am,.4,0,am,1.6)
    garis('bt',[(0,0,-.1,1.5),(.06,0,.5,1),(-.05,0,1.1,.8),(.04,0,1.55,.8)],.13,bt,k); import bmesh
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=48,v_segments=24,radius=1)
    for v in bm.verts:
        if v.co.z<0: v.co.z*=.12; 
        v.co.z*=.68
    me=bpy.data.meshes.new('tp'); bm.to_mesh(me); bm.free(); o=obj(me,'tp',tp,k); o.location=(.04,0,1.5); o.scale=(.85,.85,.85); bola('bw',(.04,0,1.46),(.80,.80,.07),bh,k)
    for i in range(16):
        a=random.random()*6.28; z=.15+random.random()*.8; r=math.sqrt(max(0,1-z*z)); d=.04+random.random()*.06; bola('t',(.04+math.cos(a)*r*.85,math.sin(a)*r*.85,1.5+z*.58),(d,d,d*.6),tt,k,(0,0,0),20)
def kristal(ind,p,s,w,n=6):
    k=kosong('k',ind,p); k.scale=(s,)*3; m=mat('kr',w,.08,0,w,.55,lapis=1)
    for i in range(n):
        a=(i/(n-1)-.5)*1.5; h=1.25-abs(a)*.75+random.random()*.2; q=kosong('q',k,(a*.35,(-.12 if i%2 else .1),-.05)); q.rotation_euler=(0,a*.75,random.random()*3); tabung('a',(0,0,h*.36),.10,.15,h*.72,m,q,bevel=.0,seg=6); tabung('b',(0,0,h*.72+.11),.15,.0,.24,m,q,bevel=0,seg=6)
    for o in k.children_recursive:
        if o.type=='MESH':
            for f in o.data.polygons: f.use_smooth=False
def pulau(ind,s,jm):
    import bmesh; m=batu_mat(); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=5,radius=1)
    for v in bm.verts:
        c=v.co; r=math.hypot(c.x,c.y); n=noise.noise(c*2.1+V((s,0,0)))
        if c.z>0: c.z*=.13+.05*n
        else: c.z*=1.05*(1-r)*.9+.42+n*.55; c.x*=1+n*.12
        c.x*=1.6
    me=bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); o=obj(me,'p',m,ind,False); d=o.modifiers.new('d','DECIMATE'); d.ratio=.10
def layar(n,px,py,ort,pus,fn):
    bersih(); panggung(px,py,ort,pusat=pus,sampel=40); fn(kosong('a')); bpy.context.scene.render.filepath=f'r/{n}.png'; bpy.ops.render.render(write_still=True)

def pantul(a): # jamur trampolin: tudung lebar berkaret, batang seperti pegas
    tp=mat('tp',(1,.62,.05),.3,0,lapis=.7); gr=mat('gr',(1,.93,.70),.35,lapis=.5); bt=mat('bt',(.95,.40,.30),.45,lapis=.3); bola('td',(0,0,.62),(.92,.80,.24),tp,a); garis('l1',[(math.cos(i/24*6.283)*.90,math.sin(i/24*6.283)*.78,.60) for i in range(25)],.07,gr,a)
    bola('tg',(0,-.12,.83),(.42,.34,.055),gr,a,(.22,0,0)); bola('tg2',(0,-.13,.852),(.22,.18,.05),bt,a,(.22,0,0))
    for i in range(4): bola('pg',(0,0,.06+i*.125),(.34-.02*i,.32-.02*i,.085),bt if i%2 else gr,a)
def permata(a,w,w2,jm):
    m=mat('k',w,.05,0,w,1.0,lapis=1); m2=mat('k2',w2,.05,0,w2,1.6,lapis=1)
    for x,z,s,ro,mm in jm:
        k=kosong('q',a,(x,0,z)); k.scale=(s,s,s); k.rotation_euler=(0,ro,.5)
        for q in(1,-1): tabung('a',(0,0,q*.31),.42 if q>0 else .0,.0 if q>0 else .42,.62,mm and m2 or m,k,bevel=0,seg=6)
    for o in a.children_recursive:
        if o.type=='MESH':
            for f in o.data.polygons: f.use_smooth=False
def bara(a,seed,n):
    random.seed(seed); b=mat('b',(.085,.06,.075),.8,bintik=((.16,.08,.07),4,.7)); l=mat('l',(1,.32,.03),.4,0,(1,.20,.01),3.4)
    for i in range(n): x=(i-(n-1)/2)*.50; h=.9-abs(x)*.5+random.random()*.3; batu('q',(x,.1*(i%2),h*.42),(.30,.28,h*.62),b,a,(0,x*.4,i),.2,seed+i,3,.03)
    for i in range(n): x=(i-(n-1)/2)*.50; h=.9-abs(x)*.5; garis('r',[(x-.06,-.34,.02),(x+.07,-.36,h*.35),(x-.04,-.33,h*.62),(x+.05,-.27,h*.95)],.026,l,a)
def pakis(a,w1,w2): # tumbuhan api / es berdaun runcing
    m=mat('a',w1,.4,0,w1,.25,lapis=.4); m2=mat('b',w2,.4,0,w2,.9,lapis=.4)
    for i in range(7): t=(i/6-.5)*2.2; h=1.35-abs(t)*.38; garis('d',[(0,-.05*(i%2),-.05,1.2),(math.sin(t)*.3,-.05,h*.45,1.0),(math.sin(t)*.75,0,h*.85*math.cos(t*.55)+.05,.12)],.095,m if i%2 else m2,a)
def pt(a):
    m=mat('t',(.62,.03,.05),.18,.4,lapis=1); em=mat('e',(1,.56,.10),.22,.85); bola('p',(-.1,0,0),(.66,.62,.62),m,a); garis('r',[(-.1+math.cos(i/24*6.283)*.0,math.sin(i/24*6.283)*.64,math.cos(i/24*6.283)*.64) for i in range(25)],.07,em,a)
    for i in range(3): tabung('c',(.42+i*.13,0,0),.40-i*.12,.28-i*.12,.13,em if i%2 else m,a,(0,1.5708,0),.02)
    tabung('u',(.86,0,0),.10,0,.2,em,a,(0,1.5708,0),0)
def pl(a): m=mat('b',(.07,.05,.065),.7,bintik=((.16,.08,.07),4,.7)); l=mat('l',(1,.32,.03),.4,0,(1,.18,.005),2.0); batu('q',(0,0,0),(.62,.62,.60),m,a,(.3,.2,.5),.16,21,3,.05); [garis('r',[(x0,-.70,z0),(x1,-.74,z1),(x2,-.66,z2)],.055,l,a) for x0,z0,x1,z1,x2,z2 in((-.45,.30,-.05,.10,.10,-.35),(.10,.10,.35,.25,.48,.05),(-.35,-.30,-.12,-.12,-.05,.10))]
def pb(a):
    m=mat('t',(.78,.06,.34),.3,0,sss=.2,lapis=.7); n=mat('n',(1,.93,.72),.4,0,(1,.8,.45),.6); bola('p',(0,0,0),.76,m,a)
    for x,z,r in((-.30,.32,.20),(.32,.18,.15),(-.05,-.28,.18),(.42,-.34,.10),(-.48,-.12,.11)): y=-math.sqrt(max(0,.76**2-x*x-z*z)); q=bola('b',(x,y,z),(r,r,r*.25),n,a); q.rotation_euler=V((x,y,z)).to_track_quat('Z','Y').to_euler()
layar('p_lavo',120,120,2.0,(0,0,0),pl); layar('p_bubu',120,120,2.0,(0,0,0),pb)
layar('pantul',360,300,2.15,(0,0,.45),pantul)
layar('k_belah',200,200,1.75,(0,0,0),lambda a:permata(a,(.10,.85,1),(1,.25,.75),[(0,.18,.72,0,0),(-.36,-.26,.5,-.5,1),(.36,-.26,.5,.5,1)]))
layar('k_kuat',200,200,1.75,(0,0,0),lambda a:permata(a,(1,.50,.04),(1,.85,.2),[(0,0,1.12,0,0)]))
layar('bara1',360,340,2.2,(0,0,.62),lambda a:bara(a,3,3)); layar('bara2',360,340,2.2,(0,0,.62),lambda a:bara(a,9,4))
layar('pakis1',300,300,2.0,(0,0,.62),lambda a:pakis(a,(.85,.10,.03),(1,.45,.05))); layar('pakis2',300,300,2.0,(0,0,.62),lambda a:pakis(a,(.10,.35,.85),(.35,.95,1)))
layar('kristal3',300,300,1.9,(0,0,.62),lambda a:kristal(a,(0,0,0),1,(.75,.25,1)))
layar('p_tando',120,120,2.0,(0,0,0),pt)
