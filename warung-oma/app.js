// Warung Makan Oma v0.2 — tampilan: ruang makan pixel art (kanvas), cucu berjalan, potret cerita, suara. 1 pemain, tanpa internet, ID/EN.
import * as E from './engine.js';
import { bake, sprite, castSprite, lookPal, stylesFor, icon, badgeNum, digit, OUT, CAST } from './sprites.js';
import * as A from './audio.js';
import { getLang, setLang, makeT, langButton } from '../js/i18n.js';

const VERSION = '0.2.0';
const app = document.getElementById('app');
const QS = new URLSearchParams(location.search); const MOCK = QS.get('mock') === '1';
const SPEED = MOCK ? Math.max(1, Math.min(20, +QS.get('speed') || 1)) : 1; // khusus uji otomatis
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
};
const L = E.LAYOUT;

// ---------- teks dua bahasa ----------
const STR = {
  id: {
    back: '← Game', title: 'Warung Makan Oma', tagline: 'Bantu Oma Maya menyelamatkan warungnya. Main sendiri, tanpa internet, tersimpan otomatis.',
    newGame: 'Mulai baru', yourName: 'Nama cucu Oma (namamu)', namePh: 'contoh: Marcus', who: 'Cucu Oma', boy: 'Cowok', girl: 'Cewek',
    cont: (d) => `Lanjutkan (Hari ${d})`, overwriteQ: 'Mulai baru akan menghapus simpanan sekarang. Lanjutkan?', oldReset: 'Simpanan versi lama (v0.1) direset karena aturan permainan berubah.',
    backup: 'Kode cadangan', backupHint: 'Salin kode ini untuk memindahkan simpanan ke HP lain atau berjaga bila memori browser terhapus.', copy: 'Salin kode', copied: 'Kode disalin.', importLbl: 'Tempel kode cadangan', importBtn: 'Pakai kode', imported: 'Simpanan dipulihkan.',
    needName: 'Isi nama dulu.', skip: 'Lewati', next: 'Lanjut ▸',
    day: (d) => `Hari ${d}`, dayOf: (d, n) => `Hari ${d} dari ${n}`, goalTitle: 'Tunggakan sewa', goal: (m, t, left) => `Uang ${rp(m)} dari ${rp(t)} · sisa ${left} hari`, goalExt: 'Waktu tambahan dari Oma (denda 10%)',
    tasksTitle: '📋 Tugas hari ini', menuToday: 'Menu hari ini', open: '🏪 Buka warung!', shop: '🛒 Toko',
    task: { serve: (t) => `Layani ${t.n} rombongan`, noAngry: () => 'Tidak ada pengunjung yang pergi (min. 5 dilayani)', earn: (t) => `Pendapatan minimal ${rp(t.n)}`, dish: (t) => `Jual ${t.n} ${dishName(t.dish)}`, happy: (t) => `${t.n} rombongan pulang dengan 3 hati`, order: () => 'Tanpa salah urutan (min. 5 dilayani)' },
    ev: {
      omaOff: ['🧓', 'Oma izin arisan keluarga hari ini. Kasir kamu yang pegang: ketuk meja kasir untuk menerima bayaran.'],
      blogger: ['📷', 'Blogger kuliner Dita datang hari ini. Ulasannya berdampak 3× ke rating — baik atau buruk.'],
      hujan: ['🌧️', 'Hujan seharian. Pengunjung yang datang langsung lebih sedikit; pesanan ojol lebih banyak (bila punya area ojol).'],
      gajian: ['💸', 'Tanggal gajian! Tip lebih besar hari ini.'],
      arisan: ['👨‍👩‍👧', 'Ada arisan di kampung: banyak keluarga datang dengan pesanan besar.'],
      kantor: ['💼', 'Jam makan siang kantor: banyak pengunjung buru-buru.'],
      pasokan: (d) => ['📦', `Pasokan telat: ${dishName(d)} habis hari ini.`],
    },
    pause: 'Jeda', resume: '▶ Lanjut main', quitDay: 'Keluar (hari ini diulang)', quitQ: 'Keluar dari shift? Hari ini akan diulang dari awal.', clearQ: (n) => `✖ Batal ${n} tugas`, music: 'Musik', sfx: 'Efek suara',
    closed: 'Pintu tutup — selesaikan pengunjung',
    hint: { seat: 'Ketuk pengunjung di area tunggu, lalu ketuk meja kosong.', pickTable: 'Ketuk meja kosong yang berkedip hijau.', order: '✋ Ketuk meja untuk mengambil pesanan.', plate: 'Ketuk piring di meja terima (nomor = meja), lalu ketuk mejanya. ★ = pesanan paling awal.', dirty: 'Ketuk meja kotor untuk membersihkan.', kasir: '💰 Oma izin: ketuk kasir untuk menerima bayaran.', ojol: '🛵 Antar bungkusan ke area ojol.', idle: 'Ketuk beberapa tugas berurutan — cucu mengerjakannya satu per satu.' },
    reportTitle: (d) => `Ringkasan hari ${d}`, served: 'Dilayani', lost: 'Pergi', revenue: 'Pendapatan', tips: 'termasuk tip', ingredients: 'Bahan', dailyCost: 'Listrik & gas', wages: 'Gaji', bonus: 'Bonus tugas', profit: 'Laba hari ini', total: 'Uang sekarang', ratingNow: 'Rating', combo: 'Kombo terbaik', skips: 'Salah urutan', happy: 'Pulang 3 hati',
    toShop: 'Ke toko ▸', nextDay: (d) => `Mulai hari ${d} ▸`,
    shopTitle: 'Toko', owned: 'Sudah dimiliki', buy: 'Beli', recruit: 'Rekrut', locked: (d) => `Tersedia hari ${d}`, needItem: (x) => `Butuh ${x}`, noMoney: 'Uang tidak cukup.', bought: 'Terbeli!', perDay: (w) => `gaji ${rp(w)}/hari`,
    items: {
      kompor2: ['Kompor kedua', 'Dapur memasak 3 menu sekaligus.'], kipas: ['Kipas angin', 'Kesabaran pengunjung turun 20% lebih lambat.'], nampan: ['Nampan besar', 'Cucu membawa 3 piring sekaligus.'],
      soto: ['Resep Soto Ayam', 'Menu baru dari buku resep Oma. 18rb, masak 5 dtk.'], bangku: ['Bangku tunggu panjang', 'Area tunggu muat 5 rombongan dan mereka lebih sabar.'], sepatu: ['Sepatu kets', 'Cucu berjalan 30% lebih cepat.'],
      ricecooker: ['Rice cooker besar', 'Nasi Uduk matang dalam 1,5 dtk.'], sari: ['Mbak Sari', 'Membersihkan satu meja kotor tiap 4 detik.'], spanduk: ['Spanduk', 'Pengunjung bertambah 15%.'],
      jeruk: ['Resep Es Jeruk', 'Minuman baru, 7rb.'], ojol: ['Area ojek online', 'Membuka pesanan bungkus lewat ojol.'], meja5: ['Meja ke-5', 'Tambah satu meja.'],
      kompor3: ['Kompor ketiga', 'Dapur memasak 4 menu sekaligus.'], dekor: ['Dekorasi warung', 'Rating +0,3 dan tip +10%.'], bubur: ['Resep Bubur Ayam', 'Menu baru, 15rb, masak 4,5 dtk.'], meja6: ['Meja ke-6', 'Tambah satu meja lagi.'],
    },
    dishes: { teh: 'Teh Manis', uduk: 'Nasi Uduk', goreng: 'Gorengan', soto: 'Soto Ayam', jeruk: 'Es Jeruk', bubur: 'Bubur Ayam' },
    winTitle: '🎉 Tunggakan lunas!', winText: (t) => `Kamu membayar ${rp(t)}. Warung Oma selamat! Bab 2 (Ruko) akan hadir di versi berikutnya.`,
    extTitle: '⏳ Belum cukup…', extText: (t) => `Oma memberi waktu 5 hari lagi. Target naik menjadi ${rp(t)} (denda 10%).`,
    failTitle: '😢 Warung tutup sementara', failText: 'Uang belum cukup. Kamu mengulang Bab 1 dari hari 1 dengan modal tambahan 200rb; barang yang sudah dibeli tetap ada.', retry: 'Ulangi Bab 1',
    rulesTitle: 'Cara main', rules: ['Ketuk pengunjung di area tunggu, lalu ketuk meja kosong. Mereka berjalan sendiri ke meja.', 'Ketuk meja yang mengangkat tangan ✋: cucu berjalan ke sana mengambil pesanan, dapur langsung memasak.', 'Piring matang muncul di meja terima dengan nomor meja. Ketuk piringnya, lalu ketuk mejanya.', 'Setelah makan, pengunjung membayar ke kasir (Oma). Ketuk meja kotor untuk membersihkannya.', 'Kamu bisa mengetuk beberapa tugas berurutan (maks. 5); cucu mengerjakannya satu per satu.', 'Aturan urutan: jangan mendahulukan meja yang memesan belakangan bila makanan meja yang lebih dulu sudah siap — meja itu kehilangan 1 hati.'],
    legend: 'Sifat pengunjung', lSabar: 'Sabar', lNormal: 'Normal', lGalak: 'Pemarah',
  },
  en: {
    back: '← Games', title: "Oma's Eatery", tagline: "Help Oma Maya save her eatery. Single player, works offline, saves automatically.",
    newGame: 'New game', yourName: "Oma's grandchild (your name)", namePh: 'e.g. Marcus', who: "Oma's grandchild", boy: 'Boy', girl: 'Girl',
    cont: (d) => `Continue (Day ${d})`, overwriteQ: 'A new game will erase your current save. Continue?', oldReset: 'Your old v0.1 save was reset because the rules changed.',
    backup: 'Backup code', backupHint: 'Copy this code to move your save to another phone, or in case the browser storage is cleared.', copy: 'Copy code', copied: 'Code copied.', importLbl: 'Paste a backup code', importBtn: 'Use code', imported: 'Save restored.',
    needName: 'Enter a name first.', skip: 'Skip', next: 'Next ▸',
    day: (d) => `Day ${d}`, dayOf: (d, n) => `Day ${d} of ${n}`, goalTitle: 'Rent arrears', goal: (m, t, left) => `Money ${rp(m)} of ${rp(t)} · ${left} days left`, goalExt: 'Extra time from Oma (10% fine)',
    tasksTitle: "📋 Today's tasks", menuToday: "Today's menu", open: '🏪 Open the eatery!', shop: '🛒 Shop',
    task: { serve: (t) => `Serve ${t.n} groups`, noAngry: () => 'No one walks out (serve at least 5)', earn: (t) => `Earn at least ${rp(t.n)}`, dish: (t) => `Sell ${t.n} ${dishName(t.dish)}`, happy: (t) => `${t.n} groups leave with 3 hearts`, order: () => 'No serving out of order (serve at least 5)' },
    ev: {
      omaOff: ['🧓', 'Oma is at a family gathering today. You run the till: tap the cashier desk to take payments.'],
      blogger: ['📷', 'Food blogger Dita visits today. Her review counts 3× towards your rating — good or bad.'],
      hujan: ['🌧️', 'Rain all day. Fewer walk-in guests; more ride-hailing orders (if you have the pickup area).'],
      gajian: ['💸', 'Payday! Bigger tips today.'],
      arisan: ['👨‍👩‍👧', 'Neighbourhood gathering: many families with big orders.'],
      kantor: ['💼', 'Office lunch rush: many guests in a hurry.'],
      pasokan: (d) => ['📦', `Late delivery: ${dishName(d)} is sold out today.`],
    },
    pause: 'Paused', resume: '▶ Resume', quitDay: 'Quit (today restarts)', quitQ: 'Quit the shift? Today will restart from the beginning.', clearQ: (n) => `✖ Cancel ${n} tasks`, music: 'Music', sfx: 'Sound effects',
    closed: 'Doors closed — finish your guests',
    hint: { seat: 'Tap a guest in the waiting area, then tap an empty table.', pickTable: 'Tap an empty table that blinks green.', order: '✋ Tap the table to take the order.', plate: 'Tap a plate on the pass (number = table), then tap that table. ★ = earliest order.', dirty: 'Tap a dirty table to clean it.', kasir: '💰 Oma is away: tap the cashier to take payments.', ojol: '🛵 Bring the bag to the pickup area.', idle: 'Tap several tasks in a row — the grandchild does them one by one.' },
    reportTitle: (d) => `Day ${d} summary`, served: 'Served', lost: 'Walked out', revenue: 'Revenue', tips: 'incl. tips', ingredients: 'Ingredients', dailyCost: 'Power & gas', wages: 'Wages', bonus: 'Task bonus', profit: "Today's profit", total: 'Money now', ratingNow: 'Rating', combo: 'Best combo', skips: 'Out of order', happy: 'Left with 3 hearts',
    toShop: 'To the shop ▸', nextDay: (d) => `Start day ${d} ▸`,
    shopTitle: 'Shop', owned: 'Owned', buy: 'Buy', recruit: 'Hire', locked: (d) => `Available on day ${d}`, needItem: (x) => `Needs ${x}`, noMoney: 'Not enough money.', bought: 'Bought!', perDay: (w) => `wage ${rp(w)}/day`,
    items: {
      kompor2: ['Second stove', 'The kitchen cooks 3 dishes at once.'], kipas: ['Electric fan', 'Guests lose patience 20% slower.'], nampan: ['Big tray', 'Carry 3 plates at once.'],
      soto: ['Soto Ayam recipe', "A new dish from Oma's recipe book. 18k, cooks in 5 s."], bangku: ['Long waiting bench', 'The waiting area fits 5 groups and they are more patient.'], sepatu: ['Sneakers', 'Walk 30% faster.'],
      ricecooker: ['Big rice cooker', 'Nasi Uduk ready in 1.5 s.'], sari: ['Sari', 'Cleans one dirty table every 4 seconds.'], spanduk: ['Banner', '15% more guests.'],
      jeruk: ['Es Jeruk recipe', 'New drink, 7k.'], ojol: ['Ride-hailing pickup area', 'Unlocks takeaway orders picked up by drivers.'], meja5: ['5th table', 'One more table.'],
      kompor3: ['Third stove', 'The kitchen cooks 4 dishes at once.'], dekor: ['Decorations', 'Rating +0.3 and tips +10%.'], bubur: ['Bubur Ayam recipe', 'New dish, 15k, cooks in 4.5 s.'], meja6: ['6th table', 'Yet another table.'],
    },
    dishes: { teh: 'Sweet Tea', uduk: 'Nasi Uduk (coconut rice)', goreng: 'Gorengan (fritters)', soto: 'Soto Ayam (chicken soup)', jeruk: 'Es Jeruk (iced orange)', bubur: 'Bubur Ayam (rice porridge)' },
    winTitle: '🎉 Rent paid off!', winText: (t) => `You paid ${rp(t)}. Oma's eatery is saved! Chapter 2 (the shophouse) arrives in a later version.`,
    extTitle: '⏳ Not quite enough…', extText: (t) => `Oma gives you 5 more days. The target rises to ${rp(t)} (10% fine).`,
    failTitle: '😢 The eatery closes for now', failText: 'Not enough money. You replay Chapter 1 from day 1 with 200k extra; everything you bought is kept.', retry: 'Replay Chapter 1',
    rulesTitle: 'How to play', rules: ['Tap a guest in the waiting area, then an empty table. They walk there themselves.', 'Tap a table with a raised hand ✋: the grandchild walks over to take the order and the kitchen starts cooking.', 'Cooked plates appear on the pass with the table number. Tap the plate, then the table.', 'After eating, guests pay at the cashier (Oma). Tap the dirty table to clean it.', 'You can queue up to 5 taps; the grandchild does them one by one.', "Serving order: do not serve a later order first while an earlier table's food is already ready — that table loses 1 heart."],
    legend: 'Guest temper', lSabar: 'Patient', lNormal: 'Normal', lGalak: 'Short-tempered',
  },
};
const t = makeT(STR);
function rp(v) { v = Math.round(v); const en = getLang() === 'en'; return (en ? '' : 'Rp') + (Math.abs(v) >= 1000 ? (v / 1000).toLocaleString(en ? 'en-US' : 'id-ID', { maximumFractionDigits: 2 }) + (en ? 'm' : ' jt') : v + (en ? 'k' : 'rb')); }
const dishName = (d) => t('dishes')[d];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(m, ms = 2200) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = m; document.body.appendChild(el); setTimeout(() => el.remove(), ms); }

