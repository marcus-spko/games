// Warung Makan Oma — tampilan prototipe (hari 1–10, bisa dilanjutkan sampai hari 30 untuk uji target). 1 pemain, tanpa internet, ID/EN.
import * as E from './engine.js';
import { getLang, setLang, makeT, langButton } from '../js/i18n.js';

const VERSION = '0.1.0';
const app = document.getElementById('app');
const QS = new URLSearchParams(location.search); const MOCK = QS.get('mock') === '1';
const SPEED = MOCK ? Math.max(1, Math.min(20, +QS.get('speed') || 1)) : 1; // khusus uji otomatis
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('mwg_' + k); } catch {} },
};
const FACE = { normal: ['🧑', '👩', '👨', '🧔', '👱‍♀️', '👦', '👧'], family: ['👨‍👩‍👧'], rt: ['👨‍🦳'], blogger: ['🤳'] };
const CAST = { oma: '👵', me: '🧑', sari: '👩‍🍳', ucok: '🧔', rt: '👨‍🦳', dita: '🤳' };

// ---------- teks dua bahasa ----------
const STR = {
  id: {
    back: '← Game', title: 'Warung Makan Oma', tagline: 'Bantu Oma Maya menyelamatkan warungnya: dudukkan pelanggan, masak, antar, tagih — lalu kembangkan usaha hari demi hari. Main sendiri, tanpa internet, tersimpan otomatis.',
    proto: 'Prototipe v0.1 — hari 1–10 untuk diuji (bisa dilanjutkan sampai hari 30). Gambar sementara memakai emoji.',
    newGame: 'Mulai baru', yourName: 'Nama cucu Oma (namamu)', namePh: 'contoh: Marcus', cont: (d) => `Lanjutkan (Hari ${d})`, overwriteQ: 'Mulai baru akan menghapus simpanan sekarang. Lanjutkan?',
    backup: 'Kode cadangan', backupHint: 'Salin kode ini untuk memindahkan simpanan ke HP lain atau berjaga bila memori browser terhapus.', copy: 'Salin kode', copied: 'Kode disalin.', importLbl: 'Tempel kode cadangan', importBtn: 'Pakai kode', imported: 'Simpanan dipulihkan.',
    needName: 'Isi nama dulu.', skip: 'Lewati', next: 'Lanjut ▸',
    day: (d) => `Hari ${d}`, dayOf: (d, n) => `Hari ${d} dari ${n}`, goalTitle: 'Tunggakan sewa', goal: (m, t, left) => `Uang ${rp(m)} dari ${rp(t)} · sisa ${left} hari`, goalExt: 'Waktu tambahan dari Oma (denda 10%)',
    tasksTitle: '📋 Tugas hari ini', menuToday: 'Menu hari ini', open: '🏪 Buka warung!', shop: '🛒 Toko', money: 'Uang', rating: 'Rating',
    task: { serve: (t) => `Layani ${t.n} pelanggan`, noAngry: () => 'Tidak ada pelanggan yang pergi (min. 5 dilayani)', earn: (t) => `Pendapatan minimal ${rp(t.n)}`, dish: (t) => `Jual ${t.n} ${dishName(t.dish)}`, fast: (t) => `Layani ${t.n} pelanggan dengan cepat (≤15 dtk)` },
    queue: 'Antrean — ketuk untuk mendudukkan', empty: 'kosong', kitchen: 'Kompor', counter: 'Saji', tray: 'Nampan', cookHint: 'Ketuk menu untuk memasak', pause: '⏸️', paused: 'Jeda', resume: '▶ Lanjut main', quitDay: 'Keluar (hari ini diulang)', quitQ: 'Keluar dari shift? Hari ini akan diulang dari awal.',
    angry: '😠 pergi', closing: 'Warung tutup!',
    reportTitle: (d) => `Ringkasan hari ${d}`, served: 'Dilayani', lost: 'Pergi', revenue: 'Pendapatan', tips: 'termasuk tip', ingredients: 'Bahan', dailyCost: 'Listrik & gas', wages: 'Gaji', bonus: 'Bonus tugas', profit: 'Laba hari ini', total: 'Uang sekarang', ratingNow: 'Rating', combo: 'Kombo terbaik',
    toShop: 'Ke toko ▸', nextDay: (d) => `Mulai hari ${d} ▸`,
    shopTitle: 'Toko', owned: 'Sudah dimiliki', buy: 'Beli', recruit: 'Rekrut', locked: (d) => `Tersedia hari ${d}`, needItem: 'Butuh kompor ke-2', noMoney: 'Uang tidak cukup.', bought: 'Terbeli!', perDay: (w) => `gaji ${rp(w)}/hari`,
    items: {
      soto: ['Resep Soto Ayam', 'Menu baru dari buku resep Oma. Harga jual 18rb, masak 5 dtk.'], kompor2: ['Kompor kedua', 'Bisa memasak 3 menu sekaligus.'], kipas: ['Kipas angin', 'Pelanggan 25% lebih sabar.'],
      nampan: ['Nampan besar', 'Bawa 3 makanan sekaligus.'], ricecooker: ['Rice cooker besar', 'Nasi Uduk matang dalam 1,5 dtk.'], sari: ['Mbak Sari (pramusaji)', 'Otomatis mendudukkan pelanggan tiap 3 detik.'],
      jeruk: ['Resep Es Jeruk', 'Minuman baru, 7rb.'], spanduk: ['Spanduk', 'Pelanggan bertambah 15%.'], kompor3: ['Kompor ketiga', 'Bisa memasak 4 menu sekaligus.'], dekor: ['Dekorasi warung', 'Rating +0,3 dan tip +10%.'], bubur: ['Resep Bubur Ayam', 'Menu baru, 15rb, masak 4,5 dtk.'],
    },
    dishes: { teh: 'Teh Manis', uduk: 'Nasi Uduk', goreng: 'Gorengan', soto: 'Soto Ayam', jeruk: 'Es Jeruk', bubur: 'Bubur Ayam' },
    winTitle: '🎉 Tunggakan lunas!', winText: (t) => `Kamu membayar ${rp(t)}. Warung Oma selamat! (Bab 2 akan hadir di versi berikutnya.)`,
    extTitle: '⏳ Belum cukup…', extText: (t) => `Oma memberi waktu 5 hari lagi. Target naik menjadi ${rp(t)} (denda 10%).`,
    failTitle: '😢 Warung tutup sementara', failText: 'Uang belum cukup. Kamu mengulang Bab 1 dari hari 1 dengan modal tambahan 200rb; barang yang sudah dibeli tetap ada.', retry: 'Ulangi Bab 1',
    protoEnd: 'Prototipe selesai (hari 10). Kamu boleh lanjut sampai hari 30 untuk menguji apakah target sewa terasa pas.',
    rulesTitle: 'Cara main', rules: ['Ketuk pelanggan di antrean untuk mendudukkannya di meja kosong (atau ketuk meja kosong).', 'Ketuk menu di bawah untuk memasak. Makanan matang pindah ke meja saji.', 'Ketuk makanan di meja saji untuk menaruhnya di nampan, lalu ketuk meja pelanggan yang memesannya.', 'Setelah makan, pelanggan meninggalkan 💰 — ketuk untuk menagih dan mengosongkan meja.', 'Cepat = tip lebih besar dan rating naik. Pelanggan yang menunggu terlalu lama pergi dan rating turun; rating menentukan jumlah pelanggan esok hari.'],
  },
  en: {
    back: '← Games', title: "Oma's Eatery", tagline: "Help Oma Maya save her little eatery: seat customers, cook, serve, collect — then grow the business day by day. Single player, works offline, saves automatically.",
    proto: 'Prototype v0.1 — days 1–10 for testing (you can continue to day 30). Placeholder art uses emoji.',
    newGame: 'New game', yourName: "Oma's grandchild (your name)", namePh: 'e.g. Marcus', cont: (d) => `Continue (Day ${d})`, overwriteQ: 'A new game will erase your current save. Continue?',
    backup: 'Backup code', backupHint: 'Copy this code to move your save to another phone, or in case the browser storage is cleared.', copy: 'Copy code', copied: 'Code copied.', importLbl: 'Paste a backup code', importBtn: 'Use code', imported: 'Save restored.',
    needName: 'Enter a name first.', skip: 'Skip', next: 'Next ▸',
    day: (d) => `Day ${d}`, dayOf: (d, n) => `Day ${d} of ${n}`, goalTitle: 'Rent arrears', goal: (m, t, left) => `Money ${rp(m)} of ${rp(t)} · ${left} days left`, goalExt: 'Extra time from Oma (10% fine)',
    tasksTitle: "📋 Today's tasks", menuToday: "Today's menu", open: '🏪 Open the eatery!', shop: '🛒 Shop', money: 'Money', rating: 'Rating',
    task: { serve: (t) => `Serve ${t.n} customers`, noAngry: () => 'No customer walks out (serve at least 5)', earn: (t) => `Earn at least ${rp(t.n)}`, dish: (t) => `Sell ${t.n} ${dishName(t.dish)}`, fast: (t) => `Serve ${t.n} customers quickly (≤15 s)` },
    queue: 'Queue — tap to seat', empty: 'empty', kitchen: 'Stove', counter: 'Ready', tray: 'Tray', cookHint: 'Tap a dish to cook it', pause: '⏸️', paused: 'Paused', resume: '▶ Resume', quitDay: 'Quit (today restarts)', quitQ: 'Quit the shift? Today will restart from the beginning.',
    angry: '😠 left', closing: 'Closing time!',
    reportTitle: (d) => `Day ${d} summary`, served: 'Served', lost: 'Walked out', revenue: 'Revenue', tips: 'incl. tips', ingredients: 'Ingredients', dailyCost: 'Power & gas', wages: 'Wages', bonus: 'Task bonus', profit: "Today's profit", total: 'Money now', ratingNow: 'Rating', combo: 'Best combo',
    toShop: 'To the shop ▸', nextDay: (d) => `Start day ${d} ▸`,
    shopTitle: 'Shop', owned: 'Owned', buy: 'Buy', recruit: 'Hire', locked: (d) => `Available on day ${d}`, needItem: 'Needs the 2nd stove', noMoney: 'Not enough money.', bought: 'Bought!', perDay: (w) => `wage ${rp(w)}/day`,
    items: {
      soto: ['Soto Ayam recipe', "A new dish from Oma's recipe book. Sells for 18k, cooks in 5 s."], kompor2: ['Second stove', 'Cook 3 dishes at once.'], kipas: ['Electric fan', 'Customers are 25% more patient.'],
      nampan: ['Big tray', 'Carry 3 dishes at once.'], ricecooker: ['Big rice cooker', 'Nasi Uduk ready in 1.5 s.'], sari: ['Sari (waitress)', 'Seats a waiting customer every 3 seconds.'],
      jeruk: ['Es Jeruk recipe', 'New drink, 7k.'], spanduk: ['Banner', '15% more customers.'], kompor3: ['Third stove', 'Cook 4 dishes at once.'], dekor: ['Decorations', 'Rating +0.3 and tips +10%.'], bubur: ['Bubur Ayam recipe', 'New dish, 15k, cooks in 4.5 s.'],
    },
    dishes: { teh: 'Sweet Tea', uduk: 'Nasi Uduk (coconut rice)', goreng: 'Gorengan (fritters)', soto: 'Soto Ayam (chicken soup)', jeruk: 'Es Jeruk (iced orange)', bubur: 'Bubur Ayam (rice porridge)' },
    winTitle: '🎉 Rent paid off!', winText: (t) => `You paid ${rp(t)}. Oma's eatery is saved! (Chapter 2 arrives in a later version.)`,
    extTitle: '⏳ Not quite enough…', extText: (t) => `Oma gives you 5 more days. The target rises to ${rp(t)} (10% fine).`,
    failTitle: '😢 The eatery closes for now', failText: 'Not enough money. You replay Chapter 1 from day 1 with 200k extra; everything you bought is kept.', retry: 'Replay Chapter 1',
    protoEnd: 'Prototype finished (day 10). You may continue to day 30 to check whether the rent target feels right.',
    rulesTitle: 'How to play', rules: ['Tap a customer in the queue to seat them at an empty table (or tap an empty table).', 'Tap a dish below to cook it. Cooked dishes move to the ready counter.', 'Tap a ready dish to put it on your tray, then tap the table that ordered it.', 'After eating, customers leave 💰 — tap it to collect and clear the table.', 'Fast service = bigger tips and a higher rating. Customers who wait too long walk out and the rating drops; the rating decides how many customers come tomorrow.'],
  },
};
const t = makeT(STR);
function rp(v) { v = Math.round(v); return (getLang() === 'en' ? '' : 'Rp') + (Math.abs(v) >= 1000 ? (v / 1000).toLocaleString(getLang() === 'en' ? 'en-US' : 'id-ID', { maximumFractionDigits: 2 }) + (getLang() === 'en' ? 'm' : ' jt') : v + (getLang() === 'en' ? 'k' : 'rb')); }
const dishName = (d) => t('dishes')[d];

