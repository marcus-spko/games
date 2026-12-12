// Mesin aturan Kartu Kilat — fungsi murni (tanpa tampilan/database); dipakai online (di HP host) dan mode solo.
// Keputusan 12 Des 2026: Mode Biasa = standar + Tukar Tangan + Putar Semua; Mode Seru = Biasa + Combo + Perisai
// + Intip + Misi Rahasia; Mode Keluarga = tanpa tweak, tanpa menumpuk, tanpa hukuman tangkap; opsi Mode Tim.

export const COLORS = ['R', 'Y', 'G', 'B'];
export const COLOR_NAME = { R: 'Merah', Y: 'Kuning', G: 'Hijau', B: 'Biru' };
export const WILD = new Set(['wild', 'p4', 'swap', 'rot']);
export const ACTION_NAME = { skip: 'Lewati', rev: 'Balik', p2: '+2', wild: 'Pelangi', p4: 'Pelangi +4', swap: 'Tukar Tangan', rot: 'Putar Semua', shield: 'Perisai', peek: 'Intip' };
export const isNumber = (c) => /^\d$/.test(c.v);
export const cardValue = (c) => isNumber(c) ? +c.v : WILD.has(c.v) ? 50 : 20;
export const cardLabel = (c) => (WILD.has(c.v) ? '' : COLOR_NAME[c.c] + ' ') + (isNumber(c) ? c.v : ACTION_NAME[c.v]);

export const MODES = {
  keluarga: { name: 'Keluarga', stack: false, catchPenalty: false, turnSec: 45 },
  biasa: { name: 'Biasa', stack: true, catchPenalty: true, turnSec: 30 },
  seru: { name: 'Seru', stack: true, catchPenalty: true, turnSec: 30 },
};

export const MISSIONS = {
  m1: { text: 'Habiskan kartumu dengan kartu Pelangi (Pelangi, +4, Tukar Tangan, atau Putar Semua) sebagai kartu terakhir', bonus: 30 },
  m2: { text: 'Mainkan minimal 3 kartu +2 atau +4', bonus: 20 },
  m3: { text: 'Ambil kartu dari tumpukan paling banyak 2 kali (termasuk hukuman)', bonus: 20 },
  m4: { text: 'Mainkan combo minimal 3 kartu sekaligus', bonus: 30 },
  m5: { text: 'Buat lawan mengambil total minimal 6 kartu karena kartu +2/+4 milikmu', bonus: 25 },
  m6: { text: 'Mainkan kartu Balik minimal 2 kali', bonus: 15 },
  m7: { text: 'Tangkis serangan +2/+4 dengan Perisai', bonus: 20 },
  m8: { text: 'Sisakan paling banyak 3 kartu di akhir ronde', bonus: 15 },
};

export function shuffle(a, rng = Math.random) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export function buildDeck(mode) {
  const d = []; let n = 0; const add = (c, v, k = 1) => { for (let i = 0; i < k; i++) d.push({ id: 'c' + (n++), c, v }); };
  for (const c of COLORS) {
    add(c, '0'); for (let v = 1; v <= 9; v++) add(c, String(v), 2);
    add(c, 'skip', 2); add(c, 'rev', 2); add(c, 'p2', 2);
    if (mode === 'seru') { add(c, 'shield'); add(c, 'peek'); }
  }
  add('W', 'wild', 4); add('W', 'p4', 4);
  if (mode !== 'keluarga') { add('W', 'swap', 2); add('W', 'rot', 2); }
  return d;
}

// Mode Tim: rekan satu tim duduk berseberangan (tidak bersebelahan). Tim berisi 2 orang (4 atau 6 pemain).
export function teamSeating(ids, rng = Math.random) {
  const order = shuffle([...ids], rng); const half = order.length / 2; const teams = {};
  order.forEach((id, i) => { teams[id] = i % half; });
  return { order, teams };
}
export const validTeams = (n) => n === 4 || n === 6;

const clone = (s) => JSON.parse(JSON.stringify(s));
export const cur = (s) => s.players[s.turn];
export const top = (s) => s.discard[s.discard.length - 1];
const mod = (a, n) => ((a % n) + n) % n;
function advance(s, steps = 1) { s.turn = mod(s.turn + s.dir * steps, s.players.length); }
const idxOf = (s, id) => s.players.indexOf(id);
export const partnerOf = (s, id) => s.teams ? s.players.find(p => p !== id && s.teams[p] === s.teams[id]) : null;

