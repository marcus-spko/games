// Menjaga bagian lipat (<details>, misalnya "Cara main singkat") tetap terbuka/tertutup sesuai pilihan pemain
// walaupun layar digambar ulang (layar diperbarui berkala dan setiap ada perubahan data dari HP lain).
export function keepDetails(root) {
  const state = new Map(); // judul bagian → terbuka?
  const keyOf = (d) => d.dataset.k || (d.querySelector('summary')?.textContent || '').trim();
  root.addEventListener('toggle', (e) => { const d = e.target; if (d.tagName === 'DETAILS' && d.isConnected) state.set(keyOf(d), d.open); }, true);
  return function restore() {
    root.querySelectorAll('details').forEach((d) => { const k = keyOf(d); if (state.has(k) && d.open !== state.get(k)) d.open = state.get(k); });
  };
}
