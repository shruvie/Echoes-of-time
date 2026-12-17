"""Temple architecture, ruins, statues and carved stone."""
import math
import numpy as np
from px import Art, R, INK, fbm, shade


def fluted(s, x, y, w, h, t=0.52, seed=0):
    """Carved column shaft lit from the left."""
    m = s.rect(x, y, w, h)
    u = (s.xx - x + .5) / w
    fl = np.cos(u * w / 4.0 * 2 * math.pi) * 0.09
    s.slab(m, t + 0.20 - np.abs(u - .32) * 0.62 + fl, 'stone', seed)
    s.ink(m)


def capital(s, x, y, w, seed=0, flip=False):
    """Stacked cushion mouldings: used both as capital and (flipped) as base."""
    steps = [(0, w, 5), (3, w - 6, 4), (5, w - 10, 4)]
    if flip:
        steps = steps[::-1]
    for i, (dx, ww, hh) in enumerate(steps):
        m = s.rect(x + dx, y, ww, hh)
        s.slab(m, 0.62 - (s.yy - y) / hh * 0.22, 'stone', seed + i)
        s.ink(m)
        y += hh - 1
    return y


def sun_relief(s, cx, cy, r, t=0.5):
    """Carved solar rosette."""
    d = np.hypot(s.xx - cx, s.yy - cy)
    an = np.arctan2(s.yy - cy, s.xx - cx)
    m = d <= r
    z = np.where(d < r * .3, np.sqrt(np.clip((r * .3) ** 2 - d ** 2, 0, None)), 0) * .8
    z += np.where((d > r * .34) & (d < r * .78), np.abs(np.cos(an * 6)) * 2.2, 0)
    z += np.where(d > r * .82, 1.8, 0)
    s.fill(m, 'stone', shade(z, ambient=0.10, k=.8) * 0.9 * (t / .5) + (s.n(4) - .5) * .12)
    s.ink(m)
    return m


def kuta(s, cx, by, w, h, seed=0):
    """Miniature shikhara used as parapet ornament."""
    u = np.clip((by - s.yy) / h, 0, 1)
    hw = w / 2 * (1 - u ** 2.1 * .68)
    m = (np.abs(s.xx - cx) <= hw) & (s.yy <= by) & (s.yy > by - h)
    band = (by - s.yy) % 6
    k = (s.xx - cx) / np.maximum(hw, 1)
    s.fill(m, 'stone', .56 - k * .16 + np.where(band < 1, -.28, np.where(band > 4, .12, 0)) + np.where(np.abs(k) < .3, .10, 0) + (s.n(4, seed) - .5) * .25)
    s.ink(m)
    c = s.ell(cx, by - h, w * .24, 3.2)
    s.fill(c, 'stone', .68 - (s.yy - by + h) / 9)
    s.ink(c)
    t = s.rect(cx - 1, by - h - 7, 3, 5)
    s.fill(t, 'gold', .6)
    s.ink(t)


FACADE_W, FACADE_H = 356, 214
DOOR_W, DOOR_H = 50, 78


