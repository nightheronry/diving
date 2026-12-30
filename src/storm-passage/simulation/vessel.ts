import { Euler, Quaternion, Vector3 } from 'three'
import { EXPEDITION_PIER_BOUNDS, riverWaterBounds } from '../../env/okinawa-creek.js'
import { clamp, damp, smooth } from './math.ts'
import type { Sea } from '../ocean/spectrum.ts'

export interface Helm {
  thrust: number
  turn: number
}

// Local frame in metres, bow towards -Z. Stations run from transom to stem.
const probes: { x: number; z: number; weight: number }[] = []
for (const [z, halfBeam, weight] of [
  [5.55, 1.7, 0.94],
  [3.42, 1.86, 1.06],
  [1.18, 1.9, 1.1],
  [-1.18, 1.8, 1.1],
  [-3.42, 1.52, 1.06],
  [-5.55, 0.78, 0.94],
]) {
  for (const ratio of [-1, -0.39, 0.39, 1]) probes.push({ x: halfBeam * ratio, z, weight })
}
const area = probes.reduce((a, p) => a + p.weight, 0)
const momentX = probes.reduce((a, p) => a + p.weight * p.x * p.x, 0)
const momentZ = probes.reduce((a, p) => a + p.weight * p.z * p.z, 0)

// Keep the throttle, coasting and steering curves in their original units.
// World-space velocity (including the propeller wake) runs at the new pace.
export const speedScale = 1.75

export class Vessel {
  readonly position = new Vector3()
  readonly attitude = new Quaternion()
  private euler = new Euler(0, 0, 0, 'YXZ')
  speed = 8.6 * speedScale
  throttle = 0.54
  rudder = 0
  heading = 0
  yawRate = 0
  pitch = 0
  roll = 0
  heaveVelocity = 0
  private pitchRate = 0
  private rollRate = 0
  private drift = 0
  private level = 0
  private bowWater = 0
  private previousDepth = 0
  private carrier = 0
  private initialized = false
  autoCruise = false
  anchored = true
  anchorPos = new Vector3(18, 0, 24)
  impact = 0
  slam = 0
  bowContact = 0
  readonly course = new Vector3()

