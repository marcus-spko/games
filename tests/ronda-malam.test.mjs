import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../lab/ronda-malam/engine.js';
const day = () => [{ k: 'tanam' }, { k: 'tanam' }, { k: 'latih', who: 'wulan' }];
test('Ronda Malam: kode sama → hasil sama', () => { const a = E.play(7, day, { dt: 1 / 15 }), b = E.play(7, day, { dt: 1 / 15 }); assert.equal(a.rice, b.rice); assert.equal(a.phase, b.phase); });
test('Ronda Malam: hanya 3 tindakan per hari, bisa diulang', () => {
  const s = E.newGame(1); E.answer(s, false); assert.equal(E.act(s, { k: 'tanam' }), null); assert.equal(E.act(s, { k: 'pagar', road: 1 }), null); assert.equal(E.act(s, { k: 'latih', who: 'sari' }), null);
  assert.ok(E.act(s, { k: 'tanam' })); assert.equal(s.g.sari.tired, true); E.undoDay(s); assert.deepEqual([s.actions, s.plots, s.fence[1], s.g.sari.lvl], [3, 0, 0, 0]);
  E.act(s, { k: 'tanam' }); E.undoDay(s); assert.equal(s.plots, 0);
});
test('Ronda Malam: tanpa menggeser penjaga hampir selalu kalah, bermain wajar jarang kalah', () => {
  let diam = 0, wajar = 0; for (let i = 1; i <= 40; i++) { if (E.play(i, day, { bot: null, dt: 1 / 12 }).phase === 'lost') diam++; if (E.play(i, day, { react: 2.5, dt: 1 / 12 }).phase === 'lost') wajar++; }
  assert.ok(diam >= 34, 'diam ' + diam); assert.ok(wajar <= 6, 'wajar ' + wajar);
});
test('Ronda Malam: beras yang dicuri kembali bila pencurinya tertangkap', () => {
  const s = E.newGame(1); E.answer(s, false); E.startNight(s); s.next = 99; s.g.sari.road = 0; s.foes = [{ id: 1, k: 'tuyul', road: 0, y: 0.7, hp: 0.01, bag: 8, wait: 0 }]; s.rice = 10; s.stats.stolen = 8; E.step(s, 1 / 30); assert.equal(s.rice, 18 + E.harvest(0));
});
