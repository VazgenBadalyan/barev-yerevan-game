import { Slabs, lay } from './sighthillsSlabs.js'

// Tsitsernakaberd, measured on the map and on two photos from the air. Metres in
// the frame of the memorial: x east, z south, the flame at 0, 0.
export const floorY = -1.503
export const skew = 0.031
// The edges of the plaza, between the mapped lawns.
export const plaza = [[-61.7, 23.1], [25.0, 25.8], [26.6, -27.4], [-60.0, -30.1]]
export const notch = [[-54.2, 8.6], [-42.2, 9.0], [-42.6, 21.0], [-54.6, 20.6]]
export const ringRadius = 16.75
const spin = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)]
export const gon = (r, n, start = 0) => Array.from({ length: n }, (_, i) => [r * Math.cos(start + (i * 2 * Math.PI) / n), r * Math.sin(start + (i * 2 * Math.PI) / n)])
const tone = { floor: 0x727375, edge: 0x7b7c7d, path: 0x62656b, pylon: 0x767a7e, shade: 0x6b6d71, deep: 0x4b4c50, step: 0x595a5e, wall: 0x676b6e, stele: 0x727578 }

// Twelve slabs lean in. Seen from the air the opening above is half as wide as the
// ring at the ground. Radius, height and half the width of each corner.
export const pylon = {
  foot: [15.35, 0, 3.04],
  top: [7.72, 7.95, 1.66],
  lip: [6.3, 7.78, 1.38],
  inner: [9.5, floorY, 1.84],
}
export const steps = { count: 9, first: 14.727, tread: 0.457, rise: 0.167 }
function pylons(s) {
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) * Math.PI) / 6,
      cos = Math.cos(a),
      sin = Math.sin(a)
    const p = ([r, y, w], side) => [r * cos - side * w * sin, y, r * sin + side * w * cos]
    const { foot, top, lip, inner } = pylon
    const long = Math.hypot(foot[0] - top[0], top[1] - foot[1]),
      back = Math.hypot(inner[0] - lip[0], lip[1] - inner[1])
    const u = i * 6.3
    // Outside, top, inside. The joints follow the lean.
    s.face([p(foot, 1), p(foot, -1), p(top, -1), p(top, 1)], [[u - foot[2], 0], [u + foot[2], 0], [u + top[2], long], [u - top[2], long]], lay.slabs, tone.pylon, 0.17)
    s.face([p(top, 1), p(top, -1), p(lip, -1), p(lip, 1)], [[u, 0.2], [u + 3.2, 0.2], [u + 2.9, 0.9], [u + 0.2, 0.9]], lay.plain, 0x86868a, 0.12)
    s.face([p(inner, -1), p(inner, 1), p(lip, 1), p(lip, -1)], [[u, 0], [u + 2 * inner[2], 0], [u + inner[2] + lip[2], back], [u + inner[2] - lip[2], back]], lay.slabs, tone.shade, 0.3)
    // The two sides go down behind the ends of the steps.
    const low = [15.35, -0.3, 3.04],
      deep = [10.4, -1.82, 1.97],
      // On the line of the inner face, or a slit opens along its edge.
      heel = [9.609, -1.82, 1.856]
    for (const side of [1, -1]) {
      const ring = [low, deep, heel, lip, top, foot].map((q) => p(q, side)),
        at = [low, deep, heel, lip, top, foot].map((q) => [q[0], q[1]])
      if (side > 0) ring.reverse(), at.reverse()
      s.face(ring, at, lay.slabs, tone.shade, 0.22)
    }
  }
}
// Steps lead down through each of the twelve gaps.
function stairs(s) {
  const wide = 0.19,
    parts = 4
  for (let g = 0; g < 12; g++)
    for (let k = 0; k < parts; k++) {
      const a = (g * Math.PI) / 6 + wide * ((2 * k) / parts - 1),
        b = a + (2 * wide) / parts
      for (let i = 0; i < steps.count; i++) {
        const r = steps.first - steps.tread * i,
          y = -(i + 1) * steps.rise,
          end = i === steps.count - 1 ? r - 0.6 : r - steps.tread
        const at = [[r * a, r], [r * b, r], [end * b, end], [end * a, end]]
        s.face([spin(r, b, y), spin(r, a, y), spin(end, a, y), spin(end, b, y)], at, lay.plain, tone.step, 0.05)
        s.face([spin(r, b, y), spin(r, b, y + steps.rise), spin(r, a, y + steps.rise), spin(r, a, y)], [[r * b, y], [r * b, y + 0.167], [r * a, y + 0.167], [r * a, y]], lay.plain, tone.deep, 0.05)
      }
    }
}
export const wall = { x: -81.71, z: -17.83, turn: 0.051, long: 100, high: 3.16, thick: 1.8 }
export const onWall = (u, v = 0) => {
  const c = Math.cos(wall.turn),
    s = Math.sin(wall.turn)
  return [wall.x + u * c - v * s, wall.z + u * s + v * c]
}
export const graves = [-68.4, -74.6, -80.8, -87, -93.2].map((x) => onWall(x - wall.x, 4.1))
// Low white lamps along the lawns and tall masts at two corners.
export const lamps = [-20, -27, -34, -72, -82, -92, -102, -112].map((x) => [x, x > -61 ? 24.9 : 3.6 + 0.047 * (x + 61.5)])

