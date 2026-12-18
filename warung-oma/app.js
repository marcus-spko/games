// Warung Makan Oma v0.3 — tampilan gaya v0.1 (ikon emoji besar, ketuk langsung) + isi baru. 1 pemain, tanpa internet, ID/EN.
import * as E from './engine.js';
import * as A from './audio.js';
import { getLang, setLang, makeT, langButton } from '../js/i18n.js';

const VERSION = '0.3.0';
const app = document.getElementById('app');
const QS = new URLSearchParams(location.search); const MOCK = QS.get('mock') === '1';
const SPEED = MOCK ? Math.max(1, Math.min(20, +QS.get('speed') || 1)) : 1; // khusus uji otomatis
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
};
const FACE = { normal: ['🧑', '👩', '👨', '🧔', '👱‍♀️', '👦', '👧'], family: ['👨‍👩‍👧'], rt: ['👨‍🦳'], blogger: ['🤳'], buru: ['🧑‍💼', '👩‍💼'], ojol: ['🛵'] };
const TEMPER_ICON = { sabar: '😊', normal: '😐', galak: '😠' };
const CAST = { sari: '👩‍🍳', ucok: '🧔', rt: '👨‍🦳', dita: '🤳' };

// ---------- teks dua bahasa ----------
const STR = {
  id: {
    back: '← Game', title: 'Warung Makan Oma', tagline: 'Bantu Oma Maya menyelamatkan warungnya. Main sendiri, tanpa internet, tersimpan otomatis.',
    newGame: 'Mulai baru', yourName: 'Nama cucu Oma (namamu)', namePh: 'contoh: Marcus', who: 'Cucu Oma', boy: 'Cowok', girl: 'Cewek',
    diffTitle: 'Tingkat kesulitan', normal: 'Normal', hard: 'Hard', normalD: 'Lebih santai, cocok untuk mulai', hardD: 'Tamu lebih banyak & cepat marah, target lebih tinggi',
    cont: (d, df) => `Lanjutkan (Hari ${d} · ${df})`, overwriteQ: 'Mulai baru akan menghapus simpanan sekarang. Lanjutkan?', oldReset: 'Simpanan versi lama direset karena aturan permainan berubah.',
    backup: 'Kode cadangan', backupHint: 'Salin kode ini untuk memindahkan simpanan ke HP lain atau berjaga bila memori browser terhapus.', copy: 'Salin kode', copied: 'Kode disalin.', importLbl: 'Tempel kode cadangan', importBtn: 'Pakai kode', imported: 'Simpanan dipulihkan.',
    needName: 'Isi nama dulu.', skip: 'Lewati', next: 'Lanjut ▸', music: 'Musik', sfx: 'Efek suara',
    day: (d) => `Hari ${d}`, dayOf: (d, n) => `Hari ${d} dari ${n}`, goalTitle: 'Tunggakan sewa', goal: (m, t, left) => `Uang ${rp(m)} dari ${rp(t)} · sisa ${left} hari`, goalExt: 'Waktu tambahan dari Oma (denda 10%)',
    tasksTitle: '📋 Tugas hari ini', menuToday: 'Menu hari ini', open: '🏪 Buka warung!', shop: '🛒 Toko',
    task: { serve: (t) => `Layani ${t.n} pelanggan`, noAngry: () => 'Tidak ada pelanggan yang pergi (min. 5 dilayani)', earn: (t) => `Pendapatan minimal ${rp(t.n)}`, dish: (t) => `Jual ${t.n} ${dishName(t.dish)}`, fast: (t) => `Layani ${t.n} pelanggan dengan cepat (≤15 dtk)`, order: () => 'Tanpa salah urutan (min. 5 dilayani)' },
    ev: {
      omaOff: ['🧓', 'Oma izin arisan keluarga hari ini: kamu yang menagih. Ketuk 💰 di meja setelah tamu selesai makan.'],
      blogger: ['🤳', 'Blogger kuliner Dita datang hari ini. Ulasannya berdampak 3× ke rating — baik atau buruk.'],
      hujan: ['🌧️', 'Hujan seharian. Tamu yang datang langsung lebih sedikit; pesanan ojol lebih banyak (bila punya area ojol).'],
      gajian: ['💸', 'Tanggal gajian! Tip lebih besar hari ini.'],
      arisan: ['👨‍👩‍👧', 'Ada arisan di kampung: banyak keluarga dengan pesanan besar.'],
      kantor: ['💼', 'Jam makan siang kantor: banyak tamu buru-buru (🧑‍💼 makan cepat).'],
      pasokan: (d) => ['📦', `Pasokan telat: ${dishName(d)} habis hari ini.`],
    },
    intro: {
      core: ['👵', 'Mulai: dudukkan tamu, masak, ambil ke nampan, lalu antar ke mejanya. Oma menagih otomatis di kasir.'],
      order: ['⭐', 'Aturan baru — urutan: kalau dua meja menunggu menu yang sama, antar dulu ke meja yang duduk lebih awal (ditandai ⭐). Meja yang didahului kehilangan sepertiga kesabaran.'],
      temper: ['😠', 'Aturan baru — sifat tamu: 😊 sabar, 😐 biasa, 😠 cepat marah. Dahulukan yang 😠. Tamu 🧑‍💼 makan lebih cepat.'],
      ojol: ['🛵', 'Area ojol terbuka: pengemudi menunggu di baris 🛵. Masak pesanannya, ambil ke nampan, lalu ketuk slot ojol.'],
      omaOff: ['🧓', 'Hari Oma izin: tidak ada yang menagih otomatis. Ketuk 💰 di meja untuk menerima bayaran.'],
    },
    newRule: 'Aturan baru hari ini',
    introShort: { core: 'Dudukkan → masak → ke nampan → ketuk meja tamu', order: '⭐ = antar ke meja ini dulu', temper: '😠 dahulukan · 😊 lebih sabar', ojol: '🛵 ketuk slot ojol untuk mengantar bungkusan' },
    queue: 'Antrean — ketuk untuk mendudukkan', kitchen: 'Kompor', counter: 'Saji', tray: 'Nampan', ojolRow: 'Ojol', ojolEmpty: 'menunggu ojol', pause: '⏸️', paused: 'Jeda', resume: '▶ Lanjut main', quitDay: 'Keluar (hari ini diulang)', quitQ: 'Keluar dari shift? Hari ini akan diulang dari awal.',
    angry: '😠 pergi', closing: 'Warung tutup!', skipPop: '😤 didahului', omaOffBar: '🧓 Oma izin — ketuk 💰 untuk menagih',
    reportTitle: (d) => `Ringkasan hari ${d}`, served: 'Dilayani', lost: 'Pergi', skips: 'Salah urutan', ojolN: 'Pesanan ojol', revenue: 'Pendapatan', tips: 'termasuk tip', ingredients: 'Bahan', dailyCost: 'Listrik & gas', wages: 'Gaji', bonus: 'Bonus tugas', profit: 'Laba hari ini', total: 'Uang sekarang', ratingNow: 'Rating', combo: 'Kombo terbaik',
    toShop: 'Ke toko ▸', nextDay: (d) => `Mulai hari ${d} ▸`,
    shopTitle: 'Toko', owned: 'Sudah dimiliki', buy: 'Beli', recruit: 'Rekrut', locked: (d) => `Tersedia hari ${d}`, needItem: (x) => `Butuh ${x}`, noMoney: 'Uang tidak cukup.', bought: 'Terbeli!', perDay: (w) => `gaji ${rp(w)}/hari`,
    items: {
      kompor2: ['Kompor kedua', 'Bisa memasak 3 menu sekaligus.'], kipas: ['Kipas angin', 'Pelanggan 25% lebih sabar.'], nampan: ['Nampan besar', 'Bawa 3 makanan sekaligus.'],
      soto: ['Resep Soto Ayam', 'Menu baru dari buku resep Oma. 18rb, masak 5 dtk.'], ricecooker: ['Rice cooker besar', 'Nasi Uduk matang dalam 1,5 dtk.'], bangku: ['Bangku tunggu panjang', 'Antrean muat 7 orang dan mereka 20% lebih sabar.'],
      spanduk: ['Spanduk', 'Pelanggan bertambah 15%.'], sari: ['Mbak Sari (pramusaji)', 'Otomatis mendudukkan pelanggan tiap 3 detik.'],
      jeruk: ['Resep Es Jeruk', 'Minuman baru, 7rb.'], ojol: ['Area ojek online', 'Membuka pesanan bungkus dari pengemudi ojol.'], kompor3: ['Kompor ketiga', 'Bisa memasak 4 menu sekaligus.'],
      dekor: ['Dekorasi warung', 'Rating +0,3 dan tip +10%.'], bubur: ['Resep Bubur Ayam', 'Menu baru, 15rb, masak 4,5 dtk.'],
    },
    dishes: { teh: 'Teh Manis', uduk: 'Nasi Uduk', goreng: 'Gorengan', soto: 'Soto Ayam', jeruk: 'Es Jeruk', bubur: 'Bubur Ayam' },
    winTitle: '🎉 Tunggakan lunas!', winText: (t) => `Kamu membayar ${rp(t)}. Warung Oma selamat! Bab 2 (Ruko) akan hadir di versi berikutnya.`,
    extTitle: '⏳ Belum cukup…', extText: (t) => `Oma memberi waktu 5 hari lagi. Target naik menjadi ${rp(t)} (denda 10%).`,
    failTitle: '😢 Warung tutup sementara', failText: 'Uang belum cukup. Kamu mengulang Bab 1 dari hari 1 dengan modal tambahan 200rb; barang yang sudah dibeli tetap ada.', retry: 'Ulangi Bab 1',
    rulesTitle: 'Cara main', rules: ['Ketuk tamu di antrean (atau meja kosong) untuk mendudukkannya.', 'Ketuk menu di bawah untuk memasak. Makanan matang pindah ke meja saji.', 'Ketuk makanan di meja saji untuk menaruhnya di nampan, lalu ketuk meja tamu yang memesannya.', 'Setelah makan, Oma menagih otomatis. Di hari Oma izin, ketuk 💰 di meja.', 'Cepat = tip lebih besar dan rating naik. Tamu yang menunggu terlalu lama pergi dan rating turun.', 'Aturan urutan (mulai hari 3): dua meja menunggu menu yang sama → antar dulu ke meja ⭐ (duduk lebih awal).'],
    legend: 'Sifat tamu (mulai hari 4)', lSabar: 'Sabar', lNormal: 'Biasa', lGalak: 'Cepat marah',
  },
  en: {
    back: '← Games', title: "Oma's Eatery", tagline: "Help Oma Maya save her eatery. Single player, works offline, saves automatically.",
    newGame: 'New game', yourName: "Oma's grandchild (your name)", namePh: 'e.g. Marcus', who: "Oma's grandchild", boy: 'Boy', girl: 'Girl',
    diffTitle: 'Difficulty', normal: 'Normal', hard: 'Hard', normalD: 'More relaxed, good to start', hardD: 'More guests who anger faster, higher target',
    cont: (d, df) => `Continue (Day ${d} · ${df})`, overwriteQ: 'A new game will erase your current save. Continue?', oldReset: 'Your old save was reset because the rules changed.',
    backup: 'Backup code', backupHint: 'Copy this code to move your save to another phone, or in case the browser storage is cleared.', copy: 'Copy code', copied: 'Code copied.', importLbl: 'Paste a backup code', importBtn: 'Use code', imported: 'Save restored.',
    needName: 'Enter a name first.', skip: 'Skip', next: 'Next ▸', music: 'Music', sfx: 'Sound effects',
    day: (d) => `Day ${d}`, dayOf: (d, n) => `Day ${d} of ${n}`, goalTitle: 'Rent arrears', goal: (m, t, left) => `Money ${rp(m)} of ${rp(t)} · ${left} days left`, goalExt: 'Extra time from Oma (10% fine)',
    tasksTitle: "📋 Today's tasks", menuToday: "Today's menu", open: '🏪 Open the eatery!', shop: '🛒 Shop',
    task: { serve: (t) => `Serve ${t.n} customers`, noAngry: () => 'No customer walks out (serve at least 5)', earn: (t) => `Earn at least ${rp(t.n)}`, dish: (t) => `Sell ${t.n} ${dishName(t.dish)}`, fast: (t) => `Serve ${t.n} customers quickly (≤15 s)`, order: () => 'No serving out of order (serve at least 5)' },
    ev: {
      omaOff: ['🧓', 'Oma is at a family gathering today: you collect payments. Tap 💰 on a table once the guests finish eating.'],
      blogger: ['🤳', 'Food blogger Dita visits today. Her review counts 3× towards your rating — good or bad.'],
      hujan: ['🌧️', 'Rain all day. Fewer walk-in guests; more ride-hailing orders (if you have the pickup area).'],
      gajian: ['💸', 'Payday! Bigger tips today.'],
      arisan: ['👨‍👩‍👧', 'Neighbourhood gathering: many families with big orders.'],
      kantor: ['💼', 'Office lunch rush: many guests in a hurry (🧑‍💼 eat faster).'],
      pasokan: (d) => ['📦', `Late delivery: ${dishName(d)} is sold out today.`],
    },
    intro: {
      core: ['👵', 'Start: seat guests, cook, put dishes on the tray, then serve their table. Oma collects payment at the till automatically.'],
      order: ['⭐', 'New rule — order: when two tables wait for the same dish, serve the one seated earlier first (marked ⭐). The skipped table loses a third of its patience.'],
      temper: ['😠', 'New rule — guest temper: 😊 patient, 😐 normal, 😠 short-tempered. Serve 😠 first. 🧑‍💼 guests eat faster.'],
      ojol: ['🛵', 'Pickup area open: drivers wait in the 🛵 row. Cook their order, put it on the tray, then tap the driver slot.'],
      omaOff: ['🧓', "Oma's day off: nobody collects automatically. Tap 💰 on a table to take payment."],
    },
    newRule: 'New today',
    introShort: { core: 'Seat → cook → tray → tap the guest table', order: '⭐ = serve this table first', temper: '😠 first · 😊 more patient', ojol: '🛵 tap a driver slot to hand over the bag' },
    queue: 'Queue — tap to seat', kitchen: 'Stove', counter: 'Ready', tray: 'Tray', ojolRow: 'Driver', ojolEmpty: 'waiting for drivers', pause: '⏸️', paused: 'Paused', resume: '▶ Resume', quitDay: 'Quit (today restarts)', quitQ: 'Quit the shift? Today will restart from the beginning.',
    angry: '😠 left', closing: 'Closing time!', skipPop: '😤 skipped', omaOffBar: '🧓 Oma is away — tap 💰 to collect',
    reportTitle: (d) => `Day ${d} summary`, served: 'Served', lost: 'Walked out', skips: 'Out of order', ojolN: 'Driver orders', revenue: 'Revenue', tips: 'incl. tips', ingredients: 'Ingredients', dailyCost: 'Power & gas', wages: 'Wages', bonus: 'Task bonus', profit: "Today's profit", total: 'Money now', ratingNow: 'Rating', combo: 'Best combo',
    toShop: 'To the shop ▸', nextDay: (d) => `Start day ${d} ▸`,
    shopTitle: 'Shop', owned: 'Owned', buy: 'Buy', recruit: 'Hire', locked: (d) => `Available on day ${d}`, needItem: (x) => `Needs ${x}`, noMoney: 'Not enough money.', bought: 'Bought!', perDay: (w) => `wage ${rp(w)}/day`,
    items: {
      kompor2: ['Second stove', 'Cook 3 dishes at once.'], kipas: ['Electric fan', 'Customers are 25% more patient.'], nampan: ['Big tray', 'Carry 3 dishes at once.'],
      soto: ['Soto Ayam recipe', "A new dish from Oma's recipe book. 18k, cooks in 5 s."], ricecooker: ['Big rice cooker', 'Nasi Uduk ready in 1.5 s.'], bangku: ['Long waiting bench', 'The queue fits 7 and they are 20% more patient.'],
      spanduk: ['Banner', '15% more customers.'], sari: ['Sari (waitress)', 'Seats a waiting customer every 3 seconds.'],
      jeruk: ['Es Jeruk recipe', 'New drink, 7k.'], ojol: ['Ride-hailing pickup area', 'Unlocks takeaway orders from drivers.'], kompor3: ['Third stove', 'Cook 4 dishes at once.'],
      dekor: ['Decorations', 'Rating +0.3 and tips +10%.'], bubur: ['Bubur Ayam recipe', 'New dish, 15k, cooks in 4.5 s.'],
    },
    dishes: { teh: 'Sweet Tea', uduk: 'Nasi Uduk (coconut rice)', goreng: 'Gorengan (fritters)', soto: 'Soto Ayam (chicken soup)', jeruk: 'Es Jeruk (iced orange)', bubur: 'Bubur Ayam (rice porridge)' },
    winTitle: '🎉 Rent paid off!', winText: (t) => `You paid ${rp(t)}. Oma's eatery is saved! Chapter 2 (the shophouse) arrives in a later version.`,
    extTitle: '⏳ Not quite enough…', extText: (t) => `Oma gives you 5 more days. The target rises to ${rp(t)} (10% fine).`,
    failTitle: '😢 The eatery closes for now', failText: 'Not enough money. You replay Chapter 1 from day 1 with 200k extra; everything you bought is kept.', retry: 'Replay Chapter 1',
    rulesTitle: 'How to play', rules: ['Tap a guest in the queue (or an empty table) to seat them.', 'Tap a dish below to cook it. Cooked dishes move to the ready counter.', 'Tap a ready dish to put it on your tray, then tap the table that ordered it.', 'After eating, Oma collects payment automatically. On her days off, tap 💰 on the table.', 'Fast service = bigger tips and a higher rating. Guests who wait too long walk out and the rating drops.', 'Serving order (from day 3): two tables waiting for the same dish → serve the ⭐ table (seated earlier) first.'],
    legend: 'Guest temper (from day 4)', lSabar: 'Patient', lNormal: 'Normal', lGalak: 'Short-tempered',
  },
};
const t = makeT(STR);
function rp(v) { v = Math.round(v); const en = getLang() === 'en'; return (en ? '' : 'Rp') + (Math.abs(v) >= 1000 ? (v / 1000).toLocaleString(en ? 'en-US' : 'id-ID', { maximumFractionDigits: 2 }) + (en ? 'm' : ' jt') : v + (en ? 'k' : 'rb')); }
const dishName = (d) => t('dishes')[d];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function toast(m, ms = 2200) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = m; document.body.appendChild(el); setTimeout(() => el.remove(), ms); }
function pop(text, color = '#ffd23f') { const el = document.createElement('div'); el.className = 'wo-pop'; el.style.color = color; el.textContent = text; document.body.appendChild(el); setTimeout(() => el.remove(), 1000); }

