// Penerjemah tampilan ID → EN untuk game lama.
// Cara kerja: setelah layar digambar, setiap potongan teks yang persis cocok dengan kamus (atau pola) diganti versi Inggris.
// Teks yang sengaja tidak diterjemahkan (kata rahasia, nama) diberi atribut data-notr pada elemen pembungkusnya.
// Teks yang tidak ditemukan di kamus dicatat di window.__mwgMiss agar uji otomatis bisa menemukan yang terlewat.
import { getLang } from './i18n.js';
import { COMMON, COMMON_PATTERNS } from './tr-common.js';

// kata-kata khas Indonesia: penanda teks yang mungkin belum diterjemahkan (hanya untuk laporan uji)
const ID_HINT = /\b(yang|dan|di|ke|dari|untuk|tidak|kamu|ini|itu|pemain|sudah|belum|bisa|akan|dengan|atau|ada|malam|pagi|kartu|giliran|menang|siapa|pilih|tunggu|lihat|buat|grup|kata|ronde|petak|kapal|tembak|armada|huruf|contoh|tanpa|semua|lawan|tim|peran|diskusi|voting|petunjuk|tebak|kirim|mulai|selesai|lanjut|ambil|keluar|gabung|penyusup|tersingkir|menunggu|desa|penyusup)\b/i;
export function makeTranslator(exact = {}, patterns = []) {
  const ex = new Map(Object.entries({ ...COMMON, ...exact }));
  const pats = [...patterns, ...COMMON_PATTERNS];
  const miss = (window.__mwgMiss = window.__mwgMiss || new Set());
  function core(s) {
    let out = ex.get(s);
    if (out !== undefined) return out;
    for (const [re, rep] of pats) { const m = s.match(re); if (m) return typeof rep === 'function' ? rep(...m.slice(1)) : s.replace(re, rep); }
    return undefined;
  }
  function trText(s) {
    if (!s) return s;
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); const c = m[2];
    if (!c || !/[A-Za-z]/.test(c)) return s;
    const out = core(c);
    if (out === undefined) { if (ID_HINT.test(c)) miss.add(c); return s; }
    return m[1] + out + m[3];
  }
  const tr = (s) => (getLang() === 'en' ? trText(String(s ?? '')) : s);
  function apply(root) {
    if (getLang() !== 'en' || !root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && n.parentElement.closest('[data-notr],script,style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    for (const n of nodes) { const v = trText(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    root.querySelectorAll('[placeholder]').forEach(el => { if (!el.closest('[data-notr]')) el.placeholder = trText(el.placeholder); });
  }
  return { tr, apply };
}
