// Port Saffron: daerah yang bisa diinjak, rintangan, dan pencarian jalan. Bentuk kotanya dibuat di tools/blender/gong/kota_penuh.py dengan ukuran yang sama.
// ---------- daerah yang bisa diinjak [x0, x1, z0, z1] ----------
const KOTA_L = [
  [-35, -26, -3, 3], [-26, -20, -0.9, 0.9], [-20, -6, -3.2, 3.2], [-6, 0, -0.9, 0.9],
  [0, 12, -3.4, 3.4], [4, 5.8, 3.4, 9.4], [12, 18, -0.9, 0.9], [18, 33, -3.4, 3.4],
];
const KOTA_H = [[-18.2, -2.5, 1.5], [-14.6, -2.7, 1.4], [-10.4, -2.6, 1.4], [-18.4, 2.7, 0.9], [2.2, -2.7, 1.5], [9.6, -2.6, 1.3], [11.0, 2.6, 0.9], [20.0, -2.7, 1.2], [31.6, -2.6, 1.0], [31.8, 2.7, 0.9], [-32.6, -2.2, 1.7]]; /// x, z, jari-jari
// kantor pelabuhan (tools/blender/gong/kantor.py): gudang arsip x 0-17, kamar Harrow x 17-31
const KANTOR_L = [[0.2, 16.7, -2.6, 3.1], [16.7, 17.4, -0.7, 0.7], [17.4, 30.8, -2.6, 3.1]], KANTOR_H = [[4.0, 1.25, 0.75], [4.9, 1.1, 0.95], [5.7, 1.2, 0.65], [9.15, 1.0, 0.95], [8.6, 1.1, 0.6], [9.5, 1.5, 0.7], [13.2, 0.95, 0.95], [14.15, 1.1, 0.8], [23.4, -1.4, 0.85], [24.2, -1.5, 0.85], [24.9, -1.4, 0.85], [19.6, 1.9, 0.75], [29.4, 1.7, 0.85]];
export let LANTAI = KOTA_L, HALANG = KOTA_H; const PINTU = [17.0, 0, 0.95];
const SEL = 0.5, X0 = -36, Z0 = -4, NX = 140, NZ = 28;
const diLantai = (x, z) => LANTAI.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d);
export const bolehInjak = (x, z, t = 0.24) => diLantai(x - t, z) && diLantai(x + t, z) && diLantai(x, z - t) && diLantai(x, z + t) && !HALANG.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
const PETA = new Uint8Array(NX * NZ); const isiPeta = () => { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) PETA[j * NX + i] = +bolehInjak(X0 + (i + 0.5) * SEL, Z0 + (j + 0.5) * SEL); }; isiPeta();
const sel = (x, z) => [Math.floor((x - X0) / SEL), Math.floor((z - Z0) / SEL)], pusat = (i, j) => [X0 + (i + 0.5) * SEL, Z0 + (j + 0.5) * SEL], isi = (i, j) => i >= 0 && j >= 0 && i < NX && j < NZ && PETA[j * NX + i];
export function selDekat(x, z) { const [a, b] = sel(x, z); if (isi(a, b)) return [a, b]; let t = null, d = 1e9; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (isi(i, j)) { const [p, q] = pusat(i, j), e = Math.hypot(p - x, q - z); if (e < d) { d = e; t = [i, j]; } } return t; }
const lurus = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2); for (let k = 0; k <= n; k++) { const [i, j] = sel(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); if (!isi(i, j)) return false; } return true; };
export function jalur(x, z, tx, tz) { // jalan terpendek di atas dermaga, lalu tikungannya diluruskan
  const [si, sj] = selDekat(x, z), [ei, ej] = selDekat(tx, tz), S = sj * NX + si, E = ej * NX + ei, g = new Float32Array(NX * NZ).fill(1e9), dari = new Int32Array(NX * NZ).fill(-1), buka = [S], F = new Float32Array(NX * NZ); g[S] = 0;
  while (buka.length) { let m = 0; for (let k = 1; k < buka.length; k++) if (F[buka[k]] < F[buka[m]]) m = k; const n = buka.splice(m, 1)[0]; if (n === E) break; const i = n % NX, j = (n / NX) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { if (!isi(i + a, j + b) || (a && b && (!isi(i + a, j) || !isi(i, j + b)))) continue; const q = (j + b) * NX + i + a, c = g[n] + (a && b ? 1.414 : 1); if (c < g[q] - 1e-4) { const baru = g[q] === 1e9; g[q] = c; dari[q] = n; F[q] = c + Math.hypot(i + a - ei, j + b - ej); if (baru || !buka.includes(q)) buka.push(q); } } }
  if (S !== E && dari[E] < 0) return []; const P = []; for (let n = E; n !== S && n >= 0; n = dari[n]) P.push(pusat(n % NX, (n / NX) | 0)); P.reverse(); const [ci, cj] = sel(tx, tz); if (ci === ei && cj === ej && P.length) P[P.length - 1] = [tx, tz];
  const R = []; let kini = [x, z], k = 0; while (k < P.length) { let f = P.length - 1; while (f > k && !lurus(kini, P[f])) f--; R.push(P[f]); kini = P[f]; k = f + 1; } return R;
}

// berpindah tempat; di kantor pintu kamar Harrow terkunci sampai dibuka
export function aturTempat(n, terkunci = false) { LANTAI = n === 'kantor' ? KANTOR_L : KOTA_L; HALANG = n === 'kantor' ? (terkunci ? [...KANTOR_H, PINTU] : KANTOR_H) : KOTA_H; isiPeta(); }
