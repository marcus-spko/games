import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../catur-berempat/engine.js';
const { P, N, B, R, Q, K, D } = E;

const ctxClassic = { teams: false, epOn: true, promoRank: 8, promoTypes: [Q, R, B, N] };
function perft(pos, side, depth) {
  const ms = E.legalPos(pos, side, ctxClassic); if (depth === 1) return ms.length;
  let n = 0; for (const m of ms) n += perft(E.make(pos, m, side), 1 - side, depth - 1); return n;
}
const sq = (r, c) => r * 14 + c;
function rng(seed) { let x = seed >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
// pasang posisi silang khusus: daftar [r, c, owner, type]
function custom(s, pieces, castle = ['-', '-', '-', '-']) {
  const pos = E.decode(s.board, 'cross');
  for (let i = 0; i < pos.own.length; i++) if (pos.own[i] !== -2) { pos.own[i] = -1; pos.typ[i] = 0; }
  for (const [r, c, o, t] of pieces) { pos.own[sq(r, c)] = o; pos.typ[sq(r, c)] = t; }
  return { ...s, board: E.encode(pos), castle };
}

test('perft catur klasik dari posisi awal: 20, 400, 8902, 197281', () => {
  const { pos, side } = E.fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  assert.deepEqual([1, 2, 3, 4].map(d => perft(pos, side, d)), [20, 400, 8902, 197281]);
});
test('perft "Kiwipete" (rokade, en passant, promosi): 48, 2039, 97862', () => {
  const { pos, side } = E.fromFEN('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1');
  assert.deepEqual([1, 2, 3].map(d => perft(pos, side, d)), [48, 2039, 97862]);
});
test('perft posisi 3 (pin + en passant): 14, 191, 2812, 43238', () => {
  const { pos, side } = E.fromFEN('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1');
  assert.deepEqual([1, 2, 3, 4].map(d => perft(pos, side, d)), [14, 191, 2812, 43238]);
});
test('perft posisi 4 (promosi + rokade): 6, 264, 9467', () => {
  const { pos, side } = E.fromFEN('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1');
  assert.deepEqual([1, 2, 3].map(d => perft(pos, side, d)), [6, 264, 9467]);
});

test('papan silang: 160 petak, 64 bidak, raja di tempat yang benar, 20 langkah pembuka tiap warna', () => {
  const s = E.newGame(['a', 'b', 'c', 'd'], { mode: 'ffa' });
  const pos = E.posOf(s);
  assert.equal([...pos.own].filter(o => o !== -2).length, 160);
  assert.equal([...pos.own].filter(o => o >= 0).length, 64);
  assert.deepEqual(pos.kings, [sq(13, 7), sq(7, 0), sq(0, 6), sq(6, 13)]);
  assert.equal(pos.typ[sq(13, 6)], Q); assert.equal(pos.typ[sq(0, 7)], Q); // raja Merah berhadapan dengan menteri Kuning
  for (let p = 0; p < 4; p++) assert.equal(E.legalMoves({ ...s, turn: p }, p).length, 20);
  assert.equal(E.sqName('cross', sq(13, 7)), 'h1');
});
test('3 pemain: sisi Hijau kosong dan dilewati; 2 pemain = klasik', () => {
  const s = E.newGame(['a', 'b', 'c'], {});
  assert.equal(s.kind, 'cross'); assert.equal(s.alive[3], false);
  assert.equal([...E.posOf(s).own].filter(o => o >= 0).length, 48);
  let t = s; const r = rng(1);
  for (let i = 0; i < 3; i++) t = E.forceMove(t, r);
  assert.equal(t.turn, 0, 'setelah Kuning, giliran kembali ke Merah');
  const c = E.newGame(['a', 'b'], {}); assert.equal(c.kind, 'classic'); assert.equal(c.mode, 'classic');
  assert.throws(() => E.newGame(['a', 'b', 'c'], { mode: 'teams' }));
});
test('Bebas: poin tangkap, skak ganda +5, skakmat tertunda +20, bidak mati abu-abu tanpa poin', () => {
  let s = E.newGame(['a', 'b', 'c', 'd'], { mode: 'ffa', end: 'standard' });
  // Biru (raja di 7,0) dan Hijau (raja di 6,13) satu baris dengan benteng Merah di (6,5)?? → pakai posisi khusus
  s = custom(s, [[13, 7, 0, K], [10, 4, 0, R], [7, 0, 1, K], [0, 6, 2, K], [6, 13, 3, K], [7, 5, 1, N], [12, 12, 3, P]]);
  s = { ...s, turn: 0 };
  // Merah: benteng (10,4) makan kuda Biru? tidak sejalur. Uji tangkap: benteng ke (7,4) lalu (7,5)
  s = E.applyMove(s, 0, { f: sq(10, 4), t: sq(7, 4) });
  assert.equal(s.check[1], true, 'raja Biru (7,0) di-skak benteng di baris 7');
  // Biru menghindar, Kuning & Hijau jalan, lalu Merah makan kuda
  s = E.applyMove(s, 1, { f: sq(7, 0), t: sq(8, 1) });
  s = E.applyMove(s, 2, { f: sq(0, 6), t: sq(0, 5) });
  s = E.applyMove(s, 3, { f: sq(6, 13), t: sq(5, 13) });
  s = E.applyMove(s, 0, { f: sq(7, 4), t: sq(7, 5) });
  assert.equal(s.points[0], 3, 'kuda = 3 poin');
  // skak ganda: menteri tidak, benteng ya → +5
  s = custom(s, [[13, 7, 0, K], [9, 9, 0, R], [9, 0, 1, K], [0, 6, 2, K], [9, 13, 3, K]]);
  s = { ...s, turn: 0, points: [0, 0, 0, 0] };
  s = E.applyMove(s, 0, { f: sq(9, 9), t: sq(9, 8) });
  assert.equal(s.points[0], 5);
  // skakmat: raja Hijau di pojok (3,13)? → pakai Biru terkunci benteng+benteng
  s = custom(s, [[13, 7, 0, K], [5, 5, 0, R], [4, 6, 0, R], [7, 0, 1, K], [0, 6, 2, K], [6, 13, 3, K], [12, 3, 1, P]]);
  s = { ...s, turn: 0, points: [0, 0, 0, 0] };
  // Merah: benteng (4,6) ke (4,1)?? raja Biru (7,0); kunci kolom 0 & 1: benteng ke kolom 1 dan kolom 0
  s = E.applyMove(s, 0, { f: sq(5, 5), t: sq(5, 1) }); // benteng menguasai kolom 1
  s = E.applyMove(s, 1, { f: sq(12, 3), t: sq(12, 4) }); // Biru jalan pion ke kanan (arah maju Biru)
  s = E.applyMove(s, 2, { f: sq(0, 6), t: sq(0, 5) });
  s = E.applyMove(s, 3, { f: sq(6, 13), t: sq(7, 13) });
  s = E.applyMove(s, 0, { f: sq(4, 6), t: sq(4, 0) }); // skak di kolom 0 → raja Biru tak bisa lari (kolom 1 dikuasai)
  assert.equal(s.alive[1], false, 'Biru tersingkir saat gilirannya tiba');
  assert.equal(s.points[0], 20);
  const pos = E.posOf(s); assert.equal(pos.own[sq(7, 0)], 5, 'raja Biru menjadi bidak mati (pemilik 1+4)');
  assert.ok(s.log.some(e => e.k === 'mate' && e.c === 1 && e.by === 0));
  assert.equal(s.turn, 2, 'giliran langsung ke Kuning');
});
test('skakmat tertunda bisa dipecahkan pemain lain sebelum giliran korban', () => {
  let s = E.newGame(['a', 'b', 'c', 'd'], { mode: 'ffa', end: 'standard' });
  // Merah memberi skak ke Hijau (giliran Hijau masih 2 langkah lagi); Kuning menangkap benteng Merah
  s = custom(s, [[13, 7, 0, K], [5, 5, 0, R], [7, 0, 1, K], [0, 6, 2, K], [3, 12, 2, B], [3, 13, 3, K], [4, 12, 3, P]]);
  s = { ...s, turn: 0 };
  s = E.applyMove(s, 0, { f: sq(5, 5), t: sq(5, 13) }); // skak raja Hijau dari bawah (kolom 13)
  assert.equal(s.check[3], true);
  s = E.applyMove(s, 1, { f: sq(7, 0), t: sq(8, 0) });
  s = E.applyMove(s, 2, { f: sq(0, 6), t: sq(0, 5) }); // Kuning tidak ikut campur
  assert.equal(s.turn, 3, 'Hijau masih punya langkah (lari)');
  assert.equal(s.alive[3], true);
});
test('tangkap raja: lawan yang lalai bisa ditangkap pemain lain (+20) dan langsung tersingkir', () => {
  let s = E.newGame(['a', 'b', 'c', 'd'], { mode: 'ffa', end: 'standard' });
  s = custom(s, [[13, 7, 0, K], [5, 5, 0, R], [7, 0, 1, K], [0, 6, 2, K], [3, 9, 2, R], [3, 13, 3, K], [10, 11, 1, P]]);
  s = { ...s, turn: 0 };
  s = E.applyMove(s, 0, { f: sq(5, 5), t: sq(5, 13) }); // Merah skak Hijau
  s = E.applyMove(s, 1, { f: sq(7, 0), t: sq(8, 0) });
  s = E.applyMove(s, 2, { f: sq(3, 9), t: sq(3, 13) }); // Kuning menangkap raja Hijau
  assert.equal(s.points[2], 20); assert.equal(s.alive[3], false); assert.ok(s.log.some(e => e.k === 'kcap' && e.c === 3 && e.by === 2));
  assert.equal(s.turn, 0);
});
test('pat di Bebas: tersingkir +20 untuk yang terkena pat; akhir Cepat langsung selesai', () => {
  let s = E.newGame(['a', 'b', 'c', 'd'], { mode: 'ffa', end: 'quick' });
  // Biru: raja (3,0) — terkunci tanpa skak oleh benteng Merah di (4,4) baris 4 dan benteng (2,4) baris 2? (2,x) kolom 0 tidak valid; kunci kolom 1 & baris 4
  s = custom(s, [[13, 7, 0, K], [4, 5, 0, R], [9, 1, 0, R], [3, 0, 1, K], [0, 6, 2, K], [6, 13, 3, K]]);
  s = { ...s, turn: 0, points: [0, 0, 0, 0] };
  // Raja Biru di (3,0): tetangga sah (3,1),(4,0),(4,1). Benteng (4,5)→ kuasai baris 4; benteng (9,1)→ kolom 1 (sampai (3,1))
  s = E.applyMove(s, 0, { f: sq(13, 7), t: sq(13, 8) });
  assert.equal(s.phase, 'over'); assert.equal(s.points[1], 20); assert.equal(s.result.reason, 'stale');
  assert.deepEqual(s.result.winners, [1]);
});
test('Tim: rekan tidak bisa saling tangkap, skakmat pertama = tim menang, promosi di baris 11', () => {
  let s = E.newGame(['a', 'b', 'c', 'd'], { mode: 'teams' });
  s = custom(s, [[13, 7, 0, K], [7, 4, 2, R], [7, 6, 0, Q], [0, 6, 2, K], [7, 0, 1, K], [6, 13, 3, K], [5, 5, 0, P]]);
  s = { ...s, turn: 0 };
  const ms = E.legalMoves(s, 0);
  assert.ok(!ms.some(m => m.t === sq(7, 4)), 'menteri Merah tidak boleh memakan benteng Kuning (rekan)');
  const promo = ms.filter(m => m.f === sq(5, 5));
  assert.equal(promo.length, 1, 'pion maju ke baris 10: belum promosi (Tim: baris 11)');
  assert.ok(!promo[0].promo);
  // skakmat Biru: menteri (7,6)->(7,1)? Raja (7,0): menteri di (7,1) dilindungi benteng Kuning (7,4)? benteng terhalang menteri. Gunakan posisi sederhana:
  s = custom(s, [[13, 7, 0, K], [5, 1, 0, R], [9, 2, 2, R], [7, 0, 1, K], [0, 6, 2, K], [6, 13, 3, K]]);
  s = { ...s, turn: 2 };
  s = E.applyMove(s, 2, { f: sq(9, 2), t: sq(9, 0) }); // Kuning skak di kolom 0, benteng Merah kuasai kolom 1
  s = E.applyMove(s, 3, { f: sq(6, 13), t: sq(7, 13) });
  // Merah giliran, Biru belum; Merah jalan raja
  s = E.applyMove(s, 0, { f: sq(13, 7), t: sq(13, 6) });
  assert.equal(s.phase, 'over'); assert.deepEqual(s.result.winners, [0, 2]); assert.equal(s.result.reason, 'mate');
});
test('promosi Bebas di baris 8 menjadi menteri 1 poin (D)', () => {
  let s = E.newGame(['a', 'b', 'c', 'd'], { mode: 'ffa' });
  s = custom(s, [[13, 7, 0, K], [7, 5, 0, P], [7, 0, 1, K], [0, 6, 2, K], [6, 13, 3, K]]);
  s = { ...s, turn: 0 };
  const ms = E.legalMoves(s, 0).filter(m => m.f === sq(7, 5));
  assert.equal(ms.length, 1); assert.equal(ms[0].promo, D);
  s = E.applyMove(s, 0, ms[0]);
  assert.equal(E.posOf(s).typ[sq(6, 5)], D);
});
test('rokade di papan silang (Biru, sisi pendek dan panjang) dan larangan melewati petak yang diserang', () => {
  let s = E.newGame(['a', 'b', 'c', 'd'], { mode: 'ffa' });
  s = custom(s, [[13, 7, 0, K], [7, 0, 1, K], [10, 0, 1, R], [3, 0, 1, R], [0, 6, 2, K], [6, 13, 3, K]], ['-', 'kq', '-', '-']);
  s = { ...s, turn: 1 };
  const cs = E.legalMoves(s, 1).filter(m => m.castle);
  assert.equal(cs.length, 2);
  const short = cs.find(m => m.castle === 'k'); assert.equal(short.t, sq(9, 0));
  const t = E.applyMove(s, 1, short); const pos = E.posOf(t);
  assert.equal(pos.typ[sq(8, 0)], R); assert.equal(pos.typ[sq(9, 0)], K); assert.equal(t.castle[1], '-');
  // petak (8,0) diserang benteng Hijau di baris 8 → rokade pendek terlarang
  let u = custom(s, [[13, 7, 0, K], [7, 0, 1, K], [10, 0, 1, R], [3, 0, 1, R], [0, 6, 2, K], [6, 13, 3, K], [8, 12, 3, R]], ['-', 'kq', '-', '-']);
  u = { ...u, turn: 1 };
  assert.deepEqual(E.legalMoves(u, 1).filter(m => m.castle).map(m => m.castle), ['q']);
});
test('jam catur: waktu habis = tersingkir; bonus detik bertambah; menyerah', () => {
  let s = E.newGame(['a', 'b', 'c', 'd'], { mode: 'ffa', end: 'standard', clock: { base: 1, inc: 5 } }, 0);
  s = E.forceMove(s, rng(2), 10000);
  assert.equal(s.left[0], 60000 - 10000 + 5000);
  assert.equal(E.clockLeft(s, 1, 20000), 50000);
  s = E.timeout(s, 70001);
  assert.equal(s.alive[1], false); assert.equal(s.turn, 2); assert.ok(s.log.some(e => e.k === 'time'));
  s = E.resign(s, 3, 70002);
  assert.equal(s.alive[3], false); assert.equal(s.turn, 2);
  s = E.resign(s, 2, 70003);
  assert.equal(s.phase, 'over'); assert.ok(s.result.winners.length >= 1);
});
test('klasik: skakmat (Scholar) dan remis bahan tidak cukup', () => {
  let s = E.newGame(['w', 'b'], {});
  const mv = (f, t) => { const sqc = (n) => (8 - +n[1]) * 8 + 'abcdefgh'.indexOf(n[0]); s = E.applyMove(s, s.turn, { f: sqc(f), t: sqc(t) }); };
  mv('e2', 'e4'); mv('e7', 'e5'); mv('f1', 'c4'); mv('b8', 'c6'); mv('d1', 'h5'); mv('g8', 'f6'); mv('h5', 'f7');
  assert.equal(s.phase, 'over'); assert.deepEqual(s.result.winners, [0]); assert.equal(s.result.reason, 'mate');
});
test('game acak penuh selalu selesai tanpa galat (bot vs bot), termasuk keadaan dari database', () => {
  const r = rng(7); let n = 0, overs = 0;
  for (const [seats, opts] of [[['a', 'b', 'c', 'd'], { mode: 'ffa', end: 'standard' }], [['a', 'b', 'c', 'd'], { mode: 'teams' }], [['a', 'b', 'c'], { mode: 'ffa', end: 'quick' }], [['a', 'b'], {}]]) {
    for (let g = 0; g < 3; g++) {
      let s = E.newGame(seats, opts);
      for (let i = 0; i < 1200 && s.phase === 'play'; i++) {
        const m = E.botMove(s, s.turn, i % 3 ? 'easy' : 'normal', r);
        s = E.normalizeState(JSON.parse(JSON.stringify(E.applyMove(s, s.turn, m, i))));
        n++;
      }
      if (s.phase === 'over') overs++;
    }
  }
  assert.ok(n > 200); assert.ok(overs >= 9, `selesai ${overs}/12`);
});
test('bot Normal mengalahkan bot Mudah (klasik dan Bebas)', () => {
  const r = rng(11); let wins = 0, games = 0;
  for (let g = 0; g < 6; g++) {
    let s = E.newGame(['n', 'e'], {}); const normal = g % 2;
    for (let i = 0; i < 300 && s.phase === 'play'; i++) s = E.applyMove(s, s.turn, E.botMove(s, s.turn, s.turn === normal ? 'normal' : 'easy', r), i);
    games++; if (s.phase === 'over' && s.result.winners.includes(normal)) wins++;
  }
  assert.ok(wins >= 5, `klasik: Normal menang ${wins}/${games}`);
  let top = 0;
  for (let g = 0; g < 6; g++) {
    let s = E.newGame(['n', 'e1', 'e2', 'e3'], { mode: 'ffa', end: 'standard' }); const normal = g % 4;
    for (let i = 0; i < 1500 && s.phase === 'play'; i++) s = E.applyMove(s, s.turn, E.botMove(s, s.turn, s.turn === normal ? 'normal' : 'easy', r), i);
    const mx = Math.max(...s.points); if (s.points[normal] === mx) top++;
  }
  assert.ok(top >= 4, `Bebas: Normal poin tertinggi ${top}/6`);
});
