// Ronda Malam — tampilan versi uji (kotak polos). Aturan ada di engine.js.
import * as E from './engine.js';
import { sfx, buzz, muteButton } from '../../js/sfx.js';
const $ = (id) => document.getElementById(id); const cv = $('cv'), cx = cv.getContext('2d');
const GC = { sari: '#ffd166', darto: '#7cb8ff', wulan: '#ff9ecb' }, RN = ['Kiri', 'Tengah', 'Kanan'];
const FN = Object.fromEntries(Object.entries(E.FOES).map(([k, f]) => [k, f.name]));
const Q = new URLSearchParams(location.search);
let s = null, sel = null, pick = null, paused = false, floats = [], shake = 0, tick = 0, msgT = 0, W = 0, H = 0, runs = 0, nightMix = 0, began = 0;
const icon = (k, n) => `<span class="k"><i class="${k}"></i>${n > 1 ? '×' + n : ''}</span>`;
const say = (t, sec = 2.4) => { $('msg').textContent = t; msgT = sec; };

// ---------- layar ----------
function bar() {
  const ph = { story: 'Pagi', day: 'Siang', night: 'Malam', won: 'Fajar', lost: 'Malam' }[s.phase];
  $('bar').innerHTML = `<a class="muted small" style="padding:12px 4px" href="../../">←</a><b>Hari ${s.day} · ${ph}</b><span id="rice">Beras ${Math.floor(s.rice)}</span>${s.phase === 'night' ? `<button class="btn sm ghost" data-a="pause" style="width:44px;padding:0" aria-label="Jeda">${paused ? '▶' : 'II'}</button>` : ''}${muteButton()}`;
}
function panel() {
  const p = $('panel');
  if (s.phase === 'day') {
    const f = E.forecast(s); const left = s.actions; const total = E.R.actions - (s.day === 2 && s.stats.choices[1] === 'ya' ? 1 : 0);
    const b = (k, t, sub) => `<button class="tb ${pick === k ? 'on' : ''}" data-a="act" data-v="${k}" ${E.canDo(s, { k }) ? 'disabled' : ''}>${t}<small>${sub}</small></button>`;
    const nextY = E.R.yield[s.plots];
    let extra = '';
    if (pick === 'pagar' || pick === 'obor') extra = `<div class="dots"><span>${pick === 'pagar' ? 'Pagar' : 'Obor'} di jalan mana?</span></div><div class="g3">${E.ROADS.map((r) => `<button class="tb" data-a="road" data-v="${r}" ${E.canDo(s, { k: pick, road: r }) ? 'disabled' : ''}>${RN[r]}</button>`).join('')}</div>`;
    if (pick === 'latih') extra = `<div class="dots"><span>Siapa yang dilatih?</span></div><div class="g3">${Object.keys(E.GUARDS).map((w) => `<button class="tb" data-a="train" data-v="${w}" ${E.canDo(s, { k: 'latih', who: w }) ? 'disabled' : ''}><span style="color:${GC[w]}">${E.GUARDS[w].name}</span><small>tingkat ${s.g[w].lvl + 1} → ${s.g[w].lvl + 2}</small></button>`).join('')}</div>`;
    p.innerHTML = `<table class="fc"><tr><th>Kabar malam</th>${RN.map((n) => `<th>${n}</th>`).join('')}</tr>${f.map((w, i) => `<tr><td>Gelombang ${i + 1}</td>${w.map((o) => `<td>${Object.entries(o).map(([k, n]) => icon(k, n)).join('') || '·'}</td>`).join('')}</tr>`).join('')}</table>
      <div style="text-align:center;font-size:12px;color:#b9bdd0;margin-top:4px">${Object.keys(E.FOES).map((k) => icon(k, 1) + FN[k]).join(' ')}</div>
      <div class="dots"><span>Tindakan tersisa ${Array.from({ length: total }, (_, i) => `<i class="${i < left ? '' : 'off'}"></i>`).join('')}</span><button class="btn sm ghost" style="width:auto" data-a="undo" ${left === total ? 'disabled' : ''}>Ulangi hari</button></div>
      <div class="g2">${b('tanam', 'Tanam', nextY ? `Panen +${nextY} saat fajar` : 'Petak penuh')}${b('latih', 'Latih penjaga', 'Lebih kuat, malam ini lambat')}${b('pagar', 'Pasang pagar', 'Menahan Celeng dan Buto')}${b('obor', 'Pasang obor', 'Makhluk di jalan itu melambat')}</div>
      ${extra}<button class="btn ${left ? '' : 'primary'}" style="margin-top:8px" data-a="night">${left ? 'Lewati sisa, mulai malam' : 'Mulai malam'}</button>`;
  } else if (s.phase === 'night') {
    p.innerHTML = `<div class="g3">${Object.keys(E.GUARDS).map((w) => { const g = s.g[w]; return `<button class="tb ${sel === w ? 'on' : ''}" data-a="guard" data-v="${w}"><span style="color:${GC[w]}">${E.GUARDS[w].name}${g.lvl ? ' ' + '★'.repeat(g.lvl) : ''}</span><small>${g.to !== null ? 'berjalan…' : 'jago ' + FN[E.GUARDS[w].best]}${g.tired ? ' · lelah' : ''}</small></button>`; }).join('')}</div>
      <button class="btn gold" style="margin-top:8px" data-a="bell" ${s.bells ? '' : 'disabled'}>Pukul kentongan: semua makhluk berhenti 3 detik (${s.bells}×)</button>`;
  } else p.innerHTML = '';
}
function overlay() {
  const o = $('ov');
  if (!s || s.phase === 'intro') {
    o.innerHTML = `<div class="ov"><div class="wrap"><div><h1>Ronda Malam</h1><p class="muted small">Versi uji, ±5 menit. Gambar sengaja kotak polos.</p></div>
      <div class="card"><b>Tujuan: jaga beras di lumbung sampai fajar kedua.</b><p class="small" style="margin-top:6px">Siang: pilih 3 tindakan. Malam: pindahkan penjaga ke jalan yang diserang. Beras habis berarti kalah.</p></div>
      <div class="card"><div class="who">${Object.entries(E.GUARDS).map(([k, g]) => `<i style="background:${GC[k]}"></i><span><b>${g.name}</b>, ${g.job}<br><span class="muted">Dua kali lebih kuat melawan ${FN[g.best]}</span></span>`).join('')}</div></div>
      <div class="card small"><b>Mereka datang untuk apa?</b><br>${icon('tuyul', 1)} Tuyul: cepat, mencuri sedikit beras lalu lari. Kejar, berasnya kembali.<br>${icon('celeng', 1)} Celeng: mencuri dan merusak sawah.<br>${icon('buto', 1)} Buto: lambat, sangat kuat, mengambil banyak.</div>
      <button class="btn primary" data-a="start">Mulai</button><a class="muted small center" style="padding:12px" href="../../">← MW Games</a></div></div>`;
  } else if (s.phase === 'story') {
    const t = E.STORIES[s.day];
    o.innerHTML = `<div class="ov"><div class="wrap"><h1>Pagi hari ke-${s.day}</h1>${s.day > 1 ? `<p>Desa selamat malam tadi. Panen <b>+${s.lastHarvest}</b>, beras sekarang <b>${Math.floor(s.rice)}</b>.</p>` : ''}<div class="card"><p>${t.text}</p></div>
      <button class="tb" data-a="ans" data-v="1">${t.yes}<small>${t.yesInfo}</small></button><button class="tb" data-a="ans" data-v="">${t.no}<small>${t.noInfo}</small></button></div></div>`;
  } else if (s.phase === 'won' || s.phase === 'lost') {
    const n = E.stars(s), st = s.stats; const w = s.phase === 'won';
    o.innerHTML = `<div class="ov"><div class="wrap center"><h1>${w ? 'Fajar kedua. Desa selamat!' : 'Lumbung kosong'}</h1><div style="font-size:40px;color:#f5b83d" aria-label="${n} dari 3 bintang">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</div>
      <div class="card"><p>Beras akhir <b>${Math.floor(s.rice)}</b>${w ? ` (termasuk panen ${s.lastHarvest})` : ''}</p><p class="small muted">Dicuri ${Math.round(st.stolen + st.saved)}, direbut kembali ${Math.round(st.saved)} · sawah rusak ${st.trampled} · makhluk dikalahkan ${st.beaten}</p>${n < 3 && w ? `<p class="small">Bintang ${n + 1} butuh ${E.STARS[n]} beras.</p>` : ''}</div>
      <button class="btn primary" data-a="new">Main lagi (malam baru)</button><button class="btn" data-a="same">Ulangi malam yang sama</button><button class="btn ghost" data-a="copy">Salin hasil untuk Claude</button><a class="muted small" style="padding:12px" href="../../">← MW Games</a></div></div>`;
  } else o.innerHTML = '';
}
const report = () => { const m = Math.round((Date.now() - began) / 1000); return `Ronda Malam uji · main ke-${runs} · ${s.phase === 'won' ? 'menang' : 'kalah hari ' + s.day} · bintang ${E.stars(s)} · beras ${Math.floor(s.rice)} · lama ${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} · cerita ${s.stats.choices.join('/')} · tindakan ${s.done.map((d) => d.d + ':' + d.k + (d.road !== undefined ? '-' + RN[d.road] : d.who ? '-' + d.who : '')).join(', ')} · pindah ${s.stats.moves} · dicuri ${Math.round(s.stats.stolen + s.stats.saved)}, kembali ${Math.round(s.stats.saved)} · kode ${s.seed}`; };
function all() { bar(); panel(); overlay(); }
function start(seed) { s = E.newGame(seed); sel = pick = null; paused = false; floats = []; runs++; began = Date.now(); say(''); all(); sfx('morning'); }

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; const v = el.dataset.v; let err = null;
  switch (el.dataset.a) {
    case 'start': case 'new': start(+Q.get('kode') || (Date.now() % 1e6)); return;
    case 'same': start(s.seed); return;
    case 'ans': E.answer(s, !!v); say(''); break;
    case 'act': if (v === 'tanam') { err = E.act(s, { k: 'tanam' }); pick = null; if (!err) sfx('rice'); } else pick = pick === v ? null : v; break;
    case 'road': err = E.act(s, { k: pick, road: +v }); if (!err) sfx(pick === 'pagar' ? 'build' : 'place'); pick = null; break;
    case 'train': err = E.act(s, { k: 'latih', who: v }); if (!err) sfx('slash'); pick = null; break;
    case 'undo': E.undoDay(s); pick = null; break;
    case 'night': E.startNight(s); pick = null; sel = null; sfx('night'); say('Ketuk penjaga, lalu ketuk jalan tujuannya.', 5); break;
    case 'guard': choose(v); break;
    case 'bell': if (E.bell(s)) { sfx('gong'); buzz(60); } break;
    case 'pause': paused = !paused; say(paused ? 'Dijeda' : '', 1e9); if (!paused) say(''); break;
    case 'copy': navigator.clipboard?.writeText(report()).then(() => { el.textContent = 'Tersalin. Tempel di obrolan.'; }).catch(() => { el.outerHTML = `<textarea readonly style="width:100%;height:110px">${report()}</textarea>`; }); return;
    default: return;
  }
  if (err) { say(err); sfx('bad'); } all();
});
function choose(w) { if (s.g[w].to !== null) { say(`${E.GUARDS[w].name} sedang berjalan.`); return; } sel = sel === w ? null : w; if (sel) say('Ketuk jalan tujuan.', 4); }

