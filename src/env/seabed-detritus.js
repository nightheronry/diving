import * as THREE from 'three';
import { MEDIUM_GLSL, FRAG_TOKSVIG_GLSL } from './medium.js';

// ============================================================================
// Seabed Micro-Detritus System (~8,600 Instanced Coral Branches, Seashells &
// Basalt Pebbles scattered asynchronously via Background Web Worker!)
// ============================================================================

function createCoralTwigGeometry() {
  // Asymmetric fractured branching dead-coral rubble shard (low poly, crisp silhouettes!)
  const geo = new THREE.DodecahedronGeometry(0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    // Elongate into an organic bifurcated coral stick with porous ridges
    x *= 1.85;
    y *= 0.65;
    z *= 0.72 + Math.sin(x * 3.1) * 0.28;
    if (x > 0.25) z += (x - 0.25) * 0.55;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createScallopShellGeometry() {
  // Fluted curved fan-shaped scallop half-shell
  const geo = new THREE.SphereGeometry(0.5, 7, 5, 0, Math.PI * 1.15, 0.2, Math.PI * 0.55);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const flute = Math.sin(Math.atan2(z, x) * 9.0) * 0.045;
    pos.setXYZ(i, x * 1.15, y * 0.52 + flute, z * 1.15);
  }
  geo.computeVertexNormals();
  return geo;
}

function createPebbleGeometry() {
  const geo = new THREE.IcosahedronGeometry(0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = 0.85 + 0.26 * Math.sin(x * 5.2 + y * 3.7 + z * 4.1);
    pos.setXYZ(i, x * n * 1.12, y * n * 0.62, z * n * 0.96);
  }
  geo.computeVertexNormals();
  return geo;
}

function createDetritusMaterial(sharedUniforms, specStrength = 0.22, roughBase = 0.58) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      ...sharedUniforms,
      uSpecStr: { value: specStrength },
      uRoughBase: { value: roughBase },
    },
    vertexShader: /* glsl */ `
      out vec3 vWPos;
      out vec3 vWNorm;
      out vec3 vCol;
      void main() {
        vec4 lp = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
          lp = instanceMatrix * lp;
          n = mat3(instanceMatrix) * n;
        #endif
        vec4 wp = modelMatrix * lp;
        vWPos = wp.xyz;
        vWNorm = normalize(mat3(modelMatrix) * n);
        #ifdef USE_INSTANCING_COLOR
          vCol = instanceColor;
        #else
          vCol = vec3(0.75);
        #endif
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;
      ${MEDIUM_GLSL}
      ${FRAG_TOKSVIG_GLSL}

      uniform float uSpecStr;
      uniform float uRoughBase;
      in vec3 vWPos;
      in vec3 vWNorm;
      in vec3 vCol;
      layout(location = 0) out vec4 fragColor;

      void main() {
        float dist = length(vWPos - uCamPos);
        if (dist > 78.0) discard;

        vec3 N = normalize(vWNorm);
        TP dtp = tri(vWPos, N, 1.65);
        N = normalize(N + dtp.n * 0.42);
        vec3 V = normalize(uCamPos - vWPos);
        vec3 L = uSunDir;

        float ndl = max(dot(N, L), 0.0);
        float sh = shadow4(vWPos + N * 0.08);
        vec3 ca = causRGB(vWPos, dist);
        vec3 E = sunE(vWPos) * sh;
        vec3 am = amb(vWPos, N) + sideLight(vWPos, N);

        // Micro-albedo with subtle calcified crevice darkening
        vec3 alb = vCol * (0.76 + 0.36 * dtp.h);
        vec3 H = normalize(V + L);
        float rough = toksvigRoughness(N, uRoughBase);
        float specPow = mix(96.0, 14.0, rough);
        float spec = pow(max(dot(N, H), 0.0), specPow) * uSpecStr * sh * ndl;

        vec3 lit = alb * (E * ndl * (0.55 + 1.15 * ca) + am) + E * spec;
        vec3 col = fog(lit, vWPos);
        fragColor = vec4(col, 1.0);
      }
    `,
  });
  Object.assign(mat.uniforms, sharedUniforms);
  return mat;
}

export function spawnSeabedDetritusAsync(scene, terrain, sharedUniforms, isMobile = false) {
  const group = new THREE.Group();
  group.name = 'SeabedMicroDetritus';
  scene.add(group);

  const meshes = [];
  let maxCounts = [];
  let currentQuality = 'auto';

  function applyQuality(tier = 'auto') {
    currentQuality = tier;
    const mult = tier === 'tv' ? 0.10 : tier === 'low' ? 0.34 : tier === 'mid' ? 0.68 : 1.0;
    for (let i = 0; i < meshes.length; i++) {
      meshes[i].count = Math.max(0, Math.floor(maxCounts[i] * mult));
    }
  }

  if (typeof Worker !== 'undefined' && terrain?.wp && terrain?.wn) {
    const worker = new Worker(new URL('./seabed-detritus-worker.js', import.meta.url), {
      type: 'module',
    });
    const scale = isMobile ? 0.45 : 1.0;
    worker.postMessage({
      wp: terrain.wp,
      wn: terrain.wn,
      nv: terrain.nv,
      counts: {
        coral: Math.round(3400 * scale),
        shell: Math.round(2800 * scale),
        pebble: Math.round(2400 * scale),
      },
    });

    worker.onmessage = (ev) => {
      worker.terminate();
      const { coralMats, coralCols, nCoral, shellMats, shellCols, nShell, pebbleMats, pebbleCols, nPebble } = ev.data;

      const buildLayer = (geo, mat, matsArr, colsArr, count) => {
        const inst = new THREE.InstancedMesh(geo, mat, count);
        inst.instanceMatrix.array.set(matsArr);
        inst.instanceMatrix.needsUpdate = true;
        inst.instanceColor = new THREE.InstancedBufferAttribute(colsArr, 3);
        inst.frustumCulled = false;
        group.add(inst);
        meshes.push(inst);
        maxCounts.push(count);
      };

      buildLayer(createCoralTwigGeometry(), createDetritusMaterial(sharedUniforms, 0.18, 0.68), coralMats, coralCols, nCoral);
      buildLayer(createScallopShellGeometry(), createDetritusMaterial(sharedUniforms, 0.42, 0.34), shellMats, shellCols, nShell);
      buildLayer(createPebbleGeometry(), createDetritusMaterial(sharedUniforms, 0.24, 0.56), pebbleMats, pebbleCols, nPebble);
      applyQuality(currentQuality);
    };
    worker.onerror = () => worker.terminate();
  }

  return {
    group,
    setQuality: applyQuality,
  };
}
