// Mesin aturan Tembak Kapal — fungsi murni; dipakai online (HP host) dan main solo.
// Keputusan 12 Des 2026: 8×8 + 5 kapal (Keluarga 6×6 + 3 kapal); 2 pemain Giliran, 3–4 pemain Serentak;
// 20 Des 2026: kapal BOLEH bersentuhan (dr. Marcus) supaya susunan lebih sulit ditebak;
// 20 Des 2026 (pilihan A): Mode Seru = JURUS PER KAPAL. Tiap kapal punya 1 jurus (1× per game), hanya selama kapalnya belum tenggelam:
//   Kapal Induk 📡 Radar · Kapal Perang 💣 Bom Silang · Kapal Selam 🚀 Torpedo (menggantikan tembakan)
//   Kapal Patroli 🧭 Geser · Sekoci 🎭 Umpan (jurus bertahan: TIDAK menghabiskan giliran, dipakai sebelum menembak)
// Ranjau laut tetap ada di Mode Seru. Radar jujur (umpan tidak terhitung); lokasi pindaian radar terlihat oleh pemilik papan.
// Bot + solo; Mode Tim 2 lawan 2.

export const MODES = {
  keluarga: { name: 'Keluarga', size: 6, fleet: [3, 2, 2], specials: false, mines: false },
  biasa: { name: 'Biasa', size: 8, fleet: [4, 3, 3, 2, 2], specials: false, mines: false },
  seru: { name: 'Seru', size: 8, fleet: [4, 3, 3, 2, 2], specials: true, mines: true },
};
export const SHIP_NAMES = { 8: ['Kapal Induk', 'Kapal Perang', 'Kapal Selam', 'Kapal Patroli', 'Sekoci'], 6: ['Kapal Perang', 'Kapal Patroli', 'Sekoci'] };
export const WEAPONS = { shot: 'Tembak', radar: 'Radar', bomb: 'Bom Silang', torp: 'Torpedo', geser: 'Geser', umpan: 'Umpan' };
// jurus milik tiap kapal (id kapal = urutan armada 8×8: s0 Induk, s1 Perang, s2 Selam, s3 Patroli, s4 Sekoci)
export const POWER_SHIP = { radar: 's0', bomb: 's1', torp: 's2', geser: 's3', umpan: 's4' };
export const ATTACKS = ['radar', 'bomb', 'torp']; export const DEFENSES = ['geser', 'umpan'];
export const shipName = (sid, size = 8) => (SHIP_NAMES[size] || SHIP_NAMES[8])[+String(sid).slice(1)] || sid;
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

