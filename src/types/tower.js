// Towers and offices of today: light stone cladding between stripes of dark
// glass, balconies stacked in columns, a base of two floors with shops, and
// something on the roof. 134 buildings, but one sees them from everywhere, so
// everything is a flat panel and only thin bars are left out from afar.
import { cheek, level, slab } from './lowParts.js'
import { takeBack } from './lowSkin.js'
import { dice } from './lowPlan.js'
import { stripes, towerPlan } from './towerPlan.js'
import partly from './partly.json' with { type: 'json' }

// Towers with a hand made front on some walls. The others keep the stone of it
// and get windows and balconies only.
const shared = new Set(partly)

const paint = 21,
  cladding = 34,
  polished = 47,
  mirror = 29.1, // reflects street and sky, some rooms are lit in the evening
  modern = 50,
  band = 51,
  shop = 55

const railing = (f, x, y, w, z, plan, back = 0) => {
  const l = x - w / 2,
    r = x + w / 2
  if (plan.guard === 'stone') {
    f.panel(x, y - 0.22, y + 0.86, z, w, plan.second, cladding)
    for (const e of [l, r]) cheek(f, e, back, z, y - 0.22, y + 0.86, plan.second, cladding, 0.9)
    f.panel(x, y + 1, y + 1.05, z - 0.04, w, plan.rail, paint)
    return
  }
  f.panel(x, y - 0.2, y + 0.04, z, w, plan.wall, paint)
  for (const e of [l, r]) cheek(f, e, back, z, y - 0.2, y + 0.04, plan.wall, paint, 0.9)
  if (plan.guard === 'glass') {
    f.panel(x, y + 0.08, y + 1, z - 0.03, w - 0.06, 0x8ea3b2, 29)
    for (const e of [l, r]) cheek(f, e, back, z, y + 0.08, y + 1, 0x7d8f9c, paint, 0.9)
  } else {
    const n = Math.round(w / 0.3)
    for (let i = 0; i <= n; i++) f.panel(l + (i * w) / n, y + 0.04, y + 1, z - 0.03, 0.03, plan.rail, paint)
    for (const t of [0.35, 0.7]) for (const e of [l, r]) cheek(f, e, z * t, z * t + 0.03, y + 0.04, y + 1, plan.rail)
  }
  f.panel(x, y + 1, y + 1.06, z, w, plan.rail, paint)
  for (const e of [l, r]) cheek(f, e, back, z, y + 1, y + 1.06, plan.rail)
}
// One column of balconies. deep is how far they stand out of the wall.
function balconies(q, x, w, from, to, deep, back = 0) {
  const { f, ground, step, plan } = q
  for (let j = from; j < to; j++) {
    const y = ground + j * step
    level(f, x - w / 2, x + w / 2, back, deep, y - 0.2, 0xa29c92, 0.6, 0)
    level(f, x - w / 2, x + w / 2, back, deep, y + 0.03, 0x9b968d, 1, 0)
    railing(f, x, y + 0.02, w, deep, plan, back)
  }
}
// The floors are counted from the highest ground. Where the street falls away under them,
// the house has more floors down there, with shop panes or windows of their own.
const fall = 1.5
function below({ f, ground, step, plan }, x, y, gap, open) {
  if (ground - y <= fall) return
  for (let top = ground - 0.35; top - y > 1.2; top -= step) {
    const last = top - step - y < 1.2
    if (open) f.panel(x, last ? y + 0.3 : top - step + 0.75, top, 0.06, gap, 0x2f2d2c, shop)
    else f.panel(x, Math.max(y + 0.9, top - step + 1.35), Math.max(y + 1.8, top - 0.2), 0.06, Math.min(gap, 1.9), plan.frame, modern)
  }
}
// Shops and a lobby behind two floors of dark polished stone.
function base(q) {
  const { f, w, half, ground, step, bottom, plan, primary, door, grade, reserved, style } = q
  const high = ground + 2 * step,
    open = w > 5.5 && (primary || style.shop || q.side)
  // Only dark stone is polished here, travertine stays matt.
  f.panel(0, bottom, high, 0.03, w, plan.base, open && plan.base < 0x7a0000 ? polished : cladding)
  slab(f, 0, high - 0.12, high + 0.32, 0, 0.36, w + 0.36, plan.wall, 'fbts')
  if (w < 3) return
  const n = Math.max(1, Math.round(w / 4.3)),
    bay = w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * bay - half,
      gap = bay - 0.75
    f.panel(x, ground + step + 0.35, high - 0.5, 0.06, gap, plan.frame, open ? band : modern)
    if (reserved(x, gap / 2)) continue
    const y = grade(x)
    if (door && Math.abs(door.x - x) < bay / 2) continue
    below(q, x, y, gap, open)
    if (open) f.panel(x, (ground - y > fall ? ground - 0.2 : y) + 0.3, ground + step - 0.35, 0.06, gap, 0x2f2d2c, shop)
    else f.panel(x, ground + 1, ground + step - 0.55, 0.06, Math.min(gap, 1.9), plan.frame, modern)
  }
  if (!door) return
  // The way in: glass doors under a thin canopy.
  const d = Math.min(bay - 0.5, 3.4)
  f.panel(door.x, door.y - 0.4, ground + step - 0.35, 0.09, d, 0x2b2d30, paint)
  f.panel(door.x, door.y + 0.06, door.y + 2.35, 0.14, d - 0.3, 0x2f3236, shop)
  f.panel(door.x, door.y + 2.42, Math.max(door.y + 2.5, ground + step - 0.45), 0.14, d - 0.3, 0x2f3236, band)
  slab(f, door.x, door.y + 3.14, door.y + 3.3, 0, 1.5, d + 1, 0x3a3d40, 'fbts')
  slab(f, door.x, door.y - 0.4, door.y + 0.04, 0, 0.5, d + 0.5, 0x8b8781, 'ft')
}

