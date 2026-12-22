// Catur Berempat — tampilan (ID/EN) + sambungan antar-HP + main solo melawan bot.
// Tidak ada rahasia: keadaan lengkap ada di game.state (publik). HP host menjalankan aturan; pemain mengirim langkah ke acts/{uid}.

import { TS, MOCK } from '../js/db.js';
import { keepDetails } from '../js/keep-open.js';
import * as E from './engine.js';
import qrcode from '../js/qrcode.mjs';
import { getLang, setLang, makeT } from '../js/i18n.js';
import { sfx, buzz, onChange, slideFrom, freshLog, barButtons } from '../js/sfx.js';

const VERSION = '0.1.1';
const GAME = 'cb';
const app = document.getElementById('app');
const restoreDetails = keepDetails(app);
const HOST_STALE_MS = 30000, BOT_DELAY = 900, FORCE_AFTER = 120000;
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('mwg_' + k); } catch {} },
};
const DEFAULT_SETTINGS = { teams: false, end: 'quick', clock: '10+5', bots: 0, botLevel: 'normal' };
const CLOCKS = { '5+3': { base: 5, inc: 3 }, '10+5': { base: 10, inc: 5 }, none: null };
const GLYPH = ['', '♟︎', '♞', '♝', '♜', '♛', '♚', '♛'];

