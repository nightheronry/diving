// ============================================================================
// Single Source of Truth for the West River-Mouth Sandy Beach ("河口沙灘")
// Zero Three.js dependency — shared by okinawa-creek.js, river-mouth-beach.js,
// forest-river-valley.js, storm-passage/simulation/vessel.ts, and main.js.
//
// Location: West River-Mouth Crescent Bay (x ∈ [-45, +8], z ∈ [-142, -84]),
// immediately west of the navigable emerald river mouth (x ∈ [+8, +26]) and
// directly below the scenic East Coastal Headland Road (y = 9.0..11.5 m),
// leaving Piscine des Ormes (East, x ≥ +34), Coastal Trail (West, x ≤ -46),
// and the river-mouth shipping channel 100% intact.
// ============================================================================

export function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

// Rigid right-handed local frame aligned with the West River-Mouth Crescent Bay:
//   +u (local X, cross-shore seaward): (+cos(phi), -sin(phi)) ≈ (+0.1564, +0.9877) (SSE toward open bay)
//   +v (local Z, along-shore WNW):     (+sin(phi), +cos(phi)) ≈ (-0.9877, +0.1564) (river spit -> west headland)
//   v = -23..0  : East half curving into the river-mouth sandy spit (x ≈ +4..-19)
//   v =  0..+27 : West half curving into the volcanic headland below Coastal Trail (x ≈ -19..-45)
const PHI = (-81.0 * Math.PI) / 180.0;
export const BEACH_FRAME = {
  ox: -19.5,
  oz: -122.0,
  phi: PHI,
  cos: Math.cos(PHI),
  sin: Math.sin(PHI),
};

// Finite-volume shallow-water solver grid (0.35 m resolution: 152 x 160 = 24,320 cells)
// Covers u ∈ [-15.0, +37.85] (52.85 m cross-shore) and v ∈ [-24.0, +31.65] (55.65 m along-shore)
export const BEACH_GRID = {
  nx: 152,
  nz: 160,
  x0: -15.0,
  z0: -24.0,
  dx: 0.35,
  dz: 0.35,
};

export const BEACH_U_MIN = BEACH_GRID.x0;
export const BEACH_U_MAX = BEACH_GRID.x0 + (BEACH_GRID.nx - 1) * BEACH_GRID.dx; // +37.85
export const BEACH_V_MIN = BEACH_GRID.z0;
export const BEACH_V_MAX = BEACH_GRID.z0 + (BEACH_GRID.nz - 1) * BEACH_GRID.dz; // +31.65

export function worldToBeach(x, z) {
  const dx = x - BEACH_FRAME.ox;
  const dz = z - BEACH_FRAME.oz;
  return {
    u: dx * BEACH_FRAME.cos - dz * BEACH_FRAME.sin,
    v: dx * BEACH_FRAME.sin + dz * BEACH_FRAME.cos,
  };
}

export function beachToWorld(u, v) {
  return {
    x: BEACH_FRAME.ox + u * BEACH_FRAME.cos + v * BEACH_FRAME.sin,
    z: BEACH_FRAME.oz - u * BEACH_FRAME.sin + v * BEACH_FRAME.cos,
  };
}

// Natural organic crescent shoreline u = shoreU(v):
// Gently recessed at bay center (v ≈ 0 -> u ≈ -1.6), curving forward toward the
// west volcanic headland (v = +24 -> u ≈ +2.4) and forming a sandy spit beside
// the river mouth (v = -20 -> u ≈ -0.6).
export function beachShorelineU(v) {
  return -1.8 + 1.45 * Math.sin(v * 0.088 + 0.25) + 0.0052 * v * v;
}

// Inland dry-sand backshore limit u_back(v): stays cleanly seaward of East Coastal Road
// so the scenic coastal road (y = 9..11.5m) & its stone retaining bluff remain 100% solid!
export function beachBackLimitU(v) {
  // At v = -22 (east near river mouth): road is at u ≈ -26 -> beach can go back to u = -14.5
  // At v = 0   (bay center):            road is at u ≈ -18 -> beach can go back to u = -12.8
  // At v = +24 (west near trail):       road is at u ≈ -10 -> beach stops at u = -6.8
  return -14.6 + smooth(-12.0, 26.0, v) * 8.0;
}

