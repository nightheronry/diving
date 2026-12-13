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

export const RIVER_HEAD_Z = -494.0;

// Exact ammosu/forest-drive-bench lakeside Forest Highway spline (single source of truth for road, terrain, car & boat!)
export function forestRoadX(z) {
  const s = clamp(-140.0 - z, 0.0, 340.0);
  // South approach (z = -163.5 -> -202) sweeps smoothly from x=+43.5 (dX/dz = 0, matching the R=9.5m South Turn Arc
  // off Red Creek-Mouth Bridge!) into the classic lakeside bend (-202..-345, 100% preserved for cover.jpg vista!),
  // then holds cleanly at x=+26.5 through z=-434 (dX/dz = 0) to feed the wide R=16m C1-continuous quarter-circle turn
  // onto the Northern Arched Steel Bridge at (10.5, -450)!
  const base = 21.0 + Math.sin((s - 45.0) * 0.0155) * 9.5 + Math.sin(s * 0.031) * 2.2;
  const southJoin = 1.0 - smoothstep(23.5, 62.0, s);
  const withSouth = lerp(base, 43.5, southJoin);
  const turnPrep = smoothstep(205.0, 294.0, s);
  return lerp(withSouth, 26.5, turnPrep);
}

export function forestRoadY(z) {
  const s = clamp(-140.0 - z, 0.0, 340.0);
  // Classic cover.jpg low waterside elevation (2.4..3.3m just above creek), rising smoothly at South end (z=-163.5 -> 7.60m,
  // dY/dz = 0) to meet the R=9.5m South Turn Arc off Red Creek-Mouth Bridge, and climbing gently to level 10.88m at z=-434!
  const baseGrade = 2.55 + 0.52 * Math.sin(s * 0.022) + 0.16 * Math.cos(s * 0.052);
  const southJoin = 1.0 - smoothstep(23.5, 60.0, s);
  const withSouth = lerp(baseGrade, 7.60, southJoin);
  const bridgeClimb = smoothstep(238.0, 294.0, s) * 8.2;
  return lerp(withSouth + bridgeClimb, 10.88, smoothstep(284.0, 294.0, s));
}

// East Coastal Headland Connector Road (Coastal Trail East end x=-46,z=-126 -> West Red Creek-Mouth Bridge Abutment x=+8.5,z=-154)
// Exact C1 tangent match at both ends: start slope dz/dx = -0.331 matching coastalTrailZ(-46), end tangent (+1, 0) onto Red Bridge!
export function eastCoastRoadPos(u) {
  const t = clamp(u, 0.0, 1.0);
  const om = 1.0 - t;
  const x = om * om * om * -46.0 + 3 * om * om * t * -26.0 + 3 * om * t * t * -6.0 + t * t * t * 8.5;
  const z = om * om * om * -126.0 + 3 * om * om * t * -132.62 + 3 * om * t * t * -154.0 + t * t * t * -154.0;
  const y = lerp(11.2, 9.0, smoothstep(0.15, 0.96, t)) + Math.sin(t * Math.PI) * 0.65;
  return { x, y, z };
}

// West Mountain Tunnel Exit -> Coastal Trail Pass Road (Tunnel Exit x=-210,z=-172 -> Coastal Trail West end x=-176,z=-106.90)
export const WEST_TUNNEL_PORTAL = {
  x: -210.0,
  y: 14.2,
  z: -172.0,
  // Outward unit direction toward Coastal Trail (SSE); bore goes inward along (-dirX, -dirZ)
  dirX: 0.4472,
  dirZ: 0.8944,
};

export function westPassRoadPos(u) {
  const t = clamp(u, 0.0, 1.0);
  const om = 1.0 - t;
  // Exact C1 tangent match at BOTH ends: emerges straight along WEST_TUNNEL_PORTAL (0.4472, 0.8944)
  // and merges tangentially into Coastal Trail West end (-176.0, 11.60, -106.90) with slope dz/dx = -0.318!
  const x = om * om * om * -210.0 + 3 * om * om * t * -198.37 + 3 * om * t * t * -194.11 + t * t * t * -176.0;
  const z = om * om * om * -172.0 + 3 * om * om * t * -148.75 + 3 * om * t * t * -101.15 + t * t * t * -106.9025;
  const y = lerp(14.2, 11.5973, smoothstep(0.06, 0.96, t));
  return { x, y, z };
}

// South R=9.5m Quarter-Circle Turn Arc joining Red Creek-Mouth Bridge East (+34.0, 9.0, -154.0, tangent +X)
// cleanly to Forest Drive Highway South Start (+43.5, 7.60, -163.5, tangent -Z)!
export function southTurnRoadPos(u) {
  const t = clamp(u, 0.0, 1.0);
  const th = t * Math.PI * 0.5;
  const x = 34.0 + Math.sin(th) * 9.5;
  const z = -163.5 + Math.cos(th) * 9.5;
  const y = lerp(9.0, 7.60, smoothstep(0.0, 1.0, t));
  return { x, y, z };
}

// Analytic closest-point distance to eastCoastRoadPos / westPassRoadPos for crisp terrain grading & foliage clearance
function distToEastCoastRoad(x, z) {
  if (x < -56.0 || x > 18.0 || z > -115.0 || z < -166.0) return null;
  let bestD = 999.0;
  let bestP = null;
  for (let i = 0; i <= 14; i++) {
    const p = eastCoastRoadPos(i / 14);
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < bestD) { bestD = d; bestP = p; }
  }
  return { d: bestD, p: bestP };
}

function distToWestPassRoad(x, z) {
  if (x < -228.0 || x > -164.0 || z > -94.0 || z < -188.0) return null;
  let bestD = 999.0;
  let bestP = null;
  for (let i = 0; i <= 14; i++) {
    const p = westPassRoadPos(i / 14);
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < bestD) { bestD = d; bestP = p; }
  }
  return { d: bestD, p: bestP };
}

function distToSouthTurnRoad(x, z) {
  if (x < 28.0 || x > 56.0 || z > -145.0 || z < -176.0) return null;
  let bestD = 999.0;
  let bestP = null;
  for (let i = 0; i <= 10; i++) {
    const p = southTurnRoadPos(i / 10);
    const d = Math.hypot(x - p.x, z - p.z);
    if (d < bestD) { bestD = d; bestP = p; }
  }
  return { d: bestD, p: bestP };
}

// Volcanic Coastal Clifftop Trail spline on the West Headland (x: -46 -> -178, facing SW over sunset ocean!)
export function coastalTrailZ(x) {
  const t = clamp((-46.0 - x) / 132.0, 0.0, 1.0);
  return -126.0 + t * 18.0 + Math.sin(t * Math.PI * 2.15) * 3.8;
}

export function coastalTrailY(x) {
  const t = clamp((-46.0 - x) / 132.0, 0.0, 1.0);
  // Rises from sheltered citrus-orchard lane (11.2m) -> sunlit silver-grass ridge crest (15.6m) -> basalt cliff lip (13.4m)
  return 11.2 + Math.sin(t * Math.PI * 0.88) * 4.4 - smoothstep(0.65, 1.0, t) * 1.4;
}

export function isInsideCoastalTrailZone(x, z, padZ = 18.0) {
  if (x > -38.0 || x < -190.0) return false;
  const tz = coastalTrailZ(x);
  return z > tz - padZ && z < tz + padZ * 0.9;
}

// Raw coastal S-curve mouth centerline (z = -108..-220): enters bay at x=+11.5, wraps East around olive-green headland!
function mouthCenterX(z) {
  if (z > -100.0) return 11.5;
  const s = clamp(-108.0 - z, 0.0, 140.0);
  const bayEntry = 11.5 * (1.0 - smoothstep(0.0, 42.0, s));
  const headlandWrap = 21.5 * Math.exp(-Math.pow((s - 40.0) / 26.0, 2.0));
  const postBend = 11.2 * smoothstep(50.0, 105.0, s);
  return bayEntry + headlandWrap + postBend;
}

export function creekHalfWidth(z) {
  // Narrow, intimate meandering forest creek valley (~18..28m wide — NEVER a wide hollow fjord or huge lake!),
  // opening naturally only into the 26m Waterfall Plunge Pool!
  const streamW = lerp(8.8, 12.2, smoothstep(-116.0, -220.0, z));
  const valleyRipple = Math.sin((z + 230.0) * 0.029) * 1.6 * smoothstep(-200.0, -245.0, z) * (1.0 - smoothstep(-415.0, -445.0, z));
  const basin = smoothstep(-456.0, -486.0, z) * 10.5;
  return streamW + valleyRipple + basin;
}

