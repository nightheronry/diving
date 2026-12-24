import * as THREE from 'three';
import { MEDIUM_GLSL } from './medium.js';

// ============================================================================
// Volumetric Underwater Marine Snow & Optical Bokeh Plankton System
// ============================================================================
// 3,000 GPU-driven particles wrapping continuously inside a 34x20x34m toroidal
// volume around the diver camera:
//   - Near-camera particles render as soft optical wide-angle bokeh discs
//   - Lit by real 2048x2048 underwater shadow map + Mie forward sun scatter
//   - Lights up organically inside the Underwater Dive-Torch beam (Key F)
//   - Completely culled above the ocean surface (zero sky artifacts)

export function createMarineSnowSystem(sharedUniforms, isMobile = false) {
  const maxCount = isMobile ? 1200 : 3000;
  let s = 918273;
  const rng = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const seeds = new Float32Array(maxCount * 3);
  const props = new Float32Array(maxCount * 3); // x = size, y = drift phase, z = particle type (0=fine silt, 1=organic flake)
  for (let i = 0; i < maxCount; i++) {
    seeds[i * 3 + 0] = rng();
    seeds[i * 3 + 1] = rng();
    seeds[i * 3 + 2] = rng();
    props[i * 3 + 0] = 0.45 + Math.pow(rng(), 2.2) * 1.85;
    props[i * 3 + 1] = rng() * Math.PI * 2;
    props[i * 3 + 2] = rng();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
  geo.setAttribute('aProp', new THREE.BufferAttribute(props, 3));

  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      ...sharedUniforms,
      uSnowScale: { value: 420.0 },
    },
    vertexShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;
      ${MEDIUM_GLSL}

      uniform float uSnowScale;
      attribute vec3 aProp;

      out vec3 vColor;
      out float vAlpha;
      out float vBokeh;
      out float vKind;

      void main() {
        float surfY = max(uWaveHeight, uCamWaveY);
        // Cull cleanly when camera is above the local water surface (Ocean OR Elevated Alpine Lake!)
        if (uCamPos.y > surfY + 0.35) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }

        // Seamless toroidal volume wrapping around camera (34m x 20m x 34m)
        vec3 box = vec3(34.0, 20.0, 34.0);
        float ph = aProp.y;
        vec3 drift = vec3(
          uTime * 0.14 + sin(uTime * 0.32 + ph) * 0.45,
          -uTime * (0.045 + 0.035 * aProp.z) + cos(uTime * 0.27 + ph * 1.3) * 0.25,
          uTime * 0.09 + cos(uTime * 0.29 + ph * 0.7) * 0.45
        );
        vec3 rel = fract(position + (drift - uCamPos) / box) - 0.5;
        vec3 wp = uCamPos + rel * box;

        // Strictly stay below local water surface
        if (wp.y > surfY - 0.18) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }

        vec3 toP = wp - uCamPos;
        float dist = length(toP);
        vec3 rd = toP / max(dist, 1e-4);

        vec4 mv = viewMatrix * vec4(wp, 1.0);
        if (mv.z > -0.35) {
          gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
          gl_PointSize = 0.0;
          vAlpha = 0.0;
          return;
        }

        // Real underwater shadow visibility + Mie forward sun scattering!
        float sh = shadow1(wp);
        float cosS = max(dot(rd, uSunDir), 0.0);
        float mie = 0.22 + 0.55 * pow(cosS, 2.2) + 1.25 * pow(cosS, 8.0);
        vec3 sunLit = sunE(wp) * (0.16 + 0.84 * sh) * mie;

        // Underwater Dive-Torch backscatter (Key F lights up floating marine snow inside beam!)
        vec3 torchLit = vec3(0.0);
        if (uDiveTorchOn > 0.5 && dist < 17.0) {
          float cosT = dot(rd, normalize(uCamFwd));
          float cone = ss(0.76, 0.98, cosT);
          float att = 1.0 / (1.0 + 0.08 * dist * dist);
          torchLit = vec3(1.95, 1.65, 1.18) * cone * att * 1.85;
        }

        // Near-field optical bokeh widening (wide-angle underwater lens focus falloff!)
        float nearBokeh = 1.0 - ss(0.45, 2.8, dist);
        float basePx = (aProp.x * 0.022 * uSnowScale) / max(-mv.z, 0.45);
        gl_PointSize = clamp(basePx * (1.0 + nearBokeh * 1.85), 1.1, 13.5);

        float boxEdge = (1.0 - ss(11.0, 16.5, max(abs(rel.x * box.x), abs(rel.z * box.z)))) *
          (1.0 - ss(6.5, 9.8, abs(rel.y * box.y)));
        float nearFade = ss(0.35, 1.05, dist);
        float surfFade = 1.0 - ss(surfY - 0.85, surfY - 0.18, wp.y);
        float uwCam = 1.0 - ss(surfY - 0.15, surfY + 0.20, uCamPos.y);

        vec3 tint = mix(vec3(0.58, 0.86, 0.94), vec3(0.88, 0.90, 0.78), aProp.z);
        vColor = tint * (sunLit * 0.34 + vec3(0.04, 0.12, 0.16)) + torchLit;
        vAlpha = boxEdge * nearFade * surfFade * uwCam * mix(0.42, 0.24, nearBokeh) * (0.65 + 0.35 * sin(uTime * 1.4 + ph * 4.0));
        vBokeh = nearBokeh;
        vKind = aProp.z;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec3 vColor;
      in float vAlpha;
      in float vBokeh;
      in float vKind;
      layout(location = 0) out vec4 fragColor;

      void main() {
        vec2 c = gl_PointCoord * 2.0 - 1.0;
        // Slight organic elongation for suspended marine flakes
        c.x *= mix(1.0, 1.45, vKind * (1.0 - vBokeh));
        float r2 = dot(c, c);
        if (r2 > 1.0) discard;
        float r = sqrt(r2);
        // Far particles: crisp soft Gaussian dot; near particles: optical cinema bokeh disc with subtle ring!
        float sharpDot = pow(1.0 - r2, 2.2);
        float bokehDisc = (1.0 - smoothstep(0.62, 1.0, r)) * (0.68 + 0.32 * smoothstep(0.45, 0.84, r));
        float shape = mix(sharpDot, bokehDisc, vBokeh);
        float a = shape * vAlpha;
        if (a < 0.002) discard;
        fragColor = vec4(vColor * a, a);
      }
    `,
  });
  Object.assign(mat.uniforms, sharedUniforms);

  const points = new THREE.Points(geo, mat);
  points.name = 'VolumetricMarineSnow';
  points.frustumCulled = false;
  points.renderOrder = 15;

  function setQuality(tier = 'auto') {
    const mult = tier === 'tv' ? 0.12 : tier === 'low' ? 0.38 : tier === 'mid' ? 0.72 : 1.0;
    geo.setDrawRange(0, Math.floor(maxCount * mult));
  }

  function update() {
    mat.uniforms.uSnowScale.value = Math.max(240, window.innerHeight * 0.52);
  }

  return {
    points,
    setQuality,
    update,
  };
}
