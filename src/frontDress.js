import { Color } from 'three'
import { isStone, isWindow } from './wallCode.js'
import { frontLook } from './frontLook.js'
import { balconies, barRows, ink } from './frontIron.js'
import { repaint, tintOf } from './oldTints.js'
import { tierOf } from './frontCells.js'
import { fillGaps } from './frontGaps.js'
import { apart } from './frontDepth.js'

// The hand made fronts put every window on the wall like a sticker. Their layout is
// good, so it stays: this runs around each of these drawings and works on what they
// left in the wall mesh. The wall is cut open where the glass is, the glass goes
// back by the thickness of a stone and the cut gets its four sides and a sill.
// Then the wall gets what a house of its kind has: another stone on the ground
// floor, belts, corner stones, a cornice.
const near = 0.03
const isPane = (kind) => (isWindow(kind) && kind !== 53 && kind !== 54) || (kind >= 12 && kind < 21)
// Paint, stone and the special surfaces 25 to 30: all that glass can lie on.
const solid = (kind) => (kind >= 21 && kind < 31) || isStone(kind)
let busy = false
// A block of houses has a hundred thousand pieces, and none is needed after its wall
// is done: the same objects are used again for the next wall.
const store = { boxes: [], quads: [], b: 0, q: 0 }
function piece() {
  const o = (store.quads[store.q++] ??= {})
  o.n = o.l = o.r = o.lo = o.hi = o.z = o.back = o.kind = 0
  o.gone = o.frame = false
  o.inside = o.hole = o.held = null
  return o
}
function chest(x, y, z, w, h, d, color, roll) {
  const o = (store.boxes[store.b++] ??= {})
  o.x = x
  o.y = y
  o.z = z
  o.w = w
  o.h = h
  o.d = d
  o.color = color
  o.roll = roll
  o.gone = o.rail = false
  o.way = o.panel = null
  return o
}

export function dress(f, add, house, draw) {
  const notes = f.b?.notes,
    base = notes?.base
  if (busy || !base || base.f !== f || !f.b.writer) return draw(add)
  busy = true
  store.b = store.q = 0
  const boxes = [],
    list = add && ((x, y, z, w, h, d, color, roll = 0) => void boxes.push(chest(x, y, z, w, h, d, color, roll)))
  let answer
  try {
    answer = draw(list, true)
  } finally {
    busy = false
  }
  if (answer !== false) {
    const look = work(f, house, base, boxes)
    if (look && boxes.length) balconies(f, new Pen(f, f.b.writer), house, look, boxes, base.lo + 0.7)
  }
  // The notes point at pieces that have moved.
  for (const o of notes.pieces) o.f = null
  for (const o of notes.panes) o.f = null
  notes.old = false
  thin(f, base, boxes)
  apart(f, base.at)
  for (const o of boxes) if (!o.gone) add(o.x, o.y, o.z, o.w, o.h, o.d, o.color, o.roll)
  forget()
  return answer
}
// The pieces are kept, but not what they point at. Otherwise the windows of a wall
// that is long done would look alive to the browser and wait for a big clean-up.
function forget() {
  for (let i = 0; i < store.q; i++) {
    const o = store.quads[i]
    if (o.inside !== null) o.inside = null
    if (o.hole !== null) o.hole = null
    if (o.held !== null) o.held = null
  }
  for (let i = 0; i < store.b; i++) if (store.boxes[i].panel !== null) store.boxes[i].panel = null
}

