// Aturan pertarungan "The Silent Gong". Murni hitungan, tanpa gambar, supaya bisa diuji komputer dan nanti dipakai main bersama:
// semua pemain mengirim perintah (data biasa), angka acaknya berbiji sama, jadi hasil di tiap HP sama.
export const TOKOH = {
  finn: { nm: 'Finn', job: 'Thief', hp: 62, atk: 15, def: 5, spd: 14, sp: 3, crit: 0.2, depan: 1 },
  wren: { nm: 'Wren', job: 'Archer', hp: 54, atk: 17, def: 3, spd: 11, sp: 3, crit: 0.1, depan: 0 },
};
export const MONSTER = {
  mist: { nm: 'Mistling', hp: 34, atk: 13, def: 2, spd: 10 },
  hound: { nm: 'Fog Hound', hp: 48, atk: 15, def: 3, spd: 15 },
  shell: { nm: 'Shellback', hp: 56, atk: 14, def: 8, spd: 5 },
  ringer: { nm: 'The Drowned Ringer', hp: 214, atk: 16, def: 5, spd: 9, bos: 1 },
};
export const LAGA = { 1: ['mist', 'mist'], 2: ['mist', 'hound', 'mist'], 3: ['shell', 'hound', 'mist'], 4: ['ringer'] };
export const TONIK = 34, UNITE = 48, ISI_UNITE = 3, SIAGA = 3; // Unite siap tiap 3 giliran; tiap ronde ke-3 bos mengangkat pemukul
export const SULIT = { hp: 1.14, atk: 1.15 };
const acak = (s) => ((s.biji = (Math.imul(s.biji, 1664525) + 1013904223) >>> 0) / 4294967296);
const goyang = (s, x) => x * (0.92 + acak(s) * 0.16);
const makhluk = (s, j) => { const m = MONSTER[j], k = s.sulit ? SULIT : { hp: 1, atk: 1 }, hp = Math.round(m.hp * k.hp); return { ...m, j, hp, mx: hp, atk: m.atk * k.atk, id: 'm' + s.no++, niat: null }; };
export function baru(no, { sulit = false, biji = 1, tonik = 2, marah = false, luka = 0 } = {}) {
  const s = { laga: no, sulit, biji: biji >>> 0, r: 0, no: 0, tonik, marah, unite: 1, q: [], selesai: 0, panggil: 0 };
  s.h = ['finn', 'wren'].map((k) => ({ ...TOKOH[k], j: k, mx: TOKOH[k].hp, id: k, jaga: 0 })); s.h[0].hp -= luka;
  s.m = LAGA[no].map((j) => makhluk(s, j)); ronde(s); return s;
}
export const hidup = (L) => L.filter((q) => q.hp > 0);
const cari = (s, id) => s.h.find((q) => q.id === id) || s.m.find((q) => q.id === id);
// awal ronde: tiap musuh menentukan niatnya dan niat itu DIPERLIHATKAN kepada pemain
export function ronde(s) {
  s.r++; s.h.forEach((q) => { q.jaga = 0; });
  for (const m of hidup(s.m)) {
    const L = hidup(s.h), dpn = L.find((q) => q.depan), kena = dpn && L.length > 1 ? (acak(s) < 0.62 ? dpn : L.find((q) => !q.depan)) : L[0], n = { c: 'serang', t: kena.id };
    if (m.j === 'hound' && (s.r + (s.laga === 3 ? 1 : 0)) % 2 === 0) n.c = 'terkam';
    if (m.j === 'shell' && s.r % 3 === 1) n.c = 'ringkuk';
    if (m.bos) { if (s.r % SIAGA === 0) n.c = 'besar'; else if (s.panggil === 0 && m.hp < m.mx * 0.55) n.c = 'panggil'; else if (s.marah && s.r === 1) n.c = 'terkam'; }
    m.niat = n; m.terbuka = n.c === 'besar'; m.keras = n.c === 'ringkuk'; m.goyah = 0;
  }
  s.q = []; return s;
}
export const bisa = (s, id, c) => { const a = cari(s, id); return a.hp > 0 && (c === 'jurus' ? a.sp > 0 : c === 'tonik' ? s.tonik - s.h.filter((q) => q.pesan === 'tonik').length > 0 : c === 'unite' ? s.unite >= ISI_UNITE && s.h.every((q) => q.hp > 0) : true); };
// perintah: { finn: {c, t}, wren: {c, t} } atau { unite: idMusuh }
export function perintah(s, p) {
  const q = []; if (p.unite) { s.unite = -1; q.push({ a: 'unite', c: 'unite', t: p.unite, v: 13 }); }
  else for (const a of hidup(s.h)) { const k = p[a.id] || { c: 'jaga' }; let c = k.c; if (c === 'jurus' && a.sp <= 0) c = 'serang'; if (c === 'jaga') { a.jaga = 1; q.push({ a: a.id, c, v: 99 }); continue; } if (c === 'jurus') a.sp--; if (c === 'tonik') { if (s.tonik <= 0) c = 'serang'; else s.tonik--; } q.push({ a: a.id, c, t: k.t, v: a.spd * (0.92 + acak(s) * 0.16) + (c === 'tonik' ? 6 : 0) }); }
  for (const m of hidup(s.m)) q.push({ a: m.id, c: m.niat.c, t: m.niat.t, v: m.niat.c === 'ringkuk' ? 90 : m.niat.c === 'besar' || m.niat.c === 'terkam' ? 2 + acak(s) : m.spd * (0.92 + acak(s) * 0.16) });
  s.q = q.sort((x, y) => y.v - x.v); return s.q;
}
// mengambil gerakan berikutnya (sasaran yang sudah tumbang diganti); null = ronde selesai
export function ambil(s) {
  while (s.q.length && !s.selesai) { const k = s.q.shift(), pihak = k.a === 'unite' ? 1 : +!!s.h.find((q) => q.id === k.a); if (k.a !== 'unite' && cari(s, k.a).hp <= 0) continue; if (k.a === 'unite' && hidup(s.h).length < 2) continue;
    if (!pihak && cari(s, k.a).goyah) return { ...k, c: 'goyah', pihak };
    if (k.c === 'tonik') { const t = cari(s, k.t); if (!t || t.hp <= 0) k.t = hidup(s.h).sort((x, y) => x.hp / x.mx - y.hp / y.mx)[0].id; } else if (k.t) { const L = hidup(pihak ? s.m : s.h); if (!L.length) return null; if (!L.some((q) => q.id === k.t)) k.t = L[0].id; }
    return { ...k, pihak }; }
  return null;
}
const pukul = (s, t, d) => { d = Math.max(1, Math.round(d)); t.hp = Math.max(0, t.hp - d); return { t: t.id, d, tumbang: t.hp <= 0 }; };
// tepat: 0 = tidak mengetuk, 1 = ketukan pas. Pemukul: +25%. Yang dipukul: −35%.
export function terap(s, k, tepat = 0) {
  const e = { ...k, tepat, kena: [] }, a = k.a === 'unite' ? null : cari(s, k.a), t = k.t && cari(s, k.t), bonus = 1 + 0.25 * tepat;
  const pertahanan = (m) => m.def * (m.keras ? 2.1 : 1), buka = (m) => (m.terbuka ? 1.4 : 1);
  if (k.c === 'jaga' || k.c === 'ringkuk' || k.c === 'goyah') { /* tidak ada kerusakan */ }
  else if (k.c === 'unite') e.kena.push(pukul(s, t, (goyang(s, UNITE) - pertahanan(t) * 0.5) * buka(t) * bonus));
  else if (k.c === 'tonik') { const n = Math.min(TONIK, t.mx - t.hp); t.hp += n; e.kena.push({ t: t.id, d: -n }); }
  else if (k.pihak && k.c === 'serang') { const kr = acak(s) < a.crit; e.kritis = kr; e.kena.push(pukul(s, t, Math.max(2, goyang(s, a.atk) * (kr ? 1.6 : 1) - pertahanan(t)) * buka(t) * bonus)); }
  else if (k.c === 'jurus' && a.id === 'finn') { e.kena.push(pukul(s, t, Math.max(3, goyang(s, a.atk * 1.65) - pertahanan(t) * 0.6) * buka(t) * bonus)); if (t.hp > 0 && t.niat?.c === 'terkam') { t.goyah = 1; e.putus = 1; } }
  else if (k.c === 'jurus') e.kena.push(pukul(s, t, goyang(s, a.atk * 1.55) * buka(t) * bonus)); // Wren: menembus pertahanan
  else if (k.c === 'panggil') { s.panggil = 1; const m = makhluk(s, 'mist'); m.niat = null; s.m.push(m); e.baru = m.id; }
  else { const luar = 1 - 0.35 * tepat, kali = { serang: 1, terkam: 1.75, besar: 2.05 }[k.c]; for (const l of k.c === 'besar' ? hidup(s.h) : [t]) e.kena.push(pukul(s, l, Math.max(2, goyang(s, a.atk * kali) - l.def) * (l.jaga ? (k.c === 'serang' ? 0.5 : 0.36) : 1) * luar)); }
  if (!hidup(s.m).length) s.selesai = 1; else if (!hidup(s.h).length) s.selesai = -1; return e;
}
export function tutupRonde(s) { if (!s.selesai) { s.unite = Math.min(ISI_UNITE, s.unite + 1); ronde(s); } return s; }

