import * as THREE from 'three';
import {
  AQUARIUM_CATALOG,
  AQUARIUM_CATEGORIES,
  resolveAquariumUrl,
} from './catalog.js';
import {
  FISH,
  FishActor,
  createFish,
  loadFish,
} from './kits/fish-kit.js';
import {
  createSquid,
  loadSquids,
} from './kits/squid-kit.js';
import {
  createShrimp,
} from './kits/shrimp-kit.js';
import {
  createObjectKit,
} from './kits/objects-kit.js';

// Save 1 draw call per fish (177 fewer draw calls across the full aquarium catalog)
FishActor.softFins = false;

const FISH_META = new Map(FISH.map((f) => [f.id, f]));

const BENTHIC_FISH = new Set([
  'chinanago',
  'nishikianago',
  'gamingchinanago',
  'utsubo',
  'hirame',
  'makogarei',
  'mahaze',
  'kasago',
  'kijihata',
  'houbou',
  'mandarin',
  'pandacory',
  'pandacory3d',
  'sterbai',
  'otocinclus',
  'bristlenose',
  'clownloach',
  'dojou',
  'dojou3d',
  'shimadojou',
  'namazu',
  'namazu3d',
  'donko',
  'yoshinobori',
  'yoshinobori3d',
  'kamatsuka',
  'unagi',
  'polypterus',
]);

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Create a lightweight procedural underwater PMREM environment map + underwater PBR lights
 * + depth-matched exponential fog for standard Three.js PBR materials (fish, squid, shrimp, objects).
 * Note: Existing custom GLSL3 ShaderMaterials ignore Three.js lights and scene.fog, so this
 * integrates all 195 imported CC0 models seamlessly without affecting existing shaders.
 */
export function setupUnderwaterPBRLighting(scene, renderer, sunDir) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const envGeo = new THREE.SphereGeometry(20, 24, 16);
  const envMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSun: { value: sunDir.clone().normalize() },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 uSun;
      void main() {
        vec3 d = normalize(vDir);
        float up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 deep = vec3(0.02, 0.14, 0.24);
        vec3 mid = vec3(0.08, 0.44, 0.62);
        vec3 zenith = vec3(0.55, 0.94, 1.05);
        vec3 col = mix(deep, mid, smoothstep(0.0, 0.52, up));
        col = mix(col, zenith, smoothstep(0.52, 0.96, up));
        float sunSpec = pow(max(dot(d, uSun), 0.0), 22.0);
        col += vec3(0.9, 1.0, 1.05) * sunSpec * 1.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const envSphere = new THREE.Mesh(envGeo, envMat);
  envScene.add(envSphere);

  const envRT = pmrem.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.72;
  envGeo.dispose();
  envMat.dispose();
  pmrem.dispose();

  const hemiLight = new THREE.HemisphereLight(0x7be8ff, 0x0b354b, 1.25);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xcbf7ff, 2.05);
  sunLight.position.copy(sunDir).multiplyScalar(120);
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0x2884a6, 0.65);
  fillLight.position.set(-sunDir.x * 80, -25, -sunDir.z * 80);
  scene.add(fillLight);

  const fog = new THREE.FogExp2(0x094d6e, 0.0165);
  scene.fog = fog;

  const _airCol = new THREE.Color(0x88bcd8);
  const _shallowCol = new THREE.Color(0x0c6384);
  const _deepCol = new THREE.Color(0x053450);
  const _creekCol = new THREE.Color(0x0b7162);

  function update(camPos) {
    const camY = typeof camPos === 'number' ? camPos : camPos.y;
    const camZ = typeof camPos === 'number' ? 0 : camPos.z;
    const camX = typeof camPos === 'number' ? 0 : camPos.x;
    const crk =
      THREE.MathUtils.clamp((-106.0 - camZ) / 26.0, 0.0, 1.0) *
      (1.0 - THREE.MathUtils.clamp((Math.abs(camX) - 24.0) / 48.0, 0.0, 1.0));

    if (camY >= 0.0) {
      fog.color.copy(_airCol);
      fog.density = 0.0022;
      hemiLight.intensity = 1.55;
      sunLight.intensity = 2.4;
    } else {
      const depth = Math.min(48.0, -camY);
      const t = THREE.MathUtils.clamp(depth / 38.0, 0.0, 1.0);
      fog.color.copy(_shallowCol).lerp(_deepCol, t).lerp(_creekCol, crk);
      fog.density = THREE.MathUtils.lerp(0.0135 + t * 0.0075, 0.0112, crk);
      hemiLight.intensity = THREE.MathUtils.lerp(1.35 - t * 0.32, 1.55, crk);
      sunLight.intensity = THREE.MathUtils.lerp(2.25 - t * 0.55, 2.45, crk);
    }
  }

  return {
    update,
    dispose() {
      envRT.dispose();
    },
  };
}

/**
 * Find a guaranteed open-water center near (cx, cz) with terrain clearance.
 */
