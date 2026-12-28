import { meterPosition } from '../entrances.js'
// Private houses of one and two floors: 12,700 of them, nearly half of the map.
// Nine designs, seen on the lanes of Kond, Nork, Kanaker, Arabkir and Sari
// Tagh. They have to be cheap: a house costs no more triangles than the plain
// box with sills that stood here before (see tests/low.test.js).
import {
  aircon, cheek, dish, door, garage, gas, gate, gutter, lid, pane, post, rail, slab, surround, veranda, washing,
} from './lowParts.js'
import { arched, beams, gasBox, mast, mendedFromAbove, summerRoof, wallOf } from './lowQuarter.js'
import { roofEdge } from './lowRoof.js'
import { basalt, blocks, boards, concrete, dice, lowPlan, plaster, rough, rubble, sheet, slabs } from './lowPlan.js'
import { takeBack } from './lowSkin.js'
import { stairs, stairsOf } from './lowStairs.js'
import { roadAhead } from './stalinPlan.js'
import partly from './partly.json' with { type: 'json' }

const paint = 21
// Kept as they were: no house looks like these.
const others = new Set([
  'mosque', 'church', 'bridge', 'gazebo', 'pavilion', 'toilets', 'historic', 'train_station', 'transportation',
  'stable', 'substation', 'guardhouse',
])
// Houses with a front of their own on some walls: the other walls fit to it.
const shared = new Set(partly)
const grandRoofs = new Set(['onion', 'dome', 'round'])

// Free stretches of a wall between the things that already stand in it.
function free(half, taken) {
  const out = []
  let at = -half + 0.35
  for (const [x, l, r] of [...taken].sort((a, b) => a[0] - a[1] - (b[0] - b[1]))) {
    if (x - l - at > 0.8) out.push([at, x - l])
    at = Math.max(at, x + r)
  }
  if (half - 0.35 - at > 0.8) out.push([at, half - 0.35])
  return out
}
const middle = ([a, b]) => (a + b) / 2
const room = ([a, b]) => b - a
const widest = (list) => list.reduce((m, s) => (!m || room(s) > room(m) ? s : m), null)

// Windows of one floor, evenly spread over the free stretches.
function windows(q, y, taken, { w = 1.35, h = 1.45, sill = 0.95, span = 3.1, most = 9, draw }) {
  const { half, plan, reserved, j } = q
  let n = 0
  for (const s of free(half, taken)) {
    const count = Math.min(most, Math.max(1, Math.round(room(s) / span)))
    if (room(s) < w + 0.3) continue
    for (let i = 0; i < count; i++) {
      const x = s[0] + ((i + 0.5) * room(s)) / count
      if (j === 0 && reserved(x, w / 2 + 0.2)) continue
      n++
      if (draw) draw(x, y + sill, y + sill + h, w)
      else pane(q.f, x, y + sill, y + sill + h, w, plan.glass, plan.frame, plan.trim)
    }
  }
  return n
}
// Small windows towards the lane have bars.
const barred = (q) => (x, lo, hi, w) => pane(q.f, x, hi - 0.95, hi, Math.min(w, 1.05), 56, 0xe4e2da, q.plan.trim)

