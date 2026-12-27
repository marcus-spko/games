// Menyalakan lentera di malam berkabut (Finn bab 1). Bawa api dari lentera yang menyala ke yang padam sebelum apinya habis; kabut yang menyentuhmu memadamkannya. Murni hitungan tanpa gambar.
export const LENTERA = [[-12.4, 0.8], [-18.8, 1.0], [-7.0, 1.7], [0.9, -0.7], [5.4, 1.9], [11.2, -0.9]]; // yang pertama sudah menyala
export const LAJU = 3.6, UMUR = { biasa: 3.1, sulit: 2.6 }, SENTUH = 0.78, DEKAT = 1.0; // lama api (detik), jarak kabut memadamkan, jarak menyalakan
const HANTU = [{ x: -15.6, a: -2.0, b: 2.4, v: 1.5, f: 0.1 }, { x: -9.7, a: -1.6, b: 2.5, v: 1.7, f: 0.6 }, { x: 3.2, a: -1.4, b: 2.5, v: 1.6, f: 0.35 }, { x: 8.3, a: -1.9, b: 2.4, v: 2.0, f: 0.8 }];
export const baru = (sulit = false) => ({ sulit, nyala: LENTERA.map((_, i) => i === 0), api: 0, t: 0, padam: 0, hantu: HANTU.map((h) => ({ ...h, v: h.v * (sulit ? 1.25 : 1), z: h.a + (h.b - h.a) * h.f, s: 1 })), kejadian: [], selesai: false });
export function langkah(s, x, z, dt) {
  s.kejadian.length = 0; if (s.selesai) return s; s.t += dt; const maks = s.sulit ? UMUR.sulit : UMUR.biasa; for (const h of s.hantu) { h.z += h.v * h.s * dt; if (h.z > h.b) { h.z = h.b; h.s = -1; } else if (h.z < h.a) { h.z = h.a; h.s = 1; } }
  if (s.api > 0) { s.api -= dt / maks; if (s.api <= 0) { s.api = 0; s.padam++; s.kejadian.push('habis'); } }
  if (s.api > 0 && s.hantu.some((h) => Math.hypot(h.x - x, h.z - z) < SENTUH)) { s.api = 0; s.padam++; s.kejadian.push('disentuh'); }
  LENTERA.forEach(([a, b], i) => { if (Math.hypot(a - x, b - z) > DEKAT) return; if (s.nyala[i]) { if (s.api < 0.9) { if (s.api === 0) s.kejadian.push('ambil'); } s.api = 1; } else if (s.api > 0) { s.nyala[i] = true; s.api = 1; s.kejadian.push('nyala'); } }); if (s.nyala.every(Boolean)) s.selesai = true; return s;
}
// tujuan berikutnya: punya api → lentera padam terdekat dari yang menyala; tidak punya api → lentera menyala terdekat
export const tujuan = (s, x, z) => { let t = null, d = 1e9; LENTERA.forEach(([a, b], i) => { if (s.nyala[i] === s.api > 0) return; const e = s.api > 0 ? Math.min(...LENTERA.filter((_, k) => s.nyala[k]).map(([p, q]) => Math.hypot(p - a, q - b))) * 3 + Math.hypot(a - x, b - z) : Math.min(...LENTERA.filter((_, k) => !s.nyala[k]).map(([p, q]) => Math.hypot(p - a, q - b))) * 3 + Math.hypot(a - x, b - z); if (e < d) { d = e; t = [a, b]; } }); return t; };
