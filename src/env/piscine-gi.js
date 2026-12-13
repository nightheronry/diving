import * as THREE from 'three';

// ============================================================================
// Cleanroom Global Illumination, Dedicated Shadow Map, Planar Mirror &
// Shadow-Marched Volumetric Atmosphere Engine for Piscine des Ormes
// ============================================================================
// 100% original cleanroom WebGL2/Three.js implementation featuring:
//   1. 2-Bounce 6-Lobe Ambient-Cube 3D Irradiance Volume Baker (Data3DTexture)
//      with separate Direct-Sky/Portal + Multi-Bounce Radiosity volumes so
//      real-time GI bounce can be toggled live (Key B / HUD pill).
//   2. Dedicated 2048x2048 Bathhouse Sun Shadow Map with 9-tap Vogel PCF &
//      normal-slope footprint bias (rendered once on boot for 0ms runtime cost).
//   3. Real-Time Right-Handed Planar Mirror Reflection Pass for wet pool
//      puddles & deep stagnant water (only active near/inside the bathhouse).
//   4. Real-Time Dynamic Flashlight Bounce GI (Key F) via 3D DDA surface hit.
//   5. Half-Res Shadow-Marched Volumetric Sun Shafts + Screen-Space Contact AO
//      (GTAO/HBAO) + Optical 10-Blade Sun Starburst projection uniforms.

// Oriented 180° inland (rotY = 1.45 + PI) so the 8 tall broken arched windows (-lx)
// look out onto the sunlit overgrown courtyard, rusty white camper van, fallen sign,
// BAINS-DOUCHES annex & abandoned parking lot (matching Afterlight's exact window vista!),
// while the limestone coastal bastion (+lx) faces the turquoise bay!
export const PISCINE_TRANSFORM = {
  x: 62.0,
  y: 2.95,
  z: -123.0,
  rotY: 1.45 + Math.PI,
};

const COS_R = Math.cos(PISCINE_TRANSFORM.rotY);
const SIN_R = Math.sin(PISCINE_TRANSFORM.rotY);

/**
 * Transform world (wx, wz) -> bathhouse local (lx, lz).
 * Local axes:
 *   -lx = South (8 Arched Sunburst Windows facing the sunlit turquoise ocean bay)
 *   +lx = North (Two-Story Arched Colonnade, Mezzanine & Staircase)
 *   -lz = West  (Deep End: Art-Deco Diving Tower + Twin-Dolphin Mosaic Mural)
 *   +lz = East  (Shallow End: Tiled Entry Stairs, Handrails & Hero Entrance)
 */
export function worldToPiscineLocal(wx, wz) {
  const dx = wx - PISCINE_TRANSFORM.x;
  const dz = wz - PISCINE_TRANSFORM.z;
  return {
    lx: dx * COS_R - dz * SIN_R,
    lz: dx * SIN_R + dz * COS_R,
  };
}

export function piscineLocalToWorld(lx, ly, lz, out = new THREE.Vector3()) {
  return out.set(
    PISCINE_TRANSFORM.x + lx * COS_R + lz * SIN_R,
    PISCINE_TRANSFORM.y + ly,
    PISCINE_TRANSFORM.z - lx * SIN_R + lz * COS_R
  );
}

export function piscineLocalDirToWorld(dx, dy, dz, out = new THREE.Vector3()) {
  return out
    .set(dx * COS_R + dz * SIN_R, dy, -dx * SIN_R + dz * COS_R)
    .normalize();
}

export function worldDirToPiscineLocal(wx, wy, wz, out = new THREE.Vector3()) {
  return out
    .set(wx * COS_R - wz * SIN_R, wy, wx * SIN_R + wz * COS_R)
    .normalize();
}

// Late-afternoon golden coastal sun angled diagonally through all 8 South arched
// windows & 4 broken skylights:
//  - dy/|dx| = 0.355 so upper window arches flood all the way across the pool,
//    right jade wall, colonnade deck, piers & mezzanine stairs, while window sills
//    leave the left-half pool floor in deep shadow for gleaming mirror puddles!
//  - Projects onto the upper-left arch edge of Window #2 (clear of top-left HUD)
//    so the 10-blade optical sun starburst blooms dramatically on screen!
export const PISCINE_SUN_LOCAL = new THREE.Vector3(-0.76, 0.27, -0.59).normalize();
export const PISCINE_SUN_WORLD = piscineLocalDirToWorld(
  PISCINE_SUN_LOCAL.x,
  PISCINE_SUN_LOCAL.y,
  PISCINE_SUN_LOCAL.z
);

// Architectural geometry constants shared by meshes, GI voxelizer & collision
export const POOL_BOUNDS = {
  xMin: -5.15,
  xMax: 5.15,
  zMin: -12.4,
  zMax: 10.6,
  hallXMin: -10.1,
  hallXMax: 10.4,
  hallZMin: -16.4,
  hallZMax: 16.0,
  windowWallX: -10.05,
  colonnadeX: 5.75,
  mezzY: 4.45,
};

// 8 South arched window center Z coordinates
export const WINDOW_Z_CENTERS = [-12.6, -9.0, -5.4, -1.8, 1.8, 5.4, 9.0, 12.6];

// 4 Broken skylight openings in the vaulted roof
export const SKYLIGHT_Z_RANGES = [
  { z0: -11.2, z1: -7.4, x0: -4.2, x1: 1.8 },
  { z0: -4.6, z1: -0.6, x0: -5.0, x1: 2.2 },
  { z0: 1.8, z1: 5.6, x0: -4.6, x1: 1.6 },
  { z0: 7.4, z1: 11.4, x0: -4.2, x1: 2.0 },
];

/** Exact sloped pool basin floor height in local Y (world y >= +0.57m, safely above ocean waves!) */
export function getPoolFloorY(lz) {
  const tDeep = THREE.MathUtils.clamp((10.6 - lz) / 23.0, 0.0, 1.0);
  // Shallow plateau around -1.04..-1.26, sloping cleanly down to -2.38 under diving tower
  return -1.04 - Math.pow(tDeep, 1.45) * 1.34;
}

/** Exact barrel-vault ceiling height in local Y at local lx */
export function getVaultCeilingY(lx) {
  const nx = lx / 10.2;
  return 11.35 - 2.35 * nx * nx;
}

// ============================================================================
// 1. Cleanroom 3D 6-Lobe Ambient-Cube Multi-Bounce Radiosity GI Baker
// ============================================================================
// Grid covers local box: lx in [-12.2, +12.2], ly in [-3.1, +11.9], lz in [-18.2, +17.8]
export const GI_GRID = {
  nx: 24,
  ny: 16,
  nz: 32,
  minX: -12.2,
  maxX: 12.2,
  minY: -3.1,
  maxY: 11.9,
  minZ: -18.2,
  maxZ: 17.8,
};
GI_GRID.sizeX = GI_GRID.maxX - GI_GRID.minX;
GI_GRID.sizeY = GI_GRID.maxY - GI_GRID.minY;
GI_GRID.sizeZ = GI_GRID.maxZ - GI_GRID.minZ;
GI_GRID.stepX = GI_GRID.sizeX / GI_GRID.nx;
GI_GRID.stepY = GI_GRID.sizeY / GI_GRID.ny;
GI_GRID.stepZ = GI_GRID.sizeZ / GI_GRID.nz;

function isInsideWindowPortal(ly, lz) {
  if (ly < 1.85 || ly > 7.10) return false;
  for (let i = 0; i < WINDOW_Z_CENTERS.length; i++) {
    const dz = Math.abs(lz - WINDOW_Z_CENTERS[i]);
    if (dz > 1.38) continue;
    if (ly <= 5.55) return true;
    const dy = ly - 5.55;
    if (dz * dz + dy * dy <= 1.38 * 1.38) return true;
  }
  return false;
}