// Bars of rails and grilles, thin boards. As a box each costs twelve triangles, and
// ten of them nobody can see: a surface as wide as the bar is enough. Bars that
// stand one behind the other are the side of a balcony and turn that way.
const thick = 0.092
const spot = (o) => Math.round(o.x * 40) * 4096 + Math.round(o.y * 8)
// Along which way a thin box runs. "f" is a board flat to the wall, "s" one on edge.
function run(o) {
  const slim = o.w < thick,
    low = o.h < thick,
    flat = o.d < thick
  if (slim) return low ? 'z' : flat ? 'y' : o.roll ? null : 's'
  return flat ? (low ? 'x' : 'f') : null
}
function thin(f, base, boxes) {
  const deep = new Map(),
    bars = []
  for (const o of boxes) {
    if (o.gone || o.z > 1.7 || o.y + o.h / 2 > base.hi + 0.3 || !(o.way = run(o))) continue
    bars.push(o)
    if (o.way !== 'y') continue
    const k = spot(o)
    deep.set(k, (deep.get(k) ?? 0) + 1)
  }
  if (!bars.length) return
  const pen = new Pen(f, f.b.writer)
  for (const o of bars) {
    const { x, y, z, w, h, d, roll, way } = o,
      c = ink(o.color),
      front = z + d / 2
    o.gone = true
    if (way === 's' || way === 'z' || (way === 'y' && !roll && deep.get(spot(o)) > 2)) {
      pen.cheek(x, y - h / 2, y + h / 2, z - d / 2, front, 21, c, 0.9)
      if (way !== 'y' && w > 0.05) pen.shelf(x - w / 2, x + w / 2, y + h / 2, z - d / 2, front, 21, c)
    } else if (roll) {
      const a = Math.cos(roll),
        b = Math.sin(roll),
        long = w > h
      const X = long ? a * w : -b * h,
        Y = long ? b * w : a * h,
        t = Math.min(w, h)
      if (Math.abs(Y) > 0.25 * Math.abs(X) && t < thick) {
        const u = Math.min(0.15, t / Math.max(0.3, Math.abs(Y) / Math.hypot(X, Y))) / 2,
          s = Y > 0 ? 1 : -1
        pen.quad([[x - (s * X) / 2 - u, y - (s * Y) / 2, front], [x - (s * X) / 2 + u, y - (s * Y) / 2, front], [x + (s * X) / 2 + u, y + (s * Y) / 2, front], [x + (s * X) / 2 - u, y + (s * Y) / 2, front]], 21, c)
      } else {
        const p = (i, j) => [x + (i * w * a - j * h * b) / 2, y + (i * w * b + j * h * a) / 2, front]
        pen.quad([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], 21, c)
      }
    } else {
      pen.face(x - w / 2, x + w / 2, y - h / 2, y + h / 2, front, 21, c)
      // The hand rail and the edge of a board have a top.
      if (w > 0.3 && d > 0.03 && z > 0.3) pen.shelf(x - w / 2, x + w / 2, y + h / 2, z - d / 2, front, 21, c)
    }
  }
}
// The plan of a district knows the floors from a view from the air. Where a photo or
// the map of today (src/houseFacts) has given the house another height, five floors
// would be squeezed into two: then the number of the address record counts.
export function floorsOf(q, p, tall) {
  if (!p?.floors || p.floors === q.floors || tall / p.floors < 2.2) return q
  return { ...q, floors: p.floors }
}
// The ten files of the districts all have the same arguments.
export function dressWall(draw, [plan, p, k, f, add, sign, top, base, grade, occupied]) {
  const q = floorsOf(plan, p, top - base)
  const house = { id: q.id, front: k === q.front, floors: q.floors, grade }
  return dress(f, add, house, (list) => draw(q, p, k, f, list, sign, top, base, grade, occupied))
}

// Every quad of this wall, seen from the pavement: x along the wall, z towards us.
export function read(f, from) {
  const { pos, ids, count } = f.b.writer,
    { X, Z, cos, sin } = f,
    flats = [],
    bent = []
  for (let n = from; n < count; n += 4) {
    const i = n * 3
    const ax = pos[i] - X,
      az = pos[i + 2] - Z,
      bx = pos[i + 3] - X,
      bz = pos[i + 5] - Z,
      cx = pos[i + 6] - X,
      cz = pos[i + 8] - Z,
      dx = pos[i + 9] - X,
      dz = pos[i + 11] - Z
    const l = ax * cos - az * sin,
      r = bx * cos - bz * sin,
      r2 = cx * cos - cz * sin,
      l2 = dx * cos - dz * sin
    const z = ax * sin + az * cos,
      z1 = bx * sin + bz * cos,
      z2 = cx * sin + cz * cos,
      z3 = dx * sin + dz * cos
    const lo = pos[i + 1],
      hi = pos[i + 7]
    const o = piece()
    o.n = n
    o.l = l
    o.r = r
    o.lo = lo
    o.hi = hi
    o.z = z
    o.kind = Math.floor(ids[n])
    if (
      r > l &&
      hi > lo &&
      Math.abs(l - l2) + Math.abs(r - r2) + Math.abs(z - z1) + Math.abs(z - z2) + Math.abs(z - z3) < 0.002 &&
      Math.abs(pos[i + 4] - lo) + Math.abs(pos[i + 10] - hi) < 0.002
    )
      flats.push(o)
    else {
      o.l = Math.min(l, r, l2, r2)
      o.r = Math.max(l, r, l2, r2)
      o.lo = Math.min(lo, hi, pos[i + 4], pos[i + 10])
      o.hi = Math.max(lo, hi, pos[i + 4], pos[i + 10])
      o.z = Math.max(z, z1, z2, z3)
      o.back = Math.min(z, z1, z2, z3)
      bent.push(o)
    }
  }
  return { flats, bent }
}

// The colour of iron, not of wood, plastic or stone.
const dim = (hex) => (hex >> 16) + ((hex >> 8) & 255) + (hex & 255) < 270
const holds = (a, b, e) => a.l <= b.l + e && a.r >= b.r - e && a.lo <= b.lo + e && a.hi >= b.hi - e
const meets = (a, b, e) => a.l < b.r - e && a.r > b.l + e && a.lo < b.hi - e && a.hi > b.lo + e
const area = (o) => (o.r - o.l) * (o.hi - o.lo)

