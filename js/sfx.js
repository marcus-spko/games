// Suara & gerak bersama MW Games. Semua suara dibuat dari kode (Web Audio), tanpa file, jadi ringan dan jalan tanpa internet.
// sfx('nama', keras 0..1) · music('taiko'|null) · muteButton() · onChange(id, kunci, ms, gambar, mulai)
import { langButton, L } from './i18n.js';
const KEY = 'mwg_snd';
const pref = (() => { try { return { sfx: true, music: true, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch { return { sfx: true, music: true }; } })();
export const soundPref = () => ({ ...pref });
let ctx = null, master = null, bus = null, mbus = null, nbuf = null;
function build(c) {
  ctx = c; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.connect(ctx.destination);
  master = ctx.createGain(); master.gain.value = 1; master.connect(comp);
  bus = ctx.createGain(); bus.gain.value = pref.sfx ? 1 : 0; bus.connect(master);
  mbus = ctx.createGain(); mbus.gain.value = pref.music ? 0.32 : 0; mbus.connect(master);
  nbuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function unlock() { // hanya boleh dari ketukan pemain (aturan browser)
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; try { build(new AC()); startMusic(); } catch { ctx = null; }
}
export function setSound(k, v) {
  pref[k] = !!v; try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch {}
  if (ctx) { bus.gain.value = pref.sfx ? 1 : 0; mbus.gain.value = pref.music ? 0.32 : 0; }
  document.querySelectorAll('[data-mute]').forEach((b) => { b.textContent = pref.sfx ? '🔊' : '🔇'; });
}
let tapOn = true; export const quietTaps = () => { tapOn = false; }; // game peran rahasia: bunyi ketukan bisa membocorkan siapa yang sedang memilih
export const muteButton = () => `<button class="btn sm ghost langbtn" data-mute="1" aria-label="${L('Suara', 'Sound')}">${pref.sfx ? '🔊' : '🔇'}</button>`;
export const barButtons = () => muteButton() + langButton();

function tone(f, t, d, type = 'sine', v = 0.3, to = 0, out = bus) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(25, to), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.02);
}
function noise(t, d, v = 0.2, f = 1200, type = 'bandpass', to = 0, q = 0.8, out = bus) {
  const s = ctx.createBufferSource(); s.buffer = nbuf; s.loop = true; const b = ctx.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
}
const seq = (fs, t, gap, d, type, v) => fs.forEach((f, i) => tone(f, t + i * gap, d, type, v));
const drum = (t, v = 0.7, f = 95, out = bus) => { tone(f, t, 0.32, 'sine', v, f * 0.45, out); noise(t, 0.05, v * 0.3, 900, 'lowpass', 0, 0.7, out); };
export const SOUNDS = {
  tap: (t, v) => tone(900, t, 0.04, 'triangle', 0.1 * v),
  bad: (t, v) => tone(180, t, 0.14, 'triangle', 0.25 * v, 130),
  // kartu & papan
  card: (t, v) => { noise(t, 0.07, 0.35 * v, 2600, 'bandpass', 1200); tone(240, t + 0.03, 0.06, 'triangle', 0.18 * v, 140); },
  draw: (t, v) => noise(t, 0.13, 0.22 * v, 1400, 'bandpass', 3200),
  bolt: (t, v) => { noise(t, 0.3, 0.35 * v, 3500, 'highpass', 900); seq([988, 1319, 1976], t, 0.06, 0.18, 'square', 0.1 * v); },
  punish: (t, v) => seq([392, 311, 233], t, 0.1, 0.18, 'triangle', 0.25 * v),
  move: (t, v) => { tone(310, t, 0.07, 'triangle', 0.35 * v, 190); noise(t, 0.035, 0.25 * v, 1800); },
  capture: (t, v) => { tone(220, t, 0.12, 'triangle', 0.4 * v, 90); noise(t, 0.09, 0.35 * v, 1200); },
  check: (t, v) => seq([740, 988], t, 0.1, 0.2, 'triangle', 0.22 * v),
  dice: (t, v) => { for (let i = 0; i < 6; i++) noise(t + i * 0.065 + Math.random() * 0.02, 0.035, 0.32 * v, 1900 + Math.random() * 1500, 'bandpass', 0, 3); },
  coin: (t, v) => seq([1319, 1760], t, 0.06, 0.2, 'triangle', 0.18 * v),
  pay: (t, v) => seq([880, 659], t, 0.08, 0.16, 'triangle', 0.18 * v),
  build: (t, v) => { for (let i = 0; i < 3; i++) { noise(t + i * 0.12, 0.05, 0.3 * v, 1500); tone(260 + i * 60, t + i * 0.12, 0.07, 'triangle', 0.22 * v); } },
  // laut
  launch: (t, v) => { noise(t, 0.16, 0.4 * v, 700, 'lowpass', 200); tone(700, t + 0.05, 0.3, 'sine', 0.07 * v, 1500); },
  splash: (t, v) => { noise(t, 0.4, 0.3 * v, 900, 'bandpass', 2600, 0.6); tone(420, t, 0.12, 'sine', 0.12 * v, 160); },
  boom: (t, v) => { noise(t, 0.45, 0.6 * v, 900, 'lowpass', 120); tone(120, t, 0.35, 'sine', 0.55 * v, 42); },
  sunk: (t, v) => { noise(t, 0.8, 0.6 * v, 1000, 'lowpass', 90); tone(110, t, 0.7, 'sine', 0.55 * v, 32); seq([440, 330, 247, 185], t + 0.25, 0.13, 0.25, 'triangle', 0.14 * v); },
  radar: (t, v) => { tone(1250, t, 0.5, 'sine', 0.2 * v); tone(1250, t + 0.25, 0.5, 'sine', 0.08 * v); },
  // pesta
  night: (t, v) => { tone(196, t, 1.6, 'sine', 0.28 * v); tone(294, t + 0.02, 1.2, 'sine', 0.12 * v); noise(t, 1.4, 0.05 * v, 500, 'bandpass', 900); },
  morning: (t, v) => seq([523, 659, 784, 1047], t, 0.13, 0.4, 'triangle', 0.17 * v),
  reveal: (t, v) => { noise(t, 0.35, 0.12 * v, 800, 'bandpass', 4200); tone(659, t + 0.28, 0.3, 'triangle', 0.18 * v); },
  turn: (t, v) => seq([659, 880], t, 0.09, 0.16, 'triangle', 0.18 * v),
  win: (t, v) => { seq([523, 659, 784, 1047], t, 0.12, 0.35, 'triangle', 0.24 * v); tone(1319, t + 0.5, 0.6, 'triangle', 0.2 * v); },
  lose: (t, v) => seq([392, 349, 294, 220], t, 0.17, 0.36, 'triangle', 0.22 * v),
  // Benteng Samurai
  place: (t, v) => { tone(200, t, 0.1, 'triangle', 0.4 * v, 110); noise(t, 0.06, 0.25 * v, 1300); },
  arrow: (t, v) => { tone(520, t, 0.06, 'triangle', 0.13 * v, 260); noise(t, 0.12, 0.14 * v, 3200, 'bandpass', 1600); },
  slash: (t, v) => noise(t, 0.13, 0.26 * v, 5200, 'bandpass', 1800, 1.4),
  smash: (t, v) => { tone(90, t, 0.28, 'sine', 0.6 * v, 36); noise(t, 0.16, 0.35 * v, 500, 'lowpass', 120); },
  poof: (t, v) => noise(t, 0.2, 0.2 * v, 1100, 'bandpass', 350),
  break: (t, v) => { for (let i = 0; i < 3; i++) noise(t + i * 0.045, 0.06, 0.28 * v, 1500 - i * 350, 'bandpass', 0, 2); },
  horn: (t, v) => { tone(196, t, 0.45, 'sawtooth', 0.09 * v, 220); tone(294, t + 0.03, 0.42, 'triangle', 0.13 * v); },
  oni: (t, v) => { tone(98, t, 0.6, 'sawtooth', 0.16 * v, 70); drum(t, 0.4 * v, 70); },
  rice: (t, v) => tone(1175, t, 0.09, 'triangle', 0.09 * v, 1568),
  floor: (t, v) => { noise(t, 0.7, 0.55 * v, 700, 'lowpass', 90); tone(85, t, 0.5, 'sine', 0.5 * v, 34); for (let i = 0; i < 4; i++) noise(t + 0.1 + i * 0.09, 0.05, 0.22 * v, 1400, 'bandpass', 0, 2); },
  tower: (t, v) => { noise(t, 1.2, 0.65 * v, 800, 'lowpass', 60); tone(75, t, 0.9, 'sine', 0.6 * v, 28); tone(147, t + 0.35, 1.4, 'sine', 0.22 * v); },
  rain: (t, v) => { for (let i = 0; i < 9; i++) noise(t + i * 0.07, 0.16, 0.16 * v, 4200 - i * 180, 'bandpass', 1400); },
  gong: (t, v) => { tone(131, t, 2.2, 'sine', 0.4 * v); tone(196.5, t, 1.6, 'sine', 0.16 * v); tone(313, t, 0.9, 'sine', 0.09 * v); noise(t, 0.08, 0.2 * v, 700); },
};
const last = {};
export function sfx(name, vol = 1, gap = 0.05) {
  if (!ctx || !pref.sfx || document.hidden || ctx.state !== 'running') return; const t = ctx.currentTime; if (last[name] && t - last[name] < gap) return; last[name] = t; try { SOUNDS[name]?.(t, vol); } catch { /* suara tidak boleh menghentikan permainan */ }
}
export const buzz = (ms) => { if (pref.sfx) try { navigator.vibrate?.(ms); } catch {} };

// musik latar Benteng Samurai: taiko pelan + petikan tangga nada pentatonik minor (karya sendiri, dibuat kode)
let want = null, timer = null, nextT = 0, st = 0, tense = false;
const SC = [220, 246.94, 261.63, 329.63, 349.23]; const MEL = [0, , , 3, , 2, , , 1, , , 0, , , , , 4, , 3, , , 2, , , 1, , 2, , 0, , , ,];
export function music(name, fast = false) { want = name; tense = fast; if (!name || !pref.music) { clearInterval(timer); timer = null; } else startMusic(); }
function startMusic() { if (!ctx || !want || timer) return; nextT = ctx.currentTime + 0.1; st = 0; timer = setInterval(sched, 80); }
function sched() {
  if (document.hidden || ctx.state !== 'running') { nextT = ctx.currentTime + 0.1; return; } const S = tense ? 0.17 : 0.24;
  while (nextT < ctx.currentTime + 0.3) {
    const b = st % 16; if (b === 0 || b === 6 || b === 10) drum(nextT, b ? 0.32 : 0.6, b ? 110 : 80, mbus); if (tense && b % 4 === 2) drum(nextT, 0.25, 130, mbus);
    const m = MEL[st % 32]; if (m !== undefined) { tone(SC[m] * 2, nextT, 0.55, 'triangle', 0.24, 0, mbus); tone(SC[m] * 4, nextT, 0.16, 'sine', 0.07, 0, mbus); }
    st++; nextT += S;
  }
}

// Perubahan keadaan → suara sekali + gerak. Layar sering digambar ulang, jadi gerak dilanjutkan dari waktu yang sudah berjalan.
const M = new Map(); const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export function onChange(id, key, ms, draw, start) {
  const n = performance.now(); let r = M.get(id); if (!r) { M.set(id, { key, t: -1e9 }); return; }
  if (r.key !== key) { const old = r.key; r = { key, t: n, old }; M.set(id, r); start?.(old); }
  if (!calm && draw && n - r.t < ms) draw(n - r.t, r.old);
}
// catatan permainan yang baru sejak gambar terakhir
export function freshLog(prev, log) { const s = (log || []).map((e) => JSON.stringify(e)); const i = prev?.length ? s.lastIndexOf(prev[prev.length - 1]) : -1; return [(log || []).slice(i + 1), s]; }
export function animate(el, frames, ms, at = 0, opt = {}) { if (!el?.animate) return; try { const a = el.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)', ...opt }); a.currentTime = at; } catch {} }
export function slideFrom(el, fromEl, ms, at) { if (!el || !fromEl) return; const a = fromEl.getBoundingClientRect(), b = el.getBoundingClientRect(); const dx = a.x + a.width / 2 - b.x - b.width / 2, dy = a.y + a.height / 2 - b.y - b.height / 2; animate(el, [{ transform: `translate(${dx}px,${dy}px)`, zIndex: 9 }, { transform: 'none', zIndex: 9 }], ms, at); }

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', unlock, { capture: true }); document.addEventListener('keydown', unlock, { capture: true });
  document.addEventListener('click', (e) => { const m = e.target.closest?.('[data-mute]'); if (m) { setSound('sfx', !pref.sfx); sfx('tap'); return; } if (tapOn && e.target.closest?.('button')) sfx('tap', 0.7); }, { capture: true });
}
