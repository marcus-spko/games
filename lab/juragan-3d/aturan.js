// Juragan Klinik 3D — mesin aturan murni (tanpa tampilan). Turunan juragan-klinik/engine.js untuk papan 10×6, 2–4 pemain,
// ditambah tiga pembeda: pasien darurat (ambulans), musim penyakit, dan keahlian acak. s.ev = daftar kejadian satu aksi, untuk ditampilkan.
// Perbaikan atas monopoli asli: batas putaran, tidak ada yang tersingkir (kekurangan kas → utang bank),
// pilih 1 atau 2 dadu, kartu berpilihan, jual-beli lahan sederhana. Pemenang: nilai usaha tertinggi.

export const START_CASH = 1500, PASS_START = 200, JAIL_FEE = 50, TAX = 100, SEMINAR_FEE = 50, SEMINAR_BONUS = 0.25, DEBT_INTEREST = 0.10;
export const JAIL = 9, GO_JAIL = 23;
export let SEAT_BONUS = 110; // kompensasi giliran belakangan (hasil simulasi: pemain pertama diuntungkan)
export function setSeatBonus(v) { SEAT_BONUS = v; }
const G = (k) => k; // penanda kawasan
// t: start | lot | card | util | jail | free | gojail | tax | seminar
// lot: g kawasan, p harga, r [dasar, 1 Poli, 2 Poli, 3 Poli, RS], b biaya bangun
export const BOARD = [
  { t: 'start' },
  { t: 'lot', g: 'A', p: 60, r: [4, 20, 60, 180, 320], b: 50 },
  { t: 'card', d: 'pasien' },
  { t: 'lot', g: 'A', p: 60, r: [4, 20, 60, 180, 320], b: 50 },
  { t: 'util', p: 150 },
  { t: 'lot', g: 'B', p: 100, r: [6, 30, 90, 270, 450], b: 50 },
  { t: 'lot', g: 'B', p: 100, r: [6, 30, 90, 270, 450], b: 50 },
  { t: 'card', d: 'rujukan' },
  { t: 'lot', g: 'B', p: 120, r: [8, 40, 100, 300, 500], b: 50 },
  { t: 'jail' },
  { t: 'lot', g: 'C', p: 140, r: [10, 50, 150, 450, 625], b: 100 },
  { t: 'lot', g: 'C', p: 140, r: [10, 50, 150, 450, 625], b: 100 },
  { t: 'lot', g: 'C', p: 160, r: [12, 60, 180, 500, 700], b: 100 },
  { t: 'tax' },
  { t: 'free' },
  { t: 'lot', g: 'D', p: 180, r: [14, 70, 200, 550, 750], b: 100 },
  { t: 'lot', g: 'D', p: 180, r: [14, 70, 200, 550, 750], b: 100 },
  { t: 'card', d: 'pasien' },
  { t: 'lot', g: 'D', p: 200, r: [16, 80, 220, 600, 800], b: 100 },
  { t: 'util', p: 150 },
  { t: 'lot', g: 'E', p: 220, r: [18, 90, 250, 700, 875], b: 150 },
  { t: 'lot', g: 'E', p: 220, r: [18, 90, 250, 700, 875], b: 150 },
  { t: 'lot', g: 'E', p: 240, r: [20, 100, 300, 750, 925], b: 150 },
  { t: 'gojail' },
  { t: 'card', d: 'rujukan' },
  { t: 'seminar' },
  { t: 'lot', g: 'F', p: 300, r: [26, 130, 390, 900, 1100], b: 150 },
  { t: 'lot', g: 'F', p: 350, r: [35, 175, 500, 1100, 1500], b: 150 },
];
export const N_SQ = BOARD.length;
export const GROUPS = {}; BOARD.forEach((s, i) => { if (s.t === 'lot') (GROUPS[s.g] = GROUPS[s.g] || []).push(i); });
export const UTILS = BOARD.map((s, i) => (s.t === 'util' ? i : -1)).filter(i => i >= 0);
// ---------- pembeda ----------
export const AHLI = { lari: { jeda: 4 }, permen: { jeda: 4 }, kuliah: { jeda: 4 }, operasi: { jeda: 4 }, grosir: { jeda: 3 }, viral: { jeda: 3 } }; // dibagi acak di awal; jeda = putaran sampai bisa dipakai lagi
export function bagiAhli(n, rng = Math.random) { return shuffle(Object.keys(AHLI), rng).slice(0, n); }
export const kuliah = (s) => 5 + 5 * Math.floor(s.round / 3), MUSIM_KALI = 1.5, GROSIR = 0.6, VIRAL = 2, nilaiAmbulans = (r) => 80 + 10 * r;
export const musimAktif = (s) => s.musim && s.round >= s.musim.dari && s.round <= s.musim.sampai ? s.musim.g : null;
export const hargaBeli = (s, p, i) => s.diskon[p] ? Math.round(BOARD[i].p * GROSIR / 10) * 10 : BOARD[i].p;
export const hargaBangun = (s, p, i) => s.diskon[p] ? Math.round(BOARD[i].b * GROSIR / 10) * 10 : BOARD[i].b; // Harga Grosir: berlaku untuk satu pembelian lahan atau satu pembangunan berikutnya
export const ahliSiap = (s, p) => !!s.ahli[p] && s.round >= s.siap[p];
export const buyable = (i) => BOARD[i].t === 'lot' || BOARD[i].t === 'util';

