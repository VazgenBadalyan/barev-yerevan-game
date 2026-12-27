import { surfaceOf } from '../houseFacts/index.js'

// Which house a Soviet block is: its series, colours and the order of its bays.
// Only numbers here, so that the tests and the far city can ask as well.
// The designs follow openly licensed photographs of Arabkir, Komitas and
// Agatangeghos street, not one mapped address: which block got which series
// is a guess by floors, length and neighbourhood.

export function hash(n) {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return (n ^ (n >>> 15)) >>> 0
}
const pick = (list, n) => list[n % list.length]

// Tuff of the quarries around the city, in the order of how often it was used.
const tuff = [0xb9a491, 0xaa9084, 0xbba08d, 0xb98f80, 0x9c867b, 0xc0a58a, 0xaa9684, 0xc4b08f, 0x8d786e, 0xb39a7a, 0x7a685f, 0xb68d75]
const grey = [0xaea99e, 0xa69f94, 0xb5ac9b, 0x9e998f, 0xb9ab93]
// The blank end walls of the balcony houses are often of another, darker stone.
const ends = [0x8d7164, 0x99806f, 0x84705f, 0xa48c7b, 0x79675d]
const doors = [0x4a3a32, 0x3d4a45, 0x5b5f60, 0x6a3f33, 0x3c4654]

// Halls and stations are no houses. They keep the look they had.
const halls = new Set([
  'church', 'theatre', 'grandstand', 'train_station', 'transportation', 'parking', 'sports_hall',
  'sports_centre', 'stadium', 'mosque', 'chapel', 'cathedral',
])
const offices = new Set([
  'office', 'college', 'hospital', 'public', 'government', 'healthcare', 'kindergarten', 'court', 'school',
])
export const isHall = (use) => halls.has(use)
export function footprint(pts) {
  let a = 0
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j].x * pts[i].z - pts[j].z * pts[i].x
  return Math.abs(a) / 2
}

function series(floors, long, compact, area, use, cell, own) {
  // Blocks of one neighbourhood were built from the same drawings.
  const r = (own % 10 < 6 ? cell : own >>> 5) % 100
  if (offices.has(use)) return 'ribbon'
  if (floors <= 3) return r < 22 && area > 500 ? 'ribbon' : 'stone'
  if (floors <= 5) return long < 24 ? 'stone' : r < 46 ? 'stone' : r < 88 ? 'gallery' : 'columns'
  if (floors <= 8) return long < 22 || compact ? (r < 62 ? 'point' : 'stone') : r < 40 ? 'columns' : r < 68 ? 'bands' : r < 86 ? 'gallery' : 'stone'
  if (floors <= 12) return compact ? (r < 60 ? 'point' : 'rings') : r < 48 ? 'bands' : 'columns'
  return compact ? (r < 62 ? 'rings' : 'point') : r < 60 ? 'columns' : 'bands'
}

export const designs = ['stone', 'gallery', 'bands', 'columns', 'point', 'rings', 'ribbon']
// Kinds that can carry a foot of basalt, 32.18 is one of 70 cm.
const footed = new Set([32, 33, 34, 36, 37, 39, 40])
const plans = new WeakMap()
export function sovietPlan(building, style) {
  // The roof as seen from the air. It can arrive after the first look at a house.
  const seen = building.roofSurvey ?? building.earlierRoof
  let plan = plans.get(building)
  if (plan && plan.seen === seen) return plan
  const { id, pts, h, profile: p } = building
  const floors = style.floors
  let long = 0,
    ux = 1,
    uz = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i],
      d = pts[(i + 1) % pts.length],
      l = Math.hypot(d.x - a.x, d.z - a.z)
    if (l > long) {
      long = l
      ux = (d.x - a.x) / l
      uz = (d.z - a.z) / l
    }
  }
  let u0 = Infinity,
    u1 = -Infinity,
    v0 = Infinity,
    v1 = -Infinity
  for (const { x, z } of pts) {
    const u = x * ux + z * uz,
      v = z * ux - x * uz
    u0 = Math.min(u0, u)
    u1 = Math.max(u1, u)
    v0 = Math.min(v0, v)
    v1 = Math.max(v1, v)
  }
  const span = Math.max(u1 - u0, v1 - v0),
    deep = Math.min(u1 - u0, v1 - v0)
  const compact = span < 34 && span < deep * 1.85
  const own = hash(id % 2147483647)
  const cell = hash(Math.floor(pts[0].x / 230) * 4099 + Math.floor(pts[0].z / 230) * 17)
  // What a photo showed, see houseFacts/.
  const fact = building.fact?.type === 'soviet' ? building.fact : null
  const name = designs.includes(fact?.design) ? fact.design : series(floors, span, compact, footprint(pts), p.use, cell, own)
  const stony = name === 'stone' || name === 'gallery' || name === 'point' || name === 'ribbon'
  // Neighbours share the quarry, but not always the same load of stone.
  const shade = (own >>> 9) % 3 ? cell >>> 4 : own >>> 4
  const wall = (fact && style.tint) || (p.wallColor ?? (stony ? pick(tuff, shade) : pick(grey, shade)))
  const surface = fact && surfaceOf(fact)
  // The street side of the house, seen from the middle.
  const front = pts[p.front] ? p.front : 0,
    a = pts[front],
    d = pts[(front + 1) % pts.length],
    l = Math.hypot(d.x - a.x, d.z - a.z) || 1,
    s = p.sign === 1 ? 1 : -1
  plan = {
    name,
    own,
    wall,
    end: name === 'gallery' && fact?.wall == null && own % 3 ? pick(ends, own >>> 7) : wall,
    kind: surface ? (footed.has(surface) ? surface + 0.18 : surface === 35 ? 0 : surface) : p.material === 'brick' ? 41 : p.material === 'plaster' ? 36.15 : stony ? 32.18 : name === 'rings' ? 37.15 : 0,
    compact,
    long: span,
    ux,
    uz,
    nx: (-s * (d.z - a.z)) / l,
    nz: (s * (d.x - a.x)) / l,
    // The stairs of about half the houses look at the yard.
    yardStairs: own % 16 < 9,
    accent: fact?.trim ?? pick([0xa8946f, 0x91695a, 0x83918a, 0xbcab88, 0x7a8690, 0x9b8069], own >>> 11),
    door: pick(doors, own >>> 13),
    pitched:
      !!(building.roofSurvey || building.earlierRoof) ||
      (p.roof ? p.roof !== 'flat' : !style.formal && !style.shop && floors <= 6 && h < 22 && id % 5 < 2),
    roofed: !!(seen || p.roofLevel),
    seen,
  }
  plans.set(building, plan)
  return plan
}

