// Warung Makan Oma — mesin murni (tanpa tampilan): satu shift (simulasi per langkah waktu), ekonomi harian, toko, tugas harian, simpanan.
// Satuan uang: ribu rupiah (12 = Rp12.000). Waktu: detik.

export const SHIFT_SEC = 150, LAST_ARRIVAL = 128;
export const DISHES = {
  teh: { price: 5, cost: 2, cook: 2.0, drink: true, icon: '🍵' },
  uduk: { price: 12, cost: 5, cook: 3.5, icon: '🍚' },
  goreng: { price: 8, cost: 3, cook: 3.0, icon: '🍤' },
  soto: { price: 18, cost: 7, cook: 5.0, icon: '🍲' },
  jeruk: { price: 7, cost: 3, cook: 2.0, drink: true, icon: '🍹' },
  bubur: { price: 15, cost: 6, cook: 4.5, icon: '🥣' },
};
export const START_MENU = ['teh', 'uduk', 'goreng'];
// Toko Bab 1. day = hari mulai tersedia; req = syarat barang lain.
export const SHOP = {
  soto: { cost: 250, day: 3, kind: 'recipe' },
  kompor2: { cost: 450, day: 1 },
  kipas: { cost: 350, day: 2 },
  nampan: { cost: 250, day: 2 },
  ricecooker: { cost: 400, day: 3 },
  sari: { cost: 100, day: 5, kind: 'staff', wage: 30 },
  jeruk: { cost: 150, day: 6, kind: 'recipe' },
  spanduk: { cost: 600, day: 4 },
  kompor3: { cost: 1000, day: 6, req: 'kompor2' },
  dekor: { cost: 700, day: 7 },
  bubur: { cost: 350, day: 9, kind: 'recipe' },
};
export const DAILY_COST = 20; // listrik & gas
export const CHAPTER1 = { days: 30, target: 3000, extension: 5, fine: 0.1 }; // target dikalibrasi dengan pemain-bot (lihat tests/warung-oma.calib.mjs)
export const PROTOTYPE_DAYS = 10;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clone = (o) => JSON.parse(JSON.stringify(o));
export function rng(seed) { let x = (seed >>> 0) || 1; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }

// ---------- simpanan permainan ----------
export function newSave(name = '') {
  return { v: 1, name, day: 1, money: 150, rating: 3.0, menu: [...START_MENU], owned: {}, seenScenes: {}, history: [], chapter: 1, ext: 0, totalEarned: 0, seed: Math.floor(Math.random() * 1e9) };
}
export function shopAvailable(save, id) {
  const it = SHOP[id]; if (!it || save.owned[id]) return false;
  if (save.day < it.day) return false; if (it.req && !save.owned[it.req]) return false; return true;
}
export function buy(save, id) {
  if (!shopAvailable(save, id)) throw new Error('Belum tersedia.');
  const it = SHOP[id]; if (save.money < it.cost) throw new Error('Uang tidak cukup.');
  const s = clone(save); s.money -= it.cost; s.owned[id] = true;
  if (it.kind === 'recipe') s.menu.push(id);
  if (id === 'dekor') s.rating = clamp(s.rating + 0.3, 1, 5);
  return s;
}
export function dayConfig(save) {
  const o = save.owned;
  return {
    day: save.day, menu: [...save.menu], tables: 4, slots: 2 + (o.kompor2 ? 1 : 0) + (o.kompor3 ? 1 : 0), tray: o.nampan ? 3 : 2, counter: 4,
    patience: o.kipas ? 1.25 : 1, uduk: o.ricecooker ? 1.5 : DISHES.uduk.cook, autoSeat: !!o.sari, tipBonus: o.dekor ? 0.1 : 0,
    customers: Math.round((12 + save.day * 0.5) * (0.55 + 0.15 * save.rating) * (o.spanduk ? 1.15 : 1)),
    blogger: save.day === 7, wages: o.sari ? SHOP.sari.wage : 0, rating: save.rating,
  };
}