// Continuous beach/seabed elevation matching ocean-beach-waves (coast.js):
//   - Gentle ~5.2 deg dry sandy beach slope (-d * 0.090) with subtle swash ripples
//   - Gentle ~3.7 deg submerged surf-zone seabed (-d * 0.062 - 0.00042 * d^2)
//   - Subtle submerged offshore sandbar (+0.21 m around d = 11 m) that trips & breaks swells
//   - Shallow drainage runnels and micro-undulations near the waterline
export function beachTerrainHeightLocal(u, v) {
  const d = u - beachShorelineU(v);
  let y =
    d < 0
      ? -d * 0.09 + 0.065 * Math.sin(d * 0.28) * smooth(-1.0, -11.5, d)
      : -d * 0.062 - 0.00042 * d * d;
  if (d < -13.0) {
    y = 1.2 + 1.45 * (1.0 - Math.exp((d + 13.0) * 0.06));
  }
  // Submerged offshore sandbar triggering realistic plunging/spilling breakers
  y += 0.21 * Math.exp(-(((d - 11.0) / 4.8) ** 2));
  // Shallow beach drainage runnels & subtle swash sandbars
  const channel = Math.sin(v * 0.42 + Math.sin(u * 0.33) * 0.6);
  y -= 0.048 * Math.exp(-channel * channel * 22.0) * Math.exp(-(((d - 1.0) / 11.0) ** 2));
  y += 0.022 * Math.sin(v * 0.74 + u * 0.18) * Math.sin(u * 0.83 - v * 0.12) * Math.exp(-Math.abs(d) * 0.048);
  y -= 0.055 * Math.exp(-(((u + 1.2) / 2.4) ** 2) - ((v - 1.8) / 4.2) ** 2);
  // Subtle natural backshore berm rise where sand meets the coastal bluff
  const backDist = beachBackLimitU(v) - u;
  if (backDist > -2.5) {
    y += smooth(-2.5, 2.5, backDist) * 1.15;
  }
  return y;
}

// Smooth spatial mask [0..1] for sculpting okinawaHeight(x, z) into the crescent sandy beach.
// Strictly vanishes before East Coastal Road inland, before Coastal Trail headland on the West,
// and cleanly tapers into the deep river-mouth shipping channel on the East!
export function beachSculptMaskLocal(u, v) {
  const backU = beachBackLimitU(v);
  // East end tapers cleanly before the navigable river channel (riverMinX ≈ +7..+10 -> v ≈ -26..-29)
  const eastStart = -24.5 + smooth(10.0, 34.0, u) * 3.5;
  const eastMask = smooth(eastStart, eastStart + 6.5, v);
  const westMask = 1.0 - smooth(22.5, 30.5, v);
  const backMask = smooth(backU - 3.0, backU + 2.6, u);
  const seaMask = 1.0 - smooth(27.5, 38.5, u);
  return eastMask * westMask * backMask * seaMask;
}

export function beachSculptMask(x, z) {
  if (x < -56.0 || x > 22.0 || z < -152.0 || z > -76.0) return 0.0;
  const { u, v } = worldToBeach(x, z);
  return beachSculptMaskLocal(u, v);
}

// Inner core mask [0..1] where the high-res 0.35 m beach sand mesh replaces the coarse island mesh
export function beachSandCoreMask(x, z) {
  if (x < -54.0 || x > 18.0 || z < -150.0 || z > -80.0) return 0.0;
  const { u, v } = worldToBeach(x, z);
  const backU = beachBackLimitU(v);
  const eastStart = -22.0 + smooth(10.0, 34.0, u) * 3.5;
  const east = smooth(eastStart, eastStart + 3.2, v);
  const west = 1.0 - smooth(23.5, 27.5, v);
  const back = smooth(backU - 0.5, backU + 2.6, u);
  const sea = 1.0 - smooth(27.0, 33.0, u);
  return east * west * back * sea;
}

