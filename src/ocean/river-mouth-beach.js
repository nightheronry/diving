import * as THREE from 'three';
import { MEDIUM_GLSL } from '../env/medium.js';
import {
  BEACH_FRAME,
  BEACH_GRID,
  BEACH_ROCKS,
  BEACH_WAVES,
  BEACH_U_MAX,
  BEACH_V_MAX,
  beachToWorld,
  beachTerrainHeightLocal,
  beachRockTop,
  beachSculptMaskLocal,
  beachBackLimitU,
  clamp,
  smooth,
} from '../env/river-mouth-beach-core.js';
import { okinawaHeight } from '../env/okinawa-creek.js';

// ============================================================================
// WebGL2 GLSL3 + WebAssembly Port of ocean-beach-waves
//  (Threejs-Awesome-Graphics-Agent-Skills/skills/threejs-spectral-ocean)
//
// Provides a positivity-preserving finite-volume shallow-water beach solver
// accelerated by `solver-kernels.wasm` (with pure-JS fallback), coupled to:
//  1. 0.35 m resolution beach sand mesh with live wet-sand darkening,
//     draining swash mirror sheen, ripple normal bump & shallow sun caustics
//  2. Worn superelliptic slate/greywacke coastal boulders baked into `sim.bed`
//     with per-rock wave-driven wetness + 180 instanced shore pebbles
//  3. Sub-cell reconstructed shallow-water surf mesh with fluid-connected
//     normals, depth-guarded refraction, Beer-Lambert absorption, advected
//     lacy cellular foam, crest scatter, Fresnel sky reflection & seamless
//     offshore handoff into the unified ocean
//  4. Ballistic ContactSpray droplets triggered by wave-on-rock impacts
// ============================================================================

const BASE_URL = (import.meta.env && import.meta.env.BASE_URL) || './';
const WASM_URL = `${BASE_URL}assets/ocean-beach-waves/solver-kernels.wasm`;
const FILM_DEPTH = 0.0005;

function attachSharedUniforms(mat, sharedUniforms) {
  for (const k of Object.keys(sharedUniforms)) {
    mat.uniforms[k] = sharedUniforms[k];
  }
  return mat;
}

// ============================================================================
// 1. Tileable 4-Channel Noise Texture (exact ocean-beach-waves/source/noise.js)
// ============================================================================
function makeBeachNoiseTexture(size = 512) {
  const hash = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const value = (x, y, p) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    let a = x - ix;
    let b = y - iy;
    a = a * a * (3 - 2 * a);
    b = b * b * (3 - 2 * b);
    const xx = ((ix % p) + p) % p;
    const yy = ((iy % p) + p) % p;
    return (
      (hash(xx, yy) * (1 - a) + hash((xx + 1) % p, yy) * a) * (1 - b) +
      (hash(xx, (yy + 1) % p) * (1 - a) + hash((xx + 1) % p, (yy + 1) % p) * a) * b
    );
  };
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const s = x / size;
      const t = y / size;
      const k = (y * size + x) * 4;
      const f =
        value(s * 8, t * 8, 8) * 0.48 +
        value(s * 16, t * 16, 16) * 0.27 +
        value(s * 32, t * 32, 32) * 0.15 +
        value(s * 64, t * 64, 64) * 0.1;
      data[k + 0] = Math.round(f * 255);
      data[k + 1] = Math.round(value(s * 48 + 3.1, t * 48 + 8.2, 48) * 255);
      data[k + 2] = Math.round(hash(x, y) * 255);
      data[k + 3] = Math.round(value(s * 128, t * 128, 128) * 255);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. Positivity-Preserving Finite-Volume Shallow-Water Solver + WASM Kernel
// ============================================================================
function reconstructSurface(sim, eta) {
  const { nx, nz } = sim.g;
  const { bed, h, n } = sim;
  const raw = sim.renderRaw || (sim.renderRaw = new Float32Array(n));
  for (let k = 0; k < n; k++) raw[k] = bed[k] + h[k];
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      if (h[k] >= FILM_DEPTH) {
        eta[k] = raw[k];
        continue;
      }
      let level = bed[k] - 0.025;
      let found = false;
      let best = Infinity;
      for (let axis = 0; axis < 4; axis++) {
        const d = axis === 0 ? -1 : axis === 1 ? 1 : axis === 2 ? -nx : nx;
        if (
          (axis === 0 && i === 0) ||
          (axis === 1 && i === nx - 1) ||
          (axis === 2 && j === 0) ||
          (axis === 3 && j === nz - 1)
        ) {
          continue;
        }
        const q = k + d;
        if (h[q] < FILM_DEPTH) continue;
        const score = Math.abs(raw[q] - bed[k]);
        if (score < best) {
          best = score;
          level = raw[q];
          found = true;
        }
      }
      const dry = Math.min(bed[k] - 0.0005, found ? level : bed[k] - 0.025);
      const t = h[k] / FILM_DEPTH;
      eta[k] = dry + (raw[k] - dry) * t * t;
    }
  }
  return eta;
}

function packSurface(sim, reuse) {
  const { n, bed, h } = sim;
  const { nx, nz, dx, dz } = sim.g;
  const surface = reuse?.surface || new Float32Array(n * 4);
  const material = reuse?.material || new Float32Array(n * 4);
  const flow = reuse?.flow || new Float32Array(n * 4);
  const eta = sim.renderEta || (sim.renderEta = new Float32Array(n));
  reconstructSurface(sim, eta);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i;
      const q = k * 4;
      const e = eta[k];
      surface[q + 0] = e;
      surface[q + 1] = e - bed[k];
      surface[q + 2] = sim.foam[k];
      surface[q + 3] = sim.old[k];
      material[q + 0] = sim.wet[k];
      material[q + 1] = sim.film[k];
      material[q + 2] = sim.qx[k];
      material[q + 3] = sim.qz[k];
      const l = i > 0 && h[k - 1] >= FILM_DEPTH && Math.min(e, eta[k - 1]) > Math.max(bed[k], bed[k - 1]);
      const r = i < nx - 1 && h[k + 1] >= FILM_DEPTH && Math.min(e, eta[k + 1]) > Math.max(bed[k], bed[k + 1]);
      const b = j > 0 && h[k - nx] >= FILM_DEPTH && Math.min(e, eta[k - nx]) > Math.max(bed[k], bed[k - nx]);
      const f = j < nz - 1 && h[k + nx] >= FILM_DEPTH && Math.min(e, eta[k + nx]) > Math.max(bed[k], bed[k + nx]);
      flow[q + 0] = sim.u[k];
      flow[q + 1] = sim.v[k];
      flow[q + 2] = r || l ? ((r ? eta[k + 1] : e) - (l ? eta[k - 1] : e)) / (dx * (l && r ? 2 : 1)) : 0;
      flow[q + 3] = b || f ? ((f ? eta[k + nx] : e) - (b ? eta[k - nx] : e)) / (dz * (b && f ? 2 : 1)) : 0;
    }
  }
  return { surface, material, flow, time: sim.time, state: { ...sim.state } };
}

