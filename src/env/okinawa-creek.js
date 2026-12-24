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

// ============================================================================
// Elevated Alpine Headwaters Lake (y = 25.45m), Saint-Ormes Lakeside Village & Rapids
// ============================================================================
export const ALPINE_LAKE_Y = 25.45;
export const VILLAGE_ORIGIN = { x: 100.0, y: 26.35, z: -576.0 };

export function isInsideAlpineVillage(x, z, padX = 0.0, padZ = 0.0) {
  return (
    x >= 75.0 - padX &&
    x <= 129.0 + padX &&
    z >= -606.0 - padZ &&
    z <= -546.0 + padZ
  );
}

// ============================================================================
// Abandoned Overgrown Medieval Carriage Road (廢棄馬車路・荒煙蔓草)
// Connects Northern Bridge R=16m Highway Outer Shoulder (18.8, 10.92, -451.2)
// up through the forested hillside & alpine lakeside cove straight into
// Saint-Ormes Village South Entrance Lane (89.6, 26.35, -557.5)!
// ============================================================================
export const CARRIAGE_ROAD_CTRL = [
  [18.6, 10.94, -450.8], // u=0.00: Flush into R=16m asphalt highway outer shoulder
  [23.8, 12.60, -461.2], // u=0.10: Sweeps off highway onto mossy wooded slope
  [30.0, 15.65, -474.0], // u=0.20: Climbs gently past plunge cliff rim
  [36.2, 19.55, -488.2], // u=0.30: Bends along conifer ridge above waterfall
  [42.8, 23.85, -502.5], // u=0.40: Mossy sunken hollow-way rising onto plateau
  [50.8, 26.65, -516.5], // u=0.50: Crests dry (+1.20m above lake!) onto Alpine Lake rim
  [60.2, 26.95, -530.5], // u=0.60: Dry lakeside bluff overlook (abandoned horse cart bend!)
  [70.4, 26.85, -540.5], // u=0.70: Curves East (+X) around rocky south lakeside cape
  [80.2, 26.55, -544.5], // u=0.80: Runs along southern stone wall of Saint-Ormes
  [89.4, 26.35, -547.0], // u=0.90: Enters twin moss-draped Village South Gate Pillars
  [89.6, 26.35, -558.5], // u=1.00: Merges seamlessly into Saint-Ormes Market Lane!
];

