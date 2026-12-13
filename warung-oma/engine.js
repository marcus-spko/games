// Warung Makan Oma v0.2 — mesin murni (tanpa tampilan), gaya Diner Dash:
// cucu berjalan mengerjakan antrean tugas (ambil pesanan, ambil piring, antar, bersihkan meja, kasir saat Oma izin, antar ke ojol).
// Pengunjung didudukkan langsung oleh pemain (tidak memakai langkah cucu). Dapur otomatis. Satuan uang: ribu rupiah. Waktu: detik.
// Koordinat dalam piksel logis ruangan 180×310 (titik = posisi kaki).

export const VERSION_SAVE = 2;
export const DOORS_CLOSE = 125, HARD_END = 175; // pintu tutup; shift berakhir saat semua pengunjung selesai atau batas keras
export const DISHES = {
  teh: { price: 5, cost: 2, cook: 2.0, drink: true },
  uduk: { price: 12, cost: 5, cook: 3.5 },
  goreng: { price: 8, cost: 3, cook: 3.0 },
  soto: { price: 18, cost: 7, cook: 5.0 },
  jeruk: { price: 7, cost: 3, cook: 2.0, drink: true },
  bubur: { price: 15, cost: 6, cook: 4.5 },
};
export const START_MENU = ['teh', 'uduk', 'goreng'];
// Toko Bab 1. day = hari mulai tersedia; req = syarat barang lain.
export const SHOP = {
  kompor2: { cost: 400, day: 1 }, kipas: { cost: 300, day: 2 }, nampan: { cost: 300, day: 2 },
  soto: { cost: 250, day: 3, kind: 'recipe' }, bangku: { cost: 350, day: 3 }, sepatu: { cost: 250, day: 3 },
  ricecooker: { cost: 300, day: 4 }, sari: { cost: 100, day: 5, kind: 'staff', wage: 30 }, spanduk: { cost: 500, day: 5 },
  jeruk: { cost: 150, day: 6, kind: 'recipe' }, ojol: { cost: 500, day: 6 }, meja5: { cost: 600, day: 7 },
  kompor3: { cost: 800, day: 8, req: 'kompor2' }, dekor: { cost: 600, day: 9 }, bubur: { cost: 300, day: 9, kind: 'recipe' },
  meja6: { cost: 900, day: 12, req: 'meja5' },
};
export const DAILY_COST = 20; // listrik & gas
export const CHAPTER1 = { days: 30, target: 4200, extension: 5, fine: 0.1 }; // target dikalibrasi dengan pemain-bot
export const OMA_OFF_DAYS = [8, 16, 24];
export const EVENTS = ['hujan', 'gajian', 'arisan', 'kantor', 'pasokan'];

