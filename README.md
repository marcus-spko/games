# MW Games

Kumpulan game browser untuk dimainkan bersama, tatap muka, di HP masing-masing.
Alamat: https://marcus-spko.github.io/games/

Diperbarui 1 Jan 2027.

| Game | Folder | Status |
|---|---|---|
| Jamu Run (1 pemain, tanpa internet) | `lab/kejar-tuyul/` | Di beranda: 10 level, Biasa/Sulit. Bab 1 "Beras Desa" di `lab/kejar-tuyul/`; Bab 2 "Jejak Buto" satu halaman per level: `lab/jamu-sawah/` (6), `lab/jamu-bambu/` (7), `lab/jamu-mata-air/` (8), `lab/jamu-buto/` (9), `lab/jamu-raja/` (10). Film pembuka (17 detik) dan penutup (13,5 detik, sesudah Level 10 menang) |
| Jamu Run Bab 3 (uji terbang naga) | `lab/jamu-naga/` | Halaman uji, belum ditautkan. Aturan `engine.js`, gambar `tools/blender/kejar/naga.py` + `kemas_naga.py` |
| Jamu Run Level 11 "Naga Lapar" (uji) | `lab/jamu-ladang/` | Halaman uji, belum ditautkan. Dibuat `tools/jamu-ladang.py`; gambar `naga.py darat` + `kemas_ladang.py --darat` |
| Jamu Run Level 12 "Keris Cakil" (uji) | `lab/jamu-cakil/` | Halaman uji, belum ditautkan. `app.js` dan `index.html` dibuat `tools/jamu-cakil.py` dari `lab/jamu-naga/`; gambar `cakil.py` + `kemas_cakil.py` |
| Jamu Run Level 13 "Malam Badai" (uji) | `lab/jamu-badai/` | Halaman uji, belum ditautkan. `app.js` dan `index.html` dibuat `tools/jamu-badai.py` dari `lab/jamu-cakil/`; gambar `kalong.py` + `kemas_badai.py` |
| The Silent Gong (RPG, 1 pemain) | `lab/silent-gong/` | Uji 17, belum di beranda. Buku tokoh: `lab/gong/`. Halaman uji sorot lentera: `lab/gong-sorot/`. Pratinjau bab 4 (ujian job): `lab/silent-gong/?pratinjau=4` |
| Juragan Klinik 3D (1–4 pemain) | `lab/juragan-3d/` | Versi utama di beranda. Versi lama untuk 5–6 pemain dan statistik grup: `juragan-klinik/` |
| Benteng Samurai (lawan bot tanpa internet, atau 1 lawan 1 online; 3D) | `benteng-samurai/` | Prototipe v0.3.1. Berikutnya: mode 4 pemain dan peningkatan gambar |
| Warung Makan Oma (1 pemain, tanpa internet) | `warung-oma/` | Prototipe v0.3 |
| The Undercover Samurai (3–8 pemain) | `undercover/` | Prototipe v0.2.0 |
| Ninja Penyusup, dulu Pasien Nol (4–8 pemain, ala Werewolf) | `pasien-nol/` | Prototipe v0.4.0 |
| Kartu Kilat (1–8 pemain, bot, Mode Tim) | `kartu-kilat/` | Prototipe v0.1.0 |
| Tembak Kapal (1–4 pemain, bot, jurus per kapal, Tim 2v2) | `tembak-kapal/` | Prototipe v0.2.0 |
| Catur Berempat (1–4 pemain: Bebas, Tim 2v2, klasik) | `catur-berempat/` | Prototipe v0.1.0 |
| Gubrak! / Kaboing! (1 pemain lawan bot, atau 1 lawan 1 online) | `gubrak/` | Di beranda, v0.3. Aturan `engine.js` (sama persis di dua HP), sambungan `daring.js` (ruang Firebase, kode `ap`, tanpa perubahan aturan database), gambar `tools/blender/adu/`. Alamat lama `lab/adu-pulau/` hanya mengalihkan |
| Ronda Malam | `lab/ronda-malam/`, `lab/ronda-malam-3d/` | Disimpan, belum dilanjutkan |
| Imun Wars | `lab/td-3d/`, `lab/td-3d-v2/` | Disimpan, belum dilanjutkan |

Aturan kerja untuk Claude ada di `CLAUDE.md`.

## Isi folder

