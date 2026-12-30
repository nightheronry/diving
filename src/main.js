import './style.css';
import * as THREE from 'three';
import {
  SUN_DIR,
  AIR_SUN_DIR,
  createSharedUniforms,
  MEDIUM_GLSL,
  createDetailTexture,
  createWaterCausticSystem,
} from './env/medium.js';
import { PhotorealClearwaterSystem } from './ocean/photoreal-clearwater.js';
import { DiffractionGlarePass } from './ocean/diffraction-glare.js';
import { VolumetricCloudsSystem } from './env/volumetric-clouds.js';
import {
  buildTerrainAsync,
  createSolidMaterial,
  createSolidShadowMaterial,
} from './env/terrain.js';
import { OceanCinemaPipeline } from './env/ocean-cinema.js';
import { createMarineSnowSystem } from './env/marine-snow.js';
import { spawnSeabedDetritusAsync } from './env/seabed-detritus.js';
import { createStormPassageUnified } from './storm-passage/unified-bridge.ts';
import { createHumpbackWhaleRig } from './env/humpback-whale.js';
import {
  getRiverMouthBeachViewpoint,
  isInsideRiverMouthBeach,
} from './env/river-mouth-beach-core.js';
import { updateAllGpuGrassFields, setAllGpuGrassQuality, setAllGpuGrassEnabled } from './env/gpu-computed-grass.js';
import { updateAllAshForestLOD } from './env/structured-ash-tree.js';

// ============================================================================
// Boot Loader UI Helpers (Non-Blocking Web Worker + Chunked Startup)
// ============================================================================
const bootLoaderEl = document.getElementById('boot-loader');
const bootBarEl = document.getElementById('boot-bar');
const bootPctEl = document.getElementById('boot-pct');
const bootStatusEl = document.getElementById('boot-status');
let _lastBootPct = 0;

function setBootProgress(pct, label) {
  const clamped = Math.max(_lastBootPct, Math.min(100, Math.round(pct)));
  _lastBootPct = clamped;
  if (bootBarEl) bootBarEl.style.width = `${clamped}%`;
  if (bootPctEl) bootPctEl.textContent = `${clamped}%`;
  if (bootStatusEl && label) bootStatusEl.textContent = label;
}

function finishBootLoader() {
  setBootProgress(100, '深海生態就緒 · 進入海域');
  if (bootLoaderEl) {
    requestAnimationFrame(() => {
      bootLoaderEl.classList.add('loaded');
    });
  }
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

// ============================================================================
// Renderer, Camera & Scene Boot
// ============================================================================
const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance',
});
renderer.toneMapping = THREE.NoToneMapping;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.autoClear = false;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const oceanScene = new THREE.Scene();
const shadowScene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.25, 2200);
camera.rotation.order = 'YXZ';

const isCoarsePointer =
  window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(any-pointer: coarse)').matches;
const isMobileDevice =
  isCoarsePointer ||
  'ontouchstart' in window ||
  (navigator.maxTouchPoints > 0 && Math.min(window.innerWidth, window.innerHeight) <= 1024);
if (isMobileDevice && document.body) {
  document.body.classList.add('has-touch');
}

const SHADOW_RES = isMobileDevice ? 1024 : 2048;
const shadowCam = new THREE.OrthographicCamera(-68, 68, 68, -68, 2.0, 220.0);

const passCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const passScene = new THREE.Scene();
const passQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
passQuad.frustumCulled = false;
passScene.add(passQuad);

// ============================================================================
// Shared Abyssal Medium & Async Runtime Subsystems (populated in boot())
// ============================================================================
const sharedUniforms = createSharedUniforms();
sharedUniforms.uSunDir.value.copy(SUN_DIR);
sharedUniforms.uShadowSize.value = SHADOW_RES;
sharedUniforms.uDetailTex.value = createDetailTexture(renderer);

const waterCaustics = createWaterCausticSystem(renderer);
sharedUniforms.uWaterTex.value = waterCaustics.texture;

let terrain = null;
let deformableSand = null;
let ecology = null;
let sharkRig = null;
let whalePod = null;
let humpbackWhale = null;
let marineLife = null;
let oceanSystem = null;
let waterHeightfield = null;
let differentialCaustics = null;
let photorealClearwater = null;
let diffractionGlare = null;
let volumetricClouds = null;
const _clearwaterSun = new THREE.Vector3();
const _STORM_LIGHT_DIR = new THREE.Vector3(-0.18, 0.21, -1.0).normalize();
const _cloudWeatherState = {
  storm: 0,
  forestDrive: 0,
  coastalTrail: 0,
  lightning: 0,
  airSunDir: AIR_SUN_DIR,
  fdSunDir: new THREE.Vector3(-0.4702, 0.0993, -0.8769).normalize(),
  ctSunDir: new THREE.Vector3(-0.6200, 0.1450, 0.7711).normalize(),
  stormLightDir: _STORM_LIGHT_DIR,
  boltDir: new THREE.Vector3(0, 0.3, -1).normalize(),
};
let abyssalOceanMat = null;
let backdropMesh = null;
let oceanMesh = null;
let oceanAudio = null;
let okinawaCreek = null;
let riverMouthBeach = null;
let forestRiverValley = null;
let forestDriveCar = null;
let coastalTrail = null;
let coastalStrolling = false;
let coastalStrollX = -56.0;
let coastalActiveVista = 0;
let piscineDesOrmes = null;
let piscineCourtyard = null;
let alpineVillage = null;
let hoveringVillage = false;
const _FD_SUN_DIR = new THREE.Vector3(-0.4702, 0.0993, -0.8769).normalize();
const _CT_SUN_DIR = new THREE.Vector3(-0.6200, 0.1450, 0.7711).normalize();
const _fdSunWorld = new THREE.Vector3();
const _fdSunProj = new THREE.Vector3();
let seabedDetritus = null;
let marineSnow = null;
let vessel = null;
let hoveringBoat = false;
const _camWaveOut = { y: 0, dx: 0, dz: 0, nx: 0, ny: 1, nz: 0, foam: 0 };
const _helmControls = { fwd: false, back: false, left: false, right: false };
const oceanCinema = new OceanCinemaPipeline(sharedUniforms, isMobileDevice);
let cinemaEnabled = true;
let diveTorchOn = false;
let aquariumManager = null;
let cyberCreek = null;
let cyberCreekMod = null;
let ccdBlend = 0.0;
let ccdEcoOpen = false;
let ccdMouseDownX = 0;
let ccdMouseDownY = 0;
let ccdMouseDownT = 0;
let bootReady = false;

const ccdCanvasEl = document.getElementById('cybercreek-canvas');
const afterlightFrameEl = document.getElementById('afterlight-frame');
const afterlightExitBtn = document.getElementById('afterlight-exit-btn');
afterlightExitBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  closeAfterlight({ returnToPromenade: true });
});
let afterlightOpen = false;
let afterlightLoaded = false;
let afterlightReady = false;
let afterlightExitCooldownUntil = 0;
let oceanAudioWasMutedBeforeAfterlight = false;

const villageFrameEl = document.getElementById('village-frame');
const villageExitBtn = document.getElementById('village-exit-btn');
villageExitBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  closeVillage({ returnToLakeside: true });
});
let villageOpen = false;
let villageLoaded = false;
let villageReady = false;
let villageExitCooldownUntil = 0;
let oceanAudioWasMutedBeforeVillage = false;
const ccdBarEl = document.getElementById('ccd-bar');
function hideOverlayBarImmediately(el) {
  if (!el) return;
  el.style.transition = 'none';
  el.classList.remove('visible');
  el.setAttribute('aria-hidden', 'true');
  void el.offsetWidth;
  el.style.transition = '';
}
function hideCcdBarImmediately() {
  hideOverlayBarImmediately(ccdBarEl);
}
const ccdEcoDrawerEl = document.getElementById('ccd-eco-drawer');
const ccdEcoBtnEl = document.getElementById('ccd-eco-btn');
const ccdEcoCloseEl = document.getElementById('ccd-eco-close');
const ccdEcoResetEl = document.getElementById('ccd-eco-reset');
const ccdQualityEl = document.getElementById('ccd-quality');
const ccdSpeciesListEl = document.getElementById('ccd-species-list');
const ccdTotalNEl = document.getElementById('ccd-total-n');
const ccdEcoTotalEl = document.getElementById('ccd-eco-total');
const ccdFollowBtnEl = document.getElementById('ccd-follow-btn');
const ccdExitBtnEl = document.getElementById('ccd-exit-btn');
const ccdFollowCardEl = document.getElementById('ccd-follow-card');
const ccdFnameEl = document.getElementById('ccd-fname');
const ccdFsciEl = document.getElementById('ccd-fsci');
const ccdFaboutEl = document.getElementById('ccd-fabout');
const ccdFinfoEl = document.getElementById('ccd-finfo');
const ccdFnextEl = document.getElementById('ccd-fnext');
const ccdFstopEl = document.getElementById('ccd-fstop');
const ccdFstop2El = document.getElementById('ccd-fstop2');

// ============================================================================
// Multi-Pass Render Targets (Shadow 2048, Refract HDR, Scene HDR, Half-Res Rays, 4-Mip Bloom)
// ============================================================================
const shadowDepthTex = new THREE.DepthTexture(SHADOW_RES, SHADOW_RES);
shadowDepthTex.type = THREE.UnsignedIntType;
shadowDepthTex.minFilter = THREE.NearestFilter;
shadowDepthTex.magFilter = THREE.NearestFilter;

const shadowTarget = new THREE.WebGLRenderTarget(SHADOW_RES, SHADOW_RES, {
  minFilter: THREE.NearestFilter,
  magFilter: THREE.NearestFilter,
  depthBuffer: true,
  depthTexture: shadowDepthTex,
});
sharedUniforms.uShadowTex.value = shadowDepthTex;

let renderW = 1;
let renderH = 1;
let refractTarget = null;
let sceneTarget = null;
let tRaysRaw = null;
let tRaysBlur = null;
let tPiscineAtmo = null;
let tPiscineAtmoBlur = null;
const bloomDown = [];
const bloomUp = [];

const refractCopyMat = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  depthTest: true,
  depthFunc: THREE.AlwaysDepth,
  depthWrite: true,
  uniforms: {
    uSrcColor: { value: null },
    uSrcDepth: { value: null },
  },
  vertexShader: /* glsl */ `
    out vec2 vUv;
    void main() {
      vUv = position.xy * 0.5 + 0.5;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D uSrcColor;
    uniform sampler2D uSrcDepth;
    in vec2 vUv;
    layout(location = 0) out vec4 fragColor;
    void main() {
      fragColor = texture(uSrcColor, vUv);
      gl_FragDepth = texture(uSrcDepth, vUv).r;
    }
  `,
});

function createTargets(w, h) {
  if (refractTarget) refractTarget.dispose();
  if (sceneTarget) sceneTarget.dispose();
  if (tRaysRaw) tRaysRaw.dispose();
  if (tRaysBlur) tRaysBlur.dispose();
  if (tPiscineAtmo) tPiscineAtmo.dispose();
  if (tPiscineAtmoBlur) tPiscineAtmoBlur.dispose();
  for (const t of bloomDown) t.dispose();
  for (const t of bloomUp) t.dispose();
  bloomDown.length = 0;
  bloomUp.length = 0;

  renderW = Math.max(2, w);
  renderH = Math.max(2, h);

  const refractDepth = new THREE.DepthTexture(renderW, renderH);
  refractDepth.type = THREE.UnsignedIntType;
  refractDepth.minFilter = THREE.NearestFilter;
  refractDepth.magFilter = THREE.NearestFilter;

  refractTarget = new THREE.WebGLRenderTarget(renderW, renderH, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
    depthTexture: refractDepth,
  });
  sharedUniforms.uRefractTex.value = refractTarget.texture;
  sharedUniforms.uRefractDepth.value = refractDepth;

  const sceneDepth = new THREE.DepthTexture(renderW, renderH);
  sceneDepth.type = THREE.UnsignedIntType;
  sceneDepth.minFilter = THREE.NearestFilter;
  sceneDepth.magFilter = THREE.NearestFilter;

  sceneTarget = new THREE.WebGLRenderTarget(renderW, renderH, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
    depthTexture: sceneDepth,
  });

  const halfW = Math.max(2, Math.floor(renderW * 0.5));
  const halfH = Math.max(2, Math.floor(renderH * 0.5));
  tRaysRaw = new THREE.WebGLRenderTarget(halfW, halfH, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  });
  tRaysBlur = new THREE.WebGLRenderTarget(halfW, halfH, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  });
  tPiscineAtmo = new THREE.WebGLRenderTarget(halfW, halfH, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  });
  tPiscineAtmoBlur = new THREE.WebGLRenderTarget(halfW, halfH, {
    type: THREE.HalfFloatType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  });
  if (oceanCinema) oceanCinema.resize(halfW, halfH);
  if (vessel) vessel.resize(renderW, renderH);
  if (diffractionGlare) diffractionGlare.resize(renderW, renderH);
  if (volumetricClouds) volumetricClouds.resize(renderW, renderH);

  let mw = halfW;
  let mh = halfH;
  for (let i = 0; i < 4; i++) {
    bloomDown.push(
      new THREE.WebGLRenderTarget(mw, mh, {
        type: THREE.HalfFloatType,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        depthBuffer: false,
      })
    );
    if (i < 3) {
      bloomUp.push(
        new THREE.WebGLRenderTarget(mw, mh, {
          type: THREE.HalfFloatType,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          depthBuffer: false,
        })
      );
    }
    mw = Math.max(2, Math.floor(mw * 0.5));
    mh = Math.max(2, Math.floor(mh * 0.5));
  }
}

// ============================================================================
// Screen-Space Shader Passes (W_RAYS, W_RBLUR, W_BLIT, W_POST — GLSL3)
// ============================================================================
const PASS_VS = /* glsl */ `
  out vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

// 1. Half-Resolution Volumetric Crepuscular God Rays (W_RAYS)
const raysUniforms = {
  ...sharedUniforms,
  uSceneDepth: { value: null },
  uTanHalfFov: { value: Math.tan(THREE.MathUtils.degToRad(31)) },
  uAspect: { value: 1.0 },
  uNear: { value: 0.25 },
  uFar: { value: 1200.0 },
};

const raysMat = new THREE.ShaderMaterial({
  uniforms: raysUniforms,
  vertexShader: PASS_VS,
  fragmentShader: /* glsl */ `
    precision highp float;
    precision highp sampler3D;

    uniform sampler2D uSceneDepth;
    uniform float uTanHalfFov;
    uniform float uAspect;
    uniform float uNear;
    uniform float uFar;

    ${MEDIUM_GLSL}

    in vec2 vUv;
    layout(location = 0) out vec4 fragColor;

    float linearizeDepth(float d) {
      float zNdc = d * 2.0 - 1.0;
      return (2.0 * uNear * uFar) / (uFar + uNear - zNdc * (uFar - uNear));
    }

    void main() {
      // Fade cleanly to zero when camera emerges above wave surface
      float effSurfY = max(uWaveHeight, uCamWaveY);
      float underwater = 1.0 - smoothstep(effSurfY - 0.15, effSurfY + 0.2, uCamPos.y);
      if (underwater < 0.005) {
        fragColor = vec4(0.0);
        return;
      }

      vec2 ndc = vUv * 2.0 - 1.0;
      vec3 rayUnnorm = uCamFwd + uCamRight * (ndc.x * uTanHalfFov * uAspect) + uCamUp * (ndc.y * uTanHalfFov);
      vec3 rd = normalize(rayUnnorm);

      float rawD = texture(uSceneDepth, vUv).r;
      float tMax = 72.0;
      if (rawD < 0.9999) {
        float linZ = linearizeDepth(rawD);
        tMax = min(tMax, linZ / max(dot(rd, uCamFwd), 1e-4));
      }

      // Asymmetric forward-scattering Mie phase toward sun (clamped for smooth shaft core)
      float cosS = dot(rd, uSunDir);
      float g = 0.68;
      float hg = (1.0 - g * g) / pow(max(1.0 + g * g - 2.0 * g * cosS, 0.05), 1.5);
      float phase = 0.25 + 0.75 * min(hg * 0.28, 1.8);
      float bhCamDist = smoothstep(46.0, 24.0, length(uCamPos.xz - vec2(61.5, 64.5)));
      float rayPhase = mix(phase, max(phase, 0.48), bhCamDist);

      const int STEPS = ${isMobileDevice ? 14 : 28};
      float stepL = (tMax - 0.6) / float(STEPS);
      if (stepL <= 0.001) {
        fragColor = vec4(0.0);
        return;
      }

      float jitter = ign(gl_FragCoord.xy + vec2(fract(uTime * 13.7) * 89.0, fract(uTime * 7.3) * 61.0));
      vec3 accum = vec3(0.0);

      for (int i = 0; i < STEPS; i++) {
        float t = 0.6 + (float(i) + jitter) * stepL;
        vec3 wp = uCamPos + rd * t;
        if (wp.y > effSurfY) continue;

        float sh = shadow1(wp);
        if (sh > 0.01) {
          float bhHere = blueHoleFactor(wp);
          float alpHere = alpineBasinMask(wp);
          vec2 q = wp.xz - uSunDir.xz * ((wp.y - effSurfY) / max(uSunDir.y, 0.15));
          float ca1 = textureLod(uWaterTex, q / 24.0, 1.8).r;
          float ca2 = textureLod(uWaterTex, q.yx / 9.5 + 0.3, 1.2).r;
          float caFine = textureLod(uWaterTex, q / 4.8 - vec2(uTime * 0.015, 0.0), 0.8).r;
          float pat = smoothstep(0.30, 0.70, ca1) * smoothstep(0.15, 0.60, ca2);
          float bhStreaks = smoothstep(0.20, 0.84, caFine) * smoothstep(0.14, 0.72, ca1);
          vec4 vSample = vol(wp);
          float skyOpen = mix(vSample.g * (0.40 + 0.60 * vSample.x), 0.92, alpHere);
          // Inside Blue Hole cavern, diagonal SUN_DIR shafts track true 3D skylight hole via shadow1(wp) + vSample.x
          float effOpen = mix(skyOpen, max(skyOpen, vSample.x * 0.88 + 0.12), bhHere);
          float nearFade = smoothstep(1.2, 5.0, t);
          float bhDepthFade = mix(1.0, smoothstep(-47.0, -14.0, wp.y) * 0.82 + 0.25, bhHere);
          vec3 beamPat = vec3(mix(0.08 + 2.65 * pat, 0.05 + 1.45 * bhStreaks + 0.55 * pat, bhHere));
          vec3 light = sunE(wp) * sh * beamPat * effOpen * nearFade * bhDepthFade * mix(1.0, 0.56, bhHere);
          vec3 ext = exp(-SIG * (t * 1.05));
          accum += light * ext * stepL;
        }
      }

      vec3 rayTint = mix(vec3(0.08, 0.34, 0.50), vec3(0.06, 0.30, 0.54), bhCamDist);
      vec3 col = accum * rayTint * rayPhase * 0.028 * underwater;
      fragColor = vec4(col, 1.0);
    }
  `,
  glslVersion: THREE.GLSL3,
  depthTest: false,
  depthWrite: false,
});
for (const k of Object.keys(sharedUniforms)) {
  raysMat.uniforms[k] = sharedUniforms[k];
}

// 2. Depth-Aware 3x3 Cross Bilateral Ray Blur (W_RBLUR)
const raysBlurMat = new THREE.ShaderMaterial({
  uniforms: {
    uRaysTex: { value: null },
    uSceneDepth: { value: null },
    uTexel: { value: new THREE.Vector2() },
  },
  vertexShader: PASS_VS,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D uRaysTex;
    uniform sampler2D uSceneDepth;
    uniform vec2 uTexel;
    in vec2 vUv;
    layout(location = 0) out vec4 fragColor;

    void main() {
      float cd = texture(uSceneDepth, vUv).r;
      vec3 sum = vec3(0.0);
      float wSum = 0.0;
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec2 uv = vUv + vec2(float(x), float(y)) * uTexel;
          float nd = texture(uSceneDepth, uv).r;
          float dw = exp(-abs(nd - cd) * 180.0);
          float sp = (x == 0 && y == 0) ? 1.5 : (abs(x) + abs(y) == 1 ? 1.0 : 0.7);
          float w = dw * sp;
          sum += texture(uRaysTex, uv).rgb * w;
          wSum += w;
        }
      }
      fragColor = vec4(sum / max(wSum, 1e-4), 1.0);
    }
  `,
  glslVersion: THREE.GLSL3,
  depthTest: false,
  depthWrite: false,
});

// 3. Karis HDR Bloom Downsample & Tent Upsample (W_BLIT)
const bloomDownMat = new THREE.ShaderMaterial({
  uniforms: {
    uSrcTex: { value: null },
    uTexel: { value: new THREE.Vector2() },
    uIsFirst: { value: 1.0 },
  },
  vertexShader: PASS_VS,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D uSrcTex;
    uniform vec2 uTexel;
    uniform float uIsFirst;
    in vec2 vUv;
    layout(location = 0) out vec4 fragColor;

    float luma(vec3 c) {
      return dot(c, vec3(0.2126, 0.7152, 0.0722));
    }

    vec3 thresholdSample(vec3 c) {
      if (uIsFirst < 0.5) return c;
      float l = luma(c);
      float soft = smoothstep(0.95, 1.90, l) * max(l - 0.85, 0.0) / max(l, 1e-4);
      // Karis weight suppresses single-pixel glint fireflies
      float karis = 1.0 / (1.0 + l);
      return c * soft * karis;
    }

    void main() {
      vec3 c0 = thresholdSample(texture(uSrcTex, vUv).rgb);
      vec3 c1 = thresholdSample(texture(uSrcTex, vUv + vec2(-uTexel.x, -uTexel.y)).rgb);
      vec3 c2 = thresholdSample(texture(uSrcTex, vUv + vec2( uTexel.x, -uTexel.y)).rgb);
      vec3 c3 = thresholdSample(texture(uSrcTex, vUv + vec2(-uTexel.x,  uTexel.y)).rgb);
      vec3 c4 = thresholdSample(texture(uSrcTex, vUv + vec2( uTexel.x,  uTexel.y)).rgb);
      vec3 res = (c0 * 0.4 + (c1 + c2 + c3 + c4) * 0.15);
      fragColor = vec4(max(res, vec3(0.0)), 1.0);
    }
  `,
  glslVersion: THREE.GLSL3,
  depthTest: false,
  depthWrite: false,
});

const bloomUpMat = new THREE.ShaderMaterial({
  uniforms: {
    uLowTex: { value: null },
    uBaseTex: { value: null },
    uTexel: { value: new THREE.Vector2() },
  },
  vertexShader: PASS_VS,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform sampler2D uLowTex;
    uniform sampler2D uBaseTex;
    uniform vec2 uTexel;
    in vec2 vUv;
    layout(location = 0) out vec4 fragColor;

    void main() {
      vec3 tent =
        texture(uLowTex, vUv + vec2(-uTexel.x, -uTexel.y)).rgb * 1.0 +
        texture(uLowTex, vUv + vec2(      0.0, -uTexel.y)).rgb * 2.0 +
        texture(uLowTex, vUv + vec2( uTexel.x, -uTexel.y)).rgb * 1.0 +
        texture(uLowTex, vUv + vec2(-uTexel.x,       0.0)).rgb * 2.0 +
        texture(uLowTex, vUv).rgb * 4.0 +
        texture(uLowTex, vUv + vec2( uTexel.x,       0.0)).rgb * 2.0 +
        texture(uLowTex, vUv + vec2(-uTexel.x,  uTexel.y)).rgb * 1.0 +
        texture(uLowTex, vUv + vec2(      0.0,  uTexel.y)).rgb * 2.0 +
        texture(uLowTex, vUv + vec2( uTexel.x,  uTexel.y)).rgb * 1.0;
      vec3 base = texture(uBaseTex, vUv).rgb;
      fragColor = vec4(base + tent * (1.0 / 16.0) * 0.72, 1.0);
    }
  `,
  glslVersion: THREE.GLSL3,
  depthTest: false,
  depthWrite: false,
});

// 4. Final Composite Pass: Underwater Cinema Optics (Temporal GTAO + God Rays + Dive-Torch + Auto-Exposure + Sun Starburst + Edge Chromatic Fringe + Micro-Sharpen + Bloom + ACES + Gamma + IGN)
const postUniforms = {
  ...sharedUniforms,
  uSceneTex: { value: null },
  uSceneDepth: { value: null },
  uRaysTex: { value: null },
  uBloomTex: { value: null },
  uBloomTight: { value: null },
  uBloomBroad: { value: null },
  uBloomHalo: { value: null },
  uGlareTex: { value: null },
  uGlareActive: { value: 0.0 },
  uStormIris: { value: 1.0 },
  uStormWet: { value: 0.0 },
  uPiscineAtmoTex: { value: null },
  uOceanAtmoTex: { value: null },
  uOceanMeterTex: { value: null },
  uRaysTexel: { value: new THREE.Vector2() },
  uSceneTexel: { value: new THREE.Vector2(1 / 1280, 1 / 720) },
  uBloomEnabled: { value: 1.0 },
  uRaysEnabled: { value: 1.0 },
  uOceanCinemaActive: { value: 0.0 },
  uOceanSunUV: { value: new THREE.Vector2(0.5, 0.8) },
  uPiscineInside: { value: 0.0 },
  uPiscineAtmoActive: { value: 0.0 },
  uPiscineSunUV: { value: new THREE.Vector2(0.15, 0.82) },
  uPiscineSunVis: { value: 0.0 },
  uPiscineSunW: { value: new THREE.Vector3(-0.71, 0.33, 0.62).normalize() },
  uPiscineAspect: { value: 16 / 9 },
  uPiscineTanHalfFov: { value: Math.tan(THREE.MathUtils.degToRad(31)) },
  uForestSunUV: { value: new THREE.Vector2(0.34, 0.56) },
  uForestSunVis: { value: 0.0 },
  uForestFieldCos: { value: 1.0 },
  uForestFieldSin: { value: 0.0 },
  uForestFieldDir: { value: new THREE.Vector2(1.0, 0.0) },
  uForestFlareStrength: { value: 1.0 },
  uForestFlareMix: { value: 1.0 },
  uCoastalSunUV: { value: new THREE.Vector2(0.32, 0.72) },
  uCoastalSunVis: { value: 0.0 },
};

