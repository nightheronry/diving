import * as THREE from 'three';
import {
  ALPINE_LAKE_Y,
  creekCenterX,
  creekHalfWidth,
  eastCoastRoadPos,
  EXPEDITION_PIER_BOUNDS,
  forestRoadX,
  forestRoadY,
  inflowCenterX,
  inflowHalfWidth,
  inflowSurfaceY,
  isInsideAlpineVillage,
  isInsidePiscineFootprint,
  isOnCarriageRoad,
  okinawaHeight,
  rapidsCenterX,
  rapidsHalfWidth,
  riverWaterBounds,
  southTurnRoadPos,
  WEST_TUNNEL_PORTAL,
  westPassRoadPos,
} from './okinawa-creek.js';
import { sampleTunnelBore } from './island-circuit.js';
import { isInsideRiverMouthBeach } from './river-mouth-beach-core.js';
import { createWorldGpuGrassField } from './gpu-computed-grass.js';
import {
  addInstancedAshForest,
  ashFarCanopy,
  ashMedium,
  ashMidForest,
  createStructuredAshMaterials,
} from './structured-ash-tree.js';

// ============================================================================
// Direct 1:1 WebGL2 Port of ammosu/forest-drive-bench (gpt-6.3-astra-persistent)
//  - src/route.hpp        -> azimuth=-28.2°, altitude=+5.7° golden sunset + lakeside S-curve
//  - src/terrain.cpp      -> exact 39-summit ridges[] & branching Spine glacier mountain range
//  - shaders/air.glsl     -> exact sunlightE/skylightE + aerial() golden-amber valley mist
//  - shaders/land.glsl    -> exact mountains() snow couloirs & alpenglow + hills() pine foothills
//  - shaders/road.glsl    -> exact damp asphalt, Voronoi tar cracks, double-yellow & GGX sun sheen
//  - shaders/forest.glsl  -> exact Ponderosa pine, white lenticel birch, backlit foliage
//  - src/shorepine.cpp    -> iconic lone wind-sculpted lakeside shore pine on promontory
//  - src/geology.cpp      -> 19-plane cleaved stratified granite cliff outcrops
//  - src/roadworks.cpp    -> wooden reflector delineator posts, cedar-steel guardrails, curve sign
//  - Plus AAA unified river/lake landmarks: Timber Expedition Pier & Boathouse, Arched Steel Bridge
// ============================================================================

const DEG = Math.PI / 180;
export const FD_SUN_DIR_VEC = new THREE.Vector3(
  -Math.sin(28.2 * DEG) * Math.cos(5.7 * DEG),
  Math.sin(5.7 * DEG),
  -Math.cos(28.2 * DEG) * Math.cos(5.7 * DEG)
).normalize();

