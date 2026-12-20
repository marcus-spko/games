// Benteng Samurai PvP 1 lawan 1 online (v0.3, 20 Des 2026) — room, lobby, dan sambungan Firebase.
// Sinkronisasi ada di sync.js. Di database (aturan keamanan yang sudah ada, tanpa perubahan):
//   rooms/{kode}/game/info   {no, status: lobby|play|over, seed, sides: [uid0, uid1], names, result}  (ditulis host)
//   rooms/{kode}/game/sync   garis depan {n, seq, cmds, h} (host, ±10×/detik)
//   rooms/{kode}/game/log/{s}  log perintah lengkap (host; untuk memulihkan host yang memuat ulang)
//   rooms/{kode}/game/save   simpanan keadaan tiap 10 detik (host) · game/snap  salinan keadaan untuk tamu yang meminta
//   rooms/{kode}/acts/{uid}  cmd/{k}, ack, need, surrender (ditulis tamu, dibaca host)
// Putus sambungan > 60 detik → yang tersambung menang (keputusan dr. Marcus). Tamu mengambil alih peran host untuk mencatat hasil.
import { connect, TS, MOCK } from '../js/db.js';
import { roomCode, nameKey } from '../undercover/engine.js';
import qrcode from '../js/qrcode.mjs';
import { L } from '../js/i18n.js';
import * as E from './engine.js';
import * as Sy from './sync.js';

const GAME = 'bs';
const QS = new URLSearchParams(location.search);
const DISCONNECT_MS = (MOCK && +QS.get('dc')) || 60000; // ?dc= hanya untuk uji dengan database tiruan
const STALL_MS = 2500; const PUB_MS = 100, ACK_MS = 250, RETRY_MS = 1500;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch { /* abaikan */ } },
  del(k) { try { localStorage.removeItem('mwg_' + k); } catch { /* abaikan */ } },
};

