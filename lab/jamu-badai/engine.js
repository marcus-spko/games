// Level 13 "Malam Badai": menjaga Naga Wayang yang terluka dari Raja Kelelawar di atas Naga Awan. Aturan tanpa gambar, supaya bisa diuji otomatis.
// Kebalikan Level 12: dulu garis dihindari, sekarang Cory harus berada di ketinggian musuh. Semburannya keluar sendiri. Satuan = kira-kira satu meter, y ke atas, Cory di x = 0.
export const K = { yb: 1.25, yt: 7.35, gantiV: 12, dash: 0.55, jauh: 7.5, lontar: 0.36, napas: 0.34, laju: 17, moncong: [2.5, 0.72], padiBotol: 7, maks: 2, padiMeteor: 20, meteor: 2.4, sarang: [-4.4, 2.5], jarak: 9.8, awan: [6.5, 4.7, 3.0], tinggi: [5.5, 4.2, 2.9], pas: 1.15, setrum: 0.9, sampai: -3.1 };
export const JENIS = { kecil: { hp: 1, v: 3.1, r: 0.5, padi: 1 }, besar: { hp: 4, v: 1.9, r: 0.85, padi: 3 }, kilat: { hp: 1, v: 8.5, r: 0.5, padi: 2 }, layang: { hp: 1, v: 1.7, r: 0.95, padi: 3 } };
const B = (t, j, y) => ({ t, j, y });
// tiga gelombang; layang-layang api kebal semburan dan hanya bisa ditabrak dengan Jamu
const GELOMBANG = [
  [B(1, 'kecil', 4.6), B(3.4, 'kecil', 6.2), B(5.4, 'kecil', 3), B(7.4, 'kecil', 5), B(8.3, 'kecil', 5), B(10.4, 'kecil', 2.4), B(12, 'kecil', 6.6), B(13.4, 'kecil', 4.2)],
  [B(0.6, 'kecil', 5.8), B(1.5, 'kecil', 5.8), B(3.2, 'besar', 3.4), B(6.6, 'kecil', 6.6), B(7.8, 'layang', 4.6), B(10.6, 'kecil', 2.6), B(11.6, 'kecil', 3.4), B(13, 'besar', 5.8), B(16.4, 'kecil', 3), B(17.4, 'kecil', 4)],
  [B(0.6, 'kilat', 4.4), B(3, 'kecil', 6.4), B(4, 'kecil', 5.4), B(5.8, 'kilat', 2.6), B(7.6, 'besar', 5), B(10.8, 'layang', 3.2), B(13.2, 'kilat', 6.4), B(15, 'kecil', 4.6), B(15.8, 'kecil', 3.8), B(16.6, 'kecil', 3), B(18, 'kilat', 6.8), B(19.4, 'besar', 2.6), B(20.4, 'kecil', 6.4)]];
