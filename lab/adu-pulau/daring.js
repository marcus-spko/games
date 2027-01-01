// Ruang online Gubrak! (adu-pulau) (1 lawan 1), memakai ruang MW Games di Firebase yang sudah ada; tidak perlu mengubah aturan database.
// Tiap HP menulis hanya di catatannya sendiri (players/{uid}): langkah terakhir (m), arah bidikan (b), dan tanda siap.
// HP penembak menghitung akhir giliran dan ikut mengirimkannya, jadi kedua HP selalu berakhir pada keadaan yang sama.
import qrcode from '../../js/qrcode.mjs';
const GAME = 'ap', HARI = 86400000, TS = { '.sv': 'timestamp' }, HRF = 'ABCDEFGHJKLMNPRSTUVWXYZ';
export const D = { db: null, me: '', kode: '', meta: null, settings: null, game: null, players: null, tersambung: true };
let lepas = [], ubah = () => {}, dt = 0; const R = (p = '') => `rooms/${D.kode}${p ? '/' + p : ''}`, galat = (k) => Object.assign(new Error(k), { kode: k });
export const saatUbah = (f) => { ubah = f; };
export const tuan = () => !!D.kode && D.meta?.host === D.me;
export async function sambung() { if (D.db) return; const m = await import('../../js/db.js'); D.db = await m.connect(); D.me = D.db.uid; D.db.onConnection((v) => { D.tersambung = v; if (D.kode) ubah('sambungan'); }); }
const basi = (m) => !m || D.db.now() - (m.createdAt || 0) > HARI;
export async function buatRuang(nama, tk, peta) {
  await sambung(); let c = ''; for (let i = 0; i < 10 && !c; i++) { const x = Array.from({ length: 4 }, () => HRF[Math.floor(Math.random() * HRF.length)]).join(''); if (basi(await D.db.get(`rooms/${x}/meta`))) c = x; } if (!c) throw galat('kode');
  await D.db.set(`rooms/${c}`, { meta: { host: D.me, hostSeen: TS, createdAt: TS, game: GAME, v: 1 }, settings: { peta }, game: { status: 'lobby', no: 0 }, players: { [D.me]: { name: nama, tk, joined: TS, seen: TS } } }); await masuk(c);
}
export async function gabung(c, nama, tk) {
  await sambung(); const m = await D.db.get(`rooms/${c}/meta`); if (basi(m)) throw galat('tidakAda'); if (m.game !== GAME) throw galat('gameLain'); const ps = (await D.db.get(`rooms/${c}/players`)) || {};
  if (!ps[D.me] && Object.keys(ps).length >= 2) { const mati = Object.entries(ps).find(([u, p]) => u !== m.host && D.db.now() - (p.seen || 0) > 60000); if (!mati || (await D.db.get(`rooms/${c}/game/status`)) !== 'lobby') throw galat('penuh'); }
  if (ps[D.me]) await D.db.update(`rooms/${c}/players/${D.me}`, { seen: TS }); else await D.db.set(`rooms/${c}/players/${D.me}`, { name: nama, tk, joined: TS, seen: TS }); await masuk(c);
}
async function masuk(c) { tutup(); D.kode = c; const l = (p) => lepas.push(D.db.listen(R(p), (v) => { D[p] = v; ubah(p); }, () => {})); ['meta', 'settings', 'players', 'game'].forEach(l); clearInterval(dt); dt = setInterval(denyut, 6000); denyut(); }
function tutup() { lepas.forEach((f) => f()); lepas = []; clearInterval(dt); Object.assign(D, { kode: '', meta: null, settings: null, game: null, players: null }); }
export function denyut() { if (!D.kode || document.hidden) return; if (tuan()) D.db.update(R('meta'), { hostSeen: TS }).catch(() => {}); if (D.players?.[D.me]) D.db.update(R(`players/${D.me}`), { seen: TS }).catch(() => {}); ubah('denyut'); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) denyut(); });
export const diam = (uid) => { const p = D.players?.[uid]; return p ? D.db.now() - (p.seen || 0) : 1e9; }; // berapa lama HP itu tidak terdengar
export const lawanLobi = () => Object.entries(D.players || {}).filter(([u]) => u !== D.me).sort((a, b) => (b[1].seen || 0) - (a[1].seen || 0))[0] || null;
export const catat = (o) => D.db.update(R(`players/${D.me}`), o); export const setel = (o) => D.db.update(R('settings'), o); export const keluarkan = (u) => D.db.remove(R(`players/${u}`)).catch(() => {});
export const mulaiMain = (seats, peta, kode) => D.db.update(R('game'), { no: (D.game?.no || 0) + 1, status: 'play', seats, peta, kode });
export const keLobi = () => D.db.update(R('game'), { status: 'lobby' });
export async function keluar() { if (!D.kode) return; const { db, me } = D, r = R(), lob = D.game?.status !== 'play', w = tuan(), o = lawanLobi(); tutup(); try { if (lob && w && o) await db.update(`${r}/meta`, { host: o[0], hostSeen: TS }); if (lob) await db.remove(`${r}/players/${me}`); else await db.update(`${r}/players/${me}`, { seen: 1, pergi: true }); } catch {} }
export const tautan = () => `${location.origin}${location.pathname}?room=${D.kode}${D.db.mock ? '&mock=1' : ''}`;
export const qr = (t) => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); };