// For things sorted by their left edge: where to begin when only those between two
// places of the wall matter. The loop ends at the first one that starts too far right.
class Row {
  constructor(list, half) {
    this.list = list
    this.begin = null
    if (list.length < 6) return
    const n = Math.ceil(2 * half) + 2,
      begin = new Array(n + 1).fill(list.length)
    for (let i = list.length - 1; i >= 0; i--) {
      const a = Math.max(0, Math.floor(list[i].l - 0.5 + half)),
        b = Math.min(n - 1, Math.floor(list[i].r + 0.5 + half))
      for (let c = a; c <= b; c++) begin[c] = i
    }
    for (let c = n - 1; c >= 0; c--) begin[c] = Math.min(begin[c], begin[c + 1])
    this.begin = begin
    this.half = half
    this.n = n
  }
  from(l) {
    return this.begin === null ? 0 : this.begin[Math.max(0, Math.min(this.n, Math.floor(l + this.half)))]
  }
}
// Which pieces belong to one window, and which rectangle of the wall it takes.
function openings(pen, wall, flats, bent) {
  const { f } = pen
  const half = f.width / 2
  const panes = flats.filter(
    (o) =>
      isPane(o.kind) &&
      o.z > 0.02 &&
      o.z < 0.175 &&
      o.r - o.l > 0.32 &&
      o.hi - o.lo > 0.32 &&
      o.l > -half + 0.05 &&
      o.r < half - 0.05 &&
      o.hi < wall.hi - 0.12,
  )
  if (!panes.length) return []
  panes.sort((a, b) => a.l - b.l)
  const row = new Row(panes, half)
  const frames = flats.filter((o) => !isPane(o.kind) && o.z > 0.004 && o.z < 0.17 && solid(o.kind))
  for (const b of frames) {
    let sum = 0,
      l = b.r,
      r = b.l,
      lo = b.hi,
      hi = b.lo
    for (let i = row.from(b.l); i < panes.length && panes[i].l < b.r; i++) {
      const p = panes[i]
      if (!holds(b, p, 0.015)) continue
      // Some drawings put the back of a loggia over its window.
      if (p.z <= b.z && p.z > b.z - 0.05 && b.kind === 21) pen.move(p, b.z - p.z + 0.012)
      if (p.z > b.z) {
        ;(b.inside ??= []).push(p)
        sum += area(p)
        l = Math.min(l, p.l)
        r = Math.max(r, p.r)
        lo = Math.min(lo, p.lo)
        hi = Math.max(hi, p.hi)
      }
    }
    // Mostly glass, with a rim of less than half a metre: the border or the frame of
    // a window. Otherwise it is a piece of wall.
    b.frame = sum > 0.38 * area(b) && Math.max(l - b.l, b.r - r, lo - b.lo, b.hi - hi) < 0.5
  }
  const holes = []
  for (const b of frames.filter((o) => o.frame && o.inside.length > 1).sort((a, b) => area(a) - area(b))) {
    const free = b.inside.filter((p) => !p.hole)
    if (free.length < 2) {
      // The dark board behind the frame of a door.
      if (free.length === 0) (b.inside[0].hole.borders ??= []).push(b)
      continue
    }
    const hole = { l: b.l, r: b.r, lo: b.lo, hi: b.hi, panes: free, z: Math.max(...free.map((p) => p.z)), sash: b }
    for (const p of free) p.hole = hole
    holes.push(hole)
  }
  for (const p of panes) {
    if (p.hole) continue
    const hole = { l: p.l, r: p.r, lo: p.lo, hi: p.hi, panes: [p], z: p.z, sash: null }
    p.hole = hole
    holes.push(hole)
  }
  for (const b of frames) {
    if (!b.frame || b.inside.length !== 1) continue
    const p = b.inside[0],
      h = p.hole
    if (b === h.sash) continue
    // The dark steel around a shop window stays, it is the frame.
    if (p.kind >= 12 && p.kind < 21 && !h.sash && h.panes.length === 1 && b.r - b.l < p.r - p.l + 0.5) {
      Object.assign(h, { l: b.l, r: b.r, lo: b.lo, hi: b.hi, sash: b })
    } else (h.borders ??= []).push(b)
  }
  // Two pictures of the same window, one over the other, are one opening.
  holes.sort((a, b) => a.l - b.l)
  for (let i = 0; i < holes.length; i++) {
    const a = holes[i]
    if (a.off) continue
    for (let j = i + 1; j < holes.length && holes[j].l < a.r; j++) {
      const b = holes[j]
      if (b.off || !meets(a, b, 0.005)) continue
      const all = { l: a.l, r: Math.max(a.r, b.r), lo: Math.min(a.lo, b.lo), hi: Math.max(a.hi, b.hi) }
      if (area(all) > 1.25 * Math.max(area(a), area(b))) a.off = b.off = true
      else {
        Object.assign(a, all, { z: Math.max(a.z, b.z) })
        a.panes.push(...b.panes)
        if (b.borders) (a.borders ??= []).push(...b.borders)
        if (b.sash) (a.borders ??= []).push(b.sash)
        b.off = true
      }
    }
  }
  // Round heads and shaped glass have a depth of their own.
  const all = bent.length ? new Row(holes, half) : null
  for (const q of bent) {
    if (q.z > 0.45 || q.back < -0.6) continue
    for (let i = all.from(q.l), h; i < holes.length && (h = holes[i]).l < q.r; i++) if (!h.off && q.l < h.r - 0.03 && q.r > h.l + 0.03 && q.lo < h.hi + 0.06 && q.hi > h.lo + 0.03) h.off = true
  }
  return holes.filter((h) => !h.off)
}

