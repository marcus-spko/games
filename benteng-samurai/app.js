// Benteng Samurai v0.1 — tampilan main (1 pemain melawan bot, tanpa internet).
// Aturan & bot ada di engine.js; berkas ini hanya menggambar papan 3D pemain, peta mini papan lawan, kartu, dan efek.
// Model dari Blender (tools/blender/) ada di models/*.glb; cara gambar sama dengan lab/benteng-samurai-3d.
import * as THREE from 'three';
import { mergeGeometries } from '../lab/diorama-3d/vendor/BufferGeometryUtils.js';
import { GLTFLoader } from '../lab/diorama-3d/vendor/GLTFLoader.js';
import * as E from './engine.js';

const Q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const canvas = $('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('err').style.display = 'block'; throw e; }
const scene = new THREE.Scene(); scene.background = new THREE.Color('#1d2a1c');
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);
let seedFx = 12345; const rnd = () => ((seedFx = (seedFx * 1664525 + 1013904223) >>> 0) / 4294967296);
const ease = (a, b, t) => a + (b - a) * (t * t * (3 - 2 * t));
function seg(T, keys) { if (T <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return ease(v0, v1, (T - t0) / (t1 - t0)); } return keys[keys.length - 1][1]; }

// ---------- papan ----------
const LANES = 5, LW = 2.2;
const laneX = (l) => (l - 2) * LW;
const Z = (y) => 8.35 - 1.9 * y; // y mesin → z dunia
const ZTOP = Z(E.SPAWN_Y) - 0.6, ZBOT = 9.0, PZ = 10.9, PEND = PZ + 2.0; // ujung atas jalur, ujung bawah jalur, pagoda, ujung alun-alun
const rowZ = (r) => Z(r + 0.5);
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
const OUT = new THREE.MeshBasicMaterial({ color: '#1b0f14' });
const VC = new THREE.MeshLambertMaterial({ vertexColors: true });
{
  const parts = []; const W = LANES * LW;
  parts.push(colored(new THREE.BoxGeometry(W + 2, 0.6, PEND + 0.4 - (ZTOP - 3)), '#7a5b3a', M(0, -0.32, (PEND + 0.4 + ZTOP - 3) / 2)));
  for (let i = 0; i < LANES; i++) {
    parts.push(colored(new THREE.BoxGeometry(LW - 0.12, 0.08, ZBOT - ZTOP), i % 2 ? '#4f8a3c' : '#579443', M(laneX(i), 0, (ZBOT + ZTOP) / 2)));
    for (let r = 0; r < 6; r++) parts.push(colored(new THREE.BoxGeometry(LW - 0.24, 0.03, 1.78), (i + r) % 2 ? '#6aa955' : '#619f4d', M(laneX(i), 0.05, rowZ(r))));
  }
  parts.push(colored(new THREE.BoxGeometry(W, 0.03, ZTOP - Z(6) < 0 ? Z(6) - ZTOP : 0.1), '#8a6a45', M(0, 0.05, (Z(6) + ZTOP) / 2)));
  parts.push(colored(new THREE.BoxGeometry(W + 1.6, 0.05, PEND - ZBOT), '#b9a98a', M(0, 0.03, (PEND + ZBOT) / 2)));
  for (let i = 0; i <= LANES; i++) parts.push(colored(new THREE.BoxGeometry(0.14, 0.16, ZBOT - ZTOP), '#a77b4a', M(laneX(i) - LW / 2, 0.07, (ZBOT + ZTOP) / 2)));
  scene.add(new THREE.Mesh(mergeGeometries(parts, false), VC));
}
scene.add(new THREE.HemisphereLight('#ffffff', '#6b7a55', 1.25));
const sun = new THREE.DirectionalLight('#fff6ee', 1.9); sun.position.set(6, 22, 12); scene.add(sun);

// ---------- model ----------
const NAMES = ['samurai', 'pemanah', 'ninja', 'oni', 'pagar', 'sawah', 'pagoda'];
const loader = new GLTFLoader();
const load = (n) => new Promise((res, rej) => loader.load(`./models/${n}.glb`, res, undefined, rej));
function groupsOf(gltf) {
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
const RIG = { samurai: ['torso', 'head', 'armL', 'armR'], pemanah: ['torso', 'head', 'armL', 'armR'], ninja: ['torso', 'head', 'scarf', 'armL', 'armR', 'legL', 'legR'], oni: ['torso', 'head', 'armL', 'armR', 'legL', 'legR'] };
const ON_ROOT = new Set(['torso', 'legL', 'legR']);
const STALK_X = [-0.66, -0.33, 0, 0.33, 0.66], STALK_H = [0.98, 1.08, 1.02, 1.12, 0.96];
const SCALE = { samurai: 1.05, pemanah: 1.05, ninja: 1.12, oni: 0.95, pagar: 1.12, sawah: 1.05 };
const HEIGHT = { samurai: 1.62, pemanah: 1.5, ninja: 1.3, oni: 2.05 };
const TURN_TO = { samurai: Math.PI, pemanah: -Math.PI / 2 }; // pilihan C: berbalik ke musuh saat ada lawan; pemanah menyamping
const PAG_S = [1.0, 0.85, 1.0];
const key = (t) => t[0].toUpperCase() + t.slice(1);
function makeIM(g, n) {
  const body = new THREE.InstancedMesh(g.body, TOON, n); body.count = 0;
  const ol = new THREE.InstancedMesh(g.ol, OUT, n); ol.instanceMatrix = body.instanceMatrix; ol.count = 0;
  for (const m of [body, ol]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); }
  body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
  return { body, ol, n: 0, cap: n, pivot: g.pivot };
}
const RIGS = {}; let SAWAH = null, FENCE = null, PAG = null, GL = null, THUMBS = {};
const CAP = { samurai: 30, pemanah: 30, ninja: 60, oni: 24 };

// efek
const arrowIM = new THREE.InstancedMesh(colored(new THREE.BoxGeometry(0.05, 0.05, 0.6), '#f3ead4'), new THREE.MeshBasicMaterial({ vertexColors: true }), 160); arrowIM.count = 0; arrowIM.frustumCulled = false; scene.add(arrowIM);
const dustIM = new THREE.InstancedMesh(colored(new THREE.IcosahedronGeometry(0.16, 0), '#ffffff'), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }), 600); dustIM.count = 0; dustIM.frustumCulled = false; dustIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(600 * 3), 3); scene.add(dustIM);
const barGeo = new THREE.PlaneGeometry(0.8, 0.11);
const barBg = new THREE.InstancedMesh(barGeo, new THREE.MeshBasicMaterial({ color: '#1a1a1a', depthTest: false, transparent: true, opacity: 0.85 }), 60);
const barFg = new THREE.InstancedMesh(barGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true }), 60);
barFg.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(60 * 3), 3);
for (const m of [barBg, barFg]) { m.count = 0; m.frustumCulled = false; scene.add(m); } barBg.renderOrder = 10; barFg.renderOrder = 11;
const slashGeo = new THREE.RingGeometry(0.42, 0.7, 20, 1, 0.2, 2.5);
const slashPool = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(slashGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; m.visible = false; scene.add(m); return m; });
const ringGeo = new THREE.RingGeometry(0.3, 0.5, 28).rotateX(-Math.PI / 2);
const ringPool = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: '#e8dcc0', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; scene.add(m); return m; });
// petak sorotan (tempat pasang) dan jalur sorotan (Hujan Panah)
const cellIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(LW - 0.34, 1.62).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.3, depthWrite: false }), 30); cellIM.count = 0; scene.add(cellIM);
const laneIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(LW - 0.24, 1.9 * E.SPAWN_Y).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7fb8ff', transparent: true, opacity: 0.22, depthWrite: false }), 5); laneIM.count = 0; scene.add(laneIM);