// ---------- cerita ----------
// [tokoh, teks, ekspresi]; tokoh 'me' = cucu
function scenesFor(day, save) {
  const n = save.name; const en = getLang() === 'en';
  const S = {
    1: en ? [['oma', `${n}! You finally came home.`, 'senang'], ['me', "Oma, why is the eatery so quiet? And what's this letter?", 'bicara'], ['oma', "It's the rent bill. Oma is behind on payments… If it isn't paid off within 30 days, the eatery has to close.", 'cemas'], ['oma', "My knees aren't what they used to be. I'll stay at the till; you seat the guests, take orders, serve and clean up.", 'bicara'], ['me', 'Leave it to me, Oma!', 'senang']]
      : [['oma', `${n}! Akhirnya pulang juga.`, 'senang'], ['me', 'Oma, kok warungnya sepi? Terus surat ini apa?', 'bicara'], ['oma', 'Itu tagihan sewa. Oma nunggak… Kalau dalam 30 hari belum lunas, warung ini harus tutup.', 'cemas'], ['oma', 'Lutut Oma sudah tidak sekuat dulu. Oma jaga kasir, kamu yang mendudukkan tamu, mencatat pesanan, mengantar, dan membereskan meja.', 'bicara'], ['me', 'Serahkan padaku, Oma!', 'senang']],
    3: en ? [['oma', "Look what I found in my old recipe book: Opa's favourite Soto Ayam!", 'senang'], ['oma', 'Buy the recipe in the shop and we can sell it.', 'bicara']]
      : [['oma', 'Lihat, Oma menemukan resep di buku lama: Soto Ayam kesukaan Opa!', 'senang'], ['oma', 'Beli resepnya di toko, nanti kita jual.', 'bicara']],
    4: en ? [['ucok', 'Morning, Oma Maya! Market prices went up, but for you I keep the regular price.'], ['me', 'Thanks, Bang Ucok! Some guests get angry fast though…', 'cemas'], ['oma', 'Look at the little face above each guest: green is patient, yellow is normal, red is short-tempered. Serve the red ones first.', 'bicara']]
      : [['ucok', 'Pagi, Oma Maya! Harga di pasar naik, tapi buat Oma saya kasih harga langganan.'], ['me', 'Makasih, Bang Ucok! Tapi ada tamu yang cepat sekali marah…', 'cemas'], ['oma', 'Lihat wajah kecil di atas kepala tamu: hijau penyabar, kuning biasa, merah pemarah. Dahulukan yang merah.', 'bicara']],
    5: en ? [['sari', "Hi, I'm Sari from next door. Could I help clean the tables? A daily wage is enough."], ['oma', 'That would help a lot. You can hire Sari in the shop.', 'senang']]
      : [['sari', 'Permisi, saya Sari, tetangga sebelah. Boleh saya bantu membereskan meja? Gaji harian saja cukup.'], ['oma', 'Wah, sangat membantu. Kamu bisa merekrut Sari di toko.', 'senang']],
    6: en ? [['rt', 'Have you heard? Resto Kilat, that fast-food chain, wants to open at the end of the alley.'], ['oma', 'Then we need more customers. Ride-hailing drivers pass by all day — maybe we should set up a pickup corner.', 'cemas']]
      : [['rt', 'Sudah dengar? Resto Kilat, jaringan cepat saji itu, mau buka di mulut gang.'], ['oma', 'Berarti kita perlu lebih banyak pelanggan. Ojol lewat sepanjang hari — mungkin kita buat pojok ojol.', 'cemas']],
    7: en ? [['dita', "Hello! I'm Dita from 'Makan Terus'. Today I'm reviewing this eatery…"], ['oma', 'A food blogger! Look for the 📷 above her head and treat her well.', 'bicara']]
      : [['dita', 'Halo! Saya Dita dari "Makan Terus". Hari ini saya mau mengulas warung ini…'], ['oma', 'Blogger kuliner! Cari tanda 📷 di atas kepalanya dan layani sebaik mungkin.', 'bicara']],
    8: en ? [['oma', `${n}, Oma has a family gathering today. Can you run the till as well?`, 'bicara'], ['me', "I'll tap the cashier whenever someone wants to pay. Got it!", 'senang']]
      : [['oma', `${n}, hari ini Oma ada arisan keluarga. Kamu bisa sekalian pegang kasir?`, 'bicara'], ['me', 'Aku ketuk kasir setiap ada yang mau bayar. Siap!', 'senang']],
  };
  return S[day] || null;
}
const NAME = { oma: 'Oma Maya', sari: 'Mbak Sari', ucok: 'Bang Ucok', rt: 'Pak RT', dita: 'Dita' };
const portraitCache = {};
function portraitHtml(who, expr) {
  if (who === 'oma' || who === 'me') { const base = who === 'oma' ? 'oma' : save.gender; return `<img src="img/${base}-${expr || 'bicara'}.webp" alt="">`; }
  if (!portraitCache[who]) { const sp = castSprite(who); const c = document.createElement('canvas'); c.width = sp.width * 8; c.height = sp.height * 8; const cg = c.getContext('2d'); cg.imageSmoothingEnabled = false; cg.drawImage(sp, 0, 0, c.width, c.height); portraitCache[who] = c.toDataURL(); }
  return `<img src="${portraitCache[who]}" style="image-rendering:pixelated" alt="">`;
}

