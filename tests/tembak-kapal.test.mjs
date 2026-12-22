import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../tembak-kapal/engine.js';

function seeded(seed = 1) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const C = (r, c, n = 8) => r * n + c;
// armada uji 8×8: baris 0 (4), baris 2 (3), baris 4 (3), baris 6 kolom 0–1 (2), baris 6 kolom 4–5 (2)
const FIX = { ships: [
  { id: 's0', cells: [C(0, 0), C(0, 1), C(0, 2), C(0, 3)] }, { id: 's1', cells: [C(2, 0), C(2, 1), C(2, 2)] },
  { id: 's2', cells: [C(4, 0), C(4, 1), C(4, 2)] }, { id: 's3', cells: [C(6, 0), C(6, 1)] }, { id: 's4', cells: [C(6, 4), C(6, 5)] }], mine: C(7, 7) };
function battle(players, opts, boards = {}) {
  let s = T.newGame(players, opts, seeded(1));
  for (const p of players) s = T.placeBoard(s, p, boards[p] || FIX);
  s = T.startBattle(s, seeded(1)); s.turn = 0; return s;
}

test('validasi armada', () => {
  const v = (b, mine = true) => T.validateBoard(b, 8, [4, 3, 3, 2, 2], mine);
  assert.equal(v(FIX), null);
  assert.match(v({ ...FIX, mine: null }), /ranjau/i);
  assert.match(v({ ...FIX, mine: C(0, 0) }), /kosong/);
  assert.match(v({ ships: FIX.ships.slice(0, 4), mine: 63 }), /Semua kapal/);
  const touch = JSON.parse(JSON.stringify(FIX)); touch.ships[1].cells = [C(1, 4), C(1, 5), C(1, 6)];
  assert.equal(v(touch), null, 'kapal boleh menempel (20 Des 2026)');
  const over = JSON.parse(JSON.stringify(FIX)); over.ships[1].cells = [...FIX.ships[0].cells.slice(0, 3)];
  assert.match(v(over), /tumpang tindih/);
  const bent = JSON.parse(JSON.stringify(FIX)); bent.ships[3].cells = [C(6, 0), C(7, 1)];
  assert.match(v(bent), /lurus/);
});

test('susunan acak selalu sah (Biasa, Seru, Keluarga)', () => {
  const rng = seeded(3);
  for (let i = 0; i < 300; i++) for (const m of ['biasa', 'seru', 'keluarga']) {
    const M = T.MODES[m]; const b = T.randomBoard(M.size, M.fleet, M.mines, rng);
    assert.equal(T.validateBoard(b, M.size, M.fleet, M.mines), null);
  }
});

test('Giliran: meleset, kena, tenggelam, poin, ganti giliran', () => {
  let s = battle(['a', 'b'], { mode: 'biasa' });
  assert.equal(T.cur(s), 'a');
  s = T.shoot(s, 'a', { target: 'b', cell: C(7, 0) }); assert.equal(s.shots.b[C(7, 0)], 'm'); assert.equal(T.cur(s), 'b');
  assert.throws(() => T.shoot(s, 'a', { target: 'b', cell: C(6, 0) }), /giliran/);
  s = T.shoot(s, 'b', { target: 'a', cell: C(5, 5) });
  s = T.shoot(s, 'a', { target: 'b', cell: C(6, 0) }); assert.equal(s.shots.b[C(6, 0)], 'h'); assert.equal(s.points.a, 1);
  s = T.shoot(s, 'b', { target: 'a', cell: C(5, 6) });
  assert.throws(() => T.shoot(s, 'a', { target: 'b', cell: C(6, 0) }), /sudah ditembak/);
  s = T.shoot(s, 'a', { target: 'b', cell: C(6, 1) }); assert.equal(s.shots.b[C(6, 0)], 's'); assert.equal(s.points.a, 1 + 1 + 2);
});

