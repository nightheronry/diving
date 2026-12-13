import * as THREE from "three";
import { STORM_WAVE_GLSL } from "./storm-waves.js";

export const stylizedOceanDebugModes = new Map([
  ["final", 0],
  ["above-surface", 0],
  ["underwater", 0],
  ["cascade-bands", 1],
  ["normals", 2],
  ["foam", 3],
  ["depth-fog", 4],
]);

const BASE_URL = (import.meta.env && import.meta.env.BASE_URL) || "./";

export const stylizedAboveBelowOceanAssetPaths = {
  foam: `${BASE_URL}assets/stylized-above-below-ocean/foam.webp`,
  sand: `${BASE_URL}assets/stylized-above-below-ocean/sand.webp`,
};

const stylizedSky = `
  float skyHash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float skyNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(skyHash(i), skyHash(i + vec2(1.0, 0.0)), u.x),
      mix(skyHash(i + vec2(0.0, 1.0)), skyHash(i + vec2(1.0)), u.x),
      u.y
    );
  }

  float skyFbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += skyNoise(p) * a;
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  vec3 stylizedOceanSky(vec3 direction, vec3 sunDirection, vec3 sunColor) {
    vec3 viewDirection = normalize(direction);
    vec3 topColor = vec3(0.024, 0.255, 0.537);
    vec3 bottomColor = vec3(0.475, 0.722, 0.851);
    float height = max(viewDirection.y, 0.0);
    float opticalDepth = exp(-height * (8.0 - 1.2));
    vec3 skyColor = mix(topColor, bottomColor, opticalDepth);

    float sunDot = dot(viewDirection, normalize(sunDirection));
    float sunDisk = smoothstep(0.9999, 1.0, sunDot);
    float dynamicGlowSize = 0.999 - (6.0 * 0.002);
    float sunGlow = smoothstep(dynamicGlowSize, 1.0, sunDot);
    float dynamicDiskIntensity = 1.5 / (1.0 + (6.0 * 0.1));
    vec3 finalColor =
      skyColor +
      sunColor * sunGlow * 4.5 +
      sunColor * sunDisk * dynamicDiskIntensity;
    return clamp(finalColor, 0.0, 1.0);
  }
`;

const noiseFns = `
  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 rotate = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      value += valueNoise(p) * amplitude;
      p = rotate * p * 2.04;
      amplitude *= 0.5;
    }
    return value;
  }
`;

export function createStylizedOceanSurfaceMaterial(cascades, {
  patchLengths,
  sunDirection = new THREE.Vector3(-0.14, 0.13, -0.98).normalize(),
  sunColor = new THREE.Color(0xffdf70),
  waterDeep = new THREE.Color(0x15a5ec),
  waterShallow = new THREE.Color(0x59cdff),
  fogColor = new THREE.Color(0x52b9e5),
  foamTexture = null,
} = {}) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      displacement0: { value: cascades[0].displacement },
      displacement1: { value: cascades[1].displacement },
      displacement2: { value: cascades[2].displacement },
      derivatives0: { value: cascades[0].derivatives.texture },
      derivatives1: { value: cascades[1].derivatives.texture },
      derivatives2: { value: cascades[2].derivatives.texture },
      patchLengths: { value: new THREE.Vector3(...patchLengths) },
      uTime: { value: 0 },
      uSunDirection: { value: sunDirection },
      uSunColor: { value: sunColor.clone() },
      uWaterDeep: { value: waterDeep.clone() },
      uWaterShallow: { value: waterShallow.clone() },
      uWaterSSS: { value: new THREE.Color(0x3b72ba) },
      uFoamColor: { value: new THREE.Color(0xffffff) },
      uFoamTexture: { value: foamTexture },
      uFogColor: { value: fogColor.clone() },
      uColorMinHeight: { value: -4.5 },
      uColorMaxHeight: { value: 1.5 },
      uSpecularPower: { value: 250.0 },
      uSpecularMin: { value: 0.9 },
      uSpecularMax: { value: 0.99 },
      uSpecularIntensity: { value: 4.7 },
      uFadeStart: { value: 500.0 },
      uFadeEnd: { value: 3500.0 },
      uSssPower: { value: 4.7 },
      uSssScale: { value: 2.0 },
      uSssMinHeight: { value: -0.2 },
      uSssMaxHeight: { value: 1.0 },
      uFoamThreshold: { value: 0.4 },
      uFoamScale: { value: 7.0 },
      uFoamSpeed: { value: new THREE.Vector2(0.2, 0.2) },
      uFoamDistortion: { value: 1.4 },
      uFoamEdgeSoftness: { value: 0.8 },
      uFoamPower: { value: 0.5 },
      uFresnelSmoothness: { value: 0.5 },
      uFogDensity: { value: 0.0005 },
      uDebugMode: { value: 0 },
    },
    vertexShader: `
      precision highp float;

      uniform sampler2D displacement0;
      uniform sampler2D displacement1;
      uniform sampler2D displacement2;
      uniform vec3 patchLengths;

      varying vec2 vOceanXZ;
      varying vec3 vWorldPosition;
      varying float vHeight;
      varying float vJacobian;

      vec4 sampleDisplacement(sampler2D map, vec2 xz, float lengthScale) {
        return texture2D(map, fract(xz / lengthScale));
      }

      void main() {
        vec4 baseWorld = modelMatrix * vec4(position, 1.0);
        vOceanXZ = baseWorld.xz;
        vec4 d0 = sampleDisplacement(displacement0, vOceanXZ, patchLengths.x);
        vec4 d1 = sampleDisplacement(displacement1, vOceanXZ, patchLengths.y);
        vec4 d2 = sampleDisplacement(displacement2, vOceanXZ, patchLengths.z);
        vec3 displacement = d0.xyz + d1.xyz * 0.56 + d2.xyz * 0.28;
        displacement.xz *= 1.5;
        vec3 world = baseWorld.xyz + displacement;
        vWorldPosition = world;
        vHeight = displacement.y;
        vJacobian = min(d0.a, d1.a);
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;

      uniform sampler2D displacement0;
      uniform sampler2D displacement1;
      uniform sampler2D displacement2;
      uniform sampler2D derivatives0;
      uniform sampler2D derivatives1;
      uniform sampler2D derivatives2;
      uniform vec3 patchLengths;
      uniform float uTime;
      uniform vec3 uSunDirection;
      uniform vec3 uSunColor;
      uniform vec3 uWaterDeep;
      uniform vec3 uWaterShallow;
      uniform vec3 uWaterSSS;
      uniform vec3 uFoamColor;
      uniform sampler2D uFoamTexture;
      uniform vec3 uFogColor;
      uniform float uColorMinHeight;
      uniform float uColorMaxHeight;
      uniform float uSpecularPower;
      uniform float uSpecularMin;
      uniform float uSpecularMax;
      uniform float uSpecularIntensity;
      uniform float uFadeStart;
      uniform float uFadeEnd;
      uniform float uSssPower;
      uniform float uSssScale;
      uniform float uSssMinHeight;
      uniform float uSssMaxHeight;
      uniform float uFoamThreshold;
      uniform float uFoamScale;
      uniform vec2 uFoamSpeed;
      uniform float uFoamDistortion;
      uniform float uFoamEdgeSoftness;
      uniform float uFoamPower;
      uniform float uFresnelSmoothness;
      uniform float uFogDensity;
      uniform int uDebugMode;

      varying vec2 vOceanXZ;
      varying vec3 vWorldPosition;
      varying float vHeight;
      varying float vJacobian;

      ${stylizedSky}
      ${noiseFns}

      vec4 sampleDerivatives(sampler2D map, vec2 xz, float lengthScale) {
        return texture2D(map, fract(xz / lengthScale));
      }

      vec4 sampleDisplacement(sampler2D map, vec2 xz, float lengthScale) {
        return texture2D(map, fract(xz / lengthScale));
      }

      float fresnelTerm(vec3 viewDirection, vec3 normal) {
        float dotVN = clamp(dot(viewDirection, normal), 0.0, 1.0);
        return 0.02 + 0.98 * pow(1.0 - dotVN, 5.0);
      }

      void main() {
        vec4 der0 = sampleDerivatives(derivatives0, vOceanXZ, patchLengths.x);
        vec4 der1 = sampleDerivatives(derivatives1, vOceanXZ, patchLengths.y);
        vec4 der2 = sampleDerivatives(derivatives2, vOceanXZ, patchLengths.z);
        vec4 derivative = der0 + der1 * 0.56 + der2 * 0.28;
        vec3 normal = normalize(vec3(
          -derivative.x / max(0.18, 1.0 + derivative.z),
          1.0,
          -derivative.y / max(0.18, 1.0 + derivative.w)
        ));
        if (!gl_FrontFacing) normal = -normal;

        vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
        vec3 lightDirection = normalize(uSunDirection);
        float dist = length(cameraPosition - vWorldPosition);
        float aaFade = smoothstep(uFadeStart, uFadeEnd, dist);
        normal = normalize(mix(normal, vec3(0.0, gl_FrontFacing ? 1.0 : -1.0, 0.0), aaFade));
        float dynamicSpecular = mix(uSpecularIntensity, 0.0, aaFade);

        if (uDebugMode == 1) {
          vec4 d0 = sampleDisplacement(displacement0, vOceanXZ, patchLengths.x);
          vec4 d1 = sampleDisplacement(displacement1, vOceanXZ, patchLengths.y);
          vec4 d2 = sampleDisplacement(displacement2, vOceanXZ, patchLengths.z);
          gl_FragColor = vec4(pow(clamp(vec3(abs(d0.y), abs(d1.y) * 2.0, abs(d2.y) * 4.0), 0.0, 1.0), vec3(0.55)), 1.0);
          return;
        }
        if (uDebugMode == 2) {
          gl_FragColor = vec4(normal * 0.5 + 0.5, 1.0);
          return;
        }

        float heightMask = smoothstep(uColorMinHeight, uColorMaxHeight, vHeight);
        vec3 baseWater = mix(uWaterDeep, uWaterShallow, heightMask);

        vec3 distortedLight = normalize(-lightDirection + normal * 0.4);
        float sssAlignment = max(dot(viewDirection, distortedLight), 0.0);
        float sss = pow(sssAlignment, uSssPower) * uSssScale;
        sss *= smoothstep(uSssMinHeight, uSssMaxHeight, vHeight);
        vec3 waterInside = baseWater + uWaterSSS * sss;

        vec3 fresnelNormal = normalize(mix(normal, vec3(0.0, normal.y > 0.0 ? 1.0 : -1.0, 0.0), uFresnelSmoothness));
        vec3 reflectionVector = reflect(-viewDirection, fresnelNormal);
        vec3 reflection = stylizedOceanSky(normalize(reflectionVector), lightDirection, uSunColor);
        float fresnel = fresnelTerm(viewDirection, fresnelNormal);

        vec3 halfVector = normalize(lightDirection + viewDirection);
        float specularTerm = pow(max(dot(halfVector, normal), 0.0), uSpecularPower);
        float sunPath = smoothstep(uSpecularMin, uSpecularMax, specularTerm);
        vec3 directSpecular = uSunColor * sunPath * dynamicSpecular;

        vec3 color = mix(waterInside, reflection + directSpecular, fresnel);

        vec2 foamUv = vOceanXZ / patchLengths.x;
        vec2 foamUv1 = foamUv * uFoamScale;
        foamUv1 += uTime * (uFoamSpeed * 0.05);
        vec2 foamUv2 = foamUv * (uFoamScale * 1.2);
        foamUv2 += uTime * (-uFoamSpeed * 0.07);
        float foamNoise =
          texture2D(uFoamTexture, foamUv1).r *
          texture2D(uFoamTexture, foamUv2).r;
        float turbulence = max(0.0, (uFoamThreshold - vJacobian) * 10.0);
        turbulence *= uFoamPower * 10.0;
        float foamCoverage =
          smoothstep(uFoamThreshold, uFoamThreshold + uFoamEdgeSoftness, turbulence);
        float foamMask =
          foamCoverage * pow(foamNoise, 1.0 / max(uFoamDistortion, 0.001));
        foamMask = clamp(foamMask * 2.4, 0.0, 1.0);
        if (uDebugMode == 3) {
          gl_FragColor = vec4(vec3(foamMask), 1.0);
          return;
        }
        color = mix(color, uFoamColor, foamMask);

        float fogFactor = clamp(1.0 - exp(-pow(dist * uFogDensity, 2.0)), 0.0, 1.0);
        float sunDot = dot(-viewDirection, lightDirection);
        vec3 dynamicFog = uFogColor +
          uSunColor * smoothstep(0.999, 1.0, sunDot) * 1.5 +
          uSunColor * smoothstep(0.985, 1.0, sunDot) * 0.35;
        color = mix(color, dynamicFog, fogFactor);
        // Output linear HDR so post-process ACES tone mapping & bloom handle dynamic range cleanly
        gl_FragColor = vec4(max(color, vec3(0.0)), 1.0);
      }
    `,
  });
}