// Kartu. Rujukan: langsung terjadi. Pasien: sebagian berisi 2 pilihan.
export const RUJUKAN = ['viral', 'repair', 'stadium', 'start', 'sidak', 'back3', 'nearUtil', 'accredit'];
export const PASIEN = ['vip', 'baksos', 'insurance', 'trial', 'complaint', 'guest', 'harvest', 'hkn'];
export const CHOICE_CARDS = { vip: 2, baksos: 2, insurance: 2, trial: 2, complaint: 2, guest: 2 };

const clone = (o) => JSON.parse(JSON.stringify(o));
const shuffle = (a, rng) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const die = (rng) => 1 + Math.floor(rng() * 6);
const arr = (x, n, d) => Array.from({ length: n }, (_, i) => { const v = Array.isArray(x) ? x[i] : x && typeof x === 'object' ? x[i] : undefined; return v === undefined || v === null ? d : v; });

export function newGame(n, opts = {}, rng = Math.random, now = 0) {
  if (n < 2 || n > 4) throw new Error('Butuh 2–4 pemain');
  const kw = Object.keys(GROUPS), g0 = kw[Math.floor(rng() * kw.length)];
  return {
    n, round: 1, maxRounds: opts.rounds || 15, turnSec: opts.turnSec || 60, turn: 0, phase: 'roll', seq: 0, turnStart: now,
    pos: Array(n).fill(0), cash: Array.from({ length: n }, (_, p) => START_CASH + SEAT_BONUS * p), debt: Array(n).fill(0), jail: Array(n).fill(-1), skip: Array(n).fill(false), seminar: Array(n).fill(false),
    owner: BOARD.map((s, i) => (buyable(i) ? -1 : -2)), level: Array(N_SQ).fill(0), mort: Array(N_SQ).fill(false),
    ahli: opts.ahli || bagiAhli(n, rng), diskon: Array(n).fill(false), viral: Array(n).fill(false), siap: Array(n).fill(2), kebal: Array(n).fill(false), amb: -1, ambv: 0, ambr: 1, musim: { g: g0, dari: 2, sampai: 3 }, ev: [],
    dice: [], doubles: 0, again: false, card: null, offer: null, log: [], result: null,
    decks: { rujukan: shuffle(RUJUKAN, rng), pasien: shuffle(PASIEN, rng), ri: 0, pi: 0 },
  };
}
export function normalizeState(s) {
  if (!s) return s; s = { ...s }; const n = s.n;
  for (const k of ['pos', 'cash', 'debt']) s[k] = arr(s[k], n, 0);
  s.jail = arr(s.jail, n, -1); s.skip = arr(s.skip, n, false); s.seminar = arr(s.seminar, n, false);
  s.owner = arr(s.owner, N_SQ, -2).map((v, i) => (buyable(i) ? v : -2)); s.level = arr(s.level, N_SQ, 0); s.mort = arr(s.mort, N_SQ, false);
  s.dice = Array.isArray(s.dice) ? s.dice : s.dice ? Object.values(s.dice) : [];
  s.log = Array.isArray(s.log) ? s.log : s.log ? Object.values(s.log) : [];
  s.card = s.card || null; s.offer = s.offer || null; s.result = s.result || null; s.ahli = arr(s.ahli, n, ''); s.diskon = arr(s.diskon, n, false); s.viral = arr(s.viral, n, false); s.amb = s.amb ?? -1; s.ambv = s.ambv || 0; s.ambr = s.ambr || 1; s.siap = arr(s.siap, n, 2); s.kebal = arr(s.kebal, n, false); s.musim = s.musim || null; s.ev = Array.isArray(s.ev) ? s.ev : s.ev ? Object.values(s.ev) : [];
  if (s.result) s.result = { ...s.result, worth: arr(s.result.worth, n, 0), winners: Array.isArray(s.result.winners) ? s.result.winners : Object.values(s.result.winners || {}) };
  s.decks = { ...s.decks, rujukan: arr(s.decks?.rujukan, RUJUKAN.length, RUJUKAN[0]), pasien: arr(s.decks?.pasien, PASIEN.length, PASIEN[0]) };
  return s;
}
function addLog(s, e) { s.log = [...s.log, e].slice(-10); s.ev.push(e); }
const uang = (s, p, v) => { if (v) s.ev.push({ k: 'uang', p, v }); };

