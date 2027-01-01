// Dua transisi: kabut (waktu cerita melompat) dan lentera (ketahuan penjaga). Satu kanvas di atas adegan, kosong bila tidak dipakai.
// lukis(jenis, p, detik, { x, y, warna })  p: 0 = terbuka, 1 = tertutup penuh. x, y = titik pusat lentera (0 sampai 1).
// WARNA kabut mengikuti waktu yang dituju, supaya tidak tertukar dengan kabut pertarungan.
export const WARNA = { sore: [0.56, 0.45, 0.38], petang: [0.36, 0.32, 0.47], subuh: [0.47, 0.50, 0.57] };
export const LAMA = { kabut: [0.6, 0.7], lentera: [0.85, 0.55] }; // detik menutup, membuka
const halus = (t) => t * t * (3 - 2 * t);
// kemajuan 0-1 menjadi p. Lentera menutup: mengecil (60%), diam di Finn (22%), padam (18%)
export const rumus = (jenis, q, buka) => (jenis === 'kabut' ? (buka ? 1 - q : q) : buka ? (1 - q) ** 1.4 : q < 0.6 ? 0.78 * (1 - (1 - q / 0.6) ** 3) : q < 0.82 ? 0.78 : 0.78 + 0.22 * halus((q - 0.82) / 0.18));
export class Tirai {
  constructor(kanvas) {
    this.k = kanvas; this.g = null; let g; try { g = kanvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); } catch { return; } if (!g) return;
    const buat = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return o; }, p = this.p = g.createProgram();
    g.attachShader(p, buat(g.VERTEX_SHADER, '#version 300 es\nout vec2 v; void main(){ v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 0., 1.); }')); g.attachShader(p, buat(g.FRAGMENT_SHADER, RUPA)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return;
    this.u = Object.fromEntries(['uR', 'uP', 'uT', 'uC', 'uW', 'uJ'].map((n) => [n, g.getUniformLocation(p, n)])); g.bindVertexArray(g.createVertexArray()); this.g = g;
  }
  siap() { return !!this.g && !this.g.isContextLost(); } // tidak siap = pemanggil memakai pudar hitam
  lukis(jenis, p, t, { x = 0.5, y = 0.5, warna = WARNA.petang } = {}) {
    const g = this.g, u = this.u; if (!this.siap()) return; if (p <= 0) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); return; } g.viewport(0, 0, this.k.width, this.k.height); g.useProgram(this.p);
    g.uniform2f(u.uR, this.k.width, this.k.height); g.uniform1f(u.uP, p); g.uniform1f(u.uT, t); g.uniform2f(u.uC, x, 1 - y); g.uniform3f(u.uW, ...warna); g.uniform1i(u.uJ, jenis === 'kabut' ? 1 : 2); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
const RUPA = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec2 uR, uC; uniform float uP, uT; uniform vec3 uW; uniform int uJ;
float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fb(vec2 p){ return ns(p) * .55 + ns(p * 2.1 + 7.) * .28 + ns(p * 4.3 + 3.) * .17; }
void main(){ float as = uR.x / uR.y; vec2 q = vec2((v.x - .5) * as, v.y); float a = 0.; vec3 c = vec3(0.);
 if (uJ == 1) { float n = fb(q * 2.1 + vec2(uT * .16, -uT * .05)), n2 = fb(q * 5.2 - vec2(uT * .22, uT * .06)), k = n * .68 + n2 * .32, r = length(vec2((v.x - .5) * 1.5, v.y - .52)); float t = smoothstep(0., .42, uP * 1.75 - .16 - (1. - r) * .78 - (k - .5) * 1.05 ); t = mix(t, 1., smoothstep(.86, 1., uP)); t *= smoothstep(0., .05, uP); c = uW * (.62 + .66 * k) * (1. - .22 * v.y); c *= 1. + (h1(v * 900. + uT) - .5) * .03; a = t; o = vec4(c * a, a); return; }
 vec2 d = vec2((v.x - uC.x) * as, v.y - uC.y); float far = length(vec2(max(uC.x, 1. - uC.x) * as, max(uC.y, 1. - uC.y))) + .12, kl = 1. + .030 * sin(uT * 11.) * ns(vec2(uT * 4., 2.)) , R = uP < .78 ? mix(far, .215, pow(uP / .78, .8)) : .215 * (1. - smoothstep(.80, 1., uP)); R *= kl; float r = length(d) + (ns(vec2(atan(d.y, d.x) * 2.5, uT * 1.6)) - .5) * .020; float gl = smoothstep(R - .045, R + .02, r), cn = exp(-pow((r - R + .02) / .055, 2.)) * smoothstep(.0, .25, uP) * smoothstep(.0, .06, R); float hg = (1. - gl) * smoothstep(.25, .75, uP) * .16; c = vec3(1., .56, .20) * cn * .42 * (1. - gl * .35) + vec3(1., .62, .28) * hg * (1. - r / max(R, .01)); a = max(gl, hg * .3); a = mix(a, 1., smoothstep(.97, 1., uP)); o = vec4(c + vec3(.016, .013, .020) * a, clamp(a, 0., 1.)); }`;
