// Warung Makan Oma — gambar pixel art buatan kode (tanpa file gambar): tokoh 4 arah + langkah, ikon, angka, ruangan.
const OUT = '#231a20';
export function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const cl = (v) => Math.max(0, Math.min(255, Math.round(v))); return '#' + ((1 << 24) + (cl((n >> 16) * f) << 16) + (cl(((n >> 8) & 255) * f) << 8) + cl((n & 255) * f)).toString(16).slice(1); }
const SHADED = new Set(['h', 't', 'p', 's', 'k', 'j', 'v', 'a', 'd']);
// peta huruf → kanvas kecil dengan garis tepi otomatis, bayangan sisi kanan, kilau kiri
export function bake(map, pal, outline = true) {
  const h = map.length, w = Math.max(...map.map(r => r.length)); const cv = document.createElement('canvas'); cv.width = w + 2; cv.height = h + 2; const c = cv.getContext('2d');
  const at = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? (map[y][x] || '.') : '.');
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    const ch = at(x, y);
    if (ch === '.') { if (outline && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at(x + dx, y + dy) !== '.')) { c.fillStyle = OUT; c.fillRect(x + 1, y + 1, 1, 1); } continue; }
    let col = pal[ch]; if (!col) continue;
    if (SHADED.has(ch)) {
      if (at(x + 1, y) !== ch || at(x + 2, y) !== ch) col = shade(col, 0.78);
      else if (ch === 'h' && at(x, y - 1) === '.' && x < w / 2) col = shade(col, 1.3);
      else if (at(x - 1, y) !== ch && x < w / 2) col = shade(col, 1.12);
    }
    c.fillStyle = col; c.fillRect(x + 1, y + 1, 1, 1);
  }
  return cv;
}
// ---------- tokoh dewasa 12×20 ----------
const FRONT = [
'...hhhhhh...', '..hhhhhhhh..', '.hhhhhhhhhh.', '.hhsssssshh.', '.hssssssssh.', '.sswesswess.', '.sbssssssbs.', '..sssmmsss..', '...ssssss...',
'..tttttttt..', '.tttttttttt.', 'stttttttttts', 'stttttttttts', 's.tttttttt.s', '..tttttttt..', '..pppppppp..', '..ppp..ppp..', '..ppp..ppp..', '..ppp..ppp..', '.kkkk..kkkk.'];
const BACK_HEAD = ['...hhhhhh...', '..hhhhhhhh..', '.hhhhhhhhhh.', '.hhhhhhhhhh.', '.hhhhhhhhhh.', '.hhhhhhhhhh.', '.shhhhhhhhs.', '..hhhhhhhh..', '...ssssss...'];
const SIDE_HEAD = ['...hhhhhh...', '..hhhhhhhh..', '.hhhhhhhhhh.', '.hhhhhsssss.', '.hhhhssssss.', '.hhhssssswe.', '.hhhssssssb.', '..hhssssmm..', '...ssssss...'];
const SIDE_BODY = ['...tttttt...', '..tttttttt..', '..ttttsttt..', '..ttttsttt..', '..ttttsttt..', '...tttttt...'];
const LEGS = { stand: ['..pppppppp..', '..ppp..ppp..', '..ppp..ppp..', '..ppp..ppp..', '.kkkk..kkkk.'], walk: ['..pppppppp..', '..ppp..ppp..', '.ppp....ppp.', '.pp......pp.', 'kkk......kkk'],
  sideStand: ['...pppppp...', '...pp..pp...', '...pp..pp...', '...pp..pp...', '...kkk.kkk..'], sideWalk: ['...pppppp...', '..ppp..ppp..', '.ppp....pp..', '.pp......pp.', 'kkk.....kkk.'] };