// ---------- adegan cerita ----------
function scenesFor(day, save) {
  const n = save.name; const L = getLang() === 'en';
  const S = {
    1: L ? [['oma', `${n}! You finally came home.`], ['me', "Oma, why is the eatery so quiet? And what's this letter?"], ['oma', "It's the rent bill. Oma is behind on payments… If it isn't paid within 30 days, the eatery has to close."], ['oma', `My hands aren't as quick as they used to be. Will you help me? I'll teach you to cook, serve and collect.`], ['oma', 'Tap a customer to seat them, tap a dish to cook, tap the ready dish, then tap their table. When they finish, tap the 💰.']]
      : [['oma', `${n}! Akhirnya pulang juga.`], ['me', 'Oma, kok warungnya sepi? Terus surat ini apa?'], ['oma', 'Itu tagihan sewa. Oma nunggak… Kalau dalam 30 hari belum lunas, warung ini harus tutup.'], ['oma', 'Tangan Oma sudah tidak secepat dulu. Bantu Oma, ya? Masak, antar, dan tagih — Oma ajari.'], ['oma', 'Ketuk pelanggan untuk mendudukkannya, ketuk menu untuk memasak, ketuk makanan yang matang, lalu ketuk mejanya. Setelah makan, ketuk 💰.']],
    3: L ? [['oma', "Look what I found in my old recipe book: Opa's favourite Soto Ayam!"], ['oma', 'Buy a big pot in the shop and we can sell it.']]
      : [['oma', 'Lihat, Oma menemukan resep di buku lama: Soto Ayam kesukaan Opa!'], ['oma', 'Beli pancinya di toko, nanti kita jual.']],
    4: L ? [['ucok', 'Morning, Oma Maya! Market prices went up, but for you I keep the regular price.'], ['ucok', 'Oh, and a banner at the alley entrance would bring in more people.']]
      : [['ucok', 'Pagi, Oma Maya! Harga di pasar naik, tapi buat Oma saya kasih harga langganan.'], ['ucok', 'Oh iya, pasang spanduk di mulut gang, biar orang lebih banyak mampir.']],
    5: L ? [['sari', "Hi, I'm Sari from next door. Could I help as a waitress? A daily wage is enough."], ['oma', 'That would help a lot. You can hire Sari in the shop.']]
      : [['sari', 'Permisi, saya Sari, tetangga sebelah. Boleh saya bantu jadi pramusaji? Gaji harian saja cukup.'], ['oma', 'Wah, sangat membantu. Kamu bisa merekrut Sari di toko.']],
    6: L ? [['rt', "Have you heard? Resto Kilat, that fast-food chain, wants to open at the end of the alley."], ['rt', "Their prices are very cheap. Keep your service quick and friendly, okay?"]]
      : [['rt', 'Sudah dengar? Resto Kilat, jaringan cepat saji itu, mau buka di mulut gang.'], ['rt', 'Harganya murah sekali. Pertahankan pelayanan yang cepat dan ramah, ya.']],
    7: L ? [['dita', "Hello! I'm Dita from 'Makan Terus'. Today I'm reviewing this eatery…"], ['oma', 'A food blogger! Her review counts three times — good or bad. Look for 🤳 in the queue.']]
      : [['dita', 'Halo! Saya Dita dari "Makan Terus". Hari ini saya mau mengulas warung ini…'], ['oma', 'Blogger kuliner! Ulasannya berdampak tiga kali lipat — baik atau buruk. Cari 🤳 di antrean.']],
    11: L ? [['oma', `You've grown so fast, ${n}. Let's keep going until the rent is paid.`], ['me', t('protoEnd')]]
      : [['oma', `Kamu cepat sekali belajar, ${n}. Kita lanjut sampai sewa lunas, ya.`], ['me', t('protoEnd')]],
  };
  return S[day] || null;
}

