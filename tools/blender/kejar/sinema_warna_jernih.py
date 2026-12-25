"""Warna akhir yang tetap tajam: cahaya mekar tipis hanya di api/jendela, tepi sedikit gelap, tanpa butiran dan tanpa pergeseran warna. python3 sinema_warna_jernih.py <masuk/> <keluar/>"""
import cv2, sys, glob, os, numpy as np
A, B = sys.argv[1], sys.argv[2]; os.makedirs(B, exist_ok=True); V = None
for i, f in enumerate(sorted(glob.glob(A + '/*.png'))):
    a = cv2.imread(f); h, w = a.shape[:2]
    if V is None: Y, X = np.mgrid[0:h, 0:w]; r = np.hypot((X - w / 2) / (w / 2), (Y - h / 2) / (h / 2)); V = cv2.merge([(255 * (1 - .22 * np.clip(r - .55, 0, 1) ** 1.5)).astype(np.uint8)] * 3)
    k = cv2.resize(a, (w // 4, h // 4), interpolation=cv2.INTER_AREA); t = cv2.subtract(k, (195, 195, 195, 0)); g = cv2.addWeighted(cv2.GaussianBlur(t, (0, 0), 5), .9, cv2.GaussianBlur(t, (0, 0), 16), .9, 0); a = cv2.add(a, cv2.resize(g, (w, h)))
    hl = cv2.GaussianBlur(a, (0, 0), 1.1); a = cv2.addWeighted(a, 1.35, hl, -.35, 0); cv2.imwrite(f'{B}/{i:04d}.png', cv2.multiply(a, V, scale=1 / 255))
