// Pustaka gerak The Silent Gong. Satu sumber untuk semua tokoh manusia: halaman Buku Tokoh, game, dan pemeriksa membaca berkas ini.
// Tiap angka memutar satu tulang dalam sumbu tokoh: [x, y, z] radian; x kanan layar saat tokoh menghadap kamera, y atas, z depan. "L" adalah sisi x positif.
// Tanda: lengan ke depan/atas = x negatif; siku menekuk = x negatif; lutut menekuk = x positif; paha ke depan = x negatif.
// Tinggi badan dari lantai TIDAK ditulis di sini. badan.js menempelkan titik terendah ke lantai, jadi pose yang sama pas untuk Pip (1,16 m) dan Rowan (1,76 m).
// Berkas ini tanpa three.js supaya bisa diuji langsung dengan node.

export const TULANG_INTI = ['root', 'pinggul', 'perut', 'dada', 'leher', 'kepala', 'mataL', 'mataR', ...['lengan', 'hasta', 'tangan', 'paha', 'betis', 'kaki'].flatMap((k) => [k + 'L', k + 'R'])];
export const TULANG_TAMBAHAN = ['syal1', 'syal2', 'rambut1', 'rambut2', 'tali'];
export const WAJAH = ['biasa', 'senang', 'marah', 'takut', 'heran', 'bicara', 'sakit'];

// ---------- berdiri diam, khas tiap tokoh ----------
const turun = (r = 0.64, h = -0.16) => ({ lenganR: [h * 0.3, 0, r], lenganL: [h * 0.3, 0, -r], hastaR: [h, 0, 0.12], hastaL: [h, 0, -0.12] });
export const DIAM = {
  finn: { ...turun(0.55, -0.22), tanganR: [0.2, 0, 0], dada: [0.02, 0, 0], pahaL: [-0.10, 0, 0.05], betisL: [0.08, 0, 0], pahaR: [0.06, 0, -0.05] },
  wren: { ...turun(), lenganL: [-0.35, 0, -0.40], hastaL: [-0.55, 0, 0], pinggul: [0, 0, 0.03], kepala: [-0.02, 0.10, 0] },
  rowan: { ...turun(0.54, -0.18), lenganR: [0.05, 0, 0.46], dada: [-0.04, 0, 0], pahaL: [-0.10, 0, 0.05], pahaR: [0.06, 0, -0.05] },
  lyra: { ...turun(0.60, -0.20), lenganR: [-0.10, 0, 0.46], hastaR: [-1.25, 0, 0.02], tanganR: [0.35, -0.14, -0.13], pinggul: [0, 0, -0.03], kepala: [-0.03, -0.08, 0] },
  kapten: { ...turun(0.54, -0.16), hastaR: [-1.15, 0, 0.78], dada: [-0.05, 0, 0] },
  nan: { ...turun(0.56, -0.9), hastaL: [-0.95, 0, -0.62], hastaR: [-0.95, 0, 0.62], dada: [0.10, 0, 0], leher: [0.06, 0, 0], kepala: [-0.12, 0, 0] },
  pip: { ...turun(0.60, -0.15), hastaR: [-1.30, 0, 0.50], lenganR: [-0.15, 0, 0.55], pinggul: [0, 0, -0.04] },
};

