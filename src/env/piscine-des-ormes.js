import * as THREE from 'three';
import { MEDIUM_GLSL } from './medium.js';
import {
  addInstancedAshForest,
  ashMedium,
  createStructuredAshMaterials,
} from './structured-ash-tree.js';
import {
  PISCINE_TRANSFORM,
  PISCINE_SUN_LOCAL,
  PISCINE_SUN_WORLD,
  POOL_BOUNDS,
  WINDOW_Z_CENTERS,
  SKYLIGHT_Z_RANGES,
  worldToPiscineLocal,
  piscineLocalToWorld,
  getPoolFloorY,
  getVaultCeilingY,
  bakeCleanroomGIVolumes,
  traceTorchBounceHit,
  createPiscineShadowSystem,
  createPiscineMirrorSystem,
  createPiscineAtmospherePass,
  createPiscineAtmoBlurPass,
  PISCINE_GI_GLSL,
} from './piscine-gi.js';

export { PISCINE_TRANSFORM, worldToPiscineLocal, piscineLocalToWorld, PISCINE_SUN_WORLD };

// ============================================================================
// Afterlight · Piscine des Ormes — Coastal Historic Arched Bathhouse Pavilion
// Cleanroom Global Illumination, Dedicated Shadow Map & Planar Mirror Edition
// ============================================================================
// Perched on the sunlit Eastern Beach Headland of our volcanic tropical island
// (world center x = +56, y = +2.55, z = -130, rotY = +1.45 rad) so its 8 tall
// arched sunburst windows open directly onto the turquoise coral bay & ocean
// while its two-story arched colonnade nestles into the mossy volcanic cliffs.

export function getPiscineHeroViewpoint() {
  // Iconic Afterlight entrance framing: foreground sunlit deck, vintage red duffel bag,
  // colorful float rope, drain grate & curved rusted handrails at bottom; all 8 semicircular
  // sunburst arches + lifeguard chair + golden 10-blade starburst on left; deep recessed
  // tiled pool with dark glassy mirror puddles, diving tower & dolphin mural center;
  // two-story sunlit colonnade right!
  const camW = piscineLocalToWorld(1.72, 2.24, 14.65);
  const lookW = piscineLocalToWorld(-3.55, 0.92, -11.4);
  const dx = lookW.x - camW.x;
  const dy = lookW.y - camW.y;
  const dz = lookW.z - camW.z;
  return {
    name: 'Afterlight · Piscine des Ormes',
    pos: [camW.x, camW.y, camW.z],
    yaw: Math.atan2(-dx, -dz),
    pitch: Math.atan2(dy, Math.hypot(dx, dz)),
  };
}

function attachSharedUniforms(mat, sharedUniforms) {
  Object.assign(mat.uniforms, sharedUniforms);
  return mat;
}

function createRng(seed = 19340714) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. Procedural High-Resolution Canvas & Data PBR Textures
// ============================================================================
function makeCanvasTex(w, h, drawFn, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Seamless 256×256 4-channel tileable multi-octave noise texture (R,G,B,A)
 * Drives world-space dampness, peeling plaster, puddle edges, rust mottling,
 * surface micro-bump, and tile scuff variation without any tiling seams.
 */
function createSeamlessNoiseTexture() {
  const N = 256;
  const data = new Uint8Array(N * N * 4);
  const makeGrid = (size, seed) => {
    const rng = createRng(seed);
    const g = new Float32Array(size * size);
    for (let i = 0; i < g.length; i++) g[i] = rng();
    return g;
  };
  const samplePeriodic = (g, size, u, v) => {
    const x = ((u % 1) + 1) % 1 * size;
    const y = ((v % 1) + 1) % 1 * size;
    const x0 = Math.floor(x) % size;
    const y0 = Math.floor(y) % size;
    const x1 = (x0 + 1) % size;
    const y1 = (y0 + 1) % size;
    const fx = x - Math.floor(x);
    const fy = y - Math.floor(y);
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = g[x0 + y0 * size];
    const b = g[x1 + y0 * size];
    const c = g[x0 + y1 * size];
    const d = g[x1 + y1 * size];
    return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
  };

  const g4 = makeGrid(4, 101);
  const g8 = makeGrid(8, 202);
  const g16 = makeGrid(16, 303);
  const g32 = makeGrid(32, 404);
  const g64 = makeGrid(64, 505);
  const g128 = makeGrid(128, 606);

  for (let y = 0; y < N; y++) {
    const v = y / N;
    for (let x = 0; x < N; x++) {
      const u = x / N;
      // R: coarse organic blotch (puddles & damp zones)
      const r =
        samplePeriodic(g4, 4, u, v) * 0.55 +
        samplePeriodic(g8, 8, u, v) * 0.30 +
        samplePeriodic(g16, 16, u, v) * 0.15;
      // G: mid-scale mottling (plaster weathering & moss)
      const g =
        samplePeriodic(g8, 8, u + 0.37, v + 0.19) * 0.45 +
        samplePeriodic(g16, 16, u, v) * 0.35 +
        samplePeriodic(g32, 32, u, v) * 0.20;
      // B: medium-fine flaking & stains
      const b =
        samplePeriodic(g16, 16, u + 0.61, v + 0.43) * 0.40 +
        samplePeriodic(g32, 32, u, v) * 0.38 +
        samplePeriodic(g64, 64, u, v) * 0.22;
      // A: crisp high-frequency grit & grain
      const a =
        samplePeriodic(g32, 32, u + 0.23, v + 0.77) * 0.35 +
        samplePeriodic(g64, 64, u, v) * 0.35 +
        samplePeriodic(g128, 128, u, v) * 0.30;

      const idx = (x + y * N) * 4;
      data[idx + 0] = Math.min(255, Math.max(0, (r * 255) | 0));
      data[idx + 1] = Math.min(255, Math.max(0, (g * 255) | 0));
      data[idx + 2] = Math.min(255, Math.max(0, (b * 255) | 0));
      data[idx + 3] = Math.min(255, Math.max(0, (a * 255) | 0));
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function createPoolWallTileTexture() {
  return makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const rng = createRng(7011);
    ctx.fillStyle = '#202623';
    ctx.fillRect(0, 0, w, h);

    const cols = 16;
    const rows = 16;
    const cw = w / cols;
    const ch = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isCreamBand = r === 0 || r === 1;
        const isAccentRow = r === 2;
        const missing = rng() < 0.055;
        if (missing) {
          const m = 42 + ((rng() * 18) | 0);
          ctx.fillStyle = `rgb(${m + 6},${m + 2},${m - 4})`;
        } else if (isCreamBand) {
          const v = 192 + ((rng() * 28) | 0);
          ctx.fillStyle = `rgb(${v},${v - 5},${v - 16})`;
        } else if (isAccentRow) {
          const v = 58 + ((rng() * 24) | 0);
          ctx.fillStyle = `rgb(${v - 10},${v + 42},${v + 36})`;
        } else {
          // Authentic French municipal glazed celadon/seafoam-jade tiles with slight ivory wear
          const pale = rng() < 0.25 ? 28 : 0;
          const rv = 104 + pale + ((rng() * 36) | 0);
          const gv = 148 + pale + ((rng() * 34) | 0);
          const bv = 138 + pale + ((rng() * 30) | 0);
          ctx.fillStyle = `rgb(${rv},${gv},${bv})`;
        }
        ctx.fillRect(c * cw + 2.4, r * ch + 2.4, cw - 4.8, ch - 4.8);

        if (!missing) {
          // Fired glaze bevel highlight along top edge & subtle darkening along bottom
          ctx.fillStyle = `rgba(255,252,240,${0.08 + rng() * 0.08})`;
          ctx.fillRect(c * cw + 3, r * ch + 3, cw - 6, 4);
          ctx.fillStyle = `rgba(18,28,24,${0.12 + rng() * 0.08})`;
          ctx.fillRect(c * cw + 3, (r + 1) * ch - 6, cw - 6, 3.5);
        }
      }
    }

    // Horizontal mineral lime-scale & waterline band
    const wl = ctx.createLinearGradient(0, h * 0.14, 0, h * 0.48);
    wl.addColorStop(0, 'rgba(68,84,56,0.45)');
    wl.addColorStop(0.45, 'rgba(136,78,34,0.38)');
    wl.addColorStop(1, 'rgba(28,38,32,0.0)');
    ctx.fillStyle = wl;
    ctx.fillRect(0, h * 0.14, w, h * 0.36);

    // Rich vertical rust & damp moss drip streaks
    for (let i = 0; i < 85; i++) {
      const x = rng() * w;
      const y0 = rng() * h * 0.4;
      const len = 140 + rng() * 560;
      const rw = 3 + rng() * 18;
      const g = ctx.createLinearGradient(x, y0, x, y0 + len);
      const rusty = rng() < 0.6;
      g.addColorStop(0, rusty ? 'rgba(138,68,24,0.48)' : 'rgba(26,48,30,0.44)');
      g.addColorStop(1, 'rgba(35,30,22,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y0, rw, len);
    }

    // Deep damp bottom moss/silt stain
    const bot = ctx.createLinearGradient(0, h * 0.65, 0, h);
    bot.addColorStop(0, 'rgba(20,34,20,0.0)');
    bot.addColorStop(1, 'rgba(16,28,18,0.72)');
    ctx.fillStyle = bot;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);
  }, true);
}

