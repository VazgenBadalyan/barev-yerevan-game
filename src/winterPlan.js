// Where Yerevan is decorated for the New Year. Only numbers, so the collisions, the
// crowd and the tests read the same plan as the picture.
//
// Known from city news, open photos and the public map (December 2026): the dry
// fountain full of decorations and the tree of light before the National Gallery, the
// fair in Shahumyan Park, the rink on Swan Lake with a fair beside it, the red kiosks
// under a tent of lights in Seasons Park, lights over Abovyan, Tumanyan, Mashtots and
// Northern Avenue. Where each single stall or figure stands is an estimate.
import { frame } from './sites.js'
import { angle, centre } from './republicPlan.js'
import { garden, pools, treesAlong } from './shahumyanPlan.js'
import { avenueAngle } from './northPlan.js'
import { marketAxis, parkTrees } from './khachkarPlan.js'
import { poolSnow } from './basin.js'
import { onSeason, winter } from './season.js'

const { PI, sin, cos, hypot, abs, max, floor } = Math,
  TAU = PI * 2
export const plaza = frame(centre.x, centre.z, angle)
export const avenue = frame(-6001.3, 3000, avenueAngle)
export const seasons = frame(-6563.1, 3260.2, Math.atan2(-51.6, -56.4))

// make: a drawing of winterThings.js, o: its options. solid: a radius, or [width, depth].
const thing = (make, x, z, yaw = 0, solid = 0, h = 3, o = {}, y = 0) => ({ make, x, z, yaw, solid, h, o, y })
const house = (x, z, yaw, kind, o = {}) => thing('house', x, z, yaw, [2.95, 2.55], 3.3, { kind, ...o })
const gift = (x, z, s, paper, yaw = 0.3) => thing('gift', x, z, yaw, s * 0.62, s, { s, paper })
const gifts = (x, z, s, n = 4) => thing('pile', x, z, x * 0.7, s * 1.1, s, { s, n })
const deer = (x, z, yaw) => thing('deer', x, z, yaw, [2, 0.7], 2.2)
const fir = (x, z, h, o = {}) => thing('fir', x, z, 0, h * 0.2, h, { h, ...o })
const snowman = (x, z, yaw, scarf) => thing('snowman', x, z, yaw, 0.5, 2, { scarf })
const ball = (x, z, r, hex) => thing('balloon', x, z, 0.2, r * 0.8, r * 2, { r, hex })

export const stage = { x: 9.5, z: -118.56, y: 0.678 }
function square() {
  const things = [
    thing('lightTree', stage.x, stage.z, 0, 0, 15, { h: 15, r: 3.5 }, stage.y),
    thing('ringFence', stage.x, stage.z, 0, 6.35, 3, { r: 5.7, n: 26 }, stage.y),
    fir(-14, -105, 9.5),
    fir(33, -107, 9.5),
    gifts(-14.5, -100.6, 1.25, 5),
    gifts(32.6, -102.4, 1.25, 5),
    gifts(-18.4, -107, 0.9),
    gifts(37.4, -109, 0.9),
    gifts(9.4, -108.6, 1.1, 5),
    snowman(-5.5, -94, 0.1, 0xb3202a),
    snowman(-3.6, -95, 0.5, 0x1f5f46),
    snowman(24.4, -95.2, -0.3, 0x27508f),
    snowman(26.4, -94.3, -0.05, 0xb3202a),
    thing('sleigh', 5.6, -98.4, 0, [2.3, 1.2], 1.3),
    deer(9.4, -98.9, 0),
    deer(12.6, -98.4, 0.05),
    deer(-23, -115, 0.9),
    deer(39, -118, 2.4),
    ball(-20.6, -94.4, 1.5, 0xe2742c),
    ball(38.4, -96, 1.5, 0xe2742c),
    ball(-23, -98.6, 0.75, 0xb3202a),
    ball(36, -99.4, 0.75, 0xb3202a),
    thing('frameGift', 18.6, -101.5, 0.35, 1.7, 2.6, { s: 2.5 }),
    thing('frameGift', -5.4, -102, -0.3, 1.7, 2.6, { s: 2.5 }),
  ]
  // Presents and snowmen round the foot of the great tree.
  for (let i = 0; i < 12; i++) {
    const a = (TAU * (i + 0.5)) / 12,
      x = 10.9 * sin(a),
      z = 10.9 * cos(a)
    things.push(i % 3 === 1 ? snowman(x, z, a, [0xb3202a, 0x1f5f46, 0x27508f, 0xe0ac4c][floor(i / 3)]) : gifts(x, z, i % 2 ? 0.75 : 1, 4))
  }
  return { name: 'Republic Square', frame: plaza, x: 6, z: -60, reach: 330, things, museum: true }
}

