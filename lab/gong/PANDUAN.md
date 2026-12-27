# Panduan tokoh The Silent Gong, gaya B (gelap realistis)

Halaman lihat: `lab/gong/` · data: `tokoh.json` · gerak: `gerak.js` · badan dan wajah: `badan.js` · pemeriksa: `tools/periksa-tokoh.py`

## Aturan gambar
1. **Badan dan wajah** dari data MakeHuman (CC0) lewat `tools/blender/gong/manusia.py`. Proporsi nyata, bukan kartun. Tinggi dalam meter, sesuai `tokoh.json`.
2. **Siluet dulu.** Tokoh harus dikenali dari bayangan hitamnya. Satu ciri besar per tokoh (syal, busur, jubah, tongkat, topi). Ciri yang sudah dipakai tidak diulang.
3. **Wajah tidak boleh kembar.** Tiap tokoh punya bentuk muka, mata, hidung, alis, dan satu tanda kulit sendiri, tertulis di `wajah` pada `tokoh.json` dan diatur di `CFG` (`bentuk`, `ganda`, `alisb`, `rona`, `tanda`). Jangan mencampur rata-rata Asia dan Eropa begitu saja: itu yang dulu membuat semua mirip. Bandingkan selalu berjajar dengan tokoh lain sebelum dipanggang.
4. **Warna:** satu warna utama per tokoh, kain agak kusam, satu aksen terang. Warna utama yang sudah terpakai: hijau tua (Finn, Wren), merah tua dan baja (Rowan), biru laut (Kapten), merah bata (Nan), kuning tua (Pip), nila (Lyra).
5. **Bahan:** kain berserat dan sedikit kotor, kulit tergores di tepi, logam tidak mengilap penuh. Tidak ada warna polos.
6. **Nusantara lewat benda:** motif batik rekaan, selendang, stagen, lontar, gong, akar bakau. Tidak memakai motif larangan, lambang kerajaan, tokoh sejarah, atau benda suci yang nyata.
7. **Tanpa darah.**

## Rangka dan gerak
- 20 tulang inti dengan nama yang sama untuk semua. Tulang tambahan hanya `syal1–2`, `rambut1–2`, `tali`.
- Pose ditulis sekali di `POSE`. Tokoh hanya punya penyesuaian di `VARIAN` bila senjatanya mengharuskan (belati Finn, pedang Rowan, busur Wren, tongkat Lyra).
- Tinggi badan dari lantai tidak ditulis; `badan.js` menapakkan titik terendah. Pose di udara memakai `udara` (meter).
- Kena serang: ringan, berat, gawat (`REAKSI`). Wajah takut hanya untuk adegan cerita.
- `DARI_UJI5` berisi padanan nama pose game lama.

## Membuat tokoh baru
1. Tambah entri di `tokoh.json`.
2. Buat `tools/blender/gong/tokoh/<nama>.py`: `DATA`, `rambut_()`, `busana_()`. Contoh: `tokoh/lyra.py`. `manusia.py` tidak perlu diubah.
3. `python3 manusia.py <nama> lihat` → periksa gambar → minta persetujuan dr. Marcus.
4. `bash buat.sh <nama>`: memanggang dan mengemas dengan setelan hemat yang sama untuk semua tokoh. Tambahkan nama di dua daftar pada `kemas.sh`. Jangan memanggang langsung lewat `manusia.py ... panggang`; hasilnya ±40% lebih berat.
5. Tambah cara berdiri di `DIAM`. Bila senjatanya panjang, tambah `VARIAN`.
6. `python3 tools/periksa-tokoh.py <nama> --foto /tmp/periksa` harus LULUS, lalu lihat fotonya. Pemeriksa tidak bisa menilai indah atau tidak, dan tidak melihat senjata yang menembus badan.

Data MakeHuman: `git clone --depth 1 https://github.com/makehumancommunity/makehuman /tmp/mh`

## Yang belum bisa
- Senjata menyatu dengan jala tokoh, jadi belum bisa disembunyikan saat adegan cerita.
- Jari tidak bergerak sendiri; genggaman tetap.
- Baju tidak bisa diganti di HP. Baju job 2 berarti model baru.
