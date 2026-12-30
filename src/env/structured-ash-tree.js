import * as THREE from 'three';

// ============================================================================
// Structured Ash Growth Engine
// Faithfully implements threejs-procedural-vegetation/structured-ash-growth:
//  - Exact Ash Medium species table (seed 36330, 4 branch levels, taper 0.7,
//    upward tropism force 0.01, gnarliness amplification 1/sqrt(radius),
//    circumference wrap bark UVs with alternating ring V, terminal continuation
//    inheriting parent section/segment counts + stratified lateral children)
//  - Double perpendicular ash.png alpha-cutout leaf cards with rounded crown
//    normals: normalize(cardNormal + (vertexPosition - leafOrigin))
//  - Rooted 3D Simplex leaf wind (uv.y weighted, 3-harmonic, static branches)
//  - Integrated with linear HDR multi-biome lighting, bark normal/roughness
//    maps, storm/lightning, car headlights, aerial mist, and underwater fog.
// ============================================================================

export const ASH_UNIT_HEIGHT = 83.6902;

export const ashMedium = {
  seed: 36330,
  branchLevels: 3,
  bark: {
    tint: 0xceccbe,
    textureScaleX: 0.5,
    textureScaleY: 5,
  },
  branch: {
    angle: [0, 48, 75, 60],
    children: [7, 4, 3, 0],
    forceDirection: [0, 1, 0],
    forceStrength: 0.01,
    gnarliness: [0.03, 0.25, 0.2, 0.09],
    length: [43.47, 27.14, 9.51, 4.6],
    radius: [2, 0.63, 0.76, 0.7],
    sections: [12, 8, 6, 4],
    segments: [12, 6, 4, 3],
    start: [0, 0.23, 0.33, 0],
    taper: [0.7, 0.7, 0.7, 0.7],
    twist: [0.09, -0.07, 0, 0],
  },
  leaves: {
    angle: 55,
    count: 16,
    start: 0,
    size: 2.67,
    sizeVariance: 0.72,
    alphaTest: 0.5,
  },
};

// Compact broad-crowned Ash preset for 3.2m-6.0m coastal orchard & cliff trees
// (Preserves exact compileAshTree growth contract with fuller leaf-to-crown ratio at small scale)
export const ashCompactOrchard = {
  seed: 48271,
  branchLevels: 2,
  bark: {
    tint: 0xc2bfb0,
    textureScaleX: 0.5,
    textureScaleY: 5,
  },
  branch: {
    angle: [0, 54, 72],
    children: [7, 5, 0],
    forceDirection: [0, 1, 0],
    forceStrength: 0.012,
    gnarliness: [0.05, 0.26, 0.18],
    length: [34.0, 24.5, 11.2],
    radius: [2.4, 0.66, 0.74],
    sections: [9, 7, 5],
    segments: [10, 6, 4],
    start: [0, 0.22, 0.25],
    taper: [0.68, 0.7, 0.7],
    twist: [0.11, -0.08, 0],
  },
  leaves: {
    angle: 55,
    count: 15,
    start: 0,
    size: 5.2,
    sizeVariance: 0.65,
    alphaTest: 0.48,
  },
};

// Mid-slope mountain forest LOD preset (same Structured Ash growth contract, ~1,900 tris/tree for hundreds of hillside trees)
export const ashMidForest = {
  seed: 61903,
  branchLevels: 2,
  bark: {
    tint: 0xc8c5b6,
    textureScaleX: 0.5,
    textureScaleY: 5,
  },
  branch: {
    angle: [0, 48, 72],
    children: [6, 4, 0],
    forceDirection: [0, 1, 0],
    forceStrength: 0.01,
    gnarliness: [0.035, 0.24, 0.18],
    length: [45.0, 28.0, 11.5],
    radius: [2.05, 0.64, 0.74],
    sections: [8, 5, 4],
    segments: [8, 5, 3],
    start: [0, 0.24, 0.28],
    taper: [0.7, 0.7, 0.7],
    twist: [0.09, -0.07, 0],
  },
  leaves: {
    angle: 55,
    count: 11,
    start: 0,
    size: 4.35,
    sizeVariance: 0.68,
    alphaTest: 0.48,
  },
};

// Distant mountain ridge LOD preset (same Structured Ash trunk + continuation + lateral crown contract, ~480 tris/tree for 2,000+ ridge trees)
export const ashFarCanopy = {
  seed: 79315,
  branchLevels: 1,
  bark: {
    tint: 0xc4c1b2,
    textureScaleX: 0.5,
    textureScaleY: 5,
  },
  branch: {
    angle: [0, 52],
    children: [7, 0],
    forceDirection: [0, 1, 0],
    forceStrength: 0.01,
    gnarliness: [0.04, 0.22],
    length: [48.0, 31.0],
    radius: [2.2, 0.65],
    sections: [6, 4],
    segments: [6, 4],
    start: [0, 0.24],
    taper: [0.7, 0.7],
    twist: [0.09, -0.07],
  },
  leaves: {
    angle: 55,
    count: 12,
    start: 0.05,
    size: 8.6,
    sizeVariance: 0.58,
    alphaTest: 0.46,
  },
};

class SeededRandom {
  constructor(seed) {
    this.w = (123456789 + seed) | 0;
    this.z = (987654321 - seed) | 0;
  }

  value(max = 1, min = 0) {
    this.z = (36969 * (this.z & 65535) + (this.z >> 16)) | 0;
    this.w = (18000 * (this.w & 65535) + (this.w >> 16)) | 0;
    const normalized = (((this.z << 16) + (this.w & 65535)) >>> 0) / 4294967296;
    return min + (max - min) * normalized;
  }

  shuffledIndices(count) {
    const values = Array.from({ length: count }, (_, index) => index);
    for (let index = count - 1; index > 0; index -= 1) {
      const swap = Math.floor(this.value() * (index + 1));
      [values[index], values[swap]] = [values[swap], values[index]];
    }
    return values;
  }
}

