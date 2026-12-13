import * as THREE from 'three';
import { forestRoadX, forestRoadY } from './okinawa-creek.js';
import { ISLAND_CIRCUIT, sampleIslandCircuitAtS, wrapCircuitS } from './island-circuit.js';

// ============================================================================
// Direct Port of ammosu/forest-drive-bench (gpt-6.3-astra-persistent)
// Upgraded for Full 360° Island Circuit (1.07 km Continuous Closed Loop):
//  - Lakeside Forest Highway -> R=16m Mountain Bend -> Northern Arched Steel Bridge #1
//  - -> Continuous 420m Illuminated Underground Mountain Tunnel (Auto-Headlights + Sodium Reflections)
//  - -> West Mountain Tunnel Exit -> West Pass Road -> Volcanic Coastal Clifftop Drive
//  - -> East Headland Road -> Vermilion-Red Creek-Mouth Arch Bridge #2 -> R=9.5m Y-Interchange!
//  - Supports BOTH Iconic Cockpit POV (Dual Live Optical Mirrors + Analog Dials)
//    AND Exterior Sculpted Classic GT Coupe Chase Camera (Key V)!
// ============================================================================

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}
function damp(cur, target, rate, dt) {
  return cur + (target - cur) * (1 - Math.exp(-rate * dt));
}
function dampAngle(cur, target, rate, dt) {
  const diff = Math.atan2(Math.sin(target - cur), Math.cos(target - cur));
  return cur + diff * (1 - Math.exp(-rate * dt));
}

function createGaugeCanvasTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  function drawDial(cx, cy, r, labels, needleFrac, redFrom = 0.82) {
    const bg = ctx.createRadialGradient(cx, cy - r * 0.18, r * 0.08, cx, cy, r);
    bg.addColorStop(0, '#161b20');
    bg.addColorStop(0.82, '#080b0e');
    bg.addColorStop(1, '#040608');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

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

    const na = a0 + (a1 - a0) * clamp(needleFrac, 0, 1);
    ctx.strokeStyle = '#ff5418';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(na) * r * 0.16, cy - Math.sin(na) * r * 0.16);
    ctx.lineTo(cx + Math.cos(na) * r * 0.78, cy + Math.sin(na) * r * 0.78);
    ctx.stroke();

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

