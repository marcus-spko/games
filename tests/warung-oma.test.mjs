import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../warung-oma/engine.js';

const base = (o = {}) => { const s = E.newSave('Uji'); s.seed = 42; Object.assign(s, o); return s; };
// shift dengan pengunjung buatan sendiri
function custom(cfgOver, list) {
  const cfg = { ...E.dayConfig(base()), ...cfgOver, groups: list.length };
  const sh = E.newShift(cfg, 1);
  list.forEach((c, i) => Object.assign(sh.custs[i], { kind: 'single', size: 1, temper: 'normal', at: 1 + i * 0.5, order: ['uduk'] }, c));
  return sh;
}
const run = (sh, sec, until) => { for (let i = 0; i < sec * 10; i++) { E.tick(sh, 0.1); if (until && until(sh)) return true; } return false; };

test('simpanan, toko, syarat dan hari buka', () => {
  let s = base({ money: 2000, day: 9 });
  assert.equal(s.v, 2); assert.equal(E.newSave('A', 'cewe').gender, 'cewe');
  assert.throws(() => E.buy(base({ money: 2000, day: 1 }), 'soto'), /Belum/);
  assert.throws(() => E.buy(s, 'kompor3'), /Belum/); // butuh kompor2
  s = E.buy(s, 'kompor2'); s = E.buy(s, 'kompor3'); s = E.buy(s, 'soto');
  assert.ok(s.menu.includes('soto')); assert.equal(s.money, 2000 - 400 - 800 - 250);
  assert.equal(E.dayConfig(s).cooks, 4);
  assert.throws(() => E.buy(base({ money: 10, day: 9 }), 'kipas'), /Uang/);
});

test('alur satu pengunjung: duduk → pesan → dapur → ambil → antar → makan → kasir Oma → meja kotor → bersih', () => {
  const sh = custom({}, [{}]);
  assert.ok(run(sh, 10, s => s.custs[0].state === 'wait'));
  assert.equal(E.act(sh, { t: 'table', i: 0 }), true, 'tanpa pilihan pengunjung, ketuk meja = tugas cucu');
  sh.cucu.queue = [];
  assert.ok(E.act(sh, { t: 'select', c: 0 })); assert.ok(E.act(sh, { t: 'table', i: 0 }));
  assert.equal(sh.tables[0].cust, 0);
  assert.ok(run(sh, 10, s => s.custs[0].state === 'ready'));
  E.act(sh, { t: 'table', i: 0 });
  assert.ok(run(sh, 10, s => s.custs[0].state === 'food'));
  assert.ok(sh.stats.ingredients === E.DISHES.uduk.cost);
  assert.ok(run(sh, 10, s => s.plates.length === 1));
  E.act(sh, { t: 'plate', id: sh.plates[0].id }); E.act(sh, { t: 'table', i: 0 });
  assert.ok(run(sh, 15, s => s.custs[0].state === 'eat'));
  assert.ok(run(sh, 20, s => s.stats.served === 1));
  assert.ok(sh.tables[0].dirty); assert.equal(sh.stats.revenue, 12 + Math.round(12 * 0.2)); // 3 hati → tip 20%
  E.act(sh, { t: 'table', i: 0 }); assert.ok(run(sh, 10, s => !s.tables[0].dirty));
  assert.ok(run(sh, 150, s => s.over)); assert.equal(sh.stats.lost, 0);
});