// ---------- cerita ----------
function scenesFor(day, save) {
  const n = save.name; const en = getLang() === 'en';
  const S = {
    1: en ? [['oma', `${n}! You finally came home.`, 'senang'], ['me', "Oma, why is the eatery so quiet? And what's this letter?", 'bicara'], ['oma', "It's the rent bill. Oma is behind on payments… If it isn't paid off within 30 days, the eatery has to close.", 'cemas'], ['oma', "I'll stay at the till and collect payments. You seat the guests, cook and serve.", 'bicara'], ['me', 'Leave it to me, Oma!', 'senang']]
      : [['oma', `${n}! Akhirnya pulang juga.`, 'senang'], ['me', 'Oma, kok warungnya sepi? Terus surat ini apa?', 'bicara'], ['oma', 'Itu tagihan sewa. Oma nunggak… Kalau dalam 30 hari belum lunas, warung ini harus tutup.', 'cemas'], ['oma', 'Oma jaga kasir dan menagih. Kamu yang mendudukkan tamu, memasak, dan mengantar.', 'bicara'], ['me', 'Serahkan padaku, Oma!', 'senang']],
    3: en ? [['oma', "Look what I found in my old recipe book: Opa's favourite Soto Ayam!", 'senang'], ['oma', 'One more thing: if two tables wait for the same dish, serve whoever sat down first. People notice!', 'bicara']]
      : [['oma', 'Lihat, Oma menemukan resep di buku lama: Soto Ayam kesukaan Opa!', 'senang'], ['oma', 'Satu lagi: kalau dua meja menunggu menu yang sama, antar dulu ke yang duduk lebih awal. Tamu memperhatikan, lho!', 'bicara']],
    4: en ? [['ucok', 'Morning, Oma Maya! Market prices went up, but for you I keep the regular price.'], ['me', 'Thanks, Bang Ucok! Some guests get angry fast though…', 'cemas'], ['oma', 'Look at their faces: 😊 patient, 😐 normal, 😠 short-tempered. Serve the 😠 ones first.', 'bicara']]
      : [['ucok', 'Pagi, Oma Maya! Harga di pasar naik, tapi buat Oma saya kasih harga langganan.'], ['me', 'Makasih, Bang Ucok! Tapi ada tamu yang cepat sekali marah…', 'cemas'], ['oma', 'Lihat wajahnya: 😊 penyabar, 😐 biasa, 😠 cepat marah. Dahulukan yang 😠.', 'bicara']],
    5: en ? [['sari', "Hi, I'm Sari from next door. Could I help seat guests? A daily wage is enough."], ['oma', 'That would help a lot. You can hire Sari in the shop.', 'senang']]
      : [['sari', 'Permisi, saya Sari, tetangga sebelah. Boleh saya bantu mendudukkan tamu? Gaji harian saja cukup.'], ['oma', 'Wah, sangat membantu. Kamu bisa merekrut Sari di toko.', 'senang']],
    6: en ? [['rt', 'Have you heard? Resto Kilat, that fast-food chain, wants to open at the end of the alley.'], ['oma', 'Then we need more customers. Ride-hailing drivers pass by all day — the shop sells a pickup corner now.', 'cemas']]
      : [['rt', 'Sudah dengar? Resto Kilat, jaringan cepat saji itu, mau buka di mulut gang.'], ['oma', 'Berarti kita perlu lebih banyak pelanggan. Ojol lewat sepanjang hari — di toko sekarang ada pojok ojol.', 'cemas']],
    7: en ? [['dita', "Hello! I'm Dita from 'Makan Terus'. Today I'm reviewing this eatery…"], ['oma', 'A food blogger (🤳)! Treat her well — her review counts three times.', 'bicara']]
      : [['dita', 'Halo! Saya Dita dari "Makan Terus". Hari ini saya mau mengulas warung ini…'], ['oma', 'Blogger kuliner (🤳)! Layani sebaik mungkin — ulasannya berdampak tiga kali.', 'bicara']],
    8: en ? [['oma', `${n}, Oma has a family gathering today. Can you collect the payments too?`, 'bicara'], ['me', "I'll tap 💰 whenever a table finishes. Got it!", 'senang']]
      : [['oma', `${n}, hari ini Oma ada arisan keluarga. Kamu bisa sekalian menagih?`, 'bicara'], ['me', 'Aku ketuk 💰 setiap meja selesai makan. Siap!', 'senang']],
  };
  return S[day] || null;
}
const NAME = { oma: 'Oma Maya', sari: 'Mbak Sari', ucok: 'Bang Ucok', rt: 'Pak RT', dita: 'Dita' };
function portraitHtml(who, expr) {
  if (who === 'oma' || who === 'me') return `<img src="img/${who === 'oma' ? 'oma' : save.gender}-${expr || 'bicara'}.webp" alt="">`;
  return `<div style="font-size:120px;line-height:1">${CAST[who]}</div>`;
}

