import { streets, distance, insidePolygon } from './streets.js'
import { daylight } from './squareShow.js'
import { winter } from './season.js'
import { waters } from './waterPlaces.js'
import { cityAround } from './sound.js'

// Tells the sound of the city what is around the player: streets, trees, water and
// cars. The slow things are looked at a few times a second, one at a time.
export const canopy = { tiles: null }
const reach = 42, tile = 144
const around = [[0, 0], [48, 0], [-48, 0], [0, 48], [0, -48], [90, 90], [-90, -90]]

export function treesNear(tiles, p) {
  const out = []
  for (let i = Math.floor((p.x - reach) / tile); i <= Math.floor((p.x + reach) / tile); i++)
    for (let j = Math.floor((p.z - reach) / tile); j <= Math.floor((p.z + reach) / tile); j++)
      for (const t of tiles?.get(i * 2000 + j)?.wood ?? []) if (Math.abs(t[0] - p.x) < reach && Math.abs(t[1] - p.z) < reach) out.push(t)
  return out
}

// The fountains are off in winter. The drinking springs run all year.
export const watersNear = (p, cold = winter.value) =>
  waters.filter((q) => !(cold && q.kind === 'fountain') && Math.abs(q.x - p.x) < 95 && Math.abs(q.z - p.z) < 95 && Math.abs((q.y ?? p.y) - p.y) < 40)

// How green it is around the player, from 0 to 1, and where the green lies. Only the
// parks and gardens of the map count; a row of trees along a street does not.
export function greenery(net, p, reach = 48, step = 12) {
  const lawns = new Set()
  for (let i = Math.floor((p.x - reach) / tile); i <= Math.floor((p.x + reach) / tile); i++)
    for (let j = Math.floor((p.z - reach) / tile); j <= Math.floor((p.z + reach) / tile); j++)
      for (const f of net.features(i, j)) if (f.type === 'park' && f.w === 1) lawns.add(f)
  let all = 0, green = 0, x = 0, z = 0
  for (let u = -reach; u <= reach; u += step)
    for (let v = -reach; v <= reach; v += step) {
      const d = Math.hypot(u, v)
      if (d > reach) continue
      const weight = 1 / (1 + (d / 24) ** 2)
      all += weight
      for (const f of lawns) if (insidePolygon(f.pts, p.x + u, p.z + v)) { green += weight; x += u * weight; z += v * weight; break }
    }
  return { share: green / all, x: green ? p.x + x / green : p.x, z: green ? p.z + z / green : p.z }
}

export function cityEars(cars, play = cityAround) {
  const view = { p: { x: 0, y: 0, z: 0 }, ahead: { x: 0, z: 1 }, cars: cars.fleet, trees: [], green: { share: 0, x: 0, z: 0 }, roads: [], waters: [], hour: 12, winter: false, high: 0, own: null, inside: false, talking: false }
  const seen = around.map(() => null)
  let turn = 0, wait = 0
  return (dt, p, camera, { driving, car, inside, talking }) => {
    view.p.x = p.x
    view.p.y = p.y
    view.p.z = p.z
    const e = camera.matrixWorld.elements
    view.ahead.x = -e[8]
    view.ahead.z = -e[10]
    view.own = driving && car ? { car } : null
    view.inside = inside
    view.talking = talking
    if ((wait -= dt) < 0) {
      wait = 0.09
      const k = turn++ % (around.length + 1)
      if (k < around.length) {
        const [x, z] = around[k], q = streets.nearest(p.x + x, p.z + z)
        seen[k] = q && { edge: q.edge, d: distance(q, p), w: q.edge.street.w }
        const edges = new Map()
        for (const s of seen) if (s && s.d < (edges.get(s.edge.street)?.d ?? Infinity)) edges.set(s.edge.street, s)
        view.roads = [...edges.values()]
      } else {
        view.trees = treesNear(canopy.tiles, p)
        view.green = greenery(streets, p)
        view.waters = watersNear(p)
      }
      view.hour = daylight.minutes / 60
      view.winter = !!winter.value
      view.high = p.y - 6
    }
    play(dt, view)
  }
}