// ---------- keadaan aplikasi ----------
let save = LS.get('wo_save'); if (save) { try { save = E.importCode(E.exportCode(save)); } catch { save = null; } }
const UI = { screen: 'home', scene: null, sceneI: 0, after: null, shift: null, tasks: null, report: null, paused: false, raf: 0, last: 0, sig: '', pops: [] };
const persist = () => { if (save) LS.set('wo_save', save); };
function toast(m, ms = 2200) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = m; document.body.appendChild(el); setTimeout(() => el.remove(), ms); }
function pop(text, color = '#ffd23f') { const el = document.createElement('div'); el.className = 'wo-pop'; el.style.color = color; el.textContent = text; document.body.appendChild(el); setTimeout(() => el.remove(), 1000); }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function go(screen) { UI.screen = screen; UI.sig = ''; render(); }
function startScene(lines, after) { if (!lines) return after(); UI.scene = lines; UI.sceneI = 0; UI.after = after; go('scene'); }
function toDayStart() {
  const lines = save.seenScenes[save.day] ? null : scenesFor(save.day, save);
  if (lines) save.seenScenes[save.day] = true, persist();
  startScene(lines, () => { UI.tasks = E.dailyTasks(save); go('daystart'); });
}

// ---------- shift ----------
function startShift() {
  const cfg = E.dayConfig(save); UI.shift = E.newShift(cfg, save.seed + save.day * 1009); UI.paused = false; UI.lastEv = 0;
  go('shift'); UI.last = performance.now(); cancelAnimationFrame(UI.raf); UI.raf = requestAnimationFrame(loop);
}
function loop(now) {
  const s = UI.shift; if (UI.screen !== 'shift' || !s) return;
  let dt = Math.min(0.25, (now - UI.last) / 1000) * SPEED; UI.last = now;
  if (!UI.paused) { while (dt > 0) { const step = Math.min(0.1, dt); E.tick(s, step); dt -= step; } }
  // kejadian baru → efek
  for (const e of s.events.filter(e => e.t > (UI.lastEv || 0))) { if (e.k === 'pay') pop(`+${rp(e.v)}${e.tip ? ' ✨' : ''}`); if (e.k === 'angry') { pop(t('angry'), '#ff7a7a'); try { navigator.vibrate?.(60); } catch {} } }
  if (s.events.length) UI.lastEv = s.events[s.events.length - 1].t;
  if (s.over) return endShift();
  const sig = shiftSig(s); if (sig !== UI.sig) { UI.sig = sig; render(); } else updateBars();
  UI.raf = requestAnimationFrame(loop);
}
function endShift() {
  pop(t('closing'), '#fff');
  const out = E.settleDay(save, UI.shift, UI.tasks); save = out.save; UI.report = out.report; persist();
  setTimeout(() => go('report'), 600);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && UI.screen === 'shift') { UI.paused = true; UI.sig = ''; render(); } });