export function initPvp(ui) {
  const $ = (id) => document.getElementById(id);
  const body = $('pvpBody');
  let db = null, me = null, unsubs = [], hostUnsubs = [], groupUnsub = null;
  const S = { code: null, meta: null, info: null, players: null, acts: null, front: null, snap: null, group: null, joinCode: '', err: null, showQR: false, showBoard: false };
  // keadaan laga
  let M = null; // { no, side, names, host: Sy.Host | null, guest: Sy.Guest | null, ... }
  const R = (p = '') => `rooms/${S.code}${p ? '/' + p : ''}`;
  const isHost = () => !!(S.meta && S.meta.host === me);
  const now = () => performance.now();
  const players = () => Object.entries(S.players || {}).map(([uid, p]) => ({ uid, ...p })).sort((a, b) => (a.joined || 0) - (b.joined || 0));
  const online = (p) => p && p.seen && db.now() - p.seen < 40000;

  // ---------------- tampilan lobby ----------------
  function render() {
    if (!body) return;
    let h;
    if (S.err) h = `<div class="card small" style="border-color:#ff5a4f">${esc(S.err)}</div><button class="btn" data-p="back">${L('Kembali', 'Back')}</button>`;
    else if (!db) h = `<p class="muted center" style="margin-top:30vh">${L('Menyambung ke server…', 'Connecting to the server…')}</p>`;
    else if (!S.code) h = homeHtml();
    else if (!S.meta || !S.info) h = `<p class="muted center" style="margin-top:30vh">${L('Memuat room…', 'Loading room…')}</p>`;
    else h = lobbyHtml();
    body.innerHTML = h;
  }
  function homeHtml() {
    const grp = LS.get('uc_group');
    return `<p class="small"><a href="#" data-p="back">← ${L('Menu', 'Menu')}</a></p><h1>⚔️ ${L('Lawan teman', 'Play a friend')}</h1>
      <p class="muted small">${L('1 lawan 1 online, dua HP. Setiap aksi berlaku ±0,5 detik setelah diketuk di kedua HP.', 'One-on-one online, two phones. Every action takes effect about 0.5 s after the tap on both phones.')}</p>
      ${MOCK ? `<div class="card small">${L('Mode uji: database tiruan.', 'Test mode: mock database.')}</div>` : ''}
      <div class="card"><label for="pvpName">${L('Namamu', 'Your name')}</label><input id="pvpName" maxlength="20" value="${esc(LS.get('name') || '')}" placeholder="${L('contoh: Marcus', 'e.g. Marcus')}" autocomplete="nickname"></div>
      <div class="card small">${L('Grup peringkat', 'Ranking group')}: <b>${grp ? esc(grp.name) + ' (' + esc(grp.id) + ')' : L('tanpa grup', 'none')}</b><br><span class="muted">${L('Grup diatur dari game lain (mis. The Undercover Samurai) dan dipakai bersama.', 'Groups are set from another game (e.g. The Undercover Samurai) and shared.')}</span></div>
      <div class="modes"><button class="btn gold" data-p="create">${L('Buat room', 'Create room')}</button></div>
      <div class="card"><label for="pvpCode">${L('Gabung room', 'Join a room')}</label><div class="row"><input id="pvpCode" class="grow" maxlength="4" style="font-size:22px;letter-spacing:6px;text-transform:uppercase" placeholder="${L('KODE', 'CODE')}" value="${esc(S.joinCode)}"><button class="btn primary sm" data-p="join">${L('Gabung', 'Join')}</button></div></div>`;
  }
  function qrSvg(t) { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  const joinUrl = () => `${location.origin}${location.pathname}?room=${S.code}${MOCK ? '&mock=1' : ''}`;
  function lobbyHtml() {
    const ps = players(); const host = isHost(); const two = ps.length >= 2; const inf = S.info;
    const st = inf.status === 'play' ? L('Laga sedang berjalan', 'A match is in progress') : '';
    return `<p class="small"><a href="#" data-p="leave">← ${L('Keluar room', 'Leave room')}</a></p><h1>⚔️ ${L('Room', 'Room')} <span style="letter-spacing:4px">${esc(S.code)}</span></h1>
      ${S.meta.groupName ? `<p class="muted small">${L('Grup', 'Group')}: <b>${esc(S.meta.groupName)}</b></p>` : ''}
      <div class="row"><button class="btn sm grow" data-p="qr">${S.showQR ? L('Tutup QR', 'Hide QR') : L('Tampilkan QR', 'Show QR')}</button><button class="btn sm grow" data-p="share">${L('Bagikan link', 'Share link')}</button></div>
      ${S.showQR ? `<div class="card center" style="background:#fff;padding:12px;margin-top:8px"><div style="width:180px;margin:auto">${qrSvg(joinUrl())}</div></div>` : ''}
      <div class="card"><b>${L('Pemain', 'Players')} (${Math.min(2, ps.length)}/2)</b>
        ${ps.slice(0, 2).map((p, i) => `<div class="row small" style="margin-top:6px"><span>${online(p) ? '🟢' : '⚪'}</span><span class="grow">${esc(p.name)}${p.uid === me ? ` <span class="muted">(${L('kamu', 'you')})</span>` : ''}${p.uid === S.meta.host ? ' · host' : ''}</span></div>`).join('')}
        ${ps.length < 2 ? `<p class="muted small" style="margin-top:8px">${L('Menunggu satu pemain lagi… Bagikan kode atau QR.', 'Waiting for one more player… Share the code or QR.')}</p>` : ''}
        ${ps.length > 2 ? `<p class="muted small">${L('Room hanya untuk 2 pemain; pemain berikutnya menunggu.', 'The room is for 2 players; others wait.')}</p>` : ''}</div>
      ${st ? `<p class="center">${st}</p>` : host ? `<div class="modes"><button class="btn gold" data-p="start" ${two ? '' : 'disabled'}>${L('Mulai laga', 'Start match')}</button></div>` : `<p class="muted center">${L('Menunggu host memulai…', 'Waiting for the host to start…')}</p>`}
      ${S.meta.group ? `<button class="btn sm" data-p="board">${S.showBoard ? L('Tutup peringkat', 'Hide rankings') : L('Peringkat grup', 'Group rankings')}</button>${S.showBoard ? boardHtml() : ''}` : ''}`;
  }
  function boardHtml() {
    const ps = Object.values(S.group?.bs?.players || {}).sort((a, b) => (b.pts || 0) - (a.pts || 0) || (b.wins || 0) - (a.wins || 0));
    if (!ps.length) return `<div class="card small muted">${L('Belum ada laga tercatat.', 'No matches recorded yet.')}</div>`;
    return `<div class="card small"><b>${L('Peringkat Benteng Samurai', 'Samurai Fortress rankings')}</b>${ps.map((p, i) => `<div class="row" style="margin-top:4px"><span>${i + 1}.</span><span class="grow">${esc(p.name)}</span><span class="muted">${p.wins || 0}/${p.games || 0}</span><b style="margin-left:8px">${p.pts || 0}</b></div>`).join('')}<p class="muted" style="margin-top:6px">${L('Menang +3, seri +1.', 'Win +3, draw +1.')}</p></div>`;
  }
  body?.addEventListener('click', async (ev) => {
    const el = ev.target.closest('[data-p]'); if (!el) return; ev.preventDefault(); const a = el.dataset.p;
    if (a === 'back') { ui.showMenu(); return; }
    if (a === 'create') await createRoom();
    if (a === 'join') await joinRoom($('pvpCode').value);
    if (a === 'leave') await leaveRoom();
    if (a === 'qr') { S.showQR = !S.showQR; render(); }
    if (a === 'board') { S.showBoard = !S.showBoard; render(); }
    if (a === 'share') { const url = joinUrl(); try { if (navigator.share) await navigator.share({ title: 'Benteng Samurai', text: L(`Lawan aku di Benteng Samurai! Room ${S.code}`, `Fight me in Samurai Fortress! Room ${S.code}`), url }); else { await navigator.clipboard.writeText(url); ui.toast(L('Link disalin.', 'Link copied.')); } } catch { /* abaikan */ } }
    if (a === 'start') await startMatch();
  });
  body?.addEventListener('input', (ev) => { if (ev.target.id === 'pvpName') LS.set('name', ev.target.value.trim().slice(0, 20)); if (ev.target.id === 'pvpCode') S.joinCode = ev.target.value.toUpperCase(); });

  // ---------------- room ----------------
  async function open(code) {
    if (code) S.joinCode = code;
    ui.showOverlay('pvp', true); render();
    if (!db) {
      try { db = await connect(); me = db.uid; }
      catch (e) { S.err = L('Gagal tersambung ke server permainan. Mode lawan teman butuh internet. ', 'Could not reach the game server. Playing a friend needs internet. ') + '(' + (e.code || e.message) + ')'; render(); return; }
      setInterval(heartbeat, 10000);
      const saved = LS.get('bs_room');
      if (saved && !code) await enterRoom(saved, true);
    }
    render();
  }
  async function createRoom() {
    const name = (LS.get('name') || '').trim(); if (!name) return ui.toast(L('Isi namamu dulu.', 'Enter your name first.'));
    const grp = LS.get('uc_group'); let code = null;
    for (let i = 0; i < 8; i++) { const c = roomCode(); const meta = await db.get(`rooms/${c}/meta`).catch(() => ({ createdAt: Date.now() })); if (!meta || (meta.createdAt && db.now() - meta.createdAt > 86400000)) { code = c; break; } }
    if (!code) return ui.toast(L('Gagal membuat room, coba lagi.', 'Could not create a room, try again.'));
    try {
      await db.set(`rooms/${code}`, { meta: { host: me, hostSeen: TS, createdAt: TS, group: grp?.id || null, groupName: grp?.name || null, game: GAME, v: E.VERSION },
        game: { info: { status: 'lobby', no: 0 } }, players: { [me]: { name, joined: TS, seen: TS } } });
    } catch (e) { return ui.toast(L('Gagal membuat room: ', 'Could not create the room: ') + (e.code || e.message)); }
    await enterRoom(code);
  }
  async function joinRoom(code) {
    code = (code || '').trim().toUpperCase(); const name = (LS.get('name') || '').trim();
    if (!name) return ui.toast(L('Isi namamu dulu.', 'Enter your name first.'));
    if (!/^[A-Z]{4}$/.test(code)) return ui.toast(L('Kode room terdiri dari 4 huruf.', 'A room code has 4 letters.'));
    const meta = await db.get(`rooms/${code}/meta`).catch(() => null);
    if (!meta || db.now() - (meta.createdAt || 0) > 86400000) return ui.toast(L('Room tidak ditemukan atau sudah kedaluwarsa.', 'Room not found or expired.'));
    if (meta.game !== GAME) return ui.toast(L('Kode ini untuk game lain. Buka game itu dari beranda.', 'This code belongs to another game. Open that game from the home page.'));
    const ps = (await db.get(`rooms/${code}/players`)) || {};
    if (ps[me]) await db.update(`rooms/${code}/players/${me}`, { name, seen: TS });
    else { if (Object.keys(ps).length >= 2) return ui.toast(L('Room sudah penuh (2 pemain).', 'The room is full (2 players).')); await db.set(`rooms/${code}/players/${me}`, { name, joined: TS, seen: TS }); }
    await enterRoom(code);
  }
  async function enterRoom(code, resuming = false) {
    stopListen();
    const meta = await db.get(`rooms/${code}/meta`).catch(() => null);
    if (!meta || db.now() - (meta.createdAt || 0) > 86400000 || meta.game !== GAME) { LS.del('bs_room'); if (!resuming) ui.toast(L('Room tidak ditemukan.', 'Room not found.')); return; }
    const mine = await db.get(`rooms/${code}/players/${me}`).catch(() => null); if (!mine) { LS.del('bs_room'); return; }
    S.code = code; LS.set('bs_room', code);
    { const q = new URLSearchParams(location.search); q.delete('room'); const qs = q.toString(); history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '')); } // kode room dihapus dari alamat; parameter lain tetap
    const sub = (p, fn) => unsubs.push(db.listen(R(p), fn, (e) => console.warn(p, e)));
    sub('meta', (v) => { S.meta = v; onState(); });
    sub('players', (v) => { S.players = v; render(); });
    sub('game/info', (v) => { S.info = v; onState(); });
    sub('game/sync', (v) => { S.front = v; if (M && M.guest && v && v.no === M.no) { M.guest.onFront(v); M.lastFrontAt = now(); } });
    sub('game/snap', (v) => { S.snap = v; onSnap(); });
    heartbeat(); render();
  }
  function stopListen() { unsubs.forEach((u) => u()); unsubs = []; hostUnsubs.forEach((u) => u()); hostUnsubs = []; if (groupUnsub) { groupUnsub(); groupUnsub = null; } Object.assign(S, { code: null, meta: null, info: null, players: null, acts: null, front: null, snap: null, group: null, _host: false, _gid: undefined }); }
  async function leaveRoom() {
    if (M && !M.over && !confirm(L('Keluar room di tengah laga? Lawanmu akan menang setelah 60 detik.', 'Leave the room mid-match? Your opponent wins after 60 seconds.'))) return;
    try { if (S.info?.status !== 'play') await db.remove(R(`players/${me}`)); } catch { /* abaikan */ }
    endLocal(); LS.del('bs_room'); stopListen(); render();
  }
  function heartbeat() {
    if (!db || !S.code) return;
    if (isHost()) db.update(R('meta'), { hostSeen: TS }).catch(() => {});
    if (S.players?.[me]) db.update(R(`players/${me}`), { seen: TS }).catch(() => {});
  }
  function onState() {
    if (isHost() && !S._host) { S._host = true; hostUnsubs.push(db.listen(R('acts'), (v) => { S.acts = v; onActs(); })); }
    else if (!isHost() && S._host) { S._host = false; hostUnsubs.forEach((u) => u()); hostUnsubs = []; S.acts = null; }
    const gid = S.meta?.group || null;
    if (gid !== S._gid) { if (groupUnsub) groupUnsub(); S._gid = gid; S.group = null; groupUnsub = gid ? db.listen(`groups/${gid}`, (v) => { S.group = v; render(); }) : null; }
    syncMatch(); render();
  }

  // ---------------- laga ----------------
  async function startMatch() {
    const ps = players().slice(0, 2); if (ps.length < 2) return;
    const no = (S.info?.no || 0) + 1; const seed = (Math.floor(Math.random() * 1e9)) | 0;
    const names = {}; ps.forEach((p) => { names[p.uid] = p.name; });
    await db.update(R(), { 'game/info': { no, status: 'play', seed, sides: ps.map((p) => p.uid), names, result: null }, 'game/sync': null, 'game/log': null, 'game/save': null, 'game/snap': null, acts: null });
  }
  // menyesuaikan keadaan lokal dengan info laga di database
  async function syncMatch() {
    const inf = S.info; if (!inf) return;
    if (inf.status === 'lobby') { if (M) endLocal(); ui.showOverlay('pvp', true); return; }
    const side = (inf.sides || []).indexOf(me);
    if (inf.status === 'over') { if (M && M.no === inf.no && !M.over) finish(inf.result); return; }
    if (inf.status !== 'play' || side < 0) return;
    if (M && M.no === inf.no) { M.side = side; return; }
    if (M) endLocal();
    const names = inf.sides.map((u) => inf.names?.[u] || '?');
    M = { no: inf.no, side, names, starting: inf.no, pending: [], kk: 0, lastAckAt: now(), lastFrontAt: now(), lastPub: -1e9, lastAck: -1e9, acc: 0, over: false, needK: null, seenSave: 0 };
    const onExec = (c, r) => onExecCmd(c, r);
    if (isHost()) {
      // laga baru, atau host memuat ulang halaman di tengah laga
      const [save, log, front] = await Promise.all([db.get(R('game/save')), db.get(R('game/log')), db.get(R('game/sync'))]);
      const base = save ? E.restore(save.s) : E.newGame({ seed: inf.seed, bots: [null, null] });
      M.host = Sy.Host.resume(base, Object.values(log || {}), front?.n || 0, onExec);
      M.started = !!front; M.anchor = { t: now(), n: M.host.G.n }; M.ack = { n: front?.n || 0, seq: 0 };
      ui.begin(M.host.G, side, names);
    } else {
      M.guest = new Sy.Guest(null, onExec); M.ack0 = false;
      const f0 = await db.get(R('game/sync')).catch(() => null); // ambil langsung: laga baru, atau bergabung ulang di tengah laga?
      const fr = f0?.no === inf.no ? f0 : (S.front?.no === inf.no ? S.front : null); if (fr) M.guest.onFront(fr);
      if (!fr || (fr.n || 0) <= Sy.DELAY_G) { M.guest.reset(E.newGame({ seed: inf.seed, bots: [null, null] })); ui.begin(M.guest.G, side, names); }
      else requestSync(); // bergabung ulang di tengah laga: minta salinan keadaan host
    }
    ui.showOverlay('pvp', false); M.starting = null;
  }
  function requestSync() { if (!M || !M.guest || M.needK) return; M.needK = 'n' + Math.random().toString(36).slice(2, 8); M.needAt = now(); db.update(R(`acts/${me}`), { need: { k: M.needK, no: M.no } }).catch(() => {}); }
  function onSnap() {
    const sn = S.snap; if (!M || !M.guest || !sn || sn.k !== M.needK || sn.no !== M.no) return;
    const G = E.restore(sn.s); M.guest.reset(G, sn.seq || 0, Object.values(sn.cmds || {})); M.needK = null; ui.begin(G, M.side, M.names, true); M.acc = 0;
  }
  // host: membaca kiriman tamu (perintah, tanda terima, permintaan salinan, menyerah)
  function onActs() {
    if (!M || !M.host || !S.info) return; const guestUid = S.info.sides?.[1 - M.side]; const a = S.acts?.[guestUid]; if (!a) return;
    const gSide = 1 - M.side;
    if (a.ack && a.ack.no === M.no) {
      if (!M.started) { M.started = true; M.anchor = { t: now(), n: M.host.G.n }; }
      if (a.ack.beat !== M.ackBeat) { M.ackBeat = a.ack.beat; M.lastAckAt = now(); } M.ack = { n: a.ack.n, seq: a.ack.seq };
    }
    let fresh = false;
    for (const k of Object.keys(a.cmd || {}).sort()) { const c = a.cmd[k]; if (!c || c.no !== M.no) continue; if (M.host.remote(gSide, k, cleanCmd(c.c))) fresh = true; }
    if (fresh) { M.lastPub = -1e9; }
    if (a.need && a.need.no === M.no && a.need.k !== M.sentSnapK) { M.sentSnapK = a.need.k; db.set(R('game/snap'), { k: a.need.k, no: M.no, ...M.host.snap() }).catch(() => {}); M.lastPub = -1e9; }
    if (a.surrender === M.no && !M.over) writeResult({ winner: M.side, reason: 'menyerah' });
  }
  // perintah dari HP lain dibersihkan dulu (hanya kolom yang dikenal; database menolak nilai kosong)
  const cleanCmd = (c) => { const o = { t: String(c?.t || ''), lane: Number(c?.lane) }; if (c?.card != null) o.card = String(c.card); if (c?.row != null) o.row = Number(c.row); return o; };
  // perintah sendiri: dikirim, belum berlaku (beras & kartu dicadangkan di layar supaya tidak terpakai dua kali)
  function send(cmd) {
    if (!M || M.over) return { ok: false, err: 'Permainan sudah selesai' };
    const G = activeG(); if (!G) return { ok: false, err: L('Menunggu sambungan…', 'Waiting for the connection…') };
    const err = precheck(G, cmd); if (err) return { ok: false, err };
    const item = { c: cmd, at: now() };
    if (M.host) { const c = M.host.local(M.side, cmd); item.s = c.s; M.lastPub = -1e9; }
    else { item.k = `${String(Date.now()).padStart(14, '0')}-${me.slice(0, 4)}-${++M.kk}`; db.update(R(`acts/${me}/cmd`), { [item.k]: { c: cmd, no: M.no, at: TS } }).catch(() => {}); }
    M.pending.push(item); return { ok: true, pending: true };
  }
  function reserved() {
    const r = { rice: 0, cards: new Set(), cells: new Set(), rain: false };
    for (const p of M?.pending || []) { const c = p.c; if (c.t === 'rain') r.rain = true; else { r.rice += E.UNITS[c.card]?.cost || 0; r.cards.add(c.card); if (c.t === 'place') r.cells.add(c.lane + ':' + c.row); } }
    return r;
  }
  function precheck(G, cmd) {
    const r = reserved(); const me2 = G.P[M.side];
    if (cmd.t === 'rain') { if (r.rain) return 'Hujan Panah sudah dipakai'; return E.canAct(G, M.side, cmd); }
    if (r.cards.has(cmd.card)) return 'Kartu belum siap';
    if (me2.rice - r.rice < (E.UNITS[cmd.card]?.cost || 0)) return 'Beras kurang';
    if (cmd.t === 'place' && r.cells.has(cmd.lane + ':' + cmd.row)) return 'Petak sudah terisi';
    return E.canAct(G, M.side, cmd);
  }
  function onExecCmd(c, r) {
    if (!M || c.p !== M.side) return;
    const i = M.pending.findIndex((p) => (c.k ? p.k === c.k : p.s === c.s)); if (i >= 0) M.pending.splice(i, 1);
    ui.executed(c.c, r);
  }
  const activeG = () => (M ? (M.host ? M.host.G : M.guest?.G) : null);

  // dipanggil tiap bingkai oleh app.js: menjalankan langkah sesuai peran
  function frame(dt) {
    if (!M || M.over) return;
    const t = now();
    if (M.host) {
      const H = M.host;
      if (M.started && H.G.phase !== 'end') {
        if (t - (M.lastFrame || t) > 250) M.anchor = { t, n: H.G.n }; // layar sempat mati/tersendat: waktu permainan ikut berhenti
        const target = M.anchor.n + Math.floor((t - M.anchor.t) / (1000 * E.DT)); let k = 0;
        while (H.G.n < target && H.G.n - M.ack.n <= Sy.MAXLAG && k++ < 8) { H.step(); if (H.G.n % Sy.SAVE_EVERY === 0) db.set(R('game/save'), { n: H.G.n, seq: H.seq, s: E.snapshot(H.G) }).catch(() => {}); }
        M.waiting = H.G.n - M.ack.n > Sy.MAXLAG;
        if (M.waiting || k >= 8) M.anchor = { t, n: H.G.n };
      }
      M.lastFrame = t;
      if (t - M.lastPub >= PUB_MS) {
        M.lastPub = t; const f = H.front(M.ack.seq); const upd = { 'game/sync': { ...f, no: M.no, beat: (M.beat = (M.beat || 0) + 1) } }; // beat: tanda hidup, supaya tamu tahu host masih ada walau sedang menunggu
        for (const c of Object.values(f.cmds)) if (!M.logged || c.s > M.logged) upd[`game/log/${c.s}`] = c;
        M.logged = H.seq; db.update(R(), upd).catch(() => {});
      }
      if (H.G.phase === 'end' && !M.resultSent) writeResult({ winner: H.G.winner, reason: H.G.reason });
      if (M.started && t - M.lastAckAt > DISCONNECT_MS && !M.over) writeResult({ winner: M.side, reason: 'putus' });
      M.stalled = !M.started ? 'wait' : (t - M.lastAckAt > STALL_MS && M.waiting) ? 'foe' : null;
    } else if (M.guest) {
      const Gs = M.guest;
      if (Gs.bad) requestSync();
      if (M.needK && t - M.needAt > 4000) { M.needK = null; requestSync(); } // salinan belum datang: minta lagi
      if (M.surrendering && !M.over && t - M.surAt > 2000) { M.surAt = t; db.update(R(`acts/${me}`), { surrender: M.no }).catch(() => {}); }
      if (Gs.G && Gs.contig < Gs.L) { M.gapSince = M.gapSince || t; if (t - M.gapSince > 3000) { M.gapSince = 0; requestSync(); } } else M.gapSince = 0; // perintah lama tidak pernah sampai
      if (Gs.G) {
        // irama tamu mengikuti jam nyata (bukan dt yang dibatasi), dan mengejar bila tertinggal dari garis depan host
        const real = Math.min(0.25, (t - (M.lastFrame || t)) / 1000); M.acc += real;
        let due = Math.floor(M.acc / E.DT); const behind = Gs.horizon() - Gs.G.n; if (behind > 6) due += Math.ceil((behind - 6) / 4); due = Math.min(due, 12);
        let k = 0; while (k < due && Gs.canStep()) { Gs.step(); k++; }
        M.acc -= k * E.DT; if (k < due) M.acc = Math.min(M.acc, E.DT * 2);
      }
      M.lastFrame = t;
      if (t - M.lastAck >= ACK_MS) { M.lastAck = t; db.update(R(`acts/${me}`), { ack: { ...Gs.ack(), no: M.no, beat: (M.beat = (M.beat || 0) + 1) } }).catch(() => {}); }
      for (const p of M.pending) {
        if (p.k && [...Gs.cmds.values()].some((x) => x.k === p.k)) continue;
        if (t - p.at > RETRY_MS * 4) { p.dead = true; continue; }
        if (t - (p.retry || p.at) > RETRY_MS) { p.retry = t; db.update(R(`acts/${me}/cmd`), { [p.k]: { c: p.c, no: M.no, at: TS } }).catch(() => {}); }
      }
      if (M.pending.some((p) => p.dead)) { M.pending = M.pending.filter((p) => !p.dead); ui.toast(L('Perintah gagal terkirim (sinyal). Coba lagi.', 'An action failed to send (signal). Try again.')); }
      if (Gs.G?.phase === 'end' && !M.over && !M.endShown) { M.endShown = true; setTimeout(() => { if (M && !M.over) finish({ winner: Gs.G.winner, reason: Gs.G.reason }); }, 2500); }
      if (t - M.lastFrontAt > DISCONNECT_MS && db.now() - (S.meta?.hostSeen || 0) > Math.min(30000, DISCONNECT_MS / 2) && !M.over) takeOverWin();
      M.stalled = M.needK ? 'sync' : (t - M.lastFrontAt > STALL_MS && !(Gs.G && Gs.canStep())) ? 'host' : null;
    }
  }
  async function writeResult(res) {
    if (!M || M.resultSent) return; M.resultSent = true;
    const inf = S.info; const G = activeG(); const sides = inf.sides;
    const stats = G ? G.P.map((b) => ({ towers: E.towers(b), hp: Math.ceil(E.hpSum(b)) })) : null;
    try {
      await db.update(R('game/info'), { status: 'over', result: { ...res, stats, at: TS } });
      if (S.meta?.group) await db.transaction(`groups/${S.meta.group}/bs/players`, (cur) => {
        cur = cur || {};
        sides.forEach((u, side) => {
          const name = inf.names?.[u] || '?'; const key = nameKey(name); const p = cur[key] || { name, games: 0, wins: 0, draws: 0, pts: 0 };
          p.name = name; p.games++; if (res.winner === side) { p.wins++; p.pts += 3; } else if (res.winner === -1) { p.draws = (p.draws || 0) + 1; p.pts += 1; } cur[key] = p;
        });
        return cur;
      });
    } catch (e) { M.resultSent = false; console.warn('hasil', e); }
  }
  async function takeOverWin() {
    if (M.takingOver) return; M.takingOver = true;
    try { await db.update(R('meta'), { host: me, hostSeen: TS }); await writeResult({ winner: M.side, reason: 'putus' }); }
    catch (e) { M.takingOver = false; } // aturan database menolak (host ternyata masih aktif): tunggu lagi
  }
  function finish(res) {
    if (!M || M.over) return; M.over = true; M.pending = [];
    ui.finish(res || { winner: activeG()?.winner ?? -1, reason: '' }, isHost());
  }
  function endLocal() { M = null; ui.leaveMatch(); }
  async function surrender() {
    if (!M || M.over) return;
    if (M.host) await writeResult({ winner: 1 - M.side, reason: 'menyerah' });
    else { M.surrendering = true; M.surAt = now(); await db.update(R(`acts/${me}`), { surrender: M.no }).catch(() => {}); }
  }
  async function rematch() { if (isHost()) await startMatch(); }
  async function toLobby() { if (isHost()) await db.update(R('game/info'), { status: 'lobby' }); ui.showOverlay('pvp', true); }

  return {
    open, frame, send, surrender, rematch, toLobby, leave: leaveRoom,
    active: () => !!M, isHost, reserved: () => (M ? reserved() : null), status: () => (M ? M.stalled : null),
    lagInfo: () => (M?.guest?.G ? M.guest.horizon() - M.guest.G.n : M?.host ? M.host.G.n - M.ack.n : 0),
    debug: () => ({ M, S }),
  };
}
