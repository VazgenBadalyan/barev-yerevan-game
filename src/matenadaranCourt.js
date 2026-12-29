import { elevation } from './elevation.js'
import { approach, approachStep, bank, bollards, cheeks, court, datum, face, flag, kerb, landing, laneLevel, lanes, level, outline, parapet, pier, plinth, rails, rim, stage, steps, streetLevel, wing, yard } from './matenadaranPlan.js'
import { colours } from './matenadaranHall.js'

// The ground before the Matenadaran: the terrace with its two rows of squares, the lanes
// that climb to it round the wall with the letters, the court of the monument, and the
// thirty-eight steps from Koryun Street. All heights come from matenadaranPlan.js, so one
// walks on what one sees.
const PI = Math.PI, low = streetLevel, pale = 0x777879, slate = 0x4a4b4c, wallTint = 0x8b8d8f
const lamps = [[-5.9, 19.6], [5.9, 19.6]]
// The lamps on the stage light the wall behind Mashtots from below.
const glow = (p, n) => {
  const d = Math.hypot(p[0], (p[1] + 4.5) * 1.3), side = n[2] > 0.5 && p[2] < 16.5 && p[2] > 15 ? 1 : 0.18
  return side * 0.55 * Math.exp(-d / 13)
}

export function forecourt(m) {
  m.glow = () => 0
  terrace(m)
  for (const side of [1, -1]) m.at(0, 0, 0, () => lane(m, side), side < 0)
  m.glow = glow
  letterWall(m)
  m.glow = () => 0.04
  floor(m)
  climb(m)
  pole(m)
}

function terrace(m) {
  const { trim } = colours, [a, b] = lanes.edge, T = landing
  m.set('terrace', pale)
  const front = face + plinth.out
  m.face([[-25.62, a], [25.62, a], [25.62, front], [-25.62, front]].map(([u, v]) => [u, T, v]))
  m.face([[-lanes.open, lanes.wall[0]], [lanes.open, lanes.wall[0]], [lanes.open, a], [-lanes.open, a]].map(([u, v]) => [u, T, v]))
  m.both(() => {
    // The wall under the edge of the terrace, its foot follows the lane, and a broad coping.
    const end = 30.6, at = (u) => laneLevel(u, 10.2) - 0.3
    m.set('ashlar', wallTint, 0.9)
    m.face([[lanes.open, at(lanes.open), b], [lanes.end, at(lanes.end), b], [end, at(end), b], [end, T + 0.36, b], [lanes.open, T + 0.36, b]])
    m.set('ashlar', wallTint, 0.3)
    m.face([[wing.inner, T, a], [lanes.open, T, a], [lanes.open, T + 0.36, a], [wing.inner, T + 0.36, a]])
    m.side(lanes.open, at(lanes.open), T + 0.36, a, b, -1)
    m.set('slab', trim)
    m.sweep([[lanes.open, b], [end, b]], [[0, T - 0.44], [0.05, T - 0.4], [0.07, T - 0.3], [0, T - 0.24]], { ends: false })
    m.sweep([[lanes.open - 0.05, b], [end, b]], [[0, T + 0.3], [0.06, T + 0.36], [0.06, T + 0.52], [0.03, T + 0.55], [-0.53, T + 0.55], [-0.56, T + 0.52], [-0.56, T + 0.36]])
  })
}

