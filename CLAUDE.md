# MW Games — panduan untuk Claude

Kumpulan game browser milik dr. Marcus. Alamat: https://marcus-spko.github.io/games/ (GitHub Pages dari `main`, tanpa proses build).
Pemilik bukan programmer: jelaskan dengan bahasa sehari-hari, dalam Bahasa Indonesia. Daftar game dan isi folder ada di `README.md`.

## Sebelum mulai
1. `git pull` dulu. **Beberapa chat bekerja di repo ini bersamaan** (Jamu Run dan The Silent Gong punya chat sendiri).
2. Sentuh hanya folder game yang sedang dikerjakan. Berkas bersama di bawah boleh diubah, tetapi sekecil mungkin.
3. Baca keputusan yang sudah disimpan (memori Project "Aplikasi + Games", lalu bagian Keputusan di sini) sebelum mengusulkan ulang.

Berkas bersama: `index.html` (beranda), `sw.js`, `css/app.css`, `js/`, `database.rules.json`, `lab/diorama-3d/vendor/` (Three.js, dipakai hampir semua game 3D), `lab/juragan-3d/bahasa.js` dan `font/` (dipakai The Silent Gong dan Jamu Run).

## Sebelum push
1. `node --test tests/*.test.mjs` harus lulus semua (±2 menit). Mengubah aturan game berarti memperbarui tesnya.
2. Naikkan nomor versi `?v=` di game yang berubah. Bila berkas di daftar `CORE` pada `sw.js` berubah, naikkan juga `CACHE`.
3. Jamu Run: jalankan `node tools/berkas-jamu.mjs` setelah berkas atau nomor versinya berubah.
4. Tokoh The Silent Gong: `python3 tools/periksa-tokoh.py <nama> --foto <folder>` harus lulus, lalu lihat fotonya.
5. Buka halamannya di peramban, coba main, dan lihat tangkapan layar. Lulus tes belum berarti enak dimainkan.
6. Push ditolak? `git pull --rebase`, jalankan tes lagi, baru push. Jangan pernah `--force` ke `main`.
7. Game baru atau status berubah: perbarui tabel di `README.md`.

GitHub menjalankan tes yang sama di setiap push. Tanda merah tidak menahan situs, jadi segera perbaiki.

## Berkas buatan alat (jangan disunting langsung)
- `lab/jamu-buto/app.js` ← `tools/jamu-buto.py`
- `lab/jamu-sawah/app.js` ← `tools/jamu-sawah.py`
- `lab/jamu-bambu/app.js` ← `tools/jamu-bambu.py`
- `lab/jamu-mata-air/app.js` dan `tampil.js` ← `tools/jamu-mata-air.py`
- `lab/jamu-raja/app.js` ← `tools/jamu-raja.py`
- `lab/jamu-ladang/app.js` ← `tools/jamu-ladang.py` (Level 11, masih halaman uji)
- `lab/jamu-cakil/app.js` dan `index.html` ← `tools/jamu-cakil.py` (Level 12, masih halaman uji; jalankan juga bila `lab/jamu-naga/` berubah)
- `lab/jamu-badai/app.js` dan `index.html` ← `tools/jamu-badai.py` (Level 13, masih halaman uji; jalankan sesudah `tools/jamu-cakil.py`)
- Kelima level Bab 2 sekaligus: `python3 tools/jamu-bab2.py` (bagian bersama dan nomor versi `V` di `tools/jamu_bab2.py`). Jalankan juga setiap kali `lab/kejar-tuyul/app.js` atau `index.html` berubah.
- Model dan gambar Blender ← `tools/blender/`. Sumber model Benteng Samurai: `tools/blender/benteng-samurai.blend`.

## Standar setiap game
- Bahasa Indonesia dan Inggris (`js/i18n.js`). The Silent Gong memakai nama tokoh berbahasa Inggris.
- Muat di HP biasa dan di Samsung Fold, layar luar maupun dalam, tanpa ada yang terpotong.
- Suara tokoh tiruan mesin tidak dipakai (terdengar seperti robot dan mengganggu). Musik pendek berbeda untuk momen berbeda.
- Simpanan lokal memakai awalan `mwg_`; Jamu Run menyimpan gambarnya sendiri di laci `jr-`.
- Aset harus bebas dipakai; catat asal dan lisensinya di `LISENSI.md` game itu.
- Biaya tambahan dihindari. Tawarkan dulu sebelum memakai layanan berbayar.

## Keputusan yang masih berlaku
- Target masa libur (27 Des 2026): **Jamu Run Bab 2** dan **The Silent Gong**, keduanya jalan bersamaan.
- Jamu Run: Bab 3 (naga, Level 11–15) dibuat (30 Des 2026, mengganti keputusan "cukup 2 bab"); ceritanya disetujui. Uji terbang di `lab/jamu-naga/`; naganya Cory (Naga Gunung, `naga.py` huruf C), kendali geser jari, jurus hujan meteor api (31 Des 2026). "Tamat" di film penutup Bab 2 diganti "Bersambung…" saat Level 11 tayang. Cerita Level 12–15 disetujui 31 Des 2026: Banaspati menculik anak Cory (Cory Jr.); 12 Buto Cakil + Naga Wayang, 13 Raja Kelelawar + Naga Awan, 14 Reco Pentung + Naga Batu, 15 Banaspati. Yang dilawan penunggang dan Kalung Baranya, bukan naganya; naga yang bebas menjadi teman. Gatotkaca tidak dipakai. Tidak ada film antarlevel, hanya film pembuka dan film penutup. Film penutup dibuat dengan `tools/blender/kejar/sinema_akhir*.py` (hitung di laptop, sekitar 9 jam). Skrip video ajakan di `tools/jamu-video/`.
- Jamu Run ada di `lab/kejar-tuyul/` dan Juragan Klinik 3D di `lab/juragan-3d/`. Jangan dipindah: tautan, mode offline, dan simpanan pemain bergantung pada alamat itu.
- The Silent Gong: gaya B (gelap realistis), wajah tokoh dipertahankan, tiap bab minimal 15 menit. Aturan gambar di `lab/gong/PANDUAN.md`. Transisi: kabut hanya saat waktu cerita melompat, lentera hanya saat ketahuan penjaga (`tirai.js`). Job 2 Finn: Shade rembulan atau Trickster botol warna.
- Gubrak! (Inggris: Kaboing!; nama dipilih 1 Jan 2027, nama kerja dulu Adu Pulau): duel lempar bergiliran ala Gunbound di `gubrak/`, di beranda sejak 1 Jan 2027; `lab/adu-pulau/` hanya pengalih, jangan dihapus, punya chat sendiri. 6 tokoh (Gulu, Moko, Tando, Nimbo, Lavo, Bubu), 3 peta, maks. 3 babak. Tema gerobak kampung ditolak. Jurang Kristal dan Kawah Bara tidak boleh bisa ditembak lurus (ada tesnya).
- Disimpan untuk nanti, jangan dihapus: Imun Wars (`lab/td-3d*`) dan Ronda Malam (`lab/ronda-malam*`).
- Uji cahaya Benteng Samurai bisa dibuat ulang dengan `python3 tools/build_visual_lab.py`; halaman uji lamanya ada di riwayat git (commit `29142f8`).

## Keamanan
- Repo ini publik. Jangan menyimpan kata sandi, kunci rahasia, data pasien, data keuangan, atau nama anak.
- `database.rules.json` tidak terpasang otomatis. Bila berubah, minta dr. Marcus menempelkannya di konsol Firebase → Realtime Database → Rules.
