import sys; sys.path.insert(0,'.')
from dasar import *
# Semua tokoh menghadap -Y (kamera) lalu badan diputar ke kanan layar. Tinggi ±1.9.
def gulu(e):
    A=kosong('akar'); bd=kosong('badan',A,(0,0,.82))
    tmb=mat('tembaga',(.86,.24,.05),.30,.62,lapis=.5,bintik=None); tmb2=mat('tembaga2',(1,.50,.10),.28,.55,lapis=.5); krm=mat('krem',(.95,.82,.62),.35,.05,lapis=.4); gl=mat('gelap',(.035,.05,.075),.12,.2,lapis=1); kr=mat('karet',(.06,.075,.1),.7); cy=mat('cy',(.1,.9,1),.3,0,(.05,.75,1),3.2); tl=mat('toska',(.03,.42,.45),.32,.55,lapis=.5)
    bola('perut',(0,-.10,-.02),(.60,.56,.62),krm,bd); bola('sabuk',(0,-.08,-.2),(.615,.575,.16),tl,bd)
    # sisik: baris lempeng bertumpuk dari dahi ke ekor
    import bmesh
    def lempeng(n,p,rot,s,m,ind):
        pr=[(-.5,.0),(-.5,.45),(-.36,.78),(0,1.02),(.36,.78),(.5,.45),(.5,0)]; bm=bmesh.new(); vs=[bm.verts.new((x,0,-z)) for x,z in pr]; bm.faces.new(vs); me=bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); o=obj(me,n,m,ind,True)
        so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.16; so.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=.055; b.segments=4; b.limit_method='ANGLE'; o.location=p; o.rotation_euler=rot; o.scale=(s,s*.8,s); return o
    R=.68
    for br in range(1,7):
        th=math.radians(18+br*25) # dari depan atas ke belakang bawah
        lebar=[2,3,4,4,4,3,2][br]
        for k in range(lebar+1):
            ph=(k-lebar/2)*math.radians(33 if br not in(0,6) else 30)
            # titik di bola: sumbu utama melengkung pada bidang y-z
            d=V((math.sin(ph),-math.cos(th)*math.cos(ph),math.sin(th)*math.cos(ph))).normalized(); 
            if d.z<-.55: continue
            p=d*V((R,R*.98,R*1.04)).length/ math.sqrt(3); p=V((d.x*R,d.y*R+.02,d.z*R*1.04))
            turun=V((0,math.sin(th),math.cos(th))); turun=(turun-d*turun.dot(d)).normalized(); z=-turun; y=-d; x=y.cross(z).normalized(); M=Matrix((x,y,z)).transposed()
            buka=e.get('buka',0); o=lempeng(f's{br}{k}',p-turun*.13,(0,0,0),.40-.015*abs(br-3),tmb if br%2 else tmb2,bd); o.rotation_euler=(M@Matrix.Rotation(math.radians(-9-buka*16),3,'X')).to_euler()
    # kepala
    kp=kosong('kepala',bd,(0,-.50,.12)); kp.rotation_euler=(e.get('angguk',0),e.get('miring',0),0)
    bola('kp',(0,0,.04),(.40,.34,.33),krm,kp); bola('visor',(0,-.115,.09),(.345,.265,.205),gl,kp); garis('mc',[(0,-.24,-.13,1.0),(0,-.40,-.17,.86),(0,-.55,-.15,.62),(0,-.64,-.12,.46)],.135,krm,kp); bola('hd',(0,-.655,-.105),(.07,.055,.06),gl,kp)
    for s in(-1,1):
        t=bola('tl',(s*.36,.06,.15),(.05,.15,.15),tl,kp,(0,s*.35,0)); m=kosong('mm',kp,(s*.135,-.372,.10)); m.rotation_euler=(0,(-s*.32 if e['mata']=='tekad' else 0),s*.34); mata_pancar(m,e['mata'],cy,.052,.088 if e['mata']!='tekad' else .066,s,.022)
        # kaki & tangan
        k=kosong('kk',A,(s*.30,-.08+e.get('kaki',0)*s,.17+max(0,e.get('kaki',0)*s)*.6)); bola('kk1',(0,.02,.12),(.17,.19,.22),tl,k); bola('kk2',(0,-.08,-.05),(.20,.27,.125),kr,k)
        for c in(-1,0,1): bola('jr',(c*.10,-.32,-.08),(.045,.09,.05),krm,k)
        a=e.get('tangan',(.2,.2))[0 if s<0 else 1]; b=kosong('tg',bd,(s*.52,-.28,-.02)); b.rotation_euler=(-a,s*-.35,0); garis('lg',[(0,0,0,1),(s*.07,-.10,-.13,.95),(s*.05,-.25,-.21,.85)],.085,tl,b); bola('tn',(s*.05,-.31,-.23),(.11,.12,.105),kr,b)
        for c in(-1,0,1): bola('ck',(s*.05+c*.055,-.41,-.24),(.026,.07,.03),krm,b)
    ek=[(0,.45,-.35,1),(.02,.80,-.52,.86),(.10,1.08,-.50,.62),(.18,1.28,-.32,.36)]; w=e.get('ekor',0); ek=[(x+w*i*.10,y,z,r) for i,(x,y,z,r) in enumerate(ek)]; garis('ek',ek,.25,tmb,bd)
    for i,(x,y,z,r) in enumerate(ek[1:]): tabung('ck',(x,y,z),.27*r+.02,.27*r+.02,.07,tmb2,bd,(1.35-.5*i,0,.1),.02)
    bola('inti',(0,-.60,-.2),(.095,.05,.095),cy,bd)
    A.rotation_euler=(0,0,math.radians(52)); return A,bd
