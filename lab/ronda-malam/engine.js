// Ronda Malam — aturan versi uji (2 hari + 2 malam). Murni aturan, tanpa tampilan, supaya bisa diuji bot.
export const ROADS = [0, 1, 2]; // kiri, tengah, kanan
export const PLOTS = 4;
export const NIGHTS = 2;
export const GUARDS = {
  sari: { name: 'Bu Sari', job: 'penjual jamu, mantan pelari', best: 'tuyul', dps: 2.2, reach: 0.24, y: 0.7, step: 1.2, hold: false },
  darto: { name: 'Pak Darto', job: 'hansip, mantan pesilat', best: 'buto', dps: 2.0, reach: 0.12, y: 0.68, step: 2.8, hold: true },
  wulan: { name: 'Mbah Wulan', job: 'pemilik warung, mantan pemanah', best: 'celeng', dps: 1.5, reach: 0.5, y: 0.86, step: 2.2, hold: false },
};
export const FOES = {
  tuyul: { name: 'Tuyul', hp: 22, v: 0.08, take: 8 },
  celeng: { name: 'Celeng', hp: 75, v: 0.06, take: 14, fence: 6 },
  buto: { name: 'Buto', hp: 260, v: 0.028, take: 30, fence: 4 },
};
export const R = { start: 40, yield: [20, 8, 4, 2], fenceCost: 0, torchCost: 0, fenceHp: 70, torchSlow: 0.65, match: 2, lvl: 0.6, tired: 1.8, freeze: 3, actions: 3, gather: 4 };
export const STARS = [1, 40, 65]; // beras akhir untuk 1, 2, 3 bintang

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Rencana satu malam: 3 gelombang. Tiap gelombang mengacak lagi jenis makhluk dan jalannya, jadi penjaga harus berpindah.
export const WAVES = [2, 23, 44];
const SET = [
  [{ tuyul: 2 }, { tuyul: 1, celeng: 1 }, { tuyul: 3, celeng: 1 }],
  [{ tuyul: 3, celeng: 1 }, { tuyul: 2, celeng: 2 }, { tuyul: 3, celeng: 1, buto: 1 }],
];
function plan(night, r) {
  const w = []; let last = null;
  SET[night - 1].forEach((set, i) => {
    let rd; do rd = shuffle(ROADS, r); while (last && rd.some((x, k) => x === last[k])); last = rd; // jalan tiap jenis selalu berubah
    let n = 0; ['tuyul', 'celeng', 'buto'].forEach((k, ki) => { for (let c = 0; c < (set[k] || 0); c++) w.push({ t: WAVES[i] + (k === 'buto' ? 0 : ki * 2) + c * 3.2 + r(), k, wave: i, road: rd[(ki + (c >= 2 ? 1 : 0)) % 3] }); });
  });
  return w.sort((a, b) => a.t - b.t);
}
export function newGame(seed = 1) {
  const r = rng(seed); const plans = [plan(1, r), plan(2, r)];
  return { seed, day: 1, phase: 'story', rice: R.start, plots: 0, fence: [0, 0, 0], torch: [false, false, false], actions: R.actions, done: [], story: null, bells: 1, plans,
    g: Object.fromEntries(Object.keys(GUARDS).map((k, i) => [k, { road: i === 0 ? 0 : i === 1 ? 1 : 2, to: null, left: 0, lvl: 0, tired: false }])),
    t: 0, foes: [], next: 0, frozen: 0, nid: 1, ev: [], stats: { stolen: 0, trampled: 0, beaten: 0, saved: 0, moves: 0, choices: [] }, snap: null };
}
// forecast(s)[gelombang][jalan] = { tuyul: n, celeng: n, buto: n }
export const forecast = (s) => WAVES.map((_, w) => ROADS.map((rd) => { const o = {}; for (const e of s.plans[s.day - 1]) if (e.road === rd && e.wave === w) o[e.k] = (o[e.k] || 0) + 1; return o; }));

