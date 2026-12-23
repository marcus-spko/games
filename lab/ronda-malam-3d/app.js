// Uji gambar Ronda Malam: cahaya desa sudah dihitung Blender dan "dipanggang" ke gambar, HP tinggal menampilkannya.
import * as THREE from 'three';
import { GLTFLoader } from '../diorama-3d/vendor/GLTFLoader.js';
const $ = (i) => document.getElementById(i), Q = new URLSearchParams(location.search);
const R = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!Q.get('uji') });
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, 0.1, 260); S.background = new THREE.Color('#0a1230');
const V = (x, y, z = 0) => new THREE.Vector3(x, z, -y); // koordinat Blender → three
let seed = 5; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const tex = async (u) => { const t = await new THREE.TextureLoader().loadAsync(u); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t; };
const glowTex = (a, b) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, a); g.addColorStop(0.18, b); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const sprite = (map, p, s, o = 1, add = true) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, opacity: o, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.position.copy(p); m.scale.setScalar(s); S.add(m); return m; };

// langit: gradasi, bintang, bulan, gunung
{ const g = new THREE.SphereGeometry(200, 24, 16), p = g.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color('#4b4a86'), B = new THREE.Color('#1c2c68'), C = new THREE.Color('#070c24'), q = new THREE.Color(); for (let i = 0; i < p.count; i++) { const h = Math.max(0, p.getY(i) / 200); q.copy(h < 0.25 ? A : B).lerp(h < 0.25 ? B : C, h < 0.25 ? h / 0.25 : Math.min(1, (h - 0.25) / 0.45)); c.set([q.r, q.g, q.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); S.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false })));
  const st = []; for (let i = 0; i < 420; i++) { const a = rnd() * 6.283, h = 0.08 + rnd() * 0.85, r = 180; st.push(Math.cos(a) * r * Math.sqrt(1 - h * h), h * r, Math.sin(a) * r * Math.sqrt(1 - h * h)); } S.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(st, 3)), new THREE.PointsMaterial({ color: '#dfe8ff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.85 })));
  const mt = (pts, y, col) => { const s = new THREE.Shape(); s.moveTo(-160, -6); pts.forEach(([x, z]) => s.lineTo(x, z)); s.lineTo(160, -6); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: col })); m.position.copy(V(0, y, 0)); S.add(m); };
  mt([[-160, 8], [-70, 10], [-42, 18], [-24, 33], [-17, 36], [-13, 35], [-9, 36], [8, 19], [34, 11], [60, 15], [160, 8]], 120, '#33437e'); mt([[-160, 6], [-60, 9], [-34, 7], [-8, 9], [18, 7], [36, 12], [56, 8], [160, 6]], 90, '#1d2a58'); mt([[-160, 5], [-50, 5.5], [-30, 7], [-20, 5.6], [0, 6.6], [16, 5.4], [30, 7.2], [160, 5]], 50, '#101c38'); }
const MOON = V(27, 110, 52); sprite(glowTex('rgba(200,215,255,.9)', 'rgba(130,155,230,.28)'), MOON, 62, 0.8); { const m = new THREE.Mesh(new THREE.SphereGeometry(4.6, 32, 20), new THREE.MeshBasicMaterial({ color: '#fff3d6' })); m.position.copy(MOON); S.add(m); }
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0c1a1c' })); m.position.y = -0.25; S.add(m); }