// The way in, and how much of the wall it needs. The number plate hangs 1.4 m
// beside the door, on the side of the longer wall.
function entrance(q, wide = 0.98, canopy = true) {
  const { door: d, plan, half, f } = q
  if (!d) return []
  const w = Math.min(wide, half * 2 - 0.5)
  if (w < 0.7) return []
  door(f, d.x, d.y, w, plan.metal, plan, canopy)
  return [d.x < 0 ? [d.x, w / 2 + 0.3, 1.72] : [d.x, 1.72, w / 2 + 0.3]]
}
function yardGate(q, taken) {
  const { door: d, plan, half, f, ground } = q
  if (!d) return []
  const w = Math.min(2.6, 2 * (half - Math.abs(d.x)) - 0.7)
  if (w < 1.9) return entrance(q)
  gate(f, d.x, d.y, w, 2.25, plan.metal, plan.flip)
  // Stone posts carry the gate, the plate with the number hangs on one of them.
  for (const s of [-1, 1]) slab(f, d.x + s * (w / 2 + 0.28), d.y - 0.4, d.y + 2.62, 0, 0.2, 0.42, plan.trim, 'fst', slabs)
  lid(f, d.x - w / 2 - 0.5, d.x + w / 2 + 0.5, d.y + 2.68, d.y + 2.5, 0.62, plan.tin)
  return [[d.x, w / 2 + 0.55, w / 2 + 0.55]]
}
function carDoor(q, taken, share) {
  const { half, plan, f, grade, reserved, ground } = q
  if (dice(plan.id, 20) > share) return
  const s = widest(free(half, taken))
  if (!s || room(s) < 3.1) return
  const x = plan.flip < 0 ? s[0] + 1.6 : s[1] - 1.6
  const y = grade(x)
  if (reserved(x, 1.5) || y < ground - 1.4) return
  garage(f, x, y, 2.6, 2.3, plan.metal)
  taken.push([x, 1.5, 1.5])
}
// Pipes, air conditioners and dishes. Every household has some of them.
function belongings(q, taken) {
  const { f, half, plan, ground, step, floors, top, grade, front, w, k } = q
  const { id } = plan,
    r = (n) => dice(id + k * 7919, n)
  if (front && w > 4.5 && r(30) < 0.62) {
    const y = ground + Math.min(step, 3.62) - 0.27,
      down = meterPosition(q.building.profile.entrances, k, w, plan.flip * (half - 0.32))
    if (down != null) gas(f, -half, half, y, down, grade(down) + 0.35, plan.pipe)
  }
  if (r(31) < (front ? 0.6 : 0.3)) gutter(f, -plan.flip * (half - 0.14), grade(-plan.flip * half) + 0.2, top - 0.2)
  if (w > 5 && Math.abs(q.airX) < half && r(32) < (front ? 0.34 : 0.2)) {
    const y = floors > 1 ? ground + step + 0.35 : ground + 2.52
    if (y + 0.7 < top && !taken.some(([x, a, b]) => q.airX > x - a - 0.5 && q.airX < x + b + 0.5)) aircon(f, q.airX, y)
  }
  // Under the eaves on an arm, or on a pole at the edge of a flat roof.
  if (r(33) < 0.24) {
    const eaves = ['hip', 'gable', 'sheet'].includes(plan.roof.shape),
      x = plan.flip * half * 0.72
    if (!eaves) post(f, x, top - 0.3, top + 0.75, 0.295, 0.05, 0x7b7d7b)
    dish(f, x, eaves ? top - 0.85 : top + 0.72, eaves ? 0.62 : 0.4, eaves)
  }
}

