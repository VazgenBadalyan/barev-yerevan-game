import { bracket, face, paint, sash, shelf, storey, tone } from './stalinParts.js'
import { trades, wordWidth, write } from './stalinLetters.js'
import { goodsOf, shopAt } from '../houseFacts/index.js'

// The ground floor of a tuff house: real shops and mapped doors keep their
// place, everything between them gets plain shop fronts, windows, the house
// door or an arched way into the yard.
const cloths = [0x7d2f2a, 0x2f4f3f, 0x2d3d57, 0x8a5a2c, 0xb9a88a, 0x4a4543]
const boards = [0x26292b, 0x6d2b28, 0x274537, 0x2b3c55, 0xd9cfbb, 0x50352a, 0x8b7a5e]
const doors = [0x5b3a28, 0x47301f, 0x6d2f27, 0x3b4a43, 0x74563a]
export const high = 3.95

// Stretches of the wall that other files use, found with the question
// "is this place taken".
function taken({ w, reserved, grade }) {
  if (!reserved(0, w / 2)) return []
  const found = [],
    step = 0.24
  let start = null
  for (let x = -w / 2; x < w / 2 + step; x += step) {
    const busy = x <= w / 2 && reserved(x, 0)
    if (busy && start === null) start = x
    if (!busy && start !== null) {
      const door = x - start < 2.05,
        a = Math.max(-w / 2 + 0.12, start - (door ? 0.4 : 0.26)),
        b = Math.min(w / 2 - 0.12, x + (door ? 0.16 : 0.03)),
        m = (a + b) / 2
      if (b - a > 0.6) found.push({ x: m, w: b - a, lo: grade(m) - 0.4, up: grade(m) + (door ? 2.8 : 3.3), taken: true })
      start = null
    }
  }
  return found
}

export function groundFloor(o) {
  const { wall, line, plan, top, bays, bay, rich } = o
  const { f, w, grade, door, ground } = wall
  const { design, seed, base } = plan
  const low = Math.min(grade(-w / 2), grade(w / 2)) - 0.71
  const holes = taken(wall)
  for (const q of holes) q.hi = Math.min(q.up, top - 0.06)
  const fits = (x, half) => !holes.some((q) => Math.abs(q.x - x) < half + q.w / 2 + 0.22)
  if (door) {
    const y = door.y
    holes.push({ x: door.x, w: 1.62, lo: y - 0.3, hi: y + 2.62, door: true, y })
  }
  // Shops seen on a photo stand where they were seen, the other bays are flats.
  const seen = plan.edges[wall.k].shops
  const selling = o.trade && bay > (seen ? 1.9 : 2.5)
  const arched = (!selling || seen) && /arcade|duet|hall/.test(plan.name) && bay > 2.6
  const gate =
    plan.homes && w > 24 && seed % 3 !== 1 ? (seed % 2 ? Math.floor(bays / 2) : Math.floor(bays / 3)) : -1
  const free = []
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5) * bay - w / 2
    if (o.blocked(x)) continue
    if (i === gate && bay > 3 && fits(x, 1.35)) {
      const y = grade(x)
      holes.push({ x, w: 2.7, lo: y - 0.3, hi: Math.min(top - 0.2, y + 3.45), arch: true, gate: true, y })
      continue
    }
    const named = seen && shopAt(seen, i / bays, (i + 1) / bays)
    if (selling && (!seen || named)) {
      const l = Math.min(bay - 0.62, 3.3)
      if (fits(x, l / 2)) {
        const q = { x, i, w: l, lo: grade(x) - 0.3, hi: ground + 2.86, shop: true, y: grade(x), named }
        holes.push(q)
        free.push(q)
      }
      continue
    }
    const l = Math.min(design.pane, bay - 0.9)
    if (l > 0.5 && fits(x, l / 2)) {
      const hi = Math.min(ground + 2.72, top - 0.62)
      holes.push(
        arched
          ? { x, w: l, lo: ground + 0.95, hi: hi + 0.16, arch: true }
          : { x, w: l, lo: ground + 0.95, hi },
      )
    }
  }
  holes.sort((a, b) => a.x - b.x)
  const rustic = plan.name === 'late' || plan.name === 'school' ? 34 : plan.name === 'guest' ? plan.kind : 40
  storey(line, low, top, holes, face, base, rustic)
  foot(line, wall, holes, low, plan)
  cellar(o, holes)
  for (const [i, q] of holes.entries()) {
    if (q.taken) f.panel(q.x, q.lo, q.hi, 0.02, q.w, tone(base, 0.8), paint)
    else if (q.door) houseDoor(wall, q, plan, rich)
    else if (q.gate) yardGate(f, q, plan)
    else if (!q.shop) {
      sash(f, q, i % 3 ? 0xeeeeea : 0x6b4630, (seed + i) % 4 ? 48 : (seed & 1) + 55)
      shelf(f, q.x, q.w + 0.2, q.lo - 0.09, q.lo, face + 0.08, face, plan.trim, false)
    }
  }
  // Two or three bays make one shop.
  for (let i = 0; i < free.length; ) {
    let n = 1
    const { named } = free[i],
      size = named ? Infinity : 2 + ((seed + i) % 2)
    while (n < size && free[i + n]?.i === free[i].i + n && free[i + n].named === named) n++
    store(wall, free.slice(i, i + n), bay, seed + free[i].i * 5, top, plan)
    i += n
  }
}

