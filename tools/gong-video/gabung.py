import cv2,numpy as np,subprocess,os,sys
KT=[('leap',0),('gong',4),('fog',8),('finn',12),('game',15),('four',27),('boss',33),('title',37),('habis',45)] # potongan dihitung dalam ketukan lagu (0,625 detik)
A={n:round(k*.625*30) for n,k in KT}; F=[(n,A[KT[i+1][0]]-A[n]) for i,(n,_) in enumerate(KT[:-1])]; N=A.pop('habis'); TX={}
for f in os.listdir('.'):
    if f.startswith('tx_'):
        im=cv2.imread(f,-1); al=im[...,3]; ys=np.where(al.max(1)>0)[0]; xs=np.where(al.max(0)>0)[0]; TX[f[3:-4]]=(im[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1],xs[0],ys[0])
def teks(K,n,u,sisa=9,y=None,naik=22):
    if u<=0: return
    im,x,y0=TX[n]; y0=y if y is not None else y0; e=1-(1-min(1,u/.35))**3; al=min(1,u/.25)*min(1,max(0,sisa/.18)); y0=int(y0+naik*(1-e)); h,w=im.shape[:2]; Y0,Y1=max(0,y0),min(1920,y0+h)
    if Y1<=Y0: return
    q=im[Y0-y0:Y1-y0]; m=(q[...,3:].astype(np.uint16)*int(al*256)>>8); K[Y0:Y1,x:x+w]=((K[Y0:Y1,x:x+w].astype(np.uint16)*(255-m)+q[...,:3].astype(np.uint16)*m)//255).astype(np.uint8)
JM={d:len(os.listdir('fr/'+d)) for d in os.listdir('fr')}; B=lambda n,i:cv2.imread(f'fr/{n}/{min(JM[n]-1,i):04d}.jpg')
r=np.random.default_rng(3); NZ=sum(cv2.resize(r.random((k,k*2),np.float32),(1600,900),interpolation=cv2.INTER_CUBIC)/2**j for j,k in enumerate((4,8,16,32))); NZ=(NZ-NZ.min())/(NZ.max()-NZ.min())
def kabut(K,u,t): # kabut naik dari bawah, dihitung kecil lalu dibesarkan
    x=int(t*26)%500; n=(NZ[:480,x:x+270]*.6+NZ[200:680,(700-x):(970-x)]*.5); y=np.linspace(0,1,480,dtype=np.float32)[:,None]; m=np.clip((n-.35)*1.7,0,1)*np.clip((y-(1.02-1.0*u))*2.2,0,1)*.95; m=cv2.resize(m,(1080,1920),interpolation=cv2.INTER_LINEAR)[...,None]; return (K*(1-m)+np.float32([214,206,186])*m).astype(np.uint8)
V=np.clip(1.12-.55*((np.linspace(-1,1,270)[None]**2)*.5+(np.linspace(-1,1,480)[:,None]**2)*.55),0,1).astype(np.float32); V=cv2.resize(V,(1080,1920))[...,None]
es=lambda x:1-(1-min(1,max(0,x)))**3
def bingkai(f):
    for n,k in F:
        if f<A[n]+k: break
    i=f-A[n]; t=i/30; s=(k-i)/30
    if n in('leap','gong','fog','finn','boss'):
        K=B(n,i+(6 if n=='gong' else 0)) # palu menyentuh gong tepat di ketukan pertama
        if n=='fog': K=kabut(K,min(1,.15+i/70),t)
        K=(K*V).astype(np.uint8)
        if n=='gong': teks(K,'gong',t-.25,s)
        if n=='fog': teks(K,'silent',t-.45,s)
        if n=='finn': teks(K,'tower',t-.40,s)
        if n=='boss':
            g=min(1,t/.35)*min(1,max(0,(s-.1)/.45)); K=(K*g).astype(np.uint8)
        if f<3: pass
        return K
    if n=='game':
        K=np.full((1920,1080,3),(26,18,12),np.uint8); t2,t3=2.5,5.0; e2,e3=es((t-t2)/.32),es((t-t3)/.32); H=608
        y1=656-316*e2-316*e3; y2=1930-958*e2-316*e3; y3=1930-642*e3; Y=[('sneak',y1,0,0),('fight',y2,t2,1),('trial',y3,t3,2)]
        if e3<1: bk=cv2.GaussianBlur(cv2.resize(B('sneak',i),(270,152),interpolation=cv2.INTER_AREA)[:,92:178],(0,0),7); K=cv2.convertScaleAbs(cv2.resize(bk,(1080,1920),interpolation=cv2.INTER_CUBIC),alpha=.55)
        for q,y,t0,j in Y:
            if t<t0: continue
            im=B(q,min(len(os.listdir('fr/'+q))-1,int(round((t-t0)*30)))); y=int(y); a0=max(0,y); a1=min(1920,y+H)
            if a0>=a1: continue
            K[a0:a1]=cv2.resize(im,(1080,H))[a0-y:a1-y] if im.shape[:2]!=(H,1080) else im[a0-y:a1-y]
        for q,y,t0,j in Y: teks(K,'k%d'%(j+1),t-t0-.05,9,y=int(y)+H-TX['k%d'%(j+1)][0].shape[0]-20,naik=10)
        return K
    if n=='four':
        K=np.full((1920,1080,3),(26,18,12),np.uint8)
        for j,q in enumerate(('finn','wren','rowan','lyra')):
            t0=j*.3125
            if t<t0: continue
            im=B('w_'+q,i); x,y=(j%2)*544,(j//2)*964; g=min(1,(t-t0)/.14); K[y:y+956,x:x+536]=(im[:956,2:538]*g).astype(np.uint8)
        teks(K,'f1',t-.95,s); teks(K,'f2',t-1.45,s); teks(K,'f3',t-1.9,s); return K
    im=B('gong',75+int(i*.8)); K=(im*V*(.40 if i>8 else 1-.6*i/8)).astype(np.uint8)
    if i<5: K=cv2.addWeighted(K,1,np.full_like(K,255),.20*(1-i/5),0)
    teks(K,'t1',t-.15); teks(K,'t2',t-.75); teks(K,'t3',t-1.2); return K
if __name__=='__main__':
    if len(sys.argv)>1:
        I=[cv2.resize(bingkai(int(q)),(270,480),interpolation=cv2.INTER_AREA) for q in sys.argv[1].split(',')]
        while len(I)%8: I.append(np.zeros_like(I[0]))
        cv2.imwrite('cv.jpg',np.vstack([np.hstack(I[i:i+8]) for i in range(0,len(I),8)])); sys.exit()
    pr=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-c:v','libx264','-preset','medium','-crf','23','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-movflags','+faststart','gambar_tmp.mp4'],stdin=subprocess.PIPE)
    for f in range(N): pr.stdin.write(cv2.cvtColor(bingkai(f),cv2.COLOR_BGR2RGB).tobytes())
    pr.stdin.close(); assert pr.wait()==0; os.rename('gambar_tmp.mp4','gambar.mp4'); print(N)
