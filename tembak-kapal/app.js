// Tembak Kapal — tampilan + sambungan antar-HP + main solo melawan bot (tanpa internet).
// Pola sama dengan Kartu Kilat: HP host menjalankan mesin (hostonly.state), publik di game.pub, armada pribadi di secret/{uid}.

import { TS, MOCK } from '../js/db.js';
import { keepDetails } from '../js/keep-open.js';
import { getLang, setLang, L } from '../js/i18n.js';
import { sfx, buzz, onChange, animate, barButtons } from '../js/sfx.js';
import { makeTranslator } from '../js/tr.js';
import { EXACT, PATTERNS } from './en.js';
const TR = makeTranslator(EXACT, PATTERNS);
const confirmT = (m) => confirm(TR.tr(m));
import * as T from './engine.js';
import qrcode from '../js/qrcode.mjs';

const VERSION = '0.2.1';
const GAME = 'tk';
const app = document.getElementById('app');
const restoreDetails = keepDetails(app);
const HOST_STALE_MS = 30000, BOT_DELAY = 1200, PLACE_SEC = 90;
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('mwg_' + k); } catch {} },
};
const DEFAULT_SETTINGS = { mode: 'biasa', firing: 'auto', teams: false, bots: 0, botLevel: 'normal', turnSec: 30 };
const BOT_NAMES = ['Laksamana Bot', 'Kapten Bot', 'Nakhoda Bot'];
const MARK = { m: '·', h: '🔥', s: '☠️', x: '💥', r: '◎' };
const MARKCLS = { m: 'miss', h: 'hit', s: 'sunk', x: 'mine', r: 'rev' };
const LETTERS = 'ABCDEFGH';

let db = null, me = null, connectErr = null;
const S = { code: null, meta: null, settings: null, game: null, players: null, secret: null, hostonly: null, acts: null, group: null,
  connected: false, homeTab: null, showQR: false, showBoard: false, solo: null, soloCfg: { bots: 1, mode: 'biasa', level: 'normal' },
  place: null, target: null, cell: null, weapon: 'shot', sentKey: null, showReveal: false, pw: null };
let roomUnsubs = [], hostUnsubs = [], groupUnsub = null, busy = false, lastBuzz = '';
const proc = { shot: {}, place: {}, pw: {} };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = (p = '') => `rooms/${S.code}${p ? '/' + p : ''}`;
const isHost = () => !!(S.meta && S.meta.host === me);
const g = () => S.game || { status: 'lobby' };
const now = () => (db ? db.now() : Date.now());
const online = (p) => p && p.seen && now() - p.seen < 40000;
const hostStale = () => S.meta && S.meta.hostSeen && now() - S.meta.hostSeen > HOST_STALE_MS;
const isBot = (id) => typeof id === 'string' && id.startsWith('bot');
function toast(m, ms = 2600) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = TR.tr(m); document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function lobbyPlayers() { return Object.entries(S.players || {}).map(([uid, p]) => ({ uid, ...p })).sort((a, b) => (a.joined || 0) - (b.joined || 0)); }
const humanList = () => lobbyPlayers().filter(p => !(S.meta?.bandar && p.uid === S.meta.host));
function code(len = 4) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; return Array.from({ length: len }, () => A[Math.floor(Math.random() * A.length)]).join(''); }
const nameKey = (n) => (n || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30) || 'pemain';
const coord = (cell, n) => { const [r, c] = T.rc(cell, n); return `${LETTERS[c]}${r + 1}`; };

// ---------- mulai ----------
async function boot() {
  render();
  const q = (new URLSearchParams(location.search).get('room') || '').toUpperCase(); if (q && /^[A-Z]{4}$/.test(q)) S.joinCode = q;
  try {
    const { connect } = await import('../js/db.js');
    db = await Promise.race([connect(), new Promise((_, rej) => setTimeout(() => rej(new Error('waktu habis')), 12000))]);
    me = db.uid; db.onConnection((c) => { S.connected = c; safeRender(); });
    const saved = LS.get('tk_room'); if (saved && !(q && q !== saved)) await enterRoom(saved, true);
  } catch (e) { connectErr = e.code || e.message; }
  safeRender();
  setInterval(tick, 500); setInterval(heartbeat, 10000); setInterval(updateTimers, 250);
}
function safeRender() { try { render(); } catch (e) { console.error('tampilan', e); } }

// ---------- grup & room ----------
async function createGroup(name) {
  name = name.trim().slice(0, 30); if (!name) return toast('Isi nama grup dulu.');
  let id; for (let i = 0; i < 5; i++) { id = code(6); if (!(await db.get(`groups/${id}/name`))) break; }
  await db.set(`groups/${id}`, { name, created: TS }); LS.set('uc_group', { id, name }); toast(`Grup "${name}" dibuat. Kode grup: ${id}`, 4000); S.homeTab = null; render();
}
async function joinGroup(id) { id = id.trim().toUpperCase(); const name = await db.get(`groups/${id}/name`); if (!name) return toast('Kode grup tidak ditemukan.'); LS.set('uc_group', { id, name }); S.homeTab = null; render(); }
async function createRoom(bandar) {
  const name = (LS.get('name') || '').trim(); if (!name) return toast('Isi namamu dulu.');
  const grp = LS.get('uc_group'); let c = null;
  for (let i = 0; i < 8; i++) { const x = code(); const m = await db.get(`rooms/${x}/meta`).catch(() => ({ createdAt: Date.now() })); if (!m || (m.createdAt && now() - m.createdAt > 86400000)) { c = x; break; } }
  if (!c) return toast('Gagal membuat room, coba lagi.');
  const room = { meta: { host: me, hostSeen: TS, createdAt: TS, bandar: !!bandar, group: grp?.id || null, groupName: grp?.name || null, game: GAME, v: VERSION },
    settings: { ...DEFAULT_SETTINGS, ...(LS.get('tk_settings') || {}) }, game: { status: 'lobby', no: 0 }, players: bandar ? null : { [me]: { name, joined: TS, seen: TS } } };
  try { await db.set(`rooms/${c}`, room); } catch (e) { return toast('Gagal membuat room: ' + (e.code || e.message)); }
  await enterRoom(c);
}
async function joinRoom(c) {
  c = (c || '').trim().toUpperCase(); const name = (LS.get('name') || '').trim();
  if (!name) return toast('Isi namamu dulu.'); if (!/^[A-Z]{4}$/.test(c)) return toast('Kode room terdiri dari 4 huruf.');
  const meta = await db.get(`rooms/${c}/meta`).catch(() => null);
  if (!meta || now() - (meta.createdAt || 0) > 86400000) return toast('Room tidak ditemukan atau sudah kedaluwarsa.');
  if ((meta.game || 'uc') !== GAME) return toast('Kode ini untuk game lain. Buka game itu dari beranda.');
  const mine = await db.get(`rooms/${c}/players/${me}`);
  if (mine) await db.update(`rooms/${c}/players/${me}`, { name, seen: TS }); else await db.set(`rooms/${c}/players/${me}`, { name, joined: TS, seen: TS });
  await enterRoom(c);
}
async function enterRoom(c, resuming = false) {
  leaveListeners();
  const meta = await db.get(`rooms/${c}/meta`).catch(() => null);
  if (!meta || now() - (meta.createdAt || 0) > 86400000 || (meta.game || 'uc') !== GAME) { LS.del('tk_room'); if (!resuming) toast('Room tidak ditemukan.'); return; }
  const mine = await db.get(`rooms/${c}/players/${me}`).catch(() => null);
  if (!mine && meta.host !== me) { LS.del('tk_room'); return; }
  S.code = c; LS.set('tk_room', c); history.replaceState(null, '', location.pathname + (MOCK ? '?mock=1' : ''));
  const sub = (p, key) => roomUnsubs.push(db.listen(R(p), (v) => { S[key] = v; onState(); }, (e) => console.warn(p, e)));
  sub('meta', 'meta'); sub('settings', 'settings'); sub('game', 'game'); sub('players', 'players'); sub(`secret/${me}`, 'secret');
  heartbeat(); wakeLock();
}
function leaveListeners() {
  roomUnsubs.forEach(u => u()); roomUnsubs = []; hostUnsubs.forEach(u => u()); hostUnsubs = []; if (groupUnsub) { groupUnsub(); groupUnsub = null; }
  Object.assign(S, { code: null, meta: null, settings: null, game: null, players: null, secret: null, hostonly: null, acts: null, group: null, _hostListening: false, _groupId: null, _seenSelf: false, place: null });
}
async function leaveRoom() { if (!confirmT('Keluar dari room?')) return; try { if (g().status === 'lobby' && S.players?.[me]) await db.remove(R(`players/${me}`)); } catch {} LS.del('tk_room'); leaveListeners(); render(); }
function onState() {
  if (isHost() && !S._hostListening) { S._hostListening = true; hostUnsubs.push(db.listen(R('hostonly'), v => { S.hostonly = v; onState(); })); hostUnsubs.push(db.listen(R('acts'), v => { S.acts = v; onState(); })); }
  else if (!isHost() && S._hostListening) { S._hostListening = false; hostUnsubs.forEach(u => u()); hostUnsubs = []; S.hostonly = null; S.acts = null; }
  const gid = S.meta?.group || null;
  if (gid !== S._groupId) { if (groupUnsub) groupUnsub(); S._groupId = gid; S.group = null; groupUnsub = gid ? db.listen(`groups/${gid}`, v => { S.group = v; safeRender(); }) : null; }
  if (S.code && S.players && !S.players[me] && S.meta && S.meta.host !== me && g().status === 'lobby' && S._seenSelf) { LS.del('tk_room'); leaveListeners(); toast('Kamu dikeluarkan dari room.'); render(); return; }
  if (S.players?.[me]) S._seenSelf = true;
  const v = view(); if (v && v.status === 'battle') { const k = `${v.pub.seq}-${v.pub.turn}-${v.pub.round}`; if (k !== lastBuzz && T.canAct(asState(v), v.me)) { lastBuzz = k; try { navigator.vibrate?.(80); } catch {} } }
  safeRender(); direct();
}
function heartbeat() { if (!db || !S.code) return; if (isHost()) db.update(R('meta'), { hostSeen: TS }).catch(() => {}); if (S.players?.[me]) db.update(R(`players/${me}`), { seen: TS }).catch(() => {}); }
let tickN = 0;
function tick() {
  if (S.solo) { soloTick(); return; } if (!S.code) return; direct();
  const typing = document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName);
  if (++tickN % 4 === 0 && !typing) safeRender();
}
let lock = null;
async function wakeLock() { try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { wakeLock(); heartbeat(); } });
const act = (obj) => db.update(R(`acts/${me}`), obj).catch(e => toast('Gagal mengirim: ' + (e.code || e.message)));