function createPoolFloorTileTexture() {
  return makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const rng = createRng(8022);
    ctx.fillStyle = '#252725';
    ctx.fillRect(0, 0, w, h);

    const cols = 16;
    const rows = 16;
    const cw = w / cols;
    const ch = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const missing = rng() < 0.045;
        if (missing) {
          const m = 48 + ((rng() * 18) | 0);
          ctx.fillStyle = `rgb(${m + 8},${m + 4},${m - 4})`;
        } else {
          const base = 174 + ((rng() * 44) | 0);
          const warm = ((rng() * 14) | 0) - 4;
          ctx.fillStyle = `rgb(${base + warm},${base - 2},${base - 14})`;
        }
        ctx.fillRect(c * cw + 2.2, r * ch + 2.2, cw - 4.4, ch - 4.4);
        if (!missing && rng() < 0.14) {
          // Hairline crack across tile
          ctx.strokeStyle = 'rgba(36,34,30,0.42)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(c * cw + 4, r * ch + rng() * ch);
          ctx.lineTo((c + 1) * cw - 4, r * ch + rng() * ch);
          ctx.stroke();
        }
      }
    }

    // Wraparound silt, dark soot & ochre sediment patches (seamless!)
    for (let i = 0; i < 85; i++) {
      const cx = rng() * w;
      const cy = rng() * h;
      const rad = 24 + rng() * 96;
      const dark = rng() < 0.62;
      for (const ox of [-w, 0, w]) {
        for (const oy of [-h, 0, h]) {
          if (cx + ox + rad < 0 || cx + ox - rad > w || cy + oy + rad < 0 || cy + oy - rad > h) continue;
          const g = ctx.createRadialGradient(cx + ox, cy + oy, 3, cx + ox, cy + oy, rad);
          g.addColorStop(0, dark ? 'rgba(26,30,26,0.46)' : 'rgba(116,86,52,0.32)');
          g.addColorStop(1, 'rgba(26,30,26,0.0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, true);
}

function createPlasterWallTexture() {
  return makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const rng = createRng(9033);
    // Warm aged Mediterranean French limestone plaster base (seamless, zero polka dots!)
    ctx.fillStyle = '#9b917f';
    ctx.fillRect(0, 0, w, h);

    // Classic horizontal ashlar limestone block courses (16 rows × 8 columns, seamless)
    const rows = 16;
    const cols = 8;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const lum = 138 + ((rng() * 24) | 0);
        const warm = ((rng() * 10) | 0) - 3;
        ctx.fillStyle = `rgba(${lum + 10 + warm},${lum + 3},${lum - 11},0.36)`;
        ctx.fillRect(c * cw + shift + 2, r * rh + 2, cw - 4, rh - 4);
      }
      ctx.fillStyle = 'rgba(48,43,36,0.22)';
      ctx.fillRect(0, r * rh, w, 2.2);
    }

    // Broad wraparound lime-wash patina, soft coastal salt-air mottling & damp stains
    for (let i = 0; i < 95; i++) {
      const cx = rng() * w;
      const cy = rng() * h;
      const rad = 45 + rng() * 145;
      const pick = rng();
      const col =
        pick < 0.42
          ? 'rgba(42,38,32,0.22)'
          : pick < 0.72
          ? 'rgba(166,154,132,0.24)'
          : 'rgba(84,90,68,0.18)';
      for (const ox of [-w, 0, w]) {
        for (const oy of [-h, 0, h]) {
          if (cx + ox + rad < 0 || cx + ox - rad > w || cy + oy + rad < 0 || cy + oy - rad > h) continue;
          const g = ctx.createRadialGradient(cx + ox, cy + oy, 6, cx + ox, cy + oy, rad);
          g.addColorStop(0, col);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Subtle vertical rain/moisture drip streaks & fine weathered plaster cracks
    for (let i = 0; i < 65; i++) {
      const x = rng() * w;
      const y0 = rng() * h * 0.55;
      const len = 120 + rng() * 380;
      const g = ctx.createLinearGradient(x, y0, x, y0 + len);
      g.addColorStop(0, 'rgba(44,40,34,0.26)');
      g.addColorStop(1, 'rgba(44,40,34,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y0, 3 + rng() * 11, len);
    }
    ctx.strokeStyle = 'rgba(42,38,32,0.24)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 28; i++) {
      let x = rng() * w;
      let y = rng() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (rng() - 0.5) * 42;
        y += 12 + rng() * 28;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }, true);
}

function createDeckConcreteTexture() {
  return makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const rng = createRng(6619);
    ctx.fillStyle = '#928876';
    ctx.fillRect(0, 0, w, h);

    // Large weathered stone/concrete promenade slabs with mortar expansion seams
    const n = 4;
    const sz = w / n;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const v = 134 + ((rng() * 24) | 0);
        ctx.fillStyle = `rgb(${v + 8},${v + 1},${v - 11})`;
        ctx.fillRect(c * sz + 4, r * sz + 4, sz - 8, sz - 8);
      }
    }
    ctx.strokeStyle = 'rgba(38,35,30,0.58)';
    ctx.lineWidth = 4;
    for (let k = 0; k <= n; k++) {
      ctx.beginPath();
      ctx.moveTo(k * sz, 0);
      ctx.lineTo(k * sz, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, k * sz);
      ctx.lineTo(w, k * sz);
      ctx.stroke();
    }

    // Seamless dust, sandy grit, dark oil/damp patches & fine aggregate speckles
    for (let i = 0; i < 120; i++) {
      const cx = rng() * w;
      const cy = rng() * h;
      const rad = 24 + rng() * 110;
      const dark = rng() < 0.52;
      for (const ox of [-w, 0, w]) {
        for (const oy of [-h, 0, h]) {
          if (cx + ox + rad < 0 || cx + ox - rad > w || cy + oy + rad < 0 || cy + oy - rad > h) continue;
          const g = ctx.createRadialGradient(cx + ox, cy + oy, 2, cx + ox, cy + oy, rad);
          g.addColorStop(0, dark ? 'rgba(36,34,28,0.36)' : 'rgba(172,150,114,0.28)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(cx + ox, cy + oy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    for (let i = 0; i < 4200; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const l = rng() < 0.5 ? 40 : 195;
      ctx.fillStyle = `rgba(${l},${l - 4},${l - 12},0.22)`;
      ctx.fillRect(x, y, 2.2, 2.2);
    }
  }, true);
}

function createRustMetalTexture() {
  return makeCanvasTex(512, 512, (ctx, w, h) => {
    const rng = createRng(4411);
    // Aged industrial painted iron base peeling into rich burnt-orange rust
    ctx.fillStyle = '#5c412c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 10 + rng() * 48;
      const pick = rng();
      ctx.fillStyle =
        pick < 0.42
          ? `rgba(${132 + ((rng() * 44) | 0)}, ${64 + ((rng() * 26) | 0)}, ${24 + ((rng() * 16) | 0)}, 0.55)`
          : pick < 0.72
          ? `rgba(${46 + ((rng() * 20) | 0)}, ${36 + ((rng() * 16) | 0)}, ${28 + ((rng() * 14) | 0)}, 0.58)`
          : `rgba(${138 + ((rng() * 34) | 0)}, ${150 + ((rng() * 24) | 0)}, ${132 + ((rng() * 22) | 0)}, 0.42)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, true);
}

function createWoodTexture() {
  return makeCanvasTex(512, 512, (ctx, w, h) => {
    const rng = createRng(3319);
    ctx.fillStyle = '#6c5840';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const n = Math.sin(y * 0.08 + rng() * 0.5) * 16;
      const r = Math.max(25, Math.min(180, (108 + n + (rng() - 0.5) * 18) | 0));
      const g = Math.max(20, Math.min(155, (86 + n * 0.8 + (rng() - 0.5) * 14) | 0));
      const b = Math.max(14, Math.min(120, (60 + n * 0.6 + (rng() - 0.5) * 12) | 0));
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(0, y, w, 3.2);
    }
    // Plank gaps
    ctx.fillStyle = 'rgba(20,16,12,0.58)';
    for (let p = 1; p < 6; p++) {
      ctx.fillRect(0, (p * h) / 6, w, 3);
    }
  }, true);
}

function createDolphinMuralTexture() {
  return makeCanvasTex(1024, 512, (ctx, w, h) => {
    const rng = createRng(1934);
    // Warm faded Mediterranean ochre & cream mosaic sky
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#968872');
    bg.addColorStop(0.56, '#a99574');
    bg.addColorStop(1, '#586a6b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Rising terracotta-gold Art-Deco sun & sunbeams
    const sx = w * 0.5;
    const sy = h * 0.64;
    for (let i = 0; i < 15; i++) {
      const a0 = Math.PI + (i / 15) * Math.PI;
      const a1 = a0 + Math.PI / 30;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(182,116,58,0.40)' : 'rgba(210,168,108,0.22)';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.arc(sx, sy, w * 0.54, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#bd6e40';
    ctx.beginPath();
    ctx.arc(sx, sy, 118, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#d7b57c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(sx, sy, 134, Math.PI, 0);
    ctx.stroke();

    // Stylized Art-Deco cresting waves
    const drawWaveBand = (yBase, amp, col, strokeCol) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 14) {
        const y =
          yBase +
          Math.sin(x * 0.025) * amp -
          Math.abs(Math.cos(x * 0.0125)) * amp * 0.55;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 5;
      ctx.stroke();
    };
    drawWaveBand(h * 0.64, 24, '#365862', '#cbbba0');
    drawWaveBand(h * 0.76, 20, '#2a4752', '#9fb6b0');
    drawWaveBand(h * 0.87, 16, '#1f3640', '#799392');

    // Symmetrical Leaping Art-Deco Dolphins flanking the rising sun
    const drawDolphin = (flip) => {
      ctx.save();
      ctx.translate(w * 0.5 + flip * 225, h * 0.43);
      ctx.scale(flip, 1);
      ctx.rotate(-0.22);
      ctx.fillStyle = '#2d525c';
      ctx.strokeStyle = '#d2c09d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-125, 38);
      ctx.bezierCurveTo(-92, -55, 42, -74, 122, -2);
      ctx.bezierCurveTo(148, 12, 145, 25, 116, 22);
      ctx.bezierCurveTo(60, 12, -22, 16, -98, 66);
      ctx.lineTo(-142, 86);
      ctx.lineTo(-120, 52);
      ctx.lineTo(-148, 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dorsal fin & cream belly highlight
      ctx.beginPath();
      ctx.moveTo(-16, -45);
      ctx.quadraticCurveTo(-36, -90, -56, -40);
      ctx.fill();
      ctx.fillStyle = '#a8b09a';
      ctx.beginPath();
      ctx.moveTo(-78, 38);
      ctx.quadraticCurveTo(16, -4, 96, 16);
      ctx.quadraticCurveTo(18, 22, -78, 38);
      ctx.fill();
      ctx.restore();
    };
    drawDolphin(-1);
    drawDolphin(1);

    // Classic Greek-Key Art-Deco Mosaic Border
    ctx.strokeStyle = '#314548';
    ctx.lineWidth = 22;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    ctx.strokeStyle = '#c8b288';
    ctx.lineWidth = 5;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.strokeStyle = '#5e4532';
    ctx.lineWidth = 3;
    for (let x = 44; x < w - 44; x += 26) {
      ctx.strokeRect(x, 12, 16, 14);
      ctx.strokeRect(x, h - 26, 16, 14);
    }

    // Fine mosaic tesserae tile grid lines
    ctx.strokeStyle = 'rgba(28,24,20,0.22)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Aged water stains & peeling damp soot
    for (let i = 0; i < 65; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const rad = 28 + rng() * 96;
      const g = ctx.createRadialGradient(x, y, 4, x, y, rad);
      g.addColorStop(0, 'rgba(38,34,28,0.38)');
      g.addColorStop(1, 'rgba(38,34,28,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }, false);
}

function createFriezeTexture() {
  return makeCanvasTex(1024, 256, (ctx, w, h) => {
    const rng = createRng(7721);
    ctx.fillStyle = '#304346';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#9b8d72';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 24, w, 24);

    // Classic scrolled Art-Deco wave motif
    ctx.strokeStyle = '#c4ac7e';
    ctx.lineWidth = 10;
    for (let x = -32; x < w + 64; x += 96) {
      ctx.beginPath();
      ctx.arc(x + 48, h * 0.5, 34, Math.PI * 0.2, Math.PI * 1.65);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 48, h * 0.5, 16, Math.PI * 0.5, Math.PI * 2.1);
      ctx.stroke();
    }
    for (let i = 0; i < 42; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const rad = 18 + rng() * 64;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, 'rgba(32,28,22,0.52)');
      g.addColorStop(1, 'rgba(32,28,22,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }, true);
}

function createGraffitiDecalTexture() {
  return makeCanvasTex(1024, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const drawTag = (text, x, y, size, fill, stroke, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.font = `900 ${size}px Impact, "Arial Black", sans-serif`;
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.14;
      ctx.strokeStyle = stroke;
      ctx.strokeText(text, 0, 0);
      ctx.fillStyle = fill;
      ctx.fillText(text, 0, 0);
      ctx.restore();
    };
    drawTag('ORMES', 52, 230, 128, 'rgba(176,58,42,0.72)', 'rgba(26,22,20,0.82)', -0.05);
    drawTag('BZ·94', 520, 295, 118, 'rgba(196,184,152,0.68)', 'rgba(34,42,46,0.78)', 0.04);
    drawTag('KRS', 250, 415, 92, 'rgba(66,134,126,0.65)', 'rgba(22,24,22,0.75)', -0.08);
    drawTag('V2', 780, 190, 98, 'rgba(182,118,46,0.66)', 'rgba(28,22,18,0.80)', 0.07);
    // Subtle paint drips
    const rng = createRng(9912);
    for (let i = 0; i < 45; i++) {
      const x = 40 + rng() * (w - 80);
      const y = 140 + rng() * 240;
      ctx.fillStyle = rng() < 0.5 ? 'rgba(148,48,36,0.34)' : 'rgba(32,30,28,0.36)';
      ctx.fillRect(x, y, 2 + rng() * 4, 18 + rng() * 68);
    }
  }, false);
}

function createSignTexture(text, subText = '', bgHex = '#233a4e', textHex = '#e6decb') {
  return makeCanvasTex(512, 160, (ctx, w, h) => {
    const rng = createRng(text.length * 913 + 77);
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = textHex;
    ctx.lineWidth = 7;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = textHex;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = subText
      ? 'bold 54px Georgia, serif'
      : 'bold 64px "Trebuchet MS", Georgia, serif';
    ctx.fillText(text, w * 0.5, subText ? h * 0.42 : h * 0.52);
    if (subText) {
      ctx.font = 'bold 28px "Trebuchet MS", sans-serif';
      ctx.fillText(subText, w * 0.5, h * 0.77);
    }
    // Weathered rust chips on enamel plate corners
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = `rgba(96,52,26,${0.4 + rng() * 0.4})`;
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 4 + rng() * 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }, false);
}

function createNaturalFoliageTexture() {
  return makeCanvasTex(512, 512, (ctx, w, h) => {
    const rng = createRng(8842);
    ctx.clearRect(0, 0, w, h);

    // Woody dark olive trailing stems
    ctx.strokeStyle = '#383222';
    ctx.lineWidth = 4.5;
    for (let s = 0; s < 5; s++) {
      ctx.beginPath();
      let sx = 75 + s * 90 + (rng() - 0.5) * 28;
      ctx.moveTo(sx, 0);
      for (let y = 24; y <= h; y += 26) {
        sx += Math.sin(y * 0.03 + s * 1.4) * 9 + (rng() - 0.5) * 6;
        ctx.lineTo(sx, y);
      }
      ctx.stroke();
    }

    // Authentic muted Mediterranean dark-olive / deep moss ivy leaves (NOT neon green!)
    for (let i = 0; i < 165; i++) {
      const lx = 26 + rng() * (w - 52);
      const ly = 14 + rng() * (h - 28);
      const sz = 16 + rng() * 24;
      const ang = (rng() - 0.5) * 2.2;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      const r = (42 + rng() * 34) | 0;
      const g = (56 + rng() * 36) | 0;
      const b = (24 + rng() * 18) | 0;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.moveTo(0, -sz * 0.85);
      ctx.quadraticCurveTo(sz * 0.72, -sz * 0.34, sz * 0.82, sz * 0.16);
      ctx.quadraticCurveTo(sz * 0.34, sz * 0.28, 0, sz * 0.84);
      ctx.quadraticCurveTo(-sz * 0.34, sz * 0.28, -sz * 0.82, sz * 0.16);
      ctx.quadraticCurveTo(-sz * 0.72, -sz * 0.34, 0, -sz * 0.85);
      ctx.closePath();
      ctx.fill();
      // Subtle center vein
      ctx.strokeStyle = `rgba(${r + 22},${g + 24},${b + 8},0.45)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -sz * 0.65);
      ctx.lineTo(0, sz * 0.68);
      ctx.stroke();
      ctx.restore();
    }
  }, false);
}

