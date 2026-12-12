// Pasien Nol — tampilan + sambungan antar-HP. Pola sama dengan The Undercover Samurai:
// HP host = moderator/wasit; status permainan di database; host bisa diambil alih bila HP-nya mati.

import { connect, TS, MOCK } from '../js/db.js';
import { keepDetails } from '../js/keep-open.js';
import { getLang, setLang, L, langButton } from '../js/i18n.js';
import { makeTranslator } from '../js/tr.js';
import { EXACT, PATTERNS } from './en.js';
const TR = makeTranslator(EXACT, PATTERNS);
const confirmT = (m) => confirm(TR.tr(m));
import * as P from './engine.js';
import { THEMES_EN } from './en.js';
import qrcode from '../js/qrcode.mjs';

const VERSION = '0.2.0';
const GAME = 'pn';
const app = document.getElementById('app');
const restoreDetails = keepDetails(app);
const HOST_STALE_MS = 30000;

const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('mwg_' + k); } catch {} },
};
const DEFAULT_SETTINGS = { theme: 'medis', acc: 0.8, nightSec: 45, discussSec: 120, voice: true };

let db = null, me = null;
const S = { code: null, meta: null, settings: null, game: null, players: null, secret: null, hostonly: null, acts: null, group: null,
  connected: true, error: null, homeTab: null, sel: {}, holding: false, showQR: false, showBoard: false };
let roomUnsubs = [], hostUnsubs = [], groupUnsub = null, busy = false, lastSpoken = '', lastBuzz = '';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = (p = '') => `rooms/${S.code}${p ? '/' + p : ''}`;
const isHost = () => !!(S.meta && S.meta.host === me);
const g = () => S.game || { status: 'lobby' };
const T = () => (getLang() === 'en' ? THEMES_EN : P.THEMES)[(S.game?.theme) || S.settings?.theme || 'medis'];
const nameOf = (u) => g().names?.[u] || S.players?.[u]?.name || 'Pemain';
const aliveIds = () => Object.keys(g().alive || {});
const participants = () => g().part || [];
const amPlaying = () => participants().includes(me);
const amAlive = () => !!g().alive?.[me];
const online = (p) => p && p.seen && db.now() - p.seen < 40000;
const hostStale = () => S.meta && S.meta.hostSeen && db.now() - S.meta.hostSeen > HOST_STALE_MS;
const nightKey = () => `${g().no}-n${g().night}`;
function toast(m, ms = 2600) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = TR.tr(m); document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function lobbyPlayers() { return Object.entries(S.players || {}).map(([uid, p]) => ({ uid, ...p })).sort((a, b) => (a.joined || 0) - (b.joined || 0)); }
const playingList = () => lobbyPlayers().filter(p => !(S.meta?.bandar && p.uid === S.meta.host));

// ---------- mulai ----------
async function boot() {
  render();
  try { db = await connect(); me = db.uid; }
  catch (e) { S.error = 'Gagal tersambung ke server permainan. Periksa internet lalu muat ulang halaman. (' + (e.code || e.message) + ')'; render(); return; }
  db.onConnection((c) => { S.connected = c; render(); });
  const q = (new URLSearchParams(location.search).get('room') || '').toUpperCase();
  const saved = LS.get('pn_room');
  if (q && /^[A-Z]{4}$/.test(q) && q !== saved) { S.joinCode = q; }
  else if (saved) await enterRoom(saved, true);
  render();
  setInterval(tick, 1000); setInterval(heartbeat, 10000); setInterval(updateTimers, 250);
}

// ---------- grup (sama dengan Undercover; statistik Pasien Nol terpisah di groups/{id}/pn) ----------
async function createGroup(name) {
  name = name.trim().slice(0, 30); if (!name) return toast('Isi nama grup dulu.');
  let id; for (let i = 0; i < 5; i++) { id = P.roomCode(Math.random, 6); if (!(await db.get(`groups/${id}/name`))) break; }
  await db.set(`groups/${id}`, { name, created: TS }); LS.set('uc_group', { id, name });
  toast(`Grup "${name}" dibuat. Kode grup: ${id}`, 4000); S.homeTab = null; render();
}
async function joinGroup(id) {
  id = id.trim().toUpperCase(); const name = await db.get(`groups/${id}/name`);
  if (!name) return toast('Kode grup tidak ditemukan.'); LS.set('uc_group', { id, name }); S.homeTab = null; render();
}

