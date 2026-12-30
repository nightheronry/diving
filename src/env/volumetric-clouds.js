import * as THREE from 'three';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';

// ============================================================================
// Weather-Volume Volumetric Clouds System
// Direct WebGL2 / GLSL3 implementation of threejs-volumetric-clouds /
// weather-volume-clouds (Takram / Bruneton precomputed atmosphere + 4-layer
// weather volume + 128^3 Perlin-Worley base shape + 32^3 Worley detail erosion
// + 2D curl turbulence + 128x128x64 STBN + Cascaded Beer Shadow Maps with
// Structured Volume Sampling + 4x4 Bayer quarter-res temporal upscale +
// live panoramic volumetric cloud hemisphere map for ocean reflections & Snell).
// ============================================================================

const CLOUD_SHAPE_SIZE = 128;
const CLOUD_SHAPE_DETAIL_SIZE = 32;
const STBN_W = 128;
const STBN_H = 128;
const STBN_D = 64;

const BOTTOM_RADIUS = 6360000.0;
const TOP_RADIUS = 6420000.0;
const METER_TO_KM = 0.001;

const TRANSMITTANCE_W = 256;
const TRANSMITTANCE_H = 64;
const SCATTERING_R = 32;
const SCATTERING_MU = 128;
const SCATTERING_MU_S = 32;
const SCATTERING_NU = 8;
const IRRADIANCE_W = 64;
const IRRADIANCE_H = 16;

// Bruneton AtmosphereParameters defaults (photometric relative luminance)
const SOLAR_IRRADIANCE = new THREE.Vector3(1.474, 1.8504, 1.91198);
const RAYLEIGH_SCATTERING = new THREE.Vector3(0.005802, 0.013558, 0.0331);
const MIE_SCATTERING = new THREE.Vector3(0.003996, 0.003996, 0.003996);
const MIE_PHASE_G = 0.8;
const SUN_ANGULAR_RADIUS = 0.004675;
const MU_S_MIN = Math.cos((120 * Math.PI) / 180);

const SKY_RAD_TO_LUM = new THREE.Vector3(114974.916437, 71305.954816, 65310.548555);
const SUN_RAD_TO_LUM = new THREE.Vector3(98242.786222, 69954.398112, 66475.012354);
const LUM_EFF = new THREE.Vector3(0.2126, 0.7152, 0.0722);
const BASE_LUM = LUM_EFF.dot(SKY_RAD_TO_LUM);
const SKY_RAD_TO_REL_LUM = SKY_RAD_TO_LUM.clone().divideScalar(BASE_LUM);
const SUN_RAD_TO_REL_LUM = SUN_RAD_TO_LUM.clone().divideScalar(BASE_LUM);

// 4x4 Bayer temporal upscale schedule (exact weather-volume-clouds order)
const BAYER_INDICES = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

const BAYER_OFFSETS = Array.from({ length: 16 }, (_, index) => {
  const offset = new THREE.Vector2();
  for (let i = 0; i < 16; ++i) {
    if (BAYER_INDICES[i] === index) {
      offset.set(((i % 4) + 0.5) / 4, (Math.floor(i / 4) + 0.5) / 4);
      break;
    }
  }
  return offset;
});

// Default 4-layer cloud model (R low cumulus, G mid cumulus, B high cirrus, A spare)
function createDefaultLayers() {
  return [
    {
      channel: 'r',
      altitude: 750,
      height: 650,
      densityScale: 0.2,
      shapeAmount: 1.0,
      shapeDetailAmount: 1.0,
      weatherExponent: 1.0,
      shapeAlteringBias: 0.35,
      coverageFilterWidth: 0.6,
      shadow: true,
      densityProfile: { expTerm: 0, exponent: 0, linearTerm: 0.75, constantTerm: 0.25 },
    },
    {
      channel: 'g',
      altitude: 1000,
      height: 1200,
      densityScale: 0.2,
      shapeAmount: 1.0,
      shapeDetailAmount: 1.0,
      weatherExponent: 1.0,
      shapeAlteringBias: 0.35,
      coverageFilterWidth: 0.6,
      shadow: true,
      densityProfile: { expTerm: 0, exponent: 0, linearTerm: 0.75, constantTerm: 0.25 },
    },
    {
      channel: 'b',
      altitude: 7500,
      height: 500,
      densityScale: 0.003,
      shapeAmount: 0.4,
      shapeDetailAmount: 0.0,
      weatherExponent: 1.0,
      shapeAlteringBias: 0.35,
      coverageFilterWidth: 0.5,
      shadow: false,
      densityProfile: { expTerm: 0, exponent: 0, linearTerm: 0.75, constantTerm: 0.25 },
    },
    {
      channel: 'a',
      altitude: 0,
      height: 0,
      densityScale: 0.2,
      shapeAmount: 1.0,
      shapeDetailAmount: 1.0,
      weatherExponent: 1.0,
      shapeAlteringBias: 0.35,
      coverageFilterWidth: 0.6,
      shadow: false,
      densityProfile: { expTerm: 0, exponent: 0, linearTerm: 0.75, constantTerm: 0.25 },
    },
  ];
}

// Scalable quality tiers mapped to diving's perfState.quality ('max','auto','mid','low','tv')
const QUALITY_TIERS = {
  max: {
    name: 'high',
    shapeDetail: true,
    turbulence: true,
    groundIrradiance: true,
    haze: true,
    multiScatteringOctaves: 8,
    maxIterationCount: 360,
    minStepSize: 50,
    maxStepSize: 1000,
    maxRayDistance: 200000,
    perspectiveStepScale: 1.012,
    minDensity: 1e-5,
    minExtinction: 1e-5,
    minTransmittance: 1e-2,
    maxIterationCountToSun: 2,
    maxIterationCountToGround: 2,
    minSecondaryStepSize: 100,
    secondaryStepScale: 2.0,
    shadowCascadeCount: 3,
    shadowMapSize: 384,
    shadowMaxIterations: 42,
    shadowMinStep: 100,
    shadowMaxStep: 1000,
    shadowMinTransmittance: 1e-4,
    shadowTemporal: true,
    shadowInterval: 2,
    envSteps: 32,
    envInterval: 4,
  },
  auto: {
    name: 'medium-high',
    shapeDetail: true,
    turbulence: true,
    groundIrradiance: true,
    haze: true,
    multiScatteringOctaves: 8,
    maxIterationCount: 280,
    minStepSize: 60,
    maxStepSize: 1000,
    maxRayDistance: 180000,
    perspectiveStepScale: 1.014,
    minDensity: 5e-5,
    minExtinction: 5e-5,
    minTransmittance: 2e-2,
    maxIterationCountToSun: 2,
    maxIterationCountToGround: 1,
    minSecondaryStepSize: 110,
    secondaryStepScale: 2.0,
    shadowCascadeCount: 3,
    shadowMapSize: 256,
    shadowMaxIterations: 32,
    shadowMinStep: 120,
    shadowMaxStep: 1000,
    shadowMinTransmittance: 1e-3,
    shadowTemporal: true,
    shadowInterval: 3,
    envSteps: 28,
    envInterval: 6,
  },
  mid: {
    name: 'medium',
    shapeDetail: true,
    turbulence: false,
    groundIrradiance: true,
    haze: true,
    multiScatteringOctaves: 6,
    maxIterationCount: 220,
    minStepSize: 75,
    maxStepSize: 1000,
    maxRayDistance: 160000,
    perspectiveStepScale: 1.016,
    minDensity: 1e-4,
    minExtinction: 1e-4,
    minTransmittance: 3e-2,
    maxIterationCountToSun: 2,
    maxIterationCountToGround: 1,
    minSecondaryStepSize: 120,
    secondaryStepScale: 2.0,
    shadowCascadeCount: 2,
    shadowMapSize: 256,
    shadowMaxIterations: 28,
    shadowMinStep: 140,
    shadowMaxStep: 1000,
    shadowMinTransmittance: 5e-3,
    shadowTemporal: true,
    shadowInterval: 4,
    envSteps: 24,
    envInterval: 8,
  },
  low: {
    name: 'low',
    shapeDetail: false,
    turbulence: false,
    groundIrradiance: false,
    haze: true,
    multiScatteringOctaves: 5,
    maxIterationCount: 160,
    minStepSize: 100,
    maxStepSize: 1000,
    maxRayDistance: 120000,
    perspectiveStepScale: 1.02,
    minDensity: 1e-4,
    minExtinction: 1e-4,
    minTransmittance: 8e-2,
    maxIterationCountToSun: 1,
    maxIterationCountToGround: 0,
    minSecondaryStepSize: 140,
    secondaryStepScale: 2.0,
    shadowCascadeCount: 2,
    shadowMapSize: 192,
    shadowMaxIterations: 22,
    shadowMinStep: 160,
    shadowMaxStep: 1000,
    shadowMinTransmittance: 1e-2,
    shadowTemporal: false,
    shadowInterval: 5,
    envSteps: 20,
    envInterval: 10,
  },
  tv: {
    name: 'low',
    shapeDetail: false,
    turbulence: false,
    groundIrradiance: false,
    haze: true,
    multiScatteringOctaves: 4,
    maxIterationCount: 120,
    minStepSize: 120,
    maxStepSize: 1000,
    maxRayDistance: 100000,
    perspectiveStepScale: 1.024,
    minDensity: 2e-4,
    minExtinction: 2e-4,
    minTransmittance: 1e-1,
    maxIterationCountToSun: 1,
    maxIterationCountToGround: 0,
    minSecondaryStepSize: 160,
    secondaryStepScale: 2.0,
    shadowCascadeCount: 2,
    shadowMapSize: 128,
    shadowMaxIterations: 18,
    shadowMinStep: 180,
    shadowMaxStep: 1000,
    shadowMinTransmittance: 2e-2,
    shadowTemporal: false,
    shadowInterval: 6,
    envSteps: 16,
    envInterval: 12,
  },
};

// ============================================================================
// Cascaded Shadow Maps Helper (Frustum Splitting + Texel-Snapped Ortho Cascades)
// ============================================================================
class FrustumCorners {
  constructor() {
    this.near = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    this.far = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  }

  copy(other) {
    for (let i = 0; i < 4; ++i) {
      this.near[i].copy(other.near[i]);
      this.far[i].copy(other.far[i]);
    }
    return this;
  }

  setFromCamera(camera, far) {
    const invProj = camera.projectionMatrixInverse;
    this.near[0].set(1, 1, -1);
    this.near[1].set(1, -1, -1);
    this.near[2].set(-1, -1, -1);
    this.near[3].set(-1, 1, -1);
    for (let i = 0; i < 4; ++i) this.near[i].applyMatrix4(invProj);

    this.far[0].set(1, 1, 1);
    this.far[1].set(1, -1, 1);
    this.far[2].set(-1, -1, 1);
    this.far[3].set(-1, 1, 1);
    for (let i = 0; i < 4; ++i) {
      const c = this.far[i];
      c.applyMatrix4(invProj);
      const absZ = Math.abs(c.z);
      if (absZ > 1e-6) c.multiplyScalar(Math.min(far / absZ, 1));
    }
    return this;
  }

  split(clipDepths, result) {
    for (let idx = 0; idx < clipDepths.length; ++idx) {
      const f = (result[idx] ??= new FrustumCorners());
      for (let i = 0; i < 4; ++i) {
        if (idx === 0) f.near[i].copy(this.near[i]);
        else f.near[i].lerpVectors(this.near[i], this.far[i], clipDepths[idx - 1]);
        if (idx === clipDepths.length - 1) f.far[i].copy(this.far[i]);
        else f.far[i].lerpVectors(this.near[i], this.far[i], clipDepths[idx]);
      }
    }
    result.length = clipDepths.length;
    return result;
  }

  applyMatrix4(m) {
    for (let i = 0; i < 4; ++i) {
      this.near[i].applyMatrix4(m);
      this.far[i].applyMatrix4(m);
    }
    return this;
  }
}

class CloudCascadedShadowMaps {
  constructor(cascadeCount = 3, mapSize = 256) {
    this.cascades = [];
    this.mapSize = new THREE.Vector2(mapSize, mapSize);
    this.splitLambda = 0.6;
    this.far = 100000;
    this._cameraFrustum = new FrustumCorners();
    this._frusta = [];
    this._splits = [];
    this._v1 = new THREE.Vector3();
    this._v2 = new THREE.Vector3();
    this._m1 = new THREE.Matrix4();
    this._m2 = new THREE.Matrix4();
    this._frustumScratch = new FrustumCorners();
    this._boxScratch = new THREE.Box3();
    this._up = new THREE.Vector3(0, 1, 0);
    this.cascadeCount = cascadeCount;
  }

  get cascadeCount() {
    return this.cascades.length;
  }

  set cascadeCount(v) {
    for (let i = 0; i < v; ++i) {
      this.cascades[i] ??= {
        interval: new THREE.Vector2(),
        matrix: new THREE.Matrix4(),
        inverseMatrix: new THREE.Matrix4(),
        projectionMatrix: new THREE.Matrix4(),
        inverseProjectionMatrix: new THREE.Matrix4(),
        viewMatrix: new THREE.Matrix4(),
        inverseViewMatrix: new THREE.Matrix4(),
      };
    }
    this.cascades.length = v;
  }

  update(camera, sunDirection, distance = 80000) {
    const count = this.cascadeCount;
    const near = camera.near;
    const far = camera.far;
    this.far = far;

    // Practical split scheme
    const splits = this._splits;
    splits.length = count;
    for (let i = 0; i < count; ++i) {
      const uniform = (near + ((far - near) * (i + 1)) / count) / far;
      const log = (near * (far / near) ** ((i + 1) / count)) / far;
      splits[i] = uniform + (log - uniform) * this.splitLambda;
    }

    this._cameraFrustum.setFromCamera(camera, far);
    this._cameraFrustum.split(splits, this._frusta);

    for (let i = 0; i < count; ++i) {
      this.cascades[i].interval.set(i === 0 ? 0 : splits[i - 1], splits[i]);
    }

    // Light orientation looking from origin toward -sunDirection (safe up vector when sun near zenith)
    const up = Math.abs(sunDirection.y) > 0.98 ? this._v2.set(0, 0, 1) : this._up;
    const lightOrient = this._m1.lookAt(
      this._v1.set(0, 0, 0),
      this._v2.copy(sunDirection).multiplyScalar(-1),
      up
    );
    const camToLight = this._m2.multiplyMatrices(
      this._m2.copy(lightOrient).invert(),
      camera.matrixWorld
    );

    for (let i = 0; i < count; ++i) {
      const frustum = this._frusta[i];
      const cascade = this.cascades[i];
      let diag = Math.max(
        frustum.far[0].distanceTo(frustum.far[2]),
        frustum.far[0].distanceTo(frustum.near[2])
      );
      const dRatio = Math.abs(frustum.far[0].z) / Math.max(far - near, 1);
      diag += 0.25 * dRatio * dRatio * (far - near);
      const radius = diag * 0.5;

      cascade.projectionMatrix.makeOrthographic(-radius, radius, radius, -radius, 0, radius * 2);

      const { near: nC, far: fC } = this._frustumScratch.copy(frustum).applyMatrix4(camToLight);
      const bbox = this._boxScratch.makeEmpty();
      for (let j = 0; j < 4; ++j) {
        bbox.expandByPoint(nC[j]);
        bbox.expandByPoint(fC[j]);
      }
      const center = bbox.getCenter(this._v1);
      center.z = bbox.max.z;

      const texelW = (radius * 2) / Math.max(this.mapSize.x, 1);
      const texelH = (radius * 2) / Math.max(this.mapSize.y, 1);
      center.x = Math.round(center.x / texelW) * texelW;
      center.y = Math.round(center.y / texelH) * texelH;

      center.applyMatrix4(lightOrient);
      const pos = this._v2.copy(sunDirection).multiplyScalar(distance).add(center);
      cascade.inverseViewMatrix.lookAt(center, pos, up).setPosition(pos);

      cascade.inverseProjectionMatrix.copy(cascade.projectionMatrix).invert();
      cascade.viewMatrix.copy(cascade.inverseViewMatrix).invert();
      cascade.matrix.copy(cascade.projectionMatrix).multiply(cascade.viewMatrix);
      cascade.inverseMatrix.copy(cascade.inverseViewMatrix).multiply(cascade.inverseProjectionMatrix);
    }
  }
}

// ============================================================================
// Packed Empty-Gap Interval Builder (exact CloudLayers.packIntervalHeights)
// ============================================================================
const _entriesScratch = Array.from({ length: 8 }, () => ({ value: 0, flag: 0 }));
const _intervalsScratch = Array.from({ length: 3 }, () => ({ min: 0, max: 0 }));

function packCloudLayerUniforms(uniforms, layers) {
  const minH = uniforms.minLayerHeights.value;
  const maxH = uniforms.maxLayerHeights.value;
  const dScales = uniforms.densityScales.value;
  const shAmt = uniforms.shapeAmounts.value;
  const dtAmt = uniforms.shapeDetailAmounts.value;
  const wxExp = uniforms.weatherExponents.value;
  const shBias = uniforms.shapeAlteringBiases.value;
  const covW = uniforms.coverageFilterWidths.value;
  const dp = uniforms.densityProfile.value;

  let totalMin = Infinity;
  let totalMax = 0;
  let shBot = Infinity;
  let shTop = 0;
  const shMask = [0, 0, 0, 0];

  for (let i = 0; i < 4; ++i) {
    const l = layers[i];
    const top = l.altitude + l.height;
    minH.setComponent(i, l.altitude);
    maxH.setComponent(i, top);
    dScales.setComponent(i, l.densityScale);
    shAmt.setComponent(i, l.shapeAmount);
    dtAmt.setComponent(i, l.shapeDetailAmount);
    wxExp.setComponent(i, l.weatherExponent);
    shBias.setComponent(i, l.shapeAlteringBias);
    covW.setComponent(i, l.coverageFilterWidth);
    dp.expTerms.setComponent(i, l.densityProfile.expTerm);
    dp.exponents.setComponent(i, l.densityProfile.exponent);
    dp.linearTerms.setComponent(i, l.densityProfile.linearTerm);
    dp.constantTerms.setComponent(i, l.densityProfile.constantTerm);

    _entriesScratch[i].value = l.altitude;
    _entriesScratch[i].flag = 0;
    _entriesScratch[i + 4].value = top;
    _entriesScratch[i + 4].flag = 1;

    if (l.height > 0) {
      if (l.altitude < totalMin) totalMin = l.altitude;
      if (top > totalMax) totalMax = top;
      if (l.shadow) {
        if (l.altitude < shBot) shBot = l.altitude;
        if (top > shTop) shTop = top;
      }
    }
    shMask[i] = l.shadow && l.height > 0 ? 1 : 0;
  }

  _entriesScratch.sort((a, b) => (a.value !== b.value ? a.value - b.value : a.flag - b.flag));
  let idx = 0;
  let balance = 0;
  for (let e = 0; e < _entriesScratch.length; ++e) {
    const { value, flag } = _entriesScratch[e];
    if (balance === 0 && e > 0 && idx < 3) {
      _intervalsScratch[idx].min = _entriesScratch[e - 1].value;
      _intervalsScratch[idx].max = value;
      idx++;
    }
    balance += flag === 0 ? 1 : -1;
  }
  for (; idx < 3; ++idx) {
    _intervalsScratch[idx].min = 0;
    _intervalsScratch[idx].max = 0;
  }

  uniforms.minIntervalHeights.value.set(
    _intervalsScratch[0].min,
    _intervalsScratch[1].min,
    _intervalsScratch[2].min
  );
  uniforms.maxIntervalHeights.value.set(
    _intervalsScratch[0].max,
    _intervalsScratch[1].max,
    _intervalsScratch[2].max
  );

  uniforms.minHeight.value = totalMin !== Infinity ? totalMin : 0;
  uniforms.maxHeight.value = totalMax;
  uniforms.shadowBottomHeight.value = shBot !== Infinity ? shBot : 0;
  uniforms.shadowTopHeight.value = shTop;
  uniforms.shadowLayerMask.value.set(shMask[0], shMask[1], shMask[2], shMask[3]);
}

