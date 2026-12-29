// Benches, lamps and tables that were built by hand, at the sights and in the detailed
// streets, as things for breaking.js. Each has its own measures, so each gets a rule of its
// own, made from the one in breakables.js that is most like it.
import { breakables, made } from './breakables.js'
import { carWall } from './carWalls.js'
import { onStreetMap } from './sites.js'

const { abs, atan2, max, min, round } = Math
const like = { post: 'bollard', table: 'set', advert: 'poster' }
const rules = new Map()
// w and d: half the width and depth of what a car runs into, more: what stands out of it.
export function ruleOf(kind, w, h, d, more = []) {
  const name = kind === 'lamp' ? (h < 4.4 ? 'globe' : 'classic') : (like[kind] ?? kind)
  const base = made[name] ?? breakables[name]
  if (!base) return null
  const cm = (v) => round(v * 20) / 20,
    key = [kind, w, h, d, ...more.flat()].map((v) => (v.toFixed ? cm(v) : v)).join(' ')
  if (!rules.has(key)) {
    // A longer bench is a heavier one.
    const long = kind === 'bench' ? min(2, max(w, d) / 0.85) : 1
    rules.set(key, { ...base, mass: base.mass * long, size: [w, h, d], foot: [w, d], more, height: undefined })
  }
  return rules.get(key)
}

// What endProp() and endThing() in engine.js have collected, as a thing in the world. The
// place it belongs to may be turned and moved, its boxes know how.
export function thingOf(o) {
  const parts = []
  let last
  const more = { left: [0, 0, 0], right: [0, 0, 0], back: [0, 0, 0], front: [0, 0, 0] },
    // Its boxes are placed without its own turn.
    turn = o.angle ?? 0,
    c = Math.cos(turn),
    s = Math.sin(turn)
  for (const { mesh, i, matrix, flat, glow } of o.parts) {
    if (last?.batch === mesh && last.from + last.count === i && last.flat === flat && last.glow === glow) last.count++
    else parts.push((last = { batch: mesh, from: i, count: 1, flat, glow }))
    if (flat) continue
    const e = matrix.elements,
      X = e[12] - o.x,
      Z = e[14] - o.z,
      p = [X * c + Z * s, e[13] - o.y, Z * c - X * s]
    if (p[0] < more.left[0]) more.left = p
    if (p[0] > more.right[0]) more.right = p
    if (p[2] < more.back[2]) more.back = p
    if (p[2] > more.front[2]) more.front = p
  }
  if (!parts.length) return null
  const { mesh } = o.parts[0]
  mesh.updateWorldMatrix(true, false)
  const m = mesh.matrixWorld.elements.slice(),
    wide = Object.values(more).filter(([x, , z]) => abs(x) > o.w + 0.1 || abs(z) > o.d + 0.1),
    rule = ruleOf(o.kind, o.w, o.high, o.d, wide)
  if (!rule) return null
  return {
    kind: o.kind,
    rule,
    x: m[0] * o.x + m[4] * o.y + m[8] * o.z + m[12],
    y: m[1] * o.x + m[5] * o.y + m[9] * o.z + m[13],
    z: m[2] * o.x + m[6] * o.y + m[10] * o.z + m[14],
    angle: atan2(-m[2], m[0]) - turn,
    parts,
    frame: m,
  }
}

// Only props from the mapped world belong to the city collision index.
// The original set has its own obstacles and knockProp in impacts.js.
// Its benches can share x,z with Avan, so separate them at construction.
export function storyProps(list, build) {
  const first = list.length
  try {
    return build()
  } finally {
    list.length = first
  }
}

let places = 0
export function bringMade(list, { bring, claim }) {
  const waiting = [],
    things = []
  for (const o of list.splice(0)) {
    const q = o.parts?.[0]?.mesh.parent && thingOf(o)
    if (!q || !onStreetMap(q.x, q.z)) continue
    // A bush in a pot: streetTrees.js draws it, and has it a moment later.
    if (o.bush && !o.bush.spot) {
      waiting.push(o)
      continue
    }
    if (o.bush) {
      Object.assign(o.bush.spot, { thing: q, rise: o.bush.inst.position.y - o.y })
      Object.assign(q, { tree: o.bush.spot, bush: true })
    }
    // Its own wall, and those that others have set for it.
    o.of = q
    if (o.light) o.light.of = q
    claim(q, o.w + 0.12, o.d + 0.12)
    carWall.claim(q, o.w + 0.35, o.d + 0.35)
    things.push(q)
  }
  list.push(...waiting)
  if (things.length) bring('place ' + ++places, things)
  return things.length
}