// ---------- room ----------
async function createRoom(bandar) {
  const name = (LS.get('name') || '').trim(); if (!name) return toast('Isi namamu dulu.');
  const grp = LS.get('uc_group'); let code = null;
  for (let i = 0; i < 8; i++) {
    const c = P.roomCode(); const meta = await db.get(`rooms/${c}/meta`).catch(() => ({ createdAt: Date.now() }));
    if (!meta || (meta.createdAt && db.now() - meta.createdAt > 86400000)) { code = c; break; }
  }
  if (!code) return toast('Gagal membuat room, coba lagi.');
  const room = {
    meta: { host: me, hostSeen: TS, createdAt: TS, bandar: !!bandar, group: grp?.id || null, groupName: grp?.name || null, game: GAME, v: VERSION },
    settings: { ...DEFAULT_SETTINGS, ...(LS.get('pn_settings') || {}) }, game: { status: 'lobby', no: 0 },
    players: bandar ? null : { [me]: { name, joined: TS, seen: TS } },
  };
  try { await db.set(`rooms/${code}`, room); } catch (e) { return toast('Gagal membuat room: ' + (e.code || e.message)); }
  await enterRoom(code);
}
async function joinRoom(code) {
  code = (code || '').trim().toUpperCase(); const name = (LS.get('name') || '').trim();
  if (!name) return toast('Isi namamu dulu.'); if (!/^[A-Z]{4}$/.test(code)) return toast('Kode room terdiri dari 4 huruf.');
  const meta = await db.get(`rooms/${code}/meta`).catch(() => null);
  if (!meta || db.now() - (meta.createdAt || 0) > 86400000) return toast('Room tidak ditemukan atau sudah kedaluwarsa.');
  if ((meta.game || 'uc') !== GAME) return toast('Kode ini untuk game lain (The Undercover Samurai). Buka game itu dari beranda.');
  const mine = await db.get(`rooms/${code}/players/${me}`);
  if (mine) await db.update(`rooms/${code}/players/${me}`, { name, seen: TS });
  else await db.set(`rooms/${code}/players/${me}`, { name, joined: TS, seen: TS });
  await enterRoom(code);
}
async function enterRoom(code, resuming = false) {
  leaveListeners();
  const meta = await db.get(`rooms/${code}/meta`).catch(() => null);
  if (!meta || db.now() - (meta.createdAt || 0) > 86400000 || (meta.game || 'uc') !== GAME) { LS.del('pn_room'); if (!resuming) toast('Room tidak ditemukan.'); return; }
  const mine = await db.get(`rooms/${code}/players/${me}`).catch(() => null);
  if (!mine && meta.host !== me) { LS.del('pn_room'); return; }
  S.code = code; LS.set('pn_room', code);
  history.replaceState(null, '', location.pathname + (MOCK ? '?mock=1' : ''));
  const sub = (p, key) => roomUnsubs.push(db.listen(R(p), (v) => { S[key] = v; onState(); }, (e) => console.warn(p, e)));
  sub('meta', 'meta'); sub('settings', 'settings'); sub('game', 'game'); sub('players', 'players'); sub(`secret/${me}`, 'secret');
  heartbeat(); wakeLock();
}
function leaveListeners() {
  roomUnsubs.forEach(u => u()); roomUnsubs = []; hostUnsubs.forEach(u => u()); hostUnsubs = [];
  if (groupUnsub) { groupUnsub(); groupUnsub = null; }
  Object.assign(S, { code: null, meta: null, settings: null, game: null, players: null, secret: null, hostonly: null, acts: null, group: null, _hostListening: false, _groupId: null, _seenSelf: false });
}
async function leaveRoom() {
  if (!confirmT('Keluar dari room?')) return;
  try { if (g().status === 'lobby' && S.players?.[me]) await db.remove(R(`players/${me}`)); } catch {}
  LS.del('pn_room'); leaveListeners(); render();
}
function onState() {
  if (isHost() && !S._hostListening) {
    S._hostListening = true;
    hostUnsubs.push(db.listen(R('hostonly'), v => { S.hostonly = v; onState(); }));
    hostUnsubs.push(db.listen(R('acts'), v => { S.acts = v; onState(); }));
  } else if (!isHost() && S._hostListening) { S._hostListening = false; hostUnsubs.forEach(u => u()); hostUnsubs = []; S.hostonly = null; S.acts = null; }
  const gid = S.meta?.group || null;
  if (gid !== S._groupId) { if (groupUnsub) groupUnsub(); S._groupId = gid; S.group = null; groupUnsub = gid ? db.listen(`groups/${gid}`, v => { S.group = v; render(); }) : null; }
  if (S.code && S.players && !S.players[me] && S.meta && S.meta.host !== me && g().status === 'lobby' && S._seenSelf) { LS.del('pn_room'); leaveListeners(); toast('Kamu dikeluarkan dari room.'); render(); return; }
  if (S.players?.[me]) S._seenSelf = true;
  narrate(); buzz(); render(); direct();
}
function heartbeat() {
  if (!db || !S.code) return;
  if (isHost()) db.update(R('meta'), { hostSeen: TS }).catch(() => {});
  if (S.players?.[me]) db.update(R(`players/${me}`), { seen: TS }).catch(() => {});
}
let tickN = 0;
function tick() {
  if (!S.code) return; direct();
  const typing = document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName);
  if (++tickN % 5 === 0 && !typing && !S.holding) render();
}
let lock = null;
async function wakeLock() { try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.code) { wakeLock(); heartbeat(); } });