// Navigable water east & west shoreline bounds:
// Winding coastal headland stream -> meandering forested Creek Valley (溪谷, ~22..28m wide!) -> Steel Bridge Gorge -> Waterfall Plunge Pool!
export function riverWaterBounds(z) {
  const mCx = mouthCenterX(z);
  const mHw = lerp(8.8, 10.8, smoothstep(-116.0, -205.0, z));
  if (z > -196.0) {
    return { minX: mCx - mHw, maxX: mCx + mHw };
  }
  if (z < -446.0) {
    const northCx = lerp(-5.0, 0.0, smoothstep(-456.0, -476.0, z));
    const northW = lerp(12.2, 22.5, smoothstep(-456.0, -480.0, z));
    return { minX: northCx - northW, maxX: northCx + northW };
  }
  // True meandering Creek Valley (溪谷, ~21..28m wide hugging Forest Drive Highway on the East,
  // with towering lush pine-forested mountain valley ridge rising right from minX on the West!)
  const roadEdgeW = forestRoadX(z) - 5.2;
  const valleyW =
    23.8 +
    Math.sin((z + 235.0) * 0.029) * 3.4 +
    Math.cos((z + 180.0) * 0.017) * 1.8;
  const valleyMax = roadEdgeW;
  const valleyMin = valleyMax - valleyW;

  // Smooth transition from coastal mouth (-196..-226) -> Creek Valley -> Bridge Gorge (-418..-446)
  const fromMouth = smoothstep(-196.0, -228.0, z);
  const toBridge = smoothstep(-418.0, -446.0, z);
  const bMin = -17.2;
  const bMax = 6.8;
  const minX = lerp(lerp(mCx - mHw, valleyMin, fromMouth), bMin, toBridge);
  const maxX = lerp(lerp(mCx + mHw, valleyMax, fromMouth), bMax, toBridge);
  return { minX, maxX };
}