const edit = (m, fn) => m.map((r, y) => [...r].map((ch, x) => fn(ch, x, y) ?? ch).join(''));
function body(dir, walk) {
  const head = dir === 'up' ? BACK_HEAD : dir === 'side' ? SIDE_HEAD : FRONT.slice(0, 9);
  const torso = dir === 'side' ? SIDE_BODY : FRONT.slice(9, 15);
  const legs = dir === 'side' ? (walk ? LEGS.sideWalk : LEGS.sideStand) : (walk ? LEGS.walk : LEGS.stand);
  return [...head, ...torso, ...legs];
}
// gaya tambahan
const STYLE = {
  long: (m, dir) => edit(m, (ch, x, y) => (y >= 3 && y <= 12 && (dir === 'side' ? x === 1 || x === 2 : x === 0 || x === 11) ? 'h' : (y >= 3 && y <= 7 && dir === 'up' && x > 0 && x < 11 ? 'h' : null))),
  bun: (m) => ['....hhhh....', ...m.slice(1)],
  glasses: (m, dir) => (dir === 'up' ? m : edit(m, (ch, x, y) => (y === 5 && ch !== 'h' && ch !== '.' ? (ch === 'e' ? 'e' : 'g') : null))),
  apron: (m, dir) => edit(m, (ch, x, y) => (dir !== 'up' && y >= 10 && y <= 14 && ch === 't' && x >= 3 && x <= 8 ? 'a' : (dir !== 'up' && y === 9 && (x === 3 || x === 8) && ch === 't' ? 'a' : null))),
  tie: (m, dir) => edit(m, (ch, x, y) => (dir === 'down' && y >= 9 && y <= 13 && (x === 5 || x === 6) && ch === 't' ? 'd' : null)),
  helmet: (m, dir) => edit(m, (ch, x, y) => (y <= 2 && ch !== '.' ? 'j' : y === 3 && ch !== '.' ? (dir === 'up' ? 'j' : 'v') : null)),
  dress: (m) => edit(m, (ch, x, y) => (y >= 15 && y <= 17 && x >= 2 && x <= 9 ? 't' : null)),
};
// ---------- anak 10×15 ----------
const KID = ['..hhhhhh..', '.hhhhhhhh.', '.hssssssh.', '.swesswes.', '.ssssssss.', '..ssmmss..', '...ssss...', '..tttttt..', '.tttttttt.', 's.tttttt.s', '..tttttt..', '..pppppp..', '..pp..pp..', '..pp..pp..', '.kkk..kkk.'];
const KID_WALK = ['..pppppp..', '.pp....pp.', '.pp....pp.', 'kkk....kkk'];
const KID_BACK = ['..hhhhhh..', '.hhhhhhhh.', '.hhhhhhhh.', '.hhhhhhhh.', '.shhhhhhs.', '..hhhhhh..', '...ssss...'];
const KID_SIDE = ['..hhhhhh..', '.hhhhhhhh.', '.hhhhsssh.', '.hhhssswe.', '.hhsssssb.', '..hhssmm..', '...ssss...'];

