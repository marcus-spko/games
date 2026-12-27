// Petunjuk bab 2. Murni data, supaya komputer bisa memeriksa bahwa jejaknya bisa diikuti dan bagannya hanya punya satu jawaban.
export const JEJAK = [[-9.6, 0.7], [-6.9, 0.3], [-3.4, -0.3], [-0.2, 0.4], [2.7, 1.7], [6.4, 0.7], [9.4, -0.9]];
export const PALSU = [ // jejak lain yang menyesatkan
  { w: '#6f8a3a', L: [[-9.0, 2.4], [-11.2, 2.7], [-13.6, 2.6]], kata: ['Minyak ikan. Hidungku menyesal.', 'Fish oil. My nose regrets it.'] },
  { w: '#a83224', L: [[1.6, -0.9], [3.2, -1.5]], kata: ['Sambal. Ini jejak ke kedai Nan.', 'Chilli sauce. This one leads to Nan’s stall.'] },
];
// delapan malam di bagan Harrow. lilin 0–5 = tebal lilin yang ia tempelkan di gong malam itu
export const MALAM_ = [{ lilin: 0, dengar: 0, bulan: 0, hujan: 1 }, { lilin: 1, dengar: 0, bulan: 0, hujan: 0 }, { lilin: 3, dengar: 1, bulan: 0, hujan: 0 }, { lilin: 1, dengar: 0, bulan: 1, hujan: 0 }, { lilin: 0, dengar: 0, bulan: 1, hujan: 1 }, { lilin: 4, dengar: 1, bulan: 1, hujan: 0 }, { lilin: 5, dengar: 1, bulan: 0, hujan: 1 }, { lilin: 1, dengar: 0, bulan: 0, hujan: 0 }];
export const POLA = [
  ['purnama', 'Saat bulan purnama', 'At full moon', ['(Malam ke-4 dan ke-5 purnama, dan ia tidak menulis apa-apa.)', '(Nights 4 and 5 had a full moon, and he wrote nothing.)']],
  ['lilin', 'Saat lilinnya tebal', 'When the wax is thick', null],
  ['hujan', 'Saat hujan', 'When it rains', ['(Malam pertama hujan, tetapi tidak ada titik merah.)', '(It rained on the first night, but there is no red dot.)']],
  ['selalu', 'Setiap malam', 'Every night', ['(Titik merahnya hanya tiga, dari delapan malam.)', '(Only three red dots, in eight nights.)']],
];
export const cocok = { purnama: (m) => !!m.bulan, lilin: (m) => m.lilin >= 3, hujan: (m) => !!m.hujan, selalu: () => true };
