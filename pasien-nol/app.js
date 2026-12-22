// Ninja Penyusup (dulu Pasien Nol) — tampilan + sambungan antar-HP. Pola sama dengan The Undercover Samurai:
// HP host = moderator/wasit; status permainan di database; host bisa diambil alih bila HP-nya mati.
// v0.4 (20 Des 2026): sistem dibunuh ala Werewolf, narasi di semua HP, kabar dari pasar, Fitnah; tema medis dihapus.

import { connect, TS, MOCK } from '../js/db.js';
import { keepDetails } from '../js/keep-open.js';
import { getLang, setLang, L } from '../js/i18n.js';
import { sfx, onChange, quietTaps, barButtons } from '../js/sfx.js';
import { makeTranslator } from '../js/tr.js';
import { EXACT, PATTERNS } from './en.js';
import * as P from './engine.js';
import { STORY, ROLE_TXT, fill } from './story.js';
import qrcode from '../js/qrcode.mjs';
const TR = makeTranslator(EXACT, PATTERNS);
const confirmT = (m) => confirm(TR.tr(m));

const VERSION = '0.4.1';
const GAME = 'pn'; // kode room lama tetap dipakai supaya tautan & riwayat grup tidak rusak
const app = document.getElementById('app');
const restoreDetails = keepDetails(app);
const HOST_STALE_MS = 30000;

const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('mwg_' + k); } catch {} },
};
const DEFAULT_SETTINGS = { acc: 1, nightSec: 45, discussSec: 120, voice: true };

let db = null, me = null;
const S = { code: null, meta: null, settings: null, game: null, players: null, secret: null, hostonly: null, acts: null, group: null,
  connected: true, error: null, homeTab: null, sel: {}, holding: false, showQR: false, showBoard: false };
let roomUnsubs = [], hostUnsubs = [], groupUnsub = null, busy = false, lastSpoken = '', lastBuzz = '';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = (p = '') => `rooms/${S.code}${p ? '/' + p : ''}`;
const isHost = () => !!(S.meta && S.meta.host === me);
const g = () => S.game || { status: 'lobby' };
const ST = () => STORY[getLang() === 'en' ? 'en' : 'id'];
const RT = () => ROLE_TXT[getLang() === 'en' ? 'en' : 'id'];
const roleLabel = (r) => `${RT().icon[r] || ''} ${RT().name[r] || ''}`;
const nameOf = (u) => g().names?.[u] || S.players?.[u]?.name || L('Pemain', 'Player');
const aliveIds = () => Object.keys(g().alive || {});
const participants = () => g().part || [];
const amPlaying = () => participants().includes(me);
const amAlive = () => !!g().alive?.[me];
const online = (p) => p && p.seen && db.now() - p.seen < 40000;
const hostStale = () => S.meta && S.meta.hostSeen && db.now() - S.meta.hostSeen > HOST_STALE_MS;
const nightKey = () => `${g().no}-n${g().night}`;
// variasi narasi: titik awal acak per game, lalu bergeser tiap malam supaya pagi berturut-turut tidak sama
const pickText = (arr, kind, night = 0) => arr[(P.storyIndex(`${S.code}-${g().no}-${kind}`, arr.length) + night) % arr.length];
function toast(m, ms = 2600) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = TR.tr(m); document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
function lobbyPlayers() { return Object.entries(S.players || {}).map(([uid, p]) => ({ uid, ...p })).sort((a, b) => (a.joined || 0) - (b.joined || 0)); }
const playingList = () => lobbyPlayers().filter(p => !(S.meta?.bandar && p.uid === S.meta.host));
const compText = (c) => [c.nin && `${c.nin} ${roleLabel('nin')}`, c.tab && `${c.tab} ${roleLabel('tab')}`, c.mat && `${c.mat} ${roleLabel('mat')}`, c.pen && `${c.pen} ${roleLabel('pen')}`].filter(Boolean).join(' · ');

// ---------- mulai ----------
async function boot() {
  render();
  try { db = await connect(); me = db.uid; }
  catch (e) { S.error = String(e.code || e.message); render(); window.addEventListener('online', () => location.reload(), { once: true }); return; }
  db.onConnection((c) => { S.connected = c; render(); });
  const q = (new URLSearchParams(location.search).get('room') || '').toUpperCase();
  const saved = LS.get('pn_room');
  if (q && /^[A-Z]{4}$/.test(q) && q !== saved) { S.joinCode = q; }
  else if (saved) await enterRoom(saved, true);
  render();
  setInterval(tick, 1000); setInterval(heartbeat, 10000); setInterval(updateTimers, 250);
}

// ---------- grup (sama dengan Undercover; statistik Ninja Penyusup di groups/{id}/pn) ----------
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
    settings: { ...DEFAULT_SETTINGS, ...(LS.get('nj_settings') || {}) }, game: { status: 'lobby', no: 0 },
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
  if ((meta.game || 'uc') !== GAME) return toast(L('Kode ini untuk game lain. Buka game itu dari beranda.', 'This code belongs to another game. Open that game from the home page.'));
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