test('menang: armada habis → pemenang +10', () => {
  let s = battle(['a', 'b'], { mode: 'biasa' });
  const all = FIX.ships.flatMap(x => x.cells); let k = 0;
  while (!s.winner) { if (T.cur(s) === 'a') s = T.shoot(s, 'a', { target: 'b', cell: all[k++] }); else s = T.shoot(s, 'b', T.randomShot(s, 'b', seeded(k))); }
  assert.equal(s.winner, 'a'); assert.equal(s.phase, 'over'); assert.equal(s.points.a, 14 + 14 + 10);
});

test('Ranjau: penembak kehilangan giliran berikutnya + 1 petak kapalnya terbongkar', () => {
  let s = battle(['a', 'b', 'c'], { mode: 'seru', firing: 'turn' });
  s = T.shoot(s, 'a', { target: 'b', cell: C(7, 7) });
  assert.equal(s.shots.b[C(7, 7)], 'x'); assert.equal(s.skip.a, true);
  assert.equal(Object.values(s.shots.a).filter(m => m === 'r').length, 1);
  s = T.shoot(s, 'b', { target: 'c', cell: C(7, 0) }); s = T.shoot(s, 'c', { target: 'b', cell: C(7, 1) });
  assert.equal(T.cur(s), 'b', 'giliran a dilewati'); assert.equal(s.skip.a, false);
  const rev = +Object.entries(s.shots.a).find(([, m]) => m === 'r')[0];
  s = T.shoot(s, 'b', { target: 'a', cell: rev }); assert.equal(s.shots.a[rev], 'h', 'petak terbongkar bisa ditembak');
});

test('Bom Silang, Torpedo, Radar, sekali per game', () => {
  let s = battle(['a', 'b'], { mode: 'seru' });
  s = T.shoot(s, 'a', { target: 'b', kind: 'bomb', cell: C(2, 1) });
  assert.deepEqual([C(2, 1), C(1, 1), C(3, 1), C(2, 0), C(2, 2)].map(x => s.shots.b[x]), ['s', 'm', 'm', 's', 's']);
  assert.equal(s.points.a, 3 + 3);
  s = T.shoot(s, 'b', { target: 'a', cell: C(5, 5) });
  assert.throws(() => T.shoot(s, 'a', { target: 'b', kind: 'bomb', cell: C(5, 5) }), /sudah dipakai/);
  s = T.shoot(s, 'a', { target: 'b', kind: 'torp', row: 4 }); assert.equal(s.shots.b[C(4, 0)], 'h'); assert.equal(s.shots.b[C(4, 1)], undefined);
  s = T.shoot(s, 'b', { target: 'a', cell: C(5, 6) });
  s = T.shoot(s, 'a', { target: 'b', kind: 'radar', cell: C(0, 1) }); assert.deepEqual(s.radar.a[0], { target: 'b', cell: C(0, 1), count: 3 });
  s = T.battle ? s : s;
  let t = battle(['a', 'b'], { mode: 'seru' }); t = T.shoot(t, 'a', { target: 'b', kind: 'torp', row: 7 });
  assert.equal(Object.keys(t.shots.b).length, 8, 'baris tanpa kapal: seluruh baris terbuka, termasuk ranjau'); assert.equal(t.shots.b[C(7, 7)], 'x'); assert.equal(t.skip.a, true);
  assert.throws(() => T.shoot(battle(['a', 'b'], { mode: 'biasa' }), 'a', { target: 'b', kind: 'bomb', cell: 0 }), /Mode Seru/);
});

test('Serentak: semua memilih lalu dibuka bersama; petak sama → poin dibagi', () => {
  let s = battle(['a', 'b', 'c'], { mode: 'biasa' });
  assert.equal(s.opts.firing, 'simul');
  s = T.shoot(s, 'a', { target: 'c', cell: C(6, 0) }); s = T.shoot(s, 'b', { target: 'c', cell: C(6, 0) });
  assert.deepEqual(T.waitingFor(s), ['c']); assert.equal(s.shots.c[C(6, 0)], undefined, 'belum dibuka');
  assert.throws(() => T.shoot(s, 'a', { target: 'b', cell: 0 }), /giliran/);
  s = T.shoot(s, 'c', { target: 'a', cell: C(7, 7) }); s = T.resolveRound(s);
  assert.equal(s.shots.c[C(6, 0)], 'h'); assert.equal(s.points.a, 1); assert.equal(s.points.b, 1); assert.equal(s.round, 2);
});