// ---------- keadaan ----------
let save = LS.get('wo_save');
if (save && save.v !== E.VERSION_SAVE) { save = null; LS.set('wo_save', null); setTimeout(() => toast(t('oldReset'), 3500), 400); }
const UI = { screen: 'home', scene: null, sceneI: 0, after: null, shift: null, tasks: null, report: null, paused: false, raf: 0, last: 0, sig: '', gender: LS.get('wo_gender', 'cowo'), diff: LS.get('wo_diff', 'normal'), intro: [], fromReport: false, flash: {} };
const persist = () => { if (save) LS.set('wo_save', save); };
function go(screen) { UI.screen = screen; UI.sig = ''; render(); }
function startScene(lines, after) { if (!lines) return after(); UI.scene = lines; UI.sceneI = 0; UI.after = after; go('scene'); }
function toDayStart() {
  const lines = save.seenScenes[save.day] ? null : scenesFor(save.day, save);
  if (lines) { save.seenScenes[save.day] = true; persist(); }
  startScene(lines, () => { UI.tasks = E.dailyTasks(save); UI.intro = E.introToday(save); go('daystart'); });
}

// ---------- shift ----------
function startShift() {
  if (UI.intro.length) { save = E.markIntro(save, UI.intro); persist(); }
  const cfg = E.dayConfig(save); UI.shift = E.newShift(cfg, save.seed + save.day * 1009); UI.paused = false; UI.flash = {};
  go('shift'); A.music(true, false); UI.last = performance.now(); cancelAnimationFrame(UI.raf); UI.raf = requestAnimationFrame(loop);
}
function loop(now) {
  const s = UI.shift; if (UI.screen !== 'shift' || !s) return;
  let dt = Math.min(0.25, (now - UI.last) / 1000) * SPEED; UI.last = now;
  if (!UI.paused) { while (dt > 1e-6) { const st = Math.min(0.1, dt); E.tick(s, st); dt -= st; } }
  for (const e of s.events) {
    if (e._seen) continue; e._seen = true;
    if (e.k === 'pay') { pop(`+${rp(e.v)}${e.tip ? ' ✨' : ''}`); A.sfx('cash'); }
    else if (e.k === 'angry') { pop(t('angry'), '#ff7a7a'); A.sfx('angry'); try { navigator.vibrate?.(60); } catch {} }
    else if (e.k === 'skip') { pop(t('skipPop'), '#ffb36b'); A.sfx('skip'); UI.flash[e.c] = s.t; }
    else if (e.k === 'arrive') A.sfx('door'); else if (e.k === 'ojol') A.sfx('door'); else if (e.k === 'ready') A.sfx('ready');
    else if (e.k === 'serve') A.sfx('serve'); else if (e.k === 'seat') A.sfx('seat'); else if (e.k === 'full') A.sfx('full');
  }
  if (s.over) return endShift();
  const sig = shiftSig(s); if (sig !== UI.sig) { UI.sig = sig; render(); } else updateBars();
  UI.raf = requestAnimationFrame(loop);
}
function endShift() {
  pop(t('closing'), '#fff'); A.sfx('close'); A.music(true, true);
  const out = E.settleDay(save, UI.shift, UI.tasks); save = out.save; UI.report = out.report; persist();
  if (out.report.chapter === 'win') A.sfx('win');
  setTimeout(() => go('report'), 600);
}
document.addEventListener('visibilitychange', () => { const h = document.visibilityState === 'hidden'; A.suspend(h); if (h && UI.screen === 'shift') { UI.paused = true; UI.sig = ''; render(); } });
const shiftSig = (s) => JSON.stringify([s.queue, s.tables, s.ojolSlots, s.custs.map(c => c.state[0] + c.got.length), s.slots.map(x => (x ? x.dish + (x.left <= 0) : 0)), s.counter, s.tray, UI.paused, Math.floor(s.stats.revenue), Object.keys(UI.flash).filter(k => s.t - UI.flash[k] < 0.6).join()]);
function patienceInfo(s, c) { const max = c.state === 'queue' ? E.patienceQ(s, c) : c.state === 'ojol' ? E.patienceO(s, c) : E.patienceT(s, c); return Math.max(0, 1 - c.wait / max); }
const barCls = (p) => (p < 0.25 ? 'bad' : p < 0.5 ? 'warn' : '');
function updateBars() {
  const s = UI.shift; if (!s) return;
  const tb = document.querySelector('[data-time]'); if (tb) tb.style.setProperty('--p', `${Math.min(100, (s.t / E.SHIFT_SEC) * 100)}%`);
  document.querySelectorAll('[data-pc]').forEach(el => { const c = s.custs[+el.dataset.pc]; const p = patienceInfo(s, c); el.style.setProperty('--p', `${p * 100}%`); el.parentElement.className = 'bar ' + barCls(p); });
  document.querySelectorAll('[data-eat]').forEach(el => { const c = s.custs[+el.dataset.eat]; el.style.setProperty('--p', `${Math.min(100, (c.eat / E.eatTime(c)) * 100)}%`); });
  document.querySelectorAll('[data-slot]').forEach(el => { const sl = s.slots[+el.dataset.slot]; if (sl) el.style.setProperty('--p', `${(1 - sl.left / sl.total) * 100}%`); });
  const left = document.querySelector('[data-left]'); if (left) left.textContent = `${Math.max(0, Math.ceil(E.SHIFT_SEC - s.t))}s`;
}
// meja yang sebaiknya didahulukan untuk isi nampan (duduk paling awal dan membutuhkan menu di nampan)
function priorityTables(s) {
  const out = new Set(); if (!s.cfg.orderRule || !s.tray.length) return out;
  for (const d of new Set(s.tray)) {
    let best = -1, bt = Infinity;
    s.tables.forEach((cid, i) => { if (cid < 0) return; const c = s.custs[cid]; if (c.state === 'seated' && E.missing(c).includes(d) && c.seatedAt < bt) { bt = c.seatedAt; best = i; } });
    const waiting = s.tables.filter(cid => cid >= 0 && s.custs[cid].state === 'seated' && E.missing(s.custs[cid]).includes(d)).length;
    if (best >= 0 && waiting > 1) out.add(best);
  }
  return out;
}
function shiftHtml() {
  const s = UI.shift; const cfg = s.cfg; const face = (c) => FACE[c.kind][c.look % FACE[c.kind].length];
  const tm = (c) => (cfg.tempers && c.kind !== 'ojol' ? `<span class="tm">${TEMPER_ICON[c.temper]}</span>` : '');
  const liveRating = Math.max(1, Math.min(5, save.rating + s.stats.ratingDelta)).toFixed(1); const prio = priorityTables(s);
  const flashing = (id) => s.t - (UI.flash[id] ?? -9) < 0.6;
  const q = s.queue.map(id => { const c = s.custs[id]; return `<div class="wo-q" data-tap="seat" data-v="${id}">${tm(c)}<div class="av">${face(c)}</div><div class="bar"><i data-pc="${id}"></i></div></div>`; }).join('') || `<div class="small muted" style="align-self:center;padding:0 6px">${t('queue')}</div>`;
  const tables = s.tables.map((cid, i) => {
    if (cid < 0) return `<div class="wo-table empty" data-tap="table" data-v="${i}">🪑</div>`;
    const c = s.custs[cid];
    if (c.state === 'paid') { const bill = c.order.reduce((a, d) => a + E.DISHES[d].price, 0); return `<div class="wo-table ${cfg.omaOff ? 'paid' : ''}" data-tap="table" data-v="${i}"><div class="who">${face(c)}</div>${cfg.omaOff ? `<div class="money">💰</div><div class="small" style="position:absolute;bottom:4px;right:8px">${rp(bill)}</div>` : '<div class="small muted" style="margin-top:8px">👵 …</div>'}</div>`; }
    const miss = E.missing(c); const gotLeft = [...c.got];
    const ord = c.order.map(d => { const k = gotLeft.indexOf(d); if (k >= 0) { gotLeft.splice(k, 1); return `<span class="got">${E.DISHES[d].icon}</span>`; } return `<span class="${s.tray.includes(d) && miss.includes(d) ? 'ready' : ''}">${E.DISHES[d].icon}</span>`; }).join('');
    return `<div class="wo-table ${prio.has(i) ? 'prio' : ''} ${flashing(cid) ? 'skip' : ''}" data-tap="table" data-v="${i}">${tm(c)}${prio.has(i) ? '<span class="star">⭐</span>' : ''}${flashing(cid) ? '<span class="puff">😤</span>' : ''}<div class="row" style="gap:4px"><span class="who">${face(c)}</span>${c.state === 'eating' ? '<span>🍽️</span>' : ''}</div><div class="ord">${ord}</div>
      ${c.state === 'eating' ? `<div class="bar"><i data-eat="${cid}" style="background:#4da3ff"></i></div>` : `<div class="bar"><i data-pc="${cid}"></i></div>`}</div>`;
  }).join('');
  const ojol = cfg.ojol ? `<div class="wo-ojol"><span class="small muted" style="width:54px;flex:none">🛵 ${t('ojolRow')}</span>${s.ojolSlots.map((cid, i) => {
    if (cid < 0) return `<div class="wo-oj empty">${t('ojolEmpty')}</div>`; const c = s.custs[cid];
    return `<div class="wo-oj" data-tap="ojol" data-v="${i}">🛵 ${E.missing(c).map(d => `<span class="${s.tray.includes(d) ? 'ready' : ''}">${E.DISHES[d].icon}</span>`).join('')}<div class="bar"><i data-pc="${cid}"></i></div></div>`;
  }).join('')}</div>` : '';
  const slots = s.slots.map((sl, i) => (sl ? `<div class="wo-slot">${E.DISHES[sl.dish].icon}${sl.left <= 0 ? '✓' : ''}<div class="bar" style="width:80%"><i data-slot="${i}" style="background:#ff9f43"></i></div></div>` : `<div class="wo-slot idle">🔥</div>`)).join('');
  const cnt = Array.from({ length: cfg.counter }, (_, i) => (s.counter[i] ? `<div class="wo-cnt" data-tap="pick" data-v="${i}">${E.DISHES[s.counter[i]].icon}</div>` : '<div class="wo-cnt empty"></div>')).join('');
  const tray = Array.from({ length: cfg.tray }, (_, i) => (s.tray[i] ? `<div class="wo-tray" data-tap="unpick" data-v="${i}">${E.DISHES[s.tray[i]].icon}</div>` : '<div class="wo-tray empty"></div>')).join('');
  const menu = cfg.menu.map(d => `<button data-tap="cook" data-v="${d}"><span class="ic">${E.DISHES[d].icon}</span>${esc(dishName(d).split(' (')[0])}<br><span class="muted">${rp(E.DISHES[d].price)}</span></button>`).join('');
  const hk = UI.intro.filter(k => k !== 'omaOff'); const hint = hk.length ? `<div class="wo-hint">${hk.map(k => esc(t('introShort')[k])).join(' · ')}</div>` : '';
  return `<div class="wo-top"><span>${t('day', cfg.day)}${cfg.ev === 'hujan' ? ' 🌧️' : ''}</span><div class="wo-time"><i data-time style="--p:${(s.t / E.SHIFT_SEC) * 100}%"></i></div><span data-left>${Math.ceil(E.SHIFT_SEC - s.t)}s</span><button class="btn sm ghost" style="width:auto;min-height:34px" data-a="pause">${t('pause')}</button></div>
    <div class="row small" style="justify-content:space-between;margin-bottom:6px"><span>💰 ${rp(s.stats.revenue)}</span><span>⭐ ${liveRating}</span><span>✅ ${s.stats.served} · 😠 ${s.stats.lost}</span></div>
    ${cfg.omaOff ? `<div class="wo-oma">${t('omaOffBar')}</div>` : ''}
    <div class="wo-queue">${q}</div><div class="wo-tables">${tables}</div>${ojol}
    <div class="wo-row"><span class="lbl">${t('kitchen')}</span><div class="wo-kitchen" style="flex:1">${slots}</div></div>
    <div class="wo-row"><span class="lbl">${t('counter')}</span><div class="wo-kitchen" style="flex:1">${cnt}</div></div>
    <div class="wo-row"><span class="lbl">${t('tray')}</span><div class="wo-kitchen" style="flex:1">${tray}</div></div>
    <div class="wo-menu">${menu}</div>${hint}
    ${UI.paused ? `<div class="modal-bg"><div class="modal stack"><h2>${t('paused')}</h2><div class="row"><span class="grow">${t('music')} / ${t('sfx')}</span>${audioButtons()}</div><button class="btn primary" data-a="resume">${t('resume')}</button><button class="btn ghost" data-a="quitday">${t('quitDay')}</button></div></div>` : ''}`;
}

