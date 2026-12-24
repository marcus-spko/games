// Gaya gambar "Kota Sehat Senja": warna rata 2 tingkat, bayangan ungu, garis tepi gelap, cahaya mekar. Semua digambar langsung di HP.
import * as T from '../diorama-3d/vendor/three.module.min.js';
export { T };
T.ColorManagement.enabled = false;
export const RUANG = { // warna suasana; bisa dicampur untuk senja → malam
  senja: { terang: [1.00, 0.91, 0.83], teduh: [0.47, 0.41, 0.70], kabut: [0.93, 0.56, 0.56], atas: [0.20, 0.24, 0.52], tengah: [0.86, 0.42, 0.56], bawah: [1.0, 0.76, 0.50], malam: 0 },
  malam: { terang: [0.86, 0.83, 1.00], teduh: [0.34, 0.34, 0.70], kabut: [0.24, 0.26, 0.58], atas: [0.05, 0.07, 0.24], tengah: [0.16, 0.18, 0.50], bawah: [0.42, 0.34, 0.66], malam: 1 },
};
export const U = { uSun: { value: new T.Vector3(-0.50, 0.86, 0.42).normalize() }, uTerang: { value: new T.Vector3() }, uTeduh: { value: new T.Vector3() }, uKabut: { value: new T.Vector3() }, uAtas: { value: new T.Vector3() }, uTengah: { value: new T.Vector3() }, uBawah: { value: new T.Vector3() }, uMalam: { value: 0 }, uSM: { value: null }, uSD: { value: null }, uSMat: { value: new T.Matrix4() }, uT: { value: 0 }, uJauh: { value: 1 } };
export function suasana(a, b, t) { const m = (k) => a[k].map((v, i) => v + (b[k][i] - v) * t); for (const [u, k] of [['uTerang', 'terang'], ['uTeduh', 'teduh'], ['uKabut', 'kabut'], ['uAtas', 'atas'], ['uTengah', 'tengah'], ['uBawah', 'bawah']]) U[u].value.set(...m(k)); U.uMalam.value = a.malam + (b.malam - a.malam) * t; }
suasana(RUANG.senja, RUANG.malam, 0);
const VS = `attribute vec3 warna; attribute vec2 ex; varying vec3 vC; varying vec2 vE; varying vec3 vN; varying vec3 vP; varying vec4 vS; varying vec2 vU; uniform mat4 uSMat;
#ifdef PETA
varying vec2 vPeta;
#endif
void main(){ mat4 m = modelMatrix;
#ifdef USE_INSTANCING
m = modelMatrix * instanceMatrix;
#endif
vec4 w = m * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(m) * normal); vC = warna; vE = ex;
#ifdef USE_INSTANCING_COLOR
vC *= instanceColor;
#endif
#ifdef PETA
vPeta = uv;
#endif
vS = uSMat * w; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = `varying vec3 vC; varying vec2 vE; varying vec3 vN; varying vec3 vP; varying vec4 vS; uniform vec3 uSun, uTerang, uTeduh, uKabut; uniform sampler2D uSM, uSD; uniform float uMalam, uKilap, uJauh, uOrang; uniform vec4 uTint;
#ifdef PETA
varying vec2 vPeta; uniform sampler2D uPeta; uniform vec4 uGeser;
#endif
float sh(sampler2D m, vec2 p, float z){ return step(z, texture2D(m, p).r); }
void main(){ vec3 base = vC; float al = 1.;
#ifdef PETA
vec4 tx = texture2D(uPeta, vPeta * uGeser.xy + uGeser.zw, -.6); base *= tx.rgb; al = tx.a;
#endif
base = mix(base, uTint.rgb, uTint.a);
vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.); vec3 v = normalize(cameraPosition - vP); vec3 sn = normalize(uSun + vec3(.35, -.15, .75) * uOrang); float nl = dot(n, sn); vec3 s = vS.xyz / vS.w * .5 + .5; float t = 1.;
if (s.x > .001 && s.x < .999 && s.y > .001 && s.y < .999) { float z = s.z - .0016 - .0022 * (1. - max(nl, 0.)); vec2 e = vec2(1. / 3072.) * 1.15; t = (sh(uSM, s.xy, z) + sh(uSM, s.xy + e * vec2(-.95, -.35), z) + sh(uSM, s.xy + e * vec2(.95, .35), z) + sh(uSM, s.xy + e * vec2(-.35, .95), z) + sh(uSM, s.xy + e * vec2(.35, -.95), z) + sh(uSM, s.xy + e * vec2(.7, .7), z) + sh(uSM, s.xy - e * vec2(.7, .7), z)) / 7.; vec2 e2 = vec2(1. / 1536.); if (uOrang < .5) t = min(t, .25 * (sh(uSD, s.xy + e2 * vec2(.6, .25), z) + sh(uSD, s.xy - e2 * vec2(.6, .25), z) + sh(uSD, s.xy + e2 * vec2(-.25, .6), z) + sh(uSD, s.xy + e2 * vec2(.25, -.6), z))); }
float lit = smoothstep(.02, .12, nl) * t; vec3 c = base * mix(uTeduh, uTerang, lit); c *= 1. + uOrang * uMalam * .20 + .10 * n.y * (1. - lit) + .06 * smoothstep(.62, .70, nl) * lit;
vec3 h = normalize(uSun + v); float sp = smoothstep(.0, .06, pow(max(dot(n, h), 0.), 70.) - .55) * vE.y * lit; c += sp * .75; float rim = pow(1. - max(dot(n, v), 0.), 3.) * uKilap; c += rim * vec3(.75, .62, .85) * (.22 + .5 * uMalam);
c = mix(c, base * (1.12 + .25 * uMalam), vE.x); float d = length(cameraPosition - vP); c = mix(c, uKabut, uJauh * (1. - vE.x * .45) * smoothstep(17., 75., d) * .82);
#ifdef TEMBUS
gl_FragColor = vec4(c, al);
#else
gl_FragColor = vec4(c, .5 + .45 * dot(n, vec3(.37, .55, .75)));
#endif
}`;
const TETAP = { blending: T.CustomBlending, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, transparent: true, depthWrite: false };
export function bahan({ peta, tembus, kilap = 0, dua, orang = 0 } = {}) { const m = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { ...U, uKilap: { value: kilap }, uOrang: { value: orang }, uTint: { value: new T.Vector4(0, 0, 0, 0) }, uPeta: { value: peta || null }, uGeser: { value: new T.Vector4(1, 1, 0, 0) } }, defines: { ...(peta ? { PETA: 1 } : {}), ...(tembus ? { TEMBUS: 1 } : {}) }, side: dua ? T.DoubleSide : T.FrontSide, ...(tembus ? { ...TETAP, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor } : {}) }); return m; }
export const polos = bahan({ kilap: 0.35 });
export function cahaya(warna, kuat = 1, jari = 2) { // pendar lembut tambahan
  return new T.ShaderMaterial({ ...TETAP, blendSrc: T.OneFactor, blendDst: T.OneFactor, side: T.DoubleSide, uniforms: { uW: { value: new T.Color(warna) }, uK: { value: kuat }, uT: U.uT }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; mat4 m = modelViewMatrix;\n#ifdef USE_INSTANCING\nm = modelViewMatrix * instanceMatrix;\n#endif\ngl_Position = projectionMatrix * m * vec4(position, 1.); }', fragmentShader: `varying vec2 v; uniform vec3 uW; uniform float uK; void main(){ float d = max(0., 1. - length(v)); gl_FragColor = vec4(uW * uK * pow(d, ${jari.toFixed(1)}), 0.); }` }); }
// ---------- pembangun bentuk: banyak benda kecil dilebur menjadi satu supaya ringan ----------
const hx = (c) => typeof c === 'number' ? [(c >> 16) & 255, (c >> 8) & 255, c & 255] : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const campur = (a, b, t) => { a = hx(a); b = hx(b); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export class Bentuk {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; this.m = new T.Matrix4(); this.st = []; }
  dorong(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { this.st.push(this.m.clone()); this.m.multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s))); return this; }
  tarik() { this.m = this.st.pop(); return this; }
  tri(a, b, c, w, em = 0, gl = 0, na, nb, nc) { const P = [a, b, c].map((q) => new T.Vector3(...q).applyMatrix4(this.m)); let f = P[1].clone().sub(P[0]).cross(P[2].clone().sub(P[0])).normalize(); const NM = na && new T.Matrix3().getNormalMatrix(this.m), ns = na ? [na, nb, nc].map((q) => new T.Vector3(...q).applyMatrix3(NM).normalize()) : [f, f, f]; const k = hx(w); for (let i = 0; i < 3; i++) { this.p.push(P[i].x, P[i].y, P[i].z); this.n.push(ns[i].x, ns[i].y, ns[i].z); this.c.push(...k); this.e.push(em * 255, gl * 255); } }
  quad(a, b, c, d, w, em, gl) { this.tri(a, b, c, w, em, gl); this.tri(a, c, d, w, em, gl); return this; }
  // kotak: titik alas (x, y, z = tengah alas), ukuran w h d, sisi atas boleh mengecil (t), tepi dipotong (b)
  kotak(x, y, z, w, h, d, c, { t = 1, b = 0, em = 0, gl = 0, atas } = {}) { const X = w / 2, Z = d / 2, xt = X * t, zt = Z * (Array.isArray(t) ? 1 : t), y1 = y + h, q = (sx, sz, top) => [x + sx * (top ? xt : X), top ? y1 : y, z + sz * (top ? zt : Z)];
    if (!b) { const A = q(-1, 1), B = q(1, 1), C = q(1, -1), D = q(-1, -1), E = q(-1, 1, 1), F = q(1, 1, 1), G = q(1, -1, 1), H = q(-1, -1, 1); this.quad(A, B, F, E, c, em, gl); this.quad(B, C, G, F, c, em, gl); this.quad(C, D, H, G, c, em, gl); this.quad(D, A, E, H, c, em, gl); this.quad(E, F, G, H, atas || c, em, gl); return this; }
    const s = [[-1, 1], [1, 1], [1, -1], [-1, -1]], o = s.map(([a, k]) => [x + a * X, y, z + k * Z]), m = s.map(([a, k]) => [x + a * xt, y1 - b, z + k * zt]), i = s.map(([a, k]) => [x + a * (xt - b), y1, z + k * (zt - b)]); for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; this.quad(o[j], o[k], m[k], m[j], c, em, gl); this.quad(m[j], m[k], i[k], i[j], campur(atas || c, '#ffffff', 0.18), em, gl); } this.quad(i[0], i[1], i[2], i[3], atas || c, em, gl); return this; }
  silinder(x, y, z, r, h, c, { r2 = r, s = 14, em = 0, gl = 0, atas, halus = true, tutup = true } = {}) { const P = (i, R, Y) => { const a = i / s * 6.28318; return [x + Math.cos(a) * R, Y, z - Math.sin(a) * R]; }, N = (i) => { const a = i / s * 6.28318, l = (r - r2) / h; return [Math.cos(a), l, -Math.sin(a)]; }; for (let i = 0; i < s; i++) { const a = P(i, r, y), b = P(i + 1, r, y), d = P(i, r2, y + h), e = P(i + 1, r2, y + h); if (halus) { if (r > 0) this.tri(a, b, e, c, em, gl, N(i), N(i + 1), N(i + 1)); if (r2 > 0) this.tri(a, e, d, c, em, gl, N(i), N(i + 1), N(i)); } else this.quad(a, b, e, d, c, em, gl); if (tutup && r2 > 0) this.tri(d, e, [x, y + h, z], atas || c, em, gl); } return this; }
  bola(x, y, z, r, c, { s = 10, sy = 1, sz = 1, em = 0, gl = 0, gumpal = 0, bawah = true } = {}) { const R = (i, j) => { const a = i / s * 6.28318, b = j / (s / 2) * 3.14159, n = [Math.sin(b) * Math.cos(a), Math.cos(b), -Math.sin(b) * Math.sin(a)], k = 1 + gumpal * Math.sin(a * 3 + b * 5) * Math.sin(b); return [n, [x + n[0] * r * k, y + n[1] * r * sy * k, z + n[2] * r * sz * k]]; }; for (let i = 0; i < s; i++) for (let j = 0; j < s / 2; j++) { const [n0, a] = R(i, j), [n1, b] = R(i, j + 1), [n2, d] = R(i + 1, j + 1), [n3, e] = R(i + 1, j); if (j < s / 2 - 1) this.tri(a, b, d, c, em, gl, n0, n1, n2); if (j > 0) this.tri(a, d, e, c, em, gl, n0, n2, n3); } return this; }
  // atap pelana sepanjang x
  pelana(x, y, z, w, h, d, c, dinding) { const X = w / 2, Z = d / 2, a = [x - X, y, z + Z], b = [x + X, y, z + Z], e = [x + X, y, z - Z], f = [x - X, y, z - Z], p = [x - X, y + h, z], q = [x + X, y + h, z]; this.quad(a, b, q, p, c); this.quad(e, f, p, q, c); this.tri(b, e, q, dinding || c); this.tri(f, a, p, dinding || c); this.quad(f, e, b, a, c); return this; }
  limas(x, y, z, w, h, d, c, r = 0) { const X = w / 2, Z = d / 2, a = [x - X, y, z + Z], b = [x + X, y, z + Z], e = [x + X, y, z - Z], f = [x - X, y, z - Z], p = [x - r, y + h, z], q = [x + r, y + h, z]; if (r) { this.quad(a, b, q, p, c); this.quad(e, f, p, q, c); } else { this.tri(a, b, p, c); this.tri(e, f, p, c); } this.tri(b, e, q, c); this.tri(f, a, p, c); this.quad(f, e, b, a, c); return this; }
  // deret jendela pada sisi depan (z+) atau kanan/kiri
  jendela(x, y, z, w, h, k, b, { sisi = 0, nyala = 0.6, c1 = '#ffd98a', c0 = '#35406f', isi = 0.62, acak = Math.random, tinggi = 0.62 } = {}) { this.dorong(x, y, z, sisi); for (let i = 0; i < k; i++) for (let j = 0; j < b; j++) { const cw = w / k, ch = h / b, X = -w / 2 + cw * (i + 0.5), Y = ch * (j + 0.5), a = cw * isi / 2, d = ch * tinggi / 2, on = acak() < nyala; this.quad([X - a, Y - d, 0.006], [X + a, Y - d, 0.006], [X + a, Y + d, 0.006], [X - a, Y + d, 0.006], on ? c1 : c0, on ? 0.85 : 0, 0.3); } this.tarik(); return this; }
  palang(x, y, z, s, c = '#ff5b4d', em = 0.35, ry = 0) { this.dorong(x, y, z, ry); this.kotak(0, -s / 2, 0, s * 0.34, s, s * 0.16, c, { em }); this.kotak(0, -s * 0.17, 0, s, s * 0.34, s * 0.16, c, { em }); this.tarik(); return this; }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('warna', new T.Uint8BufferAttribute(this.c, 3, true)); g.setAttribute('ex', new T.Uint8BufferAttribute(this.e, 2, true)); return g; }
  jala(m = polos) { return new T.Mesh(this.geo(), m); }
}
export const datar = (g, w = '#ffffff', em = 0) => { const n = g.attributes.position.count, k = hx(w); g.setAttribute('warna', new T.Uint8BufferAttribute(Array.from({ length: n }, () => k).flat(), 3, true)); g.setAttribute('ex', new T.Uint8BufferAttribute(Array.from({ length: n }, () => [em * 255, 0]).flat(), 2, true)); return g; };
// ---------- panggung: bayangan, gambar utama, jendela sisipan, sentuhan akhir ----------
const QV = 'varying vec2 v; uniform vec4 uKotak; uniform vec3 uPutar; void main(){ v = uv; vec2 p = position.xy * uKotak.zw; p.x += p.y * uPutar.y; float c = cos(uPutar.x), s = sin(uPutar.x); p = vec2(p.x * c - p.y * s / uPutar.z, p.x * s * uPutar.z + p.y * c); gl_Position = vec4(p + uKotak.xy, 0., 1.); }';
const QF = `varying vec2 v; uniform sampler2D tC, tD; uniform vec2 uPx, uNF; uniform float uGaris, uMekar, uSisip, uAsp, uT, uRedup, uJenuh, uKunci; uniform vec3 uWarna;
float iz(vec2 p){ float d = texture2D(tD, p).r * 2. - 1.; return (uNF.y + uNF.x - d * (uNF.y - uNF.x)) / (2. * uNF.x * uNF.y); }
void main(){ vec2 p = v; float bd = 0.; if (uSisip > .5) { vec2 q = (v - .5) * vec2(uAsp, 1.); vec2 h = vec2(uAsp, 1.) * .5; vec2 k = abs(q) - h + .06; float r = length(max(k, 0.)) + min(max(k.x, k.y), 0.) - .06; if (r > 0.) discard; bd = smoothstep(-.028, -.022, r); }
vec4 c = texture2D(tC, p); vec2 q1 = uPx * .8; c.rgb += (c.rgb * 4. - texture2D(tC, p + vec2(q1.x, 0.)).rgb - texture2D(tC, p - vec2(q1.x, 0.)).rgb - texture2D(tC, p + vec2(0., q1.y)).rgb - texture2D(tC, p - vec2(0., q1.y)).rgb) * .055; c.rgb = clamp(c.rgb, 0., 1.); vec2 o = uPx * uGaris; float a = iz(p), l = iz(p - vec2(o.x, 0.)), r = iz(p + vec2(o.x, 0.)), b = iz(p - vec2(0., o.y)), t = iz(p + vec2(0., o.y));
float e = smoothstep(.008, .034, max(abs(l + r - 2. * a), abs(b + t - 2. * a)) / max(a, min(max(l, r), max(b, t)))); float n = max(abs(texture2D(tC, p - vec2(o.x, 0.)).a - texture2D(tC, p + vec2(o.x, 0.)).a), abs(texture2D(tC, p - vec2(0., o.y)).a - texture2D(tC, p + vec2(0., o.y)).a)); float z = 1. / a; e = max(e, smoothstep(.05, .22, n) * .8) * mix(1., .25, smoothstep(16., 60., z));
vec3 k = mix(c.rgb, c.rgb * vec3(.20, .13, .30) + vec3(.03, .015, .06), e); vec3 g = textureLod(tC, p, 3.).rgb * .4 + textureLod(tC, p + uPx * 6., 4.).rgb * .35 + textureLod(tC, p - uPx * 9., 5.).rgb * .25; k += max(g - .70, 0.) * uMekar; k = mix(vec3(dot(k, vec3(.3, .59, .11))), k, uJenuh); k = mix(k, k * k * (3. - 2. * k), .16);
vec2 q = v - .5; k *= 1. - dot(q, q) * .42 * (1. - uSisip); k *= uRedup; if (uSisip > .5) k = mix(k, uWarna, bd); gl_FragColor = vec4(k, uKunci > .5 ? max(step(uNF.y * .5, 1. / a) < .5 ? 1. : 0., e) : 1.); }`;
export class Panggung {
  constructor(cv) { const r = this.r = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }); r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = false; r.info.autoReset = false; this.s = new T.Scene(); this.kam = new T.PerspectiveCamera(30, 2, 0.5, 160); this.kam2 = new T.PerspectiveCamera(36, 1.3, 0.15, 160); [this.kam, this.kam2].forEach((k) => k.layers.enableAll());
    const L = 12.5, c = this.sun = new T.OrthographicCamera(-L, L, L * 0.8, -L * 0.8, 1, 60); c.position.copy(U.uSun.value).multiplyScalar(30); c.lookAt(0, 0, 0); c.updateMatrixWorld(); U.uSMat.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); const sm = (n) => { const t = new T.WebGLRenderTarget(n, n, { depthTexture: new T.DepthTexture(n, n, T.UnsignedIntType), generateMipmaps: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); return t; }; this.sm = sm(3072); this.sd = sm(1536); U.uSM.value = this.sm.depthTexture; U.uSD.value = this.sd.depthTexture; this.hitam = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }); this.kotor = true;
    const qm = () => new T.ShaderMaterial({ vertexShader: QV, fragmentShader: QF, depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tD: { value: null }, uPx: { value: new T.Vector2() }, uNF: { value: new T.Vector2() }, uGaris: { value: 1 }, uMekar: { value: 0.75 }, uSisip: { value: 0 }, uAsp: { value: 1 }, uT: U.uT, uRedup: { value: 1 }, uKunci: { value: 0 }, uJenuh: { value: 1.08 }, uWarna: { value: new T.Color('#eafff6') }, uKotak: { value: new T.Vector4(0, 0, 1, 1) }, uPutar: { value: new T.Vector3(0, 0, 1) } } }); this.q1 = new T.Mesh(new T.PlaneGeometry(2, 2), qm()); this.q2 = new T.Mesh(this.q1.geometry, qm()); this.q2.material.uniforms.uSisip.value = 1; this.q1.frustumCulled = this.q2.frustumCulled = false; this.qs = [this.q1, this.q2].map((q) => { const s = new T.Scene(); s.add(q); return s; }); this.qk = new T.Camera(); this.sisip = null; this.dpr = 1.5; }
  rt(w, h) { const t = new T.WebGLRenderTarget(w, h, { samples: 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType), generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }); return t; }
  ukuran(w, h, dpr) { this.w = w; this.h = h; this.dpr = dpr; const W = Math.round(w * dpr), H = Math.round(h * dpr); this.r.setPixelRatio(1); this.r.setSize(W, H, false); this.a?.dispose(); this.a = this.rt(W, H); this.b?.dispose(); const S = this.sw = Math.round(W * 0.40), V = this.sh = Math.round(H * 0.66); this.b = this.rt(S, V); this.kam.aspect = W / H; this.kam2.aspect = S / V; this.kam.updateProjectionMatrix(); this.kam2.updateProjectionMatrix(); for (const [q, t, k] of [[this.q1, this.a, this.kam], [this.q2, this.b, this.kam2]]) { const u = q.material.uniforms; u.tC.value = t.texture; u.tD.value = t.depthTexture; u.uPx.value.set(1 / t.width, 1 / t.height); u.uNF.value.set(k.near, k.far); u.uGaris.value = Math.max(0.75, dpr * 0.52); u.uAsp.value = t.width / t.height; } this.q2.material.uniforms.uPutar.value.z = W / H; }
  bayangan(t, lapis) { const r = this.r; this.sun.layers.set(lapis); this.s.overrideMaterial = this.hitam; r.setRenderTarget(t); r.clear(); r.render(this.s, this.sun); this.s.overrideMaterial = null; }
  gambar() { const r = this.r; r.info.reset(); if (this.kotor) { this.bayangan(this.sm, 1); this.kotor = false; } this.bayangan(this.sd, 2); r.setRenderTarget(this.a); r.clear(); r.render(this.s, this.kam); if (this.sisip) { r.setRenderTarget(this.b); r.clear(); r.render(this.s, this.kam2); } r.setRenderTarget(null); r.render(this.qs[0], this.qk); if (this.sisip) { const u = this.q2.material.uniforms, s = this.sisip; u.uKotak.value.set(s.x, s.y, 0.40 * s.k, 0.66 * s.k); u.uPutar.value.x = s.r; r.render(this.qs[1], this.qk); } }
  potret(scene, kam, w, h) { const t = this.rt(w, h), r = this.r, q = this.q1, u = q.material.uniforms, simpan = Object.fromEntries(Object.entries(u).map(([k, v]) => [k, v.value])); r.setRenderTarget(t); r.clear(); r.render(scene, kam); const o = new T.WebGLRenderTarget(w, h); u.tC.value = t.texture; u.tD.value = t.depthTexture; u.uPx.value = new T.Vector2(1 / w, 1 / h); u.uNF.value = new T.Vector2(kam.near, kam.far); u.uGaris.value = Math.max(1.1, w / 240); u.uKunci.value = 1; r.setRenderTarget(o); r.clear(); r.render(this.qs[0], this.qk); const d = new Uint8Array(w * h * 4); r.readRenderTargetPixels(o, 0, 0, w, h, d); for (const k in simpan) u[k].value = simpan[k]; t.dispose(); o.dispose(); r.setRenderTarget(null); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), I = x.createImageData(w, h); for (let y = 0; y < h; y++) I.data.set(d.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(I, 0, 0); return c; }
}
