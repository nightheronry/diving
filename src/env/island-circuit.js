import {
  forestRoadX,
  forestRoadY,
  eastCoastRoadPos,
  westPassRoadPos,
  southTurnRoadPos,
  coastalTrailZ,
  coastalTrailY,
  WEST_TUNNEL_PORTAL,
} from './okinawa-creek.js';

// ============================================================================
// Unified Single-Source-of-Truth 360° Island Circuit & Continuous Mountain Tunnel
//  Counter-clockwise closed driving loop (~1,018 m):
//   1) Lakeside Forest Highway          (z: -163.5 -> -434.0)
//   2) Northern R=16m Mountain Turn     (26.5,-434 -> 10.5,-450)
//   3) Northern Arched Steel Bridge #1  (x: +10.5 -> -22.2 at z=-450)
//   4) Continuous 372m Underground Tunnel connecting BOTH portals!
//      North Portal (-22.2, 11.00, -450.0) <-> West Portal (-210.0, 14.34, -172.0)
//   5) West Mountain Pass Road          (-210,-172 -> -176,-106.9)
//   6) Volcanic Coastal Clifftop Drive  (x: -176.0 -> -46.0)
//   7) East Coastal Headland Road       (-46,-126 -> +8.5,-154)
//   8) Vermilion-Red Creek-Mouth Bridge #2 (x: +8.5 -> +34.0 at z=-154)
//   9) South R=9.5m Y-Interchange Turn  (34.0,-154 -> 43.5,-163.5)
// ============================================================================

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}
function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}

export const NORTH_BRIDGE_Z = -450.0;
export const NORTH_BRIDGE_EAST_X = 10.5;
export const NORTH_BRIDGE_WEST_X = -22.2;
export const NORTH_BRIDGE_BASE_Y = forestRoadY(NORTH_BRIDGE_Z); // 10.88m

export const RED_BRIDGE_Z = -154.0;
export const RED_BRIDGE_WEST_X = 8.5;
export const RED_BRIDGE_EAST_X = 34.0;
export const RED_BRIDGE_BASE_Y = 9.0;
export const RED_BRIDGE_HALF_W = 2.85;

// Continuous 372m 3D Underground Mountain Tunnel Spine (North Portal -> West Portal):
// Straight 31.8m entry throat -> smooth wide-radius cubic curve deep under +70..+96m mountain rock -> straight 32.0m exit throat!
const TUN_N_Y = NORTH_BRIDGE_BASE_Y + 0.12; // 11.00m (exact North Bridge west abutment deckY)
const TUN_W_Y = WEST_TUNNEL_PORTAL.y + 0.14; // 14.34m (exact West Tunnel Portal deckY)
const TUN_A_X = -54.0;
const TUN_A_Z = NORTH_BRIDGE_Z;
const TUN_B_X = WEST_TUNNEL_PORTAL.x - WEST_TUNNEL_PORTAL.dirX * 32.0; // -224.31
const TUN_B_Z = WEST_TUNNEL_PORTAL.z - WEST_TUNNEL_PORTAL.dirZ * 32.0; // -200.62
const TUN_C1_X = TUN_A_X - 110.0; // -164.0 (pure West tangent matching North throat!)
const TUN_C1_Z = TUN_A_Z;
const TUN_C2_X = TUN_B_X - WEST_TUNNEL_PORTAL.dirX * 135.0; // -284.68 (pure SSE tangent matching West throat!)
const TUN_C2_Z = TUN_B_Z - WEST_TUNNEL_PORTAL.dirZ * 135.0; // -321.36

