// Kejar Tuyul — aturan murni (tanpa tampilan) supaya bisa diuji bot. Satuan: 1 = ±1 meter; y ke atas.
export const C = { g: 27, jump: 10.6, run: 6.3, acc: 44, air: 30, coyote: 0.13, buffer: 0.17, minLompat: 0.1, rakit: 1.75, laju: 3.1, panjat: 0.5, dash: 0.32, dashV: 15.5, botol: 12, maks: 2, cut: 0.42, water: -3.1, dawn: 125, w: 0.2, h: 1.35 };
export const PIECES = [2.4, 4, 7, 12];
export function buildLevel() {
  const L = { plats: [], fences: [], rice: [], torches: [], boars: [], rafts: [], pots: [], deco: [], signs: [] }; let x = -8, y = 0;
  const P = (pieces, dy = 0, fn) => { y = Math.round((y + dy) * 100) / 100; const x0 = x; let q = x; const pl = { x: x0, y, parts: [] }; for (const i of pieces) { pl.parts.push([i, q]); q += PIECES[i] - 0.15; } pl.w = q + 0.15 - x0; L.plats.push(pl); x = x0 + pl.w; fn?.({ x0, y, w: pl.w, fence: (d) => L.fences.push({ x: x0 + d, y, w: 0.46, h: 0.74 }), rice: (d, h = 0.5, n = 1, gap = 0.9) => { for (let i = 0; i < n; i++) L.rice.push({ x: x0 + d + i * gap, y: y + h }); }, torch: (d) => L.torches.push({ x: x0 + d, y, on: false }), boar: (a, b) => L.boars.push({ x: x0 + b, y, y0: y, vy: 0, a: x0 + a, b: x0 + b, dir: -1, gone: 0 }), pot: (d) => L.pots.push({ x: x0 + d, y, hit: 0 }), deco: (k, d, s = 1, back = true) => L.deco.push({ k, x: x0 + d, y, s, back }), sign: (d, t) => L.signs.push({ x: x0 + d, y, t }) }); return pl; };
  const G = (w, arc = true) => { if (arc) for (let i = 0; i < 3; i++) L.rice.push({ x: x + w * (0.2 + 0.3 * i), y: y + 1.5 + (i === 1 ? 0.45 : 0) }); x += w; };
  const RAFT = (w, period = 5.2) => { L.rafts.push({ x0: x + 1.5, x1: x + w - 1.5, y: y - 0.55, period, x: x + 1.5, dx: 0 }); x += w; };
  // 1. belajar: lari, lompat, gawang
  P([3, 3, 1], 0, (q) => { q.deco('gubuk', 8.6); q.deco('palem', 3.2, 1); q.deco('semak', 13.6); q.deco('pisang', 24.6, 1); q.torch(11.6); q.rice(14, 0.5, 4); q.fence(20.4); q.rice(19.7, 1.75, 2, 1.2); q.sign(14.5, 'lari'); q.sign(19.2, 'lompat'); });
  G(2.4); P([2], 0.5, (q) => { q.rice(2, 0.5, 3); q.deco('semak', 5.4, 0.9); q.pot(5.6); }); G(2.7); P([1], 0.6, (q) => q.rice(1.4, 0.5, 2)); G(2.8);
  // 2. celeng pertama
  P([3], -1, (q) => { q.torch(1.4); q.boar(4.2, 8.6); q.sign(3.0, 'celeng'); q.rice(6, 2.0, 3, 1); q.deco('pisang', 11, 1); q.deco('palem', 6.8, 1); });
  G(3); P([0], 1); G(2.7); P([0], 0.9); G(2.7); P([1], 0.7, (q) => { q.rice(1.1, 0.5, 3, 0.8); q.pot(3.2); }); G(3.2);
  // 3. lomba gawang
  P([3, 3], -2, (q) => { q.torch(1.3); q.sign(3.6, 'jamu'); q.deco('palem', 2.6, 1.05); for (const d of [5.2, 10, 14.8, 19.6]) { q.fence(d); q.rice(d, 1.8); } q.deco('gapura', 22.6); q.deco('semak', 12.4, 1.1); });
  // 4. rakit
  RAFT(10.5); P([2, 1], 0.2, (q) => { q.torch(1.3); q.rice(3, 0.5, 4); q.pot(8.4); q.deco('gubuk', 5.8, 0.95); });
  G(3.2); P([1], 0.9); G(3.1); P([0], 0.8, (q) => q.rice(1.2, 0.6)); G(2.9); P([0], -0.7); G(3.1); P([1], -0.9, (q) => q.rice(1, 0.5, 3));
  G(3); P([3, 0], 0.2, (q) => { q.torch(1.2); q.fence(4.2); q.boar(6, 11.4); q.rice(7.5, 2.1, 3, 1); q.deco('pisang', 8.8, 1.1); });
  // 5. rakit panjang lalu tangga naik
  RAFT(13, 6); P([1], 0.3, (q) => { q.torch(1.2); q.rice(2, 0.5, 2); }); G(2.6); P([0], 1.1); G(2.6); P([0], 1.1); G(2.6); P([0], 1.0, (q) => q.rice(1.2, 0.6)); G(3.4);
  P([2], -1.8, (q) => { q.fence(3.4); q.rice(3.4, 1.8); q.deco('semak', 1.2); }); G(3.3);
  // 6. lari terakhir
  P([3, 3], -0.7, (q) => { q.torch(1.3); q.deco('palem', 3.4, 1); q.fence(5.4); q.boar(8, 13.4); q.fence(15.6); q.fence(19.8); q.rice(9.5, 2.1, 3, 1); q.rice(16.6, 0.5, 3); q.deco('semak', 18, 1); });
  G(3.2); P([3], 0.3, (q) => { q.deco('pisang', 2.2, 1); q.deco('gubuk', 9.4, 1.05); L.end = q.x0 + 8.2; }); L.len = x; L.start = 3.5; return L;
}
export function newGame(L = buildLevel()) {
  const s = { L, t: 0, phase: 'intro', it: 0, rice: 0, falls: 0, tempat: [], jamu: C.botol, ev: [], p: { x: L.start, y: 0, vx: 0, vy: 0, dir: 1, ground: true, coy: 0, buf: 0, hurt: 0, inv: 0, kilat: 0, rem: 0, darat: 9, raft: -1, dist: 0, air: 0 }, cp: { x: L.start, y: 0 }, tu: { x: L.start + 4.2, y: 0, vx: 0, taunt: true, air: false, d: 0 } };
  s.L.rice.forEach((r) => { r.got = false; }); s.L.torches.forEach((r) => { r.on = false; }); s.L.boars.forEach((b) => { b.x = b.b; b.y = b.y0; b.vy = 0; b.dir = -1; b.gone = 0; }); s.L.pots.forEach((q) => { q.hit = 0; }); s.L.rafts.forEach((r) => { r.x = r.x0; r.v = r.dx = 0; }); s.L.fences.forEach((q) => { q.hit = 0; }); return s;
}
export const platAt = (L, x, pad = 0) => L.plats.find((p) => x >= p.x - pad && x <= p.x + p.w + pad);
// jalur tuyul: menempel tanah, melompati celah dan gawang
export function tuyulPath(L, x) {
  const p = platAt(L, x); if (p) { for (const f of L.fences) { const u = (x - f.x) / 1.25; if (Math.abs(u) < 1) return { y: p.y + 1.25 * (1 - u * u), air: true }; } return { y: p.y, air: false }; }
  let a = null, b = null; for (const q of L.plats) { if (q.x + q.w <= x) a = q; if (!b && q.x >= x) b = q; } if (!a || !b) return { y: 0, air: false };
  const x0 = a.x + a.w, w = b.x - x0, k = (x - x0) / w; return { y: a.y + (b.y - a.y) * k + (0.9 + w * 0.14) * 4 * k * (1 - k), air: true };
}
export function step(s, inp, dt) {
  const { L, p, tu } = s; s.ev.length = 0;
  if (s.phase === 'intro') { s.it += dt; if (s.it > 1.7) { tu.taunt = false; tu.x += 7.5 * dt; tu.d += 7.5 * dt; Object.assign(tu, tuyulPath(L, tu.x)); } if (s.it > 2.9) { s.phase = 'play'; s.ev.push({ k: 'go' }); } return; }
  if (s.phase !== 'play') { s.it += dt; return; }
  s.t += dt; if (s.t >= C.dawn) { s.phase = 'lost'; s.it = 0; s.ev.push({ k: 'lost' }); return; }
  // rakit menunggu di tepi dekat; berangkat saat diinjak, kembali saat ditinggal
  L.rafts.forEach((r, i) => { const naik = p.raft === i, tuju = naik ? r.x1 : r.x0, sisa = tuju - r.x, v = Math.min(naik ? C.laju : 4.2, 0.5 + Math.abs(sisa) * 2.2); r.v = (r.v || 0) + ((Math.sign(sisa) * v) - (r.v || 0)) * Math.min(1, dt * 5); r.dx = Math.abs(sisa) < 0.02 ? 0 : Math.sign(sisa) * Math.min(Math.abs(r.v * dt), Math.abs(sisa)); r.x += r.dx; });
  p.hurt = Math.max(0, p.hurt - dt); p.inv = Math.max(0, p.inv - dt);
  p.darat += dt; p.kebal = Math.max(0, (p.kebal || 0) - dt); p.kilat = Math.max(0, p.kilat - dt); // tekanan dihitung dari penghitung ketukan (tj/td), bukan dari keadaan tombol, supaya ketukan secepat apa pun tidak hilang
  const ketuk = (n, h) => { const v = inp['t' + n]; if (v === undefined) return inp[h] && !p['h' + n]; const y = p['t' + n] !== undefined && v !== p['t' + n]; p['t' + n] = v; return y; }; const tj = ketuk('j', 'jump'), td = ketuk('d', 'dash'); p.hj = inp.jump; p.hd = inp.dash;
  p.dbuf = td ? C.buffer : p.hurt > 0 ? p.dbuf || 0 : Math.max(0, (p.dbuf || 0) - dt); const mulai = p.dbuf > 0 && p.kilat <= 0 && p.hurt <= 0; if (mulai) p.dbuf = 0;
  if (mulai) { if (s.jamu >= C.botol) { s.jamu -= C.botol; p.kilat = C.dash; p.kebal = C.dash + 0.25; p.jumping = false; p.raft = -1; s.ev.push({ k: 'kilat' }); } else s.ev.push({ k: 'kosong' }); }
  const ax = p.hurt > 0 ? 0 : (inp.right ? 1 : 0) - (inp.left ? 1 : 0); const A = p.ground ? C.acc : C.air;
  p.rem = p.ground && Math.abs(p.vx) > 1.5 && Math.sign(p.vx) !== ax ? p.rem + dt : 0;
  if (p.kilat > 0) p.vx = p.dir * C.dashV; else if (Math.abs(p.vx) > C.run + 0.1) p.vx -= Math.sign(p.vx) * Math.min(40 * dt, Math.abs(p.vx) - C.run);
  else if (ax) { p.dir = ax; p.vx += Math.sign(ax * C.run - p.vx) * Math.min(A * dt, Math.abs(ax * C.run - p.vx)); } else if (p.hurt <= 0 || p.ground) p.vx -= Math.sign(p.vx) * Math.min((p.ground ? 38 : 14) * dt, Math.abs(p.vx));
  p.buf = tj ? C.buffer : p.hurt > 0 && p.hurt < 0.25 ? p.buf : Math.max(0, p.buf - dt); p.naik = (p.naik || 0) + dt; p.coy = p.ground ? C.coyote : Math.max(0, p.coy - dt);
  if (p.buf > 0 && p.coy > 0 && p.hurt <= 0) { p.vy = C.jump; p.naik = 0; p.kilat = 0; p.ground = false; p.buf = p.coy = 0; p.jumping = true; p.raft = -1; s.ev.push({ k: 'jump' }); }
  if (p.jumping && !inp.jump && p.vy > 0 && p.naik >= C.minLompat) { p.vy *= C.cut; p.jumping = false; }
  if (p.kilat > 0) p.vy = 0; else p.vy -= C.g * dt * (p.vy < 0 ? 1.12 : 1); p.vy = Math.max(p.vy, -17);
  // gerak mendatar + tembok (sisi tanah & gawang)
  if (p.raft >= 0) p.x += L.rafts[p.raft].dx; let nx = p.x + p.vx * dt; const solid = [...L.plats.filter((q) => q.x < p.x + 3 && q.x + q.w > p.x - 3).map((q) => [q.x, q.x + q.w, q.y, -99]), ...L.fences.filter((f) => !f.hit && Math.abs(f.x - p.x) < 2).map((f) => [f.x - f.w / 2, f.x + f.w / 2, f.y + f.h, f.y])];
  if (p.kilat > 0) for (const f of L.fences) if (!f.hit && Math.abs(f.x - p.x) < 1 && p.y < f.y + f.h) { f.hit = s.t || 0.01; s.ev.push({ k: 'patah', x: f.x, y: f.y }); }
  for (const [a, b, top, bot] of solid) if (bot < -9 && p.vy < 4 && p.y < top - 0.12 && p.y > top - C.panjat && (p.vx > 0 ? p.x < a && nx + C.w > a : p.vx < 0 && p.x > b && nx - C.w < b)) { p.y = top; p.vy = 0; s.ev.push({ k: 'panjat' }); } // tertolong di bibir tebing
  for (const [a, b, top, bot] of solid) if (p.y < top - 0.12 && p.y + C.h > bot && nx + C.w > a && nx - C.w < b) { if (p.x + C.w <= a + 0.02) { nx = a - C.w; if (p.vx > 3 && bot > -9) s.ev.push({ k: 'bump' }); p.vx = 0; } else if (p.x - C.w >= b - 0.02) { nx = b + C.w; p.vx = 0; } }
  if (nx < L.start - 3) { nx = L.start - 3; p.vx = 0; } p.dist += Math.abs(nx - p.x); p.x = nx;
  // gerak tegak
  const was = p.ground, oy = p.y; p.y += p.vy * dt; p.ground = false; p.raft = -1;
  if (p.vy <= 0) { for (const [a, b, top] of solid) if (p.x + C.w * 0.8 > a && p.x - C.w * 0.8 < b && oy >= top - 0.13 && p.y <= top) { p.y = top; p.ground = true; }
    L.rafts.forEach((r, i) => { if (Math.abs(p.x - r.x) < C.rakit && oy >= r.y - 0.42 && p.y <= r.y) { p.y = r.y; p.ground = true; p.raft = i; } }); if (p.ground) { if (!was && p.vy < -5) { s.ev.push({ k: 'land', v: -p.vy }); p.darat = 0; } p.vy = 0; p.jumping = false; } }
  p.air = p.ground ? 0 : p.air + dt;
  if (p.y < C.water) { s.falls++; s.tempat.push(Math.round(p.x)); s.ev.push({ k: 'splash', x: p.x }); Object.assign(p, { x: s.cp.x, y: s.cp.y, vx: 0, vy: 0, ground: true, hurt: 0.45, inv: 1.2, raft: -1, dir: 1, kilat: 0, jumping: false }); s.rice = Math.max(0, s.rice - 2); }
  for (const r of L.rice) if (!r.got && Math.abs(r.x - p.x) < 0.55 && r.y > p.y - 0.4 && r.y < p.y + C.h + 0.3) { r.got = true; s.rice++; s.jamu = Math.min(C.botol * C.maks, s.jamu + 1); s.ev.push({ k: 'rice', x: r.x, y: r.y }); }
  for (const o of L.torches) if (!o.on && Math.abs(o.x - p.x) < 0.7 && Math.abs(p.y - o.y) < 2) { o.on = true; s.cp = { x: o.x, y: o.y }; s.ev.push({ k: 'torch', x: o.x, y: o.y }); }
  for (const q of L.pots) if (!q.hit && Math.abs(q.x - p.x) < 0.45 && Math.abs(p.y - q.y) < 0.6) { q.hit = s.t; s.rice += 3; s.jamu = Math.min(C.botol * C.maks, s.jamu + 3); s.ev.push({ k: 'pot', x: q.x, y: q.y }); }
  for (const b of L.boars) { if (b.gone) { if (b.y > -9) { b.x += b.dir * 9 * dt; const q = platAt(L, b.x); if (!q || b.vy) { b.vy = (b.vy || 0) - 24 * dt; b.y += b.vy * dt; } } continue; } if (Math.abs(b.x - p.x) > 22) continue; b.x += b.dir * 3.1 * dt; if (b.x < b.a) b.dir = 1; if (b.x > b.b) b.dir = -1;
    if (Math.abs(b.x - p.x) < 0.78 && p.y < b.y + 0.95) { if (p.kilat > 0) { b.gone = 1; b.vy = 7; b.dir = p.dir; s.ev.push({ k: 'sikat', x: b.x, y: b.y }); } else if (p.vy < -1 && p.y > b.y + 0.45) { p.vy = 11.5; p.jumping = false; p.ground = false; b.gone = 1; b.dir = 1; s.ev.push({ k: 'stomp', x: b.x, y: b.y }); } else if (p.inv <= 0 && p.kebal <= 0) { const d = Math.sign(p.x - b.x) || -1; p.vx = d * 6; p.vy = 5; p.ground = false; p.hurt = 0.5; p.inv = 1.5; const n = Math.min(4, s.rice); s.rice -= n; s.ev.push({ k: 'hurt', n }); } } }
  // tuyul menjaga jarak, mengejek bila kita jauh, terpojok di ujung
  const gap = tu.x - p.x; const want = tu.x >= L.end ? 0 : gap > 11.5 ? 0 : gap < 4.6 ? 7.4 : 6.3 - (gap - 4.6) * 0.62; const air = tuyulPath(L, tu.x).air; const v = air ? Math.max(want, 6) : want; tu.vx += (v - tu.vx) * Math.min(1, dt * 7); tu.x = Math.min(L.end, tu.x + tu.vx * dt); tu.d += tu.vx * dt; Object.assign(tu, tuyulPath(L, tu.x)); tu.taunt = tu.vx < 0.8 && !tu.air; tu.corner = tu.x >= L.end - 0.01;
  if (Math.abs(tu.x - p.x) < 0.75 && Math.abs(tu.y - p.y) < 1) { s.phase = 'won'; s.it = 0; p.vx = 0; s.ev.push({ k: 'won' }); }
}
export const total = (L) => L.rice.length + L.pots.length * 3;
export const stars = (s) => (s.phase !== 'won' ? 0 : 1 + (s.rice >= total(s.L) * 0.6 ? 1 : 0) + (s.falls === 0 ? 1 : 0));
// ---------- bot penguji ----------
export function bot(s, sloppy = 0, rnd = Math.random) {
  const { L, p } = s; const o = { right: true, left: false, jump: false }; if (p.hurt > 0) return { right: false, left: false, jump: false }; const pl = platAt(L, p.x, 0.25); s.b ??= { hold: 0, e: 0.45 }; const B = s.b;
  if (s.ev.some((e) => e.k === 'stomp')) B.st = true; if (p.ground) B.st = false;
  if (!p.ground && B.st) { const q = platAt(L, p.x) || pl; if (q && p.x > q.x + q.w - 1.6) { o.right = false; o.left = p.vx > 0.3; } return o; }
  if (!p.ground) { o.jump = B.hold > 0 && p.vy > 0; const r = L.rafts.find((q) => p.x > q.x0 - 4 && p.x < q.x1 + 1.5); if (r && B.toRaft) { o.right = p.x < r.x - 0.2; o.left = p.x > r.x + 0.5; } return o; }
  const J = () => { o.jump = !p.hj; B.hold = 1; B.e = 0.35 + sloppy * rnd() * 0.9; };
  if (p.raft >= 0) { const r = L.rafts[p.raft], nx = L.plats.find((q) => q.x > r.x1); B.toRaft = false; if (nx.x - p.x < 3.2 && r.dx >= -0.02) { if (p.x > r.x + 0.9 || nx.x - p.x < 2.5) J(); } else { o.right = p.x < r.x + 0.4; } return o; }
  if (pl) { const edge = pl.x + pl.w - p.x; const f = L.fences.find((q) => q.x > p.x && q.x - p.x < 1.45 && Math.abs(q.y - p.y) < 0.3); const b = L.boars.find((q) => !q.gone && q.x > p.x - 0.3 && q.x - p.x < 2.5 && Math.abs(q.y - p.y) < 0.6);
    if (f || b) J(); else if (edge < (L.rafts.some((q) => q.x0 > p.x && q.x0 - p.x < 4) ? 1.3 : B.e) && pl !== L.plats.at(-1)) { const r = L.rafts.find((q) => q.x0 > p.x && q.x0 - p.x < 4); if (r) { if (r.x - p.x < 3.6) { J(); B.toRaft = true; } else { o.right = edge > 1.1; o.jump = false; } } else J(); } }
  return o;
}
export function simulate(sloppy = 0, rnd = Math.random, max = 200) { const s = newGame(buildLevel()); let n = 0; while (n++ < max * 60 && (s.phase === 'intro' || s.phase === 'play')) step(s, s.phase === 'play' ? bot(s, sloppy, rnd) : {}, 1 / 60); return s; }