// ============================================================================
// WebGL2 Array Render Target Helper (binds all layers as MRT draw buffers)
// ============================================================================
function bindArrayRenderTargetLayers(renderer, target, layerCount) {
  renderer.setRenderTarget(target);
  const gl = renderer.getContext();
  const texProps = renderer.properties.get(target.texture);
  const glTex = texProps?.__webglTexture;
  if (!glTex) return false;
  const drawBuffers = [];
  for (let layer = 0; layer < layerCount; ++layer) {
    gl.framebufferTextureLayer(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0 + layer,
      glTex,
      0,
      layer
    );
    drawBuffers.push(gl.COLOR_ATTACHMENT0 + layer);
  }
  gl.drawBuffers(drawBuffers);
  return true;
}

function createArrayTarget(w, h, depth) {
  const rt = new THREE.WebGLArrayRenderTarget(w, h, depth, {
    depthBuffer: false,
    stencilBuffer: false,
  });
  rt.texture.type = THREE.HalfFloatType;
  rt.texture.minFilter = THREE.LinearFilter;
  rt.texture.magFilter = THREE.LinearFilter;
  rt.texture.generateMipmaps = false;
  return rt;
}

// ============================================================================
// Shared GLSL3 Shader Snippets (Exact Weather-Volume-Clouds Math + High-Precision
// Local Y-Up Planetary Shell Intersections + Bruneton Atmosphere Functions)
// ============================================================================
const FULLSCREEN_VS = /* glsl */ `
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const COMMON_MATH_GLSL = /* glsl */ `
const float PI = 3.141592653589793;
const float PI2 = 6.283185307179586;
const float RECIPROCAL_PI = 0.3183098861837907;
const float RECIPROCAL_PI2 = 0.15915494309189535;
const float RECIPROCAL_PI4 = 0.07957747154594767;
const float METER_TO_LENGTH_UNIT = 0.001;

float saturate(const float x) { return clamp(x, 0.0, 1.0); }
vec2 saturate(const vec2 x) { return clamp(x, vec2(0.0), vec2(1.0)); }
vec3 saturate(const vec3 x) { return clamp(x, vec3(0.0), vec3(1.0)); }
vec4 saturate(const vec4 x) { return clamp(x, vec4(0.0), vec4(1.0)); }

float remap(const float x, const float min1, const float max1, const float min2, const float max2) {
  return min2 + (x - min1) / (max1 - min1) * (max2 - min2);
}
float remapClamped(const float x, const float min1, const float max1, const float min2, const float max2) {
  return clamp(min2 + (x - min1) / (max1 - min1) * (max2 - min2), min2, max2);
}
float remapClamped(const float x, const float min1, const float max1) {
  return saturate((x - min1) / (max1 - min1));
}
vec4 remapClamped(const vec4 x, const vec4 min1, const vec4 max1) {
  return saturate((x - min1) / max(max1 - min1, vec4(1e-6)));
}
vec4 remapClampedSigned(const vec4 x, const vec4 min1, const vec4 max1) {
  vec4 d = max1 - min1;
  vec4 safeD = mix(min(d, vec4(-1e-6)), max(d, vec4(1e-6)), step(vec4(0.0), d));
  return saturate((x - min1) / safeD);
}

// High-precision altitude above spherical planet in local Y-up world coords
// Avoids catastrophic R^2 - R^2 cancellation at sea level (y = 0..50m) in float32!
float worldHeightAbovePlanet(const vec3 worldPos, const float bottomRadius) {
  vec3 planetPos = worldPos + vec3(0.0, bottomRadius, 0.0);
  float r = length(planetPos);
  return (dot(worldPos, worldPos) + 2.0 * bottomRadius * worldPos.y) / max(r + bottomRadius, 1.0);
}

vec3 worldSurfaceNormal(const vec3 worldPos, const float bottomRadius) {
  return normalize(worldPos + vec3(0.0, bottomRadius, 0.0));
}

// High-precision ray-sphere intersections in local Y-up world space (sphere center at (0, -bottomRadius, 0))
void raySphereIntersectionsWorld(
  const vec3 worldOrigin,
  const vec3 dir,
  const float bottomRadius,
  const vec4 heights,
  out vec4 t1,
  out vec4 t2
) {
  float hb = dot(dir, worldOrigin) + bottomRadius * dir.y;
  float o2 = dot(worldOrigin, worldOrigin);
  vec4 c = vec4(o2) + 2.0 * bottomRadius * (vec4(worldOrigin.y) - heights) - heights * heights;
  vec4 disc = vec4(hb * hb) - c;
  vec4 miss = step(disc, vec4(0.0));
  vec4 q = sqrt(max(vec4(0.0), disc));
  t1 = mix(-hb - q, vec4(-1.0), miss);
  t2 = mix(-hb + q, vec4(-1.0), miss);
}

vec4 raySphereFirstIntersectionWorld(
  const vec3 worldOrigin,
  const vec3 dir,
  const float bottomRadius,
  const vec4 heights
) {
  float hb = dot(dir, worldOrigin) + bottomRadius * dir.y;
  float o2 = dot(worldOrigin, worldOrigin);
  vec4 c = vec4(o2) + 2.0 * bottomRadius * (vec4(worldOrigin.y) - heights) - heights * heights;
  vec4 disc = vec4(hb * hb) - c;
  vec4 miss = step(disc, vec4(0.0));
  return mix(-hb - sqrt(max(vec4(0.0), disc)), vec4(-1.0), miss);
}

float raySphereSecondIntersectionWorld(
  const vec3 worldOrigin,
  const vec3 dir,
  const float bottomRadius,
  const float height
) {
  float hb = dot(dir, worldOrigin) + bottomRadius * dir.y;
  float c = dot(worldOrigin, worldOrigin) + 2.0 * bottomRadius * (worldOrigin.y - height) - height * height;
  float disc = hb * hb - c;
  return disc < 0.0 ? -1.0 : (-hb + sqrt(disc));
}

bool rayIntersectsGroundWorld(const vec3 worldOrigin, const vec3 dir, const float bottomRadius) {
  float hb = dot(dir, worldOrigin) + bottomRadius * dir.y;
  if (hb >= 0.0) return false;
  float c = dot(worldOrigin, worldOrigin) + 2.0 * bottomRadius * worldOrigin.y;
  return hb * hb - c >= 0.0;
}

float interleavedGradientNoise(const vec2 uv) {
  return fract(52.9829189 * fract(dot(uv, vec2(0.06711056, 0.00583715))));
}

vec2 vogelDisk(const int index, const int sampleCount, const float phi) {
  const float goldenAngle = 2.39996322972865332;
  float r = sqrt(float(index) + 0.5) / sqrt(float(sampleCount));
  float theta = float(index) * goldenAngle + phi;
  return r * vec2(cos(theta), sin(theta));
}
`;

const BRUNETON_ATMOSPHERE_GLSL = /* glsl */ `
const int TRANSMITTANCE_TEXTURE_WIDTH = ${TRANSMITTANCE_W};
const int TRANSMITTANCE_TEXTURE_HEIGHT = ${TRANSMITTANCE_H};
const int SCATTERING_TEXTURE_R_SIZE = ${SCATTERING_R};
const int SCATTERING_TEXTURE_MU_SIZE = ${SCATTERING_MU};
const int SCATTERING_TEXTURE_MU_S_SIZE = ${SCATTERING_MU_S};
const int SCATTERING_TEXTURE_NU_SIZE = ${SCATTERING_NU};
const int IRRADIANCE_TEXTURE_WIDTH = ${IRRADIANCE_W};
const int IRRADIANCE_TEXTURE_HEIGHT = ${IRRADIANCE_H};

const vec3 SUN_SPECTRAL_RADIANCE_TO_LUMINANCE = vec3(${SUN_RAD_TO_REL_LUM.x.toFixed(9)}, ${SUN_RAD_TO_REL_LUM.y.toFixed(9)}, ${SUN_RAD_TO_REL_LUM.z.toFixed(9)});
const vec3 SKY_SPECTRAL_RADIANCE_TO_LUMINANCE = vec3(${SKY_RAD_TO_REL_LUM.x.toFixed(9)}, ${SKY_RAD_TO_REL_LUM.y.toFixed(9)}, ${SKY_RAD_TO_REL_LUM.z.toFixed(9)});

uniform vec3 u_solar_irradiance;
uniform float u_sun_angular_radius;
uniform float u_bottom_radius;
uniform float u_top_radius;
uniform vec3 u_rayleigh_scattering;
uniform vec3 u_mie_scattering;
uniform float u_mie_phase_function_g;
uniform float u_mu_s_min;
uniform float u_max_rayleigh_shadow_length;

uniform sampler2D u_transmittance_texture;
uniform sampler3D u_scattering_texture;
uniform sampler2D u_irradiance_texture;

float ClampCosine(const float mu) { return clamp(mu, -1.0, 1.0); }
float ClampDistance(const float d) { return max(d, 0.0); }
float ClampRadius(const float r) { return clamp(r, u_bottom_radius, u_top_radius); }
float SafeSqrt(const float a) { return sqrt(max(a, 0.0)); }

float DistanceToTopAtmosphereBoundary(const float r, const float mu) {
  float disc = r * r * (mu * mu - 1.0) + u_top_radius * u_top_radius;
  return ClampDistance(-r * mu + SafeSqrt(disc));
}

bool RayIntersectsGroundAtmo(const float r, const float mu) {
  return mu < 0.0 && r * r * (mu * mu - 1.0) + u_bottom_radius * u_bottom_radius >= 0.0;
}

float GetTextureCoordFromUnitRange(const float x, const int texture_size) {
  return 0.5 / float(texture_size) + x * (1.0 - 1.0 / float(texture_size));
}

vec2 GetTransmittanceTextureUvFromRMu(const float r, const float mu) {
  float H = sqrt(u_top_radius * u_top_radius - u_bottom_radius * u_bottom_radius);
  float rho = SafeSqrt(r * r - u_bottom_radius * u_bottom_radius);
  float d = DistanceToTopAtmosphereBoundary(r, mu);
  float d_min = u_top_radius - r;
  float d_max = rho + H;
  float x_mu = (d - d_min) / (d_max - d_min);
  float x_r = rho / H;
  return vec2(
    GetTextureCoordFromUnitRange(x_mu, TRANSMITTANCE_TEXTURE_WIDTH),
    GetTextureCoordFromUnitRange(x_r, TRANSMITTANCE_TEXTURE_HEIGHT)
  );
}

vec3 GetTransmittanceToTopAtmosphereBoundary(const float r, const float mu) {
  return textureLod(u_transmittance_texture, GetTransmittanceTextureUvFromRMu(r, mu), 0.0).rgb;
}

vec3 GetTransmittance(const float r, const float mu, const float d, const bool hitsGround) {
  float r_d = ClampRadius(sqrt(d * d + 2.0 * r * mu * d + r * r));
  float mu_d = ClampCosine((r * mu + d) / r_d);
  if (hitsGround) {
    return min(
      GetTransmittanceToTopAtmosphereBoundary(r_d, -mu_d) /
        max(GetTransmittanceToTopAtmosphereBoundary(r, -mu), vec3(1e-6)),
      vec3(1.0)
    );
  }
  return min(
    GetTransmittanceToTopAtmosphereBoundary(r, mu) /
      max(GetTransmittanceToTopAtmosphereBoundary(r_d, mu_d), vec3(1e-6)),
    vec3(1.0)
  );
}

vec3 GetTransmittanceToSun(const float r, const float mu_s) {
  float sin_theta_h = u_bottom_radius / r;
  float cos_theta_h = -sqrt(max(1.0 - sin_theta_h * sin_theta_h, 0.0));
  return GetTransmittanceToTopAtmosphereBoundary(r, mu_s) *
    smoothstep(-sin_theta_h * u_sun_angular_radius, sin_theta_h * u_sun_angular_radius, mu_s - cos_theta_h);
}

float RayleighPhaseFunction(const float nu) {
  return (3.0 / (16.0 * PI)) * (1.0 + nu * nu);
}

float MiePhaseFunction(const float g, const float nu) {
  float k = (3.0 / (8.0 * PI)) * (1.0 - g * g) / (2.0 + g * g);
  return k * (1.0 + nu * nu) / pow(max(1.0 + g * g - 2.0 * g * nu, 1e-4), 1.5);
}

vec4 GetScatteringTextureUvwzFromRMuMuSNu(
  const float r,
  const float mu,
  const float mu_s,
  const float nu,
  const bool hitsGround
) {
  float H = sqrt(u_top_radius * u_top_radius - u_bottom_radius * u_bottom_radius);
  float rho = SafeSqrt(r * r - u_bottom_radius * u_bottom_radius);
  float u_r = GetTextureCoordFromUnitRange(rho / H, SCATTERING_TEXTURE_R_SIZE);
  float r_mu = r * mu;
  float disc = r_mu * r_mu - r * r + u_bottom_radius * u_bottom_radius;
  float u_mu;
  if (hitsGround) {
    float d = -r_mu - SafeSqrt(disc);
    float d_min = r - u_bottom_radius;
    float d_max = rho;
    u_mu = 0.5 - 0.5 * GetTextureCoordFromUnitRange(
      d_max == d_min ? 0.0 : (d - d_min) / (d_max - d_min),
      SCATTERING_TEXTURE_MU_SIZE / 2
    );
  } else {
    float d = -r_mu + SafeSqrt(disc + H * H);
    float d_min = u_top_radius - r;
    float d_max = rho + H;
    u_mu = 0.5 + 0.5 * GetTextureCoordFromUnitRange(
      (d - d_min) / (d_max - d_min),
      SCATTERING_TEXTURE_MU_SIZE / 2
    );
  }
  float d = DistanceToTopAtmosphereBoundary(u_bottom_radius, mu_s);
  float d_min = u_top_radius - u_bottom_radius;
  float d_max = H;
  float a = (d - d_min) / (d_max - d_min);
  float D = DistanceToTopAtmosphereBoundary(u_bottom_radius, u_mu_s_min);
  float A = (D - d_min) / (d_max - d_min);
  float u_mu_s = GetTextureCoordFromUnitRange(
    max(1.0 - a / A, 0.0) / (1.0 + a),
    SCATTERING_TEXTURE_MU_S_SIZE
  );
  float u_nu = (nu + 1.0) * 0.5;
  return vec4(u_nu, u_mu_s, u_mu, u_r);
}

vec2 GetIrradianceTextureUvFromRMuS(const float r, const float mu_s) {
  float x_r = (r - u_bottom_radius) / (u_top_radius - u_bottom_radius);
  float x_mu_s = mu_s * 0.5 + 0.5;
  return vec2(
    GetTextureCoordFromUnitRange(x_mu_s, IRRADIANCE_TEXTURE_WIDTH),
    GetTextureCoordFromUnitRange(x_r, IRRADIANCE_TEXTURE_HEIGHT)
  );
}

vec3 GetIrradiance(const float r, const float mu_s) {
  return textureLod(u_irradiance_texture, GetIrradianceTextureUvFromRMuS(r, mu_s), 0.0).rgb;
}

vec3 GetExtrapolatedSingleMieScattering(const vec4 scattering) {
  if (scattering.r < 1e-5) return vec3(0.0);
  return scattering.rgb * scattering.a / scattering.r *
    (u_rayleigh_scattering.r / u_mie_scattering.r) *
    (u_mie_scattering / u_rayleigh_scattering);
}

vec3 GetCombinedScattering(
  const float r,
  const float mu,
  const float mu_s,
  const float nu,
  const bool hitsGround,
  out vec3 single_mie_scattering
) {
  vec4 uvwz = GetScatteringTextureUvwzFromRMuMuSNu(r, mu, mu_s, nu, hitsGround);
  float tex_coord_x = uvwz.x * float(SCATTERING_TEXTURE_NU_SIZE - 1);
  float tex_x = floor(tex_coord_x);
  float f = tex_coord_x - tex_x;
  vec3 uvw0 = vec3((tex_x + uvwz.y) / float(SCATTERING_TEXTURE_NU_SIZE), uvwz.z, uvwz.w);
  vec3 uvw1 = vec3((tex_x + 1.0 + uvwz.y) / float(SCATTERING_TEXTURE_NU_SIZE), uvwz.z, uvwz.w);
  vec4 combined = texture(u_scattering_texture, uvw0) * (1.0 - f) + texture(u_scattering_texture, uvw1) * f;
  single_mie_scattering = GetExtrapolatedSingleMieScattering(combined);
  return combined.rgb;
}

