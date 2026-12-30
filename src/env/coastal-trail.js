import * as THREE from 'three';
import { coastalTrailZ, coastalTrailY, okinawaHeight } from './okinawa-creek.js';
import { createWorldGpuGrassField } from './gpu-computed-grass.js';
import {
  addInstancedAshForest,
  ashCompactOrchard,
  ashMedium,
  createStructuredAshMaterials,
} from './structured-ash-tree.js';

// ============================================================================
// AAA Volcanic Coastal Clifftop Trail (Jeju Olle-Inspired West Coastal Headland)
//  - Winding Gravel-and-Earth Clifftop Footpath with Fallen Camellia Petals
//  - Hand-Stacked Black Porous Volcanic Basalt Dry-Stone Walls (dol-dam, 3,200+ cobbles)
//  - Lush Glossy Dark-Emerald Tangerine / Citrus Orchard Trees & Scarlet Camellia Shrubs
//  - Fine Wind-Swept Olive-Green Coastal Grass, Feathery Backlit Silver-Gold Miscanthus
//    Plumes (억새) & Tiny White Coastal Wildflowers
//  - Stepped Hexagonal Columnar Basalt Sea Cliffs & Offshore Volcanic Sea-Stacks
//  - Iconic Windswept Gnarled Coastal Black Pine on the Bluff
//  - Monumental Sheer Sea-Cliff Headland (Seongsan Silhouette), Offshore Sunset Island
//    & Broad Stratified Terraced Volcanic Coastal Mountain Massif!
// ============================================================================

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
function createRng(seed = 774209) {
  let s = seed | 0;
  const rng = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.range = (a, b) => a + rng() * (b - a);
  rng.int = (a, b) => Math.floor(a + rng() * (b - a + 1));
  return rng;
}
function attachSharedUniforms(mat, sharedUniforms) {
  for (const k of Object.keys(sharedUniforms)) {
    mat.uniforms[k] = sharedUniforms[k];
  }
  return mat;
}

const COAST_COMMON_GLSL = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uAirSunDir;
  uniform float uStorm;
  uniform float uForestDrive;
  uniform float uCoastalTrail;
  uniform float uLightning;

  const vec3 CT_SUN_DIR = vec3(-0.6200, 0.1450, 0.7711);
  const vec3 CT_SUN_COL = vec3(2.35, 1.48, 0.72);
  const vec3 CT_SKY_COL = vec3(0.30, 0.36, 0.52);
  const vec3 CT_GND_COL = vec3(0.068, 0.060, 0.052);

  float ctHash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float ctNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(ctHash21(i), ctHash21(i + vec2(1.0, 0.0)), u.x),
      mix(ctHash21(i + vec2(0.0, 1.0)), ctHash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float ctFbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * ctNoise(p);
      p = rot * p * 2.04 + vec2(11.3, 6.7);
      a *= 0.52;
    }
    return v;
  }

  vec3 ctActiveSunDir() {
    vec3 fdSun = normalize(vec3(-0.4702, 0.0993, -0.8769));
    return normalize(mix(mix(uAirSunDir, fdSun, uForestDrive), CT_SUN_DIR, uCoastalTrail));
  }
  vec3 ctActiveSunCol() {
    return mix(mix(vec3(1.65, 1.48, 1.18), vec3(3.2, 1.55, 0.58), uForestDrive), CT_SUN_COL, uCoastalTrail);
  }
  vec3 ctActiveSkyCol() {
    return mix(mix(vec3(0.26, 0.45, 0.68), vec3(0.22, 0.30, 0.45), uForestDrive), CT_SKY_COL, uCoastalTrail);
  }

  vec3 applyCoastalAtmosphere(vec3 col, vec3 wPos, float mistScale) {
    vec3 toP = wPos - uCamPos;
    float dist = length(toP);
    vec3 rd = toP / max(dist, 1e-4);

    float u = max(0.0, dot(rd, CT_SUN_DIR));
    float a = length(rd - CT_SUN_DIR);
    vec3 ctMistCol = mix(vec3(0.30, 0.36, 0.50), vec3(0.98, 0.68, 0.38) * (0.46 + 0.82 * pow(u, 3.0) + 1.05 * exp(-a * 4.2)), clamp(0.42 + 0.54 * pow(u, 1.5), 0.0, 1.0)) * 0.76;
    vec3 tropMist = vec3(0.36, 0.64, 0.84);
    vec3 fdMist = vec3(0.68, 0.40, 0.18);
    vec3 calmMistCol = mix(mix(tropMist, fdMist, uForestDrive), ctMistCol, uCoastalTrail);

    float hAmt = 1.0 - exp(-max(0.0, dist - 18.0) * 0.00145 * mistScale);
    vec3 calmCol = mix(col, calmMistCol, clamp(hAmt, 0.0, 0.90));

    vec3 stormMist = vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning;
    float sH = 1.0 - exp(-max(0.0, dist - 12.0) * (0.0042 + 0.0018 * uStorm));
    vec3 stormCol = mix(col * (0.24 + uLightning * 0.45), stormMist, clamp(sH, 0.0, 0.95));
    return mix(calmCol, stormCol, uStorm);
  }