// A course of basalt along the pavement, between the doors.
function foot(line, { f, w, ground }, holes, low, plan) {
  const hi = ground + 0.42,
    z = face + 0.05,
    colour = tone(plan.base, 0.8)
  let a = -w / 2 - z * line.left
  const piece = (b) => {
    if (b - a < 0.12) return
    f.panel((a + b) / 2, low, hi, z, b - a, colour, 38)
    f.quad(
      [
        [a, hi, z],
        [b, hi, z],
        [b, hi + 0.03, face],
        [a, hi + 0.03, face],
      ],
      paint,
      colour,
    )
  }
  for (const q of holes) {
    if (q.lo > hi) continue
    piece(q.x - q.w / 2)
    a = q.x + q.w / 2
  }
  piece(w / 2 + z * line.right)
}

// Streets fall by several metres along some houses. The tall foot below the
// ground floor has windows of its own.
function cellar({ wall: { f, w, ground, grade }, bays, bay, blocked, plan }, holes) {
  const z = face + 0.05
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5) * bay - w / 2,
      y = Math.max(grade(x - 0.6), grade(x + 0.6))
    if (ground - y < 0.9 || blocked(x)) continue
    if (holes.some((q) => q.lo < ground && Math.abs(q.x - x) < q.w / 2 + 0.95)) continue
    const window = (lo, hi, l, colour, kind) => {
      f.panel(x, lo - 0.1, hi + 0.12, z + 0.02, l + 0.24, tone(plan.base, 1.12), paint)
      f.panel(x, lo, hi, z + 0.04, l, colour, kind)
    }
    let lo = ground - 2.2
    if (lo - y < 0.8) window(ground - 0.32, ground + 0.16, 0.95, 0x8a857c, 56)
    for (; lo - y >= 0.8; lo -= 3) {
      window(lo, lo + 1.5, 1.3, i % 4 ? 0xeeeeea : 0x6b4630, i % 4 ? 48 : 49)
      shelf(f, x, 1.7, lo - 0.1, lo, z + 0.12, z, plan.trim, false)
    }
  }
}

function store({ f }, slots, bay, seed, top, plan) {
  const first = slots[0],
    last = slots.at(-1),
    x = (first.x + last.x) / 2,
    l = last.x - first.x + first.w,
    hi = first.hi
  const colour = boards[seed % boards.length],
    frame = seed % 4 === 1 ? 0x8a8f90 : 0x2b2a29,
    entry = slots.length >> 1,
    { named } = first,
    [word, glass] = named ? [[named.word], goodsOf(named) || 55] : trades[(seed * 7) % trades.length],
    pane = glass === 55 ? frame : 0xfff4d9
  for (const [i, q] of slots.entries()) {
    const sill = q.y + 0.38
    if (i !== entry) {
      f.panel(q.x, sill, hi, 0.05, q.w, pane, glass)
      f.panel(q.x, q.lo, sill, 0.07, q.w, tone(plan.base, 0.9), 47)
      continue
    }
    // Glass to one side, the door on the other.
    const s = seed % 2 ? 1 : -1,
      d = 1.06,
      side = q.w - d - 0.08
    f.panel(q.x - (s * (q.w - side)) / 2, sill, hi, 0.05, side, pane, glass)
    f.panel(q.x - (s * (q.w - side)) / 2, q.lo, sill, 0.07, side, tone(plan.base, 0.9), 47)
    const u = q.x + (s * (q.w - d)) / 2
    f.panel(u, q.y + 0.03, q.y + 2.24, 0.05, d, frame, 50)
    f.panel(u, q.y + 2.24, hi, 0.05, d, frame, 55)
    f.panel(u - s * 0.38, q.y + 0.85, q.y + 1.35, 0.09, 0.035, 0xc9b48a, paint)
    shelf(f, u, d + 0.2, q.lo, q.y + 0.05, 0.42, 0, 0x8d8780, false)
  }
  const y = hi - 0.02,
    h = Math.min(0.56, top - hi - 0.12)
  if (h < 0.3) return
  shelf(f, x, l + 0.24, y, y + h, face + 0.1, face, colour)
  const pale = colour > 0x800000 && (colour & 255) > 0x50
  if (!word[0]) return
  const text = word[seed % 3 === 0 && word[1] ? 1 : 0]
  const size = Math.min(h * 0.62, (l * 0.86) / wordWidth(text))
  if (size > 0.17) write(f, text, x, y + (h - size) / 2, size, face + 0.13, pale ? 0x3a2f28 : 0xf1e9d8)
  if (seed % 5 < 2 && l > 2.6) {
    // Striped or plain awning on a light frame.
    const cloth = cloths[(seed >> 1) % cloths.length],
      a = x - l / 2,
      b = x + l / 2,
      low = hi - 0.52
    f.quad(
      [
        [a, low, 1.15],
        [b, low, 1.15],
        [b, hi - 0.04, face + 0.02],
        [a, hi - 0.04, face + 0.02],
      ],
      paint,
      cloth,
      null,
      0.86,
    )
    f.panel(x, low - 0.16, low, 1.15, l, tone(cloth, 0.86), paint)
    for (const e of [a, b])
      f.quad(
        [
          [e, low, face],
          [e, low, 1.15],
          [e, hi - 0.04, face + 0.02],
          [e, hi - 0.04, face + 0.02],
        ],
        paint,
        tone(cloth, 0.8),
      )
  }
}

