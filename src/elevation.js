import { ridge, nork, kond, northern, base, sample, extendedElevation } from '#city-terrain'
import { davtashenDeck, deckGrade } from './davtashenPlan.js'
import { onKievyan, deckY, belowDeck } from './kievyanPlan.js'
import { complexGrade } from './westHill.js'
import { courtBounds, cathedralGrade } from './cathedralPlan.js'
import { inGorge, gorgeHeight, onVictory } from './gorgePlan.js'
import { nearReach, cutReach, onReachBridge, deckRise } from './hrazdanReach.js'
import { riseAt } from './saryanRise.js'
import { yardGround } from './metroGateYard.js'
const west = -6000 + kond.x0,
  north = 3000 + kond.z0
const eastEdge = west + kond.cell * ((kond.width ?? kond.rows[0].length) - 1),
  southEdge = north + kond.cell * ((kond.height ?? kond.rows.length) - 1)
export function touchesKond(x, z, margin = 0) {
  return x + margin >= west && x - margin < eastEdge && z + margin >= north && z - margin < southEdge
}
const x0 = ridge.x0 - 6000,
  z0 = ridge.z0 + 3000
const x1 = x0 + ridge.cell * ((ridge.width ?? ridge.rows[0].length) - 1),
  z1 = z0 + ridge.cell * ((ridge.height ?? ridge.rows.length) - 1)
export function touchesNoragyugh(x, z, margin = 0) {
  return x + margin >= x0 && x - margin < x1 && z + margin >= z0 && z - margin < z1
}
const nx = nork.x0 - 6000,
  nz = nork.z0 + 3000
const right = nx + nork.cell * ((nork.width ?? nork.rows[0].length) - 1),
  bottom = nz + nork.cell * ((nork.height ?? nork.rows.length) - 1)
export function touchesNork(x, z, pad = 0) {
  return x + pad >= nx && x - pad < right && z + pad >= nz && z - pad < bottom
}
function gridFloor(x, z, wheel, grid, west, north) {
  const a = (x - west) / grid.cell,
    b = (z - north) / grid.cell
  const i = Math.floor(a),
    j = Math.floor(b)
  const nw = sample(grid,j,i), ne = sample(grid,j,i+1),
    sw = sample(grid,j+1,i), se = sample(grid,j+1,i+1),
    u = a - i,
    v = b - j
  const top = nw * (1 - u) + ne * u,
    bottom = sw * (1 - u) + se * u
  if (wheel) {
    wheel.grade = ((top - bottom) / grid.cell) * 0.01
    wheel.gradeX = (((nw - ne) * (1 - v) + (sw - se) * v) / grid.cell) * 0.01
  }
  return (top * (1 - v) + bottom * v) * 0.01
}

import { gradeCourt } from './matenadaranPlan.js'
import { gardenLevel } from './gardenPlan.js'
const northX = northern.x0 - 6000, northZ = northern.z0 + 3000
const northMax = northX + northern.cell * ((northern.width ?? northern.rows[0].length) - 1)
const joinZ = northZ + northern.cell * ((northern.height ?? northern.rows.length) - 1)

const runOut = 700

