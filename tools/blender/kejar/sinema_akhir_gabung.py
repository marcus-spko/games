"""Gabungkan gambar jadi film penutup: python3 sinema_akhir_gabung.py <folder gambar> <suara.wav> <keluar.mp4> [kbps]
A 0–4 dtk, B 4–8, C 8–13,5; pergantian adegan melebur 4 gambar. Gambar yang belum ada diisi gambar terdekat (hanya untuk uji)."""
import sys, os, glob, subprocess, shutil, cv2
D, WAV, OUT = sys.argv[1:4]; LAJU = sys.argv[4] if len(sys.argv) > 4 else '9000'; SINI = os.path.dirname(os.path.abspath(__file__)); M, J = '/tmp/ak/film_mentah', '/tmp/ak/film_jernih'
for d in (M, J): shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
ada = {s: sorted(int(os.path.basename(f)[1:5]) for f in glob.glob(f'{D}/{s}*.png')) for s in 'ABC'}; kurang = 0; W, H = 1920, 872
def baca(s, i):
    global kurang; k = min(ada[s], key=lambda q: abs(q - i)); kurang += k != i; g = cv2.imread(f'{D}/{s}{k:04d}.png'); return g if g.shape[1] == W else cv2.resize(g, (W, H), interpolation=cv2.INTER_CUBIC)
for n in range(324):
    s, i = ('A', n) if n < 96 else ('B', n - 96) if n < 192 else ('C', n - 192); g = baca(s, i)
    if s != 'A' and i < 4: g = cv2.addWeighted(baca('AB'[s == 'C'], 96 + i), 1 - (i + 1) / 5, g, (i + 1) / 5, 0)
    cv2.imwrite(f'{M}/{n:04d}.png', g)
print('gambar pengganti:', kurang); subprocess.run([sys.executable, f'{SINI}/sinema_warna_jernih.py', M + '/', J + '/'], check=True)
for ps in (1, 2): # dua putaran, 9 Mbps: 15 MB, dari dekat nyaris tidak terbedakan dari berkas 54 MB (crf 19)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '24', '-i', J + '/%04d.png', *(['-i', WAV] if ps == 2 else []), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'slower', '-b:v', LAJU + 'k', '-maxrate', str(int(LAJU) * 16 // 10) + 'k', '-bufsize', str(int(LAJU) * 2) + 'k', '-pass', str(ps), '-passlogfile', '/tmp/ak/dua', '-profile:v', 'high', '-level', '4.2', '-g', '72', *(['-c:a', 'aac', '-b:a', '160k', '-t', '13.5', '-movflags', '+faststart', OUT] if ps == 2 else ['-an', '-f', 'null', '-'])], check=True)
print(round(os.path.getsize(OUT) / 1e6, 1), 'MB')
