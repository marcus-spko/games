// Uji Level 8 "Jaga Mata Air": dua pancuran dijaga, Ucil berketapel di sisi yang ditinggalkan, Si Sumbat ditabrak saat batunya terangkat.
// Kartu dan angka dasar dipinjam dari level jaga yang tayang, tanpa mengubahnya. Satuan meter; x kanan, y menjauh dari kamera.
import { J, KARTU, GABUNG, butuh, tawarkan, ambilKartu, punya } from '../kejar-tuyul/jaga-engine.js?v=12';
export { J, KARTU, GABUNG, butuh, tawarkan, ambilKartu, punya };
export const S8 = { penuh: 5, isi: 100, tahan: 0.5,  batas: 210, batasSulit: 200, surut: 0.012, ax: 13.6, ay: 10.2, tepiX: 11.6, tepiAtas: 6.6, tepiBawah: -7.4, kx: 1.5, ky: 1.15, dekat: 2.5, bongkar: 0.7, pasang: 0.9, ucilV: 4.6, ucilTembak: 1.3, ucilLuka: 1.6, ucilBongkar: 1.9, ucilJauh: 5.6, hentak: 2.5, tanda: 0.55, tutup: 1.9, tutupSulit: 1.7, buka: 2.3, bukaSulit: 1.95, ancang: 0.75, datang: [0.16, 0.45, 0.74], nyawaSumbat: [1, 2, 3], bidik: 1.05, bidikSulit: 0.9, emas: 150 };
export const TITIK = [{ x: -6, y: 1.2 }, { x: 6, y: 1.2 }];
export const MUSUH = { tuyul: { hp: 3, v: 1.75, r: 0.38, xp: 1 }, celeng: { hp: 11, v: 1.7, r: 0.6, xp: 3 }, kelelawar: { hp: 1.5, v: 2.6, r: 0.3, xp: 1 }, ketapel: { hp: 5, v: 1.9, r: 0.38, xp: 2 }, sumbat: { hp: 1, v: 1.45, r: 0.95, xp: 10 } };
const ada = (s, k) => s.kartu[k] || 0, H = Math.hypot, jepit = (v, a, b) => Math.max(a, Math.min(b, v));
export function baru(rnd = Math.random, sulit = false) {
  return { delapan: true, sulit, batas: sulit ? S8.batasSulit : S8.batas, t: 0, fase: 'main', it: 0, rnd, p: { x: 0, y: -2.2, vx: 0, vy: 0, dir: 1, jalan: 0, kena: 0, inv: 0, duduk: 0, kilat: 0, kx: 1, ky: 0 }, jamu: J.botol, air: 0, titik: TITIK.map((q, i) => ({ ...q, i, batu: 0, aliran: 1, bong: 0, sumbat: false })),
    ucil: { x: 1.4, y: -1.6, dir: 1, jaga: 1, cd: 1, bong: 0, jalan: 0, tembak: 0, vx: 0, vy: 0 }, xp: 0, lv: 0, kartu: { kunyit: 1 }, pilih: null, m: [], bot: [], batu: [], peluru: [], padi: [], cd: { kunyit: 0.5, kentongan: 3, selendang: 0.8 }, api: 0, ev: [], jatuh: 0, tumpas: 0, ucilTumpas: 0, dini: 0, usir: 0, ke: 0, bongkar: 0, mati2: 0, sp: { tuyul: 2.2, celeng: 9, kelelawar: 6, ketapel: 5 }, sisi: 0, id: 1 };
}
export const sumbatKini = (s) => s.m.find((m) => m.j === 'sumbat' && !m.mati);
export const terbuka = (m) => m.st === 'buka'; // hanya saat ia duduk dan batunya terangkat
function lahir(s, j, o = {}) {
  if (s.m.length >= 46) return null; const b = MUSUH[j], kuat = j === 'sumbat' ? 1 : (1 + s.t / 260) * (s.sulit ? 1.1 : 1), kiri = o.i === 0 ? -1 : o.i === 1 ? 1 : s.rnd() < 0.5 ? -1 : 1, bawah = o.bawah ?? s.rnd() < 0.4;
  const x = bawah ? kiri * (2 + s.rnd() * 9) : kiri * S8.ax, y = bawah ? -S8.ay : -6 + s.rnd() * 11;
  const m = { id: s.id++, j, x: o.x ?? x, y: o.y ?? y, hp: o.hp ?? b.hp * kuat, dir: -kiri, f: s.rnd() * 9, dx: 0, dy: 0, bawa: j === 'tuyul', st: 'jalan', st0: 0, api: 0, dorX: 0, dorY: 0, ke: o.i ?? (kiri < 0 ? 0 : 1) }; m.hp0 = m.hp; s.m.push(m); return m;
}
function luka(s, m, d) {
  if (m.mati || m.j === 'sumbat') return; m.hp -= d; m.silau = 0.12; if (m.hp > 0) { s.ev.push({ k: 'luka', x: m.x, y: m.y }); return; }
  m.mati = true; s.tumpas++; const n = MUSUH[m.j].xp; for (let i = 0; i < n; i++) s.padi.push({ x: m.x + (s.rnd() - 0.5) * 0.9, y: m.y + (s.rnd() - 0.5) * 0.7, n: 1, t: 0 }); s.ev.push({ k: 'tumpas', j: m.j, x: m.x, y: m.y, batu: m.bawa });
}
function sakit(s) { const { p } = s; if (p.inv > 0 || p.kilat > 0 || p.duduk > 0) return false; p.kena++; p.inv = 1.1; s.ev.push({ k: 'kena', n: J.kena - p.kena }); if (p.kena >= J.kena) { p.duduk = J.duduk; s.jatuh++; s.ev.push({ k: 'duduk' }); } return true; }
const luar = (x, y, r = 0.35) => { for (const q of TITIK) { const dx = x - q.x, dy = y - q.y, k = H(dx / (S8.kx + r), dy / (S8.ky + r)); if (k < 1) { const h = k || 1; x = q.x + (k ? dx / h : 0); y = q.y + (k ? dy / h : -S8.ky - r); } } return [x, y]; };
export function langkah(s, inp, dt) {
  s.ev.length = 0; if (s.fase !== 'main') { s.it += dt; return; } if (s.pilih) return; s.t += dt; const { p } = s, SU = s.sulit;
  // --- air: dua pancuran mengisi saluran ke desa ---
  let alir = 0; for (const q of s.titik) { const tuju = q.sumbat ? 0 : 1 - q.batu / S8.penuh; q.aliran += (tuju - q.aliran) * Math.min(1, dt * 4); alir += tuju / 2; } const duduk = s.titik.some((q) => q.sumbat); if (duduk) alir *= S8.tahan; // selama Si Sumbat duduk, air dari pancuran satunya pun tertahan
  s.alir = alir; s.air = jepit(s.air + (alir > 0 ? alir / S8.isi : -S8.surut) * dt, 0, 1); if (alir <= 0) { if (!s.kering) s.ev.push({ k: 'kering' }); s.mati2 += dt; } s.kering = alir <= 0;
  if (s.air >= 1) { s.fase = 'menang'; s.it = 0; s.ev.push({ k: 'menang' }); return; } if (s.t >= s.batas) { s.fase = 'kalah'; s.it = 0; s.ev.push({ k: 'kalah' }); return; }
  datang(s, dt); sari(s, inp, dt); ucil(s, dt); for (const m of s.m) if (!m.mati) musuh(s, m, dt);
  for (let i = 0; i < s.m.length; i++) for (let j = i + 1; j < s.m.length; j++) { const a = s.m[i], b = s.m[j]; if (a.j === 'sumbat' || b.j === 'sumbat') continue; const dx = b.x - a.x, dy = b.y - a.y, r = (MUSUH[a.j].r + MUSUH[b.j].r) * 0.9, d2 = dx * dx + dy * dy; if (d2 < r * r && d2 > 1e-6) { const d = Math.sqrt(d2), q = (r - d) * 0.25; a.x -= dx / d * q; a.y -= dy / d * q; b.x += dx / d * q; b.y += dy / d * q; } }
  senjata(s, dt); padi(s, dt); s.m = s.m.filter((m) => !m.mati);
}
function datang(s, dt) {
  const { sp, t } = s, SU = s.sulit, ada1 = sumbatKini(s); const k = ada1 ? 0.55 : 1;
  if ((sp.tuyul -= dt * k) <= 0) { // rombongan menuju satu pancuran, bergantian sisi supaya kedua titik harus diperhatikan
    const n = t < 16 ? 1 : t < 34 ? 2 : t < 62 ? 3 : t < 100 ? 4 : 5, i = t < 9 ? 0 : t < 16 ? 1 : (s.sisi ^= 1), b = s.rnd() < 0.45, z = s.rnd(); for (let q = 0; q < n; q++) { const m = lahir(s, 'tuyul', { i, bawah: b }); if (m) { if (b) m.x = (i ? 1 : -1) * (3 + z * 6 + q * 0.8); else m.y = -5 + z * 8 + q * 0.8; } }
    if (t > 60 && s.rnd() < (SU ? 0.6 : 0.5)) for (let q = 0; q < 2; q++) lahir(s, 'tuyul', { i: 1 - i }); sp.tuyul = (t < 16 ? 3.0 : t < 62 ? 3.4 : 3.5) * (SU ? 0.95 : 1); }
  if (t > 38 && (sp.celeng -= dt * k) <= 0) { lahir(s, 'celeng'); sp.celeng = SU ? 11 : 14; s.ev.push({ k: 'celeng' }); }
  if (t > 58 && (sp.ketapel -= dt * k) <= 0) { if (s.m.filter((m) => m.j === 'ketapel').length < (SU ? 2 : 1)) { lahir(s, 'ketapel'); s.ev.push({ k: 'ketapel' }); } sp.ketapel = SU ? 10 : 12; }
  if (t > (SU ? 70 : 95) && (sp.kelelawar -= dt * k) <= 0) { const a = lahir(s, 'kelelawar'); if (a) for (let i = 1; i < (SU ? 5 : 4); i++) lahir(s, 'kelelawar', { x: a.x + i * 0.7, y: a.y + 0.4 * (i % 2) }); sp.kelelawar = SU ? 11 : 12; }
  if (s.ke < 3 && !ada1 && s.air >= S8.datang[s.ke]) { const i = s.titik[0].batu <= s.titik[1].batu ? 0 : 1; lahir(s, 'sumbat', { i, bawah: false, y: -4, hp: S8.nyawaSumbat[s.ke] }); s.ke++; s.ev.push({ k: 'sumbat', i }); }
}
function sari(s, inp, dt) {
  const { p } = s; p.inv = Math.max(0, p.inv - dt); if (p.duduk > 0) { p.duduk -= dt; if (p.duduk <= 0) { p.kena = 0; p.inv = 1.5; s.ev.push({ k: 'bangun' }); } }
  let ix = inp.x || 0, iy = inp.y || 0; const L = H(ix, iy); if (L > 1) { ix /= L; iy /= L; } const v = J.lari * (1.06 + 0.13 * ada(s, 'kencur')); p.kilat = Math.max(0, p.kilat - dt); p.pental = Math.max(0, (p.pental || 0) - dt); const td = inp.td !== undefined && p.td !== undefined && inp.td !== p.td; p.td = inp.td; p.kb = td ? 0.18 : Math.max(0, (p.kb || 0) - dt); const b = sumbatKini(s), jb = b ? H(b.x - p.x, b.y - p.y) : 99;
  if (p.kb > 0 && p.duduk <= 0 && p.kilat <= 0 && p.pental <= 0) { p.kb = 0; if (s.jamu >= J.botol) { s.jamu -= J.botol; p.kilat = J.dash; if (b && jb < 4.6 && terbuka(b) && !(L > 0.2 && ix * (b.x - p.x) + iy * (b.y - p.y) < 0)) { p.kx = b.x - p.x; p.ky = b.y - p.y; } else if (L > 0.2) { p.kx = ix; p.ky = iy; } else { p.kx = p.dir; p.ky = 0; } const q = H(p.kx, p.ky) || 1; p.kx /= q; p.ky /= q; p.sikat = new Set(); s.ev.push({ k: 'kilat' }); } else s.ev.push({ k: 'kosong' }); }
  if (p.duduk > 0) p.vx = p.vy = 0; else if (p.kilat > 0) { p.vx = p.kx * J.dashV; p.vy = p.ky * J.dashV;
    for (const m of s.m) if (!m.mati && m.j !== 'sumbat' && !p.sikat.has(m.id) && H(m.x - p.x, m.y - p.y) < 1.15 + MUSUH[m.j].r) { p.sikat.add(m.id); luka(s, m, 7); s.ev.push({ k: 'sikat', x: m.x, y: m.y }); }
    for (const q of s.titik) if (q.batu > 0 && !q.sumbat && !p.sikat.has('t' + q.i) && H(q.x - p.x, q.y - p.y) < 2.3) { p.sikat.add('t' + q.i); lepasBatu(s, q, 2); }
    if (b && jb < 1.2 + MUSUH.sumbat.r) tabrak(s, b);
  } else if (p.pental > 0) { p.vx *= 1 - Math.min(1, dt * 5); p.vy *= 1 - Math.min(1, dt * 5); } else { const h = Math.min(1, dt * 14); p.vx += (ix * v - p.vx) * h; p.vy += (iy * v - p.vy) * h; }
  if (Math.abs(p.vx) > 0.3 && p.pental <= 0) p.dir = Math.sign(p.vx); p.x = jepit(p.x + p.vx * dt, -S8.tepiX, S8.tepiX); p.y = jepit(p.y + p.vy * dt, S8.tepiBawah, S8.tepiAtas); p.jalan += H(p.vx, p.vy) * dt; [p.x, p.y] = luar(p.x, p.y); if (p.kilat <= 0 && b && b.st !== 'jalan') { const d = H(p.x - b.x, p.y - b.y), r = 1.75; if (d < r) { const h = d || 1; p.x = b.x + (p.x - b.x) / h * r; p.y = b.y + (d ? (p.y - b.y) / h : -1) * r; } }
  if (b && jb < 6 && s.jamu < J.botol) s.jamu = Math.min(J.botol, s.jamu + 2.6 * dt); // dekat Si Sumbat botol terisi sendiri: tidak bisa buntu
  s.bk = -1; if (p.duduk <= 0) for (const q of s.titik) if (q.batu > 0 && !q.sumbat && H((q.x - p.x), (q.y - p.y) * 1.15) < S8.dekat) { s.bk = q.i; if ((q.bong += dt) >= S8.bongkar) { q.bong = 0; lepasBatu(s, q, 1); } }
}
function lepasBatu(s, q, n) { const k = Math.min(n, q.batu); q.batu -= k; s.bongkar += k; if (k) s.ev.push({ k: 'bongkar', n: k, i: q.i, x: q.x, y: q.y, habis: !q.batu }); }
function tabrak(s, b) {
  const { p } = s; p.kilat = 0; const d = H(p.x - b.x, p.y - b.y) || 1, nx = (p.x - b.x) / d, ny = (p.y - b.y) / d; p.vx = nx * 8; p.vy = ny * 8; p.pental = 0.32; p.inv = Math.max(p.inv, 0.9);
  if (b.st === 'jalan') { b.dorX = -nx * 16; b.dorY = -ny * 16; b.silau = 0.15; s.ev.push({ k: 'dorong', x: b.x, y: b.y }); return; } // masih berjalan: hanya terdorong mundur
  if (!terbuka(b)) { s.dini++; s.jamu = Math.min(J.botol * J.maks, s.jamu + J.botol); s.ev.push({ k: 'dini', x: b.x, y: b.y }); return; }
  if (--b.hp > 0) { b.st = 'tutup'; b.st0 = 0; b.silau = 0.2; s.ev.push({ k: 'retak', n: b.hp, x: b.x, y: b.y }); return; }
  b.mati = true; s.usir++; const q = s.titik[b.ke]; if (q.sumbat) { q.sumbat = false; q.batu = 0; } for (const m of s.m) if (m !== b && !m.mati) { const dx = m.x - b.x, dy = m.y - b.y, r = H(dx, dy) || 1; if (r < 5) { m.dorX += dx / r * 15; m.dorY += dy / r * 15; luka(s, m, 5); } }
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; s.padi.push({ x: b.x + Math.cos(a) * 2, y: b.y + Math.sin(a) * 1.5, n: 1, t: 0 }); } s.jamu = Math.min(J.botol * J.maks, s.jamu + J.botol * 0.5); s.ev.push({ k: 'usir', n: s.usir, x: b.x, y: b.y, vx: -nx, ke: b.ke });
}
// Ucil otomatis menjaga pancuran yang tidak didekati Bu Sari: menembak dengan ketapel, lalu memunguti batu bila sepi
function ucil(s, dt) {
  const u = s.ucil, { p } = s; if (p.x < -2.4) u.jaga = 1; else if (p.x > 2.4) u.jaga = 0; const q = s.titik[u.jaga], sisi = u.jaga ? -1 : 1; let tx = q.x + sisi * 1.9, ty = q.y - 1.5; const dx = tx - u.x, dy = ty - u.y, d = H(dx, dy); u.tembak = Math.max(0, u.tembak - dt); u.kerja = false;
  if (d > 0.15) { const v = Math.min(S8.ucilV, d / dt); u.vx = dx / d * v; u.vy = dy / d * v; u.x += u.vx * dt; u.y += u.vy * dt; [u.x, u.y] = luar(u.x, u.y, 0.25); u.jalan += v * dt; if (Math.abs(u.vx) > 0.4) u.dir = Math.sign(u.vx); } else u.vx = u.vy = 0;
  let b = null, r = S8.ucilJauh; for (const m of s.m) if (!m.mati && m.j !== 'sumbat') { const e = H(m.x - u.x, m.y - u.y) - (m.bawa ? 1.2 : 0); if (e < r) { r = e; b = m; } }
  u.cd -= dt; if (b) { if (d <= 0.6) u.dir = Math.sign(b.x - u.x) || 1; if (u.cd <= 0) { u.cd = S8.ucilTembak; u.tembak = 0.25; s.peluru.push({ x: u.x, y: u.y, m: b, t: 0, T: 0.12 + Math.max(0, r) * 0.045, x0: u.x, y0: u.y }); s.ev.push({ k: 'ucilTembak' }); } }
  else if (d <= 0.6 && q.batu > 0 && !q.sumbat) { u.kerja = true; if ((u.bong += dt) >= S8.ucilBongkar) { u.bong = 0; lepasBatu(s, q, 1); } }
  for (const e of s.peluru) { e.t += dt; e.x = e.x0 + (e.m.x - e.x0) * e.t / e.T; e.y = e.y0 + (e.m.y - e.y0) * e.t / e.T; if (e.t >= e.T) { e.habis = true; if (!e.m.mati) { luka(s, e.m, S8.ucilLuka); if (e.m.mati) s.ucilTumpas++; s.ev.push({ k: 'kenaKetapel', x: e.m.x, y: e.m.y, tumpas: !!e.m.mati, n: s.ucilTumpas }); } } } s.peluru = s.peluru.filter((e) => !e.habis);
}
function musuh(s, m, dt) {
  const { p } = s, b = MUSUH[m.j], SU = s.sulit, dp = H(p.x - m.x, p.y - m.y) || 0.01, tw = ada(s, 'temulawak'), rU = tw ? 1.7 + tw * 0.55 : 0; m.silau = Math.max(0, (m.silau || 0) - dt); m.api = Math.max(0, m.api - dt); let sl = 1;
  if (tw && dp < rU && m.j !== 'sumbat') { sl = 0.72 - 0.09 * tw; if (tw >= 3 && (m.uap = (m.uap || 0) + dt) > 0.5) { m.uap = 0; luka(s, m, 0.9); } } m.lambat = sl < 1; let tx = 0, ty = 0, vm = b.v * (1 + s.t / 700) * (SU ? 1.06 : 1); const q = s.titik[m.ke];
  if (m.j === 'tuyul') {
    if (m.bawa) { const dx = q.x - m.x, dy = q.y - m.y, d = H(dx, dy); tx = dx / d; ty = dy / d; if (H(dx / S8.kx, dy / S8.ky) < 1.32) { vm = 0; if (q.sumbat || q.batu >= S8.penuh) m.bawa = false; else if ((m.st0 += dt) > S8.pasang) { m.bawa = false; m.st0 = 0; q.batu++; s.ev.push({ k: 'pasang', i: m.ke, n: q.batu, x: q.x, y: q.y }); if (q.batu === S8.penuh) s.ev.push({ k: 'penuh', i: m.ke }); } } }
    else { tx = Math.sign(m.x - q.x || 1); ty = -0.35; const n = H(tx, ty); tx /= n; ty /= n; vm *= 1.25; if (Math.abs(m.x) > S8.ax + 0.6 || Math.abs(m.y) > S8.ay + 0.6) { m.mati = true; return; } } }
  else if (m.j === 'sumbat') { m.st0 += dt; vm = 0;
    if (m.st === 'jalan') { const dx = q.x - m.x, dy = q.y - m.y, d = H(dx, dy) || 1; tx = dx / d; ty = dy / d; vm = b.v; if (d < 0.25) { m.x = q.x; m.y = q.y; m.dorX = m.dorY = 0; m.st = 'tutup'; m.st0 = 0; q.sumbat = true; s.ev.push({ k: 'dudukS', i: m.ke, x: q.x, y: q.y }); return; } }
    else if (m.st === 'tutup') { if (m.st0 > (SU ? S8.tutupSulit : S8.tutup)) { m.st = 'tanda'; m.st0 = 0; s.ev.push({ k: 'tanda' }); } } else if (m.st === 'tanda') { if (m.st0 > S8.tanda) { m.st = 'buka'; m.st0 = 0; s.ev.push({ k: 'buka', x: m.x, y: m.y }); } }
    else if (m.st === 'buka') { if (m.st0 > (SU ? S8.bukaSulit : S8.buka)) { m.st = 'ancang'; m.st0 = 0; s.ev.push({ k: 'ancang' }); } } else if (m.st0 > S8.ancang) { m.st = 'tutup'; m.st0 = 0; s.ev.push({ k: 'hentak', x: m.x, y: m.y }); if (H(p.x - m.x, (p.y - m.y) * 1.1) < S8.hentak && sakit(s)) { p.vx = (p.x - m.x) / dp * 9; p.vy = (p.y - m.y) / dp * 9; p.pental = 0.3; } } }
  else if (m.j === 'celeng') { if (m.st === 'jalan') { tx = (p.x - m.x) / dp; ty = (p.y - m.y) / dp; if (dp < 5.4 && Math.abs(m.x) < 11.5) { m.st = 'bidik'; m.st0 = 0; m.dx = tx; m.dy = ty; s.ev.push({ k: 'bidik' }); } } if (m.st === 'bidik') { vm = 0; tx = m.dx; ty = m.dy; if ((m.st0 += dt) > 0.85) { m.st = 'seruduk'; m.st0 = 0; } } else if (m.st === 'seruduk') { tx = m.dx; ty = m.dy; vm = 11; if ((m.st0 += dt) > 0.85) { m.st = 'capek'; m.st0 = 0; } } else if (m.st === 'capek') { tx = m.dx; ty = m.dy; vm = 0; if ((m.st0 += dt) > 1.5) m.st = 'jalan'; } }
  else if (m.j === 'ketapel') { m.st0 += dt; const arah = Math.sign(p.x - m.x) || 1; if (m.st === 'jalan') { if (dp > 6.4 || Math.abs(m.x) > 10.6) { tx = (p.x - m.x) / dp; ty = (p.y - m.y) / dp; } else { vm = 0; if (m.st0 > 1.1) { m.st = 'bidik'; m.st0 = 0; s.ev.push({ k: 'bidikK' }); } } } else { vm = 0; const T = SU ? S8.bidikSulit : S8.bidik; if (m.st === 'bidik') { if (m.st0 < T - 0.32) { m.dx = (p.x - m.x) / dp; m.dy = (p.y - m.y) / dp; } if (m.st0 > T) { m.st = 'tembak'; m.st0 = 0; s.batu.push({ x: m.x + m.dx * 0.5, y: m.y + m.dy * 0.5, vx: m.dx * 9.5, vy: m.dy * 9.5, t: 0 }); s.ev.push({ k: 'tembakK' }); } } else if (m.st0 > 1.5) { m.st = 'jalan'; m.st0 = 0; } } m.hadap = arah; }
  else { const w = Math.sin(s.t * 3 + m.f) * 0.7, a = Math.atan2(p.y - m.y, p.x - m.x) + w; tx = Math.cos(a); ty = Math.sin(a); }
  m.x += (tx * vm * sl + m.dorX) * dt; m.y += (ty * vm * sl + m.dorY) * dt; m.dorX *= 1 - Math.min(1, dt * 7); m.dorY *= 1 - Math.min(1, dt * 7); if (m.hadap) m.dir = m.hadap; else if (Math.abs(tx) > 0.15) m.dir = Math.sign(tx); m.f += dt * (0.4 + vm); if (m.j !== 'sumbat' && m.j !== 'kelelawar') [m.x, m.y] = luar(m.x, m.y, 0.2);
  if ((m.j === 'kelelawar' || (m.j === 'celeng' && m.st === 'seruduk')) && dp < b.r + 0.34 && sakit(s) && m.j === 'kelelawar') luka(s, m, 9);
}
function senjata(s, dt) {
  const { p } = s; if (p.duduk <= 0) { const hidup = s.m.filter((m) => !m.mati && m.j !== 'sumbat'); const dekat = (R, tolak) => { let b = null, d = R; for (const m of hidup) { if (tolak?.has(m) || m.mati) continue; const q = H(m.x - p.x, m.y - p.y) - (m.bawa ? 1.2 : 0); if (q < d) { d = q; b = m; } } return b; };
    const kn = ada(s, 'kunyit'); if ((s.cd.kunyit -= dt) <= 0) { const T0 = new Set(); for (let i = 0; i < (kn >= 3 ? 2 : 1); i++) { const m = dekat(6.2, T0); if (!m) break; T0.add(m); const d = H(m.x - p.x, m.y - p.y); s.bot.push({ x0: p.x, y0: p.y, x1: m.x, y1: m.y, m, t: 0, T: 0.22 + d * 0.055, d: kn >= 2 ? 3.1 : 2.4, r: 0.95 + 0.1 * kn }); s.ev.push({ k: 'lempar' }); } s.cd.kunyit = T0.size ? [0, 1.0, 0.9, 0.95][kn] : 0.1; }
    const kt = ada(s, 'kentongan'); if (kt && (s.cd.kentongan -= dt) <= 0) { const R = [0, 3.3, 4.0, 4.3][kt]; s.cd.kentongan = [0, 4.8, 4.4, 3.4][kt]; s.ev.push({ k: 'kentongan', r: R }); for (const m of hidup) { const d = H(m.x - p.x, m.y - p.y); if (d < R) { m.dorX += (m.x - p.x) / (d || 1) * 13; m.dorY += (m.y - p.y) / (d || 1) * 13; if (m.j === 'celeng') { m.st = 'capek'; m.st0 = 0; } luka(s, m, [0, 2.2, 3.4, 3.6][kt]); } } if (punya(s, 0)) for (let i = 0; i < 7; i++) { const a = s.rnd() * 6.283, d = 1.5 + s.rnd() * 4.5, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; s.bot.push({ x0: x + 1, y0: y, x1: x, y1: y, langit: true, t: -s.rnd() * 0.5, T: 0.5, d: 3, r: 1.3 }); } }
    const sl = ada(s, 'selendang'); if (sl && (s.cd.selendang -= dt) <= 0 && dekat(3.2)) { const R = [0, 2.1, 2.2, 2.7][sl], sisi = sl >= 2 ? [p.dir, -p.dir] : [p.dir]; s.cd.selendang = [0, 1.25, 1.2, 1.05][sl]; s.ev.push({ k: 'sabet', r: R, sisi, api: punya(s, 1) }); const d0 = [0, 2.6, 2.8, 4.2][sl] * (punya(s, 1) ? 1.7 : 1); for (const m of hidup) { const dx = m.x - p.x, dy = m.y - p.y; if (H(dx, dy * 1.25) < R + MUSUH[m.j].r && (sisi.length > 1 || dx * p.dir > -0.4)) { luka(s, m, d0); m.dorX += Math.sign(dx || 1) * 3; } } }
    const ob = ada(s, 'obor'); if (ob) { s.api += dt * 2.7; for (let i = 0; i <= ob; i++) { const a = s.api + (i / (ob + 1)) * 6.283, x = p.x + Math.cos(a) * 1.75, y = p.y + Math.sin(a) * 1.75; for (const m of hidup) if (m.api <= 0 && !m.mati && H(m.x - x, m.y - y) < 0.42 + MUSUH[m.j].r) { m.api = 0.45; luka(s, m, 1.9); } } } }
  for (const b of s.bot) { b.t += dt; if (b.m && !b.m.mati) { b.x1 = b.m.x; b.y1 = b.m.y; } if (b.t >= b.T) { b.habis = true; s.ev.push({ k: 'pecah', x: b.x1, y: b.y1, r: b.r }); for (const m of s.m) if (!m.mati && H(m.x - b.x1, m.y - b.y1) < b.r + MUSUH[m.j].r * 0.6) luka(s, m, b.d); } } s.bot = s.bot.filter((b) => !b.habis);
  for (const q of s.batu) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.t > 1.6) q.habis = true; else if (H(q.x - p.x, q.y - p.y) < 0.5 && sakit(s)) q.habis = true; } s.batu = s.batu.filter((q) => !q.habis);
}
function padi(s, dt) {
  const { p } = s; for (const q of s.padi) { q.t += dt; const d = H(p.x - q.x, p.y - q.y); if (d < J.magnet * (1.25 + 0.4 * ada(s, 'kencur')) || q.tarik || q.t > 14) { q.tarik = true; const v = 9 + q.t * 2; q.x += (p.x - q.x) / (d || 1) * Math.min(d, v * dt); q.y += (p.y - q.y) / (d || 1) * Math.min(d, v * dt); if (d < 0.35) { q.habis = true; s.xp += q.n; s.jamu = Math.min(J.botol * J.maks, s.jamu + q.n * 0.5); s.ev.push({ k: 'padi' }); } } } s.padi = s.padi.filter((q) => !q.habis);
  if (s.xp >= butuh(s.lv)) { s.xp -= butuh(s.lv); s.lv++; const q = tawarkan(s); if (q.length) { s.pilih = q; s.ev.push({ k: 'naik' }); } }
}
export const bintang = (s) => (s.fase !== 'menang' ? 0 : 1 + (s.t <= S8.emas ? 1 : 0) + (s.jatuh === 0 ? 1 : 0));
// ---------- bot penguji: lambat = jeda berpikir (detik) ----------
export function botJaga(s, { lambat = 0, pilih = null, tanpaTabrak = false } = {}) {
  const { p } = s, B = (s.B ??= { td: 0, t: -9, o: { x: 0, y: 0 } }); if (s.pilih) ambilKartu(s, pilih ? pilih(s) : s.pilih[Math.floor(s.rnd() * s.pilih.length)]); if (s.t - B.t < lambat) return { ...B.o, td: B.td }; B.t = s.t; let tx = 0, ty = -2, best = -1e9; const b = sumbatKini(s); const usul = (w, x, y) => { if (w > best) { best = w; tx = x; ty = y; } };
  for (const m of s.m) if (m.j === 'tuyul' && m.bawa) { const q = s.titik[m.ke], d = H(m.x - p.x, m.y - p.y), jq = H(m.x - q.x, m.y - q.y); usul(9 - jq * 0.5 - d * 0.6 - (s.ucil.jaga === m.ke ? 1.5 : 0), m.x, m.y); } else if (m.j === 'ketapel') usul(4 - H(m.x - p.x, m.y - p.y) * 0.5, m.x, m.y);
  for (const q of s.titik) if (q.batu > 0 && !q.sumbat) usul(1.5 + q.batu * 1.7 - H(q.x - p.x, q.y - p.y) * 0.35, q.x + (q.i ? -1 : 1) * 1.6, q.y - 1.2); for (const q of s.padi) usul(2.6 - H(q.x - p.x, q.y - p.y), q.x, q.y);
  if (b && !tanpaTabrak) { const d = H(b.x - p.x, b.y - p.y), aman = b.st === 'ancang' || b.st === 'tutup' ? 3.3 : 2.6, a = b.st === 'jalan' ? Math.atan2(-1, b.ke ? -1 : 1) : Math.atan2(p.y - b.y, p.x - b.x); usul(b.st === 'jalan' ? 0 : s.jamu >= J.botol || d < 6 ? 11 : 6, b.x + Math.cos(a) * aman, b.y + Math.sin(a) * aman * 0.9); if (terbuka(b) && b.st0 > 0.12 && s.jamu >= J.botol && d < 4.2 && p.kilat <= 0 && p.pental <= 0 && p.duduk <= 0) { B.td++; B.o = { x: (b.x - p.x) / d, y: (b.y - p.y) / d }; return { ...B.o, td: B.td }; } }
  let ox = tx - p.x, oy = ty - p.y; const L = H(ox, oy); if (L < 0.5) ox = oy = 0; else { ox /= L; oy /= L; }
  for (const m of s.m) { const dx = p.x - m.x, dy = p.y - m.y, d = H(dx, dy) || 1; if (m.j === 'celeng' && (m.st === 'bidik' || m.st === 'seruduk') && d < 7) { const c = m.dx * dy - m.dy * dx; if (Math.abs(c) < 1.4) { ox += -m.dy * Math.sign(c || 1) * 2.5; oy += m.dx * Math.sign(c || 1) * 2.5; } } else if (m.j === 'ketapel' && m.st === 'bidik' && m.st0 > 0.6) { ox += -m.dy * 2; oy += m.dx * 2; } else if (m.j === 'kelelawar' && d < 1.9) { ox += dx / d * 1.3; oy += dy / d * 1.3; } }
  if (b && b.st === 'ancang') { const dx = p.x - b.x, dy = p.y - b.y, d = H(dx, dy) || 1; if (d < 3.1) { ox += dx / d * 3; oy += dy / d * 3; } }
  B.o = { x: ox, y: oy }; return { ...B.o, td: B.td };
}
export function simJaga(seed, opsi = {}, dt = 1 / 30) { let q = seed; const rnd = () => ((q = (q * 1664525 + 1013904223) >>> 0) / 4294967296), s = baru(rnd, opsi.sulit); while (s.fase === 'main') langkah(s, opsi.diam ? (s.pilih && ambilKartu(s, s.pilih[0]), { x: 0, y: 0, td: 0 }) : botJaga(s, opsi), dt); return s; }
