// Sidang Rowan (Finn bab 3): lima kesaksian. Empat berisi satu kebohongan, dan satu (Wren) jujur tetapi belum lengkap. Hanya data dan aturan, tanpa gambar, supaya bisa diperiksa: tiap kebohongan selalu bisa dipatahkan dengan bukti yang pasti dimiliki pemain.
// kal: [Indonesia, English]; bohong: nomor kalimat yang bohong; bukti: yang mematahkannya (yang pertama paling kuat); salah: tanggapan Wren untuk kalimat jujur
export const KESAKSIAN = [
  { siapa: 'jaga', bohong: 1, bukti: ['cangkir', 'teh'],
    kal: [['Malam itu kabut tebal. Aku berjaga di bawah menara.', 'The fog was thick that night. I stood guard below the tower.'], ['Rowan tertidur karena malas. Ia tidak minum apa pun.', 'Rowan slept because he is lazy. He drank nothing at all.'], ['Aku membangunkannya menjelang pagi. Ia langsung bertanya soal gong.', 'I woke him near dawn. The first thing he asked about was the gong.']],
    salah: ['Kabutnya memang tebal. Aku sendiri ada di luar.', 'The fog was thick. I was out there myself.'],
    patah: [['Cangkir ini dari menara. Dasarnya masih berbau teh dari kantor pelabuhan.', 'This cup is from the tower. The bottom still smells of tea from the harbour office.'], ['Aku tidak pernah membawa cangkir ke pos. Ada yang meletakkannya untukku.', 'I never bring a cup to my post. Someone set it out for me.']], jawab: 'rowan' },
  { siapa: 'kapten', bohong: 2, bukti: ['buku', 'sobek'],
    kal: [['Aku menjaga pelabuhan ini dua puluh tahun.', 'I have guarded this harbour for twenty years.'], ['Gong itu ditemukan bersih. Tidak ada apa pun di dalamnya.', 'The gong was found clean. There was nothing inside it.'], ['Kantorku tidak pernah membeli lilin. Untuk apa?', 'My office has never bought wax. Whatever for?']],
    salah: ['Itu benar, dan tidak menolong Rowan. Cari yang lain.', 'That is true, and it does not help Rowan. Look for another.'],
    patah: [['Di sini tertulis pembelian lilin lebah, dengan cap kantor Anda.', 'It says here: beeswax, bought under your office’s own seal.'], ['…Kertas itu dicuri dari mejaku.', '…That paper was stolen from my desk.']], jawab: 'kapten' },
  { siapa: 'wren', jujur: 1, bohong: 1, bukti: ['garis'], // Wren tidak berbohong: yang dicari kalimat jujur yang belum lengkap
    kal: [['Malam itu aku di atap, menghadap menara.', 'That night I was on the roof, facing the tower.'], ['Rowan tertidur di posnya, dan gongnya tidak dibunyikan.', 'Rowan was asleep at his post, and the gong was not rung.'], ['Kabut datang sesudah perahu tanpa lampu itu pergi.', 'The fog came after the boat without lights had left.']],
    salah: ['(Kalimat itu sudah lengkap. Bukan itu yang memberatkannya.)', '(That line is complete already. It is not the one that hurts him.)'],
    patah: [['Ada satu hal lagi. Rowan sudah tertidur sebelum pintu menara dibuka. Orang lain yang membukanya.', 'There is one thing more. Rowan was already asleep before the tower door was opened. Someone else opened it.'], ['…Jadi aku tidak lalai. Aku disingkirkan.', '…Then I did not fail. I was put out of the way.']], jawab: 'rowan' },
  { siapa: 'lyra', bohong: 0, bukti: ['surat', 'kata'],
    kal: [['Mantra di gong itu utuh. Tidak ada kata yang berubah.', 'The spell on the gong is whole. No word of it has changed.'], ['Mantranya ditulis dua ratus tahun lalu, dalam satu malam.', 'It was written two hundred years ago, in a single night.'], ['Hanya orang perguruan mantra yang bisa membacanya.', 'Only people from the spell school can read it.']],
    salah: ['Ia tidak berbohong soal itu. Lihat tangannya, ia tenang.', 'She is not lying about that. Look at her hands. They are steady.'],
    patah: [['“Satu kata di mantranya sudah kuganti.” Ditandatangani V.', '“I have changed one word of the spell.” Signed, V.'], ['…Aku kenal tulisan tangan itu.', '…I know that handwriting.']], jawab: 'lyra' },
  { siapa: 'kapten', bohong: 1, bukti: ['tambat'],
    kal: [['Kabut itu nyata, dan orang kota ini butuh jawaban hari ini.', 'The fog is real, and this city needs an answer today.'], ['Malam itu semua perahu kantorku tertambat di dermaga.', 'That night, every boat of my office was tied up at the dock.'], ['Rowan memegang satu-satunya kunci menara.', 'Rowan holds the only key to the tower.']],
    salah: ['Soal itu kita tidak punya bantahan. Pilih yang bisa dibuktikan.', 'We have no answer to that one. Pick something we can prove.'],
    patah: [['Catatan tambat Anda sendiri: satu perahu kantor keluar lewat tengah malam. Tanpa lampu. Izin kapten.', 'Your own mooring record: one office boat left after midnight. No lights. Captain’s leave.'], ['Itu perahu yang kulihat.', 'That is the boat I saw.']], jawab: 'wren' },
];
export const SABAR = { biasa: 3, sulit: 2 };
// hasil: 'jujur' = kalimatnya benar, 'lemah' = kalimatnya bohong tetapi buktinya tidak cocok, 'patah' = kebohongannya terbongkar
export const periksa = (n, kal, bukti) => (kal !== KESAKSIAN[n].bohong ? 'jujur' : KESAKSIAN[n].bukti.includes(bukti) ? 'patah' : 'lemah');

// garis waktu: lima kejadian yang harus diurutkan dari tiga catatan di ruang barang bukti
export const GARIS = [['teh', 'Teh dari kantor diantar ke menara', 'Tea from the office is brought to the tower'], ['tidur', 'Rowan tidak lagi menjawab panggilan', 'Rowan no longer answers when called'], ['pintu', 'Pintu menara dibuka dengan kunci', 'The tower door is opened with a key'], ['perahu', 'Perahu kantor pergi tanpa lampu', 'The office boat leaves without lights'], ['kabut', 'Kabut masuk, dan gongnya diam', 'The fog comes in, and the gong is silent']];
// catatan: tiap baris menyebut urutan sebagian saja. Bersama-sama hanya ada satu urutan yang cocok
export const CATATAN = { jaga: ['teh', 'tidur'], pintu: ['tidur', 'pintu', 'perahu'], fajar: ['perahu', 'kabut'] };
