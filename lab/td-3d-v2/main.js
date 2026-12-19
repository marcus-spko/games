// Imun Wars 3D, uji gaya kartun: karakter lebih jelas dari atas (gaya ala PvZ).
// Perbedaan dari versi lama (../td-3d/):
//  1. Karakter lebih besar, siluet khas per jenis (bola berduri, pil, Y, lengan terangkat).
//  2. Wajah besar (mata putih, pupil hitam, alis/mulut) menghadap kamera.
//  3. Garis tepi hitam (teknik "inverted hull") + bayangan kartun 3 tingkat (toon).
//  4. Karakter dicondongkan ke arah kamera agar wajah terlihat walau kamera hampir tegak.
//  5. Papan lebih tenang (warna redup, petak catur) supaya karakter terang menonjol.
// Semua unit tetap InstancedMesh: satu jenis = 2 panggilan gambar (badan + garis tepi).
import * as THREE from 'three';
import { mergeGeometries } from '../diorama-3d/vendor/BufferGeometryUtils.js';

const canvas = document.getElementById('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { document.getElementById('err').style.display = 'block'; throw e; }
renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#24121a');
const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 200);

// ---------- ukuran papan ----------
const LANES = 5, LW = 2.2, ZTOP = -13, ZBOT = 9.5;
const laneX = (i) => (i - (LANES - 1) / 2) * LW;
const ROWS = 6, rowZ = (r) => 7.4 - r * 1.9;
const rnd = (() => { let x = 20261219; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); })();

// ---------- pembantu geometri ----------
const OLC = '#1b0f14';
function colored(geo, color, m) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (g.attributes.uv) g.deleteAttribute('uv'); if (m) g.applyMatrix4(m);
  const c = new THREE.Color(color); const n = g.attributes.position.count; const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
// garis tepi: salinan bagian yang sedikit dibesarkan dari pusatnya, digambar sisi belakang dengan warna gelap
function outlineOf(geo, ol) {
  geo.computeBoundingBox(); const s = new THREE.Vector3(), c = new THREE.Vector3(); geo.boundingBox.getSize(s); geo.boundingBox.getCenter(c);
  const k = (v) => (Math.max(v, 0.02) / 2 + ol) / (Math.max(v, 0.02) / 2);
  const g = geo.clone(); g.translate(-c.x, -c.y, -c.z); g.scale(k(s.x), k(s.y), k(s.z)); g.translate(c.x, c.y, c.z); return g;
}
// build(fn): fn menerima P(geo, warna, matriks, tebalGaris). Hasil: geometri dengan 2 grup (badan, garis tepi)
function build(fn) {
  const body = [], ol = [];
  fn((geo, color, m, o = 0.06) => { body.push(colored(geo, color, m)); if (o > 0) ol.push(colored(outlineOf(geo, o), OLC, m)); });
  return { body: mergeGeometries(body, false), ol: mergeGeometries(ol, false) };
}
const S = (r, w = 12, h = 8) => new THREE.SphereGeometry(r, w, h);

