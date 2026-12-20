import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../benteng-samurai/engine.js';

const solo = (seed = 1) => E.newGame({ seed, bots: [null, null] });
const run = (G, sec, until) => { for (let i = 0; i < sec * 30; i++) { E.tick(G, 1 / 30); if (until && until(G)) return true; } return false; };
const play = (a, b, seed) => { const G = E.newGame({ seed, bots: [a, b] }); while (G.phase !== 'end') { E.tick(G, 0.25); G.ev.length = 0; } return G; };

test('awal permainan: beras, pagoda, kartu serang terkunci 20 detik', () => {
  const G = solo();
  assert.equal(G.P[0].rice, 150); assert.deepEqual(G.P[0].pag.map((p) => p.hp), [300, 200, 300]);
  assert.match(E.act(G, 0, { t: 'send', card: 'ninja', lane: 0 }).err, /belum siap|dibuka/);
  assert.match(E.act(G, 0, { t: 'rain', lane: 0 }).err, /terbuka/);
  run(G, 20.1); G.P[0].rice = 500;
  assert.ok(E.act(G, 0, { t: 'send', card: 'ninja', lane: 0 }).ok);
  assert.equal(G.P[1].atk.length, 3, 'Ninja datang satu regu (3)');
  assert.equal(E.act(G, 0, { t: 'send', card: 'ninja', lane: 0 }).err, 'Kartu belum siap');
});

test('pasang penjaga: beras, petak terisi, jenis kartu', () => {
  const G = solo();
  assert.ok(E.act(G, 0, { t: 'place', card: 'sawah', lane: 2, row: 0 }).ok); assert.equal(G.P[0].rice, 100);
  assert.equal(E.act(G, 0, { t: 'place', card: 'pemanah', lane: 2, row: 0 }).err, 'Petak sudah terisi');
  assert.equal(E.act(G, 0, { t: 'place', card: 'ninja', lane: 2, row: 1 }).err, 'Kartu belum siap');
  G.P[0].rice = 40; assert.equal(E.act(G, 0, { t: 'place', card: 'pemanah', lane: 1, row: 1 }).err, 'Beras kurang');
});

test('sawah menghasilkan beras di detik 6 lalu tiap 12 detik', () => {
  const G = solo(); E.act(G, 0, { t: 'place', card: 'sawah', lane: 0, row: 0 });
  const r0 = G.P[0].rice; G.ev.length = 0; run(G, 6.05);
  assert.equal(G.ev.filter((e) => e.k === 'rice' && e.b === 0).length, 1);
  run(G, 12); assert.equal(G.ev.filter((e) => e.k === 'rice' && e.b === 0).length, 2);
  assert.ok(G.P[0].rice >= r0 + 50);
});

test('ninja melompati pagar pertama sekali, lalu menebas penjaga berikutnya', () => {
  const G = solo(); const B = G.P[1];
  B.def.push({ id: 900, type: 'pagar', lane: 0, row: 5, y: 5.5, hp: 60, max: 60, cd: 0, atk: -1 });
  B.def.push({ id: 901, type: 'pagar', lane: 0, row: 2, y: 2.5, hp: 60, max: 60, cd: 0, atk: -1 });
  B.atk.push({ id: 1, type: 'ninja', lane: 0, x: 0, y: 7, hp: 14, max: 14, st: 'walk', t: 0, jumped: false, ph: 0 });
  assert.ok(run(G, 10, () => B.atk[0].jumped), 'melompat');
  assert.ok(run(G, 10, () => B.atk[0].st === 'hit'));
  assert.equal(B.atk[0].tgt, 901, 'pagar kedua harus ditebas, tidak dilompati');
});