// A rectangle without its openings, in rows or in columns, whichever gives fewer pieces.
const rows = [],
  columns = [],
  here = []
export function cut(o, holes) {
  if (!holes.length) return [{ l: o.l, r: o.r, lo: o.lo, hi: o.hi }]
  edges(rows, o.lo, o.hi)
  edges(columns, o.l, o.r)
  for (const h of holes) {
    put(rows, h.lo)
    put(rows, h.hi)
    put(columns, h.l)
    put(columns, h.r)
  }
  const flat = rows.length <= columns.length
  return slice(flat ? rows : columns, flat ? o.l : o.lo, flat ? o.r : o.hi, holes, flat)
}
const same = 0.004
function edges(list, from, to) {
  list.length = 2
  list[0] = from
  list[1] = to
}
// Into a sorted list, unless it is there already.
function put(list, v) {
  let i = list.length - 1
  if (v <= list[0] || v >= list[i]) return
  while (list[i - 1] > v) i--
  if (v - list[i - 1] < same || list[i] - v < same) return
  list.push(0)
  for (let j = list.length - 1; j > i; j--) list[j] = list[j - 1]
  list[i] = v
}
let open = [],
  next = []
function slice(lines, start, end, holes, flat) {
  const out = []
  open.length = 0
  for (let i = 1; i < lines.length; i++) {
    const p = lines[i - 1],
      q = lines[i],
      mid = (p + q) / 2
    here.length = next.length = 0
    for (const h of holes) {
      if ((flat ? h.lo : h.l) >= mid || (flat ? h.hi : h.r) <= mid) continue
      const at = flat ? h.l : h.lo
      let j = here.length
      here.push(h)
      for (; j > 0 && (flat ? here[j - 1].l : here[j - 1].lo) > at; j--) here[j] = here[j - 1]
      here[j] = h
    }
    let at = start
    for (let j = 0; j <= here.length && at < end; j++) {
      const h = here[j],
        to = h ? Math.min(end, flat ? h.l : h.lo) : end
      if (to > at + same) {
        // The same piece as in the row before goes on.
        let o = null
        for (const u of open) if (flat ? u.l === at && u.r === to : u.lo === at && u.hi === to) o = u
        if (!o) out.push((o = flat ? { l: at, r: to, lo: p, hi: q } : { l: p, r: q, lo: at, hi: to }))
        else if (flat) o.hi = q
        else o.r = q
        next.push(o)
      }
      if (h) at = Math.max(at, flat ? h.r : h.hi)
    }
    const t = open
    open = next
    next = t
  }
  return out
}

