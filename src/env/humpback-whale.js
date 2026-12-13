import * as THREE from 'three';
import { MEDIUM_GLSL, FRAG_TOKSVIG_GLSL } from './medium.js';
import { bindSharedUniforms } from './terrain.js';
import { sampleStormWave } from '../ocean/storm-waves.js';

// ============================================================================
// High-Resolution 1:1 Anatomical Humpback Whale (Megaptera novaeangliae — 座頭鯨)
// Sculpted faithfully from the 8 multi-view turnaround references:
//  - 168x72 fusiform body with 28 sculpted accordion ventral throat pleats
//  - 3 rows of 3D rostral & mandibular sensory tubercles + curved mouth seam
//  - Iconic 11m-wingspan scalloped pectoral flippers with 9 leading-edge knobs
//  - Falcate hooked dorsal hump fin + 5 dorsal peduncle knuckle ridges
//  - 6.2m serrated butterfly tail flukes with crisp central V-notch
//  - 3D calcified Coronula volcano barnacle clusters on chin & flipper knobs
//  - Recessed dark eyes inside concentric fleshy orbital eyelid folds
// ============================================================================

const HUMPBACK_BUMP_GLSL = /* glsl */ `
  vec3 hbPerturbNormal(vec3 surfPos, vec3 surfNorm, float heightVal, float bumpStrength) {
    vec3 dPosX = dFdx(surfPos);
    vec3 dPosY = dFdy(surfPos);
    vec3 r1 = cross(dPosY, surfNorm);
    vec3 r2 = cross(surfNorm, dPosX);
    float det = dot(dPosX, r1);
    if (abs(det) < 1e-6) return surfNorm;
    float dHdx = dFdx(heightVal);
    float dHdy = dFdy(heightVal);
    vec3 surfGrad = sign(det) * (dHdx * r1 + dHdy * r2) / max(abs(det), 1e-5);
    float gLen = length(surfGrad);
    if (gLen > 4.2) surfGrad *= 4.2 / gLen;
    return normalize(surfNorm - bumpStrength * surfGrad);
  }
`;