test('pemanah ×2 ke ninja; oni ×1.5 ke pagar; ninja membakar sawah ×2', () => {
  const G = solo(); const B = G.P[1];
  B.def.push({ id: 900, type: 'pemanah', lane: 1, row: 1, y: 1.5, hp: 10, max: 10, cd: 0, atk: -1 });
  B.atk.push({ id: 1, type: 'ninja', lane: 1, x: 1, y: 6.5, hp: 14, max: 14, st: 'walk', t: 0, jumped: false, ph: 0 });
  run(G, 3, () => B.atk[0].hp < 14); assert.equal(B.atk[0].hp, 10);
  const H = solo(); const C = H.P[1];
  C.def.push({ id: 900, type: 'pagar', lane: 2, row: 4, y: 4.5, hp: 60, max: 60, cd: 0, atk: -1 });
  C.def.push({ id: 901, type: 'sawah', lane: 3, row: 3, y: 3.5, hp: 6, max: 6, cd: 0, atk: -1, prodT: 99 });
  C.atk.push({ id: 1, type: 'oni', lane: 2, x: 2, y: 5.6, hp: 50, max: 50, st: 'walk', t: 0, jumped: false, ph: 0 });
  C.atk.push({ id: 2, type: 'ninja', lane: 3, x: 3, y: 4.4, hp: 14, max: 14, st: 'walk', t: 0, jumped: false, ph: 0 });
  run(H, 2); assert.equal(C.def.find((d) => d.id === 900).hp, 60 - 12);
  assert.ok(!C.def.find((d) => d.id === 901), 'sawah 6 nyawa habis oleh 2 tebasan ninja (4 per tebasan)');
});

test('pagoda runtuh per sepertiga nyawa; tiga pagoda roboh = kalah', () => {
  const G = solo(); G.ev.length = 0;
  E.dmgPagoda(G, 1, 0, 100); assert.equal(G.ev.filter((e) => e.k === 'floor').length, 1);
  E.dmgPagoda(G, 1, 0, 250); assert.equal(G.ev.filter((e) => e.k === 'floor').length, 3);
  assert.equal(G.ev.filter((e) => e.k === 'pagDown').length, 1); assert.equal(G.phase, 'play');
  E.dmgPagoda(G, 1, 1, 999); E.dmgPagoda(G, 1, 2, 999);
  assert.equal(G.phase, 'end'); assert.equal(G.winner, 0); assert.equal(G.reason, 'Ketiga pagoda roboh');
});

test('waktu habis: pagoda terbanyak menang; seri → babak penentuan; pagoda pertama roboh kalah', () => {
  const A = solo(); E.dmgPagoda(A, 1, 1, 999); A.t = E.GAME_SEC - 0.01; run(A, 0.1);
  assert.equal(A.winner, 0); assert.match(A.reason, /Waktu habis/);
  const B = solo(); B.t = E.GAME_SEC - 0.01; run(B, 0.1); assert.equal(B.phase, 'sd');
  B.P[0].rice = 500; B.P[0].cd.oni = 0; assert.ok(E.act(B, 0, { t: 'send', card: 'oni', lane: 0 }).ok);
  assert.equal(B.P[1].atk[0].max, 50 * E.SD_HP, 'pasukan babak penentuan lebih kuat');
  E.dmgPagoda(B, 0, 2, 999); assert.equal(B.winner, 1); assert.match(B.reason, /roboh pertama/);
  const C = solo(); C.t = E.GAME_SEC - 0.01; run(C, 0.1); E.dmgPagoda(C, 1, 0, 10); C.t = E.GAME_SEC + E.SD_SEC - 0.01; run(C, 0.1);
  assert.equal(C.winner, 0); assert.match(C.reason, /sisa nyawa/);
  const D = solo(); D.t = E.GAME_SEC + E.SD_SEC - 0.01; D.phase = 'sd'; run(D, 0.1); assert.equal(D.winner, -1);
});

