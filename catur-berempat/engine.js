// Catur Berempat — mesin aturan murni (tanpa tampilan).
// Papan silang 14×14 (160 petak) untuk 3–4 pemain (Bebas / Tim 2v2) dan catur klasik 8×8 untuk 2 pemain.
// Warna silang: 0 Merah (bawah), 1 Biru (kiri), 2 Kuning (atas), 3 Hijau (kanan); giliran searah jarum jam.
// Warna klasik: 0 Putih, 1 Hitam.
// Penyederhanaan yang disetujui: tanpa en passant di papan silang, raja ikut mati saat tersingkir, tanpa aturan pengulangan 3 kali.

export const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6, D = 7; // D = menteri hasil promosi Mode Bebas (gerak menteri, nilai 1)
export const VALUE = [0, 1, 3, 5, 5, 9, 20, 1];
const TCH = '.PNBRQKD';
const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const ALL8 = [...ORTH, ...DIAG];
const BACK = [R, N, B, Q, K, B, N, R];

// ---------- bentuk papan ----------
const rot = (r, c) => [c, 13 - r];
export function rotN(r, c, n) { for (let i = 0; i < ((n % 4) + 4) % 4; i++) [r, c] = rot(r, c); return [r, c]; }
const unrot = (r, c, n) => { for (let i = 0; i < n; i++) [r, c] = [13 - c, r]; return [r, c]; };
export const GEOM = {
  classic: { kind: 'classic', W: 8, H: 8, n: 2, valid: (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8, fwd: [[-1, 0], [1, 0]],
    rank: (p, r) => (p === 0 ? 8 - r : r + 1), home: [{ king: 60, rk: 63, rq: 56 }, { king: 4, rk: 7, rq: 0 }] },
  cross: { kind: 'cross', W: 14, H: 14, n: 4, valid: (r, c) => r >= 0 && r < 14 && c >= 0 && c < 14 && !((r < 3 || r > 10) && (c < 3 || c > 10)),
    fwd: [[-1, 0], [0, 1], [1, 0], [0, -1]], rank: (p, r, c) => 14 - unrot(r, c, p)[0],
    home: [0, 1, 2, 3].map(p => { const k = rotN(13, 7, p), a = rotN(13, 10, p), b = rotN(13, 3, p); return { king: k[0] * 14 + k[1], rk: a[0] * 14 + a[1], rq: b[0] * 14 + b[1] }; }) },
};

// ---------- posisi (larik cepat) ----------
function emptyPos(g) {
  const own = new Int8Array(g.W * g.H), typ = new Int8Array(g.W * g.H);
  for (let i = 0; i < own.length; i++) own[i] = g.valid((i / g.W) | 0, i % g.W) ? -1 : -2;
  return { g, own, typ, castle: Array(g.n).fill(''), ep: -1, kings: Array(g.n).fill(-1) };
}
function put(pos, r, c, o, t) { const i = r * pos.g.W + c; pos.own[i] = o; pos.typ[i] = t; if (t === K && o < 4) pos.kings[o] = i; }
function setupPos(kind, present) {
  const g = GEOM[kind]; const pos = emptyPos(g);
  if (kind === 'classic') {
    for (let c = 0; c < 8; c++) { put(pos, 7, c, 0, BACK[c]); put(pos, 6, c, 0, P); put(pos, 0, c, 1, BACK[c]); put(pos, 1, c, 1, P); }
    pos.castle = ['kq', 'kq'];
  } else {
    for (const p of present) {
      for (let c = 3; c <= 10; c++) { let [r1, c1] = rotN(13, c, p); put(pos, r1, c1, p, BACK[c - 3]); [r1, c1] = rotN(12, c, p); put(pos, r1, c1, p, P); }
      pos.castle[p] = 'kq';
    }
  }
  return pos;
}
export function encode(pos) {
  let s = ''; const { own, typ } = pos;
  for (let i = 0; i < own.length; i++) { const o = own[i]; s += o === -2 ? '##' : o === -1 ? '..' : (o < 4 ? String(o) : 'abcd'[o - 4]) + TCH[typ[i]]; }
  return s;
}
export function decode(str, kind) {
  const g = GEOM[kind]; const pos = emptyPos(g);
  for (let i = 0; i < pos.own.length; i++) {
    const a = str[2 * i], b = str[2 * i + 1];
    if (a === '#' || a === '.' || a === undefined) continue;
    const o = a >= '0' && a <= '3' ? +a : 4 + 'abcd'.indexOf(a); pos.own[i] = o; pos.typ[i] = TCH.indexOf(b);
    if (pos.typ[i] === K && o < 4) pos.kings[o] = i;
  }
  return pos;
}

// ---------- aturan dasar ----------
export function ctxOf(s) {
  return { teams: s.mode === 'teams', epOn: s.kind === 'classic', promoRank: s.kind === 'classic' ? 8 : s.mode === 'teams' ? 11 : 8, promoTypes: s.mode === 'ffa' ? [D] : [Q, R, B, N] };
}
export const isEnemy = (p, o, ctx) => o >= 0 && o < 4 && o !== p && (!ctx.teams || (o & 1) !== (p & 1));
const capturable = (p, o, ctx) => o >= 4 || isEnemy(p, o, ctx);

export function attacked(pos, sq, pred) {
  const { g, own, typ } = pos; const W = g.W; const r = (sq / W) | 0, c = sq % W;
  const live = (o) => o >= 0 && o < 4 && pred(o);
  for (const [dr, dc] of KN) { const rr = r + dr, cc = c + dc; if (!g.valid(rr, cc)) continue; const i = rr * W + cc; if (typ[i] === N && live(own[i])) return true; }
  for (const [dr, dc] of ALL8) { const rr = r + dr, cc = c + dc; if (!g.valid(rr, cc)) continue; const i = rr * W + cc; if (typ[i] === K && live(own[i])) return true; }
  for (const [dr, dc] of ORTH) { let rr = r + dr, cc = c + dc; while (g.valid(rr, cc)) { const i = rr * W + cc; if (own[i] !== -1) { const t = typ[i]; if ((t === R || t === Q || t === D) && live(own[i])) return true; break; } rr += dr; cc += dc; } }
  for (const [dr, dc] of DIAG) { let rr = r + dr, cc = c + dc; while (g.valid(rr, cc)) { const i = rr * W + cc; if (own[i] !== -1) { const t = typ[i]; if ((t === B || t === Q || t === D) && live(own[i])) return true; break; } rr += dr; cc += dc; } }
  for (let q = 0; q < g.n; q++) {
    if (!pred(q)) continue; const [f0, f1] = g.fwd[q];
    for (const [s0, s1] of [[f1, f0], [-f1, -f0]]) { const rr = r - f0 - s0, cc = c - f1 - s1; if (!g.valid(rr, cc)) continue; const i = rr * W + cc; if (typ[i] === P && own[i] === q) return true; }
  }
  return false;
}
// nilai penyerang termurah (untuk bot); Infinity bila tidak ada
export function minAttacker(pos, sq, pred) {
  const { g, own, typ } = pos; const W = g.W; const r = (sq / W) | 0, c = sq % W; let best = Infinity;
  const live = (o) => o >= 0 && o < 4 && pred(o); const v = (t) => (t === D ? 9 : VALUE[t]);
  for (let q = 0; q < g.n; q++) { if (!pred(q)) continue; const [f0, f1] = g.fwd[q]; for (const [s0, s1] of [[f1, f0], [-f1, -f0]]) { const rr = r - f0 - s0, cc = c - f1 - s1; if (g.valid(rr, cc) && typ[rr * W + cc] === P && own[rr * W + cc] === q) return 1; } }
  for (const [dr, dc] of KN) { const rr = r + dr, cc = c + dc; if (g.valid(rr, cc) && typ[rr * W + cc] === N && live(own[rr * W + cc])) best = Math.min(best, 3); }
  for (const [dirs, ok] of [[ORTH, (t) => t === R || t === Q || t === D], [DIAG, (t) => t === B || t === Q || t === D]]) {
    for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc; while (g.valid(rr, cc)) { const i = rr * W + cc; if (own[i] !== -1) { if (ok(typ[i]) && live(own[i])) best = Math.min(best, v(typ[i])); break; } rr += dr; cc += dc; } }
  }
  for (const [dr, dc] of ALL8) { const rr = r + dr, cc = c + dc; if (g.valid(rr, cc) && typ[rr * W + cc] === K && live(own[rr * W + cc])) best = Math.min(best, 20); }
  return best;
}

