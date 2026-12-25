// Kejar Tuyul — aturan murni (tanpa tampilan) supaya bisa diuji bot. Satuan: 1 = ±1 meter; y ke atas.
export const C = { g: 27, jump: 10.6, run: 6.3, acc: 44, air: 30, coyote: 0.13, buffer: 0.17, minLompat: 0.1, rakit: 1.42, bilah: 0.5, pulih: 2.8, panjat: 0.5, dash: 0.32, dashV: 15.5, botol: 12, maks: 2, cut: 0.42, water: -3.1, pantul: 14.2, batu: 7.6, bidik: 0.95, dawn: 125, w: 0.2, h: 1.35, jedaRun: 2.6 };
export const kali = (n) => (n >= 20 ? 5 : n >= 12 ? 3 : n >= 6 ? 2 : 1); // pengali beruntun: padi yang diambil tanpa putus mengisi Jamu lebih cepat
// tingkat permainan: Biasa (sedikit lebih sulit daripada uji 7) dan Sulit (3 nyawa, waktu pendek, musuh lebih cepat)
export const TINGKAT = { biasa: { celeng: 3.6, bidik: 0.95, batu: 8.8, bilah: 0.9, karung: 1, batas: { 1: 90, 2: 95, 4: 95, 5: 75, 6: 120 } }, sulit: { celeng: 4.4, bidik: 0.82, batu: 10, bilah: 0.76, karung: 1.25, nyawa: 3, batas: { 1: 74, 2: 78, 4: 76, 5: 62, 6: 100 } } };
export const PIECES = [2.4, 4, 7, 12];
export function buildLevel(no = 1, sulit = false) { const L = susun(no, sulit), K = TINGKAT[sulit ? 'sulit' : 'biasa']; L.sulit = sulit; L.batas = K.batas[no]; for (const b of L.bilah) b.lama *= K.bilah; return L; }
function susun(no, sulit) {
  const L = { plats: [], fences: [], rice: [], torches: [], boars: [], rafts: [], pots: [], deco: [], signs: [], bilah: [], jem: [], tiang: [], atap: [], ketapel: [], no, batas: C.dawn }; let x = -8, y = 0;
  const P = (pieces, dy = 0, fn) => { y = Math.round((y + dy) * 100) / 100; const x0 = x; let q = x; const pl = { x: x0, y, parts: [] }; for (const i of pieces) { pl.parts.push([i, q]); q += PIECES[i] - 0.15; } pl.w = q + 0.15 - x0; L.plats.push(pl); x = x0 + pl.w; fn?.({ x0, y, w: pl.w, fence: (d) => L.fences.push({ x: x0 + d, y, w: 0.46, h: 0.74 }), rice: (d, h = 0.5, n = 1, gap = 0.9) => { for (let i = 0; i < n; i++) L.rice.push({ x: x0 + d + i * gap, y: y + h }); }, torch: (d) => L.torches.push({ x: x0 + d, y, on: false }), boar: (a, b) => L.boars.push({ x: x0 + b, y, y0: y, vy: 0, a: x0 + a, b: x0 + b, dir: -1, gone: 0 }), pot: (d) => L.pots.push({ x: x0 + d, y, hit: 0 }), deco: (k, d, s = 1, back = true) => L.deco.push({ k, x: x0 + d, y, s, back }), kios: (d, j) => L.atap.push({ x: x0 + d, y: y + 2.45, g: y, w: 1.75, j, pantul: j.startsWith('tenda'), t: -9 }), tapel: (d, naik = 0) => L.ketapel.push({ x: x0 + d, x0: x0 + d, y: y + naik, y0: y + naik, t: 0, f: 0, vy: 0, dir: -1, gone: 0 }), sign: (d, t) => L.signs.push({ x: x0 + d, y, t }) }); return pl; };
  const G = (w, arc = true) => { if (arc) for (let i = 0; i < 3; i++) L.rice.push({ x: x + w * (0.2 + 0.3 * i), y: y + 1.5 + (i === 1 ? 0.45 : 0) }); x += w; };
  const RAFT = (w, period = 5.2) => { L.rafts.push({ x0: x + 1.5, x1: x + w - 1.5, y: y - 0.55, period, x: x + 1.5, dx: 0 }); x += w; };
  // perahu ayun: geladak berayun dari poros di atas; tepi ayunan sedikit lebih rendah dari tanah
  const AYUN = (w = 10, period = 2.6) => { const R = 4.2, amp = 0.72, px = x + w / 2, py = y - 1.35 + R, d = R * Math.sin(amp); for (let i = 0; i < 3; i++) L.rice.push({ x: px - 1.6 + i * 1.6, y: y + 0.5 - (i === 1 ? 0.35 : 0) }); L.rafts.push({ x0: px - d, x1: px + d, y: y - 0.3, period, x: px - d, dx: 0, dy: 0, sisi: w / 2 - d, ay: { px, py, R, amp, a: -amp } }); x += w; };
  // jembatan bambu: '1' = bilah, '.' = bolong; bilah runtuh sesaat setelah diinjak
  const JB = (pola, dy = 0, lama = C.bilah) => { y = Math.round((y + dy) * 100) / 100; const x0 = x; [...pola].forEach((c, i) => { if (c === '1') L.bilah.push({ x: x0 + i + 0.5, y, lama, t: -1, jatuh: 0, dy: 0 }); else if (i % 2 === 0) L.rice.push({ x: x0 + i + 0.6, y: y + 1.5 }); if (i % 4 === 0) L.tiang.push({ x: x0 + i, y }); }); L.tiang.push({ x: x0 + pola.length, y }); L.jem.push({ x0, x1: x0 + pola.length, y }); x = x0 + pola.length; };
  if (no === 2) { L.hujan = true; L.batas = 135; L.start = 3.5;
    P([3, 2], 0, (q) => { q.torch(11.4); q.deco('palem', 2.6, 1); q.deco('semak', 13.4); q.rice(13.6, 0.5, 4); q.sign(15.4, 'bilah'); q.deco('pisang', 6, 1); });
    JB('111111'); P([1], 0.2, (q) => q.rice(1.2, 0.5, 2)); JB('11111.1111'); P([3], 0.4, (q) => { q.torch(1.2); q.fence(4.2); q.rice(4.2, 1.8); }); G(2.8); P([0], 0.8); G(2.8);
    P([3], -0.6, (q) => { q.boar(4, 9); if (sulit) q.tapel(9.8); q.rice(5, 2.1, 3, 1); q.pot(10.8); q.deco('gubuk', 6, 1); }); JB('1111..1111', 0.1, 0.42); JB('111.111', 0.4, 0.42);
    P([1, 0], 0.2, (q) => { q.torch(1.2); q.rice(2.4, 0.5, 3); }); RAFT(11, 4.4); P([1], 0.4, (q) => { q.rice(1.4, 0.5, 2); q.pot(3); }); JB('111..111', 0.2, 0.4);
    P([3, 1], -0.4, (q) => { q.torch(1.3); q.fence(4.4); q.fence(7.6); q.boar(9.2, 12.4); q.rice(4.4, 1.8); q.rice(7.6, 1.8); q.deco('palem', 5.6, 1.05); q.deco('semak', 12); }); G(3); P([0], 0.9); JB('1111', 0.4, 0.36); G(2.2); JB('1111', 0.4, 0.36); G(2.2); P([0], 0.5, (q) => q.rice(0.8, 0.5, 2)); G(3.2);
    P([2, 1], -2.2, (q) => { q.torch(1.2); if (sulit) q.tapel(8.2); q.rice(3, 0.5, 4); q.deco('pisang', 8, 1.1); }); RAFT(11.5, 4.6); JB('1111..11111', 0.4, 0.4); P([1], 0.2, (q) => { q.torch(1.4); q.pot(3); }); JB('1111111..1111111', 0.3, 0.34);
    P([3, 2], 0.2, (q) => { q.fence(3.6); q.boar(5.6, 10); if (sulit) q.tapel(12); q.rice(6.4, 2.1, 3, 1); q.deco('gubuk', 14.4, 1.05); L.end = q.x0 + 13.4; }); L.len = x; return L; }
  if (no === 4) { L.pasar = true; L.batas = 130; L.start = 3.5;
    P([3, 2], 0, (q) => { q.kios(8.4, 'kios2'); q.kios(13.6, 'tenda'); q.rice(12.6, 0.5, 5); q.sign(12.6, 'ucil'); });
    G(2.6); P([2], 0.6, (q) => { q.sign(0.6, 'ketapel'); q.rice(1.6, 0.5, 2); q.tapel(4.4); }); G(2.8); P([1], 0.7, (q) => { q.rice(1.2, 0.5, 2); q.sign(1.4, 'tenda'); }); G(2.6);
    P([3, 1], -2.2, (q) => { q.kios(2.8, 'tenda'); q.kios(9.6, 'kios'); q.rice(4.6, 5.2); q.rice(5.8, 5.9); q.rice(7, 5.7); q.rice(8.7, 2.95, 3, 0.9); q.boar(4.6, 8.4); q.tapel(13.8); q.torch(1); });
    G(3); P([0], 1, (q) => q.sign(-1.4, 'ayun')); AYUN(); P([1], 0.2, (q) => { q.torch(1.2); q.pot(3); });
    G(2.8); P([3], -0.8, (q) => { q.kios(6.6, 'kios2'); q.tapel(6.6, 2.45); q.fence(3); q.rice(3, 1.8); q.rice(8.4, 0.5, 3); q.pot(11); });
    G(2.8); P([1], 1.4, (q) => q.rice(1, 0.5, 3)); G(2.8); P([1], -2.2, (q) => q.kios(2, 'tenda2')); G(3.8); P([1], 0, (q) => q.kios(2, 'tenda')); G(3.8); P([2, 1], 0, (q) => { q.torch(1.4); q.kios(5.4, 'kios'); q.boar(3.6, 7.4); q.rice(4.5, 2.95, 3, 0.9); });
    AYUN(10, 2.4); P([0], 0.3, (q) => q.rice(0.8, 0.5, 2)); AYUN(10, 2.2); P([1], 0.2, (q) => { q.torch(1.2); q.pot(3); });
    G(3); P([3, 3], -0.8, (q) => { q.fence(3.6); q.rice(3.6, 1.8); q.tapel(8); q.kios(12.4, 'tenda2'); q.boar(10.4, 14.6); q.rice(14, 5, 3, 1); q.kios(19.2, 'kios'); q.tapel(19.2, 2.45); q.rice(16.6, 0.5, 3); });
    G(3); P([1], 1.1, (q) => q.rice(1, 0.5, 3)); G(2.8); P([1], -2, (q) => q.kios(2, 'tenda')); G(4.2);
    P([3, 2], 0.4, (q) => { q.torch(1.2); q.fence(4); q.tapel(7.4); q.rice(8.6, 0.5, 4); L.end = q.x0 + 13.6; }); L.len = x; return L; }
  if (no === 5) { L.gerobak = true; L.batas = 110; L.start = 3.5; // babak 1: Raja kabur di atas gerobak dan melempar karung
    P([3, 2], 0, (q) => { q.deco('gapura', 9.6); q.deco('palem', 2.4, 1); q.sign(6.6, 'karung'); q.rice(9, 0.5, 5); q.torch(1.2); });
    JB('111111', 0, 0.55); P([3], 0.2, (q) => { q.rice(2.4, 0.5, 4); q.deco('palem', 6.4, 1.05); q.torch(10.6); }); G(2.6); P([2], 0.5, (q) => { q.fence(3.6); q.rice(3.6, 1.8); q.rice(5, 0.5, 2); q.sign(1, 'tanda'); });
    JB('11111111', 0, 0.5); P([3, 1], -0.5, (q) => { q.sign(3, 'rebut'); q.deco('gubuk', 5, 1); q.boar(8, 13); q.rice(8.8, 2.1, 3, 1); q.pot(14.4); q.torch(1.2); }); G(2.7); P([1], 0.6, (q) => q.rice(1.2, 0.5, 2)); G(2.7);
    P([3], -0.7, (q) => { q.torch(1.2); q.rice(3.6, 0.5, 4); q.fence(8.4); q.rice(8.4, 1.8); q.deco('pisang', 10.4, 1.1); }); JB('1111..1111', 0.1, 0.45); P([2, 2], 0.2, (q) => { q.rice(1.8, 1.7, 3, 1.1); q.fence(6.4); q.pot(10); q.deco('palem', 11.4, 1); });
    G(2.9); P([1], 0.9, (q) => q.rice(1, 0.5, 3)); G(2.7); P([3, 2], -1.4, (q) => { q.torch(1.4); q.boar(5, 10); q.rice(6, 2.1, 3, 1); q.fence(13.2); q.rice(13.2, 1.8); q.deco('semak', 8, 1); });
    JB('1111..1111..1111', 0.2, 0.45); P([3, 3], 0.1, (q) => { q.rice(3, 0.5, 5); q.fence(9.4); q.rice(9.4, 1.8); q.pot(13); q.rice(14.6, 0.5, 4); q.deco('gubuk', 19, 1); q.deco('palem', 6, 1.05); L.end = q.x0 + 20.6; }); L.len = x; return L; }
  if (no === 6) { L.akhir = true; L.batas = 130; L.start = 3.5; L.macet = []; // babak 3: gerobak tersangkut tiga kali; tabrak Raja dengan Jamu
    P([3, 3, 3], 0, (q) => { q.torch(9); q.sign(18, 'tabrak'); q.rice(15, 0.5, 5); q.fence(21.4); q.rice(21.4, 1.8); q.deco('palem', 12, 1); q.deco('gubuk', 25, 1); L.macet.push(q.x0 + 33); });
    JB('1111111', 0, 0.5); P([2], 0.3, (q) => { q.rice(1.6, 0.5, 4); q.pot(6); q.torch(4); }); G(2.7); P([1], 0.7, (q) => q.rice(1.2, 0.5, 3)); G(2.8); P([3], -0.9, (q) => { q.fence(4); q.rice(4, 1.8); q.rice(6, 0.5, 4); q.deco('pisang', 9, 1.1); }); JB('111.111', 0.1, 0.45);
    P([3, 3], 0.2, (q) => { q.torch(1.4); q.fence(5.2); q.rice(5.2, 1.8); q.rice(7, 0.5, 4); q.deco('palem', 9.4, 1.05); q.deco('semak', 15, 1); L.macet.push(q.x0 + 20.4); });
    G(2.8); P([1], 0.8, (q) => q.rice(1.2, 0.5, 3)); G(2.8); P([2, 1], -1, (q) => { q.boar(4, 9); q.rice(4.6, 2.1, 3, 1); q.pot(10); }); JB('1111..1111', 0.2, 0.42); P([2], 0.2, (q) => { q.torch(1.4); q.rice(2.6, 0.5, 4); }); JB('111111', 0, 0.4);
    P([3, 3, 1], 0.2, (q) => { q.torch(1.2); q.rice(3, 0.5, 4); q.fence(8.6); q.rice(8.6, 1.8); q.fence(13); q.deco('gapura', 6.4); q.deco('palem', 16, 1); L.macet.push(q.x0 + 22.6); L.end = q.x0 + 25.4; }); L.len = x; return L; }
  // 1. belajar: lari, lompat, gawang
  P([3, 3, 1], 0, (q) => { q.deco('gubuk', 8.6); q.deco('palem', 3.2, 1); q.deco('semak', 13.6); q.deco('pisang', 24.6, 1); q.torch(11.6); q.rice(14, 0.5, 4); q.fence(20.4); q.rice(19.7, 1.75, 2, 1.2); q.sign(14.5, 'lari'); q.sign(19.2, 'lompat'); });
  G(2.4); P([2], 0.5, (q) => { q.rice(2, 0.5, 3); q.deco('semak', 5.4, 0.9); q.pot(5.6); }); G(2.7); P([1], 0.6, (q) => q.rice(1.4, 0.5, 2)); G(2.8);
  // 2. celeng pertama
  P([3], -1, (q) => { q.torch(1.4); q.boar(4.2, 8.6); q.sign(3.0, 'celeng'); q.rice(6, 2.0, 3, 1); q.deco('pisang', 11, 1); q.deco('palem', 6.8, 1); });
  G(3); P([0], 1); G(2.7); P([0], 0.9); G(2.7); P([1], 0.7, (q) => { q.rice(1.1, 0.5, 3, 0.8); q.pot(3.2); }); G(3.2);
  // 3. lomba gawang
  P([3, 3], -2, (q) => { q.torch(1.3); if (sulit) q.tapel(17.4); q.sign(3.6, 'jamu'); q.deco('palem', 2.6, 1.05); for (const d of [5.2, 10, 14.8, 19.6]) { q.fence(d); q.rice(d, 1.8); } q.deco('gapura', 22.6); q.deco('semak', 12.4, 1.1); });
  // 4. rakit
  RAFT(10.5); P([2, 1], 0.2, (q) => { q.torch(1.3); q.rice(3, 0.5, 4); q.pot(8.4); q.deco('gubuk', 5.8, 0.95); });
  G(3.2); P([1], 0.9); G(3.1); P([0], 0.8, (q) => q.rice(1.2, 0.6)); G(2.9); P([0], -0.7); G(3.1); P([1], -0.9, (q) => q.rice(1, 0.5, 3));
  G(3); P([3, 0], 0.2, (q) => { q.torch(1.2); q.fence(4.2); if (sulit) q.tapel(13.6); q.boar(6, 11.4); q.rice(7.5, 2.1, 3, 1); q.deco('pisang', 8.8, 1.1); });
  // 5. rakit panjang lalu tangga naik
  RAFT(13, 6); P([1], 0.3, (q) => { q.torch(1.2); q.rice(2, 0.5, 2); }); G(2.6); P([0], 1.1); G(2.6); P([0], 1.1); G(2.6); P([0], 1.0, (q) => q.rice(1.2, 0.6)); G(3.4);
  P([2], -1.8, (q) => { q.fence(3.4); q.rice(3.4, 1.8); q.deco('semak', 1.2); }); G(3.3);
  // 6. lari terakhir
  P([3, 3], -0.7, (q) => { q.torch(1.3); q.deco('palem', 3.4, 1); q.fence(5.4); q.boar(8, 13.4); q.fence(15.6); q.fence(19.8); q.rice(9.5, 2.1, 3, 1); q.rice(16.6, 0.5, 3); q.deco('semak', 18, 1); });
  G(3.2); P([3], 0.3, (q) => { if (sulit) q.tapel(5.4); q.deco('pisang', 2.2, 1); q.deco('gubuk', 9.4, 1.05); L.end = q.x0 + 8.2; }); L.len = x; L.start = 3.5; return L;
}
// mod: kartu dari level Jaga yang terbawa ke level lari
export function newGame(L = buildLevel(), mod = {}) {
  const K = TINGKAT[L.sulit ? 'sulit' : 'biasa']; const s = { L, K, nyawa: K.nyawa || 0, rebut: 0, t: 0, phase: 'intro', it: 0, rice: 0, falls: 0, tempat: [], jamu: mod.kunyit ? 9 : C.botol, bt: mod.kunyit ? 9 : C.botol, mod, batu: [], batas: L.batas + (mod.temulawak ? 20 : 0), ev: [], p: { x: L.start, y: 0, vx: 0, vy: 0, dir: 1, ground: true, coy: 0, buf: 0, hurt: 0, inv: 0, kilat: 0, rem: 0, darat: 9, raft: -1, dist: 0, air: 0 }, cp: { x: L.start, y: 0 }, runtun: 0, runT: 9, maksRun: 0, karung: [], rj: { f: 0, t: 0, n: 0, kena: 0, kaget: 0, macet: false, lelah: 0, sisa: L.gerobak ? 3 : 2 }, tu: { x: L.start + (L.gerobak || L.akhir ? 6.2 : 4.2), y: 0, vx: 0, taunt: true, air: false, d: 0 } };
  s.L.rice.forEach((r) => { r.got = false; }); s.L.torches.forEach((r) => { r.on = false; }); s.L.boars.forEach((b) => { b.x = b.b; b.y = b.y0; b.vy = 0; b.dir = -1; b.gone = 0; }); s.L.ketapel.forEach((q) => { q.x = q.x0; q.y = q.y0; q.vy = 0; q.gone = 0; q.f = 0; q.t = 0; q.dir = -1; }); s.L.atap.forEach((q) => { q.t = -9; }); s.L.pots.forEach((q) => { q.hit = 0; }); s.L.rafts.forEach((r) => { r.x = r.x0; r.dx = 0; }); s.L.fences.forEach((q) => { q.hit = 0; }); s.L.bilah.forEach((q) => { q.t = -1; q.jatuh = 0; q.dy = 0; }); return s;
}
export const platAt = (L, x, pad = 0) => L.plats.find((p) => x >= p.x - pad && x <= p.x + p.w + pad);
const raftX = (r, t) => r.x0 + (r.x1 - r.x0) * (0.5 - 0.5 * Math.cos((t / r.period) * Math.PI)); // rakit selalu bergerak
// jalur tuyul: menempel tanah, melompati celah dan gawang
export function tuyulPath(L, x) {
  const p = platAt(L, x); if (p) { for (const f of L.fences) { const u = (x - f.x) / 1.25; if (Math.abs(u) < 1) return { y: p.y + 1.25 * (1 - u * u), air: true }; } return { y: p.y, air: false }; }
  const jb = L.jem.find((q) => x >= q.x0 && x <= q.x1); if (jb) return { y: jb.y, air: false };
  let a = null, b = null; for (const q of [...L.plats, ...L.jem.map((q) => ({ x: q.x0, w: q.x1 - q.x0, y: q.y }))].sort((m, n) => m.x - n.x)) { if (q.x + q.w <= x) a = q; if (!b && q.x >= x) b = q; } if (!a || !b) return { y: 0, air: false };
  const x0 = a.x + a.w, w = b.x - x0, k = (x - x0) / w; return { y: a.y + (b.y - a.y) * k + (0.9 + w * 0.14) * 4 * k * (1 - k), air: true };
}
export function step(s, inp, dt) {
  const { L, p, tu } = s; s.ev.length = 0;
  if (s.phase === 'intro') { s.it += dt; if (s.it > 1.7) { tu.taunt = false; tu.x += 7.5 * dt; tu.d += 7.5 * dt; Object.assign(tu, tuyulPath(L, tu.x)); } if (s.it > 2.9) { s.phase = 'play'; s.ev.push({ k: 'go' }); } return; }
  if (s.phase !== 'play') { s.it += dt; return; }
  const kurang = () => { if (!s.K.nyawa) return false; s.nyawa--; s.ev.push({ k: 'nyawa', n: s.nyawa }); if (s.nyawa > 0) return false; s.phase = 'lost'; s.it = 0; s.habisNyawa = true; s.ev.push({ k: 'lost' }); return true; };
  s.t += dt; if (s.t >= s.batas) { s.phase = 'lost'; s.it = 0; s.ev.push({ k: 'lost' }); return; }
  for (const r of L.rafts) { if (r.ay) { const q = r.ay; q.a = -q.amp * Math.cos((s.t / r.period) * Math.PI); const n = q.px + q.R * Math.sin(q.a), m = q.py - q.R * Math.cos(q.a); r.dx = n - r.x; r.dy = m - r.y; r.x = n; r.y = m; continue; } const n = raftX(r, s.t); r.dx = n - r.x; r.x = n; }
  p.hurt = Math.max(0, p.hurt - dt); p.inv = Math.max(0, p.inv - dt);
  p.darat += dt; p.kebal = Math.max(0, (p.kebal || 0) - dt); p.kilat = Math.max(0, p.kilat - dt); // tekanan dihitung dari penghitung ketukan (tj/td), bukan dari keadaan tombol, supaya ketukan secepat apa pun tidak hilang
  const ketuk = (n, h) => { const v = inp['t' + n]; if (v === undefined) return inp[h] && !p['h' + n]; const y = p['t' + n] !== undefined && v !== p['t' + n]; p['t' + n] = v; return y; }; const tj = ketuk('j', 'jump'), td = ketuk('d', 'dash'); p.hj = inp.jump; p.hd = inp.dash;
  p.dbuf = td ? C.buffer : p.hurt > 0 ? p.dbuf || 0 : Math.max(0, (p.dbuf || 0) - dt); const mulai = p.dbuf > 0 && p.kilat <= 0 && p.hurt <= 0; if (mulai) p.dbuf = 0;
  if (mulai) { if (s.jamu >= s.bt) { s.jamu -= s.bt; p.kilat = C.dash * (s.mod.kencur ? 1.4 : 1); p.kebal = p.kilat + 0.25; p.jumping = false; p.raft = -1; s.ev.push({ k: 'kilat' }); if (s.mod.kencur) s.ev.push({ k: 'kartu', id: 'kencur' }); } else s.ev.push({ k: 'kosong' }); }
  const ax = p.hurt > 0 ? 0 : (inp.right ? 1 : 0) - (inp.left ? 1 : 0); const A = p.ground ? C.acc : C.air;
  p.rem = p.ground && Math.abs(p.vx) > 1.5 && Math.sign(p.vx) !== ax ? p.rem + dt : 0;
  if (p.kilat > 0) p.vx = p.dir * C.dashV; else if (Math.abs(p.vx) > C.run + 0.1) p.vx -= Math.sign(p.vx) * Math.min(40 * dt, Math.abs(p.vx) - C.run);
  else if (ax) { p.dir = ax; p.vx += Math.sign(ax * C.run - p.vx) * Math.min(A * dt, Math.abs(ax * C.run - p.vx)); } else if (p.hurt <= 0 || p.ground) p.vx -= Math.sign(p.vx) * Math.min((p.ground ? 38 : 14) * dt, Math.abs(p.vx));
  p.buf = tj ? C.buffer : p.hurt > 0 && p.hurt < 0.25 ? p.buf : Math.max(0, p.buf - dt); p.naik = (p.naik || 0) + dt; p.coy = p.ground ? C.coyote : Math.max(0, p.coy - dt);
  if (p.buf > 0 && p.coy > 0 && p.hurt <= 0) { p.vy = C.jump; p.naik = 0; p.kilat = 0; p.ground = false; p.buf = p.coy = 0; p.jumping = true; p.raft = -1; s.ev.push({ k: 'jump' }); }
  if (p.jumping && !inp.jump && p.vy > 0 && p.naik >= C.minLompat) { p.vy *= C.cut; p.jumping = false; }
  if (p.kilat > 0) p.vy = 0; else p.vy -= C.g * dt * (p.vy < 0 ? 1.12 : 1); p.vy = Math.max(p.vy, -17);
  // gerak mendatar + tembok (sisi tanah & gawang)
  if (p.raft >= 0) { p.x += L.rafts[p.raft].dx; p.y += L.rafts[p.raft].dy || 0; } let nx = p.x + p.vx * dt; const solid = [...L.plats.filter((q) => q.x < p.x + 3 && q.x + q.w > p.x - 3).map((q) => [q.x, q.x + q.w, q.y, -99]), ...L.fences.filter((f) => !f.hit && Math.abs(f.x - p.x) < 2).map((f) => [f.x - f.w / 2, f.x + f.w / 2, f.y + f.h, f.y])];
  if (p.kilat > 0) for (const f of L.fences) if (!f.hit && Math.abs(f.x - p.x) < 1 && p.y < f.y + f.h) { f.hit = s.t || 0.01; s.ev.push({ k: 'patah', x: f.x, y: f.y }); }
  for (const [a, b, top, bot] of solid) if (bot < -9 && p.vy < 4 && p.y < top - 0.12 && p.y > top - C.panjat && (p.vx > 0 ? p.x < a && nx + C.w > a : p.vx < 0 && p.x > b && nx - C.w < b)) { p.y = top; p.vy = 0; s.ev.push({ k: 'panjat' }); } // tertolong di bibir tebing
  for (const [a, b, top, bot] of solid) if (p.y < top - 0.12 && p.y + C.h > bot && nx + C.w > a && nx - C.w < b) { if (p.x + C.w <= a + 0.02) { nx = a - C.w; if (p.vx > 3 && bot > -9) s.ev.push({ k: 'bump' }); p.vx = 0; } else if (p.x - C.w >= b - 0.02) { nx = b + C.w; p.vx = 0; } }
  if (nx < L.start - 3) { nx = L.start - 3; p.vx = 0; } if (nx > L.end + 1.6) { nx = L.end + 1.6; p.vx = Math.min(0, p.vx); } /* ujung lintasan: tidak bisa terlewat */ p.dist += Math.abs(nx - p.x); p.x = nx;
  for (const q of L.jem) if (p.vx > 0 && p.vy < 4 && p.y < q.y && p.y > q.y - C.panjat && p.x > q.x0 - 0.25 && p.x < q.x0 + 0.35 && L.bilah.some((b) => b.jatuh <= 0 && Math.abs(b.x - q.x0 - 0.5) < 0.1)) { p.y = q.y; p.vy = 0; } // naik ke jembatan
  // gerak tegak
  const was = p.ground, oy = p.y; p.y += p.vy * dt; p.ground = false; p.raft = -1;
  if (p.vy <= 0) { for (const [a, b, top] of solid) if (p.x + C.w * 0.8 > a && p.x - C.w * 0.8 < b && oy >= top - 0.13 && p.y <= top) { p.y = top; p.ground = true; }
    for (const a of L.atap) if (Math.abs(p.x - a.x) < a.w + C.w * 0.8 && oy >= a.y - 0.13 && p.y <= a.y) { p.y = a.y; a.t = s.t; if (a.pantul) { p.vy = C.pantul; p.jumping = false; p.kilat = 0; p.darat = 9; s.ev.push({ k: 'pantul', x: p.x, y: p.y }); } else p.ground = true; } // atap: hanya bisa diinjak dari atas; terpal memantulkan
    for (const b of L.bilah) if (b.jatuh <= 0 && Math.abs(p.x - b.x) < 0.5 + C.w * 0.6 && oy >= b.y - 0.16 && p.y <= b.y) { p.y = b.y; p.ground = true; if (b.t < 0 && Math.abs(p.x - b.x) < 0.55) { b.t = 0; s.ev.push({ k: 'retak', x: b.x, y: b.y }); } }
    L.rafts.forEach((r, i) => { if (Math.abs(p.x - r.x) < C.rakit && oy >= r.y - 0.16 && p.y <= r.y) { p.y = r.y; p.ground = true; p.raft = i; } }); if (p.ground) { if (!was && p.vy < -5) { s.ev.push({ k: 'land', v: -p.vy }); p.darat = 0; } p.vy = 0; p.jumping = false; } }
  for (const b of L.bilah) { if (b.jatuh > 0) { b.jatuh -= dt; b.vy = (b.vy || 0) - 20 * dt; b.dy += b.vy * dt; if (b.jatuh <= 0) { b.t = -1; b.dy = 0; } continue; } if (b.t >= 0 && (b.t += dt) > b.lama) { b.jatuh = C.pulih; b.vy = 0; if (Math.abs(b.x - p.x) < 14) s.ev.push({ k: 'runtuh', x: b.x, y: b.y }); if (p.ground && Math.abs(b.x - p.x) < 0.5) p.pijak = false; } }
  p.air = p.ground ? 0 : p.air + dt;
  s.runT += dt; if (s.runT > C.jedaRun && s.runtun) s.runtun = 0;
  if (p.y < C.water) { s.falls++; s.runtun = 0; s.tempat.push(Math.round(p.x)); s.ev.push({ k: 'splash', x: p.x }); Object.assign(p, { x: s.cp.x, y: s.cp.y, vx: 0, vy: 0, ground: true, hurt: 0.45, inv: 1.2, raft: -1, dir: 1, kilat: 0, jumping: false }); s.rice = Math.max(0, s.rice - 2); if (kurang()) return; }
  for (const r of L.rice) if (!r.got && Math.abs(r.x - p.x) < (s.mod.selendang ? 1.7 : 0.55) && r.y > p.y - (s.mod.selendang ? 1.2 : 0.4) && r.y < p.y + C.h + (s.mod.selendang ? 1.2 : 0.3)) { r.got = true; s.rice++; const k0 = kali(s.runtun); s.runtun++; s.runT = 0; s.maksRun = Math.max(s.maksRun, s.runtun); const k1 = kali(s.runtun); if (k1 > k0) s.ev.push({ k: 'kali', n: k1 }); const j0 = Math.floor(s.jamu / s.bt); s.jamu = Math.min(s.bt * C.maks, s.jamu + [0, 1, 1.5, 2, 2, 3][k1]); if (Math.floor(s.jamu / s.bt) > j0) s.ev.push({ k: 'botol' }); if (s.mod.selendang && (Math.abs(r.x - p.x) > 0.6 || r.y > p.y + C.h + 0.3 || r.y < p.y - 0.4)) s.ev.push({ k: 'kartu', id: 'selendang', diam: 1 }); s.ev.push({ k: 'rice', x: r.x, y: r.y }); }
  for (const o of L.torches) if (!o.on && Math.abs(o.x - p.x) < 0.7 && Math.abs(p.y - o.y) < 2) { o.on = true; s.cp = { x: o.x, y: o.y }; s.ev.push({ k: 'torch', x: o.x, y: o.y }); if (s.mod.obor) { s.jamu = Math.min(s.bt * C.maks, s.jamu + s.bt); s.ev.push({ k: 'kartu', id: 'obor' }); } if (s.mod.kentongan) { let n = 0; for (const b of L.boars) if (!b.gone && Math.abs(b.x - p.x) < 15) { b.gone = 1; b.vy = 4; b.dir = 1; n++; } for (const b of L.ketapel) if (!b.gone && Math.abs(b.x - p.x) < 15) { b.gone = 1; b.vy = 4; b.dir = 1; n++; } s.ev.push({ k: 'kartu', id: 'kentongan', n }); } }
  for (const q of L.pots) if (!q.hit && Math.abs(q.x - p.x) < 0.45 && Math.abs(p.y - q.y) < 0.6) { q.hit = s.t; s.rice += 3; s.jamu = Math.min(s.bt * C.maks, s.jamu + 3); s.ev.push({ k: 'pot', x: q.x, y: q.y }); }
  const pergi = (b) => { if (b.y > -9) { b.x += b.dir * 9 * dt; const q = platAt(L, b.x); if (!q || b.vy) { b.vy = (b.vy || 0) - 24 * dt; b.y += b.vy * dt; } } };
  const luka = (d) => { s.runtun = 0; p.vx = d * 6; p.vy = 5; p.ground = false; p.raft = -1; p.hurt = 0.5; p.inv = 1.5; const n = Math.min(4, s.rice); s.rice -= n; s.ev.push({ k: 'hurt', n }); kurang(); };
  const tabrak = (b, lebar, tinggi) => { if (Math.abs(b.x - p.x) >= lebar || p.y >= b.y + tinggi || p.y < b.y - 1.2) return; if (p.kilat > 0) { b.gone = 1; b.vy = 7; b.dir = p.dir; s.ev.push({ k: 'sikat', x: b.x, y: b.y }); } else if (p.vy < -1 && p.y > b.y + 0.45) { p.vy = 11.5; p.jumping = false; p.ground = false; b.gone = 1; b.dir = 1; b.vy = b.f === undefined ? 0 : 4; s.ev.push({ k: 'stomp', x: b.x, y: b.y }); } else if (p.inv <= 0 && p.kebal <= 0) luka(Math.sign(p.x - b.x) || -1); };
  for (const b of L.boars) { if (b.gone) { pergi(b); continue; } if (Math.abs(b.x - p.x) > 22) continue; b.x += b.dir * s.K.celeng * dt; if (b.x < b.a) b.dir = 1; if (b.x > b.b) b.dir = -1; tabrak(b, 0.78, 0.95); }
  // tuyul berketapel: membidik dengan garis terlihat, lalu menembak lurus ke tempat kita berdiri saat bidikan terkunci
  for (const b of L.ketapel) { if (b.gone) { pergi(b); continue; } const d = b.x - p.x; if (!(d > (b.f ? 0.6 : 2.6) && d < 10.5 && Math.abs(b.y - p.y) < 4.5)) { b.f = 0; b.t = Math.min(b.t, 0.35); } else { b.t += dt; if (!b.f && b.t > 0.6) { b.f = 1; b.t = 0; s.ev.push({ k: 'bidik', x: b.x, y: b.y }); }
      if (b.f) { if (b.t < s.K.bidik - 0.3) { b.bx = p.x; b.by = p.y + 0.7; } if (b.t >= s.K.bidik) { const x0 = b.x - 0.45, y0 = b.y + 0.62, l = Math.hypot(b.bx - x0, b.by - y0) || 1; s.batu.push({ x: x0, y: y0, vx: (b.bx - x0) / l * s.K.batu, vy: (b.by - y0) / l * s.K.batu, t: 0 }); b.f = 0; b.t = -0.9; s.ev.push({ k: 'tembak', x: x0, y: y0 }); } } } tabrak(b, 0.62, 1.05); }
  for (const q of s.batu) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (Math.abs(q.x - p.x) < 0.34 && q.y > p.y - 0.05 && q.y < p.y + 1.25) { if (p.kebal > 0) { q.t = 9; s.ev.push({ k: 'pecah', x: q.x, y: q.y }); } else if (p.inv <= 0) { q.t = 9; luka(Math.sign(q.vx) || -1); s.ev.push({ k: 'pecah', x: q.x, y: q.y }); } } } if (s.batu.length) s.batu = s.batu.filter((q) => q.t < 2.4);
  if (s.phase !== 'play') return;
  if (L.gerobak || L.akhir) { gerobak(s, dt, luka); return; }
  // tuyul menjaga jarak, mengejek bila kita jauh, terpojok di ujung
  const gap = tu.x - p.x; const want = tu.x >= L.end ? 0 : gap > 11.5 ? 0 : gap < 4.6 ? 7.4 : 6.3 - (gap - 4.6) * 0.62; const air = tuyulPath(L, tu.x).air; const v = air ? Math.max(want, 6) : want; tu.vx += (v - tu.vx) * Math.min(1, dt * 7); tu.x = Math.min(L.end, tu.x + tu.vx * dt); tu.d += tu.vx * dt; Object.assign(tu, tuyulPath(L, tu.x)); tu.taunt = tu.vx < 0.8 && !tu.air; tu.corner = tu.x >= L.end - 0.01;
  if (L.pasar) { if (p.x > L.end - 0.5 && p.ground) { s.phase = 'won'; s.it = 0; p.vx = 0; s.ev.push({ k: 'won' }); } } // Ucil penunjuk jalan; tujuan = gerobak di ujung pasar
  else if (Math.abs(tu.x - p.x) < 0.75 && Math.abs(tu.y - p.y) < (tu.corner ? 2.4 : 1)) { s.phase = 'won'; s.it = 0; p.vx = 0; s.ev.push({ k: 'won' }); }
}
// ---------- Level 5: Raja di atas gerobak ----------
const lantai = (L, x) => { const q = platAt(L, x); if (q) return q.y; const j = L.jem.find((m) => x >= m.x0 && x <= m.x1); return j && L.bilah.some((b) => b.jatuh <= 0 && Math.abs(b.x - x) < 0.6) ? j.y : null; };
export const ekor = (s) => s.tu.x - 1.35; // ujung belakang gerobak, tempat Raja berdiri
function gerobak(s, dt, luka) {
  const { L, p, tu, rj } = s, gap = tu.x - p.x; rj.kaget = Math.max(0, rj.kaget - dt); let want;
  if (rj.lelah > 0 && (rj.lelah -= dt) <= 0) { rj.lelah = 0; rj.sisa = L.gerobak ? 3 : 2; } // Raja kelelahan sesudah melempar beberapa karung: saat itulah ia bisa ditabrak
  if (L.gerobak) want = tu.x >= L.end + 7 ? 0 : rj.lelah > 0 ? 2.6 : gap > 13.5 ? 1.2 : gap < 7 ? 8.4 : 6.4 - (gap - 7) * 0.6; else { const t = L.macet[Math.min(2, rj.kena)]; rj.macet = tu.x >= t - 0.02; want = rj.macet ? 0 : gap > 17 ? 2.5 : 10.5; }
  const udara = tuyulPath(L, tu.x).air; tu.vx += ((udara ? Math.max(want, 6.5) : want) - tu.vx) * Math.min(1, dt * 6); const batas = L.akhir ? L.macet[Math.min(2, rj.kena)] : L.end + 7, x0 = tu.x; tu.x = Math.min(batas, tu.x + tu.vx * dt); tu.d += tu.x - x0; if (tu.x >= batas) { if (tu.vx > 3) s.ev.push({ k: 'macet', x: tu.x, y: tu.y }); tu.vx = 0; } const j = tuyulPath(L, tu.x); tu.y = j.y; tu.air = j.air;
  // Raja: angkat karung (terlihat 0,62 detik), lalu gelindingkan atau lambungkan
  rj.t += dt; const bisa = !rj.kaget && !(rj.lelah > 0) && !tu.air && gap > 3.2 && gap < 15 && platAt(L, p.x) && platAt(L, p.x + 1.5) && /* tidak melempar saat kita di jembatan: sekali kena berarti jatuh */ (L.gerobak ? tu.x < L.end + 5 : rj.macet), jeda = (L.gerobak ? 1.2 - 0.35 * Math.min(1, p.x / L.end) : [1.3, 1.0, 0.8][Math.min(2, rj.kena)]) / s.K.karung;
  rj.dekat = L.akhir && rj.macet && !rj.kaget && !(rj.lelah > 0) && gap < 3.6 && Math.abs(p.y - tu.y) < 2 ? (rj.dekat || 0) + dt : 0; if (rj.dekat > 0.35) { rj.dekat = 0; p.vx = -11; p.vy = 5.5; p.ground = false; p.raft = -1; p.hurt = 0.4; p.inv = Math.max(p.inv, 0.6); s.ev.push({ k: 'dorong', x: tu.x - 1.4, y: tu.y }); } // terlalu dekat sebelum ia lelah: didorong menjauh, tanpa luka
  if (rj.kaget) rj.f = 0; if (!rj.f && rj.t > jeda && bisa) { rj.f = 1; rj.t = 0; rj.n++; s.ev.push({ k: 'angkat', x: tu.x, y: tu.y }); }
  if (rj.f === 1 && rj.t > 0.62) { rj.f = 2; rj.t = 0; const tx = Math.min(tu.x - 3, p.x + p.vx * 0.75), ty = lantai(L, tx), x = tu.x - 1.5, y = tu.y + 2; if (rj.n % 3 === 0 && ty !== null) s.karung.push({ j: 'l', x0: x, y0: y, x, y, tx, ty, t: 0, T: 1.15, a: 0 }); else s.karung.push({ j: 'g', x, y, vx: (L.akhir ? -5.0 : -4.4) * (s.K.karung > 1 ? 1.15 : 1), vy: 1.5, t: 0, a: 0 }); s.ev.push({ k: 'lemparK', x, y }); }
  if (rj.f === 2 && rj.t > 0.35) { rj.f = 0; rj.t = 0; if ((L.akhir || s.rebut < 3) && --rj.sisa <= 0) { rj.lelah = L.gerobak ? 4.2 : s.K.nyawa ? 2.6 : 3.2; s.ev.push({ k: 'lelah', x: tu.x, y: tu.y }); } }
  const pecah = (q, hadiah) => { q.habis = true; s.ev.push({ k: 'karungpecah', x: q.x, y: q.y, hadiah }); if (hadiah) { s.rice += 1; s.jamu = Math.min(s.bt * C.maks, s.jamu + 4); } };
  for (const q of s.karung) { q.t += dt; const dx = Math.abs(q.x - p.x);
    if (q.j === 'l') { const k = Math.min(1, q.t / q.T); q.x = q.x0 + (q.tx - q.x0) * k; q.y = q.y0 + (q.ty - q.y0) * k + 3.4 * 4 * k * (1 - k) * 0.6; q.a = q.t * 7; if (k >= 1) { pecah(q, false); if (Math.abs(p.x - q.tx) < 0.8 && p.y < q.ty + 0.9 && p.y > q.ty - 1 && p.inv <= 0 && p.kebal <= 0) luka(Math.sign(p.x - q.tx) || -1); } continue; }
    q.vy -= 22 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.vx * dt / 0.34; const g = lantai(L, q.x); if (g !== null && q.y <= g && q.y > g - 0.7) { q.y = g; q.vy = q.vy < -4 ? -q.vy * 0.32 : 0; } for (const f of L.fences) if (!f.hit && Math.abs(f.x - q.x) < 0.4 && q.y < f.y + 0.6) { f.hit = s.t; s.ev.push({ k: 'patah', x: f.x, y: f.y }); }
    if (q.t > 6 || q.x < p.x - 9 || q.y < -7) { q.habis = true; continue; } if (dx < 0.52 && p.y < q.y + 0.6 && p.y + 1.2 > q.y) { if (p.kilat > 0) pecah(q, true); else if (p.vy < -1 && p.y > q.y + 0.18) { pecah(q, true); p.vy = 9.5; p.jumping = false; p.ground = false; } else if (p.inv <= 0 && p.kebal <= 0) { pecah(q, false); luka(-1); } } }
  if (s.karung.length) s.karung = s.karung.filter((q) => !q.habis);
  // menyentuh gerobak: tertahan; dengan Jamu saat tersangkut = Raja kena
  const e = ekor(s); if (p.x + C.w > e && p.x < tu.x + 1.6 && Math.abs(p.y - tu.y) < 2.6) { if (p.kilat > 0 && L.akhir && rj.macet && !rj.kaget && rj.lelah > 0) { rj.kena++; rj.kaget = 1.1; rj.lelah = 0; rj.sisa = 2 + rj.kena; rj.t = 0; s.karung.length = 0; s.jamu = Math.min(s.bt * C.maks, s.jamu + s.bt); s.rice += 4; s.ev.push({ k: 'rajakena', n: rj.kena, x: e, y: tu.y }); if (rj.kena >= 3) { s.phase = 'won'; s.it = 0; p.vx = 0; p.kilat = 0; p.x = e - 0.5; p.y = tu.y; p.vy = 0; p.ground = true; s.ev.push({ k: 'won' }); return; } }
    if (p.kilat > 0 && L.gerobak && rj.lelah > 0 && !rj.kaget && s.rebut < 3) { s.rebut++; rj.kaget = 1; rj.lelah = 0; rj.sisa = 3; rj.t = 0; s.rice += 6; s.jamu = Math.min(s.bt * C.maks, s.jamu + s.bt * 0.5); tu.vx = 9; s.ev.push({ k: 'rebut', n: s.rebut, x: e, y: tu.y }); }
    else if (p.kilat > 0 && L.akhir && rj.macet && !rj.kaget) s.ev.push({ k: 'kebalR', x: e, y: tu.y }); if (p.kilat > 0 || p.y > tu.y + 1.3) { p.vx = -8; p.vy = 5.5; p.ground = false; p.hurt = Math.max(p.hurt, 0.35); } else p.vx = Math.min(0, p.vx); p.kilat = 0; p.x = Math.min(p.x, e - C.w); }
  if (s.phase === 'play' && L.gerobak && p.x > L.end - 0.5 && p.ground) { s.phase = 'won'; s.it = 0; p.vx = 0; s.ev.push({ k: 'won' }); }
}
export const total = (L) => L.rice.length + L.pots.length * 3;
export const stars = (s) => (s.phase !== 'won' ? 0 : 1 + (s.rice >= total(s.L) * 0.6 ? 1 : 0) + (s.falls === 0 ? 1 : 0));
// ---------- bot penguji ----------
export function bot(s, sloppy = 0, rnd = Math.random) {
  const { L, p } = s; const o = { right: true, left: false, jump: false }; if (p.hurt > 0) return { right: false, left: false, jump: false }; const pl = platAt(L, p.x, 0.25); s.b ??= { hold: 0, e: 0.45 }; const B = s.b;
  if (pl && p.ground && p.x > L.end + 0.3 && !L.gerobak && !L.akhir) { o.right = false; o.left = true; return o; } // terlewat: balik ke tuyul
  if (s.ev.some((e) => e.k === 'stomp')) B.st = true; if (p.ground) B.st = false;
  if (!p.ground && B.st) { const q = platAt(L, p.x) || pl; if (q && p.x > q.x + q.w - 1.6) { o.right = false; o.left = p.vx > 0.3; } return o; }
  if (!p.ground) { o.jump = B.hold > 0 && p.vy > 0; const r = L.rafts.find((q) => p.x > q.x0 - 4 && p.x < q.x1 + 1.5); if (r && B.toRaft) { o.right = p.x < r.x - 0.2; o.left = p.x > r.x + 0.5; } return o; }
  const J = () => { o.jump = !p.hj; B.hold = 1; B.e = 0.35 + sloppy * rnd() * 0.9; };
  if (p.raft >= 0) { const r = L.rafts[p.raft], nx = { x: r.x1 + (r.sisi || 1.5) }; B.toRaft = false; if (nx.x - p.x < 3.2 && r.dx >= -0.002) { if (p.x > r.x + 0.9 || nx.x - p.x < 2.5) J(); } else { o.right = p.x < r.x + 0.4; } return o; }
  const jb = L.jem.find((q) => p.x > q.x0 - 0.3 && p.x < q.x1 - 0.05); if (!pl && jb) { const ada = (x) => L.bilah.some((b) => b.jatuh <= 0 && Math.abs(b.x - x) < 0.5 && b.y < p.y + 0.45) || (x > jb.x1 && (platAt(L, x, 0.05)?.y ?? 99) < p.y + 0.4) || L.jem.some((q) => q !== jb && x > q.x0 && x < q.x1 && q.y < p.y + 0.45); if (!ada(p.x + 0.55 + sloppy * rnd() * 0.2)) J(); return o; }
  if (s.L.gerobak || s.L.akhir) { const g = s.karung.find((q) => q.j === 'g' && q.x > p.x - 0.2 && q.x - p.x < 2.3 + (sloppy ? rnd() * 0.8 : 0) && Math.abs(q.y - p.y) < 1.2); if (g && pl) { J(); return o; } const l = s.karung.find((q) => q.j === 'l' && q.t > 0.25 && Math.abs(q.tx - p.x) < 1.5); if (l && pl && (!sloppy || rnd() > 0.5)) { const kiri = l.tx > p.x - 0.1; o.right = !kiri; o.left = kiri && p.x - pl.x > 1; return o; }
    if (s.L.gerobak && s.rj.lelah > 0.2 && pl && ekor(s) - p.x > 0 && ekor(s) - p.x < 4 && s.jamu >= s.bt && !s.rj.kaget && s.rebut < 3) o.dash = !p.hd;
    if (s.L.akhir && s.rj.macet && ekor(s) - p.x < 4 && pl) { if (!(s.rj.lelah > 0.4)) { o.right = false; return o; } if (s.jamu >= s.bt && ekor(s) - p.x > 0 && !s.rj.kaget) o.dash = !p.hd; if (ekor(s) - p.x < 1) o.right = false; return o; } }
  if (pl) { const edge = pl.x + pl.w - p.x; const f = L.fences.find((q) => q.x > p.x && q.x - p.x < 1.45 && Math.abs(q.y - p.y) < 0.3); const b = s.batu.some((q) => q.x > p.x && q.x - p.x < 1.9 && q.y > p.y - 0.1 && q.y < p.y + 1.6) || [...L.boars, ...L.ketapel].find((q) => !q.gone && q.x > p.x - 0.3 && q.x - p.x < 2.5 && Math.abs(q.y - p.y) < 0.6);
    if (f || b) J(); else if (edge < B.e && L.jem.some((q) => Math.abs(q.x0 - pl.x - pl.w) < 0.1)) { const z = L.jem.find((q) => Math.abs(q.x0 - pl.x - pl.w) < 0.1); if (L.gerobak || L.akhir) for (const b of L.bilah) if (b.jatuh > 0 && b.x > z.x0 && b.x < z.x0 + 3) { o.right = false; o.left = edge < 0.35; } } else if (edge < (L.rafts.some((q) => q.x0 > p.x && q.x0 - p.x < 4) ? 1.3 : B.e) && pl !== L.plats.at(-1)) { const r = L.rafts.find((q) => q.x0 > p.x && q.x0 - p.x < 4); if (r) { if (r.x - p.x < 3.4 && r.dx < 0) { J(); B.toRaft = true; } else { o.right = edge > 1.1; o.jump = false; } } else J(); } }
  return o;
}
export function simulate(sloppy = 0, rnd = Math.random, max = 200, no = 1, mod = {}, sulit = false) { const s = newGame(buildLevel(no, sulit), mod); let n = 0; while (n++ < max * 60 && (s.phase === 'intro' || s.phase === 'play')) step(s, s.phase === 'play' ? bot(s, sloppy, rnd) : {}, 1 / 60); return s; }
