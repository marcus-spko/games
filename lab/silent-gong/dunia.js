// Port Saffron: daerah yang bisa diinjak, rintangan, dan pencarian jalan. Bentuk kotanya dibuat di tools/blender/gong/kota_penuh.py dengan ukuran yang sama.
// ---------- daerah yang bisa diinjak [x0, x1, z0, z1] ----------
const KOTA_L = [
  [-35, -26, -3, 3], [-26, -20, -0.9, 0.9], [-20, -6, -3.2, 3.2], [-6, 0, -0.9, 0.9],
  [0, 12, -3.4, 3.4], [4, 5.8, 3.4, 9.4], [12, 18, -0.9, 0.9], [18, 33, -3.4, 3.4],
];
const KOTA_H = [[-18.2, -2.5, 1.5], [-14.6, -2.7, 1.4], [-10.4, -2.6, 1.4], [-18.4, 2.7, 0.9], [2.2, -2.7, 1.5], [9.6, -2.6, 1.3], [11.0, 2.6, 0.9], [20.0, -2.7, 1.2], [31.6, -2.6, 1.0], [31.8, 2.7, 0.9], [-32.6, -2.2, 1.7]]; /// x, z, jari-jari
// kantor pelabuhan (tools/blender/gong/kantor.py): gudang arsip x 0-17, kamar Harrow x 17-31
const KANTOR_L = [[0.2, 16.7, -2.6, 3.1], [16.7, 17.4, -0.7, 0.7], [17.4, 30.8, -2.6, 3.1]], KANTOR_H = [[4.0, 1.25, 0.75], [4.9, 1.1, 0.95], [5.7, 1.2, 0.65], [9.15, 1.0, 0.95], [8.6, 1.1, 0.6], [9.5, 1.5, 0.7], [13.2, 0.95, 0.95], [14.15, 1.1, 0.8], [23.4, -1.4, 0.85], [24.2, -1.5, 0.85], [24.9, -1.4, 0.85], [19.6, 1.9, 0.75], [29.4, 1.7, 0.85]];
// balai kota (tools/blender/gong/balai.py). Halaman: alun-alun rendah, tangga, teras 1,2 m. Ruang sidang: lantai 0, panggung hakim. Atap: balok kuda-kuda setinggi 3,5 m di atas ruang sidang yang sama
const HAL_L = [[-0.9, 6.2, -2.4, 3.3], [6.0, 8.4, -1.6, 1.8], [8.3, 16.8, -2.4, 3.3]], HAL_H = [[3.4, -1.55, 1.15], [16.2, 2.55, 1.0], [6.08, -1.86, 0.45], [6.08, 2.06, 0.45], [9.2, 2.75, 0.65], [10.1, 2.9, 0.5], [13.9, 2.85, 0.5], [14.8, 2.85, 0.5], [15.6, -2.4, 0.7], [16.7, -2.4, 0.7], [16.4, -1.4, 0.5], [15.6, -1.45, 0.4]];
const SID_L = [[17.3, 29.8, -0.8, 3.1], [29.7, 33.7, 1.0, 3.1]], SID_H = [[17.7, 2.6, 0.6], [29.3, 2.7, 0.55]];
// sel bawah tanah (tools/blender/gong/sel.py): pos jaga, tiga sel, ruang barang bukti. GERBANG menutup ruang bukti, PINTU_SEL menutup sel Rowan
const SEL_L = [[-0.2, 12.25, -0.85, 3.1], [1.6, 5.0, -1.8, -0.7], [8.2, 9.8, -3.2, -1.25], [8.55, 9.45, -1.6, -0.6], [10.25, 11.5, -3.2, -1.25], [10.55, 11.45, -1.6, -0.6], [12.0, 12.9, -0.05, 1.25], [12.65, 17.9, -2.4, 3.1]], SEL_H = [[3.55, -1.35, 0.55], [0.35, 2.65, 0.6], [1.35, 2.9, 0.45], [11.5, -0.5, 0.15], [14.7, -0.75, 0.6], [15.35, -0.75, 0.6], [16.0, -0.75, 0.6], [13.2, 2.55, 0.65], [14.05, 2.75, 0.5], [17.5, 2.6, 0.6], [17.55, 1.55, 0.5], [16.6, 2.85, 0.35], [15.2, 2.95, 0.45], [17.75, 0.15, 0.55]], GERBANG = [12.4, 0.57, 0.7], PINTU_SEL = [9.0, -1.05, 0.5];
export const ATAP_L = [[18.4, 25.1, -2.6, -1.9], [27.4, 33.6, -2.6, -1.9], [21.4, 31.1, -0.1, 0.6], [18.4, 22.1, 1.4, 2.1], [24.4, 33.6, 1.4, 2.1], [18.4, 19.1, -2.6, 2.1], [21.4, 22.1, -0.1, 2.1], [24.4, 25.1, -2.6, 0.6], [27.4, 28.1, -2.6, 0.6], [30.4, 31.1, -0.1, 2.1], [32.9, 33.6, -2.6, 2.1]], TA = 3.5, RAPUH = [[21.75, 1.0], [30.75, 1.0]]; // RAPUH = papan yang berderit; jalan ketukan memilih memutar
const PETA_T = { kota: [KOTA_L, KOTA_H], kantor: [KANTOR_L, KANTOR_H], halaman: [HAL_L, HAL_H], sidang: [SID_L, SID_H], atap: [ATAP_L, []], sel: [SEL_L, SEL_H] }; let DN = 'kota'; export const tempatKini = () => DN;
// tinggi lantai di suatu titik; tapak() = tinggi anak tangga yang diinjak telapak
export const tinggi = (x, z) => (DN === 'halaman' ? 1.2 * Math.max(0, Math.min(1, (x - 6.05) / 2.1)) : DN === 'atap' ? TA : DN === 'sidang' ? (x > 30.15 ? 0.5 : x > 29.72 ? 0.25 : 0) : 0);
export const tapak = (x, z) => (DN === 'halaman' && x > 6.2 && x < 8.2 ? 0.2 * Math.ceil((x - 6.2) / 0.3334) : tinggi(x, z));
export let LANTAI = KOTA_L, HALANG = KOTA_H; const PINTU = [17.0, 0, 0.95];
const SEL = 0.5, X0 = -36, Z0 = -4, NX = 140, NZ = 28;
const diLantai = (x, z) => LANTAI.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
export const bolehInjak = (x, z, t = 0.24) => diLantai(x - t, z) && diLantai(x + t, z) && diLantai(x, z - t) && diLantai(x, z + t) && !HALANG.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
const PETA = new Uint8Array(NX * NZ); const isiPeta = () => { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) PETA[j * NX + i] = +bolehInjak(X0 + (i + 0.5) * SEL, Z0 + (j + 0.5) * SEL); }; isiPeta();
const sel = (x, z) => [Math.floor((x - X0) / SEL), Math.floor((z - Z0) / SEL)], pusat = (i, j) => [X0 + (i + 0.5) * SEL, Z0 + (j + 0.5) * SEL], isi = (i, j) => i >= 0 && j >= 0 && i < NX && j < NZ && PETA[j * NX + i];
export function selDekat(x, z) { const [a, b] = sel(x, z); if (isi(a, b)) return [a, b]; let t = null, d = 1e9; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (isi(i, j)) { const [p, q] = pusat(i, j), e = Math.hypot(p - x, q - z); if (e < d) { d = e; t = [i, j]; } } return t; }
const lurus = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2); for (let k = 0; k <= n; k++) { const [i, j] = sel(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); if (!isi(i, j)) return false; if (DN === 'atap' && RAPUH.some(([u, v]) => Math.hypot(u - a[0] - (b[0] - a[0]) * k / n, v - a[1] - (b[1] - a[1]) * k / n) < 0.42)) return false; } return true; };
export function jalur(x, z, tx, tz) { // jalan terpendek di atas dermaga, lalu tikungannya diluruskan
  const [si, sj] = selDekat(x, z), [ei, ej] = selDekat(tx, tz), S = sj * NX + si, E = ej * NX + ei, g = new Float32Array(NX * NZ).fill(1e9), dari = new Int32Array(NX * NZ).fill(-1), buka = [S], F = new Float32Array(NX * NZ); g[S] = 0;
  while (buka.length) { let m = 0; for (let k = 1; k < buka.length; k++) if (F[buka[k]] < F[buka[m]]) m = k; const n = buka.splice(m, 1)[0]; if (n === E) break; const i = n % NX, j = (n / NX) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { if (!isi(i + a, j + b) || (a && b && (!isi(i + a, j) || !isi(i, j + b)))) continue; const q = (j + b) * NX + i + a, c = g[n] + (a && b ? 1.414 : 1) + (DN === 'atap' && RAPUH.some(([u, v]) => Math.hypot(u - pusat(i + a, 0)[0], v - pusat(0, j + b)[1]) < 0.5) ? 14 : 0); if (c < g[q] - 1e-4) { const baru = g[q] === 1e9; g[q] = c; dari[q] = n; F[q] = c + Math.hypot(i + a - ei, j + b - ej); if (baru || !buka.includes(q)) buka.push(q); } } }
  if (S !== E && dari[E] < 0) return []; const P = []; for (let n = E; n !== S && n >= 0; n = dari[n]) P.push(pusat(n % NX, (n / NX) | 0)); P.reverse(); const [ci, cj] = sel(tx, tz); if (ci === ei && cj === ej && P.length) P[P.length - 1] = [tx, tz];
  const R = []; let kini = [x, z], k = 0; while (k < P.length) { let f = P.length - 1; while (f > k && !lurus(kini, P[f])) f--; R.push(P[f]); kini = P[f]; k = f + 1; } return R;
}

// berpindah tempat; di kantor pintu kamar Harrow terkunci sampai dibuka
export function aturTempat(n, terkunci = false) { DN = n; [LANTAI, HALANG] = PETA_T[n]; if (n === 'kantor' && terkunci) HALANG = [...HALANG, PINTU]; if (n === 'sel') HALANG = [...HALANG, ...(terkunci & 1 ? [GERBANG] : []), ...(terkunci & 2 ? [PINTU_SEL] : [])]; /* 1 = gerbang ruang bukti, 2 = pintu sel Rowan */ isiPeta(); }
