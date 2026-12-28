// Gives streets their pavements back. The map draws lanes 3.4 to 3.6 m wide and not
// always in the middle, so in places the kerb touches a wall. This works out where a
// street can move over by up to a metre, or have lanes of 2.95 m, and saves it for
// makeNetwork(). Run it again after a change to the map: node tools/road-room.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { makeNetwork, east, south } from '../src/streets.js'
import { raisedRoad } from '../src/gorgePlan.js'
import { vertexKey, roadKey } from '../src/roadRoom.js'

const routes = JSON.parse(readFileSync(new URL('../src/busRoutes.json', import.meta.url)))
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const wanted = 2.2, farthest = 1
// Bus routes follow the points of the map exactly, so those stay where they are.
const made = makeNetwork(structuredClone(data), null)
// So do the streets around visits that were measured by hand (metres from the origin).
const places = [[-51, 634], [-843, -620], [-248, 1127], [1091, 89], [320, 2323], [-641, -307], [671, 2057], [-1234, 450], [85, 1712], [1154, 1125]]
// Walks to courtyards and doors start at the kerb, so their streets stay too.
const walks = Object.keys(JSON.parse(readFileSync(new URL('../src/courtPaths.json', import.meta.url)))).map((key) => key.split(',').slice(1).map((v) => v / 10))
const doors = new Set(JSON.parse(readFileSync(new URL('../src/charentsDoors.json', import.meta.url))).map(([id]) => id))
const fixed = new Set(routes.flatMap((r) => r.path.map(([x, z]) => vertexKey({ x: east + x, z: south + z }))))
const roadsOf = (map) => {
  const found = new Set()
  for (let i = -100; i < 60; i++) for (let j = -60; j < 100; j++)
    for (const f of map.features(i, j)) if (f.type === 'road') found.add(f)
  return [...found]
}
// Metres between the kerb and the first wall, on both sides, every two metres.
export function margins(map, road) {
  const sides = [[], []]
  for (let k = 1; k < road.pts.length; k++) {
    const a = road.pts[k - 1], b = road.pts[k], l = Math.hypot(b.x - a.x, b.z - a.z)
    if (l < 5) continue
    const nx = (b.x - a.x) / l, nz = (b.z - a.z) / l
    for (let s = 2.5; s < l - 2; s += 2) for (const [n, side] of [-1, 1].entries()) {
      let w = 0
      for (; w < 6; w += 0.25) {
        const o = side * (road.w / 2 + w)
        if (map.solid(a.x + nx * s - nz * o, a.z + nz * s + nx * o)) break
      }
      sides[n].push(w)
    }
  }
  return sides
}
const low = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length * 0.04)] ?? 6
const tight = (map, roads) => roads.reduce((n, r) => n + margins(map, r).flat().filter((w) => w < 1.5).length * 2, 0)
const eligible = (r) => r.en && r.w >= 6.5 && r.en !== 'Republic Square' && !raisedRoad(r) && !/bridge/i.test(r.en)

const before = made, first = roadsOf(before).filter(eligible)
console.log(first.length, 'streets,', tight(before, first), 'm of kerb with less than 1.5 m of pavement')
// The same roads in the same order in every round, because only the numbers change.
const keys = new Map(first.map((r) => [r.pts[0].id + ',' + r.pts.at(-1).id + ',' + r.pts.length, roadKey(r.pts)]))
const settled = new Set()
for (const b of before.blocks) if (doors.has(b.id)) walks.push([b.pts[0].x - east, b.pts[0].z - south])
for (const r of first) r.pts.forEach((p, i) => {
  const ends = [r.pts[i - 1], p, r.pts[i + 1]].filter(Boolean)
  for (const [x, z] of r.en === 'Nalbandyan Street' ? places : [...places, ...walks]) for (let k = 1; k < ends.length; k++) {
    const a = ends[k - 1], b = ends[k], u = b.x - a.x, v = b.z - a.z
    const t = Math.max(0, Math.min(1, ((east + x - a.x) * u + (south + z - a.z) * v) / (u * u + v * v || 1)))
    if (Math.hypot(a.x + u * t - east - x, a.z + v * t - south - z) < 60) {
      fixed.add(vertexKey(p))
      settled.add(roadKey(r.pts))
    }
  }
})
const ids = new Map(first.flatMap((r) => r.pts.map((p) => [p.id, vertexKey(p)])))
let room = { widths: {}, shifts: {} }, best = Infinity, kept = room
for (let round = 0; round < 6; round++) {
  const map = makeNetwork(structuredClone(data), room)
  const roads = roadsOf(map).filter(eligible), now = tight(map, roads)
  console.log('round', round, Object.keys(room.widths).length, 'slimmer,', Object.keys(room.shifts).length, 'points moved,', now, 'm left')
  if (now < best) (best = now), (kept = room)
  const widths = { ...room.widths }, moves = new Map()
  for (const r of roads) {
    const name = keys.get(r.pts[0].id + ',' + r.pts.at(-1).id + ',' + r.pts.length)
    if (!name) continue
    const m = r.marking, slots = Number(m.left === 1) + Number(m.right === 1)
    const least = Math.max(m.count * 2.95 + slots * 1.98, r.w >= 9 ? 9 : r.w >= 7 ? 7 : 6.5)
    const whole = margins(map, r).map(low), poor = Math.min(...whole)
    const slim = Math.min(Math.max(0, r.w - least), 2 * (wanted - poor), round ? 9 : 2 * Math.max(0, wanted - (whole[0] + whole[1]) / 2))
    if (slim >= 0.1 && !settled.has(name)) widths[name] = +(r.w - slim).toFixed(1)
    r.pts.forEach((p, i) => {
      // Only the stretches that meet here have a say.
      const near = { ...r, pts: r.pts.slice(Math.max(0, i - 1), i + 2) }
      const [left, right] = margins(map, near).map(low)
      const a = near.pts[0], b = near.pts.at(-1), l = Math.hypot(b.x - a.x, b.z - a.z) || 1
      // Slimmer lanes come first. Only a kerb that is still at the wall moves the street.
      const need = round > 0 && Math.min(left, right) < 0.9
      const over = need ? Math.min((Math.max(left, right) - Math.min(left, right)) / 2, 1.3 - Math.min(left, right)) * (left < right ? 1 : -1) : 0
      const list = moves.get(p.id) ?? []
      list.push([(-(b.z - a.z) / l) * over, ((b.x - a.x) / l) * over])
      moves.set(p.id, list)
    })
  }
  const shifts = { ...room.shifts }
  for (const [id, list] of moves) {
    const key = ids.get(id), busy = list.filter((q) => q[0] || q[1])
    if (!key || !busy.length || fixed.has(key)) continue
    const old = shifts[key] ?? [0, 0]
    let x = old[0] + (busy.reduce((n, q) => n + q[0], 0) / busy.length) * 0.7, z = old[1] + (busy.reduce((n, q) => n + q[1], 0) / busy.length) * 0.7
    const far = Math.hypot(x, z)
    if (far > farthest) (x *= farthest / far), (z *= farthest / far)
    if (far > 0.05) shifts[key] = [+x.toFixed(2), +z.toFixed(2)]
  }
  room = { widths, shifts }
}
room = kept
writeFileSync(new URL('../src/roadRoom.json', import.meta.url), JSON.stringify(room))