function pseudo(pos, p, ctx) {
  const { g, own, typ } = pos; const W = g.W; const out = [];
  const pushPawn = (f, t, rr, cc) => { if (g.rank(p, rr, cc) === ctx.promoRank) for (const pr of ctx.promoTypes) out.push({ f, t, promo: pr }); else out.push({ f, t }); };
  for (let sq = 0; sq < own.length; sq++) {
    if (own[sq] !== p) continue;
    const t = typ[sq], r = (sq / W) | 0, c = sq % W;
    if (t === P) {
      const [f0, f1] = g.fwd[p]; const r1 = r + f0, c1 = c + f1;
      if (g.valid(r1, c1) && own[r1 * W + c1] === -1) {
        pushPawn(sq, r1 * W + c1, r1, c1);
        if (g.rank(p, r, c) === 2) { const r2 = r1 + f0, c2 = c1 + f1; if (g.valid(r2, c2) && own[r2 * W + c2] === -1) out.push({ f: sq, t: r2 * W + c2, dbl: 1 }); }
      }
      for (const [s0, s1] of [[f1, f0], [-f1, -f0]]) {
        const rr = r + f0 + s0, cc = c + f1 + s1; if (!g.valid(rr, cc)) continue; const ts = rr * W + cc;
        if (capturable(p, own[ts], ctx)) pushPawn(sq, ts, rr, cc);
        else if (ctx.epOn && ts === pos.ep && own[ts] === -1) out.push({ f: sq, t: ts, ep: 1 });
      }
    } else if (t === N || t === K) {
      for (const [dr, dc] of t === N ? KN : ALL8) { const rr = r + dr, cc = c + dc; if (!g.valid(rr, cc)) continue; const ts = rr * W + cc; const o = own[ts]; if (o === -1 || capturable(p, o, ctx)) out.push({ f: sq, t: ts }); }
    } else {
      const dirs = t === R ? ORTH : t === B ? DIAG : ALL8;
      for (const [dr, dc] of dirs) { let rr = r + dr, cc = c + dc; while (g.valid(rr, cc)) { const ts = rr * W + cc; const o = own[ts]; if (o === -1) out.push({ f: sq, t: ts }); else { if (capturable(p, o, ctx)) out.push({ f: sq, t: ts }); break; } rr += dr; cc += dc; } }
    }
  }
  // rokade: raja melangkah 2 petak ke arah benteng, benteng melompat ke petak yang dilewati raja
  const h = g.home[p]; const cs = pos.castle[p] || '';
  if (cs && own[h.king] === p && typ[h.king] === K) {
    const en = (o) => isEnemy(p, o, ctx);
    for (const side of ['k', 'q']) {
      if (!cs.includes(side)) continue; const rk = side === 'k' ? h.rk : h.rq;
      if (own[rk] !== p || typ[rk] !== R) continue;
      const kr = (h.king / W) | 0, kc = h.king % W, rr = (rk / W) | 0, rc = rk % W;
      const dr = Math.sign(rr - kr), dc = Math.sign(rc - kc); const d = dr * W + dc;
      let clear = true; for (let i = h.king + d; i !== rk; i += d) if (own[i] !== -1) { clear = false; break; }
      if (!clear) continue;
      if (attacked(pos, h.king, en) || attacked(pos, h.king + d, en) || attacked(pos, h.king + 2 * d, en)) continue;
      out.push({ f: h.king, t: h.king + 2 * d, castle: side });
    }
  }
  return out;
}
export function make(pos, m, p) {
  const g = pos.g; const W = g.W;
  const np = { g, own: pos.own.slice(), typ: pos.typ.slice(), castle: pos.castle.slice(), ep: -1, kings: pos.kings.slice() };
  const t = np.typ[m.f]; const capO = np.own[m.t], capT = np.typ[m.t];
  if (m.ep) { const [f0, f1] = g.fwd[p]; const cs = m.t - (f0 * W + f1); np.own[cs] = -1; np.typ[cs] = 0; }
  np.own[m.t] = p; np.typ[m.t] = m.promo || t; np.own[m.f] = -1; np.typ[m.f] = 0;
  const h = g.home[p];
  if (m.castle) { const d = (m.t - m.f) / 2; const rf = m.castle === 'k' ? h.rk : h.rq; np.own[rf] = -1; np.typ[rf] = 0; np.own[m.f + d] = p; np.typ[m.f + d] = R; }
  if (t === K) { np.kings[p] = m.t; np.castle[p] = ''; }
  if (t === R) { if (m.f === h.rk) np.castle[p] = np.castle[p].replace('k', ''); if (m.f === h.rq) np.castle[p] = np.castle[p].replace('q', ''); }
  if (capO >= 0 && capO < 4) {
    if (capT === K) np.kings[capO] = -1;
    const hq = g.home[capO]; if (hq) { if (m.t === hq.rk) np.castle[capO] = np.castle[capO].replace('k', ''); if (m.t === hq.rq) np.castle[capO] = np.castle[capO].replace('q', ''); }
  }
  if (m.dbl) { const [f0, f1] = g.fwd[p]; np.ep = m.f + (f0 * W + f1); }
  return np;
}
export function legalPos(pos, p, ctx) {
  const en = (o) => isEnemy(p, o, ctx);
  return pseudo(pos, p, ctx).filter(m => { const np = make(pos, m, p); const k = np.kings[p]; return k < 0 || !attacked(np, k, en); });
}

