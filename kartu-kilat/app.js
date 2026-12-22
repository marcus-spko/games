// Kartu Kilat — tampilan + sambungan antar-HP + main solo melawan bot (tanpa internet).
// Online: HP host menjalankan mesin aturan (state lengkap di hostonly), menulis tampilan publik ke game.pub
// dan kartu tiap pemain ke secret/{uid}. Solo: mesin yang sama berjalan langsung di HP.

import { TS, MOCK } from '../js/db.js';
import { keepDetails } from '../js/keep-open.js';
import { getLang, setLang, L } from '../js/i18n.js';
import { sfx, buzz, onChange, slideFrom, barButtons } from '../js/sfx.js';
import { makeTranslator } from '../js/tr.js';
import { EXACT, PATTERNS } from './en.js';
const TR = makeTranslator(EXACT, PATTERNS);
const confirmT = (m) => confirm(TR.tr(m));
import * as K from './engine.js';
import qrcode from '../js/qrcode.mjs';

const VERSION = '0.1.1';
const GAME = 'kk';
const app = document.getElementById('app');
const restoreDetails = keepDetails(app);
const HOST_STALE_MS = 30000, BOT_DELAY = 1300, CATCH_GRACE = 2000;
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('mwg_' + k); } catch {} },
};
const DEFAULT_SETTINGS = { mode: 'biasa', stack: true, catchPenalty: true, teams: false, turnSec: 30, bots: 0 };
const BOT_NAMES = ['Bot Petir', 'Bot Guntur', 'Bot Kilau', 'Bot Badai', 'Bot Angin', 'Bot Awan', 'Bot Hujan'];

let db = null, me = null, connectErr = null;
const S = { code: null, meta: null, settings: null, game: null, players: null, secret: null, hostonly: null, acts: null, group: null,
  connected: false, homeTab: null, sel: [], modal: null, showQR: false, showBoard: false, solo: null, soloCfg: { bots: 3, mode: 'biasa' } };
let roomUnsubs = [], hostUnsubs = [], groupUnsub = null, busy = false, lastBuzz = '';
const proc = { kilat: {}, catch: {}, mv: {} }; // aksi yang sudah diproses host (di memori)

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = (p = '') => `rooms/${S.code}${p ? '/' + p : ''}`;
const isHost = () => !!(S.meta && S.meta.host === me);
const g = () => S.game || { status: 'lobby' };
const now = () => (db ? db.now() : Date.now());
const online = (p) => p && p.seen && now() - p.seen < 40000;
const hostStale = () => S.meta && S.meta.hostSeen && now() - S.meta.hostSeen > HOST_STALE_MS;
function toast(m, ms = 2600) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = TR.tr(m); document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function lobbyPlayers() { return Object.entries(S.players || {}).map(([uid, p]) => ({ uid, ...p })).sort((a, b) => (a.joined || 0) - (b.joined || 0)); }
const humanList = () => lobbyPlayers().filter(p => !(S.meta?.bandar && p.uid === S.meta.host));

// ---------- mulai ----------
async function boot() {
  render();
  const q = (new URLSearchParams(location.search).get('room') || '').toUpperCase();
  if (q && /^[A-Z]{4}$/.test(q)) S.joinCode = q;
  try {
    const { connect } = await import('../js/db.js');
    db = await Promise.race([connect(), new Promise((_, rej) => setTimeout(() => rej(new Error('waktu habis')), 12000))]);
    me = db.uid; db.onConnection((c) => { S.connected = c; render(); });
    const saved = LS.get('kk_room');
    if (saved && !(q && q !== saved)) await enterRoom(saved, true);
  } catch (e) { connectErr = e.code || e.message; }
  render();
  setInterval(tick, 500); setInterval(heartbeat, 10000); setInterval(updateTimers, 250);
}

// ---------- grup ----------
async function createGroup(name) {
  name = name.trim().slice(0, 30); if (!name) return toast('Isi nama grup dulu.');
  let id; for (let i = 0; i < 5; i++) { id = K_code(6); if (!(await db.get(`groups/${id}/name`))) break; }
  await db.set(`groups/${id}`, { name, created: TS }); LS.set('uc_group', { id, name }); toast(`Grup "${name}" dibuat. Kode grup: ${id}`, 4000); S.homeTab = null; render();
}
async function joinGroup(id) { id = id.trim().toUpperCase(); const name = await db.get(`groups/${id}/name`); if (!name) return toast('Kode grup tidak ditemukan.'); LS.set('uc_group', { id, name }); S.homeTab = null; render(); }
function K_code(len = 4) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; return Array.from({ length: len }, () => A[Math.floor(Math.random() * A.length)]).join(''); }
const nameKey = (n) => (n || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30) || 'pemain';

