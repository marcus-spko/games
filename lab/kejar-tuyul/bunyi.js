// Bunyi khusus Kejar Tuyul, dibuat dari kode (tanpa berkas): nada padi naik beruntun, langkah, minum jamu, tawa tuyul, jangkrik.
import { soundPref } from '../../js/sfx.js';
let c = null, out = null, nb = null, malam = null;
export function buka() { try { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); const q = c.createDynamicsCompressor(); q.connect(c.destination); out = c.createGain(); out.gain.value = 0.9; out.connect(q); nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (c.state === 'suspended') c.resume(); } catch { c = null; } }
export const konteks = () => c;
const ok = () => c && c.state === 'running' && soundPref().sfx && !document.hidden;
function nada(f, t, d, v, type = 'sine', to = 0) { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02); }
function desis(t, d, v, f, to = 0, q = 0.8, type = 'bandpass') { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.6); s.stop(t + d + 0.02); }
const SL = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760]; // pentatonik
// suara bicara tokoh dihapus atas permintaan dr. Marcus (terdengar seperti robot)
const gumam = () => {};
export const bunyi = {
  gumam, pantul: () => { const t = c.currentTime; nada(170, t, 0.28, 0.22, 'sine', 520); nada(340, t + 0.02, 0.2, 0.07, 'triangle', 900); desis(t, 0.08, 0.14, 500, 200, 0.7, 'lowpass'); },
  bidik: () => { const t = c.currentTime; for (let i = 0; i < 5; i++) desis(t + i * 0.09, 0.04, 0.05 + i * 0.012, 900 + i * 180, 0, 4); nada(300, t, 0.5, 0.04, 'triangle', 560); }, tembak: () => { const t = c.currentTime; nada(720, t, 0.09, 0.16, 'triangle', 180); desis(t, 0.2, 0.16, 2600, 700); },
  padi: (n) => { const f = SL[Math.min(n, SL.length - 1)]; nada(f, c.currentTime, 0.22, 0.16, 'triangle'); nada(f * 2, c.currentTime + 0.03, 0.3, 0.07); },
  langkah: () => { desis(c.currentTime, 0.06, 0.07, 700 + Math.random() * 500, 300); nada(95, c.currentTime, 0.06, 0.09, 'sine', 60); },
  lompat: () => { desis(c.currentTime, 0.2, 0.12, 500, 1900); nada(260, c.currentTime, 0.14, 0.08, 'triangle', 480); },
  darat: (v) => { desis(c.currentTime, 0.1, 0.05 + v * 0.012, 420, 160, 0.7, 'lowpass'); nada(110, c.currentTime, 0.12, 0.05 + v * 0.018, 'sine', 48); },
  kilat: () => { const t = c.currentTime; nada(330, t, 0.1, 0.12, 'triangle', 520); desis(t + 0.03, 0.42, 0.34, 700, 4200, 0.7); nada(220, t + 0.03, 0.34, 0.14, 'sawtooth', 880); },
  patah: () => { const t = c.currentTime; for (let i = 0; i < 4; i++) desis(t + i * 0.03, 0.07, 0.3, 1900 - i * 330, 0, 2.4); nada(140, t, 0.2, 0.3, 'sine', 50); },
  tawa: () => { const t = c.currentTime; for (let i = 0; i < 5; i++) nada(980 - i * 70 + (i % 2) * 90, t + i * 0.095, 0.085, 0.09, 'triangle', 700 - i * 40); },
  kentongan: () => { const t = c.currentTime; for (const [d, v] of [[0, 0.3], [0.16, 0.22], [0.32, 0.3], [0.7, 0.3], [0.86, 0.22]]) { nada(610, t + d, 0.09, v, 'triangle', 520); desis(t + d, 0.03, v * 0.6, 1500); } },
  guntur: () => { const t = c.currentTime; desis(t + 0.12, 1.6, 0.5, 260, 60, 0.6, 'lowpass'); desis(t + 0.05, 0.25, 0.2, 1400, 300); },
  retak: () => { desis(c.currentTime, 0.05, 0.12, 2100, 1200, 3); },
  raja: () => { const t = c.currentTime; nada(82, t, 1.1, 0.4, 'sawtooth', 58); nada(87, t + 0.04, 1.0, 0.25, 'square', 60); desis(t, 0.9, 0.2, 300, 90, 0.7, 'lowpass'); },
  tumpas: (j) => { const t = c.currentTime; if (j === 'tuyul') { nada(900, t, 0.09, 0.07, 'triangle', 1500); nada(1300, t + 0.07, 0.1, 0.05, 'triangle', 700); } else if (j === 'buto') { nada(90, t, 0.6, 0.5, 'sine', 35); desis(t, 0.4, 0.4, 400, 90, 0.7, 'lowpass'); } else { nada(240, t, 0.12, 0.1, 'triangle', 90); } desis(t, 0.12, 0.08, 900, 300); },
  naik: () => { const t = c.currentTime; [523, 659, 784, 1047].forEach((f, i) => nada(f, t + i * 0.06, 0.3, 0.12, 'triangle')); },
  tangkap: () => { const t = c.currentTime; nada(70, t, 0.5, 0.5, 'sine', 34); desis(t, 0.25, 0.4, 900, 200); for (let i = 0; i < 6; i++) nada([523, 659, 784, 1047, 1319, 1568][i], t + 0.28 + i * 0.08, 0.5, 0.13, 'triangle'); },
};
export const b = (n, ...a) => { if (ok()) try { bunyi[n](...a); } catch { /* */ } };
// jangkrik dan katak di latar
export function suasana(on) { clearInterval(malam); malam = null; if (!on) return; malam = setInterval(() => { if (!ok()) return; const t = c.currentTime; if (Math.random() < 0.75) { const f = 4100 + Math.random() * 500, v = 0.008 + Math.random() * 0.012; for (let i = 0; i < 4; i++) nada(f, t + i * 0.055, 0.035, v); } if (Math.random() < 0.10) { nada(190, t + 0.2, 0.12, 0.035, 'sawtooth', 130); nada(170, t + 0.4, 0.14, 0.035, 'sawtooth', 120); } }, 520); }