const shiftSig = (s) => JSON.stringify([s.queue, s.tables, s.custs.map(c => c.state[0] + c.got.length), s.slots.map(x => (x ? x.dish + (x.left <= 0) : 0)), s.counter, s.tray, UI.paused, Math.floor(s.stats.revenue)]);
function patienceInfo(s, c) {
  const max = c.state === 'queue' ? E.patienceQ(s, c) : E.patienceT(s, c);
  return Math.max(0, 1 - c.wait / max);
}
function barCls(p) { return p < 0.25 ? 'bad' : p < 0.5 ? 'warn' : ''; }
function updateBars() {
  const s = UI.shift; if (!s) return;
  const tb = document.querySelector('[data-time]'); if (tb) tb.style.setProperty('--p', `${Math.min(100, (s.t / E.SHIFT_SEC) * 100)}%`);
  document.querySelectorAll('[data-pc]').forEach(el => { const c = s.custs[+el.dataset.pc]; const p = patienceInfo(s, c); el.style.setProperty('--p', `${p * 100}%`); el.parentElement.className = 'bar ' + barCls(p); });
  document.querySelectorAll('[data-eat]').forEach(el => { const c = s.custs[+el.dataset.eat]; el.style.setProperty('--p', `${Math.min(100, (c.eat / 5) * 100)}%`); });
  document.querySelectorAll('[data-slot]').forEach(el => { const sl = s.slots[+el.dataset.slot]; if (sl) el.style.setProperty('--p', `${(1 - sl.left / sl.total) * 100}%`); });
  const left = document.querySelector('[data-left]'); if (left) left.textContent = `${Math.max(0, Math.ceil(E.SHIFT_SEC - s.t))}s`;
}
function shiftHtml() {
  const s = UI.shift; const face = (c) => FACE[c.kind][c.id % FACE[c.kind].length];
  const liveRating = Math.max(1, Math.min(5, save.rating + s.stats.ratingDelta)).toFixed(1);
  const q = s.queue.map(id => { const c = s.custs[id]; return `<div class="wo-q" data-tap="seat" data-v="${id}"><div class="av">${face(c)}</div><div class="bar"><i data-pc="${id}"></i></div></div>`; }).join('') || `<div class="small muted" style="align-self:center;padding:0 6px">${t('queue')}</div>`;
  const tables = s.tables.map((cid, i) => {
    if (cid < 0) return `<div class="wo-table empty" data-tap="table" data-v="${i}">🪑</div>`;
    const c = s.custs[cid];
    if (c.state === 'paid') { const bill = c.order.reduce((a, d) => a + E.DISHES[d].price, 0); return `<div class="wo-table paid" data-tap="table" data-v="${i}"><div class="who">${face(c)}</div><div class="money">💰</div><div class="small" style="position:absolute;bottom:4px;right:8px">${rp(bill)}</div></div>`; }
    const miss = E.missing(c); const gotLeft = [...c.got];
    const ord = c.order.map(d => { const k = gotLeft.indexOf(d); if (k >= 0) { gotLeft.splice(k, 1); return `<span class="got">${E.DISHES[d].icon}</span>`; } return `<span class="${s.tray.includes(d) && miss.includes(d) ? 'ready' : ''}">${E.DISHES[d].icon}</span>`; }).join('');
    return `<div class="wo-table" data-tap="table" data-v="${i}"><div class="row" style="gap:4px"><span class="who">${face(c)}</span>${c.state === 'eating' ? '<span>🍽️</span>' : ''}</div><div class="ord">${ord}</div>
      ${c.state === 'eating' ? `<div class="bar"><i data-eat="${cid}" style="background:#4da3ff"></i></div>` : `<div class="bar"><i data-pc="${cid}"></i></div>`}</div>`;
  }).join('');
  const slots = s.slots.map((sl, i) => (sl ? `<div class="wo-slot">${E.DISHES[sl.dish].icon}${sl.left <= 0 ? '✓' : ''}<div class="bar" style="width:80%"><i data-slot="${i}" style="background:#ff9f43"></i></div></div>` : `<div class="wo-slot idle">🔥</div>`)).join('');
  const cnt = Array.from({ length: s.cfg.counter }, (_, i) => (s.counter[i] ? `<div class="wo-cnt" data-tap="pick" data-v="${i}">${E.DISHES[s.counter[i]].icon}</div>` : '<div class="wo-cnt empty"></div>')).join('');
  const tray = Array.from({ length: s.cfg.tray }, (_, i) => (s.tray[i] ? `<div class="wo-tray" data-tap="unpick" data-v="${i}">${E.DISHES[s.tray[i]].icon}</div>` : '<div class="wo-tray empty"></div>')).join('');
  const menu = s.cfg.menu.map(d => `<button data-tap="cook" data-v="${d}"><span class="ic">${E.DISHES[d].icon}</span>${esc(dishName(d).split(' (')[0])}<br><span class="muted">${rp(E.DISHES[d].price)}</span></button>`).join('');
  return `<div class="wo-top"><span>${t('day', s.cfg.day)}</span><div class="wo-time"><i data-time style="--p:${(s.t / E.SHIFT_SEC) * 100}%"></i></div><span data-left>${Math.ceil(E.SHIFT_SEC - s.t)}s</span><button class="btn sm ghost" style="width:auto;min-height:34px" data-a="pause">${t('pause')}</button></div>
    <div class="row small" style="justify-content:space-between;margin-bottom:6px"><span>💰 ${rp(s.stats.revenue)}</span><span>⭐ ${liveRating}</span><span>✅ ${s.stats.served} · 😠 ${s.stats.lost}</span></div>
    <div class="wo-queue">${q}</div><div class="wo-tables">${tables}</div>
    <div class="wo-row"><span class="lbl">${t('kitchen')}</span><div class="wo-kitchen" style="flex:1">${slots}</div></div>
    <div class="wo-row"><span class="lbl">${t('counter')}</span><div class="wo-kitchen" style="flex:1">${cnt}</div></div>
    <div class="wo-row"><span class="lbl">${t('tray')}</span><div class="wo-kitchen" style="flex:1">${tray}</div></div>
    <div class="wo-menu">${menu}</div>
    ${UI.paused ? `<div class="modal-bg"><div class="modal stack"><h2>${t('paused')}</h2><button class="btn primary" data-a="resume">${t('resume')}</button><button class="btn ghost" data-a="quitday">${t('quitDay')}</button></div></div>` : ''}`;
}

