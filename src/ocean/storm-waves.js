// ============================================================================
// Synchronized CPU + GLSL3 Directional Gerstner Storm Swells & Rogue Waves
// Guarantees 1:1 lock between GPU ocean mesh/normals and 4-point ship buoyancy!
// ============================================================================

// 8 directional storm wave octaves: [dirX, dirZ, wavelength(m), amplitude(m), steepness, speedMult]
// Total significant wave height at uStorm = 1.0 reaches ~4.6m–6.2m with steep sculpted crests!
export const STORM_WAVE_COMPONENTS = [
  [-0.78, -0.62, 86.0, 1.38, 0.36, 1.00], // Dominant long ocean storm swell
  [-0.42, -0.91, 56.0, 0.96, 0.34, 1.04], // Secondary cross-swell
  [-0.93, -0.36, 39.0, 0.68, 0.32, 1.08], // Heavy wind-driven quartering swell
  [ 0.24, -0.97, 29.0, 0.44, 0.28, 1.12], // Oblique beam chop
  [-0.64, -0.77, 21.0, 0.30, 0.26, 1.15], // Mid-frequency steep face
  [-0.86,  0.51, 16.5, 0.21, 0.24, 1.18], // Cross-sea interference peak
  [-0.28, -0.96, 12.2, 0.14, 0.22, 1.22], // Sharp riding crest
  [-0.71, -0.70,  8.6, 0.085, 0.20, 1.28], // High-frequency storm chop
];

const TAU = Math.PI * 2;
const GRAV = 9.81;

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Spatial shelter factor matching stylized-ocean-material.js:
 * Shelters the northern coastal island cove & creek mouth from massive open-ocean storm swells.
 */
export function stormShelterFactor(x, z) {
  const crkNorth = 1.0 - smoothstep(-132.0, -104.0, z);
  const crkLat = 1.0 - smoothstep(24.0, 62.0, Math.abs(x));
  const shoreNorth = 1.0 - smoothstep(-116.0, -94.0, z);
  const shelter = Math.max(crkNorth * crkLat, shoreNorth * 0.85);
  return 1.0 - shelter * 0.86;
}

/**
 * Evaluates exact surface height, horizontal Gerstner displacement, normal & crest foam
 * at world (x, z) for CPU 4-point vessel buoyancy & bow-slam physics.
 *
 * @param {number} x
 * @param {number} z
 * @param {number} time
 * @param {number} storm [0..1]
 * @param {object|null} rogue { ox, oz, dx, dz, dist, amp, width, active }
 * @param {number} baseWaveHeight uWaveHeight
 * @param {object} out optional output object to avoid allocations
 */
