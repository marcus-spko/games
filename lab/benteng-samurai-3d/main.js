// Benteng Samurai, uji tokoh. Semua model dibuat di Blender (laptop dr. Marcus) lewat tools/blender/,
// diekspor ke models/*.glb. Tiap .glb berisi mesh badan (bahan warna) + mesh "_outline" (cangkang hitam terbalik).
// Ninja diekspor PER BAGIAN dengan titik sendi (badan, kepala, syal, 2 lengan, 2 kaki) → berjalan & menyerang
// dengan gerak yang dihitung di sini. Tokoh lain masih satu potong (menyusul setelah gerak ninja disetujui).
import * as THREE from 'three';
import { mergeGeometries } from '../diorama-3d/vendor/BufferGeometryUtils.js';
import { GLTFLoader } from '../diorama-3d/vendor/GLTFLoader.js';
import { OrbitControls } from '../diorama-3d/vendor/OrbitControls.js';

const Q = new URLSearchParams(location.search);
const SHADOWS = Q.get('bayangan') === '1', OUTLINES = Q.get('garis') !== '0'; // keputusan 19 Des: tanpa bayangan (B)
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
// grups: { namaNode: { body, ol, pivot } }; geometri dalam koordinat node (relatif ke sendi)
function groupsOf(gltf, local) {
  gltf.scene.updateMatrixWorld(true); const out = {}; const inv = new THREE.Matrix4(), m = new THREE.Matrix4();
  for (const node of gltf.scene.children) {
    const isOl = node.name.endsWith('_outline'); const base = isOl ? node.name.slice(0, -8) : node.name; const list = [];
    inv.copy(node.matrixWorld).invert();
    node.traverse((o) => {
      if (!o.isMesh) return;
      m.copy(o.matrixWorld); if (local) m.premultiply(inv);
      if (isOl) { const g = o.geometry.clone(); g.applyMatrix4(m); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); list.push(g.index ? g.toNonIndexed() : g); }
      else list.push(colored(o.geometry, o.material.color, m));
    });
    const e = (out[base] ||= {}); e[isOl ? 'ol' : 'body'] = mergeGeometries(list, false); if (!isOl) e.pivot = local ? node.position.clone() : new THREE.Vector3();
  }
  return out;
}
const tris = (g) => g.attributes.position.count / 3;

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
const DEF = []; const front = Array(LANES).fill(null);
LAYOUT.forEach((row, r) => row.forEach((t, l) => { if (!t) return; const d = { type: t, lane: l, x: laneX(l), z: rowZ(r), ph: rnd() * 6, cd: 1 + rnd() * 2, fire: 0, flash: 0, shake: 0, hp: 10, max: 10, show: 0 }; DEF.push(d); if (t !== 'sawah') front[l] = d; }));
const ATK = [['ninja', 0], ['ninja', 1], ['oni', 2], ['ninja', 3], ['oni', 4]].map(([type, lane], i) => {
  const max = type === 'ninja' ? 8 : 14;
  return { type, lane, x: laneX(lane), z: ZTOP - 2 - i * 3.5, st: 'walk', t: 0, ph: rnd() * 6, flash: 0, sp: type === 'ninja' ? 1.8 : 0.75, hp: max, max, show: 0 };
});
const ARROWS = [], DUST = [], SLASH = [];

// ---------- InstancedMesh ----------
const IMS = {}; let ready = false; const info = {}; let NP = null; // NP = bagian-bagian ninja
function makeIM(g, n) {
  const body = new THREE.InstancedMesh(g.body, TOON, n); body.count = 0;
  const ol = new THREE.InstancedMesh(g.ol, OUT, n); ol.instanceMatrix = body.instanceMatrix; ol.count = 0;
  for (const m of [body, ol]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); }
  body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
  return { body, ol, n: 0 };
}
const arrowIM = new THREE.InstancedMesh(colored(new THREE.BoxGeometry(0.05, 0.05, 0.6), '#f3ead4'), new THREE.MeshBasicMaterial({ vertexColors: true }), 60); arrowIM.count = 0; arrowIM.frustumCulled = false; scene.add(arrowIM);
const dustIM = new THREE.InstancedMesh(colored(new THREE.IcosahedronGeometry(0.16, 0), '#ffffff'), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }), 400); dustIM.count = 0; dustIM.frustumCulled = false; dustIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(400 * 3), 3); scene.add(dustIM);
// bar nyawa tipis: muncul hanya saat diserang (hijau = pasukan kita, merah = musuh)
const barGeo = new THREE.PlaneGeometry(0.8, 0.11);
const barBg = new THREE.InstancedMesh(barGeo, new THREE.MeshBasicMaterial({ color: '#1a1a1a', depthTest: false, transparent: true, opacity: 0.85 }), 40);
const barFg = new THREE.InstancedMesh(barGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true }), 40);
barFg.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(40 * 3), 3);
for (const m of [barBg, barFg]) { m.count = 0; m.frustumCulled = false; scene.add(m); } barBg.renderOrder = 10; barFg.renderOrder = 11;
// jejak tebasan: bulan sabit putih yang memudar
const slashGeo = new THREE.RingGeometry(0.42, 0.7, 20, 1, 0.2, 2.5);
const slashPool = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(slashGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; m.visible = false; scene.add(m); return m; });

