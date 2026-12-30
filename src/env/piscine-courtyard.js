import * as THREE from 'three';
import { PISCINE_TRANSFORM } from './piscine-gi.js';
import { createWorldGpuGrassField } from './gpu-computed-grass.js';
import {
  addInstancedAshForest,
  ashMedium,
  createStructuredAshMaterials,
} from './structured-ash-tree.js';

// ============================================================================
// Afterlight · Piscine des Ormes — Abandoned Parking Lot & Overgrown Courtyard
//  1:1 Exterior Continuity Matching Inside-Window Vista (media_1797177824313):
//   - Rotated Piscine's 8 tall broken arched windows (-lx) open directly onto:
//     * Overgrown brick-rubble forecourt + leaning green/gold "PISCINE DES ORMES"
//       sunburst signboard
//     * Iconic weathered white/cream vintage camper van with steel roof cargo rack
//     * Sagging diamond-mesh chain-link fence + tall sunlit golden-green poplars/birches
//     * Wooden utility poles & catenary overhead power lines
//     * Historic classical arched "BAINS-DOUCHES" stone annex with terracotta roof
//   - Seamlessly connects directly to the Vermilion-Red Creek-Mouth Bridge East Exit
//     via a wide cracked-asphalt driveway, weathered Art-Deco limestone entrance gate
//     piers, half-raised rusted red/white barrier boom arm, mossy ticket kiosk,
//     upper roadside overlook parking bays (faded white lines, wheel-stops, dusty
//     abandoned vintage cars) & grand limestone pedestrian staircase!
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
function createRng(seed = 408913) {
  let s = seed | 0;
  const rng = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.range = (a, b) => a + rng() * (b - a);
  return rng;
}
function attachShared(mat, sharedUniforms) {
  for (const k of Object.keys(sharedUniforms)) mat.uniforms[k] = sharedUniforms[k];
  return mat;
}

const YARD_COMMON_GLSL = /* glsl */ `
  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uAirSunDir;
  uniform float uStorm;
  uniform float uForestDrive;
  uniform float uCoastalTrail;
  uniform float uLightning;
  uniform vec3 uCarHeadlightPos;
  uniform vec3 uCarHeadlightDir;
  uniform float uCarHeadlightOn;

  const vec3 YD_FD_SUN = vec3(-0.4702, 0.0993, -0.8769);

  float yss(float a, float b, float x) {
    float t = clamp((x - a) / (b - a), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }
  float yHash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float yNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(yHash(i), yHash(i + vec2(1.0, 0.0)), u.x),
      mix(yHash(i + vec2(0.0, 1.0)), yHash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float yFbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 m = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * yNoise(p);
      p = m * p * 2.03 + vec2(13.7, 7.1);
      a *= 0.52;
    }
    return v;
  }
  float yCrack(vec2 p) {
    vec2 ij = floor(p);
    vec2 f = fract(p);
    float a = 8.0, b = 8.0;
    for (int x = -1; x <= 1; x++) {
      for (int y = -1; y <= 1; y++) {
        vec2 u = vec2(float(x), float(y));
        vec2 h = vec2(yHash(ij + u), yHash(ij + u + vec2(17.3, 31.7)));
        vec2 d = u + 0.18 + 0.64 * h - f;
        float dd = dot(d, d);
        b = min(b, max(a, dd));
        a = min(a, dd);
      }
    }
    return sqrt(b) - sqrt(a);
  }
  vec3 evalYardHeadlight(vec3 wPos, vec3 n, vec3 V, vec3 alb) {
    if (uCarHeadlightOn < 0.01) return vec3(0.0);
    vec3 toP = wPos - uCarHeadlightPos;
    float d = length(toP);
    if (d < 0.3 || d > 75.0) return vec3(0.0);
    vec3 dir = toP / d;
    float cosA = dot(dir, normalize(uCarHeadlightDir));
    float cone = yss(0.76, 0.97, cosA);
    if (cone < 0.002) return vec3(0.0);
    float att = 1.0 / (1.0 + 0.02 * d + 0.0022 * d * d);
    return vec3(2.2, 1.92, 1.42) * uCarHeadlightOn * cone * att * alb * max(dot(n, -dir), 0.15);
  }
  vec3 applyYardFog(vec3 col, vec3 wPos) {
    float dist = length(wPos - uCamPos);
    vec3 calmSky = mix(vec3(0.42, 0.64, 0.80), vec3(0.68, 0.44, 0.24), uForestDrive * 0.72);
    float calmH = clamp(1.0 - exp(-max(0.0, dist - 22.0) * 0.0012), 0.0, 0.82);
    vec3 calmCol = mix(col, calmSky, calmH);
    vec3 stormSky = vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning;
    float stormH = clamp(1.0 - exp(-max(0.0, dist - 14.0) * (0.0042 + 0.0018 * uStorm)), 0.0, 0.94);
    vec3 stormCol = mix(col * (0.25 + uLightning * 0.45), stormSky, stormH);
    return mix(calmCol, stormCol, uStorm);
  }
`;

function createCanvasTex(w, h, drawFn, { repeat = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  return tex;
}

// 1. Vintage Weathered Green-and-Gold "PISCINE DES ORMES" Sunburst Signboard (exact media_1797177824313 foreground!)
function createPiscineSignTexture(subtitle = 'DES ORMES') {
  return createCanvasTex(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#17382f');
    g.addColorStop(0.55, '#122c26');
    g.addColorStop(1, '#0d201c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Ornate Art-Deco weathered gold double border
    ctx.strokeStyle = '#c89e4b';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = '#8f6c2e';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, w - 52, h - 52);

    // Art-Deco rising sunburst emblem at top center
    ctx.save();
    ctx.translate(w * 0.5, 80);
    ctx.fillStyle = '#d7ac54';
    ctx.beginPath();
    ctx.arc(0, 0, 22, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#d7ac54';
    ctx.lineWidth = 4;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + (i / 8) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28);
      ctx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#e2bb67';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PISCINE', w * 0.5, 142);

    ctx.fillStyle = '#c9a359';
    ctx.font = '600 32px Georgia, serif';
    ctx.fillText(subtitle, w * 0.5, 200);

    // Realistic rust streaks & peeling grime patina
    for (let i = 0; i < 90; i++) {
      const x = ((i * 73) % w);
      const y = ((i * 41) % h);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(84, 42, 18, 0.34)' : 'rgba(26, 44, 24, 0.24)';
      ctx.fillRect(x, y, 10 + (i % 24), 4 + (i % 18));
    }
  });
}

// 2. Carved Weathered Limestone "BAINS-DOUCHES" Lintel Frieze (exact background annex in media_1797177824313!)
function createBainsDouchesTexture() {
  return createCanvasTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#9c9282';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6c6356';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#4e473c';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BAINS-DOUCHES', w * 0.5, h * 0.54);
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(55,66,42,0.22)' : 'rgba(42,36,28,0.18)';
      ctx.fillRect((i * 89) % w, (i * 37) % h, 18, 12);
    }
  });
}

// 3. Procedural Alpha-Cutout Diamond Chain-Link Fence Texture
function createChainLinkTexture() {
  return createCanvasTex(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(130, 126, 118, 0.88)';
    ctx.lineWidth = 3.2;
    const step = 32;
    for (let x = -h; x < w + h; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + h, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    // Subtle rusty patches on wire links
    ctx.fillStyle = 'rgba(116, 62, 32, 0.35)';
    ctx.fillRect(14, 24, 34, 26);
    ctx.fillRect(72, 68, 36, 32);
  }, { repeat: true });
}

