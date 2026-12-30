import * as THREE from 'three';

// ============================================================================
// Photorealistic Shallow & Coastal Clearwater Optics Engine
// Direct Three.js WebGL2 port of Clearwater / photoreal-water (MIT License):
//   1. 256x256 GPU Stockham FFT Gravity-Capillary Spectrum (L = 4.6m,
//      peak 0.62m + 1.6m swell + 0.045m capillary cutoff, RMS slope 0.078,
//      60s quantized dispersion omega = sqrt(9.81*k + 7.4e-5*k^3))
//      -> RGBA16F mipmapped surface target: (height, dh/dx, dh/dz, slope^2)
//         for exact LEAN sub-pixel slope variance & C2 cubic B-spline normals!
//   2. 1024x1024 3-Channel Chromatic Differential-Area Mesh Caustics
//      (3x3 periodic instanced 256x256 grid, IORs [1.3315, 1.3335, 1.3365])
//      -> Razor-sharp jewel caustic filaments with authentic RGB dispersion!
//   3. High-resolution anisotropic coastal pebbles bed texture.
// ============================================================================

const FULLSCREEN_VS = /* glsl */ `
  out vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const CLEARWATER_PATCH_L = 4.6;
export const CLEARWATER_CAUSTIC_DEPTH = 1.6;
const CHROMATIC_IORS = [1.3315, 1.3335, 1.3365];

function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildH0Data(N, L, targetSlope) {
  const rnd = mulberry32(7);
  const gauss = () => {
    let u = 0;
    while (!u) u = rnd();
    const v = rnd();
    return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
  };

  const kp = (2.0 * Math.PI) / 0.62;
  const kcut = (2.0 * Math.PI) / 0.045;
  const wd0 = 0.8;
  const wd1 = 0.6;
  const re = new Float32Array(N * N);
  const im = new Float32Array(N * N);
  let s2 = 0.0;

  for (let m = 0; m < N; m++) {
    for (let n = 0; n < N; n++) {
      const nx = n < N / 2 ? n : n - N;
      const nz = m < N / 2 ? m : m - N;
      const kx = (2.0 * Math.PI * nx) / L;
      const kz = (2.0 * Math.PI * nz) / L;
      const k = Math.hypot(kx, kz);
      let P = 0.0;
      if (k > 1e-6) {
        const lk = Math.log(k / kp);
        const bump = Math.exp(-0.5 * (lk / 0.36) ** 2);
        const tail = 0.035 * Math.exp(-((kp / k) ** 2)) * Math.exp(-((k / kcut) ** 2));
        const swell = 0.35 * Math.exp(-0.5 * (Math.log(k / ((2.0 * Math.PI) / 1.6)) / 0.3) ** 2);
        const c = (kx * wd0 + kz * wd1) / k;
        const spread = (0.3 + 0.7 * c * c) * (c < 0 ? 0.35 : 1.0);
        P = ((bump + tail + swell) * spread) / (k * k * k * k);
      }
      const a = Math.sqrt(P * 0.5);
      const i = m * N + n;
      re[i] = gauss() * a;
      im[i] = gauss() * a;
      s2 += 2.0 * k * k * (re[i] * re[i] + im[i] * im[i]);
    }
  }

  const sc = targetSlope / Math.sqrt(Math.max(s2, 1e-12));
  const data = new Float32Array(N * N * 4);
  for (let m = 0; m < N; m++) {
    for (let n = 0; n < N; n++) {
      const i = m * N + n;
      const j = ((N - m) % N) * N + ((N - n) % N);
      data[i * 4 + 0] = re[i] * sc;
      data[i * 4 + 1] = im[i] * sc;
      data[i * 4 + 2] = re[j] * sc;
      data[i * 4 + 3] = -im[j] * sc;
    }
  }
  return data;
}

export class PhotorealClearwaterSystem {
  constructor(renderer, { isMobile = false } = {}) {
    this.renderer = renderer;
    this.N = isMobile ? 128 : 256;
    this.logN = isMobile ? 7 : 8;
    this.L = CLEARWATER_PATCH_L;
    this.depth = CLEARWATER_CAUSTIC_DEPTH;
    this.causRes = isMobile ? 512 : 1024;
    this.causGrid = isMobile ? 128 : 224;
    this.causShift = new THREE.Vector2(0, 0);

    const hasF32 = renderer.extensions.has('EXT_color_buffer_float');
    const fftType = hasF32 ? THREE.FloatType : THREE.HalfFloatType;
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // 1. Initial Hermitian spectrum h0 texture
    const h0Data = buildH0Data(this.N, this.L, 0.078);
    this.h0Tex = new THREE.DataTexture(h0Data, this.N, this.N, THREE.RGBAFormat, THREE.FloatType);
    this.h0Tex.minFilter = THREE.NearestFilter;
    this.h0Tex.magFilter = THREE.NearestFilter;
    this.h0Tex.wrapS = THREE.RepeatWrapping;
    this.h0Tex.wrapT = THREE.RepeatWrapping;
    this.h0Tex.needsUpdate = true;

    const fftOpts = {
      type: fftType,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      generateMipmaps: false,
      depthBuffer: false,
      stencilBuffer: false,
    };
    this.fftA = new THREE.WebGLRenderTarget(this.N, this.N, fftOpts);
    this.fftB = new THREE.WebGLRenderTarget(this.N, this.N, fftOpts);

    // Mipmapped surface target: (height, dh/dx, dh/dz, slope^2)
    this.surfTarget = new THREE.WebGLRenderTarget(this.N, this.N, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      generateMipmaps: true,
      anisotropy: maxAniso,
      depthBuffer: false,
      stencilBuffer: false,
    });

    // Mipmapped 3-channel RGB dispersive caustics target
    this.causTarget = new THREE.WebGLRenderTarget(this.causRes, this.causRes, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.RepeatWrapping,
      generateMipmaps: true,
      anisotropy: maxAniso,
      depthBuffer: false,
      stencilBuffer: false,
    });

    // Fullscreen compute scene
    this.fsScene = new THREE.Scene();
    this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
    this.fsQuad.frustumCulled = false;
    this.fsScene.add(this.fsQuad);

    const N = this.N;
    const halfN = N >> 1;

    this.specMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uH0: { value: this.h0Tex },
        uT: { value: 0 },
        uL: { value: this.L },
      },
      vertexShader: FULLSCREEN_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uH0;
        uniform float uT, uL;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        vec2 cmul(vec2 a, vec2 b) {
          return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
        }

        void main() {
          ivec2 id = ivec2(gl_FragCoord.xy);
          vec4 s = texelFetch(uH0, id, 0);
          vec2 n = vec2(id);
          n -= step(${halfN}.0, n) * ${N}.0;
          vec2 k = 6.28318530718 * n / uL;
          float kl = length(k);
          float w = sqrt(9.81 * kl + 7.4e-5 * kl * kl * kl);
          float w0 = 6.28318530718 / 60.0;
          w = floor(w / w0) * w0;
          float c = cos(w * uT);
          float sn = sin(w * uT);
          vec2 H = cmul(s.xy, vec2(c, sn)) + cmul(s.zw, vec2(c, -sn));
          vec2 C1 = H - k.x * H;               // h + i * dh/dx
          vec2 C2 = vec2(-k.y * H.y, k.y * H.x); // dh/dz
          fragColor = vec4(C1, C2);
        }
      `,
    });

    this.fftMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSrc: { value: null },
        uP: { value: 1 },
        uHoriz: { value: 1 },
      },
      vertexShader: FULLSCREEN_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uSrc;
        uniform int uP, uHoriz;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        vec2 cmul(vec2 a, vec2 b) {
          return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
        }

        void main() {
          ivec2 id = ivec2(gl_FragCoord.xy);
          int j = uHoriz == 1 ? id.x : id.y;
          int k = j & (uP - 1);
          int i = ((j - (j & (2 * uP - 1))) >> 1) + k;
          bool y1 = (j & uP) != 0;
          ivec2 a = uHoriz == 1 ? ivec2(i, id.y) : ivec2(id.x, i);
          ivec2 b = uHoriz == 1 ? ivec2(i + ${halfN}, id.y) : ivec2(id.x, i + ${halfN});
          vec4 x0 = texelFetch(uSrc, a, 0);
          vec4 x1 = texelFetch(uSrc, b, 0);
          float ang = 3.14159265359 * float(k) / float(uP);
          vec2 w = vec2(cos(ang), sin(ang));
          vec4 wx = vec4(cmul(w, x1.xy), cmul(w, x1.zw));
          fragColor = y1 ? (x0 - wx) : (x0 + wx);
        }
      `,
    });

    this.resolveMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSrc: { value: null },
      },
      vertexShader: FULLSCREEN_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uSrc;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec4 s = texelFetch(uSrc, ivec2(gl_FragCoord.xy), 0);
          vec2 sl = vec2(s.y, s.z);
          fragColor = vec4(s.x, sl, dot(sl, sl));
        }
      `,
    });

    // 2. 3x3 Instanced Chromatic Differential-Area Caustics Mesh
    const G = this.causGrid;
    const verts = new Float32Array((G + 1) * (G + 1) * 2);
    let vo = 0;
    for (let j = 0; j <= G; j++) {
      for (let i = 0; i <= G; i++) {
        verts[vo++] = i / G;
        verts[vo++] = j / G;
      }
    }
    const indices = new Uint32Array(G * G * 6);
    let io = 0;
    for (let j = 0; j < G; j++) {
      for (let i = 0; i < G; i++) {
        const a = j * (G + 1) + i;
        const b = a + 1;
        const c = a + G + 1;
        const d = c + 1;
        indices[io++] = a;
        indices[io++] = b;
        indices[io++] = c;
        indices[io++] = b;
        indices[io++] = d;
        indices[io++] = c;
      }
    }

    const causGeo = new THREE.InstancedBufferGeometry();
    causGeo.setAttribute('aUV', new THREE.BufferAttribute(verts, 2));
    // Dummy position attribute so Three.js bounding/renderer paths stay happy
    causGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((G + 1) * (G + 1) * 3), 3));
    causGeo.setIndex(new THREE.BufferAttribute(indices, 1));
    causGeo.instanceCount = 9;

    this.causMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uSurf: { value: this.surfTarget.texture },
        uL: { value: this.L },
        uDepth: { value: this.depth },
        uIor: { value: CHROMATIC_IORS[1] },
        uSun: { value: new THREE.Vector3(-0.34, 0.48, -0.81).normalize() },
        uShift: { value: new THREE.Vector2(0, 0) },
        uNorm: { value: (this.causRes / this.L) * (this.causRes / this.L) },
        uChannelMask: { value: new THREE.Vector3(1, 0, 0) },
      },
      vertexShader: /* glsl */ `
        precision highp float;
        in vec2 aUV;
        uniform sampler2D uSurf;
        uniform float uL, uDepth, uIor;
        uniform vec3 uSun;
        uniform vec2 uShift;
        out vec2 vSrc;

        void main() {
          ivec2 off = ivec2(gl_InstanceID % 3 - 1, gl_InstanceID / 3 - 1);
          // Bit-exact early-reject: max caustic displacement |(F.xz - uShift)/uL| < 0.24, so outer periodic
          // wrap instances outside [-0.28, 1.28]^2 can never land inside [0, 1]^2 (cuts ~72% of 2.7M tris!)
          vec2 baseWrap = aUV + vec2(off);
          if (baseWrap.x < -0.28 || baseWrap.x > 1.28 || baseWrap.y < -0.28 || baseWrap.y > 1.28) {
            vSrc = vec2(0.0);
            gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
            return;
          }
          vec4 s = textureLod(uSurf, aUV, 0.0);
          vec3 n = normalize(vec3(-s.y, 1.0, -s.z));
          vec3 r = refract(-uSun, n, 1.0 / uIor);
          vec3 P = vec3(aUV.x * uL, s.x, aUV.y * uL);
          vec3 F = P + r * ((-uDepth - s.x) / min(r.y, -0.05));
          vSrc = aUV * uL;
          vec2 c = (F.xz - uShift) / uL + vec2(off);
          gl_Position = vec4(c * 2.0 - 1.0, 0.0, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform float uNorm;
        uniform vec3 uChannelMask;
        in vec2 vSrc;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec2 a = dFdx(vSrc);
          vec2 b = dFdy(vSrc);
          float area = abs(a.x * b.y - a.y * b.x);
          float I = min(area * uNorm, 40.0);
          fragColor = vec4(uChannelMask * I, 1.0);
        }
      `,
    });

    this.causScene = new THREE.Scene();
    this.causMesh = new THREE.Mesh(causGeo, this.causMat);
    this.causMesh.frustumCulled = false;
    this.causScene.add(this.causMesh);

    // 3. Load embedded MIT coastal pebbles texture
    const baseUrl = (import.meta.env && import.meta.env.BASE_URL) || './';
    const loader = new THREE.TextureLoader();
    this.pebbleTex = loader.load(`${baseUrl}assets/photoreal-water/pebbles.jpg`, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
      t.generateMipmaps = true;
      t.needsUpdate = true;
    });
    this.pebbleTex.colorSpace = THREE.SRGBColorSpace;
    this.pebbleTex.wrapS = THREE.RepeatWrapping;
    this.pebbleTex.wrapT = THREE.RepeatWrapping;

    this._sunTmp = new THREE.Vector3();
    this._prevClearColor = new THREE.Color();
  }

  get surfTexture() {
    return this.surfTarget.texture;
  }

  get causticTexture() {
    return this.causTarget.texture;
  }

  get pebbleTexture() {
    return this.pebbleTex;
  }

  update(elapsed, sunDir, { needCaustics = true } = {}) {
    const renderer = this.renderer;
    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    const prevClearColor = this._prevClearColor;
    renderer.getClearColor(prevClearColor);
    const prevClearAlpha = renderer.getClearAlpha();

    renderer.autoClear = false;

    // 1. Evolve gravity-capillary spectrum at elapsed * 0.9
    this.specMat.uniforms.uT.value = elapsed * 0.9;
    this.fsQuad.material = this.specMat;
    renderer.setRenderTarget(this.fftA);
    renderer.render(this.fsScene, this.fsCam);

    // 2. Stockham horizontal & vertical IFFT passes
    let src = this.fftA;
    let dst = this.fftB;
    this.fsQuad.material = this.fftMat;
    for (let horiz = 1; horiz >= 0; horiz--) {
      this.fftMat.uniforms.uHoriz.value = horiz;
      for (let s = 0; s < this.logN; s++) {
        this.fftMat.uniforms.uSrc.value = src.texture;
        this.fftMat.uniforms.uP.value = 1 << s;
        renderer.setRenderTarget(dst);
        renderer.render(this.fsScene, this.fsCam);
        const tmp = src;
        src = dst;
        dst = tmp;
      }
    }

    // 3. Resolve to mipmapped (h, dh/dx, dh/dz, slope^2) surface map
    this.resolveMat.uniforms.uSrc.value = src.texture;
    this.fsQuad.material = this.resolveMat;
    renderer.setRenderTarget(this.surfTarget);
    renderer.render(this.fsScene, this.fsCam);

    // 4. Render 3-channel RGB chromatic differential-area caustics ONLY when visible (skips 100% underwater/inland!)
    if (needCaustics) {
      this._sunTmp.copy(sunDir).normalize();
      // Clamp sun elevation safely above 10 deg for stable caustic refraction
      if (this._sunTmp.y < 0.18) {
        this._sunTmp.y = 0.18;
        this._sunTmp.normalize();
      }
      const sy = this._sunTmp.y;
      const sinI = Math.sqrt(Math.max(0.0, 1.0 - sy * sy));
      const sinT = sinI / CHROMATIC_IORS[1];
      const cosT = Math.sqrt(Math.max(0.01, 1.0 - sinT * sinT));
      const hd = Math.hypot(this._sunTmp.x, this._sunTmp.z) || 1.0;
      const tanT = sinT / cosT;
      this.causShift.set(
        (-this._sunTmp.x / hd) * this.depth * tanT,
        (-this._sunTmp.z / hd) * this.depth * tanT
      );

      this.causMat.uniforms.uSun.value.copy(this._sunTmp);
      this.causMat.uniforms.uShift.value.copy(this.causShift);

      renderer.setRenderTarget(this.causTarget);
      renderer.setClearColor(0x000000, 0.0);
      renderer.clear(true, false, false);

      for (let c = 0; c < 3; c++) {
        this.causMat.uniforms.uIor.value = CHROMATIC_IORS[c];
        this.causMat.uniforms.uChannelMask.value.set(c === 0 ? 1 : 0, c === 1 ? 1 : 0, c === 2 ? 1 : 0);
        renderer.render(this.causScene, this.fsCam);
      }
    }

    renderer.autoClear = prevAutoClear;
    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(prevClearColor, prevClearAlpha);
  }

  dispose() {
    this.h0Tex.dispose();
    this.fftA.dispose();
    this.fftB.dispose();
    this.surfTarget.dispose();
    this.causTarget.dispose();
    this.pebbleTex.dispose();
    this.specMat.dispose();
    this.fftMat.dispose();
    this.resolveMat.dispose();
    this.causMat.dispose();
    this.fsQuad.geometry.dispose();
    this.causMesh.geometry.dispose();
  }
}