const BRIDGE_Z = -450.0;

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
function bell(x, c, w) {
  const d = (x - c) / w;
  return Math.exp(-(d * d));
}
function createRng(seed = 812052) {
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

// ============================================================================
// Exact air.glsl Lighting, Voronoi cellCrack() & Golden-Hour Valley Mist
// ============================================================================
const FOREST_COMMON_GLSL = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uAirSunDir;
  uniform float uStorm;
  uniform float uForestDrive;
  uniform float uLightning;
  uniform float uWaveHeight;
  uniform float uTunnelDark;
  uniform vec3 uCarHeadlightPos;
  uniform vec3 uCarHeadlightDir;
  uniform float uCarHeadlightOn;

  // Exact route.hpp azimuth=-28.2 deg, altitude=+5.7 deg + air.glsl sunlightE / skylightE!
  const vec3 FD_SUN_DIR = vec3(-0.4702, 0.0993, -0.8769);
  const vec3 FD_SUN_COL = vec3(4.65, 2.24, 0.84);
  const vec3 FD_SKY_COL = vec3(0.32, 0.42, 0.58);
  const vec3 FD_EARTH_COL = vec3(0.085, 0.068, 0.052);

  float ss(float a, float b, float x) {
    float t = clamp((x - a) / (b - a), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  // Dual automotive warm-halogen headlight cone (automatically activates inside 420m tunnel or via L key!)
  vec3 evalCarHeadlights(vec3 wPos, vec3 n, vec3 V, vec3 albedo, float rough) {
    if (uCarHeadlightOn < 0.01) return vec3(0.0);
    vec3 toP = wPos - uCarHeadlightPos;
    float d = length(toP);
    if (d < 0.25 || d > 95.0) return vec3(0.0);
    vec3 dir = toP / d;
    vec3 fwd = normalize(uCarHeadlightDir);
    float cosA = dot(dir, fwd);
    float wideCone = ss(0.74, 0.96, cosA);
    float coreCone = ss(0.92, 0.996, cosA);
    float cone = wideCone * 0.62 + coreCone * 0.95;
    if (cone < 0.002) return vec3(0.0);
    float atten = 1.0 / (1.0 + 0.018 * d + 0.0019 * d * d);
    float ndl = max(dot(n, -dir), 0.12);
    vec3 H = normalize(V - dir);
    float spec = pow(max(dot(n, H), 0.0), mix(96.0, 14.0, rough)) * (0.25 + 0.75 * (1.0 - rough));
    vec3 beamCol = vec3(2.45, 2.15, 1.58) * uCarHeadlightOn * cone * atten;
    return beamCol * (albedo * ndl * 1.15 + vec3(0.32, 0.28, 0.22) * spec);
  }

  float fdHash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 fdHash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float fdNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(fdHash21(i), fdHash21(i + vec2(1.0, 0.0)), u.x),
      mix(fdHash21(i + vec2(0.0, 1.0)), fdHash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fdFbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * fdNoise(p);
      p = rot * p * 2.03 + vec2(17.1, 9.3);
      a *= 0.52;
    }
    return v;
  }

  float cellCrack(vec2 p) {
    vec2 ij = floor(p);
    vec2 f = fract(p);
    float a = 8.0;
    float b = 8.0;
    for (int x = -1; x <= 1; x++) {
      for (int y = -1; y <= 1; y++) {
        vec2 u = vec2(float(x), float(y));
        vec2 delta = u + 0.18 + 0.64 * fdHash22(ij + u) - f;
        float d = dot(delta, delta);
        b = min(b, max(a, d));
        a = min(a, d);
      }
    }
    return sqrt(b) - sqrt(a);
  }

  // Exact air.glsl aerial() golden-amber sunset valley mist <-> tropical haze <-> Storm Passage mist!
  vec3 applyForestMist(vec3 col, vec3 wPos) {
    vec3 toP = wPos - uCamPos;
    float dist = length(toP);
    vec3 rd = toP / max(dist, 1e-4);

    // Exact air.glsl golden sunset aerial scattering (keeps foreground crisp & dark, glows warm honey-gold in far valley!)
    float u = max(0.0, dot(rd, FD_SUN_DIR));
    float a = length(rd - FD_SUN_DIR);
    float lowLayer = exp(-max(0.0, wPos.y - 1.0) * 0.036);
    float am = max(0.0, dist - 22.0) * (0.30 + 1.15 * lowLayer);
    vec3 tr = exp(-vec3(0.00058, 0.00068, 0.00086) * max(0.0, dist - 14.0) - vec3(0.00105, 0.00094, 0.00086) * am);
    vec3 fdAmb = vec3(0.14, 0.22, 0.38) * (0.67 + 0.32 * u * u);
    vec3 fdMist = vec3(0.82, 0.44, 0.14) * (0.34 + 0.88 * pow(u, 5.5) + 1.95 * exp(-a * 5.8));
    vec3 sunsetCol = col * tr + fdAmb * (1.0 - tr) * 0.48 + fdMist * (1.0 - exp(-0.00125 * am));

    // Coastal tropical daylight mist (when viewed from far south bay uForestDrive -> 0)
    vec3 tropHorizon = vec3(0.42, 0.66, 0.84);
    float tropH = clamp(1.0 - exp(-max(0.0, dist - 22.0) * 0.0011), 0.0, 0.88);
    vec3 tropCol = mix(col, tropHorizon, tropH);
    vec3 calmCol = mix(tropCol, sunsetCol, uForestDrive);

    // Storm Passage midnight storm mist
    vec3 stormMistCol = vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning;
    float stormH = 1.0 - exp(-max(0.0, dist - 14.0) * (0.0042 + 0.0018 * uStorm));
    vec3 stormCol = mix(col * (0.24 + uLightning * 0.45), stormMistCol, clamp(stormH, 0.0, 0.95));
    vec3 outCol = mix(calmCol, stormCol, uStorm);

    // Underwater attenuation if diver inspects dock pilings below water
    float uw = 1.0 - ss(-0.25, 0.15, wPos.y);
    float camUw = 1.0 - ss(-0.15, 0.15, uCamPos.y);
    if (uw > 0.01 && camUw > 0.01) {
      vec3 uwCol = mix(vec3(0.03, 0.34, 0.46), vec3(0.008, 0.05, 0.08), uStorm);
      outCol = mix(outCol, uwCol, clamp(1.0 - exp(-dist * 0.025), 0.0, 0.92) * uw * camUw);
    }
    return outCol;
  }
`;

// ============================================================================
// Geometry Accumulator Helpers
// ============================================================================
function createMeshAccumulator() {
  const pos = [];
  const norm = [];
  const uv = [];
  const col = [];
  const meta = []; // x=matId (0=bark, 1=birch, 2=needle, 3=leaf, 4=wood, 5=iron, 6=stone, 7=marker, 8=sign, 9=emissive), y=ao
  const idx = [];

  function pushVert(x, y, z, nx, ny, nz, u, v, r, g, b, matId, ao) {
    const id = pos.length / 3;
    pos.push(x, y, z);
    norm.push(nx, ny, nz);
    uv.push(u, v);
    col.push(r, g, b);
    meta.push(matId, ao);
    return id;
  }

  function addTube(points, radii, sides, rgb, matId, aoStart = 0.55, aoEnd = 0.96, uvScale = 1.0) {
    const rings = [];
    let accLen = 0;
    const upRef = new THREE.Vector3(0, 1, 0);
    const altRef = new THREE.Vector3(1, 0, 0);
    const tVec = new THREE.Vector3();
    const uVec = new THREE.Vector3();
    const vVec = new THREE.Vector3();

    for (let j = 0; j < points.length; j++) {
      const p = points[j];
      if (j > 0) accLen += p.distanceTo(points[j - 1]);
      if (j === 0) tVec.subVectors(points[1], points[0]).normalize();
      else if (j === points.length - 1) tVec.subVectors(points[j], points[j - 1]).normalize();
      else tVec.subVectors(points[j + 1], points[j - 1]).normalize();
      if (tVec.lengthSq() < 1e-6) tVec.set(0, 1, 0);
      const ref = Math.abs(tVec.dot(upRef)) > 0.92 ? altRef : upRef;
      uVec.crossVectors(tVec, ref).normalize();
      vVec.crossVectors(tVec, uVec).normalize();

      const frac = j / Math.max(1, points.length - 1);
      const rad = radii[j];
      const ao = lerp(aoStart, aoEnd, frac);
      const ring = [];
      for (let i = 0; i <= sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const nx = uVec.x * ca + vVec.x * sa;
        const ny = uVec.y * ca + vVec.y * sa;
        const nz = uVec.z * ca + vVec.z * sa;
        ring.push(
          pushVert(
            p.x + nx * rad, p.y + ny * rad, p.z + nz * rad,
            nx, ny, nz,
            (i / sides) * rad * 6.28 * uvScale, accLen * uvScale,
            rgb[0], rgb[1], rgb[2], matId, ao
          )
        );
      }
      rings.push(ring);
    }
    for (let j = 0; j < rings.length - 1; j++) {
      const r0 = rings[j];
      const r1 = rings[j + 1];
      for (let i = 0; i < sides; i++) {
        idx.push(r0[i], r0[i + 1], r1[i + 1], r0[i], r1[i + 1], r1[i]);
      }
    }
  }

  function addBox(cx, cy, cz, sx, sy, sz, rotY, rotX, rotZ, rgb, matId, ao = 0.88) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(cx, cy, cz),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rotX, rotY, rotZ, 'YXZ')),
      new THREE.Vector3(1, 1, 1)
    );
    g.applyMatrix4(m);
    const pA = g.getAttribute('position');
    const nA = g.getAttribute('normal');
    const uA = g.getAttribute('uv');
    const base = pos.length / 3;
    for (let i = 0; i < pA.count; i++) {
      pushVert(
        pA.getX(i), pA.getY(i), pA.getZ(i),
        nA.getX(i), nA.getY(i), nA.getZ(i),
        uA.getX(i) * Math.max(sx, sz), uA.getY(i) * Math.max(sy, sz),
        rgb[0], rgb[1], rgb[2], matId, ao
      );
    }
    const gi = g.getIndex();
    for (let i = 0; i < gi.count; i++) idx.push(base + gi.getX(i));
    g.dispose();
  }

  function addBeam(ax, ay, az, bx, by, bz, w, h, rgb, matId, ao = 0.88) {
    const a = new THREE.Vector3(ax, ay, az);
    const b = new THREE.Vector3(bx, by, bz);
    const d = new THREE.Vector3().subVectors(b, a);
    const len = d.length();
    if (len < 1e-4) return;
    const z = d.clone().divideScalar(len);
    const upRef = Math.abs(z.y) > 0.94 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const x = new THREE.Vector3().crossVectors(upRef, z).normalize();
    const y = new THREE.Vector3().crossVectors(z, x).normalize();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const g = new THREE.BoxGeometry(w, h, len);
    g.applyMatrix4(new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1)));
    const pA = g.getAttribute('position');
    const nA = g.getAttribute('normal');
    const uA = g.getAttribute('uv');
    const base = pos.length / 3;
    for (let i = 0; i < pA.count; i++) {
      pushVert(
        pA.getX(i), pA.getY(i), pA.getZ(i),
        nA.getX(i), nA.getY(i), nA.getZ(i),
        uA.getX(i) * Math.max(w, h) * 2.0, uA.getY(i) * len * 0.5,
        rgb[0], rgb[1], rgb[2], matId, ao
      );
    }
    const gi = g.getIndex();
    for (let i = 0; i < gi.count; i++) idx.push(base + gi.getX(i));
    g.dispose();
  }

  function addQuad(p0, p1, p2, p3, n, u0, v0, u1, v1, rgb, matId, ao = 0.85, flip = false) {
    const k = pushVert(p0.x, p0.y, p0.z, n.x, n.y, n.z, u0, v0, rgb[0], rgb[1], rgb[2], matId, ao);
    pushVert(p1.x, p1.y, p1.z, n.x, n.y, n.z, u1, v0, rgb[0], rgb[1], rgb[2], matId, ao);
    pushVert(p2.x, p2.y, p2.z, n.x, n.y, n.z, u1, v1, rgb[0], rgb[1], rgb[2], matId, ao);
    pushVert(p3.x, p3.y, p3.z, n.x, n.y, n.z, u0, v1, rgb[0], rgb[1], rgb[2], matId, ao);
    if (flip) idx.push(k, k + 2, k + 1, k, k + 3, k + 2);
    else idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }

  function addTri(p0, p1, p2, n, uv0, uv1, uv2, rgb, matId, ao = 0.85) {
    const k = pushVert(p0.x, p0.y, p0.z, n.x, n.y, n.z, uv0[0], uv0[1], rgb[0], rgb[1], rgb[2], matId, ao);
    pushVert(p1.x, p1.y, p1.z, n.x, n.y, n.z, uv1[0], uv1[1], rgb[0], rgb[1], rgb[2], matId, ao);
    pushVert(p2.x, p2.y, p2.z, n.x, n.y, n.z, uv2[0], uv2[1], rgb[0], rgb[1], rgb[2], matId, ao);
    idx.push(k, k + 1, k + 2);
  }

  function build() {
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

  return { pushVert, addTube, addBox, addBeam, addQuad, addTri, build };
}

// ============================================================================
// 1. Exact Photorealistic Botany (pine.cpp, shorepine.cpp, broadleaf.cpp, understory.cpp)
// ============================================================================
function buildPineArchetype(seed = 101, isFir = false, isShoreHero = false) {
  const rng = createRng(seed);
  const acc = createMeshAccumulator();
  // Exact pine.cpp / shorepine.cpp proportions: tall slender open-crowned Ponderosa Pines!
  const H = isShoreHero ? 19.6 : isFir ? 18.2 : 24.5;
  const R = H * (isShoreHero ? 0.0185 : isFir ? 0.0145 : 0.0165);
  const start = isShoreHero ? 0.36 : isFir ? 0.18 : 0.34;
  // Photorealistic dark forest conifer colors (shorepine.cpp line 23: V(.054,.093,.06) .. V(.106,.142,.061)!)
  const barkCol = isFir ? [0.115, 0.072, 0.044] : [0.175, 0.105, 0.056];
  const greenBase = isFir ? [0.042, 0.078, 0.046] : [0.062, 0.094, 0.046];

  const windX = isShoreHero ? -1.45 : (rng() - 0.5) * H * 0.045;
  const windZ = isShoreHero ? 0.55 : (rng() - 0.5) * H * 0.045;
  const spineAt = (t) =>
    new THREE.Vector3(
      windX * (1.25 * t - 0.45 * t * t) + Math.sin(t * 5.2 + seed) * R * 1.1,
      t * H,
      windZ * (1.25 * t - 0.45 * t * t) + Math.cos(t * 4.4 + seed) * R * 1.1
    );

  const pts = [];
  const rads = [];
  for (let i = 0; i <= 14; i++) {
    const t = i === 0 ? -1.1 / H : Math.pow((i - 1) / 13, 1.25);
    pts.push(spineAt(t));
    rads.push(R * (Math.pow(Math.max(0.01, 1 - t), 0.74) + 0.52 * Math.exp(-Math.max(0, t * H) * 2.1)));
  }
  acc.addTube(pts, rads, 8, barkCol, 0, 0.44, 0.94, 0.65);

  const whorls = isShoreHero ? 12 : isFir ? 15 : 13;
  const nVec = new THREE.Vector3();
  const sideVec = new THREE.Vector3();
  const upVec = new THREE.Vector3();

  for (let w = 0; w < whorls; w++) {
    const f = w / (whorls - 1);
    const t = lerp(start, 0.97, Math.pow(f, 0.90));
    const origin = spineAt(t);
    const crownProfile = Math.sin(Math.pow(1.0 - f, 0.72) * Math.PI * 0.86) * (1.0 - f * 0.52) + 0.16 * (1.0 - f);
    const reach = H * (isShoreHero ? 0.23 : isFir ? 0.17 : 0.195) * crownProfile * rng.range(0.82, 1.20);
    const branches = isShoreHero ? rng.int(4, 6) : w > whorls - 3 ? 4 : rng.int(4, 6);
    const baseAng = w * 2.39996 + rng() * 0.7;

    for (let b = 0; b < branches; b++) {
      const ang = baseAng + (b / branches) * Math.PI * 2 + (rng() - 0.5) * 0.4;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const droop = isFir ? -0.20 * (1 - f) + 0.16 * f : -0.09 * (1 - f) + 0.28 * f;
      const bLen = reach * rng.range(0.75, 1.18);
      const mid = new THREE.Vector3(origin.x + ca * bLen * 0.55, origin.y + bLen * (droop - 0.08), origin.z + sa * bLen * 0.55);
      const tip = new THREE.Vector3(origin.x + ca * bLen, origin.y + bLen * (droop + 0.10), origin.z + sa * bLen);
      const bRad = Math.max(0.024, R * 0.28 * (1.0 - f * 0.65));
      acc.addTube([origin, mid, tip], [bRad, bRad * 0.56, bRad * 0.16], 4, barkCol, 0, 0.58, 0.90, 1.0);

      // Open windswept layered needle clusters concentrated toward bough tips (just like cover.jpg!)
      const pads = f > 0.75 ? 3 : 4;
      for (let p = 0; p < pads; p++) {
        const pf = 0.38 + (p / Math.max(1, pads - 1)) * 0.68;
        const center = new THREE.Vector3().lerpVectors(origin, tip, pf);
        const padW = (0.68 + (1.0 - f) * 0.82) * (0.65 + 0.52 * (1.0 - Math.abs(pf - 0.72))) * rng.range(0.84, 1.2);
        const padL = padW * 1.25;
        const shade = rng.range(0.72, 1.22);
        const gc = [greenBase[0] * shade, greenBase[1] * shade, greenBase[2] * shade];
        const ao = clamp(0.38 + 0.62 * pf * (0.45 + 0.55 * f), 0.34, 1.0);

        for (let c = 0; c < 2; c++) {
          const rot = ang + (c === 0 ? 0.35 : -0.35) + (rng() - 0.5) * 0.3;
          const pitch = (c === 0 ? 0.22 : -0.25) + (rng() - 0.5) * 0.15;
          const rx = Math.cos(rot);
          const rz = Math.sin(rot);
          sideVec.set(-rz, 0, rx);
          upVec.set(rx * Math.sin(pitch), Math.cos(pitch), rz * Math.sin(pitch)).normalize();
          nVec.set(rx * 0.35, 0.88, rz * 0.35).normalize();

          const p0 = center.clone().addScaledVector(sideVec, -padW * 0.5).addScaledVector(new THREE.Vector3(rx, 0.1, rz), -padL * 0.22);
          const p1 = center.clone().addScaledVector(sideVec, padW * 0.5).addScaledVector(new THREE.Vector3(rx, 0.1, rz), -padL * 0.22);
          const p2 = center.clone().addScaledVector(sideVec, padW * 0.35).addScaledVector(new THREE.Vector3(rx, 0.2, rz), padL * 0.78).addScaledVector(upVec, padW * 0.22);
          const p3 = center.clone().addScaledVector(sideVec, -padW * 0.35).addScaledVector(new THREE.Vector3(rx, 0.2, rz), padL * 0.78).addScaledVector(upVec, padW * 0.22);
          acc.addQuad(p0, p1, p2, p3, nVec, 0, 0, 1, 1, gc, 2, ao);
        }
      }
    }
  }

  const top = spineAt(1.0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    acc.addTri(
      new THREE.Vector3(top.x - dz * 0.75, top.y - 1.3, top.z + dx * 0.75),
      new THREE.Vector3(top.x + dz * 0.75, top.y - 1.3, top.z - dx * 0.75),
      new THREE.Vector3(top.x, top.y + 1.4, top.z),
      new THREE.Vector3(dx * 0.4, 0.9, dz * 0.4).normalize(),
      [0, 0], [1, 0], [0.5, 1], greenBase, 2, 0.96
    );
  }
  return acc.build();
}

// Restrained photorealistic White-Barked Golden Birch / Autumn Aspen (broadleaf.cpp — NO neon orange balloons!)
function buildBroadleafArchetype(seed = 202, isBirch = true) {
  const rng = createRng(seed);
  const acc = createMeshAccumulator();
  const H = isBirch ? 13.8 : 9.8;
  const R = H * (isBirch ? 0.0115 : 0.018);
  const barkMat = isBirch ? 1 : 0;
  const barkCol = isBirch ? [0.64, 0.60, 0.54] : [0.13, 0.095, 0.068];
  // Natural deep ochre-amber & dark autumn olive-gold (matches right-hand birch/aspen in cover.jpg!)
  const leafColA = isBirch ? [0.32, 0.22, 0.028] : [0.28, 0.055, 0.016];
  const leafColB = isBirch ? [0.44, 0.26, 0.032] : [0.38, 0.14, 0.022];

  const leanX = (rng() - 0.5) * H * 0.12;
  const leanZ = (rng() - 0.5) * H * 0.12;
  const trunkAt = (t) =>
    new THREE.Vector3(
      leanX * t + Math.sin(t * 5.2 + seed) * 0.24,
      t * H,
      leanZ * t + Math.cos(t * 4.4 + seed) * 0.24
    );

  const pts = [];
  const rads = [];
  for (let i = 0; i <= 10; i++) {
    const t = i === 0 ? -0.8 / H : (i - 1) / 9;
    pts.push(trunkAt(t));
    rads.push(R * Math.pow(Math.max(0.02, 1 - t), 0.85) * (1 + 0.42 * Math.exp(-Math.max(0, t * H) * 3.5)));
  }
  acc.addTube(pts, rads, 7, barkCol, barkMat, 0.48, 0.92, 0.85);

  const nLimbs = isBirch ? 9 : 8;
  const nVec = new THREE.Vector3();
  for (let l = 0; l < nLimbs; l++) {
    const f = l / (nLimbs - 1);
    const t = lerp(0.36, 0.95, f);
    const orig = trunkAt(t);
    const ang = l * 2.39996 + rng() * 0.6;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const spread = (isBirch ? 2.2 : 3.2) * (1.0 - f * 0.44) * rng.range(0.75, 1.18);
    const rise = spread * rng.range(0.55, 1.05);
    const mid = new THREE.Vector3(orig.x + ca * spread * 0.55, orig.y + rise * 0.58, orig.z + sa * spread * 0.55);
    const tip = new THREE.Vector3(orig.x + ca * spread, orig.y + rise, orig.z + sa * spread);
    const br = Math.max(0.018, R * 0.42 * (1 - f * 0.5));
    acc.addTube([orig, mid, tip], [br, br * 0.55, br * 0.16], 4, barkCol, barkMat, 0.62, 0.92, 1.0);

    const puffs = 4;
    for (let k = 0; k < puffs; k++) {
      const pf = 0.36 + (k / (puffs - 1)) * 0.70;
      const c = new THREE.Vector3().lerpVectors(orig, tip, pf);
      c.x += (rng() - 0.5) * 0.95;
      c.y += (rng() - 0.35) * 0.82;
      c.z += (rng() - 0.5) * 0.95;
      const rad = (isBirch ? 0.95 : 1.18) * rng.range(0.72, 1.2);
      const blend = rng();
      const tint = rng.range(0.76, 1.14);
      const lc = [
        lerp(leafColA[0], leafColB[0], blend) * tint,
        lerp(leafColA[1], leafColB[1], blend) * tint,
        lerp(leafColA[2], leafColB[2], blend) * tint,
      ];
      const ao = clamp(0.45 + 0.55 * (0.4 + 0.6 * f) * pf, 0.38, 1.0);
      for (let q = 0; q < 3; q++) {
        const ya = (q / 3) * Math.PI + rng() * 0.5;
        const rx = Math.cos(ya);
        const rz = Math.sin(ya);
        const tilt = 0.25 + rng() * 0.32;
        nVec.set(rx * 0.45, 0.82, rz * 0.45).normalize();
        const p0 = new THREE.Vector3(c.x - rx * rad, c.y - rad * 0.62, c.z - rz * rad);
        const p1 = new THREE.Vector3(c.x + rx * rad, c.y - rad * 0.62, c.z + rz * rad);
        const p2 = new THREE.Vector3(c.x + rx * rad * 0.88 + rz * tilt * rad, c.y + rad * 0.82, c.z + rz * rad * 0.88 - rx * tilt * rad);
        const p3 = new THREE.Vector3(c.x - rx * rad * 0.88 + rz * tilt * rad, c.y + rad * 0.82, c.z - rz * rad * 0.88 - rx * tilt * rad);
        acc.addQuad(p0, p1, p2, p3, nVec, 0, 0, 1, 1, lc, 3, ao);
      }
    }
  }
  return acc.build();
}

// Low Roadside Deep-Crimson Berry Scrub (cover.jpg bottom-right!), Dark Bracken Ferns & Golden Sedge
function buildUnderstoryArchetype(seed = 303, kind = 0) {
  const rng = createRng(seed);
  const acc = createMeshAccumulator();
  const baseCol =
    kind === 0 ? [0.34, 0.022, 0.010] : kind === 1 ? [0.042, 0.088, 0.024] : [0.19, 0.125, 0.032];
  const altCol =
    kind === 0 ? [0.54, 0.056, 0.015] : kind === 1 ? [0.095, 0.145, 0.034] : [0.30, 0.19, 0.045];
  const blades = kind === 0 ? 18 : kind === 1 ? 12 : 16;

  for (let i = 0; i < blades; i++) {
    const a = i * 2.39996 + rng() * 0.45;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const sx = -dz;
    const sz = dx;
    const h = kind === 0 ? rng.range(0.55, 1.15) : kind === 1 ? rng.range(0.45, 0.92) : rng.range(0.38, 0.82);
    const w = kind === 0 ? rng.range(0.52, 0.88) : kind === 1 ? rng.range(0.28, 0.50) : rng.range(0.14, 0.26);
    const reach = h * (kind === 1 ? 1.05 : 0.78);
    const blend = rng();
    const lc = [lerp(baseCol[0], altCol[0], blend), lerp(baseCol[1], altCol[1], blend), lerp(baseCol[2], altCol[2], blend)];
    const r0 = rng.range(0.05, 0.32);
    acc.addQuad(
      new THREE.Vector3(dx * r0 - sx * w * 0.5, -0.06, dz * r0 - sz * w * 0.5),
      new THREE.Vector3(dx * r0 + sx * w * 0.5, -0.06, dz * r0 + sz * w * 0.5),
      new THREE.Vector3(dx * (r0 + reach) + sx * w * 0.36, h, dz * (r0 + reach) + sz * w * 0.36),
      new THREE.Vector3(dx * (r0 + reach) - sx * w * 0.36, h, dz * (r0 + reach) - sz * w * 0.36),
      new THREE.Vector3(dx * 0.35, 0.9, dz * 0.35).normalize(),
      0, 0, 1, 1, lc, 3, 0.68
    );
  }
  return acc.build();
}

// Direct port of geology.cpp 19-plane cleaved superquadric stratified granite ledge!
function buildGraniteBoulderGeo(seed = 404) {
  const rng = createRng(seed);
  const planes = [];
  for (let i = 0; i < 18; i++) {
    const az = i < 7 ? i * 0.896 : rng() * Math.PI * 2;
    const el = i < 7 ? rng.range(-0.42, 0.47) : rng.range(-1.1, 1.1);
    const n = new THREE.Vector3(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).normalize();
    planes.push({ n, d: rng.range(0.64, 1.0) });
  }
  planes.push({ n: new THREE.Vector3((rng() - 0.5) * 0.24, 1, (rng() - 0.5) * 0.24).normalize(), d: rng.range(0.56, 0.82) });

  const power = rng.range(0.68, 0.90);
  const signPow = (x) => Math.sign(x) * Math.pow(Math.abs(x), power);
  const phase = rng.range(1, 45);
  const angle = rng.range(-0.65, 0.65);
  const hue = rng();
  // Deep shadowed mountain granite-basalt (matches dark right-hand cleaved rock cliff in cover.jpg!)
  const baseRgb = [lerp(0.072, 0.052, hue), lerp(0.068, 0.058, hue), lerp(0.064, 0.068, hue)];

  const nx = 22;
  const ny = 14;
  const acc = createMeshAccumulator();
  const rings = [];
  for (let j = 0; j <= ny; j++) {
    const el = (j / ny - 0.5) * Math.PI;
    const ring = [];
    for (let i = 0; i <= nx; i++) {
      const az = (i / nx) * Math.PI * 2;
      const dx = Math.cos(az) * Math.cos(el);
      const dy = Math.sin(el);
      const dz = Math.sin(az) * Math.cos(el);
      const xyz = new THREE.Vector3(signPow(dx), signPow(dy), signPow(dz));
      let amount = 1.0;
      let cn = xyz.clone().normalize();
      for (const pl of planes) {
        const f = xyz.dot(pl.n);
        if (f * amount > pl.d) {
          amount = pl.d / f;
          cn = pl.n;
        }
      }
      const p = xyz.multiplyScalar(amount);
      const layer = p.y + angle * p.z + p.x * 0.39;
      const slit = Math.pow(clamp(0.5 + 0.5 * Math.sin(layer * 18.0 + phase), 0, 1), 7.0);
      p.multiplyScalar(1.0 - 0.043 * slit + 0.08 * Math.sin(p.x * 5.0 + p.z * 4.0 + phase));
      p.x += p.y * 0.14;
      const n = new THREE.Vector3(dx, dy, dz).lerp(cn, 0.68).normalize();
      const ao = 0.44 + 0.56 * smoothstep(-0.32, 0.34, p.y);
      const sShade = 1.0 - 0.18 * slit;
      ring.push(acc.pushVert(p.x, p.y, p.z, n.x, n.y, n.z, p.x + p.y * 0.7, layer, baseRgb[0] * sShade, baseRgb[1] * sShade, baseRgb[2] * sShade, 6, ao));
    }
    rings.push(ring);
  }
  const geo = acc.build();
  const indices = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = rings[j][i], b = rings[j][i + 1], c = rings[j + 1][i], d = rings[j + 1][i + 1];
      indices.push(a, c, b, b, c, d);
    }
  }
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 2. Unified Forest-Drive Materials (forest.glsl, road.glsl, roadworks.glsl)
// ============================================================================
function createForestMaterial(sharedUniforms, { instanced = true, windSway = 1.0, side = THREE.DoubleSide } = {}) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side,
    uniforms: {},
    vertexShader: /* glsl */ `
      uniform float uTime;
      in vec3 aColor;
      in vec2 aMeta;
      ${instanced ? 'in vec4 aInstTint;' : ''}
      out vec3 vWPos;
      out vec3 vLocal;
      out vec3 vNorm;
      out vec2 vUv;
      out vec3 vColor;
      out vec2 vMeta;
      out float vSeed;

      void main() {
        vec3 lp = position;
        float matId = aMeta.x;
        ${instanced ? 'mat4 instM = instanceMatrix; float seed = aInstTint.w; vec3 tint = aInstTint.rgb;' : 'mat4 instM = mat4(1.0); float seed = 0.37; vec3 tint = vec3(1.0);'}
        if (${windSway.toFixed(2)} > 0.01 && matId > 1.5 && matId < 3.5) {
          float sw = sin(uTime * 1.35 + seed * 31.0 + lp.y * 0.42 + lp.x * 0.28) * 0.075 * ${windSway.toFixed(2)};
          lp.x += sw * clamp(lp.y * 0.14, 0.14, 1.3);
          lp.z += cos(uTime * 1.05 + seed * 19.0 + lp.z * 0.36) * 0.05 * ${windSway.toFixed(2)};
        }
        vec4 wp = modelMatrix * instM * vec4(lp, 1.0);
        mat3 nMat = mat3(modelMatrix) * mat3(instM);
        vWPos = wp.xyz;
        vLocal = lp;
        vNorm = normalize(nMat * normal);
        vUv = uv;
        vColor = aColor * tint;
        vMeta = aMeta;
        vSeed = seed;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${FOREST_COMMON_GLSL}
      in vec3 vWPos;
      in vec3 vLocal;
      in vec3 vNorm;
      in vec2 vUv;
      in vec3 vColor;
      in vec2 vMeta;
      in float vSeed;
      layout(location = 0) out vec4 fragColor;

      float curveMark(vec2 p) {
        float edge = 0.34 - (abs(p.x) + abs(p.y)) * 0.707107;
        float frame = ss(0.008, 0.010, edge) * (1.0 - ss(0.024, 0.026, edge));
        float t = clamp((p.y + 0.198) / 0.368, 0.0, 1.0);
        float u = t - sin(t * 6.283185) * 0.086;
        float x = p.x + 0.071 * sin(u * 6.283185);
        float w = abs(x) * inversesqrt(1.0 + pow(1.212 * cos(u * 6.283185) * (1.0 - 0.54 * cos(t * 6.283185)), 2.0));
        float winding = (1.0 - ss(0.029, 0.031, w)) * ss(-0.262, -0.259, p.y) * (1.0 - ss(0.198, 0.201, p.y));
        float head = (1.0 - ss(0.077, 0.080, abs(p.x) + 0.66 * (p.y - 0.153))) * ss(0.152, 0.155, p.y);
        return max(frame, max(winding, head));
      }

      void main() {
        float matId = vMeta.x;
        float ao = vMeta.y;
        vec3 n = normalize(vNorm);
        vec3 V = normalize(uCamPos - vWPos);
        if (dot(n, V) < 0.0 && matId > 1.5 && matId < 3.5) n = -n;

        float leafMicroShade = 1.0;
        if (matId > 1.5 && matId < 3.5) {
          vec2 q = vUv * 2.0 - 1.0;
          float r2 = dot(q, q);
          if (matId < 2.5) {
            float ang = atan(q.y, q.x);
            float needles = 0.5 + 0.5 * sin(ang * 24.0 + fdNoise(vUv * 12.0 + vSeed * 17.0) * 4.5);
            float sprig = fdFbm(vUv * vec2(18.0, 14.0) + vSeed * 19.0);
            float mask = (1.0 - r2 * 0.92) * (0.40 + 0.60 * sprig) * (0.66 + 0.46 * needles);
            if (mask < 0.31) discard;
            leafMicroShade = 0.58 + 0.56 * sprig * (0.7 + 0.3 * needles);
          } else {
            vec2 grid = vUv * 6.8 + vec2(vSeed * 13.7, vSeed * 7.3);
            vec2 cellId = floor(grid);
            vec2 cellF = fract(grid) - 0.5;
            vec2 rnd = fdHash22(cellId) - 0.5;
            vec2 d = cellF - rnd * 0.42;
            float lRad = length(vec2(d.x * 1.25, d.y * 0.92));
            float env = 1.0 - r2 * 0.88;
            float leafCut = (1.0 - ss(0.26, 0.44, lRad)) * ss(0.06, 0.32, env);
            if (leafCut < 0.25) discard;
            leafMicroShade = 0.56 + 0.60 * fdHash21(cellId + vSeed * 19.0);
          }
        }

        vec3 col = vColor;
        float rough = 0.58;
        float specStr = 0.14;
        vec3 sunDir = normalize(mix(uAirSunDir, FD_SUN_DIR, uForestDrive));
        vec3 sunCol = mix(vec3(1.85, 1.55, 1.15), FD_SUN_COL, uForestDrive);
        vec3 skyCol = mix(vec3(0.28, 0.46, 0.66), FD_SKY_COL, uForestDrive);

        if (matId < 1.5) {
          vec2 bp = vUv * vec2(3.6, 1.35) + vec2(vSeed * 13.0);
          float crack = cellCrack(bp * vec2(2.6, 1.1));
          float scale = fdFbm(bp * vec2(6.0, 2.2));
          float ridge = ss(0.02, 0.22, crack + 0.07 * scale);
          if (matId < 0.5) {
            col *= (0.30 + 0.86 * ridge) * (0.85 + 0.35 * scale);
            float moss = ss(0.45, 0.95, scale + (1.0 - ss(0.0, 3.2, vLocal.y)) * 0.75);
            col = mix(col, vec3(0.09, 0.125, 0.048), moss * 0.68);
            ao *= 0.74 + 0.26 * ridge;
          } else {
            // Exact BIRCH white papery bark with dark horizontal lenticels (forest.glsl!)
            float band = fdFbm(vUv * vec2(2.5, 16.0) + vSeed * 9.0);
            float scars = ss(0.54, 0.84, band + 0.28 * scale);
            float dark = max(scars, ss(0.68, 1.05, scale + (1.0 - ss(0.2, 2.0, vLocal.y)) * 0.65));
            col = mix(vColor * (0.94 + 0.18 * band), vec3(0.045, 0.036, 0.028), dark);
          }
          rough = 0.64;
        } else if (matId < 3.5) {
          col *= leafMicroShade;
          float nl = dot(n, sunDir);
          float back = max(dot(-V, sunDir), 0.0);
          float wrap = clamp(0.22 + 0.78 * nl, 0.0, 1.0);
          float trans = max(-nl, 0.0) * 0.52 + 0.85 * pow(back, 5.0);
          vec3 tint = matId < 2.5 ? vec3(0.75, 0.96, 0.68) : vec3(1.0, 0.82, 0.34);
          if (matId < 2.5) trans *= 0.55;
          vec3 skyFill = mix(FD_EARTH_COL, skyCol, clamp(0.42 + 0.38 * n.y, 0.0, 1.0));
          vec3 H = normalize(V + sunDir);
          float spec = pow(max(dot(n, H), 0.0), 32.0) * (matId < 2.5 ? 0.06 : 0.12);
          // Photorealistic dark silhouetted conifers with glowing golden sunset rim-backscatter!
          vec3 litF = col * (skyFill * mix(ao, 1.0, 0.18) + sunCol * (wrap * 0.52 + trans * tint * 0.68)) + sunCol * spec * 0.35;
          fragColor = vec4(applyForestMist(litF, vWPos), 1.0);
          return;
        } else if (matId < 4.5) {
          float grain = fdFbm(vUv * vec2(18.0, 2.4) + vSeed * 11.0);
          float saw = fdFbm(vUv * vec2(6.0, 1.5));
          float moss = ss(0.55, 0.88, saw * 0.55 + grain * 0.35 + max(n.y, 0.0) * 0.25);
          col = mix(col, vec3(0.246, 0.228, 0.203), 0.42 * saw);
          col *= (0.74 + 0.34 * grain);
          col = mix(col, vec3(0.085, 0.105, 0.048), moss * 0.55);
          rough = 0.52;
        } else if (matId < 5.5) {
          float a = fdFbm(vWPos.xz * 2.8 + vWPos.y * 1.4);
          float oxide = ss(0.62, 0.92, a);
          col = mix(col * 0.72, vec3(0.18, 0.082, 0.038), oxide * 0.65);
          rough = 0.26 + 0.24 * oxide;
          specStr = 0.68;
        } else if (matId < 6.5) {
          float gN = fdFbm(vWPos.xz * 0.55 + vWPos.y * 0.9);
          ${!instanced ? `
          float rowY = vWPos.y * 1.45;
          float rowId = floor(rowY);
          float blkX = (vWPos.x + vWPos.z) * 0.72 + mod(rowId, 2.0) * 0.5;
          float mortarH = ss(0.04, 0.10, abs(fract(rowY) - 0.5));
          float mortarV = ss(0.03, 0.08, abs(fract(blkX) - 0.5));
          float blockShade = 0.76 + 0.34 * fdHash21(vec2(floor(blkX), rowId));
          col *= blockShade * mix(0.42, 1.0, min(mortarH, mortarV));
          ` : ''}
          float moss = ss(0.52, 0.88, max(n.y, 0.0) * 0.78 + gN * 0.45);
          float wet = 1.0 - ss(-0.2, 1.4, vWPos.y);
          col *= (0.70 + 0.42 * gN) * mix(1.0, 0.52, wet);
          col = mix(col, vec3(0.065, 0.108, 0.038), moss * 0.66);
          rough = mix(0.64, 0.18, wet);
          specStr = mix(0.10, 0.48, wet);
        } else if (matId < 7.5) {
          vec3 glow = col * (1.25 + 1.8 * uStorm);
          fragColor = vec4(applyForestMist(glow, vWPos), 1.0);
          return;
        } else if (matId < 8.5) {
          float mk = curveMark((vUv - 0.5) * 0.72);
          col = mix(col, vec3(0.015, 0.014, 0.012), mk);
          rough = 0.28;
          specStr = 0.42;
        } else if (matId < 9.5) {
          vec3 lampCol = col * mix(2.4, 4.6, uStorm);
          float tunDist = length(vWPos - uCamPos);
          float tunFog = clamp(1.0 - exp(-max(0.0, tunDist - 12.0) * 0.0052), 0.0, 0.78);
          vec3 tunLit = mix(lampCol, vec3(0.045, 0.030, 0.018), tunFog * uTunnelDark);
          fragColor = vec4(mix(applyForestMist(lampCol, vWPos), tunLit, uTunnelDark), 1.0);
          return;
        } else {
          // matId 10 = Enclosed Underground Tunnel Concrete Vault & Curbs; matId 11 = Dark Steel Arch Ribs!
          float isRib = step(10.5, matId);
          float gN = fdFbm(vWPos.xz * 0.48 + vWPos.y * 0.72);
          float jointU = ss(0.025, 0.08, abs(fract(vUv.x * 0.125) - 0.5));
          float jointV = ss(0.025, 0.08, abs(fract(vUv.y * 0.35) - 0.5));
          vec3 baseCol = col * (0.78 + 0.34 * gN) * mix(mix(0.86, 1.0, min(jointU, jointV)), 1.0, isRib);
          // Phase-locked rhythmic overhead warm sodium-amber tunnel illumination every 10.0m along bore!
          float lampWave = 0.5 + 0.5 * cos((vUv.x - 4.0) * 0.6283185);
          float lampPool = pow(lampWave, 2.6);
          // Slight daylight bleed near portals (carried cleanly in ao = 0.16 deep interior .. 0.62 portal mouths)
          float portalLight = ss(0.22, 0.58, ao);
          vec3 tunAmb = baseCol * (vec3(0.068, 0.056, 0.046) + vec3(0.24, 0.28, 0.34) * portalLight);
          vec3 sodCol = vec3(1.52, 0.86, 0.30);
          float ceilingBoost = 0.45 + 0.55 * clamp(0.5 - n.y * 0.6, 0.0, 1.0);
          vec3 Hsod = normalize(V + vec3(0.0, 0.85, 0.0));
          float sodSpec = pow(max(dot(n, Hsod), 0.0), mix(18.0, 52.0, isRib)) * mix(0.10, 0.42, isRib);
          vec3 tunSod = (baseCol * sodCol * ceilingBoost + sodCol * sodSpec * 0.35) * (0.14 + 0.58 * lampPool);
          vec3 hl = evalCarHeadlights(vWPos, n, V, baseCol, mix(0.56, 0.28, isRib));
          vec3 litT = tunAmb + tunSod + hl;
          float dT = length(vWPos - uCamPos);
          float fogT = clamp(1.0 - exp(-max(0.0, dT - 10.0) * 0.0068), 0.0, 0.86);
          vec3 tunFogCol = vec3(0.036, 0.026, 0.018) * (0.7 + 0.6 * portalLight);
          fragColor = vec4(mix(litT, tunFogCol, fogT), 1.0);
          return;
        }

        float ndl = max(dot(n, sunDir), 0.0);
        vec3 skyAmb = mix(FD_EARTH_COL, skyCol, n.y * 0.5 + 0.5);
        vec3 H = normalize(V + sunDir);
        float spec = pow(max(dot(n, H), 0.0), mix(96.0, 14.0, rough)) * specStr;
        vec3 lit = col * (skyAmb * ao + sunCol * ndl * (0.58 + 0.42 * ao)) + sunCol * spec * 0.45
          + evalCarHeadlights(vWPos, n, V, col, rough) * 0.85;
        fragColor = vec4(applyForestMist(lit, vWPos), 1.0);
      }
    `,
  });
  return attachSharedUniforms(mat, sharedUniforms);
}

// ============================================================================
// Direct Port of road.glsl + land.glsl roadSurface() (Blazing Golden GGX Wet Asphalt Sheen!)
// ============================================================================
function createAsphaltRoadMaterial(sharedUniforms, { side = THREE.DoubleSide } = {}) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side,
    uniforms: {},
    vertexShader: /* glsl */ `
      in float aTunnel;
      out vec3 vWPos;
      out vec3 vNorm;
      out vec2 vRoadUV;
      out float vTunnel;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * normal);
        vRoadUV = uv;
        vTunnel = aTunnel;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${FOREST_COMMON_GLSL}
      in vec3 vWPos;
      in vec3 vNorm;
      in vec2 vRoadUV;
      in float vTunnel;
      layout(location = 0) out vec4 fragColor;

      // GGX Microfacet Specular Distribution (brdf.glsl) producing the exact golden sunset gleam on wet asphalt!
      float ggxD(float nh, float a2) {
        float d = nh * nh * (a2 - 1.0) + 1.0;
        return a2 / max(3.14159265 * d * d, 1e-5);
      }

      void main() {
        vec2 q = vRoadUV;
        float u = abs(q.x);
        float large = fdFbm(q * vec2(0.34, 0.067));
        float patches = fdFbm(q * 0.64);
        float furrow = fdFbm(q * vec2(17.0, 0.44));
        float grit = fdFbm(q * vec2(16.0, 18.0));
        float fine = fdNoise(q * vec2(68.0, 72.0));

        // Exact road.glsl tire tracks, center dust & shoulder dust band
        float wheel = abs(u - 1.694 + 0.07 * large);
        float wheelband = wheel - 0.76;
        float tire = 1.0 - ss(0.087, 0.424, abs(wheelband));
        float dustBand = ss(3.22, 3.78, u + 0.13 * patches);

        vec3 color = mix(vec3(0.074, 0.081, 0.091), vec3(0.115, 0.110, 0.104), clamp(0.36 + large * 0.35, 0.0, 1.0));
        color *= (0.74 + 0.28 * grit + 0.16 * fine + 0.12 * furrow) * (1.0 - 0.16 * tire);

        // Exact Voronoi hairline cracks & glossy dark tar repair seams
        float splits = cellCrack(q * vec2(0.82, 0.55) + vec2(patches * 0.22));
        float hair = (1.0 - ss(0.002, 0.018, splits)) * ss(0.24, 0.66, patches);
        float tar = (1.0 - ss(0.025, 0.056, splits)) * ss(0.44, 0.78, large);
        float seam = 1.0 - ss(0.006, 0.016, abs(q.x - 0.03 * patches));
        color *= 1.0 - 0.64 * max(hair, seam);
        color = mix(color, vec3(0.021, 0.023, 0.025), tar * 0.88);

        // Exact road.glsl weathered double-yellow centerline & crisp white lane edge lines!
        float scrape = fdFbm(q * vec2(6.1, 13.8));
        float shift = 0.0064 * patches + 0.0049 * scrape;
        float yellow = 1.0 - ss(0.053, 0.062, abs(abs(q.x + shift) - 0.124));
        float white = 1.0 - ss(0.062, 0.074, abs(u - 3.37 + shift));
        float wear = ss(0.15, 0.62, scrape * 0.60 + grit * 0.55);
        float paint = max(white, yellow) * mix(0.32, 1.0, wear) * (1.0 - 0.45 * hair);
        color = mix(color, mix(vec3(0.626, 0.384, 0.038), vec3(0.567, 0.571, 0.568), white), paint);
        color = mix(color, vec3(0.217, 0.170, 0.121) * (0.76 + 0.45 * grit), 0.64 * dustBand * (1.0 - paint));

        // Exact road.glsl dampness, glossy wheel ruts & sunset GGX reflection across left lane (cover.jpg signature!)
        float filmMask = ss(0.26, 0.78, large * 0.65 + patches * 0.42 + tire * 0.48 + furrow * 0.22);
        float damp = clamp(0.22 + 0.46 * filmMask + 0.26 * tire + 0.45 * uStorm, 0.0, 0.92) * (1.0 - 0.58 * paint);
        damp = mix(damp, 0.76, tar * 0.8);
        color *= 1.0 - 0.46 * damp;

        float rough = mix(0.48, 0.22, damp) + 0.045 * (fine - 0.5);
        float a2 = max(0.012, rough * rough * rough * rough);
        vec3 n = normalize(vNorm + vec3((grit - 0.5) * 0.055 + (furrow - 0.5) * 0.025, 0.0, (fine - 0.5) * 0.055));
        vec3 V = normalize(uCamPos - vWPos);
        vec3 sunDir = normalize(mix(uAirSunDir, FD_SUN_DIR, uForestDrive));
        vec3 sunCol = mix(vec3(1.85, 1.55, 1.15), FD_SUN_COL, uForestDrive);

        float ndl = max(dot(n, sunDir), 0.0);
        float ndv = max(dot(n, V), 0.002);
        vec3 H = normalize(V + sunDir);
        float ndh = max(dot(n, H), 0.0);
        float vdh = max(dot(V, H), 0.0);
        float F = 0.042 + 0.958 * pow(1.0 - vdh, 5.0);
        float gloss = 0.26 + 0.58 * damp;
        // Grazing sunset GGX highway reflection (creates the blazing molten-gold sheen across the asphalt in cover.jpg!)
        float specGGX = min(ggxD(ndh, a2) * F * gloss * 0.62, 16.0);
        float fresEnv = 0.04 + 0.88 * pow(1.0 - ndv, 4.2);

        vec3 reflDir = reflect(-V, n);
        float sunRefl = max(dot(normalize(reflDir), sunDir), 0.0);
        vec3 envGold = mix(vec3(0.26, 0.34, 0.48), vec3(1.38, 0.68, 0.24), clamp(pow(sunRefl, 3.0) * 0.85 + (1.0 - ss(0.0, 0.32, reflDir.y)) * 0.55, 0.0, 1.0));
        vec3 envStorm = vec3(0.07, 0.11, 0.16) + vec3(0.35, 0.45, 0.62) * uLightning;
        vec3 envCol = mix(mix(vec3(0.55, 0.68, 0.78), envGold, uForestDrive), envStorm, uStorm);
        vec3 skyAmb = mix(vec3(0.22, 0.34, 0.48), FD_SKY_COL * 0.82, uForestDrive);

        vec3 lit = color * (skyAmb + sunCol * ndl * 0.68)
          + sunCol * specGGX * (0.45 + 0.55 * uForestDrive)
          + envCol * fresEnv * gloss * 0.85
          + evalCarHeadlights(vWPos, n, V, color, rough) * 0.85;

        // Continuous 420m Mountain Tunnel interior asphalt shading (phase-locked every 10.0m to ceiling sodium lamps + dual headlights!)
        float inTunMask = clamp(vTunnel, 0.0, 1.0);
        if (inTunMask > 0.001) {
          float lampWave = 0.5 + 0.5 * cos((vRoadUV.y - 4.0) * 0.6283185);
          float lampPool = pow(lampWave, 2.8);
          vec3 tunAmb = color * vec3(0.11, 0.092, 0.078);
          vec3 tunSodium = (color * vec3(1.55, 0.86, 0.30) + vec3(0.46, 0.25, 0.07) * gloss * fresEnv) * (0.14 + 0.76 * lampPool);
          vec3 tunHL = evalCarHeadlights(vWPos, n, V, color, rough * 0.88) * 1.25;
          vec3 tunLit = tunAmb + tunSodium + tunHL;
          float dT = length(vWPos - uCamPos);
          float fogT = clamp(1.0 - exp(-max(0.0, dT - 12.0) * 0.0062), 0.0, 0.86);
          tunLit = mix(tunLit, vec3(0.032, 0.024, 0.017), fogT);
          vec3 outExt = applyForestMist(lit, vWPos);
          fragColor = vec4(mix(outExt, tunLit, inTunMask), 1.0);
          return;
        }
        fragColor = vec4(applyForestMist(lit, vWPos), 1.0);
      }
    `,
  });
  return attachSharedUniforms(mat, sharedUniforms);
}

// ============================================================================
// 3. Exact 39-Summit Glacier Mountain Range (Direct Port of src/terrain.cpp + shaders/land.glsl!)
// ============================================================================
const FD_RIDGES = [
  [-105, 4600, 1120, 1.14, 1.06], [-86, 4310, 1500, 1.27, 0.91],
  [-72, 4820, 960, 1.05, 1.05], [-68, 4600, 1080, 1.04, 0.88],
  [-59, 4330, 1040, 0.94, 1.10], [-55, 3950, 1120, 1.12, 1.04], [-51.2, 4170, 980, 0.96, 1.26],
  [-48.1, 4560, 1180, 1.08, 1.00], [-42.5, 4680, 1090, 1.22, 1.04], [-38.2, 4120, 920, 1.14, 0.96],
  [-34.6, 4680, 810, 1.12, 0.92], [-31.7, 4840, 490, 1.02, 0.97], [-28, 4720, 265, 1.01, 1.14],
  [-24.1, 4810, 440, 1.14, 0.97], [-21.1, 4600, 620, 1.04, 0.96], [-18.6, 4580, 840, 1.08, 1.02],
  [-16.1, 4350, 790, 0.98, 1.08], [-13.05, 3790, 920, 1.18, 1.24], [-10.55, 3900, 1080, 1.20, 1.10],
  [-8.9, 4310, 1020, 1.08, 1.06], [-5.85, 4350, 1495, 1.08, 0.92], [-4.3, 4520, 1380, 1.12, 1.01],
  [-1.85, 4470, 1190, 1.04, 1.30], [1.3, 4625, 1235, 1.17, 1.10], [4.4, 4580, 1095, 1.19, 1.12],
  [8.7, 4260, 760, 0.96, 1.12], [12.2, 4620, 950, 0.96, 0.92], [16.2, 4740, 1080, 1.11, 1.01],
  [18.7, 4570, 1125, 1.02, 0.94], [22.1, 4050, 880, 1.16, 0.96], [27.2, 4270, 1060, 0.89, 0.99],
  [36.4, 4400, 1442, 1.16, 1.3], [40.4, 4370, 1304, 1.04, 0.97], [48, 4450, 1112, 0.94, 1.27],
  [54, 4300, 1483, 1.27, 1.12], [62, 4600, 1210, 1.21, 1.2], [67, 4470, 945, 0.87, 0.89],
];

function buildExactForestDriveMountains(sharedUniforms) {
  // Exact src/terrain.cpp Range & branching Spine ridges, scaled cleanly by 1/5.2 so the exact angular
  // silhouette (low -28.2° sunset valley notch + towering craggy -5.85° Matterhorn Snow Peak!) sits inside camera.far=2200!
  const rng = createRng(22341);
  const SCALE = 1.0 / 5.2;
  const BASIN_X = 24.0;
  const BASIN_Z = -215.0;

  const spines = [];
  const addSpine = (ax, ay, az, bx, by, bz, slope, stretch = 1.0) => {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const inv = 1.0 / Math.max(0.1, dx * dx + dz * dz);
    const extra = Math.max(ay, by) / (slope * stretch) + 140;
    spines.push({
      ax, ay, az, dx, dy, dz, inv, slope, stretch,
      minX: Math.min(ax, bx) - extra, maxX: Math.max(ax, bx) + extra,
    });
  };

  for (let i = 0; i < FD_RIDGES.length; i++) {
    const [aDeg, r, h, steep, lateral] = FD_RIDGES[i];
    const px = aDeg * DEG * 4400;
    const py = h;
    const pz = r;
    addSpine(px, py, pz, px, py, pz, steep, lateral);
    if (i > 0) {
      const [pa, pr, ph] = FD_RIDGES[i - 1];
      const pvx = pa * DEG * 4400, pvy = ph, pvz = pr;
      const t = rng.range(0.26, 0.70);
      const sx = lerp(pvx, px, t);
      const sz = lerp(pvz, pz, t) + rng.range(-78, 75);
      const dist = Math.hypot(px - pvx, py - pvy, pz - pvz);
      const sy = lerp(pvy, py, t) - Math.min(Math.min(pvy, py) * 0.38, dist * rng.range(0.12, 0.39));
      addSpine(sx, sy, sz, pvx, pvy, pvz, rng.range(1.1, 1.47));
      addSpine(sx, sy, sz, px, py, pz, rng.range(1.1, 1.47));
    }
    // Descending glacial spur ridges for razor-sharp sunset shadow relief (terrain.cpp lines 81-96!)
    for (let j = 0; j < 3; j++) {
      let ax = px, ay = py, az = pz;
      let dAng = Math.atan2(rng.range(-0.7, 0.7) + (j - 1) * 0.46, -1.0);
      for (let k = 0; k < 3; k++) {
        const len = py * rng.range(0.22, 0.40);
        const bx = ax + Math.sin(dAng) * len;
        const bz = az + Math.cos(dAng) * len;
        let by = ay - len * rng.range(0.52, 0.96);
        if (k === 0) by -= 0.031 * py;
        addSpine(ax, ay, az, bx, by, bz, rng.range(1.16, 1.85), rng.range(0.92, 1.24));
        ax = bx; ay = by; az = bz;
        dAng += rng.range(-0.48, 0.48);
        if (by < 160) break;
      }
    }
  }

  const hash2 = (x, z) => {
    const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return (s - Math.floor(s)) * 2.0 - 1.0;
  };
  const v2 = (x, z) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    let fx = x - ix, fz = z - iz;
    fx *= fx * (3 - 2 * fx);
    fz *= fz * (3 - 2 * fz);
    return lerp(
      lerp(hash2(ix, iz), hash2(ix + 1, iz), fx),
      lerp(hash2(ix, iz + 1), hash2(ix + 1, iz + 1), fx),
      fz
    );
  };
  const fbm2 = (x, z, oct = 4) => {
    let sum = 0, amp = 1;
    for (let i = 0; i < oct; i++) {
      sum += v2(x, z) * amp;
      amp *= 0.5;
      const nx = 1.63 * x - 1.22 * z + 3.12;
      z = 1.22 * x + 1.63 * z + 32.475;
      x = nx;
    }
    return sum;
  };

  const sampleRangeHeight = (angleRad, rRaw) => {
    const aDeg = angleRad / DEG;
    const x = angleRad * 4400;
    const dx = fbm2(x * 0.0032, rRaw * 0.0021, 3);
    const dz = fbm2(x * 0.0023, rRaw * 0.0030, 3);
    const xx = x + 44 * dx;
    const rr = rRaw + 48 * dz;
    let h = 38;
    for (let i = 0; i < spines.length; i++) {
      const sp = spines[i];
      if (xx < sp.minX || xx > sp.maxX) continue;
      const px = xx - sp.ax, pz = rr - sp.az;
      const t = clamp((px * sp.dx + pz * sp.dz) * sp.inv, 0, 1);
      const u = (px - sp.dx * t) * sp.stretch;
      const v = pz - sp.dz * t;
      // Sharp glacial pyramidal bevel (razor arêtes + sweeping concave talus aprons!)
      const dRaw = Math.sqrt(u * u + v * v + 0.36 * Math.abs(u * v));
      const sh = sp.ay + sp.dy * t - sp.slope * Math.pow(dRaw + 1.0, 0.965);
      if (sh > h) h = sh;
    }

    // 6-octave sharp ridged multifractal alpine crags & serrated glacial horns!
    let ridged = 0, amp = 1.0, weight = 1.0;
    let x1 = xx * 0.0034 + dx * 0.32, z1 = rr * 0.0026 + dz * 0.22;
    for (let j = 0; j < 6; j++) {
      const n = 1.0 - Math.abs(v2(x1, z1));
      const sig = n * n * weight;
      weight = clamp(sig * 1.85, 0.15, 1.0);
      ridged += amp * (sig - 0.34);
      amp *= 0.49;
      const q = 1.82 * x1 + 1.18 * z1 + 4.7;
      z1 = 1.82 * z1 - 1.18 * x1 + 11.3;
      x1 = q;
    }

    // Deep vertical hydraulic couloirs & avalanche chutes running down peak faces!
    const couloirRaw = 1.0 - Math.abs(fbm2(xx * 0.019 + dz * 0.55, rr * 0.0055 + dx * 0.34, 3));
    const couloirs = (couloirRaw * couloirRaw - 0.42) * 58.0;
    // Fine craggy rock spurs & stepped tectonic bedding shelves
    const crags = fbm2(xx * 0.036, rr * 0.028, 3) * 24.0;
    const strataStep = Math.sin(h * 0.038 + dx * 2.8 + xx * 0.0022) * 14.0;

    const fac = smoothstep(55, 760, h) * 0.68 + 0.32;
    const rise = (ridged * 155.0 + couloirs + crags + strataStep) * fac;

    // Dramatic deep U-shaped glacial sunset valley pass at -28.0° so the extended NW Glacial River
    // snakes directly into the misty mountain pass beneath the golden sun while layered distant peaks rise behind!
    const passBell = bell(aDeg, -28.0, 5.4);
    const farBehindPass = smoothstep(3950, 5350, rRaw);
    const passCut = 1.0 - (0.86 - 0.24 * farBehindPass) * passBell;
    // Craggy ridged foothill apron (NEVER a smooth flat cone!) so BOTH left & right canyon walls bristle with rocky alpine ridges!
    const apronCrag = ridged * 68.0 + couloirs * 0.65 + crags * 1.15;
    const baseFoot = (lerp(95.0, 165.0, smoothstep(2240, 2980, rRaw)) + apronCrag) * (1.0 - 0.36 * passBell);
    let sculpted = Math.max(baseFoot, (h + rise) * passCut);
    let hOut = lerp(75.0 + crags * 0.8, sculpted, smoothstep(2240, 2940, rRaw));

    // CRITICAL: Carve the exact winding NW Glacial River Canyon directly through the mountain skirt so
    // the distant mountain mesh NEVER cuts flat across the river channel — the river flows INTO the peaks!
    const rWorld = rRaw * SCALE;
    const wx = BASIN_X + Math.sin(angleRad) * rWorld;
    const wz = BASIN_Z - Math.cos(angleRad) * rWorld;
    if (wz < -585.0 && wz > -1105.0) {
      const rivCx = inflowCenterX(wz);
      const rivHw = inflowHalfWidth(wz);
      const dRiv = Math.abs(wx - rivCx);
      const rivFadeZ = smoothstep(-585.0, -615.0, wz) * (1.0 - smoothstep(-1055.0, -1105.0, wz));
      if (dRiv < rivHw + 88.0 && rivFadeZ > 0.001) {
        const floorRaw = (inflowSurfaceY(wz) - 7.5) / SCALE; // Safely below river & foreground canyon terrain!
        const gorgeCut = (1.0 - smoothstep(rivHw + 16.0, rivHw + 84.0, dRiv)) * rivFadeZ;
        const gs = gorgeCut * gorgeCut * (3.0 - 2.0 * gorgeCut);
        hOut = lerp(hOut, Math.min(hOut, floorRaw), gs);
      }
    }
    return hOut;
  };

  // GTA 6 / RDR2 High-Resolution Polar Glacier Mountain Range (320 × 120 = 38,400 verts, single draw call!)
  // Spans azimuth -78° .. +54°, r ∈ [2240..5650] scaled by 1/5.2!
  const nx = 320;
  const nz = 120;
  const count = (nx + 1) * (nz + 1);
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const rawH = new Float32Array(count);
  const curv = new Float32Array(count);

  for (let iz = 0; iz <= nz; iz++) {
    const v = iz / nz;
    // Slightly denser sampling in near/mid peaks where detail is sharpest, sweeping smoothly to far horizons
    const vCurve = v * 0.80 + v * v * 0.20;
    const rRaw = lerp(2240, 5650, vCurve);
    const rWorld = rRaw * SCALE;
    for (let ix = 0; ix <= nx; ix++) {
      const u = ix / nx;
      const aDeg = lerp(-78.0, 54.0, u);
      const aRad = aDeg * DEG;
      const hRaw = sampleRangeHeight(aRad, rRaw);
      const idx = iz * (nx + 1) + ix;
      rawH[idx] = hRaw;
      // Forward is -Z, Left is -X (so azimuth = -28.2° points toward (-sin(28.2), -cos(28.2))!)
      pos[idx * 3 + 0] = BASIN_X + Math.sin(aRad) * rWorld;
      pos[idx * 3 + 1] = hRaw * SCALE;
      pos[idx * 3 + 2] = BASIN_Z - Math.cos(aRad) * rWorld;
      uv[idx * 2 + 0] = u;
      uv[idx * 2 + 1] = hRaw; // Unscaled alpine altitude (0..1650m)
    }
  }

  // Compute exact heightfield Laplacian curvature per vertex:
  //   > 0 = concave glacial couloir / avalanche chute (holds deep snow & cerulean ice!)
  //   < 0 = convex sharp knife-ridge / arête crest (wind-scoured dark exposed granite!)
  for (let iz = 0; iz <= nz; iz++) {
    const z0 = Math.max(0, iz - 1);
    const z1 = Math.min(nz, iz + 1);
    for (let ix = 0; ix <= nx; ix++) {
      const x0 = Math.max(0, ix - 1);
      const x1 = Math.min(nx, ix + 1);
      const idx = iz * (nx + 1) + ix;
      const hC = rawH[idx];
      const avg = 0.25 * (
        rawH[iz * (nx + 1) + x0] +
        rawH[iz * (nx + 1) + x1] +
        rawH[z0 * (nx + 1) + ix] +
        rawH[z1 * (nx + 1) + ix]
      );
      curv[idx] = clamp((avg - hC) * 0.045, -1.0, 1.0);
    }
  }

  const indices = [];
  for (let iz = 0; iz < nz; iz++) {
    for (let ix = 0; ix < nx; ix++) {
      const a = iz * (nx + 1) + ix;
      const b = a + 1;
      const c = a + nx + 1;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aCurv', new THREE.Float32BufferAttribute(curv, 1));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // GTA 6 / RDR2 Photorealistic Alpine Glacier Mountain PBR Shader:
  //  - 3D Analytical World-Space Multi-Octave Geological Normal Perturbation (ZERO smooth plastic faces!)
  //  - Dipping granite/slate bedding strata, vertical fractured couloir fissures, talus scree fans
  //  - Curvature + Micro-Slope-Driven Crisp Snowpack (snow catches horizontal ledges & concave chutes, shears off sheer dark cliffs!)
  //  - Cerulean Glacial Crevasse Subsurface Scattering + GGX Sunlit Snow Crystal Micro-Glint
  //  - Dense Sub-Alpine Conifer Canopy Skirt matching the valley floor (ZERO terrain seam!)
  //  - Fiery Golden-Rose Sunset Alpenglow + Layered Height-Exponential Valley Mist!
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    uniforms: {},
    vertexShader: /* glsl */ `
      in float aCurv;
      out vec3 vWPos;
      out vec3 vNorm;
      out float vRawY;
      out float vCurv;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * normal);
        vRawY = uv.y;
        vCurv = aCurv;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${FOREST_COMMON_GLSL}
      in vec3 vWPos;
      in vec3 vNorm;
      in float vRawY;
      in float vCurv;
      layout(location = 0) out vec4 fragColor;

      // Crisp 3-octave ridged multifractal for sharp alpine rock cracks, couloirs & knife facets
      float mRidged(vec2 p) {
        float sum = 0.0;
        float amp = 0.54;
        float w = 1.0;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 3; i++) {
          float n = 1.0 - abs(2.0 * fdNoise(p) - 1.0);
          n = n * n * w;
          w = clamp(n * 1.9, 0.15, 1.0);
          sum += n * amp;
          p = rot * p * 2.12 + vec2(13.7, 7.1);
          amp *= 0.48;
        }
        return sum;
      }

      // Multi-scale 3D geological relief field for analytical tangent-plane normal perturbation
      // Produces razor-sharp Matterhorn / Dolomites diagonal cleavage strata, fine vertical rock ribs & micro-ledges!
      float mountainMicroH(vec3 p, float distFade) {
        // 1. Tilted sharp tectonic granite & gneiss bedding shelves (stepped sawtooth rock strata — NOT blurry blobs!)
        float warp = fdNoise(p.xz * 0.012 + vec2(p.y * 0.009, 0.0)) * 2.6 + fdNoise(p.xz * 0.032) * 0.9;
        float strataPhase = p.y * 0.24 + p.x * 0.052 + p.z * 0.034 + warp * 1.45;
        float sSaw = fract(strataPhase * 0.16);
        float ledge = smoothstep(0.0, 0.22, sSaw) * (1.0 - smoothstep(0.68, 1.0, sSaw));
        float strata = (ledge - 0.5) * 0.72 + sin(strataPhase * 1.9) * 0.26;

        // 2. Razor-sharp vertical fractured rock ribs & avalanche chute grooves
        float rib1 = mRidged(vec2(p.x * 0.042 + p.z * 0.028, p.y * 0.011));
        float rib2 = mRidged(vec2(p.x * 0.105 - p.z * 0.072, p.y * 0.034) + vec2(warp * 0.65));

        // 3. Fine angular alpine granite fractures & crag micro-grain (crisp even up close!)
        float fineCrag = (1.0 - distFade * 0.65) * (
          mRidged(vec2(p.x * 0.24 + p.z * 0.17, p.y * 0.16)) * 0.42 +
          (fdNoise(p.xz * 0.52 + p.y * 0.36) - 0.5) * 0.28
        );

        return strata * 0.52 + rib1 * 0.74 + rib2 * 0.48 + fineCrag;
      }

      void main() {
        vec3 nGeo = normalize(vNorm);
        if (nGeo.y < 0.0) nGeo = -nGeo;

        vec3 toP = vWPos - uCamPos;
        float dist = length(toP);
        vec3 rd = toP / max(dist, 1e-4);
        vec3 V = -rd;
        float distFade = ss(320.0, 1280.0, dist);

        // 1. Analytical World-Space 3D Gradient Normal Perturbation (razor-sharp cliff facets & bedding shelves!)
        float eps = mix(0.55, 1.95, distFade);
        float h0 = mountainMicroH(vWPos, distFade);
        float hx = mountainMicroH(vWPos + vec3(eps, 0.0, 0.0), distFade);
        float hy = mountainMicroH(vWPos + vec3(0.0, eps, 0.0), distFade);
        float hz = mountainMicroH(vWPos + vec3(0.0, 0.0, eps), distFade);
        vec3 grad = vec3(hx - h0, hy - h0, hz - h0) / eps;
        vec3 gTan = grad - dot(grad, nGeo) * nGeo;

        float steepness = 1.0 - clamp(nGeo.y, 0.0, 1.0);
        float rockBumpStr = mix(1.15, 2.05, ss(0.14, 0.62, steepness));
        vec3 nRock = normalize(nGeo - gTan * rockBumpStr);

        // Macro & fine geological variation fields
        vec3 pScaled = vWPos * 5.2;
        vec2 dip = vec2(pScaled.x, pScaled.y + 0.31 * pScaled.x + 0.19 * pScaled.z);
        float wash = fdFbm(dip * 0.0028);
        float strataBand = fdFbm(dip * vec2(0.018, 0.074) + vec2(wash * 1.4));
        float fineStrata = fdNoise(dip * vec2(0.045, 0.22) + vec2(strataBand * 2.2));
        float fissure = mRidged(vec2(vWPos.x * 0.058 + vWPos.z * 0.038, vWPos.y * 0.022));
        float couloirGroove = mRidged(vec2(vWPos.x * 0.026 + vWPos.z * 0.018, vWPos.y * 0.0075));
        float screeNoise = fdFbm(vec2(vWPos.x * 0.12 + vWPos.z * 0.08, vWPos.y * 0.032));

        // 2. Photographic Alpine Snowpack:
        //    - Continuous luminous summit snowfields & hanging glaciers on upper ridges & bowls
        //    - Razor-thin crisp white snow bands catching horizontal granite strata shelves (NOT rounded cow spots!)
        //    - Long vertical snow-packed couloirs plunging down sheer dark cliff ribs!
        float aspectChill = -0.10 * dot(nGeo.xz, FD_SUN_DIR.xz);
        float snowline = 580.0 + (wash - 0.5) * 150.0 - vCurv * 210.0 - aspectChill * 105.0;
        float altSnow = ss(-65.0, 440.0, vRawY - snowline);
        float snowZone = ss(-150.0, 50.0, vRawY - snowline);

        // Macro continuous snow blanket on moderate slopes & upper bowls + razor-sharp horizontal strata snow ledges + vertical couloir streaks!
        float macroSlopeSnow = (nGeo.y - 0.50) + 0.58 * altSnow + 0.36 * ss(0.02, 0.30, vCurv);
        float strataShelf = pow(clamp(0.5 + 0.5 * sin(vWPos.y * 0.28 + vWPos.x * 0.055 + vWPos.z * 0.036 + wash * 4.5), 0.0, 1.0), 3.2);
        float cliffStrataSnow = (ss(0.54, 0.78, nRock.y) * 0.30 + strataShelf * 0.24) * (0.35 + 0.65 * fineStrata) * ss(0.08, 0.50, altSnow);
        float verticalChuteSnow = ss(0.48, 0.84, couloirGroove) * ss(0.30, 0.64, nGeo.y) * 0.28;
        // Wind-scoured bare dark knife-edge spines & vertical fractured ribs slicing crisply through the snow!
        float sharpRibScour = ss(-0.05, -0.38, vCurv) * (0.34 + 0.28 * steepness) + ss(0.54, 0.86, fissure) * 0.26 * steepness;
        float snowScore = macroSlopeSnow + cliffStrataSnow + verticalChuteSnow - sharpRibScour + 0.06 * (wash - 0.5);
        float snowMask = ss(-0.016, 0.024, snowScore) * snowZone;

        // Wind-sculpted sastrugi snow micro-ripples so snowfields show crisp tactile texture under low sun
        float sastrugi = (fdNoise(vec2(vWPos.x * 0.22 + vWPos.z * 0.14, vWPos.y * 0.32)) - 0.5) * 0.34;
        vec3 nSnow = normalize(nGeo - gTan * 0.22 + vec3(sastrugi * 0.16, 0.0, -sastrugi * 0.12));
        vec3 n = normalize(mix(nRock, nSnow, snowMask));

        // 3. 5-Layer Physical Alpine Material Albedo System
        // Layer A: High-Contrast Alpine Granite, Dark Basalt/Slate Cliffs & Stratified Mineral Veins
        vec3 darkSlate = vec3(0.042, 0.048, 0.060);
        vec3 alpineGranite = vec3(0.195, 0.186, 0.178);
        vec3 quartzBand = vec3(0.34, 0.32, 0.30);
        vec3 rustGneiss = vec3(0.22, 0.132, 0.078);
        vec3 rockAlb = mix(darkSlate, alpineGranite, clamp(0.18 + strataBand * 0.54 + fineStrata * 0.38, 0.0, 1.0));
        rockAlb = mix(rockAlb, rustGneiss, ss(0.56, 0.86, strataBand * 0.72 + wash * 0.35) * 0.42);
        rockAlb = mix(rockAlb, quartzBand, ss(0.76, 0.94, fineStrata * 0.65 + strataBand * 0.45) * 0.36);
        // Deep dark micro-crevice AO along fractured cliff cracks & strata overhangs!
        float crackAO = clamp(1.0 - ss(0.42, 0.88, fissure) * 0.64, 0.30, 1.0);
        rockAlb *= crackAO * (0.68 + 0.48 * clamp(h0 + 0.5, 0.0, 1.0));

        // Layer B: Loose Angular Scree & Talus Fans streaming beneath high cliffs
        vec3 screeAlb = mix(vec3(0.125, 0.120, 0.112), vec3(0.215, 0.194, 0.162), screeNoise);
        float screeMask = ss(220.0, 420.0, vRawY) * (1.0 - ss(680.0, 960.0, vRawY)) *
          ss(0.54, 0.78, nGeo.y) * (1.0 - ss(0.85, 0.96, nGeo.y)) * (0.45 + 0.55 * ss(-0.05, 0.25, vCurv));
        vec3 albedo = mix(rockAlb, screeAlb, screeMask * 0.65);

        // Layer C: Dense Sub-Alpine Conifer Forest Skirt + Protruding Granite Crag Outcrops (ZERO smooth mud hills!)
        float canopyStipple = fdNoise(vWPos.xz * 0.52 + vWPos.y * 0.12);
        float canopyCluster = fdFbm(vWPos.xz * 0.078 + vec2(3.1, -1.7));
        vec3 deepPine = vec3(0.018, 0.038, 0.020);
        vec3 oliveSpruce = vec3(0.062, 0.084, 0.032);
        vec3 autumnBreak = vec3(0.168, 0.108, 0.040);
        vec3 forestAlb = mix(deepPine, oliveSpruce, clamp(canopyCluster * 0.70 + canopyStipple * 0.52, 0.0, 1.0));
        forestAlb = mix(forestAlb, autumnBreak, ss(0.60, 0.88, canopyCluster) * 0.38);
        forestAlb *= (0.50 + 0.76 * canopyStipple);
        // Steep crags & convex rocky spurs punch cleanly through the treeline as dark exposed granite cliffs!
        float cragBreakout = ss(0.48, 0.76, nRock.y) * (1.0 - ss(-0.08, -0.32, vCurv) * 0.72);
        float treeLine = (1.0 - ss(295.0, 560.0, vRawY + (wash - 0.5) * 125.0 - vCurv * 70.0)) * cragBreakout;
        albedo = mix(albedo, forestAlb, treeLine * (1.0 - snowMask * 0.88));
        n = normalize(mix(n, normalize(nGeo + vec3(canopyStipple - 0.5, 0.0, canopyCluster - 0.5) * 0.68), treeLine * 0.72 * (1.0 - snowMask)));

        // Layer D: High-Albedo Alpine Snowpack & Glacial Blue Crevasse Ice
        float iceCrevasse = ss(0.06, 0.38, vCurv) * ss(0.44, 0.86, fissure) * ss(600.0, 1080.0, vRawY);
        vec3 snowAlb = mix(vec3(0.91, 0.94, 0.99), vec3(0.46, 0.74, 0.96), iceCrevasse * 0.52);
        snowAlb *= (0.94 + 0.10 * sastrugi);
        albedo = mix(albedo, snowAlb, snowMask);

        // 4. Dramatic Golden-Hour Alpenglow + Crisp Alpine Cobalt Shadows + GGX Snow Sparkle!
        float high = ss(240.0, 1320.0, vRawY);
        float cavAO = clamp(0.80 - vCurv * 0.24 - (1.0 - crackAO) * 0.40, 0.38, 1.06);
        float sunFaceGeo = dot(nGeo, FD_SUN_DIR);
        float macroShadow = ss(-0.10, 0.26, sunFaceGeo) * clamp(0.66 + 0.34 * ss(-0.22, 0.12, -vCurv), 0.42, 1.0);
        float nl = max(0.0, dot(n, FD_SUN_DIR)) * macroShadow;

        // Crisp cool sapphire-indigo alpine shadow skyfill + glacial blue subsurface bounce in shaded snow!
        float skyHemi = 0.20 + 0.58 * max(0.0, n.y) + 0.22 * high;
        vec3 coolShadow = mix(vec3(0.11, 0.19, 0.40), vec3(0.19, 0.42, 0.78), snowMask * 0.80);
        vec3 ambient = coolShadow * skyHemi * cavAO * 0.92;
        vec3 groundFill = vec3(0.056, 0.052, 0.068) * (0.55 + 0.65 * high);

        // Fiery Golden-Apricot Sunset Alpenglow grazing sunlit west-facing snow peaks & high granite walls!
        float westTurn = clamp(dot(n, normalize(vec3(-0.88, 0.24, -0.41))), 0.0, 1.0);
        float cap = ss(540.0, 1200.0, vRawY);
        vec3 alpenglow = vec3(1.62, 0.62, 0.24) * westTurn * macroShadow * high * (0.48 + 0.52 * nl);
        alpenglow += vec3(2.78, 1.08, 0.40) * cap * pow(westTurn, 1.28) * (0.35 + 0.65 * snowMask) * macroShadow;

        // Crisp GGX Snow Crystal Micro-Glint & Sunlit Facet Specular!
        vec3 H = normalize(V + FD_SUN_DIR);
        float ndh = max(0.0, dot(n, H));
        float snowSpec = (pow(ndh, 68.0) * 0.52 + pow(ndh, 16.0) * 0.13) * snowMask * macroShadow;
        float rockSpec = pow(ndh, 28.0) * 0.10 * (1.0 - snowMask) * (1.0 - treeLine) * macroShadow;
        vec3 specCol = vec3(2.00, 1.16, 0.54) * (snowSpec + rockSpec);

        vec3 fdCol = albedo * (ambient + groundFill + alpenglow + FD_SUN_COL * nl * 1.02) + specCol;

        // Crisp tropical-daylight alpine shading (when uForestDrive == 0 from south bay!)
        float dayNl = max(0.0, dot(n, uAirSunDir)) * ss(-0.16, 0.22, dot(nGeo, uAirSunDir));
        vec3 dayCol = albedo * (vec3(0.22, 0.38, 0.58) * (0.48 + 0.52 * n.y) * cavAO + vec3(1.38, 1.28, 1.15) * dayNl * 0.94);
        dayCol += vec3(0.95, 0.98, 1.0) * pow(max(0.0, dot(n, normalize(V + uAirSunDir))), 44.0) * snowMask * 0.30;
        dayCol = mix(dayCol, vec3(0.42, 0.66, 0.84), clamp(0.36 + 0.34 * exp(-max(0.0, vWPos.y - 24.0) * 0.016), 0.0, 0.78));

        // 5. Layered Physical Valley Mist & Golden Atmospheric Perspective!
        float u = max(0.0, dot(rd, FD_SUN_DIR));
        float a = length(rd - FD_SUN_DIR);
        float valleyMist = exp(-max(0.0, vWPos.y - 24.0) * 0.023);
        float distMist = 1.0 - exp(-max(0.0, dist - 140.0) * 0.00056);
        vec3 fdMistCol = vec3(0.16, 0.24, 0.40) * 0.42 + vec3(0.84, 0.46, 0.16) * (0.38 + 0.92 * pow(u, 5.0) + 1.85 * exp(-a * 5.2)) * 0.70;
        float hazeAmt = clamp(0.06 + 0.72 * valleyMist * (0.42 + 0.58 * distMist) + distMist * 0.32, 0.0, 0.86);
        vec3 sunsetOut = mix(fdCol, fdMistCol, hazeAmt);
        vec3 calmOut = mix(dayCol, sunsetOut, uForestDrive);
        vec3 stormMistCol = vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning;
        vec3 outCol = mix(calmOut, mix(fdCol * (0.22 + uLightning * 0.45), stormMistCol, 0.82), uStorm);
        fragColor = vec4(outCol, 1.0);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, geo, mat };
}

