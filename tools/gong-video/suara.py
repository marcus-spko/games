import json,wave,re,base64,numpy as np; from playwright.sync_api import sync_playwright; from scipy.signal import butter,sosfilt
A={'leap':0,'gong':75,'fog':150,'finn':225,'game':285,'four':539,'boss':644,'title':734}; N=854; DUR=N/30; b=60/142
EV=[]
def log(n,t0,z,v=1,buang=('gumam',)):
    for i,k,a in json.load(open(f'lg_{n}.json')):
        if k not in buang and i/30<z: EV.append([t0+i/30+.01,k,a,v])
g0=A['game']/30; log('leap',0,2.4,2.6); log('sneak',g0,6*b,.8); log('fight',g0+6*b,6*b,1.0); log('trial',g0+12*b,3.3,.8)
EV+=[[2.5+.2,'gong',[1.25],1.25],[A['title']/30,'gong',[1.2],1.2],[A['fog']/30+.35,'ayun',[],.5],[A['fog']/30+.85,'ayun',[],.5],[A['fog']/30+1.3,'geram',[],.7],[A['finn']/30+.33,'duk',[],1.2],[A['boss']/30+.5,'duk',[],.9],[A['boss']/30+1.6,'duk',[],.9],[A['boss']/30+2.0,'geram',[],.9]]
EV.sort(key=lambda q:q[0]); G='/home/claude/games/lab/silent-gong/'
bs=open(G+'bunyi.js').read(); bs=re.sub(r"^import .*$","",bs,flags=re.M).replace('export ','').replace("Math.random","acak"); ms=open(G+'musik.js').read(); ms=re.sub(r"^import .*$","const soundPref=()=>({music:1,sfx:1});",ms,flags=re.M).replace('export ','')
JS="async([bs,ms,EV,AK])=>{let sd=7;const acak=()=>((sd=(sd*1664525+1013904223)>>>0)/4294967296);const sr=44100,O=new OfflineAudioContext(1,Math.ceil(sr*(AK+1)),sr);const nb=O.createBuffer(1,sr,sr),d=nb.getChannelData(0);for(let i=0;i<sr;i++)d[i]=acak()*2-1;const G=O.createGain();G.connect(O.destination);const mk=new Function('acak',bs+';return {bunyi,pas:(a,o,n)=>{c=a;out=o;nb=n}}')(acak);let e0=0;for(const [t,k,a,v] of EV){const g=O.createGain();g.gain.value=v;g.connect(G);mk.pas({currentTime:t,state:'running',createOscillator:()=>O.createOscillator(),createGain:()=>O.createGain(),createBufferSource:()=>O.createBufferSource(),createBiquadFilter:()=>O.createBiquadFilter()},g,nb);try{mk.bunyi[k](...a)}catch(e){e0++;console.log('bunyi',k,e+'')}}const x=(await O.startRendering()).getChannelData(0);const rk=new Function(ms+';return rekam')();const L={};for(const n of ['tarung','sunyi'])L[n]=await rk(n);const b64=(f)=>{const u=new Uint8Array(Float32Array.from(f).buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};return {x:b64(x),tarung:b64(L.tarung.y),sunyi:b64(L.sunyi.y),sr:L.tarung.sr}}"
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(); pg.on('console',lambda m:print(m.text)); pg.goto('http://localhost:8765/games/README.md'); r=pg.evaluate(JS,[bs,ms,EV,DUR]); br.close()
R=44100; D={k:np.frombuffer(base64.b64decode(r[k]),np.float32).astype(float) for k in('x','tarung','sunyi')}
for k in('tarung','sunyi'): y=D[k]; D[k]=np.interp(np.arange(int(len(y)*R/r['sr']))*r['sr']/R,np.arange(len(y)),y)
n=int(R*DUR); m=np.zeros(n)
def lagu(k,a,z,v,dari=0,masuk=.01,keluar=.05):
    i=int(a*R); q=int((z-a)*R); y=np.take(D[k],np.arange(q)+int(dari*R),mode='wrap')*v; t=np.arange(q)/R; y*=np.minimum(1,t/masuk)*np.minimum(1,(q/R-t)/keluar); m[i:i+q]+=y[:n-i]
rg=np.random.default_rng(1); an=sosfilt(butter(2,[180,900],'band',fs=R,output='sos'),rg.normal(size=n)); tt=np.arange(n)/R; an*=.5+.5*np.sin(tt*1.7)**2
pagar=np.zeros(n)
for a,z,v in ((0,5.0,.22),(5.0,9.5,.24),(A['boss']/30,A['title']/30,.20)): i,j=int(a*R),int(z*R); e=np.minimum(1,np.minimum(np.arange(j-i)/(.25*R),(j-i-np.arange(j-i))/(.25*R))); pagar[i:j]+=v*e
m+=an*pagar
lagu('tarung',g0,g0+20*b,1.35); f0=A['four']/30; lagu('tarung',g0+20*b,f0+.02,1.35,20*b); lagu('sunyi',f0,A['boss']/30+.15,1.25,0,.02,.4); lagu('sunyi',A['title']/30+.3,DUR,1.2,8,.6,1.2)
# napas sebelum gelap, dan denyut rendah menuju permainan
def napas(a,d,v): i=int(a*R); q=int(d*R); t=np.arange(q)/q; m[i:i+q]+=v*sosfilt(butter(2,[500,2200],'band',fs=R,output='sos'),rg.normal(size=q))*np.sin(np.pi*t)**2
napas(A['boss']/30+2.25,.62,.42)
i=int(9.5*R-.9*R); q=int(.9*R); t=np.arange(q)/R; m[i:i+q]+=.16*np.sin(2*np.pi*(60*t+45*t*t))*(t/.9)**2
i=int((A['fog']/30)*R); m[i:i+int(.02*R)]*=np.linspace(1,0,int(.02*R)) # gong terputus tepat di potongan
x=D['x'][:n].copy(); j0,j1=int((A['fog']/30-.01)*R),int((A['fog']/30+.33)*R); x[j0:j1]*=np.linspace(1,0,j1-j0)**6; y=m+x*.9; y=np.tanh(y*1.3)/1.15; y*=np.minimum(1,(n-np.arange(n))/(.8*R)); y*=.89/np.abs(y).max()
w=wave.open('suara.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((y*32767).astype('<i2').tobytes()); w.close(); print('keras per detik',[round(float(np.sqrt((y[i*R:(i+1)*R]**2).mean())),3) for i in range(int(n/R))])