export function creekCenterX(z) {
  if (z > -100.0) return 11.5;
  const wb = riverWaterBounds(z);
  return 0.5 * (wb.minX + wb.maxX);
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

  // Carve the wide Alpine Mirror Lake (West) + Lakeside Forest Drive Highway Terrace & Rugged Granite Pine Ridge (East)!
  const cx = creekCenterX(z);
  const adx = Math.abs(x - cx);
  const halfWidth = creekHalfWidth(z);
  const poolDist = Math.hypot((x - 0.0) * 0.72, (z + 480.0) * 0.78);
  const plungeDip = 2.2 * Math.exp(-(poolDist * poolDist) / 140.0);
  const creekBedY = -3.6 - smoothstep(-116.0, -175.0, z) * 1.2 - plungeDip + (detailN - 0.5) * 0.24;

  // Keep Piscine des Ormes coastal zone (x > 34, z > -154) untouched
  const piscineKeep = smoothstep(32.0, 44.0, x) * (1.0 - smoothstep(-142.0, -162.0, z));
  let y = baseTerrain;

  // Stage 1: Lush Forested Creek Valley (溪谷) with Towering Conifer-Forested West Valley Mountain Ridge (z = -188 .. -535)!
  // Transforms the wide open lake into a dramatic, picturesque Pacific-Northwest / Alpine Creek Valley (~22..28m wide),
  // with a towering forested mountain massif rising cleanly on the West (directly receiving the Arched Steel Bridge Mountain Tunnel!)
  const roadX = forestRoadX(z);
  const roadY = forestRoadY(z);
  const wb = riverWaterBounds(z);
  const lakeZoneZ = smoothstep(-188.0, -222.0, z);
  const lakeZoneX = smoothstep(-310.0, -215.0, x) * (1.0 - smoothstep(roadX + 54.0, roadX + 138.0, x));
  const lakeMask = lakeZoneZ * lakeZoneX * (1.0 - piscineKeep * 0.96);

  if (lakeMask > 0.001) {
    const eastFromRoad = x - roadX; // negative = toward stream (left); positive = toward granite pine hillside (right)!
    let valleyY;
    if (eastFromRoad <= 0) {
      // Road left verge drops smoothly into the calm meandering creek valley (-4.2m deep)
      const dropToStream = smoothstep(-3.8, -9.8, eastFromRoad);
      // Iconic mossy shoreline promontory right at z=-295 for the Lone Lakeside Shore Pine
      const pinePromDist = Math.hypot((eastFromRoad + 6.4) * 0.9, (z + 295.0) * 0.14);
      const pineProm = Math.exp(-(pinePromDist * pinePromDist)) * 5.2;
      // Lush forested West Creek Valley Mountain Ridge rising right from wb.minX:
      // Gentle mossy wooded lower riverbank (0..14m -> +10m) climbing into a towering conifer mountain ridge (+38..+58m)!
      const westDist = wb.minX - x;
      const westValleyFade = 1.0 - smoothstep(-486.0, -514.0, z);
      const westLowerBank = smoothstep(-1.5, 15.0, westDist) * (10.5 + macroN * 4.2 + ridgeN * 2.2);
      const westMidMountain = smoothstep(10.0, 56.0, westDist) * (27.5 + macroN * 14.5 + ridgeN * 9.0);
      const westOuterRange = smoothstep(48.0, 145.0, westDist) * (18.5 + megaN * 22.0 + farRidgeN * 14.0);
      const westBankRise = (westLowerBank + westMidMountain + westOuterRange) * westValleyFade;
      // Solid granite mountain shoulder anchoring the Arched Steel Bridge & Mountain Tunnel Portal (x < -21.5, z = -422..-486)!
      const bhZ = smoothstep(-418.0, -438.0, z) * (1.0 - smoothstep(-482.0, -504.0, z));
      const bhX = smoothstep(-16.5, -24.5, x) * (1.0 - smoothstep(-74.0, -108.0, x));
      const bridgeHeadland = bhZ * bhX * (12.0 + macroN * 4.0 + ridgeN * 3.0);
      // Natural mossy shoulders flanking the 26m Headwaters Waterfall amphitheater
      const northWall =
        smoothstep(-476.0, -502.0, z) *
        (1.0 - smoothstep(-504.0, -526.0, z)) *
        (14.0 + macroN * 5.0) *
        smoothstep(20.0, 44.0, Math.abs(x)) *
        (1.0 - smoothstep(48.0, 74.0, -x));
      valleyY = lerp(roadY - 0.18, creekBedY, dropToStream) + pineProm + westBankRise + bridgeHeadland + northWall;
    } else {
      // Right side of Forest Drive Highway: crisp 4.2m asphalt terrace -> rugged dark granite cliff & pine-forested slope!
      const pastCurb = smoothstep(3.9, 9.5, eastFromRoad);
      const cliffRise = smoothstep(4.5, 42.0, eastFromRoad) * (24.0 + ridgeN * 12.0 + macroN * 8.0);
      const outerSlope = smoothstep(38.0, 120.0, eastFromRoad) * (22.0 + macroN * 14.0);
      valleyY = roadY - 0.16 + pastCurb * (1.8 + (detailN - 0.5) * 1.1) + cliffRise + outerSlope;
    }
    const vSmooth = lakeMask * lakeMask * (3.0 - 2.0 * lakeMask);
    y = lerp(y, valleyY, vSmooth);
  }

  // Stage 2: Low, Gentle, Lush Green Winding Creek Valley (z = -96 .. -236, curving around the olive-green headland!)
  // Grades BOTH banks down into low, soft mossy green wooded stream banks (+1.5..+7.5m — ZERO 20m sheer gray fjord walls!),
  // while keeping the coastal headland hill to the West (+14..20m) and Piscine des Ormes terrace to the East untouched!
  const inMouthZ = smoothstep(-96.0, -114.0, z) * (1.0 - smoothstep(-214.0, -238.0, z));
  if (inMouthZ > 0.001) {
    const isWest = x < cx;
    const flatEnd = isWest ? halfWidth + 16.0 : halfWidth + 10.0;
    const outerEnd = isWest ? halfWidth + 42.0 : halfWidth + 24.0;
    const valleyGrad = (1.0 - smoothstep(flatEnd, outerEnd, adx)) * inMouthZ * (1.0 - piscineKeep * 0.94);
    if (valleyGrad > 0.001) {
      const bankT = smoothstep(halfWidth * 0.65, outerEnd, adx);
      // Soft lush wooded creek bank rising gradually from 0m water edge to +2.5..+8.5m forested slope!
      const gentleBankY = lerp(creekBedY, 2.2 + bankT * (6.2 + macroN * 3.8 + ridgeN * 1.8), smoothstep(halfWidth * 0.60, halfWidth + 12.0, adx));
      const vS = valleyGrad * valleyGrad * (3.0 - 2.0 * valleyGrad);
      y = lerp(y, Math.min(y, gentleBankY), vS * 0.96);
    }
    // Deep navigable stream bed inside wetted channel (adx < halfWidth)
    const bedMask = (1.0 - smoothstep(halfWidth * 0.56, halfWidth + 2.8, adx)) * inMouthZ * (1.0 - piscineKeep * 0.94);
    if (bedMask > 0.001) {
      const mSmooth = bedMask * bedMask * (3.0 - 2.0 * bedMask);
      y = lerp(y, creekBedY, mSmooth);
    }
  }

  // Carve Northern Gorge & Waterfall Plunge Basin (z = -434 .. -494) cleanly beneath the Arched Steel Bridge
  // (centered at x=-5.2 under bridge with 11.6m half-width so BOTH x=-22.2 tunnel cliff & x=+10.5 east abutment sit in solid rock!)
  const inNorthGorgeZ = smoothstep(-434.0, -448.0, z) * (1.0 - smoothstep(-486.0, -498.0, z));
  const northCx = lerp(-5.2, 0.0, smoothstep(-456.0, -476.0, z));
  const northChannelW = lerp(11.6, 23.0, smoothstep(-456.0, -480.0, z));
  const northBank = 1.0 - smoothstep(northChannelW * 0.78, northChannelW + 3.2, Math.abs(x - northCx));
  if (inNorthGorgeZ * northBank > 0.001) {
    const nSmooth = inNorthGorgeZ * northBank;
    y = lerp(y, creekBedY, nSmooth * nSmooth * (3.0 - 2.0 * nSmooth));
  }

  // Exact flat graded roadbed pad along the Lakeside Forest Highway (z = -161 .. -435) so asphalt sits 100% flush!
  const roadPadZ = smoothstep(-156.0, -163.5, z) * (1.0 - smoothstep(-433.0, -438.0, z));
  if (roadPadZ > 0.001) {
    const rd = Math.abs(x - roadX);
    const pad = (1.0 - smoothstep(4.6, 10.2, rd)) * roadPadZ;
    if (pad > 0.001) {
      const pS = pad * pad * (3.0 - 2.0 * pad);
      y = lerp(y, roadY - 0.30, pS);
    }
  }

  // Exact flat graded mountain-cut shelf for the wide R=9.5m South Turn Arc (Red Bridge East +34,-154 -> Forest Highway +43.5,-163.5)!
  if (x > 28.0 && x < 58.0 && z < -144.0 && z > -178.0) {
    const sTurn = distToSouthTurnRoad(x, z);
    if (sTurn && sTurn.d < 13.5) {
      const sPad = 1.0 - smoothstep(4.8, 12.5, sTurn.d);
      const sS = sPad * sPad * (3.0 - 2.0 * sPad);
      y = lerp(y, Math.min(y, sTurn.p.y - 0.34), sS);
      const sFloor = 1.0 - smoothstep(3.8, 7.6, sTurn.d);
      y = lerp(y, sTurn.p.y - 0.32, sFloor);
    }
  }

  // Exact flat graded mountain-cut shelf for the wide R=16m Quarter-Circle Bridge Turn (center=(10.5, -434), R=16m)!
  // Ensures ZERO green hillside ever pokes through the curved corner asphalt while solid rock supports the entire turn!
  if (x > 8.5 && x < 42.0 && z < -428.0 && z > -468.0) {
    const dxA = x - 10.5;
    const dzA = z + 434.0;
    const arcR = Math.hypot(dxA, dzA);
    const inQuad = smoothstep(8.5, 11.2, x) * smoothstep(-431.0, -434.5, z);
    const arcPad = (1.0 - smoothstep(4.5, 11.5, Math.abs(arcR - 16.0))) * inQuad;
    if (arcPad > 0.001) {
      const aS = arcPad * arcPad * (3.0 - 2.0 * arcPad);
      y = lerp(y, 10.88 - 0.22, aS * 0.99);
    }
  }

  // Carve clean Mountain Tunnel Portal mouth slot at West end of Arched Steel Bridge (z = -450, x ∈ [-52, -16.5])
  // strictly UNDER the 3D sculpted granite Mountain Overhang Cap (x ∈ [-21.5, -65.0]); beyond x < -52 terrain stays
  // +50..+96m high OVER the continuous 372m curved underground tunnel bore, while buildIslandTerrainGeometry()
  // omits the portal-mouth back-wall quads so ZERO terrain triangles ever cross the drivable tunnel interior!
  if (x < -15.5 && x > -58.0 && Math.abs(z + 450.0) < 17.5) {
    const tunX = smoothstep(-16.5, -20.2, x) * (1.0 - smoothstep(-38.0, -49.0, x));
    const tunZ = 1.0 - smoothstep(6.6, 15.5, Math.abs(z + 450.0));
    const tunSlot = tunX * tunZ;
    if (tunSlot > 0.001) {
      const tDeckY = forestRoadY(-450.0) - 2.65;
      const tS = tunSlot * tunSlot * (3.0 - 2.0 * tunSlot);
      y = lerp(y, Math.min(y, tDeckY), tS);
    }
  }

  // Sculpt stepped dark mossy basalt cliff directly behind the Grand Headwaters Waterfall (z = -492 .. -522)
  const cliffZoneZ = smoothstep(-488.0, -496.0, z) * (1.0 - smoothstep(-512.0, -532.0, z));
  const cliffZoneX = 1.0 - smoothstep(16.0, 44.0, Math.abs(x));
  if (cliffZoneZ * cliffZoneX > 0.001) {
    const step1 = smoothstep(-490.0, -494.0, z) * 12.2;
    const step2 = smoothstep(-495.0, -500.0, z) * 14.5;
    const notch = (1.0 - smoothstep(4.0, 11.0, Math.abs(x))) * 2.4;
    const cliffY = -2.0 + step1 + step2 - notch + (detailN - 0.5) * 1.4;
    y = lerp(y, Math.max(y, cliffY), cliffZoneZ * cliffZoneX);
  }

  // Sink far-northern island mesh smoothly below water behind the waterfall amphitheater (z < -502)
  // so NO horizontal dam wall ever blocks the +5.7° sunset sun or distant 39-summit glacier range!
  if (z < -502.0) {
    const backSink = smoothstep(-502.0, -542.0, z) * (1.0 - smoothstep(260.0, 460.0, Math.abs(x + 40.0)));
    y = lerp(y, -16.0, backSink * 0.98);
  }

  // Sculpt West Estuary Coastal Cliff Shoulder at (x = -24, z = -152) backing the Estuary Tributary Waterfall!
  const estWfZ = smoothstep(-149.0, -155.0, z) * (1.0 - smoothstep(-164.0, -172.0, z));
  const estWfX = 1.0 - smoothstep(5.0, 14.0, Math.abs(x + 25.0));
  if (estWfZ * estWfX > 0.001) {
    const estCliffY = 2.0 + smoothstep(-149.5, -155.5, z) * 14.5 + (detailN - 0.5) * 0.9;
    y = lerp(y, Math.max(y, estCliffY), estWfZ * estWfX * 0.85);
  }

  // Wide gentle sandy approach slope from deep bay (-72) straight into the curving creek mouth (x ≈ +12, z = -118)
  const chanZ = smoothstep(-72.0, -86.0, z) * (1.0 - smoothstep(-120.0, -134.0, z));
  const chanX = 1.0 - smoothstep(9.5, 22.0, Math.abs(x - 13.5));
  const chan = chanZ * chanX;
  if (chan > 0.001) {
    const tRamp = smoothstep(-72.0, -118.0, z);
    const targetBed = lerp(-30.0, -3.4, Math.pow(tRamp, 0.58)) + (detailN - 0.5) * 0.35;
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

  // Sculpt West Coastal Clifftop Trail Bluff (x ∈ [-192, -38]) for Jeju-style basalt walls, citrus orchard,
  // backlit silver-grass meadow & sheer hexagonal basalt sea cliffs overlooking the open southwest ocean!
  const ctX = smoothstep(-36.0, -52.0, x) * (1.0 - smoothstep(-176.0, -196.0, x));
  if (ctX > 0.001) {
    const tz = coastalTrailZ(x);
    const ty = coastalTrailY(x);
    const seaOff = z - tz; // >0 = South toward open sunset ocean; <0 = North toward green volcanic ridge!
    const ctZ = smoothstep(tz - 38.0, tz - 18.0, z) * (1.0 - smoothstep(tz + 18.0, tz + 36.0, z));
    const ctMask = ctX * ctZ;
    if (ctMask > 0.001) {
      const cliffZone = smoothstep(-114.0, -138.0, x); // West half hugs dramatic sheer volcanic sea-cliff edge!
      let targetY;
      if (seaOff >= 0) {
        // Smooth organic coastal bluff slope spanning 4-6 mesh quads (zero diagonal grid striping from boat or air!)
        const coveVar = (macroN - 0.5) * 5.8 + (ridgeN - 0.5) * 3.0;
        const bankEnd = lerp(10.5, 3.8, cliffZone) + coveVar * 0.45;
        const dropEnd = lerp(26.0, 17.5, cliffZone) + coveVar;
        const dropT = smoothstep(bankEnd, dropEnd, seaOff);
        const meadowLift = (1.0 - cliffZone) * Math.sin(clamp(seaOff / 10.5, 0, 1) * Math.PI) * 1.10;
        targetY = lerp(ty - 0.10 + meadowLift, -5.2, dropT) + (detailN - 0.5) * (0.35 + 1.25 * dropT);
      } else {
        // Inland right side (North): terraced orchard bench -> verdant rolling volcanic mountain ridge!
        const inland = -seaOff;
        const orchardFlat = smoothstep(2.2, 12.0, inland) * 2.2;
        const ridgeClimb = smoothstep(10.0, 34.0, inland) * (15.5 + ridgeN * 8.5 + macroN * 6.0);
        targetY = ty - 0.10 + orchardFlat + ridgeClimb + (detailN - 0.5) * 0.55;
      }
      // Keep the winding footpath itself super smooth & flush
      const pathFlat = 1.0 - smoothstep(1.5, 3.4, Math.abs(seaOff));
      targetY = lerp(targetY, ty - 0.10, pathFlat * 0.96);
      const sMask = ctMask * ctMask * (3.0 - 2.0 * ctMask);
      y = lerp(y, targetY, sMask);
    }
  }
  // Keep the open SW coastal sunset bay cleanly underwater immediately past the basalt cliff drop (x ∈ [-182, -122])!
  if (x < -122.0 && x > -196.0 && z > -118.0) {
    const tz = coastalTrailZ(Math.max(x, -178.0));
    const openSeaW =
      smoothstep(-122.0, -138.0, x) *
      (1.0 - smoothstep(-176.0, -190.0, x)) *
      smoothstep(tz + 5.2, tz + 9.8, z);
    if (openSeaW > 0.001) {
      y = lerp(y, -9.5, openSeaW);
    }
  }

  // Sculpt the Two Lush Green Flanking Coastal Hills & Mountain Massif framing the West Mountain Tunnel Exit
  // and West Pass Road (x ∈ [-285, -172], z ∈ [-225, -96] — strictly North of z=-96 so VISTAS[2] sunset sea stays 100% open!)
  if (x < -165.0 && x > -295.0 && z < -92.0 && z > -235.0) {
    const wPass = distToWestPassRoad(x, z);
    // Left (West) green forested headland hill rising beside the pass road (x ∈ [-275, -196], z ∈ [-180, -98])
    const leftHillX = smoothstep(-192.0, -214.0, x) * (1.0 - smoothstep(-255.0, -288.0, x));
    const leftHillZ = smoothstep(-95.0, -118.0, z) * (1.0 - smoothstep(-188.0, -225.0, z));
    if (leftHillX * leftHillZ > 0.001) {
      const lhH = 16.0 + leftHillX * leftHillZ * (18.5 + macroN * 10.5 + ridgeN * 6.0);
      y = lerp(y, Math.max(y, lhH), leftHillX * leftHillZ * 0.92);
    }
    // Mountain ridge directly behind & around the West Mountain Tunnel Exit (-210, 14.2, -172) rising to +34..+46m!
    const tunHill = Math.exp(-Math.pow((x + 216.0) / 34.0, 2.0) - Math.pow((z + 194.0) / 28.0, 2.0));
    if (tunHill > 0.01) {
      y = Math.max(y, 16.0 + tunHill * (28.0 + macroN * 8.0 + ridgeN * 5.0));
    }
    // Flat graded mountain pass roadbed along westPassRoadPos (-210,-172 -> -176,-106.8) with generous shoulder cut
    if (wPass && wPass.d < 13.0) {
      const pPad = 1.0 - smoothstep(5.0, 12.5, wPass.d);
      const pS = pPad * pPad * (3.0 - 2.0 * pPad);
      y = lerp(y, Math.min(y, wPass.p.y - 0.28), pS);
      // Support road floor if crossing a slight dip near the coastal cove
      const floorPad = 1.0 - smoothstep(3.2, 7.2, wPass.d);
      y = lerp(y, wPass.p.y - 0.25, floorPad * 0.96);
    }
    // Carve clean heightfield tunnel-portal mouth slot strictly UNDER the West Mountain Overhang Cap (inward ∈ [-4, 28])
    // so beyond inward > 28 terrain rises to +50..+94m OVER the continuous 372m underground tunnel bore,
    // while buildIslandTerrainGeometry() omits the tiny portal-mouth back-wall quads hidden beneath the cap!
    const rdx = x - WEST_TUNNEL_PORTAL.x;
    const rdz = z - WEST_TUNNEL_PORTAL.z;
    const inward = -(rdx * WEST_TUNNEL_PORTAL.dirX + rdz * WEST_TUNNEL_PORTAL.dirZ); // >0 = deep inside mountain bore
    const lat = Math.abs(rdx * WEST_TUNNEL_PORTAL.dirZ - rdz * WEST_TUNNEL_PORTAL.dirX);
    if (inward > -4.5 && inward < 30.0 && lat < 15.5) {
      const slotIn = smoothstep(-4.0, 0.5, inward) * (1.0 - smoothstep(14.0, 25.0, inward));
      const slotLat = 1.0 - smoothstep(5.8, 14.5, lat);
      const wSlot = slotIn * slotLat;
      if (wSlot > 0.001) {
        const ws = wSlot * wSlot * (3.0 - 2.0 * wSlot);
        y = lerp(y, Math.min(y, WEST_TUNNEL_PORTAL.y - 2.4), ws);
      }
    }
  }

  // Flat graded headland terrace roadbed along eastCoastRoadPos (Coastal Trail East end -46,-126 -> Red Bridge +8.5,-154)
  if (x > -56.0 && x < 18.0 && z < -115.0 && z > -166.0) {
    const eRoad = distToEastCoastRoad(x, z);
    if (eRoad && eRoad.d < 11.5) {
      // Grade cleanly right up to the Red Bridge West Abutment (x=+8.5) so ZERO green ridge ever pokes over the pavement!
      const onLand = 1.0 - smoothstep(9.2, 12.4, x);
      const ePad = (1.0 - smoothstep(4.4, 10.6, eRoad.d)) * onLand;
      if (ePad > 0.001) {
        const eS = ePad * ePad * (3.0 - 2.0 * ePad);
        y = lerp(y, Math.min(y, eRoad.p.y - 0.36), eS);
        const sup = (1.0 - smoothstep(2.8, 6.5, eRoad.d)) * onLand;
        y = lerp(y, eRoad.p.y - 0.30, sup * 0.96);
      }
    }
  }

  // Smooth terrace ramp connecting Red Creek-Mouth Bridge East Abutment (+34, 9.0, -154) to Piscine des Ormes (+47, 2.2, -142.5)
  if (x > 29.0 && x < 52.0 && z < -136.0 && z > -162.0) {
    const tP = clamp((x - 34.0) / 13.0, 0.0, 1.0);
    const pzLine = lerp(-154.0, -142.5, tP);
    const pyLine = lerp(9.0, 2.2, smoothstep(0.05, 0.95, tP));
    const dLine = Math.abs(z - pzLine);
    const pRamp = (1.0 - smoothstep(3.6, 8.8, dLine)) * smoothstep(30.5, 33.5, x) * (1.0 - smoothstep(46.5, 50.5, x));
    if (pRamp > 0.001) {
      const prS = pRamp * pRamp * (3.0 - 2.0 * pRamp);
      y = lerp(y, Math.min(y, pyLine - 0.42), prS);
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
  return z < -104.0 && z > -435.0 && Math.abs(x - creekCenterX(z)) < creekHalfWidth(z) + 26.0;
}

function buildIslandTerrainGeometry() {
  // High-resolution non-uniform cubic-stretched horizon grid:
  // Dense ~1.6m resolution throughout the bay & full 316m navigable Forest River Canyon (-70 -> -450),
  // stretching all the way to x ∈ [-920, +920] and z ∈ [-750, +55]!
  const segX = 288;
  const segZ = 240;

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
      const z = zOcean - 380.0 * inv - 300.0 * inv * inv * inv; // Dense all along -70..-450, stretching to -750!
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
      // Omit ONLY the deep interior tunnel-portal back-wall quads (10+ meters INSIDE the opaque barrel vault
      // and 100% roofed by the 3D Mountain Overhang Caps) so visible thresholds stay 100% solid with ZERO sky sliver
      // while ZERO heightfield triangles ever cross the continuous 420m underground tunnel bore!
      const qx = 0.25 * (pos[a * 3] + pos[b * 3] + pos[c * 3] + pos[d * 3]);
      const qz = 0.25 * (pos[a * 3 + 2] + pos[b * 3 + 2] + pos[c * 3 + 2] + pos[d * 3 + 2]);
      if (qx < -33.5 && qx > -54.0 && Math.abs(qz + 450.0) < 7.8) continue;
      const wdx = qx - WEST_TUNNEL_PORTAL.x;
      const wdz = qz - WEST_TUNNEL_PORTAL.z;
      const wIn = -(wdx * WEST_TUNNEL_PORTAL.dirX + wdz * WEST_TUNNEL_PORTAL.dirZ);
      const wLat = Math.abs(wdx * WEST_TUNNEL_PORTAL.dirZ - wdz * WEST_TUNNEL_PORTAL.dirX);
      if (wIn > 9.0 && wIn < 30.0 && wLat < 7.5) continue;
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
        float vein = 1.0 - ss(0.0, 0.024, abs(M.b + (F.b - 0.5) * 0.12 - 0.56));
        rockAlb = mix(rockAlb, vec3(0.24, 0.25, 0.23), vein * 0.16);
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

        // Wet darkened surf band & glistening dual waterfall cliff zones
        float wfDist1 = length(vec3((p.x + 24.0) * 0.60, (p.y - 7.5) * 0.35, (p.z + 150.5) * 0.55));
        float wfDist2 = length(vec3((p.x - 0.0) * 0.38, (p.y - 12.0) * 0.28, (p.z + 494.0) * 0.45));
        float wfWet = max(ss(10.5, 2.5, wfDist1), ss(15.0, 3.5, wfDist2)) * ss(-0.5, 25.0, p.y);
        float tideWet = ss(1.35, 0.0, abs(p.y - 0.25));
        float wet = clamp(max(tideWet * 0.85, wfWet), 0.0, 1.0);

        // Above-water: pocket coral beaches, weathered basalt cliffs, velvety emerald moss & alpine forest floor
        float inForestValley = ss(-170.0, -210.0, p.z) * (1.0 - ss(95.0, 185.0, abs(p.x)));
        float inCreekMouth = ss(-112.0, -135.0, p.z) * (1.0 - ss(-225.0, -250.0, p.z)) * (1.0 - ss(34.0, 56.0, abs(p.x - 14.0)));
        float beachMask = (1.0 - ss(0.6, 3.2, p.y)) * ss(0.68, 0.90, up) * (1.0 - wfWet) * (1.0 - inForestValley * 0.85);
        float patchN = texture(uCcdNoise, (p.xz + p.y * 0.4) * 0.16 + 0.4).b;
        float mossBase = ss(0.0, 0.28, up * 0.62 + (patchN - 0.5) * 0.85 + (F.b - 0.5) * 0.40 + ss(1.8, 7.5, p.y) * 0.50 - 0.68);
        float creekBankMoss = (inCreekMouth + inForestValley * 0.65) * ss(0.35, 1.4, p.y) * (1.0 - ss(9.5, 18.5, p.y)) * ss(0.28, 0.70, up + (patchN - 0.5) * 0.35);
        float wfMoss = ss(0.28, 0.72, up + (F.b - 0.5) * 0.45) * max(ss(14.0, 4.0, length(vec2(p.x + 24.0, p.z + 150.0))), ss(22.0, 6.0, length(vec2(p.x, p.z + 494.0)))) * ss(0.6, 24.0, p.y);
        float moss = clamp(max(max(mossBase, creekBankMoss * 0.82), wfMoss * 0.85) * (1.0 - beachMask), 0.0, 1.0);

        vec3 mcol = mix(vec3(0.018, 0.048, 0.012), vec3(0.115, 0.175, 0.036), clamp(fine * 0.65 + F.b * 0.75 - 0.30, 0.0, 1.0));
        vec3 forestFloor = mix(vec3(0.024, 0.056, 0.014), vec3(0.088, 0.135, 0.030), clamp(M.b * 0.7 + F.b * 0.5 - 0.2, 0.0, 1.0));
        // Forest-Drive autumn valley floor: mossy loam + warm russet pine needles + fallen amber/crimson maple leaf scatter!
        float leafPatch = ss(0.46, 0.82, patchN * 0.7 + F.b * 0.5);
        vec3 autumnLoam = mix(
          vec3(0.068, 0.095, 0.026),
          mix(vec3(0.26, 0.14, 0.032), vec3(0.38, 0.11, 0.025), fine),
          leafPatch * 0.68
        );
        // Riverbank rounded pebble gravel right at the valley shoreline (y = 0..1.8m)
        float riverGravel = inForestValley * (1.0 - ss(0.4, 2.2, p.y)) * ss(0.45, 0.85, up);
        float highSlope = ss(4.5, 13.0, p.y) * ss(0.45, 0.82, up);

        vec3 landAlb = mix(rockAlb, coralSand * 1.15, beachMask);
        landAlb = mix(landAlb, pebbleSand * vec3(0.88, 0.85, 0.78), riverGravel * 0.82);
        landAlb = mix(landAlb, mcol, moss * 0.88);
        landAlb = mix(landAlb, forestFloor, highSlope * 0.72);
        landAlb = mix(landAlb, autumnLoam, inForestValley * ss(0.55, 0.86, up) * ss(0.8, 3.2, p.y) * 0.86);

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
          vec3 fdSunDir = normalize(vec3(-0.4702, 0.0993, -0.8769));
          vec3 ctSunDir = normalize(vec3(-0.6200, 0.1450, 0.7711));
          vec3 actSunDir = normalize(mix(mix(CCD_SUN, fdSunDir, uForestDrive), ctSunDir, uCoastalTrail));
          vec3 actSunCol = mix(mix(CCD_SUNC, vec3(3.45, 1.66, 0.62), uForestDrive), vec3(2.85, 1.75, 0.88), uCoastalTrail);
          float ndl = max(dot(bn, actSunDir), 0.0);
          ndl = mix(ndl, max(dot(bn, actSunDir) * 0.65 + 0.35, 0.0), moss * 0.55);
          float skyHemi = bn.y * 0.5 + 0.5;
          vec3 skyAmb = mix(
            mix(vec3(0.055, 0.098, 0.105), vec3(0.24, 0.46, 0.70), skyHemi),
            mix(vec3(0.068, 0.058, 0.048), vec3(0.24, 0.31, 0.44), skyHemi),
            uForestDrive
          );
          vec3 ctAmb = mix(vec3(0.11, 0.095, 0.092), vec3(0.32, 0.38, 0.52), skyHemi);
          skyAmb = mix(skyAmb, ctAmb, uCoastalTrail);
          float bounceMask = (1.0 - ss(0.0, 12.0, p.y)) * clamp(-bn.y * 0.5 + 0.55, 0.0, 1.0);
          vec3 waterBounce = mix(mix(vec3(0.06, 0.24, 0.26), vec3(0.28, 0.16, 0.06), uForestDrive), vec3(0.32, 0.22, 0.12), uCoastalTrail) * bounceMask * 0.50;

          col = alb * (actSunCol * ndl * (0.72 + 0.28 * ao) + skyAmb * ao * 0.95 + waterBounce);

          vec3 H = normalize(V + actSunDir);
          float specPow = mix(34.0, 140.0, wet);
          float specStr = mix(0.03, 0.32, wet) * (1.0 - moss * 0.7);
          col += actSunCol * pow(max(dot(bn, H), 0.0), specPow) * specStr;

          vec3 viewDir = normalize(p - uCamPos);
          float fdSunDot = max(0.0, dot(viewDir, fdSunDir));
          float fdSunAng = length(viewDir - fdSunDir);
          vec3 fdMistCol = vec3(0.16, 0.24, 0.40) * 0.38 + vec3(0.82, 0.44, 0.16) * (0.38 + 0.90 * pow(fdSunDot, 5.0) + 1.65 * exp(-fdSunAng * 5.2)) * 0.68;
          float ctSunDot = max(0.0, dot(viewDir, ctSunDir));
          float ctSunAng = length(viewDir - ctSunDir);
          vec3 ctMistCol = mix(vec3(0.30, 0.36, 0.50), vec3(0.96, 0.68, 0.38) * (0.48 + 0.85 * pow(ctSunDot, 3.0) + 1.10 * exp(-ctSunAng * 4.2)), 0.55) * 0.78;
          vec3 calmHorizon = mix(mix(vec3(0.26, 0.56, 0.80), fdMistCol, uForestDrive), ctMistCol, uCoastalTrail);
          vec3 skyHorizon = mix(calmHorizon, vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
          float stormHaze = 1.0 - exp(-max(0.0, dist - 13.0) * (0.0046 + 0.0022 * uStorm));
          float lowMist = exp(-max(0.0, p.y) * 0.025) * uForestDrive;
          float calmHaze = clamp((1.0 - exp(-max(0.0, dist - 12.0) * (0.0012 + 0.0016 * lowMist))) * mix(0.70, 0.88, max(uForestDrive, uCoastalTrail)) + ss(520.0, 960.0, dist) * 0.96, 0.0, 1.0);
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
          vec3 fdSunDir = normalize(vec3(-0.4702, 0.0993, -0.8769));
          vec3 ctSunDir = normalize(vec3(-0.6200, 0.1450, 0.7711));
          vec3 actSunDir = normalize(mix(mix(CCD_SUN, fdSunDir, uForestDrive), ctSunDir, uCoastalTrail));
          vec3 actSunCol = mix(mix(CCD_SUNC, vec3(3.25, 1.58, 0.58), uForestDrive), vec3(2.75, 1.68, 0.85), uCoastalTrail);
          float ndl = max(dot(bn, actSunDir), 0.0);
          ndl = mix(ndl, max(dot(bn, actSunDir) * 0.62 + 0.38, 0.0), mm * 0.60);
          float skyHemi = bn.y * 0.5 + 0.5;
          vec3 skyAmb = mix(
            mix(vec3(0.055, 0.095, 0.10), vec3(0.25, 0.46, 0.70), skyHemi),
            mix(vec3(0.062, 0.052, 0.044), vec3(0.20, 0.28, 0.42), skyHemi),
            uForestDrive
          );
          skyAmb = mix(skyAmb, mix(vec3(0.095, 0.082, 0.080), vec3(0.28, 0.34, 0.48), skyHemi), uCoastalTrail);
          col = alb * (actSunCol * ndl * mix(0.68, 1.0, ao) + skyAmb * ao);
          vec3 H = normalize(V + actSunDir);
          col += actSunCol * pow(max(dot(bn, H), 0.0), mix(36.0, 130.0, wet)) * mix(0.035, 0.34, wet) * (1.0 - mm * 0.75);
          vec3 viewDir = normalize(p - uCamPos);
          float fdU = max(0.0, dot(viewDir, fdSunDir));
          float fdA = length(viewDir - fdSunDir);
          vec3 fdMistCol = vec3(0.16, 0.24, 0.40) * 0.38 + vec3(0.82, 0.44, 0.16) * (0.38 + 0.90 * pow(fdU, 5.0) + 1.65 * exp(-fdA * 5.2)) * 0.68;
          vec3 ctMistCol = mix(vec3(0.30, 0.36, 0.50), vec3(0.95, 0.68, 0.38), 0.48 + 0.42 * max(0.0, dot(viewDir, ctSunDir))) * 0.78;
          vec3 calmHorizon = mix(mix(vec3(0.26, 0.56, 0.80), fdMistCol, uForestDrive), ctMistCol, uCoastalTrail);
          vec3 skyHorizon = mix(calmHorizon, vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
          float stormHaze = 1.0 - exp(-max(0.0, dist - 13.0) * (0.0046 + 0.0022 * uStorm));
          float calmHaze = clamp((1.0 - exp(-max(0.0, dist - 14.0) * 0.0014)) * 0.76 + ss(520.0, 960.0, dist) * 0.96, 0.0, 1.0);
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
    // Strictly keep the entire navigable Creek Valley, Forest Highway, Coastal Trail, Red Bridge & West Tunnel Pass clear!
    if (z < -102.0 && z > -496.0) {
      const b = riverWaterBounds(z);
      if (x > b.minX - 6.0 && x < b.maxX + 10.0) return;
    }
    if (isInsideCoastalTrailZone(x, z, 38.0)) return;
    if (Math.abs(z + 154.0) < 12.0 && x > -2.0 && x < 48.0) return;
    const eRd = distToEastCoastRoad(x, z);
    if (eRd && eRd.d < 10.5) return;
    const wRd = distToWestPassRoad(x, z);
    if (wRd && wRd.d < 14.0) return;
    const sRd = distToSouthTurnRoad(x, z);
    if (sRd && sRd.d < 12.5) return;
    if (Math.hypot(x - WEST_TUNNEL_PORTAL.x, z - WEST_TUNNEL_PORTAL.z) < 28.0) return;
    const idx = archIdx !== undefined ? archIdx : (rng() * archetypes.length) | 0;
    buckets[idx].push({ x, y, z, sx, sy, sz, rx, ry, rz, rockType, mossBias, wetBias });
  };

  // A. Grounded Volcanic Cliff Buttresses flanking the Grand Headwaters Waterfall Amphitheater (z = -492..-514)!
  for (let i = 0; i < 95; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -493.5 - rng() * 19.0;
    const xDist = 9.5 + rng() * 24.0;
    const x = side * xDist;
    const h = okinawaHeight(x, z);
    if (h < 1.5 || h > 28.0) continue;
    const sc = 1.6 + rng() * 3.4;
    const sy = sc * (0.55 + rng() * 0.65);
    pushRock(
      x, h - sy * 0.28, z,
      sc * (0.85 + rng() * 0.55), sy, sc * (0.8 + rng() * 0.5),
      (rng() - 0.5) * 0.35, rng() * Math.PI * 2, (rng() - 0.5) * 0.35,
      rng() * 0.62, 0.72 + rng() * 0.35, 0.55 + rng() * 0.45
    );
  }

  // Hero waterfall cliff shoulders firmly rooted into terrain height (ZERO floating boulders!)
  const heroWaterfallRocks = [
    [-11.8, -495.5, 4.4, 3.6, 3.6, 0.12, 1.4, -0.08],
    [11.8, -495.2, 4.6, 3.8, 3.7, -0.12, 0.4, 0.08],
    [-14.5, -498.5, 4.6, 3.2, 3.8, 0.08, 1.9, 0.10],
    [14.5, -498.2, 4.6, 3.4, 3.8, -0.10, 0.6, -0.08],
    [-29.5, -151.5, 3.4, 2.8, 2.8, 0.10, 0.9, 0.08],
    [-19.2, -152.0, 3.0, 2.6, 2.6, -0.08, 2.1, -0.06],
  ];
  for (let i = 0; i < heroWaterfallRocks.length; i++) {
    const [x, z, sx, sy, sz, rx, ry, rz] = heroWaterfallRocks[i];
    const y = okinawaHeight(x, z) - sy * 0.25;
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
      x, h - sy * 0.28, z,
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
      x, h - sy * 0.30, z,
      sc * (0.85 + rng() * 0.55), sy, sc * (0.82 + rng() * 0.52),
      (rng() - 0.5) * 0.35, rng() * Math.PI * 2, (rng() - 0.5) * 0.35,
      rng(), h > 1.4 ? 0.58 + rng() * 0.38 : 0.22 + rng() * 0.30, h < 1.8 ? 0.85 : 0.15
    );
  }

  // C. Underwater Coral-Pebble Bay Approach Boulders (z = -84 .. -124, lining flanks cleanly outside curving creek mouth!)
  for (let i = 0; i < 240; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -84.0 - rng() * 40.0;
    const mouthX = creekCenterX(z);
    const laneClear = 8.2 + smoothstep(-122.0, -90.0, z) * 4.5;
    const x = mouthX + side * (laneClear + Math.pow(rng(), 1.35) * 28.0);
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

  // D. Grounded Mossy Riverbank Boulders lining BOTH gentle banks of the full 380m meandering forest creek (ZERO floating rocks!)
  for (let i = 0; i < 220; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -114.0 - rng() * 355.0;
    if (z < -422.0 && z > -472.0) continue; // Keep bridge arch approach crisp & unobstructed!
    const wb = riverWaterBounds(z);
    const x = side < 0 ? wb.minX - (2.4 + rng() * 8.0) : wb.maxX + (2.4 + rng() * 7.0);
    const h = okinawaHeight(x, z);
    if (h < -1.4 || h > 7.5 || isInsidePiscineFootprint(x, z, 2.8, 2.8)) continue;
    // Skip steep cliff edges so NO boulder ever hovers or overhangs off a bank!
    const slopeX = Math.abs(okinawaHeight(x + 1.6, z) - okinawaHeight(x - 1.6, z));
    const slopeZ = Math.abs(okinawaHeight(x, z + 1.6) - okinawaHeight(x, z - 1.6));
    if (slopeX > 1.75 || slopeZ > 1.75) continue;
    const sc = 0.85 + rng() * 1.9;
    const sy = sc * (0.42 + rng() * 0.44);
    pushRock(
      x, h - sy * 0.48, z,
      sc * (0.9 + rng() * 0.45), sy, sc * (0.85 + rng() * 0.45),
      (rng() - 0.5) * 0.25, rng() * Math.PI * 2, (rng() - 0.5) * 0.25,
      rng(), 0.70 + rng() * 0.32, h < 1.2 ? 0.8 : 0.25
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

          vec3 glassyTeal = mix(vec3(0.08, 0.34, 0.42), vec3(0.20, 0.24, 0.26), max(uForestDrive, uCoastalTrail)) * (0.75 + 0.52 * ndl);
          vec3 wfSun = mix(mix(CCD_SUNC, vec3(1.85, 1.12, 0.62), uForestDrive), vec3(1.75, 1.24, 0.78), uCoastalTrail);
          vec3 aeratedWhite = vec3(0.86, 0.94, 0.98) * wfSun * (0.58 + 0.42 * ndl);
          vec3 col = mix(glassyTeal, aeratedWhite, aero);
          col += wfSun * (sparkle * 0.38 + fres * 0.20);

          float dist = length(uCamPos - vWPos);
          col *= mix(1.0, 0.25 + uLightning * 0.45, uStorm);
          vec3 fdWfMist = vec3(0.72, 0.44, 0.22);
          vec3 ctWfMist = vec3(0.76, 0.56, 0.38);
          vec3 calmWfMist = mix(mix(vec3(0.46, 0.72, 0.88), fdWfMist, uForestDrive), ctWfMist, uCoastalTrail);
          vec3 wfMist = mix(calmWfMist, vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          float haze = 1.0 - exp(-dist * mix(0.0018, 0.0038, uStorm));
          col = mix(col, wfMist, haze * mix(0.45, 0.92, uStorm));

          fragColor = vec4(col, clamp(alpha, 0.0, 0.95));
        }
      `,
    });
    attachSharedUniforms(mat, sharedUniforms);
    return mat;
  };

  // Dual Waterfall System:
  // A. Dramatic Estuary Coastal Cliff Tributary Cascade at (x = -24, z = -150) — framed cleanly beside the wide open river entrance!
  // B. Colossal 26m Grand Headwaters Cascade Waterfall at (x = 0, z = -424) — breathtaking finale of the 316m navigable Forest River!
  const curtainSpecs = [
    // Estuary West-Cliff Tributary Waterfall (visible from Ocean Surface & Island Panorama, cleanly clear of boat channel!)
    { xCenter: -24.2, zTop: -151.0, yTop: 15.6, yBot: 6.2, topWidth: 5.2, botWidth: 6.8, forwardThrow: 3.4, curveBow: 0.72, seed: 0.13, speed: 1.0, op: 0.94 },
    { xCenter: -24.0, zTop: -148.0, yTop: 7.8, yBot: -0.45, topWidth: 6.2, botWidth: 8.6, forwardThrow: 3.8, curveBow: 0.85, seed: 1.71, speed: 1.15, op: 0.95 },
    // Grand Headwaters Cascade Waterfall at north end of the Alpine Mirror Lake (z = -494!)
    { xCenter: 0.0, zTop: -496.0, yTop: 24.4, yBot: 10.6, topWidth: 9.2, botWidth: 12.2, forwardThrow: 4.4, curveBow: 0.95, seed: 2.35, speed: 1.02, op: 0.96 },
    { xCenter: -0.2, zTop: -492.2, yTop: 11.8, yBot: -0.5, topWidth: 11.8, botWidth: 15.6, forwardThrow: 4.8, curveBow: 1.15, seed: 3.89, speed: 1.18, op: 0.97 },
    { xCenter: 7.4, zTop: -494.2, yTop: 18.8, yBot: -0.4, topWidth: 2.2, botWidth: 3.6, forwardThrow: 3.8, curveBow: 0.45, seed: 5.23, speed: 0.94, op: 0.86 },
    { xCenter: -7.4, zTop: -494.4, yTop: 18.2, yBot: -0.4, topWidth: 2.2, botWidth: 3.6, forwardThrow: 3.8, curveBow: 0.45, seed: 7.11, speed: 0.90, op: 0.84 },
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
      // Cover full navigable Forest River Canyon & Headwaters Turning Basin (-500..-100) + endless curved shoreline!
      const zMinRow = Math.min(cZ - 32.0, -500.0 + smoothstep(42.0, 96.0, Math.abs(x)) * (cZ - 32.0 + 500.0));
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

        // A. Dual Waterfall Plunge Boils (Estuary West-Wall Cascade + Grand Headwaters Cascade!)
        vec2 dp1 = (p - vec2(-24.0, -144.2)) * vec2(0.14, 0.20);
        vec2 dp2 = (p - vec2(0.0, -417.0)) * vec2(0.085, 0.12);
        float er = min(length(dp1), length(dp2));
        float churn1 = texture(uCcdNoise, p * 0.14 + vec2(0.0, -t * 0.55)).b;
        float churn2 = texture(uCcdNoise, p * 0.34 + vec2(t * 0.22, -t * 0.85)).a;
        float boil = exp(-er * er * 1.35) * (0.48 + 0.95 * churn1) * (0.55 + 0.65 * churn2);
        float foamBreak = ss(0.26, 0.76, churn1 * 0.62 + churn2 * 0.68);
        float ring = pow(0.5 + 0.5 * sin(er * 11.5 - t * 5.8 + churn1 * 5.2 + churn2 * 2.5), 2.5)
          * ss(0.45, 1.0, er) * exp(-max(er - 0.8, 0.0) * 1.65) * foamBreak;

        // Subtle frothy downstream drift near estuary cascade
        float tailZ = ss(-146.0, -141.0, p.y) * (1.0 - ss(-134.0, -118.0, p.y));
        float tailX = exp(-pow((p.x + 24.0) * 0.16, 2.0));
        float trailN = texture(uCcdNoise, p * vec2(0.16, 0.09) + vec2(0.0, -t * 0.38)).b
          * texture(uCcdNoise, p * 0.42 + vec2(t * 0.08, -t * 0.62)).a;
        float trail = tailZ * tailX * ss(0.16, 0.56, trailN) * 0.52;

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

        // Split particles cleanly between Estuary Tributary Cascade (45%) and Grand Headwaters Waterfall (55%)
        float isHead = step(0.45, h1(s.w * 7.3 + s.x * 13.7));
        float wfBaseX = mix(-24.0, 0.0, isHead);
        float wfBaseZ = mix(-144.6, -488.5, isHead);
        float wfSpread = mix(1.0, 1.65, isHead);

        if (isMist > 0.5) {
          float onLedge = step(0.70, u);
          float T = 3.2 + 2.8 * v;
          float age = fract(t / T + s.x) * T;
          float f = age / T;
          float lat = (s.y - 0.5) * (onLedge > 0.5 ? 9.0 : 12.0) * wfSpread;
          float z0 = wfBaseZ - (onLedge > 0.5 ? 3.2 : 0.0);
          float y0 = onLedge > 0.5 ? mix(7.2, 12.0, isHead) : 0.25;
          p = vec3(
            wfBaseX + lat * (0.72 + 0.55 * f) + sin(t * 0.8 + s.w * 20.0 + f * 3.0) * 1.15,
            y0 + f * (onLedge > 0.5 ? 4.8 : 9.4) * (0.55 + 0.7 * w),
            z0 + f * (6.0 + 7.5 * v) + cos(t * 0.65 + s.y * 16.0) * 0.75
          );
          sizeM = (1.5 + 2.5 * s.w) * (0.55 + 0.85 * f) * mix(1.0, 1.35, isHead);
          al = 0.085 * smoothstep(0.0, 0.18, f) * (1.0 - smoothstep(0.42, 1.0, f));
        } else {
          float onLedge = step(0.66, u);
          float T = 1.15 + 1.1 * v;
          float age = fract(t / T + s.x) * T;
          float f = age / T;
          float ang = (s.y - 0.5) * 2.4;
          float lat = (w - 0.5) * (onLedge > 0.5 ? 8.2 : 11.2) * wfSpread;
          float y0 = onLedge > 0.5 ? mix(7.4, 12.2, isHead) : 0.2;
          float z0 = wfBaseZ - (onLedge > 0.5 ? 3.0 : 0.0);
          float vy0 = (onLedge > 0.5 ? 2.8 : 5.6) * (0.45 + 0.85 * s.w);
          float vz0 = (3.0 + 5.2 * v);
          float vx0 = sin(ang) * (1.6 + 2.6 * u);
          p = vec3(
            wfBaseX + lat + vx0 * age,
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
    // Keep the inland Forest River, Forest Drive Highway & West Coastal Trail clean for bespoke conifers,
    // while letting lush tropical emerald canopy blanket the ENTIRE filled olive-green coastal headland (z >= -205)!
    if (z < -202.0 && z > -530.0 && x > -255.0 && x < forestRoadX(z) + 52.0) continue;
    if (z < -108.0 && z >= -202.0 && Math.abs(x - creekCenterX(z)) < creekHalfWidth(z) + 2.6) continue;
    if (z < -152.0 && Math.abs(x - forestRoadX(z)) < 7.5) continue;
    if (isInsideCoastalTrailZone(x, z, 20.0)) continue;
    const eRd = distToEastCoastRoad(x, z);
    if (eRd && eRd.d < 6.0) continue;
    const wRd = distToWestPassRoad(x, z);
    if (wRd && wRd.d < 6.8) continue;
    const sRd = distToSouthTurnRoad(x, z);
    if (sRd && sRd.d < 8.5) continue;
    {
      const tx = x - WEST_TUNNEL_PORTAL.x, tz = z - WEST_TUNNEL_PORTAL.z;
      const tIn = -(tx * WEST_TUNNEL_PORTAL.dirX + tz * WEST_TUNNEL_PORTAL.dirZ);
      const tLat = Math.abs(tx * WEST_TUNNEL_PORTAL.dirZ - tz * WEST_TUNNEL_PORTAL.dirX);
      if (tIn > -6.0 && tIn < 42.0 && tLat < 13.0) continue;
    }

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
    if (h < 3.8 || isInsidePiscineFootprint(x, z, 3.0, 3.0) || isInsideCoastalTrailZone(x, z, 22.0)) continue;
    if (z < -202.0 && z > -530.0 && x > -255.0 && x < forestRoadX(z) + 48.0) continue;
    const wRd2 = distToWestPassRoad(x, z);
    if (wRd2 && wRd2.d < 6.8) continue;
    {
      const tx = x - WEST_TUNNEL_PORTAL.x, tz = z - WEST_TUNNEL_PORTAL.z;
      const tIn = -(tx * WEST_TUNNEL_PORTAL.dirX + tz * WEST_TUNNEL_PORTAL.dirZ);
      const tLat = Math.abs(tx * WEST_TUNNEL_PORTAL.dirZ - tz * WEST_TUNNEL_PORTAL.dirX);
      if (tIn > -6.0 && tIn < 42.0 && tLat < 13.0) continue;
    }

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
        vec3 fdSunDir = normalize(vec3(-0.4702, 0.0993, -0.8769));
        vec3 ctSunDir = normalize(vec3(-0.6200, 0.1450, 0.7711));
        vec3 actSun = normalize(mix(mix(CCD_SUN, fdSunDir, uForestDrive), ctSunDir, uCoastalTrail));
        vec3 actSunC = mix(mix(CCD_SUNC, vec3(2.85, 1.42, 0.56), uForestDrive), vec3(2.45, 1.52, 0.78), uCoastalTrail);
        float front = max(dot(n, actSun) * 0.62 + 0.38, 0.0);
        float back = max(dot(-V, actSun) * 0.5 + 0.5, 0.0);
        vec3 skyAmb = mix(vec3(0.024, 0.062, 0.042), vec3(0.14, 0.30, 0.46), n.y * 0.5 + 0.5);
        skyAmb = mix(skyAmb, mix(vec3(0.055, 0.048, 0.040), vec3(0.22, 0.26, 0.38), n.y * 0.5 + 0.5), max(uForestDrive, uCoastalTrail));

        vec3 col = alb * (actSunC * front * mix(0.48, 1.0, ao) + skyAmb * ao * 1.05);
        col += alb * vec3(1.35, 1.55, 0.42) * actSunC * back * back * 0.22 * ao;
        col += actSunC * pow(max(dot(n, normalize(V + actSun)), 0.0), 32.0) * 0.028 * ao;

        float dist = length(uCamPos - vWPos);
        vec3 viewDir = normalize(vWPos - uCamPos);
        vec3 fdMistCol = vec3(0.68, 0.42, 0.20);
        vec3 ctMistCol = vec3(0.72, 0.54, 0.38);
        vec3 calmHorizon = mix(mix(vec3(0.26, 0.56, 0.80), fdMistCol, uForestDrive), ctMistCol, uCoastalTrail);
        vec3 skyHorizon = mix(calmHorizon, vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
        col *= mix(1.0, 0.22 + uLightning * 0.42, uStorm);
        float stormHaze = 1.0 - exp(-max(0.0, dist - 13.0) * (0.0046 + 0.0022 * uStorm));
        float calmHaze = clamp((1.0 - exp(-max(0.0, dist - 14.0) * 0.0014)) * 0.74 + ss(520.0, 960.0, dist) * 0.96, 0.0, 1.0);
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
    // Allow free camera flight straight into the Northern Bridge Tunnel bore AND West Mountain Tunnel Exit bore!
    if (pos.x < -21.0 && pos.x > -59.5 && Math.abs(pos.z + 450.0) < 4.4 && pos.y > 9.5 && pos.y < 18.2) {
      const deckMin = forestRoadY(-450.0) + 1.1;
      if (pos.y < deckMin) pos.y = deckMin;
      return;
    }
    const wdx = pos.x - WEST_TUNNEL_PORTAL.x;
    const wdz = pos.z - WEST_TUNNEL_PORTAL.z;
    const wIn = -(wdx * WEST_TUNNEL_PORTAL.dirX + wdz * WEST_TUNNEL_PORTAL.dirZ);
    const wLat = Math.abs(wdx * WEST_TUNNEL_PORTAL.dirZ - wdz * WEST_TUNNEL_PORTAL.dirX);
    if (wIn > -1.0 && wIn < 34.0 && wLat < 4.2 && pos.y > 13.0 && pos.y < 21.5) {
      if (pos.y < WEST_TUNNEL_PORTAL.y + 1.1) pos.y = WEST_TUNNEL_PORTAL.y + 1.1;
      return;
    }
    const wingAdvance = smoothstep(210.0, 680.0, Math.abs(pos.x)) * 125.0;
    if (pos.z > -70.0 + wingAdvance) return;
    const h = okinawaHeight(pos.x, pos.z);
    if (h > -44.0) {
      const floorCl = pos.z < -114.0 && Math.abs(pos.x) < 28.0 ? Math.min(clearance, 0.72) : clearance;
      if (pos.y < h + floorCl) {
        pos.y = h + floorCl;
      }
    }
    if (pos.z < -484.0 && Math.abs(pos.x) < 32.0 && pos.y < 26.0) {
      pos.z = -484.0;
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
