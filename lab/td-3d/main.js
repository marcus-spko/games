// Uji beban 3D tower defence (tema Imun Wars). Bukan game: hanya mengukur kelancaran & kejelasan dengan banyak unit.
// Semua unit memakai InstancedMesh (satu panggilan gambar per jenis), model dibuat dari kode dengan warna per titik.
import * as THREE from 'three';
import { mergeGeometries } from '../diorama-3d/vendor/BufferGeometryUtils.js';

const canvas = document.getElementById('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { document.getElementById('err').style.display = 'block'; throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#2a1420');
const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 200);

// ---------- papan ----------
const LANES = 5, LW = 2.2, ZTOP = -13, ZBOT = 9.5; // jalur tegak; musuh datang dari atas (z negatif)
const laneX = (i) => (i - (LANES - 1) / 2) * LW;
const ROWS = 6, rowZ = (r) => 7.4 - r * 1.9; // 6 baris menara di bagian bawah
const rnd = (() => { let x = 20261219; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); })();

// pembantu: geometri berwarna (warna per titik) lalu digabung
function colored(geo, color, m) { let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv'); if (m) g.applyMatrix4(m); const c = new THREE.Color(color); const n = g.attributes.position.count; const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const merge = (list) => { const g = mergeGeometries(list, false); g.computeVertexNormals(); return g; };
const VC = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

{ // jaringan tubuh, pembuluh (jalur), sel darah hiasan, organ di bawah
  const parts = [];
  parts.push(colored(new THREE.BoxGeometry(LANES * LW + 3, 0.6, ZBOT - ZTOP + 7), '#d98f8f', M(0, -0.32, (ZBOT + ZTOP) / 2 + 1.5)));
  for (let i = 0; i < LANES; i++) {
    parts.push(colored(new THREE.BoxGeometry(LW - 0.25, 0.08, ZBOT - ZTOP), i % 2 ? '#b8404d' : '#c24a56', M(laneX(i), 0, (ZBOT + ZTOP) / 2)));
    for (let k = 0; k < 7; k++) parts.push(colored(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 8), '#e05a66', M(laneX(i) + (rnd() - 0.5) * 1.2, 0.07, ZTOP + 1 + rnd() * 9, 0, 0, 0, 1, 1, 0.75)));
    for (let r = 0; r < ROWS; r++) parts.push(colored(new THREE.BoxGeometry(LW - 0.5, 0.03, 1.6), '#a8363f', M(laneX(i), 0.05, rowZ(r))));
  }
  for (let i = 0; i <= LANES; i++) parts.push(colored(new THREE.BoxGeometry(0.18, 0.18, ZBOT - ZTOP), '#f0a8a8', M(laneX(i) - LW / 2, 0.05, (ZBOT + ZTOP) / 2)));
  // organ: jantung, paru, otak
  const oz = ZBOT + 1.6;
  parts.push(colored(new THREE.IcosahedronGeometry(0.75, 1), '#d72638', M(-3.6, 0.8, oz, 0, 0, 0, 1, 1, 0.9)), colored(new THREE.IcosahedronGeometry(0.62, 1), '#d72638', M(-3.0, 1.0, oz - 0.2)), colored(new THREE.ConeGeometry(0.8, 1.1, 7), '#b81d2e', M(-3.3, 0.35, oz + 0.25, Math.PI, 0, 0.3)));
  parts.push(colored(new THREE.IcosahedronGeometry(0.7, 1), '#f29bb2', M(-0.55, 0.8, oz, 0, 0, 0, 0.8, 1.2, 0.8)), colored(new THREE.IcosahedronGeometry(0.7, 1), '#f29bb2', M(0.55, 0.8, oz, 0, 0, 0, 0.8, 1.2, 0.8)), colored(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 6), '#e8e0d8', M(0, 1.3, oz)));
  parts.push(colored(new THREE.IcosahedronGeometry(0.9, 1), '#f4b6c2', M(3.4, 0.9, oz, 0, 0, 0, 1.1, 0.8, 0.9)), colored(new THREE.BoxGeometry(0.05, 0.75, 1.5), '#d98a9a', M(3.4, 1.2, oz)));
  // mitokondria (penghasil ATP) di tepi
  for (let k = 0; k < 6; k++) { const side = k % 2 ? 1 : -1; parts.push(colored(new THREE.CapsuleGeometry(0.3, 0.7, 2, 6), '#f08a24', M(side * (LANES * LW / 2 + 0.9), 0.3, 6 - k * 2.4, Math.PI / 2, 0, 0))); }
  const board = new THREE.Mesh(merge(parts), VC); board.receiveShadow = true; scene.add(board);
}