const TAMBAH = [[B(2.2, 'kecil', 2.4), B(6.4, 'kecil', 6.8), B(9.4, 'kilat', 6.6), B(11.2, 'besar', 5.4)], [B(2.4, 'kecil', 2.2), B(5, 'kilat', 6.4), B(9.4, 'kecil', 6.8), B(12.2, 'kecil', 6.4), B(15, 'kilat', 2.4)], [B(2, 'besar', 2.6), B(6.8, 'kecil', 6.8), B(9.2, 'kilat', 6.8), B(12, 'kecil', 5.6), B(14.2, 'kecil', 2.2), B(17.4, 'kilat', 3.4), B(21.4, 'layang', 4.8)]];
const lay = (n, sulit) => ({ hp: [1, 2, 3][n], hilang: (sulit ? [1.1, 1.0, 0.9] : [1.5, 1.4, 1.3])[n], pindah: sulit ? n + 1 : n, isi: (sulit ? [2.0, 1.7, 1.5] : [3.4, 2.9, 2.6])[n], bola: sulit ? 6 : 4.2, hpBola: sulit ? 5 : 4, anak: (sulit ? [1, 2, 3] : [0, 1, 2])[n] });
export function baru({ sulit = false } = {}) {
  return { sulit, t: 0, jalan: 0, phase: 'main', p: { x: 0, y: 4.4, vy: 0, ox: 0, dash: 0, lontar: 0, setrum: 0, api: 0 }, hp: sulit ? 3 : 5, hp0: sulit ? 3 : 5, padi: 0, isi: 0, botol: 1, bara: 0, meteor: 0, meteorN: 0, n: 0, nT: 0, gt: -2.2, antre: susun(0, sulit), musuh: [], peluru: [], bola: [], temu: null, ev: [], jamuN: 0, cepat: 0, kenaN: 0, asal: {}, tumpas: 0, lewat: 0, sarangT: 0, acak: 7, total: GELOMBANG.flat().concat(sulit ? TAMBAH.flat() : []).reduce((a, q) => a + JENIS[q.j].padi, 24) };
}
const cepat = (s) => (s.sulit ? 1.9 : 1.5) + 0.06 * s.nT;
const susun = (n, sulit) => [...GELOMBANG[n], ...(sulit ? TAMBAH[n] : [])].sort((a, b) => a.t - b.t).map((q) => ({ ...q, t: q.t * (sulit ? 0.6 : 0.7) }));
const rnd = (s) => ((s.acak = (s.acak * 48271) % 2147483647) / 2147483647);
export const bintang = (s) => (s.phase !== 'menang' ? 0 : 1 + (s.padi >= Math.floor(s.total * 0.75) ? 1 : 0) + (s.hp >= s.hp0 - 1 ? 1 : 0));
export const X = (s) => s.p.x + s.p.ox;
export const moncong = (s) => [X(s) + K.moncong[0], s.p.y + K.moncong[1]];
function kenaSarang(s, dari, x, y) { if (s.phase !== 'main') return; s.hp--; s.kenaN++; s.sarangT = 1.2; s.asal[dari] = (s.asal[dari] || 0) + 1; s.ev.push(['sarang', x, y, dari]); if (s.hp <= 0) { s.phase = 'kalah'; s.it = 0; } }
function dapat(s, x, y, n = 1) { s.padi += n; for (let i = 0; i < n; i++) { s.isi++; if (s.meteor <= 0 && s.bara < K.padiMeteor && ++s.bara === K.padiMeteor) s.ev.push(['penuh']); if (s.isi >= K.padiBotol) { s.isi = 0; if (s.botol < K.maks) { s.botol++; s.ev.push(['botol']); } } } s.ev.push(['padi', x, y, n]); }
function tumpas(s, m, cara) { m.mati = 1; s.tumpas++; s.ev.push(['tumpas', m.x, m.y, m.j, cara]); dapat(s, m.x, m.y, JENIS[m.j].padi); }
const lahir = (s, j, y, x = 15.5) => s.musuh.push({ j, x, y, y0: y, hp: JENIS[j].hp, t: 0, f: j === 'kilat' ? 0 : 1, kena: 0, k: rnd(s) * 6 });
export function langkah(s, dt, inp) { // inp: sasar (tinggi jari atau null), jamu, meteor (baru ditekan)
  s.ev.length = 0; s.t += dt; s.jalan += 2.2 * dt; const p = s.p; if (s.phase !== 'main') { s.it += dt; if (s.phase === 'menang') { p.y += (4.6 - p.y) * dt * 2; p.ox += -p.ox * Math.min(1, dt * 3); } s.peluru.length = 0; return s; }
  p.setrum = Math.max(0, p.setrum - dt); s.sarangT = Math.max(0, s.sarangT - dt);
  if (p.setrum > 0) p.vy += (-1.5 - p.vy) * Math.min(1, dt * 6); else if (inp.sasar !== null && inp.sasar !== undefined) p.vy = Math.max(-K.gantiV, Math.min(K.gantiV, (Math.max(K.yb, Math.min(K.yt, inp.sasar)) - p.y) * 9)); else p.vy *= Math.exp(-6 * dt);
  const b = s.temu;
  if (inp.jamu && p.dash <= 0 && p.lontar <= 0 && p.setrum <= 0) { if (s.botol > 0) { s.botol--; s.jamuN++; s.ev.push(['lesat']); if (b && b.f === 'isi' && Math.abs(b.y - 0.6 - p.y) < K.pas) { p.lontar = K.lontar * 2; p.sampai = false; } else { p.dash = K.dash; if (b) { s.cepat++; if (b.f === 'isi') s.ev.push(['meleset']); } } } else s.ev.push(['kosong']); }
  if (inp.meteor && s.bara >= K.padiMeteor && s.meteor <= 0) { s.bara = 0; s.meteor = K.meteor; s.meteorN++; s.ev.push(['meteor']); }
  if (s.meteor > 0) { s.meteor -= dt; if (K.meteor - s.meteor > 0.5) { for (const m of s.musuh) if (!m.mati && m.x < 13) tumpas(s, m, 'meteor'); for (const o of s.bola) if (!o.mati) { o.mati = 1; s.ev.push(['pecah', o.x, o.y]); } } }
  // gerak maju: melesat (kebal dan menabrak apa saja) atau mengunci ke kalung
  if (p.lontar > 0 && b) { const maju = p.lontar > K.lontar; p.lontar -= dt; if (maju && !p.sampai) { p.ox += (K.jarak - 3) / K.lontar * dt; p.vy = (b.y - 0.6 - p.y) * 11; if (X(s) + 1.7 > b.x - 2.9) { p.sampai = true; b.hp--; b.kena = 0.5; b.t = 0; b.ke++; b.f = b.hp <= 0 ? 'jatuh' : 'goyah'; s.ev.push(['tabrak', b.x, b.y, b.hp]); dapat(s, b.x, b.y, 4); } } else p.ox += -p.ox * Math.min(1, dt * 9); }
  else if (p.dash > 0) { p.dash -= dt; p.vy *= Math.exp(-5 * dt); const u = 1 - Math.max(0, p.dash) / K.dash; p.ox = K.jauh * Math.sin(Math.PI * Math.min(1, u)); }
  else p.ox += -p.ox * Math.min(1, dt * 9);
  p.y += p.vy * dt; if (p.y < K.yb) { p.y = K.yb; p.vy = Math.max(0, p.vy); } if (p.y > K.yt) { p.y = K.yt; p.vy = Math.min(0, p.vy); }
  // semburan keluar sendiri
  p.api -= dt; if (p.api <= 0 && p.setrum <= 0 && p.dash <= 0 && p.lontar <= 0) { p.api = K.napas; const [x, y] = moncong(s); s.peluru.push({ x, y }); s.ev.push(['semburC', x, y]); }
  for (const q of s.peluru) { q.x += K.laju * dt; if (q.x > 16) q.mati = 1; }
  // tidak pernah buntu tanpa Jamu: Ucil melempar sebotol bila ada yang hanya bisa ditabrak
  if (s.botol < 1 && p.lontar <= 0 && p.dash <= 0 && (b || s.musuh.some((m) => m.j === 'layang'))) { s.ucil = (s.ucil || 0) + dt; if (s.ucil > 0.7) { s.botol = 1; s.ucil = 0; s.ev.push(['botol']); } } else s.ucil = 0;
  gelombang(s, dt); for (const m of s.musuh) langkahMusuh(s, m, dt); for (const o of s.bola) langkahBola(s, o, dt); if (s.temu) langkahRaja(s, dt);
  for (const a of ['musuh', 'peluru', 'bola']) if (s[a].some((q) => q.mati)) s[a] = s[a].filter((q) => !q.mati);
  return s;
}
function gelombang(s, dt) { if (s.temu || s.nT >= 3) return; s.gt += dt; while (s.antre.length && s.gt >= s.antre[0].t) { const q = s.antre.shift(); lahir(s, q.j, q.y); s.ev.push(['lahir', q.j, q.y]); }
  if (!s.antre.length && !s.musuh.length) { const D = lay(s.nT, s.sulit); s.temu = { n: s.nT, D, hp: D.hp, hp0: D.hp, f: 'datang', t: 0, x: 17, y: 5, ke: 0, kena: 0, awan: 1, sisa: 0 }; if (s.botol < 1) s.botol = 1; s.ev.push(['temu', s.nT]); } }