// What a wall is within the house: a face with flats, a blank end or a short
// step. `back` is the side away from the street.
export function wallRole({ pts, profile: p }, plan, k) {
  const n = pts.length,
    a = pts[k],
    d = pts[(k + 1) % n],
    w = Math.hypot(d.x - a.x, d.z - a.z) || 1,
    s = p.sign === 1 ? 1 : -1
  const nx = (-s * (d.z - a.z)) / w,
    nz = (s * (d.x - a.x)) / w
  const along = Math.abs((d.x - a.x) * plan.ux + (d.z - a.z) * plan.uz) / w > 0.75
  const out = nx * plan.nx + nz * plan.nz
  // On a house that shows its end to the street one long side is the back.
  const back = out < -0.5 || (Math.abs(out) <= 0.5 && nx * plan.nz - nz * plan.nx > 0 === plan.own % 2 > 0)
  const role = plan.compact ? (w >= 5.4 ? 'face' : 'step') : along ? (w >= 6 ? 'face' : 'step') : w > 17 ? 'face' : w >= 7 ? 'end' : 'step'
  // A square outer corner lets a balcony run round it.
  const turns = (end, next) => {
    const x = next.x - end.x,
      z = next.z - end.z,
      l = Math.hypot(x, z)
    return l > 3 && (x * nx + z * nz) / l < -0.94
  }
  const first = turns(a, pts[(k + n - 1) % n]),
    last = turns(d, pts[(k + 2) % n])
  return { role, back, left: s === 1 ? first : last, right: s === 1 ? last : first }
}

// The bays of one wall from left to right. A way in is the axis of the grid,
// then a stair follows after every `per` flats. Every floor uses the same row.
export function bays(w, { m, stair = m, per = 4, stairs = true, at = null }) {
  const row = []
  if (at == null && !stairs) {
    const n = Math.max(1, Math.round(w / m)),
      b = w / n
    for (let i = 0; i < n; i++)
      row.push({ x: (i + 0.5) * b - w / 2, b, s: false, i, q: Math.min((i % per) + 1, per - (i % per)) })
    return row
  }
  if (w <= stair + 0.4) return [{ x: at ?? 0, b: w, s: true, i: 0, q: 0 }]
  const n = Math.max(1, Math.round(w / (per * m + stair)))
  const axis = Math.max(stair / 2 - w / 2, Math.min(w / 2 - stair / 2, at ?? w / (2 * n) - w / 2))
  row.push({ x: axis, b: stair, s: true })
  for (const k of [-1, 1]) {
    const length = w / 2 - k * axis - stair / 2
    if (length < 0.02) continue
    const order = []
    let used = 0,
      count = 0
    while (used + m * 0.55 < length) {
      const turn = stairs && count === per && length - used > stair + m * 0.9
      order.push(turn)
      used += turn ? stair : m
      count = turn ? 0 : count + 1
    }
    if (!order.length) {
      row.push({ x: axis + (k * (stair + length)) / 2, b: length, s: false, blank: true })
      continue
    }
    const steps = order.filter(Boolean).length,
      b = (length - steps * stair) / (order.length - steps)
    let edge = axis + (k * stair) / 2
    for (const s of order) {
      const width = s ? stair : b
      row.push({ x: edge + (k * width) / 2, b: width, s })
      edge += k * width
    }
  }
  row.sort((a, b) => a.x - b.x)
  const at0 = row.flatMap((c, i) => (c.s ? [i] : []))
  row.forEach((c, i) => {
    c.i = i
    c.q = Math.min(...at0.map((j) => Math.abs(i - j)))
  })
  return row
}
