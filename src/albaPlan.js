import { frame } from './sites.js'

// The frame follows the mapped eastern frontage. The interior is a
// playable interpretation of the public spaces in the hotel photos.
export const alba = frame(-6854.25, 2442.35, -1.44457)
export const albaId = 479233568,
  deck = 26.41
export const pool = { x: -0.4, z: -13.15, w: 6.5, d: 3.64, lip: 0.69 }
export const seats = [-4.64, -6.98]
export const tables = [-10.48, -13.03, -15.52]
export const wings = [-1, 1].map((s) => [s * 6.3, -4.35, 7.2, 8.7, 7.3])
export const courtyard = [
  [0, -16.86, 19.8, 0.22, 4.08],
  [-9.79, -12.73, 0.22, 8.21, 4.35],
  [9.79, -12.73, 0.22, 8.21, 3.39],
]
export const frontDesk = [-1.282, -4.42, 0.843, 3.24, 1.112]
export const albaWalls = [
  ...wings,
  ...courtyard,
  frontDesk,
  [2.24, -4.85, 0.89, 2.82, 1.03],
  [pool.x, pool.z, pool.w, pool.d, pool.lip],
  [-3.5, pool.z, 0.3, pool.d, 1.64],
  ...seats.map((x) => [x, -9.65, 0.74, 1.06, 1.01]),
  ...tables.map((z) => [8.35, z, 1.36, 2.15, 0.85]),
  ...[-1, 1].flatMap((s) => [
    [s * 1.88, -0.105, 1.65, 0.21, 3.57],
    [s * 1.88, -8.61, 1.65, 0.18, 3.57],
    [s * 1.97, 0.5, 0.52, 0.52, 1.28],
    [s * 1.99, -9.14, 0.51, 0.51, 1.28],
  ]),
  // A car cannot pass the open glass doors
  [0, -0.08, 2.11, 0.15, 1.1, true],
].map(([x, z, w, d, h, carsOnly]) => ({ x, z, w: w / 2, d: d / 2, y: 0, top: deck + h, carsOnly }))

export function albaFloor(x, z) {
  if (x < -6873 || x > -6852 || z < 2430 || z > 2454) return null
  const p = alba.local(x, z)
  return Math.abs(p.x) < 9.9 && p.z >= -16.89 && p.z < 0.5 ? deck : null
}
export function inAlba(p) {
  if (Math.abs(p.x + 6862) > 11 || Math.abs(p.z - 2441) > 13) return false
  const { x, z } = alba.local(p.x, p.z)
  return z < 0.88 && (z > -8.7 ? Math.abs(x) < 2.73 : z > -16.9 && Math.abs(x) < 9.81)
}
export function poolside(p) {
  if (!inAlba(p)) return false
  const { x, z } = alba.local(p.x, p.z)
  return z < -9.06 && z > -11.34 && x > -3.4 && x < 3.41
}

const arrival = (z) => ({
  ...alba.world(0, z),
  yaw: alba.angle,
  pitch: z > 0 ? 0.303 : z < -8 ? -0.16 : 0.015,
  visit: true,
})
const walk = [arrival(1.282), arrival(-3.9), arrival(-8.6), arrival(-10.02)]
export const albaStop = {
  ...walk[0],
  id: albaId,
  name: 'Alba Hotel',
  hy: 'Ալբա · Պռոշյան 1-ին նրբանցք 32',
  aliases: ['Proshyan 1st Lane 32', 'Pool', 'Alba Hotel Yerevan'],
  guide: 'Walk through reception to the pool · E to line up a duck, K to spray',
  walk,
  curb: walk[0],
  lookout: walk[0],
  tour: 'Walk to the pool',
}

// Three rubber ducks. Sprays must reach a toy before the wall or pool rim.
// Their position here is also the centre of the mesh in the renderer.
export const duckSpots = [
  [-1.97, -13.69],
  [0.04, -12.69],
  [1.66, -13.88],
].map(([u, v]) => ({ ...alba.world(u, v), u, v, y: deck + 0.77 }))
export function sprayDuck(o, d, range) {
  if (Math.abs(o.x + 6867) > 25 || Math.abs(o.z - 2441) > 25) return
  let hit
  for (const [i, p] of duckSpots.entries()) {
    const x = p.x - o.x,
      y = p.y - o.y,
      z = p.z - o.z
    const t = x * d.x + y * d.y + z * d.z
    const h = 0.253 ** 2 - (x * x + y * y + z * z - t * t)
    if (t <= 0 || h < 0) continue
    const entry = Math.max(0.002, t - Math.sqrt(h))
    if (entry < range) {
      range = entry
      hit = { i, t: entry }
    }
  }
  return hit
}

export function pondGame() {
  const splashed = [-Infinity, -Infinity, -Infinity]
  let paid = false
  return {
    splashed,
    next(t) {
      return splashed.findIndex((v) => t - v >= 12)
    },
    hint(t) {
      const k = this.next(t)
      return k === -1 ? 'Play again · pool ducks' : 'Line up duck ' + (k + 1) + ' · K to spray'
    },
    lineUp(t) {
      if (this.next(t) === -1) splashed.fill(-Infinity)
      return duckSpots[this.next(t)]
    },
    splash(i, t) {
      if (t - splashed[i] < 12) return
      splashed[i] = t
      const n = splashed.filter((v) => t - v < 12).length
      if (n < 3) return { text: 'Pool ducks  ·  ' + n + ' / 3   ·   12 seconds to get all three' }
      const reward = paid ? 0 : 750
      paid = true
      return { reward, text: 'Բրավո՜  ·  All three!' + (reward ? '  +֏750' : '') }
    },
  }
}
export const pond = pondGame()