const badanKena = (s, x, y, r) => Math.hypot(X(s) + 0.1 - x, s.p.y - y) < 0.6 + r || Math.hypot(X(s) + 1.7 - x, s.p.y + 0.8 - y) < 0.52 + r;
function langkahMusuh(s, m, dt) { const J = JENIS[m.j], p = s.p, [sx, sy] = K.sarang; m.t += dt; m.kena = Math.max(0, m.kena - dt); if (m.mati) return;
  if (m.f === 0) { m.x = 11.5; if (m.t > (s.sulit ? 0.9 : 1.3)) { m.f = 1; m.x = 15.5; s.ev.push(['sambar', m.y]); } return; } // kelelawar kilat: garisnya tampak dulu
  m.x -= J.v * cepat(s) * dt; const dk = Math.max(0, Math.min(1, (1.5 - m.x) / 5)); m.y = m.y0 + (sy + 0.3 - m.y0) * dk * dk * (3 - 2 * dk) + (m.j === 'kecil' ? 0.35 * Math.sin(m.t * 2.6 + m.k) : m.j === 'layang' ? 0.3 * Math.sin(m.t * 1.6) : 0) * (1 - dk);
  for (const q of s.peluru) if (!q.mati && Math.abs(q.x - m.x) < J.r + 0.35 && Math.abs(q.y - m.y) < J.r + 0.25) { q.mati = 1; if (m.j === 'layang') { s.ev.push(['tahan', m.x - 0.6, q.y]); continue; } m.hp--; m.kena = 0.12; s.ev.push(['kena', q.x, q.y]); if (m.hp <= 0) { tumpas(s, m, 'api'); return; } }
  if (badanKena(s, m.x, m.y, J.r * 0.7)) { if (p.dash > 0 || p.lontar > 0) { tumpas(s, m, 'jamu'); return; } if (m.j === 'kecil' || m.j === 'kilat') { tumpas(s, m, 'badan'); return; } }
  if (m.x < K.sampai) { m.mati = 1; s.lewat++; kenaSarang(s, m.j, m.x, m.y); } }
