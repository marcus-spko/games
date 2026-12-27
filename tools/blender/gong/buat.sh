#!/bin/bash
# buat.sh nama...: membuat model HP dari awal sampai siap dipakai, dengan setelan yang sama untuk semua tokoh.
# HEMAT = bagian segitiga kain yang disimpan. Tanpa ini model ±40% lebih berat. Wren memakai rambut B dan disimpan sebagai wrenb.
D=$(cd "$(dirname "$0")" && pwd); cd $D; export OUT=/tmp/gg HEMAT=${HEMAT:-.55}
for n in "$@"; do t=$n; [ $n = wren ] && { export RAMBUT=B; t=wrenb; }; python3 manusia.py $n panggang > $OUT/$n.log 2>&1 || { echo "GAGAL $n"; tail -3 $OUT/$n.log; exit 1; }
[ $n = wren ] && { for f in $OUT/wren.glb $OUT/wren_[cnk].webp $OUT/wren_mentah.npy; do cp $f ${f/gg\/wren/gg/wrenb}; done; unset RAMBUT; }; bash kemas.sh $t | grep →; echo "jadi $t $(date +%T)"; done; echo SELESAI
