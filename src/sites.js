import boundary from './arabkirBoundary.json' with { type: 'json' }

// Metres, X east and Z south. The north axis on the Cascade steps follows
// the mapped stairways, the apartment court follows the long face of no. 6.
export function frame(x, z, angle, cx = 0, cz = 0) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const world = (u, v) => ({ x: x + (u - cx) * c - (v - cz) * s, z: z + (u - cx) * s + (v - cz) * c })
  const local = (X, Z) => ({ x: cx + (X - x) * c + (Z - z) * s, z: cz + (Z - z) * c - (X - x) * s })
  return { angle, world, local, origin: world(0, 0) }
}
export const hill = frame(-5958, 2417, 0.066)
export const yard = frame(-5262.6, -74.4, 0.519, 208, 52)
export const homeBlock = 10790277
export function onSteps(x, z) {
  if (z > 2420 || z < 2050 || x < -5986 || x > -5905) return null
  const a = hill.local(x, z)
  return Math.abs(a.x) <= 25.3 && a.z < 0 && a.z >= -302 ? a : null
}
// Avan and the original story set share horizontal coordinates. Only an
// explicit trip upstairs selects the set. Route planning still sees Avan.
export let inStorySet = false
export function setStorySet(active) {
  inStorySet = active
}
export function storyClearance(x, z) {
  return Math.max(-180 - x, x - 360, -390 - z, z - 240)
}
export function onStreetMap(x, z) {
  return x < -1250 || (x <= 2304 && z >= -3456 && z <= 6336) ||
    (x <= 4608 && z >= 3456 && z <= 17280)
}
export function inCentre(x, z) {
  return onStreetMap(x, z) && (!inStorySet || storyClearance(x, z) > 0)
}
export const storyYard = (p) => inStorySet && p.x >= 127 && storyClearance(p.x, p.z) <= 0
export const upstairs = (p) => p.y > 12 && p.x > 130 && storyYard(p)
export function savedApartment(p) {
  // Before scenes were recorded, a recovery spot in the flat carried
  // its floor height. Limit that fallback to the interior itself.
  return !!p && Math.abs(p.x - 208) <= 10 && Math.abs(p.z - 22) <= 14 &&
    (p.scene === 'apartment' || (p.scene == null && Math.abs(p.y - 16.85) < 1))
}
// Use the same OSM ring as the district export, with no per-frame objects.
export function arabkirArea(p) {
  const x = (p.x + 6000) * 10, z = (p.z - 3000) * 10
  if (x < -28956 || x > 41913 || z < -63043 || z > -2618) return false
  let inside = false
  for (let i = 0, j = boundary.length - 2; i < boundary.length; j = i, i += 2) {
    const a = boundary[i + 1], b = boundary[j + 1]
    if ((a > z) !== (b > z) && x < boundary[i] + (boundary[j] - boundary[i]) * (z - a) / (b - a))
      inside = !inside
  }
  return inside
}
export const arabkirNote = 'Welcome to Arabkir. Streets follow the map. Some courtyards and façades are approximate.'
export function inCourt(p) {
  if (Math.abs(p.x + 5262.6) > 93 || Math.abs(p.z + 74.4) > 94) return false
  const { x, z } = yard.local(p.x, p.z)
  return Math.abs(x - 208) < 46 && z > 11 && z < 119
}
// The side streets left and right of no. 6, where its tunnels begin.
export function sideStreet(p) {
  if (Math.abs(p.x + 5262.6) > 100 || Math.abs(p.z + 74.4) > 100) return false
  const { x, z } = yard.local(p.x, p.z)
  return x >= 135 && x <= 277 && Math.abs(x - 208) >= 46 && z > 11 && z < 119
}
// Keep the lift trigger specific to no. 6, including in the neighbouring
// courts where the player should get a passage hint instead.
export function neighbourCourt(p) {
  if (Math.abs(p.x + 5262.6) > 205 || Math.abs(p.z + 74.4) > 143) return ''
  const {x,z} = yard.local(p.x,p.z)
  if (z < 25 || z > 97) return ''
  if (x > 37 + .51*(z-25) && x < 135) return '6/1'
  if (x > 277 && x < 351 + .46*(z-25)) return '4'
  return ''
}
export function siteName(p) {
  const number = neighbourCourt(p)
  if (number) return 'Adonts ' + number
  if (inCourt(p)) {
    const { z } = yard.local(p.x, p.z)
    return z < 94 ? 'Yeraz' : 'Adonts Street'
  }
  if (onSteps(p.x, p.z)) return 'Cascade Steps'
  const { x, z } = hill.local(p.x, p.z)
  if (x > 73.7 && x < 98.3 && z > 109.35 && z < 123.68) return 'Cascade basketball'
  if (x < -46.5 && x > -69 && z > 131 && z < 166) return 'Tamanyan 1 · Courtyard'
  if (x > 44.4 && x < 70 && z > 131 && z < 168) return 'Tamanyan 2 · Courtyard'
  if (Math.abs(x) < 18 && z >= 0 && z < 198 && Math.abs(z - 96) > 5) return 'Cascade Gardens'
  return ''
}
export const cascadeDrop = hill.world(-22.8, 44)
export const adontsDrop = yard.world(208, 105.6)
export const entrance = yard.world(208, 22.3)

// The upper floors of this Tamanyan building project over a public arcade.
export const arcadeBlock = 217848037
export function arcadeFloor(pts) {
  return pts.map((p) => {
    const { x, z } = hill.local(p.x, p.z)
    return x > -32.8 ? hill.world(-32.8, z) : p
  })
}
export const localShops = []

// Projected shop front of 21 Tumanyan. Local +Z points out to the street.
export const lavash = frame(-5890.4, 3211.9, -Math.atan2(0.6895, -0.7243))
export const lavashDoor = lavash.world(0, 1.65)
export const motherView = { x: -5210, z: 1906 }
