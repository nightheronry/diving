import * as THREE from 'three';
import { MEDIUM_GLSL } from './medium.js';

// Merge shared scene uniforms WITHOUT overwriting material-specific uniforms (uCcdNoise, uCcdSand, uYTop, etc.)!
function attachSharedUniforms(mat, sharedUniforms) {
  Object.assign(mat.uniforms, sharedUniforms);
  return mat;
}

// ============================================================================
// CyberCreekDive-Standard WebGL2 Coastal Island, Reef Bay & Waterfall Gorge
// ============================================================================
// Built directly to CyberCreekDive's WebGL2 procedural PBR standard:
//  1. Exact CyberCreekDive Bv(256) multi-channel rock/bump/FBM/Voronoi texture
//     & mv(512) 96x96 6-mineral pebble-sandbed texture.
//  2. Gentle natural 10-degree underwater coral-pebble bay ramp (z = -72..-118)
//     leading seamlessly into the CyberCreekDive river mouth (zero steep walls).
//  3. World-space triplanar CyberCreekDive granite/basalt/moss/sand PBR terrain
//     (strictly using ss() so reversed ranges never hit GLSL smoothstep Metal UB).
//  4. ~650 instanced Zv() planar-cleavage fractured boulders & volcanic cliff
//     megaliths (with quartz veins, rust stains, sunlit emerald moss & wet sheen).
//  5. Multi-tier parabolic waterfall curtains proud of the volcanic cliff face,
//     ported from CyberCreekDive's Iv free-fall aeration physics + boiling plunge
//     foam + coastal surf foam + 5,500 GPU-animated spray mist & droplet particles.
//  6. 2,800 instanced fine-leaved subtropical mountain forest clusters with high-
//     frequency serrated leaf alpha cutout & CyberCreekDive backlit foliage glow.

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash3i(x, y, z) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function vnoise3(x, y, z) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  let fx = x - ix;
  let fy = y - iy;
  let fz = z - iz;
  fx *= fx * (3 - 2 * fx);
  fy *= fy * (3 - 2 * fy);
  fz *= fz * (3 - 2 * fz);
  const s = (ox, oy, oz) => hash3i(ix + ox, iy + oy, iz + oz);
  return lerp(
    lerp(lerp(s(0, 0, 0), s(1, 0, 0), fx), lerp(s(0, 1, 0), s(1, 1, 0), fx), fy),
    lerp(lerp(s(0, 0, 1), s(1, 0, 1), fx), lerp(s(0, 1, 1), s(1, 1, 1), fx), fy),
    fz
  );
}

function fbm3(x, y, z) {
  return (
    vnoise3(x, y, z) * 0.57 +
    vnoise3(x * 2.1, y * 2.1, z * 2.1) * 0.29 +
    vnoise3(x * 4.3, y * 4.3, z * 4.3) * 0.14
  );
}

function fbm2(x, z, oct = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise3(x * freq, 3.7 + i * 1.9, z * freq);
    norm += amp;
    freq *= 2.04;
    amp *= 0.5;
  }
  return sum / norm;
}

function createRng(seed = 20261205) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. Exact CyberCreekDive Procedural PBR Texture Generators (Bv & mv)
// ============================================================================

