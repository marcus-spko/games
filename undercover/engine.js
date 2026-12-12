// Mesin aturan The Undercover Samurai — fungsi murni (tanpa tampilan, tanpa database),
// sehingga bisa diuji otomatis. Semua keacakan lewat parameter rng (default Math.random).

export const SAMURAI = 'samurai', NINJA = 'ninja', RONIN = 'ronin';
export const MIN_PLAYERS = 3, MAX_PLAYERS = 8;

export const ROLE_INFO = {
  samurai: { name: 'Samurai', icon: '⚔️', goal: 'Temukan dan singkirkan semua penyusup.' },
  ninja:   { name: 'Ninja',   icon: '🥷', goal: 'Katamu sedikit berbeda. Berbaur dan bertahan sampai akhir.' },
  ronin:   { name: 'Ronin',   icon: '🍂', goal: 'Kamu tidak punya kata. Berbaur, atau tebak kata Samurai saat tersingkir.' },
};

// Komposisi default (rancangan v0.3 bagian 4). 4 pemain: penyusup diacak Ninja/Ronin.
export function composition(n, rng = Math.random) {
  switch (n) {
    case 3: return { samurai: 2, ninja: 1, ronin: 0 };
    case 4: return rng() < 0.5 ? { samurai: 3, ninja: 1, ronin: 0 } : { samurai: 3, ninja: 0, ronin: 1 };
    case 5: return { samurai: 3, ninja: 1, ronin: 1 };
    case 6: return { samurai: 4, ninja: 1, ronin: 1 };
    case 7: return { samurai: 4, ninja: 2, ronin: 1 };
    case 8: return { samurai: 5, ninja: 2, ronin: 1 };
    default: throw new Error(`Jumlah pemain ${n} di luar 3–8`);
  }
}

// Komposisi manual dari host: dicek agar masuk akal.
export function validComposition(c, n) {
  const imp = c.ninja + c.ronin;
  if (c.samurai + imp !== n) return 'Jumlah peran harus sama dengan jumlah pemain.';
  if (imp < 1) return 'Minimal ada 1 penyusup (Ninja atau Ronin).';
  if (c.samurai < 2) return 'Minimal ada 2 Samurai.';
  if (c.samurai <= imp) return 'Samurai harus lebih banyak dari penyusup.';
  return null;
}

// Pembagian peran adil: peluang menjadi penyusup lebih besar bagi yang jarang mendapatkannya.
// players: [{id, key}], history: {key: {games, imp}}
export function impostorWeight(h) {
  const games = h?.games || 0, imp = h?.imp || 0;
  return (games + 2) / (imp + 1);
}

export function assignRoles(players, comp, history = {}, rng = Math.random) {
  const pool = players.map(p => ({ ...p, w: impostorWeight(history[p.key]) }));
  const impostors = [];
  const nImp = comp.ninja + comp.ronin;
  for (let k = 0; k < nImp; k++) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let x = rng() * total, idx = 0;
    while (idx < pool.length - 1 && x >= pool[idx].w) { x -= pool[idx].w; idx++; }
    impostors.push(pool.splice(idx, 1)[0]);
  }
  shuffle(impostors, rng);
  const roles = {};
  impostors.forEach((p, i) => { roles[p.id] = i < comp.ronin ? RONIN : NINJA; });
  pool.forEach(p => { roles[p.id] = SAMURAI; });
  return roles;
}

export function shuffle(arr, rng = Math.random) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Pilih pasangan kata. mix: {umum, medis, sm} bobot persen. used: Set id yang sudah keluar.
// Kategori yang habis direset (semua id-nya dianggap belum keluar lagi).
export function pickPair(bank, mix, used = new Set(), retired = new Set(), rng = Math.random) {
  const cats = Object.keys(mix).filter(c => mix[c] > 0 && bank.some(p => p.cat === c && !retired.has(p.id)));
  if (!cats.length) throw new Error('Tidak ada kategori kata yang aktif.');
  const total = cats.reduce((s, c) => s + mix[c], 0);
  let x = rng() * total, cat = cats[cats.length - 1];
  for (const c of cats) { if (x < mix[c]) { cat = c; break; } x -= mix[c]; }
  const inCat = bank.filter(p => p.cat === cat && !retired.has(p.id));
  let fresh = inCat.filter(p => !used.has(p.id));
  let resetCat = null;
  if (!fresh.length) { fresh = inCat; resetCat = cat; }
  const pair = fresh[Math.floor(rng() * fresh.length)];
  return { pair, resetCat };
}

