// Bunyi The Silent Gong, semua dibuat dari kode (tanpa berkas).
import { soundPref } from '../../js/sfx.js';
let c = null, out = null, nb = null, malam = null;
export function buka() { try { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); const q = c.createDynamicsCompressor(); q.connect(c.destination); out = c.createGain(); out.gain.value = 0.9; out.connect(q); nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (c.state === 'suspended') c.resume(); } catch { c = null; } }
export const konteks = () => c;
const ok = () => c && c.state === 'running' && soundPref().sfx && !document.hidden;
function nada(f, t, d, v, type = 'sine', to = 0) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02); }
function desis(t, d, v, f, to = 0, q = 0.8, type = 'bandpass') { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.6); s.stop(t + d + 0.02); }
const SL = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760]; // pentatonik
// tanda bicara: satu nada lembut per tokoh, bukan tiruan suara manusia (dr. Marcus: suara buatan terdengar seperti robot)
const NADA = { finn: 440, wren: 523, nan: 392, pip: 659, kapten: 294, bram: 262, jaga: 349, rowan: 330 };
function gumam(siapa) { const t = c.currentTime; if (siapa === 'ringer') { nada(73, t, 1.4, 0.16, 'sine', 69); nada(110, t, 0.9, 0.05); return; } const f = NADA[siapa] || 440; nada(f, t, 0.22, 0.045, 'triangle'); nada(f * 2, t, 0.12, 0.018); }
export const bunyi = {
  gumam,
  ketuk: () => { const t = c.currentTime; nada(520, t, 0.07, 0.10, 'triangle', 660); desis(t, 0.02, 0.05, 2400); },
  langkah: () => { const t = c.currentTime; desis(t, 0.05, 0.045, 520 + Math.random() * 240, 260); nada(120, t, 0.05, 0.05, 'sine', 80); },
  ayun: () => desis(c.currentTime, 0.16, 0.2, 900, 3600, 0.8),
  sabet: (v = 1) => { const t = c.currentTime; desis(t, 0.10, 0.36 * v, 3400, 700, 0.7); nada(210, t, 0.14, 0.28 * v, 'triangle', 70); },
  tarik: () => { const t = c.currentTime; for (let i = 0; i < 4; i++) desis(t + i * 0.07, 0.03, 0.05, 900 + i * 220, 0, 4); },
  panah: () => { const t = c.currentTime; nada(640, t, 0.08, 0.14, 'triangle', 170); desis(t, 0.2, 0.16, 3000, 800); },
  tepat: (n = 0) => { const t = c.currentTime, k = 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][n] / 12); nada(1319 * k, t, 0.22, 0.14, 'triangle'); nada(1976 * k, t + 0.05, 0.3, 0.09); },
  kotak: (n = 0) => { const t = c.currentTime, f = [784, 988, 1175, 1568][n]; nada(f, t, 0.9, 0.11); nada(f * 3.01, t, 0.35, 0.03); nada(f * 5.4, t, 0.12, 0.012); }, // kotak musik
  tahan: () => { const t = c.currentTime; nada(310, t, 0.12, 0.16, 'square', 240); desis(t, 0.08, 0.2, 1700, 900, 2); },
  luka: () => { const t = c.currentTime; nada(150, t, 0.2, 0.34, 'sine', 52); desis(t, 0.12, 0.26, 700, 200, 0.7, 'lowpass'); },
  geram: () => { const t = c.currentTime; nada(98, t, 0.5, 0.16, 'sawtooth', 72); desis(t, 0.45, 0.1, 420, 200); },
  buyar: () => { const t = c.currentTime; desis(t, 0.7, 0.22, 1800, 300, 0.5); nada(420, t, 0.4, 0.06, 'sine', 160); },
  sembuh: () => { const t = c.currentTime; [659, 784, 988, 1319].forEach((f, i) => nada(f, t + i * 0.07, 0.35, 0.09, 'triangle')); },
  gong: (v = 1) => { const t = c.currentTime; for (const [f, l, k] of [[73, 3.6, 0.5], [74.2, 3.3, 0.35], [147, 2.0, 0.2], [201, 1.3, 0.12], [331, 0.7, 0.07]]) nada(f, t, l, k * v); desis(t, 0.3, 0.16 * v, 320, 120, 0.7, 'lowpass'); },
  tegang: () => { const t = c.currentTime; nada(92, t, 1.0, 0.2, 'sawtooth', 138); nada(98, t, 1.0, 0.14, 'sawtooth', 146); },
  kwek: () => { const t = c.currentTime; for (const d of [0, 0.17]) { nada(430, t + d, 0.10, 0.07, 'sawtooth', 300); desis(t + d, 0.09, 0.10, 1150, 700, 3.5); } },
  duk: () => { const t = c.currentTime; nada(96, t, 0.28, 0.30, 'sine', 60); desis(t, 0.10, 0.10, 360, 140, 0.7, 'lowpass'); },
  koin: () => { const t = c.currentTime; nada(2350, t, 0.10, 0.10, 'triangle'); nada(3140, t + 0.06, 0.22, 0.08, 'triangle'); nada(2350, t + 0.20, 0.10, 0.05, 'triangle'); },
  derit: () => { const t = c.currentTime; nada(210, t, 0.15, 0.04, 'sawtooth', 330); nada(330, t + 0.14, 0.16, 0.05, 'sawtooth', 190); nada(180, t + 0.30, 0.18, 0.035, 'sawtooth', 300); },
  alarm: () => { const t = c.currentTime; for (const [f, d] of [[659, 0], [831, 0.09], [988, 0.18]]) nada(f, t + d, 0.28, 0.12, 'square'); },
  menang: () => { const t = c.currentTime; [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, t + i * 0.09, 0.5, 0.13, 'triangle')); },
  kalah: () => { const t = c.currentTime; [392, 330, 262, 196].forEach((f, i) => nada(f, t + i * 0.2, 0.5, 0.12, 'triangle')); },
  kabut: () => { const t = c.currentTime; desis(t, 1.3, 0.05, 420, 900, 0.5); [[523, 0.35], [784, 0.75]].forEach(([f, d]) => { nada(f, t + d, 1.5, 0.05); nada(f * 2.01, t + d, 0.6, 0.014); }); }, // waktu berlalu: angin lembut dan dua denting tenang
  lentera: () => { const t = c.currentTime; desis(t, 0.5, 0.05, 900, 300, 0.6); nada(196, t, 0.6, 0.05, 'triangle', 147); desis(t + 0.69, 0.14, 0.12, 1500, 300, 0.7); }, // lentera ditutup lalu ditiup
  unite: () => { const t = c.currentTime; nada(262, t, 0.5, 0.12, 'sawtooth', 1047); [784, 1047, 1568].forEach((f, i) => nada(f, t + 0.35 + i * 0.05, 0.6, 0.12, 'triangle')); },
};
export const b = (n, ...a) => { if (ok()) try { bunyi[n](...a); } catch { /* */ } };
// air dan serangga malam di latar
export function suasana(on) { clearInterval(malam); malam = null; if (!on) return; malam = setInterval(() => { if (!ok()) return; const t = c.currentTime; if (Math.random() < 0.8) desis(t, 1.1, 0.012 + Math.random() * 0.016, 380 + Math.random() * 300, 220, 0.6); if (Math.random() < 0.22) { const f = 3900 + Math.random() * 500; for (let i = 0; i < 3; i++) nada(f, t + i * 0.06, 0.035, 0.007); } }, 700); }