// ---------- denah ----------
export const AISLE = 90;
const TABLE_POS = [[28, 86], [118, 86], [28, 146], [118, 146], [28, 206], [118, 206]];
export const LAYOUT = {
  W: 180, H: 310, door: [94, 306], start: [90, 64],
  tables: TABLE_POS.map(([x, y]) => ({ x, y, w: 30, serve: x < AISLE ? [x + 45, y + 8] : [x - 15, y + 8], seats: [[x - 5, y + 9], [x + 35, y + 9]] })),
  counter: { x: 2, y: 30, slots: 4, pick: [56, 56], plate: (i) => [5 + i * 13, 36] },
  kasir: { pos: [150, 54], spot: [160, 60], queue: (k) => [k === 0 ? 160 : 150 - k * 12, 62] },
  wait3: [16, 40, 64], wait5: [14, 34, 54, 74, 94], waitY: 274,
  ojol: { x: 112, y: 246, w: 66, h: 50, serve: [140, 268], spots: [[126, 286], [146, 290]] },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clone = (o) => JSON.parse(JSON.stringify(o));
export function rng(seed) { let x = (seed >>> 0) || 1; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
// jalur: lurus bila tidak menabrak meja; bila menabrak, lewat lorong tengah
const BLOCKS = TABLE_POS.map(([x, y]) => [x - 9, y - 4, x + 39, y + 15]);
function hits(ax, ay, bx, by) {
  for (const [x1, y1, x2, y2] of BLOCKS) {
    for (let k = 0; k <= 20; k++) { const t = k / 20; const px = ax + (bx - ax) * t, py = ay + (by - ay) * t; if (px > x1 && px < x2 && py > y1 && py < y2) return true; }
  }
  return false;
}
export function route(ax, ay, bx, by) {
  if (!hits(ax, ay, bx, by)) return [[bx, by]];
  const pts = []; if (Math.abs(ax - AISLE) > 2) pts.push([AISLE, ay]); pts.push([AISLE, by]); pts.push([bx, by]); return pts;
}
export const pathLen = (x, y, pts) => { let d = 0; for (const [px, py] of pts) { d += Math.hypot(px - x, py - y); x = px; y = py; } return d; };

// ---------- simpanan ----------
export function newSave(name = '', gender = 'cowo') {
  return { v: VERSION_SAVE, name, gender, day: 1, money: 150, rating: 3.0, menu: [...START_MENU], owned: {}, seenScenes: {}, history: [], chapter: 1, ext: 0, totalEarned: 0, seed: Math.floor(Math.random() * 1e9) };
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
// Kejadian harian (tetap untuk hari yang sama): Oma izin terjadwal, blogger hari 7/14/21/28, sisanya acak.
export function dailyEvent(save) {
  const d = save.day; const out = { omaOff: OMA_OFF_DAYS.includes(d), blogger: d % 7 === 0, ev: null, soldOut: null };
  if (d >= 3 && !out.omaOff) { const r = rng(save.seed + d * 7919); r(); const x = r(); if (x < 0.55) out.ev = EVENTS[Math.floor(r() * EVENTS.length)]; }
  if (out.ev === 'pasokan') { const opts = save.menu.filter(m => m !== 'teh'); out.soldOut = opts[Math.floor(rng(save.seed + d * 31)() * opts.length)]; }
  return out;
}
export function dayConfig(save) {
  const o = save.owned; const e = dailyEvent(save);
  let mul = (0.55 + 0.15 * save.rating) * (o.spanduk ? 1.15 : 1);
  if (e.ev === 'hujan') mul *= o.ojol ? 1 : 0.85; if (e.ev === 'kantor') mul *= 1.1;
  return {
    day: save.day, menu: save.menu.filter(m => m !== e.soldOut), tables: 4 + (o.meja5 ? 1 : 0) + (o.meja6 ? 1 : 0), waitSlots: o.bangku ? 5 : 3,
    hands: o.nampan ? 3 : 2, cooks: 2 + (o.kompor2 ? 1 : 0) + (o.kompor3 ? 1 : 0), counter: 4, speed: o.sepatu ? 86 : 66,
    drain: o.kipas ? 0.8 : 1, waitDrain: o.bangku ? 0.8 : 1, uduk: o.ricecooker ? 1.5 : DISHES.uduk.cook, autoClean: !!o.sari,
    tipBonus: (o.dekor ? 0.1 : 0) + (e.ev === 'gajian' ? 0.15 : 0), ojol: !!o.ojol, ojolShare: o.ojol ? (e.ev === 'hujan' ? 0.32 : 0.12) : 0,
    familyShare: e.ev === 'arisan' ? 0.4 : 0.15, buruShare: e.ev === 'kantor' ? 0.35 : 0.12,
    groups: Math.round((11 + save.day * 0.5) * mul), blogger: e.blogger, omaOff: e.omaOff, ev: e.ev, soldOut: e.soldOut,
    wages: o.sari ? SHOP.sari.wage : 0, rating: save.rating,
  };
}

// ---------- tugas harian ----------
export function dailyTasks(save) {
  const r = rng(save.seed + save.day * 97); const d = save.day; const cfg = dayConfig(save);
  const pool = [
    { id: 'serve', n: Math.round(6 + d * 0.3), reward: 30 },
    { id: 'noAngry', reward: 40 },
    { id: 'earn', n: Math.round((110 + d * 9) / 5) * 5, reward: 35 },
    { id: 'dish', dish: pick(r, cfg.menu.filter(x => x !== 'teh').length ? cfg.menu.filter(x => x !== 'teh') : cfg.menu), n: 3 + Math.floor(d / 6), reward: 25 },
    { id: 'happy', n: Math.round(3 + d * 0.2), reward: 30 },
    { id: 'order', reward: 30 },
  ];
  const out = []; while (out.length < 3) { const t = pool.splice(Math.floor(r() * pool.length), 1)[0]; out.push(t); } return out;
}
export function taskDone(t, st) {
  if (t.id === 'serve') return st.served >= t.n;
  if (t.id === 'noAngry') return st.lost === 0 && st.served >= 5;
  if (t.id === 'earn') return st.revenue >= t.n;
  if (t.id === 'dish') return (st.dishCount[t.dish] || 0) >= t.n;
  if (t.id === 'happy') return st.happy >= t.n;
  if (t.id === 'order') return st.skips === 0 && st.served >= 5;
  return false;
}

// ---------- satu shift ----------
const TEMPER = { sabar: 0.65, normal: 1, galak: 1.45 };
const RATE = { wait: 1 / 24, ready: 1 / 20, food: 1 / 32, kasirQ: 1 / 30, ojolWait: 1 / 28 };
export const hearts = (c) => Math.max(0, Math.ceil(c.pat * 3 - 1e-9));
export function newShift(cfg, seed = 1) {
  const r = rng(seed); const n = cfg.groups; const custs = [];
  const times = Array.from({ length: n }, (_, i) => clamp((i + 0.15 + r() * 0.7) * (DOORS_CLOSE - 4) / n, 1, DOORS_CLOSE - 1)).sort((a, b) => a - b);
  let bloggerAt = cfg.blogger ? Math.floor(n * (0.3 + r() * 0.3)) : -1;
  const food = cfg.menu.filter(m => !DISHES[m].drink); const drinks = cfg.menu.filter(m => DISHES[m].drink);
  const dish = () => (food.length ? pick(r, food) : pick(r, cfg.menu)); const drink = () => (drinks.length ? pick(r, drinks) : dish());
  for (let i = 0; i < n; i++) {
    const x = r(); let kind, size = 1, order, temper;
    const tr = r(); temper = tr < 0.25 ? 'sabar' : tr < 0.75 ? 'normal' : 'galak';
    if (i === bloggerAt) { kind = 'blogger'; order = [dish(), drink()]; temper = 'normal'; }
    else if (x < cfg.ojolShare) { kind = 'ojol'; order = r() < 0.5 ? [dish()] : [dish(), dish()]; temper = r() < 0.5 ? 'normal' : 'galak'; }
    else if (x < cfg.ojolShare + cfg.familyShare) { kind = 'family'; size = 2; order = [dish(), dish(), drink()].concat(r() < 0.4 ? [drink()] : []); if (temper === 'galak') temper = 'normal'; }
    else if (x < cfg.ojolShare + cfg.familyShare + cfg.buruShare) { kind = 'buru'; order = [dish()]; if (temper === 'sabar') temper = 'normal'; }
    else if (cfg.day >= 4 && r() < 0.07) { kind = 'rt'; order = [dish(), drink()]; temper = 'sabar'; }
    else if (r() < 0.3) { kind = 'pair'; size = 2; order = [dish(), dish()].concat(r() < 0.5 ? [drink()] : []); }
    else { kind = 'single'; order = r() < 0.5 ? [dish(), drink()] : [dish()]; }
    custs.push({ id: i, kind, size, order, got: [], temper, state: 'pending', at: times[i], pat: 1, x: LAYOUT.door[0], y: LAYOUT.door[1] + 6, path: [], table: -1, slot: -1, timer: 0, orderedAt: 0, look: Math.floor(r() * 1000), skipT: -9, served3: false });
  }
  return {
    cfg, t: 0, over: false, custs, sel: -1, seq: 0,
    tables: Array.from({ length: cfg.tables }, () => ({ cust: -1, dirty: false })),
    waiting: Array(cfg.waitSlots).fill(-1), ojolSpots: [-1, -1], kasirQ: [], omaT: 0,
    tickets: [], cooking: [], plates: [], plateSeq: 0,
    cucu: { x: LAYOUT.start[0], y: LAYOUT.start[1], path: [], cur: null, queue: [], hands: [], busy: 0, face: 'down', moving: false },
    cleanT: 0, events: [],
    stats: { served: 0, lost: 0, revenue: 0, tips: 0, ingredients: 0, dishCount: {}, happy: 0, skips: 0, ratingDelta: 0, combo: 0, bestCombo: 0, walked: 0 },
  };
}
function event(s, e) { s.events.push({ t: s.t, ...e }); if (s.events.length > 40) s.events.shift(); }
const blogMul = (c) => (c.kind === 'blogger' ? 3 : 1);
function goTo(ent, x, y) { ent.path = route(ent.x, ent.y, x, y); }
function step(ent, speed, dt) { // jalan sepanjang jalur; kembali true bila tiba
  let left = speed * dt; let moved = 0;
  while (left > 0 && ent.path.length) {
    const [tx, ty] = ent.path[0]; const dx = tx - ent.x, dy = ty - ent.y; const d = Math.hypot(dx, dy);
    if (d <= left) { ent.x = tx; ent.y = ty; ent.path.shift(); left -= d; moved += d; }
    else { ent.x += dx / d * left; ent.y += dy / d * left; moved += left; if (Math.abs(dx) > Math.abs(dy)) ent.face = dx > 0 ? 'right' : 'left'; else ent.face = dy > 0 ? 'down' : 'up'; left = 0; }
  }
  return { arrived: !ent.path.length, moved };
}
function leaveAngry(s, c) {
  const from = c.state; event(s, { k: 'angry', c: c.id });
  s.stats.lost++; s.stats.combo = 0; s.stats.ratingDelta -= (from === 'wait' ? 0.08 : 0.15) * blogMul(c);
  if (c.slot >= 0) { s.waiting[c.slot] = -1; c.slot = -1; }
  if (c.table >= 0) { const tb = s.tables[c.table]; tb.cust = -1; tb.dirty = c.got.length > 0; c.table = -1; }
  if (c.kind === 'ojol') { const k = s.ojolSpots.indexOf(c.id); if (k >= 0) s.ojolSpots[k] = -1; }
  s.kasirQ = s.kasirQ.filter(id => id !== c.id);
  // piring yang belum diantar untuk pengunjung ini dibuang
  s.tickets = s.tickets.filter(tk => tk.cid !== c.id); s.cooking = s.cooking.filter(tk => tk.cid !== c.id); s.plates = s.plates.filter(p => p.cid !== c.id);
  s.cucu.hands = s.cucu.hands.filter(p => p.cid !== c.id);
  c.state = 'leave'; c.angry = true; goTo(c, ...LAYOUT.door);
}
function pay(s, c) {
  const bill = c.order.reduce((a, d) => a + DISHES[d].price, 0); const h = hearts(c);
  const tip = Math.round(bill * ((h >= 3 ? 0.2 : h === 2 ? 0.1 : 0) + s.cfg.tipBonus));
  s.stats.revenue += bill + tip; s.stats.tips += tip; s.stats.served++; if (h >= 3) s.stats.happy++;
  s.stats.combo++; s.stats.bestCombo = Math.max(s.stats.bestCombo, s.stats.combo);
  s.stats.ratingDelta += (h >= 3 ? 0.04 : h === 2 ? 0.025 : 0.01) * blogMul(c);
  for (const d of c.order) s.stats.dishCount[d] = (s.stats.dishCount[d] || 0) + 1;
  event(s, { k: 'pay', c: c.id, v: bill + tip, tip, x: c.x, y: c.y });
  c.state = 'leave'; goTo(c, ...LAYOUT.door);
}
const cookTime = (s, d) => (d === 'uduk' ? s.cfg.uduk : DISHES[d].cook);
// plat siap untuk pengunjung c (di meja terima atau di tangan)
const readyFor = (s, cid) => s.plates.some(p => p.cid === cid) || s.cucu.hands.some(p => p.cid === cid);
export const missing = (c) => { const left = [...c.order]; for (const g of c.got) { const i = left.indexOf(g); if (i >= 0) left.splice(i, 1); } return left; };

// lakukan pekerjaan di tujuan
function perform(s, task) {
  const cu = s.cucu;
  if (task.k === 'table') {
    const tb = s.tables[task.i]; if (!tb) return 0; const c = tb.cust >= 0 ? s.custs[tb.cust] : null;
    if (c && (c.state === 'ready' || c.state === 'menu')) { // ambil pesanan → dapur (yang masih membaca menu langsung memesan)
      c.state = 'food'; c.orderedAt = s.t; c.oseq = ++s.seq; c.pat = Math.min(1, c.pat + 0.2);
      for (const d of c.order) { s.tickets.push({ cid: c.id, dish: d, table: task.i }); s.stats.ingredients += DISHES[d].cost; }
      event(s, { k: 'order', c: c.id }); return 0.6;
    }
    if (c && c.state === 'food') {
      const mine = cu.hands.filter(p => p.cid === c.id); if (!mine.length) return 0;
      // aturan urutan: piring ini diambil saat makanan meja yang memesan lebih dulu sudah siap → meja itu kehilangan 1 hati
      const skipped = new Set(mine.flatMap(p => p.skip || []));
      for (const oid of skipped) { const o = s.custs[oid]; if (o.state !== 'food') continue;
        o.pat = Math.max(0, o.pat - 1 / 3); o.skipT = s.t; s.stats.skips++; event(s, { k: 'skip', c: o.id });
        if (o.pat <= 0) leaveAngry(s, o);
      }
      for (const p of mine) c.got.push(p.dish); cu.hands = cu.hands.filter(p => p.cid !== c.id);
      c.pat = Math.min(1, c.pat + 0.2); event(s, { k: 'serve', c: c.id });
      if (!missing(c).length) { c.state = 'eat'; c.timer = c.kind === 'buru' ? 3.5 : c.kind === 'family' ? 7 : 5.5; }
      return 0.4;
    }
    if (!c && tb.dirty) { tb.dirty = false; event(s, { k: 'clean', i: task.i }); return 0.9; }
    return 0;
  }
  if (task.k === 'plate') {
    const k = s.plates.findIndex(p => p.id === task.id); if (k < 0 || cu.hands.length >= s.cfg.hands) return 0;
    const p = s.plates.splice(k, 1)[0]; const me = s.custs[p.cid];
    p.skip = me.kind === 'ojol' ? [] : s.custs.filter(o => o !== me && o.state === 'food' && o.oseq < me.oseq && readyFor(s, o.id)).map(o => o.id);
    cu.hands.push(p); event(s, { k: 'pick' }); return 0.3;
  }
  if (task.k === 'kasir') {
    if (!s.cfg.omaOff || !s.kasirQ.length) return 0; const c = s.custs[s.kasirQ.shift()]; pay(s, c); return 0.8;
  }
  if (task.k === 'ojol') {
    let did = 0;
    for (const id of s.ojolSpots) { if (id < 0) continue; const c = s.custs[id]; if (c.state !== 'ojolWait') continue; const mine = cu.hands.filter(p => p.cid === id); if (!mine.length) continue;
      for (const p of mine) c.got.push(p.dish); cu.hands = cu.hands.filter(p => p.cid !== id); did = 0.4; event(s, { k: 'serve', c: id });
      if (!missing(c).length) { s.ojolSpots[s.ojolSpots.indexOf(id)] = -1; pay(s, c); } }
    return did;
  }
  return 0;
}
const taskTarget = (s, task) => {
  if (task.k === 'table') return LAYOUT.tables[task.i].serve; if (task.k === 'plate') return LAYOUT.counter.pick;
  if (task.k === 'kasir') return LAYOUT.kasir.pos; if (task.k === 'ojol') return LAYOUT.ojol.serve; return LAYOUT.start;
};
function seat(s, cid, ti) {
  const c = s.custs[cid]; const tb = s.tables[ti];
  if (!c || (c.state !== 'wait' && c.state !== 'enter') || !tb || tb.cust >= 0 || tb.dirty || ti >= s.cfg.tables) return false;
  s.waiting[c.slot] = -1; c.slot = -1; tb.cust = cid; c.table = ti; c.state = 'toTable'; c.pat = Math.min(1, c.pat + 0.2);
  goTo(c, ...LAYOUT.tables[ti].seats[0]); event(s, { k: 'seat', c: cid }); return true;
}
export function tick(s, dt) {
  if (s.over) return s;
  s.t += dt; const cfg = s.cfg; const W = cfg.waitSlots === 5 ? LAYOUT.wait5 : LAYOUT.wait3;
  for (const c of s.custs) {
    if (c.state === 'pending') {
      if (s.t < c.at) continue;
      if (c.kind === 'ojol') { const k = s.ojolSpots.indexOf(-1); if (k < 0) { c.state = 'gone'; continue; } s.ojolSpots[k] = c.id; c.state = 'enterOjol'; goTo(c, ...LAYOUT.ojol.spots[k]); continue; }
      const k = s.waiting.indexOf(-1);
      if (k < 0) { c.state = 'gone'; s.stats.lost++; s.stats.ratingDelta -= 0.05; event(s, { k: 'full' }); continue; }
      s.waiting[k] = c.id; c.slot = k; c.state = 'enter'; c.x = LAYOUT.door[0]; c.y = LAYOUT.door[1]; c.path = [[W[k] + 6, LAYOUT.waitY]]; event(s, { k: 'arrive', c: c.id }); continue;
    }
    const drainFor = (st) => RATE[st] * TEMPER[c.temper] * cfg.drain * (st === 'wait' ? cfg.waitDrain : 1);
    switch (c.state) {
      case 'enter': if (step(c, 42, dt).arrived) c.state = 'wait'; break;
      case 'enterOjol': if (step(c, 42, dt).arrived) { c.state = 'ojolWait'; c.oseq = ++s.seq; c.orderedAt = s.t; for (const d of c.order) { s.tickets.push({ cid: c.id, dish: d, table: -1 }); s.stats.ingredients += DISHES[d].cost; } } break;
      case 'toTable': if (step(c, 46, dt).arrived) { c.state = 'menu'; c.timer = 2.2; } break;
      case 'menu': c.timer -= dt; if (c.timer <= 0) c.state = 'ready'; break;
      case 'eat': c.timer -= dt; if (c.timer <= 0) { const tb = s.tables[c.table]; tb.cust = -1; tb.dirty = true; c.table = -1; c.state = 'toKasir'; s.kasirQ.push(c.id); goTo(c, ...LAYOUT.kasir.queue(s.kasirQ.length - 1)); } break;
      case 'toKasir': case 'kasirQ': { const k = s.kasirQ.indexOf(c.id); const [qx, qy] = k === 0 ? LAYOUT.kasir.spot : LAYOUT.kasir.queue(Math.max(0, k)); if (Math.hypot(qx - c.x, qy - c.y) > 1 && (!c.path.length || c.qk !== k)) { c.path = route(c.x, c.y, qx, qy); c.qk = k; } if (step(c, 46, dt).arrived) c.state = 'kasirQ'; break; }
      case 'leave': if (step(c, c.angry ? 60 : 46, dt).arrived) c.state = 'gone'; break;
    }
    // kesabaran
    if (['wait', 'ready', 'food', 'ojolWait'].includes(c.state) || (c.state === 'kasirQ' && cfg.omaOff)) {
      c.pat -= drainFor(c.state === 'kasirQ' ? 'kasirQ' : c.state) * dt; if (c.pat <= 0) { c.pat = 0; leaveAngry(s, c); }
    }
  }
  // kasir: Oma melayani otomatis
  if (!cfg.omaOff && s.kasirQ.length) { const c = s.custs[s.kasirQ[0]]; if (c.state === 'kasirQ') { s.omaT += dt; if (s.omaT >= 1.4) { s.omaT = 0; s.kasirQ.shift(); pay(s, c); } } }
  // dapur
  while (s.cooking.length < cfg.cooks && s.tickets.length) { const tk = s.tickets.shift(); s.cooking.push({ ...tk, left: cookTime(s, tk.dish), total: cookTime(s, tk.dish) }); }
  for (const ck of s.cooking) ck.left -= dt;
  for (let i = 0; i < s.cooking.length; i++) { const ck = s.cooking[i]; if (ck.left <= 0 && s.plates.length < cfg.counter) { s.plates.push({ id: ++s.plateSeq, cid: ck.cid, dish: ck.dish, table: ck.table }); s.cooking.splice(i--, 1); event(s, { k: 'ready' }); } }
  // Mbak Sari membersihkan meja kotor
  if (cfg.autoClean) { s.cleanT += dt; if (s.cleanT >= 4) { const tb = s.tables.find(t => t.dirty && t.cust < 0); if (tb) { tb.dirty = false; s.cleanT = 0; event(s, { k: 'clean', sari: true }); } else s.cleanT = 4; } }
  // cucu
  const cu = s.cucu;
  if (cu.busy > 0) cu.busy -= dt;
  else {
    if (!cu.cur && cu.queue.length) { cu.cur = cu.queue.shift(); const [tx, ty] = taskTarget(s, cu.cur); goTo(cu, tx, ty); }
    if (cu.cur) { const st = step(cu, cfg.speed, dt); s.stats.walked += st.moved; cu.moving = !st.arrived; if (st.arrived) { cu.busy = perform(s, cu.cur); cu.cur = null; cu.face = 'up'; } }
    else cu.moving = false;
  }
  // selesai
  const active = s.custs.some(c => !['pending', 'gone'].includes(c.state) && !(c.state === 'pending'));
  const pendingLeft = s.custs.some(c => c.state === 'pending');
  if ((s.t >= DOORS_CLOSE && !active && !pendingLeft) || s.t >= HARD_END) finish(s);
  return s;
}
function finish(s) {
  // batas keras: yang sedang makan/antre bayar dianggap membayar; yang lain pulang tanpa marah
  for (const c of s.custs) { if (['eat', 'toKasir', 'kasirQ'].includes(c.state)) pay(s, c); }
  s.over = true;
}
// Input pemain
export function act(s, a) {
  if (s.over) return false;
  if (a.t === 'select') { const c = s.custs[a.c]; if (!c || (c.state !== 'wait' && c.state !== 'enter')) return false; s.sel = s.sel === a.c ? -1 : a.c; return true; }
  if (a.t === 'table') {
    if (s.sel >= 0) { const ok = seat(s, s.sel, a.i); if (ok) { s.sel = -1; return true; } const tb = s.tables[a.i]; if (tb && (tb.cust >= 0 || tb.dirty)) { /* bukan meja kosong: jadikan tugas cucu */ } else return false; }
    return queue(s, { k: 'table', i: a.i });
  }
  if (a.t === 'plate') { if (!s.plates.some(p => p.id === a.id)) return false; if (s.cucu.queue.some(q => q.k === 'plate' && q.id === a.id)) return false; return queue(s, { k: 'plate', id: a.id }); }
  if (a.t === 'kasir') return s.cfg.omaOff ? queue(s, { k: 'kasir' }) : false;
  if (a.t === 'ojol') return s.cfg.ojol ? queue(s, { k: 'ojol' }) : false;
  if (a.t === 'clear') { s.cucu.queue = []; return true; }
  return false;
}
export const QUEUE_MAX = 5;
function queue(s, task) { if (s.cucu.queue.length >= QUEUE_MAX) return false; s.cucu.queue.push(task); return true; }
// meja kosong & bersih untuk didudukkan
export const freeTable = (s) => s.tables.findIndex(t => t.cust < 0 && !t.dirty);

// ---------- penutupan hari ----------
export function settleDay(save, s, tasks) {
  const st = s.stats; const done = tasks.map(t => taskDone(t, st)); const bonus = tasks.reduce((a, t, i) => a + (done[i] ? t.reward : 0), 0);
  const wages = s.cfg.wages; const profit = st.revenue - st.ingredients - DAILY_COST - wages + bonus;
  const ns = clone(save);
  ns.money = Math.round(ns.money + profit); ns.totalEarned += Math.max(0, profit);
  const oldR = ns.rating; ns.rating = Math.round(clamp(oldR + st.ratingDelta, 1, 5) * 100) / 100;
  const report = { day: save.day, served: st.served, lost: st.lost, revenue: st.revenue, tips: st.tips, ingredients: st.ingredients, cost: DAILY_COST, wages, bonus, profit: Math.round(profit), rating: ns.rating, oldRating: oldR, tasksDone: done, bestCombo: st.bestCombo, skips: st.skips, happy: st.happy };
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
export const chapterTarget = (save) => Math.round(CHAPTER1.target * (save.ext ? 1 + CHAPTER1.fine : 1));
export function restartChapter(save) { const s = clone(save); s.day = 1; s.ext = 0; s.money = Math.max(s.money, 0) + 200; s.rating = Math.max(s.rating, 3); s.history = []; return s; }

// ---------- kode cadangan ----------
export function exportCode(save) { return 'WMO2.' + btoa(unescape(encodeURIComponent(JSON.stringify(save)))); }
export function importCode(code) {
  const c = String(code || '').trim(); if (c.startsWith('WMO1.')) throw new Error('Kode dari versi lama (v0.1) tidak bisa dipakai lagi.');
  if (!c.startsWith('WMO2.')) throw new Error('Kode cadangan tidak dikenali.');
  let s; try { s = JSON.parse(decodeURIComponent(escape(atob(c.slice(5))))); } catch { throw new Error('Kode cadangan rusak.'); }
  if (!s || s.v !== VERSION_SAVE || typeof s.day !== 'number' || typeof s.money !== 'number' || !Array.isArray(s.menu)) throw new Error('Kode cadangan rusak.');
  if (s.gender !== 'cewe') s.gender = 'cowo';
  return s;
}

// ---------- pemain-bot (kalibrasi & uji) ----------
// Memilih satu tindakan berikutnya. skill 0..1 menentukan peluang salah pilih (urutan tidak ideal).
export function botChoose(s, r = Math.random, skill = 1) {
  const cu = s.cucu; const cands = [];
  // dudukkan (tidak memakai cucu)
  const ft = freeTable(s); const w = s.waiting.filter(id => id >= 0 && s.custs[id].state === 'wait').sort((a, b) => s.custs[a].pat - s.custs[b].pat);
  const seatActs = ft >= 0 && w.length ? [{ t: 'select', c: w[0] }, { t: 'table', i: ft }] : null;
  if (cu.cur || cu.queue.length) return { seat: seatActs, task: null };
  const foodCust = s.custs.filter(c => c.state === 'food' || c.state === 'ojolWait').sort((a, b) => a.oseq - b.oseq);
  // antar yang di tangan (urut pesanan)
  for (const c of foodCust) if (cu.hands.some(p => p.cid === c.id)) cands.push(c.kind === 'ojol' ? { t: 'ojol' } : { t: 'table', i: c.table });
  if (s.cfg.omaOff && s.kasirQ.length && s.custs[s.kasirQ[0]].state === 'kasirQ') cands.push({ t: 'kasir' });
  s.tables.forEach((tb, i) => { if (tb.cust >= 0 && s.custs[tb.cust].state === 'ready') cands.push({ t: 'table', i }); });
  if (cu.hands.length < s.cfg.hands) for (const c of foodCust) { const p = s.plates.find(p => p.cid === c.id); if (p) { cands.push({ t: 'plate', id: p.id }); } }
  s.tables.forEach((tb, i) => { if (tb.dirty && tb.cust < 0) cands.push({ t: 'table', i }); });
  if (!cands.length) return { seat: seatActs, task: null };
  // pemain terampil mengumpulkan beberapa piring sekali jalan sebelum mengantar
  const pl = cands.find(c => c.t === 'plate'); if (pl && cu.hands.length && cu.hands.length < s.cfg.hands && r() < skill) return { seat: seatActs, task: pl };
  const choice = r() < 0.35 * (1 - skill) ? cands[Math.floor(r() * cands.length)] : cands[0];
  return { seat: seatActs, task: choice };
}
export function botPlayShift(cfg, skill, seed) {
  const s = newShift(cfg, seed); const r = rng(seed * 7 + 3); const react = 0.15 + 1.25 * (1 - skill); let next = react; let nextSeat = 0;
  while (!s.over) {
    tick(s, 0.1);
    if (s.t >= next) {
      const ch = botChoose(s, r, skill);
      if (ch.seat && s.t >= nextSeat) { ch.seat.forEach(a => act(s, a)); nextSeat = s.t + react * 1.2; }
      if (ch.task) { act(s, ch.task); next = s.t + react * (0.7 + r() * 0.6); }
    }
  }
  return s;
}
const BUY_ORDER = ['kompor2', 'nampan', 'soto', 'sepatu', 'kipas', 'bangku', 'ricecooker', 'sari', 'jeruk', 'meja5', 'kompor3', 'spanduk', 'ojol', 'bubur', 'dekor', 'meja6'];
export function botShop(save) {
  let s = save; const daysLeft = CHAPTER1.days - s.day;
  for (const id of BUY_ORDER) {
    if (!shopAvailable(s, id)) continue; const it = SHOP[id];
    const reserveNeed = daysLeft < 10 ? chapterTarget(s) * (1 - daysLeft / 12) : 60;
    if (s.money - it.cost >= reserveNeed) s = buy(s, id);
  }
  return s;
}