// ---------- room ----------
async function createRoom(bandar) {
  const name = (LS.get('name') || '').trim(); if (!name) return toast('Isi namamu dulu.');
  const grp = LS.get('uc_group'); let code = null;
  for (let i = 0; i < 8; i++) { const c = K_code(); const m = await db.get(`rooms/${c}/meta`).catch(() => ({ createdAt: Date.now() })); if (!m || (m.createdAt && now() - m.createdAt > 86400000)) { code = c; break; } }
  if (!code) return toast('Gagal membuat room, coba lagi.');
  const room = { meta: { host: me, hostSeen: TS, createdAt: TS, bandar: !!bandar, group: grp?.id || null, groupName: grp?.name || null, game: GAME, v: VERSION },
    settings: { ...DEFAULT_SETTINGS, ...(LS.get('kk_settings') || {}) }, game: { status: 'lobby', no: 0 }, players: bandar ? null : { [me]: { name, joined: TS, seen: TS } } };
  try { await db.set(`rooms/${code}`, room); } catch (e) { return toast('Gagal membuat room: ' + (e.code || e.message)); }
  await enterRoom(code);
}
async function joinRoom(code) {
  code = (code || '').trim().toUpperCase(); const name = (LS.get('name') || '').trim();
  if (!name) return toast('Isi namamu dulu.'); if (!/^[A-Z]{4}$/.test(code)) return toast('Kode room terdiri dari 4 huruf.');
  const meta = await db.get(`rooms/${code}/meta`).catch(() => null);
  if (!meta || now() - (meta.createdAt || 0) > 86400000) return toast('Room tidak ditemukan atau sudah kedaluwarsa.');
  if ((meta.game || 'uc') !== GAME) return toast('Kode ini untuk game lain. Buka game itu dari beranda.');
  const mine = await db.get(`rooms/${code}/players/${me}`);
  if (mine) await db.update(`rooms/${code}/players/${me}`, { name, seen: TS }); else await db.set(`rooms/${code}/players/${me}`, { name, joined: TS, seen: TS });
  await enterRoom(code);
}
async function enterRoom(code, resuming = false) {
  leaveListeners();
  const meta = await db.get(`rooms/${code}/meta`).catch(() => null);
  if (!meta || now() - (meta.createdAt || 0) > 86400000 || (meta.game || 'uc') !== GAME) { LS.del('kk_room'); if (!resuming) toast('Room tidak ditemukan.'); return; }
  const mine = await db.get(`rooms/${code}/players/${me}`).catch(() => null);
  if (!mine && meta.host !== me) { LS.del('kk_room'); return; }
  S.code = code; LS.set('kk_room', code); history.replaceState(null, '', location.pathname + (MOCK ? '?mock=1' : ''));
  const sub = (p, key) => roomUnsubs.push(db.listen(R(p), (v) => { S[key] = v; onState(); }, (e) => console.warn(p, e)));
  sub('meta', 'meta'); sub('settings', 'settings'); sub('game', 'game'); sub('players', 'players'); sub(`secret/${me}`, 'secret');
  heartbeat(); wakeLock();
}
function leaveListeners() {
  roomUnsubs.forEach(u => u()); roomUnsubs = []; hostUnsubs.forEach(u => u()); hostUnsubs = []; if (groupUnsub) { groupUnsub(); groupUnsub = null; }
  Object.assign(S, { code: null, meta: null, settings: null, game: null, players: null, secret: null, hostonly: null, acts: null, group: null, _hostListening: false, _groupId: null, _seenSelf: false, sel: [], modal: null });
}
async function leaveRoom() {
  if (!confirmT('Keluar dari room?')) return;
  try { if (g().status === 'lobby' && S.players?.[me]) await db.remove(R(`players/${me}`)); } catch {}
  LS.del('kk_room'); leaveListeners(); render();
}
function onState() {
  if (isHost() && !S._hostListening) {
    S._hostListening = true;
    hostUnsubs.push(db.listen(R('hostonly'), v => { S.hostonly = v; onState(); }));
    hostUnsubs.push(db.listen(R('acts'), v => { S.acts = v; onState(); }));
  } else if (!isHost() && S._hostListening) { S._hostListening = false; hostUnsubs.forEach(u => u()); hostUnsubs = []; S.hostonly = null; S.acts = null; }
  const gid = S.meta?.group || null;
  if (gid !== S._groupId) { if (groupUnsub) groupUnsub(); S._groupId = gid; S.group = null; groupUnsub = gid ? db.listen(`groups/${gid}`, v => { S.group = v; render(); }) : null; }
  if (S.code && S.players && !S.players[me] && S.meta && S.meta.host !== me && g().status === 'lobby' && S._seenSelf) { LS.del('kk_room'); leaveListeners(); toast('Kamu dikeluarkan dari room.'); render(); return; }
  if (S.players?.[me]) S._seenSelf = true;
  const v = view(); if (v && v.pub?.turn === me && v.status === 'play') { const k = `${v.round}-${v.pub.seq}`; if (k !== lastBuzz) { lastBuzz = k; try { navigator.vibrate?.(80); } catch {} } }
  try { render(); } catch (e) { console.error('tampilan', e); }
  direct();
}
function heartbeat() {
  if (!db || !S.code) return;
  if (isHost()) db.update(R('meta'), { hostSeen: TS }).catch(() => {});
  if (S.players?.[me]) db.update(R(`players/${me}`), { seen: TS }).catch(() => {});
}
let tickN = 0;
function tick() {
  if (S.solo) { soloTick(); return; }
  if (!S.code) return; direct();
  const typing = document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName);
  if (++tickN % 4 === 0 && !typing && !S.modal) { try { render(); } catch (e) { console.error('tampilan', e); } }
}
let lock = null;
async function wakeLock() { try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { wakeLock(); heartbeat(); } });

const act = (obj) => db.update(R(`acts/${me}`), obj).catch(e => toast('Gagal mengirim: ' + (e.code || e.message)));

// ---------- HOST: menjalankan mesin ----------
const st0 = () => (S.hostonly?.state ? K.normalizeState(S.hostonly.state) : null);
const isBot = (id) => typeof id === 'string' && id.startsWith('bot');
function names() { return g().names || {}; }