// ---------- bahan (material) ----------
const grad = new THREE.DataTexture(new Uint8Array([70, 160, 255]), 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const TOON = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
const OUT = new THREE.MeshBasicMaterial({ color: OLC, side: THREE.BackSide });
const VC = new THREE.MeshLambertMaterial({ vertexColors: true });

// ---------- wajah (dipakai ulang) ----------
// front = +z, atas = +y. z = letak permukaan badan di titik mata (mata menonjol seperti mata boneka).
// look: arah pupil (positif = melirik ke atas, ke arah datangnya kuman)
function eyes(P, { x = 0.17, y = 0.75, z = 0.42, r = 0.15, look = 0, mood = 'happy', pupil = 0.5 }) {
  for (const sx of [-1, 1]) {
    const py = y + look * r * 0.4;
    P(S(r, 10, 6), '#ffffff', M(sx * x, y, z - r * 0.15, 0, 0, 0, 1, 1.1, 0.6), 0.035);
    P(S(r * pupil, 8, 5), '#121212', M(sx * x * 0.97, py, z + r * 0.33, 0, 0, 0, 1, 1.1, 0.6), 0);
    P(S(r * 0.18, 5, 3), '#ffffff', M(sx * x * 0.97 + r * 0.17, py + r * 0.2, z + r * 0.62), 0); // kilau mata
    if (mood === 'angry') P(new THREE.BoxGeometry(r * 1.6, r * 0.38, r * 0.4), OLC, M(sx * x * 0.95, y + r * 1.3, z + 0.01, 0, 0, sx * 0.5), 0);
  }
}
function smile(P, y, z, w = 0.11, color = OLC) { P(new THREE.TorusGeometry(w, 0.028, 3, 8, Math.PI), color, M(0, y, z, 0, 0, Math.PI), 0); }
function frown(P, y, z, w = 0.1) { P(new THREE.TorusGeometry(w, 0.028, 3, 8, Math.PI), OLC, M(0, y, z), 0); }

// ---------- model kuman ----------
const virusGeo = build((P) => {
  P(S(0.5, 14, 10), '#78d94f', M(0, 0.66, 0));
  const ico = new THREE.IcosahedronGeometry(1, 1), pos = ico.attributes.position, seen = new Set(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i).normalize(); const k = v.toArray().map(n => n.toFixed(2)).join(); if (seen.has(k)) continue; seen.add(k);
    if (v.z > 0.55 || v.y < -0.55 || (seen.size % 2)) continue; // sisakan muka depan & bawah kosong, ambil separuh agar tidak ramai
    const q = new THREE.Quaternion().setFromUnitVectors(up, v); const base = v.clone().multiplyScalar(0.5).add(new THREE.Vector3(0, 0.66, 0));
    P(new THREE.CylinderGeometry(0.045, 0.07, 0.2, 5, 1, true), '#5bb83a', new THREE.Matrix4().compose(base.clone().addScaledVector(v, 0.09), q, new THREE.Vector3(1, 1, 1)), 0);
    P(S(0.085, 6, 4), '#ff8a3d', M(...base.clone().addScaledVector(v, 0.22).toArray()), 0.03);
  }
  eyes(P, { x: 0.17, y: 0.76, z: 0.46, r: 0.15, mood: 'angry', look: -0.3 });
  frown(P, 0.5, 0.485, 0.1);
});
const bactGeo = build((P) => {
  P(new THREE.CapsuleGeometry(0.33, 0.6, 3, 12), '#a35ee8', M(0, 0.48, 0, 0, 0, Math.PI / 2));
  for (const [x, z] of [[-0.45, -0.1], [0.42, -0.15], [-0.15, -0.28], [0.2, 0.05]]) P(S(0.08, 6, 4), '#7b3bc8', M(x, 0.78, z, 0, 0, 0, 1, 0.5, 1), 0);
  for (const sx of [-1, 1]) for (const k of [0, 1]) P(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 5), '#7b3bc8', M(sx * (0.78 + k * 0.08), 0.45 + k * 0.16, -0.05, 0, 0, sx * (1.2 - k * 0.5)), 0.022);
  eyes(P, { x: 0.18, y: 0.6, z: 0.31, r: 0.14, mood: 'angry', look: -0.3 });
  P(new THREE.BoxGeometry(0.32, 0.08, 0.05), '#ffffff', M(0, 0.36, 0.33), 0.025); // gigi menyeringai
  for (const x of [-0.08, 0, 0.08]) P(new THREE.BoxGeometry(0.012, 0.08, 0.055), OLC, M(x, 0.36, 0.335), 0);
});