// ---------- pose ----------
const Z3 = () => [0, 0, 0];
const basePose = () => ({ torso: Z3(), head: Z3(), scarf: Z3(), armL: Z3(), armR: Z3(), legL: Z3(), legR: Z3(), bob: 0 });
function walkNinja(P, ph) {
  const s = Math.sin(ph), c = Math.cos(ph);
  P.legL[0] = -s * 0.8; P.legR[0] = s * 0.8; P.armL[0] = s * 0.75; P.armR[0] = -s * 0.75; P.armL[2] = -0.1; P.armR[2] = 0.1;
  P.torso[0] = 0.25; P.torso[1] = s * 0.14; P.head[0] = -0.15; P.head[1] = -s * 0.1;
  P.scarf[0] = -0.35 + Math.sin(ph * 2) * 0.25; P.scarf[1] = Math.sin(ph * 1.3) * 0.25; P.bob = Math.abs(c) * 0.1;
}
function ninjaPose(a) {
  const P = basePose(); const C = E.UNITS.ninja.cycle;
  if (a.st === 'walk' || (a.st === 'siege' && a.moving)) walkNinja(P, a.ph);
  else if (a.st === 'jump') {
    const k = Math.min(1, a.t / E.JUMP.sec);
    P.legL[0] = -1.4; P.legR[0] = -1.1; P.armL[0] = -2.2; P.armR[0] = -2.0; P.torso[0] = 0.5; P.head[0] = -0.3; P.scarf[0] = -0.9; P.bob = Math.sin(Math.PI * k) * 1.25;
  } else {
    const T = a.t % C;
    P.legL[0] = -0.5; P.legR[0] = 0.4; P.torso[0] = 0.2; P.head[0] = -0.12; P.scarf[0] = -0.2 + Math.sin(a.t * 9) * 0.2; P.armL[0] = -0.7; P.armL[2] = -0.25;
    P.armR[0] = seg(T, [[0, 0], [0.14, -2.4], [0.26, 0.5], [0.42, -2.1], [0.54, 0.6], [0.84, 0]]);
    P.armR[2] = seg(T, [[0, 0], [0.14, 0.6], [0.26, -0.5], [0.42, -0.7], [0.54, 0.6], [0.84, 0]]);
    P.torso[1] = seg(T, [[0, 0], [0.14, -0.3], [0.26, 0.35], [0.42, 0.2], [0.54, -0.35], [0.84, 0]]);
    P.bob = (T > 0.14 && T < 0.3) || (T > 0.42 && T < 0.58) ? 0.06 : 0;
  }
  return P;
}
function oniPose(a) {
  const P = basePose(); const C = E.UNITS.oni.cycle;
  if (a.st === 'walk' || (a.st === 'siege' && a.moving)) {
    const s = Math.sin(a.ph), c = Math.cos(a.ph);
    P.legL[0] = -s * 0.45; P.legR[0] = s * 0.45; P.torso[2] = s * 0.1; P.torso[0] = 0.06; P.head[2] = -s * 0.06;
    P.armL[0] = s * 0.35; P.armR[0] = -s * 0.15 - 0.1; P.bob = Math.abs(c) * 0.07;
  } else {
    const T = a.t % C;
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
  const P = basePose(); const br = Math.sin(t * 2.2 + d.id);
  P.torso[1] = Math.sin(t * 1.1 + d.id) * 0.05; P.head[0] = br * 0.03; P.armR[0] = br * 0.05; P.armL[0] = -br * 0.04;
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
function pemanahPose(d, t, k) {
  const P = basePose(); const br = Math.sin(t * 2.2 + d.id);
  P.head[0] = br * 0.03; P.armR[0] = br * 0.04; P.armL[0] = 0.75 * k; P.head[1] = -0.5 * k;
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
const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), upv = new THREE.Vector3(), XAX = new THREE.Vector3(1, 0, 0), ZAX = new THREE.Vector3(0, 0, 1);
const glowCol = (g, dark = 1) => col.setRGB((1 + g * 0.9) * dark, (1 + g * 0.3) * dark, (1 + g * 0.3) * dark);
function rootM(x, y, z, rz, s, ry = 0) { pos.set(x, y, z); quat.setFromEuler(eul.set(-LEAN, ry, rz)); scl.set(s, s, s); return U.compose(pos, quat, scl); }
function emit(im, m, glow, dark = 1) { if (im.n >= im.cap) return; im.body.setMatrixAt(im.n, m); im.body.setColorAt(im.n, glowCol(glow, dark)); im.n++; }
function putRig(type, root, P, glow) {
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
  if (nb >= 60) return;
  upv.set(0, h + 0.25, 0).applyAxisAngle(XAX, -LEAN);
  pos.set(x + upv.x, upv.y, z + upv.z); scl.set(1, 1, 1); mat4.compose(pos, camera.quaternion, scl); barBg.setMatrixAt(nb, mat4);
  v3.set(-0.4 * (1 - f), 0, 0).applyQuaternion(camera.quaternion); pos.add(v3); scl.set(Math.max(0.02, f), 1, 1); mat4.compose(pos, camera.quaternion, scl); barFg.setMatrixAt(nb, mat4);
  barFg.setColorAt(nb, col.set(enemy ? '#ff4d4d' : '#3fd68a')); nb++;
}
const DUST = [], SHOTS = [], RAINS = [];
const tmpC = new THREE.Color();
function burst(x, y, z, n, color, sp = 2, rise = false) {
  tmpC.set(color);
  for (let k = 0; k < n && DUST.length < 600; k++) { const a = rnd() * 6.28, s = sp * (0.5 + rnd()); DUST.push({ x, y, z, vx: Math.cos(a) * s * (rise ? 0.15 : 1), vy: rise ? 0.8 + rnd() * 0.8 : 0.8 + rnd() * 2.2, vz: Math.sin(a) * s * (rise ? 0.15 : 1), t: 0, r: tmpC.r, g: tmpC.g, b: tmpC.b, life: rise ? 0.7 + rnd() * 0.5 : 0.6 + rnd() * 0.4, rise, size: rise ? 0.7 : 1 }); }
}
function slashFx(x, y, z, side, color = '#ffffff') { const m = slashPool.find((s) => !s.visible); if (!m) return; m.material.color.set(color); m.visible = true; m.userData = { t: 0, side, x, y, z }; }
function ringFx(x, z) { const m = ringPool.find((s) => !s.visible); if (!m) return; m.visible = true; m.position.set(x, 0.08, z); m.userData = { t: 0 }; }
let shakeT = 0;

// keadaan tampilan per tokoh (putaran badan, batang pagar) dan per pagoda (lantai runtuh)
const VS = new Map();
const vs = (id) => { let s = VS.get(id); if (!s) { s = { turn: 0, stalks: STALK_X.map(() => ({ up: true, fall: 0 })) }; VS.set(id, s); } return s; };
let PF = [];
function resetView() { VS.clear(); DUST.length = 0; SHOTS.length = 0; RAINS.length = 0; FLOATS.forEach((f) => f.el.remove()); FLOATS.length = 0; PF = [0, 1, 2].map(() => ({ fall: [0, 0, 0], gone: [false, false, false], root: new THREE.Matrix4() })); slashPool.forEach((s) => { s.visible = false; }); ringPool.forEach((s) => { s.visible = false; }); shakeT = 0; }
const FLOATS = [];
function floatText(text, x, y, z, color = '#ffe27a') { const el = document.createElement('div'); el.className = 'float'; el.textContent = text; el.style.color = color; $('floats').appendChild(el); FLOATS.push({ el, x, y, z, t: 0 }); }
const flash = (hitAt, w = 0.25) => { const k = 1 - (G.t - hitAt) / w; return k > 0 && k <= 1 ? k : 0; };
const findAtk = (id) => G.P[0].atk.find((a) => a.id === id);
const pagTop = (i, out) => out.set(0, 2.6, 0).applyMatrix4(PF[i].root);

function draw(dt) {
  const B = G.P[0]; const t = G.t;
  camera.updateMatrixWorld();
  for (const ty in RIGS) for (const p in RIGS[ty]) RIGS[ty][p].n = 0;
  SAWAH.n = 0; FENCE.stalk.n = 0; FENCE.frame.n = 0; for (const k in PAG) PAG[k].n = 0; nb = 0;
  const alive = new Set();
  for (const d of B.def) {
    alive.add(d.id); const S = vs(d.id); const g = flash(d.hitAt); const sh = Math.sin(t * 60) * 0.06 * g; const s = SCALE[d.type]; const x = laneX(d.lane), z = Z(d.y);
    if (d.type === 'sawah') {
      const dark = d.hp >= d.max ? 1 : 0.3 + 0.7 * (d.hp / d.max); emit(SAWAH, rootM(x, 0, z, 0, s), g, dark);
      if (t - d.hitAt < 1.4 && rnd() < dt * 22) burst(x + (rnd() - 0.5) * 1.2, 0.35, z + (rnd() - 0.5), 1, rnd() < 0.5 ? '#ff7a2a' : '#ffd23f', 1, true);
    } else if (d.type === 'pagar') {
      const root = rootM(x, 0, z, sh, s); emit(FENCE.frame, root, g);
      const want = Math.ceil((d.hp / d.max) * 5 - 1e-6); let up = S.stalks.filter((q) => q.up);
      while (up.length > want) { const q = up[Math.floor(rnd() * up.length)]; q.up = false; q.fall = 0.0001; burst(x, 0.6, z, 8, '#a8d07a', 1.6); up = S.stalks.filter((w) => w.up); }
      const pv = FENCE.stalk.pivot;
      S.stalks.forEach((q, i) => {
        if (!q.up) q.fall = Math.min(1, q.fall + dt / 0.6); if (!q.up && q.fall >= 1) return; const f = q.up ? 0 : q.fall;
        T4.makeTranslation(STALK_X[i] + pv.x, pv.y - f * f * 0.25, pv.z); R4.makeRotationFromEuler(eul.set(-f * 1.35, 0, (i % 2 ? 1 : -1) * f * 0.3)); S4.makeScale(1, STALK_H[i] * (1 - f * 0.2), 1);
        PM.multiplyMatrices(root, T4).multiply(R4).multiply(S4); emit(FENCE.stalk, PM, g);
      });
    } else {
      S.turn = d.threat ? Math.min(1, S.turn + dt * 6) : Math.max(0, S.turn - dt * 3); const k = S.turn * S.turn * (3 - 2 * S.turn);
      const P = d.type === 'samurai' ? samuraiPose(d, t) : pemanahPose(d, t, k);
      putRig(d.type, rootM(x, 0, z, sh, s, TURN_TO[d.type] * k), P, g);
      if (t - d.hitAt < 2) bar(x, z, HEIGHT[d.type] * s, d.hp / d.max, false);
    }
  }
  for (const a of B.atk) {
    if (a.st === 'gone' || a.y > E.SPAWN_Y + 1.1) continue; alive.add(a.id);
    const P = a.type === 'ninja' ? ninjaPose(a) : oniPose(a); const x = laneX(a.x), z = Z(a.y);
    putRig(a.type, rootM(x, P.bob, z, 0, SCALE[a.type]), P, flash(a.hitAt));
    if (t - a.hitAt < 2) bar(x, z, HEIGHT[a.type] * SCALE[a.type], Math.max(0, a.hp) / a.max, true);
  }
  if (VS.size > 120) for (const id of VS.keys()) if (!alive.has(id)) VS.delete(id);
  // pagoda
  const pl = LEAN * 0.9;
  B.pag.forEach((p, i) => {
    const R = PF[i].root; pos.set(laneX(E.PAGODA_X[i]), 0, PZ); quat.setFromEuler(eul.set(-pl, 0, 0)); scl.setScalar(PAG_S[i]); R.compose(pos, quat, scl);
    emit(PAG.Pagoda_base, R, 0, p.hp <= 0 ? 0.55 : 1);
    ['Pagoda_L1', 'Pagoda_L2', 'Pagoda_L3'].forEach((n, f) => {
      const F = PF[i];
      if (F.fall[f] > 0 && !F.gone[f]) { F.fall[f] += dt / 0.7; if (F.fall[f] >= 1) F.gone[f] = true; }
      if (F.gone[f]) { S4.makeScale(0, 0, 0); PM.multiplyMatrices(R, S4); emit(PAG[n], PM, 0); return; }
      const k = Math.min(1, F.fall[f]); T4.makeTranslation(0, -k * k * 1.2, 0); R4.makeRotationFromEuler(eul.set(0, 0, Math.sin(k * 9) * 0.12 * (1 - k))); S4.makeScale(1 - k * 0.35, 1 - k * 0.35, 1 - k * 0.35);
      PM.multiplyMatrices(R, T4).multiply(R4).multiply(S4); emit(PAG[n], PM, 0);
    });
  });
  const fin = (im) => { im.body.count = im.ol.count = im.n; im.body.instanceMatrix.needsUpdate = true; im.body.instanceColor.needsUpdate = true; };
  for (const ty in RIGS) for (const p in RIGS[ty]) fin(RIGS[ty][p]);
  fin(SAWAH); fin(FENCE.stalk); fin(FENCE.frame); for (const k in PAG) fin(PAG[k]);
  barBg.count = barFg.count = nb; barBg.instanceMatrix.needsUpdate = true; barFg.instanceMatrix.needsUpdate = true; barFg.instanceColor.needsUpdate = true;
  // panah: milik pemanah (dari mesin), tembakan pagoda, Hujan Panah
  let na = 0;
  for (const p of B.arrows) { if (na >= 160) break; mat4.makeTranslation(laneX(p.lane), 0.9, Z(p.y)); arrowIM.setMatrixAt(na++, mat4); }
  for (let i = SHOTS.length - 1; i >= 0; i--) {
    const s = SHOTS[i]; s.t += dt; const k = Math.min(1, s.t / E.PAG_SHOT.wind); const a = findAtk(s.id);
    if (a) s.to.set(laneX(a.x), 0.8, Z(a.y)); if (k >= 1) { SHOTS.splice(i, 1); continue; }
    v3.lerpVectors(s.from, s.to, k); v3.y += Math.sin(Math.PI * k) * 0.8; v4.subVectors(s.to, s.from).normalize();
    quat.setFromUnitVectors(ZAX, v4); scl.set(1, 1, 1); mat4.compose(v3, quat, scl); if (na < 160) arrowIM.setMatrixAt(na++, mat4);
  }
  for (let i = RAINS.length - 1; i >= 0; i--) {
    const r = RAINS[i]; r.t += dt; const k = r.t / r.dur; if (k >= 1) { burst(r.x, 0.1, r.z, 2, '#d8cdb8', 1.2); RAINS.splice(i, 1); continue; }
    if (k < 0) continue; v3.set(r.x - 0.6 * (1 - k), 0.1 + r.h * (1 - k), r.z + 1.2 * (1 - k)); v4.set(0.4, -1, -0.8).normalize();
    quat.setFromUnitVectors(ZAX, v4); scl.set(1, 1, 1); mat4.compose(v3, quat, scl); if (na < 160) arrowIM.setMatrixAt(na++, mat4);
  }
  arrowIM.count = na; arrowIM.instanceMatrix.needsUpdate = true;
  for (let i = DUST.length - 1; i >= 0; i--) { const q = DUST[i]; q.t += dt; if (!q.rise) q.vy -= 6 * dt; q.x += q.vx * dt; q.y = Math.max(0.05, q.y + q.vy * dt); q.z += q.vz * dt; if (q.t > q.life) DUST.splice(i, 1); }
  DUST.forEach((q, i) => { const s = q.size * (1.1 - q.t / q.life); pos.set(q.x, q.y, q.z); quat.setFromEuler(eul.set(q.t * 5, q.t * 7, 0)); scl.set(s, s, s); mat4.compose(pos, quat, scl); dustIM.setMatrixAt(i, mat4); dustIM.setColorAt(i, col.setRGB(q.r, q.g, q.b)); });
  dustIM.count = DUST.length; dustIM.instanceMatrix.needsUpdate = true; dustIM.instanceColor.needsUpdate = true;
  for (const s of slashPool) if (s.visible) { const u = s.userData; u.t += dt; const k = u.t / 0.28; if (k >= 1) { s.visible = false; continue; } s.position.set(u.x, u.y, u.z); s.quaternion.copy(camera.quaternion); s.rotateZ(u.side > 0 ? -0.6 - k * 0.8 : Math.PI + 0.6 + k * 0.8); s.scale.setScalar(0.85 + k * 0.4); s.material.opacity = 0.9 * (1 - k); }
  for (const r of ringPool) if (r.visible) { r.userData.t += dt; const k = r.userData.t / 0.45; r.scale.setScalar(1 + k * 3.2); r.material.opacity = 0.75 * (1 - k); if (k >= 1) r.visible = false; }
  shakeT = Math.max(0, shakeT - dt);
  // sorotan petak / jalur
  cellIM.count = 0; laneIM.count = 0;
  if (sel && sel.card && E.UNITS[sel.card].kind === 'def') {
    let n = 0; for (let l = 0; l < LANES; l++) for (let r = 0; r < E.ROWS; r++) if (E.cellFree(B, l, r)) { mat4.makeTranslation(laneX(l), 0.085, rowZ(r)); cellIM.setMatrixAt(n++, mat4); }
    cellIM.count = n; cellIM.instanceMatrix.needsUpdate = true; cellIM.material.opacity = 0.22 + 0.12 * Math.sin(performance.now() / 160);
  } else if (sel && sel.rain) {
    for (let l = 0; l < LANES; l++) { mat4.makeTranslation(laneX(l), 0.09, Z(E.SPAWN_Y / 2)); laneIM.setMatrixAt(l, mat4); }
    laneIM.count = 5; laneIM.instanceMatrix.needsUpdate = true; laneIM.material.opacity = 0.16 + 0.1 * Math.sin(performance.now() / 160);
  }
  // label nyawa pagoda & teks melayang
  B.pag.forEach((p, i) => {
    const el = $('hp' + i); v3.set(0, 1.0 + Math.max(1, Math.ceil((p.hp / p.max) * 3 - 1e-6)) * 0.95, 0).applyMatrix4(PF[i].root).project(camera);
    el.style.left = ((v3.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - v3.y) / 2 * innerHeight) + 'px';
    const f = p.hp / p.max; el.firstChild.textContent = p.hp > 0 ? `${Math.ceil(p.hp)}` : 'roboh';
    const b = el.querySelector('b'); b.style.width = (f * 100) + '%'; b.style.background = f > 0.67 ? '#3fd68a' : f > 0.34 ? '#ffd23f' : '#ff5a4f';
  });
  for (let i = FLOATS.length - 1; i >= 0; i--) {
    const f = FLOATS[i]; f.t += dt; if (f.t > 1.1) { f.el.remove(); FLOATS.splice(i, 1); continue; }
    v3.set(f.x, f.y + f.t * 0.9, f.z).project(camera); f.el.style.left = ((v3.x + 1) / 2 * innerWidth) + 'px'; f.el.style.top = ((1 - v3.y) / 2 * innerHeight) + 'px'; f.el.style.opacity = String(1 - Math.max(0, f.t - 0.6) / 0.5);
  }
}

// ---------- peristiwa dari mesin → efek ----------
let endAt = 0;
function handleEvents() {
  for (const e of G.ev) {
    if (e.b === 1) { // papan lawan: cukup kabar penting
      if (e.k === 'pagDown') toast(`💥 Pagoda ${E.PAGODA_NAME[e.i]} lawan roboh!`);
      if (e.k === 'floor') miniFlash[e.i] = 1;
      continue;
    }
    const B = G.P[0];
    if (e.k === 'slash') { const d = B.def.find((q) => q.id === e.id); if (d) slashFx(laneX(d.lane), 0.9, Z(d.y) - 0.7, rnd() < 0.5 ? 1 : -1, '#fff4d6'); }
    else if (e.k === 'stab') { const a = findAtk(e.id); if (a) { const z = Z(a.y); slashFx(laneX(a.x), 0.85, z + 0.55, rnd() < 0.5 ? 1 : -1); burst(laneX(a.x), 0.8, z + 0.75, 4, e.target === 'sawah' ? '#ff9a3c' : '#ffe9a8', 1.6); } }
    else if (e.k === 'smash') { const a = findAtk(e.id); if (a) { const x = laneX(a.x), z = Z(a.y) + 0.9; ringFx(x, z); burst(x, 0.12, z, 16, '#c9b48e', 2.6); shakeT = 0.25; } }
    else if (e.k === 'dieAtk') { burst(laneX(e.x), 0.7, Z(e.y), 18, '#9aa0a6', 2.2); }
    else if (e.k === 'dieDef') { const x = laneX(e.lane), z = rowZ(e.row); burst(x, 0.6, z, 20, e.type === 'pagar' ? '#a8d07a' : e.type === 'sawah' ? '#4a4a4a' : '#9aa0a6', 2); }
    else if (e.k === 'place') { burst(laneX(e.lane), 0.3, rowZ(e.row), 10, '#fff3c4', 1.4); }
    else if (e.k === 'rice') { const x = laneX(e.lane), z = rowZ(e.row); floatText(`+${e.amt}`, x, 1.0, z); burst(x, 0.5, z, 5, '#ffe27a', 1, true); }
    else if (e.k === 'jump') { const a = findAtk(e.id); if (a) burst(laneX(a.x), 0.1, Z(a.y), 6, '#c9b48e', 1); }
    else if (e.k === 'floor') { PF[e.i].fall[e.f] = 0.0001; pagTop(e.i, v3); burst(v3.x, [0.9, 1.7, 2.5][e.f] * PAG_S[e.i], v3.z, 26, '#d8cdb8', 2.5); shakeT = 0.3; }
    else if (e.k === 'pagDown') { pagTop(e.i, v3); burst(v3.x, 1, v3.z, 40, '#d8cdb8', 3.2); toast(`Pagoda ${E.PAGODA_NAME[e.i]} Anda roboh!`); }
    else if (e.k === 'pagShoot') { pagTop(e.i, v4); SHOTS.push({ id: e.id, t: 0, from: v4.clone(), to: new THREE.Vector3() }); }
    else if (e.k === 'rain') { for (let k = 0; k < 26; k++) RAINS.push({ x: laneX(e.lane) + (rnd() - 0.5) * 1.5, z: Z(0.3 + rnd() * (E.SPAWN_Y - 0.5)), h: 7 + rnd() * 3, t: -rnd() * 0.25, dur: E.RAIN.delay }); }
    else if (e.k === 'rainHit') { for (let k = 0; k < 8; k++) burst(laneX(e.lane), 0.1, Z(rnd() * E.SPAWN_Y), 3, '#d8cdb8', 1.5); }
    else if (e.k === 'sd') toast('⚔️ Babak penentuan 90 detik! Beras 2×, pasukan lebih kuat. Pagoda pertama yang roboh kalah.', 3.5);
  }
  if (G.phase === 'end' && !endAt) endAt = performance.now() + 1600;
  G.ev.length = 0;
}

// ---------- kamera ----------
function placeCamera() {
  const w = innerWidth, h = innerHeight; camera.aspect = w / h;
  const tilt = 1.36; LEAN = Math.max(0, tilt - 0.62);
  const needW = LANES * LW + 1.3; const fov = THREE.MathUtils.degToRad(camera.fov);
  const span = PEND - (ZTOP - 0.4);
  const top = $('top').getBoundingClientRect().bottom + 2, bot = h - $('bottom').getBoundingClientRect().top + 6;
  const dW = needW / (2 * Math.tan(fov / 2) * camera.aspect); const dH = (span * Math.sin(tilt) * 0.92) / (2 * Math.tan(fov / 2));
  const usable = Math.max(0.35, (h - top - bot) / h);
  const d = Math.max(dW, dH / usable); const cz = (PEND + ZTOP - 0.4) / 2;
  camera.position.set(0, Math.sin(tilt) * d, cz + Math.cos(tilt) * d); camera.lookAt(0, 0, cz); camBase.copy(camera.position);
  camera.setViewOffset(w, h, 0, (bot - top) / 2, w, h); camera.updateProjectionMatrix();
  $('hint').style.top = (top + 2) + 'px';
}
const camBase = new THREE.Vector3();
let quality = (devicePixelRatio || 1) > 2.5 && Math.min(screen.width, screen.height) < 500 ? 'hemat' : 'tinggi';
try { quality = localStorage.getItem('mwg_bs_mutu') || quality; } catch (e) { /* abaikan */ }
function applyQuality() { renderer.setPixelRatio(quality === 'tinggi' ? Math.min(devicePixelRatio || 1, 2) : 1); renderer.setSize(innerWidth, innerHeight, false); $('qualBtn').textContent = `Mutu gambar: ${quality === 'tinggi' ? 'Tinggi' : 'Hemat'}`; }
function resize() { applyQuality(); placeCamera(); sizeMini(); }
addEventListener('resize', resize);

// ---------- peta mini papan lawan ----------
const mini = $('mini'); const mctx = mini.getContext('2d'); let miniFlash = [0, 0, 0];
function sizeMini() { const r = mini.getBoundingClientRect(); const k = Math.min(2, devicePixelRatio || 1); mini.width = Math.round(r.width * k); mini.height = Math.round(r.height * k); }
const MINI_TOP = 0.2; // bagian atas untuk pagoda lawan
const MINI_END = E.SPAWN_Y + 0.6;
const miniY = (y, H) => H * MINI_TOP + ((y - E.SIEGE_Y) / (MINI_END - E.SIEGE_Y)) * H * (1 - MINI_TOP - 0.02);
function drawMini(dt) {
  const W = mini.width, H = mini.height, k = W / mini.clientWidth, lw = W / LANES; const B = G.P[1];
  mctx.clearRect(0, 0, W, H); mctx.fillStyle = '#2b3a29'; mctx.fillRect(0, 0, W, H);
  for (let l = 0; l < LANES; l++) { mctx.fillStyle = l % 2 ? '#3d5e33' : '#43683a'; mctx.fillRect(l * lw + k, H * MINI_TOP, lw - 2 * k, H * (1 - MINI_TOP)); }
  mctx.fillStyle = '#ffffff18'; for (let r = 0; r <= E.ROWS; r++) mctx.fillRect(0, miniY(r, H), W, k);
  // pagoda lawan
  const spans = [[0, 2], [2, 3], [3, 5]];
  B.pag.forEach((p, i) => {
    const x0 = spans[i][0] * lw + 3 * k, x1 = spans[i][1] * lw - 3 * k, f = p.hp / p.max; miniFlash[i] = Math.max(0, miniFlash[i] - dt * 2);
    mctx.fillStyle = miniFlash[i] > 0 ? `rgba(255,120,90,${0.5 + miniFlash[i] * 0.5})` : '#1a1b24'; mctx.fillRect(x0, 2 * k, x1 - x0, H * MINI_TOP - 4 * k);
    mctx.fillStyle = p.hp <= 0 ? '#555' : f > 0.67 ? '#3fd68a' : f > 0.34 ? '#ffd23f' : '#ff5a4f'; mctx.fillRect(x0, H * MINI_TOP - 6 * k, (x1 - x0) * f, 3 * k);
    mctx.fillStyle = '#f3efe6'; mctx.font = `700 ${10 * k}px system-ui`; mctx.textAlign = 'center'; mctx.textBaseline = 'middle';
    mctx.fillText(p.hp > 0 ? `${E.PAGODA_NAME[i]} ${Math.ceil(p.hp)}` : `${E.PAGODA_NAME[i]} roboh`, (x0 + x1) / 2, H * MINI_TOP * 0.42);
  });
  const C = { sawah: '#f2c94c', pemanah: '#5fd17a', samurai: '#ff5a5f', pagar: '#9bd45a' };
  for (const d of B.def) {
    const cx = (d.lane + 0.5) * lw, cy = miniY(d.y, H); mctx.fillStyle = C[d.type];
    if (d.type === 'pagar') mctx.fillRect(cx - lw * 0.32, cy - 2 * k, lw * 0.64, 4 * k);
    else if (d.type === 'sawah') mctx.fillRect(cx - 4 * k, cy - 3 * k, 8 * k, 6 * k);
    else { mctx.beginPath(); mctx.arc(cx, cy, 3.6 * k, 0, 6.29); mctx.fill(); }
  }
  for (const a of B.atk) {
    if (a.st === 'gone' || a.y > MINI_END) continue; const cx = (a.x + 0.5) * lw, cy = miniY(a.y, H) - (a.st === 'jump' ? 3 * k : 0);
    mctx.fillStyle = a.type === 'oni' ? '#4f86ff' : '#111'; mctx.strokeStyle = a.type === 'oni' ? '#cfe0ff' : '#ff4d4d'; mctx.lineWidth = 1.5 * k;
    mctx.beginPath(); mctx.arc(cx, cy, (a.type === 'oni' ? 4.6 : 3) * k, 0, 6.29); mctx.fill(); mctx.stroke();
  }
  mctx.fillStyle = '#ffffffc0'; for (const p of B.arrows) mctx.fillRect((p.lane + 0.5) * lw - 0.5 * k, miniY(p.y, H) - 3 * k, k, 5 * k);
  if (sel && sel.card && E.UNITS[sel.card].kind === 'atk') {
    const a = 0.35 + 0.25 * Math.sin(performance.now() / 160);
    for (let l = 0; l < LANES; l++) { mctx.strokeStyle = `rgba(245,184,61,${a + 0.3})`; mctx.lineWidth = 2 * k; mctx.strokeRect(l * lw + 2 * k, H * MINI_TOP + k, lw - 4 * k, H * (1 - MINI_TOP) - 3 * k); }
    mctx.fillStyle = '#f5b83d'; mctx.font = `800 ${11 * k}px system-ui`; mctx.textAlign = 'center'; mctx.fillText(`Ketuk jalur untuk mengirim ${E.NAME[sel.card]}`, W / 2, H - 9 * k);
  } else { mctx.fillStyle = '#ffffff70'; mctx.font = `600 ${9 * k}px system-ui`; mctx.textAlign = 'left'; mctx.fillText('papan lawan', 4 * k, H - 6 * k); }
}

// ---------- kartu & masukan ----------
let sel = null; // { card } | { rain: true }
const cardsEl = $('cards'); const cardBtns = {};
for (const c of E.CARDS) {
  const U = E.UNITS[c]; const b = document.createElement('button'); b.className = 'cardb' + (U.kind === 'atk' ? ' atk' : ''); b.dataset.card = c;
  b.innerHTML = `<img alt=""><span class="nm">${c === 'pagar' ? 'Pagar' : E.NAME[c]}${c === 'ninja' ? ' ×3' : ''}</span><span class="cost">${U.cost}</span><span class="cdv" style="height:0"></span>`;
  cardsEl.appendChild(b); cardBtns[c] = b;
  b.addEventListener('click', () => {
    if (!G || G.phase === 'end') return;
    if (sel && sel.card === c) { setSel(null); return; }
    const me = G.P[0];
    if (U.kind === 'atk' && G.t < E.OPEN_SEC) return toast(`Serangan dibuka di detik ${E.OPEN_SEC}`);
    if (me.cd[c] > 0) return toast(`${E.NAME[c]} siap lagi dalam ${Math.ceil(me.cd[c])} detik`);
    if (me.rice < U.cost) return toast(`Beras kurang: butuh ${U.cost}, ada ${Math.floor(me.rice)}`);
    setSel({ card: c });
  });
}
function setSel(s) { sel = s; for (const c in cardBtns) cardBtns[c].classList.toggle('sel', !!(s && s.card === c)); $('rainBtn').classList.toggle('sel', !!(s && s.rain)); }
$('rainBtn').addEventListener('click', () => {
  if (!G || G.phase === 'end') return; if (sel && sel.rain) return setSel(null);
  const err = E.canAct(G, 0, { t: 'rain', lane: 0 }); if (err) return toast(err);
  setSel({ rain: true }); toast('Ketuk jalur di papan Anda', 1.4);
});
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
let downAt = null;
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!G || !downAt || G.phase === 'end' || paused || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 14) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  if (!ray.ray.intersectPlane(ground, hitP)) return;
  const lane = Math.round(hitP.x / LW + 2); const y = (8.35 - hitP.z) / 1.9; const row = Math.floor(y);
  if (lane < 0 || lane >= LANES) return;
  if (sel && sel.rain) { const r = E.act(G, 0, { t: 'rain', lane }); if (!r.ok) toast(r.err); setSel(null); return; }
  if (sel && sel.card && E.UNITS[sel.card].kind === 'def') {
    if (row < 0 || row >= E.ROWS) return toast('Pasang di petak berwarna (6 baris terbawah)');
    const r = E.act(G, 0, { t: 'place', card: sel.card, lane, row }); if (!r.ok) { toast(r.err); if (r.err !== 'Petak sudah terisi') setSel(null); return; }
    setSel(null); return;
  }
  if (sel && sel.card) toast('Ketuk jalur di kotak papan lawan (atas)');
});
mini.addEventListener('pointerup', (e) => {
  if (!G || G.phase === 'end' || paused) return;
  if (!(sel && sel.card && E.UNITS[sel.card].kind === 'atk')) { if (!sel) toast('Pilih kartu Ninja atau Oni dulu, lalu ketuk jalur di sini', 2); return; }
  const r0 = mini.getBoundingClientRect(); const lane = Math.max(0, Math.min(4, Math.floor(((e.clientX - r0.left) / r0.width) * LANES)));
  const r = E.act(G, 0, { t: 'send', card: sel.card, lane }); if (!r.ok) toast(r.err); else toast(`${E.NAME[sel.card]} dikirim ke jalur ${lane + 1}`, 1.2); setSel(null);
});
let toastT = 0;
function toast(msg, sec = 2) { const el = $('toast'); el.textContent = msg; el.style.display = 'block'; toastT = sec; }