// ---------- keadaan game ----------
const clone = (o) => JSON.parse(JSON.stringify(o));
const arr = (x, n, d) => Array.from({ length: n }, (_, i) => { const v = Array.isArray(x) ? x[i] : x && typeof x === 'object' ? x[i] : undefined; return v === undefined || v === null ? (typeof d === 'function' ? d(i) : d) : v; });
export function normalizeState(s) {
  if (!s) return s; s = { ...s }; const n = GEOM[s.kind].n;
  s.seats = arr(s.seats, n, '-'); s.alive = arr(s.alive, n, false); s.castle = arr(s.castle, n, '-'); s.points = arr(s.points, n, 0);
  s.left = arr(s.left, n, 0); s.lastF = arr(s.lastF, n, -1); s.lastT = arr(s.lastT, n, -1); s.check = arr(s.check, n, false);
  s.log = Array.isArray(s.log) ? s.log : s.log ? Object.values(s.log) : []; s.result = s.result || null; s.clock = s.clock || null;
  if (s.result) s.result = { ...s.result, winners: Array.isArray(s.result.winners) ? s.result.winners : s.result.winners ? Object.values(s.result.winners) : [] };
  return s;
}
export function posOf(s) { const pos = decode(s.board, s.kind); pos.castle = s.castle.map(x => (x === '-' ? '' : x)); pos.ep = s.ep ?? -1; return pos; }
function writePos(s, pos) { s.board = encode(pos); s.castle = pos.castle.map(x => x || '-'); s.ep = pos.ep; }

