// Tuff houses of three to six floors, 1930s to 1950s, and public buildings
// without a design of their own. stalinPlan.js picks one of the designs per
// house, stalinGround.js draws the ground floor, stalinParts.js the stones.
import { housePlan, takesFront, useCity } from './stalinPlan.js'
import { groundFloor, high } from './stalinGround.js'
import { plates, write } from './stalinLetters.js'
import {
  archivolt,
  brackets,
  cheek,
  column,
  course,
  face,
  from,
  hood,
  ironRail,
  paint,
  pilaster,
  sash,
  shelf,
  sill,
  slab,
  stoneRail,
  storey,
  strip,
  surround,
  to,
  tone,
} from './stalinParts.js'
import { balconyLife } from '../livedIn.js'
import { streets } from '../streets.js'

export { housePlan, takesFront, useCity }
const iron = [0x2d2b2a, 0x2d2b2a, 0x3a4640, 0x4a3a30]
const flats = [0x5f9c86, 0xa8604e, 0xd9c9a4, 0x86a2b2, 0xc9a35e]

export function stalin(wall) {
  const plan = housePlan(wall.building, wall.style, wall.whole),
    n = plan.edges.length,
    { k } = wall,
    edge = plan.edges[k]
  // Next to a front drawn elsewhere the stone stays what it was.
  plan.kind ??= wall.b.kind
  if (edge.hidden && !wall.primary) blank(wall, plan)
  else if (edge.front) front(wall, plan)
  else rear(wall, plan)
  // Pieces under 1.8 m are not asked for. The wall before them draws them, so
  // that courses run around a folded corner.
  for (let j = (k + 1) % n; j !== k && plan.edges[j].small; j = (j + 1) % n)
    if (plan.edges[j].w > 0.05 && !plan.edges[j].hidden && !plan.edges[j].other) sliver(wall, plan, j)
  return true
}

// Where the wall meets the next one: how far a course has to run on per metre
// of depth, and whether that wall carries the same course.
function lineOf(plan, k, f, sign, top, grade) {
  const n = plan.edges.length,
    own = plan.edges[k]
  const end = (j, dir) => {
    const e = plan.edges[j]
    if (e.hidden) return [0, false]
    const theirs = !e.front || e.other
    const along = (e.nx * f.cos - e.nz * f.sin) * dir,
      facing = own.nx * e.nx + own.nz * e.nz
    const turn = facing < -0.5 ? 0 : along / (1 + facing)
    // The next wall lies flat on the mapped line: stop at the corner.
    if (theirs) return [0, turn < 0]
    return [Math.max(-1.2, Math.min(1.2, turn)), true]
  }
  const next = end((k + 1) % n, sign),
    last = end((k + n - 1) % n, -sign)
  const [right, left] = sign === 1 ? [next, last] : [last, next]
  return { f, top, grade, w: f.width, left: left[0], meetsLeft: left[1], right: right[0], meetsRight: right[1] }
}

// The plain wall drawn before the type was asked. When it is the last thing in
// the buffer it is taken back, and a rear wall costs nothing extra.
function takeBack({ b, f, top }) {
  const o = b.writer
  if (!o || o.count < 8) return false
  const i = (o.count - 8) * 3,
    [x, z] = f.point(-f.width / 2, 0)
  if (Math.abs(o.pos[i] - x) > 1e-6 || Math.abs(o.pos[i + 2] - z) > 1e-6 || o.pos[i + 7] !== top) return false
  o.count -= 8
  return true
}
const lowest = ({ grade, w }) => Math.min(grade(-w / 2), grade(w / 2)) - 0.71
function skin(wall, plan) {
  if (plan.name === 'guest') return 0
  const z = takeBack(wall) ? 0 : 0.02
  // The fraction is a foot of basalt, 80 cm high.
  wall.f.panel(0, lowest(wall), wall.top, z, wall.w, tone(plan.wall, 0.94), plan.kind + 0.2)
  return z
}
function blank(wall, plan) {
  skin(wall, plan)
}

// Heights of the floors: a high ground floor, the rest shared evenly.
function levels({ h, floors, step, ground }, plan) {
  let g = floors > 2 && plan.raised ? Math.max(step, high) : step
  const upper = Math.max(1, floors - 1)
  if ((h - g) / upper < 2.95) g = Math.max(step, h - upper * 2.95)
  return { g, upper, rise: (h - g) / upper, first: ground + g }
}

