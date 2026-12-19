// Uji aturan Ninja Penyusup v0.4 (sistem dibunuh, kabar dari pasar, Fitnah) — 20 Des 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../pasien-nol/engine.js';

function seeded(seed = 1) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const ids = (n) => Array.from({ length: n }, (_, i) => 'u' + i);
const count = (roles, r) => Object.values(roles).filter(x => x === r).length;

test('komposisi 4–8 sesuai tabel; batas pemain', () => {
  const want = { 4: [1, 0, 1, 2], 5: [1, 0, 1, 3], 6: [1, 1, 0, 4], 7: [2, 1, 1, 3], 8: [2, 1, 1, 4] };
  for (let n = 4; n <= 8; n++) { const c = P.composition(n); assert.deepEqual([c.nin, c.tab, c.mat, c.pen], want[n]); assert.equal(c.nin + c.tab + c.mat + c.pen, n); }
  assert.throws(() => P.composition(3)); assert.throws(() => P.composition(9));
});

test('pembagian peran: jumlah tepat & yang jarang jadi ninja lebih sering terpilih', () => {
  const rng = seeded(2);
  for (let n = 4; n <= 8; n++) for (let i = 0; i < 200; i++) {
    const r = P.assignRoles(ids(n).map((id, j) => ({ id, key: 'k' + j })), {}, rng); const c = P.composition(n);
    assert.equal(count(r, 'nin'), c.nin); assert.equal(count(r, 'tab'), c.tab); assert.equal(count(r, 'mat'), c.mat); assert.equal(count(r, 'pen'), c.pen);
  }
  const players = ids(6).map((id, i) => ({ id, key: 'k' + i })); const hist = { k0: { games: 20, pn: 10 }, k1: { games: 20, pn: 0 } }; const c = { u0: 0, u1: 0 };
  for (let i = 0; i < 4000; i++) { const r = P.assignRoles(players, hist, rng); if (r.u0 === 'nin') c.u0++; if (r.u1 === 'nin') c.u1++; }
  assert.ok(c.u1 > c.u0 * 4, JSON.stringify(c));
});

test('menang/kalah: desa menang bila ninja habis; ninja menang bila jumlahnya ≥ sisa warga', () => {
  const roles = { a: 'nin', b: 'tab', c: 'mat', d: 'pen', e: 'pen' };
  assert.equal(P.checkWin(roles, ['a', 'b', 'c', 'd', 'e']), null);
  assert.equal(P.checkWin(roles, ['b', 'c', 'd']), 'good');
  assert.equal(P.checkWin(roles, ['a', 'd']), 'team');
  assert.equal(P.checkWin(roles, ['a', 'b', 'd']), null);
  const two = { a: 'nin', b: 'nin', c: 'pen', d: 'pen', e: 'tab' };
  assert.equal(P.checkWin(two, ['a', 'b', 'c', 'd']), 'team'); assert.equal(P.checkWin(two, ['a', 'c', 'd']), null);
});