function twoOrdered() {
  const sh = custom({ cooks: 4 }, [{}, {}]);
  run(sh, 10, s => s.custs[1].state === 'wait');
  E.act(sh, { t: 'select', c: 0 }); E.act(sh, { t: 'table', i: 0 }); E.act(sh, { t: 'select', c: 1 }); E.act(sh, { t: 'table', i: 1 });
  run(sh, 10, s => s.custs[1].state === 'ready');
  E.act(sh, { t: 'table', i: 0 }); E.act(sh, { t: 'table', i: 1 });
  run(sh, 15, s => s.custs[1].state === 'food');
  return sh;
}
test('aturan urutan: melewati meja yang memesan lebih dulu (makanannya sudah siap) → kehilangan 1 hati', () => {
  const sh = twoOrdered(); run(sh, 10, s => s.plates.length === 2);
  const pB = sh.plates.find(p => p.cid === 1); const before = sh.custs[0].pat;
  E.act(sh, { t: 'plate', id: pB.id }); E.act(sh, { t: 'table', i: 1 });
  run(sh, 10, s => s.custs[1].state === 'eat');
  assert.equal(sh.stats.skips, 1); assert.ok(sh.custs[0].pat < before - 0.3 + 0.01);
});
test('aturan urutan: tidak ada penalti bila makanan meja yang lebih dulu belum siap', () => {
  const sh = custom({ cooks: 4 }, [{ order: ['soto'] }, { order: ['teh'] }]);
  run(sh, 10, s => s.custs[1].state === 'wait');
  E.act(sh, { t: 'select', c: 0 }); E.act(sh, { t: 'table', i: 0 }); E.act(sh, { t: 'select', c: 1 }); E.act(sh, { t: 'table', i: 1 });
  run(sh, 10, s => s.custs[1].state === 'ready'); E.act(sh, { t: 'table', i: 0 }); E.act(sh, { t: 'table', i: 1 });
  run(sh, 10, s => s.plates.some(p => p.cid === 1));
  assert.ok(!sh.plates.some(p => p.cid === 0), 'soto belum matang');
  E.act(sh, { t: 'plate', id: sh.plates.find(p => p.cid === 1).id }); E.act(sh, { t: 'table', i: 1 });
  run(sh, 10, s => s.custs[1].state === 'eat');
  assert.equal(sh.stats.skips, 0);
});

test('hari Oma izin: pembayaran menunggu cucu di kasir', () => {
  const sh = custom({ omaOff: true }, [{ order: ['teh'] }]);
  run(sh, 10, s => s.custs[0].state === 'wait'); E.act(sh, { t: 'select', c: 0 }); E.act(sh, { t: 'table', i: 0 });
  run(sh, 10, s => s.custs[0].state === 'ready'); E.act(sh, { t: 'table', i: 0 });
  run(sh, 10, s => s.plates.length); E.act(sh, { t: 'plate', id: sh.plates[0].id }); E.act(sh, { t: 'table', i: 0 });
  assert.ok(run(sh, 30, s => s.custs[0].state === 'kasirQ'));
  run(sh, 3); assert.equal(sh.stats.served, 0, 'tanpa Oma tidak ada yang menagih');
  assert.ok(E.act(sh, { t: 'kasir' })); assert.ok(run(sh, 10, s => s.stats.served === 1));
  assert.equal(E.act(custom({}, [{}]), { t: 'kasir' }), false, 'hari biasa: kasir bukan tugas');
});

test('ojol: pesanan otomatis ke dapur, diantar ke area ojol', () => {
  const sh = custom({ ojol: true }, [{ kind: 'ojol', order: ['goreng'] }]);
  assert.ok(run(sh, 15, s => s.custs[0].state === 'ojolWait'));
  assert.ok(run(sh, 10, s => s.plates.length === 1));
  E.act(sh, { t: 'plate', id: sh.plates[0].id }); E.act(sh, { t: 'ojol' });
  assert.ok(run(sh, 15, s => s.stats.served === 1));
});

test('kesabaran: pemarah pergi lebih cepat dari penyabar; penuh = ditolak', () => {
  const sh = custom({ waitSlots: 3 }, [{ temper: 'galak' }, { temper: 'sabar' }, {}, {}]);
  let tGalak = null, tSabar = null;
  for (let i = 0; i < 800 && (tGalak === null || tSabar === null); i++) { E.tick(sh, 0.1); if (tGalak === null && sh.custs[0].angry) tGalak = sh.t; if (tSabar === null && sh.custs[1].angry) tSabar = sh.t; }
  assert.ok(tGalak < tSabar, `${tGalak} < ${tSabar}`);
  assert.equal(sh.custs[3].state, 'gone'); // slot tunggu penuh (3)
  assert.ok(sh.stats.ratingDelta < 0);
});

