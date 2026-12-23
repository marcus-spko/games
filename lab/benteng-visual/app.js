// DIBUAT OTOMATIS oleh tools/build_visual_lab.py. Jangan disunting langsung.
// Benteng Samurai v0.3 — tampilan main: 1 pemain melawan bot (tanpa internet) atau 1 lawan 1 online (pvp.js + sync.js).
// ME = sisi papan milik HP ini di mesin (0 atau 1). Slot tampilan: VIEWS[0] = papan sendiri (bawah), VIEWS[1] = lawan (atas).
// Aturan & bot ada di engine.js. Berkas ini menggambar DUA papan 3D (layar terbelah, pilihan C dr. Marcus):
// atas = papan lawan (dilihat dari sisi gerbang, pasukan kita berjalan menjauh menuju pagoda lawan),
// bawah = papan sendiri. Saat kartu Ninja/Oni dipilih, papan lawan membesar dan jalurnya bisa diketuk langsung.
// Model dari Blender (tools/blender/) ada di models/*.glb. Teks ID/EN mengikuti pilihan bahasa MW Games (js/i18n.js).
import * as THREE from 'three';
import { mergeGeometries } from '../diorama-3d/vendor/BufferGeometryUtils.js';
import { GLTFLoader } from '../diorama-3d/vendor/GLTFLoader.js';
import * as E from '../../benteng-samurai/engine.js';
import { getLang, setLang, L } from '../../js/i18n.js';
import { initPvp } from '../../benteng-samurai/pvp.js';
import { sfx, music, setSound, soundPref, buzz } from '../../js/sfx.js';