// ---------- pose bersama ----------
export const POSE = {
  siap: { pinggul: [0.05, 0, 0], perut: [0.10, 0, 0], dada: [0.10, 0.25, 0], kepala: [-0.16, -0.25, 0], lenganR: [-0.30, 0, 0.44], hastaR: [-0.80, 0, 0.12], tanganR: [0.55, 0, 0], lenganL: [-0.70, 0, -0.35], hastaL: [-0.95, 0, 0], pahaL: [-0.55, 0, 0.05], betisL: [0.70, 0, 0], kakiL: [-0.15, 0, 0], pahaR: [0.28, 0, -0.06], betisR: [0.42, 0, 0], kakiR: [-0.55, 0, 0] },
  terjang: { udara: 0.10, pinggul: [0.25, 0, 0], perut: [0.15, 0, 0], dada: [0.1, 0.4, 0], kepala: [-0.35, -0.35, 0], lenganR: [0.8, 0, 0.35], hastaR: [-0.7, 0, 0], lenganL: [-0.9, 0, -0.4], hastaL: [-1.3, 0, 0], pahaL: [-1.15, 0, 0], betisL: [1.1, 0, 0], pahaR: [0.7, 0, 0], betisR: [0.7, 0, 0] },
  ancang: { perut: [-0.12, -0.25, 0], dada: [-0.12, -0.5, 0], kepala: [0.05, 0.6, 0], lenganR: [-2.5, 0, 0.10], hastaR: [-1.0, 0, 0], lenganL: [-1.1, 0, -0.35], hastaL: [-0.7, 0, 0], pahaL: [-0.8, 0, 0], betisL: [0.9, 0, 0], pahaR: [0.35, 0, 0], betisR: [0.4, 0, 0] },
  tebas: { pinggul: [0.15, 0, 0], perut: [0.30, 0.35, 0], dada: [0.25, 0.65, 0], kepala: [-0.35, -0.75, 0], lenganR: [-0.55, 0.3, -0.35], hastaR: [-0.12, 0, 0], tanganR: [0.3, 0, 0], lenganL: [0.5, 0, -0.25], hastaL: [-0.7, 0, 0], pahaL: [-0.95, 0, 0], betisL: [0.85, 0, 0], pahaR: [0.6, 0, 0], betisR: [0.25, 0, 0], kakiR: [-0.4, 0, 0] },
  tahan: { perut: [-0.05, 0, 0], dada: [-0.10, -0.2, 0], kepala: [0.10, 0.15, 0], lenganR: [-1.25, 0, 0.55], hastaR: [-1.15, 0, -0.35], lenganL: [-1.20, 0, -0.55], hastaL: [-1.25, 0, 0.35], pahaL: [-0.65, 0, 0], betisL: [0.95, 0, 0], pahaR: [0.45, 0, 0], betisR: [0.5, 0, 0], kakiR: [-0.5, 0, 0] },
  bidik: { pinggul: [0, -0.35, 0], perut: [0, -0.35, 0], dada: [-0.04, -0.50, 0], leher: [0, 0.45, 0], kepala: [0.02, 0.62, 0], lenganL: [-0.71, -0.29, 0.60], hastaL: [0.25, 0.84, -0.33], tanganL: [-0.21, 0.30, -0.27], lenganR: [0.03, -0.13, -0.93], hastaR: [-2.12, 0.86, 0.46], pahaL: [-0.30, 0, 0.10], betisL: [0.22, 0, 0], pahaR: [0.26, 0, -0.14], betisR: [0.14, 0, 0], kakiR: [-0.30, 0, 0], tarik: 1 },
  lepas: { pinggul: [0, -0.35, 0], perut: [0, -0.35, 0], dada: [-0.08, -0.55, 0], leher: [0, 0.45, 0], kepala: [0.02, 0.66, 0], lenganL: [-0.71, -0.29, 0.60], hastaL: [0.25, 0.84, -0.33], tanganL: [-0.10, 0.22, -0.20], lenganR: [0.13, -0.32, -0.81], hastaR: [-0.42, -0.11, -0.54], pahaL: [-0.30, 0, 0.10], betisL: [0.22, 0, 0], pahaR: [0.26, 0, -0.14], betisR: [0.14, 0, 0], kakiR: [-0.30, 0, 0] },
  rapal: { perut: [-0.04, 0, 0], dada: [-0.10, 0.10, 0], leher: [0.04, 0, 0], kepala: [0.06, -0.05, 0], lenganR: [-1.05, 0, 0.42], hastaR: [-0.75, 0, 0.10], lenganL: [-1.05, 0, -0.25], hastaL: [-1.10, 0, 0.30], tanganL: [-0.45, 0, 0], pahaL: [-0.26, 0, 0.06], betisL: [0.24, 0, 0], pahaR: [0.18, 0, -0.08], betisR: [0.16, 0, 0], kakiR: [-0.24, 0, 0] },
  lontar: { pinggul: [0.10, 0, 0], perut: [0.16, 0.20, 0], dada: [0.16, 0.36, 0], leher: [-0.06, -0.10, 0], kepala: [-0.24, -0.40, 0], lenganR: [-1.30, 0, 0.40], hastaR: [-0.10, 0, 0], tanganR: [0.95, 0, 0], lenganL: [0.35, 0, -0.30], hastaL: [-0.45, 0, 0], pahaL: [-0.62, 0, 0.05], betisL: [0.62, 0, 0], pahaR: [0.42, 0, -0.05], betisR: [0.12, 0, 0], kakiR: [-0.40, 0, 0] },
  sembuh: { perut: [0.10, 0, 0], dada: [0.10, -0.08, 0], leher: [0.10, 0, 0], kepala: [0.12, 0.05, 0], lenganR: [-0.25, 0, 0.58], hastaR: [-1.15, 0, 0.20], lenganL: [-0.95, 0, -0.45], hastaL: [-0.45, 0, 0.10], tanganL: [0.35, 0, 0], pahaL: [-0.20, 0, 0.04], betisL: [0.30, 0, 0], pahaR: [-0.02, 0, -0.04], betisR: [0.22, 0, 0], kakiR: [-0.18, 0, 0] },
  tersentak: { pinggul: [-0.08, 0, 0], perut: [-0.20, 0.18, 0], dada: [-0.24, 0.34, 0.08], leher: [-0.12, 0, 0], kepala: [-0.26, 0.30, 0.16], lenganR: [-0.30, 0, -0.20], hastaR: [-0.75, 0, 0], tanganR: [0.4, 0, 0], lenganL: [-0.45, 0, 0.12], hastaL: [-0.95, 0, 0], pahaL: [-0.40, 0, 0], betisL: [0.55, 0, 0], pahaR: [0.30, 0, 0], betisR: [0.30, 0, 0], kakiR: [-0.35, 0, 0] },
  terhuyung: { perut: [0.05, 0.10, 0], dada: [0.10, 0.20, 0.10], kepala: [0.05, 0, 0.15], lenganR: [-0.15, 0, 0.15], hastaR: [-0.55, 0, 0], tanganR: [0.6, 0, 0], lenganL: [-0.10, 0, 0.05], hastaL: [-1.0, 0, 0], pahaL: [0.35, 0, 0], betisL: [0.35, 0, 0], pahaR: [-0.45, 0, 0], betisR: [0.70, 0, 0] },
  pegangRusuk: { pinggul: [0.05, 0, 0], perut: [0.30, 0, 0], dada: [0.30, 0.10, 0.05], leher: [0.05, 0, 0], kepala: [-0.22, -0.05, 0.08], lenganR: [0.05, 0, 0.40], hastaR: [-0.35, 0, 0.1], tanganR: [0.7, 0, 0], lenganL: [0.22, 0, -0.42], hastaL: [-0.62, 0, -1.62], pahaL: [-0.55, 0, 0.05], betisL: [0.80, 0, 0], kakiL: [-0.20, 0, 0], pahaR: [0.10, 0, -0.06], betisR: [0.70, 0, 0], kakiR: [-0.65, 0, 0] },
  berlutut: { perut: [0.28, 0, 0], dada: [0.28, 0.10, 0], leher: [0.08, 0, 0], kepala: [0.05, 0, 0.08], lenganR: [-0.10, 0, 0.42], hastaR: [-0.25, 0, 0], tanganR: [0.9, 0, 0], lenganL: [-0.95, 0, -0.40], hastaL: [-0.70, 0, -0.35], pahaL: [-1.50, 0, 0], betisL: [1.52, 0, 0], pahaR: [0.10, 0, 0], betisR: [1.55, 0, 0], kakiR: [0.45, 0, 0] },
  bangkit: { perut: [0.30, 0, 0], dada: [0.20, 0, 0], kepala: [-0.20, 0, 0], lenganR: [-0.10, 0, 0.40], hastaR: [-0.5, 0, 0], tanganR: [0.6, 0, 0], lenganL: [-0.60, 0, -0.40], hastaL: [-0.60, 0, 0], pahaL: [-1.0, 0, 0], betisL: [1.25, 0, 0], kakiL: [-0.2, 0, 0], pahaR: [0.35, 0, 0], betisR: [0.75, 0, 0] },
  tumbang: { pinggul: [-1.50, 0, 0], perut: [0.04, 0, 0.05], dada: [0.04, 0, 0], leher: [0.05, 0, 0], kepala: [0.10, 0.45, 0], lenganR: [0.38, 0, 0.10], hastaR: [0.10, 0, 0.35], tanganR: [0.9, 0, 0], lenganL: [0.38, 0, 0.25], hastaL: [0.05, 0, -0.55], pahaL: [-0.35, 0, 0.12], betisL: [0.62, 0, 0], kakiL: [0.25, 0, 0], pahaR: [0.02, 0, -0.10], betisR: [0.06, 0, 0], kakiR: [0.35, 0, 0] },
  menang: { perut: [-0.06, 0, 0], dada: [-0.10, 0.10, 0], kepala: [-0.14, -0.08, 0], lenganR: [-2.75, 0, 0.42], hastaR: [-0.25, 0, 0], lenganL: [0.12, 0, -0.30], hastaL: [-0.80, 0, -0.85], pahaL: [-0.12, 0, 0.08], betisL: [0.10, 0, 0], pahaR: [0.08, 0, -0.08] },
  minum: { perut: [-0.05, 0, 0], dada: [-0.10, 0, 0], leher: [-0.12, 0, 0], kepala: [-0.28, 0, 0], ...turun(0.58, -0.20), lenganL: [-0.37, -0.26, -0.29], hastaL: [-1.76, -0.34, -1.23], tanganL: [-0.14, 0.18, -0.18], pahaL: [-0.06, 0, 0.05], pahaR: [0.04, 0, -0.05] },
  sedekap: { dada: [-0.04, 0, 0], kepala: [0.04, 0, 0], lenganR: [-0.19, 0.11, 0.51], hastaR: [-0.48, 0.77, 1.05], lenganL: [-0.26, -0.15, -0.52], hastaL: [-0.66, -0.82, -1.29], pahaL: [-0.06, 0, 0.08], pahaR: [0.06, 0, -0.08] },
  tunjuk: { dada: [0.02, 0.22, 0], kepala: [-0.02, -0.18, 0], ...turun(0.58, -0.20), lenganL: [-1.42, 0, -0.58], hastaL: [-0.08, 0, 0], pahaL: [-0.14, 0, 0.05], betisL: [0.12, 0, 0], pahaR: [0.10, 0, -0.05] },
  bawaKotak: { dada: [-0.08, 0, 0], kepala: [0.06, 0, 0], lenganR: [-0.32, 0.17, 0.53], hastaR: [-0.35, 0.38, 0.19], lenganL: [-0.32, -0.17, -0.53], hastaL: [-0.35, -0.38, -0.19] },
  lompat: { udara: 0.45, pinggul: [0.12, 0, 0], perut: [0.10, 0, 0], dada: [0.08, 0, 0], kepala: [-0.18, 0, 0], lenganR: [-1.6, 0, -0.30], hastaR: [-0.45, 0, 0], lenganL: [-1.3, 0, 0.35], hastaL: [-0.45, 0, 0], pahaL: [-1.20, 0, 0.05], betisL: [1.35, 0, 0], kakiL: [0.35, 0, 0], pahaR: [-0.25, 0, -0.05], betisR: [1.05, 0, 0], kakiR: [0.45, 0, 0] },
  kalahDuel: { perut: [0.35, 0, 0], dada: [0.30, 0, 0], leher: [0.12, 0, 0], kepala: [0.18, 0, 0], ...turun(0.50, -0.30), lenganR: [-0.45, 0, 0.52], lenganL: [-0.45, 0, -0.52], pahaL: [-0.55, 0, 0.06], betisL: [0.80, 0, 0], pahaR: [-0.20, 0, -0.06], betisR: [0.70, 0, 0], kakiR: [-0.35, 0, 0] },
};
// sikap duel yang harus dibaca pemain: Tebas = lengan terangkat, Tangkis = kedua lengan di depan dada, Tipu = kepala miring
POSE.duelTebas = { ...POSE.siap, lenganR: [-1.95, 0, 0.30], hastaR: [-0.95, 0, 0], dada: [0.14, -0.10, 0], kepala: [-0.05, 0.05, 0] };
POSE.duelTangkis = { ...POSE.siap, lenganR: [-0.54, 0.35, 0.36], hastaR: [-0.88, 0.65, 0.50], lenganL: [-0.54, -0.35, -0.36], hastaL: [-1.09, -0.68, -0.51], tanganR: [0, 0, 0], dada: [-0.08, 0, 0], kepala: [0.06, 0, 0] };
POSE.duelTipu = { ...POSE.siap, lenganR: [-0.10, 0, 0.20], hastaR: [-0.50, 0, 0.10], lenganL: [0.05, 0, -0.20], hastaL: [-0.80, 0, -0.80], dada: [-0.04, 0.10, 0.08], kepala: [-0.04, -0.05, 0.30] };

