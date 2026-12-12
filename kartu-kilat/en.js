// Kamus ID → EN khusus Kartu Kilat (kamus bersama ada di js/tr-common.js). Seruan "KILAT!" menjadi "BOLT!".
const COLORS = { Merah: 'Red', Kuning: 'Yellow', Hijau: 'Green', Biru: 'Blue' };
const ACTIONS = { Lewati: 'Skip', Balik: 'Reverse', '+2': '+2', Pelangi: 'Rainbow', 'Pelangi +4': 'Rainbow +4', 'Tukar Tangan': 'Swap Hands', 'Putar Semua': 'Rotate All', Perisai: 'Shield', Intip: 'Peek' };
const MODES = { Keluarga: 'Family', Biasa: 'Normal', Seru: 'Wild' };
const BOTS = { Petir: 'Thunder', Guntur: 'Rumble', Kilau: 'Sparkle', Badai: 'Storm', Angin: 'Breeze', Awan: 'Cloud', Hujan: 'Rain' };
export function cardEN(label) { // "2× Merah 7", "Pelangi +4", "Biru Lewati"
  const m = label.match(/^(\d+× )?(?:(Merah|Kuning|Hijau|Biru) )?(.+)$/); if (!m) return label;
  return `${m[1] || ''}${m[2] ? COLORS[m[2]] + ' ' : ''}${ACTIONS[m[3]] ?? m[3]}`;
}
export const EXACT = {
  '⚡ Kartu Kilat': '⚡ Lightning Cards', 'Kartu Kilat': 'Lightning Cards', ...COLORS, ...MODES,
  'Habiskan kartumu lebih dulu! 2–8 pemain, kartu tersembunyi di HP masing-masing. Kursi kosong bisa diisi bot, atau main sendiri melawan bot tanpa internet.': 'Be the first to empty your hand! 2–8 players, each hand hidden on its own phone. Empty seats can be filled with bots, or play solo against bots offline.',
  'HP ini hanya menjadi meja, tidak ikut main.': 'This device only shows the table; it does not play.',
  'Ronde sedang berjalan': 'Round in progress', 'Kamu ikut di ronde/sesi berikutnya.': "You'll join the next round/session.", 'Tim: 4 atau 6': 'Teams: 4 or 6',
  'Kartu standar, tanpa tumpuk, tanpa hukuman tangkap, waktu 45 dtk.': 'Standard cards, no stacking, no catch penalty, 45-second turns.',
  'Kartu standar + 🤝 Tukar Tangan + 🌀 Putar Semua.': 'Standard cards + 🤝 Swap Hands + 🌀 Rotate All.',
  'Biasa + combo angka kembar, 🛡️ Perisai, 👁️ Intip, dan Misi Rahasia.': 'Normal + matching-number combos, 🛡️ Shield, 👁️ Peek and Secret Missions.',
  'Menumpuk +2/+4': 'Stack +2/+4', 'Hukuman lupa KILAT!': 'Penalty for forgetting BOLT!', 'Matikan bila sinyal pemain berbeda jauh.': "Turn off if players' connections differ a lot.",
  '🤖 Bot pengisi kursi': '🤖 Bots to fill seats', 'Mode Tim 2 orang': 'Teams of 2',
  '4 atau 6 pemain (termasuk bot); rekan duduk berseberangan, sekali per ronde boleh oper 1 kartu ke pasangan.': '4 or 6 players (bots included); partners sit opposite each other and may pass 1 card to their partner once per round.',
  'Waktu per giliran (dtk)': 'Time per turn (sec)', '· Mode Tim': '· Teams', '· Tim': '· Teams',
  'Belum ada ronde Kartu Kilat tercatat di grup ini.': 'No Lightning Cards rounds recorded in this group yet.', 'Peringkat Kartu Kilat': 'Lightning Cards rankings', 'Ronde': 'Rounds', 'Sisa': 'Left',
  'KILAT!?': 'BOLT!?', 'KILAT!': 'BOLT!', '⚡ KILAT!': '⚡ BOLT!', 'Tangkap!': 'Catch!', '🎯 Misi rahasiamu': '🎯 Your secret mission',
  'Kamu menonton (Bandar).': 'You are watching (host screen).', 'Mainkan kartu yang baru diambil, atau lewati': 'Play the card you just drew, or pass', 'Giliranmu!': 'Your turn!',
  'Kartumu habis!': 'Your hand is empty!', 'Lewat': 'Pass', 'Ambil kartu': 'Draw a card', 'Oper ke pasangan': 'Pass to partner', 'Mainkan': 'Play',
  'Tim pemenang': 'The winning team', 'Pemenang': 'The winner', 'Ronde berikutnya': 'Next round', 'Menunggu host memulai ronde berikutnya…': 'Waiting for the host to start the next round…',
  'Pilih warna': 'Choose a colour', 'Batal': 'Cancel', 'Tukar kartu dengan siapa?': 'Swap hands with whom?', 'Intip kartu siapa?': 'Peek at whose cards?', 'Akhiri ronde': 'End round',
  'Akhiri ronde ini tanpa pemenang?': 'End this round with no winner?', 'Tunggu sebentar…': 'Wait a moment…', 'Kamu lupa KILAT! dan tertangkap bot (+2).': 'You forgot BOLT! and a bot caught you (+2).',
  'Butuh 2–8 pemain (termasuk bot).': 'Needs 2–8 players (bots included).', 'Mode Tim butuh tepat 4 atau 6 pemain (termasuk bot).': 'Teams needs exactly 4 or 6 players (bots included).',
  // misi
  'Habiskan kartumu dengan kartu Pelangi (Pelangi, +4, Tukar Tangan, atau Putar Semua) sebagai kartu terakhir': 'Go out with a Rainbow card (Rainbow, +4, Swap Hands or Rotate All) as your last card',
  'Mainkan minimal 3 kartu +2 atau +4': 'Play at least 3 +2 or +4 cards', 'Ambil kartu dari tumpukan paling banyak 2 kali (termasuk hukuman)': 'Draw from the pile at most 2 times (penalties included)',
  'Mainkan combo minimal 3 kartu sekaligus': 'Play a combo of at least 3 cards at once', 'Buat lawan mengambil total minimal 6 kartu karena kartu +2/+4 milikmu': 'Make rivals draw at least 6 cards in total from your +2/+4 cards',
  'Mainkan kartu Balik minimal 2 kali': 'Play a Reverse card at least 2 times', 'Tangkis serangan +2/+4 dengan Perisai': 'Block a +2/+4 attack with a Shield', 'Sisakan paling banyak 3 kartu di akhir ronde': 'Have at most 3 cards left at the end of the round',
  // pesan mesin
  'Ronde sudah selesai.': 'The round is over.', 'Bukan giliranmu.': 'Not your turn.', 'Pilih kartu dulu.': 'Pick a card first.', 'Kartu tidak ada di tanganmu.': "That card isn't in your hand.",
  'Setelah mengambil, kamu hanya boleh memainkan kartu yang baru diambil.': 'After drawing, you may only play the card you just drew.', 'Kartu itu tidak cocok.': "That card doesn't match.",
  'Combo hanya ada di Mode Seru.': 'Combos are only in Wild mode.', 'Tidak bisa combo saat ada serangan +2/+4.': "You can't combo during a +2/+4 attack.", 'Combo harus kartu angka yang sama.': 'A combo must be the same number.',
  'Pilih warna dulu.': 'Choose a colour first.', 'Pilih pemain lain.': 'Choose another player.', 'Kamu sudah mengambil. Mainkan kartunya atau lewati.': 'You already drew. Play that card or pass.',
  'Tidak bisa lewat sekarang.': "You can't pass now.", 'Hanya di Mode Tim.': 'Only in Teams mode.', 'Oper ke pasangan hanya sekali per ronde.': 'You can pass to your partner only once per round.',
  'Tidak bisa mengoper sekarang.': "You can't pass a card now.", 'Kartu tidak ada.': 'Card not found.', 'Kartu terakhir tidak boleh dioper.': "You can't pass your last card.",
  // tindakan terakhir (p.last.text)
  'mengambil 1 kartu': 'drew 1 card', 'mengambil 1 kartu dan lewat': 'drew 1 card and passed', 'lewat': 'passed', 'menangkap pemain yang lupa KILAT! (+2):': 'caught a player who forgot BOLT! (+2):',
  'mengoper 1 kartu ke pasangan': 'passed 1 card to their partner', 'kehabisan waktu: ambil 1 dan lewat': 'ran out of time: drew 1 and passed',
};
export const PATTERNS = [
  [/^Kartu pembuka: (.+)$/, (c) => `Opening card: ${cardEN(c)}`], [/^mengambil (\d+) kartu \(hukuman\)$/, 'drew $1 cards (penalty)'], [/^kehabisan waktu: mengambil (\d+) kartu$/, 'ran out of time: drew $1 cards'],
  [/^Ronde (\d+)$/, 'Round $1'], [/^(\d+) kartu$/, '$1 cards'], [/^Ambil (\d+)$/, 'Draw $1'], [/^Mainkan (\d+)$/, 'Play $1'], [/^👁️ Kartu (.+)$/, "👁️ $1's cards"],
  [/^(.+) · (\d+) kartu$/, '$1 · $2 cards'], [/^mendapat (\d+) poin dari sisa kartu lawan\.$/, "scores $1 points from rivals' remaining cards."],
  [/^(Keluarga|Biasa|Seru)( · Tim)?$/, (m, t) => `${MODES[m]}${t ? ' · Teams' : ''}`], [/^· (\d+) bot$/, '· $1 bots'], [/^· Mode Tim( · (\d+) bot)?$/, (b, n) => `· Teams${b ? ` · ${n} bots` : ''}`],
  [/^🤖 Bot (Petir|Guntur|Kilau|Badai|Angin|Awan|Hujan)( \(kamu\))?( 🏆)?$/, (n, k, t) => `🤖 ${BOTS[n]} Bot${k ? ' (you)' : ''}${t || ''}`],
  [/^🎯 (✅|❌) (.+)$/, (ok, m) => `🎯 ${ok} ${EXACT[m] || m}`],
  [/^(\d+× )?((Merah|Kuning|Hijau|Biru) )?(\d|Lewati|Balik|\+2|Pelangi|Pelangi \+4|Tukar Tangan|Putar Semua|Perisai|Intip)$/, (x, y, z, w) => cardEN(`${x || ''}${y || ''}${w}`)],
];
