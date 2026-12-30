// What one sees from the open part of the Yerevan metro, from OpenStreetMap:
//   node tools/metro-yards.mjs <answer of Overpass as a file>
// The question (one, few and slowly), over the box 40.134,44.464,40.169,44.521:
//   way["building"]; way["railway"~"^(rail|disused|abandoned|platform|subway)$"];
//   way["highway"~"^(primary|secondary|tertiary|residential|trunk|primary_link|unclassified)$"];
//   way["natural"="wood"]; way["landuse"~"forest|grass|railway|orchard"]; way["power"="line"]; node["power"="tower"];
//   out tags geom;
// Writes src/metroYards.json: houses beside the line with their outline, houses further away
// as a box each, tracks of the railway, streets, and places where trees have room.
// © OpenStreetMap contributors, ODbL 1.0
import { readFileSync, writeFileSync } from 'node:fs'
import { routes } from '../src/metroLine.js'
import { sideAt } from '../src/metroCourse.js'

const { hypot, round, abs, max, min, atan2, cos, sin, sqrt, PI, floor } = Math
const { elements } = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const place = ({ lon, lat }) => [(lon - 44.515) * 85160 - 6000, (lat - 40.185) * -111040 + 3000]
// The open line: these stretches of the two ways, in metres.
const open = [['main', 5261, 8874], ['shuttle', 9936, 11384]]
const line = open.flatMap(([name, a, b]) => {
  const out = [], { way } = routes[name]
  for (let s = a; s <= b; s += 5) out.push({ ...way.at(min(s, way.length)), side: sideAt(routes[name], s) })
  return out
})
const cells = new Map(), key = (x, z) => floor(x / 100) + ',' + floor(z / 100)
for (const p of line) cells.set(key(p.x, p.z), [...(cells.get(key(p.x, p.z)) ?? []), p])
// Metres to the nearer track of the open line, right up to 1100 m.
function away(x, z) {
  let best = Infinity
  const cx = floor(x / 100), cz = floor(z / 100)
  for (let r = 0; r <= 11 && best > (r - 1) * 100; r++)
    for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (max(abs(i), abs(j)) === r)
      for (const p of cells.get(cx + i + ',' + (cz + j)) ?? []) best = min(best, hypot(p.x - x, p.z - z) - p.side)
  return best
}
const toSegment = (x, z, [a, b], [c, e]) => {
  const l = (c - a) ** 2 + (e - b) ** 2 || 1, t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / l))
  return hypot(a + (c - a) * t - x, b + (e - b) * t - z)
}
// Leaves out points that lie on the way between their neighbours.
function simple(list, off) {
  if (list.length < 3) return list
  let far = 0, at = 0
  for (let i = 1; i < list.length - 1; i++) {
    const d = toSegment(...list[i], list[0], list.at(-1))
    if (d > far) [far, at] = [d, i]
  }
  if (far < off) return [list[0], list.at(-1)]
  return [...simple(list.slice(0, at + 1), off).slice(0, -1), ...simple(list.slice(at), off)]
}
const areaOf = (p) => p.reduce((s, [x, z], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * z }, 0) / 2
// A ring needs two far corners first, or its beginning would never go.
function ring(points) {
  const p = points.slice(0, -1), far = p.reduce((b, q, i) => (hypot(q[0] - p[0][0], q[1] - p[0][1]) > hypot(p[b][0] - p[0][0], p[b][1] - p[0][1]) ? i : b), 0)
  const out = [...simple(p.slice(0, far + 1), 0.35).slice(0, -1), ...simple([...p.slice(far), p[0]], 0.35).slice(0, -1)]
  return areaOf(out) < 0 ? out.reverse() : out
}
// The smallest box round an outline: middle, sides, and the angle of the first side.
function boxed(p) {
  let best = null
  for (let i = 0; i < p.length; i++) {
    const [a, b] = p[i], [c, e] = p[(i + 1) % p.length], t = atan2(e - b, c - a), u = p.map(([x, z]) => x * cos(t) + z * sin(t)), v = p.map(([x, z]) => z * cos(t) - x * sin(t))
    const [u0, u1, v0, v1] = [min(...u), max(...u), min(...v), max(...v)], size = (u1 - u0) * (v1 - v0)
    if (!best || size < best.size) best = { size, w: u1 - u0, d: v1 - v0, t, x: ((u0 + u1) * cos(t) - (v0 + v1) * sin(t)) / 2, z: ((u0 + u1) * sin(t) + (v0 + v1) * cos(t)) / 2 }
  }
  return best
}
const inside = (p, x, z) => {
  let odd = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) odd = !odd
  return odd
}
// 0 not said, 1 family house, 2 flats, 3 industry, 4 garages, 5 shops and offices, 6 school and the like, 7 only a roof
const sorts = { house: 1, detached: 1, semidetached_house: 1, apartments: 2, residential: 2, hotel: 2, industrial: 3, warehouse: 3, transportation: 3, service: 3, garage: 4, garages: 4, retail: 5, commercial: 5, office: 5, head_office: 5, kiosk: 5, school: 6, kindergarten: 6, hospital: 6, government: 6, roof: 7 }
const dm = (v) => round(v * 10)
const packed = (list) => list.flatMap(([x, z], i) => (i ? [dm(x) - dm(list[i - 1][0]), dm(z) - dm(list[i - 1][1])] : [dm(x), dm(z)]))

