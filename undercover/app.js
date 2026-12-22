// The Undercover Samurai — tampilan + sambungan antar-HP.
// Model: HP host menjadi "wasit" (menjalankan aturan); semua status permainan tersimpan di database
// sehingga host bisa diambil alih pemain lain bila HP host mati.

import { connect, TS, MOCK } from '../js/db.js';
import { keepDetails } from '../js/keep-open.js';
import { getLang, setLang, L } from '../js/i18n.js';
import { sfx, onChange, quietTaps, barButtons } from '../js/sfx.js';
import { makeTranslator } from '../js/tr.js';
import { EXACT, PATTERNS } from './en.js';
const TR = makeTranslator(EXACT, PATTERNS);
const confirmT = (m) => confirm(TR.tr(m));
import * as E from './engine.js';
import { BANK, CATEGORY_LABEL } from './words.js';
import { BANK_EN, CATEGORY_LABEL_EN } from './words-en.js';
const bankOf = (st) => (st?.wordLang === 'en' ? BANK_EN : BANK);
const catLabel = (c) => (getLang() === 'en' ? CATEGORY_LABEL_EN : CATEGORY_LABEL)[c] || c;
import qrcode from '../js/qrcode.mjs';

const VERSION = '0.2.1';
const app = document.getElementById('app');
const restoreDetails = keepDetails(app);
const PAIRS = Object.fromEntries([...BANK, ...BANK_EN].map(p => [p.id, p]));
const HOST_STALE_MS = 30000;

// ---------- penyimpanan lokal (awalan mwg_ agar tidak bertabrakan dengan SakuSKO) ----------
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('mwg_' + k); } catch {} },
};

const DEFAULT_SETTINGS = {
  mode: 'medis', mix: { umum: 50, medis: 30, sm: 20 }, clueSec: 20, discussSec: 90, roninHint: false, comp: null, wordLang: getLang(), firstPasses: 1,
};

let db = null, me = null;
const S = {
  code: null, meta: null, settings: null, game: null, players: null, secret: null,
  hostonly: null, acts: null, group: null, connected: true, error: null,
  screen: 'home', homeTab: null, voteSel: null, specSel: null, guessText: '', holding: false, showQR: false, showBoard: false,
};
let roomUnsubs = [], hostUnsubs = [], groupUnsub = null, busy = false, lastTurnBuzz = '';

// ---------- util ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = (p = '') => `rooms/${S.code}${p ? '/' + p : ''}`;
const isHost = () => !!(S.meta && S.meta.host === me);
const g = () => S.game || { status: 'lobby' };
const nameOf = (uid) => g().names?.[uid] || S.players?.[uid]?.name || 'Pemain';
const aliveIds = () => Object.keys(g().alive || {});
const participants = () => g().part || [];
const amPlaying = () => participants().includes(me);
const amAlive = () => !!g().alive?.[me];
const secs = (ms) => Math.max(0, Math.ceil(ms / 1000));
function toast(msg, ms = 2600) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = TR.tr(msg); document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function lobbyPlayers() {
  const ps = Object.entries(S.players || {}).map(([uid, p]) => ({ uid, ...p }));
  return ps.sort((a, b) => (a.joined || 0) - (b.joined || 0));
}
const online = (p) => p && p.seen && db.now() - p.seen < 40000;
const hostStale = () => S.meta && S.meta.hostSeen && db.now() - S.meta.hostSeen > HOST_STALE_MS;

// ---------- mulai ----------
async function boot() {
  render();
  try { db = await connect(); me = db.uid; }
  catch (e) { S.error = String(e.code || e.message); render(); window.addEventListener('online', () => location.reload(), { once: true }); return; }
  db.onConnection((c) => { S.connected = c; render(); });
  const params = new URLSearchParams(location.search);
  const qRoom = (params.get('room') || '').toUpperCase();
  const saved = LS.get('uc_room');
  if (qRoom && /^[A-Z]{4}$/.test(qRoom) && qRoom !== saved) { S.joinCode = qRoom; S.homeTab = 'join'; }
  else if (saved) { await enterRoom(saved, true); }
  render();
  setInterval(tick, 1000);
  setInterval(heartbeat, 10000);
  setInterval(updateTimers, 250);
}

// ---------- grup ----------
async function createGroup(name) {
  name = name.trim().slice(0, 30);
  if (!name) return toast('Isi nama grup dulu.');
  let id;
  for (let i = 0; i < 5; i++) { id = E.roomCode(Math.random, 6); if (!(await db.get(`groups/${id}/name`))) break; }
  await db.set(`groups/${id}`, { name, created: TS });
  LS.set('uc_group', { id, name });
  toast(`Grup "${name}" dibuat. Kode grup: ${id}`, 4000);
  S.homeTab = null; render();
}
async function joinGroup(id) {
  id = id.trim().toUpperCase();
  const name = await db.get(`groups/${id}/name`);
  if (!name) return toast('Kode grup tidak ditemukan.');
  LS.set('uc_group', { id, name }); S.homeTab = null; render();
}

// ---------- room ----------
async function createRoom(bandar) {
  const name = (LS.get('name') || '').trim();
  if (!name) return toast('Isi namamu dulu.');
  const grp = LS.get('uc_group');
  let code = null;
  for (let i = 0; i < 8; i++) {
    const c = E.roomCode();
    const meta = await db.get(`rooms/${c}/meta`).catch(() => ({ createdAt: Date.now() }));
    if (!meta || (meta.createdAt && db.now() - meta.createdAt > 86400000)) { code = c; break; }
  }
  if (!code) return toast('Gagal membuat room, coba lagi.');
  const settings = { ...DEFAULT_SETTINGS, ...(LS.get('uc_settings') || {}), comp: null };
  const room = {
    meta: { host: me, hostSeen: TS, createdAt: TS, bandar: !!bandar, group: grp?.id || null, groupName: grp?.name || null, game: 'uc', v: VERSION },
    settings, game: { status: 'lobby', no: 0 },
    players: bandar ? null : { [me]: { name, joined: TS, seen: TS } },
  };
  try { await db.set(`rooms/${code}`, room); }
  catch (e) { return toast('Gagal membuat room: ' + (e.code || e.message)); }
  await enterRoom(code);
}

async function joinRoom(code) {
  code = (code || '').trim().toUpperCase();
  const name = (LS.get('name') || '').trim();
  if (!name) return toast('Isi namamu dulu.');
  if (!/^[A-Z]{4}$/.test(code)) return toast('Kode room terdiri dari 4 huruf.');
  const meta = await db.get(`rooms/${code}/meta`).catch(() => null);
  if (!meta || db.now() - (meta.createdAt || 0) > 86400000) return toast('Room tidak ditemukan atau sudah kedaluwarsa.');
  if (meta.game && meta.game !== 'uc') return toast('Kode ini untuk game lain. Buka game itu dari beranda.');
  const mine = await db.get(`rooms/${code}/players/${me}`);
  if (mine) await db.update(`rooms/${code}/players/${me}`, { name, seen: TS });
  else {
    const ps = (await db.get(`rooms/${code}/players`)) || {};
    if (Object.keys(ps).length >= E.MAX_PLAYERS + 4) return toast('Room penuh.');
    await db.set(`rooms/${code}/players/${me}`, { name, joined: TS, seen: TS });
  }
  await enterRoom(code);
}

async function enterRoom(code, resuming = false) {
  leaveListeners();
  const meta = await db.get(`rooms/${code}/meta`).catch(() => null);
  if (!meta || db.now() - (meta.createdAt || 0) > 86400000 || (meta.game && meta.game !== 'uc')) { LS.del('uc_room'); if (!resuming) toast('Room tidak ditemukan.'); return; }
  const mine = await db.get(`rooms/${code}/players/${me}`).catch(() => null);
  if (!mine && meta.host !== me) { LS.del('uc_room'); return; }
  S.code = code; LS.set('uc_room', code);
  history.replaceState(null, '', location.pathname + (MOCK ? '?mock=1' : ''));
  const sub = (p, key) => roomUnsubs.push(db.listen(R(p), (v) => { S[key] = v; onState(); }, (e) => console.warn(p, e)));
  sub('meta', 'meta'); sub('settings', 'settings'); sub('game', 'game'); sub('players', 'players'); sub(`secret/${me}`, 'secret');
  heartbeat(); wakeLock();
}

