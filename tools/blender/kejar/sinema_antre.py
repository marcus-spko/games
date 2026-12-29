# menjalankan baris demi baris di antre.txt; laptop dijaga tetap bangun hanya selama program ini berjalan
import subprocess, os, sys, time, ctypes
D = os.path.dirname(os.path.abspath(__file__)); BL = sys.argv[1]; ctypes.windll.kernel32.SetThreadExecutionState(0x80000001); n = 0; sepi = 0
while sepi < 120 and not os.path.exists(os.path.join(D, 'hasil', 'BERHENTI')):
    L = [q.strip() for q in open(os.path.join(D, 'antre.txt')) if q.strip()]
    if n < len(L):
        sk, bk, leb, sp, *pak = L[n].split(); lg = open(os.path.join(D, 'log_hasil.txt'), 'a')
        subprocess.run([BL, '-b', os.path.join(D, 'dunia.blend'), '-P', os.path.join(D, 'hitung3.py'), '--', 'HIP', sk, bk, leb, sp, os.path.join(D, 'hasil')] + [os.path.join(D, q) for q in pak], stdout=lg, stderr=subprocess.STDOUT, creationflags=0x08000000 | 0x00004000); n += 1; sepi = 0
    else: time.sleep(60); sepi += 1
