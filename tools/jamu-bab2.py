"""Membuat ulang kelima level Bab 2 Jamu Run dan daftar berkas tanpa internet: python3 tools/jamu-bab2.py"""
import subprocess, os
D = os.path.dirname(os.path.abspath(__file__))
for n in ['sawah', 'bambu', 'mata-air', 'buto', 'raja']: subprocess.run(['python3', f'{D}/jamu-{n}.py'], check=True)
subprocess.run(['node', f'{D}/berkas-jamu.mjs'], check=True)
