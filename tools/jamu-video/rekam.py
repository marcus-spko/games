from vid import *
# nama, level, viewport, mulai (detik bot), lama, crop x0, lebar crop (css)
SH=[('lari',10,900,620,19.2,3.9,20,583),('sulur',7,900,620,3.55,2.3,55,583),('kerbau',6,900,620,18.9,2.0,120,583),('tabrak',6,900,620,27.9,2.2,170,583),('buto',9,900,620,38.3,3.7,190,583),('raja',10,770,766,62.15,6.7,88,640)]
if len(sys.argv)>1: SH=[q for q in SH if q[0] in sys.argv[1].split(',')]
with sync_playwright() as p:
    b=p.chromium.launch(); LOG=json.load(open('/tmp/jb/bun.json')) if os.path.exists('/tmp/jb/bun.json') else {}
    for n,lv,W,H,t0,lama,x0,cw in SH:
        dsf=1080/cw; d=f'/tmp/jb/fr/{n}'; os.makedirs(d,exist_ok=True); [os.remove(f'{d}/{f}') for f in os.listdir(d)]
        pg=buka(b,lv,W,H,dsf); pg.add_style_tag(content=f"#hud,#hati,#kali,#krtu,#ajar,#tip{{display:none!important}} #bl,#br{{margin-left:{x0}px!important}} #bd,#bj{{margin-right:{W-x0-cw}px!important}}")
        pg.evaluate("(n)=>{const P=CanvasRenderingContext2D.prototype,S={};for(const k of ['drawImage','fill','stroke','fillRect','fillText','strokeText']){S[k]=P[k];P[k]=()=>{}}for(let i=0;i<n;i++)__kt.frame(1/60);Object.assign(P,S)}",round(t0*60)); a=time.time()
        for k in range(round(lama*60)):
            pg.evaluate(f"window.__fr={k};__kt.frame(1/60)"); pg.screenshot(type='jpeg',quality=93,path=f'{d}/{k:04d}.jpg',clip={'x':x0,'y':0,'width':cw,'height':H})
        LOG[n]=[q for q in pg.evaluate('window.__bun') if q[0]>0 or q is None]; im=cv2.imread(f'{d}/0000.jpg'); print(n,im.shape,round(time.time()-a),'dtk',[(q[0],q[1]) for q in LOG[n] if q[1] not in('padi','langkah')][:40]); pg.context.close()
    json.dump(LOG,open('/tmp/jb/bun.json','w')); b.close()
R=[]
for n,*_ in SH:
    d=f'/tmp/jb/fr/{n}'; F=sorted(os.listdir(d)); I=[]
    for i in np.linspace(0,len(F)-1,8).astype(int): im=cv2.resize(cv2.imread(f'{d}/{F[i]}'),(230,245)); cv2.putText(im,str(i),(4,20),0,.6,(0,255,255),2); I.append(im)
    R.append(np.hstack(I))
cv2.imwrite('/tmp/jb/fr.jpg',np.vstack(R))
