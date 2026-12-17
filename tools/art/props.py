"""Expedition camp, excavation, artifacts and animated effects."""
import math
import numpy as np
from px import Art, R, INK, fbm, shade, rgb
from temple import sun_relief


def tent():
    s = Art(176, 162, 400)
    apex = (84, 20)
    L, RR, by = 10, 160, 148
    # guy ropes + pegs
    s.rope(20, 58, 2, 120, 2, 1)
    s.rope(152, 70, 173, 134, 2, 1)
    s.wood(s.rect(0, 118, 5, 9), .45, False, 1)
    s.wood(s.rect(170, 132, 5, 9), .45, False, 2)
    # crossed poles above the apex
    for dx in (-9, 8, 1):
        s.wood(s.line([(84, 30), (84 + dx, 3 + abs(dx) * .3)], 3), .55, False, 3)
    folds = np.cos((s.xx - 84) / np.maximum(8, (s.yy - 6)) * 15)
    roof = s.poly(apex, (20, 62), (14, 74), (40, 82), (78, 85), (118, 83), (152, 76), (149, 64))
    s.fill(roof, 'cloth', .84 - (s.xx - 40) / 330 - (s.yy - 20) / 330 + folds * .07 + (s.n(6) - .5) * .14)
    left = s.poly((16, 72), (40, 82), (72, 85), (66, by), (34, by - 2), (L, by - 10))
    s.fill(left, 'cloth', .72 - (s.yy - 72) / 360 + np.cos(s.xx / 5.5) * .08 + (s.n(6, 2) - .5) * .16)
    right = s.poly((106, 84), (152, 75), (RR, by - 8), (128, by))
    s.fill(right, 'cloth', .60 - (s.yy - 72) / 300 - (s.xx - 106) / 400 + np.cos(s.xx / 5) * .08 + (s.n(6, 3) - .5) * .16)
    s.ink(left)
    s.ink(right)
    ent = s.poly((72, 85), (106, 84), (128, by), (66, by))
    s.fill(ent, 'night', .30 + (s.yy - 85) / 150)
    s.ink(ent)
    fl = s.poly((70, by - 8), (124, by - 8), (128, by), (66, by)) & ent
    s.fill(fl, 'dirt', .28)
    flap = s.poly((106, 84), (112, 84), (138, by), (124, by - 1), (116, 118))
    s.fill(flap, 'cloth', .80 - (s.yy - 84) / 280)
    s.ink(flap)
    s.ink(roof)
    sc = roof & ~s.poly(apex, (22, 58), (17, 69), (42, 77), (78, 80), (118, 78), (150, 71), (147, 60))
    s.mul(sc, .80)  # scalloped hem
    for x0, y0, x1, y1 in ((20, 62, 40, 82), (84, 22, 78, 84), (84, 22, 118, 82), (84, 22, 41, 81)):
        s.mul(s.line([(x0, y0), (x1, y1)]) & roof, .72)
    for x, y in ((46, 50), (66, 42), (106, 48), (134, 66)):  # patches & stitches
        s.mul(s.rect(x, y, 7, 5), .88)
    s.wood(s.line([(66, 88), (112, 86)], 3), .6, True, 5)
    ban = banner_art(30, 46, 0)
    s.blit(ban, 73, 87)
    for x, y in ((20, 62), (152, 70), (78, 85), (112, 85)):
        k = s.ell(x, y, 3, 3)
        s.wood(k, .6)
    s.moss(left | right, .34, 4, top_bias=np.clip((s.yy - 130) / 60, 0, .3))
    s.outline()
    return s