// Writes quads into the wall mesh, first into the places of pieces that are gone.
class Pen {
  constructor(f, writer) {
    this.f = f
    this.w = writer
    writer.tiers = true
    this.free = []
    // The height of the eyes of somebody on the pavement, about.
    this.eye = 0
  }
  slot() {
    if (this.free.length) return this.free.pop()
    const { w } = this
    if (w.count + 4 > w.capacity) w.grow(w.capacity * 2)
    const n = w.count
    w.count += 4
    return n
  }
  at(n, x, y, z) {
    const { f, w } = this,
      i = n * 3
    w.pos[i] = f.X + x * f.cos + z * f.sin
    w.pos[i + 1] = y
    w.pos[i + 2] = f.Z - x * f.sin + z * f.cos
  }
  // Four corners, one colour, darker by "shade" at the corners 2 and 3.
  four(x0, y0, z0, x1, y1, z1, x2, y2, z2, x3, y3, z3, kind, c, light = 1, shade = 1) {
    const n = this.slot(),
      { X, Z, cos, sin, x: u, z: v } = this.f,
      { pos, colors, tex, ids, tier } = this.w,
      at = u * 0.74 + v * 0.34,
      k = light * shade
    let i = n * 3
    pos[i] = X + x0 * cos + z0 * sin
    pos[i + 1] = y0
    pos[i + 2] = Z - x0 * sin + z0 * cos
    pos[i + 3] = X + x1 * cos + z1 * sin
    pos[i + 4] = y1
    pos[i + 5] = Z - x1 * sin + z1 * cos
    pos[i + 6] = X + x2 * cos + z2 * sin
    pos[i + 7] = y2
    pos[i + 8] = Z - x2 * sin + z2 * cos
    pos[i + 9] = X + x3 * cos + z3 * sin
    pos[i + 10] = y3
    pos[i + 11] = Z - x3 * sin + z3 * cos
    colors[i] = colors[i + 3] = c.r * light
    colors[i + 1] = colors[i + 4] = c.g * light
    colors[i + 2] = colors[i + 5] = c.b * light
    colors[i + 6] = colors[i + 9] = c.r * k
    colors[i + 7] = colors[i + 10] = c.g * k
    colors[i + 8] = colors[i + 11] = c.b * k
    ids[n] = ids[n + 1] = ids[n + 2] = ids[n + 3] = kind
    i = n * 2
    tex[i] = (x0 + z0 + at) / 6.9
    tex[i + 1] = y0 / 6.1
    tex[i + 2] = (x1 + z1 + at) / 6.9
    tex[i + 3] = y1 / 6.1
    tex[i + 4] = (x2 + z2 + at) / 6.9
    tex[i + 5] = y2 / 6.1
    tex[i + 6] = (x3 + z3 + at) / 6.9
    tex[i + 7] = y3 / 6.1
    const a = x1 - x0,
      b = y1 - y0,
      d = z1 - z0,
      e = x2 - x1,
      g = y2 - y1,
      h = z2 - z1
    tier[n >> 2] = tierOf(a * a + b * b + d * d, e * e + g * g + h * h)
    return n
  }
  quad(p, kind, c, light = 1, shade = 1) {
    const [a, b, d, e] = p
    return this.four(a[0], a[1], a[2], b[0], b[1], b[2], d[0], d[1], d[2], e[0], e[1], e[2], kind, c, light, shade)
  }
  // Upright, facing the street.
  face(l, r, lo, hi, z, kind, c, light = 1, shade = 1) {
    return this.four(l, lo, z, r, lo, z, r, hi, z, l, hi, z, kind, c, light, shade)
  }
  // A row of small brackets, one every 60 cm.
  brackets(l, r, lo, hi, z, c) {
    this.count(this.face(l, r, lo, hi, z, 44, c), Math.max(1, Math.round((r - l) / 0.6)))
  }
  // Brackets and balusters count their pieces instead of metres.
  count(n, many) {
    const { tex } = this.w
    for (let j = 0; j < 4; j++) {
      tex[(n + j) * 2] = j === 1 || j === 2 ? many : 0
      tex[(n + j) * 2 + 1] = j > 1 ? 1 : 0
    }
  }
  // Lies flat between two depths.
  shelf(l, r, y, back, front, kind, c, light = 1) {
    return this.four(l, y, front, r, y, front, r, y, back, l, y, back, kind, c, light)
  }
  cheek(x, lo, hi, back, front, kind, c, light = 1, shade = 1) {
    return this.four(x, lo, back, x, lo, front, x, hi, front, x, hi, back, kind, c, light, shade)
  }
  // A course of stone: front, underside, top, and the ends if asked.
  // The wall goes on behind a narrow belt, so high up nobody misses its top.
  course(l, r, lo, hi, back, front, kind, c, ends = true) {
    this.face(l, r, lo, hi, front, kind, c, 1, 0.97)
    if (lo > this.eye - 1) this.shelf(l, r, lo, back, front, 21, c, 0.5)
    if (hi < this.eye + 1 || front - back > 0.17) this.shelf(l, r, hi, back, front, 21, c, 0.98)
    if (ends) for (const x of [l, r]) this.cheek(x, lo, hi, back, front, 21, c, 0.8)
  }
  // Part of a panel that is there already, with its colours and its stone.
  piece(o, data, p, z) {
    const n = this.slot(),
      { w } = this
    for (let j = 0; j < 4; j++) {
      const x = j === 1 || j === 2 ? p.r : p.l,
        y = j > 1 ? p.hi : p.lo,
        s = (x - o.l) / (o.r - o.l),
        t = (y - o.lo) / (o.hi - o.lo),
        m = n + j
      this.at(m, x, y, z)
      const a = (1 - s) * (1 - t),
        b = s * (1 - t),
        c = s * t,
        d = (1 - s) * t
      for (let k = 0; k < 3; k++)
        w.colors[m * 3 + k] = a * data[k] + b * data[k + 3] + c * data[k + 6] + d * data[k + 9]
      for (let k = 0; k < 2; k++)
        w.tex[m * 2 + k] = a * data[12 + k] + b * data[14 + k] + c * data[16 + k] + d * data[18 + k]
      w.ids[m] = data[20]
    }
    w.tier[n >> 2] = 0
  }
  // Colours, picture and kind of a panel, copied to the 21 places of "out".
  read(n, out) {
    const { colors, tex, ids } = this.w,
      c = n * 3,
      t = n * 2
    for (let k = 0; k < 12; k++) out[k] = colors[c + k]
    for (let k = 0; k < 8; k++) out[12 + k] = tex[t + k]
    out[20] = ids[n]
    return out
  }
  drop(o) {
    if (o.gone === 'yes') return
    o.gone = 'yes'
    this.free.push(o.n)
  }
  move(o, dz) {
    const { f, w } = this
    for (let j = 0; j < 4; j++) {
      const i = (o.n + j) * 3
      w.pos[i] += dz * f.sin
      w.pos[i + 2] += dz * f.cos
    }
    o.z += dz
  }
  // Places that were not needed again: fill them from the end.
  close() {
    const { w } = this
    this.free.sort((a, b) => b - a)
    for (const n of this.free) {
      const last = w.count - 4
      if (n !== last) {
        w.pos.copyWithin(n * 3, last * 3, last * 3 + 12)
        w.colors.copyWithin(n * 3, last * 3, last * 3 + 12)
        w.tex.copyWithin(n * 2, last * 2, last * 2 + 8)
        w.ids.copyWithin(n, last, last + 4)
        w.tier[n >> 2] = w.tier[last >> 2]
      }
      w.tier[last >> 2] = 0
      w.count = last
    }
  }
}