// seats: id pemain per warna (2 → klasik; 3 → silang, Hijau kosong; 4 → silang)
export function newGame(seats, opts = {}, now = 0) {
  const n = seats.length; if (n < 2 || n > 4) throw new Error('Butuh 2–4 pemain');
  const kind = n === 2 ? 'classic' : 'cross';
  if (opts.mode === 'teams' && n !== 4) throw new Error('Mode Tim butuh tepat 4 pemain');
  const mode = kind === 'classic' ? 'classic' : opts.mode === 'teams' ? 'teams' : 'ffa';
  const S = kind === 'cross' ? [...seats, ...Array(4 - n).fill('-')] : [...seats];
  const present = S.map((x, i) => (x !== '-' ? i : -1)).filter(i => i >= 0);
  const pos = setupPos(kind, present); const cnt = S.length;
  const clock = opts.clock && opts.clock.base ? { base: opts.clock.base, inc: opts.clock.inc || 0 } : null;
  const s = { kind, mode, end: opts.end === 'standard' ? 'standard' : 'quick', board: '', seats: S, alive: S.map(x => x !== '-'), turn: 0, castle: [], ep: -1, half: 0,
    points: Array(cnt).fill(0), clock, left: Array(cnt).fill(clock ? clock.base * 60000 : 0), turnStart: now, lastF: Array(cnt).fill(-1), lastT: Array(cnt).fill(-1),
    check: Array(cnt).fill(false), log: [], phase: 'play', result: null, moveNo: 0 };
  writePos(s, pos);
  return s;
}
export function legalMoves(s, p = s.turn) { if (s.phase !== 'play' || !s.alive[p]) return []; return legalPos(posOf(s), p, ctxOf(s)); }
export function clockLeft(s, p, now) { if (!s.clock) return Infinity; return p === s.turn && s.phase === 'play' ? s.left[p] - (now - s.turnStart) : s.left[p]; }
const teamOf = (c) => c & 1;
function addLog(s, e) { s.log = [...s.log, e].slice(-8); }