const postMat = new THREE.ShaderMaterial({
  uniforms: postUniforms,
  vertexShader: PASS_VS,
  fragmentShader: /* glsl */ `
    precision highp float;
    precision highp sampler3D;

    uniform sampler2D uSceneTex;
    uniform sampler2D uSceneDepth;
    uniform sampler2D uRaysTex;
    uniform sampler2D uBloomTex;
    uniform sampler2D uBloomTight;
    uniform sampler2D uBloomBroad;
    uniform sampler2D uBloomHalo;
    uniform sampler2D uGlareTex;
    uniform float uGlareActive;
    uniform float uStormIris;
    uniform float uStormWet;
    uniform sampler2D uPiscineAtmoTex;
    uniform sampler2D uOceanAtmoTex;
    uniform sampler2D uOceanMeterTex;
    uniform vec2 uRaysTexel;
    uniform vec2 uSceneTexel;
    uniform float uBloomEnabled;
    uniform float uRaysEnabled;
    uniform float uOceanCinemaActive;
    uniform vec2 uOceanSunUV;
    uniform float uPiscineInside;
    uniform float uPiscineAtmoActive;
    uniform vec2 uPiscineSunUV;
    uniform float uPiscineSunVis;
    uniform vec3 uPiscineSunW;
    uniform float uPiscineAspect;
    uniform float uPiscineTanHalfFov;
    uniform vec2 uForestSunUV;
    uniform float uForestSunVis;
    uniform float uForestFieldCos;
    uniform float uForestFieldSin;
    uniform vec2 uForestFieldDir;
    uniform float uForestFlareStrength;
    uniform float uForestFlareMix;
    uniform float uTunnelDark;
    uniform vec2 uCoastalSunUV;
    uniform float uCoastalSunVis;

    ${MEDIUM_GLSL}

    in vec2 vUv;
    layout(location = 0) out vec4 fragColor;

    vec4 sampleOceanAtmoBilateral(vec2 uv) {
      float cd = texture(uSceneDepth, uv).r;
      vec4 sum = vec4(0.0);
      float wSum = 0.0;
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec2 suv = clamp(uv + vec2(float(x), float(y)) * uRaysTexel * 0.78, 0.002, 0.998);
          float sd = texture(uSceneDepth, suv).r;
          float w = exp(-abs(sd - cd) * 210.0);
          sum += texture(uOceanAtmoTex, suv) * w;
          wSum += w;
        }
      }
      return sum / max(wSum, 1e-4);
    }

    vec3 sampleRaysBilateral(vec2 uv) {
      float cd = texture(uSceneDepth, uv).r;
      vec3 sum = vec3(0.0);
      float wSum = 0.0;
      for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
          vec2 suv = uv + vec2(float(x), float(y)) * uRaysTexel * 0.75;
          float sd = texture(uSceneDepth, suv).r;
          float w = exp(-abs(sd - cd) * 220.0);
          sum += texture(uRaysTex, suv).rgb * w;
          wSum += w;
        }
      }
      return sum / max(wSum, 1e-4);
    }

    // Underwater Snell's Window & Tropical Sky 10-Blade Optical Sun Starburst + Dual Lens Ghosts
    vec3 evalOceanSunStarburst(vec2 uv, float sunVis, float uwCam) {
      if (sunVis < 0.01) return vec3(0.0);
      vec2 sc = vec2(uPiscineAspect, 1.0);
      vec2 d = (uv - uOceanSunUV) * sc;
      float r = length(d);
      float a = atan(d.y, d.x);

      // Gentle underwater wave shimmer on refined optical aperture diffraction spikes!
      float shimmer = uwCam * 0.12 * sin(uTime * 1.9 + a * 3.0);
      float blades = pow(abs(cos(a * 5.0 + 0.28 + shimmer)), 36.0) * 0.82 / (1.0 + r * r * 220.0);
      float softRays = pow(abs(cos(a * 5.0 + 0.28)), 8.0) * 0.085 / (1.0 + r * r * 42.0);
      float coreGlow = 0.028 / (r * r * 180.0 + 0.022);

      vec3 tint = mix(vec3(1.25, 0.84, 0.42), vec3(0.52, 0.96, 1.05), uwCam);
      vec3 col = tint * (blades + softRays + coreGlow);

      // Opposite-axis optical waterproof-housing lens ghost rings (aqua + amber)
      vec2 v = (uOceanSunUV - 0.5) * sc;
      vec2 p = (uv - 0.5) * sc;
      float ringDist = length(p + 0.68 * v);
      vec3 ringCol = mix(vec3(0.24, 0.52, 0.44), vec3(0.18, 0.66, 0.82), uwCam);
      col += ringCol * 0.024 * (1.0 - smoothstep(0.020, 0.042, abs(ringDist - 0.072)));
      vec3 discCol = mix(vec3(1.0, 0.56, 0.24), vec3(0.32, 0.78, 0.86), uwCam);
      col += discCol * 0.045 * (1.0 - smoothstep(0.0, 0.125, length(p - 0.38 * v)));
      return col * sunVis * mix(0.75, 0.95, uwCam);
    }

    // Depth-aware 2x2 bilateral upsample for Piscine Volumetric Sun Shafts + Contact AO
    vec3 samplePiscineAtmoBilateral(vec2 uv, float linZ) {
      vec2 dims = vec2(textureSize(uPiscineAtmoTex, 0));
      vec2 xy = uv * dims - 0.5;
      vec2 f = fract(xy);
      vec3 acc = vec3(0.0);
      float wSum = 0.0;
      for (int i = 0; i < 4; i++) {
        vec2 off = vec2(float(i & 1), float(i >> 1));
        vec4 s = texture(uPiscineAtmoTex, (floor(xy) + off + 0.5) / dims);
        vec2 bw = mix(vec2(1.0) - f, f, off);
        float dz = (s.a - linZ) / (0.12 + 0.055 * linZ);
        float w = bw.x * bw.y / (1.0 + dz * dz);
        acc += s.rgb * w;
        wSum += w;
      }
      return acc / max(wSum, 1e-5);
    }

    // Cleanroom 10-Blade Optical Sun Starburst Diffraction + Dual Lens Ghost Rings
    vec3 evalPiscineSunStarburst(vec2 uv) {
      if (uPiscineSunVis < 0.01) return vec3(0.0);
      float skyVis = 0.0;
      for (int i = 0; i < 9; i++) {
        float ang = float(i) * 0.78539816;
        float rad = i == 0 ? 0.0 : 0.044;
        vec2 tap = clamp(uPiscineSunUV + vec2(cos(ang) / max(uPiscineAspect, 0.5), sin(ang)) * rad, 0.002, 0.998);
        float d = texture(uSceneDepth, tap).r;
        skyVis += step(0.992, d);
      }
      skyVis = smoothstep(0.04, 0.52, skyVis / 9.0) * uPiscineSunVis;
      if (skyVis < 0.005) return vec3(0.0);

      vec2 sc = vec2(uPiscineAspect, 1.0);
      vec2 d = (uv - uPiscineSunUV) * sc;
      float r = length(d);
      float a = atan(d.y, d.x);
      float blades = pow(abs(cos(a * 5.0 + 0.32)), 32.0) * 1.65 / (1.0 + r * r * 115.0);
      float softRays = pow(abs(cos(a * 5.0 + 0.32)), 7.0) * 0.24 / (1.0 + r * r * 24.0);
      float coreGlow = 0.075 / (r * r * 120.0 + 0.015);
      vec3 col = vec3(1.35, 0.76, 0.26) * (blades + softRays + coreGlow);

      vec2 v = (uPiscineSunUV - 0.5) * sc;
      vec2 p = (uv - 0.5) * sc;
      float ringDist = length(p + 0.72 * v);
      col += vec3(0.24, 0.46, 0.38) * 0.022 * (1.0 - smoothstep(0.024, 0.044, abs(ringDist - 0.075)));
      col += vec3(1.0, 0.52, 0.20) * 0.068 * (1.0 - smoothstep(0.0, 0.135, length(p - 0.40 * v)));
      return col * skyVis;
    }

    vec3 acesFilmic(vec3 x) {
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }

    // Exact Storm Passage film.glsl tone grade & convex refractive HDR lens water beads!
    vec3 stormGrade(vec3 c) {
      c = max(vec3(0.0), c);
      return clamp((c * (2.51 * c + 0.055)) / (c * (2.43 * c + 0.59) + 0.165), 0.0, 1.0);
    }

    float spHash(vec2 p) {
      vec3 p3 = fract(p.xyx * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    vec4 spBead(vec2 uv, float scale, float rate, float threshold) {
      vec2 grid = uv * scale;
      vec2 id = floor(grid);
      float seed = spHash(id + 41.3);
      float t = uTime * (0.17 + 0.22 * seed) * rate + seed * 71.0;
      float age = fract(t);
      float choice = spHash(id + floor(t) * 0.153);
      float strength = smoothstep(threshold, threshold + 0.16, choice + uStormWet * 0.21);
      strength *= smoothstep(0.0, 0.05, age) * (1.0 - smoothstep(0.53, 1.0, age));
      vec2 st = fract(grid) - 0.5;
      st.x += (seed - 0.5) * 0.68 + 0.011 * sin(12.0 * age + seed * 10.0);
      float slip = smoothstep(0.26, 0.98, age) * (0.063 + 0.63 * seed);
      st.y += slip * (0.61 + 0.39 * choice) - 0.32 + 0.476 * spHash(id + 6.9);
      strength *= 1.0 - smoothstep(0.29, 0.48, abs(st.y - slip * (0.61 + 0.39 * choice) + 0.32 - 0.476 * spHash(id + 6.9)));
      float radius = 0.027 + 0.096 * spHash(id + floor(t) + 9.0);
      vec2 local = st / vec2(radius, radius * (1.08 + slip * 0.91));
      local.x *= 1.0 + 0.172 * clamp(local.y, -1.0, 1.0);
      float r = length(local);
      float body = (1.0 - smoothstep(0.32, 1.17, r)) * strength;
      float sparkle = exp(-23.0 * dot(local + vec2(0.21, 0.56), local + vec2(0.21, 0.56))) * strength;
      return vec4(local * body * 0.034, body, sparkle);
    }

    vec3 spSoftTap(sampler2D img, vec2 uv, float r) {
      vec2 d = r * uSceneTexel;
      return (texture(img, uv).rgb * 4.0 + texture(img, uv + d).rgb + texture(img, uv - d).rgb +
        texture(img, uv + d * vec2(-1.0, 1.0)).rgb + texture(img, uv + d * vec2(1.0, -1.0)).rgb) * 0.125;
    }

    // Exact Storm Passage film.glsl diagonal specular & rigging anti-aliasing!
    float spEdgeLuma(vec3 c) {
      float y = dot(max(c, vec3(0.0)), vec3(0.25, 0.61, 0.14));
      return sqrt(y / (y + 0.24));
    }

    vec3 spResolveEdges(vec2 uv) {
      vec2 d = 0.72 * uSceneTexel;
      vec3 c = texture(uSceneTex, uv).rgb;
      float m = spEdgeLuma(c);
      float a = spEdgeLuma(texture(uSceneTex, uv - d).rgb);
      float b = spEdgeLuma(texture(uSceneTex, uv + vec2(d.x, -d.y)).rgb);
      float e = spEdgeLuma(texture(uSceneTex, uv + vec2(-d.x, d.y)).rgb);
      float f = spEdgeLuma(texture(uSceneTex, uv + d).rgb);
      float low = min(m, min(min(a, b), min(e, f)));
      float high = max(m, max(max(a, b), max(e, f)));
      float width = high - low;
      if (width < max(0.049, 0.146 * high)) return c;
      vec2 edge = vec2((e + f) - (a + b), (a + e) - (b + f));
      float norm = max(abs(edge.x), abs(edge.y)) + 0.013;
      vec2 offset = (edge / norm) * uSceneTexel;
      vec3 mid = 0.5 * (texture(uSceneTex, clamp(uv + 0.535 * offset, 0.001, 0.999)).rgb
                      + texture(uSceneTex, clamp(uv - 0.535 * offset, 0.001, 0.999)).rgb);
      vec3 far = 0.5 * mid + 0.25 * (texture(uSceneTex, clamp(uv + 1.57 * offset, 0.001, 0.999)).rgb
                                   + texture(uSceneTex, clamp(uv - 1.57 * offset, 0.001, 0.999)).rgb);
      float l = spEdgeLuma(far);
      vec3 filtered = (l < low || l > high) ? mid : far;
      return mix(c, filtered, 0.71 * smoothstep(0.055, 0.24, width));
    }

    // ============================================================================
    // Filmic HDR Lens Flare & Sunset Print Compositor (threejs-procedural-vfx/filmic-lens-flare)
    // Replaces hardcoded Forest Drive afterglow/streak with HDR emitter extraction,
    // 4 radial highlight ghosts, finite field-angle-deformed pupil families, spectral
    // pupil dispersion ring, 8-ray aperture star, localized bloom, veiling glare & film response.
    // ============================================================================
    float fdGaussian(float x, float falloff) {
      return exp(-x * x * falloff);
    }

    float fdRayGaussian(float x, float falloff, float minWidth) {
      float baseVar = 1.0 / max(falloff, 1e-4);
      float effVar = baseVar + 0.55 * minWidth * minWidth;
      return exp(-(x * x) / max(effVar, 1e-8)) * sqrt(baseVar / max(effVar, 1e-8));
    }

    float fdEllipse(vec2 suv, vec2 center, float rx, float ry, float aspect) {
      float dx = (suv.x - center.x) * aspect / rx;
      float dy = (suv.y - center.y) / ry;
      return exp(-(dx * dx + dy * dy));
    }

    vec2 fdGhostPos(vec2 src, float t) {
      return mix(src, vec2(0.5, 0.5), t);
    }

    vec2 fdOpticalAxis(vec2 src, float aspect) {
      vec2 raw = vec2((0.5 - src.x) * aspect, 0.5 - src.y);
      return raw / max(length(raw), 1e-5);
    }

    float fdOrientedEllipticalRing(
      vec2 suv,
      vec2 ringCenter,
      vec2 radialDir,
      float radialRadius,
      float tangentRadius,
      float width,
      float aspect
    ) {
      vec2 tangent = vec2(-radialDir.y, radialDir.x);
      vec2 rel = vec2((suv.x - ringCenter.x) * aspect, suv.y - ringCenter.y);
      float qr = dot(rel, radialDir) / radialRadius;
      float qt = dot(rel, tangent) / tangentRadius;
      float q = length(vec2(qr, qt));
      float e = (q - 1.0) / width;
      return exp(-e * e);
    }

    float fdOrientedEllipse(
      vec2 suv,
      vec2 ellipseCenter,
      vec2 radialDir,
      float radialRadius,
      float tangentRadius,
      float aspect
    ) {
      vec2 tangent = vec2(-radialDir.y, radialDir.x);
      vec2 rel = vec2((suv.x - ellipseCenter.x) * aspect, suv.y - ellipseCenter.y);
      float qr = dot(rel, radialDir) / radialRadius;
      float qt = dot(rel, tangent) / tangentRadius;
      return exp(-(qr * qr + qt * qt));
    }

    float fdFieldPupilEllipse(vec2 suv, vec2 ghostCenter, vec2 radialDir, float baseRadius, float aspect) {
      float projectedRadial = baseRadius * max(uForestFieldCos, 0.34);
      return fdOrientedEllipse(suv, ghostCenter, radialDir, projectedRadial, baseRadius, aspect);
    }

    float fdFieldPupilRing(vec2 suv, vec2 ghostCenter, vec2 radialDir, float baseRadius, float width, float aspect) {
      float projectedRadial = baseRadius * max(uForestFieldCos, 0.34);
      return fdOrientedEllipticalRing(suv, ghostCenter, radialDir, projectedRadial, baseRadius, width, aspect);
    }

    float fdAxisEllipse(vec2 suv, vec2 center, vec2 axis, float longRadius, float shortRadius, float aspect) {
      vec2 rel = vec2((suv.x - center.x) * aspect, suv.y - center.y);
      float alongRaw = dot(rel, axis);
      float along = alongRaw / longRadius;
      vec2 perpVec = rel - axis * alongRaw;
      float across = length(perpVec) / shortRadius;
      return exp(-(along * along + across * across));
    }

    float fdHotAt(vec2 wuv) {
      float bx = smoothstep(0.002, 0.024, wuv.x) * (1.0 - smoothstep(0.976, 0.998, wuv.x));
      float by = smoothstep(0.002, 0.024, wuv.y) * (1.0 - smoothstep(0.976, 0.998, wuv.y));
      float border = bx * by;
      if (border <= 1e-4) return 0.0;
      float skyMask = smoothstep(0.9985, 0.9998, texture(uSceneDepth, wuv).r);
      if (skyMask <= 1e-4) return 0.0;
      vec3 c = texture(uSceneTex, wuv).rgb;
      if (any(isnan(c)) || any(isinf(c))) return 0.0;
      float l = dot(max(c, vec3(0.0)), vec3(0.2126, 0.7152, 0.0722));
      float gate = smoothstep(4.0, 18.0, l);
      return gate * (clamp(l / 14.0, 0.0, 4.0) + 0.18) * skyMask * border;
    }

    vec2 fdRadialWarpUV(vec2 suv, float k) {
      return vec2(0.5 + (suv.x - 0.5) / k, 0.5 + (suv.y - 0.5) / k);
    }

    vec3 fdRadialGhostRGB(vec2 suv, float k, float dispersion) {
      return vec3(
        fdHotAt(fdRadialWarpUV(suv, k - dispersion)),
        fdHotAt(fdRadialWarpUV(suv, k)),
        fdHotAt(fdRadialWarpUV(suv, k + dispersion))
      );
    }

    // Multi-tap solar aperture depth transmittance so mountains, pine needles, bridge girders & cockpit roof occlude naturally
    float evalForestSunOcclusion(vec2 sunUv, float aspect) {
      float invAsp = 1.0 / max(aspect, 0.5);
      float visAcc = step(0.9990, texture(uSceneDepth, clamp(sunUv, 0.002, 0.998)).r) * 2.0;
      float wAcc = 2.0;
      for (int i = 0; i < 6; i++) {
        float a1 = float(i) * 1.04719755;
        vec2 tap1 = clamp(sunUv + vec2(cos(a1) * invAsp, sin(a1)) * 0.013, 0.002, 0.998);
        visAcc += step(0.9990, texture(uSceneDepth, tap1).r) * 1.2;
        wAcc += 1.2;

        float a2 = a1 + 0.52359878;
        vec2 tap2 = clamp(sunUv + vec2(cos(a2) * invAsp, sin(a2)) * 0.030, 0.002, 0.998);
        visAcc += step(0.9990, texture(uSceneDepth, tap2).r) * 0.8;
        wAcc += 0.8;
      }
      return smoothstep(0.03, 0.68, visAcc / wAcc);
    }

    vec3 evalForestFilmicFlareLayer(vec2 suv, float sunVis, float aspect, out vec3 flareBloomOut) {
      flareBloomOut = vec3(0.0);
      float effMix = clamp(uForestFlareMix, 0.0, 1.0);
      float effStrength = clamp(uForestFlareStrength, 0.0, 2.0);
      if (sunVis < 0.001 || effMix < 0.001 || effStrength < 0.001) return vec3(0.0);

      vec2 src = uForestSunUV;
      vec2 center = vec2(0.5, 0.5);
      vec2 p = vec2((suv.x - src.x) * aspect, suv.y - src.y);
      float d = length(p);
      vec2 radialDir = uForestFieldDir;
      vec2 axisDir = fdOpticalAxis(src, aspect);

      float core = fdGaussian(d, 820.0) * 9.4;
      float nearGlow = fdGaussian(d, 92.0) * 2.20;
      float midGlow = fdGaussian(d, 22.0) * 0.96;
      float wideGlow = fdGaussian(d, 5.8) * 0.36;

      float inwardVeil = fdAxisEllipse(suv, mix(src, center, 0.34), axisDir, 0.72, 0.27, aspect) * 0.52;
      float sourceWash = fdEllipse(suv, mix(src, center, 0.19), 0.62, 0.44, aspect) * 0.32;
      float amberFog = fdEllipse(suv, mix(src, center, 0.42) + vec2(-0.035, -0.010), 0.68, 0.31, aspect) * 0.19;
      float redVeil = fdEllipse(suv, mix(src, center, 0.47) + vec2(-0.060, 0.010), 0.54, 0.24, aspect) * 0.115;

      vec3 flare =
          vec3(1.00, 0.90, 0.72) * core
        + vec3(1.00, 0.42, 0.075) * nearGlow
        + vec3(1.00, 0.24, 0.030) * midGlow
        + vec3(1.00, 0.13, 0.015) * wideGlow
        + vec3(1.00, 0.28, 0.045) * inwardVeil
        + vec3(1.00, 0.22, 0.030) * sourceWash
        + vec3(0.92, 0.20, 0.025) * amberFog
        + vec3(0.62, 0.045, 0.025) * redVeil;

      // 4 plate-derived chromatic radial ghosts from live HDR scene texture
      flare += fdRadialGhostRGB(suv, -1.05, 0.010) * vec3(0.090, 0.078, 0.082)
             + fdRadialGhostRGB(suv, -0.73, 0.007) * vec3(0.075, 0.068, 0.074)
             + fdRadialGhostRGB(suv, -0.50, 0.0045) * vec3(0.055, 0.052, 0.060)
             + fdRadialGhostRGB(suv, -0.31, 0.0030) * vec3(0.038, 0.036, 0.043);

      // Finite calibrated pupil ghost families along optical axis
      vec2 gTerminalA = fdGhostPos(src, 2.12);
      vec2 gTerminalB = fdGhostPos(src, 2.28);
      vec2 gCool = fdGhostPos(src, 1.84);
      vec2 gWarm0 = fdGhostPos(src, 1.62);
      vec2 gWarm1 = fdGhostPos(src, 1.48);
      vec2 gBead0 = fdGhostPos(src, 1.34);
      vec2 gBead1 = fdGhostPos(src, 1.23);
      vec2 gBead2 = fdGhostPos(src, 1.15);
      vec2 gBead3 = fdGhostPos(src, 1.08);
      vec2 gBead4 = fdGhostPos(src, 1.03);

      float terminalAOuter = fdFieldPupilEllipse(suv, gTerminalA, radialDir, 0.086, aspect);
      float terminalAInner = fdFieldPupilEllipse(suv, gTerminalA, radialDir, 0.052, aspect);
      float terminalAHalo  = fdFieldPupilEllipse(suv, gTerminalA, radialDir, 0.132, aspect);
      float terminalBOuter = fdFieldPupilEllipse(suv, gTerminalB, radialDir, 0.102, aspect);
      float terminalBInner = fdFieldPupilEllipse(suv, gTerminalB, radialDir, 0.064, aspect);
      float terminalBHalo  = fdFieldPupilEllipse(suv, gTerminalB, radialDir, 0.154, aspect);

      float coolCore  = fdFieldPupilEllipse(suv, gCool, radialDir, 0.047, aspect);
      float coolShell = fdFieldPupilRing(suv, gCool, radialDir, 0.059, 0.22, aspect);
      float coolLeak  = fdFieldPupilEllipse(suv, gCool, radialDir, 0.067, aspect);
      float coolHalo  = fdFieldPupilEllipse(suv, gCool, radialDir, 0.104, aspect);

      float warm0Outer = fdFieldPupilEllipse(suv, gWarm0, radialDir, 0.058, aspect);
      float warm0Inner = fdFieldPupilEllipse(suv, gWarm0, radialDir, 0.037, aspect);
      float warm0Halo  = fdFieldPupilEllipse(suv, gWarm0, radialDir, 0.094, aspect);
      float warm1      = fdFieldPupilEllipse(suv, gWarm1, radialDir, 0.027, aspect);
      float warm1Halo  = fdFieldPupilEllipse(suv, gWarm1, radialDir, 0.052, aspect);

      float bead0 = fdFieldPupilEllipse(suv, gBead0, radialDir, 0.0078, aspect);
      float bead1 = fdFieldPupilEllipse(suv, gBead1, radialDir, 0.0062, aspect);
      float bead2 = fdFieldPupilEllipse(suv, gBead2, radialDir, 0.0049, aspect);
      float bead3 = fdFieldPupilEllipse(suv, gBead3, radialDir, 0.0036, aspect);
      float bead4 = fdFieldPupilEllipse(suv, gBead4, radialDir, 0.0026, aspect);

      float residualHaze =
          fdAxisEllipse(suv, fdGhostPos(src, 2.34), axisDir, 0.24, 0.026, aspect) * 0.62
        + fdAxisEllipse(suv, fdGhostPos(src, 2.18), axisDir, 0.16, 0.035, aspect) * 0.38;

      flare +=
          vec3(1.00, 0.18, 0.030) * terminalAOuter * 0.27
        + vec3(1.00, 0.46, 0.17) * terminalAInner * 0.62
        + vec3(1.00, 0.31, 0.10) * terminalAHalo * 0.075
        + vec3(1.00, 0.28, 0.085) * terminalBOuter * 0.074
        + vec3(1.00, 0.54, 0.23) * terminalBInner * 0.032
        + vec3(1.00, 0.34, 0.12) * terminalBHalo * 0.024

        + vec3(0.53, 0.67, 1.00) * coolCore * 0.52
        + vec3(0.21, 0.54, 0.92) * coolShell * 0.21
        + vec3(1.00, 0.54, 0.22) * coolLeak * 0.066
        + vec3(0.28, 0.48, 0.92) * coolHalo * 0.052

        + vec3(1.00, 0.35, 0.14) * warm0Outer * 0.31
        + vec3(1.00, 0.67, 0.40) * warm0Inner * 0.43
        + vec3(1.00, 0.42, 0.16) * warm0Halo * 0.070
        + vec3(1.00, 0.84, 0.56) * warm1 * 0.35
        + vec3(1.00, 0.58, 0.30) * warm1Halo * 0.045

        + vec3(1.00, 0.74, 0.42) * bead0 * 0.27
        + vec3(1.00, 0.52, 0.18) * bead1 * 0.21
        + vec3(1.00, 0.82, 0.60) * bead2 * 0.15
        + vec3(0.98, 0.84, 0.74) * bead3 * 0.095
        + vec3(1.00, 0.58, 0.28) * bead4 * 0.052

        + vec3(1.00, 0.48, 0.16) * residualHaze * 0.036;

      // Spectral pupil dispersion ring at t = 1.62
      vec2 ringC = gWarm0;
      float spectralSpread = uForestFieldSin * 0.0075;
      float redRadius = 0.056 + spectralSpread;
      float greenRadius = 0.056;
      float blueRadius = max(0.043, 0.056 - spectralSpread);

      float redRing   = fdFieldPupilRing(suv, ringC, radialDir, redRadius, 0.180, aspect);
      float greenRing = fdFieldPupilRing(suv, ringC, radialDir, greenRadius, 0.168, aspect);
      float blueRing  = fdFieldPupilRing(suv, ringC, radialDir, blueRadius, 0.185, aspect);
      float ringCore  = fdFieldPupilEllipse(suv, ringC, radialDir, 0.033, aspect);

      float ringOutside = max(max(-ringC.x, ringC.x - 1.0), max(-ringC.y, ringC.y - 1.0));
      float ringFrameGate = 1.0 - smoothstep(0.02, 0.18, ringOutside);
      float ringGate = sunVis * ringFrameGate;

      flare +=
          vec3(1.00, 0.10, 0.015) * redRing * 0.080 * ringGate
        + vec3(0.20, 0.52, 0.075) * greenRing * 0.044 * ringGate
        + vec3(0.15, 0.22, 0.92) * blueRing * 0.052 * ringGate
        + vec3(0.22, 0.08, 0.30) * ringCore * 0.018 * ringGate;

      // Source-centred multi-axis aperture response (H, V, +-45 deg, +-20 deg)
      float sourceFrameMargin = min(min(src.x, src.y), min(1.0 - src.x, 1.0 - src.y));
      float starEdgeGate = smoothstep(0.01, 0.07, sourceFrameMargin) * 0.80 + 0.20;
      float minPx = max(uSceneTexel.y, 0.0005);

      float hRay = fdRayGaussian(abs(p.y), 56000.0, minPx) * fdGaussian(abs(p.x), 11.5);
      float vRay = fdRayGaussian(abs(p.x), 78000.0, minPx) * fdGaussian(abs(p.y), 18.0);

      float d1Along = p.x * 0.70710678 + p.y * 0.70710678;
      float d1Perp  = p.y * 0.70710678 - p.x * 0.70710678;
      float d2Along = p.x * 0.70710678 - p.y * 0.70710678;
      float d2Perp  = p.y * 0.70710678 + p.x * 0.70710678;
      float d1Ray = fdRayGaussian(abs(d1Perp), 42000.0, minPx) * fdGaussian(abs(d1Along), 14.0);
      float d2Ray = fdRayGaussian(abs(d2Perp), 42000.0, minPx) * fdGaussian(abs(d2Along), 14.0);

      float s1Along = p.x * 0.93969262 + p.y * 0.34202014;
      float s1Perp  = p.y * 0.93969262 - p.x * 0.34202014;
      float s2Along = p.x * 0.93969262 - p.y * 0.34202014;
      float s2Perp  = p.y * 0.93969262 + p.x * 0.34202014;
      float s1Ray = fdRayGaussian(abs(s1Perp), 36000.0, minPx) * fdGaussian(abs(s1Along), 22.0);
      float s2Ray = fdRayGaussian(abs(s2Perp), 36000.0, minPx) * fdGaussian(abs(s2Along), 22.0);

      vec3 whiteStar = vec3(1.00, 0.97, 0.92) * (
          hRay * 0.28 + vRay * 0.22 + d1Ray * 0.18 + d2Ray * 0.18 + s1Ray * 0.07 + s2Ray * 0.07
      );
      vec3 warmStar = vec3(1.00, 0.78, 0.50) * ((d1Ray + d2Ray) * 0.11 + vRay * 0.05);
      vec3 fringeStar = vec3(1.00, 0.56, 0.82) * (hRay * 0.09) + vec3(0.52, 0.86, 0.72) * (vRay * 0.03);
      flare += (whiteStar + warmStar + fringeStar) * (0.34 * starEdgeGate);

      // Analytic Gaussian convolution of suprathreshold (>0.84) flare emitters (radius=0.030, strength=0.90, gain=0.56)
      vec3 coreBloom = vec3(1.00, 0.82, 0.58) * (fdGaussian(d, 165.0) * 2.15 + fdGaussian(d, 38.0) * 0.82);
      vec3 pupilBloom =
          vec3(1.00, 0.40, 0.14) * fdFieldPupilEllipse(suv, gTerminalA, radialDir, 0.095, aspect) * 0.14
        + vec3(1.00, 0.58, 0.30) * fdFieldPupilEllipse(suv, gWarm0, radialDir, 0.078, aspect) * 0.11;
      flareBloomOut = (coreBloom + pupilBloom) * (0.56 * sunVis * sunVis * effStrength * effMix);

      return flare * (sunVis * effStrength * effMix);
    }

    // Soft warm backlit coastal sunset sun-bloom (Images 2, 4, 5-8 — NO harsh horizontal car-lens streak!)
    vec3 evalCoastalSunBloom(vec2 uv, float vis) {
      if (vis < 0.002) return vec3(0.0);
      vec2 q = (uv - uCoastalSunUV) * vec2(uPiscineAspect, 1.0);
      float r = length(q);
      vec3 warmCore = vec3(1.55, 1.05, 0.42) * exp(-r * 11.0) * 0.72;
      vec3 peachVeil = vec3(0.95, 0.54, 0.22) * exp(-r * 3.4) * 0.28;
      return (warmCore + peachVeil) * vis;
    }

    // Complete Filmic Lens Flare & Film Response Compositor for Forest Drive Sunset
    vec3 evalForestFilmicSunset(vec2 sampleUv, vec2 suv, vec3 baseHdr, float baseVis) {
      float aspect = max(uPiscineAspect, 0.5);
      float effMix = clamp(uForestFlareMix, 0.0, 1.0);
      vec2 fromCenter = suv - 0.5;
      float edge = clamp(dot(fromCenter, fromCenter) * 1.55, 0.0, 1.0);
      vec2 ca = fromCenter * edge * 0.00042;

      float plateR = texture(uSceneTex, clamp(sampleUv + ca, 0.001, 0.999)).r;
      float plateB = texture(uSceneTex, clamp(sampleUv - ca, 0.001, 0.999)).b;
      if (isnan(plateR) || isinf(plateR)) plateR = baseHdr.r;
      if (isnan(plateB) || isinf(plateB)) plateB = baseHdr.b;
      vec3 plate = max(vec3(mix(baseHdr.r, plateR, 0.75), baseHdr.g, mix(baseHdr.b, plateB, 0.75)), vec3(0.0));
      plate *= 0.79;

      float rawLuma = dot(plate, vec3(0.2126, 0.7152, 0.0722));
      plate = mix(vec3(rawLuma), plate, 0.92);
      plate *= vec3(1.070, 0.985, 0.900);

      float occVis = baseVis > 0.001 ? evalForestSunOcclusion(uForestSunUV, aspect) : 0.0;
      float sunVis = baseVis * occVis;

      vec2 src = uForestSunUV;
      vec2 center = vec2(0.5, 0.5);
      vec2 srcDelta = vec2((suv.x - src.x) * aspect, suv.y - src.y);
      float srcDist = length(srcDelta);
      float sourceWindow = fdGaussian(srcDist, 11.0) * sunVis;

      // Localized HDR source bloom & warm amber halo bloom from occluded multi-mip HDR bloom pyramid
      vec3 sourceBloom = vec3(0.0);
      vec3 haloBloom = vec3(0.0);
      vec3 ambientBloom = vec3(0.0);
      if (uBloomEnabled > 0.5) {
        vec3 bFull  = texture(uBloomTex, sampleUv).rgb;
        vec3 bTight = spSoftTap(uBloomTight, sampleUv, 2.6);
        vec3 bBroad = spSoftTap(uBloomBroad, sampleUv, 8.0);
        vec3 bHalo  = spSoftTap(uBloomHalo, sampleUv, 20.0);

        float hotMask = smoothstep(2.9, 10.5, rawLuma) * sourceWindow;
        vec3 hotSeed = clamp(plate, 0.0, 28.0) * hotMask * 0.065;
        sourceBloom = (bTight * 1.55 + bFull * 1.15 + hotSeed) * sourceWindow * effMix;

        float haloMask = smoothstep(1.8, 6.1, rawLuma) * sourceWindow;
        vec3 haloSeed = clamp(plate, 0.0, 18.0) * haloMask * vec3(1.0, 0.30, 0.055) * 0.055;
        haloBloom = ((bBroad * 1.75 + bHalo * 2.25) * vec3(1.0, 0.30, 0.055) * sourceWindow + haloSeed) * effMix;

        ambientBloom = bFull * 0.048 * (1.0 - clamp(sourceWindow * effMix, 0.0, 1.0) * 0.75);
      }

      vec3 flareBloom = vec3(0.0);
      vec3 flare = evalForestFilmicFlareLayer(suv, sunVis, aspect, flareBloom);

      vec3 comp = plate
        + ambientBloom
        + sourceBloom * 0.92
        + haloBloom * vec3(1.0, 0.40, 0.13) * 1.30
        + flare
        + flareBloom;

      // Two-stage warm optical veiling glare (reduces local contrast across backlit pines & mountain ridges)
      if (sunVis * effMix > 0.001) {
        vec2 axisDir = fdOpticalAxis(src, aspect);
        float veilVis = sunVis * effMix;
        float veilMaskA = fdAxisEllipse(suv, mix(src, center, 0.33), axisDir, 0.84, 0.33, aspect);
        float veilMaskB = fdEllipse(suv, mix(src, center, 0.28), 0.70, 0.52, aspect);
        float veilMask = clamp(veilMaskA * 0.88 + veilMaskB * 0.58, 0.0, 1.0) * veilVis;
        float compLumaBeforeVeil = dot(comp, vec3(0.2126, 0.7152, 0.0722));
        vec3 warmNeutral = mix(vec3(compLumaBeforeVeil), vec3(1.24, 0.60, 0.30), 0.28);
        comp = mix(comp, comp * 0.60 + warmNeutral * 0.62, veilMask * 0.64);

        float milkMaskA = fdEllipse(suv, mix(src, center, 0.40), 0.96, 0.60, aspect);
        float milkMaskB = fdAxisEllipse(suv, mix(src, center, 0.46), axisDir, 1.10, 0.35, aspect);
        float milkMask = clamp(milkMaskA * 0.46 + milkMaskB * 0.36, 0.0, 1.0) * veilVis;
        float milkLuma = dot(comp, vec3(0.2126, 0.7152, 0.0722));
        vec3 creamyLift = mix(vec3(milkLuma), vec3(1.34, 0.82, 0.42), 0.20);
        comp = mix(comp, comp * 0.82 + creamyLift * 0.32, milkMask * 0.24);
      }

      // Film color response: shadow tint, warm highlight ramp, creamy shoulder, print density & desaturation
      float filmLuma = dot(comp, vec3(0.2126, 0.7152, 0.0722));
      float filmWarmMask = smoothstep(0.18, 1.8, filmLuma);
      float shadowMask = 1.0 - smoothstep(0.08, 0.58, filmLuma);
      float shoulderMask = smoothstep(0.55, 3.2, filmLuma);
      vec3 filmTint = mix(vec3(0.972, 0.995, 1.032), vec3(1.105, 0.956, 0.836), filmWarmMask);
      comp *= filmTint;
      comp = mix(comp, comp * vec3(0.90, 0.94, 1.02), shadowMask * 0.18);
      float shoulderLuma = dot(comp, vec3(0.2126, 0.7152, 0.0722));
      vec3 creamyShoulder = mix(vec3(shoulderLuma), vec3(1.18, 0.86, 0.62), 0.18);
      comp = mix(comp, comp * 0.90 + creamyShoulder * 0.16, shoulderMask * 0.34);

      float densityMask = 1.0 - smoothstep(1.0, 4.0, filmLuma);
      float printDensity = mix(0.72, 0.90, clamp(uTunnelDark, 0.0, 1.0));
      comp *= mix(1.0, printDensity, densityMask);
      float highlightDesat = smoothstep(0.75, 4.6, filmLuma) * 0.15;
      comp = mix(comp, vec3(dot(comp, vec3(0.2126, 0.7152, 0.0722))), highlightDesat);

      float vx = fromCenter.x * aspect * 0.66;
      float vy = fromCenter.y;
      float vd = vx * vx + vy * vy;
      float vignette = 1.0 - smoothstep(0.22, 0.80, vd) * 0.11;
      comp *= vignette;

      vec2 grainUV = suv * vec2(1919.0, 1087.0) + vec2(uTime * 43.17, uTime * 17.71);
      float noise = fract(sin(dot(grainUV, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
      float compLuma = dot(comp, vec3(0.2126, 0.7152, 0.0722));
      float grainMask = (1.0 - smoothstep(1.5, 5.2, compLuma)) * 0.0052;
      comp = max(comp + noise * grainMask, vec3(0.0));

      // FILMIC_LENS_FLARE_PRESET.exposure = 0.92 -> ACES filmic -> display sRGB
      vec3 mapped = acesFilmic(comp * 0.92);
      return pow(max(mapped, vec3(0.0)), vec3(1.0 / 2.2));
    }

    void main() {
      float uwCam = 1.0 - smoothstep(uCamWaveY - 0.12, uCamWaveY + 0.12, uCamPos.y);
      vec2 vc = vUv * 2.0 - 1.0;
      float r2 = dot(vc, vc);
      float stormAir = uStorm * (1.0 - uwCam) * (1.0 - uPiscineInside);

      // Authentic Storm Passage convex refractive lens water beads (above water in storm only!)
      vec4 spWet = vec4(0.0);
      if (stormAir > 0.04) {
        vec2 lens = vUv * vec2(uPiscineAspect, 1.0);
        spWet = spBead(lens + 12.0, 5.9, 0.91, 0.785) + spBead(lens, 15.0, 1.44, 0.884) * 0.61;
        spWet *= (0.23 + 0.77 * smoothstep(0.1, 0.77, r2)) * smoothstep(0.04, 0.65, stormAir);
      }
      vec2 sampleUv = clamp(vUv - spWet.xy * vec2(1.0 / max(uPiscineAspect, 0.5), 1.0), 0.002, 0.998);

      // Silky diagonal anti-aliasing above water (crisp rigging, rails & wave specular glints!), direct sharp sampling underwater
      vec3 hdr = uwCam < 0.5 ? spResolveEdges(sampleUv) : texture(uSceneTex, sampleUv).rgb;
      if (any(isnan(hdr)) || any(isinf(hdr))) hdr = vec3(0.0);
      hdr = clamp(max(hdr, vec3(0.0)), vec3(0.0), vec3(600.0));
      if (spWet.z > 0.001) {
        hdr = mix(hdr, spSoftTap(uSceneTex, sampleUv, 3.3), min(0.86, spWet.z * 1.6));
        hdr = hdr * (1.0 - 0.14 * spWet.z) + vec3(0.078, 0.105, 0.133) * spWet.w * (1.0 + 2.1 * uLightning);
      }
      if (uOceanCinemaActive > 0.5 && r2 > 0.12 && stormAir < 0.85 && uForestDrive < 0.98) {
        vec2 fringe = vc * (r2 * r2) * uSceneTexel.x * (1.35 + 0.55 * uwCam) * (1.0 - stormAir) * (1.0 - uForestDrive);
        hdr.r = mix(hdr.r, texture(uSceneTex, clamp(sampleUv + fringe, 0.002, 0.998)).r, 0.62);
        hdr.b = mix(hdr.b, texture(uSceneTex, clamp(sampleUv - fringe, 0.002, 0.998)).b, 0.66);
      }

      float sceneDepth = texture(uSceneDepth, vUv).r;
      float farWeight = smoothstep(0.988, 0.9995, sceneDepth);
      float zNdc = sceneDepth * 2.0 - 1.0;
      float linZ = (sceneDepth >= 0.9999) ? 400.0 : (2.0 * 0.25 * 2200.0) / (2200.0 + 0.25 - zNdc * (2200.0 - 0.25));

      // Local micro-contrast sharpening on foreground/midground corals, rocks, wrecks & whales (never rings storm sky!)
      if (uOceanCinemaActive > 0.5 && sceneDepth < 0.999 && stormAir < 0.85) {
        vec3 around = 0.25 * (
          texture(uSceneTex, vUv + vec2(uSceneTexel.x, 0.0)).rgb +
          texture(uSceneTex, vUv - vec2(uSceneTexel.x, 0.0)).rgb +
          texture(uSceneTex, vUv + vec2(0.0, uSceneTexel.y)).rgb +
          texture(uSceneTex, vUv - vec2(0.0, uSceneTexel.y)).rgb
        );
        vec3 hi = hdr - around;
        float sharpW = (1.0 - smoothstep(38.0, 120.0, linZ)) * 0.28 * (1.0 - stormAir);
        hdr += clamp(hi * sharpW, -hdr * 0.14, hdr * 0.20);
      }

      // Apply Temporally-Stabilized Contact Horizon AO (GTAO) + Silky God Rays + Dive-Torch Volumetric Cone!
      vec3 rays = vec3(0.0);
      if (uOceanCinemaActive > 0.5) {
        vec4 oceanAtmo = sampleOceanAtmoBilateral(vUv);
        rays = oceanAtmo.rgb;
        float aoMask = (1.0 - step(0.999, sceneDepth)) * (1.0 - uPiscineInside) * (1.0 - stormAir);
        float aoFactor = clamp(oceanAtmo.a, 0.36, 1.0);
        hdr *= mix(1.0, aoFactor, aoMask);
      } else {
        rays = uRaysEnabled > 0.5 ? sampleRaysBilateral(vUv) : vec3(0.0);
      }

      vec3 bloom = uBloomEnabled > 0.5 ? texture(uBloomTex, sampleUv).rgb : vec3(0.0);
      vec3 spBloom = vec3(0.0);
      if (uBloomEnabled > 0.5 && stormAir > 0.01) {
        // Exact Storm Passage 3-tier HDR bloom pyramid (tight + broad + wide atmospheric halo)
        spBloom = spSoftTap(uBloomTight, sampleUv, 3.7) * 0.113
                + spSoftTap(uBloomBroad, sampleUv, 12.0) * 0.201
                + spSoftTap(uBloomHalo, sampleUv, 28.0) * 0.27;
      }
      float rayRangeWeight = smoothstep(2.5, 13.0, linZ);
      float bhCamPost = blueHoleFactor(uCamPos);
      float rayVis = mix(0.14 + 0.86 * farWeight, rayRangeWeight * 0.85, sat(bhCamPost * 0.95 + smoothstep(10.0, 28.0, linZ) * 0.45));
      float calmBloomGain = mix(0.055 + 0.085 * farWeight, 0.145 + 0.085 * farWeight, uPiscineInside);
      float rayApply = uDiveTorchOn > 0.5 ? max(rayVis, 0.65) : rayVis;
      vec3 fdPlateHdr = hdr;
      hdr += rays * uwCam * rayApply + mix(bloom * calmBloomGain, spBloom, stormAir);

      // Real-Time GPU FFT Spectral Aperture Diffraction Glare on dazzling sunlit water glints (photoreal-water.js!)
      if (uGlareActive > 0.5 && uwCam < 0.85 && stormAir < 0.85 && uPiscineInside < 0.85) {
        vec3 glare = texture(uGlareTex, sampleUv).rgb;
        if (any(isnan(glare)) || any(isinf(glare))) glare = vec3(0.0);
        float glareGain = 0.52 * (1.0 - uwCam) * (1.0 - stormAir) * (1.0 - uPiscineInside) * (1.0 - uForestDrive * 0.55);
        vec3 safeGlare = clamp(glare, vec3(0.0), vec3(8.5)) * glareGain;
        hdr += safeGlare;
        fdPlateHdr += safeGlare;
      }

      // GPU Auto-Exposure Iris Adaptation + 10-Blade Underwater Snell / Tropical Sun Starburst!
      float autoExpMult = 1.0;
      if (uOceanCinemaActive > 0.5 && uPiscineInside < 0.3) {
        vec3 meter = texture(uOceanMeterTex, vec2(0.5)).rgb;
        float overshoot = clamp((meter.r - meter.b) / max(0.25, meter.r), -0.25, 0.32);
        autoExpMult = mix(1.0, clamp(meter.r * (1.0 + 0.18 * overshoot), 0.84, 1.32), 0.72 * (1.0 - stormAir));
        hdr += evalOceanSunStarburst(vUv, meter.g, uwCam) * (1.0 - uPiscineInside) * (1.0 - stormAir);
      }

      // Cleanroom Afterlight Piscine des Ormes exterior-threshold atmosphere
      if (uPiscineInside > 0.005) {
        vec2 ndc = vUv * 2.0 - 1.0;
        vec3 rd = normalize(
          uCamFwd +
          uCamRight * (ndc.x * uPiscineTanHalfFov * uPiscineAspect) +
          uCamUp * (ndc.y * uPiscineTanHalfFov)
        );
        float scatter = dot(rd, uPiscineSunW);
        if (sceneDepth >= 0.9992) {
          float sunWide = pow(max(0.0, scatter), 2.4);
          float sunTight = pow(max(0.0, scatter), 11.0);
          vec3 goldenSky = vec3(2.35, 1.62, 0.78) * sunWide + vec3(4.2, 2.75, 1.2) * sunTight;
          float horizWarm = (1.0 - smoothstep(0.0, 0.48, abs(rd.y - 0.12))) * max(0.0, scatter * 0.5 + 0.5);
          hdr += (goldenSky + vec3(0.68, 0.52, 0.30) * horizWarm) * uPiscineInside;
        }
        if (uPiscineAtmoActive > 0.5) {
          vec3 atmo = samplePiscineAtmoBilateral(vUv, linZ);
          float aoWeight = uPiscineInside * (1.0 - step(0.9992, sceneDepth));
          hdr *= mix(1.0, clamp(atmo.g, 0.30, 1.0), aoWeight);
          float phase = 0.26 + 0.68 * pow(max(0.0, scatter), 1.6) + 0.85 * pow(max(0.0, scatter), 6.5);
          hdr += vec3(0.034, 0.020, 0.0085) * phase * atmo.r * uPiscineInside;
          hdr += vec3(0.28, 0.24, 0.17) * atmo.b * uPiscineInside;
        }
        hdr += evalPiscineSunStarburst(vUv) * uPiscineInside;
      }

      // Soft optical vignette (morphs smoothly into Forest Drive Filmic Lens Flare, Coastal Trail & Storm Passage!)
      float fdAir = uForestDrive * (1.0 - uwCam) * (1.0 - stormAir) * (1.0 - uPiscineInside);
      float ctAir = uCoastalTrail * (1.0 - uwCam) * (1.0 - stormAir) * (1.0 - uPiscineInside);
      if (ctAir > 0.005) {
        hdr += evalCoastalSunBloom(vUv, uCoastalSunVis * ctAir);
      }
      float calmVig = mix(mix(0.12, 0.17, uOceanCinemaActive), 0.26, uPiscineInside);
      calmVig = mix(calmVig, 0.22, ctAir);
      float vigStrength = mix(calmVig, 0.186, stormAir);
      hdr *= 1.0 - vigStrength * r2;

      // Depth-adaptive exposure in Calm/Underwater -> ACES -> Storm Passage -> Forest Drive Filmic Lens Flare compositor!
      float ek = smoothstep(1.5, 26.0, max(0.0, max(uWaveHeight, uCamWaveY) - uCamPos.y));
      float baseExpo = mix(mix(1.04, 1.12, uPiscineInside), 1.10 * (0.88 + 0.12 * ek), uwCam);
      baseExpo = mix(baseExpo, 0.96, ctAir);
      vec3 calmHdr = hdr * baseExpo * autoExpMult;
      if (uOceanCinemaActive > 0.5 && uPiscineInside < 0.5 && stormAir < 0.99 && fdAir < 0.5 && ctAir < 0.5) {
        float lum = dot(max(calmHdr, vec3(0.0)), vec3(0.2126, 0.7152, 0.0722));
        float shadowToe = 1.0 - smoothstep(0.02, 0.34, lum);
        vec3 uwBalance = mix(vec3(1.03, 1.01, 0.98), vec3(0.82, 1.00, 1.12), shadowToe * uwCam);
        vec3 contrasted = max(vec3(0.0), calmHdr - vec3(0.008 * uwCam * shadowToe));
        calmHdr = max(vec3(0.0), mix(vec3(lum), contrasted, 1.08) * uwBalance);
      }
      vec3 stormHdr = hdr * uStormIris;
      vec3 mapped = mix(acesFilmic(calmHdr), stormGrade(stormHdr), stormAir);

      // Output gamma 1/2.2 FIRST, THEN blend display-sRGB Forest Drive Filmic Lens Flare composite (NO DOUBLE GAMMA!)
      vec3 srgb = pow(max(mapped, vec3(0.0)), vec3(1.0 / 2.2));
      if (fdAir > 0.002) {
        vec3 fdFilmicSrgb = evalForestFilmicSunset(sampleUv, vUv, fdPlateHdr, uForestSunVis);
        srgb = mix(srgb, fdFilmicSrgb, fdAir);
      }
      float dither = (ign(gl_FragCoord.xy + fract(uTime * 17.3) * 13.0) - 0.5);
      float grainAmp = mix(
        mix(1.2 / 255.0, 2.6 / 255.0 * (1.0 - 0.65 * dot(srgb, vec3(0.3, 0.6, 0.1))), uOceanCinemaActive),
        0.014,
        stormAir
      ) * (1.0 - fdAir * 0.85);
      fragColor = vec4(clamp(srgb + dither * grainAmp, 0.0, 1.0), 1.0);
    }
  `,
  glslVersion: THREE.GLSL3,
  depthTest: false,
  depthWrite: false,
});
for (const k of Object.keys(sharedUniforms)) {
  postMat.uniforms[k] = sharedUniforms[k];
}

