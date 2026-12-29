import { ShapeUtils, Vector2 } from 'three'
import { elevation } from './elevation.js'
import { size } from './streets.js'
import { roofShape, lowPlan } from './types/lowPlan.js'
import { sovietPlan, wallRole } from './types/sovietPlan.js'

// Houses as one sees them from far away: the walls of the map, the real height
// and roof, and the same colours that the detailed house gets close by. Windows
// are drawn by the shader in farCity.js, here every wall only learns how many
// floors and bays it has. 24 bytes for a corner.

// What a surface shows. Eight is added for a shop on the ground floor.
export const faces = { plain: 0, flats: 1, stalin: 2, low: 3, tower: 4, sheds: 5, blank: 6 }
export const roofMetal = [0x945340, 0xa46048, 0x816660, 0x75635e, 0x827775, 0x96604c, 0x8c827a]
export const roofFlat = [0x83776d, 0x9b9488, 0x625e5c, 0x837774, 0x7a7270, 0x8e847c]
const bays = [1, 3.3, 3.4, 3.05, 3.1, 5.5, 3.3]
// 128 x 128 tiles fit into the picture that says which of them stand already.
export const tileCode = (i, j) => (i & 127) | ((j & 127) << 7)

export class Faces {
  constructor(x, y, z, room = 4096) {
    Object.assign(this, { x, y, z, count: 0, indices: 0 })
    this.position = new Int16Array(room * 4)
    this.normal = new Int8Array(room * 4)
    this.color = new Uint8Array(room * 4)
    this.wall = new Uint16Array(room * 4)
    this.index = new Uint32Array(room * 2)
  }
  grow() {
    for (const key of ['position', 'normal', 'color', 'wall']) {
      const old = this[key]
      this[key] = new old.constructor(old.length * 2)
      this[key].set(old)
    }
  }
  vertex(x, y, z, nx, ny, nz, tint, seed, u, v, tile, kind, floors) {
    if ((this.count + 1) * 4 > this.position.length) this.grow()
    const k = this.count * 4
    this.position[k] = Math.round((x - this.x) * 10)
    this.position[k + 1] = Math.round((y - this.y) * 10)
    this.position[k + 2] = Math.round((z - this.z) * 10)
    this.normal[k] = Math.round(nx * 127)
    this.normal[k + 1] = Math.round(ny * 127)
    this.normal[k + 2] = Math.round(nz * 127)
    this.normal[k + 3] = Math.min(127, floors)
    this.color[k] = tint >> 16
    this.color[k + 1] = (tint >> 8) & 255
    this.color[k + 2] = tint & 255
    this.color[k + 3] = seed
    this.wall[k] = Math.min(65535, Math.round(u * 100))
    this.wall[k + 1] = Math.min(65535, Math.round(v * 200))
    this.wall[k + 2] = tile
    this.wall[k + 3] = kind
    return this.count++
  }
  triangle(a, b, c) {
    if (this.indices + 3 > this.index.length) {
      const old = this.index
      this.index = new Uint32Array(old.length * 2)
      this.index.set(old)
    }
    this.index[this.indices++] = a
    this.index[this.indices++] = b
    this.index[this.indices++] = c
  }
  // A piece of roof. Always looks up.
  cover(points, tint, house) {
    const [a, b, c] = points
    let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]),
      ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
      nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    const l = Math.hypot(nx, ny, nz)
    if (l < 1e-6) return
    const s = ny < 0 ? -1 / l : 1 / l
    const [first, second, third] = points.map(([x, y, z]) => this.vertex(x, y, z, nx * s, ny * s, nz * s, tint, house.seed, 0, 0, house.tile, house.mark, 1))
    if (ny < 0) this.triangle(first, third, second)
    else this.triangle(first, second, third)
  }
  arrays() {
    return {
      position: this.position.slice(0, this.count * 4),
      normal: this.normal.slice(0, this.count * 4),
      color: this.color.slice(0, this.count * 4),
      wall: this.wall.slice(0, this.count * 4),
      index: this.index.slice(0, this.indices),
    }
  }
}

