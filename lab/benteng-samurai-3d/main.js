// Benteng Samurai, uji semua tokoh. Semua model dibuat di Blender (laptop dr. Marcus) lewat tools/blender/,
// diekspor ke models/*.glb. Tiap .glb berisi mesh badan (bahan warna) + mesh "_outline" (cangkang hitam terbalik).
// Penjaga & penyerang digambar dengan InstancedMesh (badan + garis tepi berbagi matriks); pagoda per lantai.
import * as THREE from 'three';
import { mergeGeometries } from '../diorama-3d/vendor/BufferGeometryUtils.js';
import { GLTFLoader } from '../diorama-3d/vendor/GLTFLoader.js';
import { OrbitControls } from '../diorama-3d/vendor/OrbitControls.js';

const canvas = document.getElementById('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { document.getElementById('err').style.display = 'block'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#1d2a1c');
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);
const Q = new URLSearchParams(location.search); const SHADOWS = Q.get('bayangan') !== '0', OUTLINES = Q.get('garis') !== '0'; // untuk membandingkan tampilan
const rnd = (() => { let x = 20261219; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); })();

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
  parts.push(colored(new THREE.BoxGeometry(W + 1.6, 0.05, PZ + 2.6 - ZBOT), '#b9a98a', M(0, 0.03, (PZ + 2.6 + ZBOT) / 2))); // halaman batu pagoda
  for (let i = 0; i <= LANES; i++) parts.push(colored(new THREE.BoxGeometry(0.14, 0.16, ZBOT - ZTOP), '#a77b4a', M(laneX(i) - LW / 2, 0.07, (ZBOT + ZTOP) / 2)));
  const board = new THREE.Mesh(mergeGeometries(parts, false), VC); board.receiveShadow = true; scene.add(board);
}
scene.add(new THREE.HemisphereLight('#ffffff', '#6b7a55', 1.25));
const sun = new THREE.DirectionalLight('#fff6ee', 1.9); sun.position.set(6, 22, 12); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 19, bottom: -19, near: 1, far: 70 }); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.03; sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);

// ---------- muat model dari Blender ----------
const NAMES = ['samurai', 'pemanah', 'ninja', 'oni', 'pagar', 'sawah', 'pagoda'];
const loader = new GLTFLoader();
const load = (n) => new Promise((res, rej) => loader.load(`./models/${n}.glb`, res, undefined, rej));
function groupsOf(gltf) {
  gltf.scene.updateMatrixWorld(true); const out = {};
  for (const node of gltf.scene.children) {
    const isOl = node.name.endsWith('_outline'); const base = isOl ? node.name.slice(0, -8) : node.name; const list = [];
    node.traverse((o) => {
      if (!o.isMesh) return;
      if (isOl) { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); list.push(g.index ? g.toNonIndexed() : g); }
      else list.push(colored(o.geometry, o.material.color, o.matrixWorld));
    });
    (out[base] ||= {})[isOl ? 'ol' : 'body'] = mergeGeometries(list, false);
  }
  return out;
}
const tris = (g) => g.attributes.position.count / 3;

// ---------- data penjaga & penyerang ----------
const LAYOUT = [ // baris 0 = paling dekat pagoda
  ['sawah', 'sawah', 'sawah', 'sawah', 'sawah'],
  ['pemanah', 'pemanah', 'pemanah', 'pemanah', 'pemanah'],
  ['samurai', 'pemanah', 'samurai', 'pemanah', 'samurai'],
  [null, 'samurai', null, 'samurai', null],
  ['pagar', null, 'pagar', null, 'pagar'],
];
const SCALE = { samurai: 1.05, pemanah: 1.05, ninja: 1.12, oni: 0.95, pagar: 1.12, sawah: 1.05 };
const DEF = []; const front = Array(LANES).fill(null);
LAYOUT.forEach((row, r) => row.forEach((t, l) => { if (!t) return; const d = { type: t, lane: l, x: laneX(l), z: rowZ(r), ph: rnd() * 6, cd: 1 + rnd() * 2, fire: 0, flash: 0 }; DEF.push(d); if (t !== 'sawah') front[l] = d; }));
const ATK = [['ninja', 0], ['ninja', 1], ['oni', 2], ['ninja', 3], ['oni', 4]].map(([type, lane], i) => ({ type, lane, x: laneX(lane), z: ZTOP - 2 - i * 3.5, st: 'walk', t: 0, ph: rnd() * 6, flash: 0, sp: type === 'ninja' ? 1.7 : 0.75 }));
const ARROWS = [], DUST = [];

