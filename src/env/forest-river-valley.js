import * as THREE from 'three';
import { creekCenterX, creekHalfWidth, okinawaHeight } from './okinawa-creek.js';

// ============================================================================
// 3A Forest River Valley & Scenic Highway Construction
// Directly ported from ammosu/forest-drive-bench (runs/gpt-6.3-astra-persistent):
//  - pine.cpp        -> Ponderosa Pine & Douglas Fir procedural geometry
//  - broadleaf.cpp   -> White-barked Birch/Aspen & Crimson/Gold Bigleaf Maple
//  - understory.cpp  -> Crimson berry scrub, bracken ferns & golden sedge tufts
//  - geology.cpp     -> 19-plane cleaved stratified granite boulders & windfall logs
//  - roadworks.cpp   -> Beveled cedar-and-steel guardrails, reflector posts & curve sign
//  - shaders/forest.glsl, road.glsl, roadworks.glsl -> WebGL2 GLSL3 PBR shaders
//  - Plus AAA navigable river landmarks: Timber Expedition Pier & Boathouse,
//    15m-clearance Arched Steel-Timber Forest Bridge, Cliffside Ranger Lookout,
//    Snow-Capped Alpine Peak backdrop (cover.jpg homage), and soaring forest birds!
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
// Shared Forest-Drive GLSL3 Noise, Voronoi cellCrack, Lighting & Golden Mist
// ============================================================================
const FOREST_COMMON_GLSL = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uAirSunDir;
  uniform float uStorm;
  uniform float uLightning;
  uniform float uWaveHeight;

  const vec3 FD_SUN_DIR = normalize(vec3(-0.34, 0.42, -0.84));
  const vec3 FD_SUN_COL = vec3(1.92, 1.48, 0.96);

  float ss(float a, float b, float x) {
    float t = clamp((x - a) / (b - a), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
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

  // Exact cellCrack() Voronoi fissure field ported directly from forest-drive-bench/shaders/forest.glsl!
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

  // Unified golden-hour alpine valley mist <-> Storm Passage mist
  vec3 applyForestMist(vec3 col, vec3 wPos) {
    vec3 toP = wPos - uCamPos;
    float dist = length(toP);
    vec3 rd = toP / max(dist, 1e-4);
    float sunGlow = pow(max(dot(rd, FD_SUN_DIR), 0.0), 5.0);
    // Warm sunlit golden valley haze (cover.jpg!) blending seamlessly with coastal sky
    vec3 valleyMist = mix(vec3(0.46, 0.64, 0.78), vec3(0.92, 0.76, 0.52), 0.34 + 0.52 * sunGlow);
    vec3 stormMistCol = vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning;
    vec3 mistCol = mix(valleyMist, stormMistCol, uStorm);
    float lowValley = exp(-max(0.0, wPos.y - 1.5) * 0.042);
    float highSummit = ss(62.0, 155.0, wPos.y);
    float calmDensity = (0.00112 + 0.00095 * lowValley) * mix(1.0, 0.55, highSummit);
    float stormDensity = 0.0042 + 0.0018 * uStorm;
    float h = 1.0 - exp(-max(0.0, dist - 14.0) * mix(calmDensity, stormDensity, uStorm));
    col *= mix(1.0, 0.25 + uLightning * 0.45, uStorm);
    col = mix(col, mistCol, clamp(h, 0.0, 0.94));
    // Underwater attenuation if diver inspects bridge piers / dock pilings below surface
    float uw = 1.0 - ss(-0.25, 0.15, wPos.y);
    float camUw = 1.0 - ss(-0.15, 0.15, uCamPos.y);
    if (uw > 0.01 && camUw > 0.01) {
      vec3 uwCol = mix(vec3(0.03, 0.34, 0.46), vec3(0.008, 0.05, 0.08), uStorm);
      col = mix(col, uwCol, clamp(1.0 - exp(-dist * 0.025), 0.0, 0.92) * uw * camUw);
    }
    return col;
  }
`;

// ============================================================================
// Geometry Builder Helpers (Tube, Tapered Beam, Foliage Fan)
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
            p.x + nx * rad,
            p.y + ny * rad,
            p.z + nz * rad,
            nx,
            ny,
            nz,
            (i / sides) * rad * 6.28 * uvScale,
            accLen * uvScale,
            rgb[0],
            rgb[1],
            rgb[2],
            matId,
            ao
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

  // Oriented beam between point A and point B (ported from roadworks.cpp beam())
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
    const rotMat = new THREE.Matrix4().makeBasis(x, y, z);
    const q = new THREE.Quaternion().setFromRotationMatrix(rotMat);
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

  function addQuad(p0, p1, p2, p3, n, u0, v0, u1, v1, rgb, matId, ao = 0.85) {
    const k = pushVert(p0.x, p0.y, p0.z, n.x, n.y, n.z, u0, v0, rgb[0], rgb[1], rgb[2], matId, ao);
    pushVert(p1.x, p1.y, p1.z, n.x, n.y, n.z, u1, v0, rgb[0], rgb[1], rgb[2], matId, ao);
    pushVert(p2.x, p2.y, p2.z, n.x, n.y, n.z, u1, v1, rgb[0], rgb[1], rgb[2], matId, ao);
    pushVert(p3.x, p3.y, p3.z, n.x, n.y, n.z, u0, v1, rgb[0], rgb[1], rgb[2], matId, ao);
    idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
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
// 1. Procedural Botany Archetypes (Direct Port of pine.cpp, broadleaf.cpp, understory.cpp)
// ============================================================================
function buildPineArchetype(seed = 101, isFir = false) {
  const rng = createRng(seed);
  const acc = createMeshAccumulator();
  const H = isFir ? 17.5 : 22.5;
  const R = H * (isFir ? 0.0155 : 0.0175);
  const start = isFir ? 0.16 : 0.30;
  const barkCol = isFir ? [0.15, 0.095, 0.056] : [0.225, 0.125, 0.058];
  const greenBase = isFir ? [0.068, 0.128, 0.072] : [0.105, 0.152, 0.062];

  const swayX = (rng() - 0.5) * H * 0.04;
  const swayZ = (rng() - 0.5) * H * 0.04;
  const spineAt = (t) =>
    new THREE.Vector3(
      swayX * t + Math.sin(t * 4.5 + seed) * R * 0.9,
      t * H,
      swayZ * t + Math.cos(t * 3.8 + seed) * R * 0.9
    );

  // Tapered fluted trunk with root flare (pine.cpp lines 25-51)
  const pts = [];
  const rads = [];
  for (let i = 0; i <= 14; i++) {
    const t = i === 0 ? -0.85 / H : Math.pow((i - 1) / 13, 1.25);
    pts.push(spineAt(t));
    rads.push(R * (Math.pow(Math.max(0.01, 1 - t), 0.72) + 0.48 * Math.exp(-Math.max(0, t * H) * 2.4)));
  }
  acc.addTube(pts, rads, 8, barkCol, 0, 0.46, 0.94, 0.65);

  // Whorled tiered drooping boughs + fanned layered pine needle sprays (pine.cpp lines 132-230)
  const whorls = isFir ? 15 : 13;
  const nVec = new THREE.Vector3();
  const sideVec = new THREE.Vector3();
  const upVec = new THREE.Vector3();

  for (let w = 0; w < whorls; w++) {
    const f = w / (whorls - 1);
    const t = lerp(start, 0.97, Math.pow(f, 0.92));
    const origin = spineAt(t);
    const crownProfile = Math.sin(Math.pow(1.0 - f, 0.72) * Math.PI * 0.85) * (1.0 - f * 0.58) + 0.14 * (1.0 - f);
    const reach = H * (isFir ? 0.185 : 0.215) * crownProfile * rng.range(0.84, 1.18);
    const branches = w > whorls - 3 ? 4 : rng.int(5, 7);
    const baseAng = w * 2.39996 + rng() * 0.7;

    for (let b = 0; b < branches; b++) {
      const ang = baseAng + (b / branches) * Math.PI * 2 + (rng() - 0.5) * 0.35;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const droop = isFir ? -0.22 * (1 - f) + 0.18 * f : -0.14 * (1 - f) + 0.26 * f;
      const bLen = reach * rng.range(0.76, 1.16);
      const mid = new THREE.Vector3(
        origin.x + ca * bLen * 0.55,
        origin.y + bLen * (droop - 0.10),
        origin.z + sa * bLen * 0.55
      );
      const tip = new THREE.Vector3(
        origin.x + ca * bLen,
        origin.y + bLen * (droop + 0.08),
        origin.z + sa * bLen
      );
      const bRad = Math.max(0.025, R * 0.28 * (1.0 - f * 0.65));
      acc.addTube([origin, mid, tip], [bRad, bRad * 0.58, bRad * 0.18], 4, barkCol, 0, 0.62, 0.92, 1.0);

      // Feathered crossed pine-needle frond pads along each bough
      const pads = f > 0.75 ? 3 : 5;
      for (let p = 0; p < pads; p++) {
        const pf = 0.28 + (p / Math.max(1, pads - 1)) * 0.78;
        const center = new THREE.Vector3().lerpVectors(origin, tip, pf);
        center.y += (pf < 0.65 ? -0.10 : 0.12) * bLen * 0.25;
        const padW = (0.72 + (1.0 - f) * 0.95) * (0.65 + 0.55 * (1.0 - Math.abs(pf - 0.65))) * rng.range(0.85, 1.2);
        const padL = padW * 1.28;
        const shade = rng.range(0.76, 1.22);
        const gc = [greenBase[0] * shade, greenBase[1] * shade, greenBase[2] * shade];
        const ao = clamp(0.42 + 0.58 * pf * (0.45 + 0.55 * f), 0.35, 1.0);

        // Two crossed pitched needle fronds per cluster so silhouette is lush from every boat angle!
        for (let c = 0; c < 2; c++) {
          const rot = ang + (c === 0 ? 0.35 : -0.35) + (rng() - 0.5) * 0.3;
          const pitch = (c === 0 ? 0.22 : -0.26) + (rng() - 0.5) * 0.15;
          const rx = Math.cos(rot);
          const rz = Math.sin(rot);
          sideVec.set(-rz, 0, rx);
          upVec.set(rx * Math.sin(pitch), Math.cos(pitch), rz * Math.sin(pitch)).normalize();
          nVec.set(rx * 0.35, 0.88, rz * 0.35).normalize();

          const p0 = center.clone().addScaledVector(sideVec, -padW * 0.5).addScaledVector(new THREE.Vector3(rx, 0.12, rz), -padL * 0.25);
          const p1 = center.clone().addScaledVector(sideVec, padW * 0.5).addScaledVector(new THREE.Vector3(rx, 0.12, rz), -padL * 0.25);
          const p2 = center.clone().addScaledVector(sideVec, padW * 0.35).addScaledVector(new THREE.Vector3(rx, 0.22, rz), padL * 0.75).addScaledVector(upVec, padW * 0.22);
          const p3 = center.clone().addScaledVector(sideVec, -padW * 0.35).addScaledVector(new THREE.Vector3(rx, 0.22, rz), padL * 0.75).addScaledVector(upVec, padW * 0.22);
          acc.addQuad(p0, p1, p2, p3, nVec, 0, 0, 1, 1, gc, 2, ao);
        }
      }
    }
  }

  // Crown spire tuft at apex
  const top = spineAt(1.0);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const p0 = new THREE.Vector3(top.x - dz * 0.8, top.y - 1.4, top.z + dx * 0.8);
    const p1 = new THREE.Vector3(top.x + dz * 0.8, top.y - 1.4, top.z - dx * 0.8);
    const p2 = new THREE.Vector3(top.x, top.y + 1.5, top.z);
    acc.addTri(p0, p1, p2, new THREE.Vector3(dx * 0.4, 0.9, dz * 0.4).normalize(), [0, 0], [1, 0], [0.5, 1], greenBase, 2, 0.98);
  }

  return acc.build();
}

function buildBroadleafArchetype(seed = 202, isBirch = true) {
  const rng = createRng(seed);
  const acc = createMeshAccumulator();
  // Exact broadleaf.cpp heights & blazing autumn palette!
  const H = isBirch ? 13.2 : 9.4;
  const R = H * (isBirch ? 0.0135 : 0.022);
  const barkMat = isBirch ? 1 : 0;
  const barkCol = isBirch ? [0.68, 0.64, 0.56] : [0.145, 0.11, 0.078];
  // Birch: luminous golden-amber; Maple: blazing crimson-scarlet & burnt-orange (broadleaf.cpp line 13!)
  const leafColA = isBirch ? [0.66, 0.48, 0.032] : [0.58, 0.052, 0.012];
  const leafColB = isBirch ? [0.78, 0.36, 0.015] : [0.74, 0.24, 0.014];

  const leanX = (rng() - 0.5) * H * (isBirch ? 0.12 : 0.22);
  const leanZ = (rng() - 0.5) * H * (isBirch ? 0.12 : 0.22);
  const trunkAt = (t) =>
    new THREE.Vector3(
      leanX * t + Math.sin(t * 5.2 + seed) * 0.28,
      t * H,
      leanZ * t + Math.cos(t * 4.4 + seed) * 0.28
    );

  const pts = [];
  const rads = [];
  for (let i = 0; i <= 10; i++) {
    const t = i === 0 ? -0.6 / H : (i - 1) / 9;
    pts.push(trunkAt(t));
    rads.push(R * Math.pow(Math.max(0.02, 1 - t), 0.85) * (1 + 0.45 * Math.exp(-Math.max(0, t * H) * 3.5)));
  }
  acc.addTube(pts, rads, 7, barkCol, barkMat, 0.50, 0.92, 0.85);

  const nLimbs = isBirch ? 10 : 9;
  const nVec = new THREE.Vector3();
  for (let l = 0; l < nLimbs; l++) {
    const f = l / (nLimbs - 1);
    const t = lerp(isBirch ? 0.34 : 0.28, 0.94, f);
    const orig = trunkAt(t);
    const ang = l * 2.39996 + rng() * 0.6;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const spread = (isBirch ? 2.6 : 4.2) * (1.0 - f * 0.42) * rng.range(0.75, 1.22);
    const rise = spread * rng.range(0.45, 0.95);
    const mid = new THREE.Vector3(orig.x + ca * spread * 0.55, orig.y + rise * 0.58, orig.z + sa * spread * 0.55);
    const tip = new THREE.Vector3(orig.x + ca * spread, orig.y + rise, orig.z + sa * spread);
    const br = Math.max(0.02, R * 0.44 * (1 - f * 0.5));
    acc.addTube([orig, mid, tip], [br, br * 0.55, br * 0.16], 4, barkCol, barkMat, 0.65, 0.94, 1.0);

    // Billowing multi-faceted autumn foliage canopy puffs along limb & crown!
    const puffs = isBirch ? 5 : 6;
    for (let k = 0; k < puffs; k++) {
      const pf = 0.35 + (k / (puffs - 1)) * 0.72;
      const c = new THREE.Vector3().lerpVectors(orig, tip, pf);
      c.x += (rng() - 0.5) * 1.1;
      c.y += (rng() - 0.35) * 0.95;
      c.z += (rng() - 0.5) * 1.1;
      const rad = (isBirch ? 1.15 : 1.55) * rng.range(0.72, 1.25);
      const blend = rng();
      const tint = rng.range(0.78, 1.18);
      const lc = [
        lerp(leafColA[0], leafColB[0], blend) * tint,
        lerp(leafColA[1], leafColB[1], blend) * tint,
        lerp(leafColA[2], leafColB[2], blend) * tint,
      ];
      const ao = clamp(0.48 + 0.52 * (0.4 + 0.6 * f) * pf, 0.40, 1.0);
      // 3 intersecting curved leaf cards per crown puff for rich volumetric autumn silhouettes
      for (let q = 0; q < 3; q++) {
        const ya = (q / 3) * Math.PI + rng() * 0.5;
        const rx = Math.cos(ya);
        const rz = Math.sin(ya);
        const tilt = 0.25 + rng() * 0.35;
        nVec.set(rx * 0.45, 0.82, rz * 0.45).normalize();
        const p0 = new THREE.Vector3(c.x - rx * rad, c.y - rad * 0.65, c.z - rz * rad);
        const p1 = new THREE.Vector3(c.x + rx * rad, c.y - rad * 0.65, c.z + rz * rad);
        const p2 = new THREE.Vector3(c.x + rx * rad * 0.9 + rz * tilt * rad, c.y + rad * 0.85, c.z + rz * rad * 0.9 - rx * tilt * rad);
        const p3 = new THREE.Vector3(c.x - rx * rad * 0.9 + rz * tilt * rad, c.y + rad * 0.85, c.z - rz * rad * 0.9 - rx * tilt * rad);
        acc.addQuad(p0, p1, p2, p3, nVec, 0, 0, 1, 1, lc, 3, ao);
      }
    }
  }
  return acc.build();
}

function buildUnderstoryArchetype(seed = 303, kind = 0) {
  // kind 0 = crimson berry scrub (cover.jpg bottom-right!), kind 1 = arching bracken fern, kind 2 = golden sedge tuft
  const rng = createRng(seed);
  const acc = createMeshAccumulator();
  const baseCol =
    kind === 0 ? [0.46, 0.068, 0.022] : kind === 1 ? [0.11, 0.20, 0.045] : [0.34, 0.24, 0.055];
  const altCol =
    kind === 0 ? [0.68, 0.16, 0.025] : kind === 1 ? [0.22, 0.28, 0.065] : [0.54, 0.36, 0.088];
  const blades = kind === 0 ? 14 : kind === 1 ? 12 : 16;

  for (let i = 0; i < blades; i++) {
    const a = i * 2.39996 + rng() * 0.45;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    const sx = -dz;
    const sz = dx;
    const h = kind === 0 ? rng.range(0.65, 1.35) : kind === 1 ? rng.range(0.55, 1.05) : rng.range(0.45, 0.95);
    const w = kind === 0 ? rng.range(0.55, 0.95) : kind === 1 ? rng.range(0.32, 0.56) : rng.range(0.14, 0.28);
    const reach = h * (kind === 1 ? 1.05 : 0.72);
    const blend = rng();
    const lc = [
      lerp(baseCol[0], altCol[0], blend),
      lerp(baseCol[1], altCol[1], blend),
      lerp(baseCol[2], altCol[2], blend),
    ];
    const r0 = rng.range(0.05, 0.35);
    const p0 = new THREE.Vector3(dx * r0 - sx * w * 0.5, -0.05, dz * r0 - sz * w * 0.5);
    const p1 = new THREE.Vector3(dx * r0 + sx * w * 0.5, -0.05, dz * r0 + sz * w * 0.5);
    const p2 = new THREE.Vector3(dx * (r0 + reach) + sx * w * 0.38, h, dz * (r0 + reach) + sz * w * 0.38);
    const p3 = new THREE.Vector3(dx * (r0 + reach) - sx * w * 0.38, h, dz * (r0 + reach) - sz * w * 0.38);
    const n = new THREE.Vector3(dx * 0.35, 0.9, dz * 0.35).normalize();
    acc.addQuad(p0, p1, p2, p3, n, 0, 0, 1, 1, lc, 3, 0.72);
  }
  return acc.build();
}

// Direct port of geology.cpp stone() 19-plane cleaved superquadric stratified granite ledge!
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
  const hue = lerp(0, 1, rng());
  const baseRgb = [lerp(0.217, 0.162, hue), lerp(0.194, 0.188, hue), lerp(0.161, 0.210, hue)];

  const nx = 22;
  const ny = 14;
  const acc = createMeshAccumulator();
  const rings = [];
  for (let j = 0; j <= ny; j++) {
    const t = j / ny;
    const el = (t - 0.5) * Math.PI;
    const ring = [];
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      const az = u * Math.PI * 2;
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
      const k = 1.0 - 0.043 * slit + 0.08 * Math.sin(p.x * 5.0 + p.z * 4.0 + phase);
      p.multiplyScalar(k);
      p.x += p.y * 0.14;
      const n = new THREE.Vector3(dx, dy, dz).lerp(cn, 0.68).normalize();
      const ao = 0.50 + 0.50 * smoothstep(-0.32, 0.34, p.y);
      const sShade = 1.0 - 0.18 * slit;
      ring.push(acc.pushVert(p.x, p.y, p.z, n.x, n.y, n.z, p.x + p.y * 0.7, layer, baseRgb[0] * sShade, baseRgb[1] * sShade, baseRgb[2] * sShade, 6, ao));
    }
    rings.push(ring);
  }
  const geo = acc.build();
  const indices = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = rings[j][i];
      const b = rings[j][i + 1];
      const c = rings[j + 1][i];
      const d = rings[j + 1][i + 1];
      indices.push(a, c, b, b, c, d);
    }
  }
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 2. Unified Forest-Drive Materials (Direct Port of forest.glsl, road.glsl, roadworks.glsl)
// ============================================================================
function createForestMaterial(sharedUniforms, { instanced = true, windSway = 1.0 } = {}) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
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
        // Gentle alpine valley wind sway on pine needles & autumn leaves (matId 2 & 3)
        if (${windSway.toFixed(2)} > 0.01 && matId > 1.5 && matId < 3.5) {
          float sw = sin(uTime * 1.45 + seed * 31.0 + lp.y * 0.45 + lp.x * 0.3) * 0.085 * ${windSway.toFixed(2)};
          lp.x += sw * clamp(lp.y * 0.14, 0.15, 1.4);
          lp.z += cos(uTime * 1.15 + seed * 19.0 + lp.z * 0.4) * 0.06 * ${windSway.toFixed(2)};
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

      // Exact curveMark() winding-road diamond sign SDF ported from roadworks.glsl!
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

        // High-frequency multi-leaf cluster & feathered pine needle spray cutout (AAA foliage density, zero flat blobs!)
        float leafMicroShade = 1.0;
        if (matId > 1.5 && matId < 3.5) {
          vec2 q = vUv * 2.0 - 1.0;
          float r2 = dot(q, q);
          if (matId < 2.5) {
            // Feathered conifer needle sprays: fine radiating pine needle tufts + sprig breakups
            float ang = atan(q.y, q.x);
            float needles = 0.5 + 0.5 * sin(ang * 22.0 + fdNoise(vUv * 12.0 + vSeed * 17.0) * 4.5);
            float sprig = fdFbm(vUv * vec2(18.0, 14.0) + vSeed * 19.0);
            float mask = (1.0 - r2 * 0.92) * (0.42 + 0.58 * sprig) * (0.68 + 0.45 * needles);
            if (mask < 0.30) discard;
            leafMicroShade = 0.65 + 0.55 * sprig * (0.7 + 0.3 * needles);
          } else {
            // Individual clustered autumn leaves: 6x6 jittered leaf cells with dark inter-leaf shadows & serrated edges!
            vec2 grid = vUv * 6.5 + vec2(vSeed * 13.7, vSeed * 7.3);
            vec2 cellId = floor(grid);
            vec2 cellF = fract(grid) - 0.5;
            vec2 rnd = fdHash22(cellId) - 0.5;
            vec2 d = cellF - rnd * 0.42;
            float lRad = length(vec2(d.x * 1.25, d.y * 0.92));
            float env = 1.0 - r2 * 0.88;
            float leafCut = (1.0 - ss(0.26, 0.44, lRad)) * ss(0.06, 0.32, env);
            if (leafCut < 0.25) discard;
            float perLeafVar = fdHash21(cellId + vSeed * 19.0);
            leafMicroShade = 0.62 + 0.58 * perLeafVar;
          }
        }

        vec3 col = vColor;
        float rough = 0.58;
        float specStr = 0.14;

        // ---- 0: Ponderosa Pine Furrowed Bark / 1: White Papery Birch Bark (forest.glsl!) ----
        if (matId < 1.5) {
          vec2 bp = vUv * vec2(3.6, 1.35) + vec2(vSeed * 13.0);
          float crack = cellCrack(bp * vec2(2.6, 1.1));
          float scale = fdFbm(bp * vec2(6.0, 2.2));
          float ridge = ss(0.02, 0.22, crack + 0.07 * scale);
          if (matId < 0.5) {
            col *= (0.34 + 0.88 * ridge) * (0.85 + 0.35 * scale);
            float moss = ss(0.45, 0.95, scale + (1.0 - ss(0.0, 3.2, vLocal.y)) * 0.75);
            col = mix(col, vec3(0.14, 0.18, 0.072), moss * 0.72);
            ao *= 0.76 + 0.24 * ridge;
          } else {
            // Exact BIRCH horizontal dark lenticel bark bands (forest.glsl lines 37-42!)
            float band = fdFbm(vUv * vec2(2.5, 16.0) + vSeed * 9.0);
            float scars = ss(0.56, 0.84, band + 0.28 * scale);
            float dark = max(scars, ss(0.68, 1.05, scale + (1.0 - ss(0.2, 2.0, vLocal.y)) * 0.65));
            col = mix(vColor * (0.94 + 0.18 * band), vec3(0.055, 0.044, 0.032), dark);
          }
          rough = 0.64;
        }
        // ---- 2: Pine Needles / 3: Blazing Autumn Broadleaf Foliage (forest.glsl lines 65-91!) ----
        else if (matId < 3.5) {
          col *= leafMicroShade;
          float nl = dot(n, FD_SUN_DIR);
          float back = max(dot(-V, FD_SUN_DIR), 0.0);
          float wrap = clamp(0.29 + 0.75 * nl, 0.0, 1.0);
          float trans = max(-nl, 0.0) * 0.57 + 0.79 * pow(back, 5.0);
          vec3 tint = matId < 2.5 ? vec3(0.79, 1.0, 0.76) : vec3(0.95, 0.92, 0.45);
          if (matId < 2.5) trans *= 0.64;
          vec3 skyFill = mix(vec3(0.09, 0.13, 0.10), vec3(0.26, 0.44, 0.64), clamp(0.42 + 0.38 * n.y, 0.0, 1.0));
          vec3 H = normalize(V + FD_SUN_DIR);
          float spec = pow(max(dot(n, H), 0.0), 28.0) * (matId < 2.5 ? 0.08 : 0.14);
          vec3 litF = col * (skyFill * mix(ao, 1.0, 0.22) + FD_SUN_COL * (wrap * 0.76 + trans * tint * 0.85)) + FD_SUN_COL * spec;
          fragColor = vec4(applyForestMist(litF, vWPos), 1.0);
          return;
        }
        // ---- 4: Weathered Saw-Grained Cedar Timber (roadworks.glsl WOOD!) ----
        else if (matId < 4.5) {
          float grain = fdFbm(vUv * vec2(18.0, 2.4) + vSeed * 11.0);
          float saw = fdFbm(vUv * vec2(6.0, 1.5));
          float moss = ss(0.55, 0.88, saw * 0.55 + grain * 0.35 + max(n.y, 0.0) * 0.25);
          col = mix(col, vec3(0.246, 0.228, 0.203), 0.42 * saw);
          col *= (0.74 + 0.34 * grain);
          col = mix(col, vec3(0.096, 0.115, 0.055), moss * 0.55);
          rough = 0.52;
        }
        // ---- 5: Galvanized / Oxidized Steel (roadworks.glsl IRON!) ----
        else if (matId < 5.5) {
          float a = fdFbm(vWPos.xz * 2.8 + vWPos.y * 1.4);
          float oxide = ss(0.62, 0.92, a);
          col = mix(col * 0.72, vec3(0.18, 0.082, 0.038), oxide * 0.65);
          rough = 0.26 + 0.24 * oxide;
          specStr = 0.68;
        }
        // ---- 6: Stratified Granite Boulders / Hand-Cut Ashlar Stone Masonry Abutments (geology.cpp!) ----
        else if (matId < 6.5) {
          float gN = fdFbm(vWPos.xz * 0.55 + vWPos.y * 0.9);
          ${!instanced ? `
          // Architectural hand-cut granite ashlar stone blocks & mortar joints for bridge piers & canyon retaining walls!
          float rowY = vWPos.y * 1.45;
          float rowId = floor(rowY);
          float blkX = (vWPos.x + vWPos.z) * 0.72 + mod(rowId, 2.0) * 0.5;
          float mortarH = ss(0.04, 0.10, abs(fract(rowY) - 0.5));
          float mortarV = ss(0.03, 0.08, abs(fract(blkX) - 0.5));
          float blockShade = 0.76 + 0.34 * fdHash21(vec2(floor(blkX), rowId));
          col *= blockShade * mix(0.42, 1.0, min(mortarH, mortarV));
          ` : ''}
          float moss = ss(0.52, 0.88, max(n.y, 0.0) * 0.78 + gN * 0.45);
          float wet = 1.0 - ss(-0.2, 1.6, vWPos.y);
          col *= (0.76 + 0.42 * gN) * mix(1.0, 0.52, wet);
          col = mix(col, vec3(0.075, 0.135, 0.042), moss * 0.72);
          rough = mix(0.62, 0.18, wet);
          specStr = mix(0.12, 0.55, wet);
        }
        // ---- 7: Prismatic Retro-Reflector Marker (roadworks.glsl MARKER!) ----
        else if (matId < 7.5) {
          vec3 glow = col * (1.25 + 1.8 * uStorm);
          fragColor = vec4(applyForestMist(glow, vWPos), 1.0);
          return;
        }
        // ---- 8: Diamond Winding-Road Sign (roadworks.glsl SIGN + curveMark!) ----
        else if (matId < 8.5) {
          float mk = curveMark((vUv - 0.5) * 0.72);
          col = mix(col, vec3(0.015, 0.014, 0.012), mk);
          rough = 0.28;
          specStr = 0.42;
        }
        // ---- 9: Warm Glowing Pier / Boathouse / Bridge Sodium Lanterns & Cabin Windows ----
        else {
          vec3 lampCol = col * mix(2.2, 4.4, uStorm);
          fragColor = vec4(applyForestMist(lampCol, vWPos), 1.0);
          return;
        }

        float ndl = max(dot(n, FD_SUN_DIR), 0.0);
        vec3 skyAmb = mix(vec3(0.09, 0.13, 0.11), vec3(0.28, 0.44, 0.64), n.y * 0.5 + 0.5);
        vec3 H = normalize(V + FD_SUN_DIR);
        float spec = pow(max(dot(n, H), 0.0), mix(96.0, 14.0, rough)) * specStr;
        vec3 lit = col * (skyAmb * ao + FD_SUN_COL * ndl * (0.65 + 0.35 * ao)) + FD_SUN_COL * spec;
        fragColor = vec4(applyForestMist(lit, vWPos), 1.0);
      }
    `,
  });
  return attachSharedUniforms(mat, sharedUniforms);
}

