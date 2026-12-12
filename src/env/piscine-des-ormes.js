import * as THREE from 'three';
import { MEDIUM_GLSL } from './medium.js';

// ============================================================================
// Afterlight · Piscine des Ormes — Coastal Historic Arched Bathhouse Pavilion
// ============================================================================
// Perched on the sunlit Eastern Beach Headland of our volcanic tropical island
// (world center x = +56, y = +2.55, z = -130, rotY = +1.45 rad) so its 8 tall
// arched sunburst windows open directly onto the turquoise coral bay & ocean
// while the two-story arched colonnade nestles into the mossy volcanic cliffs.
//
// Features:
//  - High-res procedural canvas PBR textures (aged jade/cream ceramic pool tiles,
//    racing lanes, puddle gloss mask, damp French limestone plaster, Art-Deco
//    Twin-Dolphin Rising-Sun Mosaic Mural, enamel signs & graffiti).
//  - Analytic real-time GLSL3 window-mullion & skylight sunlight projection
//    casting razor-sharp sunburst arch shadows across the entire interior, plus
//    wet puddle Fresnel mirror reflections & interactive flashlight cone (Key F).
//  - Full architectural kit: coastal seawall & ocean steps, recessed sloped
//    tiled pool basin, shallow entry stairs & rusted handrails, 4 ladders,
//    two-tier Art-Deco concrete diving tower + 4 starting blocks, 8 arched
//    sunburst windows, barrel vault with 9 riveted steel trusses & broken
//    skylights, two-story colonnade & mezzanine stairs, lifeguard chair,
//    tattered vintage bunting pennants, water-polo goal, debris, climbing vines,
//    volumetric golden sunbeams & 1,800 GPU floating dust motes.

export const PISCINE_TRANSFORM = {
  x: 56.0,
  y: 2.55,
  z: -130.0,
  rotY: 1.45,
};

const COS_R = Math.cos(PISCINE_TRANSFORM.rotY);
const SIN_R = Math.sin(PISCINE_TRANSFORM.rotY);

/**
 * Transform world (x, z) -> bathhouse local (lx, lz).
 * Local axes:
 *   -lx = South (8 Arched Sunburst Windows facing the sunlit turquoise ocean bay!)
 *   +lx = North (Two-Story Arched Colonnade & Mezzanine nested against the cliff)
 *   -lz = West  (Deep End: Art-Deco Diving Tower + Twin-Dolphin Mosaic Mural)
 *   +lz = East  (Shallow End: Tiled Entry Stairs, Handrails, Hero Entrance)
 */
export function worldToPiscineLocal(wx, wz) {
  const dx = wx - PISCINE_TRANSFORM.x;
  const dz = wz - PISCINE_TRANSFORM.z;
  return {
    lx: dx * COS_R - dz * SIN_R,
    lz: dx * SIN_R + dz * COS_R,
  };
}

export function piscineLocalToWorld(lx, ly, lz) {
  return new THREE.Vector3(
    PISCINE_TRANSFORM.x + lx * COS_R + lz * SIN_R,
    PISCINE_TRANSFORM.y + ly,
    PISCINE_TRANSFORM.z - lx * SIN_R + lz * COS_R
  );
}

/**
 * Hero entrance viewpoint matching the iconic Afterlight · Piscine des Ormes framing
 * (shallow tiled steps & rusted rails in foreground, 8 blazing arched sunburst windows
 * + lifeguard chair on the left, tiled pool with mirror puddles in center, Art-Deco
 * diving tower + dolphin mosaic mural at far end, shadowed colonnade on the right).
 */
export function getPiscineHeroViewpoint() {
  const camW = piscineLocalToWorld(2.2, 2.35, 13.6);
  const lookW = piscineLocalToWorld(-2.4, 1.55, -12.5);
  const dx = lookW.x - camW.x;
  const dy = lookW.y - camW.y;
  const dz = lookW.z - camW.z;
  return {
    name: 'Afterlight · Piscine des Ormes',
    pos: [camW.x, camW.y, camW.z],
    yaw: Math.atan2(-dx, -dz),
    pitch: Math.atan2(dy, Math.hypot(dx, dz)),
  };
}

function attachSharedUniforms(mat, sharedUniforms) {
  Object.assign(mat.uniforms, sharedUniforms);
  return mat;
}

