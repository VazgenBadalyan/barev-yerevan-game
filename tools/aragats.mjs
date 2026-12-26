// Rebuilds public/map/aragats.json, the shape of Mount Aragats and its lake.
//
//   node tools/aragats.mjs <folder with N39E043, N39E044, N40E043 and N40E044 .hgt.gz> <overpass.json>
//
// Heights: Mapzen Skadi tiles, the source of the hills in Yerevan. The lake, the
// jeep track and the places around it: OpenStreetMap, © its contributors, ODbL.
// The query for the second file is at the end of this file.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { join } from 'node:path'

const [folder, places] = process.argv.slice(2)
if (!folder || !places) throw new Error('Usage: node tools/aragats.mjs <hgt folder> <overpass.json>')

// Metres east and south of the car park by Lake Kari.
export const origin = [44.1836, 40.473]
const east = 84715, south = -111040
const local = (lon, lat) => [(lon - origin[0]) * east, (lat - origin[1]) * south]
const round = (n) => Math.round(n * 10) / 10

const tiles = {}
function sample(row, col) {
  // Whole seconds of arc from 39°N 43°E.
  const lat = Math.floor(row / 3600), lon = Math.floor(col / 3600)
  const name = 'N' + (39 + lat) + 'E0' + (43 + lon)
  tiles[name] ??= gunzipSync(readFileSync(join(folder, name + '.hgt.gz')))
  const h = tiles[name].readInt16BE(((3600 - (row - lat * 3600)) * 3601 + col - lon * 3600) * 2)
  if (h < 0) throw new Error('No height at ' + name)
  return h
}
const spline = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
function height(x, z) {
  const u = (x / east + origin[0] - 43) * 3600, v = (z / south + origin[1] - 39) * 3600
  const i = Math.floor(u), j = Math.floor(v)
  const rows = [-1, 0, 1, 2].map((k) => spline(...[-1, 0, 1, 2].map((n) => sample(j + k, i + n)), u - i))
  return spline(...rows, v - j)
}
// Average over a cell, so that a coarse grid does not pick single stones.
function mean(x, z, cell) {
  if (cell < 60) return height(x, z)
  // The far country keeps its peaks, so Ararat does not lose its tip.
  const reach = cell > 500 ? cell / 9 : cell / 4
  let sum = 0
  for (let i = -1.5; i < 2; i++) for (let j = -1.5; j < 2; j++) sum += height(x + i * reach, z + j * reach)
  return sum / 16
}
function grid(x0, z0, x1, z1, cell) {
  const rows = []
  for (let z = z0; z <= z1; z += cell) {
    const row = []
    let last = 0
    // Each number is the step from its neighbour, in decimetres.
    for (let x = x0; x <= x1; x += cell) {
      const h = Math.round(mean(x, z, cell) * 10)
      row.push(h - last)
      last = h
    }
    rows.push(row)
  }
  return { x0, z0, cell, rows }
}

const { elements } = JSON.parse(readFileSync(places))
const way = (id) => {
  const found = elements.find((e) => e.id === id)
  if (!found) throw new Error('Missing way ' + id)
  return found.geometry.map((p) => local(p.lon, p.lat))
}
const flat = (points) => points.flatMap(([x, z]) => [round(x), round(z)])

// The shortest drive from the car park to the top of the southern peak.
const graph = new Map()
for (const e of elements) {
  if (e.type !== 'way' || !/^(track|service|tertiary)$/.test(e.tags?.highway)) continue
  e.geometry.forEach((p, i) => {
    for (const q of [e.geometry[i - 1], e.geometry[i + 1]]) {
      if (!q) continue
      const key = p.lon + ',' + p.lat, a = local(p.lon, p.lat), b = local(q.lon, q.lat)
      if (!graph.has(key)) graph.set(key, { at: a, next: [] })
      graph.get(key).next.push([q.lon + ',' + q.lat, Math.hypot(a[0] - b[0], a[1] - b[1])])
    }
  })
}
const nearest = ([x, z], keys = [...graph.keys()]) =>
  keys.reduce((best, k) => {
    const d = (key) => Math.hypot(graph.get(key).at[0] - x, graph.get(key).at[1] - z)
    return d(k) < d(best) ? k : best
  })
const from = nearest([0, 0]), cost = new Map([[from, 0]]), back = new Map(), open = new Set([from])
while (open.size) {
  const k = [...open].reduce((a, b) => (cost.get(a) < cost.get(b) ? a : b))
  open.delete(k)
  for (const [n, d] of graph.get(k).next) {
    if (cost.get(k) + d >= (cost.get(n) ?? Infinity)) continue
    cost.set(n, cost.get(k) + d)
    back.set(n, k)
    open.add(n)
  }
}
const summit = local(44.1831881, 40.5056166)
const track = []
for (let k = nearest(summit, [...cost.keys()]); k; k = back.get(k)) track.unshift(graph.get(k).at)

const road = way(225803326).filter(([x, z]) => Math.hypot(x, z) < 1500)
const buildings = elements
  .filter((e) => e.type === 'way' && e.tags?.building && e.geometry)
  .map((e) => ({
    id: e.id,
    kind: e.tags.building,
    ...(e.tags['building:levels'] && { floors: Number(e.tags['building:levels']) }),
    ...(e.tags['monitoring:weather'] && { weather: true }),
    ring: flat(way(e.id)),
  }))
const point = (id) => {
  const e = elements.find((q) => q.id === id)
  return local(e.lon, e.lat).map(round)
}
const data = {
  credit: '© OpenStreetMap contributors, ODbL 1.0. Terrain: Mapzen Skadi, SRTM courtesy of the U.S. Geological Survey',
  origin,
  near: grid(-2600, -6600, 2800, 1400, 25),
  middle: grid(-8200, -12300, 8200, 8300, 100),
  far: grid(-40000, -24000, 44800, 104800, 800),
  lake: flat(way(40819878)),
  track: flat(track),
  road: flat(road),
  buildings,
  summits: { south: point(1362023751), east: point(1362023747), west: point(2478953684), north: point(2264359074) },
  cross: point(4361651064),
  dragonStone: point(3622600246),
}
const out = new URL('../public/map/aragats.json', import.meta.url)
// One row to a line keeps later changes readable.
writeFileSync(out, JSON.stringify(data).replaceAll('],[', '],\n[') + '\n')
console.log('track', Math.round(cost.get(nearest(summit, [...cost.keys()]))), 'm,', track.length, 'points,', buildings.length, 'buildings')

/* Overpass query:
[out:json];
(way(around:1500,40.4713,44.1819)[building];way(around:2500,40.4713,44.1819)[natural=water];
 way(around:2500,40.4713,44.1819)[highway];node(around:2500,40.4713,44.1819)[historic];
 node(40.44,44.10,40.56,44.28)[natural=peak];);
out tags geom;
*/
