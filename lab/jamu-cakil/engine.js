// Level 12 "Keris Cakil": duel terbang melawan Buto Cakil di atas Naga Wayang. Aturan tanpa gambar, supaya bisa diuji otomatis. Terbangnya sama dengan lab/jamu-naga. Satuan = kira-kira satu meter, y ke atas.
export const K = { v: 8, yb: 1.25, yt: 7.35, naik: 27, turun: -18, vu: 6.0, vd: -6.2, gantiV: 11, dash: 0.55, dashV: 17, lontar: 0.36, kebal: 1.7, padiBotol: 10, maks: 2, padiMeteor: 26, meteor: 2.4, jarak: 9.8, kunci: 0.35, putar: 0.7 };
export const BADAN = [[0.1, 0, 0.6], [1.7, 0.8, 0.52]]; // [dx, dy, jari]: badan di bawah Bu Sari dan kepala naga; ekor tidak pernah kena
export const TEMU = [50, 106, 164], UJUNG = 164;
// k = keris (terbang, berbalik), kk = dua keris, a = semburan Naga Wayang dengan satu celah. Selalu ditutup keris: saat ia menangkapnya, kalungnya terbuka
const POLA = [[['k']], [['k'], ['kk']], [['a', 'k'], ['k', 'k'], ['a', 'kk']]], POLA_S = [[['kk']], [['k', 'k'], ['a', 'kk']], [['a', 'kk'], ['kk', 'k'], ['a', 'a', 'kk']]];
const lay = (n, sulit) => ({ hp: [1, 2, 3][n], pola: (sulit ? POLA_S : POLA)[n], lelah: (sulit ? [2.0, 1.8, 1.6] : [3.2, 2.8, 2.5])[n], bidik: sulit ? 0.9 : 1.1, laju: sulit ? 12.5 : 9.5, putar: sulit ? 0.5 : K.putar, api: sulit ? 7.6 : 6, celah: sulit ? 1.75 : 2.0 });
export function peta(sulit) {
  const padi = [], cincin = [], kelelawar = [], bara = [], susul = [];
  const gel = (x0, n, y, a, f, dx = 1.55) => { for (let i = 0; i < n; i++) padi.push({ x: x0 + i * dx, y: y + a * Math.sin(i * f) }); };
  gel(10, 8, 4.4, 0, 0); gel(26, 9, 4.4, 1.8, 0.5); cincin.push({ x: 43, y: 5.4 }); bara.push({ x: 33, h: 3.2 });
  gel(58, 9, 3.4, 1.3, 0.45); cincin.push({ x: 74, y: 3.2 }, { x: 81, y: 5.4 }); gel(86, 10, 4.6, 1.9, 0.55); bara.push({ x: 69, h: 2.8 }); susul.push({ x: 84 }); kelelawar.push({ x: 97, y: 2.4 });
  gel(114, 9, 5.4, 1.4, 0.6); cincin.push({ x: 130, y: 2.8 }, { x: 137, y: 4.4 }, { x: 144, y: 6.0 }); gel(149, 8, 4.2, 1.8, 0.6); bara.push({ x: 124, h: 3.0 }); susul.push({ x: 116 }, { x: 140 }); kelelawar.push({ x: 153, y: 5.6 });
  if (sulit) { bara.push({ x: 23, h: 2.6 }, { x: 94, h: 5.4 }, { x: 150, h: 2.8 }); kelelawar.push({ x: 40, y: 2.4 }, { x: 78, y: 6.6 }); susul.push({ x: 60 }, { x: 128 }); }
  const u = (a) => a.sort((p, q) => p.x - q.x); u(bara).forEach((b) => { b.f = 0; b.t = 0; }); u(susul).forEach((q) => { q.f = 0; q.t = 0; }); u(kelelawar).forEach((k) => { k.y0 = k.y; });
  return { padi: u(padi), cincin: u(cincin), kelelawar, bara, susul, total: padi.length + cincin.length * 3 + 24 };
}
export function baru({ sulit = false, kendali = 'geser' } = {}) {
  return { sulit, kendali, L: peta(sulit), t: 0, jalan: 0, phase: 'main', p: { x: 0, y: 4.4, vy: 0, ox: 0, kebal: 0, dash: 0, lontar: 0, kena: 0 }, hp: sulit ? 3 : 5, hp0: sulit ? 3 : 5, padi: 0, isi: 0, botol: 1, bara: 0, meteor: 0, meteorN: 0, bola: [], temu: null, nT: 0, kenaN: 0, cepat: 0, ev: [], cin: 0, jamuN: 0, asal: {}, nA: 0 };
}
export const bintang = (s) => (s.phase !== 'menang' ? 0 : 1 + (s.padi >= Math.floor(s.L.total * 0.6) ? 1 : 0) + (s.kenaN <= 1 ? 1 : 0));
export const X = (s) => s.p.x + s.p.ox;
const kena = (s, x, y, r) => BADAN.some(([dx, dy, q]) => Math.hypot(X(s) + dx - x, s.p.y + dy - y) < q + r);
function luka(s, dari) { const p = s.p; if (p.kebal > 0 || s.phase !== 'main') return; s.hp--; s.kenaN++; s.asal[dari] = (s.asal[dari] || 0) + 1; p.kebal = K.kebal; p.kena = 0.5; p.vy *= 0.3; s.ev.push(['luka', dari]); if (s.hp <= 0) { s.phase = 'kalah'; s.it = 0; } }
function dapat(s, x, y) { s.padi++; s.isi++; if (s.meteor <= 0 && s.bara < K.padiMeteor && ++s.bara === K.padiMeteor) s.ev.push(['penuh']); s.ev.push(['padi', x, y]); if (s.isi >= K.padiBotol) { s.isi = 0; if (s.botol < K.maks) { s.botol++; s.ev.push(['botol']); } } }
export function langkah(s, dt, inp) { // inp: naik (ditahan), sasar (tinggi jari, atau null), jamu (baru ditekan)
  s.ev.length = 0; s.t += dt; const p = s.p, L = s.L; if (s.phase !== 'main') { s.it += dt; if (s.phase === 'menang') { s.jalan += K.v * dt; p.y += (4.4 - p.y) * dt * 2; p.ox += (0 - p.ox) * Math.min(1, dt * 3); s.temu.t += dt; } else { p.vy -= 9 * dt; p.y = Math.max(-3, p.y + p.vy * dt); } return s; }
  // naik turun
  if (s.kendali === 'geser' && inp.sasar !== null && inp.sasar !== undefined) p.vy = Math.max(-K.gantiV, Math.min(K.gantiV, (Math.max(K.yb, Math.min(K.yt, inp.sasar)) - p.y) * 9));
  else if (s.kendali === 'geser') p.vy *= Math.exp(-6 * dt);
  else { const a = inp.naik ? K.naik : K.turun; p.vy += (a + (a * p.vy < 0 ? a * 0.55 : 0)) * dt; p.vy = Math.max(K.vd, Math.min(K.vu, p.vy)); }
  // Jamu: melesat; bila layang-layang padam, terkunci ke arahnya
  const b = s.temu;
  if (inp.jamu && p.dash <= 0 && p.lontar <= 0) { if (s.botol > 0) { s.botol--; s.jamuN++; if (b) { p.lontar = K.lontar * 2; p.sampai = false; s.ev.push(['lesat']); } else { p.dash = K.dash; s.ev.push(['lesat']); } } else s.ev.push(['kosong']); }
  // hujan meteor api: jurus Cory. Membersihkan layar dan memadamkan layang-layang, tetapi tetap harus ditabrak
  if (inp.meteor && s.bara >= K.padiMeteor && s.meteor <= 0) { s.bara = 0; s.meteor = K.meteor; s.meteorN++; s.ev.push(['meteor']); }
  if (s.meteor > 0) { s.meteor -= dt; p.kebal = Math.max(p.kebal, 0.3); const u = K.meteor - s.meteor; if (u > 0.5) { for (const o of s.bola) if (!o.mati) { o.mati = 1; s.ev.push(['hantam', o.x, o.y]); } for (const k of L.kelelawar) if (!k.mati && k.x < p.x + 16) { k.mati = 1; s.ev.push(['hantam', k.x, k.y]); dapat(s, k.x, k.y); } for (const q of L.bara) if (q.f < 2 && q.x > p.x - 9 && q.x < p.x + 16) { q.f = 3; s.ev.push(['hantam', q.x, 1]); dapat(s, q.x, 1); } if (b && u > 0.9 && ['siap', 'bidik', 'tarik', 'habis'].includes(b.f)) { b.f = 'lelah'; b.t = 0; b.kunci = null; b.sisa = []; s.ev.push(['hantam', b.x, b.y], ['padam']); } } }
  let vx = K.v;
  if (p.dash > 0) { p.dash -= dt; vx = K.dashV; p.vy *= Math.exp(-5 * dt); }
  if (p.lontar > 0 && b) { const maju = p.lontar > K.lontar; p.lontar -= dt; if (maju && !p.sampai) { p.ox += (K.jarak - 3) / K.lontar * dt; if (b.f === 'lelah') p.vy = (b.y - 0.6 - p.y) * 11; if (X(s) + 1.7 > b.x - 2.9) { p.sampai = true; if (b.f === 'lelah') { b.hp--; b.kena = 0.5; s.ev.push(['tabrak', b.x, b.y, b.hp]); for (let i = 0; i < 4; i++) dapat(s, b.x, b.y); b.t = 0; b.ke++; b.f = b.hp <= 0 ? 'jatuh' : 'goyah'; } else { s.cepat++; s.botol = Math.min(K.maks, s.botol + 1); s.ev.push(['pental', b.x, b.y]); p.vy = b.y > p.y ? -4 : 4; } } } else p.ox += (0 - p.ox) * Math.min(1, dt * 9); if (p.lontar <= 0 && !p.sampai) s.botol = Math.min(K.maks, s.botol + 1); }
  else p.ox += (0 - p.ox) * Math.min(1, dt * 9);
  p.y += p.vy * dt; if (p.y < K.yb) { p.y = K.yb; p.vy = Math.max(0, p.vy); } if (p.y > K.yt) { p.y = K.yt; p.vy = Math.min(0, p.vy); }
  p.kebal = Math.max(0, p.kebal - dt); p.kena = Math.max(0, p.kena - dt); s.jalan += vx * dt; if (!b) p.x += vx * dt;
  // layang-layang api menghadang di tiga tempat; dunia berhenti maju sampai ia tumbang
  if (!s.temu && s.nT < 3 && p.x >= TEMU[s.nT]) { p.x = TEMU[s.nT]; const D = lay(s.nT, s.sulit); s.temu = { n: s.nT, D, hp: D.hp, hp0: D.hp, f: 'datang', t: 0, x: p.x + 17, y: 5.4, ke: 0, sisa: [], kena: 0 }; p.dash = 0; if (s.botol < 1) s.botol = 1; for (const k of L.kelelawar) if (k.x < p.x + 15) k.mati = 1; s.ev.push(['temu', s.nT]); }
  if (s.temu) langkahLayang(s, dt);
  // batu api dari Tuyul Bara di bawah: tanda dulu, lalu melesat ke atas dan jatuh lagi
  for (const q of L.bara) { if (q.f === 0 && !s.temu && q.x - p.x < 12.5 && q.x > p.x) { q.f = 1; q.t = 0; s.ev.push(['tanda', q.x]); } else if (q.f === 1) { q.t += dt; if (q.t > 0.75) { q.f = 2; const g = 13, v = Math.sqrt(2 * g * (q.h + 1)); s.bola.push({ x: q.x, y: -1, vx: 0, vy: v, g, r: 0.27, dunia: 1 }); s.ev.push(['tembak', q.x]); } } }
  for (const o of s.bola) { if (o.keris) { langkahKeris(s, o, dt, b ? 0 : vx); continue; } o.vy -= (o.g || 0) * dt; if (!o.dunia) o.x += o.vx * dt; o.y += o.vy * dt; if (kena(s, o.x, o.y, o.r)) { luka(s, o.dunia ? 'bara' : 'semburan'); o.mati = 1; } if (o.y < -2 || o.x < p.x - 13 || o.y > 12) o.mati = 1; } if (s.bola.some((o) => o.mati)) s.bola = s.bola.filter((o) => !o.mati);
  // keris pemburu: Cakil melemparnya dari belakang selagi dikejar. Tanda di tepi kiri mengikuti, lalu terkunci
  for (const q of L.susul) { if (q.f === 0 && p.x >= q.x && !s.temu) { q.f = 1; q.t = 0; q.y = p.y + 0.35; s.ev.push(['susul']); } else if (q.f === 1) { q.t += dt; if (q.t < 0.55) q.y += (p.y + 0.35 - q.y) * Math.min(1, dt * 8); if (q.t > (s.sulit ? 1.15 : 1.4)) { q.f = 2; s.bola.push({ keris: 1, f: 2, lepas: 1, x: p.x - 9, y: q.y, v: s.sulit ? 13 : 10.5, r: 0.2, t: 0 }); s.ev.push(['tembak', q.x]); } } }
  for (const k of L.kelelawar) { if (k.mati) continue; if (k.x < p.x + 16 && !s.temu) k.x -= 1.8 * dt; k.y = k.y0 + 0.5 * Math.sin(s.t * 2.6 + k.x * 0.4); if (Math.abs(k.x - p.x) < 5 && kena(s, k.x, k.y, 0.28)) { if (p.dash > 0) { k.mati = 1; s.ev.push(['usir', k.x, k.y]); dapat(s, k.x, k.y); } else if (p.kebal <= 0) { luka(s, 'kelelawar'); k.mati = 1; } } }
  for (const q of L.padi) if (!q.ambil && Math.abs(q.x - p.x) < 4 && kena(s, q.x, q.y, p.dash > 0 ? 1.3 : s.sulit ? 0.6 : 0.95)) { q.ambil = 1; dapat(s, q.x, q.y); }
  for (const c of L.cincin) if (!c.f && X(s) + 0.6 >= c.x) { c.f = Math.abs(p.y + 0.35 - c.y) < (s.sulit ? 1.45 : 1.8) ? 1 : 2; if (c.f === 1) { s.cin++; s.ev.push(['cincin', c.x, c.y, s.cin]); for (let i = 0; i < 3; i++) dapat(s, c.x, c.y); } }
  return s;
}
export const JARAK2 = 3.4; const pasangan = (y) => y + (y > (K.yb + K.yt) / 2 + 0.35 ? -JARAK2 : JARAK2); // dua keris berjajar: selalu ada jalan di tengah, di atas, atau di bawah
function langkahKeris(s, o, dt, maju) { // f 0 pergi, 1 memutar (garis pulangnya sudah terlihat), 2 pulang
  const p = s.p, b = s.temu; o.t += dt; if (o.f === 0) { o.x -= o.v * dt; o.y += (o.y1 - o.y) * Math.min(1, dt * 9); if (o.x < p.x - 6.2) { o.f = 1; o.t = 0; o.y2 = Math.max(K.yb, Math.min(K.yt, p.y)) + 0.35; if (o.ke) o.y2 = pasangan(o.y2); s.ev.push(['putar']); } } else if (o.f === 1) { o.y += (o.y2 - o.y) * Math.min(1, dt * 7); o.x -= 1.5 * dt; if (o.t > o.jeda) { o.f = 2; o.y = o.y2; s.ev.push(['tembak', o.x]); } } else { o.x += (o.v + maju) * dt; if (!o.lepas && b && o.x > b.x - 1) { o.mati = 1; s.ev.push(['tangkap', b.x, b.y]); } if (o.x > p.x + 17) o.mati = 1; }
  if (o.f !== 1 && !o.mati && kena(s, o.x, o.y, o.r)) luka(s, o.lepas ? 'susul' : o.f ? 'pulang' : 'keris'); }