// ---------- model sel imun (alas biru = tim kita) ----------
function pedestal(P) { P(new THREE.CylinderGeometry(0.58, 0.66, 0.16, 14, 1, false), '#2b4f93', M(0, 0.08, 0), 0.035); P(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 14), '#3f6fbf', M(0, 0.175, 0), 0); }
const neutroGeo = build((P) => {
  pedestal(P);
  P(S(0.5, 16, 12), '#f8f4ec', M(0, 0.7, 0, 0, 0, 0, 1, 0.95, 1));
  for (const [x, y, z] of [[-0.2, 1.12, -0.05], [0.04, 1.2, -0.12], [0.24, 1.1, -0.02]]) P(S(0.17, 8, 6), '#7a44c9', M(x, y, z)); // inti bergelambir
  for (const [x, y] of [[-0.42, 0.55], [0.43, 0.62], [-0.3, 0.38], [0.35, 0.4]]) P(S(0.045, 5, 3), '#f29ac0', M(x, y, 0.27), 0);
  eyes(P, { x: 0.17, y: 0.8, z: 0.46, r: 0.15, look: 0.7 });
  smile(P, 0.55, 0.485, 0.1);
  for (const sx of [-1, 1]) P(S(0.07, 6, 4), '#ffb3c7', M(sx * 0.32, 0.6, 0.38, 0, 0, 0, 1.3, 0.7, 0.5), 0);
});
const macroGeo = build((P) => {
  pedestal(P);
  P(S(0.58, 16, 12), '#f6c445', M(0, 0.74, 0, 0, 0, 0, 1.12, 0.92, 1));
  for (const sx of [-1, 1]) {
    P(new THREE.CapsuleGeometry(0.15, 0.42, 2, 8), '#eeb32f', M(sx * 0.68, 1.02, 0.02, 0, 0, sx * -0.75));
    P(S(0.17, 8, 6), '#f6c445', M(sx * 0.9, 1.3, 0.02));
  }
  eyes(P, { x: 0.2, y: 0.92, z: 0.52, r: 0.14, look: 0.7 });
  P(S(0.17, 10, 6), '#7a1f2b', M(0, 0.6, 0.53, 0, 0, 0, 1.5, 0.85, 0.4), 0.035); // mulut besar (pemakan)
  P(S(0.08, 6, 4), '#ff7a8a', M(0, 0.55, 0.585, 0, 0, 0, 1.4, 0.6, 0.4), 0);
});
const abGeo = build((P) => {
  pedestal(P);
  P(new THREE.CapsuleGeometry(0.13, 0.42, 2, 8), '#4cc3ff', M(0, 0.48, 0));
  for (const sx of [-1, 1]) {
    P(new THREE.CapsuleGeometry(0.12, 0.42, 2, 8), '#4cc3ff', M(sx * 0.32, 1.12, 0, 0, 0, sx * -0.62));
    P(S(0.13, 8, 6), '#ffe066', M(sx * 0.56, 1.42, 0));
  }
  P(S(0.27, 12, 8), '#7dd5ff', M(0, 0.86, 0.02));
  eyes(P, { x: 0.11, y: 0.9, z: 0.26, r: 0.1, look: 0.7, pupil: 0.55 });
  smile(P, 0.76, 0.28, 0.07);
});

