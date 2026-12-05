import * as THREE from 'three';
import { MEDIUM_GLSL } from './medium.js';
import { bindSharedUniforms } from './terrain.js';

// ============================================================================
// Okinawa Subtropical Island Coast + Seamless Swim-In Emerald Mountain Creek
// & Waterfall Plunge Pool (100% Original Procedural Geometry + GLSL3 Shaders)
// ============================================================================
// Coordinates:
//   - Connects seamlessly to the North Ocean at z = -96 (ocean floor -45.5m)
//   - Okinawa Sandy Bay & Coral Cove: z = -104 .. -132, x = -90 .. +90
//   - Swim-In Estuary River Mouth: x ≈ 0, z = -114 .. -134 (depth -4.8m)
//   - Winding Emerald Boulder Creek: z = -134 .. -186 (width ~18m, depth -4.2..-5.4m)
//   - Sunlit Emerald Waterfall Plunge Pool: center (0, y, -200), radius 13.5m, depth -6.8m
//   - Multi-Tier Waterfall Cliff: (0, 0..+14.8, -212.5)

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash2(ix, iz) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

function vnoise2(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const n00 = hash2(ix, iz);
  const n10 = hash2(ix + 1, iz);
  const n01 = hash2(ix, iz + 1);
  const n11 = hash2(ix + 1, iz + 1);
  return (n00 + (n10 - n00) * ux) * (1 - uz) + (n01 + (n11 - n01) * ux) * uz;
}

function fbm2(x, z, oct = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * vnoise2(x * freq, z * freq);
    norm += amp;
    freq *= 2.04;
    amp *= 0.5;
  }
  return sum / norm;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Exact JS mirror of GLSL creekCenterX(z) in src/env/medium.js
 */
export function creekCenterX(z) {
  const mouth = smoothstep(-112.0, -134.0, z);
  const pool = smoothstep(-208.0, -182.0, z);
  return Math.sin((z + 114.0) * 0.055) * 6.5 * mouth * pool;
}

/**
 * Analytical Okinawa Island Coast + Winding Emerald Creek + Waterfall Plunge Pool heightfield.
 * Returns terrain Y elevation (metres, sea level = 0.0).
 */
export function okinawaHeight(x, z) {
  // Outside north shelf fade smoothly down to ocean floor (-45.5m)
  const shelfRamp = smoothstep(-94.0, -114.0, z);
  if (shelfRamp <= 0.0001) return -45.5;

  // Macro Okinawan island landmass silhouette (gently curved coastal bay facing south)
  const bayCurve = Math.cos(clamp(x / 72.0, -1.55, 1.55)) * 16.0;
  const coastZ = -124.0 - bayCurve * 0.45; // Bay indents northward near x = 0!
  const inlandDist = coastZ - z; // > 0 inland, < 0 offshore

  // Lateral island fade toward far east/west so island sits naturally in the ocean
  const islandSpan = 1.0 - smoothstep(82.0, 128.0, Math.abs(x));

  // Base coastal beach -> lush Ryukyu hills elevation
  const macroN = fbm2(x * 0.022 + 7.1, z * 0.022 - 3.4, 4);
  const detailN = fbm2(x * 0.095 - 2.2, z * 0.095 + 5.7, 3);
  let landY;
  if (inlandDist < 0) {
    // Offshore Okinawan turquoise coral-sand shelf sloping gently down
    const off = -inlandDist;
    landY = -0.35 - off * 0.24 - Math.pow(off * 0.045, 2.0) * 14.0 + (detailN - 0.5) * 0.7;
  } else {
    // Beach berm -> vegetated Okinawan hills (+14..+24m)
    const beachSlope = smoothstep(0.0, 14.0, inlandDist) * 3.8;
    const hillRise = smoothstep(8.0, 56.0, inlandDist) * (15.5 + macroN * 10.5);
    const headlandBoost = smoothstep(14.0, 54.0, Math.abs(x)) * smoothstep(2.0, 26.0, inlandDist) * 5.2;
    landY = -0.35 + beachSlope + hillRise + headlandBoost + (detailN - 0.5) * 1.8;
  }

  // Apply lateral island edge drop into deep ocean on far east/west
  landY = -45.5 + (landY + 45.5) * islandSpan;

  // Blend smoothly from ocean floor at z = -94 into the coastal shelf
  const baseTerrain = -45.5 + (landY + 45.5) * shelfRamp;

  // ---- Carve the Swim-In Emerald Mountain Creek & Waterfall Plunge Pool ----
  const cx = creekCenterX(z);
  const dx = x - cx;
  const adx = Math.abs(dx);

  // Channel longitudinal span: estuary entrance (-110) through winding creek (-188) to plunge pool (-200..-211)
  const inStreamZ = smoothstep(-106.0, -118.0, z) * (1.0 - smoothstep(-206.0, -214.0, z));
  const halfWidth = 10.8 - smoothstep(-116.0, -142.0, z) * 2.2 + Math.sin(z * 0.09) * 0.9;
  const bankProfile = 1.0 - smoothstep(halfWidth * 0.55, halfWidth + 6.5, adx);
  const streamCarve = inStreamZ * bankProfile;

  // Smooth river bed depth along creek (deep enough to swim freely underwater!)
  const riffle = Math.sin(z * 0.16) * 0.45 + (detailN - 0.5) * 0.65;
  const creekBedY = -4.85 - smoothstep(-124.0, -182.0, z) * 0.65 + riffle * 0.4;

  // Circular Deep Waterfall Plunge Pool centered at (0, -200), radius 14.0m, depth -6.8m
  const poolDist = Math.hypot(x * 0.92, z + 200.0);
  const poolMask = 1.0 - smoothstep(7.5, 16.5, poolDist);
  const poolDepth = -6.85 + smoothstep(0.0, 12.0, poolDist) * 2.2 + (detailN - 0.5) * 0.45;

  // Gorge walls rising dramatically beside the creek & behind the waterfall (z < -210)
  const gorgeWallZone = smoothstep(-132.0, -158.0, z) * (1.0 - smoothstep(halfWidth + 24.0, halfWidth + 46.0, adx));
  const cliffBank = smoothstep(halfWidth * 0.72, halfWidth + 8.5, adx) * gorgeWallZone;
  let y = baseTerrain + cliffBank * (7.5 + macroN * 4.5);

  // Waterfall back cliff amphitheater (behind z = -210.5)
  const backWall = smoothstep(-207.5, -214.5, z) * (1.0 - smoothstep(14.0, 34.0, Math.abs(x)));
  const notch = 1.0 - smoothstep(2.4, 5.8, Math.abs(x));
  const amphitheaterY = 17.5 + macroN * 5.0 - notch * 3.0; // Carved spillway notch at y ≈ +14.5m!
  y = y * (1.0 - backWall) + Math.max(y, amphitheaterY) * backWall;

  // Carve channel and plunge pool smoothly into the rock
  const carve = Math.max(streamCarve, poolMask);
  const targetBed = poolMask > streamCarve ? poolDepth : creekBedY * (1.0 - poolMask) + poolDepth * poolMask;
  if (carve > 0.001) {
    // Keep steep rocky banks while smoothing the cobble floor
    const cSmooth = carve * carve * (3.0 - 2.0 * carve);
    y = y * (1.0 - cSmooth) + targetBed * cSmooth;
  }

  // Ensure the ocean-to-estuary transition throat (z = -96..-122, |x| < 18) is ALWAYS deep & open for swimming!
  const throatZ = smoothstep(-95.0, -106.0, z) * (1.0 - smoothstep(-122.0, -134.0, z));
  const throatX = 1.0 - smoothstep(9.0, 22.0, Math.abs(x));
  const throat = throatZ * throatX;
  if (throat > 0.001) {
    const throatMaxY = -4.6 - (1.0 - smoothstep(-95.0, -118.0, z)) * 18.0;
    y = Math.min(y, y * (1.0 - throat) + throatMaxY * throat);
  }

  return y;
}