  // Integrate steering separately from buoyancy, so an unpowered boat still drifts.
  private advance(dt: number, control: Helm) {
    if (this.anchored) {
      this.throttle = damp(this.throttle, 0, 3.0, dt)
      this.rudder = damp(this.rudder, 0, 3.0, dt)
      this.speed = damp(this.speed, 0, 2.2, dt)
      this.yawRate = damp(this.yawRate, 0, 3.0, dt)
      this.drift = damp(this.drift, 0, 2.5, dt)
      this.course.set(0, 0, 0)
      // Gently hold anchor mooring position in the sunlit bay
      this.position.x = damp(this.position.x, this.anchorPos.x, 0.35, dt)
      this.position.z = damp(this.position.z, this.anchorPos.z, 0.35, dt)
      return
    }
    if (control.thrust !== 0) this.autoCruise = false
    const command = this.autoCruise ? 0.54 : control.thrust
    this.throttle = damp(this.throttle, command, command < this.throttle ? 3.8 : 2.4, dt)
    this.rudder = damp(this.rudder, control.turn, 4.8, dt)
    const throttleForce = this.throttle * (this.throttle < 0 ? 3.7 : 6.9)
    // Running head-on into a wall of water spends forward momentum.
    const entryDrag =
      this.speed > 0 ? 0.47 * smooth(0.18, 0.48, this.pitch) + this.impact * 0.24 * this.bowContact : 0
    let pace = this.speed / speedScale
    const drag = entryDrag + (pace < 0 ? 0.108 : 0.034) * Math.abs(pace) + 0.132
    pace +=
      (throttleForce -
        pace * (drag + Math.abs(this.rudder) * 0.069) -
        this.pitch * Math.min(4, Math.abs(pace) * 0.64)) *
      dt
    this.speed = pace * speedScale
    const steer = clamp(Math.abs(pace) / 7, 0.155, 1.15)
    this.yawRate = damp(this.yawRate, this.rudder * steer * 0.48 * (pace < -0.28 ? -1 : 1), 2.6, dt)
    this.heading += this.yawRate * dt
    this.drift = damp(this.drift, -pace * this.yawRate * 0.24 - this.roll * 1.72, 1.6, dt)
    const sine = Math.sin(this.heading),
      cosine = Math.cos(this.heading)
    const canyonShelter = smooth(-132, -96, this.position.z)
    const windDriftX = -0.23 * smooth(0.15, 0.85, Math.abs(this.pitch) + 0.3) * canyonShelter
    const windDriftZ = 0.47 * smooth(0.15, 0.85, Math.abs(this.pitch) + 0.3) * canyonShelter
    this.course
      .set(pace * sine + this.drift * cosine + windDriftX, 0, -pace * cosine + this.drift * sine + windDriftZ)
      .multiplyScalar(speedScale)
    this.position.addScaledVector(this.course, dt)

    // ZERO open-sea boundaries (+Z, +X, -X are 100% infinite borderless ocean!).
    // Along the northern island coast (z < -104), open the wide 380m navigable Alpine Mirror Lake & Forest River
    // right alongside the Lakeside Forest Highway all the way to the Grand Headwaters Waterfall Basin (z = -480)!
    if (this.position.z < -104 && Math.abs(this.position.x) < 960) {
      const { minX, maxX } = riverWaterBounds(this.position.z)
      // Wide welcoming bay-mouth funnel (z ∈ [-126, -104]) accepting any boat heading straight toward the Red Bridge!
      const mouthFlare = smooth(-132, -104, this.position.z)
      const entryMinX = minX - 6.0 * mouthFlare
      const entryMaxX = maxX + 13.0 * mouthFlare
      const inRiverMouth = this.position.z >= -126 && this.position.x >= entryMinX && this.position.x <= entryMaxX
      const inRiverDeep = this.position.z < -126 && this.position.x >= minX - 10.0 && this.position.x <= maxX + 10.0
      if (inRiverMouth || inRiverDeep) {
        const navMin = minX + 3.4 - 5.5 * mouthFlare
        const navMax = maxX - 3.4 + 12.0 * mouthFlare
        if (this.position.x < navMin) {
          this.position.x = navMin
          this.speed *= 0.94
        } else if (this.position.x > navMax) {
          this.position.x = navMax
          this.speed *= 0.94
        }
        if (this.position.z < -478.0) {
          this.position.z = -478.0
          if (this.course.z < 0) this.speed *= 0.72
        }
      } else {
        this.position.z = -104
        if (this.course.z < 0) {
          this.speed *= 0.72
        }
      }
    }

    // Solid 3-station hull collision (bow, midship, stern) against the Timber Expedition Pier (z = -182),
    // Piscine des Ormes coastal seawall, AND West River-Mouth Sandy Beach shallow surf shelf!
    const hullBoxes = [
      EXPEDITION_PIER_BOUNDS,
      { minX: 41.5, maxX: 84.0, minZ: -142.0, maxZ: -107.0 },
      { minX: -48.0, maxX: 3.5, minZ: -142.0, maxZ: -95.0 },
    ]
    const hullR = 2.75
    for (const box of hullBoxes) {
      for (const station of [-4.4, 0.0, 4.4]) {
        const sx = this.position.x + sine * station
        const sz = this.position.z - cosine * station
        const cx = clamp(sx, box.minX, box.maxX)
        const cz = clamp(sz, box.minZ, box.maxZ)
        const dx = sx - cx
        const dz = sz - cz
        const d2 = dx * dx + dz * dz
        if (d2 < hullR * hullR) {
          let nx = 0
          let nz = 0
          let pen = 0
          if (d2 > 1e-6) {
            const d = Math.sqrt(d2)
            nx = dx / d
            nz = dz / d
            pen = hullR - d
          } else {
            // Deep inside box fallback: push cleanly out along nearest face (prefer West -X into open river!)
            const dLeft = Math.abs(sx - box.minX)
            const dRight = Math.abs(box.maxX - sx)
            const dSouth = Math.abs(box.maxZ - sz)
            const dNorth = Math.abs(sz - box.minZ)
            const m = Math.min(dLeft, dRight, dSouth, dNorth)
            if (m === dLeft) { nx = -1; pen = dLeft + hullR }
            else if (m === dRight) { nx = 1; pen = dRight + hullR }
            else if (m === dSouth) { nz = 1; pen = dSouth + hullR }
            else { nz = -1; pen = dNorth + hullR }
          }
          this.position.x += nx * pen
          this.position.z += nz * pen
          // Damp only velocity component pushing INTO the pier/seawall so boat slides smoothly along dock fenders!
          const vn = this.course.x * nx + this.course.z * nz
          if (vn < 0) {
            this.speed *= 0.82
          }
        }
      }
    }

    // Smooth keep-out slide around the two offshore volcanic islands so the trawler never clips inside rock cliffs!
    for (const [ix, iz, rx, rz] of [
      [-515, 58, 124, 76],
      [-375, 235, 108, 54],
    ]) {
      const dx = (this.position.x - ix) / rx
      const dz = (this.position.z - iz) / rz
      const r2 = dx * dx + dz * dz
      if (r2 < 1.0 && r2 > 1e-6) {
        const inv = 1.0 / Math.sqrt(r2)
        this.position.x = ix + dx * inv * rx
        this.position.z = iz + dz * inv * rz
        this.speed *= 0.85
      }
    }
  }

  followWave(sea: Sea) {
    const p = this.position
    // Integrate the short-period heave in a frame riding the long wave. Its
    // vertical motion alone can exceed the local slamming speed limit.
    const carrier = sea.rogue?.height(p.x, p.z) ?? 0
    const change = carrier - this.carrier
    this.carrier = carrier
    p.y += change
    this.level += change
    this.bowWater += change
  }

