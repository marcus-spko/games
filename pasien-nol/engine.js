// Mesin aturan Pasien Nol — fungsi murni (tanpa tampilan/database), bisa diuji otomatis.
// Aturan inti (disetujui 12 Des 2026): Infeksi + inkubasi 1 malam, 1 Pasien Nol di awal.

export const PN = 'pn', INF = 'inf', DOK = 'dok', EPI = 'epi', WAR = 'war';
export const MIN_PLAYERS = 4, MAX_PLAYERS = 8;
export const isTeam = (r) => r === PN || r === INF;

export const THEMES = {
  medis: {
    title: 'Pasien Nol', icon: '🦠',
    role: { pn: 'Pasien Nol', inf: 'Terinfeksi', dok: 'Dokter', epi: 'Epidemiolog', war: 'Warga' },
    roleIcon: { pn: '🦠', inf: '🤒', dok: '🩺', epi: '🔬', war: '🧑' },
    team: 'tim Infeksi', healthy: 'tim Sehat', jail: 'dikarantina', jailNoun: 'Karantina',
    statusBad: 'Terinfeksi', statusGood: 'Sehat', pos: 'Positif', neg: 'Negatif',
    act: { team: 'Pilih siapa yang ditulari malam ini', dok: 'Pilih siapa yang kamu lindungi', epi: 'Pilih siapa yang kamu tes', war: 'Warga tidak punya aksi malam. Pilih nama siapa saja agar tidak ketahuan.' },
    goal: {
      pn: 'Tulari semua orang. Setiap malam pilih satu target; setelah satu malam masa inkubasi ia menjadi timmu.',
      inf: 'Kamu tertular dan kini tim Infeksi. Bersama Pasien Nol, tulari yang lain tanpa ketahuan.',
      dok: 'Setiap malam lindungi satu orang dari penularan. Tidak boleh orang yang sama dua malam berturut-turut; dirimu sendiri hanya sekali per game.',
      epi: 'Setiap malam tes satu orang. Hasil tes bisa keliru, dan orang yang masih masa inkubasi selalu terbaca negatif.',
      war: 'Temukan dan karantina semua yang terinfeksi lewat diskusi dan voting.',
    },
    newInf: 'Kamu tertular! Mulai malam ini kamu tim Infeksi.',
    night: 'Malam tiba. Semua pemain, lakukan aksi di HP masing-masing.',
    morning: 'Pagi tiba. Mari berdiskusi, siapa yang terinfeksi?',
    winTeam: '🦠 Tim Infeksi menang!', winGood: '🩺 Tim Sehat menang!',
  },
  desa: {
    title: 'Ninja Penyusup di Desa Samurai', icon: '🏯',
    role: { pn: 'Ninja Bayangan', inf: 'Ninja Rekrutan', dok: 'Tabib', epi: 'Mata-mata', war: 'Penduduk Desa' },
    roleIcon: { pn: '🥷', inf: '🗡️', dok: '🌿', epi: '👁️', war: '🧑‍🌾' },
    team: 'klan Ninja', healthy: 'warga desa', jail: 'dipenjara', jailNoun: 'Penjara',
    statusBad: 'Ninja', statusGood: 'Penduduk', pos: 'Ninja', neg: 'Bukan ninja',
    act: { team: 'Pilih siapa yang direkrut malam ini', dok: 'Pilih siapa yang kamu jaga', epi: 'Pilih siapa yang kamu selidiki', war: 'Penduduk tidak punya aksi malam. Pilih nama siapa saja agar tidak ketahuan.' },
    goal: {
      pn: 'Rekrut seluruh desa. Setiap malam pilih satu target; satu malam kemudian ia bergabung dengan klanmu.',
      inf: 'Kamu direkrut dan kini anggota klan Ninja. Bantu Ninja Bayangan merekrut yang lain.',
      dok: 'Setiap malam jaga satu orang dari perekrutan. Tidak boleh orang yang sama dua malam berturut-turut; dirimu sendiri hanya sekali per game.',
      epi: 'Setiap malam selidiki satu orang. Laporanmu bisa keliru, dan orang yang baru direkrut belum terdeteksi.',
      war: 'Temukan dan penjarakan semua ninja lewat diskusi dan voting.',
    },
    newInf: 'Kamu direkrut! Mulai malam ini kamu anggota klan Ninja.',
    night: 'Malam tiba di desa. Semua pemain, lakukan aksi di HP masing-masing.',
    morning: 'Pagi tiba. Siapa ninja di antara kita?',
    winTeam: '🥷 Klan Ninja menang!', winGood: '🏯 Warga desa menang!',
  },
};

export function composition(n) {
  if (n < MIN_PLAYERS || n > MAX_PLAYERS) throw new Error(`Pasien Nol butuh ${MIN_PLAYERS}–${MAX_PLAYERS} pemain`);
  // 4 pemain: tanpa Epidemiolog (simulasi: tim Sehat menang 48–61%; dengan Epidemiolog 57–68%).
  return n === 4 ? { pn: 1, dok: 1, epi: 0, war: 2 } : { pn: 1, dok: 1, epi: 1, war: n - 3 };
}

