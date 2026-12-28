// Dua cara main yang dipakai di beberapa bab: berlari di atap kota (aturan: kejar.js) dan "tahan dan lepas" (aturan: intai.js).
import * as G from './app.js?v=16';
import * as KJ from './kejar.js?v=16';
import * as IT from './intai.js?v=16';
import { aturLintas } from './dunia.js?v=16';
import { T, panahBaru } from './mesin.js?v=16'; import { B } from '../juragan-3d/bahasa.js?v=16';
const $ = (q) => document.querySelector(q);
// menjalankan f(dt) tiap bingkai sampai f mengembalikan nilai
export const tiapBingkai = (f) => new Promise((r) => { let l = G.jamKini(); const k = { t: 0, d: 1e9, r: () => {}, f: () => { const j = G.jamKini(), dt = Math.min(0.05, j - l); l = j; if (dt <= 0) return; const h = f(dt); if (h) { k.f = null; k.t = 1; k.d = 1e-9; r(h); } } }; G.an.push(k); });

// ---------- tahan dan lepas ----------
// saat(s, dt) = menggerakkan tokoh sesuai keadaan; mengembalikan 'berhasil' atau 'ketahuan'
export async function tahanLepas({ mode = 'ambil', judul, ket, tombol, lama, kali, bebas, lihat, bantu = 0, saat }) {
  const s = IT.baru({ mode, lama, kali, bebas, lihat, sulit: G.J.sulit, biji: (Math.random() * 4e9) >>> 0 }), e = $('#genggam'), u = e.querySelector('u'), bar = e.querySelector('.gm i'), lk = e.querySelectorAll('circle')[1], b = e.querySelector('.gk b'), sp = e.querySelector('.gk span'), nafas = mode === 'napas'; if (bantu) s.lama *= Math.max(0.6, 1 - 0.15 * bantu);
  b.textContent = judul; sp.textContent = ket; e.className = 'ada ' + mode; G.V.intai = s; let fase = ''; G.pendengar.turun = () => { s.pegang = true; }; G.pendengar.lepas = () => { s.pegang = false; };
  const TL = nafas ? { bebas: B('Bernapas', 'Breathe'), tanda: B('Siap…', 'Ready…'), lihat: B('TAHAN', 'HOLD') } : { bebas: tombol || B('Tahan', 'Hold'), tanda: B('Lepas!', 'Let go!'), lihat: B('Diam', 'Still') };
  const h = await tiapBingkai((dt) => { IT.langkah(s, dt); for (const k of s.kejadian) { if (k === 'tanda') G.bunyi('tarik'); if (k === 'terengah') G.bunyi('ayun'); } if (s.fase !== fase) { fase = s.fase; u.textContent = TL[fase]; e.classList.toggle('tanda', fase === 'tanda'); e.classList.toggle('lihat', fase === 'lihat'); } e.classList.toggle('pegang', s.pegang); bar.style.width = (nafas ? s.udara : s.maju) * 100 + '%'; lk.style.strokeDashoffset = 276.5 * (1 - Math.min(1, s.curiga)); saat?.(s, dt); return s.selesai; });
  G.pendengar.turun = G.pendengar.lepas = null; G.V.intai = null; e.className = ''; return h;
}

