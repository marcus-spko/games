// Uji otomatis mesin aturan: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../undercover/engine.js';
import { BANK } from '../undercover/words.js';

function seeded(seed = 1) { // mulberry32
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

test('komposisi 3–8 sesuai rancangan dan selalu valid', () => {
  const exp = { 3: [2, 1, 0], 5: [3, 1, 1], 6: [4, 1, 1], 7: [4, 2, 1], 8: [5, 2, 1] };
  for (const [n, [s, ni, r]] of Object.entries(exp)) assert.deepEqual(E.composition(+n), { samurai: s, ninja: ni, ronin: r });
  const seen = new Set();
  const rng = seeded(3);
  for (let i = 0; i < 200; i++) { const c = E.composition(4, rng); seen.add(`${c.ninja}${c.ronin}`); assert.equal(c.samurai, 3); }
  assert.deepEqual([...seen].sort(), ['01', '10']);
  for (let n = 3; n <= 8; n++) assert.equal(E.validComposition(E.composition(n, () => 0.1), n), null);
  assert.throws(() => E.composition(2)); assert.throws(() => E.composition(9));
});

test('validasi komposisi manual', () => {
  assert.ok(E.validComposition({ samurai: 2, ninja: 2, ronin: 0 }, 4));
  assert.ok(E.validComposition({ samurai: 4, ninja: 0, ronin: 0 }, 4));
  assert.equal(E.validComposition({ samurai: 3, ninja: 1, ronin: 1 }, 5), null);
});

test('pembagian peran: jumlah tepat & yang jarang jadi penyusup lebih sering terpilih', () => {
  const players = Array.from({ length: 6 }, (_, i) => ({ id: 'u' + i, key: 'k' + i }));
  const comp = E.composition(6);
  const rng = seeded(7);
  const history = { k0: { games: 20, imp: 10 }, k1: { games: 20, imp: 0 } };
  const cnt = { u0: 0, u1: 0 };
  for (let i = 0; i < 5000; i++) {
    const roles = E.assignRoles(players, comp, history, rng);
    const vals = Object.values(roles);
    assert.equal(vals.filter(r => r === 'samurai').length, 4);
    assert.equal(vals.filter(r => r === 'ninja').length, 1);
    assert.equal(vals.filter(r => r === 'ronin').length, 1);
    if (roles.u0 !== 'samurai') cnt.u0++;
    if (roles.u1 !== 'samurai') cnt.u1++;
  }
  assert.ok(cnt.u1 > cnt.u0 * 3, `u1 ${cnt.u1} vs u0 ${cnt.u0}`);
});

test('urutan petunjuk: Ronin tidak pernah pertama', () => {
  const rng = seeded(11);
  const roles = { a: 'ronin', b: 'samurai', c: 'samurai', d: 'ninja' };
  for (let i = 0; i < 2000; i++) {
    const o = E.turnOrder(['a', 'b', 'c', 'd'], roles, rng);
    assert.notEqual(o[0], 'a'); assert.equal(new Set(o).size, 4);
  }
});

test('pilih pasangan: ikut rasio, tanpa ulang, reset saat habis', () => {
  const rng = seeded(5);
  const used = new Set();
  const counts = { umum: 0, medis: 0, sm: 0 };
  for (let i = 0; i < 3000; i++) { const { pair } = E.pickPair(BANK, { umum: 50, medis: 30, sm: 20 }, new Set(), new Set(), rng); counts[pair.cat]++; }
  assert.ok(Math.abs(counts.umum / 3000 - 0.5) < 0.04 && Math.abs(counts.sm / 3000 - 0.2) < 0.04, JSON.stringify(counts));
  const smIds = BANK.filter(p => p.cat === 'sm').map(p => p.id);
  for (let i = 0; i < smIds.length; i++) {
    const { pair, resetCat } = E.pickPair(BANK, { sm: 1 }, used, new Set(), rng);
    assert.equal(resetCat, null); assert.ok(!used.has(pair.id)); used.add(pair.id);
  }
  const { resetCat } = E.pickPair(BANK, { sm: 1 }, used, new Set(), rng);
  assert.equal(resetCat, 'sm');
  const retired = new Set(BANK.filter(p => p.cat === 'umum').map(p => p.id));
  for (let i = 0; i < 50; i++) assert.notEqual(E.pickPair(BANK, { umum: 50, medis: 50 }, new Set(), retired, rng).pair.cat, 'umum');
});

test('bank kata: id unik, kategori sah, kata A ≠ kata B, ada petunjuk', () => {
  assert.equal(BANK.length, 347);
  assert.equal(new Set(BANK.map(p => p.id)).size, BANK.length);
  const per = {}; for (const p of BANK) per[p.cat] = (per[p.cat] || 0) + 1;
  assert.deepEqual(per, { umum: 147, medis: 60, sm: 40, keluarga: 100 });
  for (const p of BANK) {
    assert.ok(['umum', 'medis', 'sm', 'keluarga'].includes(p.cat), p.id);
    for (const syn of [...p.synA, ...p.synB]) assert.ok(!E.matchGuess(syn, p.a === syn ? p.b : (p.synA.includes(syn) ? p.b : p.a), []), `sinonim "${syn}" bentrok di ${p.id}`);
    assert.notEqual(E.normalize(p.a), E.normalize(p.b), p.id);
    assert.ok(p.hint, p.id);
  }
  const words = BANK.flatMap(p => [E.normalize(p.a), E.normalize(p.b)]);
  const dup = words.filter((w, i) => words.indexOf(w) !== i);
  assert.equal(dup.length, 0, 'kata dipakai di >1 pasangan: ' + dup);
});

test('hitung suara dan seri', () => {
  let t = E.tally({ a: 'b', b: 'c', c: 'b', d: 'b' }, ['a', 'b', 'c', 'd']);
  assert.deepEqual(t.top, ['b']); assert.equal(t.max, 3);
  t = E.tally({ a: 'b', b: 'a' }, ['a', 'b', 'c']);
  assert.deepEqual(t.top, ['a', 'b']);
  t = E.tally({ a: 'zzz' }, ['a', 'b']);
  assert.deepEqual(t.top, ['a', 'b']);
});

test('kondisi menang', () => {
  const roles = { a: 'samurai', b: 'samurai', c: 'samurai', d: 'ninja', e: 'ronin' };
  assert.equal(E.checkWin(['a', 'b', 'c', 'd', 'e'], roles), null);
  assert.equal(E.checkWin(['a', 'b', 'c'], roles), 'samurai');
  assert.equal(E.checkWin(['a', 'd'], roles), 'impostor');
  assert.equal(E.checkWin(['a', 'b', 'e'], roles), null);
  assert.equal(E.checkWin(['a', 'd', 'e'], roles), 'impostor');
});

test('poin', () => {
  const roles = { a: 'samurai', b: 'samurai', d: 'ninja', e: 'ronin' };
  assert.deepEqual(E.points('samurai', roles), { a: 2, b: 2, d: 0, e: 0 });
  assert.deepEqual(E.points('impostor', roles), { a: 0, b: 0, d: 10, e: 6 });
  assert.deepEqual(E.points('ronin', roles, 'e'), { a: 0, b: 0, d: 0, e: 6 });
});

test('tebakan Ronin', () => {
  assert.ok(E.matchGuess('  kopi ', 'Kopi'));
  assert.ok(E.matchGuess('coffee', 'Kopi', ['coffee']));
  assert.ok(E.matchGuess('golfers elbow', "Golfer's elbow"));
  assert.ok(E.matchGuess('mie-ayam', 'Mie ayam'));
  assert.ok(E.matchGuess('stetoskop', 'Stetoskop'));
  assert.ok(E.matchGuess('stetoskp', 'Stetoskop'));
  assert.ok(!E.matchGuess('teh', 'Kopi'));
  assert.ok(!E.matchGuess('tah', 'Teh'));
  assert.ok(!E.matchGuess('', 'Kopi'));
  assert.ok(E.matchGuess('vo2 max', 'VO2max'));
});

test('kode room & kunci nama', () => {
  const rng = seeded(9);
  for (let i = 0; i < 500; i++) assert.match(E.roomCode(rng), /^[A-HJ-NP-Z]{4}$/);
  assert.equal(E.nameKey('  Dr. Marcus W '), 'dr_marcus_w');
  assert.equal(E.nameKey('!!!'), 'pemain');
});

test('bank kata Inggris: id unik, 4 kategori, kata A ≠ B, sinonim tidak bentrok, tidak ada kata ganda, id tidak bentrok dengan bank Indonesia', async () => {
  const { BANK_EN } = await import('../undercover/words-en.js');
  assert.ok(BANK_EN.length >= 200, `jumlah ${BANK_EN.length}`);
  assert.equal(new Set(BANK_EN.map(p => p.id)).size, BANK_EN.length);
  const idIds = new Set(BANK.map(p => p.id)); assert.ok(BANK_EN.every(p => !idIds.has(p.id)));
  const per = {}; for (const p of BANK_EN) per[p.cat] = (per[p.cat] || 0) + 1;
  assert.deepEqual(Object.keys(per).sort(), ['keluarga', 'medis', 'sm', 'umum']);
  for (const p of BANK_EN) {
    for (const syn of p.synA) assert.ok(!E.matchGuess(syn, p.b, p.synB), `sinonim "${syn}" cocok dengan kata lawan di ${p.id}`);
    for (const syn of p.synB) assert.ok(!E.matchGuess(syn, p.a, p.synA), `sinonim "${syn}" cocok dengan kata lawan di ${p.id}`);
    assert.ok(E.matchGuess(p.a, p.a, []) && !E.matchGuess(p.a, p.b, p.synB), `kata ${p.a} di ${p.id}`);
    assert.notEqual(E.normalize(p.a), E.normalize(p.b), p.id); assert.ok(p.hint, p.id);
  }
  const words = BANK_EN.flatMap(p => [E.normalize(p.a), E.normalize(p.b)]);
  const dup = words.filter((w, i) => words.indexOf(w) !== i);
  assert.equal(dup.length, 0, 'kata dipakai di >1 pasangan: ' + dup);
  for (let i = 0; i < 200; i++) { const { pair } = E.pickPair(BANK_EN, { keluarga: 1 }); assert.equal(pair.cat, 'keluarga'); }
});