// ============================================================================
// CyberCreekDive-Parity Quality & Framerate Controller + Resize Handling
// ============================================================================
const PERF_STORAGE_KEY = 'abyssal_perf_settings_v1';
const QUALITY_META = {
  auto: { label: '自動', desc: '動態解析度 (對標 CyberCreekDive)' },
  max:  { label: '極致', desc: '滿載 4.5M px · 全粒子全特效' },
  mid:  { label: '均衡', desc: '0.78× 渲染 · 60fps 黃金平衡' },
  low:  { label: '省電', desc: '0.55× 渲染 · 輕量粒子低功耗' },
  tv:   { label: '輕量', desc: '0.42× 極速模式 · 關閉泛光' },
};

function loadSavedPerf() {
  try {
    const raw = localStorage.getItem(PERF_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        quality: QUALITY_META[p.quality] ? p.quality : 'auto',
        targetFps: [0, 30, 60, 120].includes(Number(p.targetFps)) ? Number(p.targetFps) : 0,
        manualScale: p.manualScale && Number(p.manualScale) >= 0.5 && Number(p.manualScale) <= 1.5 ? Number(p.manualScale) : 0,
        glare: p.glare !== false,
        caustics: p.caustics !== false,
        beach: p.beach !== false,
        grass: p.grass !== false,
        shadows: p.shadows !== false,
      };
    }
  } catch (_) {}
  return {
    quality: 'auto',
    targetFps: 0,
    manualScale: 0,
    glare: true,
    caustics: true,
    beach: true,
    grass: true,
    shadows: true,
  };
}

const perfState = loadSavedPerf();
let autoOceanScale = 1.0;
let autoOceanCap = 1.35;
let autoOceanGoodTicks = 0;
let autoOceanCooldown = 2;
let autoOcean30Snap = null;
let mobileRenderScale = 1.0;
let currentRenderScale = 1.0;
let measuredFps = 60.0;
let measuredFrameMs = 16.7;
let cachedGpuName = '';

function savePerfState() {
  try {
    localStorage.setItem(PERF_STORAGE_KEY, JSON.stringify(perfState));
  } catch (_) {}
}

function getOceanGpuName() {
  if (cachedGpuName) return cachedGpuName;
  try {
    const gl = renderer.getContext();
    const dbg = gl?.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      cachedGpuName = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || 'WebGL2 GPU');
      return cachedGpuName;
    }
  } catch (_) {}
  return 'WebGL2 GPU';
}

function computeOceanScale(w, h, baseDpr) {
  if (perfState.manualScale > 0) return perfState.manualScale;
  const fullPx = Math.max(1, w * h * baseDpr * baseDpr);
  const autoCap = Math.min(1.0, Math.sqrt(22e5 / fullPx));
  switch (perfState.quality) {
    case 'max':
      return THREE.MathUtils.clamp(Math.sqrt(45e5 / fullPx), 1.0, baseDpr < 1.5 ? 1.25 : 1.0);
    case 'mid':
      return Math.min(0.78, Math.sqrt(16e5 / fullPx));
    case 'low':
      return 0.55;
    case 'tv':
      return Math.min(0.45, Math.sqrt(42e4 / fullPx));
    case 'auto':
    default:
      return THREE.MathUtils.clamp(autoOceanScale * mobileRenderScale * autoCap, 0.45, 1.0);
  }
}

function handleResize() {
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  const baseDpr = Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.35 : 2.0);
  const scale = computeOceanScale(w, h, baseDpr);
  currentRenderScale = scale;
  const dpr = THREE.MathUtils.clamp(baseDpr * scale, 0.4, 2.25);
  renderer.setPixelRatio(dpr);
  renderer.setSize(w, h, true);
  camera.aspect = w / h;
  // Phones held upright: widen the vertical FOV so the horizontal view isn't a narrow slit
  camera.fov = camera.aspect < 1.0 ? THREE.MathUtils.clamp(62 / Math.sqrt(camera.aspect), 62, 84) : 62;
  camera.updateProjectionMatrix();

  raysMat.uniforms.uAspect.value = camera.aspect;
  raysMat.uniforms.uTanHalfFov.value = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
  createTargets(Math.max(2, Math.floor(w * dpr)), Math.max(2, Math.floor(h * dpr)));
  if (cyberCreek) cyberCreek.resize();
}
window.addEventListener('resize', handleResize);
handleResize();

// ============================================================================
// Camera Navigation, Pointer Lock + Drag Fallback, 6 Curated Viewpoints
// ============================================================================
function buildLookPose(px, yOff, pz, tx, ty, tz, absoluteY = false) {
  const py = absoluteY ? yOff : terrain.gy(px, pz) + yOff;
  const p = new THREE.Vector3(px, py, pz);
  if (p.y < -1.0) terrain.resolveCollision(p, 1.6);
  const dx = tx - p.x;
  const dy = ty - p.y;
  const dz = tz - p.z;
  const yaw = Math.atan2(-dx, -dz);
  const pitch = Math.atan2(dy, Math.hypot(dx, dz));
  return { pos: [p.x, p.y, p.z], yaw, pitch };
}

let VIEWPOINTS = [];

function initViewpoints() {
  const fighterWreckY = terrain.gy(71.0, -25.0) + 0.52;
  VIEWPOINTS = [
    { name: 'Main Canyon & 1:1 Whales', ...buildLookPose(12.5, -18.5, 14.0, -5.0, -19.5, -10.5, true) },
    { name: 'Abyssal Canyon & Fluke', ...buildLookPose(0.8, 2.2, -11.5, -0.5, -45.2, -6.8) },
    { name: 'Sunken Shipwreck', ...buildLookPose(56.0, -20.5, 27.0, 58.8, -22.5, 6.0, true) },
    { name: 'Sponge Canyon', ...buildLookPose(-55.0, 2.2, -18.0, -60.0, -30.0, 8.0) },
    { name: 'Purple Grotto', ...buildLookPose(4.5, -36.8, 62.0, 6.0, -35.8, 94.0, true) },
    { name: 'Sunny Spectral Surface', ...buildLookPose(-6.0, 2.25, 22.0, -24.0, -8.5, -24.0, true) },
    { name: 'Blue Hole God Rays', ...buildLookPose(47.8, -39.2, 71.2, 62.5, -24.5, 62.0, true) },
    { name: 'WWII Fighter Wreck', ...buildLookPose(61.5, fighterWreckY + 4.8, -32.2, 71.0, fighterWreckY + 0.1, -25.0, true) },
    { name: 'Giant Sea Fan Drop-Off', ...buildLookPose(-18.6, -21.8, 12.0, -22.2, -18.0, 19.2, true) },
    { name: 'CyberCreek River Mouth', pos: [16.5, -1.05, -130.0], yaw: 0.0, pitch: -0.02 },
    { name: 'CyberCreek Waterfall Plunge Pool', pos: [-0.2, -1.9, -487.5], yaw: 0.0, pitch: 0.115 },
    { name: 'CyberCreek Mid-Stream', pos: [-4.0, -1.15, -254.0], yaw: -0.08, pitch: -0.03 },
    { name: 'Island & Waterfall Panorama', ...buildLookPose(2.0, 9.2, -96.0, 4.0, 6.2, -158.0, true) },
    piscineDesOrmes
      ? piscineDesOrmes.getHeroViewpoint()
      : { name: 'Afterlight · Piscine des Ormes', pos: [69.7, 4.9, -128.6], yaw: 1.45, pitch: -0.04 },
    // Indices 14..18 are handled dynamically by setViewpoint; 19 is the Alpine Lakeside Village overlook
    alpineVillage
      ? alpineVillage.getLakesideOverlookPose()
      : { name: 'Saint-Ormes Lakeside Village', pos: [40.0, 35.8, -561.5], yaw: -1.35, pitch: -0.04 },
  ];
}

let yaw = 0;
let pitch = 0;

const keys = new Set();
let isDragging = false;
let isSculptingSand = false;
let lastMouseX = 0;
let lastMouseY = 0;
let activeVp = 0;
let flyBlend = null; // { startPos, endPos, startYaw, endYaw, startPitch, endPitch, t }

const vpButtons = Array.from(document.querySelectorAll('.vp-btn'));
const depthValEl = document.getElementById('depth-val');
const zoneValEl = document.getElementById('zone-val');
const audioBtnEl = document.getElementById('audio-btn');
const audioValEl = document.getElementById('audio-val');
const galleryBtnEl = document.getElementById('gallery-btn');
const galleryCountEl = document.getElementById('gallery-count');
const galleryDrawerEl = document.getElementById('gallery-drawer');
const galleryCloseEl = document.getElementById('gallery-close');
const gallerySubEl = document.getElementById('gallery-sub');
const galleryProgressBarEl = document.getElementById('gallery-progress-bar');
const gallerySearchEl = document.getElementById('gallery-search');
const galleryTabsEl = document.getElementById('gallery-tabs');
const galleryListEl = document.getElementById('gallery-list');

let galleryOpen = false;
let galleryCat = 'all';
let galleryQuery = '';
let galleryActiveId = null;
const galleryRowDots = new Map();

function setGalleryOpen(open) {
  galleryOpen = !!open;
  if (galleryOpen && perfPanelOpen) setPerfPanelOpen(false);
  if (galleryDrawerEl) {
    galleryDrawerEl.classList.toggle('open', galleryOpen);
    galleryDrawerEl.setAttribute('aria-hidden', galleryOpen ? 'false' : 'true');
  }
  if (galleryBtnEl) {
    galleryBtnEl.classList.toggle('active', galleryOpen);
  }
  if (galleryOpen && document.pointerLockElement === renderer.domElement && document.exitPointerLock) {
    try {
      document.exitPointerLock();
    } catch (_) {}
  }
}

// ---- CyberCreekDive-Parity Quality & Framerate Panel Controller ----
const perfBtnEl = document.getElementById('perf-btn');
const perfHudValEl = document.getElementById('perf-hud-val');
const perfPanelEl = document.getElementById('perf-panel');
const perfCloseEl = document.getElementById('perf-close');
const perfQDescEl = document.getElementById('perf-q-desc');
const perfFpsDescEl = document.getElementById('perf-fps-desc');
const perfScaleValEl = document.getElementById('perf-scale-val');
const perfScaleRangeEl = document.getElementById('perf-scale-range');
const perfScaleAutoEl = document.getElementById('perf-scale-auto');
const perfStatFpsEl = document.getElementById('perf-stat-fps');
const perfStatMsEl = document.getElementById('perf-stat-ms');
const perfStatResEl = document.getElementById('perf-stat-res');
const perfStatEngEl = document.getElementById('perf-stat-eng');
const perfStatGpuEl = document.getElementById('perf-stat-gpu');
const perfQualityChips = Array.from(document.querySelectorAll('#perf-quality-group .perf-chip'));
const perfFpsChips = Array.from(document.querySelectorAll('#perf-fps-group .perf-chip'));
const perfFxChips = Array.from(document.querySelectorAll('#perf-panel [data-fx]'));
const perfFxDescEl = document.getElementById('perf-fx-desc');

let perfPanelOpen = false;

function setPerfPanelOpen(open) {
  perfPanelOpen = !!open;
  if (perfPanelOpen && galleryOpen) setGalleryOpen(false);
  if (perfPanelEl) {
    perfPanelEl.classList.toggle('open', perfPanelOpen);
    perfPanelEl.setAttribute('aria-hidden', perfPanelOpen ? 'false' : 'true');
  }
  if (perfBtnEl) {
    perfBtnEl.classList.toggle('active', perfPanelOpen);
  }
  if (perfPanelOpen && document.pointerLockElement === renderer.domElement && document.exitPointerLock) {
    try {
      document.exitPointerLock();
    } catch (_) {}
  }
}

function updatePerfUI() {
  const qMeta = QUALITY_META[perfState.quality] || QUALITY_META.auto;
  perfQualityChips.forEach((btn) => btn.classList.toggle('active', btn.dataset.q === perfState.quality));
  perfFpsChips.forEach((btn) => btn.classList.toggle('active', Number(btn.dataset.fps) === perfState.targetFps));
  if (perfQDescEl) perfQDescEl.textContent = qMeta.desc;
  if (perfFpsDescEl) {
    perfFpsDescEl.textContent = perfState.targetFps > 0 ? `鎖定 ${perfState.targetFps} FPS` : '不限 (螢幕原生)';
  }
  const isManual = perfState.manualScale > 0;
  if (perfScaleRangeEl) {
    perfScaleRangeEl.value = String(Math.round((isManual ? perfState.manualScale : currentRenderScale) * 100));
  }
  if (perfScaleValEl) {
    perfScaleValEl.textContent = isManual
      ? `${Math.round(perfState.manualScale * 100)}% (手動)`
      : `跟隨畫質 (${Math.round(currentRenderScale * 100)}%)`;
  }
  if (perfScaleAutoEl) perfScaleAutoEl.classList.toggle('active', !isManual);
  const ccdQSel = document.getElementById('ccd-quality');
  if (ccdQSel && ccdQSel.value !== perfState.quality) ccdQSel.value = perfState.quality;
  if (perfHudValEl) {
    const fpsStr = measuredFps > 0 ? `${Math.round(measuredFps)} FPS` : '-- FPS';
    const capStr = perfState.targetFps > 0 ? `/${perfState.targetFps}` : '';
    perfHudValEl.textContent = `⚙️ ${qMeta.label} · ${fpsStr}${capStr}`;
  }
  let fxOnCount = 0;
  perfFxChips.forEach((btn) => {
    const k = btn.dataset.fx;
    const on = perfState[k] !== false;
    if (on) fxOnCount++;
    btn.classList.toggle('active', on);
  });
  if (perfFxDescEl) {
    perfFxDescEl.textContent = fxOnCount === perfFxChips.length ? '全開 · 無損最佳化' : `已開啟 ${fxOnCount}/${perfFxChips.length} 項`;
  }
}

