"""The explorer: walk sheet (down / up / left / right x idle, step, step) and portrait."""
import numpy as np
from PIL import Image
from px import Art, R, INK, rgb

FW, FH = 56, 66


class Fig(Art):
    """Art canvas addressed in 1x character units, rendered at scale k."""

    def __init__(s, k=1, ox=0, oy=0):
        super().__init__(FW * k, FH * k, 7)
        s.k, s.ox, s.oy = k, ox, oy

    def P(s, *p):
        return s.poly(*[((x + s.ox) * s.k, (y + s.oy) * s.k) for x, y in p])

    def E(s, cx, cy, rx, ry):
        return s.ell((cx + s.ox) * s.k, (cy + s.oy) * s.k, rx * s.k, ry * s.k)

    def B(s, x, y, w, h):
        return s.rect((x + s.ox) * s.k, (y + s.oy) * s.k, w * s.k, h * s.k)

    def L(s, pts, w=1):
        return s.line([((x + s.ox) * s.k, (y + s.oy) * s.k) for x, y in pts], max(1, round(w * s.k * .8)))

    def lit(s, cx, cy, r, t=.5, g=.35):
        return t - ((s.xx / s.k - cx - s.ox) * .45 + (s.yy / s.k - cy - s.oy) * .8) / r * g

    def part(s, m, name, t, ink=True):
        s.fill(m, name, t, dither=.45)
        if ink:
            s.ink(m)


def eye(s, x, y, w=3, flip=False):
    s.flat(s.B(x - (0 if flip else 1), y + 1, w + 1, 4.4), 'fffaf0')
    s.flat(s.B(x, y, w, 5), '1c1016')
    s.flat(s.B(x, y + 3.2, w, 1.8), '9a3f45')
    s.flat(s.B(x + (0 if not flip else w - 1), y + 1, 1, 1), 'ffffff')
    s.flat(s.B(x - 1, y - .6, w + 2, 1.2), '1c1016')


def leg(s, x, y0, y1, toe=0, dark=0.0):
    """Trouser + boot; y1 is the sole."""
    s.part(s.B(x, y0, 6, max(1, y1 - 6 - y0 + 1)), 'hair', .50 - dark)
    b = s.P((x - .5, y1 - 7), (x + 6, y1 - 7), (x + 6 + max(0, toe), y1 - 3), (x + 6 + max(0, toe), y1), (x - 1 + min(0, toe), y1), (x - 1 + min(0, toe), y1 - 3))
    s.part(b, 'wood', s.lit(x + 3, y1 - 4, 8, .44 - dark))
    s.flat(s.B(x, y1 - 7, 6, 1), 'a1693d')


def arm(s, x0, y0, x1, y1, dark=0.0):
    m = s.P((x0 - 3, y0), (x0 + 2.6, y0 - .5), (x1 + 3, y1 - 2), (x1 - 3, y1 - 1))
    s.part(m, 'red', s.lit(x0, y0 + 4, 9, .56 - dark))
    s.part(s.P((x1 - 3.4, y1 - 2.4), (x1 + 3.2, y1 - 3), (x1 + 3, y1 - .4), (x1 - 3, y1)), 'hair', .62 - dark)
    g = s.E(x1, y1 + 1.6, 2.8, 2.6)
    s.part(g, 'cream', s.lit(x1, y1 + 1, 4, .74 - dark))