const walls = {
  // Glass corners, slots with balconies, stone between them (as Khanjyan 9/3).
  slots(q) {
    const { f, half, ground, step, floors, top, bay, plan } = q
    const from = ground + 2 * step + 0.3
    each(q, (c, x) => {
      if (c === 'g') {
        f.panel(x, from, top - 0.3, 0.05, bay - 0.25, 0x33363a, band)
        for (let j = 3; j <= floors; j++) f.panel(x, ground + j * step - 0.42, ground + j * step, 0.09, bay - 0.25, 0x6f8295, 29)
      } else if (c === 's') {
        f.panel(x, from, top - 0.3, 0.05, bay - 0.3, 0x2d3033, band)
        balconies(q, x, bay - 0.3, 2, floors, 1.05)
      } else if (c === 'w') windows(q, x, 0.62)
    })
  },
  // Brown stripes with balconies between light ones with windows.
  stacks(q) {
    const { f, ground, step, floors, top, bay, plan } = q
    const from = ground + 2 * step + 0.3
    each(q, (c, x) => {
      if (c !== 'b') return windows(q, x, 0.5)
      // The stripe stands 40 cm out of the wall and ends above the roof.
      const w = bay - 0.1
      f.panel(x, from, top + 0.9, 0.4, w, plan.second, cladding)
      for (const s of [-1, 1]) cheek(f, x + (s * w) / 2, 0, 0.4, from, top + 0.9, plan.second, cladding, 0.9)
      level(f, x - w / 2, x + w / 2, 0, 0.4, top + 0.9, plan.second)
      for (let j = 2; j < floors; j++) f.panel(x, ground + j * step + 0.1, ground + (j + 1) * step - 0.45, 0.43, w - 0.7, plan.frame, j % 3 ? modern : 53)
      balconies(q, x, w - 0.1, 2, floors, 1.5, 0.4)
    })
  },
  // Stone pillars over the whole height, between them glass and dark panels.
  frame(q) {
    const { f, half, ground, step, floors, top, bay, w, plan } = q
    const from = ground + 2 * step + 0.3,
      n = q.code.length
    for (let i = 0; i <= n; i++) {
      const x = Math.max(-half + 0.3, Math.min(half - 0.3, (i / n - 0.5) * w))
      slab(f, x, from, top + 0.35, 0, 0.32, 0.6, plan.wall, 'fst', cladding)
    }
    each(q, (c, x) => {
      const wide = bay - 0.6
      f.panel(x, from, top - 0.35, 0.03, wide, plan.second, cladding)
      for (let j = 2; j < floors; j++) {
        const y = ground + j * step
        f.panel(x, y + (c === 'b' ? 0.08 : 0.72), y + step - 0.4, 0.07, wide - 0.06, plan.frame, modern)
      }
      if (c === 'b') balconies(q, x, wide - 0.1, 2, floors, 1.15)
    })
  },
  // Offices: ribbons of glass around the building, stone lines between them.
  bands(q) {
    const { f, half, ground, step, floors, w, plan } = q
    for (let j = 2; j < floors; j++) {
      const y = ground + j * step
      f.panel(0, y + 0.95, y + step - 0.3, 0.05, w - 0.9, 0x2d3033, band)
      slab(f, 0, y + step - 0.3, y + step - 0.16, 0, 0.3, w + 0.3, plan.second, 'fbt')
    }
    if (w > 12)
      for (const s of [-1, 1]) {
        const x = s * half * 0.5
        slab(f, x, ground + 2 * step + 0.3, q.top + 0.8, 0, 0.45, 1.1, plan.second, 'fst', cladding)
      }
  },
  // A curtain of glass with thin lines at the floors and fins of stone.
  glass(q) {
    const { f, half, ground, step, floors, top, w, plan } = q
    const from = ground + 2 * step + 0.3,
      n = Math.max(1, Math.round(w / 7.5))
    if (w < 2.6) return
    for (let i = 0; i < n; i++) f.panel((i + 0.5) * (w / n) - half, from, top - 0.2, 0.05, w / n - 0.05, 0x7d93a8, mirror)
    for (let j = 3; j <= floors; j++) f.panel(0, ground + j * step - 0.34, ground + j * step, 0.075, w, 0x44505a, 29)
    const m = Math.max(1, Math.round(w / 1.6))
    for (let i = 1; i < m; i++) f.panel((i / m) * w - half, from, top - 0.2, 0.1, 0.06, 0x3b444c, paint)
    for (let i = 0; i <= n; i++) {
      const x = Math.max(-half + 0.35, Math.min(half - 0.35, (i / n) * w - half))
      slab(f, x, from, top + 0.8, 0, 0.4, 0.7, plan.wall, 'fst', cladding)
    }
  },
}
const each = ({ code, half, bay }, draw) => [...code].forEach((c, i) => draw(c, (i + 0.5) * bay - half, i))
function windows({ f, bay, floors, ground, step, plan }, x, share) {
  const w = Math.max(1.3, bay * share)
  for (let j = 2; j < floors; j++) {
    const y = ground + j * step
    f.panel(x, y + 0.55, y + step - 0.62, 0.04, w, plan.frame, modern)
  }
  // A panel of darker stone joins the windows of a column.
  f.panel(x, ground + 2 * step + 0.35, ground + floors * step - 0.4, 0.02, w + 0.24, plan.second, cladding)
}
// What stands on the roof, as far as this wall can draw it.
function crown(q) {
  const { f, w, half, top, plan, building, k, add } = q
  slab(f, 0, top + 0.86, top + 1.02, -0.3, 0.16, w + 0.32, plan.wall, 'ftb')
  level(f, -half, half, -0.02, -0.3, top + 0.85, plan.wall)
  f.panel(0, top - 0.02, top + 0.9, -0.3, w - 0.6, plan.wall, paint, 0.9)
  const { pts } = building
  if (plan.crown === 'storey' && pts.length === 4 && w > 9) {
    // The set back storey of the technical floor, a glass front under a lid.
    const back = -2.6,
      l = w - 5.2
    f.panel(0, top, top + 3.3, back, l, plan.second, cladding)
    f.panel(0, top + 0.9, top + 2.7, back + 0.05, l - 1.2, 0x2d3033, band)
    const lid = top + 3.3
    f.quad([[-half + 2.1, lid, -2.1], [half - 2.1, lid, -2.1], [half - 2.1, lid + 0.3, -2.1], [-half + 2.1, lid + 0.3, -2.1]], paint, plan.wall)
    level(f, -half + 2.1, half - 2.1, -2.1, -2.6, lid, plan.wall, 0.6)
    if (k === 0) {
      const p = pts.map(({ x, z }) => {
        const cx = pts.reduce((s, a) => s + a.x, 0) / 4,
          cz = pts.reduce((s, a) => s + a.z, 0) / 4
        const lx = (x - f.X) * f.cos - (z - f.Z) * f.sin,
          lz = (x - f.X) * f.sin + (z - f.Z) * f.cos,
          mx = (cx - f.X) * f.cos - (cz - f.Z) * f.sin,
          mz = (cx - f.X) * f.sin + (cz - f.Z) * f.cos
        return [lx - Math.sign(lx - mx) * 2.1, lid + 0.3, lz - Math.sign(lz - mz) * 2.1]
      })
      f.quad(p, paint, 0x8d877e)
    }
  } else if (plan.crown === 'pergola' && w > 7) {
    // Posts and a beam of concrete along the edge of the roof terrace.
    const n = Math.round(w / 3.4)
    for (let i = 0; i <= n; i++) slab(f, (i / n - 0.5) * (w - 0.8), top + 0.9, top + 3.1, -0.5, -0.15, 0.35, plan.wall, 'fs')
    slab(f, 0, top + 3.1, top + 3.5, -0.6, 0, w, plan.wall, 'ftb')
    f.quad([[-half, top + 3.1, -0.6], [half, top + 3.1, -0.6], [half, top + 3.5, -0.6], [-half, top + 3.5, -0.6]], paint, plan.wall, null, 0.8)
  }
}