def nimbo(e):
    A=kosong('akar'); bd=kosong('badan',A,(0,0,.92)); s=e.get('kembang',0); g=e.get('gelap',0)
    a=(.52-.18*g,.50-.18*g,.92-.2*g); awan=mat('awan',a,.8,sss=.3,ramp=(.42,1.45,(.085,.06,.30))); jb=mat('jambul',(.86-.3*g,.86-.3*g,1),.85,sss=.35,ramp=(.9,1.55,(.40,.38,.85)))
    B=[(0,0,-.02,.47),(-.46,.02,-.08,.31),(.46,.02,-.08,.31),(-.27,0,.30,.29),(.24,.02,.32,.27),(-.76,.04,-.20,.18),(.76,.04,-.20,.18),(-.26,-.12,-.27,.29),(.26,-.12,-.27,.29),(0,-.25,-.08,.33),(-.58,.05,.17,.20),(.57,.05,.17,.19),(0,.2,-.28,.3),(-.42,.05,-.42,.17),(.05,-.02,-.50,.18),(.44,.05,-.42,.15)]
    B=[(x*(1+s*.10),y,z*(1+s*.08)+.02*math.sin(e.get('t',0)*6.28+i*1.7),r*(1+s*.05)) for i,(x,y,z,r) in enumerate(B)]; gabung_bola('awan',B,awan,bd,.038)
    gabung_bola('jambul',[(-.34,-.05,.50,.20),(-.08,-.08,.60,.24),(.20,-.05,.55,.21),(.42,0,.42,.15),(-.55,0,.36,.14),(.02,-.05,.80,.13)],jb,bd,.038)
    ht=mat('hitam',(.012,.01,.05),.08,0,lapis=1); kn=mat('kilat',(1,.72,.06),.3,.1,(1,.52,.02),1.3+2*s,lapis=.6); mt=mat('mata',(1,.85,.25),.2,0,(1,.66,.06),2.4+1.5*s); ml=mat('mulut',(.012,.01,.05),.4)
    mk=kosong('muka',bd,(0,-.535,-.02)); mk.rotation_euler=(e.get('angguk',0)-.03,e.get('miring',0),0); j=e['mata']
    for q in(-1,1):
        bola('lb',(q*.215,.0,.10),(.150,.06,.150),ht,mk,(0,-q*.25,q*.2)); m=kosong('m',mk,(q*.215,-.062,.095)); m.rotation_euler=(0,-q*(.42 if j=='tekad' else .16 if j=='buka' else 0),q*.18); mata_pancar(m,j,mt,.078,.086 if j!='tekad' else .058,q,.028)
        if j in('buka','tekad','kaget'): garis('al',[(q*.075,-.10,.17-(.035 if j=='tekad' else 0)),(q*.22,-.105,.235),(q*.36,-.05,.27)],.034,jb,mk)
    if j in('buka','kedip'): garis('ml',[(-.10,-.10,-.10),(-.03,-.125,-.135),(.05,-.125,-.125),(.12,-.10,-.07)],.019,ml,mk)
    if j=='tekad': garis('ml',[(-.12,-.10,-.13),(-.06,-.125,-.09),(0,-.13,-.13),(.06,-.125,-.09),(.12,-.10,-.13)],.019,kn,mk)
    if j=='senang': bola('ml',(0,-.09,-.11),(.125,.045,.085),ml,mk); garis('gg',[(-.09,-.135,-.075),(0,-.145,-.085),(.09,-.135,-.075)],.018,mat('gg',(1,1,1),.3),mk)
    if j in('sakit','tumbang'): garis('ml',[(-.09,-.11,-.12),(-.045,-.12,-.08),(0,-.125,-.14),(.045,-.12,-.08),(.09,-.11,-.12)],.017,ml,mk)
    import bmesh
    pr=[(-.10,0),(-.02,.24),(-.12,.23),(.03,.56),(.01,.33),(.12,.34),(.07,0)]
    for q,sk,x,mr in((1,.95,.34,.42),(-1,.95,-.32,-.42)):
        bm=bmesh.new(); bm.faces.new([bm.verts.new((c*q,0,d)) for c,d in (pr if q>0 else pr[::-1])]); me=bpy.data.meshes.new('kl'); bm.to_mesh(me); bm.free(); o=obj(me,'kl',kn,bd,False); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.10; so.offset=0; b=o.modifiers.new('b','BEVEL'); b.width=.022; b.segments=3; o.location=(x,.04,.52+.03*s); o.scale=(sk,)*3; o.rotation_euler=(0,mr+q*e.get('tanduk',0),0)
    T=e.get('tangan',(0,0))
    for q in(-1,1):
        a=T[0 if q<0 else 1]; x=q*(.84+.05*abs(a)); z=-.12+a*.42; gabung_bola(f'tg{q}',[(x,-.26,z,.20),(x+q*.12,-.32,z+.04,.15),(x-q*.03,-.38,z+.10,.12),(x+q*.10,-.38,z-.08,.12)],awan,bd,.035)
        garis('gl',[(x-q*.14,-.30,z+.12),(x+q*.02,-.46,z+.02),(x+q*.14,-.34,z-.13)],.022,kn,bd)
    for i,(x,z) in enumerate(((-.34,-.72),(.06,-.80),(.40,-.70))):
        f=(e.get('t',0)+i*.37)%1; garis('hj',[(x,-.05,z-.16*f,1),(x-.03,-.05,z-.16*f-.15,.4)],.022,mat('air',(.35,.6,1),.1,0,(.2,.4,1),.8),bd)
    A.rotation_euler=(0,0,math.radians(27)); return A,bd
