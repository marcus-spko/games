// Uji Level 9 "Punggung Buto": membungkus mesin Jamu Run yang tayang, tanpa mengubahnya.
// Lari, lompat, dan Jamu memakai aturan yang sama persis; berkas ini hanya menambahkan tanah yang bergerak.
import * as D from '../kejar-tuyul/engine.js?v=12';
export * from '../kejar-tuyul/engine.js?v=12';
export const B = { langkah: 2.6, k: 0.28, siap: 0.8, naik: 0.25, turun: 0.6, tinggi: 0.9, pusing: [2.6, 2.3, 2.0], jeda: 2.2, isi: 6, dorong: 2.5, bawah: 3.6, tangan: [0.9, 1.7, 1.1, 1.5] };
export const GOYANG = { kecil: 0.55, sedang: 1, besar: 1.4 };
const mulus = (t) => t * t * (3 - 2 * t), PC = D.PIECES;
export function buildLevel(no = 9, sulit = false, goyang = 'sedang') { const SU = sulit ? 1 : 0;
  if (no !== 9) return D.buildLevel(no, sulit);
  const L = { plats: [], fences: [], rice: [], torches: [], boars: [], rafts: [], pots: [], deco: [], signs: [], bilah: [], jem: [], tiang: [], atap: [], ketapel: [], pasar: true, buto: true, no: 9, sulit, batas: sulit ? 100 : 120, pusing: sulit ? [2.1, 1.9, 1.7] : B.pusing, start: 3.5, bos: [], ikut: [], g: GOYANG[goyang] ?? 1, goyang }; let x = -8;
  const tempel = (o, pl, h) => { L.ikut.push({ o, pl, h }); return o; };
  const P = (pieces, y, A, nama, fn) => { const q = { x, y, y0: y, parts: [], A, nama, i: L.plats.length, dy: 0, hen: 0 }; let u = x; for (const i of pieces) { q.parts.push([i, u]); u += PC[i] - 0.15; } q.w = u + 0.15 - x; q.xm = q.x + q.w / 2; L.plats.push(q); const x0 = x; x += q.w; const T = (daftar, o, h = 0) => { daftar.push(tempel({ ...o, y: y + h }, q.i, h)); };
    fn?.({ q, x0, w: q.w, rice: (d, h = 0.5, n = 1, gap = 0.9) => { for (let i = 0; i < n; i++) T(L.rice, { x: x0 + d + i * gap }, h); }, torch: (d) => T(L.torches, { x: x0 + d, on: false }), pot: (d) => T(L.pots, { x: x0 + d, hit: 0 }), sign: (d, t) => L.signs.push({ x: x0 + d, y, t }), tapel: (d) => { L.ketapel.push({ x: x0 + d, x0: x0 + d, y, y0: y, t: 0, f: 0, vy: 0, dir: -1, gone: 0, pl: q.i }); }, celeng: (a, b) => { L.boars.push({ x: x0 + b, y, y0: y, vy: 0, a: x0 + a, b: x0 + b, dir: -1, gone: 0, pl: q.i }); }, bos: (d) => { q.bos = L.bos.length; L.bos.push({ x: x0 + d, y, pl: q.i, n: L.bos.length, f: 'diam', t: 0, usir: 0, vx: 0, vy: 0 }); }, deco: (k, d, s = 1) => L.deco.push({ k, x: x0 + d, y, s }) }); return q; };
  const G = (w) => { const a = L.plats.length - 1, n = 3; for (let i = 0; i < n; i++) { const o = { x: x + w * (0.2 + 0.3 * i), y: 0 }; L.rice.push(o); L.ikut.push({ o, pl: a, pl2: a + 1, k: 0.2 + 0.3 * i, h: 1.5 + (i === 1 ? 0.45 : 0) }); } x += w; };
  const TANGAN = (y0, y1, fase = 0) => { x += 0.9; const cx = x + D.C.rakit; L.rafts.push({ x0: cx, x1: cx, x: cx, y: y0, period: 1, dx: 0, dy: 0, tangan: true, y0, y1, fase }); for (let i = 0; i < 3; i++) L.rice.push({ x: cx, y: y0 + 1.6 + (y1 - y0) * (i + 0.5) / 3 }); x += 2 * D.C.rakit + 0.9; };
  P([3, 2], 0, 0, 'tebing', (q) => { q.q.batu = true; q.torch(8); q.deco('palem', 3, 1); q.deco('semak', 13); q.rice(12.8, 0.5, 4); q.sign(15.6, 'tangan'); });
  TANGAN(-0.05, 4.35);
  P([2], 4.4, 0.20, 'lengan', (q) => { q.sign(1.4, 'gerak'); q.rice(2, 0.5, 4); }); G(2.3); P([1], 4.8, 0.24, 'lengan', (q) => q.rice(1.4, 0.5, 2)); G(2.4); P(SU ? [3] : [2], 5.2, 0.28, 'lengan', (q) => { q.torch(1.2); q.pot(5.2); if (SU) { q.sign(0.6, 'celeng'); q.celeng(3, 5.4); } }); G(2.5);
  P([3, 0], 5.4, 0.30, 'bahu', (q) => { q.sign(2.4, 'bos'); q.rice(2.6, 0.5, 4); q.bos(q.w - 3); if (SU) q.celeng(3.4, q.w - 5); }); G(2.6);
  P([1], 5.9, 0.36, 'punggung', (q) => { q.torch(0.9); q.rice(2, 0.5, 2); }); G(2.6); P(SU ? [2, 0] : [1], 6.4, 0.42, 'punggung', (q) => { if (SU) q.tapel(4.6); }); G(2.6); P([2, 0], 5.9, 0.46, 'punggung', (q) => { q.rice(1, 0.5, 2); q.tapel(4.8); }); G(2.6); P([1], 6.1, 0.50, 'punggung'); G(2.6); P([1], 6.5, 0.50, 'punggung', (q) => { q.torch(1.1); q.pot(2.9); }); G(2.6);
  P([3], 6.5, 0.36, 'belikat', (q) => { q.rice(2.4, 0.5, 4); q.bos(q.w - 2.8); if (SU) q.celeng(2.8, q.w - 6); });
  TANGAN(6.35, 10.35, 2.2);
  P([1], 10.4, 0.44, 'tengkuk', (q) => { q.torch(1.1); q.rice(2, 0.5, 2); }); G(2.6); P(SU ? [2, 0] : [1], 10.9, 0.56, 'tengkuk', (q) => { if (SU) q.tapel(4.6); }); G(2.6); P([1], 11.4, 0.60, 'tengkuk'); G(2.6); P([1], 11.0, 0.60, 'tengkuk', (q) => { q.torch(1.1); q.pot(2.9); }); G(2.6);
  P([3, 1], 11.2, 0.28, 'kepala', (q) => { q.rice(2.4, 0.5, 4); q.bos(q.w - 5); if (SU) q.tapel(q.w - 1.8); L.end = q.x0 + q.w - 3.4; }); L.len = x; return L;
}
export function newGame(L = buildLevel(), mod = {}) { const s = D.newGame(L, mod); if (L.buto) { s.nyawa = s.nyawaAwal = L.sulit ? 3 : 5; s.K = { ...s.K, nyawa: s.nyawa }; s.pijak = -1; s.usir = 0; s.dini = 0; s.jatuhDi = []; s.kena = { celeng: 0, ketapel: 0 }; s.tLuka = 0; s.jam = 0; gerak(s, 0); s.L.plats.forEach((q) => { q.dy = 0; }); } return s; }
const ayun = (L, q, t) => q.A * L.g * Math.sin((t / B.langkah) * 2 * Math.PI - q.xm * B.k);
export function tanganY(r, t) { const [a, b, c, d] = B.tangan, u = (t + r.fase) % (a + b + c + d); return u < a ? [r.y0, 'bawah', a - u] : u < a + b ? [r.y0 + (r.y1 - r.y0) * mulus((u - a) / b), 'naik', 0] : u < a + b + c ? [r.y1, 'atas', a + b + c - u] : [r.y1 + (r.y0 - r.y1) * mulus((u - a - b - c) / d), 'turun', 0]; }
// semua yang menempel di tubuh Buto ikut bergerak
function gerak(s, dt) { const { L } = s; for (const q of L.plats) { let y = q.y0 + ayun(L, q, s.jam); const b = q.bos === undefined ? null : L.bos[q.bos]; if (b) y += b.hen || 0; q.dy = y - q.y; q.y = y; }
  for (const r of L.rafts) { const [y, f, sisa] = tanganY(r, s.jam); r.dy = dt ? y - r.y : 0; r.y = y; r.f = f; r.sisa = sisa; }
  for (const i of L.ikut) i.o.y = i.h + (i.pl2 === undefined ? L.plats[i.pl].y : L.plats[i.pl].y * (1 - i.k) + L.plats[i.pl2].y * i.k); for (const b of L.ketapel) if (!b.gone) b.y = L.plats[b.pl].y; for (const b of L.boars) if (!b.gone) b.y = L.plats[b.pl].y; for (const b of L.bos) if (!b.usir) b.y = L.plats[b.pl].y; }
