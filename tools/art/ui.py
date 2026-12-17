"""HUD art: frames (9-slice), hearts, buttons and tool icons."""
import math
import numpy as np
from px import Art, R, INK, rgb
import props


def heart(kind):
    s = Art(19, 17, 700)
    m = (np.hypot(s.xx - 5.4, s.yy - 5.4) <= 4.6) | (np.hypot(s.xx - 12.6, s.yy - 5.4) <= 4.6) | s.poly((1, 7), (17, 7), (9, 15))
    full = [(96, 14, 26), (178, 22, 36), (222, 34, 46), (248, 62, 66), (255, 110, 104)]
    t = np.clip(.62 - (s.xx - 6) / 34 - (s.yy - 5) / 17, 0, .99)
    if kind != 'empty':
        c = np.array(full)[(t * 5).astype(int)]
        s.c[m], s.a[m] = c[m], 1
        s.flat(s.rect(4, 3, 3, 1) | s.rect(3, 4, 2, 2), 'ffe8e0')
    if kind != 'full':
        e = m if kind == 'empty' else m & (s.xx >= 9)
        s.flat(e, '241a1a')
        s.ink(m & (s.xx >= (0 if kind == 'empty' else 9)), (176, 132, 78))
        if kind == 'half':
            s.flat(s.rect(9, 5, 1, 9) & m, '241a1a')
    s.outline()
    return s


def panel(w=48, h=48, gold=True):
    """Dark leather panel with antique gold rule and corner rosettes (9-slice 16px)."""
    s = Art(w, h, 710)
    s.fill(s.rect(1, 1, w - 2, h - 2), 'night', .62, dither=.5)
    s.c[s.a > 0] = np.array((31, 22, 18)) + ((s.b[s.a > 0] > .5)[:, None] * 3)
    ring = s.rect(1, 1, w - 2, h - 2) & ~s.rect(4, 4, w - 8, h - 8)
    s.fill(ring, 'gold', .50 + np.where((s.yy < 2) | (s.xx < 2), .22, 0) - np.where((s.yy > h - 4) | (s.xx > w - 4), .16, 0), dither=0)
    s.flat(s.rect(4, 4, w - 8, h - 8) & ~s.rect(5, 5, w - 10, h - 10), (12, 8, 8))
    for cx, cy in ((7, 7), (w - 8, 7), (7, h - 8), (w - 8, h - 8)):
        q = s.ell(cx, cy, 7, 7)
        s.fill(q, 'gold', .56 - ((s.xx - cx) + (s.yy - cy)) / 34, dither=.3)
        s.ink(q, (40, 22, 12))
        s.flat(s.ell(cx, cy, 4, 4), (34, 22, 18))
        s.wheel(cx, cy, 4, 'gold', 4, False, 1.2, .62)
    s.ink(s.rect(0, 0, w, h) & (s.a > 0), INK)
    s.outline()
    return s


def ring(size=60):
    """Circular antique-gold frame."""
    s = Art(size, size, 720)
    c = (size - 1) / 2
    d = np.hypot(s.xx - c, s.yy - c)
    s.flat(d <= c, INK)
    r = (d <= c - 1) & (d > c - 5.2)
    an = np.arctan2(s.yy - c, s.xx - c)
    s.fill(r, 'cream', .62 - np.sin(an + .9) * .22 + np.sin((d - c + 5) / 4.2 * math.pi) * .16 + (s.n(7) - .5) * .25, dither=.5)
    for i in range(4):
        a = i * math.pi / 2
        s.fill(s.ell(c + math.cos(a) * (c - 3), c + math.sin(a) * (c - 3), 3, 3) & r, 'cream', .9)
    inn = d <= c - 5.2
    s.fill(inn, 'night', .60 - d / c * .25)
    s.ink(inn)
    return s


def bar():
    """Parchment-coloured health bar casing (9-slice, 10px)."""
    s = Art(40, 20, 730)
    m = s.poly((0, 1), (33, 1), (39, 7), (39, 12), (33, 18), (0, 18))
    s.fill(m, 'cream', .80 - s.yy / 60 + (s.n(6) - .5) * .25, dither=.5)
    s.ink(m)
    i = s.rect(5, 5, 28, 10)
    s.flat(i, (24, 18, 16))
    s.ink(i)
    return s


