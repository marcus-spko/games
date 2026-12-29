import sys,json,time,base64,os; from playwright.sync_api import sync_playwright
# python3 rek.py adegan [contoh: hanya beberapa gambar]
nm=sys.argv[1]; CT=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
B1=dict(v=1,bab=1,susun1=1,siap={},sulit=False,tonik=2,cap='simpan',pip=1,duel='',detik=60,lv=1,exp=0,pilih=[],jalan={},laga={},kalah=0,pas=0,ring=0,kode='abcd',bukti=['janji'],latih=1)
B2=dict(v=1,bab=2,susun2=1,atasL=[],sulit=False,tonik=3,cap='simpan',pip=2,duel='M4-0',detik=300,lv=6,exp=0,pilih=['bekal','duet','jeli'],jalan={},laga={},kalah=0,pas=0,ring=20,kode='abcd',latih=1,bukti=[],siaga=0,susup=1,jadwal=1)
B3=dict(v=1,bab=3,susun3=1,bag=4,genting3=1,sulit=False,tonik=3,cap='simpan',pip=2,duel='M4-0',detik=300,lv=7,exp=0,pilih=['bekal','duet','jeli'],jalan={},laga={},kalah=0,pas=0,ring=20,kode='abcd',latih=1,siaga=0,susup=1,jadwal=1,bramP='lari',tuduh2='v',buktiT2='surat',tamat1=1,tamat2=1,bukti=['rak','buku','teh','surat','papan','tambat','cangkir','kata','haus','jebak','garis'],bukti2=[],asal3=dict(lv=7,exp=0,pilih=[],tonik=3),koin=3,siagaA=0,atapS=2,dengarA=[0,1],nan3=0,lyraS='',bohong=[1,1],keliru=0,rowanP='',tebak3='',rantai=0,wrenP='jujur',garisA=[],garis=0,pakai=[],logS=[])
FK=1.62; C=lambda l,p:f"kam({l},{p})"
# (simpanan, syarat mulai, js sebelum, js tiap gambar(u=0..1,i), jumlah gambar, W,H, ui, bot jalan)
POSE="""const nx=await import('/games/lab/silent-gong/app.js?v=17');for(const o of Object.values(g.AKTOR))g.keluar(o);for(const k in g.AKTOR)delete g.AKTOR[k];window.KK=async(j,x,z,a,o,e)=>{await g.butuh(j);const q=new g.Sosok(j);g.masuk(q);g.AKTOR[j]=q;q.taruh(x,z,a);q.pose(o,40);q.ek=e||'biasa';return q};"""
S={
 'leap':({**B1,'bag':2},"()=>__sg.V.kejar&&__sg.V.kejar.x>24.5&&!__sg.V.kejar.napak&&__sg.V.kejar.vy>3","","const f=__sg.AKTOR.finn.akar.position;kam([f.x+.45,1.0+f.y*.6,0],[f.x+1.9,.45+f.y*.35,3.5])",75,1080,1920,0,1),
 'gong':(None,None,POSE+"await nx.pindah('gonga');await nx.waktuAwal('senja');await maju(30)","const e=1-(1-u)**2;kam([7.0+.55*e,1.75,-1],[3.9+1.7*e,1.15+.2*e,5.6-1.5*e]);if(i===6){__sg.K.goyang=.10;}",195,1080,1920,0,0),
 'fog':(None,None,POSE+"await nx.pindah('kota');await nx.waktuAwal('malam');const ml=await import('/games/lab/silent-gong/malam.js?v=17');window.LP=[-10.9,-10.1,-9.35,-8.9,-7.9].map((x,k)=>{const t=ml.tiang(x,[1.1,-.7,.8,-1.9,.1][k]);t.nyala(true);return t});await g.butuh('mist');window.MM=[[-8.4,-.4],[-10.4,-1.9],[-6.6,-1.4]].map(([x,z])=>{const m=g.masuk(new g.Makhluk('mist'));m.taruh(x,z,-.6);m.pose({});m.akar.visible=false;return m});await maju(30)","__sg.kabut(.30+.66*Math.min(1,u*1.25));LP.forEach((l,k)=>{const t0=.12+k*.13;if(u>t0+.05)l.nyala(false);else if(u>t0)l.kuat(.3+.5*Math.abs(Math.sin(i*2.1)))});MM.forEach((m,k)=>{if(u>.55+.12*k)m.akar.visible=true;m.akar.position.x-=.004});kam([-9.4-.5*u,1.35,-.4],[-12.4-.2*u,1.6,5.0-.3*u])",75,1080,1920,0,0),
 'finn':(None,None,POSE+"await nx.pindah('gonga');await nx.waktuAwal('senja');const q=await KK('finn',6.9,.15,-1.35,{hy:-.2},'tekad');await KK('rowan',3.0,-1.80,.16,{nama:'tidur'},'lelap');await maju(60)","const q=__sg.AKTOR.finn;if(i===10){q.arahT=.25;q.lihatT=.35;q.ek='takut';}kam([6.55+.1*u,1.32,-.3],[7.3-.05*u,1.5,2.25-.25*u])",60,1080,1920,0,0),
 'sneak':({**B2,'bag':2,'tobin':'diam','kurir':1},"()=>__sg.V.kawal&&__sg.pendengar.jalan&&__sg.R.lead.akar.position.x>20.4","","",255,1080,608,1,1),
 'fight':({**B1,'bag':5,'lv':3,'duelM':True,'lentera':1,'pilih':['bekal','duet'],'bukti':['janji','cap','lilin','perahu']},"()=>__sg.V.s&&__sg.V.giliran&&__sg.V.s.r>=1&&!!document.querySelector('#aksi.ada')","","",178,1080,608,1,1),
 'trial':(B3,"()=>document.querySelector('#lembar.ada')&&__sg.V.sidang&&__sg.V.sidang.langkah!=='kalimat'","","",102,1080,608,1,1),
 'boss':({**B1,'bag':8,'lv':5,'duelM':True,'lentera':1,'pilih':['bekal','duet','tebal','jeli'],'bukti':['janji','cap','lilin','perahu']},"()=>__sg.V.s&&__sg.V.giliran","window.BB=null;__sg.S.traverse(o=>{if(o.isBone&&o.name==='kepala'){const m=o.matrixWorld.elements;if(m[13]>1.9)BB=[m[12],m[13],m[14],o]}})","const b=BB,e=u*u*(3-2*u),y=b[1]*(.42+.58*e);kam([b[0]-.15,y-.55*(1-e)-.12,b[2]],[b[0]-1.35+.25*e,.55+.25*e,b[2]+1.75-.35*e])",90,1080,1920,0,0),
}
for j,h,ek,a in (('finn',1.72,'takut',.5),('wren',1.68,'tekad',-.45),('rowan',1.95,'biasa',.45),('lyra',1.72,'heran',-.5)):
    S['w_'+j]=(None,None,POSE+f"await nx.pindah('kota');await nx.waktuAwal('malam');const q=await KK('{j}',3.4,0.4,{a},{{}},'{ek}');window.QT=q.tinggi;await maju(60)",f"const t=QT;if(i===38)__sg.AKTOR.{j}.lihatT={-a*.7};kam([3.4,t*.875,.4],[3.4+.05*Math.sin(u*2),t*.90,1.62-.12*u])",105,540,960,0,0)
