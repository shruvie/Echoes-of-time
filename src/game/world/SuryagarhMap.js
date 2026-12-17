import Phaser from 'phaser';
import { WORLD_CONFIG } from '../data/locations.js';
import { BRIDGE, DOOR, KUND_TANK, SANCTUM, getTerrainKind, isTerrainBlocked, mulberry, openArea, water } from './terrain.js';
import { CHUNK_H, CHUNK_W, composeGround, composeLight } from './GroundComposer.js';

// ---------------------------------------------------------------- draw order
export const DEPTH = {
  water: -20,
  ground: -10,
  flat: 1,
  sorted: 10, // + foot y
  interiorShade: 2490,
  interior: 2500,
  interiorSorted: 2600, // + foot y
  light: 5000,
  glow: 5100,
  mist: 5200,
  particles: 5300
};

/** Everything that stands on the ground sorts by the y of its base line. */
export const depthFor = (footY, inside = false) => (inside ? DEPTH.interiorSorted : DEPTH.sorted) + footY;

export function isInsideSanctum(x, y) {
  return x > SANCTUM.x0 - 10 && x < SANCTUM.x1 + 10 && y > SANCTUM.y0 - 30 && y < DOOR.y - 4;
}

// ------------------------------------------------------------------- layout
// [frame, x, baseY, { flip, body: [w, h, dx?, dy?], shadow: [w, h] | false }]
const PROPS = [
  // Ruined outer walls either side of the temple
  ['wall_a', 1402, 898, { body: [146, 26] }],
  ['wall_b', 1535, 914, { body: [120, 22, -20] }],
  ['wall_a', 806, 908, { flip: true, body: [146, 26] }],
  ['wall_c', 700, 962, { flip: true, body: [104, 20] }],
  ['banner_rack', 1442, 946, { body: [72, 12] }],
  ['brazier', 1056, 938, { body: [44, 20] }],
  ['brazier', 1246, 938, { body: [44, 20] }],
  // Courtyard monuments
  ['pedestal', 1322, 986, { body: [62, 24] }],
  ['pedestal', 1406, 1002, { body: [62, 24] }],
  ['pedestal', 1488, 1022, { body: [62, 24] }],
  ['pillar_tall', 1556, 1012, { body: [54, 22] }],
  ['blocks_2', 1040, 1010, { body: [76, 26] }],
  ['blocks_1', 1556, 1166, { body: [40, 22] }],
  ['blocks_0', 1088, 1262, { body: [58, 24] }],
  ['pillar_stump', 1282, 1254, { body: [52, 20] }],
  // Expedition camp
  ['tent', 862, 1052, { body: [140, 40, 0, -6] }],
  ['chair', 800, 1092, { body: [30, 14] }],
  ['barrel', 766, 1098, { body: [24, 14] }],
  ['crates_0', 722, 1084, { body: [68, 24] }],
  ['crates_2', 988, 1056, { body: [60, 20] }],
  ['lantern_post', 956, 1060, { body: [10, 10, 12] }],
  ['table', 990, 1136, { body: [106, 26] }],
  ['crates_1', 906, 1148, { body: [42, 20] }],
  ['cauldron', 1106, 1192, { body: [66, 20] }],
  // Excavation trench
  ['fence_3', 1322, 1120, { body: [150, 8] }],
  ['fence_2', 1448, 1126, { body: [82, 8] }],
  ['post', 1246, 1186, { body: [10, 8] }],
  ['post', 1516, 1190, { body: [10, 8] }],
  ['crates_1', 1412, 1252, { body: [42, 20] }],
  // Bridge rails
  ['fence_bridge', BRIDGE.x, 1054, { body: [152, 8], shadow: false }],
  ['fence_bridge', BRIDGE.x, 1114, { body: [152, 8], shadow: false }],
  // Southern gateway
  ['torana', 1196, 1452, { body: [42, 16, -72], body2: [44, 16, 72] }],
  ['blocks_1', 1090, 1508, { body: [40, 22] }],
  ['wall_d', 1298, 1536, { body: [78, 20] }],
  // Central mandapa: a roofless pillared hall
  ['pillar_tall', 352, 1010, { body: [52, 20] }],
  ['pillar_broken', 448, 972, { body: [52, 20] }],
  ['pillar_tall', 578, 972, { body: [52, 20] }],
  ['pillar_tall', 668, 1014, { body: [52, 20] }],
  ['pillar_stump', 352, 1150, { body: [52, 20] }],
  ['pillar_broken', 452, 1200, { body: [52, 20] }],
  ['pillar_tall', 580, 1204, { body: [52, 20] }],
  ['pillar_stump', 666, 1168, { body: [52, 20] }],
  ['pedestal', 512, 1082, { body: [62, 24] }],
  ['shrine', 400, 932, { body: [88, 26] }],
  ['wall_c', 600, 922, { body: [104, 20] }],
  ['blocks_0', 322, 1086, { body: [58, 24] }],
  // Northern inscription terrace
  ['brazier', 420, 432, { body: [44, 20] }],
  ['brazier', 580, 432, { body: [44, 20] }],
  ['wall_b', 400, 372, { flip: true, body: [160, 22] }],
  ['wall_c', 596, 368, { body: [104, 20] }],
  ['pillar_broken', 340, 486, { body: [52, 20] }],
  ['pillar_stump', 664, 512, { body: [52, 20] }],
  ['blocks_2', 392, 580, { body: [76, 26] }],
  ['shrine', 306, 428, { body: [88, 26] }],
  // Surya Kund
  ['pillar_tall', 1826, 448, { body: [52, 20] }],
  ['pillar_broken', 2096, 448, { body: [52, 20] }],
  ['pillar_stump', 1826, 620, { body: [52, 20] }],
  ['pillar_tall', 2096, 626, { body: [52, 20] }],
  ['shrine', 2160, 520, { body: [88, 26] }],
  ['blocks_0', 1772, 540, { body: [58, 24] }],
  // Sacred banyan grove
  ['banyan', 1940, 1046, { body: [132, 26, 0, -8], shadow: [210, 60] }],
  ['pedestal', 2076, 1086, { body: [62, 24] }],
  ['wall_c', 2146, 968, { body: [104, 20] }],
  ['blocks_2', 1846, 1200, { body: [76, 26] }],
  ['blocks_1', 2150, 1170, { body: [40, 22] }],
  // Waypoints along the northern path
  ['pillar_broken', 1010, 330, { body: [52, 20] }],
  ['pillar_stump', 1290, 326, { body: [52, 20] }],
  ['blocks_1', 1486, 340, { body: [40, 22] }],
  ['blocks_0', 800, 332, { body: [58, 24] }]
];