function finish(s, reason, winners, draw = false) {
  if (s.phase === 'over') return;
  if (!winners) { const ids = s.seats.map((x, i) => i).filter(i => s.seats[i] !== '-'); const mx = Math.max(...ids.map(i => s.points[i])); winners = ids.filter(i => s.points[i] === mx); }
  s.phase = 'over'; s.result = { winners, draw, reason }; s.check = s.check.map(() => false);
}
function eliminate(s, pos, q, reason, by = -1) {
  if (!s.alive[q]) return;
  s.alive[q] = false;
  for (let i = 0; i < pos.own.length; i++) if (pos.own[i] === q) pos.own[i] = q + 4;
  pos.kings[q] = -1; pos.castle[q] = '';
  const e = { k: reason, c: q }; if (by >= 0) e.by = by;
  if (s.mode === 'ffa') {
    if (reason === 'mate' && by >= 0) { s.points[by] += 20; e.v = 20; }
    if (reason === 'stale') { s.points[q] += 20; e.v = 20; }
  }
  addLog(s, e);
  const alive = s.alive.map((a, i) => (a ? i : -1)).filter(i => i >= 0);
  if (s.mode === 'classic') return reason === 'stale' ? finish(s, reason, [], true) : finish(s, reason, [1 - q]);
  if (s.mode === 'teams') return reason === 'stale' ? finish(s, reason, [], true) : finish(s, reason, [0, 1, 2, 3].filter(c => teamOf(c) !== teamOf(q)));
  if (s.end === 'quick') return finish(s, reason);
  if (alive.length <= 1) { if (alive.length) { s.points[alive[0]] += 20; addLog(s, { k: 'last', c: alive[0], v: 20 }); } finish(s, reason); }
}
function insufficient(s, pos) {
  const pcs = []; for (let i = 0; i < pos.own.length; i++) if (pos.own[i] >= 0 && pos.own[i] < 4 && pos.typ[i] !== K) pcs.push(pos.typ[i]);
  if (s.kind === 'cross') return pcs.length === 0;
  return pcs.length === 0 || (pcs.length === 1 && (pcs[0] === N || pcs[0] === B));
}
function drawGame(s) {
  if (s.mode === 'ffa') { s.alive.forEach((a, i) => { if (a) s.points[i] += 10; }); addLog(s, { k: 'draw', v: 10 }); finish(s, 'draw'); }
  else { addLog(s, { k: 'draw' }); finish(s, 'draw', [], true); }
}
function refreshChecks(s, pos) {
  const ctx = ctxOf(s);
  s.check = s.alive.map((a, p) => a && pos.kings[p] >= 0 && attacked(pos, pos.kings[p], o => isEnemy(p, o, ctx)));
}
function advance(s, pos, from, now) {
  const n = s.seats.length; let p = from; const ctx = ctxOf(s);
  for (let guard = 0; guard <= n && s.phase === 'play'; guard++) {
    p = (p + 1) % n; if (!s.alive[p]) continue;
    if (legalPos(pos, p, ctx).length) { s.turn = p; s.turnStart = now; break; }
    const k = pos.kings[p]; const en = (o) => isEnemy(p, o, ctx);
    if (k >= 0 && attacked(pos, k, en)) {
      let by = -1; for (let i = 1; i < n; i++) { const o = (p - i + n) % n; if (isEnemy(p, o, ctx) && attacked(pos, k, x => x === o)) { by = o; break; } }
      eliminate(s, pos, p, 'mate', by);
    } else eliminate(s, pos, p, 'stale');
  }
  writePos(s, pos); refreshChecks(s, pos);
}

