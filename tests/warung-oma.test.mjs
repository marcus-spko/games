import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../warung-oma/engine.js';

const cfg = (over = {}) => ({ ...E.dayConfig(E.newSave('x')), ...over });
function run(s, sec) { for (let i = 0; i < sec * 10; i++) E.tick(s, 0.1); return s; }

test('simpanan baru: hari 1, Rp150rb, rating 3, menu awal 3; toko terkunci menurut hari', () => {
  const s = E.newSave('Ana'); assert.equal(s.day, 1); assert.equal(s.money, 150); assert.deepEqual(s.menu, ['teh', 'uduk', 'goreng']);
  assert.equal(E.shopAvailable(s, 'soto'), false); assert.equal(E.shopAvailable({ ...s, day: 3 }, 'soto'), true);
  assert.throws(() => E.buy({ ...s, day: 3 }, 'soto'), /Uang/);
  const b = E.buy({ ...s, day: 3, money: 300 }, 'soto'); assert.ok(b.menu.includes('soto')); assert.equal(b.money, 50);
  assert.equal(E.shopAvailable({ ...s, day: 6, money: 5000 }, 'kompor3'), false, 'kompor3 butuh kompor2');
});
test('alur satu pelanggan: duduk → masak → ambil → antar → makan → bayar (+tip bila cepat)', () => {
  const s = E.newShift(cfg({ customers: 1 }), 3); const c = s.custs[0]; c.at = 0; c.order = ['uduk', 'teh']; c.kind = 'normal';
  run(s, 0.2); assert.equal(c.state, 'queue');
  assert.ok(E.act(s, { t: 'seat', c: 0 })); assert.equal(c.state, 'seated');
  assert.ok(E.act(s, { t: 'cook', dish: 'uduk' })); assert.ok(E.act(s, { t: 'cook', dish: 'teh' })); assert.equal(E.act(s, { t: 'cook', dish: 'teh' }), false, 'hanya 2 kompor');
  run(s, 4); assert.deepEqual([...s.counter].sort(), ['teh', 'uduk']);
  assert.ok(E.act(s, { t: 'pick', i: 0 })); assert.ok(E.act(s, { t: 'pick', i: 0 })); assert.equal(s.tray.length, 2);
  assert.ok(E.act(s, { t: 'table', i: c.table })); assert.equal(c.state, 'eating');
  run(s, 5.2); assert.equal(c.state, 'paid'); assert.ok(E.act(s, { t: 'table', i: 0 }));
  assert.equal(s.stats.served, 1); assert.equal(s.stats.revenue, Math.round(17 * 1.2) + 0 + 17 - 17 + 0 || s.stats.revenue);
  assert.equal(s.stats.revenue, 17 + Math.round(17 * 0.2)); assert.equal(s.stats.ingredients, 7); assert.equal(s.stats.fast, 1);
});
test('kesabaran habis → pelanggan pergi, rating turun; Pak RT lebih sabar; kipas angin menambah kesabaran', () => {
  const s = E.newShift(cfg({ customers: 2 }), 5); s.custs[0].at = 0; s.custs[0].kind = 'normal'; s.custs[1].at = 0; s.custs[1].kind = 'rt';
  run(s, 20); assert.equal(s.custs[0].state, 'gone'); assert.equal(s.custs[1].state, 'queue'); assert.ok(s.stats.ratingDelta < 0);
  const k = E.newShift(cfg({ customers: 1, patience: 1.25 }), 5); k.custs[0].at = 0; k.custs[0].kind = 'normal'; run(k, 20); assert.equal(k.custs[0].state, 'queue');
});
test('blogger di hari 7: efek rating ×3', () => {
  const c7 = E.dayConfig({ ...E.newSave('x'), day: 7 }); const s = E.newShift(c7, 9); const b = s.custs.find(c => c.kind === 'blogger'); assert.ok(b);
  b.at = 0; run(s, 19); assert.equal(b.state, 'gone'); assert.ok(s.stats.ratingDelta <= -0.24);
});
test('penutupan hari: laba = pendapatan − bahan − biaya harian − gaji + bonus tugas; rating berubah; hari bertambah', () => {
  const save = { ...E.newSave('x'), owned: { sari: true } };
  const s = E.botPlayShift(E.dayConfig(save), 0.8, 11); const tasks = E.dailyTasks(save);
  const { save: ns, report } = E.settleDay(save, s, tasks);
  const bonus = tasks.reduce((a, t, i) => a + (report.tasksDone[i] ? t.reward : 0), 0);
  assert.equal(report.profit, Math.round(s.stats.revenue - s.stats.ingredients - E.DAILY_COST - 30 + bonus));
  assert.equal(ns.money, 150 + report.profit); assert.equal(ns.day, 2); assert.equal(tasks.length, 3); assert.equal(new Set(tasks.map(t => t.id)).size, 3);
});
test('keterampilan lebih baik → laba & rating lebih tinggi; keterampilan rendah → rating merosot (penurunan bila performa buruk)', () => {
  const c = E.dayConfig({ ...E.newSave('x'), day: 15, menu: ['teh', 'uduk', 'goreng', 'soto', 'jeruk'] }); let lo = 0, hi = 0, rl = 0, rh = 0; // hari ramai
  for (let i = 0; i < 10; i++) { const a = E.botPlayShift(c, 0.3, i); const b = E.botPlayShift(c, 0.9, i); lo += a.stats.revenue; hi += b.stats.revenue; rl += a.stats.ratingDelta; rh += b.stats.ratingDelta; }
  assert.ok(hi > lo * 1.2); assert.ok(rl < 0 && rh > 0);
});
test('akhir Bab 1: lulus bila uang ≥ target; gagal → perpanjangan 5 hari dengan denda 10%; gagal lagi → ulang bab', () => {
  const s = E.newShift(cfg({ customers: 0 }), 1); s.over = true;
  let save = { ...E.newSave('x'), day: 30, money: 5000 }; let out = E.settleDay(save, s, []); assert.equal(out.report.chapter, 'win'); assert.equal(out.save.money, 5000 - 20 - 3000); assert.equal(out.save.chapter, 2);
  save = { ...E.newSave('x'), day: 30, money: 100 }; out = E.settleDay(save, s, []); assert.equal(out.report.chapter, 'extend'); assert.equal(out.save.ext, 5); assert.equal(E.chapterTarget(out.save), 3300);
  out = E.settleDay({ ...out.save, day: 35 }, s, []); assert.equal(out.report.chapter, 'fail');
  const re = E.restartChapter(out.save); assert.equal(re.day, 1); assert.equal(re.ext, 0); assert.ok(re.money >= 200);
});
test('kode cadangan: ekspor → impor sama persis; kode rusak ditolak', () => {
  const s = { ...E.newSave('Óma ✓'), money: 1234, owned: { soto: true } };
  assert.deepEqual(E.importCode(E.exportCode(s)), s);
  assert.throws(() => E.importCode('abc'), /dikenali/); assert.throws(() => E.importCode('WMO1.%%%'), /rusak/);
});
test('kalibrasi 60/40: pemain-bot dengan keterampilan merata 0,30–0,95 lulus Bab 1 tepat waktu ±55–70%', () => {
  let ok = 0, n = 0;
  for (let k = 0.30; k <= 0.951; k += 0.05) for (let i = 0; i < 4; i++) {
    let s = E.newSave('b'); s.seed = 300 + i * 13; let win = false;
    for (let d = 1; d <= 30; d++) { s = E.botShop(s); const sh = E.botPlayShift(E.dayConfig(s), k, s.seed + d); const o = E.settleDay(s, sh, E.dailyTasks(s)); s = o.save; if (o.report.chapter === 'win') win = true; }
    ok += win; n++;
  }
  const rate = ok / n; assert.ok(rate >= 0.55 && rate <= 0.70, `lulus ${(rate * 100).toFixed(0)}%`);
});