// ---------- HOST ----------
const st0 = () => (S.hostonly?.state ? T.normalizeState(S.hostonly.state) : null);
function partnerOf(s, id) { return s.teams ? s.players.find(p => p !== id && s.teams[p] === s.teams[id]) : null; }
function secretOf(s, id, no) { const p = partnerOf(s, id); return { no, board: s.boards[id], partner: p ? s.boards[p] : null, radar: s.radar[id] || [] }; }

async function startGame(fromLobby) {
  if (busy) return; busy = true;
  try {
    const set = S.settings || DEFAULT_SETTINGS; const G = g(); let ids, nm, bots, teams = null;
    if (fromLobby || !G.order) {
      const hs = humanList(); bots = Array.from({ length: set.bots || 0 }, (_, i) => 'bot' + (i + 1));
      ids = T.shuffle([...hs.map(p => p.uid), ...bots]); nm = Object.fromEntries([...hs.map(p => [p.uid, p.name]), ...bots.map((b, i) => [b, '🤖 ' + BOT_NAMES[i]])]);
      if (ids.length < 2 || ids.length > 4) { toast('Butuh 2–4 pemain (termasuk bot).'); return; }
      if (set.teams) { if (!T.validTeams(ids.length)) { toast('Mode Tim butuh tepat 4 pemain (termasuk bot).'); return; } teams = Object.fromEntries(ids.map((id, i) => [id, i % 2])); }
    } else { ids = G.order; nm = G.names; bots = G.bots || []; teams = G.teamsMap || null; }
    const firing = set.firing === 'auto' ? T.defaultFiring(ids.length) : set.firing;
    let state = T.newGame(ids, { mode: set.mode, firing, turnSec: set.turnSec }, Math.random, teams);
    for (const b of bots) state = T.placeBoard(state, b, T.randomBoard(state.opts.size, state.opts.fleet, state.opts.mines));
    const no = (G.no || 0) + 1; const secret = {}; for (const id of ids) if (!isBot(id)) secret[id] = { no, board: null, partner: null, radar: [] };
    await db.update(R(), {
      hostonly: { no, state }, secret,
      game: { no, status: 'place', order: ids, names: nm, bots, teamsMap: teams, botLevel: set.botLevel, pub: T.publicView(state), endsAt: now() + PLACE_SEC * 1000,
        scores: fromLobby ? Object.fromEntries(ids.map(i => [i, 0])) : (G.scores || {}), result: null, reveal: null, lastMoveAt: now(), saved: null },
    });
  } catch (e) { toast('Gagal memulai: ' + (e.code || e.message)); console.error(e); }
  finally { busy = false; }
}
async function commit(prev, next) {
  const G = g(); const upd = { 'hostonly/state': next, 'game/pub': T.publicView(next), 'game/lastMoveAt': now() }; const t = now();
  if (next.phase === 'battle' && prev.phase === 'place') upd['game/status'] = 'battle';
  if (next.phase === 'battle' && (prev.phase === 'place' || (next.opts.firing === 'turn' ? T.cur(prev) !== T.cur(next) || prev.seq !== next.seq : prev.round !== next.round)))
    upd['game/endsAt'] = t + next.opts.turnSec * 1000;
  for (const p of next.players) {
    if (isBot(p)) continue;
    const a = JSON.stringify(secretOf(prev, p, G.no)), b = JSON.stringify(secretOf(next, p, G.no));
    if (a !== b || (prev.phase === 'place' && next.phase === 'battle')) upd[`secret/${p}`] = secretOf(next, p, G.no);
  }
  if (next.phase === 'over' && prev.phase !== 'over') {
    const scores = { ...(G.scores || {}) }; for (const p of next.players) scores[p] = (scores[p] || 0) + (next.points[p] || 0);
    upd['game/status'] = 'over'; upd['game/scores'] = scores; upd['game/saved'] = false; upd['game/endsAt'] = null;
    upd['game/result'] = { winner: next.winner, winners: next.winners, draw: next.draw, points: next.points };
    upd['game/reveal'] = Object.fromEntries(next.players.map(p => [p, next.boards[p]]));
  }
  await db.update(R(), upd);
}
async function apply(fn) { const s = st0(); if (!s) return false; let n; try { n = fn(s); } catch (e) { console.warn('ditolak', e.message); return false; } if (!n || n === s) return false; await commit(s, n); return true; }
async function saveResults() {
  const G = g(); const r = G.result;
  const rows = (G.order || []).filter(p => !isBot(p)).map(p => ({ key: nameKey(G.names[p]), name: G.names[p], win: (r.winners || []).includes(p), pts: r.points?.[p] || 0 }));
  if (S.meta.group && rows.length) await db.transaction(`groups/${S.meta.group}/tk/players`, (cur) => { cur = cur || {}; for (const x of rows) { const p = cur[x.key] || { name: x.name, games: 0, wins: 0, pts: 0 }; p.name = x.name; p.games++; if (x.win) p.wins++; p.pts += x.pts; cur[x.key] = p; } return cur; });
  await db.update(R('game'), { saved: true });
}
async function direct() {
  if (!db || !S.code || !isHost() || busy) return;
  const G = g(); const s = st0();
  if (G.status === 'over' && G.saved === false) { busy = true; try { await saveResults(); } finally { busy = false; } return; }
  if (!['place', 'battle'].includes(G.status) || !s || S.hostonly.no !== G.no) return;
  busy = true;
  try {
    const t = now(); const acts = S.acts || {};
    if (s.phase === 'place') {
      for (const p of s.players) {
        if (isBot(p) || s.boards[p]) continue; const a = acts[p]?.place;
        if (a && a.no === G.no && proc.place[p] !== `${G.no}-${a.t}`) { proc.place[p] = `${G.no}-${a.t}`; if (await apply(x => T.placeBoard(x, p, a.board))) return; }
      }
      if (s.players.every(p => s.boards[p]) || (G.endsAt && t > G.endsAt + 500)) await apply(x => T.startBattle(x));
      return;
    }
    if (s.phase !== 'battle') return;
    const level = G.botLevel || 'normal';
    for (const p of s.players) for (const k of T.DEFENSES) { // jurus bertahan (tidak menghabiskan giliran) diproses sebelum tembakan
      if (isBot(p)) continue; const a = acts[p]?.['pw_' + k]; const key = `${G.no}-${k}`;
      if (a && a.no === G.no && proc.pw[p + k] !== key) { proc.pw[p + k] = key; if (await apply(x => T.usePower(x, p, a.power))) return; }
    }
    if (s.opts.firing === 'turn') {
      const cur = T.cur(s);
      if (isBot(cur)) { if (t - (G.lastMoveAt || 0) > BOT_DELAY) await apply(x => T.botMove(x, cur, level)); }
      else { const a = acts[cur]?.shot; if (a && a.key === `${G.no}-${s.seq}` && proc.shot[cur] !== a.key) { proc.shot[cur] = a.key; if (await apply(x => T.shoot(x, cur, a.shot))) return; } }
    } else {
      const key = `${G.no}-r${s.round}`;
      for (const p of T.waitingFor(s)) {
        if (isBot(p)) { if (await apply(x => T.botMove(x, p, level))) return; continue; }
        const a = acts[p]?.shot; if (a && a.key === key && proc.shot[p] !== key) { proc.shot[p] = key; if (await apply(x => T.shoot(x, p, a.shot))) return; }
      }
      if (!T.waitingFor(s).length) { await apply(x => T.resolveRound(x)); return; }
    }
    if (G.endsAt && t > G.endsAt + 500) await apply(x => T.timeout(x));
  } catch (e) { console.error('host', e); }
  finally { busy = false; }
}
async function hostAction(a) {
  if (a === 'again') return startGame(false);
  if (a === 'lobby') return db.update(R('game'), { status: 'lobby' });
  if (a === 'end' && confirmT('Akhiri game ini tanpa pemenang?')) return db.update(R('game'), { status: 'lobby' });
}
async function takeOver() { try { await db.update(R('meta'), { host: me, hostSeen: TS }); toast('Kamu sekarang host.'); } catch (e) { toast('Belum bisa mengambil alih: ' + (e.code || e.message)); } }

