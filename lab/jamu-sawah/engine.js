// Uji Level 6 "Jejak di Sawah": membungkus mesin Jamu Run yang tayang, tanpa mengubahnya.
// Yang baru: lumpur di jejak kaki raksasa (melambatkan), punggung kerbau, dan orang-orangan sawah yang dikendalikan tuyul dari belakang.
import * as D from '../kejar-tuyul/engine.js?v=12';
export * from '../kejar-tuyul/engine.js?v=12';
export const S6 = { lari: 3.3, lompat: 0.86, dalam: 0.95, punggung: 1.32, hadap: 2.0, putar: 0.55, balik: [2.3, 2.1, 1.9], balikSulit: [1.9, 1.75, 1.6], kembali: 0.4, lompatan: 0.46, langkah: 1.0, isi: 6, jangkau: 1.6, jangkauSulit: 1.9, batas: 100, batasSulit: 82, nyawa: 5, nyawaSulit: 3 };
const PC = D.PIECES;
export function buildLevel(no = 6, sulit = false) {
  if (no !== 6) return D.buildLevel(no, sulit); const SU = sulit ? 1 : 0;
  const L = { plats: [], fences: [], rice: [], torches: [], boars: [], rafts: [], pots: [], deco: [], signs: [], bilah: [], jem: [], tiang: [], atap: [], ketapel: [], pasar: true, sawah: true, no: 6, sulit, batas: sulit ? S6.batasSulit : S6.batas, balik: sulit ? S6.balikSulit : S6.balik, start: 3.5, bos: [] }; let x = -8, y = 0;
  const P = (pieces, dy, nama, fn, lumpur = false) => { y = Math.round((y + dy) * 100) / 100; const q = { x, y, parts: [], nama, i: L.plats.length, lumpur }; let u = x; for (const i of pieces) { q.parts.push([i, u]); u += PC[i] - 0.15; } q.w = u + 0.15 - x; L.plats.push(q); const x0 = x, yy = y; x += q.w;
    fn?.({ q, x0, w: q.w, rice: (d, h = 0.5, n = 1, gap = 0.9) => { for (let i = 0; i < n; i++) L.rice.push({ x: x0 + d + i * gap, y: yy + h }); }, torch: (d) => L.torches.push({ x: x0 + d, y: yy, on: false }), pot: (d) => L.pots.push({ x: x0 + d, y: yy, hit: 0 }), sign: (d, t) => L.signs.push({ x: x0 + d, y: yy, t }), deco: (k, d, s = 1) => L.deco.push({ k, x: x0 + d, y: yy, s }),
      tapel: (d) => L.ketapel.push({ x: x0 + d, x0: x0 + d, y: yy, y0: yy, t: 0, f: 0, vy: 0, dir: -1, gone: 0 }), celeng: (a, b) => L.boars.push({ x: x0 + b, y: yy, y0: yy, vy: 0, a: x0 + a, b: x0 + b, dir: -1, gone: 0 }),
      kerbau: (daftar, g = 1.1) => daftar.forEach((d, i) => { const k = i % 2 ? -1 : 1; L.rafts.push({ x0: x0 + d - g * k, x1: x0 + d + g * k, x: x0 + d - g * k, y: yy + S6.punggung, period: 4.4 + 0.5 * i, dx: 0, kerbau: true, hadap: k }); for (const e of [-0.45, 0.45]) L.rice.push({ x: x0 + d + e, y: yy + S6.punggung + 0.55 }); }), // batu loncatan hidup: dari punggung ke punggung lebih cepat daripada lewat lumpur
      orang: (a, b, hp = 1) => L.bos.push({ x: x0 + b, a: x0 + a, b: x0 + b, x0: x0 + b, y: yy, n: L.bos.length, hp0: hp, hp, f: 'hadap', t: 0, usir: 0, vx: 0, vy: 0, h: 0, ht: 0, hx: 0, yaw: 0 }) }); return q; };
  const J = (pieces, fn) => { P(pieces, -S6.dalam, 'jejak', fn, true); y += S6.dalam; }; // jejak kaki raksasa: cekungan lumpur, tidak mematikan
  const G = (w) => { for (let i = 0; i < 3; i++) L.rice.push({ x: x + w * (0.2 + 0.3 * i), y: y + 1.5 + (i === 1 ? 0.45 : 0) }); x += w; };
  P([3, 2], 0, 'pematang', (q) => { q.torch(8); q.deco('gubuk', 3, 1); q.rice(11.4, 0.5, 4); q.sign(14.6, 'lumpur'); });
  J([2, 0], (q) => q.rice(1.6, 0.45, 7, 0.95));
  P([1], 0, 'pematang', (q) => q.rice(1.2, 0.5, 2)); G(2.6); P([3], 0.4, 'pematang', (q) => { q.torch(1.2); q.celeng(3, 6.4); q.sign(3.4, 'kerbau'); q.rice(3, 0.5, 3); });
  J([3, 1], (q) => q.kerbau([5, 10.9], 0.8));
  P([3, 2], 0, 'ladang', (q) => { q.torch(1.2); q.sign(2.6, 'orang'); q.rice(2.6, 0.5, 3); q.pot(6); if (SU) q.tapel(4.6); q.orang(8, 16.4); }); G(2.7);
  P([1], 0.5, 'pematang', (q) => q.rice(1.2, 0.5, 2)); G(2.7); P([2, 0], -0.3, 'pematang', (q) => { q.torch(1); q.rice(1.6, 0.5, 2); q.tapel(4.8); });
  J([3, 3], (q) => q.kerbau([4.4, 9.5, 14.6, 19.6], 0.8));
  P(SU ? [3] : [2], 0, 'pematang', (q) => { q.torch(1.2); q.pot(2.4); if (SU) q.tapel(5.4); else q.rice(3.4, 0.5, 3); }); G(2.7);
  P([2], 0.4, 'ladang', (q) => { q.torch(1.1); q.rice(2.4, 0.5, 4); }); J([1], (q) => q.rice(0.9, 0.45, 3)); P([3, 1], 0, 'ladang', (q) => { if (SU) q.celeng(2.8, 8.4); q.orang(4.4, 13.4); q.deco('semak', 14.6); }); G(2.8);
  P([1], 0.6, 'pematang', (q) => q.rice(1.2, 0.5, 2)); G(2.8); P([2, 0], -0.4, 'pematang', (q) => { q.torch(1.1); if (!SU) q.pot(2.4); q.tapel(4.8); });
  J([2, 1], (q) => q.rice(1.4, 0.45, 8, 1));
  P([3, 3], 0, 'ladang', (q) => { q.torch(1.2); q.pot(2.6); if (SU) q.celeng(4, 9); q.orang(8.4, 18.4, 2); q.deco('gubuk', 21, 1); L.end = q.x0 + q.w - 3; }); L.len = x; return L;
}
export function newGame(L = buildLevel(), mod = {}) { const s = D.newGame(L, mod); if (L.sawah) { s.nyawa = s.nyawaAwal = L.sulit ? S6.nyawaSulit : S6.nyawa; s.K = { ...s.K, nyawa: s.nyawa }; s.usir = 0; s.dini = 0; s.jatuhDi = []; s.kena = { celeng: 0, ketapel: 0, orang: 0 }; s.tLuka = 0; s.lumpurT = 0; s.kunci = 0; for (const b of L.bos) Object.assign(b, { x: b.x0, f: 'hadap', t: 0, usir: 0, vx: 0, vy: 0, h: 0, ht: 0, hx: 0, hp: b.hp0, yaw: 0 }); for (const p of L.plats) if (p.nama === 'pematang' && p.i === 0) s.p.y = p.y; } return s; }
export const bosKini = (L) => L.bos.find((b) => !b.usir);
const diAtas = (L, x) => L.plats.find((q) => x > q.x && x <= q.x + q.w);
export function step(s, inp, dt) {
  const { L, p } = s; if (!L.sawah || s.phase !== 'play') { D.step(s, inp, dt); return; } const extra = [], b = bosKini(L);
  for (const q of L.bos) if (q.usir) { q.usir += dt; q.vy -= 22 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  s.kunci = Math.max(0, s.kunci - dt); if (s.kunci > 0) { p.dbuf = 0; inp = { ...inp, dash: false }; if (inp.td !== undefined) p.td = inp.td; } // ketukan Jamu yang kelebihan setelah menabrak diabaikan
  if (b && b.f === 'balik' && !inp.left && Math.abs(b.x - p.x) < 7) p.dir = 1;
  const q0 = diAtas(L, p.x), diLumpur = p.ground && p.raft < 0 && q0?.lumpur, f0 = s.falls, xj = p.x; if (!p.ground && p.y < D.C.water + 0.4) { p.y = -99; if (s.K.nyawa && s.tLuka > 0) s.nyawa++; } // terpental lalu jatuh = satu kesalahan, bukan dua nyawa
  s.tLuka = Math.max(0, s.tLuka - dt); if (diLumpur) { s.lumpurT += dt; if (p.kilat <= 0 && Math.abs(p.vx) > S6.lari) p.vx = Math.sign(p.vx) * Math.max(S6.lari, Math.abs(p.vx) - 60 * dt); p.berat = true; } else if (p.ground) p.berat = false;
  D.step(s, inp, dt); if (diLumpur && p.kilat <= 0 && p.hurt <= 0 && Math.abs(p.vx) > S6.lari) p.vx = Math.sign(p.vx) * Math.max(S6.lari, Math.abs(p.vx) - 60 * dt); if (p.berat && p.kilat <= 0 && !p.ground && p.hurt <= 0) p.vx = Math.max(-4.6, Math.min(4.6, p.vx));
  if (diLumpur && s.ev.some((e) => e.k === 'jump')) { p.vy *= S6.lompat; extra.push({ k: 'ceplok', x: p.x, y: p.y }); }
  if (s.ev.some((e) => e.k === 'land') && p.raft < 0 && diAtas(L, p.x)?.lumpur) extra.push({ k: 'ceplok', x: p.x, y: p.y });
  if (s.ev.some((e) => e.k === 'hurt')) { s.tLuka = 1.8; s.kena[L.boars.some((m) => !m.gone && Math.abs(m.x - p.x) < 1.1 && Math.abs(m.y - p.y) < 1.6) ? 'celeng' : 'ketapel']++; }
  if (s.falls > f0) { s.jatuhDi.push('kanal'); s.tempat[s.tempat.length - 1] = Math.round(xj); }
  if (b && s.phase === 'play') { urusOrang(s, b, dt, extra); s.tu.x = Math.min(s.tu.x, b.b + 2.4); Object.assign(s.tu, D.tuyulPath(L, s.tu.x)); }
  s.ev.push(...extra);
}
// orang-orangan: menghadap kita = melompat maju dan mengayun arit; berputar = tanda; membelakangi = tuyul pengendalinya terlihat → tabrak
function urusOrang(s, b, dt, extra) {
  const { p, L } = s, d = b.x - p.x, dekat = d < 11.5 && Math.abs(p.y - b.y) < 6; b.t += dt; b.ht += dt; const maju = b.f === 'hadap' ? -1 : b.f === 'balik' ? 1 : 0;
  let sabet = false; if (b.ht > S6.lompatan) { sabet = b.f === 'hadap' && !!b.hx && dekat; b.ht = 0; b.hx = 0; if (maju && dekat && (maju > 0 || d > 0.4)) { const t = Math.max(b.a, Math.min(b.b, b.x + maju * S6.langkah * (maju > 0 ? 0.8 : L.sulit ? 1.25 : 1))); b.hx = (t - b.x) / S6.lompatan; if (Math.abs(b.hx) > 0.1) extra.push({ k: 'lompatOrang', x: b.x, y: b.y }); } }
  if (b.hx) { b.x = Math.max(b.a, Math.min(b.b, b.x + b.hx * dt)); b.h = 0.42 * Math.sin(Math.PI * Math.min(1, b.ht / S6.lompatan)); } else b.h = Math.max(0, b.h - 3 * dt);
  const ganti = (f, k) => { b.f = f; b.t = 0; if (k) extra.push({ k, x: b.x, y: b.y }); };
  if (b.f === 'hadap') { if (!dekat) b.t = Math.min(b.t, 0.9); else if (b.t > S6.hadap) ganti('putar', 'putar'); } else if (b.f === 'putar') { if (b.t > S6.putar) ganti('balik', 'balik'); } else if (b.f === 'balik') { if (b.t > L.balik[b.n]) ganti('kembali', 'kembali'); } else if (b.t > S6.kembali) ganti('hadap');
  const tuju = b.f === 'hadap' ? 0 : b.f === 'balik' ? 1 : b.f === 'putar' ? Math.min(1, b.t / S6.putar) : 1 - Math.min(1, b.t / S6.kembali); b.yaw = tuju;
  if (dekat && s.jamu < s.bt) s.jamu = Math.min(s.bt, s.jamu + S6.isi * dt);
  const kena = () => { if (p.inv > 0 || p.kebal > 0) return; p.vx = -7; p.vy = 5; p.ground = false; p.raft = -1; p.hurt = 0.5; p.inv = 1.5; const n = Math.min(4, s.rice); s.rice -= n; s.runtun = 0; s.kena.orang++; s.tLuka = 1.8; extra.push({ k: 'hurt', n }); if (s.K.nyawa) { s.nyawa--; extra.push({ k: 'nyawa', n: s.nyawa }); if (s.nyawa <= 0) { s.phase = 'lost'; s.it = 0; s.habisNyawa = true; extra.push({ k: 'lost' }); } } };
  if (sabet) { b.sabet = 0.22; extra.push({ k: 'sabet', x: b.x, y: b.y }); if (b.x - p.x < (L.sulit ? S6.jangkauSulit : S6.jangkau) && b.x > p.x && p.y < b.y + 0.9) kena(); } b.sabet = Math.max(0, (b.sabet || 0) - dt);
  const jarak = b.x - p.x; if (jarak < 1.05 && jarak > -3 && p.y > b.y - 3) {
    if (p.kilat > 0) { p.kilat = 0; if (b.f === 'balik') { b.hp--; s.kunci = 0.6; s.jamu = Math.min(s.bt * D.C.maks, s.jamu + s.bt * 0.5); p.vx = 0; p.inv = Math.max(p.inv, 0.6); if (b.hp > 0) { b.x = Math.min(b.b, b.x + 2.6); ganti('kembali'); b.hx = 0; extra.push({ k: 'retakO', x: b.x, y: b.y }); } else { b.usir = 0.001; b.vx = 9; b.vy = 10; s.usir++; s.rice += 4; extra.push({ k: 'usir', n: s.usir, x: b.x, y: b.y }); } } else { s.dini++; s.jamu = Math.min(s.bt * D.C.maks, s.jamu + s.bt); p.vx = -8; p.vy = 5.5; p.ground = false; p.raft = -1; p.hurt = Math.max(p.hurt, 0.35); p.inv = Math.max(p.inv, 0.8); extra.push({ k: 'dini', x: b.x, y: b.y }); } }
    else if (b.f === 'hadap' && b.t > 0.15) kena();
    else if (!b.usir) p.vx = Math.min(0, p.vx); if (!b.usir) p.x = Math.min(p.x, b.x - 1.05); }
}
export const stars = (s) => (!s.L.sawah ? D.stars(s) : s.phase !== 'won' ? 0 : 1 + (s.rice >= D.total(s.L) * 0.6 ? 1 : 0) + (s.falls === 0 && s.kena.orang + s.kena.celeng + s.kena.ketapel <= 1 ? 1 : 0));
// ---------- bot penguji ----------
export function bot(s, ceroboh = 0, rnd = Math.random) {
  const { L, p } = s, o = { right: true, left: false, jump: false, dash: false }, C = (s.b ??= { hold: 0, e: 0.4, r: 0 }); if (p.hurt > 0) return { right: false, left: false, jump: false, dash: false }; const J = () => { o.jump = !p.hj; C.hold = 1; C.e = 0.3 + ceroboh * rnd() * 0.9; };
  const b = bosKini(L); if (!p.ground) { o.jump = C.hold > 0 && p.vy > 0; if (b && b.x - p.x < 3 && b.f !== 'balik') { o.right = false; o.left = b.x - p.x < 2.2; } return o; }
  const pl = diAtas(L, p.x); if (!pl) return o;
  const bahaya = s.batu.some((q) => q.x > p.x && q.x - p.x < (ceroboh ? 1.9 : 2.5) && q.y > p.y - 0.1 && q.y < p.y + 1.6) || L.boars.some((q) => !q.gone && Math.abs(q.y - p.y) < 0.8 && (q.x - p.x) * q.dir < 0 && (q.x > p.x || p.vx < 4) && Math.abs(q.x - p.x) < 2.3 - ceroboh * rnd() * 0.9);
  if (b && p.x > b.a - 5.5 && b.x - p.x < 6.4 && Math.abs(b.y - p.y) < 1.2) { const d = b.x - p.x; if (bahaya) { J(); o.right = false; return o; } if (b.f === 'balik' && b.t > 0.2 + ceroboh * 0.5) { if (d < 4.4 && s.jamu >= s.bt) o.dash = !p.hd; return o; } const aman = ceroboh ? 2 + rnd() * 1.2 : 3.4; o.right = d > aman + 1.2; o.left = d < aman; if (ceroboh && b.f === 'putar' && rnd() < 0.012) o.dash = !p.hd; return o; }
  if (bahaya) { J(); return o; } const tepi = pl.x + pl.w - p.x, lanjut = L.plats[pl.i + 1]; if (p.raft >= 0) { const r = L.rafts[p.raft]; if (p.x > r.x + 0.75) J(); return o; }
  if (L.ketapel.some((q) => !q.gone && q.x > p.x - 0.3 && q.x - p.x < 2.4 && Math.abs(q.y - p.y) < 0.8) || L.boars.some((q) => !q.gone && q.x > p.x && q.x - p.x < 1.6 && Math.abs(q.y - p.y) < 0.8)) J();
  else if (!pl.lumpur && lanjut?.lumpur && tepi < 0.4 && L.rafts.some((r) => r.x > p.x && r.x - p.x < 7)) J(); else if (pl.lumpur ? tepi < 0.75 : lanjut && lanjut.x - pl.x - pl.w > 0.5 && tepi < C.e) { if (!ceroboh && !pl.lumpur && L.ketapel.some((q) => !q.gone && q.f === 1 && q.x > p.x && q.x - p.x < 10.5)) o.right = false; else J(); } return o;
}
export function simulate(ceroboh = 0, rnd = Math.random, max = 200, sulit = false, tunda = 0) { const s = newGame(buildLevel(6, sulit)); let n = 0; while (n++ < max * 90 && (s.phase === 'intro' || s.phase === 'play')) step(s, s.phase === 'play' && s.t > tunda ? bot(s, ceroboh, rnd) : {}, 1 / 90); return s; }
