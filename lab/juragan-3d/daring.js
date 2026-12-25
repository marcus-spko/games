// Ruang online Juragan Klinik 3D: memakai ruang (rooms) MW Games yang sudah ada di Firebase. HP pembuat ruang menjadi wasit; bila ia hilang > 30 detik, HP lain otomatis menggantikan.
import { B } from './bahasa.js?v=6'; import qrcode from '../../js/qrcode.mjs';
const GAME = 'jk3', HARI = 86400000, TS = { '.sv': 'timestamp' }, HRF = 'ABCDEFGHJKLMNPRSTUVWXYZ';
export const D = { db: null, me: '', kode: '', meta: null, settings: null, game: null, players: null, acts: null, tersambung: true };
let lepas = [], lepasActs = null, ubah = () => {}, dt = 0, coba = 0; const R = (p = '') => `rooms/${D.kode}${p ? '/' + p : ''}`;
export const saatUbah = (f) => { ubah = f; };
export const tuan = () => !!D.kode && D.meta?.host === D.me;
export async function sambung() { if (D.db) return; const m = await import('../../js/db.js'); D.db = await m.connect(); D.me = D.db.uid; D.db.onConnection((v) => { D.tersambung = v; if (D.kode) ubah(); }); }
const basi = (m) => !m || D.db.now() - (m.createdAt || 0) > HARI;
export async function buatRuang(nama, set) {
  await sambung(); let c = ''; for (let i = 0; i < 10 && !c; i++) { const x = Array.from({ length: 4 }, () => HRF[Math.floor(Math.random() * HRF.length)]).join(''); if (basi(await D.db.get(`rooms/${x}/meta`))) c = x; }
  if (!c) throw new Error(B('Belum dapat kode ruang, coba lagi', 'Could not get a room code, please try again'));
  await D.db.set(`rooms/${c}`, { meta: { host: D.me, hostSeen: TS, createdAt: TS, game: GAME, v: 3 }, settings: set, game: { status: 'lobby', no: 0 }, players: { [D.me]: { name: nama, joined: TS, seen: TS } } }); await masuk(c);
}
export async function gabung(c, nama) {
  await sambung(); const m = await D.db.get(`rooms/${c}/meta`); if (basi(m)) throw new Error(B('Ruang tidak ditemukan. Periksa kodenya', 'Room not found. Check the code')); if (m.game !== GAME) throw new Error(B('Kode ini milik game lain', 'This code belongs to another game'));
  const ps = (await D.db.get(`rooms/${c}/players`)) || {}, g = await D.db.get(`rooms/${c}/game/status`); if (!ps[D.me] && g === 'lobby' && Object.keys(ps).length >= 4) throw new Error(B('Ruang sudah penuh (4 orang)', 'The room is full (4 people)'));
  if (ps[D.me]) await D.db.update(`rooms/${c}/players/${D.me}`, { name: nama || ps[D.me].name, seen: TS }); else await D.db.set(`rooms/${c}/players/${D.me}`, { name: nama, joined: TS, seen: TS }); await masuk(c);
}
async function masuk(c) { tutup(); D.kode = c; const l = (p) => lepas.push(D.db.listen(R(p), (v) => { D[p] = v; if (p === 'meta') jaga(); ubah(p); }, () => {})); ['meta', 'settings', 'players', 'game'].forEach(l); clearInterval(dt); dt = setInterval(denyut, 7000); denyut(); }
function jaga() { if (tuan() && !lepasActs) lepasActs = D.db.listen(R('acts'), (v) => { D.acts = v; }, () => {}); if (!tuan() && lepasActs) { lepasActs(); lepasActs = null; D.acts = null; } }
function tutup() { lepas.forEach((f) => f()); lepas = []; lepasActs?.(); lepasActs = null; clearInterval(dt); Object.assign(D, { kode: '', meta: null, settings: null, game: null, players: null, acts: null }); }
export function denyut() { if (!D.kode || document.hidden) return; if (tuan()) D.db.update(R('meta'), { hostSeen: TS }).catch(() => {}); if (D.players?.[D.me]) D.db.update(R(`players/${D.me}`), { seen: TS }).catch(() => {}); gantiWasit(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) denyut(); });
export const hidup = (uid, ms = 25000) => { const p = D.players?.[uid]; return !!p && D.db.now() - (p.seen || 0) < ms; };
// wasit hilang: HP hidup dengan urutan kursi paling depan mengambil alih; aturan database memastikan hanya satu yang berhasil
export const wasitHilang = () => !!D.meta && !tuan() && D.db.now() - (D.meta.hostSeen || 0) > 32000;
export async function gantiWasit() { if (!wasitHilang() || D.game?.status !== 'play') { coba = 0; return; } const u = (D.game.seats || []).map((q) => q.uid).filter((x) => x && x !== D.meta.host && (x === D.me || hidup(x))); const i = u.indexOf(D.me); if (i < 0 || coba++ < i) return; try { await D.db.update(R('meta'), { host: D.me, hostSeen: TS }); } catch {} }
export async function keluar() { // lepas dulu di HP ini, baru memberi tahu ruang
  if (!D.kode) return; const { db, me, meta, game, players } = D, w = tuan(), r = R(), lob = game?.status === 'lobby'; const o = Object.entries(players || {}).filter(([u]) => u !== me && hidup(u)).sort((a, b) => a[1].joined - b[1].joined)[0]; tutup();
  try { if (w && lob && o) await db.update(`${r}/meta`, { host: o[0], hostSeen: TS }); if (w && !lob) await db.update(`${r}/meta`, { hostSeen: 1 }); if (lob) await db.remove(`${r}/players/${me}`); } catch {}
}
export const pilihDokter = (tk) => D.db.update(R(`players/${D.me}`), { tk });
export const setel = (o) => D.db.update(R('settings'), o); export const keluarkan = (u) => D.db.remove(R(`players/${u}`));
export const mulaiMain = (seats, s) => D.db.update(R(), { game: { no: (D.game?.no || 0) + 1, status: 'play', seats, state: JSON.stringify(s) }, acts: null });
export const tulis = (s) => D.db.update(R(), { 'game/state': JSON.stringify(s), 'game/status': s.phase === 'over' ? 'over' : 'play' });
export const keLobi = () => D.db.update(R('game'), { status: 'lobby' });
export const kirim = (key, act) => D.db.update(R(`acts/${D.me}`), { a: { key, act: JSON.stringify(act) } });
export const aksiDari = (uid, key) => { const a = D.acts?.[uid]?.a; if (!a || a.key !== key) return null; try { return JSON.parse(a.act); } catch { return null; } };
export const tautan = () => `${location.origin}${location.pathname}?room=${D.kode}${D.db.mock ? '&mock=1' : ''}`;
export const qr = (t) => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); };
