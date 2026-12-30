import {
  Group,
  PerspectiveCamera,
  Raycaster,
  Vector3,
  type WebGLRenderer,
} from 'three'
import { StormAudio } from './atmosphere/audio.ts'
import { Lightning } from './atmosphere/lightning.ts'
import { rain } from './atmosphere/rain.ts'
import { makeSky } from './atmosphere/sky.ts'
import { Spray } from './atmosphere/spray.ts'
import { makeBoat } from './boat/boat.ts'
import { Depth } from './depth/depth.ts'
import { Ocean } from './ocean/grid.ts'
import { loadMaps, placeLights, worldUniforms, type World } from './render/world.ts'
import { Chase } from './simulation/camera.ts'
import { Encounters } from './simulation/encounters.ts'
import { clamp, damp, smooth } from './simulation/math.ts'
import { Vessel, type Helm } from './simulation/vessel.ts'
import { creekCenterX, forestRoadX, getLocalWaterSurfaceY, riverWaterBounds } from '../env/okinawa-creek.js'

export interface HelmInput {
  fwd: boolean
  back: boolean
  left: boolean
  right: boolean
}

export async function createStormPassageUnified(
  renderer: WebGLRenderer,
  sharedUniforms: Record<string, { value: any }>,
  { isMobile = false }: { isMobile?: boolean } = {},
) {
  const hdr =
    renderer.extensions.has('EXT_color_buffer_float') ||
    renderer.extensions.has('EXT_color_buffer_half_float')

  const maps = await loadMaps()
  const world: World = worldUniforms(maps)
  const ocean = new Ocean(renderer, world, hdr, isMobile)
  const depth = new Depth(world, hdr, isMobile)
  const vessel = new Vessel()
  const boat = makeBoat(world)
  const spray = new Spray(world, isMobile)
  const seed = 0x51a94f3d
  const storm = new Lightning(world, true, seed ^ 0x243f6a88)
  const events = new Encounters(ocean.sea.rogue, seed, true)
  const chase = new Chase()
  const skyMesh = makeSky(world)
  const rainMesh = rain(world, isMobile)
  const sound = new StormAudio()

  const effectsGroup = new Group()
  effectsGroup.add(spray.group, storm.mesh, rainMesh)

  // Start gracefully moored in the sunny Coral Canyon bay, facing out toward open ocean
  const BAY_MOOR_X = 18.0
  const BAY_MOOR_Z = 24.0
  vessel.anchorPos.set(BAY_MOOR_X, 0, BAY_MOOR_Z)
  vessel.position.set(BAY_MOOR_X, 0, BAY_MOOR_Z)
  vessel.heading = 2.75 // Bow pointing gently south-southeast toward the boundless open sea
  vessel.anchored = true
  vessel.autoCruise = false
  vessel.speed = 0
  vessel.throttle = 0

  let spTime = 2.3
  const helm: Helm = { thrust: 0, turn: 0 }

  // Warm up 3-band JONSWAP IFFT & 24-probe buoyancy so Frame 0 is immediately live
  for (let i = 0; i < 6; i++) {
    ocean.sea.update(spTime - (6 - i) * 0.05, 0.05, 0)
    vessel.step(0.05, ocean.sea, helm)
  }
  placeLights(world, vessel)
  boat.update(vessel, spTime, renderer)
  ocean.upload(renderer, vessel, spTime)
  renderer.setRenderTarget(null)

  // Unified state exposed to HUD, keyboard shortcuts, and verification API
  const state = {
    piloting: false,
    stormLevel: 0.0,
    stormTarget: 0.0,
    manualStorm: null as number | null, // null = automatic open-sea weather gradient; 0/1 = explicit override
    camMode: 0, // 0 = Storm Passage Chase, 1 = Bridge 1st-Person, 2 = High Aerial Drone
    lightsOn: true,
    rogueAlert: false,
    distFromBay: 0,
    inRiver: false,
    riverDist: 0,
    iris: 1.0,
    wet: 0.0,
    flashShadow: 0.0,
    // Compatibility mirrors for HUD & window.__vessel
    get speed() { return vessel.speed },
    get throttle() { return vessel.throttle },
    set throttle(v: number) { vessel.throttle = v; vessel.autoCruise = v > 0.1 },
    get heading() { return vessel.heading },
    get x() { return vessel.position.x },
    get y() { return vessel.position.y },
    get z() { return vessel.position.z },
    get pitch() { return vessel.pitch },
    get roll() { return vessel.roll },
    get rogue() { return ocean.sea.rogue },
  }

  const _tmpFwd = new Vector3()
  const _tmpRight = new Vector3()
  const _tmpUp = new Vector3()
  const _camTarget = new Vector3()
  const _camPos = new Vector3()
  const _sternWorld = new Vector3()
  const _bridgePos = new Vector3()
  const _bridgeLook = new Vector3()
  let _camFovCurrent = 62.0

  function resize(w: number, h: number) {
    world.uSize.value.set(Math.max(1, w), Math.max(1, h))
    chase.resize(w / Math.max(1, h))
  }

  function setPiloting(active: boolean) {
    state.piloting = active
    vessel.anchored = !active
    if (active) {
      // Gentle forward headway when boarding in storm, calm idle ready for WASD in sunny bay
      vessel.autoCruise = state.stormTarget > 0.5 || state.stormLevel > 0.5
      if (state.stormLevel > 0.5 && Math.abs(vessel.speed) < 3.0) {
        vessel.speed = 9.5
        vessel.throttle = 0.54
      }
      sound.unlock()
    } else {
      vessel.autoCruise = false
      // Anchor right where the boat currently is so diver can dive right off the stern anywhere on Earth!
      vessel.anchorPos.set(vessel.position.x, 0, vessel.position.z)
    }
  }

  function setStormMode(on: boolean | number, instant = false) {
    const val = typeof on === 'number' ? clamp(on, 0, 1) : (on ? 1 : 0)
    state.manualStorm = val
    state.stormTarget = val
    if (val > 0.5) {
      state.lightsOn = true
      if (state.piloting && Math.abs(vessel.speed) < 4.0) {
        vessel.autoCruise = true
      }
    }
    if (instant) {
      state.stormLevel = val
      world.uStormMix.value = val
      sharedUniforms.uStorm.value = val
      // Immediately step IFFT spectra & boat buoyancy to match instant weather switch
      ocean.sea.update(spTime, 0.05, val)
      vessel.step(0.05, ocean.sea, helm)
    }
  }

  function setAutoWeather() {
    state.manualStorm = null
  }

  function toggleLights() {
    state.lightsOn = !state.lightsOn
  }

  function setCameraMode(mode: number) {
    state.camMode = ((mode % 3) + 3) % 3
  }

  function triggerRogueWave() {
    if (state.stormTarget < 0.8) setStormMode(1, false)
    ocean.sea.rogue.triggerAhead(vessel.position.x, vessel.position.z, vessel.heading, spTime)
    state.rogueAlert = true
  }

  function triggerLightning(strength = 1.15) {
    if (state.stormLevel < 0.35) setStormMode(1, false)
    storm.triggerStrikeNow(spTime - 2.3, _camPos, vessel.position, strength)
  }

  function returnToBay() {
    ocean.sea.rogue.amplitude = 0
    state.rogueAlert = false
    vessel.resetAt(BAY_MOOR_X, BAY_MOOR_Z, 2.75)
    spray.resetSurface()
    if (state.manualStorm === null) {
      state.stormTarget = 0
    }
  }

  function enterForestRiver(
    z = -206.0,
    heading: number | null = null,
    { speed = 4.2, camYaw = 0.28, camTilt = 0.015, camRange = 17.8, keepStorm = false, xOverride = null as number | null } = {},
  ) {
    ocean.sea.rogue.amplitude = 0
    state.rogueAlert = false
    const wb = riverWaterBounds(z)
    const rawX = xOverride !== null ? xOverride : 0.5 * (wb.minX + wb.maxX)
    const x = xOverride !== null ? xOverride : Math.max(wb.minX + 4.0, Math.min(wb.maxX - 4.0, rawX))
    const hdg = heading !== null ? heading : -0.14
    vessel.resetAt(x, z, hdg)
    vessel.anchored = false
    vessel.speed = speed
    vessel.throttle = speed > 0.5 ? 0.24 : 0
    vessel.autoCruise = false
    state.piloting = true
    state.camMode = 0
    state.inRiver = true
    state.riverDist = Math.max(0, -106 - z)
    if (!keepStorm) {
      state.manualStorm = null
      state.stormTarget = 0
      state.stormLevel = 0
      world.uStormMix.value = 0
      sharedUniforms.uStorm.value = 0
    }
    sharedUniforms.uForestDrive.value = 1.0
    world.uForestDrive.value = 1.0
    spray.resetSurface()
    chase.snap(camYaw, camTilt, camRange, hdg)
    ocean.sea.update(spTime, 0.05, state.stormLevel)
    vessel.step(0.05, ocean.sea, { thrust: 0, turn: 0 })
    placeLights(world, vessel)
    sound.unlock()
  }

  function panChase(dx: number, dy: number) {
    chase.pan(dx, dy)
  }

  function zoomChase(delta: number) {
    chase.zoom(delta)
  }

  function getWaveHeight(x: number, z: number) {
    return ocean.sea.height(x, z)
  }

  function getLadderDistance(camPos: Vector3) {
    vessel.local(_sternWorld, 0, 1.0, 6.2)
    return camPos.distanceTo(_sternWorld)
  }

  function getSternDivePose() {
    vessel.local(_sternWorld, 0, -1.6, 8.8)
    const surfY = ocean.sea.height(_sternWorld.x, _sternWorld.z)
    return {
      pos: [_sternWorld.x, surfY - 2.4, _sternWorld.z] as [number, number, number],
      yaw: -vessel.heading + Math.PI,
      pitch: -0.22,
    }
  }

  function raycastBoat(raycaster: Raycaster) {
    return raycaster.intersectObject(boat.hitProxy, false).length > 0
  }

  function getPickTargets() {
    return [boat.hitProxy]
  }

  function adjustOrbit(dYaw: number, dPitch: number, dZoom: number) {
    if (Math.abs(dYaw) > 1e-6 || Math.abs(dPitch) > 1e-6) {
      chase.pan(dYaw * 240, dPitch * 240)
    }
    if (Math.abs(dZoom) > 1e-6) {
      chase.zoom(dZoom * 1.45)
    }
  }

  function updateHelmCamera(camera: PerspectiveCamera, dt: number) {
    const safeDt = Math.min(Math.max(dt, 0.001), 0.05)
    if (!state.piloting) return
    if (state.camMode === 0) {
      chase.update(vessel, ocean.sea, safeDt, camera)
    } else if (state.camMode === 1) {
      vessel.local(_bridgePos, 0, 4.48, -3.58)
      vessel.local(_bridgeLook, 0, 2.25, -32.0)
      camera.position.copy(_bridgePos)
      camera.lookAt(_bridgeLook)
    } else {
      const sn = Math.sin(vessel.heading)
      const cs = Math.cos(vessel.heading)
      const ax = vessel.position.x - sn * 34 + cs * 20
      const az = vessel.position.z + cs * 34 + sn * 20
      const surfY = ocean.sea.height(ax, az)
      camera.position.set(ax, Math.max(surfY + 6, vessel.position.y + 24), az)
      _camTarget.set(vessel.position.x, vessel.position.y + 1.8, vessel.position.z)
      camera.lookAt(_camTarget)
    }
  }

  function setAudioMuted(muted: boolean) {
    sound.setMuted(muted)
  }

  function unlockAudio() {
    sound.unlock()
  }

  function update(
    dt: number,
    _elapsed: number,
    input: HelmInput,
    camera: PerspectiveCamera,
    waterHeightfield: any,
    { ccdBlend = 0, afterlightOpen = false }: { ccdBlend?: number; afterlightOpen?: boolean } = {},
  ) {
    const safeDt = Math.min(Math.max(dt, 0.001), 0.05)
    spTime += safeDt
    world.uTime.value = spTime

    // Distance from Coral Canyon / Reef sanctuary origin (0, 0) & Alpine Lake / Forest River status
    const distBay = Math.hypot(vessel.position.x, vessel.position.z)
    state.distFromBay = distBay
    const wb = riverWaterBounds(vessel.position.z)
    state.inRiver = vessel.position.z < -108 && vessel.position.x >= wb.minX - 10 && vessel.position.x <= wb.maxX + 10
    state.riverDist = state.inRiver ? Math.max(0, -106 - vessel.position.z) : 0

    // Organic open-sea storm buildup when sailing beyond sheltered reef bay (>145m) if not manually overridden
    // Keep sheltered Alpine Forest River & Mirror Lake golden-sunset calm by default (player can still toggle Storm with Key T!)
    const autoOpenSeaStorm = state.inRiver ? 0 : smooth(145, 340, distBay)
    state.stormTarget = state.manualStorm !== null ? state.manualStorm : autoOpenSeaStorm
    state.stormLevel = damp(state.stormLevel, state.stormTarget, 0.85, safeDt)

    world.uStormMix.value = state.stormLevel
    world.uForestDrive.value = sharedUniforms.uForestDrive?.value ?? 0.0
    world.uCoastalTrail.value = sharedUniforms.uCoastalTrail?.value ?? 0.0
    world.uLightsOn.value = state.lightsOn ? 1.0 : 0.0

    // 1. Step real 3-band JONSWAP IFFT ocean & offshore encounters & rogue wave
    events.update(spTime - 2.3, vessel.position, state.stormLevel)
    ocean.sea.update(spTime, safeDt, state.stormLevel)
    world.uStorm.value = ocean.sea.surge * state.stormLevel
    state.rogueAlert = ocean.sea.rogue.amplitude > 8 && state.stormLevel > 0.35

    // 2. Step real 24-probe hydrostatic Vessel physics
    helm.thrust = state.piloting ? (input.fwd ? 1 : 0) - (input.back ? 1 : 0) : 0
    helm.turn = state.piloting ? (input.left ? 1 : 0) - (input.right ? 1 : 0) : 0
    vessel.step(safeDt, ocean.sea, helm)

    // Emit gentle interactive ripples into diving's local heightfield when inside the reef bay
    if (waterHeightfield && distBay < 90 && Math.abs(vessel.speed) > 0.5) {
      waterHeightfield.addWorldDrop(vessel.position.x, vessel.position.z, 0.045, clamp(-vessel.speed * 0.015, -0.22, 0.22))
    }

    // 3. Update camera if piloting the boat (Chase / Bridge / Aerial)
    const targetFov = state.piloting
      ? (state.camMode === 0 ? clamp(44 + (1.45 - camera.aspect) * 31, 44, 62) : state.camMode === 1 ? 66 : 52)
      : 62
    _camFovCurrent = damp(_camFovCurrent, targetFov, 5.5, safeDt)
    if (Math.abs(camera.fov - _camFovCurrent) > 0.05) {
      camera.fov = _camFovCurrent
      camera.updateProjectionMatrix()
    }

    if (state.piloting) {
      if (state.camMode === 0) {
        chase.update(vessel, ocean.sea, safeDt, camera)
      } else if (state.camMode === 1) {
        // Panoramic Bridge Brow / Foredeck View right above the 3 sweeping wipers looking over the bow!
        vessel.local(_bridgePos, 0, 4.48, -3.58)
        vessel.local(_bridgeLook, 0, 2.25, -32.0)
        camera.position.copy(_bridgePos)
        camera.lookAt(_bridgeLook)
      } else {
        // High Aerial Helicopter View showcasing endless borderless waves, wake & coastline
        const sn = Math.sin(vessel.heading)
        const cs = Math.cos(vessel.heading)
        const ax = vessel.position.x - sn * 34 + cs * 20
        const az = vessel.position.z + cs * 34 + sn * 20
        const surfY = ocean.sea.height(ax, az)
        camera.position.set(ax, Math.max(surfY + 6, vessel.position.y + 24), az)
        _camTarget.set(vessel.position.x, vessel.position.y + 1.8, vessel.position.z)
        camera.lookAt(_camTarget)
      }
    }
    _camPos.copy(camera.position)

    // 4. Sync world lights, lightning, spray, audio & sharedUniforms
    placeLights(world, vessel)
    const oceanWaveY = ocean.sea.height(camera.position.x, camera.position.z)
    const camWaveY = getLocalWaterSurfaceY(camera.position.x, camera.position.z, oceanWaveY)
    world.uCamWaveY.value = camWaveY
    const underwater = camera.position.y < camWaveY - 0.12

    const thunderDelay = storm.update(
      spTime - 2.3,
      camera.position,
      vessel.position,
      events.enabled,
      state.stormLevel,
    )

    spray.group.visible = !underwater && ccdBlend < 0.85
    rainMesh.visible = !underwater && state.stormLevel > 0.12 && ccdBlend < 0.85
    if (!underwater) {
      spray.update(vessel, ocean.sea, camera.position, spTime, safeDt)
    }

    // Iris contraction & convex lens wetness matching Storm Passage Lens.render()
    const flash = world.uFlash.value
    state.flashShadow = Math.max(flash, state.flashShadow * Math.exp(-safeDt * 2.32))
    state.iris = 1 / (1 + 0.265 * state.flashShadow)
    const rainWet = state.stormLevel * 0.42
    state.wet = Math.max(vessel.impact * state.stormLevel, rainWet, state.wet * Math.exp(-safeDt * 0.65))

    // Crossfade StormAudio smoothly (zero when underwater or inside CyberCreek/Afterlight!)
    const aboveAudioMask = underwater || afterlightOpen ? 0 : (1 - ccdBlend)
    const stormAudioGain = aboveAudioMask * Math.max(state.stormLevel, state.piloting ? 0.22 : 0)
    sound.setExternalGain(stormAudioGain)
    if (stormAudioGain > 0.005) {
      sound.update(
        spTime,
        vessel,
        ocean.sea.surge * state.stormLevel,
        thunderDelay,
        camera,
        storm.mesh.position,
        events,
        storm.pressure,
      )
    }

    // Mirror exact world state back into diving's sharedUniforms so whales, island, postMat & audio stay 100% synced!
    sharedUniforms.uStorm.value = state.stormLevel
    sharedUniforms.uLightning.value = flash
    sharedUniforms.uCamWaveY.value = camWaveY
    sharedUniforms.uBoatPos.value.copy(vessel.position)
    _tmpFwd.set(0, 0, -1).applyQuaternion(vessel.attitude).normalize()
    _tmpRight.set(1, 0, 0).applyQuaternion(vessel.attitude).normalize()
    _tmpUp.set(0, 1, 0).applyQuaternion(vessel.attitude).normalize()
    sharedUniforms.uBoatFwd.value.copy(_tmpFwd)
    sharedUniforms.uBoatRight.value.copy(_tmpRight)
    sharedUniforms.uBoatUp.value.copy(_tmpUp)
    sharedUniforms.uBoatLight.value.set(
      state.lightsOn ? 1.0 : 0.0,
      state.lightsOn ? state.stormLevel : 0.0,
      vessel.throttle,
      Math.abs(vessel.speed),
    )
  }

  function renderPrePasses(camera: PerspectiveCamera) {
    // Sync diving refraction / ripple textures into Storm Passage ocean shader
    world.uRefractTex.value = sharedUniforms.uRefractTex.value
    world.uRefractDepth.value = sharedUniforms.uRefractDepth.value
    world.uRippleTex.value = sharedUniforms.uRippleTex.value
    world.uRippleCenter.value.copy(sharedUniforms.uRippleCenter.value)
    world.uRippleSize.value = sharedUniforms.uRippleSize.value
    world.uWaterTex.value = sharedUniforms.uWaterTex.value
    world.uPhotoSurf.value = sharedUniforms.uPhotoSurf?.value ?? null
    world.uPhotoCaus.value = sharedUniforms.uPhotoCaus?.value ?? null
    world.uPhotoPeb.value = sharedUniforms.uPhotoPeb?.value ?? null
    if (sharedUniforms.uPhotoCausShift?.value) {
      world.uPhotoCausShift.value.copy(sharedUniforms.uPhotoCausShift.value)
    }
    world.uPhotoRes.value = sharedUniforms.uPhotoRes?.value ?? 256.0
    world.uCloudEnvTex.value = sharedUniforms.uCloudEnvTex?.value ?? null
    world.uVolCloudsActive.value = sharedUniforms.uVolCloudsActive?.value ?? 0.0
    world.uSkyUseCloudEnv.value = sharedUniforms.uSkyUseCloudEnv?.value ?? 0.0
    world.uInvProjMatrix.value.copy(sharedUniforms.uInvProjMatrix.value)
    world.uCameraWorldMatrix.value.copy(sharedUniforms.uCameraWorldMatrix.value)

    boat.update(vessel, spTime, renderer)
    ocean.upload(renderer, vessel, spTime)
    if (state.stormLevel > 0.35 && camera.position.y >= world.uCamWaveY.value - 0.1) {
      depth.render(renderer, camera, events, storm.reveal)
    } else {
      world.uEncounter.value.set(0, 0, 0, 0)
    }
    renderer.setRenderTarget(null)
  }

  return {
    world,
    ocean,
    vessel,
    boat,
    skyMesh,
    oceanMesh: ocean.mesh,
    vesselGroup: boat.group,
    effectsGroup,
    state,
    resize,
    update,
    renderPrePasses,
    getWaveHeight,
    setPiloting,
    setStormMode,
    setAutoWeather,
    toggleLights,
    setCameraMode,
    triggerRogueWave,
    triggerLightning,
    returnToBay,
    enterForestRiver,
    panChase,
    zoomChase,
    getLadderDistance,
    getSternDivePose,
    raycastBoat,
    getPickTargets,
    adjustOrbit,
    updateHelmCamera,
    setAudioMuted,
    unlockAudio,
  }
}