// cahaya untuk tokoh (desa tidak perlu cahaya lagi)
S.add(new THREE.HemisphereLight('#8ea6ff', '#9a6a40', 1.8)); const moon = new THREE.DirectionalLight('#b9ccff', 1.5); moon.position.set(8, 14, 10); S.add(moon); const warm = new THREE.DirectionalLight('#ffb673', 2.3); warm.position.set(-9, 5, 7); S.add(warm);
const load = (u) => new GLTFLoader().loadAsync(u);
const [desa, warga, tT, tB, tW, LAMP] = await Promise.all([load('desa.glb'), load('warga.glb'), tex('tanah.jpg'), tex('bangunan.jpg'), tex('warga.jpg'), fetch('lampu.json').then((r) => r.json())]).catch((e) => { $('load').textContent = 'Gagal memuat: ' + e.message; throw e; });
desa.scene.traverse((o) => { if (!o.isMesh) return; const n = o.name; o.frustumCulled = false; o.material = n.startsWith('tanaman') ? new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ map: n.startsWith('tanah') ? tT : tB }); }); S.add(desa.scene);
const WM = new THREE.MeshLambertMaterial({ map: tW });
WM.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.6); outgoingLight += fr * vec3(0.32, 0.42, 0.85) * 0.34;\n#include <opaque_fragment>'); };
const shT = glowTex('rgba(4,6,16,.85)', 'rgba(4,6,16,.55)'); const SRC = {}; for (const o of warga.scene.children) SRC[o.name] = o;
function tokoh(n, x, y, face, sc) { const g = new THREE.Group(), b = new THREE.Group(), q = SRC[n].clone(); q.traverse((o) => { if (o.isMesh) o.material = WM; }); b.add(q); g.add(b); /* q menyimpan letak & skala dari berkas yang dipadatkan */ const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.95).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false })); sh.position.y = 0.05; g.add(sh); g.scale.setScalar(sc); g.position.copy(V(x, y)); g.rotation.y = face; S.add(g); return { g, b, sh, ph: rnd() * 6, hop: 0 }; }
const T = { darto: tokoh('darto', -0.2, 2.9, 3.0, 1.2), sari: tokoh('sari', -3.4, 3.2, 2.6, 1.2), wulan: tokoh('wulan', 3.9, 2.9, -2.7, 1.2), t1: tokoh('tuyul', 0, 13, 0, 1.25), t2: tokoh('tuyul', -6, 9, 0, 1.25), t3: tokoh('tuyul', 6, 9, 0, 1.25) };
const gl = glowTex('rgba(255,236,190,1)', 'rgba(255,150,50,.42)'); const GL = LAMP.map(([x, y, z, s]) => ({ m: sprite(gl, new THREE.Vector3(x, y, z), s * 2.3, 0.62), s: s * 2.3, p: rnd() * 9 }));
const fl = { n: 46, a: [] }; { const p = []; for (let i = 0; i < fl.n; i++) { fl.a.push([(rnd() - 0.5) * 20, 0.4 + rnd() * 1.8, 5 - rnd() * 18, rnd() * 9]); p.push(0, 0, 0); } fl.m = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), new THREE.PointsMaterial({ map: glowTex('rgba(240,255,170,1)', 'rgba(190,255,90,.5)'), size: 0.3, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fl.m.frustumCulled = false; S.add(fl.m); }
const mist = glowTex('rgba(120,140,210,.35)', 'rgba(110,130,200,.22)'); const MI = [[-9, 15], [3, 17], [10, 13], [-3, 21], [8, 22]].map(([x, y]) => ({ m: sprite(mist, V(x, y, 0.9), 11, 0.5, false), x })); MI.forEach((q) => q.m.scale.set(14, 4.2, 1));

// ---------- kamera ----------
let mode = 'main', ft = 0; const K = { main: [V(0, -13.2, 16.5), V(0, 2.7, 0), 51.3], dekat: [V(0.4, -5.2, 8.2), V(0, 4.0, 0.3), 50] };
const FILM = [ // [detik, posisi, arah, sudut pandang]
  [0, V(5, -14, 5.5), V(24, 100, 46), 40], [3, V(2.6, -15, 7.6), V(6, 60, 12), 46], [6, V(-1.2, -13.6, 5.2), V(0, 3, .6), 50], [6.01, V(0.35, 7.6, 0.75), V(0, 11.6, 0.95), 46], [9.4, V(-0.25, 4.9, 0.7), V(0, 8.2, 0.85), 46], [9.41, V(-0.6, -11.4, 1.2), V(0, -6, 1.15), 47], [14, V(0.25, -10.4, 1.35), V(0, -5.8, 1.3), 44], [18, V(0, -11.8, 2.0), V(0, -4.4, 2.75), 50]];
const CAPS = [[0.5, 2.9, 'Setiap malam, desa ini tidur nyenyak.'], [3.3, 5.8, 'Lumbungnya penuh. Terlalu penuh.'], [6.5, 9.2, 'Ada yang datang mencari beras.'], [9.9, 13.6, 'Tiga mantan atlet belum mau pensiun.']];
function filmCam(t) { let i = 0; while (i < FILM.length - 2 && t > FILM[i + 1][0]) i++; const a = FILM[i], b = FILM[i + 1]; let k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))); k = k * k * (3 - 2 * k); cam.position.lerpVectors(a[1], b[1], k); cam.lookAt(new THREE.Vector3().lerpVectors(a[2], b[2], k)); setFov(a[3] + (b[3] - a[3]) * k, true); }
function setFov(f, film) { const as = innerWidth / innerHeight; cam.aspect = as; cam.fov = film ? (as < 1 ? Math.min(78, f * 1.28) : f) : as < 0.5625 ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * 0.5625 / as) * 180 / Math.PI : f; cam.updateProjectionMatrix(); }
function size() { R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(innerWidth, innerHeight, false); } addEventListener('resize', size); size();
function setMode(m) { mode = m; ft = 0; document.body.classList.toggle('film', m === 'film'); document.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === m)); $('ttl').style.opacity = 0; $('cap').style.opacity = 0; }
document.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.m))); $('c').addEventListener('click', () => { if (mode === 'film') setMode('main'); });