// ---------- teks dua bahasa ----------
const STR = {
  id: {
    back: '← Game', title: 'Catur Berempat', leave: 'Keluar', done: 'Selesai',
    tagline: 'Catur 2–4 pemain di papan silang: semua saling lawan, atau tim 2 lawan 2. Bisa ditemani bot, atau main solo tanpa internet.',
    mock: 'Mode uji: tidak tersambung internet, hanya untuk pengujian.', noServer: 'Tidak tersambung ke server. Main bersama butuh internet; main solo tetap bisa.', connecting: 'Menyambung ke server…',
    yourName: 'Namamu', namePh: 'contoh: Marcus',
    soloTitle: '🤖 Main solo vs bot', numBots: 'Jumlah bot', ffa: 'Bebas', teams: 'Tim 2v2', quick: 'Cepat', standard: 'Standar', easy: 'Bot Mudah', normal: 'Bot Normal',
    startSolo: 'Mulai main solo', resumeSolo: 'Lanjutkan game solo tersimpan',
    boardInfo: (n) => ({ 2: '2 pemain: catur klasik 8×8.', 3: '3 pemain: papan silang, satu sisi kosong. Tambah 1 bot untuk mengisinya.', 4: '4 pemain: papan silang penuh.' }[n] || ''),
    teamsNeed4: 'Mode Tim butuh tepat 4 pemain (termasuk bot).',
    groupLabel: 'Grup (untuk peringkat)', noGroup: 'Tanpa grup', change: 'Ubah', newGroup: 'Buat grup baru', create: 'Buat', joinGroupCode: 'Atau masuk grup dengan kode', enter: 'Masuk', playNoGroup: 'Main tanpa grup',
    playTogether: '👥 Main bersama', createRoom: 'Buat room', bandar: 'Saya jadi Bandar', bandarHint: 'HP ini hanya menjadi layar papan, tidak ikut main.', codePh: 'KODE', join: 'Gabung',
    rulesTitle: 'Cara main singkat',
    rules: ['Gerak bidak sama dengan catur biasa; rokade boleh. Di papan silang tidak ada en passant.',
      '<b>Bebas:</b> semua saling lawan, kumpulkan poin. Tangkap pion 1, kuda 3, gajah 5, benteng 5, menteri 9; skakmat +20; skak 2 raja sekaligus +5. Pion promosi di baris ke-8 (tengah papan) menjadi menteri bernilai 1.',
      '<b>Skakmat dihitung saat giliran korban tiba</b>; pemain lain masih bisa menolongnya, atau malah menangkap rajanya (+20).',
      'Pemain tersingkir: bidaknya menjadi abu-abu (penghalang), tidak bernilai poin. <b>Cepat:</b> game selesai saat pemain pertama tersingkir. <b>Standar:</b> sampai tersisa 1.',
      '<b>Tim 2v2:</b> rekan duduk berseberangan, tidak bisa saling makan; tim pertama yang men-skakmat lawan menang. Promosi di baris ke-11.',
      '<b>Jam catur:</b> tiap pemain punya tabungan waktu yang hanya berjalan saat gilirannya, ditambah bonus detik setiap melangkah. Habis = tersingkir.'],
    needName: 'Isi namamu dulu.', needGroupName: 'Isi nama grup dulu.', groupCreated: (n, id) => `Grup "${n}" dibuat. Kode grup: ${id}`, groupNotFound: 'Kode grup tidak ditemukan.',
    roomFail: (e) => 'Gagal membuat room' + (e ? ': ' + e : ', coba lagi.'), codeFormat: 'Kode room terdiri dari 4 huruf.', roomNotFound: 'Room tidak ditemukan atau sudah kedaluwarsa.',
    otherGame: 'Kode ini untuk game lain. Buka game itu dari beranda.', kicked: 'Kamu dikeluarkan dari room.', takeoverOk: 'Kamu sekarang host.', takeoverFail: (e) => 'Belum bisa mengambil alih: ' + e,
    sendFail: (e) => 'Gagal mengirim: ' + e, startFail: (e) => 'Gagal memulai: ' + e, saveFail: (e) => 'Gagal menyimpan: ' + e, needPlayers: 'Butuh 2–4 pemain (termasuk bot).', linkCopied: 'Link disalin.',
    roomCode: 'Kode room', group: 'Grup', bandarMode: 'Mode Bandar', showQR: 'Tampilkan QR', hideQR: 'Tutup QR', shareLink: 'Bagikan link', joinRoomText: (c) => `Gabung room ${c}`,
    players: 'Pemain', ready: 'siap', min2: 'min. 2', max4: 'maks. 4', need4: 'Tim: tepat 4', you: 'kamu', host: 'host', kick: 'Keluarkan', bot: 'bot',
    settings: 'Pengaturan', mode: 'Mode', ending: 'Akhir game (Bebas)', quickHint: 'Selesai saat pemain pertama tersingkir; poin terbanyak menang.', standardHint: 'Lanjut sampai tersisa 1 pemain.',
    clock: 'Jam catur', noClock: 'Tanpa jam', clockHint: 'Tabungan waktu tiap pemain + bonus detik per langkah. Habis = tersingkir.', bots: '🤖 Bot',
    start: 'Mulai', onlyHost: 'Hanya host yang bisa mengubah.', waitHost: 'Menunggu host memulai…', seeRank: 'Lihat peringkat grup', hideRank: 'Tutup peringkat',
    rankTitle: 'Peringkat Catur Berempat', noGames: 'Belum ada game Catur Berempat tercatat di grup ini.', thName: 'Nama', thPlayed: 'Main', thWins: 'Menang', thPts: 'Poin',
    colors: ['Merah', 'Biru', 'Kuning', 'Hijau'], classicColors: ['Putih', 'Hitam'], teamName: (a, b) => `Tim ${a}–${b}`,
    pieces: ['', 'pion', 'kuda', 'gajah', 'benteng', 'menteri', 'raja', 'menteri'],
    modeLabel: { ffa: 'Bebas', teams: 'Tim 2v2', classic: 'Klasik' }, endLabel: { quick: 'Cepat', standard: 'Standar' },
    yourTurn: '🎯 Giliranmu!', turnOf: (x) => `Giliran ${x}`, inCheck: ' Rajamu di-skak!', spectator: 'Kamu menonton.', out: 'Kamu sudah tersingkir. Kamu menonton.',
    move: 'Jalan', cancel: 'Batal', promoteTo: 'Promosi:', resign: 'Menyerah', resignQ: 'Menyerah? Pasukanmu akan menjadi abu-abu.', confirmToggle: 'Konfirmasi sebelum melangkah',
    recent: 'Kejadian terakhir', noEvents: 'Belum ada kejadian.', you2: 'kamu',
    log: {
      cap: (c, o, p, v) => `${c} menangkap ${p} ${o}${v ? ` (+${v})` : ''}`, capDead: (c, o) => `${c} menyingkirkan bidak mati ${o}`,
      promo: (c, p) => `${c} mempromosikan pion menjadi ${p}`, multi: (c, n, v) => `${c} men-skak ${n} raja sekaligus (+${v})`,
      mate: (c, by, v) => `${c} terkena skakmat${by ? ` oleh ${by}` : ''}${v ? ` (+${v} untuk ${by})` : ''}`, stale: (c) => `${c} terkena pat dan tersingkir (+20)`,
      kcap: (c, by) => `Raja ${c} ditangkap ${by} dan tersingkir`, resign: (c) => `${c} menyerah`, time: (c) => `Waktu ${c} habis`,
      draw: (v) => `Remis${v ? ` (+${v} untuk tiap pemain aktif)` : ''}`, last: (c) => `${c} bertahan terakhir (+20)`,
    },
    drawTitle: '🤝 Remis', wins: (x) => `🏆 ${x} menang!`, reason: { mate: 'skakmat', stale: 'pat', kcap: 'raja ditangkap', resign: 'menyerah', time: 'waktu habis', draw: 'remis' },
    thPlayer: 'Pemain', thGame: 'Game ini', thTotal: 'Total', playAgain: 'Main lagi', toLobby: 'Ke lobby', endGame: 'Akhiri game', endQ: 'Akhiri game ini tanpa pemenang?',
    force: 'Paksa jalan', forceQ: 'Jalankan langkah acak untuk pemain yang sedang giliran?', hostCtl: 'Kendali host', hostStale: 'Host tidak aktif lebih dari 30 detik.', becomeHost: 'Jadi host',
    disconnected: 'Koneksi terputus. Mencoba menyambung…', loading: 'Memuat room…', inProgress: 'Game sedang berjalan', nextGame: 'Kamu ikut di game berikutnya.', waitingHost: 'Menunggu host…',
    leaveQ: 'Keluar dari room?', kickQ: 'Keluarkan pemain ini?', quitSoloQ: 'Akhiri main solo? (game tersimpan dan bisa dilanjutkan)', invalid: 'Langkah tidak sah.',
  },
  en: {
    back: '← Games', title: 'Four-Player Chess', leave: 'Leave', done: 'Done',
    tagline: 'Chess for 2–4 players on a cross-shaped board: everyone for themselves, or 2-vs-2 teams. Add bots, or play solo offline.',
    mock: 'Test mode: not connected to the internet, for testing only.', noServer: "Can't reach the server. Playing together needs internet; solo play still works.", connecting: 'Connecting to the server…',
    yourName: 'Your name', namePh: 'e.g. Marcus',
    soloTitle: '🤖 Solo vs bots', numBots: 'Bots', ffa: 'Free-for-all', teams: 'Teams 2v2', quick: 'Quick', standard: 'Standard', easy: 'Easy bot', normal: 'Normal bot',
    startSolo: 'Start solo game', resumeSolo: 'Resume saved solo game',
    boardInfo: (n) => ({ 2: '2 players: classic 8×8 chess.', 3: '3 players: cross board with one empty side. Add 1 bot to fill it.', 4: '4 players: full cross board.' }[n] || ''),
    teamsNeed4: 'Teams needs exactly 4 players (bots included).',
    groupLabel: 'Group (for rankings)', noGroup: 'No group', change: 'Change', newGroup: 'Create a new group', create: 'Create', joinGroupCode: 'Or join a group by code', enter: 'Join', playNoGroup: 'Play without a group',
    playTogether: '👥 Play together', createRoom: 'Create room', bandar: 'Use this device as the host screen', bandarHint: 'This device only shows the board; it does not play.', codePh: 'CODE', join: 'Join',
    rulesTitle: 'Quick rules',
    rules: ['Pieces move as in normal chess; castling is allowed. There is no en passant on the cross board.',
      '<b>Free-for-all:</b> everyone plays against everyone and collects points. Capture a pawn 1, knight 3, bishop 5, rook 5, queen 9; checkmate +20; checking 2 kings at once +5. Pawns promote on their 8th rank (the middle of the board) to a 1-point queen.',
      '<b>Checkmate only counts when the mated player\'s turn comes</b>; others can still rescue them, or capture the king instead (+20).',
      'Knocked-out players\' pieces turn grey (obstacles worth no points). <b>Quick:</b> the game ends when the first player is out. <b>Standard:</b> until one player is left.',
      '<b>Teams 2v2:</b> partners sit opposite each other and cannot capture each other; the first team to checkmate an opponent wins. Pawns promote on the 11th rank.',
      '<b>Chess clock:</b> each player has a time bank that runs only on their turn, plus bonus seconds after every move. Run out = knocked out.'],
    needName: 'Enter your name first.', needGroupName: 'Enter a group name first.', groupCreated: (n, id) => `Group "${n}" created. Group code: ${id}`, groupNotFound: 'Group code not found.',
    roomFail: (e) => "Couldn't create the room" + (e ? ': ' + e : ', please try again.'), codeFormat: 'A room code has 4 letters.', roomNotFound: 'Room not found or expired.',
    otherGame: 'This code belongs to another game. Open that game from the home page.', kicked: 'You were removed from the room.', takeoverOk: 'You are now the host.', takeoverFail: (e) => "Can't take over yet: " + e,
    sendFail: (e) => 'Failed to send: ' + e, startFail: (e) => 'Failed to start: ' + e, saveFail: (e) => 'Failed to save: ' + e, needPlayers: 'Needs 2–4 players (bots included).', linkCopied: 'Link copied.',
    roomCode: 'Room code', group: 'Group', bandarMode: 'Host screen', showQR: 'Show QR', hideQR: 'Hide QR', shareLink: 'Share link', joinRoomText: (c) => `Join room ${c}`,
    players: 'Players', ready: 'ready', min2: 'min. 2', max4: 'max. 4', need4: 'Teams: exactly 4', you: 'you', host: 'host', kick: 'Remove', bot: 'bot',
    settings: 'Settings', mode: 'Mode', ending: 'Game ends (Free-for-all)', quickHint: 'Ends when the first player is knocked out; most points wins.', standardHint: 'Continues until one player is left.',
    clock: 'Chess clock', noClock: 'No clock', clockHint: 'A time bank per player + bonus seconds per move. Run out = knocked out.', bots: '🤖 Bots',
    start: 'Start', onlyHost: 'Only the host can change this.', waitHost: 'Waiting for the host to start…', seeRank: 'See group rankings', hideRank: 'Hide rankings',
    rankTitle: 'Four-Player Chess rankings', noGames: 'No Four-Player Chess games recorded in this group yet.', thName: 'Name', thPlayed: 'Played', thWins: 'Wins', thPts: 'Points',
    colors: ['Red', 'Blue', 'Yellow', 'Green'], classicColors: ['White', 'Black'], teamName: (a, b) => `Team ${a}–${b}`,
    pieces: ['', 'pawn', 'knight', 'bishop', 'rook', 'queen', 'king', 'queen'],
    modeLabel: { ffa: 'Free-for-all', teams: 'Teams 2v2', classic: 'Classic' }, endLabel: { quick: 'Quick', standard: 'Standard' },
    yourTurn: '🎯 Your move!', turnOf: (x) => `${x} to move`, inCheck: ' Your king is in check!', spectator: 'You are watching.', out: "You're out. Watching now.",
    move: 'Move', cancel: 'Cancel', promoteTo: 'Promote:', resign: 'Resign', resignQ: 'Resign? Your army will turn grey.', confirmToggle: 'Confirm before moving',
    recent: 'Recent events', noEvents: 'Nothing yet.', you2: 'you',
    log: {
      cap: (c, o, p, v) => `${c} captured ${o}'s ${p}${v ? ` (+${v})` : ''}`, capDead: (c, o) => `${c} removed a grey piece of ${o}`,
      promo: (c, p) => `${c} promoted a pawn to a ${p}`, multi: (c, n, v) => `${c} checked ${n} kings at once (+${v})`,
      mate: (c, by, v) => `${c} was checkmated${by ? ` by ${by}` : ''}${v ? ` (+${v} to ${by})` : ''}`, stale: (c) => `${c} was stalemated and is out (+20)`,
      kcap: (c, by) => `${by} captured ${c}'s king; ${c} is out`, resign: (c) => `${c} resigned`, time: (c) => `${c} ran out of time`,
      draw: (v) => `Draw${v ? ` (+${v} to each active player)` : ''}`, last: (c) => `${c} is the last one standing (+20)`,
    },
    drawTitle: '🤝 Draw', wins: (x) => `🏆 ${x} wins!`, reason: { mate: 'checkmate', stale: 'stalemate', kcap: 'king captured', resign: 'resignation', time: 'time out', draw: 'draw' },
    thPlayer: 'Player', thGame: 'This game', thTotal: 'Total', playAgain: 'Play again', toLobby: 'Back to lobby', endGame: 'End game', endQ: 'End this game with no winner?',
    force: 'Force move', forceQ: 'Play a random move for the player whose turn it is?', hostCtl: 'Host controls', hostStale: 'The host has been inactive for over 30 seconds.', becomeHost: 'Become host',
    disconnected: 'Connection lost. Reconnecting…', loading: 'Loading room…', inProgress: 'Game in progress', nextGame: "You'll join the next game.", waitingHost: 'Waiting for the host…',
    leaveQ: 'Leave the room?', kickQ: 'Remove this player?', quitSoloQ: 'End the solo game? (it is saved and can be resumed)', invalid: 'Illegal move.',
  },
};
const t = makeT(STR);

