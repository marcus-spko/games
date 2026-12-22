// Juragan Klinik — tampilan (ID/EN) + sambungan antar-HP. 2–6 pemain (minimal 2 manusia), kursi kosong bisa bot. Tanpa mode solo.
// Keadaan publik di game.state; HP host menjalankan aturan; pemain mengirim aksi ke acts/{uid}.

import { TS, MOCK } from '../js/db.js';
import * as E from './engine.js';
import qrcode from '../js/qrcode.mjs';
import { getLang, setLang, makeT } from '../js/i18n.js';
import { sfx, buzz, onChange, animate, slideFrom, freshLog, barButtons } from '../js/sfx.js';
import { keepDetails } from '../js/keep-open.js';

const VERSION = '0.1.1';
const GAME = 'jk';
const app = document.getElementById('app');
const restoreDetails = keepDetails(app);
const HOST_STALE_MS = 30000, BOT_DELAY = 900, OFFER_SEC = 30;
const LS = {
  get(k, d = null) { try { const v = localStorage.getItem('mwg_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mwg_' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('mwg_' + k); } catch {} },
};
const DEFAULT_SETTINGS = { rounds: 15, turnSec: 60, bots: 0 };
const PCOL = ['#ff5a5f', '#4da3ff', '#ffd23f', '#3fd68a', '#c77dff', '#ff9f43'];
const GCOL = { A: '#8d6e63', B: '#4fc3f7', C: '#f06292', D: '#ffb74d', E: '#66bb6a', F: '#5c6bc0' };
const DICE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

// ---------- teks dua bahasa ----------
const NAMES = {
  id: ['START', 'Gang Melati', 'Kartu Pasien', 'Gang Kenanga', 'Laboratorium', 'Ruko Jl. Mawar', 'Ruko Jl. Anggrek', 'Sidak Dinas', 'Ruko Jl. Dahlia', 'Kartu Rujukan',
    'Kompleks Asri', 'Kompleks Harmoni', 'Kompleks Permata', 'Pajak Alat Kesehatan', 'Cuti Bersama', 'Kampus Barat', 'Kampus Timur', 'Kartu Pasien', 'Kampus Utama', 'Apotek',
    'Stadion Utara', 'Kena Sidak!', 'Stadion Selatan', 'Stadion Utama', 'Kartu Rujukan', 'Seminar', 'Bukit Indah', 'Puncak Raya'],
  en: ['START', 'Melati Alley', 'Patient Card', 'Kenanga Alley', 'Laboratory', 'Mawar St. Shophouse', 'Anggrek St. Shophouse', 'Inspection', 'Dahlia St. Shophouse', 'Referral Card',
    'Asri Estate', 'Harmoni Estate', 'Permata Estate', 'Equipment Tax', 'Public Holiday', 'West Campus', 'East Campus', 'Patient Card', 'Main Campus', 'Pharmacy',
    'North Stadium', 'Inspected!', 'South Stadium', 'Main Stadium', 'Referral Card', 'Seminar', 'Bukit Indah Heights', 'Puncak Raya Heights'],
};
const SHORT = {
  id: ['START', 'Melati', 'Pasien', 'Kenanga', '🔬 Lab', 'Mawar', 'Anggrek', '🚨 Sidak', 'Dahlia', 'Rujukan', 'Asri', 'Harmoni', 'Permata', 'Pajak', '🏖️ Cuti', 'Kampus B', 'Kampus T', 'Pasien', 'Kampus U', '💊 Apotek',
    'Stadion U', '👮 Kena Sidak', 'Stadion S', 'Stadion Ut', 'Rujukan', '🎓 Seminar', 'Bukit Indah', 'Puncak Raya'],
  en: ['START', 'Melati', 'Patient', 'Kenanga', '🔬 Lab', 'Mawar', 'Anggrek', '🚨 Inspect', 'Dahlia', 'Referral', 'Asri', 'Harmoni', 'Permata', 'Tax', '🏖️ Holiday', 'W Campus', 'E Campus', 'Patient', 'Main Camp.', '💊 Pharmacy',
    'N Stadium', '👮 Inspected', 'S Stadium', 'Main Stad.', 'Referral', '🎓 Seminar', 'Bukit Indah', 'Puncak Raya'],
};
const STR = {
  id: {
    back: '← Game', title: 'Juragan Klinik', leave: 'Keluar',
    tagline: 'Permainan papan ala monopoli untuk 2–6 pemain: beli lahan klinik, bangun poli dan rumah sakit, kumpulkan biaya konsultasi. Nilai usaha tertinggi setelah putaran terakhir menang. Kursi kosong bisa diisi bot.',
    mock: 'Mode uji: tidak tersambung internet, hanya untuk pengujian.', noServer: 'Tidak tersambung ke server. Game ini butuh internet.', connecting: 'Menyambung ke server…',
    yourName: 'Namamu', namePh: 'contoh: Marcus', groupLabel: 'Grup (untuk peringkat)', noGroup: 'Tanpa grup', change: 'Ubah', newGroup: 'Buat grup baru', create: 'Buat', joinGroupCode: 'Atau masuk grup dengan kode', enter: 'Masuk', playNoGroup: 'Main tanpa grup',
    playTogether: '👥 Main bersama (minimal 2 orang)', createRoom: 'Buat room', bandar: 'Saya jadi Bandar', bandarHint: 'HP ini hanya menjadi layar papan, tidak ikut main.', codePh: 'KODE', join: 'Gabung',
    rulesTitle: 'Cara main singkat',
    rules: ['Pada giliranmu pilih <b>1 dadu</b> (langkah 1–6, lebih terkontrol) atau <b>2 dadu</b> (2–12; dadu kembar = kocok lagi, 3× kembar = Sidak Dinas).',
      'Berhenti di lahan kosong: beli atau lewati. Berhenti di lahan milik orang lain: bayar biaya konsultasi. Kawasan lengkap = biaya dasar ×2 dan boleh membangun Poli (maks. 3) lalu Rumah Sakit.',
      'Laboratorium & Apotek: 4× angka dadu (10× bila memiliki keduanya). Kartu Pasien sering berisi pilihan. Seminar: bayar 50, biaya konsultasimu +25% sampai giliranmu berikutnya.',
      'Kas kurang? Kekurangannya menjadi <b>utang bank</b> (bunga 10% tiap melewati START). Selama berutang tidak bisa membeli atau membangun. Tidak ada yang tersingkir.',
      'Sidak Dinas: maksimal 2 giliran; keluar dengan dadu kembar atau bayar 50. Biaya konsultasi tetap ditarik.',
      'Satu tawaran jual-beli lahan per giliran (lahan tanpa bangunan di kawasannya). Game selesai setelah putaran terakhir; <b>nilai usaha</b> = kas + lahan + bangunan − utang − gadai.'],
    needName: 'Isi namamu dulu.', needGroupName: 'Isi nama grup dulu.', groupCreated: (n, id) => `Grup "${n}" dibuat. Kode grup: ${id}`, groupNotFound: 'Kode grup tidak ditemukan.',
    roomFail: (e) => 'Gagal membuat room' + (e ? ': ' + e : ', coba lagi.'), codeFormat: 'Kode room terdiri dari 4 huruf.', roomNotFound: 'Room tidak ditemukan atau sudah kedaluwarsa.',
    otherGame: 'Kode ini untuk game lain. Buka game itu dari beranda.', kicked: 'Kamu dikeluarkan dari room.', takeoverOk: 'Kamu sekarang host.', takeoverFail: (e) => 'Belum bisa mengambil alih: ' + e,
    sendFail: (e) => 'Gagal mengirim: ' + e, startFail: (e) => 'Gagal memulai: ' + e, saveFail: (e) => 'Gagal menyimpan: ' + e, linkCopied: 'Link disalin.',
    needPlayers: 'Butuh minimal 2 pemain manusia dan maksimal 6 pemain (termasuk bot).',
    roomCode: 'Kode room', group: 'Grup', bandarMode: 'Mode Bandar', showQR: 'Tampilkan QR', hideQR: 'Tutup QR', shareLink: 'Bagikan link', joinRoomText: (c) => `Gabung room ${c}`,
    players: 'Pemain', ready: 'siap', min2: 'min. 2 orang', max6: 'maks. 6', you: 'kamu', host: 'host', kick: 'Keluarkan', bot: 'bot',
    settings: 'Pengaturan', rounds: 'Jumlah putaran', roundsHint: (r) => `Perkiraan ${Math.round(r * 2)}–${Math.round(r * 2.5)} menit untuk 4 pemain.`, turnSec: 'Waktu per giliran (dtk)', turnHint: 'Bila habis, aksi aman dijalankan otomatis (kocok 2 dadu, tidak membeli, selesai giliran).',
    bots: '🤖 Bot', start: 'Mulai', onlyHost: 'Hanya host yang bisa mengubah.', waitHost: 'Menunggu host memulai…', seeRank: 'Lihat peringkat grup', hideRank: 'Tutup peringkat',
    rankTitle: 'Peringkat Juragan Klinik', noGames: 'Belum ada game Juragan Klinik tercatat di grup ini.', thName: 'Nama', thPlayed: 'Main', thWins: 'Menang', thBest: 'Nilai terbaik',
    round: (r, m) => `Putaran ${r}/${m}`, turnOf: (x) => `Giliran ${x}`, yourTurn: '🎯 Giliranmu!', you2: 'kamu',
    roll1: '🎲 1 dadu', roll2: '🎲🎲 2 dadu', roll1h: 'langkah 1–6', roll2h: 'langkah 2–12', jailTitle: '🚨 Kamu tertahan di Sidak Dinas', jailPay: 'Bayar 50 & keluar', jailTry: 'Coba dadu kembar',
    buyQ: (n, p) => `Beli ${n} seharga ${p}?`, buy: 'Beli', skip: 'Lewati', debtNoBuy: 'Kamu masih berutang, jadi belum bisa membeli.', noCash: 'Kas tidak cukup.',
    endTurn: 'Selesai giliran', rollAgain: '🎲 Kocok lagi (dadu kembar)', manage: '🏗️ Kelola lahan', trade: '🤝 Tawar lahan', repay: (v) => `Bayar utang (${v})`,
    myLots: 'Lahanku', noLots: 'Kamu belum punya lahan.', build: (c) => `Bangun (${c})`, sell: (c) => `Jual (+${c})`, mortgage: (c) => `Gadai (+${c})`, unmortgage: (c) => `Tebus (${c})`, close: 'Tutup',
    lvl: ['Lahan', '1 Poli', '2 Poli', '3 Poli', 'Rumah Sakit'], mortgaged: 'digadai',
    tradeTitle: 'Tawar lahan', tradeBuy: 'Beli lahan pemain lain', tradeSell: 'Jual lahanku', pickLot: 'Pilih lahan', price: 'Harga', sendOffer: 'Kirim tawaran', noTradable: 'Tidak ada lahan yang bisa diperjualbelikan.',
    offerToYou: (from, kind, lot, price) => kind === 'buy' ? `${from} ingin membeli ${lot} milikmu seharga ${price}.` : `${from} menawarkan ${lot} kepadamu seharga ${price}.`,
    accept: 'Terima', reject: 'Tolak', waitingOffer: (to) => `Menunggu jawaban ${to}…`, cancelOffer: 'Batalkan tawaran',
    cash: 'Kas', debt: 'Utang', worth: 'Nilai', waiting: (x) => `Menunggu ${x}…`, spectator: 'Kamu menonton.',
    lotInfo: { price: 'Harga', build: 'Biaya bangun', owner: 'Pemilik', none: 'Belum dimiliki', rentBase: 'Dasar (×2 bila kawasan lengkap)', util: 'Biaya: 4× angka dadu, 10× bila memiliki Laboratorium dan Apotek.' },
    sqInfo: { start: 'Dapat 200 setiap melewati START.', jail: 'Sidak Dinas: tertahan maksimal 2 giliran (atau sekadar mampir).', free: 'Bebas, tidak terjadi apa-apa.', gojail: 'Langsung pindah ke Sidak Dinas.', tax: 'Bayar 100.', seminar: 'Boleh ikut seminar: bayar 50, biaya konsultasi +25% sampai giliranmu berikutnya.', card: 'Ambil kartu.' },
    cards: {
      viral: 'Klinikmu viral di media sosial. Terima 100.', repair: 'Alat rusak: bayar 25 per Poli dan 100 per Rumah Sakit.', stadium: 'Pindah ke Stadion Utama (dapat 200 bila melewati START).',
      start: 'Maju ke START dan terima 200.', sidak: 'Kena sidak! Pindah ke Sidak Dinas.', back3: 'Mundur 3 petak.', nearUtil: 'Pindah ke Laboratorium/Apotek terdekat. Bila milik orang lain, bayar 10× angka 1 dadu.',
      accredit: 'Akreditasi lulus! Terima 50 dari setiap pemain.', harvest: 'Pasien membayar dengan hasil kebun. Terima 50.', hkn: 'Hari Kesehatan Nasional: semua pemain menerima 50.',
      vip: 'Pasien VIP minta layanan malam.', baksos: 'Ada ajakan bakti sosial.', insurance: 'Asuransi untuk klinikmu ditawarkan.', trial: 'Kamu diajak ikut uji klinis.', complaint: 'Seorang pasien mengeluh di media sosial.', guest: 'Dokter spesialis tamu bisa diundang.',
    },
    cardOpts: {
      vip: ['Terima: +150, lewati giliran berikutnya', 'Tolak'], baksos: ['Ikut: bayar 50, terima 20 dari setiap pemain', 'Lewati'], insurance: ['Bayar 50 sekarang', 'Ambil risiko: kocok 1 dadu, 1–2 bayar 150'],
      trial: ['Ikut: terima angka 1 dadu × 40', 'Tolak'], complaint: ['Minta maaf & ganti rugi: bayar 60', 'Abaikan: kocok 1 dadu, 1–3 bayar 150'], guest: ['Undang: bayar 80, terima 40 dari setiap pemain', 'Tidak usah'],
    },
    seminarQ: 'Ikut seminar? Bayar 50, biaya konsultasimu +25% sampai giliranmu berikutnya.', seminarYes: 'Ikut (50)', seminarNo: 'Lewati',
    deckName: { pasien: '🩺 Kartu Pasien', rujukan: '📋 Kartu Rujukan' },
    log: {
      roll: (p, d) => `${p} mengocok ${d}`, buy: (p, l, v) => `${p} membeli ${l} (${v})`, rent: (p, o, l, v) => `${p} membayar ${v} ke ${o} di ${l}`, tax: (p, v) => `${p} membayar pajak ${v}`,
      jail: (p) => `${p} kena Sidak Dinas`, free: (p) => `${p} keluar dari Sidak (dadu kembar)`, jailpay: (p, v) => `${p} membayar ${v} untuk keluar dari Sidak`,
      card: (p, c) => `${p} mengambil kartu: ${c}`, choice: (p, o) => `${p} memilih: ${o}`, seminar: (p) => `${p} ikut seminar (+25%)`, build: (p, l, lv) => `${p} membangun ${lv} di ${l}`,
      sell: (p, l, v) => `${p} menjual bangunan di ${l} (+${v})`, mortgage: (p, l, v) => `${p} menggadaikan ${l} (+${v})`, unmortgage: (p, l, v) => `${p} menebus ${l} (${v})`,
      repay: (p, v) => `${p} membayar utang ${v}`, debt: (p, v) => `${p} kekurangan kas: utang bank +${v}`, interest: (p, v) => `Bunga utang ${p} +${v}`,
      offer: (p, o, l, v, k) => k === 'buy' ? `${p} menawar membeli ${l} dari ${o} (${v})` : `${p} menawarkan ${l} ke ${o} (${v})`, trade: (p, o, l, v) => `${p} menjual ${l} ke ${o} (${v})`,
      reject: (p, l) => `${p} menolak tawaran ${l}`, skipped: (p) => `${p} melewati giliran`,
    },
    overTitle: (x) => `🏆 ${x} menang!`, thPlayer: 'Pemain', thWorth: 'Nilai usaha', thCash: 'Kas', thAssets: 'Aset', thDebt: 'Utang', playAgain: 'Main lagi', toLobby: 'Ke lobby', endGame: 'Akhiri game', endQ: 'Akhiri game ini tanpa pemenang?',
    hostCtl: 'Kendali host', hostStale: 'Host tidak aktif lebih dari 30 detik.', becomeHost: 'Jadi host', disconnected: 'Koneksi terputus. Mencoba menyambung…', loading: 'Memuat room…',
    waitingHost: 'Menunggu host…', leaveQ: 'Keluar dari room?', kickQ: 'Keluarkan pemain ini?', recent: 'Kejadian terakhir', sessionWins: 'Menang sesi',
  },
  en: {
    back: '← Games', title: 'Clinic Tycoon', leave: 'Leave',
    tagline: 'A Monopoly-style board game for 2–6 players: buy clinic plots, build clinics and hospitals, collect consultation fees. Highest business value after the last round wins. Empty seats can be filled with bots.',
    mock: 'Test mode: not connected to the internet, for testing only.', noServer: "Can't reach the server. This game needs internet.", connecting: 'Connecting to the server…',
    yourName: 'Your name', namePh: 'e.g. Marcus', groupLabel: 'Group (for rankings)', noGroup: 'No group', change: 'Change', newGroup: 'Create a new group', create: 'Create', joinGroupCode: 'Or join a group by code', enter: 'Join', playNoGroup: 'Play without a group',
    playTogether: '👥 Play together (at least 2 people)', createRoom: 'Create room', bandar: 'Use this device as the host screen', bandarHint: 'This device only shows the board; it does not play.', codePh: 'CODE', join: 'Join',
    rulesTitle: 'Quick rules',
    rules: ['On your turn choose <b>1 die</b> (move 1–6, more control) or <b>2 dice</b> (2–12; doubles = roll again, 3 doubles = Inspection).',
      'Land on an empty plot: buy it or pass. Land on someone else\'s plot: pay the consultation fee. A complete district doubles the base fee and lets you build Clinics (max 3), then a Hospital.',
      'Laboratory & Pharmacy: 4× the dice (10× if you own both). Patient Cards often give you a choice. Seminar: pay 50 and your fees are +25% until your next turn.',
      'Short of cash? The shortfall becomes a <b>bank loan</b> (10% interest each time you pass START). While in debt you cannot buy or build. Nobody is knocked out.',
      'Inspection: held for at most 2 turns; leave with doubles or pay 50. You still collect fees.',
      'One plot trade offer per turn (only plots with no buildings in their district). The game ends after the last round; <b>business value</b> = cash + plots + buildings − debt − mortgages.'],
    needName: 'Enter your name first.', needGroupName: 'Enter a group name first.', groupCreated: (n, id) => `Group "${n}" created. Group code: ${id}`, groupNotFound: 'Group code not found.',
    roomFail: (e) => "Couldn't create the room" + (e ? ': ' + e : ', please try again.'), codeFormat: 'A room code has 4 letters.', roomNotFound: 'Room not found or expired.',
    otherGame: 'This code belongs to another game. Open that game from the home page.', kicked: 'You were removed from the room.', takeoverOk: 'You are now the host.', takeoverFail: (e) => "Can't take over yet: " + e,
    sendFail: (e) => 'Failed to send: ' + e, startFail: (e) => 'Failed to start: ' + e, saveFail: (e) => 'Failed to save: ' + e, linkCopied: 'Link copied.',
    needPlayers: 'Needs at least 2 human players and at most 6 players (bots included).',
    roomCode: 'Room code', group: 'Group', bandarMode: 'Host screen', showQR: 'Show QR', hideQR: 'Hide QR', shareLink: 'Share link', joinRoomText: (c) => `Join room ${c}`,
    players: 'Players', ready: 'ready', min2: 'min. 2 people', max6: 'max. 6', you: 'you', host: 'host', kick: 'Remove', bot: 'bot',
    settings: 'Settings', rounds: 'Number of rounds', roundsHint: (r) => `About ${Math.round(r * 2)}–${Math.round(r * 2.5)} minutes for 4 players.`, turnSec: 'Time per turn (sec)', turnHint: 'When time runs out, safe actions run automatically (roll 2 dice, don\'t buy, end turn).',
    bots: '🤖 Bots', start: 'Start', onlyHost: 'Only the host can change this.', waitHost: 'Waiting for the host to start…', seeRank: 'See group rankings', hideRank: 'Hide rankings',
    rankTitle: 'Clinic Tycoon rankings', noGames: 'No Clinic Tycoon games recorded in this group yet.', thName: 'Name', thPlayed: 'Played', thWins: 'Wins', thBest: 'Best value',
    round: (r, m) => `Round ${r}/${m}`, turnOf: (x) => `${x}'s turn`, yourTurn: '🎯 Your turn!', you2: 'you',
    roll1: '🎲 1 die', roll2: '🎲🎲 2 dice', roll1h: 'move 1–6', roll2h: 'move 2–12', jailTitle: '🚨 You are held at Inspection', jailPay: 'Pay 50 & leave', jailTry: 'Try for doubles',
    buyQ: (n, p) => `Buy ${n} for ${p}?`, buy: 'Buy', skip: 'Pass', debtNoBuy: 'You are still in debt, so you cannot buy yet.', noCash: 'Not enough cash.',
    endTurn: 'End turn', rollAgain: '🎲 Roll again (doubles)', manage: '🏗️ Manage plots', trade: '🤝 Trade plots', repay: (v) => `Repay debt (${v})`,
    myLots: 'My plots', noLots: "You don't own any plots yet.", build: (c) => `Build (${c})`, sell: (c) => `Sell (+${c})`, mortgage: (c) => `Mortgage (+${c})`, unmortgage: (c) => `Redeem (${c})`, close: 'Close',
    lvl: ['Plot', '1 Clinic', '2 Clinics', '3 Clinics', 'Hospital'], mortgaged: 'mortgaged',
    tradeTitle: 'Trade plots', tradeBuy: "Buy another player's plot", tradeSell: 'Sell my plot', pickLot: 'Choose a plot', price: 'Price', sendOffer: 'Send offer', noTradable: 'No plots can be traded.',
    offerToYou: (from, kind, lot, price) => kind === 'buy' ? `${from} wants to buy your ${lot} for ${price}.` : `${from} offers you ${lot} for ${price}.`,
    accept: 'Accept', reject: 'Reject', waitingOffer: (to) => `Waiting for ${to} to answer…`, cancelOffer: 'Cancel offer',
    cash: 'Cash', debt: 'Debt', worth: 'Value', waiting: (x) => `Waiting for ${x}…`, spectator: 'You are watching.',
    lotInfo: { price: 'Price', build: 'Build cost', owner: 'Owner', none: 'Unowned', rentBase: 'Base (×2 with full district)', util: 'Fee: 4× the dice, 10× if one player owns both the Laboratory and the Pharmacy.' },
    sqInfo: { start: 'Collect 200 every time you pass START.', jail: 'Inspection: held for at most 2 turns (or just visiting).', free: 'Free parking, nothing happens.', gojail: 'Go straight to Inspection.', tax: 'Pay 100.', seminar: 'You may join a seminar: pay 50 and your fees are +25% until your next turn.', card: 'Draw a card.' },
    cards: {
      viral: 'Your clinic went viral on social media. Collect 100.', repair: 'Equipment broke: pay 25 per Clinic and 100 per Hospital.', stadium: 'Move to Main Stadium (collect 200 if you pass START).',
      start: 'Advance to START and collect 200.', sidak: 'Inspected! Go to Inspection.', back3: 'Go back 3 squares.', nearUtil: "Move to the nearest Laboratory/Pharmacy. If someone owns it, pay 10× one die.",
      accredit: 'Accreditation passed! Collect 50 from every player.', harvest: 'A patient pays you in garden produce. Collect 50.', hkn: 'National Health Day: every player collects 50.',
      vip: 'A VIP patient asks for a night visit.', baksos: "You're invited to a community health day.", insurance: 'Insurance for your clinic is on offer.', trial: "You're invited to join a clinical trial.", complaint: 'A patient complains on social media.', guest: 'You could invite a visiting specialist.',
    },
    cardOpts: {
      vip: ['Accept: +150, skip your next turn', 'Decline'], baksos: ['Join: pay 50, collect 20 from every player', 'Pass'], insurance: ['Pay 50 now', 'Take the risk: roll 1 die, 1–2 pays 150'],
      trial: ['Join: collect one die × 40', 'Decline'], complaint: ['Apologise & compensate: pay 60', 'Ignore: roll 1 die, 1–3 pays 150'], guest: ['Invite: pay 80, collect 40 from every player', 'No thanks'],
    },
    seminarQ: 'Join the seminar? Pay 50 and your fees are +25% until your next turn.', seminarYes: 'Join (50)', seminarNo: 'Pass',
    deckName: { pasien: '🩺 Patient Card', rujukan: '📋 Referral Card' },
    log: {
      roll: (p, d) => `${p} rolled ${d}`, buy: (p, l, v) => `${p} bought ${l} (${v})`, rent: (p, o, l, v) => `${p} paid ${v} to ${o} at ${l}`, tax: (p, v) => `${p} paid ${v} tax`,
      jail: (p) => `${p} was sent to Inspection`, free: (p) => `${p} left Inspection (doubles)`, jailpay: (p, v) => `${p} paid ${v} to leave Inspection`,
      card: (p, c) => `${p} drew a card: ${c}`, choice: (p, o) => `${p} chose: ${o}`, seminar: (p) => `${p} joined a seminar (+25%)`, build: (p, l, lv) => `${p} built ${lv} on ${l}`,
      sell: (p, l, v) => `${p} sold a building on ${l} (+${v})`, mortgage: (p, l, v) => `${p} mortgaged ${l} (+${v})`, unmortgage: (p, l, v) => `${p} redeemed ${l} (${v})`,
      repay: (p, v) => `${p} repaid ${v} of debt`, debt: (p, v) => `${p} ran short: bank loan +${v}`, interest: (p, v) => `${p}'s loan interest +${v}`,
      offer: (p, o, l, v, k) => k === 'buy' ? `${p} offered to buy ${l} from ${o} (${v})` : `${p} offered ${l} to ${o} (${v})`, trade: (p, o, l, v) => `${p} sold ${l} to ${o} (${v})`,
      reject: (p, l) => `${p} rejected the offer for ${l}`, skipped: (p) => `${p} skipped a turn`,
    },
    overTitle: (x) => `🏆 ${x} wins!`, thPlayer: 'Player', thWorth: 'Business value', thCash: 'Cash', thAssets: 'Assets', thDebt: 'Debt', playAgain: 'Play again', toLobby: 'Back to lobby', endGame: 'End game', endQ: 'End this game with no winner?',
    hostCtl: 'Host controls', hostStale: 'The host has been inactive for over 30 seconds.', becomeHost: 'Become host', disconnected: 'Connection lost. Reconnecting…', loading: 'Loading room…',
    waitingHost: 'Waiting for the host…', leaveQ: 'Leave the room?', kickQ: 'Remove this player?', recent: 'Recent events', sessionWins: 'Session wins',
  },
};
const t = makeT(STR);
const sqName = (i) => (getLang() === 'en' ? NAMES.en : NAMES.id)[i];
const sqShort = (i) => (getLang() === 'en' ? SHORT.en : SHORT.id)[i];
// teks galat dari mesin (bahasa Indonesia) → Inggris
const ERR_EN = {
  'Game sudah selesai.': 'The game is over.', 'Tidak ada tawaran untukmu.': 'There is no offer for you.', 'Lahan sudah tidak bisa diperjualbelikan.': 'That plot can no longer be traded.',
  'Pembeli tidak punya cukup kas.': "The buyer doesn't have enough cash.", 'Bukan giliranmu.': 'Not your turn.', 'Tunggu jawaban tawaranmu dulu.': 'Wait for the answer to your offer first.',
  'Belum waktunya mengocok dadu.': 'Not time to roll yet.', 'Kamu tidak sedang tertahan.': 'You are not being held.', 'Tidak ada lahan untuk dibeli.': 'There is no plot to buy.', 'Lunasi utang dulu.': 'Repay your debt first.',
  'Kas tidak cukup.': 'Not enough cash.', 'Tidak ada yang dilewati.': 'Nothing to pass.', 'Tidak ada pilihan sekarang.': 'No choice right now.', 'Selesaikan langkahmu dulu.': 'Finish your move first.',
  'Tidak bisa membangun di sini.': "You can't build here.", 'Tidak ada bangunan untuk dijual.': 'No building to sell.', 'Lahan ini tidak bisa digadai (jual bangunan di kawasannya dulu).': "This plot can't be mortgaged (sell the buildings in its district first).",
  'Tidak bisa menebus gadai sekarang.': "You can't redeem it now.", 'Tidak ada utang atau kas.': 'No debt or no cash.', 'Tawaran hanya setelah langkahmu selesai.': 'Offers only after your move.',
  'Pilih pemain lain.': 'Choose another player.', 'Lahan ini tidak bisa diperjualbelikan (ada bangunan di kawasannya).': "This plot can't be traded (its district has buildings).", 'Isi harga.': 'Enter a price.',
  'Lahan itu bukan milik pemain tersebut.': "That plot doesn't belong to that player.", 'Lahan itu bukan milikmu.': "That plot isn't yours.", 'Satu tawaran per giliran.': 'One offer per turn.', 'Aksi tidak dikenal.': 'Unknown action.',
};
const errText = (m) => (getLang() === 'en' ? ERR_EN[m] || m : m);

let db = null, me = null, connectErr = null;
const S = { code: null, meta: null, settings: null, game: null, players: null, acts: null, group: null, connected: false, homeTab: null, showQR: false, showBoard: false,
  modal: null, tradeKind: 'buy', sentSeq: null };
let roomUnsubs = [], hostUnsubs = [], groupUnsub = null, busy = false, lastBuzz = '';
const proc = {};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = (p = '') => `rooms/${S.code}${p ? '/' + p : ''}`;
const isHost = () => !!(S.meta && S.meta.host === me);
const g = () => S.game || { status: 'lobby' };
const now = () => (db ? db.now() : Date.now());
const online = (p) => p && p.seen && now() - p.seen < 40000;
const hostStale = () => S.meta && S.meta.hostSeen && now() - S.meta.hostSeen > HOST_STALE_MS;
const isBot = (id) => typeof id === 'string' && id.startsWith('bot');
function toast(m, ms = 2600) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = m; document.body.appendChild(el); setTimeout(() => el.remove(), ms); }
function lobbyPlayers() { return Object.entries(S.players || {}).map(([uid, p]) => ({ uid, ...p })).sort((a, b) => (a.joined || 0) - (b.joined || 0)); }
const humanList = () => lobbyPlayers().filter(p => !(S.meta?.bandar && p.uid === S.meta.host));
function code(len = 4) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; return Array.from({ length: len }, () => A[Math.floor(Math.random() * A.length)]).join(''); }
const nameKey = (n) => (n || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 30) || 'pemain';
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const botName = (i) => '🤖 ' + (getLang() === 'en' ? ['Dr. Bot', 'Nurse Bot', 'Pharma Bot', 'Lab Bot', 'Admin Bot'] : ['Dr. Bot', 'Ners Bot', 'Apoteker Bot', 'Analis Bot', 'Admin Bot'])[i];
const money = (v) => Math.round(v).toLocaleString(getLang() === 'en' ? 'en-US' : 'id-ID');