function createBranchBuffers() {
  return {
    positions: [],
    normals: [],
    uvs: [],
    levels: [],
    continuation: [],
    indices: [],
  };
}

function createLeafBuffers() {
  return {
    positions: [],
    normals: [],
    uvs: [],
    levels: [],
    indices: [],
    origins: [],
  };
}

function pushBranchVertex(buffers, position, normal, uv, level, continuation) {
  const index = buffers.positions.length / 3;
  buffers.positions.push(position.x, position.y, position.z);
  buffers.normals.push(normal.x, normal.y, normal.z);
  buffers.uvs.push(uv.x, uv.y);
  buffers.levels.push(level);
  buffers.continuation.push(continuation ? 1 : 0);
  return index;
}

function pushLeafVertex(buffers, position, normal, uv, level) {
  const index = buffers.positions.length / 3;
  buffers.positions.push(position.x, position.y, position.z);
  buffers.normals.push(normal.x, normal.y, normal.z);
  buffers.uvs.push(uv.x, uv.y);
  buffers.levels.push(level);
  return index;
}

function interpolateSection(sections, normalizedDistance) {
  const scaled = normalizedDistance * (sections.length - 1);
  const indexA = Math.min(Math.floor(scaled), sections.length - 1);
  const indexB = Math.min(indexA + 1, sections.length - 1);
  const alpha = scaled - indexA;
  const sectionA = sections[indexA];
  const sectionB = sections[indexB];
  const qA = new THREE.Quaternion().setFromEuler(sectionA.orientation);
  const qB = new THREE.Quaternion().setFromEuler(sectionB.orientation);

  return {
    origin: new THREE.Vector3().lerpVectors(sectionA.origin, sectionB.origin, alpha),
    radius: THREE.MathUtils.lerp(sectionA.radius, sectionB.radius, alpha),
    // Preserve exact contract slerp direction (qB -> qA by alpha)
    orientation: new THREE.Euler().setFromQuaternion(qB.slerp(qA, alpha)),
  };
}

function buildGeometry(buffers, includeContinuation = false) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(buffers.positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(buffers.normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(buffers.uvs, 2));
  geometry.setAttribute('aLevel', new THREE.Float32BufferAttribute(buffers.levels, 1));
  if (includeContinuation) {
    geometry.setAttribute(
      'aContinuation',
      new THREE.Float32BufferAttribute(buffers.continuation, 1)
    );
  }
  geometry.setIndex(buffers.indices);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  return geometry;
}