def tando(e):
    A=kosong('akar'); bd=kosong('badan',A,(0,0,.86)); buka=e.get('buka',0)
    mr=mat('merah',(.72,.03,.05),.16,.45,lapis=1); mr2=mat('merah2',(.40,.012,.045),.2,.5,lapis=1); em=mat('emas',(1,.56,.10),.22,.85,lapis=.4); hj=mat('baja',(.10,.09,.14),.32,.6,lapis=.5); hi=mat('hijau',(.4,1,.3),.3,0,(.25,1,.12),3); pr=mat('perut',(.93,.72,.45),.4,.1,lapis=.4)
    bola('dada',(0,-.02,0),(.56,.50,.60),hj,bd)
    for i in range(4): bola('pr',(0,-.16-.035*(1.5-abs(i-1.5)),.18-i*.17),(.40-.03*abs(i-1.2),.38,.125),pr,bd)
    for q in(-1,1): # sayap keras di punggung, terbuka saat membidik
        k=kosong('sy',bd,(q*.05,.12,.42)); k.rotation_euler=(-.10-buka*.35,q*-(.05+buka*.55),q*(.12+buka*.2)); bola('el',(q*.27,.18,-.44),(.40,.34,.66),mr,k,(0,q*.12,0)); garis('tp',[(q*.02,.44,.02),(q*.05,.55,-.40),(q*.14,.42,-.92)],.032,em,k); bola('bt',(q*.36,.42,-.28),(.09,.05,.09),em,k); bola('bt',(q*.34,.46,-.62),(.065,.04,.065),em,k)
    bola('leher',(0,-.10,.50),(.44,.38,.20),em,bd); kp=kosong('kepala',bd,(0,-.20,.62)); kp.rotation_euler=(e.get('angguk',0),e.get('miring',0),0)
    bola('helm',(0,0,.08),(.40,.37,.31),mr,kp); bola('visor',(0,-.13,.04),(.335,.265,.145),mat('gelap',(.02,.03,.03),.1,.2,lapis=1),kp); bola('dagu',(0,-.19,-.13),(.25,.20,.10),em,kp); garis('jg',[(0,-.05,.40,.9),(0,-.30,.31,1),(0,-.40,.17,.8)],.045,em,kp)
    t=e.get('tanduk',0); T0=kosong('td',kp,(0,-.22,.27)); T0.rotation_euler=(t,0,0); T0.scale=(.80,.74,.70) # tanduk besar bercabang dua melengkung ke depan-atas
    garis('t1',[(0,.02,-.04,1.5),(0,-.26,.12,1.25),(0,-.52,.42,.95),(0,-.56,.72,.7)],.105,mr2,T0)
    for q in(-1,1): garis('t2',[(0,-.555,.66,1.1),(q*.12,-.58,.82,.95),(q*.27,-.70,.93,.55),(q*.33,-.82,.94,.15)],.072,em,T0)
    garis('t3',[(0,-.40,-.10,1.2),(0,-.62,-.04,.9),(0,-.72,.12,.35)],.06,em,kp)
    for q in(-1,1):
        m=kosong('mm',kp,(q*.135,-.372,.05)); m.rotation_euler=(0,(-q*.34 if e['mata']=='tekad' else -q*.12 if e['mata']=='buka' else 0),q*.30); mata_pancar(m,e['mata'],hi,.066,.060 if e['mata']!='tekad' else .042,q,.022)
        k=kosong('kk',A,(q*.27,-.04,.20)); bola('pa',(0,0,.17),(.17,.18,.22),hj,k); tabung('bo',(0,-.02,.02),.19,.15,.26,mr,k,bevel=.05); bola('kp',(0,-.12,-.06),(.19,.27,.12),mr2,k); garis('st',[(-.16,-.10,.13),(0,-.20,.14),(.16,-.10,.13)],.03,em,k)
        a=e.get('tangan',(.2,.2))[0 if q<0 else 1]; b=kosong('tg',bd,(q*.54,-.14,.22)); b.rotation_euler=(-a,q*-.42,0); bola('ba',(0,0,.02),(.20,.20,.17),mr,b); garis('lg',[(0,-.02,-.05,1),(q*.08,-.10,-.24,.95),(q*.05,-.27,-.33,.9)],.085,hj,b); tabung('gt',(q*.05,-.31,-.34),.13,.16,.20,em,b,(1.35,0,0),.03); bola('tn',(q*.05,-.44,-.36),(.155,.15,.14),mr,b)
        c=kosong('t4',bd,(q*.42,-.24,-.18)); c.rotation_euler=(-a*.4,q*-.3,0); garis('l4',[(0,0,0,1),(q*.12,-.12,-.05,.9),(q*.08,-.27,-.10,.7)],.052,hj,c); bola('n4',(q*.08,-.30,-.11),(.075,.075,.065),em,c)
    bola('inti',(0,-.545,.17),(.085,.04,.085),hi,bd); A.rotation_euler=(0,0,math.radians(47)); return A,bd