// One lane from the platform out to the hairpin and back down to the court.
function lane(m, side) {
  const { trim } = colours, T = landing, { open, end, turn, edge, wall, centre, inner, bend } = lanes, dark = 0.26
  const y = (u, v) => laneLevel(u, v)
  // A band of dark stone along both edges, narrow slabs across the way between them.
  const strip = (rowA, rowB, along) => {
    // Seen from above the corners run against the clock.
    const [p, q, r] = [rowA[0], rowA[1], rowB[1]]
    if ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0) [rowA, rowB, along] = [rowA, rowB, along].map((row) => [...row].reverse())
    const cut = (t) => rowA.map((p, i) => { const q = rowB[i], u = p[0] + (q[0] - p[0]) * t[i], v = p[1] + (q[1] - p[1]) * t[i]; return [u, y(u, v) + 0.004, v] })
    const wide = rowA.map((p, i) => Math.hypot(p[0] - rowB[i][0], p[1] - rowB[i][1])), up = rowA.map(() => [0, 1, 0])
    const parts = [wide.map(() => 0), wide.map((w) => dark / w), wide.map((w) => 1 - dark / w), wide.map(() => 1)]
    for (let k = 0; k < 3; k++) {
      m.set(k === 1 ? 'strips' : 'slab', k === 1 ? pale : slate)
      m.strip(cut(parts[k]), cut(parts[k + 1]), up, up, along.map((s, i) => [s, parts[k][i] * wide[i]]), along.map((s, i) => [s, parts[k + 1][i] * wide[i]]))
    }
  }
  const straight = (u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n)
  const us = straight(open, end, 6)
  strip(us.map((u) => [u, wall[0]]), us.map((u) => [u, edge[1]]), us)
  // Round the end of the wall.
  const ring = Array.from({ length: 15 }, (_, i) => -PI / 2 + (PI * i) / 14)
  const reach = (a) => {
    let best = 9
    const line = [[end, edge[1]], [30.3, edge[1]], ...rim.slice(1, 7)]
    for (let i = 1; i < line.length; i++) {
      const [p, q] = [line[i - 1], line[i]], dx = Math.cos(a), dz = Math.sin(a), ex = q[0] - p[0], ez = q[1] - p[1], det = dx * -ez + ex * dz
      if (Math.abs(det) < 1e-9) continue
      const rx = p[0] - end, rz = p[1] - turn, t = (rx * -ez + ex * rz) / det, s = (dx * rz - dz * rx) / det
      if (s >= -1e-6 && s <= 1 + 1e-6 && t > 0) best = Math.min(best, t)
    }
    return best
  }
  strip(ring.map((a) => [end + 0.02 + 0.24 * Math.cos(a), turn + 0.25 * Math.sin(a)]), ring.map((a) => [end + reach(a) * Math.cos(a), turn + reach(a) * Math.sin(a)]), ring.map((a) => a * 3.2))
  m.set('slab', slate)
  m.lathe(end + 1.15, turn, [[0.42, low - 9], [0.42, y(end + 1.15, turn) + 0.012], [0, y(end + 1.15, turn) + 0.012]].slice(1), 14)
  // Down along the wall, and round the foot of the outer wall into the court.
  const edgeAt = (u) => { for (let i = 1; i < rim.length; i++) { const [p, q] = [rim[i - 1], rim[i]]; if ((p[0] - u) * (q[0] - u) <= 0 && p[1] > 17) return p[1] + ((u - p[0]) / (q[0] - p[0] || 1)) * (q[1] - p[1]) } return 19.4 }
  const down = straight(end, bend, 5)
  strip(down.map((u) => [u, edgeAt(u)]), down.map((u) => [u, wall[1]]), down.map((u) => -u))
  const turnsAt = Array.from({ length: 13 }, (_, i) => PI / 2 - (i / 12) * (PI / 2 - 0.135)), far = [[bend, wall[1]], ...kerb, [7.1, 23]]
  const out = (a) => {
    const dx = -Math.cos(a), dz = -Math.sin(a)
    for (let i = 1; i < far.length; i++) {
      const [p, q] = [far[i - 1], far[i]], ex = q[0] - p[0], ez = q[1] - p[1], det = dx * -ez + ex * dz, rx = p[0] - centre[0], rz = p[1] - centre[1]
      if (Math.abs(det) < 1e-9) continue
      const t = (rx * -ez + ex * rz) / det, s = (dx * rz - dz * rx) / det
      if (s >= -1e-6 && s <= 1 + 1e-6 && t > 0) return t
    }
    return 5.3
  }
  strip(turnsAt.map((a) => [centre[0] - inner * Math.cos(a), centre[1] - inner * Math.sin(a)]), turnsAt.map((a) => [centre[0] - out(a) * Math.cos(a), centre[1] - out(a) * Math.sin(a)]), turnsAt.map((a) => -bend + (PI / 2 - a) * 4))
  // The outer wall: rough blocks outside, a coping that follows the lane.
  const back = [...rim].reverse(), high = ([u, v]) => laneLevel(u, v) + parapet - 0.1, thick = 0.5
  m.set('ashlar', wallTint, 0.9)
  {
    // Outer face, straight down to the court.
    const line = back, n = line.length, way = line.slice(1).map(([a, b], i) => { const [c, d] = line[i], l = Math.hypot(a - c, b - d); return [-(b - d) / l, (a - c) / l] })
    const shift = line.map((p, i) => { const a = way[Math.max(0, i - 1)], b = way[Math.min(n - 2, i)], k = Math.max(0.4, 1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + ((a[0] + b[0]) / k) * thick, p[1] + ((a[1] + b[1]) / k) * thick] })
    for (let i = 1; i < n; i++) {
      const p = shift[i - 1], q = shift[i], h0 = high(line[i - 1]) - 0.16, h1 = high(line[i]) - 0.16
      m.face([[p[0], low - 1.6, p[1]], [q[0], low - 1.6, q[1]], [q[0], h1, q[1]], [p[0], h0, p[1]]])
    }
  }
  // The face towards the lane.
  for (let i = 1; i < rim.length; i++) {
    const p = rim[i - 1], q = rim[i]
    m.face([[p[0], high(p) - 1.3, p[1]], [q[0], high(q) - 1.3, q[1]], [q[0], high(q) - 0.16, q[1]], [p[0], high(p) - 0.16, p[1]]])
  }
  m.set('slab', trim)
  m.sweep(back, [[-0.07, -0.18], [thick + 0.07, -0.18], [thick + 0.07, -0.03], [thick + 0.03, 0], [-0.04, 0], [-0.07, -0.03], [-0.07, -0.18]], { high })
  // The pier at its foot with a wide cap.
  const [u, v, w] = pier, h = w / 2
  m.set('ashlar', wallTint, 0.6)
  m.box(u - h + 0.07, u + h - 0.07, low + 0.16, low + 0.8, v - h + 0.07, v + h - 0.07, { skip: 't' })
  m.set('slab', trim)
  m.box(u - h, u + h, low - 0.1, low + 0.16, v - h, v + h)
  m.box(u - h - 0.02, u + h + 0.02, low + 0.8, low + 0.88, v - h - 0.02, v + h + 0.02, { skip: 'u' })
  m.box(u - h - 0.11, u + h + 0.11, low + 0.88, low + 1.12, v - h - 0.11, v + h + 0.11, { skip: 'u' })
  // The pale kerb of the bed beside the stage.
  m.set('slab', 0x989a9a)
  const rise = ([a, b]) => laneLevel(a, b)
  m.sweep([...kerb].reverse(), [[-0.13, -0.2], [-0.13, 0.2], [-0.1, 0.23], [0.1, 0.23], [0.13, 0.2], [0.13, -0.2]], { high: rise, ends: false })
}

