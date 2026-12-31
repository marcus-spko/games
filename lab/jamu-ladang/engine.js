// Level 11 "Naga Lapar": membungkus mesin Jamu Run yang tayang, tanpa mengubahnya.
// Yang baru: Tuyul Bara (batu api yang membakar tanah dan tidak bisa dipukul balik), Cory menyembur api, dan daging sapi yang dilempar tepat saat mulutnya terbuka.
import * as D from '../kejar-tuyul/engine.js?v=12';
export * from '../kejar-tuyul/engine.js?v=12';
export const S11 = { bidik: 1.0, bidikSulit: 0.85, terbang: 0.95, sela: 1.5, selaSulit: 1.0, api: 3, apiL: 0.85, apiT: 0.42, bola: 4.9, bolaSulit: 5.8, ancang: 0.95, sembur: 0.55, jeda: 0.9, nganga: [4.2, 3.8, 3.4], ngangaSulit: [3, 2.7, 2.3], telan: 1.0, makan: [1, 2, 3], lempar: 0.42, ucilJeda: 0.55, ucilT: 0.6, tanda: 0.95, jatuh: 0.26, serang: 1.5, serangSulit: 1.15, mulut: 2.25, badan: 3.1, dalam: 3.4, batas: 260, batasSulit: 210, nyawa: 5, nyawaSulit: 3 };
const PC = D.PIECES, sg = Math.sign;
export function buildLevel(no = 11, sulit = false) {
  if (no !== 11) return D.buildLevel(no, sulit); const SU = !!sulit;
  const L = { plats: [], fences: [], rice: [], torches: [], boars: [], rafts: [], pots: [], deco: [], signs: [], bilah: [], jem: [], tiang: [], atap: [], ketapel: [], pasar: true, gunung: true, ladang: true, no: 11, sulit: SU, batas: SU ? S11.batasSulit : S11.batas, start: 3.5, cory: [], bara: [], serang: [], nyala: [] }; let x = -8, y = 0;
  const P = (pieces, dy, fn) => { y = Math.round((y + dy) * 100) / 100; const q = { x, y, parts: [], i: L.plats.length }; let u = x; for (const i of pieces) { q.parts.push([i, u]); u += PC[i] - 0.15; } q.w = u + 0.15 - x; L.plats.push(q); const x0 = x, yy = y; x += q.w;
    fn?.({ q, x0, w: q.w, rice: (d, h = 0.5, n = 1, gap = 0.9) => { for (let i = 0; i < n; i++) L.rice.push({ x: x0 + d + i * gap, y: yy + h }); }, torch: (d) => L.torches.push({ x: x0 + d, y: yy, on: false }), pot: (d) => L.pots.push({ x: x0 + d, y: yy, hit: 0 }), sign: (d, t) => L.signs.push({ x: x0 + d, y: yy, t }), pagar: (d) => { L.fences.push({ x: x0 + d, y: yy, w: 0.46, h: 0.74 }); L.rice.push({ x: x0 + d, y: yy + 1.8 }); },
      bara: (d) => L.bara.push({ x: x0 + d, x0: x0 + d, y: yy, y0: yy }), nyala: (d, s = 1) => L.nyala.push({ x: x0 + d, y: yy, s }),
      cory: (d) => L.cory.push({ x0: x0 + d, y: yy, n: L.cory.length, p0: x0, p1: x0 + q.w }) }); return q; };
  const G = (w) => { for (let i = 0; i < 3; i++) L.rice.push({ x: x + w * (0.2 + 0.3 * i), y: y + 1.5 + (i === 1 ? 0.45 : 0) }); x += w; };
  // ladang 1: mengenal batu api
  P([3, 2], 0, (q) => { q.rice(9.6, 0.5, 5); q.torch(8); q.nyala(5.5, 0.8); }); G(2.4);
  P([3, 1], 0.4, (q) => { q.sign(1, 'bara'); q.rice(3, 0.5, 4); q.bara(10.5); q.nyala(13.6); }); G(2.5);
  P([3], 0.6, (q) => { q.torch(1.4); if (SU) q.bara(7.4); else q.pagar(5); q.rice(7, 0.5, 4); }); G(2.6);
  P([3, 1], -0.4, (q) => { q.pot(3.4); q.bara(9.4); q.rice(11, 0.5, 3); q.nyala(1.6, 0.7); }); G(2.5);
  P([3, 3], 0.3, (q) => { q.torch(1.6); q.sign(4.4, 'cory'); q.rice(3.4, 0.5, 4); q.cory(q.w - 4.6); q.nyala(q.w - 1.4, 1.2); });
  // dikejar dari atas
  const a = x; G(2.4); P([3, 1], -0.5, (q) => { q.torch(1.4); q.rice(4, 0.5, 5); q.nyala(12, 0.8); }); G(2.4); P([3], 0.4, (q) => { q.pagar(6); q.rice(8, 0.5, 3); }); G(2.5); P([3, 1], 0.4, (q) => { q.rice(3, 0.5, 4); }); L.serang.push({ a: a + 3, b: x - 2 }); G(2.6);
  P([3, 1], 0.5, (q) => { q.torch(1.4); q.pot(3); q.bara(9.6); q.rice(11, 0.5, 3); }); G(2.6); P([3], -0.5, (q) => { q.bara(8.6); q.rice(2.4, 0.5, 4); q.nyala(10.6); }); G(2.5);
  P([3, 3], 0.3, (q) => { q.torch(1.6); q.rice(3.4, 0.5, 4); q.cory(q.w - 4.6); q.nyala(q.w - 1.4, 1.2); });
  // lereng terakhir
  const b = x; G(2.5); P([3], 0.6, (q) => { q.torch(1.4); q.rice(3, 0.5, 5); }); G(2.5); P([3, 1], 0.6, (q) => { q.pagar(5); q.rice(7.4, 0.5, 4); q.nyala(13, 0.8); }); G(2.6); P([3], 0.6, (q) => { q.rice(3, 0.5, 4); q.pot(9.6); }); L.serang.push({ a: b + 3, b: x - 2 }); G(2.6);
  P(SU ? [3, 2] : [3], 0.6, (q) => { q.torch(1.4); q.bara(SU ? 6.4 : 8); q.rice(3, 0.5, 4); if (SU) q.bara(13.2); }); G(2.6);
  P([3, 3, 1], 0.4, (q) => { q.torch(1.6); q.rice(3.4, 0.5, 4); q.cory(q.w - 6); q.nyala(q.w - 1.2, 1.3); L.end = q.x0 + q.w - 2.4; }); L.len = x; return L;
}
export const coryKini = (L) => L.cory.find((b) => !b.usir);
export const diAtas = (L, x) => L.plats.find((q) => x > q.x && x <= q.x + q.w);
const terendah = (L, x) => { let y = 1e9; for (const q of L.plats) if (q.x < x + 6.5 && q.x + q.w > x - 6.5) y = Math.min(y, q.y); return y; };
export const aktif = (s, b = coryKini(s.L)) => !!b && s.p.x > b.p0 + 1 && s.p.x < b.p1 + 1;
export function newGame(L = buildLevel(), mod = {}) { const s = D.newGame(L, mod); if (L.ladang) { s.nyawa = s.nyawaAwal = L.sulit ? S11.nyawaSulit : S11.nyawa; s.K = { ...s.K, nyawa: s.nyawa }; Object.assign(s, { usir: 0, dini: 0, suap: 0, jatuhDi: [], kena: { bara: 0, tanah: 0, sembur: 0, pagar: 0, langit: 0 }, tLuka: 0, jam: 0, lontar: [], tanah: [], bolaApi: [], runtuh: [], daging: 0, dg: null, dgU: null, tU: 0, tS: 0, nS: 0, dikejar: 0 }); for (const b of L.cory) Object.assign(b, { x: b.x0, f: 'terbang', t: 0, ke: 0, makan: 0, perlu: S11.makan[b.n], usir: 0, sapa: 0 }); for (const q of L.bara) Object.assign(q, { x: q.x0, y: q.y0, vy: 0, dir: -1, gone: 0, f: 0, t: 0 }); } return s; }
export function step(s, inp, dt) {
  const { L, p } = s; if (!L.ladang) { D.step(s, inp, dt); return; } s.jam += dt; if (s.phase !== 'play') { D.step(s, inp, dt); const b = L.cory[2]; if (b.usir) b.usir += dt; return; }
  const extra = [], b = coryKini(L), f0 = s.falls, xj = p.x, ak = aktif(s, b); s.tLuka = Math.max(0, s.tLuka - dt);
  // di depan Cory tombol Jamu berubah menjadi tombol Daging
  if (ak && b.f !== 'terbang') { const mau = inp.td !== undefined ? p.td !== undefined && inp.td !== p.td : inp.dash && !p.hd; if (inp.td !== undefined) p.td = inp.td; p.dbuf = 0; p.hd = inp.dash; inp = { ...inp, dash: false }; if (mau) suapi(s, b, extra); }
  if (!p.ground && p.y < Math.max(D.C.water + 0.4, terendah(L, p.x) - S11.dalam)) { p.y = -99; if (s.K.nyawa && s.tLuka > 0) s.nyawa++; }
  D.step(s, inp, dt); if (s.ev.some((e) => e.k === 'hurt')) { s.tLuka = 1.8; s.kena.pagar++; }
  if (s.falls > f0) { s.jatuhDi.push(s.dikejar ? 'dikejar' : 'jurang'); s.tempat[s.tempat.length - 1] = Math.round(xj); s.runtuh.length = 0; s.tS = 0; }
  if (s.phase === 'play') { tuyulBara(s, dt, extra); terbang(s, dt, extra); tanahApi(s, dt, extra); reruntuh(s, dt, extra); serangan(s, dt, extra); if (b) urusCory(s, b, dt, extra, ak);
    if (b) { const bat = b.p0 + 2.0; if (s.tu.x > bat || ak) { const mau = ak ? Math.max(b.p0 + 0.7, p.x - 2.3) : bat; s.tu.x = ak ? s.tu.x + Math.max(-7 * dt, Math.min(7 * dt, mau - s.tu.x)) : Math.min(s.tu.x, bat); s.tu.vx = 0; s.tu.taunt = true; s.tu.air = false; Object.assign(s.tu, D.tuyulPath(L, s.tu.x)); } if (ak && b.f !== 'terbang') kirimDaging(s, dt, extra); } if (s.dgU && (s.dgU.t += dt) >= S11.ucilT) { s.dgU = null; s.daging = 1; extra.push({ k: 'dapatDaging' }); } }
  for (const q of L.cory) if (q.usir && q.usir < 12) q.usir += dt; if (s.phase === 'play' && s.usir >= 3) { s.phase = 'won'; s.it = 0; p.vx = 0; extra.push({ k: 'won' }); }
  s.ev.push(...extra);
}
export const mulut = (b) => ({ x: b.x - S11.mulut, y: b.y + 1.35 });
function suapi(s, b, extra) { const { p } = s; if (s.dg) return; if (!s.daging) { extra.push({ k: 'belumDaging' }); return; } const m = mulut(b), pas = b.f === 'nganga'; s.daging = 0; s.dg = { x0: p.x + 0.3, y0: p.y + 0.9, x1: m.x + 0.35, y1: m.y, t: 0, pas }; if (pas) b.tahan = 1; else s.dini++; extra.push({ k: 'lemparDaging', pas }); }
function kirimDaging(s, dt, extra) { if (s.daging || s.dgU || s.dg) { s.tU = 0; return; } if ((s.tU += dt) > S11.ucilJeda) { s.tU = 0; s.dgU = { x: s.tu.x, y: s.tu.y + 0.9, t: 0 }; extra.push({ k: 'ucilLempar', x: s.tu.x, y: s.tu.y }); } } // Ucil membawa keranjang daging: tidak bisa buntu
const bakar = (s, x, y, lama = S11.api) => { const q = diAtas(s.L, x); if (!q || Math.abs(q.y - y) > 0.6) return false; s.tanah.push({ x: Math.max(q.x + 0.5, Math.min(q.x + q.w - 0.5, x)), y: q.y, t: 0, lama }); return true; };
function tuyulBara(s, dt, extra) { const { L, p } = s, B = L.sulit ? S11.bidikSulit : S11.bidik; for (const q of L.bara) {
  if (q.gone) { if (q.y > -20) { q.gone += dt; q.x += q.dir * 9 * dt; q.vy -= 24 * dt; q.y += q.vy * dt; } continue; } const d = q.x - p.x; if (!(d > (q.f ? 0.6 : 2.8) && d < 11.5 && Math.abs(q.y - p.y) < 4.5)) { q.f = 0; q.t = Math.min(q.t, 0.35); } else { q.t += dt; if (!q.f && q.t > 0.5) { q.f = 1; q.t = 0; q.kunci = null; extra.push({ k: 'bidik', x: q.x, y: q.y }); }
    if (q.f) { if (!q.kunci && q.t > B - 0.42) { const m = diAtas(L, p.x + p.vx * 0.35) || diAtas(L, p.x); q.kunci = m ? { x: Math.max(m.x + 1.2, Math.min(m.x + m.w - 1.2, p.x + p.vx * 0.35)), y: m.y } : null; if (!q.kunci) q.t = Math.min(q.t, B - 0.42); } if (q.t >= B && q.kunci) { s.lontar.push({ x0: q.x - 0.4, y0: q.y + 1, x1: q.kunci.x, y1: q.kunci.y, t: 0, T: S11.terbang }); q.f = 0; q.t = -(L.sulit ? S11.selaSulit : S11.sela); extra.push({ k: 'tembak', x: q.x, y: q.y }); } } }
  if (Math.abs(q.x - p.x) < 0.62 && p.y < q.y + 1.05 && p.y > q.y - 1.2) { if (p.kilat > 0) { q.gone = 0.01; q.vy = 7; q.dir = p.dir; extra.push({ k: 'sikat', x: q.x, y: q.y }); } else if (p.vy < -1 && p.y > q.y + 0.45) { p.vy = 11.5; p.jumping = false; p.ground = false; q.gone = 0.01; q.dir = 1; q.vy = 4; extra.push({ k: 'stomp', x: q.x, y: q.y }); } else if (p.kebal <= 0) terluka(s, extra, 'bara', sg(p.x - q.x) || -1); } } }