function sliver(wall, plan, j) {
  const { building, b, top } = wall,
    { pts, profile } = building
  const a = pts[j],
    d = pts[(j + 1) % pts.length],
    ends = [
      [a.x, a.z],
      [d.x, d.z],
    ]
  const f = profile.sign === 1 ? b.edge(ends[0], ends[1]) : b.edge(ends[1], ends[0])
  const low = Math.min(wall.grade(-wall.w / 2), wall.grade(wall.w / 2)) - 1.2
  if (!plan.edges[j].front) {
    f.panel(0, low, top, 0.02, f.width, tone(plan.wall, 0.94), plan.kind)
    return
  }
  const line = lineOf(plan, j, f, profile.sign, top, wall.grade),
    { first } = levels(wall, plan)
  strip(line, low, first, face, plan.base, plan.name === 'guest' ? plan.kind : 40)
  strip(line, first, top, face, plan.wall, plan.name === 'grooves' ? 40 : plan.kind)
  belt(line, plan, first)
  crown(line, plan, top, true)
  closeEnds(line, plan, low, first, top)
}

const belt = (line, plan, y) => course(line, y - 0.1, y + 0.16, face + 0.14, face, plan.trim)

// The cornice. Returns nothing, stays within 0.75 m below the roof edge.
function crown(line, plan, top, small) {
  const { trim } = plan,
    dark = tone(trim, 0.82)
  switch (plan.design.cornice) {
    case 'heavy':
      course(line, top - 0.74, top - 0.6, face + 0.1, face, trim)
      if (!small) brackets(line, top - 0.5, top - 0.2, face + 0.46, face, 0.74, dark)
      course(line, top - 0.2, top + 0.02, face + 0.58, 0, trim)
      course(line, top + 0.02, top + 0.14, face + 0.68, -0.2, dark)
      return
    case 'dentils':
      strip(line, top - 0.62, top - 0.3, face + 0.03, dark, 44)
      course(line, top - 0.3, top - 0.1, face + 0.34, face, trim)
      course(line, top - 0.1, top + 0.14, face + 0.52, -0.2, trim)
      return
    case 'eaves': {
      const roof = plan.name === 'duet' ? trim : dark
      if (plan.name === 'duet') strip(line, top - 0.86, top - 0.42, face + 0.03, tone(trim, 1.15), 2 + (plan.seed % 4))
      if (!small) brackets(line, top - 0.36, top - 0.02, face + 0.72, face, 0.98, roof)
      course(line, top - 0.04, top + 0.14, face + 0.86, -0.2, roof)
      return
    }
    case 'brackets':
      course(line, top - 0.66, top - 0.54, face + 0.08, face, trim)
      strip(line, top - 0.54, top - 0.18, face + 0.04, dark, 44)
      course(line, top - 0.18, top + 0.12, face + 0.5, -0.2, trim)
      return
    case 'plain':
      course(line, top - 0.34, top - 0.14, face + 0.16, face, trim)
      course(line, top - 0.14, top + 0.12, face + 0.36, -0.2, trim)
      return
    default:
      course(line, top - 0.16, top + 0.12, face + 0.42, -0.2, trim)
  }
}

// A window belongs to a flat: most people have white plastic by now, some keep
// the old wood.
function pane(n) {
  const q = n % 20
  if (q < 11) return [0xf0f0ec, 48]
  if (q < 15) return [0x6b4630, 49]
  if (q < 18) return [0xd9d4c8, 49]
  return [0x3f3a37, 50]
}

