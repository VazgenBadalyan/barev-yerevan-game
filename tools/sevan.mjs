// Rebuilds public/map/sevan.json: the land around the frozen inlet of Lake Sevan.
//
//   node tools/sevan.mjs <folder with N40E044.hgt.gz and N40E045.hgt.gz> <overpass.json>
//
// Heights: Mapzen Skadi tiles on AWS (as for Yerevan and Aragats), SRTM data courtesy of
// the U.S. Geological Survey. Shore, islands, roads, houses, woods and masts:
// OpenStreetMap, © its contributors, ODbL.
//
// Three things go into the file:
//   near       heights around the inlet, 25 m apart in the middle and 50 m further out
//   lines      the shore and what stands on the land
//   round      everything further away than 2.9 km as one picture all the way round, seen
//              from the ice: how much sun, how much snow, how far. The mountains across the
//              lake are 14 to 23 km away, so two steps to the side change nothing in it.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { join } from 'node:path'
import sharp from 'sharp'

const [folder, places] = process.argv.slice(2)
if (!folder || !places) throw new Error('Usage: node tools/sevan.mjs <hgt folder> <overpass.json>')
const { PI, sin, cos, hypot, min, max, floor, round, sqrt, exp, log, abs, atan2 } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

// The middle of the ice, and the level of the lake in the winter of 2026.
const origin = [45.046, 40.4955], level = 1900.5, east = 84650, south = -111040
const local = ({ lon, lat }) => [(lon - origin[0]) * east, (lat - origin[1]) * south]
const files = ['N40E044', 'N40E045'].map((n) => gunzipSync(readFileSync(join(folder, n + '.hgt.gz'))))
const raw = (r, c) => {
  const e = c >= 3600 ? 1 : 0, h = files[e].readInt16BE(((3600 - r) * 3601 + c - e * 3600) * 2)
  return h < 0 ? level : h
}
// The survey counts whole metres. A soft brush over neighbours takes the steps out.
const kept = new Map()
function even(r, c) {
  const key = r * 8192 + c
  let v = kept.get(key)
  if (v === undefined) {
    let sum = 0, all = 0
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const w = exp(-(i * i + j * j) / 1.7)
      sum += raw(clamp(r + j, 0, 3600), clamp(c + i, 0, 7200)) * w
      all += w
    }
    kept.set(key, (v = sum / all))
  }
  return v
}
function height(x, z) {
  const u = clamp((x / east + origin[0] - 44) * 3600, 0, 7199.9), v = clamp((z / south + origin[1] - 40) * 3600, 0, 3599.9)
  const i = floor(u), j = floor(v), a = u - i, b = v - j
  return (even(j, i) * (1 - a) + even(j, i + 1) * a) * (1 - b) + (even(j + 1, i) * (1 - a) + even(j + 1, i + 1) * a) * b
}
const near = ({ half, cell }) => {
  const n = (2 * half) / cell + 1, rows = []
  for (let j = 0; j < n; j++) {
    let last = 0
    rows.push(Array.from({ length: n }, (_, i) => {
      const h = round((height(-half + i * cell, -half + j * cell) - level) * 5), step = h - last
      last = h
      return step
    }))
  }
  return { x0: -half, z0: -half, cell, unit: 0.2, rows }
}