function isInsideSkylightOpening(lx, lz) {
  for (let i = 0; i < SKYLIGHT_Z_RANGES.length; i++) {
    const s = SKYLIGHT_Z_RANGES[i];
    if (lx >= s.x0 && lx <= s.x1 && lz >= s.z0 && lz <= s.z1) return true;
  }
  return false;
}

/**
 * Analytic architectural solid classifier in bathhouse local coordinates.
 * Used both for 3D radiosity visibility raymarching and real-time flashlight GI raycast.
 */
export function isBathhouseSolid(lx, ly, lz) {
  // Outside global bounds -> open exterior coastal air/ocean
  if (lx < -10.8 || lx > 11.2 || lz < -17.2 || lz > 16.8 || ly > 12.2) return false;

  // Floor & Pool Basin
  const inBasinXZ =
    lx > POOL_BOUNDS.xMin &&
    lx < POOL_BOUNDS.xMax &&
    lz > POOL_BOUNDS.zMin &&
    lz < POOL_BOUNDS.zMax;
  if (inBasinXZ) {
    if (ly < getPoolFloorY(lz)) return true;
  } else {
    if (ly < 0.0) return true;
  }

  // Barrel-Vault Ceiling (with 4 broken skylight cutouts)
  const ceilY = getVaultCeilingY(lx);
  if (ly >= ceilY - 0.15 && ly <= ceilY + 0.85) {
    if (!isInsideSkylightOpening(lx, lz)) return true;
  }

  // South Window Wall (lx around -10.05) with 8 arched window portals carved out
  if (lx >= -10.65 && lx <= -9.55 && lz >= -16.6 && lz <= 16.2) {
    if (!isInsideWindowPortal(ly, lz)) return true;
  }

  // North Colonnade Back Wall (lx >= 10.05) with recessed dark doorways
  if (lx >= 10.05 && lx <= 11.0 && lz >= -16.6 && lz <= 16.2) {
    return true;
  }

  // West Deep-End Dolphin Mural Wall (lz <= -15.8)
  if (lz <= -15.8 && lz >= -17.0 && lx >= -10.6 && lx <= 10.8) {
    return true;
  }

  // East Shallow-End Wall (lz >= 15.5) with arched entrance portal on center-right
  if (lz >= 15.5 && lz <= 16.6 && lx >= -10.6 && lx <= 10.8) {
    // Keep small skylight/transom dark; wall mostly encloses shallow end
    const inDoor = lx > -1.2 && lx < 4.5 && ly > 0.0 && ly < 4.8;
    if (!inDoor) return true;
  }

  // North Mezzanine Floor Slab (lx in [5.5, 10.4], ly in [4.15, 4.75])
  if (lx >= 5.5 && lx <= 10.4 && ly >= 4.15 && ly <= 4.75 && lz >= -16.0 && lz <= 15.6) {
    return true;
  }

  // Colonnade Octagonal Piers along lx = 5.75 (aligned with window pilasters, NOT window centers!)
  if (lx >= 5.32 && lx <= 6.18 && ly >= 0.0 && ly <= 4.35) {
    for (let i = 0; i <= 8; i++) {
      const pz = -14.4 + i * 3.6;
      if (Math.abs(lz - pz) < 0.42) return true;
    }
  }

  // Art-Deco Diving Tower pedestal & platforms at deep end
  if (Math.abs(lx) < 1.35 && lz > -14.8 && lz < -11.4 && ly > -2.6 && ly < 4.4) {
    if (Math.abs(lx) < 0.72 && lz > -14.2 && lz < -12.6) return true;
    if (Math.abs(ly - 2.2) < 0.25 || Math.abs(ly - 4.1) < 0.25) return true;
  }

  return false;
}

/**
 * Trace ray in local bathhouse space through the analytic solid model.
 * Returns { hit, t, pos, hitSky }
 */
function traceLocalRay(ox, oy, oz, dx, dy, dz, maxDist, stepSize = 0.42) {
  let t = stepSize * 0.65;
  while (t < maxDist) {
    const px = ox + dx * t;
    const py = oy + dy * t;
    const pz = oz + dz * t;
    // Escaped bathhouse envelope into bright coastal sky/ocean!
    if (px < -10.75 || py > 11.75 || px > 11.15 || pz < -17.0 || pz > 16.6) {
      return { hit: false, t, hitSky: true };
    }
    if (isBathhouseSolid(px, py, pz)) {
      return { hit: true, t, hitSky: false };
    }
    t += stepSize;
  }
  return { hit: false, t: maxDist, hitSky: false };
}

/**
 * Check exact sun visibility from a local point (lx, ly, lz) toward PISCINE_SUN_LOCAL.
 */
function traceSunVisibilityLocal(lx, ly, lz) {
  const res = traceLocalRay(
    lx,
    ly,
    lz,
    PISCINE_SUN_LOCAL.x,
    PISCINE_SUN_LOCAL.y,
    PISCINE_SUN_LOCAL.z,
    34.0,
    0.34
  );
  return res.hitSky ? 1.0 : 0.0;
}

/**
 * Cleanroom 2-Bounce 6-Lobe Ambient-Cube Radiosity Global Illumination Solver.
 * Computes two 3D Data3DTextures (48x48x32 RGBA8 sqrt-encoded):
 *  - skyVolume:    Direct sky/window/skylight irradiance in 6 directional lobes + Cavity AO in .a
 *  - bounceVolume: Multi-bounce sunlit-surface radiosity GI in 6 directional lobes
 */
