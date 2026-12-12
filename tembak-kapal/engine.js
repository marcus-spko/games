// Mesin aturan Tembak Kapal — fungsi murni; dipakai online (HP host) dan main solo.
// Keputusan 12 Des 2026: 8×8 + 5 kapal (Keluarga 6×6 + 3 kapal); 2 pemain Giliran, 3–4 pemain Serentak;
// Mode Seru: Radar, Bom Silang, Torpedo (masing-masing 1× per game) + Ranjau laut; bot + solo; Mode Tim 2 lawan 2.

export const MODES = {
  keluarga: { name: 'Keluarga', size: 6, fleet: [3, 2, 2], specials: false, mines: false },
  biasa: { name: 'Biasa', size: 8, fleet: [4, 3, 3, 2, 2], specials: false, mines: false },
  seru: { name: 'Seru', size: 8, fleet: [4, 3, 3, 2, 2], specials: true, mines: true },
};
export const SHIP_NAMES = { 8: ['Kapal Induk', 'Kapal Perang', 'Kapal Selam', 'Kapal Patroli', 'Sekoci'], 6: ['Kapal Perang', 'Kapal Patroli', 'Sekoci'] };
export const WEAPONS = { shot: 'Tembak', radar: 'Radar', bomb: 'Bom Silang', torp: 'Torpedo' };
export const POINTS = { hit: 1, win: 10 };

export function shuffle(a, rng = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const clone = (s) => JSON.parse(JSON.stringify(s));
export const rc = (cell, size) => [Math.floor(cell / size), cell % size];
export const cellOf = (r, c, size) => r * size + c;
export const inBoard = (r, c, size) => r >= 0 && c >= 0 && r < size && c < size;

export function shipCells(r, c, len, vertical, size) {
  const out = [];
  for (let i = 0; i < len; i++) { const rr = r + (vertical ? i : 0), cc = c + (vertical ? 0 : i); if (!inBoard(rr, cc, size)) return null; out.push(cellOf(rr, cc, size)); }
  return out;
}
function neighbors8(cell, size) {
  const [r, c] = rc(cell, size); const out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; if (inBoard(r + dr, c + dc, size)) out.push(cellOf(r + dr, c + dc, size)); }
  return out;
}

// Validasi armada: lurus, di dalam papan, ukuran sesuai, tidak tumpang tindih, tidak bersentuhan (termasuk diagonal); ranjau di petak kosong.
export function validateBoard(board, size, fleet, needMine) {
  if (!board || !Array.isArray(board.ships)) return 'Armada belum disusun.';
  const sizes = board.ships.map(s => s.cells?.length).sort((a, b) => b - a);
  if (JSON.stringify(sizes) !== JSON.stringify([...fleet].sort((a, b) => b - a))) return 'Semua kapal harus ditempatkan.';
  const occ = new Map();
  for (const sh of board.ships) {
    const cs = [...sh.cells].sort((a, b) => a - b);
    if (cs.some(x => !Number.isInteger(x) || x < 0 || x >= size * size)) return 'Kapal keluar papan.';
    const rows = cs.map(x => rc(x, size)[0]), cols = cs.map(x => rc(x, size)[1]);
    const horiz = rows.every(r => r === rows[0]) && cols.every((c, i) => c === cols[0] + i);
    const vert = cols.every(c => c === cols[0]) && rows.every((r, i) => r === rows[0] + i);
    if (!horiz && !vert) return 'Kapal harus lurus dan bersambung.';
    for (const x of cs) { if (occ.has(x)) return 'Kapal saling tumpang tindih.'; occ.set(x, sh.id); }
  }
  for (const [x, id] of occ) for (const n of neighbors8(x, size)) if (occ.has(n) && occ.get(n) !== id) return 'Kapal tidak boleh bersentuhan, termasuk menyerong.';
  if (needMine) { if (!Number.isInteger(board.mine) || board.mine < 0 || board.mine >= size * size) return 'Pasang ranjau dulu.'; if (occ.has(board.mine)) return 'Ranjau harus di petak kosong.'; }
  return null;
}