function findOpenWaterAnchor(terrain, cx, cz, yMin, yMax, rand, benthic = false) {
  for (let attempt = 0; attempt < 24; attempt++) {
    const r = attempt === 0 ? 0 : 2.5 + rand() * 14.0;
    const ang = rand() * Math.PI * 2;
    const x = THREE.MathUtils.clamp(cx + Math.cos(ang) * r, -96, 96);
    const z = THREE.MathUtils.clamp(cz + Math.sin(ang) * r, -96, 96);
    const floorY = terrain.gy(x, z);
    if (floorY > -6.5) continue;
    let y;
    if (benthic) {
      y = Math.min(-4.5, floorY + 0.85 + rand() * 1.45);
    } else {
      const lo = Math.max(yMin, floorY + 2.6);
      const hi = Math.min(yMax, -4.5);
      if (hi <= lo + 0.6) continue;
      y = lo + rand() * (hi - lo);
    }
    if (terrain.dw(x, y, z) < -1.8) {
      return { x, y, z, floorY };
    }
  }
  const fx = THREE.MathUtils.clamp(cx, -85, 85);
  const fz = THREE.MathUtils.clamp(cz, -85, 85);
  const floorY = terrain.gy(fx, fz);
  const y = benthic ? Math.min(-4.5, floorY + 1.1) : Math.min(-6.5, Math.max(yMin, floorY + 4.5));
  return { x: fx, y, z: fz, floorY };
}

/**
 * Find a flat-ish seafloor anchor for grounded objects & shrimp (never floating!).
 */
function findFlatFloorAnchor(terrain, cx, cz, searchRadius, rand) {
  let best = null;
  let bestSlope = Infinity;
  for (let i = 0; i < 20; i++) {
    const r = i === 0 ? 0 : rand() * searchRadius;
    const ang = rand() * Math.PI * 2;
    const x = THREE.MathUtils.clamp(cx + Math.cos(ang) * r, -92, 92);
    const z = THREE.MathUtils.clamp(cz + Math.sin(ang) * r, -92, 92);
    const y0 = terrain.gy(x, z);
    if (y0 > -8.0 || y0 < -45.2) continue;
    const y1 = terrain.gy(x + 1.2, z);
    const y2 = terrain.gy(x - 1.2, z);
    const y3 = terrain.gy(x, z + 1.2);
    const y4 = terrain.gy(x, z - 1.2);
    const slope =
      Math.max(Math.abs(y1 - y0), Math.abs(y2 - y0), Math.abs(y3 - y0), Math.abs(y4 - y0));
    if (terrain.dw(x, y0 + 1.8, z) < -0.6 && slope < bestSlope) {
      bestSlope = slope;
      best = { x, y: y0, z, slope };
      if (slope < 0.22) break;
    }
  }
  if (best) return best;
  const y0 = terrain.gy(cx, cz);
  return { x: cx, y: y0, z: cz, slope: 0.4 };
}