// narasi suara (hanya di HP host)
function narrate() {
  const G = g(); if (!isHost() || !(S.settings?.voice) || !('speechSynthesis' in window)) return;
  const key = `${G.no}-${G.status}-${G.night}`; if (key === lastSpoken) return;
  const prev = lastSpoken; lastSpoken = key; if (!prev) return; // jangan bicara saat halaman baru dibuka
  let text = null;
  if (G.status === 'night') text = T().night;
  if (G.status === 'day') text = T().morning;
  if (G.status === 'over') text = G.winner === 'good' ? T().winGood.replace(/^\S+\s/, '') : T().winTeam.replace(/^\S+\s/, '');
  if (!text) return;
  try { const u = new SpeechSynthesisUtterance(text); u.lang = getLang() === 'en' ? 'en-US' : 'id-ID'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}
function buzz() { const G = g(); const k = `${G.no}-${G.status}-${G.night}`; if (k !== lastBuzz && (G.status === 'night' || G.status === 'vote') && amAlive()) { lastBuzz = k; try { navigator.vibrate?.(150); } catch {} } }

const act = (obj) => db.update(R(`acts/${me}`), obj).catch(e => toast('Gagal mengirim: ' + (e.code || e.message)));

// ---------- WASIT (HP host) ----------
const G2 = (patch) => db.update(R('game'), patch);
const H = () => S.hostonly || {};
function hist() {
  const src = S.group?.pn?.players;
  if (src) return Object.fromEntries(Object.entries(src).map(([k, v]) => [k, { games: v.games || 0, pn: v.pn || 0 }]));
  return LS.get('pn_hist', {});
}
function secretFor(uid, roles, extra = {}) {
  const r = roles[uid]; const s = { no: g().no, role: r };
  if (P.isTeam(r)) s.team = Object.keys(roles).filter(u => P.isTeam(roles[u]) && u !== uid);
  return { ...s, ...extra };
}

async function startGame() {
  if (busy) return; busy = true;
  try {
    const st = S.settings || DEFAULT_SETTINGS; const plist = playingList(); const n = plist.length;
    if (n < P.MIN_PLAYERS || n > P.MAX_PLAYERS) { toast(`Butuh ${P.MIN_PLAYERS}–${P.MAX_PLAYERS} pemain (sekarang ${n}).`); return; }
    const roles = P.assignRoles(plist.map(p => ({ id: p.uid, key: P.nameKey(p.name) })), hist());
    const no = (g().no || 0) + 1; const names = {}; plist.forEach(p => { names[p.uid] = p.name; });
    const secret = {}; for (const p of plist) secret[p.uid] = { no, role: roles[p.uid] };
    await db.update(R(), {
      hostonly: { no, roles, orig: roles, pending: null, lastProtect: null, selfUsed: false, history: null, tests: null },
      secret,
      game: { no, status: 'reveal', night: 0, part: plist.map(p => p.uid), names, alive: Object.fromEntries(plist.map(p => [p.uid, true])),
        out: null, readyCount: 0, theme: st.theme, acc: st.acc, startedAt: TS },
    });
  } catch (e) { toast('Gagal memulai: ' + (e.code || e.message)); console.error(e); }
  finally { busy = false; }
}

async function goNight(n) {
  const st = S.settings || DEFAULT_SETTINGS; const h = H(); const alive = aliveIds();
  const { roles, converted } = P.startNight(h.roles, alive, h);
  const upd = {};
  if (converted) {
    upd['hostonly/roles'] = roles; upd['hostonly/pending'] = null;
    for (const u of alive.filter(x => P.isTeam(roles[x]))) {
      upd[`secret/${u}`] = secretFor(u, roles, u === converted ? { newInf: n } : {});
    }
    const prevTests = S.hostonly.tests || [];
    const epi = Object.keys(roles).find(u => roles[u] === P.EPI); // epi yang masih sehat mempertahankan riwayat tesnya
    const dok = Object.keys(roles).find(u => roles[u] === P.DOK);
    if (dok && alive.includes(dok)) upd[`secret/${dok}`] = secretFor(dok, roles, { lastProtect: h.lastProtect || null, selfUsed: !!h.selfUsed });
    if (epi && alive.includes(epi)) upd[`secret/${epi}`] = secretFor(epi, roles, { tests: prevTests.filter(t => t.by === epi).map(({ night, target, result }) => ({ night, target, result })) });
  }
  const w = P.checkWin(roles, alive);
  if (Object.keys(upd).length) await db.update(R(), upd);
  if (w) return finish(w, roles);
  await G2({ status: 'night', night: n, endsAt: db.now() + st.nightSec * 1000, nightCount: 0, susp: null, jailedUid: null, vn: 0 });
}
function nightActs() {
  const key = nightKey(); const out = {};
  for (const u of aliveIds()) { const a = S.acts?.[u]?.night; if (a && a.key === key) out[u] = a; }
  return out;
}
async function resolveNight() {
  const G = g(); const h = H(); const alive = aliveIds();
  const r = P.resolveNight(h.roles, alive, nightActs(), h, G.acc ?? 0.8);
  const history = [...(h.history || []), { night: G.night, target: r.target, protect: r.protect, hit: r.protectedHit }];
  const tests = r.test ? [...(h.tests || []), { night: G.night, by: r.test.by, target: r.test.target, result: r.test.result, truth: r.test.truth }] : (h.tests || []);
  const upd = { 'hostonly/pending': r.pending, 'hostonly/lastProtect': r.lastProtect, 'hostonly/selfUsed': r.selfUsed, 'hostonly/history': history, 'hostonly/tests': tests };
  if (r.test) upd[`secret/${r.test.by}`] = secretFor(r.test.by, h.roles, { tests: tests.filter(t => t.by === r.test.by).map(({ night, target, result }) => ({ night, target, result })) });
  const dok = alive.find(u => h.roles[u] === P.DOK);
  if (dok) upd[`secret/${dok}`] = secretFor(dok, h.roles, { lastProtect: r.lastProtect || null, selfUsed: !!r.selfUsed });
  await db.update(R(), upd);
  const st = S.settings || DEFAULT_SETTINGS;
  await G2({ status: 'day', susp: r.susp, endsAt: st.discussSec > 0 ? db.now() + st.discussSec * 1000 : null });
}
async function goVote(cand, vn) { const G = g(); await G2({ status: 'vote', cand, vn, vkey: `${G.no}-${G.night}-v${vn}`, voteCount: 0, endsAt: null }); }
function currentVotes() { const G = g(); const o = {}; for (const u of aliveIds()) { const v = S.acts?.[u]?.vote; if (v && v.key === G.vkey) o[u] = v.target; } return o; }
async function resolveVote() {
  const G = g(); const t = P.tally(currentVotes(), G.cand);
  if (t.top.length === 1) return jail(t.top[0], t.counts);
  if ((G.vn || 0) === 0) return goVote(t.top, 1);
  return jail(null, t.counts);
}
async function jail(uid, counts) {
  const G = g(); const h = H();
  const patch = { status: 'jailed', jailedUid: uid, lastCounts: counts, endsAt: db.now() + 12000 };
  if (uid) {
    const bad = P.isTeam(h.roles[uid]);
    patch.out = [...(G.out || []), { uid, status: bad ? 'bad' : 'good', night: G.night }];
    const alive = { ...(G.alive || {}) }; delete alive[uid]; patch.alive = alive; patch.jailedStatus = bad ? 'bad' : 'good';
    if (h.pending === uid) await db.update(R('hostonly'), { pending: null });
  }
  await G2(patch);
}
async function afterJail() {
  const w = P.checkWin(H().roles, aliveIds());
  if (w) return finish(w, H().roles);
  return goNight((g().night || 0) + 1);
}
async function finish(winner, roles) {
  const h = H();
  await G2({ status: 'over', winner, pts: P.points(winner, roles), saved: false, endsAt: null,
    reveal: { roles, orig: h.orig, history: h.history || [], tests: h.tests || [], pending: h.pending || null } });
}
async function saveResults() {
  const G = g(); const rv = G.reveal;
  const rows = participants().map(u => ({ key: P.nameKey(nameOf(u)), name: nameOf(u), orig: rv.orig[u], fin: rv.roles[u], pts: G.pts?.[u] || 0,
    win: G.winner === 'good' ? !P.isTeam(rv.roles[u]) : P.isTeam(rv.roles[u]) }));
  if (S.meta.group) {
    await db.transaction(`groups/${S.meta.group}/pn/players`, (cur) => {
      cur = cur || {};
      for (const r of rows) {
        const p = cur[r.key] || { name: r.name, games: 0, pn: 0, inf: 0, wins: 0, pts: 0 };
        p.name = r.name; p.games++; if (r.orig === P.PN) p.pn++; if (r.fin === P.INF) p.inf++; if (r.win) p.wins++; p.pts += r.pts; cur[r.key] = p;
      }
      return cur;
    });
  } else {
    const hh = LS.get('pn_hist', {}); for (const r of rows) { const x = hh[r.key] || { games: 0, pn: 0 }; x.games++; if (r.orig === P.PN) x.pn++; hh[r.key] = x; } LS.set('pn_hist', hh);
  }
  await G2({ saved: true });
}

async function direct() {
  if (!db || !S.code || !isHost() || busy) return;
  const G = g(); const now = db.now();
  if (!['lobby', 'over'].includes(G.status) && (!S.hostonly || S.hostonly.no !== G.no)) return;
  busy = true;
  try {
    switch (G.status) {
      case 'reveal': {
        const ready = participants().filter(u => S.acts?.[u]?.ready === G.no).length;
        if (ready !== G.readyCount) await G2({ readyCount: ready });
        if (ready >= participants().length) await goNight(1);
        break;
      }
      case 'night': {
        const n = Object.keys(nightActs()).length;
        if (n !== G.nightCount) await G2({ nightCount: n });
        if (n >= aliveIds().length || (G.endsAt && now > G.endsAt + 1500)) await resolveNight();
        break;
      }
      case 'day': if (G.endsAt && now > G.endsAt) await goVote(aliveIds(), 0); break;
      case 'vote': {
        const n = Object.keys(currentVotes()).length;
        if (n !== G.voteCount) await G2({ voteCount: n });
        if (n >= aliveIds().length) await resolveVote();
        break;
      }
      case 'jailed': if (G.endsAt && now > G.endsAt) await afterJail(); break;
      case 'over': if (G.saved === false) await saveResults(); break;
    }
  } catch (e) { console.error('wasit', e); }
  finally { busy = false; }
}

async function hostAction(a) {
  if (busy) return; busy = true;
  try {
    const G = g();
    if (a === 'night1') await goNight(1);
    if (a === 'endnight') await resolveNight();
    if (a === 'vote') await goVote(aliveIds(), 0);
    if (a === 'count') await resolveVote();
    if (a === 'next') await afterJail();
    if (a === 'lobby') await G2({ status: 'lobby' });
    if (a === 'end' && confirmT('Akhiri game ini? Semua peran akan dibuka tanpa pemenang.')) {
      const h = H(); await G2({ status: 'over', winner: 'none', pts: {}, saved: true, reveal: { roles: h.roles, orig: h.orig, history: h.history || [], tests: h.tests || [], pending: h.pending || null } });
    }
  } catch (e) { toast('Gagal: ' + (e.code || e.message)); }
  finally { busy = false; }
  if (a === 'again') await startGame();
}
async function takeOver() {
  try { await db.update(R('meta'), { host: me, hostSeen: TS }); toast('Kamu sekarang host.'); }
  catch (e) { toast('Belum bisa mengambil alih: ' + (e.code || e.message)); }
}

// ---------- TAMPILAN ----------
function render() {
  const keep = document.activeElement && document.activeElement.id ? { id: document.activeElement.id, v: document.activeElement.value } : null;
  let html;
  if (S.error) html = `<div class="wrap"><div class="banner bad">${esc(S.error)}</div><button class="btn" data-a="reload">Muat ulang</button></div>`;
  else if (!db) html = `<div class="wrap"><p class="muted center" style="margin-top:40vh">Menyambung…</p></div>`;
  else if (!S.code) html = viewHome();
  else if (!S.meta || !S.game) html = `<div class="wrap"><p class="muted center" style="margin-top:40vh">Memuat room…</p></div>`;
  else html = viewRoom();
  app.innerHTML = html; TR.apply(app); restoreDetails();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); } }
  if (S.holding) setHold(true);
  updateTimers();
}
function topBar() {
  return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">← Game</a><span class="brand">${esc(T().title)}</span>
    <span class="right">${langButton()}${S.code ? '<button class="btn sm ghost" data-a="leave">Keluar</button>' : ''}</span></div>`;
}
function viewHome() {
  const name = LS.get('name') || ''; const grp = LS.get('uc_group');
  return `<div class="wrap">${topBar()}<div class="stack">
    <div class="card center"><div style="font-size:44px">🦠🩺🔬</div><h1>Pasien Nol</h1>
      <p class="muted small">Game tebak peran untuk 4–8 orang. Malam: aksi rahasia di HP. Siang: diskusi tatap muka dan voting karantina. Ada juga tema non-medis "Ninja Penyusup di Desa Samurai".</p></div>
    ${MOCK ? '<div class="banner warn">Mode uji: tidak tersambung internet, hanya untuk pengujian.</div>' : ''}
    ${!S.connected ? '<div class="banner bad">Koneksi terputus. Mencoba menyambung…</div>' : ''}
    <div class="card"><label for="nm">Namamu</label><input id="nm" maxlength="20" placeholder="contoh: Marcus" value="${esc(name)}" autocomplete="nickname"></div>
    <div class="card"><div class="row"><div class="grow"><div class="small muted">Grup (untuk peringkat)</div>
      <div class="big" style="font-size:18px">${grp ? esc(grp.name) + ` <span class="badge">${esc(grp.id)}</span>` : 'Tanpa grup'}</div></div>
      <button class="btn sm" data-a="tab" data-v="group">Ubah</button></div>
      ${S.homeTab === 'group' ? `<div class="hr"></div><div class="stack">
        <div><label for="gname">Buat grup baru</label><div class="row"><input id="gname" class="grow" maxlength="30" placeholder="contoh: Residen SpKO"><button class="btn sm primary" data-a="gcreate">Buat</button></div></div>
        <div><label for="gcode">Atau masuk grup dengan kode</label><div class="row"><input id="gcode" class="grow" maxlength="6" placeholder="6 huruf" style="text-transform:uppercase"><button class="btn sm" data-a="gjoin">Masuk</button></div></div>
        ${grp ? '<button class="btn ghost sm" data-a="gnone">Main tanpa grup</button>' : ''}</div>` : ''}</div>
    <div class="card stack"><button class="btn primary" data-a="create">Buat room</button>
      <label class="toggle"><span><b>Saya jadi Bandar</b><br><span class="small muted">HP ini hanya menjadi moderator, tidak ikut main. Tidak ada pemain yang bisa mengintip peran.</span></span><input type="checkbox" id="bandar"></label></div>
    <div class="card"><label for="jc">Gabung room</label><div class="row"><input id="jc" class="grow code" style="font-size:24px;letter-spacing:6px;min-height:56px" maxlength="4" placeholder="KODE" value="${esc(S.joinCode || '')}" autocapitalize="characters">
      <button class="btn gold sm" style="min-height:56px" data-a="join">Gabung</button></div></div>
    <p class="small muted center">v${VERSION}</p></div></div>`;
}
function viewRoom() {
  const G = g(); const b = [];
  if (!S.connected) b.push('<div class="banner bad">Koneksi terputus. Mencoba menyambung… Permainan tersimpan, tidak hilang.</div>');
  if (!isHost() && hostStale() && S.players?.[me]) b.push('<div class="banner warn">Host tidak aktif lebih dari 30 detik. <button class="btn sm gold" data-a="takeover" style="margin-top:8px">Jadi host</button></div>');
  let body;
  if (G.status === 'lobby') body = viewLobby();
  else if (!amPlaying() && !(isHost() && S.meta.bandar)) body = '<div class="card center"><h2>Game sedang berjalan</h2><p class="muted">Kamu baru bergabung dan akan ikut di game berikutnya.</p></div>';
  else body = viewGame();
  return `<div class="wrap">${topBar()}${b.join('')}${body}</div>${isHost() ? hostBar() : ''}`;
}
function qrSvg(t) { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
const joinUrl = () => `${location.origin}${location.pathname}?room=${S.code}${MOCK ? '&mock=1' : ''}`;

function viewLobby() {
  const st = S.settings || DEFAULT_SETTINGS; const ps = lobbyPlayers(); const n = playingList().length; const host = isHost(); const th = (getLang() === 'en' ? THEMES_EN : P.THEMES)[st.theme];
  return `<div class="stack">
    <div class="card center"><div class="small muted">Kode room</div><div class="code">${esc(S.code)}</div>
      ${S.meta.groupName ? `<div class="small muted">Grup: <b>${esc(S.meta.groupName)}</b></div>` : '<div class="small muted">Tanpa grup</div>'}
      ${S.meta.bandar ? '<div style="margin-top:6px"><span class="badge gold">Mode Bandar</span></div>' : ''}
      <div class="row" style="margin-top:10px"><button class="btn sm grow" data-a="qr">${S.showQR ? 'Tutup QR' : 'Tampilkan QR'}</button><button class="btn sm grow" data-a="share">Bagikan link</button></div>
      ${S.showQR ? `<div class="qr" style="margin-top:12px">${qrSvg(joinUrl())}</div>` : ''}</div>
    <div class="card"><div class="row"><h2 class="grow">Pemain (${n}/8)</h2>${n < 4 ? '<span class="pill warn">min. 4</span>' : n > 8 ? '<span class="pill bad">maks. 8</span>' : '<span class="pill on">siap</span>'}</div>
      <ul class="list">${ps.map(p => `<li><span class="dot ${online(p) ? 'on' : 'off'}"></span><span class="grow">${esc(p.name)}${p.uid === me ? ' <span class="badge">kamu</span>' : ''}${p.uid === S.meta.host ? ' <span class="badge gold">host</span>' : ''}</span>
        ${host && p.uid !== me ? `<button class="btn sm ghost" data-a="kick" data-v="${p.uid}">Keluarkan</button>` : ''}</li>`).join('') || '<li class="muted">Belum ada pemain.</li>'}</ul></div>
    <div class="card"><h2>Pengaturan</h2>${host ? `<div class="stack">
      <div><label>Tema</label><div class="grid2">
        <button class="choice ${st.theme === 'medis' ? 'sel' : ''}" data-a="theme" data-v="medis">🦠 Medis<br><span class="small muted">Pasien Nol</span></button>
        <button class="choice ${st.theme === 'desa' ? 'sel' : ''}" data-a="theme" data-v="desa">🏯 Umum<br><span class="small muted">Desa Samurai</span></button></div></div>
      <div><label>Akurasi ${th.role.epi}</label><div class="grid2">
        <button class="choice ${st.acc < 1 ? 'sel' : ''}" data-a="acc" data-v="0.8">80% (bisa keliru)</button>
        <button class="choice ${st.acc >= 1 ? 'sel' : ''}" data-a="acc" data-v="1">100% (mode anak)</button></div></div>
      <div class="grid2"><div><label for="ns">Waktu malam (dtk)</label><input id="ns" type="number" inputmode="numeric" min="15" max="180" value="${st.nightSec}" data-set="nightSec"></div>
        <div><label for="ds">Diskusi (dtk, 0 = bebas)</label><input id="ds" type="number" inputmode="numeric" min="0" max="900" value="${st.discussSec}" data-set="discussSec"></div></div>
      <label class="toggle"><span><b>Narasi suara</b><br><span class="small muted">HP host membacakan "Malam tiba…" dan "Pagi tiba…"</span></span><input type="checkbox" data-a="voice" ${st.voice ? 'checked' : ''}></label>
      <p class="small" data-notr>${L('Peran', 'Roles')}: ${n === 4 ? `1 ${th.role.pn} · 1 ${th.role.dok} · 2 ${th.role.war} (${L('4 pemain: tanpa', '4 players: no')} ${th.role.epi})` : `1 ${th.role.pn} · 1 ${th.role.dok} · 1 ${th.role.epi} · ${Math.max(0, n - 3)} ${th.role.war}`}</p>
      <button class="btn primary" data-a="start" ${n < 4 || n > 8 ? 'disabled' : ''}>Mulai game</button></div>`
      : `<p>Tema: <b>${esc(th.title)}</b></p><p>Akurasi ${th.role.epi}: <b>${st.acc >= 1 ? '100%' : '80%'}</b></p><p class="small muted">Hanya host yang bisa mengubah.</p>`}</div>
    ${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? 'Tutup peringkat' : 'Lihat peringkat grup'}</button>${S.showBoard ? viewBoard() : ''}` : ''}
    ${host ? '' : '<p class="center muted">Menunggu host memulai…</p>'}
    <details class="card"><summary><b>Cara main singkat</b></summary><div class="small" style="margin-top:8px" data-notr>${rulesHtml(th)}</div></details></div>`;
}
function rulesHtml(th) {
  if (getLang() === 'en') return `<p>1. Hold the card to see your role: ${th.roleIcon.pn} ${th.role.pn}, ${th.roleIcon.dok} ${th.role.dok}, ${th.roleIcon.epi} ${th.role.epi}, or ${th.roleIcon.war} ${th.role.war}.</p>
    <p>2. <b>Night:</b> everyone chooses on their phone (an action + who they suspect). ${th.role.pn} picks a target; one night later the target joins ${th.team}, unless protected by the ${th.role.dok}. The ${th.role.epi} checks one person.</p>
    <p>3. <b>Day:</b> look at the suspicion map, discuss out loud, then vote who gets ${th.jail}. The ${th.jail} player's status is revealed: ${th.statusGood} or ${th.statusBad}.</p>
    <p>4. ${th.healthy} win when every ${th.statusBad.toLowerCase()} player is ${th.jail}; ${th.team} wins when they equal or outnumber the healthy players.</p>`;
  return `<p>1. Tahan kartu untuk melihat peranmu: ${th.roleIcon.pn} ${th.role.pn}, ${th.roleIcon.dok} ${th.role.dok}, ${th.roleIcon.epi} ${th.role.epi}, atau ${th.roleIcon.war} ${th.role.war}.</p>
    <p>2. <b>Malam:</b> semua orang memilih di HP (aksi + siapa yang dicurigai). ${th.role.pn} memilih target; satu malam kemudian target berpindah ke ${th.team}, kecuali dilindungi ${th.role.dok}. ${th.role.epi} memeriksa satu orang.</p>
    <p>3. <b>Siang:</b> lihat peta kecurigaan, diskusi lisan, lalu voting siapa yang ${th.jail}. Status yang ${th.jail} dibuka: ${th.statusGood} atau ${th.statusBad}.</p>
    <p>4. ${th.healthy} menang bila semua ${th.statusBad.toLowerCase()} ${th.jail}; ${th.team} menang bila jumlahnya sama atau lebih banyak dari yang sehat.</p>`;
}
function viewBoard() {
  const ps = Object.values(S.group?.pn?.players || {}).sort((a, b) => b.pts - a.pts || b.wins - a.wins);
  if (!ps.length) return '<div class="card muted">Belum ada game Pasien Nol tercatat di grup ini.</div>';
  return `<div class="card"><h2>Peringkat Pasien Nol</h2><table class="t"><tr><th>#</th><th>Nama</th><th class="n">Main</th><th class="n">Menang</th><th class="n">Poin</th></tr>
    ${ps.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td class="n">${p.games}</td><td class="n">${p.wins}</td><td class="n"><b>${p.pts}</b></td></tr>`).join('')}</table></div>`;
}

function roleCard() {
  const s = S.secret; const th = T();
  if (!s || s.no !== g().no) return '<div class="hold"><div class="cover">Memuat kartumu…</div></div>';
  const r = s.role;
  let inner = `<div style="font-size:42px">${th.roleIcon[r]}</div><div class="word">${esc(th.role[r])}</div><div class="small" style="margin-top:6px">${esc(th.goal[r])}</div>`;
  if (s.team?.length) inner += `<div class="small" style="margin-top:8px">Timmu: <b>${s.team.map(u => esc(nameOf(u))).join(', ')}</b></div>`;
  if (s.tests?.length) inner += `<div class="small" style="margin-top:8px;text-align:left">${s.tests.map(t => `Malam ${t.night}: ${esc(nameOf(t.target))} → <b>${t.result ? th.pos : th.neg}</b>`).join('<br>')}</div>`;
  return `<div class="hold" data-hold="1"><div class="cover">🔒 Tahan di sini untuk melihat peranmu</div><div class="secret" style="display:none">${inner}</div></div>`;
}
const timerHtml = (e) => e ? `<div class="timer" data-ends="${e}">--</div>` : '';

function viewGame() {
  const G = g(); const th = T(); const bandar = isHost() && S.meta.bandar;
  const hdr = `<div class="row" style="margin-bottom:10px"><span class="pill">Game ${G.no}${G.night ? ' · Malam ' + G.night : ''}</span><span class="grow"></span>${bandar ? '<span class="pill warn">Bandar</span>' : ''}${amPlaying() && !amAlive() && G.status !== 'over' ? `<span class="pill bad">${th.jailNoun}</span>` : ''}</div>`;
  const myCard = !bandar && amPlaying() && G.status !== 'reveal' && G.status !== 'over' ? `<details class="card"><summary><b>Kartu peranku</b></summary><div style="margin-top:10px">${roleCard()}</div></details>` : '';
  const outNote = amPlaying() && !amAlive() && G.status !== 'over' ? `<div class="banner warn" data-notr>${L(`Kamu sudah ${th.jail}. Tonton saja dan jangan membantu memberi petunjuk ya.`, `You have been ${th.jail}. Just watch, and please don't give hints.`)}</div>` : '';
  let main = '';
  switch (G.status) {
    case 'reveal': {
      const ready = S._readySent === G.no;
      main = bandar ? `<div class="card center"><h2>Pemain sedang melihat peran</h2><p class="big">${G.readyCount || 0}/${participants().length} siap</p></div>${bandarNotes()}`
        : `<div class="card stack"><h2>Lihat peranmu</h2>${roleCard()}<button class="btn primary" data-a="ready" ${ready ? 'disabled' : ''}>${ready ? 'Menunggu yang lain…' : 'Sudah lihat, siap!'}</button>
          <p class="center small muted">${G.readyCount || 0}/${participants().length} pemain siap</p></div>`;
      break;
    }
    case 'night': main = viewNight(); break;
    case 'day': {
      const susp = G.susp || {}; const max = Math.max(1, ...Object.values(susp));
      const rows = aliveIds().map(u => ({ u, c: susp[u] || 0 })).sort((a, b) => b.c - a.c);
      main = `<div class="card stack center"><h2>☀️ Pagi, malam ${G.night} berlalu</h2><p class="muted small" data-notr>${L(`Malam tadi tidak ada kabar. Siapa yang ${th.statusBad.toLowerCase()}?`, `No news from last night. Who is ${th.statusBad.toLowerCase()}?`)}</p>${timerHtml(G.endsAt)}</div>
        <div class="card"><h3>Peta kecurigaan malam ${G.night}</h3><p class="small muted">Jumlah orang yang mencurigai, tanpa nama pemilih.</p>
          ${rows.map(({ u, c }) => `<div style="margin:8px 0"><div class="row small"><span class="grow">${esc(nameOf(u))}${u === me ? L(' (kamu)', ' (you)') : ''}</span><b>${c}</b></div>
          <div style="height:8px;border-radius:6px;background:var(--card2)"><div style="height:8px;border-radius:6px;width:${(c / max) * 100}%;background:var(--red)"></div></div></div>`).join('')}</div>
        ${outList()}${outNote}${myCard}${bandar ? bandarNotes() : ''}`;
      break;
    }
    case 'vote': {
      const voted = S._voteSent === G.vkey; const can = !bandar && amAlive(); const cand = (G.cand || []).filter(u => u !== me);
      main = `<div class="card stack"><h2 data-notr>${G.vn ? L('Voting ulang (seri)', 'Re-vote (tie)') : L(`Voting: siapa yang ${th.jail}?`, `Vote: who gets ${th.jail}?`)} 🗳️</h2>
        ${can ? (voted ? '<div class="banner ok">Pilihanmu terkirim. Menunggu yang lain…</div>'
          : `<div class="grid2">${cand.map(u => `<button class="choice ${S.sel.vote === u ? 'sel' : ''}" data-a="sel" data-k="vote" data-v="${u}">${esc(nameOf(u))}</button>`).join('')}</div>
            <button class="btn primary" data-a="votesend" ${S.sel.vote ? '' : 'disabled'}>Kirim pilihan</button>`) : '<p class="muted">Kamu tidak ikut voting.</p>'}
        ${G.vn ? `<p class="small muted" data-notr>${L('Bila masih seri, tidak ada yang ' + th.jail + ' hari ini.', `If it is still a tie, nobody is ${th.jail} today.`)}</p>` : ''}
        <p class="center big">${G.voteCount || 0}/${aliveIds().length} sudah memilih</p></div>${outNote}${myCard}`;
      break;
    }
    case 'jailed': {
      const u = G.jailedUid; const counts = Object.entries(G.lastCounts || {}).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
      main = `<div class="card stack center">${u ? `<div style="font-size:40px">${G.jailedStatus === 'bad' ? th.roleIcon.inf : '🧑'}</div><h2 data-notr>${L(`${esc(nameOf(u))} ${th.jail}`, `${esc(nameOf(u))} is ${th.jail}`)}</h2>
        <div class="banner ${G.jailedStatus === 'bad' ? 'ok' : 'bad'} big">Status: ${G.jailedStatus === 'bad' ? th.statusBad : th.statusGood}</div>
        ${G.jailedStatus === 'bad' ? '' : `<p class="muted small" data-notr>${L(`Sayang sekali, ${esc(nameOf(u))} ternyata ${th.statusGood.toLowerCase()}.`, `Too bad, ${esc(nameOf(u))} was ${th.statusGood.toLowerCase()}.`)}</p>`}`
        : `<h2>Masih seri</h2><p class="muted" data-notr>${L(`Tidak ada yang ${th.jail} hari ini.`, `Nobody is ${th.jail} today.`)}</p>`}
        <p class="small muted">${counts.map(([x, c]) => `${esc(nameOf(x))}: ${c}`).join(' · ')}</p><p class="small muted">Malam berikutnya segera tiba…</p>${timerHtml(G.endsAt)}</div>`;
      break;
    }
    case 'over': main = viewOver(); break;
    default: main = `<div class="card">Status tidak dikenal: ${esc(G.status)}</div>`;
  }
  return hdr + main;
}
function outList() {
  const out = g().out || []; if (!out.length) return '';
  const th = T();
  return `<div class="card"><h3 data-notr>${L(`Sudah ${th.jail}`, `Already ${th.jail}`)}</h3><ul class="list">${out.map(o => `<li><span class="grow">${esc(nameOf(o.uid))}</span><span class="badge ${o.status === 'bad' ? 'green' : 'red'}">${o.status === 'bad' ? th.statusBad : th.statusGood}</span></li>`).join('')}</ul></div>`;
}
function viewNight() {
  const G = g(); const th = T(); const bandar = isHost() && S.meta.bandar; const s = S.secret;
  const head = `<div class="card stack center" style="background:linear-gradient(160deg,#151a33,#20222f)"><h2>🌙 Malam ${G.night}</h2><p class="muted small">Semua pemain memilih di HP masing-masing. Jangan perlihatkan layarmu.</p>${timerHtml(G.endsAt)}
    <p class="small">${G.nightCount || 0}/${aliveIds().length} sudah memilih</p></div>`;
  if (bandar) return head + bandarNotes();
  if (!amAlive()) return head + `<div class="banner warn" data-notr>${L(`Kamu sudah ${th.jail}. Tunggu pagi.`, `You have been ${th.jail}. Wait for the morning.`)}</div>`;
  if (!s || s.no !== G.no) return head + '<div class="card muted">Memuat peranmu…</div>';
  const key = nightKey();
  if (S._nightSent === key) return head + `<div class="card center"><p class="big">Pilihanmu terkirim ✅</p><p class="muted small">Menunggu pemain lain…</p></div>${myCardOpen()}`;
  const r = s.role; const alive = aliveIds();
  let targets;
  if (P.isTeam(r)) targets = alive.filter(u => u !== me && !(s.team || []).includes(u));
  else if (r === P.DOK) targets = alive.filter(u => u !== (s.lastProtect || null) && (u !== me || !s.selfUsed));
  else targets = alive.filter(u => u !== me);
  const label = P.isTeam(r) ? th.act.team : th.act[r];
  const step = S.sel.step || 1;
  const newInf = s.newInf === G.night ? `<div class="banner ok big center">${th.roleIcon.inf} ${esc(th.newInf)}</div>` : '';
  if (step === 1) {
    return head + newInf + `<div class="card stack"><div class="small muted">Langkah 1 dari 2 · ${th.roleIcon[r]} ${esc(th.role[r])}</div><h3>${esc(label)}</h3>
      ${P.isTeam(r) && s.team?.length ? `<p class="small muted">Timmu: ${s.team.map(u => esc(nameOf(u))).join(', ')}. Bila pilihan berbeda, suara terbanyak yang dipakai.</p>` : ''}
      <div class="grid2">${targets.map(u => `<button class="choice ${S.sel.action === u ? 'sel' : ''}" data-a="sel" data-k="action" data-v="${u}">${esc(nameOf(u))}${u === me ? L(' (kamu)', ' (you)') : ''}</button>`).join('')}</div>
      <button class="btn primary" data-a="step2" ${S.sel.action ? '' : 'disabled'}>Lanjut</button></div>`;
  }
  return head + `<div class="card stack"><div class="small muted">Langkah 2 dari 2</div><h3>Siapa yang paling kamu curigai?</h3><p class="small muted">Masuk ke peta kecurigaan besok pagi, tanpa namamu.</p>
    <div class="grid2">${alive.filter(u => u !== me).map(u => `<button class="choice ${S.sel.susp === u ? 'sel' : ''}" data-a="sel" data-k="susp" data-v="${u}">${esc(nameOf(u))}</button>`).join('')}</div>
    <div class="row"><button class="btn ghost" data-a="step1">Kembali</button><button class="btn primary" data-a="nightsend" ${S.sel.susp ? '' : 'disabled'}>Kirim</button></div></div>`;
}
const myCardOpen = () => `<details class="card"><summary><b>Kartu peranku</b></summary><div style="margin-top:10px">${roleCard()}</div></details>`;

function bandarNotes() {
  const h = S.hostonly; if (!h || h.no !== g().no) return ''; const th = T();
  return `<details class="card"><summary><b>Catatan Bandar</b> <span class="small muted">(jangan diperlihatkan)</span></summary>
    <ul class="list">${participants().map(u => `<li class="${g().alive?.[u] ? '' : 'dead'}"><span class="grow">${esc(nameOf(u))}</span><span class="badge">${th.roleIcon[h.roles[u]]} ${esc(th.role[h.roles[u]])}${h.pending === u ? ' · inkubasi' : ''}</span></li>`).join('')}</ul>
    ${(h.history || []).map(x => `<p class="small">Malam ${x.night}: target ${esc(nameOf(x.target))}${x.hit ? ' (dilindungi)' : ''}</p>`).join('')}</details>`;
}

function viewOver() {
  const G = g(); const th = T(); const rv = G.reveal || {};
  const title = G.winner === 'good' ? th.winGood : G.winner === 'team' ? th.winTeam : 'Game diakhiri';
  const rows = participants().map(u => {
    const o = rv.orig?.[u], f = rv.roles?.[u]; const ch = o !== f ? ` → ${th.roleIcon[f]} ${esc(th.role[f])}` : '';
    const out = (G.out || []).find(x => x.uid === u);
    return `<tr><td>${esc(nameOf(u))}${u === me ? L(' (kamu)', ' (you)') : ''}${out ? `<div class="small muted" data-notr>${L(`${th.jail} malam ${out.night}`, `${th.jail} on night ${out.night}`)}</div>` : ''}</td><td>${th.roleIcon[o] || ''} ${esc(th.role[o] || '')}${ch}</td><td class="n"><b>${G.pts?.[u] ? '+' + G.pts[u] : 0}</b></td></tr>`;
  }).join('');
  const hist = (rv.history || []).map(x => `<li><span class="grow">Malam ${x.night}: target ${esc(nameOf(x.target))}</span><span class="badge ${x.hit ? 'green' : 'red'}">${x.hit ? L('dilindungi ' + th.role.dok, 'protected by the ' + th.role.dok) : L('tertular', 'infected')}</span></li>`).join('');
  const tests = (rv.tests || []).map(t => `<li><span class="grow">Malam ${t.night}: ${esc(nameOf(t.target))} → ${t.result ? th.pos : th.neg}</span><span class="badge ${t.result === t.truth ? 'green' : 'red'}">${t.result === t.truth ? 'benar' : 'keliru'}</span></li>`).join('');
  return `<div class="card stack"><div class="win">${title}</div>
    <table class="t"><tr><th>Nama</th><th>Peran</th><th class="n">Poin</th></tr>${rows}</table>
    ${hist ? `<h3 data-notr>${L(`Jejak ${th.team}`, `Trail of ${th.team}`)}</h3><ul class="list">${hist}</ul>` : ''}
    ${tests ? `<h3 data-notr>${L(`Hasil ${th.role.epi}`, `${th.role.epi} results`)}</h3><ul class="list">${tests}</ul>` : ''}
    ${G.winner !== 'none' && S.meta.group ? (G.saved ? '<p class="small muted center">Hasil tercatat di peringkat grup.</p>' : '<p class="small muted center">Menyimpan hasil…</p>') : ''}
    ${!isHost() ? '<p class="center muted">Menunggu host memulai game berikutnya…</p>' : ''}</div>
    ${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? 'Tutup peringkat' : 'Lihat peringkat grup'}</button>${S.showBoard ? viewBoard() : ''}` : ''}`;
}
function hostBar() {
  const G = g(); const b = [];
  switch (G.status) {
    case 'lobby': return '';
    case 'reveal': b.push(['night1', 'Mulai malam sekarang']); break;
    case 'night': b.push(['endnight', 'Selesaikan malam sekarang']); break;
    case 'day': b.push(['vote', 'Mulai voting', 'primary']); break;
    case 'vote': b.push(['count', 'Hitung suara sekarang']); break;
    case 'jailed': b.push(['next', 'Lanjut ke malam', 'primary']); break;
    case 'over': b.push(['again', 'Main lagi', 'primary']); b.push(['lobby', 'Ke lobby']); break;
  }
  if (!['over'].includes(G.status)) b.push(['end', 'Akhiri game']);
  return `<div class="hostbar"><div class="inner"><div class="tag">Kendali host</div>${b.map(([a, l, c]) => `<button class="btn sm ${c || ''}" data-a="h" data-v="${a}">${l}</button>`).join('')}</div></div>`;
}
function updateTimers() {
  if (!db) return;
  document.querySelectorAll('[data-ends]').forEach(el => { const left = Math.max(0, Math.ceil((+el.dataset.ends - db.now()) / 1000)); el.textContent = left > 0 ? left : TR.tr('Waktu habis'); el.classList.toggle('low', left <= 5); });
}