// Soft greenery placed by hand where composition matters (no colliders)
const GREENERY = [
  ['bush_b', 1020, 948], ['fern_a', 1004, 966], ['flowers_white', 1024, 972], ['bush_a', 1288, 920], ['flowers_pink', 1284, 944],
  ['fern_b', 1214, 966], ['flowers_violet', 1092, 958], ['bush_d', 1082, 1010], ['fern_a', 1104, 1022], ['bush_c', 1366, 944],
  ['bush_f', 1580, 944], ['flowers_pink', 1590, 1030], ['fern_c', 1534, 1030], ['bush_a', 1596, 996], ['flowers_gold', 1364, 1006],
  ['fern_b', 1448, 1028], ['bush_c', 770, 946], ['fern_c', 756, 1004], ['flowers_violet', 734, 1106], ['flowers_white', 770, 1116],
  ['bush_d', 1556, 1262], ['bush_b', 1604, 1240], ['fern_a', 1140, 1266], ['bush_a', 1046, 1274], ['flowers_red', 1320, 1262],
  ['fern_c', 1148, 1218], ['bush_b', 930, 1252], ['bush_d', 850, 1240], ['fern_a', 1560, 1130],
  ['fern_a', 1722, 1040], ['flowers_pink', 1736, 1120], ['bush_c', 1724, 1146], ['fern_c', 1806, 1030], ['flowers_gold', 2032, 1096],
  ['flowers_white', 1880, 1072], ['fern_b', 2112, 1092], ['flowers_pink', 1870, 606], ['fern_a', 2058, 612], ['flowers_violet', 2112, 560],
  ['fern_b', 1800, 470], ['flowers_white', 540, 436], ['fern_a', 462, 440], ['flowers_red', 620, 522], ['fern_c', 360, 500],
  ['flowers_gold', 470, 1088], ['fern_b', 556, 1090], ['bush_a', 400, 1206], ['flowers_violet', 626, 1010], ['fern_a', 1254, 1466],
  ['flowers_white', 1140, 1462], ['bush_c', 1066, 1480]
];

