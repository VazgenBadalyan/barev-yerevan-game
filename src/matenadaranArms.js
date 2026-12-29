import { arches, columns, gate, hall, landing, relics, wing } from './matenadaranPlan.js'
import { colours, round } from './matenadaranHall.js'
import { spot } from './matenadaranOrnament.js'

// The low wings: an arcade on short thick columns runs from the hall outwards and turns
// towards the avenue. White walls behind it, and old carved stones on basalt blocks.
const T = landing, PI = Math.PI, y = (h) => T + h
const { spring } = arches, deep = 0.6, ceiling = 3.95

// One side of an arcade, in its own frame: x along the wall, z before its face.
// "back" is how far its inner side runs; in the corner the two arcades meet there.
function arcade(m, x0, x1, centres, r, back, first, last) {
  const { wall, trim, plaster } = colours, n = 14
  const heads = centres.map((c) => round(c, y(spring), r, PI, 0, n))
  // Where two arches stand apart the wall comes down as a pier beside the column.
  const apart = centres.slice(1).map((c, i) => (c - centres[i] > 2.9 ? [centres[i] + r + 0.55, c - r] : null))
  const line = [[x0, y(-0.3)], [centres[0] - r, y(-0.3)], ...heads.flatMap((h, i) => (apart[i] ? [...h, [apart[i][0], y(spring)], [apart[i][0], y(-0.3)], [apart[i][1], y(-0.3)]] : h)), [centres.at(-1) + r, y(-0.3)], [x1, y(-0.3)]]
  m.set('ashlar', wall, 0.25)
  m.face([...line, [x1, y(4.5)], [x0, y(4.5)]].map(([a, b]) => [a, b, 0]))
  m.set('plaster', plaster)
  m.face([[back[0], y(-0.3)], ...line.slice(1, -1), [back[1], y(-0.3)], [back[1], y(ceiling)], [back[0], y(ceiling)]].map(([a, b]) => [a, b, -deep]).reverse(), { shade: 0.86 })
  // The jambs of the outer openings.
  m.set('ashlar', wall, 0.25)
  m.side(centres[0] - r, y(-0.3), y(spring), -deep, 0, 1)
  m.side(centres.at(-1) + r, y(-0.3), y(spring), -deep, 0, -1)
  for (const q of apart) if (q) { m.side(q[0], y(-0.3), y(spring), -deep, 0, -1); m.side(q[1], y(-0.3), y(spring), -deep, 0, 1) }
  for (const c of centres) {
    const arc = round(c, y(spring), r, PI, 0, n), dirs = round(0, 0, 1, PI, 0, n).map(([a, b]) => [-a, -b, 0]), uv = (k) => arc.map((_, i) => [((i * PI * r) / n) * 2.6, k])
    m.set('slab', trim)
    m.strip(arc.map((p) => [...p, -deep]), arc.map((p) => [...p, 0.05]), dirs, dirs, uv(0), uv(0.65), [0.72, 0.92])
    // Wedge stones round the arch, a finger thick.
    const face = Array(n + 1).fill([0, 0, 1]), out = round(c, y(spring), r + 0.33, PI, 0, n), away = dirs.map(([a, b]) => [-a, -b, 0])
    m.strip(out.map((p) => [...p, 0.05]).reverse(), arc.map((p) => [...p, 0.05]).reverse(), face, face, uv(0.3), uv(0))
    m.strip(out.map((p) => [...p, 0]).reverse(), out.map((p) => [...p, 0.05]).reverse(), [...away].reverse(), [...away].reverse(), uv(0), uv(0.05))
  }
  // Foot and impost of the piers.
  for (const [a, b] of [[x0, centres[0] - r], ...apart.filter(Boolean), [centres.at(-1) + r, x1]]) {
    const [cut0, cut1] = [a === x0 && first ? 0 : 0.07, b === x1 && last ? 0 : 0.07]
    m.set('slab', trim)
    for (const [low, high, out] of [[-0.02, 0.22, 0.07], [2.12, 2.24, 0.05], [2.24, spring, 0.09]]) m.box(a - (cut0 ? out : 0), b + (cut1 ? out : 0), y(low), y(high), 0.01 - deep, out, { skip: low < 0 ? 'b' : 'bu' })
  }
}
function column(m, u, v) {
  const { trim, wall } = colours
  m.set('slab', trim)
  m.box(u - 0.36, u + 0.36, T, y(0.14), v - 0.36, v + 0.36, {})
  m.box(u - 0.31, u + 0.31, y(0.14), y(0.24), v - 0.31, v + 0.31, {})
  // Soft light under the ring and the slab above it.
  m.lathe(u, v, [[0.3, y(0.24)], [0.35, y(0.28)], [0.37, y(0.35)], [0.35, y(0.42)], [0.29, y(0.46)], [0.265, y(0.48)]], 14)
  m.set('ashlar', wall, 0.1)
  m.lathe(u, v, [[0.265, y(0.48)], [0.25, y(1.86)]], 14)
  m.set('slab', trim)
  m.lathe(u, v, [[0.25, y(1.86)], [0.3, y(1.89)], [0.345, y(1.95)], [0.345, y(2.02)], [0.3, y(2.08)], [0.265, y(2.1)], [0.27, y(2.14)], [0.36, y(2.24)]], 14)
  m.box(u - 0.37, u + 0.37, y(2.2), y(spring), v - 0.37, v + 0.37, { skip: 'u' })
}
// A white wall with shallow round headed fields; "gap" is a passage through it.
function backWall(m, x0, x1, fields, gap) {
  const { plaster } = colours, head = (c, half, foot, up) => [[c - half, foot], ...round(c, up, half, PI, 0, 10), [c + half, foot]]
  const notch = [...fields.map((c) => ({ c, line: head(c, 0.78, y(0), y(2.42)) })), ...(gap ? [{ c: gap.c, line: [[gap.c - gap.half, y(0)], [gap.c - gap.half, y(2.75)], [gap.c + gap.half, y(2.75)], [gap.c + gap.half, y(0)]] }] : [])].sort((a, b) => a.c - b.c)
  m.set('plaster', plaster)
  m.face([[x0, y(0)], ...notch.flatMap((q) => q.line), [x1, y(0)], [x1, y(ceiling)], [x0, y(ceiling)]].map(([a, b]) => [a, b, 0]))
  for (const c of fields) {
    const line = head(c, 0.78, y(0), y(2.42)), dirs = line.map((_, i) => (i === 0 ? [1, 0, 0] : i === line.length - 1 ? [-1, 0, 0] : [-Math.cos(PI - (PI * (i - 1)) / 10), -Math.sin(PI - (PI * (i - 1)) / 10), 0]))
    m.strip(line.map((p) => [...p, -0.13]), line.map((p) => [...p, 0]), dirs, dirs, line, line, [0.7, 0.86])
    m.face([...line].reverse().map((p) => [...p, -0.13]), { shade: 0.95 })
  }
}