function createBrokenGlassTexture() {
  return makeCanvasTex(512, 512, (ctx, w, h) => {
    const rng = createRng(5577);
    ctx.clearRect(0, 0, w, h);
    // Jagged broken edge panes around window borders + dusty soot streaks
    ctx.fillStyle = 'rgba(180,192,182,0.52)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h * 0.32);
    ctx.lineTo(w * 0.74, h * 0.22);
    ctx.lineTo(w * 0.56, h * 0.44);
    ctx.lineTo(w * 0.36, h * 0.18);
    ctx.lineTo(w * 0.14, h * 0.48);
    ctx.lineTo(0, h * 0.35);
    ctx.closePath();
    ctx.fill();

    // Lower shattered corner shards
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.42, h);
    ctx.lineTo(w * 0.22, h * 0.78);
    ctx.lineTo(0, h * 0.62);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(w, h);
    ctx.lineTo(w * 0.64, h);
    ctx.lineTo(w * 0.84, h * 0.72);
    ctx.lineTo(w, h * 0.58);
    ctx.closePath();
    ctx.fill();

    // Dusty mineral film & spiderweb cracks
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(110,114,98,${0.12 + rng() * 0.2})`;
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 18 + rng() * 55, 0, Math.PI * 2);
      ctx.fill();
    }
  }, false);
}

// ============================================================================
// 2. Unified Cleanroom GI + Shadow + Mirror + Weathering PBR Material Factory
// ============================================================================
function createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, opts = {}) {
  const {
    map = null,
    tint = 0xffffff,
    matKind = 0, // 0=plaster/stone, 1=poolFloor+puddles, 2=poolWallTile, 3=deckConcrete, 4=rustedMetal, 5=deepWater, 6=brokenGlass, 7=foliage, 8=decal
    roughness = 0.74,
    metalness = 0.04,
    bumpStrength = 0.32,
    doubleSide = false,
    transparent = false,
    alphaTest = 0.0,
    depthWrite = true,
    exterior = false,
    emissive = 0x000000,
    uvScale = [1, 1],
  } = opts;

  const tintCol = new THREE.Color(tint);
  const emisCol = new THREE.Color(emissive);

  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    transparent,
    depthWrite,
    uniforms: {
      ...giUniforms,
      uMap: { value: map },
      uNoiseMap: { value: noiseTex },
      uHasMap: { value: map ? 1.0 : 0.0 },
      uTint: { value: tintCol },
      uEmissive: { value: emisCol },
      uMatKind: { value: matKind },
      uRoughness: { value: roughness },
      uMetalness: { value: metalness },
      uBumpStrength: { value: bumpStrength },
      uAlphaTest: { value: alphaTest },
      uExterior: { value: exterior ? 1.0 : 0.0 },
      uUvScale: { value: new THREE.Vector2(uvScale[0], uvScale[1]) },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uMatKind;
      out vec3 vWPos;
      out vec3 vLPos;
      out vec3 vWNorm;
      out vec2 vUv;
      out vec3 vVCol;
      void main() {
        vec3 pos = position;
        // Subtle coastal breeze sway for foliage leaves (matKind == 7)
        if (uMatKind > 6.5 && uMatKind < 7.5) {
          float swaySeed = 0.0;
          #ifdef USE_INSTANCING
            swaySeed = instanceMatrix[3].x * 0.5 + instanceMatrix[3].z * 0.7;
          #endif
          pos.x += sin(uTime * 1.45 + swaySeed + position.y * 1.2) * 0.045 * (1.0 - uv.y);
        }
        vec4 localP = vec4(pos, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
          localP = instanceMatrix * localP;
          n = mat3(instanceMatrix) * n;
        #endif
        vLPos = localP.xyz;
        vec4 wp = modelMatrix * localP;
        vWPos = wp.xyz;
        vWNorm = normalize(mat3(modelMatrix) * n);
        vUv = uv;
        #ifdef USE_COLOR
          vVCol = color;
        #else
          vVCol = vec3(1.0);
        #endif
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;

      ${MEDIUM_GLSL}
      ${PISCINE_GI_GLSL}

      uniform sampler2D uMap;
      uniform sampler2D uNoiseMap;
      uniform float uHasMap;
      uniform vec3 uTint;
      uniform vec3 uEmissive;
      uniform float uMatKind;
      uniform float uRoughness;
      uniform float uMetalness;
      uniform float uBumpStrength;
      uniform float uAlphaTest;
      uniform float uExterior;
      uniform vec2 uUvScale;

      in vec3 vWPos;
      in vec3 vLPos;
      in vec3 vWNorm;
      in vec2 vUv;
      in vec3 vVCol;

      layout(location = 0) out vec4 fragColor;

      // Screen-space derivative cotangent perturbation (requires no precomputed tangent stream)
      vec3 perturbNormal(vec3 N, vec3 dpdx, vec3 dpdy, vec2 dUvX, vec2 dUvY, vec2 slope) {
        vec3 c1 = cross(dpdy, N);
        vec3 c2 = cross(N, dpdx);
        vec3 T = c1 * dUvX.x + c2 * dUvY.x;
        vec3 B = c1 * dUvX.y + c2 * dUvY.y;
        float invMax = inversesqrt(max(1e-20, max(dot(T, T), dot(B, B))));
        return normalize(N + (T * slope.x + B * slope.y) * invMax);
      }

      // Triplanar face coords in local bathhouse meters for seamless procedural micro-detail
      vec2 faceCoords(vec3 p, vec3 n) {
        vec3 an = abs(n);
        if (an.y > an.x && an.y > an.z) return p.xz;
        if (an.x > an.z) return p.zy;
        return p.xy;
      }

      float basinEllipse(vec2 p, vec2 c, vec2 rad) {
        vec2 q = (p - c) / rad;
        return 1.0 - dot(q, q);
      }

      // Organic standing wet puddles on pool floor & coping (concentrated in the
      // shadowed left-shallow/mid pool floor so arched window reflections gleam!)
      vec2 computeWetPatch(vec3 lp, vec3 alb, vec4 nCoarse, vec4 nBreak, vec4 nStain) {
        vec2 xz = lp.xz;
        float p = -1.0;
        if (uMatKind > 0.5 && uMatKind < 1.5) {
          // Iconic left-center shadowed pool floor mirror puddles
          p = max(p, basinEllipse(xz, vec2(-2.25, 5.2), vec2(2.35, 3.45)));
          p = max(p, basinEllipse(xz, vec2(-3.55, 8.1), vec2(1.45, 2.05)));
          p = max(p, basinEllipse(xz, vec2(0.15, 2.4), vec2(1.75, 2.35)));
          p = max(p, basinEllipse(xz, vec2(-2.85, -1.6), vec2(2.15, 2.85)));
          p = max(p, basinEllipse(xz, vec2(2.35, 6.8), vec2(1.15, 1.55)));
        } else if (uMatKind > 2.5 && uMatKind < 3.5) {
          // Subtle rainwater puddles near windows & shallow entrance deck
          p = max(p, basinEllipse(xz, vec2(-7.8, 7.6), vec2(1.35, 2.65)));
          p = max(p, basinEllipse(xz, vec2(-7.5, -1.2), vec2(1.25, 3.10)));
          p = max(p, basinEllipse(xz, vec2(0.6, 12.6), vec2(1.65, 0.95)));
          p = max(p, basinEllipse(xz, vec2(7.6, 4.2), vec2(1.15, 2.25)));
        }
        float hollow = p * 0.44 + (nCoarse.r - 0.5) * 0.88 + (nBreak.g - 0.5) * 0.72 + (nStain.b - 0.5) * 0.28;
        hollow -= max(0.0, dot(alb, vec3(0.21, 0.71, 0.07)) - 0.20) * 0.16;
        float dampFilm = ss(-0.46, 0.10, hollow);
        float mirrorLake = ss(0.085, 0.145, hollow);
        return vec2(dampFilm, mirrorLake);
      }

      // Analytic architectural cavity / contact ambient occlusion for crisp grounded corners
      float architecturalAO(vec3 lp, vec3 ln) {
        float ao = 1.0;
        // Pool basin floor-to-wall corner darkening
        if (abs(lp.x) < 5.35 && lp.z > -12.6 && lp.z < 10.8 && lp.y < 0.1) {
          float dWallX = 5.15 - abs(lp.x);
          float dWallZ = min(lp.z - (-12.4), 10.6 - lp.z);
          ao *= 0.58 + 0.42 * ss(0.0, 0.72, min(dWallX, dWallZ));
        }
        // Deck-to-wall & colonnade base contact darkening
        if (lp.y >= -0.08 && lp.y < 1.2) {
          float floorProx = ss(0.0, 0.55, max(lp.y, 0.0));
          float nearWall = 1.0 - ss(0.0, 0.75, min(abs(lp.x + 10.05), abs(lp.x - 10.05)));
          ao *= mix(1.0, 0.52 + 0.48 * floorProx, nearWall);
        }
        // Under-mezzanine ceiling & colonnade back wall atmospheric depth
        if (lp.x > 5.45 && lp.y < 4.55) {
          float depthIn = ss(5.5, 10.0, lp.x);
          float ceilProx = ss(3.3, 4.35, lp.y);
          ao *= 1.0 - 0.34 * depthIn * ceilProx;
        }
        // Deep-end corner under the diving tower
        if (lp.z < -11.5 && lp.y < 1.2) {
          ao *= 0.72 + 0.28 * ss(-15.5, -11.0, lp.z);
        }
        return clamp(ao, 0.28, 1.0);
      }

      void main() {
        vec3 lp = (uInvPoolMat * vec4(vWPos, 1.0)).xyz;
        // Clean planar mirror clipping during reflected camera pass
        if (uMirrorPass > 0.5 && lp.y < uMirrorClipY) discard;

        vec2 uvScaled = vUv * uUvScale;
        vec4 texel = uHasMap > 0.5 ? texture(uMap, uvScaled) : vec4(1.0);
        if (uAlphaTest > 0.001 && texel.a < uAlphaTest) discard;

        vec3 dpdx = dFdx(vWPos);
        vec3 dpdy = dFdy(vWPos);
        vec3 N = normalize(vWNorm);
        if (!gl_FrontFacing) N = -N;
        vec3 ln = normalize(mat3(uInvPoolMat) * N);
        vec3 V = normalize(uCamPos - vWPos);
        float camDist = length(uCamPos - vWPos);

        // Linearize canvas sRGB albedo
        vec3 alb = pow(max(texel.rgb, vec3(0.0005)), vec3(2.2)) * uTint * vVCol;
        float alpha = texel.a;

        // ------------------------------------------------------------------
        // Special Material: Dusty Shattered Window Glass (matKind == 6)
        // ------------------------------------------------------------------
        if (uMatKind > 5.5 && uMatKind < 6.5) {
          float dirt = sqrt(dot(texel.rgb, vec3(0.3, 0.59, 0.11)));
          if (texel.a < 0.08) discard;
          float fres = pow(sat(1.0 - abs(dot(N, V))), 3.5);
          float fwdSun = pow(sat(dot(-V, uPiscineSunW)), 9.0);
          vec3 col = mix(vec3(0.06, 0.08, 0.09), vec3(0.42, 0.44, 0.38), dirt) + vec3(2.8, 1.65, 0.65) * fwdSun;
          fragColor = vec4(col, clamp(0.18 + dirt * 0.56 + fres * 0.34, 0.0, 0.88));
          return;
        }

        // Seamless world-space weathering & micro-noise samples
        vec2 fc = faceCoords(lp, ln);
        vec4 nCoarse = texture(uNoiseMap, fc * 0.115);
        vec4 nMid = texture(uNoiseMap, fc * 0.34 + vec2(0.31, 0.77));
        vec4 nFine = texture(uNoiseMap, fc * 1.15 + vec2(0.17, 0.53));
        vec2 dFcX = dFdx(fc);
        vec2 dFcY = dFdy(fc);

        float rough = uRoughness;
        float metal = uMetalness;
        float glaze = 0.0;
        vec2 water = vec2(0.0); // x = wet film, y = standing mirror lake
        vec2 bumpSlope = vec2(
          (nMid.g - 0.5) * 0.65 + (nFine.a - 0.5) * 0.55,
          (nMid.b - 0.5) * 0.65 + (nFine.r - 0.5) * 0.55
        ) * uBumpStrength;

        // ------------------------------------------------------------------
        // Ceramic Pool Floor Tiles + Racing Lanes + Mirror Wet Puddles (matKind == 1)
        // ------------------------------------------------------------------
        if (uMatKind > 0.5 && uMatKind < 1.5) {
          // Procedural crisp tile bevels & recessed mortar grout (0.28m tile pitch)
          vec2 tileUv = lp.xz / 0.28;
          vec2 tf = fract(tileUv);
          vec2 edgeDist = min(tf, 1.0 - tf);
          float grout = 1.0 - ss(0.025, 0.075, min(edgeDist.x, edgeDist.y));
          vec2 bevelSlope = vec2(
            (1.0 - ss(0.03, 0.12, tf.x)) - ss(0.88, 0.97, tf.x),
            (1.0 - ss(0.03, 0.12, tf.y)) - ss(0.88, 0.97, tf.y)
          );
          bumpSlope = bevelSlope * 0.65 + (nFine.ra - 0.5) * 0.24;

          // Classic black ceramic racing lane lines & T-bars
          float laneX = min(min(abs(lp.x), abs(lp.x - 2.65)), abs(lp.x + 2.65));
          float inLaneZ = ss(-10.8, -10.55, lp.z) * (1.0 - ss(8.75, 9.0, lp.z));
          float laneBar = (1.0 - ss(0.11, 0.145, laneX)) * inLaneZ;
          float tEnd = (1.0 - ss(0.55, 0.62, laneX)) *
            ((1.0 - ss(0.12, 0.16, abs(lp.z - 8.85))) + (1.0 - ss(0.12, 0.16, abs(lp.z + 10.65))));
          float racingMask = clamp(laneBar + tEnd, 0.0, 1.0);
          alb = mix(alb, vec3(0.032, 0.036, 0.038), racingMask * 0.92);

          // Organic silt & soot darkening in shallow shadows & near deep end
          float grime = 0.68 + 0.42 * nCoarse.b;
          alb *= grime * mix(1.0, 0.28, grout);
          glaze = (1.0 - grout) * (0.85 - 0.45 * nMid.r);
          rough = mix(0.68, 0.18 + 0.16 * nMid.r, glaze);

          // Standing mirror puddles (shallow/mid floor) + damp water edge toward deep end
          water = computeWetPatch(lp, alb, nCoarse, nMid, nFine);
          float deepSlopeDamp = 1.0 - ss(-6.2, -3.2, lp.z);
          water.x = max(water.x, deepSlopeDamp * 0.92);
          alb *= mix(1.0, 0.34, water.x);
          rough = mix(rough, min(rough, 0.17), water.x);
          rough = mix(rough, 0.032, water.y);
          // Flat glass-smooth water normal on mirror lakes with tiny gentle air ripples
          vec2 puddleRipple = (texture(uNoiseMap, lp.xz * 0.72 + vec2(uTime * 0.012, -uTime * 0.008)).rg - 0.5) * 0.025;
          bumpSlope = mix(bumpSlope, puddleRipple, water.y);
        }

        // ------------------------------------------------------------------
        // Ceramic Pool Wall Seafoam-Jade Glazed Tiles (matKind == 2)
        // ------------------------------------------------------------------
        if (uMatKind > 1.5 && uMatKind < 2.5) {
          vec2 tileUv = fc / 0.24;
          vec2 tf = fract(tileUv);
          vec2 edgeDist = min(tf, 1.0 - tf);
          float grout = 1.0 - ss(0.03, 0.08, min(edgeDist.x, edgeDist.y));
          vec2 bevelSlope = vec2(
            (1.0 - ss(0.03, 0.12, tf.x)) - ss(0.88, 0.97, tf.x),
            (1.0 - ss(0.03, 0.12, tf.y)) - ss(0.88, 0.97, tf.y)
          );
          bumpSlope = bevelSlope * 0.55 + (nFine.gb - 0.5) * 0.22;
          float waterLine = 1.0 - ss(-1.65, -0.35, lp.y);
          alb *= (0.76 + 0.34 * nCoarse.g) * mix(1.0, 0.32, grout) * mix(1.0, 0.56, waterLine * nMid.r);
          glaze = (1.0 - grout) * (0.88 - 0.38 * nMid.b);
          rough = mix(0.64, 0.14 + 0.14 * nMid.b, glaze);
        }

        // ------------------------------------------------------------------
        // Poolside Concrete Deck & Coping Stones (matKind == 3)
        // ------------------------------------------------------------------
        if (uMatKind > 2.5 && uMatKind < 3.5) {
          float mottle = 0.66 + 0.44 * nCoarse.r + 0.18 * (nMid.g - 0.5);
          alb *= mottle;
          if (ln.y > 0.78) {
            water = computeWetPatch(lp, alb, nCoarse, nMid, nFine);
            alb *= mix(1.0, 0.40, water.x);
            rough = mix(rough, 0.20, water.x);
            rough = mix(rough, 0.045, water.y);
            bumpSlope = mix(bumpSlope, vec2(0.0), water.y * 0.95);
          }
        }

        // ------------------------------------------------------------------
        // Weathered Limestone Plaster & Exposed Brick Walls (matKind == 0)
        // ------------------------------------------------------------------
        if (uMatKind < 0.5) {
          float mottle = 0.72 + 0.38 * nCoarse.g + 0.18 * (nMid.b - 0.5);
          // Rising ground dampness & soot near vaulted ceiling
          float riseDamp = (1.0 - ss(0.0, 1.35, lp.y)) * (0.45 + 0.55 * nCoarse.r);
          float ceilSoot = ss(7.2, 11.0, lp.y) * 0.32;
          alb *= mottle * (1.0 - 0.34 * riseDamp) * (1.0 - ceilSoot);
          rough = clamp(rough + (nMid.r - 0.5) * 0.18 - riseDamp * 0.14, 0.32, 0.96);
        }

        // ------------------------------------------------------------------
        // Corroded Rusted Iron / Flaking Paint (matKind == 4)
        // ------------------------------------------------------------------
        if (uMatKind > 3.5 && uMatKind < 4.5) {
          float rustMask = ss(0.32, 0.68, nMid.r * 0.65 + nFine.g * 0.35);
          alb *= 0.78 + 0.36 * nMid.b;
          rough = mix(0.28, 0.84, rustMask);
          metal = mix(0.72, 0.12, rustMask);
        }

        // ------------------------------------------------------------------
        // Deep Stagnant Algae-Stained Pool Water (matKind == 5)
        // ------------------------------------------------------------------
        if (uMatKind > 4.5 && uMatKind < 5.5) {
          float wDepth = clamp((-4.35 - lp.z) / 8.0, 0.0, 1.0);
          float algae = ss(0.30, 0.78, nCoarse.g * 0.65 + nMid.r * 0.35);
          alb = mix(vec3(0.014, 0.032, 0.026), vec3(0.038, 0.044, 0.018), algae);
          rough = 0.035 + 0.055 * algae;
          water = vec2(1.0, 1.0);
          vec2 rip1 = texture(uNoiseMap, lp.xz * 0.42 + vec2(uTime * 0.018, uTime * 0.011)).rg - 0.5;
          vec2 rip2 = texture(uNoiseMap, lp.xz * 0.85 - vec2(uTime * 0.013, -uTime * 0.017)).ba - 0.5;
          bumpSlope = (rip1 * 0.045 + rip2 * 0.028);
          alpha = mix(0.22, 0.78, ss(0.0, 0.55, wDepth)) * ss(0.0, 0.06, wDepth);
        }

        // Compute perturbed world shading normal & apply Toksvig roughness anti-aliasing
        vec3 detailN = perturbNormal(N, dpdx, dpdy, dFcX, dFcY, bumpSlope);
        vec3 dxN = dFdx(detailN);
        vec3 dyN = dFdy(detailN);
        float normVar = 0.075 * (dot(dxN, dxN) + dot(dyN, dyN));
        rough = sqrt(sqrt(min(1.0, rough * rough * rough * rough + min(0.022, normVar))));

        vec3 detailL = normalize(mat3(uInvPoolMat) * detailN);

        // ------------------------------------------------------------------
        // 1. Direct Sunlight with 2048x2048 PCF Shadow Map!
        // ------------------------------------------------------------------
        float geoNdl = dot(N, uPiscineSunW);
        float shNdl = max(dot(detailN, uPiscineSunW), 0.0);
        float shadow = 0.0;
        vec3 sunRadiance = vec3(7.4, 4.95, 2.45);
        vec3 directDiff = vec3(0.0);
        vec3 directSpec = vec3(0.0);

        if (uMatKind > 6.5 && uMatKind < 7.5) {
          // Foliage: backlit golden-amber leaf transmission where sunlight hits!
          shadow = samplePiscineShadow(vWPos, N * (geoNdl >= 0.0 ? 1.0 : -1.0), abs(geoNdl));
          float leafDiff = 0.16 + 0.64 * abs(dot(detailN, uPiscineSunW));
          float backlit = pow(sat(dot(-V, uPiscineSunW)), 4.5);
          vec3 leafCol = alb * vec3(1.05, 1.0, 0.72) * (1.0 + 2.4 * backlit);
          directDiff = leafCol * sunRadiance * shadow * leafDiff * 0.62;
        } else {
          if (geoNdl > -0.03) {
            shadow = samplePiscineShadow(vWPos, N, max(geoNdl, 0.0));
          }
          float wrap = ss(-0.04, 0.09, geoNdl);
          directDiff = sunRadiance * shadow * shNdl * wrap;
        }

        // ------------------------------------------------------------------
        // 2. Cleanroom 6-Lobe Ambient-Cube Multi-Bounce Global Illumination!
        // ------------------------------------------------------------------
        vec4 giSample;
        if (uExterior > 0.5) {
          // Exterior coastal surfaces blend sunlit turquoise sky + GI portal glow near windows
          vec3 skyHem = mix(vec3(0.18, 0.21, 0.18), vec3(0.55, 0.72, 0.96), detailN.y * 0.5 + 0.5);
          vec3 warmSunFill = vec3(0.32, 0.24, 0.14) * max(dot(detailN, -uPiscineSunW), 0.0);
          giSample = vec4(skyHem * 0.85 + warmSunFill, 1.0);
        } else {
          vec3 sampleLP = lp + ln * 0.14;
          giSample = sampleCleanroomGI(sampleLP, detailL);
        }
        float archAO = uExterior > 0.5 ? 1.0 : architecturalAO(lp, ln);
        vec3 indirectIrr = giSample.rgb * (0.64 + 0.48 * giSample.a) * archAO;

        // ------------------------------------------------------------------
        // 3. Physical Dielectric Glaze / Water Fresnel + GGX Specular + Planar Mirror!
        // ------------------------------------------------------------------
        float dielectricF0 = mix(mix(0.034, 0.0426, glaze), 0.0201, water.y);
        vec3 F0 = mix(vec3(dielectricF0), alb, metal);
        float ndv = sat(dot(detailN, V));
        vec3 fresnel = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - ndv, 5.0);

        vec3 diffAlb = alb * (1.0 - metal * 0.90) * (1.0 - fresnel * max(glaze, water.x));

        vec3 color = vec3(0.0);
        if (uMatKind > 6.5 && uMatKind < 7.5) {
          color = directDiff + alb * indirectIrr * 0.92;
        } else {
          vec3 H = normalize(V + uPiscineSunW);
          directSpec = piscineGGX(F0, detailN, H, V, max(shNdl, 0.001), max(0.06, rough)) *
            sunRadiance * shadow * shNdl * ss(-0.04, 0.09, geoNdl);
          color = diffAlb * (indirectIrr + directDiff) + directSpec;

          // Real-Time Planar Mirror Reflection on Standing Pool Puddles (matKind == 1) & Deep Water (matKind == 5)!
          // Note: Upper deck (matKind == 3) sits 1.14m above the pool mirror plane, so it uses
          // physically-consistent directional glossy Fresnel rather than pool-plane projection!
          vec3 R = reflect(-V, detailN);
          vec3 RL = normalize(mat3(uInvPoolMat) * R);
          float winDir = ss(-0.12, 0.82, -RL.x) * ss(-0.08, 0.62, RL.y);
          vec3 envRefl = mix(indirectIrr * 0.58, vec3(1.65, 1.35, 0.92), winDir * (1.0 - rough));

          bool isPoolMirrorSurface = (uMatKind > 0.5 && uMatKind < 1.5) || (uMatKind > 4.5 && uMatKind < 5.5);
          if (uMirrorPass < 0.5 && uReflectionsOn > 0.5 && isPoolMirrorSurface && water.y > 0.01) {
            vec4 mClip = uMirrorVP * vec4(vWPos, 1.0);
            if (mClip.w > 0.05) {
              vec2 mUv = mClip.xy / mClip.w * 0.5 + 0.5;
              mUv += bumpSlope * 0.05;
              if (mUv.x > 0.004 && mUv.x < 0.996 && mUv.y > 0.004 && mUv.y < 0.996) {
                vec3 mirrorCol = texture(uMirrorMap, mUv).rgb;
                // Convert raw cerulean sky dome pixels inside uMirrorMap into authentic
                // dark-vault moody reflection with gleaming pearl-gold arched window reflections!
                float mLuma = dot(mirrorCol, vec3(0.21, 0.71, 0.07));
                float skyBlueRatio = mirrorCol.b / max(mirrorCol.r + 0.015, 0.015);
                float isSkyPixel = ss(1.32, 2.15, skyBlueRatio) * ss(0.06, 0.25, mirrorCol.b);
                float towardWin = ss(0.08, 0.78, -RL.x);
                vec3 pearlWindowSky = mix(vec3(0.16, 0.20, 0.22), vec3(1.32, 1.08, 0.74), towardWin);
                mirrorCol = mix(mirrorCol, pearlWindowSky * (0.45 + 0.65 * clamp(mLuma, 0.15, 1.35)), isSkyPixel * 0.94);
                float reflW = clamp(water.y, 0.0, 1.0) * (1.0 - rough * 1.6);
                envRefl = mix(envRefl, mirrorCol, clamp(reflW, 0.0, 1.0));
              }
            }
          }
          // Physical water Fresnel: dark glassy ink-black puddles & deep emerald stagnant water
          // with crisp gleaming window/mullion reflections (matching Afterlight!)
          float specWeight = mix(0.32, 1.0, max(glaze, max(water.x, metal)));
          float puddleFresnel = (uMatKind > 4.5 && uMatKind < 5.5)
            ? 0.58
            : (isPoolMirrorSurface ? mix(1.0, 0.88, water.y) : 1.0);
          color += envRefl * fresnel * specWeight * puddleFresnel * (0.52 + 0.48 * archAO);
        }

        // ------------------------------------------------------------------
        // 4. Real-Time Flashlight + Dynamic Flashlight Bounce GI (Key F)
        // ------------------------------------------------------------------
        color += evalPiscineTorch(vWPos, detailN, alb);
        color += uEmissive;

        // ------------------------------------------------------------------
        // 5. Seamless Coastal Aerial Perspective (when viewing from Ocean / Sea)
        // ------------------------------------------------------------------
        float farHaze = ss(75.0, 320.0, camDist) * 0.58;
        color = mix(color, vec3(0.46, 0.66, 0.84), farHaze);

        // If camera dives underwater while looking up at coastal seawall, apply ocean water fog
        if (uCamPos.y < uWaveHeight - 0.15 && vWPos.y < uWaveHeight + 0.2) {
          float uwFade = ss(2.0, 48.0, camDist);
          color = mix(color, vec3(0.015, 0.14, 0.24), uwFade * 0.85);
        }

        fragColor = vec4(max(color, vec3(0.0)), alpha);
      }
    `,
  });

  attachSharedUniforms(mat, sharedUniforms);
  return mat;
}

