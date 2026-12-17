// Paints the ground layer from seamless material swatches and the terrain
// fields, then slices it into textures. Runs once per page load; the resulting
// chunk textures are reused by the menu backdrop and the expedition itself.
import { WORLD_CONFIG } from '../data/locations.js';
import { FIELDS, mulberry } from './terrain.js';

export const CHUNK_W = 600;
export const CHUNK_H = 576;
const STEP = 8; // field sampling resolution, bilinearly interpolated
const MAT = 256;
const SLOT = { forest: [0, 0], grass: [1, 0], dirt: [2, 0], flag: [0, 1], plaza: [1, 1] };

function makeNoise(size, cell, seed) {
  const rnd = mulberry(seed);
  const out = new Float32Array(size * size);
  let amp = 1;
  let total = 0;
  for (let c = cell; c >= 4; c = Math.floor(c / 2)) {
    const n = Math.round(size / c);
    const g = Float32Array.from({ length: n * n }, () => rnd() - 0.5);
    for (let y = 0; y < size; y++) {
      const gy = (y * n) / size;
      const y0 = Math.floor(gy);
      const fy = (gy - y0) ** 2 * (3 - 2 * (gy - y0));
      for (let x = 0; x < size; x++) {
        const gx = (x * n) / size;
        const x0 = Math.floor(gx);
        const fx = (gx - x0) ** 2 * (3 - 2 * (gx - x0));
        const x1 = (x0 + 1) % n;
        const y1 = (y0 + 1) % n;
        const top = g[y0 * n + x0] * (1 - fx) + g[y0 * n + x1] * fx;
        const bot = g[y1 * n + x0] * (1 - fx) + g[y1 * n + x1] * fx;
        out[y * size + x] += amp * (top * (1 - fy) + bot * fy);
      }
    }
    total += amp;
    amp *= 0.6;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

let fieldCache = null;
function sampledFields() {
  if (fieldCache) return fieldCache;
  const cols = WORLD_CONFIG.width / STEP + 2;
  const rows = WORLD_CONFIG.height / STEP + 2;
  fieldCache = { cols };
  for (const [k, fn] of Object.entries(FIELDS)) {
    const a = new Float32Array(cols * rows);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) a[r * cols + c] = fn(c * STEP, r * STEP);
    fieldCache[k] = a;
  }
  return fieldCache;
}

/**
 * @param {Phaser.Scene} scene
 * @param {Array} shadows  [x, y, w, h] contact shadows under placed props
 * @param {Array} decor    [frame, x, y, flip] non-blocking details baked into the ground
 */
export function composeGround(scene, shadows, decor) {
  if (scene.textures.exists('ground_0_0')) return;
  const { width, height } = WORLD_CONFIG;
  const src = scene.textures.get('ground_materials').getSourceImage();
  const mc = document.createElement('canvas');
  mc.width = src.width;
  mc.height = src.height;
  const mctx = mc.getContext('2d', { willReadFrequently: true });
  mctx.drawImage(src, 0, 0);
  const mats = {};
  for (const [k, [c, r]] of Object.entries(SLOT)) {
    mats[k] = new Uint32Array(mctx.getImageData(c * MAT, r * MAT, MAT, MAT).data.buffer);
  }

  const f = sampledFields();
  const { cols } = f;
  // Bilinear interpolation state, updated per pixel (kept outside the loop to avoid allocations)
  let i = 0;
  let a = 0;
  let b = 0;
  let c = 0;
  let d = 0;
  const at = (arr) => arr[i] * a + arr[i + 1] * b + arr[i + cols] * c + arr[i + cols + 1] * d;
  const nBig = makeNoise(256, 64, 11);
  const nFine = makeNoise(256, 16, 23);

  const atlas = scene.textures.get('temple');
  const drawFrame = (ctx, name, x, y, flip, alpha = 1, w = null, h = null) => {
    const fr = atlas.get(name);
    const dw = w ?? fr.cutWidth;
    const dh = h ?? fr.cutHeight;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(x), Math.round(y));
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(fr.source.image, fr.cutX, fr.cutY, fr.cutWidth, fr.cutHeight, -Math.round(dw / 2), -dh, dw, dh);
    ctx.restore();
  };

  for (let cy = 0; cy * CHUNK_H < height; cy++) {
    for (let cx = 0; cx * CHUNK_W < width; cx++) {
      const tex = scene.textures.createCanvas(`ground_${cx}_${cy}`, CHUNK_W, CHUNK_H);
      const ctx = tex.getContext();
      ctx.imageSmoothingEnabled = false;
      const img = ctx.createImageData(CHUNK_W, CHUNK_H);
      const px = new Uint32Array(img.data.buffer);

      for (let y = 0; y < CHUNK_H; y++) {
        const wy = cy * CHUNK_H + y;
        const r0 = Math.floor(wy / STEP);
        const fy = wy / STEP - r0;
        for (let x = 0; x < CHUNK_W; x++) {
          const wx = cx * CHUNK_W + x;
          const c0 = Math.floor(wx / STEP);
          const fx = wx / STEP - c0;
          i = r0 * cols + c0;
          const mi = ((wy & 255) << 8) | (wx & 255);
          if (f.openArea[i] > 60 && f.water[i] > 40) {
            px[y * CHUNK_W + x] = mats.forest[mi]; // deep forest: nothing to blend
            continue;
          }
          a = (1 - fx) * (1 - fy);
          b = fx * (1 - fy);
          c = (1 - fx) * fy;
          d = fx * fy;

          const n1 = nBig[mi];
          const n2 = nFine[mi];
          const rough = n1 * 46 + n2 * 22;

          const tank = at(f.tank);
          const w = tank < 30 ? tank : at(f.water) + n2 * 12;
          if (w < 0) {
            // Leave a hole: the animated water layer below shows through, with a dark bank
            const depth = -w;
            px[y * CHUNK_W + x] = depth < 2 ? 0xff1d1512 : depth < 8 ? 0x70281a10 : depth < 14 ? 0x30281a10 : 0;
            continue;
          }

          const open = at(f.openArea) + rough * 0.5;
          const drt = at(f.dirt) + rough;
          let col;
          let k = 1;
          const plz = at(f.plaza) + rough * 0.45;
          const flg = at(f.flagstone) + rough * 1.5;
          if (plz < 0) {
            col = mats.plaza[mi];
            if (plz > -3) k = 0.66;
          } else if (flg < 0) {
            col = mats.flag[mi];
            if (flg > -4) k = 0.8;
          } else if (drt < 0 && open < 4) {
            col = mats.dirt[mi];
            if (drt > -3) k = 0.74;
            else if (drt > -9) k = 0.9;
          } else if (open > 6) {
            col = mats.forest[mi];
            if (open < 12) k = 1.25;
          } else {
            col = mats.grass[mi];
            if (plz < 3 || flg < 2 || drt < 2) k = 0.7;
            else if (drt < 6) k = 1.14;
            else if (open > -34) k = 1 - (open + 34) * 0.009;
          }
          if (tank < 26 && tank >= 0) {
            // Stepped stone rim of the Surya Kund
            col = mats.plaza[mi];
            const band = tank % 9;
            k = (band > 7.4 ? 0.45 : band < 1.4 ? 1.2 : 1) * (0.66 + tank * 0.014);
          } else if (w < 5) {
            k *= 0.62;
          }
          if (k !== 1) {
            const r = Math.min(255, (col & 255) * k);
            const g = Math.min(255, ((col >> 8) & 255) * k);
            const bl = Math.min(255, ((col >> 16) & 255) * (k < 1 ? k + (1 - k) * 0.18 : k));
            col = (255 << 24) | (bl << 16) | (g << 8) | r;
          }
          px[y * CHUNK_W + x] = col >>> 0;
        }
      }
      ctx.putImageData(img, 0, 0);

      const ox = cx * CHUNK_W;
      const oy = cy * CHUNK_H;
      const near = (x, y, m) => x > ox - m && x < ox + CHUNK_W + m && y > oy - m && y < oy + CHUNK_H + m;
      for (const [x, y, w, h] of shadows) {
        if (near(x, y, w)) drawFrame(ctx, 'shadow', x - ox, y - oy + h / 2, false, 1, w, h);
      }
      for (const [name, x, y, flip] of decor) {
        if (near(x, y, 170)) drawFrame(ctx, name, x - ox, y - oy, flip);
      }
      tex.refresh();
    }
  }
}