def side(f, k=1):
    """Three-quarter view walking right."""
    bob = 0 if f == 0 else -1
    s = Fig(k, -8, -2)
    st = {0: 0, 1: 1, 2: -1}[f]
    if f == 0:
        leg(s, 39, 51, 63, 1.5, .10)
        leg(s, 31, 51, 64, 1)
    else:
        a, b = (4, -4) if st > 0 else (-4, 4)
        leg(s, 35 + b, 51, 61.5 if b < 0 else 63, 1.5, .12)
        leg(s, 35 + a, 51, 61.5 if a < 0 else 64, 1.5)
    s.oy += bob
    sw = st * 1.5
    tail = s.P((20, 10), (24, 8), (28, 12), (26, 20), (27, 28), (29, 33), (26, 36 - sw), (25 - sw, 43), (22.5 - sw, 41), (20 - sw, 44), (18 - sw, 41), (14 - sw, 43), (12 - sw, 38), (12 - sw, 34), (15, 31), (18, 25), (18, 15))
    s.part(tail, 'hair', .44 + np.sin(s.xx / s.k * 1.3 + s.yy / s.k * .25) * .10 - (s.yy / s.k - 20) / 110)
    arm(s, 45, 38, 47 - st * 3, 46, .12)
    coat = s.P((31, 36), (36, 34), (43, 34), (46.5, 38), (46.5, 45), (48.5, 53), (44.5, 55), (41, 52), (37, 52), (35.5, 56), (26.5 - sw, 54), (27.5, 47), (28, 40))
    s.part(coat, 'red', s.lit(36, 42, 15, .52) - ((s.xx / s.k - s.ox) < 31) * .06)
    s.part(s.P((35.5, 35), (43, 35), (43.5, 44), (36.5, 44)), 'cream', s.lit(39, 38, 12, .78), False)
    s.flat(s.L([(37, 35), (39.5, 39), (42.5, 35)]), '8a4a30')
    s.flat(s.E(39.7, 40.4, 1.4, 1.4), 'fbdc63')
    s.part(s.B(35.5, 44, 9, 3), 'wood', .55, False)
    s.flat(s.B(39, 44, 2, 3), 'fbdc63')
    s.part(s.P((37, 47), (44, 47), (44.5, 52), (38, 52)), 'hair', .34, False)
    s.flat(s.L([(36.2, 36), (36.6, 44), (36.6, 53)]), 'e6d7b2')
    s.flat(s.L([(43.6, 36), (44.2, 45), (45.4, 53)]), 'dcc394')
    s.flat(s.L([(27 - sw, 53), (35, 55)]), 'd2704a')
    arm(s, 30.5, 38, 28.5 + st * 4, 46.5)
    s.part(s.E(36, 34.6, 3.4, 2), 'skin', .36, False)
    # head
    s.part(s.E(36, 20, 16.2, 13.6), 'hair', s.lit(36, 18, 15, .46))
    s.part(s.P((33, 20), (48, 18), (48.6, 26), (48, 30.5), (45, 34), (40, 35.4), (35.5, 33.6), (33, 29)), 'skin', .72 - np.clip((25 - (s.yy / s.k - s.oy)) / 14, 0, .3) - ((s.xx / s.k - s.ox) < 35.5) * .14, False)
    s.part(s.E(30, 27.6, 2.6, 3.2), 'skin', .62)
    s.flat(s.E(30.2, 28, 1, 1.4), 'b0694f')
    eye(s, 37, 23.6, 3)
    eye(s, 45, 23.6, 2.4)
    s.flat(s.B(36, 29.4, 2.4, 1), 'f0a58a')
    s.flat(s.B(41, 31.4, 2.4, 1), 'c06a5c')
    bang = s.P((24, 16), (28, 9.5), (36, 6.6), (44, 8), (50, 13), (52.4, 20), (51, 25), (49, 23), (48.6, 20), (46.4, 22), (44.4, 19), (43, 23.6), (40, 22.4), (38.4, 20), (36.4, 24), (34, 22), (33.6, 27), (32.8, 33.6), (30.4, 32.4), (31, 24), (27, 24), (24, 22))
    hl = np.sin((s.xx / s.k - s.ox) * .9 + (s.yy / s.k - s.oy) * .16) * .08
    band = np.exp(-(((s.yy / s.k - s.oy) - 13.5 - np.abs(s.xx / s.k - s.ox - 37) * .16) / 1.6) ** 2) * .20
    s.part(bang, 'hair', s.lit(37, 16, 18, .50, .30) + hl + band)
    s.part(s.P((48.4, 21), (51.4, 23), (50.8, 29), (49.4, 34.6), (47.8, 33), (49, 27)), 'hair', .40)
    for a in ([(30.5, 12), (31.6, 18), (31.2, 24)], [(38, 10), (37.6, 16), (36.6, 21)], [(43.8, 10), (44.4, 15), (43.4, 20)]):
        s.flat(s.L(a), R['hair'][1], .7)
    s.part(s.P((22.6, 9), (26, 7.6), (27.2, 13), (24.4, 14.6)), 'red', .72)
    s.part(s.E(26, 7.4, 1.8, 1.8), 'gold', .74)
    s.flat(s.L([(19.4, 22), (23, 20)], 1.4), 'eebc44')
    return s


