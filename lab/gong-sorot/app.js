// Halaman uji sorot lentera. Memuat game yang sebenarnya (../silent-gong, tidak diubah) lalu menambahkan berkas cahaya di atasnya.
import { Berkas, Kerucut } from './sorot.js';
const $ = (q) => document.querySelector(q), tidur = (ms) => new Promise((r) => setTimeout(r, ms)), TEMPAT = UJI.sel ? 'Sel bawah tanah' : 'Dermaga malam';
const muat = document.createElement('div'); muat.id = 'sh'; muat.className = 'ada'; const kotak = document.createElement('div'); muat.append(kotak); const buka = (h) => { kotak.innerHTML = h; muat.classList.add('ada'); }, tutup = () => muat.classList.remove('ada');
buka(`<h2>Menyiapkan ${TEMPAT.toLowerCase()}…</h2><p>Adegan sebelum menyusup dilewati otomatis.</p>`); $('#ui').append(muat);
const bar = document.createElement('div'); bar.id = 'sr'; bar.className = 'sembunyi'; bar.innerHTML = `<div class="g"><button id="s0" aria-pressed="false">Tanpa</button><button id="s1" aria-pressed="true">Dengan</button></div><div id="sf" aria-label="fps">–</div><button id="su">Ukur fps</button><button id="sm">Hemat 0</button><button id="st">${UJI.sel ? 'Ke dermaga' : 'Ke sel'}</button>`; $('#ui').append(bar);

// Nomor versi modul dibaca dari game utama supaya halaman ini memakai modul yang sama persis.
window.__versi = (await (await fetch('app.js?v=18')).text()).match(/dunia\.js\?v=(\d+)/)[1];
const S = await import('../silent-gong/susup.js?v=' + window.__versi);
while (!window.__sg || $('#muat')) await tidur(80);
await import('./pemain.js');
while (!window.__sg || $('#muat') || !window.__cari || !window.__D) await tidur(80);
const g = window.__sg, M3 = g.M3, R = M3.R, asliR = R.render; g.henti(); R.render = () => {}; window.__bot.misi = true; $('[data-m=lanjut]').click();
{ const t0 = performance.now(); for (;;) { if (g.V.kawal && g.pendengar.jalan) break; await window.__main(6, 0.05); await tidur(0); if (performance.now() - t0 > 60000) { buka('<h2>Gagal menyiapkan adegan</h2><p>Muat ulang halamannya, lalu kabari saya bila terulang.</p>'); throw new Error('siapkan'); } } }
g.R.P = []; R.render = asliR; g.terus(); tutup();

// ---------- efek ----------
let mau = true, B = [], K = [], kawal = null, t = 0; const aktif = () => mau && M3.HEMAT.n < 2; // mode hemat tingkat 2 ke atas: mati sendiri
if (UJI.sel) for (const p of (await (await fetch('../silent-gong/img/lampu_sel.json')).json()).filter((q) => q[1] > 1.8)) K.push(new Kerucut(g.S, p)); K.forEach((k) => M3.TANPA.push(k.m)); // TANPA = tidak ikut digambar di pantulan
const pasang = () => { for (const b of B) { for (const o of [b.m, b.d]) { const i = M3.TANPA.indexOf(o); if (i >= 0) M3.TANPA.splice(i, 1); } b.buang(); } kawal = g.V.kawal; B = (kawal || []).map(() => new Berkas(g.S, S.sinar, { sudut: S.SUDUT, jangkau: S.JANGKAU, terang: UJI.sel ? 0.26 : 0.36 })); for (const b of B) M3.TANPA.push(b.m, b.d); };
const tik = (dt) => { t += dt; if (g.V.kawal !== kawal) pasang(); const v = aktif(); B.forEach((b, i) => { b.tampak(v); if (v) b.tik(kawal[i].p, kawal[i].l.position, t, dt, M3.R.domElement.height); }); K.forEach((k) => { k.tampak(v); if (v) k.tik(t); }); };
const kirim = R.render.bind(R); R.render = (a, b) => { if (a === g.S && b === g.P.kam) tikKini(); kirim(a, b); }; let lalu = performance.now(); const tikKini = () => { const w = performance.now(); if (w - lalu > 4) { tik(Math.min(0.05, (w - lalu) / 1000)); lalu = w; } };
window.__sorot = { set: (v) => { mau = v; tanda(); }, tik, aktif, B: () => B, K };