function catmull1D(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    2.0 * p1 +
    (-p0 + p2) * t +
    (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * t2 +
    (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * t3
  );
}

export function carriageRoadPos(u) {
  const n = CARRIAGE_ROAD_CTRL.length - 1;
  const f = clamp(u, 0.0, 1.0) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const t = f - i;
  const p0 = CARRIAGE_ROAD_CTRL[Math.max(0, i - 1)];
  const p1 = CARRIAGE_ROAD_CTRL[i];
  const p2 = CARRIAGE_ROAD_CTRL[Math.min(n, i + 1)];
  const p3 = CARRIAGE_ROAD_CTRL[Math.min(n, i + 2)];
  return {
    x: catmull1D(p0[0], p1[0], p2[0], p3[0], t),
    y: catmull1D(p0[1], p1[1], p2[1], p3[1], t),
    z: catmull1D(p0[2], p1[2], p2[2], p3[2], t),
  };
}

export function carriageRoadFrame(u) {
  const du = 0.004;
  const p = carriageRoadPos(u);
  const p0 = carriageRoadPos(Math.max(0.0, u - du));
  const p1 = carriageRoadPos(Math.min(1.0, u + du));
  const tx = p1.x - p0.x;
  const ty = p1.y - p0.y;
  const tz = p1.z - p0.z;
  const tLen = Math.hypot(tx, ty, tz) || 1.0;
  const hLen = Math.hypot(tx, tz) || 1.0;
  // Horizontal right vector: cross(tanXZ, up(0,1,0)) = (-tz, 0, tx) / hLen
  return {
    x: p.x,
    y: p.y,
    z: p.z,
    tanX: tx / tLen,
    tanY: ty / tLen,
    tanZ: tz / tLen,
    rightX: -tz / hLen,
    rightZ: tx / hLen,
  };
}

// Pre-sampled dense polyline for ultra-fast O(1)-bbox closest-point queries during heightfield & forest generation
const CARRIAGE_ROAD_SAMPLES = [];
for (let i = 0; i <= 56; i++) {
  const u = i / 56;
  const p = carriageRoadPos(u);
  CARRIAGE_ROAD_SAMPLES.push({ u, x: p.x, y: p.y, z: p.z });
}

export function distToCarriageRoad(x, z) {
  if (x < 4.0 || x > 106.0 || z > -438.0 || z < -572.0) return null;
  let bestD2 = 1e9;
  let best = null;
  for (let i = 0; i < CARRIAGE_ROAD_SAMPLES.length - 1; i++) {
    const a = CARRIAGE_ROAD_SAMPLES[i];
    const b = CARRIAGE_ROAD_SAMPLES[i + 1];
    const abx = b.x - a.x;
    const abz = b.z - a.z;
    const ab2 = abx * abx + abz * abz || 1e-6;
    const t = clamp(((x - a.x) * abx + (z - a.z) * abz) / ab2, 0.0, 1.0);
    const px = a.x + abx * t;
    const pz = a.z + abz * t;
    const d2 = (x - px) * (x - px) + (z - pz) * (z - pz);
    if (d2 < bestD2) {
      bestD2 = d2;
      best = {
        d: Math.sqrt(d2),
        u: a.u + (b.u - a.u) * t,
        p: { x: px, y: a.y + (b.y - a.y) * t, z: pz },
      };
    }
  }
  return best;
}

export function isOnCarriageRoad(x, z, pad = 4.2) {
  const c = distToCarriageRoad(x, z);
  return Boolean(c && c.d < pad);
}

export function rapidsCenterX(z) {
  // Natural meandering S-curve draining from the Alpine Lake outlet (z=-528) straight into the Grand Waterfall brink (x=0, z=-496)
  const t = clamp((-z - 496.0) / 32.0, 0.0, 1.0);
  return Math.sin(t * Math.PI * 1.12) * 2.8 - Math.sin(t * Math.PI) * 0.85;
}

export function rapidsHalfWidth(z) {
  // Funnels naturally from wide 12.2m alpine lake throat (z=-528) -> turbulent rocky gorge -> 5.0m waterfall brink (z=-496)
  const t = clamp((-z - 496.0) / 32.0, 0.0, 1.0);
  return 5.0 + t * 2.1 + t * t * 5.2;
}

export function rapidsSurfaceY(z) {
  // Seamless hydraulic elevation profile:
  //  - z <= -526: flat mirror Alpine Lake surface (25.45m)
  //  - z ∈ [-526, -496]: 3 stepped basalt hydraulic cascade drops down the 30m chute -> 24.50m at brink
  //  - z ∈ [-496, -494.1]: parabolic acceleration crest rolling straight INTO the Grand Waterfall upper curtain (yTop=24.55m)!
  if (z <= -526.0) return ALPINE_LAKE_Y;
  if (z <= -496.0) {
    const t = clamp((z + 526.0) / 30.0, 0.0, 1.0);
    const drop1 = smoothstep(0.12, 0.32, t) * 0.30;
    const drop2 = smoothstep(0.44, 0.65, t) * 0.33;
    const drop3 = smoothstep(0.75, 0.96, t) * 0.32;
    return ALPINE_LAKE_Y - drop1 - drop2 - drop3;
  }
  const lip = clamp((z + 496.0) / 1.9, 0.0, 1.0);
  return 24.50 - lip * lip * 1.85;
}

// Organic elliptical metric for the Elevated Alpine Headwaters Lake basin (<1.0 = water, 1.0 = shoreline, 1.0..1.7 = wooded alpine rim)
export function alpineLakeMetric(x, z) {
  const dx = (x + 12.0) / 96.0;
  const dz = (z + 580.0) / 56.0;
  const rRaw = Math.hypot(dx, dz);
  const coveMod = (fbm2(x * 0.022 + 3.1, z * 0.022 - 1.7, 3) - 0.5) * 0.30;
  // Pull southern cove tongue gently toward the rapids throat at (x=1, z=-526)
  const throatPull = 0.24 * Math.exp(-Math.pow((x - 1.5) / 22.0, 2.0) - Math.pow((z + 530.0) / 18.0, 2.0));
  return Math.max(0.0, rRaw + coveMod - throatPull);
}

/**
 * Unified local water surface elevation at (x, z):
 *  - Returns ALPINE_LAKE_Y (25.45m) over the Elevated Alpine Headwaters Lake basin
 *  - Returns inflowSurfaceY(z) (25.45..28.9m) over the NW Glacial Meltwater Inflow River
 *  - Returns rapidsSurfaceY(z) (24.5..25.45m) over the Whitewater Rapids Spillway
 *  - Returns oceanWaveY (~0.0m) everywhere else (Ocean, Reef Bay & Lower Creek)
 */
export function getLocalWaterSurfaceY(x, z, oceanWaveY = 0.0) {
  if (z <= -495.0 && z >= -1068.0) {
    if (z <= -518.0 && z >= -654.0 && x >= -150.0 && x <= 100.0 && alpineLakeMetric(x, z) < 1.06) {
      return ALPINE_LAKE_Y;
    }
    if (z <= -594.0 && z >= -1068.0) {
      const iHw = inflowHalfWidth(z);
      if (Math.abs(x - inflowCenterX(z)) < iHw + 2.5) {
        return inflowSurfaceY(z);
      }
    }
    if (z <= -495.5 && z >= -527.0) {
      const rHw = rapidsHalfWidth(z);
      if (Math.abs(x - rapidsCenterX(z)) < rHw + 1.4) {
        return rapidsSurfaceY(z);
      }
    }
  }
  return oceanWaveY;
}

// 12 natural varied-size wet granite rapids boulders & submerged cascade clusters (irregular organic placement — NEVER a uniform ladder!):
// Placed BOTH as real fractured 3D boulders AND passed into uRapidsRocks[12] for physical bow-wave foam & V-wakes!
export const RAPIDS_BOULDERS = [
  // Lake throat rocky clusters (wide intake on left & right bends)
  { z: -524.2, xOff: -4.8, r: 2.15, hOff: 0.72 },
  { z: -522.4, xOff: -3.2, r: 1.25, hOff: 0.34 },
  { z: -521.0, xOff: +4.4, r: 1.95, hOff: 0.64 },
  // Upper cascade drop #1: asymmetric boulder shelf on east bend + low wet river rib
  { z: -516.8, xOff: +2.6, r: 1.85, hOff: 0.62 },
  { z: -515.6, xOff: +4.1, r: 1.32, hOff: 0.42 },
  { z: -513.2, xOff: -3.6, r: 1.65, hOff: 0.54 },
  // Mid whitewater gorge drop #2: dramatic central splitter boulder + flanking eddy rock
  { z: -508.8, xOff: -0.9, r: 1.72, hOff: 0.56 },
  { z: -507.2, xOff: -2.9, r: 1.18, hOff: 0.32 },
  { z: -504.4, xOff: +3.1, r: 1.82, hOff: 0.60 },
  // Lower roaring chute & waterfall brink rocky shoulder splitters
  { z: -500.6, xOff: -2.8, r: 1.68, hOff: 0.54 },
  { z: -498.4, xOff: +2.4, r: 1.48, hOff: 0.46 },
  { z: -496.8, xOff: -0.6, r: 1.05, hOff: 0.28 },
];

// ============================================================================
// NW Glacial Meltwater Inflow River (z = -1068 -> -596) feeding the Elevated Alpine Lake
// Sweeps in a dramatic S-curve straight into the -28.0° golden sunset mountain pass behind overlapping
// forested canyon spurs, narrowing gracefully from 27m delta -> 2.2m silver-gold ribbon dissolving into valley mist!
// ============================================================================
export function inflowCenterX(z) {
  const t = clamp((-z - 596.0) / 472.0, 0.0, 1.0); // 0 at NW Alpine Lake delta -> 1 deep inside -28.0° sunset pass!
  // Smoothly curves from Alpine Lake delta (-56, -596) straight into the exact -28.0° mountain pass (-376, -1068)!
  const passAxis = -56.0 - Math.pow(t, 0.94) * 320.0;
  // Dramatic natural canyon S-bend so river winds behind overlapping forested canyon ridges!
  const meander = Math.sin(t * Math.PI * 2.45) * 34.0 * (1.0 - 0.52 * t);
  return passAxis + meander;
}

export function inflowHalfWidth(z) {
  const t = clamp((-z - 596.0) / 472.0, 0.0, 1.0);
  // Broad 27.5m half-width alluvial delta -> 11m mid-canyon -> narrows to a crisp 2.2m gleaming distant thread!
  const deltaFlare = (1.0 - smoothstep(0.0, 0.14, t)) * 12.0;
  const canyonBreath = Math.sin(t * Math.PI * 3.1) * 1.6 * (1.0 - 0.72 * t);
  return lerp(15.5, 2.2, Math.pow(t, 0.76)) + deltaFlare + canyonBreath;
}

export function inflowSurfaceY(z) {
  if (z >= -608.0) return ALPINE_LAKE_Y;
  const t = clamp((-z - 608.0) / 460.0, 0.0, 1.0);
  // Gentle authentic glacial valley elevation climb (25.45m -> 35.8m inside the misty sunset pass)
  const riffle1 = smoothstep(0.08, 0.18, t) * 0.42;
  const riffle2 = smoothstep(0.32, 0.44, t) * 0.52;
  const riffle3 = smoothstep(0.62, 0.74, t) * 0.62;
  return ALPINE_LAKE_Y + Math.pow(t, 1.15) * 8.80 + riffle1 + riffle2 + riffle3;
}

// 14 organic bend-clustered wet glacial riffle boulders synced 1:1 with uInflowRocks[14] (NEVER bowling-alley dots!)
export const INFLOW_BOULDERS = [
  // Cluster 1: NW Delta gravel bar on west bend
  { z: -619.0, xOff: -12.4, r: 2.4, hOff: 0.62 },
  { z: -623.5, xOff: -9.8, r: 1.7, hOff: 0.44 },
  { z: -630.0, xOff: +11.6, r: 2.2, hOff: 0.56 },
  // Cluster 2: First bend riffle shelf (hugging outer east bank + companion boulder)
  { z: -654.0, xOff: +10.2, r: 2.5, hOff: 0.68 },
  { z: -658.5, xOff: +7.4, r: 1.6, hOff: 0.40 },
  { z: -667.0, xOff: -9.2, r: 2.1, hOff: 0.54 },
  // Cluster 3: Mid-canyon cobble bar on west curve
  { z: -702.0, xOff: -8.6, r: 2.3, hOff: 0.62 },
  { z: -706.5, xOff: -6.2, r: 1.5, hOff: 0.38 },
  { z: -722.0, xOff: +7.8, r: 2.2, hOff: 0.58 },
  // Cluster 4: Far-bend rocky shoal tucked along inner curve
  { z: -764.0, xOff: +6.4, r: 2.1, hOff: 0.55 },
  { z: -770.0, xOff: +4.6, r: 1.4, hOff: 0.36 },
  { z: -808.0, xOff: -5.4, r: 1.9, hOff: 0.48 },
  { z: -846.0, xOff: +4.2, r: 1.7, hOff: 0.44 },
  { z: -886.0, xOff: -3.2, r: 1.5, hOff: 0.38 },
];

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

  // Sculpt stepped dark mossy basalt cliff behind Grand Headwaters Waterfall (z = -488 .. -504)
  // seamlessly rising into the Elevated Alpine Headwaters Lake Basin (y = 25.45m, z ∈ [-645, -522])
  // with a carved 30m stepped rocky Whitewater Rapids Gorge draining straight over the waterfall brink!
  const cliffZoneZ = smoothstep(-488.0, -496.0, z) * (1.0 - smoothstep(-504.0, -516.0, z));
  const cliffZoneX = 1.0 - smoothstep(18.0, 56.0, Math.abs(x));
  if (cliffZoneZ * cliffZoneX > 0.001) {
    const step1 = smoothstep(-490.0, -493.8, z) * 12.8;
    const step2 = smoothstep(-494.5, -498.5, z) * 16.2;
    const cliffY = -1.8 + step1 + step2 + (detailN - 0.5) * 1.3;
    y = lerp(y, Math.max(y, cliffY), cliffZoneZ * cliffZoneX);
  }

  // Elevated Alpine Headwaters Plateau, Glacial Caldera Lake & Extended 464m NW Glacial Canyon River
  // Extends seamlessly all the way into the -28.2° sunset glacier mountain pass (z = -496 -> -1120) with interlocking pine canyon spurs!
  if (z < -495.5) {
    const inCx = inflowCenterX(z);
    const inHw = inflowHalfWidth(z);
    const inDx = x - inCx;
    const inAdx = Math.abs(inDx);
    const inflowCorridor =
      smoothstep(-588.0, -618.0, z) * (1.0 - smoothstep(inHw + 95.0, inHw + 175.0, inAdx));

    const platZ = smoothstep(-495.5, -504.0, z);
    const platX = 1.0 - smoothstep(235.0, 440.0, Math.abs(x + 36.0));
    const platW = Math.max(platZ * platX, inflowCorridor);
    if (platW > 0.001) {
      const m = alpineLakeMetric(x, z);
      // Inside m < 1.0: smooth turquoise-to-emerald glacial lakebed (25.45m shore -> 17.4m deep basin)
      // Outside m >= 1.0: continuous rolling mossy pine-forested alpine plateau & rising glacier foothills!
      const lakeDepthFactor = Math.pow(clamp(1.0 - m, 0.0, 1.0), 0.72);
      const bedY = ALPINE_LAKE_Y - 0.15 - lakeDepthFactor * 7.8 + (detailN - 0.5) * 0.45;
      const westSunsetDip = 1.0 - smoothstep(-85.0, -165.0, x) * 0.22;
      const farFoothillRise = smoothstep(-655.0, -980.0, z) * (14.0 + macroN * 24.0 + ridgeN * 16.0);
      const rimRise = smoothstep(0.96, 1.38, m) * (2.6 + macroN * 3.4 + ridgeN * 1.8) * westSunsetDip;
      const rimY = ALPINE_LAKE_Y + 1.05 + Math.min(6.2, rimRise) + farFoothillRise + (detailN - 0.5) * 0.9;
      const shoreBlend = smoothstep(0.94, 1.05, m);
      let alpineY = lerp(bedY, rimY, shoreBlend);

      // Carve the 464m Winding NW Glacial Canyon River & Dramatic Interlocking Pine-Forested Valley Spurs (z = -1080 -> -592)!
      if (z < -592.0 && z > -1090.0 && inAdx < inHw + 165.0) {
        const surfY = inflowSurfaceY(z);
        const depthT = clamp((-z - 600.0) / 460.0, 0.0, 1.0);
        const valleyZ = smoothstep(-592.0, -616.0, z) * (1.0 - smoothstep(-1062.0, -1088.0, z));
        // Subtle mid-channel braided cobble gravel shoals where meltwater shimmers turquoise
        const shoal = smoothstep(0.56, 0.88, fbm2(x * 0.045 + 1.9, z * 0.032 - 4.2, 3)) * 0.85;
        const riverBedY = surfY - 2.35 + shoal + (detailN - 0.5) * 0.36;

        // Alternating overlapping canyon valley spurs on West (-inDx) & East (+inDx) banks so each river bend tucks behind a forested ridge!
        const spurWave = inDx < 0
          ? (0.55 + 0.45 * Math.sin(depthT * Math.PI * 3.2 + 0.5))
          : (0.55 + 0.45 * Math.sin(depthT * Math.PI * 3.2 + 3.64));
        const nearBank = smoothstep(inHw * 0.86, inHw + 18.0, inAdx) * (3.2 + macroN * 2.8 + ridgeN * 1.6);
        // Sculpted forested canyon walls rising steadily (+8m near lake -> +28m on low-framing pine spurs),
        // keeping BOTH the central sunset sightline AND the towering craggy western snow-capped glacier peaks 100% unobstructed!
        const wallHeight = lerp(8.0, 28.0, smoothstep(0.08, 0.90, depthT)) * spurWave;
        const canyonWall = smoothstep(inHw + 10.0, inHw + 68.0, inAdx) * wallHeight * (0.68 + 0.48 * macroN + 0.32 * ridgeN);
        const valleyBankY = surfY + 0.65 + nearBank + canyonWall + (detailN - 0.5) * 1.1;

        const inChan = 1.0 - smoothstep(inHw * 0.72, inHw + 4.2, inAdx);
        const inflowTargetY = lerp(valleyBankY, riverBedY, inChan * inChan * (3.0 - 2.0 * inChan));
        const valMask = valleyZ * (1.0 - smoothstep(inHw + 90.0, inHw + 162.0, inAdx));
        alpineY = lerp(alpineY, inflowTargetY, valMask * valMask * (3.0 - 2.0 * valMask));
      }

      // Sculpt flat stone lakeside terrace for the deep-mountain Saint-Ormes Village (A Village Forgotten)
      // on the East shore of the Elevated Alpine Lake (x ∈ [77, 127], z ∈ [-604, -548], y = 26.35m)!
      if (x > 68.0 && x < 142.0 && z > -616.0 && z < -536.0) {
        const vx = smoothstep(73.5, 78.5, x) * (1.0 - smoothstep(125.0, 136.0, x));
        const vz = smoothstep(-612.0, -603.0, z) * (1.0 - smoothstep(-549.0, -540.0, z));
        const vw = vx * vz;
        if (vw > 0.001) {
          const vS = vw * vw * (3.0 - 2.0 * vw);
          // Slight gentle tier rise (+0.45m) under the Gothic Cathedral on the upper eastern flank
          const churchRise = smoothstep(95.0, 106.0, x) * 0.45;
          const vTarget = VILLAGE_ORIGIN.y + churchRise;
          alpineY = lerp(alpineY, vTarget, vS);
        }
      }

      const pS = platW * platW * (3.0 - 2.0 * platW);
      y = lerp(y, alpineY, pS);
    }
  }

  // Carve the deep, rugged stepped rocky Whitewater Rapids Spillway Gorge (z = -536 .. -494.5)
  // connecting the Elevated Alpine Headwaters Lake (y=25.45m) directly over the Grand Waterfall lip (y=24.5m)!
  if (z < -493.8 && z > -540.0 && Math.abs(x) < 28.0) {
    const rCx = rapidsCenterX(z);
    const rHw = rapidsHalfWidth(z);
    const rAdx = Math.abs(x - rCx);
    const chuteZ = smoothstep(-493.8, -495.8, z) * (1.0 - smoothstep(-530.0, -539.0, z));
    // Deep carved rocky riverbed inside the rapids channel (1.1..1.45m below rapidsSurfaceY!)
    const bedMask = (1.0 - smoothstep(rHw * 0.72, rHw + 2.4, rAdx)) * chuteZ;
    if (bedMask > 0.001) {
      const bS = bedMask * bedMask * (3.0 - 2.0 * bedMask);
      const targetBedY = rapidsSurfaceY(z) - 1.32 + (detailN - 0.5) * 0.36;
      y = lerp(y, Math.min(y, targetBedY), bS * 0.99);
    }
    // Sculpt rugged dark mossy basalt canyon shoulders framing both sides of the whitewater gorge
    const wallBand = smoothstep(rHw + 0.4, rHw + 3.2, rAdx) * (1.0 - smoothstep(rHw + 6.5, rHw + 13.5, rAdx)) * chuteZ;
    if (wallBand > 0.001) {
      const wallY = Math.min(30.8, rapidsSurfaceY(z) + 2.4 + macroN * 2.2 + (detailN - 0.5) * 1.1);
      y = lerp(y, Math.max(y, wallY), wallBand * 0.85);
    }
  }

  // Grade smooth sunken hollow-way / terraced shelf for the Abandoned Overgrown Carriage Road
  // connecting the North Bridge R=16m Highway Turn (18.6, 10.94, -450.8) -> Saint-Ormes Village South Gate (89.6, 26.35, -558.5)!
  if (x > 6.0 && x < 104.0 && z < -442.0 && z > -568.0) {
    const cr = distToCarriageRoad(x, z);
    if (cr && cr.d < 12.8) {
      const endFade = smoothstep(0.0, 0.048, cr.u) * (1.0 - smoothstep(0.89, 0.98, cr.u));
      if (endFade > 0.001) {
        const bedPad = (1.0 - smoothstep(3.15, 11.8, cr.d)) * endFade;
        const bS = bedPad * bedPad * (3.0 - 2.0 * bedPad);
        const corePad = (1.0 - smoothstep(2.6, 5.4, cr.d)) * endFade;
        const cS = corePad * corePad * (3.0 - 2.0 * corePad);
        // Strictly keep the lakeside plateau section (u > 0.46) dry above ALPINE_LAKE_Y + 0.80m!
        const minDryY = cr.u > 0.46 ? (ALPINE_LAKE_Y + 0.80) : -99.0;
        const targetCrY = Math.max(minDryY, cr.p.y - 0.12 + (detailN - 0.5) * 0.16 * (1.0 - cS));
        y = lerp(y, targetCrY, Math.max(bS * 0.94, cS * 0.99));
      }
    }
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

  // Carve terraced coastal estate pad for Afterlight · Piscine des Ormes (cx=62, cz=-123, rotY=1.45+PI):
  //  - Pool Hall (+12..-11) depressed safely below tiled basin
  //  - Lower Overgrown Courtyard, Rusty Van & BAINS-DOUCHES Annex (-34.5..-11.0) graded flat at y=2.72m
  //  - Upper Roadside Overlook Parking Lot (-34.5..-26.0, lz=+11..+23.5) graded flat at y=7.55m
  //  - Wide Sloping Entry Driveway connecting Red Bridge East (+34, 9.0, -154) smoothly down into the Courtyard!
  const pdx = x - 62.0;
  const pdz = z + 123.0;
  if (Math.abs(pdx) < 52.0 && Math.abs(pdz) < 48.0) {
    const cR = Math.cos(1.45 + Math.PI);
    const sR = Math.sin(1.45 + Math.PI);
    const lx = pdx * cR - pdz * sR;
    const lz = pdx * sR + pdz * cR;

    // 1) Pool Hall & Seaward Bastion Pad (lx ∈ [-11.5, +17.5], lz ∈ [-18.5, +18.5])
    const hallX = smoothstep(-15.5, -10.5, lx) * (1.0 - smoothstep(13.5, 22.5, lx));
    const hallZ = 1.0 - smoothstep(17.5, 24.5, Math.abs(lz));
    const hallW = hallX * hallZ;
    if (hallW > 0.001) {
      const targetHallY = lx > 13.0 ? -2.2 : -0.75;
      y = lerp(y, Math.min(y, targetHallY), hallW);
    }

    // 2) Lower Overgrown Courtyard, Parking Bays & BAINS-DOUCHES Annex Terrace (lx ∈ [-34.5, -10.5], lz ∈ [-17.5, +19.5])
    const yardX = smoothstep(-39.5, -33.5, lx) * (1.0 - smoothstep(-11.5, -8.5, lx));
    const yardZ = smoothstep(-23.5, -16.5, lz) * (1.0 - smoothstep(18.5, 24.5, lz));
    const yardW = yardX * yardZ;
    if (yardW > 0.001) {
      const yS = yardW * yardW * (3.0 - 2.0 * yardW);
      // Rise smoothly along North-West corner into the Upper Overlook Lot (lz > +10.5, lx < -25.0)
      const upMask = smoothstep(-24.8, -27.2, lx) * smoothstep(9.5, 12.2, lz);
      const targetYardY = lerp(2.72, 7.55, upMask);
      y = lerp(y, targetYardY, yS);
    }

    // 3) Upper Roadside Overlook Parking Terrace (lx ∈ [-35.5, -25.8], lz ∈ [+10.8, +23.8])
    const upX = smoothstep(-39.5, -34.2, lx) * (1.0 - smoothstep(-26.2, -23.2, lx));
    const upZ = smoothstep(9.0, 11.8, lz) * (1.0 - smoothstep(22.5, 26.8, lz));
    const upW = upX * upZ;
    if (upW > 0.001) {
      const uS = upW * upW * (3.0 - 2.0 * upW);
      y = lerp(y, 7.55, uS);
    }

    // 4) Wide Sloping Cracked-Asphalt Entry Driveway connecting Red Bridge East (lx=-27.4, lz=+31.5, y=9.0)
    //    past Entrance Gate (lx=-22.5, lz=+24.8, y=7.6) down into Lower Courtyard (lx=-18.5, lz=+16.5, y=2.72)!
    if (lx < -11.0 && lx > -32.0 && lz > 12.5 && lz < 33.5) {
      const rampU = clamp((31.5 - lz) / 15.0, 0.0, 1.0);
      const rampCenterX = lerp(-26.8, -18.5, rampU);
      const rampY = lerp(8.72, 2.72, smoothstep(0.08, 0.94, rampU));
      const dRamp = Math.abs(lx - rampCenterX);
      const rPad = (1.0 - smoothstep(4.2, 9.2, dRamp)) * smoothstep(13.0, 16.5, lz) * (1.0 - smoothstep(30.5, 33.2, lz));
      if (rPad > 0.001) {
        const rS = rPad * rPad * (3.0 - 2.0 * rPad);
        y = lerp(y, rampY, rS);
      }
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

  return y;
}

export function isInsidePiscineFootprint(x, z, padX = 2.0, padZ = 2.0) {
  const pdx = x - 62.0;
  const pdz = z + 123.0;
  if (Math.abs(pdx) > 52.0 || Math.abs(pdz) > 48.0) return false;
  const cR = Math.cos(1.45 + Math.PI);
  const sR = Math.sin(1.45 + Math.PI);
  const lx = pdx * cR - pdz * sR;
  const lz = pdx * sR + pdz * cR;
  // Covers Pool Hall + Lower Courtyard + BAINS-DOUCHES Annex + Upper Overlook Parking Lot + Entry Driveway!
  if (lx > -35.0 - padX && lx < 15.0 + padX && lz > -18.5 - padZ && lz < 24.5 + padZ) return true;
  if (lx > -30.5 - padX && lx < -14.0 + padX && lz >= 24.0 && lz < 32.0 + padZ) return true;
  return false;
}

// Shared single source of truth for the Timber Expedition Pier on the East riverbank (z = -182):
// Anchored solidly into dry grassy bank (x = 26.8) and projecting cleanly to x = 16.4,
// leaving an 18.4m wide navigable channel (x ∈ [-2.0, 16.4]) while providing exact hull collision!
export const EXPEDITION_PIER_BOUNDS = {
  minX: 16.4,
  maxX: 27.2,
  minZ: -185.2,
  maxZ: -178.8,
  deckY: 1.35,
};

export function isInsideOkinawaCreek(x, z) {
  return z < -104.0 && z > -435.0 && Math.abs(x - creekCenterX(z)) < creekHalfWidth(z) + 26.0;
}

function buildIslandTerrainGeometry() {
  // High-resolution non-uniform cubic-stretched horizon grid:
  // Dense ~1.6m resolution throughout the bay & full 316m navigable Forest River Canyon (-70 -> -450),
  // stretching all the way to x ∈ [-920, +920] and z ∈ [-750, +55]!
  const segX = 288;
  const segZ = 340;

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
      const wingAdvance = smoothstep(260.0, 720.0, Math.abs(x)) * 115.0;
      const zOcean = -70.0 + wingAdvance;
      const z = zOcean - 420.0 * inv - 640.0 * inv * inv * inv; // Dense resolution through creek, lake & full 464m glacial canyon (-70 -> -1130)!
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
      // Omit ONLY the exact interior tunnel-portal quads whose elevation actually crosses the drivable tunnel bore!
      // NEVER cut solid mountain overburden sitting safely above the tunnel ceiling (prevents overhead sky holes!).
      const qx = 0.25 * (pos[a * 3] + pos[b * 3] + pos[c * 3] + pos[d * 3]);
      const qz = 0.25 * (pos[a * 3 + 2] + pos[b * 3 + 2] + pos[c * 3 + 2] + pos[d * 3 + 2]);
      const qMinY = Math.min(pos[a * 3 + 1], pos[b * 3 + 1], pos[c * 3 + 1], pos[d * 3 + 1]);
      const qMaxY = Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[c * 3 + 1], pos[d * 3 + 1]);
      if (qx < -33.0 && qx > -52.0 && Math.abs(qz + 450.0) < 7.8 && qMinY < 21.5 && qMaxY > 9.5) continue;
      const wdx = qx - WEST_TUNNEL_PORTAL.x;
      const wdz = qz - WEST_TUNNEL_PORTAL.z;
      const wIn = -(wdx * WEST_TUNNEL_PORTAL.dirX + wdz * WEST_TUNNEL_PORTAL.dirZ);
      const wLat = Math.abs(wdx * WEST_TUNNEL_PORTAL.dirZ - wdz * WEST_TUNNEL_PORTAL.dirX);
      if (wIn > 8.0 && wIn < 28.0 && wLat < 7.8 && qMinY < 25.0 && qMaxY > 12.8) continue;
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

        // 1. CyberCreekDive 5-tone volcanic granite / basalt rock with quartz veins & rust (cooler alpine slate in northern highlands!)
        float inNorthAlpine = ss(-490.0, -560.0, p.z);
        vec3 darkBasalt = mix(vec3(0.062, 0.070, 0.072), vec3(0.056, 0.064, 0.074), inNorthAlpine);
        vec3 granite = mix(vec3(0.140, 0.138, 0.128), vec3(0.128, 0.134, 0.140), inNorthAlpine);
        vec3 warmTuff = mix(vec3(0.195, 0.158, 0.118), vec3(0.120, 0.122, 0.112), inNorthAlpine);
        float strata = sin(p.y * 1.35 + M.b * 5.2 + F.b * 1.6) * 0.5 + 0.5;
        vec3 rockAlb = mix(darkBasalt, granite, M.b * 0.65 + strata * 0.35);
        rockAlb = mix(rockAlb, warmTuff, ss(0.55, 0.86, M.b) * 0.38);
        rockAlb *= (0.50 + 1.02 * M.b) * (0.76 + 0.48 * F.b);
        rockAlb *= (1.0 - 0.36 * ss(0.62, 0.90, fine));
        float vein = 1.0 - ss(0.0, 0.024, abs(M.b + (F.b - 0.5) * 0.12 - 0.56));
        rockAlb = mix(rockAlb, vec3(0.24, 0.25, 0.23), vein * 0.16);
        float rust = ss(0.62, 0.86, texture(uCcdNoise, p.xy * 0.16 + 0.3).b);
        rockAlb = mix(rockAlb, vec3(0.15, 0.088, 0.042), rust * 0.30 * (1.0 - inNorthAlpine * 0.65));

        // 2. CyberCreekDive multi-mineral coral-pebble sand (warm neutral sand, never yellow!)
        vec3 pebbleSand = sampleCcdSand(p.xz);
        vec3 coralSand = mix(
          pebbleSand * vec3(1.38, 1.35, 1.24),
          vec3(0.32, 0.31, 0.27) * (0.76 + 0.48 * F.b),
          0.42
        );

        // 3. Underwater vs Above-water composition (tightened to exact Alpine Lake & Extended 464m NW Glacial Canyon River footprint!)
        float inAlpineBasin = alpineBasinMask(p);
        float alpineWaterRef = 25.45 + ss(-608.0, -1068.0, p.z) * 10.35;
        float localWaterY = mix(0.0, alpineWaterRef, ss(0.15, 0.55, inAlpineBasin));
        float aboveWater = ss(-0.18, 0.24, p.y - localWaterY);
        float deepAtten = ss(-16.0, -34.0, p.y - localWaterY);
        float sandMaskSub = ss(0.55, 0.86, up) * (1.0 - deepAtten * 0.45);
        vec3 subAlb = mix(rockAlb * 1.15, coralSand, sandMaskSub);

        // Wet darkened surf band, glistening dual waterfall cliff zones, AND Elevated Alpine Lake shoreline & Whitewater Rapids Gorge!
        float wfDist1 = length(vec3((p.x + 24.0) * 0.60, (p.y - 7.5) * 0.35, (p.z + 150.5) * 0.55));
        float wfDist2 = length(vec3((p.x - 0.0) * 0.38, (p.y - 12.0) * 0.28, (p.z + 494.0) * 0.45));
        float wfWet = max(ss(10.5, 2.5, wfDist1), ss(15.0, 3.5, wfDist2)) * ss(-0.5, 25.0, p.y);
        float tideWet = ss(1.35, 0.0, abs(p.y - 0.25));
        float alpineLakeWet = inAlpineBasin * (1.0 - ss(alpineWaterRef - 0.1, alpineWaterRef + 1.2, p.y));
        // Whitewater Rapids Gorge (z ∈ [-532, -493.5], |x| < 14.5) drenched wet dark basalt bed & spray-soaked walls
        float inRapidsGorge = ss(-493.2, -496.2, p.z) * (1.0 - ss(-527.0, -535.0, p.z)) * (1.0 - ss(7.0, 14.5, abs(p.x)));
        float rapidsWet = inRapidsGorge * (1.0 - ss(25.8, 28.4, p.y));
        float wet = clamp(max(max(tideWet * 0.85, wfWet), max(alpineLakeWet * 0.92, rapidsWet * 0.95)), 0.0, 1.0);

        // Above-water: pocket coral beaches, weathered basalt cliffs, velvety emerald moss & alpine forest floor
        float inForestValley = ss(-170.0, -210.0, p.z) * (1.0 - ss(95.0, 185.0, abs(p.x)));
        float inCreekMouth = ss(-112.0, -135.0, p.z) * (1.0 - ss(-225.0, -250.0, p.z)) * (1.0 - ss(34.0, 56.0, abs(p.x - 14.0)));
        float beachMask = (1.0 - ss(0.6, 3.2, p.y)) * ss(0.68, 0.90, up) * (1.0 - wfWet) * (1.0 - inForestValley * 0.85);
        float patchN = texture(uCcdNoise, (p.xz + p.y * 0.4) * 0.16 + 0.4).b;
        float mossBase = ss(0.0, 0.28, up * 0.62 + (patchN - 0.5) * 0.85 + (F.b - 0.5) * 0.40 + ss(1.8, 7.5, p.y) * 0.50 + inNorthAlpine * 0.24 - 0.68);
        float creekBankMoss = (inCreekMouth + inForestValley * 0.65) * ss(0.35, 1.4, p.y) * (1.0 - ss(9.5, 18.5, p.y)) * ss(0.28, 0.70, up + (patchN - 0.5) * 0.35);
        float wfMoss = ss(0.28, 0.72, up + (F.b - 0.5) * 0.45) * max(ss(14.0, 4.0, length(vec2(p.x + 24.0, p.z + 150.0))), ss(22.0, 6.0, length(vec2(p.x, p.z + 494.0)))) * ss(0.6, 24.0, p.y);
        // Strip moss cleanly from the submerged Alpine Lakebed, NW Glacial Inflow Riverbed & scoured Whitewater Rapids channel!
        float alpineSubmerge = max(inAlpineBasin * (1.0 - ss(alpineWaterRef - 0.15, alpineWaterRef + 0.75, p.y)), inRapidsGorge * (1.0 - ss(25.5, 27.2, p.y)));
        float moss = clamp(max(max(mossBase, creekBankMoss * 0.82), wfMoss * 0.85) * (1.0 - beachMask) * (1.0 - alpineSubmerge * 0.95), 0.0, 1.0);

        vec3 mcol = mix(vec3(0.018, 0.048, 0.012), vec3(0.115, 0.175, 0.036), clamp(fine * 0.65 + F.b * 0.75 - 0.30, 0.0, 1.0));
        vec3 forestFloor = mix(vec3(0.024, 0.056, 0.014), vec3(0.088, 0.135, 0.030), clamp(M.b * 0.7 + F.b * 0.5 - 0.2, 0.0, 1.0));
        // Forest-Drive autumn valley floor: mossy loam + warm russet pine needles + fallen amber/crimson maple leaf scatter!
        float leafPatch = ss(0.46, 0.82, patchN * 0.7 + F.b * 0.5);
        vec3 autumnLoam = mix(
          vec3(0.068, 0.095, 0.026),
          mix(vec3(0.26, 0.14, 0.032), vec3(0.38, 0.11, 0.025), fine),
          leafPatch * 0.68
        );
        // Riverbank rounded pebble gravel right at the valley shoreline (y = 0..1.8m) AND Elevated Alpine Lake + Glacial Inflow cobble shore!
        float riverGravel = inForestValley * (1.0 - ss(0.4, 2.2, p.y)) * ss(0.45, 0.85, up);
        float alpineGravel = inAlpineBasin * (1.0 - ss(alpineWaterRef - 0.35, alpineWaterRef + 0.90, p.y)) * ss(0.45, 0.88, up);
        float inVillageSq = ss(75.5, 79.0, p.x) * (1.0 - ss(123.5, 129.0, p.x))
          * ss(-604.5, -599.0, p.z) * (1.0 - ss(-553.0, -547.5, p.z)) * ss(25.7, 26.2, p.y);
        float highSlope = ss(4.5, 13.0, p.y) * ss(0.45, 0.82, up) * (1.0 - alpineSubmerge) * (1.0 - inVillageSq);

        vec3 landAlb = mix(rockAlb, coralSand * 1.15, beachMask);
        landAlb = mix(landAlb, pebbleSand * vec3(0.88, 0.85, 0.78), max(riverGravel * 0.82, alpineGravel * 0.74));
        landAlb = mix(landAlb, mcol, moss * 0.88 * (1.0 - inVillageSq * 0.65));
        // Weathered medieval village cobblestone ground blend inside Saint-Ormes lakeside square!
        vec3 cobbleAlb = mix(vec3(0.22, 0.21, 0.19), vec3(0.32, 0.30, 0.26), F.b) * (0.82 + 0.32 * fine);
        landAlb = mix(landAlb, cobbleAlb, inVillageSq * 0.78);
        landAlb = mix(landAlb, forestFloor, highSlope * 0.72);
        landAlb = mix(landAlb, autumnLoam, inForestValley * ss(0.55, 0.86, up) * ss(0.8, 3.2, p.y) * (1.0 - alpineSubmerge) * 0.86);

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
          if (uCamPos.y < effWaterSurfY() - 0.05) col = fog(col, p);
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

        float aboveWater = ss(-0.15, 0.22, p.y - localSurfY(p));
        float wet = clamp(max(vMeta.w, ss(1.4, 0.0, abs(p.y - localSurfY(p) - 0.25)) * 0.85), 0.0, 1.0);
        // Glossy dark wet basalt look (Houdini waterfall wet volcanic rock contrast!)
        alb *= mix(1.0, 0.34, wet * aboveWater);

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
          // Subtle wet volcanic basalt sheen (rich glossy dark charcoal-slate, NEVER snow-frosted white caps!)
          float rockFres = pow(1.0 - max(dot(bn, V), 0.0), 4.6) * wet * (1.0 - mm * 0.85);
          col += mix(skyAmb * 0.34, actSunCol * 0.14, uForestDrive) * rockFres;
          col += actSunCol * pow(max(dot(bn, H), 0.0), mix(40.0, 185.0, wet)) * mix(0.035, 0.44, wet) * (1.0 - mm * 0.80);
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
          if (uCamPos.y < effWaterSurfY() - 0.05) col = fog(col, p);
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
    // Strictly keep the entire Bay-to-Creek-Mouth boat approach funnel, navigable Creek Valley,
    // Forest Highway, Coastal Trail, Red Bridge, West Tunnel Pass & Rapids Lane 100% clear!
    if (z < -62.0 && z >= -114.0 && x > -2.0 && x < 39.0) return;
    if (z < -102.0 && z > -496.0) {
      const b = riverWaterBounds(z);
      if (x > b.minX - 6.0 && x < b.maxX + 10.0) return;
    }
    if (z <= -495.0 && z >= -532.0 && Math.abs(x - rapidsCenterX(z)) < rapidsHalfWidth(z) - 0.35) return;
    if (isInsideCoastalTrailZone(x, z, 38.0)) return;
    if (isInsidePiscineFootprint(x, z, 2.0, 2.0)) return;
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

  // A0. 12 Exact Hero Mid-Stream Wet Basalt Rapids Boulders (1:1 synced with uRapidsRocks[12] hydraulic wakes!)
  for (let i = 0; i < RAPIDS_BOULDERS.length; i++) {
    const rb = RAPIDS_BOULDERS[i];
    const rxW = rapidsCenterX(rb.z) + rb.xOff;
    const waterY = rapidsSurfaceY(rb.z);
    const sy = rb.r * 0.68;
    const ryW = waterY - sy * 0.36 + rb.hOff;
    const archIdx = i % archetypes.length;
    buckets[archIdx].push({
      x: rxW,
      y: ryW,
      z: rb.z,
      sx: rb.r * 1.06,
      sy,
      sz: rb.r * 0.94,
      rx: ((i * 37) % 10 - 5) * 0.03,
      ry: i * 1.17,
      rz: ((i * 53) % 10 - 5) * 0.03,
      rockType: 0.14 + (i % 3) * 0.12,
      mossBias: 0.56,
      wetBias: 1.0,
    });
  }

  // A1. 52 Rugged Wet Mossy Gorge-Wall & Step-Ledge Boulders lining BOTH sides of the 30m Whitewater Rapids Chute!
  for (let i = 0; i < 52; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const frac = Math.floor(i / 2) / 25.0;
    const z = lerp(-495.2, -529.0, frac) + (rng() - 0.5) * 0.85;
    const hw = rapidsHalfWidth(z);
    const x = rapidsCenterX(z) + side * (hw + 0.55 + rng() * 3.1);
    const h = okinawaHeight(x, z);
    const waterY = rapidsSurfaceY(z);
    const sc = 1.45 + rng() * 2.15;
    const sy = sc * (0.58 + rng() * 0.45);
    const archIdx = i % archetypes.length;
    buckets[archIdx].push({
      x,
      y: Math.max(h - sy * 0.25, waterY - sy * 0.32),
      z,
      sx: sc * (0.92 + rng() * 0.40),
      sy,
      sz: sc * (0.88 + rng() * 0.42),
      rx: (rng() - 0.5) * 0.28,
      ry: rng() * Math.PI * 2,
      rz: (rng() - 0.5) * 0.28,
      rockType: 0.12 + rng() * 0.35,
      mossBias: 0.78 + rng() * 0.22,
      wetBias: 0.92,
    });
  }

  // A2. 78 Shoreline Granite Boulders ringing the organic coves of the Elevated Alpine Headwaters Lake (y = 25.45m)!
  for (let i = 0; i < 260; i++) {
    if (buckets[0].length + buckets[1].length + buckets[2].length + buckets[3].length > 155) break;
    const ang = rng() * Math.PI * 2;
    const rad = 0.86 + rng() * 0.30;
    const x = -12.0 + Math.cos(ang) * 96.0 * rad;
    const z = -580.0 + Math.sin(ang) * 56.0 * rad;
    if (z > -525.0 && Math.abs(x - rapidsCenterX(z)) < rapidsHalfWidth(z) + 3.0) continue;
    if (z < -596.0 && Math.abs(x - inflowCenterX(z)) < inflowHalfWidth(z) + 2.0) continue;
    if (isInsideAlpineVillage(x, z, 2.5, 2.5)) continue;
    if (isOnCarriageRoad(x, z, 3.8)) continue;
    const h = okinawaHeight(x, z);
    if (h < ALPINE_LAKE_Y - 0.95 || h > ALPINE_LAKE_Y + 2.35) continue;
    const sc = 1.15 + rng() * 2.35;
    const sy = sc * (0.48 + rng() * 0.46);
    const archIdx = (rng() * archetypes.length) | 0;
    buckets[archIdx].push({
      x,
      y: h - sy * 0.26,
      z,
      sx: sc * (0.90 + rng() * 0.45),
      sy,
      sz: sc * (0.85 + rng() * 0.45),
      rx: (rng() - 0.5) * 0.32,
      ry: rng() * Math.PI * 2,
      rz: (rng() - 0.5) * 0.32,
      rockType: 0.20 + rng() * 0.45,
      mossBias: h > ALPINE_LAKE_Y + 0.3 ? 0.74 + rng() * 0.24 : 0.38,
      wetBias: h < ALPINE_LAKE_Y + 0.65 ? 0.95 : 0.32,
    });
  }

  // A3. 10 Wet Glacial Riffle Boulders (synced 1:1 with uInflowRocks[10]) + 56 Riverbank Boulders along the NW Glacial Inflow River!
  for (let i = 0; i < INFLOW_BOULDERS.length; i++) {
    const ib = INFLOW_BOULDERS[i];
    const rxW = inflowCenterX(ib.z) + ib.xOff;
    const wy = inflowSurfaceY(ib.z);
    const sy = ib.r * 0.58;
    buckets[i % archetypes.length].push({
      x: rxW,
      y: wy - sy * 0.34 + ib.hOff,
      z: ib.z,
      sx: ib.r * 1.12,
      sy,
      sz: ib.r * 0.92,
      rx: ((i * 29) % 10 - 5) * 0.03,
      ry: i * 1.43,
      rz: ((i * 41) % 10 - 5) * 0.03,
      rockType: 0.16 + (i % 3) * 0.15,
      mossBias: 0.48,
      wetBias: 1.0,
    });
  }
  for (let i = 0; i < 88; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const frac = Math.floor(i / 2) / 43.0;
    const z = lerp(-604.0, -950.0, frac) + (rng() - 0.5) * 3.5;
    const hw = inflowHalfWidth(z);
    const x = inflowCenterX(z) + side * (hw + 0.4 + rng() * 5.2);
    const h = okinawaHeight(x, z);
    const wy = inflowSurfaceY(z);
    if (h < wy - 1.2 || h > wy + 6.5) continue;
    const sc = 1.4 + rng() * 2.6;
    const sy = sc * (0.48 + rng() * 0.44);
    buckets[i % archetypes.length].push({
      x,
      y: h - sy * 0.28,
      z,
      sx: sc * (0.9 + rng() * 0.45),
      sy,
      sz: sc * (0.85 + rng() * 0.45),
      rx: (rng() - 0.5) * 0.28,
      ry: rng() * Math.PI * 2,
      rz: (rng() - 0.5) * 0.28,
      rockType: 0.18 + rng() * 0.42,
      mossBias: 0.72 + rng() * 0.24,
      wetBias: h < wy + 0.85 ? 0.94 : 0.35,
    });
  }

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

  // Helper pushing hand-placed Houdini Waterfall Basalt Cliff Ribs & Plunge Shoreline Talus directly into buckets
  // (bypasses the random-scatter riverWaterBounds exclusion filter, matching RAPIDS_BOULDERS & INFLOW_BOULDERS!)
  const pushHeroBasalt = (x, y, z, sx, sy, sz, rx, ry, rz, rockType, mossBias, wetBias, archIdx) => {
    buckets[archIdx % archetypes.length].push({ x, y, z, sx, sy, sz, rx, ry, rz, rockType, mossBias, wetBias });
  };

  // Hero waterfall cliff shoulders + Houdini-style Wet Fractured Columnar Basalt Amphitheater!
  // Exact measured plunge geometry: cliff waterline y=0 at z=-492, west bank x=-21.8, east bank x=+21.4!
  const heroWaterfallRocks = [
    [-13.5, -495.2, 5.2, 5.2, 4.4, 0.12, 1.4, -0.08],
    [13.8, -495.0, 5.4, 5.4, 4.5, -0.12, 0.4, 0.08],
    [-16.8, -497.5, 5.4, 4.4, 4.6, 0.08, 1.9, 0.10],
    [16.8, -497.2, 5.4, 4.4, 4.6, -0.10, 0.6, -0.08],
    [-29.5, -151.5, 3.4, 2.8, 2.8, 0.10, 0.9, 0.08],
    [-19.2, -152.0, 3.0, 2.6, 2.6, -0.08, 2.1, -0.06],
  ];
  for (let i = 0; i < heroWaterfallRocks.length; i++) {
    const [x, z, sx, sy, sz, rx, ry, rz] = heroWaterfallRocks[i];
    const y = okinawaHeight(x, z) - sy * 0.25;
    pushHeroBasalt(x, y, z, sx, sy, sz, rx, ry, rz, 0.48, 0.18, 1.0, i % 3);
  }

  // Houdini Reference Layer 1A: NATURAL STACKED BLOCKY WET BASALT CLIFF WALL & DIVIDERS!
  // Uses realistic 1:1..1.5:1 blocky volcanic boulders stacked in stepped ledges (NEVER tall pointy stalagmite fangs!),
  // strictly capped below the river brink (y <= 22.8m) so roaring whitewater sheets pour naturally OVER & AROUND dark wet rock!
  const cliffRibSpecs = [
    // Massive stepped wet dark basalt flanking cliffs framing left (x=-14..-19) & right (x=+14..+19) of the waterfall!
    [-14.2, 4.2, -491.8, 4.2, 4.0, 4.0, 0.06, 0.4, -0.08],
    [-14.8, 10.4, -493.0, 4.4, 4.2, 4.2, -0.05, 1.5, 0.07],
    [-14.6, 16.4, -494.4, 4.2, 3.8, 4.0, 0.08, 2.3, -0.06],
    [-14.2, 21.2, -495.6, 3.8, 3.2, 3.8, -0.06, 0.9, 0.05],
    [-18.8, 5.2, -491.4, 4.6, 4.4, 4.4, -0.05, 1.9, 0.06],
    [-19.2, 12.2, -493.0, 4.8, 4.5, 4.4, 0.07, 0.6, -0.08],
    [-18.6, 18.8, -494.6, 4.4, 3.8, 4.2, -0.06, 2.7, 0.07],

    [14.4, 4.4, -491.6, 4.4, 4.2, 4.0, -0.06, 2.5, 0.07],
    [15.0, 10.6, -492.8, 4.5, 4.2, 4.2, 0.05, 1.1, -0.07],
    [14.8, 16.6, -494.2, 4.2, 3.8, 4.0, -0.08, 0.3, 0.06],
    [14.4, 21.4, -495.4, 3.8, 3.2, 3.8, 0.06, 1.8, -0.05],
    [19.0, 5.4, -491.2, 4.6, 4.4, 4.4, 0.05, 0.9, -0.06],
    [19.4, 12.4, -492.8, 4.8, 4.5, 4.4, -0.07, 2.2, 0.08],
    [18.8, 19.0, -494.4, 4.4, 3.8, 4.2, 0.06, 1.4, -0.07],

    // Recessed Dark Glossy Wet Basalt Cliff Backing & Stacked Rock Divider Ledges (y <= 21.6m, blocky aspect ratio!)
    // Visible right behind & between the roaring cellular lace streams (75% water / 25% glistening wet basalt!)
    // Divider 1 (x ≈ -7.4): stepped wet rock column tucked cleanly behind/between Stream 1 & Stream 2
    [-7.4, 4.6, -492.2, 2.0, 2.8, 2.6, 0.05, 1.1, 0.06],
    [-7.5, 10.6, -493.4, 1.8, 2.6, 2.4, -0.06, 2.3, -0.05],
    [-7.4, 16.4, -494.6, 1.7, 2.5, 2.3, 0.04, 0.7, 0.05],
    [-7.3, 21.0, -495.6, 1.5, 1.8, 2.0, -0.05, 1.9, -0.04],
    // Divider 2 (x ≈ -2.0): narrow wet basalt rib splitting Stream 2 & Stream 3 Hero
    [-2.0, 4.2, -492.4, 1.6, 2.6, 2.4, -0.04, 2.1, -0.05],
    [-2.1, 10.2, -493.6, 1.5, 2.5, 2.3, 0.06, 0.8, 0.05],
    [-2.0, 16.2, -494.8, 1.4, 2.4, 2.2, -0.05, 1.6, -0.06],
    // Divider 3 (x ≈ +3.6): wet basalt outcrop splitting Stream 3 Hero & Stream 4
    [3.6, 4.4, -492.2, 1.7, 2.7, 2.5, 0.05, 0.9, 0.05],
    [3.7, 10.6, -493.5, 1.6, 2.6, 2.4, -0.06, 2.4, -0.05],
    [3.6, 16.6, -494.7, 1.5, 2.5, 2.2, 0.04, 1.3, 0.06],
    [3.5, 21.2, -495.7, 1.4, 1.7, 1.9, -0.04, 2.8, -0.05],
    // Divider 4 (x ≈ +8.4): stepped basalt rib separating Stream 4 & Far-East Cascade
    [8.4, 4.6, -492.0, 2.1, 2.9, 2.6, -0.05, 1.7, -0.06],
    [8.5, 10.8, -493.2, 1.9, 2.7, 2.5, 0.06, 0.5, 0.05],
    [8.4, 16.6, -494.5, 1.8, 2.5, 2.3, -0.05, 2.1, -0.05],
    [8.3, 21.0, -495.5, 1.6, 1.8, 2.0, 0.05, 1.0, 0.04],

    // Stepped Mid-Cliff Wet Basalt Rebound Shelves (under water streams so falling torrents visibly bounce & aerate!)
    [-4.6, 11.4, -493.2, 2.5, 1.6, 2.2, 0.12, 1.5, -0.08],
    [0.8, 10.2, -492.9, 2.8, 1.7, 2.3, 0.14, 2.4, 0.08],
    [6.0, 11.8, -493.1, 2.4, 1.6, 2.1, 0.11, 0.9, -0.10],

    // Low Craggy Wet Basalt Brink Splitters sitting RIGHT in the fast crest water (y = 23.4..24.4m, flat squat rocks like maxres.jpg!)
    [-11.6, 23.6, -496.0, 2.4, 1.35, 2.1, 0.06, 0.3, -0.08],
    [-7.4, 24.0, -496.2, 1.65, 0.95, 1.6, -0.05, 1.4, 0.06],
    [-2.0, 24.1, -496.3, 1.35, 0.85, 1.4, 0.04, 2.5, -0.05],
    [3.6, 24.0, -496.2, 1.55, 0.92, 1.5, -0.06, 0.9, 0.07],
    [8.4, 23.8, -495.9, 1.85, 1.10, 1.7, 0.05, 2.1, -0.06],
    [11.8, 23.5, -495.6, 2.5, 1.40, 2.1, -0.05, 1.2, 0.06],
  ];
  for (let i = 0; i < cliffRibSpecs.length; i++) {
    const [x, y, z, sx, sy, sz, rx, ry, rz] = cliffRibSpecs[i];
    pushHeroBasalt(x, y, z, sx, sy, sz, rx, ry, rz, 0.48, 0.06, 1.0, i % 4);
  }

  // Houdini Reference Layer 1B: 42 JAGGED GLOSSY WET BLACK TALUS BOULDERS & SHORELINE BUTTRESSES!
  // Placed at EXACT measured plunge waterline (rear cliff z=-492..-486, west bank x=-22..-17.5, east bank x=+17.5..+22.5)
  // Completely obliterates the straight flat rectangular bathtub silhouette while keeping central boat basin (|x|<15, z>-483) 100% open!
  const plungeTalusSpecs = [
    // Rear waterfall crash-zone wet basalt talus boulders poking dramatically out of boiling whitewater!
    [-19.8, 1.8, -491.0, 4.8, 4.2, 4.4, 0.12, 0.5, -0.10],
    [-15.6, 1.4, -490.2, 4.4, 3.6, 4.0, -0.08, 1.4, 0.09],
    [-11.8, 0.9, -489.6, 3.6, 2.9, 3.3, 0.10, 2.1, -0.08],
    [-7.2, 0.45, -489.2, 2.7, 2.1, 2.5, -0.07, 0.8, 0.07],
    [-3.6, 0.15, -488.6, 2.3, 1.65, 2.2, 0.09, 1.9, -0.06],
    [-0.4, 0.25, -489.0, 2.5, 1.85, 2.3, -0.06, 2.6, 0.07],
    [3.2, 0.35, -488.8, 2.6, 1.95, 2.4, 0.11, 0.4, -0.08],
    [7.4, 0.55, -489.1, 3.0, 2.3, 2.7, -0.09, 1.5, 0.08],
    [11.6, 1.1, -489.8, 3.8, 3.2, 3.4, 0.08, 2.4, -0.07],
    [15.8, 1.6, -490.4, 4.5, 3.8, 4.1, -0.10, 0.9, 0.11],
    [20.2, 2.0, -491.2, 4.9, 4.4, 4.4, 0.09, 1.7, -0.09],
    // Partially submerged mid-crash splash splitter boulders nestled organically along rear crash wall & flanks!
    [-12.8, -0.10, -487.2, 3.1, 2.1, 2.8, 0.07, 1.2, -0.06],
    [-6.6, -0.25, -488.4, 2.1, 1.35, 1.9, -0.06, 2.3, 0.05],
    [2.6, -0.30, -488.2, 2.0, 1.30, 1.8, 0.08, 0.7, -0.06],
    [8.6, -0.20, -488.0, 2.5, 1.65, 2.2, -0.08, 1.9, 0.06],
    [13.4, -0.08, -487.4, 3.2, 2.2, 2.9, 0.06, 2.7, -0.05],
    // West plunge amphitheater corner & jagged rocky shoreline (EXACT waterline x = -22..-17.5, z = -490..-464!)
    [-21.4, 2.2, -488.2, 4.6, 4.4, 4.2, 0.10, 0.8, -0.12],
    [-18.8, 0.55, -486.2, 3.4, 2.5, 3.1, -0.08, 1.7, 0.09],
    [-21.8, 2.0, -483.8, 4.5, 4.0, 4.1, 0.07, 2.5, -0.08],
    [-19.2, 0.25, -481.4, 3.1, 2.1, 2.9, -0.09, 0.3, 0.10],
    [-22.0, 1.8, -479.0, 4.4, 3.8, 4.0, 0.06, 1.4, -0.07],
    [-19.0, 0.15, -476.4, 3.0, 2.0, 2.8, -0.07, 2.1, 0.08],
    [-21.6, 1.6, -473.6, 4.2, 3.5, 3.8, 0.08, 0.9, -0.06],
    [-18.4, 0.05, -470.8, 2.9, 1.9, 2.7, -0.06, 1.8, 0.07],
    [-20.8, 1.3, -467.8, 3.9, 3.1, 3.6, 0.05, 2.8, -0.05],
    [-17.8, -0.10, -464.8, 2.7, 1.7, 2.5, -0.05, 0.6, 0.06],
    // East plunge amphitheater corner & jagged rocky shoreline (EXACT waterline x = +17.5..+22.2, z = -490..-464!)
    [21.2, 2.4, -488.0, 4.7, 4.5, 4.2, -0.11, 2.2, 0.10],
    [18.6, 0.60, -486.0, 3.5, 2.6, 3.2, 0.09, 1.1, -0.08],
    [21.6, 2.1, -483.4, 4.5, 4.0, 4.1, -0.07, 0.4, 0.08],
    [19.0, 0.30, -481.0, 3.2, 2.2, 2.9, 0.08, 2.7, -0.09],
    [21.8, 1.9, -478.4, 4.4, 3.8, 4.0, -0.06, 1.6, 0.07],
    [18.8, 0.18, -475.8, 3.1, 2.1, 2.8, 0.07, 0.7, -0.08],
    [21.2, 1.7, -473.0, 4.1, 3.4, 3.7, -0.08, 2.3, 0.06],
    [18.0, 0.08, -470.2, 2.9, 1.9, 2.7, 0.06, 1.3, -0.07],
    [20.2, 1.4, -467.2, 3.8, 3.0, 3.5, -0.05, 0.2, 0.05],
    [17.4, -0.08, -464.4, 2.6, 1.7, 2.4, 0.05, 1.9, -0.06],
    // Estuary West-Cliff Cascade wet basalt crash rocks at x ≈ -24, z ≈ -145
    [-27.8, 0.2, -145.6, 2.6, 2.0, 2.4, 0.08, 0.9, -0.06],
    [-24.2, -0.1, -144.4, 2.1, 1.4, 1.9, -0.06, 2.1, 0.07],
    [-20.6, 0.25, -145.4, 2.5, 1.9, 2.3, 0.09, 1.4, -0.08],
  ];
  for (let i = 0; i < plungeTalusSpecs.length; i++) {
    const [x, y, z, sx, sy, sz, rx, ry, rz] = plungeTalusSpecs[i];
    pushHeroBasalt(x, y, z, sx, sy, sz, rx, ry, rz, 0.48, 0.08, 1.0, (i + 1) % 4);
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
// 5. Physics-Driven Bernoulli + Torricelli Multi-Layer Waterfall, Hydraulic-Jump Mound,
//    NW Glacial Inflow River, Elevated Alpine Lake, Whitewater Rapids & 14,000 Ballistic Particles
// ============================================================================

/**
 * Builds a physically integrated Bernoulli + Torricelli parabolic waterfall nappe:
 *  - Horizontal exit speed across the brink follows Bernoulli's weir head profile:
 *      v0(s) = v0Core * sqrt(max(0.24, 1 - 0.52 * s^2))
 *  - Exact gravitational free-fall time (g = 9.81 m/s^2):
 *      t_fall(dy) = (-vy0 + sqrt(vy0^2 + 2*g*dy)) / g
 *  - Exact ballistic horizontal throw:
 *      z(s, dy) = zTop + layerOffsetZ + v0(s) * t_fall(dy)
 *  - Vertex attribute `aPhysics = vec4(tFall, vMag, v0Local, fallFrac)` drives exact
 *    Lagrangian release-time advection (tau = t_fall - uTime), continuity thinning
 *    (S_c = vMag / v0Local), and Weber-number air entrainment in GLSL3!
 */
function buildBernoulliWaterfallGeo({
  xCenter,
  zTop,
  yTop,
  yBot,
  topWidth,
  v0Core = 3.85,
  vy0 = 1.65,
  widthSpread = 0.24,
  layerOffsetZ = 0.0,
  fluteAmp = 0.36,
  fluteSeed = 1.0,
  segX = 48,
  segY = 56,
}) {
  const g = 9.81;
  const dropH = Math.max(0.5, yTop - yBot);
  const vertsX = segX + 1;
  const vertsY = segY + 1;
  const count = vertsX * vertsY;
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const phys = new Float32Array(count * 4);

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY;
    const dy = dropH * v;
    const y = yTop - dy;
    const tFall = (-vy0 + Math.sqrt(vy0 * vy0 + 2.0 * g * dy)) / g;
    const vy = vy0 + g * tFall;
    const width = topWidth * (1.0 + widthSpread * Math.pow(tFall, 1.15));

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const s = u * 2.0 - 1.0; // -1..+1 across weir crest
      // Bernoulli channel velocity profile: deepest fastest core in center, slower viscous shear at rocky flanks
      const v0Local = v0Core * Math.sqrt(Math.max(0.24, 1.0 - 0.52 * s * s));
      const vMag = Math.hypot(v0Local, vy);
      // 3D fluted hydraulic water columns formed by brink boulders & rocky weir notches!
      const flute =
        (Math.sin(s * 5.2 + fluteSeed) * 0.55 +
          Math.cos(s * 11.4 - fluteSeed * 1.7) * 0.30 +
          Math.sin(s * 19.0 + fluteSeed * 2.9) * 0.15) *
        fluteAmp *
        (1.0 - s * s * 0.65) *
        (0.25 + 0.75 * smoothstep(0.0, 0.35, v));
      const x = xCenter + s * width * 0.5;
      // Subtle aerodynamic drag slightly bends the parabolic jet downward near terminal spray
      const aeroCurb = 1.0 - 0.045 * tFall * tFall;
      const z = zTop + layerOffsetZ + v0Local * tFall * aeroCurb + flute;

      const idx = iy * vertsX + ix;
      pos[idx * 3 + 0] = x;
      pos[idx * 3 + 1] = y;
      pos[idx * 3 + 2] = z;
      uv[idx * 2 + 0] = u;
      uv[idx * 2 + 1] = v;
      phys[idx * 4 + 0] = tFall;
      phys[idx * 4 + 1] = vMag;
      phys[idx * 4 + 2] = v0Local;
      phys[idx * 4 + 3] = v;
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
  geo.setAttribute('aPhysics', new THREE.BufferAttribute(phys, 4));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return { geo, yTop, yBot };
}

/**
 * 3D Boiling Hydraulic-Jump Foam Dome Mesh at waterfall impact zones
 * Eliminates any flat "curtain meets flat pool" cut-line by generating a real churning
 * 3D turbulent aerated whitewater mound erupting out of the plunge pool!
 */
function buildHydraulicJumpMoundGeo(cx, cy, cz, rx, rz, maxH, segU = 32, segV = 14) {
  const vertsU = segU + 1;
  const vertsV = segV + 1;
  const pos = new Float32Array(vertsU * vertsV * 3);
  const uv = new Float32Array(vertsU * vertsV * 2);
  for (let iv = 0; iv <= segV; iv++) {
    const r = iv / segV; // 0 = impact core -> 1 = feathered outer ring
    const profile = Math.pow(Math.cos(r * Math.PI * 0.5), 1.35);
    for (let iu = 0; iu <= segU; iu++) {
      const a = (iu / segU) * Math.PI * 2.0;
      const x = cx + Math.cos(a) * rx * r;
      const z = cz + Math.sin(a) * rz * r;
      const y = cy + maxH * profile;
      const idx = iv * vertsU + iu;
      pos[idx * 3 + 0] = x;
      pos[idx * 3 + 1] = y;
      pos[idx * 3 + 2] = z;
      uv[idx * 2 + 0] = iu / segU;
      uv[idx * 2 + 1] = r;
    }
  }
  const indices = [];
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * vertsU + iu;
      const b = a + 1;
      const c = a + vertsU;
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

function createCcdWaterfallSystem(sharedUniforms, ccdNoiseTex) {
  const group = new THREE.Group();

  const makeBernoulliCurtainMat = (yTop, yBot, seed, speedScale = 1.0, opacityScale = 1.0, isOuterVeil = 0.0) => {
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
        uIsVeil: { value: isOuterVeil },
      },
      vertexShader: /* glsl */ `
        in vec4 aPhysics; // (tFall, vMag, v0Local, fallFrac)
        uniform float uTime;
        uniform float uSeed;
        uniform float uSpeed;
        uniform float uIsVeil;
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vUv;
        out vec4 vPhys;
        out float vSurge;

        void main() {
          vec3 p = position;
          float tFall = aPhysics.x;
          float vMag = aPhysics.y;
          float v = uv.y;
          float sx = uv.x * 2.0 - 1.0;

          // Exact Lagrangian release-time phase: hydraulic discharge surges released at brink travel downward at g = 9.81 m/s^2!
          float tau = tFall - uTime * uSpeed;
          float pulse1 = sin(tau * 8.4 + sx * 5.2 + uSeed);
          float pulse2 = cos(tau * 14.8 - sx * 9.5 + uSeed * 1.9);
          // Aerodynamic Kelvin-Helmholtz flutter amplifies physically with vMag^2!
          float aeroGrow = smoothstep(0.0, 0.35, v) * (0.28 + 0.72 * clamp((vMag - 4.0) / 18.0, 0.0, 1.0));
          float bulge = (pulse1 * 0.62 + pulse2 * 0.38) * mix(0.24, 0.42, uIsVeil) * aeroGrow;
          p.z += bulge;
          p.x += sin(tau * 6.2 + sx * 3.8 + uSeed * 2.3) * mix(0.11, 0.24, uIsVeil) * aeroGrow;

          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * normal);
          vUv = uv;
          vPhys = aPhysics;
          vSurge = 0.5 + 0.5 * pulse1;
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
        uniform float uIsVeil;

        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vUv;
        in vec4 vPhys;
        in float vSurge;
        layout(location = 0) out vec4 fragColor;

        const vec3 CCD_SUN = normalize(vec3(-0.383, 0.857, 0.343));
        const vec3 CCD_SUNC = vec3(1.52, 1.46, 1.34);

        void main() {
          if (uCamPos.y < -0.55) discard;

          float tFall = vPhys.x;
          float vMag = vPhys.y;
          float v0Local = max(vPhys.z, 1.2);
          float v = vUv.y;
          float sx = vUv.x * 2.0 - 1.0;

          // 1. EXACT LAGRANGIAN ADVECTION (tau = tFall - uTime):
          //    Water parcels visually accelerate under g = 9.81 m/s^2 & stretch vertically by continuity ratio Sc = vMag / v0!
          float tau = tFall - uTime * uSpeed;
          float contStretch = clamp(vMag / v0Local, 1.0, 5.8);

          // Asymmetric wavy Kelvin-Helmholtz fluid stream borders (NEVER straight boxy rectangular edges!)
          float jag1 = texture(uCcdNoise, vec2(vWPos.x * 0.36 + uSeed, tau * 0.46)).b - 0.5;
          float jag2 = texture(uCcdNoise, vec2(vWPos.x * 1.15 - uSeed, tau * 1.05)).a - 0.5;
          float edgeX = abs(sx + jag1 * 0.34 + jag2 * 0.16);
          float sheet = ss(0.98, 0.32, edgeX);

          // 2. HOUDINI FLIP CELLULAR LACE-WEB FLUID TENDRILS (matches FX Guru Houdini waterfall!):
          //    Domain-warped dual-scale cellular web carves REAL transparent air gaps where dark wet black basalt shines through!
          vec2 warpUv = vec2(vWPos.x * 0.55 + uSeed * 0.7, tau * 0.58);
          vec4 wNoise = texture(uCcdNoise, warpUv);
          float wx = (wNoise.r - 0.5) * 0.48 + jag1 * 0.28;
          float wy = (wNoise.g - 0.5) * 0.24;

          float nMacro = texture(uCcdNoise, vec2(vWPos.x * 0.52 + wx + uSeed * 0.4, tau * 0.44 + wy)).b;
          float nMid = texture(uCcdNoise, vec2(vWPos.x * 1.35 + wx * 1.2 - uSeed, tau * 0.92 + wy)).b;
          float nFine = texture(uCcdNoise, vec2(vWPos.x * 2.95 - wx + uSeed * 1.7, tau * 1.68)).a;
          float nSpark = texture(uCcdNoise, vec2(vWPos.x * 5.6 - uSeed * 0.8, tau * 2.45)).a;

          // Ridged cellular foam filaments (like real tearing liquid sheets & FLIP lacy foam strands!)
          float cellWeb1 = pow(1.0 - abs(nMid * 2.0 - 1.0), 1.45);
          float cellWeb2 = pow(1.0 - abs(nFine * 2.0 - 1.0), 1.65);
          float clumpCore = nMacro * 0.46 + nMid * 0.36 + cellWeb1 * 0.42 + cellWeb2 * 0.28;

          // Rayleigh-Taylor sheet tearing: intact lacy ribbon near crest -> broken frothy tendrils & transparent air gaps mid-fall!
          float tearThresh = mix(0.40, 0.62, uIsVeil) + ss(0.18, 0.96, v) * 0.18 + edgeX * 0.26;
          float ribbonCut = ss(tearThresh, tearThresh + 0.30, clumpCore + (1.0 - edgeX) * (0.28 - 0.14 * uIsVeil));

          // 3. WEBER-NUMBER AIR ENTRAINMENT (We ~ vMag^2):
          //    Fast tumbling water immediately aerates into bright frothy whitewater crests over dark translucent water cores!
          float weberAero = ss(4.2, 16.5, vMag);
          float crestBoil = (1.0 - ss(0.0, 0.14, v)) * (0.38 + 0.42 * cellWeb1);
          float impactBloom = ss(0.72, 1.0, v) * 0.52;
          float aero = ss(
            0.18,
            0.84,
            weberAero * 0.48 + cellWeb1 * 0.42 + cellWeb2 * 0.30 + nMid * 0.32 + crestBoil + impactBloom + vSurge * 0.14 + uIsVeil * 0.26 - 0.12
          );

          // High-speed sunlit micro-droplet glints stretched by continuity acceleration
          float sparkle = pow(ss(0.56, 0.92, nSpark * cellWeb2 * (1.35 + 0.14 * contStretch)), 2.1);

          float topFade = ss(0.0, 0.055, v + jag1 * 0.035);
          float botFade = mix(0.32, 1.0, ss(1.0, 0.84, v));
          float alpha = sheet * topFade * botFade * ribbonCut * mix(0.46 + 0.50 * aero, 0.26 + 0.56 * aero, uIsVeil) * uOpScale;
          if (alpha < 0.018) discard;

          // 4. Photoreal Houdini Whitewater Shading (crisp pure aerated white + dark wet water shadows, ZERO neon cyan/beige barcode!)
          vec3 n = normalize(vNorm + vec3(
            (nMid - 0.5) * 0.72 + (nFine - 0.5) * 0.44,
            (nMacro - 0.5) * 0.42,
            (nSpark - 0.5) * 0.28
          ));
          vec3 V = normalize(uCamPos - vWPos);
          vec3 fdSunDir = normalize(vec3(-0.4702, 0.0993, -0.8769));
          vec3 ctSunDir = normalize(vec3(-0.6200, 0.1450, 0.7711));
          vec3 actSunDir = normalize(mix(mix(CCD_SUN, fdSunDir, uForestDrive), ctSunDir, uCoastalTrail));
          // Clean natural sunlight tint (keep whitewater crisp bright white with ONLY subtle golden sunset warmth!)
          vec3 wfSun = mix(mix(vec3(1.38, 1.40, 1.42), vec3(1.52, 1.24, 0.96), uForestDrive), vec3(1.48, 1.28, 1.06), uCoastalTrail);

          float ndl = max(dot(n, actSunDir) * 0.52 + 0.48, 0.0);
          float fres = pow(1.0 - abs(dot(n, V)), 2.8);
          float mieBack = pow(max(dot(-V, actSunDir), 0.0), 3.6) * (0.24 + 0.52 * aero);
          // Deep internal shadow contrast between frothy ridges & translucent water pockets (true 3D volume!)
          float coreRelief = 0.46 + 0.54 * ss(0.24, 0.84, nMacro * 0.55 + cellWeb1 * 0.45 + 0.14 * vSurge);

          vec3 darkWaterCore = mix(vec3(0.055, 0.125, 0.155), vec3(0.065, 0.095, 0.115), max(uForestDrive, uCoastalTrail)) * (0.65 + 0.50 * ndl) * coreRelief;
          vec3 mistyAqua = mix(vec3(0.42, 0.54, 0.58), vec3(0.46, 0.48, 0.52), max(uForestDrive, uCoastalTrail)) * (0.72 + 0.38 * ndl) * coreRelief;
          vec3 pureFoamWhite = vec3(0.94, 0.96, 0.99) * wfSun * (0.62 + 0.44 * ndl) * (0.68 + 0.32 * coreRelief);

          vec3 col = mix(darkWaterCore, mistyAqua, ss(0.06, 0.44, aero));
          col = mix(col, pureFoamWhite, ss(0.28, 0.84, aero));
          col += wfSun * (sparkle * 0.56 + fres * 0.24 + mieBack * 0.36);

          float dist = length(uCamPos - vWPos);
          col *= mix(1.0, 0.25 + uLightning * 0.45, uStorm);
          vec3 fdWfMist = vec3(0.72, 0.44, 0.22);
          vec3 ctWfMist = vec3(0.76, 0.56, 0.38);
          vec3 calmWfMist = mix(mix(vec3(0.46, 0.72, 0.88), fdWfMist, uForestDrive), ctWfMist, uCoastalTrail);
          vec3 wfMist = mix(calmWfMist, vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          float haze = 1.0 - exp(-dist * mix(0.0016, 0.0038, uStorm));
          col = mix(col, wfMist, haze * mix(0.42, 0.92, uStorm));

          fragColor = vec4(col, clamp(alpha, 0.0, 0.95));
        }
      `,
    });
    attachSharedUniforms(mat, sharedUniforms);
    return mat;
  };

  // Houdini Reference Layer 2: 5 DOMINANT, ROARING, ROCK-PARTED HOUDINI WATERFALL CASCADES (~75% water / 25% glossy wet basalt!)
  // Framed cleanly around our stepped basalt dividers (x = -7.4, -2.0, +3.6, +8.4) so roaring frothy whitewater ribbons
  // dominate the cliff while dark glossy wet volcanic stone gleams through the organic rock-parted splits & cellular web gaps!
  const curtainSpecs = [
    // A. Estuary West-Cliff Tributary Cascade (3 asymmetric rock-split streams at x ≈ -24)
    { xCenter: -25.8, zTop: -151.0, yTop: 15.6, yBot: 5.8, topWidth: 2.3, v0Core: 2.9, vy0: 1.5, widthSpread: 0.22, layerOffsetZ: 0.0, fluteAmp: 0.26, seed: 0.13, speed: 1.0, op: 0.92, veil: 0.0 },
    { xCenter: -22.6, zTop: -150.6, yTop: 15.2, yBot: 6.2, topWidth: 2.1, v0Core: 3.1, vy0: 1.5, widthSpread: 0.24, layerOffsetZ: 0.0, fluteAmp: 0.24, seed: 0.89, speed: 1.06, op: 0.90, veil: 0.0 },
    { xCenter: -24.2, zTop: -148.0, yTop: 7.8, yBot: -0.5, topWidth: 5.4, v0Core: 3.35, vy0: 1.8, widthSpread: 0.26, layerOffsetZ: 0.0, fluteAmp: 0.32, seed: 1.71, speed: 1.12, op: 0.94, veil: 0.0 },
    { xCenter: -24.2, zTop: -147.8, yTop: 7.7, yBot: -0.5, topWidth: 5.8, v0Core: 3.85, vy0: 1.7, widthSpread: 0.30, layerOffsetZ: 0.20, fluteAmp: 0.26, seed: 2.09, speed: 1.18, op: 0.48, veil: 1.0 },

    // B. Grand Headwaters Cascade: 5 ROARING SEPARATED ROCK-PARTED TORRENTS pouring proudly over the basalt brink!
    // Stream 1 (West lacy cliff torrent between x=-12.2 cliff & x=-7.4 basalt divider)
    { xCenter: -9.8, zTop: -495.6, yTop: 23.6, yBot: -0.6, topWidth: 3.2, v0Core: 3.15, vy0: 1.55, widthSpread: 0.24, layerOffsetZ: 0.0, fluteAmp: 0.32, seed: 1.41, speed: 0.98, op: 0.92, veil: 0.0 },
    // Stream 2 (West-Center main torrent between x=-7.4 & x=-2.0 basalt dividers -> hits y=11.4 basalt shelf & plunges!)
    { xCenter: -4.7, zTop: -496.0, yTop: 24.62, yBot: 10.6, topWidth: 4.1, v0Core: 3.75, vy0: 1.75, widthSpread: 0.18, layerOffsetZ: 0.10, fluteAmp: 0.40, seed: 2.35, speed: 1.06, op: 0.98, veil: 0.0 },
    { xCenter: -4.7, zTop: -492.4, yTop: 12.1, yBot: -0.6, topWidth: 4.3, v0Core: 3.85, vy0: 1.92, widthSpread: 0.22, layerOffsetZ: 0.12, fluteAmp: 0.42, seed: 7.11, speed: 1.14, op: 0.97, veil: 0.0 },
    { xCenter: -4.7, zTop: -492.2, yTop: 12.0, yBot: -0.6, topWidth: 4.5, v0Core: 4.45, vy0: 1.80, widthSpread: 0.28, layerOffsetZ: 0.30, fluteAmp: 0.34, seed: 7.45, speed: 1.20, op: 0.48, veil: 1.0 },
    // Stream 3 (Central HERO torrent between x=-2.0 & x=+3.6 basalt dividers -> boldest arched Bernoulli nappe!)
    { xCenter: 0.8, zTop: -496.1, yTop: 24.62, yBot: 9.6, topWidth: 4.4, v0Core: 4.05, vy0: 1.80, widthSpread: 0.20, layerOffsetZ: 0.16, fluteAmp: 0.44, seed: 3.17, speed: 1.10, op: 0.98, veil: 0.0 },
    { xCenter: 0.8, zTop: -492.0, yTop: 11.1, yBot: -0.6, topWidth: 4.6, v0Core: 4.25, vy0: 1.98, widthSpread: 0.24, layerOffsetZ: 0.18, fluteAmp: 0.46, seed: 8.59, speed: 1.18, op: 0.98, veil: 0.0 },
    { xCenter: 0.8, zTop: -491.8, yTop: 11.0, yBot: -0.6, topWidth: 4.9, v0Core: 4.85, vy0: 1.85, widthSpread: 0.30, layerOffsetZ: 0.36, fluteAmp: 0.38, seed: 8.93, speed: 1.24, op: 0.50, veil: 1.0 },
    // Stream 4 (East-Center torrent between x=+3.6 & x=+8.4 basalt dividers!)
    { xCenter: 6.0, zTop: -495.8, yTop: 24.45, yBot: 10.8, topWidth: 3.6, v0Core: 3.65, vy0: 1.70, widthSpread: 0.18, layerOffsetZ: 0.08, fluteAmp: 0.38, seed: 4.03, speed: 1.04, op: 0.97, veil: 0.0 },
    { xCenter: 6.0, zTop: -492.2, yTop: 12.2, yBot: -0.6, topWidth: 3.9, v0Core: 3.75, vy0: 1.90, widthSpread: 0.22, layerOffsetZ: 0.12, fluteAmp: 0.40, seed: 9.27, speed: 1.14, op: 0.96, veil: 0.0 },
    // Stream 5 (Far East stepped lacy cliff cascade between x=+8.4 basalt divider & x=+14.4 cliff!)
    { xCenter: 10.8, zTop: -494.8, yTop: 22.8, yBot: -0.6, topWidth: 3.0, v0Core: 3.05, vy0: 1.50, widthSpread: 0.24, layerOffsetZ: 0.0, fluteAmp: 0.30, seed: 5.23, speed: 0.96, op: 0.90, veil: 0.0 },
  ];

  const disposables = [];
  for (const s of curtainSpecs) {
    const built = buildBernoulliWaterfallGeo({
      xCenter: s.xCenter,
      zTop: s.zTop,
      yTop: s.yTop,
      yBot: s.yBot,
      topWidth: s.topWidth,
      v0Core: s.v0Core,
      vy0: s.vy0,
      widthSpread: s.widthSpread,
      layerOffsetZ: s.layerOffsetZ,
      fluteAmp: s.fluteAmp,
      fluteSeed: s.seed,
    });
    const mat = makeBernoulliCurtainMat(s.yTop, s.yBot, s.seed, s.speed, s.op, s.veil);
    const mesh = new THREE.Mesh(built.geo, mat);
    mesh.renderOrder = s.veil > 0.5 ? 15 : 14;
    group.add(mesh);
    disposables.push(built.geo, mat);
  }

  // 1A. 3D CHURNING HYDRAULIC-JUMP IMPACT FOAM MOUNDS (Grand Waterfall Plunge + Mid-Ledge Bounce + Estuary Plunge!)
  // Replaces flat water impact cut-lines with dynamically boiling 3D aerated foam domes!
  {
    const moundMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uCcdNoise: { value: ccdNoiseTex },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vUv;
        void main() {
          vec3 p = position;
          float r = uv.y;
          float ang = uv.x * 6.28318;
          // Smooth organic churning boil displacement (ZERO spiky triangular mountain peaks!)
          float lobe = sin(ang * 3.0 + uTime * 2.6) * 0.14 + cos(ang * 5.0 - uTime * 4.2 + r * 4.0) * 0.10;
          float surge = sin(r * 7.5 - uTime * 6.4 + lobe * 2.0) * 0.14;
          p.y += (surge + lobe * 0.45) * (1.0 - smoothstep(0.45, 1.0, r));
          p.y = max(p.y, -0.06);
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
        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        const vec3 CCD_SUN = normalize(vec3(-0.383, 0.857, 0.343));
        const vec3 CCD_SUNC = vec3(1.52, 1.46, 1.34);

        void main() {
          if (uCamPos.y < -0.35) discard;
          float r = vUv.y;
          float t = uTime;
          vec2 p = vWPos.xz;
          float n1 = texture(uCcdNoise, p * 0.26 + vec2(0.0, -t * 0.85)).b;
          float n2 = texture(uCcdNoise, p * 0.68 + vec2(t * 0.38, -t * 1.35)).a;
          float n3 = texture(uCcdNoise, vec2(vUv.x * 5.0, r * 3.8 - t * 1.65)).b;

          // Ragged frothy cellular lace cutout + vertical waterline feather (ZERO hard rear seam from overhead!)
          float cellLace = pow(1.0 - abs(n1 * 2.0 - 1.0), 1.35) * 0.55 + n2 * 0.45;
          float billow = n1 * 0.36 + n2 * 0.36 + n3 * 0.34 + cellLace * 0.28;
          float radialFade = (1.0 - ss(0.14, 0.84, r + (n1 - 0.5) * 0.72 + (n2 - 0.5) * 0.42));
          float zFeather = ss(-491.6, -489.2, vWPos.z);
          float alpha = clamp(radialFade * zFeather * ss(0.46, 0.92, billow) * 0.80, 0.0, 0.80);
          if (alpha < 0.015) discard;

          vec3 V = normalize(uCamPos - vWPos);
          vec3 N = normalize(vNorm + vec3((n2 - 0.5) * 0.95, 0.22, (n1 - 0.5) * 0.95));
          vec3 fdSunDir = normalize(vec3(-0.4702, 0.0993, -0.8769));
          vec3 actSunDir = normalize(mix(CCD_SUN, fdSunDir, uForestDrive));
          vec3 wfSun = mix(vec3(1.36, 1.38, 1.42), vec3(1.56, 1.24, 0.94), uForestDrive);
          float ndl = max(dot(N, actSunDir) * 0.56 + 0.44, 0.0);
          float topLight = clamp(vNorm.y * 0.55 + 0.45, 0.0, 1.0);
          float mie = pow(max(dot(-V, actSunDir), 0.0), 3.6) * 0.34;

          // Crisp luminous whitewater splash boil (NEVER dark muddy grey spikes!)
          vec3 shadowBase = mix(vec3(0.56, 0.66, 0.72), vec3(0.58, 0.54, 0.52), uForestDrive) * (0.72 + 0.32 * ndl);
          vec3 foamTop = vec3(0.98, 0.99, 1.0) * wfSun * (0.68 + 0.38 * ndl * topLight);
          vec3 col = mix(shadowBase, foamTop, ss(0.22, 0.74, billow * 0.78 + topLight * 0.40));
          col += wfSun * mie;

          float dist = length(uCamPos - vWPos);
          col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
          vec3 skyH = mix(mix(vec3(0.46, 0.72, 0.88), vec3(0.72, 0.44, 0.22), uForestDrive), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          float haze = 1.0 - exp(-dist * mix(0.0016, 0.0038, uStorm));
          col = mix(col, skyH, haze * mix(0.42, 0.90, uStorm));
          fragColor = vec4(col, alpha);
        }
      `,
    });
    attachSharedUniforms(moundMat, sharedUniforms);
    disposables.push(moundMat);

    // Unified wide ragged boiling whitewater crash apron + subtle mid-ledge splashes (ZERO separate round snowball blobs!)
    const moundSpecs = [
      [0.4, -0.1, -488.2, 12.6, 4.4, 2.05],
      [-4.7, 11.4, -492.4, 3.0, 1.5, 0.95],
      [0.8, 10.2, -492.0, 3.4, 1.7, 1.10],
      [6.0, 11.6, -492.2, 2.8, 1.5, 0.90],
      [-24.2, -0.08, -144.4, 4.8, 2.8, 1.35],
    ];
    for (const [mx, my, mz, rx, rz, mh] of moundSpecs) {
      const mGeo = buildHydraulicJumpMoundGeo(mx, my, mz, rx, rz, mh);
      const mMesh = new THREE.Mesh(mGeo, moundMat);
      mMesh.renderOrder = 15;
      group.add(mMesh);
      disposables.push(mGeo);
    }
  }

  // 1B. ELEVATED MIRROR-EMERALD ALPINE HEADWATERS LAKE (y = 25.45m, z ∈ [-648, -518])
  // Crystal alpine glacial depth absorption + wind ripples + sunset Fresnel sky reflection + outflow current funnel!
  {
    const lSegX = 96;
    const lSegZ = 80;
    const lVx = lSegX + 1;
    const lVz = lSegZ + 1;
    const lPos = new Float32Array(lVx * lVz * 3);
    const lBed = new Float32Array(lVx * lVz);
    for (let iz = 0; iz <= lSegZ; iz++) {
      const z = lerp(-656.0, -518.0, iz / lSegZ);
      for (let ix = 0; ix <= lSegX; ix++) {
        const x = lerp(-152.0, 114.0, ix / lSegX);
        const k = iz * lVx + ix;
        lPos[k * 3 + 0] = x;
        lPos[k * 3 + 1] = ALPINE_LAKE_Y;
        lPos[k * 3 + 2] = z;
        lBed[k] = okinawaHeight(x, z);
      }
    }
    const lIdx = [];
    for (let iz = 0; iz < lSegZ; iz++) {
      for (let ix = 0; ix < lSegX; ix++) {
        const a = iz * lVx + ix;
        const b = a + 1;
        const c = a + lVx;
        const d = c + 1;
        // Skip dry terrain quads far outside shoreline for max GPU speed
        if (
          lBed[a] > ALPINE_LAKE_Y + 0.8 &&
          lBed[b] > ALPINE_LAKE_Y + 0.8 &&
          lBed[c] > ALPINE_LAKE_Y + 0.8 &&
          lBed[d] > ALPINE_LAKE_Y + 0.8
        ) {
          continue;
        }
        lIdx.push(a, c, b, b, c, d);
      }
    }
    const lakeGeo = new THREE.BufferGeometry();
    lakeGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3));
    lakeGeo.setAttribute('aBedY', new THREE.BufferAttribute(lBed, 1));
    lakeGeo.setIndex(lIdx);

    const lakeMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uCcdNoise: { value: ccdNoiseTex },
      },
      vertexShader: /* glsl */ `
        in float aBedY;
        uniform float uTime;
        out vec3 vWPos;
        out float vBedY;
        void main() {
          vec3 p = position;
          float wave = sin(p.x * 0.36 + uTime * 1.4) * cos(p.z * 0.28 - uTime * 1.1) * 0.035;
          p.y += wave;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          vBedY = aBedY;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${MEDIUM_GLSL}

        uniform sampler2D uCcdNoise;
        in vec3 vWPos;
        in float vBedY;
        layout(location = 0) out vec4 fragColor;

        const vec3 CCD_SUN = normalize(vec3(-0.383, 0.857, 0.343));
        const vec3 CCD_SUNC = vec3(1.52, 1.46, 1.34);

        void main() {
          float depth = ${ALPINE_LAKE_Y.toFixed(2)} - vBedY;
          if (depth < -0.04) discard;
          // Feather out smoothly inside the rapids chute throat (z > -525.5) AND where the NW Glacial Inflow River enters (z < -608)!
          float rapidsFade = 1.0 - ss(-526.2, -523.0, vWPos.z) * (1.0 - ss(8.5, 16.5, abs(vWPos.x - 1.5)));
          float inflowFade = 1.0 - (1.0 - ss(-614.0, -604.0, vWPos.z)) * (1.0 - ss(18.0, 34.0, abs(vWPos.x + 64.0)));
          float joinMask = rapidsFade * inflowFade;
          if (joinMask < 0.01) discard;

          vec2 p = vWPos.xz;
          float t = uTime;
          // Gently accelerating outflow pull toward the rapids outlet at (1.2, -525.0)
          vec2 toThroat = vec2(1.2, -524.0) - p;
          float throatProx = exp(-dot(toThroat, toThroat) / 520.0);
          vec2 flowDir = normalize(toThroat + vec2(0.0, 0.001));
          vec2 uv1 = p * 0.085 - flowDir * t * (0.04 + 0.14 * throatProx) + vec2(t * 0.018, -t * 0.012);
          vec2 uv2 = p * 0.21 + vec2(-t * 0.024, t * 0.032) - flowDir * t * (0.06 + 0.22 * throatProx);

          vec4 n1 = texture(uCcdNoise, uv1);
          vec4 n2 = texture(uCcdNoise, uv2);
          vec3 N = normalize(vec3(
            (n1.r - 0.5) * 0.26 + (n2.r - 0.5) * 0.18,
            1.0,
            (n1.g - 0.5) * 0.26 + (n2.g - 0.5) * 0.18
          ));
          vec3 V = normalize(uCamPos - vWPos);

          // PHYSICAL UNDERWATER SNELL'S WINDOW + TOTAL INTERNAL REFLECTION when diving below Alpine Lake surface!
          if (uCamPos.y < ${ALPINE_LAKE_Y.toFixed(2)} - 0.03) {
            vec3 Nu = normalize(vec3(-N.x * 1.45, -1.0, -N.z * 1.45));
            float cosU = max(dot(Nu, V), 0.0);
            // Critical angle ~48.6 deg -> cos(48.6°) ≈ 0.66
            float snell = ss(0.54, 0.78, cosU);
            vec3 skyRefr = mix(vec3(0.42, 0.86, 0.96), vec3(0.95, 0.84, 0.64), uForestDrive * 0.45);
            vec3 sunGlintDir = normalize(vec3(-0.32, 0.91, -0.26));
            float sunDisc = pow(max(dot(-V, sunGlintDir), 0.0), 42.0) * 2.2 * snell;
            float rippleSparkle = pow(max(dot(Nu, normalize(V - sunGlintDir)), 0.0), 32.0) * 1.35 * snell;
            vec3 tirCol = mix(vec3(0.018, 0.26, 0.28), vec3(0.055, 0.46, 0.44), clamp(n1.b * 0.6 + n2.a * 0.5, 0.0, 1.0));
            vec3 underCol = mix(tirCol, skyRefr, snell) + vec3(1.0, 0.96, 0.84) * (sunDisc + rippleSparkle);
            underCol = fog(underCol, vWPos);
            float uAlpha = clamp(mix(0.88, 0.56, snell) * ss(-0.02, 0.22, depth) * joinMask, 0.0, 0.95);
            fragColor = vec4(underCol, uAlpha);
            return;
          }

          float ndv = max(dot(N, V), 0.0);
          float fres = 0.035 + 0.965 * pow(1.0 - ndv, 4.4);

          // Crystal Alpine Glacial Water Absorption: warm sandy jade shallows -> glowing turquoise -> deep pine emerald!
          float dNorm = clamp(depth / 6.5, 0.0, 1.0);
          vec3 shallowCol = vec3(0.11, 0.44, 0.42);
          vec3 midCol = vec3(0.035, 0.27, 0.30);
          vec3 deepCol = vec3(0.014, 0.11, 0.15);
          vec3 waterCol = mix(mix(shallowCol, midCol, ss(0.05, 0.42, dNorm)), deepCol, ss(0.35, 0.95, dNorm));

          // Sunlit sky & golden sunset reflections + dark pine treeline bounce
          vec3 fdSunDir = normalize(vec3(-0.4702, 0.0993, -0.8769));
          vec3 actSunDir = normalize(mix(CCD_SUN, fdSunDir, uForestDrive));
          vec3 actSunCol = mix(CCD_SUNC, vec3(3.15, 1.52, 0.58), uForestDrive);
          vec3 R = reflect(-V, N);
          vec3 skyDay = mix(vec3(0.24, 0.54, 0.80), vec3(0.08, 0.24, 0.46), clamp(R.y, 0.0, 1.0));
          vec3 skySunset = mix(vec3(0.68, 0.40, 0.22), vec3(0.16, 0.22, 0.36), clamp(R.y, 0.0, 1.0));
          vec3 reflCol = mix(skyDay, skySunset, uForestDrive);
          // Subtle shoreline pine reflection darkening near banks
          float bankDark = 1.0 - ss(0.2, 3.2, depth) * 0.35;
          reflCol *= mix(1.0, 0.58, bankDark * 0.55);

          vec3 col = mix(waterCol, reflCol, clamp(fres * 0.82, 0.0, 0.92));

          // Specular sun glints on ripples
          vec3 H = normalize(V + actSunDir);
          float spec = pow(max(dot(N, H), 0.0), 160.0) * 1.35 + pow(max(dot(N, H), 0.0), 28.0) * 0.16;
          col += actSunCol * spec;

          // Delicate foaming shoreline lap & laminar outflow current streaks entering the rapids chute!
          float shoreFoam = (1.0 - ss(0.04, 0.58, depth)) * ss(0.28, 0.72, n1.b * 0.55 + n2.a * 0.65) * 0.65;
          float drawStreaks = throatProx * ss(0.46, 0.84, n2.b * 0.6 + n1.a * 0.55) * 0.48;
          vec3 foamCol = vec3(0.92, 0.97, 1.0) * mix(vec3(1.0), vec3(1.12, 0.90, 0.72), uForestDrive);
          col = mix(col, foamCol, clamp(shoreFoam + drawStreaks, 0.0, 0.88));

          float alpha = ss(-0.02, 0.22, depth) * mix(0.76, 0.97, ss(0.15, 2.2, depth)) * joinMask;
          alpha = clamp(alpha + shoreFoam * 0.35, 0.0, 0.98) * joinMask;

          float dist = length(uCamPos - vWPos);
          col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
          vec3 skyH = mix(mix(vec3(0.26, 0.56, 0.80), vec3(0.68, 0.42, 0.20), uForestDrive), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          float haze = clamp((1.0 - exp(-max(0.0, dist - 14.0) * 0.0014)) * 0.76 + ss(520.0, 960.0, dist) * 0.95, 0.0, 1.0);
          col = mix(col, skyH, haze);

          fragColor = vec4(col, alpha);
        }
      `,
    });
    attachSharedUniforms(lakeMat, sharedUniforms);
    const lakeMesh = new THREE.Mesh(lakeGeo, lakeMat);
    lakeMesh.frustumCulled = false;
    lakeMesh.renderOrder = 12;
    group.add(lakeMesh);
    disposables.push(lakeGeo, lakeMat);
  }

  // 1D. EXTENDED 464m NW GLACIAL MELTWATER INFLOW RIVER (z = -1058 -> -592) POURING INTO THE ELEVATED ALPINE LAKE!
  // Winds deep into the -28.2° golden sunset mountain pass behind interlocking forested spurs, tapering cleanly into sunset mist!
  {
    const iSegZ = 144;
    const iSegX = 44;
    const iVx = iSegX + 1;
    const iVz = iSegZ + 1;
    const iPos = new Float32Array(iVx * iVz * 3);
    const iUv = new Float32Array(iVx * iVz * 2); // u = lateral [-1..+1], v = flow progress [0 deep in misty sunset pass -> 1 at lake delta]
    const iDepth = new Float32Array(iVx * iVz);
    const iSlope = new Float32Array(iVx * iVz);

    for (let iz = 0; iz <= iSegZ; iz++) {
      const vf = iz / iSegZ;
      const z = lerp(-1068.0, -592.0, vf);
      const cx = inflowCenterX(z);
      const hw = inflowHalfWidth(z) + 3.0;
      const wy = inflowSurfaceY(z);
      const slope = clamp((inflowSurfaceY(z - 1.5) - inflowSurfaceY(z + 1.5)) / 3.0, 0.0, 1.5);
      for (let ix = 0; ix <= iSegX; ix++) {
        const u = (ix / iSegX) * 2.0 - 1.0;
        const x = cx + u * hw;
        const k = iz * iVx + ix;
        iPos[k * 3 + 0] = x;
        iPos[k * 3 + 1] = wy;
        iPos[k * 3 + 2] = z;
        iUv[k * 2 + 0] = u;
        iUv[k * 2 + 1] = vf;
        iDepth[k] = wy - okinawaHeight(x, z);
        iSlope[k] = slope;
      }
    }
    const iIdx = [];
    for (let iz = 0; iz < iSegZ; iz++) {
      for (let ix = 0; ix < iSegX; ix++) {
        const a = iz * iVx + ix;
        const b = a + 1;
        const c = a + iVx;
        const d = c + 1;
        iIdx.push(a, c, b, b, c, d);
      }
    }
    const inflowGeo = new THREE.BufferGeometry();
    inflowGeo.setAttribute('position', new THREE.BufferAttribute(iPos, 3));
    inflowGeo.setAttribute('uv', new THREE.BufferAttribute(iUv, 2));
    inflowGeo.setAttribute('aDepth', new THREE.BufferAttribute(iDepth, 1));
    inflowGeo.setAttribute('aSlope', new THREE.BufferAttribute(iSlope, 1));
    inflowGeo.setIndex(iIdx);
    inflowGeo.computeVertexNormals();

    const inflowRockVecs = INFLOW_BOULDERS.map(
      (ib) => new THREE.Vector4(inflowCenterX(ib.z) + ib.xOff, ib.z, ib.r, ib.hOff)
    );

    const inflowMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uCcdNoise: { value: ccdNoiseTex },
        uInflowRocks: { value: inflowRockVecs },
      },
      vertexShader: /* glsl */ `
        in float aDepth;
        in float aSlope;
        uniform float uTime;
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vFlowUv;
        out float vDepth;
        out float vSlope;
        void main() {
          vec3 p = position;
          float wave = sin(uv.y * 56.0 - uTime * 3.8 + uv.x * 5.0) * (0.04 + aSlope * 0.14) * smoothstep(0.0, 0.4, aDepth);
          p.y += wave;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * normal);
          vFlowUv = uv;
          vDepth = aDepth;
          vSlope = aSlope;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${MEDIUM_GLSL}

        uniform sampler2D uCcdNoise;
        uniform vec4 uInflowRocks[14];
        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vFlowUv;
        in float vDepth;
        in float vSlope;
        layout(location = 0) out vec4 fragColor;

        const vec3 CCD_SUN = normalize(vec3(-0.383, 0.857, 0.343));
        const vec3 CCD_SUNC = vec3(1.52, 1.46, 1.34);

        void main() {
          if (vDepth < -0.06) discard;
          float lat = vFlowUv.x;
          float vf = vFlowUv.y; // 0 = far vanishing sunset pass -> 1 = Alpine Lake NW delta
          float t = uTime;
          vec2 p = vWPos.xz;

          // Bernoulli shallow-water flow acceleration over braided glacial shoals & riffle bars!
          float shallowAccel = 1.0 + (1.0 - ss(0.4, 2.2, vDepth)) * 0.55 + vSlope * 2.2;
          float adv = t * 0.42 * shallowAccel;
          vec2 fUv1 = vec2(lat * 3.4, vf * 32.0 - adv * 1.4);
          vec2 fUv2 = vec2(lat * 6.8 + sin(vf * 42.0 - adv * 2.0) * 0.14, vf * 64.0 - adv * 2.6);
          vec4 nA = texture(uCcdNoise, fUv1);
          vec4 nB = texture(uCcdNoise, fUv2);

          // Physical bow ripples & foaming wakes around all 14 mid-river glacial riffle boulders!
          float rockWake = 0.0;
          for (int i = 0; i < 14; i++) {
            vec4 rk = uInflowRocks[i];
            float dx = p.x - rk.x;
            float dz = p.y - rk.y; // +z flows downstream toward Alpine Lake!
            float d = length(vec2(dx, dz));
            float bow = exp(-pow((d - rk.z * 0.96) / (rk.z * 0.48), 2.0)) * (0.45 + 0.75 * ss(rk.z * 0.8, -rk.z * 0.9, dz));
            if (dz > -0.5 && dz < 11.0) {
              float armX = rk.z * 0.72 + max(dz, 0.0) * 0.30;
              float vArm = exp(-pow((abs(dx) - armX) / (0.65 + dz * 0.14), 2.0));
              rockWake += vArm * ss(-0.4, 0.8, dz) * exp(-max(dz, 0.0) * 0.22) * (0.45 + 0.65 * nB.a);
            }
            rockWake += bow * (0.55 + 0.55 * nB.b);
          }

          float riffleFoam = ss(0.025, 0.14, vSlope) * ss(0.32, 0.80, nA.b * 0.55 + nB.b * 0.65) * 0.76;
          float shoalRipple = (1.0 - ss(0.18, 1.05, vDepth)) * ss(0.35, 0.78, nA.b * 0.5 + nB.a * 0.65) * 0.52;
          float currentStreaks = ss(0.48, 0.86, nA.b * 0.52 + nB.b * 0.56) * (0.28 * (1.0 - ss(0.92, 1.0, vf)));
          float foam = clamp(riffleFoam + shoalRipple + rockWake * 0.88 + currentStreaks, 0.0, 0.95);

          vec3 N = normalize(vNorm + vec3(
            (nA.r - 0.5) * 0.34 + (nB.r - 0.5) * 0.24,
            0.0,
            (nA.g - 0.5) * 0.34 + (nB.g - 0.5) * 0.24
          ));
          vec3 V = normalize(uCamPos - vWPos);

          // Underwater Snell's Window + TIR when diving inside the NW Glacial Meltwater Inflow River!
          if (uCamPos.y < vWPos.y - 0.03) {
            vec3 Nu = normalize(vec3(-N.x * 1.4, -1.0, -N.z * 1.4));
            float snell = ss(0.54, 0.78, max(dot(Nu, V), 0.0));
            vec3 tirCol = vec3(0.032, 0.34, 0.36) * (0.7 + 0.5 * nB.b);
            vec3 skyRefr = vec3(0.55, 0.90, 0.98);
            vec3 uCol = fog(mix(tirCol, skyRefr, snell) + vec3(0.95) * foam * 0.35, vWPos);
            float uA = clamp(mix(0.88, 0.58, snell) * ss(-0.04, 0.26, vDepth) * (1.0 - ss(0.92, 1.0, vf)), 0.0, 0.94);
            if (uA < 0.015) discard;
            fragColor = vec4(uCol, uA);
            return;
          }

          float ndv = max(dot(N, V), 0.0);
          float fres = 0.04 + 0.96 * pow(1.0 - ndv, 4.0);

          // Authentic glacial rock-flour turquoise transitioning cleanly into Alpine Lake emerald at delta,
          // catching fiery molten-gold sunset Fresnel glare down the winding mountain pass!
          float dNorm = clamp(vDepth / 3.2, 0.0, 1.0);
          vec3 glacialTurq = mix(vec3(0.14, 0.48, 0.48), vec3(0.042, 0.28, 0.33), ss(0.08, 0.85, dNorm));
          vec3 fdSunDir = normalize(vec3(-0.4702, 0.0993, -0.8769));
          vec3 actSunDir = normalize(mix(CCD_SUN, fdSunDir, uForestDrive));
          vec3 actSunCol = mix(CCD_SUNC, vec3(3.35, 1.62, 0.62), uForestDrive);
          vec3 R = reflect(-V, N);
          float rSunDot = max(0.0, dot(R, fdSunDir));
          vec3 skyDay = mix(vec3(0.24, 0.54, 0.80), vec3(0.08, 0.24, 0.46), clamp(R.y, 0.0, 1.0));
          vec3 skySunset = mix(vec3(0.84, 0.50, 0.24), vec3(0.18, 0.24, 0.40), clamp(R.y, 0.0, 1.0))
            + vec3(1.45, 0.86, 0.36) * pow(rSunDot, 4.0) * 0.65;
          vec3 reflCol = mix(skyDay, skySunset, uForestDrive);

          vec3 col = mix(glacialTurq, reflCol, clamp(fres * 0.84, 0.0, 0.93));
          vec3 H = normalize(V + actSunDir);
          float spec = pow(max(dot(N, H), 0.0), 140.0) * 1.55 + pow(max(dot(N, H), 0.0), 22.0) * 0.28;
          col += actSunCol * spec;

          vec3 foamCol = vec3(0.92, 0.97, 1.0) * mix(vec3(1.0), vec3(1.16, 0.92, 0.72), uForestDrive);
          col = mix(col, foamCol, ss(0.16, 0.82, foam));

          // Seamless feathering into Alpine Lake delta (vf 0.92..1.0), dry riverbanks (vDepth), and far golden sunset pass mist (vf 0..0.18)!
          float deltaJoin = 1.0 - ss(0.92, 1.0, vf);
          float valleyFade = ss(0.0, 0.18, vf);
          float bankJoin = ss(-0.04, 0.26, vDepth) * (1.0 - ss(0.88, 1.0, abs(lat)));
          float alpha = clamp(mix(0.82, 0.97, ss(0.15, 1.4, vDepth)) * deltaJoin * valleyFade * bankJoin + foam * 0.25 * bankJoin * deltaJoin * valleyFade, 0.0, 0.97);
          if (alpha < 0.015) discard;

          float dist = length(uCamPos - vWPos);
          vec3 viewDir = normalize(vWPos - uCamPos);
          float fdU = max(0.0, dot(viewDir, fdSunDir));
          float fdA = length(viewDir - fdSunDir);
          vec3 fdMistCol = vec3(0.16, 0.24, 0.40) * 0.38 + vec3(0.84, 0.46, 0.16) * (0.38 + 0.92 * pow(fdU, 5.0) + 1.85 * exp(-fdA * 5.2)) * 0.70;
          col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
          vec3 skyH = mix(mix(vec3(0.26, 0.56, 0.80), fdMistCol, uForestDrive), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          // Dissolve smoothly into golden sunset pass mist as vf -> 0 (ZERO blunt end cutoff — true vanishing point!)
          float passMist = (1.0 - ss(0.02, 0.34, vf)) * 0.92;
          float haze = clamp(max((1.0 - exp(-max(0.0, dist - 14.0) * 0.00145)) * 0.78 + ss(460.0, 920.0, dist) * 0.95, passMist), 0.0, 0.985);
          col = mix(col, skyH, haze);

          fragColor = vec4(col, alpha);
        }
      `,
    });
    attachSharedUniforms(inflowMat, sharedUniforms);
    const inflowMesh = new THREE.Mesh(inflowGeo, inflowMat);
    inflowMesh.frustumCulled = false;
    inflowMesh.renderOrder = 12;
    group.add(inflowMesh);
    disposables.push(inflowGeo, inflowMat);
  }

  // 1C. ULTRA-REALISTIC 30m BOULDER-STREWN WHITEWATER RAPIDS SPILLWAY CHUTE (z = -527.5 -> -494.1)
  // Physically connects the Elevated Alpine Lake (y=25.45m) down 3 basalt cascades, churning around all 12 uRapidsRocks[12]
  // with standing hydraulic pillow waves & V-shaped foam wakes, rolling seamlessly over the waterfall lip into the vertical curtain!
  {
    const rSegZ = 64;
    const rSegX = 48;
    const rVx = rSegX + 1;
    const rVz = rSegZ + 1;
    const rPos = new Float32Array(rVx * rVz * 3);
    const rUv = new Float32Array(rVx * rVz * 2); // u = lateral [-1..+1], v = flow progress [0 at lake .. 1 at waterfall lip]
    const rSlope = new Float32Array(rVx * rVz);
    for (let iz = 0; iz <= rSegZ; iz++) {
      const vf = iz / rSegZ;
      const z = lerp(-527.5, -494.1, vf);
      const cx = rapidsCenterX(z);
      const hw = rapidsHalfWidth(z) + 1.15;
      const wy = rapidsSurfaceY(z);
      const wyPrev = rapidsSurfaceY(z - 0.6);
      const wyNext = rapidsSurfaceY(z + 0.6);
      const slope = clamp((wyPrev - wyNext) / 1.2, 0.0, 2.5);
      for (let ix = 0; ix <= rSegX; ix++) {
        const u = (ix / rSegX) * 2.0 - 1.0; // -1..+1
        const x = cx + u * hw;
        const k = iz * rVx + ix;
        // Slight convex hydraulic crown in the fast center throat!
        const crown = (1.0 - u * u) * 0.14 * smoothstep(0.08, 0.92, vf);
        rPos[k * 3 + 0] = x;
        rPos[k * 3 + 1] = wy + crown;
        rPos[k * 3 + 2] = z;
        rUv[k * 2 + 0] = u;
        rUv[k * 2 + 1] = vf;
        rSlope[k] = slope;
      }
    }
    const rIdx = [];
    for (let iz = 0; iz < rSegZ; iz++) {
      for (let ix = 0; ix < rSegX; ix++) {
        const a = iz * rVx + ix;
        const b = a + 1;
        const c = a + rVx;
        const d = c + 1;
        rIdx.push(a, c, b, b, c, d);
      }
    }
    const rapidsGeo = new THREE.BufferGeometry();
    rapidsGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
    rapidsGeo.setAttribute('uv', new THREE.BufferAttribute(rUv, 2));
    rapidsGeo.setAttribute('aSlope', new THREE.BufferAttribute(rSlope, 1));
    rapidsGeo.setIndex(rIdx);
    rapidsGeo.computeVertexNormals();

    const rapidsRockVecs = RAPIDS_BOULDERS.map(
      (rb) => new THREE.Vector4(rapidsCenterX(rb.z) + rb.xOff, rb.z, rb.r, rb.hOff)
    );

    const rapidsMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uCcdNoise: { value: ccdNoiseTex },
        uRapidsRocks: { value: rapidsRockVecs },
      },
      vertexShader: /* glsl */ `
        in float aSlope;
        uniform float uTime;
        uniform vec4 uRapidsRocks[12];
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vFlowUv;
        out float vSlope;
        out float vSurge;

        void main() {
          vec3 p = position;
          float vf = uv.y;
          float lat = abs(uv.x);
          float t = uTime;

          // Dynamic fast-advecting standing hydraulic haystacks & cascade surges!
          float speed = mix(2.2, 6.2, vf);
          float h1 = sin(p.z * 1.15 - t * speed + sin(p.x * 0.72) * 1.4);
          float h2 = cos(p.z * 2.35 - t * (speed * 1.38) - p.x * 0.95);
          float haystack = (h1 * 0.6 + h2 * 0.4) * (0.09 + aSlope * 0.24) * (1.0 - smoothstep(0.75, 1.0, lat));

          // Physical hydraulic water pile-up directly on the UPSTREAM face of every mid-stream boulder!
          float rockSurge = 0.0;
          for (int i = 0; i < 12; i++) {
            vec4 rk = uRapidsRocks[i];
            float dx = p.x - rk.x;
            float dz = p.z - rk.y; // negative = upstream, positive = downstream
            float d = length(vec2(dx, dz));
            // Standing bow pillow right upstream (dz ∈ [-r*1.8 .. +0.3]) — strictly ascending smoothstep for Metal safety!
            float bow = exp(-pow((d - rk.z * 0.92) / (rk.z * 0.52), 2.0)) * (1.0 - smoothstep(-rk.z * 0.8, rk.z * 0.7, dz));
            // Standing V-wave tail downstream
            float tail = smoothstep(0.0, 1.0, dz) * exp(-dz * 0.30) * exp(-pow(abs(dx) - (rk.z * 0.75 + dz * 0.34), 2.0) / 0.85);
            rockSurge += bow * 0.34 + tail * 0.14;
          }

          p.y += haystack + rockSurge * smoothstep(0.0, 0.15, vf) * (1.0 - smoothstep(0.92, 1.0, vf));

          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * normal);
          vFlowUv = uv;
          vSlope = aSlope;
          vSurge = rockSurge;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${MEDIUM_GLSL}

        uniform sampler2D uCcdNoise;
        uniform vec4 uRapidsRocks[12];
        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vFlowUv;
        in float vSlope;
        in float vSurge;
        layout(location = 0) out vec4 fragColor;

        const vec3 CCD_SUN = normalize(vec3(-0.383, 0.857, 0.343));
        const vec3 CCD_SUNC = vec3(1.52, 1.46, 1.34);

        void main() {
          float lat = vFlowUv.x; // -1..+1 across rapids width
          float vf = vFlowUv.y;  // 0 at Alpine Lake outlet -> 1 over waterfall brink!
          float t = uTime;
          vec2 p = vWPos.xz;

          // Accelerating flow-aligned advection (slow intake 1.8 m/s -> roaring mid-rapids -> 9.5 m/s cliff leap!)
          float vel = mix(0.28, 1.18, vf * vf * 0.7 + vf * 0.3);
          float adv = t * vel;
          vec2 fUv1 = vec2(lat * 2.15, vf * 5.8 - adv * 2.15);
          vec2 fUv2 = vec2(lat * 4.4 + sin(vf * 12.0 - adv * 3.0) * 0.16, vf * 11.5 - adv * 3.65);
          vec2 fUv3 = vec2(p.x * 0.42, p.y * 0.34 - t * 2.4);

          vec4 nA = texture(uCcdNoise, fUv1);
          vec4 nB = texture(uCcdNoise, fUv2);
          vec4 nC = texture(uCcdNoise, fUv3);

          // Stepped rock-ledge hydraulic drop foam (3 intense tumbling whitewater shelves + roaring brink acceleration!)
          float dropFoam = ss(0.06, 0.36, vSlope) * (0.58 + 0.62 * nB.b);
          float brinkBoil = ss(0.76, 0.96, vf) * (0.62 + 0.55 * nA.a + 0.45 * nB.b);

          // Exact physical boulder interaction: blinding-white upstream hydraulic pillow + trailing V-shaped foam wake!
          float boulderFoam = 0.0;
          float wakeLines = 0.0;
          for (int i = 0; i < 12; i++) {
            vec4 rk = uRapidsRocks[i];
            float dx = p.x - rk.x;
            float dz = p.y - rk.y; // +z is downstream toward waterfall!
            float d = length(vec2(dx, dz));
            // 1) Churning white hydraulic collar & upstream impact pillow!
            float collar = exp(-pow((d - rk.z * 0.98) / (rk.z * 0.44), 2.0));
            float upBias = 0.52 + 0.88 * ss(rk.z * 0.85, -rk.z * 0.9, dz);
            boulderFoam += collar * upBias * (0.62 + 0.58 * nB.b);
            // 2) Twin V-shaped aerated whitewater wake arms trailing 6..9m downstream!
            if (dz > -0.4 && dz < 9.5) {
              float armX = rk.z * 0.72 + max(dz, 0.0) * 0.36;
              float vArm = exp(-pow((abs(dx) - armX) / (0.48 + dz * 0.14), 2.0));
              float coreEddy = exp(-pow(dx / (rk.z * 0.78 + dz * 0.16), 2.0)) * 0.58;
              float lenFade = ss(-0.35, 0.55, dz) * exp(-max(dz, 0.0) * 0.24);
              wakeLines += (vArm * 1.15 + coreEddy) * lenFade * (0.50 + 0.75 * nB.a);
            }
          }

          // Turbulent center-stream foam streaks & lacy bank-scraping eddy froth (balanced so deep emerald water channels stay crystal clear!)
          float streamStreaks = ss(0.46, 0.86, nA.b * 0.52 + nB.b * 0.58 + nC.a * 0.28) * (0.24 + 0.56 * vf);
          float bankTurbulence = ss(0.68, 0.94, abs(lat)) * (0.42 + 0.72 * nB.a) * ss(0.05, 0.18, vf);

          float whitewater = clamp(
            streamStreaks * 0.44 +
            dropFoam * 0.62 +
            brinkBoil * 0.88 +
            boulderFoam * 1.12 +
            wakeLines * 0.76 +
            bankTurbulence * 0.56 +
            vSurge * 0.95,
            0.0,
            1.0
          );
          float foamMask = ss(0.32, 0.86, whitewater);

          // Perturbed rushing water normal for sparkling specular highlights
          vec3 N = normalize(vNorm + vec3(
            (nA.r - 0.5) * 0.55 + (nB.r - 0.5) * 0.42,
            0.0,
            (nA.g - 0.5) * 0.55 + (nB.g - 0.5) * 0.42
          ));
          vec3 V = normalize(uCamPos - vWPos);
          vec3 fdSunDir = normalize(vec3(-0.4702, 0.0993, -0.8769));
          vec3 actSunDir = normalize(mix(CCD_SUN, fdSunDir, uForestDrive));
          vec3 actSunCol = mix(CCD_SUNC, vec3(2.85, 1.48, 0.64), uForestDrive);
          float ndl = max(dot(N, actSunDir) * 0.55 + 0.45, 0.0);
          float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);

          // Deep glacial emerald-teal rushing troughs -> aerated turquoise -> blinding sunlit whitewater crests!
          vec3 rushEmerald = mix(vec3(0.025, 0.24, 0.30), vec3(0.05, 0.20, 0.25), uForestDrive) * (0.72 + 0.48 * ndl);
          vec3 aeroAqua = vec3(0.24, 0.62, 0.68) * (0.76 + 0.42 * ndl);
          vec3 crestWhite = vec3(0.94, 0.98, 1.0) * mix(CCD_SUNC, vec3(1.65, 1.18, 0.78), uForestDrive) * (0.66 + 0.38 * ndl);

          vec3 col = mix(rushEmerald, aeroAqua, ss(0.14, 0.56, whitewater));
          col = mix(col, crestWhite, foamMask);

          vec3 H = normalize(V + actSunDir);
          float spec = pow(max(dot(N, H), 0.0), 84.0) * (0.55 + 0.65 * (1.0 - foamMask));
          float glint = pow(max(nC.a, 0.0), 4.0) * 0.45 * ndl;
          col += actSunCol * (spec + glint + fres * 0.24);

          // Seamless edge feathering: blends invisibly into Alpine Lake (vf 0..0.10), rocky banks (|lat| 0.84..1.0), and waterfall curtain (vf 0.94..1.0)!
          float lakeJoin = ss(0.0, 0.11, vf);
          float lipJoin = 1.0 - ss(0.94, 1.0, vf);
          float sideEdge = 1.0 - ss(0.84, 1.0, abs(lat));
          float alpha = clamp(mix(0.80, 0.97, foamMask) * lakeJoin * lipJoin * sideEdge, 0.0, 0.97);
          if (alpha < 0.015) discard;

          float dist = length(uCamPos - vWPos);
          col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
          vec3 skyH = mix(mix(vec3(0.42, 0.68, 0.84), vec3(0.72, 0.44, 0.22), uForestDrive), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
          float haze = 1.0 - exp(-dist * mix(0.0016, 0.0038, uStorm));
          col = mix(col, skyH, haze * mix(0.45, 0.90, uStorm));

          fragColor = vec4(col, alpha);
        }
      `,
    });
    attachSharedUniforms(rapidsMat, sharedUniforms);
    const rapidsMesh = new THREE.Mesh(rapidsGeo, rapidsMat);
    rapidsMesh.frustumCulled = false;
    rapidsMesh.renderOrder = 13;
    group.add(rapidsMesh);
    disposables.push(rapidsGeo, rapidsMat);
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
      fPosArr[idx * 3 + 1] = 0.045;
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

        // A. Houdini Wide-Line Waterfall Plunge Foam Apron with BOUNDED 2-Phase Flowmap Advection (ZERO radial spoke stretching!)
        float ph0 = fract(t * 0.46);
        float ph1 = fract(t * 0.46 + 0.5);
        float phBl = abs(2.0 * ph0 - 1.0);

        vec2 c1 = vec2(clamp(p.x, -27.2, -20.8), -144.6);
        vec2 c2 = vec2(clamp(p.x, -10.5, 10.5), -487.8);
        vec2 v1 = p - c1;
        vec2 v2 = p - c2;
        float d1 = length(v1 * vec2(0.16, 0.22));
        float d2 = length(v2 * vec2(0.088, 0.115));
        float er = min(d1, d2);
        vec2 activeV = d2 < d1 ? v2 : v1;
        // Outward + downstream surge vector (nonzero everywhere -> ZERO pole!)
        vec2 flowDir = normalize(vec2(activeV.x * 0.55, max(activeV.y, 0.0) + 3.2));

        float churn1 = mix(
          texture(uCcdNoise, p * 0.15 - flowDir * ph0 * 0.48).b,
          texture(uCcdNoise, p * 0.15 - flowDir * ph1 * 0.48 + vec2(0.37, 0.61)).b,
          phBl
        );
        float churn2 = mix(
          texture(uCcdNoise, p * 0.36 - flowDir * ph0 * 0.68).a,
          texture(uCcdNoise, p * 0.36 - flowDir * ph1 * 0.68 + vec2(0.53, 0.19)).a,
          phBl
        );
        // Ridged cellular whitewater lace webs (matches Houdini plunge pool foam web!)
        float cellWeb = pow(1.0 - abs(churn1 * 2.0 - 1.0), 1.4) * 0.62 + churn2 * 0.52;
        float boil = exp(-er * er * 1.15) * (0.55 + 0.95 * churn1) * (0.52 + 0.72 * churn2);
        float ring = ss(0.32, 0.80, cellWeb) * ss(0.14, 0.75, er) * exp(-max(er - 0.55, 0.0) * 1.25) * 0.92;

        // Swirling aerated downstream cellular foam plume rushing 36m out of Grand Headwaters Plunge Pool toward Steel Bridge!
        float headTailZ = ss(-489.0, -482.0, p.y) * (1.0 - ss(-464.0, -448.0, p.y));
        float headTailX = exp(-pow(p.x * 0.082, 2.0));
        float headPlumeN = texture(uCcdNoise, p * vec2(0.18, 0.10) + vec2(sin(p.y * 0.14 + churn1 * 2.0) * 0.12, -t * 0.52)).b
          * texture(uCcdNoise, p * 0.46 + vec2(-t * 0.10, -t * 0.84)).a;
        float headTrail = headTailZ * headTailX * ss(0.16, 0.54, headPlumeN) * 0.86;

        // Subtle frothy downstream drift near estuary cascade
        float tailZ = ss(-146.0, -141.0, p.y) * (1.0 - ss(-134.0, -118.0, p.y));
        float tailX = exp(-pow((p.x + 24.0) * 0.16, 2.0));
        float trailN = texture(uCcdNoise, p * vec2(0.16, 0.09) + vec2(0.0, -t * 0.38)).b
          * texture(uCcdNoise, p * 0.42 + vec2(t * 0.08, -t * 0.62)).a;
        float trail = max(headTrail, tailZ * tailX * ss(0.16, 0.56, trailN) * 0.52);

        // B. Delicate Coastal Surf & Breaking Wave Foam hugging beaches & rocky headlands all the way to horizon!
        float wavePush = sin(t * 1.55 + p.x * 0.07 + churn1 * 3.0) * 0.30;
        float shoreBand = exp(-pow((vShoreH + 0.22 + wavePush) * 1.85, 2.0))
          * ss(-2.4, -0.5, vShoreH) * (1.0 - ss(0.35, 0.95, vShoreH));
        float lace = ss(0.24, 0.72, churn1 * 0.55 + churn2 * 0.65);
        float surf = shoreBand * lace * 0.65;

        // Softly mask plunge foam against dry shoreline rocks/cliff wall so there is NEVER a flat polygon cutoff edge!
        float openWaterMask = 1.0 - ss(-0.35, 0.18, vShoreH);
        float alpha = clamp((boil * 1.18 + ring * 0.72 + trail) * openWaterMask + surf, 0.0, 0.92);
        if (alpha < 0.015) discard;

        vec3 baseFoam = mix(vec3(0.46, 0.62, 0.68), vec3(0.46, 0.44, 0.46), uForestDrive);
        vec3 brightFoam = mix(vec3(1.06, 1.10, 1.14), vec3(1.16, 1.02, 0.88), uForestDrive);
        vec3 col = mix(baseFoam, brightFoam, clamp(boil * 0.95 + ring * 0.75 + surf * 0.8 + 0.22, 0.0, 1.0));
        float dist = length(uCamPos - vWPos);
        col *= mix(1.0, 0.24 + uLightning * 0.45, uStorm);
        vec3 skyHorizon = mix(mix(vec3(0.26, 0.56, 0.80), vec3(0.68, 0.42, 0.20), uForestDrive), vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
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

  // 3. 20,000 HOUDINI WHITEWATER PARTICLES (FLIP Falling Clumps + Ballistic Splash Crowns + Billowing Volumetric Base Mist Clouds!)
  const MAX_PARTICLES = 20000;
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
    pPos[i * 3 + 2] = -487;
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
      out float vKind;     // 0 = crisp ballistic splash droplet, 1 = falling Houdini FLIP clump, 2 = billowing volumetric mist cloud
      out float vAlpha;
      out float vSunBoost;
      out vec2 vNoiseSeed;
      out vec3 vWPos;

      float h1(float x) {
        x = fract(x * 517.31 + 0.137);
        x = fract(x * 0.1031);
        x *= x + 33.33;
        return fract(x * (x + x));
      }

      // Exact analytic ballistic integration with aerodynamic drag k:
      //   p(t) = p0 + v0 * ((1 - exp(-k*t)) / k) - (g/k) * (t - (1 - exp(-k*t)) / k) * yHat
      vec3 ballisticDrag(vec3 p0, vec3 v0, float t, float k, float g) {
        float ek = (1.0 - exp(-k * t)) / max(k, 0.001);
        vec3 pos = p0 + v0 * ek;
        pos.y -= (g / max(k, 0.001)) * (t - ek);
        return pos;
      }

      void main() {
        vec4 s = aSeed;
        float t = uTime;

        float u = h1(s.x + s.y * 3.1);
        float v = h1(s.z * 5.7 + s.w);
        float w = h1(s.y * 9.3 + s.x);
        float zPick = h1(s.w * 7.3 + s.x * 13.7);
        vNoiseSeed = vec2(u, v);

        vec3 p;
        float sizeM;
        float al;
        float kind = 0.0;

        if (zPick < 0.28) {
          // A. FREE-FALLING HOUDINI FLIP WATER CLUMPS & BROKEN TENDRILS (exact g = 9.81 m/s^2!)
          //    Spawned directly along the 6 rock-parted Grand Headwaters streams (80%) & Estuary cascade (20%)!
          float isGrand = step(0.20, u);
          // Pick one of our EXACT 5 separated rock-parted stream channels (-9.8, -4.7, +0.8, +6.0, +10.8)
          float slot = floor(w * 5.0);
          float streamX =
            slot < 0.5 ? -9.8 :
            slot < 1.5 ? -4.7 :
            slot < 2.5 ?  0.8 :
            slot < 3.5 ?  6.0 : 10.8;
          float sx = (s.y * 2.0 - 1.0);
          float v0Core = mix(3.2, 3.65, isGrand);
          float v0 = v0Core * (0.86 + 0.28 * s.w);
          float vy0 = mix(1.5, 1.75, isGrand);
          float dropH = mix(15.6, 24.4, isGrand);
          float tMax = (-vy0 + sqrt(vy0 * vy0 + 2.0 * 9.81 * dropH)) / 9.81;
          float age = fract(t / tMax + s.x) * tMax;
          float f = age / tMax;

          float x0 = mix(-24.2 + sx * 2.6, streamX + sx * 1.15, isGrand);
          float y0 = mix(15.6, 24.4, isGrand);
          float z0 = mix(-150.6, -495.8, isGrand);
          float aeroDrag = 0.14 + 0.26 * v;
          p = ballisticDrag(vec3(x0, y0, z0), vec3(sx * (0.35 + 0.55 * v), -vy0, v0), age, aeroDrag, 9.81);
          p.y = max(-0.2, p.y);
          kind = step(0.46, s.z);
          sizeM = kind > 0.5 ? (0.32 + 0.48 * s.w) * (0.65 + 0.55 * f) : (0.042 + 0.080 * s.w);
          al = (kind > 0.5 ? 0.34 : 0.78) * smoothstep(0.03, 0.16, f) * (1.0 - smoothstep(0.84, 1.0, f));
        } else if (zPick < 0.42) {
          // B. WHITEWATER RAPIDS & WATERFALL BRINK SPRAY (30m boulder chute z = -524..-495.2)
          float isMist = step(s.z, 0.36);
          kind = isMist > 0.5 ? 2.0 : 0.0;
          float T = isMist > 0.5 ? (2.4 + 2.2 * v) : (0.65 + 0.65 * v);
          float age = fract(t / T + s.x) * T;
          float f = age / T;
          float rz = mix(-524.0, -495.2, u);
          float rt = clamp((-rz - 496.0) / 32.0, 0.0, 1.0);
          float rCx = sin(rt * 3.5186) * 2.8 - sin(rt * 3.1416) * 0.85;
          float rHw = 5.0 + rt * 2.1 + rt * rt * 5.2;
          float rSurfY = mix(24.52, 25.44, rt);
          float rx = rCx + (s.y - 0.5) * rHw * 1.6;
          if (isMist > 0.5) {
            p = vec3(rx + sin(t * 1.0 + s.w * 18.0) * 0.7, rSurfY + 0.25 + f * (2.6 + 2.4 * w), rz + f * (4.6 + 3.2 * v));
            sizeM = (1.6 + 2.4 * s.w) * (0.55 + 0.85 * f);
            al = 0.085 * smoothstep(0.0, 0.20, f) * (1.0 - smoothstep(0.45, 1.0, f));
          } else {
            p = ballisticDrag(vec3(rx, rSurfY + 0.08, rz), vec3((w - 0.5) * 2.2, 2.2 + 2.8 * s.w, 4.6 + 3.4 * v), age, 0.55, 9.81);
            p.y = max(rSurfY - 0.1, p.y);
            sizeM = 0.042 + 0.078 * s.w * s.w;
            al = 0.72 * smoothstep(0.0, 0.12, f) * (1.0 - smoothstep(0.58, 1.0, f));
          }
        } else {
          // C. TIGHT SCULPTED HOUDINI BASE SPLASH CLOUDS (34%) & EXPLOSIVE IMPACT SPLASH BURSTS (66%)!
          //    Tightly focused around the wet black talus impact rocks (z = -489..-483, height 0..5.2m) so rolling crash
          //    clouds hug the rocky impact base while keeping separated waterfall streams & plunge pool 100% razor-sharp!
          float isHead = step(0.24, h1(s.x * 19.3 + s.z * 7.1));
          float isMist = step(s.z, 0.34);
          kind = isMist > 0.5 ? 2.0 : 0.0;
          float onLedge = step(0.82, u);
          float wfBaseX = mix(-24.2, 0.0, isHead);
          float wfBaseZ = mix(-144.4, -487.4, isHead) - (onLedge > 0.5 ? 4.4 : 0.0);
          float wfSpread = mix(0.82, 1.50, isHead);
          float y0 = onLedge > 0.5 ? mix(7.2, 11.0, isHead) : 0.75;

          if (isMist > 0.5) {
            float T = 2.6 + 2.6 * v;
            float age = fract(t / T + s.x) * T;
            float f = age / T;
            // Cluster mist directly over the 5 active impact spots (x ∈ [-10.5..+10.5]), drifting softly ABOVE rocks!
            float lat = (s.y - 0.5) * (onLedge > 0.5 ? 7.5 : 13.0) * wfSpread;
            float riseH = onLedge > 0.5 ? 2.4 : (2.4 + 3.6 * w);
            float forwardDrift = onLedge > 0.5 ? (2.2 + 2.8 * v) : (2.4 + 5.0 * v);
            p = vec3(
              wfBaseX + lat * (0.76 + 0.28 * f) + sin(t * 0.95 + s.w * 20.0 + f * 3.2) * 0.85,
              y0 + sin(min(f * 1.35, 1.0) * 1.5708) * riseH * (0.45 + 0.55 * (1.0 - f * 0.35)),
              wfBaseZ + pow(f, 0.82) * forwardDrift + cos(t * 0.72 + s.y * 16.0) * 0.65
            );
            sizeM = (1.15 + 1.85 * s.w) * (0.55 + 0.80 * f) * mix(0.82, 1.12, isHead);
            al = (onLedge > 0.5 ? 0.028 : 0.036) * smoothstep(0.0, 0.18, f) * (1.0 - smoothstep(0.38, 1.0, f));
          } else {
            // Explosive high-energy radial ballistic splash crowns bursting off wet talus boulders!
            float T = 0.95 + 1.10 * v;
            float age = fract(t / T + s.x) * T;
            float f = age / T;
            float ang = (s.y - 0.5) * 2.8;
            float lat = (w - 0.5) * (onLedge > 0.5 ? 7.8 : 13.4) * wfSpread;
            float vy0 = (onLedge > 0.5 ? 4.4 : 8.6) * (0.42 + 0.92 * s.w) * mix(0.82, 1.24, isHead);
            float vz0 = (3.8 + 6.8 * v) * mix(0.80, 1.20, isHead);
            float vx0 = sin(ang) * (2.2 + 3.8 * u);
            float dragK = 0.34 + 0.68 * (1.0 - s.w);
            p = ballisticDrag(vec3(wfBaseX + lat, y0, wfBaseZ), vec3(vx0, vy0, vz0), age, dragK, 9.81);
            p.y = max(-0.2, p.y);
            sizeM = 0.036 + 0.072 * s.w * s.w;
            al = 0.78 * smoothstep(0.0, 0.08, f) * (1.0 - smoothstep(0.62, 1.0, f));
          }
        }

        if (uCamPos.y < -0.45) al = 0.0;

        vec4 clip = projectionMatrix * viewMatrix * vec4(p, 1.0);
        gl_Position = clip;
        float dist = max(clip.w, 0.5);
        float maxPx = kind > 1.5 ? 74.0 : kind > 0.5 ? 22.0 : 5.4;
        float minPx = kind > 1.5 ? 6.0 : kind > 0.5 ? 2.2 : 1.2;
        gl_PointSize = clamp((sizeM * uPixelScale) / dist, minPx, maxPx);
        vKind = kind;
        vAlpha = al * smoothstep(1.8, 6.5, dist);
        vSunBoost = 0.78 + 0.48 * s.w;
        vWPos = p;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uCcdNoise;
      uniform float uStorm;
      uniform float uLightning;
      uniform float uForestDrive;
      uniform vec3 uCamPos;
      in float vKind;
      in float vAlpha;
      in float vSunBoost;
      in vec2 vNoiseSeed;
      in vec3 vWPos;
      layout(location = 0) out vec4 fragColor;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float shape;
        float cloudShade = 1.0;
        if (vKind > 1.5) {
          // Billowing volumetric Houdini cumulus mist puff with cool shadowed underside & bright sunlit upper lobe!
          float r2 = dot(c, c);
          if (r2 > 1.0) discard;
          float n1 = texture(uCcdNoise, gl_PointCoord * 0.76 + vNoiseSeed).b;
          float n2 = texture(uCcdNoise, gl_PointCoord * 1.62 - vNoiseSeed * 1.3).a;
          // Soft feathery cumulus-sculpted mist puff (ZERO hard round billboard outlines over rocks!)
          float puff = smoothstep(0.18, 0.82, n1 * 0.62 + n2 * 0.52);
          shape = exp(-r2 * 3.35) * (1.0 - r2) * puff;
          // Volumetric top-down self-shadowing across each billowing cloud puff (gl_PointCoord.y = 0 at top, 1 at bottom!)
          cloudShade = mix(0.66, 1.14, clamp((1.0 - gl_PointCoord.y) * 0.75 + n1 * 0.35, 0.0, 1.0));
        } else if (vKind > 0.5) {
          // Vertically gravity-stretched falling Houdini FLIP water clump!
          vec2 sc = vec2(c.x * 1.75, c.y * 0.85);
          float r2 = dot(sc, sc);
          if (r2 > 1.0) discard;
          float n = texture(uCcdNoise, gl_PointCoord * 1.5 + vNoiseSeed).b;
          shape = pow(1.0 - r2, 1.30) * (0.42 + 0.98 * n);
        } else {
          // Crisp vertically motion-streaked sparkling splash micro-droplet
          vec2 sc = vec2(c.x * 1.45, c.y * 0.78);
          float r2 = dot(sc, sc);
          if (r2 > 1.0) discard;
          shape = pow(1.0 - r2, 1.90);
        }
        float a = shape * vAlpha;
        if (a < 0.004) discard;
        // Natural pure white mist/spray with subtle warm golden backlit sunset rim (never flat orange-beige fog!)
        vec3 V = normalize(uCamPos - vWPos);
        vec3 fdSunDir = normalize(vec3(-0.4702, 0.0993, -0.8769));
        float mie = pow(max(dot(-V, fdSunDir), 0.0), 3.4) * uForestDrive;
        vec3 mistCol = mix(vec3(0.90, 0.95, 0.99), vec3(1.08, 0.94, 0.82), clamp(uForestDrive * 0.34 + mie * 0.62, 0.0, 1.0)) * cloudShade * (0.92 + 0.14 * vSunBoost);
        vec3 dropCol = mix(vec3(1.16, 1.20, 1.26), vec3(1.30, 1.14, 0.96), uForestDrive * 0.32 + mie * 0.55) * vSunBoost;
        vec3 col = vKind > 1.5 ? mistCol : dropCol;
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
    if (z < -202.0 && z > -760.0 && x > -275.0 && x < forestRoadX(z) + 52.0) continue;
    if (z < -108.0 && z >= -202.0 && Math.abs(x - creekCenterX(z)) < creekHalfWidth(z) + 2.6) continue;
    if (z < -152.0 && Math.abs(x - forestRoadX(z)) < 7.5) continue;
    if (isInsideCoastalTrailZone(x, z, 20.0)) continue;
    const eRd = distToEastCoastRoad(x, z);
    if (eRd && eRd.d < 6.0) continue;
    const wRd = distToWestPassRoad(x, z);
    if (wRd && wRd.d < 6.8) continue;
    const sRd = distToSouthTurnRoad(x, z);
    if (sRd && sRd.d < 8.5) continue;
    if (isOnCarriageRoad(x, z, 4.4)) continue;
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
    if (z < -202.0 && z > -760.0 && x > -275.0 && x < forestRoadX(z) + 48.0) continue;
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
        if (uCamPos.y < effWaterSurfY() - 0.05) col = fog(col, vWPos);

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
      if (h > 0.5 && pos.y < h + 5.5) {
        // 3D surface-normal sphere push on steep cliffs so the camera's 0.2m near plane can NEVER slice through hillsides!
        const R = Math.max(floorCl, 1.35);
        const eps = 0.85;
        for (let it = 0; it < 2; it++) {
          const hc = okinawaHeight(pos.x, pos.z);
          const hx = (okinawaHeight(pos.x + eps, pos.z) - okinawaHeight(pos.x - eps, pos.z)) / (2.0 * eps);
          const hz = (okinawaHeight(pos.x, pos.z + eps) - okinawaHeight(pos.x, pos.z - eps)) / (2.0 * eps);
          const slopeSq = hx * hx + hz * hz;
          if (slopeSq < 0.56) {
            if (pos.y < hc + floorCl) pos.y = hc + floorCl;
            break;
          }
          const invLen = 1.0 / Math.sqrt(1.0 + slopeSq);
          const dPerp = (pos.y - hc) * invLen;
          if (dPerp < R) {
            const push = R - dPerp;
            pos.x += (-hx * invLen) * push;
            pos.y += invLen * push;
            pos.z += (-hz * invLen) * push;
          } else {
            break;
          }
        }
      }
      const hFinal = okinawaHeight(pos.x, pos.z);
      if (pos.y < hFinal + floorCl) {
        pos.y = hFinal + floorCl;
      }
    }
    if (pos.z < -484.0 && pos.z > -497.5 && Math.abs(pos.x) < 28.0 && pos.y < 23.2) {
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
    getLocalWaterSurfaceY,
    creekCenterX,
    riverWaterBounds,
    coastalTrailZ,
    coastalTrailY,
    resolveCollision,
    setQuality,
    update,
    dispose,
  };
}