// Blend the sandy beach into okinawaHeight(x, z) before roadbed grading
export function applyBeachToOkinawaHeight(x, z, baseY) {
  if (x < -56.0 || x > 22.0 || z < -152.0 || z > -76.0) return baseY;
  const { u, v } = worldToBeach(x, z);
  const w = beachSculptMaskLocal(u, v);
  if (w <= 0.0005) return baseY;
  const targetY = beachTerrainHeightLocal(u, v);
  const s = w * w * (3.0 - 2.0 * w);
  return baseY + (targetY - baseY) * s;
}

export function isInsideRiverMouthBeach(x, z, pad = 0.0) {
  if (x < -54.0 - pad || x > 18.0 + pad || z < -150.0 - pad || z > -82.0 + pad) return false;
  const { u, v } = worldToBeach(x, z);
  const backU = beachBackLimitU(v);
  return (
    u > backU - 1.5 - pad &&
    u < 31.0 + pad &&
    v > -23.0 - pad &&
    v < 27.5 + pad
  );
}

// Curated worn slate & greywacke superelliptic coastal boulders (matching ocean-beach-waves)
// Clustered organically at the surf zone and crescent ends so the central sandy cove
// stays wide and inviting while waves split, wrap, foam, and spray against real rocks!
export const BEACH_ROCKS = [
  // West surf-zone rock cluster (framing the volcanic headland side)
  { u: 4.8, v: 18.5, ru: 2.35, rv: 1.85, h: 2.35, rot: 0.34, seed: 4 },
  { u: 7.4, v: 15.8, ru: 1.15, rv: 0.92, h: 0.95, rot: -0.48, seed: 8 },
  { u: 0.8, v: 21.8, ru: 1.75, rv: 1.45, h: 1.65, rot: -0.22, seed: 18 },
  // Mid-west intertidal outcrop (triggers dramatic wave wrap & contact spray!)
  { u: 7.6, v: 7.4, ru: 2.25, rv: 1.75, h: 2.45, rot: 0.72, seed: 26 },
  { u: 10.2, v: 5.2, ru: 1.18, rv: 1.38, h: 1.42, rot: -0.35, seed: 31 },
  { u: 4.6, v: 4.5, ru: 0.96, rv: 0.82, h: 0.86, rot: 0.25, seed: 32 },
  // Mid-east low surf rock pair (leaves wide clean central beach v ∈ [-9, +3]!)
  { u: 9.2, v: -10.8, ru: 1.95, rv: 1.45, h: 1.92, rot: 0.88, seed: 40 },
  { u: 11.8, v: -12.1, ru: 1.08, rv: 0.95, h: 1.25, rot: 1.65, seed: 48 },
  // East river-mouth spit anchor boulders (framing the transition to the river mouth)
  { u: 2.6, v: -17.6, ru: 2.05, rv: 1.62, h: 1.95, rot: 0.18, seed: 53 },
  { u: 5.4, v: -19.2, ru: 1.22, rv: 1.04, h: 1.18, rot: 1.15, seed: 62 },
];

for (const r of BEACH_ROCKS) {
  r.base = beachTerrainHeightLocal(r.u, r.v) - 0.28;
  r.c = Math.cos(r.rot);
  r.s = Math.sin(r.rot);
}

export function beachRockLocal(u, v, r) {
  return [
    (r.c * (u - r.u) + r.s * (v - r.v)) / r.ru,
    (-r.s * (u - r.u) + r.c * (v - r.v)) / r.rv,
  ];
}

