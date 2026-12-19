// Mesin aturan Ninja Penyusup (dulu Pasien Nol) — fungsi murni, bisa diuji otomatis.
// v0.4 (20 Des 2026, keputusan dr. Marcus): mirip Werewolf asli.
//   - Ninja MEMBUNUH satu orang tiap malam (bukan merekrut); korban tersingkir dan perannya dibuka saat pagi.
//   - Tema medis dihapus; hanya tema desa samurai. Tanpa tokoh samaran.
//   - Tiap pagi: Laporan Kepala Desa (korban/selamat) + satu "Kabar dari pasar": Saksi / Jejak bersih / Kabar angin.
//   - Fitnah: sekali per game, klan Ninja memilih dua nama untuk kabar "Saksi" pagi berikutnya.
//   - Jumlah ninja diumumkan sejak awal (seperti Werewolf asli).
//   - Bila ada 2 ninja (7–8 pemain), malam pertama tenang: para ninja baru saling menemukan, belum menyerang.
// Angka komposisi & peluang kabar disetel lewat simulasi (tests/pasien-nol.test.mjs + tools/sim-ninja.mjs).

export const NIN = 'nin', TAB = 'tab', MAT = 'mat', PEN = 'pen';
export const MIN_PLAYERS = 4, MAX_PLAYERS = 8;
export const isNinja = (r) => r === NIN;
export const ROLES = [NIN, TAB, MAT, PEN];

// komposisi per jumlah pemain (hasil simulasi 20 Des 2026; lihat docs)
// simulasi kasar 20.000 game/baris, peluang desa menang: 4: 46–58%, 5: 42–55%, 6: 58–69%, 7: 42–61%, 8: 46–65%
export const COMP = {
  4: { nin: 1, tab: 0, mat: 1, pen: 2 },
  5: { nin: 1, tab: 0, mat: 1, pen: 3 },
  6: { nin: 1, tab: 1, mat: 0, pen: 4 },
  7: { nin: 2, tab: 1, mat: 1, pen: 3 },
  8: { nin: 2, tab: 1, mat: 1, pen: 4 },
};
// malam tenang: malam pertama tanpa serangan bila ninjanya dua
export const quietNight = (night, ninjaCount) => night === 1 && ninjaCount >= 2;
// peluang kabar: jenis kabar per pagi (acak, tanpa pola tetap supaya Fitnah tidak ketahuan) + keandalan "Saksi"
export const CLUE = { weights: { saksi: 0.4, bersih: 0.3, angin: 0.3 }, saksiTrue: 0.7, anginSize: 3 };

export function composition(n) {
  if (n < MIN_PLAYERS || n > MAX_PLAYERS) throw new Error(`Ninja Penyusup butuh ${MIN_PLAYERS}–${MAX_PLAYERS} pemain`);
  return { ...COMP[n] };
}

export function shuffle(a, rng = Math.random) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const pick = (a, rng) => a[Math.floor(rng() * a.length)];

// Pembagian adil: peluang menjadi Ninja lebih besar bagi yang jarang mendapatkannya (riwayat grup: games, pn = kali jadi ninja).
export function assignRoles(players, history = {}, rng = Math.random) {
  const comp = composition(players.length); const roles = {};
  let pool = players.map(p => ({ id: p.id, w: ((history[p.key]?.games || 0) + 2) / ((history[p.key]?.pn || 0) + 1) }));
  for (let k = 0; k < comp.nin; k++) {
    const total = pool.reduce((s, p) => s + p.w, 0); let x = rng() * total, idx = 0;
    while (idx < pool.length - 1 && x >= pool[idx].w) { x -= pool[idx].w; idx++; }
    roles[pool[idx].id] = NIN; pool = pool.filter((_, i) => i !== idx);
  }
  const rest = shuffle(pool.map(p => p.id), rng); let k = 0;
  for (let i = 0; i < comp.tab; i++) roles[rest[k++]] = TAB;
  for (let i = 0; i < comp.mat; i++) roles[rest[k++]] = MAT;
  rest.slice(k).forEach(id => { roles[id] = PEN; });
  return roles;
}

export const ninjasOf = (roles, alive) => alive.filter(id => isNinja(roles[id]));
export const villageOf = (roles, alive) => alive.filter(id => !isNinja(roles[id]));
export function checkWin(roles, alive) {
  const n = ninjasOf(roles, alive).length;
  if (n === 0) return 'good';
  if (n >= alive.length - n) return 'team';
  return null;
}

// pilihan sah aksi malam
export function actionTargets(uid, roles, alive, st = {}) {
  const r = roles[uid];
  if (isNinja(r)) return villageOf(roles, alive);
  if (r === TAB) return alive.filter(id => id !== st.lastProtect && (id !== uid || !st.selfUsed));
  return alive.filter(id => id !== uid);
}
export const fitnahTargets = (uid, roles, alive) => alive.filter(id => id !== uid);

function majority(votes, valid, rng) {
  const c = {}; for (const t of votes) if (valid.includes(t)) c[t] = (c[t] || 0) + 1;
  const max = Math.max(0, ...Object.values(c));
  const top = Object.keys(c).filter(k => c[k] === max);
  return top.length ? pick(top, rng) : null;
}