// The picture all the way round.
const wide = 4096, tall = 80, fine = 2, from = 2900, foot = -0.0026
const sunYaw = (146 * PI) / 180, sunUp = (21 * PI) / 180
const sun = [sin(sunYaw) * cos(sunUp), sin(sunUp), -cos(sunYaw) * cos(sunUp)]
const drop = (d) => (d * d * 0.87) / 12742000
const eye = level + 1.6
const seen = (x, z) => max(level, height(x, z))
function look(x, z, d) {
  const e = 34, l = seen(x - e, z), r = seen(x + e, z), a = seen(x, z - e), b = seen(x, z + e), h = seen(x, z)
  const nx = (l - r) / (2 * e), nz = (a - b) / (2 * e), n = hypot(nx, 1, nz)
  let light = max(0, (nx * sun[0] + sun[1] + nz * sun[2]) / n)
  // Does another ridge stand in the sun?
  let open = 1
  for (let s = 60; s < 2600; s *= 1.28) {
    const over = seen(x + (sun[0] / cos(sunUp)) * s, z + (sun[2] / cos(sunUp)) * s) - h - s * Math.tan(sunUp)
    open = min(open, 1 - smooth(-6, 14, over))
  }
  // Snow stays in the hollows and high up. Steep ribs and slopes to the sun lose it.
  const w = 90, hollow = (seen(x - w, z) + seen(x + w, z) + seen(x, z - w) + seen(x, z + w)) / 4 - h
  const steep = hypot(nx, nz), towards = (nx * sun[0] + nz * sun[2]) / cos(sunUp)
  const snow = 0.52 + smooth(2000, 2420, h) * 0.5 - (1 - smooth(1902, 2060, h)) * 0.16 + hollow * 0.034 - smooth(0.42, 0.8, steep) * 0.28 - towards * 0.42
  return [light * open, h <= level + 0.3 ? -1 : clamp(snow), d]
}
const W = wide * fine, skyline = [], ridge = []
const sums = new Float32Array(wide * tall * 4)
for (let k = 0; k < W; k++) {
  const a = ((k + 0.5) / W) * 2 * PI, sx = sin(a), sz = -cos(a)
  // First how high the line of the mountains stands here, then what fills each row.
  const steps = []
  let top = -1, far = from
  for (let d = from; d < 52000; d += max(12, d * 0.0016)) {
    const t = (seen(sx * d, sz * d) - eye - drop(d)) / d
    if (t > top) { steps.push([d, top, t]); top = t; far = d }
  }
  const high = max(top, foot + 0.0003)
  if (k % fine === 0) skyline.push(0), ridge.push(0)
  skyline[skyline.length - 1] += high / fine
  ridge[ridge.length - 1] = max(ridge.at(-1), far)
  let s = 0
  for (let j = 0; j < tall * fine; j++) {
    const t = foot + ((j + 0.5) / (tall * fine)) * (high - foot)
    while (s < steps.length - 1 && steps[s][2] < t) s++
    const [d, lo, hi] = steps[s], back = d - max(12, d * 0.0016), at = s ? back + (d - back) * clamp((t - lo) / (hi - lo || 1)) : d
    const [light, snow, away] = look(sx * at, sz * at, at), q = (floor(j / fine) * wide + floor(k / fine)) * 4
    sums[q] += light
    if (snow >= 0) { sums[q + 1] += snow; sums[q + 3] += 1 }
    sums[q + 2] += log(away / 2500) / log(24)
  }
}
// Three grey strips one over the other: sun, snow, distance. Row 0 is the foot.
const strips = Buffer.alloc(wide * tall * 3), many = fine * fine
for (let j = 0; j < tall; j++) for (let i = 0; i < wide; i++) {
  const q = (j * wide + i) * 4, land = sums[q + 3]
  strips[j * wide + i] = clamp(sums[q] / many) * 255
  strips[(tall + j) * wide + i] = land ? 40 + (sums[q + 1] / land) * 215 : 0
  strips[(2 * tall + j) * wide + i] = clamp(sums[q + 2] / many) * 255
}
const webp = await sharp(strips, { raw: { width: wide, height: tall * 3, channels: 1 } }).webp({ quality: 80, effort: 6 }).toBuffer()
const steps = (list) => { let last = 0; return list.map((v) => { const s = v - last; last = v; return s }) }