test('keterampilan berpengaruh pada hari ramai', () => {
  const s = base({ day: 18, rating: 3.6 }); ['kompor2', 'nampan', 'soto', 'sepatu', 'kipas', 'bangku'].forEach(id => { s.owned[id] = true; if (E.SHOP[id].kind === 'recipe') s.menu.push(id); });
  let lo = 0, hi = 0, loLost = 0, hiLost = 0;
  for (let seed = 1; seed <= 6; seed++) { const a = E.botPlayShift(E.dayConfig(s), 0.3, seed); const b = E.botPlayShift(E.dayConfig(s), 0.95, seed); lo += a.stats.revenue; hi += b.stats.revenue; loLost += a.stats.lost; hiLost += b.stats.lost; }
  assert.ok(hi > lo * 1.08, `${hi} vs ${lo}`); assert.ok(hiLost < loLost);
});

test('kejadian harian tetap untuk hari yang sama; Oma izin terjadwal', () => {
  const s = base({ day: 8 }); assert.equal(E.dailyEvent(s).omaOff, true);
  const s2 = base({ day: 11 }); assert.deepEqual(E.dailyEvent(s2), E.dailyEvent(s2));
  assert.equal(E.dailyEvent(base({ day: 7 })).blogger, true);
  for (let d = 3; d <= 30; d++) { const e = E.dailyEvent(base({ day: d, menu: ['teh', 'uduk', 'goreng'] })); if (e.ev === 'pasokan') assert.ok(!E.dayConfig(base({ day: d })).menu.includes(e.soldOut)); }
});

test('akhir Bab 1: lunas, perpanjangan, gagal → ulang', () => {
  const fakeShift = { stats: { served: 0, lost: 0, revenue: 0, tips: 0, ingredients: 0, dishCount: {}, happy: 0, skips: 0, ratingDelta: 0, bestCombo: 0 }, cfg: { wages: 0 } };
  let r = E.settleDay(base({ day: 30, money: 5000 }), fakeShift, []); assert.equal(r.report.chapter, 'win'); assert.equal(r.save.money, 5000 - 20 - 4200);
  r = E.settleDay(base({ day: 30, money: 100 }), fakeShift, []); assert.equal(r.report.chapter, 'extend'); assert.equal(E.chapterTarget(r.save), 4620);
  r = E.settleDay(base({ day: 35, ext: 5, money: 100 }), fakeShift, []); assert.equal(r.report.chapter, 'fail');
  const again = E.restartChapter({ ...r.save, owned: { kipas: true } }); assert.equal(again.day, 1); assert.ok(again.owned.kipas);
});

test('kode cadangan v2 bolak-balik; kode v0.1 ditolak', () => {
  const s = base({ day: 5, money: 777, gender: 'cewe' }); const back = E.importCode(E.exportCode(s));
  assert.deepEqual(back, s);
  assert.throws(() => E.importCode('WMO1.abc'), /versi lama/); assert.throws(() => E.importCode('xx'), /tidak dikenali/);
});

test('kalibrasi: ±60% pemain (keterampilan merata) lunas tepat waktu', () => {
  let ok = 0, n = 0;
  for (let k = 0.3; k <= 0.951; k += 0.13) for (let i = 0; i < 3; i++) {
    let s = E.newSave('b'); s.seed = 300 + i * 13; let res = null;
    for (let d = 1; d <= 30 && !res; d++) { s = E.botShop(s); const sh = E.botPlayShift(E.dayConfig(s), k, s.seed + d); const out = E.settleDay(s, sh, E.dailyTasks(s)); s = out.save; res = out.report.chapter || null; }
    if (res === 'win') ok++; n++;
  }
  const rate = ok / n; assert.ok(rate >= 0.45 && rate <= 0.8, `rate ${rate}`);
});