// ---------- tugas harian ----------
const TASKS = [
  { id: 'serve', make: (d, r) => ({ n: 8 + Math.floor(d / 2) + Math.floor(r() * 3) }), reward: 30 },
  { id: 'noAngry', make: () => ({}), reward: 40 },
  { id: 'earn', make: (d) => ({ n: 150 + d * 15 }), reward: 35 },
  { id: 'dish', make: (d, r, menu) => ({ dish: menu[Math.floor(r() * menu.length)], n: 4 + Math.floor(d / 3) }), reward: 25 },
  { id: 'fast', make: (d) => ({ n: 4 + Math.floor(d / 3) }), reward: 30 },
];
export function dailyTasks(save) {
  const r = rng(save.seed + save.day * 97); const pool = [...TASKS]; const out = [];
  while (out.length < 3) { const t = pool.splice(Math.floor(r() * pool.length), 1)[0]; out.push({ id: t.id, reward: t.reward, ...t.make(save.day, r, save.menu) }); }
  return out;
}
export function taskDone(t, st) {
  if (t.id === 'serve') return st.served >= t.n;
  if (t.id === 'noAngry') return st.lost === 0 && st.served >= 5;
  if (t.id === 'earn') return st.revenue >= t.n;
  if (t.id === 'dish') return (st.dishCount[t.dish] || 0) >= t.n;
  if (t.id === 'fast') return st.fast >= t.n;
  return false;
}

// ---------- shift ----------
// Pelanggan: kind normal | family | rt (Pak RT, sabar) | blogger. state: queue | seated | eating | paid | gone
export function newShift(cfg, seed = 1) {
  const r = rng(seed); const n = cfg.customers; const arrivals = [];
  for (let i = 0; i < n; i++) arrivals.push(4 + (LAST_ARRIVAL - 4) * (i + r() * 0.8) / n);
  const custs = arrivals.map((at, i) => {
    let kind = 'normal'; const x = r();
    if (x < 0.18) kind = 'family'; else if (x < 0.26) kind = 'rt';
    return { id: i, at, kind, state: 'pending', order: makeOrder(cfg, kind, r), got: [], wait: 0, table: -1, seatedAt: 0, eat: 0, pay: 0 };
  });
  if (cfg.blogger) { const b = custs[Math.floor(n * 0.45)]; b.kind = 'blogger'; b.order = makeOrder(cfg, 'blogger', r); }
  return {
    cfg, t: 0, over: false, custs, tables: Array(cfg.tables).fill(-1), queue: [], slots: Array(cfg.slots).fill(null), counter: [], tray: [], seedR: seed,
    stats: { served: 0, lost: 0, lostQueue: 0, revenue: 0, tips: 0, ingredients: 0, dishCount: {}, fast: 0, ratingDelta: 0, combo: 0, bestCombo: 0 },
    events: [],
  };
}
function makeOrder(cfg, kind, r) {
  const foods = cfg.menu.filter(d => !DISHES[d].drink), drinks = cfg.menu.filter(d => DISHES[d].drink);
  const pick = (a) => a[Math.floor(r() * a.length)];
  if (kind === 'family') return [pick(foods), pick(foods), pick(drinks), pick(drinks)].slice(0, 3 + (r() < 0.5 ? 1 : 0));
  const o = [pick(foods)]; if (r() < 0.7 || kind === 'blogger') o.push(pick(drinks)); if (kind === 'blogger') o.push(pick(foods));
  return o;
}
export const patienceQ = (s, c) => (c.kind === 'rt' ? 30 : 18) * s.cfg.patience;
export const patienceT = (s, c) => (c.kind === 'rt' ? 55 : c.kind === 'family' ? 45 : 35) * s.cfg.patience;
const ratingMul = (c) => (c.kind === 'blogger' ? 3 : 1);
const cookTime = (s, d) => (d === 'uduk' ? s.cfg.uduk : DISHES[d].cook);
export const missing = (c) => { const left = [...c.order]; for (const g of c.got) { const i = left.indexOf(g); if (i >= 0) left.splice(i, 1); } return left; };