sv,kond,awal,tiap,N,W,H,ui,bot=S[nm]; out=f'/tmp/vg/fr/{nm}'; os.makedirs(out,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']); vw=(853,480) if ui else (900,500); d=1080/853 if ui else 1; c=b.new_context(viewport={'width':vw[0],'height':vw[1]},device_scale_factor=d,service_workers='block',has_touch=True); pg=c.new_page(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:600]))
    if sv: pg.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;localStorage.setItem('gong_v1',%s)}"%json.dumps(json.dumps(sv)))
    pg.goto(f'http://localhost:8765/games/lab/silent-gong/?dpr={d}&uji=1&lang=en&bahasa=en'); pg.wait_for_function("window.__sg&&!document.querySelector('#muat')",timeout=200000); pg.add_script_tag(path='/tmp/bot.js'); pg.wait_for_function('window.__D')
    pg.evaluate("([fk,W,H,ui])=>{const g=__sg;g.henti();const R=g.M3.R;window.__r=R.render.bind(R);window.__0=()=>{};R.render=__0;if(!ui)g.M3.ukuran(W,H,1);window.kam=(l,p)=>g.kamera(l,p.map((v,i)=>l[i]+(v-l[i])*fk),9,true);window.maju=async(n)=>{for(let i=0;i<n;i++){g.bingkai(.033);await 0}};__bot.misi=true;window.gambar=()=>{const n=g.K.goyang;R.render=__r;g.bingkai(1e-4);R.render=__0;}}",[FK,W,H,ui])
    if sv:
        pg.evaluate("(document.querySelector('[data-m=lanjut]')).click()"); pg.evaluate("c=>{__bot.henti=eval(c)}",kond); t0=time.time()
        while time.time()-t0<240 and not er:
            r=pg.evaluate("__main(8,.04)"); pg.wait_for_timeout(2)
            if r=='HENTI': break
        print(nm,r,round(time.time()-t0),er,flush=True); pg.evaluate("__bot.henti=null")
        if ui: pg.evaluate("for(let i=0;i<2;i++)gambar()")
    if awal: pg.evaluate("async()=>{const g=__sg;%s}"%awal)
    pg.evaluate("async()=>{window.LG=[];window.II=0;const m=await import('/games/lab/silent-gong/bunyi.js?v=17');m.buka();await new Promise(r=>setTimeout(r,300));for(const k in m.bunyi){const o=m.bunyi[k];m.bunyi[k]=(...a)=>{LG.push([II,k,a]);}}}"); pg.evaluate("window.tiap=(i,u)=>{%s}"%tiap); LOG=[]
    pg.evaluate("window.gambar();window.gambar()"); t0=time.time()
    for i in range(N):
        pg.evaluate("async([i,u,bot])=>{window.II=i;if(bot)await __main(1,1/30);else{__sg.bingkai(1/30);for(let k=0;k<4;k++)await 0}tiap(i,u)}",[i,i/N,bot])
        if CT and i not in CT: continue
        if ui: pg.evaluate("gambar()"); pg.screenshot(path=f'{out}/{i:04d}.jpg',type='jpeg',quality=93,clip=dict(x=0,y=0,width=853,height=480))
        else:
            s=pg.evaluate("()=>{gambar();return document.querySelector('#c').toDataURL('image/jpeg',.93)}"); open(f'{out}/{i:04d}.jpg','wb').write(base64.b64decode(s.split(',')[1]))
    json.dump(pg.evaluate('LG'),open(f'/tmp/vg/lg_{nm}.json','w')); print(nm,'selesai',N,round(time.time()-t0),'dtk',er,flush=True); b.close()