vec3 GetSkyRadianceToPoint(
  vec3 camera,
  const vec3 point,
  const float shadow_length,
  const vec3 sun_direction,
  out vec3 transmittance
) {
  float r = length(camera);
  vec3 view_ray = normalize(point - camera);
  float rmu = dot(camera, view_ray);
  float dTop = -rmu - SafeSqrt(rmu * rmu - r * r + u_top_radius * u_top_radius);
  if (dTop > 0.0) {
    camera = camera + view_ray * dTop;
    r = u_top_radius;
    rmu += dTop;
  }
  float mu = rmu / r;
  float mu_s = dot(camera, sun_direction) / r;
  float nu = dot(view_ray, sun_direction);
  float d = length(point - camera);
  bool hitsGround = RayIntersectsGroundAtmo(r, mu);
  if (!hitsGround) {
    float mu_horiz = -SafeSqrt(1.0 - (u_bottom_radius / r) * (u_bottom_radius / r));
    mu = max(mu, mu_horiz + 0.004);
  }
  transmittance = GetTransmittance(r, mu, d, hitsGround);
  vec3 mie0;
  vec3 sc0 = GetCombinedScattering(r, mu, mu_s, nu, hitsGround, mie0);
  d = max(d - shadow_length, 0.0);
  float r_p = ClampRadius(sqrt(d * d + 2.0 * r * mu * d + r * r));
  float mu_p = (r * mu + d) / r_p;
  float mu_s_p = (r * mu_s + d * nu) / r_p;
  vec3 mieP;
  vec3 scP = GetCombinedScattering(r_p, mu_p, mu_s_p, nu, hitsGround, mieP);
  vec3 sTrans = shadow_length > 0.0 ? GetTransmittance(r, mu, d, hitsGround) : transmittance;
  vec3 sc = max(sc0 - sTrans * scP, vec3(0.0));
  vec3 mie = max(mie0 - sTrans * mieP, vec3(0.0));
  mie = GetExtrapolatedSingleMieScattering(vec4(sc, mie.r)) * smoothstep(0.0, 0.01, mu_s);
  vec3 inscatter = sc * RayleighPhaseFunction(nu) + mie * MiePhaseFunction(u_mie_phase_function_g, nu);
  return inscatter * SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

vec3 GetSunAndSkyIrradianceForParticle(
  const vec3 pointKm,
  const vec3 sun_direction,
  out vec3 sky_irradiance
) {
  float r = ClampRadius(length(pointKm));
  float mu_s = dot(pointKm, sun_direction) / max(length(pointKm), 1e-4);
  sky_irradiance = GetIrradiance(r, mu_s) * 2.0 * PI * SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return u_solar_irradiance * GetTransmittanceToSun(r, mu_s) * SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}

vec3 GetSunAndSkyIrradianceSurface(
  const vec3 pointKm,
  const vec3 normal,
  const vec3 sun_direction,
  out vec3 sky_irradiance
) {
  float r = ClampRadius(length(pointKm));
  float mu_s = dot(pointKm, sun_direction) / max(length(pointKm), 1e-4);
  sky_irradiance = GetIrradiance(r, mu_s) * (1.0 + dot(normal, pointKm) / max(length(pointKm), 1e-4)) * 0.5
    * SKY_SPECTRAL_RADIANCE_TO_LUMINANCE;
  return u_solar_irradiance * GetTransmittanceToSun(r, mu_s) * max(dot(normal, sun_direction), 0.0)
    * SUN_SPECTRAL_RADIANCE_TO_LUMINANCE;
}
`;

const CLOUDS_VOLUME_GLSL = /* glsl */ `
struct DensityProfile {
  vec4 expTerms;
  vec4 exponents;
  vec4 linearTerms;
  vec4 constantTerms;
};

uniform vec2 resolution;
uniform int frame;
uniform sampler3D stbnTexture;

uniform float bottomRadius;
uniform vec3 sunDirection;

// Participating medium
uniform float scatteringCoefficient;
uniform float absorptionCoefficient;

// Thresholds
uniform float minDensity;
uniform float minExtinction;
uniform float minTransmittance;

// Authored 2D/3D weather & shape fields
uniform sampler2D localWeatherTexture;
uniform vec2 localWeatherRepeat;
uniform vec2 localWeatherOffset;
uniform float coverage;
uniform sampler3D shapeTexture;
uniform vec3 shapeRepeat;
uniform vec3 shapeOffset;

uniform sampler3D shapeDetailTexture;
uniform vec3 shapeDetailRepeat;
uniform vec3 shapeDetailOffset;
uniform float uEnableShapeDetail;

uniform sampler2D turbulenceTexture;
uniform vec2 turbulenceRepeat;
uniform float turbulenceDisplacement;
uniform float uEnableTurbulence;

// Four-layer vector model + packed empty-gap intervals
uniform vec4 minLayerHeights;
uniform vec4 maxLayerHeights;
uniform vec3 minIntervalHeights;
uniform vec3 maxIntervalHeights;
uniform vec4 densityScales;
uniform vec4 shapeAmounts;
uniform vec4 shapeDetailAmounts;
uniform vec4 weatherExponents;
uniform vec4 shapeAlteringBiases;
uniform vec4 coverageFilterWidths;
uniform float minHeight;
uniform float maxHeight;
uniform float shadowTopHeight;
uniform float shadowBottomHeight;
uniform vec4 shadowLayerMask;
uniform DensityProfile densityProfile;

float getSTBN() {
  ivec3 size = textureSize(stbnTexture, 0);
  vec3 scale = 1.0 / vec3(max(size, ivec3(1)));
  return texture(stbnTexture, vec3(gl_FragCoord.xy, float(frame % max(size.z, 1))) * scale).r;
}

vec2 getCubeSphereUv(const vec3 planetPos) {
  vec3 n = normalize(planetPos);
  vec3 f = abs(n);
  vec3 c = n / max(f.x, max(f.y, f.z));
  vec2 m;
  if (all(greaterThan(f.yy, f.xz))) {
    m = c.y > 0.0 ? vec2(-n.x, n.z) : n.xz;
  } else if (all(greaterThan(f.xx, f.yz))) {
    m = c.x > 0.0 ? n.yz : vec2(-n.y, n.z);
  } else {
    m = c.z > 0.0 ? n.xy : vec2(n.x, -n.y);
  }
  vec2 m2 = m * m;
  float q = dot(m2.xy, vec2(-2.0, 2.0)) - 3.0;
  float q2 = q * q;
  vec2 uv;
  uv.x = sqrt(max(0.0, 1.5 + m2.x - m2.y - 0.5 * sqrt(max(0.0, -24.0 * m2.x + q2)))) * (m.x > 0.0 ? 1.0 : -1.0);
  uv.y = sqrt(6.0 / max(3.0 - uv.x * uv.x, 1e-4)) * m.y;
  return uv * 0.5 + 0.5;
}

vec2 getGlobeUvFromWorld(const vec3 worldPos) {
  return getCubeSphereUv(worldPos + vec3(0.0, bottomRadius, 0.0));
}

float getMipLevel(const vec2 uv) {
  const float mipLevelScale = 0.1;
  vec2 coord = uv * resolution;
  vec2 ddx = dFdx(coord);
  vec2 ddy = dFdy(coord);
  float deltaMaxSqr = max(dot(ddx, ddx), dot(ddy, ddy)) * mipLevelScale;
  return max(0.0, 0.5 * log2(max(1.0, deltaMaxSqr)));
}

// Packed intervals are COMPLEMENTARY EMPTY GAPS between occupied layer bands
bool insideLayerIntervals(const float height) {
  bvec3 gt = greaterThan(vec3(height), minIntervalHeights);
  bvec3 lt = lessThan(vec3(height), maxIntervalHeights);
  return any(bvec3(gt.x && lt.x, gt.y && lt.y, gt.z && lt.z));
}

struct WeatherSample {
  vec4 heightFraction;
  vec4 density;
};

vec4 shapeAlteringFunction(const vec4 heightFraction, const vec4 bias) {
  vec4 biased = pow(max(heightFraction, vec4(1e-6)), bias);
  vec4 x = clamp(biased * 2.0 - 1.0, -1.0, 1.0);
  return 1.0 - x * x;
}

WeatherSample sampleWeather(const vec2 uv, const float height, const float mipLevel, const bool isShadow) {
  WeatherSample weather;
  vec4 activeMask = step(vec4(1.0), maxLayerHeights - minLayerHeights);
  weather.heightFraction = remapClamped(vec4(height), minLayerHeights, maxLayerHeights) * activeMask;

  vec4 localWeather = pow(
    max(textureLod(localWeatherTexture, uv * localWeatherRepeat + localWeatherOffset, mipLevel), vec4(1e-6)),
    weatherExponents
  ) * activeMask;

  if (isShadow) {
    localWeather *= shadowLayerMask;
  }

  vec4 heightScale = shapeAlteringFunction(weather.heightFraction, shapeAlteringBiases) * activeMask;

  // Skybolt coverage modulation (shifts/remaps weather rather than raw multiply)
  vec4 factor = 1.0 - coverage * heightScale;
  weather.density = remapClamped(
    mix(localWeather, vec4(1.0), coverageFilterWidths),
    factor,
    factor + coverageFilterWidths
  ) * activeMask;

  return weather;
}

vec4 getLayerDensity(const vec4 heightFraction) {
  return densityProfile.expTerms * exp(densityProfile.exponents * heightFraction) +
    densityProfile.linearTerms * heightFraction +
    densityProfile.constantTerms;
}

struct MediaSample {
  float density;
  vec4 weight;
  float scattering;
  float extinction;
};

MediaSample sampleMedia(
  const WeatherSample weather,
  const vec3 worldPos,
  const vec2 uv,
  const float mipLevel,
  const float jitter
) {
  vec4 density = weather.density;

  // Radial evolution tied to weather advection speed
  vec3 surfaceNormal = worldSurfaceNormal(worldPos, bottomRadius);
  float localWeatherSpeed = length(localWeatherOffset);
  vec3 evolution = -surfaceNormal * localWeatherSpeed * 2e4;

  // 2D curl-noise turbulence warp fading out over lower 30% of each layer
  vec3 turbulence = vec3(0.0);
  if (uEnableTurbulence > 0.5) {
    vec2 turbulenceUv = uv * localWeatherRepeat * turbulenceRepeat;
    vec4 lowMask = remapClampedSigned(weather.heightFraction, vec4(0.3), vec4(0.0));
    turbulence = turbulenceDisplacement *
      (texture(turbulenceTexture, turbulenceUv).rgb * 2.0 - 1.0) *
      dot(density, lowMask);
  }

  // 128^3 Perlin-Worley base shape erosion
  vec3 shapePos = (worldPos + evolution + turbulence) * shapeRepeat + shapeOffset;
  float shape = texture(shapeTexture, shapePos).r;
  density = remapClamped(density, vec4(1.0 - shape) * shapeAmounts, vec4(1.0));

  // 32^3 Worley detail: fluffy at top (detail^6), whippy/eroded at bottom (1 - detail)
  if (uEnableShapeDetail > 0.5 && mipLevel * 0.5 + (jitter - 0.5) * 0.5 < 0.5) {
    vec3 detailPos = (worldPos + turbulence) * shapeDetailRepeat + shapeDetailOffset;
    float detail = texture(shapeDetailTexture, detailPos).r;
    vec4 modifier = mix(
      vec4(pow(detail, 6.0)),
      vec4(1.0 - detail),
      remapClamped(weather.heightFraction, vec4(0.2), vec4(0.4))
    );
    modifier = mix(vec4(0.0), modifier, shapeDetailAmounts);
    density = remapClamped(density * 2.0, modifier * 0.5, vec4(1.0));
  }

  density = saturate(density * densityScales * getLayerDensity(weather.heightFraction));

  MediaSample media;
  float densitySum = density.x + density.y + density.z + density.w;
  media.density = densitySum;
  media.weight = density / max(densitySum, 1e-7);
  media.scattering = densitySum * scatteringCoefficient;
  media.extinction = densitySum * absorptionCoefficient + media.scattering;
  return media;
}
`;

const STRUCTURED_SAMPLING_GLSL = /* glsl */ `
void getIcosahedralVertices(const vec3 direction, out vec3 v1, out vec3 v2, out vec3 v3) {
  const float a = 0.85065080835204;
  const float b = 0.5257311121191336;
  const float kT = 0.6180339887498948;
  const float kT2 = 0.38196601125010515;
  vec3 absD = abs(direction);
  float s1 = dot(absD, vec3(1.0, kT2, -kT));
  float s2 = dot(absD, vec3(-kT, 1.0, kT2));
  float s3 = dot(absD, vec3(kT2, -kT, 1.0));
  v1 = s1 > 0.0 ? vec3(a, b, 0.0) : vec3(-b, 0.0, a);
  v2 = s2 > 0.0 ? vec3(0.0, a, b) : vec3(a, -b, 0.0);
  v3 = s3 > 0.0 ? vec3(b, 0.0, a) : vec3(0.0, a, -b);
  vec3 oct = sign(direction);
  oct = mix(vec3(1.0), oct, step(vec3(1e-6), abs(oct)));
  v1 *= oct;
  v2 *= oct;
  v3 *= oct;
}

void swapIfBigger(inout vec4 a, inout vec4 b) {
  if (a.w > b.w) { vec4 t = a; a = b; b = t; }
}

void sortVertices(inout vec3 a, inout vec3 b, inout vec3 c) {
  const vec3 base = vec3(0.5, 0.5, 1.0);
  vec4 aw = vec4(a, dot(a, base));
  vec4 bw = vec4(b, dot(b, base));
  vec4 cw = vec4(c, dot(c, base));
  swapIfBigger(aw, bw);
  swapIfBigger(bw, cw);
  swapIfBigger(aw, bw);
  a = aw.xyz; b = bw.xyz; c = cw.xyz;
}

vec3 getStructureNormal(const vec3 direction, const float jitter) {
  vec3 a, b, c;
  getIcosahedralVertices(direction, a, b, c);
  sortVertices(a, b, c);
  vec3 w = exp(vec3(dot(a, direction), dot(b, direction), dot(c, direction)) * 40.0);
  w /= max(w.x + w.y + w.z, 1e-6);
  return jitter < w.x ? a : (jitter < w.x + w.y ? b : c);
}

void intersectStructuredPlanes(
  const vec3 normal,
  const vec3 rayOrigin,
  const vec3 rayDirection,
  const float samplePeriod,
  out float stepOffset,
  out float stepSize
) {
  float NoD = dot(rayDirection, normal);
  float safeNoD = abs(NoD) > 1e-4 ? NoD : (NoD >= 0.0 ? 1e-4 : -1e-4);
  stepSize = samplePeriod / abs(safeNoD);
  stepOffset = -mod(dot(rayOrigin, normal), samplePeriod) / safeNoD;
  if (stepOffset < 0.0) stepOffset += stepSize;
}
`;

const VARIANCE_CLIP_GLSL = /* glsl */ `
const ivec2 varianceOffsets4[4] = ivec2[4](ivec2(1, 0), ivec2(0, -1), ivec2(0, 1), ivec2(-1, 0));
const ivec2 varianceOffsets8[8] = ivec2[8](
  ivec2(-1, -1), ivec2(-1, 1), ivec2(1, -1), ivec2(1, 1),
  ivec2(1, 0), ivec2(0, -1), ivec2(0, 1), ivec2(-1, 0)
);

vec4 clipAABB(const vec4 current, const vec4 history, const vec4 minColor, const vec4 maxColor) {
  vec3 pClip = 0.5 * (maxColor.rgb + minColor.rgb);
  vec3 eClip = 0.5 * (maxColor.rgb - minColor.rgb) + 1e-7;
  vec4 vClip = history - vec4(pClip, current.a);
  vec3 aUnit = abs(vClip.xyz / eClip);
  float maUnit = max(aUnit.x, max(aUnit.y, aUnit.z));
  if (maUnit > 1.0) {
    return vec4(pClip, current.a) + vClip / maUnit;
  }
  return history;
}
`;

// ============================================================================
// 1. Cascaded Beer Shadow Map Material (Structured Volume Sampling)
// ============================================================================
function buildShadowMaterial(cascadeCount, temporalPass, sharedUniforms) {
  const layoutOut = [];
  for (let i = 0; i < cascadeCount; ++i) {
    layoutOut.push(`layout(location = ${i}) out vec4 outShadow${i};`);
  }
  if (temporalPass) {
    for (let i = 0; i < cascadeCount; ++i) {
      layoutOut.push(`layout(location = ${cascadeCount + i}) out vec4 outDepthVel${i};`);
    }
  }

  const dispatchLines = [];
  for (let i = 0; i < cascadeCount; ++i) {
    if (temporalPass) {
      dispatchLines.push(`  cascade(${i}, mipLevels[${i}], outShadow${i}, outDepthVel${i});`);
    } else {
      dispatchLines.push(`  { vec4 dv; cascade(${i}, mipLevels[${i}], outShadow${i}, dv); }`);
    }
  }

  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...sharedUniforms,
      inverseShadowMatrices: { value: Array.from({ length: 4 }, () => new THREE.Matrix4()) },
      reprojectionMatrices: { value: Array.from({ length: 4 }, () => new THREE.Matrix4()) },
      shadowMaxIterationCount: { value: 32 },
      shadowMinStepSize: { value: 120.0 },
      shadowMaxStepSize: { value: 1000.0 },
      shadowMinTransmittance: { value: 1e-3 },
      opticalDepthTailScale: { value: 2.0 },
    },
    vertexShader: FULLSCREEN_VS,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;

      ${COMMON_MATH_GLSL}
      ${CLOUDS_VOLUME_GLSL}
      ${STRUCTURED_SAMPLING_GLSL}

      uniform mat4 inverseShadowMatrices[4];
      uniform mat4 reprojectionMatrices[4];
      uniform int shadowMaxIterationCount;
      uniform float shadowMinStepSize;
      uniform float shadowMaxStepSize;
      uniform float shadowMinTransmittance;
      uniform float opticalDepthTailScale;

      in vec2 vUv;
      ${layoutOut.join('\n      ')}

      vec4 marchShadowClouds(
        const vec3 rayOriginWorld,
        const vec3 rayDirection,
        const float maxRayDist,
        const float jitter,
        const float mipLevel
      ) {
        vec3 sNorm = getStructureNormal(rayDirection, jitter);
        float rayDistance;
        float stepSize;
        intersectStructuredPlanes(
          sNorm,
          rayOriginWorld,
          rayDirection,
          clamp(maxRayDist / float(max(shadowMaxIterationCount, 1)), shadowMinStepSize, shadowMaxStepSize),
          rayDistance,
          stepSize
        );
        rayDistance -= stepSize * jitter;

        float extinctionSum = 0.0;
        float maxOpticalDepth = 0.0;
        float maxOpticalDepthTail = 0.0;
        float transmittanceIntegral = 1.0;
        float weightedDistanceSum = 0.0;
        float transmittanceSum = 0.0;
        int sampleCount = 0;

        for (int i = 0; i < 64; ++i) {
          if (i >= shadowMaxIterationCount || rayDistance > maxRayDist) break;
          vec3 worldPos = rayOriginWorld + rayDistance * rayDirection;
          float height = worldHeightAbovePlanet(worldPos, bottomRadius);
          if (insideLayerIntervals(height)) {
            rayDistance += stepSize;
            continue;
          }
          vec2 uv = getGlobeUvFromWorld(worldPos);
          WeatherSample weather = sampleWeather(uv, height, mipLevel, true);
          if (any(greaterThan(weather.density, vec4(minDensity)))) {
            MediaSample media = sampleMedia(weather, worldPos, uv, mipLevel, jitter);
            if (media.extinction > minExtinction) {
              extinctionSum += media.extinction;
              maxOpticalDepth += media.extinction * stepSize;
              transmittanceIntegral *= exp(-media.extinction * stepSize);
              weightedDistanceSum += rayDistance * transmittanceIntegral;
              transmittanceSum += transmittanceIntegral;
              ++sampleCount;
            }
          }
          if (transmittanceIntegral <= shadowMinTransmittance) {
            maxOpticalDepthTail = min(
              opticalDepthTailScale * stepSize * exp(float(1 - sampleCount)),
              stepSize * 0.5
            );
            break;
          }
          rayDistance += stepSize;
        }

        if (sampleCount == 0) {
          return vec4(maxRayDist, 0.0, 0.0, 0.0);
        }
        float frontDepth = min(weightedDistanceSum / max(transmittanceSum, 1e-6), maxRayDist);
        float meanExtinction = extinctionSum / float(sampleCount);
        return vec4(frontDepth, meanExtinction, maxOpticalDepth, maxOpticalDepthTail);
      }

      void cascade(
        const int ci,
        const float mipLevel,
        out vec4 outCol,
        out vec4 outDV
      ) {
        vec2 clip = vUv * 2.0 - 1.0;
        vec4 pt = inverseShadowMatrices[ci] * vec4(clip, -1.0, 1.0);
        pt /= max(abs(pt.w), 1e-6) * (pt.w < 0.0 ? -1.0 : 1.0);
        vec3 sunPosWorld = pt.xyz;
        vec3 rayDir = normalize(-sunDirection);

        vec4 hits = raySphereFirstIntersectionWorld(
          sunPosWorld,
          rayDir,
          bottomRadius,
          vec4(shadowTopHeight, shadowBottomHeight, 0.0, 0.0)
        );
        float rayNear = max(0.0, hits.x);
        float rayFar = hits.y < 0.0 ? 2e5 : hits.y;

        vec3 rayOrigin = sunPosWorld + rayNear * rayDir;
        float stbn = getSTBN();
        vec4 bsm = marchShadowClouds(rayOrigin, rayDir, max(rayFar - rayNear, 1.0), stbn, mipLevel);
        outCol = bsm;

        vec3 frontWorld = rayOrigin + bsm.x * rayDir;
        vec4 prevClip = reprojectionMatrices[ci] * vec4(frontWorld, 1.0);
        prevClip /= max(abs(prevClip.w), 1e-6) * (prevClip.w < 0.0 ? -1.0 : 1.0);
        vec2 prevUv = prevClip.xy * 0.5 + 0.5;
        vec2 velocity = (vUv - prevUv) * resolution;
        outDV = vec4(bsm.x, velocity, 0.0);
      }

      const float mipLevels[4] = float[4](0.0, 0.5, 1.0, 2.0);

      void main() {
      ${dispatchLines.join('\n      ')}
      }
    `,
  });
}

