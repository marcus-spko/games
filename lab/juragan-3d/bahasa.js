// Bahasa tampilan ID/EN; pilihan disimpan bersama game MW Games lain (`mwg_lang`).
let l = 'id'; try { const q = new URLSearchParams(location.search).get('lang'); l = q || JSON.parse(localStorage.getItem('mwg_lang')) || 'id'; } catch {}
export const EN = l === 'en', B = (id, en) => EN ? en : id;
export const ganti = () => { try { localStorage.setItem('mwg_lang', JSON.stringify(EN ? 'id' : 'en')); } catch {} const u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.href; if (u.href === location.href) location.reload(); };
if (typeof document !== 'undefined') document.documentElement.lang = l;
