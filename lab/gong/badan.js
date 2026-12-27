// Badan tokoh The Silent Gong: memutar tulang dari pose, menapakkan kaki ke lantai, dan menggerakkan wajah. Dipakai bersama oleh Buku Tokoh dan (mulai uji 6) game.
import * as T from 'three';
import { napas } from './gerak.js?v=1';
const V = (x, y, z) => new T.Vector3(x, y, z), e = new T.Euler(), q = new T.Quaternion(), v = V(0, 0, 0);
export class Badan {
  /** g: isi berkas GLB; bahan: material kulit; id: nama tokoh di tokoh.json */
  constructor(g, bahan, id) {
    this.id = id; this.akar = new T.Group(); this.isi = g; this.akar.add(g); this.t = {}; this.p = {}; this.tj = {}; this.laju = 12; this.sd = Math.random() * 9; this.udara = 0; this.wj = {}; this.kd = 0; this.kdN = 1 + Math.random() * 3; this.lr = [0, 0]; this.lrT = [0, 0]; this.lrN = 1;
    g.updateMatrixWorld(true); g.traverse((o) => { if (o.isBone) { const w = new T.Quaternion(); o.parent.getWorldQuaternion(w); this.t[o.name] = { o, q0: o.quaternion.clone(), qp: w, qi: w.clone().invert(), p0: o.position.clone(), w0: o.getWorldPosition(V(0, 0, 0)) }; } if (o.isMesh) { o.material = bahan; if (o.morphTargetDictionary) this.muka = o; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
    // titik sentuh lantai: [tulang, geseran dari pangkal tulang dalam sumbu tokoh, jari-jari]
    this.sentuh = []; const T_ = this.t, titik = (n, x, y, z, r) => { const b = T_[n]; if (!b) return; const w = new T.Quaternion(); b.o.getWorldQuaternion(w); this.sentuh.push([b.o, V(x, y, z).applyQuaternion(w.invert()), r]); };
    const sol = { kakiL: [], kakiR: [] }; // titik sol diambil dari bentuk sepatu tokoh itu sendiri: yang paling bawah saat kaki dimiringkan ke tujuh arah
    g.traverse((m) => { if (!m.isSkinnedMesh) return; const G = m.geometry.attributes, P = G.position; for (let i = 0; i < P.count; i++) { let k = 0; for (let j = 1; j < 4; j++) if (G.skinWeight.getComponent(i, j) > G.skinWeight.getComponent(i, k)) k = j; const n = m.skeleton.bones[G.skinIndex.getComponent(i, k)].name; if (!sol[n] || G.skinWeight.getComponent(i, k) < 0.7) continue; m.getVertexPosition(i, v); sol[n].push(v.applyMatrix4(m.matrixWorld).clone().sub(T_[n].w0)); } });
    for (const n in sol) for (const a of [-1.0, -0.5, 0, 0.35, 0.7, 1.05, 1.4]) { let b = null, d = 9; for (const p of sol[n]) { const x = Math.cos(a) * p.y - Math.sin(a) * p.z; if (x < d) { d = x; b = p; } } if (b) titik(n, b.x, b.y, b.z, 0); }
    for (const s of 'LR') { titik('betis' + s, 0, 0, 0.01, 0.062); titik('tangan' + s, 0, 0, 0, 0.035); titik('hasta' + s, 0, 0, 0, 0.045); }
    const kk = T_.pinggul.w0.y / 0.92; titik('pinggul', 0, 0, -0.02, 0.118 * kk); titik('dada', 0, 0.12 * kk, -0.02, 0.118 * kk); titik('kepala', 0, 0.09, -0.01, 0.100);
    if (T_.tali) this.tali0 = T_.tali.o.position.clone();
  }
  pose(o, laju = 12) { this.tj = o; this.laju = laju; return this; }
  /** langsung ke pose tanpa peralihan (untuk foto dan pemeriksa) */
  pas(o) { this.tj = o; this.p = {}; for (const k in o) if (Array.isArray(o[k])) this.p[k] = [...o[k]]; this.udara = o.udara || 0; this.tarik = o.tarik || 0; this.pasang({}); return this; }
  pasang(tambah) {
    for (const n in this.t) { const b = this.t[n], a = this.p[n], c = tambah[n]; if (a || c) { e.set((a?.[0] || 0) + (c?.[0] || 0), (a?.[1] || 0) + (c?.[1] || 0), (a?.[2] || 0) + (c?.[2] || 0), 'XYZ'); q.setFromEuler(e); b.o.quaternion.copy(b.qi).multiply(q).multiply(b.qp).multiply(b.q0); } else b.o.quaternion.copy(b.q0); }
    if (this.tali0 && this.t.tanganR) { const o = this.t.tali.o; o.position.copy(this.tali0); if (this.tarik > 0.01) { this.akar.updateMatrixWorld(true); this.t.tanganR.o.localToWorld(v.set(0, 0.07, 0)); o.parent.worldToLocal(v); o.position.lerp(v, this.tarik); } }
    this.isi.position.y = 0; this.akar.updateMatrixWorld(true); const s = this.akar.scale.y, y0 = this.akar.getWorldPosition(v).y; let y = 9; for (const [o, p, r] of this.sentuh) y = Math.min(y, (v.copy(p).applyMatrix4(o.matrixWorld).y - y0) / s - r); this.isi.position.y = this.udara - y; this.angkat = -y; this.isi.updateMatrixWorld(true);
  }
  gerak(dt, w, tambah = {}) { const l = 1 - Math.exp(-dt * this.laju), G = napas(this.id, w, this.sd); for (const k in tambah) G[k] = G[k] ? G[k].map((x, i) => x + tambah[k][i]) : tambah[k]; for (const k of new Set([...Object.keys(this.p), ...Object.keys(this.tj)])) { if (k === 'udara' || k === 'tarik') continue; const a = this.p[k] ||= [0, 0, 0], b = this.tj[k] || [0, 0, 0]; for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * l; } this.udara += ((this.tj.udara || 0) - this.udara) * l; this.tarik = (this.tarik || 0) + ((this.tj.tarik || 0) - (this.tarik || 0)) * l; this.pasang(G); }
  /** berkedip, melirik, ekspresi; hasilnya putaran mata untuk ditambahkan ke gerak() */
  wajah(dt, w, nama = 'biasa', kuat = 1) {
    const m = this.muka; if (!m) return {}; w += this.sd; this.kdN -= dt; if (this.kdN < 0) { this.kd = 0.17; this.kdN = Math.random() < 0.18 ? 0.28 : 1.8 + Math.random() * 3.2; } this.kd = Math.max(0, this.kd - dt); const kd = this.kd > 0 ? Math.sin(Math.PI * (1 - this.kd / 0.17)) : 0; this.lrN -= dt; if (this.lrN < 0) { const jauh = Math.random() < 0.35; this.lrT = [(Math.random() - 0.5) * (jauh ? 0.34 : 0.10), (Math.random() - 0.5) * (jauh ? 0.16 : 0.05)]; this.lrN = 0.5 + Math.random() * 2; } for (let i = 0; i < 2; i++) this.lr[i] += (this.lrT[i] - this.lr[i]) * Math.min(1, dt * 28);
    const bc = nama === 'bicara' ? Math.max(0, 0.42 + 0.40 * Math.sin(w * 13.1) + 0.30 * Math.sin(w * 7.3 + 1) * Math.sin(w * 1.9)) * (Math.sin(w * 1.1) > -0.75 ? 1 : 0) : 0, R = RESEP[nama], l = 1 - Math.exp(-dt * 9), D = m.morphTargetDictionary, I = m.morphTargetInfluences;
    for (const k of BENTUK) { const tj = R ? (R[k] || 0) * kuat : k === 'bicara' ? bc : k === nama ? kuat : 0; this.wj[k] = (this.wj[k] || 0) + (tj - (this.wj[k] || 0)) * (k === 'bicara' ? Math.min(1, dt * 26) : l); if (k !== 'kedip' && D[k] !== undefined) I[D[k]] = this.wj[k]; }
    const kk = Math.max(this.wj.kedip, kd * (1 - 0.35 * this.wj.senang - 0.15 * this.wj.marah)); I[D.kedip] = kk; return { mataL: [-this.lr[1] - kk * 0.10, this.lr[0], 0], mataR: [-this.lr[1] - kk * 0.10, this.lr[0], 0] };
  }
}
export const BENTUK = ['kedip', 'marah', 'takut', 'heran', 'senang', 'bicara'], RESEP = { sakit: { marah: 0.85, takut: 0.35, bicara: 0.42, kedip: 0.50 } };
export const bahanTokoh = (c, n, k) => { const m = new T.MeshStandardMaterial({ map: c, normalMap: n, aoMap: k, roughnessMap: k, metalnessMap: k, roughness: 1, metalness: 1, envMapIntensity: 0.9, normalScale: new T.Vector2(1.3, 1.3) }); return m; };
