// Menyusup di balok atap ruang sidang (Finn bab 3). Penjaga di bawah memegang cermin dan menyapu langit-langit dengan pantulan matahari. Murni hitungan tanpa gambar, supaya bisa diperiksa komputer apakah selalu ada jalan lolos.
export const JARI = 0.95, LAMA = { biasa: 0.48, sulit: 0.32 }, LAJU = 2.5; // jari-jari pantulan (m), lama terlihat sampai ketahuan (detik), laju mengendap
// tiang kuda-kuda: berdiri diam di sini, cahaya lewat tanpa melihatmu
export const TIANG = [[18.75, -2.25], [24.75, -2.25], [27.75, -2.25], [33.25, -2.25], [33.25, 0.0], [20.0, 1.75], [32.0, -2.25], [25.2, 1.75]]; // dan di ketiga tempat menguping
// papan rapuh: berderit bila diinjak, dan pantulan terdekat datang memeriksa
export { RAPUH } from './dunia.js?v=17'; import { RAPUH } from './dunia.js?v=17'; export const RR = 0.40; // jalan pintas yang berderit; jalan memutar aman dari bunyi
export const MULAI = [18.75, -2.25], DENGAR = [[20.0, 1.75], [32.0, -2.25]], AKHIR = [25.2, 1.75]; // dua tempat menguping (urutannya bebas), lalu tempat bersembunyi di atas mimbar saksi
const JALUR = {
  a: { L: [[20.6, -2.25, 0.4], [24.75, -2.1, 0.7], [24.4, 0.25, 0.2], [21.75, 0.4, 0.5], [19.6, 1.75, 0.8], [18.9, -0.2, 0.2]], mulai: 2 },
  b: { L: [[33.1, 1.7, 0.7], [33.1, -2.2, 0.5], [28.4, -2.25, 0.8], [27.9, 0.25, 0.2], [30.75, 0.5, 0.5], [31.4, 1.75, 0.2]], mulai: 2 },
  c: { L: [[22.2, 0.25, 1.5], [30.2, 0.25, 1.5]], mulai: 1 },
};
export const cerminBaru = (k, laju = 1.4) => { const q = JALUR[k], [x, z] = q.L[q.mulai]; return { k, L: q.L, i: q.mulai, x, z, diam: 0.5, laju, v: 0, curiga: 0, tuju: null }; };
export const susunan = (sulit = false, bantu = 0) => (bantu ? ['a', 'b'] : ['a', 'b', 'c']).map((k) => cerminBaru(k, bantu ? 1.15 : sulit ? 1.7 : 1.4)); // bantu = sesudah tiga kali ketahuan
// satu langkah waktu: cahaya bergerak lurus, mulai dan berhenti dengan halus
export function langkah(p, dt) {
  if (p.diam > 0) { p.diam -= dt; p.v = 0; if (p.tuju && p.tuju.tiba && p.diam <= 0) p.tuju = null; return; }
  const ke = p.tuju && !p.tuju.tiba ? p.tuju.p : p.L[(p.i + 1) % p.L.length], dx = ke[0] - p.x, dz = ke[1] - p.z, d = Math.hypot(dx, dz), m = p.laju * (p.tuju ? 1.6 : 1); p.v = Math.min(m, p.v + 6 * dt, 0.35 + Math.sqrt(2 * 5 * d)); const s = Math.min(d, p.v * dt); if (d > 1e-6) { p.x += dx / d * s; p.z += dz / d * s; }
  if (d - s < 0.03) { if (p.tuju && !p.tuju.tiba) { p.tuju.tiba = 1; p.diam = 1.6; } else { p.i = (p.i + 1) % p.L.length; p.diam = p.L[p.i][2]; } }
}
export const dibalikTiang = (x, z) => TIANG.some(([a, b]) => Math.hypot(a - x, b - z) < 0.52);
// 0 = tidak terlihat; di tengah cahaya lebih cepat ketahuan. diam = pemain tidak bergerak
export const terlihat = (p, x, z, diam) => { const d = Math.hypot(x - p.x, z - p.z); return d > JARI || (diam && dibalikTiang(x, z)) ? 0 : 1 + 1.1 * (1 - d / JARI); };
export function curiga(L, x, z, diam, dt, sulit) { let k = false; for (const p of L) { const v = terlihat(p, x, z, diam); p.curiga = Math.max(0, Math.min(1, p.curiga + (v ? v * dt / (sulit ? LAMA.sulit : LAMA.biasa) : -dt * 0.6))); if (p.curiga >= 1) k = true; } return k; }
// bunyi (papan berderit atau koin): cahaya terdekat datang memeriksa
export function dengar(L, x, z, r = 7.5) { let n = null, dm = r; for (const p of L) { const d = Math.hypot(p.x - x, p.z - z); if (d < dm) { dm = d; n = p; } } if (!n) return null; n.tuju = { p: [x, z], tiba: 0 }; n.diam = 0.30; return n; }
export const derit = (x, z) => RAPUH.findIndex(([a, b]) => Math.hypot(a - x, b - z) < RR);

// ---------- genting terbuka (bab 3, sesudah atapnya digeledah) ----------
// Tiap lubang meneteskan cahaya matahari yang hilang timbul bersama awan: [x, z, menyala, padam, mulai]. Yang berdiri di dalam cahaya, bayangannya jatuh ke lantai sidang
export const LUBANG = [[21.6, -2.25, 1.7, 1.5, 0.0], [24.75, -0.95, 1.5, 1.4, 1.1], [23.3, 0.25, 1.6, 1.5, 0.4], [26.1, 0.25, 1.4, 1.3, 1.9], [28.9, 0.25, 1.6, 1.4, 0.7], [30.75, 1.15, 1.3, 1.5, 1.4], [28.9, 1.75, 1.5, 1.4, 0.2], [27.0, 1.75, 1.3, 1.3, 1.6], [18.75, -0.1, 1.6, 1.4, 0.9], [20.3, 1.75, 1.5, 1.5, 0.3], [21.75, 1.0, 1.4, 1.4, 1.2]], JARI_L = 0.80, MULAI_L = [18.75, -2.25], SINGGAH = [27.75, -2.25], SENTER = 0.42; // SINGGAH = tempat aman di tengah
export const lubangBaru = (sulit = false, bantu = 0) => ({ sulit, bantu, t: 0, curiga: 0, L: LUBANG.map(([x, z, a, b, f]) => ({ x, z, a: a * (sulit ? 1.15 : 1), b: b * (bantu ? 1.4 : sulit ? 0.88 : 1), f, k: 0 })) });
export function langkahL(s, x, z, dt) { s.t += dt; let kena = false; for (const l of s.L) { const T = l.a + l.b, u = (s.t + l.f) % T; l.k = u < l.a ? Math.min(1, u / 0.25, (l.a - u) / 0.25) : -Math.max(0, 1 - (T - u) / 0.45); /* 0..1 = cahaya, minus = sebentar lagi menyala */ if (l.k > 0.5 && Math.hypot(l.x - x, l.z - z) < JARI_L) kena = true; } s.curiga = Math.max(0, Math.min(1, s.curiga + (kena ? dt / (SENTER * (s.sulit ? 0.75 : s.bantu ? 1.5 : 1)) : -dt * 0.7))); return s.curiga >= 1; }