def facade():
    """Temple front. Door opening is a real hole so the player walks through it."""
    s = Art(FACADE_W, FACADE_H, 101)
    W, H, cx = s.w, s.h, s.w / 2
    top = 62
    # flanking towers + main wall
    for x, y, w in ((8, top + 22, 66), (W - 74, top + 34, 66)):
        m = s.rect(x, y, w, H - y)
        s.masonry(m, .44 - (s.xx - x) / w * .08 - (s.yy - y) / 900, (13, 18), (18, 34), seed=x)
        s.ink(m)
        s.block(x - 3, y - 12, w + 6, 8, 9, .52, seed=x + 1, inset=3, joints=3)
    wall = s.rect(62, top, W - 124, H - top)
    s.masonry(wall, .47 - np.abs(s.xx - cx) / 900 - (s.yy - top) / 1100, (12, 17), (16, 32), seed=9)
    s.ink(wall)
    # entablature: kapota eave, dentils, lotus frieze
    s.block(52, top - 16, W - 104, 8, 10, .56, seed=3, inset=4, joints=7)
    fr = s.rect(58, top + 2, W - 116, 14)
    px = (s.xx - 58) % 14 - 6.5
    py = s.yy - (top + 2)
    petal = (px / 5.4) ** 2 + ((py - 14) / 12.5) ** 2 < 1
    s.fill(fr, 'stone', np.where(petal, .66 - py / 40 - np.abs(px) * .03, .22) + (s.n(4, 2) - .5) * .2)
    s.ink(fr)
    s.block(54, top + 15, W - 108, 2, 5, .55, seed=4)
    for i in range(9):  # parapet of mini spires
        kx = 70 + i * (W - 140) / 8
        if abs(i - 4) > 1:
            kuta(s, kx, top - 14, 24, 30 + (4 - abs(i - 4)) * 2, i)
    # pilasters
    for x in (80, 118, W - 136, W - 98):
        fluted(s, x, top + 32, 18, H - top - 44, .50, int(x))
        capital(s, x - 6, top + 21, 30, int(x))
        capital(s, x - 6, H - 13, 30, int(x) + 5, True)
    # niche reliefs between pilasters
    for x in (102, W - 115):
        n = s.rect(x, top + 48, 13, 36) | s.ell(x + 6, top + 48, 6.6, 7)
        s.fill(n, 'stone', .16 + (s.yy - top - 48) / 400)
        f = s.ell(x + 6.5, top + 54, 3, 3.4) | s.poly((x + 3, top + 58), (x + 10, top + 58), (x + 11, top + 80), (x + 2, top + 80))
        s.fill(f & n, 'stone', .56 - (s.xx - x) * .02)
        s.ink(n)
    # door surround: nested jambs, lintel, pediment with sun relief
    dx0, dy0 = cx - DOOR_W / 2, H - DOOR_H
    for g, t, sd in ((17, .56, 20), (9, .46, 21)):
        j = s.rect(dx0 - g, dy0 - g + 4, DOOR_W + 2 * g, DOOR_H + g) & ~s.rect(dx0 - g + 8, dy0 - g + 12, DOOR_W + 2 * g - 16, DOOR_H + g)
        s.masonry(j, t + .04, (14, 20), (9, 9), seed=sd, gap=.22)
        s.ink(j)
    for sx in (dx0 - 16, dx0 + DOOR_W + 10):  # beaded jamb carving
        for k in range(8):
            b = s.ell(sx + 3, dy0 + 12 + k * 8, 2, 2)
            s.fill(b, 'stone', .78 - (s.yy - dy0 - 12 - k * 8) * .12)
    s.block(dx0 - 28, dy0 - 27, DOOR_W + 56, 5, 13, .60, seed=30, inset=3)
    for k in range(11):
        d = s.rect(dx0 - 22 + k * 9 + 1, dy0 - 18, 5, 4)
        s.fill(d, 'stone', .30)
    py0 = dy0 - 27
    ped = s.poly((cx - 34, py0), (cx - 31, py0 - 12), (cx - 20, py0 - 20), (cx - 14, py0 - 33), (cx, py0 - 44), (cx + 14, py0 - 33),
                 (cx + 20, py0 - 20), (cx + 31, py0 - 12), (cx + 34, py0))
    s.slab(ped, .58 - (s.xx - cx) / 160 - (s.yy - py0 + 40) / 300, 'stone', 31)
    s.ink(ped)
    inner = s.poly((cx - 26, py0 - 2), (cx - 24, py0 - 9), (cx - 15, py0 - 17), (cx - 10, py0 - 28), (cx, py0 - 37), (cx + 10, py0 - 28),
                   (cx + 15, py0 - 17), (cx + 24, py0 - 9), (cx + 26, py0 - 2))
    s.mul(inner & ~s.poly((cx - 24, py0 - 2), (cx, py0 - 34), (cx + 24, py0 - 2)), .74)
    s.ink(inner, R['stone'][2], .8)
    sun_relief(s, cx, py0 - 15, 11.5, .62)
    # weathering, moss and creepers
    body = s.a > 0
    s.moss(body, .40, 1, top_bias=np.clip((top + 10 - s.yy) / 90, 0, .22) + np.clip((s.yy - H + 34) / 120, 0, .2))
    hole = s.rect(dx0, dy0, DOOR_W, DOOR_H)
    keep = body & ~hole & ~s.ell(cx, py0 - 15, 13, 13)
    for i, (vx, vy, ln) in enumerate(((66, 44, 74), (73, 44, 110), (98, 46, 60), (112, 46, 42), (140, 70, 34), (205, 64, 46), (226, 64, 78), (240, 46, 56), (262, 46, 92),
                                      (283, 46, 60), (300, 84, 94), (16, 78, 88), (30, 78, 120), (48, 78, 54), (330, 90, 100), (340, 90, 60), (147, 118, 30), (214, 116, 44))):
        s.vine(vx, vy, ln, i, 'lime' if i % 3 else 'leaf', keep, dens=1.0, sway=.45)
    s.foliage([(20, 78, 18, 9, .0), (52, 76, 16, 8, .05), (318, 90, 18, 9), (344, 88, 12, 8), (110, 46, 20, 7, .05), (250, 46, 24, 8, .05), (150, 118, 11, 6)], 'lime', dens=.10)
    s.foliage([(6, H - 6, 12, 12), (30, H - 2, 16, 9), (W - 30, H - 3, 18, 10), (W - 6, H - 6, 12, 14)], 'leaf', dens=.10)
    s.a[hole] = 0
    s.c[hole] = 0
    s.ink(s.a > 0, INK)
    return s


def doorway():
    """Dark passage seen through the opening."""
    s = Art(DOOR_W, DOOR_H, 110)
    g = np.abs(s.xx - DOOR_W / 2) / (DOOR_W / 2)
    s.fill(s.rect(0, 0, DOOR_W, DOOR_H), 'night', .30 + (s.yy / DOOR_H) ** 2 * .45 + (s.n(6) - .5) * .2)
    for x in (0, DOOR_W - 9):
        m = s.rect(x, 0, 9, DOOR_H)
        s.masonry(m, .22, (12, 16), (9, 9), seed=x)
    f = s.poly((9, DOOR_H - 14), (DOOR_W - 10, DOOR_H - 14), (DOOR_W, DOOR_H), (0, DOOR_H))
    s.masonry(f, .34, (5, 6), (10, 18), seed=4)
    s.mul(s.rect(0, 0, DOOR_W, 34), .45 + s.yy / 62)
    return s