function front(wall, plan) {
  const { f, w, top, ground, building, floors, primary } = wall,
    { design, name, trim } = plan,
    edge = plan.edges[wall.k],
    line = lineOf(plan, wall.k, f, building.profile.sign, top, wall.grade)
  const trade = edge.trade && w > 5
  const { upper, rise, first } = levels(wall, plan)
  const bays = w < 2.5 ? 0 : Math.max(1, Math.round(w / design.span)),
    bay = w / Math.max(1, bays),
    rich = primary || !!edge.road
  const net = wall.solid ?? ((x, z) => streets.solid(x, z))
  const blocked = edge.partly ? (x) => net(...f.point(x, 0.7)) : () => false
  const middle = (bays - 1) / 2
  const at = (i) => (i + 0.5) * bay - w / 2
  const mirror = (i) => Math.min(i, bays - 1 - i)
  const z = face,
    kind = name === 'grooves' ? 40 : plan.kind
  const draw = { wall, plan, trade, line, bays, bay, rise, upper, first, at, mirror, middle, z, blocked, rich }
  // Bays at a street corner. Long walls without one get both ends.
  const cornerLeft = line.meetsLeft && line.left > 0.4,
    cornerRight = line.meetsRight && line.right > 0.4,
    ends = bays > 6 && !cornerLeft && !cornerRight
  draw.tower = (i) => (i === 0 && (cornerLeft || ends)) || (i === bays - 1 && (cornerRight || ends))
  const open = bays > 4 && plan.homes ? (bays % 2 ? 0.5 : 1) : 0
  draw.loggia = (i, j) => Math.abs(i - middle) < open && j < upper && j >= (upper > 3 ? 2 : 1) && !blocked(at(i))
  groundFloor({ wall, line, plan, top: first, bays, bay, trade, rich, blocked })
  const late = []
  for (let j = 1; j <= upper; j++) {
    const lo = first + (j - 1) * rise,
      hi = j === upper ? top : lo + rise,
      last = j === upper
    const holes = []
    for (let i = 0; i < bays; i++) {
      if (blocked(at(i))) continue
      cell(draw, i, j, lo, last, holes, late)
    }
    storey(line, lo, hi, holes, z, plan.wall, name === 'grooves' && j > 2 ? 34 : kind)
    for (const q of holes) if (q.glass) sash(f, q, ...q.glass)
  }
  for (const add of late) add()
  if (name === 'late') {
    // The thin concrete canopy of the shops.
    if (trade) course(line, first - 0.14, first + 0.02, face + 0.72, face, tone(trim, 0.92))
    else belt(line, plan, first)
  } else belt(line, plan, first)
  extras(draw)
  crown(line, plan, top, false)
  closeEnds(line, plan, Math.min(wall.grade(-w / 2), wall.grade(w / 2)) - 0.71, first, top)
}
// The stone face stands in front of the mapped wall. Where the next wall does
// not, its thickness shows.
function closeEnds(line, plan, low, first, top) {
  for (const [x, meets] of [
    [from(line, face), line.meetsLeft],
    [to(line, face), line.meetsRight],
  ]) {
    if (meets) continue
    cheek(line.f, x, low, first, face, 0, tone(plan.base, 0.9))
    cheek(line.f, x, first, top, face, 0, tone(plan.wall, 0.9))
  }
}

const chance = (seed, i, j) => (seed * 13 + i * 71 + j * 131 + i * j * 17) % 101