const HERO = [
  ['rock_c', 1216, 1272], ['rock_a', 1270, 1232], ['rock_b', 1178, 1000], ['rock_a', 1588, 1150], ['rock_b', 966, 1196], ['rock_a', 712, 1180],
  ['rock_c', 1790, 1150], ['rock_a', 2040, 660], ['rock_b', 560, 560], ['rock_a', 1100, 372], ['rock_b', 1440, 388]
];

const FIRES = [
  // x, base y of the flame, frame set, glow scale
  [1056, 879, 'flame', 1.15], [1246, 879, 'flame', 1.15], [420, 373, 'flame', 1.1], [580, 373, 'flame', 1.1], [1106, 1196, 'flame_big', 1.35]
];
const LAMPS = [[940, 1010, 0.8], [1035, 1086, 0.7]];

const FOREST_TREES = ['tree_a', 'tree_c', 'tree_b', 'tree_d', 'tree_c', 'tree_a', 'tree_d', 'tree_e'];
const UNDERGROWTH = ['bush_a', 'bush_e', 'bush_b', 'fern_c', 'bush_e', 'fern_a', 'bush_c', 'bush_d', 'bush_f'];

let forestCache = null;

/** Deterministic forest + ground clutter derived from the terrain fields. */
function growForest() {
  if (forestCache) return forestCache;
  const rnd = mulberry(1924);
  const { width, height } = WORLD_CONFIG;
  const objects = [];
  const baked = [];
  const temple = (x, y) => x > 930 && x < 1372 && y > 420 && y < 915;
  const cliff = (x, y) => x > 1500 && x < 1780 && y > 742 && y < 930;

  for (let gy = -10; gy < height + 130; gy += 40) {
    for (let gx = -20; gx < width + 60; gx += 64) {
      const x = gx + (rnd() - 0.5) * 44 + ((gy / 40) % 2) * 32;
      const y = gy + (rnd() - 0.5) * 28;
      const frame = FOREST_TREES[Math.floor(rnd() * FOREST_TREES.length)];
      const flip = rnd() > 0.5;
      const f = openArea(x, y);
      const canopyClear = Math.min(openArea(x, y - 70), openArea(x - 42, y - 52), openArea(x + 42, y - 52));
      if (f < 26 || canopyClear < 4 || water(x, y) < 34 || water(x, y - 60) < 12) continue;
      if (temple(x, y) || cliff(x, y)) continue;
      // Trees far from anywhere walkable never overlap the player: bake them
      const deep = Math.min(f, openArea(x, y - 150)) > 175 && !(x > 900 && x < 1400 && y > 380 && y < 1000);
      (deep ? baked : objects).push([frame, x, y, flip]);
    }
  }

  for (let gy = 10; gy < height + 30; gy += 25) {
    for (let gx = 0; gx < width + 20; gx += 36) {
      const x = gx + (rnd() - 0.5) * 30;
      const y = gy + (rnd() - 0.5) * 18;
      const pick = UNDERGROWTH[Math.floor(rnd() * UNDERGROWTH.length)];
      const flip = rnd() > 0.5;
      const f = openArea(x, y);
      const w = water(x, y);
      const onBridge = y > BRIDGE.y0 - 26 && y < BRIDGE.y1 + 34 && x > BRIDGE.x0 - 40 && x < BRIDGE.x1 + 40;
      if (temple(x, y) || cliff(x, y) || onBridge || w < 8) continue;
      const bank = w < 26 && y > 930 && f > -8;
      if ((f > 13 && f < 66) || bank) objects.push([pick, x, y, flip]);
    }
  }

  // Ground clutter: grass tufts, pebbles and wildflowers
  for (let i = 0; i < 5200; i++) {
    const x = rnd() * width;
    const y = rnd() * height;
    const roll = rnd();
    const kind = getTerrainKind(x, y);
    if (kind === 'grass') {
      if (roll < 0.8) baked.push([`tuft_${Math.floor(rnd() * 3)}`, x, y, rnd() > 0.5]);
      else if (roll < 0.83) baked.push([['flowers_white', 'flowers_gold', 'flowers_pink', 'flowers_violet'][Math.floor(rnd() * 4)], x, y, rnd() > 0.5]);
      else if (roll < 0.87) baked.push(['rock_b', x, y, rnd() > 0.5]);
    } else if (kind === 'dirt' && roll < 0.07) {
      baked.push([roll < 0.02 ? 'rock_b' : 'tuft_1', x, y, false]);
    } else if ((kind === 'flag' || kind === 'plaza') && roll < 0.16) {
      baked.push([`tuft_${Math.floor(rnd() * 3)}`, x, y, false]);
    }
  }
  baked.sort((a, b) => a[2] - b[2]);
  forestCache = { objects, baked };
  return forestCache;
}