const Q = new URLSearchParams(location.search); const NEW = Q.get('lama') !== '1';
const esc = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (id) => document.getElementById(id);
const canvas = $('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: Q.get('aa') !== '0', powerPreference: 'high-performance', preserveDrawingBuffer: !!Q.get('uji') }); } // ?uji=1 hanya untuk tangkapan layar uji
catch (e) { $('err').style.display = 'block'; throw e; }
renderer.autoClear = false; if (NEW) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.06; }
const scene = new THREE.Scene();
let seedFx = 12345; const rnd = () => ((seedFx = (seedFx * 1664525 + 1013904223) >>> 0) / 4294967296);
const ease = (a, b, t) => a + (b - a) * (t * t * (3 - 2 * t));
function seg(T, keys) { if (T <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (T <= keys[i][0]) { const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; return ease(v0, v1, (T - t0) / (t1 - t0)); } return keys[keys.length - 1][1]; }

// ---------- teks ID/EN ----------
const UN = (t) => ({ sawah: L('Sawah', 'Rice field'), pemanah: L('Pemanah', 'Archer'), samurai: 'Samurai', pagar: L('Pagar Bambu', 'Bamboo fence'), ninja: 'Ninja', oni: 'Oni' })[t];
const CARDN = (t) => ({ sawah: L('Sawah', 'Field'), pemanah: L('Pemanah', 'Archer'), samurai: 'Samurai', pagar: L('Pagar', 'Fence'), ninja: 'Ninja ×3', oni: 'Oni' })[t];
const PN = (i) => [L('Kiri', 'Left'), L('Istana', 'Palace'), L('Kanan', 'Right')][i];
// papan lawan dilihat berhadapan, jadi kiri-kanannya tertukar di layar: nama & nomor jalur mengikuti layar
const dispPag = (b, i) => PN(b === 1 ? 2 - i : i);
const laneNo = (b, l) => (b === 1 ? 5 - l : l + 1);
function trErr(m) {
  if (getLang() === 'id' || !m) return m;
  const map = { 'Permainan sudah selesai': 'The game is over', 'Hujan Panah sudah dipakai': 'Arrow Rain already used', 'Pilih jalur': 'Pick a lane', 'Kartu belum siap': 'Card not ready yet', 'Beras kurang': 'Not enough rice', 'Pilih petak': 'Pick a tile', 'Petak sudah terisi': 'That tile is taken', 'Kartu ini dikirim ke lawan': 'This card is sent to the opponent', 'Kartu ini dipasang di papan sendiri': 'This card goes on your own board' };
  if (map[m]) return map[m];
  let r = m.match(/^Hujan Panah terbuka di detik (\d+)$/); if (r) return `Arrow Rain unlocks at second ${r[1]}`;
  r = m.match(/^Serangan dibuka di detik (\d+)$/); if (r) return `Attacks unlock at second ${r[1]}`;
  return m;
}

// ---------- papan (geometri bersama) ----------
const LANES = 5, LW = 2.2, W = LANES * LW;
const laneX = (l) => (l - 2) * LW;
const Z = (y) => 8.35 - 1.9 * y; // y mesin → z lokal papan
const ZTOP = Z(E.SPAWN_Y) - 0.6, ZBOT = 9.0, PZ = 10.9, PEND = PZ + 2.0;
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
function planarUV(g, s) { const p = g.attributes.position; const uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) * s; uv[i * 2 + 1] = p.getZ(i) * s + p.getY(i) * s * 0.5; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g; }
function grassTexture() { // tekstur rumput halus buatan sendiri (tanpa berkas gambar)
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#ececec'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) { const v = 196 + Math.floor(rnd() * 59); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 1.5, 2 + rnd() * 5); }
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.3})`; x.beginPath(); x.arc(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.4, 0, 6.29); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t;
}
function richTexture() { const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#dedede'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 70; i++) { const X = rnd() * N, Y = rnd() * N, q = 30 + rnd() * 70, d = rnd() < 0.5; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (X + ox + q < 0 || X + ox - q > N || Y + oy + q < 0 || Y + oy - q > N) continue; const g = x.createRadialGradient(X + ox, Y + oy, 0, X + ox, Y + oy, q); g.addColorStop(0, d ? 'rgba(140,140,140,.28)' : 'rgba(255,255,240,.35)'); g.addColorStop(1, 'rgba(200,200,200,0)'); x.fillStyle = g; x.fillRect(X + ox - q, Y + oy - q, 2 * q, 2 * q); } }
  for (let i = 0; i < 7000; i++) { const v = 150 + Math.floor(rnd() * 105); x.strokeStyle = `rgba(${v},${v},${v - 14},.5)`; x.lineWidth = 1 + rnd(); const X = rnd() * N, Y = rnd() * N; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (rnd() - 0.5) * 6, Y - 4 - rnd() * 8); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; }
const GRASS = NEW ? richTexture() : grassTexture();
const grad = new THREE.DataTexture(new Uint8Array(NEW ? [140, 210, 255] : [70, 160, 255]), 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const TOON = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
// bagian bawah benda sedikit lebih gelap (kesan menapak) + cahaya tepi hangat
if (NEW) TOON.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vHy;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq;\n#endif\nvHy = (modelMatrix * wq).y;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHy;').replace('#include <opaque_fragment>', 'float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0); outgoingLight *= mix(0.78, 1.0, smoothstep(-0.05, 0.6, vHy)); outgoingLight += fr * vec3(1.0, 0.72, 0.42) * 0.28 * smoothstep(0.2, 1.0, vHy);\n#include <opaque_fragment>');
};
const OUT = new THREE.MeshBasicMaterial({ color: '#1b0f14' });
const BOARD_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, map: GRASS });
const BOARD_GEO = (() => {
  const parts = [];
  parts.push(colored(new THREE.BoxGeometry(W + 2, 0.6, PEND + 0.4 - (ZTOP - 3)), '#7a5b3a', M(0, -0.32, (PEND + 0.4 + ZTOP - 3) / 2)));
  for (let i = 0; i < LANES; i++) {
    parts.push(colored(new THREE.BoxGeometry(LW - 0.12, 0.08, ZBOT - ZTOP), i % 2 ? '#4f8a3c' : '#579443', M(laneX(i), 0, (ZBOT + ZTOP) / 2)));
    for (let r = 0; r < 6; r++) parts.push(colored(new THREE.BoxGeometry(LW - 0.24, 0.03, 1.78), (i + r) % 2 ? '#6aa955' : '#619f4d', M(laneX(i), 0.05, rowZ(r))));
  }
  parts.push(colored(new THREE.BoxGeometry(W, 0.03, Z(6) - ZTOP), '#8a6a45', M(0, 0.05, (Z(6) + ZTOP) / 2)));
  parts.push(colored(new THREE.BoxGeometry(W + 1.6, 0.05, PEND - ZBOT), '#c4b597', M(0, 0.03, (PEND + ZBOT) / 2)));
  for (let i = 0; i <= LANES; i++) parts.push(colored(new THREE.BoxGeometry(0.14, 0.16, ZBOT - ZTOP), '#a77b4a', M(laneX(i) - LW / 2, 0.07, (ZBOT + ZTOP) / 2)));
  for (let k = 0; k < 9; k++) { const sx = (k - 4) * 1.35; parts.push(colored(new THREE.CylinderGeometry(0.42, 0.46, 0.06, 10), '#b3a588', M(sx, 0.07, PZ - 1.6 + (k % 2) * 0.25))); } // batu pijakan alun-alun
  return planarUV(mergeGeometries(parts, false), NEW ? 0.16 : 0.45);
})();
// hiasan: pohon pinus & sakura di pinggir, batu, lentera batu, gerbang torii merah tempat musuh muncul
const LEAF = []; const DECO_GEO = (() => {
  const parts = []; const R = () => rnd();
  const tree = (x, z, s, pink) => {
    parts.push(colored(new THREE.CylinderGeometry(0.1 * s, 0.16 * s, 1.0 * s, 6), '#6b4a2b', M(x, 0.5 * s, z)));
    LEAF.push([x, z, s, pink]); if (pink) { // sakura: tiga gumpal bunga dua warna
      for (const [ox, oy, oz, r2, c2] of [[0, 1.25, 0, 0.62, '#f2a7c3'], [0.42, 1.05, 0.15, 0.45, '#f7c6d8'], [-0.38, 1.1, -0.1, 0.48, '#eb93b5']]) parts.push(colored(new THREE.IcosahedronGeometry(r2 * s, 1), c2, M(x + ox * s, oy * s, z + oz * s)));
    } else { // pinus: tiga tingkat kerucut
      for (const [oy, r2, h2, c2] of [[0.95, 0.85, 1.0, '#2c6436'], [1.45, 0.66, 0.85, '#357540'], [1.9, 0.44, 0.7, '#3f8a4b']]) parts.push(colored(new THREE.ConeGeometry(r2 * s, h2 * s, 8), c2, M(x, oy * s, z)));
    }
  };
  for (const side of [-1, 1]) for (let z = ZTOP - 3; z < PEND + 1.5; z += 2.6 + R() * 1.2) {
    tree(side * (W / 2 + 1.7 + R() * 1.6), z, 0.85 + R() * 0.45, R() < 0.28);
    if (R() < 0.3) parts.push(colored(new THREE.IcosahedronGeometry(0.28 + R() * 0.18, 1), '#8f9293', M(side * (W / 2 + 0.95 + R() * 0.5), 0.12, z + 1.2, R(), R(), R(), 1, 0.55, 1)));
  }
  for (let x = -W / 2 - 3; x <= W / 2 + 3; x += 1.9 + R()) tree(x, ZTOP - 2.4 - R() * 2.2, 1.0 + R() * 0.5, R() < 0.25);
  for (let l = 0; l < LANES; l++) { // torii per jalur
    const x = laneX(l), z = ZTOP + 0.35;
    for (const s of [-1, 1]) parts.push(colored(new THREE.CylinderGeometry(0.08, 0.1, 1.55, 8), '#c62f2f', M(x + s * 0.72, 0.78, z)));
    parts.push(colored(new THREE.BoxGeometry(1.95, 0.13, 0.2), '#2a1a1a', M(x, 1.62, z, 0, 0, 0)));
    parts.push(colored(new THREE.BoxGeometry(1.7, 0.09, 0.13), '#c62f2f', M(x, 1.3, z)));
  }
  for (const s of [-1, 1]) { // lentera batu di alun-alun
    const x = s * (W / 2 + 0.35), z = PZ - 0.6;
    parts.push(colored(new THREE.BoxGeometry(0.45, 0.2, 0.45), '#9a9c9d', M(x, 0.1, z)));
    parts.push(colored(new THREE.CylinderGeometry(0.1, 0.12, 0.55, 6), '#a7a9aa', M(x, 0.45, z)));
    parts.push(colored(new THREE.BoxGeometry(0.42, 0.3, 0.42), '#f3d27a', M(x, 0.85, z)));
    parts.push(colored(new THREE.ConeGeometry(0.42, 0.28, 4), '#8a8c8d', M(x, 1.15, z, 0, Math.PI / 4, 0)));
  }
  return mergeGeometries(parts, false);
})();
const GROUND_GEO = planarUV(colored(new THREE.BoxGeometry(160, 0.2, 160), NEW ? '#4d7a34' : '#2c4a2a', M(0, NEW ? -0.18 : -0.75, 0)), NEW ? 0.09 : 0.3);
const HL = NEW ? new THREE.HemisphereLight('#d3dcff', '#9a7f58', 1.65) : new THREE.HemisphereLight('#ffffff', '#6b7a55', 1.25); HL.layers.enableAll(); scene.add(HL);
const SUN = new THREE.DirectionalLight('#fff6ee', 1.9); SUN.position.set(6, 22, 12); SUN.layers.enableAll(); if (!NEW) scene.add(SUN);
// Matahari per papan. Letaknya tinggi supaya bayangan pendek (jatuh di petak sendiri), pudar, dan hanya mengenai tanah, tidak menimpa tokoh lain.
function sunFor(V) {
  const l = new THREE.DirectionalLight('#ffe0ae', 3.1), k = V.idx ? -1 : 1; l.position.set(-11 * k, 20, 3 + 7 * k); l.target.position.set(0, 0, 3); l.castShadow = true; l.shadow.mapSize.set(1024, 1024);
  const c = l.shadow.camera; c.left = -13; c.right = 13; c.top = 14; c.bottom = -14; c.near = 1; c.far = 50; l.shadow.bias = -0.001; l.shadow.normalBias = 0.06; l.shadow.radius = 4; l.shadow.intensity = 0.72; l.layers.set(V.layer); V.group.add(l, l.target);
}

// ---------- model ----------
const NAMES = ['samurai', 'pemanah', 'ninja', 'oni', 'pagar', 'sawah', 'pagoda'];
const loader = new GLTFLoader();
const load = (n) => new Promise((res, rej) => loader.load(`../../benteng-samurai/models/${n}.glb`, res, undefined, rej));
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
const TURN_TO = { samurai: Math.PI, pemanah: -Math.PI / 2 }; // berbalik ke musuh saat ada lawan; pemanah menyamping
const PAG_S = [1.0, 0.85, 1.0];
const CAP = { samurai: 30, pemanah: 30, ninja: 60, oni: 24 };
const key = (t) => t[0].toUpperCase() + t.slice(1);
let GL = null;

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

// ---------- satu papan yang digambar (dipakai 2×) ----------
const mat4 = new THREE.Matrix4(), U = new THREE.Matrix4(), TM = new THREE.Matrix4(), PM = new THREE.Matrix4(), R4 = new THREE.Matrix4(), T4 = new THREE.Matrix4(), S4 = new THREE.Matrix4();
const pos = new THREE.Vector3(), quat = new THREE.Quaternion(), qb = new THREE.Quaternion(), scl = new THREE.Vector3(), eul = new THREE.Euler(), col = new THREE.Color(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), upv = new THREE.Vector3(), XAX = new THREE.Vector3(1, 0, 0), ZAX = new THREE.Vector3(0, 0, 1);
const glowCol = (g, dark = 1) => col.setRGB((1 + g * 0.9) * dark, (1 + g * 0.3) * dark, (1 + g * 0.3) * dark);
const ARROW_GEO = colored(new THREE.BoxGeometry(0.05, 0.05, 0.6), '#f3ead4'), ARROW_MAT = new THREE.MeshBasicMaterial({ vertexColors: true });
const DUST_GEO = colored(new THREE.IcosahedronGeometry(0.16, 0), '#ffffff');
const BAR_GEO = new THREE.PlaneGeometry(0.8, 0.11), SLASH_GEO = new THREE.RingGeometry(0.42, 0.7, 20, 1, 0.2, 2.5), RING_GEO = new THREE.RingGeometry(0.3, 0.5, 28).rotateX(-Math.PI / 2);
const CELL_GEO = new THREE.PlaneGeometry(LW - 0.34, 1.62).rotateX(-Math.PI / 2), LANE_GEO = new THREE.PlaneGeometry(LW - 0.24, 1.9 * E.SPAWN_Y).rotateX(-Math.PI / 2);
const flashOf = (hitAt, w = 0.25) => { const k = 1 - (G.t - hitAt) / w; return k > 0 && k <= 1 ? k : 0; };

class BoardView {
  constructor(idx) {
    this.idx = idx; this.sgn = idx ? -1 : 1; this.layer = idx + 1; this.tilt = idx ? 1.15 : 1.36; this.lean = 0.74; this.rect = { x: 0, y: 0, w: 1, h: 1 };
    this.clear = new THREE.Color(idx ? '#2a1719' : '#1d2a1c');
    this.group = new THREE.Group(); if (idx) { this.group.position.set(600, 0, 0); this.group.rotation.y = Math.PI; } scene.add(this.group); this.group.updateMatrixWorld(true);
    this.invQ = this.group.quaternion.clone().invert();
    this.cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400); this.cam.layers.set(this.layer); this.camBase = new THREE.Vector3();
    this.add(new THREE.Mesh(GROUND_GEO, BOARD_MAT)); this.add(new THREE.Mesh(BOARD_GEO, BOARD_MAT)); this.add(new THREE.Mesh(DECO_GEO, TOON));
    this.rigs = {}; for (const t of Object.keys(RIG)) { this.rigs[t] = {}; for (const p of RIG[t]) this.rigs[t][p] = this.im(GL[t][key(t) + '_' + p], CAP[t]); }
    this.sawah = this.im(GL.sawah.Sawah, 30); this.stalk = this.im(GL.pagar.Pagar_stalk, 150); this.frame = this.im(GL.pagar.Pagar_frame, 30);
    this.pag = {}; for (const n of ['Pagoda_base', 'Pagoda_L1', 'Pagoda_L2', 'Pagoda_L3']) this.pag[n] = this.im(GL.pagoda[n], 3);
    this.arrow = this.add(this.dyn(new THREE.InstancedMesh(ARROW_GEO, ARROW_MAT, 160)));
    this.dustIM = this.add(this.dyn(new THREE.InstancedMesh(DUST_GEO, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 }), 600))); this.dustIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(600 * 3), 3);
    this.barBg = this.add(this.dyn(new THREE.InstancedMesh(BAR_GEO, new THREE.MeshBasicMaterial({ color: '#1a1a1a', depthTest: false, transparent: true, opacity: 0.85 }), 60))); this.barBg.renderOrder = 10;
    this.barFg = this.add(this.dyn(new THREE.InstancedMesh(BAR_GEO, new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true }), 60))); this.barFg.renderOrder = 11; this.barFg.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(60 * 3), 3);
    this.slashes = Array.from({ length: 14 }, () => { const m = this.add(new THREE.Mesh(SLASH_GEO, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }))); m.renderOrder = 5; m.visible = false; return m; });
    this.rings = Array.from({ length: 6 }, () => { const m = this.add(new THREE.Mesh(RING_GEO, new THREE.MeshBasicMaterial({ color: '#e8dcc0', transparent: true, opacity: 0, depthWrite: false }))); m.visible = false; return m; });
    this.cells = this.add(this.dyn(new THREE.InstancedMesh(CELL_GEO, new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.3, depthWrite: false }), 30)));
    this.lanes = this.add(this.dyn(new THREE.InstancedMesh(LANE_GEO, new THREE.MeshBasicMaterial({ color: idx ? '#f5b83d' : '#7fb8ff', transparent: true, opacity: 0.22, depthWrite: false }), 5)));
    // nyawa pagoda di baris tipis bilah atas (lawan) / bilah bawah (sendiri), sejajar pagodanya: tidak menutupi papan
    this.hp = [0, 1, 2].map(() => { const el = document.createElement('div'); el.className = 'hp' + (idx ? ' foe' : ''); el.innerHTML = '<span></span><i><b></b></i>'; $(idx ? 'pagFoe' : 'pagMe').appendChild(el); return el; });
    this.reset(); if (NEW) { sunFor(this); this.extra(); }
  }
  extra() { // tanaman hanya di luar kelima jalur, supaya papan tetap lapang
    this.group.traverse((o) => { if (o.isMesh && o.material === TOON) o.castShadow = true; if (o.isMesh && o.material === BOARD_MAT) o.receiveShadow = true; });
    const o = new THREE.Object3D(), C = new THREE.Color(); let sd = 7 + this.idx; const R = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
    const put = (geo, mat, list) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((q, i) => { o.position.set(q[0], q[1], q[2]); o.rotation.set(q[3], q[4], q[5]); o.scale.setScalar(q[6]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, C.set(q[7])); }); m.frustumCulled = false; return this.add(m); };
    const petal = new THREE.CircleGeometry(0.17, 5), L1 = [], LP = [], L2 = [], L3 = [];
    for (const [x, z, s, pink] of LEAF) { const n = pink ? 170 : 70; for (let i = 0; i < n; i++) { const a = R() * 6.283, b = Math.acos(2 * R() - 1), rr = 0.8 + R() * 0.25; let px, py, pz; if (pink) { px = Math.sin(b) * Math.cos(a) * 0.95 * rr; pz = Math.sin(b) * Math.sin(a) * 0.95 * rr; py = 1.35 + Math.cos(b) * 0.62 * rr; } else { const h = R(), w = 0.9 * (1 - h) + 0.12; py = 0.55 + h * 1.6; px = Math.cos(a) * w; pz = Math.sin(a) * w; } (pink ? LP : L1).push([x + px * s, py * s, z + pz * s, R() * 6, R() * 6, R() * 6, (0.85 + R() * 0.65) * s, pink ? ['#ffb9d2', '#ff9dc2', '#ffd6e4', '#f886b0'][R() * 4 | 0] : ['#2f7a3b', '#3d9148', '#276b35', '#57a84c'][R() * 4 | 0]]); } }
    put(petal, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), L1); put(petal, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#ff7fae', emissiveIntensity: 0.32 }), LP);
    const blade = new THREE.ConeGeometry(0.045, 0.34, 3).translate(0, 0.15, 0);
    for (let i = 0; i < 1500; i++) L2.push([(R() < 0.5 ? -1 : 1) * (W / 2 + 0.95 + R() * R() * 5), -0.05, ZTOP - 3 + R() * (PEND - ZTOP + 6), (R() - 0.5) * 0.6, R() * 6, (R() - 0.5) * 0.6, 0.7 + R() * 0.9, ['#6fae3f', '#86c24a', '#5a9a38', '#a5cf5a'][R() * 4 | 0]]);
    put(blade, new THREE.MeshLambertMaterial(), L2);
    for (let i = 0; i < 170; i++) L3.push([(R() < 0.5 ? -1 : 1) * (W / 2 + 0.7 + R() * 4), 0.03, ZTOP - 2 + R() * (PEND - ZTOP + 3), -Math.PI / 2, 0, R() * 6, 0.35 + R() * 0.35, ['#ffc4d8', '#ffe0ea', '#ffaccb'][R() * 3 | 0]]);
    put(petal, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#5a2030', emissiveIntensity: 0.5 }), L3);
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,214,130,1)'); g.addColorStop(0.35, 'rgba(255,170,70,.4)'); g.addColorStop(1, 'rgba(255,150,50,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    for (const sx of [-1, 1]) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); sp.position.set(sx * (W / 2 + 0.35), 0.95, PZ - 0.6); sp.scale.setScalar(2.1); this.add(sp); }
  }
  add(o) { o.layers.set(this.layer); this.group.add(o); return o; }
  dyn(m) { m.count = 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return m; }
  im(g, n) {
    const body = this.add(this.dyn(new THREE.InstancedMesh(g.body, TOON, n))); const ol = this.add(this.dyn(new THREE.InstancedMesh(g.ol, OUT, n))); ol.instanceMatrix = body.instanceMatrix;
    body.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
    return { body, ol, n: 0, cap: n, pivot: g.pivot };
  }
  reset() { this.VS = new Map(); this.DUST = []; this.SHOTS = []; this.RAINS = []; this.shake = 0; this.PF = [0, 1, 2].map(() => ({ fall: [0, 0, 0], gone: [false, false, false], root: new THREE.Matrix4() })); this.slashes.forEach((s) => { s.visible = false; }); this.rings.forEach((s) => { s.visible = false; }); }
  vs(id) { let s = this.VS.get(id); if (!s) { s = { turn: 0, stalks: STALK_X.map(() => ({ up: true, fall: 0 })) }; this.VS.set(id, s); } return s; }
  rootM(x, y, z, rz, s, ry = 0) { pos.set(x, y, z); quat.setFromEuler(eul.set(-this.lean * this.sgn, ry, rz)); scl.set(s, s, s); return U.compose(pos, quat, scl); }
  emit(im, m, glow, dark = 1) { if (im.n >= im.cap) return; im.body.setMatrixAt(im.n, m); im.body.setColorAt(im.n, glowCol(glow, dark)); im.n++; }
  putRig(type, root, P, glow) {
    const R = this.rigs[type]; const pv = (n) => R[n].pivot;
    T4.makeTranslation(pv('torso').x, pv('torso').y, pv('torso').z); R4.makeRotationFromEuler(eul.set(...P.torso)); TM.multiplyMatrices(root, T4).multiply(R4); this.emit(R.torso, TM, glow);
    for (const n of RIG[type]) {
      if (n === 'torso') continue; const onRoot = ON_ROOT.has(n);
      v3.copy(pv(n)); if (!onRoot) v3.sub(pv('torso'));
      T4.makeTranslation(v3.x, v3.y, v3.z); R4.makeRotationFromEuler(eul.set(...P[n])); PM.multiplyMatrices(onRoot ? root : TM, T4).multiply(R4); this.emit(R[n], PM, glow);
    }
  }
  bar(x, z, h, f, enemy) {
    if (this.nb >= 60) return;
    upv.set(0, h + 0.25, 0).applyAxisAngle(XAX, -this.lean * this.sgn);
    pos.set(x + upv.x, upv.y, z + upv.z); scl.set(1, 1, 1); mat4.compose(pos, this.qCam, scl); this.barBg.setMatrixAt(this.nb, mat4);
    v3.set(-0.4 * (1 - f), 0, 0).applyQuaternion(this.qCam); pos.add(v3); scl.set(Math.max(0.02, f), 1, 1); mat4.compose(pos, this.qCam, scl); this.barFg.setMatrixAt(this.nb, mat4);
    this.barFg.setColorAt(this.nb, col.set(enemy ? '#ff4d4d' : '#3fd68a')); this.nb++;
  }
  burst(x, y, z, n, color, sp = 2, rise = false) {
    col.set(color);
    for (let k = 0; k < n && this.DUST.length < 600; k++) { const a = rnd() * 6.28, s = sp * (0.5 + rnd()); this.DUST.push({ x, y, z, vx: Math.cos(a) * s * (rise ? 0.15 : 1), vy: rise ? 0.8 + rnd() * 0.8 : 0.8 + rnd() * 2.2, vz: Math.sin(a) * s * (rise ? 0.15 : 1), t: 0, r: col.r, g: col.g, b: col.b, life: rise ? 0.7 + rnd() * 0.5 : 0.6 + rnd() * 0.4, rise, size: rise ? 0.7 : 1 }); }
  }
  slash(x, y, z, side, color = '#ffffff') { const m = this.slashes.find((s) => !s.visible); if (!m) return; m.material.color.set(color); m.visible = true; m.userData = { t: 0, side, x, y, z }; }
  ring(x, z) { const m = this.rings.find((s) => !s.visible); if (!m) return; m.visible = true; m.position.set(x, 0.08, z); m.userData = { t: 0 }; }
  pagTop(i, out) { return out.set(0, 2.6, 0).applyMatrix4(this.PF[i].root); }
  get side() { return this.idx === 0 ? ME : 1 - ME; } // sisi mesin yang digambar slot ini
  findAtk(id) { return G.P[this.side].atk.find((a) => a.id === id); }
  // titik lokal papan → posisi layar (px) di dalam kotak pandang papan ini
  toScreen(p) { v4.copy(p).applyMatrix4(this.group.matrixWorld).project(this.cam); return [this.rect.x + (v4.x + 1) / 2 * this.rect.w, this.rect.y + (1 - v4.y) / 2 * this.rect.h, v4.z < 1 && Math.abs(v4.x) < 1.15 && Math.abs(v4.y) < 1.15]; }
  draw(dt) {
    const B = G.P[this.side]; const t = G.t; this.cam.updateMatrixWorld(); this.qCam = qb.copy(this.invQ).multiply(this.cam.quaternion).clone();
    for (const ty in this.rigs) for (const p in this.rigs[ty]) this.rigs[ty][p].n = 0;
    this.sawah.n = 0; this.stalk.n = 0; this.frame.n = 0; for (const k in this.pag) this.pag[k].n = 0; this.nb = 0;
    const alive = new Set();
    for (const d of B.def) {
      alive.add(d.id); const S = this.vs(d.id); const g = flashOf(d.hitAt); const sh = Math.sin(t * 60) * 0.06 * g; const s = SCALE[d.type]; const x = laneX(d.lane), z = Z(d.y);
      if (d.type === 'sawah') {
        const dark = d.hp >= d.max ? 1 : 0.3 + 0.7 * (d.hp / d.max); this.emit(this.sawah, this.rootM(x, 0, z, 0, s), g, dark);
        if (t - d.hitAt < 1.4 && rnd() < dt * 22) this.burst(x + (rnd() - 0.5) * 1.2, 0.35, z + (rnd() - 0.5), 1, rnd() < 0.5 ? '#ff7a2a' : '#ffd23f', 1, true);
      } else if (d.type === 'pagar') {
        const root = this.rootM(x, 0, z, sh, s); this.emit(this.frame, root, g);
        const want = Math.ceil((d.hp / d.max) * 5 - 1e-6); let up = S.stalks.filter((q) => q.up);
        while (up.length > want) { const q = up[Math.floor(rnd() * up.length)]; q.up = false; q.fall = 0.0001; this.burst(x, 0.6, z, 8, '#a8d07a', 1.6); up = S.stalks.filter((w2) => w2.up); }
        const pv = this.stalk.pivot;
        S.stalks.forEach((q, i) => {
          if (!q.up) q.fall = Math.min(1, q.fall + dt / 0.6); if (!q.up && q.fall >= 1) return; const f = q.up ? 0 : q.fall;
          T4.makeTranslation(STALK_X[i] + pv.x, pv.y - f * f * 0.25, pv.z); R4.makeRotationFromEuler(eul.set(-f * 1.35, 0, (i % 2 ? 1 : -1) * f * 0.3)); S4.makeScale(1, STALK_H[i] * (1 - f * 0.2), 1);
          PM.multiplyMatrices(root, T4).multiply(R4).multiply(S4); this.emit(this.stalk, PM, g);
        });
      } else {
        S.turn = d.threat ? Math.min(1, S.turn + dt * 6) : Math.max(0, S.turn - dt * 3); const k = S.turn * S.turn * (3 - 2 * S.turn);
        const P = d.type === 'samurai' ? samuraiPose(d, t) : pemanahPose(d, t, k);
        this.putRig(d.type, this.rootM(x, 0, z, sh, s, TURN_TO[d.type] * k), P, g);
        if (t - d.hitAt < 2) this.bar(x, z, HEIGHT[d.type] * s, d.hp / d.max, this.idx === 1);
      }
    }
    for (const a of B.atk) {
      if (a.st === 'gone' || a.y > E.SPAWN_Y + 1.1) continue; alive.add(a.id);
      const P = a.type === 'ninja' ? ninjaPose(a) : oniPose(a); const x = laneX(a.x), z = Z(a.y);
      this.putRig(a.type, this.rootM(x, P.bob, z, 0, SCALE[a.type]), P, flashOf(a.hitAt));
      if (t - a.hitAt < 2) this.bar(x, z, HEIGHT[a.type] * SCALE[a.type], Math.max(0, a.hp) / a.max, this.idx === 0);
    }
    if (this.VS.size > 120) for (const id of this.VS.keys()) if (!alive.has(id)) this.VS.delete(id);
    const pl = this.lean * 0.9 * this.sgn;
    B.pag.forEach((p, i) => {
      const R = this.PF[i].root; pos.set(laneX(E.PAGODA_X[i]), 0, PZ); quat.setFromEuler(eul.set(-pl, 0, 0)); scl.setScalar(PAG_S[i]); R.compose(pos, quat, scl);
      this.emit(this.pag.Pagoda_base, R, 0, p.hp <= 0 ? 0.55 : 1);
      ['Pagoda_L1', 'Pagoda_L2', 'Pagoda_L3'].forEach((n, f) => {
        const F = this.PF[i];
        if (F.fall[f] > 0 && !F.gone[f]) { F.fall[f] += dt / 0.7; if (F.fall[f] >= 1) F.gone[f] = true; }
        if (F.gone[f]) { S4.makeScale(0, 0, 0); PM.multiplyMatrices(R, S4); this.emit(this.pag[n], PM, 0); return; }
        const k = Math.min(1, F.fall[f]); T4.makeTranslation(0, -k * k * 1.2, 0); R4.makeRotationFromEuler(eul.set(0, 0, Math.sin(k * 9) * 0.12 * (1 - k))); S4.makeScale(1 - k * 0.35, 1 - k * 0.35, 1 - k * 0.35);
        PM.multiplyMatrices(R, T4).multiply(R4).multiply(S4); this.emit(this.pag[n], PM, 0);
      });
    });
    const fin = (im) => { im.body.count = im.ol.count = im.n; im.body.instanceMatrix.needsUpdate = true; im.body.instanceColor.needsUpdate = true; };
    for (const ty in this.rigs) for (const p in this.rigs[ty]) fin(this.rigs[ty][p]);
    fin(this.sawah); fin(this.stalk); fin(this.frame); for (const k in this.pag) fin(this.pag[k]);
    this.barBg.count = this.barFg.count = this.nb; this.barBg.instanceMatrix.needsUpdate = true; this.barFg.instanceMatrix.needsUpdate = true; this.barFg.instanceColor.needsUpdate = true;
    let na = 0;
    for (const p of B.arrows) { if (na >= 160) break; mat4.makeTranslation(laneX(p.lane), 0.9, Z(p.y)); this.arrow.setMatrixAt(na++, mat4); }
    for (let i = this.SHOTS.length - 1; i >= 0; i--) {
      const s = this.SHOTS[i]; s.t += dt; const k = Math.min(1, s.t / E.PAG_SHOT.wind); const a = this.findAtk(s.id);
      if (a) s.to.set(laneX(a.x), 0.8, Z(a.y)); if (k >= 1) { this.SHOTS.splice(i, 1); continue; }
      v3.lerpVectors(s.from, s.to, k); v3.y += Math.sin(Math.PI * k) * 0.8; v4.subVectors(s.to, s.from).normalize();
      quat.setFromUnitVectors(ZAX, v4); scl.set(1, 1, 1); mat4.compose(v3, quat, scl); if (na < 160) this.arrow.setMatrixAt(na++, mat4);
    }
    for (let i = this.RAINS.length - 1; i >= 0; i--) {
      const r = this.RAINS[i]; r.t += dt; const k = r.t / r.dur; if (k >= 1) { this.burst(r.x, 0.1, r.z, 2, '#d8cdb8', 1.2); this.RAINS.splice(i, 1); continue; }
      if (k < 0) continue; v3.set(r.x - 0.6 * (1 - k), 0.1 + r.h * (1 - k), r.z + 1.2 * (1 - k)); v4.set(0.4, -1, -0.8).normalize();
      quat.setFromUnitVectors(ZAX, v4); scl.set(1, 1, 1); mat4.compose(v3, quat, scl); if (na < 160) this.arrow.setMatrixAt(na++, mat4);
    }
    this.arrow.count = na; this.arrow.instanceMatrix.needsUpdate = true;
    const D = this.DUST;
    for (let i = D.length - 1; i >= 0; i--) { const q = D[i]; q.t += dt; if (!q.rise) q.vy -= 6 * dt; q.x += q.vx * dt; q.y = Math.max(0.05, q.y + q.vy * dt); q.z += q.vz * dt; if (q.t > q.life) D.splice(i, 1); }
    D.forEach((q, i) => { const s = q.size * (1.1 - q.t / q.life); pos.set(q.x, q.y, q.z); quat.setFromEuler(eul.set(q.t * 5, q.t * 7, 0)); scl.set(s, s, s); mat4.compose(pos, quat, scl); this.dustIM.setMatrixAt(i, mat4); this.dustIM.setColorAt(i, col.setRGB(q.r, q.g, q.b)); });
    this.dustIM.count = D.length; this.dustIM.instanceMatrix.needsUpdate = true; this.dustIM.instanceColor.needsUpdate = true;
    for (const s of this.slashes) if (s.visible) { const u = s.userData; u.t += dt; const k = u.t / 0.28; if (k >= 1) { s.visible = false; continue; } s.position.set(u.x, u.y, u.z); s.quaternion.copy(this.qCam); s.rotateZ(u.side > 0 ? -0.6 - k * 0.8 : Math.PI + 0.6 + k * 0.8); s.scale.setScalar(0.85 + k * 0.4); s.material.opacity = 0.9 * (1 - k); }
    for (const r of this.rings) if (r.visible) { r.userData.t += dt; const k = r.userData.t / 0.45; r.scale.setScalar(1 + k * 3.2); r.material.opacity = 0.75 * (1 - k); if (k >= 1) r.visible = false; }
    this.shake = Math.max(0, this.shake - dt);
    // sorotan: petak kosong (pasang) / jalur (Hujan Panah di papan sendiri, kirim pasukan di papan lawan)
    this.cells.count = 0; this.lanes.count = 0; const pulse = Math.sin(performance.now() / 160);
    if (this.idx === 0 && sel && sel.card && E.UNITS[sel.card].kind === 'def') {
      let n = 0; for (let l = 0; l < LANES; l++) for (let r = 0; r < E.ROWS; r++) if (E.cellFree(B, l, r)) { mat4.makeTranslation(laneX(l), 0.085, rowZ(r)); this.cells.setMatrixAt(n++, mat4); }
      this.cells.count = n; this.cells.instanceMatrix.needsUpdate = true; this.cells.material.opacity = 0.22 + 0.12 * pulse;
    } else if ((this.idx === 0 && sel && sel.rain) || (this.idx === 1 && sendMode())) {
      for (let l = 0; l < LANES; l++) { mat4.makeTranslation(laneX(l), 0.09, Z(E.SPAWN_Y / 2)); this.lanes.setMatrixAt(l, mat4); }
      this.lanes.count = 5; this.lanes.instanceMatrix.needsUpdate = true; this.lanes.material.opacity = (this.idx ? 0.2 : 0.16) + 0.1 * pulse;
    }
    // label nyawa pagoda
    B.pag.forEach((p, i) => {
      const el = this.hp[i]; v3.set(0, 0, 0).applyMatrix4(this.PF[i].root); const [sx] = this.toScreen(v3);
      el.style.display = running() ? 'flex' : 'none'; el.style.left = (sx - el.parentElement.getBoundingClientRect().left) + 'px';
      const f = p.hp / p.max; el.classList.toggle('down', p.hp <= 0); el.querySelector('span').textContent = p.hp > 0 ? `${Math.ceil(p.hp)}` : L('roboh', 'fallen');
      const b = el.querySelector('b'); b.style.width = (f * 100) + '%'; b.style.background = f > 0.67 ? '#3fd68a' : f > 0.34 ? '#ffd23f' : '#ff5a4f';
    });
  }
  onEvent(e) {
    const B = G.P[this.side];
    if (e.k === 'slash') { const d = B.def.find((q) => q.id === e.id); if (d) this.slash(laneX(d.lane), 0.9, Z(d.y) - 0.7, rnd() < 0.5 ? 1 : -1, '#fff4d6'); }
    else if (e.k === 'stab') { const a = this.findAtk(e.id); if (a) { const z = Z(a.y); this.slash(laneX(a.x), 0.85, z + 0.55, rnd() < 0.5 ? 1 : -1); this.burst(laneX(a.x), 0.8, z + 0.75, 4, e.target === 'sawah' ? '#ff9a3c' : '#ffe9a8', 1.6); } }
    else if (e.k === 'smash') { const a = this.findAtk(e.id); if (a) { const x = laneX(a.x), z = Z(a.y) + 0.9; this.ring(x, z); this.burst(x, 0.12, z, 16, '#c9b48e', 2.6); this.shake = 0.25; } }
    else if (e.k === 'dieAtk') this.burst(laneX(e.x), 0.7, Z(e.y), 18, '#9aa0a6', 2.2);
    else if (e.k === 'dieDef') this.burst(laneX(e.lane), 0.6, rowZ(e.row), 20, e.type === 'pagar' ? '#a8d07a' : e.type === 'sawah' ? '#4a4a4a' : '#9aa0a6', 2);
    else if (e.k === 'place') this.burst(laneX(e.lane), 0.3, rowZ(e.row), 10, '#fff3c4', 1.4);
    else if (e.k === 'spawn') this.burst(laneX(e.lane), 0.6, Z(E.SPAWN_Y) - 0.2, 6, '#9aa0a6', 1.2);
    else if (e.k === 'rice') { const x = laneX(e.lane), z = rowZ(e.row); this.burst(x, 0.5, z, 5, '#ffe27a', 1, true); if (this.idx === 0) floatText(`+${e.amt}`, this, new THREE.Vector3(x, 1.0, z)); }
    else if (e.k === 'jump') { const a = this.findAtk(e.id); if (a) this.burst(laneX(a.x), 0.1, Z(a.y), 6, '#c9b48e', 1); }
    else if (e.k === 'floor') { this.PF[e.i].fall[e.f] = 0.0001; this.pagTop(e.i, v3); this.burst(v3.x, [0.9, 1.7, 2.5][e.f] * PAG_S[e.i], v3.z, 26, '#d8cdb8', 2.5); this.shake = 0.3; }
    else if (e.k === 'pagDown') { this.pagTop(e.i, v3); this.burst(v3.x, 1, v3.z, 40, '#d8cdb8', 3.2); }
    else if (e.k === 'pagShoot') { this.pagTop(e.i, v4); this.SHOTS.push({ id: e.id, t: 0, from: v4.clone(), to: new THREE.Vector3() }); }
    else if (e.k === 'rain') { for (let k = 0; k < 26; k++) this.RAINS.push({ x: laneX(e.lane) + (rnd() - 0.5) * 1.5, z: Z(0.3 + rnd() * (E.SPAWN_Y - 0.5)), h: 7 + rnd() * 3, t: -rnd() * 0.25, dur: E.RAIN.delay }); }
    else if (e.k === 'rainHit') { for (let k = 0; k < 8; k++) this.burst(laneX(e.lane), 0.1, Z(rnd() * E.SPAWN_Y), 3, '#d8cdb8', 1.5); }
  }
  // kamera: papan sendiri dilihat dari sisi pagoda; papan lawan dilihat dari sisi gerbang (berhadapan).
  // Jarak & titik bidik dicari bertahap supaya gerbang torii dan pagoda sama-sama masuk kotak pandang.
  place() {
    const r = this.rect; const cam = this.cam; cam.aspect = r.w / Math.max(1, r.h); const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    this.lean = Math.max(0, this.tilt - 0.62); const dir = this.idx ? -1 : 1, t = this.tilt;
    // papan lawan dipotong di dekat gerbang (pasukan kita muncul dari tepi bawah) supaya bagian pertahanan & pagoda lebih besar
    const farTop = this.idx ? [0, 3.0, PZ] : [0, 1.8, ZTOP + 0.35], nearLow = this.idx ? [0, 0, Z(7.4)] : [0, 0, PEND - 0.2];
    const corner = this.idx ? [W / 2 + 0.3, 0, Z(7.0)] : [W / 2 + 0.35, 0, ZBOT];
    let cz = (farTop[2] + nearLow[2]) / 2, d = 30;
    const setCam = () => { v3.set(0, Math.sin(t) * d, cz + dir * Math.cos(t) * d); this.group.localToWorld(v3); cam.position.copy(v3); v4.set(0, 0, cz); this.group.localToWorld(v4); cam.lookAt(v4); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); };
    const ndc = (p) => pos.set(p[0], p[1], p[2]).applyMatrix4(this.group.matrixWorld).project(cam);
    for (let i = 0; i < 30; i++) {
      setCam(); const yt = ndc(farTop).y, yb = ndc(nearLow).y, xc = Math.abs(ndc(corner).x);
      const mid = (yt + yb) / 2, half = (yt - yb) / 2; const k = Math.max(half / 0.93, xc / 0.985);
      cz += -dir * mid * d * tanH / Math.sin(t) * 0.8; d *= 1 + (k - 1) * 0.8;
    }
    setCam(); this.camBase.copy(cam.position);
  }
  render() {
    const r = this.rect; if (r.h < 2) return; const y = innerHeight - r.y - r.h;
    if (this.shake > 0) this.cam.position.set(this.camBase.x + (Math.random() - 0.5) * 0.14, this.camBase.y, this.camBase.z + (Math.random() - 0.5) * 0.14); else this.cam.position.copy(this.camBase);
    renderer.setViewport(r.x, y, r.w, r.h); renderer.render(scene, this.cam); // tanpa scissor: kotak tidak bertumpuk, tanah besar menutup latar
  }
  // ketukan layar → jalur & baris di papan ini
  pick(cx, cy) {
    const r = this.rect; ndc.set(((cx - r.x) / r.w) * 2 - 1, -((cy - r.y) / r.h) * 2 + 1); ray.setFromCamera(ndc, this.cam);
    if (!ray.ray.intersectPlane(ground, hitP)) return null; this.group.worldToLocal(hitP);
    return { lane: Math.round(hitP.x / LW + 2), row: Math.floor((8.35 - hitP.z) / 1.9) };
  }
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP = new THREE.Vector3();
let VIEWS = [];
const FLOATS = [];
function floatText(text, view, p) { const el = document.createElement('div'); el.className = 'float'; el.textContent = text; $('floats').appendChild(el); FLOATS.push({ el, view, p, t: 0 }); }

// ---------- tata letak layar terbelah ----------
let split = 0.42, splitTo = 0.42, peekUntil = 0;
const sendMode = () => !!(G && sel && sel.card && E.UNITS[sel.card].kind === 'atk');
function layout() {
  const top = $('top').getBoundingClientRect().bottom, bot = $('bottom').getBoundingClientRect().top; const avail = Math.max(100, bot - top); const fh = Math.round(avail * split);
  VIEWS[1].rect = { x: 0, y: top, w: innerWidth, h: fh }; VIEWS[0].rect = { x: 0, y: top + fh, w: innerWidth, h: bot - top - fh };
  for (const V of VIEWS) V.place();
  $('foeTag').style.top = (top + 6) + 'px'; $('meTag').style.top = (top + fh + 8) + 'px'; $('split').style.top = (top + fh - 1) + 'px';
  $('sendBanner').style.top = (top + 6) + 'px'; $('cancelSend').style.top = (top + 4) + 'px';
  $('hint').style.top = (top + fh + 34) + 'px';
}
function updateSplit(dt) {
  splitTo = sendMode() || performance.now() < peekUntil ? 0.6 : 0.42;
  if (Math.abs(split - splitTo) > 0.001) { split += Math.sign(splitTo - split) * Math.min(Math.abs(splitTo - split), dt * 1.6); layout(); }
}
function updateLaneLabels() {
  const on = sendMode(); $('sendBanner').style.display = on ? 'block' : 'none'; $('cancelSend').style.display = on ? 'block' : 'none';
  const box = $('lnums'); if (!box.children.length) for (let l = 0; l < LANES; l++) { const d = document.createElement('div'); d.className = 'lnum'; box.appendChild(d); }
  if (!on) { for (const d of box.children) d.style.display = 'none'; return; }
  $('sendBanner').textContent = L(`Ketuk jalur lawan untuk mengirim ${CARDN(sel.card)}`, `Tap an enemy lane to send ${CARDN(sel.card)}`);
  const B = G.P[1 - ME]; const score = (l) => B.def.filter((d) => d.lane === l).reduce((s2, d) => s2 + ({ pemanah: 1.5, samurai: 2, pagar: d.hp / 30, sawah: 0 })[d.type], 0);
  const sc = [0, 1, 2, 3, 4].map(score); const min = Math.min(...sc), max = Math.max(...sc); const nMin = sc.filter((x) => x === min).length;
  for (let l = 0; l < LANES; l++) {
    const el = box.children[l]; const [x, y, ok] = VIEWS[1].toScreen(v3.set(laneX(l), 0.2, Z(6.6)));
    el.style.display = ok ? 'block' : 'none'; el.style.left = x + 'px'; el.style.top = y + 'px';
    const html = `${laneNo(1, l)}${max > min && nMin <= 2 && sc[l] === min ? `<em>${L('paling tipis', 'weakest')}</em>` : ''}`; if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
  }
}

// ---------- peristiwa mesin → efek & kabar ----------
// layar tetap menyala selama laga (terutama PvP: layar host yang mati menghentikan kedua HP)
let lock = null, lockTry = 0;
async function keepAwake(on) {
  try {
    if (!on) { const l = lock; lock = null; await l?.release(); return; }
    if (lock || document.hidden || !('wakeLock' in navigator) || performance.now() - lockTry < 3000) return; lockTry = performance.now();
    const l = await navigator.wakeLock.request('screen'); lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; });
  } catch (e) { /* HP tidak mendukung atau baterai hemat */ }
}
let endAt = 0; const lastNews = [0, 0, 0]; const lastDown = [-1, -1];
function news(i, msg) { if (G.t - lastNews[i] < 8) return; lastNews[i] = G.t; toast(msg, 1.8); }
// bunyi per peristiwa: [nama, keras di papan sendiri, keras di papan lawan]; papan lawan lebih pelan supaya tidak ramai
const SND = { place: ['place', 1, 0], shoot: ['arrow', 0.6, 0.2], pagShoot: ['arrow', 0.5, 0.15], slash: ['slash', 0.7, 0.25], stab: ['slash', 0.5, 0.25], smash: ['smash', 0.9, 0.4], dieAtk: ['poof', 0.8, 0.35], dieDef: ['break', 0.8, 0.4], rice: ['rice', 0.7, 0], rain: ['rain', 1, 0.7], hitPag: ['break', 0.4, 0.2], floor: ['floor', 1, 0.7], pagDown: ['tower', 1, 0.9], sd: ['gong', 1, 1] };
function sound(e) {
  if (e.k === 'spawn') { if (e.b === ME) sfx(e.type === 'oni' ? 'oni' : 'horn', 0.8, 0.4); else sfx('place', 0.7); return; } // pasukan lawan masuk papan kita = tanda bahaya
  const q = SND[e.k]; if (!q) return; const v = e.b === ME || e.b === undefined ? q[1] : q[2]; if (v) sfx(q[0], v, 0.07); if (e.b === ME && (e.k === 'floor' || e.k === 'pagDown')) buzz(e.k === 'floor' ? 80 : 200);
}
function handleEvents() {
  for (const e of G.ev) {
    sound(e);
    if (e.b === 0 || e.b === 1) VIEWS[e.b === ME ? 0 : 1].onEvent(e);
    if (e.k === 'pagDown') lastDown[e.b] = e.i;
    if (e.b === 1 - ME) {
      if (e.k === 'pagDown') { lastNews[e.i] = G.t; toast(L(`💥 Pagoda ${dispPag(1, e.i)} lawan roboh!`, `💥 The opponent's ${dispPag(1, e.i)} pagoda fell!`)); }
      else if (e.k === 'floor') { lastNews[e.i] = 0; news(e.i, L(`Pagoda ${dispPag(1, e.i)} lawan runtuh 1 lantai!`, `The opponent's ${dispPag(1, e.i)} pagoda lost a floor!`)); }
      else if (e.k === 'hitPag') news(e.i, L(`⚔️ Pasukan Anda menyerang pagoda ${dispPag(1, e.i)} lawan`, `⚔️ Your troops are hitting the opponent's ${dispPag(1, e.i)} pagoda`));
      else if (e.k === 'bonus') toast(L(`Lawan mendapat bonus beras +${e.amt} karena pagodanya roboh`, `The opponent gets +${e.amt} bonus rice for losing a pagoda`), 2.5);
    } else if (e.b === ME && e.k === 'pagDown') toast(L(`Pagoda ${PN(e.i)} Anda roboh!`, `Your ${PN(e.i)} pagoda fell!`));
    else if (e.k === 'sd') toast(L('⚔️ Babak penentuan 90 detik! Beras 2×, pasukan lebih kuat. Pagoda pertama yang roboh kalah.', '⚔️ 90-second showdown! Rice 2×, stronger troops. First pagoda to fall loses.'), 3.5);
  }
  if (G.phase === 'end' && !endAt && !pvpOn) endAt = performance.now() + 1600; // PvP: layar akhir dari pvp.js (hasil resmi host)
  G.ev.length = 0;
}