// ---------- uang ----------
function pay(s, p, amount, to = -1) { // to = -1 bank. Kekurangan kas otomatis menjadi utang bank; penerima tetap menerima penuh.
  if (amount <= 0) return;
  s.cash[p] -= amount; uang(s, p, -amount); if (to >= 0) { s.cash[to] += amount; uang(s, to, amount); }
  if (s.cash[p] < 0) { s.debt[p] += -s.cash[p]; addLog(s, { k: 'debt', p, v: -s.cash[p] }); s.cash[p] = 0; }
}
function receive(s, p, amount) { s.cash[p] += amount; uang(s, p, amount); }
export function groupOwner(s, g) { const sq = GROUPS[g]; const o = s.owner[sq[0]]; return sq.every(i => s.owner[i] === o) ? o : -1; }
export function rentOf(s, i, diceSum = 7) {
  const o = s.owner[i]; if (o < 0 || s.mort[i]) return 0; const sq = BOARD[i];
  let r;
  if (sq.t === 'util') { const both = UTILS.every(u => s.owner[u] === o); r = diceSum * (both ? 10 : 4); }
  else { r = s.level[i] > 0 ? sq.r[s.level[i]] : sq.r[0] * (groupOwner(s, sq.g) === o ? 2 : 1); }
  if (sq.g && musimAktif(s) === sq.g) r = Math.round(r * MUSIM_KALI);
  if (s.viral[o]) r = Math.round(r * VIRAL);
  if (s.seminar[o]) r = Math.round(r * (1 + SEMINAR_BONUS));
  return r;
}
export function worthOf(s, p) {
  let w = s.cash[p] - s.debt[p];
  for (let i = 0; i < N_SQ; i++) if (s.owner[i] === p) { const sq = BOARD[i]; w += s.mort[i] ? sq.p / 2 : sq.p; if (sq.t === 'lot') w += s.level[i] * sq.b; }
  return w;
}

// ---------- gerak dan petak ----------
function moveTo(s, p, dest, passStart = true) {
  const n = (dest - s.pos[p] + N_SQ) % N_SQ, j = s.amb >= 0 ? (s.amb - s.pos[p] + N_SQ) % N_SQ : 0, dapat = j > 0 && j <= n; s.ev.push({ k: 'jalan', p, dari: s.pos[p], ke: dest, n });
  if (dapat) { addLog(s, { k: 'jemput', p, sq: s.amb, v: s.ambv }); receive(s, p, s.ambv); s.amb = -1; }
  if (passStart && dest < s.pos[p]) passGo(s, p);
  s.pos[p] = dest;
}
function passGo(s, p) {
  s.ev.push({ k: 'start', p });
  receive(s, p, PASS_START);
  if (s.debt[p] > 0) { const add = Math.ceil(s.debt[p] * DEBT_INTEREST); s.debt[p] += add; addLog(s, { k: 'interest', p, v: add }); }
}
function sendJail(s, p) { s.ev.push({ k: 'digiring', p, dari: s.pos[p] }); s.pos[p] = JAIL; s.jail[p] = 0; s.again = false; s.doubles = 0; addLog(s, { k: 'jail', p }); }
function resolve(s, p, rng) {
  const i = s.pos[p]; const sq = BOARD[i]; const sum = s.dice.reduce((a, b) => a + b, 0) || 7;
  s.phase = 'manage';
  if (sq.t === 'lot' || sq.t === 'util') {
    const o = s.owner[i];
    if (o === -1) { s.phase = 'buy'; return; }
    if (o !== p) { const r = rentOf(s, i, sum); if (r > 0 && s.kebal[p]) { s.kebal[p] = false; addLog(s, { k: 'gratis', p, o, sq: i, v: r }); } else if (r > 0) { addLog(s, { k: 'rent', p, o, sq: i, v: r }); pay(s, p, r, o); } }
  } else if (sq.t === 'tax') { addLog(s, { k: 'tax', p, v: TAX }); pay(s, p, TAX); }
  else if (sq.t === 'gojail') sendJail(s, p);
  else if (sq.t === 'seminar') { s.phase = 'seminar'; }
  else if (sq.t === 'free') s.ev.push({ k: 'cuti', p });
  else if (sq.t === 'jail') s.ev.push({ k: 'mampir', p });
  else if (sq.t === 'card') drawCard(s, p, sq.d, rng);
}
function drawCard(s, p, deck, rng) {
  const D = s.decks; const key = deck === 'rujukan' ? 'ri' : 'pi';
  const id = D[deck][D[key] % D[deck].length]; D[key] = (D[key] + 1) % D[deck].length;
  addLog(s, { k: 'card', p, c: id });
  if (CHOICE_CARDS[id]) { s.card = { id, p }; s.phase = 'card'; return; }
  applyCard(s, p, id, -1, rng);
}
function others(s, p) { return Array.from({ length: s.n }, (_, i) => i).filter(i => i !== p); }
function applyCard(s, p, id, opt, rng) {
  const rollOne = () => { const d = die(rng); s.cardRoll = d; s.ev.push({ k: 'dadu1', p, d }); return d; };
  switch (id) {
    case 'viral': receive(s, p, 100); break;
    case 'repair': { let c = 0; for (let i = 0; i < N_SQ; i++) if (s.owner[i] === p && s.level[i]) c += s.level[i] === 4 ? 100 : 25 * s.level[i]; s.cardCost = c; s.ev.push({ k: 'hasil', v: -c }); pay(s, p, c); break; }
    case 'stadium': moveTo(s, p, 22); resolve(s, p, rng); return;
    case 'start': moveTo(s, p, 0); break;
    case 'sidak': sendJail(s, p); break;
    case 'back3': s.ev.push({ k: 'mundur', p, dari: s.pos[p], n: 3 }); s.pos[p] = (s.pos[p] - 3 + N_SQ) % N_SQ; resolve(s, p, rng); return;
    case 'nearUtil': {
      const cur = s.pos[p]; const dest = UTILS.find(u => u > cur) ?? UTILS[0]; moveTo(s, p, dest);
      const o = s.owner[dest];
      if (o === -1) { s.phase = 'buy'; return; }
      if (o !== p && !s.mort[dest]) { const d = rollOne(); const r = Math.round(d * 10 * (s.seminar[o] ? 1 + SEMINAR_BONUS : 1)); if (s.kebal[p]) { s.kebal[p] = false; addLog(s, { k: 'gratis', p, o, sq: dest, v: r }); } else { addLog(s, { k: 'rent', p, o, sq: dest, v: r }); pay(s, p, r, o); } }
      break;
    }
    case 'accredit': for (const q of others(s, p)) pay(s, q, 50, p); break;
    case 'harvest': receive(s, p, 50); break;
    case 'hkn': for (let q = 0; q < s.n; q++) receive(s, q, 50); break;
    // kartu berpilihan: opt 0 = pilihan pertama, 1 = kedua
    case 'vip': if (opt === 0) { receive(s, p, 150); s.skip[p] = true; } break;
    case 'baksos': if (opt === 0) { pay(s, p, 50); for (const q of others(s, p)) pay(s, q, 20, p); } break;
    case 'insurance': if (opt === 0) pay(s, p, 50); else { const d = rollOne(); if (d <= 2) pay(s, p, 150); } break;
    case 'trial': if (opt === 0) receive(s, p, rollOne() * 40); break;
    case 'complaint': if (opt === 0) pay(s, p, 60); else { const d = rollOne(); if (d <= 3) pay(s, p, 150); } break;
    case 'guest': if (opt === 0) { pay(s, p, 80); for (const q of others(s, p)) pay(s, q, 40, p); } break;
  }
  s.phase = s.phase === 'card' ? 'manage' : s.phase;
}