// The wall with the letters: its top steps down outwards on both sides.
function letterWall(m) {
  const { trim } = colours, [back, front] = lanes.wall, end = 25.35
  const tops = steps.map(([, y]) => y), ends = [...steps.slice(1).map(([u]) => u), end]
  // The outline from the axis to the right end, then mirrored.
  const right = steps.flatMap(([, y], i) => [[ends[i], y - 0.2], ...(i + 1 < steps.length ? [[ends[i], tops[i + 1] - 0.2]] : [])])
  m.set('ashlar', 0x8a8c8e, 1)
  m.face([[-end, low - 0.5], [end, low - 0.5], ...[...right].reverse(), ...right.map(([a, b]) => [-a, b])].map(([a, b]) => [a, b, front]))
  m.set('ashlar', wallTint, 0.3)
  const foot = Array.from({ length: 8 }, (_, i) => { const u = (end * i) / 7; return [u, laneLevel(Math.max(u, 0), back - 0.01) - 0.2] })
  const inner = [...[...foot].reverse().map(([a, b]) => [-a, Math.min(b, landing - 0.2)]), ...foot.slice(1).map(([a, b]) => [a, Math.min(b, landing - 0.2)]), ...[...right].reverse(), ...right.map(([a, b]) => [-a, b])]
  m.face(inner.map(([a, b]) => [a, b, back]).reverse())
  m.both(() => {
    let from = 0
    steps.forEach(([, y], i) => {
      const to = ends[i], over = 0.07
      m.set('ashlar', wallTint, 0.3)
      m.side(to, (tops[i + 1] ?? laneLevel(end, back) - 0.6) - 0.2, y - 0.2, back, front, 1)
      m.set('slab', trim)
      m.box(from, to + over, y - 0.22, y, back - 0.07, front + 0.09, { skip: 'lu' })
      // A thin moulding half a metre below the coping.
      m.box(from, to + (i + 1 < steps.length ? -0.02 : 0.03), y - 0.7, y - 0.62, front - 0.05, front + 0.04, { skip: 'blu' })
      from = to
    })
    // Its round end in the hairpin.
    m.set('ashlar', wallTint, 0.5)
    m.lathe(end, (back + front) / 2, [[0.25, low], [0.25, tops.at(-1) - 0.22]], 12, { from: PI, turn: PI })
    m.set('slab', trim)
    m.lathe(end, (back + front) / 2, [[0.25, tops.at(-1) - 0.22], [0.33, tops.at(-1) - 0.22], [0.33, tops.at(-1)], [0, tops.at(-1)]], 12, { from: PI, turn: PI })
  })
}

