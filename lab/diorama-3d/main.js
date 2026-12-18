// Uji coba 3D low-poly: diorama Warung Oma. Semua model dibuat dengan kode (tanpa file model), Three.js r171.
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';

const canvas = document.getElementById('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { document.getElementById('err').style.display = 'block'; throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.46; controls.minDistance = 4; controls.maxDistance = 48; controls.target.set(0, 1, 0);
camera.position.set(18, 16, 22);

// ---------- pembantu: bentuk statis digabung per warna agar ringan ----------
const V3 = THREE.Vector3, E = THREE.Euler, Q = THREE.Quaternion, M4 = THREE.Matrix4;
const stack = [new M4()];
const statics = new Map();
function push(x, y, z, ry = 0, s = 1) { stack.push(stack[stack.length - 1].clone().multiply(new M4().compose(new V3(x, y, z), new Q().setFromEuler(new E(0, ry, 0)), new V3(s, s, s)))); }
function pop() { stack.pop(); }
function S(geo, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], f = {}) {
  const m = stack[stack.length - 1].clone().multiply(new M4().compose(new V3(...p), new Q().setFromEuler(new E(...r)), new V3(...s)));
  let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.deleteAttribute('uv'); g.applyMatrix4(m);
  const key = `${color}|${f.glow ? 'g' : ''}|${f.cast === false ? 0 : 1}|${f.receive === false ? 0 : 1}`;
  if (!statics.has(key)) statics.set(key, []); statics.get(key).push(g);
}
const BOX = new THREE.BoxGeometry(1, 1, 1);
const cyl = (seg = 8, top = 1, bot = 1) => new THREE.CylinderGeometry(top, bot, 1, seg);
const CYL6 = cyl(6), CYL8 = cyl(8), CYL12 = cyl(12);
const CONE4 = new THREE.ConeGeometry(1, 1, 4), CONE7 = new THREE.ConeGeometry(1, 1, 7), CONE6 = new THREE.ConeGeometry(1, 1, 6);
const ICO = new THREE.IcosahedronGeometry(1, 0), DODE = new THREE.DodecahedronGeometry(1, 0);
const rnd = (() => { let x = 20261218; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); })();
const glowMats = [];

// ---------- pulau ----------
S(CYL12, '#c9b27c', [0, -0.55, 0], [0, 0.13, 0], [16.2, 0.5, 16.2]);           // pantai
S(cyl(12, 1, 0.92), '#8a6142', [0, -0.45, 0], [0, 0, 0], [15, 0.9, 15]);        // tebing tanah
S(CYL12, '#79b45a', [0, -0.05, 0], [0, 0, 0], [15, 0.1, 15], { cast: false });  // rumput
// jalan setapak & dermaga
for (let i = 0; i < 9; i++) S(BOX, i % 2 ? '#d9c39a' : '#d2bb90', [0, 0.01, 5.6 + i * 1.1], [0, (rnd() - 0.5) * 0.08, 0], [2.2, 0.06, 1.05], { cast: false });
for (let i = 0; i < 5; i++) S(BOX, '#9c6b45', [0, -0.15, 15.6 + i * 0.9], [0, 0, 0], [1.8, 0.12, 0.8]);
[[-0.8, 16], [0.8, 16], [-0.8, 19], [0.8, 19]].forEach(([x, z]) => S(CYL6, '#6e4a30', [x, -0.6, z], [0, 0, 0], [0.12, 1.2, 0.12]));
// teras depan warung
S(BOX, '#c8a07a', [0, 0.06, 3.4], [0, 0, 0], [9, 0.12, 3.6], { cast: false });