// Direct Port of forest-drive-bench/shaders/road.glsl (Asphalt, Voronoi Tar Cracks, Double-Yellow Line & Damp Tire Sheen!)
function createAsphaltRoadMaterial(sharedUniforms) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    uniforms: {},
    vertexShader: /* glsl */ `
      out vec3 vWPos;
      out vec3 vNorm;
      out vec2 vRoadUV; // x = lateral offset in meters (-3.8..+3.8), y = distance along road in meters
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * normal);
        vRoadUV = uv;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${FOREST_COMMON_GLSL}
      in vec3 vWPos;
      in vec3 vNorm;
      in vec2 vRoadUV;
      layout(location = 0) out vec4 fragColor;

      void main() {
        vec2 q = vRoadUV;
        float u = abs(q.x);
        float large = fdFbm(q * vec2(0.34, 0.067));
        float patches = fdFbm(q * 0.64);
        float grit = fdFbm(q * vec2(12.0, 14.0));
        float fine = fdNoise(q * vec2(48.0, 52.0));

        // Tire tracks, center dust & shoulder dust band (road.glsl lines 57-72!)
        float wheel = abs(u - 1.68 + 0.07 * large);
        float wheelband = wheel - 0.74;
        float tire = 1.0 - ss(0.09, 0.44, abs(wheelband));
        float dustBand = ss(3.15, 3.72, u + 0.12 * patches);

        vec3 color = mix(vec3(0.072, 0.078, 0.088), vec3(0.115, 0.110, 0.102), clamp(0.35 + large * 0.35, 0.0, 1.0));
        color *= (0.74 + 0.24 * grit + 0.16 * fine) * (1.0 - 0.14 * tire);

        // Voronoi asphalt hairline cracks & glossy dark tar repair seams (road.glsl lines 75-90!)
        float splits = cellCrack(q * vec2(0.75, 0.48) + vec2(patches * 0.22));
        float hair = (1.0 - ss(0.004, 0.022, splits)) * ss(0.28, 0.68, patches);
        float tar = (1.0 - ss(0.025, 0.055, splits)) * ss(0.46, 0.78, large);
        color *= 1.0 - 0.60 * hair;
        color = mix(color, vec3(0.022, 0.024, 0.028), tar * 0.85);

        // Iconic weathered double-yellow centerline & white lane shoulders (road.glsl lines 93-101!)
        float scrape = fdFbm(q * vec2(5.5, 11.0));
        float shift = 0.008 * patches + 0.006 * scrape;
        float yellow = 1.0 - ss(0.052, 0.068, abs(abs(q.x + shift) - 0.128));
        float white = 1.0 - ss(0.058, 0.076, abs(u - 3.32 + shift));
        float wear = ss(0.18, 0.64, scrape * 0.65 + grit * 0.55);
        float paint = max(white, yellow) * mix(0.28, 1.0, wear) * (1.0 - 0.55 * hair);
        color = mix(color, mix(vec3(0.68, 0.42, 0.042), vec3(0.62, 0.62, 0.61), white), paint);
        color = mix(color, vec3(0.22, 0.17, 0.12) * (0.78 + 0.45 * grit), 0.68 * dustBand * (1.0 - paint));

        // Damp golden-hour specular sheen on tire tracks & rain-slick storm asphalt (road.glsl lines 104-117!)
        float damp = clamp(0.18 + 0.45 * tire + 0.35 * large + 0.55 * uStorm, 0.0, 0.92) * (1.0 - 0.55 * paint);
        color *= 1.0 - 0.38 * damp;
        vec3 n = normalize(vNorm + vec3((grit - 0.5) * 0.06, 0.0, (fine - 0.5) * 0.06));
        vec3 V = normalize(uCamPos - vWPos);
        float ndl = max(dot(n, FD_SUN_DIR), 0.0);
        vec3 H = normalize(V + FD_SUN_DIR);
        float specPow = mix(24.0, 140.0, damp);
        float spec = pow(max(dot(n, H), 0.0), specPow) * (0.18 + 0.85 * damp);
        float fres = pow(1.0 - max(dot(n, V), 0.0), 4.0) * (0.15 + 0.55 * damp);
        vec3 skyRefl = mix(vec3(0.65, 0.62, 0.54), vec3(0.08, 0.12, 0.18) + vec3(0.35, 0.45, 0.62) * uLightning, uStorm);
        vec3 skyAmb = vec3(0.22, 0.34, 0.48);

        vec3 lit = color * (skyAmb + FD_SUN_COL * ndl * 0.92) + FD_SUN_COL * spec + skyRefl * fres * 0.45;
        fragColor = vec4(applyForestMist(lit, vWPos), 1.0);
      }
    `,
  });
  return attachSharedUniforms(mat, sharedUniforms);
}

