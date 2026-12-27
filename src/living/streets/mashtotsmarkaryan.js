// The crossing at Buzand Street. The Markaryan maternity hospital, Mashtots 22: two long
// wings of rough brown tuff and between them a round corner with tall windows, white
// plaster and a ring terrace. Across the avenue the garden with rows of clipped box.
//
// Seen in a photo of Алексей В on Wikimedia Commons (Roddom Markariana 1, July 2022) and
// in two of 23artashes across the square (Mesrop Mashtots Ave 17, 19, 2019). The round
// part is 13.4 m high, the wings 11 m. On the map it has six short walls, here each is
// one bay. Doors in the wings, everything behind the trees and the yard are guesses.
// The garden is seen in Ave 17 to 19 and 21: low walls of grey stone, box hedges in rows,
// lavender and flowers between them, bins of wooden slats. Its beds follow the lawns of
// the map, how the rows run is a guess.
const house = 33292330
const round = [16, 17, 18, 0, 1, 2]

export const takes = [[house, 14, 15, 16, 17, 18, 0, 1, 2, 3, 4]]
// A small tree of the game stood right before the doors of the round corner.
export const clear = [{ from: [-6438.5, 3289.5], to: [-6450, 3291], width: 9, keep: ['lamps', 'furniture'] }]
export const places = [
  { name: 'Mashtots 22, round corner', wall: [house, 18], part: drum },
  { name: 'Mashtots 22, top of the round corner', wall: [house, 18], part: lid },
  { name: 'Mashtots 22, avenue', wall: [house, 14], part: wing, from: 0, to: 1, first: true },
  { name: 'Mashtots 22, side street, near', wall: [house, 4], part: wing, from: 0, to: 0.5 },
  { name: 'Mashtots 22, side street, far', wall: [house, 4], part: wing, from: 0.5, to: 1 },
  { name: 'Garden, beds beside the avenue', spot: [-6505.6, 3297.4], look: 311, part: garden, beds: [[-8.6, 0.75, 12.2, 7.2], [8.5, 0.7, 11.8, 7]], bins: [[0.3, 3], [-15.6, 1.6]] },
  { name: 'Garden, inner beds', spot: [-6511.3, 3293], look: 311, part: garden, beds: [[-8.6, -0.1, 14.2, 5.2], [8.8, -0.1, 16.8, 5.2]], bins: [[-0.5, -1.6]] },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const rough = 0x86766a // blocks as they came from the quarry
const cut = 0x9a8878 // sawn stone: rings, brackets, sills
const white = 0xcdc6b9 // old plaster
const floor = 5.05 // the ring terrace
const high = 13.4 // cornice of the round part
const frames = ['white', 0xd9d4c8, 'white', 0x8a6a48]

function drum(first, kit) {
  const { MIDDLE, NEAR } = kit.levels
  const walls = round.map((k) => (k === 18 ? first : kit.wall(house, k)))
  for (const [i, w] of walls.entries()) {
    const L = w.length,
      m = L / 2,
      door = i > 0 && i < 5
    // Below: rough stone with wide round arches, doors in the middle ones.
    w.stone({ tone: rough, kind: 'rough', course: 0.45, top: floor, out: 0.3, from: -0.048, to: L + 0.048 })
    w.stone({ tone: rough, kind: 'rough', course: 0.45, bottom: floor, top: high })
    if (door) {
      const lo = w.grade(m, 0.6)
      if (i === 2 || i === 3) {
        w.door({ x: m, w: 1.62, h: 2.45, y: 0.03, style: 'iron', arch: true, frame: 0x4a3626, depth: 0.25 })
        w.ring({ x: m, y: lo + 2.48, r: 0.83, t: 0.42, out: 0.33, tone: cut })
      } else {
        w.window({ x: m, y: lo + 0.75, w: 1.62, h: 2.6, arch: true, panes: 'cross', frame: 0x4a3626, sill: cut, depth: 0.25, goods: 'lobby' })
        w.ring({ x: m, y: lo + 2.54, r: 0.83, t: 0.42, out: 0.33, tone: cut })
      }
      if (i < 4) {
        w.box({ x: L, y: 2.05, z: 0.3, w: 0.62, h: 0.42, d: 0.05, tone: 0xd6d3ca, level: MIDDLE })
        lantern(w, L, 2.85, kit)
      }
    } else {
      w.window({ x: m, y: 1.7, w: 1.3, h: 1.9, arch: true, frame: 0x4a3626, grille: true, sill: null, depth: 0.25 })
      w.ring({ x: m, y: 2.95, r: 0.67, t: 0.36, out: 0.33, tone: cut })
    }
    // The terrace: a slab on a moulding, stone posts and a white balustrade.
    const a = i ? 0.33 : 0,
      b = i < 5 ? 0.33 : 0
    w.box({ x: m + (b - a) / 2, y: floor - 0.42, w: L + a + b, h: 0.2, d: 0.62, tone: cut, faces: 'flrb', level: MIDDLE })
    w.box({ x: m + (b - a) / 2, y: floor - 0.22, w: L + a + b, h: 0.22, d: 0.95, tone: 0x9a8a7c, faces: 'flrtb' })
    const rail = 0.78,
      ends = [-a * 0.75, L + b * 0.75]
    w.box({ x: (ends[0] + ends[1]) / 2, y: floor + 0.8, z: rail - 0.11, w: ends[1] - ends[0], h: 0.13, d: 0.24, tone: 0xb5a89a })
    w.box({ x: (ends[0] + ends[1]) / 2, y: floor, z: rail - 0.09, w: ends[1] - ends[0], h: 0.12, d: 0.2, tone: 0xb5a89a, faces: 'fkt', level: MIDDLE })
    w.box({ x: ends[1], y: floor, z: rail - 0.18, w: 0.36, h: 0.98, d: 0.36, tone: 0xa8998b, faces: 'flrkt' })
    const n = Math.round((ends[1] - ends[0]) / 0.3)
    for (let k = 0; k < n; k++) {
      const x = ends[0] + ((k + 0.5) * (ends[1] - ends[0])) / n
      w.post({ x, y: floor + 0.12, z: rail, r: 0.055, top: 0.085, h: 0.34, tone: 0xb5a89a, sides: 5, level: MIDDLE })
      w.post({ x, y: floor + 0.46, z: rail, r: 0.085, top: 0.05, h: 0.34, tone: 0xb5a89a, sides: 5, level: NEAR })
    }
    // Above: rough piers at the corners, white plaster and two windows between them.
    const half = m - 0.42
    w.sheet(m, floor, 0.02, half * 2, high - floor - 0.8, white, undefined, 'plaster')
    pane(w, m, floor + 0.75, Math.min(1.25, half * 2 - 0.35), 1.85, 0, frames[i % 4], kit)
    pane(w, m, floor + 3.65, Math.min(1.3, half * 2 - 0.3), 2.85, 1, frames[(i + 1) % 4], kit)
    w.ring({ x: m, y: floor + 6.5 - Math.min(1.3, half * 2 - 0.3) / 2, r: Math.min(1.3, half * 2 - 0.3) / 2 + 0.06, t: 0.3, out: 0.17, tone: cut })
    for (const x of [0, L]) {
      w.box({ x: x ? L - 0.21 : 0.21, y: floor, w: 0.44, h: 5.35, d: 0.16, tone: rough, kind: 'rough', course: 0.45, faces: 'flr' })
      w.box({ x: x ? L - 0.23 : 0.23, y: floor + 5.35, w: 0.5, h: 0.4, d: 0.26, tone: cut, faces: 'flrtb', level: MIDDLE })
      w.box({ x: x ? L - 0.23 : 0.23, y: floor, w: 0.5, h: 0.3, d: 0.22, tone: cut, level: MIDDLE })
    }
    w.sheet(m, high - 1.65, 0.035, L, 1.05, white, undefined, 'plaster')
    w.ends = [0.3, 0.3]
    w.cornice({ y: high, h: 0.62, out: 0.75, tone: cut, teeth: true })
  }
}
function lantern(w, x, y, kit) {
  const { MIDDLE } = kit.levels
  w.box({ x, y: y + 0.3, z: 0.3, w: 0.05, h: 0.05, d: 0.3, tone: 'iron', level: MIDDLE })
  w.box({ x, y, z: 0.48, w: 0.19, h: 0.3, d: 0.19, tone: 0xffe2ad, kind: 'glow', faces: 'flr', level: MIDDLE })
  w.box({ x, y: y + 0.3, z: 0.44, w: 0.27, h: 0.06, d: 0.27, tone: 'iron', level: MIDDLE })
}
// A window on the plaster, without a hole in the stone behind it.
function pane(w, x, y, wide, h, arch, frame, kit) {
  if (kit.pen.dry) return
  const { MIDDLE, NEAR } = kit.levels,
    rise = arch ? wide / 2 : 0,
    z = 0.05
  w.glass(x, y, z, wide, h - rise, { goods: 'office', seed: y })
  for (const s of [-1, 1]) w.box({ x: x + s * (wide / 2), y, z: 0.02, w: 0.09, h: h - rise, d: 0.1, tone: frame, faces: 'flr', level: MIDDLE })
  w.sheet(x, y, z + 0.02, 0.07, h - rise, frame, NEAR)
  w.box({ x, y: y - 0.08, z: 0.02, w: wide + 0.2, h: 0.1, d: 0.16, tone: cut, level: MIDDLE })
  w.box({ x, y: y + h - rise - 0.05, z: 0.02, w: wide, h: 0.09, d: 0.08, tone: frame, faces: 'ftb', level: MIDDLE })
  if (!arch) return
  const n = 10,
    at = (i) => [x - Math.cos((i * Math.PI) / n) * rise, y + h - rise + Math.sin((i * Math.PI) / n) * rise]
  for (let i = 0; i < n; i += 2) w.quad([[x, y + h - rise, z], at(i + 2).concat(z), at(i + 1).concat(z), at(i).concat(z)], 0x4f5f66, { kind: 'metal' })
  w.sheet(x, y + h - rise, z + 0.02, 0.07, rise, frame, NEAR)
}
// The back of the round part above the roof, and its flat lid.
function lid(first, kit) {
  if (kit.pen.dry) return
  const line = round.map((k) => (k === 18 ? first : kit.wall(house, k)))
  const points = [...line.map((w) => ({ x: w.X, z: w.Z })), line.at(-1).at(line.at(-1).length)]
  const local = points.map((p) => {
    const [dx, dz] = [p.x - first.X, p.z - first.Z]
    return [dx * first.cos + dz * first.sin, -dx * first.sin + dz * first.cos]
  })
  const [a, b] = [local[0], local.at(-1)],
    base = first.height - 0.4,
    back = -4.2
  // Straight sides run back over the roof, then a plain wall closes the shape.
  const c = [a[0], a[1] + back],
    d = [b[0], b[1] + back]
  const face = (p, q) => first.quad([[p[0], base, p[1]], [q[0], base, q[1]], [q[0], high, q[1]], [p[0], high, p[1]]], white, { kind: 'plaster' })
  face(c, a)
  face(b, d)
  face(d, c)
  const all = [c, ...local, d],
    middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    grow = (p, k) => [middle[0] + (p[0] - middle[0]) * k, middle[1] + (p[1] - middle[1]) * k]
  for (let i = 0; i < all.length; i++) {
    const [p, q] = [all[i], all[(i + 1) % all.length]],
      [s, t] = [grow(p, 0.86), grow(q, 0.86)]
    // Lid, a low step, a slightly pointed tin roof.
    first.quad([[p[0], high + 0.01, p[1]], [q[0], high + 0.01, q[1]], [t[0], high + 0.01, t[1]], [s[0], high + 0.01, s[1]]], 0x8d8983)
    first.quad([[s[0], high, s[1]], [t[0], high, t[1]], [t[0], high + 0.45, t[1]], [s[0], high + 0.45, s[1]]], 0xa9a49b)
    first.quad([[s[0], high + 0.45, s[1]], [t[0], high + 0.45, t[1]], [middle[0], high + 1.1, middle[1]], [middle[0], high + 1.1, middle[1]]], 0x85817c, { kind: 'metal' })
  }
}

function wing(w, kit, { from: f, to: t, first }) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    L = w.length,
    // On the side street the first metres are blank, as in the photo.
    bare = first ? 0 : 4.6,
    count = first ? 12 : 15,
    gap = (L - bare - 1) / count,
    [from, to] = [f * L, t * L]
  if (first || f === 0) {
    // The short steps beside the round part.
    const s = kit.wall(house, first ? 15 : 3)
    s.stone({ tone: rough, kind: 'rough', course: 0.45, top: H })
    s.cornice({ y: H, h: 0.5, out: 0.4, tone: cut })
    if (s.length > 1.2) s.sheet(s.length / 2, 5.6, 0.02, Math.min(1.3, s.length - 0.5), 4, white, undefined, 'plaster')
  }
  w.stone({ tone: rough, kind: 'rough', course: 0.45, from, to })
  w.plinth({ tone: 0x5f5a56, top: 0.8, from, to })
  w.cornice({ y: H, h: 0.6, out: 0.62, tone: cut, teeth: true, from, to })
  w.band({ y: 4.1, h: 0.2, out: 0.1, tone: cut, from, to })
  if (bare && f === 0) {
    w.sheet(2.6, 5.2, 0.02, 2.5, 4.4, white, undefined, 'plaster')
    w.aircon({ x: 0.75, y: 8.4 })
    w.window({ x: 2.6, y: 1.5, w: 1.5, h: 2.1, arch: true, frame: 0x4a3626, grille: true, sill: null })
    w.ring({ x: 2.6, y: 2.85, r: 0.77, t: 0.36, out: 0.05, tone: cut })
  }
  for (let i = 0; i < count; i++) {
    const x = bare + 0.5 + (i + 0.5) * gap
    if (x < from || x >= to) continue
    const frame = frames[(i * 3) % 4],
      gate = first ? i === 5 : i === 7
    // Ground floor: arches with bars, one of them is a door.
    if (gate) w.door({ x, w: 1.4, h: 2.3, style: 'wood', arch: true, surround: cut })
    else w.window({ x, y: 1.45, w: 1.3, h: 2.05, arch: true, frame: 0x6b5138, grille: true, sill: null, goods: 'office', seed: i })
    if (!gate) w.ring({ x, y: 2.85, r: 0.67, t: 0.34, out: 0.05, tone: cut })
    // Two floors tied together by a strip of white plaster.
    w.window({ x, y: 4.95, w: 1.22, h: 1.75, frame, sill: null, goods: 'office', seed: i + 20 })
    w.window({ x, y: 7.9, w: 1.22, h: 2.05, arch: true, panes: 'cross', frame, sill: null, goods: 'office', seed: i + 40 })
    w.sheet(x, 6.7, 0.02, 1.22, 1.2, white, undefined, 'plaster')
    w.ring({ x, y: 9.34, r: 0.62, t: 0.32, out: 0.07, tone: cut })
    for (const s of [-1, 1]) w.box({ x: x + s * 0.78, y: 9.16, w: 0.34, h: 0.18, d: 0.14, tone: cut, level: MIDDLE })
    w.box({ x, y: 4.83, w: 1.45, h: 0.12, d: 0.13, tone: cut, level: MIDDLE })
    if (i % 5 === 3) w.aircon({ x: x + gap / 2, y: 6.9 })
  }
  for (const x of first ? [0.3, L * 0.5] : [bare + 0.1, L * 0.55, L - 0.4]) if (x >= from && x < to) w.pipe({ x, from: 0.3, to: H - 0.6, tone: 0x8f8b86 })
}