export function createStylizedSeaFloorMaterial({
  sandTexture = null,
  sandColor = new THREE.Color(0xffffff),
  waterDeep = new THREE.Color(0x15a5ec),
  waterShallow = new THREE.Color(0x59cdff),
  maxDepth = 171,
  textureScale = 100,
  causticIntensity = 0.9,
  causticSpeed = 0.1,
  causticScale = 0.01,
  proximityNear = 15,
  proximityFar = 300,
  minWaterTint = 0.53,
} = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSandTexture: { value: sandTexture },
      uSandColor: { value: sandColor.clone() },
      uWaterDeep: { value: waterDeep.clone() },
      uWaterShallow: { value: waterShallow.clone() },
      uMaxDepth: { value: maxDepth },
      uTextureScale: { value: textureScale },
      uCausticIntensity: { value: causticIntensity },
      uCausticSpeed: { value: causticSpeed },
      uCausticScale: { value: causticScale },
      uProximityNear: { value: proximityNear },
      uProximityFar: { value: proximityFar },
      uMinWaterTint: { value: minWaterTint },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      varying vec2 vUv;

      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorldPosition = world.xyz;
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      precision highp float;

      uniform float uTime;
      uniform sampler2D uSandTexture;
      uniform vec3 uSandColor;
      uniform vec3 uWaterDeep;
      uniform vec3 uWaterShallow;
      uniform float uMaxDepth;
      uniform float uTextureScale;
      uniform float uCausticIntensity;
      uniform float uCausticSpeed;
      uniform float uCausticScale;
      uniform float uProximityNear;
      uniform float uProximityFar;
      uniform float uMinWaterTint;
      varying vec3 vWorldPosition;
      varying vec2 vUv;

      vec2 hash(vec2 p) {
        p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
        return fract(sin(p) * 43758.5453);
      }

      float voronoiSeamless(vec2 x, float period) {
        vec2 n = floor(x);
        vec2 f = fract(x);
        float minDist = 8.0;
        for (int j = -1; j <= 1; j++) {
          for (int i = -1; i <= 1; i++) {
            vec2 b = vec2(float(i), float(j));
            vec2 wrapped = mod(n + b, period);
            vec2 r = b - f + hash(wrapped);
            r += 0.3 * sin(uTime * 2.0 + hash(wrapped) * 6.2831);
            minDist = min(minDist, dot(r, r));
          }
        }
        return minDist;
      }

      float generatedCaustics(vec2 uv) {
        float p1 = 4.0;
        float c1 = voronoiSeamless(uv * p1 + vec2(uTime * 0.1, uTime * 0.05), p1);
        float p2 = 5.0;
        float c2 = voronoiSeamless(uv * p2 - vec2(uTime * 0.05, uTime * 0.08), p2);
        float p3 = 7.0;
        float c3 = voronoiSeamless(uv * p3 + vec2(-uTime * 0.07, uTime * 0.1), p3);
        return clamp(pow((c1 + c2 + c3) * 0.6, 2.5) * 3.5, 0.0, 1.0);
      }

      void main() {
        vec3 baseSand = texture2D(uSandTexture, vUv * uTextureScale).rgb * uSandColor;

        float depth = max(0.0, -vWorldPosition.y);
        float verticalAttenuation = exp(-depth / (uMaxDepth * 0.5));
        vec3 ambientWater = mix(uWaterDeep, uWaterShallow, verticalAttenuation);
        float cameraDist = length(cameraPosition - vWorldPosition);
        float proximity = smoothstep(uProximityNear, uProximityFar, cameraDist);
        proximity = mix(uMinWaterTint, 1.0, pow(proximity, 3.0));
        vec3 color = mix(baseSand, baseSand * ambientWater, proximity);

        vec2 causticUv = vWorldPosition.xz * uCausticScale +
          uTime * uCausticSpeed * vec2(1.0, 0.5);
        float c1 = generatedCaustics(causticUv);
        float c2 = generatedCaustics(mat2(0.795, -0.606, 0.606, 0.795) *
          (causticUv * 0.618 - uTime * uCausticSpeed * 0.3));
        vec3 causticTint = mix(vec3(1.0), uWaterShallow, 0.2);
        color += causticTint * c1 * c2 * 2.5 * uCausticIntensity * verticalAttenuation;

        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createStylizedUnderwaterCompositeMaterial({
  sceneColor = null,
  sceneDepth = null,
  displacement = null,
  patchLength = 250,
  scale = 1,
  fogColor = new THREE.Color(0x52b9e5),
  waterClarity = 120,
} = {}) {
  return new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uSceneColor: { value: sceneColor },
      uSceneDepth: { value: sceneDepth },
      uDisplacement: { value: displacement },
      uPatchLength: { value: patchLength },
      uScale: { value: scale },
      uFogColor: { value: fogColor.clone() },
      uWaterClarity: { value: waterClarity },
      uCameraPosition: { value: new THREE.Vector3() },
      uCameraNear: { value: 0.1 },
      uCameraFar: { value: 1000 },
      uTime: { value: 0 },
      uDebugMode: { value: 0 },
    },
    vertexShader: `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;

      uniform sampler2D uSceneColor;
      uniform sampler2D uSceneDepth;
      uniform sampler2D uDisplacement;
      uniform float uPatchLength;
      uniform float uScale;
      uniform vec3 uFogColor;
      uniform float uWaterClarity;
      uniform vec3 uCameraPosition;
      uniform float uCameraNear;
      uniform float uCameraFar;
      uniform float uTime;
      uniform int uDebugMode;
      varying vec2 vUv;

      #include <packing>

      void main() {
        vec4 inputColor = texture2D(uSceneColor, vUv);
        vec2 waveUv = fract(uCameraPosition.xz / uPatchLength);
        float waveHeight = texture2D(uDisplacement, waveUv).y * uScale;
        bool underwater = uCameraPosition.y <= waveHeight;
        if (!underwater) {
          gl_FragColor = inputColor;
          return;
        }

        float depth = texture2D(uSceneDepth, vUv).x;
        float viewZ = -perspectiveDepthToViewZ(depth, uCameraNear, uCameraFar);
        if (depth >= 0.9999) viewZ = 10000.0;
        float fog = clamp(1.0 - exp(-viewZ / uWaterClarity), 0.0, 1.0);
        vec3 color = mix(inputColor.rgb, uFogColor, fog);

        if (uDebugMode == 4) {
          gl_FragColor = vec4(vec3(fog), 1.0);
          return;
        }

        gl_FragColor = vec4(color, inputColor.a);
      }
    `,
  });
}