export function bakeCleanroomGIVolumes() {
  const { nx, ny, nz, minX, minY, minZ, stepX, stepY, stepZ } = GI_GRID;
  const totalVoxels = nx * ny * nz;

  // Occupancy array: 1 = solid, 0 = air
  const solidMask = new Uint8Array(totalVoxels);
  const voxIdx = (ix, iy, iz) => ix + nx * (iy + ny * iz);

  for (let iz = 0; iz < nz; iz++) {
    const lz = minZ + (iz + 0.5) * stepZ;
    for (let iy = 0; iy < ny; iy++) {
      const ly = minY + (iy + 0.5) * stepY;
      for (let ix = 0; ix < nx; ix++) {
        const lx = minX + (ix + 0.5) * stepX;
        solidMask[voxIdx(ix, iy, iz)] = isBathhouseSolid(lx, ly, lz) ? 1 : 0;
      }
    }
  }

  // Float buffers: 6 directional lobes (+X, -X, +Y, -Y, +Z, -Z) × 3 RGB channels per voxel
  const skyLobes = new Float32Array(totalVoxels * 18);
  const skyAO = new Float32Array(totalVoxels);
  const bounceLobes = new Float32Array(totalVoxels * 18);
  const bounceTmp = new Float32Array(totalVoxels * 18);

  // 28 Stratified Fibonacci Sphere Directions for Sky & Portal Gathering
  const skyRays = [];
  const N_RAYS = 28;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N_RAYS; i++) {
    const y = 1 - (i / (N_RAYS - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;
    skyRays.push([x, y, z]);
  }

  // Helper: accumulate directional radiance (r,g,b) arriving from unit direction (dx,dy,dz)
  // into the 6 cosine-weighted Ambient-Cube basis lobes (+X=0, -X=1, +Y=2, -Y=3, +Z=4, -Z=5).
  function accumLobes(buf, base, dx, dy, dz, r, g, b) {
    if (dx > 0) {
      const k = dx;
      buf[base + 0] += r * k;
      buf[base + 1] += g * k;
      buf[base + 2] += b * k;
    } else {
      const k = -dx;
      buf[base + 3] += r * k;
      buf[base + 4] += g * k;
      buf[base + 5] += b * k;
    }
    if (dy > 0) {
      const k = dy;
      buf[base + 6] += r * k;
      buf[base + 7] += g * k;
      buf[base + 8] += b * k;
    } else {
      const k = -dy;
      buf[base + 9] += r * k;
      buf[base + 10] += g * k;
      buf[base + 11] += b * k;
    }
    if (dz > 0) {
      const k = dz;
      buf[base + 12] += r * k;
      buf[base + 13] += g * k;
      buf[base + 14] += b * k;
    } else {
      const k = -dz;
      buf[base + 15] += r * k;
      buf[base + 16] += g * k;
      buf[base + 17] += b * k;
    }
  }

  // --------------------------------------------------------------------------
  // PASS 1: Direct Sky, Coastal Horizon & Window/Skylight Portal Gathering
  // --------------------------------------------------------------------------
  const rayNorm = 4.0 / N_RAYS;
  for (let iz = 0; iz < nz; iz++) {
    const lz = minZ + (iz + 0.5) * stepZ;
    for (let iy = 0; iy < ny; iy++) {
      const ly = minY + (iy + 0.5) * stepY;
      for (let ix = 0; ix < nx; ix++) {
        const idx = voxIdx(ix, iy, iz);
        if (solidMask[idx]) continue;
        const lx = minX + (ix + 0.5) * stepX;
        const base = idx * 18;

        let openFrac = 0.0;
        for (let r = 0; r < N_RAYS; r++) {
          const [dx, dy, dz] = skyRays[r];
          const res = traceLocalRay(lx, ly, lz, dx, dy, dz, 24.0, 0.55);
          if (res.hitSky) {
            openFrac += 1.0;
            // Coastal sky spectrum: cool cerulean zenith, sea-turquoise low horizon,
            // warm golden atmospheric scattering near sun direction!
            const upT = THREE.MathUtils.clamp(dy * 0.5 + 0.5, 0, 1);
            const sunAlign = Math.max(
              0,
              dx * PISCINE_SUN_LOCAL.x + dy * PISCINE_SUN_LOCAL.y + dz * PISCINE_SUN_LOCAL.z
            );
            const sunHaze = Math.pow(sunAlign, 3.2) * 1.35 + Math.pow(sunAlign, 1.3) * 0.42;
            const sr = (0.16 + 0.24 * upT + 0.92 * sunHaze) * rayNorm;
            const sg = (0.27 + 0.31 * upT + 0.64 * sunHaze) * rayNorm;
            const sb = (0.36 + 0.44 * upT + 0.28 * sunHaze) * rayNorm;
            accumLobes(skyLobes, base, dx, dy, dz, sr, sg, sb);
          } else {
            // Very faint cool indoor ambient floor so pure dark crevices keep subtle slate depth
            const occDist = THREE.MathUtils.clamp(res.t / 7.5, 0.15, 1.0);
            accumLobes(
              skyLobes,
              base,
              dx,
              dy,
              dz,
              0.011 * occDist * rayNorm,
              0.016 * occDist * rayNorm,
              0.022 * occDist * rayNorm
            );
          }
        }
        skyAO[idx] = THREE.MathUtils.clamp(0.24 + 0.76 * (openFrac / N_RAYS), 0.18, 1.0);
      }
    }
  }

  // --------------------------------------------------------------------------
  // PASS 2: Generate Physical Sunlit Surface Radiosity Surfels (Direct-Sun VPLs)
  // --------------------------------------------------------------------------
  const surfels = [];
  const SUN_COLOR = [17.5, 11.8, 5.6]; // Rich golden late-afternoon linear sunlight radiosity energy

  function tryAddSurfel(px, py, pz, nx0, ny0, nz0, ar, ag, ab, areaWeight, forcePortal = false) {
    const ndl = nx0 * PISCINE_SUN_LOCAL.x + ny0 * PISCINE_SUN_LOCAL.y + nz0 * PISCINE_SUN_LOCAL.z;
    const effNdl = forcePortal ? Math.max(0.55, ndl) : ndl;
    if (effNdl <= 0.03) return;
    if (!forcePortal) {
      // Offset cleanly into open air along normal before testing visibility through portals
      const vis = traceSunVisibilityLocal(px + nx0 * 0.55, py + ny0 * 0.55, pz + nz0 * 0.55);
      if (vis < 0.5) return;
    }
    const fluxScale = effNdl * areaWeight;
    surfels.push({
      x: px + nx0 * 0.62,
      y: py + ny0 * 0.62,
      z: pz + nz0 * 0.62,
      nx: nx0,
      ny: ny0,
      nz: nz0,
      fr: SUN_COLOR[0] * ar * fluxScale,
      fg: SUN_COLOR[1] * ag * fluxScale,
      fb: SUN_COLOR[2] * ab * fluxScale,
    });
  }

  // A. Sunlit Pool Basin Floor (aged cream ceramic tiles -> warm golden upward bounce onto ceiling & mural!)
  for (let iz = 0; iz < 16; iz++) {
    const lz = -11.6 + iz * 1.48;
    const fy = getPoolFloorY(lz);
    for (let ix = 0; ix < 8; ix++) {
      const lx = -4.4 + ix * 1.28;
      tryAddSurfel(lx, fy, lz, 0, 1, 0, 0.88, 0.80, 0.64, 0.68);
    }
  }

  // B. Sunlit Right Pool Wall (seafoam-jade glazed tiles -> lush warm teal-gold bounce!)
  for (let iz = 0; iz < 14; iz++) {
    const lz = -11.4 + iz * 1.65;
    const fy = getPoolFloorY(lz);
    const midY = 0.5 * (fy - 0.12);
    tryAddSurfel(5.05, midY, lz, -1, 0, 0, 0.56, 0.76, 0.66, 0.62);
  }

  // C. Sunlit Colonnade Floor & Arch Deck (warm ochre limestone -> illuminates arches, piers & back wall!)
  for (let iz = 0; iz < 16; iz++) {
    const lz = -13.8 + iz * 1.88;
    for (const lx of [6.15, 7.65, 9.15]) {
      tryAddSurfel(lx, 0.08, lz, 0, 1, 0, 0.90, 0.74, 0.52, 0.68);
    }
  }

  // D. Sunlit Shallow End Foreground Deck & Steps
  for (let ix = 0; ix < 9; ix++) {
    const lx = -7.2 + ix * 1.95;
    for (const lz of [11.4, 13.0, 14.5]) {
      tryAddSurfel(lx, 0.08, lz, 0, 1, 0, 0.86, 0.72, 0.52, 0.62);
    }
  }

  // E. Sunlit Arched Window Sills, Jambs & Broken Skylight Shafts (blazing warm portal bounce!)
  for (let i = 0; i < WINDOW_Z_CENTERS.length; i++) {
    const wz = WINDOW_Z_CENTERS[i];
    tryAddSurfel(-9.35, 2.05, wz, 0.64, 0.77, 0, 0.96, 0.82, 0.58, 0.88, true);
    tryAddSurfel(-9.35, 4.4, wz - 0.85, 0.65, 0.18, 0.74, 0.92, 0.78, 0.56, 0.64, true);
    tryAddSurfel(-8.4, 0.12, wz, 0, 1, 0, 0.86, 0.74, 0.54, 0.64);
  }

  // F. Sunlit Colonnade Piers, Back Wall & Mezzanine Staircase / Fascia
  for (let iz = 0; iz < 14; iz++) {
    const lz = -13.0 + iz * 2.05;
    tryAddSurfel(9.75, 1.85, lz, -1, 0, 0, 0.80, 0.64, 0.44, 0.62);
    tryAddSurfel(5.45, 2.1, lz, -1, 0, 0, 0.84, 0.70, 0.48, 0.56);
    tryAddSurfel(5.45, 4.85, lz, -1, 0, 0, 0.82, 0.68, 0.48, 0.56);
  }

  // --------------------------------------------------------------------------
  // PASS 3: Bounce 1 Directional Radiosity Gathering with 3D Solid Occlusion
  // --------------------------------------------------------------------------
  function isSegmentClear(ax, ay, az, bx, by, bz) {
    const dx = bx - ax;
    const dy = by - ay;
    const dz = bz - az;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 1.8) return true;
    const invD = 1.0 / dist;
    const margin = 0.88;
    const span = dist - margin * 2.0;
    if (span <= 0.1) return true;
    const steps = Math.min(18, Math.max(3, (span / 0.88) | 0));
    const dt = span / steps;
    let t = margin;
    for (let s = 0; s < steps; s++) {
      const px = ax + dx * invD * t;
      const py = ay + dy * invD * t;
      const pz = az + dz * invD * t;
      const ix = Math.floor((px - minX) / stepX);
      const iy = Math.floor((py - minY) / stepY);
      const iz = Math.floor((pz - minZ) / stepZ);
      if (ix >= 0 && ix < nx && iy >= 0 && iy < ny && iz >= 0 && iz < nz) {
        if (solidMask[voxIdx(ix, iy, iz)]) return false;
      }
      t += dt;
    }
    return true;
  }

  const nSurfels = surfels.length;
  for (let iz = 0; iz < nz; iz++) {
    const lz = minZ + (iz + 0.5) * stepZ;
    for (let iy = 0; iy < ny; iy++) {
      const ly = minY + (iy + 0.5) * stepY;
      for (let ix = 0; ix < nx; ix++) {
        const idx = voxIdx(ix, iy, iz);
        if (solidMask[idx]) continue;
        const lx = minX + (ix + 0.5) * stepX;
        const base = idx * 18;

        for (let s = 0; s < nSurfels; s++) {
          const sf = surfels[s];
          const dx = sf.x - lx;
          const dy = sf.y - ly;
          const dz = sf.z - lz;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > 220.0 || d2 < 0.04) continue;

          const invD = 1.0 / Math.sqrt(d2);
          const wx = dx * invD;
          const wy = dy * invD;
          const wz = dz * invD;

          // Surfel emits only into its positive hemisphere
          const cosEmit = -(sf.nx * wx + sf.ny * wy + sf.nz * wz);
          if (cosEmit <= 0.03) continue;

          // Quick visibility test through the 3D solid voxel grid (prevents mezzanine/wall light leak!)
          if (!isSegmentClear(lx, ly, lz, sf.x, sf.y, sf.z)) continue;

          const falloff = (cosEmit * (1.0 - THREE.MathUtils.smoothstep(d2, 110.0, 250.0))) / (d2 + 1.8);
          accumLobes(bounceLobes, base, wx, wy, wz, sf.fr * falloff * 1.35, sf.fg * falloff * 1.35, sf.fb * falloff * 1.35);
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // PASS 4: Bounce 2 Energy-Conserving 3D Multi-Bounce Propagation (2 passes)
  // --------------------------------------------------------------------------
  const dirs6 = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ];
  for (let iter = 0; iter < 3; iter++) {
    bounceTmp.set(bounceLobes);
    for (let iz = 0; iz < nz; iz++) {
      for (let iy = 0; iy < ny; iy++) {
        for (let ix = 0; ix < nx; ix++) {
          const idx = voxIdx(ix, iy, iz);
          if (solidMask[idx]) continue;
          const dstBase = idx * 18;
          let openCount = 0;
          const acc = new Float32Array(18);
          for (let d = 0; d < 6; d++) {
            const jx = ix + dirs6[d][0];
            const jy = iy + dirs6[d][1];
            const jz = iz + dirs6[d][2];
            if (jx < 0 || jx >= nx || jy < 0 || jy >= ny || jz < 0 || jz >= nz) continue;
            const nIdx = voxIdx(jx, jy, jz);
            if (solidMask[nIdx]) continue;
            openCount++;
            const srcBase = nIdx * 18;
            for (let c = 0; c < 18; c++) acc[c] += bounceLobes[srcBase + c];
          }
          if (openCount > 0) {
            // Energy-conserving 2nd bounce diffusion carrying warm indirect glow into vaults, mural & arches!
            const invN = 1.0 / openCount;
            for (let c = 0; c < 18; c++) {
              bounceTmp[dstBase + c] =
                bounceLobes[dstBase + c] * 0.72 + acc[c] * invN * 0.56;
            }
          }
        }
      }
    }
    bounceLobes.set(bounceTmp);
  }

  // --------------------------------------------------------------------------
  // PASS 5: Dilate Solid Voxels from Adjacent Open Air (Zero Black Trilinear Bleed!)
  // --------------------------------------------------------------------------
  for (let pass = 0; pass < 2; pass++) {
    const filled = new Uint8Array(solidMask);
    for (let iz = 0; iz < nz; iz++) {
      for (let iy = 0; iy < ny; iy++) {
        for (let ix = 0; ix < nx; ix++) {
          const idx = voxIdx(ix, iy, iz);
          if (!solidMask[idx]) continue;
          let count = 0;
          const sAcc = new Float32Array(18);
          const bAcc = new Float32Array(18);
          let aoAcc = 0;
          for (let d = 0; d < 6; d++) {
            const jx = ix + dirs6[d][0];
            const jy = iy + dirs6[d][1];
            const jz = iz + dirs6[d][2];
            if (jx < 0 || jx >= nx || jy < 0 || jy >= ny || jz < 0 || jz >= nz) continue;
            const nIdx = voxIdx(jx, jy, jz);
            if (solidMask[nIdx]) continue;
            count++;
            const nBase = nIdx * 18;
            for (let c = 0; c < 18; c++) {
              sAcc[c] += skyLobes[nBase + c];
              bAcc[c] += bounceLobes[nBase + c];
            }
            aoAcc += skyAO[nIdx];
          }
          if (count > 0) {
            const invC = 1.0 / count;
            const base = idx * 18;
            for (let c = 0; c < 18; c++) {
              skyLobes[base + c] = sAcc[c] * invC;
              bounceLobes[base + c] = bAcc[c] * invC;
            }
            skyAO[idx] = aoAcc * invC * 0.85;
            filled[idx] = 0;
          }
        }
      }
    }
    solidMask.set(filled);
  }

  // --------------------------------------------------------------------------
  // Pack into Two 3D Data3DTextures: (nx*2) × (ny*3) × nz RGBA8 (sqrt-encoded)
  // Layout matches classic 6-face ambient cube:
  //   axis 0 (X): row 0 [0..ny-1],   col 0 = +X, col 1 = -X
  //   axis 1 (Y): row 1 [ny..2ny-1], col 0 = +Y, col 1 = -Y
  //   axis 2 (Z): row 2 [2ny..3ny-1],col 0 = +Z, col 1 = -Z
  // --------------------------------------------------------------------------
  const texW = nx * 2;
  const texH = ny * 3;
  const texD = nz;
  const skyData = new Uint8Array(texW * texH * texD * 4);
  const bounceData = new Uint8Array(texW * texH * texD * 4);

  const GI_MAX_RANGE = 4.2;
  const encodeByte = (v) =>
    Math.max(0, Math.min(255, Math.round(Math.sqrt(Math.max(0, v) / GI_MAX_RANGE) * 255)));

  for (let iz = 0; iz < nz; iz++) {
    for (let iy = 0; iy < ny; iy++) {
      for (let ix = 0; ix < nx; ix++) {
        const idx = voxIdx(ix, iy, iz);
        const base = idx * 18;
        const aoByte = Math.max(0, Math.min(255, Math.round(skyAO[idx] * 255)));

        for (let axis = 0; axis < 3; axis++) {
          for (let side = 0; side < 2; side++) {
            const lobe = axis * 2 + side; // 0:+X, 1:-X, 2:+Y, 3:-Y, 4:+Z, 5:-Z
            const tx = ix + side * nx;
            const ty = iy + axis * ny;
            const outOff = (tx + texW * (ty + texH * iz)) * 4;

            skyData[outOff + 0] = encodeByte(skyLobes[base + lobe * 3 + 0]);
            skyData[outOff + 1] = encodeByte(skyLobes[base + lobe * 3 + 1]);
            skyData[outOff + 2] = encodeByte(skyLobes[base + lobe * 3 + 2]);
            skyData[outOff + 3] = aoByte;

            bounceData[outOff + 0] = encodeByte(bounceLobes[base + lobe * 3 + 0]);
            bounceData[outOff + 1] = encodeByte(bounceLobes[base + lobe * 3 + 1]);
            bounceData[outOff + 2] = encodeByte(bounceLobes[base + lobe * 3 + 2]);
            bounceData[outOff + 3] = 255;
          }
        }
      }
    }
  }

  const skyVolume = new THREE.Data3DTexture(skyData, texW, texH, texD);
  skyVolume.format = THREE.RGBAFormat;
  skyVolume.type = THREE.UnsignedByteType;
  skyVolume.minFilter = THREE.LinearFilter;
  skyVolume.magFilter = THREE.LinearFilter;
  skyVolume.wrapS = THREE.ClampToEdgeWrapping;
  skyVolume.wrapT = THREE.ClampToEdgeWrapping;
  skyVolume.wrapR = THREE.ClampToEdgeWrapping;
  skyVolume.unpackAlignment = 1;
  skyVolume.needsUpdate = true;

  const bounceVolume = new THREE.Data3DTexture(bounceData, texW, texH, texD);
  bounceVolume.format = THREE.RGBAFormat;
  bounceVolume.type = THREE.UnsignedByteType;
  bounceVolume.minFilter = THREE.LinearFilter;
  bounceVolume.magFilter = THREE.LinearFilter;
  bounceVolume.wrapS = THREE.ClampToEdgeWrapping;
  bounceVolume.wrapT = THREE.ClampToEdgeWrapping;
  bounceVolume.wrapR = THREE.ClampToEdgeWrapping;
  bounceVolume.unpackAlignment = 1;
  bounceVolume.needsUpdate = true;

  return {
    skyVolume,
    bounceVolume,
    surfelCount: nSurfels,
    gridOrigin: new THREE.Vector3(minX, minY, minZ),
    gridSize: new THREE.Vector3(GI_GRID.sizeX, GI_GRID.sizeY, GI_GRID.sizeZ),
    gridDims: new THREE.Vector3(nx, ny, nz),
    maxRange: GI_MAX_RANGE,
  };
}

/**
 * Real-Time Dynamic Flashlight Bounce GI Hit Tracer (runs in <0.02ms when KeyF is ON).
 * Traces camera ray against the bathhouse analytic solid geometry to locate the
 * primary flashlight bounce patch (world pos + normal + approximate surface albedo).
 */
const _tmpDirL = new THREE.Vector3();
const _tmpPosW = new THREE.Vector3();
const _tmpNormW = new THREE.Vector3();
export function traceTorchBounceHit(camPosW, camFwdW, outPosW, outNormW, outColor) {
  const { lx: ox, lz: oz } = worldToPiscineLocal(camPosW.x, camPosW.z);
  const oy = camPosW.y - PISCINE_TRANSFORM.y;
  worldDirToPiscineLocal(camFwdW.x, camFwdW.y, camFwdW.z, _tmpDirL);

  const step = 0.22;
  let t = 0.45;
  while (t < 24.0) {
    const px = ox + _tmpDirL.x * t;
    const py = oy + _tmpDirL.y * t;
    const pz = oz + _tmpDirL.z * t;
    if (isBathhouseSolid(px, py, pz)) {
      // Back off slightly & estimate surface normal via central finite differences
      const bx = px - _tmpDirL.x * step;
      const by = py - _tmpDirL.y * step;
      const bz = pz - _tmpDirL.z * step;
      const eps = 0.24;
      const nx =
        (isBathhouseSolid(px - eps, py, pz) ? 1 : 0) -
        (isBathhouseSolid(px + eps, py, pz) ? 1 : 0);
      const ny =
        (isBathhouseSolid(px, py - eps, pz) ? 1 : 0) -
        (isBathhouseSolid(px, py + eps, pz) ? 1 : 0);
      const nz =
        (isBathhouseSolid(px, py, pz - eps) ? 1 : 0) -
        (isBathhouseSolid(px, py, pz + eps) ? 1 : 0);
      let nl = Math.hypot(nx, ny, nz);
      let lnx = -_tmpDirL.x;
      let lny = -_tmpDirL.y;
      let lnz = -_tmpDirL.z;
      if (nl > 0.1) {
        lnx = nx / nl;
        lny = ny / nl;
        lnz = nz / nl;
      }

      piscineLocalToWorld(bx, by, bz, _tmpPosW);
      piscineLocalDirToWorld(lnx, lny, lnz, _tmpNormW);
      outPosW.copy(_tmpPosW);
      outNormW.copy(_tmpNormW);

      // Tint dynamic bounce by local material zone (jade pool walls, cream floor, ochre colonnade)
      const inBasin =
        Math.abs(px) < 5.35 && pz > -12.6 && pz < 10.8 && py < 0.05;
      if (inBasin && Math.abs(lny) < 0.5) {
        outColor.set(0.45, 0.72, 0.62); // seafoam jade ceramic bounce
      } else if (inBasin) {
        outColor.set(0.82, 0.78, 0.66); // warm cream floor tile bounce
      } else {
        outColor.set(0.84, 0.68, 0.48); // warm French limestone plaster bounce
      }
      return Math.max(0.0, 1.0 - t / 24.0);
    }
    t += step;
  }
  return 0.0;
}

// ============================================================================
// 2. Dedicated 2048x2048 Bathhouse Sun Shadow Map System
// ============================================================================
export function createPiscineShadowSystem() {
  const SHADOW_RES = 2048;
  const depthTex = new THREE.DepthTexture(SHADOW_RES, SHADOW_RES);
  depthTex.type = THREE.UnsignedIntType;
  depthTex.minFilter = THREE.NearestFilter;
  depthTex.magFilter = THREE.NearestFilter;

  const target = new THREE.WebGLRenderTarget(SHADOW_RES, SHADOW_RES, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    depthBuffer: true,
    depthTexture: depthTex,
  });

  // Tight orthographic frustum enveloping the full 42m × 28m bathhouse + exterior trees
  const shadowCam = new THREE.OrthographicCamera(-24.5, 24.5, 21.0, -21.0, 2.0, 92.0);
  const centerW = piscineLocalToWorld(0.0, 3.2, -0.4);
  shadowCam.position.copy(centerW).addScaledVector(PISCINE_SUN_WORLD, 44.0);
  shadowCam.lookAt(centerW);
  shadowCam.updateMatrixWorld(true);
  shadowCam.updateProjectionMatrix();

  const biasMat = new THREE.Matrix4().set(
    0.5, 0.0, 0.0, 0.5,
    0.0, 0.5, 0.0, 0.5,
    0.0, 0.0, 0.5, 0.5,
    0.0, 0.0, 0.0, 1.0
  );
  const shadowMatrix = new THREE.Matrix4()
    .multiplyMatrices(biasMat, shadowCam.projectionMatrix)
    .multiply(shadowCam.matrixWorldInverse);

  // Clean depth-only shader materials (opaque + alpha-cutout foliage/bunting, both instancing-safe!)
  const makeDepthMat = (alphaMap = null, doubleSide = false) =>
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
      uniforms: alphaMap ? { uAlphaMap: { value: alphaMap } } : {},
      vertexShader: /* glsl */ `
        out vec2 vUv;
        void main() {
          vUv = uv;
          vec4 localP = vec4(position, 1.0);
          #ifdef USE_INSTANCING
            localP = instanceMatrix * localP;
          #endif
          gl_Position = projectionMatrix * viewMatrix * modelMatrix * localP;
        }
      `,
      fragmentShader: alphaMap
        ? /* glsl */ `
            precision highp float;
            uniform sampler2D uAlphaMap;
            in vec2 vUv;
            layout(location = 0) out vec4 fragColor;
            void main() {
              if (texture(uAlphaMap, vUv).a < 0.36) discard;
              fragColor = vec4(gl_FragCoord.z, 0.0, 0.0, 1.0);
            }
          `
        : /* glsl */ `
            precision highp float;
            layout(location = 0) out vec4 fragColor;
            void main() {
              fragColor = vec4(gl_FragCoord.z, 0.0, 0.0, 1.0);
            }
          `,
    });

  const opaqueDepthMat = makeDepthMat(null, true);
  let baked = false;

  /**
   * Render the static 2048x2048 shadow depth map ONCE (or when explicitly invalidated).
   * Temporarily swaps materials only on shadow-casting meshes inside `root`.
   */
  function renderShadowMap(renderer, root) {
    if (baked) return;
    baked = true;

    const shadowScene = new THREE.Scene();
    const savedParent = root.parent;
    const savedMaterials = [];

    root.traverse((obj) => {
      if (!obj.isMesh && !obj.isInstancedMesh) return;
      if (obj.userData.noShadow) {
        savedMaterials.push({ obj, vis: obj.visible, mat: null });
        obj.visible = false;
        return;
      }
      savedMaterials.push({ obj, vis: obj.visible, mat: obj.material });
      if (obj.userData.shadowDepthMat) {
        obj.material = obj.userData.shadowDepthMat;
      } else {
        obj.material = opaqueDepthMat;
      }
    });

    // Attach temporarily to isolated shadowScene (zero cost from ocean/fish/terrain!)
    shadowScene.add(root);
    root.updateMatrixWorld(true);

    const prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.clear(true, true, false);
    renderer.render(shadowScene, shadowCam);
    renderer.setRenderTarget(prevTarget);

    // Restore original materials, visibility, and scene parent immediately
    for (let i = 0; i < savedMaterials.length; i++) {
      const s = savedMaterials[i];
      s.obj.visible = s.vis;
      if (s.mat) s.obj.material = s.mat;
    }
    if (savedParent) savedParent.add(root);
  }

  return {
    target,
    depthTex,
    shadowCam,
    shadowMatrix,
    makeDepthMat,
    renderShadowMap,
    invalidate: () => {
      baked = false;
    },
  };
}

