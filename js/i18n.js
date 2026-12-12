// Bahasa tampilan per HP (ID/EN). Disimpan di penyimpanan lokal `mwg_lang`, berlaku untuk semua game MW Games.
const KEY = 'mwg_lang';
export function getLang() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); if (v === 'id' || v === 'en') return v; } catch {}
  return 'id';
}
export function setLang(l) { try { localStorage.setItem(KEY, JSON.stringify(l === 'en' ? 'en' : 'id')); } catch {} document.documentElement.lang = l === 'en' ? 'en' : 'id'; }
// dict = { id: {...}, en: {...} }; nilai boleh teks atau fungsi (...args) => teks
export function makeT(dict) {
  return (key, ...args) => {
    const l = getLang(); const v = dict[l]?.[key] ?? dict.id[key];
    if (v === undefined) { console.warn('teks hilang:', key); return key; }
    return typeof v === 'function' ? v(...args) : v;
  };
}
export function langButton() { return `<button class="btn sm ghost langbtn" data-a="lang" aria-label="Language">${getLang() === 'id' ? 'EN' : 'ID'}</button>`; }
document.documentElement.lang = getLang();
// teks sebaris: L('teks Indonesia', 'English text')
export const L = (id, en) => (getLang() === 'en' ? en : id);
