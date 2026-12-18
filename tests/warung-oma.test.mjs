import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../warung-oma/engine.js';

const base = (o = {}, diff = 'normal') => { const s = E.newSave('Uji', 'cowo', diff); s.seed = 42; Object.assign(s, o); return s; };
function custom(save, list, over = {}) {
  const cfg = { ...E.dayConfig(save), ...over, customers: list.length, ojolShare: 0, familyShare: 0, buruShare: 0, blogger: false };
  const sh = E.newShift(cfg, 1);
  list.forEach((c, i) => Object.assign(sh.custs[i], { kind: 'normal', temper: 'normal', at: 1 + i * 0.5, order: ['uduk'] }, c));
  return sh;
}
const run = (sh, sec, until) => { for (let i = 0; i < sec * 10; i++) { E.tick(sh, 0.1); if (until && until(sh)) return true; } return false; };
const serveUduk = (sh, table) => { E.act(sh, { t: 'cook', dish: 'uduk' }); run(sh, 6, s => s.counter.includes('uduk')); E.act(sh, { t: 'pick', i: sh.counter.indexOf('uduk') }); return E.act(sh, { t: 'table', i: table }); };

test('simpanan, tingkat kesulitan, toko', () => {
  const s = E.newSave('A', 'cewe', 'hard'); assert.equal(s.v, 3); assert.equal(s.gender, 'cewe'); assert.equal(s.difficulty, 'hard');
  assert.equal(E.newSave('A', 'x', 'zzz').difficulty, 'normal');
  assert.ok(E.dayConfig(base({ day: 10 }, 'hard')).customers > E.dayConfig(base({ day: 10 })).customers);
  assert.ok(E.dayConfig(base({}, 'hard')).patience < E.dayConfig(base()).patience);
  let b = base({ money: 3000, day: 6 }); b = E.buy(b, 'bangku'); b = E.buy(b, 'ojol');
  assert.equal(E.dayConfig(b).queueCap, 7); assert.equal(E.dayConfig(b).ojol, true);
  assert.throws(() => E.buy(base({ money: 3000, day: 5 }), 'ojol'), /Belum/);
  assert.throws(() => E.buy(base({ money: 10, day: 9 }), 'kipas'), /Uang/);
});

test('alur satu tamu: duduk → masak → antar → makan → Oma menagih otomatis', () => {
  const sh = custom(base(), [{}]);
  run(sh, 5, s => s.queue.length === 1); assert.ok(E.act(sh, { t: 'seat', c: 0 }));
  assert.ok(serveUduk(sh, 0)); assert.equal(sh.custs[0].state, 'eating');
  assert.ok(run(sh, 10, s => s.stats.served === 1), 'Oma menagih tanpa ketukan');
  assert.equal(sh.stats.revenue, 12 + Math.round(12 * 0.2));
  assert.equal(sh.tables[0], -1);
});
test('hari Oma izin: pemain harus mengetuk 💰', () => {
  const sh = custom(base({ day: 8 }), [{}]); assert.equal(sh.cfg.omaOff, true);
  run(sh, 5, s => s.queue.length === 1); E.act(sh, { t: 'seat', c: 0 }); serveUduk(sh, 0);
  run(sh, 10, s => s.custs[0].state === 'paid'); run(sh, 5); assert.equal(sh.stats.served, 0);
  assert.ok(E.act(sh, { t: 'table', i: 0 })); assert.equal(sh.stats.served, 1);
  const normal = custom(base(), [{}]); run(normal, 5, s => s.queue.length); E.act(normal, { t: 'seat', c: 0 }); serveUduk(normal, 0); run(normal, 6, s => s.custs[0].state === 'paid');
  assert.equal(E.act(normal, { t: 'table', i: 0 }), false, 'hari biasa: ketuk 💰 tidak perlu');
});

function twoSeated(day) {
  const sh = custom(base({ day }), [{}, {}]);
  run(sh, 5, s => s.queue.length === 2); E.act(sh, { t: 'seat', c: 0 }); run(sh, 1); E.act(sh, { t: 'seat', c: 1 });
  return sh;
}
test('aturan urutan (mulai hari 3): mendahulukan meja yang duduk belakangan → meja awal kehilangan 1/3 kesabaran', () => {
  const sh = twoSeated(3); const before = sh.custs[0].wait;
  serveUduk(sh, 1);
  assert.equal(sh.stats.skips, 1); assert.ok(sh.custs[0].wait >= before + E.patienceT(sh, sh.custs[0]) / 3 - 0.01);
  const ok = twoSeated(3); serveUduk(ok, 0); assert.equal(ok.stats.skips, 0, 'urutan benar: tanpa penalti');
  const early = twoSeated(2); serveUduk(early, 1); assert.equal(early.stats.skips, 0, 'sebelum hari 3 aturan belum berlaku');
  const diffDish = custom(base({ day: 3 }), [{ order: ['teh'] }, {}]); run(diffDish, 5, s => s.queue.length === 2); E.act(diffDish, { t: 'seat', c: 0 }); run(diffDish, 1); E.act(diffDish, { t: 'seat', c: 1 });
  serveUduk(diffDish, 1); assert.equal(diffDish.stats.skips, 0, 'menu berbeda: tidak dianggap mendahului');
});