// Kata milik Samurai diacak (A atau B).
export function wordsFor(pair, rng = Math.random) {
  const flip = rng() < 0.5;
  return flip
    ? { samuraiWord: pair.b, ninjaWord: pair.a, samuraiSyn: pair.synB, ninjaSyn: pair.synA }
    : { samuraiWord: pair.a, ninjaWord: pair.b, samuraiSyn: pair.synA, ninjaSyn: pair.synB };
}

// Urutan petunjuk acak; Ronin tidak pernah mendapat giliran pertama (bila ada pemain lain).
export function turnOrder(aliveIds, roles, rng = Math.random) {
  const order = shuffle([...aliveIds], rng);
  if (order.length > 1 && roles[order[0]] === RONIN) {
    const j = order.findIndex(id => roles[id] !== RONIN);
    if (j > 0) [order[0], order[j]] = [order[j], order[0]];
  }
  return order;
}

// Hitung suara. votes: {pemilih: target}. candidates: id yang sah dipilih.
export function tally(votes, candidates) {
  const counts = Object.fromEntries(candidates.map(c => [c, 0]));
  for (const t of Object.values(votes || {})) if (t in counts) counts[t]++;
  const max = Math.max(0, ...Object.values(counts));
  const top = max > 0 ? candidates.filter(c => counts[c] === max) : [...candidates];
  return { counts, max, top };
}

// Kondisi menang. alive: array id yang masih hidup.
export function checkWin(alive, roles) {
  const imp = alive.filter(id => roles[id] !== SAMURAI).length;
  const sam = alive.length - imp;
  if (imp === 0) return SAMURAI;
  if (sam <= 1) return 'impostor';
  return null;
}

// Poin (v0.2 bagian 6): Samurai menang +2 per Samurai; penyusup menang: Ninja +10, Ronin +6;
// Ronin menebak benar: hanya Ronin itu +6. Diberikan ke seluruh anggota tim pemenang.
export function points(winner, roles, roninWinnerId = null) {
  const pts = Object.fromEntries(Object.keys(roles).map(id => [id, 0]));
  if (winner === 'ronin') { pts[roninWinnerId] = 6; return pts; }
  for (const [id, r] of Object.entries(roles)) {
    if (winner === SAMURAI && r === SAMURAI) pts[id] = 2;
    if (winner === 'impostor' && r === NINJA) pts[id] = 10;
    if (winner === 'impostor' && r === RONIN) pts[id] = 6;
  }
  return pts;
}

export function normalize(s) {
  return (s || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function editDistance(a, b) {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 1) return 2;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

// Tebakan Ronin cocok bila sama dengan kata Samurai atau sinonimnya (abaikan huruf besar, tanda baca,
// spasi). Salah ketik 1 huruf ditoleransi untuk kata ≥ 5 huruf. Selain itu: pemain lain memilih terima/tolak.
export function matchGuess(guess, word, synonyms = []) {
  const g = normalize(guess);
  if (!g) return false;
  for (const t of [word, ...synonyms].map(normalize).filter(Boolean)) {
    if (g === t || g.replace(/ /g, '') === t.replace(/ /g, '')) return true;
    if (t.length >= 5 && editDistance(g, t) <= 1) return true;
  }
  return false;
}

// Kode room 4 huruf tanpa huruf yang mudah tertukar (I, O, 0, 1).
export function roomCode(rng = Math.random, len = 4) {
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  return Array.from({ length: len }, () => A[Math.floor(rng() * A.length)]).join('');
}

export function nameKey(name) {
  return normalize(name).replace(/ /g, '_').slice(0, 30) || 'pemain';
}