export const fairPoles = []
for (let i = 0; i < 16; i++) fairPoles.push([33.2 + i * 11.2, i % 2 ? 8.2 : -8.2])
const crossings = [28.6, 61.6, 101.4, 136.2, 172.8, 206]
function shahumyan() {
  const things = [],
    strings = []
  let n = 0
  // The houses stand in pairs between the trees and look at the basins. Tables,
  // kiosks and the paths across the park stay free.
  for (let i = 0; i < 18; i++)
    for (const side of [-1, 1])
      for (const k of [-1.55, 1.55]) {
        const x = 34.97 + i * 9.94 + k
        if (crossings.some((c) => abs(x - c) < 3.3)) continue
        if (side < 0 && x > 33 && x < 78) continue
        if (side > 0 && ((x > 41 && x < 59) || (x > 121 && x < 135) || (x > 146 && x < 162))) continue
        if (x > 74 && x < 88) continue
        things.push(house(x, side * 12.35, side > 0 ? PI : 0, n++, { wall: n % 5 === 3 ? 'dark' : 'brown' }))
      }
  for (const pool of pools) {
    if (!pool.rows) continue
    const count = max(3, floor(pool.w / 5.2))
    for (let i = 0; i < count; i++) {
      const x = pool.x - pool.w / 2 + (pool.w * (i + 0.5)) / count,
        z = pool.z
      const kind = (i + floor(pool.x / 9)) % 4
      if (kind === 0) things.push(thing('frameGift', x, z, 0.2, 1.3, 2.1, { s: 2 }))
      else if (kind === 1) things.push(deer(x, z, i % 2 ? 0.2 : PI - 0.2))
      else if (kind === 2) things.push(fir(x, z, 3.4, { star: true }), gifts(x + 1.5, z + 0.5, 0.6, 3))
      else things.push(ball(x, z, 0.85, i % 2 ? 0xe2742c : 0xb3202a), gift(x - 1.5, z - 0.6, 0.7, i), gift(x - 1.1, z + 0.8, 0.5, i + 2))
    }
  }
  for (const t of things) if (t.make !== 'house') t.y = poolSnow
  things.push(
    fir(61.6, 0, 7),
    thing('arch', 209.4, 0, PI / 2, 0, 5.4, { w: 10, h: 5.4, words: 1 }),
    thing('sleigh', 204.4, -0.9, 0, [2.3, 1.2], 1.3),
    deer(207.2, -0.9, 0),
    snowman(203.6, 1.6, PI / 2, 0xb3202a),
  )
  for (const t of treesAlong) things.push(wound(t.x, t.z, t.h))
  for (const [x, z] of fairPoles) things.push(thing('pole', x, z, 0, 0.14, 5.4, { h: 5.4 }))
  // Zigzag of warm bulbs from side to side over the dry basins.
  for (let i = 1; i < fairPoles.length; i++) {
    const [a, b] = [fairPoles[i - 1], fairPoles[i]]
    strings.push({ a: [a[0], 5.2, a[1]], b: [b[0], 5.2, b[1]], sag: 0.8 })
    if (i > 1) strings.push({ a: [fairPoles[i - 2][0], 5.2, fairPoles[i - 2][1]], b: [b[0], 5.2, b[1]], sag: 1 })
  }
  return { name: 'Shahumyan Park fair', frame: garden, x: 118, z: 0, reach: 300, things, strings, posts: archPosts(209.4, 0, PI / 2, 10), pools: true }
}
// Lights wound round the trunk and the first branches of a tree.
const wound = (x, z, h) => thing('woundTree', x, z, 0, 0, 0, { h, r: 0.022 * h })
const archPosts = (x, z, yaw, w) => [-1, 1].map((k) => ({ x: x + (k * w * cos(yaw)) / 2, z: z - (k * w * sin(yaw)) / 2, r: 0.24, h: 4 }))

