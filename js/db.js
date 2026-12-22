// Lapisan database bersama untuk semua game.
// Mode normal: Firebase Realtime Database + login anonim.
// Mode uji (?mock=1): database tiruan di penyimpanan browser — hanya untuk pengujian, tidak tersambung internet.

export const firebaseConfig = {
  apiKey: 'AIzaSyAwoneCthfGXMOGX4sK7k3D7kCPfTqtf-I',
  authDomain: 'mw-games-d6e16.firebaseapp.com',
  databaseURL: 'https://mw-games-d6e16-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'mw-games-d6e16',
  storageBucket: 'mw-games-d6e16.firebasestorage.app',
  messagingSenderId: '541004361274',
  appId: '1:541004361274:web:333910ce5e49e45f73cf03',
};

export const TS = { '.sv': 'timestamp' }; // waktu server
const params = new URLSearchParams(location.search);
export const MOCK = params.get('mock') === '1';

let api = null;

const CONNECT_MS = 15000; // sinyal menggantung: beri tahu pemain, jangan menunggu tanpa akhir
export async function connect() {
  if (api) return api;
  const late = new Promise((_, no) => setTimeout(() => no(Object.assign(new Error('timeout'), { code: 'timeout' })), CONNECT_MS));
  const a = await Promise.race([MOCK ? mockApi() : firebaseApi(), late]);
  api = trackRooms(a); return api;
}
// Room yang dibuat HP ini dicatat, lalu dihapus sendiri setelah lewat 24 jam supaya database tidak menumpuk.
const RK = 'mwg_myrooms'; const DAY = 86400000;
const readRooms = () => { try { return JSON.parse(localStorage.getItem(RK)) || {}; } catch { return {}; } };
const writeRooms = (o) => { try { localStorage.setItem(RK, JSON.stringify(o)); } catch {} };
function trackRooms(a) {
  const set = a.set; a.set = async (p, v) => { const r = await set(p, v); const m = /^rooms\/([A-Z]{4})$/.exec(p); if (m) writeRooms({ ...readRooms(), [m[1]]: a.now() }); return r; };
  setTimeout(async () => {
    const mine = readRooms();
    for (const [c, t] of Object.entries(mine)) if (a.now() - t > DAY + 60000) {
      try { const m = await a.get(`rooms/${c}/meta`); if (m && m.host === a.uid && a.now() - m.createdAt > DAY) await a.remove(`rooms/${c}`); delete mine[c]; writeRooms(mine); } catch { /* dicoba lagi lain kali */ }
    }
  }, 8000);
  return a;
}

async function firebaseApi() {
  const { initializeApp } = await import('./firebase-app.js');
  const { getAuth, signInAnonymously, onAuthStateChanged } = await import('./firebase-auth.js');
  const D = await import('./firebase-database.js');
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const user = await new Promise((resolve, reject) => {
    const stop = onAuthStateChanged(auth, (u) => { if (u) { stop(); resolve(u); } });
    signInAnonymously(auth).catch((e) => { stop(); reject(e); });
  });
  const db = D.getDatabase(app);
  const R = (p) => (p ? D.ref(db, p) : D.ref(db));
  let offset = 0;
  D.onValue(D.ref(db, '.info/serverTimeOffset'), (s) => { offset = s.val() || 0; });
  const connListeners = new Set();
  let connected = false;
  D.onValue(D.ref(db, '.info/connected'), (s) => { connected = !!s.val(); connListeners.forEach(f => f(connected)); });
  return {
    uid: user.uid,
    now: () => Date.now() + offset,
    get: async (p) => (await D.get(R(p))).val(),
    set: (p, v) => D.set(R(p), v),
    update: (p, obj) => D.update(R(p), obj),
    remove: (p) => D.remove(R(p)),
    listen: (p, cb, onErr) => D.onValue(R(p), (s) => cb(s.val()), (e) => onErr && onErr(e)),
    transaction: async (p, fn) => (await D.runTransaction(R(p), fn)).snapshot.val(),
    onConnection: (f) => { connListeners.add(f); f(connected); return () => connListeners.delete(f); },
  };
}

// ---------- Database tiruan (uji) ----------
async function mockApi() {
  const KEY = 'mwg_mockdb';
  let uid = sessionStorage.getItem('mwg_mock_uid');
  if (!uid) { uid = 'm' + Math.random().toString(36).slice(2, 10); sessionStorage.setItem('mwg_mock_uid', uid); }
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const parts = (p) => p.split('/').filter(Boolean);
  const at = (root, p) => parts(p).reduce((o, k) => (o == null ? undefined : o[k]), root);
  const clean = (v) => {
    if (v === null || v === undefined) return undefined;
    if (typeof v === 'object' && v['.sv'] === 'timestamp') return Date.now();
    if (Array.isArray(v)) { const a = v.map(clean); return a.length && a.some(x => x !== undefined) ? a.map(x => x === undefined ? null : x) : undefined; }
    if (typeof v === 'object') {
      const o = {}; for (const [k, x] of Object.entries(v)) { const c = clean(x); if (c !== undefined) o[k] = c; }
      return Object.keys(o).length ? o : undefined;
    }
    return v;
  };
  const put = (root, p, v) => {
    const ks = parts(p); if (!ks.length) return clean(v) || {};
    let o = root; for (const k of ks.slice(0, -1)) { if (typeof o[k] !== 'object' || o[k] === null) o[k] = {}; o = o[k]; }
    const c = clean(v); if (c === undefined) delete o[ks.at(-1)]; else o[ks.at(-1)] = c;
    return clean(root) || {};
  };
  const listeners = new Set();
  const fire = () => { const r = read(); listeners.forEach(l => { const v = at(r, l.p); const s = JSON.stringify(v ?? null); if (s !== l.last) { l.last = s; l.cb(v ?? null); } }); };
  const write = (fn) => { const r = fn(read()); localStorage.setItem(KEY, JSON.stringify(r)); fire(); };
  // ?lag=200 (khusus uji): perubahan dari tab lain baru terlihat setelah 200–300 ms, meniru jeda internet
  const LAG = +params.get('lag') || 0;
  window.addEventListener('storage', (e) => { if (e.key === KEY) { if (LAG) setTimeout(fire, LAG + Math.random() * LAG * 0.5); else fire(); } });
  return {
    uid, mock: true,
    now: () => Date.now(),
    get: async (p) => structuredClone(at(read(), p) ?? null),
    set: async (p, v) => write(r => put(r, p, v)),
    update: async (p, obj) => write(r => { for (const [k, v] of Object.entries(obj)) r = put(r, p.replace(/\/$/, '') + '/' + k, v); return r; }),
    remove: async (p) => write(r => put(r, p, null)),
    listen: (p, cb) => { const l = { p, cb, last: undefined }; listeners.add(l); setTimeout(() => { const v = at(read(), p); l.last = JSON.stringify(v ?? null); cb(v ?? null); }, 0); return () => listeners.delete(l); },
    transaction: async (p, fn) => { let out; write(r => { out = fn(structuredClone(at(r, p) ?? null)); return put(r, p, out); }); return out; },
    onConnection: (f) => { f(true); return () => {}; },
  };
}