const near = [], far = [], walls = []
for (const e of elements) {
  const t = e.tags ?? {}
  if (!t.building || !e.geometry || t.building === 'construction') continue
  const g = e.geometry.map(place), p = ring(g), size = abs(areaOf(p))
  if (p.length < 3 || size < 6) continue
  const d = min(...p.map(([x, z]) => away(x, z))), sort = sorts[t.building] ?? 0, levels = round(+t['building:levels'] || 0)
  if (d < 135) {
    near.push([e.id, sort, levels, ...packed(p)])
    walls.push(p)
  } else if (d < 950 && size > (d < 260 ? 25 : d < 500 ? 60 : 110)) {
    const b = boxed(p), k = sqrt(max(0.45, min(1, size / b.size)))
    far.push([round(b.x), round(b.z), round(b.w * k * 2), round(b.d * k * 2), round((((b.t * 180) / PI + 360) % 180)), levels, sort])
    walls.push(p)
  }
}
const lines = (test, reach, off) => elements.filter((e) => e.geometry && test(e.tags ?? {})).flatMap((e) => {
  // Only the pieces that lie near enough.
  const out = [], g = simple(e.geometry.map(place), off)
  let run = []
  for (let i = 0; i < g.length; i++) {
    const near = away(...g[i]) < reach || (i && away((g[i][0] + g[i - 1][0]) / 2, (g[i][1] + g[i - 1][1]) / 2) < reach) || (i + 1 < g.length && away((g[i][0] + g[i + 1][0]) / 2, (g[i][1] + g[i + 1][1]) / 2) < reach)
    if (near) run.push(g[i])
    if ((!near || i === g.length - 1) && run.length > 1) out.push({ t: e.tags, p: run })
    if (!near) run = []
  }
  return out
})
const rails = lines((t) => ['rail', 'disused'].includes(t.railway), 260, 0.25)
const sidings = lines((t) => t.railway === 'subway' && t.service && !t.tunnel, 260, 0.25)
const roads = lines((t) => t.highway, 900, 0.8)
const wide = { trunk: 15, primary: 14, secondary: 11, tertiary: 9, primary_link: 6, residential: 6, unclassified: 6 }
const wires = lines((t) => t.power === 'line', 900, 0.5)
const woods = elements.filter((e) => e.geometry && (e.tags?.natural === 'wood' || ['forest', 'orchard'].includes(e.tags?.landuse))).map((e) => e.geometry.map(place))
const yards = elements.filter((e) => e.geometry && e.tags?.landuse === 'railway').map((e) => e.geometry.map(place))