test('malam: ninja membunuh; Tabib menyelamatkan; Mata-mata menyelidiki; suara ninja terbanyak', () => {
  const roles = { a: 'nin', b: 'nin', c: 'tab', d: 'mat', e: 'pen', f: 'pen', g: 'pen' }; const al = Object.keys(roles);
  let r = P.resolveNight(roles, al, { a: { action: 'e' }, b: { action: 'e' }, c: { action: 'f' }, d: { action: 'a' } }, {}, 1, seeded(1));
  assert.equal(r.victim, 'e'); assert.equal(r.saved, false); assert.deepEqual(r.check, { by: 'd', target: 'a', truth: true, result: true });
  r = P.resolveNight(roles, al, { a: { action: 'e' }, b: { action: 'e' }, c: { action: 'e' }, d: { action: 'f' } }, {}, 1, seeded(1));
  assert.equal(r.victim, null); assert.equal(r.saved, true); assert.equal(r.check.result, false);
  // Tabib tidak boleh menjaga orang yang sama dua malam berturut-turut; diri sendiri sekali per game
  assert.ok(!P.actionTargets('c', roles, al, { lastProtect: 'e' }).includes('e'));
  assert.ok(!P.actionTargets('c', roles, al, { selfUsed: true }).includes('c'));
  r = P.resolveNight(roles, al, { a: { action: 'e' }, b: { action: 'e' }, c: { action: 'e' } }, { lastProtect: 'e' }, 1, seeded(1));
  assert.equal(r.protect, null, 'jagaan tidak sah diabaikan'); assert.equal(r.victim, 'e');
  // ninja tidak boleh menyasar sesama ninja; tanpa pilihan → diundi di antara warga
  assert.ok(!P.actionTargets('a', roles, al).includes('b'));
  r = P.resolveNight(roles, al, {}, {}, 1, seeded(3)); assert.ok(r.victim && roles[r.victim] !== 'nin');
  // malam tenang (2 ninja, malam 1): tanpa korban
  assert.equal(P.quietNight(1, 2), true); assert.equal(P.quietNight(2, 2), false); assert.equal(P.quietNight(1, 1), false);
  r = P.resolveNight(roles, al, { a: { action: 'e' }, b: { action: 'e' } }, { quiet: true }, 1, seeded(1)); assert.equal(r.victim, null); assert.equal(r.target, null);
  // akurasi 80%: kadang keliru
  let wrong = 0; const rng = seeded(9);
  for (let i = 0; i < 2000; i++) { const x = P.resolveNight(roles, al, { d: { action: 'a' } }, {}, 0.8, rng); if (!x.check.result) wrong++; }
  assert.ok(wrong > 300 && wrong < 500, String(wrong));
});

test('Fitnah: sekali per game, pasangan pilihan ninja menjadi kabar "Saksi"', () => {
  const roles = { a: 'nin', c: 'tab', d: 'mat', e: 'pen', f: 'pen' }; const al = Object.keys(roles);
  let r = P.resolveNight(roles, al, { a: { action: 'e', fitnah: ['c', 'd'] } }, {}, 1, seeded(1));
  assert.deepEqual(r.fitnah, ['c', 'd']); assert.equal(r.fitnahUsed, true);
  const clue = P.makeClue(roles, al.filter(u => u !== r.victim), {}, r.fitnah, seeded(1));
  assert.equal(clue.type, 'saksi'); assert.deepEqual([...clue.names].sort(), ['c', 'd']);
  r = P.resolveNight(roles, al, { a: { action: 'e', fitnah: ['c', 'd'] } }, { fitnahUsed: true }, 1, seeded(1));
  assert.equal(r.fitnah, null, 'tidak bisa dua kali');
  r = P.resolveNight(roles, al, { a: { action: 'e', fitnah: ['e', 'd'] } }, {}, 1, seeded(1));
  assert.equal(r.fitnah, null, 'nama korban malam itu tidak bisa difitnah'); assert.equal(r.fitnahUsed, false, 'Fitnah tidak hangus');
});

test('kabar dari pasar: Jejak bersih & Kabar angin selalu benar; Saksi ±70% memuat ninja', () => {
  const roles = { a: 'nin', b: 'nin', c: 'tab', d: 'mat', e: 'pen', f: 'pen', g: 'pen', h: 'pen' }; const al = Object.keys(roles);
  const rng = seeded(5); const n = { saksi: 0, bersih: 0, angin: 0 }; let saksiNinja = 0;
  for (let i = 0; i < 6000; i++) {
    const c = P.makeClue(roles, al, {}, null, rng); n[c.type]++;
    if (c.type === 'bersih') { assert.equal(c.names.length, 1); assert.notEqual(roles[c.names[0]], 'nin'); }
    if (c.type === 'angin') { assert.equal(c.names.length, 3); assert.equal(c.names.filter(x => roles[x] === 'nin').length, 1, 'tepat satu ninja'); }
    if (c.type === 'saksi') { assert.equal(c.names.length, 2); assert.notEqual(c.names[0], c.names[1]); if (c.names.some(x => roles[x] === 'nin')) saksiNinja++; }
  }
  assert.ok(Math.abs(n.saksi / 6000 - 0.4) < 0.03 && Math.abs(n.bersih / 6000 - 0.3) < 0.03, JSON.stringify(n));
  assert.ok(Math.abs(saksiNinja / n.saksi - 0.7) < 0.04, String(saksiNinja / n.saksi));
  // yang sudah dinyatakan bersih tidak diulang; sisa 3 orang → tidak ada kabar angin
  const few = { a: 'nin', e: 'pen', f: 'pen' };
  for (let i = 0; i < 300; i++) { const c = P.makeClue(few, ['a', 'e', 'f'], { cleared: ['e'] }, null, rng); assert.notEqual(c.type, 'angin'); if (c.type === 'bersih') assert.deepEqual(c.names, ['f']); }
  assert.equal(P.makeClue({ a: 'nin', e: 'pen' }, ['e'], {}, null, rng), null, 'ninja habis → tidak ada kabar');
});