// ---------- mulai ----------
async function boot() {
  render();
  const q = (new URLSearchParams(location.search).get('room') || '').toUpperCase(); if (q && /^[A-Z]{4}$/.test(q)) S.joinCode = q;
  try {
    const { connect } = await import('../js/db.js');
    db = await Promise.race([connect(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 12000))]);
    me = db.uid; db.onConnection((c) => { S.connected = c; safeRender(); });
    const saved = LS.get('jk_room'); if (saved && !(q && q !== saved)) await enterRoom(saved, true);
  } catch (e) { connectErr = e.code || e.message; }
  safeRender();
  setInterval(tick, 500); setInterval(heartbeat, 10000); setInterval(updateTimer, 250);
}
function safeRender() { try { render(); } catch (e) { console.error('render', e); } }

// ---------- grup & room ----------
async function createGroup(name) {
  name = name.trim().slice(0, 30); if (!name) return toast(t('needGroupName'));
  let id; for (let i = 0; i < 5; i++) { id = code(6); if (!(await db.get(`groups/${id}/name`))) break; }
  await db.set(`groups/${id}`, { name, created: TS }); LS.set('uc_group', { id, name }); toast(t('groupCreated', name, id), 4000); S.homeTab = null; render();
}
async function joinGroup(id) { id = id.trim().toUpperCase(); const name = await db.get(`groups/${id}/name`); if (!name) return toast(t('groupNotFound')); LS.set('uc_group', { id, name }); S.homeTab = null; render(); }
async function createRoom(bandar) {
  const name = (LS.get('name') || '').trim(); if (!name) return toast(t('needName'));
  const grp = LS.get('uc_group'); let c = null;
  for (let i = 0; i < 8; i++) { const x = code(); const m = await db.get(`rooms/${x}/meta`).catch(() => ({ createdAt: Date.now() })); if (!m || (m.createdAt && now() - m.createdAt > 86400000)) { c = x; break; } }
  if (!c) return toast(t('roomFail'));
  const room = { meta: { host: me, hostSeen: TS, createdAt: TS, bandar: !!bandar, group: grp?.id || null, groupName: grp?.name || null, game: GAME, v: VERSION },
    settings: { ...DEFAULT_SETTINGS, ...(LS.get('jk_settings') || {}) }, game: { status: 'lobby', no: 0 }, players: bandar ? null : { [me]: { name, joined: TS, seen: TS } } };
  try { await db.set(`rooms/${c}`, room); } catch (e) { return toast(t('roomFail', e.code || e.message)); }
  await enterRoom(c);
}
async function joinRoom(c) {
  c = (c || '').trim().toUpperCase(); const name = (LS.get('name') || '').trim();
  if (!name) return toast(t('needName')); if (!/^[A-Z]{4}$/.test(c)) return toast(t('codeFormat'));
  const meta = await db.get(`rooms/${c}/meta`).catch(() => null);
  if (!meta || now() - (meta.createdAt || 0) > 86400000) return toast(t('roomNotFound'));
  if ((meta.game || 'uc') !== GAME) return toast(t('otherGame'));
  const mine = await db.get(`rooms/${c}/players/${me}`);
  if (mine) await db.update(`rooms/${c}/players/${me}`, { name, seen: TS }); else await db.set(`rooms/${c}/players/${me}`, { name, joined: TS, seen: TS });
  await enterRoom(c);
}
async function enterRoom(c, resuming = false) {
  leaveListeners();
  const meta = await db.get(`rooms/${c}/meta`).catch(() => null);
  if (!meta || now() - (meta.createdAt || 0) > 86400000 || (meta.game || 'uc') !== GAME) { LS.del('jk_room'); if (!resuming) toast(t('roomNotFound')); return; }
  const mine = await db.get(`rooms/${c}/players/${me}`).catch(() => null);
  if (!mine && meta.host !== me) { LS.del('jk_room'); return; }
  S.code = c; LS.set('jk_room', c); history.replaceState(null, '', location.pathname + (MOCK ? '?mock=1' : ''));
  const sub = (p, key) => roomUnsubs.push(db.listen(R(p), (v) => { S[key] = v; onState(); }, (e) => console.warn(p, e)));
  sub('meta', 'meta'); sub('settings', 'settings'); sub('game', 'game'); sub('players', 'players');
  heartbeat(); wakeLock();
}
function leaveListeners() {
  roomUnsubs.forEach(u => u()); roomUnsubs = []; hostUnsubs.forEach(u => u()); hostUnsubs = []; if (groupUnsub) { groupUnsub(); groupUnsub = null; }
  Object.assign(S, { code: null, meta: null, settings: null, game: null, players: null, acts: null, group: null, _hostListening: false, _groupId: null, _seenSelf: false, modal: null });
}
async function leaveRoom() { if (!confirm(t('leaveQ'))) return; try { if (g().status === 'lobby' && S.players?.[me]) await db.remove(R(`players/${me}`)); } catch {} LS.del('jk_room'); leaveListeners(); render(); }
function onState() {
  if (isHost() && !S._hostListening) { S._hostListening = true; hostUnsubs.push(db.listen(R('acts'), v => { S.acts = v; onState(); })); }
  else if (!isHost() && S._hostListening) { S._hostListening = false; hostUnsubs.forEach(u => u()); hostUnsubs = []; S.acts = null; }
  const gid = S.meta?.group || null;
  if (gid !== S._groupId) { if (groupUnsub) groupUnsub(); S._groupId = gid; S.group = null; groupUnsub = gid ? db.listen(`groups/${gid}`, v => { S.group = v; safeRender(); }) : null; }
  if (S.code && S.players && !S.players[me] && S.meta && S.meta.host !== me && g().status === 'lobby' && S._seenSelf) { LS.del('jk_room'); leaveListeners(); toast(t('kicked')); render(); return; }
  if (S.players?.[me]) S._seenSelf = true;
  const v = view();
  if (v && v.s.phase !== 'over') {
    const k = `${g().no}-${v.s.turn}-${v.s.round}`;
    if (v.my >= 0 && v.s.turn === v.my && k !== lastBuzz) { lastBuzz = k; try { navigator.vibrate?.(80); } catch {} }
    if (v.s.offer && v.s.offer.to === v.my && S._offerBuzz !== v.s.seq) { S._offerBuzz = v.s.seq; try { navigator.vibrate?.([60, 60, 60]); } catch {} }
  }
  safeRender(); direct();
}
function heartbeat() { if (!db || !S.code) return; if (isHost()) db.update(R('meta'), { hostSeen: TS }).catch(() => {}); if (S.players?.[me]) db.update(R(`players/${me}`), { seen: TS }).catch(() => {}); }
let tickN = 0;
function tick() {
  if (!S.code) return; direct();
  const typing = document.activeElement && ['INPUT', 'SELECT'].includes(document.activeElement.tagName);
  if (++tickN % 4 === 0 && !typing && !S.modal) safeRender();
}
let lock = null;
async function wakeLock() { try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { wakeLock(); heartbeat(); } });