function event(s, e) { s.events.push({ t: s.t, ...e }); if (s.events.length > 30) s.events.shift(); }
function leave(s, c, where) {
  c.state = 'gone';
  if (where === 'table') { s.tables[c.table] = -1; s.stats.ratingDelta -= 0.15 * ratingMul(c); }
  else { s.queue = s.queue.filter(id => id !== c.id); s.stats.ratingDelta -= 0.08 * ratingMul(c); s.stats.lostQueue++; }
  s.stats.lost++; s.stats.combo = 0; event(s, { k: 'angry', c: c.id, kind: c.kind });
}
export function tick(s, dt) {
  if (s.over) return s;
  s.t += dt;
  for (const c of s.custs) {
    if (c.state === 'pending' && s.t >= c.at) { if (s.queue.length < 5) { c.state = 'queue'; c.wait = 0; s.queue.push(c.id); } else { c.state = 'gone'; s.stats.lost++; s.stats.lostQueue++; s.stats.ratingDelta -= 0.05; } }
    else if (c.state === 'queue') { c.wait += dt; if (c.wait > patienceQ(s, c)) leave(s, c, 'queue'); }
    else if (c.state === 'seated') { c.wait += dt; if (c.wait > patienceT(s, c)) leave(s, c, 'table'); }
    else if (c.state === 'eating') { c.eat += dt; if (c.eat >= 5) { c.state = 'paid'; } }
  }
  for (let i = 0; i < s.slots.length; i++) { const sl = s.slots[i]; if (sl && sl.left > 0) { sl.left -= dt; if (sl.left <= 0) { sl.left = 0; } } }
  // matang → meja saji bila ada tempat
  for (let i = 0; i < s.slots.length; i++) { const sl = s.slots[i]; if (sl && sl.left <= 0 && s.counter.length < s.cfg.counter) { s.counter.push(sl.dish); s.slots[i] = null; } }
  if (s.cfg.autoSeat) { s._seatT = (s._seatT || 0) + dt; if (s._seatT >= 3) { s._seatT = 0; if (s.queue.length && s.tables.includes(-1)) seat(s, s.queue[0]); } }
  if (s.t >= SHIFT_SEC) {
    // pelanggan yang belum dilayani saat tutup: yang sedang makan dianggap membayar, sisanya pulang tanpa marah
    for (const c of s.custs) if (c.state === 'eating' || c.state === 'paid') collectPay(s, c);
    s.over = true;
  }
  return s;
}
function seat(s, cid) {
  const c = s.custs[cid]; const ti = s.tables.indexOf(-1); if (ti < 0 || c.state !== 'queue') return false;
  s.queue = s.queue.filter(id => id !== cid); s.tables[ti] = cid; c.table = ti; c.state = 'seated'; c.wait = Math.max(0, c.wait * 0.3); c.seatedAt = s.t; return true;
}
function collectPay(s, c) {
  const bill = c.order.reduce((a, d) => a + DISHES[d].price, 0); const speed = c.servedAt - c.seatedAt;
  const tipRate = (speed <= 15 ? 0.2 : speed <= 25 ? 0.1 : 0) + s.cfg.tipBonus; const tip = Math.round(bill * tipRate);
  s.stats.revenue += bill + tip; s.stats.tips += tip; s.stats.served++; if (speed <= 15) s.stats.fast++;
  s.stats.ratingDelta += (speed <= 15 ? 0.04 : 0.025) * ratingMul(c);
  for (const d of c.order) s.stats.dishCount[d] = (s.stats.dishCount[d] || 0) + 1;
  s.stats.combo++; s.stats.bestCombo = Math.max(s.stats.bestCombo, s.stats.combo);
  if (c.table >= 0 && s.tables[c.table] === c.id) s.tables[c.table] = -1; c.state = 'done'; event(s, { k: 'pay', c: c.id, v: bill + tip, tip });
}
// Aksi pemain (ketukan). Mengembalikan true bila berhasil.
export function act(s, a) {
  if (s.over) return false;
  if (a.t === 'seat') return seat(s, a.c);
  if (a.t === 'cook') {
    if (!s.cfg.menu.includes(a.dish)) return false; const i = s.slots.indexOf(null); if (i < 0) return false;
    s.slots[i] = { dish: a.dish, left: cookTime(s, a.dish), total: cookTime(s, a.dish) }; s.stats.ingredients += DISHES[a.dish].cost; return true;
  }
  if (a.t === 'pick') { // dari meja saji ke nampan
    const i = a.i; if (i < 0 || i >= s.counter.length || s.tray.length >= s.cfg.tray) return false;
    s.tray.push(s.counter.splice(i, 1)[0]); return true;
  }
  if (a.t === 'unpick') { const i = a.i; if (i < 0 || i >= s.tray.length || s.counter.length >= s.cfg.counter) return false; s.counter.push(s.tray.splice(i, 1)[0]); return true; }
  if (a.t === 'table') { // ketuk meja: antar isi nampan yang dibutuhkan, atau ambil uang
    const cid = s.tables[a.i]; if (cid < 0) { if (s.queue.length) return seat(s, s.queue[0]); return false; }
    const c = s.custs[cid];
    if (c.state === 'paid') { collectPay(s, c); return true; }
    if (c.state !== 'seated') return false;
    let did = false;
    for (const d of missing(c)) { const k = s.tray.indexOf(d); if (k >= 0) { s.tray.splice(k, 1); c.got.push(d); did = true; c.wait = Math.max(0, c.wait - 10); } }
    if (did && !missing(c).length) { c.state = 'eating'; c.eat = 0; c.servedAt = s.t; }
    return did;
  }
  if (a.t === 'trash') { const i = a.i; if (i < 0 || i >= s.tray.length) return false; s.tray.splice(i, 1); return true; }
  return false;
}
// Penutupan hari: hitung laba, rating, tugas → simpanan baru.
export function settleDay(save, s, tasks) {
  const st = s.stats; const done = tasks.map(t => taskDone(t, st)); const bonus = tasks.reduce((a, t, i) => a + (done[i] ? t.reward : 0), 0);
  const wages = s.cfg.wages; const profit = st.revenue - st.ingredients - DAILY_COST - wages + bonus;
  const ns = clone(save);
  ns.money = Math.round(ns.money + profit); ns.totalEarned += Math.max(0, profit);
  const oldR = ns.rating; ns.rating = Math.round(clamp(oldR + st.ratingDelta, 1, 5) * 100) / 100;
  const report = { day: save.day, served: st.served, lost: st.lost, revenue: st.revenue, tips: st.tips, ingredients: st.ingredients, cost: DAILY_COST, wages, bonus, profit: Math.round(profit), rating: ns.rating, oldRating: oldR, tasksDone: done, bestCombo: st.bestCombo };
  ns.history = [...ns.history, { d: save.day, p: report.profit, r: ns.rating }].slice(-40);
  ns.day += 1;
  // akhir bab 1
  const deadline = CHAPTER1.days + ns.ext;
  if (save.day === deadline) {
    const target = chapterTarget(ns);
    if (ns.money >= target) { ns.money -= target; ns.chapter = 2; report.chapter = 'win'; }
    else if (ns.ext === 0) { ns.ext = CHAPTER1.extension; report.chapter = 'extend'; }
    else { report.chapter = 'fail'; }
  }
  return { save: ns, report };
}
export const chapterTarget = (save) => Math.round(CHAPTER1.target * (save.ext ? 1 + CHAPTER1.fine : 1));
// Bila Bab 1 gagal setelah perpanjangan: ulang bab dengan sedikit modal tambahan, barang yang sudah dibeli tetap.
export function restartChapter(save) { const s = clone(save); s.day = 1; s.ext = 0; s.money = Math.max(s.money, 0) + 200; s.rating = Math.max(s.rating, 3); s.history = []; return s; }