// ============================================================================
// 3. Scenic Forest Highway Path, Arched Bridge & Riverbank Landmarks
// ============================================================================
const BRIDGE_Z = -242.0;

function sampleHighwayPoint(t) {
  // t in [0..1] traces the scenic 2-lane riverside Forest Drive highway:
  // 0.00..0.38: hugs sunlit East Riverbank Terrace (z = -134 -> -232, y = 4.4 -> 10.7m), curving smoothly onto the East Bridgehead
  // 0.38..0.54: crosses PERPENDICULARLY (90°!) straight across the river at z = -242.0 on the Grand Arched Steel-Timber Bridge!
  // 0.54..1.00: curves gracefully down West Riverbank Terrace (z = -252 -> -386, y = 10.7 -> 4.7m) past the Ranger Lookout!
  const bCx = creekCenterX(BRIDGE_Z);
  const bHw = creekHalfWidth(BRIDGE_Z);
  const xEastAbut = bCx + bHw + 6.2;
  const xWestAbut = bCx - bHw - 6.2;

  if (t < 0.38) {
    const u = t / 0.38;
    const z = lerp(-134.0, BRIDGE_Z, u);
    const bankX = creekCenterX(z) + creekHalfWidth(z) + 11.2;
    const bend = smoothstep(0.76, 1.0, u);
    const x = lerp(bankX, xEastAbut, bend);
    const y = lerp(4.4, 10.9, smoothstep(0.0, 1.0, u));
    return new THREE.Vector3(x, y, z);
  }
  if (t < 0.54) {
    const u = (t - 0.38) / 0.16;
    const x = lerp(xEastAbut, xWestAbut, u);
    const z = BRIDGE_Z;
    const archCrown = Math.sin(u * Math.PI) * 0.95;
    const y = 10.9 + archCrown;
    return new THREE.Vector3(x, y, z);
  }
  const u = (t - 0.54) / 0.46;
  const z = lerp(BRIDGE_Z, -386.0, u);
  const bankX = creekCenterX(z) - creekHalfWidth(z) - 11.2;
  const bend = 1.0 - smoothstep(0.0, 0.24, u);
  const x = lerp(bankX, xWestAbut, bend);
  const y = lerp(10.9, 4.7, smoothstep(0.0, 1.0, u));
  return new THREE.Vector3(x, y, z);
}