// Penyesuaian per tokoh karena senjatanya: Wren memegang busur di tangan L, Lyra memegang tongkat tinggi di tangan R.
const TONGKAT_TEGAK = { lenganR: DIAM.lyra.lenganR, hastaR: DIAM.lyra.hastaR, tanganR: DIAM.lyra.tanganR };
const SENJATA_TURUN = { tanganR: [1.20, -0.60, 0.70] }, PEDANG = { // Finn dan Rowan: bilah tegak saat menang, turun saat bercakap
  menang: { lenganR: [-1.55, 0, 0.50], hastaR: [-0.35, 0, 0], tanganR: [1.15, -0.65, 0.22] }, duelTangkis: { tanganR: [0.83, -0.52, 0.06] }, minum: SENJATA_TURUN, tunjuk: SENJATA_TURUN };
export const VARIAN = {
  finn: PEDANG, rowan: PEDANG,
  wren: {
    ancang: { lenganL: [-0.75, 0, -0.40], hastaL: [-0.60, 0, 0] }, menang: { lenganR: DIAM.wren.lenganR, hastaR: DIAM.wren.hastaR, lenganL: [-2.55, 0, -0.40], hastaL: [-0.30, 0, 0] },
    minum: { lenganL: DIAM.wren.lenganL, hastaL: DIAM.wren.hastaL, lenganR: [-0.37, 0.26, 0.29], hastaR: [-1.76, 0.34, 1.23], tanganR: [-0.14, -0.18, 0.18] }, tunjuk: { dada: [0.02, -0.22, 0], kepala: [-0.02, 0.18, 0], lenganL: DIAM.wren.lenganL, hastaL: DIAM.wren.hastaL, lenganR: [-1.42, 0, 0.58], hastaR: [-0.08, 0, 0] },
  },
  lyra: { // tanganR dihitung supaya tongkat tegak atau mengarah ke sasaran; lihat PANDUAN.md
    siap: { lenganR: [-0.62, 0, 0.44], hastaR: [-0.95, 0, -0.05], tanganR: [0.44, -0.23, -0.10] },
    ancang: { lenganR: [-1.05, 0, 0.35], hastaR: [-1.05, 0, 0], tanganR: [1.19, -0.55, -0.22] }, tebas: { lenganR: [-1.05, 0.2, 0.10], hastaR: [-0.20, 0, 0], tanganR: [0.70, -0.73, 0.63] },
    tahan: { lenganR: [-0.85, 0, 0.60], hastaR: [-0.70, 0, 0.20], tanganR: [0.99, 0.33, -1.25] }, menang: { lenganR: [-1.55, 0, 0.50], hastaR: [-0.35, 0, 0], tanganR: [1.15, -0.65, 0.22] },
    rapal: { tanganR: [1.00, -0.53, -0.04] }, lontar: { tanganR: [1.06, -0.72, 0.56] }, sembuh: { tanganR: [0.34, 0, -0.24] }, berlutut: { lenganR: [-0.95, 0, 0.45], hastaR: [-0.75, 0, 0], tanganR: [0.26, -0.14, -0.05] },
    ...Object.fromEntries(['minum', 'tunjuk', 'bangkit', 'pegangRusuk', 'terhuyung'].map((k) => [k, TONGKAT_TEGAK])), sedekap: { ...TONGKAT_TEGAK, lenganL: [-0.35, 0, -0.50], hastaL: [-0.80, -0.55, -0.95] },
  },
};
const dasar = (id) => (id.startsWith('wren') ? 'wren' : id); // wrena, wrenb, wrenc: tokoh yang sama
/** ambil('lyra', 'siap') → pose siap pakai. 'diam' memberi cara berdiri khas tokoh itu. */
export function ambil(id, nama = 'diam') { const t = dasar(id); if (nama === 'diam') { if (!DIAM[t]) throw new Error('Tokoh belum punya cara berdiri: ' + t); return DIAM[t]; } if (!POSE[nama]) throw new Error('Pose tidak dikenal: ' + nama); return VARIAN[t]?.[nama] ? { ...POSE[nama], ...VARIAN[t][nama] } : POSE[nama]; }
export const gabung = (a, b) => { const o = { ...a }; for (const k in b) o[k] = Array.isArray(b[k]) && a[k] ? a[k].map((v, i) => v + b[k][i]) : b[k]; return o; };