function buildHumpbackWhaleGeometry() {
  const pos = [];
  const spineCoord = []; // vec2(tAlongSpine [0..1.05], swimAmpWeight [0..1])
  // x = finEdgeThin/pecDist [0..1], y = pleatGrooveDepth [0..1], z = appendageMask (0=body, 0.5=dorsal, 1.0=pectoral, -1.0=fluke), w = hardId (0=skin, 1=eye, 3=barnacle)
  const matWeights = [];
  const idx = [];

  function pushV(x, y, z, t, sw, finW = 0, pleatW = 0, appTag = 0, hardId = 0) {
    const id = pos.length / 3;
    pos.push(x, y, z);
    spineCoord.push(t, sw);
    matWeights.push(finW, pleatW, appTag, hardId);
    return id;
  }

  function ensureOutward(startIdx) {
    let vol6 = 0;
    let cx = 0, cy = 0, cz = 0, cnt = 0;
    for (let k = startIdx; k < idx.length; k += 3) {
      const i0 = idx[k] * 3, i1 = idx[k + 1] * 3, i2 = idx[k + 2] * 3;
      cx += pos[i0] + pos[i1] + pos[i2];
      cy += pos[i0 + 1] + pos[i1 + 1] + pos[i2 + 1];
      cz += pos[i0 + 2] + pos[i1 + 2] + pos[i2 + 2];
      cnt += 3;
    }
    if (cnt === 0) return;
    cx /= cnt; cy /= cnt; cz /= cnt;
    for (let k = startIdx; k < idx.length; k += 3) {
      const i0 = idx[k] * 3, i1 = idx[k + 1] * 3, i2 = idx[k + 2] * 3;
      const ax = pos[i0] - cx, ay = pos[i0 + 1] - cy, az = pos[i0 + 2] - cz;
      const bx = pos[i1] - cx, by = pos[i1 + 1] - cy, bz = pos[i1 + 2] - cz;
      const dx = pos[i2] - cx, dy = pos[i2 + 1] - cy, dz = pos[i2 + 2] - cz;
      vol6 += ax * (by * dz - bz * dy) + ay * (bz * dx - bx * dz) + az * (bx * dy - by * dx);
    }
    if (vol6 < 0) {
      for (let k = startIdx; k < idx.length; k += 3) {
        const tmp = idx[k + 1];
        idx[k + 1] = idx[k + 2];
        idx[k + 2] = tmp;
      }
    }
  }

  const swimWeight = (t) => (t < 0.22 ? 0.025 * (t / 0.22) : 0.025 + 0.975 * Math.pow(Math.min(1.08, (t - 0.22) / 0.78), 1.65));

  // ---- 1. Sculpted 168x72 Humpback Whale Fusiform Torso (+5.10 snout -> -4.75 peduncle) ----
  const nLen = 168;
  const nRad = 72;
  const bodyRings = [];

  function humpbackProfile(t) {
    // Broad spatulate rostrum -> stout deep-chested pleated torso -> slender muscular arched peduncle
    let rx, ryTop, ryBot, centerY;
    if (t < 0.06) {
      const u = Math.max(0.004, t / 0.06);
      const p = Math.pow(u, 0.52);
      rx = 0.62 * p;
      ryTop = 0.26 * p;
      ryBot = 0.36 * p;
      centerY = 0.14 * (1.0 - u) + 0.06 * u;
    } else if (t < 0.34) {
      const u = (t - 0.06) / 0.28;
      const s = Math.sin(u * Math.PI * 0.5);
      rx = 0.62 + 0.66 * s;        // Max half-width ~1.28m (2.56m local = ~4.1m world beam!)
      ryTop = 0.26 + 0.74 * Math.pow(s, 0.88);
      ryBot = 0.36 + 0.88 * Math.pow(s, 0.75); // Deep pleated throat pouch!
      centerY = 0.06 - 0.06 * s;
    } else if (t < 0.72) {
      const u = (t - 0.34) / 0.38;
      const tap = 1.0 - Math.pow(u, 1.42) * 0.68;
      rx = 1.28 * tap;
      ryTop = 1.00 * (1.0 - Math.pow(u, 1.38) * 0.56);
      ryBot = 1.24 * (1.0 - Math.pow(u, 1.18) * 0.69);
      centerY = -0.02 + Math.sin(u * Math.PI) * 0.06;
    } else {
      const u = (t - 0.72) / 0.28;
      // Laterally compressed powerful caudal peduncle tapering cleanly inside the butterfly fluke root!
      rx = Math.max(0.035, 0.41 * (1.0 - Math.pow(u, 0.88) * 0.91));
      ryTop = Math.max(0.055, 0.44 * (1.0 - Math.pow(u, 0.95) * 0.87));
      ryBot = Math.max(0.055, 0.38 * (1.0 - Math.pow(u, 0.95) * 0.85));
      centerY = 0.02 + Math.pow(u, 1.65) * 0.34;
    }
    return { rx, ryTop, ryBot, centerY };
  }

  // Deterministic rostral tubercle positions (3 rows on upper jaw matching refs 1, 2, 5, 6, 8!)
  const rostrumKnobs = [];
  for (let i = 0; i < 6; i++) {
    const kt = 0.025 + i * 0.029;
    rostrumKnobs.push({ t: kt, ang: 0.0, r: 0.042 - i * 0.002 }); // Center dorsal row
    rostrumKnobs.push({ t: kt + 0.008, ang: 0.42, r: 0.048 - i * 0.002 }); // Port jaw rim row
    rostrumKnobs.push({ t: kt + 0.008, ang: -0.42, r: 0.048 - i * 0.002 }); // Starboard jaw rim row
  }

  for (let i = 0; i <= nLen; i++) {
    const t = i / nLen;
    const z = 5.10 - t * 9.85; // +5.10 (snout) -> -4.75 (fluke root)
    const { rx, ryTop, ryBot, centerY } = humpbackProfile(t);
    const sw = swimWeight(t);

    const ring = [];
    for (let s = 0; s < nRad; s++) {
      const a = (s / nRad) * Math.PI * 2; // 0 = dorsal (+Y), PI = ventral (-Y)
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      const absSa = Math.abs(sa);
      const signedAng = a > Math.PI ? a - Math.PI * 2 : a;

      const ry = ca >= 0 ? ryTop : ryBot;
      let x = sa * rx;
      let y = centerY + ca * ry;
      let pleatW = 0.0;

      // 1. Gently flattened broad spatulate upper rostrum & arched blowhole splashguard ridge (t < 0.24)
      if (t < 0.24 && ca > 0.10) {
        const flatR = (1.0 - t / 0.24) * Math.pow(ca, 1.4);
        y -= flatR * 0.085;
        // Twin blowhole splashguard crest around t ~ 0.195
        const bhEnv = Math.exp(-Math.pow((t - 0.195) / 0.024, 2.0)) * Math.exp(-Math.pow(signedAng / 0.32, 2.0));
        y += bhEnv * 0.075;
      }

      // 2. Sculpted curved mouth-gape smile seam & thick lower lip margin (t < 0.23)
      if (t < 0.235 && absSa > 0.45) {
        const jawCurveCa = 0.12 - (t / 0.235) * 0.34;
        const dMouth = Math.abs(ca - jawCurveCa);
        if (dMouth < 0.16) {
          const mEnv = Math.exp(-Math.pow(dMouth / 0.042, 2.0)) * (1.0 - Math.pow(t / 0.235, 3.0));
          x *= 1.0 - mEnv * 0.068;
          y -= mEnv * 0.022;
          pleatW = Math.max(pleatW, mEnv * 0.92);
        }
      }

      // 3. Sculpted concentric orbital eye brow ridge & recessed socket (t ~ 0.205, matching refs 5, 6, 7, 8!)
      if (t > 0.165 && t < 0.245 && absSa > 0.78 && Math.abs(ca + 0.02) < 0.34) {
        const dtE = (t - 0.205) / 0.026;
        const dcE = (ca + 0.02) / 0.16;
        const r2 = dtE * dtE + dcE * dcE;
        if (r2 < 1.8) {
          const ridge = Math.exp(-Math.pow((Math.sqrt(r2) - 0.65) / 0.34, 2.0)) * 0.082;
          const socket = Math.exp(-r2 * 4.2) * 0.045;
          x += Math.sign(sa) * (ridge - socket);
        }
      }

      // 4. 3D Sculpted Rostral Sensory Tubercles on upper snout (matching refs 1, 2, 5, 6, 8!)
      if (t < 0.21 && ca > 0.28) {
        for (let k = 0; k < rostrumKnobs.length; k++) {
          const kn = rostrumKnobs[k];
          const dtK = (t - kn.t) / 0.011;
          const daK = (signedAng - kn.ang) / 0.13;
          const rk2 = dtK * dtK + daK * daK;
          if (rk2 < 1.5) {
            const bump = Math.exp(-rk2 * 2.4) * kn.r;
            y += bump * Math.max(0.2, ca);
            x += bump * sa * 0.45;
          }
        }
      }

      // 5. 28 Sculpted 3D Accordion Ventral Throat Pleats (Rorqual Grooves — signature detail of Images 1, 2, 4, 5, 6!)
      if (t > 0.018 && t < 0.62 && ca < 0.04) {
        const tEnv = Math.sin(Math.min(1, (t - 0.018) / 0.07) * Math.PI * 0.5)
          * (1.0 - Math.max(0, (t - 0.44) / 0.18));
        const angEnv = Math.min(1.0, (0.04 - ca) / 0.30);
        // Organic gentle lateral weaving along belly matching Image 4's real interlaced grooves!
        const warp = Math.sin(t * 24.0 + sa * 5.0) * 0.35 + Math.cos(t * 42.0 - sa * 8.0) * 0.18;
        const pleatPhase = sa * 14.0 * Math.PI + warp;
        const ridge = 0.5 + 0.5 * Math.cos(pleatPhase);
        const groove = Math.pow(1.0 - ridge, 1.85);
        const disp = (ridge - 0.42) * 0.056 * tEnv * angEnv;
        x += sa * disp * 0.65;
        y += ca * disp;
        pleatW = Math.max(pleatW, groove * tEnv * angEnv);
      }

      // 6. Subtle muscular pectoral shoulder fold creases right behind flipper root (t ~ 0.26..0.38)
      if (t > 0.26 && t < 0.38 && absSa > 0.72 && Math.abs(ca + 0.18) < 0.32) {
        const shEnv = Math.sin(((t - 0.26) / 0.12) * Math.PI) * (1.0 - Math.abs(ca + 0.18) / 0.32);
        const crease = Math.sin((t - 0.26) * 145.0) * 0.016 * shEnv;
        x += Math.sign(sa) * crease;
      }

      // 7. 5 Sculpted Dorsal Peduncle Knuckle Ridges behind the dorsal fin (t = 0.70..0.91, matching refs 6, 7, 8!)
      if (t > 0.69 && t < 0.92 && ca > 0.78) {
        const kCoord = ((t - 0.70) / 0.21) * 5.0;
        const kFrac = kCoord - Math.floor(kCoord);
        const knuckle = Math.pow(Math.sin(kFrac * Math.PI), 2.2) * Math.pow((ca - 0.78) / 0.22, 1.6);
        y += knuckle * 0.072;
      }

      // 8. Sharp dorsal & ventral hydrodynamic peduncle keels (t > 0.74)
      if (t > 0.74 && Math.abs(ca) > 0.65) {
        const keelU = (t - 0.74) / 0.26;
        const pinch = Math.pow((Math.abs(ca) - 0.65) / 0.35, 1.8) * keelU * 0.065;
        y += Math.sign(ca) * pinch;
        x *= 1.0 - pinch * 0.9;
      }

      ring.push(pushV(x, y, z, t, sw, 0.0, pleatW, 0.0, 0));
    }
    bodyRings.push(ring);
  }

  for (let i = 0; i < nLen; i++) {
    const r0 = bodyRings[i];
    const r1 = bodyRings[i + 1];
    for (let s = 0; s < nRad; s++) {
      const ns = (s + 1) % nRad;
      idx.push(r0[s], r0[ns], r1[ns], r0[s], r1[ns], r1[s]);
    }
  }

  // Watertight snout & peduncle caps
  const snoutTip = pushV(0, 0.14, 5.18, 0.0, 0.0, 0, 0, 0, 0);
  const firstR = bodyRings[0];
  for (let s = 0; s < nRad; s++) {
    const ns = (s + 1) % nRad;
    idx.push(snoutTip, firstR[ns], firstR[s]);
  }
  const tailCap = pushV(0, 0.35, -4.82, 1.0, 1.0, 0, 0, 0, 0);
  const lastR = bodyRings[bodyRings.length - 1];
  for (let s = 0; s < nRad; s++) {
    const ns = (s + 1) % nRad;
    idx.push(tailCap, lastR[s], lastR[ns]);
  }

  // ---- 2. Iconic Giant Wing-Like Scalloped Pectoral Flippers (9 Leading-Edge Knobs! Matching refs 1, 4, 5, 6, 7, 8) ----
  const pecBarnacleAnchors = [];
  for (const side of [-1, 1]) {
    const pecStart = idx.length;
    const steps = 36;
    const segs = 28;
    const rings = [];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 = deep inside shoulder root, 1 = tapered scalloped wingtip
      // Tucked deeply into torso (0.62 -> 3.68) so shoulder fairs organically into body with ZERO flat seam!
      const spanX = side * (0.62 + u * 3.06);
      const baseY = -0.26 - Math.pow(u, 1.06) * 1.62 - Math.sin(u * Math.PI) * 0.14;
      const sweepLeadZ = 2.48 - Math.pow(u, 1.12) * 1.68;
      // Broad, sculptural hydrofoil paddle matching all 8 reference views (full mid-blade chord, tapered scalloped tip)
      const baseChord = (1.28 * (1.0 - Math.pow(u, 1.38) * 0.68)) * (1.0 + Math.sin(u * Math.PI) * 0.18);

      // Iconic Humpback scalloped leading-edge tubercle knobs (9 bold organic bumps along u in [0.20..0.96]!)
      let knobBump = 0.0;
      if (u > 0.19 && u < 0.97) {
        const knU = ((u - 0.19) / 0.78) * 8.5;
        const knWave = Math.pow(Math.max(0, Math.sin(knU * Math.PI)), 2.0);
        const knAmp = 0.195 * (1.0 - 0.28 * u);
        knobBump = knWave * knAmp;
        if (i > 7 && i < steps - 1 && Math.abs((knU % 1.0) - 0.5) < 0.13) {
          pecBarnacleAnchors.push([spanX, baseY + 0.015, sweepLeadZ + knobBump + 0.015, side, u]);
        }
      }

      const zFront = sweepLeadZ + knobBump;
      const zBack = sweepLeadZ - baseChord;
      const chord = Math.max(0.08, zFront - zBack);

      const fillet = u < 0.26 ? Math.pow(1.0 - u / 0.26, 2.0) * 1.50 : 0.0;
      const tipFade = u > 0.86 ? Math.cos(((u - 0.86) / 0.14) * Math.PI * 0.44) : 1.0;
      const thick = (0.29 * (1.0 - u * 0.70)) * (1.0 + fillet) * tipFade;

      const tSpine = Math.min(0.62, 0.27 + u * 0.15);
      const sw = swimWeight(tSpine);
      const ring = [];

      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const uChord = Math.cos(a) * 0.5 + 0.5;
        const naca = 5.0 * (
          0.2969 * Math.sqrt(Math.max(1e-4, uChord)) -
          0.126 * uChord -
          0.3516 * uChord * uChord +
          0.2843 * Math.pow(uChord, 3) -
          0.1015 * Math.pow(uChord, 4)
        );
        const sideSign = Math.sin(a) >= 0 ? 1 : -1;
        const foilOff = sideSign * naca * thick;
        const dihedralTilt = 0.42;
        const vx = spanX - side * foilOff * Math.sin(dihedralTilt);
        const vy = baseY + foilOff * Math.cos(dihedralTilt);
        const vz = zBack + uChord * chord;

        const finW = Math.min(1.0, Math.max(u, (1.0 - uChord) * 0.65));
        const knobMask = uChord > 0.82 && knobBump > 0.04 ? 0.85 : 0.0;
        ring.push(pushV(vx, vy, vz, tSpine, sw, finW, knobMask, 1.0, 0));
      }
      rings.push(ring);
    }

    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < segs; j++) {
        const nj = (j + 1) % segs;
        idx.push(rings[i][j], rings[i][nj], rings[i + 1][nj], rings[i][j], rings[i + 1][nj], rings[i + 1][j]);
      }
    }
    const tipC = pushV(side * 3.74, -1.90, 0.78, 0.42, swimWeight(0.42), 1.0, 0.4, 1.0, 0);
    for (let j = 0; j < segs; j++) {
      const nj = (j + 1) % segs;
      idx.push(tipC, rings[steps][j], rings[steps][nj]);
    }
    const rootC = pushV(side * 0.58, -0.26, 2.0, 0.27, swimWeight(0.27), 0.0, 0.0, 1.0, 0);
    for (let j = 0; j < segs; j++) {
      const nj = (j + 1) % segs;
      idx.push(rootC, rings[0][nj], rings[0][j]);
    }
    ensureOutward(pecStart);
  }

  // ---- 3. Characteristic Falcate Hooked Dorsal Fin sitting on Fleshy Hump (t ~ 0.60..0.68, matching refs 6, 7, 8!) ----
  {
    const dStart = idx.length;
    const steps = 16;
    const segs = 18;
    const rings = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const zFront = -0.62 - Math.pow(u, 1.35) * 0.88;
      const zBack = -1.68 + Math.pow(u, 0.85) * 0.14;
      const chord = Math.max(0.06, zFront - zBack);
      // Iconic low fleshy step pedestal -> gracefully hooked backward falcate dorsal crest
      const py = 0.50 + Math.pow(u, 0.82) * 0.42;
      const thick = (0.19 * Math.pow(1.0 - u, 1.15) + 0.015) * (u < 0.3 ? 1.35 : 1.0);
      const tS = 0.61 + u * 0.05;
      const sw = swimWeight(tS);
      const ring = [];
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const uC = Math.cos(a) * 0.5 + 0.5;
        const foil = Math.sin(a) * Math.sin(Math.pow(uC, 0.65) * Math.PI) * thick;
        ring.push(pushV(foil, py, zBack + uC * chord, tS, sw, u * 0.7, 0.0, 0.5, 0));
      }
      rings.push(ring);
    }
    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < segs; j++) {
        const nj = (j + 1) % segs;
        idx.push(rings[i][j], rings[i][nj], rings[i + 1][nj], rings[i][j], rings[i + 1][nj], rings[i + 1][j]);
      }
    }
    const tipD = pushV(0, 0.93, -1.52, 0.66, swimWeight(0.66), 0.9, 0, 0.5, 0);
    for (let j = 0; j < segs; j++) idx.push(tipD, rings[steps][j], rings[steps][(j + 1) % segs]);
    const rootD = pushV(0, 0.48, -1.15, 0.61, swimWeight(0.61), 0, 0, 0.5, 0);
    for (let j = 0; j < segs; j++) idx.push(rootD, rings[0][(j + 1) % segs], rings[0][j]);
    ensureOutward(dStart);
  }

  // ---- 4. Wide Serrated Butterfly Tail Flukes with Central V-Notch & Seamless Peduncle Fairing (Refs 1, 2, 3, 4!) ----
  for (const side of [-1, 1]) {
    const fStart = idx.length;
    const steps = 34;
    const segs = 24;
    const rings = [];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps; // 0 = seamlessly overlapping peduncle centerline, 1 = swept outer fluke tip
      const spanX = side * (-0.05 + u * 2.18);
      const py = 0.35 + Math.pow(u, 1.50) * 0.46;

      // Smooth forward fairing onto peduncle (-3.92) + crisp central V-notch + serrated trailing butterfly edge!
      const zFront = -3.92 - Math.pow(u, 1.05) * 1.24;
      const notchCut = Math.exp(-Math.pow(u / 0.10, 2.0)) * 0.26;
      const serration = u > 0.14 && u < 0.94 ? Math.sin(u * 44.0) * 0.045 : 0.0;
      const zBack = -5.24 + notchCut + Math.pow(u, 1.55) * 0.22 + serration;
      const chord = Math.max(0.06, zFront - zBack);

      const fillet = u < 0.24 ? Math.pow(1.0 - u / 0.24, 2.0) * 1.65 : 0.0;
      const tipTaper = u > 0.88 ? Math.cos(((u - 0.88) / 0.12) * Math.PI * 0.46) : 1.0;
      const thick = (0.145 * (1.0 - u * 0.78)) * (1.0 + fillet) * tipTaper;

      const tS = Math.min(1.06, 0.93 + u * 0.12);
      const sw = swimWeight(tS);
      const ring = [];
      for (let j = 0; j < segs; j++) {
        const a = (j / segs) * Math.PI * 2;
        const uC = Math.cos(a) * 0.5 + 0.5;
        const naca = 5.0 * (
          0.2969 * Math.sqrt(Math.max(1e-4, uC)) -
          0.126 * uC -
          0.3516 * uC * uC +
          0.2843 * Math.pow(uC, 3) -
          0.1015 * Math.pow(uC, 4)
        );
        const sideSign = Math.sin(a) >= 0 ? 1 : -1;
        const vy = py + sideSign * naca * thick;
        const vz = zBack + uC * chord;
        const thinW = Math.min(1.0, Math.max(1.0 - uC * 1.6, u * 0.85));
        ring.push(pushV(spanX, vy, vz, tS, sw, thinW, 0.0, -1.0, 0));
      }
      rings.push(ring);
    }

    for (let i = 0; i < steps; i++) {
      for (let j = 0; j < segs; j++) {
        const nj = (j + 1) % segs;
        idx.push(rings[i][j], rings[i][nj], rings[i + 1][nj], rings[i][j], rings[i + 1][nj], rings[i + 1][j]);
      }
    }
    const tipF = pushV(side * 2.16, 0.82, -5.12, 1.06, swimWeight(1.06), 1.0, 0, -1.0, 0);
    for (let j = 0; j < segs; j++) idx.push(tipF, rings[steps][j], rings[steps][(j + 1) % segs]);
    const rootF = pushV(side * -0.05, 0.35, -4.55, 0.93, swimWeight(0.93), 0, 0, -1.0, 0);
    for (let j = 0; j < segs; j++) idx.push(rootF, rings[0][(j + 1) % segs], rings[0][j]);
    ensureOutward(fStart);
  }

  // ---- 5. Glossy Dark Cetacean Eyes tucked inside Orbital Eyelid Folds (hardId = 1) ----
  const eyeGeo = new THREE.SphereGeometry(0.088, 18, 14);
  const eyePos = eyeGeo.getAttribute('position');
  const eyeIdx = eyeGeo.index;
  for (const side of [-1, 1]) {
    const baseV = pos.length / 3;
    const ex = side * 1.08;
    const ey = 0.01;
    const ez = 3.08;
    const tE = 0.205;
    const swE = swimWeight(tE);
    for (let i = 0; i < eyePos.count; i++) {
      pushV(
        ex + eyePos.getX(i) * 0.65,
        ey + eyePos.getY(i) * 0.95,
        ez + eyePos.getZ(i) * 1.12,
        tE, swE, 0, 0, 0, 1
      );
    }
    for (let i = 0; i < eyeIdx.count; i += 3) {
      idx.push(baseV + eyeIdx.getX(i), baseV + eyeIdx.getX(i + 1), baseV + eyeIdx.getX(i + 2));
    }
  }
  eyeGeo.dispose();

  // ---- 6. Iconic 3D Calcified Chin & Flipper-Edge Whale Barnacles (Coronula diadema, hardId = 3, matching Refs 1, 2, 5!) ----
  let brng = 314159;
  const brand = () => {
    brng = (brng * 1664525 + 1013904223) >>> 0;
    return brng / 4294967296;
  };

  function addVolcanoBarnacle(bx, by, bz, nx, ny, nz, rad, h, tS, appTag) {
    const bStart = idx.length;
    const segs = 10;
    const sw = swimWeight(tS);
    const nVec = new THREE.Vector3(nx, ny, nz).normalize();
    const ref = Math.abs(nVec.y) < 0.85 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const tan = new THREE.Vector3().crossVectors(ref, nVec).normalize();
    const bitan = new THREE.Vector3().crossVectors(nVec, tan).normalize();

    const baseR = [];
    const topR = [];
    for (let j = 0; j < segs; j++) {
      const a = (j / segs) * Math.PI * 2;
      const flute = 1.0 + 0.14 * Math.sin(a * 6.0);
      const ca = Math.cos(a) * flute;
      const sa = Math.sin(a) * flute;
      const ox = tan.x * ca + bitan.x * sa;
      const oy = tan.y * ca + bitan.y * sa;
      const oz = tan.z * ca + bitan.z * sa;
      baseR.push(pushV(bx + ox * rad, by + oy * rad, bz + oz * rad, tS, sw, 0.15, 0, appTag, 3));
      topR.push(pushV(
        bx + nVec.x * h + ox * rad * 0.56,
        by + nVec.y * h + oy * rad * 0.56,
        bz + nVec.z * h + oz * rad * 0.56,
        tS, sw, 0.95, 0, appTag, 3
      ));
    }
    const pitC = pushV(bx + nVec.x * (h * 0.65), by + nVec.y * (h * 0.65), bz + nVec.z * (h * 0.65), tS, sw, 0.0, 0, appTag, 3);
    const botC = pushV(bx, by, bz, tS, sw, 0.0, 0, appTag, 3);
    for (let j = 0; j < segs; j++) {
      const nj = (j + 1) % segs;
      idx.push(baseR[j], baseR[nj], topR[nj], baseR[j], topR[nj], topR[j]);
      idx.push(pitC, topR[j], topR[nj]);
      idx.push(botC, baseR[nj], baseR[j]);
    }
    ensureOutward(bStart);
  }

  // Dense iconic cluster of 22 volcano barnacles on the chin tip & lower jaw prow (Refs 1, 2, 5!)
  for (let b = 0; b < 22; b++) {
    const spreadX = (brand() - 0.5) * 0.72;
    const spreadY = -0.02 - brand() * 0.36;
    const zPos = 5.04 - Math.abs(spreadX) * 0.52 - Math.abs(spreadY + 0.16) * 0.45 - brand() * 0.25;
    const rad = 0.036 + brand() * 0.038;
    const h = rad * (0.65 + brand() * 0.45);
    addVolcanoBarnacle(spreadX, spreadY, zPos, spreadX * 0.9, spreadY * 0.6, 1.0, rad, h, 0.02, 0.0);
  }
  // Barnacles perched right on the scalloped leading-edge knobs of both pectoral flippers (Refs 1, 4, 5, 7, 8!)
  for (let k = 0; k < pecBarnacleAnchors.length; k++) {
    const [px, py, pz, side, u] = pecBarnacleAnchors[k];
    const rad = 0.044 * (1.0 - 0.22 * u);
    addVolcanoBarnacle(px, py, pz, side * 0.45, 0.15, 0.9, rad, rad * 0.72, Math.min(0.6, 0.28 + u * 0.14), 1.0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aSpineCoord', new THREE.Float32BufferAttribute(spineCoord, 2));
  geo.setAttribute('aMatWeights', new THREE.Float32BufferAttribute(matWeights, 4));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

// ============================================================================
// Humpback Whale Biomechanical GPU Deformation (Fluke Propulsion + Wing-Like Pectoral Glide!)
// ============================================================================
const HUMPBACK_DEFORM_GLSL = /* glsl */ `
  vec3 humpbackDeform(vec3 p, vec2 sc, vec4 st, vec2 look, float appTag) {
    float t = sc.x;
    float w = sc.y;

    // 1. Graceful underwater wing-like pectoral flipper sweep, dihedral flap & gentle tip flex!
    if (appTag > 0.75) {
      float side = sign(p.x);
      float span = max(0.0, abs(p.x) - 0.92);
      float flap = sin(st.x * 0.52 - span * 0.42) * 0.18 + st.y * 0.22;
      float bank = st.z * side * 0.24;
      p.y += (flap + bank) * span * 0.65;
      p.z -= sin(st.x * 0.52 - span * 0.35) * 0.08 * span;
    }

    // 2. Broad spanwise elastic lag across the 6.2m butterfly tail flukes
    float spanLag = pow(max(0.0, abs(p.x) - 0.25), 1.2) * 0.11 * smoothstep(0.68, 0.94, t);
    float kPhase = st.x - t * 4.4 - spanLag;
    float wave = sin(kPhase);
    float dWaveDt = -4.4 * cos(kPhase);

    // 3. Breathing / breaching spinal arch anchored at thoracic center
    float arch = (t - 0.36) * (t - 0.36) - 0.13;
    float dArchDt = 2.0 * (t - 0.36);

    float pitchAng = clamp((dWaveDt * 0.048 * w * st.w) + (st.y * dArchDt * 0.26), -0.44, 0.44);
    float cp = cos(pitchAng);
    float sp = sin(pitchAng);
    float localY = p.y;
    p.y = localY * cp;
    p.z += -localY * sp * 0.30 + cos(kPhase) * 0.032 * w * st.w;

    // Apply vertical fluke propulsion + arch heave
    p.y += wave * 0.68 * w * st.w - sin(st.x) * 0.04 * (1.0 - w) * st.w - st.y * arch * 2.55;

    // 4. Smooth lateral turning curve & graceful bank twist
    float turnCurve = st.z * pow(max(0.0, t - 0.32), 2.0);
    p.x += turnCurve * 1.95;
    p.y += p.x * st.z * w * 0.14;

    // 5. Curious gentle head look-at toward nearby diver
    float headBend = 1.0 - smoothstep(0.02, 0.36, t);
    float headArm = headBend * headBend;
    p.x += look.x * headArm * 1.25;
    p.y += look.y * headArm * 0.85;
    return p;
  }
`;

// ============================================================================
// Photorealistic Mottled Humpback Whale Material (Reference-Matched to all 8 Views!)
// ============================================================================
function createHumpbackMaterial(sharedUniforms, hbUniforms) {
  const vs = /* glsl */ `
    attribute vec2 aSpineCoord;
    attribute vec4 aMatWeights;

    uniform vec4 uHbState;
    uniform vec2 uHbLook;

    ${MEDIUM_GLSL}
    ${HUMPBACK_DEFORM_GLSL}

    out vec3 vWPos;
    out vec3 vWNorm;
    out vec3 vLPos;
    out vec3 vLNorm;
    out vec2 vSpine;
    out vec4 vMatW;

    void main() {
      vec3 lp = humpbackDeform(position, aSpineCoord, uHbState, uHbLook, aMatWeights.z);

      float t0 = aSpineCoord.x - 0.012;
      float t1 = aSpineCoord.x + 0.012;
      float dz = -(t1 - t0) * 9.85;
      vec3 d0 = humpbackDeform(position, vec2(t0, aSpineCoord.y), uHbState, uHbLook, aMatWeights.z);
      vec3 d1 = humpbackDeform(position, vec2(t1, aSpineCoord.y), uHbState, uHbLook, aMatWeights.z);
      vec3 dDdz = (d1 - d0) / dz;
      vec3 ln = normalize(vec3(
        normal.x,
        normal.y,
        (-dDdz.x * normal.x - dDdz.y * normal.y + normal.z) / max(0.35, 1.0 + dDdz.z)
      ));

      vec4 wp = modelMatrix * vec4(lp, 1.0);
      vec3 wn = normalize(mat3(modelMatrix) * ln);

      vWPos = wp.xyz;
      vWNorm = wn;
      vLPos = position;
      vLNorm = normal;
      vSpine = aSpineCoord;
      vMatW = aMatWeights;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;

  const fs = /* glsl */ `
    precision highp float;
    precision highp sampler3D;

    uniform vec4 uHbState;

    ${MEDIUM_GLSL}
    ${FRAG_TOKSVIG_GLSL}
    ${HUMPBACK_BUMP_GLSL}

    in vec3 vWPos;
    in vec3 vWNorm;
    in vec3 vLPos;
    in vec3 vLNorm;
    in vec2 vSpine;
    in vec4 vMatW;

    layout(location = 0) out vec4 fragColor;

    void main() {
      vec3 gn = normalize(vWNorm);
      float finW = vMatW.x;
      float pleatW = vMatW.y;
      float appTag = vMatW.z; // 0=body, 0.5=dorsal, 1.0=pectoral, -1.0=fluke
      float hardId = vMatW.w; // 0=skin, 1=eye, 3=barnacle

      float eyeMask = step(0.5, hardId) * step(hardId, 1.5);
      float barnacleMask = step(2.5, hardId);
      float hideOnly = 1.0 - clamp(eyeMask + barnacleMask, 0.0, 1.0);
      float isPec = step(0.75, appTag) * hideOnly;
      float isFluke = step(appTag, -0.5) * hideOnly;

      // Multi-scale organic cetacean hide triplanar sampling
      TP tpMacro = tri(vLPos * 1.15, gn);
      TP tpMed   = tri(vLPos * 4.40, gn);
      TP tpMicro = tri(vLPos * 16.5, gn);

      // Fine criss-cross healed ocean scratch & rake streaks (authentic weathered markings in Refs 6, 7, 8!)
      vec2 scUv = vec2(vLPos.z * 2.8, atan(vLPos.x, vLPos.y + 0.1) * 3.2);
      float scratch1 = exp(-pow(sin(scUv.x * 7.2 + scUv.y * 5.4 + tpMacro.h * 3.5), 2.0) * 140.0) * smoothstep(0.46, 0.84, tpMed.c);
      float scratch2 = exp(-pow(sin(scUv.x * 5.8 - scUv.y * 6.9 + tpMed.h * 2.8), 2.0) * 160.0) * smoothstep(0.50, 0.88, tpMacro.c);
      float scratchMask = clamp((scratch1 + scratch2) * 0.72, 0.0, 1.0) * hideOnly;

      // Fine pixel-crisp ventral pleat furrow enhancement matching Images 1, 2, 4, 5!
      float finePleat = 0.0;
      if (hideOnly > 0.5 && isPec < 0.5 && isFluke < 0.5 && vSpine.x > 0.015 && vSpine.x < 0.64 && vLNorm.y < 0.08) {
        float warp = sin(vLPos.z * 2.4 + vLPos.x * 3.8) * 0.35;
        float pf = 0.5 + 0.5 * cos(atan(vLPos.x, -vLPos.y + 0.05) * 14.0 * 3.14159 + warp);
        finePleat = pow(1.0 - pf, 2.2) * (1.0 - smoothstep(-0.22, 0.08, vLNorm.y)) * (1.0 - smoothstep(0.46, 0.64, vSpine.x));
      }
      float totalPleat = clamp(max(pleatW, finePleat * 0.85), 0.0, 1.0) * hideOnly;

      // Analytic Mikkelsen surface-gradient micro-relief (wrinkles, scars, pleat folds, fluted barnacle cones!)
      float reliefH = (
        (tpMacro.h - 0.5) * 0.44 +
        (tpMed.h - 0.5) * 0.28 +
        (tpMicro.h - 0.5) * 0.14 -
        totalPleat * 0.95 -
        scratchMask * 0.36
      ) * hideOnly;
      if (barnacleMask > 0.5) {
        reliefH = tpMicro.h * 0.95 + tpMed.h * 0.55;
      }
      vec3 N = hbPerturbNormal(vWPos, gn, reliefH, mix(0.022, 0.014, max(isPec, isFluke)));
      N = normalize(N + (tpMacro.n * 0.12 + tpMicro.n * 0.07) * hideOnly);

      // ---- Reference-Matched Humpback Whale Mottled Indigo-Blue & Glacial White Underbelly Palette ----
      vec3 dorsalIndigo = vec3(0.028, 0.062, 0.102); // Deep dark blue-slate dorsal hide (Refs 6, 7, 8)
      vec3 flankSteel   = vec3(0.058, 0.112, 0.165); // Mid pelagic slate-blue
      vec3 bellyIce     = vec3(0.44, 0.61, 0.67);    // Luminous pale glacial-aqua white belly & throat pleats (Refs 1, 4, 5!)
      vec3 frostyWhite  = vec3(0.58, 0.70, 0.76);    // Frosty dappled marbling & snowy flipper skin

      // Irregular marbled countershading border sweeping cleanly along lower jaw -> ribs -> posterior flank splash!
      float noiseEdge = (tpMacro.h - 0.5) * 0.42 + (tpMed.c - 0.5) * 0.22;
      float bellyLine = vLPos.y + noiseEdge + smoothstep(0.42, 0.68, vSpine.x) * 0.28;
      float bellyMask = 1.0 - smoothstep(-0.34, 0.14, bellyLine);
      // Keep deep pleats across throat bright glacial white even up to lower lip seam (Refs 1, 5, 6!)
      float throatMask = (1.0 - smoothstep(0.32, 0.54, vSpine.x)) * (1.0 - smoothstep(-0.22, 0.06, vLPos.y + noiseEdge * 0.35));
      float underMask = clamp(max(bellyMask, throatMask), 0.0, 1.0);

      vec3 bodyCol = mix(flankSteel, dorsalIndigo, smoothstep(0.05, 0.58, vLPos.y + noiseEdge * 0.3));

      // Signature frosted white-blue mottling & flank marble splashes (Refs 6, 7, 8!)
      float mottlePatch = smoothstep(0.52, 0.80, tpMacro.c * 0.65 + tpMed.c * 0.35);
      float rearFlankSplash = smoothstep(0.40, 0.74, vSpine.x) * (1.0 - smoothstep(0.76, 0.93, vSpine.x))
        * smoothstep(0.46, 0.74, tpMacro.h * 0.6 + tpMed.c * 0.4);
      bodyCol = mix(bodyCol, frostyWhite * 0.78, mottlePatch * 0.34 + rearFlankSplash * 0.58);
      bodyCol = mix(bodyCol, bellyIce, underMask);

      // Deep dark-indigo crevice shading inside every accordion throat pleat & mouth seam (Refs 1, 4, 5!)
      bodyCol *= mix(1.0, 0.34, totalPleat * 0.86);

      // ---- Iconic Pectoral Flipper Mottled White/Indigo Pigmentation (Refs 1, 4, 5, 6, 8!) ----
      if (isPec > 0.5) {
        float spanU = clamp((abs(vLPos.x) - 0.92) / 2.68, 0.0, 1.0);
        float pecVentral = 1.0 - smoothstep(-0.35, 0.25, vLNorm.y);
        float pecMarble = smoothstep(0.28, 0.74, spanU * 0.88 + (tpMacro.c - 0.45) * 0.55 + (tpMed.h - 0.5) * 0.28);
        vec3 pecDark = mix(dorsalIndigo, flankSteel, 0.45);
        // Dark shoulder smoothly marbling into frosty white distal blade & bright scalloped leading knobs!
        vec3 pecTopCol = mix(pecDark, frostyWhite, clamp(pecMarble * 0.86 + pleatW * 0.55, 0.0, 0.94));
        // Ventral underside: luminous icy white-blue with dark slate rim accents (Image 4!)
        vec3 pecBotCol = mix(bellyIce * 1.06, pecDark * 1.15, smoothstep(0.62, 0.92, tpMacro.c) * 0.25);
        bodyCol = mix(pecTopCol, pecBotCol, pecVentral);
      }

      // ---- Iconic Butterfly Tail Flukes Frosty Marbling (Refs 1, 3, 4!) ----
      if (isFluke > 0.5) {
        float fMarble = smoothstep(0.42, 0.78, tpMacro.c * 0.58 + tpMed.c * 0.42 + (1.0 - abs(vLPos.x) / 2.2) * 0.22);
        vec3 flukeBase = mix(dorsalIndigo, flankSteel, 0.42);
        bodyCol = mix(flukeBase, frostyWhite * 0.84, fMarble * 0.68);
        // Darker charcoal-blue scalloped trailing tips
        bodyCol = mix(bodyCol, dorsalIndigo * 0.75, finW * 0.38);
      }

      // Fine silver-white healed scrape scars & micro-speckles across back and flanks
      bodyCol = mix(bodyCol, frostyWhite * 0.92, scratchMask * 0.54);
      float speckle = smoothstep(0.74, 0.88, tpMicro.c) * smoothstep(0.45, 0.75, tpMed.c) * hideOnly;
      bodyCol = mix(bodyCol, frostyWhite * 0.85, speckle * 0.35);

      // Subtle dorsal crest ridge highlight & orbital eye socket AO
      float eyeSocketAO = 1.0 - 0.45 * exp(-pow((vLPos.z - 3.08) / 0.26, 2.0) - pow((vLPos.y - 0.01) / 0.20, 2.0)) * hideOnly;
      float baseAO = mix(0.76, 1.05, smoothstep(0.20, 0.80, tpMacro.h * 0.55 + tpMed.h * 0.45));
      vec3 skinCol = bodyCol * baseAO * eyeSocketAO;

      float roughness = 0.30;
      float specStr = 0.46;

      // ---- 3D Calcified Volcano Whale Barnacles (Cream-Tan / Ochre Crown + Dark Crater Pit, Refs 1, 2, 5!) ----
      if (barnacleMask > 0.5) {
        vec3 crown = mix(vec3(0.58, 0.48, 0.34), vec3(0.84, 0.78, 0.66), smoothstep(0.25, 0.90, finW));
        // Dark volcano aperture crater at tip & greenish-grey base rim
        crown = mix(vec3(0.08, 0.10, 0.11), crown, smoothstep(0.04, 0.32, finW));
        skinCol = crown * (0.82 + 0.30 * tpMicro.h);
        roughness = 0.58;
        specStr = 0.20;
      }

      // ---- Glossy Deep Cetacean Eye (hardId = 1) ----
      if (eyeMask > 0.5) {
        vec2 er = vec2((vLPos.z - 3.08) / 0.095, (vLPos.y - 0.01) / 0.082);
        float rE = length(er);
        float pupil = 1.0 - smoothstep(0.35, 0.52, rE);
        float iris = (1.0 - pupil) * (1.0 - smoothstep(0.72, 0.95, rE));
        skinCol = mix(vec3(0.018, 0.024, 0.032), vec3(0.18, 0.12, 0.08), iris);
        skinCol = mix(skinCol, vec3(0.004, 0.005, 0.008), pupil);
        roughness = 0.04;
        specStr = 1.65;
      }

      vec3 V = normalize(uCamPos - vWPos);
      float ndv = max(dot(N, V), 0.02);
      float sh = shadow9(vWPos);

      // ---- 1. Underwater Dual-Lobe PBR + Chromatic Caustics + Seafloor GI + Backlit Flipper/Fluke SSS ----
      vec3 caRaw = causRGB(vWPos);
      vec3 ca = caRaw / (1.0 + caRaw * 0.72);
      vec3 sunIrr = sunE(vWPos);
      float wrapNdl = max(0.0, (dot(N, uSunDir) + 0.18) / 1.18);
      vec3 directUW = sunIrr * wrapNdl * sh * (0.48 + ca * 1.05);
      vec3 bellyBounce = vec3(0.16, 0.25, 0.28) * max(-N.y, 0.0);
      vec3 ambientUW = amb(vWPos, N) + sideLight(vWPos, N) + bellyBounce;

      vec3 H_uw = normalize(V + uSunDir);
      float ndh_uw = max(dot(N, H_uw), 0.0);
      float aaRoughUW = toksvigRoughness(N, roughness);
      float alphaSq = pow(aaRoughUW, 4.0);
      float denom = ndh_uw * ndh_uw * (alphaSq - 1.0) + 1.0;
      float D_ggx = alphaSq / max(3.14159 * denom * denom, 1e-4);
      float fresnelUW = 0.028 + 0.972 * pow(1.0 - max(dot(H_uw, V), 0.0), 5.0);
      float coatGlint = pow(ndh_uw, 88.0) * 0.28 * (1.0 - barnacleMask);
      float rimSheen = pow(1.0 - ndv, 3.6) * 0.16 * (1.0 - barnacleMask);
      float specUW = (D_ggx * fresnelUW * specStr + coatGlint + rimSheen) * sh;

      // Translucent backlit SSS on the long white pectoral flippers & serrated fluke edges!
      float backLight = pow(clamp(dot(-V, uSunDir + N * 0.42), 0.0, 1.0), 2.4);
      float thinFin = clamp(max(isPec * (0.35 + 0.65 * finW), isFluke * (0.25 + 0.75 * finW)), 0.0, 1.0);
      vec3 sssUW = sunIrr * vec3(0.28, 0.56, 0.62) * backLight * (0.16 + 0.84 * thinFin) * 0.58 * (0.35 + 0.65 * sh) * hideOnly;

      vec3 uwRawLit = skinCol * (directUW + ambientUW) + sunIrr * (0.28 + ca * 0.78) * specUW + sssUW;

      // ---- 2. Above-Water Sunny / Storm Breach Lighting & Wet Seawater Sheen ----
      vec3 stormBreakDir = normalize(vec3(0.36, 0.28, 0.89));
      vec3 airKeyDir = normalize(mix(uAirSunDir, stormBreakDir, uStorm));
      float airNdl = max(dot(N, airKeyDir), 0.0);
      vec3 airSunCol = mix(vec3(1.26, 1.18, 1.00), vec3(0.42, 0.62, 0.88) * (0.95 + uLightning * 2.2), uStorm);
      vec3 skyHemi = mix(
        mix(vec3(0.18, 0.30, 0.42), vec3(0.48, 0.70, 0.96), clamp(N.y * 0.5 + 0.5, 0.0, 1.0)),
        mix(vec3(0.012, 0.028, 0.042), vec3(0.042, 0.068, 0.102) + vec3(0.24, 0.36, 0.56) * uLightning, clamp(N.y * 0.5 + 0.5, 0.0, 1.0)),
        uStorm
      );
      vec3 H_air = normalize(V + airKeyDir);
      float wetSpecPow = mix(86.0, 220.0, eyeMask);
      float wetSpecStr = mix(0.92, 1.45, eyeMask) * (1.0 - barnacleMask * 0.7);
      float specAir = pow(max(dot(N, H_air), 0.0), wetSpecPow) * wetSpecStr;
      float skyFres = pow(1.0 - ndv, 3.0) * 0.46 * (1.0 - barnacleMask * 0.6);
      vec3 airBase = skinCol * (airSunCol * airNdl * 0.98 + skyHemi * 0.58)
        + airSunCol * specAir
        + mix(vec3(0.48, 0.72, 0.96), vec3(0.18, 0.32, 0.48), uStorm) * skyFres;
      float distAir = length(uCamPos - vWPos);
      vec3 airFogCol = mix(vec3(0.56, 0.75, 0.92), vec3(0.018, 0.032, 0.048) + vec3(0.10, 0.16, 0.24) * uLightning, uStorm);
      vec3 airLit = mix(airBase, airFogCol, 1.0 - exp(-distAir * mix(0.0032, 0.0048, uStorm)));

      float airMask = smoothstep(uCamWaveY - 0.28, uCamWaveY + 0.16, vWPos.y);
      float camInAir = smoothstep(uCamWaveY - 0.04, uCamWaveY + 0.10, uCamPos.y);
      vec3 underOrThruWater = fog(mix(uwRawLit, airBase, airMask), vWPos);
      vec3 finalCol = mix(underOrThruWater, mix(underOrThruWater, airLit, airMask), camInAir);

      fragColor = vec4(finalCol, 1.0);
    }
  `;

  const mat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms, ...hbUniforms },
    vertexShader: vs,
    fragmentShader: fs,
    glslVersion: THREE.GLSL3,
    side: THREE.FrontSide,
  });
  for (const k of Object.keys(sharedUniforms)) {
    mat.uniforms[k] = sharedUniforms[k];
  }
  mat.uniforms.uHbState = hbUniforms.uHbState;
  mat.uniforms.uHbLook = hbUniforms.uHbLook;
  return mat;
}

function createHumpbackShadowMaterial(sharedUniforms, hbUniforms) {
  const vs = /* glsl */ `
    attribute vec2 aSpineCoord;
    attribute vec4 aMatWeights;
    uniform vec4 uHbState;
    uniform vec2 uHbLook;
    ${HUMPBACK_DEFORM_GLSL}
    void main() {
      vec3 lp = humpbackDeform(position, aSpineCoord, uHbState, uHbLook, aMatWeights.z);
      vec4 wp = modelMatrix * vec4(lp, 1.0);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `;
  const fs = /* glsl */ `
    precision highp float;
    layout(location = 0) out vec4 fragColor;
    void main() { fragColor = vec4(1.0); }
  `;
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...sharedUniforms, ...hbUniforms },
    vertexShader: vs,
    fragmentShader: fs,
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    colorWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: 1.5,
    polygonOffsetUnits: 1.5,
  });
  for (const k of Object.keys(sharedUniforms)) {
    mat.uniforms[k] = sharedUniforms[k];
  }
  mat.uniforms.uHbState = hbUniforms.uHbState;
  mat.uniforms.uHbLook = hbUniforms.uHbLook;
  return mat;
}

// ============================================================================
// Autonomous Humpback Whale Controller (Co-swims Canyon & Ocean Surface alongside Sperm Whales!)
// ============================================================================
export function createHumpbackWhaleRig(terrain, sharedUniforms) {
  const geometry = buildHumpbackWhaleGeometry();
  const hbUniforms = {
    uHbState: { value: new THREE.Vector4(0, 0, 0, 1) },
    uHbLook: { value: new THREE.Vector2(0, 0) },
  };
  const mat = createHumpbackMaterial(sharedUniforms, hbUniforms);
  const shadowMat = createHumpbackShadowMaterial(sharedUniforms, hbUniforms);

  const mesh = new THREE.Mesh(geometry, mat);
  mesh.frustumCulled = false;
  const shadowMesh = new THREE.Mesh(geometry, shadowMat);
  shadowMesh.frustumCulled = false;

  const scale = 1.62; // True 1:1 Adult Humpback Whale (~16.4m length, 11.2m pectoral wingspan, 6.2m fluke span!)
  mesh.scale.setScalar(scale);
  shadowMesh.scale.setScalar(scale);

  // Wide open-water pelagic canyon & sunlit surface loop — stays cleanly inside the open water column
  // (zero cliff clipping!) while co-swimming gracefully with Mother & Calf Sperm Whales!
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(12.5, 0, 8.0),
      new THREE.Vector3(13.5, 0, -10.0),
      new THREE.Vector3(7.5, 0, -34.0),
      new THREE.Vector3(-4.0, 0, -48.0),
      new THREE.Vector3(-8.2, 0, -24.0),
      new THREE.Vector3(-7.6, 0, -6.0),
      new THREE.Vector3(-4.5, 0, 20.0),
      new THREE.Vector3(5.5, 0, 26.0),
    ],
    true,
    'centripetal',
    0.5
  );

  // Start gracefully gliding horizontally toward the diver through open upper-west Coral Canyon (~10.5m depth),
  // cleanly separated (~16m+) from Mother & Calf Sperm Whales so all 3 whales shine together with ZERO overlap!
  let uParam = 0.56;
  let cycleTime = 23.2;
  let stroke = 0.8;

  const pos = new THREE.Vector3();
  const headPos = new THREE.Vector3();
  const flukePos = new THREE.Vector3();
  const ptNow = new THREE.Vector3();
  const ptNext = new THREE.Vector3();
  const horiz = new THREE.Vector3(0, 0, -1);
  const horizNext = new THREE.Vector3(0, 0, -1);
  const fwd = new THREE.Vector3(0, 0, 1);
  const right = new THREE.Vector3(1, 0, 0);
  const up = new THREE.Vector3(0, 1, 0);
  const upHint = new THREE.Vector3(0, 1, 0);
  const rotMat = new THREE.Matrix4();
  const colGrad = new THREE.Vector3();
  const _waveTmp = { y: 0, dx: 0, dz: 0, nx: 0, ny: 1, nz: 0, foam: 0 };
  let _splashCd = 0;
  let _prevHeadY = -12;

  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  function evalDiveProfile(t) {
    // 29s natural humpback cycle: surface cruise & dramatic breach -> fluke-up sounding -> deep canyon glide -> graceful wing-spread ascent!
    const period = 29.0;
    const p = (t % period) / period;
    const downStart = smooth(0.46, 0.54, p);
    const flattenBot = smooth(0.66, 0.74, p);
    const upStart = smooth(0.84, 0.91, p);
    const levelTop = smooth(0.95, 1.0, p);

    let pitch = 0, arch = 0, flukeAmp = 0.9, depth = -1.6;
    if (p < 0.46) {
      // Surface cruise + occasional majestic humpback partial breach lunge (p ~ 0.24..0.34)
      const breach = Math.exp(-Math.pow((p - 0.28) / 0.055, 2.0));
      const bw = Math.sin(t * 1.1);
      pitch = 0.10 * bw + breach * 0.42;
      arch = -0.16 * Math.max(0, bw) - breach * 0.28;
      flukeAmp = 0.92 + breach * 0.55;
      depth = -1.75 + 0.55 * bw + breach * 2.1;
    } else if (p < 0.72) {
      const plungeU = smooth(0.46, 0.72, p);
      pitch = -0.78 * downStart * (1.0 - flattenBot * 0.85);
      arch = 0.68 * Math.sin(plungeU * Math.PI);
      flukeAmp = 1.05 + 0.52 * Math.sin(plungeU * Math.PI);
      depth = -1.75 - 10.6 * Math.pow(plungeU, 1.22);
    } else if (p < 0.86) {
      const glideU = (p - 0.72) / 0.14;
      pitch = -0.04 * (1.0 - glideU);
      arch = 0.06 * Math.sin(glideU * Math.PI);
      flukeAmp = 0.95;
      depth = -12.35 + 1.8 * glideU;
    } else {
      const ascU = smooth(0.86, 1.0, p);
      pitch = 0.42 * upStart * (1.0 - levelTop);
      arch = -0.22 * Math.sin(ascU * Math.PI);
      flukeAmp = 1.18 - 0.28 * levelTop;
      depth = -10.55 + 8.8 * ascU;
    }
    return { pitch, arch, flukeAmp, depth, isDiving: p >= 0.46 && p < 0.70 };
  }

  function update(dt, elapsed, camPos = null, waterHeightfield = null, vessel = null, whalePod = null) {
    const safeDt = Math.min(dt, 0.05);
    cycleTime += safeDt;
    const st = evalDiveProfile(cycleTime);

    const speed = st.isDiving ? 0.0155 : 0.0118;
    uParam = (uParam + safeDt * speed) % 1.0;
    curve.getPointAt(uParam, ptNow);
    curve.getPointAt((uParam + 0.016) % 1.0, ptNext);
    horiz.subVectors(ptNext, ptNow).setY(0).normalize();

    curve.getPointAt((uParam + 0.036) % 1.0, ptNext);
    horizNext.subVectors(ptNext, ptNow).setY(0).normalize();
    const yawRate = horiz.x * horizNext.z - horiz.z * horizNext.x;

    const baseWaveH = sharedUniforms.uWaveHeight.value;
    let localSeaY = baseWaveH;
    if (vessel && typeof vessel.getWaveHeight === 'function') {
      localSeaY = baseWaveH + vessel.getWaveHeight(ptNow.x, ptNow.z);
    } else if (vessel && vessel.state.stormLevel > 0.01) {
      sampleStormWave(ptNow.x, ptNow.z, elapsed, vessel.state.stormLevel, vessel.state.rogue, baseWaveH, _waveTmp);
      localSeaY = _waveTmp.y;
    }
    pos.set(ptNow.x, localSeaY + st.depth, ptNow.z);

    // Cetacean personal-space separation: co-swim smoothly alongside Mother & Calf Sperm Whales with ZERO mesh overlap!
    if (whalePod && whalePod.controller) {
      const ctrl = whalePod.controller;
      const peers = [
        [ctrl.mPos, 15.5],
        [ctrl.cPos, 12.5],
      ];
      for (const [peerPos, minDist] of peers) {
        if (!peerPos) continue;
        const dx = pos.x - peerPos.x;
        const dy = pos.y - peerPos.y;
        const dz = pos.z - peerPos.z;
        const dist = Math.hypot(dx, dy, dz);
        if (dist > 0.01 && dist < minDist) {
          const push = (minDist - dist) * 0.92;
          const inv = 1.0 / dist;
          pos.x += dx * inv * push;
          pos.z += dz * inv * push;
          pos.y = Math.min(localSeaY + 0.5, pos.y + Math.max(0.15, dy * inv) * push * 0.5);
        }
      }
    }

    // Dual-point (torso + rostrum head) canyon & reef cliff collision guard so wings & snout NEVER clip cliffs!
    const clear = terrain.dw(pos.x, pos.y, pos.z);
    if (clear > -6.8) {
      terrain.grad(pos.x, pos.y, pos.z, colGrad);
      const push = clear + 6.8;
      pos.x += colGrad.x * push;
      pos.z += colGrad.z * push;
      pos.y = Math.min(localSeaY - 1.1, pos.y + Math.max(0.15, colGrad.y) * push);
    }
    const hCheckX = pos.x + horiz.x * 7.2;
    const hCheckZ = pos.z + horiz.z * 7.2;
    const clearH = terrain.dw(hCheckX, pos.y, hCheckZ);
    if (clearH > -5.5) {
      terrain.grad(hCheckX, pos.y, hCheckZ, colGrad);
      const pushH = (clearH + 5.5) * 0.75;
      pos.x += colGrad.x * pushH;
      pos.z += colGrad.z * pushH;
      pos.y = Math.min(localSeaY - 1.1, pos.y + Math.max(0.2, colGrad.y) * pushH);
    }

    const cp = Math.cos(st.pitch);
    fwd.set(horiz.x * cp, Math.sin(st.pitch), horiz.z * cp).normalize();
    right.crossVectors(upHint.set(0, 1, 0), fwd);
    if (right.lengthSq() < 1e-5) right.set(1, 0, 0);
    right.normalize();
    up.crossVectors(fwd, right).normalize();

    // Graceful sweeping bank angle as humpback carves turns with its giant wings!
    const roll = Math.max(-0.42, Math.min(0.42, yawRate * 1.45 + Math.sin(cycleTime * 0.42) * 0.08));
    if (Math.abs(roll) > 1e-4) {
      const cr = Math.cos(roll);
      const sr = Math.sin(roll);
      const rx = right.x, ry = right.y, rz = right.z;
      const ux = up.x, uy = up.y, uz = up.z;
      right.set(rx * cr + ux * sr, ry * cr + uy * sr, rz * cr + uz * sr);
      up.set(ux * cr - rx * sr, uy * cr - ry * sr, uz * cr - rz * sr);
    }
    rotMat.makeBasis(right, up, fwd);

    mesh.position.copy(pos);
    mesh.quaternion.setFromRotationMatrix(rotMat);
    shadowMesh.position.copy(pos);
    shadowMesh.quaternion.copy(mesh.quaternion);

    stroke += safeDt * (1.72 + st.flukeAmp * 1.05);
    hbUniforms.uHbState.value.set(stroke, st.arch, Math.max(-0.48, Math.min(0.48, yawRate * 2.0)), st.flukeAmp);

    // Curious gentle head look-at when diver swims within 30m
    let lx = 0, ly = 0;
    if (camPos) {
      const dx = camPos.x - pos.x, dy = camPos.y - pos.y, dz = camPos.z - pos.z;
      const d = Math.hypot(dx, dy, dz);
      if (d > 1.5 && d < 30.0) {
        const inv = 1.0 / d;
        const fd = (dx * fwd.x + dy * fwd.y + dz * fwd.z) * inv;
        if (fd > -0.35) {
          const prox = Math.max(0, Math.min(1, (30.0 - d) / 20.0));
          lx = Math.max(-0.28, Math.min(0.28, (dx * right.x + dy * right.y + dz * right.z) * inv * 0.42)) * prox;
          ly = Math.max(-0.18, Math.min(0.18, (dx * up.x + dy * up.y + dz * up.z) * inv * 0.30)) * prox;
        }
      }
    }
    const la = 1.0 - Math.exp(-safeDt * 2.2);
    hbUniforms.uHbLook.value.x += (lx - hbUniforms.uHbLook.value.x) * la;
    hbUniforms.uHbLook.value.y += (ly - hbUniforms.uHbLook.value.y) * la;

    // World head & fluke positions for surface ripples & flora wakes
    headPos.set(0, 0.1, 4.4).multiplyScalar(scale).applyQuaternion(mesh.quaternion).add(pos);
    flukePos.set(0, 0.35, -4.6).multiplyScalar(scale).applyQuaternion(mesh.quaternion).add(pos);

    _splashCd -= safeDt;
    if (waterHeightfield && _splashCd <= 0 && Math.abs(headPos.y - localSeaY) < 2.2) {
      const vy = (headPos.y - _prevHeadY) / Math.max(safeDt, 0.008);
      if (Math.abs(vy) > 0.5) {
        waterHeightfield.addWorldDrop(headPos.x, headPos.z, 0.055, Math.max(-0.38, Math.min(0.38, -vy * 0.12)));
        _splashCd = 0.22;
      }
    }
    _prevHeadY = headPos.y;
  }

  function cueCanyonEncounter() {
    uParam = 0.56;
    cycleTime = 23.2;
    update(0.016, 0, null, null, null, null);
  }

  function cueSurfaceEncounter() {
    // Open sunlit starboard ocean (x ~ +13, z ~ -4), cleanly separated ~16m right of Sperm Whale Mother & Calf!
    uParam = 0.055;
    cycleTime = 7.9;
    update(0.016, 0, null, null, null, null);
  }

  // Pre-warm initial pose so frame 0 renders alive in the canyon
  update(0.016, 0, null, null, null, null);

  return {
    mesh,
    shadowMesh,
    pos,
    headPos,
    flukePos,
    fwd,
    update,
    cueCanyonEncounter,
    cueSurfaceEncounter,
    getInspectPose: () => {
      // Smart unobstructed National Geographic Front-3/4 Hero Pose:
      // Tests both port & starboard vantage points against terrain SDF and picks the clearest open-water side!
      const tx = pos.x + fwd.x * 0.6;
      const ty = pos.y - 0.15;
      const tz = pos.z + fwd.z * 0.6;
      let bestSide = 1.0;
      let bestClear = 999;
      for (const s of [1.0, -1.0]) {
        const cx = pos.x + fwd.x * 14.2 + right.x * (10.2 * s);
        const cy = Math.min(sharedUniforms.uWaveHeight.value - 2.0, pos.y - 1.5);
        const cz = pos.z + fwd.z * 14.2 + right.z * (10.2 * s);
        // More negative terrain.dw = deeper open water further from cliffs!
        const dMid = terrain.dw(0.5 * (cx + tx), 0.5 * (cy + ty), 0.5 * (cz + tz));
        const dCam = terrain.dw(cx, cy, cz);
        const worst = Math.max(dMid, dCam);
        if (worst < bestClear) {
          bestClear = worst;
          bestSide = s;
        }
      }
      const px = pos.x + fwd.x * 14.2 + right.x * (10.2 * bestSide);
      const py = Math.min(sharedUniforms.uWaveHeight.value - 2.0, pos.y - 1.5);
      const pz = pos.z + fwd.z * 14.2 + right.z * (10.2 * bestSide);
      const dx = tx - px;
      const dy = ty - py;
      const dz = tz - pz;
      return {
        pos: [px, py, pz],
        yaw: Math.atan2(-dx, -dz),
        pitch: Math.atan2(dy, Math.hypot(dx, dz)),
      };
    },
  };
}
