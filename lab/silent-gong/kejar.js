// Kejar-kejaran di atap kota (Finn bab 1 dan 2). Finn berlari sendiri; satu tombol: ketuk = lompat, tahan = lompat lebih jauh. Murni hitungan tanpa gambar, supaya bisa diperiksa komputer.
export const LAJU = 6.0, G0 = 17, VY = 5.6, TAHAN = 0.24, KENDUR = 0.10, SIAP = 0.15; // laju lari; gravitasi; kuat lompat; lama tahan yang masih menambah jauh; toleransi sesudah lewat tepi; ketukan terlalu dini yang masih dihitung
export const PANJANG = { ata: 8, atb: 10, atc: 7, atd: 12 }, CEROBONG = [5.17, 6.03, 0.52], LUBANG = [5.0, 7.3]; // atb punya cerobong rendah, atd punya atap ambrol di tengah
// babak = [[rumah, celah sebelum rumah itu, beda tinggi], ...]; panah = [indeks rumah, jarak dari ujung kiri rumah]
export const BABAK = {
  a1: { L: [['ata', 0, 0], ['atc', 1.7, 0], ['ata', 1.9, 0], ['atb', 2.0, 0], ['ata', 2.1, 0.2], ['atd', 2.0, 0], ['atc', 2.2, -0.2], ['ata', 2.2, 0]], panah: [] },
  a2: { L: [['ata', 0, 0], ['atb', 2.2, 0], ['atc', 3.7, -0.2], ['ata', 2.0, 0.2], ['atd', 2.3, 0], ['ata', 3.9, -0.2], ['atb', 2.2, 0], ['atc', 2.4, 0], ['ata', 3.8, -0.2]], panah: [[3, 3.9], [5, 3.9], [6, 5.6], [7, 3.5]] },
  a3: { L: [['atc', 0, 0], ['atd', 2.4, 0], ['ata', 4.0, -0.3], ['atb', 2.2, 0.3], ['ata', 3.9, 0], ['atd', 2.3, 0.2], ['atb', 4.0, -0.3], ['ata', 2.5, 0.2], ['atc', 4.1, -0.3]], panah: [[0, 3.6], [2, 3.9], [4, 3.9], [5, 6.1], [7, 3.9]] },
  // bab 2: Finn yang mengejar. panah = pot yang dilempar kurirnya ke belakang
  c1: { L: [['ata', 0, 0], ['atc', 2.0, 0], ['ata', 2.2, 0.2], ['atb', 2.3, -0.2], ['ata', 3.6, 0], ['atc', 2.2, 0.2], ['ata', 2.4, -0.2]], panah: [[2, 3.9], [4, 3.9]] },
  c2: { L: [['atc', 0, 0], ['ata', 2.2, 0], ['atd', 2.3, 0.2], ['ata', 3.8, -0.2], ['atb', 2.3, 0.2], ['ata', 3.9, -0.3], ['atc', 2.4, 0.2], ['ata', 3.9, -0.2]], panah: [[1, 3.9], [3, 3.9], [5, 3.9]] },
  c3: { L: [['ata', 0, 0], ['atb', 2.4, 0], ['atc', 4.0, -0.2], ['ata', 2.3, 0.3], ['atd', 3.9, -0.3], ['ata', 2.4, 0.2], ['atb', 3.7, -0.2], ['atd', 2.2, 0.2], ['ata', 3.8, -0.3]], panah: [[0, 4.2], [3, 3.9], [8, 3.9]] },
  b1: { L: [['atc', 0, 0], ['ata', 2.1, 0], ['atb', 3.7, -0.2], ['atd', 2.2, 0.2], ['ata', 2.3, 0], ['atb', 3.8, -0.2], ['ata', 2.4, 0.2], ['atc', 3.9, -0.2]], panah: [] },
  b2: { L: [['ata', 0, 0], ['atd', 2.4, 0], ['atb', 4.0, -0.3], ['ata', 2.4, 0.3], ['atc', 4.0, -0.2], ['atd', 2.2, 0.2], ['ata', 4.1, -0.3], ['atb', 2.4, 0], ['ata', 4.0, 0], ['atc', 2.4, 0.2]], panah: [] },
};
// beberapa babak disambung menjadi satu deretan atap; pos = awal tiap babak
export function susun(nama) { const rumah = [], pijak = [], halang = [], panah = [], pos = []; let x = 0, y = 0; for (const nm of [nama].flat()) { const b = BABAK[nm], i0 = rumah.length; if (i0) x += 2.0; pos.push(x); for (const [n, c, dy] of b.L) { x += c; y += dy; rumah.push([n, x, y]); if (n === 'atd') pijak.push([x, x + LUBANG[0], y], [x + LUBANG[1], x + PANJANG[n], y]); else pijak.push([x, x + PANJANG[n], y]); if (n === 'atb') halang.push([x + CEROBONG[0], x + CEROBONG[1], y + CEROBONG[2]]); x += PANJANG[n]; } for (const [i, d] of b.panah) panah.push(rumah[i0 + i][1] + d); } return { rumah, pijak, halang, panah, pos, ujung: x }; }
export const lantai = (P, x) => { for (const p of P.pijak) if (x >= p[0] && x <= p[1]) return p; return null; };
// tinggi terdekat, untuk telapak dan kamera
export const tinggiDi = (P, x) => { const p = lantai(P, x); if (p) return p[2]; let t = P.pijak[0], d = 1e9; for (const q of P.pijak) { const e = x < q[0] ? q[0] - x : x - q[1]; if (e < d) { d = e; t = q; } } return t[2]; };
export const baru = (nm, sulit = false, bab = 0, bantu = 0) => { const P = nm.pijak ? nm : susun(nm), x = P.pos[bab] + 1.2, akhir = (P.pos[bab + 1] ?? P.ujung + 2) - 2; return { P, x, akhir, y: tinggiDi(P, x), vy: 0, napak: true, tahan: 0, pegang: false, minta: 0, lepas: 0, jarak: (sulit ? 2 : 3) + Math.min(2, bantu), sulit, kebal: 0, lambat: 0, gantung: 0, panah: P.panah.filter((q) => q > x && q < akhir).map((q) => ({ x: q, t: null, usai: 0 })), t: 0, tepat: 0, kejadian: [], selesai: '' }; };
export const tekan = (s) => { s.pegang = true; s.minta = SIAP; }, lepas = (s) => { s.pegang = false; };
const kena = (s, k) => { s.jarak--; s.kebal = 1.1; s.kejadian.push(k); if (s.jarak <= 0) s.selesai = 'tertangkap'; };
export const PERINGATAN = 1.15; // detik antara tanda dan panahnya lewat
// satu langkah waktu; hasilnya dicatat di s.kejadian: lompat, tepat, mendarat, tersandung, gantung, panah, kenaPanah
export function langkah(s, dt) {
  s.kejadian.length = 0; if (s.selesai) return s; s.t += dt; s.kebal = Math.max(0, s.kebal - dt); s.minta = Math.max(0, s.minta - dt);
  if (s.gantung > 0) { s.gantung -= dt; if (s.gantung <= 0) { s.gantung = 0; s.napak = true; s.vy = 0; s.kejadian.push('naik'); } return s; } // bergelantung di tepi, lalu memanjat
  s.lambat = Math.max(0, s.lambat - dt); const v = LAJU * (s.sulit ? 1.08 : 1) * (s.lambat > 0 ? 0.62 : 1), x0 = s.x; s.x += v * dt;
  const p = lantai(s.P, s.x); s.lepas = s.napak && p ? 0 : s.lepas + dt;
  if (s.minta > 0 && (s.napak || (s.lepas < KENDUR && s.vy <= 0 && !s.udara))) { const e = lantai(s.P, x0); s.vy = VY; s.napak = false; s.udara = true; s.tahan = 0; s.minta = 0; s.kejadian.push('lompat'); if (e && celahDi(s.P, e) && e[1] - s.x < 0.95) { s.tepat++; s.kejadian.push('tepat'); } }
  if (!s.napak) { const ringan = s.vy > 0 && s.pegang && s.tahan < TAHAN; if (ringan) s.tahan += dt; s.vy -= G0 * (ringan ? 0.18 : 1) * dt; const y0 = s.y; s.y += s.vy * dt; if (p && s.vy <= 0 && y0 >= p[2] - 0.12 && s.y <= p[2]) { s.y = p[2]; s.vy = 0; s.napak = true; s.udara = false; s.kejadian.push('mendarat'); } else { const d = s.P.pijak.find((q) => q[0] > x0 - 0.35 && q[0] <= s.x + 0.45); if (d && s.vy < 0 && s.y < d[2] - 0.30) { s.x = d[0] + 0.15; s.y = d[2]; s.gantung = 0.85; s.udara = false; s.minta = 0; if (!s.kebal) kena(s, 'gantung'); else s.kejadian.push('gantung'); } else if (s.y < tinggiDi(s.P, s.x) - 1.2) { const d2 = s.P.pijak.find((q) => q[0] > s.x - 0.5); if (d2) { s.x = d2[0] + 0.15; s.y = d2[2]; s.gantung = 0.85; s.udara = false; kena(s, 'gantung'); } } } }
  else if (p) s.y = p[2]; else if (s.lepas >= KENDUR) { s.napak = false; s.udara = true; s.vy = -0.5; }
  if (!s.kebal && !s.selesai) for (const h of s.P.halang) if (s.x > h[0] - 0.16 && s.x < h[1] + 0.05 && s.y < h[2] - 0.06) { s.lambat = 0.55; kena(s, 'tersandung'); break; }
  for (const a of s.panah) { if (a.usai) continue; if (a.t === null) { if (a.x - s.x <= v * PERINGATAN) { a.t = PERINGATAN; s.kejadian.push('panah'); } continue; } a.t -= dt; if (a.t <= 0) { a.usai = 1; if (s.kebal || Math.abs(s.x - a.x) > 1.6 || s.y - tinggiDi(s.P, a.x) > 0.34) s.kejadian.push('meleset'); else { s.lambat = 0.45; kena(s, 'kenaPanah'); } } }
  if (s.x >= s.akhir - 1.6 && (s.napak || s.x >= s.akhir - 0.6) && !s.gantung && !s.selesai) s.selesai = 'lolos'; return s;
}
const celahDi = (P, e) => P.pijak.some((q) => q[0] > e[1] && q[0] - e[1] < 5);
// pemain contoh untuk uji komputer: melompat di dekat tepi, menahan bila celahnya lebar
export function teliti(s) { if (s.gantung > 0) return; if (!s.napak) { const d = s.tujuan; if (d && s.x > d) lepas(s); if (!s.jauh && s.tahan > 0.02) lepas(s); return; } lepas(s); const p = lantai(s.P, s.x); if (!p) return; const h = s.P.halang.find((q) => q[0] > s.x && q[0] - s.x < 1.15), a = s.panah.find((q) => !q.usai && q.t !== null && q.t < 0.30), n = s.P.pijak.find((q) => q[0] > p[1]), g = n ? n[0] - p[1] : 0; if (n && p[1] - s.x < 0.42) { s.jauh = g + (n[2] - p[2]) * 1.5 > 2.7; tekan(s); } else if (h || (a && p[1] - s.x > 0.42)) { s.jauh = false; tekan(s); } }