test('Hujan Panah: sekali per laga, 12 kerusakan ke semua penyerang di jalur itu', () => {
  const G = solo(); run(G, 20.1); const B = G.P[0];
  for (let i = 0; i < 3; i++) B.atk.push({ id: 50 + i, type: 'oni', lane: 4, x: 4, y: 9 - i, hp: 50, max: 50, st: 'walk', t: 0, ph: 0 });
  assert.ok(E.act(G, 0, { t: 'rain', lane: 4 }).ok); run(G, 1);
  assert.deepEqual(B.atk.map((a) => a.hp), [38, 38, 38]);
  assert.equal(E.act(G, 0, { t: 'rain', lane: 3 }).err, 'Hujan Panah sudah dipakai');
});

test('pagoda menembak penyerang di kakinya', () => {
  const G = solo(); const B = G.P[0];
  B.atk.push({ id: 7, type: 'ninja', lane: 2, x: 2, y: E.SIEGE_Y, hp: 14, max: 14, st: 'siege', t: 0, pg: 1, ph: 0 });
  assert.ok(run(G, 6, () => B.atk[0].st === 'gone'), 'ninja yang lolos tetap bisa dikalahkan');
  assert.ok(B.pag[1].hp < 200 && B.pag[1].hp > 170);
});

test('bot vs bot: semua laga selesai ≤ 7,5 menit, hasil tidak berat sebelah, hasil sama untuk seed sama', () => {
  let w = [0, 0], draws = 0;
  for (let s = 1; s <= 24; s++) { const G = play('mudah', 'mudah', s * 31); assert.ok(G.t <= E.GAME_SEC + E.SD_SEC + 0.5); if (G.winner < 0) draws++; else w[G.winner]++; }
  assert.ok(w[0] >= 6 && w[1] >= 6, `sebaran menang ${w}`); assert.ok(draws <= 3, `seri ${draws}`);
  const a = play('mudah', 'sulit', 99), b = play('mudah', 'sulit', 99); assert.equal(a.t, b.t); assert.equal(a.winner, b.winner);
});

test('urutan kesulitan: Sulit > Mudah, dan Sulit tahan serbuan satu jalur (sisi papan bergantian)', () => {
  E.BOT.uji_rush = { ...E.BOT.mudah, fixLane: 2 };
  const rate = (x, y, n) => { let k = 0; for (let s = 1; s <= n; s++) { const flip = s % 2 === 0; const G = play(flip ? x : y, flip ? y : x, s * 17); if (G.winner === (flip ? 1 : 0)) k++; } return k / n; };
  assert.ok(rate('mudah', 'sulit', 60) >= 0.6, 'Sulit menang ≥60% atas Mudah');
  assert.ok(rate('uji_rush', 'sulit', 40) >= 0.65, 'Sulit menang ≥65% atas penyerbu satu jalur');
  delete E.BOT.uji_rush;
});

test('bonus beras Sulit setelah pagodanya roboh; pemain manusia tidak dapat', () => {
  const G = E.newGame({ seed: 5, bots: [null, 'sulit'] }); G.ev.length = 0;
  const r1 = G.P[1].rice; E.dmgPagoda(G, 1, 0, 999);
  assert.equal(G.P[1].rice, r1 + E.BOT.sulit.lossBonus.once); assert.equal(G.P[1].bonusMult, E.BOT.sulit.lossBonus.passive);
  assert.equal(G.ev.filter((e) => e.k === 'bonus').length, 1);
  E.dmgPagoda(G, 1, 2, 999); assert.equal(G.ev.filter((e) => e.k === 'bonus').length, 1, 'bonus hanya sekali');
  const r0 = G.P[0].rice; E.dmgPagoda(G, 0, 0, 999); assert.equal(G.P[0].rice, r0); assert.equal(G.P[0].bonusMult, undefined);
});

