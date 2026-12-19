// Benteng Samurai, uji tokoh bergerak. Semua model dibuat di Blender (laptop dr. Marcus) lewat tools/blender/,
// diekspor ke models/*.glb (mesh badan + mesh "_outline" = cangkang hitam terbalik).
// Samurai, Pemanah, Ninja, Oni diekspor PER BAGIAN dengan titik sendi; gerak dihitung di sini (sistem "rig" sederhana).
// Pagar = 1 batang bambu dipakai ulang 5× (patah satu per satu) + rangka. Sawah bisa terbakar (ketuk untuk uji).
// Pagoda: InstancedMesh per lantai untuk 3 menara sekaligus (hemat jumlah gambar per bingkai).
import * as THREE from 'three';
import { mergeGeometries } from '../diorama-3d/vendor/BufferGeometryUtils.js';
import { GLTFLoader } from '../diorama-3d/vendor/GLTFLoader.js';
import { OrbitControls } from '../diorama-3d/vendor/OrbitControls.js';

const Q = new URLSearchParams(location.search);
const SHADOWS = Q.get('bayangan') === '1', OUTLINES = Q.get('garis') !== '0';
// arah hadap penjaga: putar = menghadap pemain saat aman, berbalik ke musuh saat ada lawan (DIPILIH dr. Marcus, bawaan);
// uji pembanding: ?hadap=kamera (selalu menghadap pemain), ?hadap=musuh (selalu menghadap musuh).
// Samurai berbalik penuh (180°); Pemanah berdiri menyamping (90°) seperti pemanah kyudo, busur dimiringkan agar tetap terlihat dari atas.
const FACE = Q.get('hadap') || 'putar';
const TURN_TO = { samurai: Math.PI, pemanah: +(Q.get('panah') || -Math.PI / 2) };
const canvas = document.getElementById('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { document.getElementById('err').style.display = 'block'; throw e; }
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#1d2a1c');
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);
const rnd = (() => { let x = 20261219; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); })();
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (a, b, t) => a + (b - a) * (t * t * (3 - 2 * t));
function seg(T, keys) { // keys: [[waktu, nilai], ...] → nilai di waktu T (halus antar titik)
  if (T <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return ease(v0, v1, (T - t0) / (t1 - t0)); }
  return keys[keys.length - 1][1];
}

// ---------- papan ----------
const LANES = 5, LW = 2.2, ZTOP = -13, ZBOT = 9.5, PZ = ZBOT + 2.7;
const laneX = (i) => (i - (LANES - 1) / 2) * LW;
const rowZ = (r) => 7.4 - r * 1.9;
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
function colored(geo, color, m) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  if (m) g.applyMatrix4(m);
  const c = color.isColor ? color : new THREE.Color(color); const n = g.attributes.position.count; const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const grad = new THREE.DataTexture(new Uint8Array([70, 160, 255]), 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const TOON = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
const OUT = new THREE.MeshBasicMaterial({ color: '#1b0f14' }); OUT.visible = OUTLINES;
const VC = new THREE.MeshLambertMaterial({ vertexColors: true });
{
  const parts = []; const W = LANES * LW;
  parts.push(colored(new THREE.BoxGeometry(W + 2, 0.6, PZ + 3 - (ZTOP - 3)), '#7a5b3a', M(0, -0.32, (PZ + 3 + ZTOP - 3) / 2)));
  for (let i = 0; i < LANES; i++) {
    parts.push(colored(new THREE.BoxGeometry(LW - 0.12, 0.08, ZBOT - ZTOP), i % 2 ? '#4f8a3c' : '#579443', M(laneX(i), 0, (ZBOT + ZTOP) / 2)));
    for (let r = 0; r < 6; r++) parts.push(colored(new THREE.BoxGeometry(LW - 0.24, 0.03, 1.78), (i + r) % 2 ? '#6aa955' : '#619f4d', M(laneX(i), 0.05, rowZ(r))));
  }
  parts.push(colored(new THREE.BoxGeometry(W, 0.03, 3.2), '#8a6a45', M(0, 0.05, ZTOP + 1.6)));
  parts.push(colored(new THREE.BoxGeometry(W + 1.6, 0.05, PZ + 2.6 - ZBOT), '#b9a98a', M(0, 0.03, (PZ + 2.6 + ZBOT) / 2)));
  for (let i = 0; i <= LANES; i++) parts.push(colored(new THREE.BoxGeometry(0.14, 0.16, ZBOT - ZTOP), '#a77b4a', M(laneX(i) - LW / 2, 0.07, (ZBOT + ZTOP) / 2)));
  const board = new THREE.Mesh(mergeGeometries(parts, false), VC); board.receiveShadow = true; scene.add(board);
}
scene.add(new THREE.HemisphereLight('#ffffff', '#6b7a55', 1.25));
const sun = new THREE.DirectionalLight('#fff6ee', 1.9); sun.position.set(6, 22, 12); sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 19, bottom: -19, near: 1, far: 70 }); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.03; sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);

// ---------- muat model ----------
const NAMES = ['samurai', 'pemanah', 'ninja', 'oni', 'pagar', 'sawah', 'pagoda'];
const loader = new GLTFLoader();
const load = (n) => new Promise((res, rej) => loader.load(`./models/${n}.glb`, res, undefined, rej));
function groupsOf(gltf) { // { namaNode: { body, ol, pivot } }, geometri relatif ke sendinya
  gltf.scene.updateMatrixWorld(true); const out = {}; const inv = new THREE.Matrix4(), m = new THREE.Matrix4();
  for (const node of gltf.scene.children) {
    const isOl = node.name.endsWith('_outline'); const base = isOl ? node.name.slice(0, -8) : node.name; const list = [];
    inv.copy(node.matrixWorld).invert();
    node.traverse((o) => {
      if (!o.isMesh) return; m.copy(o.matrixWorld).premultiply(inv);
      if (isOl) { const g = o.geometry.clone(); g.applyMatrix4(m); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); list.push(g.index ? g.toNonIndexed() : g); }
      else list.push(colored(o.geometry, o.material.color, m));
    });
    const e = (out[base] ||= {}); e[isOl ? 'ol' : 'body'] = mergeGeometries(list, false); if (!isOl) e.pivot = node.position.clone();
  }
  return out;
}
const tris = (g) => g.attributes.position.count / 3;