// Trees and bushes: where nothing else stands. Thick in woods, in groups between houses.
const roll = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v) }
const patch = (x, z) => { const i = floor(x), j = floor(z), u = x - i, v = z - j, s = u * u * (3 - 2 * u), w = v * v * (3 - 2 * v); return (roll(i, j) * (1 - s) + roll(i + 1, j) * s) * (1 - w) + (roll(i, j + 1) * (1 - s) + roll(i + 1, j + 1) * s) * w }
const grid = new Map(), into = (x0, z0, x1, z1, what) => { for (let i = floor(min(x0, x1) / 40); i <= floor(max(x0, x1) / 40); i++) for (let j = floor(min(z0, z1) / 40); j <= floor(max(z0, z1) / 40); j++) { const k = i + ',' + j; grid.has(k) ? grid.get(k).push(what) : grid.set(k, [what]) } }
for (const p of walls) into(min(...p.map((q) => q[0])) - 3, min(...p.map((q) => q[1])) - 3, max(...p.map((q) => q[0])) + 3, max(...p.map((q) => q[1])) + 3, { ring: p, r: 2.6 })
const strip = (p, r) => { for (let i = 1; i < p.length; i++) into(min(p[i][0], p[i - 1][0]) - r, min(p[i][1], p[i - 1][1]) - r, max(p[i][0], p[i - 1][0]) + r, max(p[i][1], p[i - 1][1]) + r, { a: p[i - 1], b: p[i], r }) }
for (const { p } of [...rails, ...sidings]) strip(p, 3.4)
for (const { t, p } of roads) strip(p, wide[t.highway] / 2 + 2)
const free = (x, z) => !(grid.get(floor(x / 40) + ',' + floor(z / 40)) ?? []).some((q) => (q.ring ? inside(q.ring, x, z) || q.ring.some((a, i) => toSegment(x, z, a, q.ring[(i + 1) % q.ring.length]) < q.r) : toSegment(x, z, q.a, q.b) < q.r))
const trees = [], xs = line.map((p) => p.x), zs = line.map((p) => p.z)
for (let x = min(...xs) - 460; x < max(...xs) + 460; x += 7) for (let z = min(...zs) - 460; z < max(...zs) + 460; z += 7) {
  const px = x + roll(x, z) * 6.5, pz = z + roll(z, x) * 6.5, d = away(px, pz)
  if (d > 450 || d < 5.2) continue
  const wood = woods.some((p) => inside(p, px, pz)), yard = yards.some((p) => inside(p, px, pz)), group = patch(px / 38, pz / 38)
  const chance = wood ? 0.6 : yard ? (d < 9 ? 0.2 : 0.02) : (group - 0.38) * (d < 60 ? 1 : d < 140 ? 0.75 : 0.42)
  if (roll(px, pz) > chance || !free(px, pz)) continue
  // Height in half metres: bushes close to the walls of the metro, trees further out.
  trees.push([round(px), round(pz), round((d < 9 ? 1.6 + roll(pz, x) * 2.6 : 3.5 + roll(pz, x) * roll(x, pz) * 9 + (wood ? 3 : 0)) * 2)])
}
const base = (list) => Buffer.from(Int16Array.from(list.flat()).buffer).toString('base64')
const out = {
  credit: '© OpenStreetMap contributors, ODbL 1.0',
  near, far: base(far), trees: base(trees),
  rails: rails.map(({ t, p }) => [t.railway === 'disused' ? 1 : 0, ...packed(p)]),
  sidings: sidings.map(({ p }) => [0, ...packed(p)]),
  roads: roads.map(({ t, p }) => [wide[t.highway], t.bridge ? 1 : 0, ...packed(p)]),
  wires: wires.map(({ p }) => packed(p)),
}
writeFileSync(new URL('../src/metroYards.json', import.meta.url), JSON.stringify(out) + '\n')
console.log('near', near.length, 'far', far.length, 'trees', trees.length, 'rails', rails.length, 'sidings', sidings.length, 'roads', roads.length, 'wires', wires.length, 'yards', yards.length, 'woods', woods.length)
for (const [k, v] of Object.entries(out)) console.log(k, JSON.stringify(v).length)