export function randomBoard(size, fleet, withMine, rng = Math.random) {
  for (let attempt = 0; attempt < 500; attempt++) {
    const ships = []; const used = new Set(); let ok = true;
    fleet.forEach((len, i) => {
      if (!ok) return;
      for (let t = 0; t < 200; t++) {
        const v = rng() < 0.5; const r = Math.floor(rng() * size), c = Math.floor(rng() * size);
        const cells = shipCells(r, c, len, v, size);
        if (!cells || cells.some(x => used.has(x) || neighbors8(x, size).some(n => used.has(n)))) continue;
        cells.forEach(x => used.add(x)); ships.push({ id: 's' + i, size: len, cells }); return;
      }
      ok = false;
    });
    if (!ok) continue;
    let mine = null;
    if (withMine) { const free = Array.from({ length: size * size }, (_, i) => i).filter(i => !used.has(i)); mine = free[Math.floor(rng() * free.length)]; }
    return { ships, mine };
  }
  throw new Error('Gagal menyusun armada acak');
}

export function defaultFiring(n) { return n <= 2 ? 'turn' : 'simul'; }
export const validTeams = (n) => n === 4;

export function newGame(players, opts, rng = Math.random, teams = null) {
  const m = MODES[opts.mode || 'biasa'];
  const o = { mode: opts.mode || 'biasa', size: m.size, fleet: m.fleet, specials: m.specials, mines: m.mines, firing: opts.firing || defaultFiring(players.length), turnSec: opts.turnSec || 30 };
  const z = (v) => Object.fromEntries(players.map(p => [p, typeof v === 'function' ? v(p) : v]));
  return {
    phase: 'place', players: [...players], opts: o, teams, boards: z(null), shots: z(() => ({})), alive: z(true), points: z(0),
    used: z(() => ({})), skip: z(false), radar: z(() => []), turn: Math.floor(rng() * players.length), round: 1, pending: {}, winner: null, winners: null, draw: false, log: [], seq: 0,
  };
}
export function placeBoard(s0, id, board) {
  const s = clone(s0); const err = validateBoard(board, s.opts.size, s.opts.fleet, s.opts.mines); if (err) throw new Error(err);
  s.boards[id] = { ships: board.ships.map((sh, i) => ({ id: sh.id || 's' + i, size: sh.cells.length, cells: sh.cells })), mine: s.opts.mines ? board.mine : null };
  return s;
}
export function startBattle(s0, rng = Math.random) {
  const s = clone(s0);
  for (const p of s.players) if (!s.boards[p]) s.boards[p] = randomBoard(s.opts.size, s.opts.fleet, s.opts.mines, rng);
  s.phase = 'battle'; s.seq++;
  if (s.opts.firing === 'turn' && !s.alive[s.players[s.turn]]) s.turn = 0;
  return s;
}

export const cur = (s) => s.players[s.turn];
export const isEnemy = (s, a, b) => a !== b && (!s.teams || s.teams[a] !== s.teams[b]);
export const canAct = (s, id) => s.phase === 'battle' && s.alive[id] && !s.winner && !s.draw && (s.opts.firing === 'turn' ? cur(s) === id : !s.pending[id] && !s.skip[id]);

function cellsForShot(s, shot) {
  const n = s.opts.size;
  if (shot.kind === 'bomb') { const [r, c] = rc(shot.cell, n); return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dr, dc]) => inBoard(r + dr, c + dc, n)).map(([dr, dc]) => cellOf(r + dr, c + dc, n)); }
  if (shot.kind === 'torp') return Array.from({ length: n }, (_, c) => cellOf(shot.row, c, n));
  return [shot.cell];
}