export function sampleTunnelBore(u) {
  const t = clamp(u, 0.0, 1.0);
  if (t <= 0.085) {
    const f = t / 0.085;
    return {
      x: lerp(NORTH_BRIDGE_WEST_X, TUN_A_X, f),
      y: TUN_N_Y,
      z: NORTH_BRIDGE_Z,
      halfW: 3.78,
      rIn: 4.90,
    };
  }
  if (t >= 0.914) {
    const f = (t - 0.914) / 0.086;
    return {
      x: lerp(TUN_B_X, WEST_TUNNEL_PORTAL.x, f),
      y: TUN_W_Y,
      z: lerp(TUN_B_Z, WEST_TUNNEL_PORTAL.z, f),
      halfW: 2.95,
      rIn: 4.65,
    };
  }
  const f = (t - 0.085) / 0.829;
  const om = 1.0 - f;
  const x = om * om * om * TUN_A_X + 3 * om * om * f * TUN_C1_X + 3 * om * f * f * TUN_C2_X + f * f * f * TUN_B_X;
  const z = om * om * om * TUN_A_Z + 3 * om * om * f * TUN_C1_Z + 3 * om * f * f * TUN_C2_Z + f * f * f * TUN_B_Z;
  const y = lerp(TUN_N_Y, TUN_W_Y, smoothstep(0.0, 1.0, f));
  const halfW = lerp(3.78, 2.95, smoothstep(0.05, 0.95, f));
  const rIn = lerp(4.90, 4.65, smoothstep(0.05, 0.95, f));
  return { x, y, z, halfW, rIn };
}

