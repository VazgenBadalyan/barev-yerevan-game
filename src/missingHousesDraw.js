import * as T from 'three'
import { elevation } from './elevation.js'
import { label, phone, scene, smoothGraphics, textures } from './engine.js'
import { masonry } from './facadeMaterial.js'
import { streets } from './streets.js'
import { fenceHeight, workSites, nextSite } from './missingHouses.js'
import { drawTower, towards } from './missingHousesTower.js'
import { linear } from './panelWriter.js'
import { layout, windowCode } from './wallCode.js'
import { handOver, smallNumbers } from './smallNumbers.js'
import { sights } from './air.js'

// The building sites of missingHouses.js: concrete frames, walls that go in from
// below, tower cranes and fences. Frames and cranes are part of the skyline, so
// they always stand, a few sites in one mesh. Bars, props, scaffold and what lies
// about in the yard are made when somebody comes near, and are given back later.
const paintKind = 21,
  lampKind = 31,
  slabs = 34,
  plaster = 36,
  concrete = 37,
  blockwork = 39,
  sheet = 42,
  board = 43,
  pane = 50
const grey = 0xb5afa4,
  raw = 0xa8a195,
  rust = 0x7d4a30,
  steel = 0x3d4043,
  wood = 0xb88d56
const col = new T.Color()
const chance = (...n) => {
  const v = Math.sin(n.reduce((s, q, i) => s + q * [12.9898, 78.233, 37.719, 11.131][i], 0) % 1e4) * 43758.5453
  return v - Math.floor(v)
}

class Heap {
  pos = []
  nor = []
  uv = []
  ids = []
  colors = []
  index = []
  // Four corners in order round the face. uv in metres, if none are given.
  quad(a, b, c, d, kind, tint, uv) {
    const n = this.ids.length,
      ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2],
      vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx
    const l = Math.hypot(x, y, z)
    if (l < 1e-6) return
    x /= l; y /= l; z /= l
    linear(col, tint)
    const flat = Math.abs(y) > 0.7,
      w = Math.hypot(ux, uz) || 1
    for (const [i, p] of [a, b, c, d].entries()) {
      this.pos.push(p[0], p[1], p[2])
      this.nor.push(x, y, z)
      if (uv) this.uv.push(uv[i][0], uv[i][1])
      else if (flat) this.uv.push(p[0] / 6.9, p[2] / 6.1)
      else this.uv.push((p[0] * ux + p[2] * uz) / w / 6.9, p[1] / 6.1)
      this.ids.push(kind)
      this.colors.push(col.r, col.g, col.b)
    }
    this.index.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  triangle(a, b, c, kind, tint) {
    this.quad(a, b, c, c, kind, tint)
    this.index.length -= 3
  }
  // An upright box. (dx, dz) is the direction of its first side.
  box(x, z, dx, dz, w, d, lo, hi, kind, tint, lid = true) {
    const p = (a, b, y) => [x + dx * a * w * 0.5 - dz * b * d * 0.5, y, z + dz * a * w * 0.5 + dx * b * d * 0.5]
    const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    for (let i = 0; i < 4; i++) {
      const [a, b] = ring[i], [c, e] = ring[(i + 1) % 4]
      this.quad(p(a, b, lo), p(c, e, lo), p(c, e, hi), p(a, b, hi), kind, tint)
    }
    if (lid) this.quad(...ring.map(([a, b]) => p(a, b, hi)), kind, tint)
  }
  // A bar between any two points, two crossed strips. Good for steel and rope.
  bar(a, b, r, tint, kind = paintKind) {
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2],
      l = Math.hypot(x, y, z) || 1,
      w = Math.hypot(x, z)
    const side = w > 0.01 * l ? [(-z / w) * r, 0, (x / w) * r] : [r, 0, 0]
    const up = [(y * side[2] - z * side[1]) / l, (z * side[0] - x * side[2]) / l, (x * side[1] - y * side[0]) / l]
    for (const s of [side, up])
      this.quad(
        [a[0] - s[0], a[1] - s[1], a[2] - s[2]], [b[0] - s[0], b[1] - s[1], b[2] - s[2]],
        [b[0] + s[0], b[1] + s[1], b[2] + s[2]], [a[0] + s[0], a[1] + s[1], a[2] + s[2]], kind, tint)
  }
  finish(material, name) {
    const g = new T.BufferGeometry()
    for (const [key, list, n] of [['position', this.pos, 3], ['normal', this.nor, 3], ['uv', this.uv, 2], ['patchID', this.ids, 1], ['color', this.colors, 3]])
      g.setAttribute(key, new T.Float32BufferAttribute(list, n))
    g.setIndex(this.index)
    g.computeBoundingSphere()
    // As the walls in stonework.js: a phone opens the page anew when the card loses them.
    if (phone) handOver(smallNumbers(g))
    const mesh = new T.Mesh(g, material)
    mesh.name = name
    mesh.castShadow = mesh.receiveShadow = true
    mesh.matrixAutoUpdate = false
    return mesh
  }
}