// Beds behind a low stone wall. Each is [middle x, middle z, width, depth].
function garden(at, kit, { beds, bins }) {
  const { MIDDLE, NEAR } = kit.levels
  for (const [x, z, w, d] of beds) {
    const s = at.spot(x, z)
    s.solid({ w, d, h: 0.7, name: 'bed' })
    for (const k of [-1, 1]) {
      s.box({ y: -0.4, z: k * (d / 2 - 0.15) - 0.15, w, h: 0.8, d: 0.3, tone: 0x8d8b87, kind: 'plaster', faces: 'flrkt' })
      s.box({ x: k * (w / 2 - 0.15), y: -0.4, z: -d / 2 + 0.3, w: 0.3, h: 0.8, d: d - 0.6, tone: 0x8d8b87, kind: 'plaster', faces: 'lrt' })
    }
    if (!kit.pen.dry) {
      const [a, b] = [w / 2 - 0.3, d / 2 - 0.3]
      s.leaves([[-a, 0.16, b], [a, 0.16, b], [a, 0.16, -b], [-a, 0.16, -b]], 0x566f3a, 'dense', undefined, [[0, 0], [2 * a, 0], [2 * a, 2 * b], [0, 2 * b]])
    }
    // Rows of box, tied together by short pieces, and plants between them.
    const rows = Math.round((d - 1.2) / 1.55) + 1,
      gap = (d - 1.3) / (rows - 1)
    for (let i = 0; i < rows; i++) {
      const v = -d / 2 + 0.65 + i * gap
      s.hedge({ z: v, w: w - 1, d: 0.42, h: 0.66, tone: 0x4b6636, solid: false })
      if (!i) continue
      const cells = 3
      for (let c = 0; c < cells; c++) {
        const u = ((c + 0.5) / cells - 0.5) * (w - 1)
        s.bed({ x: u, z: v - gap / 2, w: (w - 1) / cells - 0.9, d: gap - 0.55, plants: (i + c) % 2 ? 'shrubs' : 'flowers', kerb: null, tone: (i + c) % 2 ? 0x7d8a6d : 0x6a8242, solid: false })
        if (c) s.hedge({ x: u - (w - 1) / cells / 2 + (i % 2 ? 0.5 : -0.5), z: v - gap / 2, w: gap - 0.4, d: 0.4, h: 0.6, turn: 90, tone: 0x4b6636, solid: false })
      }
    }
  }
  for (const [x, z] of bins) {
    const s = at.spot(x, z)
    s.solid({ w: 0.6, d: 0.6, h: 0.9, name: 'bin' })
    s.post({ r: 0.27, h: 0.86, tone: 0x3a3632, sides: 8, level: MIDDLE })
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      s.spot(Math.sin(a) * 0.28, -Math.cos(a) * -0.28, 180 - i * 30).box({ y: 0.05, z: -0.03, w: 0.1, h: 0.8, d: 0.04, tone: 0x8a6440, kind: 'wood', faces: 'fklrt', level: NEAR })
    }
    s.post({ y: 0.85, r: 0.31, h: 0.05, tone: 'graphite', kind: 'metal', sides: 8, level: MIDDLE })
  }
}