export const lintasan = (q, u) => ({ x: q.x0 + (q.x1 - q.x0) * u, y: q.y0 + (q.y1 + 0.3 - q.y0) * u + 3.3 * 4 * u * (1 - u) });
function terbang(s, dt, extra) { const { p } = s; for (const q of s.lontar) { q.t += dt; const u = q.t / q.T; if (u >= 1) { q.habis = 1; if (bakar(s, q.x1, q.y1)) extra.push({ k: 'bakar', x: q.x1, y: q.y1 }); continue; } const m = lintasan(q, u); if (u > 0.55 && Math.abs(m.x - p.x) < 0.42 && m.y > p.y - 0.1 && m.y < p.y + 1.35) { if (p.kebal > 0) { if (!q.lewat) { q.lewat = 1; extra.push({ k: 'tembusApi', x: m.x, y: m.y }); } } else if (terluka(s, extra, 'bara', sg(q.x1 - q.x0) || -1)) q.habis = 1; } } s.lontar = s.lontar.filter((q) => !q.habis);
  const g = s.dg; if (g && (g.t += dt) >= S11.lempar) { s.dg = null; const b = coryKini(s.L); if (b) { b.tahan = 0; if (g.pas) { b.makan++; s.suap++; b.f = 'telan'; b.t = 0; s.bolaApi.length = 0; s.runtuh.length = 0; extra.push({ k: 'makan', n: b.makan, dari: b.perlu, x: g.x1, y: g.y1 }); } else extra.push({ k: 'gosong', x: g.x1, y: g.y1 }); } } }
