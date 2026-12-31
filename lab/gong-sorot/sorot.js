// Sorot cahaya lentera: berkas tiruan dari beberapa lembar tembus pandang, bukan hitungan cahaya sungguhan.
// Batas mainnya tidak berubah: lembarnya memakai jarak yang sama dengan cahaya di lantai (susup.js sinar), jadi berhenti di dinding dan peti.
import * as T from 'three';
const N = 14, DATAR = [0.04, 0.36, 0.72], TEGAK = [-0.52, 0, 0.52], DEBU = 34, TERANG = 0.36; // ruas tiap lembar · tinggi ujung lembar datar (m) · arah lembar tegak (bagian dari setengah sudut) · butir debu
// Di tepi segitiga nilai antar titik bisa sedikit lewat batas. Tanpa clamp, pow() memberi angka rusak yang disebarkan efek pendar menjadi kotak hitam.
const DERAU = 'float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }';
const bahan = (frag, vert, uniforms) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms, vertexShader: vert, fragmentShader: frag });
// s = samping (-1..1), j = jauh dari lentera (0..1), u = 0 di pangkal, 1 di ujung sinar (dinding)
const V_L = 'attribute vec3 q; attribute vec3 nr; varying vec3 vq; varying vec3 vw; varying float vh; void main(){ vq = q; vw = position; vec3 e = normalize(cameraPosition - position); vh = smoothstep(.04, .42, abs(dot(normalize(nr), e))); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }';
const F_L = `varying vec3 vq; varying vec3 vw; varying float vh; uniform float uT, uK, uC; ${DERAU} void main(){ float s = max(0., 1. - vq.x * vq.x), j = clamp(vq.y, 0., 1.); s *= s; float a = s * pow(max(1. - j, 1e-4), 1.15) * smoothstep(0., .05, j) * (1. - smoothstep(.80, 1., vq.z)); a *= .62 + .76 * ns(vec2(vw.x * 1.5 - uT * .22, vw.z * 1.5 + vw.y * 2.2 + uT * .13)); gl_FragColor = vec4(mix(vec3(1., .63, .27), vec3(1., .22, .10), uC) * clamp(a * vh * uK, 0., 4.), 1.); }`;
const V_D = 'attribute float b; varying float vb; uniform float uS; void main(){ vb = b; vec4 p = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = clamp(uS * .021 / -p.z, 1.5, 9.); }';
const F_D = 'varying float vb; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .80, .50) * vb * (1. - smoothstep(.15, 1., d)), 1.); }';