// ============================================================================
// 3B. 3D Sculpted Granite & Forested Mountain Overhang Cap over the Steel Bridge Tunnel
// ============================================================================
function buildTunnelMountainCap(sharedUniforms, xPortal, bBaseY) {
  const cz = BRIDGE_Z;
  const deckY = bBaseY + 0.12;
  const ySpring = deckY + 2.15;
  const xFront = xPortal - 0.50;
  const xBack = -65.0;
  const halfZ = 26.0;

  const rockN = (x, z) =>
    Math.sin(x * 0.11 + z * 0.09) * 1.45 +
    Math.cos(x * 0.23 - z * 0.19) * 0.78 +
    Math.sin(x * 0.41 + z * 0.37) * 0.36;

  // Analytic mountain surface elevation over the tunnel bore (x ∈ [xBack, xFront], |z - cz| <= halfZ):
  // Rises from concrete portal cornice (~20.8m) up into a craggy +46m pine-forested mountain peak,
  // while its North, South & West perimeter skirts plunge cleanly below okinawaHeight(x, z) (ZERO gaps or floating edges!).
  const tunnelCapTopY = (x, z) => {
    const ux = clamp((xFront - x) / (xFront - xBack), 0.0, 1.0); // 0 at portal front -> 1 at deep back
    const dz = z - cz;
    const adz = Math.abs(dz);
    const vz = clamp(adz / halfZ, 0.0, 1.0);
    const crownProfile = Math.cos(vz * Math.PI * 0.5);
    const ridgeRise = smoothstep(0.0, 0.58, ux) * (24.5 + 4.5 * Math.sin(dz * 0.08));
    const frontBrow = (deckY + 9.4) + smoothstep(0.0, 0.14, ux) * 3.8;
    const realTerrY = okinawaHeight(x, z);
    const peakY = Math.max(
      frontBrow + ridgeRise * (0.45 + 0.55 * crownProfile),
      lerp(frontBrow, realTerrY + 2.8, smoothstep(0.12, 0.52, ux) * (1.0 - smoothstep(0.72, 0.92, ux)))
    ) + rockN(x, z) * (0.6 + 1.2 * ux);
    // Blend outer North/South/West flanks cleanly beneath heightfield terrain so zero edges ever float!
    const sideTuck = smoothstep(0.46, 0.96, vz);
    const backTuck = smoothstep(0.78, 1.0, ux);
    const skirtT = Math.max(sideTuck, backTuck);
    const terrY = realTerrY - 2.4;
    const rawY = lerp(peakY, Math.min(peakY, terrY), skirtT * skirtT);
    // Strictly keep the rock roof cleanly ABOVE the inner concrete tunnel vault everywhere over the bore!
    const minRoof = adz < 7.8 && ux < 0.94 ? ySpring + 6.45 + smoothstep(0.04, 0.20, ux) * 1.6 : -10.0;
    return Math.max(rawY, minRoof);
  };

  const pos = [];
  const uv = [];
  const idx = [];

  // Part 1: Top Mountain Ridge Surface directly crowning the tunnel (x ∈ [xBack, xFront], z ∈ [cz - halfZ, cz + halfZ])
  const NU = 28;
  const NV = 30;
  const topBase = 0;
  for (let iu = 0; iu <= NU; iu++) {
    const u = iu / NU;
    const x = lerp(xFront, xBack, u);
    for (let iv = 0; iv <= NV; iv++) {
      const v = iv / NV;
      const dz = lerp(-halfZ, halfZ, v);
      const z = cz + dz;
      // Keep front cliff rim organic while keeping roof slope strictly faithful to tunnelCapTopY(x, z)
      const xWarp = iu === 0 ? Math.sin(dz * 0.28) * 0.35 : 0.0;
      const y = tunnelCapTopY(x, z);
      pos.push(x + xWarp, y, z);
      uv.push(u, v);
    }
  }
  const strideV = NV + 1;
  for (let iu = 0; iu < NU; iu++) {
    for (let iv = 0; iv < NV; iv++) {
      const a = topBase + iu * strideV + iv;
      const b = a + 1;
      const c = a + strideV;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }

  // Part 2: East Blasted Granite Cliff Face at x ≈ xFront WITH Exact Horseshoe Arch Cutout around the Tunnel Portal!
  // Inner ring (r = 5.35m) tucks tightly behind the 6.25m concrete portal arch ring (ZERO gap, ZERO blocking inside bore!);
  // Outer ring expands cleanly to meet the front edge of Part 1 above & plunges below ground on the South/North flanks!
  const faceBase = pos.length / 3;
  const NA = 26;
  const NR = 6;
  for (let ir = 0; ir <= NR; ir++) {
    const sr = ir / NR;
    for (let ia = 0; ia <= NA; ia++) {
      const f = ia / NA; // 0 = South low -> 0.5 = Crown -> 1 = North low
      const ang = lerp(-0.18 * Math.PI, 1.18 * Math.PI, f);
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      // Inner arch ring tucked snugly behind concrete portal face
      const rIn = 5.30;
      const zIn = cz - ca * rIn;
      const yIn = ySpring + sa * rIn;
      const xIn = xPortal - 1.15;

      // Outer perimeter wrapping smoothly from South cliff skirt -> Top Mountain Roof edge -> North cliff skirt
      let zOut, yOut;
      if (f < 0.16) {
        const k = f / 0.16;
        zOut = cz - halfZ;
        yOut = lerp(deckY - 12.0, tunnelCapTopY(xFront, cz - halfZ), k);
      } else if (f > 0.84) {
        const k = (f - 0.84) / 0.16;
        zOut = cz + halfZ;
        yOut = lerp(tunnelCapTopY(xFront, cz + halfZ), deckY - 12.0, k);
      } else {
        const k = (f - 0.16) / 0.68;
        zOut = cz + lerp(-halfZ, halfZ, k);
        yOut = tunnelCapTopY(xFront, zOut);
      }
      const xOut = xFront + Math.sin((zOut - cz) * 0.28) * 0.35;

      const ease = Math.pow(sr, 0.88);
      const z = lerp(zIn, zOut, ease);
      const y = lerp(yIn, yOut, ease);
      // Organic rock-cut granite relief recessed slightly behind the concrete portal brow (ZERO jagged edge overhang!)
      const crag = Math.sin(sr * Math.PI) * (0.55 * Math.sin(ang * 5.2 + sr * 4.0) + 0.35 * Math.cos(z * 0.42 - y * 0.26));
      const x = lerp(xIn, xOut, ease) + crag;
      pos.push(x, y, z);
      uv.push(sr, f);
    }
  }
  const strideA = NA + 1;
  // Wind triangles cleanly outward toward +X (East, facing sunlit bridge!) so normals & lighting match the mountain cliff!
  for (let ir = 0; ir < NR; ir++) {
    for (let ia = 0; ia < NA; ia++) {
      const a = faceBase + ir * strideA + ia;
      const b = a + 1;
      const c = a + strideA;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();

  const mat = attachSharedUniforms(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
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
        ${FOREST_COMMON_GLSL}
        in vec3 vWPos;
        in vec3 vNorm;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec3 p = vWPos;
          vec3 n = normalize(vNorm);
          if (!gl_FrontFacing) n = -n;
          vec3 V = normalize(uCamPos - p);
          vec3 sunDir = normalize(mix(uAirSunDir, FD_SUN_DIR, uForestDrive));
          vec3 sunCol = mix(vec3(1.85, 1.52, 1.15), FD_SUN_COL, uForestDrive);
          vec3 skyCol = mix(vec3(0.32, 0.48, 0.66), FD_SKY_COL, uForestDrive);

          float gN = fdFbm(p.zy * 0.14 + vec2(p.x * 0.08, 0.0));
          float fine = fdFbm(p.xz * 0.42 + p.y * 0.25);
          float strata = 0.5 + 0.5 * sin(p.y * 1.15 + gN * 5.2);

          // Rugged stratified volcanic granite cliff face transitioning to lush emerald pine-forest slope on top!
          vec3 darkRock = vec3(0.068, 0.072, 0.074);
          vec3 midRock = vec3(0.145, 0.140, 0.132);
          vec3 warmCliff = vec3(0.185, 0.150, 0.115);
          vec3 rockCol = mix(darkRock, midRock, gN * 0.62 + strata * 0.38);
          rockCol = mix(rockCol, warmCliff, ss(0.55, 0.85, gN) * 0.32);
          rockCol *= 0.68 + 0.58 * fine;

          float up = clamp(n.y, 0.0, 1.0);
          float moss = ss(0.26, 0.72, up + (gN - 0.5) * 0.48) * ss(14.0, 22.0, p.y);
          vec3 forestMoss = mix(vec3(0.024, 0.058, 0.015), vec3(0.095, 0.148, 0.032), clamp(fine * 0.7 + gN * 0.5 - 0.15, 0.0, 1.0));
          vec3 loam = mix(forestMoss, vec3(0.20, 0.11, 0.032), ss(0.54, 0.86, gN) * 0.42);
          vec3 col = mix(rockCol, loam, moss * 0.88);

          float ndl = max(dot(n, sunDir), 0.0);
          float ao = clamp(0.48 + 0.52 * up * (0.55 + 0.45 * gN), 0.38, 1.0);
          vec3 skyAmb = mix(FD_EARTH_COL * 1.45, skyCol * 1.22, n.y * 0.5 + 0.5);
          vec3 H = normalize(V + sunDir);
          float spec = pow(max(dot(n, H), 0.0), 18.0) * (1.0 - moss * 0.8) * 0.09;
          vec3 lit = col * (skyAmb * (0.72 + 0.55 * ao) + sunCol * ndl * (0.56 + 0.44 * ao)) + sunCol * spec;
          fragColor = vec4(applyForestMist(lit, p), 1.0);
        }
      `,
    }),
    sharedUniforms
  );

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, geo, mat, tunnelCapTopY };
}

// ============================================================================
// 4. Lakeside Forest Highway, Guardrails, Reflector Posts, Pier, Arched Bridge & Mountain Tunnel
// ============================================================================
function buildScenicHighwayAndBridge(sharedUniforms) {
  const group = new THREE.Group();

  // Exact C1-continuous Alpine Mountain Highway -> wide R=16m quarter-circle turn -> Grand Arched Steel Bridge
  // -> straight 38.3m INSIDE the Illuminated 3D Mountain Tunnel!
  // Quarter-circle center = (10.5, -434.0), radius = 16.0m:
  //   θ = 0    -> (26.5, -434.0), tangent (0, -1) matching forestRoadX(-434) = 26.5 with dX/dz = 0!
  //   θ = π/2  -> (10.5, -450.0), tangent (-1, 0) matching Steel Bridge East Abutment bEastX = +10.5!
  const turnCx = 10.5;
  const turnCz = -434.0;
  const turnR = 16.0;
  const bEastX = turnCx; // +10.5 (cleanly onshore East of river edge x=+6.8; bridge starts strictly AFTER the turn!)
  const bWestX = -22.2;  // Exact North Mountain Tunnel Portal entrance (continuous 420m bore continues from here!)
  const bBaseY = forestRoadY(BRIDGE_Z); // 10.88m (smoothly level all around the R=16m turn!)

  // Arc-length proportional parameterization so highway, R=16m curve & Steel Bridge have uniform vertex spacing!
  // Highway (z=-163.5 -> -434): ~277m (0.00..0.82), Quarter-Circle Turn: 25.1m (0.82..0.90), Steel Bridge: 32.7m (0.90..1.00)
  const sampleRoad = (t) => {
    if (t <= 0.82) {
      const u = t / 0.82;
      const z = lerp(-163.5, turnCz, u);
      return new THREE.Vector3(forestRoadX(z), forestRoadY(z), z);
    }
    if (t <= 0.90) {
      const u = (t - 0.82) / 0.08;
      const ang = u * Math.PI * 0.5;
      const x = turnCx + Math.cos(ang) * turnR;
      const z = turnCz - Math.sin(ang) * turnR;
      return new THREE.Vector3(x, bBaseY, z);
    }
    const u = (t - 0.90) / 0.10;
    const x = lerp(bEastX, bWestX, u);
    const y = bBaseY + Math.sin(u * Math.PI) * 1.05;
    return new THREE.Vector3(x, y, BRIDGE_Z);
  };

  // Sample dense points directly from analytic C1 spline (ZERO CatmullRom overshoot at tangent joins!)
  const segs = 240;
  const halfW = 3.78; // Exact road::edge = 3.78m from route.hpp!
  const rPos = [];
  const rNorm = [];
  const rUv = [];
  const rTun = [];
  const rIdx = [];
  const roadSpine = [];
  let accDist = 0;
  let prevP = sampleRoad(0);
  const up = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3();
  const roadPtsForCurve = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = sampleRoad(t);
    const pPrev = sampleRoad(Math.max(0.0, t - 0.0015));
    const pNext = sampleRoad(Math.min(1.0, t + 0.0015));
    const tan = new THREE.Vector3().subVectors(pNext, pPrev).normalize();
    if (i > 0) accDist += p.distanceTo(prevP);
    prevP = p;
    right.crossVectors(tan, up).normalize();
    if (i % 4 === 0 || i === segs) roadPtsForCurve.push(p.clone());

    const onBridge = t >= 0.90;
    const onTurn = t > 0.82 && t < 0.90;
    const pL = p.clone().addScaledVector(right, -halfW);
    const pR = p.clone().addScaledVector(right, halfW);
    const deckY = onBridge ? p.y + 0.12 : p.y + 0.14;
    roadSpine.push({ p: new THREE.Vector3(p.x, deckY, p.z), right: right.clone(), tan: tan.clone(), t, onBridge, onTurn });

    const k = rPos.length / 3;
    rPos.push(pL.x, deckY, pL.z, pR.x, deckY, pR.z);
    rNorm.push(0, 1, 0, 0, 1, 0);
    rUv.push(-halfW, accDist, halfW, accDist);
    rTun.push(0.0, 0.0);
    if (i < segs) {
      rIdx.push(k, k + 3, k + 1, k, k + 2, k + 3);
    }
  }
  const roadCurve = new THREE.CatmullRomCurve3(roadPtsForCurve, false, 'centripetal', 0.5);
  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
  roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(rNorm, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
  roadGeo.setAttribute('aTunnel', new THREE.Float32BufferAttribute(rTun, 1));
  roadGeo.setIndex(rIdx);
  const roadMat = createAsphaltRoadMaterial(sharedUniforms);
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.frustumCulled = false;
  group.add(roadMesh);

  const sampleRoadFrame = (t) => {
    const fi = clamp(t * segs, 0, segs);
    const i0 = Math.floor(fi);
    const i1 = Math.min(segs, i0 + 1);
    const frac = fi - i0;
    const s0 = roadSpine[i0];
    const s1 = roadSpine[i1];
    return {
      p: new THREE.Vector3().lerpVectors(s0.p, s1.p, frac),
      right: new THREE.Vector3().lerpVectors(s0.right, s1.right, frac).normalize(),
      tan: new THREE.Vector3().lerpVectors(s0.tan, s1.tan, frac).normalize(),
    };
  };

  // 2. Continuous Sloped Road Embankment, Posts, Guardrails, Bridge, Mountain Tunnel, Pier & Boathouse
  const acc = createMeshAccumulator();
  const cedar = [0.20, 0.135, 0.088];
  const iron = [0.22, 0.24, 0.26];
  const darkIron = [0.10, 0.11, 0.13];
  const stone = [0.20, 0.195, 0.185];
  const concrete = [0.28, 0.275, 0.265];
  const darkConcrete = [0.11, 0.115, 0.12];
  const amberRefl = [0.92, 0.44, 0.04];
  const whiteRefl = [0.88, 0.90, 0.86];
  const warmGlow = [1.0, 0.62, 0.22];
  const tunnelLampGlow = [1.0, 0.58, 0.18];
  const greenBeacon = [0.16, 0.92, 0.42];

  // Continuous SMOOTH PITCHED stone retaining embankment along lakeside highway (z <= -163.5):
  // Follows exact sloped road grade (top edge cleanly -0.18m below asphalt -> ZERO horizontal stair steps poking through pavement!)
  const curbW = halfW + 0.24;
  const skirtDepth = 5.2;
  let embU = 0;
  for (let i = 0; i < segs; i++) {
    const s0 = roadSpine[i];
    const s1 = roadSpine[i + 1];
    if (s0.onBridge || s1.onBridge) continue;
    const dLen = s0.p.distanceTo(s1.p);
    const u0 = embU;
    embU += dLen;
    const u1 = embU;

    const l0Top = s0.p.clone().addScaledVector(s0.right, -curbW); l0Top.y -= 0.18;
    const l1Top = s1.p.clone().addScaledVector(s1.right, -curbW); l1Top.y -= 0.18;
    const l0Bot = l0Top.clone(); l0Bot.y -= skirtDepth;
    const l1Bot = l1Top.clone(); l1Bot.y -= skirtDepth;

    const r0Top = s0.p.clone().addScaledVector(s0.right, curbW); r0Top.y -= 0.18;
    const r1Top = s1.p.clone().addScaledVector(s1.right, curbW); r1Top.y -= 0.18;
    const r0Bot = r0Top.clone(); r0Bot.y -= skirtDepth;
    const r1Bot = r1Top.clone(); r1Bot.y -= skirtDepth;

    const nL = s0.right.clone().negate();
    const nR = s0.right.clone();
    // Left creek-facing retaining wall + right hillside retaining wall
    acc.addQuad(l0Bot, l1Bot, l1Top, l0Top, nL, u0, 0, u1, skirtDepth, stone, 6, 0.72);
    acc.addQuad(r1Bot, r0Bot, r0Top, r1Top, nR, u0, 0, u1, skirtDepth, stone, 6, 0.68);
  }

  // A. Exact roadworks.cpp Wooden Reflector Delineator Posts + Beveled Cedar-and-Steel Guardrails
  // (Smoothly hugging BOTH sides of the sweeping R=16m turn & Steel Bridge, terminating cleanly at the Mountain Tunnel Portal!)
  let prevRailL = null;
  let prevRailR = null;
  for (let i = 0; i <= 140; i++) {
    const t = i / 140;
    const frame = sampleRoadFrame(t);
    const p = frame.p;
    const rVec = frame.right;
    const inTunnel = p.x < bWestX + 0.8 && Math.abs(p.z - BRIDGE_Z) < 4.5;
    if (inTunnel) {
      prevRailL = null;
      prevRailR = null;
      continue;
    }
    const onBridge = t >= 0.90;
    const onTurn = t > 0.815 && t < 0.90;
    const onApproach = t >= 0.68 && t <= 0.815;

    // Roadside wooden delineator posts with white/amber prismatic reflector band (exact cover.jpg foreground!)
    if (!onBridge && !onTurn && i % 5 === 1) {
      const mpR = p.clone().addScaledVector(rVec, halfW + 0.56);
      acc.addBeam(mpR.x, mpR.y - 0.3, mpR.z, mpR.x, mpR.y + 0.96, mpR.z, 0.12, 0.12, cedar, 4, 0.84);
      acc.addBox(mpR.x, mpR.y + 0.82, mpR.z, 0.135, 0.16, 0.135, 0, 0, 0, whiteRefl, 7, 1.0);
    }
    if (!onBridge && !onTurn && !onApproach && i % 8 === 2) {
      const mpL = p.clone().addScaledVector(rVec, -(halfW + 0.42));
      acc.addBeam(mpL.x, mpL.y - 0.3, mpL.z, mpL.x, mpL.y + 0.78, mpL.z, 0.11, 0.11, cedar, 4, 0.84);
      acc.addBox(mpL.x, mpL.y + 0.66, mpL.z, 0.125, 0.13, 0.125, 0, 0, 0, amberRefl, 7, 1.0);
    }

    // Cedar-and-steel guardrails along uphill approach, sweeping R=16m turn & Steel Bridge up to tunnel mouth
    if (onApproach || onTurn || onBridge) {
      const rpL = p.clone().addScaledVector(rVec, -(halfW + 0.26)).add(new THREE.Vector3(0, 0.90, 0));
      if (prevRailL) {
        acc.addBeam(prevRailL.x, prevRailL.y, prevRailL.z, rpL.x, rpL.y, rpL.z, 0.18, 0.26, cedar, 4, 0.90);
        acc.addBeam(prevRailL.x, prevRailL.y - 0.22, prevRailL.z, rpL.x, rpL.y - 0.22, rpL.z, 0.06, 0.16, iron, 5, 0.85);
      }
      if (i % 2 === 0) {
        acc.addBeam(rpL.x, rpL.y - 1.2, rpL.z, rpL.x, rpL.y + 0.16, rpL.z, 0.22, 0.22, cedar, 4, 0.82);
        if (i % 4 === 0) acc.addBox(rpL.x, rpL.y + 0.02, rpL.z, 0.24, 0.10, 0.14, 0, 0, 0, amberRefl, 7, 1.0);
      }
      prevRailL = rpL;
    } else {
      prevRailL = null;
    }

    const inCarriageGap = onTurn && t >= 0.862 && t <= 0.896;
    if ((onTurn || onBridge) && !inCarriageGap) {
      const rpR = p.clone().addScaledVector(rVec, halfW + 0.26).add(new THREE.Vector3(0, 0.90, 0));
      if (prevRailR) {
        acc.addBeam(prevRailR.x, prevRailR.y, prevRailR.z, rpR.x, rpR.y, rpR.z, 0.18, 0.26, cedar, 4, 0.90);
        acc.addBeam(prevRailR.x, prevRailR.y - 0.22, prevRailR.z, rpR.x, rpR.y - 0.22, rpR.z, 0.06, 0.16, iron, 5, 0.85);
      }
      if (i % 2 === 0 || !prevRailR) acc.addBeam(rpR.x, rpR.y - 1.2, rpR.z, rpR.x, rpR.y + 0.16, rpR.z, 0.22, 0.22, cedar, 4, 0.82);
      prevRailR = rpR;
    } else {
      prevRailR = null;
    }
  }

  // B. Ochre Diamond Winding-Road Sign (roadworks.cpp curveSign() + curveMark()!)
  for (const st of [0.30, 0.64]) {
    const fS = sampleRoadFrame(st);
    const sPos = fS.p.clone().addScaledVector(fS.right, halfW + 0.95);
    const yaw = Math.atan2(fS.tan.x, fS.tan.z);
    acc.addBeam(sPos.x, sPos.y - 0.3, sPos.z, sPos.x, sPos.y + 2.35, sPos.z, 0.09, 0.09, iron, 5, 0.88);
    acc.addBox(sPos.x, sPos.y + 2.35, sPos.z, 0.84, 0.84, 0.04, yaw, 0, Math.PI * 0.25, [0.76, 0.42, 0.02], 8, 1.0);
  }

  // C. Grand Arched Steel-Timber Bridge spanning northern gorge at z = -450 straight into the Mountain Tunnel Portal!
  const bSpan = bEastX - bWestX;
  const bDeckY = (f) => bBaseY + Math.sin(f * Math.PI) * 1.05;
  // East stone bridge abutment pier & West tunnel-mouth substructure pier (caps cleanly below deckY so pavement stays 100% unbroken!)
  acc.addBox(bEastX + 2.4, 3.45, BRIDGE_Z, 5.2, 14.0, halfW * 2.35, 0, 0, 0, stone, 6, 0.78);
  acc.addBox(bEastX + 2.4, bBaseY - 0.58, BRIDGE_Z, 5.6, 0.75, halfW * 2.55, 0, 0, 0, stone, 6, 0.90);
  acc.addBox(bWestX - 2.0, 3.45, BRIDGE_Z, 5.6, 14.0, halfW * 2.75, 0, 0, 0, stone, 6, 0.74);
  acc.addBox(bWestX - 2.0, bBaseY - 0.58, BRIDGE_Z, 6.2, 0.75, halfW * 2.95, 0, 0, 0, stone, 6, 0.86);

  const archSteps = 24;
  for (const side of [-1, 1]) {
    const zSide = BRIDGE_Z + side * (halfW + 0.44);
    let prevDeck = null;
    let prevArch = null;
    for (let k = 0; k <= archSteps; k++) {
      const f = k / archSteps;
      const x = lerp(bEastX, bWestX, f);
      const yDeck = bDeckY(f);
      const deckPt = new THREE.Vector3(x, yDeck - 0.42, zSide);
      const archLift = Math.sin(f * Math.PI) * 12.2;
      const archPt = new THREE.Vector3(x, yDeck + archLift - 0.35, zSide);
      if (prevDeck) {
        acc.addBeam(prevDeck.x, prevDeck.y, prevDeck.z, deckPt.x, deckPt.y, deckPt.z, 0.46, 0.82, darkIron, 5, 0.82);
        acc.addBeam(prevArch.x, prevArch.y, prevArch.z, archPt.x, archPt.y, archPt.z, 0.56, 0.66, iron, 5, 0.90);
      }
      if (k > 1 && k < archSteps - 1 && k % 2 === 0) {
        acc.addBeam(deckPt.x, deckPt.y + 0.25, deckPt.z, archPt.x, archPt.y, archPt.z, 0.13, 0.13, iron, 5, 0.86);
        if (side === 1 && archLift > 5.0) {
          const oppZ = BRIDGE_Z - (halfW + 0.44);
          acc.addBeam(archPt.x, archPt.y, archPt.z, archPt.x, archPt.y, oppZ, 0.34, 0.34, darkIron, 5, 0.86);
        }
      }
      if (k === 5 || k === 12 || k === 19) {
        acc.addBeam(x, yDeck + 0.8, zSide, x, yDeck + 4.2, zSide, 0.14, 0.14, darkIron, 5, 0.86);
        const lampZ = zSide - side * 0.85;
        acc.addBeam(x, yDeck + 4.15, zSide, x, yDeck + 4.15, lampZ, 0.10, 0.10, darkIron, 5, 0.86);
        acc.addBox(x, yDeck + 4.0, lampZ, 0.38, 0.24, 0.56, 0, 0, 0, warmGlow, 9, 1.0);
      }
      prevDeck = deckPt;
      prevArch = archPt;
    }
  }
  for (let k = 0; k < 14; k++) {
    const fMid = (k + 0.5) / 14;
    acc.addBox(lerp(bEastX, bWestX, fMid), bDeckY(fMid) - 0.28, BRIDGE_Z, bSpan / 14 + 0.25, 0.55, halfW * 2.15, 0, 0, 0, darkIron, 5, 0.74);
  }

  // C2. GRAND 3D MOUNTAIN TUNNEL PORTAL & 38.3m ILLUMINATED BARREL VAULT (Steel Bridge drives directly inside!)
  const tDeckY = bBaseY + 0.12;
  const ySpring = tDeckY + 2.15;
  const rIn = 4.90;
  const rOut = 6.35;
  const portalX = bWestX; // -22.2

  // 1) Heavy Cut-Stone & Concrete Portal Pilasters, Voussoir Arch Ring, Keystone & Overhanging Cornice Parapet
  for (const s of [-1, 1]) {
    // Main flanking portal piers
    acc.addBox(portalX - 0.5, tDeckY + 0.85, BRIDGE_Z + s * 5.62, 2.2, 4.4, 1.65, 0, 0, 0, concrete, 6, 0.84);
    // Splayed granite retaining wing-walls anchoring portal firmly into the West Valley cliff face
    acc.addBox(portalX + 0.5, tDeckY + 2.2, BRIDGE_Z + s * 8.2, 2.6, 8.8, 4.2, s * 0.36, 0, 0, stone, 6, 0.76);
    acc.addBox(portalX - 0.6, tDeckY + 4.6, BRIDGE_Z + s * 7.2, 2.2, 7.2, 2.4, 0, 0, 0, concrete, 6, 0.80);
    // High-contrast amber/black portal clearance chevron strips on inner piers
    for (let h = 0; h < 3; h++) {
      acc.addBox(portalX + 0.62, tDeckY + 0.85 + h * 0.62, BRIDGE_Z + s * 4.92, 0.08, 0.28, 0.42, 0, 0, 0, amberRefl, 7, 1.0);
    }
  }
  // Radiating concrete/granite portal arch voussoirs (18 beveled segments spanning θ = 0..π)
  const archSegs = 18;
  for (let k = 0; k < archSegs; k++) {
    const aMid = ((k + 0.5) / archSegs) * Math.PI;
    const rMid = (rIn + rOut) * 0.5;
    const vz = BRIDGE_Z - Math.cos(aMid) * rMid;
    const vy = ySpring + Math.sin(aMid) * rMid;
    const segArc = (Math.PI / archSegs) * rOut * 1.12;
    const isKeystone = k === Math.floor(archSegs / 2) || k === Math.floor(archSegs / 2) - 1;
    const thickX = isKeystone ? 2.45 : 2.15;
    const radH = isKeystone ? (rOut - rIn) + 0.38 : (rOut - rIn) + 0.08;
    acc.addBox(portalX - 0.45, vy, vz, thickX, radH, segArc, 0, aMid - Math.PI * 0.5, 0, isKeystone ? stone : concrete, 6, isKeystone ? 0.94 : 0.86);
  }
  // Upper portal headwall spandrel + heavy projecting top coping cornice parapet
  acc.addBox(portalX - 0.65, ySpring + rIn + 1.85, BRIDGE_Z, 2.3, 2.2, 16.4, 0, 0, 0, concrete, 6, 0.84);
  acc.addBox(portalX - 0.35, ySpring + rIn + 2.95, BRIDGE_Z, 3.0, 0.62, 17.2, 0, 0, 0, stone, 6, 0.92);
  // Portal lane-open glowing emerald beacons & warm amber portal arch floodlights
  for (const s of [-1, 1]) {
    acc.addBox(portalX + 0.64, ySpring + rIn + 1.35, BRIDGE_Z + s * 1.95, 0.22, 0.52, 0.52, 0, 0, 0, darkIron, 5, 0.90);
    acc.addBox(portalX + 0.78, ySpring + rIn + 1.35, BRIDGE_Z + s * 1.95, 0.08, 0.34, 0.34, 0, 0, 0, greenBeacon, 9, 1.0);
  }
  acc.addBox(portalX + 0.72, ySpring + rIn + 1.35, BRIDGE_Z, 0.14, 0.65, 2.5, 0, 0, 0, [0.10, 0.24, 0.16], 5, 0.92);

  // 2) Continuous 420m 3D Illuminated Underground Tunnel Bore connecting North Portal <-> West Portal
  //    is built seamlessly in buildCoastalLoopConnectors() — ZERO dead-end bulkhead!

  // 3) Seamless 3D Sculpted Granite & Pine-Forested Mountain Overhang Cap roofing over the Tunnel Bore
  const tunnelCap = buildTunnelMountainCap(sharedUniforms, portalX, bBaseY);
  group.add(tunnelCap.mesh);

  // D. Lakeside Timber Expedition Pier & A-Frame Cedar Boathouse (z = -182, solidly anchored into East bank
  //    and synced 1:1 with EXPEDITION_PIER_BOUNDS so the trawler docks cleanly alongside & NEVER clips through!)
  const pierZ = 0.5 * (EXPEDITION_PIER_BOUNDS.minZ + EXPEDITION_PIER_BOUNDS.maxZ);
  const pierMinX = EXPEDITION_PIER_BOUNDS.minX;
  const pierMaxX = EXPEDITION_PIER_BOUNDS.maxX;
  const pierLen = pierMaxX - pierMinX;
  const pierWidth = EXPEDITION_PIER_BOUNDS.maxZ - EXPEDITION_PIER_BOUNDS.minZ;
  const pierCenterX = 0.5 * (pierMinX + pierMaxX);
  const pierY = EXPEDITION_PIER_BOUNDS.deckY;
  // Main timber deck extending firmly into the grassy East bank (x = 27.2) -> mooring face at x = 16.4
  acc.addBox(pierCenterX, pierY, pierZ, pierLen, 0.34, pierWidth, 0, 0, 0, cedar, 4, 0.86);
  // Heavy dark timber bumper rub-rail & fenders along the West mooring edge (x = 16.4)
  acc.addBox(pierMinX - 0.08, pierY - 0.08, pierZ, 0.22, 0.42, pierWidth + 0.12, 0, 0, 0, darkIron, 5, 0.80);
  // Sturdy cedar pilings driven deep into the riverbed & bank
  for (const px of [pierMinX + 0.45, pierMinX + 4.4, pierMaxX - 2.2]) {
    for (const pz of [pierZ - 2.75, pierZ + 2.75]) {
      acc.addBeam(px, -5.5, pz, px, pierY + 1.15, pz, 0.34, 0.34, cedar, 4, 0.76);
    }
  }
  // Twin glowing warm harbor lanterns crowning the West mooring bollards
  for (const pz of [pierZ - 2.75, pierZ + 2.75]) {
    acc.addBeam(pierMinX + 0.55, pierY + 0.10, pz, pierMinX + 0.55, pierY + 3.05, pz, 0.15, 0.15, darkIron, 5, 0.85);
    acc.addBox(pierMinX + 0.55, pierY + 3.15, pz, 0.44, 0.50, 0.44, 0, 0, 0, warmGlow, 9, 1.0);
  }
  // A-frame Cedar Boathouse tucked firmly on the East bank opposite the pier
  const bhX = forestRoadX(pierZ) + 8.6;
  const bhY = forestRoadY(pierZ);
  acc.addBox(bhX, bhY - 0.8, pierZ, 6.2, 2.4, 8.2, 0, 0, 0, stone, 6, 0.78);
  acc.addBox(bhX, bhY + 2.1, pierZ, 5.4, 3.6, 7.6, 0, 0, 0, cedar, 4, 0.84);
  acc.addBox(bhX - 1.6, bhY + 4.6, pierZ, 4.0, 0.24, 8.8, 0, 0, 0.56, darkIron, 5, 0.88);
  acc.addBox(bhX + 1.6, bhY + 4.6, pierZ, 4.0, 0.24, 8.8, 0, 0, -0.56, darkIron, 5, 0.88);
  for (const wz of [pierZ - 2.1, pierZ, pierZ + 2.1]) {
    acc.addBox(bhX - 2.74, bhY + 2.2, wz, 0.14, 1.5, 1.38, 0, 0, 0, warmGlow, 9, 1.0);
  }

  const archGeo = acc.build();
  const archMat = createForestMaterial(sharedUniforms, { instanced: false, windSway: 0.0 });
  const archMesh = new THREE.Mesh(archGeo, archMat);
  archMesh.frustumCulled = false;
  group.add(archMesh);

  return {
    group,
    roadCurve,
    roadMat,
    archMat,
    tunnelCapTopY: tunnelCap.tunnelCapTopY,
    disposables: [roadGeo, roadMat, archGeo, archMat, tunnelCap.geo, tunnelCap.mat],
  };
}

// ============================================================================
// 4B. Full Island Circuit Connectors:
//  1) East Coastal Headland Road (Coastal Trail East -> Vermilion-Red Creek-Mouth Arch Bridge -> Piscine & Forest Highway!)
//  2) West Mountain Tunnel Exit Portal + 34m Illuminated Bore + 3D Mountain Cap + West Pass Road -> Coastal Trail West!
// ============================================================================
function buildCoastalLoopConnectors(sharedUniforms, roadMat, archMat) {
  const group = new THREE.Group();
  const disposables = [];
  const acc = createMeshAccumulator();

  const cedar = [0.20, 0.135, 0.088];
  const iron = [0.22, 0.24, 0.26];
  const darkIron = [0.10, 0.11, 0.13];
  const stone = [0.21, 0.205, 0.195];
  const concrete = [0.28, 0.275, 0.265];
  const darkConcrete = [0.11, 0.115, 0.12];
  const vermilion = [0.78, 0.12, 0.085];
  const darkRed = [0.46, 0.065, 0.052];
  const amberRefl = [0.92, 0.44, 0.04];
  const whiteRefl = [0.88, 0.90, 0.86];
  const warmGlow = [1.0, 0.62, 0.22];
  const tunnelLampGlow = [1.0, 0.58, 0.18];
  const greenBeacon = [0.16, 0.92, 0.42];
  const up = new THREE.Vector3(0, 1, 0);

  // Reusable ribbon + sloped retaining wall + cedar/steel guardrail builder (ZERO stair steps on any slope!)
  const addRoadRibbon = (sampleFn, count, halfWFn, {
    embankment = true,
    railL = true,
    railR = true,
    skipRailStart = 0,
    skipRailEnd = count,
    skipRailLStart = skipRailStart,
    skipRailRStart = skipRailStart,
    embStart = 0,
    embEnd = count,
    skirtDepth = 4.2,
  } = {}) => {
    const rPos = [], rNorm = [], rUv = [], rTun = [], rIdx = [];
    const spine = [];
    let accD = 0;
    let prev = null;
    for (let i = 0; i <= count; i++) {
      const u = i / count;
      const raw = sampleFn(u);
      const p = new THREE.Vector3(raw.x, raw.y + 0.14, raw.z);
      const uP = Math.max(0, u - 0.005);
      const uN = Math.min(1, u + 0.005);
      const a = sampleFn(uP);
      const b = sampleFn(uN);
      const tan = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize();
      if (tan.lengthSq() < 1e-4) tan.set(1, 0, 0);
      const right = new THREE.Vector3().crossVectors(tan, up).normalize();
      if (prev) accD += p.distanceTo(prev);
      prev = p;
      const hw = typeof halfWFn === 'function' ? halfWFn(u) : halfWFn;
      const pL = p.clone().addScaledVector(right, -hw);
      const pR = p.clone().addScaledVector(right, hw);
      spine.push({ p, right, tan, hw, d: accD });
      const k = rPos.length / 3;
      rPos.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
      rNorm.push(0, 1, 0, 0, 1, 0);
      rUv.push(-hw, accD, hw, accD);
      rTun.push(0.0, 0.0);
      if (i < count) rIdx.push(k, k + 3, k + 1, k, k + 2, k + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(rNorm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
    g.setAttribute('aTunnel', new THREE.Float32BufferAttribute(rTun, 1));
    g.setIndex(rIdx);
    const m = new THREE.Mesh(g, roadMat);
    m.frustumCulled = false;
    group.add(m);
    disposables.push(g);

    // Continuous sloped stone retaining embankment cleanly -0.18m below sloped asphalt
    if (embankment) {
      for (let i = Math.max(0, embStart); i < Math.min(count, embEnd); i++) {
        const s0 = spine[i];
        const s1 = spine[i + 1];
        const l0T = s0.p.clone().addScaledVector(s0.right, -(s0.hw + 0.22)); l0T.y -= 0.18;
        const l1T = s1.p.clone().addScaledVector(s1.right, -(s1.hw + 0.22)); l1T.y -= 0.18;
        const l0B = l0T.clone(); l0B.y -= skirtDepth;
        const l1B = l1T.clone(); l1B.y -= skirtDepth;
        const r0T = s0.p.clone().addScaledVector(s0.right, s0.hw + 0.22); r0T.y -= 0.18;
        const r1T = s1.p.clone().addScaledVector(s1.right, s1.hw + 0.22); r1T.y -= 0.18;
        const r0B = r0T.clone(); r0B.y -= skirtDepth;
        const r1B = r1T.clone(); r1B.y -= skirtDepth;
        acc.addQuad(l0B, l1B, l1T, l0T, s0.right.clone().negate(), s0.d, 0, s1.d, skirtDepth, stone, 6, 0.74);
        acc.addQuad(r1B, r0B, r0T, r1T, s0.right.clone(), s0.d, 0, s1.d, skirtDepth, stone, 6, 0.70);
      }
    }

    let prevL = null;
    let prevR = null;
    for (let i = 0; i <= count; i++) {
      const s = spine[i];
      if (railL && i >= skipRailLStart && i <= skipRailEnd) {
        const pt = s.p.clone().addScaledVector(s.right, -(s.hw + 0.22)).add(new THREE.Vector3(0, 0.86, 0));
        if (prevL) {
          acc.addBeam(prevL.x, prevL.y, prevL.z, pt.x, pt.y, pt.z, 0.16, 0.22, cedar, 4, 0.88);
          acc.addBeam(prevL.x, prevL.y - 0.20, prevL.z, pt.x, pt.y - 0.20, pt.z, 0.05, 0.14, iron, 5, 0.84);
        }
        if (i % 2 === 0) {
          acc.addBeam(pt.x, pt.y - 1.05, pt.z, pt.x, pt.y + 0.14, pt.z, 0.18, 0.18, cedar, 4, 0.82);
          if (i % 4 === 0) acc.addBox(pt.x, pt.y + 0.02, pt.z, 0.20, 0.09, 0.12, 0, 0, 0, amberRefl, 7, 1.0);
        }
        prevL = pt;
      } else {
        prevL = null;
      }
      if (railR && i >= skipRailRStart && i <= skipRailEnd) {
        const pt = s.p.clone().addScaledVector(s.right, s.hw + 0.22).add(new THREE.Vector3(0, 0.86, 0));
        if (prevR) {
          acc.addBeam(prevR.x, prevR.y, prevR.z, pt.x, pt.y, pt.z, 0.16, 0.22, cedar, 4, 0.88);
          acc.addBeam(prevR.x, prevR.y - 0.20, prevR.z, pt.x, pt.y - 0.20, pt.z, 0.05, 0.14, iron, 5, 0.84);
        }
        if (i % 2 === 0) {
          acc.addBeam(pt.x, pt.y - 1.05, pt.z, pt.x, pt.y + 0.14, pt.z, 0.18, 0.18, cedar, 4, 0.82);
          if (i % 4 === 0) acc.addBox(pt.x, pt.y + 0.02, pt.z, 0.20, 0.09, 0.12, 0, 0, 0, whiteRefl, 7, 1.0);
        }
        prevR = pt;
      } else {
        prevR = null;
      }
    }
    return spine;
  };

  // ==========================================================================
  // 1. EAST COASTAL HEADLAND ROAD -> VERMILION-RED CREEK-MOUTH ARCH BRIDGE -> PISCINE & FOREST HIGHWAY
  // ==========================================================================
  const redZ = -154.0;
  const redWestX = 8.5;
  const redEastX = 34.0;
  const redBaseY = 9.0;
  const redHW = 2.85;
  const redDeckY = (f) => redBaseY + Math.sin(f * Math.PI) * 1.55; // Apex 10.55m -> ~3m clear sky gap above trawler mast!

  // 1a. Coastal Trail East End (-46,-126) -> West Red Bridge Abutment (+8.5,-154)
  addRoadRibbon(
    (u) => eastCoastRoadPos(u),
    44,
    (u) => lerp(2.15, redHW, smoothstep(0.0, 0.35, u)),
    { embankment: true, railL: true, railR: true, skipRailStart: 2, skipRailEnd: 43, skirtDepth: 8.5 }
  );

  // 1b. Vermilion-Red Coastal Creek-Mouth Arch Bridge Deck & Iconic Red Steel Through-Arches
  addRoadRibbon(
    (u) => ({ x: lerp(redWestX, redEastX, u), y: redDeckY(u), z: redZ }),
    26,
    redHW,
    { embankment: false, railL: false, railR: false }
  );
  // Solid stone masonry bridge abutments seated deep into BOTH creek-mouth banks (top strictly below deckY -> ZERO pier bar on road!)
  acc.addBox(redWestX - 1.6, 2.6, redZ, 4.4, 11.4, redHW * 2.55, 0, 0, 0, stone, 6, 0.80);
  acc.addBox(redWestX - 1.6, redBaseY - 0.56, redZ, 4.9, 0.72, redHW * 2.75, 0, 0, 0, stone, 6, 0.90);
  acc.addBox(redEastX + 1.6, 2.6, redZ, 4.4, 11.4, redHW * 2.55, 0, 0, 0, stone, 6, 0.80);
  acc.addBox(redEastX + 1.6, redBaseY - 0.56, redZ, 4.9, 0.72, redHW * 2.75, 0, 0, 0, stone, 6, 0.90);

  // Twin sweeping Vermilion-Red Steel Arches, Vertical Suspenders, Overhead Bracing, Red Railings & Vintage Lamps
  const redSteps = 22;
  const redSpan = redEastX - redWestX;
  for (const side of [-1, 1]) {
    const zS = redZ + side * (redHW + 0.38);
    let prevDeck = null;
    let prevArch = null;
    let prevHand = null;
    for (let k = 0; k <= redSteps; k++) {
      const f = k / redSteps;
      const x = lerp(redWestX, redEastX, f);
      const yD = redDeckY(f);
      const dPt = new THREE.Vector3(x, yD - 0.34, zS);
      const lift = Math.sin(f * Math.PI) * 8.4;
      const aPt = new THREE.Vector3(x, yD + lift - 0.25, zS);
      const hPt = new THREE.Vector3(x, yD + 1.08, zS);
      if (prevDeck) {
        acc.addBeam(prevDeck.x, prevDeck.y, prevDeck.z, dPt.x, dPt.y, dPt.z, 0.42, 0.72, darkRed, 5, 0.86);
        acc.addBeam(prevArch.x, prevArch.y, prevArch.z, aPt.x, aPt.y, aPt.z, 0.52, 0.62, vermilion, 5, 0.94);
        acc.addBeam(prevHand.x, prevHand.y, prevHand.z, hPt.x, hPt.y, hPt.z, 0.14, 0.16, vermilion, 5, 0.92);
        acc.addBeam(prevHand.x, prevHand.y - 0.42, prevHand.z, hPt.x, hPt.y - 0.42, hPt.z, 0.08, 0.08, darkRed, 5, 0.88);
      }
      if (k > 0 && k < redSteps && k % 2 === 0) {
        // Vertical red steel suspenders + railing balusters
        acc.addBeam(dPt.x, dPt.y + 0.2, dPt.z, aPt.x, aPt.y, aPt.z, 0.14, 0.14, vermilion, 5, 0.90);
        if (side === 1 && lift > 4.2) {
          const oppZ = redZ - (redHW + 0.38);
          acc.addBeam(aPt.x, aPt.y, aPt.z, aPt.x, aPt.y, oppZ, 0.30, 0.30, darkRed, 5, 0.90);
        }
      } else if (k > 0 && k < redSteps) {
        acc.addBeam(x, yD - 0.1, zS, x, yD + 1.08, zS, 0.10, 0.10, darkRed, 5, 0.86);
      }
      if (k === 4 || k === 11 || k === 18) {
        acc.addBeam(x, yD + 0.9, zS, x, yD + 3.6, zS, 0.13, 0.13, darkRed, 5, 0.88);
        const lz = zS - side * 0.65;
        acc.addBeam(x, yD + 3.55, zS, x, yD + 3.55, lz, 0.09, 0.09, darkRed, 5, 0.88);
        acc.addBox(x, yD + 3.40, lz, 0.34, 0.26, 0.46, 0, 0, 0, warmGlow, 9, 1.0);
      }
      prevDeck = dPt;
      prevArch = aPt;
      prevHand = hPt;
    }
  }
  for (let k = 0; k < 12; k++) {
    const fM = (k + 0.5) / 12;
    // Recessed -0.48m below curved asphalt deck so ZERO red horizontal box edges ever poke through the pavement!
    acc.addBox(lerp(redWestX, redEastX, fM), redDeckY(fM) - 0.48, redZ, redSpan / 12 + 0.22, 0.46, redHW * 2.15, 0, 0, 0, darkRed, 5, 0.78);
  }

  // 1c. Sweeping R=9.5m C1-Continuous South Quarter-Circle Turn joining Red Bridge East (+34.0, 9.0, -154)
  // seamlessly onto Forest Drive Highway South Start (+43.5, 7.60, -163.5) — right rail opens cleanly (skipRailRStart: 12)
  // directly into the Abandoned Piscine des Ormes Parking Lot Entrance Gate & Courtyard Driveway!
  addRoadRibbon(
    (u) => southTurnRoadPos(u),
    24,
    (u) => lerp(redHW, 3.78, smoothstep(0.0, 1.0, u)),
    { embankment: true, railL: true, railR: true, skipRailLStart: 2, skipRailRStart: 12, skipRailEnd: 23, skirtDepth: 9.8 }
  );

  // ==========================================================================
  // 2. WEST MOUNTAIN TUNNEL EXIT PORTAL (-210, 14.2, -172) + WEST PASS ROAD -> COASTAL TRAIL WEST (-176, 11.6, -106.9)
  // ==========================================================================
  addRoadRibbon(
    (u) => westPassRoadPos(u),
    44,
    (u) => lerp(2.95, 1.92, smoothstep(0.55, 1.0, u)),
    { embankment: true, railL: true, railR: true, skipRailStart: 2, skipRailEnd: 42, skirtDepth: 7.8 }
  );

  // Build oriented West Mountain Tunnel Exit Portal (local +X points along (dirX, 0, dirZ) toward Coastal Trail)
  const wGroup = new THREE.Group();
  const wRotY = Math.atan2(-WEST_TUNNEL_PORTAL.dirZ, WEST_TUNNEL_PORTAL.dirX);
  wGroup.position.set(WEST_TUNNEL_PORTAL.x, 0, WEST_TUNNEL_PORTAL.z);
  wGroup.rotation.y = wRotY;
  const wAcc = createMeshAccumulator();

  const wDeckY = WEST_TUNNEL_PORTAL.y + 0.14;
  const wSpring = wDeckY + 2.05;
  const wRIn = 4.65;
  const wROut = 6.05;

  // Solid stone threshold apron seated strictly below wDeckY (-0.28m) sealing the West Portal base cleanly into the cliff!
  wAcc.addBox(1.4, wDeckY - 2.6, 0, 6.2, 4.6, 13.6, 0, 0, 0, stone, 6, 0.72);
  // Cut-stone & concrete Horseshoe Tunnel Exit Portal (pilasters, splayed wing-walls, 18 voussoirs, keystone, cornice, green lane beacons)
  for (const s of [-1, 1]) {
    wAcc.addBox(-0.5, wDeckY - 0.4, s * 5.35, 2.4, 7.0, 1.85, 0, 0, 0, concrete, 6, 0.84);
    wAcc.addBox(0.55, wDeckY + 1.2, s * 7.8, 2.8, 10.6, 4.4, s * 0.36, 0, 0, stone, 6, 0.78);
    wAcc.addBox(-0.6, wDeckY + 4.4, s * 6.9, 2.2, 7.0, 2.3, 0, 0, 0, concrete, 6, 0.82);
    for (let h = 0; h < 3; h++) {
      wAcc.addBox(0.62, wDeckY + 0.82 + h * 0.60, s * 4.68, 0.08, 0.28, 0.40, 0, 0, 0, amberRefl, 7, 1.0);
    }
  }
  const wArchSegs = 18;
  for (let k = 0; k < wArchSegs; k++) {
    const aM = ((k + 0.5) / wArchSegs) * Math.PI;
    const rM = (wRIn + wROut) * 0.5;
    const vz = -Math.cos(aM) * rM;
    const vy = wSpring + Math.sin(aM) * rM;
    const segArc = (Math.PI / wArchSegs) * wROut * 1.12;
    const isKey = k === 8 || k === 9;
    wAcc.addBox(-0.45, vy, vz, isKey ? 2.4 : 2.1, isKey ? (wROut - wRIn) + 0.35 : (wROut - wRIn) + 0.08, segArc, 0, aM - Math.PI * 0.5, 0, isKey ? stone : concrete, 6, isKey ? 0.94 : 0.86);
  }
  wAcc.addBox(-0.65, wSpring + wRIn + 1.75, 0, 2.3, 2.1, 15.6, 0, 0, 0, concrete, 6, 0.84);
  wAcc.addBox(-0.35, wSpring + wRIn + 2.82, 0, 2.9, 0.58, 16.4, 0, 0, 0, stone, 6, 0.92);
  for (const s of [-1, 1]) {
    wAcc.addBox(0.64, wSpring + wRIn + 1.25, s * 1.85, 0.22, 0.50, 0.50, 0, 0, 0, darkIron, 5, 0.90);
    wAcc.addBox(0.78, wSpring + wRIn + 1.25, s * 1.85, 0.08, 0.32, 0.32, 0, 0, 0, greenBeacon, 9, 1.0);
  }
  wAcc.addBox(0.72, wSpring + wRIn + 1.25, 0, 0.14, 0.62, 2.4, 0, 0, 0, [0.10, 0.24, 0.16], 5, 0.92);

  const wArchGeo = wAcc.build();
  const wArchMesh = new THREE.Mesh(wArchGeo, archMat);
  wArchMesh.frustumCulled = false;
  wGroup.add(wArchMesh);
  disposables.push(wArchGeo);

  // ==========================================================================
  // 3. CONTINUOUS 419.5-METER CURVED 3D ILLUMINATED UNDERGROUND MOUNTAIN TUNNEL
  //    Physically connects North Steel Bridge Portal (-22.2, 11.00, -450.0)
  //    all the way through the mountain to West Coastal Exit Portal (-210.0, 14.34, -172.0)!
  //    Inner tunnel barrel vault & asphalt road use strict FrontSide inward/upward winding
  //    so the outer exterior shell is 100% backface-culled from outside the bore.
  // ==========================================================================
  const tSpine = [];
  let totalTunLen = 0.0;
  {
    const tRings = 128;
    const tArc = 16;
    let tDist = 0.0;
    let prevTP = null;

    for (let i = 0; i <= tRings; i++) {
      const u = i / tRings;
      const raw = sampleTunnelBore(u);
      const p = new THREE.Vector3(raw.x, raw.y, raw.z);
      const a = sampleTunnelBore(Math.max(0.0, u - 0.002));
      const b = sampleTunnelBore(Math.min(1.0, u + 0.002));
      const tan = new THREE.Vector3(b.x - a.x, b.y - a.y, b.z - a.z).normalize();
      const right = new THREE.Vector3().crossVectors(tan, up).normalize();
      if (prevTP) tDist += p.distanceTo(prevTP);
      prevTP = p;
      tSpine.push({
        p,
        tan,
        right,
        hw: raw.halfW,
        rIn: raw.rIn,
        ySpring: raw.y + 2.10,
        d: tDist,
        u,
      });
    }
    totalTunLen = tDist;

    // 3a. Continuous Curved Tunnel Asphalt Roadway (FrontSide facing +Y upward, smooth aTunnel ramp!)
    const tp = [], tn = [], tuv = [], ttun = [], ti = [];
    for (let i = 0; i <= tRings; i++) {
      const s = tSpine[i];
      const pL = s.p.clone().addScaledVector(s.right, -s.hw);
      const pR = s.p.clone().addScaledVector(s.right, s.hw);
      // Smooth daylight-to-tunnel ramp across first 12m & last 12m inside the 420m bore
      const inAmt = smoothstep(0.8, 12.0, s.d) * smoothstep(0.8, 12.0, totalTunLen - s.d);
      const k = tp.length / 3;
      tp.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
      tn.push(0, 1, 0, 0, 1, 0);
      tuv.push(-s.hw, s.d, s.hw, s.d);
      ttun.push(inAmt, inAmt);
      if (i < tRings) ti.push(k, k + 1, k + 3, k, k + 3, k + 2);
    }
    const tunRoadGeo = new THREE.BufferGeometry();
    tunRoadGeo.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3));
    tunRoadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3));
    tunRoadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(tuv, 2));
    tunRoadGeo.setAttribute('aTunnel', new THREE.Float32BufferAttribute(ttun, 1));
    tunRoadGeo.setIndex(ti);
    const tunRoadMat = createAsphaltRoadMaterial(sharedUniforms, { side: THREE.FrontSide });
    const tunRoadMesh = new THREE.Mesh(tunRoadGeo, tunRoadMat);
    tunRoadMesh.frustumCulled = false;
    group.add(tunRoadMesh);
    disposables.push(tunRoadGeo, tunRoadMat);

    // 3b. Continuous Curved Concrete Barrel Vault, Lower Walls & Side Emergency Curbs (matId = 10, inward FrontSide!)
    const tunAcc = createMeshAccumulator();
    for (let i = 0; i < tRings; i++) {
      const s0 = tSpine[i];
      const s1 = tSpine[i + 1];
      const dMid = 0.5 * (s0.d + s1.d);
      const portalProx = Math.max(1.0 - smoothstep(0.0, 22.0, dMid), 1.0 - smoothstep(0.0, 22.0, totalTunLen - dMid));
      const aoMid = lerp(0.16, 0.58, portalProx);

      // Left & right lower concrete side walls + raised emergency walkway curbs (flip=true => strict inward CCW!)
      for (const side of [-1, 1]) {
        const w0B = s0.p.clone().addScaledVector(s0.right, side * s0.rIn); w0B.y -= 0.35;
        const w1B = s1.p.clone().addScaledVector(s1.right, side * s1.rIn); w1B.y -= 0.35;
        const w0T = s0.p.clone().addScaledVector(s0.right, side * s0.rIn); w0T.y = s0.ySpring;
        const w1T = s1.p.clone().addScaledVector(s1.right, side * s1.rIn); w1T.y = s1.ySpring;
        const nIn = s0.right.clone().multiplyScalar(-side);
        if (side === 1) tunAcc.addQuad(w0B, w1B, w1T, w0T, nIn, s0.d, 0, s1.d, 2.4, darkConcrete, 10, aoMid, true);
        else tunAcc.addQuad(w1B, w0B, w0T, w1T, nIn, s0.d, 0, s1.d, 2.4, darkConcrete, 10, aoMid, true);

        // Raised emergency concrete curb face & top walkway cleanly filling [hw .. rIn+0.12]
        const c0InB = s0.p.clone().addScaledVector(s0.right, side * s0.hw); c0InB.y -= 0.12;
        const c1InB = s1.p.clone().addScaledVector(s1.right, side * s1.hw); c1InB.y -= 0.12;
        const c0InT = s0.p.clone().addScaledVector(s0.right, side * s0.hw); c0InT.y += 0.34;
        const c1InT = s1.p.clone().addScaledVector(s1.right, side * s1.hw); c1InT.y += 0.34;
        const c0OutT = s0.p.clone().addScaledVector(s0.right, side * (s0.rIn + 0.12)); c0OutT.y += 0.34;
        const c1OutT = s1.p.clone().addScaledVector(s1.right, side * (s1.rIn + 0.12)); c1OutT.y += 0.34;
        if (side === 1) {
          tunAcc.addQuad(c0InB, c1InB, c1InT, c0InT, nIn, s0.d, 0, s1.d, 0.45, stone, 10, aoMid, true);
          tunAcc.addQuad(c0InT, c1InT, c1OutT, c0OutT, up, s0.d, 0, s1.d, 1.1, stone, 10, aoMid, true);
        } else {
          tunAcc.addQuad(c1InB, c0InB, c0InT, c1InT, nIn, s0.d, 0, s1.d, 0.45, stone, 10, aoMid, true);
          tunAcc.addQuad(c1InT, c0InT, c0OutT, c1OutT, up, s0.d, 0, s1.d, 1.1, stone, 10, aoMid, true);
        }
      }

      // 16-segment semicircular concrete barrel-vault ceiling (inward normals & strict inward CCW FrontSide!)
      for (let ia = 0; ia < tArc; ia++) {
        const a0 = (ia / tArc) * Math.PI;
        const a1 = ((ia + 1) / tArc) * Math.PI;
        const aM = (a0 + a1) * 0.5;
        const ca0 = Math.cos(a0), sa0 = Math.sin(a0);
        const ca1 = Math.cos(a1), sa1 = Math.sin(a1);
        const p00 = s0.p.clone().addScaledVector(s0.right, -ca0 * s0.rIn); p00.y = s0.ySpring + sa0 * s0.rIn;
        const p10 = s1.p.clone().addScaledVector(s1.right, -ca0 * s1.rIn); p10.y = s1.ySpring + sa0 * s1.rIn;
        const p11 = s1.p.clone().addScaledVector(s1.right, -ca1 * s1.rIn); p11.y = s1.ySpring + sa1 * s1.rIn;
        const p01 = s0.p.clone().addScaledVector(s0.right, -ca1 * s0.rIn); p01.y = s0.ySpring + sa1 * s0.rIn;
        const nIn = s0.right.clone().multiplyScalar(Math.cos(aM)).addScaledVector(up, -Math.sin(aM)).normalize();
        tunAcc.addQuad(p00, p01, p11, p10, nIn, s0.d, a0 * 2.2, s1.d, a1 * 2.2, darkConcrete, 10, aoMid, true);
      }
    }
    const tunShellGeo = tunAcc.build();
    const tunShellMat = createForestMaterial(sharedUniforms, { instanced: false, windSway: 0.0, side: THREE.FrontSide });
    const tunShellMesh = new THREE.Mesh(tunShellGeo, tunShellMat);
    tunShellMesh.frustumCulled = false;
    group.add(tunShellMesh);
    disposables.push(tunShellGeo, tunShellMat);

    // Helper to sample exact frame along tunnel by distance d ∈ [0, totalTunLen]
    const sampleTunDist = (dist) => {
      const target = clamp(dist, 0.0, totalTunLen);
      let lo = 0, hi = tRings;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (tSpine[mid].d <= target) lo = mid;
        else hi = mid - 1;
      }
      const s0 = tSpine[lo];
      const s1 = tSpine[Math.min(tRings, lo + 1)];
      const span = Math.max(1e-4, s1.d - s0.d);
      const f = clamp((target - s0.d) / span, 0.0, 1.0);
      return {
        p: new THREE.Vector3().lerpVectors(s0.p, s1.p, f),
        tan: new THREE.Vector3().lerpVectors(s0.tan, s1.tan, f).normalize(),
        right: new THREE.Vector3().lerpVectors(s0.right, s1.right, f).normalize(),
        hw: lerp(s0.hw, s1.hw, f),
        rIn: lerp(s0.rIn, s1.rIn, f),
        ySpring: lerp(s0.ySpring, s1.ySpring, f),
      };
    };

    // 3c. 52 Curved Dark Steel Reinforcing Arch Ribs (matId = 11, every ~8.0m!)
    for (let d = 3.5; d < totalTunLen - 3.0; d += 8.0) {
      const fr = sampleTunDist(d);
      const portalProx = Math.max(1.0 - smoothstep(0.0, 22.0, d), 1.0 - smoothstep(0.0, 22.0, totalTunLen - d));
      const ribAO = lerp(0.16, 0.50, portalProx);
      const ribSegs = 10;
      const rRib = fr.rIn - 0.14;
      for (let k = 0; k < ribSegs; k++) {
        const a0 = (k / ribSegs) * Math.PI;
        const a1 = ((k + 1) / ribSegs) * Math.PI;
        const pa = fr.p.clone().addScaledVector(fr.right, -Math.cos(a0) * rRib); pa.y = fr.ySpring + Math.sin(a0) * rRib;
        const pb = fr.p.clone().addScaledVector(fr.right, -Math.cos(a1) * rRib); pb.y = fr.ySpring + Math.sin(a1) * rRib;
        acc.addBeam(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z, 0.36, 0.32, darkIron, 11, ribAO);
      }
    }

    // 3d. 42 Pairs of Glowing Warm Sodium-Amber Overhead Ceiling Lamps (phase-locked EVERY 10.0m starting at d=4.0m!)
    for (let d = 4.0; d < totalTunLen - 3.0; d += 10.0) {
      const fr = sampleTunDist(d);
      const rLamp = fr.rIn - 0.24;
      for (const ang of [Math.PI * 0.33, Math.PI * 0.67]) {
        const cPt = fr.p.clone().addScaledVector(fr.right, -Math.cos(ang) * rLamp);
        cPt.y = fr.ySpring + Math.sin(ang) * rLamp;
        const pA = cPt.clone().addScaledVector(fr.tan, -0.78);
        const pB = cPt.clone().addScaledVector(fr.tan, 0.78);
        acc.addBeam(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, 0.30, 0.18, tunnelLampGlow, 9, 1.0);
      }
    }

    // 3e. 84 Pairs of Glowing Amber Cat's-Eye Curb Reflectors (every 5.0m guiding smoothly around the entire underground curve!)
    for (let d = 3.0; d < totalTunLen - 2.5; d += 5.0) {
      const fr = sampleTunDist(d);
      for (const side of [-1, 1]) {
        const cp = fr.p.clone().addScaledVector(fr.right, side * (fr.hw + 0.08));
        cp.y += 0.36;
        const pA = cp.clone().addScaledVector(fr.tan, -0.14);
        const pB = cp.clone().addScaledVector(fr.tan, 0.14);
        acc.addBeam(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, 0.10, 0.12, amberRefl, 7, 1.0);
      }
    }

    // 3f. Glowing Emerald Emergency Exit & Tunnel Distance Beacons every 80m along the bore
    for (const dSign of [78.0, 158.0, 238.0, 318.0, 388.0]) {
      if (dSign >= totalTunLen - 10.0) continue;
      const fr = sampleTunDist(dSign);
      const topPt = fr.p.clone();
      topPt.y = fr.ySpring + fr.rIn - 0.65;
      const pL = topPt.clone().addScaledVector(fr.right, -1.05);
      const pR = topPt.clone().addScaledVector(fr.right, 1.05);
      acc.addBeam(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z, 0.16, 0.42, greenBeacon, 9, 1.0);
    }
  }

  // 3D Sculpted Granite & Forested Mountain Overhang Cap seamlessly roofing over the West Mountain Tunnel Exit!
  const cW = WEST_TUNNEL_PORTAL.dirX;
  const sW = WEST_TUNNEL_PORTAL.dirZ;
  const localToWorldXZ = (lx, lz) => ({
    x: WEST_TUNNEL_PORTAL.x + lx * cW - lz * sW,
    z: WEST_TUNNEL_PORTAL.z + lx * sW + lz * cW,
  });
  const wHalfZ = 26.0;
  const wXFront = -0.50;
  const wXBack = -44.0;
  const westCapTopY = (lx, lz) => {
    const ux = clamp((wXFront - lx) / (wXFront - wXBack), 0.0, 1.0);
    const adz = Math.abs(lz);
    const vz = clamp(adz / wHalfZ, 0.0, 1.0);
    const crown = Math.cos(vz * Math.PI * 0.5);
    const wp = localToWorldXZ(lx, lz);
    const realTerrY = okinawaHeight(wp.x, wp.z);
    const brow = (wDeckY + 9.2) + smoothstep(0.0, 0.14, ux) * 3.8;
    // Climb organically right up the real steep mountain slope (realTerrY + 3.2m across the cutout zone ux ∈ [0.25..0.72])
    // so ZERO overhead sky gap can EVER open between the tunnel overhang roof and the 65m rocky mountainside!
    const slopeTarget = Math.max(brow + smoothstep(0.0, 0.58, ux) * 26.0 * (0.48 + 0.52 * crown), realTerrY + 3.0 * (1.0 - smoothstep(0.68, 0.90, ux)));
    const peak = lerp(brow, slopeTarget, smoothstep(0.06, 0.44, ux)) + Math.sin(lx * 0.14 + lz * 0.11) * 1.1;
    // Tuck cleanly below the solid uncut terrain ONLY strictly outside the portal cutout (|lz| > 11m or ux > 0.76)!
    const sideTuck = smoothstep(0.44, 0.94, vz);
    const backTuck = smoothstep(0.76, 1.0, ux);
    const skirtT = Math.max(sideTuck, backTuck);
    const terrY = realTerrY - 2.6;
    const rawY = lerp(peak, Math.min(peak, terrY), skirtT * skirtT);
    const minRoof = adz < 8.0 && ux < 0.90 ? wSpring + 6.3 + smoothstep(0.04, 0.22, ux) * 1.6 : -10.0;
    return Math.max(rawY, minRoof);
  };
  {
    const cp = [], cu = [], ci = [];
    const NU = 28, NV = 28;
    for (let iu = 0; iu <= NU; iu++) {
      const u = iu / NU;
      const lx = lerp(wXFront, wXBack, u);
      for (let iv = 0; iv <= NV; iv++) {
        const v = iv / NV;
        const lz = lerp(-wHalfZ, wHalfZ, v);
        const xW = iu === 0 ? Math.sin(lz * 0.26) * 0.30 : 0.0;
        cp.push(lx + xW, westCapTopY(lx, lz), lz);
        cu.push(u, v);
      }
    }
    for (let iu = 0; iu < NU; iu++) {
      for (let iv = 0; iv < NV; iv++) {
        const a = iu * (NV + 1) + iv, b = a + 1, c = a + (NV + 1), d = c + 1;
        ci.push(a, c, b, b, c, d);
      }
    }
    const fBase = cp.length / 3;
    const NA = 24, NR = 5;
    for (let ir = 0; ir <= NR; ir++) {
      const sr = ir / NR;
      for (let ia = 0; ia <= NA; ia++) {
        const f = ia / NA;
        const ang = lerp(-0.18 * Math.PI, 1.18 * Math.PI, f);
        const zIn = -Math.cos(ang) * 5.10;
        const yIn = wSpring + Math.sin(ang) * 5.10;
        const xIn = -1.10;
        let zOut, yOut;
        if (f < 0.16) {
          zOut = -wHalfZ; yOut = lerp(wDeckY - 12.0, westCapTopY(wXFront, -wHalfZ), f / 0.16);
        } else if (f > 0.84) {
          zOut = wHalfZ; yOut = lerp(westCapTopY(wXFront, wHalfZ), wDeckY - 12.0, (f - 0.84) / 0.16);
        } else {
          zOut = lerp(-wHalfZ, wHalfZ, (f - 0.16) / 0.68);
          yOut = westCapTopY(wXFront, zOut);
        }
        const xOut = wXFront + Math.sin(zOut * 0.26) * 0.30;
        const ease = Math.pow(sr, 0.88);
        const crag = Math.sin(sr * Math.PI) * (0.45 * Math.sin(ang * 5.0 + sr * 4.0) + 0.30 * Math.cos(zOut * 0.35));
        cp.push(lerp(xIn, xOut, ease) + crag, lerp(yIn, yOut, ease), lerp(zIn, zOut, ease));
        cu.push(sr, f);
      }
    }
    for (let ir = 0; ir < NR; ir++) {
      for (let ia = 0; ia < NA; ia++) {
        const a = fBase + ir * (NA + 1) + ia, b = a + 1, c = a + (NA + 1), d = c + 1;
        ci.push(a, c, b, b, c, d);
      }
    }
    const capGeo = new THREE.BufferGeometry();
    capGeo.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
    capGeo.setAttribute('uv', new THREE.Float32BufferAttribute(cu, 2));
    capGeo.setIndex(ci);
    capGeo.computeVertexNormals();
    const capMat = attachSharedUniforms(
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        side: THREE.DoubleSide,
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
          ${FOREST_COMMON_GLSL}
          in vec3 vWPos;
          in vec3 vNorm;
          layout(location = 0) out vec4 fragColor;
          void main() {
            vec3 p = vWPos;
            vec3 n = normalize(vNorm);
            if (!gl_FrontFacing) n = -n;
            vec3 V = normalize(uCamPos - p);
            vec3 sunDir = normalize(mix(uAirSunDir, FD_SUN_DIR, uForestDrive));
            vec3 sunCol = mix(vec3(1.85, 1.52, 1.15), FD_SUN_COL, uForestDrive);
            vec3 skyCol = mix(vec3(0.32, 0.48, 0.66), FD_SKY_COL, uForestDrive);
            float gN = fdFbm(p.xz * 0.16 + vec2(p.y * 0.10, 0.0));
            float mid = fdFbm(p.xz * 0.55 + p.y * 0.42);
            float fine = fdFbm(p.xz * 1.85 + p.y * 1.45);
            float strata = sin(p.y * 1.35 + gN * 5.0 + mid * 2.1) * 0.5 + 0.5;
            // Crisp granite bump perturbation & warm weathered coastal tuff matching adjacent CyberCreekDive cliffs!
            vec3 bn = normalize(n + vec3((mid - 0.5) * 0.42 + (fine - 0.5) * 0.28, (fine - 0.5) * 0.22, (gN - 0.5) * 0.42 + (fine - 0.5) * 0.28));
            vec3 darkBasalt = vec3(0.068, 0.072, 0.072);
            vec3 warmGranite = vec3(0.225, 0.195, 0.155);
            vec3 rockCol = mix(darkBasalt, warmGranite, gN * 0.58 + strata * 0.42);
            rockCol *= (0.58 + 0.72 * mid) * (0.76 + 0.44 * fine);
            float up = clamp(bn.y, 0.0, 1.0);
            float moss = ss(0.42, 0.76, up + (gN - 0.5) * 0.48 + (mid - 0.5) * 0.34) * ss(17.5, 24.5, p.y);
            vec3 forestMoss = mix(vec3(0.028, 0.068, 0.018), vec3(0.118, 0.172, 0.036), clamp(fine * 0.62 + mid * 0.52 - 0.16, 0.0, 1.0));
            vec3 col = mix(rockCol, forestMoss, moss * 0.86);
            float ndl = max(dot(bn, sunDir), 0.0);
            float ao = clamp(0.46 + 0.54 * up * (0.55 + 0.45 * gN), 0.36, 1.0);
            vec3 skyAmb = mix(FD_EARTH_COL * 1.45, skyCol * 1.22, bn.y * 0.5 + 0.5);
            vec3 lit = col * (skyAmb * (0.72 + 0.55 * ao) + sunCol * ndl * (0.62 + 0.44 * ao));
            fragColor = vec4(applyForestMist(lit, p), 1.0);
          }
        `,
      }),
      sharedUniforms
    );
    const capMesh = new THREE.Mesh(capGeo, capMat);
    capMesh.frustumCulled = false;
    wGroup.add(capMesh);
    disposables.push(capGeo, capMat);
  }
  group.add(wGroup);

  const mainGeo = acc.build();
  const mainMesh = new THREE.Mesh(mainGeo, archMat);
  mainMesh.frustumCulled = false;
  group.add(mainMesh);
  disposables.push(mainGeo);

  const westTunnelWorldCapY = (wx, wz) => {
    const dx = wx - WEST_TUNNEL_PORTAL.x;
    const dz = wz - WEST_TUNNEL_PORTAL.z;
    const lx = dx * cW + dz * sW;
    const lz = -dx * sW + dz * cW;
    if (lx < wXFront && lx > wXBack + 1.0 && Math.abs(lz) < wHalfZ - 1.5) {
      return westCapTopY(lx, lz);
    }
    return -999.0;
  };

  // Watertight collision height over the West Mountain Tunnel Cap (includes front concrete portal brow lx ∈ [-0.5..+0.65])
  const westTunnelCapCollisionY = (wx, wz) => {
    const dx = wx - WEST_TUNNEL_PORTAL.x;
    const dz = wz - WEST_TUNNEL_PORTAL.z;
    const lx = dx * cW + dz * sW;
    const lz = -dx * sW + dz * cW;
    if (lx <= wXFront + 1.15 && lx >= wXBack + 0.5 && Math.abs(lz) <= wHalfZ - 0.5) {
      return westCapTopY(clamp(lx, wXBack, wXFront), lz);
    }
    return -999.0;
  };

  return { group, westTunnelWorldCapY, westTunnelCapCollisionY, tSpine, totalTunLen, disposables };
}