// ---------- papan (tenang, petak catur) ----------
{
  const parts = []; const W = LANES * LW;
  parts.push(colored(new THREE.BoxGeometry(W + 2, 0.6, ZBOT - ZTOP + 7), '#a8606c', M(0, -0.32, (ZBOT + ZTOP) / 2 + 1.5)));
  for (let i = 0; i < LANES; i++) {
    parts.push(colored(new THREE.BoxGeometry(LW - 0.12, 0.08, ZBOT - ZTOP), i % 2 ? '#6c2e3c' : '#743343', M(laneX(i), 0, (ZBOT + ZTOP) / 2)));
    for (let r = 0; r < ROWS; r++) parts.push(colored(new THREE.BoxGeometry(LW - 0.24, 0.03, 1.78), (i + r) % 2 ? '#8a4555' : '#7d3c4b', M(laneX(i), 0.05, rowZ(r))));
  }
  parts.push(colored(new THREE.BoxGeometry(W, 0.03, 3.2), '#4c1f2b', M(0, 0.05, ZTOP + 1.6))); // gerbang masuk kuman
  for (let i = 0; i <= LANES; i++) parts.push(colored(new THREE.BoxGeometry(0.12, 0.14, ZBOT - ZTOP), '#e39aa4', M(laneX(i) - LW / 2, 0.06, (ZBOT + ZTOP) / 2)));
  const board = new THREE.Mesh(mergeGeometries(parts, false), VC); board.receiveShadow = true; scene.add(board);
  // sel darah merah kecil di tepi (tidak di jalur, supaya tidak mengganggu)
  const rbc = build((P) => { P(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16), '#e0505d', M(0, 0.06, 0), 0.03); P(new THREE.CylinderGeometry(0.16, 0.16, 0.11, 12), '#b83442', M(0, 0.07, 0), 0); });
  const rb = new THREE.InstancedMesh(rbc.body, TOON, 8), rbo = new THREE.InstancedMesh(rbc.ol, OUT, 8);
  for (let k = 0; k < 8; k++) { rb.setMatrixAt(k, M((k % 2 ? 1 : -1) * (W / 2 + 0.55), 0, ZTOP + 2 + k * 2.6, 0.3, k, 0)); rbo.setMatrixAt(k, M((k % 2 ? 1 : -1) * (W / 2 + 0.55), 0, ZTOP + 2 + k * 2.6, 0.3, k, 0)); }
  scene.add(rb, rbo);
  // organ yang dijaga (jantung, paru, otak) dengan gaya kartun yang sama
  const oz = ZBOT + 1.7;
  const organs = build((P) => {
    P(S(0.62, 14, 10), '#e23a4c', M(-3.75, 0.75, oz)); P(S(0.55, 14, 10), '#e23a4c', M(-3.15, 0.85, oz - 0.1)); P(new THREE.ConeGeometry(0.75, 1.0, 12), '#c92a3c', M(-3.45, 0.3, oz + 0.2, Math.PI, 0, 0.3));
    P(S(0.58, 14, 10), '#f4a3b8', M(-0.5, 0.8, oz, 0, 0, 0, 0.8, 1.15, 0.8)); P(S(0.58, 14, 10), '#f4a3b8', M(0.5, 0.8, oz, 0, 0, 0, 0.8, 1.15, 0.8)); P(new THREE.CylinderGeometry(0.11, 0.11, 0.8, 8), '#efe6dc', M(0, 1.25, oz));
    P(S(0.8, 16, 12), '#f7bcc8', M(3.45, 0.85, oz, 0, 0, 0, 1.15, 0.8, 0.95)); P(new THREE.BoxGeometry(0.05, 0.7, 1.4), '#d98a9a', M(3.45, 1.2, oz), 0);
  });
  const org = new THREE.Mesh(organs.body, TOON); org.castShadow = true; scene.add(org, new THREE.Mesh(organs.ol, OUT));
}

