import json,wave,numpy as np,re
from vid import *; from susunan import *
LOG=json.load(open('/tmp/jb/bun.json')); EV=[]
for n,a,z,p in S:
    for f,k,arg in LOG.get(n,[]):
        x=balik(p,f)
        if x is not None and k not in('gumam','bidik') and (k!='langkah' or n!='raja'): EV.append([a+x,k,arg,.8])
F1=S[1][1]; F2=S[2][1]
for i in range(6): EV.append([F1+.1+i*.25,'langkah',[],.9])
EV+=[[F1+.75,'tawa',[],.8],[F2+.55,'pantul',[],.8],[HIT,'patah',[],1.1],[RAM,'tangkap',[],1.1],[E0,'kentongan',[],.9],[0,'guntur',[],.9]]; EV.sort(key=lambda q:q[0])
bs=open('/home/claude/games/lab/kejar-tuyul/bunyi.js').read(); bs=re.sub(r"^import .*$","",bs,flags=re.M).replace('export ',''); bs=bs.replace("Math.random","acak")
ms=open('/home/claude/games/lab/kejar-tuyul/musik.js').read(); ms=re.sub(r"^import .*$","const soundPref=()=>({music:1,sfx:1});",ms,flags=re.M).replace('export ','')
JS="async([bs,ms,EV,AK])=>{let sd=7;const acak=()=>((sd=(sd*1664525+1013904223)>>>0)/4294967296);const sr=44100,O=new OfflineAudioContext(1,Math.ceil(sr*(AK+1)),sr);const nb=O.createBuffer(1,sr,sr),d=nb.getChannelData(0);for(let i=0;i<sr;i++)d[i]=acak()*2-1;const G=O.createGain();G.connect(O.destination);const mk=new Function('acak',bs+';return {bunyi,pas:(a,o,n)=>{c=a;out=o;nb=n}}')(acak);for(const [t,k,a,v] of EV){const g=O.createGain();g.gain.value=v;g.connect(G);mk.pas({currentTime:t,createOscillator:()=>O.createOscillator(),createGain:()=>O.createGain(),createBufferSource:()=>O.createBufferSource(),createBiquadFilter:()=>O.createBiquadFilter()},g,nb);try{mk.bunyi[k](...a)}catch(e){console.log('bunyi',k,e+'')}}const x=(await O.startRendering()).getChannelData(0);const rk=new Function(ms+';return rekam')();const L={};for(const n of ['lari','raja'])L[n]=await rk(n);const b64=(f)=>{const u=new Uint8Array(Float32Array.from(f).buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};return {x:b64(x),lari:b64(L.lari.y),raja:b64(L.raja.y),sr:L.lari.sr}}"
import base64
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.on('console',lambda m:print(m.text)); pg.goto(U+'../README.md'); r=pg.evaluate(JS,[bs,ms,EV,AKHIR]); b.close()
D={k:np.frombuffer(base64.b64decode(r[k]),np.float32).astype(float) for k in('x','lari','raja')}; R=44100; print('sr musik',r['sr'],len(D['lari'])/r['sr'],'dtk putaran')
if r['sr']!=R:
    for k in('lari','raja'): y=D[k]; D[k]=np.interp(np.arange(int(len(y)*R/r['sr']))*r['sr']/R,np.arange(len(y)),y)
N=int(R*(AKHIR+.9)); m=np.zeros(N); bar=len(D['lari'])/16; tt=np.arange(N)/R
def pasang(lagu,dari_bar,a,z,v=1,redup=.05):
    i=int(a*R); n=int((z-a)*R); y=np.take(D[lagu],np.arange(n)+int(dari_bar*bar),mode='wrap')*v; e=np.minimum(1,np.minimum(np.arange(n)/300,(n-np.arange(n))/(redup*R))); m[i:i+n]+=(y*e)[:N-i]
pasang('lari',1,0,AKHIR,1,.02)                    # satu lagu utuh, birama 1 sampai 15, tidak pernah berhenti
from scipy.signal import butter,sosfilt
i0,i1=int(D0*R),int(HIT*R); rendah=sosfilt(butter(2,650,'low',fs=R,output='sos'),m); k=np.zeros(N); L0=int(.35*R); k[i0:i0+L0]=np.linspace(0,1,L0); k[i0+L0:i1]=1-.55*np.linspace(0,1,i1-i0-L0)**2; k[i1:i1+int(.03*R)]=np.linspace(.45,0,int(.03*R)); m=m*(1-k)+rendah*1.25*k   # teredam selama Raja mengangkat batu, lalu terbuka lagi
def gong(t0,v,f=72):
    i=int(t0*R); n=min(N-i,int(5*R)); t=np.arange(n)/R; y=sum(k*np.sin(2*np.pi*f*h*t)*np.exp(-t/d) for h,k,d in((1,1,2.0),(1.014,.7,1.8),(2.02,.35,1.1),(2.76,.2,.7)))*np.minimum(1,t/.012); m[i:i+n]+=v*y
gong(0,.10); gong(HIT,.11); gong(E0,.12); gong(AKHIR-.02,.10,72)
for j in range(12):                                # tabuhan makin rapat menuju pukulan
    a=HIT-(12-j)*B/8
    if j%2 and j<8: continue
    i=int(a*R); t=np.arange(int(.22*R))/R; m[i:i+len(t)]+=(.10+.016*j)*np.sin(2*np.pi*(78*t-70*t*t))*np.exp(-t/.06)
x=np.zeros(N); x[:min(N,len(D['x']))]=D['x'][:N]; y=m*.62+x*.85; y=np.tanh(y*1.25)/1.1; e=np.minimum(1,(N-np.arange(N))/(.7*R)); y*=e; y*=.89/np.abs(y).max()
w=wave.open('/tmp/jb/ajakan.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((y*32767).astype('<i2').tobytes()); w.close()
print('lama',N/R,'D0',round(D0,2),'HIT',round(HIT,2),'RAM',round(RAM,2),'E0',round(E0,2)); q=[float(np.sqrt((y[int(t*R):int((t+.25)*R)]**2).mean())) for t in np.arange(0,AKHIR-.3,.25)]; print('paling pelan per 0,25 dtk',round(min(q),3),'di',round(q.index(min(q))*.25,2),'median',round(float(np.median(q)),3)); print('keras tiap detik',[round(float(np.sqrt((y[i*R:(i+1)*R]**2).mean())),3) for i in range(int(N/R))])