function buildShadowResolveMaterial(cascadeCount) {
  const layoutOut = [];
  const dispatchLines = [];
  for (let i = 0; i < cascadeCount; ++i) {
    layoutOut.push(`layout(location = ${i}) out vec4 outShadow${i};`);
    dispatchLines.push(`  outShadow${i} = resolveCascade(${i});`);
  }

  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      inputBuffer: { value: null },
      historyBuffer: { value: null },
      texelSize: { value: new THREE.Vector2(1 / 256, 1 / 256) },
      varianceGamma: { value: 1.5 },
      temporalAlpha: { value: 0.12 },
      uHistoryValid: { value: 0.0 },
    },
    vertexShader: FULLSCREEN_VS,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler2DArray;

      ${VARIANCE_CLIP_GLSL}

      uniform sampler2DArray inputBuffer;
      uniform sampler2DArray historyBuffer;
      uniform vec2 texelSize;
      uniform float varianceGamma;
      uniform float temporalAlpha;
      uniform float uHistoryValid;

      in vec2 vUv;
      ${layoutOut.join('\n      ')}

      const ivec2 nOff[9] = ivec2[9](
        ivec2(-1, -1), ivec2(-1, 0), ivec2(-1, 1),
        ivec2(0, -1),  ivec2(0, 0),  ivec2(0, 1),
        ivec2(1, -1),  ivec2(1, 0),  ivec2(1, 1)
      );

      vec4 resolveCascade(const int ci) {
        ivec3 coord = ivec3(gl_FragCoord.xy, ci);
        vec4 current = texelFetch(inputBuffer, coord, 0);
        if (uHistoryValid < 0.5) return current;

        ivec2 dims = textureSize(inputBuffer, 0).xy - ivec2(1);
        vec4 closest = vec4(1e7, 0.0, 0.0, 0.0);
        for (int i = 0; i < 9; ++i) {
          ivec2 tc = clamp(coord.xy + nOff[i], ivec2(0), dims);
          vec4 nb = texelFetch(inputBuffer, ivec3(tc, ci + ${cascadeCount}), 0);
          if (nb.r < closest.r) closest = nb;
        }

        vec2 prevUv = vUv - closest.gb * texelSize;
        if (prevUv.x < 0.0 || prevUv.x > 1.0 || prevUv.y < 0.0 || prevUv.y > 1.0) {
          return current;
        }

        vec4 history = texture(historyBuffer, vec3(prevUv, float(ci)));
        vec4 m1 = current;
        vec4 m2 = current * current;
        for (int i = 0; i < 8; ++i) {
          ivec2 tc = clamp(coord.xy + varianceOffsets8[i], ivec2(0), dims);
          vec4 nb = texelFetch(inputBuffer, ivec3(tc, ci), 0);
          m1 += nb;
          m2 += nb * nb;
        }
        vec4 mean = m1 / 9.0;
        vec4 std = sqrt(max(m2 / 9.0 - mean * mean, vec4(0.0))) * varianceGamma;
        vec4 clipped = clipAABB(mean, history, mean - std, mean + std);
        return mix(clipped, current, temporalAlpha);
      }

      void main() {
      ${dispatchLines.join('\n      ')}
      }
    `,
  });
}

// ============================================================================
// 2. Primary Weather-Volume Clouds Raymarch Material (MRT: Color + DepthVelocity)
// ============================================================================
function buildCloudsMaterial(sharedUniforms, atmoUniforms) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...sharedUniforms,
      ...atmoUniforms,

      depthBuffer: { value: null },
      uCamWorldPos: { value: new THREE.Vector3() },
      uViewMatrix: { value: new THREE.Matrix4() },
      inverseProjectionMatrix: { value: new THREE.Matrix4() },
      inverseViewMatrix: { value: new THREE.Matrix4() },
      reprojectionMatrix: { value: new THREE.Matrix4() },
      cameraNear: { value: 0.25 },
      cameraFar: { value: 2200.0 },
      shadowNear: { value: 10.0 },
      cameraHeight: { value: 2.0 },
      temporalJitter: { value: new THREE.Vector2() },
      targetUvScale: { value: new THREE.Vector2(1, 1) },
      mipLevelScale: { value: 0.25 },

      // Scattering & multi-scattering
      scatterAnisotropy: { value: new THREE.Vector2(0.7, -0.2) },
      scatterAnisotropyMix: { value: 0.5 },
      multiScatteringOctaves: { value: 8 },
      skyIrradianceScale: { value: 1.05 },
      groundIrradianceScale: { value: 0.9 },
      powderScale: { value: 0.8 },
      powderExponent: { value: 150.0 },
      uEnableGroundIrradiance: { value: 1.0 },
      uEnableHaze: { value: 1.0 },

      // Primary march
      maxIterationCount: { value: 280 },
      minStepSize: { value: 60.0 },
      maxStepSize: { value: 1000.0 },
      maxRayDistance: { value: 180000.0 },
      perspectiveStepScale: { value: 1.014 },

      // Secondary march
      maxIterationCountToSun: { value: 2 },
      maxIterationCountToGround: { value: 1 },
      minSecondaryStepSize: { value: 110.0 },
      secondaryStepScale: { value: 2.0 },

      // Beer shadow map cascades
      shadowBuffer: { value: null },
      shadowTexelSize: { value: new THREE.Vector2(1 / 256, 1 / 256) },
      shadowIntervals: { value: Array.from({ length: 4 }, () => new THREE.Vector2()) },
      shadowMatrices: { value: Array.from({ length: 4 }, () => new THREE.Matrix4()) },
      shadowCascadeCount: { value: 3 },
      shadowFar: { value: 100000.0 },
      maxShadowFilterRadius: { value: 6.0 },

      // Haze
      hazeDensityScale: { value: 2.2e-5 },
      hazeExponent: { value: 1e-3 },
      hazeScatteringCoefficient: { value: 0.9 },
      hazeAbsorptionCoefficient: { value: 0.5 },

      // Diving weather & atmosphere integration
      uCloudExposure: { value: 8.2 },
      uStorm: { value: 0.0 },
      uForestDrive: { value: 0.0 },
      uCoastalTrail: { value: 0.0 },
      uLightning: { value: 0.0 },
      uBoltDir: { value: new THREE.Vector3(0, 0.3, -1).normalize() },
      uCloudTint: { value: new THREE.Vector3(1.0, 1.0, 1.0) },
      uDebugMode: { value: 0 }, // 0=final, 1=weather, 2=frontDepth, 3=shadowMap
    },
    vertexShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;

      ${COMMON_MATH_GLSL}
      ${BRUNETON_ATMOSPHERE_GLSL}

      uniform mat4 inverseProjectionMatrix;
      uniform mat4 inverseViewMatrix;
      uniform vec3 uCamWorldPos;
      uniform float bottomRadius;
      uniform vec3 sunDirection;
      uniform float minHeight;
      uniform float maxHeight;

      out vec2 vUv;
      out vec3 vCameraDirection;
      out vec3 vRayDirection;
      out vec3 vGroundSunIrr;
      out vec3 vGroundSkyIrr;
      out vec3 vMinSunIrr;
      out vec3 vMinSkyIrr;
      out vec3 vMaxSunIrr;
      out vec3 vMaxSkyIrr;

      void main() {
        vUv = position.xy * 0.5 + 0.5;
        vec4 viewPos = inverseProjectionMatrix * vec4(position, 1.0);
        vec4 worldDir = inverseViewMatrix * vec4(viewPos.xyz, 0.0);
        vCameraDirection = normalize((inverseViewMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
        vRayDirection = worldDir.xyz;

        vec3 camPlanet = uCamWorldPos + vec3(0.0, bottomRadius, 0.0);
        vGroundSunIrr = GetSunAndSkyIrradianceForParticle(
          camPlanet * METER_TO_LENGTH_UNIT,
          sunDirection,
          vGroundSkyIrr
        );
        vec3 surfN = normalize(camPlanet);
        vec2 radiiKm = (bottomRadius + vec2(minHeight, maxHeight)) * METER_TO_LENGTH_UNIT;
        vMinSunIrr = GetSunAndSkyIrradianceForParticle(surfN * radiiKm.x, sunDirection, vMinSkyIrr);
        vMaxSunIrr = GetSunAndSkyIrradianceForParticle(surfN * radiiKm.y, sunDirection, vMaxSkyIrr);

        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;
      precision highp sampler2DArray;

      ${COMMON_MATH_GLSL}
      ${BRUNETON_ATMOSPHERE_GLSL}
      ${CLOUDS_VOLUME_GLSL}

      uniform sampler2D depthBuffer;
      uniform vec3 uCamWorldPos;
      uniform mat4 uViewMatrix;
      uniform mat4 reprojectionMatrix;
      uniform float cameraNear;
      uniform float cameraFar;
      uniform float shadowNear;
      uniform float cameraHeight;
      uniform vec2 temporalJitter;
      uniform vec2 targetUvScale;
      uniform float mipLevelScale;

      uniform vec2 scatterAnisotropy;
      uniform float scatterAnisotropyMix;
      uniform int multiScatteringOctaves;
      uniform float skyIrradianceScale;
      uniform float groundIrradianceScale;
      uniform float powderScale;
      uniform float powderExponent;
      uniform float uEnableGroundIrradiance;
      uniform float uEnableHaze;

      uniform int maxIterationCount;
      uniform float minStepSize;
      uniform float maxStepSize;
      uniform float maxRayDistance;
      uniform float perspectiveStepScale;

      uniform int maxIterationCountToSun;
      uniform int maxIterationCountToGround;
      uniform float minSecondaryStepSize;
      uniform float secondaryStepScale;

      uniform sampler2DArray shadowBuffer;
      uniform vec2 shadowTexelSize;
      uniform vec2 shadowIntervals[4];
      uniform mat4 shadowMatrices[4];
      uniform int shadowCascadeCount;
      uniform float shadowFar;
      uniform float maxShadowFilterRadius;

      uniform float hazeDensityScale;
      uniform float hazeExponent;
      uniform float hazeScatteringCoefficient;
      uniform float hazeAbsorptionCoefficient;

      uniform float uCloudExposure;
      uniform float uStorm;
      uniform float uForestDrive;
      uniform float uCoastalTrail;
      uniform float uLightning;
      uniform vec3 uBoltDir;
      uniform vec3 uCloudTint;
      uniform int uDebugMode;

      in vec2 vUv;
      in vec3 vCameraDirection;
      in vec3 vRayDirection;
      in vec3 vGroundSunIrr;
      in vec3 vGroundSkyIrr;
      in vec3 vMinSunIrr;
      in vec3 vMinSkyIrr;
      in vec3 vMaxSunIrr;
      in vec3 vMaxSkyIrr;

      layout(location = 0) out vec4 outputColor;
      layout(location = 1) out vec4 outputDepthVelocity;

      float viewZToOrthoDepth(const float viewZ, const float near, const float far) {
        return (viewZ + near) / (near - far);
      }

      float perspDepthToViewZ(const float depth, const float near, const float far) {
        return (near * far) / ((far - near) * depth - far);
      }

      int getFadedCascadeIndex(const vec3 worldPosition, const float jitter) {
        vec4 vp = uViewMatrix * vec4(worldPosition, 1.0);
        float depth = viewZToOrthoDepth(vp.z, shadowNear, shadowFar);
        int nextIdx = -1;
        int prevIdx = -1;
        float alpha = 1.0;
        for (int i = 0; i < 4; ++i) {
          if (i >= shadowCascadeCount) break;
          vec2 iv = shadowIntervals[i];
          float center = 0.5 * (iv.x + iv.y);
          float closest = depth < center ? iv.x : iv.y;
          float margin = closest * closest * 0.5;
          iv += margin * vec2(-0.5, 0.5);
          if (i < shadowCascadeCount - 1) {
            if (depth >= iv.x && depth < iv.y) {
              prevIdx = nextIdx;
              nextIdx = i;
              alpha = saturate(min(depth - iv.x, iv.y - depth) / max(margin, 1e-5));
            }
          } else {
            if (depth >= iv.x) {
              prevIdx = nextIdx;
              nextIdx = i;
              alpha = saturate((depth - iv.x) / max(margin, 1e-5));
            }
          }
        }
        return jitter <= alpha ? nextIdx : prevIdx;
      }

      float readShadowOpticalDepth(
        const vec2 uv,
        const float distanceToTop,
        const float distanceOffset,
        const int ci
      ) {
        vec4 sh = texture(shadowBuffer, vec3(uv, float(ci)));
        float distToFront = max(0.0, distanceToTop - distanceOffset - sh.r);
        return min(sh.b + sh.a, sh.g * distToFront);
      }

      float sampleShadowOpticalDepth(
        const vec3 worldPos,
        const float distanceOffset,
        const float radius,
        const float jitter
      ) {
        float distToTop = raySphereSecondIntersectionWorld(worldPos, sunDirection, bottomRadius, shadowTopHeight);
        if (distToTop <= 0.0) return 0.0;
        int ci = getFadedCascadeIndex(worldPos, jitter);
        if (ci < 0) return 0.0;

        vec4 clip = shadowMatrices[ci] * vec4(worldPos, 1.0);
        clip /= max(abs(clip.w), 1e-6) * (clip.w < 0.0 ? -1.0 : 1.0);
        vec2 uv = clip.xy * 0.5 + 0.5;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;

        if (radius < 0.1) {
          return readShadowOpticalDepth(uv, distToTop, distanceOffset, ci);
        }
        float phi = interleavedGradientNoise(gl_FragCoord.xy + temporalJitter * resolution) * PI2;
        float sum = 0.0;
        for (int i = 0; i < 6; ++i) {
          vec2 off = vogelDisk(i, 6, phi);
          sum += readShadowOpticalDepth(uv + off * radius * shadowTexelSize, distToTop, distanceOffset, ci);
        }
        return sum / 6.0;
      }

      vec2 henyeyGreenstein(const vec2 g, const float cosTheta) {
        vec2 g2 = g * g;
        return RECIPROCAL_PI4 * ((1.0 - g2) / max(vec2(1e-7), pow(1.0 + g2 - 2.0 * g * cosTheta, vec2(1.5))));
      }

      float phaseFunction(const float cosTheta, const float attenuation) {
        vec2 weights = vec2(1.0 - scatterAnisotropyMix, scatterAnisotropyMix);
        return dot(henyeyGreenstein(scatterAnisotropy * attenuation, cosTheta), weights);
      }

      float marchOpticalDepth(
        const vec3 worldOrigin,
        const vec3 rayDir,
        const int maxIter,
        const float mipLevel,
        const float jitter,
        out float rayDistance
      ) {
        rayDistance = 0.0;
        int iterCount = int(max(0.0, remap(mipLevel, 0.0, 1.0, float(maxIter + 1), 1.0) - jitter));
        if (iterCount <= 0) return 0.45;
        float stepSize = minSecondaryStepSize / float(iterCount);
        float nextDist = stepSize * jitter;
        float od = 0.0;
        for (int i = 0; i < 4; ++i) {
          if (i >= iterCount) break;
          rayDistance = nextDist;
          vec3 p = worldOrigin + rayDistance * rayDir;
          vec2 uv = getGlobeUvFromWorld(p);
          float h = worldHeightAbovePlanet(p, bottomRadius);
          WeatherSample wx = sampleWeather(uv, h, mipLevel, false);
          MediaSample md = sampleMedia(wx, p, uv, mipLevel, jitter);
          od += md.extinction * stepSize;
          nextDist += stepSize;
          stepSize *= secondaryStepScale;
        }
        return od;
      }

      float approximateMultipleScattering(const float opticalDepth, const float cosTheta) {
        vec3 coeffs = vec3(1.0);
        const vec3 atten = vec3(0.5, 0.5, 0.5);
        float sc = 0.0;
        for (int i = 0; i < 8; ++i) {
          if (i >= multiScatteringOctaves) break;
          float bl = exp(-opticalDepth * coeffs.y);
          sc += coeffs.x * bl * phaseFunction(cosTheta, coeffs.z);
          coeffs *= atten;
        }
        return sc;
      }

      vec3 getCloudsSunSkyIrr(const float height, out vec3 skyIrr) {
        float a = remapClamped(height, minHeight, maxHeight);
        skyIrr = mix(vMinSkyIrr, vMaxSkyIrr, a);
        return mix(vMinSunIrr, vMaxSunIrr, a);
      }

      vec3 approximateGroundBounce(
        const vec3 worldPos,
        const vec3 surfN,
        const float mipLevel,
        const float jitter
      ) {
        float dummyD;
        float odGround = marchOpticalDepth(worldPos, -surfN, maxIterationCountToGround, mipLevel, jitter, dummyD);
        const float groundAlbedo = 0.28;
        vec3 groundIrr = vGroundSkyIrr + (1.0 - coverage) * vGroundSunIrr;
        return groundAlbedo * RECIPROCAL_PI * groundIrr * exp(-odGround);
      }

      vec4 marchClouds(
        const vec3 rayOriginWorld,
        const vec3 rayDir,
        const vec2 rayNearFar,
        const float cosTheta,
        const float jitter,
        const float rayStartTexelsPerPixel,
        out float frontDepth
      ) {
        vec3 radianceIntegral = vec3(0.0);
        float transmittanceIntegral = 1.0;
        float weightedDistSum = 0.0;
        float transmittanceSum = 0.0;

        float maxMarchDist = rayNearFar.y - rayNearFar.x;
        float stepSize = minStepSize + (perspectiveStepScale - 1.0) * rayNearFar.x;
        float rayDistance = stepSize * jitter * 2.0;

        float boltAlign = uLightning > 0.002 ? pow(max(dot(rayDir, uBoltDir), 0.0), 5.0) : 0.0;

        for (int i = 0; i < 400; ++i) {
          if (i >= maxIterationCount || rayDistance > maxMarchDist) break;

          vec3 worldPos = rayOriginWorld + rayDistance * rayDir;
          float height = worldHeightAbovePlanet(worldPos, bottomRadius);
          float mipLevel = log2(max(1.0, rayStartTexelsPerPixel + rayDistance * 1e-5));

          // Skip packed complementary empty gaps between cloud layers
          if (insideLayerIntervals(height)) {
            stepSize *= perspectiveStepScale;
            rayDistance += mix(stepSize, maxStepSize, min(1.0, mipLevel));
            continue;
          }

          vec2 uv = getGlobeUvFromWorld(worldPos);
          WeatherSample weather = sampleWeather(uv, height, mipLevel, false);

          if (!any(greaterThan(weather.density, vec4(minDensity)))) {
            stepSize *= perspectiveStepScale;
            rayDistance += mix(stepSize, maxStepSize, min(1.0, mipLevel));
            continue;
          }

          MediaSample media = sampleMedia(weather, worldPos, uv, mipLevel, jitter);

          if (media.extinction > minExtinction) {
            vec3 skyIrr;
            vec3 sunIrr = getCloudsSunSkyIrr(height, skyIrr);
            vec3 surfN = worldSurfaceNormal(worldPos, bottomRadius);

            float sunRayDist = 0.0;
            float opticalDepth = marchOpticalDepth(
              worldPos,
              sunDirection,
              maxIterationCountToSun,
              mipLevel,
              jitter,
              sunRayDist
            );

            if (height < shadowTopHeight) {
              float pcfRadius = maxShadowFilterRadius * remapClamped(dot(sunDirection, surfN), 0.1, 0.0);
              opticalDepth += sampleShadowOpticalDepth(worldPos, sunRayDist, pcfRadius, jitter);
            }

            vec3 radiance = sunIrr * approximateMultipleScattering(opticalDepth, cosTheta);

            if (uEnableGroundIrradiance > 0.5 && height < shadowTopHeight && mipLevel < 0.5) {
              radiance += approximateGroundBounce(worldPos, surfN, mipLevel, jitter) * RECIPROCAL_PI4 * groundIrradianceScale;
            }

            float skyGrad = dot(weather.heightFraction * 0.5 + 0.5, media.weight);
            radiance += skyIrr * RECIPROCAL_PI4 * skyGrad * skyIrradianceScale;

            // Real-time internal storm lightning illumination bursting through cumulonimbus volume
            if (uLightning > 0.002 && uStorm > 0.05) {
              float flashCore = 0.16 + 1.45 * boltAlign;
              float flashAtten = 0.35 + 0.65 * exp(-opticalDepth * 0.18);
              radiance += vec3(0.18, 0.24, 0.34) * uLightning * uStorm * flashCore * flashAtten;
            }

            radiance *= media.scattering;
            radiance *= 1.0 - powderScale * exp(-media.extinction * powderExponent);

            // Energy-conserving analytical integration (Frostbite 5.6.3)
            float stepT = exp(-media.extinction * stepSize);
            float clampedExt = max(media.extinction, 1e-7);
            vec3 stepScatter = (radiance - radiance * stepT) / clampedExt;
            radianceIntegral += transmittanceIntegral * stepScatter;
            transmittanceIntegral *= stepT;

            weightedDistSum += rayDistance * transmittanceIntegral;
            transmittanceSum += transmittanceIntegral;
          }

          if (transmittanceIntegral <= minTransmittance) break;

          stepSize *= perspectiveStepScale;
          rayDistance += stepSize;
        }

        frontDepth = transmittanceSum > 0.0 ? weightedDistSum / transmittanceSum : -1.0;
        float alpha = remapClamped(1.0 - transmittanceIntegral, 0.0, 1.0 - minTransmittance);
        return vec4(radianceIntegral, alpha);
      }

      vec4 approximateHaze(
        const vec3 worldOrigin,
        const vec3 rayDir,
        const float maxDist,
        const float cosTheta
      ) {
        float modulation = remapClamped(coverage, 0.2, 0.4);
        if (cameraHeight * modulation < 0.0) return vec4(0.0);
        float density = modulation * hazeDensityScale * exp(-max(cameraHeight, 0.0) * hazeExponent);
        if (density < 1e-7) return vec4(0.0);

        vec3 nOrigin = worldSurfaceNormal(worldOrigin, bottomRadius);
        vec3 planetO = worldOrigin + vec3(0.0, bottomRadius, 0.0);
        vec3 nHoriz = (planetO - dot(planetO, rayDir) * rayDir) / bottomRadius;
        float a = remapClamped(dot(nOrigin, nHoriz), 0.9, 1.0);
        vec3 normal = normalize(mix(nOrigin, nHoriz, a));

        float angle = max(dot(normal, rayDir), 1e-5);
        float exponent = angle * hazeExponent;
        float linearTerm = density / max(hazeExponent * angle, 1e-8);
        float opticalDepth = (1.0 - exp(-maxDist * exponent)) * linearTerm;
        float alpha = saturate(1.0 - exp(-opticalDepth));

        vec3 inscatter = vGroundSunIrr * phaseFunction(cosTheta, 1.0) * alpha
          + vGroundSkyIrr * RECIPROCAL_PI4 * skyIrradianceScale * alpha;
        inscatter *= hazeScatteringCoefficient / (hazeAbsorptionCoefficient + hazeScatteringCoefficient);
        return vec4(inscatter, alpha);
      }

      float getRayDistanceToScene(const vec3 rayDir) {
        vec2 duv = clamp(vUv * targetUvScale + temporalJitter, vec2(0.0005), vec2(0.9995));
        float depth = texture(depthBuffer, duv).r;
        if (depth < 1.0 - 1e-6) {
          float viewZ = perspDepthToViewZ(depth, cameraNear, cameraFar);
          return -viewZ / max(dot(rayDir, vCameraDirection), 1e-4);
        }
        return -1.0;
      }

      void main() {
        if (uDebugMode == 3) {
          vec4 coord = vec4(vUv, vUv - 0.5) * 2.0;
          vec4 sh = vec4(0.0);
          if (vUv.y > 0.5) {
            sh = vUv.x < 0.5 ? texture(shadowBuffer, vec3(coord.xw, 0.0))
              : (shadowCascadeCount > 1 ? texture(shadowBuffer, vec3(coord.zw, 1.0)) : vec4(0.0));
          } else if (vUv.x < 0.5 && shadowCascadeCount > 2) {
            sh = texture(shadowBuffer, vec3(coord.xy, 2.0));
          }
          outputColor = vec4((sh.rgb + vec3(0.0, 0.0, sh.a)) * vec3(1e-5, 10.0, 0.05), 1.0);
          outputDepthVelocity = vec4(0.0);
          return;
        }

        vec3 rayDir = normalize(vRayDirection);
        float cosTheta = dot(sunDirection, rayDir);

        bool hitsGround = rayIntersectsGroundWorld(uCamWorldPos, rayDir, bottomRadius);
        vec4 tFirst, tSecond;
        raySphereIntersectionsWorld(
          uCamWorldPos,
          rayDir,
          bottomRadius,
          vec4(0.0, minHeight, maxHeight, shadowTopHeight),
          tFirst,
          tSecond
        );

        vec2 rayNearFar;
        if (cameraHeight < minHeight) {
          if (hitsGround) {
            rayNearFar = vec2(-1.0);
          } else {
            rayNearFar = vec2(tSecond.y, min(tSecond.z, maxRayDistance));
          }
        } else if (cameraHeight < maxHeight) {
          rayNearFar = hitsGround ? vec2(cameraNear, tFirst.y) : vec2(cameraNear, min(tSecond.z, maxRayDistance));
        } else {
          rayNearFar = vec2(tFirst.z, hitsGround ? tFirst.y : min(tSecond.z, maxRayDistance));
        }

        float sceneDist = getRayDistanceToScene(rayDir);
        if (sceneDist >= 0.0) {
          rayNearFar.y = min(rayNearFar.y, sceneDist);
        }

        bool noCloudInterval = any(lessThan(rayNearFar, vec2(0.0))) || (rayNearFar.y <= rayNearFar.x);
        float stbn = getSTBN();

        vec4 color = vec4(0.0);
        float frontDepth = rayNearFar.y;
        vec4 depthVelocity = vec4(1e6, 0.0, 0.0, 0.0);

        if (!noCloudInterval) {
          vec3 rayOrigin = uCamWorldPos + rayNearFar.x * rayDir;
          vec2 globeUv = getGlobeUvFromWorld(rayOrigin);

          if (uDebugMode == 1) {
            vec4 wxTex = texture(localWeatherTexture, globeUv * localWeatherRepeat + localWeatherOffset);
            outputColor = vec4(wxTex.rgb, 1.0);
            outputDepthVelocity = vec4(rayNearFar.x, 0.0, 0.0, 0.0);
            return;
          }

          float mipLevel = getMipLevel(globeUv * localWeatherRepeat) * mipLevelScale;
          mipLevel = mix(0.0, mipLevel, min(1.0, 0.2 * max(cameraHeight, 0.0) / max(maxHeight, 1.0)));

          float marchedFrontDepth;
          color = marchClouds(
            rayOrigin,
            rayDir,
            rayNearFar,
            cosTheta,
            stbn,
            pow(2.0, mipLevel),
            marchedFrontDepth
          );

          if (marchedFrontDepth >= 0.0) {
            frontDepth = rayNearFar.x + marchedFrontDepth;
          }

          if (uDebugMode == 2) {
            outputColor = vec4(vec3(saturate(frontDepth / maxRayDistance)), 1.0);
            outputDepthVelocity = vec4(frontDepth, 0.0, 0.0, 0.0);
            return;
          }

          // Bruneton physical aerial perspective attenuation & inscatter on cloud layer
          if (color.a > 1e-4) {
            vec3 camPlanetKm = (uCamWorldPos + vec3(0.0, bottomRadius, 0.0)) * METER_TO_LENGTH_UNIT;
            vec3 frontPlanetKm = (uCamWorldPos + frontDepth * rayDir + vec3(0.0, bottomRadius, 0.0)) * METER_TO_LENGTH_UNIT;
            vec3 atmoTrans;
            vec3 atmoInscatter = GetSkyRadianceToPoint(camPlanetKm, frontPlanetKm, 0.0, sunDirection, atmoTrans);
            // Soften aerial inscatter slightly in heavy Storm Passage so storm clouds stay brooding & crisp
            float inscatterScale = mix(1.0, 0.28, uStorm);
            color.rgb = color.rgb * atmoTrans + atmoInscatter * color.a * inscatterScale;
          }

          // Smooth horizon melt right near 0..2.2° elevation when below clouds so distant decks never hard-clip at sea horizon
          if (cameraHeight < minHeight) {
            float horizMelt = smoothstep(0.002, 0.036, rayDir.y);
            color *= horizMelt;
          }

          // World-space velocity for temporal resolve (zero 6.36e6 precision cancellation!)
          vec3 frontWorld = uCamWorldPos + frontDepth * rayDir;
          vec4 prevClip = reprojectionMatrix * vec4(frontWorld, 1.0);
          prevClip /= max(abs(prevClip.w), 1e-6) * (prevClip.w < 0.0 ? -1.0 : 1.0);
          vec2 prevUv = prevClip.xy * 0.5 + 0.5;
          vec2 velocity = (vUv - prevUv) * resolution;
          depthVelocity = vec4(frontDepth, velocity, 0.0);
        }

        // Subtle low-altitude cloud-base atmospheric haze (disabled inside storm where stormMist handles horizon)
        if (uEnableHaze > 0.5 && uStorm < 0.65 && !hitsGround && sceneDist < 0.0 && cameraHeight < minHeight) {
          float hazeFar = min(frontDepth > 0.0 ? frontDepth : maxRayDistance, 90000.0);
          vec4 hz = approximateHaze(uCamWorldPos, rayDir, max(hazeFar, 0.0), cosTheta);
          hz *= smoothstep(0.002, 0.04, rayDir.y) * (1.0 - smoothstep(0.14, 0.42, rayDir.y)) * (1.0 - uStorm / 0.65) * 0.42;
          color.rgb = mix(color.rgb, hz.rgb, hz.a);
          color.a = color.a * (1.0 - hz.a) + hz.a;
        }

        // Calibrate photometric radiance into diving's linear HDR lighting scale + preset harmony tint
        color.rgb = max(color.rgb, vec3(0.0)) * uCloudExposure * uCloudTint;
        color.a = saturate(color.a);

        outputColor = color;
        outputDepthVelocity = depthVelocity;
      }
    `,
  });
}