function floor(m) {
  const { trim } = colours
  // Slabs from the foot of the wall to the edge above Koryun Street.
  const ring = [[-33.9, 10.6], ...outline.slice(3, 11), [approach.u + approach.half + 0.25, 40.7], [approach.u + approach.half + 0.25, approach.top], [approach.u - approach.half - 0.25, approach.top], [approach.u - approach.half - 0.25, 40.7], [-2.6, 40.7], [-2.6, 36.2], ...yard.left]
  m.set('court', 0x7b7c7d)
  m.face(ring.map(([u, v]) => [u, low, v]).reverse())
  // The stage: one step of pale slabs, wider at the front.
  const { front, back, half, from, rise } = stage, top = low + rise, plan = [[-back, 15.5], [-back, from], [-half, front - 0.2], [-half, front], [half, front], [half, front - 0.2], [back, from], [back, 15.5]]
  m.set('slab', 0x9a9b9c)
  m.sweep(plan.slice(1, 7), [[-0.02, low - 0.05], [-0.02, top - 0.07], [0, top - 0.06], [0, top - 0.01], [-0.02, top]], { ends: false })
  m.set('court', 0x949596)
  m.face(plan.map(([u, v]) => [u, top, v]))
  // Two small floodlights before the group.
  m.set('metal', 0xb4b6b5)
  for (const [u, v] of lamps) {
    m.box(u - 0.17, u + 0.17, top + 0.06, top + 0.34, v - 0.12, v + 0.12)
    m.pipe([[u, top, v], [u, top + 0.1, v]], 0.05, 6)
  }
  // The walls on the hill side: beside the gate lane, and below the road at the left.
  m.set('ashlar', wallTint, 1)
  const hill = (u, v) => { const p = court.world(u, v); return elevation(p.x, p.z) - datum }
  const wall = (line, out) => {
    const cut = line.slice(1).flatMap((q, i) => { const p = line[i], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.5); return Array.from({ length: n }, (_, k) => [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]) }).concat([line.at(-1)])
    // Out into the hill by half a metre the ground is looked up.
    const tops = cut.map((p, i) => { const a = cut[Math.max(0, i - 1)], b = cut[Math.min(cut.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return hill(p[0] + ((b[1] - a[1]) / l) * 0.7, p[1] - ((b[0] - a[0]) / l) * 0.7) + 0.55 })
    const high = (p) => { let best = 0, near = 1e9; cut.forEach((q, i) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < near) { near = d; best = tops[i] } }); return best }
    m.set('ashlar', wallTint, 1)
    for (let i = 1; i < cut.length; i++) m.face([[cut[i - 1][0], low - 0.4, cut[i - 1][1]], [cut[i][0], low - 0.4, cut[i][1]], [cut[i][0], tops[i] - 0.18, cut[i][1]], [cut[i - 1][0], tops[i - 1] - 0.18, cut[i - 1][1]]])
    m.set('slab', trim)
    m.sweep(cut, [[0.08, -0.2], [0.08, 0], [-0.5, 0], [-0.5, -1.1]], { high })
  }
  // Both run left to right for somebody in the court who looks at them.
  wall([[-37.4, 39.5], [-33.9, 10.6], [-30.6, 9.95]])
  wall([[-2.6, 35.8], ...yard.left])
  // The small bank of earth outside the left hairpin.
  m.set('ashlar', wallTint, 0.8)
  m.wall(-34.95, -31.8, low - 0.3, bank.y + 0.2, bank.front)
  m.set('slab', trim)
  m.box(-34.95, -31.8, bank.y + 0.2, bank.y + 0.35, bank.front - 0.35, bank.front + 0.05, { skip: 'l' })
  m.set('soil', 0x6d5a45)
  m.face([[-35, bank.y, bank.front - 0.3], [-31.6, bank.y, bank.front - 0.3], [-30.4, bank.y, 11.6], [-30.4, bank.y, 9.8], [-33.9, bank.y, 10.4]])
  // A long bed at the foot of each lane, earth and bushes on the right.
  for (const s of [-1, 1]) m.at(0, 0, 0, () => {
    const a = 12.9, b = 31.2, z = 22.25
    m.set('soil', s > 0 ? 0x6a5743 : 0x59603a)
    m.face([[a, low + 0.1, z], [b, low + 0.1, z], [b, low + 0.1, 19.6], [a, low + 0.1, 19.6]])
    m.set('slab', 0x8d8f90)
    m.sweep([[a, 20], [a, z], [b, z], [b, 19.5]], [[0, low - 0.1], [0, low + 0.17], [-0.03, low + 0.2], [-0.16, low + 0.2], [-0.16, low + 0.05]], { ends: false })
  }, s < 0)
}