export class BeachShoreSimulation {
  constructor(config = BEACH_GRID, sandSampler = null) {
    this.g = config;
    const { nx, nz, dx, dz, x0, z0 } = config;
    const n = nx * nz;
    this.n = n;
    this.time = 0;
    this.steps = 0;
    this.kernels = null;
    this.state = { strength: 1.0, wind: 0.0, tide: 0.0 };
    this.target = { ...this.state };
    const names = [
      'bed', 'sand', 'h', 'next', 'u', 'v', 'fluxX', 'fluxZ', 'limit',
      'foam', 'old', 'foamNext', 'oldNext', 'wet', 'film', 'qx', 'qz', 'qxNext', 'qzNext',
    ];
    for (const name of names) this[name] = new Float32Array(n);

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const u = x0 + i * dx;
        const v = z0 + j * dz;
        let sandH;
        if (sandSampler) {
          sandH = sandSampler(u, v);
        } else {
          sandH = beachTerrainHeightLocal(u, v);
        }
        // Clamp deep offshore corners to -4.2 m strictly for unconditional CFL stability
        // (active beach surf zone u < 30 is always > -3.5 m, untouched!)
        const solverSand = Math.max(-4.2, sandH);
        let solverBed = solverSand;
        for (let rIdx = 0; rIdx < BEACH_ROCKS.length; rIdx++) {
          const r = BEACH_ROCKS[rIdx];
          if (Math.abs(u - r.u) < r.ru * 1.35 && Math.abs(v - r.v) < r.rv * 1.4) {
            solverBed = Math.max(solverBed, beachRockTop(u, v, r) - 0.035);
          }
        }
        this.sand[k] = solverSand;
        this.bed[k] = solverBed;
        this.h[k] = Math.max(0, -solverBed);
        this.wet[k] = smooth(0.32, -0.10, solverSand);
        this.qx[k] = u;
        this.qz[k] = v;
      }
    }

    this.sponge = new Float32Array(n);
    this.gridX = new Float32Array(nx);
    this.gridZ = new Float32Array(nz);
    for (let i = 0; i < nx; i++) this.gridX[i] = x0 + i * dx;
    for (let j = 0; j < nz; j++) this.gridZ[j] = z0 + j * dz;
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        this.sponge[j * nx + i] = Math.max(
          smooth(nx - 20, nx - 2, i),
          smooth(10, 0, j),
          smooth(nz - 11, nz - 1, j)
        );
      }
    }

    const phaseOriginX = x0 + (nx - 10) * dx;
    this.waveX = BEACH_WAVES.map((w) => ({
      cos: Float64Array.from(this.gridX, (x) => Math.cos(w.k * (x - phaseOriginX)) * w.a),
      sin: Float64Array.from(this.gridX, (x) => Math.sin(w.k * (x - phaseOriginX)) * w.a),
    }));
    this.waveRows = BEACH_WAVES.map(() => ({
      cos: new Float64Array(nz),
      sin: new Float64Array(nz),
    }));
    this.waveGroup = new Float64Array(nz);
    this.spongeBlend = new Float32Array(n);
    this.boundaryDt = 0;
  }

  configure(p) {
    Object.assign(this.target, p);
  }

  prepareBoundary(dt) {
    const { nz } = this.g;
    const t = this.time;
    const dir = (this.state.wind * Math.PI) / 180;
    if (dt !== this.boundaryDt) {
      for (let k = 0; k < this.n; k++) {
        this.spongeBlend[k] = 1 - Math.exp(-dt * this.sponge[k] * 9);
      }
      this.boundaryDt = dt;
    }
    for (let j = 0; j < nz; j++) {
      const z = this.gridZ[j];
      this.waveGroup[j] =
        this.state.strength *
        (0.80 + 0.15 * Math.sin(t * 0.071 + z * 0.022) + 0.10 * Math.sin(t * 0.117 - z * 0.034));
      for (let w = 0; w < BEACH_WAVES.length; w++) {
        const wave = BEACH_WAVES[w];
        const phase = z * (wave.z + dir * 0.055) + wave.w * t + wave.p;
        this.waveRows[w].cos[j] = Math.cos(phase);
        this.waveRows[w].sin[j] = Math.sin(phase);
      }
    }
  }

  step(dt = 1 / 60) {
    const { nx, nz, dx, dz } = this.g;
    const { bed, h, u, v, fluxX, fluxZ, limit, next } = this;
    const grav = 9.81;
    const drain = Math.exp(-dt * 1.5);
    for (const key of Object.keys(this.state)) {
      this.state[key] += (this.target[key] - this.state[key]) * Math.min(1, dt * 0.55);
    }
    this.time += dt;
    this.steps++;
    this.prepareBoundary(dt);

    if (this.kernels) {
      this.kernels.pressure(this, dt);
    } else {
      for (let j = 0; j < nz; j++) {
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i;
          const eta = bed[k] + h[k];
          if (i < nx - 1) {
            const q = k + 1;
            const e2 = bed[q] + h[q];
            const crest = Math.max(bed[k], bed[q]);
            const faceH = Math.max(0, Math.max(eta, e2) - crest);
            if (faceH < 0.001) {
              u[k] = 0;
              fluxX[k] = 0;
            } else {
              const drag = 0.065 + 0.08 / (faceH + 0.075);
              u[k] = clamp((u[k] - (grav * dt * (e2 - eta)) / dx) / (1 + dt * drag), -5, 5);
              const donor = u[k] > 0 ? Math.max(0, eta - crest) : Math.max(0, e2 - crest);
              fluxX[k] = u[k] * donor;
              if (h[k] > 0.008 && h[q] > 0.008) {
                const steep = smooth(0.12, 0.48, Math.abs(e2 - eta) / dx);
                fluxX[k] -= (0.32 * steep * (e2 - eta)) / dx;
              }
            }
          } else {
            fluxX[k] = 0;
          }
          if (j < nz - 1) {
            const q = k + nx;
            const e2 = bed[q] + h[q];
            const crest = Math.max(bed[k], bed[q]);
            const faceH = Math.max(0, Math.max(eta, e2) - crest);
            if (faceH < 0.001) {
              v[k] = 0;
              fluxZ[k] = 0;
            } else {
              const drag = 0.065 + 0.08 / (faceH + 0.075);
              v[k] = clamp((v[k] - (grav * dt * (e2 - eta)) / dz) / (1 + dt * drag), -5, 5);
              const donor = v[k] > 0 ? Math.max(0, eta - crest) : Math.max(0, e2 - crest);
              fluxZ[k] = v[k] * donor;
              if (h[k] > 0.008 && h[q] > 0.008) {
                const steep = smooth(0.12, 0.48, Math.abs(e2 - eta) / dz);
                fluxZ[k] -= (0.32 * steep * (e2 - eta)) / dz;
              }
            }
          } else {
            fluxZ[k] = 0;
          }
        }
      }
      for (let j = 0; j < nz; j++) {
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i;
          const outgoing =
            (Math.max(fluxX[k], 0) + (i ? Math.max(-fluxX[k - 1], 0) : 0)) / dx +
            (Math.max(fluxZ[k], 0) + (j ? Math.max(-fluxZ[k - nx], 0) : 0)) / dz;
          limit[k] = outgoing > 0 ? Math.min(1, h[k] / (dt * outgoing + 1e-10)) : 1;
        }
      }
      for (let k = 0; k < this.n; k++) {
        fluxX[k] *= fluxX[k] >= 0 ? limit[k] : limit[Math.min(k + 1, this.n - 1)];
        fluxZ[k] *= fluxZ[k] >= 0 ? limit[k] : limit[Math.min(k + nx, this.n - 1)];
      }
    }

    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        if (!this.kernels) {
          next[k] = Math.max(
            0,
            h[k] -
              dt *
                ((fluxX[k] - (i ? fluxX[k - 1] : 0)) / dx +
                  (fluxZ[k] - (j ? fluxZ[k - nx] : 0)) / dz)
          );
        }
        const edge = this.sponge[k];
        if (edge > 0) {
          let wave = 0;
          for (let w = 0; w < BEACH_WAVES.length; w++) {
            wave +=
              this.waveX[w].cos[i] * this.waveRows[w].cos[j] -
              this.waveX[w].sin[i] * this.waveRows[w].sin[j];
          }
          const arrival = this.state.tide + wave * this.waveGroup[j];
          const targetH = Math.max(0, arrival - bed[k]);
          const blend = this.spongeBlend[k];
          next[k] += (targetH - next[k]) * blend;
          const waveU =
            -(arrival - this.state.tide) * Math.sqrt(grav / Math.max(0.45, this.state.tide - bed[k]));
          u[k] += (waveU - u[k]) * blend;
          v[k] *= 1 - blend * 0.5;
        }
        if (next[k] < 0.0015) next[k] *= drain;
      }
    }

    this.h = next;
    this.next = h;
    if (this.steps % 2 === 0) this.transport(dt * 2);
  }

  transport(dt) {
    const { nx, nz, dx, dz, x0, z0 } = this.g;
    const { h, bed, u, v, foam, old, foamNext, oldNext, wet, film, qx, qz, qxNext, qzNext } = this;
    const freshDecay = Math.exp(-dt * 0.65);
    const oldDecay = Math.exp(-dt * 0.145);
    const wetDecay = Math.exp(-dt * 0.011);
    const filmDecay = Math.exp(-dt * 0.31);
    const restore = dt * 0.017;

    if (this.kernels) {
      this.kernels.transport(this, dt, freshDecay, oldDecay, wetDecay, filmDecay);
    } else {
      for (let j = 0; j < nz; j++) {
        for (let i = 0; i < nx; i++) {
          const k = j * nx + i;
          const ux = (u[k] + (i ? u[k - 1] : u[k])) * 0.5;
          const vz = (v[k] + (j ? v[k - nx] : v[k])) * 0.5;
          const bx = clamp(i - (ux * dt) / dx, 0, nx - 1.001);
          const bz = clamp(j - (vz * dt) / dz, 0, nz - 1.001);
          const ix = bx | 0;
          const iz = bz | 0;
          const k0 = iz * nx + ix;
          const fx = bx - ix;
          const fz = bz - iz;
          const ax = 1 - fx;
          const az = 1 - fz;
          const f =
            (foam[k0] * ax + foam[k0 + 1] * fx) * az +
            (foam[k0 + nx] * ax + foam[k0 + nx + 1] * fx) * fz;
          const o =
            (old[k0] * ax + old[k0 + 1] * fx) * az +
            (old[k0 + nx] * ax + old[k0 + nx + 1] * fx) * fz;
          const ex = i > 0 && i < nx - 1 ? Math.abs(bed[k + 1] + h[k + 1] - bed[k - 1] - h[k - 1]) / (2 * dx) : 0;
          const ez = j > 0 && j < nz - 1 ? Math.abs(bed[k + nx] + h[k + nx] - bed[k - nx] - h[k - nx]) / (2 * dz) : 0;
          const gradient = Math.sqrt(ex * ex + ez * ez);
          const compression = -((u[k] - (i ? u[k - 1] : u[k])) / dx + (v[k] - (j ? v[k - nx] : v[k])) / dz);
          const speed = Math.sqrt(ux * ux + vz * vz);
          const front = smooth(0.009, 0.035, h[k]) * (1 - smooth(0.14, 0.46, h[k]));
          const bore =
            smooth(0.11, 0.28, gradient) *
            smooth(0.025, 0.58, compression) *
            smooth(0.055, 0.16, h[k]) *
            (1 - smooth(1.2, 2.6, h[k]));
          const obstacle = bed[k] - this.sand[k] > 0.08;
          const impact = obstacle
            ? smooth(0.65, 1.6, speed) *
              smooth(0.04, 0.3, h[k]) *
              (1 - smooth(0.3, 0.9, h[k])) *
              smooth(0.12, 1, compression)
            : 0;
          const advancingEdge = front * smooth(0.15, 0.95, -ux) * (obstacle ? 0.08 : 1);
          const source =
            (bore * (obstacle ? 0.65 : 2.65) + advancingEdge * 0.9 + impact * 0.9) * this.state.strength;
          if (h[k] > 0.002) {
            foamNext[k] = clamp(f * freshDecay + dt * source, 0, 1);
            oldNext[k] = clamp(o * oldDecay + f * dt * 0.35, 0, 0.85);
            wet[k] = Math.min(1, wet[k] + dt * 2.5);
            film[k] = Math.max(film[k], Math.min(1, h[k] * 5));
          } else {
            foamNext[k] = 0;
            oldNext[k] = 0;
            wet[k] *= wetDecay;
            film[k] *= filmDecay;
          }
          qxNext[k] =
            ((qx[k0] * ax + qx[k0 + 1] * fx) * az + (qx[k0 + nx] * ax + qx[k0 + nx + 1] * fx) * fz) *
              (1 - restore) +
            (x0 + i * dx) * restore;
          qzNext[k] =
            ((qz[k0] * ax + qz[k0 + 1] * fx) * az + (qz[k0 + nx] * ax + qz[k0 + nx + 1] * fx) * fz) *
              (1 - restore) +
            (z0 + j * dz) * restore;
        }
      }
    }
    this.foam = foamNext;
    this.foamNext = foam;
    this.old = oldNext;
    this.oldNext = old;
    this.qx = qxNext;
    this.qxNext = qx;
    this.qz = qzNext;
    this.qzNext = qz;
  }

  pack(reuse) {
    return packSurface(this, reuse);
  }

  metrics() {
    let maxH = 0;
    let volume = 0;
    let foam = 0;
    let wetCells = 0;
    let nonfinite = 0;
    for (let k = 0; k < this.n; k++) {
      maxH = Math.max(maxH, this.h[k]);
      volume += this.h[k] * this.g.dx * this.g.dz;
      foam += this.foam[k] + this.old[k];
      if (this.h[k] > 0.006) wetCells++;
      if (!Number.isFinite(this.h[k] + this.u[k] + this.v[k])) nonfinite++;
    }
    return { time: this.time, maxH, volume, foam, wetCells, nonfinite };
  }
}