export function checkShot(s, id, shot) {
  if (!canAct(s, id)) return 'Belum giliranmu.';
  if (!shot || !s.players.includes(shot.target) || !isEnemy(s, id, shot.target)) return 'Pilih papan lawan.';
  if (!s.alive[shot.target]) return 'Armada itu sudah tenggelam.';
  const kind = shot.kind || 'shot'; const n = s.opts.size;
  if (kind !== 'shot') { if (!s.opts.specials) return 'Senjata spesial hanya di Mode Seru.'; if (s.used[id]?.[kind]) return `${WEAPONS[kind]} sudah dipakai.`; }
  if (kind === 'torp') { if (!Number.isInteger(shot.row) || shot.row < 0 || shot.row >= n) return 'Pilih baris.'; return null; }
  if (!Number.isInteger(shot.cell) || shot.cell < 0 || shot.cell >= n * n) return 'Pilih petak.';
  const mark = s.shots[shot.target][shot.cell];
  if (kind === 'shot' && mark && mark !== 'r') return 'Petak itu sudah ditembak.';
  return null;
}

function shipAt(board, cell) { return board.ships.find(sh => sh.cells.includes(cell)); }
const isSunk = (s, target, sh) => sh.cells.every(x => ['h', 's'].includes(s.shots[target][x]));

// Satu tembakan (dipakai mode Giliran dan saat menyelesaikan ronde Serentak). credit: daftar penembak yang mendapat poin.
function fire(s, shooters, shot, rng, ev) {
  const t = shot.target; const board = s.boards[t]; const marks = s.shots[t]; const kind = shot.kind || 'shot';
  const e = { by: shooters, target: t, kind, cells: [], hits: 0, sunk: [], mine: false };
  if (kind === 'radar') {
    const [r, c] = rc(shot.cell, s.opts.size); let count = 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (inBoard(r + dr, c + dc, s.opts.size) && shipAt(board, cellOf(r + dr, c + dc, s.opts.size))) count++;
    for (const sh of shooters) s.radar[sh].push({ target: t, cell: shot.cell, count });
    e.radar = count; ev.push(e); return;
  }
  let cells = cellsForShot(s, shot);
  if (kind === 'torp') { // berhenti di petak kapal pertama yang belum kena; petak yang dilewati terbuka sebagai meleset
    const stop = cells.findIndex(x => shipAt(board, x) && !['h', 's'].includes(marks[x]));
    cells = stop < 0 ? cells : cells.slice(0, stop + 1);
  }
  for (const x of cells) {
    if (marks[x] && marks[x] !== 'r') continue;
    const sh = shipAt(board, x);
    if (sh) {
      marks[x] = 'h'; e.hits++; e.cells.push(x); shooters.forEach(p => { s.points[p] += POINTS.hit; });
      if (isSunk(s, t, sh)) { sh.cells.forEach(y => { marks[y] = 's'; }); e.sunk.push(sh.size); shooters.forEach(p => { s.points[p] += sh.size; }); }
    } else if (s.opts.mines && board.mine === x) {
      marks[x] = 'x'; board.mine = null; e.mine = true; e.cells.push(x);
      for (const p of shooters) { // penembak kehilangan tembakan berikutnya + satu petak kapalnya terbongkar
        s.skip[p] = true;
        const hidden = s.boards[p].ships.flatMap(z => z.cells).filter(y => !s.shots[p][y]);
        if (hidden.length) { const y = hidden[Math.floor(rng() * hidden.length)]; s.shots[p][y] = 'r'; e.revealed = (e.revealed || {}); e.revealed[p] = y; }
      }
    } else { marks[x] = 'm'; e.cells.push(x); }
  }
  if (board.ships.every(sh => isSunk(s, t, sh))) { s.alive[t] = false; e.out = true; }
  ev.push(e);
}
function finishCheck(s) {
  const alive = s.players.filter(p => s.alive[p]);
  if (s.teams) {
    const teamsAlive = [...new Set(alive.map(p => s.teams[p]))];
    if (teamsAlive.length === 1) { s.winners = s.players.filter(p => s.teams[p] === teamsAlive[0]); s.winner = s.winners.find(p => s.alive[p]); }
    else if (!teamsAlive.length) s.draw = true;
  } else if (alive.length === 1) { s.winner = alive[0]; s.winners = [alive[0]]; }
  else if (!alive.length) s.draw = true;
  if (s.winners) s.winners.forEach(p => { s.points[p] += POINTS.win; });
  if (s.winner || s.draw) s.phase = 'over';
}
function nextTurn(s) {
  const n = s.players.length;
  for (let i = 1; i <= n * 2; i++) {
    const idx = (s.turn + i) % n; const p = s.players[idx];
    if (!s.alive[p]) continue;
    if (s.skip[p]) { s.skip[p] = false; s.log.push({ skipped: p }); continue; }
    s.turn = idx; return;
  }
}