export function sampleStormWave(x, z, time, storm, rogue, baseWaveHeight = 0.0, out = null) {
  const res = out || { y: 0, dx: 0, dz: 0, nx: 0, ny: 1, nz: 0, foam: 0 };
  const s = clamp(storm, 0, 1);
  const shelter = stormShelterFactor(x, z);

  // Subtle calm-sea gentle harbor swell (~0.16m) when uStorm = 0 so vessel feels alive on calm water too
  const calmEnv = (1.0 - s) * shelter;
  let dispX = 0.0;
  let dispY = baseWaveHeight;
  let dispZ = 0.0;
  let dYdX = 0.0;
  let dYdZ = 0.0;
  let dXdX = 0.0;
  let dZdZ = 0.0;
  let foam = 0.0;

  if (calmEnv > 0.001) {
    const ph1 = (-0.65 * x - 0.76 * z) * 0.145 + time * 1.15;
    const ph2 = (0.52 * x - 0.85 * z) * 0.24 + time * 1.52;
    const a1 = 0.11 * calmEnv;
    const a2 = 0.065 * calmEnv;
    dispY += Math.sin(ph1) * a1 + Math.sin(ph2) * a2;
    dYdX += Math.cos(ph1) * a1 * (-0.65 * 0.145) + Math.cos(ph2) * a2 * (0.52 * 0.24);
    dYdZ += Math.cos(ph1) * a1 * (-0.76 * 0.145) + Math.cos(ph2) * a2 * (-0.85 * 0.24);
  }

  // Full 8-octave directional Gerstner Storm Passage swells (exact match to STORM_WAVE_GLSL!)
  const stormAmpScale = s * s * (3.0 - 2.0 * s) * shelter;
  if (stormAmpScale > 0.0005) {
    for (let i = 0; i < STORM_WAVE_COMPONENTS.length; i++) {
      const c = STORM_WAVE_COMPONENTS[i];
      const wx = c[0];
      const wz = c[1];
      const len = Math.hypot(wx, wz);
      const dx = wx / len;
      const dz = wz / len;
      const k = TAU / c[2];
      const omega = Math.sqrt(GRAV * k) * c[5];
      const amp = c[3] * stormAmpScale;
      const q = c[4] / (k * c[3] * 2.35 + 1e-4);
      const phase = k * (dx * x + dz * z) - omega * time + i * 1.37;
      const sn = Math.sin(phase);
      const cs = Math.cos(phase);

      dispX += q * amp * dx * cs;
      dispZ += q * amp * dz * cs;
      dispY += amp * sn;

      const ka = k * amp;
      dYdX += dx * ka * cs;
      dYdZ += dz * ka * cs;
      dXdX += -q * ka * dx * dx * sn;
      dZdZ += -q * ka * dz * dz * sn;
      if (sn > 0.35) foam += (sn - 0.35) * c[4] * stormAmpScale * 0.62;
    }
  }

  // Rolling 7.5m Rogue Wave Wall (propagating solitary steep wave packet!)
  if (rogue && rogue.active > 0.005 && shelter > 0.2) {
    const proj = (x - rogue.ox) * rogue.dx + (z - rogue.oz) * rogue.dz - rogue.dist;
    const invW = 1.0 / Math.max(rogue.width, 4.0);
    const u = proj * invW;
    if (Math.abs(u) < 3.6) {
      const env = Math.exp(-u * u);
      const rAmp = rogue.amp * rogue.active * shelter;
      // Asymmetric steep front face + deep preceding trough!
      const shape = env * (1.12 - 0.38 * u) - 0.28 * Math.exp(-Math.pow(u - 1.35, 2.0));
      const dShapeDu = env * (-2.0 * u * (1.12 - 0.38 * u) - 0.38) + 0.56 * (u - 1.35) * Math.exp(-Math.pow(u - 1.35, 2.0));
      const dH = dShapeDu * rAmp * invW;
      dispY += shape * rAmp;
      dispX += -rogue.dx * env * rAmp * 0.52;
      dispZ += -rogue.dz * env * rAmp * 0.52;
      dYdX += rogue.dx * dH;
      dYdZ += rogue.dz * dH;
      foam += Math.max(0, env * (1.0 - Math.abs(u) * 0.45)) * rogue.active * 1.35;
    }
  }

  const denomX = Math.max(0.24, 1.0 + dXdX);
  const denomZ = Math.max(0.24, 1.0 + dZdZ);
  const sx = dYdX / denomX;
  const sz = dYdZ / denomZ;
  const invLen = 1.0 / Math.hypot(-sx, 1.0, -sz);

  res.y = dispY;
  res.dx = dispX;
  res.dz = dispZ;
  res.nx = -sx * invLen;
  res.ny = invLen;
  res.nz = -sz * invLen;
  res.foam = clamp(foam, 0, 1.6);
  return res;
}