function createCcdNoiseTexture(size = 256) {
  const fineH = new Float32Array(size * size);
  const macroH = new Float32Array(size * size);
  const vorH = new Float32Array(size * size);

  const addOct = (dst, grid, weight, salt) => {
    const g = new Float32Array(grid * grid);
    for (let i = 0; i < grid * grid; i++) g[i] = hash3i(i, grid, salt);
    for (let y = 0; y < size; y++) {
      const fy = (y * grid) / size;
      const iy = fy | 0;
      let ty = fy - iy;
      ty *= ty * (3 - 2 * ty);
      const row0 = iy * grid;
      const row1 = ((iy + 1) % grid) * grid;
      for (let x = 0; x < size; x++) {
        const fx = (x * grid) / size;
        const ix = fx | 0;
        let tx = fx - ix;
        tx *= tx * (3 - 2 * tx);
        const ix1 = (ix + 1) % grid;
        const a = g[row0 + ix] + (g[row0 + ix1] - g[row0 + ix]) * tx;
        const b = g[row1 + ix] + (g[row1 + ix1] - g[row1 + ix]) * tx;
        dst[y * size + x] += (a + (b - a) * ty) * weight;
      }
    }
  };

  for (const [g, w] of [[8, 1], [16, 0.55], [32, 0.32], [64, 0.18], [128, 0.09]]) {
    addOct(fineH, g, w, 1);
  }
  for (const [g, w] of [[4, 1], [8, 0.55], [16, 0.3], [32, 0.16], [64, 0.08]]) {
    addOct(macroH, g, w, 7);
  }

  const cells = 28;
  const pts = new Array(cells * cells);
  for (let i = 0; i < cells * cells; i++) {
    pts[i] = [hash3i(i, 3, 5), hash3i(i, 9, 2), hash3i(i, 4, 8)];
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const ox = (x * cells) / size + (macroH[idx] - 1.0) * 0.35;
      const oy = (y * cells) / size + (fineH[idx] - 1.0) * 0.35;
      const ix = Math.floor(ox);
      const iy = Math.floor(oy);
      let d1 = 9;
      let d2 = 9;
      let shade = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const p = pts[((iy + dy + cells * 4) % cells) * cells + ((ix + dx + cells * 4) % cells)];
          const d = Math.hypot(ix + dx + p[0] - ox, iy + dy + p[1] - oy);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            shade = p[2];
          } else if (d < d2) {
            d2 = d;
          }
        }
      }
      vorH[idx] = Math.min(1, (d2 - d1) * 2.2) * (0.3 + 0.7 * shade);
    }
  }

  let lo = 9;
  let hi = -9;
  for (let i = 0; i < macroH.length; i++) {
    if (macroH[i] < lo) lo = macroH[i];
    if (macroH[i] > hi) hi = macroH[i];
  }
  const invSpan = 1 / Math.max(hi - lo, 1e-4);

  const rgba = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const yUp = ((y + 1) % size) * size;
    const yDn = ((y + size - 1) % size) * size;
    const row = y * size;
    for (let x = 0; x < size; x++) {
      const idx = row + x;
      const dx = fineH[row + ((x + 1) % size)] - fineH[row + ((x + size - 1) % size)];
      const dy = fineH[yUp + x] - fineH[yDn + x];
      rgba[idx * 4 + 0] = clamp(128 + dx * 900, 0, 255) | 0;
      rgba[idx * 4 + 1] = clamp(128 + dy * 900, 0, 255) | 0;
      rgba[idx * 4 + 2] = clamp((macroH[idx] - lo) * invSpan * 255, 0, 255) | 0;
      rgba[idx * 4 + 3] = clamp(vorH[idx] * 255, 0, 255) | 0;
    }
  }

  const tex = new THREE.DataTexture(rgba, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createCcdSandTexture(size = 512) {
  const grid = 96;
  const palette = [
    [0.36, [0.065, 0.068, 0.068]],
    [0.64, [0.145, 0.140, 0.128]],
    [0.76, [0.105, 0.122, 0.135]],
    [0.88, [0.220, 0.175, 0.125]],
    [0.93, [0.185, 0.115, 0.088]],
    [1.00, [0.48, 0.46, 0.41]],
  ];
  const cells = new Array(grid * grid);
  for (let i = 0; i < grid * grid; i++) {
    const r = hash3i(i, 21, 4);
    let col = palette[palette.length - 1][1];
    for (let k = 0; k < palette.length; k++) {
      if (r <= palette[k][0]) {
        col = palette[k][1];
        break;
      }
    }
    const v = 0.75 + 0.55 * hash3i(i, 5, 17);
    cells[i] = [
      hash3i(i, 11, 3),
      hash3i(i, 2, 13),
      col[0] * v,
      col[1] * v,
      col[2] * v,
      0.75 + 0.5 * hash3i(i, 7, 7),
    ];
  }

  const rgba = new Uint8Array(size * size * 4);
  const toByte = (x) => clamp(Math.round(255 * Math.pow(clamp(x, 0, 1), 1 / 2.2)), 0, 255);

  for (let y = 0; y < size; y++) {
    const sy = (y * grid) / size;
    const iy = Math.floor(sy);
    for (let x = 0; x < size; x++) {
      const sx = (x * grid) / size;
      const ix = Math.floor(sx);
      let d1 = 9;
      let d2 = 9;
      let best = cells[0];
      let bx = 0;
      let by = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const cy = ((iy + dy + grid) % grid) * grid;
        for (let dx = -1; dx <= 1; dx++) {
          const c = cells[cy + ((ix + dx + grid) % grid)];
          const lx = ix + dx + c[0] - sx;
          const ly = iy + dy + c[1] - sy;
          const d = Math.hypot(lx, ly) / c[5];
          if (d < d1) {
            d2 = d1;
            d1 = d;
            best = c;
            bx = lx;
            by = ly;
          } else if (d < d2) {
            d2 = d;
          }
        }
      }
      const shade = (0.58 + 0.42 * smoothstep(0.02, 0.28, d2 - d1)) * (1 + clamp(bx * 0.35 - by * 0.3, -0.26, 0.26));
      const o = (y * size + x) * 4;
      rgba[o + 0] = toByte(best[2] * shade);
      rgba[o + 1] = toByte(best[3] * shade);
      rgba[o + 2] = toByte(best[4] * shade);
      rgba[o + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(rgba, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. Natural Gentle Reef-to-Bay Shelf + Dramatic Volcanic Waterfall Island
// ============================================================================

export function creekCenterX(z) {
  const mouth = smoothstep(-112.0, -130.0, z);
  const pool = smoothstep(-164.0, -148.0, z);
  return Math.sin((z + 114.0) * 0.085) * 3.8 * mouth * pool;
}

/**
 * Continuous undulating tropical volcanic coastline curve extending all the way
 * to the western & eastern horizons (x ∈ [-920, +920]), keeping the central bay
 * (|x| < 72) 100% identical around the river mouth & waterfall gorge while
 * sweeping outer rocky capes & crescent coves out to the edge of the world.
 */
function islandCoastZ(x) {
  const ax = Math.abs(x);
  // Central emerald crescent bay (preserved identically for |x| < 72!)
  const bayCurve = Math.cos(clamp(x / 68.0, -1.55, 1.55)) * 18.0;
  // Natural repeating headlands & coves stretching infinitely along both wings
  const outerW = smoothstep(68.0, 145.0, ax);
  const capes =
    (Math.sin(x * 0.017 + 0.6) * 18.0 +
      Math.cos(x * 0.039 - 1.1) * 9.5 +
      Math.sin(x * 0.0068 + 0.4) * 24.0) *
    outerW;
  // Gentle horseshoe coastal sweep embracing the far western & eastern horizons (|x| > 210)
  const wingAdvance = smoothstep(210.0, 680.0, ax) * 125.0;
  return -126.0 - bayCurve * 0.44 + capes + wingAdvance;
}

/**
 * Natural volcanic island coast extending seamlessly to the far horizon edge
 * (x ∈ [-920, +920], z ∈ [-750, +45]), gentle ~10-degree underwater bay ramp,
 * U-shaped emerald creek gorge, recessed basalt waterfall cliff wall at z = -163..-174,
 * and towering misty mountain ridges rising deep inland.
 */
export function okinawaHeight(x, z) {
  const ax = Math.abs(x);
  // Outer distant peninsulas advance gently southward far outside the playable ocean (|x| > 210)
  const wingAdvance = smoothstep(210.0, 680.0, ax) * 125.0;
  const shelfStartZ = -70.0 + wingAdvance;
  const shelfEndZ = -104.0 + wingAdvance;

  // Very gradual rise from deep ocean seafloor (-45.5m) up to shallow coral bay
  const shelfRamp = smoothstep(shelfStartZ, shelfEndZ, z);
  if (shelfRamp <= 0.0001) return -45.5;

  const coastZ = islandCoastZ(x);
  const inlandDist = coastZ - z;

  const macroN = fbm2(x * 0.018 + 7.1, z * 0.018 - 3.4, 4);
  const megaN = fbm2(x * 0.0062 - 4.3, z * 0.0062 + 2.8, 3);
  const ridgeN = 1.0 - Math.abs(fbm2(x * 0.034 - 1.5, z * 0.034 + 4.1, 3) * 2.0 - 1.0);
  const farRidgeN = 1.0 - Math.abs(fbm2(x * 0.0095 + 1.9, z * 0.0095 - 5.2, 3) * 2.0 - 1.0);
  const detailN = fbm2(x * 0.095 - 2.2, z * 0.095 + 5.7, 3);

  let landY;
  if (inlandDist < 0) {
    // Gentle sunlit underwater sand-and-pebble bay slope (no abrupt wall!)
    const off = -inlandDist;
    landY = -0.45 - off * 0.14 - Math.pow(off * 0.022, 2.0) * 12.0 + (detailN - 0.5) * 0.45;
  } else {
    // Pocket coral-pebble beaches -> rugged basalt headlands -> towering interior mountain ranges
    const beachSlope = smoothstep(0.0, 9.0, inlandDist) * 2.4;
    const cliffTerrace = smoothstep(4.5, 24.0, inlandDist) * (9.5 + ridgeN * 6.5);
    const peakRise = smoothstep(16.0, 56.0, inlandDist) * (15.5 + macroN * 11.5 + ridgeN * 5.0);
    // Deep inland alpine volcanic peaks & distant horizon ranges (inlandDist = 48..420m -> +35..+95m!)
    const deepPeaks =
      smoothstep(48.0, 260.0, inlandDist) * (24.0 + megaN * 36.0 + farRidgeN * 26.0);
    const headlandBoost =
      smoothstep(16.0, 48.0, ax) *
      smoothstep(2.0, 22.0, inlandDist) *
      (6.8 + smoothstep(95.0, 320.0, ax) * (4.5 + megaN * 8.0));
    landY = -0.45 + beachSlope + cliffTerrace + peakRise + deepPeaks + headlandBoost + (detailN - 0.5) * 1.55;
  }

  const baseTerrain = -45.5 + (landY + 45.5) * shelfRamp;

  // Carve wide U-shaped emerald creek gorge & deep plunge amphitheater (z = -96 .. -163.5)
  const cx = creekCenterX(z);
  const adx = Math.abs(x - cx);
  const inStreamZ = smoothstep(-94.0, -112.0, z) * (1.0 - smoothstep(-160.5, -166.0, z));
  const halfWidth = 12.0 - smoothstep(-114.0, -138.0, z) * 2.4 + smoothstep(-146.0, -160.0, z) * 5.2;
  const bankProfile = 1.0 - smoothstep(halfWidth * 0.56, halfWidth + 8.5, adx);
  const streamCarve = inStreamZ * bankProfile;

  const poolDist = Math.hypot((x - 0.2) * 0.85, (z + 157.0) * 0.90);
  const plungeDip = 1.65 * Math.exp(-(poolDist * poolDist) / 56.0);
  const creekBedY = -2.3 - smoothstep(-116.0, -154.0, z) * 1.2 - plungeDip + (detailN - 0.5) * 0.28;

  let y = baseTerrain;
  if (streamCarve > 0.001) {
    const cSmooth = streamCarve * streamCarve * (3.0 - 2.0 * streamCarve);
    y = lerp(y, creekBedY, cSmooth);
  }

  // Sculpt recessed volcanic basalt cliff wall behind the plunge pool (z = -163.5 .. -178)
  // Stays strictly behind z = -163.5 so the parabolic waterfall curtains (z = -162.8 -> -156.2) never clip!
  const cliffZoneZ = smoothstep(-162.5, -167.5, z) * (1.0 - smoothstep(-176.0, -188.0, z));
  const cliffZoneX = 1.0 - smoothstep(7.0, 22.0, Math.abs(x));
  if (cliffZoneZ * cliffZoneX > 0.001) {
    const step1 = smoothstep(-163.0, -165.2, z) * 8.4;
    const step2 = smoothstep(-166.0, -169.0, z) * 9.2;
    const rimRise = smoothstep(-170.0, -178.0, z) * 10.5;
    const notch = (1.0 - smoothstep(2.8, 7.5, Math.abs(x))) * 2.6;
    const cliffY = -2.4 + step1 + step2 + rimRise - notch + (detailN - 0.5) * 1.25;
    const w = cliffZoneZ * cliffZoneX;
    y = lerp(y, Math.max(y, cliffY), w);
    if (Math.abs(x) < 6.8 && z < -164.0 && z > -173.0) {
      const spillW =
        (1.0 - smoothstep(3.4, 6.8, Math.abs(x))) *
        smoothstep(-164.0, -166.5, z) *
        (1.0 - smoothstep(-171.0, -174.0, z));
      y = lerp(y, 15.8 + (detailN - 0.5) * 0.55, spillW * 0.85);
    }
  }

  // Wide gentle sandy approach slope from deep bay (-72) straight into river mouth (-118)
  const chanZ = smoothstep(-72.0, -86.0, z) * (1.0 - smoothstep(-120.0, -132.0, z));
  const chanX = 1.0 - smoothstep(9.0, 24.0, Math.abs(x));
  const chan = chanZ * chanX;
  if (chan > 0.001) {
    const tRamp = smoothstep(-72.0, -118.0, z);
    // Smooth natural beach gradient: -18m at -84 -> -8.5m at -98 -> -4.8m at -106 -> -2.4m at -118
    const targetBed = lerp(-30.0, -2.35, Math.pow(tRamp, 0.58)) + (detailN - 0.5) * 0.35;
    y = lerp(y, Math.min(y, targetBed), chan * 0.92);
  }

  // Carve clean coastal terrace pad for Afterlight · Piscine des Ormes (cx=56, cz=-130, rotY=1.45)
  // Keeps island rock below the recessed pool floor inside the building while cliffs rise naturally behind it!
  const pdx = x - 56.0;
  const pdz = z + 130.0;
  if (Math.abs(pdx) < 42.0 && Math.abs(pdz) < 34.0) {
    const cR = Math.cos(1.45);
    const sR = Math.sin(1.45);
    const lx = pdx * cR - pdz * sR;
    const lz = pdx * sR + pdz * cR;
    const padX = (1.0 - smoothstep(10.5, 19.5, lx)) * smoothstep(-24.0, -14.5, lx);
    const padZ = 1.0 - smoothstep(18.5, 27.5, Math.abs(lz));
    const padW = padX * padZ;
    if (padW > 0.001) {
      // Depress slightly below sea level inside the pool hall so terrain never pokes through pool floor or promenade!
      const targetPadY = lx < -13.5 ? -2.2 : -0.75;
      y = lerp(y, Math.min(y, targetPadY), padW);
    }
  }

  return y;
}

function isInsidePiscineFootprint(x, z, padX = 2.0, padZ = 2.0) {
  const pdx = x - 56.0;
  const pdz = z + 130.0;
  if (Math.abs(pdx) > 40.0 || Math.abs(pdz) > 32.0) return false;
  const cR = Math.cos(1.45);
  const sR = Math.sin(1.45);
  const lx = pdx * cR - pdz * sR;
  const lz = pdx * sR + pdz * cR;
  return lx > -18.0 - padX && lx < 12.2 + padX && Math.abs(lz) < 20.5 + padZ;
}

export function isInsideOkinawaCreek(x, z) {
  return z < -104.0 && Math.abs(x - creekCenterX(z)) < 38.0;
}

function buildIslandTerrainGeometry() {
  // Non-uniform cubic-stretched horizon grid (CyberCreekDive xv/wv technique):
  // Ultra-fine ~0.9m resolution around the bay & waterfall gorge, smoothly
  // stretching all the way to x ∈ [-920, +920] and z ∈ [-750, +55] (edge of horizon!)
  const segX = 272;
  const segZ = 192;

  const vertsX = segX + 1;
  const vertsZ = segZ + 1;
  const count = vertsX * vertsZ;
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ; // 0 = deepest inland horizon -> 1 = ocean edge
    const inv = 1.0 - vz; // 0 = ocean edge -> 1 = deepest inland horizon
    for (let ix = 0; ix <= segX; ix++) {
      const vx = ix / segX;
      const u = vx * 2.0 - 1.0; // -1..+1
      const x = 135.0 * u + 785.0 * u * u * u; // [-920, +920]
      const wingAdvance = smoothstep(210.0, 680.0, Math.abs(x)) * 125.0;
      const zOcean = -70.0 + wingAdvance;
      const z = zOcean - 135.0 * inv - 545.0 * inv * inv * inv; // extends deep inland to ~-750m
      const y = okinawaHeight(x, z);
      const idx = iz * vertsX + ix;
      pos[idx * 3] = x;
      pos[idx * 3 + 1] = y;
      pos[idx * 3 + 2] = z;
      uv[idx * 2] = vx;
      uv[idx * 2 + 1] = vz;
    }
  }

  const indices = [];
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * vertsX + ix;
      const b = a + 1;
      const c = a + vertsX;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 3. Exact CyberCreekDive Triplanar PBR Terrain Material (Using Safe ss()!)
// ============================================================================
function createIslandMaterial(sharedUniforms, ccdNoiseTex, ccdSandTex) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      uCcdNoise: { value: ccdNoiseTex },
      uCcdSand: { value: ccdSandTex },
    },
    vertexShader: /* glsl */ `
      out vec3 vWPos;
      out vec3 vNorm;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}

      uniform sampler2D uCcdNoise;
      uniform sampler2D uCcdSand;

      in vec3 vWPos;
      in vec3 vNorm;
      layout(location = 0) out vec4 fragColor;

      const vec3 CCD_SUN = normalize(vec3(-0.383, 0.857, 0.343));
      const vec3 CCD_SUNC = vec3(1.52, 1.46, 1.34);

      void sampleCcdTriplanar(vec3 p, vec3 n, float scale, out vec4 val, out vec3 grad) {
        vec3 w = pow(abs(n), vec3(6.0));
        w /= max(w.x + w.y + w.z, 1e-4);
        vec4 tx = texture(uCcdNoise, p.zy * scale + vec2(0.31, 0.17));
        vec4 ty = texture(uCcdNoise, p.xz * scale);
        vec4 tz = texture(uCcdNoise, p.xy * scale + vec2(0.19, 0.43));
        val = tx * w.x + ty * w.y + tz * w.z;
        grad =
          vec3(0.0, tx.g - 0.5, tx.r - 0.5) * w.x +
          vec3(ty.r - 0.5, 0.0, ty.g - 0.5) * w.y +
          vec3(tz.r - 0.5, tz.g - 0.5, 0.0) * w.z;
      }

      vec3 sampleCcdSand(vec2 xz) {
        mat2 rA = mat2(0.96, 0.28, -0.28, 0.96);
        mat2 rB = mat2(0.77, 0.64, -0.64, 0.77);
        mat2 rC = mat2(0.80, 0.60, -0.60, 0.80);
        vec3 sA = pow(texture(uCcdSand, rA * xz * 0.42).rgb, vec3(2.2));
        vec3 sB = pow(texture(uCcdSand, rB * xz * 0.58 + 0.37).rgb, vec3(2.2));
        vec3 sC = pow(texture(uCcdSand, rC * xz * 1.15 + 0.19).rgb, vec3(2.2));
        float blend = ss(0.25, 0.75, texture(uCcdNoise, xz * 0.055 + 0.8).b);
        vec3 sc = mix(mix(sA, sB, blend), sC, 0.35);
        float lo = texture(uCcdNoise, xz * 0.035 + vec2(0.31, 0.77)).b;
        float mi = texture(uCcdNoise, mat2(0.6, -0.8, 0.8, 0.6) * xz * 0.095 + 0.5).b;
        return sc * (0.70 + 0.60 * lo) * (0.84 + 0.32 * mi);
      }

      void main() {
        vec3 p = vWPos;
        vec3 n = normalize(vNorm);
        float dist = length(uCamPos - p);
        float detailFade = ss(44.0, 98.0, dist);

        vec4 M, F;
        vec3 gm, gf;
        sampleCcdTriplanar(p, n, 0.11, M, gm);
        sampleCcdTriplanar(p, n, 0.48, F, gf);
        F = mix(F, vec4(0.5, 0.5, 0.5, 0.35), detailFade);
        gf *= (1.0 - detailFade);
        float fine = mix(texture(uCcdNoise, (p.xz + p.y * 0.7) * 1.65).a, 0.35, detailFade);

        float up = clamp(n.y, 0.0, 1.0);

        // 1. CyberCreekDive 5-tone volcanic granite / basalt rock with quartz veins & rust
        vec3 darkBasalt = vec3(0.062, 0.070, 0.072);
        vec3 granite = vec3(0.140, 0.138, 0.128);
        vec3 warmTuff = vec3(0.195, 0.158, 0.118);
        float strata = sin(p.y * 1.35 + M.b * 5.2 + F.b * 1.6) * 0.5 + 0.5;
        vec3 rockAlb = mix(darkBasalt, granite, M.b * 0.65 + strata * 0.35);
        rockAlb = mix(rockAlb, warmTuff, ss(0.55, 0.86, M.b) * 0.38);
        rockAlb *= (0.50 + 1.02 * M.b) * (0.76 + 0.48 * F.b);
        rockAlb *= (1.0 - 0.36 * ss(0.62, 0.90, fine));
        float vein = 1.0 - ss(0.0, 0.018, abs(M.b + (F.b - 0.5) * 0.12 - 0.56));
        rockAlb = mix(rockAlb, vec3(0.45, 0.46, 0.42), vein * 0.45);
        float rust = ss(0.62, 0.86, texture(uCcdNoise, p.xy * 0.16 + 0.3).b);
        rockAlb = mix(rockAlb, vec3(0.15, 0.088, 0.042), rust * 0.30);

        // 2. CyberCreekDive multi-mineral coral-pebble sand (warm neutral sand, never yellow!)
        vec3 pebbleSand = sampleCcdSand(p.xz);
        vec3 coralSand = mix(
          pebbleSand * vec3(1.38, 1.35, 1.24),
          vec3(0.32, 0.31, 0.27) * (0.76 + 0.48 * F.b),
          0.42
        );

        // 3. Underwater vs Above-water composition (STRICTLY using safe ss() for all descending edges!)
        float aboveWater = ss(-0.18, 0.24, p.y);
        float deepAtten = ss(-16.0, -34.0, p.y);
        float sandMaskSub = ss(0.55, 0.86, up) * (1.0 - deepAtten * 0.45);
        vec3 subAlb = mix(rockAlb * 1.15, coralSand, sandMaskSub);

        // Wet darkened surf band & glistening waterfall cliff zone
        float wfDist = length(vec3((p.x - 0.0) * 0.52, (p.y - 6.5) * 0.35, (p.z + 163.5) * 0.55));
        float wfWet = ss(11.5, 3.0, wfDist) * ss(-0.5, 16.5, p.y);
        float tideWet = ss(1.35, 0.0, abs(p.y - 0.25));
        float wet = clamp(max(tideWet * 0.85, wfWet), 0.0, 1.0);

        // Above-water: pocket coral beaches, weathered basalt cliffs, velvety emerald moss & forest floor
        float beachMask = (1.0 - ss(0.6, 3.2, p.y)) * ss(0.68, 0.90, up) * (1.0 - wfWet);
        float patchN = texture(uCcdNoise, (p.xz + p.y * 0.4) * 0.16 + 0.4).b;
        float mossBase = ss(0.0, 0.28, up * 0.62 + (patchN - 0.5) * 0.85 + (F.b - 0.5) * 0.40 + ss(1.8, 7.5, p.y) * 0.50 - 0.68);
        float wfMoss = ss(0.28, 0.72, up + (F.b - 0.5) * 0.45) * ss(16.0, 4.5, length(vec2(p.x, p.z + 164.0))) * ss(0.6, 15.0, p.y);
        float moss = clamp(max(mossBase, wfMoss * 0.85) * (1.0 - beachMask), 0.0, 1.0);

        vec3 mcol = mix(vec3(0.012, 0.036, 0.008), vec3(0.088, 0.155, 0.026), clamp(fine * 0.65 + F.b * 0.75 - 0.30, 0.0, 1.0));
        vec3 forestFloor = mix(vec3(0.012, 0.042, 0.010), vec3(0.056, 0.118, 0.024), clamp(M.b * 0.7 + F.b * 0.5 - 0.2, 0.0, 1.0));
        float highSlope = ss(4.5, 13.0, p.y) * ss(0.45, 0.82, up);

        vec3 landAlb = mix(rockAlb, coralSand * 1.15, beachMask);
        landAlb = mix(landAlb, mcol, moss * 0.88);
        landAlb = mix(landAlb, forestFloor, highSlope * 0.72);

        vec3 alb = mix(subAlb, landAlb, aboveWater);
        alb *= mix(1.0, 0.50, wet * aboveWater);

        float bumpAmt = mix(1.30, 0.35, max(sandMaskSub * (1.0 - aboveWater), beachMask * aboveWater));
        vec3 bn = normalize(n - (gm * 1.30 + gf * (0.95 + moss * 1.15)) * bumpAmt);

        float ao = clamp(0.45 + 0.55 * (0.35 + 0.65 * up) * (0.72 + 0.28 * M.a), 0.28, 1.0);
        float gorgeAO = 1.0 - 0.24 * ss(15.0, 2.5, length(vec2(p.x, p.z + 163.0))) * (1.0 - ss(2.0, 14.0, p.y));
        ao *= gorgeAO;

        vec3 col;
        if (aboveWater > 0.5) {
          vec3 V = normalize(uCamPos - p);
          float ndl = max(dot(bn, CCD_SUN), 0.0);
          ndl = mix(ndl, max(dot(bn, CCD_SUN) * 0.65 + 0.35, 0.0), moss * 0.55);
          float skyHemi = bn.y * 0.5 + 0.5;
          vec3 skyAmb = mix(vec3(0.055, 0.098, 0.105), vec3(0.24, 0.46, 0.70), skyHemi);
          float bounceMask = (1.0 - ss(0.0, 12.0, p.y)) * clamp(-bn.y * 0.5 + 0.55, 0.0, 1.0);
          vec3 waterBounce = vec3(0.06, 0.24, 0.26) * bounceMask * 0.50;

          col = alb * (CCD_SUNC * ndl * (0.72 + 0.28 * ao) + skyAmb * ao * 0.95 + waterBounce);

          vec3 H = normalize(V + CCD_SUN);
          float specPow = mix(34.0, 140.0, wet);
          float specStr = mix(0.03, 0.32, wet) * (1.0 - moss * 0.7);
          col += CCD_SUNC * pow(max(dot(bn, H), 0.0), specPow) * specStr;

          vec3 viewDir = normalize(p - uCamPos);
          vec3 skyHorizon = mix(vec3(0.26, 0.56, 0.80), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
          float stormHaze = 1.0 - exp(-max(0.0, dist - 13.0) * (0.0028 + 0.0014 * uStorm));
          float calmHaze = clamp((1.0 - exp(-dist * 0.0014)) * 0.72 + ss(520.0, 960.0, dist) * 0.96, 0.0, 1.0);
          col = mix(col, skyHorizon, mix(calmHaze, stormHaze, uStorm));
          if (uCamPos.y < uWaveHeight - 0.05) col = fog(col, p);
        } else {
          vec3 caus = causRGB(p, dist);
          float ndl = max(dot(bn, uSunDir), 0.0);
          vec3 sunL = sunE(p) * (0.28 + 0.88 * ndl) * (0.38 + 0.95 * caus);
          vec3 ambL = amb(p, bn) * ao + sideLight(p, bn) * 0.42;
          col = alb * (sunL + ambL);
          vec3 V = normalize(uCamPos - p);
          vec3 H = normalize(V + uSunDir);
          col += sunE(p) * caus * pow(max(dot(bn, H), 0.0), 42.0) * 0.03 * (1.0 - sandMaskSub);
          col = fog(col, p);
        }

        fragColor = vec4(col, 1.0);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);
  return mat;
}

// ============================================================================
// 4. Exact CyberCreekDive Zv() Planar-Cleavage Fractured Rock Archetypes
// ============================================================================
function buildIcosphere(subdiv) {
  const t = (1 + Math.sqrt(5)) / 2;
  const norm3 = (v) => {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  const verts = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ].map(norm3);

  let faces = [
    0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11,
    1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8,
    3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9,
    4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1,
  ];

  for (let s = 0; s < subdiv; s++) {
    const cache = new Map();
    const next = [];
    const mid = (a, b) => {
      const key = a < b ? a * 65536 + b : b * 65536 + a;
      let idx = cache.get(key);
      if (idx === undefined) {
        idx = verts.push(norm3([
          verts[a][0] + verts[b][0],
          verts[a][1] + verts[b][1],
          verts[a][2] + verts[b][2],
        ])) - 1;
        cache.set(key, idx);
      }
      return idx;
    };
    for (let i = 0; i < faces.length; i += 3) {
      const a = faces[i];
      const b = faces[i + 1];
      const c = faces[i + 2];
      const ab = mid(a, b);
      const bc = mid(b, c);
      const ca = mid(c, a);
      next.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca);
    }
    faces = next;
  }
  return { verts, faces };
}

function buildCcdFracturedRockGeo(subdiv, seed, rough = 0.22) {
  const { verts, faces } = buildIcosphere(subdiv);
  const planes = [];
  for (let i = 0; i < 7; i++) {
    const px = hash3i(seed, i, 1) - 0.5;
    const py = hash3i(seed, i, 2) - 0.5;
    const pz = hash3i(seed, i, 3) - 0.5;
    const pl = Math.hypot(px, py, pz) || 1;
    planes.push([px / pl, py / pl, pz / pl, 0.60 + hash3i(seed, i, 4) * 0.30]);
  }

  const pts = verts.map((v) => {
    const macro = 1.0 + (fbm3(v[0] * 1.25 + seed * 7, v[1] * 1.25, v[2] * 1.25) - 0.5) * 0.72;
    let x = v[0] * macro;
    let y = v[1] * macro;
    let z = v[2] * macro;
    for (let i = 0; i < planes.length; i++) {
      const pl = planes[i];
      const over = x * pl[0] + y * pl[1] + z * pl[2] - pl[3];
      if (over > 0) {
        x -= pl[0] * over * 0.82;
        y -= pl[1] * over * 0.82;
        z -= pl[2] * over * 0.82;
      }
    }
    const micro = 1.0 + (fbm3(v[0] * 3.6, v[1] * 3.6 + seed, v[2] * 3.6) - 0.5) * rough;
    return [x * micro, y * micro, z * micro];
  });

  const normals = pts.map(() => [0, 0, 0]);
  for (let i = 0; i < faces.length; i += 3) {
    const a = pts[faces[i]];
    const b = pts[faces[i + 1]];
    const c = pts[faces[i + 2]];
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    const nx = e1y * e2z - e1z * e2y;
    const ny = e1z * e2x - e1x * e2z;
    const nz = e1x * e2y - e1y * e2x;
    for (let k = 0; k < 3; k++) {
      const n = normals[faces[i + k]];
      n[0] += nx;
      n[1] += ny;
      n[2] += nz;
    }
  }

  const posArr = new Float32Array(pts.length * 3);
  const normArr = new Float32Array(pts.length * 3);
  const aoArr = new Float32Array(pts.length);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const n = normals[i];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    posArr[i * 3 + 0] = p[0];
    posArr[i * 3 + 1] = p[1];
    posArr[i * 3 + 2] = p[2];
    normArr[i * 3 + 0] = n[0] / nl;
    normArr[i * 3 + 1] = n[1] / nl;
    normArr[i * 3 + 2] = n[2] / nl;
    const r = Math.hypot(p[0], p[1], p[2]);
    aoArr[i] = clamp(0.35 + 0.65 * smoothstep(-0.75, 0.35, p[1]) * clamp(r * 1.1 - 0.1, 0.5, 1.0), 0, 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
  geo.setAttribute('aRockAo', new THREE.BufferAttribute(aoArr, 1));
  geo.setIndex(faces);
  geo.computeBoundingSphere();
  return geo;
}

function createCcdRockMaterial(sharedUniforms, ccdNoiseTex) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      uCcdNoise: { value: ccdNoiseTex },
    },
    vertexShader: /* glsl */ `
      in float aRockAo;
      in vec3 aRockMeta;
      out vec3 vWPos;
      out vec3 vNorm;
      out vec4 vMeta;
      void main() {
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        mat3 nMat = mat3(modelMatrix) * mat3(instanceMatrix);
        vWPos = wp.xyz;
        vNorm = normalize(nMat * normal);
        vMeta = vec4(aRockAo, aRockMeta);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}

      uniform sampler2D uCcdNoise;

      in vec3 vWPos;
      in vec3 vNorm;
      in vec4 vMeta;
      layout(location = 0) out vec4 fragColor;

      const vec3 CCD_SUN = normalize(vec3(-0.383, 0.857, 0.343));
      const vec3 CCD_SUNC = vec3(1.52, 1.46, 1.34);

      void sampleTri(vec3 p, vec3 n, float sc, out vec4 v, out vec3 g) {
        vec3 w = pow(abs(n), vec3(6.0));
        w /= max(w.x + w.y + w.z, 1e-4);
        vec4 tx = texture(uCcdNoise, p.zy * sc + vec2(0.31, 0.17));
        vec4 ty = texture(uCcdNoise, p.xz * sc);
        vec4 tz = texture(uCcdNoise, p.xy * sc + vec2(0.19, 0.43));
        v = tx * w.x + ty * w.y + tz * w.z;
        g =
          vec3(0.0, tx.g - 0.5, tx.r - 0.5) * w.x +
          vec3(ty.r - 0.5, 0.0, ty.g - 0.5) * w.y +
          vec3(tz.r - 0.5, tz.g - 0.5, 0.0) * w.z;
      }

      void main() {
        vec3 p = vWPos;
        vec3 n = normalize(vNorm);
        float dist = length(uCamPos - p);
        float fade = ss(32.0, 82.0, dist);

        vec4 M, F;
        vec3 gm, gf;
        sampleTri(p, n, 0.24, M, gm);
        sampleTri(p, n, 0.92, F, gf);
        F = mix(F, vec4(0.5, 0.5, 0.5, 0.35), fade);
        gf *= (1.0 - fade);
        float fine = mix(texture(uCcdNoise, (p.xz + p.y * 0.7) * 2.6).a, 0.35, fade);

        float t = vMeta.y * 5.0;
        vec3 base =
          t < 1.0 ? vec3(0.125, 0.135, 0.135) :
          t < 2.0 ? vec3(0.24, 0.185, 0.125) :
          t < 3.0 ? vec3(0.082, 0.090, 0.086) :
          t < 4.0 ? vec3(0.27, 0.255, 0.215) :
                    vec3(0.14, 0.16, 0.125);

        vec3 alb = base * (0.48 + 1.08 * M.b) * (0.78 + 0.46 * F.b);
        alb = mix(alb, alb * 2.0 + 0.025, ss(0.55, 0.85, F.a) * 0.38 * step(0.2, fract(t)));
        alb *= 1.0 - 0.38 * ss(0.62, 0.90, fine);
        float vein = 1.0 - ss(0.0, 0.016, abs(M.b + (F.b - 0.5) * 0.12 - 0.56));
        alb = mix(alb, vec3(0.52, 0.52, 0.46), vein * step(2.5, t) * 0.62);
        alb = mix(alb, vec3(0.18, 0.096, 0.038), ss(0.60, 0.85, texture(uCcdNoise, p.xy * 0.28).b) * 0.38);

        float up = n.y;
        float film = ss(-0.1, 0.8, up) * ss(0.3, 0.75, M.b + (F.b - 0.5) * 0.5);
        alb = mix(alb, vec3(0.072, 0.068, 0.022) * (0.6 + F.b), film * 0.46);

        float patchN = texture(uCcdNoise, (p.xz + p.y * 0.5) * 0.45 + 0.4).b;
        float mm = ss(0.0, 0.24, up * 0.58 + (patchN - 0.5) * 1.10 + (F.b - 0.5) * 0.50 + vMeta.z - 0.92);
        vec3 mcol = mix(vec3(0.012, 0.034, 0.006), vec3(0.096, 0.162, 0.024), clamp(fine * 0.7 + F.b * 0.8 - 0.35, 0.0, 1.0));
        alb = mix(alb, mcol, mm);

        vec3 bn = normalize(n - (gm * 1.40 + gf * (1.00 + mm * 1.45)));
        float ao = vMeta.x;

        float aboveWater = ss(-0.15, 0.22, p.y);
        float wet = clamp(max(vMeta.w, ss(1.4, 0.0, abs(p.y - 0.25)) * 0.85), 0.0, 1.0);
        alb *= mix(1.0, 0.52, wet * aboveWater);

        vec3 col;
        if (aboveWater > 0.5) {
          vec3 V = normalize(uCamPos - p);
          float ndl = max(dot(bn, CCD_SUN), 0.0);
          ndl = mix(ndl, max(dot(bn, CCD_SUN) * 0.62 + 0.38, 0.0), mm * 0.60);
          vec3 skyAmb = mix(vec3(0.055, 0.095, 0.10), vec3(0.25, 0.46, 0.70), bn.y * 0.5 + 0.5);
          col = alb * (CCD_SUNC * ndl * mix(0.68, 1.0, ao) + skyAmb * ao);
          vec3 H = normalize(V + CCD_SUN);
          col += CCD_SUNC * pow(max(dot(bn, H), 0.0), mix(36.0, 130.0, wet)) * mix(0.035, 0.34, wet) * (1.0 - mm * 0.75);
          vec3 viewDir = normalize(p - uCamPos);
          vec3 skyHorizon = mix(vec3(0.26, 0.56, 0.80), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
          float stormHaze = 1.0 - exp(-max(0.0, dist - 13.0) * (0.0028 + 0.0014 * uStorm));
          float calmHaze = clamp((1.0 - exp(-dist * 0.0014)) * 0.72 + ss(520.0, 960.0, dist) * 0.96, 0.0, 1.0);
          col = mix(col, skyHorizon, mix(calmHaze, stormHaze, uStorm));
          if (uCamPos.y < uWaveHeight - 0.05) col = fog(col, p);
        } else {
          vec3 caus = causRGB(p, dist);
          float ndl = max(dot(bn, uSunDir), 0.0);
          ndl = mix(ndl, max(dot(bn, uSunDir) * 0.6 + 0.4, 0.0), mm * 0.60);
          col = alb * (sunE(p) * (0.28 + 0.88 * ndl) * (0.38 + 0.95 * caus) + amb(p, bn) * ao + sideLight(p, bn) * 0.42);
          vec3 V = normalize(uCamPos - p);
          vec3 H = normalize(V + uSunDir);
          col += sunE(p) * caus * pow(max(dot(bn, H), 0.0), 48.0) * 0.045 * (1.0 - mm);
          col = fog(col, p);
        }
        fragColor = vec4(col, 1.0);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);
  return mat;
}

function buildIslandFracturedRocks(sharedUniforms, ccdNoiseTex) {
  const group = new THREE.Group();
  const mat = createCcdRockMaterial(sharedUniforms, ccdNoiseTex);
  const archetypes = [
    buildCcdFracturedRockGeo(3, 17, 0.24),
    buildCcdFracturedRockGeo(3, 53, 0.28),
    buildCcdFracturedRockGeo(3, 97, 0.20),
    buildCcdFracturedRockGeo(2, 141, 0.26),
  ];

  const buckets = archetypes.map(() => []);
  const rng = createRng(884217);

  const pushRock = (x, y, z, sx, sy, sz, rx, ry, rz, rockType, mossBias, wetBias, archIdx) => {
    const idx = archIdx !== undefined ? archIdx : (rng() * archetypes.length) | 0;
    buckets[idx].push({ x, y, z, sx, sy, sz, rx, ry, rz, rockType, mossBias, wetBias });
  };

  // A. Dramatic Volcanic Cliff Buttresses flanking the waterfall gorge (kept cleanly outside x ∈ [-6.2, 6.2] in front of cascade!)
  for (let i = 0; i < 110; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -153.0 - rng() * 20.0;
    const xDist = 6.8 + rng() * 19.0 + Math.max(0, (-163.0 - z) * 0.35);
    const x = side * xDist;
    const h = okinawaHeight(x, z);
    const sc = 1.6 + rng() * 3.8;
    const sy = sc * (0.65 + rng() * 0.85);
    pushRock(
      x, h + sy * 0.12, z,
      sc * (0.85 + rng() * 0.55), sy, sc * (0.8 + rng() * 0.5),
      (rng() - 0.5) * 0.45, rng() * Math.PI * 2, (rng() - 0.5) * 0.45,
      rng() * 0.62, 0.72 + rng() * 0.35, 0.55 + rng() * 0.45
    );
  }

  // Hero waterfall cliff shoulders, rock shelf splitters & plunge boulders (positioned cleanly around the parabolic water!)
  const heroWaterfallRocks = [
    // Flanking wet dark cliff buttresses framing the waterfall cascade
    [-7.4, 8.6, -162.8, 3.6, 3.2, 3.0, 0.15, 1.4, -0.1],
    [7.6, 9.0, -162.6, 3.8, 3.4, 3.1, -0.15, 0.4, 0.1],
    [-6.6, 15.8, -165.0, 3.5, 2.5, 3.1, 0.1, 1.9, 0.15],
    [6.5, 16.2, -164.8, 3.7, 2.6, 3.2, -0.15, 0.6, -0.1],
    // Subtle dark wet mid-ledge outcrop rock splitting central vs side cascades
    [-3.6, 7.6, -162.4, 1.9, 1.3, 1.7, 0.12, 0.8, 0.08],
    [3.5, 7.9, -162.2, 2.0, 1.4, 1.8, -0.08, 2.1, 0.12],
    // Plunge pool rim boulders
    [-6.4, 0.5, -158.0, 2.7, 1.8, 2.5, 0.1, 0.5, 0.12],
    [6.6, 0.8, -157.6, 2.9, 2.0, 2.6, -0.12, 2.2, -0.1],
    [-8.8, 1.9, -154.2, 3.2, 2.3, 2.9, 0.15, 1.3, 0.1],
    [9.2, 2.2, -153.8, 3.4, 2.5, 3.0, -0.1, 2.8, -0.15],
  ];
  for (let i = 0; i < heroWaterfallRocks.length; i++) {
    const [x, y, z, sx, sy, sz, rx, ry, rz] = heroWaterfallRocks[i];
    pushRock(x, y, z, sx, sy, sz, rx, ry, rz, (i % 3) * 0.22, 0.85, 0.95, i % 3);
  }

  // B. Coastal Headland & Surf-Zone Megaliths along near & far extended island shores (x ∈ [-620, +620]!)
  for (let i = 0; i < 230; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (11.5 + rng() * 68.0);
    const coastZ = islandCoastZ(x);
    const z = coastZ + (rng() - 0.55) * 32.0;
    const h = okinawaHeight(x, z);
    if (h < -4.2 || h > 16.5 || isInsidePiscineFootprint(x, z, 2.5, 2.5)) continue;
    const sc = h < 1.5 ? 1.1 + rng() * 2.6 : 1.5 + rng() * 3.4;
    const sy = sc * (0.46 + rng() * 0.54);
    pushRock(
      x, h + sy * 0.04, z,
      sc * (0.85 + rng() * 0.55), sy, sc * (0.8 + rng() * 0.5),
      (rng() - 0.5) * 0.35, rng() * Math.PI * 2, (rng() - 0.5) * 0.35,
      rng(), h > 1.2 ? 0.55 + rng() * 0.42 : 0.25 + rng() * 0.35, h < 1.4 ? 0.85 : 0.15
    );
  }
  // B2. Extended Outer Coastal Cape Megaliths & Sea-Stacks stretching to the western & eastern horizons!
  for (let i = 0; i < 340; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const t = Math.pow(rng(), 1.15);
    const x = side * (78.0 + t * 540.0);
    const coastZ = islandCoastZ(x);
    const z = coastZ + (rng() - 0.62) * 56.0;
    const h = okinawaHeight(x, z);
    if (h < -3.5 || h > 34.0 || isInsidePiscineFootprint(x, z, 2.5, 2.5)) continue;
    const distBoost = 1.0 + t * 1.9;
    const sc = (1.8 + rng() * 3.8) * distBoost;
    const sy = sc * (0.48 + rng() * 0.62);
    pushRock(
      x, h + sy * 0.05, z,
      sc * (0.85 + rng() * 0.55), sy, sc * (0.82 + rng() * 0.52),
      (rng() - 0.5) * 0.35, rng() * Math.PI * 2, (rng() - 0.5) * 0.35,
      rng(), h > 1.4 ? 0.58 + rng() * 0.38 : 0.22 + rng() * 0.30, h < 1.8 ? 0.85 : 0.15
    );
  }

  // C. Underwater Coral-Pebble Bay Approach Boulders (z = -84 .. -124, lining flanks cleanly outside swim channel!)
  for (let i = 0; i < 240; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -84.0 - rng() * 40.0;
    const laneClear = 6.8 + smoothstep(-122.0, -90.0, z) * 4.5;
    const x = side * (laneClear + Math.pow(rng(), 1.35) * 28.0);
    const h = okinawaHeight(x, z);
    if (h > -0.6 || h < -22.0) continue;
    const sc = 0.65 + Math.pow(rng(), 1.6) * 2.4;
    const sy = sc * (0.42 + rng() * 0.44);
    pushRock(
      x, h + sy * 0.10, z,
      sc * (0.85 + rng() * 0.55), sy, sc * (0.85 + rng() * 0.55),
      (rng() - 0.5) * 0.4, rng() * Math.PI * 2, (rng() - 0.5) * 0.4,
      rng(), 0.42 + rng() * 0.55, 0.1
    );
  }

  // D. Creek-Bank Rim Boulders lining the sunlit emerald estuary mouth
  for (let i = 0; i < 85; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -120.0 - rng() * 34.0;
    const cx = creekCenterX(z);
    const x = cx + side * (8.4 + rng() * 8.5);
    const h = okinawaHeight(x, z);
    if (h < -2.2 || h > 9.0) continue;
    const sc = 1.0 + rng() * 2.1;
    const sy = sc * (0.46 + rng() * 0.46);
    pushRock(
      x, h + sy * 0.08, z,
      sc * (0.9 + rng() * 0.45), sy, sc * (0.85 + rng() * 0.45),
      (rng() - 0.5) * 0.3, rng() * Math.PI * 2, (rng() - 0.5) * 0.3,
      rng(), 0.65 + rng() * 0.4, h < 1.2 ? 0.8 : 0.25
    );
  }

  const dummy = new THREE.Object3D();
  const meshes = [];
  for (let a = 0; a < archetypes.length; a++) {
    const list = buckets[a];
    if (!list.length) continue;
    const geo = archetypes[a];
    const meta = new Float32Array(list.length * 3);
    const inst = new THREE.InstancedMesh(geo, mat, list.length);
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      dummy.position.set(r.x, r.y, r.z);
      dummy.rotation.set(r.rx, r.ry, r.rz);
      dummy.scale.set(r.sx, r.sy, r.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      meta[i * 3 + 0] = r.rockType;
      meta[i * 3 + 1] = r.mossBias;
      meta[i * 3 + 2] = r.wetBias;
    }
    inst.instanceMatrix.needsUpdate = true;
    geo.setAttribute('aRockMeta', new THREE.InstancedBufferAttribute(meta, 3));
    inst.frustumCulled = false;
    group.add(inst);
    meshes.push(inst);
  }

  return { group, meshes, mat, archetypes };
}

// ============================================================================
// 5. CyberCreekDive-Standard Multi-Tier Parabolic Waterfall + Plunge Boil + Spray
// ============================================================================

function buildParabolicCurtainGeo({ xCenter, zTop, yTop, yBot, topWidth, botWidth, forwardThrow, curveBow = 0.75, segX = 28, segY = 36 }) {
  const vertsX = segX + 1;
  const vertsY = segY + 1;
  const count = vertsX * vertsY;
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const y = lerp(yTop, yBot, v);
    const fallT = Math.sqrt(v);
    const zBase = zTop + forwardThrow * fallT;
    const width = lerp(topWidth, botWidth, Math.pow(v, 0.72));
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const s = u * 2.0 - 1.0;
      const x = xCenter + s * width * 0.5;
      const zBow = (1.0 - s * s) * curveBow * (0.28 + 0.72 * fallT);
      const idx = iy * vertsX + ix;
      pos[idx * 3 + 0] = x;
      pos[idx * 3 + 1] = y;
      pos[idx * 3 + 2] = zBase + zBow;
      uv[idx * 2 + 0] = u;
      uv[idx * 2 + 1] = v;
    }
  }

  const indices = [];
  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * vertsX + ix;
      const b = a + 1;
      const c = a + vertsX;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geo, yTop, yBot };
}

function createCcdWaterfallSystem(sharedUniforms, ccdNoiseTex) {
  const group = new THREE.Group();

  const makeCurtainMat = (yTop, yBot, seed, speedScale = 1.0, opacityScale = 1.0) => {
    const mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uCcdNoise: { value: ccdNoiseTex },
        uYTop: { value: yTop },
        uYBot: { value: yBot },
        uSeed: { value: seed },
        uSpeed: { value: speedScale },
        uOpScale: { value: opacityScale },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uSeed;
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vUv;
        void main() {
          vec3 p = position;
          float v = uv.y;
          float wave = sin(v * 9.0 - uTime * 7.2 + uv.x * 6.0 + uSeed) * 0.16 * sin(v * 3.14159);
          p.z += wave;
          p.x += sin(v * 6.0 - uTime * 5.0 + uSeed * 2.1) * 0.08 * v;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * normal);
          vUv = uv;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${MEDIUM_GLSL}

        uniform sampler2D uCcdNoise;
        uniform float uYTop;
        uniform float uYBot;
        uniform float uSeed;
        uniform float uSpeed;
        uniform float uOpScale;

        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        const vec3 CCD_SUN = normalize(vec3(-0.383, 0.857, 0.343));
        const vec3 CCD_SUNC = vec3(1.52, 1.46, 1.34);

        void main() {
          // Hide above-water waterfall curtain when deeply underwater (Snell/CyberCreekDive owns underwater!)
          if (uCamPos.y < -0.55) discard;

          float fallDist = max(uYTop - vWPos.y, 0.0);
          float fall = sqrt(fallDist / 4.9) * uSpeed;
          float v = vUv.y;
          float sx = vUv.x * 2.0 - 1.0;

          // Exact CyberCreekDive Iv jagged organic edges (STRICTLY using safe ss()!)
          float jag = texture(uCcdNoise, vec2(vWPos.x * 0.32 + uSeed, (fall - uTime * 0.90) * 0.32)).b - 0.5;
          float jag2 = texture(uCcdNoise, vec2(vWPos.x * 0.95 - uSeed, (fall - uTime * 1.55) * 0.62)).a - 0.5;
          float edgeX = abs(sx + jag * 0.24 + jag2 * 0.10);
          float sheet = ss(0.98, 0.50, edgeX);

          // Multi-scale rushing aerated whitewater plumes (CyberCreekDive st + st2)
          float st = texture(uCcdNoise, vec2(vWPos.x * 0.48 + uSeed * 0.5, (fall - uTime * 1.10) * 0.45)).b;
          float st2 = texture(uCcdNoise, vec2(vWPos.x * 1.35 - uSeed, (fall - uTime * 2.05) * 0.92)).a;
          float stFine = texture(uCcdNoise, vec2(vWPos.x * 2.8 + uSeed, (fall - uTime * 2.85) * 1.45)).a;

          // Progressive air entrainment with crisp emerald-teal core filaments between whitewater plumes!
          float aero = ss(0.26, 0.88, st * 0.68 + st2 * 0.52 + v * 0.36 + 0.14 * exp(-sx * sx * 1.8) - 0.10);
          float sparkle = pow(ss(0.56, 0.90, stFine * st2 * 1.8), 2.0);

          float topFade = ss(0.0, 0.09, v + jag * 0.05);
          float botFade = ss(1.0, 0.84, v);
          float ribbonCut = ss(0.14, 0.54, st * 0.66 + st2 * 0.52 + (1.0 - edgeX) * 0.42);
          float alpha = sheet * topFade * (0.35 + 0.65 * botFade) * ribbonCut * (0.62 + 0.36 * aero) * uOpScale;
          if (alpha < 0.015) discard;

          vec3 n = normalize(vNorm + vec3((st2 - 0.5) * 0.42, (st - 0.5) * 0.28, 0.0));
          vec3 V = normalize(uCamPos - vWPos);
          float ndl = max(dot(n, CCD_SUN) * 0.55 + 0.45, 0.0);
          float fres = pow(1.0 - abs(dot(n, V)), 2.5);

          vec3 glassyTeal = vec3(0.08, 0.34, 0.42) * (0.75 + 0.52 * ndl);
          vec3 aeratedWhite = vec3(0.86, 0.94, 0.98) * CCD_SUNC * (0.58 + 0.42 * ndl);
          vec3 col = mix(glassyTeal, aeratedWhite, aero);
          col += CCD_SUNC * (sparkle * 0.38 + fres * 0.20);

          float dist = length(uCamPos - vWPos);
          col *= mix(1.0, 0.25 + uLightning * 0.45, uStorm);
          vec3 wfMist = mix(vec3(0.46, 0.72, 0.88), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          float haze = 1.0 - exp(-dist * mix(0.0018, 0.0038, uStorm));
          col = mix(col, wfMist, haze * mix(0.38, 0.92, uStorm));

          fragColor = vec4(col, clamp(alpha, 0.0, 0.95));
        }
      `,
    });
    attachSharedUniforms(mat, sharedUniforms);
    return mat;
  };

  // All 5 curtains positioned cleanly PROUD of the recessed cliff wall (cliff starts at z = -163.5!)
  const curtainSpecs = [
    // 1. Wide dramatic main central upper-to-mid cascade
    { xCenter: 0.0, zTop: -163.2, yTop: 15.8, yBot: 6.4, topWidth: 6.8, botWidth: 8.2, forwardThrow: 3.4, curveBow: 0.85, seed: 0.13, speed: 1.0, op: 0.95 },
    // 2. Roaring lower cascade plunging off the mid-ledge straight into the boiling plunge pool
    { xCenter: -0.1, zTop: -160.2, yTop: 8.4, yBot: -0.45, topWidth: 7.8, botWidth: 10.4, forwardThrow: 3.6, curveBow: 0.95, seed: 1.71, speed: 1.15, op: 0.96 },
    // 3. Right rock-split veil cascade
    { xCenter: 5.0, zTop: -161.6, yTop: 14.6, yBot: -0.35, topWidth: 2.5, botWidth: 3.8, forwardThrow: 4.4, curveBow: 0.50, seed: 3.47, speed: 0.94, op: 0.90 },
    // 4. Left rock-split veil cascade
    { xCenter: -5.0, zTop: -161.8, yTop: 14.2, yBot: -0.35, topWidth: 2.3, botWidth: 3.6, forwardThrow: 4.5, curveBow: 0.48, seed: 5.23, speed: 0.90, op: 0.88 },
    // 5. High misty gorge feeder peeking out of the upper forested notch
    { xCenter: 0.2, zTop: -168.0, yTop: 21.8, yBot: 15.0, topWidth: 4.8, botWidth: 6.4, forwardThrow: 5.2, curveBow: 0.60, seed: 7.11, speed: 0.85, op: 0.84 },
  ];

  const disposables = [];
  for (const s of curtainSpecs) {
    const built = buildParabolicCurtainGeo(s);
    const mat = makeCurtainMat(s.yTop, s.yBot, s.seed, s.speed, s.op);
    const mesh = new THREE.Mesh(built.geo, mat);
    mesh.renderOrder = 14;
    group.add(mesh);
    disposables.push(built.geo, mat);
  }

  // 2. Boiling Plunge Foam Apron + Organic Surge Ripples + Endless Shoreline Surf Foam hugging the entire curved coast!
  const fSegX = 220;
  const fSegZ = 72;
  const fVertsX = fSegX + 1;
  const fVertsZ = fSegZ + 1;
  const fCount = fVertsX * fVertsZ;
  const fPosArr = new Float32Array(fCount * 3);
  const shoreH = new Float32Array(fCount);
  for (let iz = 0; iz <= fSegZ; iz++) {
    const vz = iz / fSegZ; // 0 = inland behind coast -> 1 = offshore
    for (let ix = 0; ix <= fSegX; ix++) {
      const u = (ix / fSegX) * 2.0 - 1.0;
      const x = 135.0 * u + 665.0 * u * u * u; // [-800, +800] hugging the entire coastline!
      const cZ = islandCoastZ(x);
      // Cover deep plunge gorge in center (-162..-100) AND follow curving shoreline band on outer wings
      const zMinRow = Math.min(cZ - 32.0, -162.0 + smoothstep(32.0, 90.0, Math.abs(x)) * (cZ - 32.0 + 162.0));
      const zMaxRow = cZ + 38.0;
      const z = lerp(zMinRow, zMaxRow, vz);
      const idx = iz * fVertsX + ix;
      fPosArr[idx * 3 + 0] = x;
      fPosArr[idx * 3 + 1] = 0.08;
      fPosArr[idx * 3 + 2] = z;
      shoreH[idx] = okinawaHeight(x, z);
    }
  }
  const fIndices = [];
  for (let iz = 0; iz < fSegZ; iz++) {
    for (let ix = 0; ix < fSegX; ix++) {
      const a = iz * fVertsX + ix;
      const b = a + 1;
      const c = a + fVertsX;
      const d = c + 1;
      fIndices.push(a, c, b, b, c, d);
    }
  }
  const foamGeo = new THREE.BufferGeometry();
  foamGeo.setAttribute('position', new THREE.BufferAttribute(fPosArr, 3));
  foamGeo.setAttribute('aShoreH', new THREE.BufferAttribute(shoreH, 1));
  foamGeo.setIndex(fIndices);

  const foamMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uCcdNoise: { value: ccdNoiseTex },
    },
    vertexShader: /* glsl */ `
      in float aShoreH;
      out vec3 vWPos;
      out float vShoreH;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vShoreH = aShoreH;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}

      uniform sampler2D uCcdNoise;
      in vec3 vWPos;
      in float vShoreH;
      layout(location = 0) out vec4 fragColor;

      void main() {
        if (uCamPos.y < -0.25) discard;
        vec2 p = vWPos.xz;
        float t = uTime;

        // A. Waterfall Plunge Boil & Expanding Concentric Splash Rings
        vec2 dp = p - vec2(0.0, -156.6);
        vec2 ep = dp * vec2(0.13, 0.19);
        float er = length(ep);
        float churn1 = texture(uCcdNoise, p * 0.14 + vec2(0.0, -t * 0.55)).b;
        float churn2 = texture(uCcdNoise, p * 0.34 + vec2(t * 0.22, -t * 0.85)).a;
        float boil = exp(-er * er * 1.35) * (0.48 + 0.95 * churn1) * (0.55 + 0.65 * churn2);
        // Organic turbulent surge foam ripples (broken up by churn1/churn2 so never uniform arcs!)
        float foamBreak = ss(0.26, 0.76, churn1 * 0.62 + churn2 * 0.68);
        float ring = pow(0.5 + 0.5 * sin(er * 11.5 - t * 5.8 + churn1 * 5.2 + churn2 * 2.5), 2.5)
          * ss(0.45, 1.0, er) * exp(-max(er - 0.8, 0.0) * 1.65) * foamBreak;

        // Downstream frothy whitewater trail drifting down the emerald creek gorge
        float tailZ = ss(-157.5, -153.5, p.y) * (1.0 - ss(-145.0, -124.0, p.y));
        float tailX = exp(-pow((p.x - creekCenterX(p.y)) * 0.16, 2.0));
        float trailN = texture(uCcdNoise, p * vec2(0.16, 0.09) + vec2(0.0, -t * 0.38)).b
          * texture(uCcdNoise, p * 0.42 + vec2(t * 0.08, -t * 0.62)).a;
        float trail = tailZ * tailX * ss(0.16, 0.56, trailN) * 0.58;

        // B. Delicate Coastal Surf & Breaking Wave Foam hugging beaches & rocky headlands all the way to horizon!
        float wavePush = sin(t * 1.55 + p.x * 0.07 + churn1 * 3.0) * 0.30;
        float shoreBand = exp(-pow((vShoreH + 0.22 + wavePush) * 1.85, 2.0))
          * ss(-2.4, -0.5, vShoreH) * (1.0 - ss(0.35, 0.95, vShoreH));
        float lace = ss(0.24, 0.72, churn1 * 0.55 + churn2 * 0.65);
        float surf = shoreBand * lace * 0.65;

        float alpha = clamp(boil * 1.15 + ring * 0.52 + trail + surf, 0.0, 0.90);
        if (alpha < 0.015) discard;

        vec3 col = mix(vec3(0.45, 0.84, 0.86), vec3(1.12, 1.18, 1.22), clamp(boil + surf * 0.8 + 0.32, 0.0, 1.0));
        float dist = length(uCamPos - vWPos);
        col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
        vec3 skyHorizon = mix(vec3(0.26, 0.56, 0.80), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
        float haze = clamp((1.0 - exp(-dist * mix(0.0018, 0.0038, uStorm))) * mix(0.72, 0.96, uStorm) + ss(460.0, 860.0, dist) * 0.96, 0.0, 1.0);
        col = mix(col, skyHorizon, haze);
        alpha *= (1.0 - ss(480.0, 820.0, dist)) * mix(1.0, 0.65, uStorm);
        fragColor = vec4(col, alpha);
      }
    `,
  });
  attachSharedUniforms(foamMat, sharedUniforms);
  const foamMesh = new THREE.Mesh(foamGeo, foamMat);
  foamMesh.renderOrder = 13;
  group.add(foamMesh);
  disposables.push(foamGeo, foamMat);

  // 3. 5,500 GPU-Animated Plunge Spray Mist Clouds & Sparkling Sunlit Droplets (CyberCreekDive e9 style!)
  const MAX_PARTICLES = 5500;
  const seeds = new Float32Array(MAX_PARTICLES * 4);
  const pPos = new Float32Array(MAX_PARTICLES * 3);
  const rng = createRng(991732);
  for (let i = 0; i < MAX_PARTICLES; i++) {
    seeds[i * 4 + 0] = rng();
    seeds[i * 4 + 1] = rng();
    seeds[i * 4 + 2] = rng();
    seeds[i * 4 + 3] = rng();
    pPos[i * 3 + 0] = 0;
    pPos[i * 3 + 1] = 3;
    pPos[i * 3 + 2] = -157;
  }
  const sprayGeo = new THREE.BufferGeometry();
  sprayGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  sprayGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  sprayGeo.setDrawRange(0, MAX_PARTICLES);

  const sprayMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uCcdNoise: { value: ccdNoiseTex },
      uPixelScale: { value: 640.0 },
    },
    vertexShader: /* glsl */ `
      in vec4 aSeed;
      uniform float uTime;
      uniform vec3 uCamPos;
      uniform float uPixelScale;
      out float vIsMist;
      out float vAlpha;
      out float vSunBoost;

      float h1(float x) {
        x = fract(x * 517.31 + 0.137);
        x = fract(x * 0.1031);
        x *= x + 33.33;
        return fract(x * (x + x));
      }

      void main() {
        vec4 s = aSeed;
        float t = uTime;
        float isMist = step(s.z, 0.28);
        vIsMist = isMist;

        float u = h1(s.x + s.y * 3.1);
        float v = h1(s.z * 5.7 + s.w);
        float w = h1(s.y * 9.3 + s.x);

        vec3 p;
        float sizeM;
        float al;

        if (isMist > 0.5) {
          float onLedge = step(0.70, u);
          float T = 3.2 + 2.8 * v;
          float age = fract(t / T + s.x) * T;
          float f = age / T;
          float lat = (s.y - 0.5) * (onLedge > 0.5 ? 9.5 : 12.5);
          float z0 = onLedge > 0.5 ? -159.4 : -156.8;
          float y0 = onLedge > 0.5 ? 7.6 : 0.25;
          p = vec3(
            lat * (0.72 + 0.55 * f) + sin(t * 0.8 + s.w * 20.0 + f * 3.0) * 1.15,
            y0 + f * (onLedge > 0.5 ? 4.2 : 8.2) * (0.55 + 0.7 * w),
            z0 + f * (6.0 + 7.0 * v) + cos(t * 0.65 + s.y * 16.0) * 0.75
          );
          sizeM = (1.5 + 2.4 * s.w) * (0.55 + 0.80 * f);
          al = 0.085 * smoothstep(0.0, 0.18, f) * (1.0 - smoothstep(0.42, 1.0, f));
        } else {
          float onLedge = step(0.66, u);
          float T = 1.15 + 1.1 * v;
          float age = fract(t / T + s.x) * T;
          float f = age / T;
          float ang = (s.y - 0.5) * 2.4;
          float lat = (w - 0.5) * (onLedge > 0.5 ? 8.5 : 11.5);
          float y0 = onLedge > 0.5 ? 7.8 : 0.2;
          float z0 = onLedge > 0.5 ? -159.2 : -156.8;
          float vy0 = (onLedge > 0.5 ? 2.8 : 5.4) * (0.45 + 0.85 * s.w);
          float vz0 = (3.0 + 5.0 * v);
          float vx0 = sin(ang) * (1.6 + 2.6 * u);
          p = vec3(
            lat + vx0 * age,
            max(-0.2, y0 + vy0 * age - 4.9 * age * age),
            z0 + vz0 * age
          );
          sizeM = 0.09 + 0.18 * s.w * s.w;
          al = 0.84 * smoothstep(0.0, 0.10, f) * (1.0 - smoothstep(0.62, 1.0, f));
        }

        if (uCamPos.y < -0.45) al = 0.0;

        vec4 clip = projectionMatrix * viewMatrix * vec4(p, 1.0);
        gl_Position = clip;
        float dist = max(clip.w, 0.5);
        float px = clamp((sizeM * uPixelScale) / dist, isMist > 0.5 ? 6.0 : 1.8, isMist > 0.5 ? 124.0 : 14.0);
        gl_PointSize = px;
        vAlpha = al * smoothstep(2.0, 7.0, dist);
        vSunBoost = 0.78 + 0.45 * s.w;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uStorm;
      uniform float uLightning;
      in float vIsMist;
      in float vAlpha;
      in float vSunBoost;
      layout(location = 0) out vec4 fragColor;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float shape = vIsMist > 0.5
          ? exp(-r2 * 2.8) * (1.0 - r2)
          : pow(1.0 - r2, 1.6);
        float a = shape * vAlpha;
        if (a < 0.004) discard;
        vec3 col = vIsMist > 0.5
          ? vec3(0.88, 0.96, 0.99) * (0.94 + 0.16 * vSunBoost)
          : vec3(1.18, 1.24, 1.28) * vSunBoost;
        col *= mix(1.0, 0.24 + uLightning * 0.42, uStorm);
        fragColor = vec4(col, a);
      }
    `,
  });
  attachSharedUniforms(sprayMat, sharedUniforms);
  const sprayPoints = new THREE.Points(sprayGeo, sprayMat);
  sprayPoints.frustumCulled = false;
  sprayPoints.renderOrder = 15;
  group.add(sprayPoints);
  disposables.push(sprayGeo, sprayMat);

  return { group, sprayGeo, sprayMat, maxParticles: MAX_PARTICLES, disposables };
}

// ============================================================================
// 6. CyberCreekDive-Standard Fine-Leaved Subtropical Mountain Forest Canopy
// ============================================================================
/**
 * Builds a multi-bough irregular botanical branch cluster (ZERO flat round discs!).
 * Fragment shader carves sharp multi-leaf serrated foliage clusters using high-
 * frequency Voronoi leaf cells + polar frond gaps so sky & cliff shadows peek through.
 */
function buildFoliageClusterGeo() {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  let vOff = 0;

  const cards = [
    { rotY: 0.0, tilt: 0.24, w: 0.95, h: 0.85, yOff: 0.0 },
    { rotY: Math.PI / 3, tilt: 0.28, w: 0.90, h: 0.82, yOff: 0.06 },
    { rotY: (2 * Math.PI) / 3, tilt: 0.26, w: 0.92, h: 0.84, yOff: 0.03 },
    { rotY: Math.PI / 6, tilt: 0.72, w: 1.02, h: 0.98, yOff: 0.22 },
  ];

  for (const c of cards) {
    const cosY = Math.cos(c.rotY);
    const sinY = Math.sin(c.rotY);
    const cosT = Math.cos(c.tilt);
    const sinT = Math.sin(c.tilt);
    for (let iy = 0; iy <= 2; iy++) {
      const v = iy / 2;
      for (let ix = 0; ix <= 2; ix++) {
        const u = ix / 2;
        const lx = (u - 0.5) * 2.0 * c.w;
        const ly0 = (v - 0.12) * 2.0 * c.h;
        const archZ = -((u - 0.5) * (u - 0.5) * 0.52 + (v - 0.45) * (v - 0.45) * 0.40);
        const ty = ly0 * cosT - archZ * sinT + c.yOff;
        const tz = ly0 * sinT + archZ * cosT;
        const rx = lx * cosY + tz * sinY;
        const rz = -lx * sinY + tz * cosY;
        positions.push(rx, ty, rz);
        const nl = Math.hypot(rx, ty + 0.9, rz) || 1;
        normals.push(rx / nl, (ty + 0.9) / nl, rz / nl);
        uvs.push(u, v);
      }
    }
    for (let iy = 0; iy < 2; iy++) {
      for (let ix = 0; ix < 2; ix++) {
        const a = vOff + iy * 3 + ix;
        const b = a + 1;
        const d = a + 3;
        const e = d + 1;
        indices.push(a, b, d, b, e, d);
      }
    }
    vOff += 9;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

function buildTropicalCanopy(sharedUniforms, ccdNoiseTex) {
  const geo = buildFoliageClusterGeo();
  const rng = createRng(552189);
  const placements = [];

  // Core lush canopy around central bay & waterfall mountains (2,400 dense clusters)
  for (let i = 0; i < 5200 && placements.length < 2400; i++) {
    const x = (rng() - 0.5) * 210.0;
    const cZ = islandCoastZ(x);
    const z = cZ - Math.pow(rng(), 0.90) * 105.0;
    const h = okinawaHeight(x, z);
    if (h < 3.6 || isInsidePiscineFootprint(x, z, 3.0, 3.0)) continue;
    if (Math.abs(x) < 9.2 && z > -168.0 && z < -154.0 && h < 16.5) continue;

    const sx = (okinawaHeight(x + 1.2, z) - okinawaHeight(x - 1.2, z)) / 2.4;
    const sz = (okinawaHeight(x, z + 1.2) - okinawaHeight(x, z - 1.2)) / 2.4;
    const ny = 1.0 / Math.hypot(sx, 1.0, sz);
    if (ny < 0.46 && rng() < 0.78) continue;

    const sc = (1.15 + rng() * 1.65) * (0.78 + 0.42 * smoothstep(3.5, 18.0, h));
    placements.push({
      x,
      y: h + sc * 0.16 - 0.25,
      z,
      sx: sc * (0.88 + rng() * 0.34),
      sy: sc * (0.76 + rng() * 0.42),
      sz: sc * (0.88 + rng() * 0.34),
      ry: rng() * Math.PI * 2,
      tone: rng(),
      phase: rng() * Math.PI * 2,
      ao: clamp(0.38 + 0.62 * smoothstep(3.5, 19.0, h), 0.35, 1.0),
    });
  }
  // Extended sweeping coastal ridge canopy along western & eastern wings (1,800 larger silhouettes out to ±560m!)
  for (let i = 0; i < 4000 && placements.length < 4200; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const t = Math.pow(rng(), 1.1);
    const x = side * (95.0 + t * 465.0);
    const cZ = islandCoastZ(x);
    const z = cZ - 6.0 - Math.pow(rng(), 0.85) * (135.0 + t * 140.0);
    const h = okinawaHeight(x, z);
    if (h < 3.8 || isInsidePiscineFootprint(x, z, 3.0, 3.0)) continue;

    const sc = (1.9 + rng() * 2.4) * (1.0 + t * 1.35);
    placements.push({
      x,
      y: h + sc * 0.16 - 0.3,
      z,
      sx: sc * (0.9 + rng() * 0.35),
      sy: sc * (0.75 + rng() * 0.45),
      sz: sc * (0.9 + rng() * 0.35),
      ry: rng() * Math.PI * 2,
      tone: rng(),
      phase: rng() * Math.PI * 2,
      ao: clamp(0.40 + 0.60 * smoothstep(4.0, 28.0, h), 0.36, 1.0),
    });
  }

  const maxCount = placements.length;
  const meta = new Float32Array(maxCount * 3);
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    uniforms: {
      uCcdNoise: { value: ccdNoiseTex },
    },
    vertexShader: /* glsl */ `
      in vec3 aLeafMeta;
      uniform float uTime;
      out vec3 vWPos;
      out vec3 vNorm;
      out vec2 vUv;
      out vec3 vMeta;
      void main() {
        vec3 p = position;
        float sway = sin(uTime * 1.45 + aLeafMeta.y + position.x * 0.9) * 0.12 * clamp(uv.y, 0.0, 1.0);
        p.x += sway;
        p.z += cos(uTime * 1.15 + aLeafMeta.y * 1.3) * 0.08 * clamp(uv.y, 0.0, 1.0);
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vUv = uv;
        vMeta = aLeafMeta;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}

      uniform sampler2D uCcdNoise;
      in vec3 vWPos;
      in vec3 vNorm;
      in vec2 vUv;
      in vec3 vMeta;
      layout(location = 0) out vec4 fragColor;

      const vec3 CCD_SUN = normalize(vec3(-0.383, 0.857, 0.343));
      const vec3 CCD_SUNC = vec3(1.52, 1.46, 1.34);

      void main() {
        // High-frequency serrated tropical foliage cluster cutout (ZERO smooth round discs!)
        vec2 c = vUv * 2.0 - 1.0;
        float ang = atan(c.y, c.x);
        float rad = length(c);
        // Radiating serrated tropical frond lobes + fine Voronoi leaf twigs
        float frondLobes = 0.5 + 0.5 * sin(ang * (7.0 + floor(vMeta.x * 4.0)) + vMeta.y * 2.0);
        float twigNoise = texture(uCcdNoise, vUv * 3.8 + vec2(vMeta.x * 5.1, vMeta.y)).b;
        float fineLeaves = texture(uCcdNoise, vUv * 9.5 - vec2(vMeta.y * 1.7, vMeta.x * 3.3)).a;
        float edgeR = 0.62 + 0.24 * frondLobes + (twigNoise - 0.5) * 0.36;
        float silhouette = (1.0 - ss(edgeR - 0.18, edgeR + 0.06, rad));
        // Carve crisp leaf-gap holes inside the cluster so deep shadow & sky peek through!
        float leafDensity = silhouette * (0.35 + 0.95 * fineLeaves) * (0.48 + 0.72 * twigNoise);
        if (leafDensity < 0.36) discard;

        vec3 n = normalize(vNorm + vec3((fineLeaves - 0.5) * 0.45, (twigNoise - 0.5) * 0.35, 0.0));
        vec3 V = normalize(uCamPos - vWPos);
        if (dot(n, V) < 0.0) n = -n;

        // Deep realistic subtropical mountain forest greens (matching CyberCreekDive's real forest canopy!)
        vec3 deepShade = vec3(0.007, 0.026, 0.006);
        vec3 midGreen  = vec3(0.026, 0.088, 0.014);
        vec3 sunTip    = vec3(0.095, 0.195, 0.028);
        float crown = clamp(vUv.y * 0.65 + fineLeaves * 0.42 + vMeta.x * 0.24 - 0.24, 0.0, 1.0);
        vec3 alb = mix(deepShade, midGreen, ss(0.08, 0.68, crown));
        alb = mix(alb, sunTip, ss(0.58, 1.0, crown) * (0.42 + 0.58 * vMeta.x));

        float ao = vMeta.z * (0.28 + 0.72 * ss(0.0, 0.80, vUv.y)) * (0.58 + 0.42 * fineLeaves);
        float front = max(dot(n, CCD_SUN) * 0.62 + 0.38, 0.0);
        float back = max(dot(-V, CCD_SUN) * 0.5 + 0.5, 0.0);
        vec3 skyAmb = mix(vec3(0.024, 0.062, 0.042), vec3(0.14, 0.30, 0.46), n.y * 0.5 + 0.5);

        vec3 col = alb * (CCD_SUNC * front * mix(0.48, 1.0, ao) + skyAmb * ao * 1.05);
        col += alb * vec3(1.35, 1.55, 0.42) * CCD_SUNC * back * back * 0.22 * ao;
        col += CCD_SUNC * pow(max(dot(n, normalize(V + CCD_SUN)), 0.0), 32.0) * 0.028 * ao;

        float dist = length(uCamPos - vWPos);
        vec3 viewDir = normalize(vWPos - uCamPos);
        vec3 skyHorizon = mix(vec3(0.26, 0.56, 0.80), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
        col *= mix(1.0, 0.22 + uLightning * 0.42, uStorm);
        float stormHaze = 1.0 - exp(-max(0.0, dist - 13.0) * (0.0028 + 0.0014 * uStorm));
        float calmHaze = clamp((1.0 - exp(-dist * 0.0014)) * 0.72 + ss(520.0, 960.0, dist) * 0.96, 0.0, 1.0);
        col = mix(col, skyHorizon, mix(calmHaze, stormHaze, uStorm));
        if (uCamPos.y < uWaveHeight - 0.05) col = fog(col, vWPos);

        fragColor = vec4(col, 1.0);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);

  const inst = new THREE.InstancedMesh(geo, mat, maxCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < maxCount; i++) {
    const f = placements[i];
    dummy.position.set(f.x, f.y, f.z);
    dummy.rotation.set(0, f.ry, 0);
    dummy.scale.set(f.sx, f.sy, f.sz);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
    meta[i * 3 + 0] = f.tone;
    meta[i * 3 + 1] = f.phase;
    meta[i * 3 + 2] = f.ao;
  }
  inst.instanceMatrix.needsUpdate = true;
  geo.setAttribute('aLeafMeta', new THREE.InstancedBufferAttribute(meta, 3));
  inst.frustumCulled = false;

  return { mesh: inst, geo, mat, maxCount };
}

// ============================================================================
// Main Assembly
// ============================================================================
export function compileOkinawaCreek(sharedUniforms) {
  const group = new THREE.Group();
  group.name = 'CoastalIslandShelf';

  const ccdNoiseTex = createCcdNoiseTexture(256);
  const ccdSandTex = createCcdSandTexture(512);

  const terrainGeo = buildIslandTerrainGeometry();
  const terrainMat = createIslandMaterial(sharedUniforms, ccdNoiseTex, ccdSandTex);
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.frustumCulled = false;
  group.add(terrainMesh);

  const rocks = buildIslandFracturedRocks(sharedUniforms, ccdNoiseTex);
  group.add(rocks.group);

  const waterfall = createCcdWaterfallSystem(sharedUniforms, ccdNoiseTex);
  group.add(waterfall.group);

  const canopy = buildTropicalCanopy(sharedUniforms, ccdNoiseTex);
  group.add(canopy.mesh);

  function setQuality(tier = 'auto') {
    const pMult = tier === 'tv' ? 0.20 : tier === 'low' ? 0.42 : tier === 'mid' ? 0.72 : 1.0;
    const fMult = tier === 'tv' ? 0.35 : tier === 'low' ? 0.58 : tier === 'mid' ? 0.82 : 1.0;
    waterfall.sprayGeo.setDrawRange(0, Math.max(200, Math.floor(waterfall.maxParticles * pMult)));
    canopy.mesh.count = Math.max(400, Math.floor(canopy.maxCount * fMult));
  }

  function resolveCollision(pos, clearance = 1.05) {
    if (Math.abs(pos.x) > 920.0 || pos.z < -750.0) return;
    const wingAdvance = smoothstep(210.0, 680.0, Math.abs(pos.x)) * 125.0;
    if (pos.z > -70.0 + wingAdvance) return;
    const h = okinawaHeight(pos.x, pos.z);
    if (h > -44.0) {
      const floorCl = pos.z < -114.0 && Math.abs(pos.x) < 28.0 ? Math.min(clearance, 0.72) : clearance;
      if (pos.y < h + floorCl) {
        pos.y = h + floorCl;
      }
    }
    if (pos.z < -159.0 && Math.abs(pos.x) < 18.0 && pos.y < 16.5) {
      pos.z = -159.0;
    }
  }

  function update(_elapsed) {
    if (waterfall.sprayMat?.uniforms?.uPixelScale) {
      waterfall.sprayMat.uniforms.uPixelScale.value = Math.max(360, window.innerHeight * 0.78);
    }
  }

  function dispose() {
    terrainGeo.dispose();
    terrainMat.dispose();
    rocks.mat.dispose();
    rocks.archetypes.forEach((g) => g.dispose());
    waterfall.disposables.forEach((d) => d.dispose());
    canopy.geo.dispose();
    canopy.mat.dispose();
    ccdNoiseTex.dispose();
    ccdSandTex.dispose();
  }

  return {
    group,
    getHeight: okinawaHeight,
    resolveCollision,
    setQuality,
    update,
    dispose,
  };
}