function buildPlacementSpecs(terrain, okinawaCreek = null) {
  const rand = mulberry32(20261205);
  const specs = new Map();

  // Hand-curated scenic anchors for the 14 environment objects (ocean + Okinawa Emerald Creek!)
  const objectSpots = {
    r0: { cx: -5.5, cz: 3.5, scale: 3.4, bury: 0.22, rotY: 0.4, radius: 2.8, zone: 'Coral Canyon' },
    r1: { cx: 3.5, cz: -4.5, scale: 3.6, bury: 0.2, rotY: 1.2, radius: 2.2, zone: 'Coral Canyon' },
    r2: { cx: -9.0, cz: -6.5, scale: 3.8, bury: 0.22, rotY: 2.1, radius: 2.0, zone: 'Coral Canyon' },
    r3: { cx: 10.5, cz: 4.5, scale: 3.6, bury: 0.22, rotY: 0.9, radius: 2.0, zone: 'Coral Canyon' },
    k1: { cx: 1.5, cz: 9.5, scale: 3.6, bury: 0.18, rotY: 0.2, radius: 2.2, zone: 'Coral Canyon' },
    k2: { cx: -11.5, cz: 10.0, scale: 3.8, bury: 0.18, rotY: 1.8, radius: 2.2, zone: 'Coral Canyon' },
    k3: okinawaCreek
      ? { cx: -4.8, cz: -195.0, scale: 3.8, bury: 0.18, rotY: 2.5, radius: 2.4, zone: '沖繩翡翠瀑布深潭', inCreek: true }
      : { cx: -46.0, cz: -6.0, scale: 4.0, bury: 0.18, rotY: 2.7, radius: 2.4, zone: 'Sponge Canyon' },
    k4: okinawaCreek
      ? { cx: 5.5, cz: -162.0, scale: 3.6, bury: 0.18, rotY: 0.7, radius: 2.2, zone: '沖繩山溪秘境', inCreek: true }
      : { cx: 48.0, cz: 10.0, scale: 4.0, bury: 0.18, rotY: 0.7, radius: 2.4, zone: 'Shipwreck Cove' },
    sword: { cx: 5.5, cz: 6.5, scale: 3.2, bury: 0.0, rotY: 0.3, radius: 1.6, zone: 'Coral Canyon' },
    sword_upright: okinawaCreek
      ? { cx: -4.2, cz: -191.5, scale: 3.0, bury: 0.0, rotY: 1.5, radius: 1.6, zone: '沖繩翡翠瀑布深潭', inCreek: true }
      : { cx: -2.8, cz: 7.2, scale: 3.2, bury: 0.0, rotY: 1.5, radius: 1.6, zone: 'Coral Canyon' },
    sword_photo: { cx: 8.8, cz: -1.2, scale: 3.4, bury: 0.0, rotY: 2.2, radius: 1.7, zone: 'Coral Canyon' },
    sword_upright_photo: okinawaCreek
      ? { cx: 4.6, cz: -172.0, scale: 3.2, bury: 0.0, rotY: 3.0, radius: 1.7, zone: '沖繩山溪秘境', inCreek: true }
      : { cx: -7.2, cz: -1.5, scale: 3.4, bury: 0.0, rotY: 3.0, radius: 1.7, zone: 'Coral Canyon' },
    coral_sand: { cx: 6.5, cz: 8.2, scale: 1.0, bury: 0.0, rotY: 0.4, radius: 2.2, zone: 'Coral Canyon' },
    river_sand: okinawaCreek
      ? { cx: -2.5, cz: -194.5, scale: 1.0, bury: 0.0, rotY: 1.1, radius: 2.2, zone: '沖繩翡翠瀑布深潭', inCreek: true }
      : { cx: -44.0, cz: 4.0, scale: 1.0, bury: 0.0, rotY: 1.1, radius: 2.2, zone: 'Sponge Canyon' },
  };

  // Curated anchors for the 4 invertebrates (squid & shrimp)
  const otherSpots = {
    aori: { cx: 5.2, cz: 3.2, yOff: 3.2, radius: 1.8, zone: 'Coral Canyon' },
    kouika: { cx: 6.0, cz: 46.0, yOff: 2.1, radius: 1.5, zone: 'Purple Grotto Approach' },
    redbee: { cx: 6.2, cz: 8.4, scale: 6.0, radius: 0.75, zone: 'Coral Canyon Sand' },
    tenaga: okinawaCreek
      ? { cx: 2.6, cz: -194.0, scale: 3.4, radius: 0.85, zone: '沖繩翡翠瀑布深潭', inCreek: true }
      : { cx: -6.4, cz: 5.8, scale: 3.4, radius: 0.85, zone: 'Coral Canyon Shelf' },
  };

  // Sea habitat hubs for 74 saltwater fish
  const seaHubs = [
    { cx: 0, cz: 0, yMin: -25, yMax: -10, zone: 'Coral Canyon' },
    { cx: 54, cz: 8, yMin: -28, yMax: -12, zone: 'Shipwreck Cove' },
    { cx: 68, cz: -24, yMin: -26, yMax: -11, zone: 'Fighter Wreck' },
    { cx: 58, cz: 58, yMin: -32, yMax: -13, zone: 'Blue Hole' },
    { cx: -20, cz: 18, yMin: -27, yMax: -12, zone: 'Giant Sea Fan Wall' },
    { cx: 6, cz: 66, yMin: -34, yMax: -18, zone: 'Purple Grotto' },
  ];

  // Plush welcome anchors right inside Coral Canyon
  const plushSpots = [
    { cx: 4.2, y: -16.8, cz: 5.2, zone: 'Coral Canyon' },
    { cx: 7.4, y: -18.2, cz: 2.6, zone: 'Coral Canyon' },
    { cx: 1.4, y: -16.0, cz: 7.6, zone: 'Coral Canyon' },
  ];

  let seaIdx = 0;
  let plushIdx = 0;

  for (const item of AQUARIUM_CATALOG) {
    if (item.kit === 'objects') {
      const cfg = objectSpots[item.id] || {
        cx: (rand() - 0.5) * 40,
        cz: (rand() - 0.5) * 40,
        scale: 3.2,
        bury: 0.18,
        rotY: rand() * Math.PI * 2,
        radius: 2.0,
        zone: 'Coral Canyon',
      };
      const anchor = cfg.inCreek && okinawaCreek
        ? { x: cfg.cx, y: okinawaCreek.getHeight(cfg.cx, cfg.cz), z: cfg.cz }
        : findFlatFloorAnchor(terrain, cfg.cx, cfg.cz, 4.5, rand);
      specs.set(item.id, {
        ...item,
        kind: 'object',
        inCreek: !!cfg.inCreek,
        x: anchor.x,
        y: anchor.y,
        z: anchor.z,
        scale: cfg.scale,
        bury: cfg.bury,
        rotY: cfg.rotY,
        inspectDist: Math.max(2.6, cfg.radius * 1.9),
        zone: cfg.zone,
      });
    } else if (item.kit === 'other') {
      const cfg = otherSpots[item.id];
      if (item.group === 'squid') {
        const floorY = terrain.gy(cfg.cx, cfg.cz);
        const y = Math.min(-7.0, floorY + cfg.yOff);
        specs.set(item.id, {
          ...item,
          kind: 'squid',
          x: cfg.cx,
          y,
          z: cfg.cz,
          floorY,
          inspectDist: 2.1,
          zone: cfg.zone,
        });
      } else {
        const anchor = cfg.inCreek && okinawaCreek
          ? { x: cfg.cx, y: okinawaCreek.getHeight(cfg.cx, cfg.cz), z: cfg.cz }
          : findFlatFloorAnchor(terrain, cfg.cx, cfg.cz, 3.2, rand);
        specs.set(item.id, {
          ...item,
          kind: 'shrimp',
          inCreek: !!cfg.inCreek,
          x: anchor.x,
          y: anchor.y,
          z: anchor.z,
          scale: cfg.scale,
          inspectDist: 1.25,
          zone: cfg.zone,
        });
      }
    } else {
      // Fish (177 species across reef, sea, fresh, tropical, plush)
      const meta = FISH_META.get(item.id);
      const typicalCm = meta ? meta.typicalCm : 24;
      const targetLenM = THREE.MathUtils.clamp(Math.pow(typicalCm / 100, 0.58) * 0.95, 0.24, 2.35);
      const benthic = BENTHIC_FISH.has(item.id);

      let anchor;
      let zone = 'Coral Canyon';
      let orbitRx = 3.2 + rand() * 4.8;
      let orbitRz = 2.8 + rand() * 4.5;
      let speed = 0.55 + rand() * 0.75;

      if (item.cat === 'plush') {
        const ps = plushSpots[plushIdx % plushSpots.length];
        plushIdx++;
        anchor = { x: ps.cx, y: ps.y, z: ps.cz, floorY: terrain.gy(ps.cx, ps.cz) };
        zone = ps.zone;
        orbitRx = 2.4;
        orbitRz = 2.0;
        speed = 0.48;
      } else if (item.cat === 'reef') {
        anchor = findOpenWaterAnchor(terrain, (rand() - 0.5) * 26, (rand() - 0.5) * 26, -26, -12, rand, benthic);
        zone = 'Coral Canyon';
        orbitRx = benthic ? 1.8 + rand() * 1.8 : 3.2 + rand() * 4.4;
        orbitRz = benthic ? 1.8 + rand() * 1.8 : 2.8 + rand() * 4.2;
      } else if (item.cat === 'sea') {
        const hub = seaHubs[seaIdx % seaHubs.length];
        seaIdx++;
        anchor = findOpenWaterAnchor(terrain, hub.cx, hub.cz, hub.yMin, hub.yMax, rand, benthic);
        zone = hub.zone;
        orbitRx = benthic ? 2.2 + rand() * 2.0 : 4.5 + rand() * 6.5;
        orbitRz = benthic ? 2.2 + rand() * 2.0 : 4.2 + rand() * 6.0;
        speed = 0.7 + rand() * 0.95;
      } else if (item.cat === 'fresh') {
        if (okinawaCreek) {
          // Place all 42 Japanese freshwater stream fish right inside the Okinawa Emerald Creek & Plunge Pool!
          const inPool = rand() < 0.56;
          const z = inPool ? -190.0 - rand() * 16.0 : -126.0 - rand() * 62.0;
          const cx = inPool ? 0.0 : okinawaCreek.creekCenterX(z);
          const x = cx + (rand() - 0.5) * (inPool ? 13.0 : 8.5);
          const floorY = okinawaCreek.getHeight(x, z);
          const y = benthic
            ? Math.min(-0.85, floorY + 0.45 + rand() * 0.45)
            : THREE.MathUtils.clamp(floorY + 1.0 + rand() * 2.8, floorY + 0.6, -0.65);
          anchor = { x, y, z, floorY };
          zone = inPool ? '沖繩翡翠瀑布深潭' : '沖繩山溪秘境';
          orbitRx = benthic ? 1.2 + rand() * 1.1 : 1.8 + rand() * 2.2;
          orbitRz = benthic ? 1.4 + rand() * 1.2 : 2.2 + rand() * 2.8;
          speed = 0.55 + rand() * 0.65;
        } else {
          anchor = findOpenWaterAnchor(terrain, -46 + (rand() - 0.5) * 26, (rand() - 0.5) * 34, -27, -11, rand, benthic);
          zone = 'Emerald Sponge Oasis';
          orbitRx = benthic ? 1.8 + rand() * 1.6 : 3.0 + rand() * 4.2;
          orbitRz = benthic ? 1.8 + rand() * 1.6 : 2.8 + rand() * 4.0;
        }
      } else {
        // tropical freshwater garden
        anchor = findOpenWaterAnchor(terrain, 32 + (rand() - 0.5) * 24, -8 + (rand() - 0.5) * 30, -24, -10, rand, benthic);
        zone = 'Sunlit Lagoon Garden';
        orbitRx = benthic ? 1.6 + rand() * 1.5 : 2.8 + rand() * 3.8;
        orbitRz = benthic ? 1.6 + rand() * 1.5 : 2.5 + rand() * 3.6;
      }

      specs.set(item.id, {
        ...item,
        kind: 'fish',
        x: anchor.x,
        y: anchor.y,
        z: anchor.z,
        floorY: anchor.floorY,
        targetLenM,
        typicalCm,
        benthic,
        orbitRx,
        orbitRz,
        orbitPhase: rand() * Math.PI * 2,
        orbitDir: rand() > 0.5 ? 1 : -1,
        bobAmp: benthic ? 0.14 + rand() * 0.16 : 0.4 + rand() * 0.65,
        bobFreq: 0.45 + rand() * 0.55,
        speed,
        inspectDist: THREE.MathUtils.clamp(targetLenM * 2.2 + 0.55, 1.05, 4.4),
        zone,
      });
    }
  }

  return specs;
}