export function shuffle(a, rng = Math.random) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Pembagian adil: peluang menjadi Pasien Nol lebih besar bagi yang jarang mendapatkannya.
export function assignRoles(players, history = {}, rng = Math.random) {
  const pool = players.map(p => ({ ...p, w: ((history[p.key]?.games || 0) + 2) / ((history[p.key]?.pn || 0) + 1) }));
  const total = pool.reduce((s, p) => s + p.w, 0);
  let x = rng() * total, idx = 0;
  while (idx < pool.length - 1 && x >= pool[idx].w) { x -= pool[idx].w; idx++; }
  const roles = { [pool[idx].id]: PN };
  const rest = shuffle(pool.filter((_, i) => i !== idx).map(p => p.id), rng);
  const comp = composition(players.length);
  roles[rest[0]] = DOK;
  let k = 1; if (comp.epi) roles[rest[k++]] = EPI;
  rest.slice(k).forEach(id => { roles[id] = WAR; });
  return roles;
}

export const teamOf = (roles, alive) => alive.filter(id => isTeam(roles[id]));
export const healthyOf = (roles, alive) => alive.filter(id => !isTeam(roles[id]));

export function checkWin(roles, alive) {
  const t = teamOf(roles, alive).length, h = alive.length - t;
  if (t === 0) return 'good';
  if (t >= h) return 'team';
  return null;
}

// Pilihan yang sah untuk aksi malam.
export function actionTargets(uid, roles, alive, st) {
  const r = roles[uid];
  if (isTeam(r)) return healthyOf(roles, alive);
  if (r === DOK) return alive.filter(id => id !== st.lastProtect && (id !== uid || !st.selfUsed));
  if (r === EPI) return alive.filter(id => id !== uid);
  return alive.filter(id => id !== uid);
}
export const suspicionTargets = (uid, alive) => alive.filter(id => id !== uid);

// Awal malam: pemain yang tertular malam sebelumnya selesai masa inkubasi → pindah tim.
export function startNight(roles, alive, st) {
  const out = { roles: { ...roles }, converted: null };
  if (st.pending && alive.includes(st.pending) && !isTeam(roles[st.pending])) {
    out.roles[st.pending] = INF; out.converted = st.pending;
  }
  return out;
}

function majority(votes, valid, rng) {
  const c = {}; for (const t of votes) if (valid.includes(t)) c[t] = (c[t] || 0) + 1;
  const max = Math.max(0, ...Object.values(c));
  const top = Object.keys(c).filter(k => c[k] === max);
  return top.length ? top[Math.floor(rng() * top.length)] : null;
}

// Selesaikan malam. acts: {uid: {action, susp}}. st: {pending, lastProtect, selfUsed}. acc: akurasi tes 0–1.
export function resolveNight(roles, alive, acts, st, acc = 0.8, rng = Math.random) {
  const team = teamOf(roles, alive), healthy = healthyOf(roles, alive);
  let target = majority(team.map(u => acts[u]?.action), healthy, rng);
  if (!target && healthy.length) target = healthy[Math.floor(rng() * healthy.length)];
  const dok = alive.find(u => roles[u] === DOK);
  let protect = null, selfUsed = st.selfUsed;
  if (dok) {
    const ok = actionTargets(dok, roles, alive, st);
    protect = ok.includes(acts[dok]?.action) ? acts[dok].action : null;
    if (protect === dok) selfUsed = true;
  }
  const protectedHit = !!target && target === protect;
  const pending = target && !protectedHit ? target : null;
  const epi = alive.find(u => roles[u] === EPI);
  let test = null;
  if (epi) {
    const t = acts[epi]?.action;
    if (t && t !== epi && alive.includes(t)) {
      const truth = isTeam(roles[t]); // yang baru tertular malam ini masih inkubasi → belum terhitung
      const correct = rng() < acc;
      test = { by: epi, target: t, truth, result: correct ? truth : !truth };
    }
  }
  const susp = {};
  for (const u of alive) { const s = acts[u]?.susp; if (s && s !== u && alive.includes(s)) susp[s] = (susp[s] || 0) + 1; }
  return { target, protect, protectedHit, pending, lastProtect: protect, selfUsed, test, susp };
}

export function tally(votes, cand) {
  const c = Object.fromEntries(cand.map(x => [x, 0]));
  for (const t of Object.values(votes || {})) if (t in c) c[t]++;
  const max = Math.max(0, ...Object.values(c));
  return { counts: c, max, top: max > 0 ? cand.filter(x => c[x] === max) : [...cand] };
}

// Poin: tim Sehat menang +2 per anggota (yang tidak pernah tertular, termasuk yang dikarantina);
// tim Infeksi menang: Pasien Nol +6, Terinfeksi +3.
export function points(winner, finalRoles) {
  const pts = {};
  for (const [u, r] of Object.entries(finalRoles)) {
    pts[u] = winner === 'good' ? (isTeam(r) ? 0 : 2) : winner === 'team' ? (r === PN ? 6 : r === INF ? 3 : 0) : 0;
  }
  return pts;
}

export { roomCode, nameKey } from '../undercover/engine.js';