function leaveListeners() {
  roomUnsubs.forEach(u => u()); roomUnsubs = [];
  hostUnsubs.forEach(u => u()); hostUnsubs = [];
  if (groupUnsub) { groupUnsub(); groupUnsub = null; }
  Object.assign(S, { code: null, meta: null, settings: null, game: null, players: null, secret: null, hostonly: null, acts: null, group: null, _hostListening: false, _groupId: null });
}

async function leaveRoom() {
  if (!confirmT('Keluar dari room?')) return;
  const code = S.code;
  try { if (g().status === 'lobby' && S.players?.[me]) await db.remove(`rooms/${code}/players/${me}`); } catch {}
  LS.del('uc_room'); leaveListeners(); S.screen = 'home'; render();
}

function onState() {
  // host berganti → pasang/lepas pendengar khusus host
  if (isHost() && !S._hostListening) {
    S._hostListening = true;
    hostUnsubs.push(db.listen(R('hostonly'), v => { S.hostonly = v; onState(); }));
    hostUnsubs.push(db.listen(R('acts'), v => { S.acts = v; onState(); }));
  } else if (!isHost() && S._hostListening) {
    S._hostListening = false; hostUnsubs.forEach(u => u()); hostUnsubs = []; S.hostonly = null; S.acts = null;
  }
  const gid = S.meta?.group || null;
  if (gid !== S._groupId) {
    if (groupUnsub) groupUnsub();
    S._groupId = gid; S.group = null; groupUnsub = gid ? db.listen(`groups/${gid}`, v => { S.group = v; render(); }) : null;
  }
  // pemain dikeluarkan host
  if (S.code && S.players && !S.players[me] && S.meta && S.meta.host !== me && g().status === 'lobby' && S._seenSelf) {
    LS.del('uc_room'); leaveListeners(); toast('Kamu dikeluarkan dari room.'); render(); return;
  }
  if (S.players?.[me]) S._seenSelf = true;
  buzzIfMyTurn();
  render();
  direct();
}

function heartbeat() {
  if (!db || !S.code) return;
  if (isHost()) db.update(R('meta'), { hostSeen: TS }).catch(() => {});
  if (S.players?.[me]) db.update(R(`players/${me}`), { seen: TS }).catch(() => {});
}
let tickN = 0;
function tick() {
  if (!S.code) return;
  direct();
  const typing = document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName);
  if (++tickN % 5 === 0 && !typing && !S.holding) render();
}

let lock = null;
async function wakeLock() {
  try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.code) { wakeLock(); heartbeat(); } });

function buzzIfMyTurn() {
  const G = g();
  let cur = null;
  if (G.status === 'clue') cur = G.order?.[G.turn];
  if (G.status === 'tie') cur = G.tie?.[G.tieTurn];
  const key = `${G.no}-${G.status}-${G.round}-${G.pass || 1}-${G.turn}-${G.tieTurn}`;
  if (cur === me && key !== lastTurnBuzz) { lastTurnBuzz = key; try { navigator.vibrate?.([120, 80, 120]); } catch {} }
}

// ---------- aksi pemain (ditulis ke acts/uid, hanya dibaca host) ----------
const act = (obj) => db.update(R(`acts/${me}`), obj).catch(e => toast('Gagal mengirim: ' + (e.code || e.message)));

// ---------- WASIT (hanya berjalan di HP host) ----------
function hist() { // riwayat peran untuk pembagian adil
  if (S.group?.players) return Object.fromEntries(Object.entries(S.group.players).map(([k, v]) => [k, { games: v.games || 0, imp: v.imp || 0 }]));
  return LS.get('uc_hist', {});
}
function retiredSet() {
  const out = new Set();
  for (const [pid, votes] of Object.entries(S.group?.ratings || {})) {
    const vals = Object.values(votes); const down = vals.filter(v => v < 0).length, up = vals.filter(v => v > 0).length;
    if (down >= 3 && down > up) out.add(pid);
  }
  return out;
}

async function startGame() {
  if (busy) return; busy = true;
  try {
    const st = S.settings || DEFAULT_SETTINGS;
    const plist = lobbyPlayers().filter(p => !(S.meta.bandar && p.uid === S.meta.host));
    const n = plist.length;
    if (n < E.MIN_PLAYERS || n > E.MAX_PLAYERS) { toast(`Butuh ${E.MIN_PLAYERS}–${E.MAX_PLAYERS} pemain (sekarang ${n}).`); return; }
    let comp = st.comp && st.comp.n === n ? { samurai: st.comp.samurai, ninja: st.comp.ninja, ronin: st.comp.ronin } : E.composition(n);
    if (E.validComposition(comp, n)) comp = E.composition(n);
    const roles = E.assignRoles(plist.map(p => ({ id: p.uid, key: E.nameKey(p.name) })), comp, hist());
    const mix = st.mode === 'medis' ? st.mix : st.mode === 'keluarga' ? { keluarga: 1 } : { umum: 1 };
    const used = new Set(Object.keys(S.group ? (S.group.used || {}) : LS.get('uc_used', {})));
    const bank = bankOf(st);
    const { pair, resetCat } = E.pickPair(bank, mix, used, retiredSet());
    const w = E.wordsFor(pair);
    const secret = {}, names = {};
    const no = (g().no || 0) + 1;
    for (const p of plist) {
      names[p.uid] = p.name;
      secret[p.uid] = roles[p.uid] === E.RONIN
        ? { no, ronin: true, hint: st.roninHint ? pair.hint : null }
        : { no, word: roles[p.uid] === E.NINJA ? w.ninjaWord : w.samuraiWord };
    }
    const game = { no, status: 'reveal', round: 1, part: plist.map(p => p.uid), names, alive: Object.fromEntries(plist.map(p => [p.uid, true])),
      out: null, readyCount: 0, startedAt: TS, mode: st.mode, comp };
    await db.update(R(), {
      hostonly: { no, pairId: pair.id, cat: pair.cat, hint: pair.hint, samuraiWord: w.samuraiWord, ninjaWord: w.ninjaWord, samuraiSyn: w.samuraiSyn, roles },
      secret, game,
    });
    // anti-ulang kata
    if (S.group) {
      const upd = { [pair.id]: true };
      if (resetCat) bank.filter(p => p.cat === resetCat && p.id !== pair.id).forEach(p => { upd[p.id] = null; });
      await db.update(`groups/${S.meta.group}/used`, upd);
    } else {
      const u = LS.get('uc_used', {});
      if (resetCat) bank.filter(p => p.cat === resetCat).forEach(p => delete u[p.id]);
      u[pair.id] = true; LS.set('uc_used', u);
    }
  } catch (e) { toast('Gagal memulai: ' + (e.code || e.message)); console.error(e); }
  finally { busy = false; }
}

const G2 = (patch) => db.update(R('game'), patch);
const roles = () => S.hostonly?.roles || {};

