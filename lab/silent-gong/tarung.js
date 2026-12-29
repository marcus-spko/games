// Aturan pertarungan "The Silent Gong". Murni hitungan, tanpa gambar, supaya bisa diuji komputer dan nanti dipakai main bersama:
// semua pemain mengirim perintah (data biasa), angka acaknya berbiji sama, jadi hasil di tiap HP sama.
export const TOKOH = {
  finn: { nm: 'Finn', job: 'Thief', hp: 62, atk: 15, def: 5, spd: 14, sp: 3, crit: 0.2, depan: 1 },
  wren: { nm: 'Wren', job: 'Archer', hp: 54, atk: 17, def: 3, spd: 11, sp: 3, crit: 0.1, depan: 0 },
  bram: { nm: 'Bram', job: 'Porter', hp: 84, atk: 15, def: 7, spd: 6, sp: 3, crit: 0.05, depan: 1, lindung: 1 }, // kawan pendamping buku Finn: Tahan = pasang badan untuk Finn, jurus = sapuan ke semua musuh
  rowan: { nm: 'Rowan', job: 'Knight', hp: 80, atk: 16, def: 8, spd: 8, sp: 3, crit: 0.08, depan: 1, lindung: 1 }, // jurus: memecah zirah dan melemahkan pukulan musuh itu
  lyra: { nm: 'Lyra', job: 'Mage', hp: 52, atk: 17, def: 3, spd: 10, sp: 3, crit: 0.05, depan: 0 }, // jurus: menembus pertahanan, meluruhkan semua zirah, memulihkan yang paling terluka
};
export const MONSTER = {
  mist: { nm: 'Mistling', hp: 34, atk: 13, def: 2, spd: 10 },
  hound: { nm: 'Fog Hound', hp: 48, atk: 15, def: 3, spd: 15 },
  shell: { nm: 'Shellback', hp: 56, atk: 14, def: 8, spd: 5 },
  ringer: { nm: 'The Drowned Ringer', hp: 214, atk: 16, def: 5, spd: 9, bos: 1 },
  sipir: { nm: 'The Warden', hp: 232, atk: 17, def: 6, spd: 7, bos: 1, zirah: 3 }, // zirah besi: selama masih ada, pukulan biasa tinggal separuh. Jurus dan duet memecahnya
};
export const LAGA = { 1: ['mist', 'mist'], 2: ['mist', 'hound', 'mist'], 3: ['shell', 'hound', 'mist'], 4: ['ringer'], 5: ['mist', 'mist'], 6: ['hound'], 11: ['mist', 'mist'], 12: ['hound', 'mist', 'mist'], 13: ['shell', 'hound', 'hound'], 14: ['mist', 'mist', 'mist'], 15: ['shell', 'mist', 'hound'], 21: ['shell', 'mist', 'mist'], 22: ['hound', 'mist', 'hound'], 24: ['hound', 'shell', 'mist'], 23: ['sipir'] }; // 21-23 = bab 3 // 11-14 = bab 2 bersama Bram // 5 dan 6 = monster di jalan, boleh dilewati
// musuh dikuatkan mengikuti level pemain yang HANYA mengikuti cerita, jadi rasanya tetap seperti sebelum ada level
export const KUAT = { 1: [1, 1], 2: [1.06, 1.05], 3: [1.12, 1.10], 4: [1.16, 1.10], 5: [1, 1], 6: [1, 1.05], 11: [1.32, 1.30], 12: [1.44, 1.38], 13: [1.44, 1.36], 14: [1.24, 1.20], 15: [1.36, 1.32], 21: [1.50, 1.46], 22: [1.60, 1.50], 24: [1.54, 1.46], 23: [1.62, 1.44] };
// ---------- level: satu level untuk seluruh rombongan ----------
export const butuh = (lv) => 40 + 15 * lv, EXP = { 1: 60, 2: 75, 3: 85, 4: 70, 5: 16, 6: 17, pip: 33, 11: 70, 12: 100, 13: 120, 14: 95, 15: 85, kurir: 45, kotak: 20, sinar: 45, gudang: 40, 21: 120, 22: 130, 24: 90, 23: 190, atap: 60, bohong: 15 }, BATAS = 10, TIAP = { hp: 4, atk: 1 };
export const PILIHAN = { 2: ['bekal', 'tebal', 'jeli'], 4: ['duet', 'tajam', 'racik'], 6: ['bekal', 'tebal', 'jeli', 'duet', 'tajam', 'racik'], 8: ['bekal', 'tebal', 'jeli', 'duet', 'tajam', 'racik'], 10: ['bekal', 'tebal', 'jeli', 'duet', 'tajam', 'racik'] }; // level 6, 8, dan 10: tiga dari yang belum dipilih
// menambah EXP; mengembalikan daftar level baru yang dicapai
export function dapat(J, n) { const L = []; if (J.lv >= BATAS) return L; J.exp += n; while (J.lv < BATAS && J.exp >= butuh(J.lv)) { J.exp -= butuh(J.lv); J.lv++; L.push(J.lv); } if (J.lv >= BATAS) J.exp = 0; return L; }
export const TONIK = 34, UNITE = 48, ISI_UNITE = 3, SIAGA = 3; // Unite siap tiap 3 giliran; tiap ronde ke-3 bos mengangkat pemukul
export const SULIT = { hp: 1.14, atk: 1.15 };
const acak = (s) => ((s.biji = (Math.imul(s.biji, 1664525) + 1013904223) >>> 0) / 4294967296);
const goyang = (s, x) => x * (0.92 + acak(s) * 0.16);
const makhluk = (s, j) => { const m = MONSTER[j], k = s.sulit ? SULIT : { hp: 1, atk: 1 }, [kh, ka] = KUAT[s.laga], hp = Math.round(m.hp * k.hp * kh); return { ...m, j, zirah: m.zirah || 0, hp, mx: hp, atk: m.atk * k.atk * ka, id: 'm' + s.no++, niat: null }; };
export function baru(no, { rekan = 'wren', bekalMusuh = 0, sulit = false, biji = 1, tonik = 2, marah = false, luka = 0, lv = 1, pilih = [] } = {}) {
  const ada = (k) => pilih.includes(k), n = lv - 1;
  const s = { laga: no, sulit, biji: biji >>> 0, r: 0, no: 0, tonik, marah, unite: 1, q: [], selesai: 0, panggil: 0, isi: ada('duet') ? ISI_UNITE - 1 : ISI_UNITE, jeli: +ada('jeli'), tajam: ada('tajam') ? 1.2 : 1, obat: ada('racik') ? TONIK + 18 : TONIK };
  s.siaga = LAGA[no][0] === 'sipir' ? 4 : SIAGA; s.rekan = rekan; s.h = ['finn', rekan].map((k) => { const t = TOKOH[k], hp = t.hp + n * TIAP.hp + (ada('tebal') ? 12 : 0), sp = t.sp + +ada('bekal'); return { ...t, j: k, hp, mx: hp, atk: t.atk + n * TIAP.atk, sp, spm: sp, id: k, jaga: 0 }; }); s.h[0].hp -= luka;
  s.m = [...LAGA[no], ...Array(Math.max(0, bekalMusuh)).fill('mist')].slice(0, 4).map((j) => makhluk(s, j)); if (bekalMusuh < 0 && s.m[0].zirah) s.m[0].zirah += bekalMusuh; /* sidang yang berpihak pada Rowan: Sipir mulai dengan zirah lebih tipis */ ronde(s); return s;
}
export const hidup = (L) => L.filter((q) => q.hp > 0);
const cari = (s, id) => s.h.find((q) => q.id === id) || s.m.find((q) => q.id === id);
// awal ronde: tiap musuh menentukan niatnya dan niat itu DIPERLIHATKAN kepada pemain
export function ronde(s) {
  s.r++; s.h.forEach((q) => { q.jaga = 0; q.ikat = Math.max(0, (q.ikat || 0) - 1); });
  for (const m of hidup(s.m)) {
    const L = hidup(s.h), dpn = L.find((q) => q.depan), kena = dpn && L.length > 1 ? (acak(s) < 0.62 ? dpn : L.find((q) => q !== dpn)) : L[0], n = { c: 'serang', t: kena.id };
    if (m.j === 'hound' && (s.r + (s.laga === 3 ? 1 : 0) + (s.laga === 13 ? +m.id.slice(1) : 0)) % 2 === 0) n.c = 'terkam';
    if (m.j === 'shell' && s.r % 3 === 1) n.c = 'ringkuk';
    if (m.j === 'sipir') { if (s.r % 4 === 0) n.c = 'besar'; else if (s.r % 4 === 2) { n.c = 'ikat'; const b = L.find((q) => q.id !== s.ikatLalu) || L[0]; n.t = b.id; s.ikatLalu = b.id; } } else if (m.bos) { if (s.r % SIAGA === 0) n.c = 'besar'; else if (s.panggil === 0 && m.hp < m.mx * 0.55) n.c = 'panggil'; else if (s.marah && s.r === 1) n.c = 'terkam'; }
    m.niat = n; m.terbuka = n.c === 'besar'; m.keras = n.c === 'ringkuk'; m.goyah = 0; m.lemah = 0;
  }
  s.q = []; return s;
}
export const bisa = (s, id, c) => { const a = cari(s, id); return a.hp > 0 && (c === 'jurus' ? a.sp > 0 && !a.ikat : c === 'tonik' ? s.tonik - s.h.filter((q) => q.pesan === 'tonik').length > 0 : c === 'unite' ? s.unite >= s.isi && s.h.every((q) => q.hp > 0 && !q.ikat) : true); };
// perintah: { finn: {c, t}, wren: {c, t} } atau { unite: idMusuh }
export function perintah(s, p) {
  const q = []; if (p.unite) { s.unite = -1; q.push({ a: 'unite', c: 'unite', t: p.unite, v: 13 }); }
  else for (const a of hidup(s.h)) { const k = p[a.id] || { c: 'jaga' }; let c = k.c; if (c === 'jurus' && (a.sp <= 0 || a.ikat)) c = 'serang'; if (c === 'jaga') { a.jaga = 1; q.push({ a: a.id, c, v: 99 }); continue; } if (c === 'jurus') a.sp--; if (c === 'tonik') { if (s.tonik <= 0) c = 'serang'; else s.tonik--; } q.push({ a: a.id, c, t: k.t, v: a.spd * (0.92 + acak(s) * 0.16) + (c === 'tonik' ? 6 : 0) }); }
  for (const m of hidup(s.m)) q.push({ a: m.id, c: m.niat.c, t: m.niat.t, v: m.niat.c === 'ringkuk' ? 90 : m.niat.c === 'besar' || m.niat.c === 'terkam' || m.niat.c === 'ikat' ? 2 + acak(s) : m.spd * (0.92 + acak(s) * 0.16) });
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
// kawan yang menahan mengambil pukulan untuk rekannya (Bram)
export const lindungi = (s, k) => { if (k.pihak || !k.t || ['panggil', 'ringkuk', 'goyah', 'besar', 'unite'].includes(k.c)) return k; const p = s.h.find((q) => q.lindung && q.jaga && q.hp > 0 && q.id !== k.t); return p ? { ...k, t: p.id, dari: k.t } : k; };
export function terap(s, k, tepat = 0) {
  k = lindungi(s, k);
  const e = { ...k, tepat, kena: [] }, a = k.a === 'unite' ? null : cari(s, k.a), t = k.t && cari(s, k.t), bonus = 1 + (s.jeli ? 0.45 : 0.25) * tepat;
  const pertahanan = (m) => m.def * (m.keras ? 2.1 : 1), buka = (m) => (m.terbuka ? 1.4 : 1) * (m.zirah > 0 && k.pihak && (k.c === 'serang' || (k.c === 'jurus' && a.id !== 'lyra')) ? 0.55 : 1), pecah = (m, n) => { if (m.zirah > 0) { m.zirah = Math.max(0, m.zirah - n); e.pecah = m.zirah; } };
  if (k.c === 'jaga' || k.c === 'ringkuk' || k.c === 'goyah') { /* tidak ada kerusakan */ }
  else if (k.c === 'unite') { pecah(t, 2); e.kena.push(pukul(s, t, (goyang(s, UNITE + (s.h[0].atk - TOKOH.finn.atk) * 3) - pertahanan(t) * 0.5) * buka(t) * bonus)); }
  else if (k.c === 'tonik') { const n = Math.min(s.obat, t.mx - t.hp); t.hp += n; e.kena.push({ t: t.id, d: -n }); }
  else if (k.pihak && k.c === 'serang') { const kr = acak(s) < a.crit; e.kritis = kr; e.kena.push(pukul(s, t, Math.max(2, goyang(s, a.atk) * (kr ? 1.6 : 1) - pertahanan(t)) * buka(t) * bonus)); }
  else if (k.c === 'jurus' && a.id === 'finn') { e.kena.push(pukul(s, t, Math.max(3, goyang(s, a.atk * 1.65 * s.tajam) - pertahanan(t) * 0.6) * buka(t) * bonus)); pecah(t, 1); if (t.hp > 0 && (t.niat?.c === 'terkam' || t.niat?.c === 'ikat')) { t.goyah = 1; e.putus = t.niat.c; } }
  else if (k.c === 'jurus' && a.id === 'bram') { for (const m of hidup(s.m)) e.kena.push(pukul(s, m, Math.max(3, goyang(s, a.atk * 0.98 * s.tajam) - pertahanan(m) * 0.45) * buka(m) * bonus)); } // sapuan dayung: semua musuh
  else if (k.c === 'jurus' && a.id === 'rowan') { pecah(t, 1); e.kena.push(pukul(s, t, Math.max(4, goyang(s, a.atk * 1.50 * s.tajam) - pertahanan(t) * 0.5) * buka(t) * bonus)); if (t.hp > 0) { t.lemah = 1; e.lemah = 1; } } // tebasan sumpah: pukulan musuh itu ronde ini tinggal separuh
  else if (k.c === 'jurus' && a.id === 'lyra') { pecah(t, 9); e.kena.push(pukul(s, t, goyang(s, a.atk * 1.35 * s.tajam) * buka(t) * bonus)); const q = hidup(s.h).sort((x, y) => x.hp / x.mx - y.hp / y.mx)[0], n = Math.min(q.mx - q.hp, Math.round(16 + a.atk * 0.4)); if (n > 0) { q.hp += n; e.pulih = { t: q.id, d: n }; } }
  else if (k.c === 'ikat') { if (t.jaga) e.tangkis = 1; else t.ikat = 2; e.kena.push(pukul(s, t, Math.max(2, goyang(s, a.atk * 0.75) - t.def) * (t.jaga ? 0.4 : 1) * (1 - (s.jeli ? 0.5 : 0.35) * tepat))); } // rantai: yang terikat tidak bisa memakai jurus dan duet di ronde berikutnya
  else if (k.c === 'jurus') e.kena.push(pukul(s, t, goyang(s, a.atk * 1.55 * s.tajam) * buka(t) * bonus)); // Wren: menembus pertahanan
  else if (k.c === 'panggil') { s.panggil = 1; const m = makhluk(s, 'mist'); m.niat = null; s.m.push(m); e.baru = m.id; }
  else { const luar = 1 - (s.jeli ? 0.5 : 0.35) * tepat, kali = { serang: 1, terkam: 1.75, besar: 2.05 }[k.c]; for (const l of k.c === 'besar' ? hidup(s.h) : [t]) e.kena.push(pukul(s, l, Math.max(2, goyang(s, a.atk * kali * (a.lemah ? 0.55 : 1)) - l.def) * (l.jaga ? (k.c === 'serang' ? 0.5 : 0.36) : 1) * luar)); if (k.c === 'besar' && a.j === 'sipir') a.zirah = Math.min(3, a.zirah + 1); } // sesudah mengayun, ia menutup lagi satu lempeng zirah
  if (!hidup(s.m).length) s.selesai = 1; else if (!hidup(s.h).length) s.selesai = -1; return e;
}
export function tutupRonde(s) { if (!s.selesai) { s.unite = Math.min(s.isi, s.unite + 1); ronde(s); } return s; }

// ---------- duel: Strike > Feint > Guard > Strike. Ucapan (dan sikap badan) lawan memberi petunjuk ----------
export const GERAK = ['strike', 'feint', 'guard'], MENANG = { strike: 'feint', feint: 'guard', guard: 'strike' };
export function duelBaru({ biji = 1, sulit = false, kita, dia, batas = 0 } = {}) { const d = { biji: biji >>> 0, r: 0, batas, kita: kita || (sulit ? 3 : 4), dia: dia || (sulit ? 5 : 4), lalu: [], selesai: 0 }; duelNiat(d); return d; }
export function duelNiat(d) { d.r++; let g = GERAK[Math.floor(acak(d) * 3)]; if (d.lalu.length > 1 && d.lalu.slice(-2).every((x) => x === g)) g = GERAK[(GERAK.indexOf(g) + 1) % 3]; d.lalu.push(g); d.niat = g; d.samar = d.r > 3; d.kalimat = Math.floor(acak(d) * 2); return d; }
export function duelMain(d, g) { const l = d.niat, h = MENANG[g] === l ? 1 : MENANG[l] === g ? -1 : 0; if (h === 1) d.dia--; else if (h === -1) d.kita--; else if (g === 'strike') { d.dia--; d.kita--; } if (d.dia <= 0) d.selesai = 1; else if (d.kita <= 0) d.selesai = -1; else if (d.batas && d.r >= d.batas) d.selesai = 2; /* 2 = bertahan sampai waktunya habis */ const e = { kita: g, lawan: l, h, adu: h === 0 && g === 'strike' }; if (!d.selesai) duelNiat(d); return e; }