export async function enableBeachWasmSolver(sim, bytes = null) {
  const arrays = [
    'bed', 'sand', 'h', 'next', 'u', 'v', 'fluxX', 'fluxZ', 'limit',
    'foam', 'old', 'foamNext', 'oldNext', 'wet', 'film', 'qx', 'qz', 'qxNext', 'qzNext',
  ];
  try {
    let wasmBytes = bytes;
    if (!wasmBytes) {
      const response = await fetch(WASM_URL);
      if (!response.ok) return false;
      wasmBytes = await response.arrayBuffer();
    }
    const pages = Math.ceil((65536 + sim.n * 4 * arrays.length) / 65536);
    const memory = new WebAssembly.Memory({ initial: pages });
    const { instance } = await WebAssembly.instantiate(wasmBytes, { env: { memory } });
    const kernel = instance.exports;
    if (typeof kernel.pressure !== 'function' || typeof kernel.transport !== 'function') return false;
    const views = arrays.map((name, i) => {
      const a = new Float32Array(memory.buffer, 65536 + i * sim.n * 4, sim.n);
      a.set(sim[name]);
      return a;
    });
    arrays.forEach((name, i) => {
      sim[name] = views[i];
    });
    sim.kernels = {
      pressure(s, dt) {
        const { nx, nz, dx, dz } = s.g;
        kernel.pressure(
          nx, nz, dx, dz, dt,
          s.bed.byteOffset, s.h.byteOffset, s.u.byteOffset, s.v.byteOffset,
          s.fluxX.byteOffset, s.fluxZ.byteOffset, s.limit.byteOffset, s.next.byteOffset
        );
      },
      transport(s, dt, fresh, old, wet, film) {
        const { nx, nz, dx, dz, x0, z0 } = s.g;
        kernel.transport(
          nx, nz, dx, dz, x0, z0, dt, s.state.strength,
          fresh, old, wet, film,
          s.h.byteOffset, s.bed.byteOffset, s.sand.byteOffset, s.u.byteOffset, s.v.byteOffset,
          s.foam.byteOffset, s.old.byteOffset, s.foamNext.byteOffset, s.oldNext.byteOffset,
          s.wet.byteOffset, s.film.byteOffset,
          s.qx.byteOffset, s.qz.byteOffset, s.qxNext.byteOffset, s.qzNext.byteOffset
        );
      },
    };
    return true;
  } catch {
    return false;
  }
}

function sampleField(data, u, v, component = 0) {
  const { nx, nz, dx, dz, x0, z0 } = BEACH_GRID;
  const ix = clamp((u - x0) / dx, 0, nx - 1.001);
  const iz = clamp((v - z0) / dz, 0, nz - 1.001);
  const i = ix | 0;
  const j = iz | 0;
  const a = ix - i;
  const b = iz - j;
  const k = (j * nx + i) * 4 + component;
  return (
    (data[k] * (1 - a) + data[k + 4] * a) * (1 - b) +
    (data[k + nx * 4] * (1 - a) + data[k + (nx + 1) * 4] * a) * b
  );
}

// ============================================================================
// 3. Shared Beach GLSL3 Helpers (Sky Radiance, Field Sampling & Edge Masks)
// ============================================================================
const BEACH_GLSL_HELPERS = /* glsl */ `
  uniform sampler2D uBeachNoise;
  uniform sampler2D uSurfPrev;
  uniform sampler2D uSurfCurr;
  uniform sampler2D uMatPrev;
  uniform sampler2D uMatCurr;
  uniform sampler2D uFlowPrev;
  uniform sampler2D uFlowCurr;
  uniform float uBeachAlpha;
  uniform float uBeachTime;
  uniform float uBeachStrength;

  const vec2 B_G0 = vec2(${BEACH_GRID.x0.toFixed(4)}, ${BEACH_GRID.z0.toFixed(4)});
  const vec2 B_GSPAN = vec2(${((BEACH_GRID.nx - 1) * BEACH_GRID.dx).toFixed(4)}, ${((BEACH_GRID.nz - 1) * BEACH_GRID.dz).toFixed(4)});
  const vec2 B_GN = vec2(${BEACH_GRID.nx.toFixed(1)}, ${BEACH_GRID.nz.toFixed(1)});
  const vec2 B_UV_SCALE = (B_GN - vec2(1.0)) / B_GN;
  const vec2 B_UV_OFF = vec2(0.5) / B_GN;

  vec2 beachFieldUV(vec2 p) {
    vec2 t = clamp((p - B_G0) / B_GSPAN, vec2(0.0), vec2(1.0));
    return t * B_UV_SCALE + B_UV_OFF;
  }

  vec4 sampleSurfField(vec2 p) {
    vec2 uv = beachFieldUV(p);
    return mix(texture(uSurfPrev, uv), texture(uSurfCurr, uv), uBeachAlpha);
  }

  vec4 sampleMatField(vec2 p) {
    vec2 uv = beachFieldUV(p);
    return mix(texture(uMatPrev, uv), texture(uMatCurr, uv), uBeachAlpha);
  }

  vec4 sampleFlowField(vec2 p) {
    vec2 uv = beachFieldUV(p);
    return mix(texture(uFlowPrev, uv), texture(uFlowCurr, uv), uBeachAlpha);
  }

  float beachBackU(float v) {
    return -14.6 + ss(-12.0, 26.0, v) * 8.0;
  }

  // Smooth sand blend alpha [0..1] along the coastal bluff, headland, river spit & offshore seabed
  float beachSandBlendMask(vec2 p) {
    float backU = beachBackU(p.y);
    float eastStart = -24.0 + ss(10.0, 34.0, p.x) * 3.5;
    float east = ss(eastStart, eastStart + 4.8, p.y);
    float west = 1.0 - ss(23.0, 29.0, p.y);
    float back = ss(backU - 1.8, backU + 2.4, p.x);
    float sea = 1.0 - ss(27.0, 35.5, p.x);
    return east * west * back * sea;
  }

  // Smooth shallow-water domain feather [0..1] matching surface.frag.glsl handoff
  float beachWaterDomain(vec2 p) {
    float east = ss(-24.0, -18.5, p.y);
    float west = 1.0 - ss(24.0, 30.5, p.y);
    float back = ss(-15.0, -13.0, p.x);
    float sea = 1.0 - ss(27.5, 36.8, p.x);
    return east * west * back * sea;
  }

  vec3 beachSunDir() {
    vec3 fdSun = normalize(vec3(-0.4702, 0.0993, -0.8769));
    vec3 ctSun = normalize(vec3(-0.6200, 0.1450, 0.7711));
    return normalize(mix(mix(uAirSunDir, fdSun, uForestDrive), ctSun, uCoastalTrail));
  }

  vec3 beachSunColor() {
    vec3 daySun = vec3(1.68, 1.54, 1.32);
    vec3 fdSun = vec3(3.10, 1.55, 0.62);
    vec3 ctSun = vec3(2.65, 1.65, 0.86);
    vec3 calm = mix(mix(daySun, fdSun, uForestDrive), ctSun, uCoastalTrail);
    vec3 storm = vec3(0.42, 0.56, 0.72) * (0.45 + uLightning * 1.4);
    return mix(calm, storm, uStorm);
  }

  vec3 beachSkyRadiance(vec3 dir, float solar) {
    vec3 d = normalize(dir);
    float elev = max(d.y, 0.0);
    vec3 sDir = beachSunDir();
    float sDot = max(dot(d, sDir), 0.0);

    // Clear coastal daytime sky matching diving's sunny sky + ocean-beach-waves palette
    vec3 daySky = mix(vec3(0.56, 0.74, 0.84), vec3(0.11, 0.36, 0.64), pow(elev, 0.48));
    daySky += vec3(1.0, 0.92, 0.78) * (pow(sDot, 24.0) * 0.14 + smoothstep(0.9996, 0.99995, sDot) * 3.5 * solar);

    // Sunset sky blend for Forest Drive / Coastal Trail
    vec3 sunsetSky = mix(vec3(0.84, 0.52, 0.28), vec3(0.16, 0.24, 0.42), pow(elev, 0.45));
    sunsetSky += vec3(1.4, 0.82, 0.34) * pow(sDot, 12.0) * 0.32;
    vec3 calmSky = mix(daySky, sunsetSky, clamp(uForestDrive * 0.85 + uCoastalTrail * 0.75, 0.0, 1.0));

    // Brooding storm sky
    vec3 stormSky = mix(vec3(0.055, 0.088, 0.125), vec3(0.018, 0.034, 0.055), pow(elev, 0.55));
    stormSky += vec3(0.28, 0.42, 0.62) * uLightning * 0.55;

    vec3 outSky = mix(calmSky, stormSky, uStorm);
    return mix(mix(vec3(0.10, 0.26, 0.34), vec3(0.012, 0.028, 0.044), uStorm), outSky, ss(-0.22, 0.04, d.y));
  }
`;