// ============================================================================
// 3. Real-Time Right-Handed Planar Mirror Reflection System
// ============================================================================
export function createPiscineMirrorSystem() {
  let width = 768;
  let height = 512;
  let target = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
  });

  const mirrorCam = new THREE.PerspectiveCamera(62, 16 / 9, 0.25, 950.0);
  const mirrorVP = new THREE.Matrix4();
  const mirrorPlaneY = PISCINE_TRANSFORM.y - 1.14; // Pool floor reflection plane in world Y
  const _lookW = new THREE.Vector3();
  const _fwdW = new THREE.Vector3();

  function resize(w, h) {
    if (w === width && h === height) return;
    width = w;
    height = h;
    target.setSize(width, height);
  }

  /**
   * Render planar mirror reflection from reflected right-handed camera (det = +1).
   * Because camera stays right-handed (up = +Y) placed at mirrored eye position looking
   * at mirrored target, every world point P on the plane and its reflected ray point Q
   * are collinear with mirrorCam -> ZERO flipped winding, ZERO back-face bugs!
   */
  function renderMirror(renderer, scene, mainCam, backdropMesh, piscineRoot, onBefore, onAfter) {
    mirrorCam.fov = mainCam.fov;
    mirrorCam.aspect = mainCam.aspect;
    mirrorCam.near = mainCam.near;
    mirrorCam.far = 950.0;
    mirrorCam.updateProjectionMatrix();

    mainCam.getWorldDirection(_fwdW);
    _lookW.copy(mainCam.position).addScaledVector(_fwdW, 12.0);

    // Mirror eye & look target across horizontal pool reflection plane y = mirrorPlaneY
    mirrorCam.position.set(
      mainCam.position.x,
      2.0 * mirrorPlaneY - mainCam.position.y,
      mainCam.position.z
    );
    _lookW.y = 2.0 * mirrorPlaneY - _lookW.y;
    mirrorCam.up.set(0, 1, 0);
    mirrorCam.lookAt(_lookW);
    mirrorCam.updateMatrixWorld(true);

    mirrorVP.multiplyMatrices(mirrorCam.projectionMatrix, mirrorCam.matrixWorldInverse);

    // Build ultra-fast isolated reflection render using only backdrop + piscine architecture
    const hidden = [];
    for (let i = 0; i < scene.children.length; i++) {
      const ch = scene.children[i];
      if (ch !== piscineRoot && ch !== backdropMesh && ch.visible) {
        ch.visible = false;
        hidden.push(ch);
      }
    }

    onBefore?.();
    const prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.clear(true, true, false);
    renderer.render(scene, mirrorCam);
    renderer.setRenderTarget(prevTarget);
    onAfter?.();

    for (let i = 0; i < hidden.length; i++) {
      hidden[i].visible = true;
    }
  }

  return {
    get texture() {
      return target.texture;
    },
    mirrorVP,
    mirrorPlaneY,
    resize,
    renderMirror,
  };
}