export class AquariumWorldManager {
  constructor({ scene, renderer, terrain, okinawaCreek = null, sunDir, isMobile = false, onStatusChange = null }) {
    this.scene = scene;
    this.renderer = renderer;
    this.terrain = terrain;
    this.okinawaCreek = okinawaCreek;
    this.isMobile = isMobile;
    this.onStatusChange = onStatusChange;

    this.group = new THREE.Group();
    this.group.name = 'aquarium-cc0-195-models';
    scene.add(this.group);

    this.lighting = setupUnderwaterPBRLighting(scene, renderer, sunDir);

    this.catalog = AQUARIUM_CATALOG;
    this.categories = AQUARIUM_CATEGORIES;
    this.specs = buildPlacementSpecs(terrain, okinawaCreek);

    // Runtime state per model id
    this.states = new Map(); // id -> 'queued' | 'loading' | 'loaded' | 'error'
    this.instances = new Map(); // id -> runtime record
    this.inflight = new Map(); // id -> Promise
    this.fishList = [];
    this.squidList = [];
    this.shrimpList = [];
    this.objectList = [];

    this.loadedCount = 0;
    this.errorCount = 0;
    this.totalCount = AQUARIUM_CATALOG.length;

    for (const item of AQUARIUM_CATALOG) {
      this.states.set(item.id, 'queued');
    }

    // Dedicated URL resolvers pointing to CC0 public domain CDN (CORS *)
    this.fishUrlResolver = (name) => resolveAquariumUrl(name, true);
    this.squidUrlResolver = (name) => resolveAquariumUrl(name, false);
    this.shrimpUrlResolver = (name) => resolveAquariumUrl(name, false);
    this.objectUrlResolver = (name) => resolveAquariumUrl(name, false);

    this.objKit = createObjectKit(this.objectUrlResolver, renderer);
    this._squidsPreloadPromise = null;

    // Prioritized streaming queue: Hero Objects + Squid/Shrimp + Reef + Plush -> Sea -> Fresh -> Tropical
    const priorityOrder = {
      objects: 0,
      other: 1,
      plush: 2,
      reef: 3,
      sea: 4,
      fresh: 5,
      tropical: 6,
    };
    this.queue = [...AQUARIUM_CATALOG]
      .sort((a, b) => (priorityOrder[a.cat] ?? 9) - (priorityOrder[b.cat] ?? 9))
      .map((item) => item.id);

    this._activeDownloads = 0;
    this._maxConcurrent = isMobile ? 3 : 4;
    this._started = false;
    this._frameTick = 0;
    this._elapsed = 0;
    this._tmpPos = new THREE.Vector3();
    this._tmpNext = new THREE.Vector3();
    this._tmpDir = new THREE.Vector3();
    this._tmpGrad = new THREE.Vector3();
    this._tmpCenter = new THREE.Vector3();
    this._focusedId = null;
  }