// The drawing has a wall colour of its own, the far city another one. Both become the
// colour of this house, and with the wall go all the stones cut from the same block.
const dye = new Color(),
  dawn = new Color()
const light = (c) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11
function recolour(pen, house, wall, base, flats, bent, boxes) {
  const tint = tintOf(house.id)
  if (tint === undefined) return
  const { colors } = pen.w,
    size = area(wall)
  let main = null
  for (const o of flats) {
    if (o === wall || o.z > 0.12 || !isStone(o.kind)) continue
    if (area(o) > 0.3 * size && (!main || area(o) > area(main))) main = o
  }
  const change = (o, turn) => {
    for (let j = 0; j < 4; j++) {
      const i = (o.n + j) * 3
      dye.setRGB(colors[i], colors[i + 1], colors[i + 2])
      if (!turn(dye)) return
      colors[i] = dye.r
      colors[i + 1] = dye.g
      colors[i + 2] = dye.b
    }
  }
  const at = (main ?? wall).n * 3
  dye.setRGB(colors[at], colors[at + 1], colors[at + 2])
  // A front that was drawn in basalt or in black tuff stays black.
  if (light(dye) < 0.13 && light(dawn.setHex(tint)) > 0.2) {
    base.tint = dye.getHex()
    return
  }
  const turn = repaint(dye, tint)
  if (turn) {
    for (const o of flats) if (o.kind === 21 || isStone(o.kind)) change(o, turn)
    for (const o of bent) if (o.kind === 21 || isStone(o.kind)) change(o, turn)
    for (const o of boxes) {
      dye.setHex(o.color)
      if (turn(dye)) o.color = dye.getHex()
    }
  }
  if (main || turn) {
    // The wall below everything else.
    dye.setHex(tint)
    for (let j = 0; j < 4; j++) {
      const i = (wall.n + j) * 3,
        k = j > 1 ? 0.92 : 1
      colors[i] = dye.r * k
      colors[i + 1] = dye.g * k
      colors[i + 2] = dye.b * k
    }
    base.tint = tint
  }
}