export function isInsideOkinawaCreek(x, z) {
  return z < -108.0 && Math.abs(x - creekCenterX(z)) < 36.0;
}

function buildIslandTerrainGeometry() {
  const segX = 180;
  const segZ = 152;
  const xMin = -132;
  const xMax = 132;
  const zMin = -244;
  const zMax = -94;

  const vertsX = segX + 1;
  const vertsZ = segZ + 1;
  const count = vertsX * vertsZ;
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const z = zMin + vz * (zMax - zMin);
    for (let ix = 0; ix <= segX; ix++) {
      const vx = ix / segX;
      const x = xMin + vx * (xMax - xMin);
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

function createIslandMaterial(sharedUniforms) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {},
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

      in vec3 vWPos;
      in vec3 vNorm;
      layout(location = 0) out vec4 fragColor;

      float h21(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float v2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(h21(i), h21(i + vec2(1.0, 0.0)), u.x),
          mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbmRock(vec2 p) {
        float s = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          s += a * v2(p);
          p *= 2.08;
          a *= 0.5;
        }
        return s;
      }

      void main() {
        vec3 n = normalize(vNorm);
        float up = clamp(n.y, 0.0, 1.0);
        float crk = creekFactor(vWPos);

        // Multi-scale stone/sand/moss procedural grain
        float g1 = fbmRock(vWPos.xz * 0.22 + vWPos.y * 0.14);
        float g2 = fbmRock(vWPos.xz * 1.15 - vWPos.y * 0.45);
        float pebble = v2(vWPos.xz * 3.4);

        // Micro normal bump & rugged horizontal Ryukyu limestone cliff strata
        float strata = sin(vWPos.y * 2.4 + g1 * 4.5) * 0.5 + 0.5;
        float bx = fbmRock(vWPos.xz * 1.15 + vec2(0.14, 0.0)) - fbmRock(vWPos.xz * 1.15 - vec2(0.14, 0.0));
        float bz = fbmRock(vWPos.xz * 1.15 + vec2(0.0, 0.14)) - fbmRock(vWPos.xz * 1.15 - vec2(0.0, 0.14));
        float by = (strata - 0.5) * 0.35 * (1.0 - up);
        n = normalize(n + vec3(bx, by, bz) * 0.55);
        up = clamp(n.y, 0.0, 1.0);

        // 1. Underwater & Riverbed Materials (Calibrated Linear HDR: Dark Wet Slate + Moss so Caustics POP!)
        vec3 coralSand = mix(vec3(0.26, 0.25, 0.20), vec3(0.36, 0.34, 0.27), g2);
        vec3 riverSlate = mix(vec3(0.028, 0.056, 0.056), vec3(0.088, 0.118, 0.105), g1 * 0.65 + pebble * 0.35);
        vec3 riverMoss = mix(vec3(0.022, 0.095, 0.036), vec3(0.068, 0.185, 0.058), g2);
        float mossMask = smoothstep(0.45, 0.80, up) * smoothstep(0.30, 0.72, g1) * smoothstep(-122.0, -144.0, vWPos.z);
        vec3 creekBed = mix(riverSlate, riverMoss, mossMask * 0.75);

        // Sand dominates offshore & Okinawa beach bay; slate/moss dominates inside creek gorge
        float sandBay = (1.0 - smoothstep(-122.0, -142.0, vWPos.z)) * smoothstep(0.55, 0.88, up);
        vec3 subAlbedo = mix(creekBed, coralSand, clamp(sandBay, 0.0, 1.0));

        // 2. Above-Water Okinawa Subtropical Island Materials (Weathered Ryukyu Limestone + Yanbaru Moss/Jungle)
        vec3 dryBeach = mix(vec3(0.42, 0.37, 0.27), vec3(0.56, 0.51, 0.39), g2);
        vec3 ryukyuCliff = mix(vec3(0.12, 0.14, 0.12), vec3(0.28, 0.26, 0.21), g1 * 0.6 + strata * 0.4);
        vec3 wetCliff = mix(vec3(0.045, 0.075, 0.060), vec3(0.11, 0.16, 0.10), g2);
        vec3 jungleCarpet = mix(vec3(0.022, 0.115, 0.032), vec3(0.095, 0.23, 0.048), g1 * 0.55 + g2 * 0.45);
        float cliffMoss = smoothstep(0.38, 0.78, g2) * smoothstep(0.25, 0.70, v2(vec2(vWPos.x * 0.45, vWPos.y * 0.12)));

        float isBeach = (1.0 - smoothstep(1.2, 4.0, vWPos.y)) * (1.0 - smoothstep(-126.0, -146.0, vWPos.z)) * smoothstep(0.55, 0.82, up);
        float isJungle = smoothstep(2.0, 5.5, vWPos.y) * smoothstep(0.46, 0.74, up);
        float wetSplash = smoothstep(22.0, 4.0, length(vWPos.xz - vec2(0.0, -210.5))) * smoothstep(18.0, 0.0, vWPos.y);
        vec3 cliffCol = mix(ryukyuCliff, wetCliff, clamp(wetSplash * 0.85 + cliffMoss * 0.55 + smoothstep(2.8, 0.0, vWPos.y) * 0.55, 0.0, 1.0));
        vec3 landAlbedo = mix(cliffCol, dryBeach, isBeach);
        landAlbedo = mix(landAlbedo, jungleCarpet, isJungle);

        // Shoreline wet darkening & foam rim
        float aboveWater = smoothstep(-0.15, 0.25, vWPos.y);
        float wetBand = smoothstep(0.95, 0.0, abs(vWPos.y - 0.18));
        vec3 albedo = mix(subAlbedo, landAlbedo, aboveWater);
        albedo *= mix(1.0, 0.62, wetBand * aboveWater * 0.85);

        // Lighting
        vec3 col;
        if (aboveWater > 0.5) {
          float ndl = max(dot(n, uAirSunDir), 0.0);
          vec3 skyFill = mix(vec3(0.10, 0.18, 0.15), vec3(0.34, 0.52, 0.68), up);
          vec3 sunLit = vec3(1.32, 1.24, 1.06) * ndl;
          col = albedo * (skyFill * 0.65 + sunLit);
          // Subtle white shoreline wave foam
          float foamLine = smoothstep(0.42, 0.04, abs(vWPos.y - 0.06)) * smoothstep(0.35, 0.85, v2(vWPos.xz * 1.4 + uTime * 0.25));
          col = mix(col, vec3(0.76, 0.84, 0.88), foamLine * 0.55);
          // Aerial perspective above water
          float dist = length(vWPos - uCamPos);
          float airFog = 1.0 - exp(-dist * 0.0011);
          col = mix(col, vec3(0.24, 0.56, 0.86), airFog * 0.52);
          if (uCamPos.y < uWaveHeight - 0.1) {
            col = fog(col, vWPos, 0.0);
          }
        } else {
          float ndl = max(dot(n, uSunDir), 0.0);
          vec3 cRGB = causRGB(vWPos);
          float sh = shadow4(vWPos);
          vec3 direct = sunE(vWPos) * (0.28 + 0.72 * ndl) * mix(0.38, 1.0, sh) * (0.28 + 0.95 * cRGB);
          vec3 ambient = amb(vWPos, n, 0.85, 0.0) * 0.55 + sideLight(vWPos, n, 0.82, 0.0) * 0.32;
          float poolGlow = exp(-length(vWPos.xz - vec2(0.0, -208.0)) * 0.095) * crk;
          col = albedo * (direct + ambient) + vec3(0.05, 0.24, 0.25) * poolGlow * 0.55;
          col = fog(col, vWPos, 0.0);
        }

        fragColor = vec4(col, 1.0);
      }
    `,
  });
  bindSharedUniforms(mat, sharedUniforms);
  return mat;
}

/**
 * Smooth river-tumbled cobble & mossy plunge-pool boulder InstancedMesh (520 stones).
 */
function buildRiverCobbles(sharedUniforms, rand) {
  // Indexed SphereGeometry gives silky-smooth vertex normals (zero faceted triangles!)
  const geo = new THREE.SphereGeometry(1.0, 18, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Smooth river-tumbled pillow cobble deformation
    const n = 0.88 + 0.16 * Math.sin(x * 2.6 + y * 2.1) * Math.cos(z * 2.4 - x * 1.5);
    x *= n;
    y *= n * 0.62;
    z *= n * 0.90;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();

  const placements = [];
  const tryPushStone = (x, z, sx, sy, sz) => {
    const gy = okinawaHeight(x, z);
    if (gy > -0.65 || gy < -8.0) return;
    // Guarantee ZERO floating overhang on steep banks by anchoring to lowest edge height!
    const rProbe = Math.max(sx, sz) * 0.55;
    const gMin = Math.min(
      gy,
      okinawaHeight(x + rProbe, z),
      okinawaHeight(x - rProbe, z),
      okinawaHeight(x, z + rProbe),
      okinawaHeight(x, z - rProbe)
    );
    if (gy - gMin > sy * 1.15) return; // Skip cliff drop-offs so boulders never protrude mid-air
    placements.push({
      x,
      y: gMin + sy * 0.24,
      z,
      sx,
      sy,
      sz,
      ry: rand() * Math.PI * 2,
      rx: (rand() - 0.5) * 0.22,
      rz: (rand() - 0.5) * 0.22,
      tint: rand(),
    });
  };

  // 1. Plunge pool floor & rim cobbles (dense smooth cobble carpet like CyberCreekDive!)
  for (let i = 0; i < 320; i++) {
    const ang = rand() * Math.PI * 2;
    const r = Math.sqrt(rand()) * 13.4;
    const x = Math.cos(ang) * r * 1.05;
    const z = -200.0 + Math.sin(ang) * r;
    const isRim = r > 7.8;
    const sx = isRim ? 1.0 + rand() * 1.9 : 0.42 + rand() * 1.35;
    const sy = sx * (0.48 + rand() * 0.36);
    const sz = sx * (0.76 + rand() * 0.40);
    tryPushStone(x, z, sx, sy, sz);
  }
  // 2. Winding creek bed & mossy banks (z = -124 .. -188)
  for (let i = 0; i < 380; i++) {
    const z = -124.0 - rand() * 64.0;
    const cx = creekCenterX(z);
    const bankSign = rand() > 0.5 ? 1 : -1;
    const isBank = rand() < 0.38;
    const offset = isBank ? bankSign * (4.8 + rand() * 4.8) : (rand() - 0.5) * 10.6;
    const x = cx + offset;
    const sx = isBank ? 0.95 + rand() * 1.75 : 0.38 + rand() * 1.25;
    const sy = sx * (0.46 + rand() * 0.36);
    const sz = sx * (0.76 + rand() * 0.42);
    tryPushStone(x, z, sx, sy, sz);
  }

  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {},
    vertexShader: /* glsl */ `
      in float aTint;
      out vec3 vWPos;
      out vec3 vNorm;
      out float vTint;
      void main() {
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vTint = aTint;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      in vec3 vWPos;
      in vec3 vNorm;
      in float vTint;
      layout(location = 0) out vec4 fragColor;

      float h2(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float n2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), u.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), u.x), u.y);
      }

      void main() {
        vec3 n = normalize(vNorm);
        float up = clamp(n.y, 0.0, 1.0);
        float grain = n2(vWPos.xz * 2.6 + vWPos.y * 1.8) * 0.65 + n2(vWPos.xz * 7.2) * 0.35;

        // Smooth dark wet slate, blue-grey river granite, and velvet emerald moss caps
        vec3 stoneA = vec3(0.025, 0.058, 0.062);
        vec3 stoneB = vec3(0.075, 0.112, 0.105);
        vec3 stoneC = vec3(0.055, 0.082, 0.068);
        vec3 base = mix(mix(stoneA, stoneB, vTint), stoneC, grain * 0.45);
        vec3 moss = mix(vec3(0.018, 0.115, 0.042), vec3(0.065, 0.215, 0.065), grain);
        float mossCap = smoothstep(0.48, 0.86, up) * smoothstep(0.24, 0.72, grain + vTint * 0.28);
        vec3 albedo = mix(base, moss, mossCap * 0.76);

        if (vWPos.y > 0.05) {
          float ndl = max(dot(n, uAirSunDir), 0.0);
          vec3 col = albedo * (vec3(0.18, 0.26, 0.28) + vec3(1.25, 1.18, 1.02) * ndl);
          fragColor = vec4(uCamPos.y < uWaveHeight - 0.1 ? fog(col, vWPos, 0.0) : col, 1.0);
        } else {
          float ndl = max(dot(n, uSunDir), 0.0);
          vec3 cRGB = causRGB(vWPos);
          vec3 direct = sunE(vWPos) * (0.24 + 0.76 * ndl) * (0.26 + 1.08 * cRGB);
          vec3 ambient = amb(vWPos, n, 0.85, 0.0) * 0.52 + sideLight(vWPos, n, 0.80, 0.0) * 0.30;
          float poolGlow = exp(-length(vWPos.xz - vec2(0.0, -208.0)) * 0.095);
          vec3 col = albedo * (direct + ambient) + vec3(0.04, 0.22, 0.24) * poolGlow * 0.45;
          fragColor = vec4(fog(col, vWPos, 0.0), 1.0);
        }
      }
    `,
  });
  bindSharedUniforms(mat, sharedUniforms);

  const count = placements.length;
  const tints = new Float32Array(count);
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const p = placements[i];
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(p.rx, p.ry, p.rz);
    dummy.scale.set(p.sx, p.sy, p.sz);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    tints[i] = p.tint;
  }
  geo.setAttribute('aTint', new THREE.InstancedBufferAttribute(tints, 1));
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

/**
 * Lush Vibrant-Green Submerged Ribbon Water-Grass (苦草 / 溪流細葉水草)
 * Rooted between cobbles along both creek banks, swaying downstream & reacting to diver physics!
 */
function buildStreamRibbonGrass(sharedUniforms, rand) {
  // Multi-blade tuft geometry (9 slender curved ribbon blades per tuft)
  const positions = [];
  const uvs = [];
  const indices = [];
  const blades = 9;
  const segs = 6;
  let vBase = 0;
  for (let b = 0; b < blades; b++) {
    const ang = (b / blades) * Math.PI * 2 + (b % 2) * 0.25;
    const r0 = 0.06 + (b % 3) * 0.05;
    const h = 1.15 + (b % 4) * 0.34;
    const w0 = 0.055;
    const lean = 0.24 + (b % 3) * 0.14;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const w = w0 * (1.0 - t * 0.82);
      const bx = Math.cos(ang) * (r0 + lean * t * t);
      const bz = Math.sin(ang) * (r0 + lean * t * t);
      const by = h * t;
      const px = -Math.sin(ang) * w;
      const pz = Math.cos(ang) * w;
      positions.push(bx - px, by, bz - pz, bx + px, by, bz + pz);
      uvs.push(0, t, 1, t);
      if (s < segs) {
        const i0 = vBase + s * 2;
        indices.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2);
      }
    }
    vBase += (segs + 1) * 2;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const placements = [];
  for (let i = 0; i < 340; i++) {
    const inPool = i < 110;
    let x, z;
    if (inPool) {
      const ang = rand() * Math.PI * 2;
      const r = 5.5 + rand() * 8.2;
      x = Math.cos(ang) * r;
      z = -200.0 + Math.sin(ang) * r;
    } else {
      z = -126.0 - rand() * 64.0;
      const cx = creekCenterX(z);
      const side = rand() > 0.5 ? 1 : -1;
      x = cx + side * (3.2 + rand() * 6.8);
    }
    const gy = okinawaHeight(x, z);
    if (gy > -0.65 || gy < -7.5) continue;
    const maxH = Math.max(0.35, Math.min(1.85, -gy - 0.25));
    placements.push({
      x,
      y: gy - 0.06,
      z,
      sc: (0.65 + rand() * 0.75) * Math.min(1.0, maxH / 1.45),
      ry: rand() * Math.PI * 2,
      ph: rand() * Math.PI * 2,
    });
  }

  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    uniforms: {},
    vertexShader: /* glsl */ `
      ${MEDIUM_GLSL}
      in float aPhase;
      out vec3 vWPos;
      out vec2 vUv;
      out float vPhase;
      void main() {
        vUv = uv;
        vPhase = aPhase;
        vec3 local = position;
        float flex = uv.y * uv.y;
        vec4 rootW = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        // Downstream current bend (+Z toward ocean) + gentle harmonic flutter
        float flutter = sin(uTime * 2.4 + aPhase + uv.y * 3.8) * 0.16 * flex;
        float streamBend = (0.34 + 0.10 * sin(uTime * 1.5 + aPhase)) * flex;
        vec4 wp = modelMatrix * instanceMatrix * vec4(local, 1.0);
        wp.z += streamBend;
        wp.x += flutter;
        wp.xyz += evalFloraPhysicsDisp(wp.xyz, rootW.xyz, flex);
        wp.y = min(wp.y, -0.06);
        vWPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      in vec3 vWPos;
      in vec2 vUv;
      in float vPhase;
      layout(location = 0) out vec4 fragColor;

      void main() {
        // Lush deep-emerald chlorophyll ribbon grass (苦草) calibrated for ACES linear HDR
        vec3 baseCol = vec3(0.012, 0.082, 0.020);
        vec3 tipCol  = vec3(0.085, 0.300, 0.045);
        vec3 albedo = mix(baseCol, tipCol, smoothstep(0.08, 0.92, vUv.y));
        float vein = 0.84 + 0.16 * sin(vUv.x * 18.84);
        albedo *= vein;

        vec3 cRGB = causRGB(vWPos);
        vec3 lit = albedo * (sunE(vWPos) * (0.35 + 0.65 * cRGB) + amb(vWPos, vec3(0.0, 1.0, 0.0), 0.85, 0.0) * 0.6);
        // Sunlit translucent green glow when backlit
        vec3 viewD = normalize(vWPos - uCamPos);
        float sss = pow(max(dot(viewD, uSunDir), 0.0), 3.0) * 0.24 * vUv.y;
        lit += vec3(0.10, 0.34, 0.06) * sss;

        fragColor = vec4(fog(lit, vWPos, 0.0), 1.0);
      }
    `,
  });
  bindSharedUniforms(mat, sharedUniforms);

  const count = placements.length;
  const phases = new Float32Array(count);
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const p = placements[i];
    dummy.position.set(p.x, p.y, p.z);
    dummy.rotation.set(0, p.ry, 0);
    dummy.scale.setScalar(p.sc);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    phases[i] = p.ph;
  }
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

/**
 * Multi-tier Cascading Waterfall Curtain + Underwater Luminous Aquamarine Bubble Vortex Cone
 * + 3,400 Plunging & Swirling Micro-Bubbles + Plunge-Pool Sunbeams!
 */
function buildWaterfallAndPlungeVortex(sharedUniforms, rand) {
  const grp = new THREE.Group();
  grp.name = 'okinawa-waterfall-system';

  // 1. Above-Water Multi-Tier Waterfall Curtain (y = -0.4 .. +14.8, z = -211.6 -> -210.2)
  const wfGeo = new THREE.PlaneGeometry(8.4, 15.6, 28, 36);
  const wfPos = wfGeo.attributes.position;
  for (let i = 0; i < wfPos.count; i++) {
    const x = wfPos.getX(i);
    const y = wfPos.getY(i); // -7.8 .. +7.8
    const t = clamp((7.8 - y) / 15.6, 0.0, 1.0); // 0 at top lip, 1 at plunge impact (clamped to prevent NaN!)
    // Parabolic free-fall arc + natural rock-ledge step ripple
    const zArc = Math.pow(t, 0.65) * 2.6 + Math.sin(x * 1.1) * 0.25 + Math.sin(t * 9.0) * 0.12;
    wfPos.setXYZ(i, x, y + 7.2, -212.4 + zArc);
  }
  wfGeo.computeVertexNormals();

  const wfMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {},
    vertexShader: /* glsl */ `
      out vec2 vUv;
      out vec3 vWPos;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      in vec2 vUv;
      in vec3 vWPos;
      layout(location = 0) out vec4 fragColor;

      float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), u.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), u.x), u.y);
      }

      void main() {
        // Fast downward falling water streaks & frothy whitewater ribbons
        vec2 uv1 = vec2(vUv.x * 9.0, vUv.y * 3.5 + uTime * 2.8);
        vec2 uv2 = vec2(vUv.x * 19.0 + 3.1, vUv.y * 6.5 + uTime * 4.4);
        float s1 = n2(uv1);
        float s2 = n2(uv2);
        float streak = smoothstep(0.22, 0.85, s1 * 0.62 + s2 * 0.48);

        // Taper width softly at edges + thicken frothy splash at bottom impact
        float edge = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        float topFade = smoothstep(1.0, 0.90, vUv.y);
        float impactFoam = smoothstep(0.28, 0.0, vUv.y);

        vec3 coreAqua = vec3(0.42, 0.88, 0.86);
        vec3 foamWhite = vec3(0.95, 1.05, 1.06);
        vec3 col = mix(coreAqua, foamWhite, clamp(streak * 0.85 + impactFoam * 0.65, 0.0, 1.0));

        float alpha = edge * topFade * clamp(0.38 + streak * 0.62 + impactFoam * 0.45, 0.0, 0.95);
        // Smoothly dissolve waterfall curtain right at the water surface so no hard underwater seam shows
        alpha *= smoothstep(-0.18, 0.45, vWPos.y);
        if (uCamPos.y < uWaveHeight - 0.1) col = fog(col, vWPos, 0.0);
        fragColor = vec4(col, alpha);
      }
    `,
  });
  bindSharedUniforms(wfMat, sharedUniforms);
  const wfMesh = new THREE.Mesh(wfGeo, wfMat);
  wfMesh.renderOrder = 4;
  grp.add(wfMesh);

  // 2. Underwater Luminous Aquamarine Plunge-Pool Bubble-Mist Cone (Hero glowing vortex from ref_01.png!)
  const coneGeo = new THREE.CylinderGeometry(3.8, 7.2, 6.2, 32, 16, true);
  const coneMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {},
    vertexShader: /* glsl */ `
      out vec2 vUv;
      out vec3 vWPos;
      out vec3 vNorm;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      in vec2 vUv;
      in vec3 vWPos;
      in vec3 vNorm;
      layout(location = 0) out vec4 fragColor;

      float h2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), u.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), u.x), u.y);
      }

      void main() {
        if (uCamPos.y > uWaveHeight + 0.25) discard;
        vec3 viewD = normalize(uCamPos - vWPos);
        float softRim = pow(abs(dot(normalize(vNorm), viewD)), 1.15);
        float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
        float turb = n2(vec2(vUv.x * 12.0, vUv.y * 5.0 + uTime * 2.15)) * 0.58
                   + n2(vec2(vUv.x * 24.0 - uTime * 0.9, vUv.y * 10.0 + uTime * 3.4)) * 0.42;
        float core = smoothstep(0.10, 0.88, vUv.y);
        vec3 col = mix(vec3(0.06, 0.56, 0.62), vec3(0.62, 1.08, 1.06), core * turb);
        float distFade = exp(-length(vWPos - uCamPos) * 0.016);
        float alpha = softRim * vertFade * (0.28 + 0.42 * turb) * distFade;
        fragColor = vec4(col * alpha, alpha);
      }
    `,
  });
  bindSharedUniforms(coneMat, sharedUniforms);
  const coneMesh = new THREE.Mesh(coneGeo, coneMat);
  coneMesh.position.set(0, -3.0, -207.8);
  coneMesh.scale.set(1.25, 1.05, 1.15);
  coneMesh.renderOrder = 6;
  grp.add(coneMesh);

  // Inner brighter core mist sphere right under the splash
  const coreGeo = new THREE.SphereGeometry(5.2, 24, 18);
  const coreMesh = new THREE.Mesh(coreGeo, coneMat);
  coreMesh.position.set(0, -1.75, -207.8);
  coreMesh.scale.set(1.32, 0.85, 1.1);
  coreMesh.renderOrder = 6;
  grp.add(coreMesh);

  // 3. 5,200 GPU-Animated Plunging & Swirling Micro-Bubbles inside the Waterfall Plunge Pool!
  const bCount = 5200;
  const bSeed = new Float32Array(bCount * 4); // (angle, radius01, speed, size)
  const bPos = new Float32Array(bCount * 3);
  for (let i = 0; i < bCount; i++) {
    bSeed[i * 4 + 0] = rand() * Math.PI * 2;
    bSeed[i * 4 + 1] = Math.pow(rand(), 0.65);
    bSeed[i * 4 + 2] = 0.55 + rand() * 1.15;
    bSeed[i * 4 + 3] = 0.55 + rand() * 1.65;
    bPos[i * 3 + 0] = 0;
    bPos[i * 3 + 1] = -2.0;
    bPos[i * 3 + 2] = -208.0;
  }
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  bGeo.setAttribute('aSeed', new THREE.BufferAttribute(bSeed, 4));

  const bMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {},
    vertexShader: /* glsl */ `
      ${MEDIUM_GLSL}
      in vec4 aSeed;
      out float vLife;
      out float vBright;
      void main() {
        float ang0 = aSeed.x;
        float r0 = aSeed.y;
        float spd = aSeed.z;
        float sz = aSeed.w;

        // Cyclic life [0..1]: plunge down rapidly -> swirl outward -> rise back to sunlit surface
        float life = fract(uTime * (0.22 * spd) + r0 * 3.7 + ang0 * 0.159);
        float plunge = smoothstep(0.0, 0.36, life);
        float rise = smoothstep(0.32, 1.0, life);

        float y = mix(-0.1, -5.6 * (0.35 + 0.65 * r0), plunge);
        y = mix(y, -0.15, rise * rise);

        float rad = (0.45 + r0 * 3.2) + rise * (3.4 + r0 * 5.8);
        float swirlAng = ang0 + life * 4.2 + sin(uTime * 1.4 + ang0) * 0.45;
        float driftZ = rise * (3.2 + r0 * 5.5); // Downstream current carries rising bubbles toward center of pool!

        vec3 wp = vec3(
          cos(swirlAng) * rad * 1.15,
          y,
          -209.2 + sin(swirlAng) * rad * 0.72 + driftZ
        );

        vec4 mv = viewMatrix * vec4(wp, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = max(-mv.z, 0.8);
        gl_PointSize = clamp((24.0 * sz) / dist, 1.2, 14.0);
        vLife = sin(life * 3.14159);
        vBright = 0.55 + 0.45 * (1.0 - smoothstep(-5.8, -0.3, -y));
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      in float vLife;
      in float vBright;
      layout(location = 0) out vec4 fragColor;
      void main() {
        if (uCamPos.y > uWaveHeight + 0.2) discard;
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float ring = smoothstep(1.0, 0.2, r2);
        float spec = smoothstep(0.35, 0.0, length(c - vec2(-0.28, -0.28)));
        vec3 col = mix(vec3(0.28, 0.92, 0.90), vec3(1.0, 1.15, 1.15), spec * 0.75 + 0.25);
        float a = ring * vLife * vBright * 0.68;
        fragColor = vec4(col * a, a);
      }
    `,
  });
  bindSharedUniforms(bMat, sharedUniforms);
  const bubbles = new THREE.Points(bGeo, bMat);
  bubbles.frustumCulled = false;
  bubbles.renderOrder = 7;
  grp.add(bubbles);

  return grp;
}

/**
 * Above-Water Okinawa Subtropical Jungle Canopy (Banyan Broad-Leaf Trees + Coastal Palms)
 * Crowning the island headlands, overhanging the emerald creek banks & waterfall cliffs!
 */
function buildOkinawaJungleCanopy(sharedUniforms, rand) {
  const grp = new THREE.Group();
  grp.name = 'okinawa-subtropical-canopy';

  const banyanSpots = [];
  const palmSpots = [];
  for (let i = 0; i < 110; i++) {
    const z = -118.0 - rand() * 112.0;
    const cx = creekCenterX(z);
    const side = rand() > 0.5 ? 1 : -1;
    const x = z < -212.0 ? (rand() - 0.5) * 56.0 : cx + side * (12.5 + rand() * 34.0);
    // Keep waterfall spillway notch completely clear of trees
    if (Math.abs(x) < 7.5 && z < -204.0 && z > -217.0) continue;
    const gy = okinawaHeight(x, z);
    if (gy < 1.2 || gy > 24.5) continue;
    // Reject sheer vertical cliffs so NO tree ever floats out of a cliff face!
    const slope = Math.max(
      Math.abs(okinawaHeight(x + 1.6, z) - gy),
      Math.abs(okinawaHeight(x - 1.6, z) - gy),
      Math.abs(okinawaHeight(x, z + 1.6) - gy),
      Math.abs(okinawaHeight(x, z - 1.6) - gy)
    );
    if (slope > 1.35) continue;
    if (gy < 6.8 && z > -154.0 && palmSpots.length < 22) {
      palmSpots.push({ x, y: gy, z, sc: 0.85 + rand() * 0.55, ry: rand() * Math.PI * 2 });
    } else if (banyanSpots.length < 72) {
      banyanSpots.push({ x, y: gy, z, sc: 0.85 + rand() * 1.1, ry: rand() * Math.PI * 2 });
    }
  }

  // ---- A. Smooth Organic Yanbaru Banyan Broad-Leaf Trees (High-subdiv foliage + procedural leaf shader) ----
  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.46, 5.4, 9);
  trunkGeo.translate(0, 2.5, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x3b2d22,
    roughness: 0.94,
    metalness: 0.0,
  });

  const crownGeo = new THREE.SphereGeometry(2.3, 18, 14);
  const cPos = crownGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const vx = cPos.getX(i);
    const vy = cPos.getY(i);
    const vz = cPos.getZ(i);
    const bump =
      0.86 +
      0.16 * Math.sin(vx * 2.1 + vz * 1.8) +
      0.09 * Math.cos(vy * 3.4 - vx * 2.5);
    cPos.setXYZ(i, vx * bump * 1.38, vy * bump * 0.68, vz * bump * 1.38);
  }
  crownGeo.computeVertexNormals();

  const crownMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {},
    vertexShader: /* glsl */ `
      ${MEDIUM_GLSL}
      in float aHue;
      out vec3 vWPos;
      out vec3 vNorm;
      out float vHue;
      void main() {
        vHue = aHue;
        vec3 p = position;
        // Gentle tropical coastal breeze rustle
        float sway = sin(uTime * 1.6 + aHue * 6.28 + p.x * 0.7) * 0.09 * clamp(p.y * 0.5 + 0.5, 0.0, 1.0);
        p.x += sway;
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      in vec3 vWPos;
      in vec3 vNorm;
      in float vHue;
      layout(location = 0) out vec4 fragColor;
      float h3(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }
      float leafNoise(vec3 p) {
        vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
        float a = mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y);
        float b = mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y);
        return mix(a, b, f.z);
      }
      void main() {
        vec3 n = normalize(vNorm);
        float lf = leafNoise(vWPos * 1.45) * 0.65 + leafNoise(vWPos * 4.2) * 0.35;
        vec3 deepG = vec3(0.018, 0.095, 0.028);
        vec3 midG  = vec3(0.058, 0.215, 0.044);
        vec3 sunG  = vec3(0.165, 0.340, 0.062);
        vec3 albedo = mix(deepG, midG, smoothstep(0.25, 0.78, lf + vHue * 0.2));
        albedo = mix(albedo, sunG, smoothstep(0.62, 0.92, lf) * 0.55);
        float ndl = max(dot(n, uAirSunDir), 0.0);
        float up = n.y * 0.5 + 0.5;
        vec3 col = albedo * (mix(vec3(0.12, 0.20, 0.14), vec3(0.36, 0.52, 0.64), up) * 0.75 + vec3(1.45, 1.38, 1.15) * (0.25 + 0.75 * ndl));
        float dist = length(vWPos - uCamPos);
        col = mix(col, vec3(0.24, 0.56, 0.86), (1.0 - exp(-dist * 0.0011)) * 0.52);
        if (uCamPos.y < uWaveHeight - 0.1) col = fog(col, vWPos, 0.0);
        fragColor = vec4(col, 1.0);
      }
    `,
  });
  bindSharedUniforms(crownMat, sharedUniforms);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, banyanSpots.length);
  const clustersPerTree = 4;
  const crownInst = new THREE.InstancedMesh(crownGeo, crownMat, banyanSpots.length * clustersPerTree);
  const hues = new Float32Array(banyanSpots.length * clustersPerTree);
  trunkInst.frustumCulled = false;
  crownInst.frustumCulled = false;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < banyanSpots.length; i++) {
    const t = banyanSpots[i];
    const leanToCreek = t.x > creekCenterX(t.z) ? -0.18 : 0.18;
    dummy.position.set(t.x, t.y - 0.4, t.z);
    dummy.rotation.set(0, t.ry, leanToCreek);
    dummy.scale.setScalar(t.sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    const offsets = [
      [0, 4.6, 0, 1.08],
      [1.45, 4.1, 0.85, 0.82],
      [-1.35, 4.2, -0.75, 0.84],
      [0.2, 5.7, -0.3, 0.76],
    ];
    for (let k = 0; k < clustersPerTree; k++) {
      const [ox, oy, oz, rsc] = offsets[k];
      dummy.position.set(
        t.x + (ox + leanToCreek * 4.2) * t.sc,
        t.y + oy * t.sc,
        t.z + oz * t.sc
      );
      dummy.rotation.set(0, t.ry + k * 1.4, 0);
      dummy.scale.setScalar(t.sc * rsc);
      dummy.updateMatrix();
      crownInst.setMatrixAt(i * clustersPerTree + k, dummy.matrix);
      hues[i * clustersPerTree + k] = rand();
    }
  }
  crownGeo.setAttribute('aHue', new THREE.InstancedBufferAttribute(hues, 1));
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  grp.add(trunkInst, crownInst);

  // ---- B. Okinawan Coastal Palms along the Golden Coral Sand Cove & River Mouth ----
  if (palmSpots.length > 0) {
    // Curved coconut palm trunk + 10 arching palm fronds merged cleanly into one palm frond mesh
    const pTrunk = new THREE.CylinderGeometry(0.14, 0.30, 7.6, 8, 8);
    const tp = pTrunk.attributes.position;
    for (let i = 0; i < tp.count; i++) {
      const y = tp.getY(i) + 3.8; // 0..7.6
      const bend = Math.pow(y / 7.6, 1.8) * 1.45;
      tp.setXYZ(i, tp.getX(i) + bend, y, tp.getZ(i));
    }
    pTrunk.computeVertexNormals();
    const pTrunkInst = new THREE.InstancedMesh(pTrunk, trunkMat, palmSpots.length);
    pTrunkInst.frustumCulled = false;

    const fPos = [];
    const fNorm = [];
    const fIdx = [];
    let fv = 0;
    const fronds = 10;
    const fSegs = 7;
    for (let f = 0; f < fronds; f++) {
      const ang = (f / fronds) * Math.PI * 2 + (f % 2) * 0.18;
      const len = 3.1 + (f % 3) * 0.45;
      const lift = 0.7 + (f % 2) * 0.45;
      for (let s = 0; s <= fSegs; s++) {
        const t = s / fSegs;
        const r = t * len;
        const y = 7.5 + lift * t - t * t * 1.85;
        const w = Math.sin(t * Math.PI) * 0.48 + 0.04;
        const cx = 1.45 + Math.cos(ang) * r;
        const cz = Math.sin(ang) * r;
        const px = -Math.sin(ang) * w;
        const pz = Math.cos(ang) * w;
        fPos.push(cx - px, y - w * 0.25, cz - pz, cx + px, y - w * 0.25, cz + pz);
        fNorm.push(0, 1, 0, 0, 1, 0);
        if (s < fSegs) {
          const a = fv + s * 2;
          fIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      fv += (fSegs + 1) * 2;
    }
    const frondGeo = new THREE.BufferGeometry();
    frondGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    frondGeo.setAttribute('normal', new THREE.Float32BufferAttribute(fNorm, 3));
    frondGeo.setIndex(fIdx);
    frondGeo.computeVertexNormals();
    const frondMat = new THREE.MeshStandardMaterial({
      color: 0x2a6e22,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const frondInst = new THREE.InstancedMesh(frondGeo, frondMat, palmSpots.length);
    frondInst.frustumCulled = false;

    for (let i = 0; i < palmSpots.length; i++) {
      const p = palmSpots[i];
      dummy.position.set(p.x, p.y - 0.35, p.z);
      dummy.rotation.set(0, p.ry, 0);
      dummy.scale.setScalar(p.sc);
      dummy.updateMatrix();
      pTrunkInst.setMatrixAt(i, dummy.matrix);
      frondInst.setMatrixAt(i, dummy.matrix);
    }
    pTrunkInst.instanceMatrix.needsUpdate = true;
    frondInst.instanceMatrix.needsUpdate = true;
    grp.add(pTrunkInst, frondInst);
  }

  return grp;
}

/**
 * 24 Original Procedural Freshwater Creek Crabs (澤蟹) walking across mossy plunge-pool cobbles!
 */
function buildCreekCrabs(sharedUniforms, rand) {
  // Compact articulated crab geometry (oval carapace + 2 raised pincers + 8 legs)
  const parts = [];
  const pushBox = (sx, sy, sz, ox, oy, oz, rz = 0, ry = 0, partId = 0) => {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    g.rotateZ(rz);
    g.rotateY(ry);
    g.translate(ox, oy, oz);
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const idx = g.index;
    const pid = new Float32Array(p.count).fill(partId);
    parts.push({ p: p.array, n: n.array, idx: idx.array, pid });
    g.dispose();
  };

  // Carapace (smooth flattened dome-box)
  pushBox(0.18, 0.065, 0.145, 0, 0.055, 0, 0, 0, 0);
  // 2 Eyestalks
  pushBox(0.018, 0.025, 0.018, -0.036, 0.092, 0.062, 0, 0, 0);
  pushBox(0.018, 0.025, 0.018, 0.036, 0.092, 0.062, 0, 0, 0);
  // 2 Pincers (claws, partId = 1)
  pushBox(0.095, 0.042, 0.048, -0.115, 0.058, 0.095, 0.12, 0.55, 1);
  pushBox(0.095, 0.042, 0.048, 0.115, 0.058, 0.095, -0.12, -0.55, 1);
  // 8 Jointed walking legs (partId = 2)
  for (let side of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      const zOff = 0.038 - k * 0.028;
      pushBox(0.115, 0.014, 0.016, side * 0.125, 0.035, zOff, side * -0.42, side * (0.28 - k * 0.18), 2);
    }
  }

  let vTotal = 0;
  let iTotal = 0;
  for (const pt of parts) {
    vTotal += pt.p.length / 3;
    iTotal += pt.idx.length;
  }
  const pos = new Float32Array(vTotal * 3);
  const norm = new Float32Array(vTotal * 3);
  const pids = new Float32Array(vTotal);
  const idx = new Uint16Array(iTotal);
  let vOff = 0;
  let iOff = 0;
  for (const pt of parts) {
    pos.set(pt.p, vOff * 3);
    norm.set(pt.n, vOff * 3);
    pids.set(pt.pid, vOff);
    for (let j = 0; j < pt.idx.length; j++) idx[iOff + j] = pt.idx[j] + vOff;
    vOff += pt.p.length / 3;
    iOff += pt.idx.length;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
  geo.setAttribute('aPart', new THREE.BufferAttribute(pids, 1));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));

  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {},
    vertexShader: /* glsl */ `
      ${MEDIUM_GLSL}
      in float aPart;
      in float aPhase;
      out vec3 vWPos;
      out vec3 vNorm;
      out float vPart;
      void main() {
        vPart = aPart;
        vec3 p = position;
        if (aPart > 1.5) {
          p.y += sin(uTime * 11.0 + aPhase + sign(p.x) * 1.5 + p.z * 28.0) * 0.014;
        } else if (aPart > 0.5) {
          p.y += sin(uTime * 3.2 + aPhase) * 0.012;
        }
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      in vec3 vWPos;
      in vec3 vNorm;
      in float vPart;
      layout(location = 0) out vec4 fragColor;
      void main() {
        vec3 n = normalize(vNorm);
        // Natural slate-purple carapace + terracotta-orange claws (澤蟹 palette calibrated for linear HDR)
        vec3 albedo = vPart > 0.5 && vPart < 1.5
          ? vec3(0.32, 0.10, 0.04)
          : vPart > 1.5
            ? vec3(0.16, 0.08, 0.05)
            : vec3(0.11, 0.06, 0.08);
        float ndl = max(dot(n, uSunDir), 0.0);
        vec3 cRGB = causRGB(vWPos);
        vec3 col = albedo * (sunE(vWPos) * (0.35 + 0.65 * ndl) * (0.35 + 0.75 * cRGB) + amb(vWPos, n, 0.85, 0.0) * 0.55);
        fragColor = vec4(fog(col, vWPos, 0.0), 1.0);
      }
    `,
  });
  bindSharedUniforms(mat, sharedUniforms);

  const count = 24;
  const crabs = [];
  const phases = new Float32Array(count);
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  for (let i = 0; i < count; i++) {
    const inPool = i < 14;
    const z0 = inPool ? -200.0 + (rand() - 0.5) * 16.0 : -134.0 - rand() * 52.0;
    const cx = inPool ? (rand() - 0.5) * 16.0 : creekCenterX(z0) + (rand() - 0.5) * 10.5;
    crabs.push({
      homeX: cx,
      homeZ: z0,
      phase: rand() * Math.PI * 2,
      radius: 0.45 + rand() * 0.75,
      speed: 0.35 + rand() * 0.45,
      scale: 1.55 + rand() * 0.85, // Clearly visible diving macro size (~28cm)
    });
    phases[i] = crabs[i].phase;
  }
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));

  const dummy = new THREE.Object3D();
  function update(elapsed) {
    for (let i = 0; i < count; i++) {
      const c = crabs[i];
      const ang = elapsed * c.speed + c.phase;
      const x = c.homeX + Math.cos(ang) * c.radius;
      const z = c.homeZ + Math.sin(ang) * c.radius * 0.65;
      const y = okinawaHeight(x, z);
      dummy.position.set(x, y + 0.02, z);
      dummy.rotation.set(0, -ang + Math.PI * 0.5, 0);
      dummy.scale.setScalar(c.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { mesh, update };
}

/**
 * 220 Agile Native Stream Minnows (溪哥 / 石賓 / 台灣溪魚風格) swimming upstream toward the waterfall!
 */
function buildNativeStreamShoal(sharedUniforms, rand) {
  // Sleek fusiform stream-fish geometry (snout +X, tail -X)
  const segs = 12;
  const rings = 8;
  const pos = [];
  const norm = [];
  const uvs = [];
  const idx = [];
  for (let s = 0; s <= segs; s++) {
    const t = s / segs; // 0 = snout (+0.5), 1 = tail (-0.5)
    const x = 0.5 - t;
    const rx = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.085;
    const ry = Math.sin(Math.pow(t, 0.78) * Math.PI) * 0.145 + (t > 0.82 ? (t - 0.82) * 0.62 : 0);
    for (let r = 0; r <= rings; r++) {
      const a = (r / rings) * Math.PI * 2;
      const ny = Math.cos(a);
      const nz = Math.sin(a);
      pos.push(x, ny * ry, nz * rx);
      norm.push(0.15 * (0.5 - t), ny, nz);
      uvs.push(t, r / rings);
    }
  }
  for (let s = 0; s < segs; s++) {
    for (let r = 0; r < rings; r++) {
      const a = s * (rings + 1) + r;
      const b = a + rings + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {},
    vertexShader: /* glsl */ `
      ${MEDIUM_GLSL}
      in float aPhase;
      in float aSpecies;
      out vec3 vWPos;
      out vec3 vNorm;
      out vec2 vUv;
      out float vSpecies;
      void main() {
        vUv = uv;
        vSpecies = aSpecies;
        vec3 p = position;
        float tail = uv.x * uv.x;
        p.z += sin(uTime * 11.5 + aPhase - uv.x * 5.2) * 0.095 * tail;
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      in vec3 vWPos;
      in vec3 vNorm;
      in vec2 vUv;
      in float vSpecies;
      layout(location = 0) out vec4 fragColor;
      void main() {
        vec3 n = normalize(vNorm);
        float back = smoothstep(0.15, 0.72, n.y);
        // 3 distinct stream species palettes (ACES linear-calibrated for rich dark dorsal & silver flank!)
        vec3 belly = vec3(0.26, 0.30, 0.29);
        vec3 dors = vSpecies < 0.33
          ? vec3(0.04, 0.085, 0.05)
          : vSpecies < 0.66
            ? vec3(0.10, 0.12, 0.04)
            : vec3(0.035, 0.10, 0.12);
        vec3 colBase = mix(belly, dors, back);
        // Subtle iridescent lateral stripe
        float stripe = exp(-pow(n.y - 0.08, 2.0) * 42.0);
        vec3 stripeCol = vSpecies > 0.66 ? vec3(0.08, 0.28, 0.36) : vec3(0.28, 0.24, 0.07);
        colBase = mix(colBase, stripeCol, stripe * 0.6);

        float ndl = max(dot(n, uSunDir), 0.0);
        vec3 cRGB = causRGB(vWPos);
        vec3 lit = colBase * (sunE(vWPos) * (0.38 + 0.62 * ndl) * (0.35 + 0.65 * cRGB) + amb(vWPos, n, 0.85, 0.0) * 0.55);
        // Silvery scale specular glint
        vec3 viewD = normalize(uCamPos - vWPos);
        vec3 h = normalize(viewD + uSunDir);
        lit += vec3(0.75, 0.88, 0.86) * pow(max(dot(n, h), 0.0), 42.0) * 0.32;
        fragColor = vec4(fog(lit, vWPos, 0.0), 1.0);
      }
    `,
  });
  bindSharedUniforms(mat, sharedUniforms);

  const count = 220;
  const fish = [];
  const phases = new Float32Array(count);
  const species = new Float32Array(count);
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  for (let i = 0; i < count; i++) {
    const inPool = i < 120;
    const z0 = inPool ? -200.0 + (rand() - 0.5) * 18.0 : -122.0 - rand() * 68.0;
    const x0 = inPool ? (rand() - 0.5) * 17.0 : creekCenterX(z0) + (rand() - 0.5) * 11.5;
    const floorY = okinawaHeight(x0, z0);
    const y0 = clamp(floorY + 0.65 + rand() * 3.0, floorY + 0.45, -0.45);
    fish.push({
      x0,
      y0,
      z0,
      rx: 1.2 + rand() * 2.6,
      rz: 1.8 + rand() * 3.4,
      phase: rand() * Math.PI * 2,
      spd: 0.42 + rand() * 0.55,
      sc: 0.24 + rand() * 0.28,
    });
    phases[i] = fish[i].phase;
    species[i] = rand();
  }
  geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
  geo.setAttribute('aSpecies', new THREE.InstancedBufferAttribute(species, 1));

  const dummy = new THREE.Object3D();
  function update(elapsed) {
    for (let i = 0; i < count; i++) {
      const f = fish[i];
      const t = elapsed * f.spd + f.phase;
      // Hold gentle figure-8 station facing mostly upstream (-Z, yaw = +PI/2 for +X snout!)
      const x = f.x0 + Math.sin(t) * f.rx;
      const z = f.z0 + Math.sin(t * 0.7) * f.rz;
      const y = f.y0 + Math.sin(t * 1.3 + f.phase) * 0.25;
      const vx = Math.cos(t) * f.rx * f.spd;
      const vz = Math.cos(t * 0.7) * f.rz * f.spd * 0.7 - 1.35; // Bias heading into upstream current (-Z)!
      const yaw = Math.atan2(-vz, vx);
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, yaw, 0);
      dummy.scale.setScalar(f.sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return { mesh, update };
}

export function compileOkinawaCreek(sharedUniforms) {
  const rand = mulberry32(88092026);
  const group = new THREE.Group();
  group.name = 'okinawa-island-and-emerald-creek';

  const terrainGeo = buildIslandTerrainGeometry();
  const terrainMat = createIslandMaterial(sharedUniforms);
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.frustumCulled = false;
  group.add(terrainMesh);

  const cobbles = buildRiverCobbles(sharedUniforms, rand);
  group.add(cobbles);

  const ribbonGrass = buildStreamRibbonGrass(sharedUniforms, rand);
  group.add(ribbonGrass);

  const waterfall = buildWaterfallAndPlungeVortex(sharedUniforms, rand);
  group.add(waterfall);

  const canopy = buildOkinawaJungleCanopy(sharedUniforms, rand);
  group.add(canopy);

  const crabs = buildCreekCrabs(sharedUniforms, rand);
  group.add(crabs.mesh);

  const minnows = buildNativeStreamShoal(sharedUniforms, rand);
  group.add(minnows.mesh);

  /**
   * Resolve diver collision smoothly against the Okinawa Island cliffs & creek riverbed
   * so you can swim right into the estuary & plunge pool without clipping through banks!
   */
  function resolveCollision(pos, radius = 1.25) {
    if (pos.z > -95.0) return;
    const gy = okinawaHeight(pos.x, pos.z);
    if (pos.y < gy + radius) {
      // Compute horizontal slope gradient to push diver back into open channel if hitting a steep bank
      const eps = 0.8;
      const gx = (okinawaHeight(pos.x + eps, pos.z) - okinawaHeight(pos.x - eps, pos.z)) / (2 * eps);
      const gz = (okinawaHeight(pos.x, pos.z + eps) - okinawaHeight(pos.x, pos.z - eps)) / (2 * eps);
      const slope = Math.hypot(gx, gz);
      if (slope > 0.85 && pos.y < 0.0) {
        const push = Math.min(2.2, (gy + radius - pos.y) * 0.65);
        pos.x -= (gx / slope) * push;
        pos.z -= (gz / slope) * push;
        const gy2 = okinawaHeight(pos.x, pos.z);
        if (pos.y < gy2 + radius * 0.75) pos.y = gy2 + radius * 0.75;
      } else {
        pos.y = gy + radius;
      }
    }
    // Keep diver in front of waterfall cliff face when underwater
    if (pos.z < -209.5 && pos.y < 13.0) {
      pos.z = -209.5;
    }
  }

  return {
    group,
    getHeight: okinawaHeight,
    creekCenterX,
    isInsideCreek: isInsideOkinawaCreek,
    resolveCollision,
    update(elapsed) {
      crabs.update(elapsed);
      minnows.update(elapsed);
    },
  };
}