// ---------- model unit ----------
const virusGeo = (() => { const p = [colored(new THREE.IcosahedronGeometry(0.42, 0), '#5fd35f')]; const ico = new THREE.IcosahedronGeometry(1, 0).toNonIndexed(); const seen = new Set(); const pos = ico.attributes.position; const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < pos.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pos, i); const k = v.toArray().map(n => n.toFixed(2)).join(); if (seen.has(k)) continue; seen.add(k);
    const q = new THREE.Quaternion().setFromUnitVectors(up, v.clone().normalize()); const m = new THREE.Matrix4().compose(v.clone().multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)); p.push(colored(new THREE.ConeGeometry(0.08, 0.22, 4), '#c8f56a', m)); }
  return merge(p); })();
const bactGeo = merge([colored(new THREE.CapsuleGeometry(0.24, 0.6, 2, 6), '#9b5de5', M(0, 0, 0, Math.PI / 2)), colored(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 4), '#7a3fc4', M(0, 0, 0.65, Math.PI / 2))]);
const neutroGeo = merge([colored(new THREE.CylinderGeometry(0.5, 0.6, 0.2, 8), '#5b6b8c', M(0, 0.1, 0)), colored(new THREE.IcosahedronGeometry(0.5, 1), '#f4f1ea', M(0, 0.65, 0)),
  colored(new THREE.IcosahedronGeometry(0.17, 0), '#6c3fb5', M(-0.15, 0.95, 0.1)), colored(new THREE.IcosahedronGeometry(0.17, 0), '#6c3fb5', M(0.12, 1.0, -0.05)), colored(new THREE.IcosahedronGeometry(0.15, 0), '#6c3fb5', M(0.02, 0.9, 0.22))]);
const macroGeo = merge([colored(new THREE.CylinderGeometry(0.55, 0.65, 0.2, 8), '#5b6b8c', M(0, 0.1, 0)), colored(new THREE.IcosahedronGeometry(0.62, 1), '#f2d27a', M(0, 0.7, 0, 0, 0, 0, 1, 0.85, 1)),
  ...[0, 1, 2, 3].map(k => colored(new THREE.ConeGeometry(0.16, 0.5, 5), '#e8bf55', M(Math.cos(k * 1.57) * 0.55, 0.7, Math.sin(k * 1.57) * 0.55, 0, 0, Math.cos(k * 1.57) * -1.3 + (k % 2 ? 0 : 0), 1))), colored(new THREE.IcosahedronGeometry(0.2, 0), '#a0522d', M(0, 1.15, 0))]);
const abGeo = merge([colored(new THREE.CylinderGeometry(0.5, 0.6, 0.2, 8), '#5b6b8c', M(0, 0.1, 0)), colored(new THREE.CylinderGeometry(0.1, 0.12, 0.7, 6), '#4aa3ff', M(0, 0.55, 0)),
  colored(new THREE.CylinderGeometry(0.09, 0.09, 0.6, 6), '#4aa3ff', M(-0.22, 1.1, 0, 0, 0, 0.6)), colored(new THREE.CylinderGeometry(0.09, 0.09, 0.6, 6), '#4aa3ff', M(0.22, 1.1, 0, 0, 0, -0.6)),
  colored(new THREE.IcosahedronGeometry(0.1, 0), '#ffe066', M(-0.4, 1.35, 0)), colored(new THREE.IcosahedronGeometry(0.1, 0), '#ffe066', M(0.4, 1.35, 0))]);