async function startRound(fromLobby) {
  if (busy) return; busy = true;
  try {
    const set = S.settings || DEFAULT_SETTINGS; const G = g();
    let ids, nm, bots, teams = null;
    if (fromLobby || !G.order) {
      const hs = humanList(); bots = Array.from({ length: set.bots || 0 }, (_, i) => 'bot' + (i + 1));
      ids = [...hs.map(p => p.uid), ...bots]; nm = Object.fromEntries([...hs.map(p => [p.uid, p.name]), ...bots.map((b, i) => [b, '🤖 ' + BOT_NAMES[i]])]);
      if (ids.length < 2 || ids.length > 8) { toast('Butuh 2–8 pemain (termasuk bot).'); return; }
      if (set.teams) { if (!K.validTeams(ids.length)) { toast('Mode Tim butuh tepat 4 atau 6 pemain (termasuk bot).'); return; } const t = K.teamSeating(ids); ids = t.order; teams = t.teams; }
      else ids = K.shuffle(ids);
    } else { ids = G.order; nm = G.names; bots = G.bots || []; teams = G.teamsMap || null; }
    const opts = { mode: set.mode, stack: set.mode === 'keluarga' ? false : set.stack, catchPenalty: set.mode === 'keluarga' ? false : set.catchPenalty, turnSec: set.turnSec };
    const state = K.newRound(ids, opts, Math.random, teams);
    const no = fromLobby ? (G.no || 0) + 1 : G.no; const round = fromLobby ? 1 : (G.round || 0) + 1;
    const secret = {}; for (const id of ids) if (!isBot(id)) secret[id] = secretOf(state, id, no, round);
    await db.update(R(), {
      hostonly: { no, round, state, proc: null },
      secret,
      game: { no, round, status: 'play', order: ids, names: nm, bots, teamsMap: teams, pub: K.publicView(state), turnEndsAt: now() + opts.turnSec * 1000,
        scores: fromLobby ? Object.fromEntries(ids.map(i => [i, 0])) : (G.scores || {}), exposedAt: null, result: null, lastMoveAt: now(), saved: null },
    });
  } catch (e) { toast('Gagal memulai: ' + (e.code || e.message)); console.error(e); }
  finally { busy = false; }
}
function secretOf(s, id, no, round, peek = null) {
  return { no, round, hand: s.hands[id], drew: K.cur(s) === id ? s.drew : null, mission: s.missions?.[id] || null, peek };
}
// simpan keadaan baru: hostonly, publik, kartu yang berubah, waktu giliran, KILAT
async function commit(prev, next) {
  const G = g(); const upd = {}; const t = now();
  upd['hostonly/state'] = next;
  const pub = K.publicView(next);
  upd['game/pub'] = pub; upd['game/lastMoveAt'] = t;
  if (prev.seq !== next.seq || K.cur(prev) !== K.cur(next)) upd['game/turnEndsAt'] = t + next.opts.turnSec * 1000;
  const ex = { ...(G.exposedAt || {}) }; for (const p of next.players) { if (next.exposed[p] && !ex[p]) ex[p] = t; if (!next.exposed[p]) delete ex[p]; }
  upd['game/exposedAt'] = Object.keys(ex).length ? ex : null;
  for (const p of next.players) {
    if (isBot(p)) continue;
    const changed = JSON.stringify(prev.hands[p]) !== JSON.stringify(next.hands[p]) || (K.cur(prev) === p ? prev.drew : null) !== (K.cur(next) === p ? next.drew : null);
    const peek = next.peek && next.peek.by === p && next.seq !== prev.seq ? { target: next.peek.target, cards: next.hands[next.peek.target], until: t + 5000 } : null;
    if (changed || peek) upd[`secret/${p}`] = secretOf(next, p, G.no, G.round, peek);
  }
  if (next.winner && !prev.winner) {
    const r = K.roundScore(next); const scores = { ...(G.scores || {}) };
    for (const p of next.players) scores[p] = (scores[p] || 0) + (r.pts[p] || 0);
    upd['game/status'] = 'roundover'; upd['game/scores'] = scores; upd['game/saved'] = false;
    upd['game/result'] = { winner: next.winner, winners: r.winners, base: r.base, pts: r.pts, missions: r.missions, hands: next.hands };
  }
  await db.update(R(), upd);
}
async function apply(fn) {
  const s = st0(); if (!s) return false;
  let next; try { next = fn(s); } catch (e) { return false; }
  if (!next || next === s) return false;
  await commit(s, next); return true;
}
async function saveResults() {
  const G = g(); const r = G.result;
  const rows = (G.order || []).filter(p => !isBot(p)).map(p => ({ key: nameKey(G.names[p]), name: G.names[p], win: (r.winners || []).includes(p), pts: r.pts?.[p] || 0 }));
  if (S.meta.group && rows.length) {
    await db.transaction(`groups/${S.meta.group}/kk/players`, (cur) => {
      cur = cur || {};
      for (const x of rows) { const p = cur[x.key] || { name: x.name, rounds: 0, wins: 0, pts: 0 }; p.name = x.name; p.rounds++; if (x.win) p.wins++; p.pts += x.pts; cur[x.key] = p; }
      return cur;
    });
  }
  await db.update(R('game'), { saved: true });
}
async function direct() {
  if (!db || !S.code || !isHost() || busy) return;
  const G = g(); const s = st0();
  if (G.status === 'roundover' && G.saved === false) { busy = true; try { await saveResults(); } finally { busy = false; } return; }
  if (G.status !== 'play' || !s || S.hostonly.round !== G.round || S.hostonly.no !== G.no || s.winner) return;
  busy = true;
  try {
    const t = now(); const acts = S.acts || {}; const cur = K.cur(s);
    // KILAT! dan Tangkap (siapa saja, kapan saja)
    for (const [u, a] of Object.entries(acts)) {
      if (a.kilat && a.kilat !== proc.kilat[u]) { proc.kilat[u] = a.kilat; if (s.players.includes(u)) { if (await apply(x => K.callKilat(x, u))) return; } }
      if (a.catch && a.catch.t !== proc.catch[u]) {
        const tg = a.catch.target; const since = G.exposedAt?.[tg];
        if (since && t - since >= CATCH_GRACE) { proc.catch[u] = a.catch.t; if (await apply(x => K.catchPlayer(x, u, tg))) return; }
        else if (!since) proc.catch[u] = a.catch.t;
      }
    }
    // langkah pemain yang sedang giliran
    if (!isBot(cur)) {
      const mv = acts[cur]?.mv;
      if (mv && mv.seq === s.seq && proc.mv[cur] !== `${G.round}-${mv.seq}`) { proc.mv[cur] = `${G.round}-${mv.seq}`; if (await apply(x => K.applyMove(x, cur, mv))) return; }
    } else if (t - (G.lastMoveAt || 0) > BOT_DELAY) {
      const mv = K.botMove(s, cur);
      if (await apply(x => { let n = K.applyMove(x, cur, mv); if (n.exposed[cur]) n = K.callKilat(n, cur); return n; })) return;
    }
    // bot menangkap manusia yang lupa KILAT!
    for (const p of Object.keys(s.exposed)) {
      const since = G.exposedAt?.[p]; const catcher = s.players.find(q => isBot(q) && q !== p);
      if (catcher && since && t - since > 3500 && Math.random() < 0.15) { if (await apply(x => K.catchPlayer(x, catcher, p))) return; }
    }
    // waktu giliran habis
    if (G.turnEndsAt && t > G.turnEndsAt + 500) await apply(x => K.timeout(x));
  } catch (e) { console.error('host', e); }
  finally { busy = false; }
}
async function hostAction(a) {
  if (a === 'next') return startRound(false);
  if (a === 'again') return startRound(true);
  if (a === 'lobby') return db.update(R('game'), { status: 'lobby' });
  if (a === 'end' && confirmT('Akhiri ronde ini tanpa pemenang?')) return db.update(R('game'), { status: 'lobby' });
}
async function takeOver() { try { await db.update(R('meta'), { host: me, hostSeen: TS }); toast('Kamu sekarang host.'); } catch (e) { toast('Belum bisa mengambil alih: ' + (e.code || e.message)); } }

// ---------- MAIN SOLO (tanpa internet) ----------
function soloStart(keepScores = false) {
  const c = S.soloCfg; const bots = Array.from({ length: c.bots }, (_, i) => 'bot' + (i + 1));
  const ids = K.shuffle(['me', ...bots]);
  const nm = Object.fromEntries([['me', (LS.get('name') || 'Kamu')], ...bots.map((b, i) => [b, '🤖 ' + BOT_NAMES[i]])]);
  const opts = { mode: c.mode, ...K.MODES[c.mode], turnSec: 9999 };
  const prev = S.solo;
  S.solo = { state: K.newRound(ids, opts), names: nm, bots, round: keepScores && prev ? prev.round + 1 : 1,
    scores: keepScores && prev ? prev.scores : Object.fromEntries(ids.map(i => [i, 0])), lastMoveAt: Date.now(), result: null, peek: null, exposedAt: {} };
  S.sel = []; render();
}
function soloApply(fn) {
  const so = S.solo; const prev = so.state; let next;
  try { next = fn(prev); } catch (e) { toast(e.message); return false; }
  if (!next || next === prev) return false;
  so.state = next; so.lastMoveAt = Date.now();
  for (const p of next.players) { if (next.exposed[p] && !so.exposedAt[p]) so.exposedAt[p] = Date.now(); if (!next.exposed[p]) delete so.exposedAt[p]; }
  if (next.peek && next.peek.by === 'me' && next.seq !== prev.seq) so.peek = { target: next.peek.target, cards: next.hands[next.peek.target], until: Date.now() + 5000 };
  if (next.winner && !prev.winner) {
    const r = K.roundScore(next); for (const p of next.players) so.scores[p] += r.pts[p] || 0;
    so.result = { winner: next.winner, winners: r.winners, base: r.base, pts: r.pts, missions: r.missions, hands: next.hands };
  }
  render(); return true;
}
function soloTick() {
  const so = S.solo; const s = so.state; if (!s || s.winner) return;
  const cur = K.cur(s);
  if (cur !== 'me' && Date.now() - so.lastMoveAt > BOT_DELAY) {
    const mv = K.botMove(s, cur); soloApply(x => { let n = K.applyMove(x, cur, mv); if (n.exposed[cur]) n = K.callKilat(n, cur); return n; });
  } else if (s.exposed.me && so.exposedAt.me && Date.now() - so.exposedAt.me > 3500 && Math.random() < 0.15) {
    const catcher = s.players.find(p => p !== 'me'); soloApply(x => K.catchPlayer(x, catcher, 'me')); toast('Kamu lupa KILAT! dan tertangkap bot (+2).');
  } else if (so.peek && Date.now() > so.peek.until) { so.peek = null; render(); }
}