test('sifat tamu (mulai hari 4): pemarah pergi lebih cepat dari penyabar', () => {
  const pre = E.newShift(E.dayConfig(base({ day: 3 })), 5); assert.ok(pre.custs.every(c => c.temper === 'normal'));
  const post = E.newShift(E.dayConfig(base({ day: 12 })), 5); const ts = new Set(post.custs.map(c => c.temper)); assert.ok(ts.has('galak') && ts.has('sabar'));
  const sh = custom(base({ day: 4 }), [{ temper: 'galak' }, { temper: 'sabar' }]);
  let g = null, s2 = null; for (let i = 0; i < 900 && (g === null || s2 === null); i++) { E.tick(sh, 0.1); if (g === null && sh.custs[0].state === 'gone') g = sh.t; if (s2 === null && sh.custs[1].state === 'gone') s2 = sh.t; }
  assert.ok(g < s2, `${g} < ${s2}`);
});

test('ojol: masak, ambil, ketuk slot ojol → bayar', () => {
  const sh = custom(base({ day: 6, owned: { ojol: true } }), [{ kind: 'ojol', order: ['goreng'] }]);
  assert.ok(run(sh, 5, s => s.ojolSlots[0] === 0));
  E.act(sh, { t: 'cook', dish: 'goreng' }); run(sh, 5, s => s.counter.length); E.act(sh, { t: 'pick', i: 0 });
  assert.ok(E.act(sh, { t: 'ojol', i: 0 })); assert.equal(sh.stats.served, 1); assert.equal(sh.stats.ojol, 1); assert.equal(sh.ojolSlots[0], -1);
});

test('kejadian harian & pengenalan bertahap', () => {
  assert.equal(E.dailyEvent(base({ day: 8 })).omaOff, true); assert.equal(E.dailyEvent(base({ day: 7 })).blogger, true);
  const s11 = base({ day: 11 }); assert.deepEqual(E.dailyEvent(s11), E.dailyEvent(s11));
  for (let d = 3; d <= 30; d++) { const e = E.dailyEvent(base({ day: d })); if (e.soldOut) assert.ok(!E.dayConfig(base({ day: d })).menu.includes(e.soldOut)); }
  assert.deepEqual(E.introToday(base({ day: 1 })), ['core']);
  let s = E.markIntro(base({ day: 3 }), ['core']); assert.deepEqual(E.introToday(s), ['order']);
  s = E.markIntro({ ...s, day: 4 }, ['order']); assert.deepEqual(E.introToday(s), ['temper']);
  s = E.markIntro({ ...s, day: 8, owned: { ojol: true } }, ['temper']); assert.deepEqual(E.introToday(s), ['ojol', 'omaOff']);
  s = E.markIntro(s, ['ojol', 'omaOff']); assert.deepEqual(E.introToday({ ...s, day: 16 }), []);
});

test('keterampilan berpengaruh pada hari ramai', () => {
  const s = base({ day: 18, rating: 3.6, menu: ['teh', 'uduk', 'goreng', 'soto'] }); ['kompor2', 'nampan', 'kipas'].forEach(id => (s.owned[id] = true));
  let lo = 0, hi = 0, loL = 0, hiL = 0;
  for (let seed = 1; seed <= 6; seed++) { const a = E.botPlayShift(E.dayConfig(s), 0.3, seed); const b = E.botPlayShift(E.dayConfig(s), 0.95, seed); lo += a.stats.revenue; hi += b.stats.revenue; loL += a.stats.lost; hiL += b.stats.lost; }
  assert.ok(hi > lo * 1.15, `${hi} vs ${lo}`); assert.ok(hiL < loL);
});

test('akhir Bab 1 sesuai tingkat kesulitan', () => {
  const fake = { stats: { served: 0, lost: 0, revenue: 0, tips: 0, ingredients: 0, dishCount: {}, fast: 0, ratingDelta: 0, bestCombo: 0, skips: 0, ojol: 0 }, cfg: { wages: 0 } };
  let r = E.settleDay(base({ day: 30, money: 3100 }), fake, []); assert.equal(r.report.chapter, 'win'); assert.equal(r.save.money, 3100 - 20 - 3000);
  r = E.settleDay(base({ day: 30, money: 3100 }, 'hard'), fake, []); assert.equal(r.report.chapter, 'extend'); assert.equal(E.chapterTarget(r.save), 5500);
  r = E.settleDay(base({ day: 35, ext: 5, money: 100 }), fake, []); assert.equal(r.report.chapter, 'fail');
  const again = E.restartChapter({ ...r.save, owned: { kipas: true } }); assert.equal(again.day, 1); assert.ok(again.owned.kipas);
});

test('kode cadangan v3; kode lama ditolak', () => {
  const s = base({ day: 5, money: 777, gender: 'cewe', difficulty: 'hard' }); assert.deepEqual(E.importCode(E.exportCode(s)), s);
  assert.throws(() => E.importCode('WMO2.abc'), /versi lama/); assert.throws(() => E.importCode('WMO1.abc'), /versi lama/); assert.throws(() => E.importCode('xx'), /tidak dikenali/);
});

function passRate(diff) {
  let ok = 0, n = 0;
  for (let k = 0.3; k <= 0.951; k += 0.13) for (let i = 0; i < 3; i++) {
    let s = E.newSave('b', 'cowo', diff); s.seed = 300 + i * 13; let res = null;
    for (let d = 1; d <= 30 && !res; d++) { s = E.botShop(s); const sh = E.botPlayShift(E.dayConfig(s), k, s.seed + d); const out = E.settleDay(s, sh, E.dailyTasks(s)); s = out.save; res = out.report.chapter || null; }
    if (res === 'win') ok++; n++;
  }
  return ok / n;
}
test('kalibrasi: Normal ±60% lulus tepat waktu, Hard jauh lebih sulit', () => {
  const nr = passRate('normal'), hr = passRate('hard');
  assert.ok(nr >= 0.5 && nr <= 0.8, `normal ${nr}`); assert.ok(hr >= 0.15 && hr <= 0.5, `hard ${hr}`); assert.ok(hr < nr);
});