// Mode Giliran: tembak langsung. Mode Serentak: simpan dulu; ronde diselesaikan saat semua sudah memilih.
export function shoot(s0, id, shot, rng = Math.random) {
  const err = checkShot(s0, id, shot); if (err) throw new Error(err);
  const s = clone(s0); const kind = shot.kind || 'shot'; if (kind !== 'shot') s.used[id][kind] = true;
  if (s.opts.firing === 'turn') {
    s.log = []; fire(s, [id], { ...shot, kind }, rng, s.log); finishCheck(s);
    if (s.phase !== 'over') nextTurn(s);
  } else s.pending[id] = { ...shot, kind };
  s.seq++; return s;
}
export function waitingFor(s) { return s.opts.firing === 'simul' && s.phase === 'battle' ? s.players.filter(p => s.alive[p] && !s.skip[p] && !s.pending[p]) : []; }

export function resolveRound(s0, rng = Math.random) {
  const s = clone(s0); s.log = [];
  const skipped = s.players.filter(p => s.alive[p] && s.skip[p]);
  // tembakan ke petak yang sama di ronde yang sama: semua penembaknya mendapat poin
  const groups = new Map();
  for (const p of s.players) { const sh = s.pending[p]; if (!sh) continue; const key = sh.kind === 'shot' ? `${sh.target}:${sh.cell}` : `${p}:${sh.kind}`; if (!groups.has(key)) groups.set(key, { shot: sh, by: [] }); groups.get(key).by.push(p); }
  skipped.forEach(p => { s.skip[p] = false; s.log.push({ skipped: p }); });
  for (const { shot, by } of groups.values()) fire(s, by, shot, rng, s.log);
  s.pending = {}; finishCheck(s); if (s.phase !== 'over') s.round++; s.seq++; return s;
}

// Waktu habis: Giliran → tembakan acak; Serentak → yang belum memilih ditembakkan acak oleh sistem.
export function randomShot(s, id, rng = Math.random) {
  const enemies = s.players.filter(p => isEnemy(s, id, p) && s.alive[p]);
  const t = enemies[Math.floor(rng() * enemies.length)];
  const free = Array.from({ length: s.opts.size ** 2 }, (_, i) => i).filter(i => !s.shots[t][i] || s.shots[t][i] === 'r');
  return { target: t, kind: 'shot', cell: free[Math.floor(rng() * free.length)] };
}
export function timeout(s0, rng = Math.random) {
  let s = s0;
  if (s.opts.firing === 'turn') return shoot(s, cur(s), randomShot(s, cur(s), rng), rng);
  for (const p of waitingFor(s)) s = shoot(s, p, randomShot(s, p, rng), rng);
  return resolveRound(s, rng);
}