// ---------------------------------------------------------------- animations
export function registerWorldAnimations(scene) {
  const add = (key, prefix, count, frameRate) => {
    if (scene.anims.exists(key)) return;
    scene.anims.create({
      key,
      frames: Array.from({ length: count }, (_, i) => ({ key: 'temple', frame: `${prefix}_${i}` })),
      frameRate,
      repeat: -1
    });
  };
  add('flame', 'flame', 6, 10);
  add('flame_big', 'flame_big', 6, 10);
  add('banner', 'banner', 6, 5);
  add('banner_s', 'banner_s', 6, 5);
  add('ripple', 'ripple', 4, 4);
  add('foam', 'foam', 4, 7);
}

// -------------------------------------------------------------------- world
export function buildSuryagarhWorld(scene, puzzleSolved) {
  const { width, height, tileSize } = WORLD_CONFIG;
  registerWorldAnimations(scene);
  const solidGroup = scene.physics.add.staticGroup();
  const forest = growForest();

  const addSolid = (x, y, w, h) => {
    const zone = scene.add.zone(x, y, w, h);
    scene.physics.add.existing(zone, true);
    solidGroup.add(zone);
    return zone;
  };
  const add = (frame, x, y, flip = false) =>
    scene.add.image(Math.round(x), Math.round(y), 'temple', frame).setOrigin(0.5, 1).setFlipX(flip).setDepth(depthFor(y));

  // --- ground -------------------------------------------------------------
  const shadows = [];
  for (const [frame, x, y, opt] of PROPS) {
    if (opt.shadow === false) continue;
    const fw = scene.textures.getFrame('temple', frame).width;
    const [sw, sh] = opt.shadow || [fw * 1.22, Math.max(16, Math.min(44, fw * 0.32))];
    shadows.push([x + 4, y - 4, sw, sh]);
  }
  shadows.push([DOOR.x, 912, 430, 60], [945, 934, 150, 40], [1640, 912, 260, 40], [1960, 438, 120, 30], [500, 440, 90, 26]);
  for (const [, x, y] of forest.objects) shadows.push([x, y - 4, 84, 26]);

  composeGround(scene, shadows, forest.baked);
  for (let cy = 0; cy * CHUNK_H < height; cy++) {
    for (let cx = 0; cx * CHUNK_W < width; cx++) {
      scene.add.image(cx * CHUNK_W, cy * CHUNK_H, `ground_${cx}_${cy}`).setOrigin(0).setDepth(DEPTH.ground);
    }
  }

  // --- water --------------------------------------------------------------
  const streamWater = scene.add.tileSprite(1560, 880, 260, height - 880, 'water').setOrigin(0).setDepth(DEPTH.water);
  const tankWater = scene.add
    .tileSprite(KUND_TANK.x0 - 8, KUND_TANK.y0 - 8, KUND_TANK.x1 - KUND_TANK.x0 + 16, KUND_TANK.y1 - KUND_TANK.y0 + 16, 'water')
    .setOrigin(0)
    .setDepth(DEPTH.water);
  const fallWater = scene.add.tileSprite(1603, 742, 76, 166, 'waterfall').setOrigin(0).setDepth(depthFor(890));
  const add2 = (key, x, y, depth) => scene.add.sprite(x, y, 'temple', `${key}_0`).play({ key, startFrame: Math.floor(x + y) % 4 }).setDepth(depth);
  add2('foam', 1641, 908, depthFor(902));
  add2('foam', 1636, 916, DEPTH.flat).setAlpha(0.6);
  [[1640, 980], [1634, 1030], [1650, 1160], [1672, 1300], [1700, 1480], [1920, 510], [1996, 528]].forEach(([x, y]) => add2('ripple', x, y, DEPTH.flat).setAlpha(0.7));

  const cliff = add('cliff', 1641, 906);
  addSolid(1641, 880, 220, 44);
  add('bush_b', 1608, 762).setDepth(cliff.depth + 1);
  add('bush_d', 1672, 758).setDepth(cliff.depth + 1);

  const flow = (time) => {
    streamWater.tilePositionY = -Math.floor(time * 0.03);
    streamWater.tilePositionX = Math.round(Math.sin(time * 0.0006) * 3);
    tankWater.tilePositionX = Math.floor(time * 0.006);
    fallWater.tilePositionY = -Math.floor(time * 0.14);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, flow);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.UPDATE, flow));

  const bridge = scene.add.image(BRIDGE.x, 1042, 'temple', 'bridge').setOrigin(0.5, 0).setDepth(DEPTH.flat + 1);

  // --- excavation trench (flat: you look down into it) ----------------------
  scene.add.image(1380, 1230, 'temple', 'pit').setOrigin(0.5, 1).setDepth(DEPTH.flat);
  addSolid(1380, 1174, 226, 52);
  addSolid(1384, 1140, 160, 24);

  // --- props, greenery, forest ----------------------------------------------
  for (const [frame, x, y, opt] of PROPS) {
    add(frame, x, y, opt.flip);
    for (const b of [opt.body, opt.body2]) {
      if (b) addSolid(x + (b[2] || 0), y - b[1] / 2 - 2 + (b[3] || 0), b[0], b[1]);
    }
  }
  const sway = [];
  for (const [frame, x, y] of GREENERY) sway.push(add(frame, x, y));
  for (const [frame, x, y] of HERO) add(frame, x, y);
  for (const [frame, x, y, flip] of forest.objects) add(frame, x, y, flip);
  sway.forEach((s, i) => {
    scene.tweens.add({ targets: s, scaleX: s.scaleX * 1.035, scaleY: 0.985, duration: 1700 + (i % 6) * 260, delay: (i % 9) * 170, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  });

  // Rack banner hangs from its crossbar
  scene.add.sprite(1442, 924, 'temple', 'banner_s_0').setOrigin(0.5, 1).setDepth(depthFor(947)).play({ key: 'banner_s', startFrame: 2 });

  // --- temple ----------------------------------------------------------------
  scene.add.image(DOOR.x, DOOR.y - 2, 'temple', 'steps').setOrigin(0.5, 0).setDepth(DEPTH.flat);
  const shell = [
    scene.add.image(DOOR.x, 776, 'temple', 'shikhara').setOrigin(0.5, 1).setDepth(depthFor(640)),
    scene.add.image(DOOR.x, DOOR.y, 'temple', 'doorway').setOrigin(0.5, 1).setDepth(DEPTH.flat),
    scene.add.image(DOOR.x, DOOR.y, 'temple', 'facade').setOrigin(0.5, 1).setDepth(depthFor(DOOR.y))
  ];
  for (const [dx, start] of [[-139, 0], [139, 3]]) {
    shell.push(scene.add.sprite(DOOR.x + dx, 738, 'temple', 'banner_0').setOrigin(0.5, 0).setDepth(depthFor(DOOR.y) + 0.5).play({ key: 'banner', startFrame: start }));
  }
  const door = scene.add.image(DOOR.x, DOOR.y, 'temple', 'sealed_door').setOrigin(0.5, 1).setDepth(depthFor(DOOR.y) - 0.5).setVisible(!puzzleSolved);

  // Outer masonry: side walls, back wall and the front wall either side of the door
  const { x0, x1, y0 } = SANCTUM;
  addSolid((985 + x0) / 2, 750, x0 - 985, 300);
  addSolid((x1 + 1315) / 2, 750, 1315 - x1, 300);
  addSolid(DOOR.x, y0 - 14, 330, 40);
  addSolid((972 + DOOR.x - DOOR.halfWidth) / 2, 886, DOOR.x - DOOR.halfWidth - 972, 34);
  addSolid((1328 + DOOR.x + DOOR.halfWidth) / 2, 886, 1328 - DOOR.x - DOOR.halfWidth, 34);

  // Interior, revealed when the player steps through the door
  const shade = scene.add.rectangle(width / 2, height / 2, width + 800, height + 800, 0x05060c).setDepth(DEPTH.interiorShade).setAlpha(0);
  const interior = [
    scene.add.image(DOOR.x, 534, 'temple', 'sanctum').setOrigin(0.5, 0).setDepth(DEPTH.interior),
    scene.add.image(DOOR.x, 762, 'temple', 'pedestal').setOrigin(0.5, 1).setDepth(depthFor(762, true))
  ];
  addSolid(DOOR.x, 750, 62, 24);
  for (const cx of [1044, 1260]) for (const cy of [722, 832]) addSolid(cx, cy, 24, 16);
  for (const [bx, by] of [[1090, 700], [1210, 700]]) {
    interior.push(scene.add.image(bx, by, 'temple', 'brazier').setOrigin(0.5, 1).setDepth(depthFor(by, true)));
    interior.push(scene.add.sprite(bx, by - 60, 'temple', 'flame_0').setOrigin(0.5, 1).setDepth(depthFor(by, true) + 1).play({ key: 'flame', startFrame: bx % 6 }));
    interior.push(scene.add.image(bx, by - 70, 'temple', 'glow_warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow));
    addSolid(bx, by - 12, 44, 20);
  }
  interior.forEach((o) => o.setAlpha(0));

  const doorCollider = addSolid(DOOR.x, DOOR.y - 14, DOOR.halfWidth * 2, 26);
  if (puzzleSolved) doorCollider.body.enable = false;

  // --- fire & light ------------------------------------------------------------
  const glow = (x, y, scale, alpha = 0.55) => {
    const g = scene.add.image(x, y, 'temple', 'glow_warm').setBlendMode(Phaser.BlendModes.ADD).setScale(scale).setAlpha(alpha).setDepth(DEPTH.glow);
    scene.tweens.add({ targets: g, alpha: alpha * 0.72, scale: scale * 0.94, duration: 190 + ((x * 7 + y) % 120), yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return g;
  };
  scene.add.image(1106, 1204, 'temple', 'firepit').setOrigin(0.5, 1).setDepth(DEPTH.flat + 1);
  for (const [x, y, key, scale] of FIRES) {
    const footY = key === 'flame' ? y + 60 : y - 6;
    scene.add.sprite(x, y, 'temple', `${key}_0`).setOrigin(0.5, 1).setDepth(depthFor(footY)).play({ key, startFrame: x % 6 });
    glow(x, y - 14, scale);
  }
  for (const [x, y, s] of LAMPS) glow(x, y, s, 0.42);

  // Campfire smoke
  scene.add
    .particles(1106, 1120, 'temple', {
      frame: 'glow_soft', tint: 0x9aa4a0, lifespan: 2600, frequency: 260, speedY: { min: -26, max: -14 }, speedX: { min: -4, max: 9 },
      scale: { start: 0.5, end: 2.2 }, alpha: { start: 0.2, end: 0 }
    })
    .setDepth(DEPTH.mist);

  composeLight(scene, [
    ...FIRES.map(([x, y, , s]) => [x, y + 20, 165 * s]), ...LAMPS.map(([x, y]) => [x, y, 110]),
    [1320, 930, 90], [945, 880, 120], [1160, 1060, 330], [1960, 500, 200], [1980, 1110, 190], [510, 1080, 220], [500, 470, 180]
  ]);
  scene.add.image(0, 0, 'light_map').setOrigin(0).setDisplaySize(width, height).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(DEPTH.light);

  // Slanting sunbeams through the canopy + low forest mist
  const beams = scene.add.graphics().setDepth(DEPTH.mist).setBlendMode(Phaser.BlendModes.ADD);
  [[1330, 800, 60], [1430, 790, 34], [880, 840, 46], [1990, 860, 60], [2040, 340, 46], [520, 860, 52], [560, 300, 46]].forEach(([bx, by, bw]) => {
    beams.fillGradientStyle(0xffe2a0, 0xffe2a0, 0xffe2a0, 0xffe2a0, 0.07, 0.07, 0, 0);
    beams.fillTriangle(bx, by, bx + bw, by, bx - 150, by + 330);
    beams.fillTriangle(bx + bw, by, bx - 150 + bw * 2.2, by + 330, bx - 150, by + 330);
  });
  scene.tweens.add({ targets: beams, alpha: 0.55, duration: 4200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  [[1640, 930], [700, 820], [1420, 760], [2150, 800], [260, 900], [820, 420], [1500, 420], [1180, 1560]].forEach(([x, y], i) => {
    const m = scene.add.image(x, y, 'temple', 'mist').setScale(1.5, 1.2).setAlpha(0.22).setDepth(DEPTH.mist);
    scene.tweens.add({ targets: m, x: x + (i % 2 ? -60 : 60), alpha: 0.08, duration: 5200 + i * 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  });

  // --- terrain collision: merge blocked cells into few static bodies --------------
  const CELL = 24;
  const ncols = width / CELL;
  const nrows = height / CELL;
  let open = new Map();
  for (let r = 0; r < nrows; r++) {
    const runs = new Map();
    for (let c = 0; c < ncols; c++) {
      const blocked = (q) => q < ncols && isTerrainBlocked(q * CELL + 12, r * CELL + 12) && !(q * CELL >= 984 && q * CELL < 1320 && r * CELL >= 600 && r * CELL < 900);
      if (!blocked(c)) continue;
      const start = c;
      while (blocked(c + 1)) c++;
      const key = `${start}:${c}`;
      const prev = open.get(key);
      runs.set(key, prev ? { ...prev, r1: r } : { c0: start, c1: c, r0: r, r1: r });
      open.delete(key);
    }
    for (const q of open.values()) addSolid(((q.c0 + q.c1 + 1) * CELL) / 2, ((q.r0 + q.r1 + 1) * CELL) / 2, (q.c1 - q.c0 + 1) * CELL, (q.r1 - q.r0 + 1) * CELL);
    open = runs;
  }
  for (const q of open.values()) addSolid(((q.c0 + q.c1 + 1) * CELL) / 2, ((q.r0 + q.r1 + 1) * CELL) / 2, (q.c1 - q.c0 + 1) * CELL, (q.r1 - q.r0 + 1) * CELL);

  const terrainGrid = Array.from({ length: Math.ceil(height / tileSize) }, (_, r) =>
    Array.from({ length: Math.ceil(width / tileSize) }, (_, c) => getTerrainKind(c * tileSize + tileSize / 2, r * tileSize + tileSize / 2))
  );

  let inside = null;
  const interiorExtras = [];
  return {
    solidGroup,
    terrainGrid,
    bridgeRef: bridge,
    trees: forest,
    isInside: () => Boolean(inside),

    /** Objects that should only be visible while the sanctum is revealed. */
    attachInterior(...objs) {
      interiorExtras.push(...objs);
      objs.forEach((o) => o.setAlpha(inside ? 1 : 0));
    },

    /** Cross-fades temple shell <-> sanctum as the player passes the threshold. */
    updateInterior(x, y, instant = false) {
      const next = isInsideSanctum(x, y);
      if (next === inside) return inside;
      inside = next;
      const duration = instant ? 0 : 420;
      scene.tweens.add({ targets: shell, alpha: next ? 0 : 1, duration });
      scene.tweens.add({ targets: [...interior, ...interiorExtras], alpha: next ? 1 : 0, duration });
      scene.tweens.add({ targets: shade, alpha: next ? 0.82 : 0, duration });
      return inside;
    },

    unlockChamber() {
      doorCollider.body.enable = false;
      const dust = scene.add.particles(DOOR.x, DOOR.y - 6, 'temple', {
        frame: 'glow_soft', tint: 0xcdb48a, x: { min: -26, max: 26 }, lifespan: 1100, frequency: 40, speedY: { min: -22, max: -6 }, speedX: { min: -18, max: 18 },
        scale: { start: 0.4, end: 1.5 }, alpha: { start: 0.35, end: 0 }
      }).setDepth(DEPTH.mist);
      // The slab grinds down into its slot
      const h = door.height;
      scene.tweens.addCounter({
        from: 0,
        to: h,
        duration: 1800,
        ease: 'Sine.easeInOut',
        onUpdate: (t) => {
          const v = Math.round(t.getValue());
          door.setCrop(0, 0, door.width, h - v);
          door.y = DOOR.y + v;
        },
        onComplete: () => {
          door.setVisible(false);
          dust.stop();
          scene.time.delayedCall(1200, () => dust.destroy());
        }
      });
      scene.cameras.main.shake(900, 0.0016);
    }
  };
}

let minimapCache = null;
export const MINIMAP_SCALE = 0.25;

/** Quarter-size painting of the real world (ground, water, trees, landmarks) for the HUD map. */
export function renderMinimapBase(scene, world) {
  if (minimapCache) return minimapCache;
  const k = MINIMAP_SCALE;
  const canvas = document.createElement('canvas');
  canvas.width = WORLD_CONFIG.width * k;
  canvas.height = WORLD_CONFIG.height * k;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2fa0a6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let cy = 0; cy * CHUNK_H < WORLD_CONFIG.height; cy++) {
    for (let cx = 0; cx * CHUNK_W < WORLD_CONFIG.width; cx++) {
      ctx.drawImage(scene.textures.get(`ground_${cx}_${cy}`).getSourceImage(), cx * CHUNK_W * k, cy * CHUNK_H * k, CHUNK_W * k, CHUNK_H * k);
    }
  }
  const draw = (name, x, y, flip) => {
    const f = scene.textures.getFrame('temple', name);
    const w = f.cutWidth * k;
    const h = f.cutHeight * k;
    ctx.save();
    ctx.translate(x * k, y * k);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(f.source.image, f.cutX, f.cutY, f.cutWidth, f.cutHeight, -w / 2, -h, w, h);
    ctx.restore();
  };
  const all = [
    ...world.trees.objects,
    ...PROPS.map(([f, x, y, o]) => [f, x, y, o.flip]),
    ['shikhara', DOOR.x, 776.5],
    ['facade', DOOR.x, DOOR.y],
    ['guardian', 945, 925],
    ['cliff', 1641, 906],
    ['bridge', BRIDGE.x, 1130],
    ['pit', 1380, 1230],
    ['edict', 500, 440],
    ['kund', 1960, 436]
  ].sort((a, b) => a[2] - b[2]);
  all.forEach(([f, x, y, flip]) => draw(f, x, y, flip));
  minimapCache = canvas;
  return canvas;
}