def lavo(e): # kadal lava: kulit basal hitam, retak menyala, jambul api
    A=kosong('akar'); bd=kosong('badan',A,(0,0,.84)); d=e.get('daya',0); s=e.get('kembang',0); w=e.get('ekor',0)
    kl=mat('kulit',(.055,.045,.06),.62,.1,lapis=.25,bintik=((.13,.07,.07),5,.8)); pr=mat('perut',(1,.36,.05),.45,0,(1,.20,.01),.55+.8*d,lapis=.3,ramp=(.35,1.15,(.75,.10,.02))); lv=mat('lava',(1,.40,.05),.4,0,(1,.16,.005),1.7+1.6*d); kn=mat('kuning',(1,.75,.15),.4,0,(1,.42,.02),1.5+1.2*d); ck=mat('cakar',(.95,.80,.55),.35,lapis=.4); gl=mat('gelap',(.02,.012,.02),.15,lapis=1); pt=mat('putih',(1,.95,.8),.3,0,(1,.9,.6),1)
    bola('badan',(0,.02,0),(.50,.46,.60),kl,bd); bola('perut',(0,-.13,-.03),(.40,.38,.50),pr,bd)
    for i in range(4): garis('lp',[(-.33+.03*i,-.36,.24-i*.17),(0,-.52,.21-i*.17),(.33-.03*i,-.36,.24-i*.17)],.014,mat('lp',(.45,.06,.02),.6),bd)
    kp=kosong('kepala',bd,(0,-.16,.66)); kp.rotation_euler=(e.get('angguk',0),e.get('miring',0),0)
    bola('kp',(0,.02,.05),(.42,.40,.33),kl,kp); bola('mc',(0,-.33,-.05),(.33,.30,.19),kl,kp); bola('rh',(0,-.31,-.15),(.29,.27,.11),pr,kp)
    for q in(-1,1): bola('hd',(q*.10,-.60,.03),(.032,.02,.026),gl,kp); bola('tt',(q*.27,.02,.24),(.15,.14,.13),kl,kp)
    j=e['mata']; u=j in('senang','tekad')
    garis('ml',[(-.29,-.36,-.10),(-.17,-.56,-.125),(0,-.625,-.115),(.17,-.56,-.125),(.29,-.36,-.10)],.017 if not u else .03,lv,kp)
    if u:
        for q in(-1,1): tabung('gg',(q*.15,-.575,-.15),.0,.03,.075,pt,kp,bevel=0,seg=8)
    for q in(-1,1):
        bola('lm',(q*.245,-.17,.17),(.135,.10,.125),gl,kp); m=kosong('mm',kp,(q*.255,-.262,.17)); m.rotation_euler=(0,-q*(.42 if j=='tekad' else .14 if j=='buka' else 0),q*.30); mata_pancar(m,j,kn,.082,.084 if j!='tekad' else .056,q,.024)
        if j in('buka','tekad','kaget'): bola('pp',(0,-.03,0),(.018,.014,.06 if j!='tekad' else .04),gl,m)
        garis('al',[(q*.10,-.26,.27-(.04 if j=='tekad' else 0)),(q*.25,-.27,.33),(q*.39,-.13,.32)],.036,kl,kp)
    # jambul api dari dahi sampai punggung
    fl=e.get('t',0)*6.283
    for i in range(7):
        a=i/6; y=-.16+a*.62; z=.36+.10*math.sin(a*2.4)-a*a*.55; h=(.34-.15*abs(a-.28)*1.6)*(1+.45*s+.08*math.sin(fl+i*1.3)); r=.10-.03*a
        garis('ap',[(0,y,z-.05,1.1),(.02*math.sin(fl+i),y+.05,z+h*.45,.95),(.05*math.sin(fl+i*2),y+.14,z+h,.10)],r,lv,kp if i<4 else kp); garis('ak',[(0,y-.035,z-.03,1),(0,y+.02,z+h*.35,.7),(0,y+.08,z+h*.7,.08)],r*.62,kn,kp)
    for (x0,z0,x1,z1,x2,z2) in((.30,.34,.40,.18,.33,.02),(-.30,.30,-.41,.12,-.34,-.06),(.40,-.02,.44,-.16,.36,-.30),(-.40,-.10,-.43,-.24,-.33,-.36)):
        Y=lambda x,z:-.46*math.sqrt(max(0,1-(x/.52)**2-(z/.62)**2))+.015
        garis('rt',[(x0,Y(x0,z0),z0,.6),(x1,Y(x1,z1),z1,1),(x2,Y(x2,z2),z2,.5)],.017,lv,bd)
    for q in(-1,1):
        k=kosong('kk',A,(q*.28,-.02,.16)); bola('ph',(0,.03,.13),(.20,.22,.22),kl,k); bola('tl',(0,-.10,-.06),(.18,.27,.10),kl,k)
        for c in(-1,0,1): tabung('ck',(c*.10,-.37,-.09),.045,.0,.13,ck,k,(1.45,0,0),0,12)
        a=e.get('tangan',(.2,.2))[0 if q<0 else 1]; b=kosong('tg',bd,(q*.46,-.10,.24)); b.rotation_euler=(-a,q*-.40,0); garis('lg',[(0,0,0,1.1),(q*.09,-.08,-.20,1),(q*.05,-.27,-.29,.85)],.095,kl,b); bola('tn',(q*.05,-.34,-.30),(.115,.12,.10),kl,b)
        for c in(-1,0,1): tabung('ct',(q*.05+c*.065,-.47,-.30),.032,.0,.11,ck,b,(1.5,0,0),0,10)
    ek=[(0,.34,-.36,1),(.04,.78,-.56,.86),(.14,1.12,-.42,.60),(.24,1.26,-.10,.36)]; ek=[(x+w*i*.10,y,z,r) for i,(x,y,z,r) in enumerate(ek)]; garis('ek',ek,.25,kl,bd); x,y,z,_=ek[-1]
    batu('gd',(x,y+.02,z+.06),(.24,.23,.21),kl,bd,(.3,.2,.4),.16,12,2,.03)
    for a in range(5): q=a*1.256; tabung('dr',(x+math.cos(q)*.24,y+.02,z+.06+math.sin(q)*.22),.075,.0,.17,lv if a%2 else ck,bd,(0,1.5708-q,0),0,12)
    A.rotation_euler=(0,0,math.radians(44)); return A,bd
