// Uji terbang Bab 3: aturan main tanpa gambar, supaya bisa diuji otomatis. Satuan = kira-kira satu meter, y ke atas.
export const K = { v: 8, yb: 1.25, yt: 7.35, naik: 27, turun: -18, vu: 6.0, vd: -6.2, gantiV: 11, dash: 0.55, dashV: 17, lontar: 0.36, kebal: 1.7, padiBotol: 10, maks: 2, padiMeteor: 20, meteor: 2.4, jarak: 7.6, kunci: 0.3 };
export const BADAN = [[0.1, 0, 0.6], [1.7, 0.8, 0.52]]; // [dx, dy, jari]: badan di bawah Bu Sari dan kepala naga; ekor tidak pernah kena
export const TEMU = [56, 122, 190], UJUNG = 214;
const lay = (n, sulit) => ({ hp: [1, 2, 2][n], tembak: (sulit ? [3, 4, 5] : [1, 2, 3])[n], lelah: (sulit ? [2.1, 1.8, 1.6] : [3.4, 3.0, 2.7])[n], bidik: sulit ? 0.85 : 1.05, laju: sulit ? 10.5 : 7.2 });
export function peta(sulit) {
  const padi = [], cincin = [], kelelawar = [], bara = [];
  const gel = (x0, n, y, a, f, dx = 1.55) => { for (let i = 0; i < n; i++) padi.push({ x: x0 + i * dx, y: y + a * Math.sin(i * f) }); };
  gel(10, 8, 4.4, 0, 0); gel(25, 11, 4.4, 1.9, 0.5); cincin.push({ x: 45, y: 5.4 }); gel(47, 3, 5.2, 0, 0);
  bara.push({ x: 34, h: 3.4 });
  gel(64, 10, 3.2, 1.3, 0.45); cincin.push({ x: 82, y: 3.2 }, { x: 90, y: 5.6 }); gel(97, 12, 4.6, 2.0, 0.55);
  bara.push({ x: 75, h: 2.6 }, { x: 107, h: 2.8 }); kelelawar.push({ x: 101, y: 2.2 });
  gel(130, 9, 5.6, 1.4, 0.6); cincin.push({ x: 146, y: 2.8 }, { x: 153, y: 4.4 }, { x: 160, y: 6.0 }); gel(166, 12, 4.2, 2.2, 0.6);
  bara.push({ x: 138, h: 3.0 }, { x: 156, h: 2.6 }, { x: 172, h: 5.6 }); kelelawar.push({ x: 164, y: 2.6 });
  gel(198, 8, 4.6, 0, 0); cincin.push({ x: 200, y: 4.6 }, { x: 206, y: 4.6 });
  if (sulit) { bara.push({ x: 24, h: 2.6 }, { x: 92, h: 2.6 }, { x: 147, h: 5.8 }, { x: 181, h: 2.8 }); kelelawar.push({ x: 42, y: 2.4 }, { x: 86, y: 6.4 }, { x: 113, y: 6.0 }); }
  const u = (a) => a.sort((p, q) => p.x - q.x); u(bara).forEach((b) => { b.f = 0; b.t = 0; }); u(kelelawar).forEach((k) => { k.y0 = k.y; });
  return { padi: u(padi), cincin: u(cincin), kelelawar, bara, total: padi.length + cincin.length * 3 + 20 };
}
export function baru({ sulit = false, kendali = 'geser' } = {}) {
  return { sulit, kendali, L: peta(sulit), t: 0, jalan: 0, phase: 'main', p: { x: 0, y: 4.4, vy: 0, ox: 0, kebal: 0, dash: 0, lontar: 0, kena: 0 }, hp: sulit ? 3 : 5, hp0: sulit ? 3 : 5, padi: 0, isi: 0, botol: 1, bara: 0, meteor: 0, meteorN: 0, bola: [], temu: null, nT: 0, kenaN: 0, cepat: 0, ev: [], cin: 0, jamuN: 0 };
}
export const bintang = (s) => (s.phase !== 'menang' ? 0 : 1 + (s.padi >= Math.floor(s.L.total * 0.6) ? 1 : 0) + (s.kenaN <= 1 ? 1 : 0));
export const X = (s) => s.p.x + s.p.ox;
const kena = (s, x, y, r) => BADAN.some(([dx, dy, q]) => Math.hypot(X(s) + dx - x, s.p.y + dy - y) < q + r);
function luka(s, dari) { const p = s.p; if (p.kebal > 0 || s.phase !== 'main') return; s.hp--; s.kenaN++; p.kebal = K.kebal; p.kena = 0.5; p.vy *= 0.3; s.ev.push(['luka', dari]); if (s.hp <= 0) { s.phase = 'kalah'; s.it = 0; } }
function dapat(s, x, y) { s.padi++; s.isi++; if (s.meteor <= 0 && s.bara < K.padiMeteor && ++s.bara === K.padiMeteor) s.ev.push(['penuh']); s.ev.push(['padi', x, y]); if (s.isi >= K.padiBotol) { s.isi = 0; if (s.botol < K.maks) { s.botol++; s.ev.push(['botol']); } } }
export function langkah(s, dt, inp) { // inp: naik (ditahan), sasar (tinggi jari, atau null), jamu (baru ditekan)
  s.ev.length = 0; s.t += dt; const p = s.p, L = s.L; if (s.phase !== 'main') { s.it += dt; if (s.phase === 'menang') { s.jalan += K.v * dt; p.y += (4.6 - p.y) * dt * 2; p.ox += 9 * dt * Math.min(1, s.it * 0.8); } else { p.vy -= 9 * dt; p.y = Math.max(-3, p.y + p.vy * dt); } return s; }
  // naik turun
  if (s.kendali === 'geser' && inp.sasar !== null && inp.sasar !== undefined) p.vy = Math.max(-K.gantiV, Math.min(K.gantiV, (Math.max(K.yb, Math.min(K.yt, inp.sasar)) - p.y) * 9));
  else if (s.kendali === 'geser') p.vy *= Math.exp(-6 * dt);
  else { const a = inp.naik ? K.naik : K.turun; p.vy += (a + (a * p.vy < 0 ? a * 0.55 : 0)) * dt; p.vy = Math.max(K.vd, Math.min(K.vu, p.vy)); }
  // Jamu: melesat; bila layang-layang padam, terkunci ke arahnya
  const b = s.temu;
  if (inp.jamu && p.dash <= 0 && p.lontar <= 0) { if (s.botol > 0) { s.botol--; s.jamuN++; if (b) { p.lontar = K.lontar * 2; p.sampai = false; s.ev.push(['lesat']); } else { p.dash = K.dash; s.ev.push(['lesat']); } } else s.ev.push(['kosong']); }
  // hujan meteor api: jurus Cory. Membersihkan layar dan memadamkan layang-layang, tetapi tetap harus ditabrak
  if (inp.meteor && s.bara >= K.padiMeteor && s.meteor <= 0) { s.bara = 0; s.meteor = K.meteor; s.meteorN++; s.ev.push(['meteor']); }
  if (s.meteor > 0) { s.meteor -= dt; p.kebal = Math.max(p.kebal, 0.3); const u = K.meteor - s.meteor; if (u > 0.5) { for (const o of s.bola) if (!o.mati) { o.mati = 1; s.ev.push(['hantam', o.x, o.y]); } for (const k of L.kelelawar) if (!k.mati && k.x < p.x + 16) { k.mati = 1; s.ev.push(['hantam', k.x, k.y]); dapat(s, k.x, k.y); } for (const q of L.bara) if (q.f < 2 && q.x > p.x - 9 && q.x < p.x + 16) { q.f = 3; s.ev.push(['hantam', q.x, 1]); dapat(s, q.x, 1); } if (b && u > 0.9 && ['siap', 'bidik', 'habis'].includes(b.f)) { b.f = 'lelah'; b.t = 0; b.kunci = null; s.ev.push(['hantam', b.x, b.y], ['padam']); } } }
  let vx = K.v;
  if (p.dash > 0) { p.dash -= dt; vx = K.dashV; p.vy *= Math.exp(-5 * dt); }
  if (p.lontar > 0 && b) { const maju = p.lontar > K.lontar; p.lontar -= dt; if (maju && !p.sampai) { p.ox += (K.jarak - 1.2) / K.lontar * dt; if (b.f === 'lelah') p.vy = (b.y - 0.5 - p.y) * 11; if (Math.hypot(X(s) + 1.7 - b.x, p.y + 0.8 - b.y) < 1.75) { p.sampai = true; if (b.f === 'lelah') { b.hp--; b.kena = 0.5; s.ev.push(['tabrak', b.x, b.y, b.hp]); for (let i = 0; i < 4; i++) dapat(s, b.x, b.y); if (b.hp <= 0) { b.f = 'jatuh'; b.t = 0; } else { b.f = 'siap'; b.t = 0; b.sisa = b.D.tembak; } } else { s.cepat++; s.botol = Math.min(K.maks, s.botol + 1); s.ev.push(['pental', b.x, b.y]); p.vy = b.y > p.y ? -4 : 4; } } } else p.ox += (0 - p.ox) * Math.min(1, dt * 9); if (p.lontar <= 0 && !p.sampai) s.botol = Math.min(K.maks, s.botol + 1); }
  else p.ox += (0 - p.ox) * Math.min(1, dt * 9);
  p.y += p.vy * dt; if (p.y < K.yb) { p.y = K.yb; p.vy = Math.max(0, p.vy); } if (p.y > K.yt) { p.y = K.yt; p.vy = Math.min(0, p.vy); }
  p.kebal = Math.max(0, p.kebal - dt); p.kena = Math.max(0, p.kena - dt); s.jalan += vx * dt; if (!b) p.x += vx * dt;
  // layang-layang api menghadang di tiga tempat; dunia berhenti maju sampai ia tumbang
  if (!s.temu && s.nT < 3 && p.x >= TEMU[s.nT]) { p.x = TEMU[s.nT]; const D = lay(s.nT, s.sulit); s.temu = { n: s.nT, D, hp: D.hp, hp0: D.hp, f: 'datang', t: 0, x: p.x + 15, y: 5.4, sisa: D.tembak, api: 1, kena: 0 }; p.dash = 0; if (s.botol < 1) s.botol = 1; for (const k of L.kelelawar) if (k.x < p.x + 15) k.mati = 1; s.ev.push(['temu', s.nT]); }
  if (s.temu) langkahLayang(s, dt);
  // batu api dari Tuyul Bara di bawah: tanda dulu, lalu melesat ke atas dan jatuh lagi
  for (const q of L.bara) { if (q.f === 0 && !s.temu && q.x - p.x < 12.5 && q.x > p.x) { q.f = 1; q.t = 0; s.ev.push(['tanda', q.x]); } else if (q.f === 1) { q.t += dt; if (q.t > 0.75) { q.f = 2; const g = 13, v = Math.sqrt(2 * g * (q.h + 1)); s.bola.push({ x: q.x, y: -1, vx: 0, vy: v, g, r: 0.27, dunia: 1 }); s.ev.push(['tembak', q.x]); } } }
  for (const o of s.bola) { o.vy -= (o.g || 0) * dt; if (!o.dunia) o.x += o.vx * dt; o.y += o.vy * dt; if (kena(s, o.x, o.y, o.r)) { luka(s, 'api'); o.mati = 1; } if (o.y < -2 || o.x < p.x - 13 || o.y > 12) o.mati = 1; } if (s.bola.some((o) => o.mati)) s.bola = s.bola.filter((o) => !o.mati);
  for (const k of L.kelelawar) { if (k.mati) continue; if (k.x < p.x + 16 && !s.temu) k.x -= 1.8 * dt; k.y = k.y0 + 0.5 * Math.sin(s.t * 2.6 + k.x * 0.4); if (Math.abs(k.x - p.x) < 5 && kena(s, k.x, k.y, 0.28)) { if (p.dash > 0) { k.mati = 1; s.ev.push(['usir', k.x, k.y]); dapat(s, k.x, k.y); } else if (p.kebal <= 0) { luka(s, 'kelelawar'); k.mati = 1; } } }
  for (const q of L.padi) if (!q.ambil && Math.abs(q.x - p.x) < 4 && kena(s, q.x, q.y, p.dash > 0 ? 1.3 : s.sulit ? 0.6 : 0.95)) { q.ambil = 1; dapat(s, q.x, q.y); }
  for (const c of L.cincin) if (!c.f && X(s) + 0.6 >= c.x) { c.f = Math.abs(p.y + 0.35 - c.y) < (s.sulit ? 1.45 : 1.8) ? 1 : 2; if (c.f === 1) { s.cin++; s.ev.push(['cincin', c.x, c.y, s.cin]); for (let i = 0; i < 3; i++) dapat(s, c.x, c.y); } }
  if (p.x >= UJUNG) { s.phase = 'menang'; s.it = 0; s.ev.push(['menang']); }
  return s;
}
function langkahLayang(s, dt) {
  const b = s.temu, p = s.p, x0 = p.x + K.jarak; b.t += dt; b.kena = Math.max(0, b.kena - dt); b.api += ((b.f === 'lelah' || b.f === 'jatuh' ? 0 : 1) - b.api) * Math.min(1, dt * 9);
  if (b.f === 'datang') { b.x += (x0 - b.x) * Math.min(1, dt * 3.4); b.y = 5.2 + 0.5 * Math.sin(b.t * 2); if (b.t > 1.3) { b.f = 'siap'; b.t = 0; } return; }
  if (b.f === 'jatuh') { b.y -= (2 + b.t * 9) * dt; b.x += 3 * dt; if (b.t > 0.9) { s.temu = null; s.nT++; p.lontar = 0; s.ev.push(['bebas', s.nT]); if (!s.sulit && s.hp < s.hp0) { s.hp++; s.ev.push(['sembuh']); } } return; }
  b.x += (x0 - b.x) * Math.min(1, dt * 5); if (s.botol < 1 && p.lontar <= 0) { b.isi = (b.isi || 0) + dt; if (b.isi > 0.7) { s.botol = 1; b.isi = 0; s.ev.push(['botol']); } } else b.isi = 0; // tidak pernah buntu tanpa Jamu
  if (b.f === 'siap') { b.y += ((4.4 + 1.7 * Math.sin(s.t * 1.5)) - b.y) * Math.min(1, dt * 3); if (b.t > 0.55) { b.f = 'bidik'; b.t = 0; b.kunci = null; s.ev.push(['bidik']); } } else if (b.f === 'bidik') { b.y += Math.cos(s.t * 1.5) * 0.4 * dt; if (!b.kunci && b.t > b.D.bidik - K.kunci) b.kunci = { x: p.x + 0.6, y: p.y + 0.3 }; if (b.t >= b.D.bidik) { const v = b.D.laju, dx = b.kunci.x - b.x, dy = b.kunci.y - b.y, l = Math.hypot(dx, dy); s.bola.push({ x: b.x - 0.4, y: b.y - 0.2, vx: dx / l * v, vy: dy / l * v, r: 0.28 }); s.ev.push(['tembak', b.x]); b.sisa--; b.t = 0; b.kunci = null; b.f = b.sisa > 0 ? 'siap' : 'habis'; } } else if (b.f === 'habis') { if (b.t > 0.35 && !s.bola.some((o) => !o.dunia && o.x > p.x - 1.5)) { b.f = 'lelah'; b.t = 0; s.ev.push(['padam']); } /* baru padam setelah batu terakhir lewat, supaya yang langsung menabrak tidak kena */ } else if (b.f === 'lelah') { b.y += (3.9 - b.y) * Math.min(1, dt * 2.5); if (b.t > b.D.lelah && p.lontar <= 0) { b.f = 'siap'; b.t = 0; b.sisa = b.D.tembak; s.ev.push(['nyala']); } }
}
// ---------- pemain tiruan ----------
export function bot(s, q = {}) { // q.jeda = lama menunggu antarkeputusan (detik); q.ceroboh = peluang salah menilai
  const jeda = q.jeda ?? 0.15, r = q.acak || Math.random; q.t = (q.t ?? 0) - 1 / 60; const p = s.p, b = s.temu; let jamu = false;
  if (q.t <= 0) { q.t = jeda * (0.7 + 0.6 * r()); let best = 1e9, by = p.y; const lalai = r() < (q.ceroboh || 0);
    for (let y = K.yb; y <= K.yt; y += 0.45) { let c = Math.abs(y - p.y) * 0.25 + Math.abs(y - 4.3) * 0.05; if (!lalai) for (let u = 0.1; u <= 1.3; u += 0.1) { const yy = p.y + Math.sign(y - p.y) * Math.min(Math.abs(y - p.y), 5 * u), xx = p.x + (b ? 0 : K.v * u); for (const o of s.bola) { const ox = o.x + (o.dunia ? 0 : o.vx * u), oy = o.y + o.vy * u - 0.5 * (o.g || 0) * u * u; for (const [dx, dy, R] of BADAN) if (Math.hypot(xx + dx - ox, yy + dy - oy) < R + o.r + 0.3) c += 6; } for (const k of s.L.kelelawar) if (!k.mati) for (const [dx, dy, R] of BADAN) if (Math.hypot(xx + dx - (k.x - 1.8 * u), yy + dy - k.y) < R + 0.75) c += 6; for (const w of s.L.bara) if (w.f === 1 && Math.abs(xx + 0.9 - w.x) < 1.6) c += Math.max(0, w.h + 1.2 - yy) * 0.8; }
      if (b?.kunci) c += Math.max(0, 1.6 - Math.abs(y - b.kunci.y + 0.3)) * 4; if (b?.f === 'lelah') c += Math.abs(y - b.y + 0.5) * 0.8; for (const g of s.L.padi) if (!g.ambil && g.x > p.x + 1 && g.x < p.x + 9 && !b) { c += Math.abs(y - g.y + 0.3) * 0.5; break; } for (const g of s.L.cincin) if (!g.f && g.x > p.x && g.x < p.x + 9 && !b) { c += Math.abs(y - g.y + 0.35) * 0.4; break; } if (c < best) { best = c; by = y; } }
    q.y = by; if (b?.f === 'lelah' && b.t > jeda + 0.1 && s.botol > 0) jamu = r() < 0.8; else if (b && b.f === 'siap' && r() < (q.ceroboh || 0) * 0.3) jamu = true; }
  return { meteor: !q.tanpaMeteor && s.bara >= K.padiMeteor && (b ? b.f === 'bidik' : s.bola.length > 0) && r() < 0.1, naik: p.y + p.vy * 0.14 < (q.y ?? 4.4), sasar: s.kendali === 'geser' ? q.y ?? 4.4 : null, jamu };
}
export function mainkan(o, q) { const s = baru(o); for (let i = 0; i < 60 * 200 && (s.phase === 'main'); i++) langkah(s, 1 / 60, bot(s, q)); return s; }
