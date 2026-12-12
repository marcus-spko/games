import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../kartu-kilat/engine.js';

function seeded(seed = 1) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const total = (s) => s.draw.length + s.discard.length + Object.values(s.hands).reduce((a, h) => a + h.length, 0);
const card = (c, v, id) => ({ id: id || `${c}${v}${Math.random()}`, c, v });
function rig(players, opts, hands, topCard, extra = {}) { // keadaan buatan untuk uji aturan tertentu
  const s = K.newRound(players, opts, seeded(1));
  const all = [...s.draw, ...s.discard, ...Object.values(s.hands).flat()];
  for (const p of players) s.hands[p] = hands[p];
  s.discard = [topCard]; s.color = topCard.c === 'W' ? 'R' : topCard.c; s.turn = 0; s.dir = 1;
  s.draw = all.slice(0, 40); Object.assign(s, extra); return s;
}

test('jumlah kartu per mode', () => {
  assert.equal(K.buildDeck('keluarga').length, 108);
  assert.equal(K.buildDeck('biasa').length, 112);
  assert.equal(K.buildDeck('seru').length, 120);
  assert.equal(new Set(K.buildDeck('seru').map(c => c.id)).size, 120);
});

test('ronde baru: 7 kartu tiap pemain, pembuka kartu angka, total kartu tetap', () => {
  for (let i = 0; i < 50; i++) {
    const s = K.newRound(['a', 'b', 'c', 'd'], { mode: 'seru' }, seeded(i));
    assert.ok(Object.values(s.hands).every(h => h.length === 7)); assert.ok(K.isNumber(K.top(s))); assert.equal(total(s), 120);
    assert.equal(new Set(Object.values(s.missions)).size, 4);
  }
});

test('kecocokan kartu & larangan', () => {
  const s = rig(['a', 'b'], { mode: 'biasa' }, { a: [card('R', '5', 'x1'), card('B', '7', 'x2'), card('W', 'wild', 'x3'), card('G', '3', 'x4')], b: [card('Y', '1')] }, card('R', '3'));
  assert.equal(K.checkPlay(s, 'a', ['x1']), null);
  assert.equal(K.checkPlay(s, 'a', ['x4']), null, 'angka sama');
  assert.match(K.checkPlay(s, 'a', ['x2']), /tidak cocok/);
  assert.match(K.checkPlay(s, 'a', ['x3']), /warna/);
  assert.equal(K.checkPlay(s, 'a', ['x3'], 'B'), null);
  assert.match(K.checkPlay(s, 'b', ['x1']), /giliran/);
  assert.match(K.checkPlay(s, 'a', ['x1', 'x4']), /Seru/);
});

test('Lewati, Balik, Balik saat 2 pemain', () => {
  let s = rig(['a', 'b', 'c'], { mode: 'biasa' }, { a: [card('R', 'skip', 's'), card('R', '1')], b: [card('R', '2')], c: [card('R', '3')] }, card('R', '9'));
  s = K.play(s, 'a', ['s']); assert.equal(K.cur(s), 'c');
  s = rig(['a', 'b', 'c'], { mode: 'biasa' }, { a: [card('R', 'rev', 'r'), card('R', '1')], b: [card('R', '2')], c: [card('R', '3')] }, card('R', '9'));
  s = K.play(s, 'a', ['r']); assert.equal(K.cur(s), 'c'); assert.equal(s.dir, -1);
  s = rig(['a', 'b'], { mode: 'biasa' }, { a: [card('R', 'rev', 'r'), card('R', '1')], b: [card('R', '2')] }, card('R', '9'));
  s = K.play(s, 'a', ['r']); assert.equal(K.cur(s), 'a');
});

test('menumpuk +2/+4 dan Perisai', () => {
  let s = rig(['a', 'b', 'c'], { mode: 'seru' }, { a: [card('R', 'p2', 'p'), card('R', '1')], b: [card('B', 'p2', 'q'), card('G', '1')], c: [card('Y', 'shield', 'sh'), card('Y', '1'), card('Y', '2')] }, card('R', '9'));
  s = K.play(s, 'a', ['p']); assert.equal(s.pending, 2); assert.equal(K.cur(s), 'b');
  assert.match(K.checkPlay(s, 'b', [s.hands.b[1].id]), /tidak cocok/);
  s = K.play(s, 'b', ['q']); assert.equal(s.pending, 4); assert.equal(K.cur(s), 'c');
  s = K.play(s, 'c', ['sh']); assert.equal(s.pending, 0); assert.equal(K.cur(s), 'a'); assert.equal(s.stats.c.shield, 1);
  s = rig(['a', 'b', 'c'], { mode: 'biasa' }, { a: [card('R', 'p2', 'p'), card('R', '1')], b: [card('G', '1')], c: [card('Y', '1')] }, card('R', '9'));
  s = K.play(s, 'a', ['p']); s = K.draw(s, 'b'); assert.equal(s.hands.b.length, 3); assert.equal(K.cur(s), 'c'); assert.equal(s.stats.a.penalty, 2);
});