// ---------- bangunan warung ----------
push(0, 0, 0);
S(BOX, '#b98d63', [0, 0.15, -0.6], [0, 0, 0], [8.4, 0.3, 5.2]);                // lantai
S(BOX, '#f1e2c2', [0, 1.5, -3.05], [0, 0, 0], [8.2, 2.7, 0.3]);                // dinding belakang
S(BOX, '#f1e2c2', [-4, 1.5, -0.6], [0, 0, 0], [0.3, 2.7, 5.2]);                // dinding kiri
S(BOX, '#f1e2c2', [4, 1.5, -0.6], [0, 0, 0], [0.3, 2.7, 5.2]);                 // dinding kanan
S(BOX, '#9a6440', [0, 0.55, -3.0], [0, 0, 0], [8.25, 0.8, 0.36]);              // lambris
S(BOX, '#9a6440', [-4, 0.55, -0.6], [0, 0, 0], [0.36, 0.8, 5.25]);
S(BOX, '#9a6440', [4, 0.55, -0.6], [0, 0, 0], [0.36, 0.8, 5.25]);
[-3.9, -1.3, 1.3, 3.9].forEach(x => S(BOX, '#7a4b30', [x, 1.5, 1.9], [0, 0, 0], [0.28, 2.7, 0.28]));   // tiang depan
S(BOX, '#7a4b30', [0, 2.85, 1.9], [0, 0, 0], [8.3, 0.3, 0.32]);                // balok atas
// jendela samping (menyala di malam hari)
[[-4.17, -1.6], [-4.17, 0.4], [4.17, -1.6], [4.17, 0.4]].forEach(([x, z]) => { S(BOX, '#6b4429', [x, 1.75, z], [0, 0, 0], [0.12, 1.05, 1.15]); S(BOX, '#ffd98a', [x * 1.004, 1.75, z], [0, 0, 0], [0.1, 0.85, 0.95], { glow: true }); });
// atap limasan genteng
S(CONE4, '#c4572e', [0, 4.0, -0.55], [0, Math.PI / 4, 0], [6.9, 2.3, 5.1]);
S(CONE4, '#a8461f', [0, 2.92, -0.55], [0, Math.PI / 4, 0], [7.0, 0.12, 5.15]);
for (let i = 0; i < 7; i++) S(BOX, '#b04c26', [-3.6 + i * 1.2, 3.05, 2.45], [0.5, 0, 0], [1.05, 0.08, 1.1]);   // tepi genteng
// tenda bergaris
for (let i = 0; i < 10; i++) S(BOX, i % 2 ? '#f6f0e4' : '#d9473f', [-3.6 + i * 0.8, 2.55, 2.55], [0.55, 0, 0], [0.8, 0.06, 1.25]);
// dapur & meja kasir di dalam
S(BOX, '#8a5a3b', [-1.2, 0.85, -1.3], [0, 0, 0], [4.4, 1.1, 0.9]);
S(BOX, '#c9e7f2', [-1.8, 1.65, -1.3], [0, 0, 0], [2.6, 0.5, 0.8], { cast: false });      // etalase kaca
[['#f2c94c', -2.6], ['#d98a2b', -2.0], ['#7cc36b', -1.4], ['#e07b39', -0.8]].forEach(([c, x]) => S(DODE, c, [x, 1.55, -1.3], [0, x, 0], [0.18, 0.12, 0.18]));
[-3.2, -2.3].forEach(x => { S(CYL8, '#9aa1ad', [x, 1.0, -2.5], [0, 0, 0], [0.38, 0.5, 0.38]); S(CYL8, '#6d737e', [x, 1.27, -2.5], [0, 0, 0], [0.4, 0.06, 0.4]); });
S(BOX, '#5a3a26', [-1, 0.6, -2.55], [0, 0, 0], [5.2, 0.9, 0.7]);                         // meja dapur
for (let r = 0; r < 2; r++) { S(BOX, '#7a4b30', [0.8, 1.9 + r * 0.6, -2.85], [0, 0, 0], [3.4, 0.08, 0.35]); for (let i = 0; i < 6; i++) S(CYL8, ['#e0a43a', '#b5562e', '#f6efd8', '#7cc36b'][(i + r) % 4], [-0.6 + i * 0.55, 2.1 + r * 0.6, -2.85], [0, 0, 0], [0.12, 0.32, 0.12]); }
S(BOX, '#7a4b30', [2.6, 0.75, -0.9], [0, 0, 0], [1.6, 1.0, 0.8]);                        // meja kasir
S(BOX, '#3b3f4a', [2.4, 1.38, -0.9], [0, 0, 0], [0.6, 0.28, 0.5]); S(BOX, '#7fe0a0', [2.4, 1.43, -0.64], [0, 0, 0], [0.45, 0.12, 0.02], { glow: true });
// papan nama (teks digambar ke kanvas)
pop();
{
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#6b4429'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#7d5234'; for (let y = 8; y < 128; y += 22) g.fillRect(0, y, 512, 3);
  g.strokeStyle = '#3d2615'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118);
  g.fillStyle = '#ffe2a8'; g.font = 'bold 58px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Warung Makan Oma', 256, 66);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshLambertMaterial({ map: tex }));
  sign.position.set(0, 3.4, 2.62); sign.rotation.x = -0.12; sign.castShadow = true; scene.add(sign);
}
// ---------- meja & bangku teras ----------
function table(x, z) {
  push(x, 0.12, z);
  S(CYL8, '#95603c', [0, 0.78, 0], [0, 0, 0], [0.75, 0.08, 0.75]); S(CYL6, '#5a3a26', [0, 0.4, 0], [0, 0, 0], [0.09, 0.75, 0.09]);
  S(CYL8, '#f4f0e6', [0, 0.83, 0], [0, 0, 0], [0.62, 0.02, 0.62], { cast: false });
  [[-1.05, 0], [1.05, 0]].forEach(([sx, sz]) => { S(CYL8, '#c4572e', [sx, 0.45, sz], [0, 0, 0], [0.3, 0.07, 0.3]); S(CYL6, '#6e4a30', [sx, 0.22, sz], [0, 0, 0], [0.07, 0.44, 0.07]); });
  pop();
}
const TABLES = [[-2.8, 3.3], [0, 3.6], [2.8, 3.3]]; TABLES.forEach(([x, z]) => table(x, z));
S(DODE, '#f2c94c', [-2.8 + 0.15, 1.02, 3.3], [0, 0, 0], [0.14, 0.08, 0.14]); S(CYL8, '#b5651d', [-2.8 - 0.2, 1.05, 3.4], [0, 0, 0], [0.07, 0.16, 0.07]);
S(DODE, '#e07b39', [2.8, 1.02, 3.3], [0, 0, 0], [0.16, 0.08, 0.16]);
// ---------- pohon, semak, batu, bunga ----------
function tree(x, z, kind, s = 1) {
  push(x, 0, z, rnd() * 6, s);
  if (kind === 'pine') { S(CYL6, '#6e4a30', [0, 0.5, 0], [0, 0, 0], [0.18, 1, 0.18]); [[1.2, 1.4, 1.5], [0.95, 2.2, 1.3], [0.65, 2.9, 1.1]].forEach(([r, y, h]) => S(CONE7, '#3f7f4f', [0, y, 0], [0, rnd(), 0], [r, h, r])); }
  else { const col = kind === 'autumn' ? (rnd() < 0.5 ? '#e0703a' : '#d9a03a') : ['#5fa04a', '#4f8f45', '#6fb050'][Math.floor(rnd() * 3)];
    S(CYL6, '#7a5236', [0, 0.7, 0], [0, 0, 0], [0.2, 1.4, 0.2]); S(ICO, col, [0, 2.0, 0], [rnd(), rnd(), 0], [1.15, 1.0, 1.15]); S(ICO, col, [0.55, 1.7, 0.3], [rnd(), rnd(), 0], [0.7, 0.6, 0.7]); }
  pop();
}
for (let i = 0; i < 26; i++) {
  const a = rnd() * Math.PI * 2; const r = 7.5 + rnd() * 5.8; const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (z > 2 && Math.abs(x) < 6.5) continue; if (Math.abs(x) < 5.5 && z > -4.5 && z < 6) continue;
  tree(x, z, rnd() < 0.4 ? 'pine' : rnd() < 0.25 ? 'autumn' : 'round', 0.8 + rnd() * 0.5);
}
for (let i = 0; i < 18; i++) { const a = rnd() * 6.28, r = 6 + rnd() * 8; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 4 && Math.abs(x) < 2.5) continue; S(DODE, '#8d939e', [x, 0.08, z], [rnd(), rnd(), rnd()], [0.25 + rnd() * 0.3, 0.18, 0.25 + rnd() * 0.3]); }
const FLOWER = ['#ff7aa8', '#ffd23f', '#ffffff', '#e86a6a', '#b07ae0'];
for (let i = 0; i < 60; i++) { const x = (rnd() - 0.5) * 22, z = (rnd() - 0.5) * 22; if (Math.hypot(x, z) > 13.5 || (Math.abs(x) < 4.8 && z > -3.6 && z < 5.4) || (Math.abs(x) < 1.4 && z > 5)) continue; S(BOX, FLOWER[i % 5], [x, 0.12, z], [0, rnd(), 0], [0.12, 0.12, 0.12], { cast: false }); S(BOX, '#4f8f45', [x, 0.04, z], [0, 0, 0], [0.04, 0.1, 0.04], { cast: false }); }
[[-4.7, 2.3], [4.7, 2.3], [-4.7, -2.5], [4.7, -2.5]].forEach(([x, z]) => { S(CYL8, '#b5562e', [x, 0.3, z], [0, 0, 0], [0.35, 0.6, 0.3]); S(ICO, '#4f8f45', [x, 0.85, z], [rnd(), rnd(), 0], [0.5, 0.45, 0.5]); });
// ---------- lampu jalan ----------
const LAMPS = [[-1.9, 7.2], [1.9, 11.2], [5.2, 4.6]];
LAMPS.forEach(([x, z]) => { S(CYL6, '#2c2c34', [x, 1.3, z], [0, 0, 0], [0.07, 2.6, 0.07]); S(BOX, '#2c2c34', [x, 2.68, z], [0, 0, 0], [0.42, 0.08, 0.42]); S(BOX, '#fff1c2', [x, 2.48, z], [0, 0, 0], [0.3, 0.34, 0.3], { glow: true }); S(CONE4, '#2c2c34', [x, 2.86, z], [0, Math.PI / 4, 0], [0.36, 0.3, 0.36]); });
[[-2.6, 2.75, 2.2], [2.6, 2.75, 2.2]].forEach(([x, y, z]) => { S(CONE6, '#3a5a46', [x, y - 0.25, z], [0, 0, 0], [0.3, 0.25, 0.3]); S(ICO, '#fff1c2', [x, y - 0.42, z], [0, 0, 0], [0.12, 0.12, 0.12], { glow: true }); });
// ---------- motor terparkir ----------
push(5.6, 0, 2.6, -0.5);
[[-0.6], [0.6]].forEach(([z]) => S(CYL12, '#222', [0, 0.28, z], [0, 0, Math.PI / 2], [0.28, 0.12, 0.28]));
S(BOX, '#3d6fd9', [0, 0.55, 0], [0, 0, 0], [0.35, 0.35, 1.1]); S(BOX, '#2a2a33', [0, 0.78, -0.2], [0, 0, 0], [0.34, 0.12, 0.6]); S(BOX, '#3d6fd9', [0, 0.85, 0.55], [0.3, 0, 0], [0.3, 0.6, 0.18]); S(BOX, '#888', [0, 1.18, 0.62], [0, 0, 0], [0.6, 0.05, 0.05]);
pop();

