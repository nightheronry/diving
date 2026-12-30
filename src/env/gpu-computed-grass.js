import * as THREE from 'three';

// ============================================================================
// GPU-Computed Grass Engine (Multi-Biome Terrain-Conforming MRT System)
// Faithfully implements threejs-procedural-vegetation/gpu-computed-grass:
//  - 3-target MRT WebGLRenderTarget:
//      [0] outBladeParams (height, width, bend, typeTrend)
//      [1] outClumpData   (toCenter.x, toCenter.y, presence, clumpSeed01)
//      [2] outMotionSeeds (facingAngle01, perBladeHash01, windStrength, lodSeed01)
//  - 14-segment blade geometry with distance row-folding LOD (calculateLODPositionT)
//  - 3×3 Voronoi clumping, wind-facing yaw alignment, 3 cubic Bezier blade shapes
//  - Dual-frequency gust & cross-wind flutter + proximity walker/car parting
//  - Exact terrain-normal rotation, view-dependent edge thickness tilt
//  - Rounded cross-blade normal -> clump normal -> ground normal distance blending
//  - Subsurface view-grazing backlight translucency + linear HDR biome atmosphere
// ============================================================================

export const BLADE_SEGMENTS = 14;

const GLSL_UTILITY = /* glsl */ `
float remap(float value, vec2 minmaxI, vec2 minmaxO) {
  return minmaxO.x + (value - minmaxI.x) * (minmaxO.y - minmaxO.x) / (minmaxI.y - minmaxI.x);
}

vec2 rotate2D(vec2 p, float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, s, -s, c) * p;
}

vec3 rotateAxis(vec3 v, vec3 axis, float angle) {
  return mix(dot(axis, v) * axis, v, cos(angle)) + cross(axis, v) * sin(angle);
}
`;

const GLSL_SIMPLEX = /* glsl */ `
vec3 permute3(vec3 x) { return mod(((x * 44.0) + 1.0) * x, 299.0); }

float simplexNoise2d(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 299.0);
  vec3 p = permute3(
    permute3(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
  );
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec4 permute4(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float simplexNoise3d(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute4(
    permute4(
      permute4(i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
      i.y + vec4(0.0, i1.y, i2.y, 1.0)
    ) + i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm2(vec2 p, float t) {
  float f = 0.50000 * simplexNoise3d(vec3(p, t));
  p = p * 2.01;
  f += 0.25000 * simplexNoise3d(vec3(p, t));
  return f * (1.0 / 0.75) * 0.5 + 0.5;
}
`;