def banner_art(w, h, phase=0.0, rod=False):
    """Crimson swallow-tailed standard with the sun-wheel."""
    s = Art(w, h, 410)
    off = 8 if rod else 0
    cw = w - (12 if rod else 2)
    x0 = (w - cw) / 2
    sway = np.round(np.sin(s.yy / h * 4.5 + phase) * (s.yy / h) * 1.8)
    u = (s.xx - x0 - sway) / cw
    tail = h - 3 - np.abs(np.abs(u - .5) * 2 - .5) * h * .0 - np.where(np.abs(u - .5) < .17, 0, np.where(np.abs(u - .5) < .33, h * .10, h * .03)) + 0
    tail = h - 2 - h * .16 * np.abs(((u * 3) % 1) - .5) * 1.2 - np.where((u > .33) & (u < .67), 0, h * .05)
    m = (u >= 0) & (u < 1) & (s.yy >= off) & (s.yy < tail)
    fold = np.sin(u * 13 + phase * .7 + s.yy * .03) * .10
    s.fill(m, 'red', .64 + fold - (s.yy / h) * .12 - u * .10 + (s.n(5) - .5) * .12)
    trim = m & ((u < 2.6 / cw) | (u > 1 - 2.6 / cw) | (s.yy > tail - 2.5))
    s.fill(trim, 'gold', .52 + fold)
    r = cw * .30
    t = Art(w, h, 2)
    t.wheel(w / 2, off + (h - off) * .44, r, 'gold', 8, True, max(1.4, r * .16), .50)
    t.a = np.where(m, t.a, 0)
    k = int(round(math.sin(.44 * 4.5 + phase) * .44 * 1.8))
    s.blit(t, k, 0)
    s.ink(m)
    if rod:
        s.wood(s.rect(0, 2, w, 6), .60, True, 1)
        for x in (0, w - 5):
            s.wood(s.rect(x, 0, 5, 10), .55, False, 2)
        for x in (x0 + 1, x0 + cw - 4):
            s.fill(s.rect(x, 1, 3, 9), 'gold', .5)
    return s


def banner_rack():
    s = Art(78, 132, 420)
    for x in (8, 62):
        s.wood(s.rect(x, 8, 8, 118), .46, False, x)
    s.wood(s.line([(12, 84), (64, 112)], 4), .38, True, 3)
    s.wood(s.line([(66, 84), (14, 112)], 4), .42, True, 4)
    s.wood(s.rect(0, 20, 78, 8), .58, True, 5)
    s.wood(s.rect(4, 76, 70, 6), .50, True, 6)
    for x in (7, 61):
        for y in (19, 75):
            s.fill(s.rect(x, y, 10, 3), 'dirt', .7)
            s.fill(s.rect(x, y + 5, 10, 2), 'dirt', .5)
    s.moss(s.a > 0, .42, 1)
    s.foliage([(12, 124, 12, 7), (66, 125, 12, 7)], 'leaf', dens=.1)
    s.outline()
    return s


def crate(w, h, top, seed, lid=True):
    s = Art(w, h, seed)
    tm = s.poly((3, 0), (w - 4, 0), (w - 1, top), (0, top))
    s.wood(tm, .74, True, 1, 5)
    f = s.rect(0, top, w, h - top)
    s.wood(f, .50 - s.xx / w * .08, True, 2, 7)
    for m, v in ((s.rect(0, top, 5, h - top), True), (s.rect(w - 5, top, 5, h - top), True), (s.rect(0, top, w, 4), False), (s.rect(0, h - 5, w, 5), False)):
        s.wood(m, .60, not v, 3)
    s.wood(s.line([(5, h - 6), (w - 6, top + 5)], 3), .55, True, 4)
    if not lid:
        o = s.poly((6, 2), (w - 7, 2), (w - 5, top - 2), (4, top - 2))
        s.fill(o, 'night', .4)
        s.ink(o)
    return s


def crates(kind):
    s = Art(*((72, 70), (46, 42), (64, 40))[kind], 430 + kind)
    if kind == 0:
        s.blit(crate(38, 32, 11, 1), 32, 34)
        s.blit(crate(34, 30, 10, 2), 1, 37)
        s.blit(crate(36, 32, 12, 3, False), 14, 7)
    elif kind == 1:
        s.blit(crate(42, 36, 13, 4), 2, 3)
        s.rope(30, 2, 32, 18, 2, 1)
    else:
        s.blit(crate(38, 34, 13, 5), 1, 3)
        s.blit(crate(24, 22, 8, 6), 39, 15)
    s.moss(s.a > 0, .34, 1)
    s.outline()
    return s


