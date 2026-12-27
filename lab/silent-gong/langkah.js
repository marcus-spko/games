// Irama jalan dan lari. Murni hitungan (tanpa gambar), supaya bisa diuji di node.
// Aturan utama: langkah maju dihitung dari JARAK yang ditempuh, bukan dari waktu. Telapak yang menapak diam di lantai, jadi kaki tidak menyeret.
// Satuan: meter dan radian. Tinggi pinggul 0,78 m = ukuran 1. fase 0..1 = satu putaran kaki kiri; kaki kanan selisih setengah.
const PI2 = Math.PI * 2, halus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, campur = (a, b, t) => a + (b - a) * t;
export function irama(v, h = 1) { const u = v / h, lari = halus(2.1, 3.4, u), L = (0.42 + 0.48 * u) * h, S = Math.min(campur(0.66, 0.70, lari) * h, 0.60 * L), tapak = S / L; return { v, h, lari, L, S, tapak, depan: campur(0.50, 0.40, lari) * S, belakang: -campur(0.50, 0.60, lari) * S, putaran: v / L }; } // L = jarak satu putaran, tapak = bagian putaran saat telapak di lantai
export function kaki(p, R) { // letak pergelangan kaki terhadap badan: z ke depan, y di atas letak berdiri, pt = tungkak naik (+) atau ujung naik (-)
  p -= Math.floor(p); const d = R.tapak, W = 0.125 * R.h; if (p < d) { const u = p / d, naik = halus(0.52, 1, u) * campur(0.75, 1.0, R.lari), ujung = (1 - halus(0, 0.16, u)) * campur(0.26, 0.05, R.lari), pt = naik - ujung; return { z: R.depan - R.S * u + W * (1 - Math.cos(naik)), y: W * Math.sin(naik) + 0.045 * R.h * Math.sin(ujung), pt, tapak: 1 }; }
  const s = (p - d) / (1 - d), a = 1 - s, m = -R.L * (1 - d), zb = R.belakang + W * (1 - Math.cos(campur(0.75, 1.0, R.lari))), z = zb * (1 + 2 * s) * a * a + m * 0.55 * s * a * a + R.depan * s * s * (3 - 2 * s) - m * 0.35 * s * s * a, n0 = campur(0.75, 1.0, R.lari), y0 = W * Math.sin(n0), y1 = 0.045 * R.h * Math.sin(campur(0.26, 0.05, R.lari));
  return { z, y: campur(y0, y1, halus(0, 1, s)) + campur(0.055, 0.30, R.lari) * R.h * Math.sin(Math.PI * Math.pow(s, 0.78)), pt: campur(n0 + campur(0.1, 0.35, R.lari) * Math.sin(Math.PI * Math.min(1, s * 1.7)), -campur(0.26, 0.05, R.lari), halus(0.1, 0.92, s)), tapak: 0 };
}
export function badanJalan(f, R, { busur = 0 } = {}) { // f = fase kaki kiri
  const l = R.lari, c = Math.cos(PI2 * (f - 0.04)), tm = f - R.tapak / 2, b2 = Math.cos(PI2 * 2 * tm), b1 = Math.cos(PI2 * tm), o = {}; // c = +1 saat kaki kiri paling depan, tm = 0 saat kaki kiri menopang tepat di bawah badan
  o.turun = [0, R.h * (campur(-0.022, -0.050, l) + campur(0.016 * b2, -0.030 * b2, l)), 0];
  const yp = -campur(0.10, 0.17, l) * c, lp = campur(0.045, 0.060, l) * b1; o.pinggul = [campur(0.02, 0.07, l), yp, lp]; const cd = Math.cos(PI2 * (f - 0.07));
  o.perut = [campur(0.02, 0.07, l), -yp * 0.55 + campur(0.04, 0.08, l) * cd, -lp * 0.6]; o.dada = [campur(0.02, 0.06, l) + 0.015 * b2 * l, -yp * 0.45 + campur(0.09, 0.17, l) * cd, -lp * 0.65];
  o.kepala = [-campur(0.03, 0.15, l) - 0.02 * b2 * l, -(campur(0.13, 0.25, l)) * cd * 0.85, 0.15 * lp];
  const lengan = (s) => { const q = Math.cos(PI2 * (f - 0.05)) * s, e = Math.cos(PI2 * (f - 0.13)) * s, bw = s < 0 ? busur : 0, k = 1 - 0.55 * bw; return { ayun: campur(0.04 + 0.42 * q, -0.10 + 0.80 * q, l) * k + 0.10 * bw, buka: campur(0.13, 0.17, l) + 0.10 * bw, siku: campur(0.34 + 0.20 * e, 1.52 + 0.26 * e, l * (1 - 0.35 * bw)), dalam: campur(0.10, 0.34, l) * (1 - 0.6 * bw) }; }; // ayun + = ke depan. Tangan kanan maju bersama kaki kiri
  o.lenganR = lengan(1); o.lenganL = lengan(-1); return o;
}
// suku kata: huruf menentukan seberapa besar mulut terbuka. Dipakai mulut 3D dan gambar wajah di kotak percakapan
export const LAJU_UCAP = 14.5; const HURUF = { a: 1, e: 0.72, o: 0.85, i: 0.5, u: 0.55, y: 0.45, m: 0, b: 0, p: 0, f: 0.15, v: 0.15, w: 0.4 };
export const lamaUcap = (s) => (s ? [...s].reduce((n, h) => n + (/[.!?…—]/.test(h) ? 3.5 : /[,:;]/.test(h) ? 2.2 : 1), 0) / LAJU_UCAP : 0);
export function mulut(s, t) { let k = t * LAJU_UCAP; if (t < 0) return 0; for (const h of s) { const n = /[.!?…—]/.test(h) ? 3.5 : /[,:;]/.test(h) ? 2.2 : 1; if (k < n) return n > 1 ? 0 : HURUF[h.toLowerCase()] ?? (/\s/.test(h) ? 0.10 : /[a-z’']/i.test(h) ? 0.28 : 0.3); k -= n; } return -1; } // -1 = selesai