let db = null, me = null, connectErr = null;
const S = { code: null, meta: null, settings: null, game: null, players: null, acts: null, group: null, connected: false, homeTab: null, showQR: false, showBoard: false,
  solo: null, soloCfg: { bots: 3, teams: false, end: 'quick', level: 'normal' }, sel: null, pend: null, sentKey: null };
let roomUnsubs = [], hostUnsubs = [], groupUnsub = null, busy = false, lastBuzz = '';
const proc = { move: {}, resign: {} };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = (p = '') => `rooms/${S.code}${p ? '/' + p : ''}`;
const isHost = () => !!(S.meta && S.meta.host === me);
const g = () => S.game || { status: 'lobby' };
const now = () => (db ? db.now() : Date.now());
const online = (p) => p && p.seen && now() - p.seen < 40000;
const hostStale = () => S.meta && S.meta.hostSeen && now() - S.meta.hostSeen > HOST_STALE_MS;
const isBot = (id) => typeof id === 'string' && id.startsWith('bot');
function toast(m, ms = 2600) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = m; document.body.appendChild(el); setTimeout(() => el.remove(), ms); }
function lobbyPlayers() { return Object.entries(S.players || {}).map(([uid, p]) => ({ uid, ...p })).sort((a, b) => (a.joined || 0) - (b.joined || 0)); }
const humanList = () => lobbyPlayers().filter(p => !(S.meta?.bandar && p.uid === S.meta.host));
function code(len = 4) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; return Array.from({ length: len }, () => A[Math.floor(Math.random() * A.length)]).join(''); }
const nameKey = (n) => (n || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30) || 'pemain';
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const botName = (i) => '🤖 ' + (getLang() === 'en' ? ['Bot Rook', 'Bot Knight', 'Bot Bishop'] : ['Bot Benteng', 'Bot Kuda', 'Bot Gajah'])[i];
const fmtClock = (ms) => { if (!isFinite(ms)) return ''; ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ---------- mulai ----------
async function boot() {
  render();
  const q = (new URLSearchParams(location.search).get('room') || '').toUpperCase(); if (q && /^[A-Z]{4}$/.test(q)) S.joinCode = q;
  try {
    const { connect } = await import('../js/db.js');
    db = await Promise.race([connect(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 12000))]);
    me = db.uid; db.onConnection((c) => { S.connected = c; safeRender(); });
    const saved = LS.get('cb_room'); if (saved && !(q && q !== saved)) await enterRoom(saved, true);
  } catch (e) { connectErr = e.code || e.message; }
  safeRender();
  setInterval(tick, 500); setInterval(heartbeat, 10000); setInterval(updateClocks, 250);
}
function safeRender() { try { render(); } catch (e) { console.error('render', e); } }

// ---------- grup & room ----------
async function createGroup(name) {
  name = name.trim().slice(0, 30); if (!name) return toast(t('needGroupName'));
  let id; for (let i = 0; i < 5; i++) { id = code(6); if (!(await db.get(`groups/${id}/name`))) break; }
  await db.set(`groups/${id}`, { name, created: TS }); LS.set('uc_group', { id, name }); toast(t('groupCreated', name, id), 4000); S.homeTab = null; render();
}
async function joinGroup(id) { id = id.trim().toUpperCase(); const name = await db.get(`groups/${id}/name`); if (!name) return toast(t('groupNotFound')); LS.set('uc_group', { id, name }); S.homeTab = null; render(); }
async function createRoom(bandar) {
  const name = (LS.get('name') || '').trim(); if (!name) return toast(t('needName'));
  const grp = LS.get('uc_group'); let c = null;
  for (let i = 0; i < 8; i++) { const x = code(); const m = await db.get(`rooms/${x}/meta`).catch(() => ({ createdAt: Date.now() })); if (!m || (m.createdAt && now() - m.createdAt > 86400000)) { c = x; break; } }
  if (!c) return toast(t('roomFail'));
  const room = { meta: { host: me, hostSeen: TS, createdAt: TS, bandar: !!bandar, group: grp?.id || null, groupName: grp?.name || null, game: GAME, v: VERSION },
    settings: { ...DEFAULT_SETTINGS, ...(LS.get('cb_settings') || {}) }, game: { status: 'lobby', no: 0 }, players: bandar ? null : { [me]: { name, joined: TS, seen: TS } } };
  try { await db.set(`rooms/${c}`, room); } catch (e) { return toast(t('roomFail', e.code || e.message)); }
  await enterRoom(c);
}
async function joinRoom(c) {
  c = (c || '').trim().toUpperCase(); const name = (LS.get('name') || '').trim();
  if (!name) return toast(t('needName')); if (!/^[A-Z]{4}$/.test(c)) return toast(t('codeFormat'));
  const meta = await db.get(`rooms/${c}/meta`).catch(() => null);
  if (!meta || now() - (meta.createdAt || 0) > 86400000) return toast(t('roomNotFound'));
  if ((meta.game || 'uc') !== GAME) return toast(t('otherGame'));
  const mine = await db.get(`rooms/${c}/players/${me}`);
  if (mine) await db.update(`rooms/${c}/players/${me}`, { name, seen: TS }); else await db.set(`rooms/${c}/players/${me}`, { name, joined: TS, seen: TS });
  await enterRoom(c);
}
async function enterRoom(c, resuming = false) {
  leaveListeners();
  const meta = await db.get(`rooms/${c}/meta`).catch(() => null);
  if (!meta || now() - (meta.createdAt || 0) > 86400000 || (meta.game || 'uc') !== GAME) { LS.del('cb_room'); if (!resuming) toast(t('roomNotFound')); return; }
  const mine = await db.get(`rooms/${c}/players/${me}`).catch(() => null);
  if (!mine && meta.host !== me) { LS.del('cb_room'); return; }
  S.code = c; LS.set('cb_room', c); history.replaceState(null, '', location.pathname + (MOCK ? '?mock=1' : ''));
  const sub = (p, key) => roomUnsubs.push(db.listen(R(p), (v) => { S[key] = v; onState(); }, (e) => console.warn(p, e)));
  sub('meta', 'meta'); sub('settings', 'settings'); sub('game', 'game'); sub('players', 'players');
  heartbeat(); wakeLock();
}
function leaveListeners() {
  roomUnsubs.forEach(u => u()); roomUnsubs = []; hostUnsubs.forEach(u => u()); hostUnsubs = []; if (groupUnsub) { groupUnsub(); groupUnsub = null; }
  Object.assign(S, { code: null, meta: null, settings: null, game: null, players: null, acts: null, group: null, _hostListening: false, _groupId: null, _seenSelf: false, sel: null, pend: null });
}
async function leaveRoom() { if (!confirm(t('leaveQ'))) return; try { if (g().status === 'lobby' && S.players?.[me]) await db.remove(R(`players/${me}`)); } catch {} LS.del('cb_room'); leaveListeners(); render(); }
function onState() {
  if (isHost() && !S._hostListening) { S._hostListening = true; hostUnsubs.push(db.listen(R('acts'), v => { S.acts = v; onState(); })); }
  else if (!isHost() && S._hostListening) { S._hostListening = false; hostUnsubs.forEach(u => u()); hostUnsubs = []; S.acts = null; }
  const gid = S.meta?.group || null;
  if (gid !== S._groupId) { if (groupUnsub) groupUnsub(); S._groupId = gid; S.group = null; groupUnsub = gid ? db.listen(`groups/${gid}`, v => { S.group = v; safeRender(); }) : null; }
  if (S.code && S.players && !S.players[me] && S.meta && S.meta.host !== me && g().status === 'lobby' && S._seenSelf) { LS.del('cb_room'); leaveListeners(); toast(t('kicked')); render(); return; }
  if (S.players?.[me]) S._seenSelf = true;
  const v = view();
  if (v && v.s.phase === 'play') {
    const k = `${g().no}-${v.s.moveNo}`; if (k !== S._lastMoveKey) { S._lastMoveKey = k; S.sel = null; S.pend = null; }
    if (v.my >= 0 && v.s.turn === v.my && k !== lastBuzz) { lastBuzz = k; try { navigator.vibrate?.(80); } catch {} }
  }
  safeRender(); direct();
}
function heartbeat() { if (!db || !S.code) return; if (isHost()) db.update(R('meta'), { hostSeen: TS }).catch(() => {}); if (S.players?.[me]) db.update(R(`players/${me}`), { seen: TS }).catch(() => {}); }
let tickN = 0;
function tick() {
  if (S.solo) { soloTick(); return; } if (!S.code) return; direct();
  const typing = document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName);
  if (++tickN % 4 === 0 && !typing && !S.sel) safeRender();
}
let lock = null;
async function wakeLock() { try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { wakeLock(); heartbeat(); } });
const act = (obj) => db.update(R(`acts/${me}`), obj).catch(e => toast(t('sendFail', e.code || e.message)));