def bubu(e): # peri jamur: tudung lebar berbintik, badan gempal, jubah daun
    A=kosong('akar'); bd=kosong('badan',A,(0,0,.62)); d=e.get('daya',0); s=e.get('kembang',0)
    td=mat('tudung',(.78,.06,.34),.30,0,sss=.2,lapis=.7,ramp=(1.15,1.95,(.42,.03,.40))); bt=mat('bintik',(1,.93,.72),.4,0,(1,.80,.45),.35+1.6*d); bw=mat('bawah',(1,.74,.60),.6,sss=.3); kl=mat('kulit',(1,.86,.68),.55,sss=.35,lapis=.2); dn=mat('daun',(.10,.55,.30),.42,sss=.15,lapis=.4); dn2=mat('daun2',(.35,.80,.35),.42,lapis=.4); ht=mat('hitam',(.05,.02,.05),.08,0,lapis=1); pt=mat('putih',(1,1,1),.3,0,(1,1,1),1.5); pp=mat('pipi',(1,.35,.40),.8); ml=mat('ml',(.42,.05,.12),.5); ky=mat('kayu',(.42,.24,.12),.7); mn=mat('mint',(.35,1,.75),.3,0,(.15,1,.55),2+2*d)
    bola('bd',(0,0,.02),(.46,.42,.50),kl,bd); bola('bk',(0,0,-.22),(.50,.46,.34),kl,bd)
    kp=kosong('kepala',bd,(0,-.02,.42)); kp.rotation_euler=(e.get('angguk',0)*.7,e.get('miring',0),0); g=1+.06*s
    import bmesh; bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=64,v_segments=32,radius=1)
    for v in bm.verts:
        c=v.co; r=math.hypot(c.x,c.y)
        if c.z<0: c.z*=.20
        else: c.z=c.z**.92*.80
        k=1+.035*math.sin(math.atan2(c.y,c.x)*7)*(1 if c.z<.12 else .2)*r; c.x*=k; c.y*=k
        if r>.8 and c.z<.18: c.z-=.10*(r-.8)*5
    me=bpy.data.meshes.new('td'); bm.to_mesh(me); bm.free(); o=obj(me,'td',td,kp); o.location=(0,.02,.22); o.scale=(.90*g,.82*g,.86*g); bola('bw',(0,.0,.16),(.78,.70,.10),bw,kp)
    for (ax,az,r) in((-.15,1.0,.17),(.75,.62,.13),(-.95,.50,.13),(1.75,.42,.12),(.25,.30,.10),(-1.75,.75,.14),(2.6,.6,.13),(-.42,.18,.075),(1.25,.95,.09),(-2.5,.4,.12)):
        ca=math.cos(az*1.25); p=(math.sin(ax)*ca*.90*g,-math.cos(ax)*ca*.82*g+.02,.22+math.sin(az*1.25)**.92*.80*.86*g+.012); n=V((p[0]/.9**2,(p[1]-.02)/.82**2,(p[2]-.22)/.69**2)).normalized(); q=bola('bn',p,(r,r,r*.26),bt,kp); q.rotation_euler=n.to_track_quat('Z','Y').to_euler()
    j=e['mata']; mk=kosong('muka',bd,(0,-.385,.20)); mk.rotation_euler=(e.get('angguk',0)*.5,e.get('miring',0),0)
    for q in(-1,1):
        m=kosong('m',mk,(q*.165,-.02,.02)); m.rotation_euler=(0,-q*(.34 if j=='tekad' else 0),q*.30); mata_pancar(m,j,ht,.072,.115 if j!='tekad' else .085,q,.045 if j in('buka','tekad','kaget') else .022)
        if j in('buka','tekad','kaget'): bola('kl',(-.022,-.045,.042),(.026,.012,.030),pt,m); bola('k2',(.024,-.045,-.036),(.012,.008,.014),pt,m)
        bola('pp',(q*.29,.045,-.10),(.065,.03,.038),pp,mk,(0,0,q*.6))
        if j=='tekad': garis('al',[(q*.08,-.06,.11),(q*.24,-.02,.18)],.020,ht,mk)
    if j in('buka','kedip'): garis('ml',[(-.06,-.055,-.10),(-.025,-.070,-.14),(.025,-.070,-.14),(.06,-.055,-.10)],.014,ht,mk)
    if j=='tekad': garis('ml',[(-.055,-.055,-.14),(0,-.070,-.115),(.055,-.055,-.14)],.015,ht,mk)
    if j=='senang': bola('ml',(0,-.03,-.125),(.080,.04,.062),ml,mk)
    if j=='kaget': bola('ml',(0,-.04,-.13),(.04,.03,.05),ml,mk)
    if j in('sakit','tumbang'): garis('ml',[(-.07,-.05,-.13),(-.03,-.065,-.10),(.01,-.068,-.14),(.06,-.055,-.11)],.014,ht,mk)
    # jubah daun di leher
    for i in range(9):
        a=(i/9)*6.283+.35; x,y=math.sin(a)*.47,-math.cos(a)*.43
        if y<-.36 : pass
        k=bola('dj',(x*1.02,y*1.02,-.13),(.165,.035,.21),dn if i%2 else dn2,bd,(0,0,0),24); k.rotation_euler=(.42*math.cos(a),0,a) if False else (V((math.sin(a),-math.cos(a),.42))).to_track_quat('Y','Z').to_euler()
    garis('tl',[(math.sin(i/24*6.283)*.475,-math.cos(i/24*6.283)*.43,-.005) for i in range(25)],.028,ky,bd); bola('bros',(0,-.455,-.01),(.075,.045,.075),mn,bd)
    for q in(-1,1):
        k=kosong('kk',A,(q*.22,-.02,.12)); bola('kk1',(0,-.05,-.01),(.17,.24,.13),dn,k); bola('kk2',(0,-.27,.02),(.05,.08,.05),dn2,k)
        a=e.get('tangan',(.2,.2))[0 if q<0 else 1]; b=kosong('tg',bd,(q*.43,-.12,.02)); b.rotation_euler=(-a,q*-.45,0); garis('lg',[(0,0,0,1),(q*.10,-.09,-.12,1),(q*.09,-.24,-.18,.9)],.085,kl,b); bola('tn',(q*.09,-.30,-.18),(.115,.11,.105),kl,b); garis('gg',[(q*.09-.10,-.235,-.18),(q*.09,-.225,-.10),(q*.09+.10,-.235,-.18)],.022,dn,b)
    fl=e.get('t',0)
    for i in range(5): f=(fl+i*.23)%1; a=i*2.3; bola('sp',(math.sin(a)*(.75+.12*f),-.25-.2*math.cos(a),.05+f*.75),(.030*(1-.5*f),)*3,mn,bd,seg=16)
    A.rotation_euler=(0,0,math.radians(30)); return A,bd
