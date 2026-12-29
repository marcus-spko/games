// Kotak musik Elsie (bab 2). Lagunya tetap sama, karena dipakai lagi di bab 4. Murni hitungan tanpa gambar.
export const LAGU = [0, 2, 1, 3, 2, 0], BABAK = { biasa: [3, 4, 6], sulit: [4, 5, 6] }, JEDA = { biasa: 0.62, sulit: 0.44 };
export const baru = (sulit = false) => ({ sulit, babak: 0, i: 0, salah: 0 });
export const panjang = (s) => BABAK[s.sulit ? 'sulit' : 'biasa'][s.babak];
// hasil: 'benar', 'salah' (ulangi babak ini), 'babak' (lanjut), 'usai'
export function tekan(s, n) { if (LAGU[s.i] !== n) { s.i = 0; s.salah++; return 'salah'; } if (++s.i < panjang(s)) return 'benar'; s.i = 0; s.babak++; return s.babak >= 3 ? 'usai' : 'babak'; }