// ---------- gabungkan bentuk statis ----------
for (const [key, list] of statics) {
  const [color, glow, cast, receive] = key.split('|');
  const geo = mergeGeometries(list, false); geo.computeVertexNormals();
  const mat = glow ? new THREE.MeshLambertMaterial({ color, emissive: color, emissiveIntensity: 0, flatShading: true }) : new THREE.MeshLambertMaterial({ color, flatShading: true });
  if (glow) glowMats.push(mat);
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = cast === '1' && !glow; mesh.receiveShadow = receive === '1'; scene.add(mesh);
}

// ---------- air ----------
const water = new THREE.Mesh(new THREE.CircleGeometry(90, 40), new THREE.MeshLambertMaterial({ color: '#3fa7c4' })); water.rotation.x = -Math.PI / 2; water.position.y = -0.62; water.receiveShadow = true; scene.add(water);
const foam = new THREE.Mesh(new THREE.RingGeometry(16.1, 16.9, 40), new THREE.MeshBasicMaterial({ color: '#e9f7fb', transparent: true, opacity: 0.55 })); foam.rotation.x = -Math.PI / 2; foam.position.y = -0.6; scene.add(foam);

// ---------- tokoh kotak-kotak ----------
const matCache = {}; const mat = (c) => (matCache[c] ||= new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
function part(geo, c, x, y, z, sx, sy, sz, parent) { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m; }
function pivot(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
function makeChar(o) {
  const root = new THREE.Group(); const body = pivot(root, 0, 0, 0);
  const legL = pivot(body, -0.13, 0.52, 0), legR = pivot(body, 0.13, 0.52, 0);
  part(BOX, o.pants, 0, -0.25, 0, 0.2, 0.5, 0.22, legL); part(BOX, o.pants, 0, -0.25, 0, 0.2, 0.5, 0.22, legR);
  part(BOX, o.shoes || '#3a2c2a', 0, -0.48, 0.04, 0.21, 0.08, 0.3, legL); part(BOX, o.shoes || '#3a2c2a', 0, -0.48, 0.04, 0.21, 0.08, 0.3, legR);
  part(BOX, o.shirt, 0, 0.82, 0, 0.5, 0.6, 0.3, body);
  if (o.apron) part(BOX, '#efe2c4', 0, 0.76, 0.16, 0.38, 0.5, 0.02, body);
  const armL = pivot(body, -0.33, 1.08, 0), armR = pivot(body, 0.33, 1.08, 0);
  part(BOX, o.shirt, 0, -0.18, 0, 0.15, 0.36, 0.17, armL); part(BOX, o.shirt, 0, -0.18, 0, 0.15, 0.36, 0.17, armR);
  part(BOX, o.skin, 0, -0.42, 0, 0.13, 0.13, 0.15, armL); part(BOX, o.skin, 0, -0.42, 0, 0.13, 0.13, 0.15, armR);
  const head = pivot(body, 0, 1.12, 0);
  part(BOX, o.skin, 0, 0.3, 0, 0.56, 0.52, 0.5, head);
  part(BOX, o.hair, 0, 0.6, -0.03, 0.6, 0.16, 0.56, head); part(BOX, o.hair, 0, 0.36, -0.25, 0.6, 0.48, 0.1, head);
  if (o.style === 'long') { part(BOX, o.hair, -0.29, 0.2, -0.08, 0.06, 0.6, 0.44, head); part(BOX, o.hair, 0.29, 0.2, -0.08, 0.06, 0.6, 0.44, head); }
  if (o.style === 'bun') part(BOX, o.hair, 0, 0.75, -0.12, 0.28, 0.2, 0.28, head);
  if (o.style === 'helmet') { part(BOX, o.hair, 0, 0.52, 0, 0.64, 0.34, 0.6, head); part(BOX, '#1d2a3a', 0, 0.42, 0.29, 0.5, 0.12, 0.04, head); }
  part(BOX, '#1b1b24', -0.12, 0.3, 0.255, 0.07, 0.1, 0.02, head); part(BOX, '#1b1b24', 0.12, 0.3, 0.255, 0.07, 0.1, 0.02, head);
  part(BOX, '#e8a0a0', -0.2, 0.2, 0.255, 0.08, 0.05, 0.02, head); part(BOX, '#e8a0a0', 0.2, 0.2, 0.255, 0.08, 0.05, 0.02, head);
  if (o.glasses) { part(BOX, '#cfd6e6', 0, 0.31, 0.27, 0.46, 0.03, 0.02, head); }
  root.userData = { body, legL, legR, armL, armR, head, phase: rnd() * 6 };
  if (o.scale) root.scale.setScalar(o.scale);
  scene.add(root); return root;
}
function animChar(ch, t, moving, mode = 'walk') {
  const u = ch.userData; const p = t * 9 + u.phase;
  if (mode === 'sit') { u.legL.rotation.x = u.legR.rotation.x = -1.45; u.body.position.y = -0.1; u.armL.rotation.x = u.armR.rotation.x = -0.9 + Math.sin(t * 4 + u.phase) * 0.25; u.head.rotation.x = Math.sin(t * 4 + u.phase) * 0.06; return; }
  const a = moving ? Math.sin(p) * 0.65 : 0;
  u.legL.rotation.x = a; u.legR.rotation.x = -a; u.armL.rotation.x = -a * 0.9; u.armR.rotation.x = a * 0.9;
  u.body.position.y = moving ? Math.abs(Math.sin(p)) * 0.07 : Math.sin(t * 2 + u.phase) * 0.015;
}
const cucu = makeChar({ skin: '#e2a97a', hair: '#3b2619', shirt: '#2f4f8f', pants: '#2f3550', apron: true }); cucu.position.set(0.6, 0.12, 5.2);
const oma = makeChar({ skin: '#d9a57c', hair: '#cfcfd8', shirt: '#7d4fa8', pants: '#7d4fa8', style: 'bun', glasses: true, scale: 0.95 }); oma.position.set(2.6, 0.3, -1.6);
const seated = [
  { ch: makeChar({ skin: '#f0c39d', hair: '#5b3a28', shirt: '#e6a23c', pants: '#6b4b8a', style: 'long' }), at: [-3.85, 3.3], ry: Math.PI / 2 },
  { ch: makeChar({ skin: '#c98b62', hair: '#1b1414', shirt: '#eef0f6', pants: '#20263a' }), at: [3.85, 3.3], ry: -Math.PI / 2 },
];
seated.forEach(s => { s.ch.position.set(s.at[0], 0.38, s.at[1]); s.ch.rotation.y = s.ry; });
// pejalan kaki & pengemudi ojol mengikuti rute
const ROUTE = [[0, 14], [0, 6.5], [-5, 6], [-9, 2], [-8, -6], [0, -9.5], [8, -6], [9.5, 1], [5, 6.2], [0, 6.5]];
const walkers = [
  makeChar({ skin: '#e7b48a', hair: '#2b1d16', shirt: '#5e8f5a', pants: '#4a4a4a' }),
  makeChar({ skin: '#f0c39d', hair: '#e0a43a', shirt: '#ff7aa8', pants: '#2f3550', style: 'long' }),
  makeChar({ skin: '#c98b62', hair: '#2f9e5a', shirt: '#2f9e5a', pants: '#2b2b35', style: 'helmet' }),
].map((ch, i) => ({ ch, seg: (i * 3) % ROUTE.length, k: rnd(), speed: 1.4 + i * 0.2 }));
// kucing
const cat = new THREE.Group(); [[0, 0.22, 0, 0.26, 0.22, 0.5, '#e09a3a'], [0, 0.38, 0.3, 0.26, 0.24, 0.24, '#e09a3a'], [-0.08, 0.53, 0.3, 0.07, 0.08, 0.05, '#e09a3a'], [0.08, 0.53, 0.3, 0.07, 0.08, 0.05, '#e09a3a'], [0, 0.32, -0.32, 0.06, 0.06, 0.3, '#c47a22']].forEach(([x, y, z, a, b, c, col]) => part(BOX, col, x, y, z, a, b, c, cat));
[[-0.08, 0.08, 0.18], [0.08, 0.08, 0.18], [-0.08, 0.08, -0.18], [0.08, 0.08, -0.18]].forEach(([x, y, z]) => part(BOX, '#f6efd8', x, y, z, 0.07, 0.16, 0.07, cat));
cat.position.set(-5.5, 0.05, 4.8); scene.add(cat);

// ---------- awan & bintang ----------
const clouds = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(ICO, mat('#ffffff')); m.position.set(k * 1.3 - 2, rnd() * 0.6, (rnd() - 0.5) * 1.2); m.scale.setScalar(1 + rnd() * 0.8); g.add(m); } g.position.set((rnd() - 0.5) * 80, 24 + rnd() * 6, -20 - rnd() * 30); scene.add(g); clouds.push(g); }
const starGeo = new THREE.BufferGeometry(); const sp = []; for (let i = 0; i < 400; i++) { const a = rnd() * 6.28, b = rnd() * 1.3 + 0.15; sp.push(Math.cos(a) * Math.cos(b) * 90, Math.sin(b) * 90, Math.sin(a) * Math.cos(b) * 90); }
starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false })); scene.add(stars);

