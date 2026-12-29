// Factory halls, depots, transformer houses and rows of garages.
import { door as entrance, level, pane, post, slab } from './lowParts.js'
import { takeBack } from './lowSkin.js'
import { choose, dice } from './lowPlan.js'
import { hallPlan } from './hallPlan.js'
import { windowCode } from '../wallCode.js'

const paint = 21,
  tuff = 32,
  panels = 35,
  concrete = 37,
  blocks = 39,
  sheet = 42,
  plastic = 48,
  panes = 54, // small steel panes, some of them boarded up
  rust = 0x6d5546
// Nobody paints a garage like his neighbour does.
const doors = [0x5d6b5c, 0x6f5444, 0x5f6b74, 0x7a7770, 0x4f5f58, 0x84705c, 0x6a4a3c, 0x8b8f8c]

// Steel glazing. At night one bay in ten has a light on.
function glazing(f, x, lo, hi, w, tint, chance) {
  const l = x - w / 2,
    r = x + w / 2,
    z = 0.045
  f.face(
    [[l, lo, z], [r, lo, z], [r, hi, z], [l, hi, z]],
    windowCode(panes, w, hi - lo, chance < 0.1 ? 0.1 : 0.4 + chance * 0.55),
    tint,
    [[0.004, 0.006], [0.996, 0.006], [0.996, 0.994], [0.004, 0.994]],
  )
}
// Two leaves of ribbed sheet, in one of them a small door.
function gate(f, x, y, w, h, tint, wicket = false) {
  f.panel(x, y - 0.4, y + h + 0.12, 0.03, w + 0.28, 0x4b4642, paint)
  f.panel(x, y - 0.05, y + h, 0.055, w, tint, sheet)
  f.panel(x, y - 0.05, y + h, 0.08, 0.05, 0x2c2826, paint)
  if (wicket) {
    f.panel(x + w * 0.25, y + 0.1, y + 2.05, 0.08, 0.86, tint, paint, 0.72)
    f.panel(x + w * 0.25 - 0.33, y + 1, y + 1.16, 0.105, 0.06, 0xb9b4a8, paint)
  }
}
const highest = (grade, x, r) => Math.max(grade(x - r), grade(x), grade(x + r))