// ---------- PvP: langkah tetap, salin keadaan, sinkronisasi dua HP (20 Des 2026) ----------
import * as Sy from '../benteng-samurai/sync.js';
function lcg(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
// pemain tiruan: memilih perintah sah dari keadaan yang ia lihat
function randomCmd(G, p, R) {
  const me = G.P[p]; const cards = E.CARDS.filter((c) => me.cd[c] <= 0 && me.rice >= E.UNITS[c].cost);
  if (me.rain && G.t > E.RAIN.openAt && R() < 0.02) return { t: 'rain', lane: Math.floor(R() * 5) };
  if (!cards.length || R() < 0.5) return null;
  const card = cards[Math.floor(R() * cards.length)];
  if (E.UNITS[card].kind === 'atk') return G.t >= E.OPEN_SEC ? { t: 'send', card, lane: Math.floor(R() * 5) } : null;
  return { t: 'place', card, lane: Math.floor(R() * 5), row: Math.floor(R() * E.ROWS) };
}
test('salin keadaan & sidik jari: hasil salinan berjalan identik dengan aslinya', () => {
  const A = E.newGame({ seed: 77, bots: ['mudah', 'sulit'] }); for (let i = 0; i < 1200; i++) E.fixedStep(A);
  const pvp = E.newGame({ seed: 5, bots: [null, null] }); const R = lcg(3);
  for (let i = 0; i < 900; i++) { for (const p of [0, 1]) { const c = randomCmd(pvp, p, R); if (c) E.act(pvp, p, c); } E.fixedStep(pvp); }
  const B = E.restore(E.snapshot(pvp)); assert.equal(E.stateHash(B), E.stateHash(pvp));
  const R1 = lcg(9), R2 = lcg(9);
  for (let i = 0; i < 1500; i++) { for (const p of [0, 1]) { const c1 = randomCmd(pvp, p, R1), c2 = randomCmd(B, p, R2); if (c1) E.act(pvp, p, c1); if (c2) E.act(B, p, c2); } E.fixedStep(pvp); E.fixedStep(B); }
  assert.equal(E.stateHash(B), E.stateHash(pvp)); assert.equal(B.rand(), pvp.rand(), 'acak berbenih ikut tersalin');
  assert.ok(A.n === 1200 && A.t > 39.9);
});

// jaringan tiruan: jeda acak, sebagian pesan perintah tamu hilang lalu dikirim ulang
function runPvp({ seed, lat = [40, 250], drop = 0.05, corruptAt = -1, maxMs = 420000 }) {
  const R = lcg(seed); const G0 = E.newGame({ seed, bots: [null, null] });
  const H = new Sy.Host(E.restore(E.snapshot(G0))); const Gs = new Sy.Guest(E.restore(E.snapshot(G0)));
  const q = []; const send = (at, fn) => q.push({ at, fn }); const L = () => lat[0] + R() * (lat[1] - lat[0]);
  let ack = { n: 0, seq: 0 }, lastFront = -1e9, lastAck = -1e9, pending = new Map(), kk = 0, stalls = 0, resyncs = 0, needSync = false;
  const RH = lcg(seed + 1), RG = lcg(seed + 2); const execG = []; Gs.onExec = (c, r) => { if (c.p === 1) execG.push(r.ok); };
  for (let t = 0; t < maxMs; t += 16) {
    for (let i = q.length - 1; i >= 0; i--) if (q[i].at <= t) { const m = q.splice(i, 1)[0]; m.fn(); }
    // host: berjalan sesuai waktu nyata, berhenti bila tamu tertinggal
    const target = Math.floor(t / (1000 / 30)); let newCmd = false;
    if (H.G.phase !== 'end' && R() < 0.06) { const c = randomCmd(H.G, 0, RH); if (c) { H.local(0, c); newCmd = true; } }
    while (H.G.n < target && H.G.n - ack.n <= Sy.MAXLAG && H.G.phase !== 'end') H.step();
    if (H.G.n < target && H.G.n - ack.n > Sy.MAXLAG) stalls++;
    if (newCmd || t - lastFront >= 100) { lastFront = t; const f = JSON.parse(JSON.stringify(H.front(ack.seq))); send(t + L(), () => Gs.onFront(f)); }
    // tamu
    if (Gs.G.phase !== 'end' && R() < 0.06) { const c = randomCmd(Gs.G, 1, RG); if (c) { const k = 'k' + (++kk); pending.set(k, { c, at: t }); if (R() > drop) send(t + L(), () => H.remote(1, k, c)); } }
    for (const [k, v] of pending) { if (H.keys.has(k) && Gs.cmds.size && [...Gs.cmds.values()].some((x) => x.k === k)) pending.delete(k); else if (t - v.at > 1500) { v.at = t; send(t + L(), () => H.remote(1, k, v.c)); } }
    for (let s = 0; s < 8 && Gs.canStep(); s++) Gs.step();
    if (t === corruptAt) Gs.G.P[1].rice += 7; // sengaja dibuat menyimpang
    if (Gs.bad && !needSync) { needSync = true; resyncs++; send(t + L(), () => { const snap = E.snapshot(H.G); send(t + 2 * L(), () => { Gs.reset(E.restore(snap)); needSync = false; }); }); }
    if (t - lastAck >= 250) { lastAck = t; const a = Gs.ack(); send(t + L(), () => { ack = a; }); }
    if (H.G.phase === 'end' && Gs.G.phase === 'end' && Gs.G.n >= H.G.n) break;
  }
  return { H, Gs, stalls, resyncs, execG };
}
test('PvP tiruan: jeda 40–250 ms + 5% pesan hilang → kedua HP berakhir identik', () => {
  for (const seed of [11, 12, 13]) {
    const { H, Gs, resyncs } = runPvp({ seed });
    assert.equal(H.G.phase, 'end', 'laga selesai'); assert.equal(Gs.G.n, H.G.n);
    assert.equal(E.stateHash(Gs.G), E.stateHash(H.G), 'keadaan akhir sama'); assert.equal(resyncs, 0, 'tanpa salin ulang');
    assert.equal(Gs.G.winner, H.G.winner); assert.ok(H.log.some((c) => c.p === 1) && H.log.some((c) => c.p === 0));
  }
});
test('PvP tiruan: keadaan tamu sengaja dirusak → ketahuan lewat sidik jari lalu pulih dari salinan host', () => {
  const { H, Gs, resyncs } = runPvp({ seed: 21, corruptAt: 16 * 1500 });
  assert.ok(resyncs >= 1); assert.equal(E.stateHash(Gs.G), E.stateHash(H.G));
});
test('PvP tiruan: sinyal sangat buruk (300–1200 ms) → host menunggu, tetap identik', () => {
  const { H, Gs, stalls } = runPvp({ seed: 31, lat: [300, 1200], drop: 0.15 });
  assert.ok(stalls > 0, 'host sempat menunggu tamu'); assert.equal(E.stateHash(Gs.G), E.stateHash(H.G));
});
test('host dimuat ulang: simpanan + log diputar ulang menghasilkan keadaan yang sama', () => {
  const G0 = E.newGame({ seed: 41, bots: [null, null] }); const H = new Sy.Host(E.restore(E.snapshot(G0))); const R = lcg(4);
  let save = null;
  for (let i = 0; i < 2400; i++) { for (const p of [0, 1]) { const c = randomCmd(H.G, p, R); if (c && R() < 0.2) (p ? H.remote(1, 'g' + i, c) : H.local(0, c)); } H.step(); if (H.G.n % Sy.SAVE_EVERY === 0) save = { n: H.G.n, seq: H.seq, s: E.snapshot(H.G) }; }
  const fromSave = Sy.Host.resume(E.restore(save.s), H.log.filter((c) => c.s > 0), H.G.n);
  const fromStart = Sy.Host.resume(E.restore(E.snapshot(G0)), H.log, H.G.n);
  assert.equal(E.stateHash(fromSave.G), E.stateHash(H.G)); assert.equal(E.stateHash(fromStart.G), E.stateHash(H.G));
  assert.equal(fromSave.seq, H.seq); assert.ok(fromSave.keys.has('g5') || [...H.keys].length === fromSave.keys.size);
});
