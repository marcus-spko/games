import os, sys
from PIL import Image, ImageEnhance as X
ID=sys.argv[1].split(',') if len(sys.argv)>1 else ['gulu','nimbo','moko','tando','lavo','bubu']
# Jalankan di folder kerja yang berisi r/ (hasil semua.py dan benda.py); hasil masuk ke lab/adu-pulau/img
R='r/';O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../lab/adu-pulau/img/')
def cerah(a,j,k): 
    al=a.getchannel('A'); b=X.Contrast(X.Color(a.convert('RGB')).enhance(j)).enhance(k); b.putalpha(al); return b
for id in ID:
    im=Image.new('RGBA',(6*320,5*320))
    for i in range(29): a=cerah(Image.open(f'{R}{id}_{i:02d}.png').convert('RGBA'),1.28,1.06).resize((320,320),Image.LANCZOS); im.paste(a,((i%6)*320,(i//6)*320))
    im.save(f'{O}{id}.webp',quality=86,method=6)
for id in ID:
    a=cerah(Image.open(f'{R}{id}_ult.png').convert('RGBA'),1.35,1.08); al=a.getchannel('A').copy(); px=al.load()
    for x in range(60):
        for y in range(560): px[x,y]=int(px[x,y]*min(1,x/55)); px[619-x,y]=int(px[619-x,y]*min(1,x/55))
    a.putalpha(al); a.save(f'{O}{id}_ult.webp',quality=86,method=6)
for n in('jamur1','jamur2','kristal1','kristal2','pulau1','pulau2','p_gulu','p_nimbo','p_moko','p_tando','p_lavo','p_bubu','kristal3','bara1','bara2','pakis1','pakis2','pantul','k_belah','k_kuat'):
    p=f'{R}{n}.png'
    if not os.path.exists(p): continue
    im=cerah(Image.open(p).convert('RGBA'),1.35 if n[:2]=='p_' else 1.75 if n in('pantul','k_belah','k_kuat','kristal3') else 1.6,1.12); im.save(f'{O}{n}.webp',quality=86,method=6)
    if n[:5]=='pulau':
        for kd,w in(('k',(.55,.62,1.15)),('b',(1.05,.50,.42))): r,g,b,al=im.split(); Image.merge('RGBA',[c.point(lambda v,q=q:min(255,int(v*q))) for c,q in zip((r,g,b),w)]+[al]).save(f'{O}{n}{kd}.webp',quality=86,method=6)