function createCockpitMaterial(sharedUniforms, { baseColor, roughness = 0.5, metalness = 0.05, clearcoat = 0.0, interior = true, emissive = [0, 0, 0] }) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    uniforms: {
      uBaseCol: { value: new THREE.Color(...baseColor) },
      uEmissiveCol: { value: new THREE.Color(...emissive) },
      uEmissiveGain: { value: 1.0 },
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
      uniform float uTime;
      uniform float uStorm;
      uniform float uLightning;
      uniform float uForestDrive;
      uniform float uCoastalTrail;
      uniform float uTunnelDark;
      uniform vec3 uAirSunDir;
      uniform vec3 uBaseCol;
      uniform vec3 uEmissiveCol;
      uniform float uEmissiveGain;
      uniform float uRough;
      uniform float uMetal;
      uniform float uClearcoat;
      uniform float uInterior;
      in vec3 vWPos;
      in vec3 vNorm;
      in vec2 vUv;
      layout(location = 0) out vec4 fragColor;

      const vec3 FD_SUN = vec3(-0.4702, 0.0993, -0.8769);
      const vec3 CT_SUN = vec3(-0.6200, 0.1450, 0.7711);

      void main() {
        vec3 n = normalize(vNorm);
        vec3 V = normalize(uCamPos - vWPos);
        if (dot(n, V) < 0.0) n = -n;
        float ndv = max(dot(n, V), 0.002);

        // Adapt exterior sun lighting cleanly across Forest Sunset, Coastal Sunset, Daylight Bridge & Dark Mountain Tunnel!
        vec3 sunDir = normalize(mix(mix(uAirSunDir, FD_SUN, uForestDrive), CT_SUN, uCoastalTrail));
        float ndl = max(dot(n, sunDir), 0.0);
        vec3 H = normalize(V + sunDir);
        float ndh = max(dot(n, H), 0.0);
        vec3 R = reflect(-V, n);

        float extVis = 1.0 - clamp(uTunnelDark, 0.0, 1.0) * 0.90;
        vec3 calmSun = mix(mix(vec3(2.2, 1.9, 1.45), vec3(3.2, 1.55, 0.58), uForestDrive), vec3(2.55, 1.52, 0.72), uCoastalTrail);
        vec3 sunCol = mix(calmSun, vec3(0.14, 0.20, 0.30) + vec3(1.1, 1.3, 1.7) * uLightning, uStorm) * extVis;
        vec3 skyTop = mix(mix(vec3(0.24, 0.44, 0.68), vec3(0.16, 0.25, 0.44), uForestDrive), vec3(0.03, 0.05, 0.09), uStorm) * extVis;
        vec3 skyHoriz = mix(mix(vec3(0.65, 0.78, 0.86), vec3(0.92, 0.46, 0.16), uForestDrive), vec3(0.06, 0.09, 0.14), uStorm) * extVis;
        vec3 envRefl = mix(skyHoriz, skyTop, clamp(R.y * 2.2, 0.0, 1.0));
        envRefl += sunCol * pow(max(dot(R, sunDir), 0.0), 20.0) * 0.55;

        // Rhythmic overhead warm sodium tunnel lamp sheen gliding across glossy hood & interior chrome inside the 420m tunnel!
        float tun = clamp(uTunnelDark, 0.0, 1.0);
        if (tun > 0.01) {
          float sodPulse = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(vWPos.x * 0.42 + vWPos.z * 0.42), 2.2);
          float topMask = clamp(R.y * 1.4 + 0.25, 0.0, 1.0);
          envRefl += vec3(1.18, 0.62, 0.19) * sodPulse * topMask * tun * 0.92;
        }

        float cabinShade = mix(1.0, 0.32, uInterior);
        float fres = 0.03 + 0.97 * pow(1.0 - ndv, 4.6);
        float specPow = mix(220.0, 18.0, uRough);
        float spec = pow(ndh, specPow) * mix(0.16, 1.25, uClearcoat + uMetal);

        vec3 tunAmb = vec3(0.035, 0.024, 0.016) * tun;
        vec3 amb = mix(vec3(0.014, 0.013, 0.014), skyTop * mix(0.42, 0.18, uInterior), n.y * 0.5 + 0.5) + tunAmb;
        vec3 col = uBaseCol * (amb + sunCol * ndl * mix(0.55, 0.22, uInterior))
          + envRefl * fres * (mix(0.08, 0.85, uClearcoat) + 0.36 * uMetal) * cabinShade
          + sunCol * spec * mix(0.48, 0.18, uInterior)
          + uEmissiveCol * uEmissiveGain;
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

  // Dual Live Optical Mirror Targets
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

  const pillarMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.024, 0.023, 0.022], roughness: 0.85, interior: true });
  const dashMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.018, 0.019, 0.021], roughness: 0.68, interior: true });
  const leatherMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.028, 0.024, 0.021], roughness: 0.44, interior: true });
  const stripeMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.76, 0.65, 0.42], roughness: 0.36, interior: false });
  const bodyGreenMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.012, 0.068, 0.066], roughness: 0.13, metalness: 0.24, clearcoat: 0.38, interior: false });
  const pianoMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.009, 0.010, 0.012], roughness: 0.18, clearcoat: 0.55, interior: true });
  const glassMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.015, 0.022, 0.028], roughness: 0.08, metalness: 0.15, clearcoat: 0.82, interior: false });
  const trimMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.22, 0.23, 0.24], roughness: 0.24, metalness: 0.85, interior: true });
  const chromeMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.58, 0.60, 0.62], roughness: 0.14, metalness: 0.94, clearcoat: 0.4, interior: false });
  const tireMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.020, 0.021, 0.023], roughness: 0.82, interior: false });
  const headlampMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.65, 0.62, 0.52], roughness: 0.12, clearcoat: 0.6, interior: false, emissive: [3.2, 2.75, 1.95] });
  const tailLampMat = createCockpitMaterial(sharedUniforms, { baseColor: [0.32, 0.02, 0.018], roughness: 0.16, clearcoat: 0.5, interior: false, emissive: [2.4, 0.14, 0.06] });

  // Local car coordinates: Forward = -Z, Right = +X, Up = +Y.
  // Driver eye sits at (-0.355, 1.233, 0.0) (exact route.hpp!).

  // 1. Curved Glossy Metallic British-Racing-Green Bonnet / Hood
  const hoodGeo = new THREE.PlaneGeometry(1.66, 1.38, 28, 16);
  const hp = hoodGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    const x = hp.getX(i);
    const y0 = hp.getY(i);
    const t = (y0 + 0.69) / 1.38;
    const nx = x / 0.83;
    const z = -1.04 - t * 1.38 + nx * nx * 0.14 * (1 - 0.4 * t);
    const y = 0.925 - 0.118 * t - 0.036 * nx * nx + 0.028 * Math.exp(-Math.pow((Math.abs(nx) - 0.70) * 4.2, 2));
    hp.setXYZ(i, x, y, z);
  }
  hoodGeo.computeVertexNormals();
  cockpitGroup.add(new THREE.Mesh(hoodGeo, bodyGreenMat));

  // 2. Sculpted Low Dashboard Pad & Flush Recessed Center Speaker Ring
  const dashTop = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.14, 0.54), dashMat);
  dashTop.position.set(0.0, 0.865, -0.84);
  cockpitGroup.add(dashTop);

  const speakerRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.0055, 8, 28), trimMat);
  speakerRing.rotation.x = Math.PI * 0.5;
  speakerRing.scale.set(1.25, 0.72, 1.0);
  speakerRing.position.set(0.055, 0.936, -0.82);
  cockpitGroup.add(speakerRing);
  const speakerDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.095, 0.006, 24), pianoMat);
  speakerDisk.scale.set(1.25, 1.0, 0.72);
  speakerDisk.position.set(0.055, 0.934, -0.82);
  cockpitGroup.add(speakerDisk);

  // 3. Sleek Contoured Arched Instrument Cowl Hood
  const cowlGeo = new THREE.BufferGeometry();
  const cSegU = 28;
  const cSegT = 8;
  const cPos = [];
  const cUv = [];
  const cIdx = [];
  for (let jt = 0; jt <= cSegT; jt++) {
    const t = jt / cSegT;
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

  const dialBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.04), pianoMat);
  dialBack.position.set(-0.355, 0.972, -0.718);
  cockpitGroup.add(dialBack);

  // 4. Crisp Illuminated Analog Tachometer & Speedometer Cluster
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
        fragColor = vec4(c * 1.18, 1.0);
      }
    `,
  });
  const dialPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), dialMat);
  dialPlate.position.set(-0.355, 0.985, -0.688);
  dialPlate.rotation.x = -0.18;
  cockpitGroup.add(dialPlate);

  // 5. Leather-Wrapped Sports Steering Wheel with Iconic Cream 12-o'clock Centering Stripe
  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(-0.355, 0.935, -0.485);
  wheelPivot.rotation.x = -0.26;
  wheelPivot.add(new THREE.Mesh(new THREE.TorusGeometry(0.166, 0.0195, 18, 56), leatherMat));
  const topBand = new THREE.Mesh(new THREE.TorusGeometry(0.1665, 0.0203, 14, 14, 0.16), stripeMat);
  topBand.rotation.z = Math.PI * 0.5 - 0.08;
  wheelPivot.add(topBand);
  wheelPivot.add(new THREE.Mesh(new THREE.TorusGeometry(0.149, 0.0028, 8, 48), trimMat));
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

  // 6. Dark Charcoal Matte Left & Right A-Pillars + Upper Roof Header
  function addPillar(side) {
    const pBot = new THREE.Vector3(side * 0.87, 0.86, -0.94);
    const pTop = new THREE.Vector3(side * 0.76, 1.50, -0.50);
    const d = new THREE.Vector3().subVectors(pTop, pBot);
    const len = d.length();
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.050, len, 12), pillarMat);
    pillar.position.copy(pBot).addScaledVector(d, 0.5);
    pillar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    cockpitGroup.add(pillar);
    const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, len, 8), pianoMat);
    trim.position.copy(pillar.position).add(new THREE.Vector3(-side * 0.038, 0, -0.012));
    trim.quaternion.copy(pillar.quaternion);
    cockpitGroup.add(trim);
  }
  addPillar(-1);
  addPillar(1);

  const headerBar = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.085, 0.24), pillarMat);
  headerBar.position.set(0.0, 1.515, -0.50);
  cockpitGroup.add(headerBar);

  const doorSill = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.25), dashMat);
  doorSill.position.set(-0.84, 0.84, -0.45);
  cockpitGroup.add(doorSill);

  // 7. Interior Rear-View Mirror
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

  // 8. Left Wing Mirror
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

  // ============================================================================
  // 9. Sculpted Classic Metallic British-Racing-Green GT Fastback Coupe (Exterior)
  //    Smooth curved ExtrudeGeometry fastback silhouette + beveled haunches + quad circular
  //    ruby GT tail-lights + chrome bumpers + spinning multi-spoke alloy wheels!
  //    Serves BOTH as parked car beside Estuary Pier AND live Exterior Chase Cam car (Key V)!
  //    Local Forward = -Z (matching cockpitGroup & _carQuat!)
  // ============================================================================
  const parkedCar = new THREE.Group();
  parkedCar.name = 'ForestDriveExteriorCar';

  // Helper: extrude a smooth 2D side-profile (px: rear -2.1 .. nose +2.15, py: height) symmetrically across car width X
  function makeSculptedProfile(shape, width, bevelSize, bevelThick, bevelSegs = 5) {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: width,
      bevelEnabled: true,
      bevelThickness: bevelThick,
      bevelSize,
      bevelSegments: bevelSegs,
      curveSegments: 16,
    });
    geo.translate(0, 0, -width * 0.5);
    // Rotate +90° around Y: (px, py, pz) -> (pz, py, -px) so px=+2.15 maps to nose z=-2.15, pz spans X width!
    geo.rotateY(Math.PI * 0.5);
    geo.computeVertexNormals();
    return geo;
  }

  // 9a. Sculpted Lower GT Fastback Body (swooping bonnet, muscular haunches, tucked Kammback ducktail!)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.06, 0.34);
  bodyShape.lineTo(2.04, 0.32);
  bodyShape.quadraticCurveTo(2.22, 0.36, 2.20, 0.56); // rounded nose chin
  bodyShape.quadraticCurveTo(2.14, 0.72, 1.82, 0.77); // tapered headlamp brow
  bodyShape.bezierCurveTo(1.42, 0.84, 1.02, 0.87, 0.68, 0.88); // long sculpted GT bonnet
  bodyShape.lineTo(-0.98, 0.89); // crisp waist beltline
  bodyShape.quadraticCurveTo(-1.46, 0.94, -1.86, 0.84); // muscular rear fender haunch
  bodyShape.quadraticCurveTo(-2.12, 0.79, -2.14, 0.62); // classic Kammback ducktail rear
  bodyShape.quadraticCurveTo(-2.14, 0.40, -2.06, 0.34);
  const bodyGeo = makeSculptedProfile(bodyShape, 1.56, 0.11, 0.14, 5);
  parkedCar.add(new THREE.Mesh(bodyGeo, bodyGreenMat));

  // 9b. Narrower Curved Teardrop Fastback Coupe Roof & Greenhouse
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.58, 0.82);
  cabinShape.lineTo(0.74, 0.82);
  cabinShape.quadraticCurveTo(0.46, 1.14, 0.16, 1.30); // sleek raked windshield
  cabinShape.bezierCurveTo(-0.16, 1.37, -0.56, 1.36, -0.92, 1.24); // curved coupe roofline
  cabinShape.quadraticCurveTo(-1.32, 1.08, -1.58, 0.82); // flowing fastback C-pillar slope
  const cabinGeo = makeSculptedProfile(cabinShape, 1.08, 0.08, 0.14, 4);
  parkedCar.add(new THREE.Mesh(cabinGeo, bodyGreenMat));

  // Glossy dark-tinted fastback rear windshield, raked front windshield & side windows flush on the sculpted greenhouse!
  const rearWin = new THREE.Mesh(new THREE.PlaneGeometry(1.10, 0.72), glassMat);
  rearWin.position.set(0, 1.11, 1.22);
  rearWin.rotation.x = -0.96;
  parkedCar.add(rearWin);
  const frontWin = new THREE.Mesh(new THREE.PlaneGeometry(1.10, 0.68), glassMat);
  frontWin.position.set(0, 1.13, -0.50);
  frontWin.rotation.x = 0.86;
  parkedCar.add(frontWin);
  for (const s of [-1, 1]) {
    const sideWin = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.30), glassMat);
    sideWin.position.set(s * 0.69, 1.10, 0.24);
    sideWin.rotation.y = s * Math.PI * 0.5;
    parkedCar.add(sideWin);
  }

  // Dark recessed rear tail panel, chrome side spears, side wing mirrors & sleek rear diffuser (flush outside 0.11m bevel!)
  const rearPanel = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.26, 0.06), pianoMat);
  rearPanel.position.set(0, 0.60, 2.24);
  parkedCar.add(rearPanel);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.04), stripeMat);
  plate.position.set(0, 0.58, 2.275);
  parkedCar.add(plate);
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.14, 0.16), pianoMat);
  diffuser.position.set(0, 0.28, 2.18);
  parkedCar.add(diffuser);

  for (const s of [-1, 1]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 2.24), pianoMat);
    skirt.position.set(s * 0.90, 0.32, 0.02);
    parkedCar.add(skirt);
    const trimLine = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.030, 3.72), chromeMat);
    trimLine.position.set(s * 0.925, 0.64, 0.02);
    parkedCar.add(trimLine);
    // Streamlined bullet-style chrome/green exterior wing mirrors
    const sm = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), chromeMat);
    sm.scale.set(1.25, 0.78, 1.55);
    sm.position.set(s * 0.84, 0.96, -0.58);
    parkedCar.add(sm);
  }

  // Curved chrome front & rear bumpers + classic oval racing grille
  const fBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.66, 12), chromeMat);
  fBumper.rotation.z = Math.PI * 0.5;
  fBumper.position.set(0, 0.38, -2.33);
  parkedCar.add(fBumper);
  const rBumper = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 1.66, 12), chromeMat);
  rBumper.rotation.z = Math.PI * 0.5;
  rBumper.position.set(0, 0.41, 2.29);
  parkedCar.add(rBumper);
  const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.82, 14), chromeMat);
  grille.rotation.z = Math.PI * 0.5;
  grille.position.set(0, 0.52, -2.31);
  parkedCar.add(grille);

  for (const s of [-1, 1]) {
    // Classic circular chrome-bezel warm halogen headlamps
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.145, 0.06, 18), chromeMat);
    bezel.rotation.x = Math.PI * 0.5;
    bezel.position.set(s * 0.62, 0.65, -2.26);
    parkedCar.add(bezel);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.04, 16), headlampMat);
    lamp.rotation.x = Math.PI * 0.5;
    lamp.position.set(s * 0.62, 0.65, -2.285);
    parkedCar.add(lamp);

    // Classic Quad Circular Chrome-Bezel Glowing Ruby GT Tail-Lights (clearly visible in Chase Cam!)
    for (const tx of [0.46, 0.67]) {
      const tBez = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.088, 0.05, 16), chromeMat);
      tBez.rotation.x = Math.PI * 0.5;
      tBez.position.set(s * tx, 0.61, 2.265);
      parkedCar.add(tBez);
      const tLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 16), tailLampMat);
      tLamp.rotation.x = Math.PI * 0.5;
      tLamp.position.set(s * tx, 0.61, 2.285);
      parkedCar.add(tLamp);
    }

    // Twin chrome sport exhaust pipes
    for (const ex of [0.38, 0.50]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.24, 10), chromeMat);
      pipe.rotation.x = Math.PI * 0.5;
      pipe.position.set(s * ex, 0.26, 2.28);
      parkedCar.add(pipe);
    }
  }

  // 4 Spinning Multi-Spoke Alloy Wheels (front pair steer dynamically!)
  const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.23, 20);
  wheelGeo.rotateZ(Math.PI * 0.5);
  const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.245, 16);
  rimGeo.rotateZ(Math.PI * 0.5);
  const spokeGeo = new THREE.BoxGeometry(0.252, 0.36, 0.042);

  const extWheelSteerPivots = [];
  const extWheelSpinGroups = [];
  for (const wz of [-1.32, 1.32]) {
    const isFront = wz < 0;
    for (const wx of [-0.87, 0.87]) {
      const steerPiv = new THREE.Group();
      steerPiv.position.set(wx, 0.32, wz);
      const spinGrp = new THREE.Group();
      spinGrp.add(new THREE.Mesh(wheelGeo, tireMat));
      spinGrp.add(new THREE.Mesh(rimGeo, chromeMat));
      for (let sp = 0; sp < 3; sp++) {
        const sk = new THREE.Mesh(spokeGeo, pianoMat);
        sk.rotation.x = (sp * Math.PI) / 3;
        spinGrp.add(sk);
      }
      steerPiv.add(spinGrp);
      parkedCar.add(steerPiv);
      if (isFront) extWheelSteerPivots.push(steerPiv);
      extWheelSpinGroups.push(spinGrp);
    }
  }

  function resetParkedPose() {
    const parkZ = -184.0;
    const parkX = forestRoadX(parkZ) + 2.2;
    parkedCar.position.set(parkX, forestRoadY(parkZ) + 0.14, parkZ);
    // Align local -Z forward along road heading North
    const dx = forestRoadX(parkZ - 6.0) - forestRoadX(parkZ);
    const yaw = Math.atan2(-dx, 6.0);
    parkedCar.rotation.set(0, yaw, 0, 'YXZ');
    headlampMat.uniforms.uEmissiveGain.value = 0.08;
    tailLampMat.uniforms.uEmissiveGain.value = 0.18;
  }
  resetParkedPose();

  // ============================================================================
  // Interactive Full-360° Island Circuit Driving State & Spline Dynamics
  // ============================================================================
  const startS = ISLAND_CIRCUIT.sFromForestZ(-214.0);
  const state = {
    driving: false,
    autoCruise: true,
    camMode: 0, // 0 = Cockpit POV, 1 = Exterior Chase Cam
    manualLights: false,
    headlightsOn: false,
    s: startS,
    x: forestRoadX(-214.0),
    y: forestRoadY(-214.0) + 0.14,
    z: -214.0,
    laneU: 1.56,
    speed: 13.8,
    steerAngle: 0,
    heading: 0,
    pitch: 0,
    roll: 0,
    kmh: 50,
    rpm: 2750,
    wheelSpin: 0,
    segmentId: 'forest-highway',
    segmentName: '🌲 森林公路 · 夕陽林道',
    progress: startS / ISLAND_CIRCUIT.totalLength,
    laps: 0,
    tunnelFactor: 0.0,
    coastalFactor: 0.0,
    forestFactor: 1.0,
    bridgeFactor: 0.0,
  };

  let gaugeRedrawAccum = 0;
  let smoothTunnelDark = 0.0;
  let smoothHeadlightOn = 0.0;

  const _carPos = new THREE.Vector3();
  const _carQuat = new THREE.Quaternion();
  const _carEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const _eyeLocal = new THREE.Vector3(-0.355, 1.233, 0.0);
  const _lookLocal = new THREE.Vector3();
  const _rearEye = new THREE.Vector3(0.0, 1.38, 0.45);
  const _rearLook = new THREE.Vector3(-0.35, 1.15, 28.0);
  const _wingEye = new THREE.Vector3(-1.08, 1.10, -0.55);
  const _wingLook = new THREE.Vector3(-2.65, 1.05, 24.0);
  const _hlPosLocal = new THREE.Vector3(0.0, 0.72, -2.05);
  const _hlDirLocal = new THREE.Vector3(0.0, -0.065, -1.0).normalize();
  const _chaseCamPos = new THREE.Vector3();
  const _chaseCamLook = new THREE.Vector3();
  const _chaseDesiredPos = new THREE.Vector3();
  const _chaseDesiredLook = new THREE.Vector3();
  let chaseCamInitialized = false;

  function roadHeadingAt(z) {
    const dx = forestRoadX(z - 4.0) - forestRoadX(z + 4.0);
    return Math.atan2(-dx, 8.0);
  }

  function syncPoseInstantAtS(sVal) {
    state.s = wrapCircuitS(sVal);
    const fr = sampleIslandCircuitAtS(state.s);
    state.x = fr.x;
    state.y = fr.y;
    state.z = fr.z;
    state.laneU = fr.idealLaneU;
    state.segmentId = fr.segmentId;
    state.segmentName = fr.segmentName;
    state.progress = fr.progress;
    state.tunnelFactor = fr.tunnelFactor;
    state.coastalFactor = fr.coastalFactor;
    state.forestFactor = fr.forestFactor;
    state.bridgeFactor = fr.bridgeFactor;
    smoothTunnelDark = fr.tunnelFactor;
    const roadYaw = Math.atan2(-fr.tanX, -fr.tanZ);
    state.heading = roadYaw + 0.095 * fr.coverWeight;
    state.pitch = Math.atan2(fr.tanY, Math.hypot(fr.tanX, fr.tanZ));
    state.roll = 0.0;
    state.steerAngle = clamp(-fr.curv * 3.8, -0.95, 0.95);
    chaseCamInitialized = false;

    const hlNeed = state.manualLights || fr.tunnelFactor > 0.12 || (sharedUniforms.uStorm?.value || 0) > 0.35;
    state.headlightsOn = hlNeed;
    smoothHeadlightOn = hlNeed ? 1.0 : 0.0;

    _carPos.set(fr.x + fr.rightX * state.laneU, fr.y, fr.z + fr.rightZ * state.laneU);
    _carEuler.set(state.pitch, state.heading, state.roll, 'YXZ');
    _carQuat.setFromEuler(_carEuler);
    cockpitGroup.position.copy(_carPos);
    cockpitGroup.quaternion.copy(_carQuat);
    parkedCar.position.copy(_carPos);
    parkedCar.quaternion.copy(_carQuat);
    syncSharedCarUniforms();
  }

  function syncSharedCarUniforms() {
    if (sharedUniforms.uTunnelDark) {
      sharedUniforms.uTunnelDark.value = state.driving ? smoothTunnelDark : 0.0;
    }
    if (sharedUniforms.uCarHeadlightOn) {
      sharedUniforms.uCarHeadlightOn.value = state.driving ? smoothHeadlightOn : 0.0;
    }
    if (sharedUniforms.uCarHeadlightPos && state.driving) {
      sharedUniforms.uCarHeadlightPos.value.copy(_hlPosLocal).applyQuaternion(_carQuat).add(_carPos);
    }
    if (sharedUniforms.uCarHeadlightDir && state.driving) {
      sharedUniforms.uCarHeadlightDir.value.copy(_hlDirLocal).applyQuaternion(_carQuat).normalize();
    }
  }

  function applyVisibilityForCamMode() {
    if (!state.driving) {
      cockpitGroup.visible = false;
      parkedCar.visible = true;
      return;
    }
    const isChase = state.camMode === 1;
    cockpitGroup.visible = !isChase;
    parkedCar.visible = isChase;
  }

  function enterCar(zOrOpts = -214.0, autoCruise = true) {
    let targetS = ISLAND_CIRCUIT.sFromForestZ(-214.0);
    let cruise = autoCruise;
    let cam = state.camMode;
    if (typeof zOrOpts === 'object' && zOrOpts !== null) {
      if (typeof zOrOpts.s === 'number') targetS = zOrOpts.s;
      else if (typeof zOrOpts.landmark === 'string') targetS = ISLAND_CIRCUIT.sForLandmark(zOrOpts.landmark);
      else if (typeof zOrOpts.z === 'number') targetS = ISLAND_CIRCUIT.sFromForestZ(zOrOpts.z);
      if (typeof zOrOpts.autoCruise === 'boolean') cruise = zOrOpts.autoCruise;
      if (typeof zOrOpts.camMode === 'number') cam = zOrOpts.camMode & 1;
    } else if (typeof zOrOpts === 'number') {
      targetS = ISLAND_CIRCUIT.sFromForestZ(zOrOpts);
    }

    state.driving = true;
    state.autoCruise = cruise;
    state.camMode = cam;
    syncPoseInstantAtS(targetS);
    const fr = sampleIslandCircuitAtS(state.s);
    state.speed = cruise ? fr.cruiseSpeed : 0.0;
    state.kmh = Math.round(Math.abs(state.speed) * 3.6);
    state.rpm = Math.round(1150 + state.kmh * 42);
    applyVisibilityForCamMode();
    gauges.redraw(cruise ? 0.42 : 0.16, clamp(state.kmh / 160, 0.0, 0.98));
  }

  function exitCar() {
    state.driving = false;
    smoothTunnelDark = 0.0;
    smoothHeadlightOn = 0.0;
    if (sharedUniforms.uTunnelDark) sharedUniforms.uTunnelDark.value = 0.0;
    if (sharedUniforms.uCarHeadlightOn) sharedUniforms.uCarHeadlightOn.value = 0.0;
    cockpitGroup.visible = false;
    parkedCar.visible = true;
    resetParkedPose();
  }

  function setCameraMode(mode) {
    state.camMode = ((mode % 2) + 2) % 2;
    chaseCamInitialized = false;
    applyVisibilityForCamMode();
  }

  function toggleLights(forceState = null) {
    state.manualLights = forceState === null ? !state.manualLights : Boolean(forceState);
  }

  function setS(newS, autoCruise = null) {
    if (typeof autoCruise === 'boolean') state.autoCruise = autoCruise;
    syncPoseInstantAtS(newS);
    const fr = sampleIslandCircuitAtS(state.s);
    if (state.autoCruise) state.speed = fr.cruiseSpeed;
  }

  function gotoLandmark(landmarkId, autoCruise = null) {
    setS(ISLAND_CIRCUIT.sForLandmark(landmarkId), autoCruise);
  }

  function update(dt, elapsed, input, camera) {
    if (!state.driving) return;
    const safeDt = Math.min(Math.max(dt, 0.001), 0.05);

    const frNow = sampleIslandCircuitAtS(state.s);
    if (input.fwd || input.back) state.autoCruise = false;
    const targetSpeed = state.autoCruise
      ? frNow.cruiseSpeed
      : input.fwd
        ? 25.5
        : input.back
          ? -6.5
          : 0.0;
    state.speed = damp(state.speed, targetSpeed, input.fwd || input.back ? 2.6 : 1.9, safeDt);

    // Advance seamlessly along closed 1,067.7m 360° Island Circuit (wraps smoothly in BOTH forward & reverse!)
    const prevS = state.s;
    const rawNextS = prevS + state.speed * safeDt;
    if (rawNextS >= ISLAND_CIRCUIT.totalLength) state.laps += 1;
    else if (rawNextS < 0) state.laps = Math.max(0, state.laps - 1);
    state.s = wrapCircuitS(rawNextS);

    const fr = sampleIslandCircuitAtS(state.s);
    state.x = fr.x;
    state.y = fr.y;
    state.z = fr.z;
    state.segmentId = fr.segmentId;
    state.segmentName = fr.segmentName;
    state.progress = fr.progress;
    state.tunnelFactor = fr.tunnelFactor;
    state.coastalFactor = fr.coastalFactor;
    state.forestFactor = fr.forestFactor;
    state.bridgeFactor = fr.bridgeFactor;

    const steerCmd = (input.left ? -1 : 0) + (input.right ? 1 : 0);
    const maxLane = fr.maxLaneU;
    if (steerCmd !== 0) {
      state.laneU = clamp(
        state.laneU + steerCmd * 3.0 * safeDt * clamp(Math.abs(state.speed) / 6.0, 0.35, 1.35),
        -maxLane,
        maxLane
      );
    } else if (state.autoCruise) {
      const targetLane = clamp(fr.idealLaneU + Math.sin(elapsed * 0.45) * 0.06 * (maxLane > 1.0 ? 1.0 : 0.25), -maxLane, maxLane);
      state.laneU = damp(state.laneU, targetLane, 2.2, safeDt);
    } else {
      state.laneU = clamp(state.laneU, -maxLane, maxLane);
    }

    // Exact 360° road yaw (angle-wrapped so crossing ±π NEVER flips!) + gentle cover.jpg bias only near z=-214
    const roadYaw = Math.atan2(-fr.tanX, -fr.tanZ);
    const targetHeading = roadYaw + 0.095 * fr.coverWeight;
    state.heading = dampAngle(state.heading, targetHeading, 9.0, safeDt);

    // Coordinate-frame-invariant signed road curvature drives steering wheel & body roll smoothly around EVERY turn!
    const curvScaled = clamp(fr.curv * 14.0, -0.95, 0.95);
    state.steerAngle = damp(state.steerAngle, -curvScaled * 1.15 - steerCmd * 0.55, 6.5, safeDt);

    const roadPitch = Math.atan2(fr.tanY, Math.hypot(fr.tanX, fr.tanZ));
    const suspHeave = Math.sin(elapsed * 8.4) * 0.0045 * clamp(Math.abs(state.speed) / 12, 0, 1);
    state.pitch = damp(state.pitch, roadPitch, 7.5, safeDt);
    state.roll = damp(state.roll, -curvScaled * 0.052 - steerCmd * 0.025, 6.5, safeDt);

    _carPos.set(fr.x + fr.rightX * state.laneU, fr.y + suspHeave, fr.z + fr.rightZ * state.laneU);
    _carEuler.set(state.pitch, state.heading, state.roll, 'YXZ');
    _carQuat.setFromEuler(_carEuler);

    // Sync Tunnel Darkness & Automatic Halogen Headlights (turns on smoothly in tunnel or storm, or via L key!)
    const stormAmt = sharedUniforms.uStorm?.value || 0.0;
    smoothTunnelDark = damp(smoothTunnelDark, fr.tunnelFactor, 4.5, safeDt);
    const wantHL = state.manualLights || fr.tunnelFactor > 0.10 || stormAmt > 0.35;
    state.headlightsOn = wantHL;
    smoothHeadlightOn = damp(smoothHeadlightOn, wantHL ? 1.0 : 0.0, 5.5, safeDt);
    syncSharedCarUniforms();

    // Update cockpit transform & steering wheel
    cockpitGroup.position.copy(_carPos);
    cockpitGroup.quaternion.copy(_carQuat);
    wheelPivot.rotation.z = state.steerAngle;

    // Update exterior sculpted GT coupe transform, spinning alloy wheels, steered front wheels & lamp glow!
    parkedCar.position.copy(_carPos);
    parkedCar.quaternion.copy(_carQuat);
    state.wheelSpin += (state.speed * safeDt) / 0.32;
    for (const w of extWheelSpinGroups) w.rotation.x = -state.wheelSpin;
    const frontSteer = clamp(state.steerAngle * 0.32, -0.45, 0.45);
    for (const p of extWheelSteerPivots) p.rotation.y = frontSteer;
    headlampMat.uniforms.uEmissiveGain.value = 0.14 + 1.15 * smoothHeadlightOn;
    tailLampMat.uniforms.uEmissiveGain.value = (input.back ? 1.65 : 0.55) + 0.55 * smoothHeadlightOn;

    // Sync active camera (Mode 0 = Iconic Cockpit POV; Mode 1 = Exterior Chase Cam!)
    if (state.camMode === 0) {
      const eyeW = _eyeLocal.clone().applyQuaternion(_carQuat).add(_carPos);
      // Center look cleanly along the road, keeping classic cover.jpg framing bias ONLY near z=-214
      const lookX = -0.355 - 0.80 * fr.coverWeight + curvScaled * 3.2;
      _lookLocal.set(lookX, 0.96 - 0.11 * fr.coverWeight, -28.0);
      const lookW = _lookLocal.clone().applyQuaternion(_carQuat).add(_carPos);
      camera.position.copy(eyeW);
      camera.lookAt(lookW);
      if (Math.abs(camera.fov - 50.0) > 0.1) {
        camera.fov = 50.0;
        camera.updateProjectionMatrix();
      }
    } else {
      // Smooth Exterior Chase Camera: tightens gently inside tunnel & narrow coastal lane so it NEVER clips rock walls or tunnel roof!
      const tight = Math.max(smoothTunnelDark, fr.coastalFactor * 0.45);
      const camBack = 5.95 - tight * 1.45;
      const camUp = 2.28 - tight * 0.48;
      const sideSwing = -curvScaled * 0.55;
      _chaseDesiredPos.set(sideSwing, camUp, camBack).applyQuaternion(_carQuat).add(_carPos);
      _chaseDesiredLook.set(curvScaled * 1.4, 1.05, -16.0).applyQuaternion(_carQuat).add(_carPos);
      if (!chaseCamInitialized) {
        _chaseCamPos.copy(_chaseDesiredPos);
        _chaseCamLook.copy(_chaseDesiredLook);
        chaseCamInitialized = true;
      } else {
        const followRate = 1.0 - Math.exp(-8.5 * safeDt);
        _chaseCamPos.lerp(_chaseDesiredPos, followRate);
        _chaseCamLook.lerp(_chaseDesiredLook, followRate);
      }
      camera.position.copy(_chaseCamPos);
      camera.lookAt(_chaseCamLook);
      if (Math.abs(camera.fov - 56.0) > 0.1) {
        camera.fov = 56.0;
        camera.updateProjectionMatrix();
      }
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
    if (!state.driving || state.camMode !== 0) return;
    const prevVis = cockpitGroup.visible;
    cockpitGroup.visible = false;
    const prevTarget = renderer.getRenderTarget();
    renderer.getClearColor(_savedClearCol);
    const prevAlpha = renderer.getClearAlpha();

    // Pass 1: Interior Rear-View Mirror looking directly back down receding road / tunnel / bridge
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

    // Pass 2: Left Wing Mirror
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
    setCameraMode,
    toggleLights,
    setS,
    gotoLandmark,
    update,
    renderMirrorPass,
    roadHeadingAt,
    getCircuitInfo: () => ({
      totalLength: ISLAND_CIRCUIT.totalLength,
      segments: ISLAND_CIRCUIT.segments,
    }),
    getPickTargets: () => [parkedCar],
    dispose: () => {
      rearMirrorTarget.dispose();
      wingMirrorTarget.dispose();
      gauges.tex.dispose();
    },
  };
}