  startStreaming() {
    if (this._started) return;
    this._started = true;
    this._pumpQueue();
  }

  _notify(id) {
    if (this.onStatusChange) {
      this.onStatusChange({
        id,
        state: id ? this.states.get(id) : null,
        loaded: this.loadedCount,
        errors: this.errorCount,
        total: this.totalCount,
      });
    }
  }

  _pumpQueue() {
    while (this._activeDownloads < this._maxConcurrent && this.queue.length > 0) {
      const nextId = this.queue.shift();
      const st = this.states.get(nextId);
      if (st !== 'queued') continue;
      this._activeDownloads++;
      this._loadModel(nextId).finally(() => {
        this._activeDownloads--;
        this._pumpQueue();
      });
    }
  }

  ensureLoaded(id) {
    const st = this.states.get(id);
    if (st === 'loaded') return Promise.resolve(this.instances.get(id));
    if (this.inflight.has(id)) return this.inflight.get(id);

    // Pull out of pending queue and load immediately on demand
    const qIdx = this.queue.indexOf(id);
    if (qIdx !== -1) this.queue.splice(qIdx, 1);
    return this._loadModel(id);
  }

  async _ensureSquidsLoaded() {
    if (!this._squidsPreloadPromise) {
      this._squidsPreloadPromise = loadSquids(this.squidUrlResolver, ['aori', 'kouika']);
    }
    return this._squidsPreloadPromise;
  }

