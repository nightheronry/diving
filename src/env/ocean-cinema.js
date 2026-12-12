import * as THREE from 'three';

// ============================================================================
// Underwater Afterlight / National Geographic Cinema Rendering Pipeline
// ============================================================================
// Implements four real-time WebGL2 post-geometry passes directly inspired by
// Afterlight's photorealistic camera pipeline, tailored to underwater optics:
//   1. Half-Res 10-Tap Rotated Spiral Contact Horizon AO (GTAO) + Underwater
//      Dive-Torch Volumetric Scatter Beam (Key F)
//   2. 5x5 Depth-Aware Cross-Bilateral Edge-Preserving Blur
//   3. Cross-Frame Temporal Reprojection & 3x3 Clamped Accumulation (TAA for
//      silky-smooth God Rays + 40-tap-equivalent Contact AO with zero ghosting)
//   4. 1x1 GPU Smooth Auto-Exposure Iris Adaptation + Sun/Snell Visibility Meter

const QUAD_VS = /* glsl */ `
  out vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export class OceanCinemaPipeline {
  constructor(sharedUniforms, isMobile = false) {
    this.sharedUniforms = sharedUniforms;
    this.isMobile = isMobile;
    this.enabled = true;
    this.quality = 'auto';

    this.halfW = 640;
    this.halfH = 360;
    this.tGtaoRaw = null;
    this.tGtaoBlur = null;
    this.tAtmoHist = [null, null];
    this.histIdx = 0;

    // 1x1 Auto-Exposure & Sun-Visibility Meter ping-pong targets
    const meterOpts = {
      type: THREE.HalfFloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: false,
    };
    this.tMeter = [
      new THREE.WebGLRenderTarget(1, 1, meterOpts),
      new THREE.WebGLRenderTarget(1, 1, meterOpts),
    ];
    this.meterIdx = 0;
    this.meterInitialized = false;

    this.prevVP = new THREE.Matrix4();
    this.currVP = new THREE.Matrix4();
    this.invVP = new THREE.Matrix4();
    this.hasPrevVP = false;
    this.frameCounter = 0;

    this.sunScreenUV = new THREE.Vector2(0.5, 0.8);
    this.sunForward = 0.0;
    this._sunTarget = new THREE.Vector3();
    this._sunProj = new THREE.Vector3();
    this._camFwd = new THREE.Vector3();

    // ------------------------------------------------------------------------
    // Pass 1: Half-Res 10-Tap Contact Horizon AO (GTAO) + Dive-Torch Beam
    // ------------------------------------------------------------------------
    this.gtaoMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSceneDepth: { value: null },
        uInvVP: { value: new THREE.Matrix4() },
        uCamPos: sharedUniforms.uCamPos,
        uCamFwd: sharedUniforms.uCamFwd,
        uWaveHeight: sharedUniforms.uWaveHeight,
        uDiveTorchOn: sharedUniforms.uDiveTorchOn,
        uPixel: { value: new THREE.Vector2(1 / 640, 1 / 360) },
        uFrame: { value: 0.0 },
        uTapCount: { value: isMobile ? 6 : 10 },
      },
      vertexShader: QUAD_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uSceneDepth;
        uniform mat4 uInvVP;
        uniform vec3 uCamPos;
        uniform vec3 uCamFwd;
        uniform float uWaveHeight;
        uniform float uDiveTorchOn;
        uniform vec2 uPixel;
        uniform float uFrame;
        uniform int uTapCount;

        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        vec3 reconstructWorld(vec2 uv) {
          float d = texture(uSceneDepth, uv).r;
          vec4 clip = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
          vec4 w = uInvVP * clip;
          return w.xyz / max(abs(w.w), 1e-5);
        }

        float ignJitter(vec2 p, float f) {
          vec2 q = p + vec2(fract(f * 0.371) * 37.0, fract(f * 0.619) * 53.0);
          return fract(52.9829189 * fract(dot(q, vec2(0.06711056, 0.00583715))));
        }

        void main() {
          float rawD = texture(uSceneDepth, vUv).r;
          vec3 P = reconstructWorld(vUv);
          vec3 ray = P - uCamPos;
          float dist = rawD >= 0.9997 ? 240.0 : length(ray);
          vec3 rd = ray / max(length(ray), 1e-5);
          float jitter = ignJitter(gl_FragCoord.xy, uFrame);

          // 1. Contact Horizon Ambient Occlusion (GTAO) for grounded rocks, corals, wrecks & cliffs!
          float ao = 1.0;
          if (rawD < 0.9995 && dist < 110.0) {
            // Best-edge finite differences avoid dark halos along foreground silhouettes
            vec3 pR = reconstructWorld(clamp(vUv + vec2(uPixel.x, 0.0), 0.002, 0.998)) - P;
            vec3 pL = P - reconstructWorld(clamp(vUv - vec2(uPixel.x, 0.0), 0.002, 0.998));
            vec3 pU = reconstructWorld(clamp(vUv + vec2(0.0, uPixel.y), 0.002, 0.998)) - P;
            vec3 pD = P - reconstructWorld(clamp(vUv - vec2(0.0, uPixel.y), 0.002, 0.998));
            vec3 dPdx = dot(pR, pR) < dot(pL, pL) ? pR : pL;
            vec3 dPdy = dot(pU, pU) < dot(pD, pD) ? pU : pD;
            vec3 N = normalize(cross(dPdx, dPdy) + vec3(0.0, 1e-12, 0.0));
            if (dot(N, -rd) < 0.0) N = -N;

            // Adaptive world radius: crisp 0.45m contact crevices near camera, broader 2.4m canyon cavities far
            float worldRad = clamp(0.38 + dist * 0.055, 0.42, 2.6);
            float radUV = clamp(worldRad / max(dist, 0.65) * 0.48, uPixel.y * 3.0, 0.115);
            float invR2 = 1.0 / (worldRad * worldRad);
            float aspectRatio = uPixel.x / max(uPixel.y, 1e-6);

            float phi = jitter * 6.2831853;
            vec2 dir = vec2(cos(phi), sin(phi));
            int N_TAPS = clamp(uTapCount, 4, 12);
            float occ = 0.0;

            for (int i = 0; i < 12; i++) {
              if (i >= N_TAPS) break;
              float s = (float(i) + 0.5) / float(N_TAPS);
              vec2 off = dir * vec2(aspectRatio, 1.0) * (radUV * s * s + uPixel.y * 1.45);
              vec2 suv = clamp(vUv + off, 0.002, 0.998);
              vec3 dp = reconstructWorld(suv) - P;
              float d2 = dot(dp, dp) + 1e-5;
              float horizon = max(0.0, (dot(N, dp) - 0.015 * dist * 0.08) * inversesqrt(d2) - 0.11);
              float att = max(0.0, 1.0 - d2 * invR2 * 0.85);
              occ += horizon * att;
              dir = mat2(-0.73737, 0.67549, -0.67549, -0.73737) * dir;
            }
            float distFade = 1.0 - smoothstep(62.0, 108.0, dist);
            float normOcc = (occ / float(N_TAPS)) * 1.88;
            ao = 1.0 - min(0.64, normOcc) * distFade;
          }

          // 2. Real-Time Underwater Dive-Torch Volumetric Scatter Cone (Key F — subtle & crisp, never milky!)
          float torchVol = 0.0;
          if (uDiveTorchOn > 0.5 && uCamPos.y < uWaveHeight + 0.25) {
            float cosA = dot(rd, normalize(uCamFwd));
            if (cosA > 0.74) {
              float farT = min(dist, 18.0);
              float cone = smoothstep(0.78, 0.985, cosA);
              float core = smoothstep(0.935, 0.996, cosA);
              const int STEPS = 14;
              float acc = 0.0;
              for (int i = 0; i < STEPS; i++) {
                float u = (float(i) + jitter) / float(STEPS);
                float t = farT * u * u;
                vec3 wp = uCamPos + rd * t;
                if (wp.y > uWaveHeight) continue;
                float nearFade = smoothstep(0.45, 2.2, t);
                float att = exp(-0.095 * t) / (1.0 + 0.08 * t * t);
                acc += nearFade * att * u;
              }
              torchVol = (acc * 2.0 * farT / float(STEPS)) * (cone * 0.40 + core * 0.65) * 0.052;
            }
          }

          fragColor = vec4(ao, torchVol, dist, 1.0);
        }
      `,
    });

    // ------------------------------------------------------------------------
    // Pass 2: 5x5 Depth-Aware Cross-Bilateral Blur for GTAO + Torch Cone
    // ------------------------------------------------------------------------
    this.blurMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSrcTex: { value: null },
        uTexel: { value: new THREE.Vector2(1 / 640, 1 / 360) },
      },
      vertexShader: QUAD_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uSrcTex;
        uniform vec2 uTexel;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec4 c = texture(uSrcTex, vUv);
          float cDist = c.b;
          vec2 acc = vec2(0.0);
          float wSum = 0.0;
          for (int y = -2; y <= 2; y++) {
            for (int x = -2; x <= 2; x++) {
              vec2 uv = clamp(vUv + vec2(float(x), float(y)) * uTexel, 0.002, 0.998);
              vec4 s = texture(uSrcTex, uv);
              float dz = (s.b - cDist) / (0.16 + 0.055 * cDist);
              float sp = exp(-0.22 * float(x * x + y * y));
              float w = sp / (1.0 + dz * dz * 1.6);
              acc += s.rg * w;
              wSum += w;
            }
          }
          fragColor = vec4(acc / max(wSum, 1e-5), cDist, 1.0);
        }
      `,
    });

    // ------------------------------------------------------------------------
    // Pass 3: Cross-Frame Temporal Reprojection & Clamped Accumulation (TAA)
    // Combines God Rays (RGB) + Dive-Torch Volumetric Cone + Contact AO (A)!
    // ------------------------------------------------------------------------
    this.temporalMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRaysTex: { value: null },
        uGtaoTex: { value: null },
        uHistTex: { value: null },
        uSceneDepth: { value: null },
        uInvVP: { value: new THREE.Matrix4() },
        uPrevVP: { value: new THREE.Matrix4() },
        uTexel: { value: new THREE.Vector2(1 / 640, 1 / 360) },
        uHasHistory: { value: 0.0 },
        uRaysEnabled: { value: 1.0 },
      },
      vertexShader: QUAD_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uRaysTex;
        uniform sampler2D uGtaoTex;
        uniform sampler2D uHistTex;
        uniform sampler2D uSceneDepth;
        uniform mat4 uInvVP;
        uniform mat4 uPrevVP;
        uniform vec2 uTexel;
        uniform float uHasHistory;
        uniform float uRaysEnabled;

        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        vec4 readCurr(vec2 uv) {
          vec3 rays = uRaysEnabled > 0.5 ? texture(uRaysTex, uv).rgb : vec3(0.0);
          vec4 gt = texture(uGtaoTex, uv);
          // Subtle warm-aqua dive-torch scatter cone (crisp, never washes out wreck or coral details!)
          vec3 torchRgb = vec3(0.56, 0.52, 0.40) * gt.g;
          return vec4(rays + torchRgb, gt.r);
        }

        void main() {
          vec4 curr = readCurr(vUv);
          if (uHasHistory < 0.5) {
            fragColor = curr;
            return;
          }

          float rawD = texture(uSceneDepth, vUv).r;
          vec4 clip = vec4(vUv * 2.0 - 1.0, rawD * 2.0 - 1.0, 1.0);
          vec4 wp = uInvVP * clip;
          wp /= max(abs(wp.w), 1e-5);

          vec4 prevClip = uPrevVP * vec4(wp.xyz, 1.0);
          vec2 oldUV = prevClip.xy / max(prevClip.w, 1e-5) * 0.5 + 0.5;
          if (prevClip.w <= 0.05 || oldUV.x < 0.004 || oldUV.x > 0.996 || oldUV.y < 0.004 || oldUV.y > 0.996) {
            fragColor = curr;
            return;
          }

          // 3x3 cross neighborhood clamp prevents ghosting behind swimming whales, sharks & fish!
          vec4 lo = curr;
          vec4 hi = curr;
          vec4 sL = readCurr(clamp(vUv - vec2(uTexel.x, 0.0), 0.002, 0.998));
          vec4 sR = readCurr(clamp(vUv + vec2(uTexel.x, 0.0), 0.002, 0.998));
          vec4 sD = readCurr(clamp(vUv - vec2(0.0, uTexel.y), 0.002, 0.998));
          vec4 sU = readCurr(clamp(vUv + vec2(0.0, uTexel.y), 0.002, 0.998));
          lo = min(lo, min(min(sL, sR), min(sD, sU)));
          hi = max(hi, max(max(sL, sR), max(sD, sU)));

          vec4 slack = vec4(0.012, 0.012, 0.012, 0.035) + (hi - lo) * 0.16;
          vec4 hist = clamp(texture(uHistTex, oldUV), max(vec4(0.0), lo - slack), hi + slack);

          float motionPx = length((vUv - oldUV) / max(uTexel, vec2(1e-5)));
          float blend = 0.74 * exp(-0.045 * motionPx);
          fragColor = mix(curr, hist, blend);
        }
      `,
    });

    // ------------------------------------------------------------------------
    // Pass 4: 1x1 GPU Smooth Auto-Exposure Iris Meter & Sun/Snell Visibility
    // Output: R = activeExposure, G = sunVisibility (0..1), B = slowBaselineExposure
    // ------------------------------------------------------------------------
    this.meterMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSceneTex: { value: null },
        uSceneDepth: { value: null },
        uPrevMeter: { value: null },
        uSunUV: { value: new THREE.Vector2(0.5, 0.8) },
        uSunForward: { value: 0.0 },
        uAspect: { value: 16 / 9 },
        uDt: { value: 0.016 },
        uInitial: { value: 1.0 },
      },
      vertexShader: QUAD_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uSceneTex;
        uniform sampler2D uSceneDepth;
        uniform sampler2D uPrevMeter;
        uniform vec2 uSunUV;
        uniform float uSunForward;
        uniform float uAspect;
        uniform float uDt;
        uniform float uInitial;

        layout(location = 0) out vec4 fragColor;

        void main() {
          // Stratified 7x5 center-weighted luminance metering across the camera sensor
          float logSum = 0.0;
          float wSum = 0.0;
          for (int j = 0; j < 5; j++) {
            float v = (float(j) + 0.5) / 5.0;
            for (int i = 0; i < 7; i++) {
              float u = (float(i) + 0.5) / 7.0;
              vec3 c = texture(uSceneTex, vec2(u, v)).rgb;
              float lum = dot(max(c, vec3(0.0)), vec3(0.2126, 0.7152, 0.0722));
              vec2 d = vec2(u, v) - 0.5;
              float w = exp(-dot(d, d) * 3.2);
              logSum += log2(clamp(lum, 0.018, 8.0)) * w;
              wSum += w;
            }
          }
          float avgLum = exp2(logSum / max(wSum, 1e-4));
          // Gentle documentary iris range: brightens dark caves cleanly without blowing out bright reefs!
          float targetExp = clamp(0.24 / max(avgLum, 0.055), 0.82, 1.38);

          // 9-point aperture sky/surface visibility around projected sun disc (Snell's window or air sun)
          float sunVis = 0.0;
          if (uSunForward > 0.05 && uSunUV.x > -0.15 && uSunUV.x < 1.15 && uSunUV.y > -0.15 && uSunUV.y < 1.15) {
            float openSum = 0.0;
            for (int k = 0; k < 9; k++) {
              float ang = float(k) * 0.78539816;
              float rad = k == 0 ? 0.0 : 0.036;
              vec2 tap = clamp(uSunUV + vec2(cos(ang) / max(uAspect, 0.5), sin(ang)) * rad, 0.002, 0.998);
              float d = texture(uSceneDepth, tap).r;
              // Open sky or bright sunlit water surface (high luminance or far depth) lets the starburst through!
              vec3 sc = texture(uSceneTex, tap).rgb;
              float bright = smoothstep(0.65, 1.65, dot(sc, vec3(0.25, 0.55, 0.20)));
              openSum += max(step(0.992, d), bright * 0.85);
            }
            sunVis = smoothstep(0.08, 0.65, openSum / 9.0) * uSunForward;
          }

          if (uInitial > 0.5) {
            fragColor = vec4(targetExp, sunVis, targetExp, 1.0);
            return;
          }

          vec3 prev = texture(uPrevMeter, vec2(0.5)).rgb;
          float fastRate = 1.0 - exp(-clamp(uDt, 0.001, 0.1) * 2.2);
          float slowRate = 1.0 - exp(-clamp(uDt, 0.001, 0.1) * 0.75);
          float visRate = 1.0 - exp(-clamp(uDt, 0.001, 0.1) * 9.0);
          float nextExp = mix(prev.r, targetExp, fastRate);
          float nextVis = mix(prev.g, sunVis, visRate);
          float nextSlow = mix(prev.b, targetExp, slowRate);
          fragColor = vec4(nextExp, nextVis, nextSlow, 1.0);
        }
      `,
    });

    this.resize(640, 360);
  }

  resize(halfW, halfH) {
    const w = Math.max(2, halfW);
    const h = Math.max(2, halfH);
    if (this.tGtaoRaw && w === this.halfW && h === this.halfH) return;
    this.halfW = w;
    this.halfH = h;

    this.tGtaoRaw?.dispose();
    this.tGtaoBlur?.dispose();
    this.tAtmoHist[0]?.dispose();
    this.tAtmoHist[1]?.dispose();

    const opts = {
      type: THREE.HalfFloatType,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
    };
    this.tGtaoRaw = new THREE.WebGLRenderTarget(w, h, opts);
    this.tGtaoBlur = new THREE.WebGLRenderTarget(w, h, opts);
    this.tAtmoHist[0] = new THREE.WebGLRenderTarget(w, h, opts);
    this.tAtmoHist[1] = new THREE.WebGLRenderTarget(w, h, opts);
    this.hasPrevVP = false;
  }

  setQuality(tier = 'auto') {
    this.quality = tier;
    const taps = tier === 'tv' ? 0 : tier === 'low' ? 6 : tier === 'mid' ? 8 : 10;
    this.gtaoMat.uniforms.uTapCount.value = this.isMobile ? Math.min(taps, 6) : taps;
  }

  resetHistory() {
    this.hasPrevVP = false;
    this.meterInitialized = false;
  }

  get atmoTexture() {
    return this.tAtmoHist[this.histIdx].texture;
  }

  get meterTexture() {
    return this.tMeter[this.meterIdx].texture;
  }

  render(renderPassFn, camera, sceneTex, sceneDepthTex, raysTex, dt, raysEnabled) {
    if (!this.enabled || this.quality === 'tv') return false;

    camera.updateMatrixWorld();
    this.currVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.invVP.copy(this.currVP).invert();
    this.frameCounter++;

    // Project active sun (uSunDir underwater through Snell's window, or uAirSunDir in air)
    const isUnderwater = camera.position.y < this.sharedUniforms.uWaveHeight.value + 0.12;
    const activeSun = isUnderwater
      ? this.sharedUniforms.uSunDir.value
      : this.sharedUniforms.uAirSunDir.value;
    camera.getWorldDirection(this._camFwd);
    const sunDot = this._camFwd.dot(activeSun);
    this.sunForward = THREE.MathUtils.smoothstep(sunDot, 0.14, 0.56);
    if (sunDot > 0.08) {
      this._sunTarget.copy(camera.position).addScaledVector(activeSun, 260.0);
      this._sunProj.copy(this._sunTarget).project(camera);
      this.sunScreenUV.set(this._sunProj.x * 0.5 + 0.5, this._sunProj.y * 0.5 + 0.5);
    }

    // 1. Half-Res GTAO Contact Shadows + Dive-Torch Volumetric Scatter Cone
    this.gtaoMat.uniforms.uSceneDepth.value = sceneDepthTex;
    this.gtaoMat.uniforms.uInvVP.value.copy(this.invVP);
    this.gtaoMat.uniforms.uPixel.value.set(1 / this.halfW, 1 / this.halfH);
    this.gtaoMat.uniforms.uFrame.value = this.frameCounter;
    renderPassFn(this.gtaoMat, this.tGtaoRaw);

    // 2. 5x5 Depth-Aware Cross-Bilateral Blur
    this.blurMat.uniforms.uSrcTex.value = this.tGtaoRaw.texture;
    this.blurMat.uniforms.uTexel.value.set(1 / this.halfW, 1 / this.halfH);
    renderPassFn(this.blurMat, this.tGtaoBlur);

    // 3. Cross-Frame Temporal Reprojection & Accumulation (God Rays + Torch Cone + GTAO)
    const readHist = this.tAtmoHist[this.histIdx];
    const writeHist = this.tAtmoHist[1 - this.histIdx];
    this.temporalMat.uniforms.uRaysTex.value = raysTex;
    this.temporalMat.uniforms.uGtaoTex.value = this.tGtaoBlur.texture;
    this.temporalMat.uniforms.uHistTex.value = readHist.texture;
    this.temporalMat.uniforms.uSceneDepth.value = sceneDepthTex;
    this.temporalMat.uniforms.uInvVP.value.copy(this.invVP);
    this.temporalMat.uniforms.uPrevVP.value.copy(this.prevVP);
    this.temporalMat.uniforms.uTexel.value.set(1 / this.halfW, 1 / this.halfH);
    this.temporalMat.uniforms.uHasHistory.value = this.hasPrevVP ? 1.0 : 0.0;
    this.temporalMat.uniforms.uRaysEnabled.value = raysEnabled ? 1.0 : 0.0;
    renderPassFn(this.temporalMat, writeHist);
    this.histIdx = 1 - this.histIdx;
    this.prevVP.copy(this.currVP);
    this.hasPrevVP = true;

    // 4. 1x1 GPU Smooth Auto-Exposure Iris Adaptation & Sun Visibility Meter
    const readMeter = this.tMeter[this.meterIdx];
    const writeMeter = this.tMeter[1 - this.meterIdx];
    this.meterMat.uniforms.uSceneTex.value = sceneTex;
    this.meterMat.uniforms.uSceneDepth.value = sceneDepthTex;
    this.meterMat.uniforms.uPrevMeter.value = readMeter.texture;
    this.meterMat.uniforms.uSunUV.value.copy(this.sunScreenUV);
    this.meterMat.uniforms.uSunForward.value = this.sunForward;
    this.meterMat.uniforms.uAspect.value = camera.aspect || 16 / 9;
    this.meterMat.uniforms.uDt.value = dt;
    this.meterMat.uniforms.uInitial.value = this.meterInitialized ? 0.0 : 1.0;
    renderPassFn(this.meterMat, writeMeter);
    this.meterIdx = 1 - this.meterIdx;
    this.meterInitialized = true;

    return true;
  }
}