// ---------- Bot ----------
export function botShot(s, id, level = 'normal', rng = Math.random) {
  const n = s.opts.size; const enemies = s.players.filter(p => isEnemy(s, id, p) && s.alive[p]);
  const free = (t) => Array.from({ length: n * n }, (_, i) => i).filter(i => !s.shots[t][i] || s.shots[t][i] === 'r');
  if (level === 'easy') { const t = enemies[Math.floor(rng() * enemies.length)]; const f = free(t); return { target: t, kind: 'shot', cell: f[Math.floor(rng() * f.length)] }; }
  // utamakan lawan dengan kapal yang sudah kena tapi belum tenggelam / petak terbongkar ranjau
  const openHits = (t) => Object.entries(s.shots[t]).filter(([, m]) => m === 'h' || m === 'r').map(([c]) => +c);
  let t = enemies.find(e => openHits(e).length) || enemies[Math.floor(rng() * enemies.length)];
  const hits = openHits(t); const marks = s.shots[t];
  const unknown = (c) => !marks[c] || marks[c] === 'r';
  if (hits.length) {
    const rev = hits.find(c => marks[c] === 'r'); if (rev !== undefined) return { target: t, kind: 'shot', cell: rev };
    const h = hits.filter(c => marks[c] === 'h'); const cand = [];
    const line = h.length >= 2 ? (rc(h[0], n)[0] === rc(h[1], n)[0] ? 'h' : 'v') : null;
    for (const c of h) {
      const [r, cc] = rc(c, n);
      const dirs = line === 'h' ? [[0, 1], [0, -1]] : line === 'v' ? [[1, 0], [-1, 0]] : [[0, 1], [0, -1], [1, 0], [-1, 0]];
      for (const [dr, dc] of dirs) { const r2 = r + dr, c2 = cc + dc; if (inBoard(r2, c2, n) && unknown(cellOf(r2, c2, n))) cand.push(cellOf(r2, c2, n)); }
    }
    if (cand.length) return { target: t, kind: 'shot', cell: cand[Math.floor(rng() * cand.length)] };
  }
  // berburu: petak pola papan catur yang belum disentuh, hindari tetangga kapal tenggelam
  const sunkNb = new Set(Object.entries(marks).filter(([, m]) => m === 's').flatMap(([c]) => neighbors8(+c, n)));
  let pool = free(t).filter(c => { const [r, cc] = rc(c, n); return (r + cc) % 2 === 0 && !sunkNb.has(c); });
  if (!pool.length) pool = free(t).filter(c => !sunkNb.has(c)); if (!pool.length) pool = free(t);
  const cell = pool[Math.floor(rng() * pool.length)];
  if (s.opts.specials && !s.used[id]?.bomb && rng() < 0.25) return { target: t, kind: 'bomb', cell };
  return { target: t, kind: 'shot', cell };
}

// ---------- tampilan publik & pemulihan data ----------
export function publicView(s) {
  return { phase: s.phase, players: s.players, opts: s.opts, teams: s.teams, shots: s.shots, alive: s.alive, points: s.points, used: s.used, skip: s.skip,
    turn: s.opts.firing === 'turn' ? cur(s) : null, round: s.round, submitted: Object.keys(s.pending || {}), placed: s.players.filter(p => !!s.boards[p]),
    winner: s.winner, winners: s.winners, draw: s.draw, log: s.log, seq: s.seq };
}
export function normalizeState(s) {
  if (!s) return s;
  for (const k of ['boards', 'shots', 'alive', 'points', 'used', 'skip', 'radar']) s[k] = s[k] || {};
  for (const p of s.players) {
    s.shots[p] = s.shots[p] || {}; s.used[p] = s.used[p] || {}; s.radar[p] = s.radar[p] || []; s.points[p] = s.points[p] || 0;
    s.alive[p] = s.alive[p] === undefined ? false : s.alive[p]; s.skip[p] = !!s.skip[p]; s.boards[p] = s.boards[p] || null;
    if (s.boards[p]) { s.boards[p].ships = s.boards[p].ships || []; if (s.boards[p].mine === undefined) s.boards[p].mine = null; }
  }
  s.pending = s.pending || {}; s.log = s.log || []; s.teams = s.teams || null; s.winner = s.winner || null; s.winners = s.winners || null; s.draw = !!s.draw;
  return s;
}
export function normalizePub(p) {
  if (!p) return p; const shots = p.shots || {}; for (const x of p.players) shots[x] = shots[x] || {};
  return { ...p, shots, alive: p.alive || {}, points: p.points || {}, used: p.used || {}, skip: p.skip || {}, submitted: p.submitted || [], placed: p.placed || [], log: p.log || [], teams: p.teams || null, winners: p.winners || null };
}
