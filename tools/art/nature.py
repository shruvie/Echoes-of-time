"""Trees, bushes, ferns, flowers, rocks and seamless ground materials."""
import math
import random
import numpy as np
from px import Art, R, LEAVES, fbm, rgb


def canopy_blobs(rs, cx, cy, rx, ry, n, size):
    out = []
    for i in range(n):
        a = rs.random() * 6.283
        r = math.sqrt(rs.random()) * 0.74
        x, y = cx + math.cos(a) * r * rx, cy + math.sin(a) * r * ry
        k = size * rs.uniform(0.75, 1.2)
        out.append((x, y, k * 1.2, k, -0.20 * (y - cy) / ry - 0.06))
    out.sort(key=lambda b: b[1] + rs.uniform(-5, 5))
    return [(cx, cy, rx * 0.86, ry * 0.86, -0.22)] + out


def tree(w, h, seed, name='leaf', crown=0.72, n=16, size=19, gain=1.0):
    s = Art(w, h, seed)
    cx, ch = w / 2, h * crown
    by = h - 6
    for k, (dx, tw) in enumerate(((-9, 5), (8, 5), (-3, 6), (3, 6), (0, 9))):  # roots + bole
        ty = ch * 0.75
        m = s.poly((cx + dx * 0.4 - tw / 2, ty), (cx + dx * 0.4 + tw / 2, ty), (cx + dx + tw * 0.6, by - 6),
                   (cx + dx * 1.9 + tw * 0.5, by), (cx + dx * 1.7 - tw * 0.5, by), (cx + dx - tw * 0.6, by - 6))
        g = fbm(w, h, (3, 14), seed + k, 2) - 0.5
        s.fill(m, 'wood', 0.38 - (s.xx - cx) / 60 + g * 0.5 - np.clip((ch * 0.98 - s.yy) / 30, 0, 0.35))
        s.ink(m, (16, 12, 18), 0.8)
    s.moss(s.a > 0, 0.44, 3)
    s.foliage(canopy_blobs(s.rs, cx, ch * 0.52, w * 0.45, ch * 0.45, n, size), name, dens=0.07, gain=gain * 1.14)
    s.outline((7, 13, 18))
    return s


def bush(w, h, seed, name='leaf', n=6, size=12, flowers=None, gain=1.05):
    s = Art(w, h, seed)
    s.foliage(canopy_blobs(s.rs, w / 2, h * 0.54, w * 0.42, h * 0.38, n, size), name, dens=0.085, gain=gain)
    if flowers:
        for _ in range(7):
            flower(s, s.rs.uniform(w * .2, w * .8), s.rs.uniform(h * .2, h * .65), flowers, s.rs.choice((1, 2)))
    s.outline((7, 13, 18))
    return s


FL = dict(pink=('e9a3b4', 'fbd3da', 'f7d45c'), white=('cfd3ea', 'ffffff', 'f7c94c'),
          violet=('7c62b8', 'b49be8', 'f5d76a'), gold=('d58f22', 'fbd552', 'fff3b0'), red=('a62f35', 'e0574a', 'f9cf5a'))


def flower(s, x, y, kind, r=2):
    a, b, c = (rgb(h) for h in FL[kind])
    x, y = int(x), int(y)
    pts = [(-r, 0), (r, 0), (0, -r), (0, r)]
    if r > 1:
        pts += [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (1, -1)]
    for dx, dy in pts:
        if 0 <= x + dx < s.w and 0 <= y + dy < s.h:
            s.c[y + dy, x + dx] = a if dy > 0 else b
            s.a[y + dy, x + dx] = 1
    if 0 <= x < s.w and 0 <= y < s.h:
        s.c[y, x] = c
        s.a[y, x] = 1


def fern(w, h, seed, name='leaf', blades=9):
    """Broad arching fronds radiating from a root, each one inked separately."""
    s = Art(w, h, seed)
    cx, by = w / 2, h - 4
    for i in sorted(range(blades), key=lambda i: (i % 2 == 0, -abs(i - (blades - 1) / 2))):
        u = (i / (blades - 1)) * 2 - 1 + s.rs.uniform(-.06, .06)
        back = i % 2 == 1
        L = h * (0.98 if back else 0.70) * (1 - 0.30 * abs(u))
        tipx, tipy = cx + u * w * 0.47, by - L * (1 - 0.75 * abs(u) ** 1.6)
        mx, my = cx + u * w * 0.26, by - L * (1.02 - 0.10 * abs(u))
        up, lo = [], []
        for j in range(13):
            v = j / 12
            x = (1 - v) ** 2 * cx + 2 * v * (1 - v) * mx + v * v * tipx
            y = (1 - v) ** 2 * by + 2 * v * (1 - v) * my + v * v * tipy
            dx = 2 * (1 - v) * (mx - cx) + 2 * v * (tipx - mx)
            dy = 2 * (1 - v) * (my - by) + 2 * v * (tipy - my)
            n = math.hypot(dx, dy) or 1
            hw = (w / 15) * math.sin(min(1, v * 0.92 + 0.10) * math.pi) ** 0.8 + 0.3
            up.append((x - dy / n * hw, y + dx / n * hw))
            lo.append((x + dy / n * hw, y - dx / n * hw))
        m = s.poly(*(up + lo[::-1]))
        mid = [((a + c) / 2, (b + d) / 2) for (a, b), (c, d) in zip(up, lo)]
        t = (0.40 if back else 0.54) - u * 0.12 + (by - s.yy) / h * 0.22 + (s.n(3, i, 1) - .5) * .2
        s.fill(m, name, t)
        s.mul(s.line(mid) & m, 1.3)
        s.ink(m, tuple(R[name][1] * .8))
    return s


