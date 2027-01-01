// Aturan main Gubrak! (adu-pulau). Tidak menyentuh layar, jadi bisa diuji otomatis dan dihitung sama persis di dua HP. Satuan: "langkah dunia"; y membesar ke bawah.
// ISI = ultimate penuh. DORONG = kecepatan dorong ledakan biasa. GESEK = rem saat terseret di tanah.
export const K = { W: 1300, H: 760, JATUH: 900, G: 420, VM: 830, SEL: 2, BADAN: 38, TENGAH: 46, HP: 100, BENSIN: 90, ISI: 100, GANTI: 4, ANGIN: 13, DORONG: 150, GESEK: 520, SEMBUR: 620 };
const B = { r: 50, d: 30, berat: 1, dorong: 1 };
export const TOKOH = {
  gulu: { biasa: B, jurus: { r: 60, d: 36, berat: 1, dorong: 1.1, jenis: 'guling' } },
  nimbo: { biasa: B, jurus: { r: 36, d: 19, berat: 1, dorong: 0.5, jenis: 'petir' } },
  moko: { biasa: B, jurus: { r: 92, d: 40, berat: 0.45, dorong: 1, jenis: 'gunung' } },
  tando: { biasa: B, jurus: { r: 58, d: 24, berat: 0.8, dorong: 2.35, jenis: 'seruduk' } },
  lavo: { biasa: B, jurus: { r: 50, d: 25, berat: 1, dorong: 0.6, jenis: 'lava' } },
  bubu: { biasa: B, jurus: { r: 54, d: 28, berat: 1, dorong: 1, jenis: 'perisai' } },
};
// Kolam lava: membakar siapa pun yang berdiri di atasnya tiap pergantian giliran. Perisai: memantulkan satu bola, menahan separuh ledakan.
export const API = { lebar: 66, luka: 12, lama: 5 }, PERISAI = { r: 66, lama: 2 };
// Satu peta satu keunikan. jamur: trampolin; kristal: jurang di tengah; bara: semburan angin panas ke atas.
export const PETA = { jamur: { bentuk: 'bukit', pantul: [470, 650, 830] }, kristal: { bentuk: 'dua', pantul: [] }, bara: { bentuk: 'lembah', pantul: [], sembur: [590, 710] } };
// Angka acak disimpan sebagai satu bilangan (s.z) supaya keadaan bisa dikirim ke HP lawan dan dilanjutkan sama persis.
const kocok = (o) => { o.z = (o.z + 0x6d2b79f5) >>> 0; let t = o.z; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const acakDari = (z) => { const o = { z: (z >>> 0) || 1 }; return () => kocok(o); };
const C = K.W / K.SEL, R = K.H / K.SEL;

// ---------- pulau ----------
// balik = sisi kiri yang lebih tinggi. Selisih tinggi dan halangan di tengah membuat tembakan lurus tidak bisa sampai.
export function pulau(acak, bentuk, balik = false) { // atas(x), bawah(x) untuk tiap kolom; NaN = kosong
  const f1 = acak() * 6.28, f2 = acak() * 6.28, atas = new Float32Array(C).fill(NaN), bawah = new Float32Array(C).fill(NaN), sisi = balik ? -1 : 1;
  const keping = bentuk === 'dua' ? [[50, 540], [760, 1250]] : [[45, 1255]];
  for (const [a, b] of keping) for (let i = 0; i < C; i++) {
    const x = i * K.SEL; if (x < a || x > b) continue; const u = (x - a) / (b - a), tepi = Math.min(u, 1 - u), t = Math.min(1, tepi * 7);
    let y = 470 + 20 * Math.sin(x * 0.0085 + f1) + 9 * Math.sin(x * 0.021 + f2), tebal = bentuk === 'dua' ? 150 : 165;
    if (bentuk === 'bukit') y -= 118 * Math.exp(-(((x - 650) / 125) ** 2));
    if (bentuk === 'dua') { const q = (x < 650 ? -1 : 1) * sisi; y += q > 0 ? -62 : 34; tebal += q > 0 ? 30 : -30; }
    if (bentuk === 'lembah') { y += 38 - 62 * Math.min(1, Math.abs(x - 650) / 400) - 46 * sisi * Math.tanh((x - 650) / 170); for (const m of [512, 788]) y -= 222 * Math.exp(-(((x - m) / 25) ** 4)); }
    atas[i] = y + 14 * (1 - t) ** 2; bawah[i] = Math.min(K.H - 4, 470 + (y - 470) * 0.35 + 24 + tebal * Math.sin(t * 1.57) * (0.86 + 0.14 * Math.sin(x * 0.03 + f2)));
  }
  if (bentuk === 'dua') for (let x = 588; x <= 712; x += K.SEL) { const u = Math.abs(x - 650) / 62, i = x / K.SEL; atas[i] = 188 + 30 * u ** 3 + 5 * Math.sin(x * 0.11 + f1); bawah[i] = 292 + 128 * Math.sqrt(Math.max(0, 1 - u * u)) + 6 * Math.sin(x * 0.13 + f2); } // batu melayang di atas jurang
  return { atas, bawah };
}
const isiMask = (P) => { const mask = new Uint8Array(C * R); for (let i = 0; i < C; i++) if (P.atas[i] === P.atas[i]) for (let j = Math.ceil(P.atas[i] / K.SEL); j < Math.min(R, P.bawah[i] / K.SEL); j++) mask[j * C + i] = 1; return mask; };
export function baru(o = {}) {
  const benih = { z: ((o.kode ?? 1) >>> 0) || 1 }, acak = () => kocok(benih), peta = o.peta || Object.keys(PETA)[Math.floor(acak() * 3)], bentuk = PETA[peta].bentuk, P = pulau(acak, bentuk, !!o.balik), mask = isiMask(P);
  const s = { kode: o.kode ?? 1, z: 0, acak: null, api: [], peta, bentuk, babak: o.babak || 1, kristal: [], pantul: [], sembur: PETA[peta].sembur || null, pulau: P, mask, t: 0, giliran: o.mulai || 0, n: 0, fase: 'bidik', angin: 0, sulit: !!o.sulit, peluru: [], petir: [], lubang: [], ev: [], pemenang: -1, tunggu: 0,
    P: [o.a || 'gulu', o.b || 'moko'].map((id, i) => ({ id, i, x: i ? 1080 - acak() * 70 : 220 + acak() * 70, y: 0, vx: 0, vy: 0, hp: K.HP, arah: i ? -1 : 1, isi: (o.isi || [0, 0])[i], bensin: K.BENSIN, perisai: 0, mati: false, diam: true, tembak: 0, kena: 0, pertama: 0, luka: 0 })) };
  s.z = benih.z; s.acak = () => kocok(s); for (const p of s.P) p.y = lantai(s, p.x, 0); for (const x of PETA[peta].pantul) s.pantul.push({ x, dasar: lantai(s, x, 0), y: 0, rx: 46, ry: 16, ada: true, goyang: 0 }); for (const t of s.pantul) t.y = t.dasar - 33; gantiAngin(s); if (s.babak > 1) taruhKristal(s); return s;
}
// ---------- salin & kirim keadaan ----------
const bulat = (v) => Math.round(v * 100) / 100;
export function salin(s) { const c = structuredClone({ ...s, acak: null, ev: [] }); c.acak = () => kocok(c); return c; }
export const potret = (s) => ({ z: s.z, n: s.n, g: s.giliran, f: s.fase === 'selesai' ? 1 : 0, w: s.pemenang, a: s.angin, L: s.lubang.map((q) => q.map(Math.round)), k: s.kristal.map((q) => [bulat(q.x), bulat(q.y), q.jenis === 'kuat' ? 1 : 0]), t: s.pantul.map((q) => (q.ada ? 1 : 0)), b: s.api.map((q) => [Math.round(q.x), q.sisa]), P: s.P.map((p) => [bulat(p.x), bulat(p.y), p.hp, p.arah, bulat(p.isi), p.perisai, p.mati ? 1 : 0, p.kalahJatuh ? 1 : 0, p.tembak, p.kena, p.pertama, p.luka, p.ult || 0]) });
export const sama = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function pasang(s, q) { // pakai keadaan dari HP penembak sebagai kebenaran
  s.mask = isiMask(s.pulau); s.lubang = []; for (const [x, y, r] of q.L) gali(s, x, y, r); s.z = q.z; s.n = q.n; s.giliran = q.g; s.fase = q.f ? 'selesai' : 'bidik'; s.pemenang = q.w; s.angin = q.a; s.kristal = q.k.map(([x, y, j]) => ({ x, y, jenis: j ? 'kuat' : 'belah', r: 24 })); s.pantul.forEach((t, i) => { t.ada = !!q.t[i]; }); s.api = q.b.map(([x, sisa]) => ({ x, sisa })); s.peluru = []; s.petir = []; s.tunggu = 0; s.sudahKena = false;
  s.P.forEach((p, i) => { [p.x, p.y, p.hp, p.arah, p.isi, p.perisai, p.mati, p.kalahJatuh, p.tembak, p.kena, p.pertama, p.luka, p.ult] = q.P[i]; p.mati = !!p.mati; p.kalahJatuh = !!p.kalahJatuh; p.vx = p.vy = 0; p.diam = true; p.jatuh = p.y > K.JATUH; }); s.P[s.giliran].bensin = K.BENSIN; return s;
}
export function hasil(s, a) { // hitung akhir giliran seketika, sebelum animasinya diputar
  const c = salin(s); if (a.t === 'lewat') lewat(c); else tembak(c, a.sud, a.ten, a.j); let n = 0; while (c.fase !== 'bidik' && c.fase !== 'selesai' && n++ < 6000) langkah(c, 1 / 60); return potret(c);
}
export function lewat(s) { if (s.fase !== 'bidik') return false; s.fase = 'reda'; s.tunggu = 0.4; return true; }
function gantiAngin(s) { const m = s.sulit ? 5 : 3; s.angin = Math.round((s.acak() * 2 - 1) * m); }
// Kristal selalu ditaruh di jalur tembakan yang memang bisa mengenai lawan, jadi risikonya sepadan. Babak 2 satu, babak 3 dua.
export function taruhKristal(s) {
  s.kristal = []; const jumlah = Math.min(2, s.babak - 1);
  for (let n = 0; n < jumlah; n++) { const i = (s.giliran + n) % 2, l = s.P[1 - i], arah = l.x > s.P[i].x ? 1 : -1; for (let c = 0; c < 70; c++) { const d = 42 + s.acak() * 24, sud = (arah > 0 ? d : 180 - d) * Math.PI / 180; let J = null; for (let k = 0.35; k <= 1 && !J; k += 0.015) { const h = lacak(s, i, sud, k, false); if (h.badan && Math.abs(h.x - l.x) < 50 && !h.pantul) J = h.J; } if (!J) continue; const [x, y] = J[Math.floor(J.length * (0.24 + s.acak() * 0.5))]; if (y < (Math.abs(x - 650) > 78 && Math.abs(x - 650) < 158 ? 128 : 205) || y > 410 || Math.abs(x - s.P[0].x) < 130 || Math.abs(x - s.P[1].x) < 130 || s.kristal.some((q) => Math.hypot(q.x - x, q.y - y) < 110)) continue; s.kristal.push({ x, y, jenis: (s.kode + s.n / K.GANTI + n) % 2 < 1 ? 'belah' : 'kuat', r: 24 }); break; } }
}
export const padat = (s, x, y) => { const i = Math.floor(x / K.SEL), j = Math.floor(y / K.SEL); return i >= 0 && i < C && j >= 0 && j < R && s.mask[j * C + i] === 1; };
export function lantai(s, x, y0) { for (let y = y0; y < K.H; y += K.SEL) if (padat(s, x, y)) return y; return Infinity; }
export function gali(s, x, y, r) {
  const a = Math.max(0, Math.floor((x - r) / K.SEL)), b = Math.min(C - 1, Math.ceil((x + r) / K.SEL)), c = Math.max(0, Math.floor((y - r) / K.SEL)), d = Math.min(R - 1, Math.ceil((y + r) / K.SEL));
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if ((i * K.SEL - x) ** 2 + (j * K.SEL - y) ** 2 <= r * r) s.mask[j * C + i] = 0;
  s.lubang.push([x, y, r]);
}

// ---------- tembakan ----------
export const moncong = (p, sud) => ({ x: p.x + Math.cos(sud) * 30, y: p.y - 62 - Math.sin(sud) * 30 });
const pusat = (p) => ({ x: p.x, y: p.y - K.TENGAH });
const kenaBadan = (s, x, y, dari, t) => s.P.find((p) => !p.mati && (p.i !== dari || t > 0.35) && Math.hypot(x - p.x, y - (p.y - K.TENGAH)) < K.BADAN + 4);
// gaya dan pantulan yang sama dipakai peluru sungguhan, titik bantu, dan bot
function terbang(s, b, berat, dt) {
  b.vx += s.angin * K.ANGIN * berat * dt; b.vy += K.G * dt; if (s.sembur && b.x > s.sembur[0] && b.x < s.sembur[1] && b.y > 40) b.vy -= K.SEMBUR * dt; b.x += b.vx * dt; b.y += b.vy * dt;
  if ((b.mantul || 0) < 5) for (const t of s.pantul) { if (!t.ada) continue; const u = (b.x - t.x) / t.rx, w = (b.y - t.y) / t.ry; if (u * u + w * w > 1.15 || b.y > t.y + 8) continue; let nx = u / t.rx, ny = Math.min(w, -0.35) / t.ry; const h = Math.hypot(nx, ny); nx /= h; ny /= h; const m = b.vx * nx + b.vy * ny; if (m >= 0) continue; b.vx -= 1.92 * m * nx; b.vy -= 1.92 * m * ny; if (b.vy > -170) b.vy = -170; b.y = t.y - t.ry - 3; b.mantul = (b.mantul || 0) + 1; return t; }
  return null;
}
// jejak tembakan tanpa mengubah keadaan: dipakai titik bantu dan bot
export function lacak(s, i, sud, ten, jurus, maks = 12) {
  const p = s.P[i], q = TOKOH[p.id][jurus ? 'jurus' : 'biasa'], m = moncong(p, sud), v = K.VM * ten, dt = 1 / 60, b = { x: m.x, y: m.y, vx: Math.cos(sud) * v, vy: -Math.sin(sud) * v }; let t = 0, x = m.x, y = m.y; const J = [];
  while (t < maks) { terbang(s, b, q.berat, dt); x = b.x; y = b.y; t += dt; J.push([x, y]); if (kenaBadan(s, x, y, i, t)) return { J, x, y, badan: true, pantul: b.mantul }; if (padat(s, x, y)) return { J, x, y, badan: false }; if (y > K.JATUH || x < -500 || x > K.W + 500) return { J, x, y, badan: false, hilang: true }; }
  return { J, x, y, hilang: true };
}
export function tembak(s, sud, ten, jurus) {
  if (s.fase !== 'bidik') return false; const p = s.P[s.giliran]; if (jurus && p.isi < K.ISI) jurus = false; ten = Math.max(0.08, Math.min(1, ten));
  const q = TOKOH[p.id][jurus ? 'jurus' : 'biasa'], m = moncong(p, sud); p.arah = Math.cos(sud) >= 0 ? 1 : -1; p.tembak++; p.isi = jurus ? 0 : Math.min(K.ISI, p.isi + 25); if (jurus) { p.ult = (p.ult || 0) + 1; if (q.jenis === 'perisai') { p.perisai = PERISAI.lama + 1; s.ev.push(['perisai', p.i]); } }
  s.peluru.push({ x: m.x, y: m.y, vx: Math.cos(sud) * K.VM * ten, vy: -Math.sin(sud) * K.VM * ten, dari: p.i, t: 0, id: p.id, jurus: !!jurus, q }); s.fase = 'terbang'; s.hasil = 0; s.ev.push(['tembak', p.i, !!jurus]); return true;
}
export function geser(s, dt, arah) { // berjalan sedikit, hanya saat membidik
  const p = s.P[s.giliran]; if (s.fase !== 'bidik' || p.bensin <= 0 || !arah) return false; const nx = p.x + arah * 70 * dt; if (nx < 20 || nx > K.W - 20) return false; let y = p.y - 26; if (padat(s, nx, y)) return false; y = lantai(s, nx, y);
  p.arah = arah; p.bensin -= 70 * dt; p.x = nx; if (y - p.y < 14) p.y = y; else p.diam = false; return true;
}
function luka(s, p, d, dari) { if (p.mati || d < 1) return; if (p.perisai > 0 && dari !== p.i) { d *= 0.5; p.perisai = 0; s.ev.push(['perisaiPecah', p.i]); } d = Math.max(1, Math.round(d)); p.hp = Math.max(0, p.hp - d); s.ev.push(['luka', p.i, d]); p.isi = Math.min(K.ISI, p.isi + d * 0.4); if (dari !== p.i) { const a = s.P[dari]; s.hasil += d; a.luka += d; a.isi = Math.min(K.ISI, a.isi + d * 0.7); if (!s.sudahKena) { s.sudahKena = true; a.kena++; if (!a.pertama) a.pertama = a.tembak; } } if (p.hp <= 0) { p.mati = true; s.ev.push(['tumbang', p.i]); } }
export function ledak(s, x, y, q, dari, tepat, vx = 0) {
  x = Math.round(x); y = Math.round(y); q = { ...q, r: Math.round(q.r) }; // dibulatkan supaya dua HP melubangi tempat yang sama
  gali(s, x, y, q.r); s.ev.push(['ledak', x, y, q.r, dari]); for (const t of s.pantul) if (t.ada && !padat(s, t.x, t.dasar + 5)) { t.ada = false; s.ev.push(['pantulHilang', t.x, t.y]); }
  for (const p of s.P) { if (p.mati) continue; const c = pusat(p), j = Math.max(0, Math.hypot(c.x - x, c.y - y) - K.BADAN); if (p === tepat) luka(s, p, q.d, dari); else if (j < q.r) luka(s, p, q.d * (1 - 0.75 * j / q.r), dari); if (p === tepat || j < q.r + 14) { const kuat = p === tepat ? 1 : 1 - 0.6 * j / (q.r + 14), sisi = tepat === p && vx ? Math.sign(vx) : Math.sign(p.x - x) || 1; p.vx += sisi * K.DORONG * q.dorong * kuat; p.vy = -28 - 26 * q.dorong * kuat; } p.diam = false; }
}
export function langkah(s, dt) {
  s.t += dt;
  for (const p of s.P) if (!p.diam) { // terseret, terlempar, atau jatuh
    if (p.vx) { const nx = p.x + p.vx * dt; if (padat(s, nx, p.y - 30) || padat(s, nx, p.y - 60)) p.vx = 0; else { const y1 = lantai(s, nx, p.y - 30); if (p.vy >= 0 && y1 < p.y + 9) p.y = y1; p.x = nx; } }
    const y = lantai(s, p.x, p.y - 30); if (p.vy < 0 || p.y < y - 0.5) { p.vy += K.G * 1.6 * dt; p.y = Math.min(y, p.y + p.vy * dt); }
    if (p.y >= y - 0.5 && p.vy >= 0) { p.y = y; p.vy = 0; const v = Math.abs(p.vx) - K.GESEK * dt; p.vx = v > 6 ? Math.sign(p.vx) * v : 0; if (!p.vx) p.diam = true; }
    if (p.y > K.JATUH && !p.jatuh) { p.jatuh = true; p.diam = true; p.vx = 0; if (!p.mati) { p.mati = true; p.hp = 0; p.kalahJatuh = true; s.ev.push(['jatuh', p.i]); } }
  }
  if (s.fase === 'terbang') {
    for (const b of s.peluru) {
      b.t += dt;
      if (b.guling) { // menggelinding mengikuti tanah
        b.guling -= dt; const nx = b.x + b.arah * 210 * dt, k = s.P.find((p) => !p.mati && (p.i !== b.dari || b.t > 1.2) && Math.abs(p.x - nx) < K.BADAN && Math.abs(p.y - 20 - b.y) < 60); if (k) { ledak(s, nx, b.y, b.q, b.dari, k, b.arah); b.habis = true; continue; }
        if (padat(s, nx, b.y - 24)) { ledak(s, b.x, b.y, b.q, b.dari); b.habis = true; continue; } const y = lantai(s, nx, b.y - 24); if (y > b.y + 14 + 12) { b.vy = (b.vy || 0) + K.G * 1.4 * dt; b.x = nx; b.y += b.vy * dt; if (b.y > y - 12) { b.y = y - 12; b.vy = 0; } } else { b.x = nx; b.y = y - 12; b.vy = 0; }
        if (b.y > K.JATUH) { b.habis = true; s.ev.push(['hilang', b.x]); } else if (b.guling <= 0) { ledak(s, b.x, b.y, b.q, b.dari); b.habis = true; } continue;
      }
      const mt = terbang(s, b, b.q.berat, dt); if (mt) { mt.goyang = 1; s.ev.push(['pantul', mt.x, mt.y]); }
      for (const z of s.kristal) if (Math.hypot(z.x - b.x, z.y - b.y) < z.r + 13) { z.habis = true; const belah = z.jenis === 'belah' && !b.jurus; s.ev.push(['kristal', z.x, z.y, belah ? 'belah' : 'kuat']); if (belah) { b.q = { ...b.q, r: b.q.r * 0.82, d: b.q.d * 0.62, dorong: b.q.dorong * 0.7 }; for (const a of [-0.13, 0.13]) s.peluru.push({ ...b, vx: b.vx * Math.cos(a) - b.vy * Math.sin(a), vy: b.vx * Math.sin(a) + b.vy * Math.cos(a) }); } else { b.q = { ...b.q, r: b.q.r * 1.2, d: b.q.d * 1.45, dorong: b.q.dorong * 1.3 }; b.kuat = true; } } s.kristal = s.kristal.filter((z) => !z.habis);
      const pr = s.P.find((p) => !p.mati && p.perisai > 0 && p.i !== b.dari && Math.hypot(b.x - p.x, b.y - (p.y - K.TENGAH)) < PERISAI.r); if (pr) { const nx = b.x - pr.x, ny = b.y - (pr.y - K.TENGAH), h = Math.hypot(nx, ny) || 1, m = (b.vx * nx + b.vy * ny) / h; if (m < 0) { b.vx = (b.vx - 2 * m * nx / h) * 0.96; b.vy = (b.vy - 2 * m * ny / h) * 0.96; if (b.vy > -120) b.vy = -120; } b.dari = pr.i; b.t = 0; pr.perisai = 0; s.ev.push(['pantulPerisai', pr.i, b.x, b.y]); continue; }
      const k = kenaBadan(s, b.x, b.y, b.dari, b.t), tanah = !k && padat(s, b.x, b.y);
      if (k || tanah) {
        if (b.jurus && b.q.jenis === 'guling' && tanah) { b.arah = b.vx >= 0 ? 1 : -1; b.guling = 1.7; b.vy = 0; b.y = lantai(s, b.x, b.y - 40) - 12; s.ev.push(['guling', b.x, b.y]); continue; }
        if (b.jurus && b.q.jenis === 'lava') { const dasar = lantai(s, b.x, b.y - 20); ledak(s, b.x, b.y, b.q, b.dari, k, b.vx); if (isFinite(dasar)) { s.api.push({ x: Math.round(b.x), sisa: API.lama }); s.ev.push(['api', b.x, dasar]); } b.habis = true; continue; }
        if (b.jurus && b.q.jenis === 'petir') { ledak(s, b.x, b.y, b.q, b.dari, k, b.vx); for (const [n, d] of [[0, 0], [1, -62], [2, 62]]) s.petir.push({ x: b.x + d, t: 0.45 + n * 0.28, dari: b.dari, q: b.q }); b.habis = true; continue; }
        ledak(s, b.x, b.y, b.q, b.dari, k, b.vx); b.habis = true;
      } else if (b.y > K.JATUH || b.x < -500 || b.x > K.W + 500) { b.habis = true; s.ev.push(['hilang', b.x]); }
    }
    s.peluru = s.peluru.filter((b) => !b.habis);
    for (const z of s.petir) { z.t -= dt; if (z.t <= 0) { const k = s.P.find((p) => !p.mati && Math.abs(p.x - z.x) < K.BADAN + 6), y = k ? k.y - K.TENGAH : lantai(s, z.x, 0); s.ev.push(['petir', z.x, y]); if (y < K.H) ledak(s, z.x, y, z.q, z.dari, k); z.habis = true; } } s.petir = s.petir.filter((z) => !z.habis);
    if (!s.peluru.length && !s.petir.length) { s.fase = 'reda'; s.tunggu = 0.9; }
  } else if (s.fase === 'reda') { s.tunggu -= dt; if (s.tunggu <= 0 && s.P.every((p) => p.diam || p.jatuh)) gantiGiliran(s); }
  else if (s.fase === 'bidik' && s.P[s.giliran].mati) gantiGiliran(s); // terjatuh saat berjalan
}
function gantiGiliran(s) {
  s.sudahKena = true; for (const a of s.api) { const kena = s.P.filter((p) => !p.mati && Math.abs(p.x - a.x) < API.lebar); if (a.sisa < API.lama) for (const p of kena) { p.hp = Math.max(0, p.hp - API.luka); s.ev.push(['luka', p.i, API.luka, 1]); if (p.hp <= 0) { p.mati = true; s.ev.push(['tumbang', p.i]); } } a.sisa--; } s.api = s.api.filter((a) => a.sisa > 0 && isFinite(lantai(s, a.x, 0)));
  { const p = s.P[s.giliran]; if (p.perisai > 0 && s.P[1 - s.giliran]) p.perisai = Math.max(0, p.perisai - 1); }
  s.sudahKena = false; const h = s.P.filter((p) => !p.mati); if (h.length < 2) { s.fase = 'selesai'; s.pemenang = h.length ? h[0].i : -1; s.ev.push(['selesai', s.pemenang]); return; }
  s.n++; s.giliran = 1 - s.giliran; s.P[s.giliran].bensin = K.BENSIN; if (s.n % K.GANTI === 0) { gantiAngin(s); s.ev.push(['angin', s.angin]); if (s.babak > 1) { taruhKristal(s); s.ev.push(['kristalBaru']); } } s.fase = 'bidik'; s.ev.push(['giliran', s.giliran]);
}

// ---------- bot ----------
// Bot menghitung tembakan yang pas, lalu SENGAJA meleset; melesetnya mengecil tiap tembakan di angin yang sama, seperti orang belajar.
export function botPikir(s, tingkat, acak = s.acak) {
  const p = s.P[s.giliran], l = s.P[1 - s.giliran], ar = l.x > p.x ? 1 : -1, jurus = p.isi >= K.ISI; let baik = null;
  for (let d = 38; d <= 78; d += 5) { const sud = (ar > 0 ? d : 180 - d) * Math.PI / 180; for (let k = 0.3; k <= 1.001; k += 0.022) { const h = lacak(s, p.i, sud, k, jurus); const j = h.hilang ? 9999 : h.badan ? (Math.hypot(h.x - l.x, h.y - l.y + K.TENGAH) < 60 ? 0 : 9999) : Math.hypot(h.x - l.x, h.y - l.y + 20); const nilai = j + Math.abs(d - 55) * 0.4 - (tingkat !== 'mudah' && s.kristal.length && h.J.some(([x, y]) => s.kristal.some((z) => Math.hypot(z.x - x, z.y - y) < 30)) ? 14 : 0); if (!baik || nilai < baik.nilai) baik = { nilai, sud, ten: k, j }; } }
  const g = { mudah: [0.12, 0.7, 0.04], biasa: [0.1, 0.6, 0.03], sulit: [0.055, 0.5, 0.012] }[tingkat]; if (p.anginLama !== s.angin) { p.belajar = Math.max(0, (p.belajar ?? 0) - 1); p.anginLama = s.angin; if (p.condong === undefined) p.condong = 0; p.condong += (acak() < 0.5 ? -1 : 1) * (0.55 + acak() * 0.6) * g[0]; }
  const salah = p.condong + (acak() + acak() - 1) * g[2]; p.condong *= g[1]; return { sud: baik.sud + (acak() - 0.5) * g[2], ten: Math.max(0.2, Math.min(1, baik.ten * (1 + salah))), jurus };
}
export function mainkan(o, A, B) { // laga bot lawan bot, untuk menyetel keseimbangan
  const s = baru(o); let aman = 0; while (s.fase !== 'selesai' && aman++ < 400000) { if (s.fase === 'bidik') { const q = botPikir(s, s.giliran ? B : A); tembak(s, q.sud, q.ten, q.jurus); } langkah(s, 1 / 60); s.ev.length = 0; if (s.n > 120) break; } return s;
}