// ---------- mutu gambar ----------
let quality = 'tinggi';
try { quality = localStorage.getItem('mwg_bs_q') || 'tinggi'; } catch (e) { /* abaikan */ }
const DPR = () => devicePixelRatio || 1;
function applyQuality() {
  renderer.setPixelRatio(quality === 'maks' ? Math.min(DPR(), 3) : quality === 'tinggi' ? Math.min(DPR(), 2) : 1); renderer.setSize(innerWidth, innerHeight, false);
  document.querySelectorAll('[data-q]').forEach((b) => b.classList.toggle('on', b.dataset.q === quality));
}
function resize() { applyQuality(); if (VIEWS.length) layout(); }
addEventListener('resize', resize);
document.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => { quality = b.dataset.q; try { localStorage.setItem('mwg_bs_q', quality); } catch (e) { /* abaikan */ } resize(); }));

// ---------- kartu & masukan ----------
let sel = null; // { card } | { rain: true }
const cardBtns = {};
for (const c of E.CARDS) {
  const U2 = E.UNITS[c]; const b = document.createElement('button'); b.className = 'cardb' + (U2.kind === 'atk' ? ' atk' : ''); b.dataset.card = c;
  b.innerHTML = `<img alt=""><span class="nm"></span><span class="cost">${U2.cost}</span><span class="cdv" style="height:0"></span>`;
  $('cards').appendChild(b); cardBtns[c] = b;
  b.addEventListener('click', () => {
    if (!G || G.phase === 'end') return;
    if (sel && sel.card === c) { setSel(null); return; }
    const me = G.P[ME]; const rv = pvpOn ? NET.reserved() : null;
    if (rv && rv.cards.has(c)) return toast(L(`${UN(c)} sedang dikirim, tunggu sebentar`, `${UN(c)} is on its way, wait a moment`), 1.2);
    if (rv && me.rice - rv.rice < U2.cost) return toast(L(`Beras kurang: butuh ${U2.cost}, sisa ${Math.floor(me.rice - rv.rice)} (sebagian sedang dipakai)`, `Not enough rice: need ${U2.cost}, ${Math.floor(me.rice - rv.rice)} left (some is being spent)`));
    if (U2.kind === 'atk' && G.t < E.OPEN_SEC) return toast(L(`Serangan dibuka di detik ${E.OPEN_SEC}`, `Attacks unlock at second ${E.OPEN_SEC}`));
    if (me.cd[c] > 0) return toast(L(`${UN(c)} siap lagi dalam ${Math.ceil(me.cd[c])} detik`, `${UN(c)} ready in ${Math.ceil(me.cd[c])} s`));
    if (me.rice < U2.cost) return toast(L(`Beras kurang: butuh ${U2.cost}, ada ${Math.floor(me.rice)}`, `Not enough rice: need ${U2.cost}, have ${Math.floor(me.rice)}`));
    setSel({ card: c });
  });
}
function setSel(s) { sel = s; for (const c in cardBtns) cardBtns[c].classList.toggle('sel', !!(s && s.card === c)); $('rainBtn').classList.toggle('sel', !!(s && s.rain)); if (G) updateLaneLabels(); }
$('rainBtn').addEventListener('click', () => {
  if (!G || G.phase === 'end') return; if (sel && sel.rain) return setSel(null);
  const err = (pvpOn && NET.reserved()?.rain) ? 'Hujan Panah sudah dipakai' : E.canAct(G, ME, { t: 'rain', lane: 0 }); if (err) return toast(trErr(err));
  setSel({ rain: true }); toast(L('Ketuk jalur di papan Anda', 'Tap a lane on your board'), 1.4);
});
$('cancelSend').addEventListener('click', () => setSel(null));
let downAt = null;
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!G || !downAt || G.phase === 'end' || paused || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 14) return;
  const V = VIEWS.find((v) => e.clientY >= v.rect.y && e.clientY < v.rect.y + v.rect.h); if (!V) return;
  const hit = V.pick(e.clientX, e.clientY); if (!hit) return; const { lane, row } = hit;
  if (V.idx === 1) { // papan lawan: kirim pasukan, atau intip (perbesar sebentar)
    if (sendMode()) {
      if (lane < 0 || lane >= LANES) return;
      const card = sel.card; const r = doAct({ t: 'send', card, lane });
      if (!r.ok) toast(trErr(r.err)); else toast(L(`${CARDN(card)} dikirim ke jalur ${laneNo(1, lane)}`, `${CARDN(card)} sent to lane ${laneNo(1, lane)}`), 1.2);
      setSel(null);
    } else if (sel) toast(L('Pasang penjaga di papan Anda (bawah)', 'Place defenders on your board (bottom)'));
    else peekUntil = performance.now() < peekUntil ? 0 : performance.now() + 5000;
    return;
  }
  if (lane < 0 || lane >= LANES) return;
  if (sel && sel.rain) { const r = doAct({ t: 'rain', lane }); if (!r.ok) toast(trErr(r.err)); setSel(null); return; }
  if (sel && sel.card && E.UNITS[sel.card].kind === 'def') {
    if (row < 0 || row >= E.ROWS) return toast(L('Pasang di petak yang menyala (6 baris terbawah)', 'Place on a glowing tile (bottom 6 rows)'));
    const r = doAct({ t: 'place', card: sel.card, lane, row }); if (!r.ok) { toast(trErr(r.err)); if (r.err !== 'Petak sudah terisi') setSel(null); return; }
    if (r.pending) floatText('⏳', VIEWS[0], new THREE.Vector3(laneX(lane), 0.6, Z(row + 0.5)));
    setSel(null); return;
  }
  if (sel && sel.card) toast(L('Ketuk jalur di papan lawan (atas)', 'Tap a lane on the enemy board (top)'));
});
// aksi pemain: langsung di mesin (lawan bot) atau dikirim lewat sinkronisasi (PvP, berlaku ±0,5 detik kemudian)
function doAct(cmd) { return pvpOn ? NET.send(cmd) : E.act(G, ME, cmd); }
let toastT = 0;
function toast(msg, sec = 2) { const el = $('toast'); el.textContent = msg; el.style.display = 'block'; toastT = sec; }