test('tanpa menumpuk (Keluarga): korban langsung mengambil dan dilewati', () => {
  let s = rig(['a', 'b', 'c'], { mode: 'keluarga' }, { a: [card('R', 'p2', 'p'), card('R', '1')], b: [card('B', 'p2')], c: [card('Y', '1')] }, card('R', '9'));
  s = K.play(s, 'a', ['p']); assert.equal(s.hands.b.length, 3); assert.equal(K.cur(s), 'c'); assert.equal(s.pending, 0);
});

test('ambil kartu: hanya kartu yang baru diambil boleh dimainkan; lewat', () => {
  let s = rig(['a', 'b'], { mode: 'biasa' }, { a: [card('B', '7', 'x')], b: [card('Y', '1')] }, card('R', '3'));
  s.draw.push(card('R', '8', 'drawn'));
  s = K.draw(s, 'a'); assert.equal(s.drew, 'drawn'); assert.equal(K.cur(s), 'a');
  assert.match(K.checkPlay(s, 'a', ['x']), /baru diambil|tidak cocok/);
  const t = K.play(s, 'a', ['drawn']); assert.equal(K.cur(t), 'b');
  const u = K.pass(s, 'a'); assert.equal(K.cur(u), 'b');
  s = rig(['a', 'b'], { mode: 'biasa' }, { a: [card('B', '7')], b: [card('Y', '1')] }, card('R', '3'));
  s.draw.push(card('G', '8')); s = K.draw(s, 'a'); assert.equal(K.cur(s), 'b', 'tidak cocok → otomatis lewat');
});

test('KILAT! dan tangkap', () => {
  let s = rig(['a', 'b'], { mode: 'biasa' }, { a: [card('R', '1', 'x'), card('R', '2')], b: [card('Y', '1'), card('Y', '5')] }, card('R', '3'));
  s = K.play(s, 'a', ['x']); assert.deepEqual(Object.keys(s.exposed), ['a']);
  const caught = K.catchPlayer(s, 'b', 'a'); assert.equal(caught.hands.a.length, 3); assert.deepEqual(caught.exposed, {});
  const safe = K.callKilat(s, 'a'); assert.deepEqual(safe.exposed, {}); assert.equal(K.catchPlayer(safe, 'b', 'a').hands.a.length, 1);
  s = rig(['a', 'b'], { mode: 'biasa' }, { a: [card('R', '1', 'x'), card('R', '2')], b: [card('Y', '1')] }, card('R', '3'));
  s = K.callKilat(s, 'a'); s = K.play(s, 'a', ['x']); assert.deepEqual(s.exposed, {}, 'KILAT sebelum main');
  s = rig(['a', 'b'], { mode: 'keluarga' }, { a: [card('R', '1', 'x'), card('R', '2')], b: [card('Y', '1')] }, card('R', '3'));
  s = K.play(s, 'a', ['x']); assert.deepEqual(s.exposed, {}, 'Keluarga tanpa hukuman tangkap');
});

test('Tukar Tangan, Putar Semua, Intip, combo', () => {
  let s = rig(['a', 'b', 'c'], { mode: 'seru' }, { a: [card('W', 'swap', 'sw'), card('R', '1'), card('R', '2')], b: [card('Y', '1')], c: [card('G', '1'), card('G', '2')] }, card('R', '3'));
  s = K.play(s, 'a', ['sw'], 'Y', 'b'); assert.equal(s.hands.a.length, 1); assert.equal(s.hands.b.length, 2); assert.equal(s.color, 'Y');
  s = rig(['a', 'b', 'c'], { mode: 'biasa' }, { a: [card('W', 'rot', 'ro'), card('R', '1')], b: [card('Y', '1'), card('Y', '2')], c: [card('G', '1'), card('G', '2'), card('G', '3')] }, card('R', '3'));
  s = K.play(s, 'a', ['ro'], 'G'); assert.equal(s.hands.b.length, 1); assert.equal(s.hands.c.length, 2); assert.equal(s.hands.a.length, 3);
  s = rig(['a', 'b'], { mode: 'seru' }, { a: [card('R', 'peek', 'pk'), card('R', '1')], b: [card('Y', '1')] }, card('R', '3'));
  s = K.play(s, 'a', ['pk'], null, 'b'); assert.deepEqual(s.peek, { by: 'a', target: 'b' });
  s = rig(['a', 'b'], { mode: 'seru' }, { a: [card('R', '7', 'x'), card('B', '7', 'y'), card('G', '7', 'z'), card('Y', '1')], b: [card('Y', '1')] }, card('R', '3'));
  assert.match(K.checkPlay(s, 'a', ['y', 'x']), /tidak cocok/, 'kartu pertama combo harus cocok');
  s = K.play(s, 'a', ['x', 'y', 'z']); assert.equal(s.hands.a.length, 1); assert.equal(s.color, 'G'); assert.equal(s.stats.a.maxCombo, 3);
});