const projGeo = colored(new THREE.IcosahedronGeometry(0.12, 0), '#fff3a0');
const partGeo = colored(new THREE.BoxGeometry(0.12, 0.12, 0.12), '#ffffff');
const ringGeo = new THREE.RingGeometry(0.48, 0.62, 16).rotateX(-Math.PI / 2);
const barGeo = new THREE.PlaneGeometry(0.8, 0.11);

function IM(geo, mat, n, shadow = true) { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.castShadow = shadow; m.frustumCulled = false; scene.add(m); return m; }
const MAXE = 160;
const imVirus = IM(virusGeo, VC, MAXE), imBact = IM(bactGeo, VC, MAXE);
const imNeu = IM(neutroGeo, VC, 30), imMac = IM(macroGeo, VC, 30), imAb = IM(abGeo, VC, 30);
const projMat = new THREE.MeshBasicMaterial({ vertexColors: true }); const imProj = IM(projGeo, projMat, 400, false);
const partMat = new THREE.MeshBasicMaterial({ color: '#ffffff' }); const imPart = IM(partGeo, partMat, 600, false); imPart.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(600 * 3), 3);
const ringRed = IM(ringGeo, new THREE.MeshBasicMaterial({ color: '#ff3b3b', transparent: true, opacity: 0.85, depthWrite: false }), MAXE, false);
const ringBlue = IM(ringGeo, new THREE.MeshBasicMaterial({ color: '#3fa0ff', transparent: true, opacity: 0.85, depthWrite: false }), 30, false);
const barBg = IM(barGeo, new THREE.MeshBasicMaterial({ color: '#1a1a1a', depthTest: false, transparent: true }), MAXE, false);
const barFg = IM(barGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true }), MAXE, false); barFg.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXE * 3), 3);
barBg.renderOrder = 10; barFg.renderOrder = 11;
// sorot kena tembak: warna per-instans
for (const m of [imVirus, imBact]) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXE * 3).fill(1), 3);

