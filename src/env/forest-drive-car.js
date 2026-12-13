import * as THREE from 'three';
import { forestRoadX, forestRoadY } from './okinawa-creek.js';

// ============================================================================
// Direct Port of ammosu/forest-drive-bench (gpt-6.3-astra-persistent)
//  - src/cabin.cpp + shaders/vehicle.glsl -> Drivable Classic Coupe Cockpit POV
//  - Dark Matte A-Pillars, Sleek Sculpted Leather Instrument Cowl, Curved Metallic
//    British-Racing-Green Hood, Leather Sports Steering Wheel + Cream 12-o'clock Band,
//    Crisp Illuminated Analog Tachometer & Speedometer Dials, AND Dual Real-Time
//    Live Reflecting Mirrors (Interior Rear-View Mirror + Outward Left Wing Mirror)!
// ============================================================================

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}
function damp(cur, target, rate, dt) {
  return cur + (target - cur) * (1 - Math.exp(-rate * dt));
}

function createGaugeCanvasTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  function drawDial(cx, cy, r, labels, needleFrac, redFrom = 0.82) {
    // Deep recessed charcoal-black dial face (exact cabin.cpp DIAL)
    const bg = ctx.createRadialGradient(cx, cy - r * 0.18, r * 0.08, cx, cy, r);
    bg.addColorStop(0, '#161b20');
    bg.addColorStop(0.82, '#080b0e');
    bg.addColorStop(1, '#040608');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Brushed alloy double bezel ring
    ctx.strokeStyle = '#7e888e';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 3.5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#d4dcd8';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 7.5, 0, Math.PI * 2);
    ctx.stroke();

    const a0 = Math.PI * 0.78;
    const a1 = Math.PI * 2.22;
    const nTicks = (labels.length - 1) * 5;
    for (let i = 0; i <= nTicks; i++) {
      const f = i / nTicks;
      const a = a0 + (a1 - a0) * f;
      const major = i % 5 === 0;
      const rIn = major ? r * 0.72 : r * 0.82;
      const rOut = r * 0.89;
      ctx.strokeStyle = f >= redFrom ? '#ff4a1c' : major ? '#f0f6f0' : '#85928e';
      ctx.lineWidth = major ? 3.4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut);
      ctx.stroke();
    }

    ctx.fillStyle = '#eff5ef';
    ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < labels.length; i++) {
      const f = i / (labels.length - 1);
      const a = a0 + (a1 - a0) * f;
      const tr = r * 0.56;
      ctx.fillText(labels[i], cx + Math.cos(a) * tr, cy + Math.sin(a) * tr);
    }

    // Glowing red-orange analog needle
    const na = a0 + (a1 - a0) * clamp(needleFrac, 0, 1);
    ctx.strokeStyle = '#ff5418';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(na) * r * 0.16, cy - Math.sin(na) * r * 0.16);
    ctx.lineTo(cx + Math.cos(na) * r * 0.78, cy + Math.sin(na) * r * 0.78);
    ctx.stroke();

    // Center metallic cap
    ctx.fillStyle = '#1d2226';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.125, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9aa4aa';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  function redraw(rpmFrac, speedFrac) {
    ctx.fillStyle = '#050709';
    ctx.fillRect(0, 0, 512, 256);
    drawDial(136, 132, 110, ['0', '1', '2', '3', '4', '5', '6', '7'], rpmFrac, 0.80);
    drawDial(376, 132, 110, ['0', '20', '40', '60', '80', '100', '120', '140', '160'], speedFrac, 1.05);
    tex.needsUpdate = true;
  }

  redraw(0.40, 0.28);
  return { tex, redraw };
}

