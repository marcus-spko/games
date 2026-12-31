# Musik trailer v2: SATU lagu utuh 96 ketuk per menit (1 birama = 2,5 detik = panjang satu potongan gambar), satu nada dasar, satu melodi (tema jelajah).
import json,wave,re,base64,sys,numpy as np; from playwright.sync_api import sync_playwright; from scipy.signal import butter,sosfilt
from gabung import A,N; DUR=N/30; b=.625; R=44100; G='/home/claude/games/lab/silent-gong/'
T={k:v*b for k,v in dict(leap=0,gong=4,fog=8,finn=12,game=15,fight=19,trial=23,four=27,boss=33,title=37,habis=45).items()}
EV=[]
def log(n,t0,z,v=1,buang=('gumam','gong')):
    for i,k,a in json.load(open(f'lg_{n}.json')):
        if k not in buang and i/30<z: EV.append([t0+i/30+.01,k,a,v])
log('leap',0,2.4,2.0); log('sneak',T['game'],2.4,.6); log('fight',T['fight'],2.45,.8); log('trial',T['trial'],2.45,.6)
EV+=[[T['fog']+.35,'ayun',[],.4],[T['fog']+1.3,'geram',[],.6],[T['boss']+1.9,'geram',[],.8]]; EV.sort(key=lambda q:q[0])
bs=open(G+'bunyi.js').read(); bs=re.sub(r"^import .*$","",bs,flags=re.M).replace('export ','').replace("Math.random","acak"); ms=open(G+'musik.js').read(); ms=re.sub(r"^import .*$","const soundPref=()=>({music:1,sfx:1});",ms,flags=re.M).replace('export ','')
SKOR=r"""(c,o,a,T,b)=>{const S=b/4,E=b/2,P=(L,t0,f,v,st=E)=>L.forEach((n,k)=>{if(n===null)return;let l=1;while(k+l<L.length&&L[k+l]===null)l++;f(n,t0+k*st,l*st,v*(k%4?.82:1));});const _=null,sar=(n,t,l,v)=>a.saron(n,t,v),sul=(n,t,l,v)=>a.suling(n-(n>8?5:0),t,l*.95,v);
// dengung yang tidak pernah putus dari awal sampai akhir: inilah yang mengikat seluruh video
const D=[[110,'sine',.34],[110.5,'sine',.22],[165,'sine',.14],[220,'triangle',.10],[330,'sine',.045],[440.6,'triangle',.03]],g=c.createGain(),K=[[0,.0],[.5,.30],[T.gong,.42],[T.fog-.02,.42],[T.fog+.15,.16],[T.finn,.20],[T.game-.05,.62],[T.game+.1,.34],[T.four-.05,.38],[T.four+.1,.52],[T.boss,.50],[T.title-.45,.62],[T.title-.3,.10],[T.title,.45],[T.title+3,.34],[T.habis,0]];g.gain.setValueAtTime(0,0);for(const[t,v]of K.slice(1))g.gain.linearRampToValueAtTime(v,t);g.connect(o);for(const[f,ty,v]of D){const q=c.createOscillator(),h=c.createGain();q.type=ty;q.frequency.value=f;h.gain.value=v;q.connect(h);h.connect(g);q.start(0);q.stop(T.habis+.1);}
const imbal=(t0,n,v0,v1)=>{for(let k=0;k<n;k++)a.bonang([4,7,5,7,4,9,5,7][k%8],t0+k*S,(v0+(v1-v0)*k/n)*(k%4?.7:1));};
const drum=(t0,r,v,isi,isik)=>{for(const k of[0,3,6,8,11,14])a.bas(r+5,t0+k*S,v*1.0*(k%8?.7:1));for(const k of[0,6,8,10])a.dung(t0+k*S,v*(k%8?.75:1));for(const k of isi?[4,10,12,13,14,15]:[4,12])a.tak(t0+k*S,v*(k>12?.6:.85));for(const k of[3,7,9,14])if(!isi||k<10)a.tong(t0+k*S,v*.5);for(let k=2;k<16;k+=4)a.cek(t0+k*S,v);if(isik)for(const k of[0,3,6,10,12])a.kentongan(t0+k*S,.34*v);};
// 1 lompatan: denyut pelan, tiga nada pertama tema menanjak ke gong
a.dung(0,.55);a.dung(1.5*b,.4);a.dung(2*b,.6);a.dung(3.5*b,.5);imbal(0,16,.10,.30);P([_,_,_,_,4,_,5,7],0,sar,.5);
// 2 gong: temanya dinyanyikan suling di atas gaung gong
a.gong(4,T.gong,1.9);a.gong(-1,T.gong,1.2);a.saron(4,T.gong,.5);a.saron(9,T.gong,.35);P([_,_,4,5,7,_,6,_],T.gong,sul,.75);
// 3 kabut: semua berhenti, tinggal dengung dan dua nada yang menjawab tema
P([_,_,5,_,_,_,4,_],T.fog,sar,.34);
// 4 Finn: naik lagi, 3 ketukan ancang-ancang
imbal(T.finn,12,.12,.42);P([4,_,5,_,7,8],T.finn,sar,.5);a.dung(T.finn,.6);a.dung(T.finn+b,.7);for(let k=0;k<8;k++)a.tak(T.finn+b+k*S,.12+k*.075);
// 5-7 permainan: tiga birama, tiap birama menambah satu lapis
a.gong(4,T.game,1.5);drum(T.game,-1,.85,0,0);imbal(T.game,16,.24,.24);P([9,_,_,10,12,_,11,_],T.game,(n,t,l,v)=>a.saron(n-5,t,v),.8);
a.gong(5,T.fight,.9);drum(T.fight,1,1,0,1);imbal(T.fight,16,.28,.28);P([5,_,5,6,7,_,5,_],T.fight,sar,.8);P([5,_,5,6,7,_,5,_],T.fight,(n,t,l,v)=>a.saron(n+5,t,v),.32);
a.gong(4,T.trial,.9);drum(T.trial,-1,1.05,1,1);imbal(T.trial,16,.30,.34);P([4,_,5,_,7,_,8,9],T.trial,sar,.85);P([4,_,5,_,7,_,8,9],T.trial,sul,.8);
// 8 empat wajah: satu wajah satu nada, lalu tema utuh dengan tempo separuh
a.gong(4,T.four,1.7);a.dung(T.four,1);[4,5,7,9].forEach((n,j)=>{a.saron(n,T.four+j*E,.8);a.bonang(n,T.four+j*E,.4);});P([9,_,8,_,7,_,6,_],T.four+2*b,sul,1.0);P([9,_,8,_,7,_,6,_],T.four+2*b,sar,.42);a.dung(T.four+2*b,.6);a.dung(T.four+4*b,.8);a.gong(5,T.four+4*b,.8);for(const k of[8,11,14,16,19,22])a.bas(4,T.four+k*S,.7);
// 9 bos: tinggal denyut jantung di nada rendah, lalu henti sekejap
a.gong(2,T.boss,1.3);for(const k of[0,1,4,5,8,9]){a.dung(T.boss+k*E*.75+(k%2?0:0),k%2?.7:1.05);}P([2,_,_,1,2,_,_,_],T.boss,sar,.4);
// 10 judul: gong yang sama, tema selesai di nada dasar
a.gong(4,T.title,2.1);a.gong(-1,T.title,1.4);a.dung(T.title,.8);[4,7,9].forEach((n)=>a.saron(n,T.title,.55));P([_,_,4,5,7,_,6,_,5,_,_,_,4,_,_,_],T.title,sul,.9);P([_,_,4,5,7,_,6,_,5,_,_,_,4,_,_,_],T.title,sar,.38);a.gong(4,T.title+6*b,.9);}"""
JS="async([bs,ms,EV,AK,T,b,SK])=>{let sd=7;const acak=()=>((sd=(sd*1664525+1013904223)>>>0)/4294967296),sr=44100,b64=(f)=>{const u=new Uint8Array(Float32Array.from(f).buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};let O=new OfflineAudioContext(1,Math.ceil(sr*(AK+1)),sr);const nb=O.createBuffer(1,sr,sr),d=nb.getChannelData(0);for(let i=0;i<sr;i++)d[i]=acak()*2-1;const mk=new Function('acak',bs+';return {bunyi,pas:(a,o,n)=>{c=a;out=o;nb=n}}')(acak);for(const [t,k,a,v] of EV){const g=O.createGain();g.gain.value=v;g.connect(O.destination);mk.pas({currentTime:t,state:'running',createOscillator:()=>O.createOscillator(),createGain:()=>O.createGain(),createBufferSource:()=>O.createBufferSource(),createBiquadFilter:()=>O.createBiquadFilter()},g,nb);try{mk.bunyi[k](...a)}catch(e){console.log('bunyi',k,e+'')}}const x=(await O.startRendering()).getChannelData(0);O=new OfflineAudioContext(1,Math.ceil(sr*(AK+1)),sr);const al=new Function(ms+';return alat')(),m=O.createGain(),w=O.createGain(),cv=O.createConvolver(),ir=O.createBuffer(1,sr*1.9|0,sr),q=ir.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=(acak()*2-1)*Math.exp(-i/sr*3.4);cv.buffer=ir;w.gain.value=.22;m.connect(O.destination);m.connect(cv);cv.connect(w);w.connect(O.destination);eval(SK)(O,m,al(O,m),T,b);const y=(await O.startRendering()).getChannelData(0);return {x:b64(x),y:b64(y)}}"
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(); pg.on('console',lambda m:print(m.text)); pg.goto('http://localhost:8765/games/README.md'); r=pg.evaluate(JS,[bs,ms,EV,DUR,T,b,SKOR]); br.close()
n=int(R*DUR); x,m=[np.frombuffer(base64.b64decode(r[k]),np.float32).astype(float)[:n].copy() for k in 'xy']; m/=np.abs(m).max(); print('puncak efek',np.abs(x).max())
rg=np.random.default_rng(1); an=sosfilt(butter(2,[180,900],'band',fs=R,output='sos'),rg.normal(size=n)); tt=np.arange(n)/R; an*=.5+.5*np.sin(tt*1.7)**2; an/=np.abs(an).max()
KA=[(0,.16),(T['fog']-.05,.10),(T['fog']+.2,.24),(T['finn'],.16),(T['game'],.03),(T['boss']-.3,.03),(T['boss']+.6,.18),(T['title']-.2,.06),(DUR,.05)]; m+=an*np.interp(tt,*zip(*KA)) # angin: satu lapis yang volumenya berubah pelan, tidak dinyala-matikan
# musik turun sedikit saat ada bunyi kejadian, lalu naik lagi
env=sosfilt(butter(1,6,fs=R,output='sos'),np.abs(x)); m*=1-.35*np.clip(env/.12,0,1)
if '--musik' in sys.argv: x*=0
y=m+x*.55
hp=lambda q,f:sosfilt(butter(2,f,'high',fs=R,output='sos'),q); y=y*.8+.9*hp(y,280) # speaker HP hampir tidak memutar nada di bawah 280 Hz: bagian atasnya diangkat
e=np.sqrt(sosfilt(butter(1,2.2,fs=R,output='sos'),y*y).clip(1e-7)); y*=(e/.12).clip(.35,4)**-.42 # diratakan pelan: gong tidak menelan bagian lain
y=np.tanh(y*2.2)/1.1; y*=np.minimum(1,(n-np.arange(n))/(1.0*R)); y*=.89/np.abs(y).max()
w=wave.open('suara.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((y*32767).astype('<i2').tobytes()); w.close(); L=lambda y:[round(float(np.sqrt((y[i*R:(i+1)*R]**2).mean())),3) for i in range(int(n/R))]
print('keras',L(y)); print('di HP',L(hp(y,300)))