export function applyMove(s0, p, mv, now = 0) {
  if (s0.phase !== 'play') throw new Error('Game sudah selesai');
  if (p !== s0.turn) throw new Error('Bukan giliranmu');
  const pos = posOf(s0), ctx = ctxOf(s0);
  const m = legalPos(pos, p, ctx).find(x => x.f === mv.f && x.t === mv.t && (x.promo || 0) === (mv.promo || 0));
  if (!m) throw new Error('Langkah tidak sah');
  const s = clone(s0);
  if (s.clock) s.left[p] = Math.max(0, s.left[p] - (now - s.turnStart)) + s.clock.inc * 1000;
  const mt = pos.typ[m.f]; const capSq = m.ep ? m.t - (pos.g.fwd[p][0] * pos.g.W + pos.g.fwd[p][1]) : m.t;
  const capO = pos.own[capSq], capT = pos.typ[capSq];
  const np = make(pos, m, p);
  s.half = mt === P || capO >= 0 ? 0 : s.half + 1; s.moveNo++; s.lastF[p] = m.f; s.lastT[p] = m.t;
  if (m.promo) addLog(s, { k: 'promo', c: p, p: m.promo });
  if (capO >= 0) {
    const live = capO < 4; const v = live && s.mode === 'ffa' ? VALUE[capT] : 0; s.points[p] += v;
    addLog(s, { k: 'cap', c: p, o: live ? capO : capO - 4, p: capT, v, dead: live ? 0 : 1 });
    if (live && capT === K) eliminate(s, np, capO, 'kcap', p);
  }
  if (s.phase === 'play' && s.mode === 'ffa') {
    let cnt = 0; for (let q = 0; q < s.alive.length; q++) if (q !== p && s.alive[q] && np.kings[q] >= 0 && attacked(np, np.kings[q], x => x === p)) cnt++;
    if (cnt >= 2) { const qn = np.typ[m.t] === Q || np.typ[m.t] === D; const v = cnt === 2 ? (qn ? 1 : 5) : (qn ? 5 : 20); s.points[p] += v; addLog(s, { k: 'multi', c: p, n: cnt, v }); }
  }
  if (s.phase === 'play') {
    const aliveN = s.alive.filter(Boolean).length; const limit = s.kind === 'classic' ? 100 : 50 * aliveN;
    if (s.half >= limit || insufficient(s, np)) drawGame(s);
  }
  if (s.phase === 'play') advance(s, np, p, now); else { writePos(s, np); }
  return s;
}
export function resign(s0, p, now = 0) {
  if (s0.phase !== 'play' || !s0.alive[p]) throw new Error('Tidak bisa menyerah sekarang');
  const s = clone(s0); const pos = posOf(s);
  if (s.clock && p === s.turn) s.left[p] = Math.max(0, s.left[p] - (now - s.turnStart));
  eliminate(s, pos, p, 'resign');
  if (s.phase === 'play' && p === s.turn) advance(s, pos, p, now); else { writePos(s, pos); if (s.phase === 'play') refreshChecks(s, pos); }
  return s;
}
export function timeout(s0, now) {
  if (s0.phase !== 'play' || !s0.clock || clockLeft(s0, s0.turn, now) > 0) return s0;
  const s = clone(s0); const pos = posOf(s); const p = s.turn; s.left[p] = 0;
  eliminate(s, pos, p, 'time');
  if (s.phase === 'play') advance(s, pos, p, now); else writePos(s, pos);
  return s;
}
export function forceMove(s, rng = Math.random, now = 0) {
  const ms = legalMoves(s); if (!ms.length) return s;
  const m = ms[Math.floor(rng() * ms.length)]; return applyMove(s, s.turn, m, now);
}
export function offerDraw(s0) { // dipakai bila semua pihak setuju (klasik/Tim)
  if (s0.phase !== 'play' || s0.mode === 'ffa') throw new Error('Remis hanya untuk Tim/klasik');
  const s = clone(s0); drawGame(s); return s;
}