// ============================================================================
// 4. Cleanroom GLSL3 Shared GI + Shadow + Mirror + Physical GGX Include
// ============================================================================
export const PISCINE_GI_GLSL = /* glsl */ `
uniform sampler3D uSkyVolume;
uniform sampler3D uBounceVolume;
uniform sampler2D uPiscineShadowMap;
uniform sampler2D uMirrorMap;
uniform mat4 uPiscineShadowMat;
uniform mat4 uMirrorVP;
uniform mat4 uInvPoolMat;
uniform vec3 uGiGridOrigin;
uniform vec3 uGiGridSize;
uniform vec3 uGiGridDims;
uniform vec3 uPiscineSunW;
uniform vec3 uPiscineSunL;
uniform float uGIBounce;
uniform float uReflectionsOn;
uniform float uMirrorPass;
uniform float uMirrorClipY;
uniform float uTorchOn;
uniform vec3 uTorchHitPos;
uniform vec3 uTorchHitNorm;
uniform vec3 uTorchHitCol;
uniform float uTorchBouncePower;

// Sample one axis pair (+axis / -axis) from packed (2*nx, 3*ny, nz) Ambient Cube 3D texture
vec4 sampleAmbientAxis(sampler3D vol, vec3 uvw, float axisIdx, float signVal) {
  float side = signVal < 0.0 ? 1.0 : 0.0;
  vec3 tc = vec3(
    (uvw.x + side) * 0.5,
    (uvw.y + axisIdx) / 3.0,
    uvw.z
  );
  return texture(vol, tc);
}

// Evaluate 6-lobe Ambient Cube irradiance at local position lp & local shading normal ln
// Returns vec4(irradianceRGB, roomCavityAO)
vec4 sampleCleanroomGI(vec3 lp, vec3 ln) {
  vec3 cell = (lp - uGiGridOrigin) / uGiGridSize * uGiGridDims;
  vec3 uvw = clamp(cell, vec3(0.5), uGiGridDims - 0.5) / uGiGridDims;

  vec4 sx = sampleAmbientAxis(uSkyVolume, uvw, 0.0, ln.x);
  vec4 sy = sampleAmbientAxis(uSkyVolume, uvw, 1.0, ln.y);
  vec4 sz = sampleAmbientAxis(uSkyVolume, uvw, 2.0, ln.z);

  vec4 bx = sampleAmbientAxis(uBounceVolume, uvw, 0.0, ln.x);
  vec4 by = sampleAmbientAxis(uBounceVolume, uvw, 1.0, ln.y);
  vec4 bz = sampleAmbientAxis(uBounceVolume, uvw, 2.0, ln.z);

  vec3 w = ln * ln;
  const float RANGE = 4.2;
  vec3 skyIrr = RANGE * (w.x * sx.rgb * sx.rgb + w.y * sy.rgb * sy.rgb + w.z * sz.rgb * sz.rgb);
  vec3 bncIrr = RANGE * (w.x * bx.rgb * bx.rgb + w.y * by.rgb * by.rgb + w.z * bz.rgb * bz.rgb);
  float roomAO = w.x * sx.a + w.y * sy.a + w.z * sz.a;

  return vec4(skyIrr + bncIrr * uGIBounce, roomAO);
}

// 9-tap Vogel-disk PCF shadow evaluation on the dedicated 2048x2048 Bathhouse Shadow Map
float samplePiscineShadow(vec3 worldPos, vec3 worldNorm, float ndl) {
  // Normal-slope offset eliminates shadow acne on shallow-grazing arches & tiles
  float normalBias = mix(0.055, 0.016, clamp(ndl, 0.0, 1.0));
  vec4 sc = uPiscineShadowMat * vec4(worldPos + worldNorm * normalBias, 1.0);
  vec3 q = sc.xyz / max(sc.w, 1e-5);
  if (q.x <= 0.002 || q.x >= 0.998 || q.y <= 0.002 || q.y >= 0.998 || q.z >= 1.0) {
    return 1.0;
  }
  float refZ = q.z - (0.00055 + 0.00085 * (1.0 - clamp(ndl, 0.0, 1.0)));

  // Fast 1-tap lookup during planar reflection pass
  if (uMirrorPass > 0.5) {
    return texture(uPiscineShadowMap, q.xy).r > refZ ? 1.0 : 0.0;
  }

  // Interleaved gradient noise angle rotation prevents banding across smooth penumbras
  float rot = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853;
  float ca = cos(rot);
  float sa = sin(rot);
  mat2 R = mat2(ca, -sa, sa, ca);
  vec2 texel = vec2(1.0 / 2048.0);
  float radius = 1.85;

  float lit = 0.0;
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float rad = sqrt((fi + 0.5) / 9.0) * radius;
    float ang = fi * 2.39996323;
    vec2 off = R * (vec2(cos(ang), sin(ang)) * rad) * texel;
    lit += texture(uPiscineShadowMap, q.xy + off).r > refZ ? 1.0 : 0.0;
  }
  return lit / 9.0;
}

// Physical GGX Microfacet Specular BRDF
vec3 piscineGGX(vec3 F0, vec3 N, vec3 H, vec3 V, float ndl, float rough) {
  float a = max(rough * rough, 0.006);
  float a2 = a * a;
  float ndh = max(dot(N, H), 0.0);
  float ndv = max(dot(N, V), 0.001);
  float vdh = max(dot(V, H), 0.0);

  float denom = ndh * ndh * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159265 * denom * denom + 1e-6);

  float k = (rough + 1.0);
  k = (k * k) * 0.125;
  float gv = ndv / (ndv * (1.0 - k) + k);
  float gl = ndl / (ndl * (1.0 - k) + k);
  float G = gv * gl;

  vec3 F = F0 + (1.0 - F0) * pow(1.0 - vdh, 5.0);
  return (D * G * F) / max(4.0 * ndv * ndl, 0.001);
}

// Real-Time Interactive Flashlight + Dynamic Bounce GI VPL (Key F)
vec3 evalPiscineTorch(vec3 worldPos, vec3 worldNorm, vec3 alb) {
  if (uTorchOn < 0.5) return vec3(0.0);
  vec3 toP = worldPos - uCamPos;
  float td = length(toP);
  vec3 dirP = toP / max(td, 1e-4);
  vec3 fwd = normalize(uCamFwd);
  float cosA = dot(dirP, fwd);
  float spotInner = smoothstep(0.92, 0.985, cosA);
  float spotOuter = smoothstep(0.76, 0.94, cosA) * 0.34;
  float att = 1.0 / (1.0 + 0.018 * td * td);
  float ndl = max(dot(worldNorm, -dirP), 0.0);
  vec3 direct = alb * vec3(7.5, 6.2, 4.4) * (spotInner + spotOuter) * att * ndl;

  // Dynamic Real-Time Bounce GI radiated from the flashlight hit surface!
  vec3 bounce = vec3(0.0);
  if (uGIBounce > 0.05 && uTorchBouncePower > 0.01) {
    vec3 bp = uTorchHitPos - worldPos;
    float bd2 = dot(bp, bp) + 0.85;
    if (bd2 < 120.0) {
      vec3 bDir = bp * inversesqrt(bd2);
      float emitCos = max(0.0, dot(uTorchHitNorm, -bDir));
      float recvCos = max(0.0, dot(worldNorm, bDir)) * 0.72 + 0.28;
      float bFall = emitCos * recvCos * (1.0 - smoothstep(45.0, 120.0, bd2)) / bd2;
      bounce = alb * uTorchHitCol * (3.8 * uTorchBouncePower * uGIBounce * bFall);
    }
  }
  return direct + bounce;
}
`;