// Smoothed Skadi elevation samples on a 12 m grid. Return the downhill
// components, in metres per metre, for the four independent suspension probes.
function land(x, z, wheel) {
  if (courtBounds(x, z)) return cathedralGrade(x, z, wheel)
  if (inGorge(x, z)) return gorgeHeight(x, z, wheel)
  if (touchesKond(x, z)) return gridFloor(x, z, wheel, kond, west, north)
  if (touchesNork(x, z)) return gridFloor(x, z, wheel, nork, nx, nz)
  if (touchesNoragyugh(x, z)) return gridFloor(x, z, wheel, ridge, x0, z0)
  const u = Math.max(0, Math.min(639.99999, (x + 9840) / 12)),
    v = Math.max(0, Math.min(379.99999, (z + 1560) / 12))
  // The pilot height field ends here. The signed survey supplies the
  // eastern streets and blends into the original flat story terrain.
  if (x >= -1250 || z >= 2820) {
    if (wheel) wheel.grade = wheel.gradeX = 0
    return complexGrade(x, z, 0, wheel)
  }
  const i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j
  const p = sample(base,j,i),
    q = sample(base,j,i+1),
    r = sample(base,j+1,i),
    s = sample(base,j+1,i+1)
  // A clamped first row previously left the northern river corridor flat.
  // Blend the height and its derivatives so tyre probes feel the same slope.
  if (z < joinZ && x > northX && x < northMax && z >= northZ) {
    const sampled = gridFloor(x, z, wheel, northern, northX, northZ)
    if (z <= joinZ - 120) return sampled
    const t = (joinZ - z) / 120, mix = t * t * (3 - 2 * t)
    const edge = (p + (q - p) * a) / 10
    if (wheel) {
      wheel.gradeX = (1 - mix) * (p - q) / 120 + mix * wheel.gradeX
      wheel.grade = mix * wheel.grade + (sampled - edge) * 6 * t * (1 - t) / 120
    }
    return edge + mix * (sampled - edge)
  }
  // Beside the northern survey its edge runs out into the coarse map. Without this
  // the ground ended in a wall of thirty to sixty metres at x = -7152.
  if (z < joinZ && x < northMax) {
    const cx = Math.max(x, northX + 0.01),
      cz = Math.max(z, northZ + 0.01),
      d = 1 - Math.hypot(x - cx, z - cz) / runOut
    if (d > 0) {
      const row = Math.min(639.99999, (cx + 9840) / 12),
        k = Math.floor(row),
        first = sample(base, 0, k) + (sample(base, 0, k + 1) - sample(base, 0, k)) * (row - k)
      const height = (p + (q - p) * a) / 10 + d * d * (3 - 2 * d) * (elevation(cx, cz) - first / 10)
      if (wheel) {
        wheel.gradeX = elevation(x - 0.5, z) - elevation(x + 0.5, z)
        wheel.grade = elevation(x, z - 0.5) - elevation(x, z + 0.5)
      }
      return height
    }
  }
  const h1 = p + (q - p) * a,
    h2 = r + (s - r) * a
  if (wheel) {
    wheel.grade = (h1 - h2) / 120
    wheel.gradeX = ((p - q) * (1 - b) + (r - s) * b) / 120
  }
  return complexGrade(
    x,
    z,
    gradeCourt(x, z, gardenLevel(x, z, (h1 + (h2 - h1) * b) * 0.1, wheel), wheel),
    wheel,
  )
}
// The piece of the Hrazdan that the map leaves out is cut into all of that.
export function elevation(x, z, wheel) {
  if (extendedElevation) return extendedElevation(x, z, wheel, pilotElevation)
  return pilotElevation(x, z, wheel)
}
function pilotElevation(x, z, wheel) {
  const map = land(x, z, wheel) + riseAt(x, z, wheel),
    y = yardGround(x, z, map)
  if (wheel && y !== map) {
    wheel.gradeX = elevation(x - 0.5, z) - elevation(x + 0.5, z)
    wheel.grade = elevation(x, z - 0.5) - elevation(x, z + 0.5)
  }
  if (!nearReach(x, z)) return y
  const cut = cutReach(y, x, z)
  if (wheel && cut !== y) {
    const at = (u, v) => cutReach(land(u, v), u, v)
    wheel.gradeX = at(x - 0.5, z) - at(x + 0.5, z)
    wheel.grade = at(x, z - 0.5) - at(x, z + 0.5)
  }
  return cut
}
export function alignToRoad(car) {
  const { x, z } = car.pos,
    yaw = car.group.rotation.y
  const dx = Math.sin(yaw),
    dz = Math.cos(yaw)
  const slope = (u, v) =>
    (streetFloor(x + u, z + v, null, car.pos.y) - streetFloor(x - u, z - v, null, car.pos.y)) * 0.5
  car.group.rotation.x = -Math.atan(slope(dx, dz))
  car.group.rotation.z = Math.atan(slope(dz, -dx))
}

// In the Lambada cutting, U runs along the deck and V follows Azatutyan.
// Keep the upper road and retaining walls on the landscape grid.
export const lambada = { x: -5070, z: 711, angle: Math.atan2(0.592, 0.806) }
const c = Math.cos(lambada.angle),
  s = Math.sin(lambada.angle)
export const trenchDepth = (v) => {
  const a = Math.min(1, Math.max(0, (106 - Math.abs(v)) / 81))
  return 6.65 * a * a * (3 - 2 * a)
}
export function streetFloor(x, z, wheel, y = Infinity) {
  const deck = davtashenDeck(x, z)
  if (deck !== undefined && y >= deck - 4) {
    if (wheel) deckGrade(wheel)
    return deck
  }
  if (!belowDeck(y) && onKievyan(x, z)) {
    if (wheel) wheel.grade = wheel.gradeX = 0
    return deckY
  }
  if (y > -3.55 && onVictory(x, z)) {
    if (wheel) wheel.grade = wheel.gradeX = 0
    return 0
  }
  if (y > -1.2 && onReachBridge(x, z)) {
    if (wheel) wheel.grade = wheel.gradeX = 0
    return deckRise
  }
  const top = elevation(x, z, wheel)
  if (Math.abs(x - lambada.x) > 80 || Math.abs(z - lambada.z) > 99) return top
  const u = (x - lambada.x) * c + (z - lambada.z) * s
  if (Math.abs(u - 1.52) > 9.23) return top
  const v = (x - lambada.x) * s - (z - lambada.z) * c
  if (Math.abs(v - 1) < 18.5 && y > top - 3.4) return top
  const depth = trenchDepth(v)
  if (wheel && depth) {
    const gradient = (trenchDepth(v + 0.1) - trenchDepth(v - 0.1)) * 5
    wheel.gradeX += gradient * s
    wheel.grade -= gradient * c
  }
  return top - depth
}