// ---------- layar lain ----------
function topBar() {
  return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">${t('back')}</a><span class="brand">${t('title')}</span><span class="right">${langButton()}</span></div>`;
}
function goalCard() {
  const tgt = E.chapterTarget(save); const deadline = E.CHAPTER1.days + save.ext; const left = Math.max(0, deadline - save.day + 1);
  return `<div class="card stack"><div class="row"><b class="grow">🏠 ${t('goalTitle')}</b><span class="small muted">${t('dayOf', save.day, deadline)}</span></div>
    <div class="wo-goal"><i style="--p:${Math.min(100, (save.money / tgt) * 100)}%"></i></div><div class="small">${t('goal', save.money, tgt, left)}</div>${save.ext ? `<div class="small" style="color:var(--gold)">${t('goalExt')}</div>` : ''}</div>`;
}
function rulesCard() { return `<details class="card"><summary><b>${t('rulesTitle')}</b></summary><div class="small" style="margin-top:8px">${t('rules').map((r, i) => `<p>${i + 1}. ${r}</p>`).join('')}</div></details>`; }
function homeHtml() {
  return `${topBar()}<div class="stack"><div class="card center"><div style="font-size:52px">👵🍲</div><h1>${t('title')}</h1><p class="muted small">${t('tagline')}</p><p class="small" style="color:var(--gold)">${t('proto')}</p></div>
    ${save ? `<button class="btn gold" data-a="continue">${t('cont', save.day)}</button>` : ''}
    <div class="card stack"><label for="nm">${t('yourName')}</label><input id="nm" maxlength="16" placeholder="${t('namePh')}" value="${esc(LS.get('name') || '')}"><button class="btn primary" data-a="new">${t('newGame')}</button></div>
    <details class="card"><summary><b>💾 ${t('backup')}</b></summary><div class="stack" style="margin-top:8px"><p class="small muted">${t('backupHint')}</p>
      ${save ? `<textarea id="bcode" readonly rows="3" style="width:100%;font-size:11px">${E.exportCode(save)}</textarea><button class="btn" data-a="copy">${t('copy')}</button>` : ''}
      <label for="icode">${t('importLbl')}</label><textarea id="icode" rows="3" style="width:100%;font-size:11px"></textarea><button class="btn" data-a="import">${t('importBtn')}</button></div></details>
    ${rulesCard()}<p class="small muted center">v${VERSION}</p></div>`;
}
function sceneHtml() {
  const [who, text] = UI.scene[UI.sceneI]; const nm = who === 'me' ? save.name : { oma: 'Oma Maya', sari: getLang() === 'en' ? 'Sari' : 'Mbak Sari', ucok: 'Bang Ucok', rt: 'Pak RT', dita: 'Dita' }[who];
  return `${topBar()}<div class="wo-scene" data-a="scenenext"><div class="wo-face">${CAST[who]}</div><div class="wo-bubble"><div class="sp">${esc(nm)}</div>${esc(text)}</div>
    <div class="grid2"><button class="btn ghost" data-a="sceneskip">${t('skip')}</button><button class="btn primary" data-a="scenenext">${t('next')}</button></div></div>`;
}
function dayStartHtml() {
  const tasks = UI.tasks.map(tk => `<li class="small">• ${esc(t('task')[tk.id](tk))} <span class="muted">(+${rp(tk.reward)})</span></li>`).join('');
  return `${topBar()}<div class="stack"><div class="card center"><h1>${t('day', save.day)}</h1><div class="row" style="justify-content:center;gap:16px"><span>💰 ${rp(save.money)}</span><span>⭐ ${save.rating.toFixed(1)}</span></div></div>
    ${goalCard()}<div class="card"><h3>${t('tasksTitle')}</h3><ul class="list">${tasks}</ul></div>
    <div class="card"><h3>${t('menuToday')}</h3><div style="font-size:28px">${save.menu.map(d => E.DISHES[d].icon).join(' ')}</div></div>
    <div class="grid2"><button class="btn" data-a="shop">${t('shop')}</button><button class="btn primary" data-a="open">${t('open')}</button></div>${rulesCard()}</div>`;
}
function reportHtml() {
  const r = UI.report; const row = (l, v, cls = '') => `<tr><td>${l}</td><td class="n ${cls}">${v}</td></tr>`;
  let chapter = '';
  if (r.chapter === 'win') chapter = `<div class="card center" style="border-color:var(--gold)"><h2>${t('winTitle')}</h2><p>${t('winText', E.CHAPTER1.target)}</p></div>`;
  else if (r.chapter === 'extend') chapter = `<div class="card center"><h2>${t('extTitle')}</h2><p>${t('extText', E.chapterTarget(save))}</p></div>`;
  else if (r.chapter === 'fail') chapter = `<div class="card center"><h2>${t('failTitle')}</h2><p>${t('failText')}</p><button class="btn primary" data-a="retry">${t('retry')}</button></div>`;
  const tasks = UI.tasks.map((tk, i) => `<li class="small">${r.tasksDone[i] ? '✅' : '⬜'} ${esc(t('task')[tk.id](tk))}</li>`).join('');
  const dr = r.rating - r.oldRating;
  return `${topBar()}<div class="stack"><div class="card"><h2>${t('reportTitle', r.day)}</h2><table class="t">
    ${row(t('served'), r.served)}${row(t('lost'), r.lost, r.lost ? 'bad' : '')}${row(`${t('revenue')} <span class="small muted">(${t('tips')} ${rp(r.tips)})</span>`, rp(r.revenue))}
    ${row(t('ingredients'), '−' + rp(r.ingredients))}${row(t('dailyCost'), '−' + rp(r.cost))}${r.wages ? row(t('wages'), '−' + rp(r.wages)) : ''}${row(t('bonus'), '+' + rp(r.bonus))}
    ${row(`<b>${t('profit')}</b>`, `<b>${rp(r.profit)}</b>`)}${row(t('total'), rp(save.money))}${row(t('ratingNow'), `<span style="white-space:nowrap">${r.rating.toFixed(2)} (${dr >= 0 ? '+' : ''}${dr.toFixed(2)})</span>`)}${row(t('combo'), r.bestCombo)}</table></div>
    <div class="card"><h3>${t('tasksTitle')}</h3><ul class="list">${tasks}</ul></div>${chapter}
    ${r.chapter === 'fail' ? '' : `<div class="grid2"><button class="btn" data-a="shop">${t('toShop')}</button><button class="btn primary" data-a="nextday">${t('nextDay', save.day)}</button></div>`}</div>`;
}
function shopHtml() {
  const items = Object.keys(E.SHOP).sort((a, b) => E.SHOP[a].day - E.SHOP[b].day).map(id => {
    const it = E.SHOP[id]; const [nm, desc] = t('items')[id]; const owned = save.owned[id]; const avail = E.shopAvailable(save, id);
    const ic = { soto: '🍲', kompor2: '🔥', kipas: '🌀', nampan: '🍽️', ricecooker: '🍚', sari: '👩‍🍳', jeruk: '🍹', spanduk: '🚩', kompor3: '🔥', dekor: '🪴', bubur: '🥣' }[id];
    let btn;
    if (owned) btn = `<span class="badge">${t('owned')}</span>`;
    else if (save.day < it.day) btn = `<span class="small muted">${t('locked', it.day)}</span>`;
    else if (it.req && !save.owned[it.req]) btn = `<span class="small muted">${t('needItem')}</span>`;
    else btn = `<button class="btn sm ${save.money >= it.cost ? 'primary' : ''}" data-a="buy" data-v="${id}" ${avail ? '' : 'disabled'}>${it.kind === 'staff' ? t('recruit') : t('buy')} ${rp(it.cost)}</button>`;
    return `<div class="wo-item"><span class="ic">${ic}</span><div class="grow"><b>${esc(nm)}</b><div class="small muted">${esc(desc)}${it.wage ? ' · ' + t('perDay', it.wage) : ''}</div></div>${btn}</div>`;
  }).join('');
  return `${topBar()}<div class="stack"><div class="card row"><h2 class="grow">🛒 ${t('shopTitle')}</h2><b>💰 ${rp(save.money)}</b></div><div class="card">${items}</div>
    <button class="btn primary" data-a="${UI.fromReport ? 'nextday' : 'backday'}">${UI.fromReport ? t('nextDay', save.day) : '← ' + t('day', save.day)}</button></div>`;
}
function render() {
  let html = '';
  if (UI.screen === 'home') html = homeHtml(); else if (UI.screen === 'scene') html = sceneHtml(); else if (UI.screen === 'daystart') html = dayStartHtml();
  else if (UI.screen === 'shift') html = shiftHtml(); else if (UI.screen === 'report') html = reportHtml(); else if (UI.screen === 'shop') html = shopHtml();
  app.innerHTML = `<div class="wrap">${html}</div>`; document.title = t('title') + ' · MW Games';
  if (UI.screen === 'shift') updateBars();
}