// ---------- keadaan ----------
let save = LS.get('wo_save');
if (save && save.v !== E.VERSION_SAVE) { save = null; LS.set('wo_save', null); setTimeout(() => toast(t('oldReset'), 3500), 400); }
const UI = { screen: 'home', scene: null, sceneI: 0, after: null, shift: null, tasks: null, report: null, paused: false, raf: 0, last: 0, gender: LS.get('wo_gender', 'cowo'), fromReport: false, pops: [], evSeen: -1 };
const persist = () => { if (save) LS.set('wo_save', save); };
function go(screen) { UI.screen = screen; render(); }
function startScene(lines, after) { if (!lines) return after(); UI.scene = lines; UI.sceneI = 0; UI.after = after; go('scene'); }
function toDayStart() {
  const lines = save.seenScenes[save.day] ? null : scenesFor(save.day, save);
  if (lines) { save.seenScenes[save.day] = true; persist(); }
  startScene(lines, () => { UI.tasks = E.dailyTasks(save); go('daystart'); });
}

// ---------- kanvas ----------
const LW = L.W, LH = L.H;
const off = document.createElement('canvas'); off.width = LW; off.height = LH; const g = off.getContext('2d');
let bg = null, view = null, vctx = null;
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
function shadow(c, x, y, w) { c.fillStyle = '#0000002e'; c.beginPath(); c.ellipse(x, y, w, 2.5, 0, 0, 7); c.fill(); }
function bakeRoom(cfg, owned) {
  const cv = document.createElement('canvas'); cv.width = LW; cv.height = LH; const c = cv.getContext('2d');
  for (let y = 50; y < LH; y += 10) for (let x = 0; x < LW; x += 10) { R(c, x, y, 10, 10, ((x + y) / 10) % 2 ? '#d2ae84' : '#c59f76'); if ((x * 7 + y * 13) % 5 === 0) R(c, x + 3, y + 4, 2, 1, '#b8916a'); R(c, x, y, 10, 1, '#b8916a55'); }
  R(c, 0, 0, LW, 50, '#efe1c2'); for (let x = 0; x < LW; x += 8) R(c, x, 0, 1, 30, '#e5d4b0'); R(c, 0, 30, LW, 18, '#9a6440'); for (let x = 0; x < LW; x += 10) R(c, x, 30, 1, 18, '#7d4f31'); R(c, 0, 30, LW, 2, '#b37a50'); R(c, 0, 48, LW, 2, '#5f3c25');
  R(c, 70, 4, 44, 22, '#5f3c25'); R(c, 72, 6, 40, 18, '#7fb6d8'); R(c, 72, 6, 40, 6, '#95c6e3'); R(c, 91, 6, 2, 18, '#5f3c25'); R(c, 72, 14, 40, 2, '#5f3c25');
  [40, 140].forEach(lx => { R(c, lx, 0, 1, 6, '#444'); R(c, lx - 3, 6, 7, 3, '#f2c94c'); c.fillStyle = '#fff3c440'; c.beginPath(); c.ellipse(lx, 16, 18, 9, 0, 0, 7); c.fill(); });
  R(c, 118, 5, 24, 20, '#5f3c25'); R(c, 119, 6, 22, 18, '#2f4234'); for (let i = 0; i < 4; i++) R(c, 121, 9 + i * 4, 12 + (i % 2) * 6, 1, '#e8e8d8');
  if (owned.dekor) { R(c, 6, 4, 14, 8, '#7a4b30'); R(c, 7, 5, 12, 6, '#7fbf8f'); R(c, 9, 8, 8, 3, '#3f7f4f'); R(c, 150, 2, 12, 10, '#7a4b30'); R(c, 151, 3, 10, 8, '#e8b04a'); }
  if (owned.kipas) { R(c, 61, 6, 4, 4, '#5a5a66'); R(c, 54, 7, 18, 2, '#9aa1ad'); R(c, 62, 1, 2, 14, '#9aa1ad'); }
  // meja terima makanan (dapur di belakang)
  R(c, 2, 12, 58, 26, '#5f3c25'); R(c, 4, 14, 54, 18, '#2a1f24');
  R(c, 0, 34, 62, 10, '#a06a43'); R(c, 0, 34, 62, 2, '#c98e5f'); R(c, 0, 43, 62, 1, '#5f3c25');
  // kasir
  R(c, 140, 26, 40, 20, '#7a4b30'); R(c, 140, 26, 40, 3, '#a8693f'); R(c, 140, 45, 40, 1, '#4e2f1d'); R(c, 146, 18, 16, 9, '#3b3f4a'); R(c, 148, 20, 12, 3, '#7fe0a0'); R(c, 166, 22, 9, 5, '#e8e8e8');
  const plant = (x, y) => { R(c, x + 1, y + 10, 8, 7, '#b5562e'); R(c, x + 1, y + 10, 8, 1, '#d17045'); c.drawImage(bake(['..gg..', '.gggg.', 'gggggg', 'g.gg.g', '..gg..', '...g..', '...g..', '...g..'], { g: '#3f9b4f' }), x, y); };
  plant(124, 30); plant(2, 228); if (owned.dekor) { plant(166, 228); plant(66, 30); }
  for (let i = 0; i < 6; i++) {
    const tb = L.tables[i]; const x = tb.x, y = tb.y;
    if (i >= cfg.tables) { c.strokeStyle = '#a07d5a'; c.setLineDash([2, 2]); c.strokeRect(x + 0.5, y + 0.5, 29, 12); c.setLineDash([]); continue; }
    shadow(c, x + 15, y + 20, 17);
    [[x - 8, y], [x + 31, y]].forEach(([cx, cy]) => { R(c, cx, cy - 8, 7, 6, '#7a4b30'); R(c, cx, cy - 8, 7, 1, '#a8693f'); R(c, cx, cy - 2, 7, 6, '#95603c'); R(c, cx, cy - 2, 7, 1, '#b07a4e'); R(c, cx, cy + 4, 1, 6, '#4e2f1d'); R(c, cx + 6, cy + 4, 1, 6, '#4e2f1d'); });
  }
  const slots = cfg.waitSlots === 5 ? L.wait5 : L.wait3; const bx2 = slots[slots.length - 1] + 22;
  R(c, 2, 246, bx2 - 2, 2, '#8a5a3b'); R(c, 2, 276, bx2 - 2, 7, '#7a4b30'); R(c, 2, 276, bx2 - 2, 2, '#a8693f');
  for (const sx of slots) { R(c, sx, 266, 18, 10, '#5c8fbf'); R(c, sx, 266, 18, 2, '#7fb0dc'); }
  R(c, 4, 283, 2, 5, '#4e2f1d'); R(c, bx2 - 4, 283, 2, 5, '#4e2f1d');
  const o = L.ojol;
  if (cfg.ojol) { R(c, o.x, o.y, o.w, o.h, '#dcefdf'); for (let i = 0; i < o.w; i += 6) { R(c, o.x + i, o.y, 3, 2, '#2f9e5a'); R(c, o.x + i, o.y + o.h - 2, 3, 2, '#2f9e5a'); } R(c, 152, 252, 24, 20, '#8a5a3b'); R(c, 152, 261, 24, 2, '#5f3c25'); R(c, 152, 252, 24, 2, '#a8693f'); }
  else { c.globalAlpha = 0.35; R(c, o.x, o.y, o.w, o.h, '#9aa1ad'); c.globalAlpha = 1; c.drawImage(icon('lock'), o.x + 29, o.y + 20); }
  R(c, 76, 300, 36, 10, '#5f3c25'); R(c, 78, 302, 32, 8, '#9fd0e8'); R(c, 93, 302, 2, 8, '#5f3c25'); R(c, 66, 296, 56, 4, '#a65b45');
  return cv;
}
function tableTop(c, x, y, glow) {
  R(c, x - 1, y - 1, 32, 15, glow ? '#3fd68a' : OUT); R(c, x, y, 30, 13, '#95603c'); R(c, x, y, 30, 2, '#b8814f'); R(c, x + 3, y + 3, 24, 7, '#f4f0e6'); for (let i = x + 3; i < x + 27; i += 4) R(c, i, y + 3, 2, 7, '#e86a6a44');
  R(c, x + 2, y + 14, 2, 7, '#4e2f1d'); R(c, x + 26, y + 14, 2, 7, '#4e2f1d');
}
function memberSprite(cu, m, dir, walk, seated) {
  const kid = cu.kind === 'family' && m === 1; const look = m === 0 ? cu.look : (cu.look * 7 + 13) % 1000;
  return sprite(`c${cu.kind}${look}${kid ? 'k' : ''}`, lookPal(look, cu.kind), stylesFor(cu.kind, look, m), dir, walk, seated, kid);
}
function dirOf(ent) { if (!ent.path || !ent.path.length) return null; const [tx, ty] = ent.path[0]; const dx = tx - ent.x, dy = ty - ent.y; if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left'; return dy > 0 ? 'down' : 'up'; }
function drawSprite(sp, x, y, flip) { if (flip) { g.save(); g.translate(Math.round(x) + sp.width, Math.round(y)); g.scale(-1, 1); g.drawImage(sp, 0, 0); g.restore(); } else g.drawImage(sp, Math.round(x), Math.round(y)); }
function drawWalker(cu, s) {
  const d = dirOf(cu) || (cu.state === 'kasirQ' ? 'up' : cu.state === 'ojolWait' ? 'right' : 'down');
  const moving = !!(cu.path && cu.path.length); const walk = moving && Math.floor(s.t * 6) % 2 === 1;
  const side = d === 'left' || d === 'right';
  const offs = cu.size === 2 ? (cu.state === 'wait' ? [[-5, 0], [6, 1]] : [[0, 0], side ? [d === 'right' ? -9 : 9, 1] : [7, -3]]) : [[0, 0]];
  const order = cu.size === 2 && offs[1][1] < 0 ? [1, 0] : [0, 1];
  for (const m of order.slice(0, cu.size)) {
    const kid = cu.kind === 'family' && m === 1; const sp = memberSprite(cu, m, d === 'left' ? 'right' : d, walk, false);
    const [ox, oy] = offs[m]; const x = cu.x + ox, y = cu.y + oy;
    shadow(g, x, y, kid ? 4 : 6); drawSprite(sp, x - sp.width / 2, y - sp.height + 1, d === 'left');
  }
  if (cu.angry) g.drawImage(icon('steam'), cu.x + 4, cu.y - 30);
}
function overlayFor(cu, s, ax, ay) { // emotikon sifat + hati kesabaran (+ ikon kategori)
  g.drawImage(icon(cu.temper), ax, ay);
  const h = E.hearts(cu); for (let i = 0; i < 3; i++) g.drawImage(icon(i < h ? 'heart' : 'heartOff'), ax + 10 + i * 5, ay + 2);
  const cat = cu.kind === 'buru' ? 'jam' : cu.kind === 'blogger' ? 'kamera' : null; if (cat) g.drawImage(icon(cat), ax + 26, ay + 1);
  if (s.t - cu.skipT < 1.6) g.drawImage(icon('puff'), ax + 12, ay - 8 + Math.round(Math.sin(s.t * 12)));
}
function bubble(x, y, items, num) {
  const w = items.length * 9 + 3 + (num ? 7 : 0);
  R(g, x - 1, y - 1, w + 2, 10, OUT); R(g, x, y, w, 8, '#ffffff'); R(g, x + 3, y + 9, 3, 1, OUT); R(g, x + 4, y + 8, 1, 1, '#ffffff');
  let ix = x + 1; if (num) { badgeNum(g, num, x + 1, y); ix += 7; }
  items.forEach((it, i) => g.drawImage(icon(it), ix + i * 9, y));
}
function renderShift() {
  const s = UI.shift; const cfg = s.cfg;
  g.drawImage(bg, 0, 0);
  if (cfg.ev === 'hujan') { g.fillStyle = '#e3f2fb'; for (let i = 0; i < 12; i++) g.fillRect(Math.round(73 + i * 3.3), Math.round(7 + ((i * 7 + s.t * 30) % 14)), 1, 3); }
  for (let i = 0; i < cfg.cooks; i++) {
    const x = 6 + i * 13, ck = s.cooking[i]; R(g, x, 20, 10, 7, ck ? '#b8bec8' : '#6d737e'); R(g, x - 1, 19, 12, 2, '#8d939e');
    if (ck) { R(g, x, 29, 10, 2, '#3a2b2b'); R(g, x, 29, Math.max(0, Math.round(10 * (1 - ck.left / ck.total))), 2, '#ff9f43'); if (Math.floor(s.t * 4 + i) % 2) g.drawImage(icon('steam'), x + 3, 13); }
  }
  const oldest = s.plates.filter(p => s.custs[p.cid].kind !== 'ojol').reduce((m, p) => (m === null || s.custs[p.cid].oseq < s.custs[m.cid].oseq ? p : m), null);
  s.plates.forEach((p, i) => {
    const [px, py] = L.counter.plate(i); R(g, px - 1, py + 4, 11, 3, '#e8e8e8'); R(g, px, py + 6, 9, 1, '#b8bec8');
    g.drawImage(icon(p.table < 0 ? 'bag' : p.dish), px + 1, py - 3);
    badgeNum(g, p.table < 0 ? 'O' : p.table + 1, px + 6, py + 3, p.table < 0 ? '#2f9e5a' : '#3d6fd9');
    if (p === oldest) g.drawImage(icon('spark'), px - 2, py - 6);
  });
  const selecting = s.sel >= 0; const blink = Math.floor(s.t * 3) % 2 === 0;
  s.tables.forEach((tb, i) => {
    const { x, y } = L.tables[i]; const free = tb.cust < 0 && !tb.dirty; const cu = tb.cust >= 0 ? s.custs[tb.cust] : null;
    const seated = cu && ['menu', 'ready', 'food', 'eat'].includes(cu.state);
    if (seated) {
      const bob = cu.state === 'eat' && Math.floor(s.t * 4) % 2 ? -1 : 0;
      drawSprite(memberSprite(cu, 0, 'right', false, true), x - 15, y - 13 + bob, false);
      if (cu.size === 2) { const kid = cu.kind === 'family'; drawSprite(memberSprite(cu, 1, 'right', false, true), x + 31, y - (kid ? 8 : 13) + bob, true); }
    }
    tableTop(g, x, y, selecting && free && blink);
    if (tb.dirty) { g.drawImage(icon('dirty'), x + 11, y + 3); if (blink) g.drawImage(icon('spark'), x + 25, y - 5); }
    if (seated) {
      cu.got.forEach((d, k) => g.drawImage(icon(d), x + 2 + k * 7, y + 3));
      overlayFor(cu, s, x - 3, y - 24);
      if (cu.state === 'menu') g.drawImage(icon('menu'), x + 12, y - 34);
      if (cu.state === 'ready') bubble(x + 9, y - 36 - (Math.floor(s.t * 4) % 2), ['hand']);
      if (cu.state === 'food') bubble(x + 2, y - 36, E.missing(cu), i + 1);
    }
  });
  const ents = [];
  for (const cu of s.custs) if (['enter', 'wait', 'toTable', 'toKasir', 'kasirQ', 'leave', 'enterOjol', 'ojolWait'].includes(cu.state)) ents.push({ y: cu.y, draw: () => drawWalker(cu, s) });
  ents.push({ y: s.cucu.y, draw: () => drawCucu(s) });
  if (!cfg.omaOff) ents.push({ y: 25, draw: () => { const sp = castSprite('oma', 'down', false); drawSprite(sp, 156 - sp.width / 2, 26 - sp.height + Math.round(Math.sin(s.t * 2))); } });
  ents.sort((a, b) => a.y - b.y).forEach(e => e.draw());
  for (const cu of s.custs) {
    if (cu.state === 'wait' || cu.state === 'enter') { overlayFor(cu, s, cu.x - 16, cu.y - 34); if (s.sel === cu.id) g.drawImage(icon('arrow'), cu.x - 3, cu.y - 42 + (Math.floor(s.t * 5) % 2)); }
    if (cu.state === 'kasirQ' && cfg.omaOff) overlayFor(cu, s, cu.x - 26, cu.y - 30);
    if (cu.state === 'ojolWait') { overlayFor(cu, s, cu.x - 16, cu.y - 34); bubble(cu.x - 8, cu.y - 46, E.missing(cu).map(() => 'bag')); }
  }
  if (cfg.omaOff && s.kasirQ.some(id => s.custs[id].state === 'kasirQ')) g.drawImage(icon('coin'), 154, 4 + (Math.floor(s.t * 4) % 2) * 2);
  const cucu = s.cucu; const tasks = [cucu.cur, ...cucu.queue].filter(Boolean); const seen = {};
  tasks.forEach((tk, k) => {
    let p = null;
    if (tk.k === 'table') { const tb = L.tables[tk.i]; p = [tb.x + (tb.x < E.AISLE ? 33 : -6), tb.y - 6]; }
    else if (tk.k === 'plate') { const i = s.plates.findIndex(q => q.id === tk.id); p = i >= 0 ? [L.counter.plate(i)[0] + 1, L.counter.plate(i)[1] + 11] : [L.counter.pick[0], L.counter.pick[1] - 8]; }
    else if (tk.k === 'kasir') p = [142, 10]; else if (tk.k === 'ojol') p = [118, 250];
    if (!p) return; const key = p.join(','); const n = (seen[key] = (seen[key] || 0) + 1);
    badgeNum(g, k + 1, p[0] + (n - 1) * 7, p[1], '#e8a02a');
  });
  UI.pops = UI.pops.filter(pp => s.t - pp.t < 1.2);
  for (const pp of UI.pops) drawNum(pp.text, pp.x, pp.y - (s.t - pp.t) * 18, pp.col);
  vctx.imageSmoothingEnabled = false; vctx.drawImage(off, 0, 0, view.width, view.height);
}
function drawCucu(s) {
  const cu = s.cucu; const d = cu.moving ? (dirOf(cu) || cu.face) : cu.face; const walk = cu.moving && Math.floor(s.t * 7) % 2 === 1;
  const c = CAST[save.gender]; const shoes = !!save.owned.sepatu;
  const sp = sprite('cucu-' + save.gender + (shoes ? 's' : ''), shoes ? { ...c.pal, k: '#d63c3c' } : c.pal, c.style, d === 'left' ? 'right' : d, walk);
  shadow(g, cu.x, cu.y, 6); drawSprite(sp, cu.x - sp.width / 2, cu.y - sp.height + 1, d === 'left');
  cu.hands.forEach((p, k) => { const ix = cu.x - 8 + k * 6, iy = cu.y - 30 - (k % 2) * 3; R(g, ix - 1, iy + 6, 9, 2, '#e8e8e8'); g.drawImage(icon(p.table < 0 ? 'bag' : p.dish), ix, iy); });
}
const PLUS = ['000', '010', '111', '010', '000'];
function drawNum(text, x, y, col) {
  x = Math.round(x); y = Math.round(y); R(g, x - 1, y - 1, text.length * 4 + 1, 7, '#0009');
  [...text].forEach((ch, i) => { if (ch === '+') { g.fillStyle = col; PLUS.forEach((r, j) => [...r].forEach((b, k) => { if (b === '1') g.fillRect(x + i * 4 + k, y + j, 1, 1); })); } else digit(g, ch, x + i * 4, y, col); });
}

// ---------- shift ----------
function startShift() {
  const cfg = E.dayConfig(save); UI.shift = E.newShift(cfg, save.seed + save.day * 1009); UI.paused = false; UI.evSeen = -1; UI.pops = [];
  bg = bakeRoom(cfg, save.owned); go('shift'); A.music(true, false);
  UI.last = performance.now(); cancelAnimationFrame(UI.raf); UI.raf = requestAnimationFrame(loop);
}
function sizeCanvas() {
  view = document.getElementById('cv'); if (!view) return; vctx = view.getContext('2d');
  const dpr = window.devicePixelRatio || 1; const wrap = app.querySelector('.wrap'); const availW = Math.min((wrap ? wrap.clientWidth : window.innerWidth) || 360, window.innerWidth - 8);
  const availH = window.innerHeight - 118; const cssW = Math.max(150, Math.min(availW, availH * LW / LH));
  // lebar penuh; skala piksel tidak harus bulat (pada layar HP yang rapat, selisihnya tidak terlihat)
  const w = Math.round(cssW * dpr); view.width = w; view.height = Math.round(w * LH / LW);
  view.style.width = (view.width / dpr) + 'px'; view.style.height = (view.height / dpr) + 'px';
}
window.addEventListener('resize', () => { if (UI.screen === 'shift') { sizeCanvas(); if (UI.shift) renderShift(); } });
function loop(now) {
  const s = UI.shift; if (UI.screen !== 'shift' || !s) return;
  let dt = Math.min(0.25, (now - UI.last) / 1000) * SPEED; UI.last = now;
  if (!UI.paused) { while (dt > 1e-6) { const st = Math.min(0.1, dt); E.tick(s, st); dt -= st; } }
  handleEvents(s); updateHud(s); renderShift();
  if (s.over) return endShift();
  UI.raf = requestAnimationFrame(loop);
}
function handleEvents(s) {
  for (const e of s.events) {
    if (e._seen) continue; e._seen = true;
    if (e.k === 'pay') { UI.pops.push({ text: '+' + e.v, x: e.x - 6, y: e.y - 34, t: s.t, col: '#ffd23f' }); A.sfx('cash'); }
    else if (e.k === 'angry') { A.sfx('angry'); try { navigator.vibrate?.(60); } catch {} }
    else if (e.k === 'arrive') A.sfx('door'); else if (e.k === 'ready') A.sfx('ready'); else if (e.k === 'order') A.sfx('order');
    else if (e.k === 'serve') A.sfx('serve'); else if (e.k === 'pick') A.sfx('pick'); else if (e.k === 'skip') A.sfx('skip'); else if (e.k === 'clean') A.sfx('clean');
    else if (e.k === 'seat') A.sfx('seat'); else if (e.k === 'full') A.sfx('full');
  }
}
function hintKey(s) {
  if (s.sel >= 0) return 'pickTable';
  if (s.cfg.omaOff && s.kasirQ.some(id => s.custs[id].state === 'kasirQ')) return 'kasir';
  if (s.cucu.hands.some(p => p.table < 0)) return 'ojol';
  if (E.freeTable(s) >= 0 && s.waiting.some(id => id >= 0)) return 'seat';
  if (s.tables.some(tb => tb.cust >= 0 && ['ready', 'menu'].includes(s.custs[tb.cust].state))) return 'order';
  if (s.plates.length || s.cucu.hands.length) return 'plate';
  if (s.tables.some(tb => tb.dirty)) return 'dirty';
  return 'idle';
}
let hudSig = '';
function updateHud(s) {
  const tb = document.querySelector('[data-time]'); if (!tb) return;
  const closed = s.t >= E.DOORS_CLOSE; tb.parentElement.classList.toggle('closed', closed);
  tb.style.setProperty('--p', closed ? `${Math.min(100, ((s.t - E.DOORS_CLOSE) / (E.HARD_END - E.DOORS_CLOSE)) * 100)}%` : `${(s.t / E.DOORS_CLOSE) * 100}%`);
  const live = Math.max(1, Math.min(5, save.rating + s.stats.ratingDelta)).toFixed(1); const qn = s.cucu.queue.length + (s.cucu.cur ? 1 : 0); const hk = hintKey(s);
  const sig = [Math.round(s.stats.revenue), live, s.stats.served, s.stats.lost, qn, closed, hk, Math.ceil(E.DOORS_CLOSE - s.t)].join('|'); if (sig === hudSig) return; hudSig = sig;
  document.querySelector('[data-left]').textContent = closed ? '🔒' : `${Math.max(0, Math.ceil(E.DOORS_CLOSE - s.t))}s`;
  document.querySelector('[data-hud2]').innerHTML = `<span>💰 ${rp(s.stats.revenue)}</span><span>⭐ ${live}</span><span>✅ ${s.stats.served} · 😠 ${s.stats.lost}</span>`;
  const cb = document.querySelector('[data-clear]'); cb.style.visibility = qn ? 'visible' : 'hidden'; cb.textContent = `✖ ${qn}`; cb.setAttribute('aria-label', t('clearQ', qn));
  document.querySelector('[data-hint]').textContent = closed && hk === 'idle' ? t('closed') : t('hint')[hk];
}
function endShift() {
  A.sfx('close'); A.music(true, true);
  const out = E.settleDay(save, UI.shift, UI.tasks); save = out.save; UI.report = out.report; persist();
  if (out.report.chapter === 'win') A.sfx('win');
  setTimeout(() => go('report'), 500);
}
document.addEventListener('visibilitychange', () => {
  const hidden = document.visibilityState === 'hidden'; A.suspend(hidden);
  if (hidden && UI.screen === 'shift' && !UI.paused) { UI.paused = true; render(); }
});
function hit(lx, ly) {
  const s = UI.shift; const cfg = s.cfg;
  for (const cu of s.custs) if ((cu.state === 'wait' || cu.state === 'enter') && lx >= cu.x - 14 && lx <= cu.x + 14 && ly >= cu.y - 36 && ly <= cu.y + 4) return { t: 'select', c: cu.id };
  for (let i = 0; i < s.plates.length; i++) { const [px, py] = L.counter.plate(i); if (lx >= px - 2 && lx <= px + 11 && ly >= py - 8 && ly <= py + 12) return { t: 'plate', id: s.plates[i].id }; }
  if (cfg.omaOff && lx >= 136 && ly <= 62 && ly >= 4) return { t: 'kasir' };
  const o = L.ojol; if (cfg.ojol && lx >= o.x && lx <= o.x + o.w && ly >= o.y - 16 && ly <= o.y + o.h) return { t: 'ojol' };
  for (let i = 0; i < cfg.tables; i++) { const tb = L.tables[i]; if (lx >= tb.x - 15 && lx <= tb.x + 45 && ly >= tb.y - 36 && ly <= tb.y + 24) return { t: 'table', i }; }
  return null;
}
function onCanvasTap(ev) {
  if (UI.paused || !UI.shift) return; ev.preventDefault();
  const r = view.getBoundingClientRect(); const lx = (ev.clientX - r.left) * LW / r.width, ly = (ev.clientY - r.top) * LH / r.height;
  const a = hit(lx, ly); const s = UI.shift;
  if (!a) { s.sel = -1; A.sfx('bad'); return; }
  A.sfx(E.act(s, a) ? 'tap' : 'bad');
}

// ---------- layar lain ----------
function topBar() { return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">${t('back')}</a><span class="brand">${t('title')}</span><span class="right">${langButton()}</span></div>`; }
function goalCard() {
  const tgt = E.chapterTarget(save); const deadline = E.CHAPTER1.days + save.ext; const left = Math.max(0, deadline - save.day + 1);
  return `<div class="card stack"><div class="row"><b class="grow">🏠 ${t('goalTitle')}</b><span class="small muted">${t('dayOf', save.day, deadline)}</span></div>
    <div class="wo-goal"><i style="--p:${Math.min(100, (save.money / tgt) * 100)}%"></i></div><div class="small">${t('goal', save.money, tgt, left)}</div>${save.ext ? `<div class="small" style="color:var(--gold)">${t('goalExt')}</div>` : ''}</div>`;
}
function rulesCard() {
  return `<details class="card"><summary><b>${t('rulesTitle')}</b></summary><div class="small" style="margin-top:8px">${t('rules').map((r, i) => `<p>${i + 1}. ${esc(r)}</p>`).join('')}
    <b>${t('legend')}</b><div class="wo-legend"><div><span>🟢</span>${t('lSabar')}</div><div><span>🟡</span>${t('lNormal')}</div><div><span>🔴</span>${t('lGalak')}</div></div></div></details>`;
}
function audioButtons() { const p = A.audioPref(); return `<button class="btn sm ${p.music ? 'primary' : 'ghost'}" style="width:auto" data-a="music" aria-label="${t('music')}">🎵</button><button class="btn sm ${p.sfx ? 'primary' : 'ghost'}" style="width:auto;margin-left:6px" data-a="sfx" aria-label="${t('sfx')}">🔔</button>`; }
function homeHtml() {
  const gnd = UI.gender;
  return `${topBar()}<div class="stack"><div class="wo-hero" style="background-image:url(img/judul.webp)"><div class="t"><h1>${t('title')}</h1><p>${t('tagline')}</p></div></div>
    ${save ? `<button class="btn gold" data-a="continue">${t('cont', save.day)}</button>` : ''}
    <div class="card stack"><b>${t('who')}</b><div class="wo-gender">
      <button data-a="gender" data-v="cowo" class="${gnd === 'cowo' ? 'on' : ''}"><img src="img/cowo-senang.webp" alt="">${t('boy')}</button>
      <button data-a="gender" data-v="cewe" class="${gnd === 'cewe' ? 'on' : ''}"><img src="img/cewe-senang.webp" alt="">${t('girl')}</button></div>
      <label for="nm">${t('yourName')}</label><input id="nm" maxlength="16" placeholder="${t('namePh')}" value="${esc(LS.get('name') || '')}"><button class="btn primary" data-a="new">${t('newGame')}</button></div>
    <div class="card row"><span class="grow">🔊 ${t('music')} / ${t('sfx')}</span>${audioButtons()}</div>
    <details class="card"><summary><b>💾 ${t('backup')}</b></summary><div class="stack" style="margin-top:8px"><p class="small muted">${t('backupHint')}</p>
      ${save ? `<textarea id="bcode" readonly rows="3" style="width:100%;font-size:11px">${E.exportCode(save)}</textarea><button class="btn" data-a="copy">${t('copy')}</button>` : ''}
      <label for="icode">${t('importLbl')}</label><textarea id="icode" rows="3" style="width:100%;font-size:11px"></textarea><button class="btn" data-a="import">${t('importBtn')}</button></div></details>
    ${rulesCard()}<p class="small muted center">v${VERSION}</p></div>`;
}
function sceneHtml() {
  const [who, text, expr] = UI.scene[UI.sceneI]; const nm = who === 'me' ? save.name : (getLang() === 'en' && who === 'sari' ? 'Sari' : NAME[who]);
  return `${topBar()}<div class="wo-scene"><div class="wo-portrait">${portraitHtml(who, expr)}</div><div class="wo-bubble"><div class="sp">${esc(nm)}</div>${esc(text)}</div>
    <div class="grid2"><button class="btn ghost" data-a="sceneskip">${t('skip')}</button><button class="btn primary" data-a="scenenext">${t('next')}</button></div></div>`;
}
function eventCards() {
  const e = E.dailyEvent(save); const out = []; const ev = t('ev');
  if (e.omaOff) out.push([...ev.omaOff, 'warn']); if (e.blogger) out.push([...ev.blogger, '']);
  if (e.ev) { const v = e.ev === 'pasokan' ? ev.pasokan(e.soldOut) : ev[e.ev]; out.push([...v, e.ev === 'pasokan' ? 'warn' : '']); }
  return out.map(([ic, txt, cls]) => `<div class="wo-ev ${cls}"><span class="ic">${ic}</span><span>${esc(txt)}</span></div>`).join('');
}
const DISH_EMOJI = { teh: '🍵', uduk: '🍚', goreng: '🍤', soto: '🍲', jeruk: '🍹', bubur: '🥣' };
function dayStartHtml() {
  const tasks = UI.tasks.map(tk => `<li class="small">• ${esc(t('task')[tk.id](tk))} <span class="muted">(+${rp(tk.reward)})</span></li>`).join('');
  const cfg = E.dayConfig(save);
  return `${topBar()}<div class="stack"><div class="card center"><h1>${t('day', save.day)}</h1><div class="row" style="justify-content:center;gap:16px"><span>💰 ${rp(save.money)}</span><span>⭐ ${save.rating.toFixed(1)}</span></div>${eventCards()}</div>
    ${goalCard()}<div class="card"><h3>${t('tasksTitle')}</h3><ul class="list">${tasks}</ul></div>
    <div class="card"><h3>${t('menuToday')}</h3><div style="font-size:26px">${cfg.menu.map(d => DISH_EMOJI[d]).join(' ')}</div></div>
    <div class="grid2"><button class="btn" data-a="shop">${t('shop')}</button><button class="btn primary" data-a="open">${t('open')}</button></div>${rulesCard()}</div>`;
}
function shiftHtml() {
  const cfg = UI.shift.cfg;
  return `<div class="wo-hud"><b>${t('day', cfg.day)}${cfg.omaOff ? ' 🧓' : ''}${cfg.ev === 'hujan' ? ' 🌧️' : ''}</b><div class="wo-time"><i data-time></i></div><span data-left></span>
    <button class="ib" data-a="clear" data-clear style="visibility:hidden;width:auto;padding:0 6px">✖</button><button class="ib" data-a="pause" aria-label="${t('pause')}">⏸️</button></div>
    <div class="wo-hud2" data-hud2></div>
    <div class="wo-stage"><canvas id="cv"></canvas></div><div class="wo-hint" data-hint></div>
    ${UI.paused ? `<div class="modal-bg"><div class="modal stack"><h2>${t('pause')}</h2><div class="row"><span class="grow">${t('music')} / ${t('sfx')}</span>${audioButtons()}</div><button class="btn primary" data-a="resume">${t('resume')}</button><button class="btn ghost" data-a="quitday">${t('quitDay')}</button></div></div>` : ''}`;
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
    ${row(t('served'), r.served)}${row(t('lost'), r.lost, r.lost ? 'bad' : '')}${row(t('happy'), r.happy)}${row(t('skips'), r.skips, r.skips ? 'bad' : '')}
    ${row(`${t('revenue')} <span class="small muted">(${t('tips')} ${rp(r.tips)})</span>`, rp(r.revenue))}
    ${row(t('ingredients'), '−' + rp(r.ingredients))}${row(t('dailyCost'), '−' + rp(r.cost))}${r.wages ? row(t('wages'), '−' + rp(r.wages)) : ''}${row(t('bonus'), '+' + rp(r.bonus))}
    ${row(`<b>${t('profit')}</b>`, `<b>${rp(r.profit)}</b>`)}${row(t('total'), rp(save.money))}${row(t('ratingNow'), `<span style="white-space:nowrap">${r.rating.toFixed(2)} (${dr >= 0 ? '+' : ''}${dr.toFixed(2)})</span>`)}${row(t('combo'), r.bestCombo)}</table></div>
    <div class="card"><h3>${t('tasksTitle')}</h3><ul class="list">${tasks}</ul></div>${chapter}
    ${r.chapter === 'fail' ? '' : `<div class="grid2"><button class="btn" data-a="shop">${t('toShop')}</button><button class="btn primary" data-a="nextday">${t('nextDay', save.day)}</button></div>`}</div>`;
}
const SHOP_IC = { kompor2: '🔥', kipas: '🌀', nampan: '🍽️', soto: '🍲', bangku: '🪑', sepatu: '👟', ricecooker: '🍚', sari: '🧹', spanduk: '🚩', jeruk: '🍹', ojol: '🛵', meja5: '🪵', kompor3: '🔥', dekor: '🪴', bubur: '🥣', meja6: '🪵' };
function shopHtml() {
  const items = Object.keys(E.SHOP).sort((a, b) => E.SHOP[a].day - E.SHOP[b].day).map(id => {
    const it = E.SHOP[id]; const [nm, desc] = t('items')[id]; let btn;
    if (save.owned[id]) btn = `<span class="badge">${t('owned')}</span>`;
    else if (save.day < it.day) btn = `<span class="small muted">${t('locked', it.day)}</span>`;
    else if (it.req && !save.owned[it.req]) btn = `<span class="small muted">${t('needItem', t('items')[it.req][0])}</span>`;
    else btn = `<button class="btn sm ${save.money >= it.cost ? 'primary' : ''}" data-a="buy" data-v="${id}">${it.kind === 'staff' ? t('recruit') : t('buy')} ${rp(it.cost)}</button>`;
    return `<div class="wo-item"><span class="ic">${SHOP_IC[id]}</span><div class="grow"><b>${esc(nm)}</b><div class="small muted">${esc(desc)}${it.wage ? ' · ' + t('perDay', it.wage) : ''}</div></div>${btn}</div>`;
  }).join('');
  return `${topBar()}<div class="stack"><div class="card row"><h2 class="grow">🛒 ${t('shopTitle')}</h2><b>💰 ${rp(save.money)}</b></div><div class="card">${items}</div>
    <button class="btn primary" data-a="${UI.fromReport ? 'nextday' : 'backday'}">${UI.fromReport ? t('nextDay', save.day) : '← ' + t('day', save.day)}</button></div>`;
}
function render() {
  const map = { home: homeHtml, scene: sceneHtml, daystart: dayStartHtml, shift: shiftHtml, report: reportHtml, shop: shopHtml };
  app.innerHTML = `<div class="wrap">${map[UI.screen]()}</div>`; document.title = t('title') + ' · MW Games';
  if (UI.screen === 'shift') { sizeCanvas(); hudSig = ''; updateHud(UI.shift); renderShift(); view.addEventListener('pointerdown', onCanvasTap); }
  else if (UI.screen !== 'home') A.music(true, true);
}

// ---------- interaksi ----------
document.addEventListener('pointerdown', () => A.unlock(), { capture: true });
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; const a = el.dataset.a, v = el.dataset.v;
  switch (a) {
    case 'lang': setLang(getLang() === 'id' ? 'en' : 'id'); render(); break;
    case 'gender': UI.gender = v; LS.set('wo_gender', v); render(); break;
    case 'new': {
      const name = (document.getElementById('nm').value || '').trim().slice(0, 16); if (!name) return toast(t('needName'));
      if (save && !confirm(t('overwriteQ'))) return; LS.set('name', name); save = E.newSave(name, UI.gender); persist(); toDayStart(); break;
    }
    case 'continue': toDayStart(); break;
    case 'music': case 'sfx': A.unlock(); A.setPref(a, !A.audioPref()[a]); if (a === 'music' && A.audioPref().music && UI.screen !== 'home') A.music(true, UI.screen !== 'shift'); render(); break;
    case 'copy': { const c = document.getElementById('bcode'); c.select(); try { navigator.clipboard.writeText(c.value); } catch { document.execCommand('copy'); } toast(t('copied')); break; }
    case 'import': { try { save = E.importCode(document.getElementById('icode').value); persist(); toast(t('imported')); render(); } catch (e) { toast(getLang() === 'en' ? 'Invalid backup code.' : e.message); } break; }
    case 'scenenext': if (UI.sceneI < UI.scene.length - 1) { UI.sceneI++; render(); } else UI.after(); break;
    case 'sceneskip': UI.after(); break;
    case 'open': startShift(); break;
    case 'shop': UI.fromReport = UI.screen === 'report'; go('shop'); break;
    case 'backday': go('daystart'); break;
    case 'buy': { try { save = E.buy(save, v); persist(); A.sfx('buy'); toast(t('bought')); render(); } catch (e) { A.sfx('bad'); toast(e.message === 'Uang tidak cukup.' ? t('noMoney') : e.message); } break; }
    case 'nextday': UI.fromReport = false; toDayStart(); break;
    case 'retry': save = E.restartChapter(save); persist(); toDayStart(); break;
    case 'pause': UI.paused = true; render(); break;
    case 'resume': UI.paused = false; UI.last = performance.now(); render(); break;
    case 'clear': if (UI.shift) E.act(UI.shift, { t: 'clear' }); break;
    case 'quitday': if (confirm(t('quitQ'))) { cancelAnimationFrame(UI.raf); UI.shift = null; go('daystart'); } break;
  }
});
app.addEventListener('input', (ev) => { if (ev.target.id === 'nm') LS.set('name', ev.target.value.trim().slice(0, 16)); });
render();
if (MOCK) window.__wo = { UI, E, L, get save() { return save; }, tap(lx, ly) { const r = view.getBoundingClientRect(); return [r.left + lx * r.width / LW, r.top + ly * r.height / LH]; } };