// One bay of one floor: which opening, and what hangs in front of it.
function cell(o, i, j, lo, last, holes, late) {
  const { wall, plan, bay, rise, upper, at, mirror, bays, z, middle } = o,
    { f, add } = wall,
    { name, seed, trim, design } = plan
  const x = at(i),
    c = mirror(i),
    n = chance(seed, i, j),
    ironwork = iron[seed % iron.length]
  const room = last ? { heavy: 0.86, eaves: 1, dentils: 0.76, brackets: 0.78 }[design.cornice] ?? 0.55 : 0.5
  const head = Math.min(rise - room, 2.72)
  // Over a shop the sign needs the room of the scrolls.
  const scrolls = j > 1 || !o.trade
  let width = Math.min(design.pane, bay - 0.85)
  if (width < 0.5) return
  const window = (q) => {
    q.glass = pane(n + (q.x > x ? 7 : 0))
    holes.push(q)
    return q
  }
  const plain = () => window({ x, w: width, lo: lo + 0.86, hi: lo + head })
  const door = (arch) => window({ x, w: Math.max(0.95, width * 0.92), lo: lo + 0.06, hi: lo + head, arch })
  const cooler = (q) => {
    if (n % 9 !== 2 || bay - q.w < 1.7) return
    const u = q.x + q.w / 2 + 0.52
    late.push(() => {
      const y = q.lo + 0.1
      shelf(f, u, 0.76, y, y + 0.52, z + 0.36, z + 0.06, 0xe2dfd6)
      f.panel(u - 0.1, y + 0.07, y + 0.45, z + 0.38, 0.4, 0x6d706e, paint)
    })
  }
  const balcony = (q, style, w = Math.min(2.3, bay - 0.5), d = 0.95) => {
    late.push(() => {
      slab(f, x, lo + 0.02, w, z + d, z, trim, scrolls)
      if (style === 'stone') stoneRail(f, x, lo + 0.02, w - 0.04, z + d - 0.04, z, trim)
      else ironRail(f, x, lo + 0.02, w - 0.08, z + d - 0.06, z, ironwork, style)
      if (plan.homes && n % 5 === 1) balconyLife(f, add, x, lo + 0.02, w - 0.2, z + d - 0.08, n + 3)
    })
    return q
  }
  const framed = (q, wide) => {
    late.push(() => {
      surround(f, q, z, trim, wide)
      if (q.lo > lo + 0.3) sill(f, x, q.w, q.lo, z, trim)
    })
    return q
  }

  switch (name) {
    case 'arcade': {
      if (last && upper > 1) {
        // Pairs of small arches under the roof.
        const w = Math.min(0.78, (bay - 1) / 2)
        for (const s of [-1, 1]) window({ x: x + s * (w / 2 + 0.13), w, lo: lo + 0.8, hi: lo + head, arch: true })
        late.push(() => {
          sill(f, x, w * 2 + 0.3, lo + 0.8, z, trim)
          for (const s of [-1, 1]) archivolt(f, x + s * (w / 2 + 0.13), w / 2, 0.11, lo + head - w / 2, z + 0.05, z, trim, false)
        })
        return
      }
      const ring = j === Math.max(1, upper - 1)
      if (ring) {
        const q = c % 3 === 1 ? balcony(door(true), 1) : window({ x, w: width, lo: lo + 0.8, hi: lo + head, arch: true })
        const r = Math.min(1.24, bay / 2 - 0.24)
        late.push(() => {
          archivolt(f, x, r, 0.2, lo + head - r + 0.28, z + 0.12, z, trim)
          if (q.lo > lo + 0.3) sill(f, x, q.w, q.lo, z, trim)
        })
        return
      }
      if (c % 3 === 1) framed(balcony(door(), 1))
      else cooler(framed(plain()))
      return
    }
    case 'attic': {
      if (last && upper > 1) {
        window({ x, w: width, lo: lo + 0.1, hi: lo + head, arch: true })
        late.push(() => archivolt(f, x, width / 2, 0.13, lo + head - width / 2, z + 0.05, z, trim, true))
        return
      }
      if (o.loggia(i, j)) return
      if (c === 1 && bays > 4 && j > 1) return void balcony(door(), 1)
      const q = plain()
      late.push(() => {
        sill(f, x, q.w, q.lo, z, trim)
        if (n % 3 === 0) shelf(f, x, q.w + 0.3, q.hi + 0.08, q.hi + 0.2, z + 0.14, z, trim)
      })
      cooler(q)
      return
    }
    case 'duet': {
      if (o.tower(i)) {
        if (j > 1 && !last) balcony(door(), 2, Math.min(2.5, bay - 0.3))
        else cooler(framed(plain(), 0.12))
        return
      }
      if ((c + j) % 2 === 0 && bays > 2 && c % 4 === 2) return void balcony(door(), 2)
      const q = plain()
      late.push(() => {
        sill(f, x, q.w, q.lo, z, trim)
        for (const s of [-1, 1]) f.panel(x + s * (q.w / 2 + 0.07), q.lo, q.hi, z + 0.03, 0.14, trim, paint)
      })
      cooler(q)
      return
    }
    case 'basalt': {
      const centre = bays % 2 ? i === middle : Math.abs(i - middle) < 1
      if ((centre || (bays > 8 && c === 1)) && !last) return void framed(balcony(door(), 0), 0.2)
      cooler(framed(plain(), 0.2))
      return
    }
    case 'terrace': {
      if (!last && j > 1 && c % 3 === 1) return void framed(balcony(door(), 'stone'))
      const q = framed(j === 1 ? window({ x, w: width, lo: lo + 0.95, hi: lo + head }) : plain())
      if (j === 1 && upper > 1) late.push(() => hood(f, q, z, trim, c % 2 === 0))
      else cooler(q)
      return
    }
    case 'grooves': {
      const end = bays > 3 && c === 0
      if (end && !(last && upper > 2)) return void framed(balcony(door(), 2, Math.min(2.6, bay - 0.4)), 0.12)
      cooler(framed(plain(), 0.12))
      return
    }
    case 'late': {
      if (bays > 2 && c % 3 === 1) {
        if (plan.homes && n % 7 < 3) return void closed(o, x, lo, n, late, scrolls)
        return void framed(balcony(door(), 0, Math.min(2.6, bay - 0.4)), 0.1)
      }
      cooler(framed(plain(), 0.1))
      return
    }
    case 'hall': {
      const q = window({ x, w: width, lo: lo + 0.8, hi: lo + head, arch: last && upper > 1 && seed % 3 !== 0 })
      late.push(() => {
        sill(f, x, q.w, q.lo, z, trim)
        if (q.arch) archivolt(f, x, q.w / 2, 0.14, q.hi - q.w / 2, z + 0.05, z, trim)
        else shelf(f, x, q.w + 0.3, q.hi, q.hi + 0.15, z + 0.08, z, trim)
      })
      return
    }
    case 'school': {
      width = Math.min(design.pane, bay - 1.1)
      const q = window({ x, w: width, lo: lo + 0.86, hi: lo + head })
      q.glass = [n % 3 ? 0xf0f0ec : 0xcfd4d2, 48]
      if (seed % 2) return void framed(q, 0.12)
      late.push(() => {
        sill(f, x, q.w, q.lo, z, trim)
        if (j > 1) f.panel(x, lo - 0.34, lo + 0.7, z + 0.022, q.w, tone(plan.wall, 0.86), 36)
      })
      return
    }
    default: {
      const q = plain()
      late.push(() => {
        sill(f, x, q.w, q.lo, z, trim)
        shelf(f, x, q.w + 0.36, q.hi, q.hi + 0.16, z + 0.06, z, trim)
      })
      if (!last && plan.homes && c % 3 === 1 && bays > 2 && n % 2) balcony(q, 0)
      else cooler(q)
    }
  }
}