// ---------- petunjuk singkat ----------
let HINTS = [], hintNow = null;
function makeHints() {
  return [
    { when: () => true, done: () => G.t > 12 || G.P[ME].stats.placed >= 3, text: () => L('Pasang Sawah (beras) dan Pemanah di papan Anda. Serangan dibuka di detik 20.', 'Place Rice fields and Archers on your board. Attacks unlock at second 20.') },
    { when: () => G.t >= E.OPEN_SEC, done: (h) => G.P[ME].stats.sent >= 1 || G.t - h.at > 9, text: () => L('Serangan dibuka! Ketuk Ninja atau Oni, lalu ketuk jalur di papan lawan (atas).', 'Attacks open! Tap Ninja or Oni, then tap a lane on the enemy board (top).') },
  ];
}
function updateHint() {
  if (!G) return; let show = null;
  for (const h of HINTS) { if (h.ok) continue; if (!h.when()) continue; if (h.at == null) h.at = G.t; if (h.done(h)) { h.ok = true; continue; } show = h; break; }
  if (sendMode()) show = null;
  if (show !== hintNow) { hintNow = show; $('hint').style.display = show ? 'block' : 'none'; }
  if (show) $('hint').textContent = show.text();
}

// ---------- tampilan atas/bawah ----------
const fmt = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
let hudT = 0;
function updateHud() {
  const me = G.P[ME]; const rv = pvpOn ? NET.reserved() : null; const rice = me.rice - (rv ? rv.rice : 0);
  $('rice').innerHTML = `🍚 ${Math.floor(rice)} <small>${L('beras', 'rice')}</small>`;
  const st = pvpOn ? NET.status() : null; const ne = $('net');
  ne.style.display = st ? 'block' : 'none';
  if (st) ne.textContent = st === 'wait' ? L('Menunggu HP lawan siap…', "Waiting for the opponent's phone…") : st === 'sync' ? L('Menyelaraskan dengan HP host…', 'Syncing with the host phone…') : st === 'foe' ? L('Sinyal lawan tersendat, menunggu…', "The opponent's signal is lagging, waiting…") : L('Menunggu HP host… (sinyal)', 'Waiting for the host phone… (signal)');
  const cl = $('clock'); const sd = G.phase === 'sd'; cl.classList.toggle('sd', sd);
  cl.innerHTML = sd ? `${fmt(E.timeLeft(G))}<small>${L('babak penentuan · beras 2×', 'showdown · rice 2×')}</small>`
    : `${fmt(E.timeLeft(G))}<small>${G.t < E.OPEN_SEC ? L(`serangan dibuka ${fmt(E.OPEN_SEC - G.t)}`, `attacks open in ${fmt(E.OPEN_SEC - G.t)}`) : L(`pagoda Anda ${E.towers(me)} · lawan ${E.towers(G.P[1 - ME])}`, `pagodas: you ${E.towers(me)} · enemy ${E.towers(G.P[1 - ME])}`)}</small>`;
  for (const c of E.CARDS) {
    const U2 = E.UNITS[c], b = cardBtns[c]; const locked = U2.kind === 'atk' && G.t < E.OPEN_SEC; const full = locked ? E.OPEN_SEC : U2.cd;
    const pend = rv && rv.cards.has(c);
    b.classList.toggle('poor', rice < U2.cost); b.classList.toggle('lock', locked);
    b.querySelector('.cdv').style.height = (pend ? 100 : me.cd[c] > 0 ? Math.min(100, (me.cd[c] / full) * 100) : 0) + '%';
  }
  const rainUsed = !me.rain || (rv && rv.rain);
  const rb = $('rainBtn'); rb.disabled = rainUsed || G.t < E.RAIN.openAt; rb.textContent = !rainUsed ? L('🏹 Hujan Panah', '🏹 Arrow Rain') : L('🏹 sudah dipakai', '🏹 used');
  if (sel && sel.card && (rice < E.UNITS[sel.card].cost || me.cd[sel.card] > 0 || (rv && rv.cards.has(sel.card)))) setSel(null);
}