  _loadModel(id) {
    if (this.inflight.has(id)) return this.inflight.get(id);
    const spec = this.specs.get(id);
    if (!spec) return Promise.resolve(null);

    this.states.set(id, 'loading');
    this._notify(id);

    const promise = (async () => {
      try {
        let rec = null;
        if (spec.kind === 'fish') {
          rec = await this._spawnFish(spec);
        } else if (spec.kind === 'squid') {
          rec = await this._spawnSquid(spec);
        } else if (spec.kind === 'shrimp') {
          rec = await this._spawnShrimp(spec);
        } else if (spec.kind === 'object') {
          rec = await this._spawnObject(spec);
        }
        if (!rec) throw new Error(`Failed to instantiate ${id}`);
        this.instances.set(id, rec);
        this.states.set(id, 'loaded');
        this.loadedCount++;
        this._notify(id);
        return rec;
      } catch (err) {
        console.warn(`[Aquarium] Failed to load model "${id}":`, err);
        this.states.set(id, 'error');
        this.errorCount++;
        this._notify(id);
        return null;
      } finally {
        this.inflight.delete(id);
      }
    })();

    this.inflight.set(id, promise);
    return promise;
  }

  async _spawnFish(spec) {
    // Load single lightweight _lo.glb via patched loadFish({ lo: false }) + _lo URL resolver
    await loadFish(this.fishUrlResolver, [spec.id], { lo: false });
    const actor = createFish(spec.id, spec.targetLenM * 100);
    actor.pectAuto = true;
    actor.setMotion('swim');
    actor.drive = { speed: spec.speed * 0.55, turnRate: 0 };

    const obj = actor.object;
    obj.name = `aq-fish-${spec.id}`;
    obj.position.set(spec.x, spec.y, spec.z);

    // Ensure standard materials stay slightly luminous underwater & double-checked for frustum
    obj.traverse((child) => {
      if (child.isMesh) {
        child.frustumCulled = true;
      }
    });

    this.group.add(obj);

    const rec = {
      id: spec.id,
      kind: 'fish',
      spec,
      actor,
      object: obj,
      pos: new THREE.Vector3(spec.x, spec.y, spec.z),
      prevPos: new THREE.Vector3(spec.x, spec.y, spec.z),
      heading: spec.orbitPhase,
      pitch: 0,
      phase: spec.orbitPhase,
      evadeOffset: new THREE.Vector3(),
      index: this.fishList.length,
    };
    this.fishList.push(rec);
    return rec;
  }

  async _spawnSquid(spec) {
    await this._ensureSquidsLoaded();
    const actor = createSquid(spec.id, {
      detail: 'low',
      home: new THREE.Vector3(spec.x, spec.y, spec.z),
      floorY: spec.floorY,
    });
    actor.setMotion('hover');
    // Hide the fishing lure in natural reef diving mode
    if (actor.egi?.obj) actor.egi.obj.visible = false;
    if (actor.line) actor.line.visible = false;

    this.group.add(actor.object);
    const rec = {
      id: spec.id,
      kind: 'squid',
      spec,
      actor,
      object: actor.object,
      motionTimer: 4.5,
      motionIdx: 0,
    };
    this.squidList.push(rec);
    return rec;
  }

  async _spawnShrimp(spec) {
    const holder = new THREE.Group();
    holder.name = `aq-shrimp-holder-${spec.id}`;
    holder.position.set(spec.x, spec.y + 0.02, spec.z);
    holder.scale.setScalar(spec.scale);

    const terrain = this.terrain;
    const okinawaCreek = this.okinawaCreek;
    const ox = spec.x;
    const oy = spec.y + 0.02;
    const oz = spec.z;
    const sc = spec.scale;
    const sampleFloor = (wx, wz) =>
      spec.inCreek && okinawaCreek ? okinawaCreek.getHeight(wx, wz) : terrain.gy(wx, wz);

    const actor = await createShrimp(spec.id, {
      folder: this.shrimpUrlResolver,
      home: new THREE.Vector2(0, 0),
      range: spec.id === 'tenaga' ? 0.14 : 0.08,
      floorY: 0,
      groundAt: (lx, lz) => (sampleFloor(ox + lx * sc, oz + lz * sc) - oy) / sc,
    });
    actor.setMotion('auto');
    if (this.isMobile) actor.setDetail('low');

    holder.add(actor.object);
    this.group.add(holder);

    const rec = {
      id: spec.id,
      kind: 'shrimp',
      spec,
      actor,
      object: holder,
    };
    this.shrimpList.push(rec);
    return rec;
  }

  async _spawnObject(spec) {
    const isSand = spec.id === 'coral_sand' || spec.id === 'river_sand';
    const isPlant = spec.group === 'plant';
    const opts = isSand
      ? { width: 2.6, depth: 2.6, thickness: 0.42 }
      : isPlant
        ? { scale: spec.scale, gain: 1.05 }
        : { caustics: true, gain: 1.0, bury: spec.bury };

    const obj = await this.objKit.load(spec.id, opts);
    obj.name = `aq-obj-${spec.id}`;

    if (!isSand && !isPlant) {
      obj.scale.setScalar(spec.scale);
    }

    // Ground cleanly onto seabed (slight embed so slope edges never float!)
    const embedY = isSand ? -0.06 : isPlant ? -0.05 : -0.14;
    obj.position.set(spec.x, spec.y + embedY, spec.z);
    obj.rotation.y = spec.rotY;

    this.group.add(obj);

    // Measure actual world bounding center for crisp camera framing
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const rec = {
      id: spec.id,
      kind: 'object',
      spec,
      object: obj,
      worldCenter: center,
      worldRadius: Math.max(0.8, size.length() * 0.5),
    };
    this.objectList.push(rec);
    return rec;
  }