// ============================================================================
// 3. Geometry Helper Utilities
// ============================================================================
function createArchedWallGeometry(totalLen, totalH, thickness, archCenters, archW, sillY, archSpringY) {
  const halfLen = totalLen * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-halfLen, 0);
  shape.lineTo(halfLen, 0);
  shape.lineTo(halfLen, totalH);
  shape.lineTo(-halfLen, totalH);
  shape.closePath();

  const r = archW * 0.5;
  for (let i = 0; i < archCenters.length; i++) {
    const cz = archCenters[i];
    const hole = new THREE.Path();
    hole.moveTo(cz - r, sillY);
    hole.lineTo(cz + r, sillY);
    hole.lineTo(cz + r, archSpringY);
    hole.absarc(cz, archSpringY, r, 0, Math.PI, false);
    hole.lineTo(cz - r, sillY);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 22,
  });
  // Map shape X->Z, shape Y->Y, extrude Z->X so wall lies in YZ plane centered at X=0
  geo.rotateY(Math.PI * 0.5);
  geo.translate(-thickness * 0.5, 0, 0);

  // Clean world-meter UVs for crisp plaster & brick tiling
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    if (nx > 0.5) {
      uv.setXY(i, z * 0.24, y * 0.24);
    } else {
      uv.setXY(i, x * 0.24, y * 0.24);
    }
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createColonnadeArchFasciaGeometry(totalLen, bottomY, topY, thickness, archCenters, archW) {
  const halfLen = totalLen * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-halfLen, bottomY);
  shape.lineTo(halfLen, bottomY);
  shape.lineTo(halfLen, topY);
  shape.lineTo(-halfLen, topY);
  shape.closePath();

  const r = archW * 0.5;
  const springY = bottomY + 0.05;
  for (let i = 0; i < archCenters.length; i++) {
    const cz = archCenters[i];
    const hole = new THREE.Path();
    hole.moveTo(cz - r, bottomY - 0.02);
    hole.lineTo(cz + r, bottomY - 0.02);
    hole.lineTo(cz + r, springY);
    hole.absarc(cz, springY, r, 0, Math.PI, false);
    hole.lineTo(cz - r, bottomY - 0.02);
    shape.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 18,
  });
  geo.rotateY(Math.PI * 0.5);
  geo.translate(-thickness * 0.5, 0, 0);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, pos.getZ(i) * 0.25, pos.getY(i) * 0.25);
  }
  uv.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function createCurvedTubeGeo(points, radius = 0.036, tubularSegs = 28, radialSegs = 8) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
  return new THREE.TubeGeometry(curve, tubularSegs, radius, radialSegs, false);
}