// The ice. Its fence follows the stone rim of the pond, with one gate on the side of
// the Opera and the footbridge left open.
export const board = 1.06
export const gate = { u: 35.3, v: 68.6, half: 1.35 }
export const iceLevel = 0.035
export function rinkGate(x, z) {
  if (abs(x + 5971) > 9 || abs(z - 3071.5) > 9) return false
  const q = avenue.local(x, z)
  return abs(q.z - gate.v) < gate.half && q.x < gate.u + 2.4 && q.x > gate.u - 2.4
}
const icePoles = [
  [34, 75, 88.8, 66],
  [36.2, 82.4, 98.6, 53],
  [33.6, 61.6, 74.4, 88],
  [40.4, 51.6, 62.6, 91.4],
  [53.6, 44.4, 82.6, 74.6],
]
function lake() {
  const blue = 'blue'
  const things = [
    thing('tent', 26.9, 79.2, PI / 2, [5.6, 3.8], 3.4),
    house(24.6, 58.4, PI / 2, 6, { wall: blue }),
    house(24.6, 61.6, PI / 2, 0, { wall: blue }),
    fir(31.6, 92.2, 8.5),
    gifts(33.9, 91.2, 0.8, 4),
    snowman(31.9, 71.4, PI / 2, 0x27508f),
    snowman(31.7, 65.9, PI / 2, 0xb3202a),
  ]
  // Two rows on the south shore, with the pianist between them.
  ;[39.4, 43.1, 46.8, 50.5, 68.6, 72.3, 76].forEach((u, i) => things.push(house(u, 95.6, PI, i, { wall: i % 3 === 1 ? 'brown' : blue })))
  const strings = []
  for (const [a, b, c, d] of icePoles) {
    things.push(thing('pole', a, b, 0, 0.14, 6.4, { h: 6.4 }), thing('pole', c, d, 0, 0.14, 6.4, { h: 6.4 }))
    strings.push({ a: [a, 6.2, b], b: [c, 6.2, d], sag: 1.1, colour: 'ivory' })
  }
  return { name: 'Swan Lake rink', frame: avenue, x: 60, z: 66, reach: 300, things, strings, rink: true }
}

// Two rows of kiosks look at each other over a lane on the lawn beside the middle
// path. The pools lie on the other side of it.
function seasonsPark() {
  const things = [],
    strings = [],
    tower = [36.7, -8.4]
  things.push(thing('tower', tower[0], tower[1], 0, 0.95, 10, { h: 10 }))
  let n = 0
  for (const [v, row] of [
    [-12.9, [14.5, 18.7, 30.4, 34.6, 38.8, 43, 50.5, 54.7]],
    [-3.9, [15.6, 19.8, 30.4, 34.6, 38.8, 50.5, 54.7, 58.9]],
  ])
    for (const u of row) {
      const side = v < -8 ? 1 : -1
      things.push(thing('kiosk', u, v, side > 0 ? 0 : PI, [3.3, 2.75], 2.9, { kind: n++ }))
      if (abs(u - tower[0]) < 21) strings.push({ a: [tower[0], 9.6, tower[1]], b: [u, 2.85, v + side * 1.2], sag: 0.35, colour: 'ivory' })
    }
  for (const [u, v] of [[17.2, -6.6], [32.4, -10.2], [41.2, -7], [52.8, -10.3], [56.8, -6.5]]) things.push(thing('barrel', u, v, 0, 0.32, 0.95))
  things.push(fir(64.6, -8.4, 7.5), gifts(62.4, -7, 0.8), gifts(62.6, -10.2, 0.7), snowman(29.3, -8.2, 0.4, 0xb3202a), deer(48.8, -8.6, 0.6))
  return { name: 'Seasons Park', frame: seasons, x: 38, z: -8, reach: 260, things, strings }
}

function khachkars() {
  const things = [...parkTrees.map(([x, z, h]) => wound(x, z, h)), thing('arch', -1.4, -27, 0, 0, 4.8, { w: 7.4, h: 4.8, words: 0 }), fir(8.6, -34, 6.5), gifts(6.4, -33, 0.8), gifts(10.8, -32.6, 0.7), deer(-8, -60, 0.4), snowman(5.4, -58.6, 0.2, 0x1f5f46)]
  return { name: 'Khachkar Park', frame: marketAxis, x: -1, z: -60, reach: 220, things, posts: archPosts(-1.4, -27, 0, 7.4) }
}
// Trees of the Opera gardens carry lights. What else stands on Freedom Square this year
// is not known, so nothing is invented there.
const opera = { name: 'Freedom Square', frame: avenue, x: 0, z: 10, reach: 240, things: [], grove: (u, v) => abs(u) < 24 && v > -66 && v < 92 }
export const places = [square(), shahumyan(), lake(), seasonsPark(), khachkars(), opera]