// A balcony that the family has closed in.
function closed({ wall: { f }, bay, rise, z }, x, lo, n, late, scrolls) {
  const w = Math.min(2.7, bay - 0.35),
    d = z + 0.98,
    y = lo + 0.02,
    high = lo + rise - 0.42,
    apron = [0xd8cbb6, 0xb98a72, 0xc9c5bb, 0x9aa39b][n % 4],
    old = n % 5 === 0
  late.push(() => {
    slab(f, x, y, w, d, z, 0xb9ada0, scrolls)
    f.panel(x, y, y + 0.95, d - 0.05, w - 0.06, apron, old ? 42 : 36)
    f.panel(x, y + 0.95, high, d - 0.04, w - 0.06, old ? 0x8a6a4c : 0xefefeb, old ? 54 : 53)
    for (const s of [-1, 1]) {
      const u = x + s * (w / 2 - 0.04)
      f.quad(
        [
          [u, y, z],
          [u, y, d - 0.05],
          [u, high, d - 0.05],
          [u, high, z],
        ],
        paint,
        tone(apron, 0.92),
      )
    }
    shelf(f, x, w + 0.1, high, high + 0.09, d + 0.06, z, 0x8f8a84)
  })
}

// What belongs to the whole front rather than to one bay.
function extras(o) {
  const { wall, plan, line, bays, bay, rise, upper, first, at, mirror, z, middle } = o,
    { f, w, top, add } = wall,
    { name, trim, seed, base } = plan
  const ironwork = iron[seed % iron.length],
    roomy = bays > 1
  switch (name) {
    case 'arcade': {
      const ring = Math.max(1, upper - 1),
        y = first + (ring - 1) * rise,
        spring = y + Math.min(rise - 0.5, 2.72) - Math.min(1.24, bay / 2 - 0.24) + 0.28
      if (upper > 1) course(line, y + rise - 0.06, y + rise + 0.12, z + 0.12, z, trim)
      if (roomy)
        for (let i = 0; i <= bays; i++) {
          const edgeOf = i === 0 ? 0.3 : i === bays ? -0.3 : 0
          pilaster(f, i * bay - w / 2 + edgeOf, 0.4, first + 0.16, spring, z + 0.12, z, plan.wall, plan.kind, trim)
        }
      parapet(o, 0.9)
      return
    }
    case 'attic': {
      const y = first + (upper - 1) * rise
      if (upper > 1) {
        course(line, y - 0.18, y + 0.04, z + 0.3, z, trim)
        // The narrow iron gallery in front of the arches.
        for (let i = 0; i < bays; i++) ironRail(f, at(i), y - 0.04, Math.min(bay - 0.62, 2.3), z + 0.24, z, ironwork, 0, false)
        for (let i = 0; i <= bays; i++) {
          const x = i * bay - w / 2 + (i === 0 ? 0.26 : i === bays ? -0.26 : 0)
          pilaster(f, x, 0.34, y + 0.04, top - 0.66, z + 0.1, z, trim, paint, trim)
        }
      }
      loggias(o)
      return
    }
    case 'duet': {
      const y = first + Math.max(1, upper - 1) * rise
      if (upper > 1) {
        strip(line, y - 0.32, y + 0.3, z + 0.03, trim, plan.kind === 36 ? 32 : plan.kind)
        strip(line, y - 0.2, y + 0.18, z + 0.055, tone(trim, 1.2), 2 + ((seed >> 3) % 4))
        course(line, y + 0.3, y + 0.42, z + 0.14, z, trim)
      }
      for (const [k, i] of [
        [-1, 0],
        [1, bays - 1],
      ])
        if (o.tower(i) && bays > 2) {
          // Red tuff at the corner of the house.
          const u = k * (w / 2 - 0.3) + k * z * (k < 0 ? line.left : line.right) * 0.5
          pilaster(f, u, 0.62, first + 0.16, top - 0.9, z + 0.08, z, trim, 32, tone(trim, 1.1))
          pilaster(f, k * (w / 2 - bay + 0.1), 0.42, first + 0.16, top - 0.9, z + 0.08, z, trim, 32, tone(trim, 1.1))
        }
      return
    }
    case 'terrace': {
      for (let i = 0; i < bays; i++) stoneRail(f, at(i), first + 0.16, bay - 0.44, z + 0.2, z, trim, false)
      for (let i = 0; i <= bays; i++) {
        const x = i * bay - w / 2 + (i === 0 ? 0.11 : i === bays ? -0.11 : 0)
        shelf(f, x, 0.44, first + 0.14, first + 1.16, z + 0.24, z, trim)
      }
      if (upper > 2) course(line, top - rise - 0.06, top - rise + 0.08, z + 0.1, z, trim)
      parapet(o, 0.8)
      return
    }
    case 'grooves': {
      if (upper > 2) course(line, first + 2 * rise - 0.1, first + 2 * rise + 0.08, z + 0.12, z, trim)
      quoins(o, first + 0.2, top - 0.5)
      return
    }
    case 'basalt': {
      quoins(o, first + 0.2, top - 0.4)
      return
    }
    case 'late': {
      if (upper > 2) strip(line, top - rise - 0.05, top - rise + 0.07, z + 0.03, trim)
      return
    }
    case 'hall': {
      const lo = first + 0.16
      strip(line, top - 1.06, top - 0.78, z + 0.03, tone(trim, 1.1), 2 + (seed % 4))
      if (roomy)
        for (let i = 0; i <= bays; i++) {
          const x = i * bay - w / 2 + (i === 0 ? 0.32 : i === bays ? -0.32 : 0)
          pilaster(f, x, 0.56, lo, top - 1.06, z + 0.16, z, trim, 34, trim)
        }
      portal(o)
      return
    }
    case 'school': {
      if (seed % 2) {
        quoins(o, first + 0.2, top - 0.3)
        if (upper > 1) course(line, top - rise - 0.05, top - rise + 0.09, z + 0.1, z, trim)
      } else
        for (let i = 0; i <= bays; i++) {
          const x = i * bay - w / 2 + (i === 0 ? 0.26 : i === bays ? -0.26 : 0)
          f.panel(x, first + 0.16, top - 0.16, z + 0.07, 0.42, trim, 36)
          for (const s of [-1, 1]) cheek(f, x + s * 0.21, first + 0.16, top - 0.16, z + 0.07, z, tone(trim, 0.86))
        }
      portal(o)
      return
    }
    default:
      if (upper > 1) strip(line, top - rise - 0.05, top - rise + 0.1, z + 0.03, trim)
  }

  // Raised blocks along both ends, in front of the window frames beside them.
  function quoins(q, lo, hi) {
    const stone = name === 'basalt' ? trim : tone(plan.wall, 1.08)
    for (const [k, more] of [
      [-1, line.left],
      [1, line.right],
    ]) {
      const end = k * (w / 2 + z * more)
      for (let y = lo, i = 0; y + 0.44 < hi; y += 0.45, i++) {
        const l = i % 2 ? 0.5 : 0.8
        f.panel(end - (k * l) / 2, y + 0.02, y + 0.43, z + 0.07, l, stone, 32)
      }
    }
  }
  // A low wall on top of the end bays at a street corner.
  function parapet(q, h) {
    if (wall.style.roof !== 'flat') return
    for (const [k, more, meets] of [
      [-1, line.left, line.meetsLeft],
      [1, line.right, line.meetsRight],
    ]) {
      if (!meets || more < 0.4 || bays < 3) continue
      const l = bay + 0.2,
        x = k * (w / 2 + 0.2 * more - l / 2)
      add(x, top + 0.1 + h / 2, 0, l, h, 0.4, plan.wall)
      add(x, top + 0.16 + h, 0, l + 0.16, 0.14, 0.56, trim)
    }
  }
}