async function goClue(round) {
  const st = S.settings || DEFAULT_SETTINGS;
  const order = E.turnOrder(aliveIds(), roles());
  await G2({ status: 'clue', round, order, pass: 1, turn: 0, endsAt: db.now() + st.clueSec * 1000, tie: null, pending: null, vn: 0 });
}
// kunci 'selesai' per giliran; putaran pertama bisa 2× petunjuk (pengaturan host), lintasan kedua pakai kunci berbeda
const clueKey = (G) => `${G.no}-${G.round}-c${(G.pass || 1) > 1 ? 'b' : ''}${G.turn}`;
const passesOf = (G, st) => ((G.round || 1) === 1 ? Math.max(1, Math.min(2, st.firstPasses || 1)) : 1);
async function nextTurn() {
  const G = g(); const st = S.settings || DEFAULT_SETTINGS;
  if (G.turn + 1 < (G.order || []).length) await G2({ turn: G.turn + 1, endsAt: db.now() + st.clueSec * 1000 });
  else if ((G.pass || 1) < passesOf(G, st)) await G2({ pass: (G.pass || 1) + 1, turn: 0, endsAt: db.now() + st.clueSec * 1000 });
  else await G2({ status: 'discuss', endsAt: st.discussSec > 0 ? db.now() + st.discussSec * 1000 : null });
}
async function goVote(cand, vn) {
  const G = g();
  await G2({ status: 'vote', cand, vn, vkey: `${G.no}-${G.round}-${vn}`, voteCount: 0, endsAt: null });
}
function currentVotes() {
  const G = g(); const out = {};
  for (const uid of aliveIds()) { const v = S.acts?.[uid]?.vote; if (v && v.key === G.vkey) out[uid] = v.target; }
  return out;
}
async function resolveVote() {
  const G = g(); const votes = currentVotes();
  const t = E.tally(votes, G.cand);
  const counts = t.counts;
  if (t.top.length === 1) return goOut(t.top[0], counts, false);
  if ((G.vn || 0) === 0) {
    const st = S.settings || DEFAULT_SETTINGS;
    return G2({ status: 'tie', tie: t.top, tieTurn: 0, endsAt: db.now() + st.clueSec * 1000, lastCounts: counts });
  }
  const pick = t.top[Math.floor(Math.random() * t.top.length)];
  return goOut(pick, counts, true);
}
async function nextTieTurn() {
  const G = g(); const st = S.settings || DEFAULT_SETTINGS;
  if (G.tieTurn + 1 < (G.tie || []).length) await G2({ tieTurn: G.tieTurn + 1, endsAt: db.now() + st.clueSec * 1000 });
  else await goVote(G.tie, (G.vn || 0) + 1);
}
async function goOut(uid, counts, drawn) {
  const G = g();
  await G2({ status: 'out', pending: uid, lastCounts: counts, drawn: !!drawn, okey: `${G.no}-${G.round}-o`, endsAt: null });
}
async function revealOut() {
  const G = g(); const uid = G.pending; const role = roles()[uid];
  const out = [...(G.out || []), { uid, role, round: G.round }];
  const alive = { ...(G.alive || {}) }; delete alive[uid];
  if (role === E.RONIN) {
    await G2({ status: 'ronin', out, alive, roninUid: uid, rkey: `${G.no}-${G.round}-r`, pending: null });
  } else {
    await G2({ out, alive, pending: null });
    await afterElimination(Object.keys(alive));
  }
}
async function afterElimination(alive) {
  const w = E.checkWin(alive, roles());
  if (w) return finish(w);
  return goClue((g().round || 1) + 1);
}
async function judgeRonin(text) {
  const H = S.hostonly; const G = g();
  if (E.matchGuess(text, H.samuraiWord, H.samuraiSyn || [])) return finish('ronin', G.roninUid, { text, how: 'cocok' });
  await G2({ status: 'accept', roninGuess: { uid: G.roninUid, text }, akey: `${G.no}-${G.round}-a`, acceptCount: 0 });
}
function acceptVoters() { const G = g(); return participants().filter(u => u !== G.roninUid); }
function currentAccepts() {
  const G = g(); const out = {};
  for (const u of acceptVoters()) { const a = S.acts?.[u]?.accept; if (a && a.key === G.akey) out[u] = a.val; }
  return out;
}
async function resolveAccept() {
  const G = g(); const vals = Object.values(currentAccepts());
  const yes = vals.filter(Boolean).length, no = vals.length - yes;
  if (yes > no) return finish('ronin', G.roninUid, { text: G.roninGuess.text, how: 'diterima', yes, no });
  await G2({ roninGuess: { ...G.roninGuess, rejected: true, yes, no, round: G.round } });
  await afterElimination(aliveIds());
}
async function finish(winner, roninUid = null, roninInfo = null) {
  const G = g(); const H = S.hostonly; const rl = roles();
  const pts = E.points(winner, rl, roninUid);
  const spec = {};
  for (const u of participants()) {
    const s = S.acts?.[u]?.spec;
    if (s && s.no === G.no && s.target) { const hit = rl[s.target] !== E.SAMURAI; spec[u] = { target: s.target, hit }; if (hit) pts[u] = (pts[u] || 0) + 1; }
  }
  await G2({
    status: 'over', winner, roninUid, roninInfo, pts, spec, saved: false, endsAt: null,
    reveal: { roles: rl, samuraiWord: H.samuraiWord, ninjaWord: H.ninjaWord, pairId: H.pairId, cat: H.cat, hint: H.hint },
  });
}
function onWinningTeam(winner, role, uid, roninUid) {
  if (winner === 'ronin') return uid === roninUid;
  if (winner === E.SAMURAI) return role === E.SAMURAI;
  return role !== E.SAMURAI;
}
async function saveResults() {
  const G = g(); const rl = G.reveal.roles;
  const rows = participants().map(u => {
    const key = E.nameKey(nameOf(u)); const role = rl[u];
    return { key, name: nameOf(u), role, win: onWinningTeam(G.winner, role, u, G.roninUid), pts: G.pts?.[u] || 0, spec: G.spec?.[u]?.hit ? 1 : 0 };
  });
  if (S.meta.group) {
    await db.transaction(`groups/${S.meta.group}/players`, (cur) => {
      cur = cur || {};
      for (const r of rows) {
        const p = cur[r.key] || { name: r.name, games: 0, imp: 0, wins: 0, pts: 0, sam: 0, nin: 0, ron: 0, spec: 0 };
        p.name = r.name; p.games++; if (r.role !== E.SAMURAI) p.imp++; if (r.win) p.wins++; p.pts += r.pts;
        if (r.role === E.SAMURAI) p.sam++; if (r.role === E.NINJA) p.nin++; if (r.role === E.RONIN) p.ron++; p.spec += r.spec;
        cur[r.key] = p;
      }
      return cur;
    });
    await db.update(`groups/${S.meta.group}/games`, { [`${S.code}-${G.no}-${Date.now()}`]: { at: TS, pair: G.reveal.pairId, winner: G.winner, n: rows.length } });
  } else {
    const h = LS.get('uc_hist', {});
    for (const r of rows) { const x = h[r.key] || { games: 0, imp: 0 }; x.games++; if (r.role !== E.SAMURAI) x.imp++; h[r.key] = x; }
    LS.set('uc_hist', h);
  }
  await G2({ saved: true });
}

async function direct() {
  if (!db || !S.code || !isHost() || busy) return;
  const G = g(); const now = db.now(); const acts = S.acts || {};
  if (G.status !== 'lobby' && G.status !== 'over' && (!S.hostonly || S.hostonly.no !== G.no)) return; // tunggu data host game ini termuat
  busy = true;
  try {
    switch (G.status) {
      case 'reveal': {
        const ready = participants().filter(u => acts[u]?.ready === G.no).length;
        if (ready !== G.readyCount) await G2({ readyCount: ready });
        if (ready >= participants().length) await goClue(1);
        break;
      }
      case 'clue': {
        const cur = G.order?.[G.turn];
        const done = acts[cur]?.done === clueKey(G);
        if (done || !G.alive?.[cur] || (G.endsAt && now > G.endsAt + 1500)) await nextTurn();
        break;
      }
      case 'discuss': if (G.endsAt && now > G.endsAt) await goVote(aliveIds(), 0); break;
      case 'tie': {
        const cur = G.tie?.[G.tieTurn];
        const done = acts[cur]?.done === `${G.no}-${G.round}-t${G.vn || 0}-${G.tieTurn}`;
        if (done || (G.endsAt && now > G.endsAt + 1500)) await nextTieTurn();
        break;
      }
      case 'vote': {
        const n = Object.keys(currentVotes()).length;
        if (n !== G.voteCount) await G2({ voteCount: n });
        if (n >= aliveIds().length) await resolveVote();
        break;
      }
      case 'out': if (acts[G.pending]?.done === G.okey) await revealOut(); break;
      case 'ronin': {
        const r = acts[G.roninUid]?.ronin;
        if (r && r.key === G.rkey) await judgeRonin(r.text);
        break;
      }
      case 'accept': {
        const n = Object.keys(currentAccepts()).length;
        if (n !== G.acceptCount) await G2({ acceptCount: n });
        if (n >= acceptVoters().length) await resolveAccept();
        break;
      }
      case 'over': if (G.saved === false) await saveResults(); break;
    }
  } catch (e) { console.error('wasit', e); }
  finally { busy = false; }
}