// ---------- instans ----------
function IM(geo, mat, n, shadow = true) { const m = new THREE.InstancedMesh(geo, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.castShadow = shadow; m.frustumCulled = false; scene.add(m); return m; }
const MAXE = 160;
// satu jenis = mesh badan (toon, berbayang) + mesh garis tepi (berbagi matriks instans yang sama, tanpa bayangan)
const OUTS = new Map();
function CM(g, n) { const m = IM(g.body, TOON, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); const o = new THREE.InstancedMesh(g.ol, OUT, n); o.instanceMatrix = m.instanceMatrix; o.count = 0; o.frustumCulled = false; scene.add(o); OUTS.set(m, o); return m; }
const imVirus = CM(virusGeo, MAXE), imBact = CM(bactGeo, MAXE);
const imNeu = CM(neutroGeo, 30), imMac = CM(macroGeo, 30), imAb = CM(abGeo, 30);
const projGeo = colored(S(0.13, 8, 6), '#ffffff');
const imProj = IM(projGeo, new THREE.MeshBasicMaterial({ vertexColors: true }), 400, false); imProj.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(400 * 3), 3);
const imPart = IM(colored(new THREE.IcosahedronGeometry(0.09, 0), '#ffffff'), new THREE.MeshBasicMaterial({ vertexColors: true }), 600, false); imPart.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(600 * 3), 3);
const ringRed = IM(new THREE.RingGeometry(0.56, 0.66, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff4a4a', transparent: true, opacity: 0.7, depthWrite: false }), MAXE, false);
const blob = IM(new THREE.CircleGeometry(0.6, 18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.25, depthWrite: false }), MAXE + 30, false);
const barGeo = new THREE.PlaneGeometry(0.8, 0.12);
const barBg = IM(barGeo, new THREE.MeshBasicMaterial({ color: '#1a1a1a', depthTest: false, transparent: true }), MAXE, false);
const barFg = IM(barGeo, new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true }), MAXE, false); barFg.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXE * 3), 3);
barBg.renderOrder = 10; barFg.renderOrder = 11;

// ---------- cahaya ----------
scene.add(new THREE.HemisphereLight('#ffffff', '#b07a88', 1.25));
const sun = new THREE.DirectionalLight('#fff6ee', 1.9); sun.position.set(6, 20, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.03; sun.target.position.set(0, 0, -2); scene.add(sun, sun.target);

// ---------- simulasi sederhana (sama dengan versi lama) ----------
const towers = []; const KINDS = ['neu', 'mac', 'ab'];
for (let l = 0; l < LANES; l++) for (let r = 0; r < ROWS; r++) towers.push({ lane: l, x: laneX(l), z: rowZ(r), kind: KINDS[(l + r) % 3], cd: rnd(), fire: 0, ph: rnd() * 6 });
const enemies = [], projs = [], parts = [];
let target = 40, paused = false;
function spawn() { const lane = Math.floor(rnd() * LANES); const bact = rnd() < 0.4; enemies.push({ lane, x: laneX(lane) + (rnd() - 0.5) * 0.4, z: ZTOP - rnd() * 4, hp: bact ? 6 : 3, max: bact ? 6 : 3, bact, sp: bact ? 1.1 : 1.6 + rnd() * 0.5, hit: 0, ph: rnd() * 6 }); }
const PCOL = { neu: new THREE.Color('#ff8fd0'), mac: new THREE.Color('#ffb347'), ab: new THREE.Color('#ffe066') };
function burst(x, z, c) { for (let k = 0; k < 7; k++) { if (parts.length >= 600) return; const a = rnd() * 6.28; parts.push({ x, y: 0.7, z, vx: Math.cos(a) * 2.6, vy: 2 + rnd() * 2, vz: Math.sin(a) * 2.6, t: 0, c }); } }
const C_V = new THREE.Color('#9dff7a'), C_B = new THREE.Color('#d0a0ff');
function step(dt) {
  while (enemies.length < target) spawn(); while (enemies.length > target) enemies.pop();
  for (const e of enemies) { e.z += e.sp * dt; e.ph += dt * (e.bact ? 5 : 7); e.hit = Math.max(0, e.hit - dt * 4); if (e.z > ZBOT) { e.z = ZTOP - rnd() * 3; e.hp = e.max; } }
  for (const t of towers) {
    t.cd -= dt; t.fire = Math.max(0, t.fire - dt * 5); if (t.cd > 0) continue;
    let best = null; for (const e of enemies) if (e.lane === t.lane && e.z < t.z && e.z > t.z - 9 && e.z > ZTOP && (!best || e.z > best.z)) best = e;
    if (best) { t.cd = t.kind === 'mac' ? 1.2 : t.kind === 'ab' ? 0.55 : 0.8; t.fire = 1; projs.push({ x: t.x, z: t.z - 0.5, lane: t.lane, dmg: t.kind === 'mac' ? 2 : 1, kind: t.kind }); } else t.cd = 0.2;
  }
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i]; p.z -= 14 * dt; let hit = null;
    for (const e of enemies) if (e.lane === p.lane && Math.abs(e.z - p.z) < 0.5 && Math.abs(e.x - p.x) < 0.9) { hit = e; break; }
    if (hit) { hit.hp -= p.dmg; hit.hit = 1; projs.splice(i, 1); if (hit.hp <= 0) { burst(hit.x, hit.z, hit.bact ? C_B : C_V); hit.z = ZTOP - rnd() * 4; hit.hp = hit.max; } continue; }
    if (p.z < ZTOP - 2) projs.splice(i, 1);
  }
  for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.t > 0.7 || q.y < 0) parts.splice(i, 1); }
}