// ---------- HOST ----------
const curState = () => (g().state ? E.normalizeState(g().state) : null);
async function startGame(fromLobby) {
  if (busy) return; busy = true;
  try {
    const set = { ...DEFAULT_SETTINGS, ...(S.settings || {}) }; const G = g(); let ids, nm;
    if (fromLobby || !G.order) {
      const hs = humanList(); const bots = Array.from({ length: set.bots || 0 }, (_, i) => 'bot' + (i + 1));
      if (hs.length < 2 || hs.length + bots.length > 6) { toast(t('needPlayers')); return; }
      ids = [...hs.map(p => p.uid), ...bots]; nm = Object.fromEntries([...hs.map(p => [p.uid, p.name]), ...bots.map((b, i) => [b, botName(i)])]);
    } else { ids = G.order; nm = G.names; }
    const seats = shuffle(ids);
    const state = E.newGame(seats.length, { rounds: set.rounds, turnSec: set.turnSec }, Math.random, now());
    state.lastActAt = now();
    const no = (G.no || 0) + 1;
    await db.update(R(), { game: { no, status: 'play', order: ids, seats, names: nm, state, wins: fromLobby ? {} : (G.wins || {}), saved: null } });
  } catch (e) { toast(t('startFail', e.code || e.message)); console.error(e); }
  finally { busy = false; }
}
async function commit(next) {
  next.lastActAt = now();
  const upd = { 'game/state': next };
  if (next.phase === 'over') {
    const G = g(); const wins = { ...(G.wins || {}) }; for (const w of next.result.winners) { const id = G.seats[w]; wins[id] = (wins[id] || 0) + 1 / next.result.winners.length; }
    upd['game/status'] = 'over'; upd['game/wins'] = wins; upd['game/saved'] = false;
  }
  await db.update(R(), upd);
}
async function apply(fn) { const s = curState(); if (!s) return false; let n; try { n = fn(s); } catch (e) { console.warn('ditolak', e.message); return false; } if (!n || n === s) return false; await commit(n); return true; }
async function saveResults() {
  const G = g(); const s = curState();
  const rows = G.seats.map((id, p) => ({ id, p })).filter(x => !isBot(x.id)).map(({ id, p }) => ({ key: nameKey(G.names[id]), name: G.names[id], win: s.result.winners.includes(p), worth: s.result.worth[p] }));
  if (S.meta.group && rows.length) await db.transaction(`groups/${S.meta.group}/jk/players`, (cur) => { cur = cur || {}; for (const x of rows) { const p = cur[x.key] || { name: x.name, games: 0, wins: 0, best: 0 }; p.name = x.name; p.games++; if (x.win) p.wins++; p.best = Math.max(p.best || 0, x.worth); cur[x.key] = p; } return cur; });
  await db.update(R('game'), { saved: true });
}
async function direct() {
  if (!db || !S.code || !isHost() || busy) return;
  const G = g(); const s = curState();
  if (G.status === 'over' && G.saved === false) { busy = true; try { await saveResults(); } finally { busy = false; } return; }
  if (G.status !== 'play' || !s || s.phase === 'over') return;
  busy = true;
  try {
    const acts = S.acts || {}; const t0 = now(); const seats = G.seats;
    // jawaban tawaran
    if (s.offer) {
      const to = s.offer.to, id = seats[to];
      if (isBot(id)) { if (t0 - (s.lastActAt || 0) > BOT_DELAY) await apply(x => E.act(x, to, { t: 'answer', accept: E.botAnswer(x, to) }, Math.random, now())); return; }
      const a = acts[id]?.a; if (a && a.key === `${G.no}-${s.seq}` && proc[id] !== a.key && a.act?.t === 'answer') { proc[id] = a.key; await apply(x => E.act(x, to, a.act, Math.random, now())); return; }
      const from = seats[s.offer.from]; const fa = acts[from]?.a;
      if (fa && fa.key === `${G.no}-${s.seq}` && proc[from] !== fa.key && fa.act?.t === 'cancelOffer') { proc[from] = fa.key; await apply(x => E.act(x, s.offer.from, fa.act, Math.random, now())); return; }
      if (t0 - (s.lastActAt || 0) > OFFER_SEC * 1000) await apply(x => E.act(x, to, { t: 'answer', accept: false }, Math.random, now()));
      return;
    }
    const p = s.turn; const id = seats[p];
    if (isBot(id)) { if (t0 - (s.lastActAt || 0) > BOT_DELAY) await apply(x => E.act(x, p, E.botAction(x, p), Math.random, now())); return; }
    const a = acts[id]?.a;
    if (a && a.key === `${G.no}-${s.seq}` && proc[id] !== a.key) { proc[id] = a.key; if (await apply(x => E.act(x, p, a.act, Math.random, now()))) return; }
    if (t0 - (s.lastActAt || 0) > s.turnSec * 1000) await apply(x => E.timeout(x, Math.random, now()));
  } catch (e) { console.error('host', e); }
  finally { busy = false; }
}
async function hostAction(a) {
  if (a === 'again') return startGame(false);
  if (a === 'lobby') return db.update(R('game'), { status: 'lobby' });
  if (a === 'end' && confirm(t('endQ'))) return db.update(R('game'), { status: 'lobby' });
}
async function takeOver() { try { await db.update(R('meta'), { host: me, hostSeen: TS }); toast(t('takeoverOk')); } catch (e) { toast(t('takeoverFail', e.code || e.message)); } }