// ---------- InstancedMesh per jenis ----------
const IMS = {}; let ready = false; const info = {};
function makeIM(g, n) {
  const body = new THREE.InstancedMesh(g.body, TOON, n); body.castShadow = true; body.count = 0;
  const ol = new THREE.InstancedMesh(g.ol, OUT, n); ol.instanceMatrix = body.instanceMatrix; ol.count = 0;
  for (const m of [body, ol]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); }
  body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
  return { body, ol, n: 0 };
}
const arrowIM = new THREE.InstancedMesh(colored(new THREE.BoxGeometry(0.05, 0.05, 0.6), '#f3ead4'), new THREE.MeshBasicMaterial({ vertexColors: true }), 60); arrowIM.count = 0; arrowIM.frustumCulled = false; scene.add(arrowIM);
const dustIM = new THREE.InstancedMesh(colored(new THREE.IcosahedronGeometry(0.16, 0), '#d8cdb8'), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }), 300); dustIM.count = 0; dustIM.frustumCulled = false; scene.add(dustIM);

// ---------- pagoda (3 lantai, bisa runtuh satu per satu) ----------
const PAGODAS = []; const pickables = [];
function makePagoda(G, x, scale, max, i) {
  const root = new THREE.Group(); root.position.set(x, 0, PZ); root.scale.setScalar(scale); scene.add(root);
  const part = (name) => { const grp = new THREE.Group(); const b = new THREE.Mesh(G[name].body, TOON); b.castShadow = true; b.receiveShadow = true; const o = new THREE.Mesh(G[name].ol, OUT); grp.add(b, o); root.add(grp); b.userData.pi = i; pickables.push(b); return grp; };
  const p = { root, base: part('Pagoda_base'), floors: [part('Pagoda_L1'), part('Pagoda_L2'), part('Pagoda_L3')], hp: max, max, el: document.getElementById('hp' + i) };
  PAGODAS.push(p); return p;
}
const shown = (p) => Math.ceil((p.hp / p.max) * 3 - 1e-6);
function damage(i) {
  const p = PAGODAS[i]; if (!p || p.hp <= 0) return;
  const before = shown(p); p.hp = Math.max(0, Math.round(p.hp - p.max / 3)); const after = shown(p);
  for (let f = before - 1; f >= after; f--) { p.floors[f].userData.fall = 0.0001; puff(p, f); }
}
function heal() { for (const p of PAGODAS) { p.hp = p.max; p.floors.forEach((fl) => { fl.visible = true; fl.userData.fall = 0; fl.position.set(0, 0, 0); fl.rotation.set(0, 0, 0); fl.scale.setScalar(1); }); } }
function puff(p, f) {
  const wp = new THREE.Vector3(0, [0.9, 1.7, 2.5][f], 0); p.root.localToWorld(wp);
  for (let k = 0; k < 26 && DUST.length < 300; k++) { const a = rnd() * 6.28, s = 1.5 + rnd() * 2.5; DUST.push({ x: wp.x, y: wp.y, z: wp.z, vx: Math.cos(a) * s, vy: 1 + rnd() * 2.5, vz: Math.sin(a) * s, t: 0 }); }
}