// ---------- SOLO ----------
function soloStart() {
  const c = S.soloCfg; const bots = Array.from({ length: c.bots }, (_, i) => 'bot' + (i + 1));
  const ids = T.shuffle(['me', ...bots]); const nm = Object.fromEntries([['me', LS.get('name') || 'Kamu'], ...bots.map((b, i) => [b, '🤖 ' + BOT_NAMES[i]])]);
  let state = T.newGame(ids, { mode: c.mode, firing: T.defaultFiring(ids.length), turnSec: 9999 });
  for (const b of bots) state = T.placeBoard(state, b, T.randomBoard(state.opts.size, state.opts.fleet, state.opts.mines));
  const prev = S.solo; S.solo = { state, names: nm, bots, level: c.level, lastMoveAt: Date.now(), scores: prev?.scores && prev.ids?.length === ids.length ? prev.scores : Object.fromEntries(ids.map(i => [i, 0])), ids };
  S.place = null; S.target = null; S.cell = null; S.weapon = 'shot'; S.pw = null; render();
}
function soloApply(fn) {
  const so = S.solo; let n; try { n = fn(so.state); } catch (e) { toast(e.message); return false; }
  const prev = so.state; so.state = n; so.lastMoveAt = Date.now();
  if (n.phase === 'over' && prev.phase !== 'over') for (const p of n.players) so.scores[p] = (so.scores[p] || 0) + (n.points[p] || 0);
  safeRender(); return true;
}
function soloTick() {
  const so = S.solo; const s = so.state; if (s.phase !== 'battle') return;
  if (s.opts.firing === 'turn') { const cur = T.cur(s); if (cur !== 'me' && Date.now() - so.lastMoveAt > BOT_DELAY) soloApply(x => T.botMove(x, cur, so.level)); }
  else {
    const w = T.waitingFor(s); const bots = w.filter(isBot);
    if (bots.length) soloApply(x => { let y = x; for (const b of bots) y = T.botMove(y, b, so.level); return y; });
    else if (!w.length && Date.now() - so.lastMoveAt > 600) soloApply(x => T.resolveRound(x));
  }
}

// ---------- VIEW ----------
function view() {
  if (S.solo) {
    const so = S.solo; const s = so.state; const p = partnerOf(s, 'me');
    return { solo: true, me: 'me', status: s.phase, pub: T.publicView(s), board: s.boards.me, partner: p ? s.boards[p] : null, radar: s.radar.me || [],
      names: so.names, scores: so.scores, endsAt: null, reveal: s.phase === 'over' ? s.boards : null, result: s.phase === 'over' ? { winner: s.winner, winners: s.winners, draw: s.draw, points: s.points } : null };
  }
  const G = g(); if (!G.pub) return null; const sec = S.secret && S.secret.no === G.no ? S.secret : null;
  return { solo: false, me, status: G.status === 'lobby' ? 'lobby' : G.status, pub: T.normalizePub(G.pub), board: sec?.board || null, partner: sec?.partner || null, radar: sec?.radar || [],
    names: G.names || {}, scores: G.scores || {}, endsAt: G.endsAt, reveal: G.reveal, result: G.result };
}
function asState(v) { // keadaan minimal untuk memeriksa tembakan di HP sendiri
  const p = v.pub; return { phase: p.phase, players: p.players, opts: p.opts, teams: p.teams, shots: p.shots, alive: p.alive, used: p.used, skip: p.skip, boards: v.board ? { [v.me]: v.board } : {},
    pending: Object.fromEntries((p.submitted || []).map(x => [x, true])), winner: p.winner, draw: p.draw, turn: p.turn ? p.players.indexOf(p.turn) : 0 };
}
async function sendPlace(board) {
  const v = view(); const err = T.validateBoard(board, v.pub.opts.size, v.pub.opts.fleet, v.pub.opts.mines); if (err) return toast(err);
  if (v.solo) { soloApply(s => { let x = T.placeBoard(s, 'me', board); return x.players.every(p => x.boards[p]) ? T.startBattle(x) : x; }); return; }
  S.placeSent = g().no; render(); await act({ place: { no: g().no, board, t: Date.now() } });
}
async function sendShot() {
  const v = view(); const p = v.pub; const shot = { target: S.target, kind: S.weapon };
  if (S.weapon === 'torp') shot.row = S.cell == null ? null : T.rc(S.cell, p.opts.size)[0]; else shot.cell = S.cell;
  const err = T.checkShot(asState(v), v.me, shot); if (err) return toast(err);
  S.cell = null; S.weapon = 'shot'; S.pw = null;
  if (v.solo) return soloApply(s => T.shoot(s, 'me', shot));
  const key = p.opts.firing === 'turn' ? `${g().no}-${p.seq}` : `${g().no}-r${p.round}`; S.sentKey = key; render();
  await act({ shot: { key, shot } });
}

async function sendPower(pw) {
  const v = view(); const err = T.checkPower(asState(v), v.me, pw); if (err) return toast(err);
  S.pw = null;
  if (v.solo) return soloApply(s => T.usePower(s, 'me', pw));
  render(); await act({ ['pw_' + pw.kind]: { no: g().no, power: pw, t: Date.now() } });
  toast(pw.kind === 'geser' ? '🧭 Kapal digeser.' : '🎭 Umpan terpasang.');
}

