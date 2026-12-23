#!/usr/bin/env python3
"""Membuat halaman uji lab/benteng-visual dari benteng-samurai/app.js (game asli tidak diubah).
Bila disetujui, tambalan di bawah dipindahkan ke game asli. ?lama=1 mematikan semua tambalan untuk perbandingan."""
import pathlib
R = pathlib.Path(__file__).resolve().parent.parent; OUT = R / 'lab/benteng-visual'; OUT.mkdir(exist_ok=True)
s = (R / 'benteng-samurai/app.js').read_text()
def r(a, b):
    global s; assert s.count(a) == 1, (a[:70], s.count(a)); s = s.replace(a, b)
r("import { mergeGeometries } from '../lab/", "import { mergeGeometries } from '../"); r("import { GLTFLoader } from '../lab/", "import { GLTFLoader } from '../")
r("'./engine.js'", "'../../benteng-samurai/engine.js'"); r("'./pvp.js'", "'../../benteng-samurai/pvp.js'"); r("'../js/i18n.js'", "'../../js/i18n.js'"); r("'../js/sfx.js'", "'../../js/sfx.js'"); r("`./models/${n}.glb`", "`../../benteng-samurai/models/${n}.glb`")
r("const Q = new URLSearchParams(location.search);", "const Q = new URLSearchParams(location.search); const NEW = Q.get('lama') !== '1';")
r("renderer.autoClear = false;", "renderer.autoClear = false; if (NEW) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.06; }")
r("new Uint8Array([70, 160, 255]), 3, 1", "new Uint8Array(NEW ? [140, 210, 255] : [70, 160, 255]), 3, 1")
r("const OUT = new THREE.MeshBasicMaterial({ color: '#1b0f14' });", """// bagian bawah benda sedikit lebih gelap (kesan menapak) + cahaya tepi hangat
if (NEW) TOON.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\\nvarying float vHy;').replace('#include <project_vertex>', '#include <project_vertex>\\nvec4 wq = vec4(transformed, 1.0);\\n#ifdef USE_INSTANCING\\nwq = instanceMatrix * wq;\\n#endif\\nvHy = (modelMatrix * wq).y;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\\nvarying float vHy;').replace('#include <opaque_fragment>', 'float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 3.0); outgoingLight *= mix(0.78, 1.0, smoothstep(-0.05, 0.6, vHy)); outgoingLight += fr * vec3(1.0, 0.72, 0.42) * 0.28 * smoothstep(0.2, 1.0, vHy);\\n#include <opaque_fragment>');
};
const OUT = new THREE.MeshBasicMaterial({ color: '#1b0f14' });""")
r("const HL = new THREE.HemisphereLight('#ffffff', '#6b7a55', 1.25);", "const HL = NEW ? new THREE.HemisphereLight('#d3dcff', '#9a7f58', 1.65) : new THREE.HemisphereLight('#ffffff', '#6b7a55', 1.25);")
r("SUN.layers.enableAll(); scene.add(SUN);", """SUN.layers.enableAll(); if (!NEW) scene.add(SUN);
// Matahari per papan. Letaknya tinggi supaya bayangan pendek (jatuh di petak sendiri), pudar, dan hanya mengenai tanah, tidak menimpa tokoh lain.
function sunFor(V) {
  const l = new THREE.DirectionalLight('#ffe0ae', 3.1), k = V.idx ? -1 : 1; l.position.set(-11 * k, 20, 3 + 7 * k); l.target.position.set(0, 0, 3); l.castShadow = true; l.shadow.mapSize.set(1024, 1024);
  const c = l.shadow.camera; c.left = -13; c.right = 13; c.top = 14; c.bottom = -14; c.near = 1; c.far = 50; l.shadow.bias = -0.001; l.shadow.normalBias = 0.06; l.shadow.radius = 4; l.shadow.intensity = 0.72; l.layers.set(V.layer); V.group.add(l, l.target);
}""")
r("const GRASS = grassTexture();", """function richTexture() { const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#dedede'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 70; i++) { const X = rnd() * N, Y = rnd() * N, q = 30 + rnd() * 70, d = rnd() < 0.5; for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (X + ox + q < 0 || X + ox - q > N || Y + oy + q < 0 || Y + oy - q > N) continue; const g = x.createRadialGradient(X + ox, Y + oy, 0, X + ox, Y + oy, q); g.addColorStop(0, d ? 'rgba(140,140,140,.28)' : 'rgba(255,255,240,.35)'); g.addColorStop(1, 'rgba(200,200,200,0)'); x.fillStyle = g; x.fillRect(X + ox - q, Y + oy - q, 2 * q, 2 * q); } }
  for (let i = 0; i < 7000; i++) { const v = 150 + Math.floor(rnd() * 105); x.strokeStyle = `rgba(${v},${v},${v - 14},.5)`; x.lineWidth = 1 + rnd(); const X = rnd() * N, Y = rnd() * N; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (rnd() - 0.5) * 6, Y - 4 - rnd() * 8); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; }
const GRASS = NEW ? richTexture() : grassTexture();""")
r("planarUV(mergeGeometries(parts, false), 0.45)", "planarUV(mergeGeometries(parts, false), NEW ? 0.16 : 0.45)")
r("'#2c4a2a', M(0, -0.75, 0)), 0.3);", "NEW ? '#4d7a34' : '#2c4a2a', M(0, NEW ? -0.18 : -0.75, 0)), NEW ? 0.09 : 0.3);")
r("const DECO_GEO = (() => {", "const LEAF = []; const DECO_GEO = (() => {")
r("if (pink) { // sakura: tiga gumpal bunga dua warna", "LEAF.push([x, z, s, pink]); if (pink) { // sakura: tiga gumpal bunga dua warna")
r("""    this.reset();
  }
  add(o)""", """    this.reset(); if (NEW) { sunFor(this); this.extra(); }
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
  add(o)""")