const BASEPAL = { e: '#1b1b24', w: '#ffffff', m: '#a8473f', k: '#3a2c2a', g: '#cfd6e6', j: '#2f9e5a', v: '#1d2a3a', a: '#efe2c4', d: '#c0392b' };
const SKIN = ['#f0c39d', '#e7b48a', '#d9a57c', '#c98b62', '#b9784f'];
const HAIR = ['#1b1414', '#2b1d16', '#3b2619', '#4a3020', '#5b3a28'];
const SHIRT = ['#3d8bd9', '#e0567a', '#5e8f5a', '#e6a23c', '#8a5cc7', '#2fb3a8', '#d9534f', '#f2d04b', '#7a8898', '#c76b98'];
const PANTS = ['#2f3550', '#3a3a5c', '#4a4a4a', '#5a4632', '#20263a', '#6b4b8a'];
// definisi tokoh tetap
export const CAST = {
  cowo: { pal: { h: '#3b2619', s: '#e2a97a', t: '#2f4f8f', p: '#2f3550' }, style: ['apron'] },
  cewe: { pal: { h: '#5a3420', s: '#e8b088', t: '#d8606e', p: '#3a3a5c', b: '#f2a0a0' }, style: ['long', 'apron'] },
  oma: { pal: { h: '#cfcfd8', s: '#d9a57c', t: '#7d4fa8', p: '#7d4fa8' }, style: ['bun', 'glasses', 'dress'] },
  sari: { pal: { h: '#2b1d16', s: '#e7b48a', t: '#e6a23c', p: '#5a4632' }, style: ['long', 'apron'] },
  ucok: { pal: { h: '#1b1414', s: '#c98b62', t: '#3f7f4f', p: '#4a4a4a' }, style: [] },
  rt: { pal: { h: '#d8d8d8', s: '#d9a57c', t: '#8b5a2b', p: '#3a3a3a' }, style: ['glasses'] },
  dita: { pal: { h: '#e0a43a', s: '#f0c39d', t: '#ff7aa8', p: '#2f3550' }, style: ['long'] },
};
const cache = new Map();
function adultMap(dir, walk, styles) { let m = body(dir === 'left' || dir === 'right' ? 'side' : dir, walk); for (const st of styles) m = STYLE[st](m, dir === 'left' || dir === 'right' ? 'side' : dir); return m; }
function kidMap(dir, walk) {
  const side = dir === 'left' || dir === 'right'; const head = dir === 'up' ? KID_BACK : side ? KID_SIDE : KID.slice(0, 7);
  return [...head, ...KID.slice(7, 11), ...(walk ? KID_WALK : KID.slice(11))];
}
// look = angka acak per pengunjung → warna baju/rambut/kulit
export function lookPal(look, kind) {
  const p = { h: HAIR[look % 5], s: SKIN[(look >> 3) % 5], t: SHIRT[(look >> 5) % SHIRT.length], p: PANTS[(look >> 2) % PANTS.length] };
  if (kind === 'buru') p.t = '#eef0f6';
  if (kind === 'ojol') { p.t = '#2f9e5a'; p.p = '#2b2b35'; }
  if (kind === 'rt') { p.h = '#d8d8d8'; p.t = '#8b5a2b'; }
  if (kind === 'blogger') { p.h = '#e0a43a'; p.t = '#ff7aa8'; }
  p.b = shade(p.s, 0.92); return p;
}
export function stylesFor(kind, look, member = 0) {
  if (kind === 'buru') return ['tie']; if (kind === 'ojol') return ['helmet']; if (kind === 'rt') return ['glasses'];
  if (kind === 'blogger') return ['long']; if (kind === 'family') return member === 0 ? ['long'] : [];
  return (look >> 7) % 2 ? ['long'] : [];
}
// sprite: key unik untuk cache; dir up/down/left/right; walk bingkai; seated tanpa kaki
export function sprite(id, palette, styles, dir = 'down', walk = false, seated = false, kid = false) {
  const key = `${id}|${dir}|${walk ? 1 : 0}|${seated ? 1 : 0}|${kid ? 1 : 0}`; let cv = cache.get(key);
  if (!cv) {
    let m = kid ? kidMap(dir, walk) : adultMap(dir, walk, styles);
    if (seated) m = m.slice(0, kid ? 11 : 15);
    cv = bake(m, { ...BASEPAL, ...palette }); cache.set(key, cv);
  }
  return cv;
}
export function castSprite(name, dir = 'down', walk = false) { const c = CAST[name]; return sprite('cast-' + name, c.pal, c.style, dir, walk); }