// ---------- TAMPILAN ----------
// ---------- suara & gerak ----------
function fx() {
  const v = S.solo || (S.code && S.game) ? view() : null; const p = v?.pub; if (!p || v.status === 'lobby' || v.status === 'place') return; const id = S.solo ? 'solo' : S.code; const shots = (p.log || []).filter(e => e.by && !e.power); const total = Object.values(p.shots || {}).reduce((a, m) => a + Object.keys(m || {}).length, 0);
  onChange('tk' + id, `${total}|${(p.log || []).length}|${p.turn}|${p.round}`, 620, (at) => {
    if (v.status !== 'battle') return; const gs = app.querySelectorAll('.bgrid');
    for (const e of shots) { const G2 = e.target === S.target ? gs[0] : e.target === v.me && v.board ? gs[1] : null; if (!G2) continue; for (const c of e.cells || []) animate(G2.children[c], [{ transform: 'scale(.2)', filter: 'brightness(3)' }, { transform: 'scale(1.35)', filter: 'brightness(1.8)', offset: 0.45 }, { transform: 'scale(1)', filter: 'none' }], 600, at); }
  }, () => {
    if (!shots.length) return sfx('draw'); if (shots.every(e => e.kind === 'radar')) return sfx('radar'); sfx('launch', 0.7);
    const hit = shots.some(e => e.hits || e.mine), sunk = shots.some(e => e.sunk?.length); setTimeout(() => { sfx(sunk ? 'sunk' : hit ? 'boom' : 'splash'); if (shots.some(e => e.target === v.me && e.hits)) buzz(90); }, 170);
  });
  onChange('tkw' + id, v.status, 0, null, () => { if (v.status === 'over') setTimeout(() => sfx(v.result?.draw ? 'gong' : (v.result?.winners || [v.result?.winner]).includes(v.me) ? 'win' : 'lose'), 900); });
  if (!S.solo) onChange('tkt' + id, String(p.turn), 0, null, () => { if (p.turn === v.me && v.status === 'battle') setTimeout(() => sfx('turn'), 900); });
}
function render() {
  const keep = document.activeElement && document.activeElement.id ? { id: document.activeElement.id, v: document.activeElement.value } : null;
  let html;
  if (S.solo) html = `<div class="wrap">${topBar()}${viewGame(view())}</div>`;
  else if (!S.code) html = viewHome();
  else if (!S.meta || !S.game) html = '<div class="wrap"><p class="muted center" style="margin-top:40vh">Memuat room…</p></div>';
  else html = viewRoom();
  app.innerHTML = html; TR.apply(app); restoreDetails();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); } }
  updateTimers();
  try { fx(); } catch (e) { console.warn('fx', e); }
}
function topBar() {
  return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">← Game</a><span class="brand">🚢 Tembak Kapal</span>
    <span class="right">${barButtons()}${S.code ? '<button class="btn sm ghost" data-a="leave">Keluar</button>' : S.solo ? '<button class="btn sm ghost" data-a="soloquit">Selesai</button>' : ''}</span></div>`;
}
function rulesCard() {
  return `<details class="card"><summary><b>${L('Cara main singkat', 'Quick rules')}</b></summary><div class="small" style="margin-top:8px" data-notr>${L(`
    <p>1. Susun armadamu di papan rahasia (kapal lurus; boleh menempel kapal lain, asal tidak menumpuk).</p>
    <p>2. Tembak petak di papan lawan: · meleset, 🔥 kena, ☠️ tenggelam. Armada terakhir yang tersisa menang.</p>
    <p>3. <b>2 pemain:</b> bergiliran. <b>3–4 pemain:</b> Serentak, semua memilih tembakan lalu dibuka bersamaan. Mode Keluarga 2 pemain: kalau penembak pertama menang lebih dulu, lawannya mendapat 1 tembakan penutup.</p>
    <p>4. <b>Mode Seru, jurus per kapal</b> (tiap jurus sekali per game, hilang kalau kapalnya tenggelam): Kapal Induk 📡 Radar (jumlah petak kapal di area 3×3; pemilik papan melihat area yang dipindai), Kapal Perang 💣 Bom Silang (5 petak), Kapal Selam 🚀 Torpedo (sepanjang baris sampai kapal pertama). Ketiganya menggantikan tembakan. Jurus bertahan dipakai sebelum menembak, tanpa menghabiskan giliran: Kapal Patroli 🧭 Geser (pindahkan 1 kapal yang belum kena 1 petak, atau putar), Sekoci 🎭 Umpan (1 petak kosong terbaca "kena"; radar tidak tertipu; terbongkar dan poinnya dicabut di akhir game). Plus 💥 ranjau tersembunyi: penembaknya kehilangan tembakan berikutnya dan satu petak kapalnya terbongkar.</p>
    <p>5. Poin: kena +1, tenggelam + ukuran kapal, menang +10.</p>`, `
    <p>1. Place your fleet on your secret board (ships are straight; they may touch each other but not overlap).</p>
    <p>2. Fire at squares on a rival's board: · miss, 🔥 hit, ☠️ sunk. The last fleet afloat wins.</p>
    <p>3. <b>2 players:</b> take turns. <b>3–4 players:</b> Simultaneous: everyone picks a shot, then all shots are revealed together. Family mode with 2 players: if the first shooter wins first, the rival gets 1 closing shot.</p>
    <p>4. <b>Wild mode, one power per ship</b> (each once per game, lost if that ship sinks): Carrier 📡 Radar (counts ship squares in a 3×3 area; the board owner sees which area was scanned), Battleship 💣 Cross Bomb (5 squares), Submarine 🚀 Torpedo (runs along a row until the first ship). These three replace your shot. Defensive powers are used before you fire and do not cost your turn: Patrol Boat 🧭 Shift (move one undamaged ship 1 square, or rotate it), Dinghy 🎭 Decoy (one empty square reads as "hit"; radar is not fooled; revealed and its point removed at the end). Plus a 💥 hidden mine: whoever hits it loses their next shot and one square of their own fleet is revealed.</p>
    <p>5. Points: hit +1, sink + ship size, win +10.</p>`)}</div></details>`;
}
function viewHome() {
  const name = LS.get('name') || ''; const grp = LS.get('uc_group'); const c = S.soloCfg; const ok = !!db;
  return `<div class="wrap">${topBar()}<div class="stack">
    <div class="card center"><div style="font-size:44px">🚢💥</div><h1>Tembak Kapal</h1><p class="muted small">Susun armada rahasia di HP-mu, tenggelamkan armada lawan! 2–4 pemain, bisa ditemani bot, atau main solo tanpa internet.</p></div>
    ${MOCK ? '<div class="banner warn">Mode uji: tidak tersambung internet, hanya untuk pengujian.</div>' : ''}
    ${!ok ? `<div class="banner ${connectErr ? 'bad' : 'warn'}">${connectErr ? 'Tidak tersambung ke server. Main bersama butuh internet; main solo tetap bisa.' : 'Menyambung ke server…'}</div>` : ''}
    <div class="card"><label for="nm">Namamu</label><input id="nm" maxlength="20" placeholder="contoh: Marcus" value="${esc(name)}" autocomplete="nickname"></div>
    <div class="card stack"><h2>🤖 Main solo vs bot</h2>
      <div class="row"><span class="grow">Jumlah bot</span><div class="stepper"><button data-a="sbots" data-v="-1">−</button><span>${c.bots}</span><button data-a="sbots" data-v="1">+</button></div></div>
      <div class="grid3">${Object.entries(T.MODES).map(([k, m]) => `<button class="choice ${c.mode === k ? 'sel' : ''}" data-a="smode" data-v="${k}">${m.name}</button>`).join('')}</div>
      <div class="grid2"><button class="choice ${c.level === 'easy' ? 'sel' : ''}" data-a="slevel" data-v="easy">Bot Mudah</button><button class="choice ${c.level === 'normal' ? 'sel' : ''}" data-a="slevel" data-v="normal">Bot Normal</button></div>
      <button class="btn gold" data-a="solo">Mulai main solo</button></div>
    <div class="card"><div class="row"><div class="grow"><div class="small muted">Grup (untuk peringkat)</div><div class="big" style="font-size:18px">${grp ? esc(grp.name) + ` <span class="badge">${esc(grp.id)}</span>` : 'Tanpa grup'}</div></div>
      <button class="btn sm" data-a="tab" data-v="group" ${ok ? '' : 'disabled'}>Ubah</button></div>
      ${S.homeTab === 'group' ? `<div class="hr"></div><div class="stack"><div><label for="gname">Buat grup baru</label><div class="row"><input id="gname" class="grow" maxlength="30"><button class="btn sm primary" data-a="gcreate">Buat</button></div></div>
        <div><label for="gcode">Atau masuk grup dengan kode</label><div class="row"><input id="gcode" class="grow" maxlength="6" style="text-transform:uppercase"><button class="btn sm" data-a="gjoin">Masuk</button></div></div>
        ${grp ? '<button class="btn ghost sm" data-a="gnone">Main tanpa grup</button>' : ''}</div>` : ''}</div>
    <div class="card stack"><h2>👥 Main bersama</h2><button class="btn primary" data-a="create" ${ok ? '' : 'disabled'}>Buat room</button>
      <label class="toggle"><span><b>Saya jadi Bandar</b><br><span class="small muted">HP ini hanya menjadi layar laporan, tidak ikut main.</span></span><input type="checkbox" id="bandar"></label>
      <div class="row"><input id="jc" class="grow code" style="font-size:24px;letter-spacing:6px;min-height:56px" maxlength="4" placeholder="KODE" value="${esc(S.joinCode || '')}" autocapitalize="characters">
      <button class="btn gold sm" style="min-height:56px" data-a="join" ${ok ? '' : 'disabled'}>Gabung</button></div></div>
    ${rulesCard()}<p class="small muted center">v${VERSION}</p></div></div>`;
}
function viewRoom() {
  const G = g(); const b = [];
  if (!S.connected) b.push('<div class="banner bad">Koneksi terputus. Mencoba menyambung…</div>');
  if (!isHost() && hostStale() && S.players?.[me]) b.push('<div class="banner warn">Host tidak aktif lebih dari 30 detik. <button class="btn sm gold" data-a="takeover" style="margin-top:8px">Jadi host</button></div>');
  let body;
  if (G.status === 'lobby') body = viewLobby();
  else { const v = view(); body = !v ? '<div class="card muted">Memuat…</div>' : (!v.pub.players.includes(me) && !(isHost() && S.meta.bandar)) ? '<div class="card center"><h2>Game sedang berjalan</h2><p class="muted">Kamu ikut di game berikutnya.</p></div>' : viewGame(v); }
  return `<div class="wrap">${topBar()}${b.join('')}${body}</div>${isHost() ? hostBar() : ''}`;
}
function qrSvg(t) { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
const joinUrl = () => `${location.origin}${location.pathname}?room=${S.code}${MOCK ? '&mock=1' : ''}`;
function viewLobby() {
  const st = S.settings || DEFAULT_SETTINGS; const ps = lobbyPlayers(); const host = isHost(); const total = humanList().length + (st.bots || 0);
  const teamOk = !st.teams || T.validTeams(total); const ok = total >= 2 && total <= 4 && teamOk;
  const firing = st.firing === 'auto' ? T.defaultFiring(total) : st.firing;
  return `<div class="stack">
    <div class="card center"><div class="small muted">Kode room</div><div class="code">${esc(S.code)}</div>
      ${S.meta.groupName ? `<div class="small muted">Grup: <b>${esc(S.meta.groupName)}</b></div>` : '<div class="small muted">Tanpa grup</div>'}${S.meta.bandar ? '<div style="margin-top:6px"><span class="badge gold">Mode Bandar</span></div>' : ''}
      <div class="row" style="margin-top:10px"><button class="btn sm grow" data-a="qr">${S.showQR ? 'Tutup QR' : 'Tampilkan QR'}</button><button class="btn sm grow" data-a="share">Bagikan link</button></div>
      ${S.showQR ? `<div class="qr" style="margin-top:12px">${qrSvg(joinUrl())}</div>` : ''}</div>
    <div class="card"><div class="row"><h2 class="grow">Pemain (${total}/4)</h2>${ok ? '<span class="pill on">siap</span>' : `<span class="pill warn">${!teamOk ? 'Tim: tepat 4' : total < 2 ? 'min. 2' : 'maks. 4'}</span>`}</div>
      <ul class="list">${ps.map(p => `<li><span class="dot ${online(p) ? 'on' : 'off'}"></span><span class="grow">${esc(p.name)}${p.uid === me ? ' <span class="badge">kamu</span>' : ''}${p.uid === S.meta.host ? ' <span class="badge gold">host</span>' : ''}</span>
        ${host && p.uid !== me ? `<button class="btn sm ghost" data-a="kick" data-v="${p.uid}">Keluarkan</button>` : ''}</li>`).join('')}
        ${Array.from({ length: st.bots || 0 }, (_, i) => `<li><span class="grow">🤖 ${BOT_NAMES[i]}</span><span class="badge">bot</span></li>`).join('')}</ul></div>
    <div class="card"><h2>Pengaturan</h2>${host ? `<div class="stack">
      <div><label>Mode</label><div class="grid3">${Object.entries(T.MODES).map(([k, m]) => `<button class="choice ${st.mode === k ? 'sel' : ''}" data-a="mode" data-v="${k}">${m.name}</button>`).join('')}</div>
        <p class="small muted" style="margin-top:6px">${{ keluarga: 'Papan 6×6, 3 kapal.', biasa: 'Papan 8×8, 5 kapal.', seru: 'Papan 8×8, 5 kapal; tiap kapal punya 1 jurus (Radar, Bom Silang, Torpedo, Geser, Umpan) + ranjau.' }[st.mode]}</p></div>
      <div><label>Cara menembak</label><div class="grid3">${[['auto', 'Otomatis'], ['turn', 'Giliran'], ['simul', 'Serentak']].map(([k, l]) => `<button class="choice ${st.firing === k ? 'sel' : ''}" data-a="firing" data-v="${k}">${l}</button>`).join('')}</div>
        <p class="small muted" style="margin-top:6px">Sekarang: <b>${firing === 'turn' ? 'Giliran' : 'Serentak'}</b>${st.firing === 'auto' ? ' (2 pemain Giliran, 3–4 Serentak)' : ''}</p></div>
      <div class="row"><span class="grow">🤖 Bot</span><div class="stepper"><button data-a="bots" data-v="-1">−</button><span>${st.bots || 0}</span><button data-a="bots" data-v="1">+</button></div></div>
      ${st.bots ? `<div class="grid2"><button class="choice ${st.botLevel === 'easy' ? 'sel' : ''}" data-a="blevel" data-v="easy">Bot Mudah</button><button class="choice ${st.botLevel !== 'easy' ? 'sel' : ''}" data-a="blevel" data-v="normal">Bot Normal</button></div>` : ''}
      <label class="toggle"><span><b>Mode Tim 2 lawan 2</b><br><span class="small muted">Tepat 4 pemain (termasuk bot); rekan saling melihat armada.</span></span><input type="checkbox" data-a="teams" ${st.teams ? 'checked' : ''}></label>
      <div><label for="ts">Waktu per tembakan (dtk)</label><input id="ts" type="number" inputmode="numeric" min="10" max="120" value="${st.turnSec}" data-set="turnSec"></div>
      <button class="btn primary" data-a="start" ${ok ? '' : 'disabled'}>Mulai</button></div>`
      : `<p>Mode: <b>${T.MODES[st.mode].name}</b> · ${firing === 'turn' ? 'Giliran' : 'Serentak'}${st.teams ? ' · Tim' : ''}${st.bots ? ` · ${st.bots} bot` : ''}</p><p class="small muted">Hanya host yang bisa mengubah.</p>`}</div>
    ${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? 'Tutup peringkat' : 'Lihat peringkat grup'}</button>${S.showBoard ? viewBoard() : ''}` : ''}
    ${host ? '' : '<p class="center muted">Menunggu host memulai…</p>'}${rulesCard()}</div>`;
}
function viewBoard() {
  const ps = Object.values(S.group?.tk?.players || {}).sort((a, b) => b.pts - a.pts);
  if (!ps.length) return '<div class="card muted">Belum ada game Tembak Kapal tercatat di grup ini.</div>';
  return `<div class="card"><h2>Peringkat Tembak Kapal</h2><table class="t"><tr><th>#</th><th>Nama</th><th class="n">Main</th><th class="n">Menang</th><th class="n">Poin</th></tr>
    ${ps.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td class="n">${p.games}</td><td class="n">${p.wins}</td><td class="n"><b>${p.pts}</b></td></tr>`).join('')}</table></div>`;
}

function gridHtml(n, cellFn, small = false) {
  let h = `<div class="bgrid ${small ? 'small' : ''}" style="grid-template-columns:repeat(${n},1fr)">`;
  for (let i = 0; i < n * n; i++) { const [cls, txt, attrs] = cellFn(i); h += `<div class="bcell ${cls}" ${attrs || ''}>${txt || ''}</div>`; }
  return h + '</div>';
}
function viewGame(v) {
  const nm = (id) => TR.tr(v.names[id] || id) + (id === v.me ? L(' (kamu)', ' (you)') : '');
  if (v.status === 'place') return viewPlace(v, nm);
  if (v.status === 'over') return viewOver(v, nm);
  return viewBattle(v, nm);
}
// ----- susun armada -----
function ensurePlace(v) {
  const no = v.solo ? 'solo' : g().no;
  if (!S.place || S.place.no !== no) S.place = { no, ships: [], sel: 0, vertical: false, mineMode: false, mine: null };
  return S.place;
}
function viewPlace(v, nm) {
  const p = v.pub; const o = p.opts; const n = o.size; const names = T.SHIP_NAMES[n];
  const done = !v.solo && (v.board || S.placeSent === g().no || p.placed.includes(v.me));
  const spectator = !p.players.includes(v.me);
  const waiting = `<p class="center small muted">${p.placed.length}/${p.players.length} armada siap</p>${v.endsAt ? `<div class="timer" data-ends="${v.endsAt}" style="font-size:28px">--</div>` : ''}`;
  if (spectator) return `<div class="card center"><h2>Pemain sedang menyusun armada</h2>${waiting}</div>`;
  if (done) return `<div class="card center stack"><h2>✅ Armadamu siap</h2><p class="muted">Menunggu pemain lain…</p>${waiting}</div>${v.board ? `<div class="card">${gridHtml(n, i => [v.board.ships.some(s => s.cells.includes(i)) ? 'ship' : '', v.board.mine === i ? '💥' : ''], true)}</div>` : ''}`;
  const P = ensurePlace(v); const occ = new Map(); P.ships.forEach(s => s.cells.forEach(c => occ.set(c, s.id)));
  const board = { ships: P.ships, mine: P.mine }; const err = T.validateBoard(board, n, o.fleet, o.mines);
  return `<div class="card stack"><h2>⚓ Susun armadamu</h2>
    <p class="small muted">${P.mineMode ? 'Ketuk petak kosong untuk menaruh ranjau 💥.' : 'Pilih kapal, lalu ketuk petak awal (kapal memanjang ke kanan/bawah). Ketuk kapal yang sudah ditaruh untuk mengangkatnya.'}</p>
    <div class="shipchips">${o.fleet.map((len, i) => { const placed = P.ships.some(s => s.id === 's' + i); return `<button class="shipchip ${P.sel === i && !P.mineMode ? 'sel' : ''} ${placed ? 'done' : ''}" data-a="psel" data-v="${i}">${placed ? '✓ ' : ''}${names[i]} (${len})</button>`; }).join('')}
      ${o.mines ? `<button class="shipchip ${P.mineMode ? 'sel' : ''} ${P.mine != null ? 'done' : ''}" data-a="pmine">${P.mine != null ? '✓ ' : ''}💥 Ranjau</button>` : ''}</div>
    ${gridHtml(n, i => [occ.has(i) ? 'ship' : '', P.mine === i ? '💥' : '', `data-a="pcell" data-v="${i}"`])}
    <div class="grid3"><button class="btn sm" data-a="prot">${P.vertical ? '↕ Tegak' : '↔ Datar'}</button><button class="btn sm" data-a="prand">🎲 Acak</button><button class="btn sm ghost" data-a="pclear">Kosongkan</button></div>
    ${err && P.ships.length === o.fleet.length ? `<div class="banner warn">${esc(err)}</div>` : ''}
    <button class="btn primary" data-a="pready" ${err ? 'disabled' : ''}>Siap!</button>${v.solo ? '' : waiting}</div>`;
}
function placeTap(i) {
  const v = view(); const o = v.pub.opts; const n = o.size; const P = ensurePlace(v);
  const hit = P.ships.find(s => s.cells.includes(i));
  if (P.mineMode) { if (hit) return toast('Ranjau harus di petak kosong.'); P.mine = i; P.mineMode = false; return render(); }
  if (hit) { P.ships = P.ships.filter(s => s !== hit); P.sel = +hit.id.slice(1); return render(); }
  const len = o.fleet[P.sel]; const [r, c] = T.rc(i, n); const cells = T.shipCells(r, c, len, P.vertical, n);
  if (!cells) return toast('Kapal keluar papan. Coba putar arah atau geser.');
  const others = P.ships.filter(s => s.id !== 's' + P.sel).flatMap(s => s.cells);
  if (cells.some(x => others.includes(x))) return toast('Kapal tidak boleh menumpuk di atas kapal lain.'); // menempel boleh
  if (P.mine != null && cells.includes(P.mine)) P.mine = null;
  P.ships = [...P.ships.filter(s => s.id !== 's' + P.sel), { id: 's' + P.sel, size: len, cells }];
  const next = o.fleet.findIndex((_, k) => !P.ships.some(s => s.id === 's' + k)); if (next >= 0) P.sel = next; else if (o.mines && P.mine == null) P.mineMode = true;
  render();
}
// ----- pertempuran -----
function logText(e, nm, n = 8) {
  if (e.closing) return L(`🎯 Tembakan penutup: ${esc(nm(e.closing))} mendapat 1 tembakan terakhir supaya jumlah tembakan sama.`, `🎯 Closing shot: ${esc(nm(e.closing))} gets 1 last shot so both sides fire equally often.`);
  if (e.skipped) return L(`⏭️ ${esc(nm(e.skipped))} kehilangan tembakan (kena ranjau).`, `⏭️ ${esc(nm(e.skipped))} loses a shot (hit a mine).`);
  if (e.power === 'geser') return L(`🧭 ${esc(nm(e.by[0]))} memakai Geser: satu kapalnya berpindah tempat.`, `🧭 ${esc(nm(e.by[0]))} used Shift: one of their ships moved.`);
  if (e.power === 'umpan') return L(`🎭 ${esc(nm(e.by[0]))} memasang Umpan di papannya.`, `🎭 ${esc(nm(e.by[0]))} set a Decoy on their board.`);
  const by = e.by.map(nm).map(esc).join(' & '); const W = { shot: L('Tembak', 'Shot'), radar: 'Radar', bomb: L('Bom Silang', 'Cross Bomb'), torp: 'Torpedo' };
  const w = e.kind !== 'shot' ? ` (${W[e.kind]})` : '';
  if (e.kind === 'radar') { const at = e.cell != null ? coord(e.cell, n) : ''; return L(`📡 ${by} memindai papan ${esc(nm(e.target))}${at ? ' di sekitar ' + at : ''}.`, `📡 ${by} scanned ${esc(nm(e.target))}'s board${at ? ' around ' + at : ''}.`); }
  let t = `${by} → ${esc(nm(e.target))}${w}: `;
  t += e.hits ? L(`🔥 ${e.hits} kena`, `🔥 ${e.hits} hit${e.hits > 1 ? 's' : ''}`) : L('💧 meleset', '💧 miss');
  if (e.sunk?.length) t += L(`, ☠️ menenggelamkan ${e.sunk.map(z => `kapal ${z} petak`).join(' & ')}`, `, ☠️ sank ${e.sunk.map(z => `a ${z}-square ship`).join(' & ')}`);
  if (e.mine) t += L(', 💥 kena ranjau!', ', 💥 hit a mine!');
  if (e.out) t += L(` · armada ${esc(nm(e.target))} habis!`, ` · ${esc(nm(e.target))}'s fleet is gone!`);
  return t;
}
function viewBattle(v, nm) {
  const p = v.pub; const o = p.opts; const n = o.size; const st = asState(v); const myTurn = T.canAct(st, v.me);
  const enemies = p.players.filter(x => T.isEnemy(st, v.me, x) && p.alive[x]);
  if (!S.target || !enemies.includes(S.target)) S.target = enemies[0] || p.players.find(x => x !== v.me);
  const tgt = S.target; const marks = p.shots[tgt] || {};
  const header = `<div class="row" style="margin-bottom:8px"><span class="pill">${T.MODES[o.mode].name} · ${o.firing === 'turn' ? 'Giliran' : 'Serentak, ronde ' + p.round}</span><span class="grow"></span>${v.endsAt ? `<span class="pill" data-endspill="${v.endsAt}">--</span>` : ''}</div>`;
  const chips = `<div class="pchips">${p.players.map(x => `<div class="pchip${p.turn === x ? ' turn' : ''}${p.teams ? ' t' + p.teams[x] : ''}" ${T.isEnemy(st, v.me, x) && p.alive[x] ? `data-a="tsel" data-v="${x}" style="cursor:pointer;${x === tgt ? 'outline:2px solid var(--gold)' : ''}"` : ''}>
    <span>${p.alive[x] ? '' : '☠️ '}${esc(nm(x))}</span><span class="cnt">${p.points[x] || 0}</span>${o.firing === 'simul' && p.submitted.includes(x) ? '✅' : ''}${p.skip[x] ? '⏭️' : ''}</div>`).join('')}</div>`;
  const status = !p.players.includes(v.me) ? 'Kamu menonton (Bandar).' : !p.alive[v.me] ? 'Armadamu sudah tenggelam. Kamu menonton.'
    : o.firing === 'turn' ? (myTurn ? '🎯 Giliranmu menembak!' : `Giliran ${esc(nm(p.turn))}`)
    : p.skip[v.me] ? '⏭️ Kamu kehilangan tembakan ronde ini (ranjau).' : p.submitted.includes(v.me) || S.sentKey === `${g().no}-r${p.round}` ? `✅ Tembakanmu terkunci. Menunggu ${p.players.filter(x => p.alive[x] && !p.skip[x] && !p.submitted.includes(x)).length} pemain…` : '🎯 Pilih tembakanmu ronde ini!';
  const row = S.weapon === 'torp' && S.cell != null ? T.rc(S.cell, n)[0] : null;
  const target = gridHtml(n, i => {
    const m = marks[i]; let cls = m ? MARKCLS[m] : '';
    if (S.cell === i && S.weapon !== 'torp') cls += ' sel'; if (row !== null && T.rc(i, n)[0] === row) cls += ' rowsel';
    if (S.weapon === 'bomb' && S.cell != null) { const [r0, c0] = T.rc(S.cell, n); const [r, c] = T.rc(i, n); if ((r === r0 && Math.abs(c - c0) === 1) || (c === c0 && Math.abs(r - r0) === 1)) cls += ' rowsel'; }
    return [cls, m ? MARK[m] : '', myTurn ? `data-a="cell" data-v="${i}"` : ''];
  });
  // jurus per kapal: status tiap jurus (siap / sudah dipakai / hilang karena kapalnya tenggelam)
  const pwState = (k) => p.used[v.me]?.[k] ? 'used' : !T.shipAfloat(st, v.me, T.POWER_SHIP[k]) ? 'lost' : 'ready';
  const pwSub = (k) => ({ used: '✓ dipakai', lost: '☠️ hilang', ready: T.shipName(T.POWER_SHIP[k]) })[pwState(k)];
  if (S.weapon !== 'shot' && (!o.specials || pwState(S.weapon) !== 'ready')) S.weapon = 'shot';
  const W = o.specials ? `<div class="wchips">${[['shot', '🎯 Tembak'], ['radar', '📡 Radar'], ['bomb', '💣 Bom'], ['torp', '🚀 Torpedo']].map(([k, l]) => `<button class="choice ${S.weapon === k ? 'sel' : ''}" data-a="weapon" data-v="${k}" ${k !== 'shot' && pwState(k) !== 'ready' ? 'disabled' : ''}>${l}${k !== 'shot' ? `<small>${pwSub(k)}</small>` : ''}</button>`).join('')}</div>` : '';
  const selText = S.cell == null ? 'Ketuk petak di papan lawan.' : S.weapon === 'torp' ? `Torpedo di baris ${T.rc(S.cell, n)[0] + 1}` : `${T.WEAPONS[S.weapon]} ke ${coord(S.cell, n)}`;
  // papanku: area yang baru dipindai radar lawan (garis putus-putus), umpan 🎭, dan mode memilih untuk jurus bertahan
  const myMarks = p.shots[v.me] || {}; const scanned = new Set((p.scans || {})[v.me] || []); const PW = S.pw;
  const selShip = PW?.kind === 'geser' && PW.ship ? v.board?.ships.find(x => x.id === PW.ship) : null;
  const mine = v.board ? gridHtml(n, i => {
    const m = myMarks[i]; const ship = v.board.ships.some(s => s.cells.includes(i));
    let cls = (ship ? 'ship ' : '') + (m ? MARKCLS[m] : ''); if (scanned.has(i)) cls += ' scan';
    if (selShip?.cells.includes(i) || (PW?.kind === 'umpan' && PW.cell === i)) cls += ' pick';
    const txt = m ? MARK[m] : v.board.decoy === i ? '🎭' : v.board.mine === i ? '💥' : '';
    return [cls, txt, PW && myTurn ? `data-a="mycell" data-v="${i}"` : ''];
  }, !PW) : '';
  let pwPanel = '';
  if (o.specials && v.board && p.alive[v.me]) {
    const btn = (k, l) => `<button class="choice ${PW?.kind === k ? 'sel' : ''}" data-a="pwsel" data-v="${k}" ${pwState(k) !== 'ready' || !myTurn ? 'disabled' : ''}>${l}<small>${pwSub(k)}</small></button>`;
    pwPanel = `<div class="pwrow" style="margin-top:8px">${btn('geser', '🧭 Geser')}${btn('umpan', '🎭 Umpan')}</div>`;
    if (PW?.kind === 'geser') {
      const dirs = [['up', '↑'], ['down', '↓'], ['left', '←'], ['right', '→'], ['rot', '⟳']];
      pwPanel += selShip
        ? `<p class="small" style="margin:8px 0 6px" data-notr>${L(`Geser <b>${T.shipName(selShip.id)}</b> ke mana?`, `Shift your <b>${TR.tr(T.shipName(selShip.id))}</b> which way?`)}</p><div class="dirpad">${dirs.map(([d, l]) => `<button class="btn" data-a="pwdir" data-v="${d}" ${T.checkPower(st, v.me, { kind: 'geser', ship: selShip.id, dir: d }) ? 'disabled' : ''}>${l}</button>`).join('')}</div>`
        : '<p class="small muted" style="margin-top:8px">Ketuk kapalmu yang belum kena di papanmu.</p>';
      pwPanel += '<button class="btn ghost sm" style="margin-top:6px" data-a="pwcancel">Batal</button>';
    } else if (PW?.kind === 'umpan') {
      pwPanel += PW.cell == null ? '<p class="small muted" style="margin-top:8px">Ketuk petak kosong di papanmu untuk umpan.</p>'
        : `<button class="btn gold" style="margin-top:8px" data-a="pwumpan">🎭 Pasang umpan di ${coord(PW.cell, n)}</button>`;
      pwPanel += '<button class="btn ghost sm" style="margin-top:6px" data-a="pwcancel">Batal</button>';
    } else if (myTurn && (pwState('geser') === 'ready' || pwState('umpan') === 'ready')) pwPanel += '<p class="small muted" style="margin-top:6px">Jurus bertahan dipakai sebelum menembak dan tidak menghabiskan giliran.</p>';
  }
  const partner = v.partner ? gridHtml(n, i => { const pid = p.players.find(x => x !== v.me && p.teams && p.teams[x] === p.teams[v.me]); const m = (p.shots[pid] || {})[i]; const ship = v.partner.ships.some(s => s.cells.includes(i)); return [(ship ? 'ship ' : '') + (m ? MARKCLS[m] : ''), m ? MARK[m] : '', '']; }, true) : '';
  const radar = (v.radar || []).map(r => `<li class="small">📡 ${esc(nm(r.target))}, area sekitar ${coord(r.cell, n)}: <b>${r.count}</b> petak kapal</li>`).join('');
  const log = (p.log || []).map(e => `<li class="small" data-notr>${logText(e, nm, n)}</li>`).join('');
  return `${header}${chips}
    <div class="card" style="margin-top:10px"><div class="row"><b class="grow">${status}</b></div></div>
    ${log ? `<div class="card"><h3>📢 Laporan ${o.firing === 'turn' ? 'tembakan terakhir' : 'ronde ' + (p.round - 1)}</h3><ul class="list">${log}</ul></div>` : ''}
    <div class="card stack"><div><h3>🎯 Papan ${esc(nm(tgt))}</h3>${enemies.length > 1 ? '<div class="small muted">Ketuk nama lawan di atas untuk ganti papan.</div>' : ''}</div>${target}
      ${myTurn ? `${W}<div class="row"><span class="grow small">${selText}</span><button class="btn primary" style="width:auto;min-width:130px" data-a="fire" ${S.cell == null ? 'disabled' : ''}>💥 Tembak!</button></div>` : ''}</div>
    ${radar ? `<div class="card"><h3>Hasil radarku</h3><ul class="list">${radar}</ul></div>` : ''}
    ${v.board ? `<div class="card"><h3>Armadaku</h3>${scanned.size ? '<div class="small muted" style="margin-bottom:6px">Garis putus-putus: area yang baru dipindai radar lawan.</div>' : ''}${mine}${pwPanel}</div>` : ''}
    ${partner ? `<div class="card"><h3>Armada rekanku</h3>${partner}</div>` : ''}`;
}
function viewOver(v, nm) {
  const p = v.pub; const r = v.result || {}; const n = p.opts.size;
  const title = r.draw ? '🤝 Seri! Armada terakhir tenggelam bersamaan' : `🏆 ${(r.winners || [r.winner]).map(nm).map(esc).join(' & ')} menang!`;
  const rows = p.players.map(x => `<tr><td>${esc(nm(x))}${(r.winners || []).includes(x) ? ' 🏆' : ''}</td><td class="n"><b>${r.points?.[x] || 0}</b></td><td class="n">${v.scores?.[x] || 0}</td></tr>`).join('');
  const reveal = S.showReveal && v.reveal ? p.players.map(x => `<div class="card"><h3>Armada ${esc(nm(x))}</h3>${gridHtml(n, i => { const m = (p.shots[x] || {})[i]; const ship = v.reveal[x]?.ships?.some(s => s.cells.includes(i)); const dec = v.reveal[x]?.decoy === i; return [(ship ? 'ship ' : '') + (m && !dec ? MARKCLS[m] : ''), dec ? '🎭' : m ? MARK[m] : (v.reveal[x]?.mine === i ? '💥' : ''), '']; }, true)}</div>`).join('') : '';
  return `<div class="card stack"><div class="win">${title}</div><table class="t"><tr><th>Pemain</th><th class="n">Game ini</th><th class="n">Total</th></tr>${rows}</table>
    <button class="btn" data-a="reveal">${S.showReveal ? 'Tutup' : 'Lihat semua armada'}</button>
    ${v.solo ? '<div class="grid2"><button class="btn primary" data-a="soloagain">Main lagi</button><button class="btn" data-a="soloquit">Selesai</button></div>' : (!isHost() ? '<p class="center muted">Menunggu host…</p>' : '')}</div>
    ${reveal}${!v.solo && S.meta?.group ? `<button class="btn" data-a="board">${S.showBoard ? 'Tutup peringkat' : 'Lihat peringkat grup'}</button>${S.showBoard ? viewBoard() : ''}` : ''}`;
}
function hostBar() {
  const G = g(); const b = [];
  if (G.status === 'place' || G.status === 'battle') b.push(['end', 'Akhiri game']);
  if (G.status === 'over') { b.push(['again', 'Main lagi', 'primary']); b.push(['lobby', 'Ke lobby']); }
  if (!b.length) return '';
  return `<div class="hostbar"><div class="inner"><div class="tag">Kendali host</div>${b.map(([a, l, c]) => `<button class="btn sm ${c || ''}" data-a="h" data-v="${a}">${l}</button>`).join('')}</div></div>`;
}
function updateTimers() {
  document.querySelectorAll('[data-endspill]').forEach(el => { const left = Math.max(0, Math.ceil((+el.dataset.endspill - now()) / 1000)); el.textContent = '⏱ ' + left; });
  document.querySelectorAll('[data-ends]').forEach(el => { const left = Math.max(0, Math.ceil((+el.dataset.ends - now()) / 1000)); el.textContent = left > 0 ? left : TR.tr('Waktu habis'); });
}

