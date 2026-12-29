// Menyusup: penjaga berkeliling, cahaya lentera, dan kecurigaan. Murni hitungan tanpa gambar, supaya bisa diperiksa komputer apakah selalu ada jalan lolos.
export const JANGKAU = 4.4, SUDUT = 0.64, LAJU_FINN = 2.5; // jangkauan lentera (m), setengah sudutnya (radian), laju mengendap (m/dtk)
// tumpukan yang menghalangi cahaya [x, z, jari-jari]
const TUTUP_ARSIP = [[4.0, 1.25, 0.62], [4.9, 1.1, 0.78], [5.7, 1.2, 0.52], [9.15, 1.0, 0.80], [8.6, 1.1, 0.48], [9.5, 1.5, 0.56], [13.2, 0.95, 0.80], [14.15, 1.1, 0.64]];
// dermaga besar pada malam hari (bab 2): tumpukan peti yang ditaruh game, dan kait tempat kunci pintu belakang tergantung
export const PETI_D = [[21.4, 0.7, 0.80], [24.2, -1.3, 0.85], [26.4, 1.75, 0.80], [28.7, -0.35, 0.85]], KUNCI_D = [31.3, 0.9];
// sel bawah tanah (bab 3): dinding antara lorong dan ruang bukti, meja, dan peti. Gerbangnya terbuka di z 0,57
const TUTUP_SEL = [[12.3, -1.1, 0.62], [12.3, -2.1, 0.6], [12.3, 1.95, 0.62], [12.3, 2.95, 0.6], [14.7, -0.75, 0.55], [15.35, -0.75, 0.55], [16.0, -0.75, 0.55], [13.3, 2.6, 0.7], [3.55, -1.35, 0.5]]; export const RAK_P = [15.4, -2.05], TANGGA = [4.3, 0.15], PINTU_R = [9.0, 0.15];
export let TUTUP = TUTUP_ARSIP, RUANG = [0.2, 16.8, -2.9, 3.2]; export const aturRuang = (n) => { if (n === 'dermaga') { TUTUP = PETI_D; RUANG = [18.1, 33.4, -3.6, 3.6]; } else if (n === 'sel') { TUTUP = TUTUP_SEL; RUANG = [-0.3, 18.0, -2.5, 3.2]; } else { TUTUP = TUTUP_ARSIP; RUANG = [0.2, 16.8, -2.9, 3.2]; } };
// keliling: titik-titik, dan berapa lama berhenti di tiap titik
const KELILING = {
  a: { L: [[2.5, -1.2, 0.9], [7.0, -1.2, 0.3], [7.0, 2.45, 0.9], [2.5, 2.45, 0.3]], mulai: 0 },
  b: { L: [[11.3, 2.45, 0.9], [11.3, -1.2, 0.3], [15.6, -1.2, 0.9], [15.6, 2.45, 0.3]], mulai: 3 },
  da: { L: [[20.1, -1.5, 0.9], [25.4, 0.6, 0.3], [24.6, 2.6, 0.9], [20.1, 2.3, 0.3]], mulai: 1 }, db: { L: [[27.0, 0.6, 0.9], [27.0, -2.5, 0.3], [30.2, -2.3, 1.0], [30.2, 2.3, 0.4]], mulai: 2 }, dc: { L: [[22.8, -2.6, 0.9], [26.6, -2.6, 0.2], [26.6, 0.15, 0.9], [22.8, 0.15, 0.2]], mulai: 0 }, // dermaga: dc hanya ada bila penjaga muda tidak membantu
  sa: { L: [[2.3, 1.3, 0.7], [7.2, 2.2, 0.3], [11.0, 0.9, 1.2], [6.8, 0.3, 0.3]], mulai: 0 }, sb: { L: [[13.3, 0.6, 1.1], [16.7, 0.7, 0.4], [17.0, -1.9, 0.9], [16.7, 0.7, 0.4]], mulai: 1 }, // sel: lorong, lalu ruang bukti
  c: { L: [[10.7, 2.6, 1.0], [10.7, -0.6, 0.2], [7.7, -0.6, 1.0], [10.7, -0.6, 0.2]], mulai: 0 }, // penjaga tambahan: memotong ruang tengah
};
export const penjagaBaru = (k, laju = 1.2, awal = KELILING[k].mulai) => { const q = KELILING[k], [x, z] = q.L[awal], n = q.L[(awal + 1) % q.L.length]; return { k, L: q.L, i: awal, x, z, a: Math.atan2(n[0] - x, n[1] - z), diam: 0.6, laju, curiga: 0, tuju: null, jalan: 0 }; };
export const susunan = (tambahan, bantu = 0, sulit = false) => ['a', 'b', ...(tambahan ? ['c'] : [])].map((k) => penjagaBaru(k, bantu ? 0.95 : sulit ? 1.3 : 1.2)); // bantu = sesudah tiga kali ketahuan
export const susunanD = (tambahan, bantu = 0, sulit = false, pulang = false) => ['da', 'db', ...(tambahan ? ['dc'] : [])].map((k) => penjagaBaru(k, bantu ? 1.0 : sulit ? 1.65 : 1.5, k === 'db' && pulang ? 0 : undefined)); // pulang = mengulang sesudah kunci diambil: penjaga di dekat tiang mulai dari ujung yang jauh
export const susunanP = (bantu = 0, sulit = false) => ['sa', 'sb'].map((k) => penjagaBaru(k, bantu ? 0.95 : sulit ? 1.5 : 1.3));
const beda = (a, b) => ((a - b + Math.PI * 5) % (Math.PI * 2)) - Math.PI;
// satu langkah waktu seorang penjaga; tuju = titik suara koin yang sedang diperiksa
export function langkah(p, dt) {
  const ke = p.tuju ? p.tuju.P[0] : p.balik?.length ? p.balik[0] : p.L[(p.i + 1) % p.L.length]; p.jalan = 0;
  if (p.diam > 0) { p.diam -= dt; if (p.tuju && !p.tuju.P.length && p.diam <= 0) p.tuju = null; if (ke && !(p.tuju && !p.tuju.P.length)) { const a = Math.atan2(ke[0] - p.x, ke[1] - p.z); p.a += Math.max(-2.6 * dt, Math.min(2.6 * dt, beda(a, p.a))); } else p.a += Math.sin(p.diam * 3) * 1.1 * dt; return; }
  if (!ke) { p.tuju = null; return; }
  const dx = ke[0] - p.x, dz = ke[1] - p.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, dz), b = beda(a, p.a); p.a += Math.max(-3.2 * dt, Math.min(3.2 * dt, b)); if (Math.abs(b) > 0.7) return;
  const s = Math.min(d, p.laju * (p.tuju ? 1.25 : 1) * dt); if (d > 1e-6) { p.x += dx / d * s; p.z += dz / d * s; } p.jalan = 1;
  if (d - s < 0.03) { if (p.tuju) { p.tuju.P.shift(); if (!p.tuju.P.length) p.diam = 2.4; } else if (p.balik?.length) p.balik.shift(); else { p.i = (p.i + 1) % p.L.length; p.diam = p.L[p.i][2]; } }
}
// seberapa jauh cahaya sampai ke arah tertentu sebelum tertahan peti atau dinding
export function sinar(x, z, a, r = JANGKAU) { const ux = Math.sin(a), uz = Math.cos(a); let t = r; for (const [ox, oz, q] of TUTUP) { const fx = ox - x, fz = oz - z, p = fx * ux + fz * uz, h = fx * fx + fz * fz - p * p; if (p > 0 && h < q * q) t = Math.min(t, Math.max(0, p - Math.sqrt(q * q - h))); } if (ux > 1e-6) t = Math.min(t, (RUANG[1] - x) / ux); else if (ux < -1e-6) t = Math.min(t, (RUANG[0] - x) / ux); if (uz > 1e-6) t = Math.min(t, (RUANG[3] - z) / uz); else if (uz < -1e-6) t = Math.min(t, (RUANG[2] - z) / uz); return Math.max(0, t); }
// 0 = tidak terlihat; makin dekat makin cepat dicurigai
export function terlihat(p, x, z, r = JANGKAU) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.75) return 2; if (d > r) return 0; const a = Math.atan2(dx, dz); if (Math.abs(beda(a, p.a)) > SUDUT) return 0; return sinar(p.x, p.z, a, d + 0.01) >= d - 0.15 ? 1 + 0.9 * (1 - d / r) : 0; }
export const RAK = [8.6, -2.25], PINTU = [16.1, 0]; // rak lilin yang harus diperiksa, lalu pintu kamar Harrow
export const LAMA = { biasa: 0.45, sulit: 0.32 };
// kembali true bila ketahuan
export function curiga(L, x, z, dt, sulit) { let k = false; for (const p of L) { const v = terlihat(p, x, z); p.curiga = Math.max(0, Math.min(1, p.curiga + (v ? v * dt / (sulit ? LAMA.sulit : LAMA.biasa) : -dt * 0.55))); if (p.curiga >= 1) k = true; } return k; }
// koin: penjaga terdekat yang mendengar datang memeriksa, lalu kembali ke jalurnya
export function dengar(L, x, z, jalur, r = 6.5) { let n = null, dm = r; for (const p of L) { const d = Math.hypot(p.x - x, p.z - z); if (d < dm) { dm = d; n = p; } } if (!n) return null; const b = n.L[(n.i + 1) % n.L.length], P = jalur(n.x, n.z, x, z); if (!P.length) return null; if (P.length > 1 || Math.hypot(P[0][0] - n.x, P[0][1] - n.z) > 1) { const [ux, uz] = P[P.length - 1]; n.balik = jalur(ux, uz, b[0], b[1]).slice(0, -1); } n.tuju = { P }; n.diam = 0.35; return n; }