function createRoundedRectShape(w, h, r) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const cr = Math.min(r, hw * 0.9, hh * 0.9);
  const s = new THREE.Shape();
  s.moveTo(-hw + cr, -hh);
  s.lineTo(hw - cr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
  s.lineTo(hw, hh - cr);
  s.quadraticCurveTo(hw, hh, hw - cr, hh);
  s.lineTo(-hw + cr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
  s.lineTo(-hw, -hh + cr);
  s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
  return s;
}

function createRoundedPlaneGeo(w, h, r) {
  const geo = new THREE.ShapeGeometry(createRoundedRectShape(w, h, r), 8);
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2 + 0] = pos.getX(i) / w + 0.5;
    uv[i * 2 + 1] = pos.getY(i) / h + 0.5;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

function createCockpitMaterial(sharedUniforms, { baseColor, roughness = 0.5, metalness = 0.05, clearcoat = 0.0, interior = true }) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    uniforms: {
      uBaseCol: { value: new THREE.Color(...baseColor) },
      uRough: { value: roughness },
      uMetal: { value: metalness },
      uClearcoat: { value: clearcoat },
      uInterior: { value: interior ? 1.0 : 0.0 },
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
      uniform vec3 uCamPos;
      uniform float uStorm;
      uniform float uLightning;
      uniform vec3 uBaseCol;
      uniform float uRough;
      uniform float uMetal;
      uniform float uClearcoat;
      uniform float uInterior;
      in vec3 vWPos;
      in vec3 vNorm;
      in vec2 vUv;
      layout(location = 0) out vec4 fragColor;

      const vec3 FD_SUN = vec3(-0.4702, 0.0993, -0.8769);

      void main() {
        vec3 n = normalize(vNorm);
        vec3 V = normalize(uCamPos - vWPos);
        if (dot(n, V) < 0.0) n = -n;
        float ndv = max(dot(n, V), 0.002);
        float ndl = max(dot(n, FD_SUN), 0.0);
        vec3 H = normalize(V + FD_SUN);
        float ndh = max(dot(n, H), 0.0);
        vec3 R = reflect(-V, n);

        // Shaded automotive interior vs glossy exterior British-racing-green bonnet!
        vec3 sunCol = mix(vec3(3.2, 1.55, 0.58), vec3(0.14, 0.20, 0.30) + vec3(1.1, 1.3, 1.7) * uLightning, uStorm);
        vec3 skyTop = mix(vec3(0.16, 0.25, 0.44), vec3(0.03, 0.05, 0.09), uStorm);
        vec3 skyHoriz = mix(vec3(0.92, 0.46, 0.16), vec3(0.06, 0.09, 0.14), uStorm);
        vec3 envRefl = mix(skyHoriz, skyTop, clamp(R.y * 2.2, 0.0, 1.0));
        envRefl += sunCol * pow(max(dot(R, FD_SUN), 0.0), 20.0) * 0.55;

        float cabinShade = mix(1.0, 0.32, uInterior);
        float fres = 0.03 + 0.97 * pow(1.0 - ndv, 4.6);
        float specPow = mix(220.0, 18.0, uRough);
        float spec = pow(ndh, specPow) * mix(0.16, 1.25, uClearcoat + uMetal);

        vec3 amb = mix(vec3(0.014, 0.013, 0.014), skyTop * mix(0.42, 0.18, uInterior), n.y * 0.5 + 0.5);
        vec3 col = uBaseCol * (amb + sunCol * ndl * mix(0.55, 0.22, uInterior))
          + envRefl * fres * (mix(0.08, 0.85, uClearcoat) + 0.36 * uMetal) * cabinShade
          + sunCol * spec * mix(0.48, 0.18, uInterior);
        fragColor = vec4(col, 1.0);
      }
    `,
  });
  for (const k of Object.keys(sharedUniforms)) mat.uniforms[k] = sharedUniforms[k];
  return mat;
}

function createMirrorShaderMat(tex, sharedUniforms) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      uMirrorTex: { value: tex },
      uStorm: sharedUniforms.uStorm,
    },
    vertexShader: /* glsl */ `
      out vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uMirrorTex;
      uniform float uStorm;
      in vec2 vUv;
      layout(location = 0) out vec4 fragColor;
      void main() {
        // True optical mirror horizontal flip + subtle cool automotive silvered glass tint
        vec2 muv = vec2(1.0 - vUv.x, vUv.y);
        vec3 c = texture(uMirrorTex, muv).rgb * vec3(0.76, 0.84, 0.88);
        float vig = 1.0 - 0.30 * dot((vUv - 0.5) * 1.9, (vUv - 0.5) * 1.9);
        fragColor = vec4(c * vig * mix(0.84, 0.68, uStorm), 1.0);
      }
    `,
  });
}

export function createForestDriveCar(sharedUniforms) {
  const cockpitGroup = new THREE.Group();
  cockpitGroup.name = 'ForestDriveCockpit';
  cockpitGroup.visible = false;

  // Dual Live Optical Mirror Targets:
  // 1) Interior Rear-View Mirror (recoding double-yellow highway behind!)
  // 2) Left Wing Mirror (angled outward to reflect receding roadside pines & asphalt!)
  const rearMirrorTarget = new THREE.WebGLRenderTarget(320, 128, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
    stencilBuffer: false,
  });
  const wingMirrorTarget = new THREE.WebGLRenderTarget(192, 128, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
    stencilBuffer: false,
  });
  const rearMirrorCam = new THREE.PerspectiveCamera(34, 2.5, 0.5, 900);
  const wingMirrorCam = new THREE.PerspectiveCamera(44, 1.5, 0.5, 900);

  const rearMirrorMat = createMirrorShaderMat(rearMirrorTarget.texture, sharedUniforms);
  const wingMirrorMat = createMirrorShaderMat(wingMirrorTarget.texture, sharedUniforms);

  // Exact cabin.cpp rich dark materials (deep shadowed leather, matte charcoal pillar, glossy British-racing-green hood!)
  const pillarMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.024, 0.023, 0.022], roughness: 0.85, interior: true });
  const dashMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.018, 0.019, 0.021], roughness: 0.68, interior: true });
  const leatherMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.028, 0.024, 0.021], roughness: 0.44, interior: true });
  const stripeMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.76, 0.65, 0.42], roughness: 0.36, interior: false });
  const bodyGreenMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.012, 0.068, 0.066], roughness: 0.13, metalness: 0.24, clearcoat: 0.38, interior: false });
  const pianoMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.009, 0.010, 0.012], roughness: 0.18, clearcoat: 0.55, interior: true });
  const trimMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.22, 0.23, 0.24], roughness: 0.24, metalness: 0.85, interior: true });

  // Local car coordinates: Forward = -Z, Right = +X, Up = +Y.
  // Driver eye sits at (-0.355, 1.233, 0.0) (exact route.hpp!).

  // 1. Curved Glossy Metallic British-Racing-Green Bonnet / Hood (exact cover.jpg lower-right glint!)
  const hoodGeo = new THREE.PlaneGeometry(1.66, 1.38, 28, 16);
  const hp = hoodGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i); // -0.83..+0.83
    const y0 = hp.getY(i);
    const t = (y0 + 0.69) / 1.38; // 0 = cowl, 1 = nose
    const nx = x / 0.83;
    const z = -1.04 - t * 1.38 + nx * nx * 0.14 * (1 - 0.4 * t);
    const y = 0.925 - 0.118 * t - 0.036 * nx * nx + 0.028 * Math.exp(-Math.pow((Math.abs(nx) - 0.70) * 4.2, 2));
    hp.setXYZ(i, x, y, z);
  }
  hoodGeo.computeVertexNormals();
  const hoodMesh = new THREE.Mesh(hoodGeo, bodyGreenMat);
  cockpitGroup.add(hoodMesh);

  // 2. Sculpted Low Dashboard Pad & Flush Recessed Center Speaker Ring (cover.jpg bottom-right!)
  const dashTop = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.14, 0.54), dashMat);
  dashTop.position.set(0.0, 0.865, -0.84);
  cockpitGroup.add(dashTop);

  // Subtle low-profile dark speaker grille recessed cleanly into right dash top (NO tall bright puck!)
  const speakerRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.0055, 8, 28), trimMat);
  speakerRing.rotation.x = Math.PI * 0.5;
  speakerRing.scale.set(1.25, 0.72, 1.0);
  speakerRing.position.set(0.055, 0.936, -0.82);
  cockpitGroup.add(speakerRing);
  const speakerDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.095, 0.006, 24), pianoMat);
  speakerDisk.scale.set(1.25, 1.0, 0.72);
  speakerDisk.position.set(0.055, 0.934, -0.82);
  cockpitGroup.add(speakerDisk);

  // 3. Sleek Contoured Arched Instrument Cowl Hood STRICTLY BEHIND the Dials (ZERO view obstruction!)
  // Thin curved leather visor arch framing top of gauges (exact cabin.cpp lip()!)
  const cowlGeo = new THREE.BufferGeometry();
  const cSegU = 28;
  const cSegT = 8;
  const cPos = [];
  const cUv = [];
  const cIdx = [];
  for (let jt = 0; jt <= cSegT; jt++) {
    const t = jt / cSegT; // 0 = rear rim facing driver (z=-0.65), 1 = front blending into dash (z=-0.88)
    for (let iu = 0; iu <= cSegU; iu++) {
      const u = iu / cSegU;
      const phi = (u - 0.5) * Math.PI * 1.08;
      const w = 0.215 - 0.022 * t;
      const x = -0.355 + w * Math.sin(phi);
      const y = 0.935 + 0.132 * Math.cos(phi) * (1.0 - 0.28 * t * t) - 0.048 * t * t;
      const z = -0.655 - 0.22 * t + 0.018 * Math.cos(phi) * Math.cos(phi);
      cPos.push(x, y, z);
      cUv.push(u, t);
    }
  }
  for (let jt = 0; jt < cSegT; jt++) {
    for (let iu = 0; iu < cSegU; iu++) {
      const a = jt * (cSegU + 1) + iu;
      const b = a + 1;
      const c = a + cSegU + 1;
      const d = c + 1;
      cIdx.push(a, b, c, b, d, c);
    }
  }
  cowlGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
  cowlGeo.setAttribute('uv', new THREE.Float32BufferAttribute(cUv, 2));
  cowlGeo.setIndex(cIdx);
  cowlGeo.computeVertexNormals();
  cockpitGroup.add(new THREE.Mesh(cowlGeo, leatherMat));

  // Recessed black gauge backing box behind dials
  const dialBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.04), pianoMat);
  dialBack.position.set(-0.355, 0.972, -0.718);
  cockpitGroup.add(dialBack);

  // 4. Crisp Illuminated Analog Tachometer & Speedometer Cluster (clearly framed inside steering wheel!)
  const gauges = createGaugeCanvasTexture();
  const dialMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      uDialTex: { value: gauges.tex },
    },
    vertexShader: /* glsl */ `
      out vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uDialTex;
      in vec2 vUv;
      layout(location = 0) out vec4 fragColor;
      void main() {
        vec3 c = texture(uDialTex, vUv).rgb;
        // Crisp luminous automotive backlit white numerals & glowing red-orange needles!
        fragColor = vec4(c * 1.18, 1.0);
      }
    `,
  });
  const dialPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), dialMat);
  dialPlate.position.set(-0.355, 0.985, -0.688);
  dialPlate.rotation.x = -0.18;
  cockpitGroup.add(dialPlate);

  // 5. Leather-Wrapped Sports Steering Wheel with Iconic Cream 12-o'clock Centering Stripe!
  // Positioned cleanly so top rim + cream stripe + BOTH gauges sit crisply ABOVE the bottom HUD bar!
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(-0.355, 0.935, -0.485);
  wheelPivot.rotation.x = -0.26;
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.166, 0.0195, 18, 56), leatherMat);
  wheelPivot.add(wheelRim);
  // Iconic cream/gold 12-o'clock top racing centering stripe (exact cover.jpg dead bottom-center!)
  const topBand = new THREE.Mesh(new THREE.TorusGeometry(0.1665, 0.0203, 14, 14, 0.16), stripeMat);
  topBand.rotation.z = Math.PI * 0.5 - 0.08;
  wheelPivot.add(topBand);
  // Subtle metallic inner inlay ring
  const innerTrim = new THREE.Mesh(new THREE.TorusGeometry(0.149, 0.0028, 8, 48), trimMat);
  wheelPivot.add(innerTrim);
  // 3-spoke leather/alloy wheel hub
  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.055, 0.036, 20), leatherMat);
  wheelHub.rotation.x = Math.PI * 0.5;
  wheelPivot.add(wheelHub);
  for (const ang of [0, Math.PI, -Math.PI * 0.5]) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.026, 0.016), trimMat);
    spoke.position.set(Math.cos(ang) * 0.088, Math.sin(ang) * 0.088, -0.008);
    spoke.rotation.z = ang;
    wheelPivot.add(spoke);
  }
  cockpitGroup.add(wheelPivot);

  // 6. Dark Charcoal Matte Left & Right A-Pillars + Upper Roof Header (exact cover.jpg cinema frame!)
  function addPillar(side) {
    const pBot = new THREE.Vector3(side * 0.87, 0.86, -0.94);
    const pTop = new THREE.Vector3(side * 0.76, 1.50, -0.50);
    const d = new THREE.Vector3().subVectors(pTop, pBot);
    const len = d.length();
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.050, len, 12), pillarMat);
    pillar.position.copy(pBot).addScaledVector(d, 0.5);
    pillar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    cockpitGroup.add(pillar);
    // Crisp black rubber windshield gasket trim
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, len, 8), pianoMat);
    trim.position.copy(pillar.position).add(new THREE.Vector3(-side * 0.038, 0, -0.012));
    trim.quaternion.copy(pillar.quaternion);
    cockpitGroup.add(trim);
  }
  addPillar(-1);
  addPillar(1);

  // Top headliner bar framing upper windshield edge
  const headerBar = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.085, 0.24), pillarMat);
  headerBar.position.set(0.0, 1.515, -0.50);
  cockpitGroup.add(headerBar);

  // Left door upper windowsill
  const doorSill = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.25), dashMat);
  doorSill.position.set(-0.84, 0.84, -0.45);
  cockpitGroup.add(doorSill);

  // 7. Sleek Rounded Piano-Black Interior Rear-View Mirror (top-right, exact cover.jpg!)
  const rearMirrorGrp = new THREE.Group();
  rearMirrorGrp.position.set(0.065, 1.418, -0.495);
  rearMirrorGrp.rotation.y = -0.20;
  rearMirrorGrp.rotation.x = -0.05;
  const rmOuterGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.236, 0.072, 0.017), {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 3,
  });
  rmOuterGeo.translate(0, 0, -0.022);
  rearMirrorGrp.add(new THREE.Mesh(rmOuterGeo, pianoMat));
  const rmGlass = new THREE.Mesh(createRoundedPlaneGeo(0.214, 0.056, 0.012), rearMirrorMat);
  rmGlass.position.z = 0.0055;
  rearMirrorGrp.add(rmGlass);
  const rmStem = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.013, 0.10, 10), pianoMat);
  rmStem.position.set(0, 0.068, -0.018);
  rearMirrorGrp.add(rmStem);
  cockpitGroup.add(rearMirrorGrp);

  // 8. Sleek Rounded Left Wing Mirror (bottom-left outside A-pillar, live outward rear-left reflection!)
  const wingMirrorGrp = new THREE.Group();
  wingMirrorGrp.position.set(-0.925, 1.005, -0.665);
  wingMirrorGrp.rotation.y = 0.28;
  const wmShellGeo = new THREE.ExtrudeGeometry(createRoundedRectShape(0.192, 0.108, 0.028), {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 3,
  });
  wmShellGeo.translate(0, 0, -0.038);
  wingMirrorGrp.add(new THREE.Mesh(wmShellGeo, pianoMat));
  const wmGlass = new THREE.Mesh(createRoundedPlaneGeo(0.172, 0.090, 0.022), wingMirrorMat);
  wmGlass.position.z = 0.007;
  wingMirrorGrp.add(wmGlass);
  const wmArm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.019, 0.14, 10), pianoMat);
  wmArm.rotation.z = -1.15;
  wmArm.position.set(0.095, -0.048, -0.012);
  wingMirrorGrp.add(wmArm);
  cockpitGroup.add(wingMirrorGrp);

  // 9. Parked Exterior Metallic Green Classic Sports Coupe near Estuary Timber Pier (visible from boat!)
  const parkedCar = new THREE.Group();
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.62, 4.25), bodyGreenMat);
  pBody.position.y = 0.56;
  parkedCar.add(pBody);
  const pCabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.56, 2.05), pianoMat);
  pCabin.position.set(0, 1.08, 0.25);
  parkedCar.add(pCabin);
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16);
  wheelGeo.rotateZ(Math.PI * 0.5);
  for (const wx of [-0.88, 0.88]) {
    for (const wz of [-1.32, 1.32]) {
      const w = new THREE.Mesh(wheelGeo, pianoMat);
      w.position.set(wx, 0.32, wz);
      parkedCar.add(w);
    }
  }
  const parkZ = -152.0;
  const parkX = forestRoadX(parkZ) + 2.2;
  parkedCar.position.set(parkX, forestRoadY(parkZ) + 0.14, parkZ);
  parkedCar.rotation.y = Math.atan2(forestRoadX(parkZ - 6) - forestRoadX(parkZ), -6) + Math.PI;

  // ============================================================================
  // Interactive Driving State & Road Spline Dynamics
  // ============================================================================
  const state = {
    driving: false,
    autoCruise: true,
    z: -214.0, // Hero cover.jpg vista bend!
    laneU: 1.56, // Right lane (+1.56m right of double-yellow centerline — exact cover.jpg!)
    speed: 11.8, // m/s (~42 km/h, exact route.hpp driveSpeed!)
    steerAngle: 0,
    heading: 0,
    pitch: 0,
    roll: 0,
    kmh: 42,
    rpm: 2750,
  };

  let gaugeRedrawAccum = 0;

  function roadHeadingAt(z) {
    const dx = forestRoadX(z - 4.0) - forestRoadX(z + 4.0);
    return Math.atan2(-dx, 8.0);
  }

  function enterCar(zStart = -214.0, autoCruise = true) {
    state.driving = true;
    state.autoCruise = autoCruise;
    state.z = zStart;
    state.laneU = 1.56;
    state.speed = autoCruise ? 11.8 : 0.0;
    state.steerAngle = 0;
    cockpitGroup.visible = true;
    parkedCar.visible = false;
    gauges.redraw(autoCruise ? 0.42 : 0.16, autoCruise ? 0.27 : 0.0);
  }

  function exitCar() {
    state.driving = false;
    cockpitGroup.visible = false;
    parkedCar.visible = true;
  }

  const _carPos = new THREE.Vector3();
  const _carQuat = new THREE.Quaternion();
  const _carEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const _eyeLocal = new THREE.Vector3(-0.355, 1.233, 0.0);
  const _lookLocal = new THREE.Vector3();
  const _rearEye = new THREE.Vector3(0.0, 1.38, 0.45);
  const _rearLook = new THREE.Vector3(-0.35, 1.15, 28.0);
  const _wingEye = new THREE.Vector3(-1.08, 1.10, -0.55);
  const _wingLook = new THREE.Vector3(-2.65, 1.05, 24.0);

  function update(dt, elapsed, input, camera) {
    if (!state.driving) return;
    const safeDt = Math.min(Math.max(dt, 0.001), 0.05);

    if (input.fwd || input.back) state.autoCruise = false;
    const targetSpeed = state.autoCruise
      ? 11.8
      : input.fwd
        ? 22.0
        : input.back
          ? -4.5
          : 0.0;
    state.speed = damp(state.speed, targetSpeed, input.fwd || input.back ? 2.4 : 1.8, safeDt);

    const steerCmd = (input.left ? -1 : 0) + (input.right ? 1 : 0);
    state.laneU = clamp(state.laneU + steerCmd * 3.2 * safeDt * clamp(Math.abs(state.speed) / 6.0, 0.35, 1.3), -2.45, 2.45);
    if (state.autoCruise && steerCmd === 0) {
      state.laneU = damp(state.laneU, 1.56 + Math.sin(elapsed * 0.45) * 0.08, 1.4, safeDt);
    }

    // Advance along Lakeside Forest Highway (smooth scenic loop z: -148 -> -422)
    state.z -= state.speed * safeDt;
    if (state.z < -422.0) state.z = -152.0;
    if (state.z > -148.0) state.z = -148.0;

    // Road geometry tangent & gentle suspension bounce
    const cx0 = forestRoadX(state.z);
    const cxAhead = forestRoadX(state.z - 6.0);
    const cxBehind = forestRoadX(state.z + 6.0);
    const tanX = cxAhead - cxBehind;
    const tanZ = -12.0;
    const tanLen = Math.hypot(tanX, tanZ);
    const rightX = -tanZ / tanLen;
    const rightZ = tanX / tanLen;

    // Exact yaw so local -Z aligns with road tangent + slight natural road-bend framing
    // keeping Sun (-28.2°) cleanly RIGHT of the left A-pillar & Matterhorn (-5.85°) dead-center-right!
    const roadYaw = Math.atan2(-tanX, -tanZ);
    const curv = (cxAhead - 2 * cx0 + cxBehind) * 0.35;
    state.heading = roadYaw + 0.095;
    state.steerAngle = damp(state.steerAngle, -curv * 4.5 - steerCmd * 0.55, 6.5, safeDt);

    const roadY0 = forestRoadY(state.z) + 0.14;
    const roadYAhead = forestRoadY(state.z - 3.5) + 0.14;
    const roadPitch = Math.atan2(roadYAhead - roadY0, 3.5);
    const suspHeave = Math.sin(elapsed * 8.4) * 0.0045 * clamp(Math.abs(state.speed) / 12, 0, 1);
    state.pitch = damp(state.pitch, roadPitch, 7.0, safeDt);
    state.roll = damp(state.roll, -curv * 0.22 - steerCmd * 0.025, 6.0, safeDt);

    _carPos.set(cx0 + rightX * state.laneU, roadY0 + suspHeave, state.z + rightZ * state.laneU);
    _carEuler.set(state.pitch, state.heading, state.roll, 'YXZ');
    _carQuat.setFromEuler(_carEuler);

    cockpitGroup.position.copy(_carPos);
    cockpitGroup.quaternion.copy(_carQuat);
    wheelPivot.rotation.z = state.steerAngle;

    // Sync driver POV camera cleanly inside the cockpit (exact 50° vertical FOV -> 79° horizontal FOV matching cover.jpg!)
    const eyeW = _eyeLocal.clone().applyQuaternion(_carQuat).add(_carPos);
    _lookLocal.set(-1.15 - curv * 4.5, 0.85, -28.0);
    const lookW = _lookLocal.clone().applyQuaternion(_carQuat).add(_carPos);
    camera.position.copy(eyeW);
    camera.lookAt(lookW);
    if (Math.abs(camera.fov - 50.0) > 0.1) {
      camera.fov = 50.0;
      camera.updateProjectionMatrix();
    }

    // Live analog speedometer & tachometer redraw (~12 Hz)
    state.kmh = Math.round(Math.abs(state.speed) * 3.6);
    state.rpm = Math.round(1150 + Math.abs(state.speed) * 3.6 * 42);
    gaugeRedrawAccum += safeDt;
    if (gaugeRedrawAccum >= 0.08) {
      gaugeRedrawAccum = 0;
      gauges.redraw(clamp(state.rpm / 7000, 0.14, 0.94), clamp(state.kmh / 160, 0.0, 0.98));
    }
  }

  const _savedClearCol = new THREE.Color();

  function renderMirrorPass(renderer, scene, oceanScene) {
    if (!state.driving) return;
    const prevVis = cockpitGroup.visible;
    cockpitGroup.visible = false;
    const prevTarget = renderer.getRenderTarget();
    renderer.getClearColor(_savedClearCol);
    const prevAlpha = renderer.getClearAlpha();

    // Pass 1: Interior Rear-View Mirror looking directly back down the receding double-yellow highway
    const rEye = _rearEye.clone().applyQuaternion(_carQuat).add(_carPos);
    const rLook = _rearLook.clone().applyQuaternion(_carQuat).add(_carPos);
    rearMirrorCam.position.copy(rEye);
    rearMirrorCam.lookAt(rLook);
    rearMirrorCam.updateMatrixWorld(true);
    renderer.setRenderTarget(rearMirrorTarget);
    renderer.setClearColor(0x0c111a, 1);
    renderer.clear(true, true, false);
    renderer.render(scene, rearMirrorCam);
    if (oceanScene) renderer.render(oceanScene, rearMirrorCam);

    // Pass 2: Left Wing Mirror looking outward rear-left over the lakeside asphalt edge & receding pines
    const wEye = _wingEye.clone().applyQuaternion(_carQuat).add(_carPos);
    const wLook = _wingLook.clone().applyQuaternion(_carQuat).add(_carPos);
    wingMirrorCam.position.copy(wEye);
    wingMirrorCam.lookAt(wLook);
    wingMirrorCam.updateMatrixWorld(true);
    renderer.setRenderTarget(wingMirrorTarget);
    renderer.setClearColor(0x0c111a, 1);
    renderer.clear(true, true, false);
    renderer.render(scene, wingMirrorCam);
    if (oceanScene) renderer.render(oceanScene, wingMirrorCam);

    renderer.setClearColor(_savedClearCol, prevAlpha);
    renderer.setRenderTarget(prevTarget);
    cockpitGroup.visible = prevVis;
  }

  return {
    cockpitGroup,
    parkedCar,
    state,
    enterCar,
    exitCar,
    update,
    renderMirrorPass,
    roadHeadingAt,
    getPickTargets: () => [parkedCar],
    dispose: () => {
      rearMirrorTarget.dispose();
      wingMirrorTarget.dispose();
      gauges.tex.dispose();
    },
  };
}