// ---------- interaksi ----------
async function saveSettings(patch) { const st = { ...(S.settings || DEFAULT_SETTINGS), ...patch }; LS.set('tk_settings', st); await db.set(R('settings'), st).catch(e => toast('Gagal menyimpan: ' + (e.code || e.message))); }
app.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; const a = el.dataset.a, v = el.dataset.v;
  switch (a) {
    case 'lang': setLang(getLang() === 'id' ? 'en' : 'id'); render(); break;
    case 'tab': S.homeTab = S.homeTab === v ? null : v; render(); break;
    case 'gcreate': await createGroup(document.getElementById('gname').value); break;
    case 'gjoin': await joinGroup(document.getElementById('gcode').value); break;
    case 'gnone': LS.del('uc_group'); S.homeTab = null; render(); break;
    case 'create': await createRoom(document.getElementById('bandar')?.checked); break;
    case 'join': await joinRoom(document.getElementById('jc').value); break;
    case 'leave': await leaveRoom(); break;
    case 'qr': S.showQR = !S.showQR; render(); break;
    case 'board': S.showBoard = !S.showBoard; render(); break;
    case 'reveal': S.showReveal = !S.showReveal; render(); break;
    case 'share': { const url = joinUrl(); try { if (navigator.share) await navigator.share({ title: 'Tembak Kapal', text: `Gabung room ${S.code}`, url }); else { await navigator.clipboard.writeText(url); toast('Link disalin.'); } } catch {} break; }
    case 'kick': if (confirmT('Keluarkan pemain ini?')) await db.remove(R(`players/${v}`)); break;
    case 'mode': await saveSettings({ mode: v }); break;
    case 'firing': await saveSettings({ firing: v }); break;
    case 'blevel': await saveSettings({ botLevel: v }); break;
    case 'bots': { const st = S.settings || DEFAULT_SETTINGS; const nh = humanList().length; await saveSettings({ bots: Math.max(0, Math.min(3, Math.min(4 - nh, (st.bots || 0) + +v))) }); break; }
    case 'teams': await saveSettings({ teams: el.checked }); break;
    case 'start': await startGame(true); break;
    case 'psel': { const P = ensurePlace(view()); P.sel = +v; P.mineMode = false; render(); break; }
    case 'pmine': { const P = ensurePlace(view()); P.mineMode = !P.mineMode; render(); break; }
    case 'pcell': placeTap(+v); break;
    case 'prot': { const P = ensurePlace(view()); P.vertical = !P.vertical; render(); break; }
    case 'prand': { const vw = view(); const P = ensurePlace(vw); const o = vw.pub.opts; const b = T.randomBoard(o.size, o.fleet, o.mines); P.ships = b.ships; P.mine = b.mine; P.mineMode = false; render(); break; }
    case 'pclear': { const P = ensurePlace(view()); P.ships = []; P.mine = null; P.sel = 0; P.mineMode = false; render(); break; }
    case 'pready': { const P = ensurePlace(view()); await sendPlace({ ships: P.ships, mine: P.mine }); break; }
    case 'tsel': S.target = v; S.cell = null; render(); break;
    case 'cell': S.cell = +v; render(); break;
    case 'weapon': S.weapon = v; render(); break;
    case 'pwsel': S.pw = S.pw?.kind === v ? null : (v === 'geser' ? { kind: 'geser', ship: null } : { kind: 'umpan', cell: null }); render(); break;
    case 'pwcancel': S.pw = null; render(); break;
    case 'mycell': { const vw = view(); const i = +v; if (!S.pw || !vw.board) break;
      if (S.pw.kind === 'umpan') { const err = T.checkPower(asState(vw), vw.me, { kind: 'umpan', cell: i }); if (err) { toast(err); break; } S.pw.cell = i; }
      else { const sh = vw.board.ships.find(x => x.cells.includes(i)); if (!sh) { toast('Ketuk salah satu kapalmu.'); break; } if (sh.cells.some(c => (vw.pub.shots[vw.me] || {})[c])) { toast('Hanya kapal yang belum kena yang bisa digeser.'); break; } S.pw.ship = sh.id; }
      render(); break; }
    case 'pwdir': if (S.pw?.ship) await sendPower({ kind: 'geser', ship: S.pw.ship, dir: v }); break;
    case 'pwumpan': if (S.pw?.cell != null) await sendPower({ kind: 'umpan', cell: S.pw.cell }); break;
    case 'fire': await sendShot(); break;
    case 'h': await hostAction(v); break;
    case 'takeover': await takeOver(); break;
    case 'sbots': S.soloCfg.bots = Math.max(1, Math.min(3, S.soloCfg.bots + +v)); render(); break;
    case 'smode': S.soloCfg.mode = v; render(); break;
    case 'slevel': S.soloCfg.level = v; render(); break;
    case 'solo': case 'soloagain': soloStart(); break;
    case 'soloquit': if (S.solo && S.solo.state.phase !== 'over' && !confirmT('Akhiri main solo?')) return; S.solo = null; S.place = null; render(); break;
  }
});
app.addEventListener('change', async (ev) => {
  const el = ev.target; if (el.id === 'nm') LS.set('name', el.value.trim().slice(0, 20));
  if (el.dataset.set) await saveSettings({ [el.dataset.set]: Math.max(10, Math.min(120, parseInt(el.value, 10) || 30)) });
});
app.addEventListener('input', (ev) => { if (ev.target.id === 'nm') LS.set('name', ev.target.value.trim().slice(0, 20)); });

boot();