def barrel():
    s = Art(28, 36, 440)
    u = (s.xx - 13.5) / 12
    m = np.abs(u) <= 1 - ((s.yy - 19) / 15) ** 2 * .22
    m &= (s.yy > 5) & (s.yy < 34)
    s.wood(m, .58 - np.abs(u + .3) * .26, False, 1, 5)
    for y in (10, 26):
        s.fill(s.rect(0, y, 28, 3) & m, 'iron', .55 - u * .2)
    s.ink(m)
    t = s.ell(13.5, 6, 9.5, 3.6)
    s.wood(t, .70, True, 2)
    s.outline()
    return s


def chair():
    s = Art(36, 46, 441)
    for x in (4, 27):
        s.wood(s.rect(x, 2, 5, 42), .50, False, x)
    for y in (6, 14, 21):
        s.wood(s.rect(4, y, 28, 5), .60, True, y)
    s.wood(s.poly((6, 24), (29, 24), (33, 33), (2, 33)), .70, True, 3, 4)
    s.wood(s.rect(2, 33, 32, 4), .5, True, 4)
    for x in (2, 29):
        s.wood(s.rect(x, 36, 5, 9), .45, False, x)
    s.outline()
    return s


def lantern(s, x, y):
    """Hanging oil lantern, ~13x22."""
    s.ink(s.ell(x + 6, y + 3, 4, 4) & ~s.ell(x + 6, y + 3, 2.6, 2.6), R['iron'][1])
    c = s.poly((x + 2, y + 9), (x + 10, y + 9), (x + 8, y + 5), (x + 4, y + 5))
    s.fill(c, 'iron', .4)
    s.ink(c)
    g = s.rect(x + 1, y + 9, 11, 11)
    d = np.hypot(s.xx - x - 6, s.yy - y - 15)
    s.fill(g, 'gold', .98 - d / 14)
    s.ink(g)
    s.fill(s.rect(x + 6, y + 10, 1, 9), 'gold', .95)
    b = s.rect(x, y + 20, 13, 3)
    s.fill(b, 'iron', .42)
    s.ink(b)


def lantern_post():
    s = Art(38, 74, 450)
    s.wood(s.poly((26, 4), (31, 4), (34, 72), (27, 72)), .50, False, 1)
    s.wood(s.rect(4, 8, 30, 5), .58, True, 2)
    s.wood(s.line([(28, 26), (18, 13)], 3), .46, True, 3)
    lantern(s, 3, 13)
    s.outline()
    return s


def table():
    """Survey table with the spread map, inkwell and lamp."""
    s = Art(112, 70, 460)
    for x, y in ((8, 30), (95, 30)):
        s.wood(s.rect(x + (4 if x < 50 else -4), y, 7, 22), .30, False, x)
    tm = s.poly((10, 20), (101, 20), (110, 40), (1, 40))
    s.wood(tm, .68, True, 1, 7)
    s.wood(s.rect(1, 40, 110, 7), .48, True, 2)
    for x in (3, 100):
        s.wood(s.rect(x, 46, 9, 22), .46, False, x)
    s.wood(s.rect(10, 56, 92, 4), .38, True, 3)
    mp = s.poly((22, 22), (66, 20), (72, 35), (18, 38))
    s.fill(mp, 'cloth', .86 + (s.n(5) - .5) * .25)
    for pts in ([(26, 33), (34, 27), (45, 31), (56, 25), (64, 29)], [(30, 25), (36, 30), (50, 34)]):
        s.flat(s.line(pts) & mp, '8a4a30', .9)
    s.flat(s.ell(56, 26, 2, 1.6) & mp, 'a83a30')
    s.ink(mp, (70, 44, 34))
    pot = s.ell(80, 24, 5, 5)
    s.fill(pot, 'clay', .55 - (s.xx - 80) / 14)
    s.ink(pot)
    lantern(s, 88, 8)
    s.outline()
    return s