// ---------- tulis matriks instans ----------
let LEAN = 0.74; // sudut condong ke kamera, diatur ulang oleh placeCamera()
const H = 1.45;  // tinggi kira-kira karakter, untuk letak bar darah
const mat4 = new THREE.Matrix4(), pos = new THREE.Vector3(), quat = new THREE.Quaternion(), scl = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color();
function putChar(m, i, x, y, z, rz, sx, sy) { pos.set(x, y, z); quat.setFromEuler(eul.set(-LEAN, 0, rz)); scl.set(sx, sy, sx); mat4.compose(pos, quat, scl); m.setMatrixAt(i, mat4); }
function putFlat(m, i, x, y, z, s = 1) { pos.set(x, y, z); quat.identity(); scl.set(s, 1, s); mat4.compose(pos, quat, scl); m.setMatrixAt(i, mat4); }
function draw(t) {
  let nv = 0, nb = 0, nr = 0, nbar = 0, nbl = 0;
  const ty = H * Math.cos(LEAN) + 0.28, tz = -H * Math.sin(LEAN) - 0.1;
  for (const e of enemies) {
    if (e.z < ZTOP - 0.5) continue;
    const m = e.bact ? imBact : imVirus, i = e.bact ? nb++ : nv++;
    const bob = Math.abs(Math.sin(e.ph)) * 0.1, sway = Math.sin(e.ph) * 0.13, sq = e.hit * 0.18;
    putChar(m, i, e.x, bob, e.z, sway, 1 + sq * 0.6, 1 - sq);
    col.setRGB(1 + e.hit * 1.2, 1 + e.hit * 0.3, 1 + e.hit * 0.3); m.setColorAt(i, col);
    putFlat(ringRed, nr++, e.x, 0.07, e.z); putFlat(blob, nbl++, e.x, 0.065, e.z);
    if (e.hp < e.max) {
      pos.set(e.x, ty, e.z + tz); scl.set(1, 1, 1); mat4.compose(pos, camera.quaternion, scl); barBg.setMatrixAt(nbar, mat4);
      const f = e.hp / e.max; pos.set(e.x - 0.4 * (1 - f), ty, e.z + tz); scl.set(f, 1, 1); mat4.compose(pos, camera.quaternion, scl); barFg.setMatrixAt(nbar, mat4);
      barFg.setColorAt(nbar, col.set(f > 0.5 ? '#3fd68a' : f > 0.25 ? '#ffd23f' : '#ff5a4f')); nbar++;
    }
  }
  imVirus.count = nv; imBact.count = nb; ringRed.count = nr; barBg.count = nbar; barFg.count = nbar;
  let nn = 0, nm = 0, na = 0;
  for (const w of towers) {
    const breathe = Math.sin(t * 2.2 + w.ph) * 0.03, f = w.fire;
    const sx = 1 - f * 0.06 - breathe * 0.5, sy = 1 + f * 0.14 + breathe;
    const m = w.kind === 'neu' ? imNeu : w.kind === 'mac' ? imMac : imAb, i = w.kind === 'neu' ? nn++ : w.kind === 'mac' ? nm++ : na++;
    putChar(m, i, w.x, 0, w.z, 0, sx, sy); col.setRGB(1 + f * 0.25, 1 + f * 0.25, 1 + f * 0.25); m.setColorAt(i, col);
    putFlat(blob, nbl++, w.x, 0.065, w.z, 1.1);
  }
  imNeu.count = nn; imMac.count = nm; imAb.count = na; blob.count = nbl;
  projs.forEach((p, i) => { putFlat(imProj, i, p.x, 0.85, p.z, p.kind === 'mac' ? 1.6 : 1); imProj.setColorAt(i, PCOL[p.kind]); }); imProj.count = projs.length;
  parts.forEach((q, i) => { pos.set(q.x, q.y, q.z); quat.setFromEuler(eul.set(q.t * 6, q.t * 8, 0)); const s = 1 - q.t; scl.set(s, s, s); mat4.compose(pos, quat, scl); imPart.setMatrixAt(i, mat4); imPart.setColorAt(i, q.c); }); imPart.count = parts.length;
  for (const m of [imVirus, imBact, imNeu, imMac, imAb, imProj, imPart, ringRed, blob, barBg, barFg]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  for (const [m, o] of OUTS) o.count = m.count;
}

// ---------- kamera tetap, layar, mutu ----------
let camMode = 'tegak', quality = 'tinggi';
function placeCamera() {
  const w = window.innerWidth, h = window.innerHeight; const aspect = w / h; camera.aspect = aspect;
  const tilt = camMode === 'tegak' ? 1.36 : 1.02; LEAN = Math.max(0, tilt - 0.62);
  const needW = LANES * LW + 1.3; const fov = THREE.MathUtils.degToRad(camera.fov);
  const dW = needW / (2 * Math.tan(fov / 2) * aspect); const needH = (ZBOT - ZTOP + 7) * Math.sin(tilt) * 0.9; const dH = needH / (2 * Math.tan(fov / 2));
  const top = 92, bot = 150; const usable = Math.max(0.4, (h - top - bot) / h);
  const d = Math.max(dW, dH / usable); const cz = (ZBOT + ZTOP + 3) / 2;
  camera.position.set(0, Math.sin(tilt) * d, cz + Math.cos(tilt) * d); camera.lookAt(0, 0, cz);
  camera.setViewOffset(w, h, 0, (bot - top) / 2, w, h); camera.updateProjectionMatrix();
}
function resize() { renderer.setSize(window.innerWidth, window.innerHeight, false); placeCamera(); }
function setQuality(q) { quality = q; const dpr = window.devicePixelRatio || 1; renderer.setPixelRatio(q === 'tinggi' ? Math.min(dpr, 2) : 1); renderer.shadowMap.enabled = q === 'tinggi'; sun.castShadow = q === 'tinggi'; blob.visible = q !== 'tinggi'; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(mm => { mm.needsUpdate = true; }); }); resize(); resetStats(); }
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

// ---------- ukur fps ----------
let frames = 0, acc = 0, hist = [], worst = Infinity, warm = 0;
const fpsEl = document.getElementById('fps'), avgEl = document.getElementById('avg'), cntEl = document.getElementById('cnt');
function resetStats() { hist = []; worst = Infinity; warm = 1.5; }
const clock = new THREE.Clock();
let running = true;
function loop() {
  if (!running) return;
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
// pengait uji otomatis: hentikan loop lalu gambar bingkai tertentu saja
window.__td = { step, draw, setN: (n) => { target = n; }, setCam: (m) => { camMode = m; placeCamera(); }, stop: () => { running = false; }, frame: (dt = 1 / 60, n = 1) => { for (let k = 0; k < n; k++) step(dt); draw(clock.elapsedTime); renderer.render(scene, camera); }, renderer, scene, camera };
