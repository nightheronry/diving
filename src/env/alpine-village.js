import * as THREE from 'three';
import { ALPINE_LAKE_Y, VILLAGE_ORIGIN } from './okinawa-creek.js';

// ============================================================================
// Saint-Ormes Deep-Mountain Lakeside Village (1:1 Exterior for A Village Forgotten)
//  - Nestled on the Eastern Shore terrace of the Elevated Alpine Lake (y = 26.35m)
//  - Matches A Village Forgotten's exact architectural landmarks & material palette:
//      * Monumental French Gothic Limestone Cathedral (Rose Window, pointed portal,
//        31m twin-lancet Bell Tower with cross, flying buttresses, polygonal apse)
//      * 10 clustered Half-Timbered (Colombage) medieval cottages, Tavern, Forge &
//        Weaving Workshop with weathered terracotta clay-tile roofs & stone chimneys
//      * Mossy cobblestone Market Square, two-tier carved Stone Fountain, ivy-clad
//        timber pergola entrance archway, covered wooden merchant wagon, churchyard cross
//      * Lakeside Stone Quay Retaining Wall + weathered Timber Boat Pier + moored rowboat
//  - Walking into the village archway or clicking any village landmark transitions
//    seamlessly into the 100% original full-screen WebGL2 ray-traced GI village!
// ============================================================================

function createRng(seed = 739151) {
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

function makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// ---- Procedural PBR-inspired Canvas Textures matching A Village Forgotten ----

function createLimestoneTexture() {
  const rng = createRng(1041);
  return makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#a89f8d';
    ctx.fillRect(0, 0, S, S);
    const rows = 14;
    const rh = S / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 6 + (r % 2);
      const cw = S / cols;
      const off = (r % 2) * (cw * 0.45);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        const v = 148 + Math.floor(rng.range(-20, 22));
        const warm = Math.floor(rng.range(-6, 8));
        ctx.fillStyle = `rgb(${v + warm}, ${v + warm - 6}, ${v - 18})`;
        ctx.fillRect(x + 2, y + 2, cw - 3, rh - 3);
        // Subtle chisel grain
        ctx.fillStyle = `rgba(38, 34, 28, ${rng.range(0.04, 0.14).toFixed(3)})`;
        ctx.fillRect(x + 2, y + rh - 5, cw - 3, 4);
      }
      // Mortar seam
      ctx.fillStyle = 'rgba(48, 44, 36, 0.48)';
      ctx.fillRect(0, r * rh, S, 2);
    }
    // Rain weathering streaks & mossy crevices
    for (let i = 0; i < 90; i++) {
      const sx = rng() * S;
      const sy = rng() * S;
      const w = rng.range(4, 24);
      const h = rng.range(16, 84);
      const isMoss = rng() < 0.34;
      ctx.fillStyle = isMoss
        ? `rgba(48, 66, 32, ${rng.range(0.08, 0.24).toFixed(3)})`
        : `rgba(52, 46, 38, ${rng.range(0.05, 0.14).toFixed(3)})`;
      ctx.fillRect(sx, sy, w, h);
    }
  });
}