def cauldron():
    s = Art(74, 92, 470)
    s.wood(s.line([(37, 6), (34, 64)], 4), .30, False, 9)
    for x in (4, 69):
        s.wood(s.line([(37, 5), (x, 88)], 5), .54, False, x)
    s.fill(s.rect(32, 8, 10, 6), 'dirt', .7)
    s.fill(s.rect(32, 10, 10, 1), 'dirt', .3)
    s.ink(s.rect(32, 8, 10, 6))
    s.fill(s.rect(36, 14, 2, 30), 'iron', .4 + (s.yy % 4 < 2) * .25)
    b = s.ell(37, 56, 19, 14) & (s.yy > 45)
    s.fill(b, 'iron', .42 - (s.xx - 37) / 70 - (s.yy - 50) / 60)
    s.ink(b)
    r = s.ell(37, 47, 20, 5.5)
    s.fill(r, 'iron', .52 - (s.xx - 37) / 80)
    s.ink(r)
    st = s.ell(37, 47, 16, 3.6)
    s.fill(st, 'gold', .50 + (s.n(3) - .5) * .8)
    s.ink(st)
    s.outline()
    return s


def firepit():
    s = Art(70, 34, 480)
    bed = s.ell(35, 18, 30, 12)
    s.fill(bed, 'dirt', .10 + (s.n(3) - .5) * .4)
    emb = s.ell(35, 17, 20, 8) & (s.n(3, 5, 1) > .52)
    s.fill(emb, 'gold', .42 + (s.n(2, 6, 1) - .5) * .6)
    for a, b in (((14, 22), (46, 10)), ((56, 22), (22, 11)), ((34, 26), (38, 8))):
        s.wood(s.line([a, b], 5), .30, True, a[0])
    for i in range(17):
        an = i / 17 * 6.283
        x, y = 35 + math.cos(an) * 29, 18 + math.sin(an) * 12
        m = s.ell(x, y, 4.6 + i % 3 * .6, 3.6)
        s.fill(m, 'cool', .52 - (s.xx - x) / 22 - (s.yy - y) / 14)
        s.ink(m)
    return s


def flame(w, h, f, n=6, seed=490):
    """One frame of looping pixel fire."""
    s = Art(w, h, seed)
    ph = f / n * 2 * math.pi
    u = (s.xx - w / 2 + .5) / (w / 2)
    v = (h - 1 - s.yy) / h  # 0 at base
    sway = (np.sin(v * 6 - ph) * .18 + np.sin(v * 11 + ph * 2) * .10) * v
    tongue = np.zeros_like(u)
    for k, (c, a, ww) in enumerate(((0, 1.0, .50), (-.42, .60, .36), (.40, .68, .36))):
        hh = a * (.86 + .14 * math.sin(ph * (1 + k % 2) + k * 2))
        q = np.clip(v / hh, 0, 1)
        wid = ww * np.sqrt(np.clip(1 - q, 0, 1)) * (.55 + 1.1 * np.sqrt(q) * (1 - q) + .25)
        d = 1 - np.abs(u - c * (1 - q * .5) - sway) / np.maximum(wid, .01)
        tongue = np.maximum(tongue, np.where(q < 1, np.clip(d, 0, 1) * (1 - q * .45), 0))
    pal = [rgb(x) for x in ('a82c14', 'e0521a', 'f98a24', 'ffc23c', 'ffe98a', 'fffbe0')]
    for i, th in enumerate((.04, .18, .34, .50, .66, .80)):
        s.flat(tongue > th, pal[i])
    for k in range(3):  # sparks
        p = (f / n + k / 3) % 1
        x, y = w / 2 + math.sin(k * 4 + p * 5) * w * .3, h * (.42 - p * .42)
        s.flat(s.rect(x, y, 1 if p > .5 else 2, 1 if p > .5 else 2), pal[2 if p > .5 else 3])
    return s