// ---------- pagoda ----------
const PAGODAS = []; const pickables = [];
function makePagoda(G, x, scale, max, i) {
  const root = new THREE.Group(); root.position.set(x, 0, PZ); root.scale.setScalar(scale); scene.add(root);
  const part = (name) => { const grp = new THREE.Group(); const b = new THREE.Mesh(G[name].body, TOON); const o = new THREE.Mesh(G[name].ol, OUT); grp.add(b, o); root.add(grp); b.userData.pi = i; pickables.push(b); return grp; };
  const p = { root, base: part('Pagoda_base'), floors: [part('Pagoda_L1'), part('Pagoda_L2'), part('Pagoda_L3')], hp: max, max, el: document.getElementById('hp' + i) };
  PAGODAS.push(p); return p;
}
const shown = (p) => Math.ceil((p.hp / p.max) * 3 - 1e-6);
function damage(i) {
  const p = PAGODAS[i]; if (!p || p.hp <= 0) return;
  const before = shown(p); p.hp = Math.max(0, Math.round(p.hp - p.max / 3)); const after = shown(p);
  for (let f = before - 1; f >= after; f--) { p.floors[f].userData.fall = 0.0001; const wp = new THREE.Vector3(0, [0.9, 1.7, 2.5][f], 0); p.root.localToWorld(wp); burst(wp.x, wp.y, wp.z, 26, '#d8cdb8', 2.5); }
}
function heal() { for (const p of PAGODAS) { p.hp = p.max; p.floors.forEach((fl) => { fl.visible = true; fl.userData.fall = 0; fl.position.set(0, 0, 0); fl.rotation.set(0, 0, 0); fl.scale.setScalar(1); }); } }
const tmpC = new THREE.Color();
function burst(x, y, z, n, color, sp = 2) { tmpC.set(color); for (let k = 0; k < n && DUST.length < 400; k++) { const a = rnd() * 6.28, s = sp * (0.5 + rnd()); DUST.push({ x, y, z, vx: Math.cos(a) * s, vy: 0.8 + rnd() * 2.2, vz: Math.sin(a) * s, t: 0, r: tmpC.r, g: tmpC.g, b: tmpC.b, life: 0.6 + rnd() * 0.4 }); } }
function slashFx(x, y, z, side) { const m = slashPool.find((s) => !s.visible); if (!m) return; m.visible = true; m.userData = { t: 0, side, x, y, z }; }