// ---------- gerak ----------
const at = (o, x, y, face, hop, t, amp = 0.16) => { o.g.position.copy(V(x, y)); if (face !== null) o.g.rotation.y = face; const p = t * hop + o.ph, h = Math.abs(Math.sin(p)); o.b.position.y = hop ? h * amp : 0; const q = hop ? 0.94 + h * 0.1 : 1 + Math.sin(t * 2.1 + o.ph) * 0.012; o.b.scale.set(2 - q, q, 2 - q); o.b.rotation.z = hop ? Math.sin(p) * 0.07 : 0; o.sh.material.opacity = 1 - h * 0.35 * (hop ? 1 : 0); };
function step(t) {
  if (mode === 'film') {
    if (ft < 9.41) { at(T.t1, Math.sin(t * 3) * 0.12, 11.4 - Math.max(0, ft - 6) * 1.15, 0, 11, t); at(T.t2, -0.95, 12.6 - Math.max(0, ft - 6) * 1.15, 0.1, 10, t); at(T.t3, 0.95, 13.2 - Math.max(0, ft - 6) * 1.2, -0.1, 12, t); at(T.darto, 0, -20, 0, 0, t); at(T.sari, 0, -21, 0, 0, t); at(T.wulan, 0, -22, 0, 0, t); }
    else { const k = Math.min(1, (ft - 9.41) / 0.9), e = 1 - (1 - k) ** 3; at(T.darto, 0, -6.4 + (1 - e) * 1.6, 0, k < 1 ? 9 : 0, t); at(T.sari, -1.05 - (1 - e) * 2.5, -6.1, 0.12, k < 1 ? 12 : 0, t); at(T.wulan, 1.05 + (1 - e) * 2, -6.1, -0.12, k < 1 ? 7 : 0, t); at(T.t1, 2.0, -3.6, -0.5, 0, t); at(T.t2, 0, 30, 0, 0, t); at(T.t3, 0, 31, 0, 0, t); }
    filmCam(ft); let c = ''; for (const [a, b, s] of CAPS) if (ft >= a && ft <= b) c = s; if (c) $('cap').textContent = c; $('cap').style.opacity = c ? 1 : 0; $('ttl').style.opacity = ft > 14.4 ? 1 : 0; if (ft > 19.5) setMode('main'); return;
  }
  // kamera main: tuyul berjalan ke lumbung, dihadang, lalu kabur
  const lane = (o, x0, y0, x1, y1, off, sp, g, home) => { const c = ((t * sp + off) % 2 + 2) % 2, k = c < 1 ? c : 2 - c, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; at(o, x, y, Math.atan2((x1 - x0) * (c < 1 ? 1 : -1), (y0 - y1) * (c < 1 ? 1 : -1)), c < 1 ? 9 : 14, t); const near = c > 0.7 && c < 1.25; at(g, home[0] + (x - home[0]) * (near ? 0.35 : 0), home[1] + (y - home[1]) * (near ? 0.35 : 0), Math.atan2(x - home[0], -(y - home[1])), near ? 11 : 0, t, 0.1); };
  lane(T.t1, 0.1, 13.2, 0, 4.9, 0, 0.16, T.darto, [-0.1, 2.9]); lane(T.t2, -7.7, 11.8, -3.9, 4.4, 0.7, 0.2, T.sari, [-2.7, 2.1]); lane(T.t3, 7.7, 11.8, 4.2, 5.0, 1.3, 0.14, T.wulan, [2.7, 2.1]);
  const c = K[mode]; cam.position.copy(c[0]); cam.position.x += Math.sin(t * 0.25) * 0.25; cam.lookAt(c[1]); setFov(c[2]);
}
function anim(t) { for (const q of GL) { const f = 1 + Math.sin(t * 11 + q.p) * 0.05 + Math.sin(t * 7.3 + q.p * 2) * 0.06; q.m.scale.setScalar(q.s * f); q.m.material.opacity = 0.52 + f * 0.1; } const p = fl.m.geometry.attributes.position; fl.a.forEach((a, i) => p.setXYZ(i, a[0] + Math.sin(t * 0.5 + a[3]) * 0.9, a[1] + Math.sin(t * 0.9 + a[3] * 2) * 0.35, a[2] + Math.cos(t * 0.43 + a[3]) * 0.9)); p.needsUpdate = true; MI.forEach((q, i) => { q.m.position.x = q.x + Math.sin(t * 0.08 + i) * 2; }); }
let last = 0, time = 0, n = 0, t0 = performance.now(), hist = [], stop = false, warmup = 0;
function frame(dt) { time += dt; if (mode === 'film') ft += dt; step(time); anim(time); R.render(S, cam); }
function loop(now) { if (stop) return; const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; frame(dt); n++; if (now - t0 >= 1000) { const v = Math.round(n * 1000 / (now - t0)); n = 0; t0 = now; if (!document.hidden && ++warmup > 3) hist.push(v); $('fps').textContent = `fps ${v} · rata ${hist.length ? Math.round(hist.reduce((a, b) => a + b, 0) / hist.length) : '–'} · terendah ${hist.length ? Math.min(...hist) : '–'}`; } requestAnimationFrame(loop); }
document.addEventListener('visibilitychange', () => { warmup = 0; n = 0; t0 = performance.now(); });
$('load').remove(); if (Q.get('film')) setMode('film'); requestAnimationFrame(loop);
window.__rm3 = { stop: () => { stop = true; }, frame, setMode, seek: (t) => { ft = t; frame(0); }, R, S, cam };