// ============================================================================
// 3. Temporal Upscale & Variance-Clipped Resolve Material (4x4 Bayer Schedule)
// ============================================================================
function buildResolveMaterial() {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      colorBuffer: { value: null },
      depthVelocityBuffer: { value: null },
      colorHistoryBuffer: { value: null },
      texelSize: { value: new THREE.Vector2(1 / 1280, 1 / 720) },
      frame: { value: 0 },
      jitterOffset: { value: new THREE.Vector2() },
      varianceGamma: { value: 2.0 },
      temporalAlpha: { value: 0.1 },
      uTemporalUpscale: { value: 1.0 },
      uHistoryValid: { value: 0.0 },
    },
    vertexShader: FULLSCREEN_VS,
    fragmentShader: /* glsl */ `
      precision highp float;

      ${VARIANCE_CLIP_GLSL}

      uniform sampler2D colorBuffer;
      uniform sampler2D depthVelocityBuffer;
      uniform sampler2D colorHistoryBuffer;
      uniform vec2 texelSize;
      uniform int frame;
      uniform vec2 jitterOffset;
      uniform float varianceGamma;
      uniform float temporalAlpha;
      uniform float uTemporalUpscale;
      uniform float uHistoryValid;

      in vec2 vUv;
      layout(location = 0) out vec4 outputColor;

      const ivec2 nOff[9] = ivec2[9](
        ivec2(-1, -1), ivec2(-1, 0), ivec2(-1, 1),
        ivec2(0, -1),  ivec2(0, 0),  ivec2(0, 1),
        ivec2(1, -1),  ivec2(1, 0),  ivec2(1, 1)
      );

      const ivec4 bayerIndices[4] = ivec4[4](
        ivec4(0, 12, 3, 15),
        ivec4(8, 4, 11, 7),
        ivec4(2, 14, 1, 13),
        ivec4(10, 6, 9, 5)
      );

      vec4 varianceClipUV(const vec2 uv, const vec4 current, const vec4 history, const float gamma) {
        vec2 lowTexel = 1.0 / vec2(max(textureSize(colorBuffer, 0), ivec2(1)));
        vec4 m1 = current;
        vec4 m2 = current * current;
        for (int i = 0; i < 4; ++i) {
          vec4 nb = texture(colorBuffer, clamp(uv + vec2(varianceOffsets4[i]) * lowTexel, vec2(0.001), vec2(0.999)));
          m1 += nb;
          m2 += nb * nb;
        }
        vec4 mean = m1 * 0.2;
        vec4 std = sqrt(max(m2 * 0.2 - mean * mean, vec4(0.0))) * gamma;
        return clipAABB(mean, history, mean - std, mean + std);
      }

      void main() {
        ivec2 coord = ivec2(gl_FragCoord.xy);
        ivec2 lowDims = max(textureSize(colorBuffer, 0), ivec2(1));

        if (uTemporalUpscale > 0.5) {
          ivec2 lowCoord = min(coord / 4, lowDims - ivec2(1));
          int bayerVal = bayerIndices[coord.x & 3][coord.y & 3];
          bool isCurrentPixel = (bayerVal == (frame & 15));

          vec2 unjitteredUv = clamp((vec2(coord) + 0.5 - jitterOffset) * texelSize, vec2(0.001), vec2(0.999));
          vec4 currentColor = texture(colorBuffer, unjitteredUv);

          if (uHistoryValid < 0.5) {
            outputColor = currentColor;
            return;
          }
          if (isCurrentPixel) {
            outputColor = texelFetch(colorBuffer, lowCoord, 0);
            return;
          }

          vec2 lowTexel = 1.0 / vec2(lowDims);
          vec4 closest = vec4(1e7, 0.0, 0.0, 0.0);
          for (int i = 0; i < 9; ++i) {
            vec4 nb = texture(depthVelocityBuffer, clamp(unjitteredUv + vec2(nOff[i]) * lowTexel, vec2(0.001), vec2(0.999)));
            if (nb.r < closest.r) closest = nb;
          }

          vec2 prevUv = vUv - closest.gb * texelSize;
          if (prevUv.x < 0.0 || prevUv.x > 1.0 || prevUv.y < 0.0 || prevUv.y > 1.0) {
            outputColor = currentColor;
            return;
          }

          vec4 historyColor = texture(colorHistoryBuffer, prevUv);
          outputColor = varianceClipUV(vUv, currentColor, historyColor, varianceGamma);
        } else {
          vec4 currentColor = texelFetch(colorBuffer, min(coord, lowDims - ivec2(1)), 0);
          if (uHistoryValid < 0.5) {
            outputColor = currentColor;
            return;
          }
          vec4 closest = vec4(1e7, 0.0, 0.0, 0.0);
          for (int i = 0; i < 9; ++i) {
            ivec2 tc = clamp(coord + nOff[i], ivec2(0), lowDims - ivec2(1));
            vec4 nb = texelFetch(depthVelocityBuffer, tc, 0);
            if (nb.r < closest.r) closest = nb;
          }
          vec2 prevUv = vUv - closest.gb * texelSize;
          if (prevUv.x < 0.0 || prevUv.x > 1.0 || prevUv.y < 0.0 || prevUv.y > 1.0) {
            outputColor = currentColor;
            return;
          }
          vec4 historyColor = texture(colorHistoryBuffer, prevUv);
          vec4 clipped = varianceClipUV(vUv, currentColor, historyColor, 1.0);
          outputColor = mix(clipped, currentColor, temporalAlpha);
        }
      }
    `,
  });
}