// ---------- kode cadangan ----------
export function exportCode(save) { const json = JSON.stringify(save); return 'WMO1.' + btoa(unescape(encodeURIComponent(json))); }
export function importCode(code) {
  const c = String(code || '').trim(); if (!c.startsWith('WMO1.')) throw new Error('Kode cadangan tidak dikenali.');
  let s; try { s = JSON.parse(decodeURIComponent(escape(atob(c.slice(5))))); } catch { throw new Error('Kode cadangan rusak.'); }
  if (!s || s.v !== 1 || typeof s.day !== 'number' || typeof s.money !== 'number' || !Array.isArray(s.menu)) throw new Error('Kode cadangan rusak.');
  return s;
}

// ---------- pemain-bot (untuk kalibrasi dan uji) ----------
// skill 0..1 → waktu reaksi antar-ketukan dan peluang salah ketuk.
export function botStep(s, skill, r) {
  const st = s;
  // 1. ambil uang
  for (let i = 0; i < st.tables.length; i++) { const cid = st.tables[i]; if (cid >= 0 && st.custs[cid].state === 'paid') return { t: 'table', i }; }
  // 2. antar isi nampan
  for (let i = 0; i < st.tables.length; i++) { const cid = st.tables[i]; if (cid < 0) continue; const c = st.custs[cid]; if (c.state === 'seated' && missing(c).some(d => st.tray.includes(d))) return { t: 'table', i }; }
  // kebutuhan semua meja yang belum terpenuhi
  const need = []; for (const cid of st.tables) if (cid >= 0 && st.custs[cid].state === 'seated') need.push(...missing(st.custs[cid]));
  const inTray = [...st.tray];
  for (const d of inTray) { const k = need.indexOf(d); if (k >= 0) need.splice(k, 1); }
  // 3. ambil dari meja saji yang dibutuhkan
  if (st.tray.length < st.cfg.tray) { const i = st.counter.findIndex(d => need.includes(d)); if (i >= 0) return { t: 'pick', i }; }
  // 4. dudukkan pelanggan
  if (st.queue.length && st.tables.includes(-1)) return { t: 'seat', c: st.queue[0] };
  // 5. masak yang dibutuhkan dan belum ada
  const pending = [...need]; for (const d of [...st.counter, ...st.slots.filter(Boolean).map(x => x.dish)]) { const k = pending.indexOf(d); if (k >= 0) pending.splice(k, 1); }
  if (pending.length && st.slots.includes(null)) return { t: 'cook', dish: pending[0] };
  // 6. buang yang tidak dibutuhkan bila nampan penuh
  if (st.tray.length >= st.cfg.tray) { const i = st.tray.findIndex(d => !need.includes(d)); if (i >= 0) return { t: 'trash', i }; }
  return null;
}
export function botPlayShift(cfg, skill, seed) {
  const s = newShift(cfg, seed); const r = rng(seed * 7 + 3); const react = 1.5 - 0.95 * skill; let next = react;
  while (!s.over) {
    tick(s, 0.1);
    if (s.t >= next) {
      next = s.t + react * (0.7 + r() * 0.6);
      if (r() < (1 - skill) * 0.15) continue; // ragu/salah ketuk
      const a = botStep(s, skill, r); if (a) act(s, a);
    }
  }
  return s;
}
// Kebijakan belanja pemain-bot: barang berguna lebih dulu, tetap menabung menjelang tenggat.
const BUY_ORDER = ['soto', 'kompor2', 'kipas', 'ricecooker', 'jeruk', 'nampan', 'sari', 'bubur', 'kompor3', 'spanduk', 'dekor'];
export function botShop(save) {
  let s = save; const daysLeft = CHAPTER1.days - s.day;
  for (const id of BUY_ORDER) {
    if (!shopAvailable(s, id)) continue; const it = SHOP[id];
    const reserveNeed = daysLeft < 10 ? chapterTarget(s) * (1 - daysLeft / 12) : 60;
    if (s.money - it.cost >= reserveNeed) s = buy(s, id);
  }
  return s;
}