// ============================================================================
// 4. Geometry Builders (Exact 0.35 m Shared Grid + Superelliptic Slate Boulders)
// ============================================================================
function buildSharedGridGeometry(sandHeightFn) {
  const { nx, nz, dx, dz, x0, z0 } = BEACH_GRID;
  const count = nx * nz;
  const positions = new Float32Array(count * 3);
  const sandHeights = new Float32Array(count);
  const indices = new Uint32Array((nx - 1) * (nz - 1) * 6);

  for (let j = 0; j < nz; j++) {
    const v = z0 + j * dz;
    for (let i = 0; i < nx; i++) {
      const u = x0 + i * dx;
      const k = j * nx + i;
      const y = sandHeightFn(u, v);
      positions[k * 3 + 0] = u;
      positions[k * 3 + 1] = y;
      positions[k * 3 + 2] = v;
      sandHeights[k] = y;
    }
  }
  let ptr = 0;
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      const b = a + 1;
      const c = a + nx;
      const d = c + 1;
      indices[ptr++] = a;
      indices[ptr++] = c;
      indices[ptr++] = b;
      indices[ptr++] = b;
      indices[ptr++] = c;
      indices[ptr++] = d;
    }
  }

  const sandGeo = new THREE.BufferGeometry();
  sandGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  sandGeo.setIndex(new THREE.BufferAttribute(indices, 1));
  sandGeo.computeVertexNormals();
  sandGeo.computeBoundingSphere();

  const waterPos = new Float32Array(count * 3);
  for (let k = 0; k < count; k++) {
    waterPos[k * 3 + 0] = positions[k * 3 + 0];
    waterPos[k * 3 + 1] = 0.0;
    waterPos[k * 3 + 2] = positions[k * 3 + 2];
  }
  const waterGeo = new THREE.BufferGeometry();
  waterGeo.setAttribute('position', new THREE.BufferAttribute(waterPos, 3));
  waterGeo.setAttribute('aSandHeight', new THREE.BufferAttribute(sandHeights, 1));
  waterGeo.setIndex(new THREE.BufferAttribute(indices, 1));
  waterGeo.computeBoundingSphere();

  return { sandGeo, waterGeo };
}