// ---------- aksi pemain ----------
function view() {
  const G = g(); if (!G.state) return null; const s = curState();
  return { s, my: (G.seats || []).indexOf(me), seats: G.seats || [], names: G.names || {}, wins: G.wins || {} };
}
async function send(actObj) {
  const v = view(); if (!v) return;
  // periksa di HP sendiri dulu agar pesan galat langsung muncul
  try { E.act(v.s, actObj.t === 'answer' ? v.my : v.my, actObj, () => 0.5, now()); } catch (e) { return toast(errText(e.message)); }
  const key = `${g().no}-${v.s.seq}`; S.sentSeq = key; S.sentAt = Date.now();
  await db.update(R(`acts/${me}`), { a: { key, act: actObj } }).catch(e => toast(t('sendFail', e.code || e.message)));
  safeRender();
}
const pname = (v, p) => { const id = v.seats[p]; return (v.names[id] || id) + (id === me ? ` (${t('you2')})` : ''); };

// ---------- TAMPILAN ----------
// ---------- suara & gerak ----------
let jkLog = null, jkPos = null, walk = [];
const JK_SND = { buy: 'coin', build: 'build', rent: 'pay', tax: 'pay', debt: 'punish', jail: 'punish', jailpay: 'pay', free: 'coin', card: 'reveal', choice: 'reveal', seminar: 'reveal', trade: 'coin', offer: 'turn', mortgage: 'pay', unmortgage: 'coin', sell: 'pay', interest: 'pay' };
function fx() {
  const v = S.code && S.game ? view() : null; const s = v?.s; if (!s) return; const [news, all] = freshLog(jkLog, s.log); jkLog = all;
  onChange('jk' + S.code, String(s.seq), 620, (at) => {
    if (news.some(e => e.k === 'roll') || walk.roll) animate(app.querySelector('.jk-dice'), [{ transform: 'rotate(-25deg) scale(.6)' }, { transform: 'rotate(18deg) scale(1.35)', offset: 0.4 }, { transform: 'rotate(-8deg) scale(1.1)', offset: 0.7 }, { transform: 'none' }], 450, at);
    for (const [p, from] of walk) { const cell = (i) => app.querySelector(`.jk-cell[data-v="${i}"]`); slideFrom(cell(s.pos[p])?.querySelectorAll('.tok i')[s.pos.slice(0, p).filter(x => x === s.pos[p]).length], cell(from), 600, at); }
  }, () => {
    walk = jkPos ? s.pos.map((x, p) => [p, jkPos[p]]).filter(([p, o]) => o !== undefined && o !== s.pos[p]) : []; walk.roll = news.some(e => e.k === 'roll'); let d = 0;
    if (walk.roll) { sfx('dice'); d = 480; } const k = [...news].reverse().find(e => JK_SND[e.k]); if (k) setTimeout(() => sfx(JK_SND[k.k]), d);
    if (s.turn === v.my && s.phase === 'roll') { setTimeout(() => sfx('turn', 0.8), d + 350); buzz(40); }
  });
  jkPos = [...s.pos]; onChange('jko' + S.code, s.phase === 'over' ? 'over' : 'main', 0, null, () => s.phase === 'over' && setTimeout(() => sfx('win'), 300));
}
function render() {
  const keep = document.activeElement && document.activeElement.id ? { id: document.activeElement.id, v: document.activeElement.value } : null;
  let html;
  if (!S.code) html = viewHome();
  else if (!S.meta || !S.game) html = `<div class="wrap">${topBar()}<p class="muted center" style="margin-top:40vh">${t('loading')}</p></div>`;
  else html = viewRoom();
  app.innerHTML = html; document.title = t('title') + ' · MW Games'; restoreDetails();
  if (keep) { const el = document.getElementById(keep.id); if (el) { el.value = keep.v; el.focus(); } }
  updateTimer();
  try { fx(); } catch (e) { console.warn('fx', e); }
}
function topBar() {
  return `<div class="top"><a class="muted small back" href="../${MOCK ? '?mock=1' : ''}">${t('back')}</a><span class="brand">${t('title')}</span>
    <span class="right">${barButtons()}${S.code ? `<button class="btn sm ghost" data-a="leave">${t('leave')}</button>` : ''}</span></div>`;
}
function rulesCard() { return `<details class="card"><summary><b>${t('rulesTitle')}</b></summary><div class="small" style="margin-top:8px">${t('rules').map((r, i) => `<p>${i + 1}. ${r}</p>`).join('')}</div></details>`; }
function viewHome() {
  const name = LS.get('name') || ''; const grp = LS.get('uc_group'); const ok = !!db;
  return `<div class="wrap">${topBar()}<div class="stack">
    <div class="card center"><div style="font-size:44px">🏥🎲💰</div><h1>${t('title')}</h1><p class="muted small">${t('tagline')}</p></div>
    ${MOCK ? `<div class="banner warn">${t('mock')}</div>` : ''}
    ${!ok ? `<div class="banner ${connectErr ? 'bad' : 'warn'}">${connectErr ? t('noServer') : t('connecting')}</div>` : ''}
    <div class="card"><label for="nm">${t('yourName')}</label><input id="nm" maxlength="20" placeholder="${t('namePh')}" value="${esc(name)}" autocomplete="nickname"></div>
    <div class="card"><div class="row"><div class="grow"><div class="small muted">${t('groupLabel')}</div><div class="big" style="font-size:18px">${grp ? esc(grp.name) + ` <span class="badge">${esc(grp.id)}</span>` : t('noGroup')}</div></div>
      <button class="btn sm" data-a="tab" data-v="group" ${ok ? '' : 'disabled'}>${t('change')}</button></div>
      ${S.homeTab === 'group' ? `<div class="hr"></div><div class="stack"><div><label for="gname">${t('newGroup')}</label><div class="row"><input id="gname" class="grow" maxlength="30"><button class="btn sm primary" data-a="gcreate">${t('create')}</button></div></div>
        <div><label for="gcode">${t('joinGroupCode')}</label><div class="row"><input id="gcode" class="grow" maxlength="6" style="text-transform:uppercase"><button class="btn sm" data-a="gjoin">${t('enter')}</button></div></div>
        ${grp ? `<button class="btn ghost sm" data-a="gnone">${t('playNoGroup')}</button>` : ''}</div>` : ''}</div>
    <div class="card stack"><h2>${t('playTogether')}</h2><button class="btn primary" data-a="create" ${ok ? '' : 'disabled'}>${t('createRoom')}</button>
      <label class="toggle"><span><b>${t('bandar')}</b><br><span class="small muted">${t('bandarHint')}</span></span><input type="checkbox" id="bandar"></label>
      <div class="row"><input id="jc" class="grow code" style="font-size:24px;letter-spacing:6px;min-height:56px" maxlength="4" placeholder="${t('codePh')}" value="${esc(S.joinCode || '')}" autocapitalize="characters">
      <button class="btn gold sm" style="min-height:56px" data-a="join" ${ok ? '' : 'disabled'}>${t('join')}</button></div></div>
    ${rulesCard()}<p class="small muted center">v${VERSION}</p></div></div>`;
}
function viewRoom() {
  const G = g(); const b = [];
  if (!S.connected) b.push(`<div class="banner bad">${t('disconnected')}</div>`);
  if (!isHost() && hostStale() && S.players?.[me]) b.push(`<div class="banner warn">${t('hostStale')} <button class="btn sm gold" data-a="takeover" style="margin-top:8px">${t('becomeHost')}</button></div>`);
  const body = G.status === 'lobby' ? viewLobby() : (view() ? viewGame(view()) : '');
  return `<div class="wrap">${topBar()}${b.join('')}${body}</div>${isHost() ? hostBar() : ''}${S.modal && G.status !== 'lobby' && view() ? modalHtml(view()) : ''}`;
}
function qrSvg(x) { const q = qrcode(0, 'M'); q.addData(x); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
const joinUrl = () => `${location.origin}${location.pathname}?room=${S.code}${MOCK ? '&mock=1' : ''}`;
function viewLobby() {
  const st = { ...DEFAULT_SETTINGS, ...(S.settings || {}) }; const ps = lobbyPlayers(); const host = isHost(); const hum = humanList().length; const total = hum + (st.bots || 0);
  const ok = hum >= 2 && total <= 6;
  return `<div class="stack">
    <div class="card center"><div class="small muted">${t('roomCode')}</div><div class="code">${esc(S.code)}</div>
      ${S.meta.groupName ? `<div class="small muted">${t('group')}: <b>${esc(S.meta.groupName)}</b></div>` : `<div class="small muted">${t('noGroup')}</div>`}${S.meta.bandar ? `<div style="margin-top:6px"><span class="badge gold">${t('bandarMode')}</span></div>` : ''}
      <div class="row" style="margin-top:10px"><button class="btn sm grow" data-a="qr">${S.showQR ? t('hideQR') : t('showQR')}</button><button class="btn sm grow" data-a="share">${t('shareLink')}</button></div>
      ${S.showQR ? `<div class="qr" style="margin-top:12px">${qrSvg(joinUrl())}</div>` : ''}</div>
    <div class="card"><div class="row"><h2 class="grow">${t('players')} (${total}/6)</h2>${ok ? `<span class="pill on">${t('ready')}</span>` : `<span class="pill warn">${hum < 2 ? t('min2') : t('max6')}</span>`}</div>
      <ul class="list">${ps.map(p => `<li><span class="dot ${online(p) ? 'on' : 'off'}"></span><span class="grow">${esc(p.name)}${p.uid === me ? ` <span class="badge">${t('you')}</span>` : ''}${p.uid === S.meta.host ? ` <span class="badge gold">${t('host')}</span>` : ''}</span>
        ${host && p.uid !== me ? `<button class="btn sm ghost" data-a="kick" data-v="${p.uid}">${t('kick')}</button>` : ''}</li>`).join('')}
        ${Array.from({ length: st.bots || 0 }, (_, i) => `<li><span class="grow">${botName(i)}</span><span class="badge">${t('bot')}</span></li>`).join('')}</ul></div>
    <div class="card"><h2>${t('settings')}</h2>${host ? `<div class="stack">
      <div><label>${t('rounds')}</label><div class="grid3">${[10, 15, 20].map(r => `<button class="choice ${st.rounds === r ? 'sel' : ''}" data-a="rounds" data-v="${r}">${r}</button>`).join('')}</div><p class="small muted" style="margin-top:6px">${t('roundsHint', st.rounds)}</p></div>
      <div><label>${t('turnSec')}</label><div class="grid3">${[45, 60, 90].map(r => `<button class="choice ${st.turnSec === r ? 'sel' : ''}" data-a="turnsec" data-v="${r}">${r}</button>`).join('')}</div><p class="small muted" style="margin-top:6px">${t('turnHint')}</p></div>
      <div class="row"><span class="grow">${t('bots')}</span><div class="stepper"><button data-a="bots" data-v="-1">−</button><span>${st.bots || 0}</span><button data-a="bots" data-v="1">+</button></div></div>
      <button class="btn primary" data-a="start" ${ok ? '' : 'disabled'}>${t('start')}</button></div>`
      : `<p>${t('rounds')}: <b>${st.rounds}</b> · ${t('turnSec')}: <b>${st.turnSec}</b>${st.bots ? ` · ${st.bots} ${t('bot')}` : ''}</p><p class="small muted">${t('onlyHost')}</p>`}</div>
    ${S.meta.group ? `<button class="btn" data-a="board">${S.showBoard ? t('hideRank') : t('seeRank')}</button>${S.showBoard ? viewRank() : ''}` : ''}
    ${host ? '' : `<p class="center muted">${t('waitHost')}</p>`}${rulesCard()}</div>`;
}
function viewRank() {
  const ps = Object.values(S.group?.jk?.players || {}).sort((a, b) => b.wins - a.wins || b.best - a.best);
  if (!ps.length) return `<div class="card muted">${t('noGames')}</div>`;
  return `<div class="card"><h2>${t('rankTitle')}</h2><table class="t"><tr><th>#</th><th>${t('thName')}</th><th class="n">${t('thPlayed')}</th><th class="n">${t('thWins')}</th><th class="n">${t('thBest')}</th></tr>
    ${ps.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(p.name)}</td><td class="n">${p.games}</td><td class="n">${p.wins}</td><td class="n">${money(p.best || 0)}</td></tr>`).join('')}</table></div>`;
}
// petak papan → baris/kolom di kotak 8×8 (START di pojok kanan bawah, bergerak searah jarum jam)
function cellRC(i) { if (i <= 7) return [7, 7 - i]; if (i <= 14) return [7 - (i - 7), 0]; if (i <= 21) return [0, i - 14]; return [i - 21, 7]; }
function boardHtml(v) {
  const s = v.s; let h = '<div class="jk-board">';
  for (let i = 0; i < E.N_SQ; i++) {
    const [r, c] = cellRC(i); const sq = E.BOARD[i]; const o = s.owner[i];
    const corner = ['start', 'jail', 'free', 'gojail'].includes(sq.t);
    const band = sq.t === 'lot' ? GCOL[sq.g] : sq.t === 'util' ? '#90a4ae' : sq.t === 'card' ? (sq.d === 'pasien' ? '#2f8f73' : '#7e57c2') : 'transparent';
    const lvl = s.level[i]; const bld = lvl === 4 ? '🏥' : lvl ? '▪'.repeat(lvl) : '';
    const toks = s.pos.map((pp, p) => (pp === i ? `<i style="background:${PCOL[p]}"></i>` : '')).join('');
    const here = s.phase !== 'over' && s.pos[s.turn] === i;
    h += `<div class="jk-cell${corner ? ' corner' : ''}${s.mort[i] ? ' mort' : ''}${here ? ' here' : ''}" style="grid-row:${r + 1};grid-column:${c + 1}" data-a="cell" data-v="${i}">
      <div class="band" style="background:${band}"></div><div class="nm">${esc(sqShort(i))}</div>${E.buyable(i) && o < 0 ? `<div class="pr">${sq.p}</div>` : ''}
      ${o >= 0 ? `<span class="own" style="background:${PCOL[o]}"></span>` : ''}${bld ? `<span class="bld">${bld}</span>` : ''}<div class="tok">${toks}</div></div>`;
  }
  const last = s.log[s.log.length - 1];
  h += `<div class="jk-center"><div class="small muted">${t('round', Math.min(s.round, s.maxRounds), s.maxRounds)}</div>
    <div class="jk-dice">${s.dice.map(d => DICE[d]).join(' ') || '🎲'}</div>
    ${s.phase !== 'over' ? `<div style="font-weight:800"><span class="cdot" style="background:${PCOL[s.turn]}"></span> ${esc(pname(v, s.turn))}</div><div class="small muted" data-timer="1">--</div>` : ''}
    ${last ? `<div class="small" style="opacity:.85">${esc(logLine(v, last))}</div>` : ''}</div>`;
  return h + '</div>';
}
function logLine(v, e) {
  const L = t('log'); const P = (p) => (p === undefined ? '' : pname(v, p)); const lot = (i) => sqName(i);
  switch (e.k) {
    case 'roll': return L.roll(P(e.p), (e.d || []).map(d => DICE[d]).join(' '));
    case 'buy': return L.buy(P(e.p), lot(e.sq), money(e.v)); case 'rent': return L.rent(P(e.p), P(e.o), lot(e.sq), money(e.v)); case 'tax': return L.tax(P(e.p), money(e.v));
    case 'jail': return L.jail(P(e.p)); case 'free': return L.free(P(e.p)); case 'jailpay': return L.jailpay(P(e.p), e.v);
    case 'card': return L.card(P(e.p), t('cards')[e.c]); case 'choice': return L.choice(P(e.p), t('cardOpts')[e.c][e.opt] + (e.roll ? ` (🎲 ${e.roll})` : ''));
    case 'seminar': return L.seminar(P(e.p)); case 'build': return L.build(P(e.p), lot(e.sq), t('lvl')[e.l]); case 'sell': return L.sell(P(e.p), lot(e.sq), money(e.v));
    case 'mortgage': return L.mortgage(P(e.p), lot(e.sq), money(e.v)); case 'unmortgage': return L.unmortgage(P(e.p), lot(e.sq), money(e.v));
    case 'repay': return L.repay(P(e.p), money(e.v)); case 'debt': return L.debt(P(e.p), money(e.v)); case 'interest': return L.interest(P(e.p), money(e.v));
    case 'offer': return L.offer(P(e.p), P(e.o), lot(e.sq), money(e.v), e.kind); case 'trade': return L.trade(P(e.p), P(e.o), lot(e.sq), money(e.v));
    case 'reject': return L.reject(P(e.p), lot(e.sq)); case 'skipped': return L.skipped(P(e.p));
    default: return '';
  }
}
function actionPanel(v) {
  const s = v.s; const my = v.my; const sent = S.sentSeq === `${g().no}-${s.seq}`;
  if (s.offer) {
    const o = s.offer;
    if (o.to === my) return `<div class="card stack" style="border-color:var(--gold)"><b>${esc(t('offerToYou', pname(v, o.from), o.kind, sqName(o.sq), money(o.price)))}</b>
      <div class="grid2"><button class="btn primary" data-a="ans" data-v="1" ${sent ? 'disabled' : ''}>${t('accept')}</button><button class="btn" data-a="ans" data-v="0" ${sent ? 'disabled' : ''}>${t('reject')}</button></div><div class="small muted" data-timer="1"></div></div>`;
    return `<div class="card"><p>${esc(t('waitingOffer', pname(v, o.to)))}</p>${o.from === my ? `<button class="btn ghost" data-a="act" data-v='{"t":"cancelOffer"}' ${sent ? 'disabled' : ''}>${t('cancelOffer')}</button>` : ''}</div>`;
  }
  if (my < 0) return `<div class="card"><p class="muted">${t('spectator')}</p></div>`;
  if (s.turn !== my) return `<div class="card"><p>${esc(t('waiting', pname(v, s.turn)))}</p></div>`;
  const dis = sent ? 'disabled' : '';
  const A = (obj, label, cls = '') => `<button class="btn ${cls}" data-a="act" data-v='${JSON.stringify(obj)}' ${dis}>${label}</button>`;
  if (s.phase === 'roll') {
    if (s.jail[my] >= 0) return `<div class="card stack"><b>${t('jailTitle')}</b><div class="grid2">${A({ t: 'jailPay' }, t('jailPay'))}${A({ t: 'roll' }, t('jailTry'), 'primary')}</div></div>`;
    return `<div class="card stack"><b>${t('yourTurn')}</b><div class="grid2">${A({ t: 'roll', dice: 1 }, `${t('roll1')}<br><span class="small muted">${t('roll1h')}</span>`)}${A({ t: 'roll', dice: 2 }, `${t('roll2')}<br><span class="small muted">${t('roll2h')}</span>`, 'primary')}</div></div>`;
  }
  if (s.phase === 'buy') {
    const i = s.pos[my]; const price = E.BOARD[i].p; const can = s.debt[my] === 0 && s.cash[my] >= price;
    return `<div class="card stack"><b>${esc(t('buyQ', sqName(i), money(price)))}</b>${s.debt[my] > 0 ? `<p class="small muted">${t('debtNoBuy')}</p>` : !can ? `<p class="small muted">${t('noCash')}</p>` : ''}
      <div class="grid2">${can ? A({ t: 'buy' }, t('buy'), 'primary') : `<button class="btn" disabled>${t('buy')}</button>`}${A({ t: 'skip' }, t('skip'))}</div>
      <button class="btn ghost sm" data-a="cell" data-v="${i}">ℹ️ ${esc(sqName(i))}</button></div>`;
  }
  if (s.phase === 'card' && s.card) {
    const id = s.card.id; const deck = E.PASIEN.includes(id) ? 'pasien' : 'rujukan'; const opts = t('cardOpts')[id];
    return `<div class="jk-card ${deck} stack"><div class="small">${t('deckName')[deck]}</div><b>${t('cards')[id]}</b><div class="stack">${A({ t: 'choose', opt: 0 }, opts[0], 'primary')}${A({ t: 'choose', opt: 1 }, opts[1])}</div></div>`;
  }
  if (s.phase === 'seminar') return `<div class="card stack"><b>🎓 ${t('seminarQ')}</b><div class="grid2">${A({ t: 'choose', opt: 0 }, t('seminarYes'), 'primary')}${A({ t: 'choose', opt: 1 }, t('seminarNo'))}</div></div>`;
  // manage
  const lastCard = [...s.log].reverse().find(e => e.k === 'card' && e.p === my);
  return `<div class="card stack"><b>${t('yourTurn')}</b>
    ${s.debt[my] > 0 && s.cash[my] > 0 ? A({ t: 'repay' }, t('repay', money(Math.min(s.debt[my], s.cash[my])))) : ''}
    <div class="grid2"><button class="btn" data-a="modal" data-v="lots">${t('manage')}</button><button class="btn" data-a="modal" data-v="trade" ${s.offered ? 'disabled' : ''}>${t('trade')}</button></div>
    ${A({ t: 'end' }, s.again ? t('rollAgain') : t('endTurn'), 'primary')}<div class="small muted center" data-timer="1"></div></div>`;
}
function viewGame(v) {
  const s = v.s; if (s.phase === 'over' || g().status === 'over') return viewOver(v);
  const players = `<div class="jk-players">${v.seats.map((id, p) => `<div class="jk-pl${s.turn === p ? ' turn' : ''}"><span class="cdot" style="background:${PCOL[p]}"></span>
    <span class="nm">${esc(v.names[id] || id)}${id === me ? ` (${t('you2')})` : ''}${s.jail[p] >= 0 ? ' 🚨' : ''}${s.skip[p] ? ' ⏭️' : ''}${s.seminar[p] ? ' 🎓' : ''}</span>
    <span class="money">${money(s.cash[p])}${s.debt[p] ? `<br><span class="debt">−${money(s.debt[p])}</span>` : ''}</span></div>`).join('')}</div>`;
  const log = [...s.log].reverse().slice(0, 8).map(e => `<li class="small">${esc(logLine(v, e))}</li>`).join('');
  return `${boardHtml(v)}${players}${actionPanel(v)}
    <div class="card"><h3>${t('recent')}</h3><ul class="list">${log}</ul></div>${rulesCard()}`;
}
function viewOver(v) {
  const s = v.s; const r = s.result || { worth: [], winners: [] };
  const order = v.seats.map((id, p) => p).sort((a, b) => r.worth[b] - r.worth[a]);
  const assets = (p) => r.worth[p] - s.cash[p] + s.debt[p];
  const rows = order.map(p => `<tr><td><span class="cdot" style="background:${PCOL[p]}"></span> ${esc(v.names[v.seats[p]] || v.seats[p])}${r.winners.includes(p) ? ' 🏆' : ''}</td><td class="n"><b>${money(r.worth[p])}</b></td><td class="n">${money(s.cash[p])}</td><td class="n">${money(assets(p))}</td><td class="n">${s.debt[p] ? '−' + money(s.debt[p]) : '0'}</td></tr>`).join('');
  const wins = v.seats.map((id, p) => `<tr><td>${esc(v.names[id] || id)}</td><td class="n">${Math.round((v.wins[id] || 0) * 10) / 10}</td></tr>`).join('');
  return `<div class="card stack"><div class="win">${esc(t('overTitle', r.winners.map(p => pname(v, p)).join(' & ')))}</div>
    <table class="t"><tr><th>${t('thPlayer')}</th><th class="n">${t('thWorth')}</th><th class="n">${t('thCash')}</th><th class="n">${t('thAssets')}</th><th class="n">${t('thDebt')}</th></tr>${rows}</table>
    <details class="card" style="margin:0"><summary><b>${t('sessionWins')}</b></summary><table class="t">${wins}</table></details>
    ${!isHost() ? `<p class="center muted">${t('waitingHost')}</p>` : ''}</div>${boardHtml(v)}
    ${S.meta?.group ? `<button class="btn" data-a="board" style="margin-top:10px">${S.showBoard ? t('hideRank') : t('seeRank')}</button>${S.showBoard ? viewRank() : ''}` : ''}`;
}
function lotInfoHtml(v, i) {
  const s = v.s; const sq = E.BOARD[i]; const I = t('lotInfo'); const Q = t('sqInfo');
  let body = '';
  if (sq.t === 'lot') {
    const lv = t('lvl');
    body = `<table class="t rent"><tr><td>${I.rentBase}</td><td class="n">${sq.r[0]}</td></tr>${[1, 2, 3, 4].map(k => `<tr${s.level[i] === k ? ' style="color:var(--gold)"' : ''}><td>${lv[k]}</td><td class="n">${sq.r[k]}</td></tr>`).join('')}</table>
      <p class="small">${I.price}: <b>${sq.p}</b> · ${I.build}: <b>${sq.b}</b></p>`;
  } else if (sq.t === 'util') body = `<p class="small">${I.util}</p><p class="small">${I.price}: <b>${sq.p}</b></p>`;
  else body = `<p>${Q[sq.t] || ''}</p>`;
  const o = s.owner[i];
  return `<h2><span class="cdot" style="background:${sq.t === 'lot' ? GCOL[sq.g] : '#90a4ae'}"></span> ${esc(sqName(i))}</h2>${body}
    ${E.buyable(i) ? `<p class="small">${I.owner}: <b>${o >= 0 ? esc(pname(v, o)) : I.none}</b>${s.mort[i] ? ` · ${t('mortgaged')}` : ''}${s.level[i] ? ` · ${t('lvl')[s.level[i]]}` : ''}</p>` : ''}`;
}
function lotsHtml(v) {
  const s = v.s; const my = v.my; const mine = []; for (let i = 0; i < E.N_SQ; i++) if (s.owner[i] === my) mine.push(i);
  if (!mine.length) return `<h2>${t('myLots')}</h2><p class="muted">${t('noLots')}</p>`;
  const canAct = s.turn === my && s.phase === 'manage' && !s.offer;
  const A = (obj, label, ok) => `<button class="btn ${ok ? '' : 'ghost'}" data-a="act" data-v='${JSON.stringify(obj)}' ${ok && canAct ? '' : 'disabled'}>${label}</button>`;
  return `<h2>${t('myLots')}</h2>${mine.map(i => { const sq = E.BOARD[i]; return `<div class="jk-lot"><span class="sw" style="background:${sq.t === 'lot' ? GCOL[sq.g] : '#90a4ae'}"></span>
    <div class="grow"><b>${esc(sqName(i))}</b><div class="small muted">${t('lvl')[s.level[i]]}${s.mort[i] ? ' · ' + t('mortgaged') : ''} · ${E.rentOf(s, i)}</div></div>
    <div class="acts">${sq.t === 'lot' ? A({ t: 'build', sq: i }, t('build', sq.b), E.canBuild(s, my, i)) : ''}${sq.t === 'lot' && s.level[i] ? A({ t: 'sell', sq: i }, t('sell', sq.b / 2), E.canSell(s, my, i)) : ''}
      ${s.mort[i] ? A({ t: 'unmortgage', sq: i }, t('unmortgage', E.unmortgageCost(i)), E.canUnmortgage(s, my, i)) : A({ t: 'mortgage', sq: i }, t('mortgage', sq.p / 2), E.canMortgage(s, my, i))}</div></div>`; }).join('')}`;
}
function tradeHtml(v) {
  const s = v.s; const my = v.my; const kind = S.tradeKind;
  const lots = []; for (let i = 0; i < E.N_SQ; i++) if (E.tradable(s, i) && (kind === 'buy' ? s.owner[i] >= 0 && s.owner[i] !== my : s.owner[i] === my)) lots.push(i);
  const others = v.seats.map((id, p) => p).filter(p => p !== my);
  return `<h2>${t('tradeTitle')}</h2><div class="grid2" style="margin-bottom:10px"><button class="choice ${kind === 'buy' ? 'sel' : ''}" data-a="tkind" data-v="buy">${t('tradeBuy')}</button><button class="choice ${kind === 'sell' ? 'sel' : ''}" data-a="tkind" data-v="sell">${t('tradeSell')}</button></div>
    ${!lots.length ? `<p class="muted">${t('noTradable')}</p>` : `<div class="stack">
      <div><label for="tlot">${t('pickLot')}</label><select id="tlot">${lots.map(i => `<option value="${i}">${esc(sqName(i))} (${E.BOARD[i].p})${kind === 'buy' ? ' — ' + esc(pname(v, s.owner[i])) : ''}</option>`).join('')}</select></div>
      ${kind === 'sell' ? `<div><label for="tto">${t('players')}</label><select id="tto">${others.map(p => `<option value="${p}">${esc(pname(v, p))}</option>`).join('')}</select></div>` : ''}
      <div><label for="tprice">${t('price')}</label><input id="tprice" type="number" inputmode="numeric" min="1" value="${E.BOARD[lots[0]].p}"></div>
      <button class="btn primary" data-a="sendoffer">${t('sendOffer')}</button></div>`}`;
}
function modalHtml(v) {
  const m = S.modal; let inner = '';
  if (m.type === 'cell') inner = lotInfoHtml(v, m.sq); else if (m.type === 'lots') inner = lotsHtml(v); else if (m.type === 'trade') inner = tradeHtml(v);
  return `<div class="modal-bg" data-a="mclose"><div class="modal" data-stop="1" style="max-height:80vh;overflow:auto">${inner}<button class="btn ghost" style="margin-top:10px" data-a="mclose">${t('close')}</button></div></div>`;
}
function hostBar() {
  const G = g(); const b = [];
  if (G.status === 'play') b.push(['end', t('endGame')]);
  if (G.status === 'over') { b.push(['again', t('playAgain'), 'primary']); b.push(['lobby', t('toLobby')]); }
  if (!b.length) return '';
  return `<div class="hostbar"><div class="inner"><div class="tag">${t('hostCtl')}</div>${b.map(([a, l, c]) => `<button class="btn sm ${c || ''}" data-a="h" data-v="${a}">${l}</button>`).join('')}</div></div>`;
}
function updateTimer() {
  if (S.sentSeq && Date.now() - (S.sentAt || 0) > 5000 && view() && S.sentSeq === `${g().no}-${view().s.seq}`) { S.sentSeq = null; safeRender(); } // aksi ditolak host → aktifkan tombol lagi
  const v = S.code ? view() : null; if (!v || v.s.phase === 'over') return;
  const lim = (v.s.offer ? OFFER_SEC : v.s.turnSec) * 1000; const left = Math.max(0, Math.ceil((lim - (now() - (v.s.lastActAt || now()))) / 1000));
  document.querySelectorAll('[data-timer]').forEach(el => { el.textContent = `⏱ ${left}`; });
}

// ---------- interaksi ----------
async function saveSettings(patch) { const st = { ...DEFAULT_SETTINGS, ...(S.settings || {}), ...patch }; LS.set('jk_settings', st); await db.set(R('settings'), st).catch(e => toast(t('saveFail', e.code || e.message))); }
app.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; const a = el.dataset.a, v = el.dataset.v;
  const stop = ev.target.closest('[data-stop]'); if (stop && el.contains(stop)) return; // klik di dalam jendela, bukan di latar
  switch (a) {
    case 'lang': setLang(getLang() === 'id' ? 'en' : 'id'); render(); break;
    case 'act': await send(JSON.parse(v)); if (S.modal && S.modal.type !== 'lots') S.modal = null; break;
    case 'ans': await send({ t: 'answer', accept: v === '1' }); break;
    case 'cell': S.modal = { type: 'cell', sq: +v }; render(); break;
    case 'modal': S.modal = { type: v }; render(); break;
    case 'mclose': S.modal = null; render(); break;
    case 'tkind': S.tradeKind = v; render(); break;
    case 'sendoffer': {
      const vw = view(); const sq = +document.getElementById('tlot').value; const price = +document.getElementById('tprice').value;
      const to = S.tradeKind === 'buy' ? vw.s.owner[sq] : +document.getElementById('tto').value;
      S.modal = null; await send({ t: 'offer', to, sq, price, kind: S.tradeKind }); break;
    }
    case 'tab': S.homeTab = S.homeTab === v ? null : v; render(); break;
    case 'gcreate': await createGroup(document.getElementById('gname').value); break;
    case 'gjoin': await joinGroup(document.getElementById('gcode').value); break;
    case 'gnone': LS.del('uc_group'); S.homeTab = null; render(); break;
    case 'create': await createRoom(document.getElementById('bandar')?.checked); break;
    case 'join': await joinRoom(document.getElementById('jc').value); break;
    case 'leave': await leaveRoom(); break;
    case 'qr': S.showQR = !S.showQR; render(); break;
    case 'board': S.showBoard = !S.showBoard; render(); break;
    case 'share': { const url = joinUrl(); try { if (navigator.share) await navigator.share({ title: t('title'), text: t('joinRoomText', S.code), url }); else { await navigator.clipboard.writeText(url); toast(t('linkCopied')); } } catch {} break; }
    case 'kick': if (confirm(t('kickQ'))) await db.remove(R(`players/${v}`)); break;
    case 'rounds': await saveSettings({ rounds: +v }); break;
    case 'turnsec': await saveSettings({ turnSec: +v }); break;
    case 'bots': { const st = { ...DEFAULT_SETTINGS, ...(S.settings || {}) }; const nh = humanList().length; await saveSettings({ bots: Math.max(0, Math.min(5, 6 - nh, (st.bots || 0) + +v)) }); break; }
    case 'start': await startGame(true); break;
    case 'h': await hostAction(v); break;
    case 'takeover': await takeOver(); break;
  }
});
app.addEventListener('change', (ev) => { const el = ev.target; if (el.id === 'nm') LS.set('name', el.value.trim().slice(0, 20)); if (el.id === 'tlot') { const p = document.getElementById('tprice'); if (p) p.value = E.BOARD[+el.value].p; } });
app.addEventListener('input', (ev) => { if (ev.target.id === 'nm') LS.set('name', ev.target.value.trim().slice(0, 20)); });

boot();