test('Mode Tim: tidak bisa menembak rekan; tim menang bersama', () => {
  let s = battle(['a', 'b', 'c', 'd'], { mode: 'biasa' }); s.teams = { a: 0, c: 0, b: 1, d: 1 };
  assert.match(T.checkShot(s, 'a', { target: 'c', cell: 0 }), /lawan/);
  const all = FIX.ships.flatMap(x => x.cells); let guard = 0;
  while (!s.winner && guard++ < 400) {
    for (const p of T.waitingFor(s)) {
      const tg = (p === 'a' || p === 'c') ? (s.alive.b ? 'b' : 'd') : null;
      const sh = tg ? { target: tg, cell: all.find(x => !s.shots[tg][x]) } : T.randomShot(s, p, seeded(guard));
      s = T.shoot(s, p, sh);
    }
    s = T.resolveRound(s);
  }
  assert.deepEqual(s.winners.sort(), ['a', 'c']); assert.ok(s.points.c >= 10);
});

test('Serentak: dua armada terakhir tenggelam bersamaan → seri', () => {
  let s = battle(['a', 'b', 'c'], { mode: 'biasa' });
  for (const p of ['a', 'b', 'c']) for (const sh of FIX.ships) sh.cells.forEach(x => { s.shots[p][x] = 'h'; });
  s.alive.c = false; s.shots.a[C(6, 5)] = undefined; delete s.shots.a[C(6, 5)]; delete s.shots.b[C(6, 5)];
  s = T.shoot(s, 'a', { target: 'b', cell: C(6, 5) }); s = T.shoot(s, 'b', { target: 'a', cell: C(6, 5) }); s = T.resolveRound(s);
  assert.equal(s.draw, true); assert.equal(s.phase, 'over'); assert.equal(s.winner, null);
});

test('waktu habis & pemulihan data kosong', () => {
  let s = battle(['a', 'b'], { mode: 'biasa' }); s = T.timeout(s); assert.equal(T.cur(s), 'b'); assert.equal(Object.keys(s.shots.b).length, 1);
  let u = battle(['a', 'b', 'c'], { mode: 'biasa' }); u = T.shoot(u, 'a', { target: 'b', cell: 0 }); u = T.timeout(u); assert.equal(u.round, 2);
  const stripped = JSON.parse(JSON.stringify(battle(['a', 'b'], { mode: 'biasa' }), (k, v) => (v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length) || v === null ? undefined : v));
  const n = T.normalizeState(stripped); assert.deepEqual(n.shots.a, {}); assert.ok(T.shoot(n, T.cur(n), T.randomShot(n, T.cur(n))).seq > 0);
});

test('simulasi 600 game bot: selalu selesai, tanpa galat; bot Normal mengalahkan bot Mudah', () => {
  const rng = seeded(11); let normalWins = 0, duels = 0, rounds = 0;
  for (let g = 0; g < 600; g++) {
    const mode = ['keluarga', 'biasa', 'seru'][g % 3]; const n = 2 + (g % 3); const ids = Array.from({ length: n }, (_, i) => 'p' + i);
    const teams = (g % 7 === 0) ? { p0: 0, p1: 1, p2: 0, p3: 1 } : null; const players = teams ? ['p0', 'p1', 'p2', 'p3'] : ids;
    let s = T.newGame(players, { mode }, rng, teams); s = T.startBattle(s, rng);
    const level = (p) => (n === 2 && !teams && p === 'p1') ? 'easy' : 'normal';
    for (let t = 0; t < 2000 && s.phase === 'battle'; t++) {
      if (s.opts.firing === 'turn') s = T.botMove(s, T.cur(s), level(T.cur(s)), rng);
      else { for (const p of T.waitingFor(s)) s = T.botMove(s, p, level(p), rng); s = T.resolveRound(s, rng); rounds++; }
    }
    assert.equal(s.phase, 'over', `game ${g} tidak selesai`);
    if (n === 2 && !teams) { duels++; if (s.winner === 'p0') normalWins++; }
  }
  console.log(`  bot Normal menang ${normalWins}/${duels} lawan bot Mudah`);
  assert.ok(normalWins / duels > 0.75);
});