// tombol-tombol host
async function hostAction(a) {
  if (busy) return; busy = true;
  try {
    const G = g();
    if (a === 'skip') G.status === 'tie' ? await nextTieTurn() : await nextTurn();
    if (a === 'vote') await goVote(aliveIds(), 0);
    if (a === 'count') await resolveVote();
    if (a === 'reveal') await revealOut();
    if (a === 'acceptnow') await resolveAccept();
    if (a === 'roninskip') await G2({ status: 'accept', roninGuess: { uid: G.roninUid, text: '(tidak menebak)' }, akey: `${G.no}-${G.round}-a`, acceptCount: 0 });
    if (a === 'goclue') await goClue(1);
    if (a === 'lobby') await G2({ status: 'lobby' });
    if (a === 'end') { if (confirmT('Akhiri game ini? Peran dan kata akan dibuka tanpa pemenang.')) await G2({ status: 'over', winner: 'none', pts: {}, spec: {}, saved: true,
      reveal: { roles: roles(), samuraiWord: S.hostonly.samuraiWord, ninjaWord: S.hostonly.ninjaWord, pairId: S.hostonly.pairId, cat: S.hostonly.cat, hint: S.hostonly.hint } }); }
  } catch (e) { toast('Gagal: ' + (e.code || e.message)); }
  finally { busy = false; }
  if (a === 'again') await startGame();
}

async function takeOver() {
  try { await db.update(R('meta'), { host: me, hostSeen: TS }); toast('Kamu sekarang host.'); }
  catch (e) { toast('Belum bisa mengambil alih: ' + (e.code || e.message)); }
}

// ---------- TAMPILAN ----------
// ---------- suara: hanya saat babak berganti, bunyinya sama di semua HP ----------
quietTaps();
function fx() { const st = S.code && S.game?.status; if (st) onChange('uc' + S.code, st, 0, null, () => sfx({ over: 'win', tie: 'check', vote: 'check', out: 'gong', clue: 'turn', lobby: 'morning' }[st] || 'reveal')); }
function render() {
  const keep = document.activeElement && document.activeElement.id ? { id: document.activeElement.id, v: document.activeElement.value, s: document.activeElement.selectionStart } : null;
  let html = '';
  if (S.error) html = `<div class="wrap" data-notr>${topBar()}<div class="banner bad">${L('Tidak tersambung ke server permainan. Game ini butuh internet. Akan dicoba lagi otomatis saat internet kembali.', 'Not connected to the game server. This game needs internet. It will retry by itself when you are back online.')}<br><span class="small">(${esc(S.error)})</span></div><button class="btn primary" data-a="reload">${L('Coba lagi', 'Try again')}</button><p class="small muted center" style="margin-top:12px">${L('Tanpa internet? Benteng Samurai, Warung Makan Oma, Kartu Kilat, Tembak Kapal, dan Catur Berempat tetap bisa dimainkan sendiri.', 'No internet? Samurai Fortress, Oma’s Eatery, Lightning Cards, Sink the Fleet and Four-Player Chess can still be played solo.')}</p></div>`;
  else if (!db) html = `<div class="wrap"><p class="muted center" style="margin-top:40vh">Menyambung…</p></div>`;
  else if (!S.code) html = viewHome();
  else if (!S.meta || !S.game) html = `<div class="wrap"><p class="muted center" style="margin-top:40vh">Memuat room…</p></div>`;
  else html = viewRoom();
  app.innerHTML = html; TR.apply(app); restoreDetails();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); try { el.setSelectionRange(keep.s, keep.s); } catch {} } }
  if (S.holding) setHold(true);
  updateTimers();
  try { fx(); } catch (e) { console.warn('fx', e); }
}

