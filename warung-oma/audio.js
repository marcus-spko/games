// Warung Makan Oma — suara buatan kode (Web Audio): efek suara + musik latar retro bernuansa pentatonik Nusantara. Tanpa file audio.
let ctx = null, master = null, sfxBus = null, musBus = null;
const pref = (() => { try { return JSON.parse(localStorage.getItem('mwg_wo_audio')) || { music: true, sfx: true }; } catch { return { music: true, sfx: true }; } })();
const savePref = () => { try { localStorage.setItem('mwg_wo_audio', JSON.stringify(pref)); } catch {} };
export const audioPref = () => ({ ...pref });
// harus dipanggil dari ketukan pengguna (aturan browser)
export function unlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try {
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = pref.sfx ? 0.55 : 0; sfxBus.connect(master);
    musBus = ctx.createGain(); musBus.gain.value = pref.music ? 0.16 : 0; musBus.connect(master);
  } catch { ctx = null; return; }
  if (musicOn) { nextT = ctx.currentTime + 0.05; timer = setInterval(() => { try { schedule(); } catch {} }, 60); }
}
export function setPref(k, v) { pref[k] = v; savePref(); if (!ctx) return; if (k === 'sfx') sfxBus.gain.value = v ? 0.55 : 0; if (k === 'music') musBus.gain.value = v ? (musicQuiet ? 0.07 : 0.16) : 0; }
function tone(freq, t0, dur, type = 'square', vol = 0.3, bus = sfxBus, slide = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + dur + 0.02);
}
let noiseBuf = null;
function noise(t0, dur, vol = 0.2, hp = 1000, bus = sfxBus) {
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); src.connect(f); f.connect(g); g.connect(bus); src.start(t0); src.stop(t0 + dur + 0.02);
}
const last = {};
export function sfx(name) {
  if (!ctx || !pref.sfx) return; const t = ctx.currentTime;
  if (last[name] && t - last[name] < 0.06) return; last[name] = t; // cegah tumpuk
  switch (name) {
    case 'door': tone(1318, t, 0.25, 'triangle', 0.25); tone(1046, t + 0.12, 0.35, 'triangle', 0.22); break;
    case 'seat': tone(392, t, 0.08, 'square', 0.12); tone(523, t + 0.05, 0.08, 'square', 0.1); break;
    case 'order': noise(t, 0.05, 0.12, 3000); noise(t + 0.07, 0.05, 0.12, 3500); tone(880, t + 0.12, 0.06, 'square', 0.08); break;
    case 'ready': tone(2093, t, 0.5, 'triangle', 0.18); tone(2637, t, 0.35, 'sine', 0.08); break;
    case 'pick': tone(1568, t, 0.06, 'square', 0.08); break;
    case 'serve': tone(1175, t, 0.07, 'triangle', 0.2); tone(1568, t + 0.05, 0.1, 'triangle', 0.16); break;
    case 'cash': tone(1568, t, 0.07, 'square', 0.12); tone(2093, t + 0.07, 0.2, 'square', 0.12); noise(t + 0.02, 0.12, 0.06, 6000); break;
    case 'angry': tone(140, t, 0.35, 'sawtooth', 0.18, sfxBus, 0.7); tone(110, t + 0.15, 0.3, 'sawtooth', 0.14, sfxBus, 0.7); break;
    case 'skip': tone(660, t, 0.12, 'square', 0.12, sfxBus, 0.6); tone(440, t + 0.12, 0.18, 'square', 0.1, sfxBus, 0.6); break;
    case 'clean': noise(t, 0.18, 0.12, 2500); noise(t + 0.15, 0.15, 0.08, 3500); break;
    case 'tap': tone(1046, t, 0.03, 'square', 0.05); break;
    case 'bad': tone(196, t, 0.1, 'square', 0.08); break;
    case 'full': tone(330, t, 0.15, 'triangle', 0.12, sfxBus, 0.8); break;
    case 'close': [784, 659, 523].forEach((f, i) => tone(f, t + i * 0.14, 0.25, 'triangle', 0.18)); break;
    case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, t + i * 0.12, 0.3, 'square', 0.12)); break;
    case 'buy': tone(784, t, 0.08, 'square', 0.1); tone(1175, t + 0.08, 0.15, 'square', 0.1); break;
  }
}
// ---------- musik ----------
// tangga nada pentatonik (mirip slendro, disetel ke nada barat): D E G A B
const SC = [293.66, 329.63, 392, 440, 493.88];
const nf = (deg) => { const o = Math.floor(deg / 5), i = ((deg % 5) + 5) % 5; return SC[i] * Math.pow(2, o); };
// 4 frasa × 16 langkah; angka = derajat tangga nada, null = diam
const MEL = [
  [0, null, 2, 3, 4, null, 3, 2, 3, null, 2, 0, 1, null, null, null],
  [2, null, 3, 4, 5, null, 4, 3, 4, 3, 2, null, 3, null, null, null],
  [5, null, 4, 3, 4, null, 2, 3, 2, null, 1, 0, 1, 2, null, null],
  [3, 2, 0, null, 2, 3, 4, null, 3, null, 2, 1, 0, null, null, null],
];
const BASS = [[-5, -5, -3, -3], [-3, -3, -2, -2], [-5, -5, -2, -2], [-3, -2, -5, -5]];
let musicOn = false, musicQuiet = false, timer = null, stepI = 0, nextT = 0;
const BPM = 112, STEP = 60 / BPM / 2;
function schedule() {
  while (nextT < ctx.currentTime + 0.25) {
    const ph = Math.floor(stepI / 16) % 4, s = stepI % 16; const m = MEL[ph][s];
    if (m !== null) tone(nf(m + 5), nextT, STEP * 1.6, 'square', 0.22, musBus);
    if (s % 4 === 0) tone(nf(BASS[ph][s / 4]), nextT, STEP * 3.6, 'triangle', 0.5, musBus);
    if (s % 2 === 1) noise(nextT, 0.03, 0.05, 7000, musBus);
    if (s % 8 === 4) tone(nf(m === null ? 2 : m) * 2, nextT, 0.12, 'sine', 0.1, musBus); // denting seperti bonang
    nextT += STEP; stepI++;
  }
}
export function music(on, quiet = false) {
  musicQuiet = quiet; if (ctx && pref.music) musBus.gain.value = quiet ? 0.07 : 0.16;
  if (on === musicOn) return; musicOn = on;
  if (!ctx) return;
  if (on) { nextT = ctx.currentTime + 0.05; timer = setInterval(() => { try { schedule(); } catch {} }, 60); }
  else { clearInterval(timer); timer = null; }
}
export function suspend(v) { if (!ctx) return; if (v) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); }
