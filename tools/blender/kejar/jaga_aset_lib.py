"""Tanduk dan mahkota padi Raja Tuyul"""
from tokoh import *
def tanduk(r, hd, hf, hu, Y, p):
    for s_ in (-1, 1): P = [hd + hu * (.13 + .10 * t) + Y * s_ * (.10 + .10 * math.sin(t * 1.5)) + hf * (.04 + .05 * t * t) for t in np.linspace(0, 1, 7)]; r(sdf([cap(a, b, .034 * (1 - i / 7.5), .034 * (1 - (i + 1) / 7.5)) for i, (a, b) in enumerate(zip(P, P[1:]))], .01, .008), TCL)
    for s_ in (-1, 1): t0 = hd + hf * .17 - hu * .115 + Y * s_ * .055; r(sdf([cap(t0, t0 + hu * .055 + hf * .012, .014, .004)], .005, .005), TCL)
EM = mat('emasr', '#d99a1c', rough=.25, spec=.8); PDI = mat('pdr', '#f0b030', '#ffd970', scale=30, rough=.5)
def mahkota(r, hd, hf, hu, Y, p):
    tanduk(r, hd, hf, hu, Y, p); pr = [hd + hf * .165 * math.cos(t) + Y * .160 * math.sin(t) + hu * .085 for t in np.linspace(0, 6.2832, 25)]; r(sdf([cap(a, b, .021) for a, b in zip(pr, pr[1:])], .008, .008), EM)
    for i in range(11):
        t = i / 11 * 6.2832; b0 = hd + hf * .165 * math.cos(t) + Y * .160 * math.sin(t) + hu * .095; o_ = hf * math.cos(t) + Y * math.sin(t); h_ = .15 + .03 * (i % 2); r(sdf([cap(b0, b0 + hu * h_ * .6 + o_ * .02, .008)], .005, .005), PDI)
        r(sdf([ell(b0 + hu * (h_ * (.45 + .11 * k)) + o_ * (.02 + .012 * k) + (hf * -math.sin(t) + Y * math.cos(t)) * (.011 * (-1) ** k), (.013, .013, .020)) for k in range(6)], .004, .005), PDI)
    pr = [hd - hu * .215 + hf * (.115 * math.cos(t) + .03) + Y * .115 * math.sin(t) - hu * .03 * math.cos(t) for t in np.linspace(0, 6.2832, 21)]; r(sdf([ell(q, (.021,) * 3) for q in pr], .004, .007), EM)