export function beachRockTop(u, v, r, detail = 1) {
  const [a, b] = beachRockLocal(u, v, r);
  const theta = Math.atan2(b, a);
  const edge = 1.0 + 0.075 * Math.sin(theta * 3.0 + r.seed) + 0.037 * Math.cos(theta * 5.0 - r.seed);
  const q = Math.pow(Math.abs(a / edge), 2.65) + Math.pow(Math.abs(b / edge), 2.65);
  if (q >= 1.0) return -100.0;
  const worn = Math.pow(1.0 - q, 0.37);
  const smin = (x, y, k) => {
    const h = clamp(0.5 + 0.5 * (y - x) / k, 0.0, 1.0);
    return y * (1.0 - h) + x * h - k * h * (1.0 - h);
  };
  let cap = smin(worn, 0.76 + 0.12 * a - 0.095 * b, 0.055);
  cap = smin(cap, 0.97 + 0.58 * a + 0.21 * b, 0.048);
  cap = smin(cap, 1.06 - 0.24 * a - 0.69 * b, 0.050);
  cap = smin(cap, 1.08 + 0.18 * a + 0.68 * b, 0.050);
  const fracture = 0.022 * Math.exp(-Math.abs(a + 0.39 * b - 0.16) * 65.0) * smooth(0.2, 0.9, cap);
  const strata = 0.010 * Math.sin(a * 14.0 + b * 7.0 + r.seed) + 0.006 * Math.sin(a * 29.0 - b * 17.0);
  return r.base + r.h * (cap + strata * worn * detail - fracture);
}

// Effective solver bed elevation (sand height + solid rock obstacles)
export function beachBedHeightLocal(u, v) {
  let y = beachTerrainHeightLocal(u, v);
  for (let i = 0; i < BEACH_ROCKS.length; i++) {
    const r = BEACH_ROCKS[i];
    if (Math.abs(u - r.u) < r.ru * 1.35 && Math.abs(v - r.v) < r.rv * 1.4) {
      y = Math.max(y, beachRockTop(u, v, r) - 0.035);
    }
  }
  return y;
}

// Exact 4 incommensurate shallow-water wave trains from ocean-beach-waves (coast.js)
export const BEACH_WAVES = [
  { a: 0.27, k: 0.192, w: 0.85, z: 0.072, p: 0.3 },
  { a: 0.15, k: 0.263, w: 1.13, z: -0.063, p: 2.1 },
  { a: 0.068, k: 0.395, w: 1.65, z: 0.117, p: 4.7 },
  { a: 0.032, k: 0.84, w: 2.78, z: -0.31, p: 1.2 },
];

// Push camera/player smoothly around surf boulders so camera never clips inside stone
export function resolveBeachRockCollision(pos, margin = 0.72) {
  if (pos.x < -52.0 || pos.x > 16.0 || pos.z < -146.0 || pos.z > -92.0 || pos.y > 5.0) return;
  const loc = worldToBeach(pos.x, pos.z);
  let { u, v } = loc;
  let moved = false;
  for (let i = 0; i < BEACH_ROCKS.length; i++) {
    const r = BEACH_ROCKS[i];
    const [a, b] = beachRockLocal(u, v, r);
    const q = Math.hypot(a, b);
    const bound = 1.08 + margin / Math.min(r.ru, r.rv);
    if (q < bound - 1e-5 && pos.y < r.base + r.h + 0.45) {
      const aa = (q < 0.001 ? 1.0 : a / q) * bound;
      const bb = (q < 0.001 ? 0.0 : b / q) * bound;
      u = r.u + r.c * aa * r.ru - r.s * bb * r.rv;
      v = r.v + r.s * aa * r.ru + r.c * bb * r.rv;
      moved = true;
    }
  }
  if (moved) {
    const w = beachToWorld(u, v);
    pos.x = w.x;
    pos.z = w.z;
  }
}

// Postcard waterline viewpoint: standing on the gentle western beach slope looking diagonally
// across the golden wet-sand swash, breaking lacy waves, coastal boulders, and the emerald
// river mouth + vermilion arch bridge right beside the beach!
export function getRiverMouthBeachViewpoint() {
  const camW = beachToWorld(-2.2, 13.5);
  const camY = beachTerrainHeightLocal(-2.2, 13.5) + 3.15;
  const lookW = beachToWorld(4.8, -16.5);
  const lookY = 0.65;
  const dx = lookW.x - camW.x;
  const dy = lookY - camY;
  const dz = lookW.z - camW.z;
  return {
    name: 'River Mouth Sandy Beach · 河口沙灘',
    pos: [camW.x, camY, camW.z],
    yaw: Math.atan2(-dx, -dz),
    pitch: Math.atan2(dy, Math.hypot(dx, dz)),
  };
}