// ---------- 20 Des 2026: Mode Seru = jurus per kapal ----------
test('jurus serang hilang bila kapal pemiliknya tenggelam', () => {
  let s = battle(['a', 'b'], { mode: 'seru' });
  s = T.shoot(s, 'a', { target: 'b', cell: C(7, 0) });
  for (const x of [C(2, 0), C(2, 1)]) { s = T.shoot(s, 'b', { target: 'a', cell: x }); s = T.shoot(s, 'a', { target: 'b', cell: C(7, 1 + x % 8) }); }
  assert.equal(T.powerReady(s, 'a', 'bomb'), true, 'Kapal Perang baru kena 2 petak');
  s = T.shoot(s, 'b', { target: 'a', cell: C(2, 2) }); assert.equal(s.shots.a[C(2, 0)], 's');
  assert.equal(T.powerReady(s, 'a', 'bomb'), false);
  assert.match(T.checkShot(s, 'a', { target: 'b', kind: 'bomb', cell: C(3, 3) }), /Kapal Perang sudah tenggelam/);
  assert.equal(T.checkShot(s, 'a', { target: 'b', kind: 'torp', row: 3 }), null, 'Kapal Selam masih ada');
});

test('Geser: kapal utuh pindah 1 petak / diputar; tidak menghabiskan giliran; sekali per game', () => {
  let s = battle(['a', 'b'], { mode: 'seru' });
  const seq = s.seq;
  s = T.usePower(s, 'a', { kind: 'geser', ship: 's3', dir: 'up' });
  assert.deepEqual(s.boards.a.ships.find(x => x.id === 's3').cells, [C(5, 0), C(5, 1)]);
  assert.equal(T.cur(s), 'a', 'masih giliran a'); assert.equal(s.seq, seq, 'seq tetap: tembakan yang sudah dikirim tetap sah');
  assert.equal(s.log.at(-1).power, 'geser');
  assert.match(T.checkPower(s, 'a', { kind: 'geser', ship: 's4', dir: 'up' }), /sudah dipakai/);
  s = T.shoot(s, 'a', { target: 'b', cell: C(7, 0) }); assert.equal(s.log[0].power, 'geser', 'pengumuman jurus ikut di laporan giliran ini');
  // putar Kapal Induk (baris 0, kolom 0–3) pada petak ke-2 → tegak di kolom 1, baris −1..2 → keluar papan
  let t = battle(['a', 'b'], { mode: 'seru' });
  assert.match(T.checkPower(t, 'a', { kind: 'geser', ship: 's0', dir: 'rot' }), /keluar papan/);
  assert.match(T.checkPower(t, 'a', { kind: 'geser', ship: 's0', dir: 'up' }), /keluar papan/);
  assert.equal(T.checkPower(t, 'a', { kind: 'geser', ship: 's2', dir: 'rot' }), null);
  assert.deepEqual(T.movedCells([C(4, 0), C(4, 1), C(4, 2)], 'rot', 8), [C(3, 1), C(4, 1), C(5, 1)]);
  assert.deepEqual(T.movedCells([C(3, 1), C(4, 1), C(5, 1)], 'rot', 8), [C(4, 0), C(4, 1), C(4, 2)], 'putar dua kali kembali semula');
  t = T.shoot(t, 'a', { target: 'b', cell: C(7, 0) }); t = T.shoot(t, 'b', { target: 'a', cell: C(1, 1) }); // petak (1,1) sudah ditembak (meleset)
  t = T.shoot(t, 'a', { target: 'b', cell: C(7, 1) }); t = T.shoot(t, 'b', { target: 'a', cell: C(4, 0) }); // Kapal Selam a kena
  assert.match(T.checkPower(t, 'a', { kind: 'geser', ship: 's1', dir: 'up' }), /terhalang/, 'tidak boleh pindah ke petak yang sudah ditembak');
  assert.match(T.checkPower(t, 'a', { kind: 'geser', ship: 's2', dir: 'down' }), /belum kena/);
  assert.equal(T.checkPower(t, 'a', { kind: 'geser', ship: 's4', dir: 'left' }), null, 'boleh menempel kapal lain');
  assert.match(T.checkPower(t, 'b', { kind: 'geser', ship: 's4', dir: 'up' }), /giliran/);
  assert.throws(() => T.usePower(battle(['a', 'b'], { mode: 'biasa' }), 'a', { kind: 'geser', ship: 's3', dir: 'up' }), /Mode Seru/);
});