// ---------- giliran ----------
export const cur = (s) => s.turn;
// musim: diramalkan satu putaran sebelumnya, berlaku 2 putaran, lalu 1 putaran tenang yang memuat ramalan berikutnya
function gantiMusim(s, rng) { if (s.musim && s.round === s.musim.dari) s.ev.push({ k: 'musim', g: s.musim.g }); if (!s.musim || s.round > s.musim.sampai) { const l = Object.keys(GROUPS).filter((g) => g !== s.musim?.g), g = l[Math.floor(rng() * l.length)]; s.musim = { g, dari: s.round + 1, sampai: s.round + 2 }; if (s.round < s.maxRounds) s.ev.push({ k: 'ramalan', g }); } }
// ambulans: sekali tiap putaran, tepat saat giliran pemain yang paling tertinggal, parkir 3–8 petak di depannya; siapa pun yang lebih dulu melewatinya atau berhenti di situ dibayar bank
export function terendah(s) { let m = 0; for (let p = 1; p < s.n; p++) if (worthOf(s, p) <= worthOf(s, m)) m = p; return m; }
function panggilAmbulans(s, rng) { s.ambr = s.round; let i = (s.pos[s.turn] + 3 + Math.floor(rng() * 6)) % N_SQ; while (s.pos.includes(i)) i = (i + 1) % N_SQ; s.amb = i; s.ambv = nilaiAmbulans(s.round); s.ev.push({ k: 'sirene', p: s.turn, ke: i, v: s.ambv }); }
function nextTurn(s, now, rng) {
  s.offer = null; s.card = null; s.dice = []; s.doubles = 0; s.again = false; s.offered = false;
  for (let guard = 0; guard < s.n * 2 + 2; guard++) {
    s.turn = (s.turn + 1) % s.n;
    if (s.turn === 0) { s.round++; if (s.round > s.maxRounds) return finish(s); s.ev.push({ k: 'putaran', v: s.round }); gantiMusim(s, rng); }
    s.seminar[s.turn] = false; s.viral[s.turn] = false; // bonus seminar berakhir saat giliran pemiliknya tiba lagi
    if (s.skip[s.turn]) { s.skip[s.turn] = false; addLog(s, { k: 'skipped', p: s.turn }); continue; }
    break;
  }
  if (s.ambr < s.round && s.turn === terendah(s)) panggilAmbulans(s, rng);
  s.phase = 'roll'; s.turnStart = now;
}
function finish(s) {
  const worth = Array.from({ length: s.n }, (_, p) => worthOf(s, p)); const mx = Math.max(...worth);
  s.phase = 'over'; s.round = s.maxRounds; s.result = { worth, winners: worth.map((w, p) => (w === mx ? p : -1)).filter(p => p >= 0) };
}
export function canBuild(s, p, i) {
  const sq = BOARD[i]; if (sq.t !== 'lot' || s.owner[i] !== p || s.level[i] >= 4 || s.debt[p] > 0) return false;
  if (groupOwner(s, sq.g) !== p || GROUPS[sq.g].some(j => s.mort[j])) return false;
  return s.cash[p] >= hargaBangun(s, p, i);
}
// Operasi Kilat: satu tingkat, setengah harga, kawasan tidak harus lengkap
export const bisaOperasi = (s, p) => BOARD.map((_, i) => i).filter((i) => BOARD[i].t === 'lot' && s.owner[i] === p && !s.mort[i] && s.level[i] < 4 && s.debt[p] === 0 && s.cash[p] >= BOARD[i].b / 2);
export const canSell = (s, p, i) => BOARD[i].t === 'lot' && s.owner[i] === p && s.level[i] > 0;
export const canMortgage = (s, p, i) => s.owner[i] === p && !s.mort[i] && (BOARD[i].t !== 'lot' || GROUPS[BOARD[i].g].every(j => s.level[j] === 0));
export const unmortgageCost = (i) => Math.ceil(BOARD[i].p * 55 / 100); // gadai + 10%
export const canUnmortgage = (s, p, i) => s.owner[i] === p && s.mort[i] && s.debt[p] === 0 && s.cash[p] >= unmortgageCost(i);
export const tradable = (s, i) => buyable(i) && s.owner[i] >= 0 && (BOARD[i].t !== 'lot' || GROUPS[BOARD[i].g].every(j => s.level[j] === 0));