export function createStylizedOceanSkyMaterial({
  sunDirection = new THREE.Vector3(-0.14, 0.13, -0.98).normalize(),
  sunColor = new THREE.Color(0xffdf70),
} = {}) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uSunDirection: { value: sunDirection },
      uSunColor: { value: sunColor.clone() },
    },
    vertexShader: `
      varying vec3 vDirection;

      void main() {
        vDirection = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      precision highp float;
      uniform vec3 uSunDirection;
      uniform vec3 uSunColor;
      varying vec3 vDirection;

      ${stylizedSky}

      void main() {
        vec3 color = stylizedOceanSky(normalize(vDirection), normalize(uSunDirection), uSunColor);
        // Output linear HDR so post-process ACES handles tone mapping consistently
        gl_FragColor = vec4(max(color, vec3(0.0)), 1.0);
      }
    `,
  });
}

export function updateStylizedOceanMaterials({
  oceanMaterial,
  seafloorMaterial,
  compositeMaterial,
  cascades,
  elapsed,
  camera,
  debugMode = "final",
}) {
  const debugValue = stylizedOceanDebugModes.get(debugMode) ?? 0;
  oceanMaterial.uniforms.displacement0.value = cascades[0].displacement;
  oceanMaterial.uniforms.displacement1.value = cascades[1].displacement;
  oceanMaterial.uniforms.displacement2.value = cascades[2].displacement;
  oceanMaterial.uniforms.derivatives0.value = cascades[0].derivatives.texture;
  oceanMaterial.uniforms.derivatives1.value = cascades[1].derivatives.texture;
  oceanMaterial.uniforms.derivatives2.value = cascades[2].derivatives.texture;
  oceanMaterial.uniforms.uTime.value = elapsed;
  oceanMaterial.uniforms.uDebugMode.value = debugValue;

  if (seafloorMaterial) seafloorMaterial.uniforms.uTime.value = elapsed;
  if (compositeMaterial) {
    compositeMaterial.uniforms.uDisplacement.value = cascades[0].displacement;
    compositeMaterial.uniforms.uTime.value = elapsed;
    compositeMaterial.uniforms.uDebugMode.value = debugValue;
    if (camera) {
      compositeMaterial.uniforms.uCameraPosition.value.copy(camera.position);
      compositeMaterial.uniforms.uCameraNear.value = camera.near;
      compositeMaterial.uniforms.uCameraFar.value = camera.far;
    }
  }
}

// ============================================================================
// AAA Spectral Cascade Ocean Surface & Sky Backdrop (GLSL3 + FFT Cascades)
// Ported from spectral-cascade-ocean (above water) + abyssal-garden W_SURF (underwater)
// ============================================================================
function smoothStep01(value) {
  return value * value * (3 - 2 * value);
}

function createRandomField(size, seed) {
  const values = new Float32Array(size * size);
  let state = seed >>> 0;
  for (let index = 0; index < values.length; index += 1) {
    state = Math.imul(1664525, state) + 1013904223;
    values[index] = (state >>> 0) / 4294967296;
  }
  return values;
}

function samplePeriodic(field, size, u, v, frequency) {
  const x = u * frequency;
  const y = v * frequency;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = smoothStep01(x - x0);
  const ty = smoothStep01(y - y0);
  const sample = (ix, iy) => {
    const wrappedX = ((ix % frequency) + frequency) % frequency;
    const wrappedY = ((iy % frequency) + frequency) % frequency;
    return field[wrappedY * size + wrappedX];
  };
  return THREE.MathUtils.lerp(
    THREE.MathUtils.lerp(sample(x0, y0), sample(x0 + 1, y0), tx),
    THREE.MathUtils.lerp(sample(x0, y0 + 1), sample(x0 + 1, y0 + 1), tx),
    ty
  );
}

function periodicFbm(field, size, u, v) {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 4;
  for (let octave = 0; octave < 4; octave += 1) {
    value += samplePeriodic(field, size, u, v, frequency) * amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return value / 0.9375;
}

export function createOceanDetailTexture(size = 512, seed = 0x1f2e3d4c) {
  const field = createRandomField(size, seed);
  const data = new Uint8Array(size * size * 4);
  const pixel = 1 / size;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const v = y / size;
      const height = periodicFbm(field, size, u, v);
      const dx =
        periodicFbm(field, size, u + pixel, v) -
        periodicFbm(field, size, u - pixel, v);
      const dy =
        periodicFbm(field, size, u, v + pixel) -
        periodicFbm(field, size, u, v - pixel);
      const fine = periodicFbm(field, size, (u * 2) % 1, (v * 2) % 1);
      const offset = (y * size + x) * 4;
      data[offset] = Math.round(THREE.MathUtils.clamp(0.5 - dx * 1.5, 0, 1) * 255);
      data[offset + 1] = Math.round(THREE.MathUtils.clamp(0.5 - dy * 1.5, 0, 1) * 255);
      data[offset + 2] = Math.round(height * 255);
      data[offset + 3] = Math.round(fine * 255);
    }
  }

  const texture = new THREE.DataTexture(
    data,
    size,
    size,
    THREE.RGBAFormat,
    THREE.UnsignedByteType
  );
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

const SUNNY_SKY_GLSL = /* glsl */ `
  float skyHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float skyNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = skyHash(i);
    float b = skyHash(i + vec2(1.0, 0.0));
    float c = skyHash(i + vec2(0.0, 1.0));
    float d = skyHash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float skyFbm(vec2 p) {
    float s = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      s += a * skyNoise(p);
      p = rot * p * 2.04 + vec2(17.1, 31.3);
      a *= 0.5;
    }
    return s;
  }
  vec3 coastalSkyRadiance(vec3 direction) {
    vec3 dir = normalize(direction);
    // ---- 1. Linear-space tropical sunny sky colors (100% preserved at uStorm = 0) ----
    vec3 sunnySky = vec3(0.0);
    if (uStorm < 0.995) {
      vec3 horizonColor = vec3(0.18, 0.52, 0.86);
      vec3 midSkyColor  = vec3(0.045, 0.24, 0.68);
      vec3 zenithColor  = vec3(0.012, 0.09, 0.42);
      vec3 sunColor     = vec3(1.00, 0.92, 0.76);
      float h = max(dir.y, 0.0);
      vec3 gradient = mix(horizonColor, midSkyColor, smoothstep(0.0, 0.18, h));
      gradient = mix(gradient, zenithColor, smoothstep(0.16, 0.65, h));

      float sunAlignment = max(dot(dir, uAirSunDir), 0.0);
      vec3 disc = sunColor * smoothstep(0.9992, 0.9999, sunAlignment) * 12.0;
      vec3 innerGlow = sunColor * pow(sunAlignment, 64.0) * 0.65;
      vec3 halo = vec3(0.95, 0.82, 0.62) * pow(sunAlignment, 8.0) * 0.14;
      sunnySky = gradient + disc + innerGlow + halo;

      if (dir.y > 0.04) {
        vec2 cloudUv = dir.xz / (dir.y + 0.22) * 0.85 + vec2(uTime * 0.003, uTime * 0.0015);
        float c1 = skyFbm(cloudUv * 1.15);
        float c2 = skyFbm(cloudUv * 2.4 + vec2(3.7, -1.9));
        float wisps = smoothstep(0.66, 0.88, c1 * 0.72 + c2 * 0.28) * smoothstep(0.04, 0.26, dir.y);
        vec3 cloudCol = mix(vec3(0.62, 0.76, 0.92), sunColor * 0.85, 0.40 + 0.40 * pow(sunAlignment, 3.0));
        sunnySky = mix(sunnySky, cloudCol, wisps * 0.22);
      }
    }

    if (uStorm < 0.002) return sunnySky;

    // ---- 2. Storm Passage Dramatic Brooding Sky Vault: Ink-Black Cumulonimbus + Tight Silver Cloudbreak Shafts + Lightning ----
    float hS = max(dir.y, 0.0);
    vec3 stormHoriz = vec3(0.018, 0.032, 0.048);
    vec3 stormMid   = vec3(0.006, 0.012, 0.022);
    vec3 stormZen   = vec3(0.002, 0.004, 0.009);
    vec3 stormSky   = mix(stormHoriz, stormMid, smoothstep(0.0, 0.22, hS));
    stormSky = mix(stormSky, stormZen, smoothstep(0.18, 0.65, hS));

    // Tight dramatic upper-right storm cloudbreak piercing the ink-black storm deck!
    vec3 stormBreakDir = normalize(vec3(0.36, 0.28, 0.89));
    float breakDot = max(dot(dir, stormBreakDir), 0.0);
    float riftGlow = pow(breakDot, 16.0) * 0.68 + pow(breakDot, 54.0) * 0.95;
    vec3 silverBreakCol = vec3(0.32, 0.50, 0.72);
    stormSky += silverBreakCol * riftGlow;

    // Multi-octave sculpted dark brooding storm cumulonimbus clouds with silver backlit torn rims!
    if (dir.y > -0.02) {
      float projY = max(dir.y, 0.02) + 0.16;
      vec2 windDrift = vec2(uTime * 0.018, uTime * 0.011);
      vec2 cuv = dir.xz / projY * 1.08 + windDrift;
      float warp = skyFbm(cuv * 0.92 + vec2(4.2, -2.1));
      float cloudBase = skyFbm(cuv * 1.48 + vec2(warp * 0.95, -warp * 0.65));
      float cloudDetail = skyFbm(cuv * 3.4 - windDrift * 1.4);
      float density = cloudBase * 0.70 + cloudDetail * 0.30;

      // Carve crisp radiant opening ONLY right at the upper-right silver cloudbreak!
      float riftHole = pow(breakDot, 22.0);
      float cloudCover = smoothstep(0.22, 0.72, density - riftHole * 0.62) * smoothstep(-0.02, 0.09, dir.y);

      // Dramatic silver-blue backlit rim right along torn cloud edges facing the rift
      float rimEdge = smoothstep(0.26, 0.50, density) * (1.0 - smoothstep(0.50, 0.74, density));
      float silverRim = rimEdge * (0.06 + 1.45 * pow(breakDot, 6.5));

      vec3 cloudShadow = vec3(0.0025, 0.005, 0.010);
      vec3 cloudMid    = vec3(0.014, 0.024, 0.038);
      vec3 cloudLit    = vec3(0.28, 0.44, 0.64);
      vec3 cCol = mix(cloudShadow, cloudMid, smoothstep(0.34, 0.76, cloudDetail));
      cCol += cloudLit * silverRim;
      // Soft ambient cloud-sheet illumination when lightning strikes!
      vec3 boltDir = normalize(vec3(-0.22, 0.28, 0.93));
      float boltProx = pow(max(dot(dir, boltDir), 0.0), 4.0);
      cCol += vec3(0.42, 0.58, 0.88) * uLightning * (0.28 + 1.15 * boltProx) * (0.35 + 0.65 * rimEdge);
      stormSky = mix(stormSky, cCol, cloudCover * 0.96);

      // Iconic diagonal silver crepuscular god-ray shafts streaming downward from the torn cloudbreak!
      vec2 toRift = dir.xz / (dir.y + 0.34) - stormBreakDir.xz / (stormBreakDir.y + 0.34);
      float rayAng = atan(toRift.y, toRift.x);
      float rayDown = (1.0 - smoothstep(0.02, 0.28, dir.y - stormBreakDir.y + 0.12)) * smoothstep(0.01, 0.10, dir.y);
      float shafts = pow(0.5 + 0.5 * sin(rayAng * 16.0 + skyNoise(vec2(rayAng * 3.5, uTime * 0.10)) * 2.4), 3.2);
      float shaftMask = exp(-length(toRift) * 2.35) * rayDown * (0.25 + 0.75 * shafts);
      stormSky += vec3(0.26, 0.44, 0.64) * shaftMask * 0.46;

      // Occasional distant jagged lightning bolt piercing dark cloud base
      if (uLightning > 0.12) {
        float bAz = dir.x * 0.92 + dir.z * 0.36;
        float zig = sin(dir.y * 54.0 + floor(uTime * 3.0) * 7.1) * 0.014 + sin(dir.y * 128.0) * 0.006;
        float boltCore = exp(-abs(bAz - 0.18 + zig) * 280.0) * smoothstep(0.01, 0.04, dir.y) * (1.0 - smoothstep(0.26, 0.40, dir.y)) * step(0.0, dir.z);
        stormSky += vec3(0.75, 0.88, 1.30) * boltCore * uLightning * 3.2;
      }
    }

    // Moody dark sea-spray horizon mist band (never washed-out bright grey!)
    float horizMist = exp(-hS * 16.0);
    stormSky = mix(stormSky, vec3(0.022, 0.040, 0.058) + vec3(0.10, 0.16, 0.24) * uLightning, horizMist * 0.55);

    return mix(sunnySky, stormSky, uStorm);
  }
`;