test('voting, poin, dan narasi seragam di semua HP', () => {
  const t = P.tally({ x: 'a', y: 'a', z: 'b' }, ['a', 'b', 'c']); assert.deepEqual(t.top, ['a']); assert.equal(t.max, 2);
  assert.deepEqual(P.tally({ x: 'a', y: 'b' }, ['a', 'b', 'c']).top, ['a', 'b']);
  assert.deepEqual(P.tally({}, ['a', 'b']).top, ['a', 'b']);
  assert.deepEqual(P.points('good', { a: 'nin', b: 'pen', c: 'tab' }), { a: 0, b: 2, c: 2 });
  assert.deepEqual(P.points('team', { a: 'nin', b: 'pen', c: 'tab' }), { a: 6, b: 0, c: 0 });
  assert.deepEqual(P.points('team', { a: 'nin', d: 'nin', b: 'pen' }), { a: 4, d: 4, b: 0 });
  assert.equal(P.storyIndex('ABCD-3-n', 5), P.storyIndex('ABCD-3-n', 5)); assert.ok(P.storyIndex('x', 4) < 4);
});

test('simulasi 3.000 game lengkap: selalu selesai; desa menang 30–75% di tiap jumlah pemain', () => {
  const rng = seeded(13); const res = {};
  for (let n = 4; n <= 8; n++) {
    let good = 0; const G = 600;
    for (let g = 0; g < G; g++) {
      const roles = P.assignRoles(ids(n).map(id => ({ id, key: id })), {}, rng); let alive = ids(n); const st = { cleared: [] }; let night = 0, w = null;
      while (!w && night < 20) {
        night++; const acts = {}; const quiet = P.quietNight(night, P.ninjasOf(roles, ids(n)).length);
        for (const u of alive) { const opts = P.actionTargets(u, roles, alive, st); acts[u] = { action: opts[Math.floor(rng() * opts.length)], susp: alive[Math.floor(rng() * alive.length)] }; }
        const r = P.resolveNight(roles, alive, acts, { ...st, quiet }, 1, rng); Object.assign(st, { lastProtect: r.lastProtect, selfUsed: r.selfUsed, fitnahUsed: r.fitnahUsed });
        if (r.victim) alive = alive.filter(u => u !== r.victim); w = P.checkWin(roles, alive); if (w) break;
        const c = P.makeClue(roles, alive, st, r.fitnah, rng); if (c?.type === 'bersih') st.cleared.push(c.names[0]);
        const sus = alive.filter(u => !st.cleared.includes(u)); const pool = c && c.type !== 'bersih' ? c.names.filter(x => alive.includes(x)) : sus;
        const out = pool[Math.floor(rng() * pool.length)] || alive[0]; alive = alive.filter(u => u !== out); w = P.checkWin(roles, alive);
      }
      assert.ok(w, `game tidak selesai (${n} pemain)`); if (w === 'good') good++;
    }
    res[n] = Math.round(100 * good / G);
  }
  console.log('  desa menang (pemain menebak dari kabar saja):', JSON.stringify(res));
  for (const n in res) assert.ok(res[n] >= 30 && res[n] <= 75, `${n}: ${res[n]}%`);
});