// ---------- HOST ----------
const curState = () => (g().state ? E.normalizeState(g().state) : null);
async function startGame(fromLobby) {
  if (busy) return; busy = true;
  try {
    const set = S.settings || DEFAULT_SETTINGS; const G = g(); let ids, nm;
    if (fromLobby || !G.order) {
      const hs = humanList(); const bots = Array.from({ length: set.bots || 0 }, (_, i) => 'bot' + (i + 1));
      ids = [...hs.map(p => p.uid), ...bots]; nm = Object.fromEntries([...hs.map(p => [p.uid, p.name]), ...bots.map((b, i) => [b, botName(i)])]);
    } else { ids = G.order; nm = G.names; }
    if (ids.length < 2 || ids.length > 4) { toast(t('needPlayers')); return; }
    if (set.teams && ids.length !== 4) { toast(t('teamsNeed4')); return; }
    const seats = shuffle(ids);
    const state = E.newGame(seats, { mode: set.teams ? 'teams' : 'ffa', end: set.end, clock: CLOCKS[set.clock] || null }, now());
    const no = (G.no || 0) + 1;
    await db.update(R(), { game: { no, status: 'play', order: ids, names: nm, botLevel: set.botLevel, state, lastMoveAt: now(),
      scores: fromLobby ? Object.fromEntries(ids.map(i => [i, 0])) : (G.scores || {}), saved: null } });
  } catch (e) { toast(t('startFail', e.code || e.message)); console.error(e); }
  finally { busy = false; }
}
function resultPoints(s) { // poin game ini per id pemain
  const out = {};
  s.seats.forEach((id, c) => { if (id === '-') return; const win = s.result?.winners?.includes(c);
    out[id] = s.mode === 'ffa' ? s.points[c] : s.result?.draw ? 10 : win ? 20 : 0; });
  return out;
}
async function commit(next) {
  const upd = { 'game/state': next, 'game/lastMoveAt': now() };
  if (next.phase === 'over') {
    const G = g(); const pts = resultPoints(next); const scores = { ...(G.scores || {}) }; for (const [id, v] of Object.entries(pts)) scores[id] = (scores[id] || 0) + v;
    upd['game/status'] = 'over'; upd['game/scores'] = scores; upd['game/saved'] = false;
  }
  await db.update(R(), upd);
}
async function apply(fn) { const s = curState(); if (!s) return false; let n; try { n = fn(s); } catch (e) { console.warn('ditolak', e.message); return false; } if (!n || n === s) return false; await commit(n); return true; }
async function saveResults() {
  const G = g(); const s = curState(); const pts = resultPoints(s);
  const rows = s.seats.map((id, c) => ({ id, c })).filter(x => x.id !== '-' && !isBot(x.id)).map(({ id, c }) => ({ key: nameKey(G.names[id]), name: G.names[id], win: !s.result.draw && s.result.winners.includes(c), pts: pts[id] || 0 }));
  if (S.meta.group && rows.length) await db.transaction(`groups/${S.meta.group}/cb/players`, (cur) => { cur = cur || {}; for (const x of rows) { const p = cur[x.key] || { name: x.name, games: 0, wins: 0, pts: 0 }; p.name = x.name; p.games++; if (x.win) p.wins++; p.pts += x.pts; cur[x.key] = p; } return cur; });
  await db.update(R('game'), { saved: true });
}
async function direct() {
  if (!db || !S.code || !isHost() || busy) return;
  const G = g(); const s = curState();
  if (G.status === 'over' && G.saved === false) { busy = true; try { await saveResults(); } finally { busy = false; } return; }
  if (G.status !== 'play' || !s || s.phase !== 'play') return;
  busy = true;
  try {
    const acts = S.acts || {}; const t0 = now();
    for (const [uid, a] of Object.entries(acts)) { // menyerah boleh kapan saja
      const r = a?.resign; if (!r || r.no !== G.no || proc.resign[uid] === `${G.no}-${r.t}`) continue; proc.resign[uid] = `${G.no}-${r.t}`;
      const c = s.seats.indexOf(uid); if (c >= 0 && s.alive[c]) { if (await apply(x => E.resign(x, c, t0))) return; }
    }
    const cur = s.turn; const id = s.seats[cur];
    if (isBot(id)) { if (t0 - (G.lastMoveAt || 0) > BOT_DELAY) { await apply(x => E.applyMove(x, cur, E.botMove(x, cur, G.botLevel || 'normal'), now())); return; } }
    else { const a = acts[id]?.move; const key = `${G.no}-${s.moveNo}`; if (a && a.key === key && proc.move[id] !== key) { proc.move[id] = key; if (await apply(x => E.applyMove(x, cur, a.m, t0))) return; } }
    if (s.clock && E.clockLeft(s, cur, t0) <= 0) await apply(x => E.timeout(x, t0));
  } catch (e) { console.error('host', e); }
  finally { busy = false; }
}
async function hostAction(a) {
  if (a === 'again') return startGame(false);
  if (a === 'lobby') return db.update(R('game'), { status: 'lobby' });
  if (a === 'end' && confirm(t('endQ'))) return db.update(R('game'), { status: 'lobby' });
  if (a === 'force' && confirm(t('forceQ'))) return apply(x => E.forceMove(x, Math.random, now()));
}
async function takeOver() { try { await db.update(R('meta'), { host: me, hostSeen: TS }); toast(t('takeoverOk')); } catch (e) { toast(t('takeoverFail', e.code || e.message)); } }