function topBar(title = 'Undercover Samurai') {
  return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">← Game</a>
    <span class="brand">${esc(title)}</span>
    <span class="right">${barButtons()}${S.code ? `<button class="btn sm ghost" data-a="leave">Keluar</button>` : ''}</span></div>`;
}

function viewHome() {
  const name = LS.get('name') || '';
  const grp = LS.get('uc_group');
  const tab = S.homeTab;
  return `<div class="wrap">${topBar()}
  <div class="stack">
    <div class="card center"><div style="font-size:44px">⚔️🥷🍂</div><h1>The Undercover Samurai</h1>
      <p class="muted small">Tebak siapa penyusupnya. Main tatap muka, tiap orang pakai HP sendiri untuk melihat kata dan voting.</p></div>
    ${MOCK ? '<div class="banner warn">Mode uji: tidak tersambung internet, hanya untuk pengujian.</div>' : ''}
    ${!S.connected ? '<div class="banner bad">Koneksi terputus. Mencoba menyambung…</div>' : ''}
    <div class="card"><label for="nm">Namamu</label><input id="nm" maxlength="20" placeholder="contoh: Marcus" value="${esc(name)}" autocomplete="nickname"></div>
    <div class="card">
      <div class="row"><div class="grow"><div class="small muted">Grup (untuk peringkat & kata tidak berulang)</div>
        <div class="big" style="font-size:18px">${grp ? esc(grp.name) + ` <span class="badge">${esc(grp.id)}</span>` : 'Tanpa grup'}</div></div>
        <button class="btn sm" data-a="tab" data-v="group">Ubah</button></div>
      ${tab === 'group' ? `<div class="hr"></div><div class="stack">
        <div><label for="gname">Buat grup baru</label><div class="row"><input id="gname" class="grow" maxlength="30" placeholder="contoh: Residen SpKO"><button class="btn sm primary" data-a="gcreate">Buat</button></div></div>
        <div><label for="gcode">Atau masuk grup dengan kode</label><div class="row"><input id="gcode" class="grow" maxlength="6" placeholder="6 huruf" style="text-transform:uppercase"><button class="btn sm" data-a="gjoin">Masuk</button></div></div>
        ${grp ? `<button class="btn ghost sm" data-a="gnone">Main tanpa grup</button>` : ''}</div>` : ''}
    </div>
    <div class="card stack">
      <button class="btn primary" data-a="create">Buat room</button>
      <label class="toggle"><span><b>Saya jadi Bandar</b><br><span class="small muted">HP ini hanya memandu, tidak ikut main. Pemain lain tidak bisa diintip siapa pun.</span></span><input type="checkbox" id="bandar"></label>
    </div>
    <div class="card"><label for="jc">Gabung room</label>
      <div class="row"><input id="jc" class="grow code" style="font-size:24px;letter-spacing:6px;min-height:56px" maxlength="4" placeholder="KODE" value="${esc(S.joinCode || '')}" autocapitalize="characters">
      <button class="btn gold sm" style="min-height:56px" data-a="join">Gabung</button></div></div>
    <p class="small muted center">v${VERSION} · ${L(`bank kata ${BANK.length} + ${BANK_EN.length} pasangan`, `word banks: ${BANK.length} Indonesian + ${BANK_EN.length} English pairs`)}</p>
  </div></div>`;
}

function viewRoom() {
  const G = g();
  let body = '';
  const banners = [];
  if (!S.connected) banners.push('<div class="banner bad">Koneksi terputus. Mencoba menyambung… Permainan tersimpan, tidak hilang.</div>');
  if (!isHost() && hostStale() && S.players?.[me]) banners.push(`<div class="banner warn">Host tidak aktif lebih dari 30 detik. <button class="btn sm gold" data-a="takeover" style="margin-top:8px">Jadi host</button></div>`);
  if (G.status === 'lobby') body = viewLobby();
  else if (!amPlaying() && !(isHost() && S.meta.bandar)) body = viewSpectatorNew();
  else body = viewGame();
  return `<div class="wrap">${topBar()}${banners.join('')}${body}</div>${isHost() ? hostBar() : ''}`;
}

function qrSvg(text) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
}
function joinUrl() { return `${location.origin}${location.pathname}?room=${S.code}${MOCK ? '&mock=1' : ''}`; }

function viewLobby() {
  const st = S.settings || DEFAULT_SETTINGS;
  const ps = lobbyPlayers();
  const playing = ps.filter(p => !(S.meta.bandar && p.uid === S.meta.host));
  const n = playing.length;
  const host = isHost();
  const comp = st.comp && st.comp.n === n ? st.comp : (n >= 3 && n <= 8 ? (n === 4 ? null : E.composition(n)) : null);
  const compText = (c) => c ? `${c.samurai} Samurai · ${c.ninja} Ninja · ${c.ronin} Ronin` : (n === 4 ? '3 Samurai · 1 penyusup (acak Ninja/Ronin)' : '—');
  const modeText = { umum: 'Umum', medis: `Medis (umum ${st.mix.umum} · medis ${st.mix.medis} · sports med ${st.mix.sm})`, keluarga: 'Keluarga' }[st.mode];
  return `<div class="stack">
    <div class="card center">
      <div class="small muted">Kode room</div><div class="code">${esc(S.code)}</div>
      ${S.meta.groupName ? `<div class="small muted">Grup: <b>${esc(S.meta.groupName)}</b></div>` : '<div class="small muted">Tanpa grup</div>'}
      ${S.meta.bandar ? '<div style="margin-top:6px"><span class="badge gold">Mode Bandar</span></div>' : ''}
      <div class="row" style="margin-top:10px"><button class="btn sm grow" data-a="qr">${S.showQR ? 'Tutup QR' : 'Tampilkan QR'}</button><button class="btn sm grow" data-a="share">Bagikan link</button></div>
      ${S.showQR ? `<div class="qr" style="margin-top:12px">${qrSvg(joinUrl())}</div><p class="small muted" style="margin-top:6px">Pindai dengan kamera HP</p>` : ''}
    </div>
    <div class="card"><div class="row"><h2 class="grow">Pemain (${n}/8)</h2>${n < 3 ? '<span class="pill warn">min. 3</span>' : n > 8 ? '<span class="pill bad">maks. 8</span>' : '<span class="pill on">siap</span>'}</div>
      <ul class="list">${ps.map(p => `<li><span class="dot ${online(p) ? 'on' : 'off'}"></span><span class="grow">${esc(p.name)}${p.uid === me ? ' <span class="badge">kamu</span>' : ''}${p.uid === S.meta.host ? ' <span class="badge gold">host</span>' : ''}</span>
        ${host && p.uid !== me ? `<button class="btn sm ghost" data-a="kick" data-v="${p.uid}">Keluarkan</button>` : ''}</li>`).join('') || '<li class="muted">Belum ada pemain.</li>'}</ul>
      ${S.meta.bandar && host ? '<p class="small muted">Kamu Bandar: tidak ikut main.</p>' : ''}
    </div>
    <div class="card"><h2>Pengaturan</h2>
      ${host ? settingsForm(st, n) : `<p>Tema: <b>${esc(modeText)}</b></p><p data-notr>${L('Bahasa kata', 'Word language')}: <b>${st.wordLang === 'en' ? 'English' : 'Indonesia'}</b></p><p>Komposisi: <b>${compText(comp)}</b></p>
        <p>Waktu petunjuk ${st.clueSec} dtk · diskusi ${st.discussSec ? st.discussSec + ' dtk' : 'tanpa batas'}${st.roninHint ? ' · Ronin dapat petunjuk' : ''}</p>${(st.firstPasses || 1) > 1 ? `<p data-notr>${L('Putaran pertama: 2× petunjuk per pemain', 'First round: 2 clues per player')}</p>` : ''}<p class="small muted">Hanya host yang bisa mengubah.</p>`}
    </div>
    ${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? 'Tutup peringkat' : 'Lihat peringkat grup'}</button>${S.showBoard ? viewBoard() : ''}` : ''}
    ${host ? '' : '<p class="center muted">Menunggu host memulai…</p>'}
    <details class="card"><summary><b>Cara main singkat</b></summary><div class="small" style="margin-top:8px" data-notr>${L(`
      <p>1. Tiap orang tahan kartu untuk melihat kata. Samurai mendapat kata yang sama; Ninja mendapat kata yang mirip (dan tidak tahu dirinya Ninja); Ronin tidak mendapat kata.</p>
      <p>2. Bergiliran ucapkan <b>satu petunjuk lisan</b> tentang katamu, jangan terlalu jelas.</p>
      <p>3. Diskusi, lalu voting rahasia di HP. Yang suaranya terbanyak tersingkir dan perannya dibuka.</p>
      <p>4. Ronin yang tersingkir boleh menebak kata Samurai: benar = Ronin menang.</p>
      <p>5. Samurai menang bila semua penyusup tersingkir; penyusup menang bila tinggal satu Samurai.</p>`, `
      <p>1. Everyone holds their card to see their word. Samurai get the same word; the Ninja gets a similar word (and doesn't know they are the Ninja); the Ronin gets no word.</p>
      <p>2. Take turns giving <b>one spoken clue</b> about your word, without making it too obvious.</p>
      <p>3. Discuss, then vote in secret on your phone. The player with the most votes is out and their role is revealed.</p>
      <p>4. A Ronin who is voted out may guess the Samurai word: correct = the Ronin wins.</p>
      <p>5. Samurai win when every impostor is out; the impostors win when only one Samurai is left.</p>`)}</div></details>
  </div>`;
}

function settingsForm(st, n) {
  const c = st.comp && st.comp.n === n ? st.comp : (n >= 3 && n <= 8 && n !== 4 ? { ...E.composition(n), n } : null);
  const manual = !!(st.comp && st.comp.n === n);
  const err = manual ? E.validComposition(st.comp, n) : null;
  return `<div class="stack">
    <div><label>Tema kata</label><div class="grid3">
      ${[['umum', 'Umum'], ['medis', 'Medis'], ['keluarga', 'Keluarga']].map(([k, l]) => `<button class="choice ${st.mode === k ? 'sel' : ''}" data-a="mode" data-v="${k}">${l}</button>`).join('')}
    </div>${st.mode === 'keluarga' ? '<p class="small muted" style="margin-top:6px">Keluarga memakai 100 kata sederhana khusus anak, Ronin berpetunjuk, dan waktu 30 detik.</p>' : ''}</div>
    <div><label>Bahasa kata</label><div class="grid2">${[['id', '🇮🇩 Indonesia'], ['en', '🇬🇧 English']].map(([k, l]) => `<button class="choice ${(st.wordLang || 'id') === k ? 'sel' : ''}" data-a="wlang" data-v="${k}" data-notr>${l}</button>`).join('')}</div>
      <p class="small muted" style="margin-top:6px">Semua pemain mendapat kata dalam bahasa ini, apa pun bahasa tampilan HP-nya.</p></div>
    ${st.mode === 'medis' ? `<div><label>Rasio kata (persen)</label><div class="grid2">
      ${['umum', 'medis', 'sm'].map(k => `<div><div class="small muted">${catLabel(k)}</div><input id="mix_${k}" type="number" inputmode="numeric" min="0" max="100" value="${st.mix[k]}" data-mix="${k}"></div>`).join('')}
    </div></div>` : ''}
    <div class="grid2"><div><label for="clue">Waktu petunjuk (dtk)</label><input id="clue" type="number" inputmode="numeric" min="5" max="120" value="${st.clueSec}" data-set="clueSec"></div>
      <div><label for="disc">Diskusi (dtk, 0 = bebas)</label><input id="disc" type="number" inputmode="numeric" min="0" max="600" value="${st.discussSec}" data-set="discussSec"></div></div>
    <div><label data-notr>${L('Putaran pertama', 'First round')}</label><div class="grid2">${[1, 2].map(k => `<button class="choice ${(st.firstPasses || 1) === k ? 'sel' : ''}" data-a="passes" data-v="${k}" data-notr>${k === 1 ? L('1× petunjuk', '1 clue each') : L('2× petunjuk', '2 clues each')}</button>`).join('')}</div>
      <p class="small muted" style="margin-top:6px" data-notr>${L('Hanya putaran pertama. Putaran berikutnya tetap 1× petunjuk per pemain.', 'First round only. Later rounds stay at 1 clue per player.')}</p></div>
    <label class="toggle"><span><b>Ronin dapat petunjuk kategori</b><br><span class="small muted">contoh: "Minuman"</span></span><input type="checkbox" data-a="roninhint" ${st.roninHint ? 'checked' : ''}></label>
    <div><div class="row"><label class="grow" style="margin:0">Komposisi peran</label>
      <button class="btn sm ghost" data-a="compmode">${manual ? 'Pakai default' : 'Atur manual'}</button></div>
      ${manual ? `<div class="stack" style="margin-top:8px">${['samurai', 'ninja', 'ronin'].map(k => `<div class="row"><span class="grow">${E.ROLE_INFO[k].icon} ${E.ROLE_INFO[k].name}</span>
        <div class="stepper"><button data-a="comp" data-v="${k}:-1">−</button><span>${st.comp[k]}</span><button data-a="comp" data-v="${k}:1">+</button></div></div>`).join('')}
        ${err ? `<div class="banner bad">${esc(err)}</div>` : ''}</div>`
        : `<p class="small" style="margin-top:6px">${c ? `${c.samurai} Samurai · ${c.ninja} Ninja · ${c.ronin} Ronin` : n === 4 ? '3 Samurai · 1 penyusup (acak Ninja/Ronin)' : 'Butuh 3–8 pemain'}</p>`}
    </div>
    <button class="btn primary" data-a="start" ${n < 3 || n > 8 || err ? 'disabled' : ''}>Mulai game</button>
  </div>`;
}

function viewBoard() {
  const ps = Object.values(S.group?.players || {}).sort((a, b) => b.pts - a.pts || b.wins - a.wins);
  if (!ps.length) return '<div class="card muted">Belum ada game tercatat di grup ini.</div>';
  return `<div class="card"><h2>Peringkat ${esc(S.group.name || '')}</h2><table class="t"><tr><th>#</th><th>Nama</th><th class="n">Main</th><th class="n">Menang</th><th class="n">Poin</th></tr>
    ${ps.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td class="n">${p.games}</td><td class="n">${p.wins}</td><td class="n"><b>${p.pts}</b></td></tr>`).join('')}</table>
    <p class="small muted" style="margin-top:8px">Pemain dikenali dari nama. Gunakan nama yang sama setiap main.</p></div>`;
}

function viewSpectatorNew() {
  return `<div class="card center"><h2>Game sedang berjalan</h2><p class="muted">Kamu baru bergabung. Kamu akan ikut di game berikutnya.</p></div>`;
}

function wordCard() {
  const sec = S.secret;
  if (!sec || sec.no !== g().no) return `<div class="hold"><div class="cover">Memuat kartumu…</div></div>`;
  const inner = sec.ronin
    ? `<div style="font-size:40px">🍂</div><div class="word">Kamu Ronin</div><div class="small">Kamu tidak punya kata. Berbaurlah!</div>${sec.hint ? `<div style="margin-top:8px" class="badge gold" data-notr>${L('Petunjuk', 'Hint')}: ${esc(sec.hint)}</div>` : ''}`
    : `<div class="small muted">Katamu</div><div class="word" data-notr>${esc(sec.word)}</div><div class="small muted" style="margin-top:6px">Jangan tunjukkan ke siapa pun</div>`;
  return `<div class="hold" data-hold="1"><div class="cover">🔒 Tahan di sini untuk melihat katamu</div><div class="secret" style="display:none">${inner}</div></div>`;
}

function timerHtml(endsAt) {
  if (!endsAt) return '';
  return `<div class="timer" data-ends="${endsAt}">--</div>`;
}

function orderList(order, curIdx, extra = '') {
  return `<ul class="list">${order.map((u, i) => `<li class="${i === curIdx ? 'now' : ''} ${g().alive?.[u] ? '' : 'dead'}"><span class="badge">${i + 1}</span><span class="grow">${esc(nameOf(u))}${u === me ? ' <span class="badge">kamu</span>' : ''}</span>${i === curIdx ? '<span class="badge gold">bicara</span>' : ''}</li>`).join('')}</ul>${extra}`;
}

function aliveList() {
  return `<ul class="list">${participants().map(u => {
    const o = (g().out || []).find(x => x.uid === u);
    return `<li class="${o ? 'dead' : ''}"><span class="grow">${esc(nameOf(u))}${u === me ? ' <span class="badge">kamu</span>' : ''}</span>${o ? `<span class="badge red">${E.ROLE_INFO[o.role].icon} ${E.ROLE_INFO[o.role].name}</span>` : ''}</li>`;
  }).join('')}</ul>`;
}

function spectatorBox() {
  // pemain tersingkir: sekali per game menebak siapa penyusup yang tersisa (+1 poin bila benar)
  const G = g();
  if (!amPlaying() || amAlive() || G.status === 'over') return '';
  const mine = S._specSent === G.no;
  const cand = aliveIds().filter(u => u !== me);
  return `<div class="card"><h3>Kamu sudah tersingkir 👀</h3>
    ${mine ? '<p class="muted small">Tebakan penontonmu sudah terkirim. Hasilnya dibuka di akhir game.</p>'
      : `<p class="small muted">Sekali per game: tebak siapa penyusup yang masih tersisa (+1 poin bila benar).</p>
      <div class="grid2">${cand.map(u => `<button class="choice ${S.specSel === u ? 'sel' : ''}" data-a="specsel" data-v="${u}">${esc(nameOf(u))}</button>`).join('')}</div>
      <button class="btn" style="margin-top:10px" data-a="specsend" ${S.specSel ? '' : 'disabled'}>Kirim tebakan</button>`}</div>`;
}

function viewGame() {
  const G = g(); const bandar = isHost() && S.meta.bandar;
  const hdr = `<div class="row" style="margin-bottom:10px"><span class="pill">Game ${G.no} · Putaran ${G.round || 1}</span><span class="grow"></span>${bandar ? '<span class="pill warn">Bandar</span>' : ''}</div>`;
  const myCard = !bandar && amPlaying() ? `<details class="card" ${G.status === 'reveal' ? 'open' : ''}><summary><b>Kartu rahasiaku</b></summary><div style="margin-top:10px">${wordCard()}</div></details>` : '';
  let main = '';
  switch (G.status) {
    case 'reveal': {
      const ready = S._readySent === G.no;
      main = bandar ? `<div class="card center"><h2>Pemain sedang melihat kata</h2><p class="big">${G.readyCount || 0}/${participants().length} siap</p>${bandarInfo()}</div>`
        : `<div class="card stack"><h2>Lihat katamu</h2>${wordCard()}
          <button class="btn primary" data-a="ready" ${ready ? 'disabled' : ''}>${ready ? 'Menunggu yang lain…' : 'Sudah lihat, siap!'}</button>
          <p class="center small muted">${G.readyCount || 0}/${participants().length} pemain siap</p></div>`;
      break;
    }
    case 'clue': {
      const cur = G.order?.[G.turn];
      const mine = cur === me;
      const lastOut = (G.out || []).filter(o => o.round === (G.round || 1) - 1).at(-1);
      const outBanner = lastOut ? `<div class="banner ${lastOut.role === E.SAMURAI ? 'bad' : 'ok'}">Putaran ${lastOut.round}: <b>${esc(nameOf(lastOut.uid))}</b> tersingkir, ternyata ${E.ROLE_INFO[lastOut.role].icon} <b>${E.ROLE_INFO[lastOut.role].name}</b>.${lastOut.role === E.SAMURAI ? ' Penyusup masih di antara kalian!' : ''}</div>` : '';
      const nPass = passesOf(G, S.settings || DEFAULT_SETTINGS), pass = G.pass || 1;
      const passNote = nPass > 1 ? `<p class="center small muted" data-notr>${pass === 1 ? L('Petunjuk ke-1 dari 2 (putaran pertama)', 'Clue 1 of 2 (first round)') : L('Petunjuk ke-2: beri petunjuk yang berbeda', 'Clue 2 of 2: give a different clue')}</p>` : '';
      main = `${outBanner}<div class="card stack">${mine ? '<div class="banner ok big center">Giliranmu! Ucapkan satu petunjuk.</div>' : `<h2 class="center">${esc(nameOf(cur))} memberi petunjuk</h2>`}${passNote}
        ${timerHtml(G.endsAt)}${mine ? `<button class="btn primary" data-a="done" data-v="${clueKey(G)}">Selesai</button>` : ''}
        ${G.roninGuess?.rejected && G.round === (G.roninGuess.round || 0) + 1 ? `<div class="banner warn">Tebakan Ronin "${esc(G.roninGuess.text)}" ditolak (${G.roninGuess.yes} terima / ${G.roninGuess.no} tolak).</div>` : ''}
        <h3>Urutan putaran ${G.round}</h3>${orderList(G.order || [], G.turn)}</div>${myCard}${spectatorBox()}${bandar ? bandarInfo(true) : ''}`;
      break;
    }
    case 'discuss':
      main = `<div class="card stack center"><h2>Diskusi 🗣️</h2><p class="muted">Siapa penyusupnya? Bahas bersama, lalu voting.</p>${timerHtml(G.endsAt)}</div>
        <div class="card"><h3>Pemain</h3>${aliveList()}</div>${myCard}${spectatorBox()}${bandar ? bandarInfo(true) : ''}`;
      break;
    case 'tie': {
      const cur = G.tie?.[G.tieTurn]; const mine = cur === me;
      main = `<div class="card stack"><div class="banner warn">Seri! ${G.tie.map(u => esc(nameOf(u))).join(', ')} memberi satu petunjuk tambahan, lalu voting ulang.</div>
        ${mine ? '<div class="banner ok big center">Giliranmu! Satu petunjuk tambahan.</div>' : `<h2 class="center">${esc(nameOf(cur))} memberi petunjuk</h2>`}
        ${timerHtml(G.endsAt)}${mine ? `<button class="btn primary" data-a="done" data-v="${G.no}-${G.round}-t${G.vn || 0}-${G.tieTurn}">Selesai</button>` : ''}
        ${orderList(G.tie, G.tieTurn)}</div>${myCard}`;
      break;
    }
    case 'vote': {
      const voted = S._voteSent === G.vkey;
      const canVote = !bandar && amAlive();
      const cand = (G.cand || []).filter(u => u !== me);
      main = `<div class="card stack"><h2>${(G.vn || 0) > 0 ? 'Voting ulang' : 'Voting rahasia'} 🗳️</h2>
        ${canVote ? (voted ? '<div class="banner ok">Pilihanmu terkirim. Menunggu yang lain…</div>'
          : `<p class="muted small">Pilih siapa yang menurutmu penyusup.</p><div class="grid2">${cand.map(u => `<button class="choice ${S.voteSel === u ? 'sel' : ''}" data-a="votesel" data-v="${u}">${esc(nameOf(u))}</button>`).join('')}</div>
            <button class="btn primary" data-a="votesend" ${S.voteSel ? '' : 'disabled'}>Kirim pilihan</button>`) : '<p class="muted">Kamu tidak ikut voting di putaran ini.</p>'}
        <p class="center big">${G.voteCount || 0}/${aliveIds().length} sudah memilih</p></div>${myCard}${spectatorBox()}`;
      break;
    }
    case 'out': {
      const u = G.pending; const mine = u === me;
      main = `<div class="card stack center"><div style="font-size:40px">⚰️</div><h2>${esc(nameOf(u))} tersingkir</h2>
        ${G.drawn ? '<p class="small muted">Masih seri setelah voting ulang, jadi diundi.</p>' : ''}
        ${voteSummary(G.lastCounts)}
        <div class="banner warn">Kata terakhir: ${mine ? 'kamu boleh mengucapkan satu kalimat sebelum peranmu dibuka.' : esc(nameOf(u)) + ' boleh mengucapkan satu kalimat.'}</div>
        ${mine ? `<button class="btn primary" data-a="done" data-v="${G.okey}">Selesai, buka peranku</button>` : '<p class="muted small">Menunggu peran dibuka…</p>'}</div>`;
      break;
    }
    case 'ronin': {
      const mine = G.roninUid === me; const sent = S._roninSent === G.rkey;
      main = `<div class="card stack center"><div style="font-size:40px">🍂</div><h2>${esc(nameOf(G.roninUid))} adalah Ronin!</h2>
        ${mine ? (sent ? '<p class="muted">Tebakanmu terkirim…</p>' : `<p>Tebak kata milik Samurai. Benar = kamu langsung menang.</p>
          <input id="guess" maxlength="40" placeholder="Ketik tebakanmu" autocomplete="off"><button class="btn gold" data-a="guess">Kirim tebakan</button>`)
          : '<p class="muted">Ronin sedang menebak kata Samurai…</p>'}</div>`;
      break;
    }
    case 'accept': {
      const sent = S._acceptSent === G.akey; const canVote = !bandar && amPlaying() && G.roninUid !== me;
      main = `<div class="card stack center"><h2>Ronin menebak:</h2><div class="big" style="font-size:28px;color:var(--gold)" data-notr>"${esc(G.roninGuess?.text)}"</div>
        <p class="muted small">Tebakan tidak persis sama dengan kata Samurai. Apakah tebakan ini bisa diterima?</p>
        ${canVote ? (sent ? '<div class="banner ok">Pilihanmu terkirim.</div>' : `<div class="grid2"><button class="btn gold" data-a="accept" data-v="1">Terima</button><button class="btn" data-a="accept" data-v="0">Tolak</button></div>`) : ''}
        <p class="big">${G.acceptCount || 0}/${acceptVoters().length} sudah memilih</p></div>`;
      break;
    }
    case 'over': main = viewOver(); break;
    default: main = `<div class="card">Status tidak dikenal: ${esc(G.status)}</div>`;
  }
  return hdr + main;
}

function voteSummary(counts) {
  if (!counts) return '';
  const rows = Object.entries(counts).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
  if (!rows.length) return '<p class="small muted">Tidak ada suara masuk.</p>';
  return `<p class="small muted">${rows.map(([u, c]) => `${esc(nameOf(u))}: ${c}`).join(' · ')}</p>`;
}

function bandarInfo(compact = false) {
  const H = S.hostonly; if (!H || H.no !== g().no) return '';
  if (compact) return `<details class="card"><summary><b>Catatan Bandar</b> <span class="small muted">(jangan diperlihatkan)</span></summary>${bandarTable(H)}</details>`;
  return `<details class="card" style="text-align:left;margin-top:10px"><summary><b>Catatan Bandar</b></summary>${bandarTable(H)}</details>`;
}
function bandarTable(H) {
  return `<p class="small" style="margin-top:8px">Kata Samurai: <b data-notr>${esc(H.samuraiWord)}</b> · Kata Ninja: <b data-notr>${esc(H.ninjaWord)}</b></p>
    <ul class="list">${participants().filter(u => H.roles?.[u]).map(u => `<li><span class="grow">${esc(nameOf(u))}</span><span class="badge">${E.ROLE_INFO[H.roles[u]].icon} ${E.ROLE_INFO[H.roles[u]].name}</span></li>`).join('')}</ul>`;
}

function viewOver() {
  const G = g(); const rv = G.reveal || {}; const rl = rv.roles || {};
  const title = { samurai: '⚔️ Samurai menang!', impostor: '🥷 Penyusup menang!', ronin: '🍂 Ronin menang!', none: 'Game diakhiri' }[G.winner] || 'Selesai';
  const sub = G.winner === 'ronin' ? `${esc(nameOf(G.roninUid))} menebak "${esc(G.roninInfo?.text)}" (${G.roninInfo?.how === 'cocok' ? 'cocok' : 'diterima pemain'}).` : '';
  const rated = S._rated === G.no;
  const rows = participants().map(u => {
    const r = rl[u]; const word = r === E.RONIN ? '—' : r === E.NINJA ? rv.ninjaWord : rv.samuraiWord;
    const sp = G.spec?.[u];
    return `<tr><td>${esc(nameOf(u))}${u === me ? L(' (kamu)', ' (you)') : ''}${sp ? `<div class="small muted">tebak ${esc(nameOf(sp.target))} ${sp.hit ? '✅' : '❌'}</div>` : ''}</td><td>${r ? E.ROLE_INFO[r].icon + ' ' + E.ROLE_INFO[r].name : ''}</td><td data-notr>${esc(word)}</td><td class="n"><b>${G.pts?.[u] ? '+' + G.pts[u] : 0}</b></td></tr>`;
  }).join('');
  return `<div class="card stack"><div class="win">${title}</div>${sub ? `<p class="center">${sub}</p>` : ''}
    <div class="grid2 center"><div class="card" style="padding:10px"><div class="small muted">Kata Samurai</div><div class="big" style="color:var(--gold)" data-notr>${esc(rv.samuraiWord)}</div></div>
      <div class="card" style="padding:10px;margin-top:0"><div class="small muted">Kata Ninja</div><div class="big" data-notr>${esc(rv.ninjaWord)}</div></div></div>
    <p class="small muted center" data-notr>${L('Kategori', 'Category')}: ${esc(catLabel(rv.cat))} · ${L('petunjuk', 'hint')}: ${esc(rv.hint)}</p>
    <table class="t"><tr><th>Nama</th><th>Peran</th><th>Kata</th><th class="n">Poin</th></tr>${rows}</table>
    ${S.meta.group && amPlaying() ? (rated ? '<p class="center small muted">Terima kasih atas penilaianmu.</p>' : `<div class="center"><p class="small muted">Pasangan kata ini bagus?</p>
      <div class="grid2"><button class="btn" data-a="rate" data-v="1">👍 Bagus</button><button class="btn" data-a="rate" data-v="-1">👎 Kurang</button></div></div>`) : ''}
    ${G.winner === 'none' ? '' : G.saved ? (S.meta.group ? '<p class="small muted center">Hasil tercatat di peringkat grup.</p>' : '') : '<p class="small muted center">Menyimpan hasil…</p>'}
    ${!isHost() ? '<p class="center muted">Menunggu host memulai game berikutnya…</p>' : ''}
  </div>${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? 'Tutup peringkat' : 'Lihat peringkat grup'}</button>${S.showBoard ? viewBoard() : ''}` : ''}`;
}