// What OpenStreetMap knows about the place.
const data = JSON.parse(readFileSync(places)).elements
const inside = ([x, z], r) => abs(x) < r && abs(z) < r
const flat = (line) => line.flatMap(([x, z]) => [round(x), round(z)])
const lake = data.find((e) => e.outer)
const point = (q) => (Array.isArray(q) ? local({ lon: q[0], lat: q[1] }) : local(q))
// The big lake, cut off at a box around us.
function cut(ring, axis, side, at) {
  const out = [], good = (p) => (p[axis] - at) * side <= 0
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length], a = good(p), b = good(q)
    if (a) out.push(p)
    if (a !== b) { const t = (at - p[axis]) / (q[axis] - p[axis]); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) }
  })
  return out
}
let shore = lake.outer.map((r) => r.map(point)).sort((a, b) => b.length - a.length)[0]
const edge = 3600
for (const axis of [0, 1]) for (const side of [-1, 1]) shore = cut(shore, axis, side, side * edge)
const islands = lake.islands.map((i) => i.geometry.map(point)).filter((i) => i.some((p) => inside(p, 3000)))
const ways = data.filter((e) => e.type === 'way' && e.geometry && !e.outer).map((e) => ({ tags: e.tags ?? {}, line: e.geometry.filter(Boolean).map(point), id: e.id }))
const box = (line) => {
  // The house as a box along its longest wall.
  let best = 0, turn = 0
  for (let i = 0; i + 1 < line.length; i++) { const dx = line[i + 1][0] - line[i][0], dz = line[i + 1][1] - line[i][1], l = hypot(dx, dz); if (l > best) { best = l; turn = atan2(-dz, dx) } }
  const c = cos(turn), s = sin(turn), us = line.map(([x, z]) => x * c - z * s), vs = line.map(([x, z]) => x * s + z * c)
  const u = (min(...us) + max(...us)) / 2, v = (min(...vs) + max(...vs)) / 2
  return [round(u * c + v * s), round(-u * s + v * c), round(max(...us) - min(...us)), round(max(...vs) - min(...vs)), round(turn * 100)]
}
const kinds = { trunk: 5, primary: 5, secondary: 4, tertiary: 3, residential: 2, unclassified: 2, living_street: 2, service: 2, track: 1 }
const out = {
  about: 'Heights: Mapzen Skadi, SRTM courtesy of the U.S. Geological Survey. Lines: © OpenStreetMap contributors, ODbL. Made by tools/sevan.mjs',
  origin, level,
  near: [near({ half: 1000, cell: 25 }), near({ half: 3000, cell: 50 })],
  shore: flat(shore),
  islands: islands.map(flat),
  roads: ways.filter((w) => kinds[w.tags.highway] && w.line.some((p) => inside(p, 2000))).map((w) => [kinds[w.tags.highway], ...flat(w.line.filter((p) => inside(p, 3400)))]).filter((w) => w.length > 4),
  houses: ways.filter((w) => w.tags.building && inside(w.line[0], 2600)).map((w) => box(w.line)),
  woods: ways.filter((w) => w.tags.natural === 'wood' && w.line.some((p) => inside(p, 3000))).map((w) => flat(w.line)),
  scrub: ways.filter((w) => ['scrub', 'wetland'].includes(w.tags.natural) && w.line.some((p) => inside(p, 1600))).map((w) => flat(w.line)),
  masts: data.filter((e) => e.type === 'node' && e.tags?.power === 'tower').map((e) => local(e)).filter((p) => inside(p, 3000)).flatMap((p) => p.map(round)),
  round: { wide, tall, foot, skyline: steps(skyline.map((t) => round(t * 1e5))), ridge: ridge.filter((_, i) => i % 8 === 0).map((d) => round(d / 100)), webp: webp.toString('base64') },
}
const text = JSON.stringify(out)
writeFileSync(new URL('../public/map/sevan.json', import.meta.url), text)
for (const [k, v] of Object.entries(out)) console.log(k, JSON.stringify(v).length)
console.log('picture', webp.length, 'all', text.length)
if (process.argv[4]) await sharp(strips, { raw: { width: wide, height: tall * 3, channels: 1 } }).png().toFile(process.argv[4])
