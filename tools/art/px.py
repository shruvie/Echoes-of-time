"""Tiny pixel-art toolkit used by build_art.py (numpy + Pillow, build-time only).

Everything is painted as a lightness value (0..1) that is mapped through a short
colour ramp with ordered dithering, so every sprite shares the same palette,
light direction (top-left) and 1px ink outline.
"""
import math
import random
import numpy as np
from PIL import Image, ImageDraw

BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0 + 1 / 32
INK = (13, 11, 17)


def hexes(s):
    return np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in s.split()], float)


R = dict(
    stone=hexes('15131a 28252b 3d393c 544d4b 6e6358 897862 a68f6f c2a67c dcc394 f2deb0'),
    cool=hexes('12141b 22252d 343740 494a50 605f60 7b766e 989080 b8ad92 d8ceac'),
    moss=hexes('14221c 23392a 38552f 557336 78913d 9fb24a c6cf63'),
    leaf=hexes('0a1418 102226 17343a 1c443f 265844 37704a 528a4c 78a54c a6c454 d3e070'),
    teal=hexes('081017 0c1a23 11272f 16353b 1b4443 24564a 316a50 4a7f52 6c9656'),
    lime=hexes('0f1c1a 1a3326 2a4c2e 426834 64873a 8ba844 b4c852 dde274'),
    wood=hexes('150d10 2b1b1b 452d28 5f3b2c 7f4d30 a1693d c38c52 e2b675'),
    cloth=hexes('2d2727 54443f 7b5e56 9b7565 bc9276 d7ac86 eec89e fbe5c2'),
    red=hexes('1c0f14 38181f 5a2229 7c2d31 973735 b54b3c d2704a'),
    gold=hexes('2a150c 5a2e10 8e4e14 b8741e d99a2e eebc44 fbdc63 fff6b4'),
    dirt=hexes('2b1f1b 46322a 664832 86613f a3774a ba8a54 c99a5f d8ad72 e8c58c'),
    grass=hexes('131f1c 1d3128 2b452d 3f5a30 566d33 70803a 8f9545 b3b058'),
    water=hexes('0f3346 154d60 1b6a7a 258a96 37aab0 57c8c6 8ee2d6 dcfaf0'),
    iron=hexes('101118 23262f 3d424c 5d646e 858d94 b4bcbd e6ecea'),
    clay=hexes('22110f 44211a 6d3524 954c2e b96a3d d68d55 edb57c fbdcab'),
    skin=hexes('7a4034 b0694f d99674 f1bd96 fbd9b6 fff0d8'),
    hair=hexes('120b0f 22141a 33201f 472c28 5f3d33 7d5644 a47a5c'),
    cream=hexes('5b4a40 93806a c4b08e e6d7b2 fbf3d8'),
    night=hexes('060509 0b0a10 121118 1b1820 28232a'),
)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def vnoise(w, h, scale, seed=0, wrap=False):
    """Smooth value noise, optionally periodic."""
    rs = np.random.RandomState(seed)
    sx, sy = scale if isinstance(scale, tuple) else (scale, scale)
    if wrap:
        gx, gy = max(1, round(w / sx)), max(1, round(h / sy))
        g = rs.rand(gy, gx)
        g = np.pad(g, ((0, 1), (0, 1)), mode='wrap')
        xs, ys = np.arange(w) * gx / w, np.arange(h) * gy / h
    else:
        gx, gy = int(w / sx) + 3, int(h / sy) + 3
        g = rs.rand(gy, gx)
        xs, ys = np.arange(w) / sx, np.arange(h) / sy
    xi, yi = xs.astype(int), ys.astype(int)
    fx, fy = xs - xi, ys - yi
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    fy = fy[:, None]
    a, b = g[yi][:, xi], g[yi][:, xi + 1]
    c, d = g[yi + 1][:, xi], g[yi + 1][:, xi + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def fbm(w, h, scale, seed=0, octaves=3, wrap=False):
    out, amp, tot = np.zeros((h, w)), 1.0, 0.0
    for o in range(octaves):
        s = tuple(max(1, v / 2 ** o) for v in scale) if isinstance(scale, tuple) else max(1, scale / 2 ** o)
        out += amp * vnoise(w, h, s, seed + o * 101, wrap)
        tot += amp
        amp *= 0.55
    return out / tot


def erode(m):
    p = np.pad(m, 1)
    return m & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]


def dilate(m):
    p = np.pad(m, 1)
    return m | p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]