// ---------- cahaya ----------
const hemi = new THREE.HemisphereLight('#cfe8ff', '#6b8a4a', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 90 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const moon = new THREE.DirectionalLight('#7f9bff', 0); moon.position.set(-20, 30, -10); scene.add(moon);
const pts = [[0, 2.2, -0.5, 9], ...LAMPS.map(([x, z]) => [x, 2.3, z, 7])].map(([x, y, z, d]) => { const l = new THREE.PointLight('#ffc46b', 0, d, 1.6); l.position.set(x, y, z); scene.add(l); return l; });
// pendar lampu (sprite)
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,140,1)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const glows = [...LAMPS.map(([x, z]) => [x, 2.48, z, 1.6]), [-2.6, 2.33, 2.2, 1.1], [2.6, 2.33, 2.2, 1.1]].map(([x, y, z, s]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); m.position.set(x, y, z); m.scale.setScalar(s); scene.add(m); return m; });
scene.fog = new THREE.Fog('#8fd0ff', 45, 110);

const C = (h) => new THREE.Color(h);
const SKY = { night: C('#141a33'), dusk: C('#f39a6b'), day: C('#8fd0ff') }, SUNC = { low: C('#ffb070'), high: C('#fff6e8') };
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const sky = new THREE.Color();
function applyTime(tt) {
  const a = (tt - 0.25) * Math.PI * 2; const el = Math.sin(a);
  sun.position.set(Math.cos(a) * 30, Math.max(el, -0.2) * 30 + 2, 14); sun.target.position.set(0, 0, 0);
  sky.copy(SKY.night).lerp(SKY.dusk, ss(-0.18, 0.06, el)).lerp(SKY.day, ss(0.06, 0.4, el));
  scene.background = sky; scene.fog.color.copy(sky);
  sun.intensity = 2.6 * ss(-0.04, 0.25, el); sun.color.copy(SUNC.low).lerp(SUNC.high, ss(0.05, 0.45, el));
  const day = ss(-0.12, 0.3, el); hemi.intensity = 0.35 + 0.9 * day; hemi.color.set('#9fb4ff').lerp(C('#cfe8ff'), day);
  moon.intensity = 0.55 * (1 - day);
  const night = 1 - ss(-0.05, 0.14, el);
  pts.forEach(l => (l.intensity = 9 * night)); glowMats.forEach(m => (m.emissiveIntensity = 0.15 + 1.4 * night)); glows.forEach(g => (g.material.opacity = 0.85 * night));
  stars.material.opacity = 1 - ss(-0.2, 0.05, el); water.material.color.set('#3fa7c4').lerp(C('#1d3a55'), night * 0.8);
  renderer.toneMappingExposure = 1.0 + 0.25 * night;
}