function buildScenicHighwayAndBridge(sharedUniforms) {
  const group = new THREE.Group();
  const roadCurve = new THREE.CatmullRomCurve3(
    Array.from({ length: 42 }, (_, i) => sampleHighwayPoint(i / 41)),
    false,
    'centripetal',
    0.5
  );

  // 1. Continuous 2-Lane Asphalt Highway Ribbon (road.glsl) + Granite Canyon Retaining Wall
  const segs = 140;
  const halfW = 3.85;
  const rPos = [];
  const rNorm = [];
  const rUv = [];
  const rIdx = [];
  const roadSpine = [];
  let accDist = 0;
  let prevP = roadCurve.getPointAt(0);
  const up = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3();

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const p = roadCurve.getPointAt(t);
    const tan = roadCurve.getTangentAt(t).normalize();
    if (i > 0) accDist += p.distanceTo(prevP);
    prevP = p;
    right.crossVectors(tan, up).normalize();

    const onBridge = t >= 0.37 && t <= 0.55;
    const pL = p.clone().addScaledVector(right, -halfW);
    const pR = p.clone().addScaledVector(right, halfW);
    let deckY = p.y + 0.24;
    if (!onBridge) {
      // Ensure asphalt always rides slightly proud of the graded cliff terrace (zero terrain pokethrough!)
      const hC = okinawaHeight(p.x, p.z);
      const hL = okinawaHeight(pL.x, pL.z);
      const hR = okinawaHeight(pR.x, pR.z);
      deckY = Math.max(deckY, Math.max(hC, (hL + hR) * 0.5) + 0.42);
    }
    roadSpine.push({ p: new THREE.Vector3(p.x, deckY, p.z), right: right.clone(), t, onBridge });

    const k = rPos.length / 3;
    rPos.push(pL.x, deckY, pL.z, pR.x, deckY, pR.z);
    rNorm.push(0, 1, 0, 0, 1, 0);
    rUv.push(-halfW, accDist, halfW, accDist);
    if (i < segs) {
      // Correct +Y upward triangle winding
      rIdx.push(k, k + 3, k + 1, k, k + 2, k + 3);
    }
  }
  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
  roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(rNorm, 3));
  roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
  roadGeo.setIndex(rIdx);
  const roadMat = createAsphaltRoadMaterial(sharedUniforms);
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.frustumCulled = false;
  group.add(roadMesh);

  const sampleRoadDeck = (t) => {
    const fi = clamp(t * segs, 0, segs);
    const i0 = Math.floor(fi);
    const i1 = Math.min(segs, i0 + 1);
    return new THREE.Vector3().lerpVectors(roadSpine[i0].p, roadSpine[i1].p, fi - i0);
  };

  // 2. Cedar Guardrails, Reflector Delineator Posts, Curve Sign, Arched Bridge & Riverbank Landmarks
  const acc = createMeshAccumulator();
  const cedar = [0.22, 0.145, 0.092];
  const iron = [0.22, 0.24, 0.26];
  const darkIron = [0.11, 0.12, 0.14];
  const stone = [0.24, 0.23, 0.21];
  const amberRefl = [0.92, 0.44, 0.04];
  const whiteRefl = [0.85, 0.90, 0.88];
  const warmGlow = [1.0, 0.62, 0.22];

  // Hand-Cut Granite Ashlar Retaining Wall beneath East & West Bank Highway Terraces (anchored deep below riverbed!)
  for (let i = 0; i < segs; i += 2) {
    const s0 = roadSpine[i];
    const s1 = roadSpine[Math.min(segs, i + 2)];
    if (s0.onBridge || s1.onBridge) continue;
    const riverSign = s0.t < 0.37 ? -1 : 1;
    const e0 = s0.p.clone().addScaledVector(s0.right, riverSign * (halfW - 0.15));
    const e1 = s1.p.clone().addScaledVector(s1.right, riverSign * (halfW - 0.15));
    const midX = (e0.x + e1.x) * 0.5;
    const midZ = (e0.z + e1.z) * 0.5;
    const midY = (e0.y + e1.y) * 0.5;
    const segLen = Math.hypot(e1.x - e0.x, e1.z - e0.z) + 0.35;
    const yawSeg = Math.atan2(e1.x - e0.x, e1.z - e0.z);
    // Solid dressed-stone retaining wall dropping 11m all the way into solid earth/riverbed (zero floating bottoms!)
    acc.addBox(midX, midY - 5.55, midZ, 2.0, 11.1, segLen, yawSeg, 0, 0, stone, 6, 0.78);
    const cMid = new THREE.Vector3().addVectors(s0.p, s1.p).multiplyScalar(0.5);
    acc.addBox(cMid.x, cMid.y - 1.15, cMid.z, halfW * 2.06, 2.25, segLen, yawSeg, 0, 0, stone, 6, 0.72);
  }

  // A. Roadworks Cedar-and-Steel Guardrails + Reflector Posts along Highway (direct port of roadworks.cpp!)
  let prevRailL = null;
  let prevRailR = null;
  for (let i = 0; i <= 76; i++) {
    const t = i / 76;
    const p = sampleRoadDeck(t);
    const tan = roadCurve.getTangentAt(t).normalize();
    right.crossVectors(tan, up).normalize();
    const onBridge = t >= 0.37 && t <= 0.55;
    const riverSideL = t < 0.37; // East bank road: river is on LEFT (-right)
    const riverSideR = t > 0.55; // West bank road: river is on RIGHT (+right)

    // Left rail (river-facing on East Bank + both sides on Bridge!)
    if (riverSideL || onBridge) {
      const rp = p.clone().addScaledVector(right, -(halfW + 0.28)).add(new THREE.Vector3(0, 0.92, 0));
      if (prevRailL) {
        acc.addBeam(prevRailL.x, prevRailL.y, prevRailL.z, rp.x, rp.y, rp.z, 0.18, 0.28, cedar, 4, 0.9);
        acc.addBeam(prevRailL.x, prevRailL.y - 0.22, prevRailL.z, rp.x, rp.y - 0.22, rp.z, 0.06, 0.18, iron, 5, 0.85);
      }
      if (i % 2 === 0) {
        acc.addBeam(rp.x, rp.y - 1.25, rp.z, rp.x, rp.y + 0.18, rp.z, 0.22, 0.22, cedar, 4, 0.82);
        if (i % 4 === 0) {
          acc.addBox(rp.x, rp.y + 0.02, rp.z, 0.24, 0.10, 0.14, 0, 0, 0, amberRefl, 7, 1.0);
        }
      }
      prevRailL = rp;
    } else {
      prevRailL = null;
    }

    // Right rail (river-facing on West Bank + both sides on Bridge!)
    if (riverSideR || onBridge) {
      const rp = p.clone().addScaledVector(right, halfW + 0.28).add(new THREE.Vector3(0, 0.92, 0));
      if (prevRailR) {
        acc.addBeam(prevRailR.x, prevRailR.y, prevRailR.z, rp.x, rp.y, rp.z, 0.18, 0.28, cedar, 4, 0.9);
        acc.addBeam(prevRailR.x, prevRailR.y - 0.22, prevRailR.z, rp.x, rp.y - 0.22, rp.z, 0.06, 0.18, iron, 5, 0.85);
      }
      if (i % 2 === 0) {
        acc.addBeam(rp.x, rp.y - 1.25, rp.z, rp.x, rp.y + 0.18, rp.z, 0.22, 0.22, cedar, 4, 0.82);
        if (i % 4 === 0) {
          acc.addBox(rp.x, rp.y + 0.02, rp.z, 0.24, 0.10, 0.14, 0, 0, 0, amberRefl, 7, 1.0);
        }
      }
      prevRailR = rp;
    } else {
      prevRailR = null;
    }

    // Roadside Reflector Delineator Posts on mountain-side shoulder (roadworks.cpp markers()!)
    if (!onBridge && i % 5 === 2) {
      const mSign = t < 0.37 ? 1 : -1;
      const mp = p.clone().addScaledVector(right, mSign * (halfW + 0.48));
      acc.addBeam(mp.x, mp.y - 0.2, mp.z, mp.x, mp.y + 0.92, mp.z, 0.12, 0.12, cedar, 4, 0.85);
      acc.addBox(mp.x, mp.y + 0.78, mp.z, 0.14, 0.16, 0.14, 0, 0, 0, whiteRefl, 7, 1.0);
    }
  }

  // B. Iconic Ochre Diamond Winding-Road Sign (roadworks.cpp curveSign() + roadworks.glsl curveMark()!)
  for (const st of [0.24, 0.66]) {
    const sp = sampleRoadDeck(st);
    const stan = roadCurve.getTangentAt(st).normalize();
    right.crossVectors(stan, up).normalize();
    const sPos = sp.clone().addScaledVector(right, st < 0.5 ? halfW + 0.85 : -(halfW + 0.85));
    const yaw = Math.atan2(stan.x, stan.z);
    acc.addBeam(sPos.x, sPos.y - 0.2, sPos.z, sPos.x, sPos.y + 2.35, sPos.z, 0.09, 0.09, iron, 5, 0.88);
    acc.addBox(sPos.x, sPos.y + 2.35, sPos.z, 0.86, 0.86, 0.04, yaw, 0, Math.PI * 0.25, [0.76, 0.42, 0.02], 8, 1.0);
  }

  // C. Grand Arched Steel-and-Timber Forest Highway Bridge (clean 90° crossing at z = -242, +11.2m water clearance!)
  // Stone masonry bank abutments sit strictly ON DRY LAND outside creekHalfWidth + 6.2m (ZERO water obstruction!)
  const bCx = creekCenterX(BRIDGE_Z);
  const bHw = creekHalfWidth(BRIDGE_Z);
  const bEastX = bCx + bHw + 6.2;
  const bWestX = bCx - bHw - 6.2;
  const bSpan = bEastX - bWestX;
  const bDeckY = (f) => 10.9 + Math.sin(f * Math.PI) * 0.95;

  // Sculpted stepped granite-ashlar bridgehead piers sunk ALL THE WAY DOWN to y = -3.5m into solid dry East & West banks!
  for (const ax of [bEastX + 3.0, bWestX - 3.0]) {
    acc.addBox(ax, 3.65, BRIDGE_Z, 5.4, 14.3, halfW * 2.38, 0, 0, 0, stone, 6, 0.78);
    acc.addBox(ax, 10.65, BRIDGE_Z, 5.8, 0.85, halfW * 2.58, 0, 0, 0, stone, 6, 0.90);
    // Low stone parapet wing-walls flanking highway entry
    acc.addBox(ax, 11.45, BRIDGE_Z - halfW - 0.52, 5.4, 1.1, 0.52, 0, 0, 0, stone, 6, 0.88);
    acc.addBox(ax, 11.45, BRIDGE_Z + halfW + 0.52, 5.4, 1.1, 0.52, 0, 0, 0, stone, 6, 0.88);
  }

  // Twin soaring parabolic steel arch ribs (y = 10.9 -> 22.8m!), overhead cross-bracing, suspenders & sodium bridge lamps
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
      const archLift = Math.sin(f * Math.PI) * 11.6;
      const archPt = new THREE.Vector3(x, yDeck + archLift - 0.35, zSide);
      if (prevDeck) {
        acc.addBeam(prevDeck.x, prevDeck.y, prevDeck.z, deckPt.x, deckPt.y, deckPt.z, 0.46, 0.82, darkIron, 5, 0.82);
        acc.addBeam(prevArch.x, prevArch.y, prevArch.z, archPt.x, archPt.y, archPt.z, 0.56, 0.66, iron, 5, 0.90);
      }
      // Vertical steel tension hangers & overhead diagonal wind cross-bracing
      if (k > 1 && k < archSteps - 1 && k % 2 === 0) {
        acc.addBeam(deckPt.x, deckPt.y + 0.25, deckPt.z, archPt.x, archPt.y, archPt.z, 0.13, 0.13, iron, 5, 0.86);
        if (side === 1 && archLift > 4.8) {
          const oppZ = BRIDGE_Z - (halfW + 0.44);
          acc.addBeam(archPt.x, archPt.y, archPt.z, archPt.x, archPt.y, oppZ, 0.34, 0.34, darkIron, 5, 0.86);
          if (k + 2 < archSteps - 1) {
            const fNext = (k + 2) / archSteps;
            const xNext = lerp(bEastX, bWestX, fNext);
            const yNext = bDeckY(fNext) + Math.sin(fNext * Math.PI) * 11.6 - 0.35;
            acc.addBeam(archPt.x, archPt.y, archPt.z, xNext, yNext, oppZ, 0.16, 0.16, darkIron, 5, 0.82);
            acc.addBeam(archPt.x, archPt.y, oppZ, xNext, yNext, archPt.z, 0.16, 0.16, darkIron, 5, 0.82);
          }
        }
      }
      // Warm glowing sodium bridge streetlamps (6 total along both railings) casting amber reflections onto river!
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
  // Solid underside steel box-girder belly & transverse I-beams so sailing right underneath looks 100% AAA!
  const bellySteps = 14;
  for (let k = 0; k < bellySteps; k++) {
    const f0 = k / bellySteps;
    const f1 = (k + 1) / bellySteps;
    const xMid = lerp(bEastX, bWestX, (f0 + f1) * 0.5);
    const yMid = bDeckY((f0 + f1) * 0.5);
    acc.addBox(xMid, yMid - 0.28, BRIDGE_Z, bSpan / bellySteps + 0.25, 0.55, halfW * 2.15, 0, 0, 0, darkIron, 5, 0.74);
    acc.addBox(xMid, yMid - 0.65, BRIDGE_Z, 0.34, 0.38, halfW * 2.28, 0, 0, 0, iron, 5, 0.78);
  }

  // D. Estuary Timber Expedition Pier, Moored Wooden Skiff & A-Frame Cedar Boathouse (z = -152, East Bank!)
  const pierZ = -152.0;
  const pierEdgeX = creekCenterX(pierZ) + creekHalfWidth(pierZ) + 0.4;
  // Planked timber deck extending from bank out to navigable river edge
  acc.addBox(pierEdgeX + 4.4, 1.45, pierZ, 11.8, 0.34, 6.8, 0, 0, 0, cedar, 4, 0.86);
  // Timber side rails on north/south pier walkways
  for (const pz of [pierZ - 3.25, pierZ + 3.25]) {
    acc.addBeam(pierEdgeX - 1.1, 2.35, pz, pierEdgeX + 6.2, 2.35, pz, 0.14, 0.14, cedar, 4, 0.88);
  }
  // Heavy weathered cedar pilings sunk deep into riverbed
  for (const px of [pierEdgeX - 1.1, pierEdgeX + 2.5, pierEdgeX + 6.1, pierEdgeX + 9.6]) {
    for (const pz of [pierZ - 2.9, pierZ + 2.9]) {
      acc.addBeam(px, -4.5, pz, px, 2.55, pz, 0.34, 0.34, cedar, 4, 0.76);
    }
  }
  // Warm glowing brass-and-glass pier lantern posts welcoming incoming vessels!
  for (const pz of [pierZ - 2.9, pierZ + 2.9]) {
    acc.addBeam(pierEdgeX - 0.9, 1.55, pz, pierEdgeX - 0.9, 4.45, pz, 0.16, 0.16, darkIron, 5, 0.85);
    acc.addBox(pierEdgeX - 0.9, 4.55, pz, 0.46, 0.52, 0.46, 0, 0, 0, warmGlow, 9, 1.0);
  }
  // Charming moored cedar rowboat skiff floating gently alongside the south side of the pier!
  const skX = pierEdgeX + 0.6;
  const skZ = pierZ + 5.2;
  acc.addBox(skX, 0.25, skZ, 1.55, 0.52, 3.8, 0.12, 0, 0, [0.34, 0.17, 0.08], 4, 0.85);
  acc.addBox(skX, 0.52, skZ, 1.35, 0.12, 0.35, 0.12, 0, 0, cedar, 4, 0.90);
  // A-frame Cedar Expedition Boathouse with stone foundation, pitched standing-seam roof & stone chimney
  const bhX = pierEdgeX + 7.6;
  acc.addBox(bhX, 0.2, pierZ, 6.2, 3.2, 8.6, 0, 0, 0, stone, 6, 0.78);
  acc.addBox(bhX, 3.55, pierZ, 5.6, 3.8, 7.8, 0, 0, 0, cedar, 4, 0.84);
  acc.addBox(bhX - 1.65, 6.15, pierZ, 4.1, 0.24, 9.0, 0, 0, 0.56, darkIron, 5, 0.88);
  acc.addBox(bhX + 1.65, 6.15, pierZ, 4.1, 0.24, 9.0, 0, 0, -0.56, darkIron, 5, 0.88);
  acc.addBox(bhX + 1.8, 6.4, pierZ - 2.4, 1.05, 3.6, 1.05, 0, 0, 0, stone, 6, 0.84);
  // Warm glowing cabin paned windows facing the river channel
  for (const wz of [pierZ - 2.1, pierZ, pierZ + 2.1]) {
    acc.addBox(bhX - 2.84, 3.65, wz, 0.14, 1.55, 1.42, 0, 0, 0, warmGlow, 9, 1.0);
  }

  // E. Forest Ranger Lookout Cabin & Waterfront Canoe Dock (z = -316, West Bank Crimson Maple Bend!)
  const lkZ = -316.0;
  const lkShoreX = creekCenterX(lkZ) - creekHalfWidth(lkZ);
  const lkX = lkShoreX - 5.2;
  const lkY = Math.max(3.6, okinawaHeight(lkX, lkZ) + 0.35);
  acc.addBox(lkX + 1.6, lkY, lkZ, 8.2, 0.35, 8.6, 0, 0, 0, cedar, 4, 0.88);
  for (const dx of [-2.0, 5.0]) {
    for (const dz of [-3.8, 3.8]) {
      acc.addBeam(lkX + dx, -3.5, lkZ + dz, lkX + dx, lkY + 1.15, lkZ + dz, 0.30, 0.30, cedar, 4, 0.78);
    }
  }
  acc.addBox(lkX - 0.6, lkY + 1.95, lkZ, 4.8, 3.6, 5.6, 0, 0, 0, cedar, 4, 0.86);
  acc.addBox(lkX - 0.4, lkY + 4.1, lkZ, 6.4, 0.26, 6.8, 0, 0, -0.15, darkIron, 5, 0.88);
  acc.addBox(lkX + 1.84, lkY + 2.1, lkZ, 0.14, 1.60, 4.0, 0, 0, 0, warmGlow, 9, 1.0);
  acc.addBeam(lkX + 5.3, lkY, lkZ + 3.5, lkX + 5.3, lkY + 2.8, lkZ + 3.5, 0.14, 0.14, darkIron, 5, 0.86);
  acc.addBox(lkX + 5.3, lkY + 2.9, lkZ + 3.5, 0.42, 0.46, 0.42, 0, 0, 0, warmGlow, 9, 1.0);
  // Low waterfront wooden canoe dock right at river edge beneath Ranger Cabin!
  acc.addBox(lkShoreX - 0.8, 1.1, lkZ + 6.5, 6.4, 0.28, 3.8, 0, 0, 0, cedar, 4, 0.84);
  for (const px of [lkShoreX - 3.2, lkShoreX + 1.6]) {
    for (const pz of [lkZ + 4.9, lkZ + 8.1]) {
      acc.addBeam(px, -4.0, pz, px, 2.0, pz, 0.26, 0.26, cedar, 4, 0.76);
    }
  }
  acc.addBeam(lkShoreX + 1.6, 1.2, lkZ + 4.9, lkShoreX + 1.6, 3.6, lkZ + 4.9, 0.13, 0.13, darkIron, 5, 0.85);
  acc.addBox(lkShoreX + 1.6, 3.7, lkZ + 4.9, 0.36, 0.40, 0.36, 0, 0, 0, warmGlow, 9, 1.0);

  const archGeo = acc.build();
  const archMat = createForestMaterial(sharedUniforms, { instanced: false, windSway: 0.0 });
  const archMesh = new THREE.Mesh(archGeo, archMat);
  archMesh.frustumCulled = false;
  group.add(archMesh);

  return { group, roadCurve, disposables: [roadGeo, roadMat, archGeo, archMat] };
}