// ---------- petunjuk (mode Latihan) ----------
const cnt = (type) => G.P[0].def.filter((d) => d.type === type).length;
const foesIn = (pred) => G.P[0].atk.some((a) => a.st !== 'gone' && pred(a));
let HINTS = [], hintNow = null;
function makeHints() {
  if (mode !== 'latihan') return [{ when: () => true, done: (h) => G.t > 9 || G.P[0].stats.placed >= 3, text: 'Pasang Sawah dan Pemanah dulu. Serangan dibuka di detik 20.' }];
  return [
    { when: () => true, done: () => cnt('sawah') >= 1, text: '① Ketuk kartu Sawah, lalu ketuk petak di baris paling bawah. Sawah menambah beras.' },
    { when: () => true, done: () => cnt('pemanah') >= 1, text: '② Pasang Pemanah. Ia berbalik dan menembak lurus ke atas jalurnya.' },
    { when: () => true, done: () => cnt('sawah') >= 3, text: '③ Tambah Sawah sampai 3 supaya beras cepat bertambah.' },
    { when: () => G.t >= E.OPEN_SEC, done: () => G.P[0].stats.sent >= 1, text: '④ Serangan dibuka! Ketuk Ninja, lalu ketuk satu jalur di kotak lawan (atas).' },
    { when: () => foesIn((a) => a.y < 10), done: (h) => G.t - h.at > 7, text: 'Musuh datang dari atas. Pemanah menembak; Samurai & Pagar menahan di depan.' },
    { when: () => foesIn((a) => a.type === 'oni' && a.y < 10.5), done: (h) => G.t - h.at > 8, text: 'Oni datang! Ia cepat merusak pagar & pagoda. Pasang Pagar di depan dan Samurai di belakangnya.' },
    { when: () => G.P[0].rain && [0, 1, 2, 3, 4].some((l) => G.P[0].atk.filter((a) => a.lane === l && a.st !== 'gone' && a.y < 9).length >= 3), done: (h) => !G.P[0].rain || G.t - h.at > 8, text: 'Jalur ramai musuh? Ketuk 🏹 Hujan Panah, lalu ketuk jalur itu.' },
    { when: () => G.t >= 100 && G.P[0].stats.sent < 4, done: (h) => G.P[0].stats.sent >= 4 || G.t - h.at > 10, text: 'Jangan lupa menyerang: Oni bagus untuk merobohkan pagoda lawan.' },
  ];
}
function updateHint() {
  if (!G) return; let show = null;
  for (const h of HINTS) { if (h.ok) continue; if (!h.when()) continue; if (h.at == null) h.at = G.t; if (h.done(h)) { h.ok = true; continue; } show = h; break; }
  if (show !== hintNow) { hintNow = show; $('hint').style.display = show ? 'block' : 'none'; if (show) $('hint').textContent = show.text; }
}