def pit():
    """Roped excavation trench with the half-buried sun disc."""
    W, H = 262, 130
    s = Art(W, H, 500)
    rim = s.poly((4, 78), (44, 34), (92, 24), (208, 28), (238, 44), (257, 74), (222, 100), (140, 112), (60, 106))
    s.fill(rim, 'dirt', .20)
    s.ink(rim, R['dirt'][1])
    inner = s.poly((12, 77), (48, 39), (94, 29), (206, 33), (233, 47), (249, 74), (218, 95), (140, 107), (64, 101))
    wall = inner & (s.yy < 64 + np.abs(s.xx - 130) * .10)
    s.fill(inner, 'dirt', .30 + (s.n(8) - .5) * .4 + (s.yy - 60) / 260)
    strat = s.yy + (s.n(14, 3) - .5) * 9
    s.fill(wall, 'dirt', .36 - (s.yy - 30) / 200 + np.where(strat % 9 < 1.5, -.16, 0) + (s.n((3, 12), 4) - .5) * .34)
    s.mul(inner & (s.yy > 60) & (s.yy < 68), .74)
    # fallen ashlar stack on the left
    for x, y, w in ((52, 64, 30), (46, 48, 34), (50, 33, 28)):
        s.block(x, y, w, 7, 12, .48, seed=x + y, inset=1)
    # the great disc
    cx, cy = 134, 72
    dx, dy = (s.xx - cx) / 33, (s.yy - cy) / 30
    side = ((s.xx - cx - 4) / 33) ** 2 + ((s.yy - cy - 3) / 30) ** 2 <= 1
    s.fill(side, 'stone', .28)
    s.ink(side)
    d = np.hypot(dx, dy)
    an = np.arctan2(dy, dx) + .4
    z = np.where((d > .84) | ((d > .52) & (d < .60)) | (d < .18), 2.2, 0)
    z = z + np.where((d > .60) & (d < .84), (np.abs(((an / 6.283 * 8) % 1) - .5) < .10) * 2.0, 0) + np.where((d > .18) & (d < .52), (np.abs(((an / 6.283 * 4) % 1) - .5) < .12) * 2, 0)
    z = z + np.where((d > .64) & (d < .80) & (np.sin(an * 24) > .5), 1.0, 0)
    disc = d <= 1
    s.fill(disc, 'stone', shade(z, ambient=.28, k=.7) * .84 + (s.n(6, 8) - .5) * .22 - dx * .08)
    s.ink(disc)
    bury = s.poly((92, 92), (110, 88), (136, 95), (158, 88), (176, 92), (170, 106), (100, 106)) & inner
    s.fill(bury, 'dirt', .44 + (s.n(5, 9) - .5) * .4)
    # rubble
    for i in range(26):
        x, y = s.rs.uniform(70, 222), s.rs.uniform(78, 100)
        m = s.ell(x, y, s.rs.uniform(1.5, 4), s.rs.uniform(1.2, 2.6)) & inner
        s.fill(m, 'stone', s.rs.uniform(.35, .65))
    # tools
    s.blit(pickaxe(), 176, 44)
    s.blit(shovel(), 204, 30)
    # lit lip of the trench
    lip = inner & ~np.roll(inner, -2, 0)
    s.fill(lip, 'dirt', .74)
    s.foliage([(30, 102, 12, 6), (238, 96, 13, 7), (12, 86, 8, 5)], 'lime', dens=.10)
    return s


def pickaxe():
    s = Art(34, 42, 510)
    s.wood(s.line([(8, 39), (20, 8)], 4), .55, False, 1)
    m = s.poly((3, 14), (14, 5), (22, 4), (32, 12), (22, 9), (14, 10))
    s.fill(m, 'iron', .62 - (s.yy - 5) / 40)
    s.ink(m)
    s.outline()
    return s


def shovel():
    s = Art(32, 62, 511)
    s.wood(s.line([(27, 3), (13, 42)], 4), .60, False, 1)
    m = s.poly((7, 40), (18, 43), (15, 56), (8, 60), (3, 53))
    s.fill(m, 'iron', .66 - (s.xx - 4) / 40)
    s.ink(m)
    s.wood(s.line([(24, 2), (31, 5)], 3), .6, True, 2)
    s.outline()
    return s