def moko(e):
    A=kosong('akar'); bd=kosong('badan',A,(0,0,.80)); hj=(.12,.40,.05)
    b1=mat('batu1',(.34,.37,.43),.82,bintik=((.22,.24,.31),4,.8),moss=(hj,.98,1.2)); b2=mat('batu2',(.45,.46,.50),.8,bintik=((.30,.31,.37),5,.8),moss=(hj,1.02,1.24)); b3=mat('batu3',(.25,.28,.35),.85,bintik=((.17,.19,.25),5,.8)); gl=mat('lubang',(.02,.025,.035),.9); ku=1+1.6*e.get('daya',0); am=mat('amber',(1,.55,.08),.3,0,(1,.42,.05),2.4*ku); dn=mat('daun',(.28,.62,.12),.45,sss=.1,lapis=.3); dn2=mat('daun2',(.55,.80,.18),.45); kay=mat('kayu',(.30,.17,.09),.8); bg=mat('bunga',(1,.45,.50),.5); kn=mat('kn',(1,.8,.2),.5)
    batu('dada',(0,.02,.18),(.62,.47,.50),b1,bd,(.05,.03,.1),.13,2); batu('pinggul',(0,.03,-.32),(.40,.35,.24),b3,bd,(0,0,.4),.14,5)
    # ukiran menyala: spiral di dada
    sp=[]; 
    for i in range(26): a=i*.42; r=.035+i*.0052; sp.append((math.cos(a)*r,0,math.sin(a)*r))
    k=kosong('uk',bd,(0,-.545,.10)); k.rotation_euler=(-.03,0,0); garis('spi',sp,.018,am,k)
    kp=kosong('kepala',bd,(0,-.12,.62)); kp.rotation_euler=(e.get('angguk',0),e.get('miring',0),0); batu('kp',(0,0,.10),(.42,.36,.30),b2,kp,(0,.02,-.1),.11,8); batu('alis',(0,-.30,.215),(.37,.13,.075),b1,kp,(.12,0,0),.10,4,2,.03); batu('dagu',(0,-.26,-.115),(.27,.13,.09),b2,kp,(0,0,0),.10,6,2,.03)
    j=e['mata']
    for q in(-1,1):
        bola('lb',(q*.165,-.335,.065),(.115,.05,.105),gl,kp); m=kosong('m',kp,(q*.165,-.392,.065)); m.rotation_euler=(0,(-q*.34 if j=='tekad' else 0),q*.1); mata_pancar(m,j,am,.058 if j in('buka','kaget','tekad') else .066,.066 if j!='tekad' else .046,q,.024)
    # tunas di kepala
    t=e.get('goyang',0); tn=kosong('tunas',kp,(.03,.0,.40)); tn.rotation_euler=(0,t,0); garis('bt',[(0,0,-.05,1.2),(.02,0,.10,1),(-.02,0,.22,.8),(.01,0,.34,.6)],.032,kay,tn)
    def daun(p,rot,s,m): 
        o=bola('dn',p,(.17*s,.018,.085*s),m,tn,rot,24)
    daun((.15,0,.20),(0,-.45,.2),1,dn); daun((-.16,0,.27),(0,.5,-.3),.95,dn2); daun((.09,-.02,.40),(0,-.95,.3),.8,dn2); daun((-.08,.02,.43),(0,1.0,-.2),.75,dn)
    for i in range(5): a=i*1.2566; bola('bg',(.01+math.cos(a)*.052,-.02,.40+math.sin(a)*.052),(.036,.02,.036),bg,tn,seg=16)
    bola('bk',(.01,-.04,.40),(.028,.02,.028),kn,tn,seg=16)
    T=e.get('tangan',(0,0))
    for q in(-1,1):
        a=T[0 if q<0 else 1]; th=-1.25+a; r=.50; px,pz=q*.60,.30; batu('bahu',(q*.62,0,.36),(.235,.23,.21),b2,bd,(0,q*.3,.3),.13,10+q,2,.04)
        ex=px+q*.17+q*math.cos(th)*r*.7; ez=pz+math.sin(th)*r; ey=-.22-.12*max(0,a); batu('tinju',(ex,ey,ez),(.255,.25,.245),b1,bd,(0,q*(.2+a*.4),.2*q),.13,20+q,3,.05); batu('lengan',((q*.62+ex)/2,ey/2,(.36+ez)/2),(.115,.115,.13),b3,bd,(0,0,0),.12,30+q,2,.03); bola('sn',(ex*.99,ey-.255,ez+.0),(.05,.02,.05),am,bd,seg=24)
        kx=e.get('kaki',0)*q; batu('kk',(q*.27,-.04-kx*.3,.20+max(0,kx)*.4),(.205,.24,.215),b2,A,(0,0,q*.15),.12,40+q,2,.04)
    A.rotation_euler=(0,0,math.radians(34)); return A,bd
