// ============================================================================
// Off-Main-Thread Background Web Worker: Seabed Micro-Detritus Scatterer
// (Inspired by Afterlight's scree.worker — generates ~9,000 physically-aligned
//  calcified coral twigs, seashells & basalt pebbles flush on the ocean floor!)
// ============================================================================

function createRng(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Write a column-major 4x4 matrix aligned to surface normal (nx, ny, nz),
 * rotated by random yaw `ang` around normal, with non-uniform scale (sx, sy, sz).
 */
function writeAlignedMatrix(out, idx16, px, py, pz, nx, ny, nz, ang, sx, sy, sz) {
  // Build orthonormal tangent basis (tx,ty,tz), (bx,by,bz) around unit normal (nx,ny,nz)
  let ux = 0, uy = 1, uz = 0;
  if (Math.abs(ny) > 0.92) {
    ux = 1; uy = 0; uz = 0;
  }
  // t = normalize(cross(u, n))
  let tx = uy * nz - uz * ny;
  let ty = uz * nx - ux * nz;
  let tz = ux * ny - uy * nx;
  const tl = Math.hypot(tx, ty, tz) || 1;
  tx /= tl; ty /= tl; tz /= tl;
  // b = cross(n, t)
  const bx = ny * tz - nz * ty;
  const by = nz * tx - nx * tz;
  const bz = nx * ty - ny * tx;

  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const rx = (tx * ca + bx * sa) * sx;
  const ry = (ty * ca + by * sa) * sx;
  const rz = (tz * ca + bz * sa) * sx;

  const fx = (-tx * sa + bx * ca) * sz;
  const fy = (-ty * sa + by * ca) * sz;
  const fz = (-tz * sa + bz * ca) * sz;

  const nxs = nx * sy;
  const nys = ny * sy;
  const nzs = nz * sy;

  out[idx16 + 0] = rx;  out[idx16 + 1] = ry;  out[idx16 + 2] = rz;  out[idx16 + 3] = 0;
  out[idx16 + 4] = nxs; out[idx16 + 5] = nys; out[idx16 + 6] = nzs; out[idx16 + 7] = 0;
  out[idx16 + 8] = fx;  out[idx16 + 9] = fy;  out[idx16 + 10] = fz; out[idx16 + 11] = 0;
  out[idx16 + 12] = px; out[idx16 + 13] = py; out[idx16 + 14] = pz; out[idx16 + 15] = 1;
}

self.onmessage = (e) => {
  const { wp, wn, nv, counts } = e.data;
  const rng = createRng(20261213);

  // Collect upward-facing underwater seabed vertices within explore radius
  const sandCandidates = [];
  const reefCandidates = [];
  const stride = Math.max(1, Math.floor(nv / 22000));

  for (let i = 0; i < nv; i += stride) {
    const i3 = i * 3;
    const x = wp[i3];
    const y = wp[i3 + 1];
    const z = wp[i3 + 2];
    if (y > -1.1 || y < -48.0) continue;
    if (Math.abs(x) > 106 || z > 106 || z < -118) continue;
    const nx = wn[i3];
    const ny = wn[i3 + 1];
    const nz = wn[i3 + 2];
    if (ny < 0.56) continue;
    if (ny > 0.87) sandCandidates.push(i);
    else reefCandidates.push(i);
  }

  const nCoral = counts?.coral ?? 3400;
  const nShell = counts?.shell ?? 2800;
  const nPebble = counts?.pebble ?? 2400;

  const coralMats = new Float32Array(nCoral * 16);
  const coralCols = new Float32Array(nCoral * 3);
  const shellMats = new Float32Array(nShell * 16);
  const shellCols = new Float32Array(nShell * 3);
  const pebbleMats = new Float32Array(nPebble * 16);
  const pebbleCols = new Float32Array(nPebble * 3);

  const pickIdx = (arr, fallback) => {
    const src = arr.length > 0 ? arr : fallback;
    return src[(rng() * src.length) | 0];
  };

  // Focus extra organic clusters near hero landmarks (Coral Canyon, Shipwreck, Fighter Wreck, Sponge Valley, Purple Grotto)
  const samplePoint = (preferSand) => {
    const primary = preferSand ? sandCandidates : reefCandidates;
    const secondary = preferSand ? reefCandidates : sandCandidates;
    const vi = pickIdx(rng() < 0.78 ? primary : secondary, sandCandidates.length ? sandCandidates : reefCandidates);
    const i3 = vi * 3;
    let nx = wn[i3], ny = wn[i3 + 1], nz = wn[i3 + 2];
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    // Slight jitter within the local tangent plane so clusters feel organic instead of grid-locked
    const jA = rng() * Math.PI * 2;
    const jR = rng() * 0.65;
    const px = wp[i3] + Math.cos(jA) * jR * (1 - Math.abs(nx) * 0.6);
    const pz = wp[i3 + 2] + Math.sin(jA) * jR * (1 - Math.abs(nz) * 0.6);
    const py = wp[i3 + 1] + 0.012;
    return { px, py, pz, nx, ny, nz };
  };

  // 1. Bleached Dead Coral Branches & Reef Rubble (bone ivory, weathered pink, pale ochre)
  for (let i = 0; i < nCoral; i++) {
    const { px, py, pz, nx, ny, nz } = samplePoint(false);
    const sc = 0.09 + Math.pow(rng(), 1.6) * 0.24;
    writeAlignedMatrix(
      coralMats,
      i * 16,
      px,
      py + sc * 0.14,
      pz,
      nx,
      ny,
      nz,
      rng() * Math.PI * 2,
      sc * (1.2 + rng() * 0.9),
      sc * (0.45 + rng() * 0.55),
      sc * (0.65 + rng() * 0.65)
    );
    const t = rng();
    if (t < 0.58) {
      // Sun-bleached porous coral bone
      const v = 0.64 + rng() * 0.24;
      coralCols[i * 3 + 0] = v;
      coralCols[i * 3 + 1] = v * 0.96;
      coralCols[i * 3 + 2] = v * 0.85;
    } else if (t < 0.84) {
      // Aged warm coral terracotta / pale salmon skeleton
      coralCols[i * 3 + 0] = 0.68 + rng() * 0.22;
      coralCols[i * 3 + 1] = 0.44 + rng() * 0.18;
      coralCols[i * 3 + 2] = 0.36 + rng() * 0.16;
    } else {
      // Algae-dusted reef rubble
      coralCols[i * 3 + 0] = 0.34 + rng() * 0.16;
      coralCols[i * 3 + 1] = 0.44 + rng() * 0.18;
      coralCols[i * 3 + 2] = 0.32 + rng() * 0.14;
    }
  }

  // 2. Calcified Seashells, Scallop Halves & Mother-of-Pearl Shards on White Sand
  for (let i = 0; i < nShell; i++) {
    const { px, py, pz, nx, ny, nz } = samplePoint(true);
    const sc = 0.065 + Math.pow(rng(), 1.8) * 0.165;
    writeAlignedMatrix(
      shellMats,
      i * 16,
      px,
      py + sc * 0.12,
      pz,
      nx,
      ny,
      nz,
      rng() * Math.PI * 2,
      sc * (0.9 + rng() * 0.45),
      sc * (0.38 + rng() * 0.32),
      sc * (0.85 + rng() * 0.45)
    );
    const t = rng();
    if (t < 0.62) {
      // Pearly cream scallop
      const v = 0.72 + rng() * 0.22;
      shellCols[i * 3 + 0] = v;
      shellCols[i * 3 + 1] = v * 0.94;
      shellCols[i * 3 + 2] = v * 0.84;
    } else {
      // Warm peach / apricot conch shell fragment (pops vividly under Dive Torch!)
      shellCols[i * 3 + 0] = 0.84 + rng() * 0.14;
      shellCols[i * 3 + 1] = 0.56 + rng() * 0.18;
      shellCols[i * 3 + 2] = 0.42 + rng() * 0.16;
    }
  }

  // 3. Rounded Basalt Pebbles & Calcified Shingle Stones
  for (let i = 0; i < nPebble; i++) {
    const { px, py, pz, nx, ny, nz } = samplePoint(rng() < 0.5);
    const sc = 0.08 + Math.pow(rng(), 1.5) * 0.26;
    writeAlignedMatrix(
      pebbleMats,
      i * 16,
      px,
      py + sc * 0.16,
      pz,
      nx,
      ny,
      nz,
      rng() * Math.PI * 2,
      sc * (0.8 + rng() * 0.6),
      sc * (0.42 + rng() * 0.35),
      sc * (0.75 + rng() * 0.55)
    );
    const v = 0.20 + rng() * 0.28;
    const mossy = rng() < 0.32 ? 0.08 : 0.0;
    pebbleCols[i * 3 + 0] = v;
    pebbleCols[i * 3 + 1] = v + mossy + 0.02;
    pebbleCols[i * 3 + 2] = v + 0.01;
  }

  self.postMessage(
    {
      coralMats,
      coralCols,
      nCoral,
      shellMats,
      shellCols,
      nShell,
      pebbleMats,
      pebbleCols,
      nPebble,
    },
    [
      coralMats.buffer,
      coralCols.buffer,
      shellMats.buffer,
      shellCols.buffer,
      pebbleMats.buffer,
      pebbleCols.buffer,
    ]
  );
};