// ---------- SOLO ----------
function soloStart() {
  const c = S.soloCfg; const bots = Array.from({ length: c.bots }, (_, i) => 'bot' + (i + 1));
  if (c.teams && c.bots !== 3) return toast(t('teamsNeed4'));
  const seats = shuffle(['me', ...bots]); const names = Object.fromEntries([['me', LS.get('name') || (getLang() === 'en' ? 'You' : 'Kamu')], ...bots.map((b, i) => [b, botName(i)])]);
  const state = E.newGame(seats, { mode: c.teams ? 'teams' : 'ffa', end: c.end }, Date.now());
  const prev = S.solo; S.solo = { state, names, level: c.level, lastMoveAt: Date.now(), scores: prev?.scores && prev.n === seats.length ? prev.scores : {}, n: seats.length };
  S.sel = null; S.pend = null; soloSave(); render();
}
function soloSave() { if (S.solo) LS.set('cb_solo', S.solo); }
function soloApply(fn) {
  const so = S.solo; let n; try { n = fn(so.state); } catch (e) { toast(t('invalid')); return false; }
  const prev = so.state; so.state = n; so.lastMoveAt = Date.now(); S.sel = null; S.pend = null;
  if (n.phase === 'over' && prev.phase !== 'over') { const pts = resultPoints(n); for (const [id, v] of Object.entries(pts)) so.scores[id] = (so.scores[id] || 0) + v; }
  soloSave(); safeRender(); return true;
}
function soloTick() {
  const so = S.solo; const s = so.state; if (s.phase !== 'play') return;
  const id = s.seats[s.turn]; if (id !== 'me' && Date.now() - so.lastMoveAt > BOT_DELAY) soloApply(x => E.applyMove(x, x.turn, E.botMove(x, x.turn, so.level), Date.now()));
}

// ---------- VIEW ----------
function view() {
  if (S.solo) { const s = E.normalizeState(S.solo.state); return { solo: true, s, my: s.seats.indexOf('me'), names: S.solo.names, scores: S.solo.scores }; }
  const G = g(); if (!G.state) return null; const s = curState();
  return { solo: false, s, my: s.seats.indexOf(me), names: G.names || {}, scores: G.scores || {} };
}
const colorName = (s, c) => (s.kind === 'classic' ? t('classicColors') : t('colors'))[c];
const ccls = (s, c) => (s.kind === 'classic' ? (c === 0 ? 'w' : 'b') : 'o' + c);
function who(v, c) { const id = v.s.seats[c]; const n = v.names[id] || id; return `${colorName(v.s, c)} (${id === me || id === 'me' ? t('you2') : n})`; }
function sendMove(m) {
  const v = view(); const mv = { f: m.f, t: m.t }; if (m.promo) mv.promo = m.promo;
  if (v.solo) return soloApply(s => E.applyMove(s, v.my, mv, Date.now()));
  const key = `${g().no}-${v.s.moveNo}`; S.sentKey = key; S.sel = null; S.pend = null; render();
  act({ move: { key, m: mv } });
}

