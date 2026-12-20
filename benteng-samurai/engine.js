// Benteng Samurai v0.1 — mesin murni (tanpa tampilan). Dua papan: papan 0 = pemain, papan 1 = bot.
// Penyerang di papan b adalah kiriman pemain lawan (1 - b). Satuan: jalur 0..4, panjang jalur dalam "petak" (y).
// y = 0.5..5.5 = baris penjaga 0..5 (0 = paling dekat pagoda); penyerang muncul di y = SPAWN_Y lalu berjalan ke y kecil.
// Semua angka di UNITS/RICE/RAIN adalah usulan v0.1 yang dikalibrasi dengan laga bot vs bot (tests/benteng-samurai.test.mjs).

export const VERSION = '0.3.0';
export const LANES = 5, ROWS = 6, SPAWN_Y = 8.8, SIEGE_Y = -0.65;
export const GAME_SEC = 360, SD_SEC = 90, OPEN_SEC = 20;
export const PAGODA_OF_LANE = [0, 0, 1, 2, 2], PAGODA_X = [0.5, 2, 3.5], PAGODA_HP = [300, 200, 300];
export const PAGODA_NAME = ['Kiri', 'Istana', 'Kanan'];
export const UNITS = {
  sawah: { kind: 'def', cost: 50, cd: 6, hp: 6 },
  pemanah: { kind: 'def', cost: 100, cd: 6, hp: 10, dmg: 2, rate: 1.6, range: 5.5, wind: 0.35, cycle: 0.55 },
  samurai: { kind: 'def', cost: 125, cd: 9, hp: 26, dmg: 4, rate: 1.0, reach: 1.15, wind: 0.26, cycle: 1.0 },
  pagar: { kind: 'def', cost: 50, cd: 12, hp: 60 },
  ninja: { kind: 'atk', cost: 100, cd: 4, squad: 3, gap: 0.45, hp: 14, speed: 0.9, dmg: 2, cycle: 1.15, hits: [0.22, 0.5], stop: 0.75 },
  oni: { kind: 'atk', cost: 150, cd: 7, squad: 1, gap: 0, hp: 50, speed: 0.45, dmg: 8, cycle: 1.4, hits: [0.72], stop: 0.9 },
};
// Saling-kalah: Pemanah ×2 ke Ninja; Ninja membakar Sawah ×2 dan melompati Pagar pertama; Oni ×1.5 ke Pagar, ×1.25 ke pagoda.
export const BONUS = { pemanah_ninja: 2, ninja_sawah: 2, oni_pagar: 1.5, oni_pagoda: 1.25 };
export const CARDS = ['sawah', 'pemanah', 'samurai', 'pagar', 'ninja', 'oni'];
export const NAME = { sawah: 'Sawah', pemanah: 'Pemanah', samurai: 'Samurai', pagar: 'Pagar Bambu', ninja: 'Ninja', oni: 'Oni' };
export const RICE = { start: 150, passive: 10, passiveEvery: 3, sawah: 25, sawahEvery: 12, sawahFirst: 6, sdMult: 2, helpMult: 1.5 };
// Babak penentuan: pasukan yang dikirim sesudah waktu habis lebih kuat, supaya laga tidak buntu.
export const SD_HP = 1.5;
export const RAIN = { dmg: 12, delay: 0.8, openAt: OPEN_SEC };
export const JUMP = { sec: 0.55, dist: 1.6 };
// Pagoda ikut menembak penyerang yang sudah sampai di kakinya (tanpa ini penyerang yang lolos tidak bisa dilawan).
export const PAG_SHOT = { dmg: 4, rate: 1.2, wind: 0.3 };
const START_CD = { sawah: 0, pemanah: 0, samurai: 3, pagar: 5, ninja: OPEN_SEC, oni: OPEN_SEC };

