// Musik The Silent Gong (mesin yang sama dengan Jamu Run, lagu sendiri): disusun dan dimainkan dari kode (tanpa berkas suara). Tiap lagu direkam sekali di belakang layar menjadi satu putaran mulus, lalu diputar berulang, jadi tidak membebani permainan.
import { soundPref } from '../../js/sfx.js';
const SL = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3], hz = (n) => 261.63 * SL[((n % 5) + 5) % 5] * 2 ** Math.floor(n / 5); // lima nada, sama dengan bunyi padi di game
const _ = null;
// melodi: satu baris = satu birama, 8 ketukan; angka = urutan nada
const LAGU = {
  jelajah: { bpm: 84, A: [[4, _, _, 5, 7, _, 6, _], [5, _, _, _, 4, _, 2, _], [4, _, 5, _, 7, _, 9, _], [8, _, _, _, 6, _, _, _], [9, _, _, 8, 7, _, 6, _], [7, _, _, 5, 4, _, _, _], [5, _, 6, _, 5, _, 4, 2], [4, _, _, _, _, _, _, _]], akar: [-1, 1, -1, 3, 2, -1, 1, -1], suling: 0.9, saron: 0.32, imbal: 0.12, kendang: 0.18, gong: 0.5 },
  tarung: { bpm: 142, A: [[4, _, 4, 5, _, 7, 5, 4], [6, _, 6, 5, _, 4, 5, _], [4, _, 4, 5, _, 7, 9, 8], [7, _, 6, _, 5, _, 7, _], [9, _, 9, 8, _, 7, 8, 6], [8, _, 7, 5, _, 6, 7, _], [9, 8, 7, 6, 8, 7, 6, 5], [4, _, 4, _, 5, 6, 7, 8]], akar: [-1, 1, -1, 0, 2, 1, 3, -1], saron: 0.72, imbal: 0.26, kendang: 0.9, kentongan: 0.25, bas: 0.8, gong: 0.9 },
  bos: { bpm: 118, A: [[2, _, 2, _, 4, _, _, 2], [1, _, 2, _, _, _, 4, 5], [2, _, 2, _, 4, _, 7, 6], [5, _, 4, _, 2, _, _, _], [7, _, _, 7, 9, _, 7, 6], [5, _, _, 6, 7, _, 5, 4], [6, _, 5, 4, 5, _, 4, 2], [2, _, 2, _, 1, 2, 4, 5]], akar: [-3, -3, -3, -1, -3, 1, -1, -3], saron: 0.7, imbal: 0.2, kendang: 1, kentongan: 0.45, bas: 1, gong: 1.6, suling: 0.5, sulingDari: 4 },
  sunyi: { bpm: 60, A: [[4, _, _, _, 5, _, _, _], [2, _, _, _, _, _, _, _], [4, _, _, _, 7, _, _, _], [6, _, _, _, _, _, _, _]], akar: [-1, -3, -1, 1], suling: 0.6, saron: 0.1, imbal: 0.05, kendang: 0, gong: 0.35 },
};
// lagu pendek sekali main: menang laga, menang duel, menang bos, naik level. ekor = detik gong terakhir
Object.assign(LAGU, {
  menyusup: { bpm: 96, A: [[2, _, _, _, 4, _, _, _], [_, _, 5, _, 4, _, 2, _], [1, _, _, _, 2, _, _, _], [_, _, 4, _, 2, _, 1, _], [2, _, _, _, 5, _, _, _], [_, _, 7, _, 6, _, 5, _], [4, _, _, _, 2, _, _, _], [_, _, 1, _, _, _, _, _]], akar: [-3, -3, -4, -3, -3, -1, -3, -4], saron: 0.24, imbal: 0.10, kendang: 0.12, kentongan: 0.10, bas: 0.55, gong: 0.45 },
  siang: { bpm: 100, A: [[4, _, 5, _, 7, _, 9, 8], [7, _, 5, _, 4, _, 5, _], [7, _, 9, _, 10, _, 9, 7], [8, _, 7, _, 5, _, _, _], [4, 5, 7, _, 9, _, 10, _], [12, _, 10, 9, 10, _, 9, _], [7, _, 9, _, 5, _, 7, 5], [4, _, _, _, _, _, 4, 5]], akar: [-1, 1, -1, 3, 2, 0, 1, -1], suling: 0.8, saron: 0.42, imbal: 0.18, kendang: 0.42, kentongan: 0.12, bas: 0.4, gong: 0.45 },
  kejar: { bpm: 164, A: [[4, _, 7, _, 5, _, 4, 5], [7, _, 9, _, 7, _, 5, _], [4, _, 7, _, 5, _, 7, 9], [10, _, 9, _, 7, _, _, _], [9, 9, _, 7, 9, _, 10, _], [12, _, 10, _, 9, _, 7, _], [5, 5, _, 4, 5, _, 7, _], [9, _, 7, _, 5, _, 4, 2]], akar: [-1, -1, 1, 3, 2, 2, 0, -1], saron: 0.6, imbal: 0.30, kendang: 0.95, kentongan: 0.35, bas: 0.8, gong: 0.6 },
  menang: { bpm: 152, sekali: 1, A: [[4, 4, 4, _, 5, 7, _, 9], [10, _, 9, 10, 12, _, _, _]], akar: [-1, 4], saron: 0.9, imbal: 0.24, kendang: 0.9, kentongan: 0.3, bas: 0.8, gong: 0.9, tutup: 1 },
  menangDuel: { bpm: 132, sekali: 1, A: [[7, _, 5, 7, 9, _, 10, _], [12, _, _, _, _, _, _, _]], akar: [1, 2], suling: 0.9, saron: 0.7, imbal: 0.16, kendang: 0.5, gong: 0.6, tutup: 1 },
  menangBos: { bpm: 126, sekali: 1, A: [[2, 4, 5, 7, 9, _, 7, 9], [10, _, 9, _, 7, _, 9, _], [10, 9, 10, 12, 14, _, 12, 14], [15, _, _, _, 14, _, 15, _]], akar: [-3, -1, 1, 4], suling: 0.7, saron: 1, imbal: 0.28, kendang: 1, kentongan: 0.4, bas: 0.9, gong: 1.5, tutup: 1 },
}); export const NAMA = Object.keys(LAGU);
function alat(c, out) {
  const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0); let sd = 9; for (let i = 0; i < d.length; i++) { sd = (sd * 1664525 + 1013904223) >>> 0; d[i] = sd / 2147483648 - 1; }
  const osc = (f, t, l, v, tipe = 'sine', ke = 0, serang = 0.004) => { const o = c.createOscillator(), g = c.createGain(); o.type = tipe; o.frequency.setValueAtTime(f, t); if (ke) o.frequency.exponentialRampToValueAtTime(ke, t + Math.min(l, 0.16)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + serang); g.gain.exponentialRampToValueAtTime(0.0002, t + l); o.connect(g); g.connect(out); o.start(t); o.stop(t + l + 0.02); };
  const desis = (t, l, v, f, q = 1) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0002, t + l); s.connect(b); b.connect(g); g.connect(out); s.start(t, (t * 0.37) % 0.6, l + 0.02); };
  return {
    // bilah perunggu: nada dasar + dua nada atas yang tidak selaras, dua suara sedikit berbeda (ombak)
    saron: (n, t, v) => { const f = hz(n); osc(f, t, 1.1, v * 0.30); osc(f * 1.004, t, 0.9, v * 0.16); osc(f * 2.76, t, 0.32, v * 0.10); osc(f * 5.4, t, 0.09, v * 0.07); },
    bonang: (n, t, v) => { const f = hz(n); osc(f, t, 0.34, v * 0.3); osc(f * 2.0, t, 0.14, v * 0.10); osc(f * 3.1, t, 0.06, v * 0.08); },
    gong: (n, t, v) => { const f = hz(n) / 4; osc(f, t, 3.2, v * 0.42, 'sine', 0, 0.02); osc(f * 1.012, t, 3.0, v * 0.30, 'sine', 0, 0.02); osc(f * 2.02, t, 1.6, v * 0.10, 'sine', 0, 0.015); desis(t, 0.25, v * 0.05, 260); },
    bas: (n, t, v) => { const f = hz(n) / 4; osc(f, t, 0.26, v * 0.22, 'triangle'); osc(f * 2, t, 0.16, v * 0.07, 'triangle'); },
    dung: (t, v) => { osc(150, t, 0.26, v * 0.55, 'sine', 62); desis(t, 0.03, v * 0.10, 700); }, tak: (t, v) => { osc(420, t, 0.07, v * 0.20, 'triangle', 260); desis(t, 0.05, v * 0.32, 1900, 0.9); }, tong: (t, v) => osc(290, t, 0.14, v * 0.26, 'sine', 210), cek: (t, v) => desis(t, 0.035, v * 0.12, 6200, 0.7),
    kentongan: (t, v) => { osc(640, t, 0.09, v * 0.24, 'triangle', 540); desis(t, 0.02, v * 0.14, 1500); },
    suling: (n, t, l, v) => { const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain(), vb = c.createOscillator(), vg = c.createGain(), f = hz(n) * 2; o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f * 0.972, t); o.frequency.linearRampToValueAtTime(f, t + 0.05); o2.frequency.value = f; g2.gain.value = 0.22; vb.frequency.value = 5.4; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(0.4, l * 0.6)); vb.connect(vg); vg.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * 0.15, t + 0.05); g.gain.setValueAtTime(v * 0.13, t + Math.max(0.06, l - 0.08)); g.gain.linearRampToValueAtTime(0, t + l); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out); for (const q of [o, o2, vb]) { q.start(t); q.stop(t + l + 0.02); } desis(t, Math.min(0.12, l), v * 0.02, f * 1.6, 2); },
  };
}
const EKOR = 3; export const lama = (nm) => LAGU[nm].A.length * 4 * 60 / LAGU[nm].bpm;
export async function rekam(nm, sr = 32000) { // satu putaran penuh; gaung di ujung dilipat ke awal supaya sambungannya tidak terdengar
  const L = LAGU[nm], P = lama(nm), N = Math.round(P * sr), OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = new OC(1, N + EKOR * sr, sr), a = alat(c, c.destination), b = 60 / L.bpm, S = b / 4;
  L.A.forEach((br, i) => { const t0 = i * 4 * b, r = L.akar[i], T = L.A.length, akhir = i % 4 === 3;
    a.gong(r + 5, t0, (L.gong || 0.8) * (i % 4 ? 0.6 : 1)); if (L.bpm > 100) a.gong(r + 5, t0 + 2 * b, 0.22);
    br.forEach((n, k) => { if (n === null) return; const t = t0 + k * b / 2; let l = 1; while (k + l < 8 && br[k + l] === null) l++; if (L.saron) a.saron(n, t, L.saron * (k % 4 ? 0.8 : 1)); if (L.suling && i >= (L.sulingDari || 0)) a.suling(n - (n > 8 ? 5 : 0), t, Math.max(0.12, l * b / 2 * 0.94), L.suling); });
    if (L.imbal) for (let k = 0; k < 16; k++) a.bonang([5, 7, 8, 7, 5, 8, 7, 10][k % 8] + r + (k % 2 ? 5 : 0), t0 + k * S, L.imbal * (k % 4 ? 0.7 : 1));
    if (L.bas) for (const k of [0, 3, 6, 8, 11, 14]) a.bas(r + 5, t0 + k * S, L.bas * (k % 8 ? 0.7 : 1));
    if (L.kentongan) for (const k of i % 2 ? [0, 3, 6, 10, 12] : [0, 3, 6]) a.kentongan(t0 + k * S, L.kentongan);
    if (L.kendang) { const v = L.kendang; for (const k of L.bpm > 100 ? [0, 6, 10] : [0, 10]) a.dung(t0 + k * S, v * (k ? 0.75 : 1)); for (const k of akhir ? [4, 11, 12, 13, 14, 15] : [4, 12]) a.tak(t0 + k * S, v * (k > 12 ? 0.55 : 0.8)); for (const k of [3, 7, 9, 14]) if (!akhir || k < 10) a.tong(t0 + k * S, v * 0.5); if (L.bpm > 100) for (let k = 2; k < 16; k += 4) a.cek(t0 + k * S, v); } });
  if (L.tutup) { const n = L.A.at(-1).findLast((q) => q !== null), r = L.akar.at(-1); a.gong(r, P, 1.4); a.dung(P, 1); for (const k of [0, 2, 4]) a.saron(n - 4 + k, P + k * 0.012, 0.6); }
  const R = await c.startRendering(), x = R.getChannelData(0), U = L.sekali ? x.length : N, y = new Float32Array(U); y.set(x.subarray(0, U)); if (!L.sekali) for (let i = 0; i < EKOR * sr && N + i < x.length; i++) y[i % N] += x[N + i]; let pk = 0, kw = 0; for (const v of y) { const q = Math.abs(v); if (q > pk) pk = q; kw += v * v; } const rms = Math.sqrt(kw / N), g = Math.min(0.9 / (pk || 1), 0.13 / (rms || 1)); for (let i = 0; i < y.length; i++) y[i] *= g; return { y, sr, pk: pk * g, rms: rms * g };
}
let ctx = null, main = null, kini = null, mau = null; const SIMPAN = {};
export function pasang(c) { if (ctx === c || !c) return; ctx = c; main = c.createGain(); main.gain.value = 0.55; main.connect(c.destination); if (mau) putar(mau); }
const siapkan = (nm) => (SIMPAN[nm] ??= rekam(nm).then(({ y, sr }) => { const b = ctx.createBuffer(1, y.length, sr); b.copyToChannel(y, 0); return b; }));
let jeda = null; export function sekali(nm) { // lagu pendek: musik latar berhenti dulu; lagu latar berikutnya melebur masuk sesudahnya
  putar(null); if (!ctx || !soundPref().music) return; siapkan(nm).then((b) => { if (jeda) try { jeda.stop(); } catch { /* sudah selesai */ } const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = 1.25; s.connect(g); g.connect(main); s.start(); jeda = s; jedaG = g; jedaT = ctx.currentTime + b.duration - 2.2; s.onended = () => { if (jeda === s) jeda = null; }; }).catch(() => {}); } let jedaG = null, jedaT = 0;