const sheet = new Float64Array(21)
// What is left of a wall above and below a panel that lies on it.
function without(p, s) {
  if (s.lo >= p.hi || s.hi <= p.lo) return [p]
  const left = []
  if (s.lo > p.lo + 0.02) left.push({ l: p.l, r: p.r, lo: p.lo, hi: s.lo + 0.01 })
  if (s.hi < p.hi - 0.02) left.push({ l: p.l, r: p.r, lo: s.hi - 0.01, hi: p.hi })
  return left
}
function work(f, house, base, boxes) {
  const { flats, bent } = read(f, base.at)
  const wall = flats[0]
  if (!wall || wall.n !== base.at || wall.z !== 0 && Math.abs(wall.z) > 0.001) return
  // Black boards become loggias, gates and doors before the windows are looked for.
  if (fillGaps(f, house, base, flats, bent, boxes)) return dressed(f, house, base, boxes, read(f, base.at))
  return dressed(f, house, base, boxes, { flats, bent })
}
function dressed(f, house, base, boxes, { flats, bent }) {
  const wall = flats[0]
  const pen = new Pen(f, f.b.writer)
  pen.eye = base.lo + 2.4
  recolour(pen, house, wall, base, flats, bent, boxes)
  const look = frontLook(house, f, wall, base, pen)
  const holes = openings(pen, wall, flats, bent)
  const { depth } = look

  // Boxes of each window: bars go, casings and sills are looked at one by one.
  for (const h of holes) h.old = h.sides = h.iron = h.grille = null
  const shift = (h) => -(h.z + depth),
    row = new Row(holes, f.width / 2)
  for (const o of boxes) {
    if (!holes.length) break
    if (o.roll || o.z > 0.42) continue
    const l = o.x - o.w / 2,
      r = o.x + o.w / 2,
      lo = o.y - o.h / 2,
      hi = o.y + o.h / 2
    for (let i = row.from(l), h; i < holes.length && (h = holes[i]).l < r + 0.4; i++) {
      if (l > h.r + 0.4 || lo > h.hi + 0.6 || hi < h.lo - 0.4) continue
      const wide = h.r - h.l,
        tall = h.hi - h.lo
      const slim = o.w < 0.13 && o.x > h.l && o.x < h.r,
        flat = o.h < 0.13 && o.y > h.lo && o.y < h.hi && o.w > 0.6 * wide && Math.abs(o.x - (h.l + h.r) / 2) < 0.3 * wide
      const over = Math.min(hi, h.hi) - Math.max(lo, h.lo)
      if ((slim || flat) && dim(o.color) && Math.min(o.w, o.h) < 0.05 && o.w < wide + 0.4 && o.z > 0.1 && over > 0.7 * (slim ? tall : o.h)) {
        ;(h.iron ??= []).push(o)
        break
      }
      // Bars that are longer than the opening would hang in the air in front of it.
      if (o.z - o.d / 2 < h.z + 0.09 && ((slim && over > 0.6 * tall && o.h < tall + 1.2) || (flat && o.w < wide + 1))) {
        if (h.panes[0].kind >= 12 && h.panes[0].kind < 21) {
          o.z += shift(h)
          const g = h.panes[0],
            a = Math.max(lo, g.lo),
            b = Math.min(hi, g.hi)
          if (slim) Object.assign(o, { y: (a + b) / 2, h: b - a })
          else Object.assign(o, { x: (Math.max(l, h.l) + Math.min(r, h.r)) / 2, w: Math.min(r, h.r) - Math.max(l, h.l) })
        } else o.gone = true
        break
      }
      if (l > h.l - near && r < h.r + near && lo > h.lo - 0.08 && hi < h.hi + 0.08) {
        const old = h.panes[0].kind < 12 || h.panes[0].kind === 55
        if (o.z - o.d / 2 < h.z + 0.09) {
          if (old && (o.w < 0.15 || o.h < 0.15)) o.gone = true
          else o.z += shift(h)
        }
        break
      }
      if (o.w < 0.34 && o.h > 0.6 * tall && o.h < tall + 1 && (Math.abs(r - h.l) < 0.22 || Math.abs(l - h.r) < 0.22 || (l < h.l && r > h.l - 0.02) || (l < h.r && r > h.r - 0.02)) && lo < h.lo + 0.3 && hi > h.hi - 0.3) (h.sides ??= []).push(o)
      // The floor of a balcony is no window sill: taken for one, only the rail was left.
      else if (o.h < 0.32 && l < h.l + 0.12 && r > h.r - 0.12 && o.w < wide + 1.1 && !(o.d > 0.55 && o.z + o.d / 2 > 0.5)) {
        if (hi < h.lo + 0.09 && hi > h.lo - 0.3) h.old = o
        else if (lo > h.hi - 0.09 && lo < h.hi + 0.42) (h.sides ??= []).push(o)
      }
    }
  }

  for (const h of holes) {
    if (!h.iron) continue
    // Three bars and more are a grille. balconies() draws one that fits the opening.
    if (h.iron.filter((o) => o.h > o.w).length > 2) h.grille = h.iron[0].color
    for (const o of h.iron) o.gone = true
  }
  look.holes = holes
  look.plan(holes, boxes, flats)

  // The glass and what is on it go back.
  for (const o of flats) {
    if (o.gone || o === wall || !holes.length) continue
    for (let i = row.from(o.l), h; i < holes.length && (h = holes[i]).l < o.r; i++) {
      if (o.z < h.z - 0.045 || o.z > h.z + 0.12 || !holds(h, o, near) || h.borders?.includes(o)) continue
      o.held = h
      pen.move(o, shift(h))
      break
    }
  }
  for (const h of holes) if (h.borders) for (const b of h.borders) if (!b.held) pen.drop(b)

  // Walls behind the glass are cut open. What a panel over the whole width covers is
  // never seen, so it is not drawn twice.
  const skins = flats.filter((o) => !o.gone && !o.held && o.z > -0.01 && o.z < 0.12 && solid(o.kind))
  const full = skins.filter((o) => o !== wall && o.l < wall.l + 0.06 && o.r > wall.r - 0.06 && o.hi - o.lo > 0.6)
  const front = (h) => {
    let z = 0
    for (const o of skins) if (o.z < h.z && o.z > z && meets(o, h, 0.02)) z = o.z
    return z
  }
  for (const h of holes) h.front = front(h)
  for (const o of skins) {
    const gaps = []
    for (let i = row.from(o.l), h; i < holes.length && (h = holes[i]).l < o.r; i++) if (o.z < h.z && meets(o, h, 0.002)) gaps.push(h)
    let bare = [o]
    if (o === wall || o.z < 0.013)
      for (const s of full) if (s !== o && s.z > o.z && s.lo < o.hi && s.hi > o.lo) bare = bare.flatMap((p) => without(p, s))
    const parts = look.split(o, bare)
    if (!gaps.length && !parts && bare.length === 1 && bare[0] === o) continue
    const data = pen.read(o.n, sheet)
    pen.drop(o)
    for (const p of parts ?? bare) for (const q of cut(p, gaps)) pen.piece(o, p.data ?? data, q, o.z)
  }
  look.finish(holes, boxes, flats)
  for (const h of holes) reveal(pen, look, h)
  if (holes.length) {
    // Behind it all, one sheet in the shade. It closes the hair lines between the
    // pieces and stands for the sides of the windows in the distance.
    let l = 1e9, r = -1e9, lo = 1e9, hi = -1e9
    for (const h of holes) {
      l = Math.min(l, h.l)
      r = Math.max(r, h.r)
      lo = Math.min(lo, h.lo)
      hi = Math.max(hi, h.hi)
    }
    const z = -depth - 0.035
    const sheet = pen.quad([[l - 0.08, lo - 0.08, z], [r + 0.08, lo - 0.08, z], [r + 0.08, hi + 0.08, z - 0.01], [l - 0.08, hi + 0.08, z - 0.01]], 21, look.stone, 0.5)
    pen.w.tier[sheet >> 2] = 0
  }
  // Narrow boards of the drawing and what lies flat are left out of the blocks far away.
  const { tier } = pen.w,
    bars = []
  look.cloth = []
  for (const list of [flats, bent])
    for (const o of list) {
      if (o.gone || o.kind !== 21 || o.n === wall.n) continue
      const wide = o.r - o.l,
        tall = o.hi - o.lo,
        deep = list === bent ? o.z - o.back : 0
      if (o.z > 0.42 && tall > 0.45 && tall < 1.3 && list === flats) {
        const box = wide < 0.07 && asBox(pen, o)
        if (box && dim(box.color)) bars.push(box)
        else if (wide > 0.4 && tall < 1) look.cloth.push(o)
      }
      // The middle one of the three sizes.
      if (tall < 0.02 || (wide < 0.4 ? tall < 0.4 || deep < 0.4 : tall < 0.4 && deep < 0.4)) tier[o.n >> 2] ||= 1
    }
  // Some drawings make the bars of a rail of panels. They become boxes like all others,
  // so that balconies() gives them the pattern of the house too.
  if (bars.length > 3)
    for (const g of barRows(bars))
      for (const o of g) {
        pen.drop(o.panel)
        boxes.push(o)
      }
  pen.close()
  return look
}
function asBox(pen, o) {
  const { colors } = pen.w,
    i = o.n * 3
  dye.setRGB(colors[i], colors[i + 1], colors[i + 2])
  const box = chest((o.l + o.r) / 2, (o.lo + o.hi) / 2, o.z - 0.015, o.r - o.l, o.hi - o.lo, 0.03, dye.getHex(), 0)
  box.panel = o
  return box
}