export function createAbyssalSurfaceMaterial(sharedUniforms, mediumGlsl, patchLengths = [180, 28, 6]) {
  const extraUniforms = {
    displacement0: { value: null },
    displacement1: { value: null },
    displacement2: { value: null },
    derivatives0: { value: null },
    derivatives1: { value: null },
    derivatives2: { value: null },
    uPatchLengths: { value: new THREE.Vector3(patchLengths[0], patchLengths[1], patchLengths[2]) },
    uFoamTexture: { value: null },
    detailTexture: { value: createOceanDetailTexture(512) },
  };

  const vs = /* glsl */ `
    precision highp float;
    uniform sampler2D displacement0;
    uniform sampler2D displacement1;
    uniform sampler2D displacement2;
    uniform vec3 uPatchLengths;

    ${mediumGlsl}
    ${STORM_WAVE_GLSL}

    out vec3 vWPos;
    out vec2 vBaseXZ;
    out vec2 vWakeSlope;
    out float vWhaleFoam;
    out float vHeight;
    out float vFoamHist;
    out float vStormFoam;
    out vec4 vClipPos;

    const float PIXEL_ANGLE = 0.001;

    vec4 sampleDisplacement(sampler2D map, vec2 xz, float lengthScale) {
      return texture(map, fract(xz / lengthScale));
    }

    void addWake(vec2 xz, vec4 wk, inout float dy, inout vec2 slope, inout float wf) {
      if (wk.w <= 0.01) return;
      vec2 dvec = xz - wk.xz;
      float d = length(dvec);
      if (d > 52.0) return;
      vec2 rdir = d > 0.05 ? dvec / d : vec2(1.0, 0.0);
      float env = exp(-d * 0.068) * wk.w;
      float ring = sin(d * 1.15 - uTime * 3.8);
      float dRing = cos(d * 1.15 - uTime * 3.8) * 1.15;
      dy += env * ring * 0.34;
      slope += rdir * (env * dRing * 0.34);
      wf += exp(-d * 0.11) * smoothstep(0.12, 0.85, 0.5 + 0.5 * sin(d * 1.45 - uTime * 4.4)) * wk.w;
    }

    void main() {
      vec3 baseW = (modelMatrix * vec4(position, 1.0)).xyz;
      vec2 oceanPos = baseW.xz;

      // Pixel-footprint Spectral LOD on vertex displacement (submerged-snell-ocean/source/ocean-material.ts)
      float vertexDist = length(uCamPos - baseW);
      float vertexGap = max(abs(uCamPos.y - uWaveHeight), 0.5);
      float vertexFootprint = (vertexDist * vertexDist * PIXEL_ANGLE) / vertexGap;
      float farEdgeKeep = 1.0 - smoothstep(185.0, 235.0, vertexDist);
      float stormFarKeep = 1.0 - smoothstep(260.0, 620.0, vertexDist);

      float keep0 = (1.0 - smoothstep(2.5, 5.5, vertexFootprint)) * farEdgeKeep;
      float keep1 = (1.0 - smoothstep(0.35, 1.2, vertexFootprint)) * farEdgeKeep;
      float keep2 = (1.0 - smoothstep(0.10, 0.40, vertexFootprint)) * farEdgeKeep;

      vec4 d0 = sampleDisplacement(displacement0, oceanPos, uPatchLengths.x);
      vec4 d1 = sampleDisplacement(displacement1, oceanPos, uPatchLengths.y);
      vec4 d2 = sampleDisplacement(displacement2, oceanPos, uPatchLengths.z);

      // Shelter the northern island creek & waterfall plunge pool from heavy open-ocean swells
      float crkNorth = 1.0 - smoothstep(-132.0, -106.0, oceanPos.y);
      float crkLat = 1.0 - smoothstep(22.0, 56.0, abs(oceanPos.x));
      float crkCalm = crkNorth * crkLat;
      float swellScale = mix(1.0, 0.14, crkCalm);

      vec3 displacement = (d0.xyz * keep0 + d1.xyz * keep1 + d2.xyz * keep2) * swellScale;

      // Synchronized Storm Passage 8-octave directional Gerstner swells + Rogue Waves!
      float stormFoam = 0.0;
      if (uStorm > 0.001 || uRogueParam.w > 0.005) {
        StormWaveSample sw = evalStormWaves(oceanPos, uTime, uStorm, uRogueWave, uRogueParam, smoothstep(80.0, 320.0, vertexDist));
        displacement += sw.disp * stormFarKeep;
        stormFoam = sw.foam * stormFarKeep;
      }

      // Concentric waterfall splash waves radiating across the plunge pool surface
      vec2 wfVec = oceanPos - vec2(0.3, -160.7);
      float wfDist = length(wfVec);
      if (wfDist < 34.0) {
        float wfEnv = exp(-wfDist * 0.095) * (1.0 - smoothstep(12.0, 34.0, wfDist));
        float wfWave = sin(wfDist * 2.55 - uTime * 5.8);
        displacement.y += wfWave * wfEnv * 0.12;
      }

      // Live GPU 2D Wave-Equation Heightfield displacement (interactive-pool-volume + Gerstner crest pinch)
      vec2 ruv = (oceanPos - uRippleCenter) / max(uRippleSize, 1.0) + 0.5;
      if (ruv.x > 0.02 && ruv.x < 0.98 && ruv.y > 0.02 && ruv.y < 0.98) {
        vec2 rEdge = min(ruv, 1.0 - ruv);
        float rMask = smoothstep(0.02, 0.10, min(rEdge.x, rEdge.y));
        vec4 rSam = textureLod(uRippleTex, ruv, 0.0);
        displacement.y += rSam.r * 1.05 * rMask * keep1;
        displacement.xz -= clamp(rSam.gb, vec2(-1.2), vec2(1.2)) * 0.24 * rMask * keep1;
      }

      float wakeDy = 0.0;
      vec2 wakeSlope = vec2(0.0);
      float whaleFoam = 0.0;
      addWake(oceanPos, uWhaleWake0, wakeDy, wakeSlope, whaleFoam);
      addWake(oceanPos, uWhaleWake1, wakeDy, wakeSlope, whaleFoam);

      // Expedition Vessel bow-wave & Kelvin V-wake displacement + churning stern prop wash!
      vec2 toBoat = oceanPos - uBoatPos.xz;
      if (dot(toBoat, toBoat) < 3600.0) {
        vec2 bFwd = normalize(uBoatFwd.xz + vec2(1e-5, 0.0));
        vec2 bRgt = vec2(-bFwd.y, bFwd.x);
        float bz = dot(toBoat, bFwd); // + ahead of bow, - behind stern
        float bx = dot(toBoat, bRgt); // lateral offset from hull centerline
        float spd = clamp(uBoatLight.w, 0.0, 14.0);
        float activeWake = clamp(spd * 0.22 + uStorm * 0.65, 0.0, 1.35);

        // Bow pressure wave crest hugging the flared bow (+5.2m) & delicate tight waterline foam
        float hullRing = exp(-pow(max(0.0, abs(bx) - 1.75) / 1.15, 2.0) - pow(max(0.0, abs(bz) - 5.1) / 1.65, 2.0));
        float bowCrest = exp(-pow((bz - 5.0) / 1.9, 2.0) - pow(bx / 2.4, 2.0)) * (0.20 + 0.42 * activeWake);
        wakeDy += bowCrest * 0.36;

        // Classic Kelvin V-Wake arms flaring ~20 degrees behind stern
        if (bz < 4.5 && bz > -44.0) {
          float distBack = max(0.0, 4.5 - bz);
          float armX = 1.65 + distBack * 0.35;
          float armEnv = exp(-distBack * 0.068) * exp(-pow((abs(bx) - armX) / (0.85 + distBack * 0.055), 2.0));
          float armWave = sin(distBack * 1.25 - uTime * (3.8 + spd * 0.45));
          wakeDy += armEnv * armWave * 0.28 * activeWake;
          whaleFoam += armEnv * (0.45 + 0.55 * armWave) * activeWake * 0.48;

          // Tight turbulent aerated prop-wash whitewater behind transom (bz < -4.8)
          float sternDist = max(0.0, -4.8 - bz);
          float propEnv = (1.0 - smoothstep(-5.8, -4.5, bz)) * exp(-sternDist * 0.105) * exp(-pow(bx / (1.15 + sternDist * 0.065), 2.0));
          whaleFoam += propEnv * (0.22 + 0.42 * activeWake);
        }
        whaleFoam += hullRing * (0.10 + 0.30 * uStorm + 0.16 * activeWake);
      }

      displacement.y += uWaveHeight + wakeDy * farEdgeKeep;

      vec3 wp = baseW + displacement;
      vWPos = wp;
      vBaseXZ = oceanPos;
      vWakeSlope = wakeSlope * farEdgeKeep;
      vWhaleFoam = whaleFoam * farEdgeKeep;
      vHeight = displacement.y - uWaveHeight;
      vFoamHist = min(d0.w > 0.001 ? d0.w : 1.0, d1.w > 0.001 ? d1.w : 1.0);
      vStormFoam = stormFoam;
      vClipPos = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      gl_Position = vClipPos;
    }
  `;

  const fs = /* glsl */ `
    precision highp float;
    precision highp sampler3D;

    uniform sampler2D displacement0;
    uniform sampler2D displacement1;
    uniform sampler2D displacement2;
    uniform sampler2D derivatives0;
    uniform sampler2D derivatives1;
    uniform sampler2D derivatives2;
    uniform vec3 uPatchLengths;
    uniform sampler2D detailTexture;

    ${mediumGlsl}
    ${SUNNY_SKY_GLSL}
    ${STORM_WAVE_GLSL}

    in vec3 vWPos;
    in vec2 vBaseXZ;
    in vec2 vWakeSlope;
    in float vWhaleFoam;
    in float vHeight;
    in float vFoamHist;
    in float vStormFoam;
    in vec4 vClipPos;

    layout(location = 0) out vec4 fragColor;

    const float AIR_IOR = 1.0;
    const float WATER_IOR = 1.3335;
    const float PIXEL_ANGLE = 0.001;
    const float PI = 3.14159265359;

    // Beer-Lambert absorption + scattering coefficients (photoreal-water.js & submerged-snell-ocean)
    const vec3 SIG_A = vec3(0.24, 0.048, 0.036);
    const vec3 SIG_S = vec3(0.022, 0.048, 0.064);
    const vec3 SIG_T = SIG_A + SIG_S;
    const vec3 AQUATIC_AMBIENT_DOWN = vec3(0.010, 0.085, 0.165);
    const vec3 AQUATIC_AMBIENT_UP   = vec3(0.065, 0.310, 0.390);
    const vec3 SSS_TINT             = vec3(0.035, 0.240, 0.280);

    // Cubic B-spline filtering in 4 bilinear taps (photoreal-water.js line 349): C2 smooth wave slopes
    vec4 texBS(sampler2D t, vec2 uv) {
      vec2 ts = vec2(textureSize(t, 0));
      vec2 p = fract(uv) * ts - 0.5;
      vec2 f = fract(p);
      p = floor(p);
      vec2 f2 = f * f;
      vec2 f3 = f2 * f;
      vec2 w0 = (-f3 + 3.0 * f2 - 3.0 * f + 1.0) / 6.0;
      vec2 w1 = (3.0 * f3 - 6.0 * f2 + 4.0) / 6.0;
      vec2 w2 = (-3.0 * f3 + 3.0 * f2 + 3.0 * f + 1.0) / 6.0;
      vec2 w3 = f3 / 6.0;
      vec2 g0 = w0 + w1;
      vec2 g1 = w2 + w3;
      vec2 h0 = (w1 / g0 - 0.5 + p) / ts;
      vec2 h1 = (w3 / g1 + 1.5 + p) / ts;
      return (texture(t, vec2(h0.x, h0.y)) * g0.x + texture(t, vec2(h1.x, h0.y)) * g1.x) * g0.y
           + (texture(t, vec2(h0.x, h1.y)) * g0.x + texture(t, vec2(h1.x, h1.y)) * g1.x) * g1.y;
    }

    // Exact unpolarised dielectric Fresnel with fwidth-filtered critical angle (submerged-snell-ocean)
    // Returns vec3(fresnelReflectance, canTransmitMask, cosTransmitted)
    vec3 dielectricFresnel(float cosIncident, float etaI, float etaT) {
      float ci = clamp(cosIncident, 0.0, 1.0);
      float etaRatio = etaI / etaT;
      float sinTransmitted2 = etaRatio * etaRatio * (1.0 - ci * ci);
      float criticalWidth = clamp(fwidth(sinTransmitted2) * 1.5, 0.001, 0.05);
      float canTransmit = 1.0 - smoothstep(1.0 - criticalWidth, 1.0 + criticalWidth, sinTransmitted2);
      float cosTransmitted = sqrt(max(0.0, 1.0 - sinTransmitted2));
      float rs = (etaI * ci - etaT * cosTransmitted) / max(etaI * ci + etaT * cosTransmitted, 1e-4);
      float rp = (etaT * ci - etaI * cosTransmitted) / max(etaT * ci + etaI * cosTransmitted, 1e-4);
      return vec3(0.5 * (rs * rs + rp * rp), canTransmit, cosTransmitted);
    }

    vec3 reconstructWorldPos(vec2 uv, float depth01) {
      vec4 ndc = vec4(uv * 2.0 - 1.0, depth01 * 2.0 - 1.0, 1.0);
      vec4 viewPos = uInvProjMatrix * ndc;
      viewPos /= max(viewPos.w, 1e-5);
      return (uCameraWorldMatrix * viewPos).xyz;
    }

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    float canopyNoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
        mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    // Procedural sunlit Okinawan subtropical forest canopy seen refracted through Snell's window in the creek
    vec3 evalCreekCanopy(vec3 dir, vec2 xz, vec3 skyCol) {
      float tUp = max(dir.y, 0.16);
      vec2 proj = xz * 0.14 + (dir.xz / tUp) * 1.65;
      float n1 = canopyNoise(proj * 1.15 + vec2(0.0, uTime * 0.025));
      float n2 = canopyNoise(proj * 3.1 + vec2(uTime * 0.04, -uTime * 0.03));
      float n3 = canopyNoise(proj * 7.8 + vec2(-uTime * 0.05, uTime * 0.04));
      float n4 = canopyNoise(proj * 16.0);
      float leaves = n1 * 0.44 + n2 * 0.32 + n3 * 0.16 + n4 * 0.08;

      // Dense lush canopy overhanging banks, dappled sky openings above center of plunge pool
      float bankShade = smoothstep(1.5, 13.5, abs(xz.x - creekCenterX(xz.y)));
      float cover = smoothstep(0.30 - bankShade * 0.14, 0.60 - bankShade * 0.08, leaves);

      vec3 deepFoliage = vec3(0.02, 0.15, 0.08);
      vec3 sunlitLeaf = vec3(0.11, 0.42, 0.15);
      vec3 limeBacklit = vec3(0.36, 0.72, 0.22);
      vec3 leafCol = mix(deepFoliage, sunlitLeaf, smoothstep(0.28, 0.72, n2));
      leafCol = mix(leafCol, limeBacklit, smoothstep(0.58, 0.88, n3) * 0.65);

      float skyGap = smoothstep(0.58, 0.82, 1.0 - leaves + (1.0 - bankShade) * 0.14);
      vec3 brightSky = mix(skyCol * 0.85, vec3(0.88, 1.02, 1.02), 0.62);
      return mix(brightSky, leafCol, cover * (1.0 - skyGap * 0.78));
    }

    void main() {
      vec2 screenUv = clamp((vClipPos.xy / max(vClipPos.w, 1e-4)) * 0.5 + 0.5, vec2(0.001), vec2(0.999));

      // Pixel-footprint Spectral LOD (submerged-snell-ocean/source/ocean-material.ts lines 285-295)
      vec3 toCam = uCamPos - vWPos;
      float distCam = max(length(toCam), 1e-4);
      vec3 viewDir = toCam / distCam;
      vec3 incident = -viewDir;

      float heightGap = max(abs(uCamPos.y - vWPos.y), 0.5);
      float pixelFootprint = (distCam * distCam * PIXEL_ANGLE) / heightGap;
      float farEdgeKeep = 1.0 - smoothstep(190.0, 235.0, distCam);

      float keep0Above = (1.0 - smoothstep(2.5, 5.5, pixelFootprint)) * farEdgeKeep;
      float keep1 = (1.0 - smoothstep(0.35, 1.2, pixelFootprint)) * farEdgeKeep;
      float keep2 = (1.0 - smoothstep(0.10, 0.40, pixelFootprint)) * farEdgeKeep;
      float distanceFade = smoothstep(5.0, 16.0, pixelFootprint);

      // Cubic B-spline filtered cascade derivatives (photoreal-water.js)
      vec4 dr0 = texBS(derivatives0, vBaseXZ / uPatchLengths.x) * farEdgeKeep;
      vec4 dr1 = texBS(derivatives1, vBaseXZ / uPatchLengths.y) * keep1;
      vec4 dr2 = texBS(derivatives2, vBaseXZ / uPatchLengths.z) * keep2;

      // 5-step iterative coordinate refinement on interactive wave heightfield (interactive-pool-volume lines 814-821)
      vec2 ripSlope = vec2(0.0);
      float ripCurv = 0.0;
      vec2 ruv = (vBaseXZ - uRippleCenter) / max(uRippleSize, 1.0) + 0.5;
      if (ruv.x > 0.02 && ruv.x < 0.98 && ruv.y > 0.02 && ruv.y < 0.98) {
        vec2 coord = ruv;
        vec4 rInfo = texture(uRippleTex, coord);
        for (int i = 0; i < 5; i++) {
          coord = clamp(coord + rInfo.gb * 0.0042, 0.02, 0.98);
          rInfo = texture(uRippleTex, coord);
        }
        vec2 rEdge = min(ruv, 1.0 - ruv);
        float rMask = smoothstep(0.02, 0.10, min(rEdge.x, rEdge.y));
        ripSlope = clamp(rInfo.gb, vec2(-1.45), vec2(1.45)) * 1.15 * rMask * keep1;
        ripCurv = clamp(-rInfo.a * 0.35 + length(ripSlope) * 0.85, 0.0, 1.5) * rMask * keep1;
      }

      // Fold-aware wave normal (submerged-snell-ocean lines 323-338)
      float crkSurf = creekFactor(vWPos);
      vec4 totalDer = (dr0 + dr1 + dr2) * mix(1.0, 0.28, crkSurf);
      vec2 baseSlope = vec2(
        totalDer.x / max(0.18, 1.0 + totalDer.z),
        totalDer.y / max(0.18, 1.0 + totalDer.w)
      ) + vWakeSlope + ripSlope;

      // Exact analytic storm Gerstner wave normal & crest foam
      float stormWaveFoam = vStormFoam;
      vec2 stormSlope = vec2(0.0);
      if (uStorm > 0.001 || uRogueParam.w > 0.005) {
        float stormFarKeep = 1.0 - smoothstep(240.0, 620.0, distCam);
        StormWaveSample swF = evalStormWaves(vBaseXZ, uTime, uStorm, uRogueWave, uRogueParam, smoothstep(80.0, 320.0, distCam));
        stormSlope = swF.slope * stormFarKeep;
        stormWaveFoam = max(stormWaveFoam, swF.foam * stormFarKeep);
        baseSlope += stormSlope;
      }

      // Concentric waterfall impact rings & creek downstream ripples
      vec2 wfDvec = vWPos.xz - vec2(0.3, -160.7);
      float wfR = length(wfDvec);
      float wfFoam = 0.0;
      if (crkSurf > 0.01) {
        vec2 wfDir = wfR > 0.08 ? (wfDvec / wfR) : vec2(0.0, 1.0);
        float ringEnv = exp(-wfR * 0.042) * smoothstep(46.0, 14.0, wfR);
        float ringSlope = cos(wfR * 2.85 - uTime * 5.6) * 0.52 * ringEnv
                        + cos(wfR * 5.7 - uTime * 9.0) * 0.20 * ringEnv;
        vec2 streamMicro = (texture(uWaterTex, vWPos.xz * 0.24 + vec2(0.0, -uTime * 0.18)).ba) * 0.28 * crkSurf;
        baseSlope += wfDir * ringSlope + streamMicro;
        wfFoam = exp(-wfR * 0.22) * 1.45 + exp(-abs(wfR - 5.2) * 0.55) * 0.32;
      }
      vec3 upNormal = normalize(vec3(-baseSlope.x, 1.0, -baseSlope.y));

      float uwCam = 1.0 - smoothstep(uCamWaveY - 0.14, uCamWaveY + 0.14, uCamPos.y);

      // ---- 1. UNDERWATER VIEW: True Snell's Window + Upwelling TIR + Abyssal Medium ----
      // (Combines submerged-snell-ocean/source/ocean-material.ts & interactive-pool-volume)
      vec3 underCol = vec3(0.0);
      if (uwCam > 0.001) {
        float fl = ss(230.0, 55.0, distCam);
        vec2 sCaus = (
          texture(uWaterTex, vWPos.xz / 13.0).ba * mix(0.65, 0.30, crkSurf) +
          texture(uWaterTex, vWPos.zx / 4.7 + 0.2).ba * mix(0.45, 0.28, crkSurf) +
          baseSlope * mix(0.85, 1.35, crkSurf)
        ) * fl;
        vec3 nUw = normalize(vec3(-sCaus.x * 0.82, -1.0, -sCaus.y * 0.82));

        // Exact dielectric Fresnel for water -> air (submerged-snell-ocean line 447)
        float belowNoV = max(dot(viewDir, nUw), 0.001);
        vec3 belowFresnel = dielectricFresnel(belowNoV, WATER_IOR, AIR_IOR);
        float interfaceFresnel = belowFresnel.x;
        float insideWindow = belowFresnel.y;
        float cosTransmitted = belowFresnel.z;
        float interfaceTransmission = insideWindow * (1.0 - interfaceFresnel);

        vec3 belowRefracted = refract(incident, nUw, WATER_IOR / AIR_IOR);
        belowRefracted.y = max(belowRefracted.y, 0.01);
        vec3 skyThrough = coastalSkyRadiance(normalize(belowRefracted)) * 1.15;

        // Refracted lush Okinawan forest canopy + sunlit sky gaps overhead inside the creek
        if (crkSurf > 0.01) {
          vec3 canopyCol = evalCreekCanopy(normalize(belowRefracted), vWPos.xz, skyThrough);
          skyThrough = mix(skyThrough, canopyCol, crkSurf * 0.92);
        }

        // Forward-refracted above-water silhouettes (seabirds, breaching whale fluke/spout) through Snell's window
        vec2 snellUv = clamp(screenUv + nUw.xz * 0.045 * insideWindow, vec2(0.002), vec2(0.998));
        float snellDepth = texture(uRefractDepth, snellUv).r;
        if (snellDepth < 0.9999) {
          vec3 snellWorld = reconstructWorldPos(snellUv, snellDepth);
          if (snellWorld.y > vWPos.y + 0.18) {
            vec3 airObjCol = texture(uRefractTex, snellUv).rgb;
            float airMix = smoothstep(0.18, 0.55, snellWorld.y - vWPos.y);
            skyThrough = mix(skyThrough, airObjCol, airMix * 0.88);
          }
        }

        // Energy-conserving angular-stretch-broadened solar window glint (submerged-snell-ocean lines 858-873)
        float snellStretch = max(1.0, (WATER_IOR / AIR_IOR) * belowNoV / max(cosTransmitted, 0.04));
        float normalTilt = max(length(dFdx(nUw)), length(dFdy(nUw)));
        float transmittedSpread = (snellStretch - 1.0) * normalTilt * 0.5;
        float glintExp = clamp(1.0 / (1.0 / 650.0 + transmittedSpread * transmittedSpread), 16.0, 650.0);
        float sd = max(dot(normalize(belowRefracted), uSunDir), 0.0);
        vec3 windowGlint = vec3(1.0, 0.95, 0.85) * (
          pow(sd, glintExp) * (glintExp * (14.0 / 650.0)) +
          pow(sd, 48.0) * 1.15
        );

        vec3 transmittedScene = skyThrough + windowGlint;

        // Outside the critical angle (~48.6 deg): Total Internal Reflection (TIR) of upwelling water light
        float z = zone(vWPos);
        vec3 R = reflect(incident, nUw);
        vec3 crestLight = normalize(-uSunDir + nUw * 0.4);
        float crestScatter = pow(max(dot(viewDir, crestLight), 0.0), 4.5) * smoothstep(-0.15, 0.65, vHeight);
        vec3 tirBody = fogIn(vWPos, R, 240.0, z * 0.25, uSunDir) * 0.96 + SSS_TINT * crestScatter * 0.38;

        vec3 c = mix(tirBody, transmittedScene, interfaceTransmission);
        if (wfFoam > 0.02) {
          c = mix(c, vec3(0.76, 1.06, 1.04), clamp(wfFoam * 0.65, 0.0, 0.88));
        }
        // Boiling aerated whitewater ceiling overhead when diving beneath a raging storm!
        if (uStorm > 0.01 && stormWaveFoam > 0.05) {
          float uwBubble = texture(detailTexture, vBaseXZ * 0.42 + vec2(uTime * 0.05, uTime * 0.03)).b;
          float stormBoil = clamp(stormWaveFoam * 0.72 * (0.45 + 0.55 * uwBubble), 0.0, 0.78) * uStorm;
          c = mix(c, vec3(0.32, 0.48, 0.56) * (0.65 + 0.85 * uLightning), stormBoil);
        }
        underCol = fog(c, vWPos, z);
      }

      // ---- 2. ABOVE-WATER VIEW: Photoreal Refracted Underwater Volume + Spectral Ocean + Storm Passage ----
      vec3 aboveCol = vec3(0.0);
      if (uwCam < 0.999) {
        // Amplify fine FFT wave facets during Storm Mode so every 5m swell glistens with hyper-detailed liquid chops!
        vec4 aboveDer = (dr0 * keep0Above + dr1 * (1.0 + uStorm * 1.55) + dr2 * (1.0 + uStorm * 2.1)) * mix(1.0, 0.22, crkSurf);
        vec2 aboveSlope = vec2(
          aboveDer.x / max(0.18, 1.0 + aboveDer.z),
          aboveDer.y / max(0.18, 1.0 + aboveDer.w)
        ) + vWakeSlope + ripSlope + stormSlope;
        if (crkSurf > 0.01) {
          vec2 wfDir2 = wfR > 0.08 ? (wfDvec / wfR) : vec2(0.0, 1.0);
          float ringEnv2 = exp(-wfR * 0.055) * (1.0 - smoothstep(12.0, 42.0, wfR));
          aboveSlope += wfDir2 * (cos(wfR * 2.55 - uTime * 5.8) * 0.34 * ringEnv2);
        }
        vec3 aboveNormal = normalize(vec3(-aboveSlope.x, 1.0, -aboveSlope.y));

        // Two advected capillary bands gated by pixel footprint (hyper-crisp storm wind-whipped micro-facets!)
        float windMult = 1.0 + uStorm * 3.4;
        vec2 detailA = texture(detailTexture, vBaseXZ * 0.085 + vec2(uTime * 0.009 * windMult, uTime * 0.006 * windMult)).rg * 2.0 - 1.0;
        vec2 detailB = texture(detailTexture, vBaseXZ * 0.26 + vec2(-uTime * 0.015 * windMult, uTime * 0.011 * windMult)).rg * 2.0 - 1.0;
        float detailKeepA = (1.0 - smoothstep(0.025, 0.18, pixelFootprint)) * farEdgeKeep;
        float detailKeepB = (1.0 - smoothstep(0.008, 0.065, pixelFootprint)) * farEdgeKeep;
        vec2 capSlope = detailA * detailKeepA + detailB * detailKeepB * 0.55;
        aboveNormal = normalize(mix(
          aboveNormal + vec3(capSlope.x, 0.0, capSlope.y) * mix(0.055, 0.24, uStorm),
          vec3(0.0, 1.0, 0.0),
          distanceFade
        ));

        float aboveNoV = max(dot(aboveNormal, viewDir), 0.002);
        vec3 aboveFresnelRes = dielectricFresnel(aboveNoV, AIR_IOR, WATER_IOR);
        float F = aboveFresnelRes.x;

        // 2a. Reflected Sky & Horizon Radiance (naturally reflects Storm Clouds, Silver Cloudbreak & Lightning!)
        vec3 reflectedDir = reflect(incident, aboveNormal);
        reflectedDir.y = max(abs(reflectedDir.y), 0.015);
        vec3 reflection = coastalSkyRadiance(normalize(reflectedDir));

        // 2b. Refracted Underwater Scene Radiance with Beer-Lambert Extinction & Storm Emerald Crest SSS
        vec3 tr = refract(incident, aboveNormal, AIR_IOR / WATER_IOR);
        vec2 refrOffset = aboveNormal.xz * (-0.042 / max(1.0 + distCam * 0.032, 1.0)) * (1.0 - distanceFade);
        vec2 refrUv = clamp(screenUv + refrOffset, vec2(0.002), vec2(0.998));
        float refrDepth = texture(uRefractDepth, refrUv).r;
        vec3 refrWorld = reconstructWorldPos(refrUv, refrDepth);

        if (refrWorld.y > vWPos.y + 0.06) {
          refrUv = screenUv;
          refrDepth = texture(uRefractDepth, refrUv).r;
          refrWorld = reconstructWorldPos(refrUv, refrDepth);
        }

        vec3 sceneUnder = texture(uRefractTex, refrUv).rgb;
        float hasBottom = step(refrDepth, 0.9995);
        float waterPath = hasBottom > 0.5 ? clamp(length(refrWorld - vWPos), 0.25, 140.0) : 85.0;
        float depthHere = hasBottom > 0.5 ? clamp(vWPos.y - refrWorld.y, 0.2, 52.0) : 45.0;

        // In Storm Mode, churning deep North-Atlantic waters are dark & opaque (never showing bright coral reef sand underneath!)
        vec3 Tv = exp(-SIG_T * (waterPath * mix(0.12, 1.65, uStorm))) * mix(1.0, 0.04, smoothstep(0.25, 0.85, uStorm));
        vec3 activeKeyDir = normalize(mix(uAirSunDir, normalize(vec3(0.36, 0.28, 0.89)), uStorm));
        vec3 sunT = refract(-activeKeyDir, vec3(0.0, 1.0, 0.0), AIR_IOR / WATER_IOR);
        float Ts = 1.0 - dielectricFresnel(max(activeKeyDir.y, 0.05), AIR_IOR, WATER_IOR).x;
        float cosS = dot(sunT, -tr);
        const float hgG = 0.78;
        float ph = (1.0 - hgG * hgG) / (4.0 * PI * pow(max(1.0 + hgG * hgG - 2.0 * hgG * cosS, 0.05), 1.5));

        float transmittedUpness = smoothstep(-0.55, 0.65, tr.y);
        float heightMask = smoothstep(-0.35, 0.35, vHeight * keep0Above);
        vec3 stormTroughDown = vec3(0.0012, 0.0045, 0.0085);
        vec3 stormTroughUp   = vec3(0.0035, 0.0155, 0.0220);
        vec3 aqDown = mix(AQUATIC_AMBIENT_DOWN, stormTroughDown, uStorm);
        vec3 aqUp   = mix(AQUATIC_AMBIENT_UP, stormTroughUp, uStorm);
        vec3 aquaticInscatter = mix(aqDown, aqUp, transmittedUpness)
          * (1.0 + heightMask * mix(0.45, 0.20, uStorm))
          + vec3(0.04, 0.28, 0.38) * (Ts * exp(-SIG_T * (depthHere * 0.08)) * (ph + 0.06) * mix(1.6, 0.14, uStorm));

        // Signature Storm Passage Backlit Sea-Glass Emerald Wave Crest SSS (deep rich jewel teal, never neon cyan!)
        float noL = max(dot(aboveNormal, activeKeyDir), 0.0);
        vec3 aboveCrestLight = normalize(-activeKeyDir + aboveNormal * 0.42);
        float sunnyCrestScatter = pow(max(dot(viewDir, aboveCrestLight), 0.0), 4.5) * smoothstep(-0.08, 0.32, vHeight);
        float stormCrestHeight = smoothstep(0.65, 3.35, vHeight);
        float stormCrestThin = smoothstep(0.24, 0.78, length(stormSlope));
        float stormBacklit = 0.25 + 0.75 * pow(max(dot(viewDir, aboveCrestLight), 0.0), 2.6);
        float stormForward = pow(max(dot(viewDir, -activeKeyDir), 0.0), 3.2) * 0.38;
        vec3 stormEmeraldSSS = vec3(0.010, 0.145, 0.142) * stormCrestHeight * (0.35 + 0.85 * stormCrestThin) * (stormBacklit + stormForward) * (1.0 - F * 0.65) * 1.35;
        float forwardScatter = pow(max(dot(viewDir, -uAirSunDir), 0.0), 4.0) * smoothstep(-0.10, 0.28, vHeight) * (1.0 - F) * 0.35;
        vec3 sunnyScatter = SSS_TINT * (sunnyCrestScatter + forwardScatter) * (0.5 + 0.5 * noL);
        vec3 surfaceScatter = mix(sunnyScatter, stormEmeraldSSS, uStorm);

        vec3 under = sceneUnder * Tv + aquaticInscatter * (1.0 - Tv) + surfaceScatter;

        // 3-layer sunlit suspended water-column specks seen through clear calm surface
        if (distCam < 48.0 && uStorm < 0.75) {
          float speckKeep = (1.0 - smoothstep(22.0, 48.0, distCam)) * (1.0 - uStorm);
          for (int k = 0; k < 3; k++) {
            float dz = 0.25 + 0.42 * float(k);
            float tt = dz / max(-tr.y, 0.08);
            vec2 q = (vWPos.xz + tr.xz * tt) * 24.0 + vec2(uTime * (0.04 + 0.02 * float(k)), uTime * 0.015) + float(k) * 17.0;
            vec2 id = floor(q);
            vec2 f = fract(q) - 0.5;
            float r = hash12(id + float(k) * 13.1);
            vec2 of = vec2(hash12(id + 3.1), hash12(id + 7.7)) - 0.5;
            float fw = fwidth(q.x) + fwidth(q.y);
            float dotP = (1.0 - smoothstep(0.0, 0.11 + fw, length(f - of * 0.6))) * step(0.986, r) * step(tt, waterPath);
            float fade = exp(-SIG_T.g * tt * 1.4) * (1.0 - smoothstep(0.25, 1.2, fw));
            under += dotP * fade * vec3(0.85, 0.96, 0.98) * Ts * 0.065 * speckKeep;
          }
        }

        // 2c. Slope-Variance-Widened Beckmann + Smith-GGX Solar / Storm Cloudbreak Glints
        float slopeVar = dot(capSlope, capSlope) * mix(0.015, 0.042, uStorm) + pixelFootprint * 0.002;
        float a2 = clamp(mix(0.0018, 0.0085, uStorm) + 0.85 * slopeVar, 0.0018, 0.065);
        vec3 h = normalize(viewDir + activeKeyDir);
        float nh = max(dot(aboveNormal, h), 0.0);
        float nl = max(dot(aboveNormal, activeKeyDir), 0.0);
        float c2 = max(nh * nh, 1e-4);
        float tan2 = (1.0 - c2) / c2;
        float D = exp(-tan2 / a2) / (PI * a2 * c2 * c2);
        float Vis = 0.5 / (nl * sqrt(aboveNoV * aboveNoV * (1.0 - a2) + a2) + aboveNoV * sqrt(nl * nl * (1.0 - a2) + a2) + 1e-5);
        float Fh = dielectricFresnel(max(dot(h, viewDir), 0.0), AIR_IOR, WATER_IOR).x;
        vec3 glintCol = mix(vec3(1.0, 0.94, 0.80), vec3(0.55, 0.78, 1.05) * (0.95 + uLightning * 1.5), uStorm);
        vec3 sunGlint = glintCol * min(D * Vis * Fh * nl, 16.0) * mix(1.45, 0.95, uStorm) * (1.0 - distanceFade);

        // 2c-bis. JEWEL-LIKE MOLTEN AMBER BOAT LIGHT REFLECTIONS ON CHOPPY DARK STORM WAVE FACETS!
        vec3 boatWaterSpec = vec3(0.0);
        vec3 boatFoamDiff = vec3(0.0);
        float boatGlow = uBoatLight.x;
        vec3 toVesselW = vWPos - uBoatPos;
        float distVesselSq = dot(toVesselW, toVesselW);
        if (boatGlow > 0.05 && distVesselSq < 2200.0) {
          vec3 lPos[5];
          vec3 lCol[5];
          lPos[0] = uBoatPos + uBoatRight * ( 1.45) + uBoatUp * 2.20 + uBoatFwd * (-4.45); // Port aft floodlight
          lCol[0] = vec3(2.4, 0.76, 0.10) * boatGlow;
          lPos[1] = uBoatPos + uBoatRight * (-1.45) + uBoatUp * 2.20 + uBoatFwd * (-4.45); // Starboard aft floodlight
          lCol[1] = vec3(2.4, 0.76, 0.10) * boatGlow;
          lPos[2] = uBoatPos + uBoatUp * 2.25 + uBoatFwd * 0.35;                           // Crimson wheelhouse warm cabin windows
          lCol[2] = vec3(2.2, 0.68, 0.09) * boatGlow;
          lPos[3] = uBoatPos + uBoatUp * 0.85 + uBoatFwd * (-5.75);                        // Stern transom burnt-gold wash
          lCol[3] = vec3(2.8, 0.88, 0.11) * boatGlow;
          lPos[4] = uBoatPos + uBoatUp * 5.65 + uBoatFwd * (-0.45);                        // Mast cool-white spreader lamp
          lCol[4] = vec3(0.75, 0.96, 1.25) * boatGlow;

          // Tight glossy facet roughness so light breaks into dancing liquid golden fire streaks, NEVER a flat cream blob!
          float boatA2 = mix(0.010, 0.018, uStorm);
          for (int i = 0; i < 5; i++) {
            vec3 Lvec = lPos[i] - vWPos;
            float d2 = dot(Lvec, Lvec) + 2.2;
            float invD = inversesqrt(d2);
            vec3 L = Lvec * invD;
            float att = 1.0 / (1.0 + d2 * 0.042);
            float nlB = max(dot(aboveNormal, L), 0.0);
            vec3 hB = normalize(viewDir + L);
            float nhB = max(dot(aboveNormal, hB), 0.0);
            float denomB = nhB * nhB * (boatA2 - 1.0) + 1.0;
            float D_b = boatA2 / max(PI * denomB * denomB, 1e-4);
            float specB = min(D_b * (0.04 + 0.96 * F) * nlB, 7.5);
            boatWaterSpec += lCol[i] * specB * att * 0.44;
            boatFoamDiff += lCol[i] * nlB * att * 0.18;
          }

          // Subtle forward Bow Searchlight grazing reflection ahead of the bow
          if (uBoatLight.y > 0.05) {
            vec3 spotPos = uBoatPos + uBoatUp * 3.2 + uBoatFwd * 2.3;
            vec3 spotDir = normalize(uBoatFwd * 0.94 - uBoatUp * 0.24);
            vec3 fromSpot = vWPos - spotPos;
            float sDist = length(fromSpot);
            if (sDist > 3.5 && sDist < 54.0) {
              vec3 sDir = fromSpot / sDist;
              float cone = smoothstep(0.84, 0.975, dot(sDir, spotDir));
              float sAtt = cone / (1.0 + sDist * sDist * 0.0055);
              vec3 hS = normalize(viewDir - sDir);
              float specS = pow(max(dot(aboveNormal, hS), 0.0), 64.0);
              vec3 spotCol = vec3(1.4, 1.32, 1.10) * uBoatLight.y;
              boatWaterSpec += spotCol * specS * sAtt * 0.65;
              boatFoamDiff += spotCol * sAtt * 0.18;
            }
          }
        }

        vec3 water = mix(under, reflection, F) + sunGlint + boatWaterSpec;

        // 2d. Crisp Lacy Cellular Whitecaps + Wind-Sheared Spume Veins + Boat Wake Foam (preserves 82% dark glossy storm water!)
        float j0 = (1.0 + dr0.z) * (1.0 + dr0.w);
        float j1 = (1.0 + dr1.z) * (1.0 + dr1.w);
        float hist = min(vFoamHist, min(j0, j1));
        float bubbleA = texture(detailTexture, vBaseXZ * 0.34 + vec2(uTime * 0.025 * windMult, uTime * 0.018 * windMult)).b;
        float bubbleB = texture(detailTexture, vBaseXZ * 1.45 + vec2(-uTime * 0.04 * windMult, uTime * 0.03 * windMult)).a;
        float foamWeb = smoothstep(0.38, 0.84, bubbleA * 0.58 + bubbleB * 0.58);

        // Wind-aligned delicate frothy lacy foam windrows streaking across dark storm swells
        vec2 windUV = vec2(dot(vBaseXZ, vec2(-0.78, -0.62)) * 0.055 + uTime * 0.06, dot(vBaseXZ, vec2(0.62, -0.78)) * 0.28);
        float windStreak = texture(detailTexture, windUV).b * texture(detailTexture, windUV * 2.3 + 0.3).a;
        float stormCrestFoam = smoothstep(0.22, 0.76, stormWaveFoam) * 0.62 * (0.22 + 0.78 * foamWeb);
        float stormWindrows = smoothstep(0.42, 0.78, windStreak) * uStorm * (0.14 + 0.38 * smoothstep(0.65, 2.4, vHeight));

        float wakeFoamLacy = vWhaleFoam * mix(0.18, 0.88, foamWeb);
        float foamRaw = clamp((0.20 - hist) * 2.2, 0.0, 1.0) * 0.32
          + wakeFoamLacy
          + ripCurv * 0.78
          + wfFoam * 0.88
          + stormCrestFoam
          + stormWindrows;
        float foamCoverage = clamp(smoothstep(mix(0.24, 0.28, uStorm), 0.94, foamRaw) * mix(0.80, 0.76, uStorm), 0.0, 0.84) * (1.0 - distanceFade * 0.85);

        float bubble = clamp(bubbleA * 0.65 + bubbleB * 0.55 + 0.15, 0.0, 1.0);
        float foamLight = 0.65 + 0.45 * nl;
        vec3 sunnyFoamCol = vec3(0.84, 0.91, 0.96) * foamLight;
        vec3 stormFoamCol = vec3(0.22, 0.31, 0.40) * (0.52 + 0.58 * nl + uLightning * 0.95) + boatFoamDiff;
        vec3 shadedFoam = mix(sunnyFoamCol, stormFoamCol, uStorm) * bubble;
        if (uStorm < 0.99 && boatGlow > 0.05) {
          shadedFoam += boatFoamDiff * (1.0 - uStorm) * 0.25 * bubble;
        }
        vec3 color = mix(water, shadedFoam, foamCoverage);

        // Distant marine aerosol / moody dark storm spray haze matching dark brooding horizon sky
        float fogDensity = mix(0.0018, 0.0046, uStorm);
        float fogFactor = 1.0 - exp(-fogDensity * fogDensity * distCam * distCam);
        vec3 stormMistCol = vec3(0.018, 0.032, 0.048) + vec3(0.09, 0.15, 0.22) * uLightning;
        vec3 fogColor = mix(vec3(0.18, 0.52, 0.86), stormMistCol, uStorm);
        aboveCol = mix(color, fogColor, clamp(fogFactor, 0.0, 1.0));
      }

      fragColor = vec4(mix(aboveCol, underCol, uwCam), 1.0);
    }
  `;

  const mat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms, ...extraUniforms },
    vertexShader: vs,
    fragmentShader: fs,
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
  });
  for (const k of Object.keys(sharedUniforms)) {
    mat.uniforms[k] = sharedUniforms[k];
  }
  return mat;
}

