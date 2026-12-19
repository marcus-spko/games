// Narasi Ninja Penyusup (ID + EN). Teks yang sama tampil di semua HP: indeks dipilih dari kode game + malam (storyIndex).
// {A} {B} {C}: nama dari kabar; {name}: korban / tahanan; {role}: peran yang dibuka; {n}: jumlah.

export const STORY = {
  id: {
    opening: [
      'Desa Sakura di kaki gunung selalu damai. Sawah menguning, lentera menyala setiap senja. Namun pagi ini Kepala Desa datang membawa kabar buruk: {n} telah menyusup dan menyamar sebagai penduduk. Mulai malam ini mereka beraksi. Temukan dan penjarakan mereka sebelum desa jatuh!',
    ],
    ninjaCount: (n) => n > 1 ? `${n} ninja bayaran` : 'seorang ninja bayaran',
    night: [
      'Malam turun di Desa Sakura. Lentera dipadamkan satu per satu, dan semua orang menutup pintu rapat-rapat…',
      'Kabut tipis turun dari gunung. Burung hantu bersuara di kejauhan. Desa terlelap, tetapi tidak semua orang tidur…',
      'Bulan bersembunyi di balik awan. Terdengar langkah kaki pelan di atas atap…',
      'Angin malam menggoyang ranting sakura. Anjing penjaga menggonggong sebentar, lalu sunyi…',
    ],
    quietNight: 'Malam pertama. Para ninja baru saling menemukan di hutan bambu dan menyusun rencana. Malam ini belum ada serangan.',
    nightAct: 'Semua pemain, lakukan aksimu di HP masing-masing. Jangan perlihatkan layarmu.',
    killed: [
      'Ayam berkokok. Warga berkumpul di depan balai desa, tetapi {name} tidak muncul. {name} ditemukan tak bernyawa di rumahnya.',
      'Matahari terbit di atas sawah, tetapi pintu rumah {name} terbuka lebar… {name} telah tewas semalam.',
      'Lonceng kuil berdentang pagi-pagi sekali. Kabar duka: {name} menjadi korban ninja semalam.',
    ],
    killedRole: '{name} ternyata seorang {role}.',
    saved: [
      'Pagi tiba. Semalam ninja menyerang, tetapi Tabib datang tepat waktu! Tidak ada yang tewas.',
      'Ayam berkokok. Ada bekas perkelahian di salah satu rumah, tetapi Tabib berhasil menyelamatkan korbannya. Semua warga selamat.',
    ],
    quietMorning: 'Pagi tiba dengan tenang. Tidak ada serangan semalam.',
    clue: {
      saksi: [
        'Penjual teh melihat {A} dan {B} berbisik di dekat sumur tengah malam.',
        'Nelayan melihat {A} dan {B} berjalan bersama ke arah hutan bambu sebelum subuh.',
        'Penjaga kuil melihat {A} dan {B} bertukar sesuatu di balik gerbang torii.',
      ],
      saksiNote: 'Saksi bisa salah lihat.',
      bersih: [
        '{A} terlihat semalaman menjaga warung bersama pedagang garam. {A} pasti bukan ninja.',
        '{A} membantu persalinan di rumah tetangga sepanjang malam. {A} pasti bukan ninja.',
      ],
      bersihNote: 'Jejak bersih selalu benar.',
      angin: ['Kabar angin beredar: salah satu dari {A}, {B}, atau {C} adalah ninja.', 'Kabar angin beredar: salah satu dari {A} atau {B} adalah ninja.'],
      anginNote: 'Kabar angin selalu benar: tepat satu dari mereka ninja.',
    },
    clueTitle: { saksi: '🗣️ Saksi', bersih: '🧾 Jejak bersih', angin: '🌬️ Kabar angin' },
    ninjaLeft: (n) => `🥷 Ninja yang masih bersembunyi: ${n}.`,
    jailed: 'Penjaga desa membawa {name} ke penjara. Saat topengnya dibuka, ternyata {name} adalah {role}!',
    jailedBad: 'Satu ninja tertangkap!',
    jailedGood: 'Sayang sekali, {name} bukan ninja.',
    tie: 'Suara masih seri. Hari ini tidak ada yang dipenjara.',
    winGood: 'Semua ninja tertangkap. Desa Sakura kembali damai!',
    winTeam: 'Para ninja menguasai desa. Klan Ninja menang!',
  },
  en: {
    opening: [
      'Sakura Village at the foot of the mountain has always been peaceful. Golden rice fields, lanterns lit every dusk. But this morning the Village Head brings grim news: {n} have slipped in, disguised as villagers. From tonight they strike. Find them and jail them before the village falls!',
    ],
    ninjaCount: (n) => n > 1 ? `${n} hired ninjas` : 'a hired ninja',
    night: [
      'Night falls on Sakura Village. One by one the lanterns go out, and everyone bolts their doors…',
      'A thin mist rolls down from the mountain. An owl calls in the distance. The village sleeps, but not everyone is asleep…',
      'The moon hides behind the clouds. Soft footsteps cross the rooftops…',
      'The night wind shakes the sakura branches. A guard dog barks once, then silence…',
    ],
    quietNight: 'The first night. The ninjas are only just finding each other in the bamboo forest and making plans. There is no attack tonight.',
    nightAct: "Everyone, make your move on your own phone. Don't show your screen.",
    killed: [
      'The rooster crows. Villagers gather at the hall, but {name} does not come. {name} is found dead at home.',
      'The sun rises over the rice fields, but the door of {name}\'s house is wide open… {name} died in the night.',
      'The temple bell rings at dawn. Sad news: {name} fell to the ninjas last night.',
    ],
    killedRole: '{name} was the {role}.',
    saved: [
      'Morning comes. The ninjas struck last night, but the Healer arrived just in time! Nobody died.',
      'The rooster crows. There are signs of a struggle at one house, but the Healer saved the victim. Everyone survived.',
    ],
    quietMorning: 'Morning comes quietly. There was no attack last night.',
    clue: {
      saksi: [
        'The tea seller saw {A} and {B} whispering by the well at midnight.',
        'A fisherman saw {A} and {B} walking together toward the bamboo forest before dawn.',
        'The temple keeper saw {A} and {B} exchanging something behind the torii gate.',
      ],
      saksiNote: 'Witnesses can be mistaken.',
      bersih: [
        '{A} was seen minding the stall with the salt merchant all night. {A} is definitely not a ninja.',
        '{A} helped deliver a baby next door all night long. {A} is definitely not a ninja.',
      ],
      bersihNote: 'A clean alibi is always true.',
      angin: ['A rumour is going around: one of {A}, {B} or {C} is a ninja.', 'A rumour is going around: one of {A} or {B} is a ninja.'],
      anginNote: 'Rumours are always true: exactly one of them is a ninja.',
    },
    clueTitle: { saksi: '🗣️ Witness', bersih: '🧾 Clean alibi', angin: '🌬️ Rumour' },
    ninjaLeft: (n) => `🥷 Ninjas still hiding: ${n}.`,
    jailed: 'The village guard takes {name} to jail. When the mask comes off, {name} is the {role}!',
    jailedBad: 'A ninja has been caught!',
    jailedGood: 'Too bad, {name} was not a ninja.',
    tie: 'Still a tie. Nobody goes to jail today.',
    winGood: 'Every ninja has been caught. Peace returns to Sakura Village!',
    winTeam: 'The ninjas have taken over the village. The Ninja clan wins!',
  },
};