// Satu pintu untuk semua aksi pemain. Melempar Error bila tidak sah.
export function act(s0, p, a, rng = Math.random, now = 0) {
  if (s0.phase === 'over') throw new Error('Game sudah selesai.');
  const s = clone(s0); s.cardRoll = undefined; s.cardCost = undefined; s.ev = [];
  const mine = p === s.turn;
  if (a.t === 'answer') { // jawaban tawaran oleh pemain yang ditawari
    if (!s.offer || s.offer.to !== p) throw new Error('Tidak ada tawaran untukmu.');
    const o = s.offer; s.offer = null;
    if (a.accept) {
      const buyer = o.kind === 'buy' ? o.from : o.to, seller = o.kind === 'buy' ? o.to : o.from;
      if (s.owner[o.sq] !== seller || !tradable(s, o.sq)) throw new Error('Lahan sudah tidak bisa diperjualbelikan.');
      if (s.cash[buyer] < o.price || s.debt[buyer] > 0) throw new Error('Pembeli tidak punya cukup kas.');
      s.owner[o.sq] = buyer;
      addLog(s, { k: 'trade', p: seller, o: buyer, sq: o.sq, v: o.price }); s.cash[buyer] -= o.price; uang(s, buyer, -o.price); s.cash[seller] += o.price; uang(s, seller, o.price);
    } else addLog(s, { k: 'reject', p, o: o.from, sq: o.sq });
    s.seq++; return s;
  }
  if (!mine) throw new Error('Bukan giliranmu.');
  if (s.offer && a.t !== 'cancelOffer') throw new Error('Tunggu jawaban tawaranmu dulu.');
  switch (a.t) {
    case 'roll': {
      if (s.phase !== 'roll') throw new Error('Belum waktunya mengocok dadu.');
      const inJail = s.jail[p] >= 0;
      const nd = inJail ? 2 : a.dice === 1 ? 1 : 2;
      s.dice = nd === 1 ? [die(rng)] : [die(rng), die(rng)];
      const dbl = nd === 2 && s.dice[0] === s.dice[1]; const sum = s.dice.reduce((x, y) => x + y, 0);
      addLog(s, { k: 'roll', p, d: s.dice, kembar: dbl });
      if (inJail) {
        if (dbl) { s.jail[p] = -1; addLog(s, { k: 'free', p }); }
        else if (s.jail[p] >= 1) { pay(s, p, JAIL_FEE); s.jail[p] = -1; addLog(s, { k: 'jailpay', p, v: JAIL_FEE }); }
        else { s.jail[p]++; s.phase = 'manage'; s.again = false; break; }
        s.again = false;
      } else if (dbl) { s.doubles++; if (s.doubles >= 3) { sendJail(s, p); s.phase = 'manage'; break; } s.again = true; }
      else s.again = false;
      moveTo(s, p, (s.pos[p] + sum) % N_SQ); resolve(s, p, rng);
      break;
    }
    case 'jailPay': {
      if (s.phase !== 'roll' || s.jail[p] < 0) throw new Error('Kamu tidak sedang tertahan.');
      pay(s, p, JAIL_FEE); s.jail[p] = -1; addLog(s, { k: 'jailpay', p, v: JAIL_FEE }); break; // tetap di fase 'roll' untuk mengocok normal
    }
    case 'buy': {
      if (s.phase !== 'buy') throw new Error('Tidak ada lahan untuk dibeli.');
      const i = s.pos[p]; const price = hargaBeli(s, p, i);
      if (s.debt[p] > 0) throw new Error('Lunasi utang dulu.');
      if (s.cash[p] < price) throw new Error('Kas tidak cukup.');
      s.owner[i] = p; s.diskon[p] = false; addLog(s, { k: 'buy', p, sq: i, v: price }); s.cash[p] -= price; uang(s, p, -price); s.phase = 'manage'; break;
    }
    case 'skip': if (s.phase !== 'buy') throw new Error('Tidak ada yang dilewati.'); s.phase = 'manage'; break;
    case 'choose': {
      if (s.phase === 'card' && s.card) { const id = s.card.id; s.card = null; applyCard(s, p, id, a.opt === 0 ? 0 : 1, rng); addLog(s, { k: 'choice', p, c: id, opt: a.opt === 0 ? 0 : 1, roll: s.cardRoll }); s.phase = s.phase === 'card' ? 'manage' : s.phase; break; }
      if (s.phase === 'seminar') { if (a.opt === 0) { pay(s, p, SEMINAR_FEE); s.seminar[p] = true; addLog(s, { k: 'seminar', p, v: SEMINAR_FEE }); } s.phase = 'manage'; break; }
      throw new Error('Tidak ada pilihan sekarang.');
    }
    case 'build': {
      if (s.phase !== 'manage' && s.phase !== 'roll') throw new Error('Selesaikan langkahmu dulu.');
      if (!canBuild(s, p, a.sq)) throw new Error('Tidak bisa membangun di sini.');
      const c = hargaBangun(s, p, a.sq); s.level[a.sq]++; s.diskon[p] = false; addLog(s, { k: 'build', p, sq: a.sq, l: s.level[a.sq] }); s.cash[p] -= c; uang(s, p, -c); break;
    }
    case 'sell': {
      if (!canSell(s, p, a.sq)) throw new Error('Tidak ada bangunan untuk dijual.');
      s.level[a.sq]--; receive(s, p, BOARD[a.sq].b / 2); addLog(s, { k: 'sell', p, sq: a.sq, v: BOARD[a.sq].b / 2 }); break;
    }
    case 'mortgage': {
      if (!canMortgage(s, p, a.sq)) throw new Error('Lahan ini tidak bisa digadai (jual bangunan di kawasannya dulu).');
      s.mort[a.sq] = true; receive(s, p, BOARD[a.sq].p / 2); addLog(s, { k: 'mortgage', p, sq: a.sq, v: BOARD[a.sq].p / 2 }); break;
    }
    case 'unmortgage': {
      if (!canUnmortgage(s, p, a.sq)) throw new Error('Tidak bisa menebus gadai sekarang.');
      const c = unmortgageCost(a.sq); s.cash[p] -= c; uang(s, p, -c); s.mort[a.sq] = false; addLog(s, { k: 'unmortgage', p, sq: a.sq, v: c }); break;
    }
    case 'repay': {
      const v = Math.min(s.debt[p], s.cash[p], a.amount ?? Infinity); if (v <= 0) throw new Error('Tidak ada utang atau kas.');
      s.cash[p] -= v; uang(s, p, -v); s.debt[p] -= v; addLog(s, { k: 'repay', p, v }); break;
    }
    case 'offer': {
      if (s.phase !== 'manage' && s.phase !== 'roll') throw new Error('Selesaikan langkahmu dulu.');
      const { to, sq, price, kind } = a; const pr = Math.floor(price);
      if (to === p || to < 0 || to >= s.n) throw new Error('Pilih pemain lain.');
      if (!tradable(s, sq)) throw new Error('Lahan ini tidak bisa diperjualbelikan (ada bangunan di kawasannya).');
      if (!(pr > 0)) throw new Error('Isi harga.');
      if (kind === 'buy') { if (s.owner[sq] !== to) throw new Error('Lahan itu bukan milik pemain tersebut.'); if (s.debt[p] > 0 || s.cash[p] < pr) throw new Error('Kas tidak cukup.'); }
      else if (kind === 'sell') { if (s.owner[sq] !== p) throw new Error('Lahan itu bukan milikmu.'); }
      else throw new Error('Jenis tawaran tidak dikenal.');
      if (s.offered) throw new Error('Satu tawaran per giliran.');
      s.offer = { from: p, to, sq, price: pr, kind }; s.offered = true; addLog(s, { k: 'offer', p, o: to, sq, v: pr, kind }); break;
    }
    case 'cancelOffer': s.offer = null; break;
    case 'end': {
      if (s.phase !== 'manage') throw new Error('Selesaikan langkahmu dulu.');
      if (s.again) { s.phase = 'roll'; s.again = false; s.turnStart = now; break; }
      nextTurn(s, now, rng); break;
    }
    case 'ahli': { // keahlian dokter: dipakai sebelum mengocok dadu
      if (s.phase !== 'roll') throw new Error('Keahlian dipakai sebelum mengocok dadu.');
      if (!ahliSiap(s, p) || (s.ahli[p] === 'permen' && s.kebal[p]) || (s.ahli[p] === 'grosir' && s.diskon[p])) throw new Error('Keahlian belum siap.');
      const w = s.ahli[p]; if (w === 'lari' && s.jail[p] >= 0) throw new Error('Tidak bisa lari saat ditahan Sidak.');
      if (w === 'lari' && !(a.n >= 1 && a.n <= 6 && a.n % 1 === 0)) throw new Error('Pilih 1 sampai 6 langkah.');
      if (w === 'operasi' && !bisaOperasi(s, p).includes(a.sq)) throw new Error('Tidak bisa membangun di sini.');
      s.siap[p] = s.round + AHLI[w].jeda; addLog(s, { k: 'ahli', p, w, n: a.n, sq: a.sq });
      if (w === 'lari') { s.dice = [a.n]; s.again = false; moveTo(s, p, (s.pos[p] + a.n) % N_SQ); resolve(s, p, rng); }
      if (w === 'permen') s.kebal[p] = true;
      if (w === 'grosir') s.diskon[p] = true;
      if (w === 'viral') s.viral[p] = true;
      if (w === 'kuliah') for (const q of others(s, p)) pay(s, q, kuliah(s), p);
      if (w === 'operasi') { s.level[a.sq]++; addLog(s, { k: 'build', p, sq: a.sq, l: s.level[a.sq] }); const c = BOARD[a.sq].b / 2; s.cash[p] -= c; uang(s, p, -c); }
      break;
    }
    default: throw new Error('Aksi tidak dikenal.');
  }
  s.seq++;
  return s;
}
// Waktu giliran habis: jalankan pilihan aman otomatis.
export function timeout(s, rng = Math.random, now = 0) {
  if (s.phase === 'over') return s;
  let t = s;
  if (t.offer) t = act(t, t.offer.to, { t: 'answer', accept: false }, rng, now);
  const p = t.turn;
  for (let guard = 0; guard < 6 && t.phase !== 'over' && t.turn === p; guard++) {
    if (t.phase === 'roll') t = act(t, p, { t: 'roll', dice: 2 }, rng, now);
    else if (t.phase === 'buy') t = act(t, p, { t: 'skip' }, rng, now);
    else if (t.phase === 'card' || t.phase === 'seminar') t = act(t, p, { t: 'choose', opt: 1 }, rng, now);
    else if (t.phase === 'manage') t = act(t, p, { t: 'end' }, rng, now);
  }
  return t;
}

