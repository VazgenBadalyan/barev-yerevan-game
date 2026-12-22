import { avenuePoint, avenueCoords, avenueAngle, galleries } from './northPlan.js'

// Model coordinates in metres. The promenade is at 0. The mall is its own
// walkable layer so cars, pedestrians and the Opera run can still pass overhead.
export const floorY = -4.86,
  ceiling = 4.23,
  begin = 97,
  bays = 35,
  end = begin + 12 * bays
export const travel = 8.16
export const portals = galleries.map(({ v, length, lift }, index) => {
  const top = v + length * 0.5 - (lift ? 0 : 0.53)
  const bottom = lift ? top : top - travel
  return {
    v,
    length,
    top,
    bottom,
    lift: !!lift,
    id: index + 1,
    street: [
      'Tumanyan',
      'Northern Avenue',
      'Teryan',
      'Europe Square',
      'Northern Avenue',
      'Pushkin',
      'Abovyan',
    ][index],
  }
})
export const displays = [
  { v: 478, name: 'Pomegranate', hy: 'ՆՈՒՌ' },
  { v: 310, name: 'Carpet', hy: 'ԳՈՐԳ' },
  { v: 128, name: 'Duduk', hy: 'ԴՈՒԴՈՒԿ' },
]
export const seats = [115, 167, 203, 238, 289, 332, 395, 431, 508]
export const coffee = [
  { v: 451, u: -5.8 },
  { v: 259, u: 5.8 },
  { v: 163, u: 5.8 },
]
export const stalls = [
  { v: 301, u: -4.85, craft: 'rugs' },
  { v: 313, u: 4.85 },
  { v: 325, u: -4.85, craft: 'art' },
]
export function below(p) {
  if ((p.y ?? 0) > -2.15 || p.x < -6060 || p.x > -5996 || p.z < 3092 || p.z > 3522) return false
  const [u, v] = avenueCoords(p)
  return Math.abs(u) < 10 && v > begin - 1 && v < end + 1
}
const clamp = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => {
  const a = clamp(x)
  return a * a * (3 - 2 * a)
}
const smoothStep = (x, start, end) => smooth(clamp((x - start) / (end - start)))
// Keep the cabin at the landing until the sliding doors have shut behind
// the player. Reverse only the vertical travel on the return trip.
function liftFrame(g, up, t) {
  const near = Math.min(t, 1 - t)
  const progress = smoothStep(t, 0.27, 0.73)
  const y = (up ? progress === 1 : progress === 0) ? 0 : floorY * (up ? 1 - progress : progress)
  const opening = smoothStep(near, 0, 0.095) * (1 - smoothStep(near, 0.182, 0.269))
  const v = g.v + (g.top + 1.4 - g.v) * (1 - smoothStep(near, 0.005, 0.285))
  const yaw = avenueAngle + Math.PI * smoothStep(t, 0.203, 0.412)
  return { ...avenuePoint(0, v), y, yaw, tilt: 0.027 * Math.sin(Math.PI * t), opening }
}
export function rideFrame(g, up, t) {
  if (g.lift) return liftFrame(g, up, clamp(t))
  const q = up ? 1 - clamp(t) : clamp(t)
  // Step slightly outward on the landing so walking straight passes
  // beside the display cases, even with the player's collision radius.
  const lane = 1.02 + 0.57 * smooth((q - 0.892) / 0.108)
  const u = up ? lane : -lane
  const distance = (travel + 3.9) * q - 1.91
  const v = g.top - distance
  const y = floorY * clamp(distance / travel)
  const yaw = avenueAngle + (up ? Math.PI : 0)
  const tilt = (up ? 0.31 : -0.36) * smooth(q * 4) * smooth((1 - q) * 4)
  return { ...avenuePoint(u, v), y, yaw, tilt }
}
// Keep the escalator wells solid outside a ride. Both bypass lanes continue
// for the entire length of the gallery, including beside the display cases.
export function interiorBlocked(x, z, r, eye) {
  const [u, v] = avenueCoords({ x, z })
  const w = Math.abs(u)
  if (w > 6.11 - r || v < begin + 0.14 + r || v > end - 0.14 - r || eye > floorY + 3.62) return true
  for (const g of portals) {
    if (
      g.lift
        ? w < 1.86 + r && Math.abs(g.v - v) < 1.67 + r
        : w < 2.1 + r && v > g.bottom - 0.56 - r && v < g.top + 0.5 + r
    )
      return true
  }
  if (w < 0.8 + r && displays.some((d) => Math.abs(v - d.v) < 0.79 + r)) return true
  if (w > 5.04 - r && seats.some((t) => Math.abs(v - t) < 1.67 + r)) return true
  if (stalls.some((s) => Math.abs(u - s.u) < 0.95 + r && Math.abs(v - s.v) < 3.21 + r)) return true
  if (coffee.some((s) => Math.abs(u - s.u) < 1.09 + r && Math.abs(v - s.v) < 3.12 + r)) return true
  return false
}
export function access(p) {
  if (p.x < -6054 || p.x > -6000 || p.z < 3095 || p.z > 3515) return null
  const [u, v] = avenueCoords(p),
    up = below(p)
  for (const g of portals) {
    const close = up
      ? Math.hypot(u - (g.lift ? 0 : 1.02), v - (g.lift ? g.top + 1.4 : g.bottom - 1.28)) < 3.72
      : Math.abs(u) < 6.1 && Math.abs(v - g.v) < g.length / 2 + 5.62
    if (close)
      return {
        g,
        up,
        label: up
          ? 'Exit ' + g.id + '  ·  ' + g.street
          : (g.lift ? 'Lift' : 'Escalator') + ' to Tashir Street',
      }
  }
  return null
}
export function inReach(p) {
  const [u, v] = avenueCoords(p)
  const exhibit = displays.find((d) => Math.hypot(u, d.v - v) < 2.87)
  if (exhibit) return { exhibit, label: 'Inspect the ' + exhibit.name.toLowerCase() }
  if (coffee.some((d) => Math.hypot(u - d.u, v - d.v) < 3.5))
    return { coffee: true, label: 'Gata & coffee   ·   ֏ 700' }
  const stall = stalls.find((d) => Math.hypot(u - d.u, v - d.v) < 4)
  if (stall)
    return {
      stall: true,
      craft: stall.craft,
      label:
        stall.craft === 'rugs'
          ? 'Shop for a rug'
          : stall.craft === 'art'
            ? 'Browse prints'
            : 'Talk to the artisan',
    }
  return null
}
export function nearestExit(v) {
  let best = Infinity,
    door
  for (const g of portals) {
    const d = (g.lift ? g.top + 1.4 : g.bottom - 1.28) - v
    if (Math.abs(d) < Math.abs(best)) {
      best = d
      door = g
    }
  }
  return { door, distance: best }
}