def fence(w, posts=(0, 1), h=44, sag=7, seed=520):
    s = Art(w, h, seed)
    xs = [4 + p * (w - 14) for p in posts]
    for x in xs:
        s.wood(s.rect(x, 4, 7, h - 6), .48, False, int(x))
        t = s.rect(x, 2, 7, 4)
        s.wood(t, .80, True, int(x))
    for a, b in zip(xs, xs[1:]):
        s.rope(a + 4, 13, b + 3, 13, sag, 2)
    for x in xs:
        s.fill(s.rect(x - 1, 11, 9, 4), 'dirt', .74 - (s.yy - 11) * .12)
        s.ink(s.rect(x - 1, 11, 9, 4), (40, 24, 18), .8)
    s.outline()
    return s


def bridge():
    """Plank deck; rails are separate so the player sorts between them."""
    W, H = 152, 92
    s = Art(W, H, 530)
    for x in (22, 74, 124):
        s.wood(s.rect(x, 70, 9, 20), .30, False, x)
    d = s.rect(0, 10, W, 58)
    s.wood(d, .50 - (s.yy - 10) / 420, False, 1, 11)
    s.mul(s.rect(0, 10, W, 6), .62)
    for i in range(7):
        x, y = 10 + i * 21, 16 + (i * 17) % 42
        s.mul(s.rect(x, y, 7, 1), .45)
    for y in (18, 60):
        for x in range(5, W, 11):
            s.flat(s.rect(x, y, 2, 1), (34, 22, 20))
    s.wood(s.rect(0, 66, W, 7), .40, True, 2)
    s.moss(d, .33, 1, top_bias=np.abs(s.xx - W / 2) / W * .2)
    s.ink(s.a > 0)
    return s


# ------------------------------------------------------------- artifacts
def sun_wheel(big=True):
    s = Art(52, 64, 600)
    b = s.poly((14, 63), (38, 63), (34, 55), (29, 53), (28, 46), (24, 46), (23, 53), (18, 55))
    s.fill(b, 'gold', .58 - (s.xx - 26) / 46 - (s.yy - 50) / 60)
    s.ink(b)
    s.wheel(26, 27, 19, 'gold', 8, True, 4.2, .60)
    s.ink(s.a > 0, (60, 30, 10), .0)
    c = s.ell(26, 27, 5, 5)
    s.fill(c, 'gold', .95 - np.hypot(s.xx - 24, s.yy - 25) / 9)
    s.ink(c, (90, 46, 14))
    t = s.poly((26, 0), (30, 5), (26, 9), (22, 5))
    s.fill(t, 'gold', .85)
    s.outline((56, 28, 10))
    return s


def vase():
    s = Art(38, 48, 601)
    prof = [(0, 8), (3, 8.5), (5, 6), (11, 5.5), (15, 10), (20, 15), (27, 16), (34, 13), (40, 8), (43, 8.5), (45, 8.5)]
    ys, ws = zip(*prof)
    hw = np.interp(s.yy, ys, ws)
    u = (s.xx - 19) / hw
    m = (np.abs(u) <= 1) & (s.yy < 46)
    for sx in (-1, 1):
        ear = (np.abs(np.hypot((s.xx - 19 - sx * 9) / 1, (s.yy - 10) / 1.1) - 4.5) < 1.3) & ~m
        s.fill(ear, 'clay', .58)
    s.fill(m, 'clay', .66 - np.abs(u + .35) * .36 + (s.n(4) - .5) * .18)
    for y, k in ((14, .6), (19, .55), (33, .6)):
        s.mul(s.rect(0, y, 38, 1) & m, k)
    s.wheel(19, 26, 5, 'clay', 4, False, 1.4, .28)
    s.flat(s.line([(26, 17), (28, 22), (25, 25), (29, 31)]) & m, (52, 22, 18), .85)
    s.ink(m)
    s.outline()
    return s