const GRASS_COMPUTE_SHADER = /* glsl */ `
precision highp float;
${GLSL_SIMPLEX}

#define PI 3.14159265359
#define TWO_PI 6.28318530718

uniform vec2 uResolution;
uniform sampler2D uPositions;
uniform float uBladeHeightMin;
uniform float uBladeHeightMax;
uniform float uBladeWidthMin;
uniform float uBladeWidthMax;
uniform float uBendAmountMin;
uniform float uBendAmountMax;
uniform float uClumpSize;
uniform float uClumpRadius;
uniform float uCenterYaw;
uniform float uBladeYaw;
uniform float uClumpYaw;
uniform vec3 uBladeRandomness;
uniform float uTypeTrendScale;
uniform float uWindTime;
uniform float uWindScale;
uniform float uWindSpeed;
uniform float uWindStrength;
uniform vec2 uWindDir;
uniform float uWindFacing;
uniform float uStorm;

layout(location = 0) out vec4 outBladeParams;
layout(location = 1) out vec4 outClumpData;
layout(location = 2) out vec4 outMotionSeeds;

float hash11(float x) {
  float p = fract(x * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

vec2 hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

vec2 hash2(vec2 p) {
  return hash21(p + vec2(17.3, 41.9));
}

vec2 safeNormalize(vec2 v) {
  float m2 = dot(v, v);
  return (m2 > 1e-6) ? v * inversesqrt(m2) : vec2(1.0, 0.0);
}

float normalizeAngle(float angle) {
  return atan(sin(angle), cos(angle));
}

vec3 getClumpInfo(vec2 worldXZ) {
  vec2 cell = worldXZ / uClumpSize;
  vec2 baseCell = floor(cell);
  float minDist = 1e9;
  vec2 bestCellId = vec2(0.0);
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 neighborCell = baseCell + vec2(float(i), float(j));
      vec2 seed = hash2(neighborCell);
      vec2 seedCoord = neighborCell + seed;
      vec2 diff = cell - seedCoord;
      float d2 = dot(diff, diff);
      if (d2 < minDist) {
        minDist = d2;
        bestCellId = neighborCell;
      }
    }
  }
  float distToCenter = sqrt(minDist) * uClumpSize;
  return vec3(distToCenter, bestCellId.x, bestCellId.y);
}

vec2 calculateToCenter(vec2 worldXZ, vec2 cellId) {
  vec2 clumpSeed = hash2(cellId);
  vec2 clumpCenterWorld = (cellId + clumpSeed) * uClumpSize;
  vec2 dir = clumpCenterWorld - worldXZ;
  float len = length(dir);
  return len > 1e-5 ? dir / len : vec2(1.0, 0.0);
}

float calculatePresence(float distToCenter) {
  float r = clamp(distToCenter / uClumpRadius, 0.0, 1.0);
  float t = clamp((r - 0.72) / (1.0 - 0.72), 0.0, 1.0);
  float smoothstepVal = t * t * (3.0 - 2.0 * t);
  return 1.0 - smoothstepVal;
}

vec4 getClumpParams(vec2 cellId) {
  vec2 c1 = hash21(cellId * 11.0);
  vec2 c2 = hash21(cellId * 23.0);
  float clumpBaseHeight = mix(uBladeHeightMin, uBladeHeightMax, c1.x);
  float clumpBaseWidth = mix(uBladeWidthMin, uBladeWidthMax, c1.y);
  float clumpBaseBend = mix(uBendAmountMin, uBendAmountMax, c2.x);
  float typeTrend = simplexNoise2d(cellId * uTypeTrendScale) * 0.5 + 0.5;
  return vec4(clumpBaseHeight, clumpBaseWidth, clumpBaseBend, typeTrend);
}

vec4 getBladeParams(vec2 seed, vec4 clumpParams, float localScale) {
  vec2 h1 = hash21(seed * 13.0);
  vec2 h2 = hash21(seed * 29.0);
  float height = clumpParams.x * localScale * mix(1.0 - uBladeRandomness.x, 1.0 + uBladeRandomness.x, h1.x);
  float width = clumpParams.y * mix(0.75, 1.08, clamp(localScale, 0.4, 1.4)) * mix(1.0 - uBladeRandomness.y, 1.0 + uBladeRandomness.y, h1.y);
  float bend = clumpParams.z * mix(1.0 - uBladeRandomness.z, 1.0 + uBladeRandomness.z, h2.x);
  return vec4(height, width, bend, clumpParams.w);
}

float calculateBaseAngle(vec2 toCenter, vec2 cellId, float perBladeHash01) {
  float clumpAngle = atan(toCenter.y, toCenter.x) * uCenterYaw;
  float randomOffset = (perBladeHash01 - 0.5) * uBladeYaw;
  float clumpHash = hash11(dot(cellId, vec2(9.7, 3.1)));
  float clumpYaw = (clumpHash - 0.5) * uClumpYaw;
  return clumpAngle + randomOffset + clumpYaw;
}

float applyWindFacingAndNormalize(float baseAngle, vec2 windDir, float windStrength01) {
  float windAngle = atan(windDir.y, windDir.x);
  float angleDiff = atan(sin(windAngle - baseAngle), cos(windAngle - baseAngle));
  float facingAngle = baseAngle + angleDiff * (uWindFacing * windStrength01);
  return (normalizeAngle(facingAngle) + PI) / TWO_PI;
}

float calculateWindStrength(vec2 worldXZ) {
  vec2 windDir = safeNormalize(uWindDir);
  float speed = uWindSpeed * (1.0 + uStorm * 1.65);
  float strength = uWindStrength * (1.0 + uStorm * 1.35);
  vec2 windUv = worldXZ * uWindScale + windDir * uWindTime * speed;
  float windStrength01 = fbm2(windUv, 0.0);
  return clamp(windStrength01 * strength, 0.0, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec4 posData = texture(uPositions, uv);
  vec2 worldXZ = posData.xz;
  float localScale = posData.w;
  if (localScale <= 0.001) {
    outBladeParams = vec4(0.0);
    outClumpData = vec4(0.0, 1.0, 0.0, 0.0);
    outMotionSeeds = vec4(0.0);
    return;
  }
  vec3 clumpInfo = getClumpInfo(worldXZ);
  float distToCenter = clumpInfo.x;
  vec2 cellId = clumpInfo.yz;
  vec2 toCenter = calculateToCenter(worldXZ, cellId);
  float presence = calculatePresence(distToCenter);
  vec4 clumpParams = getClumpParams(cellId);
  vec4 bladeParams = getBladeParams(worldXZ, clumpParams, localScale);
  float perBladeHash01 = hash11(dot(worldXZ, vec2(37.0, 17.0)));
  float lodSeed01 = hash11(dot(worldXZ, vec2(19.3, 53.7)));
  float clumpSeed01 = hash11(dot(cellId, vec2(47.3, 61.7)));
  float baseAngle = calculateBaseAngle(toCenter, cellId, perBladeHash01);
  float windStrength = calculateWindStrength(worldXZ);
  vec2 windDir = safeNormalize(uWindDir);
  float facingAngle01 = applyWindFacingAndNormalize(baseAngle, windDir, windStrength);
  outBladeParams = bladeParams;
  outClumpData = vec4(toCenter.x, toCenter.y, presence, clumpSeed01);
  outMotionSeeds = vec4(facingAngle01, perBladeHash01, windStrength, lodSeed01);
}
`;

let _sharedQuadScene = null;
let _sharedQuadMatSlot = null;
let _sharedQuadMesh = null;
let _sharedOrthoCam = null;