// ---------- cahaya ----------
scene.add(new THREE.HemisphereLight('#ffe6ee', '#5a2a35', 1.4));
const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(8, 20, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.03; sun.target.position.set(0, 0, -2); scene.add(sun, sun.target);

// ---------- simulasi sederhana ----------
const towers = []; const KINDS = ['neu', 'mac', 'ab'];
for (let l = 0; l < LANES; l++) for (let r = 0; r < ROWS; r++) towers.push({ lane: l, x: laneX(l), z: rowZ(r), kind: KINDS[(l + r) % 3], cd: rnd(), fire: 0 });
const enemies = []; const projs = []; const parts = [];
let target = 80, paused = false;
function spawn() { const lane = Math.floor(rnd() * LANES); const bact = rnd() < 0.4; enemies.push({ lane, x: laneX(lane) + (rnd() - 0.5) * 0.7, z: ZTOP - rnd() * 4, hp: bact ? 6 : 3, max: bact ? 6 : 3, bact, sp: bact ? 1.1 : 1.6 + rnd() * 0.5, hit: 0, spin: rnd() * 6 }); }
function burst(x, z, col) { for (let k = 0; k < 6; k++) { if (parts.length >= 600) return; const a = rnd() * 6.28; parts.push({ x, y: 0.6, z, vx: Math.cos(a) * 2.5, vy: 2 + rnd() * 2, vz: Math.sin(a) * 2.5, t: 0, col }); } }
const C_V = new THREE.Color('#9dff7a'), C_B = new THREE.Color('#d0a0ff');
function step(dt) {
  while (enemies.length < target) spawn(); while (enemies.length > target) enemies.pop();
  for (const e of enemies) { e.z += e.sp * dt; e.spin += dt * 2; e.hit = Math.max(0, e.hit - dt * 4); if (e.z > ZBOT) { e.z = ZTOP - rnd() * 3; e.hp = e.max; } }
  for (const t of towers) {
    t.cd -= dt; t.fire = Math.max(0, t.fire - dt * 5); if (t.cd > 0) continue;
    let best = null; for (const e of enemies) if (e.lane === t.lane && e.z < t.z && e.z > t.z - 9 && e.z > ZTOP && (!best || e.z > best.z)) best = e;
    if (best) { t.cd = t.kind === 'mac' ? 1.2 : t.kind === 'ab' ? 0.55 : 0.8; t.fire = 1; projs.push({ x: t.x, z: t.z - 0.4, lane: t.lane, dmg: t.kind === 'mac' ? 2 : 1, kind: t.kind }); } else t.cd = 0.2;
  }
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i]; p.z -= 14 * dt; let hit = null;
    for (const e of enemies) if (e.lane === p.lane && Math.abs(e.z - p.z) < 0.45 && Math.abs(e.x - p.x) < 0.8) { hit = e; break; }
    if (hit) { hit.hp -= p.dmg; hit.hit = 1; projs.splice(i, 1); if (hit.hp <= 0) { burst(hit.x, hit.z, hit.bact ? C_B : C_V); hit.z = ZTOP - rnd() * 4; hit.hp = hit.max; } continue; }
    if (p.z < ZTOP - 2) projs.splice(i, 1);
  }
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.t > 0.7 || q.y < 0) parts.splice(i, 1); }
}
// ---------- tulis matriks instans ----------
const mat4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color();
function put(m, i, x, y, z, ry = 0, s = 1, sx = s) { pos.set(x, y, z); quat.setFromEuler(eul.set(0, ry, 0)); scl.set(sx, s, s); mat4.compose(pos, quat, scl); m.setMatrixAt(i, mat4); }
function putBill(m, i, x, y, z, sx) { pos.set(x, y, z); scl.set(sx, 1, 1); mat4.compose(pos, camera.quaternion, scl); m.setMatrixAt(i, mat4); }
function draw(t) {
  let nv = 0, nb = 0, nr = 0, nbar = 0;
  for (const e of enemies) {
    if (e.z < ZTOP - 0.5) continue;
    const bob = Math.sin(t * 6 + e.spin) * 0.06; const m = e.bact ? imBact : imVirus; const i = e.bact ? nb++ : nv++;
    put(m, i, e.x, 0.55 + bob, e.z, e.bact ? 0 : e.spin); col.setRGB(1, 1 - e.hit * 0.7, 1 - e.hit * 0.7); m.setColorAt(i, col);
    put(ringRed, nr++, e.x, 0.06, e.z, 0, 1);
    if (e.hp < e.max) { putBill(barBg, nbar, e.x, 1.35, e.z, 1); const f = e.hp / e.max; pos.set(e.x - 0.4 * (1 - f), 1.35, e.z); scl.set(f, 1, 1); mat4.compose(pos, camera.quaternion, scl); barFg.setMatrixAt(nbar, mat4); barFg.setColorAt(nbar, col.set(f > 0.5 ? '#3fd68a' : f > 0.25 ? '#ffd23f' : '#ff5a4f')); nbar++; }
  }
  imVirus.count = nv; imBact.count = nb; ringRed.count = nr; barBg.count = nbar; barFg.count = nbar;
  let nn = 0, nm = 0, na = 0;
  towers.forEach((w, k) => { const s = 1 + w.fire * 0.12; if (w.kind === 'neu') put(imNeu, nn++, w.x, 0.05, w.z, t * 0.5 + k, s); else if (w.kind === 'mac') put(imMac, nm++, w.x, 0.05, w.z, Math.sin(t + k) * 0.3, s); else put(imAb, na++, w.x, 0.05, w.z, 0, s); put(ringBlue, k, w.x, 0.06, w.z, 0, 1.25); });
  imNeu.count = nn; imMac.count = nm; imAb.count = na; ringBlue.count = towers.length;
  projs.forEach((p, i) => put(imProj, i, p.x, 0.75, p.z, 0, p.kind === 'mac' ? 1.6 : 1)); imProj.count = projs.length;
  parts.forEach((q, i) => { put(imPart, i, q.x, q.y, q.z, q.t * 8, 1 - q.t); imPart.setColorAt(i, q.col); }); imPart.count = parts.length;
  for (const m of [imVirus, imBact, imNeu, imMac, imAb, imProj, imPart, ringRed, ringBlue, barBg, barFg]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}

// ---------- kamera tetap, layar, mutu ----------
let camMode = 'miring', quality = 'tinggi';
function placeCamera() {
  const w = window.innerWidth, h = window.innerHeight; const aspect = w / h; camera.aspect = aspect;
  const tilt = camMode === 'tegak' ? 1.36 : 1.02; // sudut dari bidang papan (radian)
  const needW = LANES * LW + 2.2; const fov = THREE.MathUtils.degToRad(camera.fov);
  const dW = needW / (2 * Math.tan(fov / 2) * aspect); const needH = (ZBOT - ZTOP + 7) * Math.sin(tilt) * 0.9; const dH = needH / (2 * Math.tan(fov / 2));
  // sisakan ruang untuk angka di atas (±92 px) dan tombol di bawah (±118 px)
  const top = 92, bot = 150; const usable = Math.max(0.4, (h - top - bot) / h);
  const d = Math.max(dW, dH / usable); const cz = (ZBOT + ZTOP + 3) / 2;
  camera.position.set(0, Math.sin(tilt) * d, cz + Math.cos(tilt) * d); camera.lookAt(0, 0, cz);
  camera.setViewOffset(w, h, 0, (bot - top) / 2, w, h); camera.updateProjectionMatrix();
}
function resize() { renderer.setSize(window.innerWidth, window.innerHeight, false); placeCamera(); }
function setQuality(q) { quality = q; const dpr = window.devicePixelRatio || 1; renderer.setPixelRatio(q === 'tinggi' ? Math.min(dpr, 2) : 1); renderer.shadowMap.enabled = q === 'tinggi'; sun.castShadow = q === 'tinggi'; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); resize(); resetStats(); }
window.addEventListener('resize', resize);
const startQ = (window.devicePixelRatio || 1) > 2.5 && Math.min(screen.width, screen.height) < 500 ? 'hemat' : 'tinggi';
document.querySelector(`[data-q="${startQ}"]`).classList.add('on');
document.querySelector('.panel').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.n) { target = +b.dataset.n; resetStats(); }
  if (b.dataset.cam) { camMode = b.dataset.cam; placeCamera(); }
  if (b.dataset.q) setQuality(b.dataset.q);
  if (b.dataset.a === 'pause') { paused = !paused; b.textContent = paused ? '▶ Lanjut' : '⏸ Jeda'; }
  if (b.dataset.a === 'reset') resetStats();
  const g = b.dataset.n ? 'n' : b.dataset.cam ? 'cam' : b.dataset.q ? 'q' : null;
  if (g) document.querySelectorAll(`[data-${g}]`).forEach(x => x.classList.toggle('on', x === b));
});

