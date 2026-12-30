import * as THREE from 'three';

// ============================================================================
// Real-Time GPU 2D FFT Spectral Aperture Diffraction Glare Pass
// Direct Three.js WebGL2 port of photoreal-water.js (MIT License):
//   - Synthesizes a physical camera-lens aperture (near-hexagonal round stop,
//     5 hairline micro-scratches, 7 dust specks) & 2D Fourier power spectrum
//   - Integrates over 8 visible wavelengths (440-650nm) for authentic rainbow
//     prismatic diffraction fringes on EVERY dazzling sunlit water glint!
//   - Convolves thresholded HDR scene glints every frame in O(N log N) GPU time
//     via 2D Stockham FFT (constant cost whether 1 glint or 500 sun glints!).
// ============================================================================

const FULLSCREEN_VS = /* glsl */ `
  out vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

function mulberry32(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fft1(re, im, n, inv) {
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let t = re[i];
      re[i] = re[j];
      re[j] = t;
      t = im[i];
      im[i] = im[j];
      im[j] = t;
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = ((2.0 * Math.PI) / len) * (inv ? 1 : -1);
    const wr = Math.cos(ang);
    const wi = Math.sin(ang);
    const h = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1.0;
      let ci = 0.0;
      for (let k = 0; k < h; k++) {
        const a = i + k;
        const b = a + h;
        const xr = re[b] * cr - im[b] * ci;
        const xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr;
        im[b] = im[a] - xi;
        re[a] += xr;
        im[a] += xi;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}

function fft2(re, im, w, h, inv) {
  const rr = new Float32Array(w);
  const ri = new Float32Array(w);
  for (let y = 0; y < h; y++) {
    const o = y * w;
    rr.set(re.subarray(o, o + w));
    ri.set(im.subarray(o, o + w));
    fft1(rr, ri, w, inv);
    re.set(rr, o);
    im.set(ri, o);
  }
  const cr = new Float32Array(h);
  const ci = new Float32Array(h);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      cr[y] = re[y * w + x];
      ci[y] = im[y * w + x];
    }
    fft1(cr, ci, h, inv);
    for (let y = 0; y < h; y++) {
      re[y * w + x] = cr[y];
      im[y * w + x] = ci[y];
    }
  }
}

function buildSpectralAperturePSF() {
  const n = 512;
  const R = n * 0.11;
  const SS = 2;
  const D = Math.PI / 180.0;
  const re = new Float32Array(n * n);
  const im = new Float32Array(n * n);
  const flats = [0, 1, 2, 3, 4, 5].map((k) => (15 + k * 60) * D);
  const flatC = flats.map((a) => Math.cos(a));
  const flatS = flats.map((a) => Math.sin(a));
  const scratches = [
    { a: 21 * D, o: 0.12 * R, w: 2.2 },
    { a: 22.5 * D, o: -0.38 * R, w: 1.6 },
    { a: 19 * D, o: 0.55 * R, w: 1.2 },
    { a: 152 * D, o: 0.25 * R, w: 1.0 },
    { a: 84 * D, o: -0.2 * R, w: 0.8 },
  ].map((s) => ({ c: Math.cos(s.a), s: Math.sin(s.a), o: s.o, hw: s.w * 0.5 }));
  const r2 = mulberry32(3);
  const dust = Array.from({ length: 7 }, () => {
    const r = (0.015 + 0.03 * r2()) * R;
    return { x: (r2() - 0.5) * 1.4 * R, y: (r2() - 0.5) * 1.4 * R, r2: r * r };
  });

  const R2 = R * R;
  const Rflat = R * 0.955;
  const half = n * 0.5;
  const invSS2 = 1.0 / (SS * SS);

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const rx = x - half;
      const ry = y - half;
      if (rx * rx + ry * ry > (R + 2) * (R + 2)) continue;
      let acc = 0;
      for (let sy = 0; sy < SS; sy++) {
        const dy = ry + (sy + 0.5) / SS - 0.5;
        for (let sx = 0; sx < SS; sx++) {
          const dx = rx + (sx + 0.5) / SS - 0.5;
          if (dx * dx + dy * dy > R2) continue;
          let ok = true;
          for (let f = 0; f < 6; f++) {
            if (dx * flatC[f] + dy * flatS[f] > Rflat) {
              ok = false;
              break;
            }
          }
          if (ok) {
            for (let k = 0; k < 5; k++) {
              const sc = scratches[k];
              if (Math.abs(dx * sc.c + dy * sc.s - sc.o) < sc.hw) {
                ok = false;
                break;
              }
            }
          }
          if (ok) {
            for (let k = 0; k < 7; k++) {
              const d = dust[k];
              const ex = dx - d.x;
              const ey = dy - d.y;
              if (ex * ex + ey * ey < d.r2) {
                ok = false;
                break;
              }
            }
          }
          if (ok) acc++;
        }
      }
      re[y * n + x] = acc * invSS2;
    }
  }

  fft2(re, im, n, n, false);
  const P = new Float32Array(n * n);
  for (let y = 0; y < n; y++) {
    const sy = ((y + half) % n) * n;
    for (let x = 0; x < n; x++) {
      const i = sy + ((x + half) % n);
      P[y * n + x] = re[i] * re[i] + im[i] * im[i];
    }
  }

  // Integrate power spectrum across 8 visible wavelengths (440nm - 650nm) for rainbow diffraction spikes
  const bands = [
    [440, [0.10, 0.00, 0.85]],
    [470, [0.00, 0.15, 1.00]],
    [500, [0.00, 0.60, 0.55]],
    [530, [0.05, 1.00, 0.15]],
    [560, [0.45, 0.95, 0.00]],
    [590, [0.95, 0.55, 0.00]],
    [620, [1.00, 0.20, 0.00]],
    [650, [0.70, 0.05, 0.00]],
  ];
  const out = new Float32Array(n * n * 3);
  const sum = [0, 0, 0];
  const samp = (u, v) => {
    if (u < 0 || v < 0 || u >= n - 1 || v >= n - 1) return 0;
    const x0 = u | 0;
    const y0 = v | 0;
    const fx = u - x0;
    const fy = v - y0;
    const i = y0 * n + x0;
    return (P[i] * (1 - fx) + P[i + 1] * fx) * (1 - fy) + (P[i + n] * (1 - fx) + P[i + n + 1] * fx) * fy;
  };
  for (const [lam, w] of bands) {
    const s = lam / 550.0;
    const invS2 = 1.0 / (s * s);
    for (let y = 0; y < n; y++) {
      const sv = half + (y - half) / s;
      for (let x = 0; x < n; x++) {
        const val = samp(half + (x - half) / s, sv) * invS2;
        const o = (y * n + x) * 3;
        out[o] += val * w[0];
        out[o + 1] += val * w[1];
        out[o + 2] += val * w[2];
      }
    }
  }
  // Lift far-field spikes relative to central Airy core (camera lens flare profile)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const r = Math.hypot(x - half, y - half);
      const boost = 1.0 + 7.0 * Math.min(1.0, Math.max(0.0, (r - 3.0) / 30.0));
      const o = (y * n + x) * 3;
      out[o] *= boost;
      out[o + 1] *= boost;
      out[o + 2] *= boost;
      sum[0] += out[o];
      sum[1] += out[o + 1];
      sum[2] += out[o + 2];
    }
  }
  for (let i = 0; i < n * n; i++) {
    out[i * 3 + 0] /= Math.max(sum[0], 1e-12);
    out[i * 3 + 1] /= Math.max(sum[1], 1e-12);
    out[i * 3 + 2] /= Math.max(sum[2], 1e-12);
  }
  return { n, rgb: out };
}

export class DiffractionGlarePass {
  constructor(renderer, { isMobile = false } = {}) {
    this.renderer = renderer;
    this.isMobile = isMobile;
    this.supported = renderer.extensions.has('EXT_color_buffer_float');
    this.enabled = this.supported && !isMobile;

    this.psf = null;
    this.gX = 0;
    this.gY = 0;
    this.gSW = 0;
    this.gSH = 0;
    this.lastW = 0;
    this.lastH = 0;
    this.gA = [];
    this.gB = [];
    this.gK1 = null;
    this.gK2 = null;
    this.streakTarget = new THREE.WebGLRenderTarget(4, 4, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });
    this._clearFallback();

    this.scene = new THREE.Scene();
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
    this.quad.frustumCulled = false;
    this.scene.add(this.quad);

    // 1. Threshold bright HDR sun glints into RG (which=0) and B (which=1) complex planes
    this.srcMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSrc: { value: null },
        uThr: { value: 14.0 },
        uWhich: { value: 0.0 },
      },
      vertexShader: FULLSCREEN_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uSrc;
        uniform float uThr, uWhich;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec2 px = 1.0 / vec2(textureSize(uSrc, 0));
          vec3 c = vec3(0.0);
          for (int y = 0; y < 2; y++) {
            for (int x = 0; x < 2; x++) {
              vec3 tap = texture(uSrc, vUv + (vec2(float(x), float(y)) - 0.5) * px * 2.0).rgb;
              if (any(isnan(tap)) || any(isinf(tap))) tap = vec3(0.0);
              c += max(tap, vec3(0.0));
            }
          }
          c *= 0.25;
          float l = max(max(c.r, c.g), c.b);
          c *= max(l - uThr, 0.0) / max(l, 1e-4);
          c = min(c, vec3(320.0)) * 1e-3;
          fragColor = uWhich < 0.5 ? vec4(c.r, 0.0, c.g, 0.0) : vec4(c.b, 0.0, 0.0, 0.0);
        }
      `,
    });

    // 2. General Radix-2 Stockham 2D FFT butterfly (forward uSign=-1, inverse uSign=+1)
    this.fftMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSrc: { value: null },
        uP: { value: 1 },
        uHoriz: { value: 1 },
        uHalf: { value: 256 },
        uSign: { value: -1.0 },
      },
      vertexShader: FULLSCREEN_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uSrc;
        uniform int uP, uHoriz, uHalf;
        uniform float uSign;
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
          ivec2 b = uHoriz == 1 ? ivec2(i + uHalf, id.y) : ivec2(id.x, i + uHalf);
          vec4 x0 = texelFetch(uSrc, a, 0);
          vec4 x1 = texelFetch(uSrc, b, 0);
          float ang = uSign * 3.14159265359 * float(k) / float(uP);
          vec2 w = vec2(cos(ang), sin(ang));
          vec4 wx = vec4(cmul(w, x1.xy), cmul(w, x1.zw));
          fragColor = y1 ? (x0 - wx) : (x0 + wx);
        }
      `,
    });

    // 3. Complex spectral multiplication by pre-FFT'd RGB aperture PSF kernel
    this.mulMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uSrc: { value: null },
        uK: { value: null },
      },
      vertexShader: FULLSCREEN_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uSrc, uK;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        vec2 cmul(vec2 a, vec2 b) {
          return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
        }

        void main() {
          ivec2 id = ivec2(gl_FragCoord.xy);
          vec4 a = texelFetch(uSrc, id, 0);
          vec4 k = texelFetch(uK, id, 0);
          fragColor = vec4(cmul(a.xy, k.xy), cmul(a.zw, k.zw));
        }
      `,
    });

    // 4. Exact texel copy helper when FFT output lands on slot 1
    this.rawCopyMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: { uSrc: { value: null } },
      vertexShader: FULLSCREEN_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uSrc;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;
        void main() {
          fragColor = texelFetch(uSrc, ivec2(gl_FragCoord.xy), 0);
        }
      `,
    });

    // 5. Recombine RG & B convolved planes back into linear HDR glare texture
    this.outMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uA: { value: null },
        uB: { value: null },
      },
      vertexShader: FULLSCREEN_VS,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D uA, uB;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;
        void main() {
          ivec2 id = ivec2(gl_FragCoord.xy);
          vec4 a = texelFetch(uA, id, 0);
          vec4 b = texelFetch(uB, id, 0);
          fragColor = vec4(max(vec3(a.x, a.z, b.x), 0.0) * 1e3, 1.0);
        }
      `,
    });

    this.tick = 0;
    this._prevClearColor = new THREE.Color();
  }

  get texture() {
    return this.streakTarget.texture;
  }

  _clearFallback() {
    const prevTarget = this.renderer.getRenderTarget();
    const prevCol = new THREE.Color();
    this.renderer.getClearColor(prevCol);
    const prevAlpha = this.renderer.getClearAlpha();
    this.renderer.setRenderTarget(this.streakTarget);
    this.renderer.setClearColor(0x000000, 0.0);
    this.renderer.clear(true, false, false);
    this.renderer.setRenderTarget(prevTarget);
    this.renderer.setClearColor(prevCol, prevAlpha);
  }

  resize(width, height) {
    if (!this.enabled) return;
    const W = Math.max(1, Math.round(width));
    const H = Math.max(1, Math.round(height));
    if (W === this.lastW && H === this.lastH && this.gK1) return;
    this.lastW = W;
    this.lastH = H;

    for (const r of [...this.gA, ...this.gB]) r.dispose();
    if (this.gK1) this.gK1.dispose();
    if (this.gK2) this.gK2.dispose();
    this.streakTarget.dispose();

    const gX = W >= H ? 512 : 256;
    const gY = W >= H ? 256 : 512;
    const f = Math.min((gX * 0.75) / W, (gY * 0.75) / H);
    const gSW = Math.max(1, Math.round(W * f));
    const gSH = Math.max(1, Math.round(H * f));
    this.gX = gX;
    this.gY = gY;
    this.gSW = gSW;
    this.gSH = gSH;

    const rtOpts = {
      type: THREE.FloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      generateMipmaps: false,
      depthBuffer: false,
      stencilBuffer: false,
    };
    this.gA = [new THREE.WebGLRenderTarget(gX, gY, rtOpts), new THREE.WebGLRenderTarget(gX, gY, rtOpts)];
    this.gB = [new THREE.WebGLRenderTarget(gX, gY, rtOpts), new THREE.WebGLRenderTarget(gX, gY, rtOpts)];
    this.streakTarget = new THREE.WebGLRenderTarget(gSW, gSH, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      generateMipmaps: false,
      depthBuffer: false,
      stencilBuffer: false,
    });
    this._clearFallback();

    if (!this.psf) this.psf = buildSpectralAperturePSF();
    const n = this.psf.n;
    const KH = 1.15 * gSH;
    const sc = n / KH;
    const kr = [0, 1, 2].map(() => ({ re: new Float32Array(gX * gY), im: new Float32Array(gX * gY) }));
    const tot = [0, 0, 0];
    const P = this.psf.rgb;

    for (let gy = -gY / 2; gy < gY / 2; gy++) {
      for (let gx = -gX / 2; gx < gX / 2; gx++) {
        const u = n * 0.5 + gx * sc;
        const v = n * 0.5 + gy * sc;
        if (u < 0 || v < 0 || u >= n - 1 || v >= n - 1) continue;
        const x0 = u | 0;
        const y0 = v | 0;
        const fx = u - x0;
        const fy = v - y0;
        const i = ((gy + gY) % gY) * gX + ((gx + gX) % gX);
        for (let c = 0; c < 3; c++) {
          const a = (y0 * n + x0) * 3 + c;
          const val = (P[a] * (1 - fx) + P[a + 3] * fx) * (1 - fy) + (P[a + n * 3] * (1 - fx) + P[a + n * 3 + 3] * fx) * fy;
          kr[c].re[i] = val;
          tot[c] += val;
        }
      }
    }

    const norm = 1.0 / (gX * gY);
    for (let c = 0; c < 3; c++) {
      const invTot = norm / Math.max(tot[c], 1e-12);
      for (let i = 0; i < gX * gY; i++) kr[c].re[i] *= invTot;
      fft2(kr[c].re, kr[c].im, gX, gY, false);
    }

    const d1 = new Float32Array(gX * gY * 4);
    const d2 = new Float32Array(gX * gY * 4);
    for (let i = 0; i < gX * gY; i++) {
      d1[i * 4 + 0] = kr[0].re[i];
      d1[i * 4 + 1] = kr[0].im[i];
      d1[i * 4 + 2] = kr[1].re[i];
      d1[i * 4 + 3] = kr[1].im[i];
      d2[i * 4 + 0] = kr[2].re[i];
      d2[i * 4 + 1] = kr[2].im[i];
    }
    this.gK1 = new THREE.DataTexture(d1, gX, gY, THREE.RGBAFormat, THREE.FloatType);
    this.gK1.minFilter = THREE.NearestFilter;
    this.gK1.magFilter = THREE.NearestFilter;
    this.gK1.needsUpdate = true;

    this.gK2 = new THREE.DataTexture(d2, gX, gY, THREE.RGBAFormat, THREE.FloatType);
    this.gK2.minFilter = THREE.NearestFilter;
    this.gK2.magFilter = THREE.NearestFilter;
    this.gK2.needsUpdate = true;
  }

  _fftGrid(pair, sign) {
    const renderer = this.renderer;
    this.quad.material = this.fftMat;
    this.fftMat.uniforms.uSign.value = sign;
    let src = 0;
    for (const [horiz, len] of [[1, this.gX], [0, this.gY]]) {
      this.fftMat.uniforms.uHoriz.value = horiz;
      this.fftMat.uniforms.uHalf.value = len >> 1;
      for (let p = 1; p < len; p <<= 1) {
        this.fftMat.uniforms.uSrc.value = pair[src].texture;
        this.fftMat.uniforms.uP.value = p;
        pair[1 - src].viewport.set(0, 0, this.gX, this.gY);
        renderer.setRenderTarget(pair[1 - src]);
        renderer.render(this.scene, this.camera);
        src = 1 - src;
      }
    }
    return src;
  }

  render(hdrTexture, active = true, quality = 'auto') {
    if (!this.enabled || !active || !this.gK1 || quality === 'tv' || quality === 'low') {
      return false;
    }
    const every = quality === 'max' ? 1 : quality === 'auto' ? 2 : 3;
    if (this.tick++ % every !== 0) return true;

    const renderer = this.renderer;
    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    const prevClearColor = this._prevClearColor;
    renderer.getClearColor(prevClearColor);
    const prevClearAlpha = renderer.getClearAlpha();

    renderer.autoClear = false;
    renderer.setClearColor(0x000000, 0.0);

    // 1. Threshold bright glints into zero-padded gSW x gSH sub-region of gX x gY FFT grid
    this.srcMat.uniforms.uSrc.value = hdrTexture;
    this.quad.material = this.srcMat;
    for (const [pair, which] of [[this.gA, 0.0], [this.gB, 1.0]]) {
      pair[0].viewport.set(0, 0, this.gX, this.gY);
      renderer.setRenderTarget(pair[0]);
      renderer.clear(true, false, false);
      pair[0].viewport.set(0, 0, this.gSW, this.gSH);
      this.srcMat.uniforms.uWhich.value = which;
      renderer.setRenderTarget(pair[0]);
      renderer.render(this.scene, this.camera);
      pair[0].viewport.set(0, 0, this.gX, this.gY);
    }

    // 2. Forward 2D FFT -> Multiply by spectral PSF -> Inverse 2D FFT
    const res = [];
    for (const [pair, K] of [[this.gA, this.gK1], [this.gB, this.gK2]]) {
      let s = this._fftGrid(pair, -1.0);
      this.mulMat.uniforms.uSrc.value = pair[s].texture;
      this.mulMat.uniforms.uK.value = K;
      this.quad.material = this.mulMat;
      pair[1 - s].viewport.set(0, 0, this.gX, this.gY);
      renderer.setRenderTarget(pair[1 - s]);
      renderer.render(this.scene, this.camera);
      s = 1 - s;
      if (s !== 0) {
        this.rawCopyMat.uniforms.uSrc.value = pair[1].texture;
        this.quad.material = this.rawCopyMat;
        pair[0].viewport.set(0, 0, this.gX, this.gY);
        renderer.setRenderTarget(pair[0]);
        renderer.render(this.scene, this.camera);
      }
      const finalIdx = this._fftGrid(pair, 1.0);
      res.push(pair[finalIdx]);
    }

    // 3. Recombine RG & B into linear HDR streakTarget (gSW x gSH)
    this.outMat.uniforms.uA.value = res[0].texture;
    this.outMat.uniforms.uB.value = res[1].texture;
    this.quad.material = this.outMat;
    renderer.setRenderTarget(this.streakTarget);
    renderer.render(this.scene, this.camera);

    renderer.autoClear = prevAutoClear;
    renderer.setRenderTarget(prevTarget);
    renderer.setClearColor(prevClearColor, prevClearAlpha);
    return true;
  }

  dispose() {
    for (const r of [...this.gA, ...this.gB]) r.dispose();
    if (this.gK1) this.gK1.dispose();
    if (this.gK2) this.gK2.dispose();
    this.streakTarget.dispose();
    this.srcMat.dispose();
    this.fftMat.dispose();
    this.mulMat.dispose();
    this.rawCopyMat.dispose();
    this.outMat.dispose();
    this.quad.geometry.dispose();
  }
}