// ---------- interaksi ----------
async function saveSettings(patch) {
  const st = { ...(S.settings || DEFAULT_SETTINGS), ...patch }; LS.set('pn_settings', st);
  await db.set(R('settings'), st).catch(e => toast('Gagal menyimpan: ' + (e.code || e.message)));
}
app.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el) return; const a = el.dataset.a, v = el.dataset.v; const G = g();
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
    case 'share': { const url = joinUrl(); try { if (navigator.share) await navigator.share({ title: 'Pasien Nol', text: `Gabung room ${S.code}`, url }); else { await navigator.clipboard.writeText(url); toast('Link disalin.'); } } catch {} break; }
    case 'kick': if (confirmT('Keluarkan pemain ini?')) await db.remove(R(`players/${v}`)); break;
    case 'theme': await saveSettings({ theme: v }); break;
    case 'acc': await saveSettings({ acc: +v }); break;
    case 'voice': await saveSettings({ voice: el.checked }); break;
    case 'start': await startGame(); break;
    case 'ready': S._readySent = G.no; render(); await act({ ready: G.no }); break;
    case 'sel': S.sel[el.dataset.k] = v; render(); break;
    case 'step2': S.sel.step = 2; render(); break;
    case 'step1': S.sel.step = 1; render(); break;
    case 'nightsend': {
      const key = nightKey(); const action = S.sel.action, susp = S.sel.susp; if (!action || !susp) return;
      S._nightSent = key; S.sel = {}; render(); await act({ night: { key, action, susp } }); break;
    }
    case 'votesend': if (S.sel.vote) { S._voteSent = G.vkey; const t = S.sel.vote; S.sel = {}; render(); await act({ vote: { key: G.vkey, target: t } }); } break;
    case 'h': await hostAction(v); break;
    case 'takeover': await takeOver(); break;
  }
});
app.addEventListener('change', async (ev) => {
  const el = ev.target;
  if (el.id === 'nm') LS.set('name', el.value.trim().slice(0, 20));
  if (el.dataset.set) { const n = parseInt(el.value, 10) || 0; await saveSettings({ [el.dataset.set]: el.dataset.set === 'nightSec' ? Math.max(15, Math.min(180, n)) : Math.max(0, Math.min(900, n)) }); }
});
app.addEventListener('input', (ev) => { if (ev.target.id === 'nm') LS.set('name', ev.target.value.trim().slice(0, 20)); });
function setHold(on) {
  S.holding = on;
  document.querySelectorAll('.hold[data-hold]').forEach(h => { h.classList.toggle('show', on); const c = h.querySelector('.cover'), s = h.querySelector('.secret'); if (c && s) { c.style.display = on ? 'none' : ''; s.style.display = on ? '' : 'none'; } });
}
app.addEventListener('pointerdown', (ev) => { if (ev.target.closest('.hold[data-hold]')) { ev.preventDefault(); setHold(true); } });
['pointerup', 'pointercancel', 'blur'].forEach(t => window.addEventListener(t, () => { if (S.holding) setHold(false); }));
app.addEventListener('contextmenu', (ev) => { if (ev.target.closest('.hold')) ev.preventDefault(); });

boot();