// Attic design: two bays in the middle are open rooms with columns, each family
// painted its own.
function loggias({ wall: { f }, plan, bays, bay, rise, upper, first, z, loggia, at }) {
  const { trim, seed } = plan,
    ironwork = iron[seed % iron.length]
  let a = Infinity,
    b = -Infinity
  for (let i = 0; i < bays; i++)
    for (let j = 1; j < upper; j++) {
      if (!loggia(i, j)) continue
      const x = at(i),
        lo = first + (j - 1) * rise,
        n = chance(seed, i, j),
        w = bay - 0.3
      a = Math.min(a, i)
      b = Math.max(b, i)
      f.panel(x, lo + 0.05, lo + rise - 0.3, 0.03, w, flats[n % flats.length], 36)
      f.panel(x + 0.3, lo + 0.08, lo + 2.4, 0.06, 1.05, ...pane(n))
      f.panel(x - w * 0.29, lo + 0.95, lo + 2.4, 0.06, 0.8, ...pane(n))
      slab(f, x, lo + 0.05, bay, z + 0.72, 0.02, trim, j === 1)
      if (n % 3) ironRail(f, x, lo + 0.05, w, z + 0.54, z, ironwork, 0, false)
      else stoneRail(f, x, lo + 0.05, w, z + 0.62, z, trim, false)
    }
  if (a > b) return
  const lo = first + (Math.max(1, upper > 3 ? 2 : 1) - 1) * rise,
    hi = first + (upper - 1) * rise - 0.18
  for (let i = a; i <= b + 1; i++) column(f, i * bay - f.width / 2, 0.22, lo + 0.05, hi, z + 0.34, trim)
}