function edges({ pts, sign }) {
  return pts.map((a, i) => {
    const b = pts[(i + 1) % pts.length],
      w = Math.hypot(b.x - a.x, b.z - a.z),
      x = (b.x - a.x) / w,
      z = (b.z - a.z) / w,
      nx = -sign * z,
      nz = sign * x
    return { a, w, x, z, nx, nz, at: (s, out, y) => [a.x + x * s + nx * out, y, a.z + z * s + nz * out] }
  })
}
const wall = (h, e, from, to, lo, hi, out, kind, tint, uv) =>
  hi > lo + 0.01 && to > from + 0.01 && h.quad(e.at(from, out, lo), e.at(to, out, lo), e.at(to, out, hi), e.at(from, out, hi), kind, tint, uv)
const triangles = (pts) => T.ShapeUtils.triangulateShape(pts.map((p) => new T.Vector2(p.x, p.z)), [])
const inside = (pts, x, z) => {
  let odd = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j]
    if (a.z > z !== b.z > z && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) odd = !odd
  }
  return odd
}
const toEdge = (list, x, z) =>
  Math.min(...list.map((e) => {
    const s = Math.max(0, Math.min(e.w, (x - e.a.x) * e.x + (z - e.a.z) * e.z))
    return Math.hypot(x - e.a.x - e.x * s, z - e.a.z - e.z * s)
  }))
// Points of a grid along the longest wall that lie well inside.
function grid(ring, list, step, margin) {
  const long = list.reduce((a, b) => (b.w > a.w ? b : a)),
    all = ring.pts.map((p) => [(p.x - long.a.x) * long.x + (p.z - long.a.z) * long.z, (p.z - long.a.z) * long.x - (p.x - long.a.x) * long.z]),
    span = [0, 1].map((k) => [Math.min(...all.map((p) => p[k])), Math.max(...all.map((p) => p[k]))])
  const [us, vs] = span.map(([lo, hi]) => {
    const n = Math.max(2, Math.round((hi - lo) / step))
    return Array.from({ length: n - 1 }, (_, i) => lo + ((hi - lo) * (i + 1)) / n)
  })
  const out = []
  for (const u of us) for (const v of vs) {
    const x = long.a.x + long.x * u - long.z * v,
      z = long.a.z + long.z * u + long.x * v
    if (inside(ring.pts, x, z) && toEdge(list, x, z) > margin) out.push({ x, z, free: toEdge(list, x, z) })
  }
  return { list: out, dx: long.x, dz: long.z }
}
const bays = (e) => Math.max(1, Math.round(e.w / 5.2))

// Trampled earth, laid over the pavement. Split where the ground bends.
function earth(h, pts, tint) {
  const lift = 0.1
  const put = (a, b, c, depth) => {
    const sides = [[a, b, c], [b, c, a], [c, a, b]].map(([p, q, r]) => ({ p, q, r, l: Math.hypot(p.x - q.x, p.z - q.z) }))
    const { p, q, r, l } = sides.reduce((m, s) => (s.l > m.l ? s : m))
    const m = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }
    m.y = elevation(m.x, m.z)
    if (depth < 9 && (l > 14 || (l > 2.5 && Math.abs(m.y - (p.y + q.y) / 2) > 0.03))) {
      put(p, m, r, depth + 1)
      put(m, q, r, depth + 1)
    } else h.triangle(...[a, b, c].map((v) => [v.x, v.y + lift, v.z]), plaster, tint)
  }
  const all = pts.map((v) => ({ ...v, y: elevation(v.x, v.z) }))
  for (const t of triangles(pts)) put(...t.map((i) => all[i]), 0)
}

const fencePaint = [0x3b6f5b, 0x47678c, 0x8d918f, 0x3f6a4c, 0x8c8478, 0x56758f]
function fence(h, site) {
  const tint = site.state === 'left' ? 0x857a6c : fencePaint[site.id % fencePaint.length]
  for (const yard of site.yards)
    for (const [k, e] of edges(yard).entries()) {
      if (!yard.open[k]) continue
      const n = Math.max(1, Math.round(e.w / 2.6))
      for (let i = 0; i < n; i++) {
        const [s, t] = [(e.w * i) / n, (e.w * (i + 1)) / n],
          [x, , z] = e.at(s, 0, 0), [u, , v] = e.at(t, 0, 0),
          a = elevation(x, z), b = elevation(u, v),
          // Sheets are never quite as straight as they were drawn.
          lean = (site.state === 'left' ? 0.3 : 0.05) * (chance(site.id, k, i) - 0.5)
        const worn = tint + (chance(site.id, i, k, 3) < 0.2 ? 0x0a0a08 : 0)
        h.quad(e.at(s, 0, a - 0.1), e.at(t, 0, b - 0.1), e.at(t, lean, b + fenceHeight), e.at(s, lean, a + fenceHeight), sheet, worn)
      }
    }
}

