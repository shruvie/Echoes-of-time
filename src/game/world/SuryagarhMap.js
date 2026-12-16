import { WORLD_CONFIG } from '../data/locations.js';

export function buildSuryagarhWorld(scene, puzzleSolved) {
  const { width, height, tileSize } = WORLD_CONFIG;
  const cols = Math.ceil(width / tileSize);
  const rows = Math.ceil(height / tileSize);

  const solidGroup = scene.physics.add.staticGroup();
  const waterTiles = [];
  const swayingPlants = [];

  // 1. Base grass + pathways + stone floors
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * tileSize + tileSize / 2;
      const y = r * tileSize + tileSize / 2;
      let tex = 'tile_grass';

      // Hidden chamber interior (cols 4..12, rows 12..20)
      if (c >= 4 && c <= 12 && r >= 12 && r <= 20) {
        tex = 'tile_chamber_floor';
      }
      // Surya Kund water basin (cols 30..33, rows 8..11)
      else if (c >= 30 && c <= 33 && r >= 8 && r <= 11) {
        tex = 'tile_water';
      }
      // Surya Kund stepped stone rim (cols 28..35, rows 6..13)
      else if (c >= 28 && c <= 35 && r >= 6 && r <= 13) {
        tex = 'tile_sandstone_floor';
      }
      // Pillar Inscription Terrace (cols 20..27, rows 6..10)
      else if (c >= 20 && c <= 27 && r >= 6 && r <= 10) {
        tex = 'tile_sandstone_floor';
      }
      // Central Mandapa Courtyard (cols 19..29, rows 15..22)
      else if (c >= 19 && c <= 29 && r >= 15 && r <= 22) {
        tex = 'tile_sandstone_floor';
      }
      // Western Sanctum Threshold (cols 14..17, rows 13..20)
      else if (c >= 14 && c <= 17 && r >= 13 && r <= 20) {
        tex = 'tile_sandstone_floor';
      }
      // Southern Gatehouse Plaza (cols 20..28, rows 27..31)
      else if (c >= 20 && c <= 28 && r >= 27 && r <= 31) {
        tex = 'tile_sandstone_floor';
      }
      // Eastern Surveyor's Pavilion (cols 36..42, rows 22..26)
      else if (c >= 36 && c <= 42 && r >= 22 && r <= 26) {
        tex = 'tile_sandstone_floor';
      }
      // Connecting sand pathways
      else if (
        (c >= 23 && c <= 26 && r >= 23 && r <= 33) ||
        (c >= 26 && c <= 37 && r >= 24 && r <= 25) ||
        (c >= 36 && c <= 41 && r >= 11 && r <= 23) ||
        (c >= 23 && c <= 24 && r >= 11 && r <= 14) ||
        (c >= 27 && c <= 28 && r >= 9 && r <= 10) ||
        (c >= 17 && c <= 19 && r >= 15 && r <= 17)
      ) {
        tex = 'tile_sand_path';
      }

      const tile = scene.add.image(x, y, tex).setDepth(1);
      if (tex === 'tile_water') {
        waterTiles.push(tile);
        const waterCollider = scene.add.rectangle(x, y, tileSize, tileSize);
        scene.physics.add.existing(waterCollider, true);
        solidGroup.add(waterCollider);
      }
    }
  }

  // Subtle decorative central sun-motif mosaic on Central Mandapa
  const mosaic = scene.add.graphics().setDepth(2);
  mosaic.lineStyle(2, 0x8f6639, 0.55);
  mosaic.strokeCircle(1176, 912, 68);
  mosaic.strokeCircle(1176, 912, 42);
  mosaic.fillStyle(0xb98543, 0.32);
  mosaic.fillCircle(1176, 912, 16);

  // Lotus pads floating on Surya Kund water
  const lotusCoords = [
    [1488, 432],
    [1578, 504],
    [1504, 536],
    [1590, 420]
  ];
  lotusCoords.forEach(([lx, ly], idx) => {
    const pad = scene.add.image(lx, ly, 'lotus_pad').setDepth(4);
    scene.tweens.add({
      targets: pad,
      y: ly + 3,
      angle: idx % 2 === 0 ? 4 : -4,
      duration: 2100 + idx * 350,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  });

  // Helper to place solid walls
  const addWallBlock = (col, row) => {
    const wx = col * tileSize + tileSize / 2;
    const wy = row * tileSize + tileSize / 2;
    const wall = solidGroup.create(wx, wy, 'wall_sandstone');
    wall.setDepth(10 + Math.floor(wy / 10));
    wall.body.setSize(46, 42);
    wall.refreshBody();
    return wall;
  };

  // 2. Hidden Chamber Enclosure Walls (cols 3..13, rows 11..21)
  for (let c = 3; c <= 13; c++) {
    addWallBlock(c, 11);
    addWallBlock(c, 21);
  }
  for (let r = 12; r <= 20; r++) {
    addWallBlock(3, r);
    // East wall leaves doorway gap at rows 15 & 16 (y = 720..816)
    if (r !== 15 && r !== 16) {
      addWallBlock(13, r);
    }
  }

  // Ruined low walls at Eastern Pavilion & Southern Gatehouse
  [
    [36, 21], [37, 21], [41, 21], [42, 21],
    [36, 27], [42, 27], [43, 23], [43, 24],
    [20, 32], [21, 32], [27, 32], [28, 32]
  ].forEach(([c, r]) => addWallBlock(c, r));

  // 3. Broken Sandstone Pillars
  const pillarCoords = [
    [936, 744],
    [1416, 744],
    [936, 1080],
    [1416, 1080],
    [1008, 1320],
    [1344, 1320],
    [984, 312],
    [1320, 312],
    [1752, 1080],
    [2040, 1080],
    [696, 672],
    [696, 984]
  ];
  for (const [px, py] of pillarCoords) {
    const pillar = solidGroup.create(px, py, 'pillar_broken');
    pillar.setDepth(10 + Math.floor(py / 10));
    pillar.body.setSize(28, 22);
    pillar.body.setOffset(10, 36);
    pillar.refreshBody();
  }

  // 4. Trees (Banyan & Neem)
  const banyan = solidGroup.create(2088, 468, 'tree_banyan');
  banyan.setDepth(10 + Math.floor(468 / 10));
  banyan.body.setSize(52, 30);
  banyan.body.setOffset(40, 88);
  banyan.refreshBody();

  const neemCoords = [
    [816, 1392],
    [1512, 1440],
    [1584, 912],
    [816, 360],
    [1776, 720],
    [2184, 912],
    [2160, 1416],
    [552, 1368],
    [528, 336],
    [1872, 264]
  ];
  for (const [tx, ty] of neemCoords) {
    const tree = solidGroup.create(tx, ty, 'tree_neem');
    tree.setDepth(10 + Math.floor(ty / 10));
    tree.body.setSize(28, 22);
    tree.body.setOffset(28, 64);
    tree.refreshBody();
  }

  // 5. Sandstone Rocks
  const rockCoords = [
    [768, 1224],
    [1512, 1296],
    [1608, 720],
    [1824, 432],
    [840, 504],
    [1680, 1512],
    [984, 1560],
    [1416, 1560],
    [432, 1224],
    [2184, 672]
  ];
  for (const [rx, ry] of rockCoords) {
    const rock = solidGroup.create(rx, ry, 'rock_sandstone');
    rock.setDepth(10 + Math.floor(ry / 10));
    rock.body.setSize(34, 22);
    rock.body.setOffset(7, 16);
    rock.refreshBody();
  }

  // 6. Swaying ferns & wild vegetation (non-blocking atmospheric detail)
  const plantCoords = [
    [1056, 1416], [1344, 1416], [1080, 1176], [1368, 1176],
    [1512, 1080], [1680, 1032], [1824, 840], [1992, 696],
    [1752, 552], [1776, 360], [1320, 624], [888, 624],
    [768, 1056], [1080, 576], [1272, 576], [1920, 1368]
  ];
  plantCoords.forEach(([fx, fy], idx) => {
    const plant = scene.add.image(fx, fy, 'plant_fern').setDepth(5);
    swayingPlants.push(plant);
    scene.tweens.add({
      targets: plant,
      angle: idx % 2 === 0 ? 5 : -5,
      duration: 1800 + (idx % 5) * 320,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  });

  // 7. Sealed Sanctum Doorway (2 stacked door blocks at x = 648, y = 744 and 792)
  const doorSprite = scene.add
    .image(648, 768, puzzleSolved ? 'open_door_arch' : 'sealed_door')
    .setDisplaySize(48, 96)
    .setDepth(10 + Math.floor(768 / 10));

  const doorCollider = scene.add.rectangle(648, 768, 46, 94);
  scene.physics.add.existing(doorCollider, true);
  if (!puzzleSolved) {
    solidGroup.add(doorCollider);
  } else {
    doorCollider.body.enable = false;
  }

  // Hidden chamber warm ambient glow (intensifies when unlocked)
  const chamberGlow = scene.add
    .circle(384, 792, 175, 0xf2bf66, puzzleSolved ? 0.16 : 0.04)
    .setDepth(3);

  // Subtle water shimmer tween
  scene.tweens.add({
    targets: waterTiles,
    alpha: 0.86,
    duration: 1600,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut'
  });

  return {
    solidGroup,
    doorSprite,
    doorCollider,
    chamberGlow,
    unlockChamber() {
      doorSprite.setTexture('open_door_arch').setDisplaySize(48, 96);
      if (doorCollider && doorCollider.body) {
        doorCollider.body.enable = false;
      }
      solidGroup.remove(doorCollider, false, false);
      scene.tweens.add({
        targets: chamberGlow,
        alpha: 0.2,
        duration: 900,
        ease: 'Quad.easeOut'
      });
    }
  };
}