// Segment definitions around the closed 360° counter-clockwise circuit
const SEGMENT_SPECS = [
  {
    id: 'forest-highway',
    name: '🌲 森林公路 · 夕陽林道',
    steps: 280,
    sample: (u) => {
      const z = lerp(-163.5, -434.0, u);
      return {
        x: forestRoadX(z),
        y: forestRoadY(z) + 0.14,
        z,
        halfW: 3.78,
        idealLaneU: 1.56,
        maxLaneU: 2.35,
        tunnel: 0.0,
        coastal: 0.0,
        forest: lerp(0.55, 1.0, smoothstep(0.0, 0.12, u)),
        bridge: 0.0,
        coverWeight: smoothstep(0.08, 0.16, u) * (1.0 - smoothstep(0.28, 0.40, u)),
        cruiseSpeed: 13.8,
      };
    },
  },
  {
    id: 'north-turn',
    name: '⛰️ 北段山崖彎道',
    steps: 36,
    sample: (u) => {
      const ang = u * Math.PI * 0.5;
      return {
        x: 10.5 + Math.cos(ang) * 16.0,
        y: lerp(NORTH_BRIDGE_BASE_Y + 0.14, NORTH_BRIDGE_BASE_Y + 0.12, u),
        z: -434.0 - Math.sin(ang) * 16.0,
        halfW: 3.78,
        idealLaneU: lerp(1.56, 1.35, u),
        maxLaneU: 2.20,
        tunnel: 0.0,
        coastal: 0.0,
        forest: 1.0,
        bridge: 0.0,
        coverWeight: 0.0,
        cruiseSpeed: 10.8,
      };
    },
  },
  {
    id: 'north-bridge',
    name: '🌉 北側拱形鋼鐵橋',
    steps: 44,
    sample: (u) => {
      const x = lerp(NORTH_BRIDGE_EAST_X, NORTH_BRIDGE_WEST_X, u);
      const y = NORTH_BRIDGE_BASE_Y + Math.sin(u * Math.PI) * 1.05 + 0.12;
      return {
        x,
        y,
        z: NORTH_BRIDGE_Z,
        halfW: 3.78,
        idealLaneU: lerp(1.35, 1.22, u),
        maxLaneU: 2.15,
        tunnel: smoothstep(0.84, 1.0, u) * 0.22,
        coastal: 0.0,
        forest: 1.0,
        bridge: 1.0,
        coverWeight: 0.0,
        cruiseSpeed: 12.2,
      };
    },
  },
  {
    id: 'mountain-tunnel',
    name: '🚇 貫山照明隧道',
    steps: 360,
    sample: (u) => {
      const p = sampleTunnelBore(u);
      // Ramp tunnel darkness cleanly over first ~14m & last ~14m inside the 372m bore!
      const tIn = smoothstep(0.0, 0.042, u);
      const tOut = 1.0 - smoothstep(0.958, 1.0, u);
      const tun = clamp(0.22 + 0.78 * tIn * tOut, 0.0, 1.0);
      return {
        x: p.x,
        y: p.y,
        z: p.z,
        halfW: p.halfW,
        idealLaneU: lerp(1.22, 0.96, u),
        maxLaneU: lerp(2.10, 1.55, u),
        tunnel: tun,
        coastal: smoothstep(0.75, 1.0, u) * 0.75,
        forest: 1.0 - smoothstep(0.65, 1.0, u) * 0.85,
        bridge: 0.0,
        coverWeight: 0.0,
        cruiseSpeed: 15.8,
      };
    },
  },
  {
    id: 'west-pass',
    name: '🌲 西側山道 · 隧道出口',
    steps: 80,
    sample: (u) => {
      const p = westPassRoadPos(u);
      return {
        x: p.x,
        y: p.y + lerp(0.14, 0.08, smoothstep(0.88, 1.0, u)),
        z: p.z,
        halfW: lerp(2.95, 1.85, smoothstep(0.55, 1.0, u)),
        idealLaneU: lerp(0.96, 0.0, smoothstep(0.18, 0.82, u)),
        maxLaneU: lerp(1.50, 0.58, smoothstep(0.45, 0.95, u)),
        tunnel: (1.0 - smoothstep(0.0, 0.14, u)) * 0.22,
        coastal: lerp(0.75, 0.95, smoothstep(0.0, 0.5, u)),
        forest: lerp(0.15, 0.0, smoothstep(0.0, 0.5, u)),
        bridge: 0.0,
        coverWeight: 0.0,
        cruiseSpeed: 11.4,
      };
    },
  },
  {
    id: 'coastal-trail',
    name: '🍊 火山海岸景觀道',
    steps: 150,
    sample: (u) => {
      const x = lerp(-176.0, -46.0, u);
      const yOff = 0.08 + smoothstep(0.94, 1.0, u) * 0.06;
      return {
        x,
        y: coastalTrailY(x) + yOff,
        z: coastalTrailZ(x),
        halfW: 1.85,
        idealLaneU: 0.0, // Centered along scenic single-lane basalt-walled coastal cliff drive!
        maxLaneU: 0.55,
        tunnel: 0.0,
        coastal: lerp(0.95, 0.55, smoothstep(0.78, 1.0, u)),
        forest: lerp(0.0, 0.20, smoothstep(0.78, 1.0, u)),
        bridge: 0.0,
        coverWeight: 0.0,
        cruiseSpeed: 10.6,
      };
    },
  },
  {
    id: 'east-headland',
    name: '🌊 綠岬濱海公路',
    steps: 72,
    sample: (u) => {
      const p = eastCoastRoadPos(u);
      return {
        x: p.x,
        y: p.y + 0.14,
        z: p.z,
        halfW: lerp(2.15, RED_BRIDGE_HALF_W, smoothstep(0.0, 0.35, u)),
        idealLaneU: lerp(0.0, 1.08, smoothstep(0.15, 0.78, u)),
        maxLaneU: lerp(0.62, 1.50, smoothstep(0.12, 0.60, u)),
        tunnel: 0.0,
        coastal: lerp(0.55, 0.0, smoothstep(0.0, 0.65, u)),
        forest: lerp(0.20, 0.38, u),
        bridge: 0.0,
        coverWeight: 0.0,
        cruiseSpeed: 11.8,
      };
    },
  },
  {
    id: 'red-bridge',
    name: '🌉 溪口朱紅鋼拱橋',
    steps: 36,
    sample: (u) => {
      const x = lerp(RED_BRIDGE_WEST_X, RED_BRIDGE_EAST_X, u);
      const y = RED_BRIDGE_BASE_Y + Math.sin(u * Math.PI) * 1.55 + 0.14;
      return {
        x,
        y,
        z: RED_BRIDGE_Z,
        halfW: RED_BRIDGE_HALF_W,
        idealLaneU: 1.08,
        maxLaneU: 1.50,
        tunnel: 0.0,
        coastal: 0.0,
        forest: lerp(0.38, 0.46, u),
        bridge: 1.0,
        coverWeight: 0.0,
        cruiseSpeed: 11.6,
      };
    },
  },
  {
    id: 'south-turn',
    name: '🛣️ 溪口東岸聯絡彎道',
    steps: 26,
    sample: (u) => {
      const p = southTurnRoadPos(u);
      return {
        x: p.x,
        y: p.y + 0.14,
        z: p.z,
        halfW: lerp(RED_BRIDGE_HALF_W, 3.78, u),
        idealLaneU: lerp(1.08, 1.56, u),
        maxLaneU: lerp(1.50, 2.30, u),
        tunnel: 0.0,
        coastal: 0.0,
        forest: lerp(0.46, 0.55, u),
        bridge: 0.0,
        coverWeight: 0.0,
        cruiseSpeed: 9.8,
      };
    },
  },
];