// ---------- tombol dan ukuran ----------
const tanda = () => { $('#s0').setAttribute('aria-pressed', !mau); $('#s1').setAttribute('aria-pressed', mau); $('#s1').textContent = mau && !aktif() ? 'Mati sendiri' : 'Dengan'; $('#sm').textContent = 'Hemat ' + M3.HEMAT.n; };
$('#s0').onclick = () => { mau = false; tanda(); }; $('#s1').onclick = () => { mau = true; tanda(); }; $('#sm').onclick = () => { M3.HEMAT.n = (M3.HEMAT.n + 1) % 4; tanda(); }; $('#st').onclick = () => { location.search = UJI.sel ? '?tempat=dermaga' : '?tempat=sel'; };
let hit = 0, wk = performance.now(); const catat = { n: 0, t: 0, min: 999, sn: 0, st: 0 }; let akhir = performance.now(); (function putar(w) { requestAnimationFrame(putar); const d = w - akhir; akhir = w; hit++; if (d < 3000 && d > 0) { catat.n++; catat.t += d; catat.sn++; catat.st += d; if (catat.st > 1000) { catat.min = Math.min(catat.min, catat.sn / catat.st * 1000); catat.sn = catat.st = 0; } } if (w - wk > 500) { $('#sf').textContent = Math.round(hit / (w - wk) * 1000) + ' fps'; hit = 0; wk = w; tanda(); const j = g.pendengar.jalan && !g.R.sibuk && !$('#kata').classList.contains('ada') && !$('#lembar').classList.contains('ada'); bar.classList.toggle('sembunyi', !j && !sibuk); if (!sibuk && (UJI.sel ? g.J().kunciK : g.J().dermaga) && !selesai) { selesai = true; g.henti(); buka(`<h2>Selesai</h2><p>Bagian menyusup di ${TEMPAT.toLowerCase()} sudah lewat.</p><div class="b"><button class="u" id="z1">Main lagi</button><button id="z2">${UJI.sel ? 'Ke dermaga' : 'Ke sel'}</button></div>`); $('#z1').onclick = () => location.reload(); $('#z2').onclick = $('#st').onclick; } } })(akhir); let sibuk = false, selesai = false;
const KH = 'uji_sorot_hasil', hasil = () => { try { return JSON.parse(UJI.baca(KH)) || {}; } catch { return {}; } }, f1 = (v) => Number.isFinite(v) && v < 999 ? v.toFixed(1).replace('.', ',') : '–';
const gl = R.getContext(), px = new Uint8Array(4); const satu = () => { const a = performance.now(); g.bingkai(0.016); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - a; };
const tengah = (L) => [...L].sort((a, b) => a - b)[L.length >> 1];
async function ukur() {
  sibuk = true; const lama = mau, H = { tanpa: { n: 0, t: 0, min: 999 }, dengan: { n: 0, t: 0, min: 999 } }, h0 = M3.HEMAT.n; const su = $('#su');
  for (let i = 0; i < 4; i++) { mau = i % 2 === 1; tanda(); await tidur(900); Object.assign(catat, { n: 0, t: 0, min: 999, sn: 0, st: 0 }); for (let d = 7; d > 0; d--) { su.textContent = `${i + 1}/4 · ${d}`; await tidur(1000); } const q = H[mau ? 'dengan' : 'tanpa']; q.n += catat.n; q.t += catat.t; q.min = Math.min(q.min, catat.min); }
  su.textContent = 'Menghitung…'; await tidur(60); g.henti(); await tidur(60); const W = { tanpa: [], dengan: [] }; for (let k = 0; k < 6; k++) for (const n of ['tanpa', 'dengan']) { mau = n === 'dengan'; tik(0.016); satu(); satu(); for (let i = 0; i < 6; i++) { tik(0.016); W[n].push(satu()); } await tidur(0); } g.terus();
  mau = lama; const c = R.domElement, r = { layar: `${innerWidth}x${innerHeight}`, gambar: `${c.width}x${c.height}`, hemat: h0 + (M3.HEMAT.n !== h0 ? '→' + M3.HEMAT.n : ''), a: [H.tanpa.n / H.tanpa.t * 1000, H.tanpa.min, tengah(W.tanpa)], b: [H.dengan.n / H.dengan.t * 1000, H.dengan.min, tengah(W.dengan)], mati: M3.HEMAT.n >= 2 }; const S0 = hasil(); S0[TEMPAT] = r; UJI.tulis(KH, JSON.stringify(S0)); su.textContent = 'Ukur fps'; sibuk = false; tanda(); lihat();
}
function lihat() {
  const H = hasil(), n = Object.keys(H), T = n.map((k) => { const r = H[k]; return `${k} | layar ${r.layar} gambar ${r.gambar} hemat ${r.hemat} | tanpa: ${f1(r.a[0])} fps (terendah ${f1(r.a[1])}), ${f1(r.a[2])} ms | dengan: ${f1(r.b[0])} fps (terendah ${f1(r.b[1])}), ${f1(r.b[2])} ms${r.mati ? ' | efek mati otomatis' : ''}`; }).join('\n');
  buka(`<h2>Hasil ukur di HP ini</h2>${n.map((k) => { const r = H[k]; return `<table><tr><th>${k}</th><th>Tanpa</th><th>Dengan</th></tr><tr><td>fps rata-rata</td><td>${f1(r.a[0])}</td><td>${f1(r.b[0])}</td></tr><tr><td>fps terendah</td><td>${f1(r.a[1])}</td><td>${f1(r.b[1])}</td></tr><tr><td>Waktu per gambar</td><td>${f1(r.a[2])} ms</td><td>${f1(r.b[2])} ms</td></tr></table><p>Mode hemat ${r.hemat}${r.mati ? ', jadi efeknya mati otomatis selama diukur' : ''}.</p>`; }).join('')}${n.length < 2 ? `<p>Belum diukur: ${UJI.sel ? 'dermaga malam' : 'sel bawah tanah'}.</p>` : ''}<div class="b"><button class="u" id="z3">Salin laporan</button><button id="z4">Tutup</button></div><p id="z5" aria-live="polite"></p>`);
  $('#z3').onclick = async () => { try { await navigator.clipboard.writeText('Uji sorot lentera\n' + T); $('#z5').textContent = 'Tersalin. Tempel di chat.'; } catch { $('#z5').textContent = T; } }; $('#z4').onclick = tutup;
}
$('#su').onclick = () => { if (!sibuk) ukur(); }; tanda();