def flower_clump(w, h, seed, kind, name='leaf'):
    s = Art(w, h, seed)
    for _ in range(int(w * 0.5)):
        s.tuft(s.rs.uniform(6, w - 6), h - 3 - s.rs.uniform(0, 6), 3, h * .5, name, 4, 3, 7)
    for _ in range(int(w / 2)):
        s.stamp(s.rs.uniform(2, w - 6), s.rs.uniform(h * .45, h - 6), s.rs.choice(LEAVES), R[name][s.rs.randint(4, 7)], R[name][2])
    for _ in range(max(3, w // 7)):
        flower(s, s.rs.uniform(5, w - 6), s.rs.uniform(4, h * .6), kind, 2)
    s.outline((7, 15, 18))
    return s


def rock(w, h, seed):
    s = Art(w, h, seed)
    cx, cy = w / 2, h * 0.56
    an = np.arctan2(s.yy - cy, s.xx - cx)
    rr = 1 + 0.13 * np.sin(an * 3 + seed) + 0.08 * np.sin(an * 5 + seed * 2)
    m = np.hypot((s.xx - cx) / (w * 0.44), (s.yy - cy) / (h * 0.40)) / rr <= 1
    facet = np.floor(((s.xx - cx) * 0.5 + (s.yy - cy) * 1.0) / (h * 0.2) + (s.n(8, 2) - .5) * 2)
    s.fill(m, 'cool', 0.50 - facet * 0.085 + (s.n(4) - .5) * 0.25)
    s.moss(m, 0.42, 1, top_bias=np.clip((cy - s.yy) / h, 0, 1) * 0.35)
    s.ink(m)
    return s


def tufts(w, h, seed, name):
    s = Art(w, h, seed)
    s.tuft(w / 2, h - 2, 9, h * 0.9, name, w * 0.32, 3, 6)
    return s


def banyan(w, h, seed):
    s = Art(w, h, seed)
    cx, by = w / 2, h - 6
    for k, (dx, tw, sp) in enumerate(((-58, 5, 1.05), (60, 5, 1.05), (-38, 6, 1.1), (36, 6, 1.1), (-19, 10, 1.6), (18, 10, 1.6), (0, 22, 1))):
        b = by - abs(dx) * .12
        m = s.poly((cx + dx - tw / 2, h * .42), (cx + dx + tw / 2, h * .42), (cx + dx * sp + tw * .5, by - 14),
                   (cx + dx * sp * 1.12 + tw, b), (cx + dx * sp * 1.12 - tw, b), (cx + dx * sp - tw * .5, by - 14))
        g = fbm(w, h, (3, 22), seed + k, 2) - .5
        s.fill(m, 'wood', 0.42 - dx / 300 + g * 0.55 - np.clip((h * .62 - s.yy) / 60, 0, .4))
        s.ink(m, (16, 12, 18), .85)
    s.moss(s.a > 0, 0.45, 2)
    s.foliage(canopy_blobs(s.rs, cx, h * .33, w * .46, h * .30, 34, 22), 'leaf', dens=.066, gain=1.12)
    for i in range(16):
        s.vine(s.rs.uniform(w * .12, w * .88), h * .5 + s.rs.uniform(-6, 12), s.rs.uniform(14, 46), i, 'leaf', sway=.3)
    s.outline((7, 13, 18))
    return s


# ---------------------------------------------------------------- materials
def mat(size, name, t, seed=3):
    s = Art(size, size, seed)
    s.fill(np.ones((size, size), bool), name, t, dither=0.9)
    return s


def m_grass(size=256, name='grass', base=0.5, seed=5, blades=5200):
    n1 = fbm(size, size, 34, seed, 3, True) - .5
    n2 = fbm(size, size, 5, seed + 9, 2, True) - .5
    s = mat(size, name, base + n1 * 0.55 + n2 * 0.34)
    rs = random.Random(seed)
    ramp = R[name]
    L = len(ramp)
    field = base + n1 * 0.6
    for _ in range(blades):
        x, y = rs.randrange(size), rs.randrange(size)
        i = int((field[y, x] + rs.uniform(-.14, .24)) * L)
        i = max(0, min(L - 1, i))
        ln, lean = rs.choice((1, 2, 2, 3)), rs.choice((-1, 0, 0, 1))
        for j in range(ln):
            s.c[(y - j) % size, (x + (lean if j == ln - 1 else 0)) % size] = ramp[i]
        s.c[(y + 1) % size, x] = ramp[max(0, i - 2)]
    return s


def m_dirt(size=256, seed=21):
    n1 = fbm(size, size, 46, seed, 3, True) - .5
    n2 = fbm(size, size, (14, 5), seed + 3, 3, True) - .5
    s = mat(size, 'dirt', 0.60 + n1 * 0.30 + n2 * 0.26)
    rs = random.Random(seed)
    ramp = R['dirt']
    for _ in range(300):  # short scuffs & hairline cracks, flatter than tall
        x, y, ln = rs.randrange(size), rs.randrange(size), rs.randint(3, 12)
        d = rs.random() < 0.65
        for j in range(ln):
            c = ramp[(2 if rs.random() < .4 else 3) if d else 7]
            s.c[int(y + math.sin(j * 0.6 + x) * 0.9) % size, (x + j) % size] = c
    for _ in range(150):  # pebbles
        x, y = rs.randrange(size), rs.randrange(size)
        for dx, dy, i in ((0, 0, 7), (1, 0, 8), (0, 1, 4), (1, 1, 3), (2, 1, 2), (1, 2, 1)):
            if rs.random() < .92:
                s.c[(y + dy) % size, (x + dx) % size] = ramp[i]
    return s


def voronoi(size, cells, seed, squash=1.0, jitter=0.8):
    rs = np.random.RandomState(seed)
    gy = round(cells * squash / 2) * 2
    pts = [((i + .5 + (rs.rand() - .5) * jitter + .5 * (j % 2)) * size / cells, (j + .5 + (rs.rand() - .5) * jitter) * size / gy)
           for j in range(gy) for i in range(cells)]
    yy, xx = np.mgrid[0:size, 0:size].astype(float)
    d1, d2, idx = np.full((size, size), 1e9), np.full((size, size), 1e9), np.zeros((size, size), int)
    oy, ox = np.zeros((size, size)), np.zeros((size, size))
    for k, (px, py) in enumerate(pts):
        dx = (xx - px + size / 2) % size - size / 2
        dy = ((yy - py + size / 2) % size - size / 2) * squash
        d = np.hypot(dx, dy)
        c = d < d1
        d2 = np.where(c, d1, np.minimum(d2, d))
        ox, oy = np.where(c, dx, ox), np.where(c, dy, oy)
        idx, d1 = np.where(c, k, idx), np.where(c, d, d1)
    return d2 - d1, idx, ox, oy


def m_flag(size=256, seed=31, cells=9, squash=1.5, base=0.6, name='stone', moss=0.42, jitter=0.8):
    """Worn crazy-paving flagstones; joints are dark and partly overgrown."""
    g, idx, ox, oy = voronoi(size, cells, seed, squash, jitter)
    tone = np.random.RandomState(seed).uniform(-.09, .09, 4000)[idx]
    w = fbm(size, size, 6, seed + 4, 2, True) - .5
    big = fbm(size, size, 60, seed + 5, 2, True) - .5
    g = g + w * 2.2
    lit = np.clip((-ox * 0.4 - oy) / 26, -.12, .12)
    t = base + tone + w * 0.3 + big * 0.2 + lit
    t = np.where(g < 3.2, t - 0.10 + np.where(oy < 0, 0.18, -0.06), t)
    t = np.where(g < 1.5, 0.20 + w * 0.2, t)
    s = mat(size, name, t)
    mz = fbm(size, size, 22, seed + 8, 3, True) + np.where(g < 2.6, 0.16, 0)
    mm = mz > 1 - moss
    s.fill(mm, 'grass', 0.36 + w * 0.9 + np.minimum(.12, (mz - (1 - moss)) * .8))
    return s


def m_plaza(size=256, seed=37, moss=0.36):
    """Seamless coursed paving slabs for temple floors."""
    rs = random.Random(seed)
    t, joint = np.zeros((size, size)), np.zeros((size, size), bool)
    ys = [0, 30, 56, 88, 116, 144, 176, 202, 232, 256]
    for y0, y1 in zip(ys, ys[1:]):
        x, off = 0, rs.randrange(size)
        while x < size:
            bw = min(size - x, rs.randint(26, 52))
            bw = size - x if size - x - bw < 22 else bw
            cols = (np.arange(x, x + bw) + off) % size
            t[y0:y1, cols] = rs.uniform(-.08, .08)
            t[y0:y0 + 1, cols] += .14
            t[y1 - 3:y1 - 1, cols] -= .06
            t[y0:y1, cols[0]] += .08
            joint[y1 - 1, cols] = True
            joint[y0:y1, cols[-1]] = True
            if rs.random() < .45:
                cx, cy = rs.randint(4, bw - 4), y0 + 1
                for _ in range(rs.randint(6, y1 - y0)):
                    t[min(cy, y1 - 1), cols[min(bw - 1, max(0, cx))]] -= .24
                    cy, cx = cy + 1, cx + rs.choice((-1, 0, 0, 1))
            x += bw
    w = fbm(size, size, 6, seed + 4, 2, True) - .5
    big = fbm(size, size, 60, seed + 5, 2, True) - .5
    s = mat(size, 'stone', np.where(joint, .24, .60 + t + w * .28 + big * .22))
    near = joint | np.roll(joint, 1, 0) | np.roll(joint, 1, 1) | np.roll(joint, -1, 0)
    mz = fbm(size, size, 26, seed + 8, 3, True) + np.where(near, .14, 0)
    s.fill(mz > 1 - moss, 'grass', 0.36 + w * 0.9)
    return s


def m_forest(size=256):
    s = m_grass(size, 'teal', 0.30, 61, 2600)
    rs = random.Random(9)
    for _ in range(900):  # leaf litter
        x, y, i = rs.randrange(size), rs.randrange(size), rs.choice((2, 3, 3, 4, 5))
        lf = LEAVES[rs.randrange(7)]
        for dy, c in ((1, max(0, i - 2)), (0, i)):
            for j in range(lf.shape[0]):
                for k in range(lf.shape[1]):
                    if lf[j, k]:
                        s.c[(y + j + dy) % size, (x + k) % size] = R['teal'][c]
    return s


def m_water(size=128, seed=71):
    a = fbm(size, size, (26, 9), seed, 3, True)
    b = fbm(size, size, (12, 4), seed + 5, 2, True)
    s = mat(size, 'water', 0.36 + (a - .5) * 0.5)
    v = np.abs(a - 0.5) + np.abs(b - .5) * 0.5
    s.fill(v < 0.035, 'water', 0.70)
    s.fill(v < 0.012, 'water', 0.93)
    return s


def m_fall(w=64, h=96, seed=81):
    n = fbm(w, h, (3, 48), seed, 1, True)
    f = fbm(w, h, (2, 16), seed + 4, 1, True)
    s = Art(w, h, seed)
    s.fill(np.ones((h, w), bool), 'water', 0.52 + (n - .5) * 0.9 + (f - .5) * 0.5)
    return s


def build():
    S = {}
    S['tree_a'] = tree(132, 150, 11, 'leaf')
    S['tree_b'] = tree(118, 138, 12, 'leaf', n=14, size=17, gain=0.92)
    S['tree_c'] = tree(146, 156, 13, 'teal', n=18, size=20, gain=1.0)
    S['tree_d'] = tree(120, 140, 14, 'teal', n=14, size=18, gain=0.9)
    S['tree_e'] = tree(108, 124, 15, 'lime', n=13, size=16, gain=0.95)
    S['banyan'] = banyan(236, 224, 16)
    S['bush_a'] = bush(58, 44, 21, 'leaf')
    S['bush_b'] = bush(76, 54, 22, 'leaf', 9, 14)
    S['bush_c'] = bush(50, 38, 23, 'lime', 5, 11)
    S['bush_d'] = bush(84, 58, 24, 'lime', 10, 14)
    S['bush_e'] = bush(64, 48, 25, 'teal', 7, 13)
    S['bush_f'] = bush(60, 46, 26, 'leaf', 7, 12, 'pink')
    S['fern_a'] = fern(52, 38, 31, 'leaf', 11)
    S['fern_b'] = fern(40, 30, 32, 'lime', 9)
    S['fern_c'] = fern(62, 46, 33, 'teal', 13)
    for i, k in enumerate(FL):
        S['flowers_' + k] = flower_clump(34, 24, 40 + i, k)
    S['rock_a'] = rock(34, 26, 51)
    S['rock_b'] = rock(22, 17, 52)
    S['rock_c'] = rock(48, 38, 53)
    for i in range(3):
        S['tuft_%d' % i] = tufts(16, 11, 60 + i, ('lime', 'grass', 'lime')[i])
    M = dict(grass=m_grass(), dirt=m_dirt(), flag=m_flag(), plaza=m_plaza(),
             forest=m_forest(), cobble=m_flag(256, 43, 14, 1.4, .5, 'cool', .46), water=m_water(), fall=m_fall())
    return S, M