def tag():
    s = Art(48, 20, 731)
    m = s.poly((4, 0), (43, 0), (47, 5), (47, 14), (43, 19), (4, 19), (0, 14), (0, 5))
    s.flat(m, (28, 22, 22))
    s.fill(m, 'cream', .62 - s.yy / 70, dither=.4)
    s.ink(m)
    i = s.poly((5, 3), (42, 3), (44, 6), (44, 13), (42, 16), (5, 16), (3, 13), (3, 6))
    s.flat(i, (26, 20, 20))
    s.ink(i)
    return s


def banner():
    """Parchment scroll with rolled, torn ends (9-slice: 20px sides)."""
    s = Art(96, 40, 740)
    body = s.rect(8, 5, 80, 30)
    n = s.n(9) - .5
    s.fill(body, 'cloth', .88 + n * .28 - np.abs(s.yy - 18) / 120, dither=.6)
    s.mul(body & ((s.yy < 7) | (s.yy > 32)), .86)
    for x, f in ((1, 1), (82, -1)):
        roll = s.rect(x, 2, 13, 36)
        s.fill(roll, 'cloth', .74 + np.sin((s.xx - x) / 13 * math.pi) * .20 + n * .2, dither=.6)
        s.ink(roll)
        s.fill(s.rect(x + 1, 2, 11, 3), 'cloth', .42)
        s.fill(s.rect(x + 1, 35, 11, 3), 'cloth', .34)
        s.ink(s.rect(x + 1, 2, 11, 4), (70, 44, 34))
    s.mul(s.rect(14, 5, 3, 30) | s.rect(79, 5, 3, 30), .72)
    s.ink(s.a > 0)
    return s


def button(state=0):
    """Gold action plate (9-slice 8px)."""
    s = Art(32, 28, 750)
    m = s.poly((3, 0), (28, 0), (31, 3), (31, 24), (28, 27), (3, 27), (0, 24), (0, 3))
    t = .66 - s.yy / 80 + (.08 if state else 0)
    s.fill(m, 'gold', t, dither=.5)
    s.flat(s.rect(3, 2, 26, 1), 'fbdc63')
    s.fill(s.rect(2, 22, 28, 4), 'gold', .34)
    s.ink(m, (44, 24, 12))
    return s


def dpad():
    s = Art(36, 36, 760)
    m = s.poly((4, 0), (31, 0), (35, 4), (35, 31), (31, 35), (4, 35), (0, 31), (0, 4))
    s.fill(m, 'cream', .66 - (s.xx + s.yy) / 150, dither=.4)
    s.ink(m)
    i = s.poly((5, 3), (30, 3), (32, 5), (32, 30), (30, 32), (5, 32), (3, 30), (3, 5))
    s.flat(i, (30, 25, 25), 1)
    s.ink(i)
    ar = s.poly((17.5, 9), (27, 22), (8, 22)) | s.rect(13, 20, 10, 5)
    s.flat(ar, 'fbf3d8')
    s.ink(ar, (12, 10, 12), .0)
    s.mul(ar & (s.yy > 21), .82)
    return s


def backpack():
    s = Art(38, 40, 770)
    for x in (5, 27):
        p = s.poly((x, 8), (x + 5, 5), (x + 6, 12), (x, 14))
        s.wood(p, .62, False, x)
    m = s.poly((8, 8), (29, 8), (32, 14), (35, 32), (32, 37), (5, 37), (2, 32), (5, 14))
    s.fill(m, 'clay', .46 - (s.xx - 10) / 110 - (s.yy - 20) / 130 + (s.n(5) - .5) * .12)
    s.ink(m)
    f = s.poly((7, 7), (30, 7), (32, 18), (26, 22), (11, 22), (5, 18))
    s.fill(f, 'clay', .60 - (s.yy - 8) / 70 + (s.n(5, 2) - .5) * .12)
    s.ink(f)
    b = s.rect(15, 18, 8, 9)
    s.fill(b, 'gold', .72 - (s.yy - 18) / 30)
    s.ink(b, (60, 34, 14))
    s.flat(s.rect(18, 22, 2, 2), '3a1c10')
    pk = s.rect(9, 28, 20, 7)
    s.ink(pk, R['clay'][1], .8)
    s.outline()
    return s