// ---------- teks statis (ID/EN) ----------
function renderTexts() {
  document.documentElement.lang = getLang();
  $('title').textContent = L('Benteng Samurai', 'Samurai Fortress'); document.title = `${L('Benteng Samurai', 'Samurai Fortress')} · MW Games`;
  $('subtitle').textContent = L('v0.3.1 uji main · lawan bot tanpa internet, atau lawan teman online', 'v0.3.1 playtest · vs bot offline, or vs a friend online');
  $('pvpBtn').innerHTML = `⚔️ ${L('Lawan teman (online)', 'Play a friend (online)')}<small>${L('1 lawan 1, dua HP, butuh internet', 'One-on-one, two phones, needs internet')}</small>`;
  $('endWait').textContent = L('Menunggu host memulai laga berikutnya…', 'Waiting for the host to start the next match…');
  $('quitBtn').textContent = pvpOn ? L('🏳️ Menyerah', '🏳️ Surrender') : L('Keluar ke menu', 'Quit to menu');
  $('intro').textContent = L('Jaga 3 pagoda Anda dari Ninja dan Oni kiriman lawan, sambil mengirim pasukan untuk merobohkan pagoda lawan.', 'Guard your 3 pagodas from the Ninjas and Oni your opponent sends, while sending your own troops to topple theirs.');
  document.querySelector('[data-mode="mudah"]').innerHTML = `${L('Mudah', 'Easy')}<small>${L('Bot menyerbu terfokus dan memakai Hujan Panah', 'The bot attacks in focused waves and uses Arrow Rain')}</small>`;
  document.querySelector('[data-mode="sulit"]').innerHTML = `${L('Sulit', 'Hard')}<small>${L('Bot lebih cepat, memperkuat jalur yang sering Anda serbu, dan dapat bonus beras saat pagodanya roboh', 'A faster bot that reinforces the lane you attack most, and gets bonus rice when one of its pagodas falls')}</small>`;
  $('langSeg').querySelector('span').textContent = L('Bahasa', 'Language');
  document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('on', b.dataset.lang === getLang()));
  for (const id of ['qualSeg', 'qualSeg2']) {
    const s = $(id); s.querySelector('span').textContent = L('Mutu gambar', 'Graphics');
    s.querySelector('[data-q="hemat"]').textContent = L('Hemat', 'Saver'); s.querySelector('[data-q="tinggi"]').textContent = L('Tinggi', 'High'); s.querySelector('[data-q="maks"]').textContent = L('Maks', 'Max');
  }
  for (const id of ['sndSeg', 'sndSeg2']) {
    const s = $(id), p = soundPref(); s.querySelector('span').textContent = L('Suara', 'Sound');
    for (const k of ['sfx', 'music']) { const b = s.querySelector(`[data-snd="${k}"]`); b.textContent = `${p[k] ? '✓' : '✕'} ${k === 'sfx' ? L('Efek', 'Effects') : L('Musik', 'Music')}`; b.classList.toggle('on', p[k]); }
  }
  $('loadMsg').textContent = ready ? L('Pilih level untuk mulai.', 'Pick a level to start.') : L('Memuat tokoh 3D…', 'Loading 3D characters…');
  $('howTitle').textContent = L('Cara main singkat', 'How to play');
  const how = getLang() === 'en' ? [
    '<b>Rice</b> grows by itself every 3 s. Each <b>Rice field</b> adds 25 every 12 s.',
    'Tap a defender card (<b>Field, Archer, Samurai, Fence</b>), then tap a glowing tile on your board (bottom).',
    'Tap <b>Ninja</b> (comes in a squad of 3) or <b>Oni</b>: the enemy board (top) grows bigger; tap one of its lanes to send.',
    'Tap the enemy board any time to take a bigger look for 5 seconds.',
    'No attacks in the first 20 seconds. A match lasts 6 minutes.',
    '<b>Counters:</b> Archers beat Ninjas. Ninjas burn Rice fields and jump the first Fence. Oni wreck Fences and pagodas fast — hold them with Fence + Samurai.',
    '<b>Arrow Rain</b> once per match: tap it, then tap a crowded lane on your board.',
    'A pagoda loses a floor for every third of its health and shoots enemies at its feet.',
    '<b>Win:</b> topple all 3 enemy pagodas. When time runs out, more pagodas left wins. Tie → 90-second showdown (rice 2×, stronger troops): first pagoda to fall loses.',
  ] : [
    '<b>Beras</b> bertambah sendiri tiap 3 detik. <b>Sawah</b> menambah 25 beras tiap 12 detik.',
    'Ketuk kartu penjaga (<b>Sawah, Pemanah, Samurai, Pagar</b>), lalu ketuk petak yang menyala di papan Anda (bawah).',
    'Ketuk <b>Ninja</b> (datang bertiga) atau <b>Oni</b>: papan lawan (atas) membesar, lalu ketuk salah satu jalurnya untuk mengirim.',
    'Ketuk papan lawan kapan saja untuk melihatnya lebih besar selama 5 detik.',
    '20 detik pertama belum bisa menyerang. Laga 6 menit.',
    '<b>Saling kalah:</b> Pemanah kuat melawan Ninja. Ninja membakar Sawah dan melompati Pagar pertama. Oni cepat merusak Pagar dan pagoda, tahan dengan Pagar + Samurai.',
    '<b>Hujan Panah</b> sekali per laga: ketuk tombolnya, lalu ketuk jalur yang ramai musuh di papan Anda.',
    'Pagoda roboh 1 lantai tiap kehilangan sepertiga nyawa, dan ikut menembak musuh yang sampai di kakinya.',
    '<b>Menang:</b> robohkan ketiga pagoda lawan. Waktu habis → pagoda tersisa terbanyak menang. Seri → babak penentuan 90 detik (beras 2×, pasukan lebih kuat): pagoda pertama yang roboh kalah.',
  ];
  $('howList').innerHTML = how.map((x) => `<li>${x}</li>`).join('');
  $('pauseTitle').textContent = pvpOn ? 'Menu' : L('Jeda', 'Paused'); $('resumeBtn').textContent = pvpOn ? L('▶ Kembali ke laga', '▶ Back to the match') : L('▶ Lanjut', '▶ Resume');
  $('againBtn').textContent = L('Main lagi', 'Play again'); $('menuBtn').textContent = 'Menu';
  $('foeTag').textContent = L('LAWAN', 'ENEMY') + (pvpOn && pvpNames ? ' · ' + pvpNames[1 - ME] : ''); $('meTag').textContent = L('ANDA', 'YOU');
  for (const c of E.CARDS) cardBtns[c].querySelector('.nm').textContent = CARDN(c);
  $('rainBtn').textContent = L('🏹 Hujan Panah', '🏹 Arrow Rain'); $('rice').innerHTML = `🍚 ${E.RICE.start} <small>${L('beras', 'rice')}</small>`;
}
document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); renderTexts(); }));