export function createAbyssalBackdropMaterial(sharedUniforms, mediumGlsl) {
  const vs = /* glsl */ `
    ${mediumGlsl}
    out vec3 vDir;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vDir = normalize(position);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fs = /* glsl */ `
    precision highp float;
    precision highp sampler3D;
    ${mediumGlsl}
    ${SUNNY_SKY_GLSL}
    in vec3 vDir;
    layout(location = 0) out vec4 fragColor;

    void main() {
      vec3 rd = normalize(vDir);
      float uwCam = 1.0 - smoothstep(uCamWaveY - 0.14, uCamWaveY + 0.14, uCamPos.y);
      vec3 uwBg = fin(rd);
      vec3 belowHorizCol = mix(vec3(0.016, 0.185, 0.365), vec3(0.008, 0.018, 0.028), uStorm);
      vec3 airBg = rd.y >= -0.01
        ? coastalSkyRadiance(rd)
        : mix(coastalSkyRadiance(normalize(vec3(rd.x, 0.01, rd.z))), belowHorizCol, 1.0 - smoothstep(-0.18, -0.01, rd.y));
      fragColor = vec4(mix(airBg, uwBg, uwCam), 1.0);
    }
  `;

  const mat = new THREE.ShaderMaterial({
    uniforms: sharedUniforms,
    vertexShader: vs,
    fragmentShader: fs,
    glslVersion: THREE.GLSL3,
    side: THREE.BackSide,
    depthTest: false,
    depthWrite: false,
  });
  for (const k of Object.keys(sharedUniforms)) {
    mat.uniforms[k] = sharedUniforms[k];
  }
  return mat;
}