// ---------- kendali ----------
let timeMode = 'auto', tod = 0.3, camMode = 'diorama', quality = 'tinggi';
const target = new V3(), moveTo = { active: false, p: new V3() };
const marker = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.38, 20), new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true })); marker.rotation.x = -Math.PI / 2; marker.visible = false; scene.add(marker);
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new V3(0, 1, 0), -0.12);
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down) return; const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t; down = null;
  if (moved > 8 || dt > 400) return;
  const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera); const hit = new V3(); if (!ray.ray.intersectPlane(ground, hit)) return;
  if (Math.hypot(hit.x, hit.z) > 14) return tip('Itu laut — ketuk daratan.');
  if (Math.abs(hit.x) < 4.2 && hit.z > -3.3 && hit.z < 2.0) return tip('Itu dalam bangunan — ketuk teras atau halaman.');
  moveTo.p.copy(hit); moveTo.active = true; marker.position.set(hit.x, 0.14, hit.z); marker.visible = true; marker.material.opacity = 1;
});
let tipT = 0; const tipEl = document.getElementById('tip'); const tipDefault = tipEl.textContent;
function tip(s) { tipEl.textContent = s; tipT = 2.5; }
function setCam(m) {
  camMode = m;
  if (m === 'diorama') { camera.position.set(18, 16, 22); controls.target.set(0, 1, 0); }
  if (m === 'dekat') { camera.position.set(3, 3.2, 12.5); controls.target.set(0, 1.3, 2.5); }
}
function setQuality(q) {
  quality = q; const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(q === 'tinggi' ? Math.min(dpr, 2) : 1);
  renderer.shadowMap.enabled = q === 'tinggi'; sun.castShadow = q === 'tinggi';
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  resize();
}
document.querySelector('.panel').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.time) { timeMode = b.dataset.time === 'auto' ? 'auto' : 'fixed'; if (timeMode === 'fixed') tod = +b.dataset.time; }
  if (b.dataset.cam) setCam(b.dataset.cam);
  if (b.dataset.q) setQuality(b.dataset.q);
  const grp = b.dataset.time ? 'time' : b.dataset.cam ? 'cam' : 'q';
  document.querySelectorAll(`[data-${grp}]`).forEach(x => x.classList.toggle('on', x === b));
});
function resize() { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 52 : 40; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize);
// mutu awal: HP dengan layar sangat rapat mulai dari "hemat" agar tidak tersendat
const startQ = (window.devicePixelRatio || 1) > 2.5 && Math.min(screen.width, screen.height) < 500 ? 'hemat' : 'tinggi';
document.querySelector(`[data-q="${startQ}"]`).classList.add('on'); setQuality(startQ);