def sealed_door():
    s = Art(DOOR_W, DOOR_H, 111)
    m = s.rect(0, 0, DOOR_W, DOOR_H)
    s.slab(m, .48 - s.xx / 400, 'stone', 1)
    s.mul(s.rect(0, 0, DOOR_W, 8), .5 + s.yy / 16)
    for x in (4, DOOR_W // 2 + 2):
        p = s.rect(x, 6, DOOR_W // 2 - 6, DOOR_H - 12)
        s.ink(p, R['stone'][1])
        s.mul(s.rect(x + 1, DOOR_H - 8, DOOR_W // 2 - 8, 1), 1.3)
    s.mul(s.line([(DOOR_W // 2, 0), (DOOR_W // 2, DOOR_H)]), .3)
    sun_relief(s, DOOR_W / 2, 33, 17, .62)
    s.wheel(DOOR_W / 2, 33, 11, 'gold', 8, True, 2.0, .42)
    s.moss(m, .36, 2, top_bias=np.clip((s.yy - 50) / 120, 0, .2))
    s.ink(m)
    return s


def shikhara(w=268, h=352, seed=120):
    """Curvilinear nagara tower: latas, bhumi bands, amalaka and kalasha."""
    s = Art(w, h, seed)
    cx, by, H = w / 2, h - 1, h - 46

    def spire(cx, by, W, H, sd, period=12, detail=True):
        u = np.clip((by - s.yy) / H, 0, 1)
        hw = W / 2 * (1 - .70 * u ** 2.0)
        m = (np.abs(s.xx - cx) <= hw) & (s.yy <= by) & (s.yy > by - H)
        k = (s.xx - cx) / np.maximum(hw, 1)
        ak = np.abs(k)
        band = (by - s.yy) % period
        row = np.floor((by - s.yy) / period)
        t = .50 - k * .16
        t += np.select([ak < .26, ak < .31, ak < .60, ak < .65], [.10, -.26, .03, -.26], -.02)
        t += np.select([band < 1.2, band < 3, band > period - 3], [-.30, -.08, .13], 0)
        if detail:
            # chaitya (horseshoe) windows running up the centre, bosses on the corners
            c1 = np.hypot((s.xx - cx) / np.maximum(hw * .18, 2), (band - period * .42) / (period * .36))
            t += np.where((c1 < 1) & (c1 > .62), .16, np.where(c1 <= .62, -.30, 0))
            for q in (-.46, .46):
                c2 = np.hypot((s.xx - cx - q * hw) / np.maximum(hw * .09, 1.6), (band - period * .45) / (period * .28))
                t += np.where(c2 < 1, np.where(c2 < .5, -.22, .10), 0)
            corner = (ak > .65) & (row % 4 == 3)
            t += np.where(corner, np.cos((s.xx - cx) * 1.6) * .12 + .10, 0)
        t += (s.n(5, sd) - .5) * .22 + (s.n(30, sd + 1) - .5) * .22 - (1 - u) * .05
        s.fill(m, 'stone', t)
        s.ink(m)
        return m

    def crown(cx, y, r, sd):
        r = r * w / 268
        neck = s.rect(cx - r * .62, y - 2, r * 1.24, 8)
        s.slab(neck, .36, 'stone', sd)
        s.ink(neck)
        am = s.ell(cx, y - 7, r, r * .40)
        s.fill(am, 'stone', .60 - (s.yy - y + 7) / (r * .95) * .42 + np.cos((s.xx - cx) / r * 11) * .12 - (s.xx - cx) / r * .10)
        s.ink(am)
        k = y - 7 - r * .40
        pot = s.ell(cx, k - 4, r * .28, r * .24) | s.rect(cx - 1, k - 8 - r * .5, 3, r * .5 + 5) | s.rect(cx - r * .2, k - 1, r * .4 + 1, 3)
        s.fill(pot, 'gold', .66 - (s.xx - cx) / r * .6)
        s.ink(pot)

    spire(cx - w * .33, by, w * .34, H * .50, 1, 10)
    crown(cx - w * .33, by - H * .50, 17, 5)
    spire(cx + w * .33, by, w * .34, H * .50, 2, 10)
    crown(cx + w * .33, by - H * .50, 17, 6)
    spire(cx, by, w * .78, H, 3, 13)
    crown(cx, by - H, 36, 7)
    spire(cx, by, w * .36, H * .44, 4, 10)
    crown(cx, by - H * .44, 18, 8)
    s.moss(s.a > 0, .37, 4, top_bias=np.clip((s.xx - cx) / w, -.1, .1))
    for i, (x, y, ln) in enumerate(((70, 150, 80), (92, 120, 70), (178, 170, 90), (196, 200, 70), (40, 250, 60), (226, 240, 70), (150, 60, 60))):
        s.vine(x, y, ln, i, 'lime' if i % 2 else 'leaf', s.a > 0, 1.0)
    s.foliage([(84, 128, 16, 9), (188, 178, 18, 9), (38, 244, 13, 8), (230, 236, 13, 8)], 'lime', dens=.09)
    return s


def shrine():
    """Small roadside shrine with its own spire."""
    s = Art(96, 146, 130)
    sp = shikhara(82, 96, 131)
    s.blit(sp, 7, 0)
    s.block(6, 90, 84, 5, 8, .56, seed=1, inset=3, joints=3)
    b = s.rect(12, 102, 72, 34)
    s.masonry(b, .46, (10, 13), (14, 24), seed=2)
    s.ink(b)
    d = s.rect(37, 107, 22, 30) | s.ell(48, 108, 11, 6)
    s.fill(d, 'night', .4)
    s.ink(d)
    lamp = s.ell(48, 130, 3, 2)
    s.fill(lamp, 'gold', .7)
    s.flat(s.rect(48, 125, 1, 4), 'fbdc63')
    for x in (16, 68):
        fluted(s, x, 104, 11, 32, .50, x)
    s.block(2, 133, 92, 4, 8, .50, seed=5, inset=3, joints=4)
    s.moss(s.a > 0, .42, 1, top_bias=np.clip((s.yy - 80) / 400, 0, .2))
    s.vine(82, 92, 34, 3, 'lime', s.a > 0)
    s.foliage([(8, 138, 11, 8), (88, 139, 10, 7)], 'leaf', dens=.10)
    return s


def steps():
    """Broad stairs, widening towards the courtyard. Drawn flat: walkable."""
    s = Art(132, 62, 140)
    n, y = 5, 0
    for i in range(n):
        w = 74 + i * 14
        x = (s.w - w) / 2
        tp, fr = 7, 6
        s.block(x, y, w, tp, fr, .56 - i * .004, seed=i, inset=1, joints=4 + i % 2)
        y += tp + fr - 1
    s.moss(s.a > 0, .38, 1, top_bias=np.abs(s.xx - s.w / 2) / s.w * .34)
    s.ink(s.a > 0)
    return s


SAN_W, SAN_H = 330, 372


def sanctum():
    """Interior shown once the roof fades: back wall, carved niches, paved floor."""
    s = Art(SAN_W, SAN_H, 150)
    W, H, cx = s.w, s.h, s.w / 2
    s.fill(s.rect(0, 0, W, H), 'night', .30 + (s.n(20) - .5) * .3)
    fx0, fx1, fy0, fy1 = 40, W - 40, 112, H - 34
    fl = s.rect(fx0, fy0, fx1 - fx0, fy1 - fy0)
    d = np.hypot((s.xx - cx) / 130, (s.yy - 200) / 130)
    s.masonry(fl, .60 - d * .20, (22, 28), (24, 44), seed=3, gap=.22, rough=.10)
    # inlaid sun mandala
    for r, t in ((76, .70), (70, .34), (40, .72), (36, .36)):
        ring = np.abs(np.hypot(s.xx - cx, (s.yy - 206) * 1.35) - r) < 1.6
        s.fill(ring & fl, 'stone', t)
    an = np.arctan2((s.yy - 206) * 1.35, s.xx - cx)
    dd = np.hypot(s.xx - cx, (s.yy - 206) * 1.35)
    rays = (dd > 42) & (dd < 68) & (np.abs(((an / (2 * math.pi) * 16) % 1) - .5) < .22 * (1 - (dd - 42) / 30))
    s.fill(rays, 'gold', .42)
    # back wall
    bw = s.rect(fx0 - 14, 34, fx1 - fx0 + 28, 80)
    s.masonry(bw, .50 - np.abs(s.xx - cx) / 620, (14, 19), (20, 38), seed=6)
    s.ink(bw)
    s.block(fx0 - 18, 24, fx1 - fx0 + 36, 8, 8, .50, seed=7, inset=3, joints=8)
    for k in range(7):
        x = 58 + k * 35.5
        if k == 3:
            continue
        n = s.rect(x - 9, 62, 18, 38) | s.ell(x, 62, 9.5, 9)
        s.fill(n, 'stone', .13)
        g = s.ell(x, 70, 4, 4.6) | s.poly((x - 5, 76), (x + 5, 76), (x + 7, 99), (x - 7, 99)) | s.ell(x, 80, 7, 4)
        s.fill(g & n, 'stone', .56 - (s.xx - x) * .03 - (s.yy - 64) / 200)
        s.ink(n)
    sun_relief(s, cx, 72, 27, .60)
    s.wheel(cx, 72, 18, 'gold', 8, True, 2.4, .52)
    # side walls and front wall stubs
    for x in (fx0 - 22, fx1):
        m = s.rect(x, 26, 22, fy1 - 18)
        s.masonry(m, .40 if x < cx else .34, (16, 22), (22, 22), seed=int(x))
        s.ink(m)
        s.mul(s.rect(fx0, fy0, 12, fy1 - fy0), .72) if x < cx else s.mul(s.rect(fx1 - 8, fy0, 8, fy1 - fy0), .8)
    s.mul(s.rect(fx0, fy0, fx1 - fx0, 9), .62)
    for x, w in ((fx0 - 22, cx - DOOR_W / 2 - fx0 + 22), (cx + DOOR_W / 2, fx1 + 22 - cx - DOOR_W / 2)):
        s.block(x, fy1 - 6, w, 12, 24, .40, seed=int(x) + 3, joints=5)
    for x in (fx0 + 6, fx1 - 28):  # inner columns
        for y in (126, 236):
            fluted(s, x + 3, y, 16, 62, .48, x + y)
            capital(s, x - 2, y - 8, 26, x)
            capital(s, x - 2, y + 58, 26, x + 1, True)
    s.moss(fl | bw, .26, 1)
    # fade edges into darkness
    edge = np.minimum.reduce([s.xx, W - 1 - s.xx, s.yy, H - 1 - s.yy])
    s.a = np.where(edge < 12, np.floor((edge / 12 + s.b * .3) * 4) / 4, 1).clip(0, 1)
    return s


def ruin_wall(w, h, seed, steps_=None):
    """Broken wall run with a stepped, mossy top edge."""
    s = Art(w, h, seed)
    rs = s.rs
    x, tops = 2, steps_ or []
    segs, i = [], 0
    while x < w - 2:
        ww = min(rs.randint(24, 40), w - 2 - x)
        if w - 2 - x - ww < 16:
            ww = w - 2 - x
        f = tops[min(i, len(tops) - 1)] if tops else rs.uniform(.45, .95)
        segs.append((x, ww, f))
        x += ww
        i += 1
    for j, (x, ww, f) in enumerate(segs):
        th = (h - 20) * f
        y = h - 6 - th
        fm = s.rect(x, y, ww, th)
        s.masonry(fm, .46 - (s.yy - y) / (h * 9) - j * .008, (12, 17), (16, 30), seed=j)
        s.block(x - 1, y - 9, ww + 2, 9, 11, .54, seed=j + 20, inset=1, joints=rs.choice((0, 2)))
        s.ink(fm & ~s.rect(x, y - 9, ww, 20))
        if rs.random() < .5:
            s.block(x + 4, y - 20, ww * .5, 6, 8, .50, seed=j + 40, inset=1)
    b = s.a > 0
    s.moss(b, .46, 1, top_bias=np.clip((s.yy - h * .6) / h, 0, .2))
    for i in range(int(w / 16)):
        s.vine(rs.uniform(4, w - 4), h * .25 + rs.uniform(0, h * .3), rs.uniform(h * .2, h * .5), i, rs.choice(('lime', 'leaf')), b, 1.0)
    for (x, ww, f) in segs:
        if rs.random() < .6:
            s.foliage([(x + ww * rs.random(), h - 12 - (h - 20) * f, 11, 6)], 'lime', dens=.10)
    s.foliage([(rs.uniform(6, w - 6), h - 6, rs.uniform(9, 15), rs.uniform(6, 9)) for _ in range(int(w / 26))], 'leaf', dens=.10)
    s.outline()
    return s


def blocks(kind, seed):
    """Tumbled ashlar piles."""
    s = Art(*((64, 52), (46, 40), (88, 62))[kind], seed)
    if kind == 0:
        s.block(22, 20, 38, 13, 16, .56, seed=1, inset=2)
        s.block(3, 8, 34, 13, 18, .60, seed=2, inset=2)
        s.block(6, 28, 26, 9, 12, .50, seed=3, inset=2)
    elif kind == 1:
        s.block(4, 6, 36, 14, 18, .60, seed=4, inset=2)
    else:
        s.block(34, 4, 34, 12, 22, .58, seed=5, inset=2)
        s.block(4, 18, 36, 12, 22, .60, seed=6, inset=2)
        s.block(44, 28, 38, 12, 18, .56, seed=7, inset=2)
    s.moss(s.a > 0, .48, 2, top_bias=np.clip((20 - s.yy) / 120, -.05, .12))
    s.foliage([(8, s.h - 6, 9, 6), (s.w - 12, s.h - 5, 10, 6)], 'leaf', dens=.10)
    s.ink(s.a > 0)
    return s


def pillar(h, seed, broken=True, cap=True):
    s = Art(58, h, seed)
    y0 = 18 if cap else 10
    s.block(2, h - 22, 54, 8, 12, .52, seed=1, inset=3, joints=2)
    s.block(8, h - 33, 42, 7, 9, .55, seed=2, inset=2)
    fluted(s, 15, y0, 28, h - 33 - y0 + 3, .52, 3)
    if cap:
        s.block(8, 4, 42, 9, 8, .60, seed=4, inset=3)
        hole = s.ell(29, 9, 10, 3)
        s.fill(hole, 'stone', .16)
    if broken:
        u = s.poly((14, 0), (44, 0), (44, 16), (37, 11), (31, 21), (24, 13), (18, 22), (14, 15))
        s.a[u & ~s.rect(0, h, 1, 1)] = 0
        top = s.poly((14, 15), (18, 22), (24, 13), (31, 21), (37, 11), (44, 16), (44, 20), (36, 16), (31, 26), (24, 18), (18, 27), (14, 20))
        s.slab(top & s.rect(15, 0, 28, h), .74, 'stone', 9)
    s.moss(s.a > 0, .46, 1, top_bias=np.clip((s.yy - h * .6) / h, 0, .25))
    s.vine(38, y0 + 4, h * .5, 2, 'lime', s.a > 0, 1.0)
    s.vine(20, y0 + 10, h * .3, 3, 'leaf', s.a > 0, 1.0)
    s.foliage([(6, h - 7, 9, 6), (52, h - 6, 9, 6)], 'leaf', dens=.1)
    s.outline()
    return s


def pedestal(seed=160, w=66, h=56):
    s = Art(w, h, seed)
    s.block(0, h - 20, w, 7, 13, .52, seed=1, inset=3, joints=3)
    body = s.poly((10, 14), (w - 11, 14), (w - 7, h - 15), (6, h - 15))
    s.slab(body, .50 - (s.xx / w) * .12 - (s.yy - 14) / 260, 'stone', 2)
    s.ink(body)
    p = s.rect(w / 2 - 11, 24, 22, 13)
    s.mul(p, .80)
    s.ink(p, R['stone'][1], .8)
    s.wheel(w / 2, 30, 4.5, 'stone', 4, False, 1.4, .66)
    s.block(5, 1, w - 10, 12, 8, .60, seed=3, inset=4)
    s.moss(s.a > 0, .42, 1, top_bias=np.clip((s.yy - h * .55) / h, 0, .3))
    for i, x in enumerate((9, w - 14, 22)):
        s.vine(x, 14, 18, i, 'lime', s.a > 0, .9)
    s.foliage([(7, h - 6, 8, 5), (w - 8, h - 5, 9, 5)], 'lime', dens=.1)
    s.outline()
    return s


def brazier():
    s = Art(50, 72, 170)
    s.block(1, 52, 48, 6, 12, .50, seed=1, inset=3, joints=2)
    b = s.rect(8, 32, 34, 22)
    s.slab(b, .48 - s.xx / 300, 'stone', 2)
    s.ink(b)
    for x in (12, 27):
        p = s.rect(x, 36, 11, 14)
        s.mul(p, .74)
        s.ink(p, R['stone'][1], .8)
    s.block(4, 24, 42, 6, 6, .60, seed=3, inset=3)
    bowl = s.poly((8, 9), (41, 9), (38, 18), (31, 25), (18, 25), (11, 18))
    s.slab(bowl, .58 - (s.yy - 9) / 55 - (s.xx - 8) / 190, 'stone', 4)
    s.ink(bowl)
    rim = s.ell(24.5, 9, 18, 4.6)
    s.slab(rim, .74, 'stone', 5)
    s.ink(rim)
    em = s.ell(24.5, 9, 14, 3)
    s.fill(em, 'gold', .34 + (s.n(3) - .5) * 1.0)
    s.moss(s.rect(0, 24, 50, 48) & (s.a > 0), .40, 1)
    s.foliage([(5, 68, 8, 5), (45, 68, 8, 5)], 'leaf', dens=.1)
    s.outline()
    return s


def guardian():
    """Colossal serene stone head, modelled as a lit heightfield."""
    s = Art(118, 138, 180)
    cx, cy = 58, 76
    X, Y = s.xx - cx, s.yy - cy
    g = lambda x, y, sx, sy: np.exp(-(((X - x) / sx) ** 2 + ((Y - y) / sy) ** 2))
    jaw = np.where(Y > 0, 1 - .20 * np.clip(Y / 52, 0, 1) ** 2, 1.0)
    e = (X / (40 * jaw)) ** 2 + (Y / 54) ** 2
    face = e < 1
    z = np.sqrt(np.clip(1 - e, 0, None)) * 34
    z += g(0, 4, 4.5, 17) * 11 + g(0, 15, 7.5, 5) * 7 + g(-7, 17, 4, 3) * 4 + g(7, 17, 4, 3) * 4  # nose
    for sx in (-1, 1):
        bx = X * sx
        brow = np.exp(-((Y + 13 - (bx - 18) ** 2 * .035) / 2.6) ** 2) * ((bx > 3) & (bx < 35))
        z += brow * 4.5
        z -= g(sx * 17, -4, 13, 6) * 6
        z += g(sx * 17, -1, 11, 5) * 8
        z += g(sx * 23, 18, 14, 12) * 3.5
    z += g(0, 28, 12, 2.4) * 5 + g(0, 34, 9.5, 2.8) * 5.5 - g(0, 31, 14, 1.2) * 5 + g(0, 46, 10, 6) * 4 - g(0, 22.5, 2, 3) * 2
    # elongated ears
    ears = np.zeros_like(face)
    for sx in (-1, 1):
        ee = ((X - sx * 43) / 8) ** 2 + ((Y - 6) / 27) ** 2
        em = (ee < 1) & ~face
        z = np.where(em, np.sqrt(np.clip(1 - ee, 0, None)) * 10 - np.where(ee < .36, 5, 0), z)
        ears |= em
    # crown: band of curls, then the domed ushnisha
    hair = ((X / 45) ** 2 + ((Y + 22) / 38) ** 2 < 1) & (Y < -24 + np.abs(X) ** 1.7 * .022)
    bun = (X / 21) ** 2 + ((Y + 56) / 17) ** 2 < 1
    hz = np.sqrt(np.clip(1 - (X / 46) ** 2 - ((Y + 22) / 39) ** 2, 0, None)) * 32
    bz = np.sqrt(np.clip(1 - (X / 22) ** 2 - ((Y + 56) / 18) ** 2, 0, None)) * 20
    curl = np.abs(np.sin(X * .56 + np.floor(Y / 6) * 1.57)) * np.abs(np.sin(Y * math.pi / 6)) * 4.2
    z = np.where(bun, bz + curl + 12, np.where(hair, hz + curl + 4, z))
    allm = face | ears | hair | bun
    z = z + (s.n(7) - .5) * 4.0
    t = shade(z, (-.46, -.60, .70), .04, .62) * .80 + .02
    t = t + (s.n(3, 4) - .5) * .12 - np.clip(X / 190, -.1, .25) - np.clip((Y - 20) / 240, 0, .2)
    s.fill(allm, 'cool', t * 1.04)
    band = hair & ~((((X / 45) ** 2 + ((Y + 22) / 38) ** 2) < 1) & (Y < -30 + np.abs(X) ** 1.7 * .022))
    s.fill(band, 'cool', .66 - X / 160 + np.where((X.astype(int) % 7) == 0, -.25, 0))
    dark = R['cool'][1]
    for sx in (-1, 1):
        s.flat(s.line([(cx + sx * (6 + q * 2), cy + 1 + round(math.sin(q / 10 * math.pi) * 3)) for q in range(11)]), dark, .92)
        s.flat(s.line([(cx + sx * (4 + q * 2.8), cy - 13 + round((q * 2.8 - 14) ** 2 * .030) - 1) for q in range(11)]), dark, .45)
        s.flat(s.ell(cx + sx * 4, cy + 20, 1.6, 1), dark, .8)
    s.flat(s.line([(cx - 13, cy + 30), (cx - 6, cy + 32), (cx, cy + 31), (cx + 6, cy + 32), (cx + 13, cy + 30)]), dark, .9)
    s.ink(hair | bun, INK, .8)
    s.ink(ears, INK, .8)
    tl = s.poly((cx - 4, cy - 34), (cx + 4, cy - 34), (cx + 3, cy - 20), (cx - 3, cy - 20))
    s.slab(tl, .62, 'cool', 7)
    s.ink(tl)
    s.ink(face, INK, .8)
    for q, (x, y) in enumerate(((cx + 20, cy + 6), (cx - 30, cy + 10), (cx + 10, cy - 40))):  # cracks
        for i in range(16):
            s.mul(s.rect(x, y, 1, 1), .45)
            x, y = x + s.rs.choice((-1, 0, 1)), y + 1
    nofeat = ~(s.ell(cx, cy + 12, 30, 28))
    s.moss(allm & nofeat, .46, 3, top_bias=np.clip((-30 - Y) / 80, 0, .25) + np.clip((Y - 34) / 90, 0, .2))
    for i, (x, y, l) in enumerate(((20, 36, 44), (28, 28, 26), (97, 40, 40), (90, 32, 24), (104, 74, 30))):
        s.vine(x, y, l, i, 'lime', allm, 1.0)
    s.foliage([(38, 22, 13, 6), (74, 14, 10, 5)], 'lime', dens=.1)
    s.block(6, 122, 44, 6, 9, .48, seed=8, inset=2, joints=2)
    s.block(60, 124, 50, 6, 8, .46, seed=9, inset=2, joints=2)
    s.foliage([(14, 126, 15, 10), (40, 131, 14, 7), (66, 131, 13, 7), (92, 128, 17, 9), (108, 122, 10, 10)], 'leaf', dens=.1)
    s.outline()
    return s


def edict_pillar():
    """Tall inscribed stambha for the northern terrace."""
    s = Art(66, 154, 190)
    s.block(1, 130, 64, 8, 15, .50, seed=1, inset=3, joints=3)
    s.block(9, 119, 48, 7, 11, .56, seed=2, inset=3)
    shaft = s.poly((20, 40), (45, 40), (49, 124), (16, 124))
    u = (s.xx - 32.5) / 15
    s.slab(shaft, .64 - np.abs(u + .35) * .20 - u * .08, 'stone', 3)
    s.ink(shaft)
    rs = s.rs
    glyphs = ('101 111 010', '010 111 101', '110 011 110', '111 100 111', '010 010 111', '101 010 101', '011 110 010', '100 111 001')
    for r in range(8):
        for q in range(4):
            g = rs.choice(glyphs).split()
            for j in range(3):
                for i in range(3):
                    if g[j][i] == '1':
                        X, Y = 22 + q * 6 + i, 52 + r * 8 + j
                        s.c[Y, X] = R['gold'][5]
                        s.c[Y + 1, X] = R['stone'][2]
    capital(s, 14, 30, 37, 5)
    ab = s.rect(11, 22, 43, 9)
    s.slab(ab, .62, 'stone', 6)
    s.ink(ab)
    sun_relief(s, 32.5, 12, 11, .66)
    s.wheel(32.5, 12, 7, 'gold', 8, False, 1.8, .6)
    s.moss((s.a > 0) & ~shaft, .46, 1)
    s.vine(47, 34, 52, 1, 'lime', s.a > 0, .9)
    s.foliage([(8, 148, 11, 7), (58, 149, 11, 6)], 'leaf', dens=.1)
    s.outline()
    return s


def kund_shrine():
    """Spout shrine that feeds the stepped tank."""
    s = Art(92, 92, 200)
    s.block(2, 70, 88, 8, 13, .50, seed=1, inset=3, joints=4)
    b = s.rect(12, 26, 68, 48)
    s.masonry(b, .50, (11, 14), (14, 24), seed=2)
    s.ink(b)
    s.block(7, 16, 78, 7, 8, .58, seed=3, inset=3, joints=3)
    kuta(s, 24, 18, 18, 18, 1)
    kuta(s, 68, 18, 18, 18, 2)
    n = s.rect(32, 40, 28, 32) | s.ell(46, 41, 14.5, 11)
    s.fill(n, 'night', .5)
    s.ink(n)
    sun_relief(s, 46, 43, 9, .66)
    w = s.rect(42, 51, 9, 24)
    s.fill(w, 'water', .60 + (s.n((2, 12)) - .5) * .9)
    pool = s.ell(46, 78, 22, 5)
    s.fill(pool, 'water', .55 + (s.n(4) - .5) * .7)
    s.ink(pool)
    s.moss(s.a > 0, .42, 1, top_bias=np.where(pool | w, -1, 0))
    s.vine(14, 24, 34, 1, 'lime', s.a > 0)
    s.vine(76, 24, 40, 2, 'lime', s.a > 0)
    s.foliage([(8, 86, 10, 7), (85, 86, 10, 7)], 'leaf', dens=.1)
    s.outline()
    return s


def torana():
    """Ruined southern gateway: two posts and a fallen, leaning lintel."""
    s = Art(210, 150, 210)
    for x, h in ((14, 116), (158, 96)):
        y = 144 - h
        m = s.rect(x, y, 36, h)
        s.masonry(m, .50 - (s.xx - x) / 420, (13, 18), (18, 36), seed=x)
        s.ink(m)
        sun_relief(s, x + 18, y + 28, 11, .6)
        s.block(x - 5, y - 8, 46, 7, 9, .58, seed=x + 1, inset=3)
        s.block(x - 6, 134, 48, 5, 10, .48, seed=x + 2, inset=2)
    for dy, t in ((0, .60), (16, .5)):
        m = s.poly((22, 18 + dy), (150, 36 + dy), (149, 50 + dy), (21, 31 + dy))
        s.masonry(m, t, (20, 24), (20, 40), seed=dy)
        s.ink(m)
    kuta(s, 32, 14, 22, 12, 3)
    s.moss(s.a > 0, .48, 1)
    for i in range(12):
        s.vine(s.rs.uniform(20, 190), 30 + s.rs.uniform(0, 24), s.rs.uniform(20, 62), i, s.rs.choice(('lime', 'leaf')), None if i < 5 else s.a > 0, 1.0, .3)
    s.foliage([(60, 24, 20, 8), (112, 32, 22, 8), (176, 46, 18, 8), (14, 142, 14, 8), (196, 140, 14, 10), (50, 144, 9, 6)], 'lime', dens=.1)
    s.outline()
    return s


def cliff():
    """Rock face with a notch for the animated waterfall."""
    s = Art(220, 168, 220)
    m = s.poly((0, 34), (18, 12), (48, 20), (74, 6), (148, 6), (170, 18), (200, 10), (219, 30), (219, 150), (190, 162), (150, 158), (70, 158), (30, 164), (0, 150))
    z = (s.n((26, 40), 1) - .5) * 46 + (s.n((9, 16), 2) - .5) * 16
    led = np.floor((s.yy + (s.n(30, 5) - .5) * 40) / 26)
    frac = ((s.yy + (s.n(30, 5) - .5) * 40) / 26) % 1
    t = shade(z, ambient=.06, k=.8) * .62 + .06 + np.where(frac < .16, .20, np.where(frac > .9, -.2, 0)) - led * .012
    s.fill(m, 'cool', t)
    s.mul(s.rect(64, 0, 12, 168) | s.rect(146, 0, 12, 168), .55)
    s.ink(m)
    s.moss(m, .50, 2, top_bias=np.where(frac < .3, .10, -.04))
    notch = s.rect(74, 0, 74, 168)
    s.a[notch] = 0
    s.foliage([(16, 18, 26, 14), (52, 18, 24, 12), (78, 10, 12, 8), (146, 10, 13, 8), (176, 16, 26, 13), (206, 22, 18, 16)], 'leaf', dens=.085)
    s.foliage([(10, 154, 18, 12), (44, 158, 24, 9), (184, 156, 24, 10), (212, 148, 12, 16)], 'leaf', dens=.085)
    for i in range(16):
        x = s.rs.choice((s.rs.uniform(4, 70), s.rs.uniform(150, 214)))
        s.vine(x, s.rs.uniform(20, 70), s.rs.uniform(20, 66), i, s.rs.choice(('lime', 'leaf')), s.a > 0, 1.0)
    return s


def build():
    S = dict(facade=facade(), doorway=doorway(), sealed_door=sealed_door(), shikhara=shikhara(), shrine=shrine(), steps=steps(), sanctum=sanctum())
    S['wall_a'] = ruin_wall(150, 128, 301, (.95, .80, .86, .62, .7))
    S['wall_b'] = ruin_wall(168, 104, 302, (.92, .74, .80, .52, .60, .36))
    S['wall_c'] = ruin_wall(110, 72, 303, (.5, .82, .7, .42))
    S['wall_d'] = ruin_wall(84, 58, 304, (.8, .5, .7))
    for i in range(3):
        S['blocks_%d' % i] = blocks(i, 310 + i)
    S['pillar_tall'] = pillar(112, 320, False)
    S['pillar_broken'] = pillar(82, 321, True, False)
    S['pillar_stump'] = pillar(58, 322, True, False)
    S.update(pedestal=pedestal(), brazier=brazier(), guardian=guardian(), edict=edict_pillar(), kund=kund_shrine(), torana=torana(), cliff=cliff())
    return S