// ---------- bot ----------
const CV = [0, 1, 3, 3.2, 5, 9, 0, 9];
function evalClassic(pos, side) {
  let sc = 0; const { own, typ } = pos;
  for (let i = 0; i < 64; i++) {
    const o = own[i]; if (o < 0) continue; const t = typ[i]; const r = i >> 3, c = i & 7;
    let v = CV[t]; const center = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5));
    if (t === N || t === B) v += 0.06 * center; if (t === P) v += 0.04 * (o === 0 ? 6 - r : r - 1) + (c >= 2 && c <= 5 ? 0.03 * center : 0);
    sc += o === side ? v : -v;
  }
  return sc;
}
function ordered(pos, ms) { return ms.map(m => ({ m, k: (pos.own[m.t] >= 0 ? 10 * CV[pos.typ[m.t]] - CV[pos.typ[m.f]] : 0) + (m.promo ? 8 : 0) })).sort((a, b) => b.k - a.k).map(x => x.m); }
function qsearch(pos, side, alpha, beta, ctx, d) {
  const stand = evalClassic(pos, side); if (stand >= beta) return stand; if (stand > alpha) alpha = stand; if (d <= 0) return alpha;
  const caps = legalPos(pos, side, ctx).filter(m => pos.own[m.t] >= 0 || m.ep || m.promo);
  for (const m of ordered(pos, caps)) { const v = -qsearch(make(pos, m, side), 1 - side, -beta, -alpha, ctx, d - 1); if (v >= beta) return v; if (v > alpha) alpha = v; }
  return alpha;
}
let DEADLINE = Infinity; const TIMEUP = { up: 1 };
function negamax(pos, side, depth, alpha, beta, ctx) {
  if (Date.now() > DEADLINE) throw TIMEUP;
  const ms = legalPos(pos, side, ctx);
  if (!ms.length) { const k = pos.kings[side]; return k >= 0 && attacked(pos, k, o => o === 1 - side) ? -1000 - depth : 0; }
  if (depth === 0) return qsearch(pos, side, alpha, beta, ctx, 3);
  let best = -Infinity;
  for (const m of ordered(pos, ms)) { const v = -negamax(make(pos, m, side), 1 - side, depth - 1, -beta, -alpha, ctx); if (v > best) best = v; if (v > alpha) alpha = v; if (alpha >= beta) break; }
  return best;
}
function hang(pos, p, mine, en, skip = -1) {
  let worst = 0;
  for (let i = 0; i < pos.own.length; i++) {
    if (pos.own[i] !== p || pos.typ[i] === K || i === skip) continue;
    const a = minAttacker(pos, i, en); if (a === Infinity) continue;
    const val = pos.typ[i] === D ? 9 : VALUE[pos.typ[i]]; const def = attacked(pos, i, mine);
    worst = Math.max(worst, def ? Math.max(0, val - a) : val);
  }
  return worst;
}
export function botMove(s, p = s.turn, level = 'normal', rng = Math.random) {
  const pos = posOf(s), ctx = ctxOf(s); const ms = legalPos(pos, p, ctx); if (!ms.length) return null;
  if (level === 'easy') { const caps = ms.filter(m => pos.own[m.t] >= 0); const pool = caps.length && rng() < 0.6 ? caps : ms; return pool[Math.floor(rng() * pool.length)]; }
  if (s.kind === 'classic') { // pencarian bertahap 1→3 langkah dengan batas waktu agar HP tidak macet
    DEADLINE = Date.now() + 700; let pick = ordered(pos, ms)[0];
    try {
      for (let depth = 0; depth <= 2; depth++) {
        let best = [], bs = -Infinity;
        for (const m of ordered(pos, ms)) { const v = -negamax(make(pos, m, p), 1 - p, depth, -Infinity, Infinity, ctx); if (v > bs + 0.05) { bs = v; best = [m]; } else if (Math.abs(v - bs) <= 0.05) best.push(m); }
        pick = best[Math.floor(rng() * best.length)];
      }
    } catch (e) { if (e !== TIMEUP) throw e; } finally { DEADLINE = Infinity; }
    return pick;
  }
  const en = (o) => isEnemy(p, o, ctx); const mine = (o) => o === p || (ctx.teams && o >= 0 && o < 4 && (o & 1) === (p & 1));
  const before = hang(pos, p, mine, en); let best = null, bs = -Infinity;
  for (const m of ms) {
    let sc = 0; const capO = pos.own[m.t], capT = pos.typ[m.t], pt = pos.typ[m.f];
    if (capO >= 0 && capO < 4) sc += capT === K ? 1000 : capT === D ? 4 : VALUE[capT]; else if (capO >= 4) sc += 0.2;
    if (m.promo) sc += 7;
    const np = make(pos, m, p); const mt = np.typ[m.t]; const mv = mt === K ? 0 : mt === D ? 9 : VALUE[mt];
    const a = minAttacker(np, m.t, en); if (a < Infinity) sc -= attacked(np, m.t, mine) ? Math.max(0, mv - a) : mv;
    sc += 0.7 * (before - hang(np, p, mine, en, m.t));
    let checks = 0;
    for (let q = 0; q < s.alive.length; q++) {
      if (!s.alive[q] || !isEnemy(p, q, ctx) || np.kings[q] < 0) continue;
      if (attacked(np, np.kings[q], x => x === p)) { checks++; if (!legalPos(np, q, ctx).length) sc += 25; }
    }
    sc += checks * 0.6; if (s.mode === 'ffa' && checks >= 2) sc += mt === Q || mt === D ? 1 : 5;
    if (pt === P) sc += 0.05; if ((pt === N || pt === B) && pos.g.rank(p, (m.f / pos.g.W) | 0, m.f % pos.g.W) === 1) sc += 0.2;
    if (pt === K && !m.castle) sc -= 0.4; if (m.castle) sc += 0.5;
    sc += rng() * 0.15;
    if (sc > bs) { bs = sc; best = m; }
  }
  return best;
}