// ============================================================================
// 5. GTA 6 / RDR2 Photorealistic Soaring Alpine Raptors (Bald Eagles, Ospreys & Golden Eagles)
//    - Watertight 3D anatomical cranium, supraorbital brow, hooked decurved raptor beak & glossy eyes
//    - 9 individual overlapping fanned tail feathers (rectrices) with central quill camber
//    - Multi-section NACA-cambered airfoil wings + 6 splayed upturned emarginated primary "finger" feathers per wing
//    - Multi-joint articulated wingbeat + thermal soaring glide + realistic banking & body-lift bobbing
//    - Layered procedural covert/barbule plumage PBR + backlit golden sunset feather SSS!
// ============================================================================
function buildRaptorGeometry() {
  const pos = [];
  const uv = [];
  // aBirdMeta = vec4(wingSpanNorm [0..1], partZone, chordV, featherSlot)
  //   partZone is ONLY set on separate disconnected parts OR continuous ranges so ZERO color-band interpolation artifacts ever occur!
  //   - Body & Wings: partZone = 0.0 (head/tail white masking computed cleanly via local z/u in fragment shader!)
  //   - Splayed Primaries & Tail Rectrices: partZone = 1.0 (individual feather vane shading with quill shaft!)
  //   - Hooked Raptor Beak & Talons: partZone = 2.0 (separate mesh, never bridges to 0 or 1!)
  //   - Glossy Amber-Black Raptor Eyes: partZone = 3.0 (separate sphere mesh!)
  const meta = [];
  const localCoord = []; // vec3(localX, localY, localZ) for razor-crisp anatomical plumage masks in fragment shader!
  const idx = [];

  const pushV = (x, y, z, u, v, wingW, partZone, chordV = v, slot = 0.0) => {
    const id = pos.length / 3;
    pos.push(x, y, z);
    uv.push(u, v);
    meta.push(wingW, partZone, chordV, slot);
    localCoord.push(x, y, z);
    return id;
  };

  const pushQuad = (a, b, c, d, flip = false) => {
    if (!flip) idx.push(a, b, c, a, c, d);
    else idx.push(a, c, b, a, d, c);
  };

  // ---- 1. Anatomical Raptor Torso, Muscular Chest Keel, Neck & Fierce Eagle Cranium (+0.52 head -> -0.42 rump) ----
  const bSegs = 22;
  const bRad = 16;
  const rings = [];
  for (let i = 0; i <= bSegs; i++) {
    const t = i / bSegs;
    const z = 0.50 - t * 0.92; // +Z forward!
    let rx, ry, cy;
    if (t < 0.16) {
      // Sculpted fierce eagle cranium with strong flattened brow crown
      const u = t / 0.16;
      const dome = Math.pow(Math.max(0.05, Math.sin(u * Math.PI * 0.62)), 0.58);
      rx = 0.060 * dome + 0.014;
      ry = 0.056 * dome + 0.012;
      cy = 0.054 + Math.sin(u * Math.PI) * 0.014;
    } else if (t < 0.31) {
      // Thick feathered raptor neck transitioning into broad chest
      const u = (t - 0.16) / 0.15;
      rx = lerp(0.066, 0.104, smoothstep(0, 1, u));
      ry = lerp(0.062, 0.106, smoothstep(0, 1, u));
      cy = lerp(0.055, 0.022, u);
    } else if (t < 0.76) {
      // Muscular aerodynamic keel chest & broad feathered back
      const u = (t - 0.31) / 0.45;
      const chest = Math.sin(u * Math.PI * 0.88 + 0.25);
      rx = 0.072 + chest * 0.056;
      ry = 0.066 + chest * 0.060;
      cy = 0.022 - chest * 0.024;
    } else {
      // Tapered feathered rump & tail coverts
      const u = (t - 0.76) / 0.24;
      rx = lerp(0.076, 0.048, u);
      ry = lerp(0.058, 0.022, u);
      cy = lerp(0.004, 0.010, u);
    }
    const ring = [];
    for (let s = 0; s < bRad; s++) {
      const a = (s / bRad) * Math.PI * 2;
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      const keel = ca < 0 ? 1.0 + Math.abs(ca) * 0.15 : 1.0;
      // Prominent fierce eagle supraorbital brow ridge over the eyes!
      const brow = (t > 0.04 && t < 0.15 && ca > 0.20 && ca < 0.80) ? 0.012 : 0.0;
      ring.push(pushV(sa * (rx + brow), cy + ca * ry * keel, z, t, s / bRad, 0.0, 0.0, s / bRad, 0.0));
    }
    rings.push(ring);
  }
  for (let i = 0; i < bSegs; i++) {
    for (let s = 0; s < bRad; s++) {
      const ns = (s + 1) % bRad;
      pushQuad(rings[i][s], rings[i][ns], rings[i + 1][ns], rings[i + 1][s], false);
    }
  }
  const frontCap = pushV(0, 0.056, 0.518, 0, 0.5, 0, 0.0, 0.5, 0);
  const backCap = pushV(0, 0.010, -0.435, 1, 0.5, 0, 0.0, 0.5, 0);
  for (let s = 0; s < bRad; s++) {
    const ns = (s + 1) % bRad;
    idx.push(frontCap, rings[0][ns], rings[0][s]);
    idx.push(backCap, rings[bSegs][s], rings[bSegs][ns]);
  }

  // ---- 2. Heavy Sculpted Deep-Arched Hooked Golden Eagle Beak (+0.49 -> +0.645) ----
  const beakRings = [];
  const beakSegs = 8;
  const beakRad = 10;
  for (let i = 0; i <= beakSegs; i++) {
    const t = i / beakSegs;
    const z = 0.492 + t * 0.150;
    // Bold, heavy raptor bill arch staying thick past mid-bill before hooking sharply downward!
    const yCenter = 0.056 + Math.sin(t * Math.PI * 0.72) * 0.012 - Math.pow(t, 2.8) * 0.068;
    const rx = lerp(0.032, 0.002, Math.pow(t, 1.05));
    const ry = lerp(0.040, 0.003, Math.pow(t, 1.20));
    const ring = [];
    for (let s = 0; s < beakRad; s++) {
      const a = (s / beakRad) * Math.PI * 2;
      // Slightly compressed blade-like raptor upper culmen
      const pinch = Math.cos(a) > 0 ? 0.86 : 1.0;
      ring.push(pushV(Math.sin(a) * rx * pinch, yCenter + Math.cos(a) * ry, z, t, s / beakRad, 0.0, 2.0, t, 0));
    }
    beakRings.push(ring);
  }
  for (let i = 0; i < beakSegs; i++) {
    for (let s = 0; s < beakRad; s++) {
      const ns = (s + 1) % beakRad;
      pushQuad(beakRings[i][s], beakRings[i + 1][s], beakRings[i + 1][ns], beakRings[i][ns], false);
    }
  }
  const beakTip = pushV(0, -0.014, 0.646, 1, 0.5, 0, 2.0, 1, 0);
  for (let s = 0; s < beakRad; s++) {
    const ns = (s + 1) % beakRad;
    idx.push(beakTip, beakRings[beakSegs][s], beakRings[beakSegs][ns]);
  }

  // ---- 3. Fierce Golden-Amber Iris & Glossy Obsidian Pupil Raptor Eyes proudly beneath brow ----
  for (const side of [-1, 1]) {
    const ex = side * 0.050;
    const ey = 0.066;
    const ez = 0.452;
    const er = 0.016;
    const eLat = 6, eLon = 10;
    const eRings = [];
    for (let il = 0; il <= eLat; il++) {
      const phi = (il / eLat) * Math.PI;
      const rRing = [];
      for (let io = 0; io < eLon; io++) {
        const th = (io / eLon) * Math.PI * 2;
        const lx = Math.sin(phi) * Math.cos(th);
        const ly = Math.cos(phi);
        const lz = Math.sin(phi) * Math.sin(th);
        // Pass outward eye radial distance in uv.x so fragment shader renders golden iris + jet-black pupil!
        const pupilFrac = Math.hypot(ly, lz - 0.18);
        rRing.push(pushV(
          ex + lx * er * 0.78,
          ey + ly * er,
          ez + lz * er,
          pupilFrac, 0.5, 0.0, 3.0, 0.5, side
        ));
      }
      eRings.push(rRing);
    }
    for (let il = 0; il < eLat; il++) {
      for (let io = 0; io < eLon; io++) {
        const nio = (io + 1) % eLon;
        pushQuad(eRings[il][io], eRings[il + 1][io], eRings[il + 1][nio], eRings[il][nio], false);
      }
    }
  }

  // ---- 4. Tucked Aerodynamic Golden Talons neatly folded beneath undertail ----
  for (const side of [-1, 1]) {
    const tx = side * 0.028;
    const ty = -0.024;
    const tz0 = -0.18;
    const tz1 = -0.34;
    const r0 = [], r1 = [];
    for (let s = 0; s < 5; s++) {
      const a = (s / 5) * Math.PI * 2;
      r0.push(pushV(tx + Math.cos(a) * 0.014, ty + Math.sin(a) * 0.013, tz0, 0, s / 5, 0, 2.0, 0, 0));
      r1.push(pushV(tx + Math.cos(a) * 0.008, ty - 0.006 + Math.sin(a) * 0.008, tz1, 1, s / 5, 0, 2.0, 1, 0));
    }
    for (let s = 0; s < 5; s++) {
      const ns = (s + 1) % 5;
      pushQuad(r0[s], r0[ns], r1[ns], r1[s], false);
    }
  }

  // ---- 5. 11 Broad Overlapping Fanned Tail Feathers (Classic Rounded White Eagle Tail Fan!) ----
  const nTail = 11;
  for (let k = 0; k < nTail; k++) {
    const frac = (k / (nTail - 1)) * 2.0 - 1.0; // -1..+1
    const fanAng = frac * 0.58; // Broad 66° classic soaring eagle fan
    const fLen = 0.44 - frac * frac * 0.075; // Smooth rounded wedge arc!
    const fHalfW = 0.048; // Broad overlapping feather vanes (zero gaps!)
    const yLayer = 0.012 - Math.abs(frac) * 0.008;
    const rootX = frac * 0.036;
    const rootZ = -0.33;
    const sinA = Math.sin(fanAng);
    const cosA = Math.cos(fanAng);
    const segsL = 6;
    const rowIds = [];
    for (let j = 0; j <= segsL; j++) {
      const u = j / segsL;
      const dist = u * fLen;
      const wEnv = Math.sin(Math.pow(u, 0.65) * Math.PI * 0.96) * 0.94 + 0.16 * (1.0 - u);
      const hw = fHalfW * (u > 0.96 ? 0.25 : wEnv);
      const arch = Math.sin(u * Math.PI) * 0.012;
      const cx = rootX - sinA * dist;
      const cz = rootZ - cosA * dist;
      const px = cosA * hw;
      const pz = -sinA * hw;
      const slot = (k + 0.5) / nTail;
      const vL = pushV(cx - px, yLayer + arch, cz - pz, u, 0.0, 0.0, 1.0, u, slot);
      const vM = pushV(cx, yLayer + arch + 0.006, cz, u, 0.5, 0.0, 1.0, u, slot);
      const vR = pushV(cx + px, yLayer + arch, cz + pz, u, 1.0, 0.0, 1.0, u, slot);
      rowIds.push([vL, vM, vR]);
    }
    for (let j = 0; j < segsL; j++) {
      pushQuad(rowIds[j][0], rowIds[j][1], rowIds[j + 1][1], rowIds[j + 1][0], false);
      pushQuad(rowIds[j][1], rowIds[j][2], rowIds[j + 1][2], rowIds[j + 1][1], false);
    }
  }

  // ---- 6. Broad Cambered NACA-Airfoil Main Wings (spanning x = ±0.06 -> ±0.88m) ----
  //         PLUS 6 Broad Overlapping Emarginated Primary "Finger" Feathers tapering gracefully out to ±1.06m!
  for (const side of [-1, 1]) {
    const rows = 18;
    const cols = 8;
    const tGrid = [];
    const bGrid = [];
    for (let ir = 0; ir <= rows; ir++) {
      const u = ir / rows; // 0 = shoulder root -> 1 = smooth tapered outer hand (0.87m)
      const x = side * (0.06 + u * 0.81);
      // Graceful soaring eagle planform: gentle forward wrist curve, broad parallel secondaries, smoothly rounded outer hand!
      const zLead = 0.24 + Math.sin(u * Math.PI * 0.90) * 0.072 - Math.pow(u, 2.3) * 0.16;
      const handRound = 1.0 - smoothstep(0.76, 1.0, u) * 0.42;
      const chord = (0.45 * (1.0 - Math.pow(u, 1.95) * 0.34) + Math.sin(u * Math.PI) * 0.042) * handRound;
      const zTrail = zLead - chord;
      const wingLift = Math.sin(u * Math.PI * 0.78) * 0.055 + Math.pow(u, 2.0) * 0.042;
      const thick = 0.036 * Math.pow(1.0 - u * 0.85, 1.18) + 0.003;
      const rTop = [];
      const rBot = [];
      for (let ic = 0; ic <= cols; ic++) {
        const v = ic / cols; // 0 = leading edge -> 1 = trailing secondary feather margin
        const scallop = v > 0.88 ? Math.sin(u * 44.0) * 0.011 * (v - 0.88) * 8.0 : 0.0;
        const z = lerp(zLead, zTrail, v) + scallop;
        const airProf = Math.sin(Math.pow(v, 0.72) * Math.PI);
        const camber = Math.sin(v * Math.PI) * 0.022 * (1.0 - u * 0.35);
        const wingW = Math.min(1.0, 0.07 + u * 0.76);
        // NOTE: partZone = 0.0 across ENTIRE continuous wing mesh -> ZERO interpolation color stripes!
        rTop.push(pushV(x, 0.038 + wingLift + camber + thick * airProf, z, u, v, wingW, 0.0, v, u));
        rBot.push(pushV(x, 0.038 + wingLift + camber - thick * airProf * 0.38, z, u, v, wingW, 0.0, v, u));
      }
      tGrid.push(rTop);
      bGrid.push(rBot);
    }
    for (let ir = 0; ir < rows; ir++) {
      for (let ic = 0; ic < cols; ic++) {
        if (side > 0) {
          pushQuad(tGrid[ir][ic], tGrid[ir + 1][ic], tGrid[ir + 1][ic + 1], tGrid[ir][ic + 1], false);
          pushQuad(bGrid[ir][ic], bGrid[ir][ic + 1], bGrid[ir + 1][ic + 1], bGrid[ir + 1][ic], false);
        } else {
          pushQuad(tGrid[ir][ic], tGrid[ir][ic + 1], tGrid[ir + 1][ic + 1], tGrid[ir + 1][ic], false);
          pushQuad(bGrid[ir][ic], bGrid[ir + 1][ic], bGrid[ir + 1][ic + 1], bGrid[ir][ic + 1], false);
        }
      }
    }

    // 6 Broad Overlapping Emarginated Eagle Primary Feathers (overlapping thickly at roots inside the wing hand,
    // separating naturally ONLY on the outer 45% into graceful upturned primary slots — ZERO broomstick spikes!)
    const nPrim = 6;
    for (let p = 0; p < nPrim; p++) {
      const pf = p / (nPrim - 1);
      // Roots tucked deeply (-0.08m inside the tapered wing hand) for seamless anatomical integration!
      const rootX = side * (0.79 - pf * 0.055);
      const rootZ = lerp(0.115, -0.145, pf);
      const rootY = 0.095 - pf * 0.012;
      const splayAng = lerp(0.24, -0.56, pf);
      const fLen = 0.285 - Math.abs(pf - 0.28) * 0.068;
      const fHalfW = 0.036; // Broad overlapping inner vane!
      const segsP = 6;
      const pRows = [];
      for (let j = 0; j <= segsP; j++) {
        const u = j / segsP;
        const dist = u * fLen;
        // True ornithological emargination: full broad overlapping width u ∈ [0..0.48], notched gracefully on outer half!
        const emarg = u < 0.46 ? lerp(1.0, 0.92, u / 0.46) : lerp(0.68, 0.22, (u - 0.46) / 0.54);
        const hw = fHalfW * emarg * (u > 0.96 ? 0.35 : 1.0);
        // Subtle natural aerodynamic upward wingtip curl!
        const tipCurlY = Math.pow(u, 2.0) * (0.072 - pf * 0.022);
        const dx = side * Math.cos(splayAng) * dist;
        const dz = Math.sin(splayAng) * dist;
        const cx = rootX + dx;
        const cz = rootZ + dz;
        const cy = rootY + tipCurlY;
        const nxP = -Math.sin(splayAng) * hw;
        const nzP = side * Math.cos(splayAng) * hw;
        const wingW = clamp(0.76 + u * 0.24, 0.0, 1.0);
        const slot = (p + 0.5) / nPrim;
        const vL = pushV(cx - nxP, cy, cz - nzP, 0.78 + u * 0.22, 0.0, wingW, 1.0, u, slot);
        const vM = pushV(cx, cy + 0.005, cz, 0.78 + u * 0.22, 0.5, wingW, 1.0, u, slot);
        const vR = pushV(cx + nxP, cy, cz + nzP, 0.78 + u * 0.22, 1.0, wingW, 1.0, u, slot);
        pRows.push([vL, vM, vR]);
      }
      for (let j = 0; j < segsP; j++) {
        pushQuad(pRows[j][0], pRows[j][1], pRows[j + 1][1], pRows[j + 1][0], false);
        pushQuad(pRows[j][1], pRows[j][2], pRows[j + 1][2], pRows[j + 1][1], false);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aBirdMeta', new THREE.Float32BufferAttribute(meta, 4));
  geo.setAttribute('aLocalPos', new THREE.Float32BufferAttribute(localCoord, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function buildValleyBirds(sharedUniforms, count = 24) {
  const geo = buildRaptorGeometry();
  const inst = new THREE.InstancedMesh(
    geo,
    attachSharedUniforms(
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        side: THREE.DoubleSide,
        uniforms: {},
        vertexShader: /* glsl */ `
          uniform float uTime;
          in vec4 aBirdMeta;   // (wingSpanNorm, partZone, chordV, featherSlot)
          in vec3 aLocalPos;
          in vec4 aBirdOrbit;  // (cx, cy, cz, radiusX)
          in vec4 aBirdFlight; // (radiusZ, angSpeed, phase, altAmp)
          in vec4 aBirdStyle;  // (scale, species [0=BaldEagle,1=Osprey,2=GoldenEagle], flapRate, glideSeed)

          out vec3 vWPos;
          out vec3 vWNorm;
          out vec4 vMeta;
          out vec3 vLocal;
          out vec2 vUv;
          out float vSpecies;

          vec3 raptorPos(float t, vec4 orb, vec4 flt) {
            float a = flt.z + t * flt.y;
            float x = orb.x + cos(a) * orb.w + sin(a * 0.5) * orb.w * 0.22;
            float z = orb.z + sin(a) * flt.x;
            float y = orb.y + sin(a * 2.0 + flt.z * 1.7) * flt.w;
            return vec3(x, y, z);
          }

          void main() {
            float t = uTime;
            vec3 p0 = raptorPos(t, aBirdOrbit, aBirdFlight);
            vec3 pNext = raptorPos(t + 0.10, aBirdOrbit, aBirdFlight);
            vec3 pPrev = raptorPos(t - 0.10, aBirdOrbit, aBirdFlight);

            vec3 fwd = normalize(pNext - pPrev);
            vec3 h0 = normalize(vec3(pNext.x - p0.x, 0.0, pNext.z - p0.z) + vec3(1e-5, 0.0, 0.0));
            vec3 h1 = normalize(vec3(p0.x - pPrev.x, 0.0, p0.z - pPrev.z) + vec3(1e-5, 0.0, 0.0));
            float turnRate = h0.x * h1.z - h0.z * h1.x;
            float bank = clamp(turnRate * 24.0, -0.56, 0.56);

            vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), fwd));
            vec3 up = normalize(cross(fwd, right));
            float cb = cos(bank), sb = sin(bank);
            vec3 rBank = right * cb + up * sb;
            vec3 uBank = up * cb - right * sb;

            // Majestic raptor rhythm: ~70% locked soaring thermal glides, ~30% slow powerful articulated wingbeats!
            float glideWave = sin(t * 0.34 + aBirdStyle.w * 6.283) + 0.35 * cos(t * 0.19 + aBirdFlight.z * 2.3);
            float flapEnv = smoothstep(0.32, 0.82, glideWave);
            float flapPh = t * aBirdStyle.z + aBirdStyle.w * 6.283;

            float w = aBirdMeta.x;
            float innerBend = sin(flapPh - w * 1.15) * 0.34;
            float tipLag = sin(flapPh - w * 2.45) * 0.24 * w;
            float windMicro = sin(t * 3.2 + aBirdStyle.w * 11.0 + w * 2.5) * 0.025 * w;
            float soarArch = (0.045 * w + 0.05 * w * w) + windMicro;
            float beatY = (innerBend + tipLag) * flapEnv + soarArch * (1.0 - flapEnv);

            vec3 lp = position;
            lp.y -= sin(flapPh) * 0.055 * flapEnv * (1.0 - w);
            lp.y += beatY * w;
            lp.x *= (1.0 - 0.10 * abs(beatY) * w * flapEnv);
            float twist = cos(flapPh - w * 1.6) * 0.14 * w * flapEnv;
            lp.y += (aBirdMeta.z - 0.35) * twist * 0.28;

            vec3 ln = normalize(normal + vec3(-sign(position.x) * beatY * 0.85, 0.0, twist * 0.45) * w);

            float sc = aBirdStyle.x;
            vec3 wp = p0 + (rBank * lp.x + uBank * lp.y + fwd * lp.z) * sc;
            vec3 wn = normalize(rBank * ln.x + uBank * ln.y + fwd * ln.z);

            vWPos = wp;
            vWNorm = wn;
            vMeta = aBirdMeta;
            vLocal = aLocalPos;
            vUv = uv;
            vSpecies = aBirdStyle.y;
            gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          ${FOREST_COMMON_GLSL}
          in vec3 vWPos;
          in vec3 vWNorm;
          in vec4 vMeta;
          in vec3 vLocal;
          in vec2 vUv;
          in float vSpecies;
          layout(location = 0) out vec4 fragColor;

          // Photorealistic overlapping shingled scalloped feather pattern!
          float scallopedFeathers(vec2 p) {
            float row = floor(p.y);
            float shift = mod(row, 2.0) * 0.5;
            vec2 f = vec2(fract(p.x + shift) - 0.5, fract(p.y));
            float arc = length(vec2(f.x * 1.45, f.y * 0.92));
            float rim = ss(0.56, 0.72, arc) * (1.0 - ss(0.72, 0.86, arc));
            float baseAO = ss(0.0, 0.38, f.y);
            return clamp(0.45 + 0.45 * baseAO + 0.34 * rim, 0.25, 1.25);
          }

          void main() {
            vec3 N = normalize(gl_FrontFacing ? vWNorm : -vWNorm);
            vec3 V = normalize(uCamPos - vWPos);

            float w = vMeta.x;
            float partZone = vMeta.y;
            float chordV = vMeta.z;
            float slot = vMeta.w;

            bool isBald = vSpecies < 0.60;
            bool isOsprey = !isBald && vSpecies < 0.85;

            // Fine parallel feather barbules + layered wing covert scallops!
            float microNoise = fdNoise(vLocal.xz * 26.0 + vec2(vLocal.y * 18.0, slot * 7.0));
            float bodyScallop = scallopedFeathers(vec2(vUv.y * 22.0, vUv.x * 18.0));
            float wingCovert = scallopedFeathers(vec2(vUv.x * 24.0, vUv.y * 10.5));
            // Individual parallel secondary/primary flight feather divisions across the wing span!
            float secId = fract(vUv.x * 26.0);
            float secShadow = ss(0.0, 0.14, secId) * (1.0 - ss(0.86, 1.0, secId));
            float secQuill = 1.0 - ss(0.0, 0.08, abs(secId - 0.48));
            float chevronBarb = sin((vUv.y * 52.0 - abs(secId - 0.5) * 28.0) * 3.14159) * 0.5 + 0.5;

            vec3 alb;
            float specPow = 28.0;
            float specAmt = 0.12;
            float thinFeather = 0.0;

            if (partZone > 2.5) {
              // Glossy Raptor Eye: vivid golden-amber iris ring surrounding razor-sharp obsidian pupil!
              float rPupil = vUv.x;
              float isPupil = 1.0 - ss(0.42, 0.54, rPupil);
              vec3 irisCol = isBald ? vec3(0.95, 0.74, 0.18) : (isOsprey ? vec3(0.96, 0.68, 0.10) : vec3(0.42, 0.22, 0.06));
              alb = mix(irisCol * (0.8 + 0.3 * microNoise), vec3(0.015, 0.015, 0.02), isPupil);
              specPow = 180.0;
              specAmt = 1.65;
            } else if (partZone > 1.5) {
              // Heavy Hooked Golden Raptor Beak & Tucked Talons (subtle darker tip & nostril cere!)
              vec3 baseBeak = isOsprey ? vec3(0.11, 0.11, 0.12) : mix(vec3(0.96, 0.72, 0.12), vec3(0.86, 0.54, 0.08), ss(0.65, 1.0, chordV));
              alb = baseBeak * (0.90 + 0.14 * microNoise);
              specPow = 72.0;
              specAmt = 0.48;
            } else if (partZone > 0.5) {
              // Individual Fanned Tail Rectrices (w < 0.1) OR Splayed Wingtip Primary Feathers (w >= 0.1)!
              float quill = 1.0 - ss(0.0, 0.09, abs(vUv.y - 0.5));
              float edgeShade = ss(0.32, 0.50, abs(vUv.y - 0.5));
              float barbVane = sin((vUv.x * 85.0 - abs(vUv.y - 0.5) * 42.0) * 3.14159) * 0.5 + 0.5;
              thinFeather = 0.92;
              if (w < 0.1) {
                // Fanned Tail Rectrices!
                if (isBald) {
                  alb = vec3(0.93, 0.94, 0.95) * (0.88 + 0.12 * barbVane) * (1.0 - edgeShade * 0.20) + vec3(0.05) * quill;
                } else if (isOsprey) {
                  float bar = ss(0.35, 0.68, sin(chordV * 24.0) * 0.5 + 0.5);
                  alb = mix(vec3(0.16, 0.14, 0.12), vec3(0.76, 0.78, 0.80), bar) * (0.88 + 0.14 * barbVane) * (1.0 - edgeShade * 0.18);
                } else {
                  alb = mix(vec3(0.14, 0.09, 0.05), vec3(0.28, 0.19, 0.11), ss(0.1, 0.7, chordV)) * (0.86 + 0.18 * barbVane) * (1.0 - edgeShade * 0.22);
                }
              } else {
                // Splayed Emarginated Wingtip Primary Feathers (deep espresso-slate with crisp pale rachis shaft & subtle tip wear!)
                vec3 pBase = isBald ? vec3(0.058, 0.044, 0.036) : (isOsprey ? vec3(0.085, 0.078, 0.072) : vec3(0.075, 0.052, 0.034));
                vec3 pEdge = isBald ? vec3(0.135, 0.105, 0.078) : vec3(0.19, 0.15, 0.11);
                alb = mix(pBase, pEdge, barbVane * 0.42 + (1.0 - chordV) * 0.28);
                alb = mix(alb, alb * 1.55 + vec3(0.055), quill * 0.55);
                alb *= (1.0 - edgeShade * 0.26);
              }
            } else {
              // Continuous Watertight Body & Cambered Main Wings (ZERO discrete part-ID seams!)
              if (w < 0.04) {
                // ---- BODY, NECK, HEAD & RUMP ----
                // Natural feathered jagged collar boundary on Bald Eagle white head (z > 0.24) & white rump/undertail (z < -0.34)!
                float collarJagged = 0.235 + sin(atan(vLocal.x, vLocal.y - 0.03) * 14.0) * 0.022 + (microNoise - 0.5) * 0.024;
                float isHead = ss(collarJagged - 0.020, collarJagged + 0.022, vLocal.z);
                float isRump = 1.0 - ss(-0.37, -0.32, vLocal.z);

                vec3 torsoCol = isBald
                  ? mix(vec3(0.068, 0.044, 0.028), vec3(0.165, 0.112, 0.070), bodyScallop * 0.72 + microNoise * 0.28)
                  : (isOsprey
                    ? mix(vec3(0.082, 0.074, 0.066), vec3(0.16, 0.145, 0.125), bodyScallop * 0.65)
                    : mix(vec3(0.095, 0.062, 0.034), vec3(0.22, 0.145, 0.075), bodyScallop * 0.72));

                if (isOsprey) {
                  // Iconic Osprey snowy-white breast/belly + white crown with dark raptor bandit eye-stripe!
                  float belly = ss(0.02, -0.04, vLocal.y - 0.015);
                  torsoCol = mix(torsoCol, vec3(0.90, 0.91, 0.92) * (0.88 + 0.14 * bodyScallop), belly * 0.94);
                  float crown = ss(0.052, 0.078, vLocal.y) * isHead;
                  float throat = ss(0.042, 0.018, vLocal.y) * isHead;
                  torsoCol = mix(torsoCol, vec3(0.92, 0.93, 0.94) * (0.90 + 0.12 * microNoise), max(crown, throat));
                } else if (isBald) {
                  vec3 snowyHead = vec3(0.93, 0.94, 0.95) * (0.86 + 0.16 * bodyScallop);
                  torsoCol = mix(torsoCol, snowyHead, max(isHead, isRump));
                } else {
                  // Golden Eagle luminous burnished gold-amber hackles on crown & nape!
                  vec3 goldNape = vec3(0.46, 0.30, 0.11) * (0.84 + 0.24 * bodyScallop);
                  torsoCol = mix(torsoCol, goldNape, isHead * ss(0.03, 0.075, vLocal.y) * 0.88);
                }
                alb = torsoCol;
              } else {
                // ---- BROAD CAMBERED MAIN WINGS (Shingled Coverts -> Barred Secondary Flight Feathers!) ----
                float isFlight = ss(0.48, 0.56, chordV);
                float isOuterHand = ss(0.72, 0.86, w);
                thinFeather = max(isFlight * 0.75, isOuterHand * 0.85);

                // Upper/underwing layered covert feathers (with warm weathered bronze scalloped rims!)
                vec3 covertDark = isBald ? vec3(0.068, 0.046, 0.030) : (isOsprey ? vec3(0.078, 0.072, 0.064) : vec3(0.095, 0.062, 0.034));
                vec3 covertRim = isBald ? vec3(0.185, 0.132, 0.088) : (isOsprey ? vec3(0.18, 0.16, 0.13) : vec3(0.26, 0.175, 0.095));
                vec3 covertCol = mix(covertDark, covertRim, clamp((wingCovert - 0.35) * 1.15, 0.0, 1.0));
                if (isOsprey && N.y < 0.0) {
                  // Iconic crisp white Osprey underwing lining with dark carpal wrist patch!
                  float wristPatch = ss(0.28, 0.42, w) * (1.0 - ss(0.46, 0.60, w)) * (1.0 - ss(0.28, 0.45, chordV));
                  vec3 whiteLining = vec3(0.88, 0.90, 0.92) * (0.88 + 0.14 * wingCovert);
                  covertCol = mix(whiteLining, vec3(0.08, 0.07, 0.06), wristPatch * 0.90);
                }

                // Individual shingled secondary & primary flight feathers with dark overlap seams & subtle chevron barbs!
                vec3 flightDark = vec3(0.048, 0.038, 0.030);
                vec3 flightMid = isOsprey ? vec3(0.28, 0.26, 0.24) : vec3(0.135, 0.102, 0.074);
                float underBar = (N.y < 0.0) ? (0.45 + 0.55 * sin(chordV * 28.0 + w * 8.0)) : 0.35;
                vec3 flightCol = mix(flightDark, flightMid, clamp(chevronBarb * 0.45 + underBar * 0.45, 0.0, 1.0));
                flightCol *= (0.72 + 0.34 * secShadow);
                flightCol += vec3(0.045, 0.038, 0.030) * secQuill;
                // Subtle warm pale trailing edge fringe on greater coverts right above flight feathers (super realistic!)
                float covertFringe = ss(0.43, 0.49, chordV) * (1.0 - ss(0.50, 0.55, chordV)) * (1.0 - isOuterHand * 0.7);
                alb = mix(covertCol, flightCol, max(isFlight, isOuterHand * 0.85));
                alb += vec3(0.075, 0.056, 0.038) * covertFringe * (isOsprey ? 0.6 : 1.0);
              }
            }

            // Synchronized Golden Sunset / Tropical Daylight Lighting + Translucent Backlit Feather SSS!
            vec3 actSunDir = normalize(mix(uAirSunDir, FD_SUN_DIR, uForestDrive));
            vec3 actSunCol = mix(vec3(1.55, 1.48, 1.32), vec3(3.45, 1.72, 0.70), uForestDrive);
            float ndl = max(dot(N, actSunDir), 0.0);
            float wrapDiff = max(dot(N, actSunDir) * 0.55 + 0.45, 0.0);

            float backLit = pow(max(dot(V, -actSunDir), 0.0), 2.6) * thinFeather;
            vec3 featherSSS = mix(vec3(0.85, 0.68, 0.42), vec3(1.65, 0.78, 0.28), uForestDrive) * backLit * 0.90;

            float skyH = N.y * 0.5 + 0.5;
            vec3 skyAmb = mix(
              mix(vec3(0.15, 0.25, 0.35), vec3(0.38, 0.58, 0.84), skyH),
              mix(vec3(0.24, 0.17, 0.11), vec3(0.32, 0.40, 0.60), skyH),
              uForestDrive
            );

            vec3 H = normalize(V + actSunDir);
            float spec = pow(max(dot(N, H), 0.0), specPow) * specAmt;
            float fresRim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * (0.28 + 0.72 * max(0.0, dot(V, -actSunDir)));
            vec3 rimCol = mix(vec3(0.62, 0.78, 0.95), vec3(1.45, 0.82, 0.36), uForestDrive) * fresRim * 0.36;

            vec3 lit = alb * (actSunCol * (ndl * 0.78 + wrapDiff * 0.22) + skyAmb * 0.92 + featherSSS) + actSunCol * spec + rimCol;
            fragColor = vec4(applyForestMist(lit, vWPos), 1.0);
          }
        `,
      }),
      sharedUniforms
    ),
    count
  );

  const rng = createRng(7714);
  const orbitData = new Float32Array(count * 4);
  const flightData = new Float32Array(count * 4);
  const styleData = new Float32Array(count * 4);
  const dummy = new THREE.Object3D();

  // Organic soaring zones: 10 over Forest Drive River Valley, 8 over Alpine Lake & Village, 6 soaring high in NW Sunset Canyon!
  for (let i = 0; i < count; i++) {
    let cx, cy, cz, rx, rz;
    if (i < 10) {
      cx = rng.range(-36.0, 26.0);
      cy = rng.range(58.0, 86.0);
      cz = rng.range(-425.0, -210.0);
      rx = rng.range(24.0, 48.0);
      rz = rng.range(30.0, 58.0);
    } else if (i < 18) {
      cx = rng.range(-55.0, 68.0);
      cy = rng.range(62.0, 90.0);
      cz = rng.range(-635.0, -525.0);
      rx = rng.range(32.0, 62.0);
      rz = rng.range(28.0, 52.0);
    } else {
      cx = rng.range(-195.0, -78.0);
      cy = rng.range(64.0, 96.0);
      cz = rng.range(-820.0, -645.0);
      rx = rng.range(36.0, 68.0);
      rz = rng.range(36.0, 64.0);
    }
    const dir = rng() > 0.45 ? 1.0 : -1.0;
    orbitData[i * 4 + 0] = cx;
    orbitData[i * 4 + 1] = cy;
    orbitData[i * 4 + 2] = cz;
    orbitData[i * 4 + 3] = rx;

    flightData[i * 4 + 0] = rz;
    flightData[i * 4 + 1] = dir * rng.range(0.085, 0.145);
    flightData[i * 4 + 2] = rng() * Math.PI * 2;
    flightData[i * 4 + 3] = rng.range(1.6, 3.8);

    styleData[i * 4 + 0] = rng.range(0.84, 1.18); // True 1.85m..2.55m majestic alpine eagle wingspan!
    styleData[i * 4 + 1] = rng();                 // Species selector (Bald Eagle / Osprey / Golden Eagle)
    styleData[i * 4 + 2] = rng.range(3.6, 5.2);   // Slow powerful raptor wingbeat cadence
    styleData[i * 4 + 3] = rng();                 // Independent soaring/gliding phase seed

    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  geo.setAttribute('aBirdOrbit', new THREE.InstancedBufferAttribute(orbitData, 4));
  geo.setAttribute('aBirdFlight', new THREE.InstancedBufferAttribute(flightData, 4));
  geo.setAttribute('aBirdStyle', new THREE.InstancedBufferAttribute(styleData, 4));
  inst.instanceMatrix.needsUpdate = true;
  inst.frustumCulled = false;
  if (typeof window !== 'undefined') {
    window.__getValleyBirdPose = (idx = 0) => {
      const i = Math.max(0, Math.min(count - 1, idx));
      const t = sharedUniforms.uTime?.value || 0;
      const cx = orbitData[i * 4 + 0], cy = orbitData[i * 4 + 1], cz = orbitData[i * 4 + 2], rx = orbitData[i * 4 + 3];
      const rz = flightData[i * 4 + 0], spd = flightData[i * 4 + 1], ph = flightData[i * 4 + 2], amp = flightData[i * 4 + 3];
      const evalP = (tt) => {
        const a = ph + tt * spd;
        return [cx + Math.cos(a) * rx + Math.sin(a * 0.5) * rx * 0.22, cy + Math.sin(a * 2.0 + ph * 1.7) * amp, cz + Math.sin(a) * rz];
      };
      return { pos: evalP(t), next: evalP(t + 0.15), species: styleData[i * 4 + 1], scale: styleData[i * 4 + 0] };
    };
  }
  return { mesh: inst, geo };
}

// ============================================================================
// Main Assembly: Compile 1:1 Forest-Drive Lakeside Highway & Alpine Mirror Valley
// ============================================================================
export function compileForestRiverValley(sharedUniforms) {
  const group = new THREE.Group();
  group.name = 'ForestDriveRiverValley';
  const disposables = [];
  const instancedSets = [];

  // 1. Lakeside 2-Lane Forest Highway, Reflector Posts, Pier, Arched Bridge & Northern Mountain Tunnel
  const infra = buildScenicHighwayAndBridge(sharedUniforms);
  group.add(infra.group);
  disposables.push(...infra.disposables);

  // 1B. Full Coastal Loop Connectors: East Headland Road + Vermilion-Red Creek-Mouth Arch Bridge + West Mountain Tunnel Exit & Pass Road!
  const coastalLoop = buildCoastalLoopConnectors(sharedUniforms, infra.roadMat, infra.archMat);
  group.add(coastalLoop.group);
  disposables.push(...coastalLoop.disposables);

  const sharedFloraMat = createForestMaterial(sharedUniforms, { instanced: true, windSway: 1.0 });
  const sharedRockMat = createForestMaterial(sharedUniforms, { instanced: true, windSway: 0.0 });
  disposables.push(sharedFloraMat, sharedRockMat);

  const ashMats = createStructuredAshMaterials(sharedUniforms, {
    windStrength: new THREE.Vector3(0.55, 0.06, 0.55),
    windFrequency: 0.62,
  });
  disposables.push(ashMats.barkMat, ashMats.leafMat);
  const ashScalers = [];

  function addInstancedSet(baseGeo, mat, placements) {
    if (!placements.length) return;
    const geo = baseGeo.clone();
    const mesh = new THREE.InstancedMesh(geo, mat, placements.length);
    const dummy = new THREE.Object3D();
    const tints = new Float32Array(placements.length * 4);
    for (let i = 0; i < placements.length; i++) {
      const p = placements[i];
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
    geo.setAttribute('aInstTint', new THREE.InstancedBufferAttribute(tints, 4));
    mesh.frustumCulled = false;
    group.add(mesh);
    disposables.push(geo);
    instancedSets.push({ mesh, maxCount: placements.length });
  }

  const rng = createRng(921052);
  const isClearRoad = (x, z, pad = 5.4) => {
    if (z < -160 && z > -436 && Math.abs(x - forestRoadX(z)) < pad) return false;
    // Keep sweeping R=9.5m South Turn Arc & Red Bridge East Y-Interchange (+32..+51, -148..-168) 100% clear!
    if (x >= 30.0 && x <= 52.0 && z <= -147.0 && z >= -170.0) {
      for (let k = 0; k <= 8; k++) {
        const sp = southTurnRoadPos(k / 8);
        if (Math.hypot(x - sp.x, z - sp.z) < pad + 1.8) return false;
      }
    }
    // Keep wide R=16m Quarter-Circle Bridge Turn (center=(10.5,-434), R=16m) 100% clear of trees, shrubs & boulders!
    if (x >= 9.5 && x <= 34.0 && z <= -432.5 && z >= -458.5) {
      const arcDist = Math.abs(Math.hypot(x - 10.5, z + 434.0) - 16.0);
      if (arcDist < pad + 1.2) return false;
    }
    // Keep Arched Steel Bridge deck & Mountain Tunnel Portal entrance (x ∈ [-24.5, 13.0]) 100% unobstructed!
    if (Math.abs(z - BRIDGE_Z) < 8.5 && x > -24.5 && x < 13.5) return false;
    if (Math.hypot(x - (forestRoadX(-182) + 8.6), z + 182) < 9.5) return false;
    if (isInsidePiscineFootprint(x, z, 3.5, 3.5)) return false;
    if (isInsideRiverMouthBeach(x, z, 2.0)) return false;
    // Keep the 30m Whitewater Rapids Spillway Gorge & Elevated Alpine Headwaters Lake water 100% clear of trees!
    if (z <= -494.0 && z >= -534.0 && Math.abs(x - rapidsCenterX(z)) < rapidsHalfWidth(z) + 3.2) return false;
    if (z <= -514.0 && okinawaHeight(x, z) < ALPINE_LAKE_Y + 0.9) return false;
    // Keep Abandoned Overgrown Carriage Road corridor clear of blocking trunks (trees frame the verge right outside!)
    if (isOnCarriageRoad(x, z, 4.95)) return false;
    return true;
  };
  const isOverTunnelCap = (x, z) => x < -24.5 && x > -63.0 && Math.abs(z - BRIDGE_Z) < 23.0;
  const valleySurfaceY = (x, z) => {
    const h = okinawaHeight(x, z);
    if (isOverTunnelCap(x, z) && infra.tunnelCapTopY) {
      return Math.max(h, infra.tunnelCapTopY(x, z));
    }
    return h;
  };

  // 2 & 3. Structured Ash Growth Forest across Forest Drive Highway, Creek Valley, Tunnel Peaks, West Pass & Alpine Lake!
  //   - heroAshPlaces (ashMedium exact 4-level contract): Lone Lakeside Promontory Ash + Roadside & Lower Bank Ash Trees!
  //   - midAshPlaces  (ashMidForest 3-level Ash): East Highway Hillside, West Creek Ridge, Tunnel Caps, West Pass & Alpine Rim!
  //   - farAshPlaces  (ashFarCanopy 2-level Ash): Distant Ridges, Alpine Highlands & NW Glacial Canyon Banks!
  const heroAshPlaces = [];
  const midAshPlaces = [];
  const farAshPlaces = [];

  // Iconic Lone Lakeside Shore Ash Specimen on the mossy promontory at z = -295
  {
    const spZ = -295.0;
    const spX = forestRoadX(spZ) - 5.35;
    heroAshPlaces.push({
      x: spX,
      y: Math.max(0.15, okinawaHeight(spX, spZ) - 0.85),
      z: spZ,
      height: 17.8,
      widthScale: 1.06,
      rx: 0.04,
      ry: 0.55,
      rz: -0.09,
      tr: 0.88,
      tg: 1.04,
      tb: 0.62,
      seed: 0.17,
    });
  }

  const pushValleyAsh = (x, z, {
    onTunnelPeak = false,
    tier = 'mid',
    hMin = 13.0,
    hMax = 21.5,
    autumnChance = 0.24,
  } = {}) => {
    if (!onTunnelPeak && !isClearRoad(x, z, 5.4)) return false;
    const h = valleySurfaceY(x, z);
    if (h < 1.2 || h > 72.0) return false;
    if (!onTunnelPeak && x < -20.5 && x > -64.0 && Math.abs(z - BRIDGE_Z) < 12.5 && h < 20.5) return false;
    if (!onTunnelPeak && z > -205.0) {
      const gx = (okinawaHeight(x + 1.8, z) - okinawaHeight(x - 1.8, z)) / 3.6;
      const gz = (okinawaHeight(x, z + 1.8) - okinawaHeight(x, z - 1.8)) / 3.6;
      const ny = 1.0 / Math.hypot(gx, 1.0, gz);
      if (ny < 0.72) return false;
    }
    const isAutumn = rng() < autumnChance;
    const shade = rng.range(0.76, 1.12);
    // Natural emerald/olive summer Ash blended with sunlit golden-amber autumn Ash along Forest Drive!
    const tr = isAutumn ? rng.range(1.18, 1.48) * shade : rng.range(0.68, 0.94) * shade;
    const tg = isAutumn ? rng.range(0.84, 1.14) * shade : rng.range(0.88, 1.14) * shade;
    const tb = isAutumn ? rng.range(0.24, 0.42) * shade : rng.range(0.50, 0.72) * shade;
    const rec = {
      x,
      y: h - 0.85,
      z,
      height: rng.range(hMin, hMax),
      widthScale: rng.range(0.88, 1.14),
      rx: (rng() - 0.5) * 0.05,
      ry: rng() * Math.PI * 2,
      rz: (rng() - 0.5) * 0.05,
      tr,
      tg,
      tb,
      seed: rng(),
    };
    if (tier === 'hero') heroAshPlaces.push(rec);
    else if (tier === 'far') farAshPlaces.push(rec);
    else midAshPlaces.push(rec);
    return true;
  };

  // 3a. Hero Roadside Ash Alley framing Forest Drive Highway (East Verge + Lower West Creek Bank: 148 full ashMedium trees!)
  let hEast = 0;
  for (let i = 0; i < 820 && hEast < 88; i++) {
    const z = rng.range(-148, -448);
    const x = forestRoadX(z) + 5.8 + Math.pow(rng(), 1.45) * 20.0;
    if (pushValleyAsh(x, z, { tier: 'hero', hMin: 11.5, hMax: 18.8, autumnChance: 0.46 })) hEast++;
  }
  let hWest = 0;
  for (let i = 0; i < 650 && hWest < 60; i++) {
    const z = rng.range(-190, -456);
    const wb = riverWaterBounds(z);
    const x = wb.minX - 3.4 - Math.pow(rng(), 1.35) * 24.0;
    if (pushValleyAsh(x, z, { tier: 'hero', hMin: 12.0, hMax: 19.5, autumnChance: 0.36 })) hWest++;
  }

  // 3b. East Highway Granite Hillside Mid-Slope Ash Forest (240 trees)
  let cEast = 0;
  for (let i = 0; i < 1100 && cEast < 240; i++) {
    const z = rng.range(-156, -482);
    const x = forestRoadX(z) + 18.0 + Math.pow(rng(), 1.25) * 74.0;
    if (pushValleyAsh(x, z, { tier: 'mid', hMin: 14.0, hMax: 23.0, autumnChance: 0.28 })) cEast++;
  }

  // 3c. Towering Forested West Creek Valley Mountain Ridge (290 mid + 140 upper far Ash trees!)
  let cWest = 0;
  for (let i = 0; i < 1500 && cWest < 290; i++) {
    const z = rng.range(-182, -496);
    const wb = riverWaterBounds(z);
    const distOut = Math.pow(rng(), 1.22) * 108.0;
    const x = wb.minX - 10.0 - distOut;
    if (pushValleyAsh(x, z, { tier: distOut > 56.0 ? 'far' : 'mid', hMin: 14.0, hMax: 24.0, autumnChance: 0.22 })) cWest++;
  }

  // 3d. 3D Mountain Tunnel Peak directly above North Steel Bridge Tunnel Portal (64 Ash trees!)
  let cTun = 0;
  for (let i = 0; i < 280 && cTun < 64; i++) {
    const z = BRIDGE_Z + rng.range(-21.0, 21.0);
    const x = rng.range(-61.0, -25.4);
    if (pushValleyAsh(x, z, { onTunnelPeak: true, tier: 'mid', hMin: 12.0, hMax: 19.5, autumnChance: 0.25 })) cTun++;
  }

  // 3e. Distant Western & Northern Alpine Valley Ridge Silhouettes (160 far Ash trees!)
  let cFar = 0;
  for (let i = 0; i < 540 && cFar < 160; i++) {
    const z = rng() < 0.65 ? rng.range(-195, -495) : -468.0 - Math.pow(rng(), 1.1) * 40.0;
    const x = z > -468.0 ? -125.0 - Math.pow(rng(), 1.2) * 120.0 : rng.range(-180, 120);
    if (pushValleyAsh(x, z, { tier: 'far', hMin: 16.0, hMax: 26.0, autumnChance: 0.18 })) cFar++;
  }

  // 3f. Lush Forested Hills framing West Mountain Tunnel Exit & West Pass Road (210 Ash trees!)
  const isClearWestPass = (x, z) => {
    for (let k = 0; k <= 12; k++) {
      const wp = westPassRoadPos(k / 12);
      if (Math.hypot(x - wp.x, z - wp.z) < 6.4) return false;
    }
    const dx = x - WEST_TUNNEL_PORTAL.x;
    const dz = z - WEST_TUNNEL_PORTAL.z;
    const outDist = dx * WEST_TUNNEL_PORTAL.dirX + dz * WEST_TUNNEL_PORTAL.dirZ;
    const latDist = Math.abs(dx * WEST_TUNNEL_PORTAL.dirZ - dz * WEST_TUNNEL_PORTAL.dirX);
    if (outDist > -2.5 && outDist < 12.0 && latDist < 8.5) return false;
    return true;
  };
  let cWPass = 0;
  for (let i = 0; i < 1200 && cWPass < 210; i++) {
    let x, z;
    if (i < 460) {
      x = rng.range(-270.0, -195.0);
      z = rng.range(-182.0, -100.0);
    } else if (i < 900) {
      x = rng.range(-192.0, -100.0);
      z = rng.range(-202.0, -124.0);
    } else {
      x = WEST_TUNNEL_PORTAL.x - rng.range(4.0, 30.0) + rng.range(-18.0, 18.0);
      z = WEST_TUNNEL_PORTAL.z - rng.range(4.0, 34.0) + rng.range(-14.0, 14.0);
    }
    if (!isClearWestPass(x, z)) continue;
    const capH = coastalLoop.westTunnelWorldCapY(x, z);
    const h = Math.max(okinawaHeight(x, z), capH);
    if (h < 5.0 || h > 64.0) continue;
    const hSample = (sx, sz) => Math.max(okinawaHeight(sx, sz), coastalLoop.westTunnelWorldCapY(sx, sz));
    const gxW = (hSample(x + 1.8, z) - hSample(x - 1.8, z)) / 3.6;
    const gzW = (hSample(x, z + 1.8) - hSample(x, z - 1.8)) / 3.6;
    if (Math.hypot(gxW, gzW) > 1.05) continue;
    const shade = rng.range(0.74, 1.08);
    const rec = {
      x,
      y: h - 0.85,
      z,
      height: rng.range(12.5, 20.5),
      widthScale: rng.range(0.90, 1.15),
      rx: (rng() - 0.5) * 0.05,
      ry: rng() * Math.PI * 2,
      rz: (rng() - 0.5) * 0.05,
      tr: rng.range(0.68, 0.94) * shade,
      tg: rng.range(0.88, 1.12) * shade,
      tb: rng.range(0.52, 0.72) * shade,
      seed: rng(),
    };
    if (cWPass < 24) heroAshPlaces.push(rec);
    else midAshPlaces.push(rec);
    cWPass++;
  }

  // 3g. Elevated Alpine Headwaters Lake Shores, Rapids Gorge Rim & Eastern Ridge behind Saint-Ormes Village (320 Ash trees!)
  let cAlpine = 0;
  for (let i = 0; i < 2000 && cAlpine < 320; i++) {
    const z = rng.range(-738.0, -497.5);
    const x = rng.range(-190.0, 215.0);
    if (z >= -534.0 && Math.abs(x - rapidsCenterX(z)) < rapidsHalfWidth(z) + 3.4) continue;
    if (z <= -594.0 && Math.abs(x - inflowCenterX(z)) < inflowHalfWidth(z) + 4.0) continue;
    if (isInsideAlpineVillage(x, z, 3.0, 3.0)) continue;
    if (isOnCarriageRoad(x, z, 4.95)) continue;
    const h = okinawaHeight(x, z);
    const maxAlpineTreeH = x > 120.0 ? 84.0 : 42.0;
    if (h < ALPINE_LAKE_Y + 1.15 || h > maxAlpineTreeH) continue;
    const inSunsetGap = x < -80.0 && z < -525.0;
    const shade = rng.range(0.74, 1.08);
    const isAutumn = rng() < 0.28;
    const rec = {
      x,
      y: h - 0.85,
      z,
      height: inSunsetGap ? rng.range(8.5, 13.5) : rng.range(12.5, 21.0),
      widthScale: rng.range(0.90, 1.14),
      rx: (rng() - 0.5) * 0.05,
      ry: rng() * Math.PI * 2,
      rz: (rng() - 0.5) * 0.05,
      tr: (isAutumn ? rng.range(1.14, 1.42) : rng.range(0.68, 0.94)) * shade,
      tg: (isAutumn ? rng.range(0.86, 1.12) : rng.range(0.88, 1.12)) * shade,
      tb: (isAutumn ? rng.range(0.28, 0.44) : rng.range(0.52, 0.72)) * shade,
      seed: rng(),
    };
    if (x > 30.0 && x < 140.0 && z > -625.0 && z < -520.0 && cAlpine < 120) midAshPlaces.push(rec);
    else farAshPlaces.push(rec);
    cAlpine++;
  }

  // 3h. NW Glacial Canyon Banks climbing into Sunset Pass (290 Ash trees!)
  let cInflow = 0;
  for (let i = 0; i < 1800 && cInflow < 290; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tZ = Math.pow(rng(), 0.90);
    const z = lerp(-604.0, -1010.0, tZ);
    const bankSpread = lerp(46.0, 82.0, tZ);
    const x = inflowCenterX(z) + side * (inflowHalfWidth(z) + 3.4 + Math.pow(rng(), 1.10) * bankSpread);
    const wy = inflowSurfaceY(z);
    const h = okinawaHeight(x, z);
    if (h < wy + 0.90 || h > 98.0) continue;
    const shade = rng.range(0.70, 1.04);
    farAshPlaces.push({
      x,
      y: h - 0.85,
      z,
      height: rng.range(11.0, 20.0) * lerp(0.92, 1.28, tZ),
      widthScale: rng.range(0.92, 1.16),
      rx: (rng() - 0.5) * 0.05,
      ry: rng() * Math.PI * 2,
      rz: (rng() - 0.5) * 0.05,
      tr: rng.range(0.66, 0.92) * shade,
      tg: rng.range(0.86, 1.10) * shade,
      tb: rng.range(0.50, 0.72) * shade,
      seed: rng(),
    });
    cInflow++;
  }

  ashScalers.push(
    addInstancedAshForest({
      group,
      disposables,
      materials: ashMats,
      records: heroAshPlaces,
      preset: ashMedium,
      variantCount: 3,
    }),
    addInstancedAshForest({
      group,
      disposables,
      materials: ashMats,
      records: midAshPlaces,
      preset: ashMidForest,
      variantCount: 3,
    }),
    addInstancedAshForest({
      group,
      disposables,
      materials: ashMats,
      records: farAshPlaces,
      preset: ashFarCanopy,
      variantCount: 2,
    })
  );

  // 5. GPU-Computed Grass Carpet lining Forest Drive Highway Verges, South Turn, East/West Pass Roads, Creek Banks & Alpine Lake Shore!
  const sampleValleyNormal = (x, z) => {
    const eps = 0.85;
    const sx = (okinawaHeight(x + eps, z) - okinawaHeight(x - eps, z)) / (2.0 * eps);
    const sz = (okinawaHeight(x, z + eps) - okinawaHeight(x, z - eps)) / (2.0 * eps);
    const inv = 1.0 / Math.hypot(sx, 1.0, sz);
    return { nx: -sx * inv, ny: inv, nz: -sz * inv };
  };

  const highwayGrassGrid = 256;
  const maxHighwayGrass = highwayGrassGrid * highwayGrassGrid; // 65,536 GPU-computed 14-segment Bezier blades!
  const highwayGrassPlaces = [];

  for (let i = 0; i < 185000 && highwayGrassPlaces.length < maxHighwayGrass; i++) {
    let x, z, tintBias = 0.25, hScale = 1.0;
    if (i < 92000) {
      // Dense golden-olive & emerald roadside verges along the ENTIRE Forest Drive Lakeside Highway!
      z = rng.range(-144.0, -452.0);
      const rightSide = rng() < 0.72;
      x = rightSide
        ? forestRoadX(z) + 4.15 + Math.pow(rng(), 1.65) * 16.5
        : forestRoadX(z) - 4.20 - Math.pow(rng(), 1.35) * 5.2;
      tintBias = rightSide ? 0.42 : 0.22;
      hScale = rightSide ? rng.range(0.85, 1.35) : rng.range(0.72, 1.15);
    } else if (i < 130000) {
      // West Creek Bank grassy meadows directly across the stream from the highway
      z = rng.range(-188.0, -468.0);
      const wb = riverWaterBounds(z);
      x = wb.minX - 1.6 - Math.pow(rng(), 1.25) * 26.0;
      tintBias = 0.30;
      hScale = rng.range(0.80, 1.32);
    } else if (i < 158000) {
      // East Coastal Loop Road & West Pass Road grassy shoulders
      if (rng() < 0.5) {
        const ep = eastCoastRoadPos(rng());
        const side = rng() < 0.5 ? -1 : 1;
        const off = 4.2 + Math.pow(rng(), 1.35) * 9.5;
        x = ep.x + side * off;
        z = ep.z + (rng() - 0.5) * 4.5;
      } else {
        const wp = westPassRoadPos(rng());
        const side = rng() < 0.5 ? -1 : 1;
        const off = 4.3 + Math.pow(rng(), 1.35) * 10.5;
        x = wp.x + side * off;
        z = wp.z + (rng() - 0.5) * 4.5;
        if (!isClearWestPass(x, z)) continue;
      }
      tintBias = 0.28;
      hScale = rng.range(0.72, 1.18);
    } else {
      // Elevated Alpine Headwaters Lake mossy shoreline grass (outside Saint-Ormes Village & Carriage Road)
      z = rng.range(-636.0, -516.0);
      x = rng.range(-95.0, 95.0);
      if (isInsideAlpineVillage(x, z, 2.0, 2.0)) continue;
      if (isOnCarriageRoad(x, z, 4.0)) continue;
      const hChk = okinawaHeight(x, z);
      if (hChk < ALPINE_LAKE_Y + 0.45 || hChk > ALPINE_LAKE_Y + 9.5) continue;
      tintBias = 0.18;
      hScale = rng.range(0.70, 1.15);
    }

    if (!isClearRoad(x, z, 4.05)) continue;
    const h = okinawaHeight(x, z);
    if (z > -510.0 && (h < 0.35 || h > 22.0)) continue;
    const n = sampleValleyNormal(x, z);
    if (n.ny < 0.64) continue;

    highwayGrassPlaces.push({
      x,
      y: h - 0.03,
      z,
      nx: n.nx,
      ny: n.ny,
      nz: n.nz,
      scale: hScale,
      tint: clamp(tintBias + (rng() - 0.5) * 0.36, 0.0, 1.0),
    });
  }

  const highwayGpuGrass = createWorldGpuGrassField({
    gridSize: highwayGrassGrid,
    placements: highwayGrassPlaces,
    sharedUniforms,
    bladeHeightMin: 0.34,
    bladeHeightMax: 0.80,
    bladeWidthMin: 0.018,
    bladeWidthMax: 0.048,
    bendAmountMin: 0.20,
    bendAmountMax: 0.58,
    clumpSize: 1.35,
    clumpRadius: 2.45,
    windDir: new THREE.Vector2(0.86, -0.51),
    windScale: 0.14,
    windSpeed: 0.58,
    windStrength: 0.40,
    swayStrength: 0.12,
    baseColor: '#0b1c06',
    tipColor: '#3f8629',
    altTipColor: '#9c7f28',
    groundColor: '#1b260d',
    lodRange: [14, 42],
    cullParams: [55, 145, 1.9],
    windDistanceRange: [42, 145],
    maxActiveDistance: 280,
    minWaterY: -0.5,
  });
  group.add(highwayGpuGrass.object);

  // Accent low deep-crimson roadside berry shrubs peeking out of the GPU grass verge (cover.jpg bottom-right!)
  const scrubPlaces = [];
  for (let i = 0; i < 1200 && scrubPlaces.length < 280; i++) {
    const z = rng.range(-146, -442);
    const x = forestRoadX(z) + 4.85 + Math.pow(rng(), 1.85) * 12.0;
    if (!isClearRoad(x, z, 4.50)) continue;
    const h = okinawaHeight(x, z);
    if (h < 0.45 || h > 15.0) continue;
    const sX = Math.abs(okinawaHeight(x + 0.8, z) - okinawaHeight(x - 0.8, z));
    const sZ = Math.abs(okinawaHeight(x, z + 0.8) - okinawaHeight(x, z - 0.8));
    if (sX > 1.25 || sZ > 1.25) continue;
    const sc = rng.range(0.75, 1.32);
    scrubPlaces.push({
      x, y: h - 0.30, z,
      ry: rng() * Math.PI * 2, rx: 0, rz: 0,
      sx: sc, sy: sc * rng.range(0.68, 1.04), sz: sc,
      tr: rng.range(0.88, 1.16), tg: rng.range(0.85, 1.12), tb: rng.range(0.85, 1.12),
      seed: rng(),
    });
  }
  addInstancedSet(buildUnderstoryArchetype(303, 0), sharedFloraMat, scrubPlaces);

  // 6. Dark Shadowed 19-Plane Cleaved Granite Cliff Outcrops strictly embedded behind roadside verge (ZERO floating boulders!)
  const boulderPlaces = [];
  for (let i = 0; i < 650 && boulderPlaces.length < 160; i++) {
    const z = rng.range(-142, -445);
    const rightSide = rng() < 0.88;
    const sc = rightSide ? rng.range(1.3, 3.2) : rng.range(0.75, 1.6);
    const sx = sc * rng.range(0.95, 1.40);
    const x = rightSide
      ? forestRoadX(z) + 6.8 + sx * 0.92 + Math.pow(rng(), 1.55) * 16.0
      : forestRoadX(z) - 6.2 - sx * 0.85 - rng() * 2.8;
    if (!isClearRoad(x, z, 5.4 + sx * 0.88)) continue;
    const h = okinawaHeight(x, z);
    if (h < -0.5 || h > 18.0) continue;
    const sX = Math.abs(okinawaHeight(x + 1.0, z) - okinawaHeight(x - 1.0, z));
    const sZ = Math.abs(okinawaHeight(x, z + 1.0) - okinawaHeight(x, z - 1.0));
    if (sX > 1.45 || sZ > 1.45) continue;
    boulderPlaces.push({
      x, y: h - sc * 0.56, z,
      ry: rng() * Math.PI * 2,
      rx: (rng() - 0.5) * 0.30, rz: (rng() - 0.5) * 0.30,
      sx, sy: sc * rng.range(0.62, 1.02), sz: sc * rng.range(0.95, 1.40),
      tr: rng.range(0.75, 1.05), tg: rng.range(0.75, 1.05), tb: rng.range(0.78, 1.08),
      seed: rng(),
    });
  }
  addInstancedSet(buildGraniteBoulderGeo(404), sharedRockMat, boulderPlaces);

  // 7. Exact 39-Summit Glacier Mountain Range & Iconic Matterhorn Snow-Capped Peak (src/terrain.cpp!)
  const mountains = buildExactForestDriveMountains(sharedUniforms);
  group.add(mountains.mesh);
  disposables.push(mountains.geo, mountains.mat);

  // 8. GTA 6 / RDR2 Soaring Alpine Raptors (Bald Eagles, Ospreys & Golden Eagles) across River Canyon, Alpine Lake & Sunset Pass
  const birds = buildValleyBirds(sharedUniforms, 24);
  group.add(birds.mesh);
  disposables.push(birds.geo, birds.mesh.material);

  // Watertight 3D Underground Tunnel Bore & Sculpted Portal Mountain-Cap Collider:
  // 1) Prevents free-cam / vista flights from EVER clipping behind either granite portal overhang cap
  //    (North cap x ∈ [-65..-20.3] or West cap lx ∈ [-43.5..+0.65]) into the hollow mountain interior!
  // 2) Allows smooth full-length 372m free-cam flight cleanly INSIDE the curved illuminated tunnel bore
  //    while solidly confining camera within the concrete walls, floor, and semicircular arch ceiling!
  const tunSpine = coastalLoop.tSpine || [];
  const tunTotalLen = coastalLoop.totalTunLen || 0.0;
  let camInTunnelBore = false;

  function northTunnelCapCollisionY(wx, wz) {
    if (infra.tunnelCapTopY && wx <= -20.35 && wx >= -64.5 && Math.abs(wz + 450.0) <= 25.5) {
      return infra.tunnelCapTopY(clamp(wx, -65.0, -21.5), wz);
    }
    return -999.0;
  }

  function queryTunnelBore(pos) {
    if (tunSpine.length < 2) return null;
    // Fast bounding box reject around the entire 372m tunnel corridor
    if (pos.x > -16.0 || pos.x < -252.0 || pos.z > -166.0 || pos.z < -462.0) return null;

    let bestDistSq = 1e18;
    let bestI = 0;
    let bestT = 0.0;
    const lastSeg = tunSpine.length - 2;
    for (let i = 0; i <= lastSeg; i++) {
      const a = tunSpine[i].p;
      const b = tunSpine[i + 1].p;
      const abx = b.x - a.x;
      const abz = b.z - a.z;
      const lenSq = abx * abx + abz * abz;
      const t = lenSq > 1e-6 ? clamp(((pos.x - a.x) * abx + (pos.z - a.z) * abz) / lenSq, 0.0, 1.0) : 0.0;
      const cx = a.x + abx * t;
      const cz = a.z + abz * t;
      const dSq = (pos.x - cx) * (pos.x - cx) + (pos.z - cz) * (pos.z - cz);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestI = i;
        bestT = t;
      }
    }

    const s0 = tunSpine[bestI];
    const s1 = tunSpine[bestI + 1];
    const ptX = lerp(s0.p.x, s1.p.x, bestT);
    const ptY = lerp(s0.p.y, s1.p.y, bestT);
    const ptZ = lerp(s0.p.z, s1.p.z, bestT);
    let rx = lerp(s0.right.x, s1.right.x, bestT);
    let rz = lerp(s0.right.z, s1.right.z, bestT);
    const rl = Math.hypot(rx, rz) || 1.0;
    rx /= rl;
    rz /= rl;
    let tx = lerp(s0.tan.x, s1.tan.x, bestT);
    let tz = lerp(s0.tan.z, s1.tan.z, bestT);
    const tl = Math.hypot(tx, tz) || 1.0;
    tx /= tl;
    tz /= tl;

    let dAlong = lerp(s0.d, s1.d, bestT);
    if (bestI === 0 && bestT <= 0.0001) {
      dAlong = (pos.x - s0.p.x) * tx + (pos.z - s0.p.z) * tz;
    } else if (bestI === lastSeg && bestT >= 0.9999) {
      dAlong = tunTotalLen + (pos.x - s1.p.x) * tx + (pos.z - s1.p.z) * tz;
    }
    const dx = pos.x - ptX;
    const dz = pos.z - ptZ;
    const signedLat = dx * rx + dz * rz;
    const latAbs = Math.abs(signedLat);
    const rIn = lerp(s0.rIn, s1.rIn, bestT);
    const ySpring = lerp(s0.ySpring, s1.ySpring, bestT);
    const rSafe = rIn - 0.95;
    const clampedLat = Math.min(latAbs, rSafe);
    const ceilY = ySpring + Math.sqrt(Math.max(0.0, rSafe * rSafe - clampedLat * clampedLat));
    return {
      ptX, ptY, ptZ, rx, rz, dAlong, signedLat, latAbs, rIn, rSafe, ySpring,
      floorY: ptY + 1.05,
      ceilY,
    };
  }

  function resolveCollision(pos, clearance = 1.15, { allowTunnel = true } = {}) {
    if (!allowTunnel) camInTunnelBore = false;
    const q = allowTunnel ? queryTunnelBore(pos) : null;

    if (camInTunnelBore) {
      if (
        !q ||
        q.dAlong < -1.65 ||
        q.dAlong > tunTotalLen + 1.65 ||
        q.latAbs > q.rIn + 2.8 ||
        pos.y > q.ySpring + q.rIn + 3.5 ||
        pos.y < q.ptY - 2.8
      ) {
        camInTunnelBore = false;
      } else {
        if (q.latAbs > q.rSafe) {
          const sign = q.signedLat >= 0 ? 1.0 : -1.0;
          pos.x = q.ptX + q.rx * sign * q.rSafe;
          pos.z = q.ptZ + q.rz * sign * q.rSafe;
        }
        const effLat = Math.min(q.latAbs, q.rSafe);
        const maxCeil = q.ySpring + Math.sqrt(Math.max(0.0, q.rSafe * q.rSafe - effLat * effLat));
        if (pos.y < q.floorY) pos.y = q.floorY;
        if (pos.y > maxCeil) pos.y = maxCeil;
        return true;
      }
    }

    if (
      allowTunnel &&
      q &&
      q.dAlong >= -1.65 &&
      q.dAlong <= tunTotalLen + 1.65 &&
      q.latAbs <= q.rSafe &&
      pos.y >= q.ptY - 0.2 &&
      pos.y <= q.ceilY + 0.15
    ) {
      camInTunnelBore = true;
      if (pos.y < q.floorY) pos.y = q.floorY;
      if (pos.y > q.ceilY) pos.y = q.ceilY;
      return true;
    }

    // Outside the tunnel bore: 3D surface-normal sphere collision over BOTH steep granite portal caps!
    // Pushing along the true 3D outward surface normal guarantees >=1.55m perpendicular clearance on 65° cliffs
    // so the camera's 0.20m near clip plane can NEVER slice X-ray holes into either mountain cap!
    const sampleCombinedCapY = (sx, sz) => {
      const nY = northTunnelCapCollisionY(sx, sz);
      const wY = coastalLoop.westTunnelCapCollisionY(sx, sz);
      return Math.max(okinawaHeight(sx, sz), nY, wY);
    };
    const nearNorthCap = pos.x <= -18.5 && pos.x >= -67.0 && Math.abs(pos.z + 450.0) <= 28.0;
    const nearWestCap = pos.x <= -185.0 && pos.x >= -260.0 && pos.z <= -155.0 && pos.z >= -235.0;
    if (nearNorthCap || nearWestCap) {
      const R = Math.max(clearance, 1.55);
      const eps = 0.85;
      for (let it = 0; it < 3; it++) {
        const nCapY = northTunnelCapCollisionY(pos.x, pos.z);
        const wCapY = coastalLoop.westTunnelCapCollisionY(pos.x, pos.z);
        const capOnly = Math.max(nCapY, wCapY);
        if (capOnly <= -900.0) break;
        const h0 = Math.max(okinawaHeight(pos.x, pos.z), capOnly);
        const hx = (sampleCombinedCapY(pos.x + eps, pos.z) - sampleCombinedCapY(pos.x - eps, pos.z)) / (2.0 * eps);
        const hz = (sampleCombinedCapY(pos.x, pos.z + eps) - sampleCombinedCapY(pos.x, pos.z - eps)) / (2.0 * eps);
        const invLen = 1.0 / Math.hypot(hx, 1.0, hz);
        const dPerp = (pos.y - h0) * invLen;
        if (dPerp < R) {
          const push = R - dPerp;
          pos.x += (-hx * invLen) * push;
          pos.y += invLen * push;
          pos.z += (-hz * invLen) * push;
        } else {
          break;
        }
      }
      const nFinal = northTunnelCapCollisionY(pos.x, pos.z);
      const wFinal = coastalLoop.westTunnelCapCollisionY(pos.x, pos.z);
      const capFinal = Math.max(nFinal, wFinal);
      if (capFinal > -900.0) {
        const hMin = Math.max(okinawaHeight(pos.x, pos.z), capFinal);
        if (pos.y < hMin + clearance) pos.y = hMin + clearance;
      }
    }
    return false;
  }

  function getTunnelFactor(pos) {
    if (!camInTunnelBore) return 0.0;
    const q = queryTunnelBore(pos);
    if (!q || q.dAlong < -1.0 || q.dAlong > tunTotalLen + 1.0) return 0.0;
    const tIn = smoothstep(0.0, 14.0, q.dAlong);
    const tOut = smoothstep(0.0, 14.0, tunTotalLen - q.dAlong);
    return clamp(0.22 + 0.78 * tIn * tOut, 0.0, 1.0);
  }

  function isInsideTunnel() {
    return camInTunnelBore;
  }

  function setQuality(tier = 'auto') {
    const mult = tier === 'tv' ? 0.35 : tier === 'low' ? 0.55 : tier === 'mid' ? 0.80 : 1.0;
    for (const s of instancedSets) {
      s.mesh.count = Math.max(24, Math.floor(s.maxCount * mult));
    }
    for (const a of ashScalers) a.setQuality(tier);
    highwayGpuGrass.setQuality(tier);
  }

  function dispose() {
    highwayGpuGrass.dispose();
    for (const d of disposables) d.dispose();
  }

  return { group, resolveCollision, getTunnelFactor, isInsideTunnel, setQuality, dispose };
}