function hostBar() {
  const G = g(); const b = [];
  switch (G.status) {
    case 'lobby': return '';
    case 'reveal': b.push(['goclue', 'Mulai petunjuk sekarang']); b.push(['end', 'Akhiri game']); break;
    case 'clue': b.push(['skip', 'Lewati giliran']); b.push(['vote', 'Langsung voting']); break;
    case 'discuss': b.push(['vote', 'Mulai voting', 'primary']); break;
    case 'tie': b.push(['skip', 'Lewati giliran']); break;
    case 'vote': b.push(['count', 'Hitung suara sekarang']); break;
    case 'out': b.push(['reveal', 'Buka peran', 'primary']); break;
    case 'ronin': b.push(['roninskip', 'Ronin tidak menebak']); break;
    case 'accept': b.push(['acceptnow', 'Hitung sekarang']); break;
    case 'over': b.push(['again', 'Main lagi', 'primary']); b.push(['lobby', 'Ke lobby']); break;
  }
  if (['clue', 'discuss', 'tie', 'vote', 'out', 'ronin', 'accept'].includes(G.status)) b.push(['end', 'Akhiri game']);
  return `<div class="hostbar"><div class="inner"><div class="tag">Kendali host</div>${b.map(([a, l, c]) => `<button class="btn sm ${c || ''}" data-a="h" data-v="${a}">${l}</button>`).join('')}</div></div>`;
}

