// "Tahan dan lepas" (Finn bab 1, 2, 3). Murni hitungan tanpa gambar.
//   ambil : tahan tombol = tangan bergerak; lepaskan sebelum orangnya menengok (memanjat tali, mencuri kait, mencopet)
//   napas : kebalikannya, tahan napas selagi ia mendengarkan, lepaskan saat ia bergerak lagi (bersembunyi dari Harrow)
export const TANDA = 0.55, BATAS = { biasa: 0.38, sulit: 0.26 }, UDARA = 3.4, PULIH = 1.5; // detik peringatan sebelum menengok; lama terlihat sampai ketahuan; napas habis; napas pulih
const acak = (s) => ((s.biji = (Math.imul(s.biji, 1664525) + 1013904223) >>> 0) / 4294967296);
export function baru({ mode = 'ambil', lama = 6, biji = 7, sulit = false, bebas = [1.5, 2.6], lihat = [0.9, 1.5], kali = 3 } = {}) { const s = { mode, lama, sulit, bebas, lihat, kali, biji: biji >>> 0, maju: 0, curiga: 0, udara: 1, pegang: false, fase: 'bebas', sisa: 0, n: 0, selesai: '', kejadian: [] }; s.sisa = 0.9 + bebas[0] * 0.5; return s; }
// fase: bebas → tanda (peringatan) → lihat → bebas ...
export function langkah(s, dt) {
  s.kejadian.length = 0; if (s.selesai) return s; s.sisa -= dt;
  if (s.sisa <= 0) { if (s.fase === 'bebas') { s.fase = 'tanda'; s.sisa = TANDA * (s.sulit ? 0.8 : 1); } else if (s.fase === 'tanda') { s.fase = 'lihat'; s.sisa = s.lihat[0] + (s.lihat[1] - s.lihat[0]) * acak(s); } else { s.fase = 'bebas'; s.n++; s.sisa = s.bebas[0] + (s.bebas[1] - s.bebas[0]) * acak(s); if (s.mode === 'napas') { s.maju = s.n / s.kali; if (s.n >= s.kali) s.selesai = 'berhasil'; } } s.kejadian.push(s.fase); }
  const batas = s.sulit ? BATAS.sulit : BATAS.biasa;
  if (s.mode === 'napas') { if (s.pegang) s.udara -= dt / UDARA; else s.udara = Math.min(1, s.udara + dt / PULIH); if (s.udara <= 0) { s.udara = 0.35; s.pegang = false; s.curiga += s.fase === 'bebas' ? 0.35 : 0.7; s.kejadian.push('terengah'); } }
  else if (s.pegang) { s.maju = Math.min(1, s.maju + dt / s.lama); if (s.maju >= 1) s.selesai = 'berhasil'; }
  const salah = s.fase === 'lihat' && (s.mode === 'napas' ? !s.pegang : s.pegang); s.curiga = Math.max(0, s.curiga + (salah ? dt / batas : -dt * 0.35)); if (s.curiga >= 1 && s.selesai !== 'berhasil') s.selesai = 'ketahuan'; return s;
}
// pemain contoh: bereaksi sesudah `telat` detik
export const teliti = (s) => { s.pegang = s.mode === 'napas' ? s.fase === 'lihat' || (s.fase === 'tanda' && s.sisa < 0.3) : s.fase === 'bebas'; };
