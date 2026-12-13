import * as THREE from 'three';
import { MEDIUM_GLSL, FRAG_TOKSVIG_GLSL } from './medium.js';
import { bindSharedUniforms } from './terrain.js';
import { sampleStormWave } from '../ocean/storm-waves.js';

// ============================================================================
// Procedural Marine PBR Texture Generator (1024x1024 Weathered Steel & Diamond Plate)
// ============================================================================
function createMarineSteelTexture(kind = 'crimson') {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Seeded deterministic PRNG
  let seed = kind === 'crimson' ? 91827 : kind === 'deck' ? 44123 : 77319;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  if (kind === 'crimson') {
    // Weathered maritime crimson-orange steel cabin plates with rivets, salt streaks & edge chipping
    ctx.fillStyle = '#9e2a17';
    ctx.fillRect(0, 0, size, size);

    // Subtle tonal paint variation blotches
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 10 + rand() * 48;
      ctx.fillStyle = rand() > 0.5
        ? `rgba(195, 58, 28, ${0.03 + rand() * 0.05})`
        : `rgba(68, 16, 10, ${0.04 + rand() * 0.07})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Welded steel panel seams
    ctx.strokeStyle = 'rgba(26, 8, 6, 0.55)';
    ctx.lineWidth = 2;
    for (let y = 0; y < size; y += 128) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }
    for (let x = 0; x < size; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, size); ctx.stroke();
    }

    // Rivet rows along seams + subtle downward rust & salt streaks
    for (let y = 0; y < size; y += 128) {
      for (let x = 10; x < size; x += 20) {
        ctx.fillStyle = 'rgba(42, 12, 8, 0.65)';
        ctx.beginPath(); ctx.arc(x, y + 6, 2.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(230, 100, 62, 0.25)';
        ctx.beginPath(); ctx.arc(x - 0.6, y + 5.4, 1.1, 0, Math.PI * 2); ctx.fill();
        if (rand() > 0.62) {
          const streakLen = 18 + rand() * 58;
          const grad = ctx.createLinearGradient(x, y + 6, x, y + 6 + streakLen);
          grad.addColorStop(0, 'rgba(65, 22, 10, 0.42)');
          grad.addColorStop(1, 'rgba(65, 22, 10, 0.0)');
          ctx.fillStyle = grad;
          ctx.fillRect(x - 1.5, y + 6, 3, streakLen);
        }
      }
    }

    // Light salty grime & paint chips
    for (let i = 0; i < 160; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.4 ? 'rgba(54, 48, 46, 0.24)' : 'rgba(215, 210, 200, 0.10)';
      ctx.fillRect(x, y, 2 + rand() * 8, 1 + rand() * 3);
    }
  } else if (kind === 'deck') {
    // Charcoal-slate diamond-plate wet marine work deck
    ctx.fillStyle = '#23282e';
    ctx.fillRect(0, 0, size, size);

    // Subtle puddle & scuff patina
    for (let i = 0; i < 350; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 14 + rand() * 54;
      ctx.fillStyle = rand() > 0.45
        ? `rgba(14, 18, 22, ${0.06 + rand() * 0.08})`
        : `rgba(58, 66, 74, ${0.04 + rand() * 0.06})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }

    // Anti-slip diamond tread bars
    const step = 16;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const flip = ((x / step + y / step) & 1) === 0;
        ctx.save();
        ctx.translate(x + step * 0.5, y + step * 0.5);
        ctx.rotate(flip ? Math.PI * 0.25 : -Math.PI * 0.25);
        ctx.fillStyle = 'rgba(84, 94, 104, 0.42)';
        ctx.fillRect(-4.5, -1.2, 9, 2.4);
        ctx.fillStyle = 'rgba(12, 15, 18, 0.48)';
        ctx.fillRect(-4.0, 1.0, 8, 1.2);
        ctx.restore();
      }
    }

    // Deck plate expansion seams
    ctx.strokeStyle = 'rgba(8, 10, 13, 0.72)';
    ctx.lineWidth = 2.5;
    for (let p = 0; p < size; p += 128) {
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(size, p); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, size); ctx.stroke();
    }
  } else {
    // Charcoal-navy weathered steel hull with waterline salt & marine scuffing
    ctx.fillStyle = '#182028';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 380; i++) {
      const x = rand() * size;
      const y = rand() * size;
      ctx.fillStyle = rand() > 0.5
        ? `rgba(42, 54, 66, ${0.05 + rand() * 0.08})`
        : `rgba(10, 14, 18, ${0.06 + rand() * 0.09})`;
      ctx.fillRect(x, y, 6 + rand() * 34, 2 + rand() * 8);
    }
    ctx.strokeStyle = 'rgba(8, 12, 16, 0.65)';
    ctx.lineWidth = 2;
    for (let y = 0; y < size; y += 96) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(size, y); ctx.stroke();
    }
    // Vertical rust & salt spray trails
    for (let i = 0; i < 95; i++) {
      const x = rand() * size;
      const y = rand() * size * 0.6;
      const h = 35 + rand() * 140;
      const g = ctx.createLinearGradient(x, y, x, y + h);
      g.addColorStop(0, rand() > 0.45 ? 'rgba(98, 46, 26, 0.30)' : 'rgba(175, 190, 200, 0.14)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, 2 + rand() * 3, h);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// Wet Marine PBR + Real-Time Local Boat Lights + Underwater Caustic/Fog Shader
// ============================================================================
function createVesselMaterial(sharedUniforms, opts = {}) {
  const {
    color = [0.6, 0.6, 0.6],
    roughness = 0.48,
    metalness = 0.25,
    wetness = 0.75,
    emissive = [0.0, 0.0, 0.0],
    emissiveStormBoost = 0.0,
    map = null,
    uvScale = [1.0, 1.0],
    isWindow = false,
    isHull = false,
    isDeck = false,
    doubleSide = false,
  } = opts;

  const fallbackTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  fallbackTex.needsUpdate = true;

  const extraUniforms = {
    uBaseColor: { value: new THREE.Vector3(color[0], color[1], color[2]) },
    uRoughMetalWet: { value: new THREE.Vector3(roughness, metalness, wetness) },
    uEmissive: { value: new THREE.Vector3(emissive[0], emissive[1], emissive[2]) },
    uEmissiveStormBoost: { value: emissiveStormBoost },
    uMap: { value: map || fallbackTex },
    uHasMap: { value: map ? 1.0 : 0.0 },
    uUvScale: { value: new THREE.Vector2(uvScale[0], uvScale[1]) },
    uFlags: { value: new THREE.Vector3(isWindow ? 1.0 : 0.0, isHull ? 1.0 : 0.0, isDeck ? 1.0 : 0.0) },
    uVesselInvMat: { value: new THREE.Matrix4() },
  };

  const vs = /* glsl */ `
    ${MEDIUM_GLSL}
    uniform mat4 uVesselInvMat;

    out vec3 vWPos;
    out vec3 vWNorm;
    out vec3 vBPos;
    out vec3 vBNorm;
    out vec2 vUv;

    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vec3 wn = normalize(mat3(modelMatrix) * normal);
      vec4 bp = uVesselInvMat * wp;
      vec3 bn = normalize(mat3(uVesselInvMat) * wn);
      vWPos = wp.xyz;
      vWNorm = wn;
      vBPos = bp.xyz;
      vBNorm = bn;
      vUv = uv;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fs = /* glsl */ `
    precision highp float;
    precision highp sampler3D;

    ${MEDIUM_GLSL}
    ${FRAG_TOKSVIG_GLSL}

    uniform vec3 uBaseColor;
    uniform vec3 uRoughMetalWet;
    uniform vec3 uEmissive;
    uniform float uEmissiveStormBoost;
    uniform sampler2D uMap;
    uniform float uHasMap;
    uniform vec2 uUvScale;
    uniform vec3 uFlags; // x=isWindow, y=isHull, z=isDeck

    in vec3 vWPos;
    in vec3 vWNorm;
    in vec3 vBPos;
    in vec3 vBNorm;
    in vec2 vUv;

    layout(location = 0) out vec4 fragColor;

    void main() {
      vec3 N = normalize(vWNorm);
      if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(uCamPos - vWPos);
      float ndv = max(dot(N, V), 0.02);

      // Base albedo + marine steel detail texture
      vec3 albedo = uBaseColor;
      float microGrain = 0.5;
      if (uHasMap > 0.5) {
        vec3 texRgb = texture(uMap, vUv * uUvScale).rgb;
        // Convert sRGB CanvasTexture to linear cleanly
        vec3 texLin = pow(max(texRgb, vec3(0.0)), vec3(2.2));
        albedo *= mix(vec3(1.0), texLin * 1.45, 0.88);
        microGrain = dot(texRgb, vec3(0.3, 0.59, 0.11));
      }

      // Hull waterline anti-fouling deep-red oxide lower coat + salt-spray scum band!
      if (uFlags.y > 0.5) {
        float antiFoul = 1.0 - smoothstep(-0.32, -0.05, vBPos.y);
        float saltLine = exp(-pow((vBPos.y + 0.04) / 0.14, 2.0));
        albedo = mix(albedo, vec3(0.24, 0.036, 0.028), antiFoul);
        albedo = mix(albedo, vec3(0.22, 0.25, 0.26), saltLine * 0.34);
      }

      // Procedural wet-steel & rain-puddle micro-normal variation
      TP tp = tri(vBPos * (uFlags.z > 0.5 ? 2.6 : 1.8), N);
      float rainWet = uRoughMetalWet.z * (0.18 + 0.82 * uStorm);
      float puddle = uFlags.z > 0.5 ? smoothstep(0.36, 0.68, tp.h) * rainWet : rainWet * 0.45;
      N = normalize(N + tp.n * (uFlags.x > 0.5 ? 0.015 : mix(0.08, 0.03, puddle)));

      float baseRough = mix(uRoughMetalWet.x, 0.09, puddle * 0.82);
      baseRough = mix(baseRough, max(0.08, baseRough * 0.52), rainWet * 0.55);
      float rough = toksvigRoughness(N, clamp(baseRough, 0.05, 0.92));
      float metal = uRoughMetalWet.y;

      // Wet darkening of porous paint/deck plates during storm
      albedo *= mix(1.0, 0.64, rainWet * (1.0 - metal * 0.45));

      // ---- 1. Above-Water Lighting: Sunny Tropics <-> Storm Passage Smooth Blend ----
      vec3 stormBreakDir = normalize(vec3(0.36, 0.28, 0.89));
      vec3 keyDir = normalize(mix(uAirSunDir, stormBreakDir, uStorm));
      vec3 keyCol = mix(vec3(1.38, 1.28, 1.06), vec3(0.34, 0.52, 0.76) * (0.95 + uLightning * 2.2), uStorm);
      vec3 skyUp = mix(vec3(0.34, 0.56, 0.86), vec3(0.025, 0.045, 0.072) + vec3(0.22, 0.34, 0.52) * uLightning, uStorm);
      vec3 seaDown = mix(vec3(0.10, 0.26, 0.36), vec3(0.006, 0.018, 0.024), uStorm);
      vec3 hemi = mix(seaDown, skyUp, clamp(N.y * 0.5 + 0.5, 0.0, 1.0));

      // Subtle deck/hull ambient occlusion in concave creases (near deck floor & cabin walls)
      float deckCrease = smoothstep(0.0, 0.42, abs(vBPos.y - 0.72));
      float wallAO = 0.74 + 0.26 * deckCrease;

      float ndl = max(dot(N, keyDir), 0.0);
      vec3 H = normalize(V + keyDir);
      float ndh = max(dot(N, H), 0.0);
      float a2 = pow(rough, 4.0);
      float denom = ndh * ndh * (a2 - 1.0) + 1.0;
      float D = a2 / max(3.14159 * denom * denom, 1e-4);
      vec3 F0 = mix(vec3(0.04 + 0.02 * rainWet), albedo, metal);
      vec3 F = F0 + (1.0 - F0) * pow(1.0 - max(dot(H, V), 0.0), 5.0);
      vec3 diff = albedo * (1.0 - metal) * (keyCol * ndl * 0.92 + hemi * 0.62) * wallAO;
      vec3 spec = keyCol * F * D * ndl * 0.48;

      // Sky Fresnel reflection on wet hull, soaking deck & cabin glass
      vec3 Fview = F0 + (1.0 - F0) * pow(1.0 - ndv, 4.2);
      vec3 envRefl = mix(seaDown, skyUp * 1.45, smoothstep(-0.15, 0.55, reflect(-V, N).y)) * Fview * (0.28 + 0.75 * rainWet);

      // ---- 2. Real-Time Local Vessel Lights (Grounded Warm Amber Pools on Wet Steel Deck + Cabin Spill + Mast Lamps) ----
      vec3 localLight = vec3(0.0);
      float glow = uBoatLight.x;
      if (glow > 0.02) {
        vec3 bLPos[6];
        vec3 bLCol[6];
        bLPos[0] = vec3( 1.42, 2.22, -4.30); bLCol[0] = vec3(2.2, 0.88, 0.16) * glow; // Port aft work floodlight
        bLPos[1] = vec3(-1.42, 2.22, -4.30); bLCol[1] = vec3(2.2, 0.88, 0.16) * glow; // Starboard aft work floodlight
        bLPos[2] = vec3( 0.00, 2.15, -1.65); bLCol[2] = vec3(1.6, 0.66, 0.14) * glow; // Cabin aft warm window spill
        bLPos[3] = vec3( 0.00, 5.42, -0.45); bLCol[3] = vec3(1.05, 1.32, 1.65) * glow; // Mast cool-white spreader lamp
        bLPos[4] = vec3( 0.00, 6.28, -0.45); bLCol[4] = vec3(1.5, 0.12, 0.08) * glow;  // Masthead red radar beacon
        bLPos[5] = vec3( 0.00, 0.92, -5.68); bLCol[5] = vec3(1.8, 0.72, 0.14) * glow;  // Stern transom amber wash

        vec3 bN = normalize(vBNorm);
        if (!gl_FrontFacing) bN = -bN;
        vec3 locV = normalize(vec3(dot(V, uBoatRight), dot(V, uBoatUp), dot(V, uBoatFwd)));

        for (int i = 0; i < 6; i++) {
          vec3 dL = bLPos[i] - vBPos;
          float d2 = dot(dL, dL) + 0.55;
          vec3 L = dL * inversesqrt(d2);
          float att = 1.0 / (1.0 + d2 * 0.36);
          float nl = max(dot(bN, L), 0.0);
          float wrapNl = max(0.0, (dot(bN, L) + 0.12) / 1.12);
          vec3 hL = normalize(locV + L);
          float nhL = max(dot(bN, hL), 0.0);
          float denL = nhL * nhL * (a2 - 1.0) + 1.0;
          float DL = a2 / max(3.14159 * denL * denL, 1e-4);
          vec3 FL = F0 + (1.0 - F0) * pow(1.0 - max(dot(hL, locV), 0.0), 5.0);
          float specMask = uFlags.z > 0.5 ? (1.55 + 1.85 * puddle) : 0.65;
          localLight += bLCol[i] * att * (
            albedo * (1.0 - metal) * wrapNl * 0.42 +
            FL * min(DL, 12.0) * nl * 0.24 * specMask
          );
        }
      }

      // ---- 3. Iconic Warm-Lit Crimson Wheelhouse Panoramic Windows (Deep Amber Tungsten + Backlit Captain Silhouette!) ----
      vec3 emis = uEmissive * (1.0 + uEmissiveStormBoost * glow);
      if (uFlags.x > 0.5) {
        float yWin = clamp((vBPos.y - 1.78) / 0.92, 0.0, 1.0);
        vec3 warmCore = mix(vec3(0.68, 0.24, 0.04), vec3(1.85, 0.88, 0.19), smoothstep(0.18, 0.88, yWin));
        float capHead = exp(-pow((vBPos.z - 0.15) / 0.22, 2.0) - pow((vBPos.y - 2.38) / 0.18, 2.0));
        float capBody = exp(-pow((vBPos.z - 0.12) / 0.34, 2.0)) * (1.0 - smoothstep(2.05, 2.32, vBPos.y));
        float helmDash = 1.0 - smoothstep(1.75, 2.02, vBPos.y);
        float interiorSil = clamp(capHead * 0.82 + capBody * 0.78 + helmDash * 0.62, 0.0, 0.86);
        float consoleGlow = exp(-pow((vBPos.z - 0.95) / 0.45, 2.0)) * (1.0 - smoothstep(1.80, 2.15, vBPos.y));
        float rainStreak = sin(vBPos.z * 38.0 + vBPos.x * 26.0) * sin(vBPos.y * 24.0 + uTime * (4.5 + 3.0 * uStorm));
        float glassMask = 0.86 + 0.14 * rainStreak * uStorm;

        vec3 winInterior = warmCore * (1.0 - interiorSil) * glassMask + vec3(0.08, 0.38, 0.36) * consoleGlow * 0.35;
        float winPower = mix(0.24, 1.08, glow);
        emis = winInterior * winPower;
        spec *= 2.2;
        envRefl *= 1.8;
      }

      vec3 airCol = diff + spec + envRefl + localLight + emis;

      // Storm horizon mist / sunny aerial perspective
      float distAir = length(uCamPos - vWPos);
      float hazeDensity = mix(0.0024, 0.0046, uStorm);
      vec3 hazeCol = mix(vec3(0.46, 0.68, 0.88), vec3(0.018, 0.032, 0.048) + vec3(0.09, 0.15, 0.22) * uLightning, uStorm);
      vec3 airLit = mix(airCol, hazeCol, 1.0 - exp(-distAir * hazeDensity));

      // ---- 4. Underwater Hull Lighting (Caustics + Seafloor GI + Dive Torch + Underwater Fog!) ----
      vec3 caRaw = causRGB(vWPos);
      vec3 ca = caRaw / (1.0 + caRaw * 0.72);
      vec3 sunIrr = sunE(vWPos);
      float sh = shadow9(vWPos);
      float wrapUw = max(0.0, (dot(N, uSunDir) + 0.22) / 1.22);
      vec3 uwLit = albedo * (sunIrr * wrapUw * sh * (0.45 + ca * 0.95) + amb(vWPos, N) + sideLight(vWPos, N)) + emis * 0.55;
      vec3 uwFogged = fog(uwLit, vWPos);

      float airMask = smoothstep(-0.35, 0.22, vBPos.y);
      float camInAir = smoothstep(uCamWaveY - 0.06, uCamWaveY + 0.12, uCamPos.y);
      vec3 throughWater = fog(mix(uwLit, airCol, airMask), vWPos);
      vec3 finalCol = mix(throughWater, mix(uwFogged, airLit, airMask), camInAir);

      fragColor = vec4(finalCol, 1.0);
    }
  `;

  const mat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms, ...extraUniforms },
    vertexShader: vs,
    fragmentShader: fs,
    glslVersion: THREE.GLSL3,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });
  // Share live sharedUniforms value objects WITHOUT replacing mat.uniforms (keeps per-material uBaseColor/uEmissive/uMap isolated!)
  for (const k of Object.keys(sharedUniforms)) {
    mat.uniforms[k] = sharedUniforms[k];
  }
  return mat;
}

// ============================================================================
// Sculpted Seaworthy Chine Hull Geometry (Flared Wave-Piercing Bow -> Flat Transom)
// Local +Z = Bow (+5.8m), -Z = Stern (-5.6m), +X = Port, -X = Starboard, +Y = Up
// ============================================================================
function buildLoftedHullGeometry() {
  const stations = 34;
  const ringPts = 18; // From port gunwale down to keel and up to starboard gunwale
  const positions = [];
  const uvs = [];
  const indices = [];

  // Station z from -5.6 (transom) to +5.85 (flared bow stem)
  for (let i = 0; i <= stations; i++) {
    const u = i / stations; // 0 = stern, 1 = bow tip
    const z = -5.6 + u * 11.45;

    // Beam envelope: broad working aft transom -> max beam midship -> sharp flared wave-piercing bow!
    let halfBeam;
    if (u < 0.62) {
      halfBeam = 1.84 + Math.sin((u / 0.62) * Math.PI * 0.85) * 0.14;
    } else {
      const bt = (u - 0.62) / 0.38;
      halfBeam = Math.max(0.035, 1.92 * Math.pow(1.0 - bt, 0.78));
    }

    // Classic maritime sheerline: rises proudly toward the wave-piercing bow!
    const bowFlare = Math.pow(Math.max(0, (u - 0.48) / 0.52), 1.75);
    const sheerY = 1.24 + bowFlare * 0.74 - Math.sin(u * Math.PI) * 0.08;
    const chineY = 0.04 + bowFlare * 0.42;
    const keelY = -0.96 + Math.pow(Math.max(0, (u - 0.74) / 0.26), 1.9) * 1.65;
    const chineBeam = halfBeam * (0.86 - bowFlare * 0.28);

    // Build cross-section from port gunwale (+X) -> port chine -> keel -> stbd chine -> stbd gunwale (-X)
    for (let j = 0; j <= ringPts; j++) {
      const v = j / ringPts; // 0 = port top, 0.5 = keel, 1 = stbd top
      const s = v * 2.0 - 1.0; // -1 (port) -> 0 (keel) -> +1 (stbd)
      const side = s <= 0 ? 1.0 : -1.0; // +X = Port, -X = Starboard
      const t = Math.abs(s); // 0 = keel, 1 = gunwale

      let x, y;
      if (t < 0.52) {
        // Deadrise bottom V-hull from keel to chine
        const q = t / 0.52;
        x = side * chineBeam * Math.pow(q, 0.94);
        y = keelY + (chineY - keelY) * Math.pow(q, 1.18);
      } else {
        // Flared topsides from chine to gunwale
        const q = (t - 0.52) / 0.48;
        const flareOut = bowFlare * 0.24 * Math.sin(q * Math.PI * 0.5);
        x = side * (chineBeam + (halfBeam - chineBeam) * q + flareOut);
        y = chineY + (sheerY - chineY) * q;
      }

      positions.push(x, y, z);
      uvs.push(u * 3.5, v * 2.0);
    }
  }

  const stride = ringPts + 1;
  for (let i = 0; i < stations; i++) {
    for (let j = 0; j < ringPts; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      // Outward-facing CCW winding
      indices.push(a, d, c, a, c, b);
    }
  }

  // Cap flat working stern transom (i = 0)
  const sternCenter = positions.length / 3;
  positions.push(0, 0.35, -5.6);
  uvs.push(0.5, 0.5);
  for (let j = 0; j < ringPts; j++) {
    indices.push(sternCenter, j, j + 1);
  }
  // Close transom top edge cleanly
  indices.push(sternCenter, ringPts, 0);

  // Inner deck floor cap (solid sealed hull so water/interior never peeks through!)
  const deckBase = positions.length / 3;
  for (let i = 0; i <= stations; i++) {
    const u = i / stations;
    const z = -5.6 + u * 11.45;
    let halfBeam = u < 0.62
      ? 1.84 + Math.sin((u / 0.62) * Math.PI * 0.85) * 0.14
      : Math.max(0.03, 1.92 * Math.pow(1.0 - (u - 0.62) / 0.38, 0.78));
    const bowFlare = Math.pow(Math.max(0, (u - 0.48) / 0.52), 1.75);
    const deckY = 0.78 + bowFlare * 0.62;
    positions.push(halfBeam * 0.96, deckY, z);
    uvs.push(u * 3.0, 0.0);
    positions.push(-halfBeam * 0.96, deckY, z);
    uvs.push(u * 3.0, 1.0);
  }
  for (let i = 0; i < stations; i++) {
    const a = deckBase + i * 2;
    const b = deckBase + (i + 1) * 2;
    indices.push(a, b, b + 1, a, b + 1, a + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// Additive Soft HDR Lamp Halo Sprite + Volumetric Forward Searchlight Cone
// ============================================================================
function createLightHaloMaterial(sharedUniforms, color, radius = 0.65) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...sharedUniforms,
      uHaloColor: { value: new THREE.Vector3(color[0], color[1], color[2]) },
      uHaloSize: { value: radius },
    },
    vertexShader: /* glsl */ `
      ${MEDIUM_GLSL}
      uniform float uHaloSize;
      out vec2 vQuad;
      void main() {
        vec4 centerW = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 up    = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        float s = uHaloSize * (0.65 + 0.55 * uBoatLight.x);
        vec3 wp = centerW.xyz + (right * position.x + up * position.y) * s;
        vQuad = position.xy;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;
      ${MEDIUM_GLSL}
      uniform vec3 uHaloColor;
      in vec2 vQuad;
      layout(location = 0) out vec4 fragColor;
      void main() {
        float r = length(vQuad);
        if (r > 1.0) discard;
        float a = atan(vQuad.y, vQuad.x);
        float core = exp(-r * r * 28.0);
        float bloom = pow(max(0.0, 1.0 - r), 3.4) * 0.36;
        float rays = pow(abs(cos(a * 4.0 + 0.4)), 22.0) * pow(max(0.0, 1.0 - r), 2.4) * 0.28;
        float power = (core * 1.35 + bloom + rays) * clamp(uBoatLight.x, 0.0, 1.25);
        if (power < 0.008) discard;
        fragColor = vec4(uHaloColor * power, clamp(power, 0.0, 0.92));
      }
    `,
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  for (const k of Object.keys(sharedUniforms)) {
    mat.uniforms[k] = sharedUniforms[k];
  }
  return mat;
}

function createSearchlightBeamMaterial(sharedUniforms) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms },
    vertexShader: /* glsl */ `
      ${MEDIUM_GLSL}
      out float vAlong;
      out vec3 vWNorm;
      out vec3 vWPos;
      void main() {
        vAlong = uv.y;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vWNorm = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;
      ${MEDIUM_GLSL}
      in float vAlong;
      in vec3 vWNorm;
      in vec3 vWPos;
      layout(location = 0) out vec4 fragColor;
      void main() {
        float on = uBoatLight.y;
        if (on < 0.02) discard;
        vec3 V = normalize(uCamPos - vWPos);
        float edgeFade = pow(abs(dot(normalize(vWNorm), V)), 1.55);
        float lenFade = smoothstep(0.0, 0.14, vAlong) * pow(max(0.0, 1.0 - vAlong), 1.85);
        float mistGain = mix(0.035, 0.18, uStorm);
        float alpha = edgeFade * lenFade * mistGain * on;
        if (alpha < 0.003) discard;
        fragColor = vec4(vec3(0.95, 0.90, 0.78) * alpha * 1.35, alpha);
      }
    `,
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  for (const k of Object.keys(sharedUniforms)) {
    mat.uniforms[k] = sharedUniforms[k];
  }
  return mat;
}

// ============================================================================
// Explosive Bow Wave Spray Curtain & Hull Wake Mist (1,400 GPU Billboards!)
// Catches BOTH cool storm silver light AND blazing warm amber boat glow!
// ============================================================================
function createBowSpraySystem(sharedUniforms, maxParticles = 1400) {
  const quad = new THREE.PlaneGeometry(2, 2);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = quad.index;
  geo.attributes.position = quad.attributes.position;
  geo.attributes.uv = quad.attributes.uv;

  const posSize = new Float32Array(maxParticles * 4);
  const meta = new Float32Array(maxParticles * 4); // alpha, type(0=heavy bow curtain, 1=fine spindrift), seed, tNorm
  const posSizeAttr = new THREE.InstancedBufferAttribute(posSize, 4);
  posSizeAttr.setUsage(THREE.DynamicDrawUsage);
  const metaAttr = new THREE.InstancedBufferAttribute(meta, 4);
  metaAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('iPosSize', posSizeAttr);
  geo.setAttribute('iMeta', metaAttr);
  geo.instanceCount = 0;

  const vx = new Float32Array(maxParticles);
  const vy = new Float32Array(maxParticles);
  const vz = new Float32Array(maxParticles);
  const age = new Float32Array(maxParticles);
  const life = new Float32Array(maxParticles);
  const initSize = new Float32Array(maxParticles);
  const grow = new Float32Array(maxParticles);
  const pType = new Float32Array(maxParticles);
  const pSeed = new Float32Array(maxParticles);
  let count = 0;
  let cursor = 0;
  let rng = 884213;
  const nextRand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 4294967296;
  };

  function spawn(x, y, z, velX, velY, velZ, size, growth, ttl, type = 0) {
    let slot;
    if (count < maxParticles) {
      slot = count++;
    } else {
      slot = cursor;
      cursor = (cursor + 1) % maxParticles;
    }
    const o4 = slot * 4;
    posSize[o4] = x;
    posSize[o4 + 1] = y;
    posSize[o4 + 2] = z;
    posSize[o4 + 3] = size;
    const s = nextRand() * 6.283;
    meta[o4] = 0.0;
    meta[o4 + 1] = type;
    meta[o4 + 2] = s;
    meta[o4 + 3] = 0.0;
    vx[slot] = velX;
    vy[slot] = velY;
    vz[slot] = velZ;
    age[slot] = 0;
    life[slot] = ttl;
    initSize[slot] = size;
    grow[slot] = growth;
    pType[slot] = type;
    pSeed[slot] = s;
  }

  function update(dt, storm) {
    // Gale wind pushing spray aft and downwind
    const windX = -5.4 * storm;
    const windZ = -4.2 * storm;
    let i = 0;
    while (i < count) {
      age[i] += dt;
      if (age[i] >= life[i]) {
        const last = count - 1;
        if (i !== last) {
          const i4 = i * 4;
          const l4 = last * 4;
          posSize[i4] = posSize[l4]; posSize[i4 + 1] = posSize[l4 + 1];
          posSize[i4 + 2] = posSize[l4 + 2]; posSize[i4 + 3] = posSize[l4 + 3];
          meta[i4] = meta[l4]; meta[i4 + 1] = meta[l4 + 1];
          meta[i4 + 2] = meta[l4 + 2]; meta[i4 + 3] = meta[l4 + 3];
          vx[i] = vx[last]; vy[i] = vy[last]; vz[i] = vz[last];
          age[i] = age[last]; life[i] = life[last];
          initSize[i] = initSize[last]; grow[i] = grow[last];
          pType[i] = pType[last]; pSeed[i] = pSeed[last];
        }
        count--;
        continue;
      }

      const tNorm = age[i] / life[i];
      const o4 = i * 4;
      const isMist = pType[i] > 0.5;
      const drag = Math.exp((isMist ? -1.4 : -2.1) * dt);
      vx[i] = vx[i] * drag + windX * (isMist ? 0.85 : 0.45) * dt;
      vz[i] = vz[i] * drag + windZ * (isMist ? 0.85 : 0.45) * dt;
      vy[i] = vy[i] * Math.exp((isMist ? -1.1 : -1.5) * dt) - (isMist ? 2.4 : 6.4) * dt;

      posSize[o4] += vx[i] * dt;
      posSize[o4 + 1] += vy[i] * dt;
      posSize[o4 + 2] += vz[i] * dt;
      posSize[o4 + 3] = initSize[i] * (1.0 + tNorm * grow[i]);

      const fadeIn = Math.min(1.0, tNorm * 7.5);
      const fadeOut = Math.pow(1.0 - tNorm, 1.45);
      meta[o4] = fadeIn * fadeOut;
      meta[o4 + 3] = tNorm;
      i++;
    }
    geo.instanceCount = count;
    posSizeAttr.needsUpdate = true;
    metaAttr.needsUpdate = true;
  }

  const mat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms },
    vertexShader: /* glsl */ `
      attribute vec4 iPosSize;
      attribute vec4 iMeta;
      ${MEDIUM_GLSL}
      out vec2 vQuad;
      out vec4 vMeta;
      out vec3 vWPos;
      void main() {
        vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 up    = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 wp = iPosSize.xyz + (right * position.x + up * position.y) * iPosSize.w;
        vQuad = position.xy;
        vMeta = iMeta;
        vWPos = wp;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;
      ${MEDIUM_GLSL}
      in vec2 vQuad;
      in vec4 vMeta;
      in vec3 vWPos;
      layout(location = 0) out vec4 fragColor;

      float spHash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float spNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(spHash(i), spHash(i + vec2(1.0, 0.0)), u.x),
          mix(spHash(i + vec2(0.0, 1.0)), spHash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float spFbm(vec2 p) {
        float s = 0.0;
        float a = 0.5;
        mat2 m = mat2(0.8, -0.6, 0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          s += a * spNoise(p);
          p = m * p * 2.06 + vec2(7.3, 13.7);
          a *= 0.5;
        }
        return s;
      }

      void main() {
        float r = length(vQuad);
        if (r > 1.0) discard;
        // Hide surface air spray cleanly when camera dives underwater (storm-trough safe)
        if (uCamPos.y < uCamWaveY - 0.14) discard;

        float lifeA = vMeta.x;
        float pType = vMeta.y;
        float seed  = vMeta.z;
        float tNorm = vMeta.w;

        // Pure silky procedural 4-octave billowing sea-foam curtain (ZERO dot grids or circular artifacts up close!)
        float ang = atan(vQuad.y, vQuad.x);
        float cs = cos(seed + tNorm * 0.45);
        float sn = sin(seed + tNorm * 0.45);
        vec2 q = vec2(vQuad.x * cs - vQuad.y * sn, vQuad.x * sn + vQuad.y * cs);

        float f1 = spFbm(q * 2.6 + vec2(seed * 3.1, -tNorm * 1.4));
        float f2 = spFbm(q * 6.4 - vec2(seed * 5.7, tNorm * 2.1));
        float fbm = f1 * 0.62 + f2 * 0.38;

        float rWarped = r / max(0.30, 0.72 + (f1 - 0.45) * 0.64 + cos(ang * 3.0 + seed) * 0.12);
        float softMask = pow(max(0.0, 1.0 - rWarped), 1.65);
        float wispy = smoothstep(0.28, 0.78, fbm);
        float fineMist = smoothstep(0.56, 0.88, f2) * pow(max(0.0, 1.0 - r), 1.25);

        vec3 baseSpray = mix(
          vec3(0.86, 0.94, 0.98),
          vec3(0.44, 0.56, 0.66) * (0.90 + 0.95 * uLightning),
          uStorm
        );
        // Forward-lit silver storm cloudbreak shimmer through thin churning spray curtain!
        vec3 V = normalize(vWPos - uCamPos);
        vec3 keyDir = normalize(mix(uAirSunDir, normalize(vec3(0.36, 0.28, 0.89)), uStorm));
        float fwdLit = pow(max(dot(V, keyDir), 0.0), 2.4);
        baseSpray += mix(vec3(0.20, 0.18, 0.16), vec3(0.36, 0.50, 0.66), uStorm) * (fwdLit * 0.72 + fineMist * 0.45);

        // Warm golden-amber glow from boat cabin windows & stern floodlights lighting the rising spray curtain!
        float dBoat2 = dot(vWPos - uBoatPos, vWPos - uBoatPos);
        if (uBoatLight.x > 0.02 && dBoat2 < 160.0) {
          float warmAtt = 1.0 / (1.0 + dBoat2 * 0.095);
          baseSpray += vec3(0.85, 0.38, 0.09) * warmAtt * uBoatLight.x * 0.58;
        }

        float opacity = pType < 0.5
          ? (softMask * (0.34 + 0.56 * wispy) + fineMist * 0.24)
          : (softMask * (0.14 + 0.26 * wispy) + fineMist * 0.10);
        float a = opacity * lifeA * mix(0.38, 0.96, uStorm);
        if (a < 0.008) discard;
        fragColor = vec4(baseSpray, clamp(a, 0.0, 0.72));
      }
    `,
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  bindSharedUniforms(mat, sharedUniforms);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 8;
  return { mesh, spawn, update, nextRand };
}

// ============================================================================
// 3D Wind-Slanted Driving Storm Rain Volume (2,200 GPU Streaks, Culled Underwater!)
// ============================================================================
function createStormRainSystem(sharedUniforms, isMobile = false) {
  const count = isMobile ? 1100 : 2200;
  // Each raindrop is a thin stretched line-quad (2 triangles, 4 verts)
  const positions = new Float32Array(count * 4 * 3);
  const seeds = new Float32Array(count * 4 * 4); // xyz = initial box pos [0..1], w = speed/phase
  const corners = new Float32Array(count * 4 * 2); // x = -1/+1 width, y = 0/1 length
  const indices = new Uint32Array(count * 6);

  let rng = 51923;
  const rand = () => {
    rng = (rng * 1664525 + 1013904223) >>> 0;
    return rng / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const sx = rand();
    const sy = rand();
    const sz = rand();
    const sp = 0.75 + rand() * 0.55;
    const vBase = i * 4;
    const cornerPairs = [[-1, 0], [1, 0], [1, 1], [-1, 1]];
    for (let c = 0; c < 4; c++) {
      const vi = vBase + c;
      positions[vi * 3] = 0;
      positions[vi * 3 + 1] = 0;
      positions[vi * 3 + 2] = 0;
      seeds[vi * 4] = sx;
      seeds[vi * 4 + 1] = sy;
      seeds[vi * 4 + 2] = sz;
      seeds[vi * 4 + 3] = sp;
      corners[vi * 2] = cornerPairs[c][0];
      corners[vi * 2 + 1] = cornerPairs[c][1];
    }
    const iBase = i * 6;
    indices[iBase] = vBase;
    indices[iBase + 1] = vBase + 1;
    indices[iBase + 2] = vBase + 2;
    indices[iBase + 3] = vBase;
    indices[iBase + 4] = vBase + 2;
    indices[iBase + 5] = vBase + 3;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  geo.setAttribute('aCorner', new THREE.BufferAttribute(corners, 2));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms },
    vertexShader: /* glsl */ `
      attribute vec4 aSeed;
      attribute vec2 aCorner;
      ${MEDIUM_GLSL}
      out vec2 vCorner;
      out float vAlpha;
      out vec3 vWPos;

      void main() {
        vCorner = aCorner;
        // Skip off-screen when calm or underwater (storm-trough safe)
        if (uStorm < 0.02 || uCamPos.y < uCamWaveY - 0.14) {
          vAlpha = 0.0;
          vWPos = vec3(0.0);
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          return;
        }

        vec3 boxSize = vec3(44.0, 26.0, 44.0);
        // Driving wind-slanted rain velocity!
        vec3 rainVel = vec3(-9.5, -24.5, -7.2) * aSeed.w;
        vec3 rel = fract((aSeed.xyz * boxSize + rainVel * uTime - uCamPos) / boxSize) - 0.5;
        vec3 wp = uCamPos + rel * boxSize;

        // Stretch drop along wind-rain velocity vector
        vec3 streakDir = normalize(rainVel);
        vec3 toCam = normalize(uCamPos - wp);
        vec3 side = normalize(cross(streakDir, toCam) + vec3(1e-4));

        float streakLen = 0.65 + 0.55 * aSeed.w;
        float streakWid = 0.011 + 0.006 * aSeed.w;
        wp += side * (aCorner.x * streakWid) + streakDir * (aCorner.y * streakLen);

        float dist = length(wp - uCamPos);
        float nearFade = smoothstep(0.8, 3.2, dist);
        float farFade = 1.0 - smoothstep(14.0, 24.0, dist);
        float aboveWater = smoothstep(uWaveHeight - 1.5, uWaveHeight + 0.8, wp.y);
        vAlpha = nearFade * farFade * aboveWater * smoothstep(0.02, 0.45, uStorm);
        vWPos = wp;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;
      ${MEDIUM_GLSL}
      in vec2 vCorner;
      in float vAlpha;
      in vec3 vWPos;
      layout(location = 0) out vec4 fragColor;
      void main() {
        if (vAlpha < 0.005) discard;
        float xFade = 1.0 - abs(vCorner.x);
        float yFade = sin(vCorner.y * 3.14159);
        float a = xFade * yFade * vAlpha * 0.28;
        if (a < 0.004) discard;
        vec3 rainCol = vec3(0.45, 0.60, 0.76) * (0.75 + 1.45 * uLightning);
        // Rain streaks catch bright warm amber glow near the boat's deck & mast floodlights!
        float d2 = dot(vWPos - uBoatPos, vWPos - uBoatPos);
        if (uBoatLight.x > 0.05 && d2 < 220.0) {
          float gAtt = 1.0 / (1.0 + d2 * 0.045);
          rainCol += vec3(1.4, 0.82, 0.36) * gAtt * uBoatLight.x;
        }
        fragColor = vec4(rainCol, clamp(a, 0.0, 0.48));
      }
    `,
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  bindSharedUniforms(mat, sharedUniforms);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;
  return mesh;
}

// ============================================================================
// Complete Expedition Dive Vessel Builder + 4-Point Buoyancy + Helm Controller
// ============================================================================
export function createExpeditionVessel(sharedUniforms, { isMobile = false } = {}) {
  const vesselGroup = new THREE.Group();
  const hullTex = createMarineSteelTexture('hull');
  const deckTex = createMarineSteelTexture('deck');
  const crimsonTex = createMarineSteelTexture('crimson');

  const materials = [];
  const trackMat = (m) => { materials.push(m); return m; };

  const hullMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.16, 0.19, 0.23], roughness: 0.44, metalness: 0.28, wetness: 0.92,
    map: hullTex, uvScale: [1.8, 1.4], isHull: true,
  }));
  const deckMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.22, 0.24, 0.27], roughness: 0.42, metalness: 0.35, wetness: 1.0,
    map: deckTex, uvScale: [2.4, 3.2], isDeck: true,
  }));
  const crimsonMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.76, 0.20, 0.10], roughness: 0.40, metalness: 0.18, wetness: 0.88,
    map: crimsonTex, uvScale: [1.5, 1.2],
  }));
  const darkMetalMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.10, 0.12, 0.14], roughness: 0.36, metalness: 0.68, wetness: 0.85,
  }));
  const stainlessMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.64, 0.68, 0.72], roughness: 0.26, metalness: 0.85, wetness: 0.75,
  }));
  const rubberMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.055, 0.060, 0.068], roughness: 0.62, metalness: 0.05, wetness: 0.90,
  }));
  const windowMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.06, 0.09, 0.12], roughness: 0.06, metalness: 0.15, wetness: 1.0, isWindow: true,
  }));
  const crateMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.66, 0.58, 0.44], roughness: 0.56, metalness: 0.08, wetness: 0.78,
  }));
  const ropeMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.52, 0.43, 0.27], roughness: 0.82, metalness: 0.02, wetness: 0.60,
  }));
  const buoyOrangeMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.92, 0.24, 0.06], roughness: 0.42, metalness: 0.04, wetness: 0.80,
  }));
  const whiteMarineMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.82, 0.84, 0.86], roughness: 0.38, metalness: 0.08, wetness: 0.82,
  }));
  const scubaYellowMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.92, 0.72, 0.08], roughness: 0.30, metalness: 0.25, wetness: 0.85,
  }));
  const brassMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.76, 0.56, 0.22], roughness: 0.28, metalness: 0.88, wetness: 0.50,
  }));
  const amberBulbMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [1.0, 0.85, 0.55], roughness: 0.15, metalness: 0.0, wetness: 0.2,
    emissive: [0.45, 0.24, 0.06], emissiveStormBoost: 5.5,
  }));
  const whiteBulbMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.95, 0.98, 1.0], roughness: 0.12, metalness: 0.0, wetness: 0.2,
    emissive: [0.35, 0.42, 0.50], emissiveStormBoost: 6.0,
  }));
  const redBulbMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [1.0, 0.22, 0.14], roughness: 0.15, metalness: 0.0, wetness: 0.2,
    emissive: [0.55, 0.06, 0.04], emissiveStormBoost: 6.5,
  }));
  const greenBulbMat = trackMat(createVesselMaterial(sharedUniforms, {
    color: [0.16, 1.0, 0.42], roughness: 0.15, metalness: 0.0, wetness: 0.2,
    emissive: [0.05, 0.48, 0.18], emissiveStormBoost: 5.5,
  }));

  const pickTargets = [];
  const addPart = (geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], pickable = false, parent = vesselGroup) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    parent.add(m);
    if (pickable) pickTargets.push(m);
    return m;
  };

  // ---- 1. Sculpted Seaworthy Hull + Aft Diamond-Plate Work Deck + Heavy Rub-Rails ----
  const hullMesh = addPart(buildLoftedHullGeometry(), hullMat, [0, 0, 0], [0, 0, 0], true);
  hullMesh.name = 'vessel-hull';

  // Flat aft steel dive deck surface (-5.5 to -1.35) + raised gunwale coaming
  addPart(new THREE.BoxGeometry(3.46, 0.08, 4.18), deckMat, [0, 0.84, -3.45], [0, 0, 0], true);
  // Foredeck step, tapered steel bow nose plate & side walkways (sealed solid right to bow stempost!)
  addPart(new THREE.BoxGeometry(2.72, 0.14, 2.95), deckMat, [0, 1.24, 3.25]);
  addPart(new THREE.CylinderGeometry(0.10, 1.38, 0.16, 3), deckMat, [0, 1.44, 4.95], [0, Math.PI, 0]);
  addPart(new THREE.BoxGeometry(0.42, 0.10, 3.55), deckMat, [1.62, 0.96, 0.30]);
  addPart(new THREE.BoxGeometry(0.42, 0.10, 3.55), deckMat, [-1.62, 0.96, 0.30]);

  // Heavy black rubber gunwale rub-rail fenders along both sides & transom
  for (const s of [-1, 1]) {
    addPart(new THREE.BoxGeometry(0.18, 0.22, 7.6), rubberMat, [s * 1.94, 1.04, -1.6]);
    addPart(new THREE.BoxGeometry(0.16, 0.22, 3.6), rubberMat, [s * 1.48, 1.38, 3.6], [0, s * -0.34, 0]);
    // Hanging cylindrical marine rubber dock fenders tucked snugly against the hull sides
    for (const fz of [-4.0, -2.5, -1.0]) {
      addPart(new THREE.CylinderGeometry(0.14, 0.14, 0.50, 12), rubberMat, [s * 1.88, 0.74, fz], [0, 0, s * 0.05]);
    }
  }
  addPart(new THREE.BoxGeometry(3.68, 0.24, 0.18), rubberMat, [0, 1.02, -5.62]);

  // Underwater Running Gear: Keel Skeg + Animated Rudder + Spinning Brass 3-Blade Propeller!
  addPart(new THREE.BoxGeometry(0.24, 0.72, 7.2), darkMetalMat, [0, -1.05, -0.4]);
  const rudderPivot = new THREE.Group();
  rudderPivot.position.set(0, -0.82, -5.15);
  vesselGroup.add(rudderPivot);
  addPart(new THREE.BoxGeometry(0.12, 0.92, 0.74), darkMetalMat, [0, -0.15, -0.22], [0, 0, 0], false, rudderPivot);

  const propPivot = new THREE.Group();
  propPivot.position.set(0, -0.88, -4.45);
  vesselGroup.add(propPivot);
  addPart(new THREE.CylinderGeometry(0.09, 0.11, 0.34, 10), brassMat, [0, 0, 0], [Math.PI * 0.5, 0, 0], false, propPivot);
  for (let b = 0; b < 3; b++) {
    const a = (b / 3) * Math.PI * 2;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.04), brassMat);
    blade.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0);
    blade.rotation.set(0.32, 0, a - Math.PI * 0.5);
    propPivot.add(blade);
  }

  // ---- 2. Iconic Weathered Crimson-Orange Wheelhouse (Cabin) + Glowing Warm Windows ----
  const cabinGroup = new THREE.Group();
  vesselGroup.add(cabinGroup);

  // Main wheelhouse lower steel body + upper window surround + roof overhang visor
  addPart(new THREE.BoxGeometry(2.86, 1.05, 3.88), crimsonMat, [0, 1.44, 0.46], [0, 0, 0], true, cabinGroup);
  addPart(new THREE.BoxGeometry(2.76, 0.26, 3.80), crimsonMat, [0, 2.74, 0.42], [0, 0, 0], true, cabinGroup);
  // Roof rain overhang visor & perimeter storm coaming lip
  addPart(new THREE.BoxGeometry(3.04, 0.11, 4.18), crimsonMat, [0, 2.89, 0.46], [0, 0, 0], true, cabinGroup);
  addPart(new THREE.BoxGeometry(2.96, 0.14, 4.08), darkMetalMat, [0, 2.96, 0.46], [0, 0, 0], false, cabinGroup);

  // Recessed warm amber glowing window glass core (visible on all 4 sides!)
  addPart(new THREE.BoxGeometry(2.68, 0.86, 3.68), windowMat, [0, 2.24, 0.44], [0, 0, 0], true, cabinGroup);

  // Chunky matte-black rubber window frames & vertical steel mullions (3 panoramic windows per side!)
  const pillarZ = [-1.42, -0.34, 0.78, 1.82, 2.34];
  for (const s of [-1, 1]) {
    // Upper & lower horizontal window gasket rails
    addPart(new THREE.BoxGeometry(0.10, 0.10, 3.84), rubberMat, [s * 1.38, 1.84, 0.45], [0, 0, 0], false, cabinGroup);
    addPart(new THREE.BoxGeometry(0.10, 0.10, 3.84), rubberMat, [s * 1.38, 2.64, 0.45], [0, 0, 0], false, cabinGroup);
    for (const pz of pillarZ) {
      addPart(new THREE.BoxGeometry(0.14, 0.88, 0.14), crimsonMat, [s * 1.38, 2.24, pz], [0, 0, 0], false, cabinGroup);
      addPart(new THREE.BoxGeometry(0.16, 0.86, 0.06), rubberMat, [s * 1.38, 2.24, pz + 0.06], [0, 0, 0], false, cabinGroup);
    }
  }
  // Forward windshield mullions: wide unobstructed panoramic center pane for Bridge 1st-Person view!
  for (const wx of [-0.72, 0.72]) {
    addPart(new THREE.BoxGeometry(0.11, 0.92, 0.14), crimsonMat, [wx, 2.24, 2.34], [0.14, 0, 0], false, cabinGroup);
  }
  // Wheelhouse interior helm dashboard console + marine steering wheel + glowing cyan radar display (for 1st-person Bridge view!)
  addPart(new THREE.BoxGeometry(2.45, 0.34, 0.62), darkMetalMat, [0.0, 1.72, 1.96], [0, 0, 0], false, cabinGroup);
  const helmWheelPivot = new THREE.Group();
  helmWheelPivot.position.set(0.0, 1.88, 1.66);
  helmWheelPivot.rotation.set(-0.35, 0, 0);
  cabinGroup.add(helmWheelPivot);
  addPart(new THREE.TorusGeometry(0.24, 0.024, 8, 18), brassMat, [0, 0, 0], [0, 0, 0], false, helmWheelPivot);
  addPart(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 8), darkMetalMat, [0, 0, 0.06], [Math.PI * 0.5, 0, 0], false, helmWheelPivot);
  const radarScreenMat = createVesselMaterial(sharedUniforms, {
    color: [0.05, 0.25, 0.22], roughness: 0.12, metalness: 0.1, wetness: 0.1,
    emissive: [0.06, 0.62, 0.52], emissiveStormBoost: 1.8,
  });
  materials.push(radarScreenMat);
  addPart(new THREE.BoxGeometry(0.36, 0.24, 0.05), darkMetalMat, [0.56, 1.94, 2.02], [-0.22, -0.18, 0], false, cabinGroup);
  addPart(new THREE.PlaneGeometry(0.30, 0.18), radarScreenMat, [0.56, 1.94, 1.99], [-0.22, Math.PI - 0.18, 0], false, cabinGroup);
  // Aft steel watertight cabin door (port-center) + aft window frame
  addPart(new THREE.BoxGeometry(0.84, 1.72, 0.12), crimsonMat, [0.58, 1.78, -1.48], [0, 0, 0], false, cabinGroup);
  addPart(new THREE.BoxGeometry(0.54, 0.62, 0.15), windowMat, [0.58, 2.24, -1.50], [0, 0, 0], false, cabinGroup);
  addPart(new THREE.BoxGeometry(0.12, 0.92, 0.14), crimsonMat, [-0.36, 2.24, -1.46], [0, 0, 0], false, cabinGroup);

  // Animated Twin Windshield Wipers on Forward Bridge Glass!
  const wipers = [];
  for (const wx of [-0.62, 0.56]) {
    const wp = new THREE.Group();
    wp.position.set(wx, 2.62, 2.40);
    cabinGroup.add(wp);
    addPart(new THREE.BoxGeometry(0.035, 0.58, 0.03), darkMetalMat, [0, -0.28, 0.02], [0, 0, 0], false, wp);
    wipers.push(wp);
  }

  // Port Aft Steel Roof-Access Vertical Ladder (distinctive detail on left rear of crimson cabin!)
  for (const lx of [1.14, 1.52]) {
    addPart(new THREE.CylinderGeometry(0.022, 0.022, 2.15, 8), darkMetalMat, [lx, 1.94, -1.62]);
  }
  for (let r = 0; r < 7; r++) {
    addPart(new THREE.CylinderGeometry(0.016, 0.016, 0.40, 6), darkMetalMat, [1.33, 1.06 + r * 0.28, -1.62], [0, 0, Math.PI * 0.5]);
  }

  // Wheelhouse Roof Equipment: Grab Rails, White Liferaft Canister, Radar Pedestal, Exhaust Stack & Twin Whip Antennas
  for (const s of [-1, 1]) {
    addPart(new THREE.CylinderGeometry(0.022, 0.022, 3.6, 8), darkMetalMat, [s * 1.38, 3.22, 0.42], [Math.PI * 0.5, 0, 0]);
    for (const rz of [-1.25, 0.42, 2.08]) {
      addPart(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 6), darkMetalMat, [s * 1.38, 3.08, rz]);
    }
  }
  // White cylindrical marine liferaft canister & dark exhaust funnel
  addPart(new THREE.CylinderGeometry(0.24, 0.24, 0.88, 12), whiteMarineMat, [-0.88, 3.22, 1.25], [0, 0, Math.PI * 0.5]);
  addPart(new THREE.CylinderGeometry(0.11, 0.13, 0.65, 10), darkMetalMat, [-1.05, 3.25, -0.78]);
  // Twin swaying marine VHF whip antennas
  const antennas = [];
  for (const [ax, az] of [[-1.32, 1.75], [1.32, 1.65]]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.022, 2.85, 6), darkMetalMat);
    ant.position.set(ax, 4.35, az);
    vesselGroup.add(ant);
    antennas.push(ant);
  }

  // ---- 3. Rigged Radar & Lighting Mast + Guy-Wire Stays + Spinning Radar Scanner ----
  // Main A-frame lattice steel mast rising cleanly from cabin roof
  addPart(new THREE.CylinderGeometry(0.055, 0.085, 3.65, 10), darkMetalMat, [0, 4.78, -0.45]);
  addPart(new THREE.CylinderGeometry(0.032, 0.045, 2.45, 8), darkMetalMat, [0.46, 4.18, -0.68], [0.09, 0, -0.18]);
  addPart(new THREE.CylinderGeometry(0.032, 0.045, 2.45, 8), darkMetalMat, [-0.46, 4.18, -0.68], [0.09, 0, 0.18]);
  // Radar scanner yardarm & spreader crosstrees
  addPart(new THREE.BoxGeometry(1.52, 0.07, 0.08), darkMetalMat, [0, 5.45, -0.45]);
  addPart(new THREE.BoxGeometry(0.95, 0.06, 0.34), darkMetalMat, [0, 6.02, -0.45]);

  // Rotating White Marine Radar Bar!
  const radarPivot = new THREE.Group();
  radarPivot.position.set(0, 6.18, -0.45);
  vesselGroup.add(radarPivot);
  addPart(new THREE.CylinderGeometry(0.14, 0.16, 0.18, 10), whiteMarineMat, [0, 0.04, 0], [0, 0, 0], false, radarPivot);
  addPart(new THREE.BoxGeometry(1.24, 0.11, 0.14), whiteMarineMat, [0, 0.14, 0], [0, 0, 0], false, radarPivot);

  // Diagonal Steel Rigging Guy-Wire Stays from mast down to stern railings & bow roof
  const addWire = (p0, p1) => {
    const a = new THREE.Vector3(...p0);
    const b = new THREE.Vector3(...p1);
    const len = a.distanceTo(b);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, len, 5), darkMetalMat);
    wire.position.copy(mid);
    wire.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    vesselGroup.add(wire);
  };
  addWire([0, 5.85, -0.45], [1.68, 1.88, -4.55]);
  addWire([0, 5.85, -0.45], [-1.68, 1.88, -4.55]);
  addWire([0, 5.85, -0.45], [1.34, 3.05, 2.02]);
  addWire([0, 5.85, -0.45], [-1.34, 3.05, 2.02]);

  // ---- 4. Aft Dive & Work Deck Details (Safety Rails, Lifebuoy, Winch, Gear Chest, Scuba Tanks, Coiled Ropes, Dive Ladder!) ----
  // Wrap-around aft steel safety railings (port + starboard + transom with center dive-ladder gate!)
  for (const s of [-1, 1]) {
    addPart(new THREE.CylinderGeometry(0.025, 0.025, 4.15, 8), darkMetalMat, [s * 1.72, 1.82, -3.48], [Math.PI * 0.5, 0, 0]);
    addPart(new THREE.CylinderGeometry(0.018, 0.018, 4.15, 8), darkMetalMat, [s * 1.72, 1.42, -3.48], [Math.PI * 0.5, 0, 0]);
    for (const pz of [-5.46, -4.25, -3.02, -1.80]) {
      addPart(new THREE.CylinderGeometry(0.024, 0.024, 0.96, 8), darkMetalMat, [s * 1.72, 1.36, pz]);
    }
    // Transom rear rail segments leaving a clean 0.92m center dive-gate opening
    addPart(new THREE.CylinderGeometry(0.025, 0.025, 1.24, 8), darkMetalMat, [s * 1.10, 1.82, -5.46], [0, 0, Math.PI * 0.5]);
    addPart(new THREE.CylinderGeometry(0.018, 0.018, 1.24, 8), darkMetalMat, [s * 1.10, 1.42, -5.46], [0, 0, Math.PI * 0.5]);
    addPart(new THREE.CylinderGeometry(0.024, 0.024, 0.96, 8), darkMetalMat, [s * 0.48, 1.36, -5.46]);
  }

  // Forward bow stainless safety pulpit rail grounded cleanly into foredeck gunwale
  for (const s of [-1, 1]) {
    addPart(new THREE.CylinderGeometry(0.020, 0.020, 2.35, 8), stainlessMat, [s * 0.84, 1.98, 4.08], [Math.PI * 0.5 - 0.14, s * -0.34, 0]);
    addPart(new THREE.CylinderGeometry(0.020, 0.020, 0.62, 6), stainlessMat, [s * 1.22, 1.56, 3.05]);
    addPart(new THREE.CylinderGeometry(0.020, 0.020, 0.56, 6), stainlessMat, [s * 0.44, 1.82, 5.02]);
  }
  addPart(new THREE.CylinderGeometry(0.020, 0.020, 0.92, 8), stainlessMat, [0, 2.08, 5.04], [0, 0, Math.PI * 0.5]);

  // Iconic Orange-and-White Lifebuoy Ring hung on port aft rail!
  const buoyGroup = new THREE.Group();
  buoyGroup.position.set(1.76, 1.46, -4.85);
  buoyGroup.rotation.set(0, Math.PI * 0.5, 0.08);
  vesselGroup.add(buoyGroup);
  addPart(new THREE.TorusGeometry(0.32, 0.082, 10, 22), buoyOrangeMat, [0, 0, 0], [0, 0, 0], false, buoyGroup);
  for (let b = 0; b < 4; b++) {
    const ba = b * Math.PI * 0.5;
    addPart(new THREE.BoxGeometry(0.11, 0.18, 0.18), whiteMarineMat, [Math.cos(ba) * 0.32, Math.sin(ba) * 0.32, 0], [0, 0, ba], false, buoyGroup);
  }

  // Heavy Hydraulic Anchor/Tow Winch Drum on Aft Deck
  addPart(new THREE.BoxGeometry(0.92, 0.14, 0.72), darkMetalMat, [0.35, 0.94, -3.55]);
  addPart(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 14), darkMetalMat, [0.05, 1.24, -3.55], [0, 0, Math.PI * 0.5]);
  addPart(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 14), darkMetalMat, [0.65, 1.24, -3.55], [0, 0, Math.PI * 0.5]);
  addPart(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 14), ropeMat, [0.35, 1.24, -3.55], [0, 0, Math.PI * 0.5]);
  addPart(new THREE.BoxGeometry(0.26, 0.42, 0.38), crimsonMat, [0.78, 1.18, -3.55]);

  // Weathered Marine Dive Gear Chest + Twin Bright Yellow Scuba Diving Cylinders!
  addPart(new THREE.BoxGeometry(1.06, 0.58, 0.78), crateMat, [-0.82, 1.18, -3.05]);
  addPart(new THREE.BoxGeometry(1.10, 0.09, 0.82), crateMat, [-0.82, 1.50, -3.05]);
  for (const sx of [-0.98, -0.66]) {
    addPart(new THREE.CylinderGeometry(0.11, 0.11, 0.72, 12), scubaYellowMat, [sx, 1.28, -2.18]);
    addPart(new THREE.SphereGeometry(0.11, 10, 8), scubaYellowMat, [sx, 1.64, -2.18]);
    addPart(new THREE.CylinderGeometry(0.032, 0.036, 0.14, 8), darkMetalMat, [sx, 1.76, -2.18]);
  }

  // Coiled Manila Hawser Ropes hung on deck stanchions
  for (const [rx, ry, rz] of [[1.64, 1.48, -3.55], [-1.64, 1.46, -4.10], [-1.64, 1.44, -2.42]]) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 8, 16), ropeMat);
    coil.position.set(rx, ry, rz);
    coil.rotation.set(0, Math.PI * 0.5, 0);
    coil.scale.set(1.0, 1.32, 0.85);
    vesselGroup.add(coil);
  }

  // Transom Stainless-Steel Dive Boarding Ladder dipping cleanly into the ocean!
  for (const lx of [-0.28, 0.28]) {
    addPart(new THREE.CylinderGeometry(0.024, 0.024, 2.35, 8), stainlessMat, [lx, 0.36, -5.66]);
    // Curved upper grab-loop arch above transom deck
    addPart(new THREE.TorusGeometry(0.16, 0.024, 8, 12, Math.PI), stainlessMat, [lx, 1.52, -5.50], [0, Math.PI * 0.5, 0]);
  }
  for (let r = 0; r < 6; r++) {
    addPart(new THREE.BoxGeometry(0.56, 0.035, 0.09), stainlessMat, [0, -0.58 + r * 0.32, -5.66]);
  }

  // Bow Anchor Windlass & Dangling Iron Anchor Chain (visible underwater when anchored!)
  addPart(new THREE.CylinderGeometry(0.18, 0.20, 0.36, 10), darkMetalMat, [0, 1.56, 4.82]);
  const anchorChainMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 16.0, 6),
    darkMetalMat
  );
  anchorChainMesh.position.set(0, -6.8, 5.45);
  vesselGroup.add(anchorChainMesh);

  // Effects Group (rendered inside oceanScene AFTER oceanMesh so additive lamp halos, searchlight cone,
  // explosive bow spray & storm rain blend cleanly over the ocean surface while depth-testing against the hull!)
  const effectsGroup = new THREE.Group();
  const vesselGlowGroup = new THREE.Group();
  effectsGroup.add(vesselGlowGroup);

  // ---- 5. Physical Lamp Fixtures + Glowing Additive HDR Halo Sprites + Volumetric Searchlight ----
  const haloQuad = new THREE.PlaneGeometry(2, 2);
  const addHalo = (pos, col, size) => {
    const h = new THREE.Mesh(haloQuad, createLightHaloMaterial(sharedUniforms, col, size));
    h.position.set(pos[0], pos[1], pos[2]);
    h.frustumCulled = false;
    h.renderOrder = 9;
    vesselGlowGroup.add(h);
    return h;
  };

  // Twin Warm-Amber Aft Work-Deck Floodlights (crisp jewel-like warm glints -> golden puddles on wet deck!)
  for (const s of [-1, 1]) {
    addPart(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 6), darkMetalMat, [s * 1.62, 2.02, -4.35]);
    addPart(new THREE.BoxGeometry(0.16, 0.11, 0.12), darkMetalMat, [s * 1.56, 2.22, -4.35]);
    addPart(new THREE.BoxGeometry(0.13, 0.08, 0.05), amberBulbMat, [s * 1.50, 2.22, -4.35]);
    addHalo([s * 1.50, 2.24, -4.35], [1.25, 0.68, 0.20], 0.44);
  }
  // Twin Stern Transom Amber Wash Lights (crisp tiny waterline glints)
  for (const sx of [-1.05, 1.05]) {
    addPart(new THREE.BoxGeometry(0.18, 0.09, 0.06), amberBulbMat, [sx, 0.78, -5.66]);
    addHalo([sx, 0.78, -5.72], [1.25, 0.66, 0.18], 0.36);
  }
  // Upper Mast Cool-White Spreader Floodlight + Masthead Pinpoint Strobe + Crisp Red Radar Beacon
  addPart(new THREE.BoxGeometry(0.22, 0.14, 0.14), whiteBulbMat, [0, 5.38, -0.54]);
  addHalo([0, 5.38, -0.58], [0.85, 1.02, 1.25], 0.62);
  addPart(new THREE.SphereGeometry(0.08, 10, 8), whiteBulbMat, [0, 6.66, -0.45]);
  addHalo([0, 6.68, -0.45], [0.92, 1.04, 1.20], 0.54);
  addPart(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 10), redBulbMat, [0.22, 6.12, -0.45]);
  addHalo([0.22, 6.14, -0.45], [1.45, 0.15, 0.10], 0.56);

  // Port (Red) & Starboard (Green) Maritime Navigation Sidelights on Cabin Roof!
  addPart(new THREE.BoxGeometry(0.10, 0.12, 0.14), redBulbMat, [1.48, 2.98, 1.55]);
  addHalo([1.54, 2.98, 1.55], [1.25, 0.16, 0.10], 0.34);
  addPart(new THREE.BoxGeometry(0.10, 0.12, 0.14), greenBulbMat, [-1.48, 2.98, 1.55]);
  addHalo([-1.54, 2.98, 1.55], [0.14, 1.15, 0.40], 0.34);

  // Forward Roof-Mounted Searchlight Housing + Volumetric Rain-Mist Cone!
  addPart(new THREE.CylinderGeometry(0.14, 0.11, 0.26, 10), darkMetalMat, [0, 3.16, 2.28], [Math.PI * 0.5 + 0.15, 0, 0]);
  addPart(new THREE.CircleGeometry(0.13, 12), whiteBulbMat, [0, 3.14, 2.41]);
  const coneGeo = new THREE.ConeGeometry(4.8, 32.0, 20, 1, true);
  // Orient cone apex at origin, opening toward +Z forward and slightly down
  coneGeo.translate(0, -16.0, 0);
  coneGeo.rotateX(-Math.PI * 0.5 + 0.14);
  const searchlightCone = new THREE.Mesh(coneGeo, createSearchlightBeamMaterial(sharedUniforms));
  searchlightCone.position.set(0, 3.12, 2.42);
  searchlightCone.frustumCulled = false;
  searchlightCone.renderOrder = 9;
  vesselGlowGroup.add(searchlightCone);

  const bowSpray = createBowSpraySystem(sharedUniforms, isMobile ? 760 : 1400);
  const stormRain = createStormRainSystem(sharedUniforms, isMobile);
  effectsGroup.add(bowSpray.mesh);
  effectsGroup.add(stormRain);

  // ============================================================================
  // Vessel Navigation, 4-Point Buoyancy, Storm & Encounter Director
  // ============================================================================
  const state = {
    x: 16.0,
    z: 22.0,
    y: 0.0,
    heading: 0.36, // radians (0 = +Z, PI = -Z); 0.36 faces open sunlit canyon & whales
    speed: 0.0, // m/s
    throttle: 0.0, // -0.5 .. +1.0
    rudder: 0.0, // -1 .. +1
    pitch: 0.0,
    roll: 0.0,
    piloting: false,
    camMode: 0, // 0 = Heroic Storm Passage 3/4 Chase, 1 = Wheelhouse Bridge 1st-person, 2 = Wide Cruise
    camOrbitYaw: 0.0,
    camOrbitPitch: 0.0,
    camDistScale: 1.0,
    stormTarget: 0.0,
    stormLevel: 0.0,
    lightsManual: false,
    lightsOn: false,
    searchlightOn: false,
    lightning: 0.0,
    _lightningCooldown: 4.5,
    _lightningFlicker: 0.0,
    _prevBowWaveY: 0.0,
    _bowInit: false,
    _sprayAccum: 0.0,
    _wakeAccum: 0.0,
    _rogueCooldown: 18.0,
    rogue: { ox: 0, oz: 0, dx: -0.78, dz: -0.62, dist: 0, amp: 6.4, width: 15.5, active: 0, age: 0, maxAge: 16 },
    rogueAlert: false,
    lastBowSlam: 0.0,
    thunderPending: false,
    thunderStrength: 0.0,
  };

  // Scratch vectors (zero per-frame GC!)
  const _fwd = new THREE.Vector3(0, 0, 1);
  const _port = new THREE.Vector3(1, 0, 0);
  const _up = new THREE.Vector3(0, 1, 0);
  const _rotMat = new THREE.Matrix4();
  const _invMat = new THREE.Matrix4();
  const _wBow = new THREE.Vector3();
  const _wStern = new THREE.Vector3();
  const _wPort = new THREE.Vector3();
  const _wStbd = new THREE.Vector3();
  const _tmpCamPos = new THREE.Vector3();
  const _tmpCamLook = new THREE.Vector3();
  const _smoothedCamPos = new THREE.Vector3();
  const _smoothedCamLook = new THREE.Vector3();
  let _camInited = false;
  const _sBow = { y: 0, dx: 0, dz: 0, nx: 0, ny: 1, nz: 0, foam: 0 };
  const _sStern = { y: 0, dx: 0, dz: 0, nx: 0, ny: 1, nz: 0, foam: 0 };
  const _sPort = { y: 0, dx: 0, dz: 0, nx: 0, ny: 1, nz: 0, foam: 0 };
  const _sStbd = { y: 0, dx: 0, dz: 0, nx: 0, ny: 1, nz: 0, foam: 0 };

  function setStormMode(on) {
    const v = typeof on === 'number' ? Math.max(0, Math.min(1, on)) : (on ? 1.0 : 0.0);
    state.stormTarget = v;
    if (v > 0.5) {
      state.lightsOn = true;
      state.searchlightOn = true;
      state._lightningCooldown = 1.6;
      state._rogueCooldown = 11.0;
    } else {
      state.rogue.active = 0.0;
      state.rogueAlert = false;
      if (!state.lightsManual) {
        state.lightsOn = false;
        state.searchlightOn = false;
      }
    }
  }

  function triggerLightning(strength = 1.0) {
    state.lightning = Math.max(state.lightning, strength);
    state._lightningFlicker = 0.22;
    state.thunderPending = true;
    state.thunderStrength = strength;
  }

  function triggerRogueWave() {
    // Spawn a dramatic 6.8m rogue wall 58m ahead of the vessel rolling directly toward the bow!
    const hx = Math.sin(state.heading);
    const hz = Math.cos(state.heading);
    // Direction of wave travel: approaching the vessel at a ~18 degree dramatic starboard-bow angle
    const ang = state.heading + Math.PI + 0.26;
    const dx = Math.sin(ang);
    const dz = Math.cos(ang);
    state.rogue.ox = state.x - dx * 62.0;
    state.rogue.oz = state.z - dz * 62.0;
    state.rogue.dx = dx;
    state.rogue.dz = dz;
    state.rogue.dist = 0.0;
    state.rogue.amp = 6.2;
    state.rogue.width = 14.5;
    state.rogue.active = 0.01;
    state.rogue.age = 0.0;
    state.rogue.maxAge = 16.5;
    state.rogueAlert = true;
  }

  function toggleLights() {
    state.lightsManual = true;
    state.lightsOn = !state.lightsOn;
    state.searchlightOn = state.lightsOn;
    return state.lightsOn;
  }

  function setPiloting(on) {
    state.piloting = !!on;
    if (state.piloting) {
      _camInited = false;
      state.camOrbitYaw = 0.0;
      state.camOrbitPitch = 0.0;
      if (state.stormTarget > 0.5 && state.throttle < 0.35) {
        state.throttle = 0.58; // Cruise forward boldly into storm waves!
      }
    } else {
      // Gently drop throttle to anchor when jumping off for a dive!
      state.throttle = 0.0;
      state.rudder = 0.0;
    }
  }

  function setCameraMode(mode) {
    state.camMode = ((mode % 3) + 3) % 3;
    state.camOrbitYaw = 0.0;
    state.camOrbitPitch = 0.0;
    _camInited = false;
    return state.camMode;
  }

  function getSternDivePose() {
    // Safe dive-entry position 4.2m behind the transom ladder, facing outward & slightly down into the blue
    const hx = Math.sin(state.heading);
    const hz = Math.cos(state.heading);
    const px = state.x - hx * 7.8;
    const pz = state.z - hz * 7.8;
    const py = sharedUniforms.uWaveHeight.value - 1.4;
    return { pos: [px, py, pz], yaw: Math.atan2(-hx, -hz) + Math.PI, pitch: -0.22 };
  }

  function getLadderDistance(camPos) {
    const hx = Math.sin(state.heading);
    const hz = Math.cos(state.heading);
    const lx = state.x - hx * 5.7;
    const lz = state.z - hz * 5.7;
    return Math.hypot(camPos.x - lx, camPos.y - (state.y + 0.5), camPos.z - lz);
  }

  function update(dt, elapsed, controls = null, waterHeightfield = null) {
    const safeDt = Math.min(dt, 0.05);
    const waveH = sharedUniforms.uWaveHeight.value;

    // 1. Smooth Storm Weather Transition (Calm 0 <-> Storm Passage 1)
    const stormRate = state.stormTarget > state.stormLevel ? 0.44 : 0.52;
    state.stormLevel += Math.sign(state.stormTarget - state.stormLevel) * Math.min(Math.abs(state.stormTarget - state.stormLevel), safeDt * stormRate);
    sharedUniforms.uStorm.value = state.stormLevel;

    // 2. Lightning Storm Director (organic multi-flicker strikes during Storm Mode)
    if (state.stormLevel > 0.35) {
      state._lightningCooldown -= safeDt;
      if (state._lightningCooldown <= 0) {
        triggerLightning(0.75 + Math.random() * 0.35);
        state._lightningCooldown = 6.5 + Math.random() * 10.5;
      }
    }
    if (state._lightningFlicker > 0) {
      state._lightningFlicker -= safeDt;
      if (state._lightningFlicker < 0.08 && state._lightningFlicker > 0.03) {
        state.lightning = Math.max(state.lightning, 0.65);
      }
    }
    state.lightning = Math.max(0, state.lightning - safeDt * 3.8);
    sharedUniforms.uLightning.value = state.lightning * state.stormLevel;

    // 3. Rogue Wave Propagator (auto-spawns during storm or manually triggered!)
    if (state.rogue.active > 0.001) {
      state.rogue.age += safeDt;
      state.rogue.dist += safeDt * 11.2;
      const fadeIn = Math.min(1.0, state.rogue.age / 2.2);
      const fadeOut = Math.max(0.0, 1.0 - Math.max(0, state.rogue.age - (state.rogue.maxAge - 3.5)) / 3.5);
      state.rogue.active = fadeIn * fadeOut;
      if (state.rogue.age >= state.rogue.maxAge) {
        state.rogue.active = 0.0;
        state.rogueAlert = false;
      } else {
        // Compute distance of rogue crest from boat for HUD alert
        const projBoat = (state.x - state.rogue.ox) * state.rogue.dx + (state.z - state.rogue.oz) * state.rogue.dz - state.rogue.dist;
        state.rogueAlert = projBoat > -12.0 && projBoat < 48.0;
      }
    } else if (state.stormLevel > 0.75 && state.piloting) {
      state._rogueCooldown -= safeDt;
      if (state._rogueCooldown <= 0) {
        triggerRogueWave();
        state._rogueCooldown = 26.0 + Math.random() * 14.0;
      }
    }
    sharedUniforms.uRogueWave.value.set(state.rogue.ox, state.rogue.oz, state.rogue.dx, state.rogue.dz);
    sharedUniforms.uRogueParam.value.set(state.rogue.dist, state.rogue.amp, state.rogue.width, state.rogue.active);

    // 4. Helm Steering & Throttle Physics
    if (state.piloting && controls) {
      if (controls.fwd) state.throttle = Math.min(1.0, state.throttle + safeDt * 0.72);
      else if (controls.back) state.throttle = Math.max(-0.42, state.throttle - safeDt * 0.85);
      else if (Math.abs(state.throttle) < 0.08) state.throttle *= Math.exp(-safeDt * 4.0);

      const steerTarget = (controls.left ? 1.0 : 0.0) - (controls.right ? 1.0 : 0.0);
      state.rudder += (steerTarget - state.rudder) * (1.0 - Math.exp(-safeDt * 5.2));
    } else {
      state.throttle *= Math.exp(-safeDt * 1.4);
      state.rudder *= Math.exp(-safeDt * 3.5);
    }

    // Target speed in m/s (max ~11.5 m/s = ~22 knots in calm, ~9.2 m/s punching into heavy storm swells)
    const maxSpd = 11.2 - state.stormLevel * 2.0;
    const targetSpeed = state.throttle * maxSpd;
    state.speed += (targetSpeed - state.speed) * (1.0 - Math.exp(-safeDt * 1.6));

    // Yaw rate scales cleanly with rudder + steerageway (allows gentle bow-thruster turn even at low speed)
    const turnAuthority = 0.28 + 0.72 * Math.min(1.0, Math.abs(state.speed) / 4.2);
    const turnSign = state.speed < -0.5 ? -1.0 : 1.0;
    state.heading += state.rudder * turnAuthority * turnSign * safeDt * 0.82;

    const hx = Math.sin(state.heading);
    const hz = Math.cos(state.heading);
    state.x += hx * state.speed * safeDt;
    state.z += hz * state.speed * safeDt;

    // Gentle navigable ocean boundary & northern island coastline clearance guard (never runs aground!)
    if (state.z < -88.0) {
      state.z = -88.0;
      if (hz < 0) state.speed *= 0.86;
    }
    if (state.z > 132.0) state.z = 132.0;
    if (state.x < -128.0) state.x = -128.0;
    if (state.x > 128.0) state.x = 128.0;

    // 5. 4-Point Synchronized Hydrodynamic Buoyancy (Bow, Stern, Port, Starboard!)
    const px = hz;  // Port (+X in local vessel space)
    const pz = -hx;
    const bowHalfL = 4.9;
    const beamHalf = 1.82;

    sampleStormWave(state.x + hx * bowHalfL, state.z + hz * bowHalfL, elapsed, state.stormLevel, state.rogue, waveH, _sBow);
    sampleStormWave(state.x - hx * bowHalfL, state.z - hz * bowHalfL, elapsed, state.stormLevel, state.rogue, waveH, _sStern);
    sampleStormWave(state.x + px * beamHalf, state.z + pz * beamHalf, elapsed, state.stormLevel, state.rogue, waveH, _sPort);
    sampleStormWave(state.x - px * beamHalf, state.z - pz * beamHalf, elapsed, state.stormLevel, state.rogue, waveH, _sStbd);

    // Buoyant target heave, pitch & roll
    const targetY = (_sBow.y * 0.26 + _sStern.y * 0.24 + _sPort.y * 0.25 + _sStbd.y * 0.25) - 0.08 + state.stormLevel * 0.14;
    // Note: positive pitch lifts the bow (+Z) upward; speed-trim gently raises the bow on plane!
    const wavePitch = Math.atan2(_sBow.y - _sStern.y, bowHalfL * 2.0) * (1.08 + state.stormLevel * 0.14);
    const speedTrim = Math.max(0, state.speed) * 0.0085;
    const targetPitch = Math.max(-0.52, Math.min(0.56, wavePitch + speedTrim));

    // Roll angle: wave slope + natural rudder turning heel + dramatic storm rocking!
    const waveRoll = Math.atan2(_sStbd.y - _sPort.y, beamHalf * 2.0) * (1.12 + state.stormLevel * 0.18);
    const turnHeel = -state.rudder * Math.min(1.0, Math.abs(state.speed) / 7.0) * 0.14;
    const stormRock = Math.sin(elapsed * 1.65) * 0.055 * state.stormLevel;
    const targetRoll = Math.max(-0.54, Math.min(0.54, waveRoll + turnHeel + stormRock));

    const heaveLerp = 1.0 - Math.exp(-safeDt * 5.8);
    const angLerp = 1.0 - Math.exp(-safeDt * 4.4);
    state.y += (targetY - state.y) * heaveLerp;
    state.pitch += (targetPitch - state.pitch) * angLerp;
    state.roll += (targetRoll - state.roll) * angLerp;

    // Build vessel world orthonormal basis: (+X = Port, +Y = Up, +Z = Bow Forward)
    const cp = Math.cos(state.pitch);
    const sp = Math.sin(state.pitch);
    _fwd.set(hx * cp, sp, hz * cp).normalize();
    _port.set(px, 0, pz);
    _up.crossVectors(_fwd, _port).normalize();
    _port.crossVectors(_up, _fwd).normalize();

    if (Math.abs(state.roll) > 1e-4) {
      const cr = Math.cos(state.roll);
      const sr = Math.sin(state.roll);
      const pX = _port.x, pY = _port.y, pZ = _port.z;
      const uX = _up.x, uY = _up.y, uZ = _up.z;
      _port.set(pX * cr + uX * sr, pY * cr + uY * sr, pZ * cr + uZ * sr);
      _up.set(uX * cr - pX * sr, uY * cr - pY * sr, uZ * cr - pZ * sr);
    }

    _rotMat.makeBasis(_port, _up, _fwd);
    vesselGroup.position.set(state.x, state.y, state.z);
    vesselGroup.quaternion.setFromRotationMatrix(_rotMat);
    vesselGroup.updateMatrixWorld(true);
    vesselGlowGroup.position.copy(vesselGroup.position);
    vesselGlowGroup.quaternion.copy(vesselGroup.quaternion);
    vesselGlowGroup.updateMatrixWorld(true);
    _invMat.copy(vesselGroup.matrixWorld).invert();

    // Update inverse matrix on all vessel shaders so local boat lights track 100% locked to the pitching hull!
    for (let i = 0; i < materials.length; i++) {
      materials[i].uniforms.uVesselInvMat.value.copy(_invMat);
    }

    // 6. Animate Mechanical Vessel Details (Spinning Radar, Propeller, Rudder, Helm Wheel, Wipers, Whip Antennas, Anchor Chain)
    radarPivot.rotation.y = (radarPivot.rotation.y + safeDt * 2.15) % (Math.PI * 2);
    propPivot.rotation.z = (propPivot.rotation.z + safeDt * (1.2 + Math.abs(state.speed) * 4.5)) % (Math.PI * 2);
    rudderPivot.rotation.y = -state.rudder * 0.58;
    helmWheelPivot.rotation.z = state.rudder * 2.4;
    const wiperAmp = state.stormLevel > 0.12 ? Math.sin(elapsed * 5.2) * 0.58 : -0.45;
    for (let i = 0; i < wipers.length; i++) {
      wipers[i].rotation.z = wiperAmp;
    }
    const antFlex = (state.stormLevel * 0.22 + Math.abs(state.roll) * 0.35);
    antennas[0].rotation.z = Math.sin(elapsed * 6.4) * antFlex + 0.08 * state.stormLevel;
    antennas[1].rotation.z = Math.cos(elapsed * 5.9 + 0.8) * antFlex + 0.08 * state.stormLevel;
    anchorChainMesh.visible = Math.abs(state.speed) < 0.65;

    // 7. Update Shared Ocean Uniforms (Real-time Boat Reflections & Kelvin Wake!)
    const lightTarget = (state.lightsOn || state.stormLevel > 0.18) ? Math.max(state.lightsOn ? 1.0 : 0.0, state.stormLevel * 1.12) : 0.24;
    const prevLight = sharedUniforms.uBoatLight.value.x;
    const smoothLight = prevLight + (lightTarget - prevLight) * (1.0 - Math.exp(-safeDt * 4.0));
    const searchTarget = (state.searchlightOn || state.stormLevel > 0.35) ? Math.max(state.searchlightOn ? 1.0 : 0.0, state.stormLevel) : 0.0;
    const smoothSearch = sharedUniforms.uBoatLight.value.y + (searchTarget - sharedUniforms.uBoatLight.value.y) * (1.0 - Math.exp(-safeDt * 4.0));

    sharedUniforms.uBoatPos.value.set(state.x, state.y, state.z);
    sharedUniforms.uBoatFwd.value.copy(_fwd);
    sharedUniforms.uBoatRight.value.copy(_port); // local +X basis
    sharedUniforms.uBoatUp.value.copy(_up);
    sharedUniforms.uBoatLight.value.set(smoothLight, smoothSearch, state.throttle, Math.abs(state.speed));

    // 8. Inject Physical Bow & Stern Wake Impulses into Interactive 2D Water Heightfield!
    if (waterHeightfield && (Math.abs(state.speed) > 0.35 || state.stormLevel > 0.1)) {
      state._wakeAccum += safeDt;
      if (state._wakeAccum > 0.045) {
        state._wakeAccum = 0;
        const wakeStr = Math.min(0.24, Math.abs(state.speed) * 0.022 + state.stormLevel * 0.06);
        waterHeightfield.addWorldDrop(state.x + hx * 4.8, state.z + hz * 4.8, 0.036, wakeStr);
        waterHeightfield.addWorldDrop(state.x - hx * 5.2, state.z - hz * 5.2, 0.042, -wakeStr * 0.9);
      }
    }

    // 9. Explosive Bow Wave Spray Curtain & Hull Wake Mist!
    const bowWorldY = state.y + _fwd.y * 5.0;
    const bowSubmerge = _sBow.y - (bowWorldY - 0.45);
    const bowRiseRate = state._bowInit ? (_sBow.y - state._prevBowWaveY) / Math.max(safeDt, 0.01) : 0;
    state._prevBowWaveY = _sBow.y;
    state._bowInit = true;

    const slamForce = Math.max(0, bowSubmerge * 1.4 + bowRiseRate * 0.25) * (0.35 + Math.abs(state.speed) * 0.14 + state.stormLevel * 1.35);
    state.lastBowSlam = Math.max(0, slamForce);

    // Emit dramatic starboard/bow spray curtain (signature Storm Passage visual!) + subtle calm bow spray
    const sprayRate = state.stormLevel > 0.08
      ? (26.0 * state.stormLevel + Math.abs(state.speed) * 3.5 + slamForce * 52.0)
      : Math.max(0, Math.abs(state.speed) - 2.5) * 1.4;
    state._sprayAccum += safeDt * sprayRate;
    const toSpawn = Math.min(20, Math.floor(state._sprayAccum));
    state._sprayAccum -= toSpawn;

    for (let k = 0; k < toSpawn; k++) {
      const r1 = bowSpray.nextRand();
      const r2 = bowSpray.nextRand();
      const r3 = bowSpray.nextRand();

      // 78% dramatic rising starboard-bow wave-curtain plume (tightly hugging the starboard side of the bow like Storm Passage!)
      if (r1 < 0.78) {
        const sideSign = r2 < 0.84 ? -1.0 : 1.0; // -1 = Starboard (right side in hero 3/4 view!)
        const localZ = 0.2 + r3 * 4.8;
        const localX = sideSign * (1.55 + (1.0 - r3) * 0.45);
        const localY = 0.45 + r2 * 0.75;
        _wBow.set(
          state.x + _port.x * localX + _up.x * localY + _fwd.x * localZ,
          state.y + _port.y * localX + _up.y * localY + _fwd.y * localZ,
          state.z + _port.z * localX + _up.z * localY + _fwd.z * localZ
        );
        const burst = 0.95 + Math.min(2.1, slamForce * 0.65) + state.stormLevel * 1.05;
        const outSpd = (2.1 + r2 * 3.6) * burst;
        const upSpd = (3.8 + r3 * 5.2) * burst;
        const aftSpd = -1.6 - state.speed * 0.28;
        bowSpray.spawn(
          _wBow.x, _wBow.y, _wBow.z,
          _port.x * sideSign * outSpd + _fwd.x * aftSpd + (r1 - 0.39) * 1.8,
          upSpd,
          _port.z * sideSign * outSpd + _fwd.z * aftSpd + (r2 - 0.5) * 1.8,
          (0.85 + r3 * 1.25) * (0.45 + 0.68 * state.stormLevel),
          1.35 + r2 * 1.05,
          0.70 + r3 * 0.85,
          0
        );
      } else {
        // Stern churning prop mist & airborne storm spindrift
        const localZ = -5.6 + r2 * 2.2;
        const localX = (r3 - 0.5) * 3.2;
        _wStern.set(
          state.x + _port.x * localX + _up.x * 0.45 + _fwd.x * localZ,
          state.y + _port.y * localX + _up.y * 0.45 + _fwd.y * localZ,
          state.z + _port.z * localX + _up.z * 0.45 + _fwd.z * localZ
        );
        bowSpray.spawn(
          _wStern.x, _wStern.y, _wStern.z,
          -_fwd.x * (1.8 + Math.abs(state.speed) * 0.3) + (r1 - 0.5) * 2.6,
          1.4 + r2 * 2.0,
          -_fwd.z * (1.8 + Math.abs(state.speed) * 0.3) + (r3 - 0.5) * 2.6,
          0.95 + r2 * 1.15,
          1.65,
          0.95 + r3 * 0.75,
          1
        );
      }
    }
    bowSpray.update(safeDt, state.stormLevel);
  }

  /**
   * Computes smooth cinema helm camera position & orientation when piloting the vessel.
   */
  function updateHelmCamera(camera, dt) {
    const safeDt = Math.min(dt, 0.05);
    const hx = Math.sin(state.heading);
    const hz = Math.cos(state.heading);
    const px = hz;  // horizontal port (+X)
    const pz = -hx;

    if (state.camMode === 1) {
      // Mode 1: Wheelhouse Bridge 1st-Person (clean forward helm view over glowing radar & sweeping wipers!)
      const bx = 0.0, by = 2.24, bz = 1.44;
      _tmpCamPos.set(
        state.x + _port.x * bx + _up.x * by + _fwd.x * bz,
        state.y + _port.y * bx + _up.y * by + _fwd.y * bz,
        state.z + _port.z * bx + _up.z * by + _fwd.z * bz
      );
      const lookYaw = state.heading + state.camOrbitYaw;
      const lookPitch = Math.max(-0.50, Math.min(0.42, state.pitch * 0.55 + state.camOrbitPitch - 0.08));
      const cP = Math.cos(lookPitch);
      _tmpCamLook.set(
        _tmpCamPos.x + Math.sin(lookYaw) * cP * 20.0,
        _tmpCamPos.y + Math.sin(lookPitch) * 20.0,
        _tmpCamPos.z + Math.cos(lookYaw) * cP * 20.0
      );
      camera.position.copy(_tmpCamPos);
      camera.lookAt(_tmpCamLook);
      return;
    }

    // Mode 0 (Heroic Storm Passage Port-Aft 3/4 Oblique Framing: lower-left stern -> upper-right bow & starboard spray!)
    const isWide = state.camMode === 2;
    const baseAz = (isWide ? 0.56 : 0.48) + state.camOrbitYaw;
    const dist = (isWide ? 19.2 : 11.8) * state.camDistScale;
    const elev = Math.max(0.06, Math.min(1.05, (isWide ? 0.30 : 0.14) + state.camOrbitPitch));

    // +baseAz places camera cleanly on the PORT-AFT quarter so bow angles dynamically UP-RIGHT like storm_passage_01.png!
    const worldAz = state.heading + Math.PI + baseAz;
    const hDist = Math.cos(elev) * dist;
    const vDist = Math.sin(elev) * dist;

    // Gentle wave-damped low heroic sea-level vantage so towering storm swells & mast silhouette against dark clouds!
    const dampedY = state.y * 0.62 + sharedUniforms.uWaveHeight.value * 0.38;
    _tmpCamPos.set(
      state.x + Math.sin(worldAz) * hDist,
      Math.max(dampedY + 1.85, dampedY + 1.45 + vDist),
      state.z + Math.cos(worldAz) * hDist
    );

    // Frame the crimson wheelhouse, golden stern deck, towering mast & starboard spray wall with classic cinema balance
    _tmpCamLook.set(
      state.x + hx * 0.95 - px * 0.55,
      dampedY + (isWide ? 2.4 : 2.65),
      state.z + hz * 0.95 - pz * 0.55
    );

    if (!_camInited) {
      _smoothedCamPos.copy(_tmpCamPos);
      _smoothedCamLook.copy(_tmpCamLook);
      _camInited = true;
    } else {
      const camAlpha = 1.0 - Math.exp(-safeDt * 6.5);
      _smoothedCamPos.lerp(_tmpCamPos, camAlpha);
      _smoothedCamLook.lerp(_tmpCamLook, camAlpha);
    }

    camera.position.copy(_smoothedCamPos);
    camera.lookAt(_smoothedCamLook);
  }

  return {
    vesselGroup,
    effectsGroup,
    state,
    getPickTargets: () => pickTargets,
    setStormMode,
    setPiloting,
    setCameraMode,
    toggleLights,
    triggerRogueWave,
    triggerLightning,
    getSternDivePose,
    getLadderDistance,
    update,
    updateHelmCamera,
    adjustOrbit: (dyaw, dpitch, dzoom = 0) => {
      state.camOrbitYaw += dyaw;
      state.camOrbitPitch = Math.max(-0.35, Math.min(0.65, state.camOrbitPitch + dpitch));
      state.camDistScale = Math.max(0.65, Math.min(1.85, state.camDistScale + dzoom));
    },
  };
}