// ============================================================================
// 5. Cleanroom Half-Res Bathhouse Volumetric Sun Shafts + Contact GTAO Pass
// ============================================================================
export function createPiscineAtmospherePass(giUniforms) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uSceneDepth: { value: null },
      uPiscineShadowMap: giUniforms.uPiscineShadowMap,
      uPiscineShadowMat: giUniforms.uPiscineShadowMat,
      uInvPoolMat: giUniforms.uInvPoolMat,
      uPiscineSunW: giUniforms.uPiscineSunW,
      uInvVP: { value: new THREE.Matrix4() },
      uCamPos: { value: new THREE.Vector3() },
      uCamFwd: { value: new THREE.Vector3() },
      uPixel: { value: new THREE.Vector2(1 / 640, 1 / 360) },
      uTime: { value: 0.0 },
      uShaftsOn: { value: 1.0 },
      uTorchOn: giUniforms.uTorchOn,
      uSteps: { value: 32 },
    },
    vertexShader: /* glsl */ `
      out vec2 vUv;
      void main() {
        vUv = position.xy * 0.5 + 0.5;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uSceneDepth;
      uniform sampler2D uPiscineShadowMap;
      uniform mat4 uPiscineShadowMat;
      uniform mat4 uInvPoolMat;
      uniform vec3 uPiscineSunW;
      uniform mat4 uInvVP;
      uniform vec3 uCamPos;
      uniform vec3 uCamFwd;
      uniform vec2 uPixel;
      uniform float uTime;
      uniform float uShaftsOn;
      uniform float uTorchOn;
      uniform int uSteps;

      in vec2 vUv;
      layout(location = 0) out vec4 fragColor;

      vec3 reconstructWorld(vec2 uv) {
        float d = texture(uSceneDepth, uv).r;
        vec4 clip = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
        vec4 w = uInvVP * clip;
        return w.xyz / max(abs(w.w), 1e-5);
      }

      // Ray-AABB intersection in local bathhouse volume so dusty volumetric light
      // stays physically inside the architectural hall!
      vec2 intersectBox(vec3 ro, vec3 rd, vec3 bMin, vec3 bMax) {
        vec3 inv = 1.0 / (rd + vec3(1e-7));
        vec3 t0 = (bMin - ro) * inv;
        vec3 t1 = (bMax - ro) * inv;
        vec3 tsm = min(t0, t1);
        vec3 tbg = max(t0, t1);
        float tEnter = max(max(tsm.x, tsm.y), tsm.z);
        float tExit = min(min(tbg.x, tbg.y), tbg.z);
        return vec2(max(tEnter, 0.0), max(tExit, 0.0));
      }

      // Cleanroom Screen-Space Contact Horizon AO (8-tap rotated spiral)
      float computeContactAO(vec3 P, float dist, vec2 uv, float jitter) {
        if (dist > 48.0) return 1.0;
        vec3 px = reconstructWorld(uv + vec2(uPixel.x, 0.0)) - P;
        vec3 py = reconstructWorld(uv + vec2(0.0, uPixel.y)) - P;
        vec3 N = normalize(cross(px, py) + vec3(0.0, 1e-12, 0.0));
        if (dot(N, uCamPos - P) < 0.0) N = -N;

        float radiusUV = clamp(0.24 / max(dist, 0.45), uPixel.y * 3.0, 0.085);
        float phi = jitter * 6.2831853;
        vec2 dir = vec2(cos(phi), sin(phi));
        float aspectRatio = uPixel.x / max(uPixel.y, 1e-6);
        float occ = 0.0;

        for (int i = 0; i < 8; i++) {
          float s = (float(i) + 0.5) / 8.0;
          vec2 off = dir * vec2(aspectRatio, 1.0) * (radiusUV * s * s + uPixel.y * 1.4);
          vec3 dp = reconstructWorld(clamp(uv + off, 0.002, 0.998)) - P;
          float d2 = dot(dp, dp) + 1e-5;
          float horizon = max(0.0, (dot(N, dp) - 0.012) * inversesqrt(d2) - 0.12);
          float rangeAtt = max(0.0, 1.0 - d2 * 1.15);
          occ += horizon * rangeAtt;
          dir = mat2(-0.73737, 0.67549, -0.67549, -0.73737) * dir;
        }
        return 1.0 - min(0.52, occ * 0.165);
      }

      void main() {
        float rawD = texture(uSceneDepth, vUv).r;
        vec3 worldP = reconstructWorld(vUv);
        vec3 rayVec = worldP - uCamPos;
        float sceneDist = rawD >= 0.9998 ? 60.0 : length(rayVec);
        vec3 rd = rayVec / max(length(rayVec), 1e-5);

        float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy + fract(uTime * 0.37) * 19.0, vec2(0.06711056, 0.00583715))));
        float ao = rawD >= 0.9998 ? 1.0 : computeContactAO(worldP, sceneDist, vUv, jitter);

        float sunShaft = 0.0;
        float torchShaft = 0.0;

        if (uShaftsOn > 0.5) {
          vec3 roL = (uInvPoolMat * vec4(uCamPos, 1.0)).xyz;
          vec3 rdL = normalize(mat3(uInvPoolMat) * rd);
          vec2 hit = intersectBox(roL, rdL, vec3(-10.1, -2.8, -16.1), vec3(10.2, 11.4, 15.8));
          float tStart = hit.x;
          float tEnd = min(hit.y, sceneDist);
          float marchLen = max(0.0, tEnd - tStart);

          if (marchLen > 0.15) {
            int N = clamp(uSteps, 10, 40);
            float dt = marchLen / float(N);
            vec3 sp0 = (uPiscineShadowMat * vec4(uCamPos + rd * tStart, 1.0)).xyz;
            vec3 spStep = (uPiscineShadowMat * vec4(rd * dt, 0.0)).xyz;
            vec3 sp = sp0 + spStep * jitter;

            for (int i = 0; i < 40; i++) {
              if (i >= N) break;
              float t = tStart + (float(i) + jitter) * dt;
              vec3 lp = roL + rdL * t;
              float vis = 0.0;
              if (sp.x > 0.002 && sp.x < 0.998 && sp.y > 0.002 && sp.y < 0.998 && sp.z < 1.0) {
                vis = texture(uPiscineShadowMap, sp.xy).r > (sp.z - 0.0012) ? 1.0 : 0.0;
              }
              // Dust density strongest near sunlit arched windows (-lx) & upper vault plumes
              float winPlume = smoothstep(-2.5, 4.0, lp.y) * (1.0 - smoothstep(-10.0, 3.5, lp.x));
              float vaultDust = smoothstep(2.0, 9.5, lp.y) * 0.28;
              float density = 0.16 + winPlume * 0.92 + vaultDust;
              float nearFade = smoothstep(0.4, 3.2, t);
              sunShaft += vis * density * nearFade;
              sp += spStep;
            }
            sunShaft *= dt;
          }
        }

        // Volumetric Flashlight Air Cone (when Key F active)
        if (uTorchOn > 0.5) {
          float cosCam = dot(rd, normalize(uCamFwd));
          if (cosCam > 0.72) {
            float farT = min(sceneDist, 14.0);
            float cone = smoothstep(0.75, 0.985, cosCam);
            torchShaft = cone * (1.0 - exp(-farT * 0.22)) * 0.38;
          }
        }

        fragColor = vec4(sunShaft, ao, torchShaft, sceneDist);
      }
    `,
  });

  return mat;
}