// acak berbenih; keadaannya disimpan di G.rs supaya permainan bisa disalin persis (PvP: sidik jari & salin keadaan)
function nextRand(G) { G.rs = (G.rs + 0x6D2B79F5) >>> 0; let t = G.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
function attachRand(G) { Object.defineProperty(G, 'rand', { value: () => nextRand(G), enumerable: false, configurable: true, writable: true }); return G; }
function board() {
  return { rice: RICE.start, passiveT: 0, cd: { ...START_CD }, rain: 1, rainPending: [], def: [], atk: [], arrows: [],
    pag: PAGODA_HP.map((h) => ({ hp: h, max: h, cd: 0, shot: [] })), stats: { placed: 0, sent: 0, earned: 0, kills: 0, lost: 0 } };
}

// bots: [null | 'mudah' | 'sulit', ...] untuk pemain 0 dan 1
export function newGame({ seed = Date.now() % 1e9, bots = [null, 'mudah'] } = {}) {
  const G = { v: VERSION, t: 0, n: 0, phase: 'play', winner: null, reason: '', seed, bots, P: [board(), board()], ev: [], id: 1, think: [0.5, 0.5], rs: seed >>> 0 };
  return attachRand(G);
}
export const towers = (b) => b.pag.filter((p) => p.hp > 0).length;
export const hpSum = (b) => b.pag.reduce((s, p) => s + Math.max(0, p.hp), 0);
const ev = (G, e) => { G.ev.push(e); if (G.ev.length > 600) G.ev.splice(0, 300); };
export const cellFree = (b, lane, row) => !b.def.some((d) => d.lane === lane && d.row === row);

export function canAct(G, p, cmd) {
  if (G.phase === 'end') return 'Permainan sudah selesai';
  const me = G.P[p];
  if (cmd.t === 'rain') {
    if (!me.rain) return 'Hujan Panah sudah dipakai';
    if (G.t < RAIN.openAt) return `Hujan Panah terbuka di detik ${RAIN.openAt}`;
    return cmd.lane >= 0 && cmd.lane < LANES ? null : 'Pilih jalur';
  }
  const U = UNITS[cmd.card]; if (!U) return 'Kartu tidak dikenal';
  if (me.cd[cmd.card] > 0) return 'Kartu belum siap';
  if (me.rice < U.cost) return 'Beras kurang';
  if (!(cmd.lane >= 0 && cmd.lane < LANES)) return 'Pilih jalur';
  if (cmd.t === 'place') {
    if (U.kind !== 'def') return 'Kartu ini dikirim ke lawan';
    if (!(cmd.row >= 0 && cmd.row < ROWS)) return 'Pilih petak';
    if (!cellFree(me, cmd.lane, cmd.row)) return 'Petak sudah terisi';
    return null;
  }
  if (cmd.t === 'send') {
    if (U.kind !== 'atk') return 'Kartu ini dipasang di papan sendiri';
    if (G.t < OPEN_SEC) return `Serangan dibuka di detik ${OPEN_SEC}`;
    return null;
  }
  return 'Perintah tidak dikenal';
}
export function act(G, p, cmd) {
  const err = canAct(G, p, cmd); if (err) return { ok: false, err };
  const me = G.P[p], foe = G.P[1 - p];
  if (cmd.t === 'rain') { me.rain = 0; me.rainPending.push({ lane: cmd.lane, t: RAIN.delay }); ev(G, { k: 'rain', b: p, lane: cmd.lane }); return { ok: true }; }
  const U = UNITS[cmd.card]; me.rice -= U.cost; me.cd[cmd.card] = U.cd;
  if (cmd.t === 'place') {
    const d = { id: G.id++, type: cmd.card, lane: cmd.lane, row: cmd.row, y: cmd.row + 0.5, hp: U.hp, max: U.hp, cd: 0.4, atk: -1, threat: false, prodT: RICE.sawahFirst, foe: 0, hitAt: -9 };
    me.def.push(d); me.stats.placed++; ev(G, { k: 'place', b: p, id: d.id, type: d.type, lane: d.lane, row: d.row });
  } else {
    const hpK = G.phase === 'sd' ? SD_HP : 1;
    for (let k = 0; k < U.squad; k++) { // Ninja datang satu regu (3), Oni sendiri
      const a = { id: G.id++, type: cmd.card, lane: cmd.lane, x: cmd.lane, y: SPAWN_Y + 0.3 + k * U.gap * 2, hp: U.hp * hpK, max: U.hp * hpK, st: 'walk', t: 0, tgt: 0, jumped: false, y0: 0, pg: -1, hitAt: -9, ph: G.rand() * 6 };
      foe.atk.push(a); ev(G, { k: 'spawn', b: 1 - p, id: a.id, type: a.type, lane: a.lane });
    }
    me.stats.sent++;
  }
  return { ok: true };
}

function hitDef(G, bi, d, dmg) {
  d.hp -= dmg; d.hitAt = G.t; ev(G, { k: 'hitDef', b: bi, id: d.id, type: d.type });
  if (d.hp <= 0) { const B = G.P[bi]; B.def.splice(B.def.indexOf(d), 1); B.stats.lost++; ev(G, { k: 'dieDef', b: bi, id: d.id, type: d.type, lane: d.lane, row: d.row }); }
}
function hitAtk(G, bi, a, dmg) {
  if (a.st === 'gone') return; a.hp -= dmg; a.hitAt = G.t; ev(G, { k: 'hitAtk', b: bi, id: a.id, type: a.type });
  if (a.hp <= 0) { a.st = 'gone'; G.P[1 - bi].stats.lost++; G.P[bi].stats.kills++; ev(G, { k: 'dieAtk', b: bi, id: a.id, type: a.type, lane: a.lane, x: a.x, y: a.y }); }
}
export function dmgPagoda(G, bi, i, amt) {
  const p = G.P[bi].pag[i]; if (p.hp <= 0) return;
  const before = Math.ceil((p.hp / p.max) * 3 - 1e-6); p.hp = Math.max(0, p.hp - amt); const after = Math.ceil((p.hp / p.max) * 3 - 1e-6);
  ev(G, { k: 'hitPag', b: bi, i, hp: p.hp });
  for (let f = before - 1; f >= after; f--) ev(G, { k: 'floor', b: bi, i, f });
  if (p.hp <= 0) {
    ev(G, { k: 'pagDown', b: bi, i });
    const cfg = G.bots[bi] && BOT[G.bots[bi]]; const B = G.P[bi];
    if (cfg && cfg.lossBonus && !B.bonusMult) { B.rice += cfg.lossBonus.once; B.stats.earned += cfg.lossBonus.once; B.bonusMult = cfg.lossBonus.passive; ev(G, { k: 'bonus', b: bi, amt: cfg.lossBonus.once }); }
    if (G.phase === 'sd') end(G, 1 - bi, `Pagoda ${PAGODA_NAME[i]} ${bi === 0 ? 'Anda' : 'lawan'} roboh pertama di babak penentuan`);
    else if (towers(G.P[bi]) === 0) end(G, 1 - bi, 'Ketiga pagoda roboh');
  }
}
function end(G, winner, reason) { if (G.phase === 'end') return; G.phase = 'end'; G.winner = winner; G.reason = reason; ev(G, { k: 'end', winner }); }

function stepBoard(G, bi, dt) {
  const B = G.P[bi], foeB = G.P[1 - bi]; const t = G.t;
  // beras
  const mult = (G.phase === 'sd' ? RICE.sdMult : 1); const help = towers(B) < towers(foeB) ? RICE.helpMult : 1;
  B.passiveT += dt; if (B.passiveT >= RICE.passiveEvery) { B.passiveT -= RICE.passiveEvery; const r = Math.round(RICE.passive * mult * help * (B.bonusMult || 1)); B.rice += r; B.stats.earned += r; }
  for (const k in B.cd) B.cd[k] = Math.max(0, B.cd[k] - dt);
  // Hujan Panah
  for (let i = B.rainPending.length - 1; i >= 0; i--) {
    const r = B.rainPending[i]; r.t -= dt; if (r.t > 0) continue; B.rainPending.splice(i, 1);
    for (const a of B.atk) if (a.lane === r.lane && a.st !== 'gone' && a.y <= SPAWN_Y) hitAtk(G, bi, a, RAIN.dmg);
    ev(G, { k: 'rainHit', b: bi, lane: r.lane });
  }
  // penjaga
  for (const d of [...B.def]) {
    if (d.hp <= 0) continue; const U = UNITS[d.type]; d.cd -= dt;
    if (d.type === 'sawah') {
      d.prodT -= dt; if (d.prodT <= 0) { d.prodT += RICE.sawahEvery; const r = Math.round(RICE.sawah * mult); B.rice += r; B.stats.earned += r; ev(G, { k: 'rice', b: bi, id: d.id, amt: r, lane: d.lane, row: d.row }); }
      continue;
    }
    if (d.type === 'pagar') continue;
    if (d.type === 'pemanah') {
      d.threat = B.atk.some((a) => a.lane === d.lane && a.st !== 'gone' && a.y > d.y && a.y - d.y <= U.range && a.y <= SPAWN_Y - 0.4);
      if (d.atk < 0 && d.cd <= 0 && d.threat) { d.atk = 0; d.cd = U.rate; }
      if (d.atk >= 0) { const prev = d.atk; d.atk += dt; if (prev < U.wind && d.atk >= U.wind) { B.arrows.push({ lane: d.lane, y: d.y + 0.3 }); ev(G, { k: 'shoot', b: bi, id: d.id }); } if (d.atk >= U.cycle) d.atk = -1; }
    } else if (d.type === 'samurai') {
      const foe = B.atk.find((a) => a.lane === d.lane && a.st !== 'gone' && a.st !== 'jump' && a.y > d.y && a.y - d.y <= U.reach);
      d.threat = !!foe || B.atk.some((a) => a.lane === d.lane && a.st !== 'gone' && a.y > d.y && a.y - d.y <= U.reach + 2);
      if (d.atk < 0 && d.cd <= 0 && foe) { d.atk = 0; d.cd = U.rate; d.foe = foe.id; }
      if (d.atk >= 0) {
        const prev = d.atk; d.atk += dt;
        if (prev < U.wind && d.atk >= U.wind) { const f = B.atk.find((a) => a.id === d.foe); ev(G, { k: 'slash', b: bi, id: d.id }); if (f && f.st !== 'gone' && f.y - d.y <= U.reach + 0.3) hitAtk(G, bi, f, U.dmg); }
        if (d.atk >= U.cycle) d.atk = -1;
      }
    }
  }
  // panah
  for (let i = B.arrows.length - 1; i >= 0; i--) {
    const p = B.arrows[i]; p.y += 8 * dt;
    const hit = B.atk.find((a) => a.lane === p.lane && a.st !== 'gone' && Math.abs(a.y - p.y) < 0.4);
    if (hit) { B.arrows.splice(i, 1); hitAtk(G, bi, hit, UNITS.pemanah.dmg * (hit.type === 'ninja' ? BONUS.pemanah_ninja : 1)); }
    else if (p.y > SPAWN_Y + 0.5) B.arrows.splice(i, 1);
  }
  // pagoda menembak penyerang di kakinya
  for (let i = 0; i < 3; i++) {
    const P = B.pag[i]; if (P.hp <= 0) { P.shot.length = 0; continue; } P.cd -= dt;
    for (let k = P.shot.length - 1; k >= 0; k--) { const s = P.shot[k]; s.t -= dt; if (s.t > 0) continue; P.shot.splice(k, 1); const a = B.atk.find((q) => q.id === s.id); if (a) hitAtk(G, bi, a, PAG_SHOT.dmg); }
    if (P.cd > 0) continue;
    const a = B.atk.find((q) => q.st !== 'gone' && ((q.st === 'siege' && q.pg === i) || (q.y < 0.3 && PAGODA_OF_LANE[q.lane] === i)));
    if (a) { P.cd = PAG_SHOT.rate; P.shot.push({ id: a.id, t: PAG_SHOT.wind }); ev(G, { k: 'pagShoot', b: bi, i, id: a.id }); }
  }
  // penyerang (kiriman lawan)
  for (const a of B.atk) {
    if (a.st === 'gone') continue; const U = UNITS[a.type];
    if (a.st === 'walk') {
      a.ph += dt * (a.type === 'ninja' ? 10 : 4.5);
      let blk = null; for (const d of B.def) if (d.lane === a.lane && d.y < a.y && a.y - d.y <= U.stop && (!blk || d.y > blk.y)) blk = d;
      if (blk) {
        if (a.type === 'ninja' && blk.type === 'pagar' && !a.jumped) { a.st = 'jump'; a.t = 0; a.y0 = a.y; ev(G, { k: 'jump', b: bi, id: a.id }); }
        else { a.st = 'hit'; a.t = 0; a.tgt = blk.id; }
      } else {
        a.y -= U.speed * dt;
        if (a.y <= SIEGE_Y) { a.y = SIEGE_Y; a.st = 'siege'; a.t = 0; a.pg = PAGODA_OF_LANE[a.lane]; }
      }
    } else if (a.st === 'jump') {
      a.t += dt; a.y = a.y0 - JUMP.dist * Math.min(1, a.t / JUMP.sec);
      if (a.t >= JUMP.sec) { a.st = 'walk'; a.jumped = true; }
    } else if (a.st === 'hit') {
      const d = B.def.find((q) => q.id === a.tgt);
      if (!d) { a.st = 'walk'; continue; }
      const T0 = a.t % U.cycle; a.t += dt; const T1 = a.t % U.cycle;
      for (const h of U.hits) if ((T0 < h && T1 >= h) || (T1 < T0 && h <= T1)) {
        const bonus = a.type === 'ninja' && d.type === 'sawah' ? BONUS.ninja_sawah : a.type === 'oni' && d.type === 'pagar' ? BONUS.oni_pagar : 1;
        ev(G, { k: a.type === 'oni' ? 'smash' : 'stab', b: bi, id: a.id, target: d.type });
        hitDef(G, bi, d, U.dmg * bonus); if (d.hp <= 0) break;
      }
    } else if (a.st === 'siege') {
      if (B.pag[a.pg].hp <= 0) { // pagoda jalur ini roboh: cari pagoda terdekat yang masih berdiri
        let best = -1; for (let i = 0; i < 3; i++) if (B.pag[i].hp > 0 && (best < 0 || Math.abs(PAGODA_X[i] - a.x) < Math.abs(PAGODA_X[best] - a.x))) best = i;
        if (best < 0) continue; a.pg = best;
      }
      const dx = PAGODA_X[a.pg] - a.x;
      if (Math.abs(dx) > 0.55) { a.x += Math.sign(dx) * Math.min(Math.abs(dx), U.speed * 1.3 * dt); a.ph += dt * (a.type === 'ninja' ? 10 : 4.5); a.moving = true; continue; }
      a.moving = false;
      const T0 = a.t % U.cycle; a.t += dt; const T1 = a.t % U.cycle;
      for (const h of U.hits) if ((T0 < h && T1 >= h) || (T1 < T0 && h <= T1)) {
        ev(G, { k: a.type === 'oni' ? 'smash' : 'stab', b: bi, id: a.id, target: 'pagoda' });
        dmgPagoda(G, bi, a.pg, U.dmg * (a.type === 'oni' ? BONUS.oni_pagoda : 1)); if (G.phase === 'end') return;
      }
    }
  }
  if (B.atk.length > 40 || (G.t % 2 < dt)) B.atk = B.atk.filter((a) => a.st !== 'gone' || G.t - a.hitAt < 1.5);
}

function step(G, dt) {
  if (G.phase === 'end') return;
  G.t += dt;
  for (let p = 0; p < 2; p++) if (G.bots[p]) { G.think[p] -= dt; if (G.think[p] <= 0) { G.think[p] = BOT[G.bots[p]].every * (0.8 + G.rand() * 0.4); botThink(G, p); } }
  stepBoard(G, 0, dt); if (G.phase === 'end') return;
  stepBoard(G, 1, dt); if (G.phase === 'end') return;
  if (G.phase === 'play' && G.t >= GAME_SEC) {
    const a = towers(G.P[0]), b = towers(G.P[1]);
    if (a !== b) end(G, a > b ? 0 : 1, 'Waktu habis: pagoda tersisa lebih banyak');
    else { G.phase = 'sd'; ev(G, { k: 'sd' }); }
  } else if (G.phase === 'sd' && G.t >= GAME_SEC + SD_SEC) {
    const a = hpSum(G.P[0]), b = hpSum(G.P[1]);
    if (a === b) end(G, -1, 'Seri: sisa nyawa pagoda sama'); else end(G, a > b ? 0 : 1, 'Babak penentuan habis: sisa nyawa pagoda lebih banyak');
  }
}
export function tick(G, dt) { while (dt > 1e-9 && G.phase !== 'end') { const s = Math.min(dt, 1 / 30); step(G, s); dt -= s; } }

// ---------------- PvP: langkah tetap + salin keadaan ----------------
// Kedua HP menjalankan langkah yang sama persis (1/30 detik), jadi hasilnya identik selama perintahnya sama.
// Mesin hanya memakai + − × ÷, pembulatan, dan acak berbenih (Math.exp hanya di memori bot, tidak dipakai di PvP).
export const DT = 1 / 30;
export function fixedStep(G) { if (G.phase === 'end') return; step(G, DT); G.n++; } // setelah selesai, langkah berhenti di kedua HP
// keadaan → teks (tanpa daftar peristiwa tampilan & memori bot), dan sebaliknya
export function snapshot(G) { return JSON.stringify(G, (k, v) => (k === 'ev' || k === 'mem' ? undefined : v)); }
export function restore(s) { const G = JSON.parse(s); G.ev = []; return attachRand(G); }
// sidik jari keadaan (FNV-1a 32 bit) untuk mencocokkan dua HP
export function stateHash(G) { const s = snapshot(G); let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16); }
export const timeLeft = (G) => G.phase === 'sd' ? GAME_SEC + SD_SEC - G.t : Math.max(0, GAME_SEC - G.t);

