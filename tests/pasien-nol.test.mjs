import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../pasien-nol/engine.js';

function seeded(seed = 1) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const ids = (n) => Array.from({ length: n }, (_, i) => 'u' + i);

test('komposisi 5–8: 1 Pasien Nol, 1 Dokter, 1 Epidemiolog, sisanya Warga; 4 pemain tanpa Epidemiolog', () => {
  for (let n = 5; n <= 8; n++) assert.deepEqual(P.composition(n), { pn: 1, dok: 1, epi: 1, war: n - 3 });
  assert.deepEqual(P.composition(4), { pn: 1, dok: 1, epi: 0, war: 2 });
  assert.throws(() => P.composition(3)); assert.throws(() => P.composition(9));
  const rng = seeded(4);
  for (let i = 0; i < 300; i++) { const r = Object.values(P.assignRoles(ids(4).map((id, j) => ({ id, key: 'k' + j })), {}, rng)).sort(); assert.deepEqual(r, ['dok', 'pn', 'war', 'war']); }
});

test('pembagian peran: jumlah tepat & yang jarang jadi Pasien Nol lebih sering terpilih', () => {
  const rng = seeded(2); const players = ids(6).map((id, i) => ({ id, key: 'k' + i }));
  const hist = { k0: { games: 20, pn: 10 }, k1: { games: 20, pn: 0 } }; const c = { u0: 0, u1: 0 };
  for (let i = 0; i < 4000; i++) {
    const r = P.assignRoles(players, hist, rng); const v = Object.values(r);
    assert.equal(v.filter(x => x === 'pn').length, 1); assert.equal(v.filter(x => x === 'dok').length, 1);
    assert.equal(v.filter(x => x === 'epi').length, 1); assert.equal(v.filter(x => x === 'war').length, 3);
    if (r.u0 === 'pn') c.u0++; if (r.u1 === 'pn') c.u1++;
  }
  assert.ok(c.u1 > c.u0 * 4, JSON.stringify(c));
});

test('malam: target tertular (pending), Dokter melindungi membatalkan', () => {
  const roles = { a: 'pn', b: 'dok', c: 'epi', d: 'war', e: 'war' }; const alive = Object.keys(roles);
  let r = P.resolveNight(roles, alive, { a: { action: 'd' }, b: { action: 'e' } }, { pending: null, lastProtect: null, selfUsed: false }, 1, seeded(1));
  assert.equal(r.target, 'd'); assert.equal(r.pending, 'd'); assert.equal(r.protectedHit, false); assert.equal(r.lastProtect, 'e');
  r = P.resolveNight(roles, alive, { a: { action: 'd' }, b: { action: 'd' } }, { pending: null, lastProtect: null, selfUsed: false }, 1, seeded(1));
  assert.equal(r.pending, null); assert.equal(r.protectedHit, true);
});

test('Dokter: tidak boleh orang sama dua malam berturut-turut; diri sendiri sekali', () => {
  const roles = { a: 'pn', b: 'dok', c: 'epi', d: 'war', e: 'war' }; const alive = Object.keys(roles);
  assert.ok(!P.actionTargets('b', roles, alive, { lastProtect: 'd', selfUsed: false }).includes('d'));
  assert.ok(P.actionTargets('b', roles, alive, { lastProtect: null, selfUsed: false }).includes('b'));
  assert.ok(!P.actionTargets('b', roles, alive, { lastProtect: null, selfUsed: true }).includes('b'));
  const r = P.resolveNight(roles, alive, { a: { action: 'b' }, b: { action: 'b' } }, { pending: null, lastProtect: 'b', selfUsed: false }, 1, seeded(1));
  assert.equal(r.protect, null, 'perlindungan tidak sah diabaikan'); assert.equal(r.pending, 'b');
  const r2 = P.resolveNight(roles, alive, { a: { action: 'b' }, b: { action: 'b' } }, { pending: null, lastProtect: null, selfUsed: false }, 1, seeded(1));
  assert.equal(r2.protectedHit, true); assert.equal(r2.selfUsed, true);
});