// ---------- alur layar ----------
let G = null, mode = 'mudah', paused = false, ready = false, ME = 0, pvpOn = false, pvpRes = null, pvpNames = null;
const running = () => !!G && !$('start').classList.contains('show') && !$('end').classList.contains('show');
function show(id, on) { $(id).classList.toggle('show', on); }
function resetScene() {
  for (const V of VIEWS) V.reset(); FLOATS.forEach((f) => f.el.remove()); FLOATS.length = 0; lastDown[0] = lastDown[1] = -1; lastNews.fill(0);
  setSel(null); endAt = 0; HINTS = makeHints(); hintNow = null; paused = false; split = splitTo = 0.42; peekUntil = 0;
  show('start', false); show('end', false); show('pause', false); resize(); clock.getDelta();
}
function startGame(m) {
  if (!ready) return; mode = m; ME = 0; pvpOn = false; pvpRes = null; pvpNames = null; G = E.newGame({ seed: (Date.now() % 1e9) | 0, bots: [null, m] }); seedFx = G.seed;
  resetScene(); renderTexts();
}
document.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => startGame(b.dataset.mode)));
$('pauseBtn').addEventListener('click', () => {
  if (!G || G.phase === 'end') return;
  if (pvpOn) { $('pauseInfo').textContent = L('Permainan tetap berjalan selama menu ini terbuka.', 'The match keeps running while this menu is open.'); show('pause', true); return; }
  paused = true; $('pauseInfo').textContent = `${mode === 'sulit' ? L('Sulit', 'Hard') : L('Mudah', 'Easy')} · ${fmt(E.timeLeft(G))}`; show('pause', true); });