const stones = [0xd9cbb0, 0xcdb79a, 0xc4a08c, 0xd8d3c8, 0xb9b3a8, 0xa98f7a]
// One bay of masonry with a hole for the window, or a whole one with glass.
function bay(h, e, from, to, lo, hi, out, kind, tint, hole, glass) {
  const m = (from + to) / 2, w = Math.min(hole.w, to - from - 0.7) / 2, sill = lo + hole.sill, head = Math.min(hi - 0.3, sill + hole.h)
  if (w < 0.35) return wall(h, e, from, to, lo, hi, out, kind, tint)
  wall(h, e, from, to, lo, sill, out, kind, tint)
  wall(h, e, from, to, head, hi, out, kind, tint)
  wall(h, e, from, m - w, sill, head, out, kind, tint)
  wall(h, e, m + w, to, sill, head, out, kind, tint)
  if (!glass) return
  const [l, r, b, t] = layout(pane, 2 * w, head - sill)
  wall(h, e, m - w, m + w, sill, head, out - 0.12, windowCode(pane, 2 * w, head - sill, 0.99), 0x54585a, [[l, b], [r, b], [r, t], [l, t]])
}

function frame(h, site) {
  const { id, state, built, planned } = site,
    closing = state === 'closing',
    left = state === 'left',
    stone = stones[Math.floor(chance(id, 2) * stones.length)],
    body = left ? 0x8d857a : grey
  for (const [n, ring] of site.rings.entries()) {
    const { pts, levels, top, low } = ring,
      list = edges(ring),
      faces = triangles(pts)
    // Slabs. The walls have two sides, so one sheet is floor and ceiling.
    for (const [i, y] of levels.entries()) {
      const last = i === levels.length - 1,
        flat = last ? y : y - 0.27
      for (const t of faces) h.triangle(...t.map((k) => [pts[k].x, flat, pts[k].z]), concrete, last ? 0x9e988d : 0x8f8d89)
      for (const e of list) wall(h, e, 0, e.w, i ? y - 0.28 : low - 0.4, y, 0.02, concrete, body)
    }
    const size = Math.abs(pts.reduce((s, a, i) => s + a.x * pts[(i + 1) % pts.length].z - pts[(i + 1) % pts.length].x * a.z, 0) / 2)
    // Columns. Those of the next floor are often poured already.
    const inner = grid(ring, list, size > 1500 ? 7.4 : 5.6, 2.2)
    const more = (x, z) => (state === 'frame' && built < planned && chance(id, x, z) < 0.6 ? 2.7 : 0)
    if (!closing) for (const p of inner.list) h.box(p.x, p.z, inner.dx, inner.dz, 0.44, 0.44, levels[0], top + more(p.x, p.z), concrete, raw, true)
    for (const [k, e] of list.entries()) {
      const count = bays(e), w = e.w / count
      for (let i = 0; i < count; i++) {
        const [x, , z] = e.at(Math.max(0.36, w * i), -0.36, 0)
        h.box(x, z, e.x, e.z, 0.46, 0.46, levels[0], top + more(x, z), concrete, body, true)
        // Where two neighbours are poured, the beam between them lies as well.
        const [u, , v] = e.at(Math.min(e.w - 0.36, w * (i + 1)), -0.36, 0)
        if (more(x, z) && (i + 1 < count ? more(u, v) : 1)) h.box((x + u) / 2, (z + v) / 2, e.x, e.z, Math.hypot(u - x, v - z) + 0.46, 0.4, top + 2.7, top + 3.05, concrete, body, true)
        for (let f = 0; f < levels.length - 1; f++) {
          const lo = levels[f], hi = levels[f + 1] - 0.28, up = f / Math.max(1, levels.length - 1), r = chance(id, k * 7 + n, i, f)
          const recess = count > 2 && i % 3 === 1 && f > 0,
            hole = f === 0 ? { w: 3.4, h: 2.6, sill: 0.15 } : recess ? { w: 2.6, h: 2.25, sill: 0.1 } : i % 2 ? { w: 2.4, h: 1.6, sill: 0.85 } : { w: 1.7, h: 1.6, sill: 0.85 }
          if (closing) {
            // The stone climbs from below, some walls are further than others.
            const clad = up < 0.35 + 0.75 * chance(id, k, 9) && w > 2
            if (clad && !recess) bay(h, e, w * i, w * (i + 1), lo, levels[f + 1], 0.14, slabs, f ? stone : 0x77716a, hole, r > 0.12)
            else bay(h, e, w * i + 0.1, w * (i + 1) - 0.1, lo, hi, recess ? -1.35 : -0.1, recess && clad ? plaster : blockwork, recess && clad ? 0xd6d0c4 : 0xa9a59d, hole, r > 0.45)
            if (recess) wall(h, e, w * i, w * (i + 1), lo, lo + 1, -0.04, clad ? slabs : blockwork, clad ? stone : 0xa9a59d)
          } else if (r < (left ? 0.3 : f < levels.length - 3 ? 0.93 : f < levels.length - 2 ? 0.5 : 0) && (f || r < 0.6))
            bay(h, e, w * i + 0.1, w * (i + 1) - 0.1, lo, hi, recess ? -1.35 : -0.1, blockwork, left ? 0x968c80 : 0xbdb9b0, hole, false)
        }
      }
      if (closing) wall(h, e, 0, e.w, top, top + 0.95, 0.02, blockwork, 0xa9a59d)
      else if (!left)
        // Orange net round the edge where people work.
        for (let i = 0; i < count; i++) if (chance(id, k, i, 77) < 0.7) wall(h, e, w * i + 0.1, w * (i + 1) - 0.1, top + 0.12, top + 1.06, -0.12, paintKind, 0xc8693a)
    }
    // Stairs and lift go up one floor ahead of the slabs.
    const { crane } = site,
      spots = inner.list.filter((p) => !crane || Math.hypot(p.x - crane.x, p.z - crane.z) > 4.5).sort((a, b) => b.free - a.free)
    if (spots[0]?.free > 3.6) ring.core = spots[0]
    if (ring.core) h.box(ring.core.x, ring.core.z, inner.dx, inner.dz, 5.4, 3.1, levels[0], top + (left ? 0.4 : 3), concrete, left ? 0x857d72 : 0xa39c90)
    if (closing) nets(h, site, list, levels)
  }
}
// Green cloth on the scaffold of the wall towards the gate, a few sheets missing.
export const netEdge = (site, list) =>
  list.filter((e) => e.w > 7).sort((a, b) => rank(site, a) - rank(site, b))[0]