// ---------- galeri ----------
const GZ = -90; const gallery = new THREE.Group(); gallery.position.set(0, 0, GZ); scene.add(gallery);
function addGallery(G, x, z, s) { const g = new THREE.Group(); for (const k of Object.keys(G)) { const p = new THREE.Group(); p.position.copy(G[k].pivot || new THREE.Vector3()); p.add(new THREE.Mesh(G[k].body, TOON), new THREE.Mesh(G[k].ol, OUT)); g.add(p); } g.position.set(x, 0, z); g.scale.setScalar(s); gallery.add(g); }
{ const f = new THREE.Mesh(new THREE.CircleGeometry(7, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#4f8a3c' })); f.position.set(0, -0.01, -1); gallery.add(f); }

const key = (t) => t[0].toUpperCase() + t.slice(1);
Promise.all(NAMES.map(load)).then((list) => {
  const G = {}; list.forEach((gl, i) => { G[NAMES[i]] = groupsOf(gl, NAMES[i] === 'ninja'); });
  for (const t of ['samurai', 'pemanah', 'oni', 'pagar', 'sawah']) { const g = G[t][key(t)]; IMS[t] = makeIM(g, 12); info[t] = tris(g.body); }
  NP = {}; let nt = 0;
  for (const part of ['torso', 'head', 'scarf', 'armL', 'armR', 'legL', 'legR']) { const g = G.ninja['Ninja_' + part]; NP[part] = { ...makeIM(g, 12), pivot: g.pivot }; nt += tris(g.body); }
  info.ninja = nt;
  const P = G.pagoda;
  makePagoda(P, (laneX(0) + laneX(1)) / 2, 1.25, 300, 0); makePagoda(P, 0, 1.0, 200, 1); makePagoda(P, (laneX(3) + laneX(4)) / 2, 1.25, 300, 2);
  [['samurai', -2.4, 2.2], ['pemanah', 0, 2.2], ['ninja', 2.4, 2.2], ['sawah', -2.4, 0], ['pagar', 0, 0], ['oni', 2.4, 0]].forEach(([t, x, z]) => addGallery(t === 'ninja' ? G.ninja : { [t]: G[t][key(t)] }, x, z, 1));
  addGallery(P, 0, -3.2, 0.8);
  document.getElementById('tri').textContent = `ninja ${info.ninja} segitiga dalam 7 bagian`;
  ready = true; placeCamera();
}).catch((e) => { const el = document.getElementById('err'); el.textContent = 'Gagal memuat model: ' + e.message; el.style.display = 'block'; });

// ---------- simulasi pameran ----------
const COMBO = 1.15; // satu rangkaian serangan ninja (2 tebasan + jeda), detik
function step(dt) {
  for (const a of ATK) {
    a.flash = Math.max(0, a.flash - dt * 4); a.show = Math.max(0, a.show - dt);
    const ob = front[a.lane]; const stopZ = ob ? ob.z - (a.type === 'oni' ? 1.35 : 1.05) : ZBOT;
    if (a.st === 'walk') {
      a.ph += dt * (a.type === 'ninja' ? 10 : 5); a.z += a.sp * dt;
      if (a.type === 'oni' && Math.floor(a.ph / Math.PI) !== Math.floor((a.ph - dt * 5) / Math.PI)) burst(a.x, 0.1, a.z + 0.3, 3, '#c9b48e', 0.8); // debu langkah berat
      if (a.z >= stopZ) { a.z = stopZ; a.st = 'hit'; a.t = 0; }
    } else if (a.st === 'hit') {
      const prev = a.t; a.t += dt;
      if (a.type === 'ninja') {
        const T0 = prev % COMBO, T1 = a.t % COMBO;
        for (const [hitAt, side] of [[0.22, 1], [0.5, -1]]) if ((T0 < hitAt && T1 >= hitAt) || (T1 < T0 && hitAt <= T1)) {
          slashFx(a.x, 0.85, a.z + 0.55, side); if (ob) { ob.flash = 1; ob.shake = 1; ob.hp -= 1; ob.show = 2; if (ob.hp <= 2) ob.hp = ob.max; }
          burst(a.x, 0.8, a.z + 0.75, 5, '#ffe9a8', 1.6);
        }
      } else if (Math.floor(a.t / 1.4) !== Math.floor(prev / 1.4)) { // oni: hantaman gada
        if (ob) { ob.flash = 1; ob.shake = 1.5; ob.hp -= 2; ob.show = 2; if (ob.hp <= 2) ob.hp = ob.max; }
        burst(a.x, 0.1, a.z + 0.8, 14, '#c9b48e', 2.6); shakeT = 0.25;
      }
      if (a.t > 4.6) { a.st = 'gone'; a.t = 0; burst(a.x, 0.7, a.z, 16, '#9aa0a6', 2); }
    } else { a.t += dt; if (a.t > 1.2) { a.st = 'walk'; a.z = ZTOP - 1 - rnd() * 4; a.hp = a.max; a.ph = rnd() * 6; burst(a.x, 0.6, a.z + 0.2, 10, '#9aa0a6', 1.5); } }
  }
  for (const d of DEF) {
    d.fire = Math.max(0, d.fire - dt * 4); d.flash = Math.max(0, d.flash - dt * 4); d.shake = Math.max(0, d.shake - dt * 4); d.show = Math.max(0, d.show - dt); d.cd -= dt;
    if (d.type === 'pemanah' && d.cd <= 0) {
      const tgt = ATK.find((a) => a.lane === d.lane && a.st !== 'gone' && a.z < d.z - 1 && a.z > d.z - 7.5); // jangkauan panah ±7,5
      if (tgt) { ARROWS.push({ x: d.x, z: d.z - 0.5, lane: d.lane }); d.fire = 1; d.cd = 1.4 + rnd() * 0.6; } else d.cd = 0.3;
    }
    if (d.type === 'samurai' && d.cd <= 0) { d.fire = 1; d.cd = 1.2 + rnd() * 2.5; }
  }
  for (let i = ARROWS.length - 1; i >= 0; i--) {
    const p = ARROWS[i]; p.z -= 13 * dt; const hit = ATK.find((a) => a.lane === p.lane && a.st !== 'gone' && Math.abs(a.z - p.z) < 0.5);
    if (hit) {
      hit.flash = 1; hit.hp -= 1; hit.show = 2; ARROWS.splice(i, 1);
      if (hit.hp <= 0) { hit.st = 'gone'; hit.t = 0; burst(hit.x, 0.7, hit.z, 18, '#9aa0a6', 2.2); }
    } else if (p.z < ZTOP - 2) ARROWS.splice(i, 1);
  }
  for (let i = DUST.length - 1; i >= 0; i--) { const q = DUST[i]; q.t += dt; q.vy -= 6 * dt; q.x += q.vx * dt; q.y = Math.max(0.05, q.y + q.vy * dt); q.z += q.vz * dt; if (q.t > q.life) DUST.splice(i, 1); }
  for (const s of slashPool) if (s.visible) { s.userData.t += dt; if (s.userData.t > 0.28) s.visible = false; }
  for (const p of PAGODAS) for (const fl of p.floors) {
    if (!fl.userData.fall) continue; fl.userData.fall += dt / 0.7; const f = Math.min(1, fl.userData.fall);
    fl.position.y = -f * f * 1.2; fl.rotation.z = Math.sin(f * 9) * 0.12 * (1 - f); fl.scale.setScalar(1 - f * 0.35);
    if (f >= 1) { fl.visible = false; fl.userData.fall = 0; }
  }
  shakeT = Math.max(0, shakeT - dt);
}
let shakeT = 0;

// ---------- pose ninja (radian; sumbu X positif = condong/ayun ke belakang untuk kaki, ke depan untuk badan) ----------
function ninjaPose(a) {
  const P = { torso: [0, 0, 0], head: [0, 0, 0], scarf: [0, 0, 0], armL: [0, 0, 0], armR: [0, 0, 0], legL: [0, 0, 0], legR: [0, 0, 0], bob: 0 };
  if (a.st === 'walk') {
    const s = Math.sin(a.ph), c = Math.cos(a.ph);
    P.legL[0] = -s * 0.8; P.legR[0] = s * 0.8;
    P.armL[0] = s * 0.75; P.armR[0] = -s * 0.75; P.armL[2] = -0.1; P.armR[2] = 0.1;
    P.torso[0] = 0.25; P.torso[1] = s * 0.14; P.head[0] = -0.15; P.head[1] = -s * 0.1;
    P.scarf[0] = -0.35 + Math.sin(a.ph * 2) * 0.25; P.scarf[1] = Math.sin(a.ph * 1.3) * 0.25;
    P.bob = Math.abs(c) * 0.1;
  } else {
    const T = a.t % COMBO;
    P.legL[0] = -0.5; P.legR[0] = 0.4; P.torso[0] = 0.2; P.head[0] = -0.12; P.scarf[0] = -0.2 + Math.sin(a.t * 9) * 0.2;
    P.armL[0] = -0.7; P.armL[2] = -0.25;
    let ax, az, tw;
    if (T < 0.14) { const k = T / 0.14; ax = ease(0, -2.4, k); az = ease(0, 0.6, k); tw = ease(0, -0.3, k); }
    else if (T < 0.26) { const k = (T - 0.14) / 0.12; ax = ease(-2.4, 0.5, k); az = ease(0.6, -0.5, k); tw = ease(-0.3, 0.35, k); }
    else if (T < 0.42) { const k = (T - 0.26) / 0.16; ax = ease(0.5, -2.1, k); az = ease(-0.5, -0.7, k); tw = ease(0.35, 0.2, k); }
    else if (T < 0.54) { const k = (T - 0.42) / 0.12; ax = ease(-2.1, 0.6, k); az = ease(-0.7, 0.6, k); tw = ease(0.2, -0.35, k); }
    else { const k = clamp01((T - 0.54) / 0.3); ax = ease(0.6, 0, k); az = ease(0.6, 0, k); tw = ease(-0.35, 0, k); }
    P.armR[0] = ax; P.armR[2] = az; P.torso[1] = tw;
    P.bob = (T > 0.14 && T < 0.3) || (T > 0.42 && T < 0.58) ? 0.06 : 0;
  }
  return P;
}

// ---------- gambar ----------
let LEAN = 0.74;
const mat4 = new THREE.Matrix4(), U = new THREE.Matrix4(), TM = new THREE.Matrix4(), PM = new THREE.Matrix4(), R4 = new THREE.Matrix4(), T4 = new THREE.Matrix4();
const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color(), v3 = new THREE.Vector3(), up = new THREE.Vector3();
function glowCol(g) { return col.setRGB(1 + g * 0.9, 1 + g * 0.3, 1 + g * 0.3); }
function put(t, x, y, z, rz, sx, sy, glow) {
  const im = IMS[t]; const s = SCALE[t]; pos.set(x, y, z); quat.setFromEuler(eul.set(-LEAN, 0, rz)); scl.set(s * sx, s * sy, s * sx);
  mat4.compose(pos, quat, scl); im.body.setMatrixAt(im.n, mat4); im.body.setColorAt(im.n, glowCol(glow)); im.n++;
}
function setPart(name, parentM, rel, rot, glow) { // parentM × T(rel) × R(rot)
  const p = NP[name]; T4.makeTranslation(rel.x, rel.y, rel.z); R4.makeRotationFromEuler(eul.set(rot[0], rot[1], rot[2]));
  PM.multiplyMatrices(parentM, T4).multiply(R4); p.body.setMatrixAt(p.n, PM); p.body.setColorAt(p.n, glowCol(glow)); p.n++; return PM;
}
function putNinja(a) {
  const P = ninjaPose(a), s = SCALE.ninja, pv = (n) => NP[n].pivot;
  pos.set(a.x, P.bob, a.z); quat.setFromEuler(eul.set(-LEAN, 0, 0)); scl.set(s, s, s); U.compose(pos, quat, scl);
  setPart('torso', U, pv('torso'), P.torso, a.flash); TM.copy(PM);
  for (const n of ['head', 'scarf', 'armL', 'armR']) setPart(n, TM, v3.copy(pv(n)).sub(pv('torso')), P[n], a.flash);
  setPart('legL', U, pv('legL'), P.legL, a.flash); setPart('legR', U, pv('legR'), P.legR, a.flash);
}
let nb = 0;
function bar(x, z, h, f, enemy) {
  if (nb >= 40) return;
  up.set(0, h + 0.25, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), -LEAN);
  pos.set(x + up.x, up.y, z + up.z); scl.set(1, 1, 1); mat4.compose(pos, camera.quaternion, scl); barBg.setMatrixAt(nb, mat4);
  v3.set(-0.4 * (1 - f), 0, 0).applyQuaternion(camera.quaternion); pos.add(v3); scl.set(Math.max(0.02, f), 1, 1); mat4.compose(pos, camera.quaternion, scl); barFg.setMatrixAt(nb, mat4);
  barFg.setColorAt(nb, col.set(enemy ? '#ff4d4d' : '#3fd68a')); nb++;
}
function draw(t) {
  if (!ready) return;
  camera.updateMatrixWorld();
  for (const k in IMS) IMS[k].n = 0; for (const k in NP) NP[k].n = 0; nb = 0;
  for (const d of DEF) {
    const still = d.type === 'sawah' || d.type === 'pagar';
    const br = still ? 0 : Math.sin(t * 2.2 + d.ph) * 0.03; const sh = Math.sin(t * 60) * 0.06 * d.shake;
    put(d.type, d.x, 0, d.z, (still ? 0 : Math.sin(t * 1.3 + d.ph) * 0.04 - d.fire * 0.12) + sh, 1 - d.fire * 0.05 - br * 0.5, 1 + d.fire * 0.1 + br, d.flash);
    if (d.show > 0 && d.type !== 'pagar' && d.type !== 'sawah') bar(d.x, d.z, HEIGHT[d.type] * SCALE[d.type], d.hp / d.max, false);
  }
  for (const a of ATK) {
    if (a.st === 'gone' || a.z < ZTOP - 0.5) continue;
    if (a.type === 'ninja') putNinja(a);
    else { const bob = a.st === 'walk' ? Math.abs(Math.sin(a.ph)) * 0.06 : 0; const k = a.t % 1.4; const swing = a.st === 'hit' ? (k < 0.35 ? -0.25 * (k / 0.35) : 0.3 * Math.max(0, 1 - (k - 0.35) / 0.3)) : Math.sin(a.ph) * 0.08; put(a.type, a.x, bob, a.z, swing, 1, 1, a.flash); }
    if (a.show > 0) bar(a.x, a.z, HEIGHT[a.type] * SCALE[a.type], Math.max(0, a.hp) / a.max, true);
  }
  for (const k in IMS) { const m = IMS[k]; m.body.count = m.ol.count = m.n; m.body.instanceMatrix.needsUpdate = true; m.body.instanceColor.needsUpdate = true; }
  for (const k in NP) { const m = NP[k]; m.body.count = m.ol.count = m.n; m.body.instanceMatrix.needsUpdate = true; m.body.instanceColor.needsUpdate = true; }
  barBg.count = barFg.count = nb; barBg.instanceMatrix.needsUpdate = true; barFg.instanceMatrix.needsUpdate = true; barFg.instanceColor.needsUpdate = true;
  ARROWS.forEach((p, i) => { mat4.makeTranslation(p.x, 0.9, p.z); arrowIM.setMatrixAt(i, mat4); }); arrowIM.count = ARROWS.length; arrowIM.instanceMatrix.needsUpdate = true;
  DUST.forEach((q, i) => { const s = 1.1 - q.t / q.life; pos.set(q.x, q.y, q.z); quat.setFromEuler(eul.set(q.t * 5, q.t * 7, 0)); scl.set(s, s, s); mat4.compose(pos, quat, scl); dustIM.setMatrixAt(i, mat4); dustIM.setColorAt(i, col.setRGB(q.r, q.g, q.b)); });
  dustIM.count = DUST.length; dustIM.instanceMatrix.needsUpdate = true; if (dustIM.instanceColor) dustIM.instanceColor.needsUpdate = true;
  for (const s of slashPool) if (s.visible) {
    const u = s.userData, k = u.t / 0.28; s.position.set(u.x, u.y, u.z); s.quaternion.copy(camera.quaternion);
    s.rotateZ(u.side > 0 ? -0.6 - k * 0.8 : Math.PI + 0.6 + k * 0.8); s.scale.setScalar(0.85 + k * 0.4); s.material.opacity = 0.9 * (1 - k);
  }
  const pl = camMode === 'galeri' ? 0 : LEAN * 0.9;
  for (const p of PAGODAS) {
    p.root.rotation.x = -pl; p.root.updateMatrixWorld();
    v3.set(0, 1.0 + shown(p) * 0.95, 0); p.root.localToWorld(v3); v3.project(camera);
    const vis = camMode !== 'galeri' && v3.z < 1 && v3.x > -1.1 && v3.x < 1.1; p.el.style.display = vis ? 'block' : 'none';
    if (vis) {
      p.el.style.left = ((v3.x + 1) / 2 * innerWidth) + 'px'; p.el.style.top = ((1 - v3.y) / 2 * innerHeight) + 'px';
      const f = p.hp / p.max; p.el.firstChild.textContent = `${p.hp}/${p.max}`;
      const b = p.el.querySelector('b'); b.style.width = (f * 100) + '%'; b.style.background = f > 0.67 ? '#3fd68a' : f > 0.34 ? '#ffd23f' : '#ff5a4f';
    }
  }
}

// ---------- kamera ----------
let camMode = 'tegak';
const controls = new OrbitControls(camera, canvas); controls.enabled = false; controls.enableDamping = true; controls.autoRotateSpeed = 0.8;
const camBase = new THREE.Vector3();
function placeCamera() {
  const w = innerWidth, h = innerHeight; camera.aspect = w / h;
  if (camMode === 'galeri' || camMode === 'ninja') {
    camera.clearViewOffset(); LEAN = 0;
    if (camMode === 'galeri') { controls.target.set(0, 1.0, GZ - 0.4); const gd = 9.5 * Math.max(1, 0.85 / camera.aspect); camera.position.set(0, 1.0 + gd * 0.45, GZ - 0.4 + gd); }
    else { const x = laneX(0), z = rowZ(4) - 1.3; controls.target.set(x + 0.3, 0.75, z); const k = Math.max(1, 0.75 / camera.aspect); camera.position.set(x - 5.6 * k, 2.8, z + 4.0 * k); } // dari samping kiri papan
    controls.enabled = true; controls.update(); camera.updateProjectionMatrix(); camBase.copy(camera.position); return;
  }
  controls.enabled = false;
  const tilt = camMode === 'tegak' ? 1.36 : 1.02; LEAN = Math.max(0, tilt - 0.62);
  const needW = LANES * LW + 1.3; const fov = THREE.MathUtils.degToRad(camera.fov);
  const span = PZ + 2.6 - (ZTOP - 1);
  const dW = needW / (2 * Math.tan(fov / 2) * camera.aspect); const dH = (span * Math.sin(tilt) * 0.92) / (2 * Math.tan(fov / 2));
  const top = 92, bot = 150; const usable = Math.max(0.4, (h - top - bot) / h);
  const d = Math.max(dW, dH / usable); const cz = (PZ + 2.6 + ZTOP - 1) / 2 + (camMode === 'miring' ? 1.6 : 0);
  camera.position.set(0, Math.sin(tilt) * d, cz + Math.cos(tilt) * d); camera.lookAt(0, 0, cz); camBase.copy(camera.position);
  camera.setViewOffset(w, h, 0, (bot - top) / 2, w, h); camera.updateProjectionMatrix();
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); placeCamera(); }
function setQuality(q) { const dpr = devicePixelRatio || 1; renderer.setPixelRatio(q === 'tinggi' ? Math.min(dpr, 2) : 1); renderer.shadowMap.enabled = q === 'tinggi' && SHADOWS; sun.castShadow = q === 'tinggi' && SHADOWS; scene.traverse((o) => { if (o.isMesh) o.castShadow = SHADOWS && !!o.material && o.material === TOON; if (o.material) [].concat(o.material).forEach((mm) => { mm.needsUpdate = true; }); }); resize(); resetStats(); }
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
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let downAt = null;
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || camMode === 'galeri' || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 12) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(pickables.filter((m) => m.parent.visible), false)[0]; if (hit) damage(hit.object.userData.pi);
});