function garages(q, plan) {
  const { f, w, top, id, k, primary, grade, reserved } = q
  if (!primary && w < 7) return
  const n = Math.max(1, Math.floor(w / 3.29)),
    bay = w / n
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5) * bay - w / 2,
      wide = Math.min(2.9, bay - 0.5),
      // The gate stands on the ground in front of it, not on the highest corner.
      y = highest(grade, x, wide / 2),
      high = Math.min(2.35, top - 0.3 - y)
    if (high < 1.6 || wide < 1.4 || reserved(x, wide / 2)) continue
    const own = id + k * 31 + j
    gate(f, x, y, wide, high, choose(doors, own, 4), dice(own, 5) < 0.4)
  }
  slab(f, 0, top - 0.16, top + 0.05, 0, 0.16, w + 0.1, plan.wall, 'fb', concrete)
}
function box(q) {
  const { f, w, top, id, k, primary, door, grade, reserved } = q
  if (primary && door && w > 1.7) {
    const y = highest(grade, door.x, 0.6),
      high = Math.min(2.2, top - 0.25 - y)
    if (high > 1.7) gate(f, door.x, y, Math.min(1.7, w - 0.5), high, choose(doors, id, 4))
  }
  // Louvres under the roof.
  for (let x = -w / 2 + 1.1; x < w / 2 - 0.9; x += 2.6)
    if (dice(id + k * 7, Math.round(x * 4) + 60) < 0.45 && !reserved(x, 0.6) && (!primary || !door || Math.abs(x - door.x) > 1.7))
      for (let i = 0; i < 4; i++) f.panel(x, top - 0.95 + i * 0.15, top - 0.85 + i * 0.15, 0.03, 0.8, 0x5a5650, paint)
}
function office(q, plan) {
  const { f, w, h, ground, top, id, k, primary, door, grade, reserved } = q
  const floors = Math.max(1, Math.round(h / 3.8)),
    step = h / floors
  if (w < 2.4) return
  const n = Math.max(1, Math.round((w - 0.6) / 2.75)),
    bay = w / n,
    wide = Math.min(1.75, bay - 0.7),
    white = dice(id, 7) < 0.6
  for (let j = 0; j < floors; j++)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * bay - w / 2,
        lo = ground + j * step + 1,
        hi = lo + Math.min(1.9, step - 1.5)
      if (lo < highest(grade, x, 0.8) + 0.6) continue
      if (j === 0 && (reserved(x, wide / 2) || (door && Math.abs(x - door.x) < 1.2 + wide / 2))) continue
      const old = !white || dice(id + k * 13 + i, j + 20) < 0.2
      pane(f, x, lo, hi, wide, old ? 49 : plastic, old ? 0xa9a294 : 0xd8d8d4, plan.wall)
    }
  if (primary && door) entrance(f, door.x, door.y, 1.5, choose(doors, id, 4), { leaf: 'steel', flip: 1 })
}
function works(q, plan) {
  const { f, w, h, ground, top, id, k, primary, door, grade, reserved } = q
  if (w < 5) return
  const n = Math.max(1, Math.round(w / 6)),
    bay = w / n,
    steel = dice(id, 8) < 0.5 ? 0x77756e : 0x8c8576
  // Tuff halls have one tall band of glass, halls of panels a strip on each storey.
  const bands = []
  if (plan.form === 'works') bands.push([ground + h * (h > 9 ? 0.4 : 0.45), top - Math.max(0.8, h * 0.12)])
  else for (let y = ground + (h > 7 ? 3 : 2.4); y + 2.2 < top - 0.7; y += 4.8) bands.push([y, y + 2.1])
  if (!bands.length) bands.push([top - 2.2, top - 0.8])
  // A panel hall just too short for two strips still needs daylight above
  // the halfway line. Extend the existing glass without adding a row of bays.
  if (plan.form === 'panel' && bands.length === 1)
    bands[0][1] = Math.max(bands[0][1], ground + h * 0.55)
  const first = bands[0][0]
  for (const [m, [lo, hi]] of bands.entries()) {
    slab(f, 0, lo - 0.16, lo, 0, 0.16, w - 0.5, 0xa39d92, 'ftb', concrete)
    slab(f, 0, hi, hi + 0.2, 0, 0.1, w - 0.5, 0x9b958b, 'fb', concrete)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * bay - w / 2,
        own = id + k * 97 + i * 7 + m * 3
      // Here and there a bay was bricked up long ago.
      if (dice(own, 11) < 0.08) f.panel(x, lo, hi, 0.03, bay - 0.5, 0xb39c8c, blocks)
      else glazing(f, x, lo, hi, bay - (plan.form === 'works' ? 0.22 : 0.5), steel, dice(own, 12))
    }
  }
  const every = 4 + (id % 3),
    at = primary && door ? Math.floor((door.x + w / 2) / bay) % every : (k + id) % every
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * bay - w / 2,
      y = highest(grade, x, 1.9),
      room = first - 0.5 - y,
      own = id + k * 53 + i
    if (reserved(x, 1.9)) continue
    if (i % every === at && (n > 2 || primary) && room > 2.3) {
      const high = Math.min(3.9, room)
      gate(f, x, y, 3.5, high, choose(doors, own, 4), true)
      if (room - high > 0.35) slab(f, x, y + high + 0.2, y + high + 0.36, 0, 0.9, 4.2, 0x9b958b, 'ftb', concrete)
    } else if (dice(own, 13) < 0.4 && room > 2.9) pane(f, x, y + 1.5, y + 2.7, 1.7, panes, steel, 0xa39d92)
  }
  // Rain pipes, and on the short sides a ladder to the roof.
  for (let i = 3; i < n; i += 4) {
    const x = i * bay - w / 2
    if (!reserved(x, 0.3)) post(f, x, grade(x) + 0.2, top - 0.1, 0.24, 0.12, 0x6f6a62)
  }
  if (!primary && w < 45 && h > 7) {
    const x = w / 2 - 0.75,
      from = Math.max(grade(x) + 2.4, ground + 2.4)
    for (const s of [-1, 1]) f.panel(x + s * 0.24, from, top + 0.9, 0.36, 0.05, rust, paint)
    for (let y = from + 0.2; y < top + 0.8; y += 0.38) f.panel(x, y, y + 0.035, 0.35, 0.44, rust, paint)
    for (const y of [from + 0.4, (from + top) / 2, top - 0.5]) level(f, x - 0.26, x + 0.26, 0, 0.36, y, rust)
  }
}

export function hall(wall) {
  const { f, w, h, top, tint, building, primary, grade, add } = wall
  const plan = hallPlan(building),
    z = takeBack(wall) ? 0 : 0.02,
    bottom = Math.min(grade(-w / 2), grade(w / 2)) - 0.72
  // The colour may be mapped, so the wall keeps what the far city shows.
  const skin = plan.form === 'panel' ? panels + 0.3 : plan.form === 'garages' || plan.form === 'box' ? blocks : tuff + 0.25
  f.panel(0, bottom, top, z, w, tint, skin)
  if (plan.form === 'panel') f.panel(0, bottom, top - h + 0.6, z + 0.03, w, 0x8d877d, concrete)
  const q = { ...wall, id: building.id, primary, reserved: wall.reserved }
  if (w > 1.4) ({ garages, box, office, works, panel: works })[plan.form](q, { ...plan, wall: tint })
  if (w > 2.92) add(0, top + 0.03, 0.018, w + 0.14, 0.236, 0.46, 0x6d6561)
  return true
}