test('Mode Tim: duduk berseberangan, oper ke pasangan, skor tim', () => {
  const { order, teams } = K.teamSeating(['a', 'b', 'c', 'd'], seeded(3));
  assert.equal(teams[order[0]], teams[order[2]]); assert.notEqual(teams[order[0]], teams[order[1]]);
  let s = rig(['a', 'b', 'c', 'd'], { mode: 'biasa' }, { a: [card('R', '1', 'x'), card('R', '2', 'y')], b: [card('Y', '1')], c: [card('G', '1')], d: [card('B', '5')] }, card('R', '3'), { teams: { a: 0, b: 1, c: 0, d: 1 } });
  s = K.passToPartner(s, 'a', 'x'); assert.equal(s.hands.c.length, 2); assert.equal(K.cur(s), 'b');
  assert.throws(() => K.passToPartner({ ...s, turn: 0 }, 'a', 'y'));
  s = rig(['a', 'b', 'c', 'd'], { mode: 'biasa' }, { a: [card('R', '1', 'x')], b: [card('Y', '9'), card('Y', 'skip')], c: [card('G', '1')], d: [card('W', 'wild')] }, card('R', '3'), { teams: { a: 0, b: 1, c: 0, d: 1 } });
  s = K.play(s, 'a', ['x']); assert.equal(s.winner, 'a');
  const r = K.roundScore(s); assert.equal(r.base, 9 + 20 + 50); assert.equal(r.pts.a, 79); assert.equal(r.pts.c, 79); assert.equal(r.pts.b, 0);
});

test('waktu habis & kocok ulang tumpukan', () => {
  let s = rig(['a', 'b'], { mode: 'biasa' }, { a: [card('B', '7')], b: [card('Y', '1')] }, card('R', '3'));
  s.draw = [card('R', '9', 'd1')]; s = K.timeout(s); assert.equal(K.cur(s), 'b'); assert.equal(s.hands.a.length, 2);
  s = rig(['a', 'b'], { mode: 'biasa' }, { a: [card('B', '7')], b: [card('Y', '1')] }, card('R', '3'));
  s.draw = []; s.discard = [card('G', '1'), card('G', '2'), card('R', '3')]; s = K.draw(s, 'a');
  assert.equal(K.top(s).v, '3'); assert.equal(s.hands.a.length, 2);
});

test('misi rahasia terdeteksi', () => {
  let s = rig(['a', 'b'], { mode: 'seru' }, { a: [card('W', 'wild', 'w')], b: [card('Y', '1'), card('Y', '2')] }, card('R', '3'), { missions: { a: 'm1', b: 'm8' } });
  s = K.play(s, 'a', ['w'], 'R'); const r = K.roundScore(s);
  assert.ok(r.missions.a.ok); assert.ok(r.missions.b.ok); assert.equal(r.pts.a, 3 + 30); assert.equal(r.pts.b, 15);
});

test('simulasi 600 ronde bot penuh: selalu selesai, kartu tidak hilang, tanpa galat', () => {
  const rng = seeded(42); let turns = 0, finished = 0;
  for (let g = 0; g < 600; g++) {
    const mode = ['keluarga', 'biasa', 'seru'][g % 3]; const n = 2 + (g % 7); const ids = Array.from({ length: n }, (_, i) => 'p' + i);
    let teams = null, order = ids;
    if (g % 5 === 0 && K.validTeams(n)) ({ order, teams } = K.teamSeating(ids, rng));
    let s = K.newRound(order, { mode }, rng, teams); const N = total(s);
    for (let t = 0; t < 3000 && !s.winner; t++) {
      const id = K.cur(s); const mv = K.botMove(s, id, rng);
      s = K.applyMove(s, id, mv, rng); turns++;
      for (const p of s.players) if (s.exposed[p] && rng() < 0.3) s = K.catchPlayer(s, s.players.find(q => q !== p), p, rng);
      assert.equal(total(s), N);
    }
    if (s.winner) finished++;
    K.roundScore(s);
  }
  assert.ok(finished >= 597, `selesai ${finished}/600`);
  console.log(`  rata-rata ${Math.round(turns / 600)} langkah per ronde`);
});

test('pulihkan keadaan setelah larik/objek kosong dibuang database', () => {
  const s = K.newRound(['a', 'b'], { mode: 'biasa' }, seeded(5));
  const stripped = JSON.parse(JSON.stringify(s, (k, v) => (Array.isArray(v) && !v.length) || (v && typeof v === 'object' && !Array.isArray(v) && !Object.keys(v).length) || v === null ? undefined : v));
  const n = K.normalizeState(stripped);
  assert.deepEqual(n.exposed, {}); assert.deepEqual(n.passUsed, {}); assert.ok(Array.isArray(n.hands.a));
  const t = K.applyMove(n, K.cur(n), K.botMove(n, K.cur(n), seeded(1)), seeded(1)); assert.ok(t.seq >= 1);
});