export const ROLE_TXT = {
  id: {
    name: { nin: 'Ninja', tab: 'Tabib', mat: 'Mata-mata', pen: 'Penduduk' },
    icon: { nin: '🥷', tab: '🌿', mat: '👁️', pen: '🧑‍🌾' },
    goal: {
      nin: 'Kamu ninja penyusup. Setiap malam pilih satu warga untuk disingkirkan. Siang hari berbaurlah dan jangan sampai dipenjara. Sekali per game kamu boleh memakai Fitnah: memilih dua nama untuk kabar saksi besok pagi.',
      tab: 'Setiap malam jaga satu orang dari serangan ninja. Tidak boleh orang yang sama dua malam berturut-turut; dirimu sendiri hanya sekali per game.',
      mat: 'Setiap malam selidiki satu orang: ninja atau bukan. Hanya kamu yang melihat hasilnya; pandai-pandailah memakainya.',
      pen: 'Kamu tidak punya aksi malam. Dengarkan kabar, amati teman-temanmu, lalu penjarakan semua ninja lewat voting.',
    },
    act: { nin: 'Pilih warga yang disingkirkan malam ini', tab: 'Pilih siapa yang kamu jaga malam ini', mat: 'Pilih siapa yang kamu selidiki', pen: 'Penduduk tidak punya aksi malam. Ketuk nama siapa saja supaya tidak ketahuan.' },
  },
  en: {
    name: { nin: 'Ninja', tab: 'Healer', mat: 'Spy', pen: 'Villager' },
    icon: { nin: '🥷', tab: '🌿', mat: '👁️', pen: '🧑‍🌾' },
    goal: {
      nin: 'You are an infiltrating ninja. Each night choose one villager to eliminate. By day, blend in and avoid jail. Once per game you may use Slander: pick two names for tomorrow morning\'s witness report.',
      tab: 'Each night guard one person from the ninja attack. Not the same person two nights in a row; yourself only once per game.',
      mat: 'Each night investigate one person: ninja or not. Only you see the result; use it wisely.',
      pen: 'You have no night action. Listen to the news, watch your friends, then jail every ninja by voting.',
    },
    act: { nin: 'Choose the villager to eliminate tonight', tab: 'Choose who you guard tonight', mat: 'Choose who you investigate', pen: 'Villagers have no night action. Tap any name so nobody can tell.' },
  },
};

export const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