// Validasi armada: lurus, di dalam papan, ukuran sesuai, tidak tumpang tindih; boleh bersentuhan; ranjau di petak kosong.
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
        if (!cells || cells.some(x => used.has(x))) continue; // boleh menempel kapal lain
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
    used: z(() => ({})), skip: z(false), radar: z(() => []), scans: {}, turn: Math.floor(rng() * players.length), round: 1, pending: {}, winner: null, winners: null, draw: false, log: [], seq: 0,
  };
}
// id kapal dibakukan ke urutan armada (s0, s1, …) supaya jurus selalu menempel ke kapal yang benar
function canonShips(ships, fleet) {
  const ids = ships.map(sh => sh.id); const ok = new Set(ids).size === ships.length && ships.every(sh => { const m = /^s(\d+)$/.exec(sh.id || ''); return m && fleet[+m[1]] === sh.cells.length; });
  if (ok) return ships.map(sh => ({ id: sh.id, size: sh.cells.length, cells: [...sh.cells] }));
  const left = [...ships];
  return fleet.map((len, i) => { const k = left.findIndex(sh => sh.cells.length === len); const sh = left.splice(k, 1)[0]; return { id: 's' + i, size: len, cells: [...sh.cells] }; });
}
export function placeBoard(s0, id, board) {
  const s = clone(s0); const err = validateBoard(board, s.opts.size, s.opts.fleet, s.opts.mines); if (err) throw new Error(err);
  s.boards[id] = { ships: canonShips(board.ships, s.opts.fleet), mine: s.opts.mines ? board.mine : null, decoy: null, decoyBy: [] };
  return s;
}
export function startBattle(s0, rng = Math.random) {
  const s = clone(s0);
  for (const p of s.players) if (!s.boards[p]) { const b = randomBoard(s.opts.size, s.opts.fleet, s.opts.mines, rng); s.boards[p] = { ships: canonShips(b.ships, s.opts.fleet), mine: b.mine, decoy: null, decoyBy: [] }; }
  s.phase = 'battle'; s.seq++;
  if (s.opts.firing === 'turn' && !s.alive[s.players[s.turn]]) s.turn = 0;
  if (s.opts.firing === 'turn') s.first = s.players[s.turn];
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
  if (kind !== 'shot') {
    if (!s.opts.specials) return 'Senjata spesial hanya di Mode Seru.'; if (!ATTACKS.includes(kind)) return 'Senjata tidak dikenal.';
    if (s.used[id]?.[kind]) return `${WEAPONS[kind]} sudah dipakai.`;
    if (!shipAfloat(s, id, POWER_SHIP[kind])) return `${shipName(POWER_SHIP[kind])} sudah tenggelam, jurusnya hilang.`;
  }
  if (kind === 'torp') { if (!Number.isInteger(shot.row) || shot.row < 0 || shot.row >= n) return 'Pilih baris.'; return null; }
  if (!Number.isInteger(shot.cell) || shot.cell < 0 || shot.cell >= n * n) return 'Pilih petak.';
  const mark = s.shots[shot.target][shot.cell];
  if (kind === 'shot' && mark && mark !== 'r') return 'Petak itu sudah ditembak.';
  return null;
}

function shipAt(board, cell) { return board.ships.find(sh => sh.cells.includes(cell)); }
const isSunk = (s, target, sh) => sh.cells.every(x => ['h', 's'].includes(s.shots[target][x]));
// kapal pemilik jurus masih mengapung? (papan tidak diketahui di HP pemain lain → biarkan host yang memutuskan)
export function shipAfloat(s, id, sid) { const b = s.boards?.[id]; if (!b) return true; const sh = b.ships.find(x => x.id === sid); return !!sh && !isSunk(s, id, sh); }
export const powerReady = (s, id, kind) => !!s.opts.specials && !s.used[id]?.[kind] && shipAfloat(s, id, POWER_SHIP[kind]);
export function area3(cell, n) { const [r, c] = rc(cell, n); const out = []; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (inBoard(r + dr, c + dc, n)) out.push(cellOf(r + dr, c + dc, n)); return out; }