// Two wooden leaves with glass in a stone frame, a hood on scrolls above the
// street plate.
function houseDoor({ f }, q, plan, rich) {
  const { x, y, hi, w } = q,
    colour = doors[plan.seed % doors.length],
    head = y + 2.12
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 4
    f.panel(u, y + 0.03, head, 0.05, w / 2 - 0.02, colour, 43)
    f.panel(u, y + 1.05, head - 0.2, 0.08, w / 2 - 0.34, tone(colour, 0.7), 56)
    f.panel(x + s * 0.07, y + 0.92, y + 1.2, 0.09, 0.03, 0xc8ae78, paint)
  }
  f.panel(x, head, hi, 0.05, w, tone(colour, 0.8), 49)
  f.panel(x, y - 0.3, y + 0.03, 0.05, w, 0x6a635d, paint)
  shelf(f, x, w + 0.5, y - 0.3, y + 0.05, 0.62, 0, 0x8f8882)
  for (const s of [-1, 1]) f.panel(x + s * (w / 2 + 0.14), y, hi + 0.02, face + 0.03, 0.28, plan.trim, paint)
  shelf(f, x, w + 0.86, y + 3.2, y + 3.36, face + (rich ? 0.62 : 0.4), face, plan.trim)
  for (const s of [-1, 1]) bracket(f, x + s * (w / 2 + 0.16), 0.08, y + 2.72, y + 3.2, face + 0.42, face, plan.trim)
}

// The way into the yard: a dark vault, a lighter yard at its end, iron gates.
function yardGate(f, q, plan) {
  const { x, y, w, hi } = q,
    r = w / 2
  f.panel(x, q.lo, hi, 0.03, w, 0x544a42, paint, 0.6)
  f.panel(x, y + 0.02, y + 1.9, 0.055, w * 0.5, 0x8f8a78, paint)
  f.panel(x, y + 0.02, y + 0.5, 0.08, w * 0.5, 0x6f6f5c, paint)
  f.quad(
    [
      [x - w * 0.25, y + 1.9, 0.055],
      [x + w * 0.25, y + 1.9, 0.055],
      [x + w * 0.13, y + 2.28, 0.055],
      [x - w * 0.13, y + 2.28, 0.055],
    ],
    paint,
    0x8f8a78,
  )
  for (let i = 0; i < 14; i++) {
    const u = x + w * ((i + 0.5) / 14 - 0.5)
    f.panel(u, y + 0.06, hi - r + Math.sqrt(Math.max(0, r * r - (u - x) ** 2)) - 0.05, 0.14, 0.024, 0x23211f, paint)
  }
  for (const h of [0.12, 1.05, 2]) f.panel(x, y + h, y + h + 0.045, 0.15, w, 0x23211f, paint)
  // Wedge stones around the arch.
  const n = 9
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n + 0.02,
      b = (Math.PI * (i + 1)) / n - 0.02,
      out = r + (i % 2 ? 0.34 : 0.46),
      p = (t, d) => [x + d * Math.cos(t), hi - r + d * Math.sin(t), face + 0.03]
    f.quad([p(a, r), p(b, r), p(b, out), p(a, out)], paint, tone(plan.trim, i % 2 ? 0.94 : 1))
  }
}