// ---------- berjalan dan berlari: f = fase langkah (radian), j = 0 diam, 0,5 jalan, 1 lari ----------
const LANGKAH = { nan: 0.55, lyra: 0.72, pip: 1.05, kapten: 0.85 }; // kain dan umur memendekkan langkah
export function jalan(id, f, j) {
  const t = dasar(id), d = DIAM[t], s = Math.sin(f), c = Math.cos(f), lr = Math.max(0, j * 2 - 1), A = (0.10 + 0.42 * Math.min(1, j * 2) + 0.34 * lr) * (LANGKAH[t] || 1) * Math.min(1, j * 2), ay = A * (0.75 + 0.35 * lr), u = Math.min(1, j * 2), tk = (x) => Math.max(0, x);
  const o = { pinggul: [0.03 * u + 0.12 * lr, -0.10 * s * u, 0], perut: [0.03 * u, 0.08 * s * u, 0], dada: [0.03 * u + 0.06 * lr, 0.13 * s * u, 0], kepala: [-0.05 * u - 0.12 * lr, -0.10 * s * u, 0],
    pahaL: [-A * s - 0.10 * u, 0, 0], pahaR: [A * s - 0.10 * u, 0, 0], betisL: [u * 0.12 + A * (1.15 + 0.75 * lr) * tk(c), 0, 0], betisR: [u * 0.12 + A * (1.15 + 0.75 * lr) * tk(-c), 0, 0], kakiL: [A * (0.35 * -s - 0.30 * tk(c)) + 0.05 * u, 0, 0], kakiR: [A * (0.35 * s - 0.30 * tk(-c)) + 0.05 * u, 0, 0],
    lenganL: [ay * s, 0, 0], lenganR: [-ay * s, 0, 0], hastaL: [-0.18 * u - 1.0 * lr, 0, 0], hastaR: [-0.18 * u - 1.0 * lr, 0, 0], syal1: [0.30 * u + 0.45 * lr, 0, 0.05 * s], syal2: [0.18 * u + 0.25 * lr + 0.08 * c, 0, 0.06 * s], rambut1: [0.10 * u + 0.20 * lr, 0, 0.05 * s], rambut2: [0.06 * u + 0.10 * lr + 0.05 * c, 0, 0.06 * s] };
  if (t === 'lyra') { o.lenganR = [-ay * 0.25 * s, 0, 0]; o.hastaR = [0, 0, 0]; o.rambut1 = [-0.06 * u - 0.08 * lr, 0, 0.05 * s]; o.rambut2 = [-0.05 * u - 0.06 * lr, 0, 0.07 * s]; } // kepangnya di depan dada, jadi berayun menjauhi badan if (t === 'wren') { o.lenganL = [ay * 0.45 * s, 0, 0]; o.hastaL = [-0.10 * u - 0.35 * lr, 0, 0]; }
  if (lr > 0) o.udara = 0.05 * lr * Math.abs(c); return gabung(d, o);
}