// ---------- TAMPILAN ----------
// ---------- suara & gerak ----------
let moved = null, lastSq = '', cbLog = null;
function fx() {
  const v = S.solo || (S.code && S.game) ? view() : null; const s = v?.s; if (!s) return; const id = S.solo ? 'solo' : S.code;
  const sig = s.seats.map((_, c) => `${s.lastF[c]},${s.lastT[c]}`); const [news, all] = freshLog(cbLog, s.log); cbLog = all;
  onChange('cb' + id, `${s.moveNo}|${sig.join(';')}`, 260, (at) => { if (!moved) return; const q = (x) => app.querySelector(`.cb-cell[data-v="${x}"]`); slideFrom(q(moved[1])?.querySelector('.pc'), q(moved[0]), 260, at); }, () => {
    const c = sig.findIndex((x, i) => x !== lastSq[i]); moved = c >= 0 && s.lastF[c] >= 0 ? [s.lastF[c], s.lastT[c]] : null; if (!moved) return;
    sfx(news.some(e => e.k === 'cap' || e.k === 'kcap') ? 'capture' : 'move'); if (s.check.some(Boolean)) setTimeout(() => sfx('check'), 180);
    if (!S.solo && s.turn === v.my && s.phase === 'play') { setTimeout(() => sfx('turn', 0.8), 320); buzz(40); }
  });
  lastSq = sig;
  onChange('cbo' + id, s.phase, 0, null, () => s.phase === 'over' && setTimeout(() => sfx('gong'), 300));
}
function render() {
  const keep = document.activeElement && document.activeElement.id ? { id: document.activeElement.id, v: document.activeElement.value } : null;
  let html;
  if (S.solo) html = `<div class="wrap">${topBar()}${viewGame(view())}</div>`;
  else if (!S.code) html = viewHome();
  else if (!S.meta || !S.game) html = `<div class="wrap">${topBar()}<p class="muted center" style="margin-top:40vh">${t('loading')}</p></div>`;
  else html = viewRoom();
  app.innerHTML = html; document.title = t('title') + ' · MW Games'; restoreDetails();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); } }
  updateClocks();
  try { fx(); } catch (e) { console.warn('fx', e); }
}
function topBar() {
  return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">${t('back')}</a><span class="brand">${t('title')}</span>
    <span class="right">${barButtons()}${S.code ? `<button class="btn sm ghost" data-a="leave">${t('leave')}</button>` : S.solo ? `<button class="btn sm ghost" data-a="soloquit">${t('done')}</button>` : ''}</span></div>`;
}
function rulesCard() { return `<details class="card"><summary><b>${t('rulesTitle')}</b></summary><div class="small" style="margin-top:8px">${t('rules').map((r, i) => `<p>${i + 1}. ${r}</p>`).join('')}</div></details>`; }
function viewHome() {
  const name = LS.get('name') || ''; const grp = LS.get('uc_group'); const c = S.soloCfg; const ok = !!db; const saved = LS.get('cb_solo');
  return `<div class="wrap">${topBar()}<div class="stack">
    <div class="card center"><div style="font-size:44px">♜♞♝♛</div><h1>${t('title')}</h1><p class="muted small">${t('tagline')}</p></div>
    ${MOCK ? `<div class="banner warn">${t('mock')}</div>` : ''}
    ${!ok ? `<div class="banner ${connectErr ? 'bad' : 'warn'}">${connectErr ? t('noServer') : t('connecting')}</div>` : ''}
    <div class="card"><label for="nm">${t('yourName')}</label><input id="nm" maxlength="20" placeholder="${t('namePh')}" value="${esc(name)}" autocomplete="nickname"></div>
    <div class="card stack"><h2>${t('soloTitle')}</h2>
      ${saved && saved.state && saved.state.phase === 'play' ? `<button class="btn gold" data-a="soloresume">${t('resumeSolo')}</button>` : ''}
      <div class="row"><span class="grow">${t('numBots')}</span><div class="stepper"><button data-a="sbots" data-v="-1">−</button><span>${c.bots}</span><button data-a="sbots" data-v="1">+</button></div></div>
      <p class="small muted">${t('boardInfo', c.bots + 1)}</p>
      ${c.bots > 1 ? `<div class="grid2"><button class="choice ${!c.teams ? 'sel' : ''}" data-a="steams" data-v="0">${t('ffa')}</button><button class="choice ${c.teams ? 'sel' : ''}" data-a="steams" data-v="1" ${c.bots === 3 ? '' : 'disabled'}>${t('teams')}</button></div>
        ${!c.teams ? `<div class="grid2"><button class="choice ${c.end === 'quick' ? 'sel' : ''}" data-a="send" data-v="quick">${t('quick')}</button><button class="choice ${c.end === 'standard' ? 'sel' : ''}" data-a="send" data-v="standard">${t('standard')}</button></div>` : ''}` : ''}
      <div class="grid2"><button class="choice ${c.level === 'easy' ? 'sel' : ''}" data-a="slevel" data-v="easy">${t('easy')}</button><button class="choice ${c.level === 'normal' ? 'sel' : ''}" data-a="slevel" data-v="normal">${t('normal')}</button></div>
      <button class="btn ${saved && saved.state?.phase === 'play' ? '' : 'gold'}" data-a="solo">${t('startSolo')}</button></div>
    <div class="card"><div class="row"><div class="grow"><div class="small muted">${t('groupLabel')}</div><div class="big" style="font-size:18px">${grp ? esc(grp.name) + ` <span class="badge">${esc(grp.id)}</span>` : t('noGroup')}</div></div>
      <button class="btn sm" data-a="tab" data-v="group" ${ok ? '' : 'disabled'}>${t('change')}</button></div>
      ${S.homeTab === 'group' ? `<div class="hr"></div><div class="stack"><div><label for="gname">${t('newGroup')}</label><div class="row"><input id="gname" class="grow" maxlength="30"><button class="btn sm primary" data-a="gcreate">${t('create')}</button></div></div>
        <div><label for="gcode">${t('joinGroupCode')}</label><div class="row"><input id="gcode" class="grow" maxlength="6" style="text-transform:uppercase"><button class="btn sm" data-a="gjoin">${t('enter')}</button></div></div>
        ${grp ? `<button class="btn ghost sm" data-a="gnone">${t('playNoGroup')}</button>` : ''}</div>` : ''}</div>
    <div class="card stack"><h2>${t('playTogether')}</h2><button class="btn primary" data-a="create" ${ok ? '' : 'disabled'}>${t('createRoom')}</button>
      <label class="toggle"><span><b>${t('bandar')}</b><br><span class="small muted">${t('bandarHint')}</span></span><input type="checkbox" id="bandar"></label>
      <div class="row"><input id="jc" class="grow code" style="font-size:24px;letter-spacing:6px;min-height:56px" maxlength="4" placeholder="${t('codePh')}" value="${esc(S.joinCode || '')}" autocapitalize="characters">
      <button class="btn gold sm" style="min-height:56px" data-a="join" ${ok ? '' : 'disabled'}>${t('join')}</button></div></div>
    ${rulesCard()}<p class="small muted center">v${VERSION}</p></div></div>`;
}
function viewRoom() {
  const G = g(); const b = [];
  if (!S.connected) b.push(`<div class="banner bad">${t('disconnected')}</div>`);
  if (!isHost() && hostStale() && S.players?.[me]) b.push(`<div class="banner warn">${t('hostStale')} <button class="btn sm gold" data-a="takeover" style="margin-top:8px">${t('becomeHost')}</button></div>`);
  let body;
  if (G.status === 'lobby') body = viewLobby();
  else { const v = view(); body = v ? viewGame(v) : ''; }
  return `<div class="wrap">${topBar()}${b.join('')}${body}</div>${isHost() ? hostBar() : ''}`;
}
function qrSvg(x) { const q = qrcode(0, 'M'); q.addData(x); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
const joinUrl = () => `${location.origin}${location.pathname}?room=${S.code}${MOCK ? '&mock=1' : ''}`;
function viewLobby() {
  const st = { ...DEFAULT_SETTINGS, ...(S.settings || {}) }; const ps = lobbyPlayers(); const host = isHost(); const total = humanList().length + (st.bots || 0);
  const teamOk = !st.teams || total === 4; const ok = total >= 2 && total <= 4 && teamOk;
  return `<div class="stack">
    <div class="card center"><div class="small muted">${t('roomCode')}</div><div class="code">${esc(S.code)}</div>
      ${S.meta.groupName ? `<div class="small muted">${t('group')}: <b>${esc(S.meta.groupName)}</b></div>` : `<div class="small muted">${t('noGroup')}</div>`}${S.meta.bandar ? `<div style="margin-top:6px"><span class="badge gold">${t('bandarMode')}</span></div>` : ''}
      <div class="row" style="margin-top:10px"><button class="btn sm grow" data-a="qr">${S.showQR ? t('hideQR') : t('showQR')}</button><button class="btn sm grow" data-a="share">${t('shareLink')}</button></div>
      ${S.showQR ? `<div class="qr" style="margin-top:12px">${qrSvg(joinUrl())}</div>` : ''}</div>
    <div class="card"><div class="row"><h2 class="grow">${t('players')} (${total}/4)</h2>${ok ? `<span class="pill on">${t('ready')}</span>` : `<span class="pill warn">${!teamOk ? t('need4') : total < 2 ? t('min2') : t('max4')}</span>`}</div>
      <ul class="list">${ps.map(p => `<li><span class="dot ${online(p) ? 'on' : 'off'}"></span><span class="grow">${esc(p.name)}${p.uid === me ? ` <span class="badge">${t('you')}</span>` : ''}${p.uid === S.meta.host ? ` <span class="badge gold">${t('host')}</span>` : ''}</span>
        ${host && p.uid !== me ? `<button class="btn sm ghost" data-a="kick" data-v="${p.uid}">${t('kick')}</button>` : ''}</li>`).join('')}
        ${Array.from({ length: st.bots || 0 }, (_, i) => `<li><span class="grow">${botName(i)}</span><span class="badge">${t('bot')}</span></li>`).join('')}</ul>
      <p class="small muted">${t('boardInfo', total)}</p></div>
    <div class="card"><h2>${t('settings')}</h2>${host ? `<div class="stack">
      <div><label>${t('mode')}</label><div class="grid2"><button class="choice ${!st.teams ? 'sel' : ''}" data-a="teams" data-v="0">${t('ffa')}</button><button class="choice ${st.teams ? 'sel' : ''}" data-a="teams" data-v="1">${t('teams')}</button></div></div>
      ${!st.teams ? `<div><label>${t('ending')}</label><div class="grid2"><button class="choice ${st.end === 'quick' ? 'sel' : ''}" data-a="end" data-v="quick">${t('quick')}</button><button class="choice ${st.end === 'standard' ? 'sel' : ''}" data-a="end" data-v="standard">${t('standard')}</button></div>
        <p class="small muted" style="margin-top:6px">${st.end === 'quick' ? t('quickHint') : t('standardHint')}</p></div>` : ''}
      <div><label>${t('clock')}</label><div class="grid3">${['5+3', '10+5', 'none'].map(k => `<button class="choice ${st.clock === k ? 'sel' : ''}" data-a="clock" data-v="${k}">${k === 'none' ? t('noClock') : k}</button>`).join('')}</div>
        <p class="small muted" style="margin-top:6px">${t('clockHint')}</p></div>
      <div class="row"><span class="grow">${t('bots')}</span><div class="stepper"><button data-a="bots" data-v="-1">−</button><span>${st.bots || 0}</span><button data-a="bots" data-v="1">+</button></div></div>
      ${st.bots ? `<div class="grid2"><button class="choice ${st.botLevel === 'easy' ? 'sel' : ''}" data-a="blevel" data-v="easy">${t('easy')}</button><button class="choice ${st.botLevel !== 'easy' ? 'sel' : ''}" data-a="blevel" data-v="normal">${t('normal')}</button></div>` : ''}
      <button class="btn primary" data-a="start" ${ok ? '' : 'disabled'}>${t('start')}</button></div>`
      : `<p>${st.teams ? t('teams') : t('ffa') + ' · ' + t(st.end)} · ${st.clock === 'none' ? t('noClock') : st.clock}${st.bots ? ` · ${st.bots} ${t('bot')}` : ''}</p><p class="small muted">${t('onlyHost')}</p>`}</div>
    ${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? t('hideRank') : t('seeRank')}</button>${S.showBoard ? viewRank() : ''}` : ''}
    ${host ? '' : `<p class="center muted">${t('waitHost')}</p>`}${rulesCard()}</div>`;
}
function viewRank() {
  const ps = Object.values(S.group?.cb?.players || {}).sort((a, b) => b.pts - a.pts);
  if (!ps.length) return `<div class="card muted">${t('noGames')}</div>`;
  return `<div class="card"><h2>${t('rankTitle')}</h2><table class="t"><tr><th>#</th><th>${t('thName')}</th><th class="n">${t('thPlayed')}</th><th class="n">${t('thWins')}</th><th class="n">${t('thPts')}</th></tr>
    ${ps.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td class="n">${p.games}</td><td class="n">${p.wins}</td><td class="n"><b>${p.pts}</b></td></tr>`).join('')}</table></div>`;
}
function logLine(v, e) {
  const L = t('log'); const C = (c) => (c === undefined ? '' : who(v, c));
  const P = (p) => t('pieces')[p];
  switch (e.k) {
    case 'cap': return e.dead ? L.capDead(C(e.c), colorName(v.s, e.o)) : L.cap(C(e.c), colorName(v.s, e.o), P(e.p), e.v);
    case 'promo': return L.promo(C(e.c), P(e.p));
    case 'multi': return L.multi(C(e.c), e.n, e.v);
    case 'mate': return L.mate(C(e.c), e.by !== undefined ? C(e.by) : '', e.v);
    case 'stale': return L.stale(C(e.c));
    case 'kcap': return L.kcap(C(e.c), C(e.by));
    case 'resign': return L.resign(C(e.c));
    case 'time': return L.time(C(e.c));
    case 'draw': return L.draw(e.v);
    case 'last': return L.last(C(e.c));
    default: return '';
  }
}
function boardHtml(v, legal) {
  const s = v.s; const geo = E.GEOM[s.kind]; const pos = E.posOf(s); const viewer = v.my >= 0 ? v.my : 0;
  const targets = new Map(); if (S.sel != null) for (const m of legal) if (m.f === S.sel) targets.set(m.t, true);
  const lastMap = new Map(); s.seats.forEach((id, c) => { if (s.lastF[c] >= 0) { lastMap.set(s.lastF[c], c); lastMap.set(s.lastT[c], c); } });
  const LC = s.kind === 'classic' ? ['#e9e9e9', '#e9e9e9'] : ['#ff5a5f', '#4da3ff', '#ffd23f', '#3fd68a'];
  const checked = new Set(); s.check.forEach((x, c) => { if (x && pos.kings[c] >= 0) checked.add(pos.kings[c]); });
  let h = `<div class="cb-board" style="--w:${geo.W}">`;
  for (let dr = 0; dr < geo.H; dr++) for (let dc = 0; dc < geo.W; dc++) {
    const sq = E.viewSq(s.kind, viewer, dr, dc); const o = pos.own[sq];
    if (o === -2) { h += '<div class="cb-cell x"></div>'; continue; }
    const r = (sq / geo.W) | 0, c = sq % geo.W; let cls = (r + c) % 2 ? 'd' : 'l';
    if (S.sel === sq) cls += ' sel'; if (S.pend && S.pend.t === sq) cls += ' pick';
    if (targets.has(sq)) cls += o >= 0 ? ' cap' : ' dot';
    if (checked.has(sq)) cls += ' chk';
    let st = ''; if (lastMap.has(sq)) { cls += ' lastm'; st = ` style="--lc:${LC[lastMap.get(sq)]}"`; }
    let pc = '';
    if (o >= 0) { const tp = pos.typ[sq]; const dead = o >= 4; const oc = dead ? o - 4 : o; pc = `<span class="pc ${dead ? 'dead' : ccls(s, oc)}">${GLYPH[tp]}${tp === E.D ? '<span class="pq"></span>' : ''}</span>`; }
    h += `<div class="cb-cell ${cls}" data-a="sq" data-v="${sq}"${st}>${pc}</div>`;
  }
  return h + '</div>';
}
function viewGame(v) {
  if (!v) return '';
  const s = v.s; if (s.phase === 'over' || (!v.solo && g().status === 'over')) return viewOver(v);
  const legal = v.my >= 0 && s.turn === v.my && s.phase === 'play' && !(S.sentKey === `${g().no}-${s.moveNo}` && !v.solo) ? E.legalMoves(s, v.my) : [];
  const head = `<div class="row" style="margin-bottom:8px"><span class="pill">${t('modeLabel')[s.mode]}${s.mode === 'ffa' ? ' · ' + t('endLabel')[s.end] : ''}${s.clock ? ` · ⏱ ${s.clock.base}+${s.clock.inc}` : ''}</span></div>`;
  const chips = `<div class="cbchips">${s.seats.map((id, c) => id === '-' ? '' : `<div class="cbchip${s.turn === c && s.phase === 'play' ? ' turn' : ''}${s.alive[c] ? '' : ' out'}">
      <span class="cdot ${ccls(s, c)}"></span><span class="nm">${esc(v.names[id] || id)}${id === me || id === 'me' ? ` (${t('you2')})` : ''}${s.check[c] ? ' ⚠️' : ''}</span>
      ${s.mode === 'ffa' ? `<span class="pts">${s.points[c]}</span>` : s.mode === 'teams' ? `<span class="small muted">${c % 2 ? 'B' : 'A'}</span>` : ''}
      ${s.clock ? `<span class="clk" data-clock="${c}">--</span>` : ''}</div>`).join('')}</div>`;
  const status = v.my < 0 ? t('spectator') : !s.alive[v.my] ? t('out') : s.turn === v.my ? t('yourTurn') + (s.check[v.my] ? t('inCheck') : '') : t('turnOf', who(v, s.turn));
  let bar = '';
  if (S.pend) {
    const opts = legal.filter(m => m.f === S.pend.f && m.t === S.pend.t); const pos = E.posOf(s); const tp = pos.typ[S.pend.f];
    if (opts.length > 1) bar = `<div class="cbbar"><span class="small">${t('promoteTo')}</span><div class="promo">${opts.map(m => `<button data-a="promo" data-v="${m.promo}"><span class="pc ${ccls(s, v.my)}">${GLYPH[m.promo]}</span></button>`).join('')}</div><span class="grow"></span><button class="btn sm ghost" style="width:auto" data-a="pcancel">✕</button></div>`;
    else bar = `<div class="cbbar"><span class="pc ${ccls(s, v.my)}" style="font-size:28px">${GLYPH[tp]}</span><b class="grow">${E.sqName(s.kind, S.pend.f)} → ${E.sqName(s.kind, S.pend.t)}</b>
      <button class="btn sm ghost" style="width:auto" data-a="pcancel">${t('cancel')}</button><button class="btn sm primary" style="width:auto;min-width:90px" data-a="pgo">${t('move')}</button></div>`;
  }
  const confirmOn = LS.get('cb_confirm', true);
  const log = [...s.log].reverse().map(e => `<li class="small">${esc(logLine(v, e))}</li>`).join('');
  return `${head}${chips}<div class="card" style="padding:10px 12px;margin-bottom:8px"><b>${status}</b></div>
    <div class="cbwrap">${boardHtml(v, legal)}</div>${bar}
    <div class="card" style="margin-top:10px"><h3>${t('recent')}</h3>${log ? `<ul class="list">${log}</ul>` : `<p class="small muted">${t('noEvents')}</p>`}</div>
    <div class="card stack"><label class="toggle"><span>${t('confirmToggle')}</span><input type="checkbox" data-a="confirm" ${confirmOn ? 'checked' : ''}></label>
      ${v.my >= 0 && s.alive[v.my] ? `<button class="btn ghost" data-a="resign">🏳️ ${t('resign')}</button>` : ''}</div>${rulesCard()}`;
}
function viewOver(v) {
  const s = v.s; const r = s.result || { winners: [] };
  const title = r.draw ? t('drawTitle') : t('wins', r.winners.map(c => who(v, c)).join(' & '));
  const pts = resultPoints(s);
  const rows = s.seats.map((id, c) => id === '-' ? '' : `<tr><td><span class="cdot ${ccls(s, c)}"></span> ${esc(v.names[id] || id)}${r.winners.includes(c) && !r.draw ? ' 🏆' : ''}</td><td class="n"><b>${pts[id] || 0}</b></td><td class="n">${v.scores?.[id] || 0}</td></tr>`).join('');
  const log = [...s.log].reverse().map(e => `<li class="small">${esc(logLine(v, e))}</li>`).join('');
  return `<div class="card stack"><div class="win">${title}</div>${r.reason ? `<p class="center small muted">${t('reason')[r.reason] || ''}</p>` : ''}
    <table class="t"><tr><th>${t('thPlayer')}</th><th class="n">${t('thGame')}</th><th class="n">${t('thTotal')}</th></tr>${rows}</table>
    ${v.solo ? `<div class="grid2"><button class="btn primary" data-a="soloagain">${t('playAgain')}</button><button class="btn" data-a="soloquit">${t('done')}</button></div>` : (!isHost() ? `<p class="center muted">${t('waitingHost')}</p>` : '')}</div>
    <div class="cbwrap">${boardHtml(v, [])}</div>
    ${log ? `<div class="card" style="margin-top:10px"><h3>${t('recent')}</h3><ul class="list">${log}</ul></div>` : ''}
    ${!v.solo && S.meta?.group ? `<button class="btn" data-a="board">${S.showBoard ? t('hideRank') : t('seeRank')}</button>${S.showBoard ? viewRank() : ''}` : ''}`;
}
function hostBar() {
  const G = g(); const b = []; const s = curState();
  if (G.status === 'play' && s && s.phase === 'play') {
    const id = s.seats[s.turn]; const p = S.players?.[id];
    if (!isBot(id) && ((!s.clock && now() - s.turnStart > FORCE_AFTER) || (p && !online(p)))) b.push(['force', t('force')]);
    b.push(['end', t('endGame')]);
  }
  if (G.status === 'over') { b.push(['again', t('playAgain'), 'primary']); b.push(['lobby', t('toLobby')]); }
  if (!b.length) return '';
  return `<div class="hostbar"><div class="inner"><div class="tag">${t('hostCtl')}</div>${b.map(([a, l, c]) => `<button class="btn sm ${c || ''}" data-a="h" data-v="${a}">${l}</button>`).join('')}</div></div>`;
}
function updateClocks() {
  const v = S.solo || S.code ? view() : null; if (!v || !v.s.clock) return; const tn = v.solo ? Date.now() : now();
  document.querySelectorAll('[data-clock]').forEach(el => { const c = +el.dataset.clock; const ms = E.clockLeft(v.s, c, tn); el.textContent = fmtClock(ms); el.classList.toggle('low', ms < 20000); });
}

// ---------- interaksi ----------
function tapSquare(sq) {
  const v = view(); if (!v || v.s.phase !== 'play' || v.my < 0 || v.s.turn !== v.my) return;
  if (!v.solo && S.sentKey === `${g().no}-${v.s.moveNo}`) return;
  const legal = E.legalMoves(v.s, v.my); const pos = E.posOf(v.s);
  if (S.sel != null && legal.some(m => m.f === S.sel && m.t === sq)) {
    const opts = legal.filter(m => m.f === S.sel && m.t === sq);
    if (opts.length > 1 || LS.get('cb_confirm', true)) { S.pend = { f: S.sel, t: sq }; return render(); }
    return sendMove(opts[0]);
  }
  if (pos.own[sq] === v.my && legal.some(m => m.f === sq)) { S.sel = S.sel === sq ? null : sq; S.pend = null; return render(); }
  S.sel = null; S.pend = null; render();
}
async function saveSettings(patch) { const st = { ...DEFAULT_SETTINGS, ...(S.settings || {}), ...patch }; LS.set('cb_settings', st); await db.set(R('settings'), st).catch(e => toast(t('saveFail', e.code || e.message))); }
app.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; const a = el.dataset.a, v = el.dataset.v;
  switch (a) {
    case 'lang': setLang(getLang() === 'id' ? 'en' : 'id'); render(); break;
    case 'sq': tapSquare(+v); break;
    case 'pcancel': S.pend = null; S.sel = null; render(); break;
    case 'pgo': { const vw = view(); const m = E.legalMoves(vw.s, vw.my).find(x => x.f === S.pend.f && x.t === S.pend.t); if (m) sendMove(m); break; }
    case 'promo': { const vw = view(); const m = E.legalMoves(vw.s, vw.my).find(x => x.f === S.pend.f && x.t === S.pend.t && x.promo === +v); if (m) sendMove(m); break; }
    case 'confirm': LS.set('cb_confirm', el.checked); break;
    case 'resign': { if (!confirm(t('resignQ'))) return; const vw = view(); if (vw.solo) soloApply(s => E.resign(s, vw.my, Date.now())); else act({ resign: { no: g().no, t: Date.now() } }); break; }
    case 'tab': S.homeTab = S.homeTab === v ? null : v; render(); break;
    case 'gcreate': await createGroup(document.getElementById('gname').value); break;
    case 'gjoin': await joinGroup(document.getElementById('gcode').value); break;
    case 'gnone': LS.del('uc_group'); S.homeTab = null; render(); break;
    case 'create': await createRoom(document.getElementById('bandar')?.checked); break;
    case 'join': await joinRoom(document.getElementById('jc').value); break;
    case 'leave': await leaveRoom(); break;
    case 'qr': S.showQR = !S.showQR; render(); break;
    case 'board': S.showBoard = !S.showBoard; render(); break;
    case 'share': { const url = joinUrl(); try { if (navigator.share) await navigator.share({ title: t('title'), text: t('joinRoomText', S.code), url }); else { await navigator.clipboard.writeText(url); toast(t('linkCopied')); } } catch {} break; }
    case 'kick': if (confirm(t('kickQ'))) await db.remove(R(`players/${v}`)); break;
    case 'teams': await saveSettings({ teams: v === '1' }); break;
    case 'end': await saveSettings({ end: v }); break;
    case 'clock': await saveSettings({ clock: v }); break;
    case 'blevel': await saveSettings({ botLevel: v }); break;
    case 'bots': { const st = { ...DEFAULT_SETTINGS, ...(S.settings || {}) }; const nh = humanList().length; await saveSettings({ bots: Math.max(0, Math.min(3, 4 - nh, (st.bots || 0) + +v)) }); break; }
    case 'start': await startGame(true); break;
    case 'h': await hostAction(v); break;
    case 'takeover': await takeOver(); break;
    case 'sbots': S.soloCfg.bots = Math.max(1, Math.min(3, S.soloCfg.bots + +v)); if (S.soloCfg.bots !== 3) S.soloCfg.teams = false; render(); break;
    case 'steams': S.soloCfg.teams = v === '1'; render(); break;
    case 'send': S.soloCfg.end = v; render(); break;
    case 'slevel': S.soloCfg.level = v; render(); break;
    case 'solo': case 'soloagain': soloStart(); break;
    case 'soloresume': { const sv = LS.get('cb_solo'); if (sv?.state) { S.solo = { ...sv, state: E.normalizeState(sv.state), lastMoveAt: Date.now() }; S.sel = null; S.pend = null; render(); } break; }
    case 'soloquit': if (S.solo && S.solo.state.phase === 'play' && !confirm(t('quitSoloQ'))) return; if (S.solo && S.solo.state.phase !== 'play') LS.del('cb_solo'); S.solo = null; S.sel = null; S.pend = null; render(); break;
  }
});
app.addEventListener('change', (ev) => { const el = ev.target; if (el.id === 'nm') LS.set('name', el.value.trim().slice(0, 20)); });
app.addEventListener('input', (ev) => { if (ev.target.id === 'nm') LS.set('name', ev.target.value.trim().slice(0, 20)); });

boot();