// ---------------- bot ----------------
// every = jeda berpikir (detik); keep = beras cadangan; aim = peluang memilih jalur terbaik (sisanya acak);
// firstAtk = detik serangan pertama; oniAt = detik paling awal mengirim Oni; sawah = target jumlah sawah.
// Dua level: Mudah (dulu "Sedang" di v0.1) dan Sulit. Angka dasar Sulit dipilih lewat pencarian otomatis
// (±1.000 laga bot vs bot): bereaksi 2,5× lebih cepat, cadangan beras lebih besar, Oni ditahan sampai detik 90 lalu
// dikirim beruntun. Tambahan Sulit: (1) mengingat jalur yang paling sering diserbu lalu memperkuatnya lebih dulu
// (melawan serbuan satu jalur); (2) bonus beras setelah salah satu pagodanya roboh (permintaan dr. Marcus).
// fixLane hanya untuk uji: bot selalu menyerbu jalur itu (meniru pemain yang menyerbu satu jalur).
export const BOT = {
  mudah: { every: 1.5, keep: 40, aim: 0.85, firstAtk: 25, oniAt: 60, sawah: 5, rainAt: 40, sendRatio: 0.5, burst: 450 },
  sulit: { every: 0.6, keep: 90, aim: 0.7, firstAtk: 25, oniAt: 90, sawah: 5, rainAt: 80, sendRatio: 0.7, burst: 450, memory: { min: 2, share: 0.4, save: true }, lossBonus: { once: 250, passive: 1.5 } },
};
export const LEVELS = ['mudah', 'sulit'];
const DEFV = { pemanah: 1.5, samurai: 2, pagar: 1.4, sawah: 0 };
function laneDefense(B, lane) { let v = 0; for (const d of B.def) if (d.lane === lane) v += DEFV[d.type] * (d.hp / d.max); return v; }
function laneThreat(B, lane) { let v = 0; for (const a of B.atk) if (a.lane === lane && a.st !== 'gone') v += (a.type === 'oni' ? 2.6 : 1) * (a.hp / a.max) * (a.y < 7 ? 1.4 : 1); return v; }
function firstFree(B, lane, rows) { for (const r of rows) if (cellFree(B, lane, r)) return r; return -1; }
function botThink(G, p) {
  const cfg = BOT[G.bots[p]], me = G.P[p], foe = G.P[1 - p], R = G.rand;
  const tryPlace = (card, lane, rows) => { const row = firstFree(me, lane, rows); return row >= 0 && act(G, p, { t: 'place', card, lane, row }).ok; };
  const count = (type) => me.def.filter((d) => d.type === type).length;
  // 1) bahaya di papan sendiri: jalur dengan ancaman > pertahanan
  let worst = -1, gap = 0.6;
  for (let l = 0; l < LANES; l++) { const g = laneThreat(me, l) - laneDefense(me, l) * 0.8; if (g > gap) { gap = g; worst = l; } }
  if (worst >= 0) {
    const hasOni = me.atk.some((a) => a.lane === worst && a.type === 'oni' && a.st !== 'gone');
    const fence = me.def.some((d) => d.lane === worst && d.type === 'pagar');
    if (me.rain && G.t >= Math.max(RAIN.openAt, cfg.rainAt) && laneThreat(me, worst) >= 3.2) { act(G, p, { t: 'rain', lane: worst }); return; }
    if (hasOni && !fence && tryPlace('pagar', worst, [5, 4, 3])) return;
    if (tryPlace('pemanah', worst, [1, 2, 0, 3])) return;
    if (tryPlace('samurai', worst, [3, 4, 2])) return;
    if (me.rice < 100) return; // simpan beras untuk bertahan
  }
  // 1b) Sulit: perkuat jalur yang paling sering diserbu (pola pemain menyerbu satu jalur)
  if (cfg.memory) {
    const Mm = (me.mem ||= { seen: new Set(), hits: [0, 0, 0, 0, 0], last: G.t });
    const k = Math.exp(-(G.t - Mm.last) / 70); Mm.hits = Mm.hits.map((h) => h * k); Mm.last = G.t;
    for (const a of me.atk) if (!Mm.seen.has(a.id)) { Mm.seen.add(a.id); Mm.hits[a.lane] += a.type === 'oni' ? 1.5 : 0.5; }
    if (Mm.seen.size > 400) Mm.seen = new Set(me.atk.map((a) => a.id));
    const tot = Mm.hits.reduce((x, y) => x + y, 0); let hot = 0; for (let l = 1; l < LANES; l++) if (Mm.hits[l] > Mm.hits[hot]) hot = l;
    if (Mm.hits[hot] >= (cfg.memory.min ?? 2) && Mm.hits[hot] >= (cfg.memory.share ?? 0.4) * tot) {
      for (const [card, row] of [['pemanah', 1], ['pagar', 5], ['samurai', 3], ['pemanah', 2], ['samurai', 4], ['pagar', 5]]) {
        if (!cellFree(me, hot, row)) continue;
        if (me.rice >= UNITS[card].cost && me.cd[card] <= 0) { if (act(G, p, { t: 'place', card, lane: hot, row }).ok) return; }
        else if (cfg.memory.save && me.rice < UNITS[card].cost) return; // tabung untuk jalur panas
      }
    }
  }
  // 2) ekonomi awal
  if (count('sawah') < cfg.sawah && (G.t < 90 || count('sawah') < 2)) {
    const lanes = [2, 1, 3, 0, 4].filter((l) => cellFree(me, l, 0));
    if (lanes.length && tryPlace('sawah', lanes[0], [0])) return;
  }
  // 3) pertahanan dasar: pemanah tiap jalur, lalu samurai & pagar di depan
  const order = [0, 1, 2, 3, 4].sort((a, b) => laneDefense(me, a) - laneDefense(me, b) + (R() - 0.5) * 0.4);
  for (const l of order) if (!me.def.some((d) => d.lane === l && d.type === 'pemanah')) { if (tryPlace('pemanah', l, [1, 2, 0])) return; break; }
  // 4) menyerang: pilih jalur sasaran tiap ±15 detik, kirim beruntun ke jalur itu (serbuan) bila beras cukup
  const pick = (score) => { if (cfg.fixLane != null) return cfg.fixLane; if (R() > cfg.aim) return Math.floor(R() * LANES); let best = 0; for (let l = 1; l < LANES; l++) if (score(l) < score(best)) best = l; return best; };
  if (G.t >= Math.max(OPEN_SEC, cfg.firstAtk) && (me.focusT == null || G.t > me.focusT)) { me.focus = pick((l) => laneDefense(foe, l) + (foe.pag[PAGODA_OF_LANE[l]].hp <= 0 ? 9 : 0)); me.focusT = G.t + 15; }
  if (cfg.burst && me.focus != null && me.rice >= cfg.keep + cfg.burst) {
    if (G.t >= cfg.oniAt && act(G, p, { t: 'send', card: 'oni', lane: me.focus }).ok) return;
    if (act(G, p, { t: 'send', card: 'ninja', lane: me.focus }).ok) return;
  }
  if (G.t >= Math.max(OPEN_SEC, cfg.firstAtk) && me.rice >= cfg.keep + 100 && R() < cfg.sendRatio + (me.rice > 400 ? 0.3 : 0)) {
    const oniOk = G.t >= cfg.oniAt && me.rice >= cfg.keep + 150 && me.cd.oni <= 0;
    if (oniOk && R() < 0.55) {
      const l = pick((l) => laneDefense(foe, l) + foe.pag[PAGODA_OF_LANE[l]].hp / 120 + (foe.pag[PAGODA_OF_LANE[l]].hp <= 0 ? 9 : 0));
      if (act(G, p, { t: 'send', card: 'oni', lane: l }).ok) return;
    }
    const l = pick((l) => foe.def.filter((d) => d.lane === l && d.type === 'pemanah').length * 2 - foe.def.filter((d) => d.lane === l && d.type === 'sawah').length * 1.5 + laneDefense(foe, l) * 0.3);
    if (act(G, p, { t: 'send', card: 'ninja', lane: l }).ok) return;
  }
  // 5) memperkuat bila beras berlebih
  if (me.rice >= cfg.keep + 125) {
    const l = order[0];
    if (count('samurai') < 5 && tryPlace('samurai', l, [3, 2, 4])) return;
    if (count('pagar') < 5 && tryPlace('pagar', l, [5, 4])) return;
    if (tryPlace('pemanah', l, [2, 1, 3, 0])) return;
    if (count('sawah') < 5) { const lanes = [0, 1, 2, 3, 4].filter((q) => cellFree(me, q, 0)); if (lanes.length) tryPlace('sawah', lanes[0], [0]); }
  }
}