// ---------- napas, sikap badan menurut perasaan, reaksi kena serang ----------
export const napas = (id, w, sd = 0) => { const n = Math.sin(w * 1.9 + sd), s = Math.sin(w * 0.9 + sd * 2), k = Math.sin(w * 2.3 + sd), F = dasar(id) === 'finn'; return { perut: [0.012 * n, 0, 0], dada: [0.020 * n, 0.015 * s, 0], kepala: [-0.018 * n, 0.045 * s, 0.01 * k], lenganR: [0.02 * n, 0, 0.01 * n], lenganL: [-0.02 * n, 0, -0.01 * n], syal1: [(F ? 0.35 : 0.06) + 0.07 * k, 0, 0.06 * s], syal2: [(F ? 0.2 : 0.05) + 0.12 * Math.sin(w * 2.3 + sd - 1), 0, 0.06 * s], rambut1: [0.03 * k, 0, 0.035 * s], rambut2: [0.05 * Math.sin(w * 2.3 + sd - 1), 0, 0.05 * Math.sin(w * 1.1 + sd)] }; };
export const SIKAP = { biasa: {}, bicara: {}, senang: { dada: [-0.04, 0, 0], kepala: [-0.07, 0.05, 0.08], lenganL: [-0.12, 0, -0.03] }, marah: { dada: [0.09, 0, 0], kepala: [0.09, 0, 0], leher: [0.05, 0, 0], hastaL: [-0.30, 0, 0], hastaR: [-0.20, 0, 0] }, takut: { dada: [0.12, 0, 0], kepala: [-0.10, 0.12, 0], hastaL: [-0.75, 0, 0], hastaR: [-0.45, 0, 0], pahaL: [-0.12, 0, 0], betisL: [0.2, 0, 0], pahaR: [-0.08, 0, 0], betisR: [0.16, 0, 0] }, heran: { dada: [-0.08, 0, 0], kepala: [-0.10, 0, 0.05] }, sakit: { lenganL: [0.22, 0, 0.18], hastaL: [-0.50, 0, -1.50], perut: [0.18, 0, 0], dada: [0.20, -0.10, 0], leher: [0.05, 0, 0], kepala: [-0.26, 0.10, 0.10], pahaL: [-0.22, 0, 0], betisL: [0.36, 0, 0], pahaR: [-0.12, 0, 0], betisR: [0.28, 0, 0] } };
/** urutan sejak pukulan: [mulai detik, pose, laju, geser mundur meter, wajah, kuat] */
export const REAKSI = {
  ringan: [[0, 'tersentak', 26, 0.24, 'sakit', 1], [0.42, null, 9, 0, 'marah', 0.6]],
  berat: [[0, 'tersentak', 26, 0.26, 'sakit', 1.1], [0.24, 'terhuyung', 16, 0.38, 'sakit', 1.1], [0.46, 'pegangRusuk', 11, 0.48, 'sakit', 1], [1.35, null, 6, 0, 'marah', 0.7]],
  gawat: [[0, 'tersentak', 26, 0.26, 'sakit', 1.1], [0.26, 'berlutut', 11, 0.36, 'sakit', 1.1], [1.55, 'bangkit', 7, 0.30, 'sakit', 0.6], [2.0, null, 7, 0, 'marah', 0.8]],
};
/** langkah reaksi pada detik t; pose null berarti kembali ke pose siap */
export function reaksi(jenis, t) { const L = REAKSI[jenis]; let i = 0; while (i < L.length - 1 && t >= L[i + 1][0]) i++; const [t0, pose, laju, m, wajah, kuat] = L[i], m0 = i ? L[i - 1][3] : 0, q = Math.min(1, Math.max(0, (t - t0) / (pose ? 0.16 : 0.45))); return { pose, laju, mundur: m0 + (m - m0) * q * q * (3 - 2 * q), wajah, kuat }; }