// A porch with columns at the entrance of a public building.
function portal({ wall, plan, first, z, rich }) {
  const { f, w, door, grade, top, building } = wall,
    { trim, name } = plan
  if (!door || w < 9 || !rich) return
  const wide = w > 34,
    l = (name === 'hall' ? 4.4 : 3.6) + (wide ? 3.4 : 0),
    x = Math.max(-w / 2 + l / 2 + 0.4, Math.min(w / 2 - l / 2 - 0.4, door.x)),
    y = grade(x),
    hi = Math.min(first - 0.1, y + 3.9),
    d = z + 1.25
  shelf(f, x, l + 0.4, y - 0.4, y + 0.06, d + 0.25, 0, 0x8f8882)
  const r = l / 2 - 0.3
  for (const u of wide ? [-r, -r * 0.42, r * 0.42, r] : [-r, r]) column(f, x + u, 0.2, y + 0.06, hi - 0.46, d - 0.32, trim)
  shelf(f, x, l, hi - 0.46, hi, d, z, trim)
  shelf(f, x, l + 0.24, hi, hi + 0.14, d + 0.12, z, tone(trim, 0.9))
  const word = plates[building.profile.use]
  if (word) write(f, word, x, hi - 0.37, 0.27, d + 0.03, 0x4a3a30)
  if (name === 'hall' && top - first > 5) stoneRail(f, x, hi + 0.14, l - 0.1, d, z, trim)
  flag(f, x + l / 2 + 0.55, Math.max(hi - 0.6, y + 2.9), z)
}
// The flag of Armenia on a slanted pole, seen from along the street.
function flag(f, x, y, z) {
  const u = z + 1.15,
    v = y + 1.35
  const bar = (a, b, c, d, colour) => f.quad([a, b, c, d], paint, colour)
  bar([x - 0.02, y, z], [x + 0.02, y, z], [x + 0.02, v, u], [x - 0.02, v, u], 0xb9b4aa)
  bar([x, y - 0.03, z], [x, y + 0.03, z], [x, v + 0.03, u], [x, v - 0.03, u], 0xb9b4aa)
  for (const [i, colour] of [0xb5202c, 0x2c4a8c, 0xe39a2d].entries()) {
    const a = 0.3 * i,
      b = a + 0.3
    // It hangs down from the pole and swings a little to the side.
    const p = (t, h) => [x + 0.05 + 0.1 * Math.sin(h * 3 + t * 5), y + 0.3 + t * 1 - h, z + 0.28 + t * 0.85]
    for (const [s, e] of [
      [0, 0.5],
      [0.5, 1],
    ])
      bar(p(s, b), p(e, b), p(e, a), p(s, a), colour)
  }
}