  /**
   * Compute an unobstructed close-up camera pose looking directly at any of the 195 models.
   */
  getInspectPose(id) {
    const spec = this.specs.get(id);
    if (!spec) return null;
    const rec = this.instances.get(id);
    this._focusedId = id;

    const target = new THREE.Vector3(spec.x, spec.y, spec.z);
    let dist = spec.inspectDist || 2.2;
    let heading = 0.6;

    if (rec) {
      if (rec.kind === 'fish') {
        target.copy(rec.pos);
        heading = rec.heading + Math.PI * 0.35;
      } else if (rec.kind === 'squid') {
        rec.actor.getCenter(target);
        heading = 0.7;
      } else if (rec.kind === 'shrimp') {
        rec.actor.getCenter(target);
        heading = 0.55;
      } else if (rec.kind === 'object') {
        target.copy(rec.worldCenter);
        dist = Math.max(2.2, rec.worldRadius * 1.95);
        heading = spec.rotY + 0.55;
      }
    }

    // Try candidate offset angles around target so the camera sits in clear open water
    const camPos = new THREE.Vector3();
    let found = false;
    const inCreek = target.z < -112.0 && this.okinawaCreek;
    for (let k = 0; k < 8; k++) {
      const ang = heading + (k * Math.PI) / 4;
      const yLift = rec?.kind === 'object' || rec?.kind === 'shrimp' ? dist * 0.38 : dist * 0.16;
      camPos.set(
        target.x + Math.sin(ang) * dist,
        Math.min(-0.65, target.y + yLift),
        target.z + Math.cos(ang) * dist
      );
      if (inCreek) {
        if (camPos.y > this.okinawaCreek.getHeight(camPos.x, camPos.z) + 0.7 && camPos.z > -209.0) {
          found = true;
          break;
        }
      } else if (this.terrain.dw(camPos.x, camPos.y, camPos.z) < -0.9) {
        found = true;
        break;
      }
    }
    if (!found) {
      camPos.set(target.x + dist * 0.8, Math.min(-0.65, target.y + dist * 0.45), target.z + dist * 0.8);
      if (inCreek) this.okinawaCreek.resolveCollision(camPos, 0.85);
      else this.terrain.resolveCollision(camPos, 1.0);
    }

    const dx = target.x - camPos.x;
    const dy = target.y - camPos.y;
    const dz = target.z - camPos.z;
    const yaw = Math.atan2(-dx, -dz);
    const pitch = Math.atan2(dy, Math.hypot(dx, dz));

    return {
      pos: [camPos.x, camPos.y, camPos.z],
      yaw,
      pitch,
      target: [target.x, target.y, target.z],
      zone: spec.zone,
    };
  }