// ============================================================================
// 4. Full-Resolution Depth-Aware Premultiplied Composite Material
// (Guarantees pixel-perfect silhouettes around boat masts, trees & glacier peaks!)
// ============================================================================
function buildCompositeMaterial() {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uCloudsTex: { value: null },
      uSceneDepth: { value: null },
      uInvProj: { value: new THREE.Matrix4() },
      uInvView: { value: new THREE.Matrix4() },
      uCamWorldPos: { value: new THREE.Vector3() },
      uCamNear: { value: 0.25 },
      uCamFar: { value: 2200.0 },
      uMinCloudHeight: { value: 750.0 },
      uBottomRadius: { value: BOTTOM_RADIUS },
      uOpacity: { value: 1.0 },
    },
    vertexShader: FULLSCREEN_VS,
    fragmentShader: /* glsl */ `
      precision highp float;

      ${COMMON_MATH_GLSL}

      uniform sampler2D uCloudsTex;
      uniform sampler2D uSceneDepth;
      uniform mat4 uInvProj;
      uniform mat4 uInvView;
      uniform vec3 uCamWorldPos;
      uniform float uCamNear;
      uniform float uCamFar;
      uniform float uMinCloudHeight;
      uniform float uBottomRadius;
      uniform float uOpacity;

      in vec2 vUv;
      layout(location = 0) out vec4 fragColor;

      void main() {
        vec4 clouds = texture(uCloudsTex, vUv);
        if (any(isnan(clouds)) || any(isinf(clouds))) {
          fragColor = vec4(0.0);
          return;
        }
        clouds.rgb = max(clouds.rgb, vec3(0.0));
        clouds.a = saturate(clouds.a);
        if (clouds.a < 1e-4) {
          fragColor = vec4(0.0);
          return;
        }

        // Exact full-res silhouette rejection: foreground objects (boat masts, trees, island peaks)
        // closer than the cloud base altitude never pick up quarter-res edge halos!
        float depth = texture(uSceneDepth, vUv).r;
        if (depth < 0.99995) {
          vec4 ndc = vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
          vec4 viewP = uInvProj * ndc;
          float invW = 1.0 / (max(abs(viewP.w), 1e-5) * (viewP.w < 0.0 ? -1.0 : 1.0));
          vec3 worldHit = (uInvView * (viewP * invW)).xyz;
          float hitDist = length(worldHit - uCamWorldPos);
          vec3 rd = (worldHit - uCamWorldPos) / max(hitDist, 1e-4);
          float camH = worldHeightAbovePlanet(uCamWorldPos, uBottomRadius);
          if (camH < uMinCloudHeight) {
            float tCloudBase = raySphereSecondIntersectionWorld(uCamWorldPos, rd, uBottomRadius, uMinCloudHeight);
            if (tCloudBase < 0.0 || hitDist <= tCloudBase + 15.0) {
              fragColor = vec4(0.0);
              return;
            }
            float soft = smoothstep(tCloudBase, tCloudBase + 180.0, hitDist);
            clouds *= soft;
          }
        }

        fragColor = clouds * uOpacity;
      }
    `,
  });
}

// ============================================================================
// 5. Live Panoramic Volumetric Cloud Hemisphere Map (256x128 HalfFloat)
// Feeds REAL live 3D volumetric clouds into ocean reflections & Snell's Window!
// ============================================================================
function buildEnvHemisphereMaterial(sharedUniforms, atmoUniforms) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      ...sharedUniforms,
      ...atmoUniforms,
      uCamWorldPos: { value: new THREE.Vector3() },
      uEnvSteps: { value: 28 },
      uCloudExposure: { value: 8.2 },
      uStorm: { value: 0.0 },
      uLightning: { value: 0.0 },
      uBoltDir: { value: new THREE.Vector3(0, 0.3, -1).normalize() },
      uCloudTint: { value: new THREE.Vector3(1.0, 1.0, 1.0) },
      skyIrradianceScale: { value: 1.05 },
      powderScale: { value: 0.8 },
      powderExponent: { value: 150.0 },
      scatterAnisotropy: { value: new THREE.Vector2(0.7, -0.2) },
      scatterAnisotropyMix: { value: 0.5 },
    },
    vertexShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;

      ${COMMON_MATH_GLSL}
      ${BRUNETON_ATMOSPHERE_GLSL}

      uniform vec3 uCamWorldPos;
      uniform float bottomRadius;
      uniform vec3 sunDirection;
      uniform float minHeight;
      uniform float maxHeight;

      out vec2 vUv;
      out vec3 vMinSunIrr;
      out vec3 vMinSkyIrr;
      out vec3 vMaxSunIrr;
      out vec3 vMaxSkyIrr;

      void main() {
        vUv = position.xy * 0.5 + 0.5;
        vec3 camPlanet = uCamWorldPos + vec3(0.0, bottomRadius, 0.0);
        vec3 surfN = normalize(camPlanet);
        vec2 radiiKm = (bottomRadius + vec2(minHeight, maxHeight)) * METER_TO_LENGTH_UNIT;
        vMinSunIrr = GetSunAndSkyIrradianceForParticle(surfN * radiiKm.x, sunDirection, vMinSkyIrr);
        vMaxSunIrr = GetSunAndSkyIrradianceForParticle(surfN * radiiKm.y, sunDirection, vMaxSkyIrr);
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;

      ${COMMON_MATH_GLSL}
      ${BRUNETON_ATMOSPHERE_GLSL}
      ${CLOUDS_VOLUME_GLSL}

      uniform vec3 uCamWorldPos;
      uniform int uEnvSteps;
      uniform float uCloudExposure;
      uniform float uStorm;
      uniform float uLightning;
      uniform vec3 uBoltDir;
      uniform vec3 uCloudTint;
      uniform float skyIrradianceScale;
      uniform float powderScale;
      uniform float powderExponent;
      uniform vec2 scatterAnisotropy;
      uniform float scatterAnisotropyMix;

      in vec2 vUv;
      in vec3 vMinSunIrr;
      in vec3 vMinSkyIrr;
      in vec3 vMaxSunIrr;
      in vec3 vMaxSkyIrr;

      layout(location = 0) out vec4 fragColor;

      vec2 hg2(const vec2 g, const float cosTheta) {
        vec2 g2 = g * g;
        return RECIPROCAL_PI4 * ((1.0 - g2) / max(vec2(1e-7), pow(1.0 + g2 - 2.0 * g * cosTheta, vec2(1.5))));
      }

      float envPhase(const float cosTheta, const float atten) {
        return dot(hg2(scatterAnisotropy * atten, cosTheta), vec2(1.0 - scatterAnisotropyMix, scatterAnisotropyMix));
      }

      float envMultiScatter(const float od, const float cosTheta) {
        vec3 c = vec3(1.0);
        float sc = 0.0;
        for (int i = 0; i < 6; ++i) {
          sc += c.x * exp(-od * c.y) * envPhase(cosTheta, c.z);
          c *= 0.5;
        }
        return sc;
      }

      void main() {
        // Hemisphere mapping matching surface.frag.glsl:
        // u = atan(d.x, -d.z) / 2pi + 0.5, v = sqrt(clamp(d.y, 0, 1))
        float az = (vUv.x - 0.5) * PI2;
        float y = clamp(vUv.y * vUv.y, 0.002, 0.9999);
        float rXZ = sqrt(max(1.0 - y * y, 0.0));
        vec3 rayDir = vec3(sin(az) * rXZ, y, -cos(az) * rXZ);

        // Anchor reflections at sea-level camera XZ so cloud positions overhead match 1:1
        vec3 camPos = vec3(uCamWorldPos.x, max(uCamWorldPos.y, 2.0), uCamWorldPos.z);
        vec4 tFirst, tSecond;
        raySphereIntersectionsWorld(
          camPos,
          rayDir,
          bottomRadius,
          vec4(0.0, minHeight, maxHeight, shadowTopHeight),
          tFirst,
          tSecond
        );

        float tNear = tSecond.y;
        float tFar = min(tSecond.z, 130000.0);
        if (tNear < 0.0 || tFar <= tNear) {
          fragColor = vec4(0.0);
          return;
        }

        // March primarily across the occupied low/mid cumulus band + cirrus top
        float occupiedTop = max(maxLayerHeights.x, maxLayerHeights.y);
        float tMidEnd = min(raySphereSecondIntersectionWorld(camPos, rayDir, bottomRadius, occupiedTop), tFar);
        float marchLen = max(tMidEnd - tNear, 1.0);
        int steps = max(uEnvSteps, 12);
        float stepSize = marchLen / float(steps);
        float jitter = interleavedGradientNoise(gl_FragCoord.xy);
        float cosTheta = dot(sunDirection, rayDir);
        float boltAlign = uLightning > 0.002 ? pow(max(dot(rayDir, uBoltDir), 0.0), 5.0) : 0.0;

        vec3 radInt = vec3(0.0);
        float transInt = 1.0;
        float frontDist = tNear;
        float wSum = 0.0;
        float dSum = 0.0;

        for (int i = 0; i < 40; ++i) {
          if (i >= steps) break;
          float t = tNear + (float(i) + jitter) * stepSize;
          vec3 wp = camPos + t * rayDir;
          float h = worldHeightAbovePlanet(wp, bottomRadius);
          vec2 uv = getGlobeUvFromWorld(wp);
          WeatherSample wx = sampleWeather(uv, h, 0.5, false);
          if (!any(greaterThan(wx.density, vec4(minDensity)))) continue;

          // Base shape (skip high-freq detail in 256x128 env map to avoid aliasing & save cost)
          vec4 dens = wx.density;
          vec3 sN = worldSurfaceNormal(wp, bottomRadius);
          vec3 evo = -sN * length(localWeatherOffset) * 2e4;
          float shp = texture(shapeTexture, (wp + evo) * shapeRepeat + shapeOffset).r;
          dens = remapClamped(dens, vec4(1.0 - shp) * shapeAmounts, vec4(1.0));
          dens = saturate(dens * densityScales * getLayerDensity(wx.heightFraction));
          float dSumLayer = dens.x + dens.y + dens.z + dens.w;
          float ext = dSumLayer * (scatteringCoefficient + absorptionCoefficient);
          if (ext <= minExtinction) continue;

          // 2-step sun optical depth march for realistic self-shadowing in reflections
          float od = 0.0;
          float sStep = 220.0;
          for (int s = 0; s < 2; ++s) {
            vec3 sp = wp + sunDirection * ((float(s) + 0.5) * sStep);
            float sh = worldHeightAbovePlanet(sp, bottomRadius);
            vec2 suv = getGlobeUvFromWorld(sp);
            WeatherSample swx = sampleWeather(suv, sh, 1.0, false);
            if (any(greaterThan(swx.density, vec4(minDensity)))) {
              float sshp = texture(shapeTexture, (sp + evo) * shapeRepeat + shapeOffset).r;
              vec4 sd = remapClamped(swx.density, vec4(1.0 - sshp) * shapeAmounts, vec4(1.0));
              sd = saturate(sd * densityScales * getLayerDensity(swx.heightFraction));
              od += (sd.x + sd.y + sd.z + sd.w) * (scatteringCoefficient + absorptionCoefficient) * sStep;
            }
            sStep *= 2.4;
          }

          float ha = remapClamped(h, minHeight, maxHeight);
          vec3 sunIrr = mix(vMinSunIrr, vMaxSunIrr, ha);
          vec3 skyIrr = mix(vMinSkyIrr, vMaxSkyIrr, ha);
          vec4 lWeight = dens / max(dSumLayer, 1e-7);
          float skyGrad = dot(wx.heightFraction * 0.5 + 0.5, lWeight);

          vec3 rad = sunIrr * envMultiScatter(od, cosTheta)
            + skyIrr * RECIPROCAL_PI4 * skyGrad * skyIrradianceScale;
          if (uLightning > 0.002 && uStorm > 0.05) {
            rad += vec3(0.18, 0.24, 0.34) * uLightning * uStorm * (0.16 + 1.45 * boltAlign) * (0.35 + 0.65 * exp(-od * 0.18));
          }
          rad *= dSumLayer * scatteringCoefficient;
          rad *= 1.0 - powderScale * exp(-ext * powderExponent);

          float stT = exp(-ext * stepSize);
          radInt += transInt * (rad - rad * stT) / max(ext, 1e-7);
          transInt *= stT;
          dSum += t * transInt;
          wSum += transInt;
          if (transInt <= 0.02) break;
        }

        // Single-sample high cirrus layer (7500-8000m) for sunlit high wisps in reflections
        if (transInt > 0.05 && maxLayerHeights.z > minLayerHeights.z + 1.0) {
          float cMid = 0.5 * (minLayerHeights.z + maxLayerHeights.z);
          float tCir = raySphereSecondIntersectionWorld(camPos, rayDir, bottomRadius, cMid);
          if (tCir > 0.0 && tCir < 140000.0) {
            vec3 cWp = camPos + tCir * rayDir;
            vec2 cUv = getGlobeUvFromWorld(cWp);
            WeatherSample cWx = sampleWeather(cUv, cMid, 0.5, false);
            if (cWx.density.z > minDensity) {
              float cShp = texture(shapeTexture, cWp * shapeRepeat + shapeOffset).r;
              float cd = remapClamped(cWx.density.z, (1.0 - cShp) * shapeAmounts.z, 1.0);
              cd = saturate(cd * densityScales.z * 0.625);
              float cExt = cd * (scatteringCoefficient + absorptionCoefficient);
              if (cExt > 1e-6) {
                float cThick = (maxLayerHeights.z - minLayerHeights.z) / max(rayDir.y, 0.12);
                vec3 cRad = (vMaxSunIrr * envMultiScatter(cExt * 250.0, cosTheta) + vMaxSkyIrr * RECIPROCAL_PI4 * 0.85) * cd * scatteringCoefficient;
                float cT = exp(-cExt * min(cThick, 4000.0));
                radInt += transInt * (cRad - cRad * cT) / max(cExt, 1e-7);
                transInt *= cT;
                if (wSum <= 0.0) { dSum = tCir; wSum = 1.0; }
              }
            }
          }
        }

        frontDist = wSum > 0.0 ? dSum / wSum : tNear;
        float alpha = saturate(1.0 - transInt);

        if (alpha > 1e-4) {
          vec3 camPlanetKm = (camPos + vec3(0.0, bottomRadius, 0.0)) * METER_TO_LENGTH_UNIT;
          vec3 frontPlanetKm = (camPos + frontDist * rayDir + vec3(0.0, bottomRadius, 0.0)) * METER_TO_LENGTH_UNIT;
          vec3 atmoTrans;
          vec3 atmoIn = GetSkyRadianceToPoint(camPlanetKm, frontPlanetKm, 0.0, sunDirection, atmoTrans);
          radInt = radInt * atmoTrans + atmoIn * alpha * mix(1.0, 0.28, uStorm);
        }

        float horizMelt = smoothstep(0.008, 0.065, rayDir.y);
        vec3 col = max(radInt, vec3(0.0)) * uCloudExposure * uCloudTint * horizMelt;
        fragColor = vec4(col, alpha * horizMelt);
      }
    `,
  });
}

// ============================================================================
// Asset Loaders (3D Binary Volumes + Bruneton EXR Atmosphere LUTs)
// ============================================================================
async function loadUint8Data3D(url, width, height, depth, filter) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url} (${res.status})`);
  const buf = await res.arrayBuffer();
  const data = new Uint8Array(buf);
  const tex = new THREE.Data3DTexture(data, width, height, depth);
  tex.format = THREE.RedFormat;
  tex.type = THREE.UnsignedByteType;
  tex.minFilter = filter;
  tex.magFilter = filter;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.wrapR = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function loadLinear2DTexture(url) {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(
      url,
      (tex) => {
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.colorSpace = THREE.NoColorSpace;
        tex.generateMipmaps = true;
        tex.needsUpdate = true;
        resolve(tex);
      },
      undefined,
      reject
    );
  });
}