// bola badai: kalau kalungnya tidak sempat ditabrak. Masih bisa dipadamkan dengan semburan; bila menyentuh Cory ia tersetrum sebentar dan bolanya pecah
function langkahBola(s, o, dt) { if (o.mati) return; o.t += dt; const [sx, sy] = K.sarang, d = Math.hypot(sx + 0.8 - o.x, sy + 0.3 - o.y) || 1; o.x += (sx + 0.8 - o.x) / d * o.v * dt; o.y += (sy + 0.3 - o.y) / d * o.v * dt; o.kena = Math.max(0, (o.kena || 0) - dt);
  for (const q of s.peluru) if (!q.mati && Math.hypot(q.x - o.x, q.y - o.y) < 0.95) { q.mati = 1; o.hp--; o.kena = 0.12; s.ev.push(['kena', q.x, q.y]); if (o.hp <= 0) { o.mati = 1; s.ev.push(['pecah', o.x, o.y]); dapat(s, o.x, o.y, 2); return; } }
  if (badanKena(s, o.x, o.y, 0.5)) { o.mati = 1; s.ev.push(['pecah', o.x, o.y]); if (s.p.dash <= 0 && s.p.lontar <= 0) { s.p.setrum = K.setrum; s.ev.push(['setrum']); } return; }
  if (o.x < K.sampai) { o.mati = 1; kenaSarang(s, 'bola', o.x, o.y); } }