  update(dt, cameraPos) {
    const safeDt = Math.min(dt, 0.05);
    this._elapsed += safeDt;
    this._frameTick++;

    // Keep PBR lights and underwater fog locked to diver depth & Okinawa emerald creek transition
    this.lighting.update(cameraPos);

    // Update animated objects (swaying Amazon swords + rock/stone caustics clock)
    this.objKit.update(safeDt);

    // Update 177 fish with distance-tiered LOD so FPS stays buttery smooth
    const nearDistSq = 36 * 36;
    const farDistSq = 82 * 82;
    const tickMod3 = this._frameTick % 3;

    for (let i = 0; i < this.fishList.length; i++) {
      const f = this.fishList[i];
      const sp = f.spec;
      const isFocused = this._focusedId === f.id;

      // Advance smooth figure-8 / elliptical reef swim curve
      const omega = (sp.speed / Math.max(2.2, (sp.orbitRx + sp.orbitRz) * 0.5)) * sp.orbitDir;
      f.phase += omega * safeDt;

      const c = Math.cos(f.phase);
      const s = Math.sin(f.phase);
      const tx = sp.x + c * sp.orbitRx + Math.sin(f.phase * 2.0) * (sp.orbitRx * 0.18);
      const tz = sp.z + s * sp.orbitRz;
      let ty = sp.y + Math.sin(this._elapsed * sp.bobFreq + sp.orbitPhase) * sp.bobAmp;

      // Subtle diver-evasion nudge (disabled while actively focused/inspected up close!)
      const dxCam = f.pos.x - cameraPos.x;
      const dyCam = f.pos.y - cameraPos.y;
      const dzCam = f.pos.z - cameraPos.z;
      const distSq = dxCam * dxCam + dyCam * dyCam + dzCam * dzCam;

      if (!isFocused && distSq < 20.25 && distSq > 0.04) {
        const d = Math.sqrt(distSq);
        const push = ((4.5 - d) / 4.5) * 2.2 * safeDt;
        f.evadeOffset.x += (dxCam / d) * push;
        f.evadeOffset.y += (dyCam / d) * push * 0.45;
        f.evadeOffset.z += (dzCam / d) * push;
      }
      f.evadeOffset.multiplyScalar(Math.exp(-1.2 * safeDt));

      f.prevPos.copy(f.pos);
      f.pos.set(tx + f.evadeOffset.x, ty + f.evadeOffset.y, tz + f.evadeOffset.z);

      // Keep fish out of cliffs/creek banks & below water surface
      if (f.pos.z < -112.0 && this.okinawaCreek) {
        const floorC = this.okinawaCreek.getHeight(f.pos.x, f.pos.z);
        if (f.pos.y < floorC + 0.55) f.pos.y = floorC + 0.55;
        if (f.pos.z < -208.5) f.pos.z = -208.5;
        if (f.pos.y > -0.45) f.pos.y = -0.45;
      } else {
        const dWall = this.terrain.dw(f.pos.x, f.pos.y, f.pos.z);
        if (dWall > -1.05) {
          this.terrain.grad(f.pos.x, f.pos.y, f.pos.z, this._tmpGrad);
          f.pos.addScaledVector(this._tmpGrad, dWall + 1.15);
        }
        if (f.pos.y > -1.6) f.pos.y = -1.6;
      }

      // Distance culling beyond 82m (except currently focused model)
      const visible = isFocused || distSq < farDistSq;
      f.object.visible = visible;
      if (!visible) continue;

      // Orient fish smoothly along velocity vector (+Z forward in fish-kit)
      this._tmpDir.subVectors(f.pos, f.prevPos);
      const moveLen = this._tmpDir.length();
      if (moveLen > 1e-4) {
        const desiredYaw = Math.atan2(this._tmpDir.x, this._tmpDir.z);
        let diff = desiredYaw - f.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        f.heading += diff * Math.min(1, safeDt * 6.5);

        const horiz = Math.hypot(this._tmpDir.x, this._tmpDir.z);
        const desiredPitch = THREE.MathUtils.clamp(-Math.atan2(this._tmpDir.y, Math.max(0.01, horiz)), -0.35, 0.35);
        f.pitch += (desiredPitch - f.pitch) * Math.min(1, safeDt * 5.0);

        const instSpeed = moveLen / Math.max(safeDt, 0.005);
        if (!f.actor.drive) f.actor.drive = { speed: 0.55, turnRate: 0 };
        f.actor.drive.speed = THREE.MathUtils.clamp(instSpeed * 0.55, 0.25, 1.35);
        f.actor.drive.turnRate = THREE.MathUtils.clamp(diff * 2.5, -1.5, 1.5);
      }

      f.object.position.copy(f.pos);
      f.object.rotation.set(f.pitch, f.heading, 0, 'YXZ');

      // Step skeletal/shader swim animation (full 60fps when close, 20fps staggered when mid-distance)
      if (isFocused || distSq < nearDistSq) {
        f.actor.update(safeDt);
      } else if (f.index % 3 === tickMod3) {
        f.actor.update(safeDt * 3);
      }
    }

    // Update 2 squid (aori, kouika)
    const squidMotions = ['hover', 'forward', 'turn'];
    for (let i = 0; i < this.squidList.length; i++) {
      const sq = this.squidList[i];
      const sp = sq.spec;
      const distSq =
        (sp.x - cameraPos.x) ** 2 + (sp.y - cameraPos.y) ** 2 + (sp.z - cameraPos.z) ** 2;
      const visible = this._focusedId === sq.id || distSq < 75 * 75;
      sq.object.visible = visible;
      if (!visible) continue;

      sq.motionTimer -= safeDt;
      if (sq.motionTimer <= 0) {
        sq.motionIdx = (sq.motionIdx + 1) % squidMotions.length;
        sq.actor.setMotion(squidMotions[sq.motionIdx]);
        if (sq.actor.egi?.obj) sq.actor.egi.obj.visible = false;
        if (sq.actor.line) sq.actor.line.visible = false;
        sq.motionTimer = 7.0 + i * 2.5;
      }
      sq.actor.update(safeDt);
      if (sq.actor.egi?.obj) sq.actor.egi.obj.visible = false;
      if (sq.actor.line) sq.actor.line.visible = false;
    }

    // Update 2 shrimp (redbee, tenaga)
    for (let i = 0; i < this.shrimpList.length; i++) {
      const sh = this.shrimpList[i];
      const sp = sh.spec;
      const distSq =
        (sp.x - cameraPos.x) ** 2 + (sp.y - cameraPos.y) ** 2 + (sp.z - cameraPos.z) ** 2;
      const visible = this._focusedId === sh.id || distSq < 42 * 42;
      sh.object.visible = visible;
      if (!visible) continue;
      sh.actor.update(safeDt);
    }
  }

  getSummary() {
    const byCat = {};
    for (const item of this.catalog) {
      if (!byCat[item.cat]) byCat[item.cat] = { total: 0, loaded: 0, error: 0 };
      byCat[item.cat].total++;
      const st = this.states.get(item.id);
      if (st === 'loaded') byCat[item.cat].loaded++;
      else if (st === 'error') byCat[item.cat].error++;
    }
    return {
      total: this.totalCount,
      loaded: this.loadedCount,
      errors: this.errorCount,
      byCat,
    };
  }
}