export const STORIES = {
  1: { who: 'Mbok Darmi', text: 'Mbok Darmi kehabisan beras untuk cucunya. Ia meminta 8 beras.', yes: 'Beri 8 beras', yesInfo: 'Ia ikut ronda: kentongan bisa dipukul 2 kali tiap malam', no: 'Tolak dengan halus', noInfo: 'Beras tetap utuh' },
  2: { who: 'Ujang', text: 'Ujang ingin belajar silat dari Pak Darto seharian ini.', yes: 'Izinkan', yesInfo: 'Pak Darto naik 1 tingkat tanpa lelah, tetapi hari ini tersisa 2 tindakan', no: 'Lain kali saja', noInfo: 'Tetap 3 tindakan' },
};
export function answer(s, yes) {
  if (s.phase !== 'story') return; s.stats.choices.push(yes ? 'ya' : 'tidak');
  if (yes) { if (s.day === 1) { s.rice -= 8; s.helper = true; } else { s.g.darto.lvl++; s.actions--; } }
  s.bells = s.helper ? 2 : 1; s.phase = 'day'; s.snap = null; s.snap = JSON.stringify({ rice: s.rice, plots: s.plots, fence: s.fence, torch: s.torch, actions: s.actions, done: s.done, g: s.g });
}
export function canDo(s, a) {
  if (s.phase !== 'day') return 'Bukan waktunya'; if (s.actions <= 0) return 'Tindakan hari ini habis';
  if (a.k === 'tanam') return s.plots >= PLOTS ? 'Semua petak sudah ditanami' : null;
  if (a.k === 'pagar') return s.rice <= R.fenceCost && R.fenceCost ? 'Beras tidak cukup' : a.road !== undefined && s.fence[a.road] >= R.fenceHp ? 'Pagar di jalan ini masih utuh' : null;
  if (a.k === 'obor') return s.rice <= R.torchCost && R.torchCost ? 'Beras tidak cukup' : a.road !== undefined && s.torch[a.road] ? 'Jalan ini sudah ada obornya' : null;
  if (a.k === 'latih') return a.who && s.g[a.who].tired ? 'Sudah berlatih hari ini' : null;
  return 'Tidak dikenal';
}
export function act(s, a) {
  const no = canDo(s, a); if (no) return no;
  if (a.k === 'tanam') s.plots++; else if (a.k === 'pagar') { s.rice -= R.fenceCost; s.fence[a.road] = R.fenceHp; } else if (a.k === 'obor') { s.rice -= R.torchCost; s.torch[a.road] = true; } else { s.g[a.who].lvl++; s.g[a.who].tired = true; }
  s.actions--; s.done.push({ d: s.day, ...a }); return null;
}
export function undoDay(s) { if (s.phase === 'day' && s.snap) { const sn = s.snap; Object.assign(s, JSON.parse(sn)); s.snap = sn; } }
export function startNight(s) { if (s.phase !== 'day') return; s.phase = 'night'; s.t = 0; s.foes = []; s.next = 0; s.frozen = 0; }

export const travel = (s, who, road) => Math.abs(s.g[who].road - road) * GUARDS[who].step * (s.g[who].tired ? R.tired : 1);
export function move(s, who, road) {
  const g = s.g[who]; if (s.phase !== 'night' || g.to !== null || g.road === road) return false;
  g.left = g.total = travel(s, who, road); g.to = road; s.stats.moves++; return true;
}
export function bell(s) { if (s.phase !== 'night' || s.bells <= 0 || s.frozen > 0) return false; s.bells--; s.frozen = R.freeze; s.ev.push({ k: 'bell' }); return true; }
export const power = (s, who, k) => GUARDS[who].dps * (1 + R.lvl * s.g[who].lvl) * (GUARDS[who].best === k ? R.match : 1);