// ---------- layar lain ----------
function topBar() { return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">${t('back')}</a><span class="brand">${t('title')}</span><span class="right">${langButton()}</span></div>`; }
function goalCard() {
  const tgt = E.chapterTarget(save); const deadline = E.CHAPTER1.days + save.ext; const left = Math.max(0, deadline - save.day + 1);
  return `<div class="card stack"><div class="row"><b class="grow">🏠 ${t('goalTitle')}</b><span class="small muted">${t('dayOf', save.day, deadline)} · ${t(save.difficulty)}</span></div>
    <div class="wo-goal"><i style="--p:${Math.min(100, (save.money / tgt) * 100)}%"></i></div><div class="small">${t('goal', save.money, tgt, left)}</div>${save.ext ? `<div class="small" style="color:var(--gold)">${t('goalExt')}</div>` : ''}</div>`;
}
function rulesCard() {
  return `<details class="card"><summary><b>${t('rulesTitle')}</b></summary><div class="small" style="margin-top:8px">${t('rules').map((r, i) => `<p>${i + 1}. ${esc(r)}</p>`).join('')}
    <b>${t('legend')}</b><div class="wo-legend"><div><span>😊</span>${t('lSabar')}</div><div><span>😐</span>${t('lNormal')}</div><div><span>😠</span>${t('lGalak')}</div></div></div></details>`;
}
function audioButtons() { const p = A.audioPref(); return `<button class="btn sm ${p.music ? 'primary' : 'ghost'}" style="width:auto" data-a="music" aria-label="${t('music')}">🎵</button><button class="btn sm ${p.sfx ? 'primary' : 'ghost'}" style="width:auto;margin-left:6px" data-a="sfx" aria-label="${t('sfx')}">🔔</button>`; }
function homeHtml() {
  return `${topBar()}<div class="stack"><div class="wo-hero" style="background-image:url(img/judul.webp)"><div class="t"><h1>${t('title')}</h1><p>${t('tagline')}</p></div></div>
    ${save ? `<button class="btn gold" data-a="continue">${t('cont', save.day, t(save.difficulty))}</button>` : ''}
    <div class="card stack"><b>${t('who')}</b><div class="wo-pick">
      <button data-a="gender" data-v="cowo" class="${UI.gender === 'cowo' ? 'on' : ''}"><img src="img/cowo-senang.webp" alt="">${t('boy')}</button>
      <button data-a="gender" data-v="cewe" class="${UI.gender === 'cewe' ? 'on' : ''}"><img src="img/cewe-senang.webp" alt="">${t('girl')}</button></div>
      <b>${t('diffTitle')}</b><div class="wo-pick">
      <button data-a="diff" data-v="normal" class="${UI.diff === 'normal' ? 'on' : ''}">${t('normal')}<small>${t('normalD')}</small></button>
      <button data-a="diff" data-v="hard" class="${UI.diff === 'hard' ? 'on' : ''}">${t('hard')}<small>${t('hardD')}</small></button></div>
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
  const e = E.dailyEvent(save); const ev = t('ev'); const out = [];
  if (e.omaOff) out.push([...ev.omaOff, 'warn']); if (e.blogger) out.push([...ev.blogger, '']);
  if (e.ev) out.push([...(e.ev === 'pasokan' ? ev.pasokan(e.soldOut) : ev[e.ev]), e.ev === 'pasokan' ? 'warn' : '']);
  return out.map(([ic, txt, cls]) => `<div class="wo-ev ${cls}"><span class="ic">${ic}</span><span>${esc(txt)}</span></div>`).join('');
}
function introCards() {
  const keys = UI.intro.filter(k => k !== 'omaOff' || !E.dailyEvent(save).omaOff); if (!keys.length) return '';
  return `<div class="card"><h3>✨ ${t('newRule')}</h3>${keys.map(k => `<div class="wo-ev new"><span class="ic">${t('intro')[k][0]}</span><span>${esc(t('intro')[k][1])}</span></div>`).join('')}</div>`;
}
function dayStartHtml() {
  const tasks = UI.tasks.map(tk => `<li class="small">• ${esc(t('task')[tk.id](tk))} <span class="muted">(+${rp(tk.reward)})</span></li>`).join('');
  const cfg = E.dayConfig(save);
  return `${topBar()}<div class="stack"><div class="card center"><h1>${t('day', save.day)}</h1><div class="row" style="justify-content:center;gap:16px"><span>💰 ${rp(save.money)}</span><span>⭐ ${save.rating.toFixed(1)}</span></div>${eventCards()}</div>
    ${introCards()}${goalCard()}<div class="card"><h3>${t('tasksTitle')}</h3><ul class="list">${tasks}</ul></div>
    <div class="card"><h3>${t('menuToday')}</h3><div style="font-size:28px">${cfg.menu.map(d => E.DISHES[d].icon).join(' ')}</div></div>
    <div class="grid2"><button class="btn" data-a="shop">${t('shop')}</button><button class="btn primary" data-a="open">${t('open')}</button></div>${rulesCard()}</div>`;
}
function reportHtml() {
  const r = UI.report; const row = (l, v, cls = '') => `<tr><td>${l}</td><td class="n ${cls}">${v}</td></tr>`;
  let chapter = '';
  if (r.chapter === 'win') chapter = `<div class="card center" style="border-color:var(--gold)"><h2>${t('winTitle')}</h2><p>${t('winText', E.DIFF[save.difficulty].target)}</p></div>`;
  else if (r.chapter === 'extend') chapter = `<div class="card center"><h2>${t('extTitle')}</h2><p>${t('extText', E.chapterTarget(save))}</p></div>`;
  else if (r.chapter === 'fail') chapter = `<div class="card center"><h2>${t('failTitle')}</h2><p>${t('failText')}</p><button class="btn primary" data-a="retry">${t('retry')}</button></div>`;
  const tasks = UI.tasks.map((tk, i) => `<li class="small">${r.tasksDone[i] ? '✅' : '⬜'} ${esc(t('task')[tk.id](tk))}</li>`).join('');
  const dr = r.rating - r.oldRating;
  return `${topBar()}<div class="stack"><div class="card"><h2>${t('reportTitle', r.day)}</h2><table class="t">
    ${row(t('served'), r.served)}${row(t('lost'), r.lost, r.lost ? 'bad' : '')}${r.day >= E.INTRO.order ? row(t('skips'), r.skips, r.skips ? 'bad' : '') : ''}${r.ojol ? row(t('ojolN'), r.ojol) : ''}
    ${row(`${t('revenue')} <span class="small muted">(${t('tips')} ${rp(r.tips)})</span>`, rp(r.revenue))}
    ${row(t('ingredients'), '−' + rp(r.ingredients))}${row(t('dailyCost'), '−' + rp(r.cost))}${r.wages ? row(t('wages'), '−' + rp(r.wages)) : ''}${row(t('bonus'), '+' + rp(r.bonus))}
    ${row(`<b>${t('profit')}</b>`, `<b>${rp(r.profit)}</b>`)}${row(t('total'), rp(save.money))}${row(t('ratingNow'), `<span style="white-space:nowrap">${r.rating.toFixed(2)} (${dr >= 0 ? '+' : ''}${dr.toFixed(2)})</span>`)}${row(t('combo'), r.bestCombo)}</table></div>
    <div class="card"><h3>${t('tasksTitle')}</h3><ul class="list">${tasks}</ul></div>${chapter}
    ${r.chapter === 'fail' ? '' : `<div class="grid2"><button class="btn" data-a="shop">${t('toShop')}</button><button class="btn primary" data-a="nextday">${t('nextDay', save.day)}</button></div>`}</div>`;
}
const SHOP_IC = { kompor2: '🔥', kipas: '🌀', nampan: '🍽️', soto: '🍲', ricecooker: '🍚', bangku: '🪑', spanduk: '🚩', sari: '👩‍🍳', jeruk: '🍹', ojol: '🛵', kompor3: '🔥', dekor: '🪴', bubur: '🥣' };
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
  if (UI.screen === 'shift') updateBars(); else if (UI.screen !== 'home') A.music(true, true);
}

// ---------- interaksi ----------
document.addEventListener('pointerdown', () => A.unlock(), { capture: true });
// Ketukan di arena shift memakai pointerdown agar tetap responsif walau layar sering diperbarui.
app.addEventListener('pointerdown', (ev) => {
  const el = ev.target.closest('[data-tap]'); if (!el || UI.screen !== 'shift' || UI.paused) return;
  ev.preventDefault(); const s = UI.shift; const v = el.dataset.v; const k = el.dataset.tap;
  const ok = k === 'seat' ? E.act(s, { t: 'seat', c: +v }) : k === 'cook' ? E.act(s, { t: 'cook', dish: v }) : E.act(s, { t: k, i: +v });
  if (!ok) { A.sfx('bad'); el.animate?.([{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], { duration: 150 }); }
  else if (k === 'cook' || k === 'pick' || k === 'unpick') A.sfx('pick');
  UI.sig = '';
});
app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; const a = el.dataset.a, v = el.dataset.v;
  switch (a) {
    case 'lang': setLang(getLang() === 'id' ? 'en' : 'id'); UI.sig = ''; render(); break;
    case 'gender': UI.gender = v; LS.set('wo_gender', v); render(); break;
    case 'diff': UI.diff = v; LS.set('wo_diff', v); render(); break;
    case 'new': {
      const name = (document.getElementById('nm').value || '').trim().slice(0, 16); if (!name) return toast(t('needName'));
      if (save && !confirm(t('overwriteQ'))) return; LS.set('name', name); save = E.newSave(name, UI.gender, UI.diff); persist(); toDayStart(); break;
    }
    case 'continue': toDayStart(); break;
    case 'music': case 'sfx': A.unlock(); A.setPref(a, !A.audioPref()[a]); if (a === 'music' && A.audioPref().music && UI.screen !== 'home') A.music(true, UI.screen !== 'shift'); UI.sig = ''; render(); break;
    case 'copy': { const c = document.getElementById('bcode'); c.select(); try { navigator.clipboard.writeText(c.value); } catch { document.execCommand('copy'); } toast(t('copied')); break; }
    case 'import': { try { save = E.importCode(document.getElementById('icode').value); persist(); toast(t('imported')); render(); } catch (e) { toast(getLang() === 'en' ? 'Invalid backup code.' : e.message); } break; }
    case 'scenenext': if (UI.sceneI < UI.scene.length - 1) { UI.sceneI++; render(); } else UI.after(); break;
    case 'sceneskip': UI.after(); break;
    case 'open': startShift(); break;
    case 'shop': UI.fromReport = UI.screen === 'report'; go('shop'); break;
    case 'backday': UI.intro = E.introToday(save); go('daystart'); break;
    case 'buy': { try { save = E.buy(save, v); persist(); A.sfx('buy'); toast(t('bought')); render(); } catch (e) { A.sfx('bad'); toast(e.message === 'Uang tidak cukup.' ? t('noMoney') : e.message); } break; }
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
