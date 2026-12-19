// Benteng Samurai, uji tokoh: samurai dibuat di Blender lalu dimuat dari file .glb.
// File berisi 2 mesh: "Samurai" (11 bahan warna) dan "Samurai_outline" (cangkang hitam yang sudah dibalik di Blender).
// Di sini bahan warna diubah menjadi warna per titik, lalu digambar dengan InstancedMesh + bayangan kartun (toon).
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
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);

const LANES = 5, LW = 2.2, ZTOP = -13, ZBOT = 9.5;
const laneX = (i) => (i - (LANES - 1) / 2) * LW;
const ROWS = 6, rowZ = (r) => 7.4 - r * 1.9;
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
function colored(geo, color, m) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  if (m) g.applyMatrix4(m);
  const c = color.isColor ? color : new THREE.Color(color); const n = g.attributes.position.count; const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}

// ---------- bahan ----------
const grad = new THREE.DataTexture(new Uint8Array([70, 160, 255]), 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const TOON = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
const OUT = new THREE.MeshBasicMaterial({ color: '#1b0f14' }); // sisi depan saja: cangkang sudah dibalik di Blender
const VC = new THREE.MeshLambertMaterial({ vertexColors: true });

// ---------- papan sawah ----------
{
  const parts = []; const W = LANES * LW;
  parts.push(colored(new THREE.BoxGeometry(W + 2, 0.6, ZBOT - ZTOP + 7), '#7a5b3a', M(0, -0.32, (ZBOT + ZTOP) / 2 + 1.5)));
  for (let i = 0; i < LANES; i++) {
    parts.push(colored(new THREE.BoxGeometry(LW - 0.12, 0.08, ZBOT - ZTOP), i % 2 ? '#4f8a3c' : '#579443', M(laneX(i), 0, (ZBOT + ZTOP) / 2)));
    for (let r = 0; r < ROWS; r++) parts.push(colored(new THREE.BoxGeometry(LW - 0.24, 0.03, 1.78), (i + r) % 2 ? '#6aa955' : '#619f4d', M(laneX(i), 0.05, rowZ(r))));
  }
  parts.push(colored(new THREE.BoxGeometry(W, 0.03, 3.2), '#8a6a45', M(0, 0.05, ZTOP + 1.6))); // jalan masuk musuh
  for (let i = 0; i <= LANES; i++) parts.push(colored(new THREE.BoxGeometry(0.14, 0.16, ZBOT - ZTOP), '#a77b4a', M(laneX(i) - LW / 2, 0.07, (ZBOT + ZTOP) / 2))); // pematang kayu
  const board = new THREE.Mesh(mergeGeometries(parts, false), VC); board.receiveShadow = true; scene.add(board);
}

// ---------- cahaya ----------
scene.add(new THREE.HemisphereLight('#ffffff', '#6b7a55', 1.25));
const sun = new THREE.DirectionalLight('#fff6ee', 1.9); sun.position.set(6, 20, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.03; sun.target.position.set(0, 0, -2); scene.add(sun, sun.target);

// ---------- muat samurai dari Blender ----------
const UNITS = []; for (let r = 0; r < ROWS; r++) for (let l = 0; l < LANES; l++) UNITS.push({ x: laneX(l), z: rowZ(r), ph: Math.random() * 6, slash: 0, cd: 1 + Math.random() * 3 });
let count = 30, imBody = null, imOut = null, info = { body: 0, ol: 0 };
const SCALE = 1.05; // tinggi model 1,61 → ±1,7 di papan
function fromGLB(gltf) {
  const body = [], ol = [];
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const isOutline = (o.name + (o.parent ? o.parent.name : '')).includes('outline');
    if (isOutline) { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); ol.push(g.index ? g.toNonIndexed() : g); }
    else body.push(colored(o.geometry, o.material.color, o.matrixWorld));
  });
  const b = mergeGeometries(body, false), o = mergeGeometries(ol, false);
  info = { body: b.attributes.position.count / 3, ol: o.attributes.position.count / 3 };
  imBody = new THREE.InstancedMesh(b, TOON, UNITS.length); imBody.castShadow = true;
  imOut = new THREE.InstancedMesh(o, OUT, UNITS.length); imOut.instanceMatrix = imBody.instanceMatrix;
  for (const m of [imBody, imOut]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; scene.add(m); }
  imBody.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(UNITS.length * 3).fill(1), 3);
  document.getElementById('tri').textContent = `1 samurai = ${info.body.toLocaleString('id')} + ${info.ol.toLocaleString('id')} segitiga garis tepi`;
}
new GLTFLoader().load('./models/samurai.glb', fromGLB, undefined, (e) => { document.getElementById('err').textContent = 'Gagal memuat model: ' + e.message; document.getElementById('err').style.display = 'block'; });