export function step(s, dt) {
  if (s.phase !== 'night') return; s.t += dt;
  const P = s.plans[s.day - 1];
  if (s.frozen > 0) s.frozen -= dt;
  while (s.next < P.length && P[s.next].t <= s.t) { const e = P[s.next++]; s.foes.push({ id: s.nid++, k: e.k, road: e.road, y: 0, hp: FOES[e.k].hp, bag: 0, wait: 0 }); s.ev.push({ k: 'spawn', f: e.k, road: e.road }); }
  for (const who in s.g) { const g = s.g[who]; if (g.to !== null) { g.left -= dt; if (g.left <= 0) { g.road = g.to; g.to = null; s.ev.push({ k: 'arrive', who }); } } }
  // penjaga menyerang makhluk terdepan (paling dekat lumbung) dalam jangkauannya
  const held = new Set();
  for (const who in s.g) {
    const g = s.g[who], G = GUARDS[who]; g.hit = null; if (g.to !== null) continue;
    const f = s.foes.filter((x) => x.road === g.road && Math.abs(x.y - G.y) <= G.reach && x.hp > 0).sort((a, b) => (b.bag - a.bag) || (b.y - a.y))[0]; if (!f) continue;
    f.hp -= power(s, who, f.k) * dt; g.hit = f.id; if (G.hold && f.k !== 'tuyul') held.add(f.id);
    if (f.hp <= 0) { s.stats.beaten++; if (f.bag) { s.rice += f.bag; s.stats.stolen -= f.bag; s.stats.saved += f.bag; } s.ev.push({ k: 'beat', f: f.k, road: f.road, y: f.y, bag: f.bag }); }
  }
  s.foes = s.foes.filter((f) => f.hp > 0);
  for (const f of s.foes) {
    const F = FOES[f.k]; if (s.frozen > 0 || held.has(f.id)) continue;
    if (f.bag) { f.y -= F.v * dt * 1.1; if (f.y <= 0) { f.gone = true; s.ev.push({ k: 'escape', f: f.k, bag: f.bag }); } continue; }
    if (F.fence && s.fence[f.road] > 0 && f.y >= 0.5 && f.y < 0.54) { s.fence[f.road] = Math.max(0, s.fence[f.road] - F.fence * dt); f.bash = true; if (!s.fence[f.road]) s.ev.push({ k: 'fence', road: f.road }); continue; }
    f.bash = false;
    if (f.y >= 1) { f.wait += dt; if (f.wait >= R.gather * 0.35) { const b = Math.min(F.take, s.rice); s.rice -= b; f.bag = b || 0.001; s.stats.stolen += b; const tr = f.k !== 'tuyul' && s.plots > 0; if (tr) { s.plots--; s.stats.trampled++; } s.ev.push({ k: 'steal', f: f.k, bag: b, tr }); if (s.rice <= 0) { s.rice = 0; s.phase = 'lost'; s.ev.push({ k: 'lost' }); return; } } continue; }
    f.y = Math.min(1, f.y + F.v * dt * (s.torch[f.road] ? R.torchSlow : 1));
  }
  s.foes = s.foes.filter((f) => !f.gone);
  if (s.next >= P.length && !s.foes.length) dawn(s);
}
export const harvest = (n) => R.yield.slice(0, n).reduce((a, b) => a + b, 0); // petak tepi sungai paling subur, makin jauh makin sedikit
function dawn(s) {
  const h = harvest(s.plots); s.rice += h; s.lastHarvest = h; s.plots = 0; for (const w in s.g) { s.g[w].tired = false; s.g[w].to = null; }
  if (s.day >= NIGHTS) { s.phase = 'won'; s.ev.push({ k: 'won' }); return; }
  s.day++; s.phase = 'story'; s.actions = R.actions; s.ev.push({ k: 'dawn', h });
}
export const stars = (s) => (s.phase !== 'won' ? 0 : STARS.filter((x) => s.rice >= x).length);

// ---------- bot untuk menguji keseimbangan ----------
export function botNight(s, mem) { // memilih susunan penjaga terbaik; dipanggil tiap ±0,7 detik (kira-kira kecepatan reaksi manusia)
  const W = Object.keys(GUARDS); let best = null;
  const thr = s.foes.map((f) => ({ f, w: (f.bag || FOES[f.k].take) * (f.bag ? 0.9 : 0.35 + f.y) }));
  for (let c = 0; c < 27; c++) {
    const rd = [c % 3, Math.floor(c / 3) % 3, Math.floor(c / 9)]; let v = 0;
    for (const { f, w } of thr) { let d = 0; W.forEach((who, i) => { if (rd[i] === f.road) d += power(s, who, f.k) * (GUARDS[who].hold && f.k !== 'tuyul' ? 1.6 : 1); }); v += w * (1 - Math.exp(-d * 5 / f.hp)); }
    W.forEach((who, i) => { v -= travel(s, who, rd[i]) * 0.5; }); if (!best || v > best.v) best = { v, rd };
  }
  W.forEach((who, i) => { if (s.g[who].to === null) move(s, who, best.rd[i]); });
  if (s.bells && s.foes.filter((f) => f.y > 0.8 && !f.bag).length >= 2) bell(s);
}
export function play(seed, days, { bot = botNight, react = 0.7, story = [true, false], dt = 1 / 30 } = {}) {
  const s = newGame(seed); let guard = 0;
  while (s.phase !== 'won' && s.phase !== 'lost' && guard++ < 1e5) {
    if (s.phase === 'story') answer(s, story[s.day - 1]);
    else if (s.phase === 'day') { for (const a of days(s)) act(s, a); startNight(s); s._b = 0; } else { s._b -= dt; if (s._b <= 0 && bot) { bot(s); s._b = react; } step(s, dt); s.time = (s.time || 0) + dt; }
  }
  return s;
}