def trowel():
    """Archaeologist's trowel + brush: the 'examine' action."""
    s = Art(46, 46, 771)
    s.wood(s.line([(35, 10), (42, 3)], 6), .62, True, 1)
    s.fill(s.line([(29, 16), (35, 10)], 3), 'iron', .6)
    m = s.poly((31, 18), (27, 13), (14, 18), (3, 42), (27, 31))
    s.fill(m, 'iron', .78 - (s.xx + s.yy - 30) / 90)
    s.fill(m & s.poly((27, 13), (14, 18), (3, 42)), 'iron', .92)
    s.ink(m)
    s.fill(s.ell(29, 16, 3, 3), 'gold', .6)
    s.ink(s.ell(29, 16, 3, 3))
    s.outline()
    return s


def book():
    s = Art(36, 38, 772)
    pg = s.poly((6, 30), (31, 28), (33, 33), (8, 36))
    s.fill(pg, 'cloth', .86 - (s.yy % 2) * .2)
    s.ink(pg)
    m = s.poly((4, 4), (28, 2), (31, 28), (6, 31))
    s.fill(m, 'red', .60 - (s.xx - 4) / 100 + (s.n(4) - .5) * .1)
    s.ink(m)
    s.ink(s.poly((8, 7), (26, 5), (28, 26), (10, 28)), R['gold'][4])
    s.wheel(17.5, 16.5, 6, 'gold', 8, False, 1.6, .64)
    s.flat(s.line([(5, 5), (7, 30)], 2), R['red'][1])
    s.outline()
    return s


def gear():
    s = Art(36, 36, 773)
    d, an = np.hypot(s.xx - 17.5, s.yy - 17.5), np.arctan2(s.yy - 17.5, s.xx - 17.5)
    m = (d < 11 + 3.4 * (np.cos(an * 8) > .1)) & (d > 4.6)
    s.fill(m, 'cream', .74 - ((s.xx - 17) + (s.yy - 17)) / 56)
    s.ink(m)
    s.ink((d < 8.4) & (d > 4.6), R['cream'][0], .6)
    s.outline()
    return s


def emblem():
    s = Art(40, 40, 774)
    s.wheel(19.5, 19.5, 14, 'gold', 8, True, 3.0, .52)
    s.outline((56, 28, 10))
    return s


def compass():
    """Ink-brown sun-wheel used on parchment."""
    s = Art(34, 34, 775)
    s.wheel(16.5, 16.5, 12, 'wood', 8, True, 2.4, .46)
    s.wheel(16.5, 16.5, 4, 'gold', 4, False, 2, .5)
    return s


def icons(S):
    """Square crops of world sprites so the inventory shows what the player saw."""
    from PIL import Image

    def sq(im, size=52):
        k = min(1, size / max(im.size))
        if k < 1:
            im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.NEAREST)
        out = Image.new('RGBA', (size, size))
        out.paste(im, ((size - im.width) // 2, (size - im.height) // 2))
        return out
    g = S['guardian'].img()
    return dict(pottery_sherd=sq(S['item_vase'].img()), damaged_map=sq(S['item_map'].img()), steatite_seal=sq(S['item_seal'].img()),
                yaksha_statue=sq(g.crop((10, 12, 108, 122)), 104), lotus_medallion=sq(S['item_medallion'].img()),
                stepwell_shrine=sq(S['kund'].img(), 92), pillar_inscription=sq(S['edict'].img().crop((2, 0, 64, 62)), 62),
                surya_astrolabe=sq(S['item_wheel'].img(), 64), sun_mechanism=sq(S['item_wheel'].img(), 64), sealed_doorway=sq(S['sealed_door'].img().crop((0, 8, 50, 58)), 50),
                broken_tablet=sq(S['item_tablet'].img(), 58), buried_disc=sq(S['pit'].img().crop((96, 36, 172, 106)), 76))


def build():
    out = dict(heart_full=heart('full'), heart_half=heart('half'), heart_empty=heart('empty'), panel=panel(), ring=ring(60), ring_s=ring(50), bar=bar(), tag=tag(),
               banner=banner(), button=button(), button_hover=button(1), dpad=dpad(), backpack=backpack(), trowel=trowel(), book=book(), gear=gear(),
               emblem=emblem(), compass=compass())
    return {k: v.img() for k, v in out.items()}
