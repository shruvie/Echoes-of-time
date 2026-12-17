// Procedural painterly pixel-art texture generator for Echoes of Time.
// Tuned for bright golden-ochre sunlit sandstone, lush lime-moss highlights,
// deep umber cast shadows, and organic weathered courtyard variation.

function createCanvasTex(scene, key, width, height, drawFn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, width, height);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, width, height);
  tex.refresh();
}

function hash2d(x, y, seed = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function drawStoneBlock(ctx, x, y, w, h, topCol, faceCol, shadowCol, mossChance = 0, seed = 1) {
  ctx.fillStyle = shadowCol;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = faceCol;
  ctx.fillRect(x, y, w - 1, h - 1);
  // Crisp sunlit top & left bevel
  ctx.fillStyle = topCol;
  ctx.fillRect(x, y, w - 1, Math.max(2, Math.floor(h * 0.25)));
  ctx.fillRect(x, y, 2, h - 1);

  if (hash2d(x, y, seed) > 0.62) {
    ctx.fillStyle = shadowCol;
    ctx.fillRect(x + Math.floor(w * 0.5), y + 2, 1, Math.floor(h * 0.4));
  }

  if (mossChance > 0 && hash2d(x + 9, y + 3, seed) < mossChance) {
    ctx.fillStyle = '#6da137';
    ctx.fillRect(x, y, Math.floor(w * 0.55), 3);
    ctx.fillStyle = '#9cd152';
    ctx.fillRect(x + 1, y, Math.floor(w * 0.35), 2);
  }
}

function drawFoliageCluster(ctx, cx, cy, r, shadowCol, midCol, lightCol, highlightCol) {
  ctx.fillStyle = shadowCol;
  ctx.beginPath();
  ctx.arc(cx + 2, cy + 3, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = midCol;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = lightCol;
  ctx.beginPath();
  ctx.arc(cx - r * 0.2, cy - r * 0.22, r * 0.74, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = highlightCol;
  ctx.beginPath();
  ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
}

export function generateAllTextures(scene) {
  // 1. Vibrant Sunlit Moss & Grass Tiles (48x48 x 4 variants)
  for (let v = 0; v < 4; v++) {
    createCanvasTex(scene, `tile_grass_${v}`, 48, 48, (ctx) => {
      ctx.fillStyle = '#5c8c33';
      ctx.fillRect(0, 0, 48, 48);

      for (let i = 0; i < 10; i++) {
        const px = Math.floor(hash2d(i, v, 11) * 38);
        const py = Math.floor(hash2d(i, v, 23) * 38);
        const pw = 8 + Math.floor(hash2d(i, v, 37) * 12);
        const ph = 6 + Math.floor(hash2d(i, v, 41) * 9);
        ctx.fillStyle = i % 3 === 0 ? '#456f25' : i % 3 === 1 ? '#78ab3f' : '#8ec24a';
        ctx.fillRect(px, py, pw, ph);
      }

      for (let i = 0; i < 10; i++) {
        const bx = 3 + Math.floor(hash2d(i, v, 53) * 42);
        const by = 4 + Math.floor(hash2d(i, v, 67) * 40);
        ctx.fillStyle = i % 2 === 0 ? '#a6d958' : '#3a5f1f';
        ctx.fillRect(bx, by, 2, 3);
      }

      if (v === 2) {
        // Warm buried sandstone chips
        drawStoneBlock(ctx, 12, 26, 9, 7, '#f2c785', '#d59348', '#784c24', 0.4, 2);
        drawStoneBlock(ctx, 30, 10, 7, 6, '#f2c785', '#d59348', '#784c24', 0.5, 4);
      }
      if (v === 3) {
        ctx.fillStyle = '#f2ebb1';
        ctx.fillRect(11, 15, 2, 2);
        ctx.fillRect(35, 31, 2, 2);
      }
    });
  }

  // 2. Warm Golden-Ochre Dirt & Scattered Cobble Paths (48x48 x 3 variants)
  for (let v = 0; v < 3; v++) {
    createCanvasTex(scene, `tile_sand_path_${v}`, 48, 48, (ctx) => {
      ctx.fillStyle = '#d48d44';
      ctx.fillRect(0, 0, 48, 48);

      const patches = [
        [2, 3, 22, 16, '#e29e52'],
        [22, 18, 22, 18, '#c57d36'],
        [4, 26, 20, 16, '#e9aa60'],
        [26, 4, 18, 14, '#bd7531']
      ];
      for (const [x, y, w, h, c] of patches) {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, w, h);
      }

      // Scattered sun-bleached paving stones
      if (v === 0) {
        drawStoneBlock(ctx, 5, 7, 17, 13, '#f7d59c', '#dfa35d', '#875629', 0.35, 1);
        drawStoneBlock(ctx, 26, 26, 17, 14, '#f4cf92', '#d79850', '#825227', 0.4, 2);
      } else if (v === 1) {
        drawStoneBlock(ctx, 10, 15, 22, 16, '#f6d297', '#dca059', '#855428', 0.5, 3);
      } else {
        drawStoneBlock(ctx, 4, 24, 15, 12, '#f4cf92', '#d89a52', '#825227', 0.6, 5);
        drawStoneBlock(ctx, 27, 8, 14, 11, '#f4cf92', '#d89a52', '#825227', 0.5, 6);
      }

      // Grass clumps creeping along soil
      ctx.fillStyle = '#7bb03f';
      ctx.fillRect(3 + v * 6, 39, 6, 4);
      ctx.fillStyle = '#99cd50';
      ctx.fillRect(4 + v * 6, 39, 4, 2);
    });
  }

  // 3. Sunlit Ochre Sandstone Flagstones (48x48 x 5 variants: 0-3 pavers, 4 rare puddle)
  for (let v = 0; v < 5; v++) {
    createCanvasTex(scene, `tile_sandstone_${v}`, 48, 48, (ctx) => {
      // Warm brown-ochre seam (subtle, not black!)
      ctx.fillStyle = '#8b5a2d';
      ctx.fillRect(0, 0, 48, 48);

      if (v === 0) {
        drawStoneBlock(ctx, 0, 0, 23, 23, '#f8d79e', '#df9f55', '#8b5a2d', 0.2, 1);
        drawStoneBlock(ctx, 24, 0, 23, 23, '#f3ce90', '#d6944b', '#86562b', 0.35, 2);
        drawStoneBlock(ctx, 0, 24, 23, 23, '#f5d194', '#da984f', '#86562b', 0.3, 3);
        drawStoneBlock(ctx, 24, 24, 23, 23, '#f9da9f', '#e2a359', '#8b5a2d', 0.18, 4);
      } else if (v === 1) {
        drawStoneBlock(ctx, 0, 0, 31, 23, '#f7d59a', '#dd9d53', '#8b5a2d', 0.4, 5);
        drawStoneBlock(ctx, 32, 0, 15, 23, '#eec584', '#ce8b44', '#825227', 0.55, 6);
        drawStoneBlock(ctx, 0, 24, 17, 23, '#f1ca8b', '#d28f48', '#825227', 0.45, 7);
        drawStoneBlock(ctx, 18, 24, 29, 23, '#f8d79e', '#df9f55', '#8b5a2d', 0.25, 8);
      } else if (v === 2) {
        // Broken ochre earth + moss island invading flagstones (key to reference look!)
        drawStoneBlock(ctx, 0, 0, 22, 22, '#f3cd8f', '#d49149', '#86562b', 0.7, 9);
        drawStoneBlock(ctx, 25, 25, 22, 22, '#f5d194', '#d8964d', '#86562b', 0.65, 10);
        // Sunlit ochre dirt & vibrant green moss filling missing corner slabs
        ctx.fillStyle = '#c8803a';
        ctx.fillRect(23, 0, 25, 24);
        ctx.fillRect(0, 23, 24, 25);
        ctx.fillStyle = '#6da136';
        ctx.fillRect(20, 4, 22, 18);
        ctx.fillRect(4, 22, 18, 20);
        ctx.fillStyle = '#97cd4f';
        ctx.fillRect(23, 6, 14, 11);
        ctx.fillRect(7, 25, 11, 12);
      } else if (v === 3) {
        // Sun-bleached wide slab + warm dirt crack
        drawStoneBlock(ctx, 0, 0, 47, 23, '#f9da9f', '#e1a158', '#8b5a2d', 0.35, 11);
        drawStoneBlock(ctx, 0, 25, 28, 22, '#f4cf91', '#d7964e', '#86562b', 0.5, 12);
        ctx.fillStyle = '#cc843d';
        ctx.fillRect(29, 24, 19, 24);
        ctx.fillStyle = '#7db441';
        ctx.fillRect(32, 28, 12, 12);
      } else {
        // Sunken bright turquoise rainwater puddle in broken courtyard stone
        drawStoneBlock(ctx, 0, 0, 24, 21, '#f5d194', '#d9984f', '#86562b', 0.5, 13);
        drawStoneBlock(ctx, 25, 0, 22, 24, '#f1ca8b', '#d18e46', '#825227', 0.5, 14);
        drawStoneBlock(ctx, 27, 25, 20, 22, '#f5d194', '#d9984f', '#86562b', 0.4, 15);
        ctx.fillStyle = '#1d7884';
        ctx.beginPath();
        ctx.ellipse(14, 34, 12, 10, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#33b3c2';
        ctx.beginPath();
        ctx.ellipse(14, 34, 9, 7, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8ef0f5';
        ctx.fillRect(9, 30, 8, 3);
      }
    });
  }

  // 4. Inner Chamber Floor
  for (let v = 0; v < 2; v++) {
    createCanvasTex(scene, `tile_chamber_${v}`, 48, 48, (ctx) => {
      ctx.fillStyle = '#4e331c';
      ctx.fillRect(0, 0, 48, 48);
      drawStoneBlock(ctx, 0, 0, 23, 23, '#b8854d', '#8e6034', '#4e331c', 0, v + 1);
      drawStoneBlock(ctx, 24, 0, 23, 23, '#b07d46', '#85582e', '#4e331c', 0, v + 2);
      drawStoneBlock(ctx, 0, 24, 23, 23, '#b07d46', '#85582e', '#4e331c', 0, v + 3);
      drawStoneBlock(ctx, 24, 24, 23, 23, '#b8854d', '#8e6034', '#4e331c', 0, v + 4);
      if (v === 1) {
        ctx.fillStyle = '#f2c45e';
        ctx.fillRect(22, 22, 4, 4);
      }
    });
  }

  // 5. Vibrant Sunlit Turquoise Water (48x48 x 2)
  for (let v = 0; v < 2; v++) {
    createCanvasTex(scene, `tile_water_${v}`, 48, 48, (ctx) => {
      ctx.fillStyle = '#248d99';
      ctx.fillRect(0, 0, 48, 48);
      ctx.fillStyle = '#36b5c4';
      ctx.fillRect(2, 3, 44, 42);
      ctx.fillStyle = '#65dbe4';
      ctx.fillRect(4 + v * 6, 10, 18, 4);
      ctx.fillRect(20 - v * 4, 28, 22, 4);
      ctx.fillStyle = '#b4f8fb';
      ctx.fillRect(8 + v * 6, 11, 9, 2);
      ctx.fillRect(24 - v * 4, 29, 10, 2);
    });
  }

  // 6. Sunlit Walls & Mossy Ruin Plinths
  createCanvasTex(scene, 'wall_sandstone', 48, 56, (ctx) => {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.42)';
    ctx.fillRect(4, 46, 44, 10);
    ctx.fillStyle = '#4a2f19';
    ctx.fillRect(0, 14, 48, 36);
    drawStoneBlock(ctx, 1, 16, 22, 16, '#dca05e', '#a96e38', '#4a2f19', 0.35, 1);
    drawStoneBlock(ctx, 25, 16, 22, 16, '#cf9252', '#9b6331', '#4a2f19', 0.45, 2);
    drawStoneBlock(ctx, 1, 33, 46, 16, '#c58749', '#8f592b', '#422915', 0.25, 3);
    drawStoneBlock(ctx, 0, 0, 48, 16, '#fae0a8', '#e5ab62', '#734924', 0.8, 4);
  });

  createCanvasTex(scene, 'ruin_block_mossy', 52, 52, (ctx) => {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.4)';
    ctx.beginPath();
    ctx.ellipse(29, 44, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    drawStoneBlock(ctx, 6, 16, 36, 28, '#dda260', '#a36834', '#4a2e18', 0.55, 2);
    drawStoneBlock(ctx, 8, 8, 32, 14, '#fadca0', '#e0a45b', '#694321', 0.9, 7);
    ctx.fillStyle = '#689c33';
    ctx.fillRect(10, 5, 26, 7);
    ctx.fillStyle = '#9dd252';
    ctx.fillRect(12, 4, 19, 4);
  });

  // 7. Grand Stepped Indian Shikhara Temple Towers
  createCanvasTex(scene, 'temple_shikhara_large', 192, 224, (ctx) => {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.44)';
    ctx.beginPath();
    ctx.ellipse(106, 204, 86, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    const tiers = [
      { x: 14, y: 152, w: 156, h: 48, moss: 0.75 },
      { x: 26, y: 118, w: 132, h: 38, moss: 0.8 },
      { x: 40, y: 88, w: 104, h: 34, moss: 0.85 },
      { x: 54, y: 60, w: 76, h: 32, moss: 0.75 },
      { x: 68, y: 36, w: 48, h: 28, moss: 0.6 }
    ];

    tiers.forEach((tier, tIdx) => {
      ctx.fillStyle = '#3b2413';
      ctx.fillRect(tier.x, tier.y, tier.w, tier.h);

      const blockW = 22;
      for (let bx = tier.x + 2; bx < tier.x + tier.w - 6; bx += blockW) {
        const bw = Math.min(blockW - 2, tier.x + tier.w - 2 - bx);
        const isRightSide = bx > tier.x + tier.w * 0.62;
        const topC = isRightSide ? '#d29350' : '#fae0a6';
        const faceC = isRightSide ? '#8c582b' : '#d69750';
        drawStoneBlock(ctx, bx, tier.y + 8, bw, tier.h - 10, topC, faceC, '#442b17', tier.moss, tIdx * 10 + bx);
      }

      ctx.fillStyle = '#fbe2aa';
      ctx.fillRect(tier.x - 2, tier.y, tier.w + 2, 7);
      ctx.fillStyle = '#be803f';
      ctx.fillRect(tier.x + Math.floor(tier.w * 0.65), tier.y, Math.floor(tier.w * 0.35), 7);

      for (let mx = tier.x + 2; mx < tier.x + tier.w - 8; mx += 11) {
        if (hash2d(mx, tIdx, 99) < tier.moss) {
          ctx.fillStyle = '#5f922f';
          ctx.fillRect(mx, tier.y - 2, 9, 5);
          ctx.fillStyle = '#9bd150';
          ctx.fillRect(mx + 1, tier.y - 3, 6, 3);
        }
      }
    });

    ctx.fillStyle = '#734822';
    ctx.fillRect(83, 20, 18, 16);
    ctx.fillStyle = '#f6d18f';
    ctx.fillRect(84, 20, 10, 15);
    ctx.fillStyle = '#f7d57c';
    ctx.fillRect(89, 8, 6, 12);
    ctx.fillRect(91, 2, 2, 7);
  });

  createCanvasTex(scene, 'temple_shikhara_small', 120, 144, (ctx) => {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.4)';
    ctx.beginPath();
    ctx.ellipse(66, 130, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    const tiers = [
      { x: 12, y: 94, w: 92, h: 34, moss: 0.75 },
      { x: 24, y: 68, w: 68, h: 28, moss: 0.8 },
      { x: 36, y: 44, w: 44, h: 26, moss: 0.7 }
    ];
    tiers.forEach((tier, tIdx) => {
      ctx.fillStyle = '#3f2816';
      ctx.fillRect(tier.x, tier.y, tier.w, tier.h);
      for (let bx = tier.x + 2; bx < tier.x + tier.w - 4; bx += 18) {
        const bw = Math.min(16, tier.x + tier.w - 2 - bx);
        const right = bx > tier.x + tier.w * 0.6;
        drawStoneBlock(ctx, bx, tier.y + 6, bw, tier.h - 8, right ? '#cf904e' : '#fae0a6', right ? '#88562c' : '#d69750', '#442b17', tier.moss, tIdx + bx);
      }
      ctx.fillStyle = '#fbe0a6';
      ctx.fillRect(tier.x - 1, tier.y, tier.w + 2, 5);
      for (let mx = tier.x + 3; mx < tier.x + tier.w - 8; mx += 12) {
        if (hash2d(mx, tIdx, 33) < tier.moss) {
          ctx.fillStyle = '#609330';
          ctx.fillRect(mx, tier.y - 2, 8, 4);
          ctx.fillStyle = '#9dd252';
          ctx.fillRect(mx + 1, tier.y - 3, 5, 3);
        }
      }
    });
    ctx.fillStyle = '#d4944e';
    ctx.fillRect(51, 22, 14, 22);
    ctx.fillStyle = '#fae0a4';
    ctx.fillRect(52, 22, 8, 22);
    ctx.fillRect(56, 10, 4, 12);
    ctx.fillRect(57, 4, 2, 6);
  });

  createCanvasTex(scene, 'pillar_broken', 48, 68, (ctx) => {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.4)';
    ctx.beginPath();
    ctx.ellipse(28, 60, 19, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    drawStoneBlock(ctx, 10, 46, 28, 14, '#f8d79b', '#cc8d4a', '#5c3b1f', 0.7, 3);
    ctx.fillStyle = '#4b3019';
    ctx.fillRect(14, 16, 20, 32);
    ctx.fillStyle = '#dc9e59';
    ctx.beginPath();
    ctx.moveTo(15, 46);
    ctx.lineTo(15, 18);
    ctx.lineTo(25, 12);
    ctx.lineTo(33, 21);
    ctx.lineTo(33, 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbe0a6';
    ctx.fillRect(16, 18, 6, 28);
    ctx.fillStyle = '#8b592d';
    ctx.fillRect(28, 22, 5, 24);
    ctx.fillStyle = '#8ec24a';
    ctx.fillRect(16, 14, 8, 4);
  });

  createCanvasTex(scene, 'sealed_door', 48, 72, (ctx) => {
    ctx.fillStyle = '#4e331c';
    ctx.fillRect(0, 0, 48, 72);
    drawStoneBlock(ctx, 3, 3, 42, 66, '#f0c27d', '#bb7f42', '#4e331c', 0.4, 8);
    ctx.strokeStyle = '#442b16';
    ctx.lineWidth = 2;
    ctx.strokeRect(7, 7, 34, 58);
    ctx.beginPath();
    ctx.arc(24, 36, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#f7d265';
    ctx.beginPath();
    ctx.arc(24, 36, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  createCanvasTex(scene, 'open_door_arch', 48, 72, (ctx) => {
    drawStoneBlock(ctx, 0, 0, 48, 14, '#fae0a4', '#c98b49', '#4e331c', 0.8, 1);
    ctx.fillStyle = '#754d2a';
    ctx.fillRect(0, 14, 8, 58);
    ctx.fillRect(40, 14, 8, 58);
    ctx.fillStyle = 'rgba(244, 198, 95, 0.25)';
    ctx.fillRect(8, 14, 32, 58);
  });

  // 8. Lush Sunlit Trees (Neem, Banyan, and Conifer/Ashoka Spire)
  createCanvasTex(scene, 'tree_neem', 96, 108, (ctx) => {
    ctx.fillStyle = 'rgba(18, 22, 10, 0.4)';
    ctx.beginPath();
    ctx.ellipse(54, 94, 32, 12, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a311d';
    ctx.fillRect(40, 56, 14, 36);
    ctx.fillStyle = '#7a5232';
    ctx.fillRect(41, 56, 6, 35);
    drawFoliageCluster(ctx, 48, 44, 24, '#243f1a', '#48762c', '#74aa3d', '#98cb4e');
    drawFoliageCluster(ctx, 29, 48, 18, '#243f1a', '#518131', '#81b844', '#a8da58');
    drawFoliageCluster(ctx, 66, 49, 17, '#1f3616', '#3d6625', '#689b37', '#89be47');
    drawFoliageCluster(ctx, 46, 26, 20, '#2a481e', '#5a8c36', '#8dc34a', '#b3e362');
  });

  createCanvasTex(scene, 'tree_banyan', 148, 148, (ctx) => {
    ctx.fillStyle = 'rgba(18, 22, 10, 0.42)';
    ctx.beginPath();
    ctx.ellipse(82, 126, 58, 17, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#48301c';
    ctx.fillRect(60, 68, 26, 56);
    ctx.fillRect(38, 76, 8, 44);
    ctx.fillRect(102, 76, 8, 44);
    ctx.fillStyle = '#7a5232';
    ctx.fillRect(62, 68, 9, 54);
    drawFoliageCluster(ctx, 74, 58, 40, '#213917', '#45712a', '#6fa43a', '#92c54b');
    drawFoliageCluster(ctx, 40, 62, 27, '#243f1a', '#518031', '#80b543', '#a5d756');
    drawFoliageCluster(ctx, 106, 63, 26, '#1d3214', '#3b6224', '#639535', '#82b744');
    drawFoliageCluster(ctx, 72, 34, 32, '#29461d', '#5a8c36', '#8dc34a', '#b5e564');
  });

  createCanvasTex(scene, 'tree_spire', 72, 116, (ctx) => {
    ctx.fillStyle = 'rgba(18, 22, 10, 0.38)';
    ctx.beginPath();
    ctx.ellipse(42, 104, 22, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#472f1b';
    ctx.fillRect(31, 78, 10, 26);
    const tiers = [
      [36, 72, 24, 20],
      [36, 54, 20, 20],
      [36, 36, 15, 18],
      [36, 20, 10, 16]
    ];
    for (const [cx, cy, w, h] of tiers) {
      ctx.fillStyle = '#28451b';
      ctx.beginPath();
      ctx.moveTo(cx, cy - h);
      ctx.lineTo(cx + w, cy + 8);
      ctx.lineTo(cx - w, cy + 8);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#629734';
      ctx.beginPath();
      ctx.moveTo(cx, cy - h);
      ctx.lineTo(cx + w * 0.25, cy + 6);
      ctx.lineTo(cx - w * 0.85, cy + 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#99cf4f';
      ctx.beginPath();
      ctx.moveTo(cx, cy - h);
      ctx.lineTo(cx - 2, cy + 2);
      ctx.lineTo(cx - w * 0.65, cy + 4);
      ctx.closePath();
      ctx.fill();
    }
  });

  createCanvasTex(scene, 'rock_sandstone', 48, 44, (ctx) => {
    ctx.fillStyle = 'rgba(20, 13, 7, 0.36)';
    ctx.beginPath();
    ctx.ellipse(27, 36, 19, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6f4826';
    ctx.beginPath();
    ctx.moveTo(7, 34);
    ctx.lineTo(13, 15);
    ctx.lineTo(29, 11);
    ctx.lineTo(41, 24);
    ctx.lineTo(38, 35);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e0a35b';
    ctx.beginPath();
    ctx.moveTo(13, 16);
    ctx.lineTo(28, 12);
    ctx.lineTo(32, 22);
    ctx.lineTo(14, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7bb03f';
    ctx.fillRect(9, 28, 9, 6);
    ctx.fillStyle = '#a5d756';
    ctx.fillRect(10, 27, 5, 3);
  });

  createCanvasTex(scene, 'plant_fern', 34, 34, (ctx) => {
    ctx.fillStyle = '#335822';
    ctx.beginPath();
    ctx.ellipse(17, 22, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8ec24a';
    ctx.beginPath();
    ctx.moveTo(17, 23);
    ctx.lineTo(5, 10);
    ctx.lineTo(14, 15);
    ctx.lineTo(17, 4);
    ctx.lineTo(20, 15);
    ctx.lineTo(29, 10);
    ctx.closePath();
    ctx.fill();
  });

  createCanvasTex(scene, 'lotus_pad', 28, 24, (ctx) => {
    ctx.fillStyle = '#4c8839';
    ctx.beginPath();
    ctx.ellipse(14, 13, 10, 7, 0, 0.25, Math.PI * 2 - 0.15);
    ctx.fill();
    ctx.fillStyle = '#f8c4ca';
    ctx.beginPath();
    ctx.arc(15, 11, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // 9. POI & Artifact World Sprites
  createCanvasTex(scene, 'poi_pottery', 40, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.38)';
    ctx.beginPath();
    ctx.ellipse(22, 32, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c45033';
    ctx.beginPath();
    ctx.moveTo(10, 14);
    ctx.lineTo(29, 13);
    ctx.lineTo(26, 30);
    ctx.lineTo(13, 29);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f7d2ab';
    ctx.fillRect(12, 18, 14, 2);
    ctx.fillRect(13, 23, 12, 2);
  });

  createCanvasTex(scene, 'poi_map', 40, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.38)';
    ctx.fillRect(9, 28, 25, 6);
    ctx.fillStyle = '#754e2a';
    ctx.fillRect(7, 12, 26, 20);
    ctx.fillStyle = '#f5e2bc';
    ctx.fillRect(9, 14, 22, 16);
    ctx.fillStyle = '#9e3e28';
    ctx.fillRect(13, 20, 14, 2);
    ctx.fillRect(24, 17, 3, 3);
  });

  createCanvasTex(scene, 'poi_seal', 40, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.38)';
    ctx.beginPath();
    ctx.ellipse(21, 32, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8bd9e';
    ctx.fillRect(11, 12, 18, 18);
    ctx.fillStyle = '#faf3e6';
    ctx.fillRect(12, 13, 16, 15);
    ctx.fillStyle = '#6b5338';
    ctx.fillRect(15, 16, 10, 2);
    ctx.fillRect(16, 20, 8, 5);
  });

  createCanvasTex(scene, 'poi_statue', 48, 64, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.4)';
    ctx.beginPath();
    ctx.ellipse(27, 57, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    drawStoneBlock(ctx, 10, 44, 28, 12, '#f4ca89', '#c78947', '#5a3a1e', 0.6, 5);
    ctx.fillStyle = '#dc9c55';
    ctx.fillRect(16, 24, 16, 22);
    ctx.fillStyle = '#fad08f';
    ctx.fillRect(17, 24, 6, 20);
    ctx.beginPath();
    ctx.arc(24, 17, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6d4522';
    ctx.fillRect(18, 28, 12, 3);
  });

  createCanvasTex(scene, 'poi_medallion', 40, 40, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.35)';
    ctx.beginPath();
    ctx.ellipse(21, 31, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d99e54';
    ctx.beginPath();
    ctx.arc(20, 21, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fce7b8';
    ctx.beginPath();
    ctx.arc(20, 21, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4b54f';
    ctx.beginPath();
    ctx.arc(20, 21, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  createCanvasTex(scene, 'poi_kund', 48, 56, (ctx) => {
    drawStoneBlock(ctx, 8, 14, 32, 36, '#f2c785', '#bc8040', '#5a3a1e', 0.5, 4);
    drawStoneBlock(ctx, 10, 10, 28, 8, '#fae0a4', '#d89a53', '#5a3a1e', 0.7, 9);
    ctx.fillStyle = '#2ea9b7';
    ctx.fillRect(15, 22, 18, 20);
    ctx.fillStyle = '#9bf3f8';
    ctx.fillRect(18, 28, 12, 2);
  });

  createCanvasTex(scene, 'poi_pillar', 48, 78, (ctx) => {
    ctx.fillStyle = 'rgba(20, 12, 6, 0.42)';
    ctx.beginPath();
    ctx.ellipse(27, 70, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    drawStoneBlock(ctx, 10, 56, 28, 12, '#f6cf8f', '#c28342', '#5a3a1e', 0.6, 2);
    ctx.fillStyle = '#dc9d56';
    ctx.fillRect(16, 14, 16, 44);
    ctx.fillStyle = '#fbe0a4';
    ctx.fillRect(17, 14, 6, 44);
    drawStoneBlock(ctx, 14, 8, 20, 8, '#fce6b0', '#dfa259', '#644021', 0.3, 6);
    ctx.fillStyle = '#56361a';
    for (let y = 21; y <= 46; y += 6) {
      ctx.fillRect(19, y, 10, 2);
    }
    ctx.fillStyle = '#f7d164';
    ctx.fillRect(21, 10, 6, 4);
  });

  createCanvasTex(scene, 'poi_mechanism', 48, 56, (ctx) => {
    ctx.fillStyle = 'rgba(20, 14, 8, 0.42)';
    ctx.beginPath();
    ctx.ellipse(27, 49, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    drawStoneBlock(ctx, 10, 22, 28, 26, '#efc07c', '#b7793b', '#56371c', 0.5, 4);
    drawStoneBlock(ctx, 12, 14, 24, 12, '#fae0a2', '#d79952', '#56371c', 0.3, 7);
    ctx.fillStyle = '#f7cf62';
    ctx.beginPath();
    ctx.arc(24, 20, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e331c';
    ctx.fillRect(22, 18, 4, 4);
  });

  createCanvasTex(scene, 'poi_astrolabe', 56, 68, (ctx) => {
    // Warm aura behind The Sun Relic
    const grad = ctx.createRadialGradient(28, 22, 3, 28, 22, 26);
    grad.addColorStop(0, 'rgba(255, 225, 110, 0.72)');
    grad.addColorStop(1, 'rgba(255, 200, 70, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 56, 52);

    // Ornate sandstone pedestal
    drawStoneBlock(ctx, 11, 44, 34, 20, '#eec07d', '#b37639', '#4a2e18', 0.35, 1);
    drawStoneBlock(ctx, 14, 38, 28, 8, '#fae0a4', '#d89b54', '#4a2e18', 0.2, 2);

    // Golden Sun Relic wheel with spokes & outer rays
    ctx.fillStyle = '#8b5716';
    ctx.fillRect(25, 31, 6, 8);
    ctx.strokeStyle = '#ffdf78';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(28, 20, 12, 0, Math.PI * 2);
    ctx.stroke();

    // Solar spokes & cardinal finials
    ctx.strokeStyle = '#e5a432';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 4);
    ctx.lineTo(28, 36);
    ctx.moveTo(12, 20);
    ctx.lineTo(44, 20);
    ctx.moveTo(18, 10);
    ctx.lineTo(38, 30);
    ctx.moveTo(38, 10);
    ctx.lineTo(18, 30);
    ctx.stroke();

    ctx.fillStyle = '#fff0a8';
    ctx.beginPath();
    ctx.arc(28, 20, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // 9b. Lost Sun Temple Architectural & Camp Setpieces
  createCanvasTex(scene, 'expedition_tent', 132, 112, (ctx) => {
    // Ground shadow
    ctx.fillStyle = 'rgba(18, 12, 6, 0.38)';
    ctx.beginPath();
    ctx.ellipse(68, 98, 58, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden ridge pole & side stakes
    ctx.fillStyle = '#5c3b1e';
    ctx.fillRect(62, 10, 6, 88);
    ctx.fillRect(10, 72, 4, 26);
    ctx.fillRect(116, 72, 4, 26);

    // Cream-tan weathered canvas roof & sides
    ctx.fillStyle = '#b99f77';
    ctx.beginPath();
    ctx.moveTo(65, 14);
    ctx.lineTo(122, 74);
    ctx.lineTo(112, 96);
    ctx.lineTo(18, 96);
    ctx.lineTo(8, 74);
    ctx.closePath();
    ctx.fill();

    // Sunlit left canvas slope
    ctx.fillStyle = '#ebd6b0';
    ctx.beginPath();
    ctx.moveTo(65, 14);
    ctx.lineTo(8, 74);
    ctx.lineTo(54, 96);
    ctx.lineTo(65, 96);
    ctx.closePath();
    ctx.fill();

    // Tent interior dark opening
    ctx.fillStyle = '#332215';
    ctx.beginPath();
    ctx.moveTo(65, 38);
    ctx.lineTo(46, 96);
    ctx.lineTo(84, 96);
    ctx.closePath();
    ctx.fill();

    // Crimson sun-banner flap on tent
    ctx.fillStyle = '#9c3228';
    ctx.fillRect(72, 46, 16, 26);
    ctx.fillStyle = '#e8ba54';
    ctx.beginPath();
    ctx.arc(80, 58, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Rope tie-downs
    ctx.strokeStyle = '#735436';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(10, 74);
    ctx.lineTo(2, 92);
    ctx.moveTo(120, 74);
    ctx.lineTo(128, 92);
    ctx.stroke();
  });

  createCanvasTex(scene, 'campfire_cauldron', 52, 56, (ctx) => {
    ctx.fillStyle = 'rgba(18, 12, 6, 0.35)';
    ctx.beginPath();
    ctx.ellipse(26, 46, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stone ring
    const stones = [[14,42],[22,45],[31,44],[36,39],[12,38]];
    for (const [sx, sy] of stones) {
      drawStoneBlock(ctx, sx, sy, 8, 6, '#d9b584', '#9f784f', '#4e3520', 0, sx);
    }
    // Embers
    ctx.fillStyle = '#d94d1a';
    ctx.fillRect(19, 39, 14, 5);
    ctx.fillStyle = '#ffae38';
    ctx.fillRect(22, 37, 8, 4);
    // Wooden tripod & hanging cauldron
    ctx.strokeStyle = '#5c3b1e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(26, 6);
    ctx.lineTo(10, 44);
    ctx.moveTo(26, 6);
    ctx.lineTo(42, 44);
    ctx.moveTo(26, 6);
    ctx.lineTo(26, 22);
    ctx.stroke();
    ctx.fillStyle = '#2d2926';
    ctx.beginPath();
    ctx.arc(26, 28, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#524b45';
    ctx.fillRect(20, 21, 12, 3);
  });

  createCanvasTex(scene, 'torch_brazier', 36, 48, (ctx) => {
    ctx.fillStyle = 'rgba(18, 12, 6, 0.38)';
    ctx.beginPath();
    ctx.ellipse(18, 42, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    drawStoneBlock(ctx, 8, 24, 20, 18, '#ecc080', '#b3763a', '#4a2e18', 0.4, 3);
    drawStoneBlock(ctx, 5, 16, 26, 10, '#fae0a4', '#d1924e', '#4a2e18', 0.2, 6);
    ctx.fillStyle = '#4e2513';
    ctx.fillRect(9, 14, 18, 4);
    ctx.fillStyle = '#f26d21';
    ctx.fillRect(12, 11, 12, 4);
  });

  createCanvasTex(scene, 'flame_glow', 36, 36, (ctx) => {
    const grad = ctx.createRadialGradient(18, 18, 2, 18, 18, 18);
    grad.addColorStop(0, 'rgba(255, 240, 140, 0.95)');
    grad.addColorStop(0.4, 'rgba(255, 150, 45, 0.72)');
    grad.addColorStop(1, 'rgba(255, 95, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 36, 36);
    ctx.fillStyle = '#ffea80';
    ctx.beginPath();
    ctx.moveTo(18, 7);
    ctx.lineTo(24, 21);
    ctx.lineTo(12, 21);
    ctx.closePath();
    ctx.fill();
  });

  createCanvasTex(scene, 'sun_banner', 24, 48, (ctx) => {
    ctx.fillStyle = '#4f321a';
    ctx.fillRect(2, 2, 20, 4);
    ctx.fillStyle = '#992d24';
    ctx.beginPath();
    ctx.moveTo(4, 6);
    ctx.lineTo(20, 6);
    ctx.lineTo(20, 44);
    ctx.lineTo(12, 37);
    ctx.lineTo(4, 44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8ba54';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(6, 9, 12, 26);
    ctx.beginPath();
    ctx.arc(12, 20, 4.5, 0, Math.PI * 2);
    ctx.stroke();
  });

  createCanvasTex(scene, 'stone_guardian_relief', 96, 112, (ctx) => {
    ctx.fillStyle = 'rgba(18, 12, 6, 0.42)';
    ctx.beginPath();
    ctx.ellipse(50, 98, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Mossy sandstone backing block
    drawStoneBlock(ctx, 10, 18, 76, 80, '#d9a466', '#9e6a37', '#442b17', 0.85, 9);
    // Serene carved guardian face
    ctx.fillStyle = '#b9854c';
    ctx.beginPath();
    ctx.ellipse(48, 56, 26, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2b578';
    ctx.beginPath();
    ctx.ellipse(45, 54, 21, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    // Crown & forehead tilak/emblem
    drawStoneBlock(ctx, 28, 22, 40, 14, '#f3ca8c', '#c88c4b', '#52341b', 0.9, 4);
    ctx.fillStyle = '#624124';
    ctx.fillRect(34, 50, 10, 3);
    ctx.fillRect(52, 50, 10, 3);
    ctx.fillRect(46, 52, 4, 12);
    ctx.fillRect(40, 70, 16, 3);
    // Lush moss crown
    ctx.fillStyle = '#5c8f31';
    ctx.fillRect(22, 15, 48, 8);
    ctx.fillStyle = '#92c74d';
    ctx.fillRect(26, 13, 34, 5);
  });

  createCanvasTex(scene, 'excavation_pit', 144, 96, (ctx) => {
    // Dark sunken earth pit
    ctx.fillStyle = '#54351d';
    ctx.fillRect(8, 10, 128, 76);
    ctx.fillStyle = '#754d2b';
    ctx.fillRect(12, 14, 120, 68);
    ctx.fillStyle = '#916137';
    ctx.fillRect(16, 22, 112, 56);
    // Half-buried carved sun-disc stone
    ctx.fillStyle = '#c49257';
    ctx.beginPath();
    ctx.arc(74, 52, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#694322';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(74, 52, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ebd09a';
    ctx.beginPath();
    ctx.arc(74, 52, 6, 0, Math.PI * 2);
    ctx.fill();
    // Dirt cover over bottom corner of disc
    ctx.fillStyle = '#754d2b';
    ctx.fillRect(44, 64, 62, 18);
  });

  createCanvasTex(scene, 'waterfall_cascade', 96, 120, (ctx) => {
    // Rocky cliff ledge
    drawStoneBlock(ctx, 0, 0, 96, 28, '#d9a466', '#946233', '#422915', 0.9, 5);
    // Turquoise waterfall sheet
    ctx.fillStyle = '#2998a8';
    ctx.fillRect(18, 22, 60, 92);
    ctx.fillStyle = '#5ad4de';
    ctx.fillRect(24, 22, 12, 90);
    ctx.fillRect(44, 22, 16, 90);
    ctx.fillStyle = '#c4fbff';
    ctx.fillRect(28, 24, 5, 84);
    ctx.fillRect(49, 24, 6, 84);
    // Foam splash at bottom
    ctx.fillStyle = '#e5feff';
    ctx.beginPath();
    ctx.ellipse(48, 112, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  createCanvasTex(scene, 'ambient_mist', 180, 72, (ctx) => {
    const grad = ctx.createRadialGradient(90, 36, 8, 90, 36, 86);
    grad.addColorStop(0, 'rgba(246, 236, 206, 0.22)');
    grad.addColorStop(1, 'rgba(246, 236, 206, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 180, 72);
  });

  createCanvasTex(scene, 'warm_light_halo', 120, 120, (ctx) => {
    const grad = ctx.createRadialGradient(60, 60, 4, 60, 60, 58);
    grad.addColorStop(0, 'rgba(255, 198, 86, 0.34)');
    grad.addColorStop(0.5, 'rgba(255, 145, 45, 0.14)');
    grad.addColorStop(1, 'rgba(255, 120, 30, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 120, 120);
  });

  createCanvasTex(scene, 'temple_arch_facade', 128, 128, (ctx) => {
    // Deep carved sandstone arch surrounding the temple entrance
    ctx.fillStyle = 'rgba(20, 12, 6, 0.38)';
    ctx.fillRect(10, 114, 108, 14);
    // Left & right carved stone pilasters
    drawStoneBlock(ctx, 14, 34, 24, 82, '#ecc080', '#b87d40', '#3d2412', 0.6, 2);
    drawStoneBlock(ctx, 90, 34, 24, 82, '#ecc080', '#b87d40', '#3d2412', 0.6, 5);
    // Pilaster vertical flutes & lotus bases
    drawStoneBlock(ctx, 10, 100, 32, 18, '#fae0a4', '#cf924f', '#3d2412', 0.4, 3);
    drawStoneBlock(ctx, 86, 100, 32, 18, '#fae0a4', '#cf924f', '#3d2412', 0.4, 6);
    // Stepped ornate lintel & Indian architrave
    drawStoneBlock(ctx, 8, 22, 112, 18, '#fbe2aa', '#d69952', '#3d2412', 0.85, 8);
    drawStoneBlock(ctx, 24, 10, 80, 14, '#fae0a4', '#c98a47', '#3d2412', 0.9, 9);
    // Central solar medallion carving above doorway
    ctx.fillStyle = '#e5b24d';
    ctx.beginPath();
    ctx.arc(64, 28, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4e2f16';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Moss & hanging vines draped along top cornice
    ctx.fillStyle = '#5c8f31';
    ctx.fillRect(14, 18, 26, 6);
    ctx.fillRect(88, 18, 24, 6);
    ctx.fillStyle = '#90c74d';
    ctx.fillRect(18, 16, 18, 4);
    ctx.fillRect(92, 16, 16, 4);
  });

  createCanvasTex(scene, 'temple_stairs', 64, 72, (ctx) => {
    // Stepped sandstone staircase leading east out of the temple entrance
    for (let s = 0; s < 4; s++) {
      const sx = s * 14;
      drawStoneBlock(ctx, sx, 4, 15, 64, '#fae0a4', '#d4944d', '#4f321b', 0.35, s + 1);
      ctx.fillStyle = 'rgba(25, 15, 8, 0.22)';
      ctx.fillRect(sx + 12, 4, 3, 64);
    }
  });

  createCanvasTex(scene, 'banner_rack', 52, 78, (ctx) => {
    ctx.fillStyle = 'rgba(18, 12, 6, 0.36)';
    ctx.beginPath();
    ctx.ellipse(26, 70, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wooden frame posts & crossbar
    ctx.fillStyle = '#452b17';
    ctx.fillRect(6, 12, 7, 58);
    ctx.fillRect(39, 12, 7, 58);
    ctx.fillStyle = '#754c29';
    ctx.fillRect(7, 13, 4, 56);
    ctx.fillRect(40, 13, 4, 56);
    ctx.fillStyle = '#5c3b1e';
    ctx.fillRect(2, 14, 48, 6);
    // Crimson sun-wheel banner
    ctx.fillStyle = '#992d24';
    ctx.beginPath();
    ctx.moveTo(14, 20);
    ctx.lineTo(38, 20);
    ctx.lineTo(38, 62);
    ctx.lineTo(26, 54);
    ctx.lineTo(14, 62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e8ba54';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(17, 23, 18, 30);
    ctx.beginPath();
    ctx.arc(26, 36, 5.5, 0, Math.PI * 2);
    ctx.stroke();
  });

  createCanvasTex(scene, 'camp_crate_stack', 52, 48, (ctx) => {
    ctx.fillStyle = 'rgba(18, 12, 6, 0.38)';
    ctx.beginPath();
    ctx.ellipse(26, 42, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const drawCrate = (x, y, s) => {
      ctx.fillStyle = '#331f10';
      ctx.fillRect(x, y, s, s);
      ctx.fillStyle = '#a6713f';
      ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
      ctx.fillStyle = '#c98f55';
      ctx.fillRect(x + 2, y + 2, s - 4, 5);
      ctx.strokeStyle = '#5c3a1d';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 3, y + 3, s - 6, s - 6);
      ctx.beginPath();
      ctx.moveTo(x + 3, y + 3);
      ctx.lineTo(x + s - 3, y + s - 3);
      ctx.stroke();
    };
    drawCrate(4, 18, 22);
    drawCrate(25, 20, 22);
    drawCrate(14, 4, 20);
  });

  createCanvasTex(scene, 'particle_mote', 12, 12, (ctx) => {
    const grad = ctx.createRadialGradient(6, 6, 0, 6, 6, 6);
    grad.addColorStop(0, 'rgba(255, 232, 155, 0.95)');
    grad.addColorStop(1, 'rgba(255, 232, 155, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 12, 12);
  });

  if (!scene.textures.exists('player_sheet')) {
    const fw = 48;
    const fh = 56;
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

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        canvasTex.add(row * 3 + col, 0, col * fw, row * fh, fw, fh);
      }
    }
  }
}

function drawExplorerFrame(ctx, ox, oy, dir, stepFrame) {
  const bob = stepFrame === 1 || stepFrame === 2 ? -1 : 0;
  const leftLegOffset = stepFrame === 1 ? -2 : stepFrame === 2 ? 2 : 0;
  const rightLegOffset = stepFrame === 1 ? 2 : stepFrame === 2 ? -2 : 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(18, 12, 6, 0.4)';
  ctx.beginPath();
  ctx.ellipse(ox + 24, oy + 50, 12, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outlined boots
  ctx.fillStyle = '#24140a';
  if (dir === 'left' || dir === 'right') {
    ctx.fillRect(ox + 18 + leftLegOffset, oy + 40, 7, 10);
    ctx.fillRect(ox + 23 + rightLegOffset, oy + 40, 7, 10);
    ctx.fillStyle = '#5c3922';
    ctx.fillRect(ox + 19 + leftLegOffset, oy + 41, 5, 7);
    ctx.fillRect(ox + 24 + rightLegOffset, oy + 41, 5, 7);
  } else {
    ctx.fillRect(ox + 15, oy + 40 + Math.min(0, leftLegOffset), 7, 10);
    ctx.fillRect(ox + 26, oy + 40 + Math.min(0, rightLegOffset), 7, 10);
    ctx.fillStyle = '#5c3922';
    ctx.fillRect(ox + 16, oy + 41 + Math.min(0, leftLegOffset), 5, 7);
    ctx.fillRect(ox + 27, oy + 41 + Math.min(0, rightLegOffset), 5, 7);
  }

  // Crimson & gold adventurer tunic with crisp dark outline
  ctx.fillStyle = '#24140a';
  ctx.fillRect(ox + 13, oy + 25 + bob, 22, 17);
  ctx.fillStyle = '#9e3326';
  ctx.fillRect(ox + 14, oy + 26 + bob, 20, 15);
  ctx.fillStyle = '#ba4535';
  ctx.fillRect(ox + 15, oy + 26 + bob, 11, 13);
  // Gold collar & belt trim
  ctx.fillStyle = '#f0c778';
  ctx.fillRect(ox + 18, oy + 26 + bob, 12, 3);
  ctx.fillRect(ox + 14, oy + 36 + bob, 20, 2);

  // Leather satchel
  ctx.fillStyle = '#24140a';
  if (dir === 'left') {
    ctx.fillRect(ox + 25, oy + 29 + bob, 9, 11);
    ctx.fillStyle = '#85532a';
    ctx.fillRect(ox + 26, oy + 30 + bob, 7, 9);
  } else if (dir === 'right') {
    ctx.fillRect(ox + 14, oy + 29 + bob, 9, 11);
    ctx.fillStyle = '#85532a';
    ctx.fillRect(ox + 15, oy + 30 + bob, 7, 9);
  } else {
    ctx.fillRect(ox + 29, oy + 30 + bob, 7, 10);
    ctx.fillStyle = '#85532a';
    ctx.fillRect(ox + 30, oy + 31 + bob, 5, 8);
  }

  // Arms
  ctx.fillStyle = '#24140a';
  if (dir === 'down' || dir === 'up') {
    ctx.fillRect(ox + 10, oy + 27 + bob + (stepFrame === 1 ? 1 : 0), 4, 11);
    ctx.fillRect(ox + 34, oy + 27 + bob + (stepFrame === 2 ? 1 : 0), 4, 11);
    ctx.fillStyle = '#efc095';
    ctx.fillRect(ox + 11, oy + 28 + bob + (stepFrame === 1 ? 1 : 0), 2, 8);
    ctx.fillRect(ox + 35, oy + 28 + bob + (stepFrame === 2 ? 1 : 0), 2, 8);
  } else {
    ctx.fillRect(ox + 20 + (stepFrame === 1 ? 2 : -1), oy + 28 + bob, 7, 10);
    ctx.fillStyle = '#efc095';
    ctx.fillRect(ox + 21 + (stepFrame === 1 ? 2 : -1), oy + 29 + bob, 5, 8);
  }

  // Ponytail behind head
  if (dir === 'left' || dir === 'down' || dir === 'up') {
    ctx.fillStyle = '#24140a';
    ctx.beginPath();
    ctx.arc(ox + (dir === 'left' ? 33 : 30), oy + 19 + bob, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#522c16';
    ctx.beginPath();
    ctx.arc(ox + (dir === 'left' ? 33 : 30), oy + 19 + bob, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (dir === 'right') {
    ctx.fillStyle = '#24140a';
    ctx.beginPath();
    ctx.arc(ox + 15, oy + 19 + bob, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#522c16';
    ctx.beginPath();
    ctx.arc(ox + 15, oy + 19 + bob, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head & expressive hair
  ctx.fillStyle = '#24140a';
  ctx.beginPath();
  ctx.arc(ox + 24, oy + 16 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c39a';
  ctx.beginPath();
  ctx.arc(ox + 24, oy + 17 + bob, 9, 0, Math.PI * 2);
  ctx.fill();

  // Hair cap
  ctx.fillStyle = '#522c16';
  ctx.beginPath();
  ctx.arc(ox + 24, oy + 13 + bob, 9.5, Math.PI, Math.PI * 2);
  ctx.fill();
  if (dir === 'up') {
    ctx.fillRect(ox + 15, oy + 12 + bob, 18, 12);
  }

  // Eyes
  ctx.fillStyle = '#24140a';
  if (dir === 'down') {
    ctx.fillRect(ox + 19, oy + 17 + bob, 2.5, 3);
    ctx.fillRect(ox + 26, oy + 17 + bob, 2.5, 3);
  } else if (dir === 'left') {
    ctx.fillRect(ox + 17, oy + 17 + bob, 2.5, 3);
  } else if (dir === 'right') {
    ctx.fillRect(ox + 28, oy + 17 + bob, 2.5, 3);
  }
}
