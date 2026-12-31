import data from './missingHouses.json' with { type: 'json' }
import { elevation } from './elevation.js'

// Houses and building sites that OpenStreetMap has today and the map of the game,
// which is a little older and leaves out everything under construction, has not.
// Outlines © OpenStreetMap contributors, ODbL. Which site is finished by now and
// how far the others have come is judged from the age of the mapping and from the
// floors it gives.
const ring = (c) => Array.from({ length: c.length / 2 }, (_, i) => ({ x: c[2 * i] / 10 - 6000, z: c[2 * i + 1] / 10 + 3000 }))
const named = (k, number) => {
  const [en, hy] = data.streets[k] ?? ['', '']
  return { en, hy, number }
}
// +1 or -1, whichever makes (-s * dz, s * dx) point out of the outline.
const outward = (pts) =>
  pts.reduce((sum, a, i) => {
    const b = pts[(i + 1) % pts.length]
    return sum + a.x * b.z - b.x * a.z
  }, 0) > 0
    ? -1
    : 1
function doorOn(pts, k, sign) {
  const a = pts[k],
    b = pts[(k + 1) % pts.length],
    dx = b.x - a.x,
    dz = b.z - a.z,
    w = Math.hypot(dx, dz)
  return { x: a.x + dx / 2, z: a.z + dz / 2, nx: (-sign * dz) / w, nz: (sign * dx) / w }
}

// The finished ones join the houses of the map. A later map may bring them itself.
const finished = new Map(data.houses.map((h) => [h[0], h]))
const added = new Set([...data.houses, ...data.sites].map(([id]) => id))
// The tables of the streets were made before, so they do not list these.
export const isMissing = (id) => added.has(id)
export function missingRows(blocks) {
  const known = new Set(blocks.map(([id]) => id))
  return data.houses.filter(([id]) => !known.has(id)).map(([id, height, c]) => [id, height, c])
}
export function missingProfile(id, pts) {
  const house = finished.get(id)
  if (!house) return
  const [, , , use, floors, street, number, front] = house,
    sign = outward(pts)
  return {
    ...named(street, number),
    use, floors, sign, front,
    material: '',
    roof: 'flat',
    pin: 0,
    measured: 0,
    estimate: 0,
    door: doorOn(pts, front, sign),
  }
}

// closing: all floors stand and the walls go in. frame: still growing. pit: the
// slab on the ground and bars. left: nobody has worked there for years.
const first = 3.9,
  storey = 3.2
export const fenceHeight = 2.2
export const workSites = []

// Regional files hold individual sites. Wait for a yard to come into range
// and leave all other sites queued, including the next one in sight.
export function nextSite(waiting, x, z, reach) {
  const n = waiting.findIndex(site => site.yards.some(yard =>
    yard.pts.some(p => Math.hypot(p.x - x, p.z - z) < reach)))
  return n < 0 ? undefined : waiting.splice(n, 1)[0]
}
export function missingSites(blocks) {
  const known = new Set(blocks.map((b) => b.id))
  workSites.length = 0
  for (const [id, state, planned, built, mast, street, number, parts, fences, open, [g, edge]] of data.sites) {
    if (known.has(id)) continue
    const rings = parts.map((c) => {
      const pts = ring(c),
        ground = pts.map((p) => elevation(p.x, p.z)),
        low = Math.min(...ground),
        high = Math.max(...ground),
        base = high + (state === 'pit' ? 0.55 : 0.2)
      const levels = [base]
      for (let i = 0; i < built; i++) levels.push(base + first + storey * i)
      // On a slope more floors stand below the ground floor on the valley side.
      while (state !== 'pit' && levels[0] - low > storey) levels.unshift(levels[0] - storey)
      return { pts, low, high, levels, sign: outward(pts), top: levels.at(-1) }
    })
    const yards = fences.map((c, k) => {
      const pts = ring(c)
      return { pts, sign: outward(pts), open: [...open[k]].map(Number), gate: k === g ? edge : -1 }
    })
    const top = Math.max(...rings.map((r) => r.top)),
      gate = doorOn(yards[g].pts, edge, yards[g].sign)
    const site = { id, state, planned, built, rings, yards, top, gate }
    if (mast) site.crane = crane(id, ...ring(mast), top, rings, blocks)
    site.profile = {
      ...named(street, number),
      use: 'construction', floors: planned, sign: yards[g].sign, front: edge,
      material: '', roof: 'flat', pin: 0, measured: 0, estimate: 0,
      door: gate,
    }
    workSites.push(site)
  }
  return workSites
}
// The cranes of Yerevan are of the old Soviet kind: the whole mast turns, and the
// arm is parked pointing up. It has to swing over the site and all houses around.
function crane(id, { x, z }, top, rings, blocks) {
  const size = Math.max(...rings.map(({ pts }) => Math.max(...pts.map((p) => Math.hypot(p.x - x, p.z - z))))),
    reach = Math.round(Math.max(25, Math.min(38, size + 6)))
  let level = top + 9.5
  for (let i = 0; i < blocks.length; i++) {
    const { pts, h } = blocks[i]
    if (Math.abs(pts[0].x - x) > 140 || Math.abs(pts[0].z - z) > 140) continue
    let close = false
    for (let k = 0; k < pts.length && !close; k++) close = Math.hypot(pts[k].x - x, pts[k].z - z) < reach + 2
    if (close) level = Math.max(level, Math.max(...pts.map((p) => elevation(p.x, p.z))) + h + 5)
  }
  const ground = elevation(x, z)
  const lot = (id * 0.6180339) % 1
  return { x, z, ground, reach, level: Math.max(level, ground + 24), yaw: lot * Math.PI * 2, tilt: lot * 7 % 1 < 0.75 ? 0.3 + 0.18 * ((lot * 31) % 1) : 0.03 }
}
