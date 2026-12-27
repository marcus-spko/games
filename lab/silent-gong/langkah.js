// Irama jalan dan lari. Murni hitungan (tanpa gambar), supaya bisa diuji di node.
// Aturan utama: langkah maju dihitung dari JARAK yang ditempuh, bukan dari waktu. Telapak yang menapak diam di lantai, jadi kaki tidak menyeret.
// Satuan: meter dan radian. Tinggi pinggul 0,78 m = ukuran 1. fase 0..1 = satu putaran kaki kiri; kaki kanan selisih setengah.
const PI2 = Math.PI * 2, halus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, campur = (a, b, t) => a + (b - a) * t;
// Tiga sumber irama, dicampur menjadi satu daftar ukuran. Pilihannya dari tebakan buta dr. Marcus, 27 Des 2026:
//   lincah = irama lama, langkah pendek dan cepat: dipakai semua tokoh di bawah 2,05 m/dtk
//   tenang = langkah lebih lebar, kaki dan badan beralih ke lari bersamaan: dipakai penjaga di semua kecepatan, dan semua tokoh di atas 2,45 m/dtk
//   mengendap = badan rendah, selalu ada telapak di lantai: dipakai Finn saat menyusup
const TUNGKAI = 0.783, BERDIRI = 0.778; // panjang tungkai dan jarak tegak pangkal paha ke pergelangan kaki (diukur dari Finn, pangkal paha 0,843 m)
const lincah = (u) => { const l = halus(2.1, 3.4, u), L = 0.42 + 0.48 * u, S = Math.min(campur(0.66, 0.70, l), 0.60 * L); return { lari: l, L, S, bagi: campur(0.50, 0.40, l), naik: campur(0.75, 1, l), ujung: campur(0.26, 0.05, l), angkat: campur(0.055, 0.30, l), tekuk: campur(0.1, 0.35, l), tM: -0.022, tA: 0.016, lM: -0.050, lA: -0.030, ay: 0.42, ayL: 0.80, sk: 0.34, skL: 1.52, put: 0.10, ptr: 0.13 }; };
const tenang = (u) => { const l = halus(1.7, 2.3, u), c = halus(1.4, 3.4, u), k = Math.min(1, u / 1.4), Lj = u < 1.2 ? 1.174 * Math.sqrt(u) : 1.286 * Math.pow(u / 1.2, 0.27), Sj = Math.min(0.62 * Lj, campur(0.78, 0.72, halus(1.2, 1.6, u))), L = campur(Lj, 0.523 + 0.5 * u, l), S = Math.min(campur(Sj, 0.66 + 0.016 * u, l), 0.62 * L), bagi = campur(0.42, 0.38, l), ujung = campur(0.28, 0.05, l), atas = -0.012, bawah = Math.min(-0.016, Math.sqrt((TUNGKAI * 0.988) ** 2 - (bagi * S) ** 2) + 0.045 * Math.sin(ujung) - BERDIRI); // pinggul paling rendah saat kedua kaki terentang
  return { lari: l, L, S, bagi, naik: campur(0.90, 1, l), ujung, angkat: campur(0.045, 0.30, c), tekuk: campur(0.1, 0.35, c), tM: (atas + bawah) / 2, tA: (atas - bawah) / 2, lM: -campur(0.040, 0.050, c), lA: -campur(0.018, 0.030, c), ay: 0.44 * k, ayL: campur(0.52, 0.80, c), sk: 0.30, skL: campur(1.25, 1.52, c), put: 0.12 * k, ptr: 0.13 * k }; };