// Build dense arc-length-parameterized closed loop table once at module load
const samples = [];
const segments = [];
let accS = 0.0;

for (let si = 0; si < SEGMENT_SPECS.length; si++) {
  const spec = SEGMENT_SPECS[si];
  const segStartS = accS;
  const startStep = si === 0 ? 0 : 1; // avoid duplicate endpoint sample between adjacent segments
  for (let k = startStep; k <= spec.steps; k++) {
    const u = k / spec.steps;
    const pt = spec.sample(u);
    if (samples.length > 0) {
      const prev = samples[samples.length - 1];
      accS += Math.hypot(pt.x - prev.x, pt.y - prev.y, pt.z - prev.z);
    }
    samples.push({
      s: accS,
      segIdx: si,
      segmentId: spec.id,
      segmentName: spec.name,
      ...pt,
      tanX: 0,
      tanY: 0,
      tanZ: -1,
      rightX: 1,
      rightZ: 0,
      curv: 0,
    });
  }
  segments.push({
    id: spec.id,
    name: spec.name,
    startS: segStartS,
    endS: accS,
    midS: 0.5 * (segStartS + accS),
  });
}

// Close the loop seamlessly (last sample wraps right onto samples[0])
const lastPt = samples[samples.length - 1];
const firstPt = samples[0];
const closeGap = Math.hypot(firstPt.x - lastPt.x, firstPt.y - lastPt.y, firstPt.z - lastPt.z);
const totalLength = accS + closeGap;
// Remove duplicate closing point if essentially identical
if (closeGap < 0.05 && samples.length > 2) {
  samples.pop();
}
const N = samples.length;

// Precompute smooth wrapped 3D tangents, right vectors, and signed horizontal curvature (curv > 0 = turning right, curv < 0 = turning left)
for (let i = 0; i < N; i++) {
  const iP = (i - 3 + N) % N;
  const iN = (i + 3) % N;
  const pP = samples[iP];
  const pN = samples[iN];
  const dx = pN.x - pP.x;
  const dy = pN.y - pP.y;
  const dz = pN.z - pP.z;
  const len3 = Math.hypot(dx, dy, dz) || 1.0;
  const tx = dx / len3;
  const ty = dy / len3;
  const tz = dz / len3;
  const lenXZ = Math.hypot(tx, tz) || 1.0;
  // Right vector in XZ = cross(tan, up(0,1,0)) = (-tz, 0, tx)
  const rx = -tz / lenXZ;
  const rz = tx / lenXZ;
  samples[i].tanX = tx;
  samples[i].tanY = ty;
  samples[i].tanZ = tz;
  samples[i].rightX = rx;
  samples[i].rightZ = rz;
}

for (let i = 0; i < N; i++) {
  const iP = (i - 4 + N) % N;
  const iN = (i + 4) % N;
  const a = samples[iP];
  const b = samples[iN];
  let ds = b.s - a.s;
  if (ds < 0) ds += totalLength;
  ds = Math.max(ds, 0.5);
  // Signed turn rate d(yaw)/ds: positive = right turn, negative = left turn
  const crossY = a.tanX * b.tanZ - a.tanZ * b.tanX;
  const dotXZ = clamp(a.tanX * b.tanX + a.tanZ * b.tanZ, -1.0, 1.0);
  const dAng = Math.atan2(crossY, dotXZ);
  samples[i].curv = dAng / ds;
}

export function wrapCircuitS(s) {
  return ((s % totalLength) + totalLength) % totalLength;
}