export function arms(m) {
  const { wall, trim, roof, plaster, metal } = colours, { inner, outer, front, back, rear, end, high } = wing, base = -9
  m.both((_, side) => {
    m.glow = (p, n) => (n[2] > 0.5 && p[1] < 3 ? 0.12 : 0.02)
    m.at(0, front, 0, () => arcade(m, wing.from, inner + 0.02, arches.short, arches.r, [wing.from, inner + deep], false, true))
    // The arm that comes forward looks at the axis: its x runs along v.
    m.at(inner, 0, -PI / 2, () => arcade(m, front, end, arches.arm, arches.wide, [front - deep, end], true, true))
    for (const [u, v] of columns) column(m, u, v)
    // Side towards the hall, the outer walls and the rear.
    m.set('ashlar', wall, 0.45)
    m.side(wing.from, y(-0.3), y(4.5), -3.6, front, -1)
    m.face([[inner, y(base), end], [outer, y(base), end], [outer, y(4.5), end], [inner, y(4.5), end]])
    const hole = [[-gate.v - gate.half, T], [-gate.v + gate.half, T], [-gate.v + gate.half, y(2.75)], [-gate.v - gate.half, y(2.75)]].map((p) => [...p, 0])
    m.at(outer, 0, PI / 2, () => m.face([[-end, y(base), 0], [-rear, y(base), 0], [-rear, y(4.5), 0], [-end, y(4.5), 0]], side < 0 ? { holes: [hole] } : {}))
    m.at(0, rear, PI, () => m.wall(-outer, -hall.half + 0.2, y(base), y(4.5), 0))
    m.set('slab', trim)
    const line = [[wing.from, -3.5], [wing.from, front], [inner, front], [inner, end], [outer, end], [outer, rear], [hall.half - 0.2, rear]]
    m.sweep(line, [[0, 4.32], [0.07, 4.36], [0.07, 4.47], [0.14, 4.54], [0.14, 4.66], [0.24, 4.8], [0.38, 4.86], [0.41, 4.9], [0.41, high - 0.04]].map(([a, b]) => [a, y(b)]), { ends: false })
    // A pale strip of sheet metal along the edge, felt behind it.
    m.set('metal', 0xa9adae)
    m.sweep(line, [[0.43, y(high - 0.05)], [0.43, y(high)], [0.18, y(high + 0.01)]], { ends: false })
    m.set('roof', roof)
    m.face([[wing.from, -3.5], [wing.from, front], [inner, front], [inner, end], [outer, end], [outer, rear], [hall.half - 0.2, rear], [hall.half - 0.2, -3.5]].map(([a, b]) => [a, y(high), b]))
    // One more course of blocks behind the moulding, and a step in the roof on the left.
    m.set('ashlar', wall, 0.3)
    const kerb = line.map(([a, b]) => [a, b])
    m.sweep(kerb, [[-0.42, y(high - 0.02)], [-0.42, y(high + 0.36)], [-0.66, y(high + 0.36)], [-0.66, y(high - 0.02)]], { ends: false })
    if (side < 0) m.box(hall.half - 0.1, 25, y(high - 0.2), y(high + 0.75), rear + 0.3, -4.2, { top: 'roof' })
    // Three lamps on the end of the roof shine at the front of the hall.
    m.set('metal', 0x35373a)
    for (const k of [0, 1, 2]) {
      m.box(28.6 + k * 0.42, 28.94 + k * 0.42, y(high + 0.62), y(high + 0.94), 8.7, 8.9)
      m.pipe([[28.77 + k * 0.42, y(high), 8.8], [28.77 + k * 0.42, y(high + 0.64), 8.8]], 0.025, 5)
    }
    inside(m, side)
  })
}