// ---------- kejar-kejaran di atap ----------
// babak = nama di kejar.js; pengejar = Sosok yang ikut berlari di belakang (boleh kosong); sela(i) = adegan di antara babak; tertangkap() = adegan saat gagal
export async function kejar({ babak, pengejar = null, warna = '#ff7a5a', sela, tertangkap, judul }) {
  const J = G.J, P = KJ.susun(babak), f = G.AKTOR.finn, p = f.akar.position; aturLintas((x) => KJ.tinggiDi(P, x)); G.M3.susunGenting(P.rumah, P.ujung); let yk = 0, gagal = 0; const pn = panahBaru(); pn.visible = false; G.S0.add(pn); const cc = new T.Mesh(new T.RingGeometry(0.30, 0.44, 30).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(warna).multiplyScalar(1.6), transparent: true, opacity: 0, depthWrite: false })); cc.renderOrder = 6; G.S0.add(cc);
  const kam = (x, y, langsung) => G.kamera([x + 2.5, y + 0.55, 0], [x + 1.7, y + 2.05, 9.4], 9, langsung), kejarX = (s) => s.x - 3.2 - 1.75 * s.jarak;
  const pasang = (x) => { const y = KJ.tinggiDi(P, x); yk = y; f.taruh(x, 0, Math.PI / 2); p.y = f.tnh = y; f.pose({}); f.ek = 'tekad'; f.jt = 0; if (pengejar) { const xk = Math.max(0.4, x - 8); pengejar.taruh(xk, -0.05, Math.PI / 2); pengejar.akar.visible = xk < x - 2.5; } kam(x, y, true); };
  for (let i = 0; i < babak.length; i++) {
    pasang(P.pos[i] + 1.2); if (i === 0) await G.gelap(false); else if (gagal) await G.gelap(false); if (i || gagal) await G.jeda(0.2);
    const s = KJ.baru(P, J.sulit, i, gagal); G.V.kejar = s; G.MS.putar('kejar'); G.pendengar.turun = () => KJ.tekan(s); G.pendengar.lepas = () => KJ.lepas(s); let hati = -1, injak = f.injak || 0, xl = p.x; if (pengejar) pengejar.akar.visible = true;
    const h = await tiapBingkai((dt) => { KJ.langkah(s, dt);
      for (const k of s.kejadian) { if (k === 'lompat') { G.bunyi('ayun'); f.pose({ nama: 'melayang' }, 22); } else if (k === 'tepat') { G.bunyi('tepat', 1 + s.tepat % 5); G.tanda('angka kata', B('TEPAT', 'PERFECT'), () => [p.x, p.y + 2.0, 0], 0.6); } else if (k === 'mendarat') { G.bunyi('langkah'); f.pose({}, 26); G.percikan(p.x, s.y + 0.05, 0, 9, '#b9ab94', 1.4); } else if (k === 'tersandung' || k === 'kenaPanah') { G.bunyi('luka'); G.goyang(0.2); f.kena('a'); f.ek = 'sakit'; G.percikan(p.x, s.y + 0.4, 0, 12, '#ffcf9a', 2); } else if (k === 'gantung') { G.bunyi('luka'); G.goyang(0.22); f.pose({ ax: -2.95, bx: -2.95, az: 0.15, bz: 0.15, k: 0.4 }, 30); f.ek = 'takut'; } else if (k === 'naik') { f.pose({}, 20); f.ek = 'tekad'; } else if (k === 'panah') G.bunyi('tarik'); else if (k === 'meleset') { G.bunyi('panah'); G.percikan(p.x + 1, s.y + 0.1, 0, 5, '#cbbfa6', 1); } }
      if (s.jarak !== hati) { hati = s.jarak; G.tulisTujuan(judul, B('Jarak dari pengejar ', 'Lead over your pursuer ') + '●'.repeat(Math.max(0, s.jarak)) + '○'.repeat(Math.max(0, (s.sulit ? 2 : 3) + Math.min(2, gagal) - s.jarak))); }
      p.x = s.x - (s.gantung > 0 ? 0.30 : 0); p.y = s.y - (s.gantung > 0 ? 1.55 * Math.min(1, s.gantung / 0.35) : 0); p.z = 0; f.tnh = s.napak ? s.y : p.y; f.arah = f.arahT = Math.PI / 2; f.jt = s.napak ? 1 : 0; if (!s.napak && !s.gantung && s.vy < -1.5 && !s.jatuh) { s.jatuh = 1; f.pose({ nama: 'jatuh' }, 12); } if (s.napak) s.jatuh = 0; if (s.kebal <= 0 && s.napak && f.ek === 'sakit') f.ek = 'tekad'; if ((f.injak || 0) !== injak) { injak = f.injak || 0; if (s.napak) G.bunyi('langkah'); }
      const a = s.panah.find((q) => q.t !== null && !q.usai); if (a) { const y = KJ.tinggiDi(P, a.x), t = 1 - a.t / KJ.PERINGATAN; cc.position.set(a.x, y + 0.05, 0); cc.material.opacity = 0.35 + 0.6 * t; cc.scale.setScalar(1.8 - 0.8 * t); pn.visible = a.t < 0.32; if (pn.visible) { const u = 1 - a.t / 0.32; pn.position.set(a.x - 8.5 + 9.5 * u, y + 0.25 + 0.8 * (1 - u), 0.02); pn.rotation.set(0.08, Math.PI / 2, 0, 'YXZ'); } } else { cc.material.opacity = Math.max(0, cc.material.opacity - dt * 5); if (pn.visible) { pn.position.x += dt * 26; if (pn.position.x > p.x + 9) pn.visible = false; } }
      if (pengejar) { const q = pengejar.akar.position, tj = kejarX(s), x0 = q.x; q.x += (tj - q.x) * Math.min(1, dt * 1.8) + (p.x - xl); q.x = Math.min(q.x, p.x - 1.6); const L = KJ.lantai(P, q.x), y1 = KJ.tinggiDi(P, q.x); let y = y1; if (!L) { const a1 = [...P.pijak].reverse().find((z) => z[1] < q.x), b1 = P.pijak.find((z) => z[0] > q.x); if (a1 && b1) { const u = (q.x - a1[1]) / (b1[0] - a1[1]); y = a1[2] + (b1[2] - a1[2]) * u + 1.25 * 4 * u * (1 - u) * 0.8; } } const c = P.halang.find((z) => q.x > z[0] - 0.9 && q.x < z[1] + 0.9); if (c) { const u = (q.x - c[0] + 0.9) / (c[1] - c[0] + 1.8); y = Math.max(y, y1 + 3.2 * u * (1 - u)); } q.y = pengejar.tnh = y; const udara = y > y1 + 0.12 || !L; if (udara !== pengejar.ud) { pengejar.ud = udara; pengejar.pose(udara ? { nama: 'melayang' } : {}, 18); } pengejar.jt = udara ? 0 : 1; pengejar.arah = pengejar.arahT = Math.PI / 2; void x0; }
      xl = p.x; yk += (KJ.tinggiDi(P, p.x + 1) - yk) * Math.min(1, dt * 4); kam(p.x, yk); return s.selesai; });
    G.pendengar.turun = G.pendengar.lepas = null; G.V.kejar = null; f.jt = 0; if (pengejar) pengejar.jt = 0; cc.material.opacity = 0; pn.visible = false; G.tulisTujuan(''); J.atapT = (J.atapT || 0) + s.tepat;
    if (h === 'tertangkap') { gagal++; J.atapG = (J.atapG || 0) + 1; { const d = KJ.lantai(P, p.x) || P.pijak.find((q) => q[0] > p.x) || P.pijak.at(-1), x = Math.max(d[0] + 2.8, Math.min(d[1] - 0.5, p.x)); f.taruh(x, 0, -1.4); p.y = f.tnh = d[2]; } /* kalau tertangkap saat bergelantung, adegannya tetap di atas genting */ f.pose({ hx: -0.15, ax: -0.9, bx: -0.9 }, 18); f.ek = 'takut'; await tertangkap?.(gagal); await G.gelap(true); f.pose({}); i--; continue; }
    gagal = 0; p.y = f.tnh = KJ.tinggiDi(P, p.x); f.pose({ nama: 'lelah' }, 10); f.ek = 'lelah'; if (i < babak.length - 1) { await sela?.(i); f.pose({}); }
  }
  G.S0.remove(pn, cc); if (pengejar) pengejar.ud = undefined; return P;
}
