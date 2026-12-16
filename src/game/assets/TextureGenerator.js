// Procedural high-craft pixel/illustrated texture generator for Echoes of Time.
// Produces cohesive sandstone, moss, foliage, water, architecture, POI sprites,
// and an animated 4-direction explorer spritesheet without external broken URLs.

function createCanvasTex(scene, key, width, height, drawFn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, width, height);
  tex.refresh();
}

export function generateAllTextures(scene) {
  // 1. Ground tiles (48x48)
  createCanvasTex(scene, 'tile_grass', 48, 48, (ctx) => {
    ctx.fillStyle = '#5c7549';
    ctx.fillRect(0, 0, 48, 48);
    // Subtle sunlit patches & tufts
    const patches = [
      [4, 8, 8, 5, '#668151'],
      [28, 22, 10, 6, '#526a41'],
      [14, 34, 9, 5, '#688352'],
      [34, 6, 7, 4, '#50673f']
    ];
    for (const [x, y, w, h, c] of patches) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
    }
    ctx.fillStyle = '#77945e';
    const blades = [[9, 14], [11, 13], [24, 30], [26, 29], [39, 37], [41, 36], [19, 9]];
    for (const [bx, by] of blades) {
      ctx.fillRect(bx, by, 2, 4);
    }
  });

  createCanvasTex(scene, 'tile_sand_path', 48, 48, (ctx) => {
    ctx.fillStyle = '#b99361';
    ctx.fillRect(0, 0, 48, 48);
    ctx.fillStyle = '#c5a06e';
    ctx.fillRect(2, 4, 18, 12);
    ctx.fillRect(26, 20, 18, 14);
    ctx.fillStyle = '#a67f50';
    ctx.fillRect(6, 26, 16, 10);
    ctx.fillRect(28, 6, 14, 10);
    ctx.fillStyle = '#8b683e';
    ctx.fillRect(14, 17, 3, 2);
    ctx.fillRect(36, 38, 3, 2);
  });

  createCanvasTex(scene, 'tile_sandstone_floor', 48, 48, (ctx) => {
    ctx.fillStyle = '#c89f6d';
    ctx.fillRect(0, 0, 48, 48);
    // Flagstone pavers
    ctx.strokeStyle = '#8e6940';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 22, 22);
    ctx.strokeRect(25, 1, 22, 22);
    ctx.strokeRect(1, 25, 22, 22);
    ctx.strokeRect(25, 25, 22, 22);
    // Highlight edges
    ctx.fillStyle = '#d9b584';
    ctx.fillRect(3, 3, 18, 2);
    ctx.fillRect(27, 3, 18, 2);
    ctx.fillRect(3, 27, 18, 2);
    ctx.fillRect(27, 27, 18, 2);
    // Tiny moss in crack
    ctx.fillStyle = '#5c794a';
    ctx.fillRect(22, 22, 4, 4);
  });

  createCanvasTex(scene, 'tile_chamber_floor', 48, 48, (ctx) => {
    ctx.fillStyle = '#6f5136';
    ctx.fillRect(0, 0, 48, 48);
    ctx.strokeStyle = '#4a3320';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 46, 46);
    ctx.fillStyle = '#896645';
    ctx.fillRect(5, 5, 38, 3);
    ctx.fillStyle = '#b48a47';
    ctx.fillRect(22, 22, 4, 4);
  });

  createCanvasTex(scene, 'tile_water', 48, 48, (ctx) => {
    ctx.fillStyle = '#336c73';
    ctx.fillRect(0, 0, 48, 48);
    ctx.fillStyle = '#40838b';
    ctx.fillRect(4, 10, 18, 4);
    ctx.fillRect(24, 28, 20, 4);
    ctx.fillStyle = '#6eb4b9';
    ctx.fillRect(8, 11, 10, 2);
    ctx.fillRect(28, 29, 12, 2);
  });

  // 2. Architectural blocks & walls
  createCanvasTex(scene, 'wall_sandstone', 48, 48, (ctx) => {
    ctx.fillStyle = '#996f46';
    ctx.fillRect(0, 0, 48, 48);
    // Top cap
    ctx.fillStyle = '#cfa674';
    ctx.fillRect(0, 0, 48, 14);
    ctx.fillStyle = '#e0bc8b';
    ctx.fillRect(0, 0, 48, 4);
    // Ashlar blocks
    ctx.strokeStyle = '#5f4226';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 14, 22, 16);
    ctx.strokeRect(25, 14, 22, 16);
    ctx.strokeRect(1, 31, 46, 16);
    // Shadow base
    ctx.fillStyle = 'rgba(20,12,6,0.35)';
    ctx.fillRect(0, 42, 48, 6);
  });

  createCanvasTex(scene, 'pillar_broken', 48, 64, (ctx) => {
    // Ground shadow
    ctx.fillStyle = 'rgba(22, 14, 8, 0.35)';
    ctx.beginPath();
    ctx.ellipse(24, 57, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Base plinth
    ctx.fillStyle = '#8b633c';
    ctx.fillRect(10, 46, 28, 12);
    ctx.fillStyle = '#b98b5b';
    ctx.fillRect(12, 44, 24, 4);
    // Fluted column shaft (broken diagonal top)
    ctx.fillStyle = '#cca06e';
    ctx.beginPath();
    ctx.moveTo(15, 44);
    ctx.lineTo(15, 18);
    ctx.lineTo(24, 12);
    ctx.lineTo(33, 21);
    ctx.lineTo(33, 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e4bf8d';
    ctx.fillRect(17, 20, 4, 24);
    ctx.fillStyle = '#9a7046';
    ctx.fillRect(28, 22, 4, 22);
    // Carved lotus band
    ctx.fillStyle = '#795430';
    ctx.fillRect(15, 34, 18, 3);
  });

  createCanvasTex(scene, 'sealed_door', 48, 72, (ctx) => {
    ctx.fillStyle = '#735030';
    ctx.fillRect(0, 0, 48, 72);
    ctx.fillStyle = '#a87d4e';
    ctx.fillRect(4, 4, 40, 64);
    // Carved sun-gate seal lines
    ctx.strokeStyle = '#4e331c';
    ctx.lineWidth = 2;
    ctx.strokeRect(7, 7, 34, 58);
    ctx.beginPath();
    ctx.arc(24, 36, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e4b54f';
    ctx.beginPath();
    ctx.arc(24, 36, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  createCanvasTex(scene, 'open_door_arch', 48, 72, (ctx) => {
    ctx.fillStyle = '#8c643c';
    ctx.fillRect(0, 0, 48, 14);
    ctx.fillRect(0, 0, 8, 72);
    ctx.fillRect(40, 0, 8, 72);
    ctx.fillStyle = 'rgba(228, 181, 79, 0.18)';
    ctx.fillRect(8, 14, 32, 58);
  });

  // 3. Nature assets
  createCanvasTex(scene, 'tree_neem', 84, 96, (ctx) => {
    // Shadow
    ctx.fillStyle = 'rgba(18, 22, 12, 0.34)';
    ctx.beginPath();
    ctx.ellipse(42, 84, 28, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Trunk
    ctx.fillStyle = '#5e4128';
    ctx.fillRect(36, 52, 12, 32);
    ctx.fillStyle = '#785435';
    ctx.fillRect(38, 54, 4, 28);
    // Canopy clusters
    const blobs = [
      [42, 36, 26, '#395732'],
      [25, 42, 18, '#466a3d'],
      [58, 42, 18, '#466a3d'],
      [42, 24, 20, '#5a824d'],
      [34, 34, 14, '#6d965c']
    ];
    for (const [cx, cy, r, col] of blobs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  createCanvasTex(scene, 'tree_banyan', 132, 132, (ctx) => {
    ctx.fillStyle = 'rgba(18, 22, 12, 0.36)';
    ctx.beginPath();
    ctx.ellipse(66, 114, 52, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Prop roots & wide trunk
    ctx.fillStyle = '#5a3d24';
    ctx.fillRect(54, 62, 24, 52);
    ctx.fillRect(34, 72, 7, 38);
    ctx.fillRect(91, 72, 7, 38);
    ctx.fillStyle = '#735032';
    ctx.fillRect(58, 64, 8, 48);
    const blobs = [
      [66, 48, 44, '#36522e'],
      [36, 56, 28, '#44673a'],
      [96, 56, 28, '#44673a'],
      [66, 30, 32, '#577f4a'],
      [50, 44, 22, '#699459'],
      [82, 42, 20, '#699459']
    ];
    for (const [cx, cy, r, col] of blobs) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  createCanvasTex(scene, 'rock_sandstone', 48, 44, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.3)';
    ctx.beginPath();
    ctx.ellipse(24, 36, 19, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b6a48';
    ctx.beginPath();
    ctx.moveTo(7, 34);
    ctx.lineTo(13, 15);
    ctx.lineTo(29, 11);
    ctx.lineTo(41, 24);
    ctx.lineTo(38, 35);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#b48d63';
    ctx.beginPath();
    ctx.moveTo(13, 16);
    ctx.lineTo(28, 12);
    ctx.lineTo(32, 22);
    ctx.lineTo(15, 25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5c7a49';
    ctx.fillRect(9, 29, 8, 5);
  });

  createCanvasTex(scene, 'plant_fern', 32, 32, (ctx) => {
    ctx.fillStyle = '#456b3b';
    ctx.beginPath();
    ctx.ellipse(16, 20, 11, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6c995b';
    ctx.beginPath();
    ctx.moveTo(16, 22);
    ctx.lineTo(6, 10);
    ctx.lineTo(14, 15);
    ctx.lineTo(16, 5);
    ctx.lineTo(18, 15);
    ctx.lineTo(26, 10);
    ctx.closePath();
    ctx.fill();
  });

  createCanvasTex(scene, 'lotus_pad', 28, 24, (ctx) => {
    ctx.fillStyle = '#4b7e49';
    ctx.beginPath();
    ctx.ellipse(14, 13, 10, 7, 0, 0.25, Math.PI * 2 - 0.15);
    ctx.fill();
    ctx.fillStyle = '#eeb8be';
    ctx.beginPath();
    ctx.arc(15, 11, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. POI & Artifact world sprites (40x40 to 56x64)
  createCanvasTex(scene, 'poi_pottery', 40, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.35)';
    ctx.beginPath();
    ctx.ellipse(20, 32, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b44a32';
    ctx.beginPath();
    ctx.moveTo(10, 14);
    ctx.lineTo(29, 13);
    ctx.lineTo(26, 30);
    ctx.lineTo(13, 29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f0c79e';
    ctx.fillRect(12, 18, 14, 2);
    ctx.fillRect(13, 23, 12, 2);
  });

  createCanvasTex(scene, 'poi_map', 40, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.35)';
    ctx.fillRect(8, 28, 24, 6);
    ctx.fillStyle = '#7e5a34';
    ctx.fillRect(7, 12, 26, 20);
    ctx.fillStyle = '#ecd8b0';
    ctx.fillRect(9, 14, 22, 16);
    ctx.fillStyle = '#993e2b';
    ctx.fillRect(13, 20, 14, 2);
    ctx.fillRect(24, 17, 3, 3);
  });

  createCanvasTex(scene, 'poi_seal', 40, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.35)';
    ctx.beginPath();
    ctx.ellipse(20, 32, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8bd9e';
    ctx.fillRect(11, 12, 18, 18);
    ctx.fillStyle = '#f2ead4';
    ctx.fillRect(12, 13, 16, 15);
    ctx.fillStyle = '#6f5a3f';
    ctx.fillRect(15, 16, 10, 2);
    ctx.fillRect(16, 20, 8, 5);
  });

  createCanvasTex(scene, 'poi_statue', 48, 64, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.38)';
    ctx.beginPath();
    ctx.ellipse(24, 57, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b633c';
    ctx.fillRect(10, 44, 28, 12);
    ctx.fillStyle = '#c69866';
    ctx.fillRect(16, 24, 16, 22);
    ctx.beginPath();
    ctx.arc(24, 17, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5430';
    ctx.fillRect(18, 28, 12, 3);
  });

  createCanvasTex(scene, 'poi_medallion', 40, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.32)';
    ctx.beginPath();
    ctx.ellipse(20, 31, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c99a5b';
    ctx.beginPath();
    ctx.arc(20, 21, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fae5b8';
    ctx.beginPath();
    ctx.arc(20, 21, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4b54f';
    ctx.beginPath();
    ctx.arc(20, 21, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  createCanvasTex(scene, 'poi_kund', 48, 56, (ctx) => {
    ctx.fillStyle = '#976e45';
    ctx.fillRect(8, 14, 32, 36);
    ctx.fillStyle = '#cfa370';
    ctx.fillRect(10, 10, 28, 8);
    ctx.fillStyle = '#3f7d82';
    ctx.fillRect(15, 22, 18, 20);
    ctx.fillStyle = '#a2dde2';
    ctx.fillRect(18, 28, 12, 2);
  });

  createCanvasTex(scene, 'poi_pillar', 48, 76, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.4)';
    ctx.beginPath();
    ctx.ellipse(24, 68, 19, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8b633c';
    ctx.fillRect(10, 56, 28, 12);
    ctx.fillStyle = '#d4a672';
    ctx.fillRect(16, 14, 16, 44);
    ctx.fillStyle = '#e9c492';
    ctx.fillRect(14, 8, 20, 8);
    // Glowing engraved lines
    ctx.fillStyle = '#5c3c1e';
    for (let y = 21; y <= 46; y += 6) {
      ctx.fillRect(19, y, 10, 2);
    }
    ctx.fillStyle = '#e4b54f';
    ctx.fillRect(21, 10, 6, 4);
  });

  createCanvasTex(scene, 'poi_mechanism', 48, 56, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.4)';
    ctx.beginPath();
    ctx.ellipse(24, 49, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#805b37';
    ctx.fillRect(10, 22, 28, 26);
    ctx.fillStyle = '#c49662';
    ctx.fillRect(12, 14, 24, 12);
    ctx.fillStyle = '#e4b54f';
    ctx.beginPath();
    ctx.arc(24, 20, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e331c';
    ctx.fillRect(22, 18, 4, 4);
  });

  createCanvasTex(scene, 'poi_astrolabe', 52, 56, (ctx) => {
    ctx.fillStyle = 'rgba(228, 181, 79, 0.28)';
    ctx.beginPath();
    ctx.arc(26, 24, 22, 0, Math.PI * 2);
    ctx.fill();
    // Pedestal
    ctx.fillStyle = '#8b633c';
    ctx.fillRect(12, 34, 28, 16);
    ctx.fillStyle = '#c99a64';
    ctx.fillRect(14, 32, 24, 5);
    // Golden astrolabe & copper plate
    ctx.fillStyle = '#c98836';
    ctx.beginPath();
    ctx.arc(26, 22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fde6a6';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fde6a6';
    ctx.beginPath();
    ctx.arc(26, 22, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Soft particle mote texture
  createCanvasTex(scene, 'particle_mote', 12, 12, (ctx) => {
    const grad = ctx.createRadialGradient(6, 6, 0, 6, 6, 6);
    grad.addColorStop(0, 'rgba(255, 228, 150, 0.95)');
    grad.addColorStop(1, 'rgba(255, 228, 150, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 12, 12);
  });

  // 5. Explorer Character Spritesheet (4 directions x 3 frames, each 36x44)
  // Row 0: Down, Row 1: Up, Row 2: Left, Row 3: Right
  if (!scene.textures.exists('player_sheet')) {
    const fw = 36;
    const fh = 44;
    const canvasTex = scene.textures.createCanvas('player_sheet', fw * 3, fh * 4);
    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;

    const dirs = ['down', 'up', 'left', 'right'];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        drawExplorerFrame(ctx, col * fw, row * fh, dirs[row], col);
      }
    }
    canvasTex.refresh();

    // Register frames on the canvas texture for Phaser sprite animations
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const idx = row * 3 + col;
        canvasTex.add(idx, 0, col * fw, row * fh, fw, fh);
      }
    }
  }
}

function drawExplorerFrame(ctx, ox, oy, dir, stepFrame) {
  const bob = stepFrame === 1 ? -1 : stepFrame === 2 ? -1 : 0;
  const leftLegOffset = stepFrame === 1 ? -2 : stepFrame === 2 ? 2 : 0;
  const rightLegOffset = stepFrame === 1 ? 2 : stepFrame === 2 ? -2 : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(18, 12, 6, 0.34)';
  ctx.beginPath();
  ctx.ellipse(ox + 18, oy + 40, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots / legs
  ctx.fillStyle = '#47301e';
  if (dir === 'left' || dir === 'right') {
    ctx.fillRect(ox + 14 + leftLegOffset, oy + 32, 5, 8);
    ctx.fillRect(ox + 17 + rightLegOffset, oy + 32, 5, 8);
  } else {
    ctx.fillRect(ox + 12, oy + 32 + Math.min(0, leftLegOffset), 5, 8);
    ctx.fillRect(ox + 19, oy + 32 + Math.min(0, rightLegOffset), 5, 8);
  }

  // Explorer tunic (warm linen / khaki)
  ctx.fillStyle = '#d4b88c';
  ctx.fillRect(ox + 10, oy + 19 + bob, 16, 15);

  // Scarf / sash (deep ochre)
  ctx.fillStyle = '#a44b31';
  ctx.fillRect(ox + 10, oy + 19 + bob, 16, 4);

  // Leather satchel strap
  ctx.fillStyle = '#6f4826';
  if (dir === 'left') {
    ctx.fillRect(ox + 18, oy + 23 + bob, 7, 9);
  } else if (dir === 'right') {
    ctx.fillRect(ox + 11, oy + 23 + bob, 7, 9);
  } else {
    ctx.fillRect(ox + 21, oy + 24 + bob, 5, 8);
  }

  // Arms
  ctx.fillStyle = '#c89b6e';
  if (dir === 'down' || dir === 'up') {
    ctx.fillRect(ox + 7, oy + 21 + bob + (stepFrame === 1 ? 1 : 0), 3, 10);
    ctx.fillRect(ox + 26, oy + 21 + bob + (stepFrame === 2 ? 1 : 0), 3, 10);
  } else {
    ctx.fillRect(ox + 15 + (stepFrame === 1 ? 2 : -1), oy + 22 + bob, 5, 9);
  }

  // Head
  ctx.fillStyle = '#c89566';
  ctx.beginPath();
  ctx.arc(ox + 18, oy + 13 + bob, 7, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Explorer pith-style brimmed hat
  ctx.fillStyle = '#8b683e';
  ctx.fillRect(ox + 9, oy + 7 + bob, 18, 3);
  ctx.fillStyle = '#a67f4f';
  ctx.fillRect(ox + 12, oy + 3 + bob, 12, 5);

  // Eyes (only when facing down/side)
  ctx.fillStyle = '#24170d';
  if (dir === 'down') {
    ctx.fillRect(ox + 15, oy + 13 + bob, 2, 2);
    ctx.fillRect(ox + 19, oy + 13 + bob, 2, 2);
  } else if (dir === 'left') {
    ctx.fillRect(ox + 13, oy + 13 + bob, 2, 2);
  } else if (dir === 'right') {
    ctx.fillRect(ox + 21, oy + 13 + bob, 2, 2);
  }
}