export function compileAshTree(preset = ashMedium) {
  const random = new SeededRandom(preset.seed);
  const branches = createBranchBuffers();
  const leaves = createLeafBuffers();
  const forceDirection = new THREE.Vector3(...preset.branch.forceDirection).normalize();
  const jobs = [
    {
      origin: new THREE.Vector3(),
      orientation: new THREE.Euler(),
      length: preset.branch.length[0],
      radius: preset.branch.radius[0],
      level: 0,
      sectionCount: preset.branch.sections[0],
      segmentCount: preset.branch.segments[0],
      continuation: true,
    },
  ];

  const maxLevels = preset.branchLevels + 1;
  const stats = {
    branchJobs: new Array(maxLevels).fill(0),
    continuations: new Array(maxLevels).fill(0),
    lateralChildren: new Array(maxLevels).fill(0),
    leafCards: 0,
  };

  function emitLeaf(origin, orientation, level) {
    const size =
      preset.leaves.size *
      (1 + random.value(preset.leaves.sizeVariance, -preset.leaves.sizeVariance));
    leaves.origins.push(origin.x, origin.y, origin.z);

    for (const cardRotation of [0, Math.PI * 0.5]) {
      const base = leaves.positions.length / 3;
      const localVertices = [
        new THREE.Vector3(-size * 0.5, size, 0),
        new THREE.Vector3(-size * 0.5, 0, 0),
        new THREE.Vector3(size * 0.5, 0, 0),
        new THREE.Vector3(size * 0.5, size, 0),
      ];
      const uv = [
        new THREE.Vector2(0, 1),
        new THREE.Vector2(0, 0),
        new THREE.Vector2(1, 0),
        new THREE.Vector2(1, 1),
      ];
      const cardNormal = new THREE.Vector3(0, 0, 1).applyEuler(orientation).normalize();

      for (let vertexIndex = 0; vertexIndex < 4; vertexIndex += 1) {
        const vertex = localVertices[vertexIndex]
          .applyAxisAngle(new THREE.Vector3(0, 1, 0), cardRotation)
          .applyEuler(orientation)
          .add(origin);
        const roundedNormal = cardNormal
          .clone()
          .add(vertex.clone().sub(origin))
          .normalize();
        pushLeafVertex(
          leaves,
          vertex,
          roundedNormal,
          uv[vertexIndex],
          level / preset.branchLevels
        );
      }
      leaves.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
      stats.leafCards += 1;
    }
  }

  function emitLeavesAlongFinalBranch(sections, level) {
    const count = preset.leaves.count;
    const radialOffset = random.value();
    const angularSlots = random.shuffledIndices(count);
    const step = (1 - preset.leaves.start) / count;

    for (let slot = 0; slot < count; slot += 1) {
      const along = preset.leaves.start + (slot + random.value()) * step;
      const parent = interpolateSection(sections, along);
      const azimuth =
        Math.PI * 2 * (radialOffset + (angularSlots[slot] + random.value(0.5, -0.5)) / count);
      const tilt = THREE.MathUtils.degToRad(preset.leaves.angle);
      const localTilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilt);
      const localAzimuth = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        azimuth
      );
      const parentQuaternion = new THREE.Quaternion().setFromEuler(parent.orientation);
      const orientation = new THREE.Euler().setFromQuaternion(
        parentQuaternion.multiply(localAzimuth.multiply(localTilt))
      );
      emitLeaf(parent.origin, orientation, level);
    }
  }

  function enqueueLateralChildren(parentLevel, sections) {
    const level = parentLevel + 1;
    const count = preset.branch.children[parentLevel];
    const start = preset.branch.start[level];
    const radialOffset = random.value();
    const angularSlots = random.shuffledIndices(count);
    const step = (1 - start) / count;

    for (let slot = 0; slot < count; slot += 1) {
      const along = start + (slot + random.value()) * step;
      const parent = interpolateSection(sections, along);
      const azimuth =
        Math.PI * 2 * (radialOffset + (angularSlots[slot] + random.value(0.5, -0.5)) / count);
      const emergence = THREE.MathUtils.degToRad(preset.branch.angle[level]);
      const localTilt = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(1, 0, 0),
        emergence
      );
      const localAzimuth = new THREE.Quaternion().setFromAxisAngle(
        new THREE.Vector3(0, 1, 0),
        azimuth
      );
      const parentQuaternion = new THREE.Quaternion().setFromEuler(parent.orientation);
      const orientation = new THREE.Euler().setFromQuaternion(
        parentQuaternion.multiply(localAzimuth.multiply(localTilt))
      );
      jobs.push({
        origin: parent.origin,
        orientation,
        length: preset.branch.length[level],
        radius: preset.branch.radius[level] * parent.radius,
        level,
        sectionCount: preset.branch.sections[level],
        segmentCount: preset.branch.segments[level],
        continuation: false,
      });
      stats.lateralChildren[level] += 1;
    }
  }

  while (jobs.length > 0) {
    const branch = jobs.shift();
    stats.branchJobs[branch.level] += 1;
    if (branch.continuation) stats.continuations[branch.level] += 1;

    const indexOffset = branches.positions.length / 3;
    const orientation = branch.orientation.clone();
    const origin = branch.origin.clone();
    const sectionLength = branch.length / branch.sectionCount;
    const sections = [];
    const wrapsX = Math.max(1, Math.round(branch.radius * preset.bark.textureScaleX));

    for (let sectionIndex = 0; sectionIndex <= branch.sectionCount; sectionIndex += 1) {
      let sectionRadius =
        branch.radius *
        (1 - preset.branch.taper[branch.level] * (sectionIndex / branch.sectionCount));
      if (sectionIndex === branch.sectionCount && branch.level === preset.branchLevels) {
        sectionRadius = 0.001;
      }

      let firstVertex;
      let firstNormal;
      for (let radialIndex = 0; radialIndex < branch.segmentCount; radialIndex += 1) {
        const angle = (Math.PI * 2 * radialIndex) / branch.segmentCount;
        const radial = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
        const vertex = radial.clone().multiplyScalar(sectionRadius).applyEuler(orientation).add(origin);
        const normal = radial.clone().applyEuler(orientation).normalize();
        if (radialIndex === 0) {
          firstVertex = vertex.clone();
          firstNormal = normal.clone();
        }
        pushBranchVertex(
          branches,
          vertex,
          normal,
          new THREE.Vector2(
            (radialIndex / branch.segmentCount) * wrapsX,
            sectionIndex % 2 === 0 ? 0 : 1
          ),
          branch.level / preset.branchLevels,
          branch.continuation
        );
      }
      pushBranchVertex(
        branches,
        firstVertex,
        firstNormal,
        new THREE.Vector2(wrapsX, sectionIndex % 2 === 0 ? 0 : 1),
        branch.level / preset.branchLevels,
        branch.continuation
      );

      sections.push({
        origin: origin.clone(),
        orientation: orientation.clone(),
        radius: sectionRadius,
      });

      origin.add(new THREE.Vector3(0, sectionLength, 0).applyEuler(orientation));

      const safeRadius = Math.max(sectionRadius, 0.001);
      const gnarliness =
        Math.max(1, 1 / Math.sqrt(safeRadius)) * preset.branch.gnarliness[branch.level];
      orientation.x += random.value(gnarliness, -gnarliness);
      orientation.z += random.value(gnarliness, -gnarliness);

      const sectionQuaternion = new THREE.Quaternion().setFromEuler(orientation);
      sectionQuaternion.multiply(
        new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 1, 0),
          preset.branch.twist[branch.level]
        )
      );
      const sectionUp = new THREE.Vector3(0, 1, 0).applyQuaternion(sectionQuaternion);
      const forceAxis = new THREE.Vector3().crossVectors(sectionUp, forceDirection);
      const sine = forceAxis.length();
      if (sine > 1e-6) {
        forceAxis.divideScalar(sine);
        const fullAngle = Math.atan2(sine, sectionUp.dot(forceDirection));
        const step = preset.branch.forceStrength / safeRadius;
        sectionQuaternion.premultiply(
          new THREE.Quaternion().setFromAxisAngle(
            forceAxis,
            THREE.MathUtils.clamp(step, -fullAngle, fullAngle)
          )
        );
      }
      orientation.setFromQuaternion(sectionQuaternion);
    }

    const ringSize = branch.segmentCount + 1;
    for (let sectionIndex = 0; sectionIndex < branch.sectionCount; sectionIndex += 1) {
      for (let radialIndex = 0; radialIndex < branch.segmentCount; radialIndex += 1) {
        const a = indexOffset + sectionIndex * ringSize + radialIndex;
        const b = a + 1;
        const c = a + ringSize;
        const d = b + ringSize;
        branches.indices.push(a, c, b, b, c, d);
      }
    }

    const finalSection = sections[sections.length - 1];
    if (branch.level < preset.branchLevels) {
      const nextLevel = branch.level + 1;
      jobs.push({
        origin: finalSection.origin,
        orientation: finalSection.orientation,
        length: preset.branch.length[nextLevel],
        radius: finalSection.radius,
        level: nextLevel,
        sectionCount: branch.sectionCount,
        segmentCount: branch.segmentCount,
        continuation: true,
      });
      enqueueLateralChildren(branch.level, sections);
    } else {
      emitLeaf(finalSection.origin, finalSection.orientation, branch.level);
      emitLeavesAlongFinalBranch(sections, branch.level);
    }
  }

  const branchGeometry = buildGeometry(branches, true);
  const leafGeometry = buildGeometry(leaves);
  const maxHeight = Math.max(
    branchGeometry.boundingBox?.max.y || ASH_UNIT_HEIGHT,
    leafGeometry.boundingBox?.max.y || ASH_UNIT_HEIGHT
  );

  return {
    branchGeometry,
    leafGeometry,
    maxHeight,
    stats,
  };
}