export class Berkas { // satu untuk tiap lentera penjaga
  constructor(S0, sinar, { sudut, jangkau, terang = TERANG }) {
    this.tr = terang;
    this.S0 = S0; this.sinar = sinar; this.sd = sudut; this.jk = jangkau; const L = DATAR.length + TEGAK.length, V = L * (N + 1) * 2, g = new T.BufferGeometry(), I = [];
    for (const [n, k] of [['position', 3], ['q', 3], ['nr', 3]]) g.setAttribute(n, new T.BufferAttribute(new Float32Array(V * k), k));
    for (let l = 0; l < L; l++) for (let i = 0; i < N; i++) { const a = (l * (N + 1) + i) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(I);
    this.m = new T.Mesh(g, bahan(F_L, V_L, { uT: { value: 0 }, uK: { value: terang }, uC: { value: 0 } })); const d = new T.BufferGeometry(); d.setAttribute('position', new T.BufferAttribute(new Float32Array(DEBU * 3), 3)); d.setAttribute('b', new T.BufferAttribute(new Float32Array(DEBU), 1)); this.d = new T.Points(d, bahan(F_D, V_D, { uS: { value: 900 } }));
    for (const o of [this.m, this.d]) { o.frustumCulled = false; o.renderOrder = 5; S0.add(o); } this.butir = Array.from({ length: DEBU }, () => ({ x: 0, y: 0, z: 0, u: 9, l: 0, vx: 0, vy: 0, vz: 0, f: Math.random() * 6.28 }));
  }
  tik(p, L, t, dt, tinggiLayar) { // p = penjaga {x, z, a, curiga}, L = letak lentera di tangan
    const P = this.m.geometry.attributes.position.array, Q = this.m.geometry.attributes.q.array, R = this.m.geometry.attributes.nr.array; let k = 0; const taruh = (x, y, z, s, j, u, nx, ny, nz) => { P[k] = x; P[k + 1] = y; P[k + 2] = z; Q[k] = s; Q[k + 1] = j; Q[k + 2] = u; R[k] = nx; R[k + 1] = ny; R[k + 2] = nz; k += 3; };
    const r = Array.from({ length: N + 1 }, (_, i) => this.sinar(p.x, p.z, p.a + (i / N * 2 - 1) * this.sd)); this.r = r;
    for (const h of DATAR) for (let i = 0; i <= N; i++) { const s = i / N * 2 - 1, a = p.a + s * this.sd, sx = Math.sin(a), cz = Math.cos(a), q = r[i]; taruh(L.x + sx * 0.06, L.y, L.z + cz * 0.06, s, 0.014, 0, 0, 1, 0); taruh(p.x + sx * q, h, p.z + cz * q, s, q / this.jk, q / this.jk > 0.985 ? 0.8 : 1, 0, 1, 0); }
    for (const w of TEGAK) { const a = p.a + w * this.sd, sx = Math.sin(a), cz = Math.cos(a), i = (w + 1) / 2 * N, q = r[Math.round(i)]; for (let n = 0; n <= N; n++) { const s = n / N * 2 - 1, y = 0.52 + s * 0.50; taruh(L.x + sx * 0.06, L.y + s * 0.03, L.z + cz * 0.06, s, 0.014, 0, cz, 0, -sx); taruh(p.x + sx * q, y, p.z + cz * q, s, q / this.jk, q / this.jk > 0.985 ? 0.8 : 1, cz, 0, -sx); } }
    for (const n of ['position', 'q', 'nr']) this.m.geometry.attributes[n].needsUpdate = true; const U = this.m.material.uniforms; U.uT.value = t; U.uC.value = p.curiga; U.uK.value = this.tr * (1 + 0.05 * Math.sin(t * 9 + p.x) + 0.03 * Math.sin(t * 23));
    const D = this.d.geometry.attributes.position.array, W = this.d.geometry.attributes.b.array; this.butir.forEach((b, i) => { if ((b.u += dt) > b.l) { const s = Math.random() * 1.7 - 0.85, a = p.a + s * this.sd, q = Math.sqrt(Math.random()) * 0.92 * r[Math.round((s + 1) / 2 * N)]; b.x = p.x + Math.sin(a) * q; b.z = p.z + Math.cos(a) * q; b.y = 0.12 + Math.random() * 0.95; b.vx = (Math.random() - 0.5) * 0.14; b.vz = (Math.random() - 0.5) * 0.14; b.vy = 0.02 + Math.random() * 0.05; b.l = 2 + Math.random() * 3; b.u = 0; }
      b.x += (b.vx + Math.sin(t * 0.8 + b.f) * 0.05) * dt; b.y += b.vy * dt; b.z += b.vz * dt; const dx = b.x - p.x, dz = b.z - p.z, q = Math.hypot(dx, dz); let e = Math.atan2(dx, dz) - p.a; e = Math.atan2(Math.sin(e), Math.cos(e)) / this.sd; const m = r[Math.max(0, Math.min(N, Math.round((e + 1) / 2 * N)))], c = Math.abs(e) < 1 && q < m ? (1 - e * e) * (1 - q / this.jk) : 0; D[i * 3] = b.x; D[i * 3 + 1] = b.y; D[i * 3 + 2] = b.z; W[i] = c * 0.95 * Math.min(1, b.u / 0.5, (b.l - b.u) / 0.6) * (0.65 + 0.35 * Math.sin(t * 2.2 + b.f * 3)); });
    this.d.geometry.attributes.position.needsUpdate = this.d.geometry.attributes.b.needsUpdate = true; this.d.material.uniforms.uS.value = tinggiLayar;
  }
  tampak(v) { this.m.visible = this.d.visible = v; }
  buang() { for (const o of [this.m, this.d]) { this.S0.remove(o); o.geometry.dispose(); o.material.dispose(); } }
}
// kerucut diam di bawah lampu gantung atau obor (sel). Satu selubung; tepinya lembut karena memudar saat dilihat dari samping
const V_K = 'varying float vy; varying vec3 vn; varying vec3 ve; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vy = uv.y; vn = normalize(mat3(modelMatrix) * normal); ve = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }';
const F_K = `varying float vy; varying vec3 vn; varying vec3 ve; uniform float uT, uK; ${DERAU} void main(){ float f = abs(dot(normalize(vn), normalize(ve))); gl_FragColor = vec4(vec3(1., .66, .32) * pow(clamp(f, 1e-4, 1.), 2.2) * vy * vy * smoothstep(1., .90, vy) * (.8 + .4 * ns(vec2(vy * 3. + uT * .1, uT * .3))) * uK, 1.); }`.replace('smoothstep(1., .90, vy)', '(1. - smoothstep(.90, 1., vy))');
export class Kerucut {
  constructor(S0, [x, y, z]) { this.S0 = S0; const h = y - 0.03; this.m = new T.Mesh(new T.CylinderGeometry(0.10, 0.34 + h * 0.36, h, 22, 1, true), bahan(F_K, V_K, { uT: { value: 0 }, uK: { value: 0.30 } })); this.m.position.set(x, h / 2 + 0.03, z); this.m.renderOrder = 5; S0.add(this.m); }
  tik(t) { this.m.material.uniforms.uT.value = t + this.m.position.x; }
  tampak(v) { this.m.visible = v; }
  buang() { this.S0.remove(this.m); this.m.geometry.dispose(); this.m.material.dispose(); }
}