$('helpBtn').addEventListener('click', () => { if (!G) return; if (!pvpOn) paused = true; show('pause', true); $('pauseInfo').innerHTML = `<ul>${$('howList').innerHTML}</ul>`; });
$('resumeBtn').addEventListener('click', () => { paused = false; show('pause', false); clock.getDelta(); });
$('quitBtn').addEventListener('click', () => {
  if (pvpOn) { if (confirm(L('Menyerah? Lawan langsung menang.', 'Surrender? Your opponent wins right away.'))) { show('pause', false); NET.surrender(); } return; }
  G = null; paused = false; show('pause', false); show('start', true); $('hint').style.display = 'none';
});
$('againBtn').addEventListener('click', () => { if (pvpOn) { NET.rematch(); return; } startGame(mode); });
$('menuBtn').addEventListener('click', () => { if (pvpOn) { show('end', false); NET.toLobby(); return; } G = null; show('end', false); show('start', true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.phase !== 'end' && !paused && !pvpOn) $('pauseBtn').click(); });
function endReason() {
  const w = pvpRes ? pvpRes.winner : G.winner, loser = 1 - w; const en = getLang() === 'en'; const reason = pvpRes ? pvpRes.reason : G.reason;
  if (w < 0) return L('Seri: sisa nyawa pagoda sama.', 'Draw: both sides have the same pagoda health left.');
  const youWon = w === ME;
  if (reason === 'menyerah') return youWon ? L('Lawan menyerah.', 'Your opponent surrendered.') : L('Anda menyerah.', 'You surrendered.');
  if (reason === 'putus') return youWon ? L('Sambungan lawan terputus lebih dari 60 detik.', "The opponent's connection was lost for over 60 seconds.") : L('Sambungan Anda terputus lebih dari 60 detik.', 'Your connection was lost for over 60 seconds.');
  if (reason === 'Ketiga pagoda roboh') return youWon ? L('Ketiga pagoda lawan roboh.', "All three enemy pagodas fell.") : L('Ketiga pagoda Anda roboh.', 'All three of your pagodas fell.');
  if (/Waktu habis/.test(reason)) return youWon ? L('Waktu habis, pagoda Anda tersisa lebih banyak.', 'Time is up and you have more pagodas left.') : L('Waktu habis, pagoda lawan tersisa lebih banyak.', 'Time is up and the enemy has more pagodas left.');
  if (/roboh pertama/.test(reason)) { const nm = lastDown[loser] >= 0 ? dispPag(loser === ME ? 0 : 1, lastDown[loser]) : ''; return youWon ? L(`Pagoda ${nm} lawan roboh pertama di babak penentuan.`, `The enemy's ${nm} pagoda fell first in the showdown.`) : L(`Pagoda ${nm} Anda roboh pertama di babak penentuan.`, `Your ${nm} pagoda fell first in the showdown.`); }
  if (/Babak penentuan habis/.test(reason)) return youWon ? L('Babak penentuan habis, sisa nyawa pagoda Anda lebih banyak.', 'The showdown ended and your pagodas have more health left.') : L('Babak penentuan habis, sisa nyawa pagoda lawan lebih banyak.', 'The showdown ended and the enemy pagodas have more health left.');
  return en ? '' : reason + '.';
}
function showEnd() {
  const me = G.P[ME], foe = G.P[1 - ME]; const w = pvpRes ? pvpRes.winner : G.winner;
  $('endTitle').textContent = w === ME ? L('🏯 Menang!', '🏯 Victory!') : w === 1 - ME ? L('Kalah', 'Defeat') : L('Seri', 'Draw');
  $('endReason').textContent = endReason();
  const rows = [[L('Pagoda tersisa', 'Pagodas left'), E.towers(me), E.towers(foe)], [L('Sisa nyawa pagoda', 'Pagoda health left'), Math.ceil(E.hpSum(me)), Math.ceil(E.hpSum(foe))], [L('Penjaga dipasang', 'Defenders placed'), me.stats.placed, foe.stats.placed], [L('Kiriman pasukan', 'Troops sent'), me.stats.sent, foe.stats.sent], [L('Musuh dikalahkan', 'Enemies defeated'), me.stats.kills, foe.stats.kills], [L('Beras terkumpul', 'Rice gathered'), me.stats.earned, foe.stats.earned]];
  const foeName = pvpNames ? pvpNames[1 - ME] : L('Lawan', 'Enemy');
  $('endStats').innerHTML = `<span></span><b class="muted">${L('Anda', 'You')}</b><b class="muted">${esc(foeName)}</b>` + rows.map((r) => `<span>${r[0]}</span><b>${r[1]}</b><b>${r[2]}</b>`).join('') + `<span class="muted">${L('Lama laga', 'Match time')}</span><b>${fmt(G.t)}</b><b></b>`;
  const host = pvpOn && NET.isHost();
  $('againBtn').style.display = !pvpOn || host ? '' : 'none'; $('menuBtn').textContent = pvpOn ? L('Ke lobby', 'To lobby') : 'Menu';
  $('endWait').style.display = pvpOn && !host ? 'block' : 'none';
  show('end', true); $('hint').style.display = 'none'; sfx(w === ME ? 'win' : w === 1 - ME ? 'lose' : 'gong');
}