// Buto tetap bernapas saat permainan belum mulai atau sudah selesai
export function hidup(s, dt) { const { p, L, tu } = s; s.jam += dt; gerak(s, dt); if (s.pijak >= 0 && p.ground) p.y += L.plats[s.pijak].dy; Object.assign(tu, D.tuyulPath(L, tu.x)); }
export const bosKini = (L) => L.bos.find((b) => !b.usir);
function atasDekat(L, x) { let y = 1e9; for (const q of L.plats) if (q.x < x + 5 && q.x + q.w > x - 5) y = Math.min(y, q.y); for (const r of L.rafts) if (Math.abs(r.x - x) < 5) y = Math.min(y, r.y); return y; }
export function step(s, inp, dt) {
  const { L, p } = s; if (!L.buto) { D.step(s, inp, dt); return; } if (s.phase !== 'play') { D.step(s, inp, dt); hidup(s, dt); return; }
  const extra = []; if (Math.floor((s.jam + dt) / B.langkah) > Math.floor(s.jam / B.langkah)) extra.push({ k: 'injak' }); s.jam += dt; const b = bosKini(L); if (b) urusBos(s, b, dt, extra); for (const q of L.bos) if (q.usir) { q.usir += dt; q.vy -= 22 * dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  const diAtas = (x) => L.plats.find((q) => x + D.C.w * 0.8 > q.x && x - D.C.w * 0.8 < q.x + q.w), alas = diAtas(p.x), sudah = alas && p.y >= alas.y - 0.02, telapak = L.rafts.find((r) => Math.abs(p.x - r.x) < D.C.rakit && p.y >= r.y - 0.02);
  s.kunci = Math.max(0, (s.kunci || 0) - dt); if (s.kunci > 0) { p.dbuf = 0; inp = { ...inp, dash: false }; if (inp.td !== undefined) p.td = inp.td; } // sesudah tuyul tertabrak, ketukan Jamu yang kelebihan diabaikan supaya tidak melesat ke jurang
  if (b && b.f === 'pusing' && s.pijak === b.pl && !inp.left && b.x - p.x < 6) p.dir = 1; // saat tuyul pusing, Jamu selalu melesat ke arahnya walau kita baru saja mundur
  gerak(s, dt); if (s.pijak >= 0 && p.ground) p.y += L.plats[s.pijak].dy; // diam di tanah = ikut terbawa
  const gv = s.pijak >= 0 ? L.plats[s.pijak].dy / dt : p.raft >= 0 ? L.rafts[p.raft].dy / dt : 0;
  { const o = L.torches.find((q) => Math.abs(q.x - s.cp.x) < 0.01); s.cp.y = o ? o.y : L.plats[0].y; } const f0 = s.falls, xj = p.x; if (!p.ground && p.y < Math.max(D.C.water + 0.4, atasDekat(L, p.x) - B.bawah)) { p.y = -99; if (s.K.nyawa && s.tLuka > 0) s.nyawa++; } // terpental lalu jatuh = satu kesalahan, bukan dua nyawa
  s.tLuka = Math.max(0, s.tLuka - dt); D.step(s, inp, dt); s.pijak = -1;
  if (s.ev.some((e) => e.k === 'hurt')) { s.tLuka = 1.8; s.kena[L.boars.some((m) => !m.gone && Math.abs(m.x - p.x) < 1.1 && Math.abs(m.y - p.y) < 1.6) ? 'celeng' : 'ketapel']++; }
  // tanah yang naik lebih cepat daripada tubuh kita selalu menangkap, tidak pernah menembus
  if (!p.ground && s.falls === f0) { if (sudah && alas === diAtas(p.x) && p.y < alas.y) { p.y = alas.y; p.vy = 0; p.ground = true; p.jumping = false; } else if (telapak && Math.abs(p.x - telapak.x) < D.C.rakit && p.y < telapak.y) { p.y = telapak.y; p.vy = 0; p.ground = true; p.jumping = false; p.raft = L.rafts.indexOf(telapak); } }
  if (p.ground && p.raft < 0) for (const q of L.plats) if (Math.abs(p.y - q.y) < 0.03 && p.x > q.x - D.C.w && p.x < q.x + q.w + D.C.w) { s.pijak = q.i; break; }
  if (p.kilat > 0) { const q = L.plats.find((m) => Math.abs(p.y - m.y) < 0.03 && p.x > m.x - D.C.w && p.x < m.x + m.w + D.C.w); if (q) { s.pijak = q.i; p.ground = true; } } // melesat di tanah yang bergerak tetap menempel
  if (gv > 0 && s.ev.some((e) => e.k === 'jump')) p.vy += Math.min(B.dorong, gv); // tanah yang sedang naik ikut mendorong lompatan; tanah yang turun tidak merugikan
  if (s.falls > f0) { const q = L.plats.find((m) => xj < m.x + m.w + 1.4) || L.plats.at(-1), r = L.rafts.find((m) => Math.abs(m.x - xj) < 2.6); s.jatuhDi.push(r ? 'tangan' : q.nama); s.tempat[s.tempat.length - 1] = Math.round(xj); s.pijak = L.plats.findIndex((m) => p.x > m.x && p.x < m.x + m.w); }
  if (b && !b.usir && s.phase === 'play') { const d = b.x - p.x; if (d < 0.95 && d > -2 && p.y > b.y - 3) { if (p.kilat > 0) { if (b.f === 'pusing') { b.usir = 0.001; b.vx = 9; b.vy = 10; s.usir++; s.kunci = 0.6; s.rice += 4; s.jamu = Math.min(s.bt * D.C.maks, s.jamu + s.bt * 0.5); p.vx = 0; extra.push({ k: 'usir', n: s.usir, x: b.x, y: b.y }); } else { s.dini++; s.jamu = Math.min(s.bt * D.C.maks, s.jamu + s.bt); p.vx = -8; p.vy = 5.5; p.ground = false; s.pijak = -1; p.hurt = Math.max(p.hurt, 0.35); extra.push({ k: 'dini', x: b.x, y: b.y }); } p.kilat = 0; } else p.vx = Math.min(0, p.vx); if (!b.usir) p.x = Math.min(p.x, b.x - 0.95); } s.tu.x = Math.min(s.tu.x, b.x + 2.2); }
  s.ev.push(...extra);
}
// tuyul pengganggu: mencengkeram kuat, sampai Buto menggeliat. Tanda 0,8 detik → sentakan → tuyul pusing → saatnya ditabrak
function urusBos(s, b, dt, extra) { const { p, L } = s, dekat = b.x - p.x < 12.5 && Math.abs(p.y - b.y) < 6; b.t += dt; b.hen = 0;
  if (b.f === 'diam') { if (!dekat) b.t = Math.min(b.t, B.jeda - 1); else if (b.t > B.jeda) { b.f = 'siap'; b.t = 0; extra.push({ k: 'geliat', x: b.x, y: b.y }); } }
  else if (b.f === 'siap') { if (b.t > B.siap) { b.f = 'hentak'; b.t = 0; extra.push({ k: 'hentak', x: b.x, y: b.y }); } }
  else if (b.f === 'hentak') { const u = b.t; b.hen = B.tinggi * (u < B.naik ? mulus(u / B.naik) : 1 - mulus(Math.min(1, (u - B.naik) / B.turun))); if (u > B.naik + B.turun) { b.f = 'pusing'; b.t = 0; extra.push({ k: 'pusing', x: b.x, y: b.y }); } }
  else if (b.t > L.pusing[b.n]) { b.f = 'diam'; b.t = 0; }
  if (dekat && s.jamu < s.bt) s.jamu = Math.min(s.bt, s.jamu + B.isi * dt); // dekat tuyul, botol terisi sendiri supaya tidak pernah buntu
}
export const stars = (s) => (!s.L.buto ? D.stars(s) : s.phase !== 'won' ? 0 : 1 + (s.rice >= D.total(s.L) * 0.6 ? 1 : 0) + (s.falls === 0 ? 1 : 0));
// ---------- bot penguji: ceroboh 0 = rapi, 1 = ceroboh ----------
export function bot(s, ceroboh = 0, rnd = Math.random) {
  const { L, p } = s, o = { right: true, left: false, jump: false, dash: false }, C = (s.b ??= { hold: 0, e: 0.4, ts: 0 }); if (p.hurt > 0) return { right: false, left: false, jump: false, dash: false };
  const J = () => { o.jump = !p.hj; C.hold = 1; C.e = 0.3 + ceroboh * rnd() * 0.9; }; if (!p.ground) { o.jump = C.hold > 0 && p.vy > 0; const r = L.rafts.find((q) => Math.abs(q.x - p.x) < 2.6); if (r && C.ke) { o.right = p.x < r.x - 0.1; o.left = p.x > r.x + 0.4; } return o; }
  if (p.raft >= 0) { const r = L.rafts[p.raft], q = L.plats.find((m) => m.x > r.x); C.ke = false; if (r.y > q.y - 0.4 - ceroboh * rnd() * 0.5) { if (p.x > r.x + 0.7) J(); } else { o.right = p.x < r.x + 0.2; o.left = p.x > r.x + 0.8; } return o; }
  const pl = L.plats[s.pijak]; if (!pl) return o; const b = bosKini(L), bahaya = s.batu.some((q) => q.x > p.x && q.x - p.x < (ceroboh ? 1.9 : 2.5) && q.y > p.y - 0.1 && q.y < p.y + 1.6) || L.boars.some((q) => !q.gone && Math.abs(q.y - p.y) < 0.8 && (q.x - p.x) * q.dir < 0 && (q.x > p.x || p.vx < 4) && Math.abs(q.x - p.x) < 2.3 - ceroboh * rnd() * 0.9); if (b && b.pl === s.pijak && b.x - p.x < 4.2) { if (bahaya && b.f !== 'pusing') { J(); o.right = false; return o; } if (b.x - p.x < 3) { o.right = false; o.left = b.x - p.x < 2.4; } if (b.f === 'pusing' && b.t > 0.25 + ceroboh * 0.5 && s.jamu >= s.bt) { o.left = false; o.right = true; o.dash = !p.hd; } else if (ceroboh && b.f === 'siap' && rnd() < 0.01) o.dash = !p.hd; return o; }
  if (bahaya) { J(); return o; } const tepi = pl.x + pl.w - p.x, r = L.rafts.find((q) => q.x > p.x && q.x - pl.x - pl.w < 3); if (r) { if (tepi < 0.55) { if (r.y < p.y + 0.3 && r.f !== 'atas' && (r.f !== 'naik') && (r.f === 'turun' || r.sisa > 0.3)) { C.ke = true; J(); } else o.right = false; } return o; }
  if (bahaya || L.boars.some((q) => !q.gone && q.x > p.x && q.x - p.x < 1.6 && Math.abs(q.y - p.y) < 0.8) || L.ketapel.some((q) => !q.gone && q.x > p.x - 0.3 && q.x - p.x < 2.4 && Math.abs(q.y - p.y) < 0.8)) J(); else if (tepi < C.e && pl !== L.plats.at(-1)) { if (!ceroboh && tepi > 0 && L.ketapel.some((q) => !q.gone && q.f === 1 && q.x > p.x && q.x - p.x < 10.5)) o.right = false; else J(); } return o;
}
export function simulate(ceroboh = 0, rnd = Math.random, max = 200, goyang = 'sedang', tunda = 0, sulit = false) { const s = newGame(buildLevel(9, sulit, goyang)); let n = 0; while (n++ < max * 90 && (s.phase === 'intro' || s.phase === 'play')) step(s, s.phase === 'play' && s.t > tunda ? bot(s, ceroboh, rnd) : {}, 1 / 90); return s; }