test('Umpan: terbaca "kena", menghentikan torpedo, tidak terhitung radar, poin palsunya dicabut di akhir', () => {
  let s = battle(['a', 'b'], { mode: 'seru' });
  s = T.usePower(s, 'a', { kind: 'umpan', cell: C(3, 6) });
  assert.equal(s.boards.a.decoy, C(3, 6)); assert.equal(T.cur(s), 'a');
  assert.match(T.checkPower(s, 'a', { kind: 'umpan', cell: C(7, 4) }), /sudah dipakai/);
  assert.match(T.checkPower(battle(['a', 'b'], { mode: 'seru' }), 'a', { kind: 'umpan', cell: C(0, 0) }), /petak kosong/);
  s = T.shoot(s, 'a', { target: 'b', cell: C(7, 0) });
  s = T.shoot(s, 'b', { target: 'a', kind: 'radar', cell: C(3, 6) }); assert.equal(s.radar.b[0].count, 0, 'radar jujur: umpan tidak terhitung');
  assert.deepEqual(s.scans.a.length, 9, 'area pindaian terlihat pemilik papan'); assert.equal(s.log[0].cell, C(3, 6)); assert.equal(s.log[0].radar, undefined, 'jumlah radar tidak bocor di laporan umum');
  s = T.shoot(s, 'a', { target: 'b', cell: C(7, 1) });
  s = T.shoot(s, 'b', { target: 'a', kind: 'torp', row: 3 });
  assert.equal(s.shots.a[C(3, 6)], 'h', 'torpedo berhenti di umpan'); assert.equal(s.shots.a[C(3, 7)], undefined); assert.equal(s.shots.a[C(3, 5)], 'm'); assert.equal(s.points.b, 1);
  assert.deepEqual(s.boards.a.decoyBy, ['b']);
  // habisi armada a → b menang; poin umpan dicabut
  const all = FIX.ships.flatMap(x => x.cells); let k = 0, g = 0;
  while (s.phase === 'battle' && g++ < 200) { if (T.cur(s) === 'b') s = T.shoot(s, 'b', { target: 'a', cell: all.find(x => !s.shots.a[x]) }); else s = T.shoot(s, 'a', { target: 'b', cell: [C(5, 7), C(5, 6), C(5, 5), C(3, 7), C(3, 6), C(3, 5), C(1, 7), C(1, 6), C(1, 5), C(3, 4), C(1, 4), C(5, 4), C(7, 2), C(7, 3), C(7, 4), C(7, 5), C(7, 6)][k++] }); }
  assert.equal(s.winner, 'b'); assert.equal(s.points.b, 14 + 14 + 10, 'kena 14 + tenggelam 14 + menang 10, tanpa poin umpan');
});