async function loadAtmosphereEXR(renderer, baseUrl) {
  const loader = new EXRLoader();
  const supportsFloatLinear = renderer.extensions.has('OES_texture_float_linear');
  loader.setDataType(supportsFloatLinear ? THREE.FloatType : THREE.HalfFloatType);

  const [irradianceTex, transmittanceTex, scatteringRaw] = await Promise.all([
    loader.loadAsync(`${baseUrl}/atmosphere/irradiance.exr`),
    loader.loadAsync(`${baseUrl}/atmosphere/transmittance.exr`),
    loader.loadAsync(`${baseUrl}/atmosphere/scattering.exr`),
  ]);

  for (const tex of [irradianceTex, transmittanceTex]) {
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
  }

  const { data, width, height } = scatteringRaw.image;
  const scatteringTex = new THREE.Data3DTexture(data, width, height / SCATTERING_R, SCATTERING_R);
  scatteringTex.type = scatteringRaw.type;
  scatteringTex.format = scatteringRaw.format;
  scatteringTex.minFilter = THREE.LinearFilter;
  scatteringTex.magFilter = THREE.LinearFilter;
  scatteringTex.wrapS = THREE.ClampToEdgeWrapping;
  scatteringTex.wrapT = THREE.ClampToEdgeWrapping;
  scatteringTex.wrapR = THREE.ClampToEdgeWrapping;
  scatteringTex.generateMipmaps = false;
  scatteringTex.needsUpdate = true;
  scatteringRaw.dispose();

  return { irradianceTex, transmittanceTex, scatteringTex };
}