const rank = ({ gate }, e) => Math.hypot(e.a.x + (e.x * e.w) / 2 - gate.x, e.a.z + (e.z * e.w) / 2 - gate.z) - 0.4 * e.w
function nets(h, site, list, levels) {
  const e = netEdge(site, list)
  if (!e) return
  const n = bays(e), w = e.w / n, tint = [0x4c7d5e, 0x5a7f94, 0x8a9a84][site.id % 3]
  for (let i = 0; i < n; i++)
    for (let f = 1; f < levels.length - 1; f++) {
      if (chance(site.id, i, f, 31) < 0.34 + (f / levels.length) * 0.2) continue
      wall(h, e, w * i + 0.04, w * (i + 1) - 0.04, levels[f] + 0.1, levels[f + 1] + 0.06, 1.24, plaster, tint)
    }
}

function pit(h, site) {
  for (const ring of site.rings) {
    const { pts, top, low } = ring, list = edges(ring)
    for (const t of triangles(pts)) h.triangle(...t.map((k) => [pts[k].x, top, pts[k].z]), concrete, 0xa39d92)
    for (const [k, e] of list.entries()) {
      wall(h, e, 0, e.w, low - 0.4, top, 0.02, concrete, grey)
      // The first walls of the cellar.
      if (chance(site.id, k, 4) < 0.5) {
        const s = e.w * 0.08, t = e.w * (0.35 + 0.5 * chance(site.id, k))
        for (const out of [-0.4, -0.72]) wall(h, e, s, t, top, top + 1.5, out, concrete, raw)
        h.quad(e.at(s, -0.4, top + 1.5), e.at(t, -0.4, top + 1.5), e.at(t, -0.72, top + 1.5), e.at(s, -0.72, top + 1.5), concrete, raw)
      }
    }
    for (const p of grid(ring, list, 5.6, 1.6).list) if (chance(site.id, p.x, p.z) < 0.35) h.box(p.x, p.z, list[0].x, list[0].z, 0.46, 0.46, top, top + 2.6, concrete, raw)
  }
}