// ---------- VIEW: satu bentuk data untuk online & solo ----------
function view() {
  if (S.solo) {
    const so = S.solo; const s = so.state;
    return { solo: true, me: 'me', status: so.result ? 'roundover' : 'play', pub: K.publicView(s), hand: s.hands.me, drew: K.cur(s) === 'me' ? s.drew : null,
      mission: s.missions?.me || null, peek: so.peek, names: so.names, scores: so.scores, round: so.round, result: so.result, exposedAt: so.exposedAt, turnEndsAt: null, bots: so.bots };
  }
  const G = g(); if (!G.pub) return null;
  const sec = S.secret && S.secret.no === G.no && S.secret.round === G.round ? S.secret : null;
  return { solo: false, me, status: G.status, pub: K.normalizePub(G.pub), hand: sec?.hand || [], drew: sec?.drew || null, mission: sec?.mission || null,
    peek: sec?.peek && sec.peek.until > now() ? sec.peek : null, names: G.names || {}, scores: G.scores || {}, round: G.round, result: G.result,
    exposedAt: G.exposedAt || {}, turnEndsAt: G.turnEndsAt, bots: G.bots || [] };
}
function pseudoState(v) { // keadaan minimal untuk memeriksa langkah di HP sendiri sebelum dikirim
  const p = v.pub; return { players: p.players, hands: { [v.me]: v.hand }, discard: [p.top], color: p.color, pending: p.pending, pendingType: p.pendingType,
    drew: v.drew, opts: p.opts, winner: p.winner, turn: p.players.indexOf(p.turn), teams: p.teams, passUsed: p.passUsed || {} };
}
async function sendMove(mv) {
  const v = view(); if (!v) return;
  if (mv.type === 'play') { const err = K.checkPlay(pseudoState(v), v.me, mv.cards, mv.color, mv.target); if (err) return toast(err); }
  S.sel = []; S.modal = null;
  if (v.solo) { soloApply(s => K.applyMove(s, 'me', mv)); return; }
  render(); await act({ mv: { ...mv, seq: v.pub.seq } });
}
async function sendKilat() { const v = view(); if (v.solo) return soloApply(s => K.callKilat(s, 'me')); await act({ kilat: Date.now() }); toast('KILAT!'); }
async function sendCatch(target) {
  const v = view(); const since = v.exposedAt?.[target];
  if (!since || Date.now() - since < CATCH_GRACE - 200) return toast('Tunggu sebentar…');
  if (v.solo) return soloApply(s => K.catchPlayer(s, 'me', target));
  await act({ catch: { target, t: Date.now() } });
}