// ---------- rig: bagian & induknya ----------
const RIG = {
  samurai: ['torso', 'head', 'armL', 'armR'],
  pemanah: ['torso', 'head', 'armL', 'armR'],
  ninja: ['torso', 'head', 'scarf', 'armL', 'armR', 'legL', 'legR'],
  oni: ['torso', 'head', 'armL', 'armR', 'legL', 'legR'],
};
const ON_ROOT = new Set(['torso', 'legL', 'legR']); // selain ini menempel ke badan
const STALK_X = [-0.66, -0.33, 0, 0.33, 0.66], STALK_H = [0.98, 1.08, 1.02, 1.12, 0.96];

// ---------- data penjaga & penyerang ----------
const LAYOUT = [
  ['sawah', 'sawah', 'sawah', 'sawah', 'sawah'],
  ['pemanah', 'pemanah', 'pemanah', 'pemanah', 'pemanah'],
  ['samurai', 'pemanah', 'samurai', 'pemanah', 'samurai'],
  [null, 'samurai', null, 'samurai', null],
  ['pagar', null, 'pagar', null, 'pagar'],
];
const SCALE = { samurai: 1.05, pemanah: 1.05, ninja: 1.12, oni: 0.95, pagar: 1.12, sawah: 1.05 };
const HEIGHT = { samurai: 1.62, pemanah: 1.5, ninja: 1.3, oni: 2.05, pagar: 1.1, sawah: 0.6 };
const MAXHP = { samurai: 12, pemanah: 6, pagar: 10, sawah: 3 };
const DEF = [];
LAYOUT.forEach((row, r) => row.forEach((t, l) => {
  if (!t) return;
  DEF.push({ type: t, lane: l, row: r, x: laneX(l), z: rowZ(r), ph: rnd() * 6, cd: 1 + rnd() * 2, flash: 0, shake: 0, hp: MAXHP[t], max: MAXHP[t], show: 0, atk: -1, regrow: 0, burn: 0,
    stalks: t === 'pagar' ? STALK_X.map(() => ({ up: true, fall: 0 })) : null, turn: 0 });
}));
const turnK = (d) => FACE === 'kamera' ? 0 : FACE === 'musuh' ? 1 : d.turn * d.turn * (3 - 2 * d.turn);
const faceOf = (d) => (TURN_TO[d.type] || 0) * turnK(d);
const alive = (d) => d.type !== 'sawah' && d.hp > 0;
const frontOf = (lane) => { let best = null; for (const d of DEF) if (d.lane === lane && alive(d) && (!best || d.z < best.z)) best = d; return best; };
const ATK = [['ninja', 0], ['ninja', 1], ['oni', 2], ['ninja', 3], ['oni', 4]].map(([type, lane], i) => {
  const max = type === 'ninja' ? 8 : 16;
  return { type, lane, x: laneX(lane), z: type === 'oni' ? ZTOP - 1 - i * 1.2 : ZTOP - 2 - i * 3.5, st: 'walk', t: 0, ph: rnd() * 6, flash: 0, sp: type === 'ninja' ? 1.8 : 0.85, hp: max, max, show: 0, tgt: null };
});
const ARROWS = [], DUST = [];

// ---------- InstancedMesh ----------
const IMS = {}; const RIGS = {}; let ready = false; const info = {}; let PAG = null, FENCE = null;
function makeIM(g, n) {
  const body = new THREE.InstancedMesh(g.body, TOON, n); body.count = 0;
  const ol = new THREE.InstancedMesh(g.ol, OUT, n); ol.instanceMatrix = body.instanceMatrix; ol.count = 0;
  for (const m of [body, ol]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); }
  body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
  return { body, ol, n: 0, pivot: g.pivot };
}
const arrowIM = new THREE.InstancedMesh(colored(new THREE.BoxGeometry(0.05, 0.05, 0.6), '#f3ead4'), new THREE.MeshBasicMaterial({ vertexColors: true }), 60); arrowIM.count = 0; arrowIM.frustumCulled = false; scene.add(arrowIM);
const dustIM = new THREE.InstancedMesh(colored(new THREE.IcosahedronGeometry(0.16, 0), '#ffffff'), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }), 500); dustIM.count = 0; dustIM.frustumCulled = false; dustIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(500 * 3), 3); scene.add(dustIM);
const barGeo = new THREE.PlaneGeometry(0.8, 0.11);
const barBg = new THREE.InstancedMesh(barGeo, new THREE.MeshBasicMaterial({ color: '#1a1a1a', depthTest: false, transparent: true, opacity: 0.85 }), 40);
const barFg = new THREE.InstancedMesh(barGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true }), 40);
barFg.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(40 * 3), 3);
for (const m of [barBg, barFg]) { m.count = 0; m.frustumCulled = false; scene.add(m); } barBg.renderOrder = 10; barFg.renderOrder = 11;
const slashGeo = new THREE.RingGeometry(0.42, 0.7, 20, 1, 0.2, 2.5);
const slashPool = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(slashGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; m.visible = false; scene.add(m); return m; });
const ringGeo = new THREE.RingGeometry(0.3, 0.5, 28).rotateX(-Math.PI / 2);
const ringPool = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#e8dcc0', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); return m; });