function buildSuperellipticRockGeometry(r) {
  const N = 72;
  const R = 24;
  const positions = [];
  const indices = [];
  for (let j = 0; j <= R; j++) {
    const rr = j / R;
    for (let i = 0; i <= N; i++) {
      const theta = (i / N) * Math.PI * 2;
      const edge = 1 + 0.075 * Math.sin(theta * 3 + r.seed) + 0.037 * Math.cos(theta * 5 - r.seed);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const shape = Math.pow(Math.pow(Math.abs(ct), 2.65) + Math.pow(Math.abs(st), 2.65), -1 / 2.65);
      const a = ct * rr * edge * shape;
      const b = st * rr * edge * shape;
      const u = r.u + r.c * a * r.ru - r.s * b * r.rv;
      const v = r.v + r.s * a * r.ru + r.c * b * r.rv;
      const y = j === R ? r.base - 0.14 : beachRockTop(u, v, r, 1);
      positions.push(u, Math.max(r.base - 0.16, y), v);
      if (j < R && i < N) {
        const k = j * (N + 1) + i;
        indices.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();

  // Broad geological cleavage normal smoothing (exact ocean-beach-waves/source/world.js)
  const normals = g.attributes.normal;
  const nVec = new THREE.Vector3();
  const broad = new THREE.Vector3();
  const eps = 0.055;
  for (let j = 0; j < R; j++) {
    const blend = smooth(0.94, 0.70, j / R);
    if (blend === 0) continue;
    for (let i = 0; i <= N; i++) {
      const k = j * (N + 1) + i;
      const u = positions[k * 3 + 0];
      const v = positions[k * 3 + 2];
      const gu = (beachRockTop(u + eps, v, r, 0) - beachRockTop(u - eps, v, r, 0)) / (2 * eps);
      const gv = (beachRockTop(u, v + eps, r, 0) - beachRockTop(u, v - eps, r, 0)) / (2 * eps);
      if (Math.abs(gu) + Math.abs(gv) > 60) continue;
      broad.set(-gu, 1, -gv).normalize();
      nVec.fromBufferAttribute(normals, k).lerp(broad, blend).normalize();
      normals.setXYZ(k, nVec.x, nVec.y, nVec.z);
    }
  }
  g.computeBoundingSphere();
  return g;
}

// ============================================================================
// 5. WebGL2 GLSL3 Materials (Sand, Rock, Shallow-Water Surf, ContactSpray)
// ============================================================================
function createBeachSandMaterial(sharedUniforms, beachUniforms) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    uniforms: { ...beachUniforms },
    vertexShader: /* glsl */ `
      out vec3 vWPos;
      out vec3 vWNorm;
      out vec3 vTanU;
      out vec3 vTanV;
      out vec2 vLocalXZ;
      void main() {
        vLocalXZ = position.xz;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWPos = wp.xyz;
        mat3 nMat = mat3(modelMatrix);
        vWNorm = normalize(nMat * normal);
        vTanU = normalize(nMat * vec3(1.0, 0.0, 0.0));
        vTanV = normalize(nMat * vec3(0.0, 0.0, 1.0));
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      ${BEACH_GLSL_HELPERS}

      in vec3 vWPos;
      in vec3 vWNorm;
      in vec3 vTanU;
      in vec3 vTanV;
      in vec2 vLocalXZ;
      layout(location = 0) out vec4 fragColor;

      void main() {
        vec2 p = vLocalXZ;
        float edgeAlpha = beachSandBlendMask(p);
        if (edgeAlpha < 0.015) discard;

        float dom = beachWaterDomain(p);
        vec4 matF = sampleMatField(p);
        vec4 surfF = sampleSurfField(p);
        float waterDepth = max(surfF.y, 0.0);

        float wet = clamp(matF.r * dom, 0.0, 1.0);
        // Draining air/water sheen belongs strictly to exposed damp sand, not submerged seabed
        float film = clamp(matF.g * dom * (1.0 - ss(0.012, 0.10, waterDepth)), 0.0, 1.0);

        float macro = texture(uBeachNoise, p * 0.018).r;
        float midN = texture(uBeachNoise, p * 0.11 + vec2(0.23, 0.61)).r;
        float fine = texture(uBeachNoise, p * 2.2).b;
        float ripplePhase = p.x * 26.0 + sin(p.y * 0.85) * 2.6 + texture(uBeachNoise, p * 0.065).r * 4.0;
        float sandRipple = sin(ripplePhase) * 0.5 + 0.5;

        // Exact ocean-beach-waves warm coastal sand palette (linearized sRGB!)
        vec3 dry = mix(vec3(0.47, 0.36, 0.25), vec3(0.61, 0.47, 0.32), macro * 0.72 + midN * 0.28);
        vec3 damp = mix(vec3(0.18, 0.19, 0.155), vec3(0.31, 0.27, 0.19), macro * 0.72 + midN * 0.28);
        vec3 alb = mix(dry, damp, wet * 0.84) * mix(0.92, 1.07, fine) * mix(0.96, 1.03, sandRipple);

        // Micro-ripple + sand-grain normal perturbation (rotated cleanly into world space!)
        float dist = length(uCamPos - vWPos);
        float detailKeep = 1.0 - ss(18.0, 68.0, dist);
        float ripSlope = cos(ripplePhase) * 0.065 * detailKeep * (1.0 - film * 0.65);
        vec2 grainG = (texture(uBeachNoise, p * 1.9).ga - 0.5) * 0.08 * detailKeep;
        vec3 N = normalize(vWNorm + vTanU * (ripSlope + grainG.x) + vTanV * grainG.y);
        vec3 V = normalize(uCamPos - vWPos);

        // Shallow-water sun caustics transmitted directly onto the submerged sandy bed
        float submerged = ss(0.055, 0.22, waterDepth) * (1.0 - ss(1.5, 3.4, waterDepth)) * dom;
        float c1 = texture(uBeachNoise, p * 0.12 + vec2(uBeachTime * 0.007, uBeachTime * 0.004)).g;
        float c2 = texture(uBeachNoise, p * 0.133 - vec2(uBeachTime * 0.005, uBeachTime * 0.008)).g;
        float foamAtten = 1.0 - clamp(surfF.z + surfF.w, 0.0, 1.0);
        float caustic = pow(max(0.0, 1.0 - abs(c1 + c2 - 1.0)), 18.0) * submerged * foamAtten * (1.0 - uStorm * 0.85) * 0.42;

        vec3 col;
        float aboveWater = ss(-0.12, 0.12, vWPos.y);
        if (uCamPos.y >= effWaterSurfY() - 0.15) {
          vec3 sunD = beachSunDir();
          vec3 sunC = beachSunColor();
          float ndl = max(dot(N, sunD), 0.0);
          float hemi = N.y * 0.5 + 0.5;
          vec3 skyAmb = mix(
            mix(vec3(0.11, 0.10, 0.085), vec3(0.28, 0.44, 0.58), hemi),
            mix(vec3(0.025, 0.036, 0.048), vec3(0.075, 0.11, 0.145), hemi),
            uStorm
          );
          col = alb * (sunC * ndl * 0.72 + skyAmb * 0.96);

          // Glossy draining wet-sand swash sheen (exact ocean-beach-waves film reflection!)
          float rough = clamp(mix(0.94, 0.22, film * 0.84) - wet * 0.08, 0.16, 0.96);
          float ndv = max(dot(N, V), 0.02);
          float fres = 0.025 + 0.975 * pow(1.0 - ndv, 5.0);
          vec3 R = reflect(-V, N);
          vec3 envRefl = beachSkyRadiance(R, 0.0);
          vec3 H = normalize(V + sunD);
          float specExp = mix(24.0, 190.0, 1.0 - rough);
          float spec = pow(max(dot(N, H), 0.0), specExp) * mix(0.03, 0.78, film);
          col += envRefl * fres * mix(0.04, 0.62, film) + sunC * spec * 0.55;
          col += vec3(0.68, 0.88, 0.76) * caustic;

          // Match island coastal atmospheric haze
          vec3 horiz = mix(
            mix(vec3(0.26, 0.56, 0.80), vec3(0.68, 0.44, 0.22), max(uForestDrive, uCoastalTrail)),
            vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning,
            uStorm
          );
          float haze = clamp((1.0 - exp(-max(0.0, dist - 14.0) * mix(0.0013, 0.0048, uStorm))) * 0.78, 0.0, 0.94);
          col = mix(col, horiz, haze);
        } else {
          // Underwater diver view of the sandy beach drop-off
          vec3 caus = causRGB(vWPos, dist);
          float ndl = max(dot(N, uSunDir), 0.0);
          col = alb * (sunE(vWPos) * (0.30 + 0.85 * ndl) * (0.42 + 0.92 * caus) + amb(vWPos, N));
          col = fog(col, vWPos);
        }

        fragColor = vec4(col, edgeAlpha);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);
  return mat;
}

function createBeachRockMaterial(sharedUniforms, beachUniforms, wetUniform = null) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      ...beachUniforms,
      uRockWetReach: wetUniform || { value: 0.24 },
    },
    vertexShader: /* glsl */ `
      out vec3 vWPos;
      out vec3 vWNorm;
      out vec3 vLPos;
      void main() {
        vec4 lp = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          lp = instanceMatrix * lp;
        #endif
        vLPos = lp.xyz;
        vec4 wp = modelMatrix * lp;
        vWPos = wp.xyz;
        mat3 nMat = mat3(modelMatrix);
        #ifdef USE_INSTANCING
          nMat = nMat * mat3(instanceMatrix);
        #endif
        vWNorm = normalize(nMat * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      ${BEACH_GLSL_HELPERS}

      uniform float uRockWetReach;
      in vec3 vWPos;
      in vec3 vWNorm;
      in vec3 vLPos;
      layout(location = 0) out vec4 fragColor;

      vec4 sampleTri(vec3 p, vec3 nw, float sc) {
        return texture(uBeachNoise, p.yz * sc) * nw.x
             + texture(uBeachNoise, p.xz * sc) * nw.y
             + texture(uBeachNoise, p.xy * sc) * nw.z;
      }

      void main() {
        vec3 N = normalize(vWNorm);
        vec3 w = pow(abs(N), vec3(4.0));
        w /= max(w.x + w.y + w.z, 1e-4);

        vec3 sp = vLPos;
        float stoneMacro = sampleTri(sp, w, 0.036).r;
        float middle = sampleTri(sp, w, 0.26).r;
        float meso = sampleTri(sp, w, 0.38).g;
        float grain = sampleTri(sp, w, 1.55).g;

        float layer = sin(sp.y * 15.5 + sp.x * 2.0 + sp.z * 1.2 + middle * 6.0) * 0.5 + 0.5;
        float seams = pow(max(0.0, 1.0 - abs(layer - 0.48) * 2.0), 20.0) * ss(0.37, 0.60, middle);
        float rockWet = 1.0 - ss(uRockWetReach - 0.02, uRockWetReach + 0.20 + meso * 0.14, vWPos.y);

        // Exact ocean-beach-waves worn slate & greywacke palette (linearized sRGB)
        vec3 slate = vec3(0.085, 0.108, 0.120);
        vec3 greywacke = vec3(0.295, 0.268, 0.212);
        vec3 alb = mix(slate, greywacke, stoneMacro * 0.72 + middle * 0.28);
        alb *= mix(0.76, 1.15, middle) * mix(0.84, 1.07, meso) * mix(1.0, 0.84, seams) * mix(0.84, 1.12, grain);
        float mineral = (1.0 - ss(0.002, 0.016, abs(sin(sp.x * 0.93 - sp.z * 0.52 + sp.y * 0.7 + middle * 0.56)))) * 0.065;
        alb += vec3(0.49, 0.47, 0.39) * mineral;
        alb *= mix(1.0, 0.56, rockWet);

        float dist = length(uCamPos - vWPos);
        vec3 bump = vec3((middle - 0.5) * 0.22 + (grain - 0.5) * 0.09, 0.0, (meso - 0.5) * 0.22);
        vec3 bn = normalize(N + bump * (1.0 - ss(20.0, 65.0, dist)));
        vec3 V = normalize(uCamPos - vWPos);

        vec3 col;
        if (uCamPos.y >= effWaterSurfY() - 0.15) {
          vec3 sunD = beachSunDir();
          vec3 sunC = beachSunColor();
          float ndl = max(dot(bn, sunD), 0.0);
          float hemi = bn.y * 0.5 + 0.5;
          vec3 skyAmb = mix(
            mix(vec3(0.08, 0.09, 0.085), vec3(0.26, 0.40, 0.54), hemi),
            mix(vec3(0.02, 0.03, 0.042), vec3(0.065, 0.095, 0.13), hemi),
            uStorm
          );
          col = alb * (sunC * ndl * 0.76 + skyAmb * 0.96);

          float rough = mix(0.88, 0.38, rockWet);
          vec3 H = normalize(V + sunD);
          float spec = pow(max(dot(bn, H), 0.0), mix(28.0, 125.0, rockWet)) * mix(0.04, 0.42, rockWet);
          float fres = (0.03 + 0.97 * pow(1.0 - max(dot(bn, V), 0.0), 4.5)) * mix(0.05, 0.30, rockWet);
          col += sunC * spec * 0.48 + beachSkyRadiance(reflect(-V, bn), 0.0) * fres;

          vec3 horiz = mix(
            mix(vec3(0.26, 0.56, 0.80), vec3(0.68, 0.44, 0.22), max(uForestDrive, uCoastalTrail)),
            vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning,
            uStorm
          );
          float haze = clamp((1.0 - exp(-max(0.0, dist - 14.0) * mix(0.0013, 0.0048, uStorm))) * 0.78, 0.0, 0.94);
          col = mix(col, horiz, haze);
        } else {
          vec3 caus = causRGB(vWPos, dist);
          float ndl = max(dot(bn, uSunDir), 0.0);
          col = alb * (sunE(vWPos) * (0.28 + 0.86 * ndl) * (0.40 + 0.90 * caus) + amb(vWPos, bn));
          col = fog(col, vWPos);
        }

        fragColor = vec4(col, 1.0);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);
  return mat;
}

function createBeachWaterMaterial(sharedUniforms, beachUniforms) {
  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: true,
    side: THREE.FrontSide,
    uniforms: { ...beachUniforms },
    vertexShader: /* glsl */ `
      in float aSandHeight;
      ${MEDIUM_GLSL}
      ${BEACH_GLSL_HELPERS}

      out vec3 vWPos;
      out vec2 vLocalXZ;
      out vec4 vSurfState; // (eta, depth, freshFoam, oldFoam)
      out vec2 vLocalSlope;
      out vec4 vMatState;  // (wet, film, qx, qz)
      out float vDomain;
      out vec4 vClipPos;
      out vec3 vModelAxisX;
      out vec3 vModelAxisZ;

      vec3 evalRipple(vec2 p, float depth, float camDist) {
        float fade = ss(0.025, 0.28, depth) * (1.0 - ss(45.0, 140.0, camDist)) * uBeachStrength;
        float h = 0.0;
        float gx = 0.0;
        float gz = 0.0;
        float ph0 = p.x * 3.4 + p.y * 1.65 + uBeachTime * 2.5;
        h += sin(ph0) * 0.011; gx += cos(ph0) * (0.011 * 3.4); gz += cos(ph0) * (0.011 * 1.65);
        float ph1 = -p.x * 2.7 + p.y * 4.1 + uBeachTime * 3.6;
        h += sin(ph1) * 0.0055; gx += cos(ph1) * (-0.0055 * 2.7); gz += cos(ph1) * (0.0055 * 4.1);
        float ph2 = p.x * 1.65 + p.y * 0.48 + uBeachTime * 2.8;
        h += sin(ph2) * 0.024; gx += cos(ph2) * (0.024 * 1.65); gz += cos(ph2) * (0.024 * 0.48);
        return vec3(h, gx, gz) * fade;
      }

      void main() {
        vec2 lp = position.xz;
        float dom = beachWaterDomain(lp);
        vec4 near = sampleSurfField(lp);
        vec4 flow = sampleFlowField(lp);
        vec4 matF = sampleMatField(lp);

        vec3 baseW = (modelMatrix * vec4(lp.x, 0.0, lp.y, 1.0)).xyz;
        float camDist = length(uCamPos - baseW);
        float geomFade = 1.0 - ss(170.0, 420.0, camDist);

        float baseH = near.x * dom;
        float depth = near.y;
        vec3 rip = evalRipple(lp, max(0.0, depth), camDist);
        float y = (baseH + rip.x * dom) * geomFade;

        // Signed depth interpolated over the exact same triangles as the sand mesh!
        float signedDepth = min(y - aSandHeight, depth + rip.x);
        vec3 displacedLocal = vec3(lp.x, y, lp.y);
        vec4 wp = modelMatrix * vec4(displacedLocal, 1.0);

        vWPos = wp.xyz;
        vLocalXZ = lp;
        vSurfState = vec4(y, signedDepth, near.z * dom, near.w * dom);
        vLocalSlope = (flow.zw * dom + rip.yz * dom) * geomFade;
        vMatState = matF;
        vDomain = dom;
        vClipPos = projectionMatrix * viewMatrix * wp;
        vModelAxisX = normalize(mat3(modelMatrix)[0]);
        vModelAxisZ = normalize(mat3(modelMatrix)[2]);
        gl_Position = vClipPos;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${MEDIUM_GLSL}
      ${BEACH_GLSL_HELPERS}

      in vec3 vWPos;
      in vec2 vLocalXZ;
      in vec4 vSurfState;
      in vec2 vLocalSlope;
      in vec4 vMatState;
      in float vDomain;
      in vec4 vClipPos;
      in vec3 vModelAxisX;
      in vec3 vModelAxisZ;
      layout(location = 0) out vec4 fragColor;

      vec3 reconstructWorldPos(vec2 uv, float depth01) {
        vec4 ndc = vec4(uv * 2.0 - 1.0, depth01 * 2.0 - 1.0, 1.0);
        vec4 viewPos = uInvProjMatrix * ndc;
        viewPos /= max(abs(viewPos.w), 1e-5) * (viewPos.w < 0.0 ? -1.0 : 1.0);
        return (uCameraWorldMatrix * viewPos).xyz;
      }

      void main() {
        // Hand off seamlessly to unified ocean's Snell's Window when diving underwater
        float aboveCam = ss(uCamWaveY - 0.16, uCamWaveY + 0.06, uCamPos.y);
        if (aboveCam < 0.01) discard;

        float depth = vSurfState.y;
        if (depth <= 0.0 || vDomain < 0.008) discard;

        float dist = length(uCamPos - vWPos);
        vec2 advected = vMatState.ba;
        vec2 micro = (texture(uBeachNoise, mix(vLocalXZ, advected, 0.65) * 0.25 + vec2(uBeachTime * 0.014, -uBeachTime * 0.007)).ga - 0.5)
          * 0.068 * (1.0 - ss(35.0, 160.0, dist)) * ss(0.015, 0.20, depth);
        float normalFade = 1.0 - ss(95.0, 380.0, dist);
        vec3 localN = normalize(vec3(
          (-vLocalSlope.x + micro.x) * normalFade,
          1.0,
          (-vLocalSlope.y + micro.y) * normalFade
        ));
        // Rotate fluid-connected normal from beach local frame into world space
        vec3 N = normalize(vModelAxisX * localN.x + vec3(0.0, localN.y, 0.0) + vModelAxisZ * localN.z);
        vec3 V = normalize(uCamPos - vWPos);
        float ndv = clamp(dot(N, V), 0.015, 1.0);
        float fresnel = 0.021 + 0.979 * pow(1.0 - ndv, 5.0);

        // Exact ocean-beach-waves advected lacy cellular foam with fwidth AA & bubble holes!
        float n0 = texture(uBeachNoise, advected * 0.075).r;
        float n1 = texture(uBeachNoise, advected * 0.35 + vec2(n0 * 0.37)).r;
        float n2 = texture(uBeachNoise, advected * 1.35 + vec2(n1 * 0.21)).g;
        float density = vSurfState.z * 0.90 + vSurfState.w * 0.38;
        float lace = n0 * 0.36 + n1 * 0.42 + n2 * 0.22;
        float thresh = 0.73 - density * 0.35;
        float aa = max(0.018, fwidth(lace) * 0.85);
        float coverage = ss(thresh - aa, thresh + aa, lace) * ss(0.022, 0.14, density);
        float fineEdge = texture(uBeachNoise, advected * 4.3).a;
        float holes = ss(0.62, 0.77, n2) * (1.0 - vSurfState.z * 0.72);
        float foam = coverage * (1.0 - holes * 0.90) * mix(0.83, 1.0, fineEdge) * ss(0.003, 0.025, depth);

        // Perspective-aware, depth-guarded screen-space refraction of sand, caustics & boulders
        vec2 screenUv = clamp((vClipPos.xy / max(vClipPos.w, 1e-4)) * 0.5 + 0.5, vec2(0.002), vec2(0.998));
        vec2 normalScreen = (uViewMatrix * vec4(N, 0.0)).xy;
        vec2 refrOff = normalScreen * min(depth, 0.85) * 0.036 / max(1.0, dist * 0.14);
        vec2 rUv = clamp(screenUv + refrOff, vec2(0.002), vec2(0.998));
        float bgDepth = texture(uRefractDepth, rUv).r;
        vec3 bgWorld = reconstructWorldPos(rUv, bgDepth);
        float guard = ss(0.01, 0.14, vWPos.y - bgWorld.y);
        vec2 finalRefrUv = mix(screenUv, rUv, guard);
        vec3 refracted = texture(uRefractTex, finalRefrUv).rgb;

        // Beer-Lambert shallow-to-deep coastal emerald-turquoise transmission (exact ocean-beach-waves)
        float optDepth = min(depth / max(0.22, ndv), 18.0);
        vec3 transmission = exp(vec3(-0.72, -0.20, -0.14) * optDepth);
        vec3 seaShallow = mix(vec3(0.028, 0.155, 0.185), vec3(0.010, 0.042, 0.062), uStorm);
        vec3 seaDeep = mix(vec3(0.008, 0.055, 0.105), vec3(0.004, 0.016, 0.028), uStorm);
        vec3 seaBase = mix(seaShallow, seaDeep, ss(0.4, 3.8, depth));
        vec3 transmitted = refracted * transmission + seaBase * (vec3(1.0) - transmission);

        // Sky reflection + crisp solar glints + backlit emerald wave-crest subsurface scatter
        vec3 sunD = beachSunDir();
        vec3 sunC = beachSunColor();
        vec3 reflDir = reflect(-V, N);
        reflDir.y = max(reflDir.y, 0.01);
        vec3 reflectionColor = beachSkyRadiance(reflDir, 0.0);
        float sunGlint = pow(max(dot(reflect(-sunD, N), V), 0.0), 190.0) * 0.55 * (1.0 - uStorm * 0.85);
        vec3 result = mix(transmitted, reflectionColor, fresnel * 0.90) + sunC * sunGlint;

        float crestLight = pow(max(dot(V, -sunD), 0.0), 3.0)
          * ss(0.04, 0.22, abs(vLocalSlope.x))
          * (1.0 - ss(0.6, 2.0, depth))
          * 0.14 * (1.0 - uStorm * 0.75);
        result += vec3(0.14, 0.44, 0.36) * crestLight;

        // Sunlit ivory aerated surf foam
        float foamLight = 0.62 + max(dot(N, sunD), 0.0) * 0.38;
        vec3 ivory = mix(
          mix(vec3(0.84, 0.90, 0.91), vec3(0.96, 0.82, 0.68), max(uForestDrive, uCoastalTrail) * 0.75),
          vec3(0.30, 0.40, 0.48) * (0.65 + uLightning * 1.1),
          uStorm
        ) * foamLight;
        result = mix(result, ivory, foam);

        // Match diving atmospheric haze
        vec3 horiz = mix(
          mix(vec3(0.26, 0.56, 0.80), vec3(0.68, 0.44, 0.22), max(uForestDrive, uCoastalTrail)),
          vec3(0.036, 0.060, 0.096) + vec3(0.054, 0.064, 0.078) * uLightning,
          uStorm
        );
        float haze = clamp((1.0 - exp(-max(0.0, dist - 14.0) * mix(0.0012, 0.0046, uStorm))) * 0.78, 0.0, 0.94);
        result = mix(result, horiz, haze);

        float alpha = ss(0.0, 0.004, depth) * vDomain * aboveCam;
        fragColor = vec4(result, alpha);
      }
    `,
  });
  attachSharedUniforms(mat, sharedUniforms);
  return mat;
}

// ============================================================================
// 6. Ballistic Rock-Impact ContactSpray (exact ocean-beach-waves/source/spray.js)
// ============================================================================
class BeachContactSpray {
  constructor(parentGroup, sharedUniforms) {
    this.count = 220;
    this.cursor = 0;
    this.seed = 871;
    this.totalEmitted = 0;
    this.particles = new Array(this.count).fill(null);
    this.last = BEACH_ROCKS.map(() => ({ level: 0, time: 0, hit: -10 }));

    const geo = new THREE.PlaneGeometry(1, 1);
    this.alphaAttr = new THREE.InstancedBufferAttribute(new Float32Array(this.count), 1);
    this.alphaAttr.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aSprayAlpha', this.alphaAttr);

    const mat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      uniforms: {},
      vertexShader: /* glsl */ `
        in float aSprayAlpha;
        out vec2 vUv;
        out float vAlpha;
        void main() {
          vUv = uv;
          vAlpha = aSprayAlpha;
          vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform float uStorm;
        uniform float uLightning;
        uniform float uForestDrive;
        uniform float uCoastalTrail;
        in vec2 vUv;
        in float vAlpha;
        layout(location = 0) out vec4 fragColor;
        void main() {
          if (vAlpha < 0.005) discard;
          float r = length(vUv - vec2(0.5));
          float soft = 1.0 - smoothstep(0.12, 0.50, r);
          float a = vAlpha * soft;
          if (a < 0.004) discard;
          vec3 col = mix(
            mix(vec3(0.84, 0.91, 0.90), vec3(0.98, 0.85, 0.72), max(uForestDrive, uCoastalTrail) * 0.7),
            vec3(0.42, 0.52, 0.60) * (0.7 + uLightning),
            uStorm
          );
          fragColor = vec4(col, a);
        }
      `,
    });
    attachSharedUniforms(mat, sharedUniforms);

    this.mesh = new THREE.InstancedMesh(geo, mat, this.count);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    parentGroup.add(this.mesh);
    this.dummy = new THREE.Object3D();
    this._localQuat = new THREE.Quaternion();
    this._invGroupQuat = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      -BEACH_FRAME.phi
    );
    for (let i = 0; i < this.count; i++) {
      this.dummy.scale.setScalar(0);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    this.geo = geo;
    this.mat = mat;
  }

  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }

  arrival(packet) {
    const { surface, flow, time, state } = packet;
    for (let index = 0; index < BEACH_ROCKS.length; index++) {
      const r = BEACH_ROCKS[index];
      const u = r.u + r.ru * 1.1;
      const v = r.v;
      const level = sampleField(surface, u, v, 0);
      const speed = -sampleField(flow, u, v, 0);
      const depth = sampleField(surface, u, v, 1);
      const prev = this.last[index];
      const rise = (level - prev.level) / Math.max(0.02, time - prev.time);
      if (depth > 0.08 && speed > 0.55 && rise > 0.07 && time - prev.hit > 0.32 && r.base + r.h > level + 0.14) {
        const amount = Math.min(12, Math.floor(2 + speed * 3.2 * state.strength));
        for (let j = 0; j < amount; j++) {
          const vv = r.v + (this.random() - 0.5) * r.rv * 1.3;
          let uu = r.u + r.ru * 1.5;
          for (let k = 0; k < 25; k++) {
            if (beachRockTop(uu, vv, r) > level) break;
            uu -= r.ru * 0.06;
          }
          const life = 0.28 + this.random() * 0.38;
          this.particles[this.cursor] = {
            u: uu + 0.04,
            y: level + 0.03,
            v: vv,
            birth: time,
            life,
            vu: 0.26 + this.random() * 0.58,
            vy: 0.95 + this.random() * 1.25,
            vv: (this.random() - 0.5) * 0.65,
            size: 0.04 + this.random() * 0.065,
          };
          this.cursor = (this.cursor + 1) % this.count;
        }
        this.totalEmitted += amount;
        prev.hit = time;
      }
      prev.level = level;
      prev.time = time;
    }
  }

  update(time, camera) {
    // Billboard orientation in local beach frame
    this._localQuat.copy(this._invGroupQuat).multiply(camera.quaternion);
    let anyActive = false;
    for (let i = 0; i < this.count; i++) {
      const p = this.particles[i];
      const t = p ? time - p.birth : 100;
      if (!p || t < 0 || t > p.life) {
        this.alphaAttr.array[i] = 0;
        continue;
      }
      anyActive = true;
      this.dummy.position.set(
        p.u + p.vu * t,
        p.y + p.vy * t - 4.905 * t * t,
        p.v + p.vv * t
      );
      this.dummy.quaternion.copy(this._localQuat);
      this.dummy.scale.set(p.size, p.size * (1.45 + t), p.size);
      this.dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this.dummy.matrix);
      this.alphaAttr.array[i] = (1 - t / p.life) * 0.72;
    }
    this.alphaAttr.needsUpdate = true;
    if (anyActive) this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.geo.dispose();
    this.mat.dispose();
  }
}