// ============================================================================
// 4. Iconic Snow-Capped Alpine Peak Backdrop (forest-drive-bench/cover.jpg Homage!)
// ============================================================================
function buildAlpinePeakBackdrop(sharedUniforms) {
  const segX = 112;
  const segZ = 84;
  const width = 680;
  const depth = 380;
  const pos = new Float32Array((segX + 1) * (segZ + 1) * 3);
  const uv = new Float32Array((segX + 1) * (segZ + 1) * 2);
  const rng = createRng(6301);

  const hash2 = (x, z) => {
    const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const v2 = (x, z) => {
    const ix = Math.floor(x);
    const iz = Math.floor(z);
    let fx = x - ix;
    let fz = z - iz;
    fx *= fx * (3 - 2 * fx);
    fz *= fz * (3 - 2 * fz);
    return lerp(
      lerp(hash2(ix, iz), hash2(ix + 1, iz), fx),
      lerp(hash2(ix, iz + 1), hash2(ix + 1, iz + 1), fx),
      fz
    );
  };
  const ridged = (x, z) => {
    let sum = 0;
    let amp = 0.54;
    let freq = 1;
    for (let i = 0; i < 5; i++) {
      const r = 1.0 - Math.abs(v2(x * freq, z * freq) * 2.0 - 1.0);
      sum += r * r * r * amp;
      freq *= 2.12;
      amp *= 0.48;
    }
    return sum;
  };

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const lz = (vz - 0.5) * depth;
    for (let ix = 0; ix <= segX; ix++) {
      const vx = ix / segX;
      const lx = (vx - 0.5) * width;
      const zWorld = -585.0 + lz;
      const xWorld = -6.0 + lx;

      // Craggy razor-ridged pyramidal Matterhorn / Cascade Alpine Peak + flanking spires (forest-drive-bench/cover.jpg!)
      const mx = lx - 6.0;
      const mz = lz + 10.0;
      // 3 crisp radiating arête ridges giving an authentic faceted alpine pyramid silhouette (NOT a smooth egg dome!)
      const ang = Math.atan2(mz, mx);
      const arete = 0.80 + 0.28 * Math.pow(0.5 + 0.5 * Math.cos(ang * 3.0 + 0.55), 1.6);
      const dMain = Math.hypot(mx * 0.0068, mz * 0.0092) / arete;
      const dWest = Math.hypot((lx + 148) * 0.0076, (lz - 12) * 0.0102);
      const dEast = Math.hypot((lx - 156) * 0.0078, (lz - 22) * 0.0102);
      const dShoulder = Math.hypot((lx + 68) * 0.0085, (lz - 18) * 0.011);
      const ridge = ridged(xWorld * 0.0115, zWorld * 0.0115);
      const crag = ridged(xWorld * 0.028 + 3.1, zWorld * 0.028 - 1.7);
      const peakMain = Math.pow(Math.max(0, 1.0 - dMain), 1.38) * 246.0 * (0.64 + 0.46 * ridge + 0.14 * crag);
      const peakShoulder = Math.pow(Math.max(0, 1.0 - dShoulder), 1.45) * 168.0 * (0.68 + 0.42 * ridge);
      const peakW = Math.pow(Math.max(0, 1.0 - dWest), 1.42) * 172.0 * (0.66 + 0.46 * ridge);
      const peakE = Math.pow(Math.max(0, 1.0 - dEast), 1.42) * 162.0 * (0.66 + 0.46 * ridge);
      const env = Math.sin(vx * Math.PI) * Math.sin(vz * Math.PI);
      const y = -8.0 + Math.max(Math.max(peakMain, peakShoulder), Math.max(peakW, peakE)) * Math.pow(env, 0.25);

      const idx = iz * (segX + 1) + ix;
      pos[idx * 3] = xWorld;
      pos[idx * 3 + 1] = y;
      pos[idx * 3 + 2] = zWorld;
      uv[idx * 2] = vx;
      uv[idx * 2 + 1] = vz;
    }
  }
  const indices = [];
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = a + segX + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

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
      ${FOREST_COMMON_GLSL}
      in vec3 vWPos;
      in vec3 vNorm;
      layout(location = 0) out vec4 fragColor;

      void main() {
        vec3 n = normalize(vNorm);
        float f = fdFbm(vWPos.xz * 0.028 + vWPos.y * 0.022);
        float fine = fdFbm(vWPos.xz * 0.14 + vWPos.y * 0.09);
        float crack = cellCrack(vWPos.xy * 0.055 + vec2(f * 1.4));
        // Sharp high-contrast slate-granite alpine rock crags!
        vec3 darkCrag = vec3(0.055, 0.068, 0.095);
        vec3 graniteFace = vec3(0.16, 0.165, 0.185);
        vec3 rock = mix(darkCrag, graniteFace, clamp(f * 0.8 + fine * 0.35, 0.0, 1.0)) * (0.72 + 0.38 * ss(0.04, 0.26, crack));
        vec3 forestFoot = vec3(0.048, 0.088, 0.055) * (0.75 + 0.45 * fine);
        float treeLine = 1.0 - ss(42.0, 82.0, vWPos.y + (f - 0.5) * 22.0);
        vec3 alb = mix(rock, forestFoot, treeLine * ss(0.32, 0.68, n.y));

        // High-contrast alpine glacial snowfields clinging to ledges & couloirs while steep dark granite spires punch through!
        float snowElev = ss(68.0, 118.0, vWPos.y + (f - 0.46) * 34.0);
        float snowHold = ss(0.42, 0.72, n.y + (fine - 0.48) * 0.34);
        float couloir = ss(0.35, 0.76, (1.0 - crack) * 0.6 + fine * 0.5) * ss(90.0, 150.0, vWPos.y);
        float snow = clamp(max(snowElev * snowHold * 1.25, couloir * 0.85), 0.0, 1.0);
        vec3 snowShadow = vec3(0.56, 0.70, 0.90);
        vec3 snowSun = vec3(1.20, 1.04, 0.88);
        float ndl = max(dot(n, FD_SUN_DIR), 0.0);
        vec3 snowCol = mix(snowShadow, snowSun, ss(0.08, 0.65, ndl));
        alb = mix(alb, snowCol, snow);

        vec3 skyAmb = mix(vec3(0.09, 0.15, 0.25), vec3(0.28, 0.44, 0.68), n.y * 0.5 + 0.5);
        vec3 col = alb * (skyAmb + FD_SUN_COL * ndl * 1.05);
        // Keep summit ridges crisp & legible above the valley haze!
        vec3 misted = applyForestMist(col, vWPos);
        float peakClarity = ss(80.0, 175.0, vWPos.y) * (1.0 - uStorm);
        fragColor = vec4(mix(misted, mix(col, misted, 0.45), peakClarity), 1.0);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  void rng;
  return { mesh, geo, mat };
}

// ============================================================================
// 5. Soaring Mountain Valley Bird Flock (cover.jpg Silhouettes!)
// ============================================================================
function buildValleyBirds(sharedUniforms, count = 26) {
  const geo = new THREE.BufferGeometry();
  // Simple V-wing bird silhouette (two flapping wings animated in vertex shader)
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        0, 0, 0.45, -1.15, 0.15, -0.25, 0, 0, -0.35,
        0, 0, 0.45, 0, 0, -0.35, 1.15, 0.15, -0.25,
      ],
      3
    )
  );
  const inst = new THREE.InstancedMesh(
    geo,
    attachSharedUniforms(
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        side: THREE.DoubleSide,
        uniforms: {},
        vertexShader: /* glsl */ `
          uniform float uTime;
          in vec4 aBirdData; // x=cx, y=cy, z=cz, w=phase
          out vec3 vWPos;
          void main() {
            float t = uTime * 0.16 + aBirdData.w;
            float r = 26.0 + fract(aBirdData.w * 7.13) * 32.0;
            vec3 center = vec3(
              aBirdData.x + cos(t) * r,
              aBirdData.y + sin(t * 2.1) * 3.5,
              aBirdData.z + sin(t) * r * 1.4
            );
            float hdg = -t;
            float flap = sin(uTime * 5.8 + aBirdData.w * 25.0) * 0.34;
            vec3 lp = position;
            lp.y += abs(lp.x) * flap;
            float cs = cos(hdg);
            float sn = sin(hdg);
            vec3 wp = center + vec3(lp.x * cs - lp.z * sn, lp.y, lp.x * sn + lp.z * cs);
            vWPos = wp;
            gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          ${FOREST_COMMON_GLSL}
          in vec3 vWPos;
          layout(location = 0) out vec4 fragColor;
          void main() {
            vec3 col = vec3(0.06, 0.055, 0.05);
            fragColor = vec4(applyForestMist(col, vWPos), 1.0);
          }
        `,
      }),
      sharedUniforms
    ),
    count
  );
  const rng = createRng(7714);
  const data = new Float32Array(count * 4);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const z = rng.range(-175, -395);
    data[i * 4 + 0] = creekCenterX(z) + rng.range(-18, 18);
    data[i * 4 + 1] = rng.range(28, 56);
    data[i * 4 + 2] = z;
    data[i * 4 + 3] = rng() * Math.PI * 2;
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  geo.setAttribute('aBirdData', new THREE.InstancedBufferAttribute(data, 4));
  inst.instanceMatrix.needsUpdate = true;
  inst.frustumCulled = false;
  return { mesh: inst, geo };
}