export const siapkanLagu = (nm) => { if (ctx) siapkan(nm).catch(() => {}); };
export function putar(nm) { // null = berhenti; pergantian lagu selalu melebur
  if (nm === mau && (kini || !nm)) return; mau = nm; if (!ctx) return; const t = ctx.currentTime; if (kini) { const k = kini; kini = null; k.g.gain.cancelScheduledValues(t); k.g.gain.setTargetAtTime(0, t, 0.18); k.s.stop(t + 1.2); } if (!nm || !soundPref().music) return;
  siapkan(nm).then((b) => { if (mau !== nm || kini || !soundPref().music) return; const s = ctx.createBufferSource(), g = ctx.createGain(), t1 = Math.max(ctx.currentTime, jeda ? Math.min(jedaT, ctx.currentTime + 3.5) : 0); s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, t1); g.gain.linearRampToValueAtTime(1, t1 + (jeda ? 1.4 : 0.35)); s.connect(g); g.connect(main); s.start(t1); kini = { s, g }; }).catch(() => {});
}
export function segarkan() { const m = mau; mau = undefined; if (kini && !soundPref().music) { kini.s.stop(); kini = null; } putar(m); if (!soundPref().music) mau = m; }
export const keras = (v) => { if (main) main.gain.setTargetAtTime(0.55 * v, ctx.currentTime, 0.15); };