// ============================================================================
// Shared Cached Textures & Compiled Geometry Variants
// ============================================================================
let _ashTextures = null;
const _compiledCache = new Map();

function createFallbackDataTex(r, g, b, a = 255, srgb = false) {
  const tex = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createProceduralAshLeafFallback() {
  if (typeof document === 'undefined') {
    return createFallbackDataTex(120, 175, 75, 255, true);
  }
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  // Pinnate compound ash leaflet silhouette fallback until ash.png finishes loading
  ctx.strokeStyle = '#5f7d32';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 122);
  ctx.lineTo(64, 14);
  ctx.stroke();
  const pairs = [
    [98, 24, 0.52],
    [76, 30, 0.42],
    [54, 28, 0.36],
    [34, 22, 0.28],
  ];
  ctx.fillStyle = '#739c3e';
  for (const [py, len, ang] of pairs) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(64, py);
      ctx.rotate(side * (Math.PI * 0.5 - ang));
      ctx.beginPath();
      ctx.ellipse(side * len * 0.55, 0, len * 0.55, len * 0.24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.beginPath();
  ctx.ellipse(64, 18, 8, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function getStructuredAshTextures() {
  if (_ashTextures) return _ashTextures;

  const barkColor = createFallbackDataTex(145, 134, 120, 255, true);
  const barkNormal = createFallbackDataTex(128, 128, 255, 255, false);
  const barkRoughness = createFallbackDataTex(210, 210, 210, 255, false);
  const leafMap = createProceduralAshLeafFallback();

  const state = {
    barkColor,
    barkNormal,
    barkRoughness,
    leafMap,
    barkTargets: [],
    leafTargets: [],
    onLeafLoaded: [],
    leafLoaded: false,
  };

  const loader = new THREE.TextureLoader();
  const baseUrl = './assets/procedural-vegetation';

  const setupBark = (tex, isSrgb) => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (isSrgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.repeat.set(1, 1 / ashMedium.bark.textureScaleY);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
  };

  loader.load(`${baseUrl}/bark-color.jpg`, (tex) => {
    setupBark(tex, true);
    state.barkColor = tex;
    for (const mat of state.barkTargets) {
      if (mat.uniforms?.uBarkMap) mat.uniforms.uBarkMap.value = tex;
    }
  });
  loader.load(`${baseUrl}/bark-normal.jpg`, (tex) => {
    setupBark(tex, false);
    state.barkNormal = tex;
    for (const mat of state.barkTargets) {
      if (mat.uniforms?.uBarkNormal) mat.uniforms.uBarkNormal.value = tex;
    }
  });
  loader.load(`${baseUrl}/bark-roughness.jpg`, (tex) => {
    setupBark(tex, false);
    state.barkRoughness = tex;
    for (const mat of state.barkTargets) {
      if (mat.uniforms?.uBarkRough) mat.uniforms.uBarkRough.value = tex;
    }
  });
  loader.load(`${baseUrl}/ash.png`, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    state.leafMap = tex;
    state.leafLoaded = true;
    for (const mat of state.leafTargets) {
      if (mat.uniforms?.uLeafMap) mat.uniforms.uLeafMap.value = tex;
      if (mat.uniforms?.uAlphaMap) mat.uniforms.uAlphaMap.value = tex;
    }
    for (const cb of state.onLeafLoaded) {
      try { cb(tex); } catch (_) { /* ignore */ }
    }
  });

  _ashTextures = state;
  return state;
}

export function getCompiledAshVariant(basePreset = ashMedium, seedOffset = 0) {
  const seed = (basePreset.seed + seedOffset * 7919) | 0;
  const key = `${basePreset.branchLevels}:${basePreset.branch.length.join(',')}:${basePreset.leaves.size}:${seed}`;
  let compiled = _compiledCache.get(key);
  if (!compiled) {
    compiled = compileAshTree({ ...basePreset, seed });
    _compiledCache.set(key, compiled);
  }
  return compiled;
}

function attachSharedUniforms(mat, sharedUniforms) {
  if (!sharedUniforms) return mat;
  for (const k of Object.keys(sharedUniforms)) {
    if (!(k in mat.uniforms)) {
      mat.uniforms[k] = sharedUniforms[k];
    }
  }
  return mat;
}

const ASH_SIMPLEX3_GLSL = /* glsl */ `
vec3 ashMod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 ashMod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 ashPermute(vec4 x) { return ashMod289(((x * 34.0) + 1.0) * x); }
vec4 ashTaylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float ashSimplex3(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = ashMod289(i);
  vec4 p = ashPermute(
    ashPermute(
      ashPermute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
      i.y + vec4(0.0, i1.y, i2.y, 1.0)
    ) + i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );
  float n = 1.0 / 7.0;
  vec3 ns = n * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 g0 = vec3(a0.xy, h.x);
  vec3 g1 = vec3(a0.zw, h.y);
  vec3 g2 = vec3(a1.xy, h.z);
  vec3 g3 = vec3(a1.zw, h.w);
  vec4 norm = ashTaylorInvSqrt(vec4(dot(g0, g0), dot(g1, g1), dot(g2, g2), dot(g3, g3)));
  g0 *= norm.x;
  g1 *= norm.y;
  g2 *= norm.z;
  g3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m *= m;
  return 42.0 * dot(m * m, vec4(dot(g0, x0), dot(g1, x1), dot(g2, x2), dot(g3, x3)));
}
`;

const ASH_LIGHTING_COMMON_GLSL = /* glsl */ `
uniform vec3 uCamPos;
uniform float uCamWaveY;
uniform float uStorm;
uniform float uLightning;
uniform float uForestDrive;
uniform float uCoastalTrail;
uniform vec3 uCarHeadlightPos;
uniform vec3 uCarHeadlightDir;
uniform float uCarHeadlightOn;

vec3 evalAshHeadlights(vec3 p, vec3 n, vec3 alb) {
  if (uCarHeadlightOn < 0.01) return vec3(0.0);
  vec3 toP = p - uCarHeadlightPos;
  float d = length(toP);
  if (d > 58.0 || d < 0.25) return vec3(0.0);
  vec3 dir = toP / d;
  float cone = smoothstep(0.64, 0.92, dot(dir, normalize(uCarHeadlightDir)));
  if (cone <= 0.001) return vec3(0.0);
  float atten = cone / (1.0 + 0.04 * d + 0.0065 * d * d);
  float ndl = max(dot(n, -dir) * 0.6 + 0.4, 0.0);
  return alb * vec3(3.3, 2.8, 2.1) * ndl * atten * uCarHeadlightOn;
}

vec3 applyAshAtmosphere(vec3 col, vec3 wPos) {
  float dist = length(uCamPos - wPos);
  col *= mix(1.0, 0.24 + uLightning * 0.44, uStorm);
  vec3 fdSun = normalize(vec3(-0.4702, 0.0993, -0.8769));
  vec3 viewDir = normalize(wPos - uCamPos);
  float fdU = max(0.0, dot(viewDir, fdSun));
  vec3 fdMist = vec3(0.16, 0.24, 0.40) * 0.38 + vec3(0.82, 0.44, 0.16) * (0.38 + 0.90 * pow(fdU, 5.0)) * 0.68;
  vec3 ctMist = vec3(0.72, 0.54, 0.38);
  vec3 calmHorizon = mix(mix(vec3(0.26, 0.56, 0.80), fdMist, uForestDrive), ctMist, uCoastalTrail);
  vec3 skyHorizon = mix(calmHorizon, vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning, uStorm);
  float stormHaze = 1.0 - exp(-max(0.0, dist - 13.0) * (0.0046 + 0.0022 * uStorm));
  float calmHaze = clamp((1.0 - exp(-max(0.0, dist - 16.0) * 0.0013)) * 0.72 + smoothstep(520.0, 960.0, dist) * 0.96, 0.0, 1.0);
  col = mix(col, skyHorizon, mix(calmHaze, stormHaze, uStorm));

  if (uCamPos.y < uCamWaveY - 0.08) {
    float uwFade = 1.0 - exp(-dist * 0.052);
    col = mix(col * vec3(0.45, 0.86, 0.88), vec3(0.015, 0.16, 0.24), clamp(uwFade, 0.0, 0.96));
  }
  return max(col, vec3(0.0));
}
`;

export function createStructuredAshMaterials(sharedUniforms, {
  barkTint = 0xceccbe,
  barkRepeatY = 1 / ashMedium.bark.textureScaleY,
  windStrength = new THREE.Vector3(0.55, 0.08, 0.55),
  windFrequency = 0.65,
  windScale = 70.0,
  alphaTest = 0.5,
} = {}) {
  const texState = getStructuredAshTextures();

  const barkMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.FrontSide,
    uniforms: {
      uBarkMap: { value: texState.barkColor },
      uBarkNormal: { value: texState.barkNormal },
      uBarkRough: { value: texState.barkRoughness },
      uBarkTint: { value: new THREE.Color(barkTint) },
      uBarkRepeatY: { value: barkRepeatY },
    },
    vertexShader: /* glsl */ `
      precision highp float;
      in float aLevel;
      in vec4 aAshTint;
      out vec3 vWPos;
      out vec3 vNorm;
      out vec2 vUv;
      out float vLevel;
      out float vLocalY;
      out vec3 vInstBarkScale;

      void main() {
        vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        vNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vUv = uv;
        vLevel = aLevel;
        vLocalY = position.y;
        float barkVar = 0.84 + 0.30 * fract(aAshTint.w * 13.7);
        vInstBarkScale = vec3(barkVar, barkVar * 0.98, barkVar * 0.95);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${ASH_LIGHTING_COMMON_GLSL}

      uniform sampler2D uBarkMap;
      uniform sampler2D uBarkNormal;
      uniform sampler2D uBarkRough;
      uniform vec3 uBarkTint;
      uniform float uBarkRepeatY;

      in vec3 vWPos;
      in vec3 vNorm;
      in vec2 vUv;
      in float vLevel;
      in float vLocalY;
      in vec3 vInstBarkScale;

      layout(location = 0) out vec4 fragColor;

      mat3 cotangentFrame(vec3 N, vec3 p, vec2 uv) {
        vec3 dp1 = dFdx(p);
        vec3 dp2 = dFdy(p);
        vec2 duv1 = dFdx(uv);
        vec2 duv2 = dFdy(uv);
        vec3 dp2perp = cross(dp2, N);
        vec3 dp1perp = cross(N, dp1);
        vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
        vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
        float invmax = inversesqrt(max(dot(T, T), dot(B, B)) + 1e-8);
        return mat3(T * invmax, B * invmax, N);
      }

      void main() {
        vec2 bUv = vec2(vUv.x, vUv.y * uBarkRepeatY);
        vec3 barkAlb = texture(uBarkMap, bUv).rgb * uBarkTint * vInstBarkScale * 0.82;
        float rough = clamp(texture(uBarkRough, bUv).r, 0.35, 0.96);

        // Subtle mossy base grounding near root collar
        float rootMoss = (1.0 - smoothstep(0.0, 14.0, vLocalY)) * smoothstep(-0.2, 0.6, vNorm.y);
        barkAlb = mix(barkAlb, vec3(0.045, 0.082, 0.028), rootMoss * 0.38);

        vec3 nBase = normalize(vNorm);
        vec3 V = normalize(uCamPos - vWPos);
        mat3 TBN = cotangentFrame(nBase, -V, bUv);
        vec3 tsN = texture(uBarkNormal, bUv).xyz * 2.0 - 1.0;
        tsN.xy *= 0.85;
        vec3 N = normalize(TBN * normalize(tsN));

        vec3 ccdSun = normalize(vec3(-0.383, 0.857, 0.343));
        vec3 fdSun  = normalize(vec3(-0.4702, 0.0993, -0.8769));
        vec3 ctSun  = normalize(vec3(-0.6200, 0.1450, 0.7711));
        vec3 sunDir = normalize(mix(mix(ccdSun, fdSun, uForestDrive), ctSun, uCoastalTrail));
        vec3 sunCol = mix(
          mix(vec3(1.62, 1.54, 1.38), vec3(3.15, 1.62, 0.64), uForestDrive),
          vec3(2.65, 1.68, 0.88),
          uCoastalTrail
        );

        float ndl = max(dot(N, sunDir), 0.0);
        float branchAO = mix(0.68, 1.0, clamp(vLocalY / 55.0, 0.0, 1.0)) * mix(1.0, 0.78, vLevel * 0.5);
        float skyHemi = N.y * 0.5 + 0.5;
        vec3 skyAmb = mix(
          mix(vec3(0.045, 0.072, 0.068), vec3(0.20, 0.38, 0.58), skyHemi),
          mix(vec3(0.065, 0.052, 0.042), vec3(0.24, 0.28, 0.40), skyHemi),
          max(uForestDrive, uCoastalTrail)
        );

        vec3 H = normalize(V + sunDir);
        float spec = pow(max(dot(N, H), 0.0), mix(42.0, 8.0, rough)) * (1.0 - rough) * 0.16;

        vec3 col = barkAlb * (sunCol * ndl * 0.88 + skyAmb * 0.92) * branchAO
          + sunCol * spec * ndl
          + evalAshHeadlights(vWPos, N, barkAlb);

        fragColor = vec4(applyAshAtmosphere(col, vWPos), 1.0);
      }
    `,
  });

  const leafMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    uniforms: {
      uLeafMap: { value: texState.leafMap },
      uAlphaTest: { value: alphaTest },
      uWindStrength: { value: windStrength.clone() },
      uWindFrequency: { value: windFrequency },
      uWindScale: { value: windScale },
    },
    vertexShader: /* glsl */ `
      precision highp float;
      ${ASH_SIMPLEX3_GLSL}

      in float aLevel;
      in vec4 aAshTint;
      uniform float uTime;
      uniform vec3 uWindStrength;
      uniform float uWindFrequency;
      uniform float uWindScale;
      uniform float uStorm;

      out vec3 vWPos;
      out vec3 vRoundedNorm;
      out vec2 vUv;
      out float vLevel;
      out float vCrownH;
      out vec4 vTint;

      void main() {
        vec3 transformed = position;

        // Exact structured-ash-growth contract rooted leaf wind:
        // windPhase = 2*PI * simplex3(position / 70);
        // wind = 0.5*sin(t*f + phase) + 0.3*sin(2*t*f + 1.3*phase) + 0.2*sin(5*t*f + 1.5*phase)
        // displacement = uv.y * windStrength * wind (keeps leaf card base 100% anchored!)
        float phaseSeed = aAshTint.w * 23.0;
        float windPhase = 6.2831853 * ashSimplex3((position + vec3(phaseSeed * 7.0)) / uWindScale);
        float freq = uWindFrequency * (1.0 + uStorm * 1.35);
        float wind =
          0.5 * sin(uTime * freq + windPhase) +
          0.3 * sin(2.0 * uTime * freq + 1.3 * windPhase) +
          0.2 * sin(5.0 * uTime * freq + 1.5 * windPhase);
        transformed += uv.y * uWindStrength * (1.0 + uStorm * 1.45) * wind;

        vec4 wp = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
        vWPos = wp.xyz;
        // Preserve rounded crown normal WITHOUT flipping by faceDirection (contract section 7 & 8!)
        vRoundedNorm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vUv = uv;
        vLevel = aLevel;
        vCrownH = clamp(position.y / 82.0, 0.0, 1.0);
        vTint = aAshTint;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${ASH_LIGHTING_COMMON_GLSL}

      uniform sampler2D uLeafMap;
      uniform float uAlphaTest;

      in vec3 vWPos;
      in vec3 vRoundedNorm;
      in vec2 vUv;
      in float vLevel;
      in float vCrownH;
      in vec4 vTint;

      layout(location = 0) out vec4 fragColor;

      void main() {
        vec4 texel = texture(uLeafMap, vUv);
        if (texel.a < uAlphaTest) discard;

        // Preserve rounded crown normals across perpendicular double cards (no faceDirection flip!)
        vec3 N = normalize(vRoundedNorm);
        vec3 V = normalize(uCamPos - vWPos);

        // Rich botanical Ash leaf albedo modulated by per-tree biome/seasonal tint & crown height AO
        vec3 alb = texel.rgb * vTint.rgb * 0.88;
        float crownAO = mix(0.48, 1.08, vCrownH) * mix(0.86, 1.04, vUv.y);

        vec3 ccdSun = normalize(vec3(-0.383, 0.857, 0.343));
        vec3 fdSun  = normalize(vec3(-0.4702, 0.0993, -0.8769));
        vec3 ctSun  = normalize(vec3(-0.6200, 0.1450, 0.7711));
        vec3 sunDir = normalize(mix(mix(ccdSun, fdSun, uForestDrive), ctSun, uCoastalTrail));
        vec3 sunCol = mix(
          mix(vec3(1.62, 1.54, 1.38), vec3(3.15, 1.62, 0.64), uForestDrive),
          vec3(2.65, 1.68, 0.88),
          uCoastalTrail
        );

        float ndl = dot(N, sunDir);
        float wrap = clamp(ndl * 0.58 + 0.42, 0.0, 1.0);
        float backSun = pow(max(dot(-V, sunDir), 0.0), 3.2);
        float trans = (max(-ndl, 0.0) * 0.38 + backSun * 0.78) * (0.45 + 0.55 * vUv.y);

        float skyHemi = N.y * 0.5 + 0.5;
        vec3 skyAmb = mix(
          mix(vec3(0.042, 0.082, 0.068), vec3(0.22, 0.42, 0.64), skyHemi),
          mix(vec3(0.068, 0.056, 0.044), vec3(0.26, 0.30, 0.42), skyHemi),
          max(uForestDrive, uCoastalTrail)
        );

        vec3 H = normalize(V + sunDir);
        float spec = pow(max(dot(N, H), 0.0), 26.0) * 0.032 * crownAO;

        vec3 col = alb * crownAO * (sunCol * wrap * 0.88 + skyAmb * 0.94)
          + alb * vec3(1.38, 1.48, 0.48) * sunCol * trans * 0.56 * crownAO
          + sunCol * spec
          + evalAshHeadlights(vWPos, N, alb);

        fragColor = vec4(applyAshAtmosphere(col, vWPos), 1.0);
      }
    `,
  });

  texState.barkTargets.push(barkMat);
  texState.leafTargets.push(leafMat);

  attachSharedUniforms(barkMat, sharedUniforms);
  attachSharedUniforms(leafMat, sharedUniforms);

  return { barkMat, leafMat, texState };
}