s += """
// ---------- khusus halaman uji: penghitung fps ----------
{ const el = document.createElement('div'); el.id = 'fps'; document.body.appendChild(el); let n = 0, t0 = performance.now(), last = t0, hist = [], worst = 1e9, live = 0;
  const f = (t) => { n++; if (t - t0 >= 1000) { const v = Math.round(n * 1000 / (t - t0)); n = 0; t0 = t; if (G && !paused && G.phase !== 'end' && !document.hidden) { live++; if (live > 3) { hist.push(v); worst = Math.min(worst, v); } } const avg = hist.length ? Math.round(hist.reduce((a, b) => a + b, 0) / hist.length) : '–'; el.textContent = `${NEW ? 'BARU' : 'LAMA'} · ${quality} · fps ${v} · rata ${avg} · terendah ${hist.length ? worst : '–'}`; } requestAnimationFrame(f); }; requestAnimationFrame(f); document.addEventListener('visibilitychange', () => { n = 0; t0 = performance.now(); live = 0; }); }
"""
(OUT / 'app.js').write_text('// DIBUAT OTOMATIS oleh tools/build_visual_lab.py. Jangan disunting langsung.\n' + s)
h = (R / 'benteng-samurai/index.html').read_text()
for a, b in [('"../lab/diorama-3d/', '"../diorama-3d/'), ('href="../manifest', 'href="../../manifest'), ('href="../icons/icon-192.png">\n<link rel="apple', 'href="../../icons/icon-192.png">\n<link rel="apple'), ('touch-icon" href="../icons', 'touch-icon" href="../../icons'), ('href="../css', 'href="../../css'), ('<a href="../" id="backLink">← MW Games</a>', '<a href="../../" id="backLink">← MW Games</a> · <a href="./">Gambar BARU</a> · <a href="./?lama=1">Gambar LAMA</a>')]:
    assert h.count(a) == 1, (a, h.count(a)); h = h.replace(a, b)
h = h.replace('</head>', '<style>#fps{position:fixed;left:50%;transform:translateX(-50%);bottom:2px;z-index:50;font:700 12px system-ui,sans-serif;color:#fff;background:#000a;padding:2px 8px;border-radius:8px;pointer-events:none;white-space:nowrap}</style></head>', 1)
(OUT / 'index.html').write_text(h); print('ok', len(s))
