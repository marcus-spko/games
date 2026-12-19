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
      if (s.opts.firing === 'turn') s = T.shoot(s, T.cur(s), T.botShot(s, T.cur(s), level(T.cur(s)), rng), rng);
      else { for (const p of T.waitingFor(s)) s = T.shoot(s, p, T.botShot(s, p, level(p), rng), rng); s = T.resolveRound(s, rng); rounds++; }
    }
    assert.equal(s.phase, 'over', `game ${g} tidak selesai`);
    if (n === 2 && !teams) { duels++; if (s.winner === 'p0') normalWins++; }
  }
  console.log(`  bot Normal menang ${normalWins}/${duels} lawan bot Mudah`);
  assert.ok(normalWins / duels > 0.75);
});