// The steps from Koryun Street between stepped cheeks, with rails in the middle.
function climb(m) {
  const { trim, metal } = colours, { u, half, top, foot, count, tread } = approach
  for (let k = 0; k < count; k++) {
    const y = approachStep(k), above = k ? approachStep(k - 1) : low, at = top + k * tread
    m.set('tread', k % 2 ? 0x747575 : 0x7b7c7b)
    m.wall(u - half, u + half, y - (k === count - 1 ? 1.2 : 0.01), above, at, { shade: [0.62, 0.62, 0.95, 0.95] })
    if (k < count - 1) m.floor(u - half, u + half, y, at, at + tread)
  }
  for (const s of [-1, 1]) {
    const a = u + s * half, b = u + s * (half + 1.1), [x0, x1] = [Math.min(a, b), Math.max(a, b)]
    cheeks.forEach(({ from, to, top: high }, i) => {
      m.set('ashlar', 0x7d7f80, 0.9)
      m.box(x0, x1, approach.low - 1.4, high - 0.16, from, to, { skip: 'bt' })
      if (!i) m.face([[x1, low - 0.4, from], [x0, low - 0.4, from], [x0, high - 0.16, from], [x1, high - 0.16, from]])
      m.set('slab', 0x86888a)
      m.box(x0 - 0.06, x1 + 0.06, high - 0.16, high, from - (i ? 0 : 0.06), to + 0.06, { skip: i ? 'bu' : 'u' })
    })
  }
  // A dark tube with a head of rings on each pier at the top.
  for (const [x, z] of bollards) {
    const y = cheeks[0].top
    m.set('slab', 0x86888a)
    m.box(x - 0.36, x + 0.36, y, y + 0.11, z - 0.36, z + 0.36)
    m.box(x - 0.2, x + 0.2, y + 0.11, y + 0.16, z - 0.2, z + 0.2)
    m.set('metal', 0x59636a)
    m.lathe(x, z, [[0.105, y + 0.1], [0.105, y + 0.92]], 12)
    m.glow = () => 1.6
    m.set('metal', 0xd8d3c3)
    m.lathe(x, z, [[0.075, y + 0.92], [0.075, y + 1.16]], 10)
    m.glow = () => 0.04
    m.set('metal', 0x59636a)
    for (let k = 0; k < 4; k++) m.lathe(x, z, [[0.07, y + 0.95 + k * 0.055], [0.115, y + 0.955 + k * 0.055], [0.115, y + 0.98 + k * 0.055], [0.07, y + 0.985 + k * 0.055]], 12)
    m.lathe(x, z, [[0.115, y + 1.16], [0.115, y + 1.2], [0, y + 1.22]], 12)
  }
  m.set('metal', metal)
  const walk = (v) => (v < top ? low : low - ((low - approach.low) * (v - top + tread * 0.5)) / (foot - top + tread * 0.5))
  for (const [x, a, b] of rails) {
    // Two bars side by side, joined by a bend at both ends, on pairs of posts.
    const line = Array.from({ length: 7 }, (_, i) => a + 0.3 + ((b - a - 0.6) * i) / 6), y = (v) => walk(v) + 0.95
    for (const d of [-0.17, 0.17]) m.pipe([[x + d * 0.35, y(a), a], [x + d * 0.85, y(a + 0.1), a + 0.1], ...line.map((v) => [x + d, y(v), v]), [x + d * 0.85, y(b - 0.1), b - 0.1], [x + d * 0.35, y(b), b]], 0.034, 8)
    const posts = Math.max(2, Math.round((b - a) / 1.9))
    for (let i = 0; i < posts; i++) {
      const v = a + 0.35 + ((b - a - 0.7) * i) / (posts - 1)
      for (const d of [-0.17, 0.17]) m.pipe([[x + d, level(x, v) - 0.05, v], [x + d, y(v), v]], 0.024, 6)
      m.pipe([[x - 0.17, y(v) - 0.12, v], [x + 0.17, y(v) - 0.12, v]], 0.018, 5)
    }
  }
}