const area = (pts) => {
  let sum = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      b = pts[(i + 1) % pts.length]
    sum += a.x * b.z - b.x * a.z
  }
  return sum / 2
}
// How much of the skyline a house is. Small ones are left out further away.
export const weight = (b) => Math.abs(area(b.pts)) * b.h

function kindOf(type, style, b) {
  if (type === 'soviet') return faces.flats
  if (type === 'tower') return faces.tower
  if (type === 'low') return faces.low
  if (type === 'stalin' || style.formal) return faces.stalin
  return style.util || b.profile.use === 'industrial' ? faces.sheds : style.floors > 8 ? faces.tower : faces.stalin
}
function deck(b, type, style, id) {
  if (b.upperWing?.towers) return b.upperWing.tint
  const p = b.profile,
    q = p.cascade ?? p.prospect ?? p.campus ?? p.southeast ?? p.plaza ?? p.noragyugh ?? p.aygestan ?? p.core ?? p.downtown ?? p.southwest
  const palette = p.roof === 'flat' || b.h > 20 || p.use === 'commercial' ? roofFlat : roofMetal
  return b.roofSurvey?.[1] ?? b.earlierRoof?.[1] ?? p.roofColor ?? q?.roof ?? (q ? 0x706c65 : palette[id % palette.length])
}