// ---------- bot ----------
function botAhli(s, p) { if (!ahliSiap(s, p)) return null; const w = s.ahli[p]; if (w === 'kuliah') return { t: 'ahli' };
  if (w === 'viral') return s.owner.filter((o) => o === p).length >= 2 + Math.floor(s.round / 4) ? { t: 'ahli' } : null;
  if (w === 'grosir') { const q = TWO.reduce((a, [k, q]) => { const i = (s.pos[p] + k) % N_SQ; return a + (buyable(i) && s.owner[i] === -1 && BOARD[i].p >= 100 ? q : 0); }, 0); return s.jail[p] < 0 && !s.diskon[p] && !s.debt[p] && s.cash[p] >= 150 && (q > 0.35 || BOARD.some((b, i) => canBuild(s, p, i) && b.b >= 100)) ? { t: 'ahli' } : null; }
  if (w === 'permen') { const e = TWO.reduce((a, [k, q]) => { const i = (s.pos[p] + k) % N_SQ, o = s.owner[i]; return a + (buyable(i) && o >= 0 && o !== p ? rentOf(s, i, k) * q : 0); }, 0); return s.jail[p] < 0 && !s.kebal[p] && e > 5 + 2 * s.round ? { t: 'ahli' } : null; }
  if (w === 'lari' && s.jail[p] < 0) { let b = 0, m = -1e9; for (let k = 1; k <= 6; k++) { const i = (s.pos[p] + k) % N_SQ; let v = -expectedCost(s, p, s.pos[p], [[k, 1]]); if (buyable(i) && s.owner[i] === -1 && s.cash[p] >= BOARD[i].p + 60 && !s.debt[p]) v += completes(s, p, i) ? 220 : BOARD[i].p * 0.25; if (v > m) { m = v; b = k; } } return m > 45 ? { t: 'ahli', n: b } : null; }
  if (w === 'operasi') { const l = bisaOperasi(s, p).filter((i) => s.cash[p] - BOARD[i].b / 2 >= reserve(s) * 0.6); if (!l.length) return null; const u = (i) => BOARD[i].r[s.level[i] + 1] - rentOf(s, i); l.sort((a, b) => u(b) - u(a)); return u(l[0]) >= 30 ? { t: 'ahli', sq: l[0] } : null; } return null; }