// The flag of Armenia hangs down its pole beside the right lane.
function pole(m) {
  const [u, v] = flag, top = 5.9
  m.set('slab', 0x97999a)
  m.box(u - 0.45, u + 0.45, low, low + 0.32, v - 0.45, v + 0.45)
  m.set('metal', 0xc9cccd)
  m.pipe([[u, low + 0.3, v], [u, -1, v], [u, top, v]], 0.055, 9)
  m.lathe(u, v, [[0.02, top], [0.09, top + 0.05], [0.09, top + 0.14], [0, top + 0.2]], 9)
  const bands = [0xb3242b, 0x1f4a92, 0xd98a1f]
  // In still air the cloth falls in deep folds, the three colours beside each other.
  const at = (s, h) => [u + 0.07 + s * (0.52 - 0.1 * h), top - 0.25 - h * 2.35 - s * 0.62 * (1 - 0.35 * h), v + 0.13 * Math.sin(s * 9 + h * 1.3) * (0.4 + 0.6 * h)]
  for (let j = 0; j < 3; j++) {
    m.set('plain', bands[j])
    for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) {
      const s0 = i / 9, s1 = (i + 1) / 9, h = (a) => (j + a / 4) / 3, q = [at(s0, h(k + 1)), at(s1, h(k + 1)), at(s1, h(k)), at(s0, h(k))]
      m.face(q)
      m.face([...q].reverse())
    }
  }
}
