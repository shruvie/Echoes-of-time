// Shape-based terrain description for the Lost Sun Temple.
// Every field is a signed distance in world pixels (negative = inside), so the
// painted ground, colliders, tree placement and minimap always agree.

const ellipse = (cx, cy, rx, ry) => (x, y) =>
  (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);

const box = (x0, y0, x1, y1) => (x, y) => {
  const dx = Math.max(x0 - x, x - x1);
  const dy = Math.max(y0 - y, y - y1);
  return dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
};

const path = (r, ...pts) => (x, y) => {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const vx = bx - ax;
    const vy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
    best = Math.min(best, Math.hypot(x - ax - vx * t, y - ay - vy * t));
  }
  return best - r;
};

const union = (...fs) => (x, y) => {
  let d = Infinity;
  for (const f of fs) d = Math.min(d, f(x, y));
  return d;
};

export const DOOR = { x: 1150, y: 900, halfWidth: 25 };
export const KUND_TANK = { x0: 1880, y0: 464, x1: 2040, y1: 560 };
export const BRIDGE = { x: 1640, x0: 1564, x1: 1716, y0: 1056, y1: 1104 };
/** Walkable floor of the inner sanctum. */
export const SANCTUM = { x0: 1025, y0: 650, x1: 1275, y1: 900 };

const ROUTES = {
  toBridge: [[1480, 1080], [1640, 1080], [1830, 1070]],
  toKund: [[1990, 960], [1960, 800], [1965, 660]],
  north: [[1760, 450], [1600, 372], [1380, 350], [1150, 362], [900, 350], [660, 420]],
  toMandapa: [[480, 590], [455, 760], [500, 930]],
  toCamp: [[700, 1130], [860, 1150]],
  south: [[1195, 1200], [1180, 1330], [1200, 1450]]
};

/** Everything the player may walk through (grass, paths and paved areas). */
export const openArea = union(
  ellipse(1190, 1070, 430, 190),
  box(1030, 890, 1330, 1000),
  ellipse(1385, 1215, 190, 78),
  ellipse(1980, 1080, 270, 190),
  ellipse(1960, 505, 285, 190),
  ellipse(500, 470, 235, 165),
  ellipse(510, 1080, 260, 190),
  ellipse(1195, 1480, 150, 80),
  path(50, ...ROUTES.toBridge),
  path(50, ...ROUTES.toKund),
  path(48, ...ROUTES.north),
  path(46, ...ROUTES.toMandapa),
  path(50, ...ROUTES.toCamp),
  path(52, ...ROUTES.south)
);

const dirt = union(
  ellipse(1205, 1080, 335, 132),
  ellipse(930, 1120, 170, 84),
  ellipse(1960, 1110, 165, 80),
  ellipse(1195, 1480, 100, 46),
  path(24, ...ROUTES.toBridge),
  path(23, ...ROUTES.toKund),
  path(20, ...ROUTES.north),
  path(20, ...ROUTES.toMandapa),
  path(26, ...ROUTES.toCamp),
  path(28, ...ROUTES.south)
);

const flagstone = union(
  path(46, [1150, 950], [1172, 1060]),
  ellipse(1010, 1185, 66, 22),
  ellipse(1400, 1050, 120, 16),
  ellipse(1960, 505, 190, 124),
  ellipse(500, 470, 160, 106),
  path(26, [1195, 1400], [1195, 1520]),
  path(18, [1150, 362], [1150, 420])
);

const plaza = union(
  ellipse(510, 1075, 190, 124),
  box(1845, 430, 2075, 594),
  box(420, 392, 580, 500)
);

const stream = path(39, [1641, 800], [1641, 1120], [1652, 1260], [1690, 1420], [1702, 1600], [1740, 1760]);
const tank = box(KUND_TANK.x0, KUND_TANK.y0, KUND_TANK.x1, KUND_TANK.y1);
const streamVisible = (x, y) => Math.max(stream(x, y), 884 - y);
export const water = union(streamVisible, tank);

export const FIELDS = { openArea, dirt, flagstone, plaza, water, tank };

/** Coarse classification used by the minimap and by ambience. */
export function getTerrainKind(x, y) {
  if (x > SANCTUM.x0 && x < SANCTUM.x1 && y > SANCTUM.y0 && y < SANCTUM.y1) return 'chamber';
  if (x > BRIDGE.x0 && x < BRIDGE.x1 && y > BRIDGE.y0 - 8 && y < BRIDGE.y1) return 'bridge';
  if (water(x, y) < 0) return 'water';
  if (openArea(x, y) > 8) return 'forest';
  if (plaza(x, y) < 0) return 'plaza';
  if (flagstone(x, y) < 0) return 'flag';
  if (dirt(x, y) < 0) return 'dirt';
  return 'grass';
}

/** Terrain-level walkability (props add their own colliders on top). */
export function isTerrainBlocked(x, y) {
  const inSanctum = x > SANCTUM.x0 && x < SANCTUM.x1 && y > SANCTUM.y0 && y <= DOOR.y;
  if (inSanctum) return false;
  if (y > BRIDGE.y0 && y < BRIDGE.y1 && x > BRIDGE.x0 - 12 && x < BRIDGE.x1 + 12) return false;
  return openArea(x, y) > 12 || water(x, y) < 5;
}

/** Seeded PRNG so the forest is identical on every load. */
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