// 4. Cracked-Asphalt Abandoned Parking Lot & Courtyard Material (Faded White Stall Lines + Voronoi Cracks + Moss + Puddles!)
function createAbandonedParkingAsphaltMat(sharedUniforms, { isUpper = false } = {}) {
  return attachShared(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: {
        uIsUpper: { value: isUpper ? 1.0 : 0.0 },
      },
      vertexShader: /* glsl */ `
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vLocalXZ;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * normal);
          vLocalXZ = uv; // stores exact meter coordinates (lx, lz) in parking deck!
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${YARD_COMMON_GLSL}
        uniform float uIsUpper;
        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vLocalXZ;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec2 p = vLocalXZ;
          float macro = yFbm(p * 0.24);
          float grit = yFbm(p * 3.8);
          float fine = yNoise(p * 18.0);
          float crack = yCrack(p * 0.58 + vec2(macro * 0.35));
          float fissure = (1.0 - yss(0.012, 0.052, crack)) * yss(0.24, 0.72, macro);
          float weedCrack = (1.0 - yss(0.008, 0.068, crack)) * yss(0.46, 0.80, yFbm(p * 0.42 + vec2(4.1, 9.3)));

          // Sun-bleached weathered charcoal-gray abandoned asphalt + dirty ochre dust
          vec3 col = mix(vec3(0.088, 0.090, 0.094), vec3(0.165, 0.156, 0.140), macro);
          col *= (0.76 + 0.34 * grit + 0.12 * fine);
          col = mix(col, vec3(0.025, 0.024, 0.022), fissure * 0.85);

          // Faded weathered white parking stall lines!
          float paintMask = 0.0;
          if (uIsUpper > 0.5) {
            // Upper roadside overlook lot: 5 perpendicular stalls along north curb (p.x ∈ [0..7.5], p.y ∈ [0..12.2])
            float inStallDepth = yss(0.4, 0.6, p.x) * (1.0 - yss(5.1, 5.3, p.x));
            float stallRep = abs(fract((p.y - 0.5) / 2.65) - 0.5) * 2.65;
            float stallLine = (1.0 - yss(0.065, 0.095, stallRep)) * inStallDepth * yss(0.2, 0.5, p.y) * (1.0 - yss(11.4, 11.8, p.y));
            float endBar = (1.0 - yss(0.07, 0.10, abs(p.x - 5.2))) * yss(0.5, 0.7, p.y) * (1.0 - yss(11.3, 11.6, p.y));
            paintMask = max(stallLine, endBar);
          } else {
            // Lower courtyard parking bays:
            // Row A along West parking strip (p.y ∈ [5.5..18.0], p.x ∈ [-25.5..-20.2]) + Row B along East courtyard!
            float inRowA = yss(-25.4, -25.1, p.x) * (1.0 - yss(-20.4, -20.1, p.x)) * yss(6.0, 6.4, p.y) * (1.0 - yss(17.4, 17.8, p.y));
            float repA = abs(fract((p.y - 6.2) / 2.8) - 0.5) * 2.8;
            float lineA = (1.0 - yss(0.065, 0.095, repA)) * inRowA;
            float barA = (1.0 - yss(0.07, 0.10, abs(p.x + 20.3))) * yss(6.2, 6.5, p.y) * (1.0 - yss(17.4, 17.7, p.y));
            // Subtle faded edge lane markings along south courtyard apron near Piscine windows
            float apronLine = (1.0 - yss(0.07, 0.10, abs(p.x + 13.8))) * yss(-14.5, -13.5, p.y) * (1.0 - yss(15.5, 16.5, p.y)) * 0.55;
            paintMask = max(max(lineA, barA), apronLine);
          }
          float paintWear = yss(0.22, 0.76, grit * 0.72 + yFbm(p * 1.4) * 0.55) * (1.0 - fissure * 0.85);
          col = mix(col, vec3(0.62, 0.60, 0.54), paintMask * paintWear * 0.78);

          // Overgrown mossy cracks, creeping weeds along borders & scattered golden fallen leaves
          float mossPatch = clamp(weedCrack * 0.92 + yss(0.62, 0.86, yFbm(p * 0.36 + vec2(9.2, 2.7))) * 0.45, 0.0, 0.88);
          vec3 mossCol = mix(vec3(0.045, 0.088, 0.022), vec3(0.115, 0.145, 0.032), grit);
          col = mix(col, mossCol, mossPatch * 0.78);

          // Damp rainwater puddles catching bright sky reflection in low cracked asphalt hollows!
          float puddle = yss(0.64, 0.78, yFbm(p * 0.28 + vec2(3.4, 6.2)) + uStorm * 0.30) * (1.0 - mossPatch);
          col *= mix(1.0, 0.52, puddle);

          vec3 n = normalize(vNorm + vec3((grit - 0.5) * 0.08, 0.0, (fine - 0.5) * 0.08) * (1.0 - puddle * 0.9));
          vec3 V = normalize(uCamPos - vWPos);
          vec3 sunDir = normalize(mix(uAirSunDir, YD_FD_SUN, uForestDrive * 0.65));
          vec3 sunCol = mix(vec3(1.95, 1.68, 1.25), vec3(2.85, 1.62, 0.80), uForestDrive * 0.65);
          vec3 skyCol = mix(vec3(0.32, 0.50, 0.70), vec3(0.34, 0.38, 0.52), uForestDrive * 0.65);

          float ndl = max(dot(n, sunDir), 0.0);
          vec3 H = normalize(V + sunDir);
          float spec = pow(max(dot(n, H), 0.0), mix(24.0, 140.0, puddle)) * mix(0.08, 0.95, puddle);
          float fres = (0.04 + 0.88 * pow(1.0 - max(dot(n, V), 0.0), 4.2)) * (0.14 + 0.82 * puddle);

          vec3 lit = col * (skyCol * 0.62 + sunCol * ndl * 0.66) + sunCol * spec * 0.45 + skyCol * fres * 0.92
            + evalYardHeadlight(vWPos, n, V, col);
          fragColor = vec4(applyYardFog(lit, vWPos), 1.0);
        }
      `,
    }),
    sharedUniforms
  );
}

