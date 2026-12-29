"""Bagian bersama kelima level Bab 2 Jamu Run (dipakai tools/jamu-sawah.py, -bambu, -mata-air, -buto, -raja).
Mengubah halaman uji menjadi level sungguhan: kemajuan dan bintang disimpan bersama Bab 1, tombol ke level berikutnya, dua bahasa, dan mode tanpa internet.
Ubah nomor V di sini bila ada level Bab 2 yang berubah, lalu jalankan `python3 tools/jamu-bab2.py`."""
import re
V = 'v=16'
HAL = {6: 'jamu-sawah', 7: 'jamu-bambu', 8: 'jamu-mata-air', 9: 'jamu-buto', 10: 'jamu-raja'}
BINTANG = {6: 'sampai ke hutan · ★ padi ≥ 60% · ★ tanpa jatuh, kena paling banyak 1×', 7: 'sampai ke seberang · ★ padi ≥ 60% · ★ tanpa jatuh, kena paling banyak 1×', 9: 'bebaskan Buto · ★ padi ≥ 60% · ★ tanpa jatuh', 10: 'kalahkan Raja · ★ padi ≥ 60% · ★ kehilangan paling banyak 1 nyawa'}
def naskah(s, no):
    def R(a, b, n=1):
        nonlocal s; assert s.count(a) == n, (no, a[:80], s.count(a)); s = s.replace(a, b)
    s, n = re.subn(r"'j[sbhat]_maju'", "'jr_maju'", s); assert n == 2, n
    R("if (false) setTimeout(() => simpanDiHP(15", "if (!Q.get('uji')) setTimeout(() => simpanDiHP(15")
    s, n = re.subn(r'<small>Uji Level \d+ · bukan bagian dari game yang tayang</small>', f'<small>Bab 2 · Level {no}</small>', s); assert n == 1, n
    s, n = re.subn(r'<a href="\.\./[a-z-]+/">Ke [^<]*</a></div>`', '<a href="../kejar-tuyul/?bab=2">Menu Jamu Run</a></div>`', s); assert n == 1, n
    # kartu hasil: tanpa pertanyaan uji, dengan syarat bintang dan tombol ke level berikutnya
    syarat = '' if no == 8 else f'<p><small>★ {BINTANG[no]}</small></p>'
    R('${tanyaRasa()}<div class="row"><button data-a="copy">Salin hasil untuk Claude</button><button class="g" data-a="ulang">Main lagi</button><button class="g" data-a="home">Menu</button></div>', syarat + ("${w ? `<p><b>Tamat · Semua bintang: ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].reduce((a, i) => a + (BT()[i] || 0), 0)} dari 30</b></p>` : ''}" if no == 10 else '') + '<div class="row">${w ? \'<button data-a="berikut">' + ('Menu' if no == 10 else f'Lanjut Level {no + 1}') + '</button>\' : \'\'}<button class="${w ? \'g\' : \'\'}" data-a="ulang">Main lagi</button><button class="g" data-a="copy">Salin hasil untuk Claude</button>' + ("${w ? '' : '<button class=\"g\" data-a=\"menu2\">Menu</button>'}" if no == 10 else '<button class="g" data-a="menu2">Menu</button>') + '</div>')
    a, b = s.index('let nilai = {}; const RASA'), s.index('const report = () => { if (level'); s = s[:a] + s[b:]; s, n = re.subn(r"nilai = \{\};", '', s); assert n <= 1
    s, n = re.subn(r" · [a-z]+: \$\{nilai\.[a-z]+ \|\| '-'\}", '', s); assert n >= 3, n
    a = s.index("if (A === 'rasa') {"); b = s.index("if (A === 'mulai9')", a); s = s[:a] + f"if (A === 'berikut') {{ sapu(() => {{ location.href = '{'../kejar-tuyul/?bab=2' if no == 10 else '../' + HAL[no + 1] + '/'}'; }}); return; }} if (A === 'menu2') {{ sapu(() => {{ location.href = '../kejar-tuyul/?bab=2'; }}); return; }} " + s[b:]
    s, n = re.subn(r'Jamu Run uji Level \d+ v\d+ ', f'Jamu Run Level {no} ', s); assert n == 1, n
    # bintang tersimpan
    if no == 10: # film penutup: diputar sendiri saat menang pertama kali, sesudah itu lewat tombol
        R("function finish() { if (level === 10) { hasil10(); return; }", "function finish() { if (level === 10) { if (s.phase === 'won' && !maju.tamat) { maju.tamat = 1; BT()[10] = Math.max(BT()[10] || 0, E.stars(s)); simpan(); mode = 'end'; mulaiFilm('akhir', hasil10); return; } hasil10(); return; }")
        R('data-a="berikut">Menu</button>\' : \'\'}', 'data-a="berikut">Menu</button><button class="g" data-a="akhir">Film penutup</button>\' : \'\'}'); R("if (A === 'berikut') {", "if (A === 'akhir') { mulaiFilm('akhir', hasil10); return; } if (A === 'berikut') {")
    if no == 8: R("n = jg.G.bintang(q); $('ctl').classList.add('hide'); show(`<div class=\"babak h9\">", "n = jg.G.bintang(q); if (w) { BT()[8] = Math.max(BT()[8] || 0, n); simpan(); } $('ctl').classList.add('hide'); show(`<div class=\"babak h9\">")
    else: R(f"function hasil{no}() {{ const w = s.phase === 'won', n = E.stars(s);", f"function hasil{no}() {{ const w = s.phase === 'won', n = E.stars(s); if (w) {{ BT()[{no}] = Math.max(BT()[{no}] || 0, n); simpan(); }}")
    # teks yang belum lewat penerjemah
    s = re.sub(r"\$\('bar'\)\.children\[2\]\.textContent = ('[^']+')", r"$('bar').children[2].textContent = TR(\1)", s); s = re.sub(r"(stroke|fill)Text\('(Tabrak!)'", r"\1Text(TR('\2')", s); s = re.sub(r">(Orang-orangan|Jembatan|Raja|Tuyul terusir) \$\{s\.usir\}/(\d)</b>", r">${TR('\1')} ${s.usir}/\2</b>", s)
    return s
def halaman(h, no):
    h, n = re.subn(r'<title>Jamu Run · uji Level \d+</title>', f'<title>Jamu Run · Level {no}</title>', h); assert n == 1, n; return h.replace(' .h9 p small { display: none; }', '')