/**
 * Populates instanced Structured Ash trees (paired branchInst + leafInst across seed variations)
 * into `group` and records disposables + quality-scalable batch handles.
 *
 * Each item in `records`:
 *   {
 *     x, y, z,
 *     height = 13.5,          // target height in world meters!
 *     widthScale = 1.0,       // horizontal crown spread multiplier
 *     rx = 0, ry = 0, rz = 0,
 *     tr = 1.0, tg = 1.0, tb = 1.0,
 *     seed = 0.5,             // 0..1 phase & seed selector
 *   }
 */
const _ashLodBatches = [];
const _ashWorldCenter = new THREE.Vector3();

export function updateAllAshForestLOD(cameraPos) {
  if (!cameraPos || _ashLodBatches.length === 0) return;
  for (let i = 0; i < _ashLodBatches.length; i++) {
    const b = _ashLodBatches[i];
    if (!b.branchInst.parent || !b.branchInst.parent.visible) continue;
    b.branchInst.updateWorldMatrix(true, false);
    _ashWorldCenter.copy(b.center).applyMatrix4(b.branchInst.matrixWorld);
    const dist = Math.max(0.0, cameraPos.distanceTo(_ashWorldCenter) - b.radius);
    let targetLod = 0;
    if (b.farBranch && dist > b.farDist) targetLod = 2;
    else if (b.midBranch && dist > b.midDist) targetLod = 1;
    if (targetLod !== b.curLod) {
      b.curLod = targetLod;
      if (targetLod === 2) {
        b.branchInst.geometry = b.farBranch;
        b.leafInst.geometry = b.farLeaf;
      } else if (targetLod === 1) {
        b.branchInst.geometry = b.midBranch;
        b.leafInst.geometry = b.midLeaf;
      } else {
        b.branchInst.geometry = b.heroBranch;
        b.leafInst.geometry = b.heroLeaf;
      }
    }
  }
}