| Berkas | Fungsi |
|---|---|
| `index.html` | Beranda kumpulan game |
| `undercover/` | The Undercover Samurai: `engine.js` (aturan), `words.js` (bank kata), `app.js` (tampilan + sambungan) |
| `kartu-kilat/` | Kartu Kilat: `engine.js` (aturan + bot), `app.js` (online + solo) |
| `tembak-kapal/` | Tembak Kapal: `engine.js` (aturan, jurus per kapal: Radar/Bom/Torpedo/Geser/Umpan, ranjau, bot), `app.js` (online + solo) |
| `juragan-klinik/` | Juragan Klinik (EN: Clinic Tycoon): `engine.js` (papan 28 petak ala monopoli, utang bank, kartu berpilihan, 1/2 dadu, tawaran lahan, bot), `app.js` (online 2–6 pemain, dua bahasa) |
| `warung-oma/` | Warung Makan Oma (EN: Oma's Eatery) — v0.3, 1 pemain tanpa internet, gaya v0.1 (ikon emoji, ketuk langsung, dapur manual): `engine.js` (sifat tamu, aturan urutan, ojol, kejadian harian, hari Oma izin, pengenalan bertahap, Normal/Hard dengan target dikalibrasi bot, kode cadangan `WMO3.`), `audio.js` (Web Audio), `img/` (potret & layar judul AI dari dr. Marcus), `app.js` |
| `lab/diorama-3d/` | Uji coba 3D low-poly (Three.js r171 disalin ke `vendor/`, lisensi MIT), tidak ditautkan dari beranda |
| `lab/td-3d/` | Uji beban 3D tower defence tema Imun Wars (InstancedMesh, 40–160 musuh, 30 menara, fps rata-rata & terendah), memakai Three.js dari `lab/diorama-3d/vendor/` (termasuk GLTFLoader r171) |
| `lab/td-3d-v2/` | Imun Wars gaya kartun: karakter besar berwajah, garis tepi hitam (inverted hull), bayangan toon 3 tingkat, karakter condong ke kamera, papan petak catur; uji kejelasan + fps |
| `benteng-samurai/` | Benteng Samurai: `engine.js` (dua papan, beras, 6 kartu, kirim pasukan, Hujan Panah, pagoda menembak, menang-kalah + babak penentuan, bot Mudah/Sulit; Sulit mengingat jalur yang sering diserbu dan dapat bonus beras saat pagodanya roboh), `app.js` (dua papan 3D layar terbelah: papan lawan di atas membesar saat memilih jalur kiriman; mutu gambar Hemat/Tinggi/Maks; teks ID/EN lewat `js/i18n.js`), `models/*.glb` (sumber: `tools/blender/benteng-samurai.blend`), `sync.js` (PvP: langkah tetap, perintah berjadwal ±0,5 dtk, sidik jari & salin keadaan), `pvp.js` (room, lobby, sambungan Firebase, putus sambung 60 dtk, peringkat grup `groups/{kode}/bs`) |
| `tools/blender/` | Skrip pembuat model di Blender: `mwg_build.py` (pustaka), `run.py` (pemuat), `units/*.py` (satu berkas per tokoh). Dijalankan lewat Blender MCP di laptop dr. Marcus |
| `catur-berempat/` | Catur Berempat: `engine.js` (aturan papan silang + klasik, jam, bot), `app.js` (online + solo, dua bahasa) |
| `js/i18n.js` | Pilihan bahasa ID/EN per HP (`mwg_lang`) |
| `js/tr.js`, `js/tr-common.js`, `*/en.js` | Penerjemah tampilan ID → EN untuk 4 game lama (kamus bersama + kamus per game); teks yang tidak boleh diterjemahkan diberi `data-notr` |
| `undercover/words-en.js` | Bank kata Inggris Undercover (208 pasangan, terpisah dari bank Indonesia; bahasa kata dipilih host) |
| `pasien-nol/` | Ninja Penyusup (alamat lama dipertahankan): `engine.js` (aturan bunuh, kabar pasar, Fitnah), `story.js` (narasi ID/EN), `app.js` (tampilan + sambungan) |
| `js/db.js` | Sambungan Firebase (proyek `mw-games-d6e16`) + database tiruan untuk uji (`?mock=1`) |
| `js/firebase-*.js` | Firebase JS SDK 13.5.0 (Apache-2.0), disalin dari paket npm resmi |
| `js/qrcode.mjs` | qrcode-generator 2.0.4 (MIT, Kazuhiko Arase) |
| `database.rules.json` | Aturan keamanan Realtime Database (ditempel ke konsol Firebase → Realtime Database → Rules) |
| `sw.js`, `manifest.webmanifest` | Bisa dipasang di layar utama HP; hanya berlaku di folder `/games/` |
| `tests/` | Uji otomatis aturan game: `node --test tests/*.test.mjs`. GitHub menjalankannya di setiap push (`.github/workflows/tes.yml`) |

## Catatan

- Bank kata Undercover: 347 pasangan Indonesia + 208 pasangan Inggris; sengaja tidak diperiksa dr. Marcus agar tetap bisa ikut main.
- Semua game punya tombol ID/EN. Uji Inggris: jalankan skrip uji dengan `LANG_EN=1`; teks yang terlewat dilaporkan dari `window.__mwgMiss`.
- Room setiap game ditandai `meta.game` (`uc` / `pn` / `kk` / `tk` / `cb` / `jk` / `ap`); kode room satu game ditolak di game lain.
- Semua data penyimpanan lokal memakai awalan `mwg_` agar tidak bertabrakan dengan SakuSKO/Guardians (satu alamat `marcus-spko.github.io`).
- Mode uji tanpa internet: tambahkan `?mock=1` di alamat (data hanya tersimpan di browser itu).