// ---------- peta ----------
function fit() { const r = $('map').getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } cx.setTransform(d, 0, 0, d, 0, 0); }
const P = (r, y) => { const x0 = W * [0.14, 0.5, 0.86][r], x1 = W * (0.5 + (r - 1) * 0.13), y0 = 14, y1 = H * 0.8; return [x0 + (x1 - x0) * y, y0 + (y1 - y0) * y]; };
const gy = (w) => ({ sari: 0.76, darto: 0.67, wulan: 0.88 })[w];
function gpos(w) { const g = s.g[w], y = gy(w), off = { sari: -15, darto: 0, wulan: 15 }[w]; const a = P(g.road, y); if (g.to === null) return [a[0] + off, a[1]]; const b = P(g.to, y), c = [W / 2, H * 0.84], t = 1 - g.left / g.total, u = 1 - t; return [0, 1].map((i) => u * u * a[i] + 2 * u * t * c[i] + t * t * b[i] + (i ? 0 : off)); }
cv.addEventListener('pointerdown', (e) => {
  if (!s || s.phase !== 'night' || paused) return; const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  for (const w in s.g) { const q = gpos(w); if (sel !== w && Math.hypot(q[0] - x, q[1] - y) < 22 && !(sel && s.g[w].road !== s.g[sel].road)) { choose(w); panel(); return; } }
  if (!sel) { say('Ketuk dulu penjaganya.'); return; }
  const near = E.ROADS.map((rd) => { const a = P(rd, 0), b = P(rd, 1); const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2))); return [Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y), rd]; }).sort((a, b) => a[0] - b[0])[0][1];
  if (E.move(s, sel, near)) { sfx('move'); say(''); } sel = null; panel();
});
const circ = (x, y, r, c) => { cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); };
const text = (t, x, y, c = '#fff', f = '700 12px system-ui') => { cx.font = f; cx.textAlign = 'center'; cx.lineWidth = 3; cx.strokeStyle = '#000a'; cx.strokeText(t, x, y); cx.fillStyle = c; cx.fillText(t, x, y); };
function foeShape(k, x, y, z = 1) {
  if (k === 'tuyul') { circ(x, y, 9 * z, '#7fe0b2'); circ(x - 3 * z, y - z, 1.8 * z, '#123'); circ(x + 3 * z, y - z, 1.8 * z, '#123'); }
  else if (k === 'celeng') { cx.fillStyle = '#b48a5f'; cx.beginPath(); cx.roundRect(x - 13 * z, y - 9 * z, 26 * z, 18 * z, 6 * z); cx.fill(); cx.fillStyle = '#fff'; cx.fillRect(x - 7 * z, y + 5 * z, 3 * z, 6 * z); cx.fillRect(x + 4 * z, y + 5 * z, 3 * z, 6 * z); }
  else { circ(x, y, 19 * z, '#e5484d'); circ(x - 6 * z, y - 3 * z, 3.4 * z, '#fff'); circ(x + 6 * z, y - 3 * z, 3.4 * z, '#fff'); cx.fillStyle = '#fff'; cx.fillRect(x - 8 * z, y + 6 * z, 4 * z, 7 * z); cx.fillRect(x + 4 * z, y + 6 * z, 4 * z, 7 * z); }
}
function draw(dt) {
  if (!s) return; fit(); const night = s.phase === 'night' || s.phase === 'lost'; nightMix += ((night ? 1 : 0) - nightMix) * Math.min(1, dt * 3); const n = nightMix;
  const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * n)).join(',')})`;
  cx.save(); if (shake > 0) { shake -= dt; cx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6); }
  cx.fillStyle = mix([120, 170, 90], [32, 48, 66]); cx.fillRect(-10, -10, W + 20, H + 20); cx.lineCap = 'round';
  for (const r of E.ROADS) { const a = P(r, -0.05), b = P(r, 1); cx.lineWidth = 40; cx.strokeStyle = sel && s.g[sel].road !== r ? '#c9a24a' : mix([200, 165, 115], [105, 84, 62]); cx.beginPath(); cx.moveTo(...a); cx.lineTo(...b); cx.stroke();
    if (s.torch[r]) for (const y of [0.35, 0.65]) { const q = P(r, y); for (const d of [-27, 27]) { circ(q[0] + d, q[1], 9 + Math.sin(tick * 9 + d) * 1.5, '#ff9f1c66'); circ(q[0] + d, q[1], 4, '#ffd166'); } }
    if (s.fence[r] > 0) { const q = P(r, 0.54), f = s.fence[r] / E.R.fenceHp; cx.fillStyle = '#8f5f2f'; for (let i = 0; i < 5; i++) if (i / 5 < f) cx.fillRect(q[0] - 22 + i * 9, q[1] - 9, 7, 18); } }
  // sawah
  const pw = Math.min(46, W * 0.12); for (let i = 0; i < E.PLOTS; i++) { const x = i < 2 ? 10 + i * (pw + 5) : W - 10 - pw - (i - 2) * (pw + 5), y = H * 0.86; cx.fillStyle = i < s.plots ? '#f0c44c' : '#5b4636'; cx.fillRect(x, y, pw, H * 0.1); if (i < s.plots) text('+' + E.R.yield[i], x + pw / 2, y + H * 0.05 + 4); }
  const lx = W / 2, ly = H * 0.88, lw = 58, lh = Math.min(48, H * 0.13); cx.fillStyle = '#ba7517'; cx.fillRect(lx - lw / 2, ly - lh / 2, lw, lh); cx.fillStyle = '#7a2e18'; cx.beginPath(); cx.moveTo(lx - lw / 2 - 8, ly - lh / 2); cx.lineTo(lx, ly - lh / 2 - 20); cx.lineTo(lx + lw / 2 + 8, ly - lh / 2); cx.fill(); text(String(Math.floor(s.rice)), lx, ly + 6, '#ffe27a', '800 17px system-ui');
  if (!night) E.ROADS.forEach((r) => { const q = P(r, 0.16); text(RN[r], q[0], q[1], '#fff', '700 13px system-ui'); });
  if (night) {
    const w = E.WAVES.findIndex((t) => t > s.t); if (w >= 0) { const f = E.forecast(s)[w]; E.ROADS.forEach((r) => { const q = P(r, 0.05); let x = q[0] - (Object.keys(f[r]).length - 1) * 15; for (const [k, c] of Object.entries(f[r])) { cx.globalAlpha = 0.6; foeShape(k, x, q[1], 0.62); cx.globalAlpha = 1; if (c > 1) text('×' + c, x + 11, q[1] + 12); x += 30; } }); text(`gelombang ${w + 1}: ${Math.max(0, Math.ceil(E.WAVES[w] - s.t))} dtk`, W / 2, H * 0.17, '#cfd6ee'); }
    const at = {};
    for (const f of [...s.foes].sort((a, b) => a.y - b.y)) { const q = P(f.road, f.y); const key = f.road + ':' + Math.round(f.y * 14); at[key] = (at[key] || 0) + 1; f.dx = (at[key] - 1) * 14 * (at[key] % 2 ? 1 : -1); const x = q[0] + f.dx, y = q[1]; f.px = x; f.py = y; foeShape(f.k, x, y); if (f.bag >= 1) { circ(x + 9, y - 9, 7, '#f5b83d'); } if (s.frozen > 0) { cx.strokeStyle = '#9fd8ff'; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, y, f.k === 'buto' ? 23 : 15, 0, 7); cx.stroke(); }
      const m = E.FOES[f.k].hp, bw = f.k === 'buto' ? 40 : 24; if (f.hp < m) { const by = y - (f.k === 'buto' ? 27 : 17); cx.fillStyle = '#000a'; cx.fillRect(x - bw / 2 - 1, by - 1, bw + 2, 6); cx.fillStyle = '#ff6b5f'; cx.fillRect(x - bw / 2, by, bw * Math.max(0, f.hp / m), 4); } }
  }
  for (const w in s.g) { const g = s.g[w], q = gpos(w); const f = g.hit && s.foes.find((x) => x.id === g.hit);
    if (f && night) { const good = E.GUARDS[w].best === f.k; cx.strokeStyle = good ? '#ffd84d' : '#ffffff88'; cx.lineWidth = good ? 3 : 1.5; if (w === 'wulan') { const t = (tick * 2.2) % 1; circ(q[0] + (f.px - q[0]) * t, q[1] + (f.py - q[1]) * t, good ? 4 : 3, cx.strokeStyle); } else { const a = tick * 9 + (w === 'sari' ? 0 : 2); cx.beginPath(); cx.arc((q[0] + f.px) / 2, (q[1] + f.py) / 2, 13, a, a + 2); cx.stroke(); } if (good && (tick * 2 | 0) % 2) text('×2', q[0] + 18, q[1] - 12, '#ffd84d'); }
    if (sel === w) circ(q[0], q[1], 19 + Math.sin(tick * 7) * 2, '#f5b83d77'); cx.fillStyle = '#12131a'; cx.beginPath(); cx.arc(q[0], q[1], 14, 0, 7); cx.fill(); circ(q[0], q[1], 12, GC[w]); cx.font = '800 14px system-ui'; cx.textAlign = 'center'; cx.fillStyle = '#12131a'; cx.fillText(E.GUARDS[w].name.split(' ')[1][0], q[0], q[1] + 5); if (g.tired && night) text('lelah', q[0], q[1] + 26, '#ffb3a7'); }
  for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t += dt; if (f.t > 1.3) { floats.splice(i, 1); continue; } cx.globalAlpha = 1 - f.t / 1.3; text(f.s, f.x, f.y - f.t * 28, f.c, '800 15px system-ui'); cx.globalAlpha = 1; }
  cx.restore();
}
const SEEN = {};
function events() {
  for (const e of s.ev) {
    if (e.k === 'spawn') { sfx(e.f === 'buto' ? 'oni' : e.f === 'celeng' ? 'horn' : 'draw', 0.8, 0.4); if (!SEEN[e.f]) { SEEN[e.f] = 1; say({ tuyul: 'Tuyul datang! Bu Sari paling cepat menangkapnya.', celeng: 'Celeng datang! Mbah Wulan jago memanahnya.', buto: 'Buto datang! Pak Darto bisa menahannya.' }[e.f], 4); } }
    else if (e.k === 'beat') { const q = P(e.road, e.y); sfx('poof'); floats.push({ s: e.bag >= 1 ? `+${Math.round(e.bag)} kembali!` : 'kalah!', x: q[0], y: q[1] - 14, c: e.bag >= 1 ? '#ffe27a' : '#fff', t: 0 }); if (e.bag >= 1) sfx('coin'); }
    else if (e.k === 'steal') { sfx('smash'); buzz(70); shake = 0.25; floats.push({ s: `-${Math.round(e.bag)} beras${e.tr ? ', sawah rusak' : ''}`, x: W / 2, y: H * 0.74, c: '#ff8a80', t: 0 }); const r = $('rice'); r?.classList.add('hit'); setTimeout(() => $('rice')?.classList.remove('hit'), 500); }
    else if (e.k === 'fence') { sfx('break'); say('Pagar jebol!'); } else if (e.k === 'arrive') { sfx('place', 0.5); panel(); }
    else if (e.k === 'dawn') { sfx('morning'); sel = null; say(''); all(); } else if (e.k === 'won') { sfx('win'); all(); } else if (e.k === 'lost') { sfx('lose'); all(); }
  }
  s.ev.length = 0;
}
let lastT = 0, lastRice = -1, lock = null;
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000 || 0); lastT = now; tick += dt;
  if (s) { if (s.phase === 'night' && !paused) { E.step(s, dt); } if (s.ev.length) events(); const r = Math.floor(s.rice); if (r !== lastRice) { lastRice = r; const el = $('rice'); if (el) el.textContent = 'Beras ' + r; } if (msgT > 0 && msgT < 1e8) { msgT -= dt; if (msgT <= 0) $('msg').textContent = ''; } draw(dt); }
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && s?.phase === 'night' && !paused) { paused = true; say('Dijeda. Tekan ▶ untuk lanjut.', 1e9); bar(); } });
setInterval(async () => { try { if (s?.phase === 'night' && !paused && !lock && !document.hidden) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => { lock = null; }); } } catch { /* tidak didukung */ } }, 3000);
overlay(); requestAnimationFrame(frame);
window.__rm = { E, get s() { return s; }, all, report };