`;

// ============================================================================
// 1. Winding Volcanic Gravel-and-Earth Coastal Footpath Ribbon
// ============================================================================
function buildCoastalFootpath(sharedUniforms) {
  const segs = 132;
  const halfW = 1.92;
  const pos = [];
  const norm = [];
  const uv = [];
  const idx = [];
  let accDist = 0;
  let prevP = null;

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = lerp(-44.0, -178.0, t);
    const z = coastalTrailZ(x);
    const y = coastalTrailY(x) + 0.05;
    const p = new THREE.Vector3(x, y, z);
    if (prevP) accDist += p.distanceTo(prevP);
    prevP = p;

    const xAhead = lerp(-44.0, -178.0, Math.min(1, t + 0.008));
    const zAhead = coastalTrailZ(xAhead);
    const tx = xAhead - x;
    const tz = zAhead - z;
    const tLen = Math.hypot(tx, tz) || 1;
    const rx = -tz / tLen;
    const rz = tx / tLen;

    const pL = new THREE.Vector3(x - rx * halfW, y - 0.06, z - rz * halfW);
    const pC = new THREE.Vector3(x, y + 0.03, z);
    const pR = new THREE.Vector3(x + rx * halfW, y - 0.06, z + rz * halfW);

    const k = pos.length / 3;
    pos.push(pL.x, pL.y, pL.z, pC.x, pC.y, pC.z, pR.x, pR.y, pR.z);
    norm.push(0, 1, 0, 0, 1, 0, 0, 1, 0);
    uv.push(-halfW, accDist, 0, accDist, halfW, accDist);
    if (i < segs) {
      idx.push(k, k + 1, k + 4, k, k + 4, k + 3);
      idx.push(k + 1, k + 2, k + 5, k + 1, k + 5, k + 4);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const mat = attachSharedUniforms(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: true,
      uniforms: {},
      vertexShader: /* glsl */ `
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vUv;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * normal);
          vUv = uv;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${COAST_COMMON_GLSL}
        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        void main() {
          float edgeNoise = ctFbm(vUv * vec2(1.4, 0.55));
          float u = abs(vUv.x) + (edgeNoise - 0.5) * 0.36;
          float alpha = 1.0 - smoothstep(1.36, 1.84, u);
          if (alpha < 0.04) discard;

          float macro = ctFbm(vUv * 0.72);
          float pebbles = ctFbm(vUv * 10.5);
          float grit = ctNoise(vUv * 36.0);
          float stones = smoothstep(0.54, 0.80, ctNoise(vUv * 16.5) * 0.62 + pebbles * 0.48);
          float brightSpeck = smoothstep(0.76, 0.92, ctNoise(vUv * 42.0));

          // Tactile volcanic brown earth tread + crisp dark/pale multi-tone gravel grit (exact Images 1-8 path!)
          vec3 soil = mix(vec3(0.068, 0.048, 0.034), vec3(0.135, 0.094, 0.060), macro);
          vec3 gravel = mix(vec3(0.11, 0.10, 0.092), vec3(0.24, 0.21, 0.175), grit);
          float tread = 1.0 - smoothstep(0.0, 0.92, abs(vUv.x));
          vec3 col = mix(gravel, soil, tread * 0.68) * (0.68 + 0.56 * pebbles);
          col = mix(col, vec3(0.22, 0.195, 0.17) * (0.75 + 0.55 * grit), stones * 0.62);
          col += vec3(0.16, 0.145, 0.125) * brightSpeck * (0.35 + 0.65 * (1.0 - tread));

          // Mossy dark-green grassy path margin
          float grassEdge = smoothstep(1.06, 1.56, u);
          col = mix(col, vec3(0.048, 0.078, 0.022), grassEdge * 0.74);

          // Scattered crimson fallen camellia blossoms on earth edge (Images 2 & 3!)
          float petalCell = ctHash21(floor(vUv * 4.4));
          float petalDot = smoothstep(0.966, 0.984, petalCell) * smoothstep(0.58, 1.32, u) * (1.0 - smoothstep(0.20, 0.50, length(fract(vUv * 4.4) - 0.5)));
          col = mix(col, vec3(0.62, 0.042, 0.024), petalDot * 0.92);

          vec3 n = normalize(vNorm + vec3((grit - 0.5) * 0.30, 0.0, (pebbles - 0.5) * 0.28));
          vec3 sunDir = ctActiveSunDir();
          vec3 sunCol = ctActiveSunCol();
          vec3 skyCol = ctActiveSkyCol();
          vec3 V = normalize(uCamPos - vWPos);
          float ndl = max(dot(n, sunDir), 0.0);
          vec3 H = normalize(V + sunDir);
          float spec = pow(max(dot(n, H), 0.0), 38.0) * (0.06 + 0.16 * stones);
          vec3 lit = col * (mix(CT_GND_COL, skyCol * 0.78, n.y * 0.5 + 0.5) + sunCol * ndl * 0.74) + sunCol * spec * 0.35;
          fragColor = vec4(applyCoastalAtmosphere(lit, vWPos, 0.85), alpha);
        }
      `,
    }),
    sharedUniforms
  );

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, disposables: [geo, mat] };
}

// ============================================================================
// 2. Porous Black Volcanic Basalt Dry-Stone Walls & Hexagonal Basalt Sea Cliffs
// ============================================================================
function buildBasaltCobbleGeo(seed = 19) {
  const geo = new THREE.IcosahedronGeometry(0.5, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const n1 = Math.sin(x * 7.2 + seed) * Math.cos(y * 6.4 - seed) * 0.15;
    const n2 = Math.sin(z * 9.5 + x * 4.3) * 0.09;
    x *= 1.20 + n1;
    y *= 0.60 + n2;
    z *= 0.94 - n1 * 0.55;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildBasaltColumnGeo() {
  // High-detail planar-cleaved volcanic basalt coastal cliff boulder (ZERO low-poly faceted spheres!)
  const geo = new THREE.IcosahedronGeometry(1.0, 3);
  const pos = geo.attributes.position;
  // 5 sharp natural volcanic basalt fracture cleavage planes
  const planes = [
    [0.72, 0.58, 0.38, 0.78],
    [-0.68, 0.52, 0.51, 0.76],
    [0.24, 0.76, -0.60, 0.72],
    [-0.55, 0.42, -0.72, 0.79],
    [0.12, 0.96, 0.22, 0.68],
  ];
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const f1 = Math.sin(x * 3.8 + z * 2.9 + 1.4) * 0.16 + Math.cos(x * 7.4 - z * 6.2) * 0.05;
    const f2 = Math.cos(y * 5.6 - x * 3.1) * 0.11 + Math.sin(y * 11.2 + z * 5.4) * 0.04;
    const colRib = Math.sin(ang * 5.0 + 0.6) * 0.09;
    // Widen firmly toward the base so rocks anchor solidly into cliffs & terrain (never pinched undersides!)
    const widenBase = y < 0 ? 1.0 + Math.abs(y) * 0.38 : 1.0 - y * 0.16;
    x = x * (1.0 + f1 + colRib) * widenBase;
    z = z * (1.0 - f1 * 0.65 + colRib * 0.8) * widenBase;
    y = y * (0.90 + f2);
    for (let p = 0; p < planes.length; p++) {
      const pl = planes[p];
      const over = x * pl[0] + y * pl[1] + z * pl[2] - pl[3];
      if (over > 0) {
        x -= pl[0] * over * 0.75;
        y -= pl[1] * over * 0.75;
        z -= pl[2] * over * 0.75;
      }
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createBasaltMaterial(sharedUniforms, { isCliff = false } = {}) {
  return attachSharedUniforms(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: {},
      vertexShader: /* glsl */ `
        in vec4 aTint;
        out vec3 vWPos;
        out vec3 vNorm;
        out vec4 vTint;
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
        ${COAST_COMMON_GLSL}
        in vec3 vWPos;
        in vec3 vNorm;
        in vec4 vTint;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec3 gn = normalize(vNorm);
          vec3 V = normalize(uCamPos - vWPos);
          float pores = ctFbm(vWPos.xz * 7.2 + vWPos.y * 5.6 + vTint.w * 11.0);
          float macro = ctFbm(vWPos.xz * 1.1 + vWPos.y * 1.4);
          // Analytical 3D crag normal perturbation so coastal basalt rocks show razor-sharp porous volcanic detail!
          float bEps = 0.16;
          float bh0 = pores * 0.45 + macro * 0.55;
          float bhx = ctFbm((vWPos.xz + vec2(bEps, 0.0)) * 7.2 + vWPos.y * 5.6 + vTint.w * 11.0) * 0.45 + ctFbm((vWPos.xz + vec2(bEps, 0.0)) * 1.1 + vWPos.y * 1.4) * 0.55;
          float bhy = ctFbm(vWPos.xz * 7.2 + (vWPos.y + bEps) * 5.6 + vTint.w * 11.0) * 0.45 + ctFbm(vWPos.xz * 1.1 + (vWPos.y + bEps) * 1.4) * 0.55;
          float bhz = ctFbm((vWPos.xz + vec2(0.0, bEps)) * 7.2 + vWPos.y * 5.6 + vTint.w * 11.0) * 0.45 + ctFbm((vWPos.xz + vec2(0.0, bEps)) * 1.1 + vWPos.y * 1.4) * 0.55;
          vec3 n = normalize(gn + vec3(bh0 - bhx, bh0 - bhy, bh0 - bhz) * 1.65);

          float lichen = smoothstep(0.68, 0.89, ctFbm(vWPos.xz * 3.4 + vTint.w * 7.0) + max(n.y, 0.0) * 0.32);
          float moss = smoothstep(0.60, 0.88, max(n.y, 0.0) * 0.72 + macro * 0.45);

          // Authentic volcanic basalt: dark charcoal dry-stone walls, weathered slate-basalt cliff outcrops seamlessly blending with coastal cliffs!
          vec3 base = ${isCliff ? 'vec3(0.068, 0.072, 0.076)' : 'vec3(0.028, 0.030, 0.034)'} * vTint.rgb * (0.64 + 0.68 * pores);
          base = mix(base, vec3(0.145, 0.152, 0.136), lichen * ${isCliff ? '0.28' : '0.34'});
          base = mix(base, vec3(0.036, 0.088, 0.024), moss * ${isCliff ? '0.78 * smoothstep(1.2, 5.5, vWPos.y)' : '0.42'});
          ${isCliff ? `
            float band = smoothstep(0.35, 0.76, sin(vWPos.y * 1.35 + macro * 5.2) * 0.5 + 0.5);
            base = mix(base, vec3(0.125, 0.115, 0.098), band * 0.42);
            float wet = 1.0 - smoothstep(-0.5, 2.6, vWPos.y);
            base *= mix(1.0, 0.48, wet);
          ` : `
            float wet = 0.0;
          `}

          vec3 sunDir = ctActiveSunDir();
          vec3 sunCol = ctActiveSunCol();
          vec3 skyCol = ctActiveSkyCol();
          float ndl = max(dot(n, sunDir), 0.0);
          float rim = pow(1.0 - max(dot(n, V), 0.0), 3.6) * max(dot(V, -sunDir) * 0.5 + 0.5, 0.0);
          vec3 H = normalize(V + sunDir);
          float spec = pow(max(dot(n, H), 0.0), mix(28.0, 96.0, wet)) * mix(0.09, 0.48, wet);

          vec3 lit = base * (mix(CT_GND_COL, skyCol * 0.68, n.y * 0.5 + 0.5) + sunCol * ndl * 0.72)
            + sunCol * (spec * 0.38 + rim * 0.08);
          fragColor = vec4(applyCoastalAtmosphere(lit, vWPos, 0.90), 1.0);
        }
      `,
    }),
    sharedUniforms
  );
}

// ============================================================================
// 3. Glossy Dark-Emerald Citrus / Camellia / Windswept Coastal Pine + Fruit
// ============================================================================
function buildOrchardCanopyGeo(seed = 81, isPine = false) {
  const rng = createRng(seed);
  const pos = [];
  const norm = [];
  const uv = [];
  const col = [];
  const meta = []; // x: 0=bark, 1=citrus/camellia leaf, 2=pine needle; y: ao
  const idx = [];

  function pushV(x, y, z, nx, ny, nz, u, v, r, g, b, mid, ao) {
    const k = pos.length / 3;
    pos.push(x, y, z);
    norm.push(nx, ny, nz);
    uv.push(u, v);
    col.push(r, g, b);
    meta.push(mid, ao);
    return k;
  }

  function addTube(pts, rads, sides, rgb, mid) {
    const rings = [];
    const up = new THREE.Vector3(0, 1, 0);
    const alt = new THREE.Vector3(1, 0, 0);
    const tV = new THREE.Vector3();
    const uV = new THREE.Vector3();
    const vV = new THREE.Vector3();
    for (let j = 0; j < pts.length; j++) {
      const p = pts[j];
      if (j === 0) tV.subVectors(pts[1], pts[0]).normalize();
      else if (j === pts.length - 1) tV.subVectors(pts[j], pts[j - 1]).normalize();
      else tV.subVectors(pts[j + 1], pts[j - 1]).normalize();
      const ref = Math.abs(tV.dot(up)) > 0.92 ? alt : up;
      uV.crossVectors(tV, ref).normalize();
      vV.crossVectors(tV, uV).normalize();
      const ring = [];
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const nx = uV.x * Math.cos(a) + vV.x * Math.sin(a);
        const ny = uV.y * Math.cos(a) + vV.y * Math.sin(a);
        const nz = uV.z * Math.cos(a) + vV.z * Math.sin(a);
        ring.push(pushV(p.x + nx * rads[j], p.y + ny * rads[j], p.z + nz * rads[j], nx, ny, nz, i / sides, j / pts.length, rgb[0], rgb[1], rgb[2], mid, 0.55 + 0.4 * (j / pts.length)));
      }
      rings.push(ring);
    }
    for (let j = 0; j < rings.length - 1; j++) {
      for (let i = 0; i < sides; i++) {
        idx.push(rings[j][i], rings[j][i + 1], rings[j + 1][i + 1], rings[j][i], rings[j + 1][i + 1], rings[j + 1][i]);
      }
    }
  }

  function addLeafCard(c, rad, yaw, pitch, rgb, mid, ao) {
    const rx = Math.cos(yaw);
    const rz = Math.sin(yaw);
    const sx = -rz;
    const sz = rx;
    const n = new THREE.Vector3(rx * 0.35, 0.90, rz * 0.35).normalize();
    const k = pushV(c.x - sx * rad, c.y - rad * 0.55, c.z - sz * rad, n.x, n.y, n.z, 0, 0, rgb[0], rgb[1], rgb[2], mid, ao);
    pushV(c.x + sx * rad, c.y - rad * 0.55, c.z + sz * rad, n.x, n.y, n.z, 1, 0, rgb[0], rgb[1], rgb[2], mid, ao);
    pushV(c.x + sx * rad * 0.9 + rx * pitch * rad, c.y + rad * 0.72, c.z + sz * rad * 0.9 + rz * pitch * rad, n.x, n.y, n.z, 1, 1, rgb[0], rgb[1], rgb[2], mid, ao);
    pushV(c.x - sx * rad * 0.9 + rx * pitch * rad, c.y + rad * 0.72, c.z - sz * rad * 0.9 + rz * pitch * rad, n.x, n.y, n.z, 0, 1, rgb[0], rgb[1], rgb[2], mid, ao);
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }

  const barkCol = isPine ? [0.135, 0.078, 0.048] : [0.095, 0.068, 0.046];

  if (isPine) {
    // Iconic gnarled sculpted coastal black pine leaning inland on the cliff bluff (Images 5 & 6 hero!)
    const pts = [
      new THREE.Vector3(0, -0.4, 0),
      new THREE.Vector3(0.45, 1.45, -0.45),
      new THREE.Vector3(1.15, 2.95, -1.15),
      new THREE.Vector3(1.45, 4.45, -1.75),
      new THREE.Vector3(1.15, 5.75, -1.95),
    ];
    addTube(pts, [0.27, 0.21, 0.16, 0.12, 0.06], 8, barkCol, 0);
    const boughs = [
      { orig: pts[2], tip: new THREE.Vector3(-1.45, 4.15, 0.55), pads: 18, r: 1.05 },
      { orig: pts[3], tip: new THREE.Vector3(2.85, 5.15, -2.85), pads: 20, r: 1.15 },
      { orig: pts[3], tip: new THREE.Vector3(0.35, 5.55, -0.35), pads: 16, r: 1.00 },
      { orig: pts[4], tip: new THREE.Vector3(1.55, 6.55, -2.25), pads: 22, r: 1.18 },
      { orig: pts[4], tip: new THREE.Vector3(-0.45, 6.25, -1.45), pads: 18, r: 1.04 },
    ];
    for (const b of boughs) {
      const mid = new THREE.Vector3().lerpVectors(b.orig, b.tip, 0.5).add(new THREE.Vector3(0, -0.20, 0));
      addTube([b.orig, mid, b.tip], [0.105, 0.065, 0.024], 5, barkCol, 0);
      for (let p = 0; p < b.pads; p++) {
        const a = p * 2.39996 + rng() * 0.5;
        const rr = Math.pow(rng(), 0.58) * b.r;
        const c = b.tip.clone().add(new THREE.Vector3(Math.cos(a) * rr, rng.range(-0.24, 0.44), Math.sin(a) * rr));
        const sh = rng.range(0.72, 1.18);
        addLeafCard(c, rng.range(0.48, 0.86), rng() * Math.PI * 2, rng.range(-0.2, 0.3), [0.032 * sh, 0.082 * sh, 0.028 * sh], 2, rng.range(0.55, 1.0));
      }
    }
  } else {
    // Dense glossy dark-emerald tangerine / camellia orchard tree (~3.1m tall!)
    const trunk = [
      new THREE.Vector3(0, -0.35, 0),
      new THREE.Vector3(rng.range(-0.08, 0.08), 0.65, rng.range(-0.08, 0.08)),
      new THREE.Vector3(rng.range(-0.14, 0.14), 1.35, rng.range(-0.14, 0.14)),
    ];
    addTube(trunk, [0.16, 0.125, 0.085], 7, barkCol, 0);
    const nBr = 8;
    for (let b = 0; b < nBr; b++) {
      const a = b * 2.39996 + rng() * 0.45;
      const reach = rng.range(1.15, 1.72);
      const topY = rng.range(2.25, 3.15);
      const orig = trunk[2];
      const mid = new THREE.Vector3(Math.cos(a) * reach * 0.52, lerp(orig.y, topY, 0.52), Math.sin(a) * reach * 0.52);
      const tip = new THREE.Vector3(Math.cos(a) * reach, topY, Math.sin(a) * reach);
      addTube([orig, mid, tip], [0.068, 0.042, 0.016], 5, barkCol, 0);
      for (let k = 0; k < 12; k++) {
        const pf = rng.range(0.24, 1.04);
        const c = new THREE.Vector3().lerpVectors(orig, tip, pf);
        c.x += rng.range(-0.52, 0.52);
        c.y += rng.range(-0.40, 0.46);
        c.z += rng.range(-0.52, 0.52);
        const sh = rng.range(0.68, 1.18);
        // Deep glossy dark-emerald citrus & camellia foliage (matches Image 1 & 3 rich green canopy!)
        const gCol = [0.018 * sh, 0.068 * sh, 0.016 * sh];
        addLeafCard(c, rng.range(0.42, 0.72), rng() * Math.PI * 2, rng.range(0.1, 0.45), gCol, 1, clamp(0.42 + 0.58 * (c.y / 3.1), 0.38, 1.0));
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('aMeta', new THREE.Float32BufferAttribute(meta, 2));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
}

function createOrchardFloraMaterial(sharedUniforms, { instanced = true } = {}) {
  return attachSharedUniforms(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: {},
      vertexShader: /* glsl */ `
        uniform float uTime;
        in vec3 aColor;
        in vec2 aMeta;
        ${instanced ? 'in vec4 aTint;' : ''}
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vUv;
        out vec3 vColor;
        out vec2 vMeta;
        out float vSeed;
        void main() {
          vec3 lp = position;
          ${instanced ? 'mat4 im = instanceMatrix; vec3 tint = aTint.rgb; float seed = aTint.w;' : 'mat4 im = mat4(1.0); vec3 tint = vec3(1.0); float seed = 0.42;'}
          if (aMeta.x > 0.5) {
            float wind = sin(uTime * 1.9 + seed * 19.0 + lp.x * 1.4 + lp.z * 1.1) * 0.055;
            lp.x += wind * clamp(lp.y * 0.35, 0.1, 1.0);
            lp.z += cos(uTime * 1.5 + seed * 13.0 + lp.y * 0.9) * 0.04 * clamp(lp.y * 0.35, 0.1, 1.0);
          }
          vec4 wp = modelMatrix * im * vec4(lp, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * mat3(im) * normal);
          vUv = uv;
          vColor = aColor * tint;
          vMeta = aMeta;
          vSeed = seed;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${COAST_COMMON_GLSL}
        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vUv;
        in vec3 vColor;
        in vec2 vMeta;
        in float vSeed;
        layout(location = 0) out vec4 fragColor;

        void main() {
          float mid = vMeta.x;
          float ao = vMeta.y;
          vec3 n = normalize(vNorm);
          vec3 V = normalize(uCamPos - vWPos);
          if (dot(n, V) < 0.0 && mid > 0.5) n = -n;

          float leafShade = 1.0;
          if (mid > 0.5) {
            vec2 q = vUv * 2.0 - 1.0;
            float r2 = dot(q, q);
            if (mid < 1.5) {
              // Organic overlapping glossy emerald citrus/camellia foliage clusters (ZERO regular grid!)
              vec2 g = vUv * 5.2 + vec2(vSeed * 9.3, vSeed * 5.7);
              vec2 cid = floor(g);
              vec2 cf = fract(g) - 0.5;
              vec2 jit = vec2(ctHash21(cid + 3.1) - 0.5, ctHash21(cid + 19.7) - 0.5) * 0.44;
              float rotA = ctHash21(cid) * 6.283;
              float cs = cos(rotA), sn = sin(rotA);
              vec2 d1 = cf - jit;
              vec2 r1 = vec2(d1.x * cs - d1.y * sn, d1.x * sn + d1.y * cs);
              float l1 = 1.0 - smoothstep(0.24, 0.46, length(vec2(r1.x * 1.65, r1.y * 0.90)));
              vec2 d2 = cf + jit * 0.7;
              vec2 r2v = vec2(d2.x * sn + d2.y * cs, -d2.x * cs + d2.y * sn);
              float l2 = 1.0 - smoothstep(0.24, 0.46, length(vec2(r2v.x * 1.65, r2v.y * 0.90)));
              float env = 1.0 - r2 * 0.88;
              float mask = max(l1, l2) * smoothstep(0.04, 0.30, env);
              if (mask < 0.24) discard;
              leafShade = 0.56 + 0.54 * ctHash21(cid + vSeed * 23.0);
            } else {
              float ang = atan(q.y, q.x);
              float needles = 0.5 + 0.5 * sin(ang * 24.0 + ctNoise(vUv * 12.0 + vSeed * 15.0) * 4.0);
              float sprig = ctFbm(vUv * 15.0 + vSeed * 11.0);
              float mask = (1.0 - r2 * 0.90) * (0.42 + 0.58 * sprig) * (0.64 + 0.44 * needles);
              if (mask < 0.30) discard;
              leafShade = 0.58 + 0.54 * sprig;
            }
          }

          vec3 col = vColor * leafShade;
          vec3 sunDir = ctActiveSunDir();
          vec3 sunCol = ctActiveSunCol();
          vec3 skyCol = ctActiveSkyCol();
          float nl = dot(n, sunDir);
          float wrap = clamp(0.24 + 0.76 * nl, 0.0, 1.0);
          float back = pow(max(dot(-V, sunDir), 0.0), 4.5);
          float trans = (max(-nl, 0.0) * 0.38 + 0.65 * back) * (mid > 0.5 ? 1.0 : 0.0);
          vec3 H = normalize(V + sunDir);
          float spec = pow(max(dot(n, H), 0.0), mid < 1.5 ? 52.0 : 20.0) * (mid > 0.5 && mid < 1.5 ? 0.22 : 0.04);

          vec3 lit = col * (mix(CT_GND_COL, skyCol * 0.78, n.y * 0.5 + 0.5) * ao + sunCol * (wrap * 0.58 + trans * vec3(0.55, 0.85, 0.22) * 0.48))
            + sunCol * spec * 0.38;
          fragColor = vec4(applyCoastalAtmosphere(lit, vWPos, 0.85), 1.0);
        }
      `,
    }),
    sharedUniforms
  );
}

// Rich Deep Mandarin-Orange Tangerines (감귤) & Crimson Camellia Blossoms (동백꽃)
function createFruitBlossomMaterial(sharedUniforms, { isBlossom = false } = {}) {
  return attachSharedUniforms(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: {},
      vertexShader: /* glsl */ `
        uniform float uTime;
        in vec4 aTint;
        out vec3 vWPos;
        out vec3 vNorm;
        out vec4 vTint;
        void main() {
          vec3 lp = position;
          vec4 wp = modelMatrix * instanceMatrix * vec4(lp, 1.0);
          float sway = sin(uTime * 1.9 + aTint.w * 19.0 + wp.x * 0.8) * 0.035;
          wp.x += sway;
          wp.z += cos(uTime * 1.5 + aTint.w * 13.0) * 0.025;
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
          vTint = aTint;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${COAST_COMMON_GLSL}
        in vec3 vWPos;
        in vec3 vNorm;
        in vec4 vTint;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec3 n = normalize(vNorm);
          vec3 V = normalize(uCamPos - vWPos);
          if (dot(n, V) < 0.0) n = -n;
          vec3 sunDir = ctActiveSunDir();
          vec3 sunCol = ctActiveSunCol();
          vec3 skyCol = ctActiveSkyCol();

          float dimple = ctNoise(vWPos.xz * 54.0 + vWPos.y * 54.0);
          vec3 base = vTint.rgb * (0.82 + 0.28 * dimple);
          float nl = clamp(dot(n, sunDir) * 0.65 + 0.35, 0.0, 1.0);
          float back = pow(max(dot(-V, sunDir), 0.0), 3.2);
          vec3 H = normalize(V + sunDir);
          float spec = pow(max(dot(n, H), 0.0), ${isBlossom ? '24.0' : '72.0'}) * ${isBlossom ? '0.14' : '0.38'};
          vec3 sss = base * sunCol * (0.14 + 0.36 * back) * ${isBlossom ? '0.52' : '0.28'};
          vec3 lit = base * (mix(CT_GND_COL, skyCol * 0.72, n.y * 0.5 + 0.5) + sunCol * nl * 0.62) + sss + sunCol * spec * 0.35;
          fragColor = vec4(applyCoastalAtmosphere(lit, vWPos, 0.85), 1.0);
        }
      `,
    }),
    sharedUniforms
  );
}

// ============================================================================
// 4. Fine Graceful Wind-Swept Coastal Grass & Delicate Silver-Gold Miscanthus Plumes (억새)!
// ============================================================================
function buildMiscanthusTuftGeo({ withPlume = false } = {}) {
  const pos = [];
  const uv = [];
  const meta = []; // x: height frac 0..1, y: isPlume (0=slender green blade, 1=delicate wispy silver-gold tip plume)
  const idx = [];
  const blades = withPlume ? 6 : 11;

  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2 + (i % 2) * 0.42;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const sx = -dz;
    const sz = dx;
    // Fine natural coastal grass proportions (NOT giant wide yellow cornstalks!)
    const h = withPlume ? 0.82 + (i % 3) * 0.14 : 0.46 + (i % 3) * 0.11;
    const arch = withPlume ? 0.42 + (i % 2) * 0.18 : 0.24 + (i % 2) * 0.14;
    const w0 = withPlume ? 0.018 : 0.022;
    const segs = 4;
    const base = pos.length / 3;
    for (let j = 0; j <= segs; j++) {
      const f = j / segs;
      const bend = f * f;
      const cx = dx * (0.04 + arch * bend);
      const cy = h * Math.sin(f * Math.PI * 0.56);
      const cz = dz * (0.04 + arch * bend);
      const isPlumeTip = withPlume && f >= 0.68 ? 1.0 : 0.0;
      const w = isPlumeTip > 0.5
        ? 0.056 * Math.sin(((f - 0.62) / 0.38) * Math.PI) + 0.012
        : w0 * (1.0 - f * 0.82);
      pos.push(cx - sx * w, cy, cz - sz * w, cx + sx * w, cy, cz + sz * w);
      uv.push(0, f, 1, f);
      meta.push(f, isPlumeTip, f, isPlumeTip);
    }
    for (let j = 0; j < segs; j++) {
      const r0 = base + j * 2;
      idx.push(r0, r0 + 1, r0 + 3, r0, r0 + 3, r0 + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aMeta', new THREE.Float32BufferAttribute(meta, 2));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
}

function createMiscanthusMaterial(sharedUniforms) {
  return attachSharedUniforms(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: {},
      vertexShader: /* glsl */ `
        uniform float uTime;
        in vec2 aMeta;
        in vec4 aTint; // rgb=tint, w=seed
        out vec3 vWPos;
        out vec2 vUv;
        out vec2 vMeta;
        out vec4 vTint;
        void main() {
          vec3 lp = position;
          float f = aMeta.x;
          vec4 baseW = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float gust = sin(uTime * 2.05 + baseW.x * 0.16 + baseW.z * 0.14 + aTint.w * 6.28)
                     + 0.42 * sin(uTime * 3.6 - baseW.x * 0.34 + aTint.w * 11.0);
          float bend = (0.28 + 0.18 * gust) * f * f;
          vec4 wp = modelMatrix * instanceMatrix * vec4(lp, 1.0);
          // Sea breeze sweeps silky plumes gently inland-right (Images 2, 4, 5 exact wind direction!)
          wp.x += bend * 0.42;
          wp.z -= bend * 0.56;
          wp.y -= abs(bend) * 0.18 * f;
          vWPos = wp.xyz;
          vUv = uv;
          vMeta = aMeta;
          vTint = aTint;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${COAST_COMMON_GLSL}
        in vec3 vWPos;
        in vec2 vUv;
        in vec2 vMeta;
        in vec4 vTint;
        layout(location = 0) out vec4 fragColor;

        void main() {
          float f = vMeta.x;
          float isPlume = vMeta.y;
          if (isPlume > 0.5) {
            float centerD = abs(vUv.x * 2.0 - 1.0);
            float wisp = ctNoise(vec2(vUv.x * 8.0 + vTint.w * 11.0, vUv.y * 32.0));
            if (centerD > 0.18 + 0.72 * wisp) discard;
          }

          vec3 V = normalize(uCamPos - vWPos);
          vec3 sunDir = ctActiveSunDir();
          vec3 sunCol = ctActiveSunCol();
          vec3 skyCol = ctActiveSkyCol();

          // Deep natural olive-meadow blades -> silky silver-cream miscanthus seed plumes (NO clipped yellow blowout!)
          vec3 bladeCol = mix(vec3(0.032, 0.056, 0.014), vec3(0.145, 0.165, 0.044), smoothstep(0.08, 0.94, f)) * vTint.rgb;
          vec3 plumeCol = mix(vec3(0.40, 0.36, 0.28), vec3(0.76, 0.72, 0.60), smoothstep(0.66, 0.98, f));
          vec3 base = mix(bladeCol, plumeCol, isPlume);

          // Delicate backlit golden rim shimmer ONLY when looking toward the low sunset!
          float backDot = max(dot(-V, sunDir), 0.0);
          float backGlow = pow(backDot, 3.8) * (0.14 + 0.52 * isPlume) * (0.20 + 0.80 * f);
          float rimHalo = pow(backDot, 12.0) * (0.22 + 0.75 * isPlume) * smoothstep(0.55, 1.0, f);
          float ao = 0.26 + 0.74 * smoothstep(0.0, 0.82, f);

          vec3 lit = base * (mix(CT_GND_COL, skyCol * 0.72, 0.45 + 0.45 * f) * ao + sunCol * (0.26 + 0.34 * f))
            + sunCol * (vec3(0.85, 0.72, 0.44) * backGlow * 0.46 + vec3(1.0, 0.84, 0.54) * rimHalo * 0.42);
          fragColor = vec4(applyCoastalAtmosphere(lit, vWPos, 0.82), 1.0);
        }
      `,
    }),
    sharedUniforms
  );
}

// ============================================================================
// 5. Monumental Sheer Volcanic Headland (Seongsan Silhouette), Offshore Sunset Island
//    & Broad Stratified Terraced Volcanic Coastal Mountain Massif (NO Cones!)
// ============================================================================
function buildCoastalLandmarks(sharedUniforms) {
  const group = new THREE.Group();
  const disposables = [];

  const landmarkMat = attachSharedUniforms(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.FrontSide,
      uniforms: {},
      vertexShader: /* glsl */ `
        in vec3 aColor;
        in float aKind; // 0=sheer basalt sea headland, 1=offshore island, 2=broad stratified volcanic mountain
        out vec3 vWPos;
        out vec3 vNorm;
        out vec3 vColor;
        out float vKind;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * normal);
          vColor = aColor;
          vKind = aKind;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${COAST_COMMON_GLSL}
        in vec3 vWPos;
        in vec3 vNorm;
        in vec3 vColor;
        in float vKind;
        layout(location = 0) out vec4 fragColor;

        // True world-space triplanar volcanic basalt & tuff cliff heightfield (zero stretching on vertical walls!)
        float triRock(vec3 p, vec3 w, float sc) {
          return ctFbm(p.zy * sc + vec2(3.1, 1.7)) * w.x
               + ctFbm(p.xz * sc) * w.y
               + ctFbm(p.xy * sc + vec2(1.9, 4.3)) * w.z;
        }

        void main() {
          vec3 gn = normalize(vNorm);
          vec3 w = pow(abs(gn), vec3(5.0));
          w /= max(w.x + w.y + w.z, 1e-4);

          // High-resolution close-up volcanic basalt detail when vKind < -0.5 (nearshore grounded sea-stacks!)
          bool isNearStack = vKind < -0.5;
          float scMul = isNearStack ? 3.8 : 1.0;

          // Multi-scale triplanar volcanic rock strata, vertical columnar fractures & craggy micro-relief!
          float macro = triRock(vWPos * vec3(1.0, 1.55, 1.0), w, 0.042 * scMul);
          float mid = triRock(vWPos * vec3(1.0, 1.85, 1.0), w, 0.145 * scMul);
          float fine = triRock(vWPos, w, 0.42 * scMul);
          float micro = isNearStack ? triRock(vWPos, w, 3.8) : fine;
          float strata = ctFbm(vec2((vWPos.x + vWPos.z) * (0.032 * scMul), vWPos.y * (0.24 * (isNearStack ? 2.6 : 1.0)) + macro * 1.8));
          float colFlute = 0.5 + 0.5 * sin((vWPos.x * (0.38 * scMul) - vWPos.z * (0.34 * scMul)) + macro * 5.2);

          // Analytical triplanar normal perturbation (razor-sharp close-up volcanic basalt facets!)
          float eps = isNearStack ? 0.09 : 0.35;
          float h0 = mid * 0.55 + fine * 0.35 + micro * 0.25 + strata * 0.45;
          float hx = triRock(vWPos + vec3(eps, 0.0, 0.0), w, 0.145 * scMul) * 0.55 + triRock(vWPos + vec3(eps, 0.0, 0.0), w, 0.42 * scMul) * 0.35 + (isNearStack ? triRock(vWPos + vec3(eps, 0.0, 0.0), w, 3.8) * 0.25 : 0.0);
          float hy = triRock(vWPos + vec3(0.0, eps, 0.0), w, 0.145 * scMul) * 0.55 + ctFbm(vec2((vWPos.x + vWPos.z) * (0.032 * scMul), (vWPos.y + eps) * (0.24 * (isNearStack ? 2.6 : 1.0)) + macro * 1.8)) * 0.45;
          float hz = triRock(vWPos + vec3(0.0, 0.0, eps), w, 0.145 * scMul) * 0.55 + triRock(vWPos + vec3(0.0, 0.0, eps), w, 0.42 * scMul) * 0.35 + (isNearStack ? triRock(vWPos + vec3(0.0, 0.0, eps), w, 3.8) * 0.25 : 0.0);
          vec3 n = normalize(gn + vec3(h0 - hx, (h0 - hy) * 1.15, h0 - hz) * (isNearStack ? 2.65 : 1.85));

          // Rich dark volcanic basalt + warm brown tuff strata + pale mineral veins + crevice darkening
          vec3 basalt = vec3(0.056, 0.062, 0.068);
          vec3 tuff = vec3(0.185, 0.145, 0.108);
          vec3 paleGranite = vec3(0.26, 0.245, 0.218);
          vec3 rock = mix(basalt, tuff, smoothstep(0.28, 0.78, strata * 0.72 + mid * 0.38));
          rock = mix(rock, paleGranite, smoothstep(0.58, 0.86, fine * 0.6 + macro * 0.5) * 0.48);
          rock *= (0.52 + 0.74 * mid) * (0.78 + 0.38 * colFlute) * (0.82 + 0.34 * micro);

          // Lush emerald subtropical vegetation on high island cliffs + coastal lichen/salt crust on near sea-stack crowns!
          vec3 deepMoss = vec3(0.022, 0.064, 0.016);
          vec3 sunTurf = vec3(0.088, 0.168, 0.030);
          vec3 foliage = mix(deepMoss, sunTurf, clamp(fine * 0.75 + macro * 0.55 - 0.18, 0.0, 1.0));
          float ledgeMoss = smoothstep(0.22, 0.66, n.y + (macro - 0.5) * 0.55 + (mid - 0.5) * 0.30) * smoothstep(isNearStack ? 1.8 : 2.4, isNearStack ? 4.5 : 12.0, vWPos.y);
          float cliffVines = isNearStack ? 0.0 : smoothstep(0.56, 0.86, macro * 0.65 + fine * 0.45) * smoothstep(4.0, 16.0, vWPos.y) * 0.52;
          float vegMask = clamp(max(ledgeMoss, cliffVines) * (isNearStack ? 0.58 : vKind > 1.5 ? 0.94 : vKind > 0.5 ? 0.88 : 0.78), 0.0, 0.94);
          vec3 alb = mix(rock, foliage, vegMask) * vColor;

          // Subtle pale intertidal barnacle / sea-salt mineral band just above mean tide on near sea-stacks!
          if (isNearStack) {
            float barnacle = smoothstep(0.52, 0.86, micro * 0.7 + fine * 0.5) * (1.0 - smoothstep(0.0, 1.35, abs(vWPos.y - 0.55))) * smoothstep(0.15, 0.75, n.y + 0.35);
            alb = mix(alb, vec3(0.46, 0.48, 0.45), barnacle * 0.45);
          }

          // Dark wet glossy basalt splash zone (NO fake painted white fog stripe on near sea-stacks!)
          float wetBand = 1.0 - smoothstep(-0.4, isNearStack ? 1.9 : 3.4, vWPos.y);
          alb *= mix(1.0, 0.46, wetBand);
          if (!isNearStack) {
            float surfWave = 0.5 + 0.5 * sin(uTime * 1.9 + vWPos.x * 0.11 - vWPos.z * 0.09 + mid * 6.0);
            float surfLine = (1.0 - smoothstep(0.0, 1.45, abs(vWPos.y - 0.28))) * smoothstep(0.28, 0.74, fine * 0.70 + surfWave * 0.52);
            alb = mix(alb, vec3(0.86, 0.92, 0.94), surfLine * 0.80 * step(vKind, 1.5));
          }

          vec3 sunDir = ctActiveSunDir();
          vec3 sunCol = ctActiveSunCol();
          vec3 skyCol = ctActiveSkyCol();
          float ao = clamp(0.45 + 0.55 * (0.45 + 0.55 * n.y) * (0.65 + 0.45 * mid), 0.30, 1.0);
          float ndl = max(dot(n, sunDir), 0.0);
          ndl = mix(ndl, max(dot(n, sunDir) * 0.62 + 0.38, 0.0), vegMask * 0.55);
          vec3 V = normalize(uCamPos - vWPos);
          vec3 H = normalize(V + sunDir);
          float spec = pow(max(dot(n, H), 0.0), mix(32.0, 140.0, wetBand)) * mix(0.05, 0.48, wetBand) * (1.0 - vegMask * 0.75);
          vec3 lit = alb * (mix(CT_GND_COL, skyCol * 0.92, n.y * 0.5 + 0.5) * ao + sunCol * ndl * (0.76 + 0.28 * ao)) + sunCol * spec * 0.45;

          // Natural turquoise underwater depth absorption + sunlit dappled caustics on submerged volcanic reef slopes (y < 0)!
          if (vWPos.y < 0.02) {
            float subDepth = max(0.0, -vWPos.y);
            float caus = pow(0.5 + 0.5 * sin(vWPos.x * 1.45 + uTime * 1.8 + sin(vWPos.z * 1.25 - uTime * 1.4) * 1.6), 3.0) * exp(-subDepth * 0.10);
            vec3 reefBedCol = lit * vec3(0.62, 0.94, 0.96) + vec3(0.28, 0.68, 0.72) * caus * 0.55;
            vec3 deepWater = vec3(0.016, 0.17, 0.25);
            lit = mix(reefBedCol, deepWater, 1.0 - exp(-subDepth * 0.048));
          }

          float mistSc = isNearStack ? 0.55 : (vKind < 1.5 ? mix(0.62, 1.24, uCoastalTrail) : mix(0.58, 0.84, uCoastalTrail));
          vec3 outCol = applyCoastalAtmosphere(lit, vWPos, mistSc);
          if (uCamPos.y < -0.05) {
            float uwDist = length(uCamPos - vWPos);
            outCol = mix(lit, vec3(0.018, 0.21, 0.29), clamp(1.0 - exp(-uwDist * 0.022), 0.0, 0.95));
          }
          fragColor = vec4(outCol, 1.0);
        }
      `,
    }),
    sharedUniforms
  );
  disposables.push(landmarkMat);

  const bluffNoise2 = (x, z) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    let fx = x - ix, fz = z - iz;
    fx *= fx * (3 - 2 * fx);
    fz *= fz * (3 - 2 * fz);
    const h = (a, b) => {
      const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    return lerp(lerp(h(ix, iz), h(ix + 1, iz), fx), lerp(h(ix, iz + 1), h(ix + 1, iz + 1), fx), fz);
  };
  const bluffFbm = (x, z) =>
    bluffNoise2(x, z) * 0.54 +
    bluffNoise2(x * 2.13 + 7.1, z * 2.13 - 3.4) * 0.28 +
    bluffNoise2(x * 4.41 - 2.3, z * 4.41 + 5.9) * 0.18;

  function addSculptedBluff(cx, cz, rx, rz, height, profile, kind, colRGB, seed) {
    const segA = 104;
    const segR = 44;
    const pos = [];
    const col = [];
    const kindArr = [];
    const idx = [];
    for (let ir = 0; ir <= segR; ir++) {
      const fr = ir / segR;
      const skirtDrop = 1.0 - smoothstep(0.82, 1.0, fr);
      for (let ia = 0; ia <= segA; ia++) {
        const a = (ia / segA) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const crag = Math.sin(a * 4.0 + seed) * 0.12 + Math.cos(a * 9.0 - seed * 1.9) * 0.065;
        const fluted = Math.sin(a * 19.0 + seed) * 0.032 * smoothstep(0.18, 0.88, fr);
        const rawX = cx + ca * rx * fr * (1.0 + crag + fluted);
        const rawZ = cz + sa * rz * fr * (1.0 + crag + fluted);
        // True 3D fBm craggy volcanic ridges & stepped ledges (eliminates smooth geometric cone walls!)
        const nMacro = bluffFbm(rawX * 0.022 + seed, rawZ * 0.022 - seed) - 0.5;
        const nCrag = bluffFbm(rawX * 0.068 - seed, rawZ * 0.068 + seed) - 0.5;
        const nRidge = 1.0 - Math.abs(bluffFbm(rawX * 0.040 + 4.1, rawZ * 0.040 - 2.7) * 2.0 - 1.0);
        // Organic talus rock apron around waterline so cliffs meet the ocean organically!
        const radJitter = 1.0 + nMacro * 0.24 * smoothstep(0.12, 0.90, fr) + nCrag * 0.10;
        const wx = cx + ca * rx * fr * (1.0 + crag + fluted) * radJitter;
        const wz = cz + sa * rz * fr * (1.0 + crag + fluted) * radJitter;
        let wy;
        if (ir === segR) {
          wy = -28.0;
        } else {
          let hNorm = 0;
          if (profile === 'seongsan') {
            // Rugged volcanic tuff-cone sea island with stepped basalt shelves, talus apron & craggy crown!
            const cliffWall = 1.0 - smoothstep(0.46, 0.84, fr + nMacro * 0.14);
            const shoulderSlope = 1.0 - smoothstep(0.24, 0.92, fr + nMacro * 0.16);
            const asym = smoothstep(-0.35, 0.45, sa);
            const baseH = lerp(shoulderSlope, cliffWall, asym);
            const talus = smoothstep(0.55, 0.82, fr) * (1.0 - smoothstep(0.82, 0.96, fr)) * (0.14 + 0.10 * nRidge);
            const rimJags = (Math.sin(a * 5.0 + seed) * 0.06 + nRidge * 0.10) * smoothstep(0.12, 0.65, fr) * baseH;
            const steps = Math.sin(baseH * 14.0 + nCrag * 3.5) * 0.028 * baseH;
            hNorm = clamp((baseH + talus + rimJags + steps + nCrag * 0.08 * baseH) * skirtDrop, 0, 1.12);
          } else if (profile === 'island') {
            const dome = Math.cos(fr * Math.PI * 0.5);
            const ridge = dome * dome * (1.0 + 0.18 * Math.sin(a * 3.0 + seed) + nMacro * 0.28 + nCrag * 0.12);
            hNorm = clamp(ridge * skirtDrop, 0, 1.1);
          } else if (profile === 'seastack') {
            // Natural craggy volcanic reef outcrop: stepped basalt table crown + irregular cliff shoulders +
            // continuous 50° sloped submerged volcanic reef skirt descending smoothly to y = -28m (ZERO floating rocks,
            // ZERO pointy Hershey-kiss cones, ZERO flat cupcake cylinder walls!)
            const nFine = bluffFbm(rawX * 0.22 + seed * 1.3, rawZ * 0.22 - seed * 0.7) - 0.5;
            const cragRib = 1.0 - Math.abs(bluffFbm(rawX * 0.14 - seed, rawZ * 0.14 + seed) * 2.0 - 1.0);
            // Asymmetric multi-shoulder volcanic silhouette (flat wave-cut basalt bench + stepped side crag!)
            const asym = 0.74 + 0.30 * Math.cos(a * 2.0 + seed) + 0.20 * Math.sin(a * 3.0 - seed * 1.7);
            // Continuous natural reef slope: fr=0..0.42 is broad jagged rock islet above water, fr=0.42..1.0 slopes
            // steadily downward from 0m -> -28m into the ocean floor (never a shallow flat pancake or sheer vertical drop!)
            const rEff = clamp(fr / Math.max(0.55, asym) + nMacro * 0.16 + nCrag * 0.10, 0.0, 1.25);
            let rockY;
            if (rEff < 0.44) {
              // Stepped, flat-topped / multi-crested craggy basalt islet crown (NOT a pointy smooth cone!)
              const uCrown = rEff / 0.44;
              const plateau = Math.pow(1.0 - uCrown * uCrown, 0.62);
              const ledgeStep = Math.sin(uCrown * Math.PI * 3.0 + nFine * 4.0) * 0.14 * (1.0 - uCrown * 0.3);
              const splitCrest = Math.cos(a * 2.0 + seed * 2.3) * 0.22 * smoothstep(0.05, 0.32, uCrown) * (1.0 - uCrown);
              rockY = -0.35 + (plateau + ledgeStep + splitCrest + cragRib * 0.28 + nFine * 0.32) * (height + 0.35);
            } else {
              // Smooth, rugged 45..60° underwater reef slope plunging naturally from waterline down to -28m seabed!
              const uSub = clamp((rEff - 0.44) / 0.58, 0.0, 1.0);
              const subCurve = Math.pow(uSub, 1.18);
              const subLedge = Math.sin(uSub * Math.PI * 4.0 + nCrag * 5.0) * 0.85 * (1.0 - uSub);
              rockY = lerp(-0.35, -28.0, subCurve) + subLedge + cragRib * 1.4 * (1.0 - uSub);
            }
            wy = rockY;
            hNorm = -1;
          } else {
            const smoothTop = Math.cos(fr * Math.PI * 0.5);
            const broadRidge = Math.pow(smoothTop, 0.74) * (0.80 + 0.20 * Math.cos(a * 2.0 - 0.4) + nRidge * 0.16);
            const terraces = Math.sin(fr * 14.0 + nMacro * 3.5 + seed) * 0.036 * smoothTop;
            hNorm = clamp((broadRidge + terraces + nCrag * 0.09 * smoothTop) * skirtDrop, 0, 1.05);
          }
          if (hNorm >= 0) wy = lerp(-26.0, height, hNorm);
        }
        pos.push(wx, wy, wz);
        col.push(colRGB[0], colRGB[1], colRGB[2]);
        kindArr.push(kind);
      }
    }
    // Verified outward-upward (+Y) counter-clockwise winding order!
    for (let ir = 0; ir < segR; ir++) {
      for (let ia = 0; ia < segA; ia++) {
        const a = ir * (segA + 1) + ia;
        const b = a + 1;
        const c = a + segA + 1;
        const d = c + 1;
        idx.push(a, b, c, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('aKind', new THREE.Float32BufferAttribute(kindArr, 1));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, landmarkMat);
    mesh.frustumCulled = false;
    group.add(mesh);
    disposables.push(geo);
  }

  // Exact trigonometrically verified horizon landmarks (pushed well past near sailing bay, solidly grounded to -28m!):
  // A. Broad Majestic Seongsan-style Volcanic Sea-Cliff Island (exact Images 5 & 6 silhouette from Coastal Trail, gorgeous volcanic island from Boat!)
  addSculptedBluff(-515.0, 58.0, 132.0, 78.0, 76.0, 'seongsan', 0, [0.96, 0.94, 0.92], 1.7);
  // B. Low Sweeping Offshore Sunset Island directly beneath the glowing low sun on left sea horizon!
  addSculptedBluff(-375.0, 235.0, 118.0, 52.0, 24.0, 'island', 1, [0.94, 0.90, 0.88], 4.3);
  // C. Broad Rolling Terraced Volcanic Coastal Mountain Ridge cleanly WEST of the Alpine Mirror Lake (x ∈ [-410, -206] — ZERO lake overlap!)
  addSculptedBluff(-308.0, -140.0, 102.0, 74.0, 50.0, 'massif', 2, [1.0, 0.98, 0.95], 2.9);

  // D. Grounded Craggy Offshore Volcanic Sea-Stacks & Reef Outcrops off the West Coastal Trail!
  //    Each outcrop slopes continuously from stepped craggy basalt ledges above water down to y = -28m solidly into the seabed
  //    (vKind = -1 activates close-up high-frequency volcanic basalt PBR + intertidal barnacles + submerged turquoise caustics!)
  addSculptedBluff(-131.0, -83.5, 11.0, 8.0, 2.8, 'seastack', -1, [0.92, 0.93, 0.94], 2.1);
  addSculptedBluff(-150.5, -75.0, 14.5, 10.2, 4.6, 'seastack', -1, [0.90, 0.91, 0.92], 5.4);
  addSculptedBluff(-157.5, -77.5, 8.2, 6.6, 1.9, 'seastack', -1, [0.88, 0.90, 0.92], 8.9);
  addSculptedBluff(-174.5, -62.5, 16.0, 11.4, 5.2, 'seastack', -1, [0.90, 0.91, 0.92], 3.7);
  addSculptedBluff(-198.0, -40.5, 18.5, 13.0, 5.8, 'seastack', -1, [0.92, 0.93, 0.94], 7.2);

  return { group, disposables };
}

// ============================================================================
// Main Compiler: Assemble Complete AAA Volcanic Coastal Clifftop Trail!
// ============================================================================
export function compileCoastalTrail(sharedUniforms) {
  const group = new THREE.Group();
  group.name = 'VolcanicCoastalTrail';
  const disposables = [];
  const instancedSets = [];

  function addInstanced(baseGeo, mat, items) {
    if (!items.length) return;
    const geo = baseGeo.clone();
    const mesh = new THREE.InstancedMesh(geo, mat, items.length);
    const dummy = new THREE.Object3D();
    const tints = new Float32Array(items.length * 4);
    for (let i = 0; i < items.length; i++) {
      const p = items[i];
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0);
      dummy.scale.set(p.sx, p.sy, p.sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      tints[i * 4 + 0] = p.tr;
      tints[i * 4 + 1] = p.tg;
      tints[i * 4 + 2] = p.tb;
      tints[i * 4 + 3] = p.seed;
    }
    mesh.instanceMatrix.needsUpdate = true;
    geo.setAttribute('aTint', new THREE.InstancedBufferAttribute(tints, 4));
    mesh.frustumCulled = false;
    group.add(mesh);
    disposables.push(geo);
    instancedSets.push({ mesh, maxCount: items.length });
  }

  // 1. Winding Gravel-and-Earth Coastal Footpath
  const path = buildCoastalFootpath(sharedUniforms);
  group.add(path.mesh);
  disposables.push(...path.disposables);

  // 2. Hand-Stacked Black Volcanic Basalt Dry-Stone Walls (dol-dam, 3,200+ cobbles!)
  const rng = createRng(991427);
  const basaltMat = createBasaltMaterial(sharedUniforms, { isCliff: false });
  const cliffMat = createBasaltMaterial(sharedUniforms, { isCliff: true });
  disposables.push(basaltMat, cliffMat);

  const wallStones = [];
  function buildStoneWallRun(xStart, xEnd, sideSign, offsetFromPath, courses = 5) {
    const step = 0.46;
    const steps = Math.max(4, Math.floor(Math.abs(xEnd - xStart) / step));
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const x = lerp(xStart, xEnd, f);
      const tz = coastalTrailZ(x);
      const ty = coastalTrailY(x);
      const x2 = x - 1.0;
      const tx = -1.0;
      const dz = coastalTrailZ(x2) - tz;
      const len = Math.hypot(tx, dz) || 1;
      const rx = -dz / len; // +1 = North (right), -1 = South (left)
      const rz = tx / len;
      const wx = x + rx * sideSign * offsetFromPath;
      const wz = tz + rz * sideSign * offsetFromPath;
      const baseH = Math.max(ty - 0.14, okinawaHeight(wx, wz) - 0.08);
      const wallYaw = Math.atan2(dz, tx);
      const endTaper = Math.min(smoothstep(0, 0.05, f), smoothstep(0, 0.05, 1 - f));
      const nLayers = Math.max(1, Math.round((courses + (rng() < 0.30 ? 1 : 0)) * (0.45 + 0.55 * endTaper)));
      let yCur = baseH + 0.11;
      for (let c = 0; c < nLayers; c++) {
        const sc = lerp(0.54, 0.36, c / 5.0) * rng.range(0.84, 1.18);
        const shade = rng.range(0.72, 1.24);
        wallStones.push({
          x: wx + rng.range(-0.12, 0.12),
          y: yCur,
          z: wz + rng.range(-0.12, 0.12),
          rx: rng.range(-0.14, 0.14),
          ry: wallYaw + rng.range(-0.35, 0.35),
          rz: rng.range(-0.12, 0.12),
          sx: sc * rng.range(0.95, 1.38),
          sy: sc * rng.range(0.74, 1.06),
          sz: sc * rng.range(0.84, 1.18),
          tr: shade, tg: shade, tb: shade * 1.04,
          seed: rng(),
        });
        yCur += sc * 0.40;
      }
    }
  }
  // Right (North / Inland) continuous dark basalt stone wall along Orchard -> Meadow -> Cliff (drivable clearance!)
  buildStoneWallRun(-46, -158, +1, 2.46, 5);
  // Left (South / Seaward) basalt stone wall along Citrus Orchard Lane (ends at x=-85 to open Silver-Grass Meadow!)
  buildStoneWallRun(-46, -85, -1, 2.46, 5);
  // Low stone wall accent curving along seaward cliff ledge further west (Images 7 & 8!)
  buildStoneWallRun(-146, -166, -1, 2.85, 3);
  // Secondary terraced stone wall higher up the green inland hillside (Image 4 right-hillside background!)
  buildStoneWallRun(-78, -142, +1, 13.5, 3);
  // Loose volcanic trail-edge border cobbles (Images 1-8 — clear of car wheelbase!)
  for (let i = 0; i < 280; i++) {
    const x = rng.range(-46, -176);
    const side = rng() < 0.5 ? -1 : 1;
    const off = rng.range(1.75, 2.75);
    const z = coastalTrailZ(x) + side * off;
    const y = Math.max(coastalTrailY(x) - 0.12, okinawaHeight(x, z)) + 0.03;
    const sc = rng.range(0.16, 0.38);
    const sh = rng.range(0.72, 1.24);
    wallStones.push({
      x, y, z,
      rx: rng.range(-0.2, 0.2), ry: rng() * Math.PI * 2, rz: rng.range(-0.2, 0.2),
      sx: sc * 1.15, sy: sc * 0.62, sz: sc,
      tr: sh, tg: sh, tb: sh, seed: rng(),
    });
  }
  addInstanced(buildBasaltCobbleGeo(19), basaltMat, wallStones);

  // 3. Organically Embedded Volcanic Basalt Coastal Cliff Boulders & Craggy Offshore Sea-Stacks (ZERO floating/spiky cones!)
  const cliffCols = [];
  for (let i = 0; i < 165; i++) {
    const x = rng.range(-122, -184);
    const tz = coastalTrailZ(x);
    const ty = coastalTrailY(x);
    // Hug the natural coastal rock shelf & intertidal waterline embedded firmly into okinawaHeight!
    const seaDist = 3.8 + Math.pow(rng(), 0.95) * 14.5;
    const z = tz + seaDist;
    const terrainY = okinawaHeight(x, z);
    if (terrainY < 1.2 || terrainY > ty - 1.2) continue;
    const rad = rng.range(1.35, 2.75);
    const rockH = rad * rng.range(0.68, 1.05);
    const sh = rng.range(0.62, 1.02);
    cliffCols.push({
      x, y: terrainY - rockH * 0.46, z,
      rx: rng.range(-0.28, 0.28), ry: rng() * Math.PI * 2, rz: rng.range(-0.28, 0.28),
      sx: rad * rng.range(0.95, 1.38), sy: rockH, sz: rad * rng.range(0.88, 1.32),
      tr: sh, tg: sh * 0.98, tb: sh * 1.02, seed: rng(),
    });
  }
  // (Offshore volcanic sea-stacks are now sculpted solidly down to y = -26m seabed in buildCoastalLandmarks — ZERO floating blobs!)
  addInstanced(buildBasaltColumnGeo(), cliffMat, cliffCols);

  // 4. Structured Ash Growth Orchard Trees, Cliffside Ash Grove & Glowing Tangerines / Camellia Blossoms!
  const fruitMat = createFruitBlossomMaterial(sharedUniforms, { isBlossom: false });
  const blossomMat = createFruitBlossomMaterial(sharedUniforms, { isBlossom: true });
  const ashMats = createStructuredAshMaterials(sharedUniforms, {
    windStrength: new THREE.Vector3(0.58, 0.06, 0.58),
    windFrequency: 0.72,
  });
  disposables.push(fruitMat, blossomMat, ashMats.barkMat, ashMats.leafMat);

  const orchardAshTrees = [];
  const tallCoastalAshTrees = [];
  const tangerines = [];
  const camellias = [];

  function plantOrchardTree(x, z, scale, hasTangerines, hasCamellias) {
    const y = Math.max(coastalTrailY(x) - 0.25, okinawaHeight(x, z)) - 0.18;
    const shade = rng.range(0.84, 1.14);
    orchardAshTrees.push({
      x,
      y,
      z,
      height: 3.45 * scale * rng.range(0.90, 1.12),
      widthScale: rng.range(1.06, 1.24),
      rx: rng.range(-0.06, 0.06),
      ry: rng() * Math.PI * 2,
      rz: rng.range(-0.06, 0.06),
      tr: 0.64 * shade,
      tg: 0.98 * shade,
      tb: 0.48 * shade,
      seed: rng(),
    });
    if (hasTangerines) {
      const nFruit = rng.int(26, 38);
      for (let f = 0; f < nFruit; f++) {
        const a = rng() * Math.PI * 2;
        const rr = rng.range(0.35, 1.28) * scale;
        const fy = y + rng.range(1.42, 3.05) * scale;
        const sc = rng.range(0.064, 0.088);
        tangerines.push({
          x: x + Math.cos(a) * rr, y: fy, z: z + Math.sin(a) * rr,
          rx: 0, ry: rng() * Math.PI * 2, rz: 0,
          sx: sc * 1.14, sy: sc * 0.86, sz: sc * 1.14,
          tr: rng.range(0.90, 1.02), tg: rng.range(0.22, 0.34), tb: rng.range(0.010, 0.025),
          seed: rng(),
        });
      }
    }
    if (hasCamellias) {
      const nFl = rng.int(18, 28);
      for (let f = 0; f < nFl; f++) {
        const a = rng() * Math.PI * 2;
        const rr = rng.range(0.32, 1.24) * scale;
        const fy = y + rng.range(1.36, 2.95) * scale;
        const sc = rng.range(0.070, 0.100);
        camellias.push({
          x: x + Math.cos(a) * rr, y: fy, z: z + Math.sin(a) * rr,
          rx: rng.range(-0.5, 0.5), ry: rng() * Math.PI * 2, rz: rng.range(-0.5, 0.5),
          sx: sc, sy: sc * 0.68, sz: sc,
          tr: rng.range(0.82, 0.98), tg: rng.range(0.032, 0.075), tb: rng.range(0.025, 0.055),
          seed: rng(),
        });
      }
    }
  }

  // Segment 1 (x = -46 .. -86): Dense Tangerine Orchard & Camellia Structured Ash Trees lining BOTH basalt stone walls!
  for (let x = -48; x >= -86; x -= 4.2) {
    const tz = coastalTrailZ(x);
    plantOrchardTree(x + rng.range(-0.7, 0.7), tz - rng.range(3.65, 4.75), rng.range(0.92, 1.24), true, x < -66 || rng() < 0.45);
    plantOrchardTree(x + rng.range(-1.1, 1.1), tz - rng.range(7.4, 10.6), rng.range(0.95, 1.28), true, false);
    if (x >= -84) {
      plantOrchardTree(x + rng.range(-0.7, 0.7), tz + rng.range(3.65, 4.75), rng.range(0.88, 1.18), x > -76, x <= -72);
    }
  }
  // Segment 2 & 3 (x = -90 .. -162): Accent red camellia & tangerine Structured Ash trees beside right stone wall & bluff!
  for (const [tx, offN, sc, hasT, hasC] of [
    [-91, 4.0, 1.12, true, true],
    [-108, 4.6, 0.96, false, true],
    [-124, 5.2, 1.04, true, true],
    [-142, 4.8, 1.05, false, true],
    [-158, 5.2, 1.02, true, true],
  ]) {
    plantOrchardTree(tx, coastalTrailZ(tx) - offN, sc, hasT, hasC);
  }
  for (const [tx, offS, sc] of [[-162, 5.2, 0.90], [-168, 5.4, 0.86], [-174, 5.0, 0.82]]) {
    plantOrchardTree(tx, coastalTrailZ(tx) + offS, sc, true, false);
  }

  // 5. Iconic Windswept Hero Structured Ash Tree on the Cliff Bend + Tall Coastal Ridge Ash Grove!
  {
    const hpX = -167.0;
    const hpZ = coastalTrailZ(hpX) - 3.9;
    tallCoastalAshTrees.push({
      x: hpX,
      y: Math.max(coastalTrailY(hpX) - 0.1, okinawaHeight(hpX, hpZ)) - 0.25,
      z: hpZ,
      height: 8.8,
      widthScale: 1.12,
      rx: -0.06,
      ry: 0.25,
      rz: 0.11,
      tr: 0.78,
      tg: 1.02,
      tb: 0.56,
      seed: 0.31,
    });
    for (let i = 0; i < 16; i++) {
      const gx = rng.range(-54.0, -162.0);
      const gz = coastalTrailZ(gx) - rng.range(11.5, 22.0);
      const gh = okinawaHeight(gx, gz);
      if (gh < 5.0) continue;
      const sh = rng.range(0.82, 1.12);
      tallCoastalAshTrees.push({
        x: gx,
        y: gh - 0.45,
        z: gz,
        height: rng.range(8.5, 13.8),
        widthScale: rng.range(0.95, 1.18),
        rx: (rng() - 0.5) * 0.05,
        ry: rng() * Math.PI * 2,
        rz: (rng() - 0.5) * 0.05,
        tr: 0.74 * sh,
        tg: 0.98 * sh,
        tb: 0.54 * sh,
        seed: rng(),
      });
    }
  }

  const orchardAshForest = addInstancedAshForest({
    group,
    disposables,
    materials: ashMats,
    records: orchardAshTrees,
    preset: ashCompactOrchard,
    variantCount: 3,
  });
  const tallCoastalAshForest = addInstancedAshForest({
    group,
    disposables,
    materials: ashMats,
    records: tallCoastalAshTrees,
    preset: ashMedium,
    variantCount: 3,
  });

  const tangerineGeo = new THREE.IcosahedronGeometry(1.0, 1);
  addInstanced(tangerineGeo, fruitMat, tangerines);
  const camelliaGeo = new THREE.DodecahedronGeometry(1.0, 1);
  addInstanced(camelliaGeo, blossomMat, camellias);

  // 6. GPU-Computed Grass Carpet (65,536 Terrain-Conforming 14-Segment Bezier Blades) + Silky Silver-Gold Miscanthus Plumes & Wildflowers!
  const miscMat = createMiscanthusMaterial(sharedUniforms);
  disposables.push(miscMat);
  const plumeItems = [];
  const daisyItems = [];
  const coastalGrassGrid = 256;
  const maxCoastalGrass = coastalGrassGrid * coastalGrassGrid; // 65,536 blades!
  const coastalGrassPlaces = [];

  const sampleTrailNormal = (x, z) => {
    const eps = 0.75;
    const sx = (okinawaHeight(x + eps, z) - okinawaHeight(x - eps, z)) / (2.0 * eps);
    const sz = (okinawaHeight(x, z + eps) - okinawaHeight(x, z - eps)) / (2.0 * eps);
    const inv = 1.0 / Math.hypot(sx, 1.0, sz);
    return { nx: -sx * inv, ny: inv, nz: -sz * inv };
  };

  for (let i = 0; i < 120000 && coastalGrassPlaces.length < maxCoastalGrass; i++) {
    const x = rng.range(-45.0, -178.0);
    const tz = coastalTrailZ(x);
    const inOrchard = 1.0 - smoothstep(-82.0, -90.0, x);
    const inMeadow = smoothstep(-82.0, -92.0, x) * (1.0 - smoothstep(-126.0, -138.0, x));
    const inCliff = smoothstep(-126.0, -138.0, x);

    const seaSide = rng() < lerp(0.42, 0.66, inMeadow);
    const minOff = 1.68;
    const maxOff = seaSide ? lerp(12.0, 2.55, inCliff) : 18.5;
    const off = minOff + Math.pow(rng(), 1.24) * (maxOff - minOff);
    const z = tz + (seaSide ? off : -off);
    const h = okinawaHeight(x, z);
    if (h < 3.4) continue;
    const n = sampleTrailNormal(x, z);
    if (n.ny < 0.56) continue;

    // Height & color modulation per biome segment:
    //  - Orchard: crisp low dark-emerald border grass below basalt walls
    //  - Meadow: sweeping sunlit olive-gold waist-high blades beneath silver-gold miscanthus plumes
    //  - Sea-Cliff: low windswept cliff grass keeping basalt cliffs & ocean horizon wide open
    const segScale = inOrchard * 0.62 + inMeadow * 1.15 + inCliff * (seaSide ? 0.46 : 0.66);
    const sc = rng.range(0.75, 1.24) * segScale;
    const goldTint = clamp(inMeadow * 0.58 + inCliff * 0.34 + rng() * 0.25, 0.0, 1.0);

    coastalGrassPlaces.push({
      x,
      y: h - 0.03,
      z,
      nx: n.nx,
      ny: n.ny,
      nz: n.nz,
      scale: sc,
      tint: goldTint,
    });

    // Keep delicate backlit silver-gold miscanthus plumes & tiny white wildflowers dancing over the GPU grass meadow
    if (plumeItems.length < 1550 && inOrchard < 0.45 && rng() < (inMeadow > 0.35 ? 0.032 : 0.015)) {
      const psc = rng.range(0.78, 1.16) * (inMeadow * 1.08 + inCliff * (seaSide ? 0.52 : 0.68));
      plumeItems.push({
        x, y: h - 0.06, z,
        rx: 0, ry: rng() * Math.PI * 2, rz: 0,
        sx: psc, sy: psc * rng.range(0.84, 1.16), sz: psc,
        tr: rng.range(0.86, 1.14), tg: rng.range(0.88, 1.12), tb: rng.range(0.82, 1.08),
        seed: rng(),
      });
    }
    if (daisyItems.length < 480 && off < 5.0 && rng() < 0.012) {
      const ds = rng.range(0.036, 0.058);
      daisyItems.push({
        x: x + rng.range(-0.24, 0.24), y: h + rng.range(0.14, 0.34), z: z + rng.range(-0.24, 0.24),
        rx: rng.range(-0.4, 0.4), ry: rng() * Math.PI * 2, rz: rng.range(-0.4, 0.4),
        sx: ds, sy: ds * 0.42, sz: ds,
        tr: 1.0, tg: 0.98, tb: 0.94, seed: rng(),
      });
    }
  }

  const coastalGpuGrass = createWorldGpuGrassField({
    gridSize: coastalGrassGrid,
    placements: coastalGrassPlaces,
    sharedUniforms,
    bladeHeightMin: 0.34,
    bladeHeightMax: 0.82,
    bladeWidthMin: 0.016,
    bladeWidthMax: 0.044,
    bendAmountMin: 0.24,
    bendAmountMax: 0.64,
    clumpSize: 1.25,
    clumpRadius: 2.35,
    windDir: new THREE.Vector2(0.60, -0.80), // Exact inland sea-breeze direction!
    windScale: 0.16,
    windSpeed: 0.72,
    windStrength: 0.48,
    swayStrength: 0.14,
    baseColor: '#0c1d07',
    tipColor: '#488c2b',
    altTipColor: '#b59b44',
    groundColor: '#1b2b0f',
    lodRange: [12, 36],
    cullParams: [48, 130, 1.85],
    windDistanceRange: [38, 125],
    maxActiveDistance: 240,
    minWaterY: -0.5,
  });
  group.add(coastalGpuGrass.object);

  addInstanced(buildMiscanthusTuftGeo({ withPlume: true }), miscMat, plumeItems);
  const daisyGeo = new THREE.OctahedronGeometry(1.0, 0);
  addInstanced(daisyGeo, blossomMat, daisyItems);

  // 7. Horizon Landmarks: Sheer Seongsan Headland, Offshore Sunset Island & Broad Stratified Coastal Mountain!
  const landmarks = buildCoastalLandmarks(sharedUniforms);
  group.add(landmarks.group);
  disposables.push(...landmarks.disposables);

  // ============================================================================
  // Curated 1:1 Scenic Vista Presets (matching Images 1-8 sequentially!)
  // ============================================================================
  const VISTAS = [
    {
      id: 'orchard',
      label: '橘園石牆',
      // Segment 1 (Images 1 & 3): Walking between dark porous basalt walls & glossy tangerine/camellia orchard!
      pos: [-58.0, coastalTrailY(-58.0) + 1.62, coastalTrailZ(-58.0)],
      look: [-86.0, coastalTrailY(-86.0) + 1.68, coastalTrailZ(-86.0) + 0.5],
    },
    {
      id: 'meadow',
      label: '金色芒草',
      // Segment 2 (Images 2 & 4): Glowing backlit silver-gold miscanthus hill on left + basalt wall & camellias on right!
      pos: [-94.0, coastalTrailY(-94.0) + 1.78, coastalTrailZ(-94.0) - 0.15],
      look: [-126.0, coastalTrailY(-126.0) + 1.55, coastalTrailZ(-126.0) + 9.5],
    },
    {
      id: 'cliff',
      label: '玄武岩海崖',
      // Segment 3 (Images 5, 6, 7, 8): Standing right on the precipitous hexagonal basalt cliff edge
      // looking SW across the shimmering golden sunset sea, white surging surf, windswept pine & Seongsan headland!
      pos: [-144.0, coastalTrailY(-144.0) + 2.05, coastalTrailZ(-144.0) + 0.35],
      look: [-198.0, 5.2, -62.0],
    },
  ];

  function setQuality(tier = 'auto') {
    const mult = tier === 'tv' ? 0.35 : tier === 'low' ? 0.55 : tier === 'mid' ? 0.80 : 1.0;
    for (const s of instancedSets) {
      s.mesh.count = Math.max(24, Math.floor(s.maxCount * mult));
    }
    orchardAshForest.setQuality(tier);
    tallCoastalAshForest.setQuality(tier);
    coastalGpuGrass.setQuality(tier);
  }

  function dispose() {
    coastalGpuGrass.dispose();
    for (const d of disposables) d.dispose();
  }

  return { group, VISTAS, setQuality, dispose };
}