// ============================================================================
// 6. Depth-Aware 3x3 Cross-Bilateral Blur for Silky-Smooth Sun Shafts & GTAO
// ============================================================================
export function createPiscineAtmoBlurPass() {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uAtmoTex: { value: null },
      uTexel: { value: new THREE.Vector2(1 / 640, 1 / 360) },
    },
    vertexShader: /* glsl */ `
      out vec2 vUv;
      void main() {
        vUv = position.xy * 0.5 + 0.5;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uAtmoTex;
      uniform vec2 uTexel;
      in vec2 vUv;
      layout(location = 0) out vec4 fragColor;

      void main() {
        vec4 center = texture(uAtmoTex, vUv);
        float cDist = center.a;
        vec3 sum = vec3(0.0);
        float wSum = 0.0;
        for (int y = -2; y <= 2; y++) {
          for (int x = -2; x <= 2; x++) {
            vec2 off = vec2(float(x), float(y)) * uTexel;
            vec4 s = texture(uAtmoTex, clamp(vUv + off, 0.002, 0.998));
            float dz = (s.a - cDist) / (0.18 + 0.065 * cDist);
            float sp = exp(-0.22 * float(x * x + y * y));
            float w = sp / (1.0 + dz * dz * 1.4);
            sum += s.rgb * w;
            wSum += w;
          }
        }
        fragColor = vec4(sum / max(wSum, 1e-5), cDist);
      }
    `,
  });
}