// ---------- duel: Strike > Feint > Guard > Strike. Ucapan (dan sikap badan) lawan memberi petunjuk ----------
export const GERAK = ['strike', 'feint', 'guard'], MENANG = { strike: 'feint', feint: 'guard', guard: 'strike' };
export function duelBaru({ biji = 1, sulit = false } = {}) { const d = { biji: biji >>> 0, r: 0, kita: sulit ? 3 : 4, dia: sulit ? 5 : 4, lalu: [], selesai: 0 }; duelNiat(d); return d; }
export function duelNiat(d) { d.r++; let g = GERAK[Math.floor(acak(d) * 3)]; if (d.lalu.length > 1 && d.lalu.slice(-2).every((x) => x === g)) g = GERAK[(GERAK.indexOf(g) + 1) % 3]; d.lalu.push(g); d.niat = g; d.samar = d.r > 3; d.kalimat = Math.floor(acak(d) * 2); return d; }
export function duelMain(d, g) { const l = d.niat, h = MENANG[g] === l ? 1 : MENANG[l] === g ? -1 : 0; if (h === 1) d.dia--; else if (h === -1) d.kita--; else if (g === 'strike') { d.dia--; d.kita--; } if (d.dia <= 0) d.selesai = 1; else if (d.kita <= 0) d.selesai = -1; const e = { kita: g, lawan: l, h, adu: h === 0 && g === 'strike' }; if (!d.selesai) duelNiat(d); return e; }