export function newRound(players, opts, rng = Math.random, teams = null) {
  const o = { mode: 'biasa', ...MODES[opts.mode || 'biasa'], ...opts };
  let draw = shuffle(buildDeck(o.mode), rng);
  const hands = Object.fromEntries(players.map(p => [p, []]));
  for (let r = 0; r < 7; r++) for (const p of players) hands[p].push(draw.pop());
  let first; // kartu pembuka harus angka
  for (;;) { first = draw.pop(); if (isNumber(first)) break; draw.unshift(first); }
  const stats = Object.fromEntries(players.map(p => [p, { plus: 0, draws: 0, maxCombo: 0, penalty: 0, rev: 0, shield: 0, kilat: 0, last: null }]));
  let missions = null;
  if (o.mode === 'seru') { const ks = shuffle(Object.keys(MISSIONS), rng); missions = Object.fromEntries(players.map((p, i) => [p, ks[i % ks.length]])); }
  return {
    players: [...players], hands, draw, discard: [first], color: first.c, dir: 1, turn: Math.floor(rng() * players.length),
    pending: 0, pendingType: null, pendingBy: {}, drew: null, seq: 0, exposed: {}, called: {}, passUsed: {},
    opts: o, teams, stats, missions, winner: null, peek: null, last: { text: `Kartu pembuka: ${cardLabel(first)}` },
  };
}

export function isPlayable(s, card) {
  if (s.pending > 0) {
    if (card.v === 'shield') return true;
    if (!s.opts.stack) return false;
    return (s.pendingType === 'p2' && (card.v === 'p2' || card.v === 'p4')) || (s.pendingType === 'p4' && card.v === 'p4');
  }
  if (WILD.has(card.v)) return true;
  const t = top(s);
  return card.c === s.color || (!WILD.has(t.v) && card.v === t.v);
}

function drawCards(s, id, k, rng) {
  const got = [];
  for (let i = 0; i < k; i++) {
    if (!s.draw.length) { const t = s.discard.pop(); s.draw = shuffle(s.discard, rng); s.discard = [t]; }
    if (!s.draw.length) break;
    const c = s.draw.pop(); s.hands[id].push(c); got.push(c);
  }
  if (s.hands[id].length > 1) delete s.exposed[id];
  if (s.hands[id].length > 2) delete s.called[id];
  return got;
}
function settlePenalty(s, victim) {
  for (const [by, k] of Object.entries(s.pendingBy || {})) if (by !== victim && s.stats[by]) s.stats[by].penalty += k;
  s.pending = 0; s.pendingType = null; s.pendingBy = {};
}

// Validasi langkah "main kartu". Mengembalikan pesan galat atau null.
export function checkPlay(s, id, cardIds, color, target) {
  if (s.winner) return 'Ronde sudah selesai.';
  if (cur(s) !== id) return 'Bukan giliranmu.';
  if (!cardIds?.length) return 'Pilih kartu dulu.';
  const hand = s.hands[id]; const cards = cardIds.map(cid => hand.find(c => c.id === cid));
  if (cards.some(c => !c) || new Set(cardIds).size !== cardIds.length) return 'Kartu tidak ada di tanganmu.';
  if (s.drew && (cardIds.length !== 1 || cardIds[0] !== s.drew)) return 'Setelah mengambil, kamu hanya boleh memainkan kartu yang baru diambil.';
  if (!isPlayable(s, cards[0])) return 'Kartu itu tidak cocok.';
  if (cards.length > 1) {
    if (s.opts.mode !== 'seru') return 'Combo hanya ada di Mode Seru.';
    if (s.pending > 0) return 'Tidak bisa combo saat ada serangan +2/+4.';
    if (!cards.every(c => isNumber(c) && c.v === cards[0].v)) return 'Combo harus kartu angka yang sama.';
  }
  const last = cards[cards.length - 1];
  if (WILD.has(last.v) && !COLORS.includes(color)) return 'Pilih warna dulu.';
  if ((last.v === 'swap' || last.v === 'peek') && (!s.players.includes(target) || target === id)) return 'Pilih pemain lain.';
  return null;
}

