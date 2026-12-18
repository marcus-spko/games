// Warung Makan Oma v0.3 — mesin murni (tanpa tampilan). Gaya v0.1 (ketuk langsung, dapur manual) + isi baru:
// sifat pengunjung, aturan urutan, ojol, kejadian harian, hari Oma izin, tingkat kesulitan Normal/Hard, pengenalan bertahap.
// Satuan uang: ribu rupiah (12 = Rp12.000). Waktu: detik.

export const VERSION_SAVE = 3;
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
  kompor2: { cost: 450, day: 1 }, kipas: { cost: 350, day: 2 }, nampan: { cost: 250, day: 2 },
  soto: { cost: 250, day: 3, kind: 'recipe' }, ricecooker: { cost: 400, day: 3 }, bangku: { cost: 350, day: 3 },
  spanduk: { cost: 600, day: 4 }, sari: { cost: 100, day: 5, kind: 'staff', wage: 30 },
  jeruk: { cost: 150, day: 6, kind: 'recipe' }, ojol: { cost: 500, day: 6 }, kompor3: { cost: 1000, day: 6, req: 'kompor2' },
  dekor: { cost: 700, day: 7 }, bubur: { cost: 350, day: 9, kind: 'recipe' },
};
export const DAILY_COST = 20; // listrik & gas
// Tingkat kesulitan: aturan sama, hanya tempo dan target. Target dikalibrasi dengan pemain-bot (tests/warung-oma.test.mjs).
export const DIFF = {
  normal: { custMul: 0.85, patience: 1.15, target: 3000 },
  hard: { custMul: 1.2, patience: 0.85, target: 5000 },
};
export const CHAPTER1 = { days: 30, extension: 5, fine: 0.1 };
export const OMA_OFF_DAYS = [8, 16, 24];
export const INTRO = { order: 3, temper: 4, omaOff: 8 }; // hari aturan mulai berlaku (ojol: saat area ojol dibeli)
export const EVENTS = ['hujan', 'gajian', 'arisan', 'kantor', 'pasokan'];
export const TEMPER = { sabar: 1.35, normal: 1, galak: 0.7 }; // pengali kesabaran
export const QUEUE_CAP = (o) => (o.bangku ? 7 : 5);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clone = (o) => JSON.parse(JSON.stringify(o));
export function rng(seed) { let x = (seed >>> 0) || 1; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
const diffOf = (save) => DIFF[save.difficulty] || DIFF.normal;

// ---------- simpanan ----------
export function newSave(name = '', gender = 'cowo', difficulty = 'normal') {
  return { v: VERSION_SAVE, name, gender: gender === 'cewe' ? 'cewe' : 'cowo', difficulty: DIFF[difficulty] ? difficulty : 'normal', day: 1, money: 150, rating: 3.0, menu: [...START_MENU], owned: {}, seenScenes: {}, seenIntro: {}, history: [], chapter: 1, ext: 0, totalEarned: 0, seed: Math.floor(Math.random() * 1e9) };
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
// Kejadian harian (tetap untuk hari yang sama).
export function dailyEvent(save) {
  const d = save.day; const out = { omaOff: OMA_OFF_DAYS.includes(d), blogger: d % 7 === 0, ev: null, soldOut: null };
  if (d >= 3 && !out.omaOff && !out.blogger) { const r = rng(save.seed + d * 7919); r(); if (r() < 0.5) out.ev = EVENTS[Math.floor(r() * EVENTS.length)]; }
  if (out.ev === 'pasokan') { const opts = save.menu.filter(m => m !== 'teh'); out.soldOut = opts[Math.floor(rng(save.seed + d * 31)() * opts.length)]; }
  return out;
}
export function dayConfig(save) {
  const o = save.owned; const e = dailyEvent(save); const df = diffOf(save);
  let mul = (0.55 + 0.15 * save.rating) * (o.spanduk ? 1.15 : 1) * df.custMul;
  if (e.ev === 'hujan') mul *= 0.85; if (e.ev === 'kantor') mul *= 1.1;
  return {
    day: save.day, difficulty: save.difficulty, menu: save.menu.filter(m => m !== e.soldOut), tables: 4, slots: 2 + (o.kompor2 ? 1 : 0) + (o.kompor3 ? 1 : 0), tray: o.nampan ? 3 : 2, counter: 4,
    patience: df.patience * (o.kipas ? 1.25 : 1), queueCap: QUEUE_CAP(o), queuePatience: o.bangku ? 1.2 : 1,
    uduk: o.ricecooker ? 1.5 : DISHES.uduk.cook, autoSeat: !!o.sari, tipBonus: (o.dekor ? 0.1 : 0) + (e.ev === 'gajian' ? 0.15 : 0),
    customers: Math.round((10 + save.day * 0.55) * mul), blogger: e.blogger, wages: o.sari ? SHOP.sari.wage : 0, rating: save.rating,
    omaOff: e.omaOff, ev: e.ev, soldOut: e.soldOut, ojol: !!o.ojol, ojolShare: o.ojol ? (e.ev === 'hujan' ? 0.32 : 0.12) : 0,
    familyShare: e.ev === 'arisan' ? 0.4 : 0.15, buruShare: save.day >= INTRO.temper ? (e.ev === 'kantor' ? 0.35 : 0.1) : 0,
    orderRule: save.day >= INTRO.order, tempers: save.day >= INTRO.temper,
  };
}
// Aturan yang baru dikenalkan hari ini (untuk kartu penjelasan & petunjuk di layar).
export function introToday(save) {
  const out = []; const d = save.day; const seen = save.seenIntro || {};
  if (d === 1 && !seen.core) out.push('core');
  if (d >= INTRO.order && !seen.order) out.push('order');
  if (d >= INTRO.temper && !seen.temper) out.push('temper');
  if (save.owned.ojol && !seen.ojol) out.push('ojol');
  if (OMA_OFF_DAYS.includes(d) && !seen.omaOff) out.push('omaOff');
  return out;
}
export function markIntro(save, keys) { const s = clone(save); s.seenIntro = { ...(s.seenIntro || {}) }; for (const k of keys) s.seenIntro[k] = true; return s; }

// ---------- tugas harian ----------
const TASKS = [
  { id: 'serve', make: (d, r) => ({ n: 7 + Math.floor(d / 2) + Math.floor(r() * 3) }), reward: 30 },
  { id: 'noAngry', make: () => ({}), reward: 40 },
  { id: 'earn', make: (d) => ({ n: 130 + d * 14 }), reward: 35 },
  { id: 'dish', make: (d, r, menu) => ({ dish: menu[Math.floor(r() * menu.length)], n: 4 + Math.floor(d / 3) }), reward: 25 },
  { id: 'fast', make: (d) => ({ n: 4 + Math.floor(d / 3) }), reward: 30 },
  { id: 'order', make: () => ({}), reward: 30, from: INTRO.order },
];
export function dailyTasks(save) {
  const r = rng(save.seed + save.day * 97); const menu = dayConfig(save).menu;
  const pool = TASKS.filter(t => !t.from || save.day >= t.from); const out = [];
  while (out.length < 3) { const t = pool.splice(Math.floor(r() * pool.length), 1)[0]; out.push({ id: t.id, reward: t.reward, ...t.make(save.day, r, menu) }); }
  return out;
}
export function taskDone(t, st) {
  if (t.id === 'serve') return st.served >= t.n;
  if (t.id === 'noAngry') return st.lost === 0 && st.served >= 5;
  if (t.id === 'earn') return st.revenue >= t.n;
  if (t.id === 'dish') return (st.dishCount[t.dish] || 0) >= t.n;
  if (t.id === 'fast') return st.fast >= t.n;
  if (t.id === 'order') return st.skips === 0 && st.served >= 5;
  return false;
}

// ---------- shift ----------
// Pelanggan: kind normal | family | rt | blogger | buru | ojol. state: pending | queue | seated | eating | paid | ojol | done | gone
export function newShift(cfg, seed = 1) {
  const r = rng(seed); const n = cfg.customers; const arrivals = [];
  for (let i = 0; i < n; i++) arrivals.push(4 + (LAST_ARRIVAL - 4) * (i + r() * 0.8) / n);
  const custs = arrivals.map((at, i) => {
    let kind = 'normal'; const x = r();
    if (x < cfg.ojolShare) kind = 'ojol';
    else if (x < cfg.ojolShare + cfg.familyShare) kind = 'family';
    else if (x < cfg.ojolShare + cfg.familyShare + cfg.buruShare) kind = 'buru';
    else if (r() < 0.09) kind = 'rt';
    const tr = r(); let temper = !cfg.tempers ? 'normal' : tr < 0.25 ? 'sabar' : tr < 0.72 ? 'normal' : 'galak';
    if (cfg.tempers) { if (kind === 'rt') temper = 'sabar'; if (kind === 'buru' && temper === 'sabar') temper = 'normal'; if (kind === 'family' && temper === 'galak') temper = 'normal'; }
    return { id: i, at, kind, temper, state: 'pending', order: makeOrder(cfg, kind, r), got: [], wait: 0, table: -1, seatedAt: 0, eat: 0, pay: 0, skipT: -9, look: Math.floor(r() * 1000) };
  });
  if (cfg.blogger) { const b = custs[Math.floor(n * 0.45)]; if (b) { b.kind = 'blogger'; b.temper = 'normal'; b.order = makeOrder(cfg, 'blogger', r); } }
  return {
    cfg, t: 0, over: false, custs, tables: Array(cfg.tables).fill(-1), queue: [], ojolSlots: [-1, -1], slots: Array(cfg.slots).fill(null), counter: [], tray: [],
    stats: { served: 0, lost: 0, lostQueue: 0, revenue: 0, tips: 0, ingredients: 0, dishCount: {}, fast: 0, ratingDelta: 0, combo: 0, bestCombo: 0, skips: 0, ojol: 0 },
    events: [],
  };
}
function makeOrder(cfg, kind, r) {
  let foods = cfg.menu.filter(d => !DISHES[d].drink), drinks = cfg.menu.filter(d => DISHES[d].drink);
  if (!foods.length) foods = cfg.menu; if (!drinks.length) drinks = foods;
  const pick = (a) => a[Math.floor(r() * a.length)];
  if (kind === 'family') return [pick(foods), pick(foods), pick(drinks), pick(drinks)].slice(0, 3 + (r() < 0.5 ? 1 : 0));
  if (kind === 'buru' || kind === 'ojol') return r() < 0.6 ? [pick(foods)] : [pick(foods), pick(kind === 'ojol' ? foods : drinks)];
  const o = [pick(foods)]; if (r() < 0.7 || kind === 'blogger') o.push(pick(drinks)); if (kind === 'blogger') o.push(pick(foods));
  return o;
}
const tmul = (c) => TEMPER[c.temper] || 1;
export const patienceQ = (s, c) => (c.kind === 'rt' ? 30 : 18) * s.cfg.patience * s.cfg.queuePatience * tmul(c);
export const patienceT = (s, c) => (c.kind === 'rt' ? 55 : c.kind === 'family' ? 45 : 35) * s.cfg.patience * tmul(c);
export const patienceO = (s, c) => 40 * s.cfg.patience * tmul(c);
const ratingMul = (c) => (c.kind === 'blogger' ? 3 : 1);
const cookTime = (s, d) => (d === 'uduk' ? s.cfg.uduk : DISHES[d].cook);
export const missing = (c) => { const left = [...c.order]; for (const g of c.got) { const i = left.indexOf(g); if (i >= 0) left.splice(i, 1); } return left; };
export const eatTime = (c) => (c.kind === 'buru' ? 3 : 5);

function event(s, e) { s.events.push({ t: s.t, ...e }); if (s.events.length > 40) s.events.shift(); }
function leave(s, c, where) {
  c.state = 'gone';
  if (where === 'table') { s.tables[c.table] = -1; s.stats.ratingDelta -= 0.15 * ratingMul(c); }
  else if (where === 'ojol') { s.ojolSlots[s.ojolSlots.indexOf(c.id)] = -1; s.stats.ratingDelta -= 0.1; }
  else { s.queue = s.queue.filter(id => id !== c.id); s.stats.ratingDelta -= 0.08 * ratingMul(c); s.stats.lostQueue++; }
  s.stats.lost++; s.stats.combo = 0; event(s, { k: 'angry', c: c.id, kind: c.kind });
}
export function tick(s, dt) {
  if (s.over) return s;
  s.t += dt; const cfg = s.cfg;
  for (const c of s.custs) {
    if (c.state === 'pending' && s.t >= c.at) {
      if (c.kind === 'ojol') { const k = s.ojolSlots.indexOf(-1); if (k >= 0) { s.ojolSlots[k] = c.id; c.state = 'ojol'; c.wait = 0; event(s, { k: 'ojol', c: c.id }); } else c.state = 'gone'; continue; }
      if (s.queue.length < cfg.queueCap) { c.state = 'queue'; c.wait = 0; s.queue.push(c.id); event(s, { k: 'arrive', c: c.id }); }
      else { c.state = 'gone'; s.stats.lost++; s.stats.lostQueue++; s.stats.ratingDelta -= 0.05; event(s, { k: 'full' }); }
    }
    else if (c.state === 'queue') { c.wait += dt; if (c.wait > patienceQ(s, c)) leave(s, c, 'queue'); }
    else if (c.state === 'seated') { c.wait += dt; if (c.wait > patienceT(s, c)) leave(s, c, 'table'); }
    else if (c.state === 'ojol') { c.wait += dt; if (c.wait > patienceO(s, c)) leave(s, c, 'ojol'); }
    else if (c.state === 'eating') { c.eat += dt; if (c.eat >= eatTime(c)) { c.state = 'paid'; c.pay = 0; } }
    else if (c.state === 'paid' && !cfg.omaOff) { c.pay += dt; if (c.pay >= 1.0) collectPay(s, c); } // Oma menagih otomatis
  }
  for (let i = 0; i < s.slots.length; i++) { const sl = s.slots[i]; if (sl && sl.left > 0) { sl.left -= dt; if (sl.left <= 0) sl.left = 0; } }
  for (let i = 0; i < s.slots.length; i++) { const sl = s.slots[i]; if (sl && sl.left <= 0 && s.counter.length < cfg.counter) { s.counter.push(sl.dish); s.slots[i] = null; event(s, { k: 'ready' }); } }
  if (cfg.autoSeat) { s._seatT = (s._seatT || 0) + dt; if (s._seatT >= 3) { s._seatT = 0; if (s.queue.length && s.tables.includes(-1)) seat(s, s.queue[0]); } }
  if (s.t >= SHIFT_SEC) {
    for (const c of s.custs) if (c.state === 'eating' || c.state === 'paid') collectPay(s, c);
    s.over = true;
  }
  return s;
}
function seat(s, cid) {
  const c = s.custs[cid]; const ti = s.tables.indexOf(-1); if (ti < 0 || !c || c.state !== 'queue') return false;
  s.queue = s.queue.filter(id => id !== cid); s.tables[ti] = cid; c.table = ti; c.state = 'seated'; c.wait = Math.max(0, c.wait * 0.3); c.seatedAt = s.t; event(s, { k: 'seat', c: cid }); return true;
}
function collectPay(s, c) {
  const bill = c.order.reduce((a, d) => a + DISHES[d].price, 0); const speed = c.servedAt - c.seatedAt;
  const tipRate = (speed <= 15 ? 0.2 : speed <= 25 ? 0.1 : 0) + s.cfg.tipBonus; const tip = Math.round(bill * tipRate);
  s.stats.revenue += bill + tip; s.stats.tips += tip; s.stats.served++; if (speed <= 15) s.stats.fast++;
  s.stats.ratingDelta += (speed <= 15 ? 0.04 : 0.025) * ratingMul(c);
  for (const d of c.order) s.stats.dishCount[d] = (s.stats.dishCount[d] || 0) + 1;
  s.stats.combo++; s.stats.bestCombo = Math.max(s.stats.bestCombo, s.stats.combo);
  if (c.table >= 0 && s.tables[c.table] === c.id) s.tables[c.table] = -1; c.state = 'done'; event(s, { k: 'pay', c: c.id, v: bill + tip, tip, auto: !s.cfg.omaOff });
}
// Aksi pemain (ketukan). Mengembalikan true bila berhasil.
export function act(s, a) {
  if (s.over) return false;
  if (a.t === 'seat') return seat(s, a.c);
  if (a.t === 'cook') {
    if (!s.cfg.menu.includes(a.dish)) return false; const i = s.slots.indexOf(null); if (i < 0) return false;
    s.slots[i] = { dish: a.dish, left: cookTime(s, a.dish), total: cookTime(s, a.dish) }; s.stats.ingredients += DISHES[a.dish].cost; return true;
  }
  if (a.t === 'pick') { const i = a.i; if (i < 0 || i >= s.counter.length || s.tray.length >= s.cfg.tray) return false; s.tray.push(s.counter.splice(i, 1)[0]); return true; }
  if (a.t === 'unpick') { const i = a.i; if (i < 0 || i >= s.tray.length || s.counter.length >= s.cfg.counter) return false; s.counter.push(s.tray.splice(i, 1)[0]); return true; }
  if (a.t === 'trash') { const i = a.i; if (i < 0 || i >= s.tray.length) return false; s.tray.splice(i, 1); return true; }
  if (a.t === 'table') {
    const cid = s.tables[a.i]; if (cid < 0) { if (s.queue.length) return seat(s, s.queue[0]); return false; }
    const c = s.custs[cid];
    if (c.state === 'paid') { if (!s.cfg.omaOff) return false; collectPay(s, c); return true; }
    if (c.state !== 'seated') return false;
    const give = []; for (const d of missing(c)) { const k = s.tray.indexOf(d); if (k >= 0) { s.tray.splice(k, 1); give.push(d); } }
    if (!give.length) return false;
    // aturan urutan: tamu yang duduk lebih dulu dan menunggu menu yang sama kehilangan sepertiga kesabaran
    if (s.cfg.orderRule) for (const id of s.tables) {
      if (id < 0 || id === cid) continue; const o = s.custs[id];
      if (o.state === 'seated' && o.seatedAt < c.seatedAt && give.some(d => missing(o).includes(d))) {
        o.wait += patienceT(s, o) / 3; o.skipT = s.t; s.stats.skips++; event(s, { k: 'skip', c: o.id });
        if (o.wait > patienceT(s, o)) leave(s, o, 'table');
      }
    }
    for (const d of give) c.got.push(d); c.wait = Math.max(0, c.wait - 10); event(s, { k: 'serve', c: cid });
    if (!missing(c).length) { c.state = 'eating'; c.eat = 0; c.servedAt = s.t; }
    return true;
  }
  if (a.t === 'ojol') {
    const cid = s.ojolSlots[a.i]; if (cid == null || cid < 0) return false; const c = s.custs[cid];
    const give = []; for (const d of missing(c)) { const k = s.tray.indexOf(d); if (k >= 0) { s.tray.splice(k, 1); give.push(d); } }
    if (!give.length) return false; for (const d of give) c.got.push(d); event(s, { k: 'serve', c: cid });
    if (!missing(c).length) {
      const bill = c.order.reduce((x, d) => x + DISHES[d].price, 0); s.stats.revenue += bill; s.stats.served++; s.stats.ojol++; s.stats.ratingDelta += 0.02;
      for (const d of c.order) s.stats.dishCount[d] = (s.stats.dishCount[d] || 0) + 1;
      s.ojolSlots[a.i] = -1; c.state = 'done'; event(s, { k: 'pay', c: cid, v: bill, tip: 0, ojol: true });
    }
    return true;
  }
  return false;
}
// Penutupan hari: hitung laba, rating, tugas → simpanan baru.
export function settleDay(save, s, tasks) {
  const st = s.stats; const done = tasks.map(t => taskDone(t, st)); const bonus = tasks.reduce((a, t, i) => a + (done[i] ? t.reward : 0), 0);
  const wages = s.cfg.wages; const profit = st.revenue - st.ingredients - DAILY_COST - wages + bonus;
  const ns = clone(save);
  ns.money = Math.round(ns.money + profit); ns.totalEarned += Math.max(0, profit);
  const oldR = ns.rating; ns.rating = Math.round(clamp(oldR + st.ratingDelta, 1, 5) * 100) / 100;
  const report = { day: save.day, served: st.served, lost: st.lost, revenue: st.revenue, tips: st.tips, ingredients: st.ingredients, cost: DAILY_COST, wages, bonus, profit: Math.round(profit), rating: ns.rating, oldRating: oldR, tasksDone: done, bestCombo: st.bestCombo, skips: st.skips, ojol: st.ojol };
  ns.history = [...ns.history, { d: save.day, p: report.profit, r: ns.rating }].slice(-40);
  ns.day += 1;
  const deadline = CHAPTER1.days + ns.ext;
  if (save.day === deadline) {
    const target = chapterTarget(ns);
    if (ns.money >= target) { ns.money -= target; ns.chapter = 2; report.chapter = 'win'; }
    else if (ns.ext === 0) { ns.ext = CHAPTER1.extension; report.chapter = 'extend'; }
    else report.chapter = 'fail';
  }
  return { save: ns, report };
}
export const chapterTarget = (save) => Math.round(diffOf(save).target * (save.ext ? 1 + CHAPTER1.fine : 1));
export function restartChapter(save) { const s = clone(save); s.day = 1; s.ext = 0; s.money = Math.max(s.money, 0) + 200; s.rating = Math.max(s.rating, 3); s.history = []; return s; }

// ---------- kode cadangan ----------
export function exportCode(save) { return 'WMO3.' + btoa(unescape(encodeURIComponent(JSON.stringify(save)))); }
export function importCode(code) {
  const c = String(code || '').trim();
  if (/^WMO[12]\./.test(c)) throw new Error('Kode dari versi lama tidak bisa dipakai lagi.');
  if (!c.startsWith('WMO3.')) throw new Error('Kode cadangan tidak dikenali.');
  let s; try { s = JSON.parse(decodeURIComponent(escape(atob(c.slice(5))))); } catch { throw new Error('Kode cadangan rusak.'); }
  if (!s || s.v !== VERSION_SAVE || typeof s.day !== 'number' || typeof s.money !== 'number' || !Array.isArray(s.menu)) throw new Error('Kode cadangan rusak.');
  if (!DIFF[s.difficulty]) s.difficulty = 'normal'; if (s.gender !== 'cewe') s.gender = 'cowo'; s.seenIntro ||= {};
  return s;
}

// ---------- pemain-bot (kalibrasi & uji) ----------
// skill 0..1 → waktu reaksi antar-ketukan, peluang ragu, dan apakah memperhatikan urutan/sifat tamu.
export function botStep(s, skill, r) {
  const careful = r() < skill; // pemain terampil memperhatikan urutan & tamu pemarah
  if (s.cfg.omaOff) for (let i = 0; i < s.tables.length; i++) { const cid = s.tables[i]; if (cid >= 0 && s.custs[cid].state === 'paid') return { t: 'table', i }; }
  for (let i = 0; i < 2; i++) { const cid = s.ojolSlots[i]; if (cid >= 0 && missing(s.custs[cid]).some(d => s.tray.includes(d))) return { t: 'ojol', i }; }
  const idx = s.tables.map((cid, i) => i).filter(i => s.tables[i] >= 0);
  if (careful) idx.sort((a, b) => s.custs[s.tables[a]].seatedAt - s.custs[s.tables[b]].seatedAt);
  for (const i of idx) { const c = s.custs[s.tables[i]]; if (c.state === 'seated' && missing(c).some(d => s.tray.includes(d))) return { t: 'table', i }; }
  const need = []; for (const cid of s.tables) if (cid >= 0 && s.custs[cid].state === 'seated') need.push(...missing(s.custs[cid]));
  for (const cid of s.ojolSlots) if (cid >= 0) need.push(...missing(s.custs[cid]));
  for (const d of s.tray) { const k = need.indexOf(d); if (k >= 0) need.splice(k, 1); }
  if (s.tray.length < s.cfg.tray) { const i = s.counter.findIndex(d => need.includes(d)); if (i >= 0) return { t: 'pick', i }; }
  if (s.queue.length && s.tables.includes(-1)) {
    let c = s.queue[0]; if (careful) c = [...s.queue].sort((a, b) => (patienceQ(s, s.custs[a]) - s.custs[a].wait) - (patienceQ(s, s.custs[b]) - s.custs[b].wait))[0];
    return { t: 'seat', c };
  }
  const pending = [...need]; for (const d of [...s.counter, ...s.slots.filter(Boolean).map(x => x.dish)]) { const k = pending.indexOf(d); if (k >= 0) pending.splice(k, 1); }
  if (pending.length && s.slots.includes(null)) return { t: 'cook', dish: pending[0] };
  if (s.tray.length >= s.cfg.tray) { const i = s.tray.findIndex(d => !need.includes(d)); if (i >= 0) return { t: 'trash', i }; }
  return null;
}
export function botPlayShift(cfg, skill, seed) {
  const s = newShift(cfg, seed); const r = rng(seed * 7 + 3); const react = 1.5 - 0.95 * skill; let next = react;
  while (!s.over) {
    tick(s, 0.1);
    if (s.t >= next) {
      next = s.t + react * (0.7 + r() * 0.6);
      if (r() < (1 - skill) * 0.15) continue;
      const a = botStep(s, skill, r); if (a) act(s, a);
    }
  }
  return s;
}
const BUY_ORDER = ['soto', 'kompor2', 'kipas', 'ricecooker', 'jeruk', 'nampan', 'bangku', 'sari', 'ojol', 'bubur', 'kompor3', 'spanduk', 'dekor'];
export function botShop(save) {
  let s = save; const daysLeft = CHAPTER1.days - s.day;
  for (const id of BUY_ORDER) {
    if (!shopAvailable(s, id)) continue; const it = SHOP[id];
    const reserveNeed = daysLeft < 10 ? chapterTarget(s) * (1 - daysLeft / 12) : 60;
    if (s.money - it.cost >= reserveNeed) s = buy(s, id);
  }
  return s;
}