const mengendap = (u) => { const L = 1.12 * Math.sqrt(u), S = Math.min(0.60 * L, 0.92); return { lari: 0, L, S, bagi: 0.46, naik: 0.80, ujung: 0.12, angkat: 0.075, tekuk: 0.05, tM: -0.006, tA: 0.008, lM: -0.006, lA: 0.008, ay: 0.16, ayL: 0.16, sk: 1.05, skL: 1.05, put: 0.13, ptr: 0.10 }; };
const aduk = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const o = {}; for (const k in a) o[k] = campur(a[k], b[k], t); return o; };
export const RENDAH = 0.165; // turunnya pinggul saat mengendap, dibanding ukuran tubuh
export function irama(v, h = 1, { tenang: tg = false, rendah = 0 } = {}) { const u = v / h, q = aduk(tg ? tenang(u) : aduk(lincah(u), tenang(u), halus(2.05, 2.45, u)), mengendap(u), rendah); return { ...q, v, h, L: q.L * h, S: q.S * h, tapak: q.S / q.L, depan: q.bagi * q.S * h, belakang: -(1 - q.bagi) * q.S * h, putaran: v / (q.L * h) }; } // L = jarak satu putaran, tapak = bagian putaran saat telapak di lantai
export function kaki(p, R) { // letak pergelangan kaki terhadap badan: z ke depan, y di atas letak berdiri, pt = tungkak naik (+) atau ujung naik (-)
  p -= Math.floor(p); const d = R.tapak, W = 0.125 * R.h; if (p < d) { const u = p / d, naik = halus(0.52, 1, u) * R.naik, ujung = (1 - halus(0, 0.16, u)) * R.ujung; return { z: R.depan - R.S * u + W * (1 - Math.cos(naik)), y: W * Math.sin(naik) + 0.045 * R.h * Math.sin(ujung), pt: naik - ujung, tapak: 1 }; }
  const s = (p - d) / (1 - d), a = 1 - s, m = -R.L * (1 - d), zb = R.belakang + W * (1 - Math.cos(R.naik)), z = zb * (1 + 2 * s) * a * a + m * 0.55 * s * a * a + R.depan * s * s * (3 - 2 * s) - m * 0.35 * s * s * a, y0 = W * Math.sin(R.naik), y1 = 0.045 * R.h * Math.sin(R.ujung);
  return { z, y: campur(y0, y1, halus(0, 1, s)) + R.angkat * R.h * Math.sin(Math.PI * Math.pow(s, 0.78)), pt: campur(R.naik + R.tekuk * Math.sin(Math.PI * Math.min(1, s * 1.7)), -R.ujung, halus(0.1, 0.92, s)), tapak: 0 };
}
export function badanJalan(f, R, { busur = 0 } = {}) { // f = fase kaki kiri
  const l = R.lari, c = Math.cos(PI2 * (f - 0.04)), tm = f - R.tapak / 2, b2 = Math.cos(PI2 * 2 * tm), b1 = Math.cos(PI2 * tm), o = {}; // c = +1 saat kaki kiri paling depan, tm = 0 saat kaki kiri menopang tepat di bawah badan
  o.turun = [0, R.h * (campur(R.tM, R.lM, l) + campur(R.tA, R.lA, l) * b2), 0];
  const yp = -campur(R.put, 0.17, l) * c, lp = campur(0.045, 0.060, l) * b1; o.pinggul = [campur(0.02, 0.07, l), yp, lp]; const cd = Math.cos(PI2 * (f - 0.07));
  o.perut = [campur(0.02, 0.07, l), -yp * 0.55 + campur(0.04, 0.08, l) * cd, -lp * 0.6]; o.dada = [campur(0.02, 0.06, l) + 0.015 * b2 * l, -yp * 0.45 + campur(0.09, 0.17, l) * cd, -lp * 0.65];
  o.kepala = [-campur(0.03, 0.15, l) - 0.02 * b2 * l, -campur(R.ptr, 0.25, l) * cd * 0.85, 0.15 * lp];
  const lengan = (s) => { const q = Math.cos(PI2 * (f - 0.05)) * s, e = Math.cos(PI2 * (f - 0.13)) * s, bw = s < 0 ? busur : 0, k = 1 - 0.55 * bw; return { ayun: campur(0.04 + R.ay * q, -0.10 + R.ayL * q, l) * k + 0.10 * bw, buka: campur(0.13, 0.17, l) + 0.10 * bw, siku: campur(R.sk + 0.20 * e, R.skL + 0.26 * e, l * (1 - 0.35 * bw)), dalam: campur(0.10, 0.34, l) * (1 - 0.6 * bw) }; }; // ayun + = ke depan. Tangan kanan maju bersama kaki kiri
  o.lenganR = lengan(1); o.lenganL = lengan(-1); return o;
}
// suku kata: huruf menentukan seberapa besar mulut terbuka. Dipakai mulut 3D dan gambar wajah di kotak percakapan
export const LAJU_UCAP = 14.5; const HURUF = { a: 1, e: 0.72, o: 0.85, i: 0.5, u: 0.55, y: 0.45, m: 0, b: 0, p: 0, f: 0.15, v: 0.15, w: 0.4 };
export const lamaUcap = (s) => (s ? [...s].reduce((n, h) => n + (/[.!?…—]/.test(h) ? 3.5 : /[,:;]/.test(h) ? 2.2 : 1), 0) / LAJU_UCAP : 0);
export function mulut(s, t) { let k = t * LAJU_UCAP; if (t < 0) return 0; for (const h of s) { const n = /[.!?…—]/.test(h) ? 3.5 : /[,:;]/.test(h) ? 2.2 : 1; if (k < n) return n > 1 ? 0 : HURUF[h.toLowerCase()] ?? (/\s/.test(h) ? 0.10 : /[a-z’']/i.test(h) ? 0.28 : 0.3); k -= n; } return -1; } // -1 = selesai