function expectedCost(s, p, from, outcomes) { // outcomes: [[langkah, peluang]]
  let e = 0;
  for (const [k, pr] of outcomes) {
    const i = (from + k) % N_SQ; const sq = BOARD[i]; let c = 0;
    if (buyable(i)) { const o = s.owner[i]; if (o >= 0 && o !== p) c = rentOf(s, i, k); else if (o === -1 && s.cash[p] >= sq.p) c = -sq.p * 0.15; }
    else if (sq.t === 'tax') c = TAX; else if (sq.t === 'gojail') c = 60;
    if (from + k >= N_SQ) c -= PASS_START; const ja = s.amb >= 0 ? (s.amb - from + N_SQ) % N_SQ : 0; if (ja > 0 && ja <= k) c -= s.ambv;
    e += c * pr;
  }
  return e;
}
const ONE = [1, 2, 3, 4, 5, 6].map(k => [k, 1 / 6]);
const TWO = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) TWO.push([a + b, 1 / 36]);
function reserve(s) { return 120 + 15 * s.round; }
function completes(s, p, i) { const sq = BOARD[i]; if (sq.t !== 'lot') return false; return GROUPS[sq.g].every(j => j === i || s.owner[j] === p); }
export function botAnswer(s, p) { // keputusan bot atas tawaran untuknya
  const o = s.offer; if (!o || o.to !== p) return false; const sq = BOARD[o.sq];
  if (o.kind === 'buy') { // orang lain ingin membeli lahan bot
    const g = sq.t === 'lot' ? GROUPS[sq.g] : UTILS; const mineInGroup = g.filter(j => s.owner[j] === p).length;
    if (sq.t === 'lot' && completes(s, o.from, o.sq)) return o.price >= sq.p * 2.5;
    return o.price >= sq.p * (mineInGroup >= 2 ? 2.2 : 1.6);
  }
  return s.debt[p] === 0 && s.cash[p] - o.price >= reserve(s) && (o.price <= sq.p * 1.1 || (completes(s, p, o.sq) && o.price <= sq.p * 1.8));
}
// Satu aksi bot untuk giliran saat ini (dipanggil berulang sampai giliran berganti).
export function botAction(s, p, rng = Math.random) {
  if (s.phase === 'roll') {
    const h = botAhli(s, p); if (h) return h;
    if (s.jail[p] >= 0) return s.cash[p] > 400 && s.round > 3 ? { t: 'jailPay' } : { t: 'roll', dice: 2 };
    const e1 = expectedCost(s, p, s.pos[p], ONE), e2 = expectedCost(s, p, s.pos[p], TWO);
    return { t: 'roll', dice: e1 + 5 < e2 ? 1 : 2 };
  }
  if (s.phase === 'buy') { const i = s.pos[p]; const price = hargaBeli(s, p, i); const ok = s.debt[p] === 0 && s.cash[p] >= price && (s.cash[p] - price >= reserve(s) || completes(s, p, i)); return { t: ok ? 'buy' : 'skip' }; }
  if (s.phase === 'card') {
    const id = s.card?.id; const opt = { vip: s.cash[p] < 300 ? 0 : 1, baksos: s.n >= 4 ? 0 : 1, insurance: 0, trial: 0, complaint: 0, guest: s.n >= 3 ? 0 : 1 }[id] ?? 1;
    return { t: 'choose', opt };
  }
  if (s.phase === 'seminar') { let pot = 0; for (let i = 0; i < N_SQ; i++) if (s.owner[i] === p) pot += rentOf(s, i); return { t: 'choose', opt: pot * SEMINAR_BONUS * (s.n - 1) * 0.35 > SEMINAR_FEE ? 0 : 1 }; }
  if (s.phase === 'manage') {
    if (s.debt[p] > 0 && s.cash[p] > 0) return { t: 'repay' };
    // tebus gadai bila kas longgar
    for (let i = 0; i < N_SQ; i++) if (canUnmortgage(s, p, i) && s.cash[p] - unmortgageCost(i) > reserve(s) + 150) return { t: 'unmortgage', sq: i };
    // bangun di lahan kawasan termahal lebih dulu
    const cand = []; for (let i = 0; i < N_SQ; i++) if (canBuild(s, p, i) && s.cash[p] - hargaBangun(s, p, i) >= reserve(s) * 0.6) cand.push(i);
    if (cand.length) { cand.sort((a, b) => s.level[a] - s.level[b] || BOARD[b].p - BOARD[a].p); return { t: 'build', sq: cand[0] }; }
    // sesekali menawar lahan terakhir untuk melengkapi kawasan
    if (!s.offer && !s.offered && s.debt[p] === 0 && (s.round + p) % 3 === 0) {
      for (const g of Object.keys(GROUPS)) {
        const sq = GROUPS[g]; const mine = sq.filter(i => s.owner[i] === p);
        if (mine.length !== sq.length - 1) continue; const t = sq.find(i => s.owner[i] !== p);
        const owner = s.owner[t]; if (owner < 0 || !tradable(s, t)) continue;
        const price = Math.round(BOARD[t].p * 2.6); if (s.cash[p] - price < reserve(s) * 0.5) continue;
        return { t: 'offer', to: owner, sq: t, price, kind: 'buy' };
      }
    }
    return { t: 'end' };
  }
  return null;
}