def front(f, k=1):
    bob = 0 if f == 0 else -1
    s = Fig(k, 0, -2)
    a, b = {0: (64, 64), 1: (64, 61), 2: (61, 64)}[f]
    leg(s, 21, 51, a, -.6)
    leg(s, 29.6, 51, b, .6, .05)
    s.oy += bob
    sw = {0: 0, 1: 1.4, 2: -1.4}[f]
    s.part(s.P((13, 12), (18, 9), (20, 30), (18, 37), (15.5 - sw, 43), (13 - sw, 40), (10.6 - sw, 42), (9.4 - sw, 36), (11, 28), (11, 18)), 'hair', .40 + np.sin(s.xx / s.k * 1.4) * .09)
    arm(s, 19.5, 38, 17 - sw * .4, 46.5 + sw)
    arm(s, 36.5, 38, 39 - sw * .4, 46.5 - sw, .07)
    coat = s.P((20, 36), (24, 34), (32, 34), (36, 36), (37, 44), (39, 54), (33, 55.4), (31, 52), (25, 52), (23, 55.4), (17, 54), (19, 44))
    s.part(coat, 'red', s.lit(28, 42, 15, .52))
    s.part(s.P((24, 35), (32, 35), (32.6, 44), (23.4, 44)), 'cream', s.lit(27, 38, 12, .78), False)
    s.flat(s.L([(25, 35), (28, 39), (31, 35)]), '8a4a30')
    s.flat(s.E(28, 40.4, 1.5, 1.5), 'fbdc63')
    s.part(s.B(23, 44, 10, 3), 'wood', .55, False)
    s.flat(s.B(27, 44, 2.4, 3), 'fbdc63')
    s.part(s.P((24, 47), (32, 47), (32, 52), (24, 52)), 'hair', .34, False)
    s.flat(s.L([(23.4, 36), (23, 45), (22, 54)]), 'e6d7b2')
    s.flat(s.L([(32.6, 36), (33, 45), (34, 54)]), 'dcc394')
    s.part(s.E(28, 34.8, 3.2, 2), 'skin', .36, False)
    s.part(s.E(28, 20, 16, 13.8), 'hair', s.lit(28, 18, 15, .42))
    s.part(s.P((17.4, 19), (38.6, 19), (39, 27), (37, 32), (32, 35.2), (28, 35.8), (24, 35.2), (19, 32), (17, 27)), 'skin', .74 - np.clip((25 - (s.yy / s.k - s.oy)) / 14, 0, .3), False)
    eye(s, 20.6, 24, 3)
    eye(s, 32.4, 24, 3, True)
    s.flat(s.B(18.4, 30, 2.6, 1), 'f0a58a')
    s.flat(s.B(35, 30, 2.6, 1), 'f0a58a')
    s.flat(s.B(26.8, 32, 2.6, 1), 'c06a5c')
    bang = s.P((12.6, 22), (14, 13.5), (20, 8), (28, 6.2), (36, 8), (42, 13.5), (43.4, 22), (42.4, 31), (39.6, 34), (38.4, 30), (39.4, 24), (36.6, 22), (34.6, 24.2), (32, 20), (29.6, 24.4), (26.6, 24), (25, 20), (22.4, 24.2), (19.4, 21.6), (17, 24), (17.6, 30), (16.4, 34), (13.6, 31))
    hl = np.sin((s.xx / s.k - s.ox) * .9) * .08
    band = np.exp(-(((s.yy / s.k - s.oy) - 13 - np.abs(s.xx / s.k - s.ox - 28) * .20) / 1.6) ** 2) * .20
    s.part(bang, 'hair', s.lit(28, 16, 18, .50, .30) + hl + band)
    for a in ([(25, 9), (24.4, 15), (25, 20)], [(31, 9), (31.6, 15), (31.4, 20)], [(18.6, 13), (17.4, 21)], [(37.4, 13), (38.6, 21)]):
        s.flat(s.L(a), R['hair'][1], .7)
    s.part(s.P((13, 11), (17, 8.4), (18.4, 13), (14.6, 15)), 'red', .72)
    s.part(s.E(16.6, 8.6, 1.8, 1.8), 'gold', .74)
    return s