export function play(s0, id, cardIds, color = null, target = null, rng = Math.random) {
  const err = checkPlay(s0, id, cardIds, color, target); if (err) throw new Error(err);
  const s = clone(s0); const hand = s.hands[id]; const st = s.stats[id];
  const before = Object.fromEntries(s.players.map(p => [p, s.hands[p].length]));
  const cards = cardIds.map(cid => hand.splice(hand.findIndex(c => c.id === cid), 1)[0]);
  s.discard.push(...cards); const last = cards[cards.length - 1]; st.last = last.v;
  st.maxCombo = Math.max(st.maxCombo, cards.length);
  s.color = WILD.has(last.v) ? color : last.c; s.drew = null; s.peek = null;
  const n = s.players.length; let text = `${cards.length > 1 ? cards.length + '× ' : ''}${cardLabel(last)}`;
  const defending = s.pending > 0;
  switch (last.v) {
    case 'skip': advance(s, 2); break;
    case 'rev': st.rev++; if (n === 2) advance(s, 2); else { s.dir *= -1; advance(s, 1); } break;
    case 'p2': case 'p4': {
      st.plus++; s.pending += last.v === 'p2' ? 2 : 4; s.pendingType = last.v === 'p4' ? 'p4' : (s.pendingType === 'p4' ? 'p4' : 'p2');
      s.pendingBy[id] = (s.pendingBy[id] || 0) + (last.v === 'p2' ? 2 : 4);
      advance(s, 1);
      if (!s.opts.stack && hand.length) { // tanpa menumpuk: korban langsung mengambil dan dilewati
        const victim = cur(s); drawCards(s, victim, s.pending, rng); s.stats[victim].draws++; settlePenalty(s, victim); advance(s, 1);
      }
      break;
    }
    case 'swap': { const tmp = s.hands[id]; s.hands[id] = s.hands[target]; s.hands[target] = tmp; advance(s, 1); break; }
    case 'rot': {
      const old = s.players.map(p => s.hands[p]);
      s.players.forEach((p, i) => { s.hands[s.players[mod(i + s.dir, n)]] = old[i]; });
      advance(s, 1); break;
    }
    case 'shield': if (defending) { st.shield++; s.pending = 0; s.pendingType = null; s.pendingBy = {}; text += ' (menangkis)'; } advance(s, 1); break;
    case 'peek': s.peek = { by: id, target }; advance(s, 1); break;
    default: advance(s, 1);
  }
  // status KILAT untuk semua pemain yang tangannya berubah
  for (const p of s.players) {
    const k = s.hands[p].length;
    if (k === 1 && before[p] !== 1 && s.opts.catchPenalty && !s.called[p]) s.exposed[p] = true; else if (k !== 1) delete s.exposed[p];
    if (k > 2) delete s.called[p];
  }
  if (!hand.length) { s.winner = id; s.pending = 0; s.pendingType = null; }
  s.seq++; s.last = { by: id, text, target: target || null, card: last };
  return s;
}

export function draw(s0, id, rng = Math.random) {
  if (s0.winner) throw new Error('Ronde sudah selesai.');
  if (cur(s0) !== id) throw new Error('Bukan giliranmu.');
  if (s0.drew) throw new Error('Kamu sudah mengambil. Mainkan kartunya atau lewati.');
  const s = clone(s0); s.peek = null; s.stats[id].draws++;
  if (s.pending > 0) {
    const k = s.pending; drawCards(s, id, k, rng); settlePenalty(s, id); advance(s, 1);
    s.last = { by: id, text: `mengambil ${k} kartu (hukuman)` };
  } else {
    const [c] = drawCards(s, id, 1, rng);
    if (c && isPlayable(s, c)) { s.drew = c.id; s.last = { by: id, text: 'mengambil 1 kartu' }; }
    else { advance(s, 1); s.last = { by: id, text: 'mengambil 1 kartu dan lewat' }; }
  }
  s.seq++; return s;
}

export function pass(s0, id) {
  if (cur(s0) !== id || !s0.drew) throw new Error('Tidak bisa lewat sekarang.');
  const s = clone(s0); s.drew = null; advance(s, 1); s.seq++; s.last = { by: id, text: 'lewat' }; return s;
}

export function callKilat(s0, id) {
  if (s0.winner || s0.hands[id].length > 2) return s0;
  const s = clone(s0); s.called[id] = true; delete s.exposed[id]; s.stats[id].kilat++; return s;
}