  step(dt: number, sea: Sea, control: Helm) {
    this.advance(dt, control)
    this.followWave(sea)
    const sn = Math.sin(this.heading),
      cs = Math.cos(this.heading)
    const p = this.position
    const steep = smooth(0, 18, Math.abs(this.carrier))
    let mean = 0,
      xx = 0,
      zz = 0,
      bow = 0
    for (const probe of probes) {
      const { x, z, weight } = probe
      const h = sea.height(p.x + cs * x - sn * z, p.z + sn * x + cs * z)
      mean += weight * h
      xx += weight * x * h
      zz += weight * z * h
      if (z < -5) bow += h * 0.25
    }
    const water = mean / area
    const planing = smooth(3, 12, this.speed / speedScale)
    const targetLevel = water - 0.153 + planing * 0.082
    const targetPitch = clamp(
      Math.atan(-zz / momentZ) * 0.94 + planing * 0.058,
      -0.52 - 0.49 * steep,
      0.55 + 0.5 * steep,
    )
    const targetRoll = clamp(
      Math.atan(xx / momentX) * 0.76 - ((this.yawRate * this.speed) / speedScale) * 0.037,
      -0.72 - 0.24 * steep,
      0.72 + 0.24 * steep,
    )
    if (!this.initialized) {
      p.y = this.level = targetLevel
      this.pitch = targetPitch
      this.roll = targetRoll
      this.bowWater = bow
      this.previousDepth = bow - p.y - 5.55 * Math.sin(this.pitch)
      this.initialized = true
    }
    // Damped hydrostatic heave and pitch/roll moments. The falling hull is
    // gravity-limited, while entry into a steep face has a shorter response.
    const dtSafe = Math.max(0.001, dt)
    const rise = clamp((targetLevel - this.level) / dtSafe, -9, 9)
    const slammingSpeed = (bow - this.bowWater) / dtSafe - this.heaveVelocity - 5.55 * this.pitchRate
    this.bowWater = bow
    this.level = targetLevel
    const steps = Math.max(1, Math.ceil(dt * 100))
    const h = dt / steps
    for (let i = 0; i < steps; i++) {
      const submerged = targetLevel - p.y
      const lift = submerged * 88 + (rise * 0.69 - this.heaveVelocity) * 12.7
      this.heaveVelocity += clamp(lift, -9.81 - 13 * smooth(0.1, 1.2, -submerged), 38) * h
      this.heaveVelocity = clamp(this.heaveVelocity, -10.5, 8.5)
      p.y += this.heaveVelocity * h
      const deflection = targetPitch - this.pitch
      this.pitchRate += (deflection * 77 - this.pitchRate * 11.45) * h
      this.rollRate += ((targetRoll - this.roll) * 34 - this.rollRate * 6.1) * h
      this.pitch += this.pitchRate * h
      this.roll += this.rollRate * h
    }
    // A breaking crest can be much thinner than the waterplane. Limit
    // separation softly instead of extrapolating its speed into free flight.
    const separation = p.y - targetLevel
    if (separation > 0.54) {
      const excess = separation - 0.54
      const tension = 1 - Math.exp(-12 * dt * excess)
      p.y -= excess * tension
      this.heaveVelocity = damp(this.heaveVelocity, Math.min(rise, 0), tension * 22, dt)
    }
    // Extra displacement reserve for short-period breaking seas.
    if (p.y < targetLevel - 0.67) {
      p.y = targetLevel - 0.67
      this.heaveVelocity = Math.max(this.heaveVelocity, Math.min(4, rise * 0.55))
    }
    const depth = bow - p.y - 5.55 * Math.sin(this.pitch)
    const reentry = smooth(-0.97, 0.12, depth)
    this.bowContact = smooth(-1.4, -0.25, depth)
    this.slam = Math.max(
      0,
      smooth(1.9, 10, slammingSpeed) * reentry * smooth(0, 0.3, depth - this.previousDepth + 0.16),
    )
    this.impact = Math.max(this.slam, this.impact * Math.exp(-dt * 3.1))
    this.previousDepth = depth
    this.attitude.setFromEuler(this.euler.set(this.pitch, -this.heading, this.roll))
  }

  resetAt(x: number, z: number, heading: number) {
    this.position.set(x, 0, z)
    this.anchorPos.set(x, 0, z)
    this.heading = heading
    this.speed = 0
    this.throttle = 0
    this.rudder = 0
    this.yawRate = 0
    this.pitch = 0
    this.roll = 0
    this.pitchRate = 0
    this.rollRate = 0
    this.heaveVelocity = 0
    this.drift = 0
    this.level = 0
    this.bowWater = 0
    this.carrier = 0
    this.impact = 0
    this.slam = 0
    this.autoCruise = false
    this.initialized = false
    this.attitude.setFromEuler(this.euler.set(0, -heading, 0))
  }

  local(point: Vector3, x: number, y: number, z: number) {
    return point.set(x, y, z).applyQuaternion(this.attitude).add(this.position)
  }
}