// ---------- gambar kecil untuk kartu (dari model 3D yang sama) ----------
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
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(256, 256, false);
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

// ---------- PvP 1 lawan 1 online ----------
let pendingBegin = null;
function pvpBegin(g, side, names, resync) {
  if (resync && G && pvpOn) { G = g; return; } // salinan keadaan dari host: tampilan tetap
  if (!ready) { pendingBegin = [g, side, names]; return; } // tokoh 3D masih dimuat
  pvpOn = true; pvpRes = null; pvpNames = names; ME = side; G = g; seedFx = G.seed; mode = 'pvp';
  resetScene(); renderTexts(); show('pvp', false);
}
const NET = initPvp({
  showMenu: () => { show('pvp', false); show('start', true); },
  showOverlay: (id, on) => { show(id, on); if (id === 'pvp' && on) show('start', false); },
  toast: (m) => toast(m, 2.2),
  begin: pvpBegin,
  executed: (cmd, r) => { if (!r.ok) toast(trErr(r.err)); },
  finish: (res) => { pvpRes = res; setTimeout(() => { if (G && pvpOn) showEnd(); }, G && G.phase === 'end' ? 1600 : 200); },
  leaveMatch: () => { if (pvpOn) { pvpOn = false; G = null; pvpRes = null; show('end', false); show('pause', false); $('hint').style.display = 'none'; $('net').style.display = 'none'; renderTexts(); } },
});
$('pvpBtn').addEventListener('click', () => { show('start', false); NET.open(); });
// tautan undangan (?room=KODE) atau halaman dimuat ulang saat di room PvP: langsung ke room (paralel dengan memuat tokoh 3D)
{ let savedRoom = null; try { savedRoom = JSON.parse(localStorage.getItem('mwg_bs_room') || 'null'); } catch (e) { /* abaikan */ }
  if (Q.get('room')) NET.open(Q.get('room').toUpperCase()); else if (savedRoom) NET.open(); }

// ---------- muat ----------
renderTexts(); applyQuality();
Promise.all(NAMES.map(load)).then((list) => {
  GL = {}; list.forEach((gl, i) => { GL[NAMES[i]] = groupsOf(gl); });
  VIEWS = [new BoardView(0), new BoardView(1)];
  const TH = makeThumbs(); for (const c of E.CARDS) if (TH[c]) cardBtns[c].querySelector('img').src = TH[c];
  ready = true; renderTexts(); layout();
  if (pendingBegin) { const pb = pendingBegin; pendingBegin = null; pvpBegin(...pb); }
  if (Q.get('mulai')) startGame(Q.get('mulai'));
}).catch((e) => { $('loadMsg').textContent = L('Gagal memuat tokoh 3D: ', 'Could not load 3D characters: ') + e.message; });

// ---------- putaran utama ----------
const clock = new THREE.Clock(); let frames = 0, acc = 0, loopOn = true;
const fpsEl = $('fps'); if (Q.get('fps')) fpsEl.style.display = 'block';
function frame(dt) {
  if (!G || !ready) return;
  if (!pvpOn && !paused && G.phase !== 'end') E.tick(G, dt); // PvP: langkah dijalankan NET.frame di loop()
  handleEvents(); updateSplit(dt);
  const vdt = paused ? 0 : dt; for (const V of VIEWS) V.draw(vdt);
  for (let i = FLOATS.length - 1; i >= 0; i--) {
    const f = FLOATS[i]; f.t += vdt; if (f.t > 1.1) { f.el.remove(); FLOATS.splice(i, 1); continue; }
    const [x, y, ok] = f.view.toScreen(v3.copy(f.p).setY(f.p.y + f.t * 0.9)); f.el.style.display = ok ? 'block' : 'none'; f.el.style.left = x + 'px'; f.el.style.top = y + 'px'; f.el.style.opacity = String(1 - Math.max(0, f.t - 0.6) / 0.5);
  }
  hudT -= dt; if (hudT <= 0) { hudT = 0.1; updateHud(); updateHint(); }
  updateLaneLabels();
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').style.display = 'none'; }
  renderer.setViewport(0, 0, innerWidth, innerHeight); renderer.setClearColor('#12131a'); renderer.clear();
  for (const V of VIEWS) V.render(); renderer.setViewport(0, 0, innerWidth, innerHeight);
  if (endAt && performance.now() > endAt && !$('end').classList.contains('show')) showEnd();
}
let ambT = 0;
function ambience(dt) { // 2× per detik: layar tetap menyala dan musik mengikuti keadaan laga
  ambT -= dt; if (ambT > 0) return; ambT = 0.5; const live = !!G && G.phase !== 'end' && (pvpOn || !paused);
  keepAwake(live || (pvpOn && !!G)); music(live ? 'taiko' : null, !!G && G.phase === 'sd');
}
document.querySelectorAll('[data-snd]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.snd; setSound(k, !soundPref()[k]); renderTexts(); }));
function loop() {
  if (!loopOn) return;
  const dt = Math.min(0.05, clock.getDelta()); if (NET.active()) NET.frame(dt); frame(dt); ambience(dt);
  frames++; acc += dt; if (acc >= 0.5) { fpsEl.textContent = `${Math.round(frames / acc)} fps`; frames = 0; acc = 0; }
  requestAnimationFrame(loop);
}
loop();
window.__bs = { E, get G() { return G; }, get ME() { return ME; }, net: () => NET, start: startGame, stop: () => { loopOn = false; }, frame: (dt = 1 / 60, n = 1) => { for (let k = 0; k < n; k++) frame(dt); }, ready: () => ready, renderer, views: () => VIEWS, setSel, sel: () => sel, layout };

// ---------- khusus halaman uji: penghitung fps ----------
{ const el = document.createElement('div'); el.id = 'fps'; document.body.appendChild(el); let n = 0, t0 = performance.now(), last = t0, hist = [], worst = 1e9, live = 0;
  const f = (t) => { n++; if (t - t0 >= 1000) { const v = Math.round(n * 1000 / (t - t0)); n = 0; t0 = t; if (G && !paused && G.phase !== 'end' && !document.hidden) { live++; if (live > 3) { hist.push(v); worst = Math.min(worst, v); } } const avg = hist.length ? Math.round(hist.reduce((a, b) => a + b, 0) / hist.length) : '–'; el.textContent = `${NEW ? 'BARU' : 'LAMA'} · ${quality} · fps ${v} · rata ${avg} · terendah ${hist.length ? worst : '–'}`; } requestAnimationFrame(f); }; requestAnimationFrame(f); document.addEventListener('visibilitychange', () => { n = 0; t0 = performance.now(); live = 0; }); }