function makeScaledAshLodGeo(srcGeo, scaleRatio, tintAttr, boundingSphere) {
  const g = srcGeo.clone();
  if (Math.abs(scaleRatio - 1.0) > 1e-4) {
    g.scale(scaleRatio, scaleRatio, scaleRatio);
  }
  g.setAttribute('aAshTint', tintAttr);
  g.boundingSphere = boundingSphere.clone();
  return g;
}

export function addInstancedAshForest({
  group,
  disposables,
  materials,
  records,
  preset = ashMedium,
  variantCount = 3,
  leafShadowDepthMat = null,
  branchShadowDepthMat = null,
}) {
  if (!records || records.length === 0) {
    return { batches: [], setQuality() {} };
  }

  // Auto-split large spatial corridors (>150m span) into 2 spatial zones for tighter frustum culling & distance LOD!
  let zMinAll = Infinity, zMaxAll = -Infinity;
  for (let i = 0; i < records.length; i++) {
    const z = records[i].z;
    if (z < zMinAll) zMinAll = z;
    if (z > zMaxAll) zMaxAll = z;
  }
  const splitSpatial = records.length > 48 && (zMaxAll - zMinAll) > 150.0;
  const zMid = 0.5 * (zMinAll + zMaxAll);
  const zoneCount = splitSpatial ? 2 : 1;

  // Partition records deterministically across spatial zones x `variantCount` seed variants
  const buckets = Array.from({ length: variantCount * zoneCount }, () => []);
  for (let i = 0; i < records.length; i++) {
    const r = records[i];
    const zIdx = splitSpatial && r.z < zMid ? 1 : 0;
    const vIdx = Math.abs(Math.floor((r.seed ?? (i * 0.37)) * 9973) + i) % variantCount;
    buckets[zIdx * variantCount + vIdx].push(r);
  }

  const batches = [];
  const dummy = new THREE.Object3D();

  for (let bIdx = 0; bIdx < buckets.length; bIdx++) {
    const list = buckets[bIdx];
    if (!list.length) continue;
    const v = bIdx % variantCount;

    const compiled = getCompiledAshVariant(preset, v);
    const unitH = compiled.maxHeight || ASH_UNIT_HEIGHT;

    const branchGeo = compiled.branchGeometry.clone();
    const leafGeo = compiled.leafGeometry.clone();

    const branchInst = new THREE.InstancedMesh(branchGeo, materials.barkMat, list.length);
    const leafInst = new THREE.InstancedMesh(leafGeo, materials.leafMat, list.length);

    if (branchShadowDepthMat) branchInst.userData.shadowDepthMat = branchShadowDepthMat;
    if (leafShadowDepthMat) leafInst.userData.shadowDepthMat = leafShadowDepthMat;

    const tints = new Float32Array(list.length * 4);
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      const hMeters = r.height ?? 13.5;
      const sy = hMeters / unitH;
      const sxz = sy * (r.widthScale ?? 1.0);

      dummy.position.set(r.x, r.y, r.z);
      dummy.rotation.set(r.rx || 0, r.ry || 0, r.rz || 0);
      dummy.scale.set(sxz, sy, sxz);
      dummy.updateMatrix();

      branchInst.setMatrixAt(i, dummy.matrix);
      leafInst.setMatrixAt(i, dummy.matrix);

      tints[i * 4 + 0] = r.tr ?? 1.0;
      tints[i * 4 + 1] = r.tg ?? 1.0;
      tints[i * 4 + 2] = r.tb ?? 1.0;
      tints[i * 4 + 3] = r.seed ?? (i / list.length);

      const pad = hMeters * 0.65;
      if (r.x - pad < minX) minX = r.x - pad;
      if (r.y < minY) minY = r.y;
      if (r.z - pad < minZ) minZ = r.z - pad;
      if (r.x + pad > maxX) maxX = r.x + pad;
      if (r.y + hMeters > maxY) maxY = r.y + hMeters;
      if (r.z + pad > maxZ) maxZ = r.z + pad;
    }

    branchInst.instanceMatrix.needsUpdate = true;
    leafInst.instanceMatrix.needsUpdate = true;

    const tintAttrB = new THREE.InstancedBufferAttribute(tints, 4);
    const tintAttrL = new THREE.InstancedBufferAttribute(tints, 4);
    branchGeo.setAttribute('aAshTint', tintAttrB);
    leafGeo.setAttribute('aAshTint', tintAttrL);

    const center = new THREE.Vector3(
      (minX + maxX) * 0.5,
      (minY + maxY) * 0.5,
      (minZ + maxZ) * 0.5
    );
    const radius = Math.max(12.0, Math.hypot(maxX - minX, maxY - minY, maxZ - minZ) * 0.5 + 6.0);
    branchGeo.boundingSphere = new THREE.Sphere(center.clone(), radius);
    leafGeo.boundingSphere = new THREE.Sphere(center.clone(), radius);
    branchInst.boundingSphere = branchGeo.boundingSphere.clone();
    leafInst.boundingSphere = leafGeo.boundingSphere.clone();
    branchInst.frustumCulled = true;
    leafInst.frustumCulled = true;

    // Build lossless height-matched mid/far LOD geometries for heavy hero/mid Ash tree batches!
    let midBranch = null;
    let midLeaf = null;
    let farBranch = null;
    let farLeaf = null;
    if (preset === ashMedium || preset === ashCompactOrchard) {
      const compMid = getCompiledAshVariant(ashMidForest, v % 3);
      const midScale = unitH / (compMid.maxHeight || ASH_UNIT_HEIGHT);
      midBranch = makeScaledAshLodGeo(compMid.branchGeometry, midScale, tintAttrB, branchGeo.boundingSphere);
      midLeaf = makeScaledAshLodGeo(compMid.leafGeometry, midScale, tintAttrL, leafGeo.boundingSphere);

      const compFar = getCompiledAshVariant(ashFarCanopy, v % 2);
      const farScale = unitH / (compFar.maxHeight || ASH_UNIT_HEIGHT);
      farBranch = makeScaledAshLodGeo(compFar.branchGeometry, farScale, tintAttrB, branchGeo.boundingSphere);
      farLeaf = makeScaledAshLodGeo(compFar.leafGeometry, farScale, tintAttrL, leafGeo.boundingSphere);
      if (disposables) disposables.push(midBranch, midLeaf, farBranch, farLeaf);
      _ashLodBatches.push({
        branchInst,
        leafInst,
        center: center.clone(),
        radius,
        heroBranch: branchGeo,
        heroLeaf: leafGeo,
        midBranch,
        midLeaf,
        farBranch,
        farLeaf,
        midDist: 95.0,
        farDist: 195.0,
        curLod: 0,
      });
    } else if (preset === ashMidForest) {
      const compFar = getCompiledAshVariant(ashFarCanopy, v % 2);
      const farScale = unitH / (compFar.maxHeight || ASH_UNIT_HEIGHT);
      farBranch = makeScaledAshLodGeo(compFar.branchGeometry, farScale, tintAttrB, branchGeo.boundingSphere);
      farLeaf = makeScaledAshLodGeo(compFar.leafGeometry, farScale, tintAttrL, leafGeo.boundingSphere);
      if (disposables) disposables.push(farBranch, farLeaf);
      _ashLodBatches.push({
        branchInst,
        leafInst,
        center: center.clone(),
        radius,
        heroBranch: branchGeo,
        heroLeaf: leafGeo,
        midBranch: null,
        midLeaf: null,
        farBranch,
        farLeaf,
        midDist: 9999.0,
        farDist: 175.0,
        curLod: 0,
      });
    }

    group.add(branchInst, leafInst);
    if (disposables) {
      disposables.push(branchGeo, leafGeo);
    }
    batches.push({ branchInst, leafInst, maxCount: list.length });
  }

  function setQuality(tier = 'auto') {
    const mult =
      tier === 'tv' ? 0.35 :
      tier === 'low' ? 0.58 :
      tier === 'mid' ? 0.82 : 1.0;
    for (const b of batches) {
      const c = Math.max(1, Math.min(b.maxCount, Math.ceil(b.maxCount * mult)));
      b.branchInst.count = c;
      b.leafInst.count = c;
    }
  }

  return { batches, setQuality };
}