// 5. Unified Weathered Architectural / Prop / Vehicle Material (Limestone, Terracotta, Brick, Rusted Iron, Dusty Paint, Lamps!)
function createYardPropMaterial(sharedUniforms, { baseColor, roughness = 0.65, metalness = 0.05, weather = 0.7, map = null, emissive = [0, 0, 0], alphaTest = 0.0 } = {}) {
  return attachShared(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      transparent: alphaTest > 0.0,
      uniforms: {
        uBaseCol: { value: new THREE.Color(...baseColor) },
        uEmissive: { value: new THREE.Color(...emissive) },
        uRough: { value: roughness },
        uMetal: { value: metalness },
        uWeather: { value: weather },
        uHasMap: { value: map ? 1.0 : 0.0 },
        uMap: { value: map },
        uAlphaTest: { value: alphaTest },
      },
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
        ${YARD_COMMON_GLSL}
        uniform vec3 uBaseCol;
        uniform vec3 uEmissive;
        uniform float uRough;
        uniform float uMetal;
        uniform float uWeather;
        uniform float uHasMap;
        uniform sampler2D uMap;
        uniform float uAlphaTest;
        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vUv;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec3 n = normalize(vNorm);
          vec3 V = normalize(uCamPos - vWPos);
          if (dot(n, V) < 0.0) n = -n;

          vec4 texel = uHasMap > 0.5 ? texture(uMap, vUv) : vec4(1.0);
          if (uAlphaTest > 0.0 && texel.a < uAlphaTest) discard;

          float gN = yFbm(vWPos.xz * 0.75 + vWPos.y * 0.85);
          float grime = yFbm(vWPos.xy * 1.9 + vWPos.z * 1.4);
          vec3 col = uBaseCol * texel.rgb;
          if (uWeather > 0.05) {
            col *= (0.76 + 0.36 * gN);
            float rustOrMoss = yss(0.56, 0.86, grime + max(n.y, 0.0) * 0.25) * uWeather;
            vec3 patCol = uMetal > 0.3 ? vec3(0.24, 0.095, 0.036) : vec3(0.065, 0.105, 0.032);
            col = mix(col, patCol, rustOrMoss * 0.48);
          }

          vec3 sunDir = normalize(mix(uAirSunDir, YD_FD_SUN, uForestDrive * 0.65));
          vec3 sunCol = mix(vec3(1.95, 1.68, 1.25), vec3(2.85, 1.62, 0.80), uForestDrive * 0.65);
          vec3 skyCol = mix(vec3(0.32, 0.50, 0.70), vec3(0.34, 0.38, 0.52), uForestDrive * 0.65);

          float ndl = max(dot(n, sunDir), 0.0);
          vec3 H = normalize(V + sunDir);
          float spec = pow(max(dot(n, H), 0.0), mix(96.0, 14.0, uRough)) * (0.14 + 0.55 * uMetal + 0.25 * (1.0 - uRough));
          vec3 amb = mix(vec3(0.08, 0.075, 0.068), skyCol * 0.78, n.y * 0.5 + 0.5);
          vec3 lit = col * (amb + sunCol * ndl * 0.66) + sunCol * spec * 0.40 + uEmissive * mix(1.0, 1.8, uStorm)
            + evalYardHeadlight(vWPos, n, V, col);
          fragColor = vec4(applyYardFog(lit, vWPos), texel.a);
        }
      `,
    }),
    sharedUniforms
  );
}

// 3B. Photorealistic Alpha-Cutout Deciduous Birch/Poplar Branch Cluster Texture (Individual Serrated Leaves + Twigs!)
function createLeafClusterTexture() {
  return createCanvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const lRng = createRng(41782);
    // Fine dark branching twigs radiating from lower center
    ctx.strokeStyle = 'rgba(54, 42, 26, 0.92)';
    ctx.lineCap = 'round';
    const branches = [
      [128, 240, 128, 52, 3.6],
      [128, 195, 58, 118, 2.4],
      [128, 185, 198, 108, 2.4],
      [128, 138, 66, 68, 2.0],
      [128, 126, 192, 62, 2.0],
      [92, 152, 42, 146, 1.5],
      [164, 145, 214, 142, 1.5],
    ];
    for (const [x0, y0, x1, y1, lw] of branches) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) * 0.5 + lRng.range(-12, 12), (y0 + y1) * 0.5, x1, y1);
      ctx.stroke();
    }
    // Paint ~115 crisp individual elliptical/ovate deciduous leaves with midribs & sunlit tips!
    for (let i = 0; i < 115; i++) {
      const ang = lRng() * Math.PI * 2;
      const rad = Math.pow(lRng(), 0.62) * 96;
      const lx = 128 + Math.cos(ang) * rad;
      const ly = 122 + Math.sin(ang) * rad * 0.96;
      if (lx < 12 || lx > 244 || ly < 10 || ly > 236) continue;
      const rot = ang + lRng.range(-0.65, 0.65);
      const len = lRng.range(11, 21);
      const wid = len * lRng.range(0.46, 0.68);
      const shade = lRng();
      const r = Math.round(lerp(135, 232, shade));
      const g = Math.round(lerp(168, 244, shade));
      const b = Math.round(lerp(68, 122, shade * 0.7));
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.moveTo(-len * 0.5, 0);
      ctx.quadraticCurveTo(0, -wid, len * 0.58, 0);
      ctx.quadraticCurveTo(0, wid, -len * 0.5, 0);
      ctx.fill();
      ctx.strokeStyle = 'rgba(42, 58, 18, 0.45)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(-len * 0.45, 0);
      ctx.lineTo(len * 0.48, 0);
      ctx.stroke();
      ctx.restore();
    }
  });
}

// 3C. Weathered Rusty Cream Vintage Camper Van Panel Texture (Dripping Rust Streaks, Peeling Paint, Seams & Grime!)
function createRustyVanTexture() {
  return createCanvasTex(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#cfc6b4');
    g.addColorStop(0.55, '#beb29c');
    g.addColorStop(1, '#8b7a62');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Subtle faded retro ochre side beltline stripe
    ctx.fillStyle = 'rgba(138, 92, 46, 0.34)';
    ctx.fillRect(0, h * 0.52, w, 18);
    ctx.fillStyle = 'rgba(64, 48, 34, 0.45)';
    ctx.fillRect(0, h * 0.555, w, 4);

    // Corrugated horizontal body press lines & vertical door seams
    ctx.strokeStyle = 'rgba(52, 42, 32, 0.38)';
    ctx.lineWidth = 3;
    for (const dx of [145, 310, 442]) {
      ctx.beginPath();
      ctx.moveTo(dx, 20);
      ctx.lineTo(dx, h - 20);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(70, 56, 40, 0.25)';
    ctx.lineWidth = 2;
    for (let y = 265; y < 385; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Organic weathered vertical rust drips & mottled oxidation (soft radial blooms + thin feathered drips — ZERO square boxes!)
    const vRng = createRng(78219);
    for (let i = 0; i < 140; i++) {
      const rx = vRng() * w;
      const ry = vRng() < 0.45 ? vRng.range(0, 90) : vRng.range(140, 440);
      const rw = vRng.range(2.5, 9.5);
      const rh = vRng.range(28, 145);
      const rg = ctx.createLinearGradient(0, ry, 0, ry + rh);
      rg.addColorStop(0, 'rgba(116, 48, 20, 0.52)');
      rg.addColorStop(0.5, 'rgba(142, 66, 26, 0.30)');
      rg.addColorStop(1, 'rgba(110, 50, 20, 0.0)');
      ctx.strokeStyle = rg;
      ctx.lineWidth = rw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + vRng.range(-4, 4), ry + rh * 0.5, rx + vRng.range(-3, 3), ry + rh);
      ctx.stroke();
    }
    // Soft feathered oxidized rust blotches along lower rocker panels, roof seam & wheel wells
    for (let i = 0; i < 110; i++) {
      const bx = vRng() * w;
      const by = vRng() < 0.58 ? vRng.range(320, 512) : vRng.range(0, 320);
      const br = vRng.range(10, 42);
      const radG = ctx.createRadialGradient(bx, by, 1, bx, by, br);
      radG.addColorStop(0, 'rgba(102, 42, 18, 0.54)');
      radG.addColorStop(0.5, 'rgba(138, 64, 26, 0.30)');
      radG.addColorStop(1, 'rgba(102, 42, 18, 0.0)');
      ctx.fillStyle = radG;
      ctx.beginPath();
      ctx.ellipse(bx, by, br * vRng.range(0.7, 1.3), br * vRng.range(0.6, 1.2), vRng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lower mud splatter & green moss along bottom rocker sill
    const mudG = ctx.createLinearGradient(0, h * 0.76, 0, h);
    mudG.addColorStop(0, 'rgba(54, 44, 30, 0.0)');
    mudG.addColorStop(0.6, 'rgba(58, 46, 30, 0.55)');
    mudG.addColorStop(1, 'rgba(38, 34, 22, 0.85)');
    ctx.fillStyle = mudG;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);
  }, { repeat: true });
}

// 3D. Weathered Limestone & Cracked Plaster Wall Texture (for Gate Piers, Ticket Kiosk & BAINS-DOUCHES!)
function createWeatheredStoneTexture() {
  return createCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#aba08d';
    ctx.fillRect(0, 0, w, h);
    const sRng = createRng(33104);
    // Ashlar stone courses
    ctx.strokeStyle = 'rgba(64, 58, 48, 0.30)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
      const off = (row % 2) * 32;
      for (let x = off; x < w; x += 64) {
        ctx.fillStyle = `rgba(${150 + Math.round(sRng.range(-18, 18))},${140 + Math.round(sRng.range(-16, 16))},${122 + Math.round(sRng.range(-14, 14))},0.35)`;
        ctx.fillRect(x + 1, y + 1, 62, 30);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 32);
        ctx.stroke();
      }
    }
    // Damp moss & rain-drip streaks
    for (let i = 0; i < 65; i++) {
      const x = sRng() * w;
      const y = sRng() * h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(52, 68, 32, 0.24)' : 'rgba(58, 44, 30, 0.22)';
      ctx.fillRect(x, y, sRng.range(6, 22), sRng.range(14, 58));
    }
  }, { repeat: true });
}

// 6. Sunlit Translucent Golden-Green Deciduous Courtyard Trees (Alpha-Cutout Botanical Birch/Poplar Foliage!)
function createCourtyardLeafMat(sharedUniforms, leafTex) {
  return attachShared(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: {
        uLeafTex: { value: leafTex },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        in vec4 aTint;
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vUv;
        out vec4 vTint;
        void main() {
          vec3 lp = position;
          float sway = sin(uTime * 1.55 + aTint.w * 21.0 + lp.y * 0.55) * 0.08 * clamp(lp.y * 0.14, 0.06, 1.2);
          lp.x += sway;
          lp.z += cos(uTime * 1.25 + aTint.w * 15.0 + lp.x * 0.4) * 0.05 * clamp(lp.y * 0.14, 0.06, 1.2);
          vec4 wp = modelMatrix * instanceMatrix * vec4(lp, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
          vUv = uv;
          vTint = aTint;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${YARD_COMMON_GLSL}
        uniform sampler2D uLeafTex;
        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vUv;
        in vec4 vTint;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec4 leaf = texture(uLeafTex, vUv);
          if (leaf.a < 0.34) discard;

          vec3 n = normalize(vNorm);
          vec3 V = normalize(uCamPos - vWPos);
          if (dot(n, V) < 0.0) n = -n;
          vec3 sunDir = normalize(mix(uAirSunDir, YD_FD_SUN, uForestDrive * 0.65));
          vec3 sunCol = mix(vec3(2.05, 1.72, 1.20), vec3(3.0, 1.65, 0.78), uForestDrive * 0.65);
          vec3 skyCol = mix(vec3(0.32, 0.50, 0.70), vec3(0.34, 0.38, 0.52), uForestDrive * 0.65);

          vec3 base = vTint.rgb * leaf.rgb * 1.35;
          float nl = dot(n, sunDir);
          float wrap = clamp(0.24 + 0.76 * nl, 0.0, 1.0);
          float back = pow(max(dot(-V, sunDir), 0.0), 3.6);
          // Warm backlit lime-gold translucent foliage glow (exact sunlit courtyard trees in media_1797177824313!)
          vec3 trans = vec3(0.76, 0.90, 0.22) * (max(-nl, 0.0) * 0.42 + back * 0.85);
          float crownAO = clamp(0.42 + 0.58 * vUv.y, 0.35, 1.0);
          vec3 lit = base * crownAO * (skyCol * 0.56 + sunCol * (wrap * 0.64 + trans * 0.66));
          fragColor = vec4(applyYardFog(lit, vWPos), 1.0);
        }
      `,
    }),
    sharedUniforms
  );
}

// 6B. Wild Overgrown Asphalt-Crack Grass & Tall Weed Tufts (Tapered Intersecting Blades — ZERO Blobby Domes!)
function createGrassTuftMat(sharedUniforms) {
  return attachShared(
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      side: THREE.DoubleSide,
      uniforms: {},
      vertexShader: /* glsl */ `
        uniform float uTime;
        in vec4 aTint;
        out vec3 vWPos;
        out vec3 vNorm;
        out vec2 vUv;
        out vec4 vTint;
        void main() {
          vec3 lp = position;
          float bend = sin(uTime * 1.9 + aTint.w * 19.0 + lp.x * 2.5) * 0.06 * uv.y * uv.y;
          lp.x += bend;
          vec4 wp = modelMatrix * instanceMatrix * vec4(lp, 1.0);
          vWPos = wp.xyz;
          vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
          vUv = uv;
          vTint = aTint;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        ${YARD_COMMON_GLSL}
        in vec3 vWPos;
        in vec3 vNorm;
        in vec2 vUv;
        in vec4 vTint;
        layout(location = 0) out vec4 fragColor;

        void main() {
          vec3 n = normalize(vNorm);
          vec3 V = normalize(uCamPos - vWPos);
          if (dot(n, V) < 0.0) n = -n;
          vec3 sunDir = normalize(mix(uAirSunDir, YD_FD_SUN, uForestDrive * 0.65));
          vec3 sunCol = mix(vec3(1.95, 1.68, 1.20), vec3(2.85, 1.60, 0.78), uForestDrive * 0.65);
          vec3 skyCol = mix(vec3(0.32, 0.50, 0.70), vec3(0.34, 0.38, 0.52), uForestDrive * 0.65);
          // Deep shaded mossy root -> warm golden-olive sunlit blade tip!
          vec3 rootCol = vTint.rgb * 0.42;
          vec3 tipCol = mix(vTint.rgb * 1.45, vec3(0.48, 0.44, 0.14), yss(0.55, 1.0, vUv.y) * 0.48);
          vec3 base = mix(rootCol, tipCol, vUv.y);
          float wrap = clamp(0.32 + 0.68 * dot(n, sunDir), 0.0, 1.0);
          vec3 lit = base * (skyCol * 0.52 + sunCol * wrap * 0.70);
          fragColor = vec4(applyYardFog(lit, vWPos), 1.0);
        }
      `,
    }),
    sharedUniforms
  );
}