// Walls towards the yard: the same stone without ornament, one stair window
// column per entrance, iron and wooden balconies.
function rear(wall, plan) {
  const { f, w, top, ground, h, floors, step, building, reserved, grade, door } = wall,
    { seed, homes } = plan,
    edge = plan.edges[wall.k]
  const z = skin(wall, plan),
    line = { f, w, left: 0, right: 0, meetsLeft: true, meetsRight: true }
  if (w > 2.5) {
    strip(line, top - 0.2, top + 0.12, z + 0.2, plan.trim)
    f.quad(
      [
        [-w / 2, top + 0.12, -0.2],
        [w / 2, top + 0.12, -0.2],
        [w / 2, top + 0.125, z + 0.2],
        [-w / 2, top + 0.125, z + 0.2],
      ],
      paint,
      plan.trim,
    )
  }
  if (w < 2.6) return
  const bays = Math.max(1, Math.round(w / 3.5)),
    bay = w / bays,
    blocked = edge.partly ? (x) => (wall.solid ?? streets.solid)(...f.point(x, 0.7)) : () => false
  // Rain pipes between the windows.
  for (let i = 1; i < bays; i += 4) {
    const x = i * bay - w / 2
    if (!blocked(x) && !reserved(x, 0.2)) f.panel(x, grade(x) + 0.25, top - 0.2, z + 0.07, 0.11, 0x9a958c, paint)
  }
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5) * bay - w / 2
    if (blocked(x)) continue
    const stairs = homes && bays > 3 && i % 5 === 2,
      balconies = homes && !stairs && bays > 2 && (i + seed) % 3 === 0
    if (stairs) {
      const y = grade(x),
        way = !reserved(x, 0.8) && !(door && Math.abs(door.x - x) < 1.8)
      for (let j = 1; j < floors; j++) {
        // The lowest one starts above the roof of the yard door.
        const lo = Math.max(ground + step * j - 0.75, way ? y + 2.55 : -Infinity),
          hi = ground + step * j + 0.75
        if (hi - lo > 0.3) f.panel(x, lo, hi, z + 0.03, 1.1, 0x7a766e, 52)
      }
      if (way) {
        f.panel(x, y - 0.2, y + 2.1, z + 0.04, 1.15, 0x4d5450, 42)
        shelf(f, x, 1.9, y + 2.35, y + 2.47, z + 0.95, 0, 0x9a938b, false)
      }
      continue
    }
    for (let j = 0; j < floors; j++) {
      const lo = ground + step * j,
        n = chance(seed, i, j + 3)
      if (j === 0 && (reserved(x, 0.9) || (door && Math.abs(door.x - x) < 2))) continue
      if (balconies && j) {
        yardBalcony(f, x, lo, Math.min(2.5, bay - 0.3), step, n, z)
        continue
      }
      const [colour, kind] = pane(n)
      f.panel(x, lo + 0.86, lo + Math.min(2.5, step - 0.55), z + 0.03, 1.25, colour, j ? kind : n % 3 ? kind : 56)
      f.panel(x, lo + 0.76, lo + 0.86, z + 0.06, 1.42, plan.trim, paint)
      if (j && n % 17 === 2 && bay > 3) {
        shelf(f, x + 1.18, 0.76, lo + 1, lo + 1.52, z + 0.32, 0, 0xdedbd2)
        f.panel(x + 1.08, lo + 1.07, lo + 1.45, z + 0.34, 0.4, 0x6d706e, paint)
      }
    }
  }
  if (door) {
    const { x, y } = door
    f.panel(x, y - 0.2, y + 2.2, z + 0.05, 1.3, 0x5b3a28, 43)
    shelf(f, x, 1.9, y + 3.2, y + 3.32, z + 0.7, 0, plan.trim, false)
  }
}
function yardBalcony(f, x, lo, w, step, n, z) {
  const d = z + 1,
    old = n % 3 === 0
  shelf(f, x, w, lo - 0.17, lo, d, 0, 0xa8a097, false)
  if (n % 2) {
    f.panel(x, lo, lo + 0.95, d - 0.04, w, [0xb7a58d, 0x8f9a94, 0xc8bba6][n % 3], old ? 43 : 36)
    f.panel(x, lo + 0.95, lo + step - 0.3, d - 0.03, w, old ? 0x8a6a4c : 0xefefeb, old ? 54 : 53)
    for (const s of [-1, 1])
      f.quad(
        [
          [x + (s * w) / 2, lo, 0],
          [x + (s * w) / 2, lo, d - 0.04],
          [x + (s * w) / 2, lo + step - 0.3, d - 0.04],
          [x + (s * w) / 2, lo + step - 0.3, 0],
        ],
        paint,
        0xa89a86,
      )
    return
  }
  f.panel(x + 0.2, lo + 0.05, lo + 2.3, z + 0.03, 1.3, ...pane(n))
  // Upright boards or bars: the wall material draws them in one piece.
  if (old) f.panel(x, lo + 0.08, lo + 0.98, d - 0.03, w, 0x7a5f48, 43)
  else ironRail(f, x, lo, w, d - 0.05, 0, 0x4a4643, 0, false, 0.2)
}