// ---------- gambar ----------
let LEAN = 0.74;
const mat4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color();
function draw(t, dt) {
  if (!imBody) return;
  const lean = camMode === 'dekat' ? 0 : LEAN; let n = 0;
  for (let i = 0; i < UNITS.length && n < count; i++) {
    const u = UNITS[i]; if (count === 5 && i >= 5) break;
    u.cd -= dt; if (u.cd <= 0) { u.slash = 1; u.cd = 1.5 + Math.random() * 3; } u.slash = Math.max(0, u.slash - dt * 4);
    const breathe = Math.sin(t * 2.2 + u.ph) * 0.03;
    pos.set(u.x, 0, u.z); quat.setFromEuler(eul.set(-lean, 0, Math.sin(t * 1.3 + u.ph) * 0.04 - u.slash * 0.12));
    scl.set(SCALE * (1 - u.slash * 0.05 - breathe * 0.5), SCALE * (1 + u.slash * 0.1 + breathe), SCALE * (1 - u.slash * 0.05 - breathe * 0.5));
    mat4.compose(pos, quat, scl); imBody.setMatrixAt(n, mat4); imBody.setColorAt(n, col.setScalar(1 + u.slash * 0.25)); n++;
  }
  imBody.count = imOut.count = n; imBody.instanceMatrix.needsUpdate = true; imBody.instanceColor.needsUpdate = true;
}

// ---------- kamera ----------
let camMode = 'tegak', quality = 'tinggi';
const controls = new OrbitControls(camera, canvas); controls.enabled = false; controls.enableDamping = true;
function placeCamera() {
  const w = window.innerWidth, h = window.innerHeight; camera.aspect = w / h;
  if (camMode === 'dekat') {
    camera.clearViewOffset(); const front = UNITS[2];
    controls.target.set(front.x, 0.75, front.z); camera.position.set(front.x + 2.0, 2.0, front.z + 4.4); controls.enabled = true; controls.update();
    camera.updateProjectionMatrix(); return;
  }
  controls.enabled = false;
  const tilt = camMode === 'tegak' ? 1.36 : 1.02; LEAN = Math.max(0, tilt - 0.62);
  const needW = LANES * LW + 1.3; const fov = THREE.MathUtils.degToRad(camera.fov);
  const dW = needW / (2 * Math.tan(fov / 2) * camera.aspect); const needH = (ZBOT - ZTOP + 7) * Math.sin(tilt) * 0.9; const dH = needH / (2 * Math.tan(fov / 2));
  const top = 92, bot = 150; const usable = Math.max(0.4, (h - top - bot) / h);
  const d = Math.max(dW, dH / usable); const cz = (ZBOT + ZTOP + 3) / 2;
  camera.position.set(0, Math.sin(tilt) * d, cz + Math.cos(tilt) * d); camera.lookAt(0, 0, cz);
  camera.setViewOffset(w, h, 0, (bot - top) / 2, w, h); camera.updateProjectionMatrix();
}
function resize() { renderer.setSize(window.innerWidth, window.innerHeight, false); placeCamera(); }
function setQuality(q) { quality = q; const dpr = window.devicePixelRatio || 1; renderer.setPixelRatio(q === 'tinggi' ? Math.min(dpr, 2) : 1); renderer.shadowMap.enabled = q === 'tinggi'; sun.castShadow = q === 'tinggi'; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(mm => { mm.needsUpdate = true; }); }); resize(); resetStats(); }
window.addEventListener('resize', resize);
const startQ = (window.devicePixelRatio || 1) > 2.5 && Math.min(screen.width, screen.height) < 500 ? 'hemat' : 'tinggi';
document.querySelector(`[data-q="${startQ}"]`).classList.add('on');
let paused = false;
document.querySelector('.panel').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.n) { count = +b.dataset.n; resetStats(); }
  if (b.dataset.cam) { camMode = b.dataset.cam; placeCamera(); }
  if (b.dataset.q) setQuality(b.dataset.q);
  if (b.dataset.a === 'pause') { paused = !paused; b.textContent = paused ? '▶ Lanjut' : '⏸ Jeda'; }
  if (b.dataset.a === 'reset') resetStats();
  const g = b.dataset.n ? 'n' : b.dataset.cam ? 'cam' : b.dataset.q ? 'q' : null;
  if (g) document.querySelectorAll(`[data-${g}]`).forEach(x => x.classList.toggle('on', x === b));
});

// ---------- fps ----------
let frames = 0, acc = 0, hist = [], worst = Infinity, warm = 0;
const fpsEl = document.getElementById('fps'), avgEl = document.getElementById('avg'), cntEl = document.getElementById('cnt');
function resetStats() { hist = []; worst = Infinity; warm = 1.5; }
const clock = new THREE.Clock(); let running = true, tt = 0;
function frame(dt) { if (!paused) tt += dt; draw(tt, paused ? 0 : dt); if (controls.enabled) controls.update(); renderer.render(scene, camera); }
function loop() {
  if (!running) return;
  const dt = Math.min(0.05, clock.getDelta()); frame(dt);
  frames++; acc += dt; warm -= dt;
  if (acc >= 0.5) {
    const f = frames / acc; frames = 0; acc = 0; fpsEl.textContent = `${Math.round(f)} fps`;
    if (warm <= 0) { hist.push(f); if (hist.length > 10) hist.shift(); worst = Math.min(worst, f); }
    if (hist.length) avgEl.textContent = `rata-rata ${Math.round(hist.reduce((a, b) => a + b, 0) / hist.length)} · terendah ${Math.round(worst)}`;
    cntEl.textContent = `${imBody ? imBody.count : 0} samurai`;
  }
  requestAnimationFrame(loop);
}
setQuality(startQ); loop();
window.__bs = { ready: () => !!imBody, stop: () => { running = false; }, frame: (dt = 1 / 60, n = 1) => { for (let k = 0; k < n; k++) frame(dt); }, setCam: (m) => { camMode = m; placeCamera(); }, setN: (n) => { count = n; }, info: () => info, renderer, scene, camera };