/** Soft multiply map: dappled clearings, cool forest shade, warm pools near fire. */
export function composeLight(scene, lights) {
  if (scene.textures.exists('light_map')) return;
  const { width, height } = WORLD_CONFIG;
  const w = width / STEP;
  const h = height / STEP;
  const tex = scene.textures.createCanvas('light_map', w, h);
  const ctx = tex.getContext();
  const img = ctx.createImageData(w, h);
  const noise = makeNoise(256, 32, 51);
  const { cols, openArea } = sampledFields();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const wx = x * STEP;
      const wy = y * STEP;
      const n = noise[((y & 255) << 8) | (x & 255)];
      const open = openArea[y * cols + x];
      const temple = Math.hypot((wx - 1150) / 260, (wy - 700) / 260) < 1 ? -60 : 0;
      let s = 1 - Math.max(0, Math.min(1, (open + temple + 70 + n * 60) / 210));
      s = s * s * (3 - 2 * s);
      let r = 112 + 143 * s;
      let g = 138 + 112 * s;
      let b = 160 + 72 * s;
      for (const [lx, ly, rad] of lights) {
        const d = Math.hypot(wx - lx, (wy - ly) * 1.2) / rad;
        if (d < 1) {
          const q = (1 - d) ** 1.4;
          r += (255 - r) * q;
          g += (250 - g) * q * 0.9;
          b += (225 - b) * q * 0.6;
        }
      }
      const i = (y * w + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = b;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  tex.refresh();
  tex.setFilter(0); // linear: this one should be smooth
}