export function catchPlayer(s0, by, target, rng = Math.random) {
  if (s0.winner || by === target || !s0.exposed[target]) return s0;
  const s = clone(s0); delete s.exposed[target]; drawCards(s, target, 2, rng); s.seq++;
  s.last = { by, text: 'menangkap pemain yang lupa KILAT! (+2):', target }; return s;
}

export function passToPartner(s0, id, cardId) {
  if (!s0.teams) throw new Error('Hanya di Mode Tim.');
  if (cur(s0) !== id) throw new Error('Bukan giliranmu.');
  if (s0.passUsed[id]) throw new Error('Oper ke pasangan hanya sekali per ronde.');
  if (s0.pending > 0 || s0.drew) throw new Error('Tidak bisa mengoper sekarang.');
  const s = clone(s0); const hand = s.hands[id]; const i = hand.findIndex(c => c.id === cardId);
  if (i < 0) throw new Error('Kartu tidak ada.');
  if (hand.length === 1) throw new Error('Kartu terakhir tidak boleh dioper.');
  const partner = partnerOf(s, id); s.hands[partner].push(hand.splice(i, 1)[0]); s.passUsed[id] = true;
  for (const p of [id, partner]) { const k = s.hands[p].length; if (k === 1 && s.opts.catchPenalty && !s.called[p]) s.exposed[p] = true; else if (k !== 1) delete s.exposed[p]; }
  advance(s, 1); s.seq++; s.last = { by: id, text: 'mengoper 1 kartu ke pasangan' }; return s;
}

// Waktu giliran habis: hukuman diambil / ambil 1 lalu lewat.
export function timeout(s, rng = Math.random) {
  const id = cur(s);
  if (s.drew) return pass(s, id);
  let t = draw(s, id, rng);
  if (t.drew && cur(t) === id) t = pass(t, id);
  t.last = { by: id, text: 'kehabisan waktu: ' + (s.pending ? `mengambil ${s.pending} kartu` : 'ambil 1 dan lewat') };
  return t;
}

// Skor ronde: pemenang (atau timnya) mendapat nilai sisa kartu lawan; Misi Rahasia memberi bonus ke siapa pun yang berhasil.
export function missionDone(s, id) {
  const m = s.missions?.[id]; if (!m) return false; const st = s.stats[id]; const h = s.hands[id].length;
  switch (m) {
    case 'm1': return s.winner === id && WILD.has(st.last);
    case 'm2': return st.plus >= 3;
    case 'm3': return st.draws <= 2;
    case 'm4': return st.maxCombo >= 3;
    case 'm5': return st.penalty >= 6;
    case 'm6': return st.rev >= 2;
    case 'm7': return st.shield >= 1;
    case 'm8': return h <= 3;
  }
  return false;
}
export function roundScore(s) {
  const pts = Object.fromEntries(s.players.map(p => [p, 0])); if (!s.winner) return { pts, base: 0, missions: {} };
  const winners = s.teams ? s.players.filter(p => s.teams[p] === s.teams[s.winner]) : [s.winner];
  const base = s.players.filter(p => !winners.includes(p)).reduce((t, p) => t + s.hands[p].reduce((a, c) => a + cardValue(c), 0), 0);
  winners.forEach(p => { pts[p] += base; });
  const missions = {};
  for (const p of s.players) { const ok = missionDone(s, p); missions[p] = { id: s.missions?.[p] || null, ok }; if (ok) pts[p] += MISSIONS[s.missions[p]].bonus; }
  return { pts, base, winners, missions };
}

