B=8*60/146/2; FPS=30
# (nama, mulai, selesai, peta sumber [(detik potongan, bingkai sumber 60/dtk)])
t=0; S=[]
def tambah(n,d,peta): 
    global t; S.append((n,t,t+d,peta)); t+=d
tambah('lari',2*B,[(0,10),(2*B,208)]); tambah('film1',B,[(0,4.0),(B,5.64)]); tambah('film2',B,[(0,6.12),(B,7.72)])
tambah('sulur',B,[(0,40),(B,138)]); tambah('kerbau',B,[(0,20),(B,118)]); tambah('tabrak',B,[(0,18),(B,116)]); tambah('buto',2*B,[(0,20),(2*B,219)])
D0=t; PUKUL=.72+1.6; tambah('raja',PUKUL+2*B,[(0,30),(.72,73),(PUKUL,121),(PUKUL+.3,139),(PUKUL+B,235),(PUKUL+2*B,330)]); HIT=D0+PUKUL; RAM=HIT+B
E0=t; tambah('tutup',3*B,[(0,9.0),(3*B,13.3)]); AKHIR=t
def sumber(p,x):
    for (a,u),(b,v) in zip(p,p[1:]):
        if x<=b: return u+(v-u)*(x-a)/(b-a)
    return p[-1][1]
def balik(p,f):
    for (a,u),(b,v) in zip(p,p[1:]):
        if u<=f<=v: return a+(b-a)*(f-u)/(v-u)
    return None