def shade(z, light=(-0.5, -0.72, 0.55), ambient=0.3, k=1.0):
    """Light a heightfield -> lightness map."""
    gy, gx = np.gradient(z)
    n = np.sqrt((gx * k) ** 2 + (gy * k) ** 2 + 1)
    l = np.array(light) / np.linalg.norm(light)
    d = (-gx * k * l[0] - gy * k * l[1] + l[2]) / n
    return ambient + (1 - ambient) * np.clip(d, 0, 1)


LEAVES = [np.array([[int(c) for c in r] for r in s.split()], bool) for s in (
    '0110 1111 0110', '110 111 011', '011 111 110', '01110 11111 00110', '11 11', '0011 0111 1110', '1100 1110 0111')]


class Art:
    def __init__(s, w, h, seed=1):
        s.w, s.h = w, h
        s.c = np.zeros((h, w, 3))
        s.a = np.zeros((h, w))
        s.rs = random.Random(seed)
        s.seed = seed
        s.yy, s.xx = np.mgrid[0:h, 0:w].astype(float)
        s.b = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]

    # ---- masks ----
    def _m(s, f):
        im = Image.new('1', (s.w, s.h))
        f(ImageDraw.Draw(im))
        return np.array(im)

    def poly(s, *p):
        return s._m(lambda d: d.polygon([(round(x), round(y)) for x, y in p], fill=1))

    def rect(s, x, y, w, h):
        m = np.zeros((s.h, s.w), bool)
        x, y, w, h = map(round, (x, y, w, h))
        m[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = True
        return m

    def ell(s, cx, cy, rx, ry):
        return ((s.xx - cx) / rx) ** 2 + ((s.yy - cy) / ry) ** 2 <= 1

    def line(s, pts, w=1):
        return s._m(lambda d: d.line([(round(x), round(y)) for x, y in pts], fill=1, width=w, joint='curve'))

    def n(s, scale, k=0, o=3):
        return fbm(s.w, s.h, scale, s.seed * 31 + k, o)

    # ---- paint ----
    def ramp(s, t, name, dither=0.75):
        r = R[name]
        i = np.clip(np.floor(t * len(r) + (s.b - 0.5) * dither), 0, len(r) - 1).astype(int)
        return r[i]

    def fill(s, m, name, t=0.5, ink=None, dither=0.75):
        t = np.broadcast_to(np.asarray(t, float), (s.h, s.w))
        col = s.ramp(t, name, dither)
        s.c[m] = col[m]
        s.a[m] = 1
        if ink is not None:
            s.ink(m, ink)

    def ink(s, m, col=INK, alpha=1.0):
        e = m & ~erode(m)
        col = INK if col is True else col
        s.c[e] = s.c[e] * (1 - alpha) + np.array(col) * alpha
        s.a[e] = 1

    def flat(s, m, col, alpha=1.0):
        s.c[m] = s.c[m] * (1 - alpha) + np.array(col if not isinstance(col, str) else rgb(col)) * alpha
        s.a[m] = np.maximum(s.a[m], alpha if alpha < 1 else 1)

    def mul(s, m, k):
        """Darken / lighten existing pixels (hue-shift shadows towards blue)."""
        k = np.broadcast_to(np.asarray(k, float), (s.h, s.w))[..., None]
        tint = np.where(k < 1, k ** np.array([1.06, 1.0, 0.86]), k ** np.array([1.0, 0.95, 0.75]))
        s.c[m] = np.clip(s.c * tint, 0, 255)[m]

    def outline(s, col=INK):
        e = dilate(s.a > 0.5) & ~(s.a > 0.5)
        s.c[e] = col
        s.a[e] = 1

    def blit(s, o, x, y, flip=False):
        c, a = (o.c[:, ::-1], o.a[:, ::-1]) if flip else (o.c, o.a)
        x, y = round(x), round(y)
        x0, y0, x1, y1 = max(0, x), max(0, y), min(s.w, x + o.w), min(s.h, y + o.h)
        if x1 <= x0 or y1 <= y0:
            return
        sc, sa = c[y0 - y:y1 - y, x0 - x:x1 - x], a[y0 - y:y1 - y, x0 - x:x1 - x, None]
        s.c[y0:y1, x0:x1] = s.c[y0:y1, x0:x1] * (1 - sa) + sc * sa
        s.a[y0:y1, x0:x1] = np.maximum(s.a[y0:y1, x0:x1], sa[..., 0])

    def img(s):
        a = np.dstack([s.c, s.a * 255])
        a[s.a == 0] = 0
        return Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA')

    # ---- stone ----
    def masonry(s, m, t0=0.5, rows=(11, 16), cols=(14, 30), name='stone', seed=0, rough=0.16, gap=0.30, flatten=1.0):
        """Irregular coursed blocks with bevels, cracks, chips and mortar shadow."""
        rs = random.Random(s.seed * 7 + seed)
        ys, xs = np.where(m)
        if not len(ys):
            return
        x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
        t = np.zeros((s.h, s.w))
        mort = np.zeros((s.h, s.w), bool)
        y = y0 - rs.randint(0, 3)
        while y < y1:
            rh = rs.randint(*rows)
            x = x0 - rs.randint(0, cols[1] // 2)
            while x < x1:
                bw = rs.randint(*cols)
                a, b, c, d = max(0, x), min(s.w, x + bw), max(0, y), min(s.h, y + rh)
                if b - a > 0 and d - c > 0:
                    base = rs.uniform(-0.09, 0.09)
                    t[c:d, a:b] = base
                    t[c:min(d, c + 2), a:b] += 0.13
                    t[c:d, a:a + 1] += 0.07
                    t[max(c, d - 3):d - 1, a:b] -= 0.07
                    mort[max(c, d - 1):d, a:b] = True
                    mort[c:d, max(a, b - 1):b] = True
                    if rs.random() < 0.35 and bw > 12:  # crack
                        cx, cy = rs.randint(x + 3, x + bw - 3), y + 1
                        for _ in range(rs.randint(4, max(5, rh))):
                            if 0 <= cx < s.w and 0 <= cy < s.h:
                                t[cy, cx] -= 0.26
                                if cx + 1 < s.w:
                                    t[cy, cx + 1] += 0.08
                            cy += 1
                            cx += rs.choice((-1, 0, 0, 1))
                    if rs.random() < 0.5:  # chipped corner
                        for i in range(rs.randint(2, 4)):
                            q, r = min(s.h - 1, y + i), min(s.w - 1, x + bw - 2)
                            if q >= 0 and r >= 0:
                                t[q, max(0, r - (3 - i)):r + 1] -= 0.3
                x += bw
            y += rh
        wob = s.n(5, seed + 3, 2) - 0.5
        tone = s.n(26, seed + 5, 2) - 0.5
        speck = (np.random.RandomState(seed + s.seed).rand(s.h, s.w) > 0.94) * -0.09
        tt = t0 + t * flatten + wob * rough * 2 + tone * 0.22 + speck
        tt = np.where(mort, tt - gap, tt)
        s.fill(m, name, tt)
        return tt

    def slab(s, m, t0=0.62, name='stone', seed=0, rough=0.14):
        """Single weathered stone face."""
        wob = (s.n(4, seed + 11, 2) - 0.5) * rough * 2 + (s.n(16, seed + 13, 2) - 0.5) * 0.2
        up = np.zeros_like(m)
        up[1:] = m[:-1]
        left = np.zeros_like(m)
        left[:, 1:] = m[:, :-1]
        t = np.broadcast_to(np.asarray(t0, float), (s.h, s.w)) + wob
        t = t + 0.12 * (m & ~up) + 0.07 * (m & ~left)
        s.fill(m, name, t)

    def block(s, x, y, w, top, front, t=0.5, name='stone', seed=0, inset=0, joints=0):
        """Box in front-oblique projection: lit top face + shaded front face, inked."""
        tm = s.poly((x + inset, y), (x + w - 1 - inset, y), (x + w - 1, y + top), (x, y + top)) if top > 1 else s.rect(x, y, w, 1)
        fm = s.rect(x, y + top, w, front)
        s.slab(tm, t + 0.24, name, seed)
        g = (s.yy - (y + top)) / max(1, front)
        side = (s.xx - x) / w
        s.slab(fm, t - 0.02 - g * 0.1 - side * 0.09, name, seed + 1)
        if joints:
            for j in range(1, joints):
                jx = x + w * j / joints + s.rs.randint(-2, 2)
                jm = s.line([(jx, y + top), (jx, y + top + front - 1)]) & fm
                s.mul(jm, 0.5)
                s.mul(np.roll(jm, 1, 1) & fm, 1.16)
        s.flat(s.rect(x, y + top, w, 1), R['stone'][8] if name == 'stone' else R['cool'][8], 0.55)
        s.ink(tm | fm)

    # ---- growth ----
    def stamp(s, x, y, leaf, col, under=None, mask=None):
        h, w = leaf.shape
        x, y = int(x), int(y)
        for dy, c in ((1, under), (0, col)):
            if c is None:
                continue
            for j in range(h):
                for i in range(w):
                    if leaf[j, i]:
                        X, Y = x + i, y + j + dy
                        if 0 <= X < s.w and 0 <= Y < s.h and (mask is None or mask[Y, X]):
                            s.c[Y, X] = c
                            s.a[Y, X] = 1

    def foliage(s, blobs, name='leaf', dens=0.075, lo=0.08, hi=0.95, base=0.12, gain=1.0):
        """Overlapping leafy clumps, painted back to front and lit from the top-left."""
        rs = s.rs
        ramp = R[name]
        nL = len(ramp)
        noise = s.n(9, 77, 2)
        for (cx, cy, rx, ry, *lift) in blobs:
            lift = lift[0] if lift else 0
            e = ((s.xx - cx) / rx) ** 2 + ((s.yy - cy) / ry) ** 2
            m = e <= 0.72 + 0.5 * noise
            s.fill(m, name, np.clip(base + 0.10 * (1 - (s.yy - cy) / ry) + lift * 0.5, 0, 1))
            pts = []
            for _ in range(int(rx * ry * math.pi * dens)):
                a, r = rs.random() * 6.283, math.sqrt(rs.random())
                dx, dy = math.cos(a) * r, math.sin(a) * r
                nz = math.sqrt(max(0, 1 - r * r))
                d = -dx * 0.42 - dy * 0.74 + nz * 0.34
                t = lo + (hi - lo) * max(0, min(1, (0.36 + 0.60 * d) * gain + rs.uniform(-0.13, 0.13) + lift))
                pts.append((t, cx + dx * rx - 2, cy + dy * ry - 2))
            pts.sort()
            for t, x, y in pts:
                i = min(nL - 1, int(t * nL))
                s.stamp(x, y, LEAVES[rs.randrange(len(LEAVES))], ramp[i], ramp[max(0, i - 2)])

    def moss(s, m, amount=0.5, seed=0, name='moss', top_bias=None, lift=0.0):
        """Creeping moss patches with leafy fringe on top of already painted pixels."""
        nz = s.n(11, 200 + seed, 3)
        fine = s.n(3, 230 + seed, 2)
        v = nz * 0.75 + fine * 0.25
        if top_bias is not None:
            v = v + top_bias * 0.6
        amount -= 0.055
        mm = m & (v > 1 - amount)
        s.fill(mm, name, 0.16 + lift + (v - (1 - amount)) * 1.5 + (fine - 0.5) * 0.9)
        low = np.zeros_like(mm)
        low[1:] = mm[:-1]
        s.mul(low & ~mm & m, 0.62)
        return mm

    def vine(s, x, y, length, seed=0, name='lime', mask=None, dens=0.8, sway=0.6):
        rs = random.Random(seed * 13 + s.seed)
        ramp = R[name]
        fx = x
        for i in range(int(length)):
            fx += rs.uniform(-sway, sway)
            yy = int(y + i)
            if 0 <= int(fx) < s.w and 0 <= yy < s.h and (mask is None or mask[yy, int(fx)]):
                s.c[yy, int(fx)] = ramp[1]
                s.a[yy, int(fx)] = 1
            if rs.random() < dens * (0.5 if i > length * 0.7 else 1) * 0.5:
                t = rs.choice((2, 3, 3, 4, 4, 5, 6)) - (1 if i > length * .6 else 0)
                t = min(len(ramp) - 1, t)
                s.stamp(fx + rs.choice((-3, -2, 0, 1)), yy, rs.choice(LEAVES[:5]), ramp[t], ramp[max(0, t - 2)], mask)

    def tuft(s, x, y, n=6, h=7, name='lime', spread=4, lo=2, hi=6):
        ramp = R[name]
        for _ in range(n):
            bx, lean, L = x + s.rs.uniform(-spread, spread), s.rs.uniform(-0.5, 0.5), s.rs.uniform(h * 0.5, h)
            c = ramp[min(len(ramp) - 1, s.rs.randint(lo, hi))]
            for i in range(int(L)):
                X, Y = int(bx + lean * i * i / L * 1.3), int(y - i)
                if 0 <= X < s.w and 0 <= Y < s.h:
                    s.c[Y, X] = c if i > 1 else ramp[max(0, lo - 1)]
                    s.a[Y, X] = 1

    # ---- wood / misc ----
    def wood(s, m, t0=0.5, horiz=True, seed=0, plank=0, ink=True):
        g = fbm(s.w, s.h, (18, 2) if horiz else (2, 18), s.seed * 3 + seed, 2) - 0.5
        t = np.broadcast_to(np.asarray(t0, float), (s.h, s.w)) + g * 0.36
        if plank:
            axis = s.yy if horiz else s.xx
            ys, xs = np.where(m)
            o = (ys.min() if horiz else xs.min()) if len(ys) else 0
            p = (axis - o) % plank
            idx = ((axis - o) // plank).astype(int)
            t = t + np.random.RandomState(seed + 5).uniform(-0.07, 0.07, 400)[np.clip(idx, 0, 399)]
            t = np.where(p < 1, t + 0.14, t)
            t = np.where(p >= plank - 1, t - 0.34, t)
        s.fill(m, 'wood', t)
        if ink:
            s.ink(m)

    def rope(s, x0, y0, x1, y1, sag=8, w=2):
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 1.5) + 2
        for i in range(n):
            u = i / (n - 1)
            x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)
            for dy in range(-1, w + 1):
                X, Y = int(round(x)), int(round(y)) + dy
                if 0 <= X < s.w and 0 <= Y < s.h:
                    if dy in (-1, w):
                        if s.a[Y, X] == 0 or dy == w:
                            s.c[Y, X] = (30, 20, 18)
                    else:
                        k = (int(x) + dy * 2) % 4
                        s.c[Y, X] = [(236, 190, 110), (205, 150, 78), (160, 108, 56), (218, 166, 90)][k]
                    s.a[Y, X] = 1

    def wheel(s, cx, cy, r, name='gold', spokes=8, knobs=True, w=3.0, t0=0.56):
        """Sun-wheel emblem (the recurring motif of the expedition)."""
        dx, dy = s.xx - cx, s.yy - cy
        d = np.hypot(dx, dy)
        lit = t0 - (dx * 0.5 + dy * 0.8) / (r * 2.4)
        sp = np.zeros_like(d, bool)
        for i in range(spokes):
            a = i * 2 * math.pi / spokes
            along = dx * math.cos(a) + dy * math.sin(a)
            perp = np.abs(-dx * math.sin(a) + dy * math.cos(a))
            sp |= (perp < max(0.8, w * 0.32)) & (along > 0) & (along < r + (w * 0.4 if knobs else 0))
        ring = np.abs(d - (r - w / 2)) <= w / 2
        inner = np.abs(d - r * 0.52) <= max(0.6, w * 0.22)
        hub = d <= r * 0.27
        m = sp | ring | inner | hub
        if knobs:
            for i in range(spokes):
                a = i * 2 * math.pi / spokes
                m |= np.hypot(s.xx - cx - math.cos(a) * (r + w * .9), s.yy - cy - math.sin(a) * (r + w * .9)) <= w * 0.62
        edge = np.where(ring, np.sin(np.clip((d - (r - w)) / w, 0, 1) * math.pi) * 0.22 - 0.08, 0)
        s.fill(m, name, lit + edge + np.where(hub, 0.25 - d / (r * 0.27) * 0.3, 0), dither=0.4)
        return m


def pack(sprites, width=2048, pad=2):
    """Shelf packer -> (atlas image, phaser json-hash dict)."""
    items = sorted(sprites.items(), key=lambda kv: -kv[1].height)
    x = y = pad
    shelf = 0
    pos = {}
    for k, im in items:
        if x + im.width + pad > width:
            x, y, shelf = pad, y + shelf + pad, 0
        pos[k] = (x, y)
        x += im.width + pad
        shelf = max(shelf, im.height)
    H = y + shelf + pad
    out = Image.new('RGBA', (width, H))
    frames = {}
    for k, im in items:
        out.paste(im, pos[k])
        frames[k] = dict(frame=dict(x=pos[k][0], y=pos[k][1], w=im.width, h=im.height), rotated=False, trimmed=False,
                         spriteSourceSize=dict(x=0, y=0, w=im.width, h=im.height), sourceSize=dict(w=im.width, h=im.height))
    return out, dict(frames=frames, meta=dict(image='temple_atlas.png', format='RGBA8888', size=dict(w=width, h=H), scale='1'))
