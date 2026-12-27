// Uji Level 7 "Hutan Bambu": membungkus mesin Jamu Run yang tayang, tanpa mengubahnya.
// Yang baru: ayunan sulur (tangkap otomatis, lompat untuk melepas), bambu lentur yang melontarkan, bambu raksasa yang dirobohkan menjadi jembatan.
import * as D from '../kejar-tuyul/engine.js?v=12';
export * from '../kejar-tuyul/engine.js?v=12';
export const S7 = { l: 4.2, amp: 0.85, putar: 2.55, tangan: 1.55, ikut: 0.6, raih: 0.85, lepas: 9.2, lentur: 16.2, tekuk: 0.14, tegak: 1.5, siap: 0.55, condong: [1.9, 1.75], condongSulit: [1.5, 1.35], balik: 0.35, isi: 6, tanda: 0.95, tandaSulit: 0.8, jatuh: 0.24, dalam: 3.4, batas: 115, batasSulit: 95, nyawa: 5, nyawaSulit: 3 };
const PC = D.PIECES, R0 = S7.l * Math.sin(S7.amp);
export function buildLevel(no = 7, sulit = false) {
  if (no !== 7) return D.buildLevel(no, sulit); const SU = sulit ? 1 : 0;
  const L = { plats: [], fences: [], rice: [], torches: [], boars: [], rafts: [], pots: [], deco: [], signs: [], bilah: [], jem: [], tiang: [], atap: [], ketapel: [], pasar: true, bambu: true, no: 7, sulit, batas: sulit ? S7.batasSulit : S7.batas, condong: sulit ? S7.condongSulit : S7.condong, start: 3.5, bos: [], sulur: [], lentur: [] }; let x = -8, y = 0;
  const P = (pieces, dy, fn) => { y = Math.round((y + dy) * 100) / 100; const q = { x, y, parts: [], i: L.plats.length }; let u = x; for (const i of pieces) { q.parts.push([i, u]); u += PC[i] - 0.15; } q.w = u + 0.15 - x; L.plats.push(q); const x0 = x, yy = y; x += q.w;
    fn?.({ q, x0, w: q.w, rice: (d, h = 0.5, n = 1, gap = 0.9) => { for (let i = 0; i < n; i++) L.rice.push({ x: x0 + d + i * gap, y: yy + h }); }, torch: (d) => L.torches.push({ x: x0 + d, y: yy, on: false }), pot: (d) => L.pots.push({ x: x0 + d, y: yy, hit: 0 }), sign: (d, t) => L.signs.push({ x: x0 + d, y: yy, t }), deco: (k, d, s = 1) => L.deco.push({ k, x: x0 + d, y: yy, s }),
      tapel: (d) => L.ketapel.push({ x: x0 + d, x0: x0 + d, y: yy, y0: yy, t: 0, f: 0, vy: 0, dir: -1, gone: 0 }), celeng: (a, b) => L.boars.push({ x: x0 + b, y: yy, y0: yy, vy: 0, a: x0 + a, b: x0 + b, dir: -1, gone: 0 }),
      lentur: (d) => { L.lentur.push({ x: x0 + d, y: yy, t: 9 }); for (let i = 0; i < 4; i++) L.rice.push({ x: x0 + d + 0.5 + i * 0.75, y: yy + 2.5 + [0, 1.1, 1.8, 2.2][i] }); },
      raksasa: (d, hp, lebar) => L.bos.push({ x: x0 + d, y: yy, n: L.bos.length, hp0: hp, hp, lebar, tepi: x0 + q.w, f: 'tegak', t: 0, usir: 0, a: 0, ge: 0, jb: 0 }) }); return q; };
  const G = (w) => { for (let i = 0; i < 3; i++) L.rice.push({ x: x + w * (0.2 + 0.3 * i), y: y + 1.5 + (i === 1 ? 0.45 : 0) }); x += w; };
  const SL = (n = 1, dy = 0) => { x += 1.5 + R0; for (let i = 0; i < n; i++) { const ay = y + S7.tangan + 3.75 + dy * (i + 1) / n * 0.5; L.sulur.push({ ax: x, ay, i: L.sulur.length, fase: i % 2 ? 2.4 : 0, a: 0 }); for (const k of [-1.2, 0, 1.2]) L.rice.push({ x: x + k, y: ay - S7.l + 0.25 + 0.16 * k * k }); x += i < n - 1 ? 6.4 : R0 + 1.5; } }; // jurang selebar ±9,3 satuan per sulur: tidak bisa dilompati biasa
  P([3, 2], 0, (q) => { q.torch(8); q.rice(11.4, 0.5, 4); q.sign(14.4, 'sulur'); }); SL();
  P([3], 0, (q) => { q.torch(1.4); q.rice(2.6, 0.5, 2); q.celeng(4, 7); q.sign(7.4, 'lentur'); q.lentur(q.w - 0.62); });
  P([2], 3.5, (q) => { q.torch(1.2); q.rice(2.2, 0.5, 4); }); SL(2);
  P([3], 0, (q) => { q.torch(1.4); q.pot(2.8); q.tapel(5.6); q.rice(7.4, 0.5, 3); }); G(2.7);
  P([3, 1], -0.6, (q) => { q.torch(1.2); q.sign(3, 'raksasa'); q.rice(3, 0.5, 4); q.raksasa(q.w - 0.8, 2, 8.4); }); x += 8.4;
  P([2, 1], 0, (q) => { q.torch(1.2); q.tapel(4.4); q.lentur(q.w - 0.75); }); x += 5.2;
  P(SU ? [3, 1] : [3], 0.4, (q) => { q.rice(4, 0.5, 3); if (SU) q.celeng(7.6, 11); q.torch(3); }); SL(1, 0.6);
  P(SU ? [3] : [2], 0.6, (q) => { q.torch(1.4); q.pot(2.6); if (SU) q.tapel(5.4); }); G(2.7);
  P(SU ? [3, 1] : [3], -2.4, (q) => { q.rice(2.4, 0.5, 5); if (SU) q.celeng(7.4, 10.8); }); G(2.8);
  P([3, 2], 0.5, (q) => { q.torch(1.2); q.pot(3); q.rice(4, 0.5, 4); q.raksasa(q.w - 0.8, 3, 9.6); }); x += 9.6;
  P([3], 0, (q) => { q.torch(1.4); if (SU) q.tapel(4.6); q.rice(5.6, 0.5, 4); L.end = q.x0 + q.w - 2.6; }); L.len = x; return L;
}
export const sudut = (v, t) => S7.amp * Math.sin((t / S7.putar) * 2 * Math.PI + v.fase - Math.PI / 2); // mulai dari kiri, dekat pemain
export const ujung = (v, t) => { const a = sudut(v, t); return { x: v.ax + S7.l * Math.sin(a), y: v.ay - S7.l * Math.cos(a), a }; };
export const tubuh = (v, t) => { const u = ujung(v, t), r = u.a * S7.ikut; return { x: u.x + Math.sin(r) * S7.tangan, y: u.y - Math.cos(r) * S7.tangan, a: u.a }; }; // badan menggantung searah sulur
const laju = (v, t) => S7.l * S7.amp * (2 * Math.PI / S7.putar) * Math.cos((t / S7.putar) * 2 * Math.PI + v.fase - Math.PI / 2);
const jarakSulur = (v, t, x, y) => { const u = ujung(v, t), ux = Math.sin(u.a), uy = -Math.cos(u.a); const k = Math.max(-1.7, Math.min(0.1, (x - u.x) * ux + (y - u.y) * uy)); return Math.hypot(x - u.x - ux * k, y - u.y - uy * k); }; // ruas 1,7 satuan terbawah boleh ditangkap
export const lontar = (v, t) => { const w = laju(v, t), a = sudut(v, t); return { vx: 6.3 + Math.max(0, w * Math.cos(a)) * 0.12, vy: S7.lepas + Math.max(0, w * Math.sin(a)) * 0.3 }; };
// ramalan gerak: dipakai untuk cahaya petunjuk dan bot. Apakah lompatan dari (x,y) sekarang berakhir di pijakan atau sulur berikutnya?
export function ramal(L, x, y, vx, vy, t, kecuali = -1) { const h = 1 / 45; for (let i = 0; i < 80; i++) { vy -= D.C.g * h * (vy < 0 ? 1.12 : 1); const y0 = y; x += vx * h; y += vy * h; t += h; vx = vx > 6.3 ? Math.max(6.3, vx - 40 * h) : Math.min(6.3, vx + 30 * h); const q = L.plats.find((m) => x > m.x - 0.1 && x < m.x + m.w); if (q) { if (y < q.y - 0.4) return null; if (vy <= 0 && y0 >= q.y && y <= q.y) return { darat: q.i, x }; } for (const v of L.sulur) if (v.i > kecuali && Math.abs(v.ax - x) < 5 && jarakSulur(v, t, x, y + S7.tangan) < S7.raih * 0.8) return { sulur: v.i, x }; } return null; }
// cahaya petunjuk di tingkat Biasa: gelang menyala hijau bila melompat (atau melepas) saat ini akan berhasil
export function hijau(s, v) { const { L, p } = s; if (L.sulit || s.phase !== 'play') return false; if (s.sulur === v.i) { const q = lontar(v, s.jam); return !!ramal(L, p.x, p.y, q.vx, q.vy, s.jam, v.i); } if (s.sulur >= 0 || !p.ground || v.ax < p.x || v.ax - p.x > 7.5) return false; return ramal(L, p.x, p.y, Math.max(0, p.vx), D.C.jump, s.jam)?.sulur === v.i; }
export function newGame(L = buildLevel(), mod = {}) { if (L.bambu) L.plats = L.plats.filter((q) => !q.jembatan); const s = D.newGame(L, mod); if (L.bambu) { s.nyawa = s.nyawaAwal = L.sulit ? S7.nyawaSulit : S7.nyawa; s.K = { ...s.K, nyawa: s.nyawa }; s.usir = 0; s.dini = 0; s.jatuhDi = []; s.kena = { celeng: 0, ketapel: 0, bambu: 0 }; s.tLuka = 0; s.kunci = 0; s.luncur = false; s.sulur = -1; s.bekas = -1; s.tBekas = 0; s.ayun = 0; s.jam = 0; s.potong = []; for (const b of L.bos) Object.assign(b, { f: 'tegak', t: 0, usir: 0, a: 0, ge: 0, jb: 0, hp: b.hp0 }); for (const q of L.lentur) q.t = 9; } return s; }
export const bosKini = (L) => L.bos.find((b) => !b.usir);
const diAtas = (L, x) => L.plats.find((q) => x > q.x && x <= q.x + q.w);
const terendah = (L, x) => { let y = 1e9; for (const q of L.plats) if (q.x < x + 14 && q.x + q.w > x - 14) y = Math.min(y, q.y); return y; };
export function hidup(s, dt) { s.jam += dt; }
export function step(s, inp, dt) {
  const { L, p } = s; if (!L.bambu) { D.step(s, inp, dt); return; } s.jam += dt; if (s.phase !== 'play') { D.step(s, inp, dt); return; } const extra = [], b = bosKini(L), f0 = s.falls, xj = p.x;
  s.kunci = Math.max(0, s.kunci - dt); if (s.kunci > 0) { p.dbuf = 0; inp = { ...inp, dash: false }; if (inp.td !== undefined) p.td = inp.td; }
  if (b && b.f === 'condong' && !inp.left && Math.abs(b.x - p.x) < 7) p.dir = 1; for (const q of L.lentur) q.t += dt; s.tBekas = Math.max(0, s.tBekas - dt); s.tLuka = Math.max(0, s.tLuka - dt);
  if (s.sulur >= 0) { // bergantung: dunia tetap berjalan, badan mengikuti ujung sulur
    const v = L.sulur[s.sulur], lepas = inp.tj === undefined ? inp.jump && !p.hj : p.tj !== undefined && inp.tj !== p.tj; s.ayun += dt; Object.assign(p, { vx: 0, vy: 0, coy: 0, buf: 0, inv: Math.max(p.inv, 0.1), kilat: 0, dbuf: 0, raft: -1, jumping: false }); D.step(s, { ...inp, left: false, right: false, dash: false }, dt); p.buf = 0; p.ground = false; if (s.phase !== 'play') return;
    const u = tubuh(v, s.jam); s.tarik = Math.max(0, (s.tarik || 0) - dt * 6); p.x = u.x + (s.dx || 0) * s.tarik; p.y = u.y + (s.dy || 0) * s.tarik; p.air = 0; s.ev = s.ev.filter((e) => e.k !== 'land' && e.k !== 'jump'); if (inp.right !== inp.left) p.dir = inp.right ? 1 : -1; 
    if (lepas && s.ayun > 0.22) { const q = lontar(v, s.jam); p.vx = (inp.left && !inp.right ? -1 : 1) * q.vx; p.dir = Math.sign(p.vx); p.vy = q.vy; p.jumping = false; s.luncur = p.dir > 0; s.bekas = s.sulur; s.tBekas = 0.55; s.sulur = -1; s.ev.push({ k: 'lepas', x: p.x, y: p.y }); }
    return; }
  if (s.luncur) { if (p.ground || inp.left || p.hurt > 0) s.luncur = false; else inp = { ...inp, right: true }; } // sesudah dilontarkan, laju ke depan terjaga walau ▶ tidak ditahan
  if (!p.ground && p.y < Math.max(D.C.water + 0.4, terendah(L, p.x) - S7.dalam)) { p.y = -99; if (s.K.nyawa && s.tLuka > 0) s.nyawa++; }
  D.step(s, inp, dt);
  if (s.ev.some((e) => e.k === 'hurt')) { s.tLuka = 1.8; s.kena[L.boars.some((m) => !m.gone && Math.abs(m.x - p.x) < 1.1 && Math.abs(m.y - p.y) < 1.6) ? 'celeng' : 'ketapel']++; }
  if (s.falls > f0) { s.jatuhDi.push(L.sulur.some((v) => Math.abs(v.ax - xj) < R0 + 1.6) ? 'sulur' : 'jurang'); s.tempat[s.tempat.length - 1] = Math.round(xj); }
  if (s.phase === 'play') {
    if (!p.ground && p.hurt <= 0 && p.kilat <= 0) for (const v of L.sulur) if (Math.abs(v.ax - p.x) < 5 && !(v.i === s.bekas && s.tBekas > 0) && jarakSulur(v, s.jam, p.x, p.y + S7.tangan) < S7.raih) { const u = tubuh(v, s.jam); s.sulur = v.i; s.ayun = 0; s.tarik = 1; s.dx = p.x - u.x; s.dy = p.y - u.y; p.vx = p.vy = 0; p.jumping = false; if (inp.tj !== undefined) p.tj = inp.tj; extra.push({ k: 'tangkapSulur', x: p.x, y: p.y + 1.2 }); break; }
    if (s.sulur < 0 && p.ground && p.raft < 0) for (const q of L.lentur) if (Math.abs(q.x - p.x) < 0.42 && Math.abs(q.y - p.y) < 0.1 && q.t > 0.7) { q.t = 0; p.vy = S7.lentur; p.ground = false; p.jumping = false; p.kilat = 0; p.coy = 0; p.vx = Math.max(p.vx, 3.4); s.luncur = true; extra.push({ k: 'lentur', x: q.x, y: q.y }); }
    if (b) { urusBambu(s, b, dt, extra); s.tu.x = Math.min(s.tu.x, b.x + b.lebar + 3); Object.assign(s.tu, D.tuyulPath(L, s.tu.x)); }
    for (const q of s.potong) { q.t += dt; if (!q.kena && q.t > q.tanda && q.t < q.tanda + S7.jatuh + 0.1 && Math.abs(q.x - p.x) < 0.62) { const yb = q.y + 9 * Math.max(0, 1 - (q.t - q.tanda) / S7.jatuh); if (yb < p.y + 1.3 && p.y < q.y + 1.8) { q.kena = 1; terluka(s, extra, 'bambu', p.x < q.x ? -1 : 1); } } if (!q.bunyi && q.t > q.tanda + S7.jatuh) { q.bunyi = 1; extra.push({ k: 'gedebuk', x: q.x, y: q.y }); } } s.potong = s.potong.filter((q) => q.t < q.tanda + S7.jatuh + 0.7);
  }
  for (const q of L.bos) if (q.usir && q.usir < 9) { q.usir += dt; if (!q.jb && q.usir > 0.75) { q.jb = 1; L.plats.splice(L.plats.findIndex((m) => m.x > q.tepi - 0.01), 0, { x: q.tepi, y: q.y, w: q.lebar, parts: [], jembatan: true, i: -1 }); L.plats.forEach((m, i) => { m.i = i; }); extra.push({ k: 'jembatan', x: q.tepi + q.lebar / 2, y: q.y }); } }
  s.ev.push(...extra);
}
function terluka(s, extra, apa, arah) { const { p } = s; if (p.inv > 0 || p.kebal > 0) return; p.vx = arah * 5; p.vy = 5; p.ground = false; p.raft = -1; p.hurt = 0.45; p.inv = 1.5; const n = Math.min(4, s.rice); s.rice -= n; s.runtun = 0; s.kena[apa]++; s.tLuka = 1.8; extra.push({ k: 'hurt', n }); s.nyawa--; extra.push({ k: 'nyawa', n: s.nyawa }); if (s.nyawa <= 0) { s.phase = 'lost'; s.it = 0; s.habisNyawa = true; extra.push({ k: 'lost' }); } }
// bambu raksasa: tegak = keras. Angin (tanda 0,55 detik) → condong ke jurang → tabrak. Tiap tabrakan menjatuhkan potongan bambu di bayangan yang terlihat lebih dulu
function urusBambu(s, b, dt, extra) {
  const { p, L } = s, d = b.x - p.x, dekat = d < 12 && d > -1 && Math.abs(p.y - b.y) < 6; b.t += dt; b.ge = Math.max(0, b.ge - dt); const ganti = (f, k) => { b.f = f; b.t = 0; if (k) extra.push({ k, x: b.x, y: b.y }); };
  if (b.f === 'tegak') { if (!dekat) b.t = Math.min(b.t, 0.7); else if (b.t > S7.tegak) ganti('siap', 'angin'); } else if (b.f === 'siap') { if (b.t > S7.siap) ganti('condong', 'condong'); } else if (b.f === 'condong') { if (b.t > L.condong[b.n]) ganti('balik', 'balikBambu'); } else if (b.t > S7.balik) ganti('tegak');
  const rusak = (b.hp0 - b.hp) * 0.045, tuju = rusak + (b.f === 'tegak' ? -0.05 + 0.02 * Math.sin(s.jam * 2.2) : b.f === 'siap' ? -0.09 : b.f === 'condong' ? 0.17 + 0.012 * Math.sin(s.jam * 9) : 0); b.a += (tuju - b.a) * Math.min(1, dt * (b.f === 'condong' ? 11 : 7));
  if (dekat && s.jamu < s.bt) s.jamu = Math.min(s.bt, s.jamu + S7.isi * dt);
  if (d < 0.95 && p.y > b.y - 3) { if (p.kilat > 0) { p.kilat = 0; if (b.f === 'condong') { b.hp--; b.ge = 0.5; s.kunci = 0.5; p.vx = -4.5; p.vy = 3; p.ground = false; p.inv = Math.max(p.inv, 0.35); if (b.hp > 0) { ganti('balik'); extra.push({ k: 'retakB', n: b.hp, x: b.x, y: b.y }); jatuhkan(s, b); } else { b.usir = 0.001; s.usir++; s.rice += 4; s.jamu = Math.min(s.bt * D.C.maks, s.jamu + s.bt * 0.5); extra.push({ k: 'roboh', n: s.usir, x: b.x, y: b.y }); } } else { s.dini++; s.jamu = Math.min(s.bt * D.C.maks, s.jamu + s.bt); p.vx = -8; p.vy = 5.5; p.ground = false; p.raft = -1; p.hurt = Math.max(p.hurt, 0.35); p.inv = Math.max(p.inv, 0.8); extra.push({ k: 'dini', x: b.x, y: b.y }); } } else p.vx = Math.min(0, p.vx); if (!b.usir) p.x = Math.min(p.x, b.x - 0.95); }
}
function jatuhkan(s, b) { const { p, L } = s, n = L.sulit ? 4 : 2, tanda = L.sulit ? S7.tandaSulit : S7.tanda, X = [p.x - 0.9, p.x - 3.4, p.x - 5.6, p.x + 0.4]; for (let i = 0; i < n; i++) s.potong.push({ x: Math.min(b.x - 0.6, X[i]), y: b.y, t: -i * 0.34, tanda, kena: 0, bunyi: 0 }); }
export const stars = (s) => (!s.L.bambu ? D.stars(s) : s.phase !== 'won' ? 0 : 1 + (s.rice >= D.total(s.L) * 0.6 ? 1 : 0) + (s.falls === 0 && s.kena.bambu + s.kena.celeng + s.kena.ketapel <= 1 ? 1 : 0));
// ---------- bot penguji ----------
export function bot(s, ceroboh = 0, rnd = Math.random) {
  const { L, p } = s, o = { right: true, left: false, jump: false, dash: false }, C = (s.b ??= { hold: 0, e: 0.4, tunda: 0 }); if (p.hurt > 0) return { right: false, left: false, jump: false, dash: false }; const J = () => { o.jump = !p.hj; C.hold = 1; C.e = 0.3 + ceroboh * rnd() * 0.9; };
  if (s.sulur >= 0) { const v = L.sulur[s.sulur], q = lontar(v, s.jam), aman = ramal(L, p.x, p.y, q.vx, q.vy, s.jam, v.i); if (aman && s.ayun > 0.12) { if (C.tunda === 0) C.tunda = ceroboh ? rnd() * 0.42 : 0.03; } if (C.tunda > 0) { C.tunda -= 1 / 90; if (C.tunda <= 0) { C.tunda = 0; o.jump = !p.hj; } } return o; }
  const b = bosKini(L); if (!p.ground) { o.jump = C.hold > 0 && p.vy > 0; if (b && b.x - p.x < 3 && b.f !== 'condong') { o.right = false; o.left = b.x - p.x < 2.2; } return o; } C.tunda = 0;
  const pl = diAtas(L, p.x); if (!pl) { o.right = false; o.left = true; return o; } const P = s.potong.filter((q) => q.t > -0.25 && q.t < q.tanda + S7.jatuh + 0.15);
  const bahaya = s.batu.some((q) => q.x > p.x && q.x - p.x < (ceroboh ? 1.9 : 2.5) && q.y > p.y - 0.1 && q.y < p.y + 1.6) || L.boars.some((q) => !q.gone && Math.abs(q.y - p.y) < 0.8 && (q.x - p.x) * q.dir < 0 && (q.x > p.x || p.vx < 4) && Math.abs(q.x - p.x) < 2.3 - ceroboh * rnd() * 0.9);
  if (b && p.x > b.x - 9 && Math.abs(b.y - p.y) < 1.2) { const d = b.x - p.x; if (P.length && (!ceroboh || rnd() < 0.6)) { const aman = (x) => P.every((q) => Math.abs(q.x - x) > 1); if (aman(p.x)) { o.right = false; return o; } for (let k = 0.3; k < 5; k += 0.3) { if (p.x + k < b.x - 1.2 && aman(p.x + k)) return o; if (aman(p.x - k)) { o.right = false; o.left = true; return o; } } } if (bahaya) { J(); o.right = false; return o; } if (b.f === 'condong' && b.t > 0.15 + ceroboh * 0.5) { if (d < 4.4 && s.jamu >= s.bt) o.dash = !p.hd; else if (d < 3 && s.jamu < s.bt) o.right = false; return o; } o.right = d > 4; o.left = d < 2.8; if (ceroboh && b.f === 'siap' && rnd() < 0.012) o.dash = !p.hd; return o; }
  if (bahaya) { J(); return o; } const tepi = pl.x + pl.w - p.x, lanjut = L.plats[pl.i + 1]; if (pl.jembatan) return o;
  const v = L.sulur.find((q) => q.ax > p.x && q.ax - pl.x - pl.w < 5.5 && q.ax > pl.x + pl.w); if (v && tepi < 2.4) { if (tepi > 1.3) return o; const r = ramal(L, p.x, p.y, p.vx, D.C.jump, s.jam); if (r?.sulur !== undefined && (!ceroboh || rnd() < 0.25)) J(); else { o.right = tepi > 0.9 && p.vx < 2; o.left = p.vx > 2 || tepi < 0.35; } return o; }
  if (L.ketapel.some((q) => !q.gone && q.x > p.x - 0.3 && q.x - p.x < 2.4 && Math.abs(q.y - p.y) < 0.8) || L.boars.some((q) => !q.gone && q.x > p.x && q.x - p.x < 1.6 && Math.abs(q.y - p.y) < 0.8)) J();
  else if (lanjut && lanjut.x - pl.x - pl.w > 0.5 && lanjut.x - pl.x - pl.w < 4 && tepi < C.e) { if (!ceroboh && L.ketapel.some((q) => !q.gone && q.f === 1 && q.x > p.x && q.x - p.x < 10.5)) o.right = false; else J(); } return o;
}
export function simulate(ceroboh = 0, rnd = Math.random, max = 200, sulit = false, tunda = 0) { const s = newGame(buildLevel(7, sulit)); let n = 0; while (n++ < max * 90 && (s.phase === 'intro' || s.phase === 'play')) step(s, s.phase === 'play' && s.t > tunda ? bot(s, ceroboh, rnd) : {}, 1 / 90); return s; }