// ---------- fps ----------
let frames = 0, acc = 0, hist = [], worst = Infinity, warm = 0;
const fpsEl = document.getElementById('fps'), avgEl = document.getElementById('avg'), cntEl = document.getElementById('cnt');
function resetStats() { hist = []; worst = Infinity; warm = 1.5; }
const clock = new THREE.Clock(); let running = true, tt = 0;
function frame(dt) {
  if (!paused) { tt += dt; step(dt); }
  if (camMode === 'ninja' && ready) { const a = ATK[0]; if (a.st !== 'gone') { v3.set(a.x + 0.3, 0.75, a.z + 1.2).sub(controls.target).multiplyScalar(Math.min(1, dt * 6)); controls.target.add(v3); camera.position.add(v3); } } // kamera mengikuti ninja jalur 1 (dari luar papan, tanpa penghalang)
  draw(tt); if (controls.enabled) controls.update();
  if (shakeT > 0 && !controls.enabled) { camera.position.set(camBase.x + (rnd() - 0.5) * 0.12, camBase.y, camBase.z + (rnd() - 0.5) * 0.12); } else if (!controls.enabled) camera.position.copy(camBase);
  renderer.render(scene, camera);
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
window.__bs = { sim: (dt = 1 / 30, n = 1) => { for (let k = 0; k < n; k++) { tt += dt; step(dt); } }, ready: () => ready, stop: () => { running = false; }, frame: (dt = 1 / 60, n = 1) => { for (let k = 0; k < n; k++) frame(dt); }, setCam: (m) => { camMode = m; controls.autoRotate = false; placeCamera(); }, damage, heal, info: () => info, atk: ATK, renderer, scene, camera };