export function sampleIslandCircuitAtS(rawS) {
  const s = wrapCircuitS(rawS);
  // Binary search samples[lo].s <= s < samples[lo+1].s
  let lo = 0;
  let hi = N - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (samples[mid].s <= s) lo = mid;
    else hi = mid - 1;
  }
  const i0 = lo;
  const i1 = (lo + 1) % N;
  const a = samples[i0];
  const b = samples[i1];
  const span = i1 === 0 ? totalLength - a.s : b.s - a.s;
  const f = span > 1e-5 ? clamp((s - a.s) / span, 0.0, 1.0) : 0.0;

  const tx = lerp(a.tanX, b.tanX, f);
  const ty = lerp(a.tanY, b.tanY, f);
  const tz = lerp(a.tanZ, b.tanZ, f);
  const tLen = Math.hypot(tx, ty, tz) || 1.0;
  const ntx = tx / tLen;
  const nty = ty / tLen;
  const ntz = tz / tLen;
  const xzLen = Math.hypot(ntx, ntz) || 1.0;

  return {
    s,
    progress: s / totalLength,
    x: lerp(a.x, b.x, f),
    y: lerp(a.y, b.y, f),
    z: lerp(a.z, b.z, f),
    tanX: ntx,
    tanY: nty,
    tanZ: ntz,
    rightX: -ntz / xzLen,
    rightZ: ntx / xzLen,
    curv: lerp(a.curv, b.curv, f),
    halfW: lerp(a.halfW, b.halfW, f),
    idealLaneU: lerp(a.idealLaneU, b.idealLaneU, f),
    maxLaneU: lerp(a.maxLaneU, b.maxLaneU, f),
    tunnelFactor: lerp(a.tunnel, b.tunnel, f),
    coastalFactor: lerp(a.coastal, b.coastal, f),
    forestFactor: lerp(a.forest, b.forest, f),
    bridgeFactor: lerp(a.bridge, b.bridge, f),
    coverWeight: lerp(a.coverWeight, b.coverWeight, f),
    cruiseSpeed: lerp(a.cruiseSpeed, b.cruiseSpeed, f),
    segmentId: a.segmentId,
    segmentName: a.segmentName,
  };
}

export function getCircuitSFromForestZ(z) {
  const hw = segments[0]; // forest-highway
  const u = clamp((z - -163.5) / (-434.0 - -163.5), 0.0, 1.0);
  // Find exact matching sample along forest-highway by z
  let bestS = lerp(hw.startS, hw.endS, u);
  let bestErr = 1e9;
  for (let i = 0; i < N; i++) {
    if (samples[i].segIdx !== 0) break;
    const err = Math.abs(samples[i].z - z);
    if (err < bestErr) {
      bestErr = err;
      bestS = samples[i].s;
    }
  }
  return bestS;
}

export function getCircuitLandmarkS(landmarkId) {
  const byId = Object.fromEntries(segments.map((seg) => [seg.id, seg]));
  switch (landmarkId) {
    case 'highway':
    case 'forest-highway':
      return getCircuitSFromForestZ(-214.0);
    case 'north-turn':
      return byId['north-turn'].startS + 4.0;
    case 'north-bridge':
      return byId['north-bridge'].startS - 6.0; // Approach right onto Northern Steel Bridge!
    case 'tunnel':
    case 'tunnel-north':
      return byId['mountain-tunnel'].startS + 26.0; // Inside North Mountain Tunnel heading in!
    case 'tunnel-mid':
      return byId['mountain-tunnel'].midS;
    case 'tunnel-west':
      return byId['mountain-tunnel'].endS - 26.0; // Approaching sunlit West Mountain Tunnel Exit!
    case 'west-pass':
      return byId['west-pass'].startS + 14.0;
    case 'coastal':
    case 'coastal-trail':
      return byId['coastal-trail'].startS + 34.0; // Cliffside overlooking ocean & silver grass!
    case 'coastal-orchard':
      return byId['coastal-trail'].endS - 32.0; // Citrus orchard basalt lane!
    case 'east-headland':
      return byId['east-headland'].startS + 14.0;
    case 'red-bridge':
      return byId['red-bridge'].startS - 10.0; // Approach straight onto Vermilion-Red Creek-Mouth Arch Bridge!
    case 'south-turn':
      return byId['south-turn'].startS;
    default:
      return getCircuitSFromForestZ(-214.0);
  }
}

export const ISLAND_CIRCUIT = {
  totalLength,
  segments,
  sampleAtS: sampleIslandCircuitAtS,
  wrapS: wrapCircuitS,
  sFromForestZ: getCircuitSFromForestZ,
  sForLandmark: getCircuitLandmarkS,
};