function crane(h, { id, state, crane: c, top }) {
  const tint = [0xc98a24, 0xcfa032, 0xb9b3a2, 0xc77a2c][id % 4],
    { x, z, ground, reach, level, tilt } = c,
    dx = Math.cos(c.yaw), dz = Math.sin(c.yaw), r = 0.78
  // Along the arm, across it, up.
  const at = (u, v, y) => [x + dx * u - dz * v, y, z + dz * u + dx * v]
  const legs = [[-r, -r], [r, -r], [r, r], [-r, r]]
  // Lattice between four corners that run from one height to the next.
  const lattice = (corner, steps, thin, sides = 4) => {
    for (let i = 0; i < steps; i++)
      for (let k = 0; k < sides; k++) {
        const [a, b] = i % 2 ? [k, (k + 1) % 4] : [(k + 1) % 4, k],
          p = corner(a, i / steps), q = corner(b, (i + 1) / steps)
        h.quad(p, [p[0], p[1] + thin, p[2]], [q[0], q[1] + thin, q[2]], q, paintKind, tint)
      }
  }
  const post = (k, t) => at(legs[k][0], legs[k][1], ground + (level - ground) * t)
  for (const k of [0, 1, 2, 3]) h.bar(post(k, 0), post(k, 1), 0.1, tint)
  lattice(post, Math.round((level - ground) / 1.8), 0.13)
  // The turning foot with its ballast. In a finished frame nobody sees it.
  h.box(x, z, dx, dz, 5.2, 3.4, ground - 0.5, ground + 0.9, paintKind, 0x6b6257)
  if (state === 'pit') for (let i = 0; i < 4; i++) h.box(...at(-2, 0, 0).filter((_, k) => k !== 1), dx, dz, 1.1, 3, ground + 0.95 + i * 0.85, ground + 1.75 + i * 0.85, concrete, 0x9a948a)
  // The head, and behind it the short horn that leads the ropes down again.
  const tip = level + 7.4, horn = at(-2.7, 0, level + 1.1)
  const head = (k, t) => at(legs[k][0] * (1 - 0.86 * t), legs[k][1] * (1 - 0.86 * t), level + 7.4 * t)
  for (const k of [0, 1, 2, 3]) h.bar(head(k, 0), head(k, 1), 0.08, tint)
  lattice(head, 4, 0.11)
  for (const v of [-0.7, 0.7]) h.bar(at(-0.7, v, level), horn, 0.09, tint)
  h.bar(at(0, 0, tip), horn, 0.03, steel)
  h.box(horn[0], horn[2], dx, dz, 0.5, 0.7, horn[1] - 0.25, horn[1] + 0.25, paintKind, steel)
  for (const v of [-0.22, 0, 0.22]) h.bar(at(-2.8, v, horn[1]), at(-2.6, v, ground + 4), 0.018, 0x26282a)
  // The arm, a box of four bars that gets thin at the end.
  const cos = Math.cos(tilt), sin = Math.sin(tilt), from = 0.9
  const arm = (k, t) => {
    const s = from + (reach - from) * t, wide = 0.62 * (1 - 0.35 * Math.max(0, t * 5 - 4)), high = k > 1 ? 1.15 * Math.min(1, 0.35 + t * 9, 0.35 + (1 - t) * 9) : 0
    return at(s * cos - high * sin, k === 1 || k === 2 ? wide : -wide, level + 0.2 + s * sin + high * cos)
  }
  for (const k of [0, 1, 2, 3]) {
    let last = arm(k, 0)
    for (const t of [0.08, 0.92, 1]) {
      const p = arm(k, t)
      h.bar(last, p, 0.07, tint)
      last = p
    }
  }
  lattice(arm, Math.round(reach / 1.5), 0.1)
  h.bar(at(0, 0, tip), arm(3, 0.55), 0.035, steel)
  h.bar(arm(3, 0.55), arm(3, 0.98), 0.02, steel)
  // The cabin hangs beside the mast under the arm.
  const cab = at(1.1, 1.65, 0)
  h.box(cab[0], cab[2], dx, dz, 1.7, 1.45, level - 2.5, level - 0.25, paintKind, id % 3 ? 0xc9a13a : 0xd2cfc4)
  h.quad(at(1.98, 1.05, level - 1.8), at(1.98, 2.28, level - 1.8), at(1.98, 2.28, level - 0.55), at(1.98, 1.05, level - 0.55), paintKind, 0x2a3840)
  // Nothing hangs on the hook after work.
  const out = 0.3 + 0.3 * chance(id, 8), a = arm(0, out), b = arm(1, out), p = [(a[0] + b[0]) / 2, a[1] - 0.15, (a[2] + b[2]) / 2],
    hook = Math.max(top + 3.4, Math.min(p[1] - 3, p[1] - 4 - 5 * chance(id, 9)))
  h.box(p[0], p[2], dx, dz, 1.2, 1.3, p[1] - 0.2, p[1] + 0.1, paintKind, 0x8c3a22)
  for (const v of [-0.14, 0.14]) h.bar([p[0] - dz * v, p[1], p[2] + dx * v], [p[0] - dz * v, hook, p[2] + dx * v], 0.018, 0x26282a)
  h.box(p[0], p[2], dx, dz, 0.3, 0.55, hook - 0.7, hook, paintKind, 0xb5502a)
  h.bar([p[0], hook - 0.7, p[2]], [p[0], hook - 1.1, p[2]], 0.06, steel)
  for (const [q, y] of [[at(0, 0, 0), tip], [arm(3, 1), arm(3, 1)[1]]]) h.box(q[0], q[2], dx, dz, 0.3, 0.3, y, y + 0.32, lampKind, 0xff2a16)
}

export function drawSite(h, site) {
  for (const { pts } of site.yards) earth(h, pts, site.state === 'left' ? 0x9d9170 : 0xa08c70)
  fence(h, site)
  if (site.state === 'pit') pit(h, site)
  else frame(h, site)
  if (site.crane) crane(h, site)
}