// ---------- ikon ----------
const ICONS = {
  teh: [['.gggg..', '.aaaag.', '.aaaa.g', '.aaaag.', '.aaaa..', '.gggg..'], { a: '#b5651d', g: '#d8eef7' }],
  jeruk: [['..l....', '.oooo..', '.ooooo.', '.oyoo.o', '.oooo..', '.gggg..'], { o: '#ff9b2f', y: '#ffd36b', g: '#d8eef7', l: '#4caf50' }],
  uduk: [['..www..', '.wwwww.', 'wwwlwww', 'bbbbbbb', '.bbbbb.', '..bbb..'], { w: '#fffdf4', l: '#7cc36b', b: '#4f8fd6' }],
  goreng: [['.......', '.oo.oo.', 'ooooooo', 'oyoooyo', '.ooooo.', '.......'], { o: '#d98a2b', y: '#f2c94c' }],
  soto: [['.......', 'yyyyyyy', 'wyyoyyw', 'wwyyyww', '.wwwww.', '..www..'], { y: '#f2c94c', o: '#e07b39', w: '#f4f4f4' }],
  bubur: [['.......', 'ccccccc', 'cyccgcc', 'wcccccw', '.wwwww.', '..www..'], { c: '#f6efd8', y: '#f2c94c', g: '#58a55c', w: '#f4f4f4' }],
  bag: [['.b..b.', 'bbbbbb', 'bkkkkb', 'bbbbbb', 'bbbbbb'], { b: '#d6b07a', k: '#2f9e5a' }],
  sabar: [['.ggggg.', 'ggggggg', 'gegggeg', 'ggggggg', 'gemmmeg', 'ggeeegg', '.ggggg.'], { g: '#4fd17a', e: '#1b3a24', m: '#4fd17a' }],
  normal: [['.yyyyy.', 'yyyyyyy', 'yeyyyey', 'yyyyyyy', 'yyyyyyy', 'yyeeeyy', '.yyyyy.'], { y: '#ffd23f', e: '#4a3a10' }],
  galak: [['.rrrrr.', 'reyyyer', 'rreyerr', 'rerrrer', 'rrrrrrr', 'rreeerr', '.rrrrr.'], { r: '#ff5a4f', e: '#3a0d0d', y: '#ff5a4f' }],
  jam: [['.www.', 'wwbww', 'wwbbw', 'wwwww', '.www.'], { w: '#ffffff', b: '#222' }],
  kamera: [['.bb...', 'bbbbbb', 'bwwbbb', 'bwwbbb', 'bbbbbb'], { b: '#333', w: '#9fe' }],
  menu: [['rrrrrr', 'rwwwwr', 'rwkkwr', 'rwwwwr', 'rwkkwr', 'rrrrrr'], { r: '#b0413e', w: '#fff6e0', k: '#8a6a4a' }],
  hand: [['.s.s..', '.s.s.s', 'ssssss', 'ssssss', '.ssss.', '..ss..'], { s: '#f0c39d' }],
  puff: [['r...r', '.rrr.', 'rrrrr', '.rrr.', 'r...r'], { r: '#ff5a4f' }],
  steam: [['w.w', '.w.', 'w.w'], { w: '#ffffff' }],
  dirty: [['.gggg.', 'gwwwwg', 'gwccwg', '.gggg.'], { g: '#9aa1ad', w: '#e6e6e6', c: '#c9a36a' }],
  spark: [['.y.', 'yyy', '.y.'], { y: '#ffe066' }],
  coin: [['.yyy.', 'yyoyy', 'yoyoy', 'yyoyy', '.yyy.'], { y: '#ffd23f', o: '#c9971a' }],
  heart: [['r.r', 'rrr', '.r.'], { r: '#ff4d6d' }], heartOff: [['r.r', 'rrr', '.r.'], { r: '#4a3a44' }],
  arrow: [['yyyyy', '.yyy.', '..y..'], { y: '#ffe066' }],
  lock: [['.kkk.', 'k...k', 'kkkkk', 'kkykk', 'kkkkk'], { k: '#5a5a66', y: '#ffd23f' }],
};
const iconCache = {};
export const icon = (k) => (iconCache[k] ||= bake(ICONS[k][0], ICONS[k][1]));
// angka 3×5 untuk nomor meja
const DIG = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'], O: ['111', '101', '101', '101', '111'] };
export function digit(g, ch, x, y, col = '#ffffff') { const d = DIG[ch]; if (!d) return; g.fillStyle = col; d.forEach((r, j) => [...r].forEach((b, i) => { if (b === '1') g.fillRect(x + i, y + j, 1, 1); })); }
export function badgeNum(g, n, x, y, bg = '#3d6fd9') { g.fillStyle = OUT; g.fillRect(x - 1, y - 1, 7, 9); g.fillStyle = bg; g.fillRect(x, y, 5, 7); digit(g, String(n), x + 1, y + 1); }
export { OUT };