test('id kapal dibakukan; bot memakai Geser setelah dipindai radar', () => {
  let s = T.newGame(['a', 'b'], { mode: 'seru' }, seeded(2));
  const shuffled = { ships: [FIX.ships[4], FIX.ships[2], FIX.ships[0], FIX.ships[3], FIX.ships[1]].map(x => ({ cells: x.cells })), mine: FIX.mine };
  s = T.placeBoard(s, 'a', shuffled); assert.deepEqual(s.boards.a.ships.map(x => [x.id, x.size]), [['s0', 4], ['s1', 3], ['s2', 3], ['s3', 2], ['s4', 2]]);
  s = T.placeBoard(s, 'b', FIX); s = T.startBattle(s, seeded(1)); s.turn = 0;
  s = T.shoot(s, 'a', { target: 'b', kind: 'radar', cell: C(1, 1) }); // menemukan Kapal Induk & Kapal Perang b
  const pw = T.botPower(s, 'b', 'normal', seeded(5)); assert.equal(pw?.kind, 'geser');
  assert.ok(['s0', 's1'].includes(pw.ship));
  const before = T.area3(C(1, 1), 8).filter(c => s.boards.b.ships.find(x => x.id === pw.ship).cells.includes(c)).length;
  const after = T.usePower(s, 'b', pw); const now = T.area3(C(1, 1), 8).filter(c => after.boards.b.ships.find(x => x.id === pw.ship).cells.includes(c)).length;
  assert.ok(now < before);
  assert.equal(T.botPower(s, 'b', 'easy', seeded(5)), null, 'bot Mudah tidak memakai jurus');
});

test('simulasi Mode Seru: jurus terpakai, umpan dikenali bot, semua game selesai', () => {
  const rng = seeded(21); const usage = { radar: 0, bomb: 0, torp: 0, geser: 0, umpan: 0 }; let games = 0;
  for (let g = 0; g < 300; g++) {
    const n = 2 + (g % 3); const ids = Array.from({ length: n }, (_, i) => 'p' + i);
    let s = T.newGame(ids, { mode: 'seru' }, rng); s = T.startBattle(s, rng);
    for (let t = 0; t < 2000 && s.phase === 'battle'; t++) {
      if (s.opts.firing === 'turn') s = T.botMove(s, T.cur(s), 'normal', rng);
      else { for (const p of T.waitingFor(s)) s = T.botMove(s, p, 'normal', rng); s = T.resolveRound(s, rng); }
    }
    assert.equal(s.phase, 'over'); games++;
    for (const p of ids) for (const k of Object.keys(usage)) if (s.used[p][k]) usage[k]++;
    for (const p of ids) assert.ok(s.points[p] >= 0, 'poin tidak negatif');
  }
  console.log('  jurus terpakai (per pemain, ' + games + ' game):', JSON.stringify(usage));
  for (const k of Object.keys(usage)) assert.ok(usage[k] > 0, k + ' pernah dipakai');
});

test('Keluarga 2 pemain: penembak pertama menang lebih dulu → lawan mendapat 1 tembakan penutup', () => {
  const setup = () => { const s = T.startBattle(T.newGame(['a', 'b'], { mode: 'keluarga' })); s.turn = 0; s.first = 'a'; return s; };
  const kill = (s, id, sisa) => { const cs = s.boards[id].ships.flatMap(x => x.cells); cs.slice(0, cs.length - sisa).forEach(c => { s.shots[id][c] = 'h'; }); return cs.slice(cs.length - sisa); };
  // seri bila tembakan penutup juga menghabisi
  let s = setup(); const [cb] = kill(s, 'b', 1), [ca] = kill(s, 'a', 1);
  s = T.shoot(s, 'a', { target: 'b', cell: cb }); assert.equal(s.phase, 'battle'); assert.equal(T.cur(s), 'b'); assert.ok(s.log.some(e => e.closing === 'b'));
  s = T.shoot(s, 'b', { target: 'a', cell: ca }); assert.equal(s.phase, 'over'); assert.equal(s.draw, true);
  // meleset → penembak pertama menang
  s = setup(); const [c2] = kill(s, 'b', 1); s = T.shoot(s, 'a', { target: 'b', cell: c2 }); const laut = Array.from({ length: 36 }, (_, i) => i).find(i => !s.boards.a.ships.some(x => x.cells.includes(i)));
  s = T.shoot(s, 'b', { target: 'a', cell: laut }); assert.equal(s.winner, 'a');
  // penembak kedua menang → langsung selesai
  s = setup(); s.turn = 1; const [c3] = kill(s, 'a', 1); s = T.shoot(s, 'b', { target: 'a', cell: c3 }); assert.equal(s.winner, 'b');
});