// ---------- narasi (teks sama di semua HP; suara hanya di HP host) ----------
const strip = (h) => String(h).replace(/<[^>]+>/g, '');
function openingText(G) { const st = ST(); return fill(pickText(st.opening, 'o'), { n: st.ninjaCount(G.comp?.nin || 1) }); }
function nightText(G) { const st = ST(); return G.quiet ? st.quietNight : pickText(st.night, 'n', G.night); }
function morningLines(rep, G) {
  const st = ST(); if (!rep) return [];
  if (rep.victim) { const name = `<b>${esc(nameOf(rep.victim))}</b>`; return [fill(pickText(st.killed, 'k', rep.night), { name }), fill(st.killedRole, { name, role: `<b>${roleLabel(rep.victimRole)}</b>` })]; }
  if (rep.saved) return [pickText(st.saved, 's', rep.night)];
  return [st.quietMorning];
}
function clueText(c, G) {
  const st = ST(); const nm = c.names.map(u => `<b>${esc(nameOf(u))}</b>`); const arr = st.clue[c.type];
  const t = c.type === 'angin' ? (c.names.length >= 3 ? arr[0] : arr[1]) : pickText(arr, 'c' + c.type, c.night ?? G.night);
  return fill(t, { A: nm[0], B: nm[1], C: nm[2] });
}
function jailText(G) {
  const st = ST(); const u = G.jailedUid; if (!u) return [st.tie];
  const name = `<b>${esc(nameOf(u))}</b>`;
  return [fill(st.jailed, { name, role: `<b>${roleLabel(G.jailedRole)}</b>` }), P.isNinja(G.jailedRole) ? st.jailedBad : fill(st.jailedGood, { name })];
}
const winText = (G) => G.winner === 'good' ? '🏯 ' + ST().winGood : G.winner === 'team' ? '🥷 ' + ST().winTeam : L('Game diakhiri', 'Game ended');
function narrate() {
  const G = g(); if (!isHost() || !(S.settings?.voice) || !('speechSynthesis' in window)) return;
  const key = `${G.no}-${G.status}-${G.night}`; if (key === lastSpoken) return;
  const prev = lastSpoken; lastSpoken = key; if (!prev) return; // jangan bicara saat halaman baru dibuka
  let parts = [];
  if (G.status === 'reveal') parts = [openingText(G)];
  if (G.status === 'night') parts = [nightText(G)];
  if (G.status === 'day') { parts = morningLines(G.report, G); if (G.report?.clue) parts.push(clueText({ ...G.report.clue, night: G.report.night }, G)); }
  if (G.status === 'jailed') parts = jailText(G);
  if (G.status === 'over') parts = [...(G.final?.how === 'kill' ? morningLines(G.report, G) : []), winText(G).replace(/^\S+\s/, '')];
  const text = strip(parts.join(' ')); if (!text) return;
  try { const u = new SpeechSynthesisUtterance(text); u.lang = getLang() === 'en' ? 'en-US' : 'id-ID'; u.rate = 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}
function buzz() { const G = g(); const k = `${G.no}-${G.status}-${G.night}`; if (k !== lastBuzz && (G.status === 'night' || G.status === 'vote') && amAlive()) { lastBuzz = k; try { navigator.vibrate?.(150); } catch {} } }

const act = (obj) => db.update(R(`acts/${me}`), obj).catch(e => toast(L('Gagal mengirim: ', 'Could not send: ') + (e.code || e.message)));

// ---------- WASIT (HP host) ----------
const G2 = (patch) => db.update(R('game'), patch);
const H = () => S.hostonly || {};
function hist() {
  const src = S.group?.pn?.players;
  if (src) return Object.fromEntries(Object.entries(src).map(([k, v]) => [k, { games: v.games || 0, pn: v.pn || 0 }]));
  return LS.get('pn_hist', {});
}
function secretFor(uid, roles, h, no) {
  const r = roles[uid]; const s = { no, role: r };
  if (P.isNinja(r)) { s.team = Object.keys(roles).filter(u => P.isNinja(roles[u]) && u !== uid); s.fitnahUsed = !!h.fitnahUsed; }
  if (r === P.TAB) { s.lastProtect = h.lastProtect || null; s.selfUsed = !!h.selfUsed; }
  if (r === P.MAT) s.checks = (h.checks || []).filter(c => c.by === uid).map(({ night, target, result }) => ({ night, target, result }));
  return s;
}

async function startGame() {
  if (busy) return; busy = true;
  try {
    const st = S.settings || DEFAULT_SETTINGS; const plist = playingList(); const n = plist.length;
    if (n < P.MIN_PLAYERS || n > P.MAX_PLAYERS) { toast(L(`Butuh ${P.MIN_PLAYERS}–${P.MAX_PLAYERS} pemain (sekarang ${n}).`, `Needs ${P.MIN_PLAYERS}–${P.MAX_PLAYERS} players (now ${n}).`)); return; }
    const roles = P.assignRoles(plist.map(p => ({ id: p.uid, key: P.nameKey(p.name) })), hist());
    const no = (g().no || 0) + 1; const names = {}; plist.forEach(p => { names[p.uid] = p.name; });
    const h = { no, roles, lastProtect: null, selfUsed: false, fitnahUsed: false, cleared: null, history: null, checks: null, clues: null };
    const secret = {}; for (const p of plist) secret[p.uid] = secretFor(p.uid, roles, h, no);
    await db.update(R(), {
      hostonly: h, secret,
      game: { no, status: 'reveal', night: 0, part: plist.map(p => p.uid), names, alive: Object.fromEntries(plist.map(p => [p.uid, true])),
        out: null, readyCount: 0, acc: st.acc ?? 1, comp: P.composition(n), report: null, reports: null, final: null, winner: null, startedAt: TS },
    });
  } catch (e) { toast(L('Gagal memulai: ', 'Could not start: ') + (e.code || e.message)); console.error(e); }
  finally { busy = false; }
}
async function goNight(n) {
  const st = S.settings || DEFAULT_SETTINGS; const G = g();
  await G2({ status: 'night', night: n, quiet: P.quietNight(n, G.comp?.nin || 1), endsAt: db.now() + st.nightSec * 1000, nightCount: 0, susp: null, jailedUid: null, jailedRole: null, vn: 0 });
}
function nightActs() {
  const key = nightKey(); const out = {};
  for (const u of aliveIds()) { const a = S.acts?.[u]?.night; if (a && a.key === key) out[u] = a; }
  return out;
}
async function resolveNight() {
  const G = g(); const h = H(); const alive = aliveIds();
  const r = P.resolveNight(h.roles, alive, nightActs(), { ...h, quiet: !!G.quiet }, G.acc ?? 1);
  const aliveAfter = r.victim ? alive.filter(u => u !== r.victim) : alive;
  const w = P.checkWin(h.roles, aliveAfter);
  const cleared = [...(h.cleared || [])]; let clue = null;
  if (!w) { clue = P.makeClue(h.roles, aliveAfter, { cleared }, r.fitnah); if (clue?.type === 'bersih') cleared.push(clue.names[0]); }
  const hn = { ...h, lastProtect: r.lastProtect, selfUsed: r.selfUsed, fitnahUsed: r.fitnahUsed, cleared,
    history: [...(h.history || []), { night: G.night, target: r.target, protect: r.protect, saved: r.saved, victim: r.victim, quiet: !!G.quiet }],
    checks: r.check ? [...(h.checks || []), { night: G.night, by: r.check.by, target: r.check.target, result: r.check.result, truth: r.check.truth }] : (h.checks || []),
    clues: clue ? [...(h.clues || []), { night: G.night, type: clue.type, names: clue.names, fitnah: !!clue.fitnah }] : (h.clues || []) };
  const upd = { hostonly: hn };
  for (const u of participants()) upd[`secret/${u}`] = secretFor(u, h.roles, hn, G.no);
  await db.update(R(), upd);
  const report = { night: G.night, victim: r.victim, victimRole: r.victim ? h.roles[r.victim] : null, saved: r.saved, quiet: !!G.quiet,
    clue: clue ? { type: clue.type, names: clue.names } : null, ninjaLeft: P.ninjasOf(h.roles, aliveAfter).length }; // tanda "fitnah" tidak pernah dikirim ke HP pemain
  const patch = { report, reports: [...(G.reports || []), report], susp: r.susp };
  if (r.victim) { const al = { ...(G.alive || {}) }; delete al[r.victim]; patch.alive = al; patch.out = [...(G.out || []), { uid: r.victim, role: h.roles[r.victim], how: 'kill', night: G.night }]; }
  if (w) return finish(w, h.roles, { ...patch, final: { how: 'kill' } }, hn);
  const st = S.settings || DEFAULT_SETTINGS;
  await G2({ ...patch, status: 'day', endsAt: st.discussSec > 0 ? db.now() + st.discussSec * 1000 : null });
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
  const patch = { status: 'jailed', jailedUid: uid, jailedRole: uid ? h.roles[uid] : null, lastCounts: counts, endsAt: db.now() + 14000 };
  if (uid) {
    patch.out = [...(G.out || []), { uid, role: h.roles[uid], how: 'jail', night: G.night }];
    const alive = { ...(G.alive || {}) }; delete alive[uid]; patch.alive = alive;
  }
  await G2(patch);
}
async function afterJail() {
  const w = P.checkWin(H().roles, aliveIds());
  if (w) return finish(w, H().roles, { final: { how: 'jail' } });
  return goNight((g().night || 0) + 1);
}
async function finish(winner, roles, extra = {}, h = H()) {
  await G2({ ...extra, status: 'over', winner, pts: P.points(winner, roles), saved: false, endsAt: null,
    reveal: { roles, history: h.history || [], checks: h.checks || [], clues: h.clues || [] } });
}
async function saveResults() {
  const G = g(); const rv = G.reveal;
  const rows = participants().map(u => ({ key: P.nameKey(nameOf(u)), name: nameOf(u), role: rv.roles[u], pts: G.pts?.[u] || 0,
    win: G.winner === 'good' ? !P.isNinja(rv.roles[u]) : P.isNinja(rv.roles[u]) }));
  if (S.meta.group) {
    await db.transaction(`groups/${S.meta.group}/pn/players`, (cur) => {
      cur = cur || {};
      for (const r of rows) {
        const p = cur[r.key] || { name: r.name, games: 0, pn: 0, wins: 0, pts: 0 };
        p.name = r.name; p.games = (p.games || 0) + 1; if (P.isNinja(r.role)) p.pn = (p.pn || 0) + 1; if (r.win) p.wins = (p.wins || 0) + 1; p.pts = (p.pts || 0) + r.pts; cur[r.key] = p;
      }
      return cur;
    });
  } else {
    const hh = LS.get('pn_hist', {}); for (const r of rows) { const x = hh[r.key] || { games: 0, pn: 0 }; x.games++; if (P.isNinja(r.role)) x.pn++; hh[r.key] = x; } LS.set('pn_hist', hh);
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
    if (a === 'night1') await goNight(1);
    if (a === 'endnight') await resolveNight();
    if (a === 'vote') await goVote(aliveIds(), 0);
    if (a === 'count') await resolveVote();
    if (a === 'next') await afterJail();
    if (a === 'lobby') await G2({ status: 'lobby' });
    if (a === 'end' && confirm(L('Akhiri game ini? Semua peran akan dibuka tanpa pemenang.', 'End this game? All roles will be revealed with no winner.'))) {
      const h = H(); await G2({ status: 'over', winner: 'none', pts: {}, saved: true, final: null, reveal: { roles: h.roles, history: h.history || [], checks: h.checks || [], clues: h.clues || [] } });
    }
  } catch (e) { toast(L('Gagal: ', 'Failed: ') + (e.code || e.message)); }
  finally { busy = false; }
  if (a === 'again') await startGame();
}
async function takeOver() {
  try { await db.update(R('meta'), { host: me, hostSeen: TS }); toast(L('Kamu sekarang host.', 'You are now the host.')); }
  catch (e) { toast(L('Belum bisa mengambil alih: ', 'Could not take over: ') + (e.code || e.message)); }
}

// ---------- TAMPILAN ----------
// ---------- suara: hanya saat babak berganti, bunyinya sama di semua HP ----------
quietTaps();
function fx() { const st = S.code && S.game?.status; if (st) onChange('pn' + S.code, st, 0, null, () => { sfx({ night: 'night', day: 'morning', discuss: 'morning', vote: 'check', jailed: 'gong', out: 'gong', over: 'win' }[st] || 'reveal'); }); }
function render() {
  const keep = document.activeElement && document.activeElement.id ? { id: document.activeElement.id, v: document.activeElement.value } : null;
  let html;
  if (S.error) html = `<div class="wrap" data-notr>${topBar()}<div class="banner bad">${L('Tidak tersambung ke server permainan. Game ini butuh internet. Akan dicoba lagi otomatis saat internet kembali.', 'Not connected to the game server. This game needs internet. It will retry by itself when you are back online.')}<br><span class="small">(${esc(S.error)})</span></div><button class="btn primary" data-a="reload">${L('Coba lagi', 'Try again')}</button><p class="small muted center" style="margin-top:12px">${L('Tanpa internet? Benteng Samurai, Warung Makan Oma, Kartu Kilat, Tembak Kapal, dan Catur Berempat tetap bisa dimainkan sendiri.', 'No internet? Samurai Fortress, Oma’s Eatery, Lightning Cards, Sink the Fleet and Four-Player Chess can still be played solo.')}</p></div>`;
  else if (!db) html = `<div class="wrap"><p class="muted center" style="margin-top:40vh">${L('Menyambung…', 'Connecting…')}</p></div>`;
  else if (!S.code) html = viewHome();
  else if (!S.meta || !S.game) html = `<div class="wrap"><p class="muted center" style="margin-top:40vh">${L('Memuat room…', 'Loading room…')}</p></div>`;
  else html = viewRoom();
  app.innerHTML = html; TR.apply(app); restoreDetails();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); } }
  if (S.holding) setHold(true);
  updateTimers();
  try { fx(); } catch (e) { console.warn('fx', e); }
}
function topBar() {
  return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">← Game</a><span class="brand">🥷 Ninja Penyusup</span>
    <span class="right">${barButtons()}${S.code ? `<button class="btn sm ghost" data-a="leave">${L('Keluar', 'Leave')}</button>` : ''}</span></div>`;
}
function viewHome() {
  const name = LS.get('name') || ''; const grp = LS.get('uc_group');
  return `<div class="wrap" data-notr>${topBar()}<div class="stack">
    <div class="card center"><div style="font-size:44px">🥷🏯🌙</div><h1>Ninja Penyusup</h1>
      <p class="muted small">${L('Game tebak peran ala Werewolf untuk 4–8 orang. Malam: ninja menyerang, aksi rahasia di HP. Pagi: Kepala Desa membacakan kabar, lalu diskusi tatap muka dan voting penjara.', 'A Werewolf-style hidden-role game for 4–8 people. Night: the ninjas strike, secret actions on your phone. Morning: the Village Head reads the news, then a face-to-face discussion and a jail vote.')}</p></div>
    ${MOCK ? `<div class="banner warn">${L('Mode uji: tidak tersambung internet, hanya untuk pengujian.', 'Test mode: not connected to the internet, for testing only.')}</div>` : ''}
    ${!S.connected ? `<div class="banner bad">${L('Koneksi terputus. Mencoba menyambung…', 'Connection lost. Reconnecting…')}</div>` : ''}
    <div class="card"><label for="nm">${L('Namamu', 'Your name')}</label><input id="nm" maxlength="20" placeholder="${L('contoh: Marcus', 'e.g. Marcus')}" value="${esc(name)}" autocomplete="nickname"></div>
    <div class="card"><div class="row"><div class="grow"><div class="small muted">${L('Grup (untuk peringkat)', 'Group (for rankings)')}</div>
      <div class="big" style="font-size:18px">${grp ? esc(grp.name) + ` <span class="badge">${esc(grp.id)}</span>` : L('Tanpa grup', 'No group')}</div></div>
      <button class="btn sm" data-a="tab" data-v="group">${L('Ubah', 'Change')}</button></div>
      ${S.homeTab === 'group' ? `<div class="hr"></div><div class="stack">
        <div><label for="gname">${L('Buat grup baru', 'Create a new group')}</label><div class="row"><input id="gname" class="grow" maxlength="30" placeholder="${L('contoh: Residen SpKO', 'e.g. Friday crew')}"><button class="btn sm primary" data-a="gcreate">${L('Buat', 'Create')}</button></div></div>
        <div><label for="gcode">${L('Atau masuk grup dengan kode', 'Or join a group with its code')}</label><div class="row"><input id="gcode" class="grow" maxlength="6" placeholder="${L('6 huruf', '6 letters')}" style="text-transform:uppercase"><button class="btn sm" data-a="gjoin">${L('Masuk', 'Join')}</button></div></div>
        ${grp ? `<button class="btn ghost sm" data-a="gnone">${L('Main tanpa grup', 'Play without a group')}</button>` : ''}</div>` : ''}</div>
    <div class="card stack"><button class="btn primary" data-a="create">${L('Buat room', 'Create room')}</button>
      <label class="toggle"><span><b>${L('Saya jadi Bandar', 'I am the Narrator')}</b><br><span class="small muted">${L('HP ini hanya menjadi moderator, tidak ikut main. Tidak ada pemain yang bisa mengintip peran.', 'This device only moderates; it does not play. No player can peek at the roles.')}</span></span><input type="checkbox" id="bandar"></label></div>
    <div class="card"><label for="jc">${L('Gabung room', 'Join a room')}</label><div class="row"><input id="jc" class="grow code" style="font-size:24px;letter-spacing:6px;min-height:56px" maxlength="4" placeholder="${L('KODE', 'CODE')}" value="${esc(S.joinCode || '')}" autocapitalize="characters">
      <button class="btn gold sm" style="min-height:56px" data-a="join">${L('Gabung', 'Join')}</button></div></div>
    <details class="card"><summary><b>${L('Cara main', 'How to play')}</b></summary><div class="small" style="margin-top:8px">${rulesHtml()}</div></details>
    <p class="small muted center">v${VERSION}</p></div></div>`;
}
function viewRoom() {
  const G = g(); const b = [];
  if (!S.connected) b.push(`<div class="banner bad">${L('Koneksi terputus. Mencoba menyambung… Permainan tersimpan, tidak hilang.', 'Connection lost. Reconnecting… The game is saved.')}</div>`);
  if (!isHost() && hostStale() && S.players?.[me]) b.push(`<div class="banner warn">${L('Host tidak aktif lebih dari 30 detik.', 'The host has been inactive for over 30 seconds.')} <button class="btn sm gold" data-a="takeover" style="margin-top:8px">${L('Jadi host', 'Become host')}</button></div>`);
  let body;
  if (G.status === 'lobby') body = viewLobby();
  else if (!amPlaying() && !(isHost() && S.meta.bandar)) body = `<div class="card center"><h2>${L('Game sedang berjalan', 'A game is in progress')}</h2><p class="muted">${L('Kamu baru bergabung dan akan ikut di game berikutnya.', 'You just joined and will play in the next game.')}</p></div>`;
  else body = viewGame();
  return `<div class="wrap" data-notr>${topBar()}${b.join('')}${body}</div>${isHost() ? hostBar() : ''}`;
}
function qrSvg(t) { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
const joinUrl = () => `${location.origin}${location.pathname}?room=${S.code}${MOCK ? '&mock=1' : ''}`;

function viewLobby() {
  const st = S.settings || DEFAULT_SETTINGS; const ps = lobbyPlayers(); const n = playingList().length; const host = isHost();
  const ok = n >= P.MIN_PLAYERS && n <= P.MAX_PLAYERS; const comp = ok ? P.composition(n) : null;
  return `<div class="stack">
    <div class="card center"><div class="small muted">${L('Kode room', 'Room code')}</div><div class="code">${esc(S.code)}</div>
      ${S.meta.groupName ? `<div class="small muted">${L('Grup', 'Group')}: <b>${esc(S.meta.groupName)}</b></div>` : `<div class="small muted">${L('Tanpa grup', 'No group')}</div>`}
      ${S.meta.bandar ? `<div style="margin-top:6px"><span class="badge gold">${L('Mode Bandar', 'Narrator mode')}</span></div>` : ''}
      <div class="row" style="margin-top:10px"><button class="btn sm grow" data-a="qr">${S.showQR ? L('Tutup QR', 'Hide QR') : L('Tampilkan QR', 'Show QR')}</button><button class="btn sm grow" data-a="share">${L('Bagikan link', 'Share link')}</button></div>
      ${S.showQR ? `<div class="qr" style="margin-top:12px">${qrSvg(joinUrl())}</div>` : ''}</div>
    <div class="card"><div class="row"><h2 class="grow">${L('Pemain', 'Players')} (${n}/8)</h2>${n < 4 ? '<span class="pill warn">min. 4</span>' : n > 8 ? `<span class="pill bad">${L('maks. 8', 'max. 8')}</span>` : `<span class="pill on">${L('siap', 'ready')}</span>`}</div>
      <ul class="list">${ps.map(p => `<li><span class="dot ${online(p) ? 'on' : 'off'}"></span><span class="grow">${esc(p.name)}${p.uid === me ? ` <span class="badge">${L('kamu', 'you')}</span>` : ''}${p.uid === S.meta.host ? ' <span class="badge gold">host</span>' : ''}</span>
        ${host && p.uid !== me ? `<button class="btn sm ghost" data-a="kick" data-v="${p.uid}">${L('Keluarkan', 'Remove')}</button>` : ''}</li>`).join('') || `<li class="muted">${L('Belum ada pemain.', 'No players yet.')}</li>`}</ul>
      ${comp ? `<p class="small" style="margin-top:8px">${L('Peran', 'Roles')}: ${compText(comp)}${comp.nin > 1 ? `<br><span class="muted">${L('Malam pertama tenang: dua ninja baru saling menemukan.', 'The first night is quiet: the two ninjas are only just finding each other.')}</span>` : ''}</p>` : ''}</div>
    <div class="card"><h2>${L('Pengaturan', 'Settings')}</h2>${host ? `<div class="stack">
      <div><label>${L('Akurasi', 'Accuracy of the')} ${roleLabel('mat')}</label><div class="grid2">
        <button class="choice ${st.acc >= 1 ? 'sel' : ''}" data-a="acc" data-v="1">${L('100% (seperti aslinya)', '100% (like the original)')}</button>
        <button class="choice ${st.acc < 1 ? 'sel' : ''}" data-a="acc" data-v="0.8">${L('80% (bisa keliru)', '80% (can be wrong)')}</button></div></div>
      <div class="grid2"><div><label for="ns">${L('Waktu malam (dtk)', 'Night time (sec)')}</label><input id="ns" type="number" inputmode="numeric" min="15" max="180" value="${st.nightSec}" data-set="nightSec"></div>
        <div><label for="ds">${L('Diskusi (dtk, 0 = bebas)', 'Discussion (sec, 0 = open)')}</label><input id="ds" type="number" inputmode="numeric" min="0" max="900" value="${st.discussSec}" data-set="discussSec"></div></div>
      <label class="toggle"><span><b>${L('Narasi suara', 'Voice narration')}</b><br><span class="small muted">${L('HP host membacakan cerita pembuka, malam, laporan pagi, dan hasil penjara.', 'The host phone reads out the opening, the night, the morning report and the jail result.')}</span></span><input type="checkbox" data-a="voice" ${st.voice ? 'checked' : ''}></label>
      <button class="btn primary" data-a="start" ${ok ? '' : 'disabled'}>${L('Mulai game', 'Start game')}</button></div>`
      : `<p>${L('Akurasi', 'Accuracy of the')} ${roleLabel('mat')}: <b>${st.acc >= 1 ? '100%' : '80%'}</b></p><p class="small muted">${L('Hanya host yang bisa mengubah.', 'Only the host can change this.')}</p>`}</div>
    ${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? L('Tutup peringkat', 'Hide rankings') : L('Lihat peringkat grup', 'Group rankings')}</button>${S.showBoard ? viewBoard() : ''}` : ''}
    ${host ? '' : `<p class="center muted">${L('Menunggu host memulai…', 'Waiting for the host to start…')}</p>`}
    <details class="card"><summary><b>${L('Cara main', 'How to play')}</b></summary><div class="small" style="margin-top:8px">${rulesHtml()}</div></details></div>`;
}
function rulesHtml() {
  const r = (k) => roleLabel(k);
  return L(`<p>1. <b>Hari 0:</b> semua HP menampilkan cerita pembuka dan jumlah ninja. Tahan kartu untuk melihat peranmu: ${r('nin')}, ${r('tab')}, ${r('mat')}, atau ${r('pen')}.</p>
    <p>2. <b>Malam:</b> semua orang memilih di HP (aksi + siapa yang dicurigai). Ninja memilih satu warga untuk disingkirkan. ${r('tab')} menjaga satu orang. ${r('mat')} menyelidiki satu orang. ${r('pen')} mengetuk nama siapa saja supaya tidak ketahuan.</p>
    <p>3. <b>Pagi, Laporan Kepala Desa:</b> korban semalam diumumkan beserta perannya (atau Tabib berhasil menyelamatkan). Lalu satu <b>kabar dari pasar</b>: 🗣️ Saksi (dua nama terlihat berbisik; saksi bisa salah lihat), 🧾 Jejak bersih (satu nama pasti bukan ninja), atau 🌬️ Kabar angin (tepat satu dari tiga nama adalah ninja).</p>
    <p>4. <b>Fitnah:</b> sekali per game, ninja boleh memilih dua nama untuk kabar Saksi besok pagi.</p>
    <p>5. <b>Siang:</b> diskusi lisan, lalu voting penjara. Peran yang dipenjara dibuka. Seri → voting ulang; masih seri → tidak ada yang dipenjara.</p>
    <p>6. Desa menang bila semua ninja dipenjara. Ninja menang bila jumlahnya sama dengan atau lebih dari sisa warga. Bila ada 2 ninja (7–8 pemain), malam pertama tenang.</p>`,
  `<p>1. <b>Day 0:</b> every phone shows the opening story and how many ninjas there are. Hold the card to see your role: ${r('nin')}, ${r('tab')}, ${r('mat')}, or ${r('pen')}.</p>
    <p>2. <b>Night:</b> everyone chooses on their phone (an action + who they suspect). The ninjas pick one villager to eliminate. The ${r('tab')} guards one person. The ${r('mat')} investigates one person. ${r('pen')}s tap any name so nobody can tell.</p>
    <p>3. <b>Morning, the Village Head's report:</b> last night's victim is announced with their role (or the Healer saved them). Then one <b>market rumour</b>: 🗣️ Witness (two names seen whispering; witnesses can be mistaken), 🧾 Clean alibi (one name is surely not a ninja), or 🌬️ Rumour (exactly one of three names is a ninja).</p>
    <p>4. <b>Slander:</b> once per game, the ninjas may pick two names for the next morning's Witness report.</p>
    <p>5. <b>Day:</b> talk it out, then vote who goes to jail. The jailed player's role is revealed. Tie → revote; still a tie → nobody is jailed.</p>
    <p>6. The village wins when every ninja is jailed. The ninjas win when they equal or outnumber the remaining villagers. With 2 ninjas (7–8 players) the first night is quiet.</p>`);
}
function viewBoard() {
  const ps = Object.values(S.group?.pn?.players || {}).sort((a, b) => b.pts - a.pts || b.wins - a.wins);
  if (!ps.length) return `<div class="card muted">${L('Belum ada game tercatat di grup ini.', 'No games recorded in this group yet.')}</div>`;
  return `<div class="card"><h2>${L('Peringkat Ninja Penyusup', 'Ninja Infiltrators rankings')}</h2><table class="t"><tr><th>#</th><th>${L('Nama', 'Name')}</th><th class="n">${L('Main', 'Played')}</th><th class="n">${L('Menang', 'Wins')}</th><th class="n">${L('Poin', 'Points')}</th></tr>
    ${ps.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td class="n">${p.games}</td><td class="n">${p.wins}</td><td class="n"><b>${p.pts}</b></td></tr>`).join('')}</table></div>`;
}

function roleCard() {
  const s = S.secret; const rt = RT();
  if (!s || s.no !== g().no) return `<div class="hold"><div class="cover">${L('Memuat kartumu…', 'Loading your card…')}</div></div>`;
  const r = s.role;
  let inner = `<div style="font-size:42px">${rt.icon[r]}</div><div class="word">${esc(rt.name[r])}</div><div class="small" style="margin-top:6px">${esc(rt.goal[r])}</div>`;
  if (r === P.MAT && (g().acc ?? 1) < 1) inner += `<div class="small muted" style="margin-top:4px">${L('Akurasi 80%: hasil bisa keliru.', '80% accuracy: results can be wrong.')}</div>`;
  if (s.team?.length) inner += `<div class="small" style="margin-top:8px">${L('Rekan ninjamu', 'Your fellow ninja')}: <b>${s.team.map(u => esc(nameOf(u))).join(', ')}</b></div>`;
  if (P.isNinja(r)) inner += `<div class="small" style="margin-top:6px">🗣️ ${L('Fitnah', 'Slander')}: <b>${s.fitnahUsed ? L('sudah dipakai', 'used') : L('masih tersedia', 'still available')}</b></div>`;
  if (s.checks?.length) inner += `<div class="small" style="margin-top:8px;text-align:left">${s.checks.map(t => `${L('Malam', 'Night')} ${t.night}: ${esc(nameOf(t.target))} → <b>${t.result ? '🥷 Ninja' : L('bukan ninja', 'not a ninja')}</b>`).join('<br>')}</div>`;
  return `<div class="hold" data-hold="1"><div class="cover">🔒 ${L('Tahan di sini untuk melihat peranmu', 'Hold here to see your role')}</div><div class="secret" style="display:none">${inner}</div></div>`;
}
const timerHtml = (e) => e ? `<div class="timer" data-ends="${e}">--</div>` : '';
const storyCard = (title, paras, extra = '', bg = '') => `<div class="card stack" style="${bg}"><h2>${title}</h2>${paras.map(p => `<p style="line-height:1.55">${p}</p>`).join('')}${extra}</div>`;
const NIGHT_BG = 'background:linear-gradient(160deg,#151a33,#20222f)';
const DAY_BG = 'background:linear-gradient(160deg,#2b2414,#20222f)';

function clueCard(c, G) {
  if (!c) return '';
  return `<div class="card stack"><h3>${L('Kabar dari pasar', 'Market rumour')} · ${ST().clueTitle[c.type]}</h3><p style="line-height:1.55">${clueText(c, G)}</p><p class="small muted">${clueNote(c)}</p></div>`;
}
const clueNote = (c) => ST().clue[c.type + 'Note'];

function viewGame() {
  const G = g(); const bandar = isHost() && S.meta.bandar;
  const hdr = `<div class="row" style="margin-bottom:10px"><span class="pill">Game ${G.no}${G.night ? ' · ' + L('Malam', 'Night') + ' ' + G.night : ''}</span><span class="grow"></span>${bandar ? `<span class="pill warn">${L('Bandar', 'Narrator')}</span>` : ''}${amPlaying() && !amAlive() && G.status !== 'over' ? `<span class="pill bad">${L('Tersingkir', 'Out')}</span>` : ''}</div>`;
  const myCard = !bandar && amPlaying() && G.status !== 'reveal' && G.status !== 'over' ? `<details class="card"><summary><b>${L('Kartu peranku', 'My role card')}</b></summary><div style="margin-top:10px">${roleCard()}</div></details>` : '';
  const outNote = amPlaying() && !amAlive() && G.status !== 'over' ? `<div class="banner warn">${L('Kamu sudah tersingkir. Tonton saja dan jangan memberi petunjuk ya.', "You are out. Just watch, and please don't give hints.")}</div>` : '';
  let main = '';
  switch (G.status) {
    case 'reveal': {
      const ready = S._readySent === G.no;
      const story = storyCard(`📜 ${L('Hari 0', 'Day 0')}`, [openingText(G)], `<p class="small">${L('Di desa ini', 'In this village')}: ${compText(G.comp || {})}</p>`, DAY_BG);
      main = story + (bandar ? `<div class="card center"><h2>${L('Pemain sedang melihat peran', 'Players are checking their roles')}</h2><p class="big">${G.readyCount || 0}/${participants().length} ${L('siap', 'ready')}</p></div>${bandarNotes()}`
        : `<div class="card stack"><h2>${L('Lihat peranmu', 'See your role')}</h2>${roleCard()}<button class="btn primary" data-a="ready" ${ready ? 'disabled' : ''}>${ready ? L('Menunggu yang lain…', 'Waiting for the others…') : L('Sudah baca, siap!', 'Read it, ready!')}</button>
          <p class="center small muted">${G.readyCount || 0}/${participants().length} ${L('pemain siap', 'players ready')}</p></div>`);
      break;
    }
    case 'night': main = viewNight(); break;
    case 'day': {
      const rep = G.report || {}; const susp = G.susp || {}; const max = Math.max(1, ...Object.values(susp));
      const rows = aliveIds().map(u => ({ u, c: susp[u] || 0 })).sort((a, b) => b.c - a.c);
      const matHint = S.secret?.role === P.MAT && amAlive() && S.secret?.checks?.some(c => c.night === G.night) ? `<div class="banner ok small">👁️ ${L('Hasil penyelidikanmu semalam ada di kartu peranmu (tahan untuk melihat).', "Last night's investigation result is on your role card (hold to see).")}</div>` : '';
      main = storyCard(`☀️ ${L('Laporan Kepala Desa', "The Village Head's report")} · ${L('pagi ke-', 'morning ')}${G.night}`, morningLines(rep, G), `<p class="small"><b>${ST().ninjaLeft(rep.ninjaLeft ?? '?')}</b></p>${timerHtml(G.endsAt)}`, DAY_BG)
        + clueCard(rep.clue ? { ...rep.clue, night: rep.night } : null, G) + matHint
        + `<div class="card"><h3>${L('Peta kecurigaan semalam', "Last night's suspicion map")}</h3><p class="small muted">${L('Jumlah orang yang mencurigai, tanpa nama pemilih.', 'How many people suspect each player, without voters’ names.')}</p>
          ${rows.map(({ u, c }) => `<div style="margin:8px 0"><div class="row small"><span class="grow">${esc(nameOf(u))}${u === me ? L(' (kamu)', ' (you)') : ''}</span><b>${c}</b></div>
          <div style="height:8px;border-radius:6px;background:var(--card2)"><div style="height:8px;border-radius:6px;width:${(c / max) * 100}%;background:var(--red)"></div></div></div>`).join('')}</div>
        ${pastNews()}${outList()}${outNote}${myCard}${bandar ? bandarNotes() : ''}`;
      break;
    }
    case 'vote': {
      const voted = S._voteSent === G.vkey; const can = !bandar && amAlive(); const cand = (G.cand || []).filter(u => u !== me);
      main = `<div class="card stack"><h2>${G.vn ? L('Voting ulang (seri)', 'Re-vote (tie)') : L('Voting: siapa yang dipenjara?', 'Vote: who goes to jail?')} 🗳️</h2>
        ${can ? (voted ? `<div class="banner ok">${L('Pilihanmu terkirim. Menunggu yang lain…', 'Your vote is in. Waiting for the others…')}</div>`
          : `<div class="grid2">${cand.map(u => `<button class="choice ${S.sel.vote === u ? 'sel' : ''}" data-a="sel" data-k="vote" data-v="${u}">${esc(nameOf(u))}</button>`).join('')}</div>
            <button class="btn primary" data-a="votesend" ${S.sel.vote ? '' : 'disabled'}>${L('Kirim pilihan', 'Send vote')}</button>`) : `<p class="muted">${L('Kamu tidak ikut voting.', 'You are not voting.')}</p>`}
        ${G.vn ? `<p class="small muted">${L('Bila masih seri, tidak ada yang dipenjara hari ini.', 'If it is still a tie, nobody is jailed today.')}</p>` : ''}
        <p class="center big">${G.voteCount || 0}/${aliveIds().length} ${L('sudah memilih', 'have voted')}</p></div>${outNote}${myCard}`;
      break;
    }
    case 'jailed': {
      const u = G.jailedUid; const counts = Object.entries(G.lastCounts || {}).filter(([, c]) => c > 0).sort((a, b) => b[1] - a[1]);
      main = storyCard(`${u ? (P.isNinja(G.jailedRole) ? '🥷' : '⛓️') : '⚖️'} ${u ? L('Penjara desa', 'The village jail') : L('Masih seri', 'Still a tie')}`, jailText(G),
        `<p class="small muted">${counts.map(([x, c]) => `${esc(nameOf(x))}: ${c}`).join(' · ')}</p><p class="small muted">${L('Malam berikutnya segera tiba…', 'The next night is coming…')}</p>${timerHtml(G.endsAt)}`, u && P.isNinja(G.jailedRole) ? 'border-color:var(--green)' : '');
      break;
    }
    case 'over': main = viewOver(); break;
    default: main = `<div class="card">${L('Status tidak dikenal', 'Unknown state')}: ${esc(G.status)}</div>`;
  }
  return hdr + main;
}
function pastNews() {
  const G = g(); const reps = (G.reports || []).slice(0, -1); if (!reps.length) return '';
  return `<details class="card"><summary><b>${L('Catatan kabar sebelumnya', 'Earlier news')}</b></summary><ul class="list" style="margin-top:8px">${reps.map(r => `<li class="small" style="display:block">
    <b>${L('Pagi ke-', 'Morning ')}${r.night}:</b> ${r.victim ? `☠️ ${esc(nameOf(r.victim))} (${roleLabel(r.victimRole)})` : r.saved ? `🌿 ${L('Tabib menyelamatkan korban', 'the Healer saved the victim')}` : L('malam tenang', 'a quiet night')}
    ${r.clue ? `<br>${ST().clueTitle[r.clue.type]}: ${clueText({ ...r.clue, night: r.night }, G)}` : ''}</li>`).join('')}</ul></details>`;
}
function outList() {
  const out = g().out || []; if (!out.length) return '';
  return `<div class="card"><h3>${L('Sudah tersingkir', 'Already out')}</h3><ul class="list">${out.map(o => `<li><span class="grow">${o.how === 'kill' ? '☠️' : '⛓️'} ${esc(nameOf(o.uid))}</span><span class="badge ${P.isNinja(o.role) ? 'green' : ''}">${roleLabel(o.role)}</span></li>`).join('')}</ul></div>`;
}
function viewNight() {
  const G = g(); const bandar = isHost() && S.meta.bandar; const s = S.secret; const rt = RT();
  const head = storyCard(`🌙 ${L('Malam', 'Night')} ${G.night}`, [nightText(G)], `<p class="small muted">${ST().nightAct}</p>${timerHtml(G.endsAt)}<p class="small">${G.nightCount || 0}/${aliveIds().length} ${L('sudah memilih', 'have chosen')}</p>`, NIGHT_BG);
  if (bandar) return head + bandarNotes();
  if (!amAlive()) return head + `<div class="banner warn">${L('Kamu sudah tersingkir. Tunggu pagi.', 'You are out. Wait for the morning.')}</div>`;
  if (!s || s.no !== G.no) return head + `<div class="card muted">${L('Memuat peranmu…', 'Loading your role…')}</div>`;
  const key = nightKey();
  if (S._nightSent === key) return head + `<div class="card center"><p class="big">${L('Pilihanmu terkirim ✅', 'Your choice is sent ✅')}</p><p class="muted small">${L('Menunggu pemain lain…', 'Waiting for the other players…')}</p></div>${myCardOpen()}`;
  const r = s.role; const alive = aliveIds(); const nin = P.isNinja(r); const quietNin = nin && G.quiet;
  let targets;
  if (nin && !G.quiet) targets = alive.filter(u => u !== me && !(s.team || []).includes(u));
  else if (r === P.TAB) targets = alive.filter(u => u !== (s.lastProtect || null) && (u !== me || !s.selfUsed));
  else targets = alive.filter(u => u !== me);
  const label = quietNin ? L('Malam tenang: belum ada serangan. Ketuk nama siapa saja.', 'A quiet night: no attack yet. Tap any name.') : rt.act[r];
  const step = S.sel.step || 1; const fit = S.sel.fit || [];
  if (step === 1) {
    let extra = '';
    if (nin && s.team?.length) extra += `<p class="small muted">${L('Rekanmu', 'Your partner')}: ${s.team.map(u => esc(nameOf(u))).join(', ')}. ${L('Bila pilihan berbeda, suara terbanyak yang dipakai; seri diundi.', 'If your choices differ, the majority wins; ties are drawn at random.')}</p>`;
    if (r === P.TAB) extra += `<p class="small muted">${L('Tidak boleh orang yang sama dua malam berturut-turut; dirimu sendiri hanya sekali per game.', 'Not the same person two nights in a row; yourself only once per game.')}</p>`;
    let fitHtml = '';
    if (nin && !s.fitnahUsed) {
      fitHtml = `<div class="hr"></div><button class="choice ${S.sel.fitOn ? 'sel' : ''}" data-a="fiton">🗣️ ${S.sel.fitOn ? L('Fitnah dipakai malam ini', 'Using Slander tonight') : L('Pakai Fitnah malam ini? (sekali per game)', 'Use Slander tonight? (once per game)')}</button>`;
      if (S.sel.fitOn) fitHtml += `<p class="small muted">${L('Pilih dua nama. Besok pagi kabar Saksi akan menyebut mereka terlihat berbisik.', "Pick two names. Tomorrow morning's Witness report will say they were seen whispering.")} (${fit.length}/2)</p>
        <div class="grid2">${alive.filter(u => u !== me).map(u => `<button class="choice ${fit.includes(u) ? 'sel' : ''}" data-a="fit" data-v="${u}">${esc(nameOf(u))}</button>`).join('')}</div>`;
    }
    const can = S.sel.action && (!S.sel.fitOn || fit.length === 2);
    return head + `<div class="card stack"><div class="small muted">${L('Langkah 1 dari 2', 'Step 1 of 2')} · ${rt.icon[r]} ${esc(rt.name[r])}</div><h3>${esc(label)}</h3>${extra}
      <div class="grid2">${targets.map(u => `<button class="choice ${S.sel.action === u ? 'sel' : ''}" data-a="sel" data-k="action" data-v="${u}">${esc(nameOf(u))}${u === me ? L(' (kamu)', ' (you)') : ''}</button>`).join('')}</div>
      ${fitHtml}<button class="btn primary" data-a="step2" ${can ? '' : 'disabled'}>${L('Lanjut', 'Next')}</button></div>`;
  }
  return head + `<div class="card stack"><div class="small muted">${L('Langkah 2 dari 2', 'Step 2 of 2')}</div><h3>${L('Siapa yang paling kamu curigai?', 'Who do you suspect most?')}</h3><p class="small muted">${L('Masuk ke peta kecurigaan besok pagi, tanpa namamu.', "Goes on tomorrow morning's suspicion map, without your name.")}</p>
    <div class="grid2">${alive.filter(u => u !== me).map(u => `<button class="choice ${S.sel.susp === u ? 'sel' : ''}" data-a="sel" data-k="susp" data-v="${u}">${esc(nameOf(u))}</button>`).join('')}</div>
    <div class="row"><button class="btn ghost" data-a="step1">${L('Kembali', 'Back')}</button><button class="btn primary" data-a="nightsend" ${S.sel.susp ? '' : 'disabled'}>${L('Kirim', 'Send')}</button></div></div>`;
}
const myCardOpen = () => `<details class="card"><summary><b>${L('Kartu peranku', 'My role card')}</b></summary><div style="margin-top:10px">${roleCard()}</div></details>`;

function bandarNotes() {
  const h = S.hostonly; if (!h || h.no !== g().no) return '';
  return `<details class="card"><summary><b>${L('Catatan Bandar', 'Narrator notes')}</b> <span class="small muted">${L('(jangan diperlihatkan)', "(don't show anyone)")}</span></summary>
    <ul class="list">${participants().map(u => `<li class="${g().alive?.[u] ? '' : 'dead'}"><span class="grow">${esc(nameOf(u))}</span><span class="badge">${roleLabel(h.roles[u])}</span></li>`).join('')}</ul>
    ${(h.history || []).map(x => `<p class="small">${L('Malam', 'Night')} ${x.night}: ${x.quiet ? L('tenang', 'quiet') : `${L('sasaran', 'target')} ${esc(nameOf(x.target))}${x.saved ? L(' (diselamatkan)', ' (saved)') : ''}`}</p>`).join('')}
    ${(h.clues || []).filter(c => c.fitnah).map(c => `<p class="small">🗣️ ${L('Fitnah ninja pada pagi ke-', 'Ninja slander on morning ')}${c.night}</p>`).join('')}</details>`;
}

function viewOver() {
  const G = g(); const rv = G.reveal || {};
  const fate = (u) => { const o = (G.out || []).find(x => x.uid === u); return o ? (o.how === 'kill' ? `☠️ ${L('tewas malam', 'killed, night')} ${o.night}` : `⛓️ ${L('dipenjara hari', 'jailed, day')} ${o.night}`) : `✅ ${L('selamat', 'survived')}`; };
  const rows = participants().map(u => `<tr><td>${esc(nameOf(u))}${u === me ? L(' (kamu)', ' (you)') : ''}<div class="small muted">${fate(u)}</div></td><td>${roleLabel(rv.roles?.[u])}</td><td class="n"><b>${G.pts?.[u] ? '+' + G.pts[u] : 0}</b></td></tr>`).join('');
  const trail = (rv.history || []).map(x => `<li><span class="grow">${L('Malam', 'Night')} ${x.night}: ${x.quiet ? L('malam tenang', 'quiet night') : esc(nameOf(x.target))}</span>${x.quiet ? '' : `<span class="badge ${x.saved ? 'green' : 'red'}">${x.saved ? L('diselamatkan Tabib', 'saved by the Healer') : L('tewas', 'killed')}</span>`}</li>`).join('');
  const checks = (rv.checks || []).map(t => `<li><span class="grow">${L('Malam', 'Night')} ${t.night}: ${esc(nameOf(t.target))} → ${t.result ? 'Ninja' : L('bukan ninja', 'not a ninja')}</span><span class="badge ${t.result === t.truth ? 'green' : 'red'}">${t.result === t.truth ? L('benar', 'correct') : L('keliru', 'wrong')}</span></li>`).join('');
  const clues = (rv.clues || []).map(c => `<li class="small" style="display:block"><b>${L('Pagi ke-', 'Morning ')}${c.night}</b> ${ST().clueTitle[c.type]}: ${clueText(c, G)} ${c.fitnah ? `<span class="badge red">${L('Fitnah ninja!', 'Ninja slander!')}</span>` : ''}</li>`).join('');
  const lastNews = G.final?.how === 'kill' ? storyCard(`☀️ ${L('Pagi ke-', 'Morning ')}${G.night}`, morningLines(G.report, G), '', DAY_BG) : '';
  return `${lastNews}<div class="card stack"><div class="win">${winText(G)}</div>
    <table class="t"><tr><th>${L('Nama', 'Name')}</th><th>${L('Peran', 'Role')}</th><th class="n">${L('Poin', 'Points')}</th></tr>${rows}</table>
    ${trail ? `<h3>${L('Jejak serangan ninja', 'Trail of the ninja attacks')}</h3><ul class="list">${trail}</ul>` : ''}
    ${checks ? `<h3>${L('Hasil', 'Results of the')} ${roleLabel('mat')}</h3><ul class="list">${checks}</ul>` : ''}
    ${clues ? `<h3>${L('Semua kabar dari pasar', 'All market rumours')}</h3><ul class="list">${clues}</ul>` : ''}
    ${G.winner !== 'none' && S.meta.group ? (G.saved ? `<p class="small muted center">${L('Hasil tercatat di peringkat grup.', 'Results saved to the group rankings.')}</p>` : `<p class="small muted center">${L('Menyimpan hasil…', 'Saving results…')}</p>`) : ''}
    ${!isHost() ? `<p class="center muted">${L('Menunggu host memulai game berikutnya…', 'Waiting for the host to start the next game…')}</p>` : ''}</div>
    ${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? L('Tutup peringkat', 'Hide rankings') : L('Lihat peringkat grup', 'Group rankings')}</button>${S.showBoard ? viewBoard() : ''}` : ''}`;
}
function hostBar() {
  const G = g(); const b = [];
  switch (G.status) {
    case 'lobby': return '';
    case 'reveal': b.push(['night1', L('Mulai malam sekarang', 'Start the night now')]); break;
    case 'night': b.push(['endnight', L('Selesaikan malam sekarang', 'End the night now')]); break;
    case 'day': b.push(['vote', L('Mulai voting', 'Start the vote'), 'primary']); break;
    case 'vote': b.push(['count', L('Hitung suara sekarang', 'Count the votes now')]); break;
    case 'jailed': b.push(['next', L('Lanjut ke malam', 'Continue to night'), 'primary']); break;
    case 'over': b.push(['again', L('Main lagi', 'Play again'), 'primary']); b.push(['lobby', L('Ke lobby', 'To lobby')]); break;
  }
  if (G.status !== 'over') b.push(['end', L('Akhiri game', 'End game')]);
  return `<div class="hostbar" data-notr><div class="inner"><div class="tag">${L('Kendali host', 'Host controls')}</div>${b.map(([a, l, c]) => `<button class="btn sm ${c || ''}" data-a="h" data-v="${a}">${l}</button>`).join('')}</div></div>`;
}
function updateTimers() {
  if (!db) return;
  document.querySelectorAll('[data-ends]').forEach(el => { const left = Math.max(0, Math.ceil((+el.dataset.ends - db.now()) / 1000)); el.textContent = left > 0 ? left : L('Waktu habis', "Time's up"); el.classList.toggle('low', left <= 5); });
}