def seal():
    """Steatite bull seal on its display slab."""
    s = Art(36, 38, 602)
    sd = s.poly((4, 6), (31, 4), (34, 34), (2, 36))
    s.fill(sd, 'cream', .86 - s.xx / 190 - s.yy / 240 + (s.n(5) - .5) * .14)
    s.ink(sd)
    s.ink(s.poly((7, 9), (28, 7), (31, 31), (5, 33)), R['cool'][3], .8)
    bull = s.ell(17, 22, 8, 4.4) | s.ell(13, 18, 3.4, 3) | s.ell(25, 19, 3.6, 3) | s.rect(10, 24, 3, 7) | s.rect(20, 24, 3, 7) | s.line([(26, 17), (29, 12)], 1) | s.line([(8, 20), (7, 27)], 1)
    s.fill(bull, 'wood', .42 + (s.yy - 14) / 70)
    for k, x in enumerate((10, 14, 18, 22, 26)):
        s.flat(s.rect(x, 10 + k % 2, 1, 4) | s.rect(x, 10 + (k * 2) % 4, 3, 1), R['cool'][2])
    s.outline()
    return s


def tablet():
    """Broken inscribed slab with faintly luminous glyphs."""
    s = Art(48, 58, 603)
    m = s.poly((7, 6), (12, 2), (36, 4), (42, 9), (45, 54), (3, 56))
    s.slab(m, .60 - (s.xx - 5) / 190 - s.yy / 300, 'stone', 1)
    s.mul(s.poly((40, 8), (45, 12), (46, 56), (42, 56)), .62)
    s.ink(m)
    g = ('0100 1110 0100 0100 0100', '0110 0110 1001 1001 1001', '0110 1001 1011 1001 0110', '1010 1010 1110 0100 1110')
    for k, (x, y) in enumerate(((12, 12), (25, 12), (12, 32), (25, 33))):
        for j, r in enumerate(g[k].split()):
            for i, c in enumerate(r):
                if c == '1':
                    q = s.rect(x + i * 2.4, y + j * 2.8, 3, 3)
                    s.fill(q, 'gold', .74 - j * .03)
                    s.mul(np.roll(q, 1, 0) & ~q, .6)
    s.flat(s.line([(6, 28), (16, 30), (24, 27), (34, 31), (43, 28)]), R['stone'][1], .9)
    s.moss(m, .38, 1)
    s.outline()
    return s


def medallion():
    s = Art(40, 40, 604)
    dx, dy = s.xx - 19.5, s.yy - 19.5
    d, an = np.hypot(dx, dy), np.arctan2(dy, dx)
    z = np.where(d < 5, np.sqrt(np.clip(25 - d * d, 0, None)), 0) + np.where((d >= 5) & (d < 11), np.abs(np.cos(an * 4)) * 3, 0) + np.where((d >= 11) & (d < 16), np.abs(np.cos(an * 8)) * 2.2, 0) + np.where(d >= 16, 2, 0)
    m = d <= 18
    s.fill(m, 'dirt', shade(z, ambient=.25, k=.8) * .95 + .06)
    s.fill(d < 5, 'gold', .92 - np.hypot(dx + 2, dy + 2) / 12)
    s.ink(m)
    s.outline()
    return s


def field_map():
    s = Art(40, 30, 605)
    m = s.poly((3, 7), (14, 3), (26, 6), (37, 3), (36, 22), (30, 25), (25, 23), (13, 27), (4, 24))
    s.fill(m, 'cloth', .90 + (s.n(5) - .5) * .24 - s.yy / 150)
    s.flat(s.line([(7, 19), (13, 13), (20, 17), (28, 10)]) & m, 'a03a2c')
    s.flat(s.line([(10, 8), (18, 10), (23, 8)]) & m, '6b4a34')
    s.flat(s.ell(29, 10, 2.6, 2.6) & ~s.ell(29, 10, 1.3, 1.3), 'a03a2c')
    s.mul(s.line([(14, 4), (13, 26)]) & m, .8)
    s.mul(s.line([(26, 7), (25, 23)]) & m, .8)
    s.ink(m, (74, 46, 34))
    s.outline()
    return s