// ---------- pagoda (InstancedMesh per lantai, 3 menara) ----------
const PAGODAS = [
  { x: (laneX(0) + laneX(1)) / 2, s: 1.25, max: 300 }, { x: 0, s: 1.0, max: 200 }, { x: (laneX(3) + laneX(4)) / 2, s: 1.25, max: 300 },
].map((p, i) => ({ ...p, hp: p.max, fall: [0, 0, 0], gone: [false, false, false], el: document.getElementById('hp' + i), root: new THREE.Matrix4() }));
const shown = (p) => Math.ceil((p.hp / p.max) * 3 - 1e-6);
function damage(i) {
  const p = PAGODAS[i]; if (!p || p.hp <= 0) return;
  const before = shown(p); p.hp = Math.max(0, Math.round(p.hp - p.max / 3)); const after = shown(p);
  for (let f = before - 1; f >= after; f--) { p.fall[f] = 0.0001; const wp = new THREE.Vector3(0, [0.9, 1.7, 2.5][f], 0).applyMatrix4(p.root); burst(wp.x, wp.y, wp.z, 26, '#d8cdb8', 2.5); }
}
function heal() {
  for (const p of PAGODAS) { p.hp = p.max; p.fall = [0, 0, 0]; p.gone = [false, false, false]; }
  for (const d of DEF) { d.hp = d.max; d.burn = 0; d.regrow = 0; if (d.stalks) d.stalks.forEach((s) => { s.up = true; s.fall = 0; }); }
}
const tmpC = new THREE.Color();
function burst(x, y, z, n, color, sp = 2, rise = false) {
  tmpC.set(color);
  for (let k = 0; k < n && DUST.length < 500; k++) { const a = rnd() * 6.28, s = sp * (0.5 + rnd()); DUST.push({ x, y, z, vx: Math.cos(a) * s * (rise ? 0.15 : 1), vy: rise ? 0.8 + rnd() * 0.8 : 0.8 + rnd() * 2.2, vz: Math.sin(a) * s * (rise ? 0.15 : 1), t: 0, r: tmpC.r, g: tmpC.g, b: tmpC.b, life: rise ? 0.7 + rnd() * 0.5 : 0.6 + rnd() * 0.4, rise, size: rise ? 0.7 : 1 }); }
}
function slashFx(x, y, z, side, color = '#ffffff') { const m = slashPool.find((s) => !s.visible); if (!m) return; m.material.color.set(color); m.visible = true; m.userData = { t: 0, side, x, y, z }; }
function ringFx(x, z) { const m = ringPool.find((s) => !s.visible); if (!m) return; m.visible = true; m.position.set(x, 0.08, z); m.userData = { t: 0 }; }
let shakeT = 0;
function hitDefender(d, dmg) {
  if (!d || d.hp <= 0) return; d.flash = 1; d.shake = 1; d.hp = Math.max(0, d.hp - dmg); d.show = 2;
  if (d.type === 'pagar') { const want = Math.ceil(d.hp / 2); let up = d.stalks.filter((s) => s.up); while (up.length > want) { const s = up[Math.floor(rnd() * up.length)]; s.up = false; s.fall = 0.0001; burst(d.x, 0.6, d.z, 8, '#a8d07a', 1.6); up = d.stalks.filter((q) => q.up); } if (d.hp <= 0) d.regrow = 6; }
  else if (d.type === 'samurai' && d.hp <= 3) d.hp = d.max; // pameran: samurai tidak tumbang
}
function burnSawah(d) { if (d.hp <= 0) return; d.hp -= 1; d.burn = 3; d.flash = 1; burst(d.x, 0.5, d.z, 12, '#ff9a3c', 1.2, true); }