function tanahApi(s, dt, extra) { const { p } = s; for (const q of s.tanah) { q.t += dt; if (q.t > 0.18 && q.t < q.lama - 0.25 && Math.abs(q.x - p.x) < S11.apiL && p.y < q.y + S11.apiT && p.y > q.y - 0.5 && p.kebal <= 0) terluka(s, extra, 'tanah', p.vx > 1 ? 1 : sg(p.x - q.x) || -1); } s.tanah = s.tanah.filter((q) => q.t < q.lama);
  for (const o of s.bolaApi) { o.t += dt; if (o.t < 0) continue; o.x += o.vx * dt; const m = diAtas(s.L, o.x); if (!m || Math.abs(m.y - o.y) > 0.3) { o.habis = 1; continue; } if (Math.abs(o.x - p.x) < 0.6 && p.y < o.y + 0.78 && p.kebal <= 0) terluka(s, extra, 'sembur', sg(o.vx)); } s.bolaApi = s.bolaApi.filter((o) => !o.habis); }
function reruntuh(s, dt, extra) { const { p } = s; for (const q of s.runtuh) { q.t += dt; const u = (q.t - S11.tanda) / S11.jatuh; if (!q.kena && u > 0 && u < 1.1 && Math.abs(q.x - p.x) < 0.72 && q.y + 9 * Math.max(0, 1 - u) < p.y + 1.3 && p.y < q.y + 1.6 && p.kebal <= 0) { q.kena = 1; terluka(s, extra, 'langit', p.x < q.x ? -1 : 1); } if (u >= 1 && !q.habis) { q.habis = 1; bakar(s, q.x, q.y, 1.7); extra.push({ k: 'bakar', x: q.x, y: q.y }); } } s.runtuh = s.runtuh.filter((q) => !q.habis); }
function serangan(s, dt, extra) { const { L, p } = s, z = L.serang.find((q) => p.x > q.a && p.x < q.b); if (!z) { s.dikejar = 0; return; } if (!s.dikejar) { s.dikejar = 1; s.tS = 0.5; extra.push({ k: 'kejarAtas' }); } if ((s.tS -= dt) > 0) return; const t = (s.nS++ % 3), x = p.x + [5.6, 3.6, 7.2][t] * (p.vx > 2 ? 1 : 0.35), m = diAtas(L, x); if (!m || x < m.x + 4.8 || x > m.x + m.w - 3 || L.fences.some((f) => x - f.x < 4.6 && f.x - x < 2.4) || L.torches.some((f) => Math.abs(f.x - x) < 1.4)) { s.tS = 0.12; return; } s.tS = L.sulit ? S11.serangSulit : S11.serang; s.runtuh.push({ x, y: m.y, t: 0, kena: 0 }); extra.push({ k: 'jatuhApi', x, y: m.y }); }
function terluka(s, extra, apa, arah) { const { p } = s; if (p.inv > 0 || s.phase !== 'play') return false; p.vx = arah * 5; p.vy = 5; p.ground = false; p.raft = -1; p.hurt = 0.45; p.inv = 1.8; const n = Math.min(3, s.rice); s.rice -= n; s.runtun = 0; s.kena[apa]++; s.tLuka = 1.8; extra.push({ k: 'hurt', n }); s.nyawa--; extra.push({ k: 'nyawa', n: s.nyawa }); if (s.nyawa <= 0) { s.phase = 'lost'; s.it = 0; s.habisNyawa = true; extra.push({ k: 'lost' }); } return true; }
// Cory: mendarat → menarik napas (tanda) → menyembur bola api yang menggelinding → menganga karena lapar: saat itulah daging dilempar
const POLA = [['s', 'n'], ['s', 'ss', 'n'], ['ss', 'l', 'n']], POLA_S = [['ss', 'n'], ['s', 'l', 'ss', 'n'], ['ss', 'l', 'ss', 'n']];
function urusCory(s, b, dt, extra, ak) {
  const { p, L } = s, SU = L.sulit; b.t += dt; const ganti = (f, k) => { b.f = f; b.t = 0; if (k) extra.push({ k, x: b.x, y: b.y, n: b.n }); };
  if (b.f === 'terbang') { if (ak) ganti('mendarat', 'mendarat'); return; }
  if (b.f === 'mendarat') { if (b.t > 1.5) { ganti('diam', 'sapa'); b.t = b.n ? -0.5 : -1.2; } }
  else if (!ak) { if (b.f !== 'telan') { b.f = 'diam'; b.t = Math.min(b.t, 0.2); } s.bolaApi.length = 0; }
  else if (b.f === 'diam') { if (b.t > S11.jeda / (SU ? 1.3 : 1) && !s.bolaApi.length && !s.runtuh.length) { const pola = (SU ? POLA_S : POLA)[b.n]; b.aksi = pola[b.ke++ % pola.length]; if (b.aksi === 'n') ganti('nganga', 'lapar'); else ganti('ancang', 'ancangC'); } }
  else if (b.f === 'ancang') { if (b.t > S11.ancang) { ganti('sembur', 'sembur'); const v = -(SU ? S11.bolaSulit : S11.bola); if (b.aksi === 'l') for (let i = 0; i < (SU ? 4 : 3); i++) s.runtuh.push({ x: Math.max(b.p0 + 1.4, Math.min(b.x - S11.badan - 0.4, p.x + [0, 4.3, -4.3, 8.6][i])), y: b.y, t: -i * 0.28, kena: 0 }); else for (let i = 0; i < b.aksi.length; i++) s.bolaApi.push({ x: b.x - S11.mulut - 0.3, y: b.y, vx: v, t: -i * 1.0 }); } }
  else if (b.f === 'sembur') { if (b.t > S11.sembur + (b.aksi === 'ss' ? 1.0 : 0)) ganti('diam'); }
  else if (b.f === 'nganga') { if (!b.tahan && b.t > (SU ? S11.ngangaSulit : S11.nganga)[b.n]) ganti('diam', 'tutup'); }
  else if (b.f === 'telan') { if (b.t > S11.telan) { if (b.makan >= b.perlu) { b.usir = 0.001; s.usir++; s.rice += 5; s.daging = 0; s.dgU = null; if (!SU && s.usir < 3 && s.nyawa < s.nyawaAwal) { s.nyawa++; extra.push({ k: 'pulih', n: s.nyawa }); } extra.push({ k: 'kenyang', n: s.usir, x: b.x, y: b.y }); return; } ganti('diam'); } }
  if (p.x > b.x - S11.badan && p.y > b.y - 3) { p.x = b.x - S11.badan; if (p.vx > 0) p.vx = 0; if (b.f === 'sembur' && b.t < 0.4 && p.y < b.y + 1.8) terluka(s, extra, 'sembur', -1); }
}
export const stars = (s) => (!s.L.ladang ? D.stars(s) : s.phase !== 'won' ? 0 : 1 + (s.rice >= D.total(s.L) * 0.6 ? 1 : 0) + (s.nyawa >= s.nyawaAwal - 1 ? 1 : 0));
// ---------- bot penguji: ceroboh 0..1 ----------
export function bot(s, ceroboh = 0, rnd = Math.random) {
  const { L, p } = s, o = { right: true, left: false, jump: false, dash: false }, C = (s.b ??= { e: 0.4, dp: 3, sa: 0 }); if (p.hurt > 0 || p.kilat > 0) return { right: p.kilat > 0, left: false, jump: false, dash: false }; const J = () => { o.jump = !p.hj; C.e = 0.3 + ceroboh * rnd() * 0.8; C.w = 1.9 - ceroboh * rnd() * 0.9; }, b = coryKini(L), ak = aktif(s, b), w = C.w ?? 1.9;
  const rt = s.runtuh.find((q) => q.t > -0.2 && Math.abs(q.x - p.x) < 1.15);
  if (!p.ground) { o.jump = p.vy > 0; const api = s.tanah.find((q) => Math.abs(q.x - p.x) < 1 && q.y > p.y - 3); if (ak && !api) o.right = false; return o; }
  const pl = diAtas(L, p.x); if (!pl) return o;
  if (ak) { o.right = false; if (s.bolaApi.some((q) => q.t >= 0 && q.x > p.x && q.x - p.x < w)) { J(); return o; } const jauh = b.x - p.x; if (s.runtuh.length) { const bh = [...s.runtuh, ...s.tanah], am = (x) => x > b.p0 + 0.8 && x < b.x - S11.badan - 0.2 && !bh.some((q) => Math.abs(q.x - x) < 1.4); if (!am(p.x)) for (let i = 1; i < 30; i++) { const kn = am(p.x + i * 0.2), kr = am(p.x - i * 0.2); if (kn || kr) { o[kn ? 'right' : 'left'] = true; break; } } return o; }
    if (b.f === 'nganga' && s.daging && b.t > 0.25 + ceroboh * 0.8) { o.dash = !p.hd; return o; } if (ceroboh && s.daging && b.f === 'ancang' && rnd() < 0.003) { o.dash = !p.hd; return o; } if (jauh > 9.5 && !s.tanah.some((q) => q.x > p.x && q.x - p.x < 1.8)) o.right = true; else if (jauh < 7 && p.x > b.p0 + 2.5 && !s.tanah.some((q) => q.x < p.x && p.x - q.x < 1.8)) o.left = true; return o; }
  if (rt && rt.x > p.x) { o.right = false; if (p.x - pl.x > 1) o.left = rt.x - p.x < 0.9; return o; } if (!rt && s.runtuh.some((q) => q.x > p.x && q.x - p.x < 2.4)) { o.right = false; return o; }
  if (s.tanah.some((q) => q.x > p.x - 0.3 && q.x - p.x < w && Math.abs(q.y - p.y) < 0.6)) { J(); return o; } const lt = s.lontar.some((q) => { const u = Math.min(1, (q.t + 0.12) / q.T), m = lintasan(q, u); return Math.abs(m.x - p.x) < 1.3 && Math.abs(m.y - p.y - 0.6) < 1.3; }); if (lt && !(ceroboh && rnd() < 0.5)) { J(); return o; }
  if (L.fences.some((f) => !f.hit && f.x > p.x && f.x - p.x < 1.5 - ceroboh * rnd() * 0.5) || L.bara.some((q) => !q.gone && q.x > p.x - 0.3 && q.x - p.x < 2.4 && Math.abs(q.y - p.y) < 0.8) || L.boars.some((q) => !q.gone && q.x > p.x && q.x - p.x < 1.8 && Math.abs(q.y - p.y) < 0.8)) { J(); return o; }
  if (pl.x + pl.w - p.x < C.e) J(); return o;
}
export function simulate(ceroboh = 0, rnd = Math.random, max = 240, sulit = false) { const s = newGame(buildLevel(11, sulit)); let n = 0; while (n++ < max * 90 && (s.phase === 'intro' || s.phase === 'play')) step(s, s.phase === 'play' ? bot(s, ceroboh, rnd) : {}, 1 / 90); return s; }