const fronts = {
  // Tuff above, dark stone below, and a long glazed balcony over the street.
  villa(q) {
    const { f, ground, step, half, top, floors, plan } = q
    const deck = ground + step
    base(q, deck, dice(plan.id, 21) < 0.55 ? [basalt, plan.base ?? 0x75706b] : [rough, plan.base ?? 0x86766a])
    slab(f, 0, deck - 0.12, deck + 0.1, 0, 0.09, q.w, plan.trim, 'fbt')
    const taken = entrance(q)
    carDoor(q, taken, 0.62)
    q.j = 0
    windows(q, ground, taken, { w: 1, draw: barred(q) })
    q.j = 1
    const up = []
    if (q.w > 4.4) {
      const w = q.w < 7 ? q.w - 0.5 : q.w * (0.52 + 0.3 * dice(plan.id, 22)),
        x = plan.flip * (half - w / 2 - 0.25)
      const aprons = [[sheet, plan.metal], [boards, plan.wood], [plaster, 0xc9c2b4], [slabs, plan.trim]]
      const apron = aprons[Math.floor(dice(plan.id, 23) * 4)]
      for (let j = 1; j < floors; j++) {
        const y = ground + j * step
        veranda(f, x - w / 2, x + w / 2, y - 0.06, Math.min(j === floors - 1 ? top - 0.5 : y + step - 0.35, y + 2.75), 0.95, plan, apron)
      }
      up.push([x, w / 2 + 0.3, w / 2 + 0.3])
    }
    for (let j = 1; j < floors; j++) {
      q.j = j
      windows(q, ground + j * step, up, {})
    }
    return taken
  },
  // Concrete frame and grey blocks. The money went into the windows first.
  raw(q) {
    const { f, ground, step, half, top, floors, plan, w } = q
    frame(q)
    const taken = entrance(q)
    carDoor(q, taken, 0.5)
    for (let j = 0; j < floors; j++) {
      q.j = j
      const hole = []
      if (j && w > 5 && dice(plan.id, 24) < 0.6) {
        const x = plan.flip * -half * 0.42,
          y = ground + j * step,
          b = Math.min(3.2, w * 0.42)
        const kind = dice(plan.id, 25)
        if (kind < 0.3) veranda(f, x - b / 2, x + b / 2, y - 0.1, Math.min(top - 0.35, y + 2.7), 1.05, plan, [sheet, plan.metal])
        else {
          slab(f, x, y - 0.16, y, 0, 1.05, b, 0xa39e95, 'fbts', concrete)
          rail(f, x - b / 2, x + b / 2, y, 1.02, kind < 0.65 ? 'iron' : 'sheet', plan.metal)
          pane(f, x, y + 0.05, y + 2.3, 1.7, plan.glass, plan.frame)
          if (kind > 0.45 && kind < 0.82) washing(f, x - b / 2 + 0.15, x + b / 2 - 0.15, y + 0.96, 1.09, kind)
        }
        hole.push([x, b / 2, b / 2])
      }
      windows(q, ground + j * step, j ? hole : taken, {
        w: 1.45,
        draw: (x, lo, hi, ww) => pane(f, x, lo, hi, ww, plan.glass, plan.frame, 0, 0xaaa59b),
      })
    }
    return taken
  },
  // The solid tuff house of the 1950s to 1980s: even windows in stone frames.
  clad(q) {
    const { f, ground, step, top, floors, plan, w, door: d } = q
    slab(f, 0, ground + step - 0.1, ground + step + 0.12, 0, 0.1, w, plan.trim, 'fbt')
    const taken = entrance(q, 1.1)
    if (w > 11) carDoor(q, taken, 0.5)
    const cut = (x, lo, hi, ww) => {
      surround(f, x, lo, hi, ww, plan.trim)
      pane(f, x, lo, hi, ww, plan.glass, plan.frame, plan.trim)
    }
    q.j = 0
    windows(q, ground, taken, { w: 1.3, h: 1.55, draw: cut })
    for (let j = 1; j < floors; j++) {
      const y = ground + j * step,
        up = []
      q.j = j
      if (j === 1 && d && w > 5 && Math.abs(d.x) < q.half - 1.3 && dice(plan.id, 24) < 0.7) {
        const b = 2.3,
          kind = dice(plan.id, 25)
        if (kind > 0.74) veranda(f, d.x - b / 2, d.x + b / 2, y - 0.14, Math.min(top - 0.35, y + 2.7), 1.02, plan, [slabs, plan.trim])
        else {
          slab(f, d.x, y - 0.14, y + 0.06, 0, 1.02, b, plan.trim, 'fbts')
          rail(f, d.x - b / 2, d.x + b / 2, y + 0.06, 0.96, kind < 0.4 ? 'stone' : 'iron', kind < 0.4 ? plan.trim : 0x2f3133)
          pane(f, d.x, y + 0.08, y + 2.42, 1.35, plan.glass, plan.frame)
        }
        up.push([d.x, 1.25, 1.25])
      }
      windows(q, y, up, { w: 1.3, h: 1.6, draw: cut })
    }
    return taken
  },
  // Plaster, stone corners, big panes: a house of the last twenty years.
  plaster(q) {
    const { f, ground, step, half, floors, plan, w, bottom, top } = q
    for (const s of [-1, 1]) f.panel(s * (half - 0.22), bottom, top, 0.045, 0.44, plan.trim, slabs)
    const taken = entrance(q, 1.15)
    carDoor(q, taken, 0.75)
    q.j = 0
    const big = (x, lo, hi, ww) => {
      f.panel(x, lo - 0.14, hi + 0.14, 0.02, ww + 0.28, 0xf0ece0, paint)
      pane(f, x, lo, hi, ww, plan.glass, plan.frame, 0xe6e1d4)
    }
    windows(q, ground, taken, { w: 1.7, h: 1.65, sill: 0.85, span: 3.7, draw: big })
    for (let j = 1; j < floors; j++) {
      const y = ground + j * step,
        up = []
      q.j = j
      if (j === 1 && w > 5.5) {
        const b = Math.min(5.2, w * 0.5),
          x = -plan.flip * (half - b / 2 - 0.6),
          stone = dice(plan.id, 25) < 0.4
        slab(f, x, y - 0.18, y + 0.05, 0, 1.12, b, 0xe2dccd, 'fbts')
        rail(f, x - b / 2, x + b / 2, y + 0.05, 1.05, stone ? 'stone' : 'iron', stone ? 0xe2dccd : 0x2b2c2e)
        pane(f, x, y + 0.08, y + 2.45, Math.min(2.7, b - 0.8), plan.glass, plan.frame)
        up.push([x, b / 2 + 0.1, b / 2 + 0.1])
      }
      windows(q, y, up, { w: 1.6, h: 1.6, sill: 0.85, span: 3.5, draw: big })
    }
    return taken
  },
  // Old houses with an open wooden gallery along the whole upper floor.
  gallery(q) {
    const { f, ground, step, half, floors, top, plan, w } = q
    const y = ground + (floors - 1) * step
    base(q, ground + step, plan.kind === rubble ? [plaster, plan.base ?? 0xa19a8f] : [rubble, plan.base ?? 0x9a8876])
    const taken = entrance(q)
    q.j = 0
    windows(q, ground, taken, { w: 1, draw: barred(q) })
    for (q.j = 1; q.j < floors - 1; q.j++) windows(q, ground + q.j * step, [], {})
    const deep = 1.15,
      n = Math.max(1, Math.round(w / 2.5)),
      high = top - 0.42
    slab(f, 0, y - 0.16, y, 0, deep, w - 0.16, plan.wood, 'fbs')
    for (let i = 0; i <= n; i++) post(f, (i / n - 0.5) * (w - 0.3), y, high, deep - 0.08, 0.13, plan.wood)
    const iron = dice(plan.id, 25) < 0.4
    rail(f, -half + 0.12, half - 0.12, y, deep - 0.06, iron ? 'iron' : 'boards', iron ? plan.metal : plan.wood)
    f.panel(0, high - 0.16, high, deep - 0.02, w - 0.16, plan.wood, paint)
    const hung = dice(plan.id, 53)
    if (hung < 0.45) washing(f, -half + 0.3, Math.min(half, -half + 4) - 0.3, y + 0.98, deep + 0.03, hung)
    lid(f, -half - 0.1, half + 0.1, high + 0.36, high, deep + 0.28, plan.tin)
    q.j = 1
    windows(q, y, [], { w: 1.2, h: 1.95, sill: 0.25, span: 2.5, draw: (x, lo, hi, ww) => pane(f, x, lo, hi, ww, 49, plan.wood) })
    return taken
  },
  // The house turns its back on the lane: a steel gate and hardly a window.
  lane(q) {
    const { f, ground, step, floors, plan, w } = q
    const taken = yardGate(q)
    q.j = 0
    windows(q, ground, taken, { w: 1, span: 4.6, most: 2, draw: barred(q) })
    for (let j = 1; j < floors; j++) {
      q.j = j
      windows(q, ground + j * step, [], { w: 1.4, span: 3.4 })
    }
    if (floors > 1) slab(f, 0, ground + step - 0.1, ground + step + 0.08, 0, 0.07, w, 0xa9a49a, 'ft')
    return taken
  },
  // Kond: low walls under many coats of limewash, small wooden windows.
  old(q) {
    const { f, ground, step, floors, plan, half, w, top, grade } = q
    const taken = entrance(q, 0.92, dice(plan.id, 26) < 0.6)
    const casing = plan.wood === 0xc9c4b7 ? 0xb9c4c1 : 0xc9c0ae
    // Rubble walls are often rendered with cement as high as a man reaches.
    if (plan.kind === rubble && dice(plan.id, 21) < 0.6) base(q, ground + 0.55 + dice(plan.id, 22) * 0.3, [plaster, 0x9c958a])
    // A corner that was closed with sheets of tin and never opened again.
    if (w > 6 && dice(plan.id, 28) < 0.4) {
      const t = 1.5 + dice(plan.id, 29),
        x = -plan.flip * (half - t / 2)
      if (!taken.some(([c, a, b]) => x + t / 2 > c - a && x - t / 2 < c + b)) {
        f.panel(x, grade(x) - 0.2, Math.min(top - 0.3, ground + 2.7), 0.05, t, 0x8c7c6c, sheet)
        taken.push([x, t / 2 + 0.1, t / 2 + 0.1])
      }
    }
    for (let j = 0; j < floors; j++) {
      q.j = j
      windows(q, ground + j * step, j ? [] : taken, {
        w: 0.98, h: 1.28, sill: 1, span: 2.7,
        draw: (x, lo, hi, ww) => {
          if (plan.quarter && plan.kind === rubble) return arched(q, x, lo, hi, ww)
          f.panel(x, lo - 0.1, hi + 0.13, 0.02, ww + 0.24, casing, paint)
          if (dice(plan.id + Math.round(x * 3), 27) < 0.35) pane(f, x, lo, hi, ww, 56, plan.wood, casing)
          else pane(f, x, lo, hi, ww, 49, plan.wood, casing)
        },
      })
    }
    return taken
  },
  // Dark tuff in deep courses, pilasters, tall windows and a stone parapet.
  merchant(q) {
    const { f, ground, step, floors, plan, half, w, top, bottom } = q
    const taken = entrance(q, 1.15, false)
    const n = Math.max(1, Math.round(w / 4.2)),
      free = (x) => !taken.some(([c, a, b]) => x + 0.3 > c - a && x - 0.3 < c + b)
    for (let i = 0; i <= n; i++) {
      const x = (i / n - 0.5) * (w - 0.6)
      if (i % n === 0 || free(x)) slab(f, x, bottom, top + 0.1, 0, 0.13, 0.6, plan.wall, 'fs', 40)
    }
    slab(f, 0, top - 0.32, top - 0.1, 0, 0.24, w + 0.2, plan.wall, 'fbt')
    for (let j = 0; j < floors; j++) {
      q.j = j
      windows(q, ground + j * step, j ? [] : taken, {
        w: 1.35, h: Math.min(2.15, step - 1.35), sill: 0.75, span: 4.2 * (w / n / 4.2),
        draw: (x, lo, hi, ww) => {
          f.panel(x, lo - 0.6, lo, 0.02, ww + 0.1, 0x9c958a, plaster)
          pane(f, x, lo, hi, ww, plan.glass, plan.frame, plan.trim)
        },
      })
    }
    return taken
  },
  // One floor, painted plaster and coloured window frames.
  cottage(q) {
    const { f, ground, step, floors, plan } = q
    const taken = entrance(q)
    carDoor(q, taken, 0.4)
    const casing = dice(plan.id, 27) < 0.5 ? 0xf1ede2 : plan.trim
    for (let j = 0; j < floors; j++) {
      q.j = j
      windows(q, ground + j * step, j ? [] : taken, {
        w: 1.3, h: 1.45,
        draw: (x, lo, hi, ww) => {
          f.panel(x, lo - 0.12, hi + 0.13, 0.02, ww + 0.26, casing, paint)
          pane(f, x, lo, hi, ww, plan.glass, plan.frame, casing)
        },
      })
    }
    return taken
  },
}
// The ground floor in a stone of its own.
function base({ f, w, bottom }, y, [kind, tint]) {
  f.panel(0, bottom, y, 0.02, w, tint, kind)
}
// Corner columns and the belt of a concrete frame.
function frame({ f, half, bottom, ground, step, floors, top, w }) {
  const grey = 0xaca79d
  for (const s of [-1, 1]) f.panel(s * (half - 0.17), bottom, top, 0.02, 0.34, grey, concrete)
  for (let j = 1; j < floors; j++) f.panel(0, ground + j * step - 0.3, ground + j * step + 0.02, 0.035, w, grey, concrete)
}
const isRound = ({ pts }) => pts.length >= 8 && pts.every((p, i) => Math.hypot(p.x - pts[(i + 1) % pts.length].x, p.z - pts[(i + 1) % pts.length].z) < 3.4)
// Walls to the yard and to the neighbours: few windows, little care.
function rear(q) {
  const { f, ground, step, floors, plan, w, k } = q
  if (plan.design === 'raw' || plan.backKind === blocks) frame(q)
  if (w < 3.4) {
    // A round house is many short walls on the map, each with room for one window.
    if (w > 1.9 && isRound(q.building))
      for (let j = 0; j < floors; j++)
        windows(q, ground + j * step, [], { w: Math.min(1.1, w - 1), h: 1.45, most: 1,
          draw: (x, lo, hi, ww) => pane(f, x, lo, hi, ww, plan.glass, plan.frame, plan.trim) })
    return
  }
  const up = stairsOf(q),
    taken = up ? [[(up.l + up.r) / 2, (up.r - up.l) / 2 + 0.1, (up.r - up.l) / 2 + 0.1]] : []
  if (up) stairs(q, up)
  for (let j = 0; j < floors; j++) {
    q.j = j
    // Bare walls are for the yard. Towards a street each floor has its windows,
    // on the narrow ends of the houses too. A long wall is never bare.
    if (w < 14 && !q.open && dice(plan.id + k, 40 + j) < (j ? 0.1 : 0.25) && !(q.open = !!roadAhead(f.X, f.Z, f.sin, f.cos))) continue
    windows(q, ground + j * step, taken, { w: 1.25, h: 1.35, span: 5.2, most: 3,
      draw: (x, lo, hi, ww) => pane(f, x, lo, hi, ww, plan.glass, plan.frame) })
  }
  return up
}
// Shops, schools and offices of one or two floors.
function hall(q) {
  const { f, ground, step, floors, plan, w, style, front, half, reserved } = q
  const retail = style.shop && front
  // A shop has a glazed door.
  if (retail) q.plan = { ...plan, leaf: 'glass', glass: 50, frame: 0x34363a }
  const taken = front ? entrance(q, 1.4) : []
  q.plan = plan
  for (let j = 0; j < floors; j++) {
    q.j = j
    const y = ground + j * step
    if (j || !retail) {
      windows(q, y, j ? [] : taken, { w: front ? 1.7 : 1.5, h: 1.65, sill: 0.9, span: front ? 3 : 4.4 })
      continue
    }
    // Panes as wide as the wall allows, each stretch under a sheet of tin.
    for (const s of free(half, taken)) {
      const n = Math.max(1, Math.round(room(s) / 3)),
        bay = room(s) / n
      if (bay < 1.1) continue
      const places = [...Array(n)].map((_, i) => s[0] + (i + 0.5) * bay).filter((x) => !reserved(x, bay / 2 - 0.1))
      for (const x of places) pane(f, x, y + 0.4, y + 2.4, Math.min(bay - 0.3, 3.2), 55, 0x34363a, plan.trim)
      if (places.length === n) lid(f, s[0], s[1], y + 2.86, y + 2.6, 0.95, plan.metal)
    }
  }
  if (floors > 1) slab(f, 0, ground + step - 0.1, ground + step + 0.1, 0, 0.08, w, plan.trim, 'fbt')
  return taken
}