// ---------- TAMPILAN ----------
const SYM = { skip: '⛔', rev: '🔄', p2: '+2', wild: '🌈', p4: '+4', swap: '🤝', rot: '🌀', shield: '🛡️', peek: '👁️' };
function cardHtml(c, cls = '', attrs = '') {
  if (!c) return '<div class="kcard back"></div>';
  const sym = K.isNumber(c) ? c.v : SYM[c.v];
  const inner = c.c === 'W' ? `<div class="mid">${sym}</div>` : sym;
  const small = K.isNumber(c) ? c.v : SYM[c.v];
  return `<div class="kcard ${c.c} ${cls}" ${attrs} title="${esc(K.cardLabel(c))}"><span class="cn">${small}</span>${inner}</div>`;
}
// ---------- suara & gerak ----------
function fx() {
  const v = S.solo || (S.code && S.game) ? view() : null; const p = v?.pub; if (!p) return; const id = (S.solo ? 'solo' : S.code) + v.round; const l = p.last || {}; const txt = l.text || '';
  onChange('kk' + id, String(p.seq), 340, (at) => {
    const top = app.querySelector('.table-area .kcard.big'); if (!top || !l.card) return;
    slideFrom(top, l.by === v.me ? app.querySelector('.hand') : app.querySelectorAll('.pchip')[p.players.indexOf(l.by)], 340, at);
  }, () => {
    if (l.card) { sfx('card'); if (!K.isNumber(l.card)) sfx('bolt', 0.7); } else if (/hukuman|menangkap|kehabisan/.test(txt)) sfx('punish'); else if (/mengambil/.test(txt)) sfx('draw'); else sfx('tap');
    if (!S.solo && p.turn === v.me && !p.winner) { setTimeout(() => sfx('turn'), 260); buzz(40); }
  });
  onChange('kkw' + id, p.winner || '-', 0, null, () => p.winner && setTimeout(() => sfx(p.winner === v.me || (p.teams && p.teams[p.winner] === p.teams[v.me]) ? 'win' : 'lose'), 350));
}
function render() {
  const keep = document.activeElement && document.activeElement.id ? { id: document.activeElement.id, v: document.activeElement.value } : null;
  let html;
  if (S.solo) html = `<div class="wrap">${topBar()}${viewPlay(view())}</div>${S.modal ? modalHtml(view()) : ''}`;
  else if (!S.code) html = viewHome();
  else if (!S.meta || !S.game) html = '<div class="wrap"><p class="muted center" style="margin-top:40vh">Memuat room…</p></div>';
  else html = viewRoom();
  app.innerHTML = html; TR.apply(app); restoreDetails();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); } }
  updateTimers();
  try { fx(); } catch (e) { console.warn('fx', e); }
}
function topBar() {
  return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">← Game</a><span class="brand">⚡ Kartu Kilat</span>
    <span class="right">${barButtons()}${S.code ? '<button class="btn sm ghost" data-a="leave">Keluar</button>' : S.solo ? '<button class="btn sm ghost" data-a="soloquit">Selesai</button>' : ''}</span></div>`;
}
function viewHome() {
  const name = LS.get('name') || ''; const grp = LS.get('uc_group'); const c = S.soloCfg; const ok = !!db;
  return `<div class="wrap">${topBar()}<div class="stack">
    <div class="card center"><div style="font-size:44px">⚡🃏</div><h1>Kartu Kilat</h1><p class="muted small">Habiskan kartumu lebih dulu! 2–8 pemain, kartu tersembunyi di HP masing-masing. Kursi kosong bisa diisi bot, atau main sendiri melawan bot tanpa internet.</p></div>
    ${MOCK ? '<div class="banner warn">Mode uji: tidak tersambung internet, hanya untuk pengujian.</div>' : ''}
    ${!ok ? `<div class="banner ${connectErr ? 'bad' : 'warn'}">${connectErr ? 'Tidak tersambung ke server. Main bersama butuh internet; main solo tetap bisa.' : 'Menyambung ke server…'}</div>` : ''}
    <div class="card"><label for="nm">Namamu</label><input id="nm" maxlength="20" placeholder="contoh: Marcus" value="${esc(name)}" autocomplete="nickname"></div>
    <div class="card stack"><h2>🤖 Main solo vs bot</h2>
      <div class="row"><span class="grow">Jumlah bot</span><div class="stepper"><button data-a="sbots" data-v="-1">−</button><span>${c.bots}</span><button data-a="sbots" data-v="1">+</button></div></div>
      <div class="grid3">${Object.entries(K.MODES).map(([k, m]) => `<button class="choice ${c.mode === k ? 'sel' : ''}" data-a="smode" data-v="${k}">${m.name}</button>`).join('')}</div>
      <button class="btn gold" data-a="solo">Mulai main solo</button></div>
    <div class="card"><div class="row"><div class="grow"><div class="small muted">Grup (untuk peringkat)</div><div class="big" style="font-size:18px">${grp ? esc(grp.name) + ` <span class="badge">${esc(grp.id)}</span>` : 'Tanpa grup'}</div></div>
      <button class="btn sm" data-a="tab" data-v="group" ${ok ? '' : 'disabled'}>Ubah</button></div>
      ${S.homeTab === 'group' ? `<div class="hr"></div><div class="stack">
        <div><label for="gname">Buat grup baru</label><div class="row"><input id="gname" class="grow" maxlength="30"><button class="btn sm primary" data-a="gcreate">Buat</button></div></div>
        <div><label for="gcode">Atau masuk grup dengan kode</label><div class="row"><input id="gcode" class="grow" maxlength="6" style="text-transform:uppercase"><button class="btn sm" data-a="gjoin">Masuk</button></div></div>
        ${grp ? '<button class="btn ghost sm" data-a="gnone">Main tanpa grup</button>' : ''}</div>` : ''}</div>
    <div class="card stack"><h2>👥 Main bersama</h2><button class="btn primary" data-a="create" ${ok ? '' : 'disabled'}>Buat room</button>
      <label class="toggle"><span><b>Saya jadi Bandar</b><br><span class="small muted">HP ini hanya menjadi meja, tidak ikut main.</span></span><input type="checkbox" id="bandar"></label>
      <div class="row"><input id="jc" class="grow code" style="font-size:24px;letter-spacing:6px;min-height:56px" maxlength="4" placeholder="KODE" value="${esc(S.joinCode || '')}" autocapitalize="characters">
      <button class="btn gold sm" style="min-height:56px" data-a="join" ${ok ? '' : 'disabled'}>Gabung</button></div></div>
    ${rulesCard()}<p class="small muted center">v${VERSION}</p></div></div>`;
}
function rulesCard() {
  return `<details class="card"><summary><b>${L('Cara main singkat', 'Quick rules')}</b></summary><div class="small" style="margin-top:8px" data-notr>${L(`
    <p>Cocokkan <b>warna</b> atau <b>angka/simbol</b> dengan kartu teratas. Tidak bisa? Ambil 1 kartu. Habiskan kartu lebih dulu untuk menang.</p>
    <p>⛔ Lewati · 🔄 Balik arah · +2 lawan ambil 2 · 🌈 Pelangi pilih warna · +4 pilih warna & lawan ambil 4 · 🤝 Tukar Tangan dengan pemain pilihan · 🌀 Putar Semua: semua kartu dioper ke pemain berikutnya.</p>
    <p><b>Mode Seru:</b> combo angka kembar (keluarkan beberapa angka sama sekaligus), 🛡️ Perisai menangkis +2/+4, 👁️ Intip kartu lawan 5 detik, dan Misi Rahasia berhadiah bonus.</p>
    <p><b>KILAT!</b> Tekan saat kartumu tinggal 1 (boleh sejak sisa 2). Lupa? Pemain lain bisa menekan Tangkap: kamu ambil 2.</p>
    <p><b>Menumpuk:</b> terkena +2 boleh membalas +2/+4; terkena +4 boleh membalas +4. Mode Keluarga: tanpa tumpuk & tanpa hukuman tangkap.</p>
    <p><b>Skor:</b> pemenang ronde mendapat nilai sisa kartu lawan (angka = nilainya, aksi 20, Pelangi 50).</p>`, `
    <p>Match the top card by <b>colour</b> or <b>number/symbol</b>. Can't? Draw 1 card. Empty your hand first to win.</p>
    <p>⛔ Skip · 🔄 Reverse · +2 next player draws 2 · 🌈 Rainbow picks a colour · +4 pick a colour & next player draws 4 · 🤝 Swap Hands with a player of your choice · 🌀 Rotate All: every hand passes to the next player.</p>
    <p><b>Wild mode:</b> combos of matching numbers (play several equal numbers at once), 🛡️ Shield blocks +2/+4, 👁️ Peek at a rival's cards for 5 seconds, and Secret Missions with bonus points.</p>
    <p><b>BOLT!</b> Press it when you are down to 1 card (allowed from 2). Forgot? Others can press Catch and you draw 2.</p>
    <p><b>Stacking:</b> hit by +2 you may answer with +2/+4; hit by +4 you may answer with +4. Family mode: no stacking and no catch penalty.</p>
    <p><b>Score:</b> the round winner scores the value of rivals' remaining cards (number = its value, action 20, Rainbow 50).</p>`)}</div></details>`;
}
function viewRoom() {
  const G = g(); const b = [];
  if (!S.connected) b.push('<div class="banner bad">Koneksi terputus. Mencoba menyambung…</div>');
  if (!isHost() && hostStale() && S.players?.[me]) b.push('<div class="banner warn">Host tidak aktif lebih dari 30 detik. <button class="btn sm gold" data-a="takeover" style="margin-top:8px">Jadi host</button></div>');
  let body;
  if (G.status === 'lobby') body = viewLobby();
  else { const v = view(); body = !v ? '<div class="card muted">Memuat…</div>' : (!v.pub.players.includes(me) && !(isHost() && S.meta.bandar)) ? '<div class="card center"><h2>Ronde sedang berjalan</h2><p class="muted">Kamu ikut di ronde/sesi berikutnya.</p></div>' : viewPlay(v); }
  const v = G.status !== 'lobby' ? view() : null;
  return `<div class="wrap">${topBar()}${b.join('')}${body}</div>${isHost() ? hostBar() : ''}${S.modal && v ? modalHtml(v) : ''}`;
}
function qrSvg(t) { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
const joinUrl = () => `${location.origin}${location.pathname}?room=${S.code}${MOCK ? '&mock=1' : ''}`;
function viewLobby() {
  const st = S.settings || DEFAULT_SETTINGS; const ps = lobbyPlayers(); const host = isHost(); const nh = humanList().length; const total = nh + (st.bots || 0);
  const teamOk = !st.teams || K.validTeams(total); const startOk = total >= 2 && total <= 8 && teamOk;
  return `<div class="stack">
    <div class="card center"><div class="small muted">Kode room</div><div class="code">${esc(S.code)}</div>
      ${S.meta.groupName ? `<div class="small muted">Grup: <b>${esc(S.meta.groupName)}</b></div>` : '<div class="small muted">Tanpa grup</div>'}${S.meta.bandar ? '<div style="margin-top:6px"><span class="badge gold">Mode Bandar</span></div>' : ''}
      <div class="row" style="margin-top:10px"><button class="btn sm grow" data-a="qr">${S.showQR ? 'Tutup QR' : 'Tampilkan QR'}</button><button class="btn sm grow" data-a="share">Bagikan link</button></div>
      ${S.showQR ? `<div class="qr" style="margin-top:12px">${qrSvg(joinUrl())}</div>` : ''}</div>
    <div class="card"><div class="row"><h2 class="grow">Pemain (${total}/8)</h2>${startOk ? '<span class="pill on">siap</span>' : `<span class="pill warn">${!teamOk ? 'Tim: 4 atau 6' : total < 2 ? 'min. 2' : 'maks. 8'}</span>`}</div>
      <ul class="list">${ps.map(p => `<li><span class="dot ${online(p) ? 'on' : 'off'}"></span><span class="grow">${esc(p.name)}${p.uid === me ? ' <span class="badge">kamu</span>' : ''}${p.uid === S.meta.host ? ' <span class="badge gold">host</span>' : ''}</span>
        ${host && p.uid !== me ? `<button class="btn sm ghost" data-a="kick" data-v="${p.uid}">Keluarkan</button>` : ''}</li>`).join('')}
        ${Array.from({ length: st.bots || 0 }, (_, i) => `<li><span class="grow">🤖 ${BOT_NAMES[i]}</span><span class="badge">bot</span></li>`).join('')}</ul></div>
    <div class="card"><h2>Pengaturan</h2>${host ? `<div class="stack">
      <div><label>Mode</label><div class="grid3">${Object.entries(K.MODES).map(([k, m]) => `<button class="choice ${st.mode === k ? 'sel' : ''}" data-a="mode" data-v="${k}">${m.name}</button>`).join('')}</div>
        <p class="small muted" style="margin-top:6px">${{ keluarga: 'Kartu standar, tanpa tumpuk, tanpa hukuman tangkap, waktu 45 dtk.', biasa: 'Kartu standar + 🤝 Tukar Tangan + 🌀 Putar Semua.', seru: 'Biasa + combo angka kembar, 🛡️ Perisai, 👁️ Intip, dan Misi Rahasia.' }[st.mode]}</p></div>
      <div class="row"><span class="grow">🤖 Bot pengisi kursi</span><div class="stepper"><button data-a="bots" data-v="-1">−</button><span>${st.bots || 0}</span><button data-a="bots" data-v="1">+</button></div></div>
      <label class="toggle"><span><b>Mode Tim 2 orang</b><br><span class="small muted">4 atau 6 pemain (termasuk bot); rekan duduk berseberangan, sekali per ronde boleh oper 1 kartu ke pasangan.</span></span><input type="checkbox" data-a="teams" ${st.teams ? 'checked' : ''}></label>
      ${st.mode !== 'keluarga' ? `<label class="toggle"><span><b>Menumpuk +2/+4</b></span><input type="checkbox" data-a="stack" ${st.stack ? 'checked' : ''}></label>
      <label class="toggle"><span><b>Hukuman lupa KILAT!</b><br><span class="small muted">Matikan bila sinyal pemain berbeda jauh.</span></span><input type="checkbox" data-a="catchp" ${st.catchPenalty ? 'checked' : ''}></label>` : ''}
      <div><label for="ts">Waktu per giliran (dtk)</label><input id="ts" type="number" inputmode="numeric" min="10" max="120" value="${st.turnSec}" data-set="turnSec"></div>
      <button class="btn primary" data-a="start" ${startOk ? '' : 'disabled'}>Mulai</button></div>`
      : `<p>Mode: <b>${K.MODES[st.mode].name}</b>${st.teams ? ' · Mode Tim' : ''}${st.bots ? ` · ${st.bots} bot` : ''}</p><p class="small muted">Hanya host yang bisa mengubah.</p>`}</div>
    ${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? 'Tutup peringkat' : 'Lihat peringkat grup'}</button>${S.showBoard ? viewBoard() : ''}` : ''}
    ${host ? '' : '<p class="center muted">Menunggu host memulai…</p>'}${rulesCard()}</div>`;
}
function viewBoard() {
  const ps = Object.values(S.group?.kk?.players || {}).sort((a, b) => b.pts - a.pts);
  if (!ps.length) return '<div class="card muted">Belum ada ronde Kartu Kilat tercatat di grup ini.</div>';
  return `<div class="card"><h2>Peringkat Kartu Kilat</h2><table class="t"><tr><th>#</th><th>Nama</th><th class="n">Ronde</th><th class="n">Menang</th><th class="n">Poin</th></tr>
    ${ps.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td class="n">${p.rounds}</td><td class="n">${p.wins}</td><td class="n"><b>${p.pts}</b></td></tr>`).join('')}</table></div>`;
}

function viewPlay(v) {
  const p = v.pub; const nm = (id) => TR.tr(v.names[id] || (id === v.me ? L('Kamu', 'You') : id)) + (id === v.me ? L(' (kamu)', ' (you)') : '');
  const scoreLine = `<span class="pill">Ronde ${v.round}</span>`;
  if (v.status === 'roundover' && v.result) return viewRoundOver(v, nm, scoreLine);
  const mine = p.turn === v.me; const ps = pseudoState(v);
  const teamCls = (id) => p.teams ? ` t${p.teams[id]}` : '';
  const chips = p.players.map(id => {
    const ex = p.exposed.includes(id); const canCatch = ex && id !== v.me && v.exposedAt?.[id] && Date.now() - v.exposedAt[id] >= CATCH_GRACE && p.opts.catchPenalty;
    return `<div class="pchip${id === p.turn ? ' turn' : ''}${teamCls(id)}"><span>${esc(nm(id))}</span><span class="cnt">🃏${p.counts[id]}</span>${ex && id === v.me ? '<span class="badge red">KILAT!?</span>' : ''}
      ${canCatch ? `<button class="btn sm primary" style="min-height:30px;padding:4px 8px" data-a="catch" data-v="${id}">Tangkap!</button>` : ''}</div>`;
  }).join('');
  const lastTxt = p.last ? `${p.last.by ? esc(nm(p.last.by)) + ': ' : ''}${esc(TR.tr(p.last.text))}${p.last.target ? ' → ' + esc(nm(p.last.target)) : ''}` : '';
  const pend = p.pending ? `<div class="banner ${mine ? 'bad' : 'warn'} center" data-notr><b>+${p.pending}</b> ${L('menunggu', 'waiting for')} ${esc(nm(p.turn))}${mine ? L(': tumpuk' + (p.opts.mode === 'seru' ? ', tangkis Perisai,' : '') + ' atau ambil.', ': stack' + (p.opts.mode === 'seru' ? ', block with a Shield,' : '') + ' or draw.') : ''}</div>` : '';
  const sel = new Set(S.sel);
  const handHtml = v.hand.map(c => {
    const playable = mine && K.isPlayable(ps, c) && (!v.drew || c.id === v.drew);
    const comboable = mine && sel.size && p.opts.mode === 'seru' && !p.pending && !v.drew && K.isNumber(c) && v.hand.filter(x => sel.has(x.id)).every(x => K.isNumber(x) && x.v === c.v);
    return cardHtml(c, (sel.has(c.id) ? 'sel ' : '') + (mine && !playable && !comboable && !sel.has(c.id) ? 'dim' : ''), `data-a="card" data-v="${c.id}"`);
  }).join('');
  const canKilat = v.hand.length <= 2 && v.hand.length > 0 && p.opts.catchPenalty && !p.winner;
  const partnerBtn = p.teams && mine && !p.pending && !v.drew && !(p.passUsed || {})[v.me] && S.sel.length === 1 && v.hand.length > 1;
  const mission = v.mission ? `<details class="card"><summary><b>🎯 Misi rahasiamu</b></summary><p class="small" style="margin-top:6px">${esc(K.MISSIONS[v.mission].text)} <b>(+${K.MISSIONS[v.mission].bonus})</b></p></details>` : '';
  const peek = v.peek ? `<div class="card"><h3>👁️ Kartu ${esc(nm(v.peek.target))}</h3><div class="hand">${(v.peek.cards || []).map(c => cardHtml(c)).join('')}</div></div>` : '';
  const spectator = !p.players.includes(v.me);
  return `<div class="row" style="margin-bottom:8px">${scoreLine}<span class="pill">${K.MODES[p.opts.mode].name}${p.teams ? ' · Tim' : ''}</span><span class="grow"></span>${v.turnEndsAt && !v.solo ? `<span class="pill" data-endspill="${v.turnEndsAt}">--</span>` : ''}</div>
    <div class="pchips">${chips}</div>
    <div class="card" style="margin-top:10px"><div class="table-area">
      <div class="center">${cardHtml(p.top, 'big')}<div style="margin-top:6px"><span class="colorpill ${p.color}">${K.COLOR_NAME[p.color]}</span></div></div>
      <div class="center"><div class="kcard back" style="margin:0 auto"></div><div class="small muted" style="margin-top:4px">${p.deck} kartu</div><div style="font-size:22px">${p.dir === 1 ? '↻' : '↺'}</div></div></div>
      <p class="small muted center" style="margin:6px 0 0" data-notr>${lastTxt}</p></div>
    ${pend}
    ${spectator ? '<div class="card muted center">Kamu menonton (Bandar).</div>' : `
    <div class="card" style="margin-top:10px"><div class="row"><b class="grow">${mine ? (v.drew ? 'Mainkan kartu yang baru diambil, atau lewati' : 'Giliranmu!') : L('Giliran ' + esc(nm(p.turn)), esc(nm(p.turn)) + "'s turn")}</b><span class="small muted">${v.hand.length} kartu</span></div>
      <div class="hand">${handHtml || '<span class="muted">Kartumu habis!</span>'}</div></div>
    ${peek}${mission}
    <div class="actionbar">
      ${mine ? `<button class="btn primary" data-a="play" ${S.sel.length ? '' : 'disabled'}>Mainkan${S.sel.length > 1 ? ' ' + S.sel.length : ''}</button>
        ${v.drew ? '<button class="btn" data-a="pass">Lewat</button>' : `<button class="btn" data-a="draw">${p.pending ? 'Ambil ' + p.pending : 'Ambil kartu'}</button>`}
        ${partnerBtn ? '<button class="btn" data-a="partner">Oper ke pasangan</button>' : ''}` : ''}
      ${canKilat ? '<button class="btn kilat" data-a="kilat">⚡ KILAT!</button>' : ''}
    </div>`}`;
}
function viewRoundOver(v, nm, scoreLine) {
  const r = v.result; const p = v.pub;
  const rows = p.players.map(id => {
    const hand = r.hands?.[id] || []; const m = r.missions?.[id];
    return `<tr><td>${esc(nm(id))}${(r.winners || []).includes(id) ? ' 🏆' : ''}${m?.id ? `<div class="small muted">🎯 ${m.ok ? '✅' : '❌'} ${esc(K.MISSIONS[m.id].text)}</div>` : ''}</td>
      <td class="n">${hand.length}</td><td class="n"><b>${r.pts?.[id] ? '+' + r.pts[id] : 0}</b></td><td class="n">${v.scores?.[id] || 0}</td></tr>`;
  }).join('');
  return `<div class="row" style="margin-bottom:8px">${scoreLine}</div><div class="card stack"><div class="win" data-notr>⚡ ${L(`${esc(nm(r.winner))} menang ronde!`, `${esc(nm(r.winner))} wins the round!`)}</div>
    <p class="center muted small" data-notr>${L(`${p.teams ? 'Tim pemenang' : 'Pemenang'} mendapat ${r.base} poin dari sisa kartu lawan.`, `${p.teams ? 'The winning team scores' : 'The winner scores'} ${r.base} points from rivals' remaining cards.`)}</p>
    <table class="t"><tr><th>Pemain</th><th class="n">Sisa</th><th class="n">Ronde</th><th class="n">Total</th></tr>${rows}</table>
    ${v.solo ? '<div class="grid2"><button class="btn primary" data-a="solonext">Ronde berikutnya</button><button class="btn" data-a="soloquit">Selesai</button></div>'
      : (!isHost() ? '<p class="center muted">Menunggu host memulai ronde berikutnya…</p>' : '')}</div>
    ${!v.solo && S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? 'Tutup peringkat' : 'Lihat peringkat grup'}</button>${S.showBoard ? viewBoard() : ''}` : ''}`;
}
function modalHtml(v) {
  const m = S.modal; const p = v.pub; const nm = (id) => TR.tr(v.names[id] || id);
  if (m.kind === 'color') return `<div class="modal-bg"><div class="modal stack"><h3>Pilih warna</h3><div class="grid2">
    ${K.COLORS.map(c => `<button class="colorbtn" style="background:${{ R: '#d9363e', Y: '#e8a90f', G: '#1f9c58', B: '#2a6fd6' }[c]}" data-a="color" data-v="${c}">${K.COLOR_NAME[c]}</button>`).join('')}</div>
    <button class="btn ghost" data-a="cancel">Batal</button></div></div>`;
  if (m.kind === 'target') return `<div class="modal-bg"><div class="modal stack"><h3>${m.card === 'swap' ? 'Tukar kartu dengan siapa?' : 'Intip kartu siapa?'}</h3>
    ${p.players.filter(id => id !== v.me).map(id => `<button class="btn" data-a="target" data-v="${id}">${esc(nm(id))} · ${p.counts[id]} kartu</button>`).join('')}<button class="btn ghost" data-a="cancel">Batal</button></div></div>`;
  return '';
}
function hostBar() {
  const G = g(); const b = [];
  if (G.status === 'play') b.push(['end', 'Akhiri ronde']);
  if (G.status === 'roundover') { b.push(['next', 'Ronde berikutnya', 'primary']); b.push(['lobby', 'Ke lobby']); }
  if (!b.length) return '';
  return `<div class="hostbar"><div class="inner"><div class="tag">Kendali host</div>${b.map(([a, l, c]) => `<button class="btn sm ${c || ''}" data-a="h" data-v="${a}">${l}</button>`).join('')}</div></div>`;
}
function updateTimers() {
  document.querySelectorAll('[data-endspill]').forEach(el => { const left = Math.max(0, Math.ceil((+el.dataset.endspill - now()) / 1000)); el.textContent = '⏱ ' + left; el.classList.toggle('bad', left <= 5); });
}