// Collisions. One small grid over all solids, in metres of the city.
const cell = 8,
  grid = new Map()
export const solids = []
// A replacement shop list retires just its own entries. The permanent
// winter sights share this index and may still be standing in the same cell.
export function retireSolids(items) {
  if (!items.size) return
  for (const [key, row] of grid) {
    const kept = row.filter(s => !items.has(s))
    if (kept.length) grid.set(key, kept)
    else grid.delete(key)
  }
  for (let i = solids.length-1; i >= 0; i--) if (items.has(solids[i])) solids.splice(i,1)
  for (const s of items) spared.delete(s)
  items.clear()
}
export function addSolid(s) {
  s.reach = s.r ?? hypot(s.w, s.d) / 2
  solids.push(s)
  for (let i = floor((s.x - s.reach - 1) / cell); i <= floor((s.x + s.reach + 1) / cell); i++)
    for (let j = floor((s.z - s.reach - 1) / cell); j <= floor((s.z + s.reach + 1) / cell); j++) {
      const key = i + ',' + j
      if (!grid.has(key)) grid.set(key, [])
      grid.get(key).push(s)
    }
}
for (const place of places) {
  const { frame: f } = place
  const add = (x, z, shape) => addSolid({ ...shape, ...f.world(x, z), place: place.name })
  for (const t of place.things) {
    if (!t.solid) continue
    if (typeof t.solid === 'number') add(t.x, t.z, { r: t.solid, h: t.y + t.h, make: t.make })
    else {
      const yaw = t.yaw - f.angle
      add(t.x, t.z, { w: t.solid[0], d: t.solid[1], c: cos(yaw), s: sin(yaw), h: t.h, make: t.make })
    }
  }
  for (const q of place.posts ?? []) add(q.x, q.z, { r: q.r, h: q.h, make: 'post' })
}
// Whoever stands where a stall appears can walk out first, as with the tree.
const spared = new Set()
const clear = 1.4
function near(s, p, gap) {
  return hypot(p.x - s.x, p.z - s.z) < s.reach + gap
}
export function spare(p) {
  spared.clear()
  if (!winter.value || !p) return
  for (const s of solids) if (near(s, p, clear + 1.6)) spared.add(s)
}
export function settle(p) {
  for (const s of spared) if (!near(s, p, clear + 1.8)) spared.delete(s)
}
onSeason(spare)

export function winterContact(x, z, r, y = 0) {
  if (!winter.value) return null
  const list = grid.get(floor(x / cell) + ',' + floor(z / cell))
  if (!list) return null
  let found = null,
    best = r
  for (const s of list) {
    if (y > s.h || spared.has(s)) continue
    const dx = x - s.x,
      dz = z - s.z
    let q, d
    if (s.r) {
      const l = hypot(dx, dz)
      d = l - s.r
      if (d >= best) continue
      const k = l ? max(0.001, d) / l : 0
      q = l ? { x: dx * k, z: dz * k } : { x: 0, z: 0.001 }
    } else {
      // Into the frame of the box: +z is the side of the counter.
      const u = dx * s.c - dz * s.s,
        v = dx * s.s + dz * s.c
      const eu = abs(u) - s.w / 2,
        ev = abs(v) - s.d / 2
      d = eu > 0 || ev > 0 ? hypot(max(0, eu), max(0, ev)) : max(eu, ev)
      if (d >= best) continue
      let a, b
      if (d > 0) {
        a = max(0, eu) * Math.sign(u)
        b = max(0, ev) * Math.sign(v)
      } else if (eu > ev) (a = 0.001 * (Math.sign(u) || 1)), (b = 0)
      else (a = 0), (b = 0.001 * (Math.sign(v) || 1))
      q = { x: a * s.c + b * s.s, z: b * s.c - a * s.s }
    }
    best = max(0, d)
    found = q
    if (!best) break
  }
  return found
}
export const inPlace = (place, p, gap = 0) => {
  const c = place.frame.world(place.x, place.z)
  return hypot(p.x - c.x, p.z - c.z) < place.reach + gap
}