// ============================================================================
// 4. Floating Golden Sunlit Dust Motes inside the Bathhouse Hall
// ============================================================================
function buildSunlitDustMotes(sharedUniforms, giUniforms, root) {
  const maxMotes = 2200;
  const rng = createRng(4117);
  const pos = new Float32Array(maxMotes * 3);
  const phase = new Float32Array(maxMotes);
  const size = new Float32Array(maxMotes);

  for (let i = 0; i < maxMotes; i++) {
    // Cluster dust motes heaviest along the sunlit window & diagonal shaft zone!
    const inShaft = rng() < 0.72;
    pos[i * 3 + 0] = inShaft ? -9.4 + rng() * 14.5 : -9.4 + rng() * 19.0;
    pos[i * 3 + 1] = -1.6 + rng() * 11.8;
    pos[i * 3 + 2] = -14.8 + rng() * 29.4;
    phase[i] = rng() * Math.PI * 2;
    size[i] = 0.55 + rng() * 1.45;
  }

  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  moteGeo.setAttribute('aPhase', new THREE.BufferAttribute(phase, 1));
  moteGeo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));

  const moteMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPiscineShadowMap: giUniforms.uPiscineShadowMap,
      uPiscineShadowMat: giUniforms.uPiscineShadowMat,
      uPiscineSunW: giUniforms.uPiscineSunW,
      uMoteScale: { value: 380.0 },
      uShaftsOn: { value: 1.0 },
      uMirrorPass: giUniforms.uMirrorPass,
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uMoteScale;
      uniform float uShaftsOn;
      uniform float uMirrorPass;
      uniform sampler2D uPiscineShadowMap;
      uniform mat4 uPiscineShadowMat;
      attribute float aPhase;
      attribute float aSize;
      out float vAlpha;
      void main() {
        if (uShaftsOn < 0.5 || uMirrorPass > 0.5) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }
        vec3 p = position;
        p.x += sin(uTime * 0.24 + aPhase) * 0.36;
        p.y += cos(uTime * 0.19 + aPhase * 1.37) * 0.28 + mod(uTime * 0.04 + aPhase, 1.8) * 0.15;
        p.z += sin(uTime * 0.21 + aPhase * 0.73) * 0.36;
        vec4 wp = modelMatrix * vec4(p, 1.0);

        // Only light up motes that actually float inside a real shadowed sunbeam!
        vec4 sc = uPiscineShadowMat * wp;
        vec3 q = sc.xyz / max(sc.w, 1e-5);
        float inSun = 0.2;
        if (q.x > 0.005 && q.x < 0.995 && q.y > 0.005 && q.y < 0.995 && q.z < 1.0) {
          inSun = texture(uPiscineShadowMap, q.xy).r > (q.z - 0.002) ? 1.0 : 0.08;
        }
        vec4 mv = viewMatrix * wp;
        float dist = max(-mv.z, 0.6);
        gl_PointSize = clamp((aSize * 0.022 * uMoteScale) / dist, 1.2, 6.2);
        float twinkle = 0.52 + 0.48 * sin(uTime * 1.9 + aPhase * 5.0);
        vAlpha = inSun * twinkle * (1.0 - smoothstep(6.0, 32.0, dist)) * smoothstep(0.6, 2.2, dist) * 0.58;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in float vAlpha;
      layout(location = 0) out vec4 fragColor;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float soft = pow(1.0 - r2, 2.2);
        fragColor = vec4(vec3(1.85, 1.32, 0.72) * soft * vAlpha, soft * vAlpha);
      }
    `,
  });
  attachSharedUniforms(moteMat, sharedUniforms);

  const motes = new THREE.Points(moteGeo, moteMat);
  motes.userData.noShadow = true;
  motes.frustumCulled = false;
  root.add(motes);

  return { moteGeo, moteMat, maxMotes };
}

// ============================================================================
// 5. Main Builder: compilePiscineDesOrmes(sharedUniforms)
// ============================================================================
export function compilePiscineDesOrmes(sharedUniforms) {
  const root = new THREE.Group();
  root.name = 'AfterlightPiscineDesOrmes';
  root.position.set(PISCINE_TRANSFORM.x, PISCINE_TRANSFORM.y, PISCINE_TRANSFORM.z);
  root.rotation.y = PISCINE_TRANSFORM.rotY;
  root.updateMatrixWorld(true);

  const invPoolMat = new THREE.Matrix4().copy(root.matrixWorld).invert();

  // 1. Bake Cleanroom 2-Bounce 6-Lobe 3D Global Illumination Volumes!
  const giBaked = bakeCleanroomGIVolumes();

  // 2. Create Dedicated 2048x2048 Bathhouse Shadow Map & Real-Time Planar Mirror System!
  const shadowSys = createPiscineShadowSystem();
  const mirrorSys = createPiscineMirrorSystem();

  // Shared GI / Lighting Uniforms passed to every Piscine PBR material & Atmosphere Pass
  const giUniforms = {
    uSkyVolume: { value: giBaked.skyVolume },
    uBounceVolume: { value: giBaked.bounceVolume },
    uPiscineShadowMap: { value: shadowSys.depthTex },
    uMirrorMap: { value: mirrorSys.texture },
    uPiscineShadowMat: { value: shadowSys.shadowMatrix },
    uMirrorVP: { value: mirrorSys.mirrorVP },
    uInvPoolMat: { value: invPoolMat },
    uGiGridOrigin: { value: giBaked.gridOrigin },
    uGiGridSize: { value: giBaked.gridSize },
    uGiGridDims: { value: giBaked.gridDims },
    uPiscineSunW: { value: PISCINE_SUN_WORLD },
    uPiscineSunL: { value: PISCINE_SUN_LOCAL },
    uGIBounce: { value: 1.0 },
    uReflectionsOn: { value: 1.0 },
    uMirrorPass: { value: 0.0 },
    uMirrorClipY: { value: -1.16 },
    uTorchOn: { value: 0.0 },
    uTorchHitPos: { value: new THREE.Vector3() },
    uTorchHitNorm: { value: new THREE.Vector3(0, 1, 0) },
    uTorchHitCol: { value: new THREE.Vector3(0.8, 0.7, 0.5) },
    uTorchBouncePower: { value: 0.0 },
  };

  // Half-Res Shadow-Marched Volumetric Sun Shafts + Screen-Space Contact AO + Cross-Bilateral Blur
  const atmosphereMat = createPiscineAtmospherePass(giUniforms);
  const atmoBlurMat = createPiscineAtmoBlurPass();

  // 3. Procedural PBR Texture Set
  const noiseTex = createSeamlessNoiseTexture();
  const wallTileTex = createPoolWallTileTexture();
  const floorTileTex = createPoolFloorTileTexture();
  const plasterTex = createPlasterWallTexture();
  const deckTex = createDeckConcreteTexture();
  const rustTex = createRustMetalTexture();
  const woodTex = createWoodTexture();
  const muralTex = createDolphinMuralTexture();
  const friezeTex = createFriezeTexture();
  const graffitiTex = createGraffitiDecalTexture();
  const foliageTex = createNaturalFoliageTexture();
  const brokenGlassTex = createBrokenGlassTexture();

  const foliageDepthMat = shadowSys.makeDepthMat(foliageTex, true);

  // 4. Cleanroom GI + Shadow + Mirror PBR Materials
  const matPlaster = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: plasterTex,
    tint: 0xd4cab8,
    matKind: 0,
    roughness: 0.86,
    bumpStrength: 0.44,
    doubleSide: true,
  });
  const matPlasterDark = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: plasterTex,
    tint: 0x7b7265,
    matKind: 0,
    roughness: 0.90,
    bumpStrength: 0.46,
    doubleSide: true,
  });
  const matExteriorStone = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: plasterTex,
    tint: 0xd8cab2,
    matKind: 0,
    roughness: 0.84,
    bumpStrength: 0.42,
    doubleSide: true,
    exterior: true,
  });
  const matDeck = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: deckTex,
    tint: 0xd8ceb9,
    matKind: 3,
    roughness: 0.78,
    bumpStrength: 0.36,
    uvScale: [1, 1],
  });
  const matCoping = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: deckTex,
    tint: 0xe4dccb,
    matKind: 3,
    roughness: 0.62,
    bumpStrength: 0.28,
  });
  const matPoolFloor = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: floorTileTex,
    tint: 0xded9cc,
    matKind: 1,
    roughness: 0.34,
    bumpStrength: 0.48,
  });
  const matPoolWall = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: wallTileTex,
    tint: 0xd4dfd8,
    matKind: 2,
    roughness: 0.28,
    bumpStrength: 0.46,
    doubleSide: true,
  });
  const matIron = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: rustTex,
    tint: 0x454341,
    matKind: 4,
    roughness: 0.66,
    metalness: 0.62,
    bumpStrength: 0.36,
    doubleSide: true,
  });
  const matRustRail = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: rustTex,
    tint: 0xb67746,
    matKind: 4,
    roughness: 0.56,
    metalness: 0.48,
    bumpStrength: 0.42,
  });
  const matWood = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: woodTex,
    tint: 0xbf9f7b,
    matKind: 0,
    roughness: 0.84,
    bumpStrength: 0.42,
  });
  const matMural = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: muralTex,
    tint: 0xdfd8c8,
    matKind: 0,
    roughness: 0.66,
    bumpStrength: 0.32,
  });
  const matFrieze = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: friezeTex,
    tint: 0xd8d0bc,
    matKind: 0,
    roughness: 0.72,
    bumpStrength: 0.30,
  });
  const matDeepWater = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    tint: 0xffffff,
    matKind: 5,
    roughness: 0.04,
    transparent: true,
    depthWrite: false,
    doubleSide: true,
  });
  const matBrokenGlass = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: brokenGlassTex,
    tint: 0xdce4da,
    matKind: 6,
    transparent: true,
    depthWrite: false,
    doubleSide: true,
  });
  const matFoliage = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: foliageTex,
    tint: 0xffffff,
    matKind: 7,
    roughness: 0.68,
    bumpStrength: 0.22,
    doubleSide: true,
    alphaTest: 0.36,
  });
  const matGraffiti = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    map: graffitiTex,
    tint: 0xd8cfc2,
    matKind: 0,
    roughness: 0.88,
    transparent: true,
    depthWrite: false,
  });
  const matDarkVoid = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    tint: 0x050607,
    matKind: 0,
    roughness: 0.98,
  });
  const matDuffelRed = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    tint: 0x922a1d,
    matKind: 0,
    roughness: 0.86,
    bumpStrength: 0.38,
  });
  const matLeather = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    tint: 0x3b2618,
    matKind: 0,
    roughness: 0.58,
    bumpStrength: 0.30,
  });
  const matLifeOrange = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    tint: 0xc65522,
    matKind: 0,
    roughness: 0.64,
    bumpStrength: 0.25,
  });
  const matWhitePlastic = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
    tint: 0xd6d1c0,
    matKind: 0,
    roughness: 0.42,
    bumpStrength: 0.16,
  });

  // Track floor/water meshes that should be hidden during the planar mirror pass
  // so the mirror camera underneath the pool floor never gets blocked by the floor!
  const mirrorHiddenMeshes = [];

  const addBox = (w, h, d, x, y, z, mat, opts = {}) => {
    const geo = new THREE.BoxGeometry(w, h, d);
    if (opts.uvTile) {
      const pos = geo.attributes.position;
      const norm = geo.attributes.normal;
      const uv = geo.attributes.uv;
      const s = opts.uvTile;
      for (let i = 0; i < pos.count; i++) {
        const ax = Math.abs(norm.getX(i));
        const ay = Math.abs(norm.getY(i));
        if (ay > 0.5) uv.setXY(i, pos.getX(i) * s, pos.getZ(i) * s);
        else if (ax > 0.5) uv.setXY(i, pos.getZ(i) * s, pos.getY(i) * s);
        else uv.setXY(i, pos.getX(i) * s, pos.getY(i) * s);
      }
      uv.needsUpdate = true;
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    if (opts.noShadow) mesh.userData.noShadow = true;
    if (opts.hideInMirror) mirrorHiddenMeshes.push(mesh);
    root.add(mesh);
    return mesh;
  };

  // ==========================================================================
  // A. Coastal Stone Seawall, Perimeter Foundation Skirt & Ocean Promenade Steps
  //    (CRITICAL: Sub-foundation slab stays at top y = -2.85, strictly BELOW the
  //     deepest -2.68m pool basin floor, with hollow perimeter seawalls so the
  //     2.7m-deep recessed ceramic pool basin is 100% open & unburied!)
  // ==========================================================================
  // Deep sub-basin seawall base slab (top at y = -2.65, bottom at y = -7.85 -> covers raised y=2.95 seawall!)
  addBox(27.0, 5.2, 38.0, 0.2, -5.25, -0.2, matExteriorStone, {
    uvTile: 0.20,
    hideInMirror: true,
    noShadow: true,
  });
  // 4 Perimeter Seawall Retaining Skirts offset 0.30m OUTSIDE the tiled pool basin walls (ZERO Z-fighting!)
  addBox(8.0, 2.75, 38.0, -9.65, -1.42, -0.2, matExteriorStone, { uvTile: 0.22, hideInMirror: true });
  addBox(8.2, 2.75, 38.0, 9.75, -1.42, -0.2, matExteriorStone, { uvTile: 0.22, hideInMirror: true });
  addBox(11.6, 2.75, 6.4, 0.0, -1.42, -16.1, matExteriorStone, { uvTile: 0.22, hideInMirror: true });
  addBox(11.6, 2.75, 7.8, 0.0, -1.42, 15.0, matExteriorStone, { uvTile: 0.22, hideInMirror: true });

  // Inland courtyard stone threshold apron directly outside the 8 tall arched broken windows (-lx)
  // joining seamlessly with the level y=3.0m overgrown courtyard, rusty van & abandoned parking lot!
  addBox(3.8, 2.6, 35.6, -12.1, -1.35, -0.2, matExteriorStone, {
    uvTile: 0.24,
    hideInMirror: true,
  });
  // Seaward coastal stone terrace bastion, blind Art-Deco wall pilasters & bay steps (+lx, facing turquoise ocean!)
  addBox(4.2, 2.6, 35.6, 12.4, -1.45, -0.2, matExteriorStone, {
    uvTile: 0.24,
    hideInMirror: true,
  });
  for (let s = 0; s < 7; s++) {
    addBox(1.15, 0.42, 16.0, 14.8 + s * 0.92, -0.35 - s * 0.36, 0.0, matExteriorStone, {
      uvTile: 0.35,
      hideInMirror: true,
    });
  }
  // Low coastal stone parapet, classical exterior limestone pilasters & blind arched seaside bays on the seaward facade (+lx)
  addBox(0.55, 0.85, 8.8, 14.2, 0.35, -12.2, matExteriorStone, { uvTile: 0.35 });
  addBox(0.55, 0.85, 8.8, 14.2, 0.35, 12.2, matExteriorStone, { uvTile: 0.35 });
  for (let pz = -14.4; pz <= 14.41; pz += 3.6) {
    addBox(0.52, 9.2, 0.68, 11.2, 4.4, pz, matExteriorStone, { uvTile: 0.35 });
  }
  // Grand classical blind arched recesses with weathered iron grilles & stone sills facing the turquoise bay!
  const bayArchGeo = new THREE.CylinderGeometry(1.12, 1.12, 0.24, 14);
  bayArchGeo.rotateZ(Math.PI * 0.5);
  for (let bz = -12.6; bz <= 12.61; bz += 3.6) {
    addBox(0.24, 5.2, 2.25, 11.08, 4.35, bz, matPlasterDark, { uvTile: 0.4 });
    const archTop = new THREE.Mesh(bayArchGeo, matPlasterDark);
    archTop.position.set(11.08, 6.95, bz);
    root.add(archTop);
    addBox(0.46, 0.28, 2.65, 11.20, 1.65, bz, matExteriorStone, { uvTile: 0.4 }); // Window sill ledge
    // Vertical & horizontal rusted iron mullion crossbars in the blind coastal arches
    addBox(0.08, 5.8, 0.08, 11.22, 4.85, bz, matRustRail);
    addBox(0.08, 0.08, 2.24, 11.22, 4.2, bz, matRustRail);
    addBox(0.08, 0.08, 2.24, 11.22, 5.8, bz, matRustRail);
  }
  addBox(0.72, 0.62, 34.4, 11.3, 9.25, -0.2, matExteriorStone, { uvTile: 0.32 });

  // ==========================================================================
  // B. Recessed Sloped Tiled Pool Basin, Coping Stones, Drain Grate & Shallow Steps
  // ==========================================================================
  // Poolside concrete promenade decks (4 slabs framing the recessed basin)
  addBox(5.1, 0.4, 32.8, -7.68, -0.2, -0.2, matDeck, { uvTile: 0.32, hideInMirror: true }); // South window deck
  addBox(5.2, 0.4, 32.8, 7.75, -0.2, -0.2, matDeck, { uvTile: 0.32, hideInMirror: true }); // North colonnade deck
  addBox(10.6, 0.4, 5.4, 0.0, -0.2, 13.3, matDeck, { uvTile: 0.32, hideInMirror: true }); // East shallow hero deck
  addBox(10.6, 0.4, 4.2, 0.0, -0.2, -14.5, matDeck, { uvTile: 0.32, hideInMirror: true }); // West diving tower deck

  // Sloped ceramic-tiled pool basin floor (custom subdivided grid matching getPoolFloorY)
  const floorSegX = 20;
  const floorSegZ = 44;
  const basinW = POOL_BOUNDS.xMax - POOL_BOUNDS.xMin;
  const basinL = POOL_BOUNDS.zMax - POOL_BOUNDS.zMin;
  const floorGeo = new THREE.PlaneGeometry(basinW, basinL, floorSegX, floorSegZ);
  floorGeo.rotateX(-Math.PI * 0.5);
  const fPos = floorGeo.attributes.position;
  const fUv = floorGeo.attributes.uv;
  const midZ = (POOL_BOUNDS.zMin + POOL_BOUNDS.zMax) * 0.5;
  for (let i = 0; i < fPos.count; i++) {
    const lx = fPos.getX(i);
    const lz = fPos.getZ(i) + midZ;
    fPos.setZ(i, lz);
    fPos.setY(i, getPoolFloorY(lz));
    fUv.setXY(i, lx * 0.42, lz * 0.42);
  }
  fPos.needsUpdate = true;
  fUv.needsUpdate = true;
  floorGeo.computeVertexNormals();
  const poolFloorMesh = new THREE.Mesh(floorGeo, matPoolFloor);
  poolFloorMesh.userData.noShadow = true;
  mirrorHiddenMeshes.push(poolFloorMesh);
  root.add(poolFloorMesh);

  // 4 Tiled Pool Basin Walls
  const buildPoolWall = (x0, z0, x1, z1, normalSign) => {
    const segs = 28;
    const verts = [];
    const uvs = [];
    const indices = [];
    const totalD = Math.hypot(x1 - x0, z1 - z0);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = x0 + (x1 - x0) * t;
      const z = z0 + (z1 - z0) * t;
      const botY = getPoolFloorY(z) - 0.08;
      const topY = -0.02;
      verts.push(x, topY, z, x, botY, z);
      uvs.push(t * totalD * 0.42, 0.0, t * totalD * 0.42, (topY - botY) * 0.42);
      if (i < segs) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        if (normalSign > 0) indices.push(a, b, c, b, d, c);
        else indices.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, matPoolWall);
    root.add(m);
    return m;
  };
  buildPoolWall(POOL_BOUNDS.xMin, POOL_BOUNDS.zMin, POOL_BOUNDS.xMin, POOL_BOUNDS.zMax, 1);
  buildPoolWall(POOL_BOUNDS.xMax, POOL_BOUNDS.zMin, POOL_BOUNDS.xMax, POOL_BOUNDS.zMax, -1);
  buildPoolWall(POOL_BOUNDS.xMin, POOL_BOUNDS.zMin, POOL_BOUNDS.xMax, POOL_BOUNDS.zMin, -1);
  buildPoolWall(POOL_BOUNDS.xMin, POOL_BOUNDS.zMax, POOL_BOUNDS.xMax, POOL_BOUNDS.zMax, 1);

  // Beveled Stone Pool Coping Stones + Recessed Metal Drain Grating Channel
  const copingH = 0.09;
  const copingW = 0.44;
  // South & North long coping rails (segmented blocks for architectural realism!)
  for (let lz = POOL_BOUNDS.zMin; lz < POOL_BOUNDS.zMax; lz += 1.05) {
    const segL = Math.min(1.01, POOL_BOUNDS.zMax - lz);
    const cz = lz + segL * 0.5;
    addBox(copingW, copingH, segL, POOL_BOUNDS.xMin - 0.19, 0.045, cz, matCoping, { uvTile: 0.6 });
    addBox(copingW, copingH, segL, POOL_BOUNDS.xMax + 0.19, 0.045, cz, matCoping, { uvTile: 0.6 });
  }
  // East & West coping rails (leaving gap for shallow entry steps on East!)
  for (let lx = POOL_BOUNDS.xMin - 0.38; lx < POOL_BOUNDS.xMax + 0.38; lx += 0.96) {
    const segW = Math.min(0.92, POOL_BOUNDS.xMax + 0.38 - lx);
    const cx = lx + segW * 0.5;
    addBox(segW, copingH, copingW, cx, 0.045, POOL_BOUNDS.zMin - 0.19, matCoping, { uvTile: 0.6 });
    // East shallow coping runs full width right along the top entry step!
    addBox(segW, copingH, copingW, cx, 0.045, POOL_BOUNDS.zMax + 0.19, matCoping, { uvTile: 0.6 });
  }
  // Recessed Rusted Cast-Iron Drain Grating Channel right in front of Hero View!
  addBox(11.4, 0.025, 0.24, 0.0, 0.008, POOL_BOUNDS.zMax + 0.62, matDarkVoid, { noShadow: true });
  const grateBarGeo = new THREE.BoxGeometry(0.032, 0.022, 0.22);
  const grateBars = new THREE.InstancedMesh(grateBarGeo, matIron, 110);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 110; i++) {
    dummy.position.set(-5.4 + i * 0.10, 0.022, POOL_BOUNDS.zMax + 0.62);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    grateBars.setMatrixAt(i, dummy.matrix);
  }
  grateBars.instanceMatrix.needsUpdate = true;
  root.add(grateBars);

  // Shallow End Tiled Entry Steps + Iconic Curved Rusted Handrails (Hero Foreground!)
  for (let s = 0; s < 4; s++) {
    const stepY = -0.22 - s * 0.23;
    const stepZ = POOL_BOUNDS.zMax - 0.26 - s * 0.38;
    addBox(3.8, 0.22, 0.42, -0.95, stepY, stepZ, matPoolWall, { uvTile: 0.65 });
    addBox(3.84, 0.045, 0.44, -0.95, stepY + 0.115, stepZ, matCoping, { uvTile: 0.8 });
  }
  // Left & Right Curved Rusted Shallow Entry Handrails (matches 11_view_start.png!)
  const addEntryHandrail = (hx) => {
    const railGeo = createCurvedTubeGeo(
      [
        [hx, 0.04, POOL_BOUNDS.zMax + 0.42],
        [hx, 0.86, POOL_BOUNDS.zMax + 0.36],
        [hx, 0.82, POOL_BOUNDS.zMax - 0.22],
        [hx, 0.22, POOL_BOUNDS.zMax - 1.38],
        [hx, -0.35, POOL_BOUNDS.zMax - 1.72],
        [hx, -1.06, POOL_BOUNDS.zMax - 1.72],
      ],
      0.034,
      36,
      10
    );
    root.add(new THREE.Mesh(railGeo, matRustRail));
    // Flange base plate bolted to deck
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.03, 12), matIron);
    flange.position.set(hx, 0.02, POOL_BOUNDS.zMax + 0.42);
    root.add(flange);
  };
  addEntryHandrail(-2.72);
  addEntryHandrail(0.76);

  // 4 Curved Pool Wall Ladders (2 on South wall, 2 on North wall)
  const addPoolLadder = (lxSide, lzPos) => {
    const inward = lxSide < 0 ? 1 : -1;
    const fx = lxSide;
    const botY = getPoolFloorY(lzPos);
    for (const dz of [-0.26, 0.26]) {
      const geo = createCurvedTubeGeo(
        [
          [fx - inward * 0.38, 0.04, lzPos + dz],
          [fx - inward * 0.35, 0.88, lzPos + dz],
          [fx + inward * 0.08, 0.88, lzPos + dz],
          [fx + inward * 0.14, 0.25, lzPos + dz],
          [fx + inward * 0.14, botY + 0.05, lzPos + dz],
        ],
        0.028,
        28,
        8
      );
      root.add(new THREE.Mesh(geo, matRustRail));
    }
    const nRungs = Math.max(3, Math.floor((0.1 - botY) / 0.34));
    for (let r = 0; r < nRungs; r++) {
      const ry = -0.24 - r * 0.33;
      if (ry < botY + 0.15) break;
      addBox(0.06, 0.032, 0.54, fx + inward * 0.14, ry, lzPos, matRustRail);
    }
  };
  addPoolLadder(POOL_BOUNDS.xMin, 6.2);
  addPoolLadder(POOL_BOUNDS.xMin, -6.4);
  addPoolLadder(POOL_BOUNDS.xMax, 5.2);
  addPoolLadder(POOL_BOUNDS.xMax, -7.2);

  // Crisp Ceramic Depth Plaques (1m00, 1m40, 2m80) mounted along pool walls
  const addWallSign = (text, x, y, z, ry, w = 0.68, h = 0.24) => {
    const tex = createSignTexture(text, '', '#dcd5c2', '#26343a');
    const m = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
      map: tex,
      matKind: 0,
      roughness: 0.42,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    mesh.userData.noShadow = true;
    root.add(mesh);
  };
  addWallSign('1m00', POOL_BOUNDS.xMin + 0.02, -0.26, 8.2, Math.PI * 0.5, 0.46, 0.18);
  addWallSign('1m40', POOL_BOUNDS.xMin + 0.02, -0.26, -1.8, Math.PI * 0.5, 0.46, 0.18);
  addWallSign('1m00', POOL_BOUNDS.xMax - 0.02, -0.26, 7.6, -Math.PI * 0.5, 0.46, 0.18);
  addWallSign('1m40', POOL_BOUNDS.xMax - 0.02, -0.26, -1.8, -Math.PI * 0.5, 0.46, 0.18);
  addWallSign('2m80', POOL_BOUNDS.xMax - 0.02, -0.26, -10.4, -Math.PI * 0.5, 0.46, 0.18);

  // Deep-End Shallow Stagnant Emerald Pool Water Surface (with real Planar Mirror reflection!)
  const waterGeo = new THREE.PlaneGeometry(basinW - 0.06, 8.15);
  waterGeo.rotateX(-Math.PI * 0.5);
  const waterMesh = new THREE.Mesh(waterGeo, matDeepWater);
  waterMesh.position.set(0.0, -1.68, -8.35);
  waterMesh.userData.noShadow = true;
  mirrorHiddenMeshes.push(waterMesh);
  root.add(waterMesh);

  // ==========================================================================
  // C. South Wall: 8 Towering Semicircular Arched Sunburst Windows, Pilasters,
  //    Broken Glass, Cast-Iron Radiator & Refined Coastal Exterior Facade
  // ==========================================================================
  // Iconic Afterlight proportions: wide 2.76m arches, sill 1.85m, springline 5.55m,
  // semicircular radial fanlight crown at 6.93m -> ALL 8 arches prominently visible in Hero View!
  const southWallGeo = createArchedWallGeometry(33.2, 9.5, 0.78, WINDOW_Z_CENTERS, 2.76, 1.85, 5.55);
  const southWallMesh = new THREE.Mesh(southWallGeo, matPlaster);
  southWallMesh.position.set(POOL_BOUNDS.windowWallX, 0.0, -0.2);
  root.add(southWallMesh);

  // Exterior sunlit Mediterranean stone facade skin + classical pilasters & cornice bands
  const southExtMesh = new THREE.Mesh(southWallGeo, matExteriorStone);
  southExtMesh.position.set(POOL_BOUNDS.windowWallX - 0.24, 0.0, -0.2);
  southExtMesh.userData.noShadow = true;
  root.add(southExtMesh);
  // Exterior architectural pilasters & stringcourse cornice on West/South/East facades
  for (let i = 0; i <= 8; i++) {
    const pz = -14.4 + i * 3.6;
    addBox(0.32, 9.4, 0.62, -10.58, 4.7, pz, matExteriorStone, { uvTile: 0.34, noShadow: true });
  }
  for (const bx of [-8.0, -4.0, 0.0, 4.0, 8.0]) {
    addBox(0.58, 10.6, 0.32, bx, 5.3, -17.02, matExteriorStone, { uvTile: 0.34, noShadow: true });
  }
  addBox(21.8, 0.42, 0.55, 0.1, 9.45, -17.02, matExteriorStone, { uvTile: 0.4, noShadow: true });
  addBox(21.8, 0.34, 0.48, 0.1, 4.85, -17.00, matExteriorStone, { uvTile: 0.4, noShadow: true });
  addBox(0.65, 0.42, 33.8, -10.55, 9.45, -0.2, matExteriorStone, { uvTile: 0.4, noShadow: true });

  // 9 Heavy Chamfered Limestone Interior Pilasters with Capitals & Bases (slimmed depth so arches stay wide open!)
  for (let i = 0; i <= 8; i++) {
    const pz = -14.4 + i * 3.6;
    addBox(0.46, 9.0, 0.56, -9.56, 4.5, pz, matPlaster, { uvTile: 0.34 });
    addBox(0.62, 0.30, 0.72, -9.54, 8.78, pz, matCoping, { uvTile: 0.45 });
    addBox(0.60, 0.44, 0.70, -9.54, 0.22, pz, matCoping, { uvTile: 0.45 });
  }
  // Moulded Stone Window Sills & Cornice
  addBox(0.95, 0.22, 33.4, -9.85, 1.78, -0.2, matCoping, { uvTile: 0.42 });
  addBox(0.75, 0.32, 33.4, -9.66, 9.18, -0.2, matCoping, { uvTile: 0.42 });

  // Intricate Industrial Steel Window Mullions + Radial Sunburst Fanlights + Jagged Broken Glass
  const archR = 1.38;
  const winGlassGeo = new THREE.PlaneGeometry(2.68, 3.68);
  for (let w = 0; w < WINDOW_Z_CENTERS.length; w++) {
    const wz = WINDOW_Z_CENTERS[w];
    const wx = POOL_BOUNDS.windowWallX + 0.04;
    // Outer vertical frame bars
    addBox(0.07, 3.72, 0.07, wx, 3.70, wz - archR + 0.03, matIron);
    addBox(0.07, 3.72, 0.07, wx, 3.70, wz + archR - 0.03, matIron);
    // 3 interior vertical mullions
    for (const dz of [-0.68, 0.0, 0.68]) {
      addBox(0.055, 3.72, 0.042, wx, 3.70, wz + dz, matIron);
    }
    // 4 horizontal transoms (cast crisp rectangular grid shadows across the pool!)
    for (const ty of [2.62, 3.55, 4.55, 5.55]) {
      addBox(0.065, 0.05, 2.76, wx, ty, wz, matIron);
    }
    // Semicircular fanlight arch rim + inner concentric ring
    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(archR - 0.03, 0.042, 8, 26, Math.PI), matIron);
    ringOuter.rotation.y = Math.PI * 0.5;
    ringOuter.position.set(wx, 5.55, wz);
    root.add(ringOuter);

    const ringInner = new THREE.Mesh(new THREE.TorusGeometry(archR * 0.44, 0.030, 6, 18, Math.PI), matIron);
    ringInner.rotation.y = Math.PI * 0.5;
    ringInner.position.set(wx, 5.55, wz);
    root.add(ringInner);

    // 7 Radial Sunburst Fanlight Spokes (iconic Afterlight radial arch silhouette!)
    for (let k = 1; k <= 7; k++) {
      const a = (k / 8) * Math.PI;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.045, archR, 0.034), matIron);
      spoke.position.set(wx, 5.55 + Math.sin(a) * archR * 0.5, wz + Math.cos(a) * archR * 0.5);
      spoke.rotation.x = a - Math.PI * 0.5;
      root.add(spoke);
    }

    // Broken dusty glass pane silhouette (noShadow so crisp mullion shadows shine through)
    const glass = new THREE.Mesh(winGlassGeo, matBrokenGlass);
    glass.position.set(wx - 0.04, 3.70, wz);
    glass.rotation.y = Math.PI * 0.5;
    glass.userData.noShadow = true;
    root.add(glass);
  }

  // Vintage Cast-Iron Radiator tucked under Window #8 (foreground left!)
  for (let r = 0; r < 11; r++) {
    addBox(0.24, 0.78, 0.065, -9.42, 0.48, 11.75 + r * 0.11, matIron);
  }
  addBox(0.14, 0.06, 1.32, -9.42, 0.82, 12.3, matIron);
  addBox(0.14, 0.06, 1.32, -9.42, 0.14, 12.3, matIron);

  // ==========================================================================
  // D. West End: Monumental Twin-Dolphin Mosaic Mural & Sculpted Art-Deco Diving Tower
  // ==========================================================================
  addBox(21.2, 11.6, 0.85, 0.1, 5.8, -16.4, matPlaster, { uvTile: 0.24 });
  addBox(21.4, 11.8, 0.32, 0.1, 5.8, -16.85, matExteriorStone, { uvTile: 0.24, noShadow: true });

  // Grand Twin-Dolphin Rising-Sun Mosaic Mural (framed in beveled stone)
  const muralFrame = addBox(10.8, 5.15, 0.18, 0.0, 6.75, -15.88, matCoping, { uvTile: 0.5 });
  const muralPlane = new THREE.Mesh(new THREE.PlaneGeometry(10.3, 4.75), matMural);
  muralPlane.position.set(0.0, 6.75, -15.77);
  muralPlane.userData.noShadow = true;
  root.add(muralPlane);

  // Recessed Dark Exit Portal under the right side of the mural (with SORTIE plaque)
  addBox(2.2, 2.95, 0.24, 2.95, 1.48, -15.92, matDarkVoid, { noShadow: true });
  addBox(2.45, 0.22, 0.34, 2.95, 3.02, -15.86, matCoping);
  addWallSign('SORTIE →', 2.95, 3.24, -15.80, 0, 0.88, 0.24);

  // Sculpted Two-Tier Art-Deco Concrete Diving Tower (flared corbelled pedestal!)
  const towerZ = -13.35;
  addBox(1.45, 0.55, 1.55, 0.0, 0.28, towerZ, matCoping, { uvTile: 0.6 }); // plinth
  addBox(0.92, 3.85, 1.08, 0.0, 2.25, towerZ - 0.12, matPlaster, { uvTile: 0.45 }); // main fluted shaft
  // Lower 1.8m flared cantilever platform
  addBox(1.85, 0.24, 2.55, 0.0, 2.15, towerZ + 0.45, matCoping, { uvTile: 0.6 });
  addBox(1.32, 0.38, 1.45, 0.0, 1.88, towerZ + 0.12, matPlaster, { uvTile: 0.5 }); // corbel bracket
  // Upper 3.85m flared cantilever platform
  addBox(2.15, 0.26, 2.85, 0.0, 3.92, towerZ + 0.58, matCoping, { uvTile: 0.6 });
  addBox(1.42, 0.42, 1.55, 0.0, 3.62, towerZ + 0.18, matPlaster, { uvTile: 0.5 }); // upper corbel
  // Textured weathered springboard plank jutting over the deep water
  addBox(0.56, 0.07, 3.15, 0.0, 4.10, towerZ + 1.45, matWood, { uvTile: 0.8 });
  // Rusted iron safety railings around upper & lower diving decks + rear ladder
  for (const sx of [-0.98, 0.98]) {
    addBox(0.045, 0.96, 0.045, sx, 4.52, towerZ - 0.65, matRustRail);
    addBox(0.045, 0.96, 0.045, sx, 4.52, towerZ + 1.25, matRustRail);
    addBox(0.045, 0.045, 1.95, sx, 4.98, towerZ + 0.30, matRustRail);
    addBox(0.045, 0.045, 1.95, sx, 4.52, towerZ + 0.30, matRustRail);
  }
  for (const lx of [-0.28, 0.28]) {
    addBox(0.04, 4.25, 0.04, lx, 2.15, towerZ - 0.78, matRustRail);
  }
  for (let r = 0; r < 11; r++) {
    addBox(0.58, 0.032, 0.032, 0.0, 0.35 + r * 0.35, towerZ - 0.78, matRustRail);
  }

  // 4 Numbered Art-Deco Starting Blocks along the Deep-End Coping (1, 2, 3, 4)
  const blockXs = [-3.4, -1.25, 1.25, 3.4];
  for (let i = 0; i < 4; i++) {
    const bx = blockXs[i];
    addBox(0.58, 0.52, 0.62, bx, 0.26, POOL_BOUNDS.zMin - 0.45, matCoping, { uvTile: 0.8 });
    addBox(0.62, 0.08, 0.66, bx, 0.55, POOL_BOUNDS.zMin - 0.42, matPlasterDark, { rx: 0.12 });
    addWallSign(`${i + 1}`, bx, 0.28, POOL_BOUNDS.zMin - 0.13, 0, 0.26, 0.22);
  }

  // ==========================================================================
  // E. North Wing: Two-Story Arched Colonnade, Art-Deco Wave Frieze, Ornate Balustrade,
  //    VESTIAIRES / DOUCHES Doorways & Grand Mezzanine Staircase (matches 13_look_right.png!)
  // ==========================================================================
  // North Back Wall (with dark recessed doorway alcoves)
  addBox(0.85, 10.6, 33.4, 10.35, 5.3, -0.2, matPlaster, { uvTile: 0.24 });
  addBox(0.32, 10.8, 33.6, 10.82, 5.3, -0.2, matExteriorStone, { uvTile: 0.24, noShadow: true });

  // Mezzanine Floor Slab & Ceilings
  addBox(4.95, 0.46, 32.8, 7.95, POOL_BOUNDS.mezzY, -0.2, matPlasterDark, { uvTile: 0.3 });

  // 9 Heavy Chamfered Limestone Colonnade Piers (lower & upper stories)
  for (let i = 0; i <= 8; i++) {
    const pz = -14.4 + i * 3.6;
    // Lower pier plinth, shaft & molded capital
    addBox(0.86, 0.38, 0.86, POOL_BOUNDS.colonnadeX, 0.19, pz, matCoping, { uvTile: 0.5 });
    addBox(0.68, 3.65, 0.68, POOL_BOUNDS.colonnadeX, 2.15, pz, matPlaster, { uvTile: 0.38 });
    addBox(0.92, 0.28, 0.92, POOL_BOUNDS.colonnadeX, 4.02, pz, matCoping, { uvTile: 0.5 });
    // Upper mezzanine pier rising to the vault springline
    addBox(0.56, 4.55, 0.56, POOL_BOUNDS.colonnadeX, 6.95, pz, matPlasterDark, { uvTile: 0.38 });
  }

  // Graceful Semicircular Arched Spandrels spanning between piers
  const arcadeGeo = createColonnadeArchFasciaGeometry(32.4, 3.15, 4.42, 0.56, WINDOW_Z_CENTERS, 2.75);
  const arcadeMesh = new THREE.Mesh(arcadeGeo, matPlaster);
  arcadeMesh.position.set(POOL_BOUNDS.colonnadeX, 0.0, -0.2);
  root.add(arcadeMesh);

  // Iconic Painted Art-Deco Wave-Scroll Mezzanine Frieze Band
  const friezeMesh = new THREE.Mesh(new THREE.PlaneGeometry(32.4, 0.68), matFrieze);
  friezeMesh.position.set(POOL_BOUNDS.colonnadeX - 0.30, 4.56, -0.2);
  friezeMesh.rotation.y = -Math.PI * 0.5;
  friezeMesh.userData.noShadow = true;
  root.add(friezeMesh);
  addBox(0.72, 0.16, 32.8, POOL_BOUNDS.colonnadeX - 0.04, 4.94, -0.2, matCoping, { uvTile: 0.5 });

  // Ornate Rusted Wrought-Iron Mezzanine Balustrade (casts delicate lace-like shadows!)
  addBox(0.06, 0.06, 32.0, POOL_BOUNDS.colonnadeX - 0.16, 5.98, -0.2, matRustRail);
  addBox(0.05, 0.05, 32.0, POOL_BOUNDS.colonnadeX - 0.16, 5.12, -0.2, matRustRail);
  const balBarGeo = new THREE.BoxGeometry(0.032, 0.88, 0.032);
  const nBals = 148;
  const balInst = new THREE.InstancedMesh(balBarGeo, matIron, nBals);
  for (let i = 0; i < nBals; i++) {
    dummy.position.set(POOL_BOUNDS.colonnadeX - 0.16, 5.55, -15.6 + i * 0.212);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    balInst.setMatrixAt(i, dummy.matrix);
  }
  balInst.instanceMatrix.needsUpdate = true;
  root.add(balInst);

  // Exposed Rusted Overhead Water Pipes running along the colonnade ceiling!
  for (const py of [3.78, 3.96]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 31.6, 8), matRustRail);
    pipe.rotation.x = Math.PI * 0.5;
    pipe.position.set(POOL_BOUNDS.colonnadeX + 0.58, py, -0.2);
    root.add(pipe);
  }

  // Recessed Dark Doorways + Authentic French Enamel Signs (VESTIAIRES & DOUCHES)
  const addRecessedDoor = (zPos, signTitle, doorW = 1.85, doorH = 2.75) => {
    addBox(0.28, doorH, doorW, 9.88, doorH * 0.5, zPos, matDarkVoid, { noShadow: true });
    addBox(0.36, doorH + 0.22, 0.18, 9.84, (doorH + 0.18) * 0.5, zPos - doorW * 0.5 - 0.08, matCoping);
    addBox(0.36, doorH + 0.22, 0.18, 9.84, (doorH + 0.18) * 0.5, zPos + doorW * 0.5 + 0.08, matCoping);
    addBox(0.38, 0.22, doorW + 0.36, 9.84, doorH + 0.14, zPos, matCoping);
    const sTex = createSignTexture(signTitle);
    const sMat = createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
      map: sTex,
      matKind: 0,
      roughness: 0.44,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.34), sMat);
    sign.position.set(9.86, doorH + 0.46, zPos);
    sign.rotation.y = -Math.PI * 0.5;
    sign.userData.noShadow = true;
    root.add(sign);
  };
  addRecessedDoor(-4.2, 'DOUCHES', 1.55, 2.65);
  addRecessedDoor(1.8, 'VESTIAIRES', 2.05, 2.78);
  addWallSign('NE PAS COURIR', 9.88, 2.38, 4.15, -Math.PI * 0.5, 0.72, 0.42);

  // Grand Mezzanine Concrete Staircase along the East-North Colonnade Wall (matches 13_look_right.png!)
  const nStairs = 17;
  for (let s = 0; s < nStairs; s++) {
    const sy = 0.24 + s * 0.255;
    const sz = 4.6 + s * 0.52;
    addBox(1.58, 0.25, 0.56, 9.08, sy, sz, matCoping, { uvTile: 0.65 });
  }
  // Solid diagonal stair under-wall & rusted stair handrail
  const stairRailGeo = createCurvedTubeGeo(
    [
      [8.22, 1.02, 4.45],
      [8.22, 2.85, 8.2],
      [8.22, 5.25, 13.2],
    ],
    0.032,
    18,
    8
  );
  root.add(new THREE.Mesh(stairRailGeo, matRustRail));
  for (let p = 0; p < 7; p++) {
    const t = p / 6;
    addBox(0.04, 0.96, 0.04, 8.22, 0.55 + t * 4.25, 4.6 + t * 8.4, matRustRail);
  }
  // Solid diagonal concrete stair stringer & under-stair support wall (tucked flush under steps!)
  addBox(1.54, 0.34, 8.5, 9.08, 2.02, 8.75, matPlasterDark, { uvTile: 0.35, rx: -0.44 });
  addBox(1.54, 2.35, 5.2, 9.10, 1.18, 11.4, matPlasterDark, { uvTile: 0.35 });

  // Layered Street-Art Graffiti Decals on Damp Lower Window Wall & Colonnade Back Wall
  const addGraffiti = (x, y, z, ry, w = 3.8, h = 1.75) => {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matGraffiti);
    g.position.set(x, y, z);
    g.rotation.y = ry;
    g.userData.noShadow = true;
    root.add(g);
  };
  addGraffiti(-9.60, 1.12, 8.8, Math.PI * 0.5, 3.6, 1.55);
  addGraffiti(-9.60, 1.08, -1.8, Math.PI * 0.5, 3.4, 1.5);
  addGraffiti(9.88, 1.42, -0.8, -Math.PI * 0.5, 4.2, 1.85);
  addGraffiti(9.88, 1.38, -7.8, -Math.PI * 0.5, 3.8, 1.65);
  addGraffiti(POOL_BOUNDS.xMin + 0.03, -0.92, -6.2, Math.PI * 0.5, 2.8, 1.15);

  // ==========================================================================
  // F. East Entrance Wall (behind Hero Viewpoint — encloses hall for realistic GI!)
  // ==========================================================================
  addBox(10.4, 11.6, 0.85, -5.0, 5.8, 16.0, matPlaster, { uvTile: 0.24 });
  addBox(6.2, 11.6, 0.85, 7.6, 5.8, 16.0, matPlaster, { uvTile: 0.24 });
  addBox(5.6, 6.2, 0.85, 1.9, 8.6, 16.0, matPlaster, { uvTile: 0.24 });
  addBox(21.4, 11.8, 0.32, 0.1, 5.8, 16.45, matExteriorStone, { uvTile: 0.24, noShadow: true });

  // ==========================================================================
  // G. Coffered Barrel-Vault Roof, 9 Riveted Steel Warren Trusses, 4 Broken Skylights & Bunting
  // ==========================================================================
  // Curved barrel-vault ceiling built in segments, leaving 4 authentic broken skylight apertures!
  const vaultSegsX = 18;
  const vaultSegsZ = 34;
  const vXMin = -10.35;
  const vXMax = 10.55;
  const vZMin = -16.6;
  const vZMax = 16.2;
  const vVerts = [];
  const vUvs = [];
  const vIndices = [];
  const dxV = (vXMax - vXMin) / vaultSegsX;
  const dzV = (vZMax - vZMin) / vaultSegsZ;

  for (let iz = 0; iz < vaultSegsZ; iz++) {
    const z0 = vZMin + iz * dzV;
    const z1 = z0 + dzV;
    const zm = (z0 + z1) * 0.5;
    for (let ix = 0; ix < vaultSegsX; ix++) {
      const x0 = vXMin + ix * dxV;
      const x1 = x0 + dxV;
      const xm = (x0 + x1) * 0.5;
      // Carve out the 4 jagged broken skylight holes!
      let isHole = false;
      for (let s = 0; s < SKYLIGHT_Z_RANGES.length; s++) {
        const sk = SKYLIGHT_Z_RANGES[s];
        if (xm >= sk.x0 && xm <= sk.x1 && zm >= sk.z0 && zm <= sk.z1) {
          isHole = true;
          break;
        }
      }
      if (isHole) continue;
      const y0 = getVaultCeilingY(x0);
      const y1 = getVaultCeilingY(x1);
      const base = vVerts.length / 3;
      vVerts.push(x0, y0, z0, x1, y1, z0, x1, y1, z1, x0, y0, z1);
      vUvs.push(x0 * 0.22, z0 * 0.22, x1 * 0.22, z0 * 0.22, x1 * 0.22, z1 * 0.22, x0 * 0.22, z1 * 0.22);
      vIndices.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }
  }
  const vaultGeo = new THREE.BufferGeometry();
  vaultGeo.setAttribute('position', new THREE.Float32BufferAttribute(vVerts, 3));
  vaultGeo.setAttribute('uv', new THREE.Float32BufferAttribute(vUvs, 2));
  vaultGeo.setIndex(vIndices);
  vaultGeo.computeVertexNormals();
  const vaultMesh = new THREE.Mesh(vaultGeo, matPlasterDark);
  root.add(vaultMesh);

  // Exterior Roof Cap Parapet Walls & Weathered Copper/Slate Curved Barrel-Vault Shell
  addBox(0.55, 1.25, 33.4, -10.35, 9.65, -0.2, matExteriorStone, { uvTile: 0.35 });
  addBox(0.55, 1.25, 33.4, 10.55, 9.65, -0.2, matExteriorStone, { uvTile: 0.35 });
  const extRoofMesh = new THREE.Mesh(vaultGeo, matIron);
  extRoofMesh.position.set(0.0, 0.28, 0.0);
  extRoofMesh.userData.noShadow = true;
  root.add(extRoofMesh);

  // Broken Steel Skylight Frame Mullions across the 4 roof holes (cast iconic skylight grid shadows!)
  for (let s = 0; s < SKYLIGHT_Z_RANGES.length; s++) {
    const sk = SKYLIGHT_Z_RANGES[s];
    const nBarsZ = 5;
    for (let k = 0; k <= nBarsZ; k++) {
      const bz = sk.z0 + (k / nBarsZ) * (sk.z1 - sk.z0);
      const xm = (sk.x0 + sk.x1) * 0.5;
      addBox(sk.x1 - sk.x0, 0.08, 0.07, xm, getVaultCeilingY(xm) - 0.04, bz, matIron);
    }
    const nBarsX = 4;
    for (let k = 0; k <= nBarsX; k++) {
      const bx = sk.x0 + (k / nBarsX) * (sk.x1 - sk.x0);
      addBox(0.07, 0.08, sk.z1 - sk.z0, bx, getVaultCeilingY(bx) - 0.04, (sk.z0 + sk.z1) * 0.5, matIron);
    }
  }

  // 9 Riveted Arched Steel Warren Roof Trusses with Diagonal Web Lattice + Purlins
  const trussZs = [-14.4, -10.8, -7.2, -3.6, 0.0, 3.6, 7.2, 10.8, 14.4];
  for (let t = 0; t < trussZs.length; t++) {
    const tz = trussZs[t];
    const segs = 12;
    for (let i = 0; i < segs; i++) {
      const x0 = -9.6 + (i / segs) * 19.4;
      const x1 = -9.6 + ((i + 1) / segs) * 19.4;
      const xm = (x0 + x1) * 0.5;
      const topY0 = getVaultCeilingY(x0) - 0.12;
      const topY1 = getVaultCeilingY(x1) - 0.12;
      const botY0 = topY0 - 0.78;
      const botY1 = topY1 - 0.78;
      const len = Math.hypot(x1 - x0, topY1 - topY0);
      const ang = Math.atan2(topY1 - topY0, x1 - x0);
      // Upper & lower arch chords
      addBox(len + 0.04, 0.11, 0.14, xm, (topY0 + topY1) * 0.5, tz, matIron, { rz: ang });
      addBox(len + 0.04, 0.10, 0.14, xm, (botY0 + botY1) * 0.5, tz, matIron, { rz: ang });
      // Vertical post & diagonal Warren strut
      addBox(0.06, 0.78, 0.08, x0, (topY0 + botY0) * 0.5, tz, matIron);
      const dLen = Math.hypot(x1 - x0, topY1 - botY0);
      const dAng = Math.atan2(topY1 - botY0, x1 - x0);
      addBox(dLen, 0.055, 0.07, xm, (topY1 + botY0) * 0.5, tz, matIron, { rz: dAng });
    }
  }
  // Longitudinal Steel Roof Purlins + Hanging Enamel Industrial Pendant Lamps
  for (const px of [-6.8, -3.2, 0.2, 3.6, 7.0]) {
    addBox(0.11, 0.12, 32.2, px, getVaultCeilingY(px) - 0.22, -0.2, matIron);
  }
  for (const lz of [-9.0, -1.8, 5.4, 11.4]) {
    for (const lx of [-3.4, 3.2]) {
      const cy = getVaultCeilingY(lx) - 0.85;
      addBox(0.025, 2.35, 0.025, lx, cy - 1.18, lz, matIron);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 14, 1, true), matIron);
      shade.position.set(lx, cy - 2.38, lz);
      root.add(shade);
    }
  }

  // 3 Sagging Catenary Strings of Tattered Vintage Triangular Cloth Bunting Pennants!
  const buntingFlags = [];
  const flagColors = [0x8b281c, 0x3b4d3e, 0xa87d36, 0x2d3f4c, 0x733224, 0x9b8b69];
  const flagMats = flagColors.map((hex) =>
    createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
      tint: hex,
      matKind: 0,
      roughness: 0.92,
      doubleSide: true,
    })
  );
  const flagGeo = new THREE.BufferGeometry();
  flagGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0.02, -0.58, 0], 3)
  );
  flagGeo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2));
  flagGeo.computeVertexNormals();

  const buntingRng = createRng(6022);
  const buntingStrings = [
    { zA: 9.8, zB: 6.2, yEnd: 7.45, sag: 1.48 },
    { zA: 1.4, zB: -1.8, yEnd: 7.35, sag: 1.55 },
    { zA: -7.6, zB: -10.8, yEnd: 7.25, sag: 1.42 },
  ];
  for (let s = 0; s < buntingStrings.length; s++) {
    const st = buntingStrings[s];
    const pts = [];
    for (let k = 0; k <= 16; k++) {
      const t = k / 16;
      const x = -9.35 + t * 15.1;
      const z = st.zA + (st.zB - st.zA) * t;
      const y = st.yEnd - Math.sin(t * Math.PI) * st.sag;
      pts.push([x, y, z]);
    }
    root.add(new THREE.Mesh(createCurvedTubeGeo(pts, 0.014, 24, 5), matIron));
    const nFlags = 22;
    for (let f = 1; f < nFlags; f++) {
      if (buntingRng() < 0.14) continue; // Missing tattered flags!
      const t = f / nFlags;
      const x = -9.35 + t * 15.1;
      const z = st.zA + (st.zB - st.zA) * t;
      const y = st.yEnd - Math.sin(t * Math.PI) * st.sag;
      const flag = new THREE.Mesh(flagGeo, flagMats[(f + s * 2) % flagMats.length]);
      flag.position.set(x, y, z);
      flag.rotation.y = Math.atan2(st.zB - st.zA, 15.1);
      flag.scale.set(0.85 + buntingRng() * 0.35, 0.72 + buntingRng() * 0.45, 1.0);
      flag.userData.phase = buntingRng() * Math.PI * 2;
      buntingFlags.push(flag);
      root.add(flag);
    }
  }

  // ==========================================================================
  // H. Rich Afterlight Storytelling Props (Foreground Duffel Bag, Lane Float, Lifeguard Chair,
  //    Crates, Wire Basket, Wheelbarrow, Leaning Door, Rubble Mound & Hundreds of Tile Shards!)
  // ==========================================================================
  // 1. HERO FOREGROUND VINTAGE RED CANVAS DUFFEL BAG + LEATHER STRAPS (matches 11_view_start.png!)
  const duffelGrp = new THREE.Group();
  duffelGrp.position.set(-0.55, 0.24, 11.42);
  duffelGrp.rotation.y = 0.56;
  const bagBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.82, 16), matDuffelRed);
  bagBody.rotation.z = Math.PI * 0.5;
  bagBody.scale.set(1.0, 1.0, 0.84);
  duffelGrp.add(bagBody);
  for (const sx of [-0.40, 0.40]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.235, 12, 10), matDuffelRed);
    cap.position.set(sx, 0, 0);
    cap.scale.set(0.42, 0.96, 0.84);
    duffelGrp.add(cap);
  }
  // Leather harness straps wrapping the duffel bag & trailing across the sunlit deck
  for (const sx of [-0.18, 0.18]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.242, 0.022, 6, 18), matLeather);
    strap.rotation.y = Math.PI * 0.5;
    strap.position.set(sx, 0, 0);
    duffelGrp.add(strap);
  }
  const handleArch = new THREE.Mesh(
    createCurvedTubeGeo(
      [
        [-0.22, 0.16, 0.08],
        [-0.08, 0.36, 0.04],
        [0.08, 0.36, 0.04],
        [0.22, 0.16, 0.08],
      ],
      0.018,
      16,
      6
    ),
    matLeather
  );
  duffelGrp.add(handleArch);
  const trailStrap = new THREE.Mesh(
    createCurvedTubeGeo(
      [
        [-0.36, -0.04, 0.14],
        [-0.65, -0.19, 0.42],
        [-0.96, -0.21, 0.56],
      ],
      0.016,
      14,
      6
    ),
    matLeather
  );
  duffelGrp.add(trailStrap);
  root.add(duffelGrp);

  // 2. COLORFUL FOAM SWIM-LANE FLOAT ROPE curling across foreground sunlit concrete!
  const floatColors = [0xa83628, 0xc99c38, 0x386a62, 0xb8b098, 0x9c4828];
  const floatMats = floatColors.map((c) =>
    createPiscinePBRMaterial(sharedUniforms, giUniforms, noiseTex, {
      tint: c,
      matKind: 0,
      roughness: 0.74,
    })
  );
  const floatPts = [
    [-0.12, 0.06, 11.12],
    [0.24, 0.06, 11.35],
    [0.44, 0.06, 11.72],
    [0.18, 0.06, 12.08],
    [0.34, 0.06, 12.48],
  ];
  const floatCurve = new THREE.CatmullRomCurve3(floatPts.map((p) => new THREE.Vector3(...p)));
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const p = floatCurve.getPoint(t);
    const tang = floatCurve.getTangent(t);
    const bead = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.11, 10), floatMats[i % floatMats.length]);
    bead.position.copy(p);
    bead.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tang);
    root.add(bead);
  }

  // 3. FOREGROUND LEATHER SATCHEL & SLATTED WOODEN CRATE
  const satchel = addBox(0.46, 0.18, 0.34, 1.38, 0.11, 11.35, matLeather, { ry: -0.28 });
  satchel.rotation.z = 0.08;
  const buildWoodenCrate = (cx, cy, cz, ry = 0, s = 1.0) => {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    g.rotation.y = ry;
    g.scale.setScalar(s);
    for (const sx of [-0.38, 0.38]) {
      for (const sz of [-0.28, 0.28]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.05), matWood);
        post.position.set(sx, 0.22, sz);
        g.add(post);
      }
    }
    for (let r = 0; r < 3; r++) {
      const y = 0.09 + r * 0.14;
      for (const sz of [-0.30, 0.30]) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.10, 0.025), matWood);
        slat.position.set(0, y, sz);
        g.add(slat);
      }
      for (const sx of [-0.40, 0.40]) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.10, 0.62), matWood);
        slat.position.set(sx, y, 0);
        g.add(slat);
      }
    }
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.03, 0.58), matWood);
    base.position.set(0, 0.02, 0);
    g.add(base);
    root.add(g);
  };
  buildWoodenCrate(-2.35, 0.0, 11.68, 0.24, 1.05);
  buildWoodenCrate(8.45, 0.0, 9.25, -0.35, 1.0);
  buildWoodenCrate(7.25, 0.0, -5.6, 0.18, 0.92);

  // 4. ICONIC WOODEN LIFEGUARD CHAIR WITH LIFE RING, FIRST-AID BOX & TATTERED PARASOL
  const lgGrp = new THREE.Group();
  lgGrp.position.set(-7.15, 0.0, 6.85);
  lgGrp.rotation.y = 0.28;
  // 4 splayed weathered timber legs
  const legDefs = [
    [-0.42, 0, -0.45, -0.28, 2.25, -0.32],
    [0.42, 0, -0.45, 0.28, 2.25, -0.32],
    [-0.42, 0, 0.45, -0.28, 2.25, 0.32],
    [0.42, 0, 0.45, 0.28, 2.25, 0.32],
  ];
  for (const [x0, y0, z0, x1, y1, z1] of legDefs) {
    const leg = new THREE.Mesh(createCurvedTubeGeo([[x0, y0, z0], [x1, y1, z1]], 0.036, 4, 6), matWood);
    lgGrp.add(leg);
  }
  // Ladder rungs on the pool-facing side
  for (let r = 0; r < 6; r++) {
    const t = (r + 1) / 7;
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.82 - t * 0.2), matWood);
    rung.position.set(0.39 - t * 0.13, t * 2.2, 0);
    lgGrp.add(rung);
  }
  // Seat, armrests & slatted backrest
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.72), matWood);
  seat.position.set(0, 2.24, 0);
  lgGrp.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.72), matWood);
  back.position.set(-0.31, 2.62, 0);
  back.rotation.z = 0.12;
  lgGrp.add(back);
  for (const sz of [-0.34, 0.34]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.07), matWood);
    arm.position.set(0.0, 2.58, sz);
    lgGrp.add(arm);
  }
  // Tattered Umbrella Canopy overhead
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.55, 8), matRustRail);
  pole.position.set(-0.24, 3.05, 0);
  lgGrp.add(pole);
  const umbrella = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.42, 8, 1, true), matPlasterDark);
  umbrella.position.set(-0.24, 3.82, 0);
  lgGrp.add(umbrella);
  // Orange Life Preserver Ring & White First-Aid Box hanging on the side!
  const lgRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.085, 10, 22), matLifeOrange);
  lgRing.position.set(0.34, 1.28, 0.32);
  lgRing.rotation.y = Math.PI * 0.5;
  lgGrp.add(lgRing);
  const aidBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.32), matWhitePlastic);
  aidBox.position.set(0.28, 1.48, -0.06);
  lgGrp.add(aidBox);
  const redCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.045, 0.13), matDuffelRed);
  redCrossH.position.set(0.375, 1.48, -0.06);
  lgGrp.add(redCrossH);
  const redCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.045), matDuffelRed);
  redCrossV.position.set(0.375, 1.48, -0.06);
  lgGrp.add(redCrossV);
  root.add(lgGrp);

  // 5. POOL BASIN PROPS: Orange Life Ring, Rusted Wire Basket, White Plastic Basin & Collapsed Debris Mound
  const floorRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.095, 10, 24), matLifeOrange);
  floorRing.rotation.x = Math.PI * 0.5;
  floorRing.position.set(1.15, getPoolFloorY(0.8) + 0.09, 0.8);
  root.add(floorRing);

  // Upturned pale plastic wash-basin on right pool floor (matches 11_view_start.png & 13_look_right.png!)
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.20, 0.18, 16, 1, true), matWhitePlastic);
  tub.position.set(3.45, getPoolFloorY(6.4) + 0.09, 6.4);
  tub.rotation.z = 0.24;
  root.add(tub);

  // Rusted wire equipment cage basket on right pool floor
  const basketGrp = new THREE.Group();
  basketGrp.position.set(2.82, getPoolFloorY(2.6) + 0.26, 2.6);
  basketGrp.rotation.y = 0.42;
  for (const sx of [-0.32, 0.32]) {
    for (const sz of [-0.24, 0.24]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.52, 0.025), matRustRail);
      post.position.set(sx, 0, sz);
      basketGrp.add(post);
    }
  }
  for (let r = 0; r < 4; r++) {
    const ry = -0.22 + r * 0.14;
    for (const sz of [-0.24, 0.24]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.02, 0.02), matRustRail);
      m.position.set(0, ry, sz);
      basketGrp.add(m);
    }
    for (const sx of [-0.32, 0.32]) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.50), matRustRail);
      m.position.set(sx, ry, 0);
      basketGrp.add(m);
    }
  }
  root.add(basketGrp);

  // Collapsed timber & rubble mound against mid-left pool basin (matches 15_deep_inside.png!)
  const moundRng = createRng(7703);
  for (let i = 0; i < 16; i++) {
    const len = 1.2 + moundRng() * 1.9;
    addBox(
      0.11,
      0.07,
      len,
      -2.65 + (moundRng() - 0.5) * 2.1,
      getPoolFloorY(-2.4) + 0.14 + moundRng() * 0.72,
      -2.4 + (moundRng() - 0.5) * 2.4,
      i % 3 === 0 ? matRustRail : matWood,
      {
        rx: (moundRng() - 0.5) * 0.65,
        ry: moundRng() * Math.PI,
        rz: (moundRng() - 0.5) * 0.55,
      }
    );
  }

  // 6. COLONNADE PROPS: Leaning Weathered Paneled Door & Vintage Wheelbarrow (matches 13_look_right.png!)
  const leanDoor = addBox(0.08, 2.15, 0.94, 8.95, 1.04, 10.65, matWood, { uvTile: 0.7, ry: 0.24, rz: -0.18 });
  // Rusted vintage wheelbarrow parked beneath the colonnade staircase
  const wbGrp = new THREE.Group();
  wbGrp.position.set(8.25, 0.0, 6.95);
  wbGrp.rotation.y = -1.25;
  const tray = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.28, 0.58), matRustRail);
  tray.position.set(0.0, 0.50, 0.0);
  tray.rotation.z = -0.12;
  wbGrp.add(tray);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.042, 8, 16), matIron);
  wheel.position.set(0.54, 0.22, 0.0);
  wbGrp.add(wheel);
  for (const sz of [-0.22, 0.22]) {
    const hdl = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.04, 0.04), matWood);
    hdl.position.set(-0.08, 0.34, sz);
    hdl.rotation.z = 0.08;
    wbGrp.add(hdl);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.04), matIron);
    leg.position.set(-0.34, 0.18, sz);
    wbGrp.add(leg);
  }
  root.add(wbGrp);

  // 7. HUNDREDS OF CRISP INSTANCED BROKEN GLAZED TILE SHARDS, BRICKS & MORTAR DEBRIS!
  // Replaces blobby floating disks with authentic sharp angular shards & bricks catching sunlight!
  const shardRng = createRng(3091);
  const shardGeo = new THREE.BoxGeometry(0.14, 0.022, 0.11);
  const brickGeo = new THREE.BoxGeometry(0.22, 0.075, 0.11);
  const shardCount = 420;
  const brickCount = 140;
  const shardInst = new THREE.InstancedMesh(shardGeo, matPoolFloor, shardCount);
  const brickInst = new THREE.InstancedMesh(brickGeo, matPlasterDark, brickCount);

  for (let i = 0; i < shardCount; i++) {
    const inPool = shardRng() < 0.66;
    let sx, sy, sz;
    if (inPool) {
      sx = -4.85 + shardRng() * 9.7;
      sz = -7.5 + shardRng() * 17.8;
      sy = getPoolFloorY(sz) + 0.015;
    } else {
      const zone = shardRng();
      if (zone < 0.45) {
        // Sunlit shallow foreground deck
        sx = -4.2 + shardRng() * 9.2;
        sz = 10.75 + shardRng() * 4.2;
      } else {
        // Sunlit colonnade floor
        sx = 5.6 + shardRng() * 4.1;
        sz = -12.0 + shardRng() * 24.0;
      }
      sy = 0.015;
    }
    dummy.position.set(sx, sy, sz);
    dummy.rotation.set((shardRng() - 0.5) * 0.25, shardRng() * Math.PI * 2, (shardRng() - 0.5) * 0.25);
    dummy.scale.set(0.45 + shardRng() * 1.45, 0.6 + shardRng() * 1.1, 0.45 + shardRng() * 1.35);
    dummy.updateMatrix();
    shardInst.setMatrixAt(i, dummy.matrix);
  }
  shardInst.instanceMatrix.needsUpdate = true;
  root.add(shardInst);

  for (let i = 0; i < brickCount; i++) {
    const inPool = shardRng() < 0.58;
    const bx = inPool ? -4.75 + shardRng() * 9.5 : 5.65 + shardRng() * 3.9;
    const bz = inPool ? -6.0 + shardRng() * 16.0 : -11.0 + shardRng() * 23.0;
    const by = (inPool ? getPoolFloorY(bz) : 0.0) + 0.04;
    dummy.position.set(bx, by, bz);
    dummy.rotation.set((shardRng() - 0.5) * 0.35, shardRng() * Math.PI * 2, (shardRng() - 0.5) * 0.35);
    dummy.scale.set(0.55 + shardRng() * 0.9, 0.5 + shardRng() * 0.85, 0.55 + shardRng() * 0.9);
    dummy.updateMatrix();
    brickInst.setMatrixAt(i, dummy.matrix);
  }
  brickInst.instanceMatrix.needsUpdate = true;
  root.add(brickInst);

  // ==========================================================================
  // I. Natural Botanical Climbing Ivy + Sunlit Exterior Coastal Foliage Trees
  //    (Casts REAL dappled leaf shadows across the pool wall & floor via shadow map!)
  // ==========================================================================
  const ivyCardGeo = new THREE.BufferGeometry();
  ivyCardGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        -0.55, 0, 0, 0.55, 0, 0, 0.55, -2.05, 0.08, -0.55, -2.05, 0.08,
        0, 0, -0.55, 0, 0, 0.55, 0.08, -2.05, 0.55, 0.08, -2.05, -0.55,
      ],
      3
    )
  );
  ivyCardGeo.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute(
      [
        0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1,
        1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0,
      ],
      3
    )
  );
  ivyCardGeo.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0], 2)
  );
  ivyCardGeo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);

  const vineRng = createRng(5192);
  const vinePts = [];
  // Climbing olive-green ivy hugging the window pilasters & hanging lightly across window arches
  for (const bz of [-10.8, -7.2, -3.6, 0.0, 3.6, 7.2, 10.8]) {
    for (let k = 0; k < 3; k++) {
      vinePts.push([
        -9.32 + (vineRng() - 0.5) * 0.42,
        8.65 - k * 1.75,
        bz + (vineRng() - 0.5) * 0.72,
        0.58 + vineRng() * 0.52,
        0.72 + vineRng() * 0.62,
      ]);
    }
  }
  // Delicate backlit vine clusters draping from the colonnade mezzanine & skylights
  for (let i = 0; i < 18; i++) {
    const mz = -12.5 + vineRng() * 25.0;
    vinePts.push([
      POOL_BOUNDS.colonnadeX - 0.25,
      4.95,
      mz,
      0.42 + vineRng() * 0.45,
      0.45 + vineRng() * 0.55,
    ]);
  }
  // Sculptural Structured Ash Growth Trees just outside selected arched windows
  // (Exact ashMedium recursive trunks + ash.png alpha-cutout rounded-normal crowns casting
  //  authentic dappled compound-leaf shadows through the arched windows onto the pool tiles!)
  const winAshMats = createStructuredAshMaterials(sharedUniforms, {
    windStrength: new THREE.Vector3(0.48, 0.05, 0.48),
    windFrequency: 0.62,
  });
  const winAshLeafDepthMat = shadowSys.makeDepthMat(winAshMats.texState.leafMap, true);
  winAshMats.texState.leafTargets.push(winAshLeafDepthMat);
  winAshMats.texState.onLeafLoaded.push(() => shadowSys.invalidate());
  const windowAshRecs = [
    { x: -13.4, y: -0.35, z: -7.8, height: 10.2, widthScale: 1.05, ry: 0.4, tr: 0.92, tg: 1.10, tb: 0.50, seed: 0.12 },
    { x: -14.2, y: -0.35, z: -3.6, height: 11.0, widthScale: 1.08, ry: 2.1, tr: 0.88, tg: 1.08, tb: 0.48, seed: 0.47 },
    { x: -13.6, y: -0.35, z: 8.8, height: 9.8, widthScale: 1.04, ry: 4.3, tr: 0.94, tg: 1.12, tb: 0.52, seed: 0.83 },
  ];
  addInstancedAshForest({
    group: root,
    disposables: [],
    materials: winAshMats,
    records: windowAshRecs,
    preset: ashMedium,
    variantCount: 3,
    leafShadowDepthMat: winAshLeafDepthMat,
  });
  const vineInst = new THREE.InstancedMesh(ivyCardGeo, matFoliage, vinePts.length);
  vineInst.userData.shadowDepthMat = foliageDepthMat;
  for (let i = 0; i < vinePts.length; i++) {
    const [vx, vy, vz, sx, sy] = vinePts[i];
    dummy.position.set(vx, vy, vz);
    dummy.rotation.set(0, vineRng() * Math.PI * 2, 0);
    dummy.scale.set(sx, sy, sx);
    dummy.updateMatrix();
    vineInst.setMatrixAt(i, dummy.matrix);
  }
  vineInst.instanceMatrix.needsUpdate = true;
  root.add(vineInst);

  // ==========================================================================
  // J. Floating Sunlit Dust Motes
  // ==========================================================================
  const motes = buildSunlitDustMotes(sharedUniforms, giUniforms, root);

  // ==========================================================================
  // K. Proximity Helper, Collision Resolution & Per-Frame GPU Passes
  // ==========================================================================
  const state = {
    giBounce: true,
    shafts: true,
    reflections: true,
    torch: false,
    quality: 'auto',
    interiorWeight: 0.0,
    sunUV: new THREE.Vector2(0.15, 0.82),
    sunVisible: 0.0,
  };

  function computeInteriorWeight(camPosW) {
    const { lx, lz } = worldToPiscineLocal(camPosW.x, camPosW.z);
    const ly = camPosW.y - PISCINE_TRANSFORM.y;
    const dx = Math.max(0, Math.abs(lx) - 11.2);
    const dz = Math.max(0, Math.abs(lz) - 16.8);
    const dy = Math.max(0, ly - 12.0, -3.5 - ly);
    const distOut = Math.hypot(dx, dy, dz);
    return THREE.MathUtils.clamp(1.0 - distOut / 14.0, 0.0, 1.0);
  }

  function resolveCollision(worldPos) {
    const { lx, lz } = worldToPiscineLocal(worldPos.x, worldPos.z);
    if (Math.abs(lx) > 19.5 || Math.abs(lz) > 22.0) return;

    const ly = worldPos.y - PISCINE_TRANSFORM.y;
    if (lx > -14.8 && lx < 10.6 && Math.abs(lz) < 19.5) {
      let minFloor = 0.55;
      if (
        lx > POOL_BOUNDS.xMin + 0.25 &&
        lx < POOL_BOUNDS.xMax - 0.25 &&
        lz > POOL_BOUNDS.zMin + 0.3 &&
        lz < POOL_BOUNDS.zMax - 0.3
      ) {
        minFloor = getPoolFloorY(lz) + 0.58;
      }
      if (lx > 13.5) minFloor = -0.35;
      if (ly < 11.8 && ly < minFloor) {
        worldPos.y = PISCINE_TRANSFORM.y + minFloor;
      }
      if (lx > -9.4 && lx < 9.9 && Math.abs(lz) < 15.8 && ly > 0.0 && ly < 12.2) {
        const ceil = getVaultCeilingY(lx) - 0.55;
        if (ly > ceil) worldPos.y = PISCINE_TRANSFORM.y + ceil;
      }
    }
  }

  const _fwd = new THREE.Vector3();
  const _sunTargetW = new THREE.Vector3();
  const _sunProj = new THREE.Vector3();
  const _invVP = new THREE.Matrix4();

  function setQuality(tier = 'auto') {
    state.quality = tier;
    const moteMult = tier === 'tv' ? 0.12 : tier === 'low' ? 0.38 : tier === 'mid' ? 0.72 : 1.0;
    motes.moteGeo.setDrawRange(0, Math.floor(motes.maxMotes * moteMult));
    const steps = tier === 'tv' ? 0 : tier === 'low' ? 14 : tier === 'mid' ? 24 : 36;
    atmosphereMat.uniforms.uSteps.value = steps;
    if (tier === 'mid') mirrorSys.resize(512, 340);
    else if (tier === 'high' || tier === 'max' || tier === 'auto') mirrorSys.resize(768, 512);
  }

  function update(elapsed, camera) {
    if (motes.moteMat?.uniforms?.uMoteScale) {
      motes.moteMat.uniforms.uMoteScale.value = Math.max(240, window.innerHeight * 0.48);
    }
    for (let i = 0; i < buntingFlags.length; i++) {
      const f = buntingFlags[i];
      f.rotation.z = Math.sin(elapsed * 2.1 + f.userData.phase) * 0.16;
    }

    if (camera) {
      state.interiorWeight = computeInteriorWeight(camera.position);

      // Project infinite sun direction into screen UV for the 10-blade optical starburst
      camera.getWorldDirection(_fwd);
      const sunDot = _fwd.dot(PISCINE_SUN_WORLD);
      if (sunDot > 0.12 && state.interiorWeight > 0.02) {
        _sunTargetW.copy(camera.position).addScaledVector(PISCINE_SUN_WORLD, 200.0);
        _sunProj.copy(_sunTargetW).project(camera);
        state.sunUV.set(_sunProj.x * 0.5 + 0.5, _sunProj.y * 0.5 + 0.5);
        const onScreen =
          state.sunUV.x > -0.18 &&
          state.sunUV.x < 1.18 &&
          state.sunUV.y > -0.18 &&
          state.sunUV.y < 1.18;
        state.sunVisible = onScreen ? THREE.MathUtils.smoothstep(sunDot, 0.18, 0.55) : 0.0;
      } else {
        state.sunVisible = 0.0;
      }

      // Real-Time Dynamic Flashlight Bounce GI raycast when KeyF is active!
      if (state.torch && state.interiorWeight > 0.05) {
        const pwr = traceTorchBounceHit(
          camera.position,
          _fwd,
          giUniforms.uTorchHitPos.value,
          giUniforms.uTorchHitNorm.value,
          giUniforms.uTorchHitCol.value
        );
        giUniforms.uTorchBouncePower.value = pwr;
      } else {
        giUniforms.uTorchBouncePower.value = 0.0;
      }
    }
  }

  /**
   * Called from main.js BEFORE rendering the main scene:
   *  1. Bakes the 2048x2048 Bathhouse Shadow Map ONCE on first frame (0ms thereafter!)
   *  2. Renders the real-time Planar Mirror Reflection pass ONLY when inside/near the
   *     bathhouse and quality allows (0ms in open ocean or CyberCreekDive!)
   */
  function renderPrePasses(renderer, scene, camera, backdropMesh) {
    shadowSys.renderShadowMap(renderer, root);

    const allowMirror =
      state.reflections &&
      state.interiorWeight > 0.08 &&
      state.quality !== 'tv' &&
      state.quality !== 'low';
    giUniforms.uReflectionsOn.value = allowMirror ? 1.0 : 0.0;

    if (allowMirror) {
      mirrorSys.renderMirror(
        renderer,
        scene,
        camera,
        backdropMesh,
        root,
        () => {
          giUniforms.uMirrorPass.value = 1.0;
          for (let i = 0; i < mirrorHiddenMeshes.length; i++) {
            mirrorHiddenMeshes[i].visible = false;
          }
        },
        () => {
          giUniforms.uMirrorPass.value = 0.0;
          for (let i = 0; i < mirrorHiddenMeshes.length; i++) {
            mirrorHiddenMeshes[i].visible = true;
          }
        }
      );
    }
  }

  /**
   * Called from main.js AFTER main scene depth is ready:
   * Renders the Half-Res Shadow-Marched Volumetric Sun Shafts + Screen-Space Contact AO
   * into `rawTarget`, then runs a 5x5 Depth-Aware Cross-Bilateral Blur into `blurTarget`
   * so volumetric shafts & GTAO are 100% silky-smooth with ZERO grainy stippling!
   */
  function renderAtmospherePass(renderPassFn, sceneDepthTex, camera, rawTarget, blurTarget, elapsed) {
    if (state.interiorWeight < 0.01 || state.quality === 'tv') return false;
    camera.updateMatrixWorld();
    _invVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();
    atmosphereMat.uniforms.uSceneDepth.value = sceneDepthTex;
    atmosphereMat.uniforms.uInvVP.value.copy(_invVP);
    atmosphereMat.uniforms.uCamPos.value.copy(camera.position);
    camera.getWorldDirection(atmosphereMat.uniforms.uCamFwd.value);
    atmosphereMat.uniforms.uPixel.value.set(1 / rawTarget.width, 1 / rawTarget.height);
    atmosphereMat.uniforms.uTime.value = elapsed;
    atmosphereMat.uniforms.uShaftsOn.value = state.shafts ? 1.0 : 0.0;
    renderPassFn(atmosphereMat, rawTarget);

    atmoBlurMat.uniforms.uAtmoTex.value = rawTarget.texture;
    atmoBlurMat.uniforms.uTexel.value.set(1 / rawTarget.width, 1 / rawTarget.height);
    renderPassFn(atmoBlurMat, blurTarget);
    return true;
  }

  function isInsideEntryPortal(worldPos) {
    const { lx, lz } = worldToPiscineLocal(worldPos.x, worldPos.z);
    const ly = worldPos.y - PISCINE_TRANSFORM.y;
    return lx > -9.2 && lx < 9.5 && Math.abs(lz) < 14.8 && ly > -0.5 && ly < 8.5;
  }

  function getExteriorPromenadePose() {
    // Steps right outside the broken arched windows into the overgrown courtyard looking toward the rusty van,
    // BAINS-DOUCHES annex, fallen PISCINE DES ORMES sign & abandoned parking lot!
    const camW = piscineLocalToWorld(-14.6, 1.85, 6.2);
    const lookW = piscineLocalToWorld(-24.5, 2.6, -1.5);
    const dx = lookW.x - camW.x;
    const dy = lookW.y - camW.y;
    const dz = lookW.z - camW.z;
    return {
      pos: [camW.x, camW.y, camW.z],
      yaw: Math.atan2(-dx, -dz),
      pitch: Math.atan2(dy, Math.hypot(dx, dz)),
    };
  }

  return {
    group: root,
    resolveCollision,
    isInsideEntryPortal,
    getExteriorPromenadePose,
    setTorch: (on) => {
      state.torch = !!on;
      giUniforms.uTorchOn.value = state.torch ? 1.0 : 0.0;
    },
    getTorch: () => state.torch,
    setGIBounce: (on) => {
      state.giBounce = !!on;
      giUniforms.uGIBounce.value = state.giBounce ? 1.0 : 0.0;
    },
    getGIBounce: () => state.giBounce,
    setShafts: (on) => {
      state.shafts = !!on;
      motes.moteMat.uniforms.uShaftsOn.value = state.shafts ? 1.0 : 0.0;
    },
    getShafts: () => state.shafts,
    setReflections: (on) => {
      state.reflections = !!on;
    },
    getReflections: () => state.reflections,
    getInteriorWeight: () => state.interiorWeight,
    getSunUV: () => state.sunUV,
    getSunVisible: () => state.sunVisible,
    getGIStats: () => ({
      surfelCount: giBaked.surfelCount,
      gridDims: [giBaked.gridDims.x, giBaked.gridDims.y, giBaked.gridDims.z],
    }),
    setQuality,
    update,
    renderPrePasses,
    renderAtmospherePass,
    getHeroViewpoint: getPiscineHeroViewpoint,
  };
}