// ---------- galeri (satu dari tiap tokoh, bisa diputar) ----------
const GZ = -90; const gallery = new THREE.Group(); gallery.position.set(0, 0, GZ); scene.add(gallery);
function addGallery(G, x, z, s) { for (const k of Object.keys(G)) { const g = new THREE.Group(); const b = new THREE.Mesh(G[k].body, TOON); g.add(b, new THREE.Mesh(G[k].ol, OUT)); g.position.set(x, 0, z); g.scale.setScalar(s); gallery.add(g); } }
{ const f = new THREE.Mesh(new THREE.CircleGeometry(7, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#4f8a3c' })); f.position.set(0, -0.01, -1); gallery.add(f); }

const key = (t) => t[0].toUpperCase() + t.slice(1);
Promise.all(NAMES.map(load)).then((list) => {
  const G = {}; list.forEach((gl, i) => { G[NAMES[i]] = groupsOf(gl); });
  for (const t of ['samurai', 'pemanah', 'ninja', 'oni', 'pagar', 'sawah']) { const g = G[t][key(t)]; IMS[t] = makeIM(g, 12); info[t] = [tris(g.body), tris(g.ol)]; }
  const P = G.pagoda; info.pagoda = Object.values(P).reduce((s, g) => s + tris(g.body) + tris(g.ol), 0);
  makePagoda(P, (laneX(0) + laneX(1)) / 2, 1.25, 300, 0); makePagoda(P, 0, 1.0, 200, 1); makePagoda(P, (laneX(3) + laneX(4)) / 2, 1.25, 300, 2);
  [['samurai', -2.4, 2.2], ['pemanah', 0, 2.2], ['ninja', 2.4, 2.2], ['sawah', -2.4, 0], ['pagar', 0, 0], ['oni', 2.4, 0]].forEach(([t, x, z]) => addGallery({ [t]: G[t][key(t)] }, x, z, 1));
  addGallery(P, 0, -3.2, 0.8);
  document.getElementById('tri').textContent = `segitiga: samurai ${info.samurai[0]}, oni ${info.oni[0]} (+ garis tepi)`;
  ready = true; placeCamera();
}).catch((e) => { const el = document.getElementById('err'); el.textContent = 'Gagal memuat model: ' + e.message; el.style.display = 'block'; });

// ---------- simulasi pameran ----------
function step(dt) {
  for (const a of ATK) {
    a.ph += dt * (a.type === 'ninja' ? 9 : 5); a.flash = Math.max(0, a.flash - dt * 4);
    const ob = front[a.lane]; const stopZ = ob ? ob.z - (a.type === 'oni' ? 1.35 : 1.1) : ZBOT;
    if (a.st === 'walk') { a.z += a.sp * dt; if (a.z >= stopZ) { a.z = stopZ; a.st = 'hit'; a.t = 0; } }
    else if (a.st === 'hit') {
      a.t += dt; if (ob && Math.floor(a.t / 0.6) !== Math.floor((a.t - dt) / 0.6)) ob.flash = 1;
      if (a.t > 3.5) { a.st = 'gone'; a.t = 0; for (let k = 0; k < 10 && DUST.length < 300; k++) { const q = rnd() * 6.28; DUST.push({ x: a.x, y: 0.7, z: a.z, vx: Math.cos(q) * 2, vy: 1.5 + rnd() * 2, vz: Math.sin(q) * 2, t: 0 }); } }
    } else { a.t += dt; if (a.t > 1.2) { a.st = 'walk'; a.z = ZTOP - 1 - rnd() * 4; } }
  }
  for (const d of DEF) {
    d.fire = Math.max(0, d.fire - dt * 4); d.flash = Math.max(0, d.flash - dt * 4); d.cd -= dt;
    if (d.type === 'pemanah' && d.cd <= 0) {
      const tgt = ATK.find((a) => a.lane === d.lane && a.st !== 'gone' && a.z < d.z - 1 && a.z > ZTOP);
      if (tgt) { ARROWS.push({ x: d.x, z: d.z - 0.5, lane: d.lane }); d.fire = 1; d.cd = 1.4 + rnd() * 0.6; } else d.cd = 0.3;
    }
    if (d.type === 'samurai' && d.cd <= 0) { d.fire = 1; d.cd = 1.2 + rnd() * 2.5; }
  }
  for (let i = ARROWS.length - 1; i >= 0; i--) {
    const p = ARROWS[i]; p.z -= 13 * dt; const hit = ATK.find((a) => a.lane === p.lane && a.st !== 'gone' && Math.abs(a.z - p.z) < 0.5);
    if (hit) { hit.flash = 1; ARROWS.splice(i, 1); } else if (p.z < ZTOP - 2) ARROWS.splice(i, 1);
  }
  for (let i = DUST.length - 1; i >= 0; i--) { const q = DUST[i]; q.t += dt; q.vy -= 6 * dt; q.x += q.vx * dt; q.y = Math.max(0.05, q.y + q.vy * dt); q.z += q.vz * dt; if (q.t > 0.9) DUST.splice(i, 1); }
  for (const p of PAGODAS) for (const fl of p.floors) {
    if (!fl.userData.fall) continue; fl.userData.fall += dt / 0.7; const f = Math.min(1, fl.userData.fall);
    fl.position.y = -f * f * 1.2; fl.rotation.z = Math.sin(f * 9) * 0.12 * (1 - f); fl.scale.setScalar(1 - f * 0.35);
    if (f >= 1) { fl.visible = false; fl.userData.fall = 0; }
  }
}

// ---------- gambar ----------
let LEAN = 0.74;
const mat4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color(), v3 = new THREE.Vector3();
function put(t, x, y, z, rz, sx, sy, glow) {
  const im = IMS[t]; const s = SCALE[t]; pos.set(x, y, z); quat.setFromEuler(eul.set(-LEAN, 0, rz)); scl.set(s * sx, s * sy, s * sx);
  mat4.compose(pos, quat, scl); im.body.setMatrixAt(im.n, mat4); im.body.setColorAt(im.n, col.setRGB(1 + glow * 0.9, 1 + glow * 0.3, 1 + glow * 0.3)); im.n++;
}
function draw(t) {
  if (!ready) return;
  for (const k in IMS) IMS[k].n = 0;
  for (const d of DEF) {
    const still = d.type === 'sawah' || d.type === 'pagar';
    const br = still ? 0 : Math.sin(t * 2.2 + d.ph) * 0.03;
    put(d.type, d.x, 0, d.z, still ? 0 : Math.sin(t * 1.3 + d.ph) * 0.04 - d.fire * 0.12, 1 - d.fire * 0.05 - br * 0.5, 1 + d.fire * 0.1 + br, d.flash);
  }
  for (const a of ATK) {
    if (a.st === 'gone' || a.z < ZTOP - 0.5) continue;
    const bob = a.st === 'walk' ? Math.abs(Math.sin(a.ph)) * (a.type === 'ninja' ? 0.12 : 0.06) : 0;
    const swing = a.st === 'hit' ? Math.sin(a.t * 10) * 0.18 : Math.sin(a.ph) * 0.08;
    put(a.type, a.x, bob, a.z, swing, 1, 1, a.flash);
  }
  for (const k in IMS) { const m = IMS[k]; m.body.count = m.ol.count = m.n; m.body.instanceMatrix.needsUpdate = true; m.body.instanceColor.needsUpdate = true; }
  ARROWS.forEach((p, i) => { mat4.makeTranslation(p.x, 0.9, p.z); arrowIM.setMatrixAt(i, mat4); }); arrowIM.count = ARROWS.length; arrowIM.instanceMatrix.needsUpdate = true;
  DUST.forEach((q, i) => { const s = 1.2 - q.t; pos.set(q.x, q.y, q.z); quat.setFromEuler(eul.set(q.t * 5, q.t * 7, 0)); scl.set(s, s, s); mat4.compose(pos, quat, scl); dustIM.setMatrixAt(i, mat4); }); dustIM.count = DUST.length; dustIM.instanceMatrix.needsUpdate = true;
  const pl = camMode === 'galeri' ? 0 : LEAN * 0.9; camera.updateMatrixWorld();
  for (const p of PAGODAS) {
    p.root.rotation.x = -pl; p.root.updateMatrixWorld();
    v3.set(0, 1.0 + shown(p) * 0.95, 0); p.root.localToWorld(v3); v3.project(camera);
    const vis = camMode !== 'galeri' && v3.z < 1; p.el.style.display = vis ? 'block' : 'none';
    if (vis) {
      p.el.style.left = ((v3.x + 1) / 2 * innerWidth) + 'px'; p.el.style.top = ((1 - v3.y) / 2 * innerHeight) + 'px';
      const f = p.hp / p.max; p.el.firstChild.textContent = `${p.hp}/${p.max}`;
      const bar = p.el.querySelector('b'); bar.style.width = (f * 100) + '%'; bar.style.background = f > 0.67 ? '#3fd68a' : f > 0.34 ? '#ffd23f' : '#ff5a4f';
    }
  }
}

// ---------- kamera ----------
let camMode = 'tegak';
const controls = new OrbitControls(camera, canvas); controls.enabled = false; controls.enableDamping = true; controls.autoRotateSpeed = 0.8;
function placeCamera() {
  const w = innerWidth, h = innerHeight; camera.aspect = w / h;
  if (camMode === 'galeri') {
    camera.clearViewOffset(); controls.target.set(0, 1.0, GZ - 0.4); const gd = 9.5 * Math.max(1, 0.85 / camera.aspect); camera.position.set(0, 1.0 + gd * 0.45, GZ - 0.4 + gd);
    controls.enabled = true; controls.update(); camera.updateProjectionMatrix(); return;
  }
  controls.enabled = false;
  const tilt = camMode === 'tegak' ? 1.36 : 1.02; LEAN = Math.max(0, tilt - 0.62);
  const needW = LANES * LW + 1.3; const fov = THREE.MathUtils.degToRad(camera.fov);
  const span = PZ + 2.6 - (ZTOP - 1);
  const dW = needW / (2 * Math.tan(fov / 2) * camera.aspect); const dH = (span * Math.sin(tilt) * 0.92) / (2 * Math.tan(fov / 2));
  const top = 92, bot = 150; const usable = Math.max(0.4, (h - top - bot) / h);
  const d = Math.max(dW, dH / usable); const cz = (PZ + 2.6 + ZTOP - 1) / 2 + (camMode === 'miring' ? 1.6 : 0);
  camera.position.set(0, Math.sin(tilt) * d, cz + Math.cos(tilt) * d); camera.lookAt(0, 0, cz);
  camera.setViewOffset(w, h, 0, (bot - top) / 2, w, h); camera.updateProjectionMatrix();
}
function resize() { renderer.setSize(innerWidth, innerHeight, false); placeCamera(); }
function setQuality(q) { const dpr = devicePixelRatio || 1; renderer.setPixelRatio(q === 'tinggi' ? Math.min(dpr, 2) : 1); renderer.shadowMap.enabled = q === 'tinggi' && SHADOWS; sun.castShadow = q === 'tinggi' && SHADOWS; scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((mm) => { mm.needsUpdate = true; }); }); resize(); resetStats(); }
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
// ketuk pagoda = kurangi sepertiga nyawa (uji runtuh per lantai)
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
function frame(dt) { if (!paused) { tt += dt; step(dt); } draw(tt); if (controls.enabled) controls.update(); renderer.render(scene, camera); }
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
window.__bs = { sim: (dt = 1 / 30, n = 1) => { for (let k = 0; k < n; k++) { tt += dt; step(dt); } }, ready: () => ready, stop: () => { running = false; }, frame: (dt = 1 / 60, n = 1) => { for (let k = 0; k < n; k++) frame(dt); }, setCam: (m) => { camMode = m; controls.autoRotate = false; placeCamera(); }, damage, heal, info: () => info, renderer, scene, camera };