// ---- what one sees from the pavement ----
function posts(h, site) {
  for (const yard of site.yards)
    for (const [k, e] of edges(yard).entries()) {
      if (!yard.open[k]) continue
      const n = Math.max(1, Math.round(e.w / 2.6)), gate = k === yard.gate ? Math.floor(n / 2) : -1
      for (let i = 0; i <= n; i++) {
        const s = (e.w * i) / n, [x, , z] = e.at(s, 0.07, 0), y = elevation(x, z)
        h.box(x, z, e.x, e.z, 0.07, 0.07, y - 0.1, y + fenceHeight + 0.06, paintKind, 0x54575a)
        if (i === n) continue
        const t = (e.w * (i + 1)) / n, [u, , v] = e.at(t, 0, 0), b = elevation(u, v)
        for (const up of [0.34, 1.86]) h.quad(e.at(s, 0.06, y + up), e.at(t, 0.06, b + up), e.at(t, 0.06, b + up + 0.06), e.at(s, 0.06, y + up + 0.06), paintKind, 0x54575a)
        if (i === gate) {
          // Two leaves in a frame, a chain in the middle.
          const [lo, hi] = [Math.min(y, b), Math.max(y, b)]
          for (const m of [s + 0.1, (s + t) / 2 - 0.05, (s + t) / 2 + 0.05, t - 0.1]) {
            const [p, , q] = e.at(m, 0.12, 0)
            h.box(p, q, e.x, e.z, 0.08, 0.08, lo - 0.05, hi + fenceHeight + 0.22, paintKind, 0x2f3234)
          }
          h.quad(e.at(s, 0.13, hi + 2.3), e.at(t, 0.13, hi + 2.3), e.at(t, 0.13, hi + 2.42), e.at(s, 0.13, hi + 2.42), paintKind, 0x2f3234)
          const m = (s + t) / 2, l = e.at(m, 0.2, 0)
          h.box(l[0], l[2], e.x, e.z, 0.2, 0.1, hi + 2.46, hi + 2.62, lampKind, 0xffd9a0)
        }
      }
    }
}
// Bars that wait for the next pour, props under the youngest slab, hand rails.
function steelwork(h, site) {
  const { id, state } = site
  for (const ring of site.rings) {
    const list = edges(ring), { levels, top } = ring
    const spots = []
    for (const e of list) for (let i = 0, n = bays(e); i < n; i++) spots.push(e.at(Math.max(0.36, (e.w * i) / n), -0.36, 0))
    if (state === 'pit') spots.push(...grid(ring, list, 5.6, 1.6).list.map((p) => [p.x, 0, p.z]))
    else if (state === 'frame') spots.push(...grid(ring, list, 5.6, 2.2).list.map((p) => [p.x, 0, p.z]))
    if (state !== 'closing')
      for (const [x, , z] of spots.slice(0, 90))
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const X = x + a * 0.16, Z = z + b * 0.16, bend = 0.05 * (chance(id, X, Z) - 0.5)
          h.bar([X, top - 0.1, Z], [X + bend, top + 3.5 + 0.3 * chance(id, Z, X), Z + bend], 0.014, rust)
        }
    for (const [k, e] of list.entries()) {
      const n = bays(e), w = e.w / n
      if (state === 'frame')
        for (let i = 0; i < n; i++) {
          // Boards and props under the last ceiling.
          const lo = levels.at(-2), hi = top - 0.28
          wall(h, e, w * i + 0.3, w * (i + 1) - 0.3, hi - 0.16, hi - 0.02, -0.7, board, wood)
          for (const s of [0.25, 0.5, 0.75]) h.bar(e.at(w * (i + s), -0.7, lo), e.at(w * (i + s), -0.7, hi - 0.16), 0.035, i % 2 ? 0xb5432f : 0x8c8f90)
          for (let f = Math.max(1, Math.floor(levels.length * 0.4)); f < levels.length - 1; f++)
            if (chance(id, k * 7, i, f) > 0.3)
              for (const up of [0.55, 1.05]) h.bar(e.at(w * i, -0.05, levels[f] + up), e.at(w * (i + 1), -0.05, levels[f] + up), 0.03, 0xb98b4e)
        }
    }
    if (state === 'closing') scaffold(h, site, list, levels)
  }
}
function scaffold(h, site, list, levels) {
  const e = netEdge(site, list)
  if (!e) return
  const n = Math.round(e.w / 2.4), w = e.w / n, top = levels.at(-1) + 1
  for (let i = 0; i <= n; i++)
    for (const out of [0.45, 1.16]) {
      const [x, , z] = e.at(w * i, out, 0)
      h.bar([x, elevation(x, z), z], [x, top, z], 0.026, 0x9aa0a2)
    }
  for (let f = 0; f < levels.length; f++)
    for (const y of [levels[f] - 0.35, levels[f] + 1.35]) {
      const [x, , z] = e.at(e.w / 2, 0.8, 0)
      if (y > top || y < elevation(x, z) + 1.5) continue
      h.quad(e.at(0, 0.45, y), e.at(e.w, 0.45, y), e.at(e.w, 1.14, y), e.at(0, 1.14, y), board, wood)
      wall(h, e, 0, e.w, y - 0.04, y + 0.12, 1.15, board, 0xa77f4c)
      h.bar(e.at(0, 1.16, y + 0.95), e.at(e.w, 1.16, y + 0.95), 0.022, 0x9aa0a2)
    }
  for (let i = 0; i + 2 <= n; i += 4) h.bar(e.at(w * i, 1.2, levels[0]), e.at(w * (i + 2), 1.2, Math.min(top, levels[0] + 6)), 0.022, 0xb5432f)
}
// Pallets, sand, a cabin. Only where there is room between fence and house.
function yardThings(h, site) {
  const { id } = site, taken = site.crane ? [{ x: site.crane.x, z: site.crane.z, r: 3.6 }] : []
  const walls = site.rings.map((r) => ({ r, list: edges(r) }))
  const wish = [['cabin', 3.4], ['sand', 2.1], ['pallet', 1.15], ['sheets', 1.5], ['pallet', 1.15], ['mixer', 1.2], ['sand', 1.7], ['pallet', 1.15]]
  if (site.state === 'left') wish.splice(0, 9, ['sand', 1.8], ['sheets', 1.5])
  if (site.state === 'pit') wish.unshift(['digger', 4])
  for (const yard of site.yards) {
    const list = edges(yard), spots = grid(yard, list, 1.7, 1.1).list
    spots.sort((a, b) => chance(id, a.x, a.z) - chance(id, b.x, b.z))
    for (const [k, [what, r]] of wish.entries()) {
      const onSlab = site.state === 'pit'
      const spot = spots.find((p) => p.free > r + 0.2 && taken.every((t) => Math.hypot(t.x - p.x, t.z - p.z) > t.r + r) &&
        walls.every((w) => (inside(w.r.pts, p.x, p.z) ? onSlab && toEdge(w.list, p.x, p.z) > r + 0.8 : toEdge(w.list, p.x, p.z) > r + 0.1)))
      if (!spot) continue
      taken.push({ ...spot, r })
      const ring = walls.find((w) => inside(w.r.pts, spot.x, spot.z))?.r,
        y = ring ? ring.top : elevation(spot.x, spot.z) + 0.1,
        near = list.reduce((a, b) => (toEdge([b], spot.x, spot.z) < toEdge([a], spot.x, spot.z) ? b : a))
      things[what](h, spot.x, spot.z, near.x, near.z, y, chance(id, k, 5), r)
    }
  }
}
const things = {
  cabin(h, x, z, dx, dz, y, c) {
    const tint = c < 0.5 ? 0xd4d6d2 : 0x4b6c8f, at = (u, v, up) => [x + dx * u - dz * v, y + up, z + dz * u + dx * v]
    h.box(x, z, dx, dz, 5.4, 2.4, y + 0.15, y + 2.65, sheet, tint)
    h.box(x, z, dx, dz, 5.6, 2.6, y + 2.65, y + 2.76, paintKind, 0x6d7173)
    for (const v of [-1.23, 1.23]) {
      h.quad(at(-1.9, v, 1.05), at(-0.5, v, 1.05), at(-0.5, v, 2), at(-1.9, v, 2), paintKind, 0x33424b)
      h.quad(at(0.7, v, 0.2), at(1.6, v, 0.2), at(1.6, v, 2.2), at(0.7, v, 2.2), paintKind, 0x565b5d)
    }
  },
  sand(h, x, z, dx, dz, y, c, r) {
    const tint = c < 0.5 ? 0xb39a72 : 0x8f8b84, n = 9, top = [x + 0.2 * r, y + r * 0.62, z]
    const foot = (i) => {
      const a = (i / n) * Math.PI * 2, s = r * (0.86 + 0.18 * chance(c, i % n))
      return [x + Math.cos(a) * s, y - 0.12, z + Math.sin(a) * s]
    }
    for (let i = 0; i < n; i++) h.triangle(foot(i), foot(i + 1), top, plaster, tint)
  },
  pallet(h, x, z, dx, dz, y, c) {
    h.box(x, z, dx, dz, 1.2, 1, y, y + 0.14, board, wood)
    const tall = 0.8 + 0.4 * Math.floor(c * 3)
    h.box(x, z, dx, dz, 1.16, 0.96, y + 0.14, y + 0.14 + tall, blockwork, 0xb5b0a7)
  },
  sheets(h, x, z, dx, dz, y) {
    h.box(x, z, dx, dz, 2.5, 1.25, y, y + 0.5, board, 0xc49a5e)
    for (let i = 0; i < 9; i++) {
      const v = 0.8 + i * 0.045, at = (u) => [x + dx * u - dz * v, y + 0.05 + (i % 3) * 0.03, z + dz * u + dx * v]
      h.bar(at(-2.3), at(2.4), 0.014, rust)
    }
  },
  mixer(h, x, z, dx, dz, y) {
    h.box(x, z, dx, dz, 0.9, 0.7, y + 0.1, y + 0.62, paintKind, 0xc9761f)
    h.box(x, z, dx, dz, 0.72, 0.72, y + 0.62, y + 1.35, paintKind, 0x8c8f90)
    for (const u of [-0.5, 0.5]) h.bar([x + dx * u, y, z + dz * u], [x + dx * u, y + 0.7, z + dz * u], 0.05, steel)
  },
  digger(h, x, z, dx, dz, y) {
    const at = (u, v, up) => [x + dx * u - dz * v, y + up, z + dz * u + dx * v], tint = 0xd49a1c
    for (const v of [-1.05, 1.05]) {
      const p = at(0, v, 0)
      h.box(p[0], p[2], dx, dz, 3.6, 0.56, y, y + 0.8, paintKind, steel)
    }
    h.box(x, z, dx, dz, 3.1, 2.5, y + 0.95, y + 1.95, paintKind, tint)
    const cab = at(0.75, 0.62, 0)
    h.box(cab[0], cab[2], dx, dz, 1.4, 1.1, y + 1.95, y + 3, paintKind, 0x2d3a41)
    h.box(cab[0], cab[2], dx, dz, 1.5, 1.2, y + 3, y + 3.12, paintKind, tint)
    // Boom, stick and bucket at rest.
    for (const [a, b, r] of [[at(1.3, -0.4, 1.6), at(4.2, -0.4, 4.2), 0.24], [at(4.1, -0.4, 4.3), at(5.4, -0.4, 1.3), 0.17]]) h.bar(a, b, r, tint)
    const b = at(5.2, -0.4, 0)
    h.box(b[0], b[2], dx, dz, 0.8, 1, y + 0.3, y + 1.2, paintKind, steel)
  },
}