function updateTimers() {
  if (!db) return;
  document.querySelectorAll('[data-ends]').forEach(el => {
    const left = secs(+el.dataset.ends - db.now());
    el.textContent = left > 0 ? left : TR.tr('Waktu habis');
    el.classList.toggle('low', left <= 5);
  });
}

// ---------- interaksi ----------
async function saveSettings(patch) {
  const st = { ...(S.settings || DEFAULT_SETTINGS), ...patch };
  LS.set('uc_settings', { mode: st.mode, mix: st.mix, clueSec: st.clueSec, discussSec: st.discussSec, roninHint: st.roninHint, wordLang: st.wordLang, firstPasses: st.firstPasses || 1 });
  await db.set(R('settings'), st).catch(e => toast('Gagal menyimpan: ' + (e.code || e.message)));
}

app.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, v = el.dataset.v;
  const G = g();
  switch (a) {
    case 'lang': setLang(getLang() === 'id' ? 'en' : 'id'); render(); break;
    case 'reload': location.reload(); break;
    case 'tab': S.homeTab = S.homeTab === v ? null : v; render(); break;
    case 'gcreate': await createGroup(document.getElementById('gname').value); break;
    case 'gjoin': await joinGroup(document.getElementById('gcode').value); break;
    case 'gnone': LS.del('uc_group'); S.homeTab = null; render(); break;
    case 'create': await createRoom(document.getElementById('bandar')?.checked); break;
    case 'join': await joinRoom(document.getElementById('jc').value); break;
    case 'leave': await leaveRoom(); break;
    case 'qr': S.showQR = !S.showQR; render(); break;
    case 'board': S.showBoard = !S.showBoard; render(); break;
    case 'share': {
      const url = joinUrl();
      try { if (navigator.share) await navigator.share({ title: 'The Undercover Samurai', text: `Gabung room ${S.code}`, url }); else { await navigator.clipboard.writeText(url); toast('Link disalin.'); } } catch {}
      break;
    }
    case 'kick': if (confirmT('Keluarkan pemain ini?')) await db.remove(R(`players/${v}`)); break;
    case 'mode': {
      const p = { mode: v };
      if (v === 'keluarga') Object.assign(p, { roninHint: true, clueSec: 30 });
      if (v !== 'keluarga' && S.settings?.mode === 'keluarga') Object.assign(p, { roninHint: false, clueSec: 20 });
      await saveSettings(p); break;
    }
    case 'roninhint': await saveSettings({ roninHint: el.checked }); break;
    case 'passes': await saveSettings({ firstPasses: v === '2' ? 2 : 1 }); break;
    case 'wlang': await saveSettings({ wordLang: v }); break;
    case 'compmode': {
      const n = lobbyPlayers().filter(p => !(S.meta.bandar && p.uid === S.meta.host)).length;
      if (S.settings?.comp && S.settings.comp.n === n) await saveSettings({ comp: null });
      else if (n >= 3 && n <= 8) await saveSettings({ comp: { ...E.composition(n, () => 0.1), n } });
      else toast('Butuh 3–8 pemain dulu.');
      break;
    }
    case 'comp': {
      const [k, d] = v.split(':'); const c = { ...S.settings.comp }; c[k] = Math.max(0, Math.min(8, c[k] + +d)); await saveSettings({ comp: c }); break;
    }
    case 'start': await startGame(); break;
    case 'ready': S._readySent = G.no; render(); await act({ ready: G.no }); break;
    case 'done': await act({ done: v }); break;
    case 'votesel': S.voteSel = v; render(); break;
    case 'votesend': if (S.voteSel) { S._voteSent = G.vkey; const t = S.voteSel; S.voteSel = null; render(); await act({ vote: { key: G.vkey, target: t } }); } break;
    case 'specsel': S.specSel = v; render(); break;
    case 'specsend': if (S.specSel) { S._specSent = G.no; const t = S.specSel; S.specSel = null; render(); await act({ spec: { no: G.no, target: t } }); } break;
    case 'guess': {
      const t = (document.getElementById('guess')?.value || '').trim();
      if (!t) return toast('Ketik tebakanmu dulu.');
      S._roninSent = G.rkey; render(); await act({ ronin: { key: G.rkey, text: t } }); break;
    }
    case 'accept': S._acceptSent = G.akey; render(); await act({ accept: { key: G.akey, val: v === '1' } }); break;
    case 'rate': {
      S._rated = G.no; render();
      const key = E.nameKey(nameOf(me));
      await db.update(`groups/${S.meta.group}/ratings/${G.reveal.pairId}`, { [key]: +v }).catch(() => {});
      break;
    }
    case 'h': await hostAction(v); break;
    case 'takeover': await takeOver(); break;
  }
});

