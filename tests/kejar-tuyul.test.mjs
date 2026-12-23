import test from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../lab/kejar-tuyul/engine.js';
const rng = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
test('rintangan bisa ditamatkan tanpa jatuh, dalam batas waktu', () => { const s = E.simulate(0); assert.equal(s.phase, 'won'); assert.equal(s.falls, 0); assert.ok(s.t < E.C.dawn * 0.6); });
test('pemain ceroboh pun tetap bisa menang', () => { for (let i = 1; i <= 20; i++) assert.equal(E.simulate(1, rng(i)).phase, 'won'); });
test('diam saja: kesiangan, tidak menang', () => { const s = E.newGame(E.buildLevel()); for (let i = 0; i < 60 * 140; i++) E.step(s, {}, 1 / 60); assert.equal(s.phase, 'lost'); assert.equal(E.stars(s), 0); });
test('jatuh ke air: kembali ke obor terakhir, padi berkurang 2', () => { const s = E.newGame(E.buildLevel()); s.phase = 'play'; s.rice = 5; s.cp = { x: 3.6, y: 0 }; s.p.x = 22 + 0; s.p.y = -4; s.p.vy = -5; E.step(s, {}, 1 / 60); assert.equal(s.falls, 1); assert.equal(s.p.x, 3.6); assert.equal(s.rice, 3); });
test('semua celah lebih sempit dari jarak lompat', () => { const L = E.buildLevel(); const T = (2 * E.C.jump) / E.C.g * E.C.run; for (let i = 1; i < L.plats.length; i++) { const a = L.plats[i - 1], b = L.plats[i], w = b.x - a.x - a.w; if (L.rafts.some((r) => r.x0 > a.x + a.w - 0.1 && r.x1 < b.x + 0.1)) continue; assert.ok(w < T * 0.8, `celah ${w}`); assert.ok(b.y - a.y < (E.C.jump ** 2) / (2 * E.C.g) * 0.7); } });