function createHalfTimberTexture() {
  const rng = createRng(2083);
  return makeCanvasTex(512, (ctx, S) => {
    // Aged cream-ochre lime plaster base
    ctx.fillStyle = '#cdc1a7';
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 420; i++) {
      const x = rng() * S;
      const y = rng() * S;
      const rad = rng.range(8, 36);
      const dark = rng() < 0.55;
      ctx.fillStyle = dark
        ? `rgba(92, 80, 62, ${rng.range(0.04, 0.14).toFixed(3)})`
        : `rgba(232, 224, 205, ${rng.range(0.05, 0.13).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dark aged oak half-timbering (horizontal sills, vertical studs, diagonal X-braces)
    const beam = (x1, y1, x2, y2, w) => {
      ctx.strokeStyle = '#3b2d21';
      ctx.lineWidth = w;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(112, 86, 58, 0.36)';
      ctx.lineWidth = Math.max(2, w * 0.28);
      ctx.beginPath();
      ctx.moveTo(x1, y1 - 2);
      ctx.lineTo(x2, y2 - 2);
      ctx.stroke();
    };

    const tiers = [0, 170, 342, S];
    for (const ty of tiers) beam(0, ty, S, ty, 22);
    const cols = [0, 128, 256, 384, S];
    for (const cx of cols) beam(cx, 0, cx, S, 18);

    // Classic French medieval diagonal oak corner braces
    beam(0, 170, 128, 0, 13);
    beam(512, 170, 384, 0, 13);
    beam(128, 342, 0, 170, 13);
    beam(384, 342, 512, 170, 13);
    beam(128, 342, 256, 170, 11);
    beam(384, 512, 256, 342, 12);

    // Recessed multi-pane medieval windows with weathered dark oak shutters
    const drawWin = (wx, wy, ww, wh, lit) => {
      ctx.fillStyle = '#251d16';
      ctx.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
      ctx.fillStyle = lit ? '#d99848' : '#1d2226';
      ctx.fillRect(wx, wy, ww, wh);
      if (lit) {
        const g = ctx.createRadialGradient(wx + ww * 0.5, wy + wh * 0.55, 4, wx + ww * 0.5, wy + wh * 0.5, ww * 0.72);
        g.addColorStop(0, '#ffd48a');
        g.addColorStop(1, '#7c481c');
        ctx.fillStyle = g;
        ctx.fillRect(wx, wy, ww, wh);
      }
      // Leaded mullions
      ctx.strokeStyle = '#33271d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(wx + ww * 0.5, wy);
      ctx.lineTo(wx + ww * 0.5, wy + wh);
      ctx.moveTo(wx, wy + wh * 0.5);
      ctx.lineTo(wx + ww, wy + wh * 0.5);
      ctx.stroke();
      // Hinged timber shutter on one side
      ctx.fillStyle = '#473628';
      ctx.fillRect(wx + ww + 6, wy - 2, ww * 0.42, wh + 4);
      ctx.strokeStyle = '#241a12';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx + ww + 6, wy - 2, ww * 0.42, wh + 4);
    };
    drawWin(152, 42, 80, 92, false);
    drawWin(280, 42, 80, 92, true);
    drawWin(152, 212, 80, 92, true);
    drawWin(280, 212, 80, 92, false);
  });
}

function createTerracottaRoofTexture() {
  const rng = createRng(3097);
  return makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#6c3e2c';
    ctx.fillRect(0, 0, S, S);
    const rows = 26;
    const cols = 18;
    const rh = S / rows;
    const cw = S / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        const y = r * rh;
        const red = 112 + Math.floor(rng.range(-24, 30));
        const grn = 66 + Math.floor(rng.range(-16, 18));
        const blu = 48 + Math.floor(rng.range(-12, 14));
        ctx.fillStyle = `rgb(${red}, ${grn}, ${blu})`;
        ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
        // Bottom lip shadow on each overlapping clay tile
        ctx.fillStyle = 'rgba(24, 14, 10, 0.36)';
        ctx.fillRect(x, y + rh - 3, cw, 3);
      }
    }
    // Weathered dark soot & olive moss patches (matches shot3_bell_tower_overlook.png)
    for (let i = 0; i < 85; i++) {
      const x = rng() * S;
      const y = rng() * S;
      const r = rng.range(10, 38);
      ctx.fillStyle = rng() < 0.42
        ? `rgba(42, 54, 24, ${rng.range(0.10, 0.28).toFixed(3)})`
        : `rgba(28, 20, 16, ${rng.range(0.10, 0.26).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createRoseWindowTexture() {
  return makeCanvasTex(512, (ctx, S) => {
    const cx = S * 0.5;
    const cy = S * 0.5;
    const R = S * 0.47;
    ctx.fillStyle = '#141720';
    ctx.fillRect(0, 0, S, S);

    // Glowing medieval stained-glass concentric bands (cobalt blue, crimson, gold & emerald!)
    const g = ctx.createRadialGradient(cx, cy, R * 0.05, cx, cy, R);
    g.addColorStop(0.0, '#ffd478');
    g.addColorStop(0.24, '#b83238');
    g.addColorStop(0.54, '#24488c');
    g.addColorStop(0.78, '#7a2c44');
    g.addColorStop(0.95, '#2b4f78');
    g.addColorStop(1.0, '#181a1e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // Jewel petals around 12 spokes
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const px = cx + Math.cos(a) * R * 0.66;
      const py = cy + Math.sin(a) * R * 0.66;
      ctx.fillStyle = i % 2 === 0 ? '#3a72c8' : '#d24a42';
      ctx.beginPath();
      ctx.arc(px, py, R * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9e9583';
      ctx.lineWidth = 7;
      ctx.stroke();

      // Inner lancet jewel
      const ix = cx + Math.cos(a + Math.PI / 12) * R * 0.36;
      const iy = cy + Math.sin(a + Math.PI / 12) * R * 0.36;
      ctx.fillStyle = i % 3 === 0 ? '#f0b84e' : '#3562a8';
      ctx.beginPath();
      ctx.arc(ix, iy, R * 0.065, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.stroke();
    }

    // Carved Gothic limestone wheel spokes & rings
    ctx.strokeStyle = '#a89f8c';
    ctx.lineWidth = 10;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * R * 0.16, cy + Math.sin(a) * R * 0.16);
      ctx.lineTo(cx + Math.cos(a) * R * 0.96, cy + Math.sin(a) * R * 0.96);
      ctx.stroke();
    }
    for (const rr of [0.17, 0.48, 0.84, 0.97]) {
      ctx.lineWidth = rr > 0.9 ? 16 : 9;
      ctx.beginPath();
      ctx.arc(cx, cy, R * rr, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
}

function createCobbleTexture() {
  const rng = createRng(4111);
  return makeCanvasTex(512, (ctx, S) => {
    ctx.fillStyle = '#3b3c34';
    ctx.fillRect(0, 0, S, S);
    const rows = 20;
    const cols = 16;
    const rh = S / rows;
    const cw = S / cols;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.48);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off + rng.range(-2, 2);
        const y = r * rh + rng.range(-1.5, 1.5);
        const lum = 88 + Math.floor(rng.range(-22, 26));
        ctx.fillStyle = `rgb(${lum + 4}, ${lum + 2}, ${lum - 5})`;
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 2, cw - 4.5, rh - 4.5, 4);
        ctx.fill();
      }
    }
    // Moss seams & grass patches between stones
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `rgba(54, 78, 30, ${rng.range(0.10, 0.28).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(rng() * S, rng() * S, rng.range(6, 22), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createVillageMaterial(sharedUniforms, {
  map = null,
  tint = new THREE.Color(0xffffff),
  rough = 0.78,
  emissive = new THREE.Color(0x000000),
  emissiveStrength = 0.0,
  uvScale = [1, 1],
  puddleShine = 0.0,
  doubleSide = false,
} = {}) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: {
      uMap: { value: map },
      uHasMap: { value: map ? 1.0 : 0.0 },
      uTint: { value: tint.clone() },
      uRough: { value: rough },
      uEmissive: { value: emissive.clone() },
      uEmissiveAmt: { value: emissiveStrength },
      uUvScale: { value: new THREE.Vector2(uvScale[0], uvScale[1]) },
      uPuddleShine: { value: puddleShine },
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
      uniform float uTime;
      uniform vec3 uCamPos;
      uniform vec3 uAirSunDir;
      uniform float uStorm;
      uniform float uForestDrive;
      uniform float uCoastalTrail;
      uniform float uLightning;
      uniform sampler2D uMap;
      uniform float uHasMap;
      uniform vec3 uTint;
      uniform float uRough;
      uniform vec3 uEmissive;
      uniform float uEmissiveAmt;
      uniform vec2 uUvScale;
      uniform float uPuddleShine;

      in vec3 vWPos;
      in vec3 vNorm;
      in vec2 vUv;
      layout(location = 0) out vec4 fragColor;

      float vHash(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }
      float vNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(vHash(i), vHash(i + vec2(1.0, 0.0)), u.x),
          mix(vHash(i + vec2(0.0, 1.0)), vHash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        vec3 N = normalize(vNorm);
        vec3 V = normalize(uCamPos - vWPos);
        vec2 uv = vUv * uUvScale;

        vec3 alb = uTint;
        if (uHasMap > 0.5) {
          vec3 tex = texture(uMap, uv).rgb;
          // Convert sRGB canvas sample to linear
          alb *= pow(max(tex, vec3(0.0)), vec3(2.2));
        }

        // Subtle world-space weathering & ground-contact moss darkening (adds depth without flatness)
        float nWeath = vNoise(vWPos.xz * 0.22 + vWPos.y * 0.18);
        alb *= (0.86 + 0.26 * nWeath);
        float groundAO = smoothstep(26.1, 28.6, vWPos.y);
        alb *= mix(0.76, 1.0, groundAO);

        // Synchronized daylight / Forest Drive golden sunset / Coastal Trail lighting!
        vec3 daySun = normalize(vec3(-0.383, 0.857, 0.343));
        vec3 fdSun = normalize(vec3(-0.4702, 0.0993, -0.8769));
        vec3 ctSun = normalize(vec3(-0.6200, 0.1450, 0.7711));
        vec3 sunDir = normalize(mix(mix(daySun, fdSun, uForestDrive), ctSun, uCoastalTrail));
        vec3 sunCol = mix(
          mix(vec3(2.05, 1.94, 1.72), vec3(3.35, 1.88, 0.92), uForestDrive),
          vec3(2.75, 1.78, 1.05),
          uCoastalTrail
        );

        float ndl = max(dot(N, sunDir), 0.0);
        // Warm bounced village-alley GI wrap light so pale limestone & half-timber walls gleam crisply across the lake!
        float wrap = max(dot(N, sunDir) * 0.45 + 0.55, 0.0);
        float skyHemi = N.y * 0.5 + 0.5;
        vec3 skyAmb = mix(
          mix(vec3(0.24, 0.25, 0.23), vec3(0.56, 0.72, 0.90), skyHemi),
          mix(vec3(0.32, 0.24, 0.18), vec3(0.54, 0.44, 0.48), skyHemi),
          uForestDrive
        );
        vec3 col = alb * (sunCol * (ndl * 0.78 + wrap * 0.28) + skyAmb * 0.88);

        // Specular sheen + rain-puddle sky reflection on plaza cobblestones
        float specPow = mix(96.0, 18.0, clamp(uRough, 0.0, 1.0));
        vec3 H = normalize(V + sunDir);
        float spec = pow(max(dot(N, H), 0.0), specPow) * mix(0.45, 0.08, uRough);
        col += sunCol * spec;

        if (uPuddleShine > 0.01) {
          float pud = smoothstep(0.56, 0.74, vNoise(vWPos.xz * 0.24 + vec2(3.1, -1.7))) * uPuddleShine;
          float fres = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 4.0);
          vec3 skyRefl = mix(vec3(0.45, 0.66, 0.86), vec3(0.95, 0.62, 0.32), uForestDrive);
          col = mix(col, skyRefl * (0.75 + 0.45 * pow(max(dot(N, H), 0.0), 48.0)), pud * clamp(fres * 1.15, 0.0, 0.85));
        }

        // Warm stained glass / village tavern candle glow (amplifies gently at dusk/sunset!)
        float duskBoost = 0.65 + 0.65 * max(uForestDrive, uStorm);
        col += uEmissive * uEmissiveAmt * duskBoost;

        // Storm darkening & seamless alpine aerial haze matching okinawa-creek.js
        float dist = length(uCamPos - vWPos);
        col *= mix(1.0, 0.26 + uLightning * 0.45, uStorm);
        vec3 viewDir = normalize(vWPos - uCamPos);
        float fdU = max(0.0, dot(viewDir, fdSun));
        vec3 fdMist = vec3(0.16, 0.24, 0.40) * 0.38 + vec3(0.82, 0.44, 0.16) * (0.38 + 0.90 * pow(fdU, 5.0)) * 0.68;
        vec3 calmSky = mix(vec3(0.28, 0.56, 0.80), fdMist, uForestDrive);
        vec3 hazeCol = mix(calmSky, vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
        float haze = clamp((1.0 - exp(-max(0.0, dist - 18.0) * 0.0014)) * 0.74 + smoothstep(500.0, 960.0, dist) * 0.95, 0.0, 1.0);
        col = mix(col, hazeCol, haze);

        fragColor = vec4(col, 1.0);
      }
    `,
  });
  return attachShared(mat, sharedUniforms);
}

/**
 * Helper: builds a clean pitched gable roof prism (width along X, length along Z, ridge height h)
 */
function buildGableRoofGeo(w, len, h, overhang = 0.45) {
  const hw = w * 0.5 + overhang;
  const hl = len * 0.5 + overhang;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(0, h);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: len + overhang * 2, bevelEnabled: false });
  geo.translate(0, 0, -hl);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the 1:1 Saint-Ormes Deep-Mountain Lakeside Village & Gothic Cathedral
 * anchored on the Eastern Shore terrace of the Elevated Alpine Headwaters Lake.
 */
export function compileAlpineVillage(sharedUniforms) {
  const group = new THREE.Group();
  const disposables = [];
  const pickTargets = [];
  const colliders = []; // { minX, maxX, minZ, maxZ, maxY }

  const OX = VILLAGE_ORIGIN.x; // 100.0
  const OY = VILLAGE_ORIGIN.y; // 26.35
  const OZ = VILLAGE_ORIGIN.z; // -576.0

  // Procedural PBR textures
  const limestoneTex = createLimestoneTexture();
  const halfTimberTex = createHalfTimberTexture();
  const roofTex = createTerracottaRoofTexture();
  const roseTex = createRoseWindowTexture();
  const cobbleTex = createCobbleTexture();
  disposables.push(limestoneTex, halfTimberTex, roofTex, roseTex, cobbleTex);

  // Materials
  const limestoneMat = createVillageMaterial(sharedUniforms, { map: limestoneTex, tint: new THREE.Color(0xf4efe2), rough: 0.78, uvScale: [2.4, 2.4] });
  const limestoneDetailMat = createVillageMaterial(sharedUniforms, { map: limestoneTex, tint: new THREE.Color(0xe6decb), rough: 0.82, uvScale: [1.2, 1.2] });
  const fieldstoneMat = createVillageMaterial(sharedUniforms, { map: cobbleTex, tint: new THREE.Color(0x9a968b), rough: 0.86, uvScale: [2.0, 1.5] });
  const timberWallMat = createVillageMaterial(sharedUniforms, { map: halfTimberTex, tint: new THREE.Color(0xf4efe6), rough: 0.80, uvScale: [1.0, 1.0] });
  const darkOakMat = createVillageMaterial(sharedUniforms, { tint: new THREE.Color(0x3a2a1d), rough: 0.84 });
  const agedWoodMat = createVillageMaterial(sharedUniforms, { tint: new THREE.Color(0x634b36), rough: 0.86 });
  const roofTileMat = createVillageMaterial(sharedUniforms, { map: roofTex, tint: new THREE.Color(0xe6c8b6), rough: 0.80, uvScale: [2.2, 2.2] });
  const churchRoofMat = createVillageMaterial(sharedUniforms, { map: roofTex, tint: new THREE.Color(0x7c7472), rough: 0.72, uvScale: [3.0, 3.0] });
  const roseGlassMat = createVillageMaterial(sharedUniforms, {
    map: roseTex,
    tint: new THREE.Color(0xf4f0e8),
    rough: 0.25,
    emissive: new THREE.Color(0x5274b8),
    emissiveStrength: 0.36,
    doubleSide: true,
  });
  const stainedLancetMat = createVillageMaterial(sharedUniforms, {
    tint: new THREE.Color(0x28436e),
    rough: 0.22,
    emissive: new THREE.Color(0x4c68a4),
    emissiveStrength: 0.34,
  });
  const portalVoidMat = createVillageMaterial(sharedUniforms, {
    tint: new THREE.Color(0x16120e),
    rough: 0.92,
    emissive: new THREE.Color(0x78481d),
    emissiveStrength: 0.32,
  });
  const cobblePlazaMat = createVillageMaterial(sharedUniforms, {
    map: cobbleTex,
    tint: new THREE.Color(0xcbc6b8),
    rough: 0.66,
    uvScale: [9.0, 9.0],
    puddleShine: 0.85,
  });
  const mossIvyMat = createVillageMaterial(sharedUniforms, { tint: new THREE.Color(0x2e4a20), rough: 0.88 });
  const treeCanopyMat = createVillageMaterial(sharedUniforms, { tint: new THREE.Color(0x446828), rough: 0.86 });
  const canvasMat = createVillageMaterial(sharedUniforms, { tint: new THREE.Color(0xc9b999), rough: 0.90, doubleSide: true });
  const lanternGlowMat = createVillageMaterial(sharedUniforms, {
    tint: new THREE.Color(0xffdfa2),
    rough: 0.2,
    emissive: new THREE.Color(0xffb856),
    emissiveStrength: 2.2,
  });
  const fountainWaterMat = createVillageMaterial(sharedUniforms, {
    tint: new THREE.Color(0x2d6c6e),
    rough: 0.14,
    puddleShine: 0.95,
  });

  disposables.push(
    limestoneMat, limestoneDetailMat, fieldstoneMat, timberWallMat, darkOakMat, agedWoodMat,
    roofTileMat, churchRoofMat, roseGlassMat, stainedLancetMat, portalVoidMat, cobblePlazaMat,
    mossIvyMat, treeCanopyMat, canvasMat, lanternGlowMat, fountainWaterMat
  );

  const addMesh = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, pickable = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    group.add(m);
    if (pickable) pickTargets.push(m);
    disposables.push(geo);
    return m;
  };

  // ==========================================================================
  // 1. Cobblestone Market Square, Lakeside Stone Quay Wall & Weathered Pier
  // ==========================================================================
  // Grounded cobblestone village deck (sunk nicely into the sculpted terrace y = 26.35m)
  addMesh(new THREE.BoxGeometry(45.0, 0.6, 44.0), cobblePlazaMat, OX + 1.5, OY - 0.18, OZ, 0, 0, 0, true);
  // Slight raised Cathedral Forecourt plinth (+0.45m matching terrain step!)
  addMesh(new THREE.BoxGeometry(28.0, 1.0, 32.0), limestoneDetailMat, OX + 13.5, OY + 0.18, OZ, 0, 0, 0, true);

  // Heavy Stone Lakeside Quay Retaining Wall along x = 76.8 (plunges deep below ALPINE_LAKE_Y = 25.45m!)
  addMesh(new THREE.BoxGeometry(2.6, 5.2, 46.0), fieldstoneMat, 76.8, OY - 2.35, OZ, 0, 0, 0, true);
  // Limestone parapet coping & stone bollards along the waterfront promenade
  addMesh(new THREE.BoxGeometry(2.9, 0.34, 46.4), limestoneDetailMat, 76.8, OY + 0.32, OZ, 0, 0, 0, false);
  for (let bz = OZ - 20; bz <= OZ + 20; bz += 8) {
    if (Math.abs(bz - OZ) < 4.5) continue; // Keep stone stairs to pier open!
    addMesh(new THREE.BoxGeometry(0.62, 1.05, 0.62), limestoneDetailMat, 75.95, OY + 0.85, bz, 0, 0, 0, false);
  }
  // Wide Stone Landing Steps stepping down from Quay (y=26.45) onto the Lakeside Timber Boat Pier (y=25.85)
  for (let s = 0; s < 4; s++) {
    addMesh(
      new THREE.BoxGeometry(0.65, 0.24, 5.2),
      limestoneDetailMat,
      75.4 - s * 0.52,
      OY + 0.15 - s * 0.16,
      OZ,
      0, 0, 0, false
    );
  }

  // Weathered Lakeside Timber Boat Pier extending into the crystal emerald Alpine Lake (x = 74.2 -> 64.6)
  const pierY = ALPINE_LAKE_Y + 0.38;
  addMesh(new THREE.BoxGeometry(10.2, 0.26, 4.4), agedWoodMat, 69.5, pierY, OZ, 0, 0, 0, true);
  for (const px of [73.4, 70.6, 67.8, 65.0]) {
    for (const pz of [OZ - 1.85, OZ + 1.85]) {
      addMesh(new THREE.CylinderGeometry(0.18, 0.21, 5.6, 8), darkOakMat, px, pierY - 2.35, pz, 0, 0, 0, false);
    }
  }
  // Pier warm welcoming wrought-iron lantern post
  addMesh(new THREE.CylinderGeometry(0.08, 0.11, 3.0, 8), darkOakMat, 65.2, pierY + 1.5, OZ - 1.85, 0, 0, 0, false);
  addMesh(new THREE.BoxGeometry(0.32, 0.44, 0.32), lanternGlowMat, 65.2, pierY + 2.95, OZ - 1.85, 0, 0, 0, false);

  // Moored Wooden Alpine Rowboat gently bobbing beside the pier
  const boatGroup = new THREE.Group();
  boatGroup.position.set(67.2, ALPINE_LAKE_Y + 0.08, OZ + 3.85);
  boatGroup.rotation.y = 0.28;
  const hullGeo = new THREE.CylinderGeometry(0.62, 0.48, 3.6, 10, 1, false, 0, Math.PI);
  hullGeo.rotateZ(Math.PI * 0.5);
  hullGeo.rotateX(Math.PI);
  hullGeo.scale(1.0, 0.72, 1.35);
  const hullMesh = new THREE.Mesh(hullGeo, agedWoodMat);
  hullMesh.position.y = 0.38;
  boatGroup.add(hullMesh);
  const seatGeo = new THREE.BoxGeometry(0.36, 0.08, 1.12);
  for (const sx of [-0.65, 0.55]) {
    const seat = new THREE.Mesh(seatGeo, darkOakMat);
    seat.position.set(sx, 0.34, 0);
    boatGroup.add(seat);
  }
  group.add(boatGroup);
  disposables.push(hullGeo, seatGeo);

  // ==========================================================================
  // 2. MONUMENTAL SAINT-ORMES GOTHIC LIMESTONE CATHEDRAL (x = 113.5, z = -576)
  //    West facade at x = 100.5 facing straight over Market Square & Alpine Lake!
  // ==========================================================================
  const cY = OY + 0.55;
  const cX = OX + 13.2; // 113.2
  const cZ = OZ;        // -576.0
  const naveLen = 25.0;
  const naveW = 13.6;
  const naveH = 16.4;

  // Main Nave stone volume + Side Aisles
  addMesh(new THREE.BoxGeometry(naveLen, naveH, naveW), limestoneMat, cX, cY + naveH * 0.5, cZ);
  addMesh(new THREE.BoxGeometry(naveLen - 2.0, 9.2, naveW + 6.4), limestoneDetailMat, cX + 0.6, cY + 4.6, cZ);

  // Steep Gothic Cathedral Pitched Roof (runs along X-axis -> rotateY(PI/2)!)
  const naveRoofGeo = buildGableRoofGeo(naveW + 0.4, naveLen + 0.6, 6.8, 0.35);
  addMesh(naveRoofGeo, churchRoofMat, cX, cY + naveH, cZ, 0, Math.PI * 0.5, 0);

  // West Facade Frontispiece Wall & Triangular Gable Pediment (x = 100.5, facing -X toward Market Square & Lake!)
  const wfX = cX - naveLen * 0.5; // 100.7
  addMesh(new THREE.BoxGeometry(1.4, naveH + 0.8, naveW + 0.8), limestoneMat, wfX, cY + (naveH + 0.8) * 0.5, cZ);
  // Stone-coped West Facade Gable Triangle
  const gableGeo = buildGableRoofGeo(naveW + 0.9, 1.5, 6.9, 0.0);
  addMesh(gableGeo, limestoneMat, wfX, cY + naveH + 0.2, cZ, 0, Math.PI * 0.5, 0);
  // Carved Stone Cross crowning the Cathedral West Gable
  addMesh(new THREE.BoxGeometry(0.32, 2.2, 0.32), limestoneDetailMat, wfX - 0.15, cY + naveH + 7.9, cZ, 0, 0, 0, false);
  addMesh(new THREE.BoxGeometry(0.32, 0.30, 1.35), limestoneDetailMat, wfX - 0.15, cY + naveH + 8.3, cZ, 0, 0, 0, false);

  // Iconic Recessed Pointed Gothic Entrance Portal (x = wfX - 0.5)
  addMesh(new THREE.BoxGeometry(1.4, 6.4, 5.2), limestoneDetailMat, wfX - 0.45, cY + 3.2, cZ);
  addMesh(new THREE.BoxGeometry(1.0, 5.4, 3.8), portalVoidMat, wfX - 0.72, cY + 2.7, cZ);
  // Pointed gable hood molding over portal
  const portalArchGeo = buildGableRoofGeo(5.6, 1.2, 2.8, 0.0);
  addMesh(portalArchGeo, limestoneDetailMat, wfX - 0.52, cY + 6.1, cZ, 0, Math.PI * 0.5, 0);

  // ICONIC 6.8m SCULPTED GOTHIC ROSE WINDOW centered above portal (matches shot1_market.png!)
  const roseY = cY + 12.1;
  const roseRingGeo = new THREE.TorusGeometry(3.45, 0.42, 10, 28);
  addMesh(roseRingGeo, limestoneDetailMat, wfX - 0.78, roseY, cZ, 0, Math.PI * 0.5, 0);
  const roseDiscGeo = new THREE.CircleGeometry(3.32, 28);
  addMesh(roseDiscGeo, roseGlassMat, wfX - 0.74, roseY, cZ, 0, -Math.PI * 0.5, 0);

  // Upper Triple-Lancet Gable Gallery openings above the Rose Window
  for (const lz of [-2.1, 0.0, 2.1]) {
    const lh = lz === 0 ? 3.2 : 2.5;
    addMesh(new THREE.BoxGeometry(0.5, lh, 1.15), portalVoidMat, wfX - 0.78, cY + 18.2 + (lz === 0 ? 0.3 : 0), cZ + lz, 0, 0, 0, false);
  }

  // Twin Flanking West Facade Corner Buttresses + Gothic Pinnacles
  for (const side of [-1, 1]) {
    const bz = cZ + side * (naveW * 0.5 + 0.55);
    addMesh(new THREE.BoxGeometry(2.2, naveH + 2.2, 2.0), limestoneDetailMat, wfX - 0.35, cY + (naveH + 2.2) * 0.5, bz);
    addMesh(new THREE.ConeGeometry(0.95, 3.6, 4), limestoneDetailMat, wfX - 0.35, cY + naveH + 4.0, bz, 0, Math.PI * 0.25, 0);
  }

  // TALL 31m SQUARE GOTHIC BELL TOWER on North-West flank (matches shot1_market.png left of rose window!)
  const btX = wfX + 2.2;
  const btZ = cZ - naveW * 0.5 - 3.6; // North flank
  const btW = 6.8;
  const btH = 26.8;
  addMesh(new THREE.BoxGeometry(btW, btH, btW), limestoneMat, btX, cY + btH * 0.5, btZ);
  // Corner buttress strips & horizontal stone stringcourses
  for (const cyOff of [10.5, 17.5, 25.8]) {
    addMesh(new THREE.BoxGeometry(btW + 0.55, 0.48, btW + 0.55), limestoneDetailMat, btX, cY + cyOff, btZ, 0, 0, 0, false);
  }
  // Twin Tall Belfry Arch Openings on all 4 sides of the upper Bell Tower
  for (const off of [-1.45, 1.45]) {
    addMesh(new THREE.BoxGeometry(btW + 0.25, 5.2, 1.65), portalVoidMat, btX, cY + 21.6, btZ + off, 0, 0, 0, false);
    addMesh(new THREE.BoxGeometry(1.65, 5.2, btW + 0.25), portalVoidMat, btX + off, cY + 21.6, btZ, 0, 0, 0, false);
  }
  // Lower lancet window facing West toward lake
  addMesh(new THREE.BoxGeometry(0.5, 4.4, 1.5), portalVoidMat, btX - btW * 0.5 - 0.1, cY + 13.6, btZ, 0, 0, 0, false);
  // Steep Gabled Limestone Bell Tower Roof + Belfry Lancet + Tall Cross Finial (rises to y = 59.5m!)
  const btRoofGeo = buildGableRoofGeo(btW + 0.4, btW + 0.4, 5.6, 0.2);
  addMesh(btRoofGeo, limestoneDetailMat, btX, cY + btH, btZ, 0, Math.PI * 0.5, 0);
  addMesh(new THREE.BoxGeometry(0.32, 2.3, 0.32), limestoneDetailMat, btX, cY + btH + 6.6, btZ, 0, 0, 0, false);
  addMesh(new THREE.BoxGeometry(0.32, 0.30, 1.4), limestoneDetailMat, btX, cY + btH + 7.1, btZ, 0, 0, 0, false);

  // Flying Buttresses & Stained-Glass Clerestory Lancets along North & South Nave Walls + Polygonal Choir Apse (shot2!)
  for (let i = 0; i < 4; i++) {
    const bx = cX - 7.5 + i * 5.2;
    for (const side of [-1, 1]) {
      const bz = cZ + side * (naveW * 0.5 + 3.5);
      addMesh(new THREE.BoxGeometry(1.4, 13.5, 1.8), limestoneDetailMat, bx, cY + 6.75, bz);
      addMesh(new THREE.ConeGeometry(0.68, 2.8, 4), limestoneDetailMat, bx, cY + 14.9, bz, 0, Math.PI * 0.25, 0);
      // Angled flying buttress strut connecting outer pier to upper nave wall
      addMesh(
        new THREE.BoxGeometry(0.85, 0.9, 4.2),
        limestoneDetailMat,
        bx, cY + 12.2, cZ + side * (naveW * 0.5 + 1.6),
        side * 0.44, 0, 0, false
      );
      // Stained-glass lancet window on nave wall
      addMesh(new THREE.BoxGeometry(1.6, 6.2, 0.4), stainedLancetMat, bx, cY + 11.4, cZ + side * (naveW * 0.5 + 0.1), 0, 0, 0, false);
    }
  }
  // Polygonal Gothic Choir Apse at East end (x = cX + naveLen*0.5 + 2.5) with tall glowing stained-glass lancets & pinnacles
  const apseX = cX + naveLen * 0.5 + 2.0;
  addMesh(new THREE.CylinderGeometry(6.4, 6.6, naveH - 0.8, 6), limestoneMat, apseX, cY + (naveH - 0.8) * 0.5, cZ, 0, Math.PI / 6, 0);
  addMesh(new THREE.ConeGeometry(6.7, 5.4, 6), churchRoofMat, apseX, cY + naveH + 1.8, cZ, 0, Math.PI / 6, 0);
  for (let k = -2; k <= 2; k++) {
    const ang = k * 0.48;
    const lx = apseX + Math.cos(ang) * 6.35;
    const lz = cZ + Math.sin(ang) * 6.35;
    addMesh(new THREE.BoxGeometry(0.45, 9.6, 1.75), stainedLancetMat, lx, cY + 7.8, lz, 0, -ang, 0, false);
  }
  // Organic clustered climbing ivy vines draping naturally down Cathedral masonry & timber archway (ZERO flat green slabs!)
  const addIvyCluster = (x, y, z, hSpan, spreadZ, seedBase) => {
    const r = createRng(seedBase);
    const n = Math.max(6, Math.round(hSpan * 2.4));
    for (let k = 0; k < n; k++) {
      const f = k / Math.max(1, n - 1);
      const rad = 0.28 + r() * 0.36;
      addMesh(
        new THREE.DodecahedronGeometry(rad, 0),
        mossIvyMat,
        x + (r() - 0.5) * 0.28,
        y + (0.5 - f) * hSpan,
        z + (r() - 0.5) * spreadZ,
        r() * 3.14, r() * 3.14, r() * 3.14, false
      );
    }
  };
  addIvyCluster(wfX - 0.72, cY + 15.2, cZ + 4.4, 4.6, 1.5, 5101);
  addIvyCluster(wfX - 0.72, cY + 9.2, cZ - 5.1, 4.8, 1.4, 5102);
  addIvyCluster(apseX + 5.8, cY + 8.5, cZ + 2.4, 8.0, 1.5, 5103);
  addIvyCluster(btX - 3.45, cY + 8.0, btZ + 1.8, 5.8, 1.5, 5104);

  colliders.push({ minX: wfX - 0.5, maxX: apseX + 6.8, minZ: cZ - 11.5, maxZ: cZ + 10.5, maxY: cY + 32 });

  // ==========================================================================
  // 3. 10 CLUSTERED HALF-TIMBERED (COLOMBAGE) MEDIEVAL VILLAGE HOUSES
  //    Tavern, Blacksmith Forge, Weaving Workshop & Market Square Gables!
  // ==========================================================================
  const addMedievalHouse = ({
    x, z, w, len, h, roofH, rotY = 0, hasDormer = true, hasChimney = true, hasAwning = false, hasIvy = false,
  }) => {
    const hg = new THREE.Group();
    hg.position.set(x, OY, z);
    hg.rotation.y = rotY;

    // Ground floor dark fieldstone plinth (sunk -1.8m so it roots solidly into the lakeside slope!)
    const plinthH = 2.6;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w, plinthH + 1.8, len), fieldstoneMat);
    plinth.position.y = (plinthH - 1.8) * 0.5;
    hg.add(plinth);
    pickTargets.push(plinth);

    // Overhanging jettied half-timbered upper stories (+0.32m medieval jetty!)
    const upperH = h - plinthH;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, upperH, len + 0.36), timberWallMat);
    upper.position.y = plinthH + upperH * 0.5;
    hg.add(upper);
    pickTargets.push(upper);

    // Timber jetty corbel beam trim
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.46, 0.24, len + 0.46), darkOakMat);
    trim.position.y = plinthH;
    hg.add(trim);

    // Steeply pitched weathered terracotta clay-tile gable roof
    const rGeo = buildGableRoofGeo(w + 0.45, len + 0.45, roofH, 0.48);
    const roof = new THREE.Mesh(rGeo, roofTileMat);
    roof.position.y = h;
    hg.add(roof);
    pickTargets.push(roof);

    // Half-timbered gable end triangles flush under roof
    const endGeo = buildGableRoofGeo(w + 0.32, len + 0.32, roofH - 0.12, 0.0);
    const ends = new THREE.Mesh(endGeo, timberWallMat);
    ends.position.y = h;
    hg.add(ends);

    // Optional roof dormer window (signature of shot1_market.png & shot3_bell_tower_overlook.png!)
    if (hasDormer) {
      const dm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.7, 1.9), timberWallMat);
      dm.position.set(w * 0.26, h + roofH * 0.38, 0.2);
      hg.add(dm);
      const dmRoof = new THREE.Mesh(buildGableRoofGeo(1.9, 2.0, 0.95, 0.2), roofTileMat);
      dmRoof.position.set(w * 0.26, h + roofH * 0.38 + 0.85, 0.2);
      dmRoof.rotation.y = Math.PI * 0.5;
      hg.add(dmRoof);
    }

    // Optional stone chimney
    if (hasChimney) {
      const ch = new THREE.Mesh(new THREE.BoxGeometry(0.95, roofH + 1.8, 0.95), limestoneDetailMat);
      ch.position.set(-w * 0.16, h + roofH * 0.55, len * 0.26);
      hg.add(ch);
    }

    // Optional rustic canvas market stall / forge awning
    if (hasAwning) {
      const awn = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.10, 3.6), canvasMat);
      awn.position.set(-w * 0.5 - 0.95, 2.65, 0.4);
      awn.rotation.z = 0.24;
      hg.add(awn);
      for (const pz of [-1.25, 2.05]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.6, 0.14), darkOakMat);
        post.position.set(-w * 0.5 - 1.85, 1.3, pz);
        hg.add(post);
      }
    }

    // Optional climbing organic ivy cluster creeping up timber corner post (ZERO flat green rectangle board!)
    if (hasIvy) {
      const iRng = createRng(((x * 37 + z * 19) | 0) ^ 9913);
      for (let k = 0; k < 8; k++) {
        const f = k / 7;
        const lum = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + iRng() * 0.28, 0), mossIvyMat);
        lum.position.set(
          -w * 0.5 - 0.22 + (iRng() - 0.5) * 0.18,
          1.1 + f * (h * 0.68),
          -len * 0.28 + (iRng() - 0.5) * 1.15
        );
        lum.rotation.set(iRng() * 3, iRng() * 3, iRng() * 3);
        hg.add(lum);
      }
    }

    // Dark recessed doorway on plinth
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.15, 1.25), portalVoidMat);
    door.position.set(-w * 0.5 - 0.04, 1.08, 0);
    hg.add(door);

    group.add(hg);
    const rad = Math.max(w, len) * 0.52;
    colliders.push({ minX: x - rad, maxX: x + rad, minZ: z - rad, maxZ: z + rad, maxY: OY + h + roofH });
  };

  // Layout tightly framing the Market Square (x=82..100, z=-588..-564) with wide lakeside view toward the Cathedral!
  const houseSpecs = [
    // North flank of Market Square (Blacksmith Forge, Central Gable House, Weaving Workshop)
    { x: 83.2, z: OZ - 12.2, w: 6.4, len: 8.8, h: 6.8, roofH: 3.8, rotY: 0.06, hasDormer: true, hasChimney: true, hasAwning: true, hasIvy: true },
    { x: 92.2, z: OZ - 14.0, w: 6.8, len: 9.2, h: 7.4, roofH: 4.1, rotY: Math.PI * 0.5 - 0.05, hasDormer: true, hasChimney: true, hasAwning: true, hasIvy: true },
    { x: 84.5, z: OZ - 21.8, w: 6.2, len: 8.6, h: 6.4, roofH: 3.6, rotY: 0.14, hasDormer: false, hasChimney: true, hasAwning: false, hasIvy: true },
    { x: 94.8, z: OZ - 23.0, w: 6.6, len: 9.4, h: 7.0, roofH: 3.9, rotY: Math.PI * 0.5 + 0.08, hasDormer: true, hasChimney: true, hasAwning: false, hasIvy: false },
    // South flank of Market Square (Two-story Medieval Tavern, Baker's Cottage, Southern Alley Houses)
    { x: 83.4, z: OZ + 11.8, w: 6.8, len: 9.4, h: 7.6, roofH: 4.2, rotY: -0.08, hasDormer: true, hasChimney: true, hasAwning: true, hasIvy: true },
    { x: 93.4, z: OZ + 13.4, w: 7.2, len: 9.6, h: 7.8, roofH: 4.3, rotY: Math.PI * 0.5 + 0.06, hasDormer: true, hasChimney: true, hasAwning: false, hasIvy: true },
    { x: 84.8, z: OZ + 21.6, w: 6.2, len: 8.4, h: 6.4, roofH: 3.5, rotY: -0.16, hasDormer: false, hasChimney: true, hasAwning: false, hasIvy: false },
    { x: 95.2, z: OZ + 22.4, w: 6.8, len: 8.8, h: 6.9, roofH: 3.8, rotY: Math.PI * 0.5 - 0.10, hasDormer: true, hasChimney: true, hasAwning: false, hasIvy: true },
    // Flanking hillside cottages tucked behind & beside the Cathedral apse (adds rich depth from the lake!)
    { x: 112.5, z: OZ + 16.8, w: 6.4, len: 8.8, h: 6.8, roofH: 3.8, rotY: 0.18, hasDormer: true, hasChimney: true, hasAwning: false, hasIvy: true },
    { x: 116.0, z: OZ - 17.5, w: 6.6, len: 9.0, h: 7.0, roofH: 3.9, rotY: -0.14, hasDormer: true, hasChimney: true, hasAwning: false, hasIvy: true },
  ];
  for (const hs of houseSpecs) addMedievalHouse(hs);

  // ==========================================================================
  // 4. MARKET SQUARE LANDMARKS: Ivy Pergola Archway, Mossy Stone Fountain,
  //    Covered Wooden Merchant Wagon, Churchyard Cross, Lanterns & Shade Trees!
  // ==========================================================================
  // Ivy-clad Timber Entrance Pergola Archway (frames view straight to Fountain & Cathedral Rose Window — shot1!)
  const archX = 79.8;
  for (const az of [OZ - 3.6, OZ + 3.6]) {
    addMesh(new THREE.BoxGeometry(0.42, 4.4, 0.42), darkOakMat, archX, OY + 2.2, az, 0, 0, 0, false);
    addIvyCluster(archX - 0.12, OY + 2.9, az, 2.8, 0.65, az > OZ ? 6201 : 6202);
  }
  addMesh(new THREE.BoxGeometry(0.46, 0.36, 8.2), darkOakMat, archX, OY + 4.35, OZ, 0, 0, 0, false);
  // Diagonal timber knee braces
  addMesh(new THREE.BoxGeometry(0.24, 0.24, 1.8), darkOakMat, archX, OY + 3.65, OZ - 2.9, 0.78, 0, 0, false);
  addMesh(new THREE.BoxGeometry(0.24, 0.24, 1.8), darkOakMat, archX, OY + 3.65, OZ + 2.9, -0.78, 0, 0, false);
  // Hanging wrought-iron entrance lantern
  addMesh(new THREE.BoxGeometry(0.28, 0.40, 0.28), lanternGlowMat, archX, OY + 3.78, OZ, 0, 0, 0, false);

  // Carved Two-Tier Mossy Stone Fountain in the heart of Market Square (x = 89.2, z = -576.0)
  const fx = 89.4;
  const fz = OZ;
  addMesh(new THREE.CylinderGeometry(2.65, 2.85, 0.85, 10), limestoneDetailMat, fx, OY + 0.42, fz);
  addMesh(new THREE.CylinderGeometry(2.25, 2.25, 0.14, 10), fountainWaterMat, fx, OY + 0.76, fz, 0, 0, 0, false);
  addMesh(new THREE.CylinderGeometry(0.46, 0.62, 2.15, 8), limestoneDetailMat, fx, OY + 1.55, fz, 0, 0, 0, false);
  addMesh(new THREE.CylinderGeometry(1.25, 0.55, 0.45, 10), limestoneDetailMat, fx, OY + 2.35, fz, 0, 0, 0, false);
  addMesh(new THREE.SphereGeometry(0.32, 8, 6), mossIvyMat, fx, OY + 2.75, fz, 0, 0, 0, false);

  // Iconic Covered Wooden Two-Wheeled Merchant Wagon (matches shot1_market.png left foreground!)
  const wg = new THREE.Group();
  wg.position.set(84.4, OY + 0.08, OZ + 4.8);
  wg.rotation.y = 0.52;
  const wBed = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.55), agedWoodMat);
  wBed.position.y = 1.05;
  wg.add(wBed);
  const wCanopyGeo = new THREE.CylinderGeometry(0.92, 0.92, 2.65, 10, 1, true, 0, Math.PI);
  wCanopyGeo.rotateZ(Math.PI * 0.5);
  const wCanopy = new THREE.Mesh(wCanopyGeo, canvasMat);
  wCanopy.position.y = 1.48;
  wg.add(wCanopy);
  for (const side of [-0.88, 0.88]) {
    const wh = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 6, 14), darkOakMat);
    wh.position.set(0.0, 0.68, side);
    wg.add(wh);
  }
  for (const sOff of [-0.45, 0.45]) {
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.10, 0.10), darkOakMat);
    shaft.position.set(-2.1, 0.52, sOff);
    shaft.rotation.z = 0.22;
    wg.add(shaft);
  }
  group.add(wg);
  disposables.push(wCanopyGeo);

  // Carved Stone Churchyard Cross in North Courtyard (matches shot2_north_courtyard.png!)
  const cxCross = 99.5;
  const czCross = OZ - 20.2;
  addMesh(new THREE.BoxGeometry(1.8, 0.45, 1.8), limestoneDetailMat, cxCross, OY + 0.22, czCross, 0, 0, 0, false);
  addMesh(new THREE.BoxGeometry(1.1, 0.65, 1.1), limestoneDetailMat, cxCross, OY + 0.72, czCross, 0, 0, 0, false);
  addMesh(new THREE.BoxGeometry(0.32, 2.6, 0.32), limestoneDetailMat, cxCross, OY + 2.25, czCross, 0, 0, 0, false);
  addMesh(new THREE.BoxGeometry(0.30, 0.30, 1.25), limestoneDetailMat, cxCross, OY + 2.95, czCross, 0, 0, 0, false);

  // Warm Street Lantern Posts & Oak Barrels scattered naturally around the square
  const lanternCoords = [
    [82.8, OZ - 5.8],
    [82.8, OZ + 5.8],
    [96.2, OZ - 5.2],
    [96.2, OZ + 5.2],
  ];
  for (const [lx, lz] of lanternCoords) {
    addMesh(new THREE.CylinderGeometry(0.07, 0.10, 3.1, 7), darkOakMat, lx, OY + 1.55, lz, 0, 0, 0, false);
    addMesh(new THREE.BoxGeometry(0.28, 0.40, 0.28), lanternGlowMat, lx, OY + 3.08, lz, 0, 0, 0, false);
  }

  // 12 Lush Leafy Deciduous Village Trees nestled between houses & church courtyard (matches shot1 & shot2!)
  const rng = createRng(91237);
  const treeSpots = [
    [87.4, OZ - 8.2, 1.12],
    [88.8, OZ + 8.4, 1.05],
    [96.6, OZ - 8.6, 1.18],
    [96.8, OZ + 8.8, 1.10],
    [79.6, OZ - 17.6, 1.25],
    [79.4, OZ + 17.8, 1.20],
    [104.5, OZ - 21.8, 1.32],
    [105.0, OZ + 18.6, 1.28],
    [122.0, OZ - 11.5, 1.38],
    [122.5, OZ + 11.8, 1.35],
    [91.0, OZ - 26.8, 1.26],
    [91.5, OZ + 26.5, 1.22],
  ];
  for (const [tx, tz, sc] of treeSpots) {
    const trH = 3.2 * sc;
    addMesh(new THREE.CylinderGeometry(0.18 * sc, 0.30 * sc, trH, 7), darkOakMat, tx, OY + trH * 0.5, tz, 0, rng() * 6.28, 0, false);
    // Multi-tiered ragged craggy deciduous foliage boughs (ZERO smooth round lollipop spheres!)
    for (let b = 0; b < 9; b++) {
      const ang = (b / 8) * Math.PI * 2 + rng() * 0.55;
      const tier = b < 3 ? 0 : b < 7 ? 1 : 2;
      const rad = (tier === 2 ? 0.35 : tier === 1 ? 1.15 : 1.45) * sc * (0.78 + rng() * 0.42);
      const crownR = (tier === 2 ? 1.15 : 0.92 + rng() * 0.48) * sc;
      const geo = new THREE.DodecahedronGeometry(crownR, 0);
      geo.scale(1.18, 0.72 + rng() * 0.25, 1.12);
      addMesh(
        geo,
        b % 3 === 0 ? mossIvyMat : treeCanopyMat,
        tx + Math.cos(ang) * rad,
        OY + trH + (0.45 + tier * 0.95 + rng() * 0.35) * sc,
        tz + Math.sin(ang) * rad,
        rng() * 0.8, rng() * 6.28, rng() * 0.8, false
      );
    }
  }

  return {
    group,
    origin: { x: OX, y: OY, z: OZ },
    getPickTargets() {
      return pickTargets;
    },
    /**
     * Postcard lakeside overlook across the emerald Alpine Lake framing the Gothic Cathedral,
     * 31m Bell Tower, terracotta medieval roofs, timber boat pier & forested mountain hollow!
     */
    getLakesideOverlookPose() {
      const pos = [32.0, 35.8, OZ - 8.0];
      const dx = (OX + 4.0) - pos[0];
      const dy = (OY + 9.2) - pos[1];
      const dz = OZ - pos[2];
      const horiz = Math.hypot(dx, dz);
      return {
        name: 'Saint-Ormes Lakeside Village',
        pos,
        yaw: Math.atan2(-dx, -dz),
        pitch: Math.atan2(dy, horiz),
      };
    },
    /**
     * Scenic waterfront stone pier pose when stepping back outside from the full-screen GI village.
     */
    getPromenadeExitPose() {
      const pos = [70.2, OY + 2.15, OZ];
      const dx = (OX + 4.0) - pos[0];
      const dy = (OY + 5.6) - pos[1];
      const dz = 0.0;
      return {
        name: 'Saint-Ormes Lakeside Quay',
        pos,
        yaw: Math.atan2(-dx, -dz),
        pitch: Math.atan2(dy, Math.hypot(dx, dz)),
      };
    },
    /**
     * Walk/fly-in portal: stepping under the ivy-clad timber entrance archway into Market Square
     * launches the 100% original full-screen ray-traced GI A Village Forgotten engine!
     */
    isInsideEntryPortal(pos) {
      return (
        pos.x >= 80.5 &&
        pos.x <= 102.0 &&
        pos.z >= OZ - 5.5 &&
        pos.z <= OZ + 5.5 &&
        pos.y >= OY - 0.5 &&
        pos.y <= OY + 6.2
      );
    },
    getPortalDistance(pos) {
      return Math.hypot(pos.x - 86.0, pos.y - (OY + 2.0), pos.z - OZ);
    },
    resolveCollision(pos, radius = 1.0) {
      if (pos.x < 72.0 || pos.x > 134.0 || pos.z < OZ - 32.0 || pos.z > OZ + 32.0) return;
      for (const c of colliders) {
        if (pos.y > c.maxY + 0.6) continue;
        // Leave Market Square archway entrance lane open for walk-in portal!
        if (pos.x >= 79.0 && pos.x <= 101.0 && pos.z >= OZ - 5.6 && pos.z <= OZ + 5.6) continue;
        if (
          pos.x > c.minX - radius &&
          pos.x < c.maxX + radius &&
          pos.z > c.minZ - radius &&
          pos.z < c.maxZ + radius
        ) {
          const dl = Math.abs(pos.x - (c.minX - radius));
          const dr = Math.abs(pos.x - (c.maxX + radius));
          const dn = Math.abs(pos.z - (c.minZ - radius));
          const ds = Math.abs(pos.z - (c.maxZ + radius));
          const m = Math.min(dl, dr, dn, ds);
          if (m === dl) pos.x = c.minX - radius;
          else if (m === dr) pos.x = c.maxX + radius;
          else if (m === dn) pos.z = c.minZ - radius;
          else pos.z = c.maxZ + radius;
        }
      }
    },
    update(elapsed) {
      // Gentle emerald lake bobbing on the moored wooden alpine rowboat
      boatGroup.position.y = ALPINE_LAKE_Y + 0.08 + Math.sin(elapsed * 1.45) * 0.045;
      boatGroup.rotation.z = Math.sin(elapsed * 1.12 + 0.4) * 0.032;
      boatGroup.rotation.x = Math.cos(elapsed * 0.88) * 0.022;
      // Subtle warm lantern shimmer
      lanternGlowMat.uniforms.uEmissiveAmt.value = 2.05 + 0.25 * Math.sin(elapsed * 4.2);
    },
    dispose() {
      for (const d of disposables) d.dispose?.();
    },
  };
}
