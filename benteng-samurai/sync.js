// Benteng Samurai PvP — sinkronisasi dua HP (tanpa DOM / Firebase, bisa diuji di node).
// Cara kerja (disetujui dr. Marcus 20 Des 2026, jeda 0,5 detik):
// - Kedua HP menjalankan mesin yang sama dengan langkah tetap 1/30 detik. Yang dikirim lewat internet hanya perintah.
// - HP host memberi setiap perintah nomor urut (s) dan langkah eksekusi (e). Perintah host: e = n + 1 + DELAY (0,5 dtk).
//   Perintah tamu sudah menempuh perjalanan ke host, jadi diberi jeda lebih pendek (DELAY_G) supaya totalnya setara.
// - Host menerbitkan "garis depan" {n, seq, cmds, h}: semua perintah dengan e < n + DELAY_G sudah ada di seq ≤ seq.
//   Tamu boleh berjalan sampai langkah n + DELAY_G − 1 asal semua perintah 1..seq sudah diterima.
// - Host berhenti menunggu bila tamu tertinggal lebih dari MAXLAG langkah (sinyal buruk / HP lambat / putus).
// - Sidik jari keadaan dicocokkan tiap HASH_EVERY langkah; bila beda, tamu meminta salinan keadaan host.
import * as E from './engine.js';

export const DELAY = 15, DELAY_G = 6, MAXLAG = 60, HASH_EVERY = 90, SAVE_EVERY = 300;

function schedule(sched, cmd) { let a = sched.get(cmd.e); if (!a) sched.set(cmd.e, (a = [])); a.push(cmd); }
function stepWith(G, sched, onExec) {
  const next = G.n + 1; const list = sched.get(next);
  if (list) { sched.delete(next); list.sort((a, b) => a.s - b.s); for (const c of list) { const r = E.act(G, c.p, c.c); if (onExec) onExec(c, r); } }
  E.fixedStep(G);
}

export class Host {
  constructor(G, onExec) { this.G = G; this.sched = new Map(); this.log = []; this.seq = 0; this.keys = new Set(); this.hash = null; this.onExec = onExec; }
  add(p, c, delay, k) {
    const cmd = { s: ++this.seq, e: this.G.n + 1 + delay, p, c }; if (k) cmd.k = k;
    this.log.push(cmd); schedule(this.sched, cmd); return cmd;
  }
  local(p, c) { return this.add(p, c, DELAY); }
  remote(p, k, c) { if (this.keys.has(k)) return null; this.keys.add(k); return this.add(p, c, DELAY_G, k); }
  step() { stepWith(this.G, this.sched, this.onExec); if (this.G.n % HASH_EVERY === 0) this.hash = { n: this.G.n, h: E.stateHash(this.G) }; }
  front(ackSeq = 0, max = 80) { const cmds = {}; for (let i = this.log.length - 1, k = 0; i >= 0 && this.log[i].s > ackSeq && k < max; i--, k++) cmds[this.log[i].s] = this.log[i]; return { n: this.G.n, seq: this.seq, cmds, h: this.hash }; }
  // salinan keadaan untuk tamu: keadaan + perintah yang sudah dijadwalkan tetapi belum berlaku
  snap() { return { n: this.G.n, seq: this.seq, s: E.snapshot(this.G), cmds: this.log.filter((c) => c.e > this.G.n) }; }
  // memulihkan host setelah halaman dimuat ulang: keadaan dasar (awal atau simpanan) + log perintah, diputar ulang sampai langkah toN
  static resume(baseG, log, toN, onExec) {
    const H = new Host(baseG, onExec);
    for (const c of log.filter(Boolean).sort((a, b) => a.s - b.s)) { H.log.push(c); H.seq = Math.max(H.seq, c.s); if (c.k) H.keys.add(c.k); if (c.e > baseG.n) schedule(H.sched, c); }
    while (H.G.n < toN && H.G.phase !== 'end') H.step();
    return H;
  }
}

export class Guest {
  constructor(G, onExec) { this.G = G; this.sched = new Map(); this.cmds = new Map(); this.contig = 0; this.F = 0; this.L = 0; this.hostHash = null; this.mine = new Map(); this.bad = false; this.onExec = onExec; this.base = G ? G.n : 0; }
  onFront(f) {
    if (!f) return;
    for (const c of Object.values(f.cmds || {})) if (c) this.take(c); // Firebase bisa mengubah objek berkunci angka menjadi larik berisi null
    this.F = Math.max(this.F, f.n || 0); this.L = Math.max(this.L, f.seq || 0);
    if (f.h) { this.hostHash = f.h; this.check(); }
  }
  take(c) {
    if (this.cmds.has(c.s)) return; this.cmds.set(c.s, c);
    if (this.G) { if (c.e > this.G.n) schedule(this.sched, c); else if (c.e > this.base && this.G.phase !== 'end') this.bad = true; } // perintah terlambat = keadaan sudah menyimpang (kecuali sudah termasuk di salinan host)
    while (this.cmds.has(this.contig + 1)) this.contig++;
  }
  horizon() { return this.contig >= this.L ? this.F + DELAY_G - 1 : (this.G ? this.G.n : 0); }
  canStep() { return !!this.G && !this.bad && this.G.phase !== 'end' && this.G.n < this.horizon(); }
  step() {
    stepWith(this.G, this.sched, this.onExec);
    if (this.G.n % HASH_EVERY === 0) { this.mine.set(this.G.n, E.stateHash(this.G)); if (this.mine.size > 12) this.mine.delete(this.mine.keys().next().value); this.check(); }
  }
  check() { const h = this.hostHash; if (!h || !this.G) return; const m = this.mine.get(h.n); if (m != null && m !== h.h) this.bad = true; }
  // salinan keadaan dari host (awal bergabung ulang, atau sidik jari berbeda)
  reset(G, seqBase = 0, cmds = []) {
    this.G = G; this.base = G.n; this.sched = new Map(); this.mine.clear(); this.bad = false;
    for (const c of cmds) if (c && !this.cmds.has(c.s)) this.cmds.set(c.s, c);
    this.contig = Math.max(this.contig, seqBase); while (this.cmds.has(this.contig + 1)) this.contig++;
    for (const c of this.cmds.values()) if (c.e > G.n) schedule(this.sched, c);
  }
  ack() { return { n: this.G ? this.G.n : 0, seq: this.contig }; }
}