// ============================================================================
// Main Assembly: Compile Full 3A Forest-Drive River Valley
// ============================================================================
export function compileForestRiverValley(sharedUniforms) {
  const group = new THREE.Group();
  group.name = 'ForestDriveRiverValley';
  const disposables = [];
  const instancedSets = [];

  // 1. Scenic 2-Lane Forest Highway, Arched Steel-Timber Bridge, Timber Expedition Pier & Ranger Lookout
  const infra = buildScenicHighwayAndBridge(sharedUniforms);
  group.add(infra.group);
  disposables.push(...infra.disposables);

  // Sample highway points for accurate road-clearance check when placing trees & boulders
  const roadSamples = Array.from({ length: 90 }, (_, i) => infra.roadCurve.getPointAt(i / 89));
  const distToHighway = (x, z) => {
    let minD = 999;
    for (let i = 0; i < roadSamples.length; i++) {
      const rp = roadSamples[i];
      const d = Math.hypot(x - rp.x, z - rp.z);
      if (d < minD) minD = d;
    }
    return minD;
  };

  // Helper to create instanced flora/geology mesh with per-instance color tint & variation seed
  const sharedFloraMat = createForestMaterial(sharedUniforms, { instanced: true, windSway: 1.0 });
  const sharedRockMat = createForestMaterial(sharedUniforms, { instanced: true, windSway: 0.0 });
  disposables.push(sharedFloraMat, sharedRockMat);

  function addInstancedSet(geo, mat, placements) {
    if (!placements.length) return;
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
  const localSlope = (x, z) => {
    const dx = Math.abs(okinawaHeight(x + 2.0, z) - okinawaHeight(x - 2.0, z)) * 0.25;
    const dz = Math.abs(okinawaHeight(x, z + 2.0) - okinawaHeight(x, z - 2.0)) * 0.25;
    return Math.hypot(dx, dz);
  };
  const isClearForBankTree = (x, z, roadPad = 5.4, riverPad = 2.6) => {
    const cx = creekCenterX(z);
    const hw = creekHalfWidth(z);
    if (Math.abs(x - cx) < hw + riverPad) return false;
    if (distToHighway(x, z) < roadPad) return false;
    // Keep pier, bridgeheads, lookout & Piscine des Ormes footprints cleanly open!
    if (Math.hypot(x - (creekCenterX(-152) + creekHalfWidth(-152) + 6), z + 152) < 12.0) return false;
    if (Math.hypot(x - (creekCenterX(-316) - creekHalfWidth(-316) - 4), z + 316) < 11.5) return false;
    if (Math.abs(z - BRIDGE_Z) < 9.0 && Math.abs(x - creekCenterX(BRIDGE_Z)) < creekHalfWidth(BRIDGE_Z) + 12.0) return false;
    if (Math.hypot(x - 56.0, z + 130.0) < 22.0) return false;
    return true;
  };

  // 2. Tall Ponderosa Pines & Douglas Firs (520 instanced trees lining the sunlit valley floor & gentle foothills!)
  const pinePlaces = [];
  const firPlaces = [];
  for (let i = 0; i < 2200 && pinePlaces.length + firPlaces.length < 520; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = rng.range(-126, -460);
    const cx = creekCenterX(z);
    const hw = creekHalfWidth(z);
    const band = Math.pow(rng(), 1.35) * 72.0;
    const x = cx + side * (hw + 3.4 + band);
    if (!isClearForBankTree(x, z, 5.2, 3.0)) continue;
    if (localSlope(x, z) > 0.72) continue;
    const h = okinawaHeight(x, z);
    if (h < 1.0 || h > 52.0) continue;
    const sc = rng.range(0.76, 1.34);
    const tint = rng.range(0.84, 1.16);
    const rec = {
      x,
      y: h - 0.85, // Root flare embedded deep into valley loam (ZERO floating!)
      z,
      ry: rng() * Math.PI * 2,
      rx: (rng() - 0.5) * 0.05,
      rz: (rng() - 0.5) * 0.05,
      sx: sc * rng.range(0.92, 1.08),
      sy: sc,
      sz: sc * rng.range(0.92, 1.08),
      tr: tint,
      tg: tint * rng.range(0.94, 1.06),
      tb: tint,
      seed: rng(),
    };
    if (rng() < 0.54) pinePlaces.push(rec);
    else firPlaces.push(rec);
  }
  addInstancedSet(buildPineArchetype(101, false), sharedFloraMat, pinePlaces);
  addInstancedSet(buildPineArchetype(109, true), sharedFloraMat, firPlaces);

  // 3. Blazing Golden Birches & Crimson Bigleaf Maples leaning right over the gentle valley shoreline!
  const birchPlaces = [];
  const maplePlaces = [];
  for (let i = 0; i < 1600 && birchPlaces.length + maplePlaces.length < 340; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = rng.range(-126, -422);
    const cx = creekCenterX(z);
    const hw = creekHalfWidth(z);
    const band = Math.pow(rng(), 1.55) * 28.0;
    const x = cx + side * (hw + 2.4 + band);
    if (!isClearForBankTree(x, z, 4.9, 2.2)) continue;
    if (localSlope(x, z) > 0.62) continue;
    const h = okinawaHeight(x, z);
    if (h < 0.7 || h > 22.0) continue;
    const sc = rng.range(0.74, 1.24);
    const isBirch = rng() < 0.56;
    const rec = {
      x,
      y: h - 0.75,
      z,
      ry: rng() * Math.PI * 2,
      rx: (rng() - 0.5) * 0.07,
      rz: -side * rng.range(0.03, 0.13), // Lean gracefully out over the mirrored emerald river!
      sx: sc * rng.range(0.92, 1.12),
      sy: sc,
      sz: sc * rng.range(0.92, 1.12),
      tr: rng.range(0.88, 1.16),
      tg: rng.range(0.84, 1.14),
      tb: rng.range(0.88, 1.12),
      seed: rng(),
    };
    if (isBirch) birchPlaces.push(rec);
    else maplePlaces.push(rec);
  }
  addInstancedSet(buildBroadleafArchetype(202, true), sharedFloraMat, birchPlaces);
  addInstancedSet(buildBroadleafArchetype(217, false), sharedFloraMat, maplePlaces);

  // 4. Lush Grounded Understory (Crimson Berry Scrub + Bracken Ferns + Golden Sedge along gentle riverbanks!)
  const scrubPlaces = [];
  const fernPlaces = [];
  const sedgePlaces = [];
  for (let i = 0; i < 3200 && scrubPlaces.length + fernPlaces.length + sedgePlaces.length < 1100; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = rng.range(-124, -418);
    const cx = creekCenterX(z);
    const hw = creekHalfWidth(z);
    const x = cx + side * (hw + 1.8 + Math.pow(rng(), 1.4) * 24.0);
    if (distToHighway(x, z) < 4.5) continue;
    if (localSlope(x, z) > 0.48) continue;
    const h = okinawaHeight(x, z);
    if (h < 0.45 || h > 16.0) continue;
    const sc = rng.range(0.82, 1.48);
    const rec = {
      x,
      y: h - 0.22,
      z,
      ry: rng() * Math.PI * 2,
      rx: 0,
      rz: 0,
      sx: sc,
      sy: sc * rng.range(0.75, 1.18),
      sz: sc,
      tr: rng.range(0.85, 1.18),
      tg: rng.range(0.85, 1.15),
      tb: rng.range(0.85, 1.15),
      seed: rng(),
    };
    const rPick = rng();
    if (rPick < 0.34) scrubPlaces.push(rec);
    else if (rPick < 0.68) fernPlaces.push(rec);
    else sedgePlaces.push(rec);
  }
  addInstancedSet(buildUnderstoryArchetype(303, 0), sharedFloraMat, scrubPlaces);
  addInstancedSet(buildUnderstoryArchetype(311, 1), sharedFloraMat, fernPlaces);
  addInstancedSet(buildUnderstoryArchetype(329, 2), sharedFloraMat, sedgePlaces);

  // 5. Deeply Embedded Stratified Granite Boulders along River Shorelines & Highway Verges (geology.cpp!)
  const boulderPlaces = [];
  for (let i = 0; i < 620 && boulderPlaces.length < 220; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = rng.range(-124, -424);
    const cx = creekCenterX(z);
    const hw = creekHalfWidth(z);
    const x = cx + side * (hw + 0.4 + Math.pow(rng(), 1.55) * 18.0);
    if (distToHighway(x, z) < 5.0) continue;
    if (localSlope(x, z) > 0.52) continue;
    const h = okinawaHeight(x, z);
    if (h < -0.6 || h > 14.0) continue;
    const sc = rng.range(1.1, 3.1);
    boulderPlaces.push({
      x,
      y: h - sc * 0.24, // Firmly rooted into mossy riverbank gravel (ZERO floating!)
      z,
      ry: rng() * Math.PI * 2,
      rx: (rng() - 0.5) * 0.3,
      rz: (rng() - 0.5) * 0.3,
      sx: sc * rng.range(0.95, 1.55),
      sy: sc * rng.range(0.45, 0.85),
      sz: sc * rng.range(0.95, 1.55),
      tr: rng.range(0.82, 1.12),
      tg: rng.range(0.82, 1.12),
      tb: rng.range(0.82, 1.12),
      seed: rng(),
    });
  }
  addInstancedSet(buildGraniteBoulderGeo(404), sharedRockMat, boulderPlaces);

  // 6. Iconic Snow-Capped Alpine Peak Backdrop (forest-drive-bench/cover.jpg!)
  const peak = buildAlpinePeakBackdrop(sharedUniforms);
  group.add(peak.mesh);
  disposables.push(peak.geo, peak.mat);

  // 7. Soaring Valley Bird Flock
  const birds = buildValleyBirds(sharedUniforms, 26);
  group.add(birds.mesh);
  disposables.push(birds.geo, birds.mesh.material);

  function setQuality(tier = 'auto') {
    const mult = tier === 'tv' ? 0.35 : tier === 'low' ? 0.55 : tier === 'mid' ? 0.80 : 1.0;
    for (const s of instancedSets) {
      s.mesh.count = Math.max(24, Math.floor(s.maxCount * mult));
    }
  }

  function dispose() {
    for (const d of disposables) d.dispose();
  }

  return { group, setQuality, dispose };
}
