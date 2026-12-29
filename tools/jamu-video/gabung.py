import cv2,numpy as np,subprocess,os,sys
from susunan import *
cap=cv2.VideoCapture('/home/claude/games/lab/kejar-tuyul/img/cerita/pembuka.mp4'); FL=[]
while True:
    o,f=cap.read()
    if not o: break
    FL.append(f)
TX={}
for f in os.listdir('/tmp/jb'):
    if f.startswith('tx_'):
        im=cv2.imread('/tmp/jb/'+f,-1); a=im[...,3]; ys=np.where(a.max(1)>0)[0]; xs=np.where(a.max(0)>0)[0]; y0,y1,x0,x1=ys[0],ys[-1]+1,xs[0],xs[-1]+1; TX[f[3:-4]]=(im[y0:y1,x0:x1],(x0+x1)/2,(y0+y1)/2)
def teks(K,n,u,keluar=9,geser=0):
    if u<0: return
    im,cx,cy=TX[n]; k=min(1,u/.22); sc=1+(.55*(1-k)**3 if u<.22 else 0)+(.035*np.sin(min(1,(u-.22)/.2)*np.pi)*-1 if .22<=u<.42 else 0); al=min(1,u/.08)*min(1,max(0,keluar/.12)); h,w=im.shape[:2]
    W,H=int(w*sc),int(h*sc); q=cv2.resize(im,(W,H),interpolation=cv2.INTER_LINEAR); x,y=int(cx-W/2),int(cy-H/2+geser); X0,Y0=max(0,x),max(0,y); X1,Y1=min(1080,x+W),min(1920,y+H); q=q[Y0-y:Y1-y,X0-x:X1-x]; a=(q[...,3:]/255.*al); K[Y0:Y1,X0:X1]=(K[Y0:Y1,X0:X1]*(1-a)+q[...,:3]*a).astype(np.uint8)
def latar(f,gelap=.42):
    k=cv2.resize(f,(135,240),interpolation=cv2.INTER_AREA); k=cv2.GaussianBlur(k,(0,0),9); k=cv2.resize(k,(1080,1920),interpolation=cv2.INTER_CUBIC); return cv2.convertScaleAbs(k,alpha=gelap)
def baca(n,x): return cv2.imread(f'/tmp/jb/fr/{n}/{min(len(NF[n])-1,int(round(x))):04d}.jpg')[-1149:]
NF={n:os.listdir(f'/tmp/jb/fr/{n}') for n in os.listdir('/tmp/jb/fr')}
def film(x,cx,zz=1.5):
    f=FL[min(len(FL)-1,int(round(x*24)))]; w=int(1080/zz); a=int(np.clip(cx*1600-w/2,0,1600-w)); return cv2.resize(f[:,a:a+w],(1080,int(728*zz)),interpolation=cv2.INTER_CUBIC)
CY=990
def bingkai(t):
    for n,a,z,p in S:
        if t<z-1e-6: break
    u=t-a; x=sumber(p,u); sisa=z-t
    if n=='film1': g=film(x,.55+.13*u/(z-a))
    elif n=='film2': g=film(x,.46-.03*u/(z-a))
    elif n=='tutup': f=FL[min(len(FL)-1,int(round(x*24)))]; g=cv2.resize(f,(1080,491),interpolation=cv2.INTER_AREA)
    else: g=baca(n,x)
    if n=='tutup':
        K=latar(FL[300],.55); y=990; K[y:y+491]=g; cv2.rectangle(K,(0,y-6),(1080,y-1),(58,176,255),-1); cv2.rectangle(K,(0,y+491),(1080,y+496),(58,176,255),-1)
        teks(K,'logo',u); teks(K,'e1',u-.45); teks(K,'e2',u-.95); teks(K,'e3',u-1.6,geser=0 if u<2.2 else -7*abs(np.sin((u-2.2)*4.2)))
    else:
        z0=1+.055*max(0,1-u/.2)**2
        if n=='raja' and .72<u<PUKUL: z0=1+.10*((u-.72)/1.6)**1.5
        if n=='raja' and PUKUL<=u<PUKUL+.25: z0=1.10-.10*((u-PUKUL)/.25)
        if n=='raja' and 0<=t-RAM<.25: z0=1+.06*(1-(t-RAM)/.25)
        h,w=g.shape[:2]
        if z0>1.002: cxx,cyy=(w*.5,h*.62); M=np.float32([[z0,0,cxx*(1-z0)],[0,z0,cyy*(1-z0)]]); g=cv2.warpAffine(g,M,(w,h),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        K=latar(g); gy=0
        if n=='raja' and (0<=t-HIT<.22 or 0<=t-RAM<.28): gy=int(9*np.sin(t*95))
        y=CY-h//2+gy; K[y:y+h]=g; cv2.rectangle(K,(0,y-5),(1080,y-1),(20,30,60),-1); cv2.rectangle(K,(0,y+h),(1080,y+h+4),(20,30,60),-1)
        if n=='lari': teks(K,'lari',u+.5,sisa); teks(K,'lari_b',u-.7,sisa)
        elif n=='film1': teks(K,'curi',u-.05)
        elif n=='film2': teks(K,'curi',9,sisa); teks(K,'terima',u-.45,sisa)
        elif n in('sulur','kerbau','tabrak'): teks(K,n,u-.02,sisa if n=='tabrak' else 9); teks(K,'jempol',(t-S[3][1])-.35)
        elif n=='buto': teks(K,'buto',u-.02,sisa); teks(K,'jempol',9,1.6-u)
        elif n=='raja':
            if u<PUKUL-.15: teks(K,'raja',u-.05,PUKUL-.15-u)
            elif t>=HIT: teks(K,'pecah',t-HIT,B*1.0-(t-HIT)+.1)
    kil=max([1-(t-c)/.10 for c in [S[i][1] for i in range(1,len(S))]+[HIT,RAM] if 0<=t-c<.10] or [0])
    if kil>0: K=cv2.addWeighted(K,1-.45*kil,np.full_like(K,255),.45*kil,0)
    return K
if __name__=='__main__':
    if len(sys.argv)>1:
        I=[]; 
        for q in sys.argv[1].split(','): im=cv2.resize(bingkai(float(q)),(300,533),interpolation=cv2.INTER_AREA); cv2.putText(im,q,(4,528),0,.6,(0,255,255),2); I.append(im)
        while len(I)%7: I.append(np.zeros_like(I[0]))
        cv2.imwrite('/tmp/jb/cv.jpg',np.vstack([np.hstack(I[i:i+7]) for i in range(0,len(I),7)])); sys.exit()
    N=int(round((AKHIR+.6)*30)); pr=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r','30','-i','-','-i','/tmp/jb/ajakan.wav','-c:v','libx264','-preset','slow','-crf','21','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart','/tmp/jb/jamu-run-ajakan.mp4'],stdin=subprocess.PIPE)
    for i in range(N): pr.stdin.write(bingkai(min(i/30,AKHIR-.001)).tobytes())
    pr.stdin.close(); pr.wait(); print(N,'gambar',os.path.getsize('/tmp/jb/jamu-run-ajakan.mp4')/1e6,'MB')