function plain(wall, own) {
  const { f, b, w, tint, ground, step, floors, top, building, k } = wall
  const plan = { ...own, wall: tint, second: 0x8c8176, guard: 'iron', rail: 0x3b3e41 }
  const half = w / 2,
    code = w < 2.6 ? '-' : stripes('frame', w, building.id + k)
  const q = { ...wall, half, plan, code, bay: w / code.length }
  each(q, (c, x) => {
    for (let j = 0; j < floors; j++) {
      const y = ground + j * step
      if (c === '-' || (!j && (wall.reserved(x, 1) || (wall.door && Math.abs(wall.door.x - x) < 1.7)))) continue
      const tall = c === 'b' && j
      f.panel(x, y + (tall ? 0.08 : 0.8), y + step - 0.55, 0.04, tall ? 2.1 : 1.55, plan.frame, modern)
    }
    if (c === 'b') balconies(q, x, Math.min(2.8, q.bay - 0.4), 1, floors, 1.1)
  })
  if (wall.door) {
    const { x, y } = wall.door
    f.panel(x, y - 0.2, y + 2.35, 0.06, 1.7, 0x33363a, paint)
    f.panel(x, y + 0.05, y + 2.25, 0.11, 1.5, 0x2f3236, shop)
    slab(f, x, y + 2.5, y + 2.62, 0, 0.9, 2.3, 0x6d6a66, 'fbts')
  }
  slab(f, 0, top - 0.1, top + 0.2, 0, 0.3, w + 0.3, tint, 'fbt')
  return true
}

export function tower(wall) {
  const { building, style, w, top, floors, step, grade } = wall,
    // Seen on a photo, see houseFacts/.
    sure = building.fact?.type === 'tower'
  if (!sure && (step < 2.3 || step > 5 || ['grandstand', 'stadium', 'church'].includes(building.profile.use))) return false
  const plan = towerPlan(building, style)
  if (!sure && shared.has(building.id)) return plain(wall, plan)
  const clean = takeBack(wall)
  const f = clean ? wall.f : wall.f.shift(0, 0.03)
  f.width = w
  const half = w / 2,
    code = stripes(plan.design, w, building.id + wall.k)
  const q = { ...wall, f, half, plan, code, bay: w / code.length, bottom: Math.min(grade(-half), grade(half)) - 0.71 }
  // The upper walls stand on their own rings, away from the deck edges.
  if (building.upperWing?.towers) {
    base({ ...q, plan: { ...plan, base: 0x89684d, wall: 0xb99974 }, side: true })
    return true
  }
  f.panel(0, wall.ground + 2 * step, top + 0.9, 0, w, plan.wall, plan.surface, 0.96)
  base(q)
  walls[plan.design](q)
  crown(q)
  return true
}