// ---------- interaksi ----------
async function saveSettings(patch) { const st = { ...(S.settings || DEFAULT_SETTINGS), ...patch }; LS.set('kk_settings', st); await db.set(R('settings'), st).catch(e => toast('Gagal menyimpan: ' + (e.code || e.message))); }
function onPlay() {
  const v = view(); if (!v || !S.sel.length) return;
  const cards = S.sel.map(id => v.hand.find(c => c.id === id)).filter(Boolean);
  const last = cards[cards.length - 1];
  const err = K.checkPlay(pseudoState(v), v.me, S.sel, K.WILD.has(last.v) ? 'R' : null, (last.v === 'swap' || last.v === 'peek') ? v.pub.players.find(x => x !== v.me) : null);
  if (err) return toast(err);
  if (last.v === 'swap' || last.v === 'peek') { S.modal = { kind: 'target', card: last.v, cards: [...S.sel] }; return render(); }
  if (K.WILD.has(last.v)) { S.modal = { kind: 'color', cards: [...S.sel] }; return render(); }
  sendMove({ type: 'play', cards: [...S.sel] });
}
app.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el) return; const a = el.dataset.a, v = el.dataset.v;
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
    case 'share': { const url = joinUrl(); try { if (navigator.share) await navigator.share({ title: 'Kartu Kilat', text: `Gabung room ${S.code}`, url }); else { await navigator.clipboard.writeText(url); toast('Link disalin.'); } } catch {} break; }
    case 'kick': if (confirmT('Keluarkan pemain ini?')) await db.remove(R(`players/${v}`)); break;
    case 'mode': await saveSettings({ mode: v, turnSec: K.MODES[v].turnSec }); break;
    case 'bots': { const st = S.settings || DEFAULT_SETTINGS; const nh = humanList().length; const b = Math.max(0, Math.min(7, Math.min(8 - nh, (st.bots || 0) + +v))); await saveSettings({ bots: b }); break; }
    case 'teams': await saveSettings({ teams: el.checked }); break;
    case 'stack': await saveSettings({ stack: el.checked }); break;
    case 'catchp': await saveSettings({ catchPenalty: el.checked }); break;
    case 'start': await startRound(true); break;
    case 'card': { const i = S.sel.indexOf(v); if (i >= 0) S.sel.splice(i, 1); else { const vw = view(); const c = vw.hand.find(x => x.id === v); const first = vw.hand.find(x => x.id === S.sel[0]);
      if (S.sel.length && !(vw.pub.opts.mode === 'seru' && K.isNumber(c) && first && K.isNumber(first) && first.v === c.v)) S.sel = []; S.sel.push(v); } render(); break; }
    case 'play': onPlay(); break;
    case 'draw': sendMove({ type: 'draw' }); break;
    case 'pass': sendMove({ type: 'pass' }); break;
    case 'partner': sendMove({ type: 'partner', card: S.sel[0] }); break;
    case 'color': sendMove({ type: 'play', cards: S.modal.cards, color: v, target: S.modal.target || null }); break;
    case 'target': { const vw = view(); const last = vw.hand.find(c => c.id === S.modal.cards.at(-1)); if (last.v === 'swap') { S.modal = { kind: 'color', cards: S.modal.cards, target: v }; render(); } else sendMove({ type: 'play', cards: S.modal.cards, target: v }); break; }
    case 'cancel': S.modal = null; render(); break;
    case 'kilat': await sendKilat(); break;
    case 'catch': await sendCatch(v); break;
    case 'h': await hostAction(v); break;
    case 'takeover': await takeOver(); break;
    case 'sbots': S.soloCfg.bots = Math.max(1, Math.min(5, S.soloCfg.bots + +v)); render(); break;
    case 'smode': S.soloCfg.mode = v; render(); break;
    case 'solo': soloStart(false); break;
    case 'solonext': soloStart(true); break;
    case 'soloquit': if (!S.solo?.result && !confirmT('Akhiri main solo?')) return; S.solo = null; S.sel = []; render(); break;
  }
});
app.addEventListener('change', async (ev) => {
  const el = ev.target; if (el.id === 'nm') LS.set('name', el.value.trim().slice(0, 20));
  if (el.dataset.set) await saveSettings({ [el.dataset.set]: Math.max(10, Math.min(120, parseInt(el.value, 10) || 30)) });
});
app.addEventListener('input', (ev) => { if (ev.target.id === 'nm') LS.set('name', ev.target.value.trim().slice(0, 20)); });

boot();