// ---------- bantuan tampilan ----------
// petak sebenarnya untuk koordinat tampilan (dr, dc) dilihat dari warna `viewer` (pasukan sendiri di bawah)
export function viewSq(kind, viewer, dr, dc) {
  if (kind === 'classic') return viewer === 1 ? (7 - dr) * 8 + (7 - dc) : dr * 8 + dc;
  const [r, c] = rotN(dr, dc, viewer < 0 ? 0 : viewer); return r * 14 + c;
}
export function sqName(kind, sq) {
  const W = GEOM[kind].W; const r = (sq / W) | 0, c = sq % W;
  return 'abcdefghijklmn'[c] + (W - r);
}
export function fromFEN(fen) { // untuk uji perft catur klasik
  const [bd, side, cs, ep] = fen.split(' '); const pos = emptyPos(GEOM.classic); const map = { p: P, n: N, b: B, r: R, q: Q, k: K };
  bd.split('/').forEach((row, r) => { let c = 0; for (const ch of row) { if (/\d/.test(ch)) c += +ch; else { put(pos, r, c, ch === ch.toUpperCase() ? 0 : 1, map[ch.toLowerCase()]); c++; } } });
  pos.castle = [(cs.includes('K') ? 'k' : '') + (cs.includes('Q') ? 'q' : ''), (cs.includes('k') ? 'k' : '') + (cs.includes('q') ? 'q' : '')];
  pos.ep = ep && ep !== '-' ? (8 - +ep[1]) * 8 + 'abcdefgh'.indexOf(ep[0]) : -1;
  return { pos, side: side === 'w' ? 0 : 1 };
}
