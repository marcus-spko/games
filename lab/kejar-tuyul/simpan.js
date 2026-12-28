// Menyimpan seluruh berkas Jamu Run (Bab 1 dan Bab 2) di HP supaya bisa dimainkan tanpa internet. Hanya berjalan bila game ini dibuka, tidak ikut diunduh oleh beranda.
export async function simpanDiHP(v, lapor = () => {}) {
  if (!('caches' in window) || !('serviceWorker' in navigator)) return false;
  try { await navigator.serviceWorker.register('../../sw.js', { scope: '../../' }); } catch { return false; }
  try { const dasar = new URL('../kejar-tuyul/', location.href), daftar = (await (await fetch(new URL(`berkas.json?v=${v}`, dasar))).json()).map((u) => new URL(u, dasar).href), k = await caches.open(`jr-${v}`), ada = new Set((await k.keys()).map((q) => q.url)); let n = 0, gagal = 0; const sisa = daftar.filter((u) => (ada.has(u) ? (n++, false) : true));
    const tulis = () => lapor(n === daftar.length ? 'Tersimpan di HP ✓ bisa tanpa internet' : `Menyimpan untuk tanpa internet… ${Math.round(n / daftar.length * 100)}%`); tulis();
    // berkas bernomor versi yang sama persis disalin dari simpanan lama, jadi pembaruan kecil tidak mengunduh ulang semua gambar
    await Promise.all([0, 1, 2].map(async () => { while (sisa.length) { const u = sisa.shift(); try { const r = (/[?&]v=/.test(u) && await caches.match(u)) || await fetch(u); if (!r.ok) throw 0; await k.put(u, r); n++; tulis(); } catch { gagal++; } } }));
    if (gagal) { lapor('Belum tersimpan untuk tanpa internet'); return false; } for (const q of await caches.keys()) if (q.startsWith('jr-') && q !== `jr-${v}`) await caches.delete(q); return true;
  } catch { lapor('Belum tersimpan untuk tanpa internet'); return false; }
}