function applyPerfSettings() {
  autoOceanScale = 1.0;
  autoOceanCap = 1.35;
  autoOceanGoodTicks = 0;
  autoOceanCooldown = 2;
  autoOcean30Snap = null;

  const isTv = perfState.quality === 'tv';
  postMat.uniforms.uBloomEnabled.value = isTv ? 0.0 : 1.0;
  postMat.uniforms.uRaysEnabled.value = isTv ? 0.0 : 1.0;

  if (okinawaCreek?.setQuality) okinawaCreek.setQuality(perfState.quality);
  if (riverMouthBeach?.setQuality) riverMouthBeach.setQuality(perfState.quality);
  if (forestRiverValley?.setQuality) forestRiverValley.setQuality(perfState.quality);
  if (coastalTrail?.setQuality) coastalTrail.setQuality(perfState.quality);
  if (piscineDesOrmes?.setQuality) piscineDesOrmes.setQuality(perfState.quality);
  if (piscineCourtyard?.setQuality) piscineCourtyard.setQuality(perfState.quality);
  if (alpineVillage?.setQuality) alpineVillage.setQuality(perfState.quality);
  setAllGpuGrassQuality(perfState.quality);
  setAllGpuGrassEnabled(perfState.grass !== false);
  if (oceanCinema) oceanCinema.setQuality(perfState.quality);
  if (volumetricClouds) volumetricClouds.setQuality(perfState.quality);
  if (seabedDetritus) seabedDetritus.setQuality(perfState.quality);
  if (marineSnow) marineSnow.setQuality(perfState.quality);
  if (cyberCreek) {
    cyberCreek.setQuality(perfState.quality);
    cyberCreek.setScaleOverride(perfState.manualScale > 0 ? perfState.manualScale : null);
  }
  syncAfterlightQuality();
  handleResize();
  savePerfState();
  updatePerfUI();
}

perfFxChips.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const k = btn.dataset.fx;
    if (!k) return;
    perfState[k] = perfState[k] === false;
    applyPerfSettings();
  });
});

window.__perf = {
  setQuality: (q) => {
    if (QUALITY_META[q]) {
      perfState.quality = q;
      applyPerfSettings();
    }
  },
  setFps: (fps) => {
    perfState.targetFps = Number(fps) || 0;
    applyPerfSettings();
  },
  setScale: (scale) => {
    perfState.manualScale = scale > 0 ? THREE.MathUtils.clamp(Number(scale), 0.5, 1.5) : 0;
    applyPerfSettings();
  },
  setFeature: (k, on) => {
    if (k in perfState) {
      perfState[k] = !!on;
      applyPerfSettings();
    }
  },
  getState: () => ({
    ...perfState,
    fps: Number(measuredFps.toFixed(1)),
    frameMs: Number(measuredFrameMs.toFixed(1)),
    renderW,
    renderH,
    renderScale: Number(currentRenderScale.toFixed(2)),
    drawCalls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
  }),
};

perfBtnEl?.addEventListener('click', (e) => {
  e.stopPropagation();
  setPerfPanelOpen(!perfPanelOpen);
});
perfCloseEl?.addEventListener('click', (e) => {
  e.stopPropagation();
  setPerfPanelOpen(false);
});
if (perfPanelEl) {
  for (const ev of ['mousedown', 'pointerdown', 'touchstart', 'wheel', 'click']) {
    perfPanelEl.addEventListener(ev, (e) => e.stopPropagation(), { passive: ev !== 'click' });
  }
}

perfQualityChips.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const q = btn.dataset.q;
    if (QUALITY_META[q]) {
      perfState.quality = q;
      applyPerfSettings();
    }
  });
});

perfFpsChips.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    perfState.targetFps = Number(btn.dataset.fps) || 0;
    applyPerfSettings();
  });
});

perfScaleRangeEl?.addEventListener('input', () => {
  perfState.manualScale = THREE.MathUtils.clamp(Number(perfScaleRangeEl.value) / 100, 0.5, 1.5);
  applyPerfSettings();
});

perfScaleAutoEl?.addEventListener('click', (e) => {
  e.stopPropagation();
  perfState.manualScale = 0;
  applyPerfSettings();
});

postMat.uniforms.uBloomEnabled.value = perfState.quality === 'tv' ? 0.0 : 1.0;
postMat.uniforms.uRaysEnabled.value = perfState.quality === 'tv' ? 0.0 : 1.0;
updatePerfUI();

if (galleryBtnEl) {
  galleryBtnEl.addEventListener('click', (e) => {
    e.stopPropagation();
    setGalleryOpen(!galleryOpen);
  });
}
if (galleryCloseEl) {
  galleryCloseEl.addEventListener('click', (e) => {
    e.stopPropagation();
    setGalleryOpen(false);
  });
}
if (galleryDrawerEl) {
  for (const ev of ['mousedown', 'pointerdown', 'touchstart', 'wheel']) {
    galleryDrawerEl.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
  }
}

async function flyToAquariumModel(id, instant = false) {
  if (!aquariumManager || !terrain) return null;
  galleryActiveId = id;
  if (galleryListEl) {
    galleryListEl.querySelectorAll('.gallery-item').forEach((el) => {
      el.classList.toggle('active', el.dataset.id === id);
    });
  }
  if (gallerySubEl) {
    const spec = aquariumManager.specs.get(id);
    if (spec && aquariumManager.states.get(id) !== 'loaded') {
      gallerySubEl.textContent = `優先載入 ${spec.ja} (${spec.en})...`;
    }
  }
  await aquariumManager.ensureLoaded(id);
  const pose = aquariumManager.getInspectPose(id);
  if (!pose) return null;

  let dyaw = pose.yaw - yaw;
  while (dyaw > Math.PI) dyaw -= Math.PI * 2;
  while (dyaw < -Math.PI) dyaw += Math.PI * 2;

  if (instant) {
    camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    if (camera.position.y < -1.0) terrain.resolveCollision(camera.position, 0.95);
    yaw = pose.yaw;
    pitch = pose.pitch;
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    flyBlend = null;
    if (oceanCinema) oceanCinema.resetHistory();
  } else {
    flyBlend = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(pose.pos[0], pose.pos[1], pose.pos[2]),
      startYaw: yaw,
      endYaw: yaw + dyaw,
      startPitch: pitch,
      endPitch: pose.pitch,
      t: 0,
    };
  }
  updateGalleryHeader();
  return pose;
}

function updateGalleryHeader() {
  if (!aquariumManager) return;
  const { loaded, total, errors } = aquariumManager.getSummary();
  if (galleryCountEl) {
    galleryCountEl.textContent = `🐟 ${loaded}/${total}`;
  }
  if (galleryProgressBarEl) {
    galleryProgressBarEl.style.width = `${Math.round((loaded / Math.max(1, total)) * 100)}%`;
  }
  if (gallerySubEl) {
    if (loaded + errors >= total) {
      gallerySubEl.textContent = `全部 ${loaded} / ${total} 模型已進駐海域 · 點擊任意項目游近觀察`;
    } else {
      gallerySubEl.textContent = `背景串流載入中 ${loaded} / ${total} · 點擊可立即優先載入`;
    }
  }
}