// ---------- putaran utama ----------
const clock = new THREE.Clock(); let frames = 0, fpsT = 0; const fpsEl = document.getElementById('fps');
const tmp = new V3();
function loop() {
  const dt = Math.min(0.05, clock.getDelta()); const t = clock.elapsedTime;
  if (timeMode === 'auto') tod = (tod + dt / 60) % 1; applyTime(tod);
  // cucu
  let moving = false;
  if (moveTo.active) { tmp.subVectors(moveTo.p, cucu.position); tmp.y = 0; const d = tmp.length(); if (d < 0.08) { moveTo.active = false; } else { tmp.normalize(); cucu.position.addScaledVector(tmp, Math.min(d, 2.4 * dt)); cucu.rotation.y = Math.atan2(tmp.x, tmp.z); moving = true; } }
  animChar(cucu, t, moving); animChar(oma, t, false); oma.userData.armR.rotation.x = -0.6 + Math.sin(t * 1.5) * 0.15;
  marker.material.opacity = Math.max(0, marker.material.opacity - dt * 0.8); marker.scale.setScalar(1 + (1 - marker.material.opacity) * 0.6); if (marker.material.opacity <= 0) marker.visible = false;
  seated.forEach(s => animChar(s.ch, t, false, 'sit'));
  for (const w of walkers) {
    const a = ROUTE[w.seg], b = ROUTE[(w.seg + 1) % ROUTE.length]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    w.k += (w.speed * dt) / len; if (w.k >= 1) { w.k = 0; w.seg = (w.seg + 1) % ROUTE.length; }
    const x = a[0] + (b[0] - a[0]) * w.k, z = a[1] + (b[1] - a[1]) * w.k; w.ch.position.set(x, 0.05, z); w.ch.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); animChar(w.ch, t, true);
  }
  const ca = t * 0.35; cat.position.set(-5.5 + Math.cos(ca) * 1.6, 0.05, 6 + Math.sin(ca) * 1.2); cat.rotation.y = -ca;
  clouds.forEach((c, i) => { c.position.x += dt * (0.6 + i * 0.1); if (c.position.x > 45) c.position.x = -45; });
  if (camMode === 'ikuti') { controls.target.lerp(tmp.set(cucu.position.x, 1.2, cucu.position.z), 0.12); camera.position.lerp(tmp.set(cucu.position.x + 4, 6, cucu.position.z + 8), 0.06); }
  if (tipT > 0) { tipT -= dt; if (tipT <= 0) tipEl.textContent = tipDefault; }
  controls.update(); renderer.render(scene, camera);
  frames++; fpsT += dt; if (fpsT >= 0.5) { fpsEl.textContent = `${Math.round(frames / fpsT)} fps`; frames = 0; fpsT = 0; }
  requestAnimationFrame(loop);
}
resize(); applyTime(tod); loop();
window.__dio = { setTime: (v) => { timeMode = 'fixed'; tod = v; }, setCam, renderer };