// ---------- tampilan atas/bawah ----------
const fmt = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
let hudT = 0;
function updateHud() {
  const me = G.P[0]; $('rice').innerHTML = `🍚 ${Math.floor(me.rice)} <small>beras</small>`;
  const cl = $('clock'); const sd = G.phase === 'sd'; cl.classList.toggle('sd', sd);
  cl.innerHTML = sd ? `${fmt(E.timeLeft(G))}<small>babak penentuan · beras 2×</small>` : `${fmt(E.timeLeft(G))}<small>${G.t < E.OPEN_SEC ? `serangan dibuka ${fmt(E.OPEN_SEC - G.t)}` : `pagoda Anda ${E.towers(me)} · lawan ${E.towers(G.P[1])}`}</small>`;
  for (const c of E.CARDS) {
    const U = E.UNITS[c], b = cardBtns[c]; const locked = U.kind === 'atk' && G.t < E.OPEN_SEC; const full = locked ? E.OPEN_SEC : U.cd;
    b.classList.toggle('poor', me.rice < U.cost); b.classList.toggle('lock', locked);
    b.querySelector('.cdv').style.height = (me.cd[c] > 0 ? Math.min(100, (me.cd[c] / full) * 100) : 0) + '%';
  }
  const rb = $('rainBtn'); rb.disabled = !me.rain || G.t < E.RAIN.openAt; rb.textContent = me.rain ? '🏹 Hujan Panah' : '🏹 sudah dipakai';
  if (sel && sel.card && (me.rice < E.UNITS[sel.card].cost || me.cd[sel.card] > 0)) setSel(null);
}