// ---------- ukur fps: sesaat, rata-rata 5 detik, terendah ----------
let frames = 0, acc = 0, hist = [], worst = Infinity, warm = 0;
const fpsEl = document.getElementById('fps'), avgEl = document.getElementById('avg'), cntEl = document.getElementById('cnt');
function resetStats() { hist = []; worst = Infinity; warm = 1.5; }
const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(0.05, clock.getDelta()); const t = clock.elapsedTime;
  if (!paused) step(dt);
  draw(t); renderer.render(scene, camera);
  frames++; acc += dt; warm -= dt;
  if (acc >= 0.5) {
    const f = frames / acc; frames = 0; acc = 0; fpsEl.textContent = `${Math.round(f)} fps`;
    if (warm <= 0) { hist.push(f); if (hist.length > 10) hist.shift(); worst = Math.min(worst, f); }
    if (hist.length) avgEl.textContent = `rata-rata ${Math.round(hist.reduce((a, b) => a + b, 0) / hist.length)} · terendah ${Math.round(worst)}`;
    cntEl.textContent = `${enemies.length} kuman · ${towers.length} sel imun · ${projs.length} peluru`;
  }
  requestAnimationFrame(loop);
}
setQuality(startQ); loop();
window.__td = { setN: (n) => { target = n; }, setCam: (m) => { camMode = m; placeCamera(); }, step, draw, renderer, scene, camera };