export function drawClose(h, site) {
  posts(h, site)
  steelwork(h, site)
  yardThings(h, site)
}

let words
// One board beside the gate, the words that stand on every site.
function board2(site) {
  words ??= [label('ՇԻՆՀՐԱՊԱՐԱԿ', '#e3b040', '#30261b', 4), label('ՄՈՒՏՔՆ ԱՐԳԵԼՎՈՒՄ Է', '#41392e', '#fff0d5', 7)]
  const group = new T.Group(), yard = site.yards.find((y) => y.gate >= 0), e = edges(yard)[yard.gate],
    n = Math.max(1, Math.round(e.w / 2.6)), w = e.w / n, k = Math.floor(n / 2)
  for (const [j, m] of words.entries()) {
    const wide = Math.min(2, w - 0.5), p = new T.Mesh(new T.PlaneGeometry(wide, wide / [4, 7][j]), m),
      [x, , z] = e.at(w * (k + (n > 1 ? (k + 1 < n ? 1.5 : -0.5) : 0.5)), 0.15, 0)
    p.position.set(x, elevation(x, z) + [1.5, 1.02][j], z)
    p.rotation.y = Math.atan2(e.nx, e.nz)
    p.receiveShadow = true
    p.updateMatrix()
    p.matrixAutoUpdate = false
    group.add(p)
  }
  return group
}