// Enter at the fifth canopy, facing the descending lane. Both craft
// counters are ahead on the left after stepping off the escalator.
const entrance5 = portals[4].top + 3.9
export const galleryShops = {
  name: 'Tashir · Exit 5',
  hy: 'Տաշիր · Մուտք 5',
  gallery: true,
  aliases: ['Tashir shops', 'Underground shops', 'Tashir crafts'],
  ...avenuePoint(5.7, 411),
  walk: [
    avenuePoint(5.7, 411),
    avenuePoint(5.7, entrance5),
    { ...avenuePoint(-1.02, entrance5), visit: true, yaw: avenueAngle, pitch: -0.107 },
  ],
}

// Walk up from the Tumanyan crossing on the east side of the kiosk.
export const tumanyanLift = {
  name: 'Tashir · Lift 1',
  hy: 'Տաշիր · Վերելակ 1',
  aliases: ['Tumanyan lift', 'Northern Avenue lift'],
  gallery: true,
  lift: true,
  ...avenuePoint(0, 110),
  walk: [{ ...avenuePoint(0, 110), visit: true, yaw: avenueAngle, pitch: 0.026 }],
}

// On the surface M shows the entrance, while the car drops you on the
// nearest crossing and the final walk stays beside the glass canopies.
const galleryLegs = [
  [95.7, 'Tumanyan lift', 'Թումանյան', 'Lift to the gallery'],
  [95.7, 'Duduk', 'Դուդուկ', 'Duduk case near the lower landing'],
  [214, 'Teryan', 'Տերյան', 'Teryan escalator'],
  [214, 'Europe Square', 'Եվրոպայի հրապարակ', 'Gata & coffee nearby'],
  [411, 'Crafts', 'Արհեստներ', 'Prints & rugs ahead on the left'],
  [411, 'Pushkin', 'Պուշկին', 'Gata & coffee nearby'],
  [557, 'Abovyan', 'Աբովյան', 'Pomegranate case near the landing'],
]
export const tashirEntrances = portals.map((g) => {
  const [v, name, hy, hint] = galleryLegs[g.id - 1]
  const previous = g.lift ? tumanyanLift : g.id === 5 ? galleryShops : null
  const curb = avenuePoint(5.7, v)
  const top = g.top + 3.9
  const pose = previous?.walk.at(-1) ?? {
    ...avenuePoint(-1.02, top),
    visit: true,
    yaw: avenueAngle,
    pitch: -0.107,
  }
  const walk = g.lift ? [curb, avenuePoint(5.7, 110), pose] : [curb, avenuePoint(5.7, top), pose]
  return {
    name: g.id + ' · ' + name,
    hy: 'Տաշիր ' + g.id + ' · ' + hy,
    aliases: ['Tashir ' + g.id, 'Tashir entrance ' + g.id, 'Exit ' + g.id],
    gallery: true,
    lift: g.lift,
    curb,
    x: pose.x,
    z: pose.z,
    walk,
    hint,
  }
})

// A walk between entrances stays on the same side of the barrel vaults.
// At a street crossing outside the pedestrian strip use the road router.
export function galleryWalk(p, end) {
  const [u, v] = avenueCoords(p)
  if (Math.abs(u) > 8.2 || v < 96 || v > 518) return null
  const [, z] = avenueCoords(end)
  const lane = u > 0 ? 5.7 : -5.7
  if (Math.abs(v - z) < 2.09) return [p, end]
  const path = [p]
  if (Math.abs(u - lane) > 0.89) path.push(avenuePoint(lane, v))
  path.push(avenuePoint(lane, z), end)
  return path
}