function reveal(pen, look, h) {
  const { stone, trim, depth } = look,
    { l, r, lo, hi } = h
  const out = h.front + (h.band ?? 0),
    c = h.pale ? trim : stone
  pen.shelf(l, r, hi, -depth, out, 21, c, 0.5)
  pen.cheek(l, lo, hi, -depth, out, 21, c, 0.8, 0.8)
  pen.cheek(r, lo, hi, -depth, out, 21, c, 0.66, 0.8)
  const s = h.sill
  if (!s) pen.four(l, lo - 0.001, out, r, lo - 0.001, out, r, lo, -depth, l, lo, -depth, 21, c, 0.92)
  else {
    const a = l - s.side,
      b = r + s.side,
      z = out + s.out
    // One sees the top of a sill below the eyes, and of the others the underside, if
    // they stand out at all.
    if (lo < pen.eye + 1.2) pen.four(a, lo - 0.012, z, b, lo - 0.012, z, r, lo, -depth, l, lo, -depth, 21, trim, 1)
    pen.face(a, b, lo - s.high, lo - 0.012, z, 21, trim, 0.93)
    if (s.out > 0.05 && lo > pen.eye - 1.2) pen.shelf(a, b, lo - s.high, h.front, z, 21, trim, 0.42)
  }
}