// ---------- galeri ----------
const GZ = -90; const gallery = new THREE.Group(); gallery.position.set(0, 0, GZ); scene.add(gallery);
function addGallery(G, x, z, s, only) {
  const g = new THREE.Group();
  for (const k of Object.keys(G)) {
    if (only && !only.includes(k)) continue;
    const reps = k === 'Pagar_stalk' ? STALK_X.map((sx, i) => [sx, STALK_H[i]]) : [[0, 1]];
    for (const [ox, h] of reps) { const p = new THREE.Group(); p.position.copy(G[k].pivot); p.position.x += ox; p.scale.set(1, h, 1); p.add(new THREE.Mesh(G[k].body, TOON), new THREE.Mesh(G[k].ol, OUT)); g.add(p); }
  }
  g.position.set(x, 0, z); g.scale.setScalar(s); gallery.add(g);
}
{ const f = new THREE.Mesh(new THREE.CircleGeometry(7, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#4f8a3c' })); f.position.set(0, -0.01, -1); gallery.add(f); }

const key = (t) => t[0].toUpperCase() + t.slice(1);
let pickables = [];
Promise.all(NAMES.map(load)).then((list) => {
  const G = {}; list.forEach((gl, i) => { G[NAMES[i]] = groupsOf(gl); });
  for (const t of Object.keys(RIG)) { RIGS[t] = {}; let n = 0; for (const p of RIG[t]) { const g = G[t][key(t) + '_' + p]; RIGS[t][p] = makeIM(g, 12); n += tris(g.body); } info[t] = n; }
  IMS.sawah = makeIM(G.sawah.Sawah, 12); info.sawah = tris(G.sawah.Sawah.body);
  FENCE = { stalk: makeIM(G.pagar.Pagar_stalk, 20), frame: makeIM(G.pagar.Pagar_frame, 6) };
  PAG = {}; for (const n of ['Pagoda_base', 'Pagoda_L1', 'Pagoda_L2', 'Pagoda_L3']) PAG[n] = makeIM(G.pagoda[n], 3);
  pickables = [...Object.values(PAG).map((m) => m.body), IMS.sawah.body];
  [['samurai', -2.4, 2.2], ['pemanah', 0, 2.2], ['ninja', 2.4, 2.2], ['sawah', -2.4, 0], ['pagar', 0, 0], ['oni', 2.4, 0]].forEach(([t, x, z]) => addGallery(G[t], x, z, 1));
  addGallery(G.pagoda, 0, -3.2, 0.8);
  document.getElementById('tri').textContent = `segitiga: samurai ${info.samurai}, oni ${info.oni}`;
  ready = true; placeCamera();
}).catch((e) => { const el = document.getElementById('err'); el.textContent = 'Gagal memuat model: ' + e.message; el.style.display = 'block'; });

// ---------- simulasi pameran ----------
const COMBO = 1.15, ONI_CYCLE = 1.4, SAM_CYCLE = 1.0, BOW_CYCLE = 0.55;
function step(dt) {
  for (const a of ATK) {
    a.flash = Math.max(0, a.flash - dt * 4); a.show = Math.max(0, a.show - dt);
    if (a.st === 'gone') { a.t += dt; if (a.t > 1.2) { a.st = 'walk'; a.z = ZTOP - 1 - rnd() * 4; a.hp = a.max; a.ph = rnd() * 6; burst(a.x, 0.6, a.z + 0.2, 10, '#9aa0a6', 1.5); } continue; }
    const ob = frontOf(a.lane); const stopZ = ob ? ob.z - (a.type === 'oni' ? 1.35 : 1.05) : ZBOT + 0.5;
    if (a.st === 'walk') {
      const prevPh = a.ph; a.ph += dt * (a.type === 'ninja' ? 10 : 4.5); a.z = Math.min(a.z + a.sp * dt, stopZ);
      if (a.type === 'oni' && Math.floor(prevPh / Math.PI) !== Math.floor(a.ph / Math.PI)) burst(a.x + (Math.floor(a.ph / Math.PI) % 2 ? 0.25 : -0.25), 0.08, a.z + 0.2, 4, '#c9b48e', 0.7);
      if (ob && a.z >= stopZ - 0.001) { a.st = 'hit'; a.t = 0; a.tgt = ob; }
      if (!ob && a.z >= ZBOT) { a.st = 'gone'; a.t = 0; }
    } else if (a.st === 'hit') {
      if (!a.tgt || a.tgt.hp <= 0) { a.st = 'walk'; a.tgt = null; continue; }
      const prev = a.t; a.t += dt;
      if (a.type === 'ninja') {
        const T0 = prev % COMBO, T1 = a.t % COMBO;
        for (const [hitAt, side] of [[0.22, 1], [0.5, -1]]) if ((T0 < hitAt && T1 >= hitAt) || (T1 < T0 && hitAt <= T1)) { slashFx(a.x, 0.85, a.z + 0.55, side); burst(a.x, 0.8, a.z + 0.75, 5, '#ffe9a8', 1.6); hitDefender(a.tgt, 1); }
      } else {
        const T0 = prev % ONI_CYCLE, T1 = a.t % ONI_CYCLE, at = 0.72;
        if ((T0 < at && T1 >= at) || (T1 < T0 && at <= T1)) { ringFx(a.x, a.z + 0.9); burst(a.x, 0.12, a.z + 0.9, 16, '#c9b48e', 2.6); shakeT = 0.25; hitDefender(a.tgt, 3); }
      }
    }
  }
  for (const d of DEF) {
    d.flash = Math.max(0, d.flash - dt * 4); d.shake = Math.max(0, d.shake - dt * 4); d.show = Math.max(0, d.show - dt); d.cd -= dt;
    if (d.atk >= 0) d.atk += dt;
    const threat = d.type === 'pemanah' ? ATK.some((a) => a.lane === d.lane && a.st !== 'gone' && a.z < d.z - 1 && a.z > d.z - 7.5) : d.type === 'samurai' ? ATK.some((a) => a.lane === d.lane && a.st !== 'gone' && a.z < d.z && a.z > d.z - 3.2) : false;
    d.turn = threat ? Math.min(1, d.turn + dt * 6) : Math.max(0, d.turn - dt * 3);
    if (d.type === 'pemanah') {
      if (d.atk < 0 && d.cd <= 0) { const tgt = ATK.find((a) => a.lane === d.lane && a.st !== 'gone' && a.z < d.z - 1 && a.z > d.z - 7.5); if (tgt) { d.atk = 0; d.cd = 1.5 + rnd() * 0.6; } else d.cd = 0.3; }
      if (d.atk >= 0.35 && d.atk - dt < 0.35) { const th = faceOf(d), k = SCALE.pemanah, lx = -0.46, lz = 0.16; ARROWS.push({ x: d.x + (lx * Math.cos(th) + lz * Math.sin(th)) * k, z: d.z + (-lx * Math.sin(th) + lz * Math.cos(th)) * k, lane: d.lane }); }
      if (d.atk > BOW_CYCLE) d.atk = -1;
    } else if (d.type === 'samurai') {
      const foe = ATK.find((a) => a.lane === d.lane && a.st !== 'gone' && a.z < d.z && a.z > d.z - 2.6);
      if (d.atk < 0 && foe && d.cd <= 0) { d.atk = 0; d.cd = 0.25; d.foe = foe; }
      if (d.atk >= 0.26 && d.atk - dt < 0.26) { slashFx(d.x, 0.9, d.z - 0.7, rnd() < 0.5 ? 1 : -1, '#fff4d6'); const f = d.foe; if (f && f.st !== 'gone') { f.flash = 1; f.hp -= 2; f.show = 2; burst(f.x, 0.8, f.z + 0.3, 6, '#ffe9a8', 1.6); if (f.hp <= 0) { f.st = 'gone'; f.t = 0; burst(f.x, 0.7, f.z, 18, '#9aa0a6', 2.2); } } }
      if (d.atk > SAM_CYCLE) d.atk = -1;
    } else if (d.type === 'pagar') {
      for (const s of d.stalks) if (s.fall > 0 && s.fall < 1) s.fall = Math.min(1, s.fall + dt / 0.6);
      if (d.hp <= 0) { d.regrow -= dt; if (d.regrow <= 0) { d.hp = d.max; d.stalks.forEach((s) => { s.up = true; s.fall = 0; }); burst(d.x, 0.4, d.z, 10, '#a8d07a', 1.2); } } // pameran: pagar tumbuh lagi
    } else if (d.type === 'sawah' && d.burn > 0) {
      d.burn -= dt; if (rnd() < dt * 18) burst(d.x + (rnd() - 0.5) * 1.2, 0.35, d.z + (rnd() - 0.5) * 1.0, 1, rnd() < 0.5 ? '#ff7a2a' : '#ffd23f', 1, true);
    } else if (d.type === 'sawah' && d.hp <= 0 && rnd() < dt * 3) burst(d.x + (rnd() - 0.5), 0.3, d.z, 1, '#6b6b6b', 0.6, true);
  }
  for (let i = ARROWS.length - 1; i >= 0; i--) {
    const p = ARROWS[i]; p.z -= 13 * dt; const hit = ATK.find((a) => a.lane === p.lane && a.st !== 'gone' && Math.abs(a.z - p.z) < 0.5);
    if (hit) { hit.flash = 1; hit.hp -= 1; hit.show = 2; ARROWS.splice(i, 1); if (hit.hp <= 0) { hit.st = 'gone'; hit.t = 0; burst(hit.x, 0.7, hit.z, 18, '#9aa0a6', 2.2); } }
    else if (p.z < ZTOP - 2) ARROWS.splice(i, 1);
  }
  for (let i = DUST.length - 1; i >= 0; i--) {
    const q = DUST[i]; q.t += dt; if (!q.rise) q.vy -= 6 * dt; q.x += q.vx * dt; q.y = Math.max(0.05, q.y + q.vy * dt); q.z += q.vz * dt; if (q.t > q.life) DUST.splice(i, 1);
  }
  for (const s of slashPool) if (s.visible) { s.userData.t += dt; if (s.userData.t > 0.28) s.visible = false; }
  for (const r of ringPool) if (r.visible) { r.userData.t += dt; const k = r.userData.t / 0.45; r.scale.setScalar(1 + k * 3.2); r.material.opacity = 0.75 * (1 - k); if (k >= 1) r.visible = false; }
  for (const p of PAGODAS) for (let f = 0; f < 3; f++) if (p.fall[f] > 0 && !p.gone[f]) { p.fall[f] += dt / 0.7; if (p.fall[f] >= 1) p.gone[f] = true; }
  shakeT = Math.max(0, shakeT - dt);
}

// ---------- pose (radian per bagian: [x, y, z]; untuk kaki x negatif = melangkah ke depan) ----------
const Z3 = () => [0, 0, 0];
function basePose() { return { torso: Z3(), head: Z3(), scarf: Z3(), armL: Z3(), armR: Z3(), legL: Z3(), legR: Z3(), bob: 0 }; }
function ninjaPose(a) {
  const P = basePose();
  if (a.st === 'walk') {
    const s = Math.sin(a.ph), c = Math.cos(a.ph);
    P.legL[0] = -s * 0.8; P.legR[0] = s * 0.8; P.armL[0] = s * 0.75; P.armR[0] = -s * 0.75; P.armL[2] = -0.1; P.armR[2] = 0.1;
    P.torso[0] = 0.25; P.torso[1] = s * 0.14; P.head[0] = -0.15; P.head[1] = -s * 0.1;
    P.scarf[0] = -0.35 + Math.sin(a.ph * 2) * 0.25; P.scarf[1] = Math.sin(a.ph * 1.3) * 0.25; P.bob = Math.abs(c) * 0.1;
  } else {
    const T = a.t % COMBO;
    P.legL[0] = -0.5; P.legR[0] = 0.4; P.torso[0] = 0.2; P.head[0] = -0.12; P.scarf[0] = -0.2 + Math.sin(a.t * 9) * 0.2; P.armL[0] = -0.7; P.armL[2] = -0.25;
    P.armR[0] = seg(T, [[0, 0], [0.14, -2.4], [0.26, 0.5], [0.42, -2.1], [0.54, 0.6], [0.84, 0]]);
    P.armR[2] = seg(T, [[0, 0], [0.14, 0.6], [0.26, -0.5], [0.42, -0.7], [0.54, 0.6], [0.84, 0]]);
    P.torso[1] = seg(T, [[0, 0], [0.14, -0.3], [0.26, 0.35], [0.42, 0.2], [0.54, -0.35], [0.84, 0]]);
    P.bob = (T > 0.14 && T < 0.3) || (T > 0.42 && T < 0.58) ? 0.06 : 0;
  }
  return P;
}
function oniPose(a) {
  const P = basePose();
  if (a.st === 'walk') {
    const s = Math.sin(a.ph), c = Math.cos(a.ph);
    P.legL[0] = -s * 0.45; P.legR[0] = s * 0.45; P.torso[2] = s * 0.1; P.torso[0] = 0.06; P.head[2] = -s * 0.06;
    P.armL[0] = s * 0.35; P.armR[0] = -s * 0.15 - 0.1; P.bob = Math.abs(c) * 0.07;
  } else {
    const T = a.t % ONI_CYCLE;
    P.armR[0] = seg(T, [[0, 0], [0.6, -0.9], [0.72, 1.8], [1.0, 1.6], [1.4, 0]]);
    P.armR[2] = seg(T, [[0, 0], [0.6, -0.15], [0.72, 0.1], [1.4, 0]]);
    P.torso[0] = seg(T, [[0, 0.05], [0.6, -0.24], [0.72, 0.35], [1.0, 0.3], [1.4, 0.05]]);
    P.head[0] = seg(T, [[0, 0], [0.6, 0.12], [0.72, -0.15], [1.4, 0]]);
    P.armL[0] = seg(T, [[0, 0], [0.6, -0.4], [0.72, 0.3], [1.4, 0]]);
    P.legL[0] = -0.3; P.legR[0] = 0.2; P.bob = T > 0.7 && T < 0.9 ? -0.06 : 0;
  }
  return P;
}
function samuraiPose(d, t) {
  const P = basePose(); const br = Math.sin(t * 2.2 + d.ph);
  P.torso[1] = Math.sin(t * 1.1 + d.ph) * 0.05; P.head[0] = br * 0.03; P.armR[0] = br * 0.05; P.armL[0] = -br * 0.04;
  if (d.atk >= 0) {
    const T = d.atk;
    P.armR[0] = seg(T, [[0, 0], [0.2, -0.85], [0.32, 2.0], [0.6, 1.75], [1.0, 0]]);
    P.armR[2] = seg(T, [[0, 0], [0.2, -0.4], [0.32, 0.5], [0.6, 0.4], [1.0, 0]]);
    P.torso[1] = seg(T, [[0, 0], [0.2, 0.25], [0.32, -0.35], [0.6, -0.25], [1.0, 0]]);
    P.torso[0] = seg(T, [[0, 0], [0.2, -0.06], [0.32, 0.15], [1.0, 0]]);
    P.head[1] = seg(T, [[0, 0], [0.2, -0.15], [0.32, 0.2], [1.0, 0]]);
  }
  return P;
}
const CANT = +(Q.get('miring') || 0.75);
function pemanahPose(d, t) {
  const P = basePose(); const br = Math.sin(t * 2.2 + d.ph); const k = turnK(d);
  P.head[0] = br * 0.03; P.armR[0] = br * 0.04; P.armL[0] = CANT * k; P.head[1] = -0.5 * k; // busur dimiringkan, kepala menoleh ke sasaran
  if (d.atk >= 0) {
    const T = d.atk;
    P.armR[0] = seg(T, [[0, 0], [0.3, -1.4], [0.36, -1.0], [0.55, 0]]);
    P.armR[1] = seg(T, [[0, 0], [0.3, -1.0], [0.36, -0.3], [0.55, 0]]);
    P.armL[2] = seg(T, [[0, 0], [0.3, -0.12], [0.36, 0.05], [0.55, 0]]);
    P.torso[1] = seg(T, [[0, 0], [0.3, -0.12], [0.55, 0]]);
  }
  return P;
}

// ---------- gambar ----------
let LEAN = 0.74;
const mat4 = new THREE.Matrix4(), U = new THREE.Matrix4(), TM = new THREE.Matrix4(), PM = new THREE.Matrix4(), R4 = new THREE.Matrix4(), T4 = new THREE.Matrix4(), S4 = new THREE.Matrix4();
const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color(), v3 = new THREE.Vector3(), up = new THREE.Vector3(), XAX = new THREE.Vector3(1, 0, 0);
function glowCol(g, dark = 1) { return col.setRGB((1 + g * 0.9) * dark, (1 + g * 0.3) * dark, (1 + g * 0.3) * dark); }
function rootM(x, y, z, rz, s, sy = 1, ry = 0) { pos.set(x, y, z); quat.setFromEuler(eul.set(-LEAN, ry, rz)); scl.set(s, s * sy, s); return U.compose(pos, quat, scl); }
function emit(im, m, glow, dark = 1) { im.body.setMatrixAt(im.n, m); im.body.setColorAt(im.n, glowCol(glow, dark)); im.n++; }
const DBG = {}; // uji pose dari luar (window.__bs.dbg)
function putRig(type, root, P, glow) {
  if (DBG[type]) Object.assign(P, DBG[type]);
  const R = RIGS[type]; const pv = (n) => R[n].pivot;
  T4.makeTranslation(pv('torso').x, pv('torso').y, pv('torso').z); R4.makeRotationFromEuler(eul.set(...P.torso)); TM.multiplyMatrices(root, T4).multiply(R4); emit(R.torso, TM, glow);
  for (const n of RIG[type]) {
    if (n === 'torso') continue; const onRoot = ON_ROOT.has(n);
    v3.copy(pv(n)); if (!onRoot) v3.sub(pv('torso'));
    T4.makeTranslation(v3.x, v3.y, v3.z); R4.makeRotationFromEuler(eul.set(...P[n])); PM.multiplyMatrices(onRoot ? root : TM, T4).multiply(R4); emit(R[n], PM, glow);
  }
}
let nb = 0;
function bar(x, z, h, f, enemy) {
  if (nb >= 40) return;
  up.set(0, h + 0.25, 0).applyAxisAngle(XAX, -LEAN);
  pos.set(x + up.x, up.y, z + up.z); scl.set(1, 1, 1); mat4.compose(pos, camera.quaternion, scl); barBg.setMatrixAt(nb, mat4);
  v3.set(-0.4 * (1 - f), 0, 0).applyQuaternion(camera.quaternion); pos.add(v3); scl.set(Math.max(0.02, f), 1, 1); mat4.compose(pos, camera.quaternion, scl); barFg.setMatrixAt(nb, mat4);
  barFg.setColorAt(nb, col.set(enemy ? '#ff4d4d' : '#3fd68a')); nb++;
}
const sawahOrder = [];
function finishIM(im) { im.body.count = im.ol.count = im.n; im.body.instanceMatrix.needsUpdate = true; im.body.instanceColor.needsUpdate = true; }
function draw(t) {
  if (!ready) return;
  camera.updateMatrixWorld();
  for (const t2 in RIGS) for (const p in RIGS[t2]) RIGS[t2][p].n = 0;
  IMS.sawah.n = 0; FENCE.stalk.n = 0; FENCE.frame.n = 0; for (const k in PAG) PAG[k].n = 0; nb = 0; sawahOrder.length = 0;
  for (const d of DEF) {
    const sh = Math.sin(t * 60) * 0.06 * d.shake; const s = SCALE[d.type];
    if (d.type === 'sawah') {
      const dark = d.hp >= d.max ? 1 : 0.28 + 0.72 * (d.hp / d.max); sawahOrder.push(d);
      emit(IMS.sawah, rootM(d.x, 0, d.z, 0, s), d.flash, dark);
    } else if (d.type === 'pagar') {
      const root = rootM(d.x, 0, d.z, sh, s); emit(FENCE.frame, root, d.flash);
      const pv = FENCE.stalk.pivot;
      d.stalks.forEach((st, i) => {
        if (!st.up && st.fall >= 1) return;
        const f = st.up ? 0 : st.fall;
        T4.makeTranslation(STALK_X[i] + pv.x, pv.y - f * f * 0.25, pv.z); R4.makeRotationFromEuler(eul.set(-f * 1.35, 0, (i % 2 ? 1 : -1) * f * 0.3)); S4.makeScale(1, STALK_H[i] * (1 - f * 0.2), 1);
        PM.multiplyMatrices(root, T4).multiply(R4).multiply(S4); emit(FENCE.stalk, PM, d.flash);
      });
    } else {
      const P = d.type === 'samurai' ? samuraiPose(d, t) : pemanahPose(d, t);
      putRig(d.type, rootM(d.x, 0, d.z, sh, s, 1, faceOf(d)), P, d.flash);
      if (d.show > 0) bar(d.x, d.z, HEIGHT[d.type] * s, d.hp / d.max, false);
    }
  }
  for (const a of ATK) {
    if (a.st === 'gone' || a.z < ZTOP - 0.5) continue;
    const P = a.type === 'ninja' ? ninjaPose(a) : oniPose(a);
    putRig(a.type, rootM(a.x, P.bob, a.z, 0, SCALE[a.type]), P, a.flash);
    if (a.show > 0) bar(a.x, a.z, HEIGHT[a.type] * SCALE[a.type], Math.max(0, a.hp) / a.max, true);
  }
  // pagoda: matriks akar per menara, lantai yang runtuh turun-miring-mengecil lalu hilang
  const pl = camMode === 'galeri' ? 0 : LEAN * 0.9;
  PAGODAS.forEach((p) => {
    pos.set(p.x, 0, PZ); quat.setFromEuler(eul.set(-pl, 0, 0)); scl.setScalar(p.s); p.root.compose(pos, quat, scl);
    emit(PAG.Pagoda_base, p.root, 0);
    ['Pagoda_L1', 'Pagoda_L2', 'Pagoda_L3'].forEach((n, f) => {
      if (p.gone[f]) { S4.makeScale(0, 0, 0); PM.multiplyMatrices(p.root, S4); emit(PAG[n], PM, 0); return; }
      const k = Math.min(1, p.fall[f]); T4.makeTranslation(0, -k * k * 1.2, 0); R4.makeRotationFromEuler(eul.set(0, 0, Math.sin(k * 9) * 0.12 * (1 - k))); S4.makeScale(1 - k * 0.35, 1 - k * 0.35, 1 - k * 0.35);
      PM.multiplyMatrices(p.root, T4).multiply(R4).multiply(S4); emit(PAG[n], PM, 0);
    });
  });
  for (const t2 in RIGS) for (const p in RIGS[t2]) finishIM(RIGS[t2][p]);
  finishIM(IMS.sawah); finishIM(FENCE.stalk); finishIM(FENCE.frame); for (const k in PAG) finishIM(PAG[k]);
  barBg.count = barFg.count = nb; barBg.instanceMatrix.needsUpdate = true; barFg.instanceMatrix.needsUpdate = true; barFg.instanceColor.needsUpdate = true;
  ARROWS.forEach((p, i) => { mat4.makeTranslation(p.x, 0.9, p.z); arrowIM.setMatrixAt(i, mat4); }); arrowIM.count = ARROWS.length; arrowIM.instanceMatrix.needsUpdate = true;
  DUST.forEach((q, i) => { const s = q.size * (1.1 - q.t / q.life); pos.set(q.x, q.y, q.z); quat.setFromEuler(eul.set(q.t * 5, q.t * 7, 0)); scl.set(s, s, s); mat4.compose(pos, quat, scl); dustIM.setMatrixAt(i, mat4); dustIM.setColorAt(i, col.setRGB(q.r, q.g, q.b)); });
  dustIM.count = DUST.length; dustIM.instanceMatrix.needsUpdate = true; dustIM.instanceColor.needsUpdate = true;
  for (const s of slashPool) if (s.visible) { const u = s.userData, k = u.t / 0.28; s.position.set(u.x, u.y, u.z); s.quaternion.copy(camera.quaternion); s.rotateZ(u.side > 0 ? -0.6 - k * 0.8 : Math.PI + 0.6 + k * 0.8); s.scale.setScalar(0.85 + k * 0.4); s.material.opacity = 0.9 * (1 - k); }
  PAGODAS.forEach((p) => {
    v3.set(0, 1.0 + shown(p) * 0.95, 0).applyMatrix4(p.root).project(camera);
    const vis = camMode !== 'galeri' && v3.z < 1 && v3.x > -1.1 && v3.x < 1.1; p.el.style.display = vis ? 'block' : 'none';
    if (vis) {
      p.el.style.left = ((v3.x + 1) / 2 * innerWidth) + 'px'; p.el.style.top = ((1 - v3.y) / 2 * innerHeight) + 'px';
      const f = p.hp / p.max; p.el.firstChild.textContent = `${p.hp}/${p.max}`;
      const b = p.el.querySelector('b'); b.style.width = (f * 100) + '%'; b.style.background = f > 0.67 ? '#3fd68a' : f > 0.34 ? '#ffd23f' : '#ff5a4f';
    }
  });
}

// ---------- kamera ----------
let camMode = 'tegak';
// kamera dekat: ninja jalur 1 dari luar kiri, oni jalur 5 dari luar kanan, samurai jalur 2 baris 4 lewat celah jalur 1 (bisa diputar dengan jari)
const CLOSE = { ninja: { a: 0, side: -1, dist: 5.6, depth: 4.0, h: 2.8, ty: 0.75 }, oni: { a: 4, side: 1, dist: 6.6, depth: 4.6, h: 3.6, ty: 1.05 }, samurai: { lane: 1, row: 3, side: -1, dist: 5.4, depth: 1.3, h: 2.5, ty: 0.85 } };
const controls = new OrbitControls(camera, canvas); controls.enabled = false; controls.enableDamping = true; controls.autoRotateSpeed = 0.8;
const camBase = new THREE.Vector3();
function placeCamera() {
  const w = innerWidth, h = innerHeight; camera.aspect = w / h;
  if (camMode === 'galeri' || CLOSE[camMode]) {
    camera.clearViewOffset(); LEAN = 0;
    if (camMode === 'galeri') { controls.target.set(0, 1.0, GZ - 0.4); const gd = 9.5 * Math.max(1, 0.85 / camera.aspect); camera.position.set(0, 1.0 + gd * 0.45, GZ - 0.4 + gd); }
    else {
      const C = CLOSE[camMode], k = Math.max(1, 0.75 / camera.aspect); const a = C.a != null ? ATK[C.a] : null;
      const x = a ? a.x : laneX(C.lane), z = a ? (a.st === 'gone' ? rowZ(4) - 1.3 : a.z + 1.2) : rowZ(C.row) - 0.7;
      controls.target.set(x - 0.3 * C.side, C.ty, z); camera.position.set(x + C.side * C.dist * k, C.h, z + C.depth * k);
    }
    controls.enabled = true; controls.update(); camera.updateProjectionMatrix(); camBase.copy(camera.position); return;
  }
  controls.enabled = false;
  const tilt = camMode === 'tegak' ? 1.36 : 1.02; LEAN = Math.max(0, tilt - 0.62);
  const needW = LANES * LW + 1.3; const fov = THREE.MathUtils.degToRad(camera.fov);
  const span = PZ + 2.6 - (ZTOP - 1);
  const dW = needW / (2 * Math.tan(fov / 2) * camera.aspect); const dH = (span * Math.sin(tilt) * 0.92) / (2 * Math.tan(fov / 2));
  const top = 92, bot = (document.querySelector('.panel')?.offsetHeight || 150) + 14; const usable = Math.max(0.4, (h - top - bot) / h);
  const d = Math.max(dW, dH / usable); const cz = (PZ + 2.6 + ZTOP - 1) / 2 + (camMode === 'miring' ? 1.6 : 0);
  camera.position.set(0, Math.sin(tilt) * d, cz + Math.cos(tilt) * d); camera.lookAt(0, 0, cz); camBase.copy(camera.position);
  camera.setViewOffset(w, h, 0, (bot - top) / 2, w, h); camera.updateProjectionMatrix();
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); placeCamera(); }
function setQuality(q) { const dpr = devicePixelRatio || 1; renderer.setPixelRatio(q === 'tinggi' ? Math.min(dpr, 2) : 1); renderer.shadowMap.enabled = q === 'tinggi' && SHADOWS; sun.castShadow = q === 'tinggi' && SHADOWS; scene.traverse((o) => { if (o.isMesh) o.castShadow = SHADOWS && o.material === TOON; if (o.material) [].concat(o.material).forEach((mm) => { mm.needsUpdate = true; }); }); resize(); resetStats(); }
addEventListener('resize', resize);
const startQ = (devicePixelRatio || 1) > 2.5 && Math.min(screen.width, screen.height) < 500 ? 'hemat' : 'tinggi';
document.querySelector(`[data-q="${startQ}"]`).classList.add('on');
let paused = false;
document.querySelector('.panel').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.cam) { camMode = b.dataset.cam; controls.autoRotate = camMode === 'galeri'; placeCamera(); }
  if (b.dataset.q) setQuality(b.dataset.q);
  if (b.dataset.a === 'heal') heal();
  if (b.dataset.a === 'pause') { paused = !paused; b.textContent = paused ? '▶ Lanjut' : '⏸ Jeda'; }
  if (b.dataset.a === 'reset') resetStats();
  const g = b.dataset.cam ? 'cam' : b.dataset.q ? 'q' : null;
  if (g) document.querySelectorAll(`[data-${g}]`).forEach((x) => x.classList.toggle('on', x === b));
});
// ketuk pagoda = runtuh satu lantai; ketuk sawah = terbakar satu tahap
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let downAt = null;
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || camMode === 'galeri' || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 12) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(pickables, false)[0]; if (!hit) return;
  if (hit.object === IMS.sawah.body) { const d = sawahOrder[hit.instanceId]; if (d) burnSawah(d); } else damage(hit.instanceId);
});

