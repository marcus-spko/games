#!/bin/bash
# kemas.sh nama...: jala dipadatkan, gambar disalin ke halaman (besar 2048, kecil 1024 untuk pandangan bersama)
D=$(cd "$(dirname "$0")" && pwd); O=$D/../../../lab/gong-b/img; for n in "$@"; do G=$n; C=${n}_c; case $n in finn|wren*|rowan|kapten|nan|pip|ringer|lyra|bram|jaga|sipir) python3 $D/gigi.py $n; G=${n}_g; C=${n}_cg;; esac
${GLTF:-/tmp/npx/node_modules/.bin/gltf-transform} meshopt /tmp/gg/$G.glb $O/$n.glb --level medium 2>&1 | grep →; cp /tmp/gg/$C.webp $O/${n}_c.webp; cp /tmp/gg/${n}_n.webp /tmp/gg/${n}_k.webp $O/
case $n in finn|wren*|rowan|kapten|nan|pip|lyra|bram|jaga|sipir) python3 -c "import cv2; p='$O/${n}_k.webp'; i=cv2.imread(p); h,w=i.shape[:2]; a=i[int(h*.702):,:int(w*.52),2]; a[:]=(a*.5+125).clip(0,255).astype('uint8'); cv2.imwrite(p,i,[cv2.IMWRITE_WEBP_QUALITY,90])";; esac # celah antar helai rambut tidak sampai hitam
for x in c n k; do python3 -c "import cv2; i=cv2.imread('$O/${n}_$x.webp'); cv2.imwrite('$O/${n}_${x}_s.webp', cv2.resize(i,(i.shape[1]//2,)*2,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])"; done; done