app.addEventListener('change', async (ev) => {
  const el = ev.target;
  if (el.id === 'nm') LS.set('name', el.value.trim().slice(0, 20));
  if (el.dataset.set) { const n = Math.max(0, Math.min(600, parseInt(el.value, 10) || 0)); await saveSettings({ [el.dataset.set]: el.dataset.set === 'clueSec' ? Math.max(5, Math.min(120, n)) : n }); }
  if (el.dataset.mix) { const mix = { ...S.settings.mix, [el.dataset.mix]: Math.max(0, Math.min(100, parseInt(el.value, 10) || 0)) };
    if (mix.umum + mix.medis + mix.sm === 0) return toast('Minimal satu kategori harus lebih dari 0.');
    await saveSettings({ mix }); }
});
app.addEventListener('input', (ev) => { if (ev.target.id === 'nm') LS.set('name', ev.target.value.trim().slice(0, 20)); });

// tahan untuk melihat kata
function setHold(on) {
  S.holding = on;
  document.querySelectorAll('.hold[data-hold]').forEach(h => {
    h.classList.toggle('show', on);
    const c = h.querySelector('.cover'), s = h.querySelector('.secret');
    if (c && s) { c.style.display = on ? 'none' : ''; s.style.display = on ? '' : 'none'; }
  });
}
app.addEventListener('pointerdown', (ev) => { if (ev.target.closest('.hold[data-hold]')) { ev.preventDefault(); setHold(true); } });
['pointerup', 'pointercancel', 'blur'].forEach(t => window.addEventListener(t, () => { if (S.holding) setHold(false); }));
app.addEventListener('contextmenu', (ev) => { if (ev.target.closest('.hold')) ev.preventDefault(); });

boot();