// ---------- fps ----------
let frames = 0, acc = 0, hist = [], worst = Infinity, warm = 0;
const fpsEl = document.getElementById('fps'), avgEl = document.getElementById('avg'), cntEl = document.getElementById('cnt');
function resetStats() { hist = []; worst = Infinity; warm = 1.5; }
const clock = new THREE.Clock(); let running = true, tt = 0;
function frame(dt) {
  if (!paused) { tt += dt; step(dt); }
  const C = CLOSE[camMode];
  if (C && C.a != null && ready) { const a = ATK[C.a]; if (a.st !== 'gone') { v3.set(a.x - 0.3 * C.side, C.ty, a.z + 1.2).sub(controls.target).multiplyScalar(Math.min(1, dt * 6)); controls.target.add(v3); camera.position.add(v3); } }
  draw(tt); if (controls.enabled) controls.update(); else camera.position.copy(camBase);
  let sx = 0, sz = 0; if (shakeT > 0) { sx = (Math.random() - 0.5) * 0.12; sz = (Math.random() - 0.5) * 0.12; camera.position.x += sx; camera.position.z += sz; }
  renderer.render(scene, camera); camera.position.x -= sx; camera.position.z -= sz;
}
function loop() {
  if (!running) return;
  const dt = Math.min(0.05, clock.getDelta()); frame(dt);
  frames++; acc += dt; warm -= dt;
  if (acc >= 0.5) {
    const f = frames / acc; frames = 0; acc = 0; fpsEl.textContent = `${Math.round(f)} fps`;
    if (warm <= 0) { hist.push(f); if (hist.length > 10) hist.shift(); worst = Math.min(worst, f); }
    if (hist.length) avgEl.textContent = `rata-rata ${Math.round(hist.reduce((a, b) => a + b, 0) / hist.length)} · terendah ${Math.round(worst)}`;
    cntEl.textContent = `${DEF.length} penjaga · ${ATK.filter((a) => a.st !== 'gone').length} penyerang`;
  }
  requestAnimationFrame(loop);
}
setQuality(startQ); loop();
window.__bs = { sim: (dt = 1 / 30, n = 1) => { for (let k = 0; k < n; k++) { tt += dt; step(dt); } }, ready: () => ready, stop: () => { running = false; }, frame: (dt = 1 / 60, n = 1) => { for (let k = 0; k < n; k++) frame(dt); }, setCam: (m) => { camMode = m; controls.autoRotate = false; placeCamera(); }, damage, heal, burn: (i) => burnSawah(DEF.filter((d) => d.type === 'sawah')[i]), info: () => info, atk: ATK, def: DEF, dbg: DBG, renderer, scene, camera, controls, look: (x, y, z, cx, cy, cz) => { camMode = "lihat"; LEAN = 0; camera.clearViewOffset(); controls.enabled = true; controls.target.set(x, y, z); camera.position.set(cx, cy, cz); controls.update(); camera.updateProjectionMatrix(); camBase.copy(camera.position); } };