function createRng(seed = 19340714) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================================
// 1. Procedural High-Resolution Canvas PBR Textures
// ============================================================================
function makeCanvasTex(w, h, drawFn, repeat = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

function createPoolWallTileTexture() {
  return makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const rng = createRng(7011);
    ctx.fillStyle = '#2c3330';
    ctx.fillRect(0, 0, w, h);

    const cols = 16;
    const rows = 16;
    const cw = w / cols;
    const ch = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Classic French municipal seafoam-jade / aged celadon tiles with subtle upper cream band
        const isTrim = r === 0 || r === 1;
        const missing = rng() < 0.045;
        if (missing) {
          ctx.fillStyle = `rgb(${52 + (rng() * 18) | 0}, ${48 + (rng() * 16) | 0}, ${42 + (rng() * 14) | 0})`;
        } else if (isTrim) {
          const v = 185 + (rng() * 28) | 0;
          ctx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 14})`;
        } else {
          const rv = 112 + (rng() * 38) | 0;
          const gv = 152 + (rng() * 38) | 0;
          const bv = 142 + (rng() * 34) | 0;
          ctx.fillStyle = `rgb(${rv}, ${gv}, ${bv})`;
        }
        ctx.fillRect(c * cw + 2.2, r * ch + 2.2, cw - 4.4, ch - 4.4);

        // Subtle glaze highlight on intact tiles
        if (!missing) {
          ctx.fillStyle = `rgba(255,255,245,${0.05 + rng() * 0.07})`;
          ctx.fillRect(c * cw + 3, r * ch + 3, cw - 6, 4);
        }
      }
    }

    // Horizontal mineral waterline band & rust drips from coping/ladders
    const wlGrad = ctx.createLinearGradient(0, h * 0.14, 0, h * 0.42);
    wlGrad.addColorStop(0, 'rgba(62, 76, 52, 0.42)');
    wlGrad.addColorStop(0.45, 'rgba(116, 72, 34, 0.30)');
    wlGrad.addColorStop(1, 'rgba(30, 42, 34, 0.0)');
    ctx.fillStyle = wlGrad;
    ctx.fillRect(0, h * 0.12, w, h * 0.35);

    // Rust & damp vertical drip streaks
    for (let i = 0; i < 65; i++) {
      const x = rng() * w;
      const y0 = rng() * h * 0.45;
      const len = 120 + rng() * 480;
      const rw = 4 + rng() * 16;
      const g = ctx.createLinearGradient(x, y0, x, y0 + len);
      const rusty = rng() < 0.55;
      g.addColorStop(0, rusty ? 'rgba(128, 66, 26, 0.42)' : 'rgba(32, 52, 34, 0.40)');
      g.addColorStop(1, 'rgba(40, 34, 24, 0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y0, rw, len);
    }

    // Damp algae/moss bottom grime
    const botGrad = ctx.createLinearGradient(0, h * 0.68, 0, h);
    botGrad.addColorStop(0, 'rgba(26, 44, 24, 0.0)');
    botGrad.addColorStop(1, 'rgba(18, 36, 18, 0.65)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
  }, true);
}

function createPoolFloorTileTexture() {
  return makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const rng = createRng(8022);
    ctx.fillStyle = '#333633';
    ctx.fillRect(0, 0, w, h);

    const cols = 20;
    const rows = 20;
    const cw = w / cols;
    const ch = h / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Aged cream-white & pale grey floor mosaic tiles with subtle soot/grime
        const missing = rng() < 0.035;
        if (missing) {
          ctx.fillStyle = `rgb(${56 + (rng() * 18) | 0}, ${52 + (rng() * 16) | 0}, ${46 + (rng() * 14) | 0})`;
        } else {
          const base = 178 + (rng() * 38) | 0;
          ctx.fillStyle = `rgb(${base}, ${base - 3}, ${base - 11})`;
        }
        ctx.fillRect(c * cw + 1.8, r * ch + 1.8, cw - 3.6, ch - 3.6);
      }
    }

    // Scattered organic silt, grime, and damp moss patches
    for (let i = 0; i < 95; i++) {
      const cx = rng() * w;
      const cy = rng() * h;
      const rad = 22 + rng() * 90;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
      const dark = rng() < 0.6;
      g.addColorStop(0, dark ? 'rgba(34, 38, 32, 0.44)' : 'rgba(98, 76, 48, 0.28)');
      g.addColorStop(1, 'rgba(34, 38, 32, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }, true);
}

function createPlasterWallTexture() {
  return makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const rng = createRng(9033);
    // Seamless wraparound aged Mediterranean/French limestone plaster base
    ctx.fillStyle = '#8b8374';
    ctx.fillRect(0, 0, w, h);

    // Subtle seamless ashlar stone courses (16 rows × 8 columns)
    const rows = 16;
    const cols = 8;
    const rh = h / rows;
    const cw = w / cols;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const lum = 128 + (rng() * 24) | 0;
        ctx.fillStyle = `rgba(${lum + 8}, ${lum + 2}, ${lum - 8}, 0.34)`;
        ctx.fillRect(c * cw + shift + 2, r * rh + 2, cw - 4, rh - 4);
      }
      ctx.fillStyle = 'rgba(42, 38, 32, 0.24)';
      ctx.fillRect(0, r * rh, w, 2);
    }

    // Wraparound blotchy damp lime-wash patina (draws at ±w, ±h so ZERO tiling seams ever!)
    for (let i = 0; i < 160; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const rad = 36 + rng() * 115;
      const pick = rng();
      const c0 =
        pick < 0.36 ? 'rgba(56, 52, 44, 0.22)' :
        pick < 0.68 ? 'rgba(154, 144, 124, 0.20)' :
        pick < 0.86 ? 'rgba(64, 78, 48, 0.20)' :
                      'rgba(124, 78, 44, 0.16)';
      for (const ox of [-w, 0, w]) {
        if (x + ox + rad < 0 || x + ox - rad > w) continue;
        for (const oy of [-h, 0, h]) {
          if (y + oy + rad < 0 || y + oy - rad > h) continue;
          const g = ctx.createRadialGradient(x + ox, y + oy, 4, x + ox, y + oy, rad);
          g.addColorStop(0, c0);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x + ox, y + oy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Fine hairline plaster cracks & subtle rain streaks
    ctx.strokeStyle = 'rgba(38, 35, 30, 0.22)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 36; i++) {
      let x = rng() * w;
      let y = rng() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 6; s++) {
        x += (rng() - 0.5) * 28;
        y += 10 + rng() * 22;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }, true);
}

function createStoneDeckTexture() {
  return makeCanvasTex(1024, 1024, (ctx, w, h) => {
    const rng = createRng(4044);
    ctx.fillStyle = '#756c5d';
    ctx.fillRect(0, 0, w, h);

    // Flagstone slab joints
    const cols = 8;
    const rows = 8;
    const cw = w / cols;
    const ch = h / rows;
    for (let r = 0; r < rows; r++) {
      const shift = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const lum = 128 + (rng() * 34) | 0;
        ctx.fillStyle = `rgb(${lum + 10}, ${lum + 3}, ${lum - 10})`;
        ctx.fillRect(c * cw + shift + 2.5, r * ch + 2.5, cw - 5, ch - 5);
      }
    }

    // Sun-baked sand grit & leaf/debris dust speckles
    for (let i = 0; i < 320; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const rad = 14 + rng() * 64;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, rng() < 0.55 ? 'rgba(54, 48, 38, 0.28)' : 'rgba(176, 158, 124, 0.22)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }, true);
}

/**
 * Iconic Afterlight · Piscine des Ormes Art-Deco Twin-Dolphin Rising-Sun Mosaic Mural!
 */
function createDolphinMuralTexture() {
  return makeCanvasTex(1024, 512, (ctx, w, h) => {
    const rng = createRng(1928);
    // Warm aged terracotta-ochre & faded cream background
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#9a8468');
    bg.addColorStop(0.55, '#b28f66');
    bg.addColorStop(1, '#58696c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Rising Art-Deco Sun & radial golden rays
    const sx = w * 0.5;
    const sy = h * 0.66;
    ctx.save();
    for (let i = 0; i < 15; i++) {
      const a0 = Math.PI + (i / 15) * Math.PI;
      const a1 = a0 + (0.48 / 15) * Math.PI;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(196, 134, 72, 0.42)' : 'rgba(176, 118, 66, 0.22)';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.arc(sx, sy, w * 0.52, a0, a1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#c46c44';
    ctx.beginPath();
    ctx.arc(sx, sy, 108, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#d8b684';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(sx, sy, 124, Math.PI, 0);
    ctx.stroke();
    ctx.restore();

    // Stylized Art-Deco curling waves along lower third
    const drawWaveBand = (yBase, amp, col, lw) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 16) {
        const y = yBase + Math.sin(x * 0.028) * amp + Math.cos(x * 0.056) * amp * 0.35;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#cbb99a';
      ctx.lineWidth = lw;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 16) {
        const y = yBase + Math.sin(x * 0.028) * amp + Math.cos(x * 0.056) * amp * 0.35;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };
    drawWaveBand(h * 0.68, 22, '#3a6672', 5);
    drawWaveBand(h * 0.78, 18, '#284a56', 4);
    drawWaveBand(h * 0.88, 14, '#1d3640', 3);

    // Symmetrical Twin Leaping Art-Deco Dolphins (left & right!)
    const drawDolphin = (mirror) => {
      ctx.save();
      ctx.translate(w * 0.5, 0);
      ctx.scale(mirror ? -1 : 1, 1);
      // Graceful arching dolphin body leaping inward toward the sun
      ctx.fillStyle = '#2d5764';
      ctx.strokeStyle = '#d8c5a0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(310, 290); // tail base
      ctx.bezierCurveTo(295, 165, 195, 115, 118, 178); // dorsal arch to head
      ctx.bezierCurveTo(96, 196, 74, 212, 62, 224); // rostrum snout
      ctx.bezierCurveTo(92, 232, 128, 218, 152, 206); // jaw & throat
      ctx.bezierCurveTo(192, 192, 248, 216, 272, 300); // belly curve to tail
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lighter turquoise belly highlight
      ctx.fillStyle = '#5c8c96';
      ctx.beginPath();
      ctx.moveTo(266, 286);
      ctx.bezierCurveTo(240, 218, 188, 186, 134, 204);
      ctx.bezierCurveTo(175, 176, 236, 186, 276, 278);
      ctx.closePath();
      ctx.fill();

      // Dorsal fin
      ctx.fillStyle = '#244752';
      ctx.beginPath();
      ctx.moveTo(212, 148);
      ctx.quadraticCurveTo(242, 108, 266, 138);
      ctx.quadraticCurveTo(246, 150, 238, 164);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pectoral flipper
      ctx.beginPath();
      ctx.moveTo(164, 204);
      ctx.quadraticCurveTo(176, 244, 208, 250);
      ctx.quadraticCurveTo(196, 220, 188, 202);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fluke tail
      ctx.beginPath();
      ctx.moveTo(272, 294);
      ctx.quadraticCurveTo(328, 286, 356, 326);
      ctx.quadraticCurveTo(314, 324, 294, 314);
      ctx.quadraticCurveTo(286, 344, 252, 352);
      ctx.quadraticCurveTo(262, 318, 272, 294);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eye
      ctx.fillStyle = '#e2cfa8';
      ctx.beginPath();
      ctx.arc(116, 194, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawDolphin(false);
    drawDolphin(true);

    // Classical Greek-key Art-Deco perimeter border
    ctx.strokeStyle = '#cbb38a';
    ctx.lineWidth = 10;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = '#3a4f52';
    ctx.lineWidth = 5;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    // Fine mosaic tesserae tile grid overlay
    ctx.strokeStyle = 'rgba(28, 24, 20, 0.22)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 12) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Authentic aged dust, damp streaks & faded patina
    for (let i = 0; i < 85; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 18 + rng() * 88;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, rng() < 0.5 ? 'rgba(54, 48, 38, 0.34)' : 'rgba(138, 126, 104, 0.24)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, false);
}

function createSignTexture(text, bgCol = '#e6dec8', borderCol = '#2a4658', textCol = '#223848') {
  return makeCanvasTex(512, 160, (ctx, w, h) => {
    const rng = createRng(text.length * 919);
    ctx.fillStyle = bgCol;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = textCol;
    ctx.font = 'bold 54px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w * 0.5, h * 0.53);
    // Rust chips & grime
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = rng() < 0.55 ? 'rgba(104, 54, 24, 0.35)' : 'rgba(42, 38, 32, 0.25)';
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 4 + rng() * 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }, false);
}

function createArtDecoFriezeTexture() {
  return makeCanvasTex(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#3d4846';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2d4b52';
    ctx.fillRect(0, 18, w, h - 36);
    // Repeating Art-Deco wave scrolls
    ctx.strokeStyle = '#c5aa7c';
    ctx.lineWidth = 7;
    for (let x = 0; x < w; x += 64) {
      ctx.beginPath();
      ctx.arc(x + 32, 64, 22, Math.PI * 0.15, Math.PI * 1.45);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + 32, 64, 10, 0, Math.PI * 1.6);
      ctx.stroke();
    }
    ctx.fillStyle = '#9a8c72';
    ctx.fillRect(0, 0, w, 14);
    ctx.fillRect(0, h - 14, w, 14);
  }, true);
}

// ============================================================================
// 2. Custom GLSL3 Afterlight Atmospheric PBR Shader
//    (Analytic Sunburst-Window & Skylight Light Projection + Puddle Mirror + Torch!)
// ============================================================================
function createAfterlightMaterial(sharedUniforms, {
  map = null,
  tint = [1, 1, 1],
  uvScale = [1, 1],
  roughness = 0.72,
  metalness = 0.0,
  puddleFloor = false,
  exteriorOnly = false,
  doubleSide = false,
  invPoolMat,
  torchUniform,
}) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: {
      uAlbedoMap: { value: map },
      uHasMap: { value: map ? 1.0 : 0.0 },
      uTint: { value: new THREE.Vector3(tint[0], tint[1], tint[2]) },
      uUvScale: { value: new THREE.Vector2(uvScale[0], uvScale[1]) },
      uRough: { value: roughness },
      uMetal: { value: metalness },
      uPuddleFloor: { value: puddleFloor ? 1.0 : 0.0 },
      uExteriorOnly: { value: exteriorOnly ? 1.0 : 0.0 },
      uInvPoolMat: { value: invPoolMat },
      uTorchOn: torchUniform,
    },
    vertexShader: /* glsl */ `
      out vec3 vWPos;
      out vec3 vNorm;
      out vec2 vUv;
      void main() {
        #ifdef USE_INSTANCING
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        #else
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vNorm = normalize(mat3(modelMatrix) * normal);
        #endif
        vWPos = wp.xyz;
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}

      uniform sampler2D uAlbedoMap;
      uniform float uHasMap;
      uniform vec3 uTint;
      uniform vec2 uUvScale;
      uniform float uRough;
      uniform float uMetal;
      uniform float uPuddleFloor;
      uniform float uExteriorOnly;
      uniform mat4 uInvPoolMat;
      uniform float uTorchOn;

      in vec3 vWPos;
      in vec3 vNorm;
      in vec2 vUv;
      layout(location = 0) out vec4 fragColor;

      // Golden Afterlight coastal sun direction in bathhouse local frame:
      // Streams diagonally from the sunny south-west ocean through ALL 8 arched sunburst windows!
      const vec3 SUN_LOCAL = normalize(vec3(-0.72, 0.54, -0.43));
      const vec3 SUN_WARM = vec3(3.55, 2.34, 1.28);
      const vec3 SKY_COOL = vec3(0.20, 0.36, 0.52);

      float hash21p(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      float vnoiseP(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21p(i), hash21p(i + vec2(1.0, 0.0)), u.x),
          mix(hash21p(i + vec2(0.0, 1.0)), hash21p(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbmP(vec2 p) {
        float s = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          s += a * vnoiseP(p);
          p *= 2.05;
          a *= 0.5;
        }
        return s;
      }

      // Analytic real-time ray test through the 8 arched sunburst windows (lx = -9.6)
      // and 4 jagged broken roof skylights -> razor-sharp Afterlight window light shafts!
      float evalAfterlightSun(vec3 lp) {
        // Exterior walls, promenade, roof outside -> full golden daylight
        if (uExteriorOnly > 0.5 || lp.x < -9.45 || lp.y > 12.1 || abs(lp.z) > 16.95 || lp.x > 10.6) {
          return 1.0;
        }

        float lit = 0.0;

        // 1. Intersect sun ray with South Arched Window Wall at lx = -9.6
        float tWin = (-9.6 - lp.x) / SUN_LOCAL.x;
        if (tWin > 0.0) {
          vec3 hw = lp + SUN_LOCAL * tWin;
          if (abs(hw.z) < 16.0 && hw.y > 1.85 && hw.y < 8.45) {
            // 8 arched windows spaced every 4.0m: centers at z = -14, -10, -6, -2, +2, +6, +10, +14
            float bayIdx = floor((hw.z + 16.0) / 4.0);
            float bayZ = hw.z - (-14.0 + bayIdx * 4.0); // [-2..+2]
            float halfW = 1.48;
            float archSpringY = 6.65;
            float inRect = (1.0 - ss(halfW - 0.06, halfW + 0.06, abs(bayZ))) * ss(1.90, 2.04, hw.y);
            float inArch = 1.0;
            if (hw.y > archSpringY) {
              float rr = length(vec2(bayZ, hw.y - archSpringY));
              inArch = 1.0 - ss(halfW - 0.05, halfW + 0.05, rr);
            }
            float winOpen = inRect * inArch;
            if (winOpen > 0.01) {
              // Crisp cast shadows of iron mullion grid + radial sunburst fanlight spokes!
              float mullion = 1.0;
              if (hw.y <= archSpringY) {
                float gx = abs(fract((bayZ + halfW) / 0.59) - 0.5);
                float gy = abs(fract((hw.y - 1.95) / 0.78) - 0.5);
                mullion *= ss(0.035, 0.075, gx) * ss(0.035, 0.075, gy);
              } else {
                vec2 av = vec2(bayZ, hw.y - archSpringY);
                float ang = atan(av.y, av.x);
                float spoke = abs(fract(ang / (3.14159 / 8.0)) - 0.5);
                float ring = abs(length(av) - halfW * 0.48);
                mullion *= ss(0.04, 0.09, spoke) * ss(0.035, 0.075, ring);
              }
              // Bay 7 (first window) has broken wooden boards casting partial shadows
              if (bayIdx > 6.5 && hw.y < 4.2) {
                float board = step(0.45, fract(hw.y * 3.1));
                mullion *= mix(1.0, 0.15, board * 0.75);
              }
              // Subtle exterior coastal foliage dapple
              float dapple = 0.76 + 0.24 * vnoiseP(hw.zy * 1.45 + 2.3);
              lit = max(lit, winOpen * (0.22 + 0.78 * mullion) * dapple);
            }
          }
        }

        // 2. Intersect sun ray with the 4 jagged broken roof skylights (y ≈ 11.4)
        float tSky = (11.4 - lp.y) / SUN_LOCAL.y;
        if (tSky > 0.0) {
          vec3 hs = lp + SUN_LOCAL * tSky;
          // 4 broken skylight rectangles along the sunlit side of the barrel vault
          vec4 holes[4];
          holes[0] = vec4(-3.6, -10.0, 1.8, 2.2);
          holes[1] = vec4(-2.8,  -2.2, 2.1, 2.5);
          holes[2] = vec4(-3.4,   5.8, 1.7, 2.1);
          holes[3] = vec4( 2.4,  -6.0, 1.4, 1.9);
          for (int i = 0; i < 4; i++) {
            vec2 d = abs(hs.xz - holes[i].xy) / holes[i].zw;
            float n = (vnoiseP(hs.xz * 1.7 + float(i) * 3.1) - 0.5) * 0.35;
            float inside = (1.0 - ss(0.82, 1.05, max(d.x, d.y) + n));
            lit = max(lit, inside * 0.92);
          }
        }

        // 3. Soft sunlit bleed near open shallow East seaside doorway (lz > 15.6)
        float doorGlow = ss(13.5, 16.8, lp.z) * (1.0 - ss(3.2, 6.2, abs(lp.x + 1.5))) * (1.0 - ss(4.5, 6.5, lp.y));
        lit = max(lit, doorGlow * 0.75);

        // Shadowed under the North colonnade mezzanine ceiling (lx > 6.3, ly < 4.5)
        if (lp.x > 6.35 && lp.y < 4.45) {
          lit *= 0.28 + 0.72 * ss(8.8, 6.4, lp.x);
        }
        // Pool basin self-shadowing near the sunny south pool wall (lp.y < 0, lp.x < -1.0)
        if (lp.y < -0.05 && lp.x < -5.2 + (-lp.y) * 1.32 && abs(lp.z + 0.8) < 11.2) {
          float rimEdge = -5.2 + (-lp.y) * 1.32;
          lit *= ss(rimEdge - 0.35, rimEdge + 0.18, lp.x);
        }

        return clamp(lit, 0.0, 1.0);
      }

      void main() {
        vec3 p = vWPos;
        vec3 n = normalize(vNorm);
        vec3 lp = (uInvPoolMat * vec4(p, 1.0)).xyz;
        vec3 ln = normalize(mat3(uInvPoolMat) * n);
        float dist = length(uCamPos - p);

        // Base albedo from procedural PBR texture + seamless world-space stone/moss weathering!
        vec2 uvT = vUv * uUvScale;
        vec3 alb = uTint;
        if (uHasMap > 0.5) {
          vec3 tx = pow(texture(uAlbedoMap, uvT).rgb, vec3(2.2));
          alb *= tx;
        }
        float grime = fbmP(lp.xz * 0.28 + lp.y * 0.22);
        float grimeFine = fbmP((lp.xz + lp.y * 0.65) * 1.45);
        alb *= (0.72 + 0.48 * grime) * (0.86 + 0.26 * grimeFine);
        // Subtle coastal sea-spray moss along exterior waterline & damp masonry ledges
        float coastMoss = ss(1.4, -0.2, p.y) * ss(0.42, 0.78, grimeFine) * uExteriorOnly;
        alb = mix(alb, vec3(0.055, 0.105, 0.035), coastMoss * 0.62);
        // Damp vertical rain stain under exterior cornice
        float eaveStain = ss(7.2, 9.6, lp.y) * ss(0.45, 0.85, fbmP(vec2(lp.z * 0.6 + lp.x * 0.6, lp.y * 0.18))) * uExteriorOnly;
        alb *= (1.0 - eaveStain * 0.32);

        // Subtle micro surface roughness bump
        float b1 = fbmP((lp.xz + lp.y * 0.8) * 3.2);
        float b2 = fbmP((lp.xz - lp.y * 0.8) * 3.2 + vec2(0.12, 0.08));
        vec3 bn = normalize(n + vec3(b1 - b2, 0.0, (b2 - 0.5) * 0.5) * 0.22);
        vec3 bln = normalize(mat3(uInvPoolMat) * bn);

        // Underwater submerged seawall footings -> exact MEDIUM_GLSL ocean scattering & caustics!
        if (p.y < -0.06 && uExteriorOnly > 0.5) {
          vec3 caus = causRGB(p, dist);
          float ndlU = max(dot(bn, uSunDir), 0.0);
          vec3 colU = alb * (sunE(p) * (0.28 + 0.90 * ndlU) * (0.38 + 0.96 * caus) + amb(p, bn) + sideLight(p, bn) * 0.4);
          colU = fog(colU, p);
          fragColor = vec4(colU, 1.0);
          return;
        }

        // Direct golden sun + razor-sharp sunburst window/skylight light projection!
        float sunVis = evalAfterlightSun(lp);
        float ndl = max(dot(bln, SUN_LOCAL), 0.0);
        // Subtle architectural cavity AO (darker in upper vault corners & deep basin corners)
        float insideHall = (1.0 - uExteriorOnly) * ss(-9.8, -8.8, lp.x) * (1.0 - ss(16.5, 17.5, abs(lp.z)));
        float cornerAO = clamp(0.42 + 0.58 * (1.0 - 0.35 * ss(4.5, 9.6, lp.x)) * (0.68 + 0.32 * bln.y), 0.24, 1.0);
        float ao = mix(0.85, cornerAO, insideHall);

        // Warm interior bounce GI from the sunlit pool floor + deep moody Afterlight shadows!
        vec3 skyFill = mix(vec3(0.028, 0.042, 0.056), SKY_COOL * 0.58, bln.y * 0.5 + 0.5);
        vec3 warmBounce = vec3(0.18, 0.125, 0.068) * (0.42 + 0.58 * clamp(-bln.y * 0.5 + 0.5, 0.0, 1.0)) * insideHall;
        // Exterior gets crisp coastal sky fill
        vec3 ambCol = mix(
          mix(vec3(0.11, 0.15, 0.16), vec3(0.32, 0.54, 0.78), bn.y * 0.5 + 0.5),
          (skyFill * 0.58 + warmBounce * 0.68) * ao,
          insideHall
        );

        vec3 col = alb * (SUN_WARM * sunVis * (0.12 + 0.88 * ndl) + ambCol);

        // Specular & Wet Puddle Mirror Reflections (Iconic Afterlight Floor Sheen!)
        vec3 V = normalize(uCamPos - p);
        vec3 VL = normalize(mat3(uInvPoolMat) * V);
        vec3 HL = normalize(VL + SUN_LOCAL);
        float rough = uRough;

        if (uPuddleFloor > 0.5) {
          // Organic shallow rainwater & tidal seawater puddles across the central pool floor!
          float pNoise = fbmP(lp.xz * 0.28 + vec2(1.7, -0.9));
          float centerBias = (1.0 - ss(1.5, 5.1, abs(lp.x))) * (1.0 - ss(4.0, 10.6, abs(lp.z + 1.0)));
          float puddle = ss(0.38, 0.54, pNoise * 0.75 + centerBias * 0.42);
          // Darken wet tiles slightly & make puddle glass-smooth!
          alb *= mix(1.0, 0.56, puddle);
          col *= mix(1.0, 0.58, puddle);
          rough = mix(uRough, 0.045, puddle);

          if (puddle > 0.02) {
            // Subtle ripple normal perturbation in puddles
            float rip = sin(lp.x * 11.0 + uTime * 1.4) * cos(lp.z * 9.0 - uTime * 1.1) * 0.006;
            vec3 rn = normalize(vec3(rip, 1.0, -rip));
            vec3 refl = reflect(-VL, rn);
            float fres = 0.04 + 0.92 * pow(1.0 - max(dot(rn, VL), 0.0), 4.0);
            // Analytically reflect the blazing golden arched sunburst windows & ceiling skylights!
            vec3 envRefl = vec3(0.06, 0.08, 0.10);
            if (refl.x < -0.02) {
              float tr = (-9.6 - lp.x) / refl.x;
              if (tr > 0.0) {
                vec3 hw = lp + refl * tr;
                if (abs(hw.z) < 16.0 && hw.y > 1.8 && hw.y < 8.6) {
                  float bIdx = floor((hw.z + 16.0) / 4.0);
                  float bZ = hw.z - (-14.0 + bIdx * 4.0);
                  float wOpen = (1.0 - ss(1.42, 1.54, abs(bZ))) * ss(1.9, 2.1, hw.y);
                  if (hw.y > 6.65) wOpen *= (1.0 - ss(1.42, 1.54, length(vec2(bZ, hw.y - 6.65))));
                  float bar = ss(0.04, 0.10, abs(fract((bZ + 1.48) / 0.59) - 0.5)) * ss(0.04, 0.10, abs(fract((hw.y - 1.95) / 0.78) - 0.5));
                  envRefl = mix(envRefl, vec3(1.95, 1.62, 1.15) * (0.35 + 0.65 * bar), wOpen);
                }
              }
            }
            if (refl.y > 0.12) {
              float ts = (11.4 - lp.y) / refl.y;
              vec3 hs = lp + refl * ts;
              float skyPatch = ss(0.58, 0.78, vnoiseP(hs.xz * 0.35)) * (1.0 - ss(3.0, 7.5, abs(hs.x + 2.5)));
              envRefl = mix(envRefl, vec3(1.15, 1.38, 1.58), skyPatch * 0.65);
            }
            col = mix(col, envRefl, puddle * fres * 0.88);
          }
        }

        float specPow = mix(180.0, 14.0, rough * rough);
        float specStr = mix(0.45, 0.04, rough) * (1.0 + uMetal * 1.4);
        col += SUN_WARM * sunVis * pow(max(dot(bln, HL), 0.0), specPow) * specStr;

        // Interactive Afterlight Flashlight Beam (Key F)
        if (uTorchOn > 0.5) {
          vec3 toP = p - uCamPos;
          float td = length(toP);
          vec3 tDir = toP / max(td, 1e-4);
          float spotCos = dot(tDir, normalize(uCamFwd));
          float cone = ss(0.84, 0.965, spotCos);
          float core = ss(0.955, 0.996, spotCos) * 0.85;
          float atten = 1.0 / (1.0 + 0.018 * td * td);
          float ndlT = max(dot(bn, -tDir), 0.0);
          vec3 torchCol = vec3(2.8, 2.38, 1.82) * (cone + core) * atten;
          col += alb * torchCol * (0.25 + 0.75 * ndlT);
          vec3 HT = normalize(V - tDir);
          col += torchCol * pow(max(dot(bn, HT), 0.0), specPow) * specStr * 0.65;
        }

        // Subtle golden dusty air scatter inside the hall
        float airDust = insideHall * (1.0 - exp(-dist * 0.016)) * 0.32;
        col = mix(col, vec3(0.42, 0.34, 0.22), airDust);

        // Match coastal sky aerial horizon perspective when viewed from afar over the ocean
        vec3 viewDir = normalize(p - uCamPos);
        vec3 skyHorizon = mix(vec3(0.18, 0.52, 0.86), vec3(0.045, 0.24, 0.68), ss(0.0, 0.18, max(viewDir.y, 0.0)));
        float farHaze = clamp((1.0 - exp(-dist * 0.0020)) * 0.68 + ss(460.0, 880.0, dist) * 0.96, 0.0, 1.0);
        col = mix(col, skyHorizon, farHaze * (1.0 - insideHall * 0.85));

        if (uCamPos.y < uWaveHeight - 0.05) {
          col = fog(col, p);
        }

        fragColor = vec4(col, 1.0);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);
  return mat;
}

// ============================================================================
// 3. Architectural Geometry Helpers
// ============================================================================
function addBox(parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}

function addCyl(parent, rt, rb, h, segs, x, y, z, mat, rx = 0, ry = 0, rz = 0) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
  mesh.position.set(x, y, z);
  if (rx || ry || rz) mesh.rotation.set(rx, ry, rz);
  parent.add(mesh);
  return mesh;
}

function buildArchedWallBay(bayWidth, baseH, springY, archR, topY, thickness, mat) {
  // Extruded masonry arch spandrel from springY to topY with clean semicircular cutout!
  const shape = new THREE.Shape();
  const hw = bayWidth * 0.5;
  shape.moveTo(-hw, springY);
  shape.lineTo(-hw, topY);
  shape.lineTo(hw, topY);
  shape.lineTo(hw, springY);
  shape.lineTo(archR, springY);
  // Semicircular arch cutout from +archR -> -archR
  const segs = 16;
  for (let i = 1; i <= segs; i++) {
    const a = (i / segs) * Math.PI;
    shape.lineTo(Math.cos(a) * archR, springY + Math.sin(a) * archR);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.translate(0, 0, -thickness * 0.5);
  // Rotate so shape width runs along local Z and extrusion thickness along local X
  geo.rotateY(Math.PI * 0.5);
  return new THREE.Mesh(geo, mat);
}

// ============================================================================
// 4. Volumetric Golden Sunbeams + 1,800 GPU Sunlit Dust Motes
// ============================================================================
function buildVolumetricSunbeams(sharedUniforms, poolGroup) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {},
    vertexShader: /* glsl */ `
      out vec2 vUv;
      out vec3 vWPos;
      out vec3 vNorm;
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
      ${MEDIUM_GLSL}
      in vec2 vUv;
      in vec3 vWPos;
      in vec3 vNorm;
      layout(location = 0) out vec4 fragColor;
      void main() {
        if (uCamPos.y < -0.2) discard;
        vec3 V = normalize(uCamPos - vWPos);
        // Edge-softening Fresnel so crossed planes look purely volumetric (zero hard card edges!)
        float facing = pow(abs(dot(normalize(vNorm), V)), 0.75);
        float along = (1.0 - vUv.y) * ss(0.0, 0.14, vUv.y);
        float across = sin(vUv.x * 3.14159);
        across = pow(max(across, 0.0), 1.45);
        // Subtle moving dust-mote shimmer streaks inside the sunbeams
        float streak = 0.72 + 0.28 * sin(vUv.x * 24.0 + sin(uTime * 0.35 + vUv.y * 5.0));
        float distFade = 1.0 - ss(55.0, 125.0, length(uCamPos - vWPos));
        float alpha = facing * along * across * streak * distFade * 0.145;
        if (alpha < 0.002) discard;
        vec3 beamCol = mix(vec3(1.22, 0.88, 0.44), vec3(1.45, 1.18, 0.76), vUv.y);
        fragColor = vec4(beamCol * alpha, alpha);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);

  const beamGroup = new THREE.Group();
  const beamGeo = new THREE.PlaneGeometry(2.75, 18.5, 1, 1);
  // Shift pivot to top of beam so it slants cleanly from window top down across the pool!
  beamGeo.translate(0, -9.25, 0);

  // Slanted golden sunbeams pouring through ALL 8 arched sunburst windows!
  const sunDir = new THREE.Vector3(0.72, -0.54, 0.43).normalize();
  const qBeam = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), sunDir);
  for (let i = 0; i < 8; i++) {
    const bz = -14.0 + i * 4.0;
    for (let k = 0; k < 2; k++) {
      const m = new THREE.Mesh(beamGeo, mat);
      m.position.set(-9.15, 7.15, bz);
      m.quaternion.copy(qBeam);
      m.rotateY((k === 0 ? 0.38 : -0.38));
      m.renderOrder = 16;
      beamGroup.add(m);
    }
  }
  // 3 skylight shafts slanting down from the broken barrel-vault roof holes
  const skyGeo = new THREE.PlaneGeometry(3.2, 14.5, 1, 1);
  skyGeo.translate(0, -7.25, 0);
  for (const [sx, sz] of [[-3.6, -10.0], [-2.8, -2.2], [-3.4, 5.8]]) {
    const m = new THREE.Mesh(skyGeo, mat);
    m.position.set(sx, 11.4, sz);
    m.quaternion.copy(qBeam);
    m.renderOrder = 16;
    beamGroup.add(m);
  }
  poolGroup.add(beamGroup);

  // 1,800 GPU-animated sunlit floating dust motes inside the pool hall!
  const MAX_MOTES = 1800;
  const pos = new Float32Array(MAX_MOTES * 3);
  const seed = new Float32Array(MAX_MOTES * 4);
  const rng = createRng(6219);
  for (let i = 0; i < MAX_MOTES; i++) {
    pos[i * 3 + 0] = -8.5 + rng() * 17.5;
    pos[i * 3 + 1] = -0.5 + rng() * 9.5;
    pos[i * 3 + 2] = -15.5 + rng() * 31.0;
    seed[i * 4 + 0] = rng();
    seed[i * 4 + 1] = rng();
    seed[i * 4 + 2] = rng();
    seed[i * 4 + 3] = 0.6 + rng() * 1.4;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  moteGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  moteGeo.setDrawRange(0, MAX_MOTES);

  const moteMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uMoteScale: { value: 380.0 },
    },
    vertexShader: /* glsl */ `
      in vec4 aSeed;
      uniform float uTime;
      uniform vec3 uCamPos;
      uniform float uMoteScale;
      out float vAlpha;
      void main() {
        vec3 lp = position;
        float t = uTime * (0.28 + 0.25 * aSeed.x);
        lp.x += sin(t + aSeed.y * 19.0) * 0.55;
        lp.y += cos(t * 0.8 + aSeed.z * 23.0) * 0.35;
        lp.z += sin(t * 0.65 + aSeed.x * 17.0) * 0.45;
        vec4 wp = modelMatrix * vec4(lp, 1.0);
        vec4 clip = projectionMatrix * viewMatrix * wp;
        gl_Position = clip;
        float dist = max(clip.w, 0.4);
        gl_PointSize = clamp((0.032 * aSeed.w * uMoteScale) / dist, 1.5, 6.5);
        // Brightest near the sunlit west/south window side!
        float sunZone = 1.0 - smoothstep(-2.0, 8.5, lp.x);
        float twinkle = 0.45 + 0.55 * sin(uTime * 2.2 + aSeed.y * 40.0);
        float nearVis = smoothstep(0.6, 2.4, dist) * (1.0 - smoothstep(26.0, 52.0, dist));
        vAlpha = (uCamPos.y < -0.2 ? 0.0 : 1.0) * nearVis * (0.18 + 0.82 * sunZone) * twinkle * 0.55;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in float vAlpha;
      layout(location = 0) out vec4 fragColor;
      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float a = pow(1.0 - r2, 2.0) * vAlpha;
        fragColor = vec4(vec3(1.25, 1.04, 0.68) * a, a);
      }
    `,
  });
  attachSharedUniforms(moteMat, sharedUniforms);
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.frustumCulled = false;
  motes.renderOrder = 17;
  poolGroup.add(motes);

  return { beamGeo, skyGeo, mat, moteGeo, moteMat, maxMotes: MAX_MOTES };
}

// ============================================================================
// 5. Main Assembly — Complete Afterlight · Piscine des Ormes Coastal Pavilion
// ============================================================================
export function compilePiscineDesOrmes(sharedUniforms) {
  const root = new THREE.Group();
  root.name = 'AfterlightPiscineDesOrmes';
  root.position.set(PISCINE_TRANSFORM.x, PISCINE_TRANSFORM.y, PISCINE_TRANSFORM.z);
  root.rotation.y = PISCINE_TRANSFORM.rotY;
  root.updateMatrixWorld(true);

  const invPoolMat = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const torchUniform = { value: 0.0 };

  // Procedural Canvas PBR Textures
  const tileWallTex = createPoolWallTileTexture();
  const tileFloorTex = createPoolFloorTileTexture();
  const plasterTex = createPlasterWallTexture();
  const deckTex = createStoneDeckTexture();
  const dolphinTex = createDolphinMuralTexture();
  const friezeTex = createArtDecoFriezeTexture();
  const signVestTex = createSignTexture('VESTIAIRES');
  const signDouchTex = createSignTexture('DOUCHES');
  const signPetitTex = createSignTexture('PETIT BAIN');
  const signDefTex = createSignTexture('DÉFENSE DE PLONGER', '#d8cfc0', '#843426', '#74281e');

  // Shared Afterlight PBR Materials
  const mkMat = (opts) => createAfterlightMaterial(sharedUniforms, { ...opts, invPoolMat, torchUniform });

  const wallTileMat = mkMat({ map: tileWallTex, tint: [1.0, 1.0, 1.0], uvScale: [3.2, 1.0], roughness: 0.34 });
  const floorTileMat = mkMat({ map: tileFloorTex, tint: [1.02, 1.0, 0.96], uvScale: [4.2, 7.6], roughness: 0.36, puddleFloor: true });
  const laneStripeMat = mkMat({ tint: [0.06, 0.14, 0.22], roughness: 0.26, puddleFloor: true });
  const copingMat = mkMat({ map: deckTex, tint: [1.18, 1.15, 1.08], uvScale: [2.0, 2.0], roughness: 0.48 });
  const deckMat = mkMat({ map: deckTex, tint: [0.94, 0.90, 0.82], uvScale: [4.5, 6.5], roughness: 0.68 });
  const plasterMat = mkMat({ map: plasterTex, tint: [0.96, 0.92, 0.84], uvScale: [2.5, 2.0], roughness: 0.84, doubleSide: true });
  const exteriorStoneMat = mkMat({ map: plasterTex, tint: [0.88, 0.85, 0.78], uvScale: [3.0, 2.2], roughness: 0.82, exteriorOnly: true });
  const vaultMat = mkMat({ map: plasterTex, tint: [0.46, 0.44, 0.40], uvScale: [4.0, 3.0], roughness: 0.90, doubleSide: true });
  const ironMat = mkMat({ tint: [0.09, 0.095, 0.10], roughness: 0.55, metalness: 0.65 });
  const darkRecessMat = mkMat({ tint: [0.025, 0.028, 0.032], roughness: 0.96 });
  const rustRailMat = mkMat({ tint: [0.58, 0.36, 0.20], roughness: 0.38, metalness: 0.58 });
  const concreteMat = mkMat({ map: plasterTex, tint: [0.80, 0.78, 0.72], uvScale: [1.5, 1.5], roughness: 0.76 });
  const woodMat = mkMat({ tint: [0.40, 0.24, 0.13], roughness: 0.84 });
  const bagRedMat = mkMat({ tint: [0.58, 0.14, 0.10], roughness: 0.76 });
  const lifeBuoyMat = mkMat({ tint: [0.94, 0.29, 0.11], roughness: 0.44 });
  const vineMat = mkMat({ tint: [0.13, 0.32, 0.06], roughness: 0.76, doubleSide: true });
  const muralMat = mkMat({ map: dolphinTex, tint: [1.06, 1.0, 0.92], uvScale: [1, 1], roughness: 0.72 });
  const friezeMat = mkMat({ map: friezeTex, tint: [1.0, 0.98, 0.92], uvScale: [6.0, 1.0], roughness: 0.68 });

  // --------------------------------------------------------------------------
  // A. Massive Coastal Seawall Foundation & Sunlit Seaside Promenade Terrace
  //    (Hollow under the recessed 22m × 10.4m pool basin so tiles & water show!)
  // --------------------------------------------------------------------------
  // Solid lower bedrock plinth strictly BELOW the deep pool floor (top at y = -2.65m!)
  addBox(root, 27.0, 3.6, 39.2, -1.2, -4.45, 0.0, exteriorStoneMat);
  // 4 Perimeter Seawall Retaining Skirts strictly OUTSIDE lx ∈ [-5.2, +5.2], lz ∈ [-11.8, +10.2]!
  addBox(root, 9.4, 2.55, 39.2, -9.95, -1.42, 0.0, exteriorStoneMat); // South seaside skirt (lx = -14.65..-5.25)
  addBox(root, 6.6, 2.55, 39.2, 8.55, -1.42, 0.0, exteriorStoneMat);  // North inland skirt (lx = +5.25..+11.85)
  addBox(root, 10.6, 2.55, 9.4, 0.0, -1.42, 14.95, exteriorStoneMat); // East shallow end skirt (lz = +10.25..+19.65)
  addBox(root, 10.6, 2.55, 7.8, 0.0, -1.42, -15.75, exteriorStoneMat);// West deep end skirt (lz = -19.65..-11.85)
  // Broad seaside promenade walkway along the sunny South arched windows (lx = -9.6..-14.4)
  addBox(root, 5.0, 0.45, 39.2, -12.1, -0.18, 0.0, exteriorStoneMat);
  // Weathered low coastal stone parapet along the ocean promenade (with wide open stair gap in middle!)
  addBox(root, 0.65, 0.95, 13.5, -14.2, 0.48, -12.6, exteriorStoneMat);
  addBox(root, 0.65, 0.95, 13.5, -14.2, 0.48, 12.6, exteriorStoneMat);
  // Broad weathered stone coastal stairs descending straight from promenade into the turquoise bay!
  for (let s = 0; s < 10; s++) {
    addBox(root, 1.05, 0.44, 11.2, -14.6 - s * 0.78, -0.22 - s * 0.36, 0.0, exteriorStoneMat);
  }
  // Seaside stone retaining terrace flanks on East & West ends
  addBox(root, 22.0, 0.5, 3.6, 0.0, -0.2, 18.6, exteriorStoneMat);
  addBox(root, 22.0, 0.5, 3.6, 0.0, -0.2, -18.6, exteriorStoneMat);

  // --------------------------------------------------------------------------
  // B. Interior Pool Surround Deck (Leaving Recessed 22m × 10.4m Basin Open!)
  // --------------------------------------------------------------------------
  // Basin spans lx ∈ [-5.2, +5.2], lz ∈ [-11.8, +10.2]
  // South (window-side) deck strip: lx ∈ [-9.6, -5.2]
  addBox(root, 4.4, 0.36, 33.8, -7.4, -0.18, 0.0, deckMat);
  // North (colonnade-side) deck strip: lx ∈ [+5.2, +10.4]
  addBox(root, 5.2, 0.36, 33.8, 7.8, -0.18, 0.0, deckMat);
  // East (shallow entrance) broad deck: lz ∈ [+10.2, +16.9]
  addBox(root, 10.6, 0.36, 6.7, 0.0, -0.18, 13.55, deckMat);
  // West (deep diving-tower) deck: lz ∈ [-16.9, -11.8]
  addBox(root, 10.6, 0.36, 5.1, 0.0, -0.18, -14.35, deckMat);

  // White porcelain bullnose coping stones framing the entire pool perimeter
  addBox(root, 0.48, 0.14, 22.6, -5.36, 0.04, -0.8, copingMat);
  addBox(root, 0.48, 0.14, 22.6, 5.36, 0.04, -0.8, copingMat);
  addBox(root, 11.2, 0.14, 0.48, 0.0, 0.04, 10.36, copingMat);
  addBox(root, 11.2, 0.14, 0.48, 0.0, 0.04, -11.96, copingMat);

  // --------------------------------------------------------------------------
  // C. Recessed Tiled Swimming Pool Basin (Sloped Floor + Lanes + Puddles + Stairs)
  // --------------------------------------------------------------------------
  // Sloped tiled floor: y = -1.05 at shallow end (lz = +10.2) -> y = -2.35 at deep end (lz = -11.8)
  const floorGeo = new THREE.PlaneGeometry(10.4, 22.0, 12, 24);
  floorGeo.rotateX(-Math.PI * 0.5);
  const flPos = floorGeo.attributes.position;
  for (let i = 0; i < flPos.count; i++) {
    const z = flPos.getZ(i) - 0.8; // [-11.8 .. +10.2]
    const tDeep = THREE.MathUtils.clamp((10.2 - z) / 22.0, 0, 1);
    const y = -1.05 - Math.pow(tDeep, 1.35) * 1.32;
    flPos.setZ(i, z);
    flPos.setY(i, y);
  }
  floorGeo.computeVertexNormals();
  const floorMesh = new THREE.Mesh(floorGeo, floorTileMat);
  root.add(floorMesh);

  // 3 Dark-Navy Racing Lane Stripes + T-End Turn Marks along the sloped floor
  for (const laneX of [-2.8, 0.0, 2.8]) {
    const stripeGeo = new THREE.PlaneGeometry(0.26, 18.6, 1, 20);
    stripeGeo.rotateX(-Math.PI * 0.5);
    const sp = stripeGeo.attributes.position;
    for (let i = 0; i < sp.count; i++) {
      const z = sp.getZ(i) - 0.8;
      const tDeep = THREE.MathUtils.clamp((10.2 - z) / 22.0, 0, 1);
      sp.setZ(i, z);
      sp.setY(i, -1.035 - Math.pow(tDeep, 1.35) * 1.32);
    }
    stripeGeo.computeVertexNormals();
    const sm = new THREE.Mesh(stripeGeo, laneStripeMat);
    sm.position.x = laneX;
    root.add(sm);
    // Cross-T turn markers at shallow & deep ends
    addBox(root, 1.15, 0.025, 0.24, laneX, -1.10, 8.5, laneStripeMat);
    addBox(root, 1.15, 0.025, 0.24, laneX, -2.27, -10.1, laneStripeMat);
  }

  // 4 Vertical Tiled Pool Basin Walls
  addBox(root, 0.30, 2.65, 22.1, -5.25, -1.30, -0.8, wallTileMat);
  addBox(root, 0.30, 2.65, 22.1, 5.25, -1.30, -0.8, wallTileMat);
  addBox(root, 10.6, 1.25, 0.30, 0.0, -0.60, 10.25, wallTileMat);
  addBox(root, 10.6, 2.65, 0.30, 0.0, -1.30, -11.85, wallTileMat);

  // Wide Tiled Shallow Entry Steps descending from lz = +10.2 into the pool!
  for (let st = 0; st < 4; st++) {
    const stepD = 0.42;
    const stepH = 0.24;
    addBox(
      root,
      5.2,
      stepH * (4 - st),
      stepD,
      0.0,
      -1.08 + stepH * (4 - st) * 0.5,
      10.0 - st * stepD,
      copingMat
    );
  }

  // Deeper Emerald Rainwater / Tidal Seawater Pool shimmering in the deep end (y = -1.78m!)
  const deepWaterMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uInvPoolMat: { value: invPoolMat },
    },
    vertexShader: /* glsl */ `
      out vec3 vWPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      uniform mat4 uInvPoolMat;
      in vec3 vWPos;
      layout(location = 0) out vec4 fragColor;
      void main() {
        vec3 lp = (uInvPoolMat * vec4(vWPos, 1.0)).xyz;
        float t = uTime;
        vec2 n2 = vec2(
          sin(lp.x * 4.5 + t * 1.1) * cos(lp.z * 3.8 - t * 0.9),
          cos(lp.x * 3.2 - t * 0.8) * sin(lp.z * 5.1 + t * 1.2)
        ) * 0.014;
        vec3 wn = normalize(vec3(n2.x, 1.0, n2.y));
        vec3 V = normalize(uCamPos - vWPos);
        vec3 VL = normalize(mat3(uInvPoolMat) * V);
        float fres = 0.06 + 0.90 * pow(1.0 - max(dot(wn, VL), 0.0), 4.0);
        vec3 refl = reflect(-VL, wn);
        vec3 env = vec3(0.06, 0.14, 0.13);
        if (refl.x < -0.02) {
          float tr = (-9.6 - lp.x) / refl.x;
          vec3 hw = lp + refl * tr;
          if (abs(hw.z) < 16.0 && hw.y > 1.8 && hw.y < 8.5) {
            float bIdx = floor((hw.z + 16.0) / 4.0);
            float bZ = hw.z - (-14.0 + bIdx * 4.0);
            float wOpen = (1.0 - ss(1.42, 1.54, abs(bZ))) * ss(1.9, 2.1, hw.y);
            env = mix(env, vec3(1.55, 1.25, 0.88), wOpen * 0.85);
          }
        }
        vec3 body = vec3(0.035, 0.115, 0.105);
        vec3 col = mix(body, env, fres);
        float edgeFade = ss(-3.4, -5.8, lp.z);
        fragColor = vec4(col, clamp(0.42 + fres * 0.52, 0.0, 0.92) * edgeFade);
      }
    `,
  });
  attachSharedUniforms(deepWaterMat, sharedUniforms);
  const deepWaterGeo = new THREE.PlaneGeometry(10.2, 8.6);
  deepWaterGeo.rotateX(-Math.PI * 0.5);
  const deepWaterMesh = new THREE.Mesh(deepWaterGeo, deepWaterMat);
  deepWaterMesh.position.set(0.0, -1.78, -7.5);
  deepWaterMesh.renderOrder = 12;
  root.add(deepWaterMesh);

  // Curved Rusted Chrome Handrails descending the shallow entry stairs (signature foreground of 11_view_start.png!)
  for (const hx of [-2.45, 2.45]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hx, 0.0, 10.65),
      new THREE.Vector3(hx, 0.92, 10.62),
      new THREE.Vector3(hx, 0.90, 9.85),
      new THREE.Vector3(hx, 0.18, 8.55),
      new THREE.Vector3(hx, -1.08, 8.50),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.036, 8, false), rustRailMat));
  }

  // 4 Vertical Rusted Pool Ladders along the South & North pool walls
  const addPoolLadder = (sideX, zPos) => {
    const sgn = sideX < 0 ? 1 : -1; // points inward into pool
    for (const dz of [-0.26, 0.26]) {
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sideX - sgn * 0.35, 0.0, zPos + dz),
        new THREE.Vector3(sideX - sgn * 0.35, 0.85, zPos + dz),
        new THREE.Vector3(sideX + sgn * 0.12, 0.85, zPos + dz),
        new THREE.Vector3(sideX + sgn * 0.14, -1.55, zPos + dz),
      ]);
      root.add(new THREE.Mesh(new THREE.TubeGeometry(c, 18, 0.028, 8, false), rustRailMat));
    }
    for (let r = 0; r < 5; r++) {
      addBox(root, 0.04, 0.03, 0.52, sideX + sgn * 0.14, -0.18 - r * 0.32, zPos, rustRailMat);
    }
  };
  addPoolLadder(-5.18, 4.2);
  addPoolLadder(-5.18, -7.8);
  addPoolLadder(5.18, 4.2);
  addPoolLadder(5.18, -7.8);

  // --------------------------------------------------------------------------
  // D. South Seaside Façade (lx = -9.6) — 8 Towering Arched Sunburst Windows!
  // --------------------------------------------------------------------------
  // Lower stone wainscot wall beneath the windows (with open coastal walkthrough gap at bay #7 / East end!)
  addBox(root, 0.72, 2.0, 28.2, -9.6, 1.0, -2.1, plasterMat);
  // 9 Monumental Stone Pilasters separating the 8 arched bays
  for (let i = 0; i <= 8; i++) {
    const pz = -16.0 + i * 4.0;
    addBox(root, 0.92, 9.2, 1.02, -9.6, 4.6, pz, plasterMat);
    // Molded pilaster capital & plinth
    addBox(root, 1.12, 0.36, 1.24, -9.6, 8.95, pz, concreteMat);
    addBox(root, 1.08, 0.42, 1.18, -9.6, 0.21, pz, concreteMat);
  }
  // Upper entablature cornice above the 8 arched windows
  addBox(root, 1.05, 0.65, 34.4, -9.6, 9.35, 0.0, concreteMat);

  // Semi-transparent weathered dusty glass material (with open shattered bays!)
  const glassMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {},
    vertexShader: /* glsl */ `
      out vec2 vUv;
      out vec3 vWPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      in vec2 vUv;
      in vec3 vWPos;
      layout(location = 0) out vec4 fragColor;
      void main() {
        // Align 1:1 with the 5x6 iron window mullion grid!
        vec2 cell = floor(vUv * vec2(5.0, 6.0));
        float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
        // ~45% of panes shattered/open so crystal blue sky & ocean show cleanly through!
        if (h < 0.45) discard;
        // Subtle translucent sunlit dusty vintage glass (never opaque white boxes!)
        vec2 f = fract(vUv * vec2(5.0, 6.0));
        float rimDust = ss(0.32, 0.50, max(abs(f.x - 0.5), abs(f.y - 0.5)));
        vec3 col = mix(vec3(1.05, 0.94, 0.74), vec3(0.75, 0.84, 0.88), vUv.y);
        fragColor = vec4(col, 0.06 + 0.14 * rimDust + 0.06 * (1.0 - vUv.y));
      }
    `,
  });
  attachSharedUniforms(glassMat, sharedUniforms);

  for (let i = 0; i < 8; i++) {
    const bz = -14.0 + i * 4.0;
    // Extruded semicircular masonry arch spandrel
    const spandrel = buildArchedWallBay(4.0, 2.0, 6.65, 1.48, 9.15, 0.72, plasterMat);
    spandrel.position.set(-9.6, 0, bz);
    root.add(spandrel);

    // Window sill ledge
    if (i < 7) {
      addBox(root, 0.96, 0.16, 3.15, -9.6, 2.02, bz, concreteMat);
    }

    // Iron frame perimeter + fine rectangular mullion grid (leave bay #7 lower half open as coastal entrance!)
    const gridBottom = i === 7 ? 4.35 : 2.08;
    for (let gx = -2; gx <= 2; gx++) {
      addBox(root, 0.06, 6.65 - gridBottom, 0.045, -9.6, (6.65 + gridBottom) * 0.5, bz + gx * 0.59, ironMat);
    }
    for (let gy = 0; gy <= 6; gy++) {
      const yRow = 2.08 + gy * 0.76;
      if (yRow < gridBottom) continue;
      addBox(root, 0.06, 0.045, 2.98, -9.6, yRow, bz, ironMat);
    }

    // Iconic Semicircular Radial Sunburst Fanlight Spokes!
    for (let sp = 1; sp <= 7; sp++) {
      const ang = (sp / 8) * Math.PI;
      const len = 1.46;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.055, len, 0.042), ironMat);
      spoke.position.set(-9.6, 6.65 + Math.sin(ang) * len * 0.5, bz + Math.cos(ang) * len * 0.5);
      spoke.rotation.x = -(Math.PI * 0.5 - ang);
      root.add(spoke);
    }
    // Inner semicircular sunburst iron ring (Torus half-arc)
    const innerArcGeo = new THREE.TorusGeometry(0.74, 0.032, 6, 18, Math.PI);
    innerArcGeo.rotateY(Math.PI * 0.5);
    const innerArc = new THREE.Mesh(innerArcGeo, ironMat);
    innerArc.position.set(-9.6, 6.65, bz);
    root.add(innerArc);
    const outerArcGeo = new THREE.TorusGeometry(1.48, 0.045, 6, 22, Math.PI);
    outerArcGeo.rotateY(Math.PI * 0.5);
    const outerArc = new THREE.Mesh(outerArcGeo, ironMat);
    outerArc.position.set(-9.6, 6.65, bz);
    root.add(outerArc);

    // Translucent weathered glass pane sheet (skip bay #7 walk-through!)
    if (i < 7) {
      const gp = new THREE.Mesh(new THREE.PlaneGeometry(2.94, 4.55), glassMat);
      gp.rotation.y = Math.PI * 0.5;
      gp.position.set(-9.6, 4.35, bz);
      root.add(gp);
    }

    // Weathered boarded wooden planks on bay #6 (like 14_look_left.png!)
    if (i === 6) {
      for (let b = 0; b < 5; b++) {
        addBox(root, 0.07, 0.26, 2.92, -9.35, 2.42 + b * 0.38, bz, woodMat, (b % 2 - 0.5) * 0.04, 0, 0);
      }
    }
  }

  // --------------------------------------------------------------------------
  // E. North Inland Façade (lx = +6.6..+10.4) — Two-Story Arched Colonnade & Mezzanine!
  // --------------------------------------------------------------------------
  // Rear interior changing-room wall (lx = +10.2)
  addBox(root, 0.72, 9.6, 34.0, 10.2, 4.8, 0.0, plasterMat);
  // Mezzanine balcony floor slab (y = 4.65m, lx = 6.5..10.2)
  addBox(root, 3.8, 0.42, 33.6, 8.35, 4.65, 0.0, concreteMat);
  // Sculpted Art-Deco wave-scroll frieze fascia along the mezzanine edge!
  addBox(root, 0.22, 0.62, 33.4, 6.45, 4.68, 0.0, friezeMat);
  // Upper mezzanine wrought-iron balustrade (y = 4.9..6.0m)
  addBox(root, 0.08, 0.08, 33.4, 6.52, 5.92, 0.0, ironMat);
  addBox(root, 0.08, 0.08, 33.4, 6.52, 5.02, 0.0, ironMat);
  for (let b = -16.0; b <= 16.0; b += 0.65) {
    addBox(root, 0.045, 0.92, 0.045, 6.52, 5.47, b, ironMat);
  }
  // 9 Monumental Ground-Floor & Upper Colonnade Columns + Semicircular Arches
  for (let i = 0; i <= 8; i++) {
    const cz = -16.0 + i * 4.0;
    // Lower column (ground to mezzanine)
    addBox(root, 0.76, 4.45, 0.76, 6.65, 2.22, cz, plasterMat);
    addBox(root, 0.96, 0.30, 0.96, 6.65, 4.30, cz, concreteMat);
    addBox(root, 0.94, 0.34, 0.94, 6.65, 0.17, cz, concreteMat);
    // Upper gallery column (mezzanine to vault)
    addBox(root, 0.58, 4.55, 0.58, 6.65, 7.05, cz, plasterMat);
    addBox(root, 0.76, 0.28, 0.76, 6.65, 9.15, cz, concreteMat);
    if (i < 8) {
      const arch = buildArchedWallBay(4.0, 0.0, 3.15, 1.56, 4.55, 0.55, plasterMat);
      arch.position.set(6.65, 0, cz + 2.0);
      root.add(arch);
      const upperArch = buildArchedWallBay(4.0, 4.65, 7.65, 1.56, 9.35, 0.45, plasterMat);
      upperArch.position.set(6.65, 0, cz + 2.0);
      root.add(upperArch);
    }
  }
  // Changing-room dark recessed doorways + stone architrave frames + vintage enamel signs!
  for (const dz of [-4.0, 4.0]) {
    addBox(root, 0.22, 2.75, 1.85, 9.84, 1.38, dz, darkRecessMat);
    addBox(root, 0.32, 0.22, 2.25, 9.76, 2.82, dz, concreteMat);
    addBox(root, 0.32, 2.85, 0.22, 9.76, 1.42, dz - 1.02, concreteMat);
    addBox(root, 0.32, 2.85, 0.22, 9.76, 1.42, dz + 1.02, concreteMat);
  }
  const addEnamelSign = (tex, x, y, z, w, h, ry) => {
    const sm = mkMat({ map: tex, tint: [1.0, 1.0, 1.0], roughness: 0.45 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sm);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    root.add(m);
  };
  addEnamelSign(signVestTex, 9.78, 3.12, 4.0, 1.65, 0.52, -Math.PI * 0.5);
  addEnamelSign(signDouchTex, 9.78, 3.12, -4.0, 1.50, 0.48, -Math.PI * 0.5);
  addEnamelSign(signPetitTex, -7.8, 3.25, 16.42, 1.55, 0.48, Math.PI);
  addEnamelSign(signDefTex, -5.2, 2.65, 16.42, 1.45, 0.56, Math.PI);

  // Diagonal Concrete & Iron Mezzanine Staircase along the East-North arcade (matching 13_look_right.png!)
  for (let st = 0; st < 16; st++) {
    const f = st / 15;
    addBox(root, 1.65, 0.24, 0.42, 8.75, 0.25 + f * 4.35, 14.5 - f * 5.8, concreteMat);
  }
  // Staircase diagonal railing
  const stairRailCurve = new THREE.LineCurve3(
    new THREE.Vector3(7.92, 1.15, 14.5),
    new THREE.Vector3(7.92, 5.55, 8.7)
  );
  root.add(new THREE.Mesh(new THREE.TubeGeometry(stairRailCurve, 8, 0.035, 6, false), ironMat));

  // --------------------------------------------------------------------------
  // F. Sculpted Arched Barrel-Vault End Gables (West = Dolphin Mural + Oculus, East = Portal!)
  // --------------------------------------------------------------------------
  const buildBarrelGableWall = (zPos, portalOpen = false) => {
    const shape = new THREE.Shape();
    const vRad = 11.45;
    const vCY = 1.45;
    const vSpan = 1.84;
    shape.moveTo(-9.75, 0.0);
    shape.lineTo(-9.75, 8.95);
    // Curve cleanly along the barrel-vault arch roofline (ZERO boxy square corners sticking out!)
    const gSegs = 24;
    for (let i = 0; i <= gSegs; i++) {
      const fa = i / gSegs;
      const ang = Math.PI * 0.5 + (0.5 - fa) * vSpan;
      shape.lineTo(0.3 + Math.cos(ang) * vRad, vCY + Math.sin(ang) * vRad);
    }
    shape.lineTo(10.35, 8.95);
    shape.lineTo(10.35, 0.0);
    if (portalOpen) {
      // Wide open arched seaside entry portal on the East end so player can walk/fly straight inside!
      shape.lineTo(3.4, 0.0);
      shape.lineTo(3.4, 4.1);
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI;
        shape.lineTo(0.4 + Math.cos(a) * 3.0, 4.1 + Math.sin(a) * 2.2);
      }
      shape.lineTo(-2.6, 0.0);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.74, bevelEnabled: false });
    geo.translate(0, 0, -0.37);
    const mesh = new THREE.Mesh(geo, plasterMat);
    mesh.position.set(0, 0, zPos);
    root.add(mesh);

    // Classical Belle-Époque exterior architectural trim: corner pilasters, belt courses & decorative stone molding!
    const extSign = zPos < 0 ? -1 : 1;
    const fz = zPos + extSign * 0.42;
    for (const px of [-9.5, -4.6, 4.9, 10.0]) {
      addBox(root, 0.95, 9.1, 0.36, px, 4.55, fz, exteriorStoneMat);
    }
    addBox(root, 20.6, 0.42, 0.46, 0.3, 4.65, fz, exteriorStoneMat); // mid belt course
    addBox(root, 20.6, 0.52, 0.52, 0.3, 9.05, fz, exteriorStoneMat); // upper cornice band
    if (!portalOpen) {
      // Decorative circular Art-Deco rose/oculus stone relief & dark arched blind niches on West waterfall-facing façade!
      const oculusRim = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.22, 10, 28), exteriorStoneMat);
      oculusRim.position.set(0.3, 10.65, fz + extSign * 0.1);
      root.add(oculusRim);
      const oculusDark = new THREE.Mesh(new THREE.CircleGeometry(1.38, 24), darkRecessMat);
      oculusDark.position.set(0.3, 10.65, fz + extSign * 0.04);
      oculusDark.rotation.y = Math.PI;
      root.add(oculusDark);
      for (let sp = 0; sp < 4; sp++) {
        addBox(root, 2.75, 0.08, 0.08, 0.3, 10.65, fz + extSign * 0.14, ironMat, 0, 0, (sp * Math.PI) / 4);
      }
      // 3 classical recessed arched masonry blind niches along West exterior wall
      for (const nx of [-7.0, 0.2, 7.4]) {
        addBox(root, 3.0, 3.4, 0.18, nx, 6.75, fz + extSign * 0.02, concreteMat);
        addBox(root, 2.5, 2.8, 0.12, nx, 6.75, fz + extSign * 0.09, darkRecessMat);
      }
    }
  };
  buildBarrelGableWall(-16.85, false);
  buildBarrelGableWall(16.85, true);

  // Grand Recessed Twin-Dolphin Rising-Sun Art-Deco Mosaic Mural (11.6m × 4.9m!)
  addBox(root, 12.1, 5.35, 0.22, -0.2, 6.55, -16.46, concreteMat);
  const muralMesh = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 4.85), muralMat);
  muralMesh.position.set(-0.2, 6.55, -16.33);
  root.add(muralMesh);
  // Deep shadowed arched exit passage beneath the mural
  addBox(root, 2.4, 2.9, 0.25, 3.8, 1.45, -16.42, darkRecessMat);
  addBox(root, 2.8, 0.26, 0.34, 3.8, 2.95, -16.36, concreteMat);

  // --------------------------------------------------------------------------
  // G. Barrel-Vaulted Roof + 9 Exposed Riveted Steel Arch Trusses + Broken Skylights!
  // --------------------------------------------------------------------------
  // Build barrel vault shell in strips leaving 4 jagged broken skylight openings!
  const vaultRadius = 11.4;
  const vaultCenterY = 1.45;
  const vaultSpanAngle = 1.84; // ~105° segmental barrel vault spanning lx ∈ [-9.6, +10.2]
  const vSegA = 20;
  const vSegZ = 18;
  const skylightHoles = [
    { x: -3.6, z: -10.0, rx: 1.9, rz: 2.3 },
    { x: -2.8, z: -2.2, rx: 2.2, rz: 2.6 },
    { x: -3.4, z: 5.8, rx: 1.8, rz: 2.2 },
    { x: 2.4, z: -6.0, rx: 1.5, rz: 2.0 },
  ];
  const vPos = [];
  const vUv = [];
  const vIdx = [];
  const vVertsX = vSegA + 1;
  for (let iz = 0; iz <= vSegZ; iz++) {
    const fz = iz / vSegZ;
    const z = -17.1 + fz * 34.2;
    for (let ia = 0; ia <= vSegA; ia++) {
      const fa = ia / vSegA;
      const ang = Math.PI * 0.5 + (0.5 - fa) * vaultSpanAngle;
      const x = 0.3 + Math.cos(ang) * vaultRadius;
      const y = vaultCenterY + Math.sin(ang) * vaultRadius;
      vPos.push(x, y, z);
      vUv.push(fa, fz);
    }
  }
  for (let iz = 0; iz < vSegZ; iz++) {
    for (let ia = 0; ia < vSegA; ia++) {
      const a = iz * vVertsX + ia;
      const b = a + 1;
      const c = a + vVertsX;
      const d = c + 1;
      // Check cell center against the 4 broken skylight holes
      const cx = (vPos[a * 3] + vPos[d * 3]) * 0.5;
      const cz = (vPos[a * 3 + 2] + vPos[d * 3 + 2]) * 0.5;
      let isHole = false;
      for (const h of skylightHoles) {
        if (Math.abs(cx - h.x) < h.rx && Math.abs(cz - h.z) < h.rz) {
          isHole = true;
          break;
        }
      }
      if (!isHole) {
        vIdx.push(a, c, b, b, c, d);
      }
    }
  }
  const vaultGeo = new THREE.BufferGeometry();
  vaultGeo.setAttribute('position', new THREE.Float32BufferAttribute(vPos, 3));
  vaultGeo.setAttribute('uv', new THREE.Float32BufferAttribute(vUv, 2));
  vaultGeo.setIndex(vIdx);
  vaultGeo.computeVertexNormals();
  root.add(new THREE.Mesh(vaultGeo, vaultMat));

  // 9 Exposed Riveted Dark-Steel Bowstring Arch Trusses + Hanging Industrial Pendant Lamps!
  for (let i = 0; i <= 8; i++) {
    const tz = -16.0 + i * 4.0;
    const upperPts = [];
    const lowerPts = [];
    for (let s = 0; s <= 12; s++) {
      const fa = s / 12;
      const ang = Math.PI * 0.5 + (0.5 - fa) * (vaultSpanAngle * 0.96);
      upperPts.push(new THREE.Vector3(0.3 + Math.cos(ang) * (vaultRadius - 0.16), vaultCenterY + Math.sin(ang) * (vaultRadius - 0.16), tz));
      lowerPts.push(new THREE.Vector3(0.3 + Math.cos(ang) * (vaultRadius - 1.15), vaultCenterY + Math.sin(ang) * (vaultRadius - 1.15), tz));
    }
    root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(upperPts), 18, 0.11, 5, false), ironMat));
    root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lowerPts), 18, 0.09, 5, false), ironMat));
    // Radial web struts connecting upper & lower truss chords
    for (let s = 1; s < 12; s += 2) {
      const strutCurve = new THREE.LineCurve3(lowerPts[s], upperPts[s]);
      root.add(new THREE.Mesh(new THREE.TubeGeometry(strutCurve, 1, 0.045, 4, false), ironMat));
    }
    // Hanging rusted industrial dome pendant lamps suspended from alternate trusses!
    if (i > 0 && i < 8 && i % 2 === 1) {
      for (const lx of [-2.8, 3.2]) {
        addCyl(root, 0.022, 0.022, 2.2, 5, lx, 10.6, tz, ironMat);
        addCyl(root, 0.12, 0.42, 0.28, 10, lx, 9.45, tz, ironMat);
      }
    }
  }
  // Longitudinal steel purlin beams
  for (const pAng of [-0.62, -0.28, 0.0, 0.28, 0.62]) {
    const a = Math.PI * 0.5 + pAng;
    const px = 0.3 + Math.cos(a) * (vaultRadius - 0.12);
    const py = vaultCenterY + Math.sin(a) * (vaultRadius - 0.12);
    addBox(root, 0.14, 0.18, 34.0, px, py, 0.0, ironMat);
  }

  // --------------------------------------------------------------------------
  // H. Hero Sculptural Two-Tier Art-Deco Concrete Diving Tower + 4 Starting Blocks!
  // --------------------------------------------------------------------------
  const towerZ = -13.4;
  // Flared sculptural Art-Deco fluted central pedestal
  addBox(root, 2.0, 0.45, 2.1, 0.0, 0.22, towerZ, concreteMat);
  addBox(root, 1.25, 2.45, 1.35, 0.0, 1.55, towerZ, concreteMat);
  addBox(root, 0.92, 2.15, 1.05, 0.0, 3.78, towerZ, concreteMat);
  // Tier-1 Sweeping Cantilevered Curved Art-Deco Platform (y = 2.85m, projecting out over deep water!)
  addBox(root, 3.2, 0.26, 2.85, 0.0, 2.85, towerZ + 0.85, concreteMat);
  addBox(root, 1.35, 0.14, 2.4, 0.0, 3.04, towerZ + 1.85, woodMat); // lower springboard
  // Tier-2 Upper 5m Cantilevered Diving Platform (y = 4.95m!)
  addBox(root, 2.45, 0.26, 3.25, 0.0, 4.95, towerZ + 1.05, concreteMat);
  addBox(root, 1.05, 0.12, 2.1, 0.0, 5.12, towerZ + 2.05, woodMat);
  // Rusted safety railings around both diving platforms
  for (const rx of [-1.5, 1.5]) {
    addBox(root, 0.05, 0.95, 0.05, rx, 3.42, towerZ - 0.45, rustRailMat);
    addBox(root, 0.05, 0.95, 0.05, rx, 3.42, towerZ + 1.95, rustRailMat);
    addBox(root, 0.05, 0.05, 2.45, rx, 3.88, towerZ + 0.75, rustRailMat);
  }
  for (const rx of [-1.14, 1.14]) {
    addBox(root, 0.05, 0.95, 0.05, rx, 5.52, towerZ - 0.45, rustRailMat);
    addBox(root, 0.05, 0.95, 0.05, rx, 5.52, towerZ + 2.35, rustRailMat);
    addBox(root, 0.05, 0.05, 2.85, rx, 5.98, towerZ + 0.95, rustRailMat);
  }
  // Rear diving-tower vertical access ladder
  for (const lx of [-0.28, 0.28]) addCyl(root, 0.03, 0.03, 5.2, 6, lx, 2.6, towerZ - 0.82, rustRailMat);
  for (let r = 0; r < 14; r++) addBox(root, 0.56, 0.03, 0.04, 0.0, 0.35 + r * 0.35, towerZ - 0.82, rustRailMat);

  // 4 Concrete Competition Starting Blocks along deep-end rim
  for (const bx of [-3.6, -1.2, 1.2, 3.6]) {
    addBox(root, 0.62, 0.52, 0.68, bx, 0.28, -12.35, concreteMat);
    addBox(root, 0.66, 0.08, 0.74, bx, 0.56, -12.30, copingMat, 0.14, 0, 0);
  }

  // --------------------------------------------------------------------------
  // I. Iconic Afterlight Storytelling Props (Lifeguard Chair, Bunting, Buoys, Goal, Vines, Debris)
  // --------------------------------------------------------------------------
  // 1. Vintage Wooden Lifeguard Chair with Tilted Umbrella & Hanging Lifebuoy (beside window #2!)
  const lgX = -7.65;
  const lgZ = 5.4;
  for (const [ox, oz, tx, tz] of [[-0.45, -0.42, 0.10, 0.08], [0.45, -0.42, -0.10, 0.08], [-0.45, 0.42, 0.10, -0.08], [0.45, 0.42, -0.10, -0.08]]) {
    addBox(root, 0.08, 2.35, 0.08, lgX + ox, 1.15, lgZ + oz, woodMat, tz, 0, tx);
  }
  addBox(root, 0.96, 0.10, 0.88, lgX, 2.24, lgZ, woodMat); // seat platform
  addBox(root, 0.92, 0.72, 0.08, lgX - 0.42, 2.62, lgZ, woodMat, 0, Math.PI * 0.5, 0); // backrest
  for (let r = 0; r < 5; r++) addBox(root, 0.06, 0.06, 0.82, lgX + 0.48 - r * 0.04, 0.38 + r * 0.38, lgZ, woodMat);
  // Tattered faded sun umbrella on lifeguard chair
  addCyl(root, 0.028, 0.028, 1.45, 6, lgX - 0.22, 3.15, lgZ, rustRailMat, 0.08, 0, -0.12);
  const umbMat = mkMat({ tint: [0.68, 0.56, 0.38], roughness: 0.92, doubleSide: true });
  const umb = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.48, 8, 1, true), umbMat);
  umb.position.set(lgX - 0.30, 3.85, lgZ + 0.06);
  umb.rotation.set(0.08, 0.3, -0.12);
  root.add(umb);
  // Hanging lifebuoy ring on the lifeguard chair + resting orange lifebuoy on pool floor!
  const buoyGeo = new THREE.TorusGeometry(0.42, 0.11, 10, 22);
  const chairBuoy = new THREE.Mesh(buoyGeo, lifeBuoyMat);
  chairBuoy.position.set(lgX + 0.50, 1.45, lgZ + 0.28);
  chairBuoy.rotation.y = Math.PI * 0.35;
  root.add(chairBuoy);

  const poolBuoy = new THREE.Mesh(buoyGeo, lifeBuoyMat);
  poolBuoy.rotation.x = Math.PI * 0.5;
  poolBuoy.position.set(-1.35, -1.36, -1.2);
  root.add(poolBuoy);

  // 2. 3 Catenary Strings of Tattered Vintage Triangular Bunting Pennants draped across the hall!
  const pennantColors = [
    mkMat({ tint: [0.62, 0.16, 0.14], roughness: 0.88, doubleSide: true }), // faded crimson
    mkMat({ tint: [0.68, 0.48, 0.16], roughness: 0.88, doubleSide: true }), // vintage ochre
    mkMat({ tint: [0.16, 0.34, 0.32], roughness: 0.88, doubleSide: true }), // weathered teal
    mkMat({ tint: [0.34, 0.38, 0.20], roughness: 0.88, doubleSide: true }), // faded olive
  ];
  const flagGeo = new THREE.BufferGeometry();
  flagGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    -0.22, 0, 0,
     0.22, 0, 0,
     0.02, -0.58, 0.04,
  ], 3));
  flagGeo.computeVertexNormals();
  const buntingFlags = [];

  for (const [zA, zB, yEnds, sag] of [[6.2, 9.8, 6.9, 1.55], [-2.5, 1.2, 6.7, 1.45], [-10.8, -8.2, 6.6, 1.35]]) {
    const linePts = [];
    for (let s = 0; s <= 16; s++) {
      const f = s / 16;
      const x = THREE.MathUtils.lerp(-9.2, 6.4, f);
      const z = THREE.MathUtils.lerp(zA, zB, f);
      const y = yEnds - Math.sin(f * Math.PI) * sag;
      linePts.push(new THREE.Vector3(x, y, z));
    }
    root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(linePts), 18, 0.016, 4, false), ironMat));
    for (let s = 1; s < 16; s++) {
      if (s === 7 || s === 11) continue; // tattered missing flags for authenticity!
      const f = s / 16;
      const flag = new THREE.Mesh(flagGeo, pennantColors[(s + Math.abs(zA | 0)) % pennantColors.length]);
      flag.position.copy(linePts[s]);
      flag.rotation.y = Math.atan2(zB - zA, 15.6) + (s % 2 - 0.5) * 0.14;
      flag.userData.phase = s * 0.7 + zA;
      root.add(flag);
      buntingFlags.push(flag);
    }
  }

  // 3. Rusted Water-Polo Goal Frame, Wooden Crates, Concrete Bench & Lockers at Shallow Entrance (14_look_left.png!)
  // Water-polo goal tilted near shallow-left corner
  addBox(root, 0.07, 1.15, 0.07, -7.2, 0.58, 12.2, rustRailMat);
  addBox(root, 0.07, 1.15, 0.07, -4.6, 0.58, 13.8, rustRailMat);
  const crossGoal = new THREE.LineCurve3(new THREE.Vector3(-7.2, 1.14, 12.2), new THREE.Vector3(-4.6, 1.14, 13.8));
  root.add(new THREE.Mesh(new THREE.TubeGeometry(crossGoal, 4, 0.036, 6, false), rustRailMat));
  // Wooden supply crates & old concrete bench
  addBox(root, 1.05, 0.65, 0.78, -5.8, 0.32, 11.4, woodMat, 0, 0.32, 0);
  addBox(root, 0.85, 0.52, 0.62, 7.6, 0.26, 7.4, woodMat, 0, -0.4, 0);
  addBox(root, 0.62, 0.48, 2.25, -7.9, 0.24, 14.2, concreteMat, 0, 0.12, 0);
  // Old rusty metal lockers along shallow wall + signature abandoned red leather duffel bag on foreground edge!
  addBox(root, 0.65, 2.15, 1.45, -8.5, 1.08, 15.6, ironMat);
  addCyl(root, 0.28, 0.28, 0.85, 12, -0.45, 0.24, 11.45, bagRedMat, 0, 0.45, Math.PI * 0.5);
  addBox(root, 0.14, 0.08, 0.56, -0.45, 0.48, 11.45, ironMat, 0, 0.45, 0);

  // 4. Scattered Fine Weathered Tile Shards & Small Masonry Debris (flat organic rubble, never oversized boulders!)
  const debrisGeo = new THREE.DodecahedronGeometry(0.14, 0);
  const debrisRng = createRng(3319);
  const debrisCount = 170;
  const debrisInst = new THREE.InstancedMesh(debrisGeo, concreteMat, debrisCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < debrisCount; i++) {
    let dx, dy, dz;
    if (i < 100) {
      dx = -4.7 + debrisRng() * 9.4;
      dz = -8.5 + debrisRng() * 18.0;
      const tDeep = THREE.MathUtils.clamp((10.2 - dz) / 22.0, 0, 1);
      dy = -1.03 - Math.pow(tDeep, 1.35) * 1.32 + 0.03;
    } else {
      dx = debrisRng() < 0.5 ? -8.8 + debrisRng() * 3.3 : 5.6 + debrisRng() * 3.8;
      dz = -12.0 + debrisRng() * 26.0;
      dy = 0.03;
    }
    const sc = 0.35 + debrisRng() * 0.95;
    dummy.position.set(dx, dy, dz);
    dummy.rotation.set(debrisRng() * 0.5, debrisRng() * 6.28, debrisRng() * 0.5);
    dummy.scale.set(sc * (0.9 + debrisRng() * 0.8), sc * (0.14 + debrisRng() * 0.24), sc * (0.9 + debrisRng() * 0.8));
    dummy.updateMatrix();
    debrisInst.setMatrixAt(i, dummy.matrix);
  }
  debrisInst.instanceMatrix.needsUpdate = true;
  root.add(debrisInst);

  // 5. Realistic Trailing Serrated Ivy Vine Garlands (alpha-cutout leafy tendrils — ZERO green spheres!)
  const ivyTex = makeCanvasTex(256, 512, (ctx, w, h) => {
    const rngI = createRng(4119);
    ctx.clearRect(0, 0, w, h);
    // Slender woody hanging vine stems
    ctx.strokeStyle = '#2d3b1e';
    ctx.lineWidth = 4;
    for (let s = 0; s < 3; s++) {
      const x0 = w * (0.28 + s * 0.22);
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      for (let y = 0; y <= h; y += 24) {
        ctx.lineTo(x0 + Math.sin(y * 0.025 + s * 2.1) * 18, y);
      }
      ctx.stroke();
    }
    // Delicate serrated dark-emerald ivy leaves clustered organically down the stems
    for (let i = 0; i < 115; i++) {
      const fy = rngI();
      const spread = (1.0 - fy * 0.45) * 0.36;
      const lx = w * (0.5 + (rngI() - 0.5) * 2.0 * spread);
      const ly = fy * (h - 24) + 12;
      const sz = (12 + rngI() * 16) * (1.05 - fy * 0.35);
      const ang = (rngI() - 0.5) * 2.4;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      const g = (62 + rngI() * 68) | 0;
      const r = (24 + rngI() * 34) | 0;
      const b = (14 + rngI() * 20) | 0;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      // 3-lobed ivy leaf silhouette
      ctx.beginPath();
      ctx.moveTo(0, -sz * 0.85);
      ctx.quadraticCurveTo(sz * 0.72, -sz * 0.35, sz * 0.85, sz * 0.15);
      ctx.quadraticCurveTo(sz * 0.35, sz * 0.28, 0, sz * 0.85);
      ctx.quadraticCurveTo(-sz * 0.35, sz * 0.28, -sz * 0.85, sz * 0.15);
      ctx.quadraticCurveTo(-sz * 0.72, -sz * 0.35, 0, -sz * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }, false);

  const ivyLeafMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    uniforms: {
      uIvyMap: { value: ivyTex },
      uInvPoolMat: { value: invPoolMat },
      uTorchOn: torchUniform,
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      out vec2 vUv;
      out vec3 vWPos;
      out vec3 vNorm;
      void main() {
        vec3 p = position;
        float sway = sin(uTime * 1.5 + instanceMatrix[3].z * 0.7 + position.y * 1.1) * 0.06 * (1.0 - uv.y);
        p.x += sway;
        vec4 wp = modelMatrix * instanceMatrix * vec4(p, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      uniform sampler2D uIvyMap;
      uniform mat4 uInvPoolMat;
      uniform float uTorchOn;
      in vec2 vUv;
      in vec3 vWPos;
      in vec3 vNorm;
      layout(location = 0) out vec4 fragColor;
      const vec3 SUN_L = normalize(vec3(-0.72, 0.54, -0.43));
      void main() {
        vec4 tx = texture(uIvyMap, vUv);
        if (tx.a < 0.42) discard;
        vec3 alb = pow(tx.rgb, vec3(2.2));
        vec3 lp = (uInvPoolMat * vec4(vWPos, 1.0)).xyz;
        vec3 ln = normalize(mat3(uInvPoolMat) * normalize(vNorm));
        float sunSide = 1.0 - ss(-6.5, 4.5, lp.x);
        float ndl = abs(dot(ln, SUN_L)) * 0.55 + 0.45;
        vec3 col = alb * (vec3(2.4, 1.85, 1.05) * (0.25 + 0.75 * sunSide) * ndl + vec3(0.08, 0.14, 0.12));
        // Backlit golden leaf translucency near the arched windows!
        col += alb * vec3(1.4, 1.6, 0.35) * sunSide * 0.45;
        if (uTorchOn > 0.5) {
          vec3 toP = vWPos - uCamPos;
          float td = length(toP);
          float cone = ss(0.84, 0.965, dot(toP / max(td, 1e-4), normalize(uCamFwd)));
          col += alb * vec3(2.6, 2.2, 1.6) * cone / (1.0 + 0.02 * td * td);
        }
        fragColor = vec4(col, 1.0);
      }
    `,
  });
  attachSharedUniforms(ivyLeafMat, sharedUniforms);

  // Crossed dual-plane trailing ivy garland mesh
  const ivyCardGeo = new THREE.BufferGeometry();
  ivyCardGeo.setAttribute('position', new THREE.Float32BufferAttribute([
    -0.55, 0, 0,  0.55, 0, 0,  0.55, -2.2, 0.08,  -0.55, -2.2, 0.08,
    0, 0, -0.55,  0, 0, 0.55,  0.08, -2.2, 0.55,   0.08, -2.2, -0.55,
  ], 3));
  ivyCardGeo.setAttribute('normal', new THREE.Float32BufferAttribute([
    0, 0, 1,  0, 0, 1,  0, 0, 1,  0, 0, 1,
    1, 0, 0,  1, 0, 0,  1, 0, 0,  1, 0, 0,
  ], 3));
  ivyCardGeo.setAttribute('uv', new THREE.Float32BufferAttribute([
    0, 1,  1, 1,  1, 0,  0, 0,
    0, 1,  1, 1,  1, 0,  0, 0,
  ], 2));
  ivyCardGeo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);

  const vineRng = createRng(5192);
  const vinePts = [];
  // Trailing ivy garlands draping organically down the sunny arched window pilasters
  for (const bz of [-12.0, -8.0, -4.0, 0.0, 4.0, 8.0, 12.0]) {
    for (let k = 0; k < 4; k++) {
      vinePts.push([
        -9.12 + (vineRng() - 0.5) * 0.45,
        8.85 - k * 1.45,
        bz + (vineRng() - 0.5) * 0.85,
        0.75 + vineRng() * 0.65,
        0.85 + vineRng() * 0.85,
      ]);
    }
  }
  // Delicate hanging ivy tendrils cascading off the mezzanine wave frieze & skylights
  for (let i = 0; i < 36; i++) {
    const mz = -14.5 + vineRng() * 29.0;
    vinePts.push([
      6.28 + (vineRng() - 0.5) * 0.35,
      4.95,
      mz,
      0.55 + vineRng() * 0.65,
      0.55 + vineRng() * 0.85,
    ]);
  }
  const vineInst = new THREE.InstancedMesh(ivyCardGeo, ivyLeafMat, vinePts.length);
  for (let i = 0; i < vinePts.length; i++) {
    const [vx, vy, vz, sx, sy] = vinePts[i];
    dummy.position.set(vx, vy, vz);
    dummy.rotation.set(0, vineRng() * Math.PI * 2, 0);
    dummy.scale.set(sx, sy, sx);
    dummy.updateMatrix();
    vineInst.setMatrixAt(i, dummy.matrix);
  }
  vineInst.instanceMatrix.needsUpdate = true;
  root.add(vineInst);

  // --------------------------------------------------------------------------
  // J. Volumetric Golden Sunbeams + 1,800 Sunlit Floating Dust Motes!
  // --------------------------------------------------------------------------
  const beams = buildVolumetricSunbeams(sharedUniforms, root);

  // --------------------------------------------------------------------------
  // K. Walkable / Flyable Interior & Exterior Collision Resolution
  // --------------------------------------------------------------------------
  function resolveCollision(worldPos) {
    const { lx, lz } = worldToPiscineLocal(worldPos.x, worldPos.z);
    if (Math.abs(lx) > 19.5 || Math.abs(lz) > 22.0) return;

    const ly = worldPos.y - PISCINE_TRANSFORM.y;
    // Inside the bathhouse terrace / pool basin footprint
    if (lx > -14.5 && lx < 10.6 && Math.abs(lz) < 19.5) {
      let minFloor = 0.55; // default poolside deck height + eye clearance
      // Inside the recessed swimming pool basin -> let diver descend right into the tiled pool!
      if (Math.abs(lx) < 4.85 && lz > -11.45 && lz < 9.85) {
        const tDeep = THREE.MathUtils.clamp((10.2 - lz) / 22.0, 0, 1);
        minFloor = -1.05 - Math.pow(tDeep, 1.35) * 1.32 + 0.58;
      }
      // On the seaside promenade steps descending to the beach (-14.5..-22)
      if (lx < -14.0) {
        minFloor = -0.35;
      }
      // Keep above the floor while inside or standing on terrace (when below roof height)
      if (ly < 11.8 && ly < minFloor) {
        worldPos.y = PISCINE_TRANSFORM.y + minFloor;
      }
      // Keep below vaulted roof ceiling when exploring inside
      if (lx > -9.2 && lx < 9.8 && Math.abs(lz) < 16.5 && ly > 0.0 && ly < 12.2) {
        const vaultCeil = Math.min(11.0, 9.2 + (1.0 - (lx / 10.0) * (lx / 10.0)) * 2.2);
        if (ly > vaultCeil) {
          worldPos.y = PISCINE_TRANSFORM.y + vaultCeil;
        }
      }
    }
  }

  function setTorch(on) {
    torchUniform.value = on ? 1.0 : 0.0;
  }

  function getTorch() {
    return torchUniform.value > 0.5;
  }

  function setQuality(tier = 'auto') {
    const mult = tier === 'tv' ? 0.15 : tier === 'low' ? 0.40 : tier === 'mid' ? 0.72 : 1.0;
    beams.moteGeo.setDrawRange(0, Math.floor(beams.maxMotes * mult));
  }

  function update(elapsed) {
    if (beams.moteMat?.uniforms?.uMoteScale) {
      beams.moteMat.uniforms.uMoteScale.value = Math.max(240, window.innerHeight * 0.48);
    }
    // Gentle coastal sea breeze swaying the tattered triangular bunting flags!
    for (let i = 0; i < buntingFlags.length; i++) {
      const f = buntingFlags[i];
      f.rotation.z = Math.sin(elapsed * 2.2 + f.userData.phase) * 0.18;
    }
  }

  return {
    group: root,
    resolveCollision,
    setTorch,
    getTorch,
    setQuality,
    update,
    getHeroViewpoint: getPiscineHeroViewpoint,
  };
}