def back(f, k=1):
    bob = 0 if f == 0 else -1
    s = Fig(k, 0, -2)
    a, b = {0: (63, 63), 1: (63, 60), 2: (60, 63)}[f]
    leg(s, 21, 51, a)
    leg(s, 29.6, 51, b, 0, .05)
    s.oy += bob
    sw = {0: 0, 1: 1.6, 2: -1.6}[f]
    arm(s, 19.5, 38, 17, 46.5 - sw)
    arm(s, 36.5, 38, 39, 46.5 + sw, .07)
    coat = s.P((20, 36), (24, 34), (32, 34), (36, 36), (37, 44), (39.4, 54), (30, 56), (28, 50), (26, 56), (16.6, 54), (19, 44))
    s.part(coat, 'red', s.lit(28, 42, 15, .50))
    s.flat(s.L([(20, 45), (36, 45)], 1.6), '7f4d30')
    s.flat(s.L([(17.4, 53), (26, 55)]), 'd2704a')
    s.flat(s.L([(30, 55), (38.6, 53)]), 'd2704a')
    sat = s.P((29, 42), (37, 42), (37.6, 49), (28.6, 49))
    s.part(sat, 'wood', .62)
    s.flat(s.L([(21, 36), (34, 43)], 1.4), 'a1693d')
    hair = np.sin((s.xx / s.k - s.ox) * 1.1) * .08
    s.part(s.E(28, 20.5, 16, 14.2), 'hair', s.lit(28, 18, 17, .48, .32) + hair)
    band = np.exp(-(((s.yy / s.k - s.oy) - 12 - np.abs(s.xx / s.k - s.ox - 28) * .2) / 1.5) ** 2) * .16
    cap = s.E(28, 20.5, 14.6, 12.8)
    s.fill(cap, 'hair', s.lit(28, 18, 17, .48, .32) + hair + band, dither=.45)
    tail = s.P((24, 12), (32, 12), (35, 20), (35.4 + sw * .4, 32), (33 + sw, 41), (31 + sw, 38.4), (28 + sw, 44), (25 + sw, 39), (22.6 + sw, 41), (21 + sw * .4, 32), (21.4, 20))
    s.part(tail, 'hair', .50 + np.sin((s.xx / s.k - s.ox) * 1.4) * .12 - (s.yy / s.k - 24) / 120)
    s.part(s.P((23.6, 9.6), (32.4, 9.6), (33, 14), (23, 14)), 'red', .70)
    s.part(s.E(28, 11.6, 2.2, 2.2), 'gold', .76)
    s.flat(s.L([(21.6, 27), (34.6, 27)], 1.4), 'd99a2e')
    return s


def sheet():
    out = Image.new('RGBA', (FW * 3, FH * 4))
    for f in range(3):
        for r, im in enumerate((front(f), back(f), None, side(f))):
            im = side(f).img().transpose(Image.FLIP_LEFT_RIGHT) if im is None else im.img()
            out.paste(im, (f * FW, r * FH))
    return out


def portrait():
    """Head-and-shoulders close-up, 72x72."""
    im = side(0, 2).img()
    return im.crop((14, 4, 92, 82))