function buildGrassTuftGeo(seed = 808) {
  const rng = createRng(seed);
  const pos = [], norm = [], uv = [], idx = [];
  for (let b = 0; b < 14; b++) {
    const ang = (b / 14) * Math.PI * 2 + rng.range(-0.22, 0.22);
    const ox = Math.cos(ang) * rng.range(0.02, 0.24);
    const oz = Math.sin(ang) * rng.range(0.02, 0.24);
    const h = rng.range(0.30, 0.66);
    const w = rng.range(0.032, 0.056);
    const lean = rng.range(0.14, 0.36);
    const dx = Math.cos(ang), dz = Math.sin(ang);
    const sx = -dz, sz = dx;
    const k = pos.length / 3;
    // 3-segment curved tapered grass blade (base -> mid -> sharp tip!)
    pos.push(
      ox - sx * w, 0.0, oz - sz * w,
      ox + sx * w, 0.0, oz + sz * w,
      ox + dx * lean * 0.42 - sx * w * 0.62, h * 0.52, oz + dz * lean * 0.42 - sz * w * 0.62,
      ox + dx * lean * 0.42 + sx * w * 0.62, h * 0.52, oz + dz * lean * 0.42 + sz * w * 0.62,
      ox + dx * lean, h, oz + dz * lean
    );
    const nx = dx * 0.3, ny = 0.92, nz = dz * 0.3;
    for (let j = 0; j < 5; j++) norm.push(nx, ny, nz);
    uv.push(0, 0, 1, 0, 0, 0.55, 1, 0.55, 0.5, 1.0);
    idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}

function buildCourtyardTreeGeo(seed = 505) {
  const rng = createRng(seed);
  const pos = [], norm = [], uv = [], idx = [];
  function addCrossedCluster(cx, cy, cz, rad, yaw) {
    // Two crossed angled botanical branch cards per cluster so foliage has 3D airy leaf volume from EVERY angle!
    for (let c = 0; c < 2; c++) {
      const a = yaw + c * (Math.PI * 0.52);
      const sx = Math.cos(a), sz = Math.sin(a);
      const tilt = (c === 0 ? 0.22 : -0.18);
      const k = pos.length / 3;
      const n = new THREE.Vector3(-sz * 0.45, 0.85, sx * 0.45).normalize();
      pos.push(
        cx - sx * rad, cy - rad * 0.72, cz - sz * rad,
        cx + sx * rad, cy - rad * 0.72, cz + sz * rad,
        cx + sx * rad + sz * tilt, cy + rad * 0.88, cz + sz * rad - sx * tilt,
        cx - sx * rad + sz * tilt, cy + rad * 0.88, cz - sz * rad - sx * tilt
      );
      for (let j = 0; j < 4; j++) norm.push(n.x, n.y, n.z);
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  }
  // Airy tall European silver-birch / sunlit poplar crown (height 3.2..11.8m!)
  for (let i = 0; i < 34; i++) {
    const f = i / 33;
    const y = lerp(3.3, 11.6, f) + rng.range(-0.35, 0.35);
    const crownR = Math.sin(f * Math.PI) * 2.15 + 0.45;
    const a = i * 2.39996 + rng() * 0.45;
    const r = Math.pow(rng(), 0.58) * crownR;
    addCrossedCluster(Math.cos(a) * r, y, Math.sin(a) * r, rng.range(0.82, 1.48), rng() * Math.PI * 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}

export function compilePiscineCourtyard(sharedUniforms) {
  const root = new THREE.Group();
  root.name = 'PiscineAbandonedCourtyardAndParking';
  root.position.set(PISCINE_TRANSFORM.x, PISCINE_TRANSFORM.y, PISCINE_TRANSFORM.z);
  root.rotation.y = PISCINE_TRANSFORM.rotY;

  const disposables = [];
  const rng = createRng(992418);

  // Textures & Materials
  const signTex = createPiscineSignTexture('DES ORMES');
  const gateSignTex = createPiscineSignTexture('PARKING · ENTRÉE');
  const bainsTex = createBainsDouchesTexture();
  const chainTex = createChainLinkTexture();
  const leafTex = createLeafClusterTexture();
  const vanRustTex = createRustyVanTexture();
  const stoneWallTex = createWeatheredStoneTexture();
  disposables.push(signTex, gateSignTex, bainsTex, chainTex, leafTex, vanRustTex, stoneWallTex);

  const lowerAsphaltMat = createAbandonedParkingAsphaltMat(sharedUniforms, { isUpper: false });
  const upperAsphaltMat = createAbandonedParkingAsphaltMat(sharedUniforms, { isUpper: true });
  const limestoneMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.88, 0.84, 0.76], roughness: 0.78, weather: 0.45, map: stoneWallTex });
  const darkStoneMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.54, 0.50, 0.44], roughness: 0.82, weather: 0.55, map: stoneWallTex });
  const brickMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.46, 0.22, 0.14], roughness: 0.78, weather: 0.78 });
  const terracottaMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.54, 0.25, 0.14], roughness: 0.68, weather: 0.72 });
  const rustIronMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.22, 0.14, 0.10], roughness: 0.56, metalness: 0.72, weather: 0.88 });
  const vanCreamMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.96, 0.94, 0.90], roughness: 0.58, metalness: 0.14, weather: 0.24, map: vanRustTex });
  const chromeMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.76, 0.76, 0.72], roughness: 0.22, metalness: 0.88, weather: 0.30 });
  const carBlueMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.18, 0.26, 0.34], roughness: 0.44, metalness: 0.28, weather: 0.78 });
  const carOchreMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.58, 0.44, 0.22], roughness: 0.50, metalness: 0.22, weather: 0.86 });
  const darkGlassMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.03, 0.04, 0.05], roughness: 0.12, metalness: 0.25, weather: 0.15 });
  const tireMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.035, 0.035, 0.038], roughness: 0.88, weather: 0.35 });
  const woodMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.26, 0.18, 0.11], roughness: 0.76, weather: 0.68 });
  const redStripeMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.68, 0.12, 0.09], roughness: 0.45, weather: 0.62 });
  const whiteStripeMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.80, 0.78, 0.72], roughness: 0.48, weather: 0.55 });
  const yellowBoxMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.64, 0.46, 0.10], roughness: 0.52, metalness: 0.35, weather: 0.82 });
  const lampGlowMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.95, 0.78, 0.46], roughness: 0.2, weather: 0.0, emissive: [1.55, 1.05, 0.42] });
  const signMat = createYardPropMaterial(sharedUniforms, { baseColor: [1, 1, 1], roughness: 0.46, weather: 0.18, map: signTex });
  const gateSignMat = createYardPropMaterial(sharedUniforms, { baseColor: [1, 1, 1], roughness: 0.46, weather: 0.18, map: gateSignTex });
  const bainsMat = createYardPropMaterial(sharedUniforms, { baseColor: [1, 1, 1], roughness: 0.72, weather: 0.12, map: bainsTex });
  const chainMat = createYardPropMaterial(sharedUniforms, { baseColor: [1, 1, 1], roughness: 0.55, metalness: 0.55, weather: 0.15, map: chainTex, alphaTest: 0.22 });
  const leafMat = createCourtyardLeafMat(sharedUniforms, leafTex);
  const grassMat = createGrassTuftMat(sharedUniforms);
  const barkMat = createYardPropMaterial(sharedUniforms, { baseColor: [0.34, 0.30, 0.25], roughness: 0.82, weather: 0.45 });

  disposables.push(
    lowerAsphaltMat, upperAsphaltMat, limestoneMat, darkStoneMat, brickMat, terracottaMat,
    rustIronMat, vanCreamMat, chromeMat, carBlueMat, carOchreMat, darkGlassMat, tireMat, woodMat,
    redStripeMat, whiteStripeMat, yellowBoxMat, lampGlowMat, signMat, gateSignMat, bainsMat,
    chainMat, leafMat, grassMat, barkMat
  );

  function addBox(w, h, d, x, y, z, mat, { rx = 0, ry = 0, rz = 0 } = {}) {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.frustumCulled = false;
    root.add(m);
    disposables.push(g);
    return m;
  }

  function addCyl(rt, rb, h, seg, x, y, z, mat, { rx = 0, ry = 0, rz = 0 } = {}) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.frustumCulled = false;
    root.add(m);
    disposables.push(g);
    return m;
  }

  // Helper: flat cracked-asphalt slab with UV = exact local (lx, lz) meters
  function addAsphaltDeck(x0, x1, z0, z1, y, mat, { uvOffX = 0, uvOffZ = 0 } = {}) {
    const pos = [x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1];
    const norm = [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0];
    const uv = [x0 - uvOffX, z0 - uvOffZ, x1 - uvOffX, z0 - uvOffZ, x1 - uvOffX, z1 - uvOffZ, x0 - uvOffX, z1 - uvOffZ];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex([0, 2, 1, 0, 3, 2]);
    const m = new THREE.Mesh(g, mat);
    m.frustumCulled = false;
    root.add(m);
    disposables.push(g);
    return m;
  }

  // ==========================================================================
  // 1. LOWER ABANDONED COURTYARD & PARKING LOT (ly = +0.08 -> world y = 3.03m)
  //    Spans lx ∈ [-26.5, -10.8], lz ∈ [-17.5, +19.2] right outside ALL 8 tall arched windows!
  // ==========================================================================
  addAsphaltDeck(-26.5, -10.8, -17.5, 19.2, 0.08, lowerAsphaltMat);
  // Deep limestone foundation skirting along exposed west/east edges so zero edge ever floats
  addBox(16.2, 5.2, 0.9, -18.6, -2.5, -17.5, darkStoneMat);
  addBox(16.2, 5.2, 0.9, -18.6, -2.5, 19.2, darkStoneMat);
  // Low weathered perimeter stone curbs + wheel-stops for Lower Parking Bays (lz ∈ [6.2..17.6])
  addBox(0.55, 0.85, 36.8, -26.3, 0.42, 0.8, limestoneMat);
  addBox(15.6, 0.72, 0.55, -18.6, 0.36, -17.3, limestoneMat);
  for (let i = 0; i < 4; i++) {
    const cz = 7.6 + i * 2.8;
    addBox(0.24, 0.17, 1.85, -24.75, 0.16, cz, darkStoneMat); // Concrete wheel-stop
  }

  // ==========================================================================
  // 2. UPPER ROADSIDE OVERLOOK PARKING TERRACE (ly = +4.90 -> world y = 7.85m)
  //    Right beside Red Bridge East & South Turn (lx ∈ [-34.2, -26.2], lz ∈ [+10.8, +23.2])!
  // ==========================================================================
  addAsphaltDeck(-34.2, -26.2, 10.8, 23.2, 4.90, upperAsphaltMat, { uvOffX: -34.2, uvOffZ: 10.8 });
  // Monumental weathered limestone retaining wall supporting Upper Lot above Lower Courtyard!
  addBox(1.1, 5.6, 12.6, -26.15, 2.25, 17.0, limestoneMat);
  for (let bz = 11.6; bz <= 22.8; bz += 2.8) {
    addBox(1.45, 5.4, 0.65, -25.85, 2.25, bz, darkStoneMat); // Stone retaining buttresses
  }
  addBox(8.2, 5.6, 0.9, -30.2, 2.25, 10.8, limestoneMat); // East retaining flank beside BAINS-DOUCHES
  addBox(0.65, 1.45, 12.6, -34.0, 5.55, 17.0, darkStoneMat); // Back hillside retaining curb
  // Low stone overlook parapet + rusted iron handrail along Upper Lot edge overlooking courtyard & Piscine!
  addBox(0.45, 0.62, 11.6, -26.2, 5.22, 16.6, limestoneMat);
  addBox(0.08, 0.08, 11.6, -26.2, 5.92, 16.6, rustIronMat);
  for (let pz = 11.2; pz <= 22.4; pz += 2.2) {
    addBox(0.09, 0.52, 0.09, -26.2, 5.72, pz, rustIronMat);
  }
  // 4 Concrete Wheel-Stops in the Upper Overlook Parking Stalls
  for (let i = 0; i < 4; i++) {
    const cz = 12.6 + i * 2.65;
    addBox(0.24, 0.17, 1.85, -33.2, 4.99, cz, darkStoneMat);
  }

  // ==========================================================================
  // 3. WIDE CRACKED-ASPHALT ACCESS DRIVEWAY RAMP CONNECTING RED BRIDGE EAST -> COURTYARD!
  //    Starts seamlessly flush with Red Bridge East (+34, 9.0, -154 -> local (-27.4, 6.18, +31.5))
  //    passes through Entrance Gate (-22.6, 4.95, +24.8), sweeps down into Lower Courtyard (-18.5, 0.08, +16.2)!
  // ==========================================================================
  {
    const segs = 26;
    const halfW = 3.65;
    const rPos = [], rNorm = [], rUv = [], rIdx = [];
    const rampPts = [];
    const sampleRamp = (u) => {
      const om = 1 - u;
      // Cubic Bezier from Red Bridge East shoulder -> Gatehouse -> Lower Courtyard
      const lx = om ** 3 * -26.4 + 3 * om ** 2 * u * -24.5 + 3 * om * u ** 2 * -20.5 + u ** 3 * -18.5;
      const lz = om ** 3 * 31.2 + 3 * om ** 2 * u * 26.8 + 3 * om * u ** 2 * 21.0 + u ** 3 * 16.0;
      const ly = lerp(6.14, 0.08, smoothstep(0.04, 0.96, u));
      return new THREE.Vector3(lx, ly, lz);
    };
    let accD = 0;
    let prev = null;
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const p = sampleRamp(u);
      const a = sampleRamp(Math.max(0, u - 0.01));
      const b = sampleRamp(Math.min(1, u + 0.01));
      const tan = new THREE.Vector3(b.x - a.x, 0, b.z - a.z).normalize();
      const right = new THREE.Vector3().crossVectors(tan, up).normalize();
      if (prev) accD += p.distanceTo(prev);
      prev = p;
      const hw = lerp(4.2, halfW, smoothstep(0.0, 0.25, u));
      const pL = p.clone().addScaledVector(right, -hw);
      const pR = p.clone().addScaledVector(right, hw);
      rampPts.push({ p, tan, right, hw, d: accD });
      const k = rPos.length / 3;
      rPos.push(pL.x, pL.y, pL.z, pR.x, pR.y, pR.z);
      rNorm.push(0, 1, 0, 0, 1, 0);
      rUv.push(-hw, accD, hw, accD);
      if (i < segs) rIdx.push(k, k + 3, k + 1, k, k + 2, k + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(rNorm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(rUv, 2));
    g.setIndex(rIdx);
    const m = new THREE.Mesh(g, lowerAsphaltMat);
    m.frustumCulled = false;
    root.add(m);
    disposables.push(g);

    // Continuous stone retaining flank walls under the sloped driveway (zero floating asphalt!)
    const sPos = [], sNorm = [], sUv = [], sIdx = [];
    for (let i = 0; i < segs; i++) {
      const s0 = rampPts[i], s1 = rampPts[i + 1];
      for (const side of [-1, 1]) {
        const t0 = s0.p.clone().addScaledVector(s0.right, side * (s0.hw + 0.18)); t0.y -= 0.10;
        const t1 = s1.p.clone().addScaledVector(s1.right, side * (s1.hw + 0.18)); t1.y -= 0.10;
        const b0 = t0.clone(); b0.y -= 6.5;
        const b1 = t1.clone(); b1.y -= 6.5;
        const n = s0.right.clone().multiplyScalar(side);
        const k = sPos.length / 3;
        sPos.push(b0.x, b0.y, b0.z, b1.x, b1.y, b1.z, t1.x, t1.y, t1.z, t0.x, t0.y, t0.z);
        for (let j = 0; j < 4; j++) sNorm.push(n.x, n.y, n.z);
        sUv.push(s0.d, 0, s1.d, 0, s1.d, 6.5, s0.d, 6.5);
        sIdx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
    sg.setAttribute('normal', new THREE.Float32BufferAttribute(sNorm, 3));
    sg.setAttribute('uv', new THREE.Float32BufferAttribute(sUv, 2));
    sg.setIndex(sIdx);
    const sm = new THREE.Mesh(sg, limestoneMat);
    sm.frustumCulled = false;
    root.add(sm);
    disposables.push(sg);

    // Connect Upper Overlook Parking Lot cleanly into the top of the Entry Driveway (lx ∈ [-29..-23], lz ∈ [22.8..26.5])
    addAsphaltDeck(-29.5, -24.0, 22.8, 27.6, 4.92, lowerAsphaltMat);
  }

  // Grand Weathered Limestone Pedestrian Staircase connecting Upper Overlook Lot (ly=4.90) -> Lower Courtyard (ly=0.08)!
  {
    const nSteps = 18;
    for (let i = 0; i < nSteps; i++) {
      const f = i / (nSteps - 1);
      const sx = lerp(-26.1, -21.2, f);
      const sy = lerp(4.78, 0.22, f);
      addBox(0.36, sy + 0.25, 2.5, sx, (sy + 0.25) * 0.5, 11.4, limestoneMat);
    }
    // Sloped rusted iron handrails on both sides of the limestone staircase
    for (const sz of [10.2, 12.6]) {
      addBox(6.8, 0.09, 0.09, -23.6, 3.35, sz, rustIronMat, { rz: -0.76 });
      for (let k = 0; k < 4; k++) {
        const px = lerp(-26.0, -21.4, k / 3);
        const py = lerp(5.35, 0.95, k / 3);
        addBox(0.08, 1.05, 0.08, px, py, sz, rustIronMat);
      }
    }
  }

  // ==========================================================================
  // 4. ABANDONED ART-DECO ENTRANCE GATE PIERS, HALF-RAISED BARRIER BOOM & TICKET KIOSK
  //    Positioned right off the Red Bridge East Exit (immediately visible from the car in media_1797177632092!)
  // ==========================================================================
  {
    const gateGrp = new THREE.Group();
    gateGrp.position.set(-23.2, 4.92, 24.8);
    gateGrp.rotation.y = -0.36; // Set cleanly back off the South Turn shoulder, square across the entering driveway!
    root.add(gateGrp);

    const gBox = (w, h, d, x, y, z, mat, r = {}) => {
      const g = new THREE.BoxGeometry(w, h, d);
      const m = new THREE.Mesh(g, mat);
      m.position.set(x, y, z);
      m.rotation.set(r.rx || 0, r.ry || 0, r.rz || 0);
      m.frustumCulled = false;
      gateGrp.add(m);
      disposables.push(g);
      return m;
    };

    // Twin Art-Deco Limestone Entrance Piers flanking the 7.4m wide driveway
    for (const s of [-1, 1]) {
      gBox(1.15, 3.65, 1.15, s * 4.25, 1.65, 0, limestoneMat);
      gBox(1.38, 0.34, 1.38, s * 4.25, 3.55, 0, darkStoneMat); // Stepped Art-Deco pier cap
      gBox(1.32, 0.36, 1.32, s * 4.25, -0.05, 0, darkStoneMat); // Plinth
      // Vintage globe entrance lanterns on top of each pier
      const lg = new THREE.SphereGeometry(0.26, 12, 10);
      const lm = new THREE.Mesh(lg, lampGlowMat);
      lm.position.set(s * 4.25, 3.98, 0);
      gateGrp.add(lm);
      disposables.push(lg);
    }
    // Weathered rusted iron overhead entrance lintel + vintage "PISCINE DES ORMES · PARKING" signboard!
    gBox(9.2, 0.16, 0.18, 0, 4.15, 0, rustIronMat);
    gBox(9.2, 0.14, 0.18, 0, 4.72, 0, rustIronMat);
    gBox(3.85, 1.12, 0.14, -0.85, 4.42, 0, rustIronMat);
    const signPlane = new THREE.PlaneGeometry(3.68, 0.96);
    const sf = new THREE.Mesh(signPlane, gateSignMat);
    sf.position.set(-0.85, 4.42, 0.08);
    gateGrp.add(sf);
    const sb = new THREE.Mesh(signPlane, gateSignMat);
    sb.position.set(-0.85, 4.42, -0.08);
    sb.rotation.y = Math.PI;
    gateGrp.add(sb);
    disposables.push(signPlane);

    // Tilted Rusted Red-and-White Striped Parking Barrier Boom Arm (stuck half-raised at 34°!)
    gBox(0.54, 1.12, 0.44, -3.32, 0.56, 0.65, yellowBoxMat);
    const boomPivot = new THREE.Group();
    boomPivot.position.set(-3.12, 0.98, 0.65);
    boomPivot.rotation.z = 0.56; // Stuck half-up!
    gateGrp.add(boomPivot);
    for (let k = 0; k < 8; k++) {
      const bg = new THREE.BoxGeometry(0.56, 0.11, 0.08);
      const bm = new THREE.Mesh(bg, k % 2 === 0 ? redStripeMat : whiteStripeMat);
      bm.position.set(0.32 + k * 0.56, 0, 0);
      boomPivot.add(bm);
      disposables.push(bg);
    }

    // Small Mossy Stone-Ashlar Abandoned Attendant Ticket Kiosk Booth right beside the west gate pier!
    gBox(2.25, 2.45, 2.35, -5.85, 1.18, -0.35, limestoneMat);
    gBox(2.42, 0.26, 2.52, -5.85, 0.08, -0.35, darkStoneMat); // Stone plinth
    gBox(2.68, 0.14, 2.82, -5.85, 2.52, -0.35, rustIronMat, { rx: 0.08, rz: -0.06 }); // Slanted rusted roof
    gBox(0.08, 1.05, 1.42, -4.71, 1.55, -0.35, darkGlassMat); // Broken darkened ticket window facing driveway
    gBox(1.42, 1.05, 0.08, -5.85, 1.55, 0.84, darkGlassMat); // Front window facing Red Bridge
    // Rusted window mullions on the ticket kiosk front window
    gBox(0.06, 1.08, 0.10, -5.85, 1.55, 0.86, rustIronMat);
    gBox(1.46, 0.06, 0.10, -5.85, 1.55, 0.86, rustIronMat);
    gBox(1.48, 0.08, 0.12, -5.85, 1.02, 0.86, darkStoneMat);
    gBox(0.45, 0.08, 1.55, -4.55, 1.02, -0.35, woodMat); // Weathered wooden ticket counter shelf
  }

  // ==========================================================================
  // 5. HISTORIC "BAINS-DOUCHES" CLASSICAL ARCHED BATHHOUSE ANNEX BUILDING
  //    Standing directly across the sunlit overgrown courtyard (lx ∈ [-34.0, -26.5], lz ∈ [-14.0, +9.8])
  //    1:1 Visual Match to the arched limestone building seen through Piscine's windows in media_1797177824313!
  // ==========================================================================
  {
    const bx = -30.2;
    const bFrontX = -26.6; // Facing +lx toward Piscine's 8 tall arched windows!
    const bz = -2.2;
    // Main classical limestone bathhouse body (7.2m deep x 22.8m wide x 8.4m tall)
    addBox(7.2, 8.4, 22.8, bx, 4.2, bz, limestoneMat);
    // Classical stepped cornice & mouldings along roofline
    addBox(7.8, 0.52, 23.6, bx, 8.45, bz, darkStoneMat);
    // Pitched weathered terracotta tiled hip roof
    const roofShape = new THREE.Shape();
    roofShape.moveTo(-4.0, 0);
    roofShape.lineTo(4.0, 0);
    roofShape.lineTo(0, 2.65);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 23.4, bevelEnabled: false });
    roofGeo.translate(0, 0, -11.7);
    const roofMesh = new THREE.Mesh(roofGeo, terracottaMat);
    roofMesh.position.set(bx, 8.65, bz);
    roofMesh.frustumCulled = false;
    root.add(roofMesh);
    disposables.push(roofGeo);

    // Monumental Central Classical Arched Portal + Carved "BAINS-DOUCHES" Frieze Lintel!
    addBox(0.75, 8.2, 6.8, bFrontX + 0.15, 4.1, bz, limestoneMat);
    // Deep shadowed arched doorway recess
    addBox(0.65, 4.9, 3.6, bFrontX + 0.28, 2.45, bz, darkGlassMat);
    addCyl(1.80, 1.80, 0.65, 18, bFrontX + 0.28, 4.90, bz, darkGlassMat, { rz: Math.PI * 0.5 });
    // Projecting stone arch surround pilasters + keystone
    for (const s of [-1, 1]) {
      addBox(0.55, 6.4, 0.72, bFrontX + 0.45, 3.2, bz + s * 2.25, darkStoneMat);
    }
    const archRingGeo = new THREE.TorusGeometry(2.12, 0.26, 8, 18, Math.PI);
    archRingGeo.rotateY(Math.PI * 0.5);
    const archRing = new THREE.Mesh(archRingGeo, darkStoneMat);
    archRing.position.set(bFrontX + 0.48, 4.90, bz);
    root.add(archRing);
    disposables.push(archRingGeo);
    // Carved "BAINS-DOUCHES" plaque prominently centered above portal arch!
    const bdGeo = new THREE.PlaneGeometry(3.55, 0.86);
    const bdMesh = new THREE.Mesh(bdGeo, bainsMat);
    bdMesh.position.set(bFrontX + 0.62, 4.78, bz);
    bdMesh.rotation.y = Math.PI * 0.5;
    root.add(bdMesh);
    disposables.push(bdGeo);

    // Flanking recessed classical arched windows with rusted steel mullions (3 each side!)
    for (const wz of [-10.8, -7.8, -5.0, 0.6, 3.4, 6.4]) {
      if (Math.abs(wz - bz) < 3.6) continue;
      addBox(0.45, 3.6, 1.75, bFrontX + 0.12, 3.4, wz, darkGlassMat);
      addCyl(0.88, 0.88, 0.45, 12, bFrontX + 0.12, 5.2, wz, darkGlassMat, { rz: Math.PI * 0.5 });
      addBox(0.32, 0.22, 2.15, bFrontX + 0.22, 1.55, wz, darkStoneMat); // Window sill
      // Mullion crossbars
      addBox(0.08, 4.2, 0.08, bFrontX + 0.38, 3.8, wz, rustIronMat);
      addBox(0.08, 0.08, 1.75, bFrontX + 0.38, 3.4, wz, rustIronMat);
      addBox(0.08, 0.08, 1.75, bFrontX + 0.38, 4.6, wz, rustIronMat);
    }

    // Lower brick-and-terracotta east wing extending toward lz = -16.8 (exact right-side lower wing in media_1797177824313!)
    addBox(5.6, 4.6, 5.2, -29.4, 2.3, -15.6, brickMat);
    addBox(6.1, 0.36, 5.6, -29.4, 4.7, -15.6, terracottaMat, { rz: 0.12 });
  }

  // ==========================================================================
  // 6. ICONIC RUSTY WHITE/CREAM VINTAGE CAMPER VAN WITH ROOF RACK (media_1797177824313 HERO!)
  //    Sculpted curved European van silhouette with weathered rust-streak canvas texture, slatted grille,
  //    twin round vintage chrome headlamps, wipers, steel cargo rack & authentic 3/4 parked angle!
  // ==========================================================================
  function buildAbandonedVan(x, y, z, rotY) {
    const van = new THREE.Group();
    van.position.set(x, y, z);
    van.rotation.y = rotY;
    root.add(van);
    const vBox = (w, h, d, vx, vy, vz, mat, r = {}) => {
      const g = new THREE.BoxGeometry(w, h, d);
      const m = new THREE.Mesh(g, mat);
      m.position.set(vx, vy, vz);
      m.rotation.set(r.rx || 0, r.ry || 0, r.rz || 0);
      van.add(m);
      disposables.push(g);
      return m;
    };
    // Sculpted beveled side-profile camper van body (smooth European cab nose -> raked windshield -> rounded high roof!)
    const prof = new THREE.Shape();
    prof.moveTo(-2.55, 0.36);  // Rear lower bumper corner
    prof.lineTo(2.45, 0.36);   // Front lower valance
    prof.lineTo(2.58, 0.62);   // Lower radiator nose
    prof.lineTo(2.50, 1.18);   // Upper hood grille brow
    prof.lineTo(1.75, 1.32);   // Base of windshield
    prof.lineTo(1.25, 2.24);   // Top windshield header
    prof.lineTo(0.85, 2.38);   // Gently domed camper roof front
    prof.lineTo(-2.18, 2.36);  // Rear roof crest
    prof.lineTo(-2.52, 2.12);  // Rear upper curve
    prof.closePath();
    const bodyGeo = new THREE.ExtrudeGeometry(prof, {
      depth: 1.84,
      bevelEnabled: true,
      bevelThickness: 0.12,
      bevelSize: 0.10,
      bevelSegments: 3,
    });
    bodyGeo.translate(0, 0, -0.92);
    bodyGeo.rotateY(Math.PI * 0.5); // Maps +X nose -> -Z forward (exact match to grille, headlamps, windshield & wipers!)
    // Normalize side-panel UVs cleanly so vertical rust streaks drip vertically down the van sides!
    const bPos = bodyGeo.attributes.position;
    const bUv = bodyGeo.attributes.uv;
    for (let i = 0; i < bPos.count; i++) {
      bUv.setXY(i, (bPos.getZ(i) + 2.6) / 5.2, 1.0 - (bPos.getY(i) - 0.3) / 2.2);
    }
    bUv.needsUpdate = true;
    const bodyMesh = new THREE.Mesh(bodyGeo, vanCreamMat);
    van.add(bodyMesh);
    disposables.push(bodyGeo);

    // Raked darkened cracked windshield (rx = +0.50 tilts top back toward +z matching A-pillar slope 100% flush!)
    vBox(1.58, 0.90, 0.06, 0, 1.78, -1.50, darkGlassMat, { rx: 0.50 });
    vBox(0.52, 0.03, 0.04, -0.32, 1.56, -1.64, rustIronMat, { rz: 0.22 });
    vBox(0.52, 0.03, 0.04, 0.30, 1.56, -1.64, rustIronMat, { rz: 0.18 });
    vBox(1.68, 0.66, 0.08, 0, 1.78, 2.53, darkGlassMat);
    // Side cab windows, rear camper side windows, sliding door track & rusted rocker trim
    for (const s of [-1, 1]) {
      vBox(0.06, 0.66, 1.06, s * 1.01, 1.76, -0.78, darkGlassMat);
      vBox(0.06, 0.60, 1.38, s * 1.01, 1.78, 0.78, darkGlassMat);
      vBox(0.08, 0.05, 1.44, s * 1.02, 1.78, 0.78, rustIronMat); // Window mullion
      vBox(0.10, 0.12, 4.92, s * 1.01, 0.42, 0.0, rustIronMat);  // Rusted lower sill
      // Side rear-view wing mirrors on thin rusted brackets
      vBox(0.24, 0.04, 0.04, s * 1.12, 1.58, -1.42, rustIronMat);
      vBox(0.06, 0.24, 0.14, s * 1.24, 1.62, -1.42, rustIronMat);
    }
    // Slatted Black Front Radiator Grille + Twin Round Vintage Chrome Headlamps + Amber Turn Signals!
    vBox(1.36, 0.42, 0.10, 0, 0.90, -2.62, darkGlassMat);
    for (let gy = 0.78; gy <= 1.04; gy += 0.08) {
      vBox(1.32, 0.025, 0.12, 0, gy, -2.64, rustIronMat);
    }
    const hlGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.10, 16);
    hlGeo.rotateX(Math.PI * 0.5);
    disposables.push(hlGeo);
    for (const s of [-1, 1]) {
      const bezel = new THREE.Mesh(hlGeo, chromeMat);
      bezel.position.set(s * 0.76, 0.92, -2.61);
      van.add(bezel);
      vBox(0.16, 0.08, 0.08, s * 0.76, 0.70, -2.63, yellowBoxMat);
    }
    // Iconic Tubular Steel Roof Cargo Rack (exact media_1797177824313 silhouette!)
    for (const s of [-1, 1]) {
      vBox(0.055, 0.055, 3.35, s * 0.84, 2.66, 0.42, rustIronMat);
      vBox(0.04, 0.04, 3.35, s * 0.84, 2.50, 0.42, rustIronMat);
      for (const rz of [-1.20, -0.35, 0.55, 1.45, 2.05]) {
        vBox(0.045, 0.28, 0.045, s * 0.84, 2.52, rz, rustIronMat);
      }
    }
    for (const rz of [-1.20, -0.35, 0.55, 1.45, 2.05]) {
      vBox(1.72, 0.045, 0.045, 0, 2.66, rz, rustIronMat);
      vBox(1.72, 0.035, 0.035, 0, 2.48, rz, rustIronMat);
    }
    // Rusty bumpers & 4 deep-tread wheels with rusty hubcaps!
    vBox(2.14, 0.18, 0.20, 0, 0.42, -2.72, rustIronMat);
    vBox(2.14, 0.18, 0.20, 0, 0.42, 2.66, rustIronMat);
    const wg = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 18);
    wg.rotateZ(Math.PI * 0.5);
    const hubG = new THREE.CylinderGeometry(0.18, 0.18, 0.28, 14);
    hubG.rotateZ(Math.PI * 0.5);
    disposables.push(wg, hubG);
    for (const wx of [-0.94, 0.94]) {
      for (const wz of [-1.58, 1.42]) {
        const w = new THREE.Mesh(wg, tireMat);
        w.position.set(wx, 0.34, wz);
        van.add(w);
        const h = new THREE.Mesh(hubG, rustIronMat);
        h.position.set(wx, 0.34, wz);
        van.add(h);
      }
    }
    van.rotation.z = 0.035; // Slight flat-tire lean for authentic abandoned mood!
  }
  // Parked at iconic 3/4 broadside angle right in front of the chain-link fence & BAINS-DOUCHES portal!
  buildAbandonedVan(-18.8, 0.08, -0.2, 2.46);

  // ==========================================================================
  // 7. TWO WEATHERED ABANDONED CLASSIC CARS IN THE PARKING LOT STALLS!
  // ==========================================================================
  function buildAbandonedCar(x, y, z, rotY, paintMat) {
    const car = new THREE.Group();
    car.position.set(x, y, z);
    car.rotation.y = rotY;
    car.rotation.z = -0.025;
    root.add(car);
    const cBox = (w, h, d, cx, cy, cz, mat, r = {}) => {
      const g = new THREE.BoxGeometry(w, h, d);
      const m = new THREE.Mesh(g, mat);
      m.position.set(cx, cy, cz);
      m.rotation.set(r.rx || 0, r.ry || 0, r.rz || 0);
      car.add(m);
      disposables.push(g);
    };
    cBox(1.74, 0.56, 4.18, 0, 0.58, 0, paintMat);
    cBox(1.48, 0.48, 1.92, 0, 1.06, 0.18, paintMat);
    cBox(1.42, 0.40, 2.02, 0, 1.05, 0.18, darkGlassMat);
    cBox(1.78, 0.12, 0.14, 0, 0.38, -2.12, rustIronMat);
    cBox(1.78, 0.12, 0.14, 0, 0.38, 2.12, rustIronMat);
    const wg = new THREE.CylinderGeometry(0.31, 0.31, 0.21, 14);
    wg.rotateZ(Math.PI * 0.5);
    disposables.push(wg);
    for (const wx of [-0.84, 0.84]) {
      for (const wz of [-1.28, 1.28]) {
        const w = new THREE.Mesh(wg, tireMat);
        w.position.set(wx, 0.29, wz);
        car.add(w);
      }
    }
  }
  // Dusty Slate-Blue Classic Sedan parked in Upper Roadside Overlook Parking Lot (clearly visible from Red Bridge!)
  buildAbandonedCar(-30.6, 4.90, 15.2, Math.PI * 0.5 + 0.08, carBlueMat);
  // Weathered Ochre Classic Coupe parked slightly askew in Lower Courtyard Bay!
  buildAbandonedCar(-22.8, 0.08, 10.4, Math.PI * 0.5 - 0.12, carOchreMat);

  // ==========================================================================
  // 8. LEANING VINTAGE "PISCINE DES ORMES" SIGNBOARD & MOSSY BRICK RUBBLE PILES
  //    Right outside the central broken window (exact foreground detail of media_1797177824313!)
  // ==========================================================================
  {
    const signGrp = new THREE.Group();
    signGrp.position.set(-13.4, 1.15, -1.2);
    signGrp.rotation.set(0.18, 0.34, -0.26); // Leaning crookedly in rubble!
    root.add(signGrp);
    const frameG = new THREE.BoxGeometry(0.12, 1.56, 3.08);
    signGrp.add(new THREE.Mesh(frameG, rustIronMat));
    const faceG = new THREE.PlaneGeometry(2.94, 1.42);
    const f1 = new THREE.Mesh(faceG, signMat);
    f1.position.x = 0.07;
    f1.rotation.y = Math.PI * 0.5;
    signGrp.add(f1);
    const f2 = new THREE.Mesh(faceG, signMat);
    f2.position.x = -0.07;
    f2.rotation.y = -Math.PI * 0.5;
    signGrp.add(f2);
    disposables.push(frameG, faceG);
  }

  // Scattered tumbled red-brick rubble piles right below the broken arched windows & around fallen sign
  for (let i = 0; i < 42; i++) {
    const rx = rng.range(-14.6, -11.4);
    const rz = rng.range(-12.0, 8.5);
    const ry = 0.16 + rng.range(0, 0.55) * Math.exp(-Math.pow((rz + 1.2) / 4.2, 2));
    addBox(rng.range(0.32, 0.78), rng.range(0.18, 0.42), rng.range(0.28, 0.66), rx, ry, rz, i % 3 === 0 ? limestoneMat : brickMat, {
      rx: rng.range(-0.4, 0.4),
      ry: rng() * Math.PI,
      rz: rng.range(-0.4, 0.4),
    });
  }

  // ==========================================================================
  // 9. SAGGING CHAIN-LINK FENCE, RUSTED STREETLAMPS, BENCHES & OVERHEAD UTILITY WIRES!
  // ==========================================================================
  // Sagging diamond-mesh chain-link fence between rusty van & BAINS-DOUCHES annex
  for (let fz = -12.8; fz <= 7.2; fz += 4.0) {
    const tilt = (fz === -0.8) ? 0.16 : rng.range(-0.05, 0.05);
    addCyl(0.045, 0.05, 2.35, 8, -23.6, 1.22, fz, rustIronMat, { rx: tilt, rz: rng.range(-0.06, 0.06) });
    if (fz < 7.0) {
      const fg = new THREE.PlaneGeometry(4.0, 2.15);
      const uv = fg.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 5.0, uv.getY(k) * 2.6);
      const fm = new THREE.Mesh(fg, chainMat);
      fm.position.set(-23.6, 1.18, fz + 2.0);
      fm.rotation.y = Math.PI * 0.5;
      fm.rotation.z = tilt * 0.4;
      fm.frustumCulled = false;
      root.add(fm);
      disposables.push(fg);
    }
  }

  // Vintage Rusted Coastal Streetlight Poles (Lower Courtyard + Upper Overlook Parking Lot!)
  const lampSpecs = [
    [-25.4, 0.08, 15.8, 0.04],
    [-25.4, 0.08, 5.2, -0.09], // Slightly storm-leaning!
    [-12.2, 0.08, 12.2, 0.02],
    [-33.4, 4.90, 21.8, 0.03],
    [-33.4, 4.90, 12.6, -0.05],
  ];
  for (const [lx, ly, lz, lean] of lampSpecs) {
    addCyl(0.065, 0.11, 5.4, 8, lx, ly + 2.7, lz, rustIronMat, { rz: lean });
    addBox(0.95, 0.08, 0.08, lx + 0.42, ly + 5.32, lz, rustIronMat);
    addBox(0.36, 0.24, 0.28, lx + 0.85, ly + 5.18, lz, lampGlowMat);
  }

  // Weathered wooden/iron park benches overlooking Piscine des Ormes
  for (const [bx, by, bz, ry] of [[-26.8, 4.90, 18.4, 0], [-14.2, 0.08, 13.6, Math.PI * 0.5]]) {
    addBox(0.55, 0.10, 1.85, bx, by + 0.48, bz, woodMat, { ry });
    addBox(0.10, 0.42, 1.85, bx - 0.24, by + 0.72, bz, woodMat, { ry, rz: 0.18 });
    addBox(0.52, 0.46, 0.10, bx, by + 0.24, bz - 0.72, rustIronMat, { ry });
    addBox(0.52, 0.46, 0.10, bx, by + 0.24, bz + 0.72, rustIronMat, { ry });
  }

  // Wooden Utility Poles & Sagging Overhead Power Lines framing the sunlit courtyard (exact media_1797177824313 detail!)
  const polePts = [
    new THREE.Vector3(-25.8, 0.08, -14.2),
    new THREE.Vector3(-25.8, 0.08, 4.8),
    new THREE.Vector3(-27.2, 4.90, 22.8),
  ];
  for (const pp of polePts) {
    addCyl(0.11, 0.16, 10.6, 8, pp.x, pp.y + 5.2, pp.z, woodMat);
    addBox(0.14, 0.14, 1.65, pp.x, pp.y + 9.8, pp.z, woodMat);
  }
  for (let pi = 0; pi < polePts.length - 1; pi++) {
    const a = polePts[pi], b = polePts[pi + 1];
    for (const off of [-0.62, 0.62]) {
      const curvePts = [];
      for (let k = 0; k <= 10; k++) {
        const t = k / 10;
        const p = new THREE.Vector3(
          lerp(a.x, b.x, t),
          lerp(a.y + 9.8, b.y + 9.8, t) - Math.sin(t * Math.PI) * 1.15,
          lerp(a.z + off, b.z + off, t)
        );
        curvePts.push(p);
      }
      const cg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 14, 0.026, 4, false);
      const cm = new THREE.Mesh(cg, rustIronMat);
      cm.frustumCulled = false;
      root.add(cm);
      disposables.push(cg);
    }
  }

  // ==========================================================================
  // 10. STRUCTURED ASH GROWTH COURTYARD TREES & GPU-COMPUTED ASPHALT-CRACK GRASS
  //     Framing the broken windows, rusty camper van & BAINS-DOUCHES annex!
  // ==========================================================================
  const treeSpots = [
    [-15.2, 0.04, -9.8, 1.08],
    [-16.4, 0.04, -5.8, 0.96],
    [-22.6, 0.04, -12.6, 1.18],
    [-23.8, 0.04, -7.4, 1.12],
    [-24.2, 0.04, 2.6, 1.02],
    [-21.2, 0.04, 6.2, 0.94],
    [-14.6, 0.04, 9.8, 0.92],
    [-17.2, 0.04, -14.8, 1.15],
    [-28.5, 4.86, 21.8, 1.02],
    [-33.2, 4.86, 11.4, 1.08],
  ];
  const courtyardAshMats = createStructuredAshMaterials(sharedUniforms, {
    windStrength: new THREE.Vector3(0.55, 0.06, 0.55),
    windFrequency: 0.65,
  });
  disposables.push(courtyardAshMats.barkMat, courtyardAshMats.leafMat);

  const courtyardAshRecs = treeSpots.map(([tx, ty, tz, sc]) => {
    const sh = rng.range(0.88, 1.14);
    return {
      x: tx,
      y: ty,
      z: tz,
      height: 11.8 * sc,
      widthScale: rng.range(0.92, 1.12),
      rx: rng.range(-0.04, 0.04),
      ry: rng() * Math.PI * 2,
      rz: rng.range(-0.04, 0.04),
      // Sunlit golden-olive deciduous courtyard foliage visible through the broken arched pool windows!
      tr: 0.94 * sh,
      tg: 1.12 * sh,
      tb: 0.50 * sh,
      seed: rng(),
    };
  });
  const courtyardAshForest = addInstancedAshForest({
    group: root,
    disposables,
    materials: courtyardAshMats,
    records: courtyardAshRecs,
    preset: ashMedium,
    variantCount: 3,
  });

  // 16,384-Blade GPU-Computed Grass sprouting densely through abandoned asphalt cracks, rubble, curbs & camper-van wheels!
  const yardGrassGrid = 128;
  const maxYardGrass = yardGrassGrid * yardGrassGrid; // 16,384 blades!
  const yardGrassPlaces = [];
  for (let i = 0; i < 38000 && yardGrassPlaces.length < maxYardGrass; i++) {
    const onUpper = i >= 28500;
    const wx = onUpper ? rng.range(-34.2, -26.2) : rng.range(-26.4, -11.2);
    const wz = onUpper ? rng.range(10.8, 23.2) : rng.range(-17.4, 19.0);
    const wy = onUpper ? 4.86 : 0.04;

    // Clumpy asphalt-crack & perimeter overgrowth pattern so cracked pavement still shows between wild grass islands
    const crackWave =
      Math.sin(wx * 0.72 + wz * 0.48) * Math.cos(wx * 0.35 - wz * 0.64) +
      0.45 * Math.sin(wx * 1.65 - wz * 1.32);
    const nearEdge = onUpper
      ? (Math.abs(wx + 30.2) > 2.6 || Math.abs(wz - 17.0) > 4.4)
      : (wx < -22.5 || wx > -13.2 || Math.abs(wz) > 12.0 || Math.hypot(wx + 18.8, wz + 2.2) < 3.4);
    if (!nearEdge && crackWave < 0.28) continue;

    yardGrassPlaces.push({
      x: wx,
      y: wy,
      z: wz,
      nx: 0.0,
      ny: 1.0,
      nz: 0.0,
      scale: nearEdge ? rng.range(0.85, 1.55) : rng.range(0.45, 0.95),
      tint: rng() * 0.45,
    });
  }

  const courtyardGpuGrass = createWorldGpuGrassField({
    gridSize: yardGrassGrid,
    placements: yardGrassPlaces,
    sharedUniforms,
    bladeHeightMin: 0.24,
    bladeHeightMax: 0.64,
    bladeWidthMin: 0.015,
    bladeWidthMax: 0.040,
    bendAmountMin: 0.18,
    bendAmountMax: 0.52,
    clumpSize: 1.05,
    clumpRadius: 1.95,
    windDir: new THREE.Vector2(0.75, -0.66),
    windScale: 0.18,
    windSpeed: 0.60,
    windStrength: 0.36,
    swayStrength: 0.10,
    baseColor: '#0b1c07',
    tipColor: '#488d2c',
    altTipColor: '#8d8b30',
    groundColor: '#1b2411',
    lodRange: [10, 28],
    cullParams: [38, 105, 1.75],
    windDistanceRange: [30, 95],
    maxActiveDistance: 175,
    minWaterY: -0.5,
  });
  root.add(courtyardGpuGrass.object);

  return {
    group: root,
    setQuality(tier = 'auto') {
      courtyardAshForest.setQuality(tier);
      courtyardGpuGrass.setQuality(tier);
    },
    dispose: () => {
      courtyardGpuGrass.dispose();
      for (const d of disposables) d.dispose();
    },
  };
}