// The haze of the game swallows everything at 2.5 km. The real tower is seen well from
// the Cascade and from Tsitsernakaberd, so the air before it is thinner.
function clearer(material) {
  const compile = material.onBeforeCompile
  material.onBeforeCompile = (s) => {
    compile(s)
    s.vertexShader = s.vertexShader.replace(
      '#include <fog_vertex>',
      '#include <fog_vertex>\n#ifdef USE_FOG\nvFogWay*=.55;\n#endif',
    )
  }
  return material
}

// A node the renderer asks before every picture, as yardLife.js does it. Until the
// pictures of the walls are there it waits, then it makes one part in a frame.
const levels = (site) => site.yards.flatMap(({ pts }) => pts.map((p) => elevation(p.x, p.z)))
class Sites extends T.Object3D {
  constructor() {
    super()
    this.name = 'Building sites'
    this.isLOD = this.autoUpdate = true
    this.matrixAutoUpdate = false
    this.near = new Map()
    this.rough = []
  }
  // A phone builds the sites when they come into view. All of them at once, across the
  // whole city, were too much for it right after the opening.
  inView(x, z) {
    const reach = Math.min(sights.reach, 1700) + 150
    return nextSite(this.waiting, x, z, reach)
  }
  update(camera) {
    // From the Cascade the cranes show far beyond the streets that are loaded, so all
    // of them stay, whatever the region.
    const sites = streets?.cues?.works ?? workSites
    if (!textures.republic || !sites.length) return
    this.waiting ??= [...sites]
    if (!this.tower) {
      this.material = masonry(1)
      const h = new Heap()
      drawTower(h)
      this.tower = h.finish(clearer(masonry(1)), 'Television tower')
      this.tower.castShadow = this.tower.receiveShadow = false
      this.tower.userData.distant = true // perfDraw.js leaves out what the haze hides
      this.add(this.tower)
      return
    }
    const e = camera.matrixWorld.elements
    towards(this.tower.matrix, e[12], e[13], e[14])
    this.tower.matrixWorld.copy(this.tower.matrix)
    const next = phone ? this.inView(e[12], e[14]) : this.waiting.pop()
    const known = (site) => streets.resident?.(site.gate.x, site.gate.z) ?? true
    const shell = (site) => {
      const h = new Heap()
      drawSite(h, site)
      const mesh = h.finish(this.material, 'Building site shell ' + site.id)
      this.add(mesh)
      // In the outer city the ground is a rough one until the street is here.
      if (!known(site)) this.rough.push([site, mesh, levels(site)])
    }
    if (next) return shell(next)
    const late = this.rough.findIndex(([site]) => known(site))
    if (late >= 0) {
      const [[site, mesh, before]] = this.rough.splice(late, 1)
      if (levels(site).every((y, i) => Math.abs(y - before[i]) < 0.05)) return
      this.remove(mesh)
      mesh.geometry.dispose()
      return shell(site)
    }
    const reach = phone ? 70 : smoothGraphics ? 100 : 170
    let made = false
    for (const site of sites) {
      const c = site.rings[0].pts[0], r = (site.radius ??= Math.max(...site.yards.flatMap((y) => y.pts.map((p) => Math.hypot(p.x - c.x, p.z - c.z))))),
        d = Math.hypot(e[12] - c.x, e[14] - c.z) - r,
        there = this.near.get(site.id)
      if (!there && !made && d < reach) {
        made = true
        const h = new Heap()
        drawClose(h, site)
        const mesh = h.finish(this.material, 'Building site ' + site.id)
        mesh.add(board2(site))
        this.add(mesh)
        this.near.set(site.id, mesh)
      } else if (there && d > reach + 70) {
        there.geometry.dispose()
        for (const p of there.children[0].children) p.geometry.dispose()
        this.remove(there)
        this.near.delete(site.id)
      }
    }
  }
}
scene.add(new Sites())