/** Pose game uji 5 → pose di sini, supaya pemindahan ke uji 6 tinggal mengganti nama. */
export const DARI_UJI5 = { siap: 'siap', tahan: 'tahan', ancang: 'ancang', tebas: 'tebas', bidik: 'bidik', lepas: 'lepas', kena: 'tersentak', tumbang: 'tumbang', menang: 'menang', minum: 'minum', sedekap: 'sedekap', tunjuk: 'tunjuk', kotak: 'bawaKotak', lompat: 'lompat' };
/** Nama untuk pemain dan urutan tampil di Buku Tokoh. */
export const JUDUL = { diam: 'Diam', jalan: 'Jalan', lari: 'Lari', siap: 'Siap', terjang: 'Terjang', ancang: 'Ancang', tebas: 'Tebas', tahan: 'Tahan', bidik: 'Bidik', lepas: 'Lepas', rapal: 'Rapal', lontar: 'Lontar', sembuh: 'Sembuh', tersentak: 'Tersentak', terhuyung: 'Terhuyung', pegangRusuk: 'Pegang rusuk', berlutut: 'Berlutut', bangkit: 'Bangkit', tumbang: 'Tumbang', menang: 'Menang', minum: 'Minum', sedekap: 'Sedekap', tunjuk: 'Tunjuk', bawaKotak: 'Bawa kotak', lompat: 'Lompat', kalahDuel: 'Kalah duel', duelTebas: 'Duel: Tebas', duelTangkis: 'Duel: Tangkis', duelTipu: 'Duel: Tipu' };
/** Gerak yang hanya untuk job tertentu; tokoh lain tidak menampilkannya. */
export const KHUSUS = { bidik: ['wren'], lepas: ['wren'], rapal: ['lyra'], lontar: ['lyra'], sembuh: ['lyra'] };
export const daftarGerak = (id) => Object.keys(JUDUL).filter((k) => !KHUSUS[k] || KHUSUS[k].includes(dasar(id)));