BUAT={'gulu':gulu,'nimbo':nimbo,'moko':moko,'tando':tando,'lavo':lavo,'bubu':bubu}
def pose(id,g,f):
    s=math.sin(f*2*math.pi); c=math.cos(f*2*math.pi); e={'t':f,'mata':'buka'}; b=dict(z=0,sx=1,sz=1,rx=0,ry=0,x=0) # b: gerak badan
    if g=='diam': b.update(z=.025*s if id!='nimbo' else .06*s,sz=1+.018*s,sx=1-.012*s); e.update(tangan=(.12*s+(0 if id!='gulu' else .2),-.12*s+(0 if id!='gulu' else .2)),miring=.03*s,ekor=.6*s,goyang=.10*c)
    if g=='kedip': e['mata']='kedip'; e.update(tangan=(.2,.2) if id=='gulu' else (0,0))
    if g=='bidik': k=f; b.update(sz=1-.13*k,sx=1+.09*k,z=-.05*k,ry=-.16*k); e.update(mata='tekad',tangan=(.3+.9*k,.3+.9*k) if id!='nimbo' else (.2+.5*k,.2+.5*k),kembang=k,gelap=.7*k,daya=k,buka=k,angguk=.12*k,ekor=-k,goyang=-.25*k,tanduk=-.12*k)
    if g=='tembak': k=1-f; b.update(sz=1+.16*k,sx=1-.09*k,z=.10*k,ry=.26*k,x=.05*k); e.update(mata='tekad' if f<.6 else 'buka',tangan=(1.7*k+.2,2.1*k+.2) if id!='nimbo' else (.9*k,1.1*k),daya=.4*k,buka=.6*k,angguk=-.22*k,ekor=1.2*k,goyang=.35*k,tanduk=.2*k)
    if g=='kena': k=1-f; b.update(ry=-.34*k,x=-.10*k,sz=1-.10*k,sx=1+.06*k); e.update(mata='sakit',tangan=(.9*k,.5*k),angguk=-.25*k,miring=-.2*k,gelap=.35,ekor=-.8*k,goyang=-.5*k,tanduk=-.35*k)
    if g=='menang': h=abs(math.sin(f*2*math.pi)); b.update(z=0,sz=.93+.14*h,sx=1.05-.08*h); e.update(mata='senang',tangan=(1.5+.5*s,1.5-.5*s) if id!='nimbo' else (.8+.25*s,.8-.25*s),miring=.12*s,ekor=1.4*s,goyang=.3*s,kembang=.4,daya=.3)
    if g=='kalah': b.update(ry=-.22,z=-.12 if id!='nimbo' else -.22,sz=.86,sx=1.07); e.update(mata='tumbang',tangan=(-.35,-.2),angguk=.30,miring=-.12,gelap=.8,goyang=-.7,tanduk=-.6)
    return e,b
def buat(id,g,f):
    e,b=pose(id,g,f); A,bd=BUAT[id](e); r=A.rotation_euler.z; bd.location.z+=b['z']; bd.location.x+=0; bd.scale=(b['sx'],b['sx'],b['sz']); A.location.x=b['x']; P=kosong('P'); P.rotation_euler=(0,b['ry']*.55,0); A.parent=P