function inside(m, side) {
  const { plaster, trim, wall, metal, glass } = colours, { inner, outer, front, back, end, floor } = wing, dark = 0x616364
  m.glow = () => 0.05
  // The floor of long slabs and the dark kerb in front of it.
  m.set('strips', 0x777879)
  const f = y(floor)
  m.face([[wing.from, back], [outer - 0.7, back], [outer - 0.7, 9.8], [inner + 0.02, 9.8], [inner + 0.02, front - 0.02], [wing.from, front - 0.02]].map(([a, b]) => [a, f, b]).reverse())
  m.set('slab', dark)
  m.sweep([[wing.from + 2, front], [inner, front], [inner, 7.8]], [[0.1, T - 0.05], [0.1, f - 0.01], [-0.1, f + 0.002]], { ends: false })
  // The ceiling and the white walls.
  m.set('plaster', plaster)
  m.face([[wing.from, back], [outer - 0.7, back], [outer - 0.7, 9.8], [inner, 9.8], [inner, front], [wing.from, front]].map(([a, b]) => [a, y(ceiling), b]), { shade: 0.62 })
  m.at(0, back, 0, () => backWall(m, wing.from, outer - 0.7, [...(side > 0 ? arches.short.slice(1) : arches.short), 27.4]))
  m.at(outer - 0.7, 0, -PI / 2, () => backWall(m, back, 9.8, side > 0 ? [-3.2, ...arches.arm] : [-3.2, arches.arm[0], arches.arm[1], arches.arm[3]].filter((v) => Math.abs(v - gate.v) > 2.1), side < 0 ? { c: gate.v, half: gate.half } : null))
  m.at(0, 9.8, PI, () => m.wall(-outer + 0.7, -inner, y(0), y(ceiling), 0))
  m.set('ashlar', wall, 0.2)
  m.side(hall.half, y(0), y(ceiling), back, front, 1)
  if (side < 0) {
    // The passage to the lane, its iron gate stands open.
    const { v, half } = gate
    m.set('ashlar', wall, 0.3)
    m.face([[outer - 0.7, y(-0.1), v - half], [outer, y(-0.1), v - half], [outer, y(2.75), v - half], [outer - 0.7, y(2.75), v - half]])
    m.face([[outer, y(-0.1), v + half], [outer - 0.7, y(-0.1), v + half], [outer - 0.7, y(2.75), v + half], [outer, y(2.75), v + half]])
    m.under(outer - 0.7, outer, y(2.75), v - half, v + half)
    m.set('strips', 0x777879)
    m.floor(outer - 0.75, outer + 0.05, f, v - half, v + half)
    m.set('metal', metal)
    for (const s of [-1, 1]) {
      const x = outer + 0.02
      for (let k = 0; k <= 6; k++) m.pipe([[x + 0.06 + k * 0.17, y(0.16), v + s * half], [x + 0.06 + k * 0.17, y(2.2 + 0.1 * Math.sin(k)), v + s * half]], 0.013, 4)
      for (const h of [0.2, 1.2, 2.1]) m.pipe([[x, y(h), v + s * half], [x + 1.12, y(h), v + s * half]], 0.02, 4)
    }
  } else {
    // The door for the tickets, glass in a dark frame.
    const c = arches.short[0]
    m.set('metal', glass)
    m.wall(c - 0.8, c + 0.8, y(floor), y(2.6), back + 0.02)
    m.set('metal', 0x50545a)
    for (const x of [-0.8, 0, 0.8]) m.box(c + x - 0.04, c + x + 0.04, y(floor), y(2.6), back, back + 0.07, { skip: 'bt' })
    for (const h of [2.1, 2.56]) m.box(c - 0.8, c + 0.8, y(h), y(h + 0.07), back, back + 0.06, { skip: 'blr' })
  }
  for (const [k, u, v, kind, size] of relics) if (k === side) relic(m, u, v, kind, size, Math.abs(v - back) < 1 ? 0 : -PI / 2)
}
// One of the old stones, on a low block of basalt, with a small plate beside it.
function relic(m, u, v, kind, size, turn) {
  const f = y(wing.floor), tuff = 0x877464
  m.at(u, v, turn, () => {
    const low = f + 0.3
    m.set('slab', 0x5c5d5e)
    m.box(-0.55, 0.55, f, low, -0.34, 0.3, { skip: 'b' })
    if (kind === 'khachkar') {
      const w = size * 0.27, name = Math.round(size * 20) % 2 ? 'cross' : 'crossTwo'
      m.set('plain', tuff)
      m.box(-w, w, low, low + size, -0.24, -0.02, { skip: 'f' })
      m.set('picture', 0xffffff)
      m.face([[-w, low, -0.02], [w, low, -0.02], [w, low + size, -0.02], [-w, low + size, -0.02]], { uv: [spot(name, 0, 0), spot(name, 1, 0), spot(name, 1, 1), spot(name, 0, 1)] })
    } else if (kind === 'capital') {
      m.set('plain', 0x8d7a6b)
      m.lathe(0, -0.03, [[0.2, low], [0.21, low + size * 0.45]], 10)
      m.box(-0.36, 0.36, low + size * 0.45, low + size * 0.8, -0.3, 0.24, { skip: 'fu' })
      m.set('picture', 0xffffff)
      m.face([[-0.36, low + size * 0.45, 0.24], [0.36, low + size * 0.45, 0.24], [0.36, low + size * 0.8, 0.24], [-0.36, low + size * 0.8, 0.24]], { uv: [spot('fanStone', 0, 0), spot('fanStone', 1, 0), spot('fanStone', 1, 1), spot('fanStone', 0, 1)] })
    } else if (kind === 'arch') {
      // The head of an old window with a line of beads.
      const a = round(0, low, 0.62, 0, PI, 12), b = round(0, low, 0.34, 0, PI, 12), n = Array(13).fill([0, 0, 1]), uv = (k) => a.map((_, i) => spot('arch', i / 12, k))
      m.set('picture', 0xffffff)
      m.strip(a.map((p) => [...p, 0]), b.map((p) => [...p, 0]), n, n, uv(1), uv(0))
      m.set('plain', tuff)
      const out = round(0, 0, 1, 0, PI, 12).map(([p, q]) => [p, q, 0]), flat = a.map((_, i) => [i * 0.2, 0])
      m.strip(a.map((p) => [...p, -0.22]), a.map((p) => [...p, 0]), out, out, flat, flat)
    } else if (kind === 'tomb') {
      m.set('plain', 0x857668)
      m.box(-0.5, 0.5, low, low + 0.34, -0.26, 0.2, { skip: 'b' })
      m.lathe(-0.2, -0.03, [[0.16, low + 0.34], [0.15, low + 0.72], [0.02, low + 0.8]], 9)
      m.box(0.08, 0.42, low + 0.34, low + 0.66, -0.2, 0.12, { skip: 'b' })
    } else {
      m.set('plain', tuff)
      m.box(-0.36, 0.36, low, low + 0.2, -0.32, 0.26, { skip: 'b' })
      m.lathe(0, -0.03, [[0.33, low + 0.2], [0.34, low + 0.27], [0.26, low + 0.33], [0.24, low + 0.62], [0.01, low + 0.64]], 12)
    }
    m.set('picture', 0xffffff)
    m.face([[0.66, y(1.35), -0.36], [0.94, y(1.35), -0.36], [0.94, y(1.51), -0.36], [0.66, y(1.51), -0.36]], { uv: [spot('plaque', 0, 0), spot('plaque', 1, 0), spot('plaque', 1, 1), spot('plaque', 0, 1)] })
  })
}