function langkahRaja(s, dt) { const b = s.temu, D = b.D, p = s.p; b.t += dt; b.kena = Math.max(0, b.kena - dt); const ganti = (f, e) => { b.f = f; b.t = 0; if (e) s.ev.push(e); };
  if (b.f === 'datang') { b.x += (K.jarak + 0.6 - b.x) * Math.min(1, dt * 2.4); b.y = 4.9 + 0.5 * Math.sin(b.t * 2.2); if (b.t > 2.6) ganti('masuk', ['masuk']); return; }
  if (b.f === 'goyah') { b.x += (K.jarak + 1.5 - b.x) * Math.min(1, dt * 3); if (b.t > 0.7) ganti('masuk', ['masuk']); return; }
  if (b.f === 'jatuh') { if (b.n === 2) { s.phase = 'menang'; s.it = 0; s.nT = 3; p.lontar = 0; s.bola = []; s.musuh = []; b.t = 0; s.ev.push(['bebas', 3], ['menang']); return; } b.x += (3 + b.t * 14) * dt; b.y += (1 + b.t * 3) * dt; if (b.t > 1.3) { s.temu = null; s.nT++; s.n = s.nT; s.gt = -2.2; s.antre = susun(s.nT, s.sulit); p.lontar = 0; if (!s.sulit && s.hp < s.hp0) { s.hp++; s.ev.push(['sembuh']); } s.ev.push(['bebas', s.nT]); } return; }
  if (b.f === 'masuk') { b.x += (K.jarak + 7 - b.x) * Math.min(1, dt * 3); if (b.t > 0.8) { b.sisa = D.pindah; pilih(s, b); ganti('hilang', ['mata', b.awan]); for (let i = 0; i < Math.min(5, D.anak + Math.floor(b.ke / 3)); i++) lahir(s, 'kecil', K.awan[(b.awan + 1 + i) % 3] + 0.3, 13 + i * 2.2); } }
  // bersembunyi: hanya mata merah yang tampak di salah satu dari tiga awan
  else if (b.f === 'hilang') { if (b.t > D.hilang) { if (b.sisa > 0) { b.sisa--; pilih(s, b); b.t = D.hilang * 0.35; s.ev.push(['mata', b.awan]); } else { b.y = K.tinggi[b.awan]; b.x = K.jarak + 3.5; ganti('isi', ['isi', b.awan]); } } }
  else if (b.f === 'isi') { b.x += (K.jarak - b.x) * Math.min(1, dt * 7); b.y += (K.tinggi[b.awan] - b.y) * Math.min(1, dt * 3); if (b.t > D.isi && p.lontar <= 0) { s.bola.push({ x: b.x - 1.2, y: b.y + 2.2, v: D.bola, hp: D.hpBola, hp0: D.hpBola, t: 0 }); ganti('lempar', ['lempar', b.x, b.y]); } }
  else if (b.f === 'lempar') { if (b.t > 1.1 && !s.bola.length) { b.ke++; ganti('masuk', ['masuk']); } } }
function pilih(s, b) { const k = [0, 1, 2].filter((i) => i !== b.awan); b.awan = k[Math.floor(rnd(s) * 2)]; }
// ---------- pemain tiruan: ceroboh 0..1, jeda = lama berpikir ----------
export function bot(s, q = {}) { const p = s.p, o = { sasar: q.y ?? 4.4, jamu: false, meteor: false }, A = q.acak || Math.random, b = s.temu; q.t = (q.t ?? 0) - 1 / 60; if (q.t > 0) return o; q.t = (q.jeda ?? 0.2) * (0.6 + 0.8 * A());
  const C = q.ceroboh || 0, my = K.moncong[1]; let y = null, best = 99;
  for (const m of s.musuh) { const J = JENIS[m.j]; if (m.x < -1.2) continue; const w = m.j === 'kilat' ? -4 : (m.x + 4) / J.v + (m.j === 'layang' ? 1.5 : 0) + (m.j === 'besar' ? -1.2 : 0); if (w < best) { best = w; y = m.y0 * 0.5 + m.y * 0.5 - (m.j === 'layang' ? 0.5 : my); if (m.j === 'layang') { q.L = m; } else q.L = null; } }
  for (const z of s.bola) if ((z.x + 4) / z.v < best) { best = (z.x + 4) / z.v; y = z.y - my; if (z.x < 4.5) y = z.y - my; q.L = null; }
  if (b && (b.f === 'isi' || (b.f === 'hilang' && best > 3.2))) { y = K.tinggi[b.awan] - 0.6; q.L = null; if (b.f === 'isi' && Math.abs(b.y - 0.6 - p.y) < 0.9 && b.t > 0.25 + C * 1.2 * A()) o.jamu = true; }
  if (s.botol > 0 && s.musuh.some((m) => m.j === 'layang' && m.x < 8 && m.x > 0 && Math.abs(m.y - 0.4 - p.y) < 0.95)) o.jamu = true;
  if (!q.tanpaMeteor && s.bara >= K.padiMeteor && s.musuh.filter((m) => m.x < 12).length >= 3) o.meteor = true;
  if (y !== null) q.y = Math.max(K.yb, Math.min(K.yt, y + (A() - 0.5) * 2 * C * 1.6)); if (A() < C * 0.18) q.y = K.yb + A() * 6; o.sasar = q.y ?? 4.4; return o; }
export function mainkan(o = {}, q = {}, max = 300) { const s = baru(o); const c = { ...q }; if (q.acak) s.acak = 1 + Math.floor(q.acak() * 2e9); while (s.phase === 'main' && s.t < max) langkah(s, 1 / 60, bot(s, c)); return s; }