export function memorialStone() {
  const s = new Slabs()
  const ring = gon(ringRadius, 12),
    hole = gon(14.727, 48)
  s.floor(plaza, 0.02, lay.net, tone.floor, { turn: skew, holes: [ring, notch], glow: 0.03 })
  s.floor(ring, 0.02, lay.slabs, tone.edge, { holes: [hole], glow: 0.06 })
  // A darker border holds the slabs together.
  for (let i = 0; i < 4; i++) {
    const a = plaza[i],
      b = plaza[(i + 1) % 4],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      nx = (0.42 * (b[1] - a[1])) / l,
      nz = (-0.42 * (b[0] - a[0])) / l
    s.face([[a[0], 0.05, a[1]], [b[0], 0.05, b[1]], [b[0] + nx, 0.05, b[1] + nz], [a[0] + nx, 0.05, a[1] + nz]], [[0, 0], [l, 0], [l, 0.42], [0, 0.42]], lay.slabs, tone.step, 0.03)
    s.wall(a, b, -0.2, 0.05, lay.plain, tone.step, 0.03)
  }
  for (let i = 0; i < 4; i++) s.wall(notch[(i + 1) % 4], notch[i], -0.1, 0.02, lay.plain, tone.step)
  // The way from the museum, eight metres wide, and the paved walk on the south side.
  s.floor([[-61.7, -1.5], [-60.7, -9.6], [-174.8, -14.8], [-175.6, -6.4]], 0.02, lay.lanes, tone.path, { turn: Math.PI / 2 + 0.047, glow: 0.03 })
  // Outside the plaza: broad steps are not there in the game, the ground is level.
  s.floor([[-3.9, -28.2], [5.8, -27.9], [5.6, -35.5], [-3.8, -35.5]], 0.02, lay.lanes, tone.path, { turn: skew })
  s.floor([[-14.3, 24.4], [8.4, 25.1], [8.2, 32.4], [-14.3, 31.6]], 0.02, lay.net, tone.floor, { turn: skew })
  pylons(s)
  stairs(s)
  s.floor(gon(10.7, 36), floorY, lay.rings, tone.deep, { glow: 0.1 })
  // The wall with the names of the lost towns.
  const [x, z] = [wall.x, wall.z]
  s.block(x, z, wall.long, wall.thick, -0.2, wall.high, lay.strips, tone.wall, { turn: wall.turn, top: lay.slabs, cap: tone.wall, glow: 0.12 })
  s.floor([onWall(-50, 0.9), onWall(20.4, 0.9), onWall(20.4, 1.75), onWall(-50, 1.75)], 0.035, lay.slabs, tone.path, { turn: -wall.turn })
  // Soldiers lie in the lawn in front of it.
  for (const [u, v] of graves) {
    s.block(u, v, 4.1, 2.2, -0.05, 0.13, lay.plain, 0x8b8a88, { turn: wall.turn })
    s.block(u, v, 3.3, 1.35, 0.13, 0.5, lay.plain, 0x3f4146, { turn: wall.turn, inset: 0.04 })
  }
  stele(s)
  for (const [u, v] of lamps) s.block(u, v, 0.3, 0.22, 0, 0.36, lay.plain, 0xb9b8b3, { turn: 0.4, inset: 0.05 })
  return s
}
// A tall and a slender needle stand close together, one split from the other.
export const spireAt = [-47.9, 13.91]
export const needles = [
  { high: 44, ring: [[-2.12, 0.75], [0.3, 1.45], [1.02, -0.2], [0.2, -1.42], [-1.6, -0.95]], tip: [0.42, 0] },
  { high: 38.5, ring: [[0.78, 1.32], [2.1, 0.3], [1.55, -0.92], [0.72, -1.22], [1.34, -0.1]], tip: [0.62, 0] },
]
function stele(s) {
  const [x, z] = spireAt
  for (const { high, ring, tip } of needles) {
    let u = 0
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length],
        l = Math.hypot(b[0] - a[0], b[1] - a[1])
      // In five lengths, so that the joints stay level while it narrows.
      for (let k = 0; k < 5; k++) {
        const t = k / 5,
          q = (k + 1) / 5,
          p = (c, w) => [x + c[0] + (tip[0] - c[0]) * w, high * w, z + c[1] + (tip[1] - c[1]) * w]
        s.face(
          [p(a, t), p(b, t), p(b, q), p(a, q)],
          [[u + (l * t) / 2, high * t], [u + l - (l * t) / 2, high * t], [u + l - (l * q) / 2, high * q], [u + (l * q) / 2, high * q]],
          lay.slabs, tone.stele, 0.2 * (1 - 0.6 * t),
        )
      }
      u += l
    }
  }
}
// The names at the top of the wall. The first nine could be read on photos, the
// others are towns of the same lands. Their places along the wall are a guess.
export const towns = [
  'ԷՐԶՐՈՒՄ', 'ԵՐԶՆԿԱ', 'ԽՆՈՒՍ', 'ԲԱԲԵՐԴ', 'ԿԱՄԱԽ', 'ԴԵՐՋԱՆ', 'ԲԱՅԱԶԵՏ', 'ԱԼԱՇԿԵՐՏ', 'ՄՈՒՇ',
  'ՎԱՆ', 'ԲԻԹԼԻՍ', 'ՍԱՍՈՒՆ', 'ԽԱՐԲԵՐԴ', 'ԴԻԱՐԲԵՔԻՐ', 'ՍԵԲԱՍՏԻԱ', 'ԶԵՅԹՈՒՆ', 'ՄԱՐԱՇ', 'ՈՒՐՖԱ',
  'ԱԴԱՆԱ', 'ԱՅՆԹԱՊ', 'ՄԱԼԱԹԻԱ', 'ԲԱԼՈՒ', 'ԿԵՍԱՐԻԱ', 'ՏՐԱՊԻԶՈՆ', 'ԱՐԱԲԿԻՐ', 'ԱԿՆ', 'ՍՂԵՐԴ', 'ՄԱՐԴԻՆ',
]