// ---------- Bot sederhana ----------
function bestColor(hand) {
  const c = { R: 0, Y: 0, G: 0, B: 0 }; for (const x of hand) if (c[x.c] !== undefined) c[x.c]++;
  return Object.keys(c).sort((a, b) => c[b] - c[a])[0];
}
export function botMove(s, id, rng = Math.random) {
  const hand = s.hands[id]; const opp = (p) => p !== id && (!s.teams || s.teams[p] !== s.teams[id]);
  const n = s.players.length; const next = s.players[mod(s.turn + s.dir, n)];
  if (s.drew) {
    const c = hand.find(x => x.id === s.drew);
    if (c && isPlayable(s, c)) return mk(c);
    return { type: 'pass' };
  }
  const playable = hand.filter(c => isPlayable(s, c));
  if (s.pending > 0) {
    const pick = playable.find(c => c.v === 'p4') || playable.find(c => c.v === 'p2') || playable.find(c => c.v === 'shield');
    return pick ? mk(pick) : { type: 'draw' };
  }
  if (!playable.length) return { type: 'draw' };
  const threat = opp(next) && s.hands[next].length <= 2;
  const nonWild = playable.filter(c => !WILD.has(c.v));
  const attack = nonWild.filter(c => ['p2', 'skip', 'rev'].includes(c.v));
  let pick;
  if (threat && attack.length) pick = attack[0];
  else if (nonWild.length) {
    const col = bestColor(hand.filter(c => !WILD.has(c.v)));
    pick = nonWild.filter(c => c.c === col).sort((a, b) => cardValue(b) - cardValue(a))[0] || nonWild.sort((a, b) => cardValue(b) - cardValue(a))[0];
  } else {
    const fewest = s.players.filter(opp).sort((a, b) => s.hands[a].length - s.hands[b].length)[0];
    pick = playable.find(c => c.v === 'swap' && fewest && s.hands[fewest].length < hand.length - 1) || playable.find(c => c.v !== 'swap') || playable[0];
  }
  return mk(pick);
  function mk(c) {
    let cards = [c.id];
    if (s.opts.mode === 'seru' && isNumber(c) && !s.drew && s.pending === 0) cards = [c.id, ...hand.filter(x => x.id !== c.id && x.v === c.v).map(x => x.id)];
    const rest = hand.filter(x => !cards.includes(x.id));
    const color = WILD.has(c.v) ? (bestColor(rest) || COLORS[Math.floor(rng() * 4)]) : null;
    let target = null;
    if (c.v === 'swap') target = s.players.filter(opp).sort((a, b) => s.hands[a].length - s.hands[b].length)[0] || s.players.find(p => p !== id);
    if (c.v === 'peek') target = s.players.find(opp) || s.players.find(p => p !== id);
    return { type: 'play', cards, color, target };
  }
}

export function applyMove(s, id, mv, rng = Math.random) {
  if (mv.type === 'play') return play(s, id, mv.cards, mv.color, mv.target, rng);
  if (mv.type === 'draw') return draw(s, id, rng);
  if (mv.type === 'pass') return pass(s, id);
  if (mv.type === 'partner') return passToPartner(s, id, mv.card);
  throw new Error('Langkah tidak dikenal');
}

// Database (Firebase) membuang larik/objek kosong; pulihkan bentuk lengkap sebelum dipakai mesin.
export function normalizeState(s) {
  if (!s) return s;
  s.hands = s.hands || {}; for (const p of s.players) s.hands[p] = s.hands[p] || [];
  s.draw = s.draw || []; s.discard = s.discard || []; s.exposed = s.exposed || {}; s.called = s.called || {};
  s.passUsed = s.passUsed || {}; s.pendingBy = s.pendingBy || {}; s.pending = s.pending || 0; s.pendingType = s.pendingType || null;
  s.drew = s.drew || null; s.teams = s.teams || null; s.missions = s.missions || null; s.peek = s.peek || null; s.winner = s.winner || null;
  s.stats = s.stats || {}; for (const p of s.players) s.stats[p] = { plus: 0, draws: 0, maxCombo: 0, penalty: 0, rev: 0, shield: 0, kilat: 0, last: null, ...(s.stats[p] || {}) };
  return s;
}
export function normalizePub(p) {
  if (!p) return p;
  return { ...p, exposed: p.exposed || [], counts: p.counts || {}, passUsed: p.passUsed || {}, teams: p.teams || null, pending: p.pending || 0, pendingType: p.pendingType || null, last: p.last || null, winner: p.winner || null };
}

// Tampilan publik (tanpa isi kartu siapa pun).
export function publicView(s) {
  return {
    players: s.players, counts: Object.fromEntries(s.players.map(p => [p, s.hands[p].length])), top: top(s), color: s.color, dir: s.dir,
    turn: cur(s), pending: s.pending, pendingType: s.pendingType, drewBy: s.drew ? cur(s) : null, seq: s.seq, exposed: Object.keys(s.exposed),
    deck: s.draw.length, teams: s.teams, last: s.last, winner: s.winner, opts: s.opts, passUsed: s.passUsed,
  };
}