// ---------- interaksi ----------
// Ketukan di arena shift memakai pointerdown agar tetap responsif walau layar sering diperbarui.
app.addEventListener('pointerdown', (ev) => {
  const el = ev.target.closest('[data-tap]'); if (!el || UI.screen !== 'shift' || UI.paused) return;
  ev.preventDefault(); const s = UI.shift; const v = el.dataset.v; const k = el.dataset.tap;
  const ok = k === 'seat' ? E.act(s, { t: 'seat', c: +v }) : k === 'cook' ? E.act(s, { t: 'cook', dish: v }) : E.act(s, { t: k, i: +v });
  if (!ok) { el.animate?.([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 150 }); }
  UI.sig = ''; // gambar ulang pada bingkai berikutnya
});
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; const a = el.dataset.a, v = el.dataset.v;
  switch (a) {
    case 'lang': setLang(getLang() === 'id' ? 'en' : 'id'); UI.sig = ''; render(); break;
    case 'new': {
      const name = (document.getElementById('nm').value || '').trim().slice(0, 16); if (!name) return toast(t('needName'));
      if (save && !confirm(t('overwriteQ'))) return; LS.set('name', name); save = E.newSave(name); persist(); toDayStart(); break;
    }
    case 'continue': toDayStart(); break;
    case 'copy': { const c = document.getElementById('bcode'); c.select(); try { navigator.clipboard.writeText(c.value); } catch { document.execCommand('copy'); } toast(t('copied')); break; }
    case 'import': { try { save = E.importCode(document.getElementById('icode').value); persist(); toast(t('imported')); render(); } catch (e) { toast(getLang() === 'en' ? 'Invalid backup code.' : e.message); } break; }
    case 'scenenext': ev.stopPropagation(); if (UI.sceneI < UI.scene.length - 1) { UI.sceneI++; render(); } else UI.after(); break;
    case 'sceneskip': ev.stopPropagation(); UI.after(); break;
    case 'open': startShift(); break;
    case 'shop': UI.fromReport = UI.screen === 'report'; go('shop'); break;
    case 'backday': go('daystart'); break;
    case 'buy': { try { save = E.buy(save, v); persist(); toast(t('bought')); render(); } catch (e) { toast(e.message === 'Uang tidak cukup.' ? t('noMoney') : e.message); } break; }
    case 'nextday': UI.fromReport = false; toDayStart(); break;
    case 'retry': save = E.restartChapter(save); persist(); toDayStart(); break;
    case 'pause': UI.paused = true; UI.sig = ''; render(); break;
    case 'resume': UI.paused = false; UI.last = performance.now(); UI.sig = ''; render(); break;
    case 'quitday': if (confirm(t('quitQ'))) { cancelAnimationFrame(UI.raf); UI.shift = null; go('daystart'); } break;
  }
});
app.addEventListener('input', (ev) => { if (ev.target.id === 'nm') LS.set('name', ev.target.value.trim().slice(0, 16)); });
render();
if (MOCK) window.__wo = { UI, E, get save() { return save; } };