// ---------- interaksi ----------
async function saveSettings(patch) {
  const st = { ...(S.settings || DEFAULT_SETTINGS), ...patch }; LS.set('nj_settings', st);
  await db.set(R('settings'), st).catch(e => toast(L('Gagal menyimpan: ', 'Could not save: ') + (e.code || e.message)));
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
    case 'share': { const url = joinUrl(); try { if (navigator.share) await navigator.share({ title: 'Ninja Penyusup', text: L(`Gabung room ${S.code}`, `Join room ${S.code}`), url }); else { await navigator.clipboard.writeText(url); toast(L('Link disalin.', 'Link copied.')); } } catch {} break; }
    case 'kick': if (confirm(L('Keluarkan pemain ini?', 'Remove this player?'))) await db.remove(R(`players/${v}`)); break;
    case 'acc': await saveSettings({ acc: +v }); break;
    case 'voice': await saveSettings({ voice: el.checked }); break;
    case 'start': await startGame(); break;
    case 'ready': S._readySent = G.no; render(); await act({ ready: G.no }); break;
    case 'sel': S.sel[el.dataset.k] = v; render(); break;
    case 'fiton': S.sel.fitOn = !S.sel.fitOn; if (!S.sel.fitOn) S.sel.fit = []; render(); break;
    case 'fit': { const f = S.sel.fit || []; S.sel.fit = f.includes(v) ? f.filter(x => x !== v) : f.length < 2 ? [...f, v] : [f[1], v]; render(); break; }
    case 'step2': S.sel.step = 2; render(); break;
    case 'step1': S.sel.step = 1; render(); break;
    case 'nightsend': {
      const key = nightKey(); const action = S.sel.action, susp = S.sel.susp; if (!action || !susp) return;
      const fitnah = S.sel.fitOn && (S.sel.fit || []).length === 2 ? [...S.sel.fit] : null;
      S._nightSent = key; S.sel = {}; render(); await act({ night: { key, action, susp, fitnah } }); break;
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