# ------------------------------------------------------------- light / fx
def glow(w, h, col, p=1.8, steps=0):
    s = Art(w, h, 1)
    d = np.hypot((s.xx - w / 2 + .5) / (w / 2), (s.yy - h / 2 + .5) / (h / 2))
    a = np.clip(1 - d, 0, 1) ** p
    if steps:
        a = np.floor(a * steps + s.b * .9) / steps
    s.c[:] = rgb(col)
    s.a = np.clip(a, 0, 1)
    return s


def shadow():
    s = Art(96, 40, 1)
    d = np.hypot((s.xx - 47.5) / 47, (s.yy - 19.5) / 19)
    s.c[:] = (10, 12, 22)
    s.a = np.where(d < 1, np.clip((1 - d) * 2.4, 0, 1) * .46, 0)
    s.a = np.floor(s.a * 8 + s.b * .8) / 8 * (s.a > .01)
    return s


def ripple(f):
    s = Art(72, 26, 1)
    r = 12 + f * 7
    d = np.hypot(s.xx - 35.5, (s.yy - 12.5) * 2.8)
    m = (np.abs(d - r) < 1.5) & (s.n(5, f) > .42)
    m2 = (np.abs(d - r * .55) < 1.8) & (s.n(4, f + 9) > .36)
    s.flat(m | m2, 'dcfaf0', .85 - f * .18)
    return s


def foam(f):
    """Churning base of the waterfall."""
    s = Art(96, 34, 1)
    n = fbm(96, 34, 7, 700 + f, 2)
    e = np.hypot((s.xx - 47.5) / 46, (s.yy - 14) / 15)
    m = e + (n - .5) * .9 < .86
    s.fill(m, 'water', .72 + (n - .5) * 1.1 - e * .16)
    return s


def build():
    S = dict(tent=tent(), banner_rack=banner_rack(), barrel=barrel(), chair=chair(), lantern_post=lantern_post(), table=table(),
             cauldron=cauldron(), firepit=firepit(), pit=pit(), bridge=bridge(), pickaxe=pickaxe(), shovel=shovel())
    for i in range(3):
        S['crates_%d' % i] = crates(i)
    for i in range(6):
        S['banner_%d' % i] = banner_art(48, 112, i / 6 * 2 * math.pi, True)
        S['banner_s_%d' % i] = banner_art(36, 76, i / 6 * 2 * math.pi + 1, True)
        S['flame_%d' % i] = flame(26, 38, i)
        S['flame_big_%d' % i] = flame(38, 46, i, seed=491)
    S['fence_2'] = fence(86)
    S['fence_3'] = fence(156, (0, .5, 1))
    S['fence_bridge'] = fence(152, (0, .5, 1), 46, 6)
    S['post'] = fence(18, (0,), 40)
    S.update(item_wheel=sun_wheel(), item_vase=vase(), item_seal=seal(), item_tablet=tablet(), item_medallion=medallion(), item_map=field_map())
    S.update(glow_warm=glow(160, 160, 'ffa63c', 1.9), glow_gold=glow(96, 96, 'ffd964', 1.7), glow_soft=glow(24, 24, 'fff0b0', 1.4),
             shadow=shadow(), mist=glow(220, 90, 'b9d8cf', 1.5))
    m = Art(6, 6, 1)
    m.flat(m.ell(2.5, 2.5, 2.6, 2.6), 'ffd870', .55)
    m.flat(m.rect(2, 2, 2, 2), 'fff7cc')
    S['mote'] = m
    lf = Art(7, 5, 1)
    lf.flat(lf.poly((0, 2), (3, 0), (6, 2), (3, 4)), '8ba844')
    lf.flat(lf.rect(1, 2, 5, 1), 'dde274')
    S['leaf_fx'] = lf
    for i in range(4):
        S['ripple_%d' % i] = ripple(i)
        S['foam_%d' % i] = foam(i)
    return S