// "sight" is a building that has a model of its own somewhere else. Its plain
// shape is a little smaller, so it hides inside the model when both are there.
export function farHouse(out, b, style, type, sight = false) {
  const { id, profile: p } = b
  const seed = (id * 2654435761) >>> 24,
    tile = tileCode(Math.floor(b.pts[0].x / size), Math.floor(b.pts[0].z / size)),
    // Sixteen marks a sight.
    house = { seed, tile, mark: sight ? 16 : 0 }
  let low = Infinity,
    high = -Infinity,
    cx = 0,
    cz = 0
  for (const q of b.pts) {
    const y = elevation(q.x, q.z)
    low = Math.min(low, y)
    high = Math.max(high, y)
    cx += q.x / b.pts.length
    cz += q.z / b.pts.length
  }
  const pts = sight ? b.pts.map(({ x, z }) => ({ x: cx + (x - cx) * 0.965, z: cz + (z - cz) * 0.965 })) : b.pts
  const h = (b.upperWing ? b.upperWing.base : b.h) - (sight ? Math.min(1, b.h * 0.08) : 0),
    top = high + h,
    foot = low - 1.4
  const { mark } = house
  const kind = kindOf(type, style, b),
    floors = Math.max(1, Math.min(60, b.upperWing?.towers ? b.upperWing.floors : style.floors)),
    storey = h / floors,
    width = bays[kind]
  const wall = style.tint ?? 0xb79a83
  // Houses with a design of their own only share the colour of the walls.
  let flats = type === 'soviet' ? sovietPlan(b, style) : null,
    small = type === 'low' ? lowPlan(b, style) : null
  if (flats?.wall !== wall) flats = null
  if (small?.wall !== wall) small = null
  const ring = (points, outline, y0, y1, tint, holes, rows = 0) => {
    const s = Math.sign(area(points)) * (holes ? -1 : 1) || 1
    for (let k = 0; k < points.length; k++) {
      const a = points[k],
        d = points[(k + 1) % points.length],
        dx = d.x - a.x,
        dz = d.z - a.z,
        l = Math.hypot(dx, dz)
      if (l < 0.3) continue
      const nx = (s * dz) / l,
        nz = (-s * dx) / l
      let face = rows ? faces.tower : kind,
        paint = tint
      if (flats && outline) {
        const { role } = wallRole(b, flats, k)
        if (role === 'end') [face, paint] = [faces.blank, flats.end]
        else if (role === 'step') face = faces.blank
      } else if (small && outline && k !== p.front) paint = small.back // blocks nobody covered
      if (l < width * 0.6) face = faces.blank
      const n = Math.max(1, Math.round(l / width)),
        shop = outline && k === p.front && style.shop && floors > 1 ? 8 : 0,
        v0 = rows || (top - y0) / storey,
        v1 = rows ? 0 : (top - y1) / storey
      const i = out.vertex(a.x, y0, a.z, nx, 0, nz, paint, seed, 0, v0, tile, face + shop + mark, rows || floors)
      out.vertex(d.x, y0, d.z, nx, 0, nz, paint, seed, n, v0, tile, face + shop + mark, rows || floors)
      out.vertex(d.x, y1, d.z, nx, 0, nz, paint, seed, n, v1, tile, face + shop + mark, rows || floors)
      out.vertex(a.x, y1, a.z, nx, 0, nz, paint, seed, 0, v1, tile, face + shop + mark, rows || floors)
      if (s < 0) {
        out.triangle(i, i + 1, i + 2)
        out.triangle(i, i + 2, i + 3)
      } else {
        out.triangle(i, i + 2, i + 1)
        out.triangle(i, i + 3, i + 2)
      }
    }
  }
  ring(pts, true, foot, top, wall)
  if (b.overRoad) {
    const span = b.overRoad
    ring(span.pts, false, span.ceiling, span.top, wall)
    flat(out, span.pts, null, span.top, deck(b, type, style, id), house)
  }
  for (const c of b.courts ?? []) ring(c.pts, false, foot, top, wall, true)

  const survey = !sight && !b.upperWing && (b.roofSurvey ?? b.earlierRoof)
  if (survey) return surveyed(out, survey, pts[0], top, house, wall)
  const shape = b.courts || sight ? { shape: 'flat' } : roofShape(b, style)
  const tint = shape.tint ?? (small && shape.shape !== 'flat' && shape.shape !== 'other' ? small.tin : deck(b, type, style, id))
  if (shape.shape === 'hip' || shape.shape === 'gable') {
    const a = [0, 1, 2, 3].map((i) => pts[(shape.first + i) % 4]),
      peak = top + shape.pitch,
      [l, r] = shape.ends.map((q) => [q.x, peak, q.z]),
      c = a.map((q) => [q.x, top, q.z])
    out.cover([c[0], c[1], r], tint, house)
    out.cover([c[0], r, l], tint, house)
    out.cover([c[2], c[3], l], tint, house)
    out.cover([c[2], l, r], tint, house)
    // The two ends: sloping tin, or a gable of the wall's stone.
    const end = shape.shape === 'hip' ? tint : wall
    out.cover([c[1], c[2], r], end, house)
    out.cover([c[3], c[0], l], end, house)
    return
  }
  if (shape.shape === 'sheet') {
    const v = pts.map((q) => shape.across(q.x, q.z) - shape.ridge)
    for (const side of [-1, 1]) {
      const half = []
      for (let k = 0; k < pts.length; k++) {
        const n = (k + 1) % pts.length
        if (v[k] * side >= 0) half.push(pts[k])
        if (v[k] * v[n] < 0) {
          const t = v[k] / (v[k] - v[n])
          half.push({ x: pts[k].x + (pts[n].x - pts[k].x) * t, z: pts[k].z + (pts[n].z - pts[k].z) * t })
        }
      }
      if (half.length < 3) continue
      const lift = half.map((q) => [q.x, top + Math.max(0, shape.height(shape.across(q.x, q.z))), q.z])
      for (const t of ShapeUtils.triangulateShape(half.map((q) => new Vector2(q.x, q.z)), []))
        out.cover(t.map((i) => lift[i]), tint, house)
    }
    // Gables below the ridge.
    const s = Math.sign(area(pts)) || 1
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k],
        d = pts[(k + 1) % pts.length],
        va = v[k],
        vd = v[(k + 1) % pts.length],
        l = Math.hypot(d.x - a.x, d.z - a.z)
      const y = (q) => top + Math.max(0, shape.height(shape.across(q.x, q.z)))
      const line = [a, d]
      if (va * vd < 0) line.splice(1, 0, { x: a.x + ((d.x - a.x) * va) / (va - vd), z: a.z + ((d.z - a.z) * va) / (va - vd) })
      const nx = (s * (d.z - a.z)) / l,
        nz = (-s * (d.x - a.x)) / l
      if (l < 0.3 || Math.max(...line.map(y)) < top + 0.4) continue
      for (let i = 1; i < line.length; i++) {
        const [e, f] = [line[i - 1], line[i]]
        const c = [[e, top], [f, top], [f, y(f)], [e, y(e)]].map(([q, h]) => out.vertex(q.x, h, q.z, nx, 0, nz, wall, seed, 0, 0, tile, 0, 1))
        for (const [p0, p1, p2] of [[0, 1, 2], [0, 2, 3]]) s < 0 ? out.triangle(c[p0], c[p1], c[p2]) : out.triangle(c[p0], c[p2], c[p1])
      }
    }
    return
  }
  flat(out, pts, b.courts, top, tint, house)
  if (b.upperWing?.towers) {
    for (const t of b.upperWing.towers) {
      const peak = high + t.height
      ring(t.pts, false, top, peak, 0xd2cabd, false, t.levels - b.upperWing.floors)
      flat(out, t.pts, null, peak, t.tint, house)
    }
  } else if (b.upperWing) {
    const up = b.upperWing.pts,
      peak = high + b.h
    ring(up, false, top, peak, 0xd2aa7c)
    flat(out, up, null, peak, b.upperWing.tint, house)
  }
}
function flat(out, pts, courts, y, tint, { seed, tile, mark }) {
  const holes = courts?.map((c) => c.pts) ?? [],
    all = pts.concat(...holes)
  const first = out.count
  const faces = ShapeUtils.triangulateShape(pts.map((q) => new Vector2(q.x, q.z)), holes.map((c) => c.map((q) => new Vector2(q.x, q.z))))
  for (const q of all) out.vertex(q.x, y, q.z, 0, 1, 0, tint, seed, 0, 0, tile, mark, 1)
  for (const [a, b, c] of faces) {
    const up = (all[b].z - all[a].z) * (all[c].x - all[a].x) - (all[b].x - all[a].x) * (all[c].z - all[a].z) > 0
    if (up) out.triangle(first + a, first + b, first + c)
    else out.triangle(first + a, first + c, first + b)
  }
}
// Roofs that were measured from the air, see roofSurvey.js.
function surveyed(out, record, origin, top, house, wall) {
  const [, paint, , xyz, triangles, edges, , , pigments] = record
  const at = (i, base) => [origin.x + xyz[i * 3] / 100, top + (base ? 0 : xyz[i * 3 + 1]) / 100, origin.z + xyz[i * 3 + 2] / 100]
  for (let i = 0; i < triangles.length; i += 3)
    out.cover([at(triangles[i]), at(triangles[i + 1]), at(triangles[i + 2])], pigments[i / 3] ?? paint, house)
  // The rim between wall and roof, seen from both sides.
  for (let i = 0; i < edges.length; i += 2) {
    const a = edges[i],
      b = edges[i + 1]
    if (!xyz[a * 3 + 1] && !xyz[b * 3 + 1]) continue
    const c = [at(a, true), at(b, true), at(b), at(a)],
      dx = c[1][0] - c[0][0],
      dz = c[1][2] - c[0][2],
      l = Math.hypot(dx, dz) || 1
    for (const s of [1, -1]) {
      const n = c.map((q) => out.vertex(...q, (s * dz) / l, 0, (-s * dx) / l, wall, house.seed, 0, 0, house.tile, 0, 1))
      if (s < 0) {
        out.triangle(n[0], n[1], n[2])
        out.triangle(n[0], n[2], n[3])
      } else {
        out.triangle(n[0], n[2], n[1])
        out.triangle(n[0], n[3], n[2])
      }
    }
  }
}