// ============================================================================
// Main VolumetricCloudsSystem Class
// ============================================================================
export class VolumetricCloudsSystem {
  constructor(renderer, { assetBaseUrl = './assets/weather-volume-clouds', isMobile = false } = {}) {
    this.renderer = renderer;
    this.assetBaseUrl = assetBaseUrl.replace(/\/$/, '');
    this.isMobile = isMobile;
    this.enabled = true;
    this.ready = false;
    this.failed = false;

    const gl = renderer.getContext();
    this.maxDrawBuffers = gl ? gl.getParameter(gl.MAX_DRAW_BUFFERS) : 4;
    this.supported =
      Boolean(renderer.capabilities?.isWebGL2) &&
      (renderer.extensions.has('EXT_color_buffer_float') ||
        renderer.extensions.has('EXT_color_buffer_half_float'));
    if (!this.supported) {
      this.failed = true;
    }

    this.quality = isMobile ? 'low' : 'auto';
    this.temporalUpscale = true;
    this.debugMode = 'final';
    this.coverageOverride = null; // null = weather-reactive auto coverage
    this.baseCoverage = 0.42;

    this.layers = createDefaultLayers();
    this._activeLayers = createDefaultLayers();
    this.localWeatherVelocity = new THREE.Vector2(0.0008, 0.0003);
    this.shapeVelocity = new THREE.Vector3(0.00025, 0.0, 0.00012);
    this.shapeDetailVelocity = new THREE.Vector3(0.0012, 0.0003, 0.0006);

    // Dedicated long-far perspective camera for Cascaded Shadow Maps (10m..100km independent of diving's 2.2km far)
    this._shadowCam = new THREE.PerspectiveCamera(62, 16 / 9, 10, 100000);
    this._prevCamPos = new THREE.Vector3(1e9, 1e9, 1e9);
    this._prevCamDir = new THREE.Vector3(0, 0, -1);
    this._curCamDir = new THREE.Vector3();
    this._prevProjMatrix = new THREE.Matrix4();
    this._prevViewMatrix = new THREE.Matrix4();
    this._prevStorm = -1;
    this._prevFD = -1;
    this._prevCT = -1;
    this._historyValid = false;
    this._shadowHistoryValid = false;
    this._wasSkipped = true;
    this._frame = 0;
    this._envFrameCounter = 0;
    this._shadowFrameCounter = 0;
    this._shadowInterval = 3;
    this._activeShadowTex = null;
    this._lastShadowCamPos = new THREE.Vector3(1e9, 1e9, 1e9);
    this._width = 2;
    this._height = 2;
    this._activeSun = new THREE.Vector3(-0.28, 0.48, -0.83).normalize();
    this._cloudTint = new THREE.Vector3(1, 1, 1);

    // Fullscreen quad helper
    this._fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this._fsScene = new THREE.Scene();
    this._fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
    this._fsQuad.frustumCulled = false;
    this._fsScene.add(this._fsQuad);

    // Shared cloud volume & layer uniforms (owned once, shared by beauty, shadow & env passes)
    this._sharedUniforms = {
      resolution: { value: new THREE.Vector2(1280, 720) },
      frame: { value: 0 },
      stbnTexture: { value: null },
      bottomRadius: { value: BOTTOM_RADIUS },
      sunDirection: { value: this._activeSun.clone() },
      scatteringCoefficient: { value: 1.0 },
      absorptionCoefficient: { value: 0.0 },
      minDensity: { value: 5e-5 },
      minExtinction: { value: 5e-5 },
      minTransmittance: { value: 2e-2 },

      localWeatherTexture: { value: null },
      localWeatherRepeat: { value: new THREE.Vector2(100, 100) },
      localWeatherOffset: { value: new THREE.Vector2(0.14, 0.22) },
      coverage: { value: this.baseCoverage },
      shapeTexture: { value: null },
      shapeRepeat: { value: new THREE.Vector3(0.0003, 0.0003, 0.0003) },
      shapeOffset: { value: new THREE.Vector3() },
      shapeDetailTexture: { value: null },
      shapeDetailRepeat: { value: new THREE.Vector3(0.006, 0.006, 0.006) },
      shapeDetailOffset: { value: new THREE.Vector3() },
      uEnableShapeDetail: { value: 1.0 },
      turbulenceTexture: { value: null },
      turbulenceRepeat: { value: new THREE.Vector2(20, 20) },
      turbulenceDisplacement: { value: 350.0 },
      uEnableTurbulence: { value: 1.0 },

      minLayerHeights: { value: new THREE.Vector4() },
      maxLayerHeights: { value: new THREE.Vector4() },
      minIntervalHeights: { value: new THREE.Vector3() },
      maxIntervalHeights: { value: new THREE.Vector3() },
      densityScales: { value: new THREE.Vector4() },
      shapeAmounts: { value: new THREE.Vector4() },
      shapeDetailAmounts: { value: new THREE.Vector4() },
      weatherExponents: { value: new THREE.Vector4() },
      shapeAlteringBiases: { value: new THREE.Vector4() },
      coverageFilterWidths: { value: new THREE.Vector4() },
      minHeight: { value: 750.0 },
      maxHeight: { value: 8000.0 },
      shadowTopHeight: { value: 2200.0 },
      shadowBottomHeight: { value: 750.0 },
      shadowLayerMask: { value: new THREE.Vector4(1, 1, 0, 0) },
      densityProfile: {
        value: {
          expTerms: new THREE.Vector4(),
          exponents: new THREE.Vector4(),
          linearTerms: new THREE.Vector4(),
          constantTerms: new THREE.Vector4(),
        },
      },
    };

    this._atmoUniforms = {
      u_solar_irradiance: { value: SOLAR_IRRADIANCE },
      u_sun_angular_radius: { value: SUN_ANGULAR_RADIUS },
      u_bottom_radius: { value: BOTTOM_RADIUS * METER_TO_KM },
      u_top_radius: { value: TOP_RADIUS * METER_TO_KM },
      u_rayleigh_scattering: { value: RAYLEIGH_SCATTERING },
      u_mie_scattering: { value: MIE_SCATTERING },
      u_mie_phase_function_g: { value: MIE_PHASE_G },
      u_mu_s_min: { value: MU_S_MIN },
      u_max_rayleigh_shadow_length: { value: 10.0 },
      u_transmittance_texture: { value: null },
      u_scattering_texture: { value: null },
      u_irradiance_texture: { value: null },
    };

    packCloudLayerUniforms(this._sharedUniforms, this._activeLayers);

    // Materials & render targets
    this.cloudsMat = buildCloudsMaterial(this._sharedUniforms, this._atmoUniforms);
    this.resolveMat = buildResolveMaterial();
    this.compositeMat = buildCompositeMaterial();
    this.envMat = buildEnvHemisphereMaterial(this._sharedUniforms, this._atmoUniforms);

    this.shadowMaps = new CloudCascadedShadowMaps(3, 256);
    this._shadowCascadeCount = 0;
    this._shadowMapSize = 0;
    this._shadowTemporal = false;
    this.shadowMat = null;
    this.shadowResolveMat = null;
    this._shadowCurrentRT = null;
    this._shadowResolveRT = null;
    this._shadowHistoryRT = null;

    // Cloud beauty MRT (location 0 = RGBA radiance/alpha, location 1 = RGB frontDepth+velocity)
    this._currentRT = new THREE.WebGLRenderTarget(2, 2, {
      count: 2,
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });
    this._resolveRT = new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });
    this._historyRT = new THREE.WebGLRenderTarget(2, 2, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });

    // Live panoramic hemisphere volumetric cloud reflection texture (256x128 HalfFloat)
    this._envRT = new THREE.WebGLRenderTarget(256, 128, {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      depthBuffer: false,
      stencilBuffer: false,
    });

    // Clear envRT to transparent black until assets finish loading
    const prevRT = renderer.getRenderTarget();
    renderer.setRenderTarget(this._envRT);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, false, false);
    renderer.setRenderTarget(prevRT);

    this._assets = null;
    this._applyQualityTier(this.quality);
    this._loadPromise = this.supported ? this._loadAssets() : Promise.resolve();
  }

  get envTexture() {
    return this._envRT.texture;
  }

  get outputTexture() {
    return this._historyRT.texture;
  }

  get isActive() {
    return this.enabled && this.ready && !this.failed;
  }

  async _loadAssets() {
    try {
      const base = this.assetBaseUrl;
      const [atmo, localWeather, shape, shapeDetail, turbulence, stbn] = await Promise.all([
        loadAtmosphereEXR(this.renderer, base),
        loadLinear2DTexture(`${base}/local_weather.png`),
        loadUint8Data3D(`${base}/shape.bin`, CLOUD_SHAPE_SIZE, CLOUD_SHAPE_SIZE, CLOUD_SHAPE_SIZE, THREE.LinearFilter),
        loadUint8Data3D(
          `${base}/shape_detail.bin`,
          CLOUD_SHAPE_DETAIL_SIZE,
          CLOUD_SHAPE_DETAIL_SIZE,
          CLOUD_SHAPE_DETAIL_SIZE,
          THREE.LinearFilter
        ),
        loadLinear2DTexture(`${base}/turbulence.png`),
        loadUint8Data3D(`${base}/stbn.bin`, STBN_W, STBN_H, STBN_D, THREE.NearestFilter),
      ]);

      this._assets = { ...atmo, localWeather, shape, shapeDetail, turbulence, stbn };
      this._atmoUniforms.u_irradiance_texture.value = atmo.irradianceTex;
      this._atmoUniforms.u_transmittance_texture.value = atmo.transmittanceTex;
      this._atmoUniforms.u_scattering_texture.value = atmo.scatteringTex;
      this._sharedUniforms.localWeatherTexture.value = localWeather;
      this._sharedUniforms.shapeTexture.value = shape;
      this._sharedUniforms.shapeDetailTexture.value = shapeDetail;
      this._sharedUniforms.turbulenceTexture.value = turbulence;
      this._sharedUniforms.stbnTexture.value = stbn;

      this.ready = true;
      this.resetHistory();
    } catch (err) {
      this.failed = true;
      console.error('[VolumetricClouds] Failed to load weather-volume-clouds assets:', err);
    }
  }

  _rebuildShadowPipeline(cascadeCount, mapSize, temporal) {
    const canTemporal = temporal && this.maxDrawBuffers >= cascadeCount * 2;
    if (
      this._shadowCascadeCount === cascadeCount &&
      this._shadowMapSize === mapSize &&
      this._shadowTemporal === canTemporal &&
      this.shadowMat
    ) {
      return;
    }

    this._shadowCascadeCount = cascadeCount;
    this._shadowMapSize = mapSize;
    this._shadowTemporal = canTemporal;

    this.shadowMaps.cascadeCount = cascadeCount;
    this.shadowMaps.mapSize.set(mapSize, mapSize);

    this.shadowMat?.dispose();
    this.shadowResolveMat?.dispose();
    this._shadowCurrentRT?.dispose();
    this._shadowResolveRT?.dispose();
    this._shadowHistoryRT?.dispose();

    this.shadowMat = buildShadowMaterial(cascadeCount, canTemporal, this._sharedUniforms);
    this._shadowCurrentRT = createArrayTarget(mapSize, mapSize, canTemporal ? cascadeCount * 2 : cascadeCount);
    if (canTemporal) {
      this.shadowResolveMat = buildShadowResolveMaterial(cascadeCount);
      this._shadowResolveRT = createArrayTarget(mapSize, mapSize, cascadeCount);
      this._shadowHistoryRT = createArrayTarget(mapSize, mapSize, cascadeCount);
      this.shadowResolveMat.uniforms.inputBuffer.value = this._shadowCurrentRT.texture;
      this.shadowResolveMat.uniforms.historyBuffer.value = this._shadowHistoryRT.texture;
      this.shadowResolveMat.uniforms.texelSize.value.set(1 / mapSize, 1 / mapSize);
    } else {
      this.shadowResolveMat = null;
      this._shadowResolveRT = null;
      this._shadowHistoryRT = null;
    }

    this.cloudsMat.uniforms.shadowCascadeCount.value = cascadeCount;
    this.cloudsMat.uniforms.shadowTexelSize.value.set(1 / mapSize, 1 / mapSize);
    this._shadowHistoryValid = false;
  }

  _applyQualityTier(q) {
    const key = QUALITY_TIERS[q] ? q : 'auto';
    this.quality = key;
    const tier = QUALITY_TIERS[key];

    const u = this._sharedUniforms;
    u.uEnableShapeDetail.value = tier.shapeDetail ? 1.0 : 0.0;
    u.uEnableTurbulence.value = tier.turbulence ? 1.0 : 0.0;
    u.minDensity.value = tier.minDensity;
    u.minExtinction.value = tier.minExtinction;
    u.minTransmittance.value = tier.minTransmittance;

    const cu = this.cloudsMat.uniforms;
    cu.uEnableGroundIrradiance.value = tier.groundIrradiance ? 1.0 : 0.0;
    cu.uEnableHaze.value = tier.haze ? 1.0 : 0.0;
    cu.multiScatteringOctaves.value = tier.multiScatteringOctaves;
    cu.maxIterationCount.value = tier.maxIterationCount;
    cu.minStepSize.value = tier.minStepSize;
    cu.maxStepSize.value = tier.maxStepSize;
    cu.maxRayDistance.value = tier.maxRayDistance;
    cu.perspectiveStepScale.value = tier.perspectiveStepScale;
    cu.maxIterationCountToSun.value = tier.maxIterationCountToSun;
    cu.maxIterationCountToGround.value = tier.maxIterationCountToGround;
    cu.minSecondaryStepSize.value = tier.minSecondaryStepSize;
    cu.secondaryStepScale.value = tier.secondaryStepScale;

    this.envMat.uniforms.uEnvSteps.value = tier.envSteps;
    this._envInterval = tier.envInterval;
    this._shadowInterval = tier.shadowInterval || 3;

    this._rebuildShadowPipeline(tier.shadowCascadeCount, tier.shadowMapSize, tier.shadowTemporal);
    if (this.shadowMat) {
      this.shadowMat.uniforms.shadowMaxIterationCount.value = tier.shadowMaxIterations;
      this.shadowMat.uniforms.shadowMinStepSize.value = tier.shadowMinStep;
      this.shadowMat.uniforms.shadowMaxStepSize.value = tier.shadowMaxStep;
      this.shadowMat.uniforms.shadowMinTransmittance.value = tier.shadowMinTransmittance;
    }

    this.resetHistory();
  }

  setQuality(q) {
    this._applyQualityTier(this.isMobile && (q === 'max' || q === 'auto') ? 'low' : q);
  }

  setEnabled(on) {
    this.enabled = !!on;
    this.resetHistory();
  }

  setCoverage(value) {
    this.coverageOverride = value === null || value === undefined ? null : THREE.MathUtils.clamp(Number(value), 0, 1);
    this.resetHistory();
  }

  setTemporalUpscale(on) {
    const next = !!on;
    if (next !== this.temporalUpscale) {
      this.temporalUpscale = next;
      this.resize(this._width, this._height);
    }
  }

  setDebugMode(modeName) {
    this.debugMode = modeName || 'final';
    const map = { final: 0, weather: 1, 'front-depth': 2, 'shadow-map': 3 };
    this.cloudsMat.uniforms.uDebugMode.value = map[this.debugMode] ?? 0;
    this.resetHistory();
  }

  resetHistory() {
    this._historyValid = false;
    this._shadowHistoryValid = false;
    this._envFrameCounter = 0;
    this._shadowFrameCounter = 0;
    this._activeShadowTex = null;
  }

  resize(width, height) {
    const w = Math.max(2, Math.floor(width));
    const h = Math.max(2, Math.floor(height));
    this._width = w;
    this._height = h;

    if (this.temporalUpscale) {
      const lowW = Math.max(2, Math.ceil(w / 4));
      const lowH = Math.max(2, Math.ceil(h / 4));
      this._currentRT.setSize(lowW, lowH);
      this._sharedUniforms.resolution.value.set(lowW * 4, lowH * 4);
      this.cloudsMat.uniforms.targetUvScale.value.set((lowW * 4) / w, (lowH * 4) / h);
      this.cloudsMat.uniforms.mipLevelScale.value = 0.25;
    } else {
      this._currentRT.setSize(w, h);
      this._sharedUniforms.resolution.value.set(w, h);
      this.cloudsMat.uniforms.targetUvScale.value.set(1, 1);
      this.cloudsMat.uniforms.mipLevelScale.value = 1.0;
    }

    this._resolveRT.setSize(w, h);
    this._historyRT.setSize(w, h);
    this.resolveMat.uniforms.texelSize.value.set(1 / w, 1 / h);
    this.resolveMat.uniforms.uTemporalUpscale.value = this.temporalUpscale ? 1.0 : 0.0;
    this.resetHistory();
  }

  _updateWeatherState(dt, weatherState) {
    const storm = THREE.MathUtils.clamp(weatherState.storm ?? 0, 0, 1);
    const fd = THREE.MathUtils.clamp(weatherState.forestDrive ?? 0, 0, 1);
    const ct = THREE.MathUtils.clamp(weatherState.coastalTrail ?? 0, 0, 1);
    const lightning = Math.max(0, weatherState.lightning ?? 0);

    // Detect sudden weather cuts to flush stale temporal history
    if (
      this._prevStorm >= 0 &&
      (Math.abs(storm - this._prevStorm) > 0.2 ||
        Math.abs(fd - this._prevFD) > 0.2 ||
        Math.abs(ct - this._prevCT) > 0.2)
    ) {
      this._historyValid = false;
      this._shadowHistoryValid = false;
      this._envFrameCounter = 0;
    }
    this._prevStorm = storm;
    this._prevFD = fd;
    this._prevCT = ct;

    // Advect 4-layer weather, base shape & detail offsets smoothly (never regenerate textures)
    const windBoost = 1.0 + storm * 2.2;
    this._sharedUniforms.localWeatherOffset.value.addScaledVector(this.localWeatherVelocity, dt * windBoost);
    this._sharedUniforms.shapeOffset.value.addScaledVector(this.shapeVelocity, dt * windBoost);
    this._sharedUniforms.shapeDetailOffset.value.addScaledVector(this.shapeDetailVelocity, dt * windBoost);

    // Synchronize sun direction across Calm Tropical -> Forest Drive Sunset -> Coastal Trail Sunset -> Storm Cloudbreak
    const airSun = weatherState.airSunDir;
    const fdSun = weatherState.fdSunDir;
    const ctSun = weatherState.ctSunDir;
    const stormLight = weatherState.stormLightDir;

    this._activeSun.copy(airSun);
    if (fd > 0.001 && fdSun) this._activeSun.lerp(fdSun, fd);
    if (ct > 0.001 && ctSun) this._activeSun.lerp(ctSun, ct);
    if (storm > 0.001 && stormLight) this._activeSun.lerp(stormLight, storm);
    this._activeSun.normalize();
    this._sharedUniforms.sunDirection.value.copy(this._activeSun);

    // Weather-reactive 4-layer morphing (Calm Cumulus+Cirrus <-> Towering Storm Cumulonimbus)
    const l0 = this._activeLayers[0];
    const b0 = this.layers[0];
    l0.altitude = THREE.MathUtils.lerp(b0.altitude, 520, storm);
    l0.height = THREE.MathUtils.lerp(b0.height, 980, storm);
    l0.densityScale = THREE.MathUtils.lerp(b0.densityScale, 0.34, storm);
    l0.coverageFilterWidth = THREE.MathUtils.lerp(b0.coverageFilterWidth, 0.48, storm);

    const l1 = this._activeLayers[1];
    const b1 = this.layers[1];
    l1.altitude = THREE.MathUtils.lerp(b1.altitude, 820, storm);
    l1.height = THREE.MathUtils.lerp(b1.height, 1850, storm);
    l1.densityScale = THREE.MathUtils.lerp(b1.densityScale, 0.32, storm);
    l1.coverageFilterWidth = THREE.MathUtils.lerp(b1.coverageFilterWidth, 0.48, storm);

    const l2 = this._activeLayers[2];
    const b2 = this.layers[2];
    l2.altitude = b2.altitude;
    l2.height = b2.height;
    l2.densityScale = THREE.MathUtils.lerp(b2.densityScale, 0.001, storm);

    packCloudLayerUniforms(this._sharedUniforms, this._activeLayers);

    // Global coverage & participating medium optical properties
    const autoCov = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(THREE.MathUtils.lerp(this.baseCoverage, 0.44, fd), 0.38, ct),
      0.82,
      storm
    );
    this._sharedUniforms.coverage.value = this.coverageOverride !== null ? this.coverageOverride : autoCov;
    this._sharedUniforms.scatteringCoefficient.value = 1.0;
    this._sharedUniforms.absorptionCoefficient.value = THREE.MathUtils.lerp(0.0, 0.085, storm);

    // Calibrated HDR exposure & subtle atmospheric harmony tint per diving environment
    const baseExp = THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(THREE.MathUtils.lerp(8.2, 9.6, fd), 8.8, ct),
      1.35,
      storm
    );
    this._cloudTint.set(1.0, 1.0, 1.0);
    if (fd > 0.005) {
      this._cloudTint.lerp(new THREE.Vector3(1.12, 0.96, 0.88), fd * (1.0 - storm));
    }
    if (ct > 0.005) {
      this._cloudTint.lerp(new THREE.Vector3(1.08, 0.98, 0.94), ct * (1.0 - storm));
    }
    if (storm > 0.005) {
      this._cloudTint.lerp(new THREE.Vector3(0.68, 0.82, 1.02), storm);
    }

    const cu = this.cloudsMat.uniforms;
    cu.uCloudExposure.value = baseExp;
    cu.uStorm.value = storm;
    cu.uForestDrive.value = fd;
    cu.uCoastalTrail.value = ct;
    cu.uLightning.value = lightning;
    if (weatherState.boltDir) cu.uBoltDir.value.copy(weatherState.boltDir).normalize();
    cu.uCloudTint.value.copy(this._cloudTint);
    cu.skyIrradianceScale.value = THREE.MathUtils.lerp(1.05, 0.62, storm);
    cu.groundIrradianceScale.value = THREE.MathUtils.lerp(0.9, 0.25, storm);
    cu.powderScale.value = THREE.MathUtils.lerp(0.8, 0.55, storm);

    const eu = this.envMat.uniforms;
    eu.uCloudExposure.value = baseExp;
    eu.uStorm.value = storm;
    eu.uLightning.value = lightning;
    eu.uBoltDir.value.copy(cu.uBoltDir.value);
    eu.uCloudTint.value.copy(this._cloudTint);
    eu.skyIrradianceScale.value = cu.skyIrradianceScale.value;
    eu.powderScale.value = cu.powderScale.value;

    return { storm, lightning };
  }

  _renderPassToTarget(material, target, clear = false) {
    this._fsQuad.material = material;
    this.renderer.setRenderTarget(target);
    if (clear) this.renderer.clear(true, false, false);
    this.renderer.render(this._fsScene, this._fsCam);
  }

  render(camera, sceneDepthTex, dt, weatherState, { skipScreenPass = false } = {}) {
    if (!this.isActive) return false;

    const { storm, lightning } = this._updateWeatherState(dt, weatherState);

    // 1. Update live panoramic volumetric cloud hemisphere map (used by ocean reflections & underwater Snell's Window!)
    const envInterval = skipScreenPass ? (this._envInterval || 6) * 3 : (this._envInterval || 6);
    const envDue =
      this._envFrameCounter <= 0 ||
      lightning > 0.04 ||
      this._envFrameCounter >= envInterval;
    if (envDue) {
      this.envMat.uniforms.uCamWorldPos.value.copy(camera.position);
      this._renderPassToTarget(this.envMat, this._envRT, false);
      this._envFrameCounter = 1;
    } else {
      this._envFrameCounter++;
    }

    if (skipScreenPass) {
      this._wasSkipped = true;
      this.renderer.setRenderTarget(null);
      return false;
    }

    // Detect camera teleport / cut / emergence from underwater to prevent temporal ghosting
    camera.getWorldDirection(this._curCamDir);
    const camCut =
      this._wasSkipped ||
      camera.position.distanceTo(this._prevCamPos) > 12.0 ||
      this._curCamDir.dot(this._prevCamDir) < 0.85;
    if (camCut) {
      this._historyValid = false;
      this._shadowHistoryValid = false;
    }
    this._wasSkipped = false;

    this._frame = (this._frame + 1) & 0x3fffffff;
    this._sharedUniforms.frame.value = this._frame;
    this.resolveMat.uniforms.frame.value = this._frame;

    // 2. Sync long-range shadow camera & update Cascaded Beer Shadow Maps (BSM) on lossless cadence
    // Clouds at 0.75-8km altitude move ~1m/s, so reusing cached BSM cascades for 2-4 frames when camera
    // hasn't teleported preserves 100% identical self-shadowing while cutting ~67% of 3D texture raymarching!
    const sU = this.shadowMat.uniforms;
    const cU = this.cloudsMat.uniforms;
    const prevResX = this._sharedUniforms.resolution.value.x;
    const prevResY = this._sharedUniforms.resolution.value.y;

    const shadowDue =
      camCut ||
      !this._activeShadowTex ||
      !this._shadowHistoryValid ||
      lightning > 0.04 ||
      camera.position.distanceToSquared(this._lastShadowCamPos) > 1225.0 ||
      this._shadowFrameCounter >= this._shadowInterval;

    let activeShadowTex = this._activeShadowTex || this._shadowCurrentRT.texture;
    if (shadowDue) {
      this._shadowCam.fov = camera.fov;
      this._shadowCam.aspect = camera.aspect;
      this._shadowCam.near = 10;
      this._shadowCam.far = Math.min(this.cloudsMat.uniforms.maxRayDistance.value, 120000);
      this._shadowCam.updateProjectionMatrix();
      this._shadowCam.matrixWorld.copy(camera.matrixWorld);
      this._shadowCam.matrixWorldInverse.copy(camera.matrixWorldInverse);

      const sunCos = Math.max(this._activeSun.y, 0.05);
      const lightDist = THREE.MathUtils.lerp(200000, 15000, sunCos);
      this.shadowMaps.update(this._shadowCam, this._activeSun, lightDist);

      for (let i = 0; i < this._shadowCascadeCount; ++i) {
        const cas = this.shadowMaps.cascades[i];
        sU.inverseShadowMatrices.value[i].copy(cas.inverseMatrix);
        cU.shadowIntervals.value[i].copy(cas.interval);
        cU.shadowMatrices.value[i].copy(cas.matrix);
      }
      cU.shadowFar.value = this.shadowMaps.far;
      cU.shadowNear.value = this._shadowCam.near;

      // Render BSM cascades (Structured Volume Sampling) into WebGLArrayRenderTarget
      this._sharedUniforms.resolution.value.set(this._shadowMapSize, this._shadowMapSize);
      const shadowLayers = this._shadowTemporal ? this._shadowCascadeCount * 2 : this._shadowCascadeCount;
      if (bindArrayRenderTargetLayers(this.renderer, this._shadowCurrentRT, shadowLayers)) {
        this._fsQuad.material = this.shadowMat;
        this.renderer.render(this._fsScene, this._fsCam);
      }

      activeShadowTex = this._shadowCurrentRT.texture;
      if (this._shadowTemporal && this.shadowResolveMat && this._shadowResolveRT && this._shadowHistoryRT) {
        this.shadowResolveMat.uniforms.inputBuffer.value = this._shadowCurrentRT.texture;
        this.shadowResolveMat.uniforms.historyBuffer.value = this._shadowHistoryRT.texture;
        this.shadowResolveMat.uniforms.uHistoryValid.value = this._shadowHistoryValid ? 1.0 : 0.0;
        if (bindArrayRenderTargetLayers(this.renderer, this._shadowResolveRT, this._shadowCascadeCount)) {
          this._fsQuad.material = this.shadowResolveMat;
          this.renderer.render(this._fsScene, this._fsCam);
        }
        // Swap shadow resolve <-> history
        const tmp = this._shadowResolveRT;
        this._shadowResolveRT = this._shadowHistoryRT;
        this._shadowHistoryRT = tmp;
        activeShadowTex = this._shadowHistoryRT.texture;
        this._shadowHistoryValid = true;
        for (let i = 0; i < this._shadowCascadeCount; ++i) {
          sU.reprojectionMatrices.value[i].copy(this.shadowMaps.cascades[i].matrix);
        }
      }
      this._activeShadowTex = activeShadowTex;
      this._lastShadowCamPos.copy(camera.position);
      this._shadowFrameCounter = 1;
      // Restore beauty resolution uniform
      this._sharedUniforms.resolution.value.set(prevResX, prevResY);
    } else {
      this._shadowFrameCounter++;
    }

    // 3. Configure Primary Volumetric Clouds Raymarch (Quarter-Res Bayer Jitter or Native)
    cU.shadowBuffer.value = activeShadowTex;
    cU.depthBuffer.value = sceneDepthTex;
    cU.uCamWorldPos.value.copy(camera.position);
    cU.uViewMatrix.value.copy(camera.matrixWorldInverse);
    cU.inverseViewMatrix.value.copy(camera.matrixWorld);
    cU.cameraNear.value = camera.near;
    cU.cameraFar.value = camera.far;
    cU.cameraHeight.value = camera.position.y;

    const prevProj = this._historyValid ? this._prevProjMatrix : camera.projectionMatrix;
    const prevView = this._historyValid ? this._prevViewMatrix : camera.matrixWorldInverse;

    if (this.temporalUpscale) {
      const bayer = BAYER_OFFSETS[this._frame & 15];
      const dx = ((bayer.x - 0.5) / prevResX) * 4;
      const dy = ((bayer.y - 0.5) / prevResY) * 4;
      cU.temporalJitter.value.set(dx, dy);
      cU.inverseProjectionMatrix.value.copy(camera.projectionMatrix);
      cU.inverseProjectionMatrix.value.elements[8] += dx * 2;
      cU.inverseProjectionMatrix.value.elements[9] += dy * 2;
      cU.inverseProjectionMatrix.value.invert();

      cU.reprojectionMatrix.value.copy(prevProj);
      cU.reprojectionMatrix.value.elements[8] += dx * 2;
      cU.reprojectionMatrix.value.elements[9] += dy * 2;
      cU.reprojectionMatrix.value.multiply(prevView);

      this.resolveMat.uniforms.jitterOffset.value.set((bayer.x - 0.5) * 4, (bayer.y - 0.5) * 4);
    } else {
      cU.temporalJitter.value.set(0, 0);
      cU.inverseProjectionMatrix.value.copy(camera.projectionMatrixInverse);
      cU.reprojectionMatrix.value.copy(prevProj).multiply(prevView);
      this.resolveMat.uniforms.jitterOffset.value.set(0, 0);
    }

    // Run primary cloud raymarch MRT pass
    this._renderPassToTarget(this.cloudsMat, this._currentRT, false);

    // 4. Run Full-Resolution Temporal Upscale & Variance-Clipped Resolve Pass
    const rU = this.resolveMat.uniforms;
    rU.colorBuffer.value = this._currentRT.textures[0];
    rU.depthVelocityBuffer.value = this._currentRT.textures[1];
    rU.colorHistoryBuffer.value = this._historyRT.texture;
    rU.uHistoryValid.value = this._historyValid ? 1.0 : 0.0;
    this._renderPassToTarget(this.resolveMat, this._resolveRT, false);

    // Ping-pong resolve <-> history
    const tmpCloud = this._resolveRT;
    this._resolveRT = this._historyRT;
    this._historyRT = tmpCloud;

    // Store matrices & camera state for next frame's reprojection
    this._prevProjMatrix.copy(camera.projectionMatrix);
    this._prevViewMatrix.copy(camera.matrixWorldInverse);
    this._prevCamPos.copy(camera.position);
    this._prevCamDir.copy(this._curCamDir);
    this._historyValid = true;

    this.renderer.setRenderTarget(null);
    return true;
  }

  compositeOnto(targetRT, camera, sceneDepthTex, opacity = 1.0) {
    if (!this.isActive || opacity < 0.002) return;
    const cu = this.compositeMat.uniforms;
    cu.uCloudsTex.value = this._historyRT.texture;
    cu.uSceneDepth.value = sceneDepthTex;
    cu.uInvProj.value.copy(camera.projectionMatrixInverse);
    cu.uInvView.value.copy(camera.matrixWorld);
    cu.uCamWorldPos.value.copy(camera.position);
    cu.uCamNear.value = camera.near;
    cu.uCamFar.value = camera.far;
    cu.uMinCloudHeight.value = this._sharedUniforms.minHeight.value;
    cu.uOpacity.value = opacity;

    this._fsQuad.material = this.compositeMat;
    this.renderer.setRenderTarget(targetRT);
    // Do NOT clear targetRT — premultiplied-alpha blend directly onto sky while preserving depth buffer!
    this.renderer.render(this._fsScene, this._fsCam);
  }

  getMetrics() {
    const tier = QUALITY_TIERS[this.quality] || QUALITY_TIERS.auto;
    return {
      ready: this.ready,
      enabled: this.enabled,
      failed: this.failed,
      quality: this.quality,
      tierLabel: `${CLOUD_SHAPE_SIZE}^3 shape / ${CLOUD_SHAPE_DETAIL_SIZE}^3 detail / ${
        this.temporalUpscale ? 'temporal upscale' : 'native'
      }`,
      coverage: Number(this._sharedUniforms.coverage.value.toFixed(3)),
      cascades: this._shadowCascadeCount,
      shadowMapSize: this._shadowMapSize,
      shapeDetail: this._sharedUniforms.uEnableShapeDetail.value > 0.5,
      turbulence: this._sharedUniforms.uEnableTurbulence.value > 0.5,
      debugMode: this.debugMode,
      layers: this._activeLayers.map((l) => ({
        channel: l.channel,
        altitude: Math.round(l.altitude),
        height: Math.round(l.height),
        densityScale: Number(l.densityScale.toFixed(4)),
        shadow: l.shadow,
      })),
      emptyGap: [
        Math.round(this._sharedUniforms.minIntervalHeights.value.x),
        Math.round(this._sharedUniforms.maxIntervalHeights.value.x),
      ],
      envSteps: tier.envSteps,
    };
  }

  dispose() {
    this.cloudsMat.dispose();
    this.resolveMat.dispose();
    this.compositeMat.dispose();
    this.envMat.dispose();
    this.shadowMat?.dispose();
    this.shadowResolveMat?.dispose();
    this._currentRT.dispose();
    this._resolveRT.dispose();
    this._historyRT.dispose();
    this._envRT.dispose();
    this._shadowCurrentRT?.dispose();
    this._shadowResolveRT?.dispose();
    this._shadowHistoryRT?.dispose();
    this._fsQuad.geometry.dispose();
    if (this._assets) {
      for (const tex of Object.values(this._assets)) tex?.dispose?.();
    }
  }
}