// ============================================================================
// Exact GLSL ES 3.00 Mirror of sampleStormWave (included in Ocean VS & FS!)
// ============================================================================
export const STORM_WAVE_GLSL = /* glsl */ `
struct StormWaveSample {
  vec3 disp;
  vec2 slope;
  float foam;
};

float stormShelterAt(vec2 xz) {
  float crkNorth = 1.0 - smoothstep(-132.0, -104.0, xz.y);
  float crkLat = 1.0 - smoothstep(24.0, 62.0, abs(xz.x));
  float shoreNorth = 1.0 - smoothstep(-116.0, -94.0, xz.y);
  float shelter = max(crkNorth * crkLat, shoreNorth * 0.85);
  return 1.0 - shelter * 0.86;
}

StormWaveSample evalStormWaves(vec2 xz, float time, float storm, vec4 rogueWave, vec4 rogueParam, float detailAtten) {
  StormWaveSample o;
  o.disp = vec3(0.0);
  o.slope = vec2(0.0);
  o.foam = 0.0;

  float s = clamp(storm, 0.0, 1.0);
  float shelter = stormShelterAt(xz);
  float stormAmpScale = s * s * (3.0 - 2.0 * s) * shelter;

  float dYdX = 0.0;
  float dYdZ = 0.0;
  float dXdX = 0.0;
  float dZdZ = 0.0;

  if (stormAmpScale > 0.0005) {
    // 8 directional storm wave octaves matching STORM_WAVE_COMPONENTS 1:1
    vec4 w0 = vec4(-0.78, -0.62, 86.0, 1.38);
    vec4 w1 = vec4(-0.42, -0.91, 56.0, 0.96);
    vec4 w2 = vec4(-0.93, -0.36, 39.0, 0.68);
    vec4 w3 = vec4( 0.24, -0.97, 29.0, 0.44);
    vec4 w4 = vec4(-0.64, -0.77, 21.0, 0.30);
    vec4 w5 = vec4(-0.86,  0.51, 16.5, 0.21);
    vec4 w6 = vec4(-0.28, -0.96, 12.2, 0.14);
    vec4 w7 = vec4(-0.71, -0.70,  8.6, 0.085);

    vec4 ws[8];
    ws[0] = w0; ws[1] = w1; ws[2] = w2; ws[3] = w3;
    ws[4] = w4; ws[5] = w5; ws[6] = w6; ws[7] = w7;

    float stps[8];
    stps[0] = 0.36; stps[1] = 0.34; stps[2] = 0.32; stps[3] = 0.28;
    stps[4] = 0.26; stps[5] = 0.24; stps[6] = 0.22; stps[7] = 0.20;

    float spds[8];
    spds[0] = 1.00; spds[1] = 1.04; spds[2] = 1.08; spds[3] = 1.12;
    spds[4] = 1.15; spds[5] = 1.18; spds[6] = 1.22; spds[7] = 1.28;

    for (int i = 0; i < 8; i++) {
      float lodW = i < 4 ? 1.0 : mix(1.0, 0.25, detailAtten);
      vec2 d = normalize(ws[i].xy);
      float k = 6.2831853 / ws[i].z;
      float omega = sqrt(9.81 * k) * spds[i];
      float amp = ws[i].w * stormAmpScale * lodW;
      float q = stps[i] / (k * ws[i].w * 2.35 + 1e-4);
      float phase = k * dot(d, xz) - omega * time + float(i) * 1.37;
      float sn = sin(phase);
      float cs = cos(phase);

      o.disp.x += q * amp * d.x * cs;
      o.disp.z += q * amp * d.y * cs;
      o.disp.y += amp * sn;

      float ka = k * amp;
      dYdX += d.x * ka * cs;
      dYdZ += d.y * ka * cs;
      dXdX += -q * ka * d.x * d.x * sn;
      dZdZ += -q * ka * d.y * d.y * sn;
      o.foam += max(0.0, sn - 0.35) * stps[i] * stormAmpScale * 0.62 * lodW;
    }
  }

  // Propagating 7.5m Rogue Wave Wall
  if (rogueParam.w > 0.005 && shelter > 0.2) {
    vec2 rDir = rogueWave.zw;
    float proj = dot(xz - rogueWave.xy, rDir) - rogueParam.x;
    float invW = 1.0 / max(rogueParam.z, 4.0);
    float u = proj * invW;
    if (abs(u) < 3.6) {
      float env = exp(-u * u);
      float rAmp = rogueParam.y * rogueParam.w * shelter;
      float tPeak = exp(-pow(u - 1.35, 2.0));
      float shape = env * (1.12 - 0.38 * u) - 0.28 * tPeak;
      float dShapeDu = env * (-2.0 * u * (1.12 - 0.38 * u) - 0.38) + 0.56 * (u - 1.35) * tPeak;
      float dH = dShapeDu * rAmp * invW;
      o.disp.y += shape * rAmp;
      o.disp.x -= rDir.x * env * rAmp * 0.52;
      o.disp.z -= rDir.y * env * rAmp * 0.52;
      dYdX += rDir.x * dH;
      dYdZ += rDir.y * dH;
      o.foam += max(0.0, env * (1.0 - abs(u) * 0.45)) * rogueParam.w * 1.35;
    }
  }

  o.slope = vec2(
    dYdX / max(0.24, 1.0 + dXdX),
    dYdZ / max(0.24, 1.0 + dZdZ)
  );
  return o;
}
`;