function renderGalleryList() {
  if (!aquariumManager || !galleryListEl) return;
  const q = galleryQuery.trim().toLowerCase();
  galleryRowDots.clear();
  const frag = document.createDocumentFragment();
  for (const item of aquariumManager.catalog) {
    if (galleryCat !== 'all' && item.cat !== galleryCat) continue;
    if (q) {
      const hay = `${item.id} ${item.ja} ${item.en}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gallery-item' + (galleryActiveId === item.id ? ' active' : '');
    btn.dataset.id = item.id;

    const main = document.createElement('div');
    main.className = 'gallery-item-main';
    const ja = document.createElement('div');
    ja.className = 'gallery-item-ja';
    ja.textContent = item.ja;
    const en = document.createElement('div');
    en.className = 'gallery-item-en';
    const spec = aquariumManager.specs.get(item.id);
    en.textContent = `${item.en} · ${spec?.zone || item.cat}`;
    main.appendChild(ja);
    main.appendChild(en);

    const dot = document.createElement('span');
    dot.className = `gallery-dot ${aquariumManager.states.get(item.id) || 'queued'}`;
    galleryRowDots.set(item.id, dot);

    btn.appendChild(main);
    btn.appendChild(dot);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      unlockAudio();
      flyToAquariumModel(item.id, false);
    });
    frag.appendChild(btn);
  }
  galleryListEl.textContent = '';
  galleryListEl.appendChild(frag);
}

function initAquariumGalleryUI() {
  if (!aquariumManager || !galleryTabsEl) return;
  galleryTabsEl.textContent = '';
  for (const c of aquariumManager.categories) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gallery-tab' + (c.id === galleryCat ? ' active' : '');
    b.textContent = `${c.label} ${c.count}`;
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      galleryCat = c.id;
      galleryTabsEl.querySelectorAll('.gallery-tab').forEach((el) => el.classList.remove('active'));
      b.classList.add('active');
      renderGalleryList();
    });
    galleryTabsEl.appendChild(b);
  }
  if (gallerySearchEl) {
    gallerySearchEl.addEventListener('input', () => {
      galleryQuery = gallerySearchEl.value || '';
      renderGalleryList();
    });
  }
  renderGalleryList();
  updateGalleryHeader();
}

function updateAudioBadge() {
  if (!audioValEl || !audioBtnEl || !oceanAudio) return;
  if (oceanAudio.muted) {
    audioValEl.textContent = '🔇 靜音 (M)';
    audioBtnEl.classList.add('muted');
  } else {
    const whaleTag = oceanAudio.whaleAudible ? ' · 🐋 鯨鳴' : '';
    audioValEl.textContent = `🔊 ${oceanAudio.currentZoneLabel}${whaleTag}`;
    audioBtnEl.classList.remove('muted');
  }
}

function unlockAudio() {
  if (vessel) vessel.unlockAudio();
  if (!oceanAudio) return;
  oceanAudio.init();
  oceanAudio.resume();
  updateAudioBadge();
}

if (audioBtnEl) {
  audioBtnEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!oceanAudio) return;
    oceanAudio.toggleMute();
    if (vessel) vessel.setAudioMuted(oceanAudio.muted);
    updateAudioBadge();
  });
}
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('touchstart', unlockAudio, { passive: true });

function mapPerfToAfterlightQuality(q) {
  if (q === 'max') return 'ultra';
  if (q === 'mid') return 'balanced';
  if (q === 'low' || q === 'tv') return 'low';
  return 'high';
}

function syncAfterlightQuality() {
  if (!afterlightReady || !afterlightFrameEl?.contentWindow) return;
  afterlightFrameEl.contentWindow.postMessage(
    { type: 'afterlight-quality', quality: mapPerfToAfterlightQuality(perfState.quality) },
    '*'
  );
}

function openAfterlight() {
  if (!afterlightFrameEl) return;
  if (villageOpen) closeVillage({ returnToLakeside: false });
  if (document.pointerLockElement) document.exitPointerLock?.();
  if (galleryOpen) setGalleryOpen(false);
  if (perfPanelOpen) setPerfPanelOpen(false);
  keys.clear();
  isDragging = false;
  flyBlend = null;

  if (cyberCreek) {
    cyberCreek.stopFollow();
    ccdBlend = 0.0;
    if (ccdCanvasEl) ccdCanvasEl.style.opacity = '0';
  }

  if (oceanAudio && !afterlightOpen) {
    oceanAudioWasMutedBeforeAfterlight = oceanAudio.muted;
    if (!oceanAudio.muted) {
      oceanAudio.toggleMute();
      updateAudioBadge();
    }
  }

  afterlightOpen = true;
  activeVp = 13;
  vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 13));
  document.body.classList.add('afterlight-open');
  afterlightFrameEl.setAttribute('aria-hidden', 'false');

  if (!afterlightLoaded) {
    afterlightLoaded = true;
    afterlightFrameEl.src = `${import.meta.env.BASE_URL}afterlight/index.html`;
  } else if (afterlightReady && afterlightFrameEl.contentWindow) {
    syncAfterlightQuality();
    afterlightFrameEl.contentWindow.postMessage({ type: 'afterlight-enter', restoreSound: true }, '*');
  }
}

function closeAfterlight({ returnToPromenade = false } = {}) {
  if (!afterlightOpen) return;
  afterlightOpen = false;
  afterlightExitCooldownUntil = performance.now() + 2800;
  document.body.classList.remove('afterlight-open', 'afterlight-active');
  if (afterlightFrameEl) {
    afterlightFrameEl.setAttribute('aria-hidden', 'true');
    afterlightFrameEl.contentWindow?.postMessage({ type: 'afterlight-pause' }, '*');
    // Fully unload heavy GI iframe on exit so its WebGL2 context, textures & workers release ~700MB+ RAM/VRAM immediately!
    afterlightFrameEl.src = 'about:blank';
    afterlightLoaded = false;
    afterlightReady = false;
  }
  if (oceanAudio && !oceanAudioWasMutedBeforeAfterlight && oceanAudio.muted) {
    oceanAudio.toggleMute();
    updateAudioBadge();
  }
  if (returnToPromenade && piscineDesOrmes?.getExteriorPromenadePose) {
    const pose = piscineDesOrmes.getExteriorPromenadePose();
    camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    yaw = pose.yaw;
    pitch = pose.pitch;
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    flyBlend = null;
    if (oceanCinema) oceanCinema.resetHistory();
    activeVp = 12;
    vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 12));
  }
  _clock.getDelta();
}

window.addEventListener('message', (ev) => {
  const d = ev.data;
  if (!d || typeof d !== 'object') return;
  if (d.type === 'afterlight-ready') {
    afterlightReady = true;
    syncAfterlightQuality();
  } else if (d.type === 'afterlight-active') {
    document.body.classList.toggle('afterlight-active', afterlightOpen && !!d.active);
  } else if (d.type === 'afterlight-exit') {
    closeAfterlight({ returnToPromenade: true });
  } else if (d.type === 'village-ready') {
    villageReady = true;
    if (!villageOpen) {
      villageFrameEl?.contentWindow?.postMessage({ type: 'village-pause' }, '*');
    }
  } else if (d.type === 'village-active') {
    document.body.classList.toggle('village-active', villageOpen && !!d.active);
  } else if (d.type === 'village-exit') {
    closeVillage({ returnToLakeside: true });
  }
});

function openVillage(spot = null) {
  if (!villageFrameEl) return;
  if (afterlightOpen) closeAfterlight({ returnToPromenade: false });
  if (forestDriveCar?.state.driving) {
    forestDriveCar.exitCar();
    hideOverlayBarImmediately(driveBarEl);
  }
  if (vessel && vessel.state.piloting) {
    disembarkVessel({ moveCamera: false });
  }
  coastalStrolling = false;
  sharedUniforms.uCoastalTrail.value = 0.0;
  hideOverlayBarImmediately(coastalBarEl);
  if (document.pointerLockElement) document.exitPointerLock?.();
  if (galleryOpen) setGalleryOpen(false);
  if (perfPanelOpen) setPerfPanelOpen(false);
  keys.clear();
  isDragging = false;
  flyBlend = null;

  if (cyberCreek) {
    cyberCreek.stopFollow();
    ccdBlend = 0.0;
    if (ccdCanvasEl) ccdCanvasEl.style.opacity = '0';
  }

  if (oceanAudio && !villageOpen) {
    oceanAudioWasMutedBeforeVillage = oceanAudio.muted;
    if (!oceanAudio.muted) {
      oceanAudio.toggleMute();
      updateAudioBadge();
    }
  }

  villageOpen = true;
  activeVp = 20;
  vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 20));
  document.body.classList.add('village-open');
  villageFrameEl.setAttribute('aria-hidden', 'false');

  if (!villageLoaded) {
    villageLoaded = true;
    villageFrameEl.src = `${import.meta.env.BASE_URL}village/index.html`;
  } else if (villageReady && villageFrameEl.contentWindow) {
    villageFrameEl.contentWindow.postMessage(
      { type: 'village-enter', restoreSound: true, spot: typeof spot === 'number' ? spot : undefined },
      '*'
    );
  }
}

function closeVillage({ returnToLakeside = false } = {}) {
  if (!villageOpen) return;
  villageOpen = false;
  villageExitCooldownUntil = performance.now() + 2800;
  document.body.classList.remove('village-open', 'village-active');
  if (villageFrameEl) {
    villageFrameEl.setAttribute('aria-hidden', 'true');
    villageFrameEl.contentWindow?.postMessage({ type: 'village-pause' }, '*');
    // Fully unload heavy ray-traced GI village iframe on exit so its 2 Web Workers, 13 .dat packs & 60 4K textures
    // release ~900MB JS Heap + ~1.5GB GPU VRAM immediately instead of causing OOM tab crashes!
    villageFrameEl.src = 'about:blank';
    villageLoaded = false;
    villageReady = false;
  }
  if (oceanAudio && !oceanAudioWasMutedBeforeVillage && oceanAudio.muted) {
    oceanAudio.toggleMute();
    updateAudioBadge();
  }
  if (returnToLakeside && alpineVillage?.getPromenadeExitPose) {
    const pose = alpineVillage.getPromenadeExitPose();
    camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    yaw = pose.yaw;
    pitch = pose.pitch;
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    flyBlend = null;
    if (oceanCinema) oceanCinema.resetHistory();
    activeVp = 19;
    vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 19));
    updateHudDepthAndZone();
  }
  _clock.getDelta();
}

window.__afterlight = {
  open: openAfterlight,
  close: closeAfterlight,
  isOpen: () => afterlightOpen,
  isReady: () => afterlightReady,
};

window.__village = {
  open: openVillage,
  close: closeVillage,
  goto: (spot) => {
    if (!villageOpen) openVillage(spot);
    else villageFrameEl?.contentWindow?.postMessage({ type: 'village-goto', spot }, '*');
  },
  overlook: (instant = true) => setViewpoint(19, instant),
  isOpen: () => villageOpen,
  isReady: () => villageReady,
};

const boatBarEl = document.getElementById('boat-bar');
const boatTelemetryEl = document.getElementById('boat-telemetry');
const boatStormBtn = document.getElementById('boat-storm-btn');
const boatCamBtn = document.getElementById('boat-cam-btn');
const boatLightsBtn = document.getElementById('boat-lights-btn');
const boatRogueBtn = document.getElementById('boat-rogue-btn');
const boatHomeBtn = document.getElementById('boat-home-btn');
const boatDiveBtn = document.getElementById('boat-dive-btn');
const boatPromptEl = document.getElementById('boat-prompt');
const BOAT_CAM_LABELS = ['🎥 電影追尾 [V]', '🧭 駕駛艙 [V]', '🦅 遠景巡航 [V]'];

function syncBoatBarUI() {
  if (!vessel) return;
  const st = vessel.state;
  const active = st.piloting && !afterlightOpen && ccdBlend < 0.35;
  if (boatBarEl) {
    boatBarEl.classList.toggle('visible', active);
    boatBarEl.setAttribute('aria-hidden', active ? 'false' : 'true');
  }
  if (boatTelemetryEl && active) {
    const knots = Math.abs(st.speed * 1.94384).toFixed(1);
    const hdgDeg = (((Math.round((st.heading * 180) / Math.PI) % 360) + 360) % 360).toString().padStart(3, '0');
    const wx = st.stormLevel > 0.55 ? '⛈️ 暴風' : st.stormLevel > 0.15 ? '🌧️ 轉強' : '☀️ 晴空';
    const distTag = st.inRiver
      ? ` · 🌲 河道 ${Math.round(st.riverDist)}m`
      : st.distFromBay > 150
        ? ` · 外海 ${Math.round(st.distFromBay)}m`
        : '';
    boatTelemetryEl.textContent = `🚢 ${knots} kn · ${hdgDeg}° · ${wx}${distTag}`;
  }
  if (boatStormBtn) {
    const isStorm = st.stormTarget > 0.5;
    boatStormBtn.classList.toggle('storm-on', isStorm);
    boatStormBtn.textContent = isStorm ? '⛵ 切回晴空 [T]' : '⛈️ 暴風雨 [T]';
  }
  if (boatCamBtn) {
    boatCamBtn.textContent = BOAT_CAM_LABELS[st.camMode] || BOAT_CAM_LABELS[0];
  }
  if (boatLightsBtn) {
    const lOn = st.lightsOn || st.stormTarget > 0.5;
    boatLightsBtn.classList.toggle('light-on', lOn);
    boatLightsBtn.textContent = lOn ? '💡 船燈開 [L]' : '💡 船燈 [L]';
  }
  if (boatPromptEl) {
    const drivingCar = Boolean(forestDriveCar && forestDriveCar.state.driving);
    if (active && st.rogueAlert) {
      boatPromptEl.textContent = '⚠️ 瘋狗浪逼近 · 船頭迎浪！';
      boatPromptEl.classList.add('visible', 'rogue-alert');
      boatPromptEl.setAttribute('aria-hidden', 'false');
    } else if (!active && !drivingCar && !coastalStrolling && !afterlightOpen && !villageOpen && ccdBlend < 0.35 && hoveringBoat) {
      boatPromptEl.textContent = '🚢 點擊登船掌舵';
      boatPromptEl.classList.remove('rogue-alert');
      boatPromptEl.classList.add('visible');
      boatPromptEl.setAttribute('aria-hidden', 'false');
    } else if (!active && !drivingCar && !coastalStrolling && !afterlightOpen && !villageOpen && ccdBlend < 0.35 && vessel.getLadderDistance(camera.position) < 9.5) {
      boatPromptEl.textContent = '🪜 按 E 或點擊船身登船掌舵';
      boatPromptEl.classList.remove('rogue-alert');
      boatPromptEl.classList.add('visible');
      boatPromptEl.setAttribute('aria-hidden', 'false');
    } else if (!active && !drivingCar && !coastalStrolling && !afterlightOpen && !villageOpen && ccdBlend < 0.35 && camera.position.y >= sharedUniforms.uCamWaveY.value - 0.1 && alpineVillage && (hoveringVillage || alpineVillage.getPortalDistance(camera.position) < 62.0)) {
      boatPromptEl.textContent = '⛪ 點擊古鎮或按 E 走入聖奧姆古鎮（完整光追 GI）';
      boatPromptEl.classList.remove('rogue-alert');
      boatPromptEl.classList.add('visible');
      boatPromptEl.setAttribute('aria-hidden', 'false');
    } else {
      boatPromptEl.classList.remove('visible', 'rogue-alert');
      boatPromptEl.setAttribute('aria-hidden', 'true');
    }
  }
}

function boardVessel() {
  if (!vessel) return;
  if (forestDriveCar?.state.driving) {
    forestDriveCar.exitCar();
    hideOverlayBarImmediately(driveBarEl);
  }
  if (afterlightOpen) closeAfterlight({ returnToPromenade: false });
  if (villageOpen) closeVillage({ returnToLakeside: false });
  if (cyberCreek) cyberCreek.stopFollow();
  ccdBlend = 0.0;
  if (ccdCanvasEl) ccdCanvasEl.style.opacity = '0';
  coastalStrolling = false;
  sharedUniforms.uCoastalTrail.value = 0.0;
  hideCcdBarImmediately();
  hideOverlayBarImmediately(coastalBarEl);
  if (document.pointerLockElement) document.exitPointerLock?.();
  flyBlend = null;
  _velocity.set(0, 0, 0);
  vessel.setPiloting(true);
  activeVp = 14;
  vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 14));
  if (oceanCinema) oceanCinema.resetHistory();
  syncBoatBarUI();
  updateHudDepthAndZone();
}

function disembarkVessel({ moveCamera = true } = {}) {
  if (!vessel || !vessel.state.piloting) return;
  vessel.setPiloting(false);
  if (moveCamera) {
    const pose = vessel.getSternDivePose();
    camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    yaw = pose.yaw;
    pitch = pose.pitch;
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    _velocity.set(0, -1.8, 0);
    flyBlend = null;
    if (waterHeightfield) {
      waterHeightfield.addWorldDrop(pose.pos[0], pose.pos[2], 0.055, -0.35);
    }
    if (oceanCinema) oceanCinema.resetHistory();
  }
  syncBoatBarUI();
}

boatStormBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  unlockAudio();
  if (!vessel) return;
  vessel.setStormMode(vessel.state.stormTarget > 0.5 ? 0 : 1);
  if (vessel.state.stormTarget > 0.5 && vessel.state.throttle < 0.45) {
    vessel.state.throttle = 0.58;
  }
  syncBoatBarUI();
});
boatCamBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!vessel) return;
  vessel.setCameraMode(vessel.state.camMode + 1);
  syncBoatBarUI();
});
boatLightsBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!vessel) return;
  vessel.toggleLights();
  syncBoatBarUI();
});
boatRogueBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  unlockAudio();
  if (!vessel) return;
  if (vessel.state.stormTarget < 0.5) vessel.setStormMode(1);
  vessel.triggerRogueWave();
  syncBoatBarUI();
});
boatHomeBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!vessel) return;
  vessel.returnToBay();
  syncBoatBarUI();
});
boatDiveBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  unlockAudio();
  disembarkVessel({ moveCamera: true });
});

const driveBarEl = document.getElementById('drive-bar');
const driveTelemetryEl = document.getElementById('drive-telemetry');
const driveCruiseBtn = document.getElementById('drive-cruise-btn');
const driveCamBtn = document.getElementById('drive-cam-btn');
const driveLightsBtn = document.getElementById('drive-lights-btn');
const driveExitBtn = document.getElementById('drive-exit-btn');
const driveHopBtns = Array.from(document.querySelectorAll('#drive-bar [data-drive-hop]'));

function syncDriveBarUI() {
  if (!driveBarEl) return;
  const st = forestDriveCar?.state;
  const active = Boolean(st && st.driving && !afterlightOpen && ccdBlend < 0.35);
  driveBarEl.classList.toggle('visible', active);
  driveBarEl.setAttribute('aria-hidden', active ? 'false' : 'true');
  if (!active || !st) return;
  if (driveTelemetryEl) {
    const pct = Math.round(st.progress * 100);
    const lapTag = st.laps > 0 ? ` · 第${st.laps + 1}圈` : '';
    driveTelemetryEl.textContent = `🚗 ${st.kmh} km/h · 環島 ${pct}%${lapTag}`;
  }
  if (driveCruiseBtn) {
    driveCruiseBtn.classList.toggle('ccd-accent', st.autoCruise);
    driveCruiseBtn.textContent = st.autoCruise ? '⏯️ 自動巡航' : '🎮 手動駕駛';
  }
  if (driveCamBtn) {
    driveCamBtn.textContent = st.camMode === 1 ? '🏎️ 追尾 [V]' : '🎥 駕駛艙 [V]';
  }
  if (driveLightsBtn) {
    driveLightsBtn.classList.toggle('light-on', st.headlightsOn);
    driveLightsBtn.textContent = st.headlightsOn ? '💡 頭燈開 [L]' : '💡 頭燈 [L]';
  }
  driveHopBtns.forEach((b) => {
    const h = b.dataset.driveHop;
    const match =
      (h === 'highway' && (st.segmentId === 'forest-highway' || st.segmentId === 'north-turn')) ||
      (h === 'north-bridge' && st.segmentId === 'north-bridge') ||
      (h === 'tunnel' && st.segmentId === 'mountain-tunnel') ||
      (h === 'coastal' && (st.segmentId === 'coastal-trail' || st.segmentId === 'west-pass' || st.segmentId === 'east-headland')) ||
      (h === 'red-bridge' && (st.segmentId === 'red-bridge' || st.segmentId === 'south-turn'));
    b.classList.toggle('active', match);
  });
}

driveCruiseBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!forestDriveCar?.state.driving) return;
  forestDriveCar.state.autoCruise = !forestDriveCar.state.autoCruise;
  syncDriveBarUI();
  updateHudDepthAndZone();
});
driveCamBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!forestDriveCar?.state.driving) return;
  forestDriveCar.setCameraMode(forestDriveCar.state.camMode + 1);
  syncDriveBarUI();
});
driveLightsBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!forestDriveCar?.state.driving) return;
  forestDriveCar.toggleLights();
  syncDriveBarUI();
});
driveHopBtns.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!forestDriveCar?.state.driving) return;
    forestDriveCar.gotoLandmark(btn.dataset.driveHop);
    syncDriveBarUI();
    updateHudDepthAndZone();
  });
});
driveExitBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  exitForestDriveMode();
});

function enterForestDriveMode(zOrOpts = -214.0, autoCruise = true) {
  if (!forestDriveCar) return;
  if (afterlightOpen) closeAfterlight({ returnToPromenade: false });
  if (villageOpen) closeVillage({ returnToLakeside: false });
  if (vessel && vessel.state.piloting) disembarkVessel({ moveCamera: false });
  if (cyberCreek) cyberCreek.stopFollow();
  ccdBlend = 0.0;
  if (ccdCanvasEl) ccdCanvasEl.style.opacity = '0';
  coastalStrolling = false;
  sharedUniforms.uCoastalTrail.value = 0.0;
  hideCcdBarImmediately();
  hideOverlayBarImmediately(boatBarEl);
  hideOverlayBarImmediately(coastalBarEl);
  if (document.pointerLockElement) document.exitPointerLock?.();
  flyBlend = null;
  _velocity.set(0, 0, 0);
  if (vessel) vessel.setStormMode(0, true);
  forestDriveCar.enterCar(zOrOpts, autoCruise);
  sharedUniforms.uForestDrive.value = forestDriveCar.state.forestFactor;
  sharedUniforms.uCoastalTrail.value = forestDriveCar.state.coastalFactor;
  camera.position.set(forestDriveCar.state.x + 0.5, forestDriveCar.state.y + 1.25, forestDriveCar.state.z);
  activeVp = 17;
  vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 17));
  if (oceanCinema) oceanCinema.resetHistory();
  syncBoatBarUI();
  syncDriveBarUI();
  updateHudDepthAndZone();
}

function exitForestDriveMode() {
  if (!forestDriveCar || !forestDriveCar.state.driving) return;
  forestDriveCar.exitCar();
  hideOverlayBarImmediately(driveBarEl);
  camera.fov = 62;
  camera.updateProjectionMatrix();
  syncBoatBarUI();
  syncDriveBarUI();
}

window.__drive = {
  enter: (zOrOpts = -214.0, autoCruise = true) => enterForestDriveMode(zOrOpts, autoCruise),
  exit: () => exitForestDriveMode(),
  setZ: (z, autoCruise = false) => enterForestDriveMode(z, autoCruise),
  setS: (s, autoCruise = false) => {
    if (!forestDriveCar?.state.driving) enterForestDriveMode({ s, autoCruise }, autoCruise);
    else {
      forestDriveCar.setS(s, autoCruise);
      syncDriveBarUI();
      updateHudDepthAndZone();
    }
  },
  goto: (landmarkId, autoCruise = true, camMode = null) => {
    if (!forestDriveCar?.state.driving) {
      enterForestDriveMode({ landmark: landmarkId, autoCruise, ...(camMode !== null ? { camMode } : {}) }, autoCruise);
    } else {
      if (camMode !== null) forestDriveCar.setCameraMode(camMode);
      forestDriveCar.gotoLandmark(landmarkId, autoCruise);
      syncDriveBarUI();
      updateHudDepthAndZone();
    }
  },
  setCamMode: (m) => {
    if (!forestDriveCar) return;
    forestDriveCar.setCameraMode(m);
    syncDriveBarUI();
  },
  setLights: (on) => {
    if (!forestDriveCar) return;
    forestDriveCar.toggleLights(on);
    syncDriveBarUI();
  },
  getCircuitInfo: () => forestDriveCar?.getCircuitInfo?.() || null,
  getState: () => forestDriveCar ? ({ ...forestDriveCar.state }) : null,
};

window.__forestFlare = {
  setStrength: (v) => {
    postMat.uniforms.uForestFlareStrength.value = THREE.MathUtils.clamp(Number(v) || 0, 0, 2);
  },
  setEnabled: (on) => {
    postMat.uniforms.uForestFlareMix.value = on ? 1.0 : 0.0;
  },
  getMetrics: () => ({
    forestDrive: Number(sharedUniforms.uForestDrive.value.toFixed(3)),
    tunnelDark: Number(sharedUniforms.uTunnelDark.value.toFixed(3)),
    sourceVisibility: Number(postMat.uniforms.uForestSunVis.value.toFixed(3)),
    fieldCos: Number(postMat.uniforms.uForestFieldCos.value.toFixed(3)),
    fieldSin: Number(postMat.uniforms.uForestFieldSin.value.toFixed(3)),
    sunUV: [
      Number(postMat.uniforms.uForestSunUV.value.x.toFixed(3)),
      Number(postMat.uniforms.uForestSunUV.value.y.toFixed(3)),
    ],
    strength: postMat.uniforms.uForestFlareStrength.value,
    effectMix: postMat.uniforms.uForestFlareMix.value,
  }),
};

function enterForestRiverCruise(z = -206.0, heading = null, opts = {}) {
  if (!vessel) return;
  if (forestDriveCar?.state.driving) exitForestDriveMode();
  if (afterlightOpen) closeAfterlight({ returnToPromenade: false });
  if (villageOpen) closeVillage({ returnToLakeside: false });
  if (cyberCreek) cyberCreek.stopFollow();
  ccdBlend = 0.0;
  if (ccdCanvasEl) ccdCanvasEl.style.opacity = '0';
  coastalStrolling = false;
  sharedUniforms.uCoastalTrail.value = 0.0;
  hideCcdBarImmediately();
  hideOverlayBarImmediately(coastalBarEl);
  if (document.pointerLockElement) document.exitPointerLock?.();
  flyBlend = null;
  _velocity.set(0, 0, 0);
  vessel.enterForestRiver(z, heading, opts);
  activeVp = 16;
  vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 16));
  if (oceanCinema) oceanCinema.resetHistory();
  syncBoatBarUI();
  updateHudDepthAndZone();
}

window.__river = {
  enter: (z = -206.0, heading = null, opts = {}) => enterForestRiverCruise(z, heading, opts),
  atPier: () => enterForestRiverCruise(-158.0, 0.22, { speed: 3.6, camYaw: 0.16, camTilt: 0.015, camRange: 17.6 }),
  atLake: () => enterForestRiverCruise(-224.0, -0.14, { speed: 4.2, camYaw: 0.24, camTilt: 0.015, camRange: 17.8 }),
  atBridge: () => enterForestRiverCruise(-412.0, 0.0, { speed: 4.5, camYaw: 0.16, camTilt: 0.01, camRange: 18.0 }),
  atBasin: () => enterForestRiverCruise(-462.0, 0.0, { speed: 1.8, camYaw: 0.20, camTilt: 0.01, camRange: 18.8 }),
  getCameraPos: () => [camera.position.x, camera.position.y, camera.position.z],
  setCameraPose: (x, y, z, yw, pt) => {
    if (vessel && vessel.state.piloting) disembarkVessel({ moveCamera: false });
    if (forestDriveCar && forestDriveCar.state.driving) exitForestDriveMode();
    coastalStrolling = false;
    if (cyberCreek) cyberCreek.stopFollow();
    flyBlend = null;
    camera.position.set(x, y, z);
    yaw = yw;
    pitch = pt;
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  },
};

window.__vessel = {
  board: () => boardVessel(),
  disembark: (moveCamera = true) => disembarkVessel({ moveCamera }),
  enterRiver: (z = -152.0, heading = null, opts = {}) => enterForestRiverCruise(z, heading, opts),
  setStorm: (on, instant = false) => {
    if (!vessel) return;
    vessel.setStormMode(on, instant);
    syncBoatBarUI();
  },
  setAutoWeather: () => {
    if (!vessel) return;
    vessel.setAutoWeather();
    syncBoatBarUI();
  },
  returnToBay: () => {
    if (!vessel) return;
    vessel.returnToBay();
    syncBoatBarUI();
  },
  teleport: (x, z, heading = null) => {
    if (!vessel) return;
    vessel.vessel.position.set(x, 0, z);
    vessel.vessel.anchorPos.set(x, 0, z);
    if (heading !== null) vessel.vessel.heading = heading;
    syncBoatBarUI();
  },
  setCameraMode: (m) => {
    if (!vessel) return;
    vessel.setCameraMode(m);
    syncBoatBarUI();
  },
  setThrottle: (t) => { if (vessel) vessel.state.throttle = t; },
  triggerRogueWave: () => { if (vessel) { vessel.triggerRogueWave(); syncBoatBarUI(); } },
  triggerLightning: (s = 1.15) => { if (vessel) vessel.triggerLightning(s); },
  getState: () => vessel ? ({
    piloting: vessel.state.piloting,
    stormLevel: vessel.state.stormLevel,
    stormTarget: vessel.state.stormTarget,
    distFromBay: vessel.state.distFromBay,
    inRiver: vessel.state.inRiver,
    riverDist: vessel.state.riverDist,
    camMode: vessel.state.camMode,
    speed: vessel.state.speed,
    heading: vessel.state.heading,
    x: vessel.state.x,
    y: vessel.state.y,
    z: vessel.state.z,
    pitch: vessel.state.pitch,
    roll: vessel.state.roll,
    rogueAlert: vessel.state.rogueAlert,
    lightsOn: vessel.state.lightsOn,
  }) : null,
};

function flyToHumpbackWhale(instant = false) {
  if (!humpbackWhale) return;
  if (afterlightOpen) closeAfterlight({ returnToPromenade: false });
  if (villageOpen) closeVillage({ returnToLakeside: false });
  if (vessel && vessel.state.piloting) disembarkVessel({ moveCamera: false });
  if (cyberCreek) cyberCreek.stopFollow();
  const pose = humpbackWhale.getInspectPose();
  activeVp = 15;
  vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 15));
  if (instant) {
    camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
    if (camera.position.y < -1.0 && terrain) terrain.resolveCollision(camera.position, 1.55);
    yaw = pose.yaw;
    pitch = pose.pitch;
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    flyBlend = null;
    if (oceanCinema) oceanCinema.resetHistory();
  } else {
    let dyaw = pose.yaw - yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    flyBlend = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(pose.pos[0], pose.pos[1], pose.pos[2]),
      startYaw: yaw,
      endYaw: yaw + dyaw,
      startPitch: pitch,
      endPitch: pose.pitch,
      t: 0,
    };
  }
}

window.__humpback = {
  flyTo: (instant = true) => flyToHumpbackWhale(instant),
  cueCanyon: () => humpbackWhale?.cueCanyonEncounter(),
  cueSurface: () => humpbackWhale?.cueSurfaceEncounter(),
  getState: () => humpbackWhale ? ({
    pos: [humpbackWhale.pos.x, humpbackWhale.pos.y, humpbackWhale.pos.z],
    headPos: [humpbackWhale.headPos.x, humpbackWhale.headPos.y, humpbackWhale.headPos.z],
    flukePos: [humpbackWhale.flukePos.x, humpbackWhale.flukePos.y, humpbackWhale.flukePos.z],
  }) : null,
};

const coastalBarEl = document.getElementById('coastal-bar');
const coastalVpBtns = Array.from(document.querySelectorAll('#coastal-bar [data-ct-vp]'));
const coastalStrollBtn = document.getElementById('ct-stroll-btn');
const coastalExitBtn = document.getElementById('ct-exit-btn');

function syncCoastalBarUI() {
  if (!coastalBarEl) return;
  const visible =
    sharedUniforms.uCoastalTrail.value > 0.35 &&
    !afterlightOpen &&
    !(vessel && vessel.state.piloting) &&
    !(forestDriveCar && forestDriveCar.state.driving) &&
    ccdBlend < 0.35;
  coastalBarEl.classList.toggle('visible', visible);
  coastalBarEl.setAttribute('aria-hidden', visible ? 'false' : 'true');
  coastalVpBtns.forEach((b, i) => b.classList.toggle('active', !coastalStrolling && i === coastalActiveVista));
  if (coastalStrollBtn) {
    coastalStrollBtn.classList.toggle('active', coastalStrolling);
    coastalStrollBtn.textContent = coastalStrolling ? '⏸️ 停止漫步' : '🚶 漫步巡遊';
  }
}

function enterCoastalTrailVista(vistaIdx = 2, instant = true, stroll = false) {
  if (!coastalTrail) return;
  if (afterlightOpen) closeAfterlight({ returnToPromenade: false });
  if (villageOpen) closeVillage({ returnToLakeside: false });
  if (vessel && vessel.state.piloting) disembarkVessel({ moveCamera: false });
  if (forestDriveCar?.state.driving) exitForestDriveMode();
  if (cyberCreek) cyberCreek.stopFollow();
  ccdBlend = 0.0;
  if (ccdCanvasEl) ccdCanvasEl.style.opacity = '0';
  hideCcdBarImmediately();
  if (document.pointerLockElement) document.exitPointerLock?.();
  if (vessel) vessel.setStormMode(0, true);
  flyBlend = null;
  _velocity.set(0, 0, 0);

  const idx = THREE.MathUtils.clamp(vistaIdx, 0, coastalTrail.VISTAS.length - 1);
  coastalActiveVista = idx;
  coastalStrolling = !!stroll;
  const v = coastalTrail.VISTAS[idx];
  const dx = v.look[0] - v.pos[0];
  const dy = v.look[1] - v.pos[1];
  const dz = v.look[2] - v.pos[2];
  const targetYaw = Math.atan2(-dx, -dz);
  const targetPitch = Math.atan2(dy, Math.hypot(dx, dz));
  coastalStrollX = v.pos[0];

  sharedUniforms.uForestDrive.value = 0.0;
  sharedUniforms.uCoastalTrail.value = 1.0;
  camera.fov = 56;
  camera.updateProjectionMatrix();

  if (instant) {
    camera.position.set(v.pos[0], v.pos[1], v.pos[2]);
    yaw = targetYaw;
    pitch = targetPitch;
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  } else {
    let dyaw = targetYaw - yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    flyBlend = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(v.pos[0], v.pos[1], v.pos[2]),
      startYaw: yaw,
      endYaw: yaw + dyaw,
      startPitch: pitch,
      endPitch: targetPitch,
      t: 0,
    };
  }
  activeVp = 18;
  vpButtons.forEach((btn, i) => btn.classList.toggle('active', i === 18));
  if (oceanCinema) oceanCinema.resetHistory();
  syncBoatBarUI();
  syncCoastalBarUI();
  updateHudDepthAndZone();
}

coastalVpBtns.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    unlockAudio();
    enterCoastalTrailVista(Number(btn.dataset.ctVp), false, false);
  });
});
coastalStrollBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  unlockAudio();
  if (!coastalStrolling) {
    coastalStrollX = THREE.MathUtils.clamp(camera.position.x, -168.0, -54.0);
    if (coastalStrollX < -160.0) coastalStrollX = -56.0;
    coastalStrolling = true;
  } else {
    coastalStrolling = false;
  }
  syncCoastalBarUI();
});
coastalExitBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  coastalStrolling = false;
  setViewpoint(5, false);
});

window.__coastalTrail = {
  enter: (vistaIdx = 2, instant = true) => enterCoastalTrailVista(vistaIdx, instant, false),
  orchard: () => enterCoastalTrailVista(0, true, false),
  meadow: () => enterCoastalTrailVista(1, true, false),
  cliff: () => enterCoastalTrailVista(2, true, false),
  stroll: (on = true) => { coastalStrolling = !!on; syncCoastalBarUI(); },
};

function setViewpoint(index, instant = false) {
  if (!VIEWPOINTS.length || !terrain) return;
  coastalStrolling = false;
  if (index === 21) {
    if (villageOpen) closeVillage({ returnToLakeside: false });
    if (forestDriveCar?.state.driving) exitForestDriveMode();
    if (vessel && vessel.state.piloting) disembarkVessel({ moveCamera: false });
    if (afterlightOpen) closeAfterlight({ returnToPromenade: false });
    sharedUniforms.uCoastalTrail.value = 0.0;
    sharedUniforms.uForestDrive.value = 0.0;
    syncCoastalBarUI();
    const vpBeach = getRiverMouthBeachViewpoint();
    activeVp = 21;
    vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 21));
    if (cyberCreek) cyberCreek.stopFollow();
    const farFromBeach = Math.hypot(camera.position.x - vpBeach.pos[0], camera.position.z - vpBeach.pos[2]) > 140.0;
    if (instant || farFromBeach) {
      camera.position.set(vpBeach.pos[0], vpBeach.pos[1], vpBeach.pos[2]);
      yaw = vpBeach.yaw;
      pitch = vpBeach.pitch;
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
      flyBlend = null;
      if (oceanCinema) oceanCinema.resetHistory();
    } else {
      let dyaw = vpBeach.yaw - yaw;
      while (dyaw > Math.PI) dyaw -= Math.PI * 2;
      while (dyaw < -Math.PI) dyaw += Math.PI * 2;
      flyBlend = {
        startPos: camera.position.clone(),
        endPos: new THREE.Vector3(vpBeach.pos[0], vpBeach.pos[1], vpBeach.pos[2]),
        startYaw: yaw,
        endYaw: yaw + dyaw,
        startPitch: pitch,
        endPitch: vpBeach.pitch,
        t: 0,
      };
    }
    updateHudDepthAndZone();
    syncBoatBarUI();
    return;
  }
  if (index === 20) {
    openVillage();
    return;
  }
  if (villageOpen) {
    closeVillage({ returnToLakeside: false });
  }
  if (index === 19 && alpineVillage) {
    if (forestDriveCar?.state.driving) exitForestDriveMode();
    if (vessel && vessel.state.piloting) disembarkVessel({ moveCamera: false });
    if (afterlightOpen) closeAfterlight({ returnToPromenade: false });
    sharedUniforms.uCoastalTrail.value = 0.0;
    syncCoastalBarUI();
    const vp19 = alpineVillage.getLakesideOverlookPose();
    activeVp = 19;
    vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === 19));
    if (cyberCreek) cyberCreek.stopFollow();
    const farFromLake = Math.hypot(camera.position.x - vp19.pos[0], camera.position.z - vp19.pos[2]) > 140.0;
    if (instant || farFromLake) {
      camera.position.set(vp19.pos[0], vp19.pos[1], vp19.pos[2]);
      yaw = vp19.yaw;
      pitch = vp19.pitch;
      camera.rotation.set(pitch, yaw, 0, 'YXZ');
      flyBlend = null;
      if (oceanCinema) oceanCinema.resetHistory();
    } else {
      let dyaw = vp19.yaw - yaw;
      while (dyaw > Math.PI) dyaw -= Math.PI * 2;
      while (dyaw < -Math.PI) dyaw += Math.PI * 2;
      flyBlend = {
        startPos: camera.position.clone(),
        endPos: new THREE.Vector3(vp19.pos[0], vp19.pos[1], vp19.pos[2]),
        startYaw: yaw,
        endYaw: yaw + dyaw,
        startPitch: pitch,
        endPitch: vp19.pitch,
        t: 0,
      };
    }
    updateHudDepthAndZone();
    syncBoatBarUI();
    return;
  }
  if (index === 18) {
    const farFromTrail = Math.hypot(camera.position.x + 115.0, camera.position.z + 115.0) > 65.0;
    enterCoastalTrailVista(2, instant || farFromTrail, false);
    return;
  }
  sharedUniforms.uCoastalTrail.value = 0.0;
  syncCoastalBarUI();
  const baseFov = camera.aspect < 1.0 ? THREE.MathUtils.clamp(62 / Math.sqrt(camera.aspect), 62, 84) : 62;
  if (Math.abs(camera.fov - baseFov) > 0.2) {
    camera.fov = baseFov;
    camera.updateProjectionMatrix();
  }
  if (index === 17) {
    enterForestDriveMode(-214.0, true);
    return;
  }
  if (index === 16) {
    enterForestRiverCruise(-214.0, -0.16, { speed: 4.2, camYaw: 0.28, camTilt: 0.015, camRange: 17.8, xOverride: -14.0 });
    return;
  }
  if (forestDriveCar?.state.driving) {
    exitForestDriveMode();
  }
  if (index === 15) {
    flyToHumpbackWhale(instant);
    return;
  }
  if (index === 14) {
    boardVessel();
    return;
  }
  if (vessel && vessel.state.piloting) {
    disembarkVessel({ moveCamera: false });
  }
  if (index === 13) {
    openAfterlight();
    return;
  }
  if (afterlightOpen) {
    closeAfterlight({ returnToPromenade: false });
  }
  const vp = VIEWPOINTS[Math.max(0, Math.min(VIEWPOINTS.length - 1, index))];
  activeVp = index;
  vpButtons.forEach((btn, idx) => btn.classList.toggle('active', idx === index));

  if (!instant && whalePod) {
    if (index === 5) {
      whalePod.controller.cueSurfaceEncounter();
      humpbackWhale?.cueSurfaceEncounter();
    } else if (index === 0) {
      whalePod.controller.cueCanyonEncounter();
      humpbackWhale?.cueCanyonEncounter();
    }
  }

  if (cyberCreek) cyberCreek.stopFollow();
  if (instant) {
    camera.position.set(vp.pos[0], vp.pos[1], vp.pos[2]);
    if (camera.position.y < -1.0) terrain.resolveCollision(camera.position, 1.55);
    if (cyberCreek && camera.position.z <= -116.5 && camera.position.z >= -497.0 && Math.abs(camera.position.x - (okinawaCreek?.creekCenterX ? okinawaCreek.creekCenterX(camera.position.z) : 0.0)) < 11.5 && camera.position.y < -0.15) {
      cyberCreek.resolveCreekCollision(camera.position);
    } else {
      const inTun = forestRiverValley ? forestRiverValley.resolveCollision(camera.position, 1.1, { allowTunnel: false }) : false;
      if (!inTun && okinawaCreek) okinawaCreek.resolveCollision(camera.position, 1.1);
    }
    if (piscineDesOrmes) piscineDesOrmes.resolveCollision(camera.position);
    if (alpineVillage) alpineVillage.resolveCollision(camera.position);
    yaw = vp.yaw;
    pitch = vp.pitch;
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    flyBlend = null;
    if (oceanCinema) oceanCinema.resetHistory();
  } else {
    let dyaw = vp.yaw - yaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    flyBlend = {
      startPos: camera.position.clone(),
      endPos: new THREE.Vector3(vp.pos[0], vp.pos[1], vp.pos[2]),
      startYaw: yaw,
      endYaw: yaw + dyaw,
      startPitch: pitch,
      endPitch: vp.pitch,
      t: 0,
    };
  }
}

vpButtons.forEach((btn, idx) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    unlockAudio();
    setViewpoint(idx, false);
  });
});

const _pointerRaycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

function pickVesselAtEvent(e) {
  if (!bootReady || !vessel || afterlightOpen || villageOpen || ccdBlend > 0.45) return false;
  const rect = renderer.domElement.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  _pointerNdc.set(
    ((e.clientX - rect.left) / rect.width) * 2.0 - 1.0,
    -((e.clientY - rect.top) / rect.height) * 2.0 + 1.0
  );
  _pointerRaycaster.setFromCamera(_pointerNdc, camera);
  const hits = _pointerRaycaster.intersectObjects(vessel.getPickTargets(), false);
  return hits.length > 0 && hits[0].distance < 135.0;
}

function pickVillageAtEvent(e) {
  if (!bootReady || !alpineVillage || afterlightOpen || villageOpen || ccdBlend > 0.45) return false;
  if (camera.position.z > -460.0) return false;
  const rect = renderer.domElement.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  _pointerNdc.set(
    ((e.clientX - rect.left) / rect.width) * 2.0 - 1.0,
    -((e.clientY - rect.top) / rect.height) * 2.0 + 1.0
  );
  _pointerRaycaster.setFromCamera(_pointerNdc, camera);
  const hits = _pointerRaycaster.intersectObjects(alpineVillage.getPickTargets(), false);
  return hits.length > 0 && hits[0].distance < 145.0;
}

function triggerWaterDropAtEvent(e, strength = 0.095) {
  if (!bootReady || !terrain || !waterHeightfield || !deformableSand) return false;
  const rect = renderer.domElement.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return false;
  if (document.pointerLockElement === renderer.domElement) {
    _pointerNdc.set(0, 0);
  } else {
    _pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2.0 - 1.0,
      -((e.clientY - rect.top) / rect.height) * 2.0 + 1.0
    );
  }
  _pointerRaycaster.setFromCamera(_pointerNdc, camera);
  const dy = _pointerRaycaster.ray.direction.y;
  if (Math.abs(dy) > 0.015) {
    const t = (sharedUniforms.uWaveHeight.value - _pointerRaycaster.ray.origin.y) / dy;
    if (t > 0.2 && t < 48.0) {
      const hitX = _pointerRaycaster.ray.origin.x + _pointerRaycaster.ray.direction.x * t;
      const hitZ = _pointerRaycaster.ray.origin.z + _pointerRaycaster.ray.direction.z * t;
      waterHeightfield.addWorldDrop(hitX, hitZ, 0.032, strength);
    }
  }

  // Raycast against sandy seabed for interactive deformable sand sculpting (deformable-sand)
  const ro = _pointerRaycaster.ray.origin;
  const rd = _pointerRaycaster.ray.direction;
  let hitSand = false;
  if (rd.y < 0.15) {
    let prevT = 0.6;
    const maxT = 48.0;
    const steps = 32;
    const stepT = (maxT - prevT) / steps;
    for (let i = 1; i <= steps; i++) {
      const curT = 0.6 + i * stepT;
      const px = ro.x + rd.x * curT;
      const py = ro.y + rd.y * curT;
      const pz = ro.z + rd.z * curT;
      if (py < -1.5 && terrain.dw(px, py, pz) >= -0.14) {
        let a = prevT;
        let b = curT;
        for (let k = 0; k < 4; k++) {
          const mid = 0.5 * (a + b);
          if (terrain.dw(ro.x + rd.x * mid, ro.y + rd.y * mid, ro.z + rd.z * mid) >= 0.0) {
            b = mid;
          } else {
            a = mid;
          }
        }
        const hitT = 0.5 * (a + b);
        const hx = ro.x + rd.x * hitT;
        const hy = ro.y + rd.y * hitT;
        const hz = ro.z + rd.z * hitT;
        deformableSand.addPointerStroke(hx, hy, hz, 0.92, 0.96);
        depositFloraWake(hx, hy + 0.6, hz, rd.x * 4.8, Math.max(0.8, rd.y * 2.5 + 1.2), rd.z * 4.8, 3.6);
        if (hy < -30.0 && hitT < 28.0) hitSand = true;
        break;
      }
      prevT = curT;
    }
  }
  return hitSand;
}

container.addEventListener('mousedown', (e) => {
  isDragging = true;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  ccdMouseDownX = e.clientX;
  ccdMouseDownY = e.clientY;
  ccdMouseDownT = performance.now();
  const pilotingBoat = !!(vessel && vessel.state.piloting);
  const inCreekView = ccdBlend > 0.5 && cyberCreek;
  if (pilotingBoat) {
    isSculptingSand = false;
    return;
  }
  // Clicking directly on the Expedition Vessel or Saint-Ormes Lakeside Village enters smoothly without forcing pointer lock!
  if (!inCreekView && document.pointerLockElement !== renderer.domElement && (pickVesselAtEvent(e) || pickVillageAtEvent(e))) {
    isSculptingSand = false;
    return;
  }
  isSculptingSand = inCreekView ? false : triggerWaterDropAtEvent(e, 0.11);
  // Outside the creek, request pointer lock when dragging on open water/cliffs; inside CyberCreekDive keep cursor visible to click any fish/crab/shrimp!
  if (
    !inCreekView &&
    !isMobileDevice &&
    !isSculptingSand &&
    document.pointerLockElement !== renderer.domElement &&
    renderer.domElement.requestPointerLock
  ) {
    try {
      const p = renderer.domElement.requestPointerLock();
      if (p && p.catch) p.catch(() => {});
    } catch (_) {}
  }
});

window.addEventListener('mouseup', (e) => {
  if (isDragging && document.pointerLockElement !== renderer.domElement) {
    const travel = Math.hypot(e.clientX - ccdMouseDownX, e.clientY - ccdMouseDownY);
    if (travel < 7 && performance.now() - ccdMouseDownT < 380) {
      if (ccdBlend > 0.5 && cyberCreek) {
        cyberCreek.pickAt(e.clientX, e.clientY);
      } else if (vessel && !vessel.state.piloting && pickVesselAtEvent(e)) {
        unlockAudio();
        boardVessel();
      } else if (alpineVillage && pickVillageAtEvent(e)) {
        unlockAudio();
        openVillage();
      }
    }
  }
  isDragging = false;
  isSculptingSand = false;
});

window.addEventListener('wheel', (e) => {
  const dy = THREE.MathUtils.clamp(e.deltaY * (e.deltaMode ? 30 : 1), -200, 200);
  if (vessel && vessel.state.piloting) {
    e.preventDefault();
    vessel.adjustOrbit(0, 0, dy * 0.0014);
  } else if (ccdBlend > 0.5 && cyberCreek && cyberCreek.isFollowing()) {
    e.preventDefault();
    cyberCreek.adjustFollowOrbit(0, 0, -dy * 0.0025);
  }
}, { passive: false });

window.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement === renderer.domElement) {
    if (vessel && vessel.state.piloting) {
      vessel.adjustOrbit(-e.movementX * 0.0032, e.movementY * 0.0024, 0);
    } else if (cyberCreek && cyberCreek.isFollowing()) {
      cyberCreek.adjustFollowOrbit(e.movementX * 0.003, -e.movementY * 0.003, 0);
    } else {
      yaw -= e.movementX * 0.0022;
      pitch = Math.max(-1.42, Math.min(1.42, pitch - e.movementY * 0.0022));
      flyBlend = null;
      if ((frameCount & 3) === 0) triggerWaterDropAtEvent(e, 0.055);
    }
  } else if (isDragging) {
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    if (vessel && vessel.state.piloting) {
      vessel.adjustOrbit(-dx * 0.0052, dy * 0.0038, 0);
    } else if (ccdBlend > 0.5 && cyberCreek && cyberCreek.isFollowing()) {
      cyberCreek.adjustFollowOrbit(-dx * 0.0055, -dy * 0.0055, 0);
    } else if (isSculptingSand) {
      triggerWaterDropAtEvent(e, 0.085);
    } else {
      yaw -= dx * 0.0038;
      pitch = Math.max(-1.42, Math.min(1.42, pitch - dy * 0.0038));
      flyBlend = null;
      if (ccdBlend < 0.5) triggerWaterDropAtEvent(e, 0.065);
    }
  } else if (vessel && !vessel.state.piloting && (frameCount & 3) === 0) {
    const hitBoat = pickVesselAtEvent(e);
    const hitVill = !hitBoat && pickVillageAtEvent(e);
    if (hitBoat !== hoveringBoat || hitVill !== hoveringVillage) {
      hoveringBoat = hitBoat;
      hoveringVillage = hitVill;
      renderer.domElement.style.cursor = hitBoat || hitVill ? 'pointer' : '';
      syncBoatBarUI();
    }
  }
});

// ============================================================================
// Touch Controls (On-Screen Virtual Joystick + abyssal-garden Scene Gestures):
//   left joystick     -> swim forward / back / strafe smoothly
//   right buttons     -> ascend / dive / boost sprint
//   scene touch (solo)-> hold to swim forward, slide to steer, 2nd finger = sprint
//   quick tap         -> ripple the surface / sculpt the sand at that spot
// ============================================================================
const uiContainerEl = document.getElementById('ui-container');
const touchReticleEl = document.getElementById('touch-reticle');
const touchRingEl = touchReticleEl ? touchReticleEl.querySelector('.touch-reticle-ring') : null;
const touchDotEl = touchReticleEl ? touchReticleEl.querySelector('.touch-reticle-dot') : null;

const mobileJoyEl = document.getElementById('mobile-joy');
const mobileJoyKnobEl = document.getElementById('mobile-joy-knob');
const btnBoostEl = document.getElementById('btn-boost');
const btnUpEl = document.getElementById('btn-up');
const btnDownEl = document.getElementById('btn-down');

let joyTouchId = null; // numeric Touch.identifier or 'mouse'
let joyX = 0;
let joyY = 0;
let mobileBoost = false;
let mobileUp = false;
let mobileDown = false;

let touchId = -1;
let touchCount = 0;
let touchX0 = 0;
let touchY0 = 0;
let touchX = 0;
let touchY = 0;
let touchStartTime = 0;
let touchTravel = 0;

function markTouchUIActive() {
  if (document.body && !document.body.classList.contains('has-touch')) {
    document.body.classList.add('has-touch');
  }
  if (uiContainerEl) uiContainerEl.classList.add('touch-started');
}

function updateJoyVisual(px = 0, py = 0, active = false) {
  if (mobileJoyEl) mobileJoyEl.classList.toggle('active', active);
  if (mobileJoyKnobEl) {
    mobileJoyKnobEl.style.transform = `translate3d(${px}px, ${py}px, 0)`;
  }
}

function applyJoyClientPos(clientX, clientY) {
  if (!mobileJoyEl) return;
  const rect = mobileJoyEl.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxR = Math.max(24, rect.width * 0.34);
  const dx = clientX - cx;
  const dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  const clamped = dist > maxR ? maxR / dist : 1.0;
  const px = dx * clamped;
  const py = dy * clamped;
  joyX = px / maxR;
  joyY = -py / maxR; // up on screen = +forward
  flyBlend = null;
  updateJoyVisual(px, py, true);
}

if (mobileJoyEl) {
  const onJoyTouch = (e) => {
    if (!e.touches) return;
    e.preventDefault();
    e.stopPropagation();
    unlockAudio();
    markTouchUIActive();
    let activeTouch = null;
    if (joyTouchId !== null && typeof joyTouchId === 'number') {
      for (let i = 0; i < e.touches.length; i++) {
        if (e.touches[i].identifier === joyTouchId) activeTouch = e.touches[i];
      }
    }
    if (!activeTouch && e.targetTouches.length > 0) {
      activeTouch = e.targetTouches[0];
      joyTouchId = activeTouch.identifier;
    }
    if (activeTouch) {
      applyJoyClientPos(activeTouch.clientX, activeTouch.clientY);
    } else {
      joyTouchId = null;
      joyX = 0;
      joyY = 0;
      updateJoyVisual(0, 0, false);
    }
  };
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    mobileJoyEl.addEventListener(n, onJoyTouch, { passive: false });
  }
  mobileJoyEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    e.preventDefault();
    e.stopPropagation();
    joyTouchId = 'mouse';
    mobileJoyEl.setPointerCapture?.(e.pointerId);
    applyJoyClientPos(e.clientX, e.clientY);
  });
  mobileJoyEl.addEventListener('pointermove', (e) => {
    if (joyTouchId === 'mouse') applyJoyClientPos(e.clientX, e.clientY);
  });
  const endJoyMouse = () => {
    if (joyTouchId === 'mouse') {
      joyTouchId = null;
      joyX = 0;
      joyY = 0;
      updateJoyVisual(0, 0, false);
    }
  };
  mobileJoyEl.addEventListener('pointerup', endJoyMouse);
  mobileJoyEl.addEventListener('pointercancel', endJoyMouse);
}

function bindHoldButton(el, onChange) {
  if (!el) return;
  const setPressed = (down) => {
    el.classList.toggle('active', down);
    onChange(down);
  };
  const onTouch = (e) => {
    if (!e.touches) return;
    e.preventDefault();
    e.stopPropagation();
    unlockAudio();
    markTouchUIActive();
    setPressed(e.targetTouches.length > 0);
  };
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    el.addEventListener(n, onTouch, { passive: false });
  }
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    e.preventDefault();
    e.stopPropagation();
    setPressed(true);
  });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) {
    el.addEventListener(n, (e) => {
      if (e.pointerType !== 'touch') setPressed(false);
    });
  }
}

bindHoldButton(btnBoostEl, (v) => { mobileBoost = v; });
bindHoldButton(btnUpEl, (v) => { mobileUp = v; });
bindHoldButton(btnDownEl, (v) => { mobileDown = v; });

function updateTouchReticle() {
  if (!touchReticleEl) return;
  if (touchId < 0 || joyTouchId !== null) {
    touchReticleEl.classList.remove('active', 'sprint');
    return;
  }
  touchReticleEl.classList.add('active');
  touchReticleEl.classList.toggle('sprint', touchCount > 1 || mobileBoost);
  if (touchRingEl) {
    touchRingEl.style.transform = `translate3d(${touchX0}px, ${touchY0}px, 0)`;
  }
  if (touchDotEl) {
    const dx = touchX - touchX0;
    const dy = touchY - touchY0;
    const dist = Math.hypot(dx, dy);
    const cap = 42;
    const s = dist > cap ? cap / dist : 1.0;
    touchDotEl.style.transform = `translate3d(${touchX0 + dx * s}px, ${touchY0 + dy * s}px, 0)`;
  }
}

function resetTouch() {
  touchId = -1;
  touchCount = 0;
  joyTouchId = null;
  joyX = 0;
  joyY = 0;
  mobileBoost = false;
  mobileUp = false;
  mobileDown = false;
  updateJoyVisual(0, 0, false);
  btnBoostEl?.classList.remove('active');
  btnUpEl?.classList.remove('active');
  btnDownEl?.classList.remove('active');
  updateTouchReticle();
}

function handleTouch(e) {
  if (!e.touches) return; // ignore non-TouchEvent synthetic events
  e.preventDefault();
  unlockAudio();
  markTouchUIActive();
  const list = e.targetTouches || e.touches;
  touchCount = list.length;
  let f = null;
  let first = false;
  for (let i = 0; i < list.length; i++) {
    if (list[i].identifier === touchId) f = list[i];
  }
  if (!f) {
    // Lifting a single short, still touch taps water/sand at that spot
    if (touchId >= 0 && e.type === 'touchend' && list.length === 0) {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const ct = e.changedTouches[i];
        if (ct.identifier === touchId && performance.now() - touchStartTime < 240 && touchTravel < 14) {
          if (vessel && !vessel.state.piloting && pickVesselAtEvent(ct)) {
            boardVessel();
          } else {
            triggerWaterDropAtEvent(ct, 0.11);
          }
        }
      }
    }
    touchId = -1;
    if (list.length) {
      f = list[0];
      touchId = f.identifier;
      first = true;
    }
  }
  if (f) {
    const x = f.clientX;
    const y = f.clientY;
    if (first) {
      touchX0 = x;
      touchY0 = y;
      touchStartTime = performance.now();
      touchTravel = 0;
      flyBlend = null;
    } else {
      const s = 2.8 / Math.max(1, Math.min(window.innerWidth, window.innerHeight));
      const dx = x - touchX;
      const dy = y - touchY;
      yaw -= dx * s;
      pitch = Math.max(-1.42, Math.min(1.42, pitch - dy * s));
      touchTravel += Math.abs(dx) + Math.abs(dy);
    }
    touchX = x;
    touchY = y;
  }
  updateTouchReticle();
}

for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
  container.addEventListener(n, handleTouch, { passive: false });
}

window.addEventListener('blur', () => {
  resetTouch();
  keys.clear();
});

const perfCinemaBtn = document.getElementById('perf-cinema-btn');
const perfTorchBtn = document.getElementById('perf-torch-btn');
const perfCinemaDescEl = document.getElementById('perf-cinema-desc');

function setCinemaEnabled(on) {
  cinemaEnabled = !!on;
  oceanCinema.enabled = cinemaEnabled;
  sharedUniforms.uOceanGI.value = cinemaEnabled ? 1.0 : 0.0;
  oceanCinema.resetHistory();
  perfCinemaBtn?.classList.toggle('active', cinemaEnabled);
  if (perfCinemaDescEl) {
    perfCinemaDescEl.textContent = cinemaEnabled ? 'GTAO · 海床GI · 星芒' : '標準模式';
  }
}

function setDiveTorch(on) {
  diveTorchOn = !!on;
  sharedUniforms.uDiveTorchOn.value = diveTorchOn ? 1.0 : 0.0;
  if (piscineDesOrmes) piscineDesOrmes.setTorch(diveTorchOn);
  perfTorchBtn?.classList.toggle('active', diveTorchOn);
}

perfCinemaBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  setCinemaEnabled(!cinemaEnabled);
});
perfTorchBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  setDiveTorch(!diveTorchOn);
});

window.__oceanCinema = {
  setCinema: setCinemaEnabled,
  setDiveTorch,
  setOceanGI: (on) => {
    sharedUniforms.uOceanGI.value = on ? 1.0 : 0.0;
  },
  getState: () => ({
    cinemaEnabled,
    diveTorchOn,
    oceanGI: sharedUniforms.uOceanGI.value,
  }),
};

const perfCloudsBtn = document.getElementById('perf-clouds-btn');
const perfCloudsCovRange = document.getElementById('perf-clouds-cov');
const perfCloudsAutoBtn = document.getElementById('perf-clouds-auto');
const perfCloudsValEl = document.getElementById('perf-clouds-val');

function syncCloudsUI() {
  const on = volumetricClouds ? volumetricClouds.enabled : true;
  const covOvr = volumetricClouds ? volumetricClouds.coverageOverride : null;
  perfCloudsBtn?.classList.toggle('active', on);
  if (perfCloudsBtn) perfCloudsBtn.textContent = on ? '☁️ 體積雲 開' : '☁️ 體積雲 關';
  perfCloudsAutoBtn?.classList.toggle('active', covOvr === null);
  if (perfCloudsCovRange && covOvr !== null) {
    perfCloudsCovRange.value = String(Math.round(covOvr * 100));
  }
  if (perfCloudsValEl) {
    if (!on) perfCloudsValEl.textContent = '已關閉 (2D 備援)';
    else if (covOvr !== null) perfCloudsValEl.textContent = `手動雲量 ${Math.round(covOvr * 100)}%`;
    else perfCloudsValEl.textContent = '天氣自適應 · 4 層體積';
  }
}

perfCloudsBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!volumetricClouds) return;
  volumetricClouds.setEnabled(!volumetricClouds.enabled);
  syncCloudsUI();
});

perfCloudsCovRange?.addEventListener('input', () => {
  if (!volumetricClouds) return;
  volumetricClouds.setCoverage(Number(perfCloudsCovRange.value) / 100);
  syncCloudsUI();
});

perfCloudsAutoBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!volumetricClouds) return;
  volumetricClouds.setCoverage(null);
  syncCloudsUI();
});

window.__clouds = {
  setEnabled: (on) => {
    volumetricClouds?.setEnabled(on);
    syncCloudsUI();
  },
  setCoverage: (v) => {
    volumetricClouds?.setCoverage(v);
    syncCloudsUI();
  },
  setQuality: (q) => volumetricClouds?.setQuality(q),
  setTemporalUpscale: (on) => volumetricClouds?.setTemporalUpscale(on),
  setDebugMode: (mode) => volumetricClouds?.setDebugMode(mode),
  resetHistory: () => volumetricClouds?.resetHistory(),
  getMetrics: () => volumetricClouds?.getMetrics() ?? null,
  get system() {
    return volumetricClouds;
  },
};
syncCloudsUI();

window.addEventListener('keydown', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
    if (e.code === 'Escape') {
      e.target.blur();
      setGalleryOpen(false);
    }
    return;
  }
  keys.add(e.code);
  unlockAudio();
  if (e.code === 'KeyM' && oceanAudio) {
    oceanAudio.toggleMute();
    updateAudioBadge();
  }
  if (e.code === 'Escape' && cyberCreek && cyberCreek.isFollowing()) {
    cyberCreek.stopFollow();
  }
  if (e.code === 'KeyG') {
    setGalleryOpen(!galleryOpen);
  }
  if (e.code === 'KeyP') {
    setPerfPanelOpen(!perfPanelOpen);
  }
  if (e.code === 'KeyF') {
    setDiveTorch(!diveTorchOn);
    syncPiscineBarUI();
  }
  if (e.code === 'KeyC') {
    setCinemaEnabled(!cinemaEnabled);
  }
  if (e.code === 'KeyT' && vessel) {
    vessel.setStormMode(vessel.state.stormTarget > 0.5 ? 0 : 1);
    if (vessel.state.stormTarget > 0.5 && vessel.state.piloting && vessel.state.throttle < 0.45) {
      vessel.state.throttle = 0.58;
    }
    syncBoatBarUI();
  }
  if (e.code === 'KeyV') {
    if (forestDriveCar?.state.driving) {
      forestDriveCar.setCameraMode(forestDriveCar.state.camMode + 1);
      syncDriveBarUI();
    } else if (vessel && vessel.state.piloting) {
      vessel.setCameraMode(vessel.state.camMode + 1);
      syncBoatBarUI();
    }
  }
  if (e.code === 'KeyL') {
    if (forestDriveCar?.state.driving) {
      forestDriveCar.toggleLights();
      syncDriveBarUI();
    } else if (vessel) {
      vessel.toggleLights();
      syncBoatBarUI();
    }
  }
  if (e.code === 'Space' && forestDriveCar?.state.driving) {
    forestDriveCar.state.autoCruise = !forestDriveCar.state.autoCruise;
    syncDriveBarUI();
  }
  if (e.code === 'KeyE' && !afterlightOpen && !villageOpen && ccdBlend < 0.35) {
    if (forestDriveCar?.state.driving) {
      exitForestDriveMode();
    } else if (vessel && vessel.state.piloting) {
      disembarkVessel({ moveCamera: true });
    } else if (vessel && vessel.getLadderDistance(camera.position) < 9.5) {
      boardVessel();
    } else if (alpineVillage && alpineVillage.getPortalDistance(camera.position) < 72.0) {
      openVillage();
    }
  }
  if (e.code === 'KeyB' && piscineDesOrmes) {
    piscineDesOrmes.setGIBounce(!piscineDesOrmes.getGIBounce());
    syncPiscineBarUI();
  }
  if (e.code === 'KeyH') {
    document.getElementById('ui-container').classList.toggle('hud-hidden');
  }
  if (e.code >= 'Digit1' && e.code <= 'Digit9') {
    const idx = Number(e.code.slice(5)) - 1;
    setViewpoint(idx, false);
  }
  if (e.code === 'Digit0') {
    setViewpoint(9, false);
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

// ============================================================================
// Preallocated Frame Scratch Objects (Zero Per-Frame GC Allocations!)
// ============================================================================
const _camFwd = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _camUp = new THREE.Vector3();
const _moveDir = new THREE.Vector3();
const _velocity = new THREE.Vector3();
const _shadowFocus = new THREE.Vector3();
const _clock = new THREE.Clock();
const _lastFloraWakePos = new THREE.Vector3(12.5, -18.5, 14.0);
let _floraWakeCursor = 0;
let _floraWakeCooldown = 0;
let _whaleFloraCooldown = 0;

function depositFloraWake(x, y, z, vx, vy, vz, radius = 3.2) {
  const idx = _floraWakeCursor;
  _floraWakeCursor = (_floraWakeCursor + 1) & 15;
  sharedUniforms.uFloraWakePos.value[idx].set(x, y, z, 0.0);
  sharedUniforms.uFloraWakeVel.value[idx].set(vx, vy, vz, radius);
}

function updateHudDepthAndZone() {
  const p = camera.position;
  if (depthValEl) {
    const relY = p.y - sharedUniforms.uCamWaveY.value;
    depthValEl.textContent = relY >= 0 ? `+${relY.toFixed(1)} m (Air)` : `${(-relY).toFixed(1)} m`;
  }
  if (zoneValEl) {
    let zName = 'Open Coral Reef';
    if (forestDriveCar && forestDriveCar.state.driving) {
      const st = forestDriveCar.state;
      const modeTag = st.autoCruise ? '自動巡航' : '手動駕駛';
      const pct = Math.round(st.progress * 100);
      zName = `🚗 環島 · ${st.segmentName} · ${st.kmh} km/h (${modeTag} ${pct}%)`;
    } else if (sharedUniforms.uCoastalTrail.value > 0.45) {
      const segTag = p.x > -86 ? '橘園石牆' : p.x > -126 ? '金色芒草坡' : '玄武岩海崖';
      zName = `🍊 火山海岸步道 · ${segTag}`;
    } else if (vessel && vessel.state.piloting) {
      const dBay = Math.round(vessel.state.distFromBay);
      if (vessel.state.inRiver) {
        if (vessel.state.stormLevel > 0.35) {
          zName = '⛈️ 暴風峽谷 · 森林河道探險船';
        } else if (vessel.state.z < -355) {
          zName = '🏞️ 森林河道 · 大瀑布迴轉深潭';
        } else if (vessel.state.z < -215) {
          zName = '🌉 森林河道 · 拱橋紅楓峽谷';
        } else {
          zName = '🌲 森林河道 · 木棧碼頭入海口';
        }
      } else if (vessel.state.stormLevel > 0.35) {
        zName = dBay > 160 ? `⛈️ 暴風海道 · 無邊外海 ${dBay}m` : '⛈️ 暴風海道 · 探險船';
      } else {
        zName = dBay > 160 ? `🚢 探險船 · 無邊外海 ${dBay}m` : '🚢 探險船 · 海面巡航';
      }
    } else if (forestRiverValley && forestRiverValley.isInsideTunnel?.()) {
      zName = '🚇 貫山照明隧道';
    } else if (p.z < -516.0 && p.y < sharedUniforms.uCamWaveY.value - 0.05 && sharedUniforms.uCamWaveY.value > 5.0) {
      zName = '🏔️ 高山冰川湖底 · 水下潛泳';
    } else if (Math.hypot(p.x - 100.0, p.z + 576.0) < 76.0 && p.y > 20.0) {
      zName = '⛪ 高山湖畔 · 聖奧姆古鎮';
    } else if (p.z < -520.0 && p.y > 20.0) {
      zName = '🏔️ 高山冰川源頭湖泊';
    } else if (Math.hypot(p.x - 62.0, p.z + 134.0) < 36.0 && p.y > -1.0) {
      zName = `Afterlight · 濱海廢棄泳池${piscineDesOrmes?.getTorch() ? ' 🔦' : ''}`;
    } else if (p.z < -115 && p.z > -500 && Math.abs(p.x - (okinawaCreek?.creekCenterX ? okinawaCreek.creekCenterX(p.z) : 0.0)) < 18.0 && p.y < 0) {
      const upDist = Math.max(0, Math.round(-118 - p.z));
      if (p.z < -455) zName = '賽博趴溪 · 瀑布深潭';
      else if (p.z < -315) zName = `賽博趴溪 · 上游急瀨 ${upDist}m`;
      else if (p.z < -170) zName = `賽博趴溪 · 中段水草 ${upDist}m`;
      else zName = '賽博趴溪 · 海島入溪口';
    } else if (isInsideRiverMouthBeach(p.x, p.z, 2.5) && p.y >= -1.2) {
      zName = '🏖️ 河口沙灘 · 碎浪濕沙';
    } else if (p.z < -115 && Math.abs(p.x) < 52 && p.y >= 0) zName = '海島白砂海岸';
    else if (p.z < -100 && Math.abs(p.x) < 62) zName = p.y >= 0 ? '海島白砂海岸' : '白砂淺灣';
    else if (p.y >= 0) zName = 'Ocean Surface';
    else if (Math.hypot(p.x - 61.5, p.z - 64.5) < 28) zName = 'Blue Hole 藍洞';
    else if (Math.hypot(p.x - 71.0, p.z + 25.0) < 24) zName = 'Fighter Wreck 戰機殘骸';
    else if (Math.hypot(p.x + 22.0, p.z - 20.0) < 16 && p.y > -32 && p.y < -12) zName = 'Giant Sea Fan Wall 大海扇';
    else if (Math.hypot(p.x + 5, p.z + 4) < 16) zName = 'Whale Fluke Bay';
    else if (Math.hypot(p.x - 59.5, p.z - 6.0) < 20) zName = 'Shipwreck Cove';
    else if (Math.hypot(p.x - 6, p.z - 84) < 28) zName = 'Purple Grotto';
    else if (Math.hypot(p.x + 60, p.z) < 22) zName = 'Sponge Canyon';
    else if (Math.hypot(p.x - 1, p.z + 14) < 14) zName = 'Cathedral Arch';
    else if (Math.abs(p.x) < 16 && Math.abs(p.z) < 24) zName = 'Coral Canyon';
    zoneValEl.textContent = diveTorchOn && p.y < 0.2 ? `${zName} 🔦` : zName;
  }
}

let frameCount = 0;

function updateCameraAndUniforms(dt, elapsed) {
  const pilotingBoat = !!(vessel && vessel.state.piloting);
  const drivingCar = !!(forestDriveCar && forestDriveCar.state.driving);
  if (drivingCar) {
    _velocity.set(0, 0, 0);
    const eul = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    yaw = eul.y;
    pitch = eul.x;
  } else if (pilotingBoat) {
    vessel.updateHelmCamera(camera, dt);
    _velocity.set(0, 0, 0);
    // Sync yaw/pitch from helm camera so disembarking preserves smooth look continuity
    const eul = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    yaw = eul.y;
    pitch = eul.x;
  } else if (flyBlend) {
    flyBlend.t = Math.min(1.0, flyBlend.t + dt * 1.45);
    const s = flyBlend.t * flyBlend.t * (3.0 - 2.0 * flyBlend.t);
    camera.position.lerpVectors(flyBlend.startPos, flyBlend.endPos, s);
    if (camera.position.y < -1.0) terrain.resolveCollision(camera.position, 1.55);
    if (cyberCreek && camera.position.z <= -116.5 && camera.position.z >= -497.0 && Math.abs(camera.position.x - (okinawaCreek?.creekCenterX ? okinawaCreek.creekCenterX(camera.position.z) : 0.0)) < 11.5 && camera.position.y < -0.15) {
      cyberCreek.resolveCreekCollision(camera.position);
    } else {
      const inTun = forestRiverValley ? forestRiverValley.resolveCollision(camera.position, 1.05, { allowTunnel: false }) : false;
      if (!inTun && okinawaCreek) okinawaCreek.resolveCollision(camera.position, 1.05);
    }
    if (piscineDesOrmes) piscineDesOrmes.resolveCollision(camera.position);
    if (alpineVillage) alpineVillage.resolveCollision(camera.position);
    yaw = flyBlend.startYaw + (flyBlend.endYaw - flyBlend.startYaw) * s;
    pitch = flyBlend.startPitch + (flyBlend.endPitch - flyBlend.startPitch) * s;
    _velocity.set(0, 0, 0);
    if (flyBlend.t >= 1.0) flyBlend = null;
  } else {
    // Arrow key look support alongside mouse look
    if (keys.has('ArrowLeft')) yaw += dt * 1.45;
    if (keys.has('ArrowRight')) yaw -= dt * 1.45;
    if (keys.has('ArrowUp')) pitch = Math.min(1.42, pitch + dt * 1.15);
    if (keys.has('ArrowDown')) pitch = Math.max(-1.42, pitch - dt * 1.15);

    // Solo-finger touch joystick: a finger held past a tiny deadzone from its landing point keeps turning
    if (touchId >= 0 && joyTouchId === null) {
      const rawDx = touchX - touchX0;
      const rawDy = touchY - touchY0;
      const dist = Math.hypot(rawDx, rawDy);
      const deadzone = 10.0;
      if (dist > deadzone) {
        const span = Math.max(44, Math.min(window.innerWidth, window.innerHeight) * 0.18);
        const norm = Math.min(1.0, (dist - deadzone) / span) / dist;
        const jx = rawDx * norm;
        const jy = rawDy * norm;
        yaw -= jx * 1.65 * dt;
        pitch = Math.max(-1.42, Math.min(1.42, pitch - jy * 1.15 * dt));
      }
    }

    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    camera.updateMatrixWorld();

    _camFwd.set(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
    _camRight.set(1, 0, 0).applyQuaternion(camera.quaternion).normalize();

    _moveDir.set(0, 0, 0);
    if (keys.has('KeyW')) _moveDir.add(_camFwd);
    if (keys.has('KeyS')) _moveDir.sub(_camFwd);
    if (keys.has('KeyD')) _moveDir.add(_camRight);
    if (keys.has('KeyA')) _moveDir.sub(_camRight);
    if (keys.has('Space') || keys.has('KeyE')) _moveDir.y += 1.0;
    if (keys.has('ShiftLeft') || keys.has('KeyQ')) _moveDir.y -= 1.0;

    const hasJoy = joyTouchId !== null && (Math.abs(joyX) > 0.04 || Math.abs(joyY) > 0.04);
    if (hasJoy) {
      _moveDir.addScaledVector(_camFwd, joyY);
      _moveDir.addScaledVector(_camRight, joyX);
    } else if (touchId >= 0) {
      // Solo scene touch (abyssal-garden feel): hold to swim forward along gaze
      _moveDir.add(_camFwd);
    }
    if (mobileUp) _moveDir.y += 1.0;
    if (mobileDown) _moveDir.y -= 1.0;

    if (_moveDir.lengthSq() > 1e-4) {
      _moveDir.normalize();
      if (cyberCreek && cyberCreek.isFollowing()) cyberCreek.stopFollow();
      if (coastalStrolling) {
        coastalStrolling = false;
        syncCoastalBarUI();
      }
    }
    if (coastalStrolling && okinawaCreek?.coastalTrailZ && okinawaCreek?.coastalTrailY) {
      coastalStrollX -= dt * 3.8;
      if (coastalStrollX < -168.0) coastalStrollX = -54.0;
      const cz = okinawaCreek.coastalTrailZ(coastalStrollX);
      const cy = okinawaCreek.coastalTrailY(coastalStrollX) + 1.70 + Math.sin(elapsed * 6.4) * 0.032;
      camera.position.set(coastalStrollX, cy, cz);
      const lx = coastalStrollX - 18.0;
      const lz = okinawaCreek.coastalTrailZ(lx) + THREE.MathUtils.smoothstep(-coastalStrollX, 90.0, 145.0) * 6.5;
      const ly = okinawaCreek.coastalTrailY(lx) + 1.25;
      const tYaw = Math.atan2(-(lx - coastalStrollX), -(lz - cz));
      const tPitch = Math.atan2(ly - cy, Math.hypot(lx - coastalStrollX, lz - cz));
      let dy = tYaw - yaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      yaw += dy * (1.0 - Math.exp(-dt * 3.5));
      pitch += (tPitch - pitch) * (1.0 - Math.exp(-dt * 3.5));
      _velocity.set(0, 0, 0);
    } else {
    // Touch: scale smoothly by joystick magnitude / 1-finger cruise, and sprint when boosting or 2 fingers
    const joyMag = hasJoy ? Math.min(1.0, Math.hypot(joyX, joyY)) : 0.85;
    if (hasJoy || touchId >= 0 || mobileUp || mobileDown) {
      _moveDir.multiplyScalar(mobileBoost || touchCount > 1 ? 2.2 : joyMag);
    }
    const baseUwSpeed = THREE.MathUtils.lerp(11.5, 5.8, ccdBlend);
    const swimSpeed = camera.position.y > sharedUniforms.uCamWaveY.value ? 15.0 : baseUwSpeed;
    const damp = 1.0 - Math.exp(-6.5 * dt);
    _velocity.lerp(_moveDir.multiplyScalar(swimSpeed), damp);
    camera.position.addScaledVector(_velocity, dt);
    terrain.resolveCollision(camera.position, 1.45);
    if (cyberCreek && camera.position.z <= -116.5 && camera.position.z >= -497.0 && Math.abs(camera.position.x - (okinawaCreek?.creekCenterX ? okinawaCreek.creekCenterX(camera.position.z) : 0.0)) < 11.5 && camera.position.y < -0.15) {
      cyberCreek.resolveCreekCollision(camera.position);
    } else {
      const inTun = forestRiverValley ? forestRiverValley.resolveCollision(camera.position, 1.15, { allowTunnel: true }) : false;
      if (!inTun && okinawaCreek) okinawaCreek.resolveCollision(camera.position, 1.15);
    }
    if (piscineDesOrmes) piscineDesOrmes.resolveCollision(camera.position);
    if (alpineVillage) alpineVillage.resolveCollision(camera.position);
    }
  }

  if (!pilotingBoat && !drivingCar) {
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }
  camera.updateMatrixWorld();

  // Smoothly blend Forest Drive sunset & Volcanic Coastal Trail golden sunset based on player location (including full 360° car circuit!)
  const baseWaveHPre = sharedUniforms.uWaveHeight.value;
  const oceanCamYPre = baseWaveHPre + (vessel && typeof vessel.getWaveHeight === 'function' ? vessel.getWaveHeight(camera.position.x, camera.position.z) : 0.0);
  const localWaterPre = okinawaCreek?.getLocalWaterSurfaceY
    ? okinawaCreek.getLocalWaterSurfaceY(camera.position.x, camera.position.z, oceanCamYPre)
    : oceanCamYPre;
  sharedUniforms.uCamWaveY.value = localWaterPre;
  const aboveWaterMask = THREE.MathUtils.smoothstep(camera.position.y - localWaterPre, -0.35, 0.55);
  const inCoastTrailX = THREE.MathUtils.smoothstep(-camera.position.x, 38.0, 52.0) * (1.0 - THREE.MathUtils.smoothstep(-camera.position.x, 182.0, 206.0));
  const inCoastTrailZ = THREE.MathUtils.smoothstep(-camera.position.z, 92.0, 104.0) * (1.0 - THREE.MathUtils.smoothstep(-camera.position.z, 138.0, 152.0));
  const inCoastTrailY = THREE.MathUtils.smoothstep(camera.position.y, 4.5, 9.0);
  const targetCT = drivingCar
    ? (forestDriveCar.state.coastalFactor * (1.0 - forestDriveCar.state.tunnelFactor))
    : (!pilotingBoat && !afterlightOpen)
      ? (inCoastTrailX * inCoastTrailZ * inCoastTrailY)
      : 0.0;

  const inValleyZ = THREE.MathUtils.smoothstep(-camera.position.z, 136.0, 174.0);
  const targetFD = (drivingCar ? forestDriveCar.state.forestFactor : inValleyZ * aboveWaterMask * (1.0 - targetCT)) * (afterlightOpen ? 0.0 : 1.0);
  sharedUniforms.uForestDrive.value = THREE.MathUtils.lerp(
    sharedUniforms.uForestDrive.value,
    targetFD,
    1.0 - Math.exp(-dt * (drivingCar ? 3.8 : 4.5))
  );
  sharedUniforms.uCoastalTrail.value = THREE.MathUtils.lerp(
    sharedUniforms.uCoastalTrail.value,
    targetCT,
    1.0 - Math.exp(-dt * (drivingCar ? 3.8 : 5.0))
  );
  // Sync free-cam underground tunnel darkening & flare gating when flying inside the 372m bore!
  if (!drivingCar && forestRiverValley?.getTunnelFactor) {
    const targetTun = forestRiverValley.getTunnelFactor(camera.position);
    sharedUniforms.uTunnelDark.value = THREE.MathUtils.lerp(
      sharedUniforms.uTunnelDark.value,
      targetTun,
      1.0 - Math.exp(-dt * 6.0)
    );
  }

  _camFwd.set(0, 0, -1).applyQuaternion(camera.quaternion).normalize();
  _camRight.set(1, 0, 0).applyQuaternion(camera.quaternion).normalize();
  _camUp.set(0, 1, 0).applyQuaternion(camera.quaternion).normalize();

  // Gate solar lens flares strictly OFF inside the solid 420m underground mountain tunnel!
  const skyVisMask = 1.0 - THREE.MathUtils.smoothstep(sharedUniforms.uTunnelDark.value, 0.06, 0.45);
  const fdAspect = renderW > 1 && renderH > 1 ? renderW / renderH : camera.aspect || 16 / 9;
  const fdTanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov) * 0.5);
  const fdDepth = _FD_SUN_DIR.dot(_camFwd);
  if (sharedUniforms.uForestDrive.value > 0.005 && skyVisMask > 0.005 && fdDepth > 0.015) {
    const sourceX = 0.5 + (_FD_SUN_DIR.dot(_camRight) / (fdDepth * fdTanHalfFov * fdAspect)) * 0.5;
    const sourceY = 0.5 + (_FD_SUN_DIR.dot(_camUp) / (fdDepth * fdTanHalfFov)) * 0.5;
    if (Number.isFinite(sourceX) && Number.isFinite(sourceY)) {
      const fieldCos = THREE.MathUtils.clamp(fdDepth, 0.0, 1.0);
      postMat.uniforms.uForestFieldCos.value = fieldCos;
      postMat.uniforms.uForestFieldSin.value = Math.sqrt(Math.max(0.0, 1.0 - fieldCos * fieldCos));

      const fieldX = (sourceX - 0.5) * fdAspect;
      const fieldY = sourceY - 0.5;
      const fieldLen = Math.hypot(fieldX, fieldY);
      if (fieldLen > 1e-7) {
        postMat.uniforms.uForestFieldDir.value.set(fieldX / fieldLen, fieldY / fieldLen);
      }

      postMat.uniforms.uForestSunUV.value.set(
        THREE.MathUtils.clamp(sourceX, -2.0, 3.0),
        THREE.MathUtils.clamp(sourceY, -2.0, 3.0)
      );
      const outside = Math.max(0.0, -sourceX, sourceX - 1.0, -sourceY, sourceY - 1.0);
      const edgeFade = THREE.MathUtils.clamp(1.0 - outside / 0.36, 0.0, 1.0);
      const facingFade = THREE.MathUtils.smoothstep(fdDepth, 0.015, 0.12);
      postMat.uniforms.uForestSunVis.value = edgeFade * facingFade * skyVisMask;
    } else {
      postMat.uniforms.uForestSunVis.value = 0.0;
      postMat.uniforms.uForestFieldCos.value = 1.0;
      postMat.uniforms.uForestFieldSin.value = 0.0;
    }
  } else {
    postMat.uniforms.uForestSunVis.value = 0.0;
    postMat.uniforms.uForestFieldCos.value = 1.0;
    postMat.uniforms.uForestFieldSin.value = 0.0;
  }
  if (sharedUniforms.uCoastalTrail.value > 0.005 && skyVisMask > 0.005) {
    _fdSunWorld.copy(camera.position).addScaledVector(_CT_SUN_DIR, 600.0);
    _fdSunProj.copy(_fdSunWorld).project(camera);
    const frontFace = _fdSunProj.z < 1.0 && _fdSunProj.z > -1.0;
    const sx = _fdSunProj.x * 0.5 + 0.5;
    const sy = _fdSunProj.y * 0.5 + 0.5;
    postMat.uniforms.uCoastalSunUV.value.set(sx, sy);
    const edgeVis =
      (1.0 - THREE.MathUtils.smoothstep(Math.abs(sx - 0.5), 0.52, 0.84)) *
      (1.0 - THREE.MathUtils.smoothstep(Math.abs(sy - 0.5), 0.48, 0.78));
    postMat.uniforms.uCoastalSunVis.value = frontFace ? edgeVis * skyVisMask : 0.0;
  } else {
    postMat.uniforms.uCoastalSunVis.value = 0.0;
  }

  // Compute exact synchronized sea-surface / elevated Alpine Lake surface Y directly at camera XZ!
  const baseWaveH = sharedUniforms.uWaveHeight.value;
  const oceanCamY = baseWaveH + (vessel && typeof vessel.getWaveHeight === 'function' ? vessel.getWaveHeight(camera.position.x, camera.position.z) : 0.0);
  sharedUniforms.uCamWaveY.value = okinawaCreek?.getLocalWaterSurfaceY
    ? okinawaCreek.getLocalWaterSurfaceY(camera.position.x, camera.position.z, oceanCamY)
    : oceanCamY;

  // Note: Storm Passage unified skyMesh & 1.5km polar clipmap oceanMesh track cameraPosition directly in GPU vertex shaders!

  // Update shared uniform live values
  sharedUniforms.uTime.value = elapsed;
  sharedUniforms.uCamPos.value.copy(camera.position);
  sharedUniforms.uCamRight.value.copy(_camRight);
  sharedUniforms.uCamUp.value.copy(_camUp);
  sharedUniforms.uCamFwd.value.copy(_camFwd);
  sharedUniforms.uInvProjMatrix.value.copy(camera.projectionMatrixInverse);
  sharedUniforms.uViewMatrix.value.copy(camera.matrixWorldInverse);
  sharedUniforms.uProjMatrix.value.copy(camera.projectionMatrix);
  sharedUniforms.uCameraWorldMatrix.value.copy(camera.matrixWorld);
  sharedUniforms.uRippleCenter.value.copy(waterHeightfield.center);
  sharedUniforms.uRippleTex.value = waterHeightfield.texture;
  sharedUniforms.uCausticTex.value = differentialCaustics.texture;
  sharedUniforms.uSandBedTex.value = deformableSand.texture;
  sharedUniforms.uSandLightTex.value = deformableSand.lightTexture;
  sharedUniforms.uSandCenter.value.copy(deformableSand.center);
  sharedUniforms.uSandPointer.value.copy(deformableSand.pointerRing);

  // Step 3D aquatic flora physics (16-node underdamped wake ring buffer + megafauna bodies)
  const wakePosArr = sharedUniforms.uFloraWakePos.value;
  for (let wi = 0; wi < 16; wi++) {
    if (wakePosArr[wi].w < 10.0) wakePosArr[wi].w += dt;
  }
  sharedUniforms.uSwimmerVel.value.copy(_velocity);
  sharedUniforms.uSharkWake.value.set(
    sharkRig.controller.pos.x,
    sharkRig.controller.pos.y,
    sharkRig.controller.pos.z,
    3.2
  );
  sharedUniforms.uWhaleBody0.value.set(
    whalePod.controller.mPos.x,
    whalePod.controller.mPos.y,
    whalePod.controller.mPos.z,
    6.2
  );
  sharedUniforms.uWhaleBody1.value.set(
    whalePod.controller.cPos.x,
    whalePod.controller.cPos.y,
    whalePod.controller.cPos.z,
    4.0
  );

  _floraWakeCooldown -= dt;
  const swimSpd = _velocity.length();
  const movedDist = _lastFloraWakePos.distanceTo(camera.position);
  if (camera.position.y < sharedUniforms.uWaveHeight.value + 0.5 && swimSpd > 0.35 && (movedDist > 1.15 || _floraWakeCooldown <= 0)) {
    const wakeRad = 2.8 + Math.min(2.6, swimSpd * 0.24);
    depositFloraWake(
      camera.position.x + _camFwd.x * 0.35,
      camera.position.y + _camFwd.y * 0.35,
      camera.position.z + _camFwd.z * 0.35,
      _velocity.x * 0.62,
      _velocity.y * 0.48,
      _velocity.z * 0.62,
      wakeRad
    );
    _lastFloraWakePos.copy(camera.position);
    _floraWakeCooldown = 0.14;
  }

  _whaleFloraCooldown -= dt;
  if (_whaleFloraCooldown <= 0) {
    depositFloraWake(
      whalePod.controller.mFlukePos.x,
      whalePod.controller.mFlukePos.y,
      whalePod.controller.mFlukePos.z,
      -whalePod.controller.fwd.x * 3.8,
      0.35,
      -whalePod.controller.fwd.z * 3.8,
      6.0
    );
    _whaleFloraCooldown = 0.28;
  }

  // Sync directional orthographic sun shadow frustum around camera focus
  const texelSize = 136.0 / SHADOW_RES;
  _shadowFocus.set(
    Math.round(camera.position.x / texelSize) * texelSize,
    -24.0,
    Math.round(camera.position.z / texelSize) * texelSize
  );
  shadowCam.position.copy(_shadowFocus).addScaledVector(SUN_DIR, 95.0);
  shadowCam.lookAt(_shadowFocus);
  shadowCam.updateMatrixWorld();
  sharedUniforms.uShadowMatrix.value.multiplyMatrices(
    shadowCam.projectionMatrix,
    shadowCam.matrixWorldInverse
  );

  // Step spatial & 3-zone crossfading ocean audio system (ducks gently as StormAudio takes over in storm!)
  oceanAudio.update(camera.position, _camRight, sharedUniforms.uCamWaveY.value, whalePod, vessel);

  if (frameCount % 8 === 0) {
    if (vessel) syncBoatBarUI();
    syncDriveBarUI();
    syncCoastalBarUI();
    updateHudDepthAndZone();
    updateAudioBadge();
  }
}

const piscineBarEl = document.getElementById('piscine-bar');
const piscineGiBtn = document.getElementById('piscine-gi-btn');
const piscineShaftsBtn = document.getElementById('piscine-shafts-btn');
const piscineReflBtn = document.getElementById('piscine-refl-btn');
const piscineTorchBtn = document.getElementById('piscine-torch-btn');

function syncPiscineBarUI() {
  // Original full-screen Afterlight engine provides its own complete Camera & Lighting panel,
  // so keep the legacy mini-bar hidden outside the building.
  if (piscineBarEl) {
    piscineBarEl.classList.remove('visible');
    piscineBarEl.setAttribute('aria-hidden', 'true');
  }
}

piscineGiBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!piscineDesOrmes) return;
  piscineDesOrmes.setGIBounce(!piscineDesOrmes.getGIBounce());
  syncPiscineBarUI();
});
piscineShaftsBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!piscineDesOrmes) return;
  piscineDesOrmes.setShafts(!piscineDesOrmes.getShafts());
  syncPiscineBarUI();
});
piscineReflBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!piscineDesOrmes) return;
  piscineDesOrmes.setReflections(!piscineDesOrmes.getReflections());
  syncPiscineBarUI();
});
piscineTorchBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!piscineDesOrmes) return;
  piscineDesOrmes.setTorch(!piscineDesOrmes.getTorch());
  syncPiscineBarUI();
});

function renderPass(material, target) {
  passQuad.material = material;
  renderer.setRenderTarget(target);
  renderer.clear(true, true, false);
  renderer.render(passScene, passCamera);
}

// ============================================================================
// Main Frame Loop (CyberCreekDive-Parity FPS Limiter + Dynamic Auto-Scale)
// ============================================================================
let lastPacedNow = 0;
let fpsWindowFrames = 0;
let fpsWindowStart = performance.now();
let lastCausticStepTime = -1;
let lastPhotoStepTime = -1;
let lastShadowFrame = -10;

function adaptOceanQuality(fps) {
  if (document.hidden || perfState.quality !== 'auto' || perfState.manualScale > 0) return;
  const targetGoal = perfState.targetFps > 0 ? Math.min(perfState.targetFps, 60) : 60;
  const lowThresh = targetGoal * 0.83;
  const highThresh = targetGoal * 0.95;
  const is30Locked = (v) => v > 28.0 && v < 31.6;
  const minScale = 0.52;

  if (autoOceanCooldown > 0) {
    autoOceanCooldown--;
    return;
  }
  if (
    perfState.targetFps === 0 &&
    autoOcean30Snap &&
    !autoOcean30Snap.keep &&
    autoOceanScale <= minScale + 0.01 &&
    is30Locked(autoOcean30Snap.fps) &&
    is30Locked(fps)
  ) {
    // 30fps display lock detected (exact CyberCreekDive Ce() heuristic) — restore crisp resolution!
    autoOceanScale = autoOcean30Snap.scale;
    autoOceanCap = 1.35;
    autoOceanCooldown = 2;
    autoOcean30Snap.keep = true;
    handleResize();
    return;
  }
  if (fps < lowThresh && autoOceanScale > minScale + 0.01 && !(autoOcean30Snap?.keep && is30Locked(fps))) {
    if (!autoOcean30Snap || !is30Locked(fps)) autoOcean30Snap = { fps, scale: autoOceanScale };
    autoOceanCap = autoOceanScale * 0.96;
    autoOceanScale = Math.max(minScale, autoOceanScale * THREE.MathUtils.clamp(Math.sqrt(fps / targetGoal) * 0.96, 0.72, 0.92));
    autoOceanGoodTicks = 0;
    autoOceanCooldown = 2;
    handleResize();
  } else if (fps >= highThresh && ++autoOceanGoodTicks >= 5) {
    const ceiling = Math.min(autoOceanCap, 1.0);
    if (autoOceanScale < ceiling - 0.015) {
      autoOceanScale = Math.min(ceiling, autoOceanScale * 1.08);
      autoOceanCooldown = 2;
      handleResize();
    }
    autoOceanGoodTicks = 0;
  }
}

function updatePerfTelemetry(now) {
  fpsWindowFrames++;
  const span = now - fpsWindowStart;
  if (span < 500) return;
  const fps = (fpsWindowFrames * 1000) / span;
  measuredFps = measuredFps * 0.35 + fps * 0.65;
  measuredFrameMs = 1000 / Math.max(measuredFps, 1);
  fpsWindowFrames = 0;
  fpsWindowStart = now;

  // Feed CyberCreekDive's native FPS governor (or Ocean's mirror governor) every 0.5s
  const feedFps = perfState.targetFps > 0 && perfState.targetFps < 55
    ? Math.max(fps, 60 * (fps / perfState.targetFps))
    : fps;
  if (ccdBlend > 0.5 && cyberCreek) {
    if (perfState.manualScale === 0) cyberCreek.adaptFps(feedFps);
  } else {
    adaptOceanQuality(fps);
  }

  const qMeta = QUALITY_META[perfState.quality] || QUALITY_META.auto;
  if (perfHudValEl) {
    const capStr = perfState.targetFps > 0 ? `/${perfState.targetFps}` : '';
    perfHudValEl.textContent = `⚙️ ${qMeta.label} · ${Math.round(measuredFps)} FPS${capStr}`;
  }
  if (perfStatFpsEl) perfStatFpsEl.textContent = `${measuredFps.toFixed(1)} FPS`;
  if (perfStatMsEl) perfStatMsEl.textContent = `${measuredFrameMs.toFixed(1)} ms`;
  if (perfStatEngEl) perfStatEngEl.textContent = ccdBlend > 0.5 ? 'CyberCreekDive' : 'Ocean + Island';
  if (perfStatResEl) {
    if (ccdBlend > 0.5 && cyberCreek) {
      const st = cyberCreek.getStats();
      if (st.res) perfStatResEl.textContent = `${st.res[0]} × ${st.res[1]}`;
    } else {
      perfStatResEl.textContent = `${renderW} × ${renderH}`;
    }
  }
  if (perfStatGpuEl && (!cachedGpuName || perfStatGpuEl.textContent === '檢測中...')) {
    const g = (cyberCreek?.getGpu && cyberCreek.getGpu()) || getOceanGpuName();
    cachedGpuName = g;
    perfStatGpuEl.textContent = g.replace(/^ANGLE \((?:Apple|Google|Metal|[^,]+),\s*/i, '').replace(/\)$/, '');
  }
  if (perfScaleValEl && perfState.manualScale === 0) {
    perfScaleValEl.textContent = `跟隨畫質 (${Math.round(currentRenderScale * 100)}%)`;
  }
}

function animate(now = performance.now()) {
  requestAnimationFrame(animate);

  // Pause outer Ocean/Island Three.js rendering completely while exploring full-screen Afterlight
  // or full-screen A Village Forgotten so they receive 100% of the GPU with zero double-rendering overhead!
  if (afterlightOpen || villageOpen) {
    _clock.getDelta();
    return;
  }

  // Target FPS Frame Pacer (0 = uncapped native display refresh)
  if (perfState.targetFps > 0) {
    const minInterval = 1000 / perfState.targetFps;
    if (now - lastPacedNow < minInterval - 1.2) return;
    lastPacedNow = now;
  } else {
    lastPacedNow = now;
  }

  updatePerfTelemetry(now);

  const rawDt = _clock.getDelta();
  const dt = Math.min(rawDt, 0.08);
  const elapsed = _clock.elapsedTime;
  frameCount++;

  // 1. Lossless zone-aware simulation updates (skip invisible off-screen / out-of-range GPU simulations!)
  const preWaterY = sharedUniforms.uCamWaveY.value;
  const distBayPre = Math.hypot(camera.position.x, camera.position.z);
  const isUnderwaterPre = camera.position.y < preWaterY + 0.5;
  const nearReefPre = distBayPre < 155.0 && camera.position.z > -135.0;

  if (nearReefPre && (isUnderwaterPre || camera.position.y < 14.0)) {
    waterCaustics.update(elapsed);
  }
  sharkRig.controller.update(dt, camera.position);
  whalePod.controller.update(dt, camera.position);
  if (humpbackWhale) humpbackWhale.update(dt, elapsed, camera.position, waterHeightfield, vessel, whalePod);
  if (okinawaCreek) okinawaCreek.update(elapsed);
  if (riverMouthBeach) {
    const beachActive = perfState.beach !== false && !(camera.position.y < preWaterY - 2.2 && camera.position.z > -65.0);
    riverMouthBeach.opaqueGroup.visible = beachActive;
    riverMouthBeach.waterGroup.visible = beachActive;
    if (beachActive) riverMouthBeach.update(dt, camera);
  }
  if (piscineDesOrmes) {
    piscineDesOrmes.update(elapsed, camera);
    if (frameCount % 6 === 0) syncPiscineBarUI();
    // Seamless coastal walk/swim-in trigger: stepping inside the coastal bathhouse doorway
    // transitions straight into the full original Afterlight · Piscine des Ormes engine!
    if (
      !afterlightOpen &&
      !villageOpen &&
      !flyBlend &&
      now > afterlightExitCooldownUntil &&
      piscineDesOrmes.isInsideEntryPortal?.(camera.position)
    ) {
      openAfterlight();
      return;
    }
  }
  if (alpineVillage) {
    alpineVillage.update(elapsed, camera.position);
    if (frameCount % 10 === 0 && camera.position.z < -490.0) syncBoatBarUI();
  }
  if (aquariumManager && (camera.position.z > -170.0 || frameCount % 12 === 0)) {
    aquariumManager.update(dt, camera.position);
  }
  if (marineSnow && camera.position.y < preWaterY + 1.0) marineSnow.update();
  if (vessel) {
    _helmControls.fwd = keys.has('KeyW') || keys.has('ArrowUp') || (joyTouchId !== null && joyY > 0.15);
    _helmControls.back = keys.has('KeyS') || keys.has('ArrowDown') || (joyTouchId !== null && joyY < -0.15);
    _helmControls.left = keys.has('KeyA') || keys.has('ArrowLeft') || (joyTouchId !== null && joyX < -0.15);
    _helmControls.right = keys.has('KeyD') || keys.has('ArrowRight') || (joyTouchId !== null && joyX > 0.15);
    vessel.update(dt, elapsed, _helmControls, camera, waterHeightfield, { ccdBlend, afterlightOpen });
    if (forestDriveCar) {
      forestDriveCar.update(dt, elapsed, _helmControls, camera);
    }
  }

  // Only step 256x256 interactive surface heightfield & 512x512 14-step raymarched deformable sand when in range!
  if (distBayPre < 165.0 && camera.position.y > -24.0 && camera.position.y < 35.0) {
    waterHeightfield.update(dt, camera.position, whalePod);
  }
  if (distBayPre < 155.0 && camera.position.y < preWaterY + 1.5) {
    deformableSand.update(dt, elapsed, camera.position, terrain, sharkRig, whalePod);
  }

  // Couple 3-band underwater oceanSystem FFT + differentialCaustics cleanly:
  // full rate underwater, 15Hz above water near shallow reef, paused inland / high air / deep storm!
  const needUnderwaterCaustics =
    perfState.caustics !== false &&
    sharedUniforms.uStorm.value < 0.88 &&
    camera.position.z > -135.0 &&
    (isUnderwaterPre || (distBayPre < 135.0 && camera.position.y < 14.0));
  if (needUnderwaterCaustics) {
    const causticInterval = !isUnderwaterPre
      ? 1 / 15
      : perfState.quality === 'tv'
        ? 1 / 15
        : perfState.quality === 'low'
          ? 1 / 30
          : 0;
    if (causticInterval === 0 || elapsed - lastCausticStepTime >= causticInterval) {
      oceanSystem.update(elapsed, dt);
      differentialCaustics.update(oceanSystem, SUN_DIR);
      lastCausticStepTime = elapsed;
    }
  }

  // Photoreal Clearwater FFT + 3-IOR Chromatic Caustics:
  // skip 3-channel caustic mesh pass completely when underwater, inland Forest Drive, Coastal Trail or high altitude!
  if (photorealClearwater && sharedUniforms.uStorm.value < 0.995) {
    const needSurfaceCaustics =
      perfState.caustics !== false &&
      camera.position.y >= preWaterY - 0.35 &&
      camera.position.y < 26.0 &&
      sharedUniforms.uForestDrive.value < 0.82 &&
      sharedUniforms.uCoastalTrail.value < 0.82;
    const photoInterval =
      camera.position.y > 26.0 || camera.position.z < -170.0
        ? 1 / 15
        : perfState.quality === 'tv'
          ? 1 / 15
          : perfState.quality === 'low'
            ? 1 / 30
            : 0;
    if (photoInterval === 0 || elapsed - lastPhotoStepTime >= photoInterval) {
      _clearwaterSun.copy(AIR_SUN_DIR)
        .lerp(_FD_SUN_DIR, sharedUniforms.uForestDrive.value)
        .lerp(_CT_SUN_DIR, sharedUniforms.uCoastalTrail.value)
        .normalize();
      photorealClearwater.update(elapsed, _clearwaterSun, { needCaustics: needSurfaceCaustics });
      sharedUniforms.uPhotoCausShift.value.copy(photorealClearwater.causShift);
      lastPhotoStepTime = elapsed;
    }
  }

  updateCameraAndUniforms(dt, elapsed);

  // Zero-loss world-zone visibility culling for distant/occluded sub-worlds (all have frustumCulled=false meshes)
  const localWaterY = sharedUniforms.uCamWaveY.value;
  const isDeepUw = camera.position.y < localWaterY - 2.2;
  const isDeepInland = camera.position.z < -175.0 && camera.position.y > -2.0;
  if (alpineVillage) {
    // Alpine village at z=-560 is completely behind the 90m waterfall mountain ridge from ocean & coast views!
    alpineVillage.group.visible = !isDeepUw && !(camera.position.z > -260.0 && camera.position.y < 38.0);
  }
  if (forestRiverValley) forestRiverValley.group.visible = !isDeepUw;
  if (coastalTrail) coastalTrail.group.visible = !isDeepUw;
  if (piscineCourtyard) piscineCourtyard.group.visible = !isDeepUw;
  if (ecology) ecology.group.visible = !isDeepInland;
  if (marineLife) marineLife.group.visible = !isDeepInland;
  if (seabedDetritus) seabedDetritus.group.visible = !isDeepInland && camera.position.y <= localWaterY + 0.25 && camera.position.z >= -130.0;
  if (marineSnow) marineSnow.points.visible = !isDeepInland && camera.position.y <= localWaterY + 0.8;

  updateAllAshForestLOD(camera.position);
  updateAllGpuGrassFields(renderer, elapsed, camera);

  // Step CyberCreekDive seamless ocean <-> 380m lengthened creek blend factor (1:1 synced along the full meandering creek!)
  // Strictly gated off while piloting the surface Expedition Trawler or driving the Forest Highway car!
  if (cyberCreek) {
    const pilotingBoat = Boolean(vessel && vessel.state.piloting);
    const drivingCar = Boolean(forestDriveCar && forestDriveCar.state.driving);
    const zEnter =
      THREE.MathUtils.smoothstep(-camera.position.z, 114.5, 122.5) *
      (1.0 - THREE.MathUtils.smoothstep(-camera.position.z, 496.5, 504.0));
    const wb = okinawaCreek?.riverWaterBounds
      ? okinawaCreek.riverWaterBounds(camera.position.z)
      : { minX: -12.0, maxX: 12.0 };
    const outsideBank = Math.max(0.0, wb.minX - camera.position.x, camera.position.x - wb.maxX);
    const xChannel = 1.0 - THREE.MathUtils.smoothstep(outsideBank, 0.0, 7.0);
    const uwMask = 1.0 - THREE.MathUtils.smoothstep(camera.position.y, -0.28, -0.05);
    ccdBlend = (pilotingBoat || drivingCar) ? 0.0 : (cyberCreek.isFollowing() ? 1.0 : zEnter * xChannel * uwMask);
    if (ccdCanvasEl) {
      ccdCanvasEl.style.opacity = ccdBlend > 0.002 ? ccdBlend.toFixed(4) : '0';
    }
    const showBar = ccdBlend > 0.35;
    if (ccdBarEl) {
      ccdBarEl.classList.toggle('visible', showBar);
      ccdBarEl.setAttribute('aria-hidden', showBar ? 'false' : 'true');
    }
    if (!showBar && ccdEcoOpen) {
      ccdEcoOpen = false;
      ccdEcoDrawerEl?.classList.remove('open');
      ccdEcoDrawerEl?.setAttribute('aria-hidden', 'true');
      ccdEcoBtnEl?.classList.remove('active');
    }
    if (ccdBlend > 0.002) {
      const ccdOut = cyberCreek.renderExternal({
        worldPos: camera.position,
        threeYaw: yaw,
        threePitch: pitch,
        fovDeg: camera.fov,
        dt,
      });
      if (ccdOut.isFollowing) {
        camera.position.set(ccdOut.worldPos[0], ccdOut.worldPos[1], ccdOut.worldPos[2]);
        yaw = ccdOut.threeYaw;
        pitch = ccdOut.threePitch;
      }
    }
    if (oceanAudio) {
      oceanAudio.setExternalDuck(1.0 - ccdBlend * 0.96);
      cyberCreek.updateAudio({
        weight: ccdBlend,
        muted: oceanAudio.muted,
        worldPos: camera.position,
        threeYaw: yaw,
      });
    }
  } else {
    ccdBlend = 0.0;
  }

  // Skip heavy Ocean Three.js render passes while 100% immersed inside CyberCreekDive (full GPU speed!)
  if (ccdBlend >= 0.998) return;

  // 2. Render Shadow Depth Map (2048x2048) ONLY when enabled & near reef + Storm Passage Pre-Passes + Piscine Pre-Passes
  sharedUniforms.uVolCloudsActive.value = volumetricClouds?.isActive ? 1.0 : 0.0;
  sharedUniforms.uSkyUseCloudEnv.value = 0.0;
  const distBayNow = Math.hypot(camera.position.x, camera.position.z);
  const shadowStride = (camera.position.y > localWaterY + 0.35 || perfState.quality === 'low' || perfState.quality === 'tv') ? 2 : 1;
  const needReefShadow =
    perfState.shadows !== false &&
    distBayNow < 195.0 &&
    camera.position.z > -155.0 &&
    (frameCount - lastShadowFrame >= shadowStride);
  if (needReefShadow) {
    renderer.setRenderTarget(shadowTarget);
    renderer.clear(true, true, false);
    renderer.render(shadowScene, shadowCam);
    lastShadowFrame = frameCount;
  }
  if (vessel) {
    vessel.renderPrePasses(camera);
  }
  if (piscineDesOrmes) {
    sharedUniforms.uSkyUseCloudEnv.value = 1.0;
    if (vessel) vessel.world.uSkyUseCloudEnv.value = 1.0;
    piscineDesOrmes.renderPrePasses(renderer, scene, camera, backdropMesh);
    sharedUniforms.uSkyUseCloudEnv.value = 0.0;
    if (vessel) vessel.world.uSkyUseCloudEnv.value = 0.0;
  }
  if (forestDriveCar && forestDriveCar.state.driving) {
    sharedUniforms.uSkyUseCloudEnv.value = 1.0;
    if (vessel) vessel.world.uSkyUseCloudEnv.value = 1.0;
    forestDriveCar.renderMirrorPass(renderer, scene, oceanScene);
    sharedUniforms.uSkyUseCloudEnv.value = 0.0;
    if (vessel) vessel.world.uSkyUseCloudEnv.value = 0.0;
  }

  // 3. Render Opaque Underwater/Above-Water Scene into Refraction Target (for Snell & Water Refraction)
  renderer.setRenderTarget(refractTarget);
  renderer.clear(true, true, false);
  renderer.render(scene, camera);

  // 4. Copy Refraction Target (Color + Depth) into Main Scene Target
  refractCopyMat.uniforms.uSrcColor.value = refractTarget.texture;
  refractCopyMat.uniforms.uSrcDepth.value = refractTarget.depthTexture;
  renderPass(refractCopyMat, sceneTarget);

  // 4b. Weather-Volume 3D Volumetric Clouds (4-layer weather + 128^3 shape + 32^3 detail + BSM shadows + 4x4 Bayer temporal upscale)
  if (volumetricClouds && volumetricClouds.isActive) {
    _cloudWeatherState.storm = sharedUniforms.uStorm.value;
    _cloudWeatherState.forestDrive = sharedUniforms.uForestDrive.value;
    _cloudWeatherState.coastalTrail = sharedUniforms.uCoastalTrail.value;
    _cloudWeatherState.lightning = sharedUniforms.uLightning.value;
    if (vessel?.world?.uBolt?.value && vessel.world.uBolt.value.lengthSq() > 1e-4) {
      _cloudWeatherState.boltDir.copy(vessel.world.uBolt.value).normalize();
    }
    const underwaterCam = camera.position.y < sharedUniforms.uCamWaveY.value - 0.14;
    const insideTunnel = sharedUniforms.uTunnelDark.value > 0.92;
    const piscineW = piscineDesOrmes ? piscineDesOrmes.getInteriorWeight() : 0.0;
    const skipCloudScreen = underwaterCam || insideTunnel || piscineW > 0.92;

    const cloudRendered = volumetricClouds.render(
      camera,
      refractTarget.depthTexture,
      dt,
      _cloudWeatherState,
      { skipScreenPass: skipCloudScreen }
    );
    if (cloudRendered) {
      const cloudOpacity =
        (1.0 - THREE.MathUtils.smoothstep(sharedUniforms.uTunnelDark.value, 0.55, 0.92)) *
        (1.0 - THREE.MathUtils.smoothstep(piscineW, 0.55, 0.92));
      volumetricClouds.compositeOnto(sceneTarget, camera, refractTarget.depthTexture, cloudOpacity);
    }
  }

  // 4c. Render Spectral Ocean Surface + Spray + Rain + Lightning cleanly on top of sky + clouds
  renderer.setRenderTarget(sceneTarget);
  renderer.render(oceanScene, camera);

  // 4. Half-Res Volumetric God Rays (strictly underwater!) + Cinema Pipeline + Bloom
  let piscineAtmoActive = 0.0;
  let oceanCinemaActive = 0.0;
  const effSurfNow = Math.max(sharedUniforms.uWaveHeight.value, sharedUniforms.uCamWaveY.value);
  const needUwGodRays =
    perfState.quality !== 'tv' &&
    postMat.uniforms.uRaysEnabled.value > 0.5 &&
    camera.position.y < effSurfNow + 0.25;
  if (perfState.quality !== 'tv') {
    if (needUwGodRays) {
      raysMat.uniforms.uSceneDepth.value = sceneTarget.depthTexture;
      renderPass(raysMat, tRaysRaw);

      raysBlurMat.uniforms.uRaysTex.value = tRaysRaw.texture;
      raysBlurMat.uniforms.uSceneDepth.value = sceneTarget.depthTexture;
      raysBlurMat.uniforms.uTexel.value.set(1.0 / tRaysRaw.width, 1.0 / tRaysRaw.height);
      renderPass(raysBlurMat, tRaysBlur);
    }

    if (oceanCinema && oceanCinema.render(
      renderPass,
      camera,
      sceneTarget.texture,
      sceneTarget.depthTexture,
      tRaysBlur.texture,
      dt,
      needUwGodRays
    )) {
      oceanCinemaActive = 1.0;
    }

    if (piscineDesOrmes && tPiscineAtmo && tPiscineAtmoBlur) {
      if (piscineDesOrmes.renderAtmospherePass(renderPass, sceneTarget.depthTexture, camera, tPiscineAtmo, tPiscineAtmoBlur, elapsed)) {
        piscineAtmoActive = 1.0;
      }
    }

    // 5b. Real-Time GPU FFT Spectral Aperture Diffraction Glare on sunlit water glints
    // Bit-exact physical sun-cone gate: skip 75 Float32 FFT passes when camera faces away from sun (zero glints in frame!)
    const activeGlareSun = sharedUniforms.uCoastalTrail.value > 0.35
      ? _CT_SUN_DIR
      : sharedUniforms.uForestDrive.value > 0.35
        ? _FD_SUN_DIR
        : AIR_SUN_DIR;
    const sunAzAlign = _camFwd.x * activeGlareSun.x + _camFwd.z * activeGlareSun.z;
    const sunGlintInCone =
      (sunAzAlign > -0.05 && _camFwd.y < 0.78) ||
      sharedUniforms.uCoastalTrail.value > 0.25 ||
      sharedUniforms.uForestDrive.value > 0.25;
    const aboveAirGlare =
      perfState.glare !== false &&
      sunGlintInCone &&
      camera.position.y >= sharedUniforms.uCamWaveY.value - 0.15 &&
      sharedUniforms.uStorm.value < 0.75 &&
      (!piscineDesOrmes || piscineDesOrmes.getInteriorWeight() < 0.5);
    const glareOk = diffractionGlare
      ? diffractionGlare.render(sceneTarget.texture, aboveAirGlare, perfState.quality)
      : false;
    postMat.uniforms.uGlareTex.value = diffractionGlare ? diffractionGlare.texture : null;
    postMat.uniforms.uGlareActive.value = glareOk ? 1.0 : 0.0;

    // 5. Karis HDR Bloom Downsample -> Tent Upsample
    const bloomLevels = perfState.quality === 'low' ? 2 : bloomDown.length;
    let srcTex = sceneTarget.texture;
    let srcW = renderW;
    let srcH = renderH;
    for (let i = 0; i < bloomLevels; i++) {
      bloomDownMat.uniforms.uSrcTex.value = srcTex;
      bloomDownMat.uniforms.uTexel.value.set(1.0 / srcW, 1.0 / srcH);
      bloomDownMat.uniforms.uIsFirst.value = i === 0 ? 1.0 : 0.0;
      renderPass(bloomDownMat, bloomDown[i]);
      srcTex = bloomDown[i].texture;
      srcW = bloomDown[i].width;
      srcH = bloomDown[i].height;
    }

    let lowTex = bloomDown[bloomLevels - 1].texture;
    for (let i = bloomLevels - 2; i >= 0; i--) {
      const baseTarget = bloomDown[i];
      bloomUpMat.uniforms.uLowTex.value = lowTex;
      bloomUpMat.uniforms.uBaseTex.value = baseTarget.texture;
      bloomUpMat.uniforms.uTexel.value.set(1.0 / baseTarget.width, 1.0 / baseTarget.height);
      renderPass(bloomUpMat, bloomUp[i]);
      lowTex = bloomUp[i].texture;
    }
  }

  if (perfState.quality === 'tv') {
    postMat.uniforms.uGlareActive.value = 0.0;
  }
  // 6. Final Optical Housing Camera + ACES + Gamma + IGN Dithering Composite to Screen
  postMat.uniforms.uSceneTex.value = sceneTarget.texture;
  postMat.uniforms.uSceneDepth.value = sceneTarget.depthTexture;
  postMat.uniforms.uRaysTex.value = tRaysBlur.texture;
  postMat.uniforms.uBloomTex.value = bloomUp[0].texture;
  postMat.uniforms.uBloomTight.value = bloomDown[0].texture;
  postMat.uniforms.uBloomBroad.value = bloomDown[2].texture;
  postMat.uniforms.uBloomHalo.value = bloomDown[3].texture;
  postMat.uniforms.uStormIris.value = vessel ? vessel.state.iris : 1.0;
  postMat.uniforms.uStormWet.value = vessel ? vessel.state.wet : 0.0;
  postMat.uniforms.uPiscineAtmoTex.value = tPiscineAtmoBlur ? tPiscineAtmoBlur.texture : null;
  postMat.uniforms.uOceanAtmoTex.value = oceanCinema.atmoTexture;
  postMat.uniforms.uOceanMeterTex.value = oceanCinema.meterTexture;
  postMat.uniforms.uOceanCinemaActive.value = oceanCinemaActive;
  postMat.uniforms.uOceanSunUV.value.copy(oceanCinema.sunScreenUV);
  postMat.uniforms.uRaysTexel.value.set(1.0 / tRaysBlur.width, 1.0 / tRaysBlur.height);
  postMat.uniforms.uSceneTexel.value.set(1.0 / renderW, 1.0 / renderH);
  postMat.uniforms.uPiscineInside.value = piscineDesOrmes ? piscineDesOrmes.getInteriorWeight() : 0.0;
  postMat.uniforms.uPiscineAtmoActive.value = piscineAtmoActive;
  if (piscineDesOrmes) {
    postMat.uniforms.uPiscineSunUV.value.copy(piscineDesOrmes.getSunUV());
    postMat.uniforms.uPiscineSunVis.value = piscineDesOrmes.getSunVisible();
  }
  postMat.uniforms.uPiscineAspect.value = renderW / Math.max(renderH, 1);
  renderPass(postMat, null);
}

// ============================================================================
// Non-Blocking Async Boot (Web Worker Terrain + Parallel Dynamic Chunk Imports)
// ============================================================================
async function boot() {
  try {
    setBootProgress(6, '啟動背景 Worker 地形烘焙與模組分塊載入...');
    await nextFrame();

    const [
      builtTerrain,
      sandMod,
      creekMod,
      forestMod,
      carMod,
      coastalMod,
      piscineMod,
      piscineCourtyardMod,
      alpineVillageMod,
      ecologyMod,
      wildlifeMod,
      oceanSysMod,
      oceanMatMod,
      opticsMod,
      audioMod,
      beachMod,
    ] = await Promise.all([
      buildTerrainAsync((pct, label) => {
        setBootProgress(6 + pct * 0.78, label);
      }),
      import('./env/deformable-sand.js'),
      import('./env/okinawa-creek.js'),
      import('./env/forest-river-valley.js'),
      import('./env/forest-drive-car.js'),
      import('./env/coastal-trail.js'),
      import('./env/piscine-des-ormes.js'),
      import('./env/piscine-courtyard.js'),
      import('./env/alpine-village.js'),
      import('./coral-system.js'),
      import('./shark-system.js'),
      import('./ocean/ocean-system.js'),
      import('./ocean/stylized-ocean-material.js'),
      import('./ocean/water-optics.js'),
      import('./audio/ocean-audio.js'),
      import('./ocean/river-mouth-beach.js'),
    ]);

    terrain = builtTerrain;
    sharedUniforms.uVolTex.value = terrain.volTex;
    sharedUniforms.uZoneMapTex.value = terrain.zoneMapTex;

    setBootProgress(86, '建立海底峽谷網格與動態細沙系統...');
    await nextFrame();

    const { DeformableSandSystem } = sandMod;
    deformableSand = new DeformableSandSystem(renderer, sharedUniforms, {
      resolution: isMobileDevice ? 256 : 512,
      worldSize: 44.0,
    });
    sharedUniforms.uSandBedTex.value = deformableSand.texture;
    sharedUniforms.uSandLightTex.value = deformableSand.lightTexture;
    sharedUniforms.uSandSize.value = deformableSand.worldSize;
    scene.add(deformableSand.grainMesh);

    const terrainMat = createSolidMaterial(sharedUniforms, { instanced: false });
    const skirtMat = createSolidMaterial(sharedUniforms, { instanced: false, isSkirt: true });
    const terrainShadowMat = createSolidShadowMaterial({ instanced: false, sharedUniforms });

    const terrainMesh = new THREE.Mesh(terrain.geometry, terrainMat);
    terrainMesh.frustumCulled = false;
    scene.add(terrainMesh);

    const skirtMesh = new THREE.Mesh(terrain.skirtGeometry, skirtMat);
    skirtMesh.frustumCulled = false;
    scene.add(skirtMesh);

    const terrainShadowMesh = new THREE.Mesh(terrain.geometry, terrainShadowMat);
    terrainShadowMesh.frustumCulled = false;
    shadowScene.add(terrainShadowMesh);

    // Wave 2: Non-blocking Background Web Worker Seabed Micro-Detritus (~8,600 shells, coral twigs & pebbles)
    // + 3,000 Volumetric Optical-Bokeh Marine Snow Particles!
    seabedDetritus = spawnSeabedDetritusAsync(scene, terrain, sharedUniforms, isMobileDevice);
    seabedDetritus.setQuality(perfState.quality);
    marineSnow = createMarineSnowSystem(sharedUniforms, isMobileDevice);
    marineSnow.setQuality(perfState.quality);
    oceanScene.add(marineSnow.points);
    oceanCinema.setQuality(perfState.quality);

    const { compileOkinawaCreek, coastalTrailZ, coastalTrailY, creekCenterX, creekHalfWidth, riverWaterBounds, forestRoadX, forestRoadY } = creekMod;
    okinawaCreek = compileOkinawaCreek(sharedUniforms);
    okinawaCreek.coastalTrailZ = coastalTrailZ;
    okinawaCreek.coastalTrailY = coastalTrailY;
    okinawaCreek.creekCenterX = creekCenterX;
    okinawaCreek.creekHalfWidth = creekHalfWidth;
    okinawaCreek.riverWaterBounds = riverWaterBounds;
    okinawaCreek.forestRoadX = forestRoadX;
    okinawaCreek.forestRoadY = forestRoadY;
    okinawaCreek.setQuality?.(perfState.quality);
    scene.add(okinawaCreek.group);

    forestRiverValley = forestMod.compileForestRiverValley(sharedUniforms);
    forestRiverValley.setQuality?.(perfState.quality);
    scene.add(forestRiverValley.group);

    forestDriveCar = carMod.createForestDriveCar(sharedUniforms);
    scene.add(forestDriveCar.cockpitGroup, forestDriveCar.parkedCar);

    coastalTrail = coastalMod.compileCoastalTrail(sharedUniforms);
    coastalTrail.setQuality?.(perfState.quality);
    scene.add(coastalTrail.group);

    piscineDesOrmes = piscineMod.compilePiscineDesOrmes(sharedUniforms);
    piscineDesOrmes.setQuality?.(perfState.quality);
    if (piscineMod.PISCINE_SUN_WORLD) {
      postMat.uniforms.uPiscineSunW.value.copy(piscineMod.PISCINE_SUN_WORLD);
    }
    scene.add(piscineDesOrmes.group);

    piscineCourtyard = piscineCourtyardMod.compilePiscineCourtyard(sharedUniforms);
    piscineCourtyard.setQuality?.(perfState.quality);
    scene.add(piscineCourtyard.group);

    alpineVillage = alpineVillageMod.compileAlpineVillage(sharedUniforms);
    alpineVillage.setQuality?.(perfState.quality);
    scene.add(alpineVillage.group);
    window.__piscine = {
      setGIBounce: (on) => {
        piscineDesOrmes.setGIBounce(on);
        syncPiscineBarUI();
      },
      setShafts: (on) => {
        piscineDesOrmes.setShafts(on);
        syncPiscineBarUI();
      },
      setReflections: (on) => {
        piscineDesOrmes.setReflections(on);
        syncPiscineBarUI();
      },
      setTorch: (on) => {
        piscineDesOrmes.setTorch(on);
        syncPiscineBarUI();
      },
      getStats: () => ({
        ...piscineDesOrmes.getGIStats(),
        giBounce: piscineDesOrmes.getGIBounce(),
        shafts: piscineDesOrmes.getShafts(),
        reflections: piscineDesOrmes.getReflections(),
        torch: piscineDesOrmes.getTorch(),
        interiorWeight: piscineDesOrmes.getInteriorWeight(),
        sunUV: [piscineDesOrmes.getSunUV().x, piscineDesOrmes.getSunUV().y],
        sunVis: piscineDesOrmes.getSunVisible(),
      }),
    };

    initViewpoints();
    setViewpoint(0, true);

    setBootProgress(90, '生成珊瑚礁群、戰機殘骸、硨磲貝與海草物理...');
    await nextFrame();

    const { compileWorldEcology } = ecologyMod;
    ecology = compileWorldEcology(terrain, sharedUniforms, { isMobile: isMobileDevice });
    scene.add(ecology.group);
    shadowScene.add(ecology.shadowGroup);

    setBootProgress(94, '部署抹香鯨母子、海龜、小丑魚、花園鰻與發光水母...');
    await nextFrame();

    const { createSharkRig, createWhalePodRig, compileMarineLife } = wildlifeMod;
    sharkRig = createSharkRig(terrain, sharedUniforms);
    scene.add(sharkRig.sharkMesh);
    shadowScene.add(sharkRig.sharkShadowMesh);

    whalePod = createWhalePodRig(terrain, sharedUniforms);
    scene.add(whalePod.motherMesh);
    scene.add(whalePod.calfMesh);
    oceanScene.add(whalePod.effectsMesh);
    shadowScene.add(whalePod.motherShadowMesh);
    shadowScene.add(whalePod.calfShadowMesh);

    // Additional 1:1 Adult Humpback Whale (Megaptera novaeangliae) swimming alongside Mother & Calf Sperm Whales!
    humpbackWhale = createHumpbackWhaleRig(terrain, sharedUniforms);
    scene.add(humpbackWhale.mesh);
    shadowScene.add(humpbackWhale.shadowMesh);

    marineLife = compileMarineLife(terrain, sharedUniforms, ecology.anemoneAnchors);
    scene.add(marineLife.group);
    shadowScene.add(marineLife.shadowGroup);

    setBootProgress(97, '編譯 FFT 海浪光譜與光學焦散...');
    await nextFrame();

    const { SpectralOceanSystem } = oceanSysMod;
    const { InteractiveWaterHeightfield, DifferentialCausticsPass } = opticsMod;
    const { OceanAudioSystem } = audioMod;

    // Unified Borderless Ocean + Full Authentic Storm Passage Engine (3-band 128x128 JONSWAP IFFT, 1.5km polar clipmap horizon, real trawler boat, spray, rain, lightning & audio!)
    setBootProgress(98, '載入無邊界海域與 Storm Passage 引擎...');
    vessel = await createStormPassageUnified(renderer, sharedUniforms, { isMobile: isMobileDevice });
    vessel.resize(renderW, renderH);
    backdropMesh = vessel.skyMesh;
    oceanMesh = vessel.oceanMesh;
    scene.add(backdropMesh);
    scene.add(vessel.vesselGroup);
    oceanScene.add(oceanMesh);
    oceanScene.add(vessel.effectsGroup);

    // West River-Mouth Sandy Beach with Finite-Volume Shallow-Water Waves (ocean-beach-waves)
    riverMouthBeach = await beachMod.createRiverMouthBeach(renderer, sharedUniforms, { isMobile: isMobileDevice });
    riverMouthBeach.setQuality?.(perfState.quality);
    scene.add(riverMouthBeach.opaqueGroup);
    oceanScene.add(riverMouthBeach.waterGroup);
    window.__beach = {
      flyTo: (instant = true) => setViewpoint(21, instant),
      getMetrics: () => riverMouthBeach.getMetrics(),
      configure: (opts) => riverMouthBeach.sim.configure(opts),
    };

    const patchLengths = [180, 28, 6];
    oceanSystem = new SpectralOceanSystem(renderer, {
      resolution: isMobileDevice ? 128 : 256,
      patchLengths,
      boundaryFactor: 6,
      gravity: 9.81,
      depth: 500,
      amplitude: 0.18,
      choppiness: 0.52,
      foamRecovery: 0.85,
      seed: 7,
      local: {
        scale: 0.52,
        windSpeed: 3.6,
        directionDegrees: 42,
        fetchMeters: 45000,
        directionality: 0.82,
        swell: 0.35,
        peakEnhancement: 3.3,
        shortWaveFade: 0.015,
      },
      swell: {
        scale: 0.38,
        windSpeed: 1.8,
        directionDegrees: 68,
        fetchMeters: 160000,
        directionality: 0.92,
        swell: 0.95,
        peakEnhancement: 3.3,
        shortWaveFade: 0.01,
      },
    });

    waterHeightfield = new InteractiveWaterHeightfield(renderer, {
      resolution: isMobileDevice ? 128 : 256,
      worldSize: 96.0,
      damping: 0.9962,
      waveSpeed: 1.45,
    });
    sharedUniforms.uRippleTex.value = waterHeightfield.texture;
    sharedUniforms.uRippleSize.value = waterHeightfield.worldSize;

    differentialCaustics = new DifferentialCausticsPass(
      renderer,
      isMobileDevice ? 256 : 512,
      isMobileDevice ? 96 : 192
    );
    sharedUniforms.uCausticTex.value = differentialCaustics.texture;

    photorealClearwater = new PhotorealClearwaterSystem(renderer, { isMobile: isMobileDevice });
    photorealClearwater.update(0.0, AIR_SUN_DIR);
    sharedUniforms.uPhotoSurf.value = photorealClearwater.surfTexture;
    sharedUniforms.uPhotoCaus.value = photorealClearwater.causticTexture;
    sharedUniforms.uPhotoPeb.value = photorealClearwater.pebbleTexture;
    sharedUniforms.uPhotoCausShift.value.copy(photorealClearwater.causShift);
    sharedUniforms.uPhotoRes.value = photorealClearwater.N;

    diffractionGlare = new DiffractionGlarePass(renderer, { isMobile: isMobileDevice });
    diffractionGlare.resize(renderW, renderH);
    postMat.uniforms.uGlareTex.value = diffractionGlare.texture;

    volumetricClouds = new VolumetricCloudsSystem(renderer, {
      assetBaseUrl: `${import.meta.env.BASE_URL}assets/weather-volume-clouds`,
      isMobile: isMobileDevice,
    });
    volumetricClouds.setQuality(perfState.quality);
    volumetricClouds.resize(renderW, renderH);
    sharedUniforms.uCloudEnvTex.value = volumetricClouds.envTexture;
    setAllGpuGrassEnabled(perfState.grass !== false);
    syncCloudsUI();

    oceanAudio = new OceanAudioSystem();
    updateAudioBadge();

    bootReady = true;
    _clock.getDelta(); // Reset clock delta after async boot so frame 1 dt is tiny
    animate();
    finishBootLoader();

    // Non-blocking background streaming of all 195 CC0 aquarium models (fish, squid, shrimp, rocks, plants, sand)
    import('./aquarium/aquarium-manager.js')
      .then(({ AquariumWorldManager }) => {
        aquariumManager = new AquariumWorldManager({
          scene,
          renderer,
          terrain,
          okinawaCreek,
          sunDir: SUN_DIR,
          isMobile: isMobileDevice,
          onStatusChange: ({ id, state }) => {
            if (id && galleryRowDots.has(id)) {
              galleryRowDots.get(id).className = `gallery-dot ${state}`;
            }
            updateGalleryHeader();
          },
        });
        initAquariumGalleryUI();
        window.__aquarium = {
          manager: aquariumManager,
          flyTo: (id, instant = true) => flyToAquariumModel(id, instant),
          setViewpoint: (idx, instant = true) => setViewpoint(idx, instant),
          setOpen: (open) => setGalleryOpen(open),
          getSummary: () => aquariumManager.getSummary(),
        };
        aquariumManager.startStreaming();
      })
      .catch((err) => {
        console.error('Aquarium 195-model streamer failed to initialize:', err);
      });

    // Non-blocking boot of the complete authorized CyberCreekDive WebGL2 river & plunge-pool engine
    if (ccdCanvasEl) {
      import('./cybercreek/cybercreek-engine.js')
        .then((mod) => {
          cyberCreekMod = mod;
          const getCreekCx = (z) => (okinawaCreek?.creekCenterX ? okinawaCreek.creekCenterX(z) : 0.0);
          cyberCreek = mod.createCyberCreekEngine(ccdCanvasEl, {
            assetBaseUrl: `${import.meta.env.BASE_URL}assets/cybercreek/`,
            centerXFn: getCreekCx,
            onReady: () => {
              const total = cyberCreek.getCounts().reduce((a, b) => a + b, 0);
              if (ccdTotalNEl) ccdTotalNEl.textContent = String(total);
              if (ccdEcoTotalEl) ccdEcoTotalEl.textContent = String(total);
            },
            onFollowChange: (meta) => {
              if (!ccdFollowCardEl) return;
              ccdFollowCardEl.hidden = !meta;
              if (ccdFollowBtnEl) {
                ccdFollowBtnEl.textContent = meta ? '⏹️ 停止跟隨' : '🐟 跟隨魚群';
              }
              if (meta) {
                if (ccdFnameEl) ccdFnameEl.textContent = meta.displayName;
                if (ccdFsciEl) ccdFsciEl.textContent = meta.sci;
                if (ccdFaboutEl) ccdFaboutEl.textContent = meta.about;
                if (ccdFinfoEl) ccdFinfoEl.textContent = meta.note;
              }
            },
          });

          // Update Viewpoints 9, 10, 11 AFTER createCyberCreekEngine() populates the 380m riverbed heightfield Zf!
          const pMouth = mod.getCyberCreekRiverMouthWorldPose(getCreekCx);
          if (VIEWPOINTS[9]) {
            VIEWPOINTS[9].pos = pMouth.pos;
            VIEWPOINTS[9].yaw = pMouth.yaw;
            VIEWPOINTS[9].pitch = pMouth.pitch;
          }
          const p0 = mod.getCyberCreekPresetWorldPose(0, getCreekCx);
          if (VIEWPOINTS[10]) {
            VIEWPOINTS[10].pos = p0.pos;
            VIEWPOINTS[10].yaw = p0.yaw;
            VIEWPOINTS[10].pitch = p0.pitch;
          }
          const pMid = mod.getCyberCreekPresetWorldPose(3, getCreekCx);
          if (VIEWPOINTS[11]) {
            VIEWPOINTS[11].pos = pMid.pos;
            VIEWPOINTS[11].yaw = pMid.yaw;
            VIEWPOINTS[11].pitch = pMid.pitch;
          }

          // Wire CyberCreekDive UI controls (5 presets, 9-species sliders, follow, quality, swim-back-to-ocean)
          const setCcdEcoOpen = (open) => {
            ccdEcoOpen = !!open;
            if (ccdEcoDrawerEl) {
              ccdEcoDrawerEl.classList.toggle('open', ccdEcoOpen);
              ccdEcoDrawerEl.setAttribute('aria-hidden', ccdEcoOpen ? 'false' : 'true');
            }
            ccdEcoBtnEl?.classList.toggle('active', ccdEcoOpen);
            if (ccdEcoOpen) setGalleryOpen(false);
          };

          if (ccdBarEl) {
            for (const ev of ['mousedown', 'pointerdown', 'touchstart', 'wheel']) {
              ccdBarEl.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
            }
          }
          if (ccdEcoDrawerEl) {
            for (const ev of ['mousedown', 'pointerdown', 'touchstart', 'wheel']) {
              ccdEcoDrawerEl.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
            }
          }
          if (ccdFollowCardEl) {
            for (const ev of ['mousedown', 'pointerdown', 'touchstart', 'wheel']) {
              ccdFollowCardEl.addEventListener(ev, (e) => e.stopPropagation(), { passive: true });
            }
          }

          const flyToCcdPreset = (idx, instant = false) => {
            if (!cyberCreekMod) return;
            cyberCreek?.stopFollow();
            const pose = cyberCreekMod.getCyberCreekPresetWorldPose(idx, getCreekCx);
            document.querySelectorAll('[data-ccd-vp]').forEach((b) => {
              b.classList.toggle('active', Number(b.dataset.ccdVp) === idx);
            });
            let dyaw = pose.yaw - yaw;
            while (dyaw > Math.PI) dyaw -= Math.PI * 2;
            while (dyaw < -Math.PI) dyaw += Math.PI * 2;
            if (instant) {
              camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
              yaw = pose.yaw;
              pitch = pose.pitch;
              camera.rotation.set(pitch, yaw, 0, 'YXZ');
              flyBlend = null;
            } else {
              flyBlend = {
                startPos: camera.position.clone(),
                endPos: new THREE.Vector3(pose.pos[0], pose.pos[1], pose.pos[2]),
                startYaw: yaw,
                endYaw: yaw + dyaw,
                startPitch: pitch,
                endPitch: pose.pitch,
                t: 0,
              };
            }
          };

          document.querySelectorAll('[data-ccd-vp]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              unlockAudio();
              flyToCcdPreset(Number(btn.dataset.ccdVp), false);
            });
          });

          ccdFollowBtnEl?.addEventListener('click', (e) => {
            e.stopPropagation();
            if (cyberCreek.isFollowing()) cyberCreek.stopFollow();
            else cyberCreek.followRandomNearby(camera.position);
          });
          ccdFnextEl?.addEventListener('click', (e) => {
            e.stopPropagation();
            cyberCreek.followRandomNearby(camera.position);
          });
          const stopFol = (e) => {
            e.stopPropagation();
            cyberCreek.stopFollow();
          };
          ccdFstopEl?.addEventListener('click', stopFol);
          ccdFstop2El?.addEventListener('click', stopFol);

          ccdExitBtnEl?.addEventListener('click', (e) => {
            e.stopPropagation();
            cyberCreek.stopFollow();
            setCcdEcoOpen(false);
            // Smoothly glide right out of the river mouth into the sunlit coral bay facing the open ocean!
            let dyaw = Math.PI - yaw;
            while (dyaw > Math.PI) dyaw -= Math.PI * 2;
            while (dyaw < -Math.PI) dyaw += Math.PI * 2;
            flyBlend = {
              startPos: camera.position.clone(),
              endPos: new THREE.Vector3(getCreekCx(-101.0), -3.4, -101.0),
              startYaw: yaw,
              endYaw: yaw + dyaw,
              startPitch: pitch,
              endPitch: 0.0,
              t: 0,
            };
          });

          ccdEcoBtnEl?.addEventListener('click', (e) => {
            e.stopPropagation();
            setCcdEcoOpen(!ccdEcoOpen);
          });
          ccdEcoCloseEl?.addEventListener('click', (e) => {
            e.stopPropagation();
            setCcdEcoOpen(false);
          });
          ccdQualityEl?.addEventListener('change', () => {
            if (QUALITY_META[ccdQualityEl.value]) {
              perfState.quality = ccdQualityEl.value;
              applyPerfSettings();
            }
          });
          // Sync initial saved quality & resolution scale into CyberCreekDive immediately on ready!
          cyberCreek.setQuality(perfState.quality);
          if (perfState.manualScale > 0) cyberCreek.setScaleOverride(perfState.manualScale);
          updatePerfUI();

          // Populate all 9 CyberCreekDive species sliders + male/female ratios
          const refreshTotals = () => {
            const sum = cyberCreek.getCounts().reduce((a, b) => a + b, 0);
            if (ccdTotalNEl) ccdTotalNEl.textContent = String(sum);
            if (ccdEcoTotalEl) ccdEcoTotalEl.textContent = String(sum);
          };

          const buildSpeciesSliders = () => {
            if (!ccdSpeciesListEl) return;
            const curCounts = cyberCreek.getCounts();
            ccdSpeciesListEl.textContent = '';
            mod.CCD_SPECIES_META.forEach((sp, idx) => {
              const row = document.createElement('div');
              row.className = 'ccd-sp-row';
              row.innerHTML = `
                <div class="ccd-sp-head"><strong>${sp.name}</strong><span><b id="ccd-n-${idx}">${curCounts[idx]}</b> 隻</span></div>
                <div class="ccd-sp-ctrl">
                  <button class="ccd-step-btn" data-d="-1" type="button">−</button>
                  <input id="ccd-r-${idx}" type="range" min="0" max="${sp.maxCount}" value="${curCounts[idx]}" />
                  <button class="ccd-step-btn" data-d="1" type="button">＋</button>
                </div>
              `;
              const inp = row.querySelector(`#ccd-r-${idx}`);
              const out = row.querySelector(`#ccd-n-${idx}`);
              const applyVal = (v) => {
                const nv = cyberCreek.setSpeciesCount(idx, v);
                inp.value = String(nv);
                out.textContent = String(nv);
                refreshTotals();
              };
              inp.addEventListener('input', () => applyVal(Number(inp.value)));
              row.querySelectorAll('.ccd-step-btn').forEach((sb) => {
                sb.addEventListener('click', (e) => {
                  e.stopPropagation();
                  applyVal(Number(inp.value) + Number(sb.dataset.d));
                });
              });
              ccdSpeciesListEl.appendChild(row);

              if (idx === 1 || idx === 7) {
                const isShrimp = idx === 7;
                const rRow = document.createElement('div');
                rRow.className = 'ccd-sp-row';
                const initPct = isShrimp ? 50 : 40;
                rRow.innerHTML = `
                  <div class="ccd-sp-head"><span>${isShrimp ? '雄蝦比例' : '雄魚比例'}</span><span><b id="ccd-m-${idx}">${initPct}</b>%</span></div>
                  <div class="ccd-sp-ctrl"><input id="ccd-mr-${idx}" type="range" min="0" max="100" step="5" value="${initPct}" /></div>
                `;
                const mr = rRow.querySelector(`#ccd-mr-${idx}`);
                const mo = rRow.querySelector(`#ccd-m-${idx}`);
                mr.addEventListener('input', () => {
                  const v = isShrimp ? cyberCreek.setShrimpMaleRatio(Number(mr.value)) : cyberCreek.setMaleRatio(Number(mr.value));
                  mo.textContent = String(v);
                });
                ccdSpeciesListEl.appendChild(rRow);
              }
            });
            refreshTotals();
          };
          buildSpeciesSliders();

          ccdEcoResetEl?.addEventListener('click', (e) => {
            e.stopPropagation();
            cyberCreek.resetSpecies();
            buildSpeciesSliders();
          });

          window.__cybercreek = {
            engine: cyberCreek,
            flyToPreset: (idx, instant = true) => flyToCcdPreset(idx, instant),
            getBlend: () => ccdBlend,
            getStats: () => cyberCreek.getStats(),
            followNearby: () => cyberCreek.followRandomNearby(camera.position),
            stopFollow: () => cyberCreek.stopFollow(),
            setEcoOpen: (open) => setCcdEcoOpen(open),
          };
        })
        .catch((err) => {
          console.error('CyberCreekDive engine failed to initialize:', err);
        });
    }
  } catch (err) {
    console.error('Abyssal Reef boot failed:', err);
    if (bootStatusEl) bootStatusEl.textContent = `載入發生錯誤：${err?.message || err}`;
  }
}

boot();