export function low(wall) {
  const { building, style, w, top, grade, ground } = wall
  const { use } = building.profile
  const { fact } = building,
    // Seen on a photo, see houseFacts/. Then each wall on a street is a front.
    sure = fact?.type === 'low',
    primary = wall.primary || (sure && wall.side)
  if (!sure && (others.has(use) || grandRoofs.has(style.roof) || shared.has(building.id))) return false
  // Tall sheds and halls under one floor of data are not houses.
  if (!sure && (wall.step > 5.2 || (style.floors <= 2 && building.h > 9.5))) return false
  const plan = lowPlan(building, style)
  const clean = takeBack(wall)
  const f = clean ? wall.f : wall.f.shift(0, 0.03)
  f.width = w
  const half = w / 2,
    civil = sure && fact.design ? fact.design === 'hall' : style.formal || style.shop || ['kindergarten', 'college', 'public', 'apartments'].includes(use)
  const own = primary ? plan.kind : plan.backKind
  // Many stone houses stand on half a metre to a metre of dark basalt.
  const bare = plan.design === 'raw' || plan.design === 'old' || dice(plan.id, 13) < (own === plaster ? 0.5 : 0.25)
  const foot = own < 41 && own !== basalt && !bare ? 0.08 + 0.17 * dice(plan.id, 12) : 0
  const q = {
    ...wall, f, half, plan, front: primary, side: primary, open: wall.side, kind: own,
    bottom: Math.min(grade(-half), grade(half)) - 0.71,
    airX: half * (dice(plan.id + wall.k, 34) * 1.3 - 0.65),
  }
  if (plan.quarter && !civil) {
    wallOf(q, own, primary ? plan.wall : plan.back, foot)
    if (plan.design !== 'gallery') beams(q)
  } else f.panel(0, q.bottom, top, 0, w, primary ? plan.wall : plan.back, own + foot, 0.94)
  if (civil) hall(q)
  else if (primary) belongings(q, fronts[plan.design](q))
  else {
    const up = rear(q)
    if (up) q.airX = -up.dir * (half + 9) // the wall is full
    belongings(q, [])
  }
  // Cement as high as the rain splashes, on some of the houses without basalt.
  if (bare && own === plaster && !['old', 'gallery'].includes(plan.design) && dice(plan.id, 14) < 0.6)
    f.panel(0, q.bottom, ground + 0.4 + dice(plan.id, 15) * 0.28, 0.02, w, 0x9c968b, plaster)
  roofEdge(q)
  chimney(q)
  if (!plan.quarter || civil) tank(q)
  else {
    if (!summerRoof(q)) tank(q)
    mast(q)
    mendedFromAbove(q)
    if (primary) gasBox(q)
  }
  return true
}
// One stove pipe or brick chimney for each house, over its first long wall.
function chimney({ f, add, plan, building, k, w, top }) {
  if (k !== (plan.roof.first ?? 0) || w < 4 || dice(plan.id, 35) < 0.35) return
  const x = plan.flip * w * 0.22
  if (dice(plan.id, 36) < 0.4) add(x, top + 0.75, -0.7, 0.14, 2.3, 0.14, 0x6f6a66)
  else add(x, top + 1.05, -1.3, 0.5, 2.1, 0.5, [0x9a6650, 0xb3aa9b, 0x8a8178][Math.abs(plan.id) % 3])
}
// Water runs for some hours a day in the lanes on the hills: a tank on the flat
// roof, and since some years many a collector that warms it in the sun.
function tank({ f, add, plan, building, k, w, top }) {
  const { roof, id } = plan
  if (roof.shape !== 'flat' || k !== building.profile.front || w < 5 || building.pts.length !== 4) return
  const a = building.pts[(k + 1) % 4],
    b = building.pts[(k + 2) % 4]
  if (Math.hypot(a.x - b.x, a.z - b.z) < 5) return
  const n = dice(id, 61),
    x = -plan.flip * w * 0.24,
    y = top + 0.1
  if (n < 0.3) {
    add(x, y + 0.95, -2.2, 1.5, 0.95, 1, [0x5d7f9c, 0x8b5b45, 0xd9d8d2, 0x9aa0a0][Math.abs(id) % 4])
    for (const s of [-1, 1]) f.panel(x + s * 0.6, y, y + 0.5, -1.75, 0.08, 0x5b5753, paint)
  } else if (n < 0.5) {
    // The glass leans to the south, whichever way the house looks.
    const at = (u, v, h) => {
      const dx = u,
        dz = v
      return [x + dx * f.cos - dz * f.sin, y + h, -2.3 + dx * f.sin + dz * f.cos]
    }
    f.quad([at(-0.95, 0.65, 0.25), at(0.95, 0.65, 0.25), at(0.95, -0.55, 1.35), at(-0.95, -0.55, 1.35)], 29, 0x2a3440)
    f.quad([at(-1, -0.45, 1.62), at(1, -0.45, 1.62), at(1, -0.45, 1.25), at(-1, -0.45, 1.25)], paint, 0xdcdcd8)
    f.quad([at(-1, -0.45, 1.62), at(1, -0.45, 1.62), at(1, -0.85, 1.62), at(-1, -0.85, 1.62)], paint, 0xe8e8e4)
    f.quad([at(-1, -0.85, 1.62), at(1, -0.85, 1.62), at(1, -0.85, 1.25), at(-1, -0.85, 1.25)], paint, 0xc9c9c5)
    for (const s of [-0.9, 0.9]) f.quad([at(s, -0.65, 0), at(s + 0.06, -0.65, 0), at(s + 0.06, -0.65, 1.3), at(s, -0.65, 1.3)], paint, 0x6d7072)
  }
}