// ---------- alur layar ----------
let G = null, mode = 'latihan', paused = false, ready = false;
function show(id, on) { $(id).classList.toggle('show', on); }
function startGame(m) {
  if (!ready) return; mode = m; G = E.newGame({ seed: (Date.now() % 1e9) | 0, bots: [null, m] }); seedFx = G.seed;
  resetView(); setSel(null); endAt = 0; HINTS = makeHints(); hintNow = null; paused = false;
  show('start', false); show('end', false); show('pause', false); resize(); clock.getDelta();
}
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => startGame(b.dataset.mode)));
$('pauseBtn').addEventListener('click', () => { if (!G || G.phase === 'end') return; paused = true; $('pauseInfo').textContent = `Mode ${mode[0].toUpperCase() + mode.slice(1)} · waktu ${fmt(E.timeLeft(G))}`; show('pause', true); });
$('helpBtn').addEventListener('click', () => { if (!G) return; paused = true; show('pause', true); $('pauseInfo').innerHTML = $('start').querySelector('details').innerHTML.replace('<summary>Cara main singkat</summary>', ''); });
$('resumeBtn').addEventListener('click', () => { paused = false; show('pause', false); clock.getDelta(); });
$('qualBtn').addEventListener('click', () => { quality = quality === 'tinggi' ? 'hemat' : 'tinggi'; try { localStorage.setItem('mwg_bs_mutu', quality); } catch (e) { /* abaikan */ } resize(); });
$('quitBtn').addEventListener('click', () => { G = null; paused = false; show('pause', false); show('start', true); $('hint').style.display = 'none'; });
$('againBtn').addEventListener('click', () => startGame(mode));
$('menuBtn').addEventListener('click', () => { G = null; show('end', false); show('start', true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.phase !== 'end' && !paused) $('pauseBtn').click(); });
function showEnd() {
  const me = G.P[0], foe = G.P[1]; const w = G.winner;
  $('endTitle').textContent = w === 0 ? '🏯 Menang!' : w === 1 ? 'Kalah' : 'Seri';
  const side = w === 0 ? 'lawan' : 'Anda', more = w === 0 ? 'Anda' : 'lawan';
  const R = { 'Ketiga pagoda roboh': `Ketiga pagoda ${side} roboh.`, 'Waktu habis: pagoda tersisa lebih banyak': `Waktu habis, pagoda ${more} tersisa lebih banyak.`,
    'Babak penentuan habis: sisa nyawa pagoda lebih banyak': `Babak penentuan habis, sisa nyawa pagoda ${more} lebih banyak.` };
  $('endReason').textContent = R[G.reason] || (G.reason + '.');
  const rows = [['Pagoda tersisa', E.towers(me), E.towers(foe)], ['Sisa nyawa pagoda', Math.ceil(E.hpSum(me)), Math.ceil(E.hpSum(foe))], ['Penjaga dipasang', me.stats.placed, foe.stats.placed], ['Kiriman pasukan', me.stats.sent, foe.stats.sent], ['Musuh dikalahkan', me.stats.kills, foe.stats.kills], ['Beras terkumpul', me.stats.earned, foe.stats.earned]];
  $('endStats').innerHTML = '<span></span><b class="muted">Anda</b><b class="muted">Lawan</b>' + rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b><b>${r[2]}</b>`).join('') + `<span class="muted">Lama laga</span><b>${fmt(G.t)}</b><b></b>`;
  show('end', true); $('hint').style.display = 'none';
}

// ---------- gambar kecil untuk kartu ----------
function staticGroup(Gp) {
  const g = new THREE.Group();
  for (const k of Object.keys(Gp)) {
    const reps = k === 'Pagar_stalk' ? STALK_X.map((sx, i) => [sx, STALK_H[i]]) : [[0, 1]];
    for (const [ox, h] of reps) { const p = new THREE.Group(); p.position.copy(Gp[k].pivot); p.position.x += ox; p.scale.set(1, h, 1); p.add(new THREE.Mesh(Gp[k].body, TOON), new THREE.Mesh(Gp[k].ol, OUT)); g.add(p); }
  }
  return g;
}
function makeThumbs() {
  const out = {};
  try {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(128, 128, false);
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#6b7a55', 1.35)); const dl = new THREE.DirectionalLight('#fff6ee', 1.7); dl.position.set(3, 6, 6); sc.add(dl);
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60); const box = new THREE.Box3(), c = new THREE.Vector3(), sz = new THREE.Vector3();
    for (const t of E.CARDS) {
      const g = staticGroup(GL[t]); sc.add(g); box.setFromObject(g); box.getCenter(c); box.getSize(sz); const s = Math.max(sz.x, sz.y * 1.05, sz.z);
      cam.position.set(c.x + s * 0.5, c.y + s * 0.55, c.z + s * 1.9); cam.lookAt(c.x, c.y - s * 0.02, c.z); r.render(sc, cam); out[t] = r.domElement.toDataURL('image/png'); sc.remove(g);
    }
    r.dispose(); r.forceContextLoss();
  } catch (e) { /* tanpa gambar kecil pun tetap bisa main */ }
  return out;
}

// ---------- muat ----------
Promise.all(NAMES.map(load)).then((list) => {
  GL = {}; list.forEach((gl, i) => { GL[NAMES[i]] = groupsOf(gl); });
  for (const t of Object.keys(RIG)) { RIGS[t] = {}; for (const p of RIG[t]) RIGS[t][p] = makeIM(GL[t][key(t) + '_' + p], CAP[t]); }
  SAWAH = makeIM(GL.sawah.Sawah, 30); FENCE = { stalk: makeIM(GL.pagar.Pagar_stalk, 150), frame: makeIM(GL.pagar.Pagar_frame, 30) };
  PAG = {}; for (const n of ['Pagoda_base', 'Pagoda_L1', 'Pagoda_L2', 'Pagoda_L3']) PAG[n] = makeIM(GL.pagoda[n], 3);
  THUMBS = makeThumbs(); for (const c of E.CARDS) if (THUMBS[c]) cardBtns[c].querySelector('img').src = THUMBS[c];
  for (let i = 0; i < 3; i++) { const el = document.createElement('div'); el.className = 'hp'; el.id = 'hp' + i; el.innerHTML = '<span></span><i><b></b></i>'; $('hps').appendChild(el); }
  ready = true; $('loadMsg').textContent = 'Pilih mode untuk mulai.';
  if (Q.get('mulai')) startGame(Q.get('mulai'));
}).catch((e) => { $('loadMsg').textContent = 'Gagal memuat tokoh 3D: ' + e.message; });

// ---------- putaran utama ----------
const clock = new THREE.Clock(); let frames = 0, acc = 0, running = true;
const fpsEl = $('fps'); if (Q.get('fps')) fpsEl.style.display = 'block';
function frame(dt) {
  if (!G || !ready) return;
  if (!paused && G.phase !== 'end') E.tick(G, dt);
  handleEvents();
  const vdt = paused ? 0 : dt; draw(vdt); drawMini(vdt);
  hudT -= dt; if (hudT <= 0) { hudT = 0.1; updateHud(); updateHint(); }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.display = 'none'; }
  if (shakeT > 0) camera.position.set(camBase.x + (Math.random() - 0.5) * 0.14, camBase.y, camBase.z + (Math.random() - 0.5) * 0.14); else camera.position.copy(camBase);
  renderer.render(scene, camera);
  if (endAt && performance.now() > endAt && !$('end').classList.contains('show')) showEnd();
}
function loop() {
  if (!running) return;
  const dt = Math.min(0.05, clock.getDelta()); frame(dt);
  frames++; acc += dt; if (acc >= 0.5) { fpsEl.textContent = `${Math.round(frames / acc)} fps`; frames = 0; acc = 0; }
  requestAnimationFrame(loop);
}
resize(); loop();
window.__bs = { E, get G() { return G; }, start: startGame, stop: () => { running = false; }, frame: (dt = 1 / 60, n = 1) => { for (let k = 0; k < n; k++) frame(dt); }, ready: () => ready, renderer, camera, setSel, sel: () => sel };
