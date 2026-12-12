import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../juragan-klinik/engine.js';
function rng(seed) { let x = seed >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
// rng yang mengembalikan dadu tertentu berurutan
const diceRng = (...ds) => { let i = 0; return () => ((ds[i++ % ds.length] - 1) / 6) + 0.01; };
const base = (n = 3) => E.newGame(n, { rounds: 15 }, rng(1));

test('papan: 28 petak, 16 lahan dalam 6 kawasan, 2 penunjang, modal awal + kompensasi giliran', () => {
  assert.equal(E.N_SQ, 28); assert.equal(Object.keys(E.GROUPS).length, 6);
  assert.equal(Object.values(E.GROUPS).flat().length, 16); assert.deepEqual(E.UTILS, [4, 19]);
  const s = base(4); assert.deepEqual(s.cash, [1500, 1570, 1640, 1710]);
  assert.throws(() => E.newGame(1)); assert.throws(() => E.newGame(7));
});
test('kocok 1 dadu atau 2 dadu, beli lahan, sewa ganda bila kawasan lengkap', () => {
  let s = base(); s = E.act(s, 0, { t: 'roll', dice: 1 }, diceRng(1));
  assert.equal(s.pos[0], 1); assert.equal(s.dice.length, 1); assert.equal(s.phase, 'buy');
  s = E.act(s, 0, { t: 'buy' }); assert.equal(s.owner[1], 0); assert.equal(s.cash[0], 1440);
  s = { ...s, owner: s.owner.map((o, i) => (i === 3 ? 0 : o)) };
  assert.equal(E.rentOf(s, 1), 8, 'sewa dasar 4 ×2 karena Gang Sempit lengkap');
  s = E.act(s, 0, { t: 'end' }); assert.equal(s.turn, 1);
  s = E.act(s, 1, { t: 'roll', dice: 2 }, diceRng(1, 2)); // 3 langkah → petak 3 milik pemain 0
  assert.equal(s.pos[1], 3); assert.equal(s.cash[1], 1570 - 8); assert.equal(s.cash[0], 1448);
});
test('dadu kembar: kocok lagi; 3× kembar → Sidak Dinas', () => {
  let s = base(); s = E.act(s, 0, { t: 'roll', dice: 2 }, diceRng(2, 2)); // ke 4 (Lab)
  assert.equal(s.again, true); s = E.act(s, 0, { t: 'skip' }); s = E.act(s, 0, { t: 'end' }); assert.equal(s.turn, 0); assert.equal(s.phase, 'roll');
  s = E.act(s, 0, { t: 'roll', dice: 2 }, diceRng(1, 1)); // ke 6
  if (s.phase === 'buy') s = E.act(s, 0, { t: 'skip' }); s = E.act(s, 0, { t: 'end' });
  s = E.act(s, 0, { t: 'roll', dice: 2 }, diceRng(3, 3));
  assert.equal(s.pos[0], E.JAIL); assert.equal(s.jail[0], 0);
});
test('Sidak Dinas: maksimal 2 giliran, keluar dengan bayar 50 atau dadu kembar; sewa tetap ditarik', () => {
  let s = base(); s = { ...s, pos: [E.JAIL, 0, 0], jail: [0, -1, -1] };
  s = E.act(s, 0, { t: 'roll' }, diceRng(1, 2)); assert.equal(s.pos[0], E.JAIL); assert.equal(s.jail[0], 1);
  s = { ...s, phase: 'roll' }; s = E.act(s, 0, { t: 'roll' }, diceRng(1, 3));
  assert.equal(s.jail[0], -1); assert.equal(s.pos[0], 11); assert.equal(s.cash[0], 1450, 'bayar 50 otomatis di percobaan kedua');
  let t = base(); t = { ...t, pos: [E.JAIL, 0, 0], jail: [0, -1, -1] }; t = E.act(t, 0, { t: 'jailPay' }); assert.equal(t.phase, 'roll');
  t = E.act(t, 0, { t: 'roll', dice: 1 }, diceRng(1)); assert.equal(t.pos[0], 8);
});
test('kekurangan kas → utang bank; pemilik tetap menerima penuh; tidak bisa membeli/membangun; bunga 10% saat melewati START', () => {
  let s = base(); s.owner[27] = 1; s.level[27] = 4; s.owner[26] = 1; s.cash[0] = 100; s.pos[0] = 24;
  s = E.act(s, 0, { t: 'roll', dice: 1 }, diceRng(3));
  assert.equal(s.cash[0], 0); assert.equal(s.debt[0], 1400); assert.equal(s.cash[1], 1570 + 1500);
  s = E.act(s, 0, { t: 'end' }); s = E.act(s, 1, { t: 'roll', dice: 1 }, diceRng(1)); if (s.phase === 'buy') s = E.act(s, 1, { t: 'skip' }); s = E.act(s, 1, { t: 'end' });
  s = E.act(s, 2, { t: 'roll', dice: 1 }, diceRng(1)); if (s.phase === 'buy') s = E.act(s, 2, { t: 'skip' }); s = E.act(s, 2, { t: 'end' });
  s = E.act(s, 0, { t: 'roll', dice: 1 }, diceRng(2)); // 27 → 1, melewati START
  assert.equal(s.debt[0], 1540); assert.equal(s.cash[0], 200);
  assert.throws(() => E.act(s, 0, { t: 'buy' }), /utang/);
  s = E.act(s, 0, { t: 'skip' }); s = E.act(s, 0, { t: 'repay' }); assert.equal(s.debt[0], 1340); assert.equal(s.cash[0], 0);
  assert.equal(E.worthOf(s, 0), -1340);
});
test('bangun Poli → Rumah Sakit hanya bila kawasan lengkap; jual setengah harga; gadai butuh kawasan tanpa bangunan', () => {
  let s = base(); [1, 3].forEach(i => { s.owner[i] = 0; }); s.phase = 'manage';
  for (let k = 0; k < 4; k++) s = E.act(s, 0, { t: 'build', sq: 1 });
  assert.equal(s.level[1], 4); assert.equal(E.rentOf(s, 1), 320); assert.throws(() => E.act(s, 0, { t: 'build', sq: 1 }));
  assert.throws(() => E.act(s, 0, { t: 'mortgage', sq: 3 }), /gadai/);
  s = E.act(s, 0, { t: 'sell', sq: 1 }); assert.equal(s.level[1], 3); assert.equal(s.cash[0], 1500 - 200 + 25);
  let t = base(); t.owner[5] = 0; t.owner[6] = 0; t.phase = 'manage'; assert.throws(() => E.act(t, 0, { t: 'build', sq: 5 }), /membangun/);
  t = E.act(t, 0, { t: 'mortgage', sq: 5 }); assert.equal(t.cash[0], 1550); assert.equal(E.rentOf(t, 5), 0);
  t = E.act(t, 0, { t: 'unmortgage', sq: 5 }); assert.equal(t.cash[0], 1550 - 55);
});
test('penunjang: 4× dadu, 10× bila keduanya dimiliki', () => {
  const s = base(); s.owner[4] = 1; assert.equal(E.rentOf(s, 4, 8), 32); s.owner[19] = 1; assert.equal(E.rentOf(s, 4, 8), 80);
});
test('kartu berpilihan: Pasien VIP (terima 150 lalu lewati giliran berikut)', () => {
  let s = base(); s.decks.pasien = ['vip', ...s.decks.pasien.filter(x => x !== 'vip')]; s.decks.pi = 0;
  s = E.act(s, 0, { t: 'roll', dice: 1 }, diceRng(2)); assert.equal(s.phase, 'card'); assert.equal(s.card.id, 'vip');
  assert.throws(() => E.act(s, 0, { t: 'end' }));
  s = E.act(s, 0, { t: 'choose', opt: 0 }); assert.equal(s.cash[0], 1650); assert.equal(s.skip[0], true);
  s = E.act(s, 0, { t: 'end' }); s = E.timeout(s, rng(3)); s = E.timeout(s, rng(4));
  assert.equal(s.turn, 1, 'pemain 0 dilewati, giliran kembali ke pemain 1'); assert.equal(s.round, 2); assert.equal(s.skip[0], false);
});
test('seminar: bayar 50, biaya konsultasi +25% sampai giliran berikutnya', () => {
  let s = base(); s.owner[26] = 0; s.pos[0] = 24;
  s = E.act(s, 0, { t: 'roll', dice: 1 }, diceRng(1)); assert.equal(s.phase, 'seminar');
  s = E.act(s, 0, { t: 'choose', opt: 0 }); assert.equal(E.rentOf(s, 26), Math.round(26 * 1.25));
  s = E.act(s, 0, { t: 'end' }); s = E.timeout(s, rng(5)); s = E.timeout(s, rng(6));
  assert.equal(s.turn, 0); assert.equal(E.rentOf(s, 26), 26, 'bonus berakhir saat giliran pemilik tiba');
});
test('jual-beli lahan: satu tawaran per giliran, diterima/ditolak, tidak boleh bila ada bangunan di kawasan', () => {
  let s = base(); s.owner[10] = 1; s.phase = 'manage';
  s = E.act(s, 0, { t: 'offer', to: 1, sq: 10, price: 300, kind: 'buy' });
  assert.throws(() => E.act(s, 0, { t: 'end' }), /jawaban/); assert.throws(() => E.act(s, 2, { t: 'answer', accept: true }));
  s = E.act(s, 1, { t: 'answer', accept: true }); assert.equal(s.owner[10], 0); assert.equal(s.cash[0], 1200); assert.equal(s.cash[1], 1870);
  assert.throws(() => E.act(s, 0, { t: 'offer', to: 2, sq: 10, price: 100, kind: 'sell' }), /Satu tawaran/);
  let t = base(); t.owner[1] = 1; t.owner[3] = 1; t.level[3] = 1; t.phase = 'manage';
  assert.throws(() => E.act(t, 0, { t: 'offer', to: 1, sq: 1, price: 100, kind: 'buy' }), /bangunan/);
});
test('batas putaran: game selesai setelah putaran terakhir; pemenang = nilai usaha tertinggi; giliran sama banyak', () => {
  let s = E.newGame(3, { rounds: 2 }, rng(9)); const turns = [0, 0, 0]; let guard = 0;
  while (s.phase !== 'over' && guard++ < 500) { const p = s.turn; const before = s.seq; if (s.phase === 'roll') turns[p]++; s = E.timeout(s, rng(guard)); assert.ok(s.seq > before); }
  assert.equal(s.phase, 'over'); assert.ok(turns.every(t => t >= 2));
  const w = [0, 1, 2].map(p => E.worthOf(s, p)); assert.deepEqual(s.result.worth, w);
  assert.deepEqual(s.result.winners, w.map((x, p) => (x === Math.max(...w) ? p : -1)).filter(p => p >= 0));
});
test('ribuan game bot selesai tanpa galat, termasuk keadaan dari database', () => {
  const R = rng(77);
  for (const n of [2, 3, 4, 5, 6]) for (let g = 0; g < 30; g++) {
    let s = E.newGame(n, { rounds: 15 }, R); let acts = 0;
    while (s.phase !== 'over' && acts < 20000) {
      if (s.offer) s = E.act(s, s.offer.to, { t: 'answer', accept: E.botAnswer(s, s.offer.to) }, R);
      else s = E.act(s, s.turn, E.botAction(s, s.turn, R), R);
      s = E.normalizeState(JSON.parse(JSON.stringify(s))); acts++;
    }
    assert.equal(s.phase, 'over', `n=${n}`);
    assert.ok(s.cash.every(c => c >= 0) && s.debt.every(d => d >= 0));
  }
});