// Selesaikan malam. acts: {uid: {action, susp, fitnah?: [a, b]}}. st: {lastProtect, selfUsed, fitnahUsed, quiet}. acc: akurasi Mata-mata.
export function resolveNight(roles, alive, acts, st = {}, acc = 1, rng = Math.random) {
  const ninjas = ninjasOf(roles, alive), village = villageOf(roles, alive);
  let target = st.quiet ? null : majority(ninjas.map(u => acts[u]?.action), village, rng);
  if (!target && !st.quiet && village.length) target = pick(village, rng); // waktu habis tanpa pilihan: sasaran diundi
  const tab = alive.find(u => roles[u] === TAB);
  let protect = null, selfUsed = !!st.selfUsed;
  if (tab) {
    const a = acts[tab]?.action;
    protect = actionTargets(tab, roles, alive, st).includes(a) ? a : null;
    if (protect === tab) selfUsed = true;
  }
  const saved = !!target && target === protect;
  const victim = target && !saved ? target : null;
  const mat = alive.find(u => roles[u] === MAT);
  let check = null;
  if (mat) {
    const t = acts[mat]?.action;
    if (t && t !== mat && alive.includes(t)) {
      const truth = isNinja(roles[t]); const ok = rng() < acc;
      check = { by: mat, target: t, truth, result: ok ? truth : !truth };
    }
  }
  // Fitnah: sekali per game, dipakai bila ada ninja hidup yang mengirimnya
  let fitnah = null, fitnahUsed = !!st.fitnahUsed;
  if (!fitnahUsed) for (const u of ninjas) {
    const f = acts[u]?.fitnah; if (!Array.isArray(f) || f.length !== 2 || f[0] === f[1]) continue;
    if (f.every(x => alive.includes(x) && x !== victim)) { fitnah = [...f]; fitnahUsed = true; break; }
  }
  const susp = {};
  for (const u of alive) { const s = acts[u]?.susp; if (s && s !== u && alive.includes(s)) susp[s] = (susp[s] || 0) + 1; }
  return { target, protect, saved, victim, lastProtect: protect, selfUsed, check, fitnah, fitnahUsed, susp };
}

// Kabar dari pasar untuk pagi ini. aliveAfter = yang masih hidup setelah korban malam ini.
// st.cleared: nama yang pernah dinyatakan bersih. fitnah: pasangan nama pilihan klan Ninja (menggantikan kabar pagi ini).
export function makeClue(roles, aliveAfter, st = {}, fitnah = null, rng = Math.random, cfg = CLUE) {
  const ninjas = ninjasOf(roles, aliveAfter), village = villageOf(roles, aliveAfter);
  if (!ninjas.length || !village.length) return null;
  if (fitnah) return { type: 'saksi', names: shuffle([...fitnah], rng), fitnah: true };
  const cleared = new Set(st.cleared || []);
  const opts = { ...cfg.weights };
  const freshClean = village.filter(u => !cleared.has(u));
  if (!freshClean.length) delete opts.bersih;
  if (aliveAfter.length <= cfg.anginSize) delete opts.angin; // "salah satu dari semua yang tersisa" tidak berguna
  if (village.length < 2) delete opts.saksi;
  const keys = Object.keys(opts); if (!keys.length) return null;
  let x = rng() * keys.reduce((s, k) => s + opts[k], 0), type = keys[keys.length - 1];
  for (const k of keys) { if (x < opts[k]) { type = k; break; } x -= opts[k]; }
  if (type === 'bersih') return { type, names: [pick(freshClean, rng)] };
  if (type === 'angin') {
    const n1 = pick(ninjas, rng); const others = shuffle(aliveAfter.filter(u => u !== n1), rng).filter(u => !isNinja(roles[u])).slice(0, cfg.anginSize - 1);
    return { type, names: shuffle([n1, ...others], rng) };
  }
  // saksi: dengan peluang saksiTrue salah satunya ninja
  if (rng() < cfg.saksiTrue) return { type, names: shuffle([pick(ninjas, rng), pick(village, rng)], rng) };
  const two = shuffle([...village], rng).slice(0, 2);
  return { type, names: two };
}

export function tally(votes, cand) {
  const c = Object.fromEntries(cand.map(x => [x, 0]));
  for (const t of Object.values(votes || {})) if (t in c) c[t]++;
  const max = Math.max(0, ...Object.values(c));
  return { counts: c, max, top: max > 0 ? cand.filter(x => c[x] === max) : [...cand] };
}

// Poin: desa menang +2 untuk tiap warga desa (hidup atau tersingkir); klan Ninja menang: +6 bila ninjanya satu, +4 per ninja bila dua.
export function points(winner, roles) {
  const nin = Object.values(roles).filter(isNinja).length; const pts = {};
  for (const [u, r] of Object.entries(roles)) pts[u] = winner === 'good' ? (isNinja(r) ? 0 : 2) : winner === 'team' ? (isNinja(r) ? (nin > 1 ? 4 : 6) : 0) : 0;
  return pts;
}

// Pilihan narasi yang sama di semua HP: indeks dari kode game + malam.
export function storyIndex(seed, n) { let h = 2166136261; for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % n; }

export { roomCode, nameKey } from '../undercover/engine.js';