// ============================================================================
// 7. DataTexture Field Helpers (Float32 with automatic HalfFloat fallback)
// ============================================================================
function createFieldTexture(useFloat) {
  const count = BEACH_GRID.nx * BEACH_GRID.nz * 4;
  const data = useFloat ? new Float32Array(count) : new Uint16Array(count);
  const tex = new THREE.DataTexture(
    data,
    BEACH_GRID.nx,
    BEACH_GRID.nz,
    THREE.RGBAFormat,
    useFloat ? THREE.FloatType : THREE.HalfFloatType
  );
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function uploadFloatToTex(srcFloat, dstTex, useFloat) {
  if (useFloat) {
    dstTex.image.data.set(srcFloat);
  } else {
    const out = dstTex.image.data;
    const toHalf = THREE.DataUtils.toHalfFloat;
    for (let i = 0; i < srcFloat.length; i++) {
      out[i] = toHalf(srcFloat[i]);
    }
  }
  dstTex.needsUpdate = true;
}

// ============================================================================
// 8. Main Factory: createRiverMouthBeach(renderer, sharedUniforms, options)
// ============================================================================
export async function createRiverMouthBeach(renderer, sharedUniforms, { isMobile = false } = {}) {
  const useFloatTex = Boolean(renderer.extensions.has('OES_texture_float_linear'));

  const opaqueGroup = new THREE.Group();
  opaqueGroup.name = 'RiverMouthBeachOpaque';
  opaqueGroup.position.set(BEACH_FRAME.ox, 0, BEACH_FRAME.oz);
  opaqueGroup.rotation.y = BEACH_FRAME.phi;

  const waterGroup = new THREE.Group();
  waterGroup.name = 'RiverMouthBeachWater';
  waterGroup.position.set(BEACH_FRAME.ox, 0, BEACH_FRAME.oz);
  waterGroup.rotation.y = BEACH_FRAME.phi;

  const noiseTex = makeBeachNoiseTexture(isMobile ? 256 : 512);
  const fields = {
    surface: createFieldTexture(useFloatTex),
    previous: createFieldTexture(useFloatTex),
    material: createFieldTexture(useFloatTex),
    previousMaterial: createFieldTexture(useFloatTex),
    flow: createFieldTexture(useFloatTex),
    previousFlow: createFieldTexture(useFloatTex),
  };

  const beachUniforms = {
    uBeachNoise: { value: noiseTex },
    uSurfPrev: { value: fields.previous },
    uSurfCurr: { value: fields.surface },
    uMatPrev: { value: fields.previousMaterial },
    uMatCurr: { value: fields.material },
    uFlowPrev: { value: fields.previousFlow },
    uFlowCurr: { value: fields.flow },
    uBeachAlpha: { value: 1.0 },
    uBeachTime: { value: 0.0 },
    uBeachStrength: { value: 1.0 },
  };

  // Sample exact world-blended sand elevation from okinawaHeight(wx, wz)
  const sandSampler = (u, v) => {
    const w = beachToWorld(u, v);
    return okinawaHeight(w.x, w.z);
  };

  // 1. Initialize solver + load 3.8 KB WebAssembly kernel
  const sim = new BeachShoreSimulation(BEACH_GRID, sandSampler);
  const wasmAccelerated = await enableBeachWasmSolver(sim);

  // Warm up ~6.5 seconds of rolling waves so Frame 0 already has active breakers, wet sand & lacy foam!
  const warmupSteps = wasmAccelerated ? 390 : 210;
  for (let s = 0; s < warmupSteps; s++) {
    sim.step(1 / 60);
  }

  // 2. Shared high-res 0.35 m beach sand & shallow-water meshes
  const { sandGeo, waterGeo } = buildSharedGridGeometry((u, v) => {
    // Match exact vertex elevation with solver inside surf zone, and exact okinawaHeight at outer skirt!
    const h = sandSampler(u, v);
    return h;
  });

  const sandMat = createBeachSandMaterial(sharedUniforms, beachUniforms);
  const sandMesh = new THREE.Mesh(sandGeo, sandMat);
  sandMesh.frustumCulled = false;
  sandMesh.renderOrder = 1;
  opaqueGroup.add(sandMesh);

  const waterMat = createBeachWaterMaterial(sharedUniforms, beachUniforms);
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.frustumCulled = false;
  waterMesh.renderOrder = 2;
  waterGroup.add(waterMesh);

  // 3. Worn superelliptic coastal slate boulders (baked into sim.bed with dynamic per-rock wave wetness!)
  const rockMeshes = [];
  const rockDisposables = [];
  for (let i = 0; i < BEACH_ROCKS.length; i++) {
    const r = BEACH_ROCKS[i];
    const rGeo = buildSuperellipticRockGeometry(r);
    const wetU = { value: 0.24 };
    const rMat = createBeachRockMaterial(sharedUniforms, beachUniforms, wetU);
    const rMesh = new THREE.Mesh(rGeo, rMat);
    rMesh.frustumCulled = false;
    rMesh.userData.rock = r;
    rMesh.userData.wetReach = 0.24;
    rMesh.userData.previousReach = 0.24;
    rMesh.userData.wetUniform = wetU;
    opaqueGroup.add(rMesh);
    rockMeshes.push(rMesh);
    rockDisposables.push(rGeo, rMat);
  }

  // 4. Scattered small rounded shore pebbles around the boulder margins
  let pSeed = 712;
  const pRand = () => {
    pSeed = (Math.imul(pSeed, 1664525) + 1013904223) >>> 0;
    return pSeed / 4294967296;
  };
  const pebbleCount = isMobile ? 100 : 180;
  const pebbleGeo = new THREE.IcosahedronGeometry(1, 1);
  const pebbleMat = createBeachRockMaterial(sharedUniforms, beachUniforms, { value: 0.22 });
  const pebblesMesh = new THREE.InstancedMesh(pebbleGeo, pebbleMat, pebbleCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < pebbleCount; i++) {
    const r = BEACH_ROCKS[Math.floor(pRand() * BEACH_ROCKS.length)];
    const a = pRand() * Math.PI * 2;
    const d = 1.15 + pRand() * 2.2;
    const u = r.u + Math.cos(a) * r.ru * d;
    const v = r.v + Math.sin(a) * r.rv * d;
    const scale = 0.03 + Math.pow(pRand(), 3.0) * 0.19;
    const y = beachTerrainHeightLocal(u, v) + scale * 0.22;
    dummy.position.set(u, y, v);
    dummy.scale.set(scale, scale * (0.25 + pRand() * 0.42), scale * (0.62 + pRand()));
    dummy.rotation.set(pRand(), pRand() * 6.28, pRand());
    dummy.updateMatrix();
    pebblesMesh.setMatrixAt(i, dummy.matrix);
  }
  pebblesMesh.instanceMatrix.needsUpdate = true;
  pebblesMesh.frustumCulled = false;
  opaqueGroup.add(pebblesMesh);

  // 5. Ballistic rock-impact ContactSpray droplets
  const spray = new BeachContactSpray(waterGroup, sharedUniforms);

  // 6. Double-buffered 30 Hz packet publisher with smooth temporal interpolation
  const packet = {
    surface: new Float32Array(sim.n * 4),
    material: new Float32Array(sim.n * 4),
    flow: new Float32Array(sim.n * 4),
  };
  let previousTime = sim.time;
  let currentTime = sim.time;
  let renderTime = sim.time;
  let accumulator = 0;
  let nextPublish = sim.time;
  let qualityMult = 1.0;

  function installPacket(initial = false) {
    if (!initial) {
      fields.previous.image.data.set(fields.surface.image.data);
      fields.previous.needsUpdate = true;
      fields.previousMaterial.image.data.set(fields.material.image.data);
      fields.previousMaterial.needsUpdate = true;
      fields.previousFlow.image.data.set(fields.flow.image.data);
      fields.previousFlow.needsUpdate = true;
      previousTime = currentTime;
    }
    sim.pack(packet);
    currentTime = sim.time;
    uploadFloatToTex(packet.surface, fields.surface, useFloatTex);
    uploadFloatToTex(packet.material, fields.material, useFloatTex);
    uploadFloatToTex(packet.flow, fields.flow, useFloatTex);

    if (initial) {
      fields.previous.image.data.set(fields.surface.image.data);
      fields.previous.needsUpdate = true;
      fields.previousMaterial.image.data.set(fields.material.image.data);
      fields.previousMaterial.needsUpdate = true;
      fields.previousFlow.image.data.set(fields.flow.image.data);
      fields.previousFlow.needsUpdate = true;
      previousTime = currentTime;
      renderTime = currentTime;
    } else {
      spray.arrival({ ...packet, time: currentTime, state: sim.state });
    }

    for (let i = 0; i < rockMeshes.length; i++) {
      const m = rockMeshes[i];
      const r = m.userData.rock;
      const level = sampleField(packet.surface, r.u + r.ru * 1.16, r.v, 0);
      const prevReach = m.userData.wetReach ?? 0.24;
      m.userData.previousReach = prevReach;
      m.userData.wetReach = Math.max(prevReach - 0.008, level + 0.08);
    }
  }

  installPacket(true);

  function setQuality(tier = 'auto') {
    qualityMult = tier === 'tv' ? 0.35 : tier === 'low' ? 0.55 : tier === 'mid' ? 0.80 : 1.0;
    pebblesMesh.count = Math.max(40, Math.floor(pebbleCount * qualityMult));
  }

  function update(dt, camera) {
    // Save 100% of CPU when player is far inland (Alpine Lake / Mountain Tunnel) or deep offshore
    const dx = camera.position.x - BEACH_FRAME.ox;
    const dz = camera.position.z - BEACH_FRAME.oz;
    const dist = Math.hypot(dx, dz);
    if (dist > 265.0) return;

    // Storm reactivity: stronger breaking waves in storm mode
    const storm = sharedUniforms.uStorm?.value ?? 0.0;
    sim.configure({ strength: 1.0 + storm * 0.48, wind: storm * 14.0, tide: 0.0 });

    const stepCap = dist > 140.0 ? 2 : qualityMult < 0.6 ? 2 : 4;
    accumulator += Math.min(Math.max(0, dt), 0.06);
    const count = Math.min(stepCap, Math.floor((accumulator + 1e-7) * 60));
    if (count > 0) {
      for (let i = 0; i < count; i++) sim.step(1 / 60);
      accumulator -= count / 60;
    }

    const publishInterval = dist > 150.0 ? 1 / 15 : 1 / 30;
    if (sim.time >= nextPublish - 1e-5) {
      installPacket(false);
      nextPublish = sim.time + publishInterval;
    }

    renderTime = Math.min(currentTime, renderTime + Math.max(0, dt));
    const alpha =
      currentTime > previousTime
        ? clamp((renderTime - previousTime) / (currentTime - previousTime), 0, 1)
        : 1;
    beachUniforms.uBeachAlpha.value = alpha;
    beachUniforms.uBeachTime.value = previousTime + (currentTime - previousTime) * alpha;
    beachUniforms.uBeachStrength.value = sim.state.strength;

    for (let i = 0; i < rockMeshes.length; i++) {
      const m = rockMeshes[i];
      const from = m.userData.previousReach ?? 0.24;
      const to = m.userData.wetReach ?? from;
      m.userData.wetUniform.value = from + (to - from) * alpha;
    }
    spray.update(beachUniforms.uBeachTime.value, camera);
  }

  function dispose() {
    for (const tex of Object.values(fields)) tex.dispose();
    noiseTex.dispose();
    sandGeo.dispose();
    sandMat.dispose();
    waterGeo.dispose();
    waterMat.dispose();
    rockDisposables.forEach((d) => d.dispose());
    pebbleGeo.dispose();
    pebbleMat.dispose();
    spray.dispose();
    sim.kernels = null;
  }

  return {
    opaqueGroup,
    waterGroup,
    sim,
    wasmAccelerated,
    setQuality,
    update,
    dispose,
    getMetrics: () => ({
      ...sim.metrics(),
      kernel: wasmAccelerated ? 'WebAssembly' : 'JavaScript',
      sprayEmitted: spray.totalEmitted,
      floatLinear: useFloatTex,
    }),
  };
}