test('inkubasi: pindah tim di awal malam berikutnya; yang dikarantina tidak pindah', () => {
  const roles = { a: 'pn', b: 'dok', c: 'epi', d: 'war', e: 'war' };
  let s = P.startNight(roles, Object.keys(roles), { pending: 'd' });
  assert.equal(s.roles.d, 'inf'); assert.equal(s.converted, 'd');
  s = P.startNight(roles, ['a', 'b', 'c', 'e'], { pending: 'd' });
  assert.equal(s.converted, null);
  s = P.startNight({ ...roles, b: 'dok' }, Object.keys(roles), { pending: 'b' });
  assert.equal(s.roles.b, 'inf', 'Dokter yang tertular kehilangan perannya');
});

test('tim Infeksi tidak bisa menargetkan anggota sendiri; mayoritas dipakai', () => {
  const roles = { a: 'pn', x: 'inf', y: 'inf', b: 'dok', c: 'epi', d: 'war', e: 'war' }; const alive = Object.keys(roles);
  assert.deepEqual(P.actionTargets('a', roles, alive, {}).sort(), ['b', 'c', 'd', 'e']);
  const r = P.resolveNight(roles, alive, { a: { action: 'd' }, x: { action: 'd' }, y: { action: 'e' } }, { pending: null }, 1, seeded(3));
  assert.equal(r.target, 'd');
  const r2 = P.resolveNight(roles, alive, { a: { action: 'x' } }, { pending: null }, 1, seeded(3));
  assert.ok(['b', 'c', 'd', 'e'].includes(r2.target), 'target tidak sah → acak dari yang sehat');
});

test('tes Epidemiolog: 100% akurat benar; 80% mendekati 80%; inkubasi terbaca negatif', () => {
  const roles = { a: 'pn', b: 'dok', c: 'epi', d: 'war', e: 'war' }; const alive = Object.keys(roles);
  let r = P.resolveNight(roles, alive, { c: { action: 'a' } }, { pending: null }, 1, seeded(1));
  assert.equal(r.test.result, true); assert.equal(r.test.truth, true);
  r = P.resolveNight(roles, alive, { c: { action: 'd' } }, { pending: 'd' }, 1, seeded(1));
  assert.equal(r.test.result, false, 'yang sedang inkubasi = negatif');
  const rng = seeded(9); let ok = 0;
  for (let i = 0; i < 5000; i++) { const t = P.resolveNight(roles, alive, { c: { action: 'a' } }, { pending: null }, 0.8, rng).test; if (t.result === t.truth) ok++; }
  assert.ok(Math.abs(ok / 5000 - 0.8) < 0.03, ok);
});

test('peta kecurigaan menghitung pilihan semua pemain hidup', () => {
  const roles = { a: 'pn', b: 'dok', c: 'epi', d: 'war', e: 'war' }; const alive = Object.keys(roles);
  const r = P.resolveNight(roles, alive, { a: { susp: 'b' }, b: { susp: 'a' }, c: { susp: 'a' }, d: { susp: 'a' }, e: { susp: 'e' } }, { pending: null }, 1, seeded(1));
  assert.deepEqual(r.susp, { a: 3, b: 1 });
});

test('kondisi menang & poin', () => {
  assert.equal(P.checkWin({ a: 'pn', b: 'war', c: 'war' }, ['b', 'c']), 'good');
  assert.equal(P.checkWin({ a: 'pn', b: 'war', c: 'war' }, ['a', 'b', 'c']), null);
  assert.equal(P.checkWin({ a: 'pn', b: 'inf', c: 'war', d: 'dok' }, ['a', 'b', 'c', 'd']), 'team');
  assert.equal(P.checkWin({ a: 'pn', b: 'war' }, ['a', 'b']), 'team');
  assert.deepEqual(P.points('good', { a: 'pn', b: 'inf', c: 'war', d: 'dok' }), { a: 0, b: 0, c: 2, d: 2 });
  assert.deepEqual(P.points('team', { a: 'pn', b: 'inf', c: 'war', d: 'dok' }), { a: 6, b: 3, c: 0, d: 0 });
});

test('voting karantina: seri terdeteksi', () => {
  assert.deepEqual(P.tally({ a: 'b', c: 'b', b: 'a' }, ['a', 'b', 'c']).top, ['b']);
  assert.deepEqual(P.tally({ a: 'b', b: 'a' }, ['a', 'b', 'c']).top, ['a', 'b']);
});

test('tema lengkap untuk semua peran', () => {
  for (const th of Object.values(P.THEMES)) for (const r of ['pn', 'inf', 'dok', 'epi', 'war']) { assert.ok(th.role[r]); assert.ok(th.roleIcon[r]); assert.ok(th.goal[r]); }
});