export const celahKe = (s, b) => Math.max(K.yb + 0.3, Math.min(K.yt - 0.5, s.p.y + [2.1, -2.3, 1.5, -1.6, 2.4][s.nA % 5] * (s.p.y > 5.4 ? -Math.sign([2.1, -2.3, 1.5, -1.6, 2.4][s.nA % 5]) : s.p.y < 3 ? Math.sign([2.1, -2.3, 1.5, -1.6, 2.4][s.nA % 5]) : 1)));
function langkahLayang(s, dt) {
  const b = s.temu, p = s.p, x0 = p.x + K.jarak, D = b.D; b.t += dt; b.kena = Math.max(0, b.kena - dt); const ganti = (f, e) => { b.f = f; b.t = 0; if (e) s.ev.push(e); };
  if (b.f === 'datang') { b.x += (x0 - b.x) * Math.min(1, dt * 3.2); b.y = 4.8 + 0.5 * Math.sin(b.t * 2); if (b.t > 1.9) ganti('siap'); return; }
  if (b.f === 'jatuh') { if (b.n === 2) { s.phase = 'menang'; s.it = 0; s.nT = 3; p.lontar = 0; s.bola = []; b.t = 0; s.ev.push(['bebas', 3], ['menang']); return; } b.x += (3 + b.t * 14) * dt; b.y += (1 + b.t * 3) * dt; if (b.t > 1.3) { s.temu = null; s.nT++; p.lontar = 0; s.ev.push(['bebas', s.nT]); if (!s.sulit && s.hp < s.hp0) { s.hp++; s.ev.push(['sembuh']); } } return; }
  b.x += (x0 - b.x) * Math.min(1, dt * 5); if (s.botol < 1 && p.lontar <= 0) { b.isi = (b.isi || 0) + dt; if (b.isi > 0.7) { s.botol = 1; b.isi = 0; s.ev.push(['botol']); } } else b.isi = 0; // tidak pernah buntu tanpa Jamu
  const ayun = 4.25 + 1.1 * Math.sin(s.t * 1.3), diam = !s.bola.some((o) => !o.dunia);
  if (b.f === 'goyah') { b.y += (ayun - b.y) * Math.min(1, dt * 2); if (b.t > 0.7) ganti('siap'); return; }
  if (b.f === 'siap') { b.y += (ayun - b.y) * Math.min(1, dt * 3); if (!b.sisa.length) b.sisa = [...D.pola[b.ke % D.pola.length]]; if (b.t > 0.6 && diam && p.lontar <= 0) { b.a = b.sisa.shift(); if (b.a === 'a') { b.celah = celahKe(s, b); s.nA++; ganti('tarik', ['tarik']); } else ganti('bidik', ['bidik']); } }
  else if (b.f === 'bidik') { b.y += Math.cos(s.t * 1.3) * 0.3 * dt; if (!b.kunci && b.t > D.bidik - K.kunci) { const y = Math.max(K.yb, Math.min(K.yt, p.y)) + 0.35; b.kunci = { y, L: b.a === 'kk' ? [y, pasangan(y)] : [y] }; } if (b.t >= D.bidik) { b.kunci.L.forEach((y1, i) => s.bola.push({ keris: 1, ke: i, f: 0, x: b.x - 1.4, y: b.y + 1.6, y1, v: D.laju, jeda: D.putar, r: 0.2, t: 0 })); s.ev.push(['tembak', b.x]); b.kunci = null; ganti('habis'); } }
  else if (b.f === 'tarik') { b.y += (4.2 - b.y) * Math.min(1, dt * 4); if (b.t >= 1.15) { for (let y = -0.4; y < 9.2; y += 0.92) if (Math.abs(y - b.celah - 0.36) > D.celah) s.bola.push({ x: b.x - 2.6, y, vx: -D.api, vy: 0, r: 0.27, pagar: 1 }); s.ev.push(['sembur', b.x - 2.6, b.y]); ganti('habis'); } }
  else if (b.f === 'habis') { b.y += (ayun - b.y) * Math.min(1, dt * 1.6); const luar = s.bola.some((o) => o.keris || (!o.dunia && o.x > p.x - 1.2)); if (b.t > 0.3 && !luar) { if (b.sisa.length) ganti('siap'); else ganti('lelah', ['padam']); } }
  else if (b.f === 'lelah') { b.y += (4.4 - b.y) * Math.min(1, dt * 2.5); if (b.t > D.lelah && p.lontar <= 0) { b.ke++; b.sisa = []; ganti('siap', ['nyala']); } }
}
// ---------- pemain tiruan ----------
export function bot(s, q = {}) { // q.jeda = lama menunggu antarkeputusan (detik); q.ceroboh = peluang salah menilai
  const jeda = q.jeda ?? 0.15, r = q.acak || Math.random; q.t = (q.t ?? 0) - 1 / 60; const p = s.p, b = s.temu; let jamu = false;
  if (q.t <= 0) { q.t = jeda * (0.7 + 0.6 * r()); let best = 1e9, by = p.y; const lalai = r() < (q.ceroboh || 0);
    for (let y = K.yb; y <= K.yt; y += 0.45) { let c = Math.abs(y - p.y) * 0.25 + Math.abs(y - 4.3) * 0.05; if (!lalai) for (let u = 0; u <= 1.3; u += 0.07) { const yy = p.y + (y - p.y) * (1 - Math.exp(-8 * u)), xx = p.x + (b ? 0 : K.v * u); for (const o of s.bola) { const ox = o.keris ? o.x + ((o.f ? 1 : -1) * o.v + (b ? 0 : K.v)) * Math.max(0, u - (o.f === 1 ? o.jeda - o.t : 0)) : o.x + (o.dunia ? 0 : o.vx * u), oy = o.keris ? (o.f === 1 ? o.y2 : o.f ? o.y : o.y1) : o.y + o.vy * u - 0.5 * (o.g || 0) * u * u; for (const [dx, dy, R] of BADAN) if (Math.hypot(xx + dx - ox, yy + dy - oy) < R + o.r + 0.3) c += 6; } for (const k of s.L.kelelawar) if (!k.mati) for (const [dx, dy, R] of BADAN) if (Math.hypot(xx + dx - (k.x - 1.8 * u), yy + dy - k.y) < R + 0.75) c += 6; for (const w of s.L.bara) if (w.f === 1 && Math.abs(xx + 0.9 - w.x) < 1.6) c += Math.max(0, w.h + 1.2 - yy) * 0.8; }
      for (const q of s.L.susul) if (q.f === 1 && q.t > 0.55) c += Math.max(0, 1.9 - Math.abs(y - q.y + 0.35)) * 4; if (b?.f === 'tarik') c += Math.abs(y - b.celah) * 5; if (b?.kunci) c += b.kunci.L.reduce((n, k) => n + Math.max(0, 1.75 - Math.abs(y - k + 0.35)) * 6, 0); if (b?.f === 'lelah') c += Math.abs(y - b.y + 0.6) * 0.8; for (const g of s.L.padi) if (!g.ambil && g.x > p.x + 1 && g.x < p.x + 9 && !b) { c += Math.abs(y - g.y + 0.3) * 0.5; break; } for (const g of s.L.cincin) if (!g.f && g.x > p.x && g.x < p.x + 9 && !b) { c += Math.abs(y - g.y + 0.35) * 0.4; break; } if (c < best) { best = c; by = y; } }
    q.y = by; if (b?.f === 'lelah' && b.t > jeda + 0.1 && s.botol > 0) jamu = r() < 0.8; else if (b && b.f === 'siap' && r() < (q.ceroboh || 0) * 0.3) jamu = true; }
  return { meteor: !q.tanpaMeteor && s.bara >= K.padiMeteor && (b ? b.f === 'bidik' : s.bola.length > 0) && r() < 0.1, naik: p.y + p.vy * 0.14 < (q.y ?? 4.4), sasar: s.kendali === 'geser' ? q.y ?? 4.4 : null, jamu };
}
export function mainkan(o, q) { const s = baru(o); for (let i = 0; i < 60 * 200 && (s.phase === 'main'); i++) langkah(s, 1 / 60, bot(s, q)); return s; }