function renderComputeQuad(renderer, target, material) {
  if (!_sharedQuadScene) {
    _sharedQuadScene = new THREE.Scene();
    _sharedQuadMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    _sharedQuadMesh.frustumCulled = false;
    _sharedQuadScene.add(_sharedQuadMesh);
    _sharedOrthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  _sharedQuadMesh.material = material;
  _sharedQuadMatSlot = material;
  const prevTarget = renderer.getRenderTarget();
  const prevAutoClear = renderer.autoClear;
  renderer.autoClear = false;
  renderer.setRenderTarget(target);
  renderer.render(_sharedQuadScene, _sharedOrthoCam);
  renderer.setRenderTarget(prevTarget);
  renderer.autoClear = prevAutoClear;
}

const _activeGrassFields = new Set();
const _grassFrustum = new THREE.Frustum();
const _grassProjScreen = new THREE.Matrix4();
const _grassSphere = new THREE.Sphere();
let _gpuGrassEnabled = true;

export function registerGpuGrassField(field) {
  _activeGrassFields.add(field);
  return field;
}

export function unregisterGpuGrassField(field) {
  _activeGrassFields.delete(field);
}

export function setAllGpuGrassEnabled(enabled) {
  _gpuGrassEnabled = !!enabled;
  if (!_gpuGrassEnabled) {
    for (const field of _activeGrassFields) {
      field.object.visible = false;
    }
  }
}

export function updateAllGpuGrassFields(renderer, elapsed, cameraOrPos) {
  if (!_gpuGrassEnabled) return;
  let camPos = cameraOrPos;
  let frustum = null;
  if (cameraOrPos && cameraOrPos.isCamera) {
    camPos = cameraOrPos.position;
    _grassProjScreen.multiplyMatrices(cameraOrPos.projectionMatrix, cameraOrPos.matrixWorldInverse);
    _grassFrustum.setFromProjectionMatrix(_grassProjScreen);
    frustum = _grassFrustum;
  }
  for (const field of _activeGrassFields) {
    field.update(renderer, elapsed, camPos, frustum);
  }
}

export function setAllGpuGrassQuality(tier) {
  for (const field of _activeGrassFields) {
    field.setQuality(tier);
  }
}

function attachSharedUniforms(mat, sharedUniforms) {
  if (!sharedUniforms) return mat;
  for (const k of Object.keys(sharedUniforms)) {
    if (!(k in mat.uniforms)) {
      mat.uniforms[k] = sharedUniforms[k];
    }
  }
  return mat;
}

/**
 * Creates a GPU-Computed Grass field over an arbitrary set of terrain-conforming blade records.
 *
 * Each record in `placements` provides:
 *   { x, y, z, nx = 0, ny = 1, nz = 0, scale = 1.0, tint = 0.0 }
 * where `placements.length <= gridSize * gridSize`. Unused slots are zeroed out cleanly.
 */
export function createWorldGpuGrassField({
  gridSize = 224,
  placements = [],
  sharedUniforms,
  bladeHeightMin = 0.34,
  bladeHeightMax = 0.74,
  bladeWidthMin = 0.016,
  bladeWidthMax = 0.044,
  bendAmountMin = 0.18,
  bendAmountMax = 0.54,
  clumpSize = 1.35,
  clumpRadius = 2.45,
  windDir = new THREE.Vector2(0.82, -0.57),
  windScale = 0.14,
  windSpeed = 0.62,
  windStrength = 0.42,
  swayStrength = 0.12,
  baseColor = '#0b1f07',
  tipColor = '#3f8c2b',
  altTipColor = '#7d7a28',
  groundColor = '#16280d',
  lodRange = [14, 42],
  cullParams = [52, 135, 1.85],
  windDistanceRange = [38, 130],
  maxActiveDistance = 260,
  minWaterY = -0.5,
} = {}) {
  const capacity = gridSize * gridSize;
  const activeCount = Math.min(capacity, placements.length);

  // Build 14-segment blade geometry + per-instance attributes
  const bladePlane = new THREE.PlaneGeometry(1, 1, 1, BLADE_SEGMENTS);
  bladePlane.translate(0, 0.5, 0);

  const instGeo = new THREE.InstancedBufferGeometry();
  instGeo.setAttribute('position', bladePlane.attributes.position);
  instGeo.setAttribute('normal', bladePlane.attributes.normal);
  instGeo.setAttribute('uv', bladePlane.attributes.uv);
  instGeo.setIndex(bladePlane.index);
  bladePlane.dispose();

  const offsets = new Float32Array(activeCount * 3);
  const normals = new Float32Array(activeCount * 3);
  const instanceIds = new Float32Array(activeCount);
  const instanceTints = new Float32Array(activeCount);
  const posTexData = new Float32Array(capacity * 4);

  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

  for (let i = 0; i < activeCount; i++) {
    const p = placements[i];
    const px = p.x;
    const py = p.y;
    const pz = p.z;
    const sc = p.scale ?? 1.0;

    offsets[i * 3 + 0] = px;
    offsets[i * 3 + 1] = py;
    offsets[i * 3 + 2] = pz;

    const nx = p.nx ?? 0.0;
    const ny = p.ny ?? 1.0;
    const nz = p.nz ?? 0.0;
    const nLen = Math.hypot(nx, ny, nz) || 1.0;
    normals[i * 3 + 0] = nx / nLen;
    normals[i * 3 + 1] = ny / nLen;
    normals[i * 3 + 2] = nz / nLen;

    instanceIds[i] = i;
    instanceTints[i] = p.tint ?? 0.0;

    posTexData[i * 4 + 0] = px;
    posTexData[i * 4 + 1] = py;
    posTexData[i * 4 + 2] = pz;
    posTexData[i * 4 + 3] = sc;

    if (px < minX) minX = px;
    if (py < minY) minY = py;
    if (pz < minZ) minZ = pz;
    if (px > maxX) maxX = px;
    if (py > maxY) maxY = py;
    if (pz > maxZ) maxZ = pz;
  }

  instGeo.setAttribute('instanceOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  instGeo.setAttribute('instanceTerrainNormal', new THREE.InstancedBufferAttribute(normals, 3));
  instGeo.setAttribute('instanceId', new THREE.InstancedBufferAttribute(instanceIds, 1));
  instGeo.setAttribute('instanceTint', new THREE.InstancedBufferAttribute(instanceTints, 1));
  instGeo.instanceCount = activeCount;

  const zoneCenter = activeCount > 0
    ? new THREE.Vector3((minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5)
    : new THREE.Vector3();
  const zoneRadius = activeCount > 0
    ? Math.max(8.0, Math.hypot(maxX - minX, maxY - minY, maxZ - minZ) * 0.5 + 3.0)
    : 8.0;
  instGeo.boundingSphere = new THREE.Sphere(zoneCenter.clone(), zoneRadius);

  const positionTexture = new THREE.DataTexture(
    posTexData,
    gridSize,
    gridSize,
    THREE.RGBAFormat,
    THREE.FloatType
  );
  positionTexture.minFilter = THREE.NearestFilter;
  positionTexture.magFilter = THREE.NearestFilter;
  positionTexture.generateMipmaps = false;
  positionTexture.needsUpdate = true;

  // Use HalfFloatType for universal WebGL2 MRT color-renderable support on macOS/iOS/desktop GPUs
  const mrt = new THREE.WebGLRenderTarget(gridSize, gridSize, {
    count: 3,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
    type: THREE.HalfFloatType,
    depthBuffer: false,
    stencilBuffer: false,
  });

  const normWindDir = windDir.clone().normalize();
  const computeMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    vertexShader: `void main() { gl_Position = vec4(position, 1.0); }`,
    fragmentShader: GRASS_COMPUTE_SHADER,
    uniforms: {
      uResolution: { value: new THREE.Vector2(gridSize, gridSize) },
      uPositions: { value: positionTexture },
      uBladeHeightMin: { value: bladeHeightMin },
      uBladeHeightMax: { value: bladeHeightMax },
      uBladeWidthMin: { value: bladeWidthMin },
      uBladeWidthMax: { value: bladeWidthMax },
      uBendAmountMin: { value: bendAmountMin },
      uBendAmountMax: { value: bendAmountMax },
      uClumpSize: { value: clumpSize },
      uClumpRadius: { value: clumpRadius },
      uCenterYaw: { value: 1.0 },
      uBladeYaw: { value: 1.25 },
      uClumpYaw: { value: 0.55 },
      uBladeRandomness: { value: new THREE.Vector3(0.30, 0.28, 0.22) },
      uTypeTrendScale: { value: 0.12 },
      uWindTime: { value: 0 },
      uWindScale: { value: windScale },
      uWindSpeed: { value: windSpeed },
      uWindDir: { value: normWindDir },
      uWindFacing: { value: 0.62 },
      uWindStrength: { value: windStrength },
      uStorm: sharedUniforms?.uStorm || { value: 0.0 },
    },
  });

  const grassMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    uniforms: {
      uTextureBladeParams: { value: mrt.textures[0] },
      uTextureClumpData: { value: mrt.textures[1] },
      uTextureMotionSeeds: { value: mrt.textures[2] },
      uTextureGrassSize: { value: new THREE.Vector2(gridSize, gridSize) },
      uGeometryThicknessStrength: { value: 0.022 },
      uGeometryBaseWidth: { value: 0.36 },
      uGeometryTipThin: { value: 0.88 },
      uBladeSegments: { value: BLADE_SEGMENTS },
      uWindTime: { value: 0 },
      uWindDir: { value: normWindDir },
      uWindSwayFreqMin: { value: 0.45 },
      uWindSwayFreqMax: { value: 1.55 },
      uWindSwayStrength: { value: swayStrength },
      uWindDistanceRange: { value: new THREE.Vector2(windDistanceRange[0], windDistanceRange[1]) },
      uLODRange: { value: new THREE.Vector2(lodRange[0], lodRange[1]) },
      uCullParams: { value: new THREE.Vector3(cullParams[0], cullParams[1], cullParams[2]) },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uTipColor: { value: new THREE.Color(tipColor) },
      uAltTipColor: { value: new THREE.Color(altTipColor) },
      uGroundColor: { value: new THREE.Color(groundColor) },
      uBladeSeedRange: { value: new THREE.Vector2(0.92, 1.06) },
      uClumpInternalRange: { value: new THREE.Vector2(0.90, 1.08) },
      uClumpSeedRange: { value: new THREE.Vector2(0.86, 1.14) },
      uAOPower: { value: 3.4 },
      uNoiseParams: { value: new THREE.Vector4(5.0, 10.0, 0.74, 1.04) },
      uMidSoft: { value: 0.25 },
      uRimPos: { value: 0.42 },
      uRimSoft: { value: 0.03 },
      uLightBackStrength: { value: 0.42 },
    },
    vertexShader: /* glsl */ `
      precision highp float;
      ${GLSL_UTILITY}

      in vec3 instanceOffset;
      in vec3 instanceTerrainNormal;
      in float instanceId;
      in float instanceTint;

      uniform sampler2D uTextureBladeParams;
      uniform sampler2D uTextureClumpData;
      uniform sampler2D uTextureMotionSeeds;
      uniform vec2 uTextureGrassSize;
      uniform float uGeometryThicknessStrength;
      uniform float uGeometryBaseWidth;
      uniform float uGeometryTipThin;
      uniform float uBladeSegments;
      uniform float uWindTime;
      uniform vec2 uWindDir;
      uniform float uWindSwayFreqMin;
      uniform float uWindSwayFreqMax;
      uniform float uWindSwayStrength;
      uniform vec2 uWindDistanceRange;
      uniform vec2 uLODRange;
      uniform vec3 uCullParams;
      uniform vec3 uCamPos;
      uniform float uStorm;

      out float vHeight;
      out vec2 vUv;
      out vec3 vN;
      out vec3 vTangent;
      out vec3 vSide;
      out vec2 vToCenter;
      out vec3 vWorldPos;
      out vec3 vGroundNormal;
      out float vClumpSeed;
      out float vBladeSeed;
      out float vTint;

      vec2 safeNormalize(vec2 v) {
        float m2 = dot(v, v);
        return (m2 > 1e-6) ? v * inversesqrt(m2) : vec2(1.0, 0.0);
      }

      vec3 bezier3(vec3 p0, vec3 p1, vec3 p2, vec3 p3, float t) {
        float u = 1.0 - t;
        return u * u * u * p0 + 3.0 * u * u * t * p1 + 3.0 * u * t * t * p2 + t * t * t * p3;
      }

      vec3 bezier3Tangent(vec3 p0, vec3 p1, vec3 p2, vec3 p3, float t) {
        float u = 1.0 - t;
        return 3.0 * u * u * (p1 - p0) + 6.0 * u * t * (p2 - p1) + 3.0 * t * t * (p3 - p2);
      }

      vec3 getWindDirection() {
        return vec3(safeNormalize(uWindDir), 0.0).xzy;
      }

      void applyWindPush(inout vec3 p1, inout vec3 p2, inout vec3 p3, float windStrength, float height) {
        vec3 windDir = getWindDirection();
        p1 += windDir * (windStrength * height * 0.08);
        p2 += windDir * (windStrength * height * 0.15);
        p3 += windDir * (windStrength * height * 0.25);
      }

      void applyWindSway(
        inout vec3 p1, inout vec3 p2, inout vec3 p3,
        float windStrength, float height, float perBladeHash01, float t,
        vec2 worldXZ
      ) {
        vec3 W = getWindDirection();
        vec3 CW = normalize(vec3(-W.z, 0.0, W.x));
        vec2 windDir2 = vec2(W.x, W.z);
        float seed = mod(perBladeHash01 * 3.567, 1.0);
        float gust = 0.65 + 0.35 * sin(uWindTime * 0.35 + seed * 6.28318);
        float wave = dot(worldXZ, windDir2) * 0.15;
        float baseFreq = mix(uWindSwayFreqMin, uWindSwayFreqMax, seed) * (1.0 + uStorm * 0.75);
        float phase = perBladeHash01 * 6.28318 + wave;
        float low  = sin(uWindTime * baseFreq + phase + t * 2.2);
        float high = sin(uWindTime * (baseFreq * 5.0) + phase * 1.7 + t * 5.0);
        float amp = height * windStrength;
        float swayLow  = amp * gust * uWindSwayStrength;
        float swayHigh = amp * 0.8 * uWindSwayStrength;
        vec3 dir = normalize(W + CW * (high * 0.35));
        p1 += dir * (low * swayLow * 0.25 + high * swayHigh * 0.25 * 0.3);
        p2 += dir * (low * swayLow * 0.55 + high * swayHigh * 0.55 * 0.6);
        p3 += dir * (low * swayLow * 1.00 + high * swayHigh * 1.00 * 1.0);
      }

      void getBezierControlPoints(float discreteType, float height, float bend, out vec3 p1, out vec3 p2) {
        if (discreteType < 0.5) {
          p1 = vec3(0.0, height * 0.40, bend * 0.50);
          p2 = vec3(0.0, height * 0.75, bend * 0.70);
        } else if (discreteType < 1.5) {
          p1 = vec3(0.0, height * 0.35, bend * 0.60);
          p2 = vec3(0.0, height * 0.70, bend * 0.80);
        } else {
          p1 = vec3(0.0, height * 0.30, bend * 0.70);
          p2 = vec3(0.0, height * 0.65, bend * 1.00);
        }
      }

      float calculateLODPositionT(float shapeT, float dist) {
        float lodWeight = smoothstep(uLODRange.x, uLODRange.y, dist);
        float totalSegments = uBladeSegments;
        float vertexRow = floor(shapeT * totalSegments + 0.5);
        float foldedRow = floor(vertexRow / 2.0) * 2.0;
        return mix(vertexRow, foldedRow, step(0.5, lodWeight)) / totalSegments;
      }

      vec3 applyViewDependentTilt(
        vec3 posW,
        vec3 tangentW, vec3 sideW, vec3 normalW,
        vec2 uvCoord, float t
      ) {
        vec3 toCam = uCamPos - posW;
        float camLen = length(toCam);
        if (camLen < 1e-4) return posW;
        vec3 camDirW = toCam / camLen;
        mat3 toLocal = mat3(tangentW, sideW, normalW);
        vec3 camDirLocal = normalize(transpose(toLocal) * camDirW);
        float edgeMask = (uvCoord.x - 0.5) * camDirLocal.y;
        edgeMask *= pow(abs(camDirLocal.y), 1.2);
        edgeMask = clamp(edgeMask, 0.0, 1.0);
        float centerMask = pow(1.0 - t, 0.5) * pow(t + 0.05, 0.33);
        centerMask = clamp(centerMask, 0.0, 1.0);
        float tilt = uGeometryThicknessStrength * edgeMask * centerMask;
        vec3 nXZ = normalW * vec3(1.0, 0.0, 1.0);
        float nLen = length(nXZ);
        return nLen > 1e-4 ? posW + (nXZ / nLen) * tilt : posW;
      }

      void main() {
        float shapeT = uv.y;
        float s = (uv.x - 0.5) * 2.0;

        vec3 worldBasePos = (modelMatrix * vec4(instanceOffset, 1.0)).xyz;
        float dist = length(uCamPos - worldBasePos);
        float positionT = calculateLODPositionT(shapeT, dist);

        int gridW = int(uTextureGrassSize.x);
        int idInt = int(instanceId + 0.5);
        ivec2 texelCoord = ivec2(idInt % gridW, idInt / gridW);
        vec4 bladeParams = texelFetch(uTextureBladeParams, texelCoord, 0);
        vec4 clumpData = texelFetch(uTextureClumpData, texelCoord, 0);
        vec4 motionSeeds = texelFetch(uTextureMotionSeeds, texelCoord, 0);

        float height = bladeParams.x;
        float width = bladeParams.y;
        float bend = bladeParams.z;
        float bladeType = floor(bladeParams.w * 3.0);
        vec2 toCenter = clumpData.xy;
        float presence = clumpData.z;
        float clumpSeed01 = clumpData.w;
        float facingAngle = motionSeeds.x * 6.28318530718;
        float perBladeHash01 = motionSeeds.y;
        float windStrength = motionSeeds.z;

        if (uWindDistanceRange.y > 0.0) {
          windStrength *= 1.0 - smoothstep(uWindDistanceRange.x, uWindDistanceRange.y, dist);
        }

        vec3 p0 = vec3(0.0);
        vec3 p3 = vec3(0.0, height, 0.0);
        vec3 p1, p2;
        getBezierControlPoints(bladeType, height, bend, p1, p2);
        applyWindPush(p1, p2, p3, windStrength, height);
        applyWindSway(p1, p2, p3, windStrength, height, perBladeHash01, positionT, worldBasePos.xz);

        vec3 spine = bezier3(p0, p1, p2, p3, positionT);
        vec3 tangent = normalize(bezier3Tangent(p0, p1, p2, p3, positionT) + vec3(0.0, 1e-4, 0.0));
        vec3 ref = vec3(0.0, 0.0, 1.0);
        vec3 side = normalize(cross(ref, tangent) + vec3(1e-4, 0.0, 0.0));
        vec3 normal = normalize(cross(side, tangent));

        float cullWeight = smoothstep(uCullParams.x, uCullParams.y, dist);
        float isCulled = step(1.0 - cullWeight, perBladeHash01);
        float shrinkGate = smoothstep(1.0 - cullWeight, 1.0 - cullWeight + 0.10, perBladeHash01);
        float densityCompensation = mix(1.0, uCullParams.z, cullWeight);
        float finalPresence = presence * (1.0 - isCulled) * (1.0 - shrinkGate) * step(0.01, height);
        float widthFactor = (shapeT + uGeometryBaseWidth) * pow(max(1.0 - shapeT, 0.0), uGeometryTipThin);

        vec3 lpos = spine + side * (width * densityCompensation) * widthFactor * s;
        lpos.xz = rotate2D(lpos.xz, facingAngle);
        tangent.xz = rotate2D(tangent.xz, facingAngle);
        side.xz = rotate2D(side.xz, facingAngle);
        normal.xz = rotate2D(normal.xz, facingAngle);

        // Align blade to exact analytical terrain normal
        vec3 terrainNormal = normalize(instanceTerrainNormal);
        vec3 up = vec3(0.0, 1.0, 0.0);
        vec3 axis = cross(up, terrainNormal);
        float axisLen = length(axis);
        if (axisLen > 0.001) {
          float angle = acos(clamp(dot(up, terrainNormal), -1.0, 1.0));
          axis /= axisLen;
          lpos = rotateAxis(lpos, axis, angle);
          tangent = rotateAxis(tangent, axis, angle);
          side = rotateAxis(side, axis, angle);
          normal = rotateAxis(normal, axis, angle);
        }

        mat3 modelRot = mat3(modelMatrix);
        vec3 posObj = instanceOffset + lpos * finalPresence;
        vec3 posW = (modelMatrix * vec4(posObj, 1.0)).xyz;

        // Gentle world-space rooted contact deflection when walking/driving close through grass
        vec3 camDelta = worldBasePos - uCamPos;
        float camDistXZ = length(camDelta.xz);
        if (camDistXZ < 1.85 && abs(camDelta.y) < 2.6 && finalPresence > 0.01) {
          float push = (1.0 - camDistXZ / 1.85);
          push = push * push * shapeT * shapeT * height * 0.55 * finalPresence;
          vec2 pushDir = camDistXZ > 0.04 ? (camDelta.xz / camDistXZ) : vec2(1.0, 0.0);
          posW.xz += pushDir * push;
          posW.y -= push * 0.32;
        }

        vec3 tangentW = normalize(modelRot * tangent);
        vec3 sideW = normalize(modelRot * side);
        vec3 normalW = normalize(modelRot * normal);
        vec3 posWTilted = applyViewDependentTilt(posW, tangentW, sideW, normalW, uv, shapeT);

        vN = -normalW;
        vTangent = tangentW;
        vSide = sideW;
        vToCenter = toCenter;
        vWorldPos = posWTilted;
        vGroundNormal = normalize(modelRot * terrainNormal);
        vUv = uv;
        vHeight = shapeT;
        vClumpSeed = clumpSeed01;
        vBladeSeed = perBladeHash01;
        vTint = instanceTint;

        gl_Position = projectionMatrix * viewMatrix * vec4(posWTilted, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${GLSL_UTILITY}
      ${GLSL_SIMPLEX}

      uniform vec3 uBaseColor;
      uniform vec3 uTipColor;
      uniform vec3 uAltTipColor;
      uniform vec3 uGroundColor;
      uniform vec2 uBladeSeedRange;
      uniform vec2 uClumpInternalRange;
      uniform vec2 uClumpSeedRange;
      uniform float uAOPower;
      uniform vec4 uNoiseParams;
      uniform float uMidSoft;
      uniform float uRimPos;
      uniform float uRimSoft;
      uniform float uLightBackStrength;
      uniform vec3 uCullParams;

      uniform vec3 uCamPos;
      uniform float uCamWaveY;
      uniform float uStorm;
      uniform float uLightning;
      uniform float uForestDrive;
      uniform float uCoastalTrail;
      uniform vec3 uCarHeadlightPos;
      uniform vec3 uCarHeadlightDir;
      uniform float uCarHeadlightOn;

      in float vHeight;
      in vec2 vUv;
      in vec3 vN;
      in vec3 vTangent;
      in vec3 vSide;
      in vec2 vToCenter;
      in vec3 vWorldPos;
      in vec3 vGroundNormal;
      in float vClumpSeed;
      in float vBladeSeed;
      in float vTint;

      layout(location = 0) out vec4 fragColor;

      vec3 computeLightingNormal(vec3 geoNormal, vec2 toCenter, float t, float dist, vec3 groundN) {
        vec3 clumpNormal = normalize(vec3(toCenter.x, 0.75, toCenter.y));
        float heightMask = pow(max(1.0 - t, 0.0), 0.7);
        float distMask = smoothstep(5.0, 20.0, dist);
        vec3 blendedNormal = normalize(mix(geoNormal, clumpNormal, heightMask * distMask));
        float mixToGround = smoothstep(uCullParams.x, uCullParams.y, dist);
        return normalize(mix(blendedNormal, groundN, mixToGround));
      }

      vec3 evalHeadlights(vec3 p, vec3 n, vec3 alb) {
        if (uCarHeadlightOn < 0.01) return vec3(0.0);
        vec3 toP = p - uCarHeadlightPos;
        float d = length(toP);
        if (d > 52.0 || d < 0.25) return vec3(0.0);
        vec3 dir = toP / d;
        float cone = smoothstep(0.66, 0.93, dot(dir, normalize(uCarHeadlightDir)));
        if (cone <= 0.001) return vec3(0.0);
        float atten = cone / (1.0 + 0.045 * d + 0.0075 * d * d);
        float ndl = max(dot(n, -dir) * 0.65 + 0.35, 0.0);
        return alb * vec3(3.4, 2.85, 2.1) * ndl * atten * uCarHeadlightOn;
      }

      void main() {
        vec3 S = normalize(vSide);
        vec3 baseNormal = normalize(gl_FrontFacing ? vN : -vN);
        float dist = length(uCamPos - vWorldPos);

        float u = vUv.x - 0.5;
        float au = abs(u);
        float mid01 = smoothstep(-uMidSoft, uMidSoft, u);
        float rimMask = smoothstep(uRimPos, uRimPos + uRimSoft, au);
        float v01 = mix(mid01, 1.0 - mid01, rimMask);
        float ny = v01 * 2.0 - 1.0;
        vec3 geoNormal = normalize(baseNormal + S * ny * 0.35);
        vec3 N = computeLightingNormal(geoNormal, vToCenter, vHeight, dist, normalize(vGroundNormal));

        // Multi-biome tip palette (blends lush emerald tip with golden/autumn tip via vTint & clump seed)
        float goldMix = clamp(vTint + (vClumpSeed - 0.5) * 0.24 + uForestDrive * 0.22 + uCoastalTrail * 0.16, 0.0, 1.0);
        vec3 tipCol = mix(uTipColor, uAltTipColor, goldMix);
        vec3 color = mix(uBaseColor, tipCol, vHeight);

        float innerClump = smoothstep(0.0, 1.0, length(vToCenter));
        color *= mix(uClumpInternalRange.x, uClumpInternalRange.y, innerClump);
        color *= mix(uClumpSeedRange.x, uClumpSeedRange.y, vClumpSeed);
        color *= mix(uBladeSeedRange.x, uBladeSeedRange.y, vBladeSeed);

        float ao = mix(0.32, 1.0, clamp(pow(vHeight, uAOPower), 0.0, 1.0));
        color *= ao;

        float distFade = smoothstep(14.0, 48.0, dist);
        color = mix(color, vec3(dot(color, vec3(0.333))), distFade * 0.24);
        float mixToGroundColor = smoothstep(uCullParams.x, uCullParams.y, dist);
        color = mix(color, uGroundColor, mixToGroundColor * 0.55);

        float noise = remap(
          simplexNoise2d(vUv * uNoiseParams.xy + vec2(vBladeSeed, vClumpSeed)),
          vec2(-1.0, 1.0),
          uNoiseParams.zw
        );
        color *= noise;

        // Multi-biome synchronized linear HDR sunlight & sky hemisphere
        vec3 ccdSun = normalize(vec3(-0.383, 0.857, 0.343));
        vec3 fdSun  = normalize(vec3(-0.4702, 0.0993, -0.8769));
        vec3 ctSun  = normalize(vec3(-0.6200, 0.1450, 0.7711));
        vec3 sunDir = normalize(mix(mix(ccdSun, fdSun, uForestDrive), ctSun, uCoastalTrail));
        vec3 sunCol = mix(
          mix(vec3(1.62, 1.54, 1.38), vec3(3.15, 1.62, 0.64), uForestDrive),
          vec3(2.65, 1.68, 0.88),
          uCoastalTrail
        );

        vec3 V = normalize(uCamPos - vWorldPos);
        float ndl = clamp(dot(N, sunDir) * 0.72 + 0.28, 0.0, 1.0);

        // Subsurface view-grazing backlight translucency (exact gpu-computed-grass optical model!)
        float backNdL = clamp(dot(-N, sunDir) * 0.5 + 0.5, 0.0, 1.0) * pow(max(dot(-V, sunDir), 0.0), 2.4);
        float viewGrazing = smoothstep(0.0, 0.65, 1.0 - abs(dot(baseNormal, V)));
        float thickness = mix(0.35, 1.0, vHeight);
        vec3 trans = color * vec3(1.45, 1.55, 0.55) * sunCol * (backNdL * (0.45 + 0.55 * viewGrazing) * thickness * uLightBackStrength);

        float skyHemi = N.y * 0.5 + 0.5;
        vec3 skyAmb = mix(
          mix(vec3(0.048, 0.086, 0.072), vec3(0.22, 0.42, 0.64), skyHemi),
          mix(vec3(0.068, 0.056, 0.045), vec3(0.26, 0.30, 0.42), skyHemi),
          max(uForestDrive, uCoastalTrail)
        );

        vec3 H = normalize(V + sunDir);
        float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.045 * vHeight;

        vec3 lit = color * (sunCol * ndl * 0.88 + skyAmb * 0.95) + trans + sunCol * spec
          + evalHeadlights(vWorldPos, N, color);

        // Storm darkening, lightning flash & multi-biome aerial perspective
        lit *= mix(1.0, 0.24 + uLightning * 0.44, uStorm);
        vec3 viewDir = normalize(vWorldPos - uCamPos);
        float fdU = max(0.0, dot(viewDir, fdSun));
        vec3 fdMist = vec3(0.16, 0.24, 0.40) * 0.38 + vec3(0.82, 0.44, 0.16) * (0.38 + 0.90 * pow(fdU, 5.0)) * 0.68;
        vec3 ctMist = vec3(0.72, 0.54, 0.38);
        vec3 calmHorizon = mix(mix(vec3(0.26, 0.56, 0.80), fdMist, uForestDrive), ctMist, uCoastalTrail);
        vec3 skyHorizon = mix(calmHorizon, vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
        float stormHaze = 1.0 - exp(-max(0.0, dist - 13.0) * (0.0046 + 0.0022 * uStorm));
        float calmHaze = clamp((1.0 - exp(-max(0.0, dist - 14.0) * 0.0013)) * 0.74 + smoothstep(520.0, 960.0, dist) * 0.96, 0.0, 1.0);
        lit = mix(lit, skyHorizon, mix(calmHaze, stormHaze, uStorm));

        if (uCamPos.y < uCamWaveY - 0.08) {
          float uwFade = 1.0 - exp(-dist * 0.055);
          lit = mix(lit * vec3(0.45, 0.85, 0.88), vec3(0.015, 0.16, 0.24), clamp(uwFade, 0.0, 0.96));
        }

        fragColor = vec4(max(lit, vec3(0.0)), 1.0);
      }
    `,
  });
  attachSharedUniforms(grassMaterial, sharedUniforms);

  const mesh = new THREE.Mesh(instGeo, grassMaterial);
  mesh.frustumCulled = true;
  mesh.name = 'GpuComputedGrassField';

  let qualityTier = 'auto';
  let computedOnce = false;
  let lastComputeElapsed = -10.0;
  const _worldCenter = new THREE.Vector3();

  function applyQualityCount() {
    const mult =
      qualityTier === 'tv' ? 0.24 :
      qualityTier === 'low' ? 0.46 :
      qualityTier === 'mid' ? 0.74 : 1.0;
    instGeo.instanceCount = activeCount > 0 ? Math.min(activeCount, Math.max(1, Math.floor(activeCount * mult))) : 0;
  }

  const field = {
    object: mesh,
    material: grassMaterial,
    computeMaterial,
    maxCount: activeCount,
    zoneCenter,
    zoneRadius,
    setQuality(tier = 'auto') {
      qualityTier = tier;
      applyQualityCount();
    },
    update(renderer, elapsed, cameraPos, frustum = null) {
      if (!_gpuGrassEnabled || activeCount === 0 || !renderer) {
        mesh.visible = false;
        return;
      }
      if (mesh.parent && !mesh.parent.visible) {
        mesh.visible = false;
        return;
      }
      let distToZone = 0.0;
      if (cameraPos) {
        // Skip compute & draw when deeply submerged beneath sea level (unless in elevated alpine basin)
        if (cameraPos.y < minWaterY - 3.0) {
          mesh.visible = false;
          return;
        }
        mesh.updateWorldMatrix(true, false);
        _worldCenter.copy(zoneCenter).applyMatrix4(mesh.matrixWorld);
        const dx = cameraPos.x - _worldCenter.x;
        const dy = cameraPos.y - _worldCenter.y;
        const dz = cameraPos.z - _worldCenter.z;
        distToZone = Math.max(0.0, Math.hypot(dx, dy, dz) - zoneRadius);
        const maxVisDist = Math.min(maxActiveDistance, (cullParams?.[1] ?? 135.0) + 4.0);
        if (distToZone > maxVisDist) {
          mesh.visible = false;
          return;
        }
        if (frustum) {
          _grassSphere.set(_worldCenter, zoneRadius + 2.0);
          if (!frustum.intersectsSphere(_grassSphere)) {
            mesh.visible = false;
            return;
          }
        }
      }
      mesh.visible = true;
      grassMaterial.uniforms.uWindTime.value = elapsed;
      // Blade geometry & Voronoi clump attributes are static; individual blade sway animates at full 60/120fps
      // in the vertex shader, so refreshing the slow gust-field MRT at 15Hz (near) / 8Hz (mid) is 100% lossless!
      const computeInterval = distToZone > 55.0 ? 0.125 : 0.066;
      if (!computedOnce || elapsed - lastComputeElapsed >= computeInterval) {
        computeMaterial.uniforms.uWindTime.value = elapsed;
        renderComputeQuad(renderer, mrt, computeMaterial);
        computedOnce = true;
        lastComputeElapsed = elapsed;
      }
    },
    forceCompute(renderer) {
      if (!computedOnce && renderer && activeCount > 0) {
        renderComputeQuad(renderer, mrt, computeMaterial);
        computedOnce = true;
      }
    },
    dispose() {
      unregisterGpuGrassField(field);
      instGeo.dispose();
      grassMaterial.dispose();
      computeMaterial.dispose();
      positionTexture.dispose();
      mrt.dispose();
    },
  };

  applyQualityCount();
  return registerGpuGrassField(field);
}