// Satu tembakan (dipakai mode Giliran dan saat menyelesaikan ronde Serentak). credit: daftar penembak yang mendapat poin.
function fire(s, shooters, shot, rng, ev) {
  const t = shot.target; const board = s.boards[t]; const marks = s.shots[t]; const kind = shot.kind || 'shot';
  const e = { by: shooters, target: t, kind, cells: [], hits: 0, sunk: [], mine: false };
  if (kind === 'radar') {
    const [r, c] = rc(shot.cell, s.opts.size); let count = 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (inBoard(r + dr, c + dc, s.opts.size) && shipAt(board, cellOf(r + dr, c + dc, s.opts.size))) count++;
    for (const sh of shooters) s.radar[sh].push({ target: t, cell: shot.cell, count });
    s.scans = s.scans || {}; s.scans[t] = area3(shot.cell, s.opts.size); // area pindaian terakhir di papan t (diketahui pemiliknya)
    e.cell = shot.cell; ev.push(e); return; // jumlahnya rahasia penembak; lokasinya terlihat semua (pemilik papan bisa menggeser kapal)
  }
  let cells = cellsForShot(s, shot);
  if (kind === 'torp') { // berhenti di petak kapal pertama yang belum kena; petak yang dilewati terbuka sebagai meleset
    const stop = cells.findIndex(x => (shipAt(board, x) || board.decoy === x) && !['h', 's'].includes(marks[x])); // umpan ikut menghentikan torpedo
    cells = stop < 0 ? cells : cells.slice(0, stop + 1);
  }
  for (const x of cells) {
    if (marks[x] && marks[x] !== 'r') continue;
    const sh = shipAt(board, x);
    if (sh) {
      marks[x] = 'h'; e.hits++; e.cells.push(x); shooters.forEach(p => { s.points[p] += POINTS.hit; });
      if (isSunk(s, t, sh)) { sh.cells.forEach(y => { marks[y] = 's'; }); e.sunk.push(sh.size); shooters.forEach(p => { s.points[p] += sh.size; }); }
    } else if (board.decoy === x) { // umpan: terbaca "kena" (poinnya dikoreksi saat game selesai)
      marks[x] = 'h'; e.hits++; e.cells.push(x); board.decoyBy = board.decoyBy || []; shooters.forEach(p => { s.points[p] += POINTS.hit; if (!board.decoyBy.includes(p)) board.decoyBy.push(p); });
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
  // Keluarga, 2 pemain, giliran: bila penembak pertama menang lebih dulu, lawannya mendapat 1 tembakan penutup (jumlah tembakan jadi sama)
  if (s.last) s.alive[s.last] = s.boards[s.last].ships.some(sh => !isSunk(s, s.last, sh));
  else if (s.opts.mode === 'keluarga' && s.opts.firing === 'turn' && s.players.length === 2 && !s.teams && s.first) {
    const other = s.players.find(p => p !== s.first); if (s.alive[s.first] && !s.alive[other]) { s.last = other; s.alive[other] = true; s.skip[other] = false; s.log.push({ closing: other }); return; }
  }
  const alive = s.players.filter(p => s.alive[p]);
  if (s.teams) {
    const teamsAlive = [...new Set(alive.map(p => s.teams[p]))];
    if (teamsAlive.length === 1) { s.winners = s.players.filter(p => s.teams[p] === teamsAlive[0]); s.winner = s.winners.find(p => s.alive[p]); }
    else if (!teamsAlive.length) s.draw = true;
  } else if (alive.length === 1) { s.winner = alive[0]; s.winners = [alive[0]]; }
  else if (!alive.length) s.draw = true;
  if (s.winners) s.winners.forEach(p => { s.points[p] += POINTS.win; });
  if (s.winner || s.draw) {
    s.phase = 'over';
    for (const p of s.players) for (const q of s.boards[p]?.decoyBy || []) s.points[q] -= POINTS.hit; // umpan terbongkar: poin "kena" palsu dicabut
  }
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
    s.log = keepPowerLog(s); fire(s, [id], { ...shot, kind }, rng, s.log); finishCheck(s);
    if (s.phase !== 'over') nextTurn(s);
  } else s.pending[id] = { ...shot, kind };
  s.seq++; return s;
}
export function waitingFor(s) { return s.opts.firing === 'simul' && s.phase === 'battle' ? s.players.filter(p => s.alive[p] && !s.skip[p] && !s.pending[p]) : []; }

export function resolveRound(s0, rng = Math.random) {
  const s = clone(s0); s.log = keepPowerLog(s);
  const skipped = s.players.filter(p => s.alive[p] && s.skip[p]);
  // tembakan ke petak yang sama di ronde yang sama: semua penembaknya mendapat poin
  const groups = new Map();
  for (const p of s.players) { const sh = s.pending[p]; if (!sh) continue; const key = sh.kind === 'shot' ? `${sh.target}:${sh.cell}` : `${p}:${sh.kind}`; if (!groups.has(key)) groups.set(key, { shot: sh, by: [] }); groups.get(key).by.push(p); }
  skipped.forEach(p => { s.skip[p] = false; s.log.push({ skipped: p }); });
  for (const { shot, by } of groups.values()) fire(s, by, shot, rng, s.log);
  s.pending = {}; finishCheck(s); if (s.phase !== 'over') s.round++; s.seq++; return s;
}

// ---------- Jurus bertahan (Geser, Umpan): tidak menghabiskan giliran ----------
const powerTag = (s) => s.opts.firing === 'turn' ? 's' + s.seq : 'r' + s.round;
const keepPowerLog = (s) => (s.log || []).filter(e => e.power && e.at === powerTag(s));
export function movedCells(cells, dir, n) {
  const pts = [...cells].sort((a, b) => a - b).map(c => rc(c, n)); const horiz = pts.length < 2 || pts[0][0] === pts[1][0]; let out;
  if (dir === 'rot') { const k = Math.floor((pts.length - 1) / 2); const [pr, pc] = pts[k]; out = pts.map((_, i) => horiz ? [pr - k + i, pc] : [pr, pc - k + i]); }
  else { const d = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[dir]; if (!d) return null; out = pts.map(([r, c]) => [r + d[0], c + d[1]]); }
  if (out.some(([r, c]) => !inBoard(r, c, n))) return null;
  return out.map(([r, c]) => cellOf(r, c, n));
}
export function checkPower(s, id, pw) {
  if (!s.opts.specials) return 'Jurus hanya ada di Mode Seru.';
  const kind = pw?.kind; if (!DEFENSES.includes(kind)) return 'Jurus tidak dikenal.';
  if (!canAct(s, id)) return 'Belum giliranmu.';
  if (s.used[id]?.[kind]) return `${WEAPONS[kind]} sudah dipakai.`;
  const b = s.boards?.[id]; if (!b) return 'Armada belum disusun.';
  if (!shipAfloat(s, id, POWER_SHIP[kind])) return `${shipName(POWER_SHIP[kind])} sudah tenggelam, jurusnya hilang.`;
  const n = s.opts.size; const marks = s.shots[id] || {};
  if (kind === 'umpan') {
    const c = pw.cell; if (!Number.isInteger(c) || c < 0 || c >= n * n) return 'Pilih petak untuk umpan.';
    if (shipAt(b, c) || marks[c] || b.mine === c) return 'Umpan harus di petak kosong yang belum ditembak.';
    return null;
  }
  const sh = b.ships.find(x => x.id === pw.ship); if (!sh) return 'Pilih kapal yang mau digeser.';
  if (sh.cells.some(c => marks[c])) return 'Hanya kapal yang belum kena yang bisa digeser.';
  const cells = movedCells(sh.cells, pw.dir, n); if (!cells) return 'Kapal keluar papan.';
  if (cells.some(c => marks[c] || b.mine === c || b.decoy === c || b.ships.some(o => o !== sh && o.cells.includes(c)))) return 'Tujuan terhalang (kapal lain, ranjau, umpan, atau petak yang sudah ditembak).';
  return null;
}
export function usePower(s0, id, pw) {
  const err = checkPower(s0, id, pw); if (err) throw new Error(err);
  const s = clone(s0); const b = s.boards[id]; s.used[id][pw.kind] = true;
  if (pw.kind === 'umpan') b.decoy = pw.cell; else { const sh = b.ships.find(x => x.id === pw.ship); sh.cells = movedCells(sh.cells, pw.dir, s.opts.size); }
  s.log = [...(s.log || []), { power: pw.kind, by: [id], at: powerTag(s) }]; // diumumkan tanpa lokasi
  return s; // seq tidak berubah: tembakan yang dikirim sesudahnya tetap sah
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
const pick = (a, rng) => a[Math.floor(rng() * a.length)];
const N4 = [[0, 1], [0, -1], [1, 0], [-1, 0]];
export function botShot(s, id, level = 'normal', rng = Math.random) {
  const n = s.opts.size; const enemies = s.players.filter(p => isEnemy(s, id, p) && s.alive[p]);
  const free = (t) => Array.from({ length: n * n }, (_, i) => i).filter(i => !s.shots[t][i] || s.shots[t][i] === 'r');
  if (level === 'easy') { const t = pick(enemies, rng); return { target: t, kind: 'shot', cell: pick(free(t), rng) }; }
  // "kena" yang terkurung meleset di keempat sisinya pasti umpan (kapal terkecil 2 petak) → diabaikan
  const lone = (t, c) => { const [r, cc] = rc(c, n); return N4.every(([dr, dc]) => { const r2 = r + dr, c2 = cc + dc; if (!inBoard(r2, c2, n)) return true; const m = s.shots[t][cellOf(r2, c2, n)]; return m && !['h', 's', 'r'].includes(m); }); };
  const openHits = (t) => Object.entries(s.shots[t]).filter(([c, m]) => m === 'r' || (m === 'h' && !lone(t, +c))).map(([c]) => +c);
  let t = enemies.find(e => openHits(e).length) || pick(enemies, rng);
  const hits = openHits(t); const marks = s.shots[t];
  const unknown = (c) => !marks[c] || marks[c] === 'r';
  if (hits.length) {
    const rev = hits.find(c => marks[c] === 'r'); if (rev !== undefined) return { target: t, kind: 'shot', cell: rev };
    const h = hits.filter(c => marks[c] === 'h'); const cand = [];
    const line = h.length >= 2 ? (rc(h[0], n)[0] === rc(h[1], n)[0] ? 'h' : 'v') : null;
    for (const c of h) {
      const [r, cc] = rc(c, n);
      const dirs = line === 'h' ? [[0, 1], [0, -1]] : line === 'v' ? [[1, 0], [-1, 0]] : N4;
      for (const [dr, dc] of dirs) { const r2 = r + dr, c2 = cc + dc; if (inBoard(r2, c2, n) && unknown(cellOf(r2, c2, n))) cand.push(cellOf(r2, c2, n)); }
    }
    if (!cand.length && line) for (const c of h) { const [r, cc] = rc(c, n); for (const [dr, dc] of N4) { const r2 = r + dr, c2 = cc + dc; if (inBoard(r2, c2, n) && unknown(cellOf(r2, c2, n))) cand.push(cellOf(r2, c2, n)); } }
    if (cand.length) return { target: t, kind: 'shot', cell: pick(cand, rng) };
  }
  const ready = (k) => powerReady(s, id, k);
  // hasil radar sendiri: area yang jumlah kapalnya belum habis ditemukan
  for (const r of s.radar[id] || []) {
    if (!s.alive[r.target] || !isEnemy(s, id, r.target)) continue; const mk = s.shots[r.target]; const ar = area3(r.cell, n);
    const known = ar.filter(c => mk[c] === 'h' || mk[c] === 's').length; const unk = ar.filter(c => !mk[c] || mk[c] === 'r');
    if (r.count > known && unk.length) return { target: r.target, kind: 'shot', cell: pick(unk, rng) };
  }
  // berburu: petak pola papan catur yang belum disentuh (kapal boleh menempel, jadi tetangga kapal tenggelam tetap mungkin berisi kapal)
  const f = free(t); let pool = f.filter(c => { const [r, cc] = rc(c, n); return (r + cc) % 2 === 0; });
  if (!pool.length) pool = f;
  if (ready('radar') && rng() < 0.3) { // pindai area yang paling banyak petak belum diketahui
    const score = (c) => area3(c, n).filter(x => !marks[x]).length; const best = Math.max(...f.map(score));
    return { target: t, kind: 'radar', cell: pick(f.filter(c => score(c) === best), rng) };
  }
  if (ready('torp') && rng() < 0.15) {
    const rows = Array.from({ length: n }, (_, r) => r); const cnt = (r) => Array.from({ length: n }, (_, c) => cellOf(r, c, n)).filter(x => !marks[x]).length;
    const best = Math.max(...rows.map(cnt)); if (best >= 3) return { target: t, kind: 'torp', row: pick(rows.filter(r => cnt(r) === best), rng) };
  }
  const cell = pick(pool, rng);
  if (ready('bomb') && rng() < 0.25) return { target: t, kind: 'bomb', cell };
  return { target: t, kind: 'shot', cell };
}
// jurus bertahan bot: geser kapal yang belum kena keluar dari area yang baru dipindai radar lawan; pasang umpan di awal game
export function botPower(s, id, level = 'normal', rng = Math.random) {
  if (level === 'easy' || !s.opts.specials || !canAct(s, id) || !s.boards[id]) return null;
  const n = s.opts.size; const b = s.boards[id]; const marks = s.shots[id];
  if (powerReady(s, id, 'geser')) {
    const scanned = new Set(s.scans?.[id] || []);
    const inScan = (cells) => cells.filter(c => scanned.has(c)).length;
    const cand = b.ships.filter(sh => inScan(sh.cells) && !sh.cells.some(c => marks[c]));
    for (const sh of shuffle([...cand], rng)) for (const dir of shuffle(['up', 'down', 'left', 'right', 'rot'], rng)) {
      const pw = { kind: 'geser', ship: sh.id, dir }; if (checkPower(s, id, pw)) continue;
      if (inScan(movedCells(sh.cells, dir, n)) < inScan(sh.cells)) return pw;
    }
  }
  if (powerReady(s, id, 'umpan') && rng() < 0.3) {
    const cells = Array.from({ length: n * n }, (_, i) => i).filter(c => !shipAt(b, c) && !marks[c] && b.mine !== c);
    const par = cells.filter(c => { const [r, cc] = rc(c, n); return (r + cc) % 2 === 0; }); // petak yang biasa diburu lawan
    const pool = par.length ? par : cells; if (pool.length) return { kind: 'umpan', cell: pick(pool, rng) };
  }
  return null;
}
export function botMove(s, id, level = 'normal', rng = Math.random) {
  let x = s; const pw = botPower(x, id, level, rng); if (pw) x = usePower(x, id, pw);
  return shoot(x, id, botShot(x, id, level, rng), rng);
}

// ---------- tampilan publik & pemulihan data ----------
export function publicView(s) {
  return { phase: s.phase, players: s.players, opts: s.opts, teams: s.teams, shots: s.shots, alive: s.alive, points: s.points, used: s.used, skip: s.skip,
    turn: s.opts.firing === 'turn' ? cur(s) : null, round: s.round, submitted: Object.keys(s.pending || {}), placed: s.players.filter(p => !!s.boards[p]),
    winner: s.winner, winners: s.winners, draw: s.draw, log: s.log, seq: s.seq, scans: s.scans || {} };
}
export function normalizeState(s) {
  if (!s) return s;
  for (const k of ['boards', 'shots', 'alive', 'points', 'used', 'skip', 'radar', 'scans']) s[k] = s[k] || {};
  for (const p of s.players) {
    s.shots[p] = s.shots[p] || {}; s.used[p] = s.used[p] || {}; s.radar[p] = s.radar[p] || []; s.points[p] = s.points[p] || 0;
    s.alive[p] = s.alive[p] === undefined ? false : s.alive[p]; s.skip[p] = !!s.skip[p]; s.boards[p] = s.boards[p] || null;
    if (s.boards[p]) { s.boards[p].ships = s.boards[p].ships || []; if (s.boards[p].mine === undefined) s.boards[p].mine = null; if (s.boards[p].decoy === undefined) s.boards[p].decoy = null; s.boards[p].decoyBy = s.boards[p].decoyBy || []; }
  }
  s.pending = s.pending || {}; s.log = s.log || []; s.teams = s.teams || null; s.winner = s.winner || null; s.winners = s.winners || null; s.draw = !!s.draw;
  return s;
}
export function normalizePub(p) {
  if (!p) return p; const shots = p.shots || {}; for (const x of p.players) shots[x] = shots[x] || {};
  return { ...p, shots, alive: p.alive || {}, points: p.points || {}, used: p.used || {}, skip: p.skip || {}, submitted: p.submitted || [], placed: p.placed || [], log: p.log || [], teams: p.teams || null, winners: p.winners || null, scans: p.scans || {} };
}
