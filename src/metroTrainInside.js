// The inside of a metro car, where the player spends most of the time: milk-white glossy
// sheets with their joints and screws, windows in round niches, one row of lamps, black air
// slots, rails on brackets, benches between white wings. Floor y 0, −z forwards.
//
// The car next door gets a simple inside: the same light and colours in a few hundred faces.
import { dice, painted } from './outingKit.js'
import { posters } from './metroPosters.js'
import { edge, frames, moves, net, pane, pile, sheetWithHole, size, steps, surface, tube } from './metroTrainShapes.js'
import { ornament, ornamentPictures, ornamentSpots } from './metroTrainOrnament.js'
import * as T from 'three'

const { PI, abs, sin, cos, max, min, hypot, sqrt } = Math
const { inner, leaf, top, doors, bays, leafWindow, bulkhead } = size
const wallTop = 1.93, endZ = 9.25

export const insides = {
  // Car 9924: the old grey rails and long covers of vinyl.
  orange: { seats: 'cover', rails: 'hoops', wall: 0xe4e6e0, ceiling: 0xc6bcae, door: 0xdc9448, endDoor: 0xc98440, rail: 0x9d9b96, hoop: 0xa9a9a2, seat: 0xf2a45c, shell: 0xd8d0bc, box: 0xc87a36, wing: 0xdfe1da, box2: 0x8f918c },
  // Car 0110: orange cushions and poles.
  poles: { seats: 'cushions', rails: 'poles', wall: 0xe4e4da, ceiling: 0xdcd8cc, door: 0xd8702a, endDoor: 0xcf6322, rail: 0xd9601e, hoop: 0xd9601e, seat: 0xd8702a, shell: 0xdfd8c2, box: 0x3b3d36, wing: 0xdfdfd4, box2: 0xd9601e },
  // Car 8788.
  green: { seats: 'cushions', rails: 'hoops', wall: 0xe4e6e0, ceiling: 0xdad8d2, door: 0x86b93c, endDoor: 0x6fa526, rail: 0x57a326, hoop: 0x4e9a1e, seat: 0x135a42, shell: 0xddd5c0, box: 0x45463e, wing: 0xdfe1da, box2: 0x86c23a },
  // The "2800" train: a painted ceiling over white walls.
  painted: { seats: 'cushions', rails: 'poles', ornament: true, wall: 0xe6e6e0, ceiling: 0xd9d4c8, door: 0xc9c8c2, endDoor: 0xc85a24, rail: 0xdc4a1a, hoop: 0xdc4a1a, seat: 0x6a2c3c, shell: 0xdfd8c2, box: 0x3b3d36, wing: 0xdfdfd4, box2: 0xdc4a1a },
  // The shuttle and the dark blue train: long dark sofas.
  blue: { seats: 'cover', rails: 'hoops', wall: 0xe2e5e4, ceiling: 0xd9d9d6, door: 0x23539c, endDoor: 0x1f4a8c, rail: 0x9a9da0, hoop: 0xa6a9ab, seat: 0x2a3158, shell: 0xcfd2d2, box: 0x3a3d42, wing: 0xdde0de, box2: 0x8f918c },
}

const L = {
  wall: { slot: 'wall', rough: 0.16, wave: 0.55 }, ceiling: { slot: 'ceiling', rough: 0.09, wave: 1 }, end: { slot: 'wall', rough: 0.2, wave: 0.45, self: 0.24 }, wing: { slot: 'wing', rough: 0.25, wave: 0.3, self: 0.17 }, joint: { colour: 0x6d6f6a, rough: 0.8 }, screw: { colour: 0x8a8c88, rough: 0.3, metal: 0.6 },
  floor: { map: 2, rough: 0.46, wave: 0.25 }, skirt: { colour: 0x24221f, rough: 0.6 }, rubber: { colour: 0x121212, rough: 0.5 }, frame: { colour: 0xc9cac4, rough: 0.35, metal: 0.35 },
  lamp: { colour: 0xfffdf5, rough: 0.4, self: 1.75 }, ring: { colour: 0x9a979c, rough: 0.35, metal: 0.3 }, slot: { map: 1, rough: 0.6 }, strip: { slot: 'wall', rough: 0.3 },
  door: { slot: 'door', rough: 0.24, wave: 0.7 }, endDoor: { slot: 'endDoor', rough: 0.24, wave: 0.7, self: 0.12 }, rail: { slot: 'rail', rough: 0.32, self: 0.1 }, steel: { colour: 0xd2d2d0, rough: 0.22, metal: 0.72 }, hoop: { slot: 'hoop', rough: 0.34 }, cap: { colour: 0x4b4d4a, rough: 0.5 },
  cover: { slot: 'seat', map: 1, rough: 0.34, wave: 0.6 }, cushion: { slot: 'seat', rough: 0.62, wave: 0.4 }, shell: { slot: 'shell', rough: 0.3, wave: 0.3 }, box: { slot: 'box', rough: 0.45, wave: 0.4 }, box2: { slot: 'box2', rough: 0.4 },
  picture: { map: 1, rough: 0.22 }, print: { map: 3, rough: 0.4 }, dark: { colour: 0x191a1b, rough: 0.3 }, glass: { colour: 0x0c0f11, rough: 0.05 }, red: { colour: 0xb8281c, rough: 0.25 }, steelDark: { colour: 0x5c5d5a, rough: 0.4, metal: 0.4 }, hollow: { colour: 0x0b0b0b, rough: 1 },
}
// Where the pictures lie on the sheet: x, y, w, h in dots of 1024, y downwards.
const spots = {
  poster0: [4, 4, 236, 412], poster1: [246, 4, 236, 412], poster2: [488, 4, 236, 412], rules: [730, 4, 240, 342],
  strip0: [4, 422, 500, 84], strip1: [510, 422, 500, 84], strip2: [4, 512, 500, 84], vinyl: [510, 512, 256, 256], slots: [772, 512, 248, 40],
  intercom: [772, 558, 84, 126], speaker: [862, 558, 100, 100], lean: [4, 602, 380, 66], seats: [4, 674, 400, 104], kindly: [4, 784, 496, 236], smoke: [772, 690, 90, 90], note: [868, 690, 100, 130], ...ornamentSpots,
}
export const cells = Object.fromEntries(Object.entries(spots).map(([k, [x, y, w, h]]) => [k, { u0: (x + 1) / 1024, u1: (x + w - 1) / 1024, v0: 1 - (y + h - 1) / 1024, v1: 1 - (y + 1) / 1024 }]))

// ------------------------------------------------------------------ shapes
// On the right wall. h: how far into the room.
const on = (u, v, h) => [inner - h, v, u], turnOn = (nu, nv, up) => [-up, nv, nu]
const flat = (u, v) => ({ p: [inner, v, u], n: [-1, 0, 0] })
// A picture on the right wall (e 1) or the left one (−1), never mirrored.
function hung(kit, look, cell, u, v, w, h, e, x = inner - 0.004) {
  const s = surface()
  s.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => s.dot([x * e, v + (j * h) / 2, u + (e * i * w) / 2], [-e, 0, 0], [i < 0 ? cell.u0 : cell.u1, j < 0 ? cell.v0 : cell.v1])))
  kit.add(look, s.shape)
}
// From the wall over the bend to the air slots.
const cove = [[1.25, wallTop - 0.03], [1.24, 1.965], [1.205, 2.02], [1.13, 2.058], [0.98, 2.08], [0.78, 2.094], [0.585, 2.1]]
const curve = (list, t) => {
  const i = min(list.length - 2, max(0, t | 0)), k = t - i
  return [list[i][0] + (list[i + 1][0] - list[i][0]) * k, list[i][1] + (list[i + 1][1] - list[i][1]) * k]
}
// A profile along z with soft bends.
const along = (list, z0, z1, m = 1, bow = 0) => {
  const s = surface(), way = (i) => {
    const a = list[max(0, i - 1)], b = list[min(list.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1])
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]
  }
  s.weave(steps(z0, z1, m).map((z) => list.map(([x, y], i) => {
    const [a, b] = way(i), t = x * a > 0 && !bow ? -1 : 1
    return s.dot([x, y, z], [a * t * (bow || 1), b * t * (bow || 1), 0])
  })))
  return s.shape
}
const downwards = (g) => {
  // The ceiling looks down and inwards, whatever way its outline ran.
  const { position, normal, index } = { ...g.attributes, index: g.index }
  let sum = 0
  for (let i = 0; i < normal.count; i++) sum += normal.getY(i) + normal.getX(i) * Math.sign(position.getX(i) || 1)
  if (sum > 0) {
    for (let i = 0; i < normal.array.length; i++) normal.array[i] *= -1
    for (let i = 0; i < index.array.length; i += 3) [index.array[i], index.array[i + 1]] = [index.array[i + 1], index.array[i]]
  }
  return g
}
function screws(kit, list) {
  for (const [x, y, z, rz = PI / 2] of list) kit.add(L.screw, new T.ConeGeometry(0.0075, 0.004, 6, 1, true), x, y, z, { rz })
}
// The ceiling between two places, with lamps, slots and joints.
function ceiling(kit, z0, z1, phone) {
  kit.both(() => {
    const m = phone ? 2 : Math.ceil((z1 - z0) / 1.2)
    kit.add(L.ceiling, downwards(along(cove, z0, z1, m)))
    kit.add(L.ceiling, net([0, 0.43], steps(z0, z1, m), (x, z) => ({ p: [x, 2.118, z], n: [0, -1, 0] })))
    // A white box runs along both sides of the lamps, its slanting face is full of slots.
    const box = surface()
    box.weave([z0, z1].map((z) => [[0.587, 2.1, 1], [0.58, 2.052, 0.8], [0.56, 2.044, 0]].map(([x, y, out]) => box.dot([x, y, z], [out, out - 1, 0]))))
    kit.add(L.strip, box.shape)
    kit.add(L.strip, downwards(along([[0.455, 2.076], [0.436, 2.084], [0.43, 2.118]], z0, z1)))
    const n = Math.round((z1 - z0) / 0.632), d = (z1 - z0) / n, c = cells.slots
    for (let i = 0; i < n; i++) {
      const s = surface(), a = z0 + i * d
      s.quad(...[[0.56, 2.044, a, c.u0, c.v0], [0.56, 2.044, a + d, c.u1, c.v0], [0.455, 2.076, a + d, c.u1, c.v1], [0.455, 2.076, a, c.u0, c.v1]].map(([x, y, z, u, v]) => s.dot([x, y, z], [-0.29, -0.957, 0], [u, v])))
      kit.add(L.slot, s.shape)
    }
    // The lip where the panels of wall and ceiling meet.
    kit.add(L.wall, downwards(along([[1.25, 1.888], [1.232, 1.894], [1.229, 1.912], [1.247, 1.92]], z0, z1)))
    if (!phone) for (let z = Math.ceil((z0 + 0.2) / 1.15) * 1.15; z < z1 - 0.1; z += 1.15) {
      kit.add(L.joint, downwards(along(cove.map(([x, y]) => [x - (x > 1.2 ? 0.002 : 0), y - 0.002]), z - 0.0022, z + 0.0022)))
      kit.box(L.joint, 0.215, 2.1165, z, 0.43, 0.001, 0.0045)
      screws(kit, [[0.36, 2.117, z - 0.06, PI], [0.36, 2.117, z + 0.06, PI], [0.72, 2.092, z - 0.05, PI], [0.72, 2.092, z + 0.05, PI], [1.1, 2.063, z - 0.05, PI], [1.1, 2.063, z + 0.05, PI]])
    }
  })
  const n = Math.round((z1 - z0) / 1.265), d = (z1 - z0) / n, a = phone ? 6 : 10
  for (let i = 0; i < n; i++) {
    const z = z0 + (i + 0.5) * d, half = (r, w, h, look) => kit.add(look, net(steps(0, PI, a), [z - w, z + w], (t, y) => ({ p: [-r * cos(t), 2.112 - h * sin(t) ** 0.8, y], n: [-cos(t) * 0.8, -max(0.05, sin(t)), 0] })))
    half(0.128, d / 2 - 0.035, 0.088, L.lamp)
    for (const e of [-1, 1]) half(0.133, 0.0001 + 0.018, 0.0925, L.ring)
    kit.into(0, 0, d / 2)
    half(0.134, 0.046, 0.094, L.ring)
    kit.out()
  }
}
// One side of the car between two doors.
function bay(kit, c, phone) {
  const n = phone ? 2 : 5, a = c - 2.3 + leaf, b = c + 2.3 - leaf, hole = [c - 0.9, 0.9, c + 0.9, 1.88, 0.21]
  kit.add(L.wall, sheetWithHole([a, 0, b, wallTop], hole, flat, { n }))
  niche(kit, hole, n)
  kit.box(L.frame, 1.299, 1.535, c, 0.03, 0.05, 1.56, { soft: 0.008 })
  kit.box(L.steelDark, 1.284, 1.535, c + 0.3, 0.02, 0.03, 0.06)
  if (!phone) {
    for (const z of [a + 0.34, b - 0.34]) kit.box(L.joint, inner - 0.0005, 0.5 * (1 + wallTop), z, 0.002, wallTop - 1.0, 0.004)
    screws(kit, [a + 0.04, a + 0.3, b - 0.3, b - 0.04].flatMap((z) => [[inner - 0.002, 1.86, z], [inner - 0.002, 1.1, z]]).concat([-0.6, 0, 0.6].map((z) => [inner - 0.002, 0.985 - 0.1, c + z])))
  }
}
// The round niche of a window, from the wall down to the black rubber. narrow: the small
// ones at the end of the car are plain.
function niche(kit, hole, n, narrow = 1, place = on, turn = turnOn) {
  frames(kit, hole, place, turn, [[0, 0, L.wall], [0.02, -0.004, L.wall], [0.052, -0.018, L.wall], [0.075, -0.04, L.wall], [0.079, -0.034, L.rubber], [0.092, -0.034, L.rubber], [0.1, -0.05, L.rubber], [0.135, -0.05, L.frame], [0.135, -0.1, L.rubber]].map(([i, h, look], k) => [i * narrow, h, narrow < 1 && k < 8 ? L.wall : look]), n)
}
function doorway(kit, c, right, phone) {
  const n = phone ? 2 : 4
  // A round moulding frames the opening; behind it is the pocket for the leaves.
  const path = [[c - leaf, 0], [c - leaf, top - 0.1], [c - leaf + 0.03, top - 0.03], [c - leaf + 0.1, top], [c + leaf - 0.1, top], [c + leaf - 0.03, top - 0.03], [c + leaf, top - 0.1], [c + leaf, 0]]
  const way = path.map(([u, v], i) => {
    const p = path[max(0, i - 1)], q = path[min(path.length - 1, i + 1)], l = hypot(q[0] - p[0], q[1] - p[1])
    return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]
  })
  const row = (look, out, x0, out1, x1, m) => {
    const t = surface()
    t.weave([[out, x0], [out1, x1]].map(([o, x]) => path.map(([u, v], i) => t.dot([x, v + way[i][1] * o, u + way[i][0] * o], m(way[i])))))
    kit.add(look, t.shape)
  }
  row(L.wall, 0.03, inner, 0.024, inner - 0.012, (w) => [-0.6, w[1] * 0.8, w[0] * 0.8])
  row(L.wall, 0.024, inner - 0.012, 0, inner - 0.012, () => [-1, 0, 0])
  row(L.rubber, 0, inner - 0.012, 0, inner + 0.022, (w) => [0, -w[1], -w[0]])
  row(L.skirt, 0, inner + 0.045, 0, 1.352, (w) => [0, -w[1], -w[0]])
  kit.add(L.wall, net([top, wallTop], [c - leaf, c + leaf], (v, u) => flat(u, v)))
  for (const e of [-1, 1]) {
    const t = surface()
    t.face(...[[c + e * leaf, top - 0.1], [c + e * leaf, top], [c + e * (leaf - 0.1), top]].map(([u, v]) => t.dot([inner, v, u], [-1, 0, 0])))
    kit.add(L.wall, t.shape)
  }
  kit.box(L.steel, 1.28, 0.004, c, 0.14, 0.012, 2 * leaf)
  if (!phone) for (const z of [-0.5, -0.3, -0.1, 0.1, 0.3, 0.5]) kit.box(L.steelDark, 1.27, 0.0105, c + z, 0.1, 0.002, 0.03)
  // The leaves.
  const x = 1.286
  for (const e of [-1, 1]) {
    kit.move = e < 0 ? (right ? moves.rightBack : moves.leftBack) : right ? moves.rightOn : moves.leftOn
    const [a, y0, b, y1, r] = leafWindow, h = e > 0 ? [c + a, y0, c + b, y1, r] : [c - b, y0, c - a, y1, r]
    kit.add(L.door, sheetWithHole(e > 0 ? [c + 0.013, 0.01, c + 0.72, 1.9] : [c - 0.72, 0.01, c - 0.013, 1.9], h, (u, v) => ({ p: [x, v, u], n: [-1, 0, 0] }), { n }))
    frames(kit, h, (u, v, q) => [x - q, v, u], turnOn, [[-0.028, 0, L.rubber], [-0.022, 0.01, L.rubber], [0.004, 0.01, L.rubber], [0.004, -0.016, L.rubber]], n)
    kit.box(L.rubber, x + 0.005, 0.95, c + e * 0.007, 0.026, 1.88, 0.014)
    kit.box(L.steel, x + 0.002, 0.05, c + e * 0.36, 0.008, 0.09, 0.68)
    kit.move = 0
  }
}

// ------------------------------------------------------------------ benches
const seatLine = [[1.19, 0.462], [1.0, 0.448], [0.84, 0.458], [0.79, 0.454], [0.765, 0.43], [0.76, 0.4], [0.775, 0.368], [0.83, 0.356]]
const backLine = [[1.12, 0.455], [1.125, 0.52], [1.15, 0.68], [1.172, 0.85], [1.186, 0.915], [1.21, 0.945], [1.246, 0.95]]
const lineAt = (list, t) => {
  const [x, y] = curve(list, t), a = curve(list, max(0, t - 0.4)), b = curve(list, min(list.length - 1, t + 0.4)), l = hypot(b[0] - a[0], b[1] - a[1]) || 1
  return { x, y, nx: (b[1] - a[1]) / l * -1, ny: (b[0] - a[0]) / l }
}
function cover(kit, z0, z1, phone) {
  // A long cover: soft at its ends, sagging a little where people sit.
  const c = cells.vinyl, ends = [0, 0.008, 0.03, 0.07], zs = [...ends.map((d) => z0 + d), ...steps(z0 + 0.25, z1 - 0.25, phone ? 1 : 4), ...ends.map((d) => z1 - d).reverse()]
  for (const [list, n] of [[seatLine, phone ? 7 : 14], [backLine, phone ? 6 : 12]]) {
    const s = surface()
    s.weave(zs.map((z) => steps(0, list.length - 1, n).map((t) => {
      const q = signed(list, t), d = min(z - z0, z1 - z), round = d < 0.07 ? 1 - sqrt(max(0, 1 - (1 - d / 0.07) ** 2)) : 0, sag = 0.008 * abs(sin(((z - z0) / 0.46) * PI)) - 0.02 * round, k = (z - z0) / (z1 - z0)
      return s.dot([q.x + q.nx * sag, q.y + q.ny * sag, z], [q.nx, q.ny, d < 0.07 ? (z - z0 < 0.1 ? -1 : 1) * 1.6 * round : 0], [c.u0 + (c.u1 - c.u0) * k, c.v0 + ((c.v1 - c.v0) * t) / (list.length - 1)])
    })))
    kit.add(L.cover, s.shape)
  }
}
// The outward side of an outline: up from the seat, inwards from the back.
function signed(list, t) {
  const q = lineAt(list, t)
  // Walking along both lines the padded side lies on the same hand.
  return list === seatLine ? { ...q, nx: -q.nx, ny: -q.ny } : q
}
function cushions(kit, z0, z1, phone) {
  const n = Math.round((z1 - z0) / 0.46), d = (z1 - z0) / n
  for (const list of [seatLine, backLine]) {
    const s = surface()
    s.weave([z0, z1].map((z) => steps(0, list.length - 1, phone ? 6 : 10).map((t) => {
      const q = signed(list, t)
      return s.dot([q.x + q.nx * -0.012, q.y + q.ny * -0.012, z], [q.nx, q.ny, 0])
    })))
    kit.add(L.shell, s.shape)
    const [t0, t1] = list === seatLine ? [0.55, 3.35] : [0.75, 3.95]
    for (let i = 0; i < n; i++) {
      const a = z0 + i * d + 0.022, b = z0 + (i + 1) * d - 0.022, m = phone ? 2 : 3, hole = (inset) => edge([0 + inset / (b - a), inset / 0.42, 1 - inset / (b - a), 1 - inset / 0.42, 0.16], m)
      const at = ([u, v], h) => {
        const q = signed(list, t0 + (t1 - t0) * v)
        return [[q.x + q.nx * h, q.y + q.ny * h, a + (b - a) * u], [q.nx, q.ny, 0]]
      }
      const p = surface(), rows = [[0, -0.012], [0.004, 0.006], [0.03, 0.014], [0.11, 0.017]].map(([inset, h], k) => hole(inset).map((q) => {
        const [o, m_] = at(q, h), out = k === 0 ? 1.4 : k === 1 ? 0.8 : k === 2 ? 0.25 : 0
        return p.dot(o, [m_[0], m_[1], m_[2] + q[2] * out])
      }))
      p.weave(rows, true)
      const [o, m_] = at([0.5, 0.5], 0.012), mid = p.dot(o, m_)
      rows.at(-1).forEach((q, j) => p.face(mid, q, rows.at(-1)[(j + 1) % rows.at(-1).length]))
      kit.add(L.cushion, p.shape)
    }
  }
  kit.box(L.joint, 0.98, 0.442, (z0 + z1) / 2, 0.36, 0.004, 0.006)
}
const wingShape = () => {
  const s = new T.Shape().setFromPoints([[1.25, 0.335], [0.8, 0.335], [0.768, 0.36], [0.762, 0.42], [0.775, 0.47], [1.07, 0.935], [1.1, 0.965], [1.14, 0.98], [1.25, 0.98]].map((q) => new T.Vector2(...q)))
  return s
}
// z0, z1: the bench without its wings. wings: which ends have one.
function bench(kit, z0, z1, phone, wings, base) {
  if (base) {
    // The box below leans back towards the floor.
    const s = surface()
    s.weave([z0 - 0.02, z1 + 0.02].map((z) => [[0.835, 0.35], [0.93, 0.012]].map(([x, y]) => s.dot([x, y, z], [-0.96, -0.27, 0]))))
    kit.add(L.box, s.shape)
    for (const [z, m] of [[z0 - 0.02, -1], [z1 + 0.02, 1]]) {
      const t = surface()
      t.quad(...[[0.835, 0.35], [0.93, 0.012], [1.25, 0.012], [1.25, 0.35]].map(([x, y]) => t.dot([x, y, z], [0, 0, m])))
      kit.add(L.box, t.shape)
    }
    kit.box(L.skirt, 0.94, 0.03, (z0 + z1) / 2, 0.02, 0.06, z1 - z0 + 0.03)
    if (!phone) kit.rod(L.steelDark, 0.905, 0.075, z0, 0.905, 0.075, z1, 0.01, { sides: 5 })
    for (const [z, m] of wings) {
      kit.add(L.wing, new T.ExtrudeGeometry(wingShape(), { depth: 0.022, bevelEnabled: !phone, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 1 }), 0, 0, z + (m < 0 ? -0.024 : 0.002))
      if (!phone) screws(kit, []), [[0.85, 0.39], [1.05, 0.39], [1.2, 0.39]].forEach(([x, y]) => kit.add(L.screw, new T.ConeGeometry(0.008, 0.004, 6, 1, true), x, y, z + m * 0.029, { rx: (m * PI) / 2 }))
    }
  }
}
function hoop(kit, z, phone) {
  const sides = phone ? 5 : 8, n = phone ? 3 : 6
  kit.add(L.hoop, tube([[1.2, 1.015, z], [0.98, 1.015, z], [0.775, 0.7, z], [0.772, 0.36, z]], 0.0165, { sides, bend: 0.17, n }))
  kit.rod(L.cap, 1.25, 1.015, z, 1.15, 1.015, z, 0.021, { sides })
  kit.box(L.cap, 0.775, 0.375, z, 0.045, 0.06, 0.045, { soft: 0.012 })
}
function pole(kit, z, m, phone) {
  const sides = phone ? 5 : 8, n = phone ? 3 : 6
  kit.rod(L.rail, 0.765, 0, z, 0.765, 1.91, z, 0.0175, { sides })
  kit.add(L.rail, tube([[0.765, 1.9, z], [0.86, 1.975, z], [1.1, 1.93, z], [1.235, 1.62, z]], 0.0165, { sides, bend: 0.14, n }))
  kit.add(L.rail, tube([[0.765, 1.88, z], [0.755, 1.93, z + m * 0.12], [0.72, 1.82, z + m * 0.42]], 0.0165, { sides, bend: 0.1, n }))
  kit.rod(L.rail, 0.765, 1.0, z, 1.24, 1.0, z, 0.0165, { sides })
  for (const y of [1.0, 1.9]) kit.rod(L.rail, 0.765, y - 0.03, z, 0.765, y + 0.03, z, 0.025, { sides })
  kit.box(L.rail, 1.241, 1.62, z, 0.012, 0.13, 0.05)
  kit.box(L.cushion, 1.12, 1.05, z - m * 0.01, 0.25, 0.1, 0.03, { soft: 0.014 })
}
// The long rail over the front edge of the benches, on bent brackets.
function railing(kit, z0, z1, phone, closed) {
  const sides = phone ? 6 : 10, x = 0.72, y = 1.8, pitch = phone ? 1.84 : 0.92
  kit.rod(L.steel, x, y, z0, x, y, z1, 0.0165, { sides })
  if (closed) for (const e of closed) {
    kit.rod(L.rail, x, y, e > 0 ? z1 - 0.12 : z0, x, y, e > 0 ? z1 : z0 + 0.12, 0.026, { sides })
    kit.rod(L.cap, x, y, e > 0 ? z1 : z0 - 0.012, x, y, e > 0 ? z1 + 0.012 : z0, 0.021, { sides })
  }
  for (let z = Math.ceil((z0 + 0.1) / pitch) * pitch; z < z1 - 0.05; z += pitch) {
    kit.rod(L.rail, x, y, z - 0.032, x, y, z + 0.032, 0.0235, { sides: phone ? 5 : 8 })
    kit.add(L.rail, tube([[x, y, z], [x + 0.012, 1.945, z], [x + 0.13, 1.995, z], [1.125, 2.045, z]], 0.0145, { sides: phone ? 4 : 7, bend: 0.085, n: phone ? 2 : 5 }))
    // Tapering feet at the ceiling.
    const foot = (a, b, w, h) => {
      const s = surface(), q = [[a - w, b, z], [a + w, b, z], [a + w * 0.34, b - h, z], [a - w * 0.34, b - h, z]]
      for (const m of [-1, 1]) s.quad(...q.map(([i, j, k]) => s.dot([i, j, k + m * 0.012], [0, 0, m])))
      for (const [i, j] of [[0, 3], [2, 1]]) s.quad(...[[q[i], -1], [q[j], -1], [q[j], 1], [q[i], 1]].map(([p, m]) => s.dot([p[0], p[1], p[2] + m * 0.012], [i === 0 ? -0.7 : 0.7, -0.7, 0])))
      kit.add(L.rail, s.shape)
      kit.box(L.rail, a, b, z, 2 * w + 0.03, 0.006, 0.05)
    }
    foot(1.115, 2.06, 0.05, 0.05)
    if (!phone) foot(0.875, 2.088, 0.036, 0.095)
  }
}

// ------------------------------------------------------------------ the pieces of a car
const light = { ambient: 0x5c5a55, ground: 0.72 }
function lit(kit, phone) {
  kit.k.lamp(0, 2.0, 0, { long: 19, ry: PI / 2, power: 0.235, colour: 0xfff6e6, reach: 9 })
  if (!phone) {
    // What stands in the way of the light: the benches.
    for (const e of [-1, 1]) for (const c of [...bays, -8.5, 8.5]) kit.k.shade(e * 1.03, 0.2, c, 0.42, 0.36, abs(c) > 5 ? 1.36 : 2.76)
  }
  return kit.done(light)
}
const wings = (c) => [[c - 1.405, -1], [c + 1.405, 1]]
export function insideCore(phone) {
  const kit = pile()
  kit.add(L.floor, net(steps(-inner, inner, phone ? 4 : 10), steps(-7.59, 7.59, phone ? 10 : 26), (x, z) => ({ p: [x, 0, z], n: [0, 1, 0], uv: [x / 2.5 + 0.5, z / 4.6] })))
  kit.both((mirror) => {
    for (const c of bays) {
      bay(kit, c, phone)
      kit.box(L.skirt, 1.243, 0.045, c, 0.014, 0.09, 3.2)
      bench(kit, c - 1.38, c + 1.38, phone, wings(c), true)
    }
    for (const c of doors) doorway(kit, c, mirror > 0, phone)
  })
  ceiling(kit, -7.59, 7.59, phone)
  // Pictures and small things, each side its own.
  const P = L.picture
  for (const e of [1, -1]) {
    // On the bend above every door a strip with words.
    doors.forEach((c, i) => {
      const s = surface(), q = cells['strip' + ((i + (e > 0 ? 0 : 1)) % 3)]
      s.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => s.dot([e * (b < 0 ? 1.224 : 1.176), b < 0 ? 1.928 : 2.03, c + e * a * 0.33], [-e * 0.9, -0.42, 0], [a < 0 ? q.u0 : q.u1, b < 0 ? q.v0 : q.v1])))
      kit.add(P, s.shape)
    })
    const at = (k, z, y, w, h) => hung(kit, P, cells[k], z * e, y, w, h, e)
    at('poster' + (e > 0 ? 0 : 1), 1.27, 1.42, 0.37, 0.65)
    at('poster2', -5.88, 1.42, 0.37, 0.65)
    at('rules', -1.26, 1.42, 0.35, 0.5)
    at('rules', 5.87, 1.42, 0.35, 0.5)
    for (const c of bays) {
      if (phone) continue
      if (!c) continue
      // The button to call the driver, and a small paper above it.
      const z = Math.sign(c) * 3.27
      at('note', z * e, 1.62, 0.1, 0.13)
      kit.box(L.box2, e * (inner - 0.018), 1.36, z, 0.036, 0.18, 0.115, { soft: 0.008 })
      hung(kit, P, cells.intercom, z, 1.36, 0.1, 0.165, e, inner - 0.0375)
    }
  }
  return lit(kit, phone)
}
// What differs: covers or cushions, hoops or poles. half: only up to the cab.
export function furnishing({ seats, rails, ornament: art }, phone, ends) {
  const kit = pile(), pad = seats === 'cover' ? cover : cushions
  const [front, back] = ends, z0 = front === 'front' ? -7.45 : -9.12, z1 = back === 'front' ? 7.45 : 9.12
  kit.both(() => {
    for (const c of bays) {
      for (const [a, b] of [[c - 1.38, c - 0.006], [c + 0.006, c + 1.38]]) pad(kit, a, b, phone)
      for (const [z, m] of wings(c)) rails === 'hoops' ? hoop(kit, z + m * 0.045, phone) : pole(kit, z + m * 0.045, m, phone)
    }
    for (const [end, m] of [[front, -1], [back, 1]]) if (end !== 'front') {
      const a = m * 7.82, b = m * 9.2
      pad(kit, min(a, b), max(a, b), phone)
      rails === 'hoops' ? hoop(kit, m * 7.75, phone) : pole(kit, m * 7.75, -m, phone)
    }
    railing(kit, z0, z1, phone, [-1, 1])
  })
  if (art) ornament(kit, L.picture, cells, cove, [front === 'front' ? -7.59 : -8.85, back === 'front' ? 7.59 : 8.85], phone, (z) => doors.every((c) => abs(z - c) > 0.42))
  return lit(kit, phone)
}
// The end of the car at +z: the wall with the door to the next car, and the last bench.
export function insideEnd(phone) {
  const kit = pile(), n = phone ? 2 : 5
  kit.add(L.floor, net(steps(-inner, inner, phone ? 4 : 10), steps(7.59, endZ, 3), (x, z) => ({ p: [x, 0, z], n: [0, 1, 0], uv: [x / 2.5 + 0.5, z / 4.6] })))
  kit.both(() => {
    const hole = [8.225, 0.925, 9.025, 1.92, 0.21]
    kit.add(L.wall, sheetWithHole([7.59, 0, endZ, wallTop], hole, flat, { n }))
    niche(kit, hole, n, 0.6)
    kit.box(L.skirt, 1.243, 0.045, 8.42, 0.014, 0.09, 1.66)
    bench(kit, 7.82, 9.2, phone, [[7.795, -1]], true)
    if (!phone) screws(kit, [[inner - 0.002, 1.86, 7.7], [inner - 0.002, 1.1, 7.7], [inner - 0.002, 1.86, 8.1], [inner - 0.002, 1.1, 8.1]])
  })
  ceiling(kit, 7.59, 8.855, phone)
  kit.both(() => {
    kit.add(L.ceiling, downwards(along(cove, 8.855, endZ)))
    // The last piece has no lamp and no slots; the boxes of both end here.
    kit.add(L.ceiling, net([0, 0.3, 0.585], [8.855, endZ], (x, z) => ({ p: [x, 2.1, z], n: [0, -1, 0] })))
    kit.add(L.strip, net([2.04, 2.125], [0.4, 0.59], (y, x) => ({ p: [x, y, 8.856], n: [0, 0, 1] })))
    kit.add(L.ceiling, net([2.1, 2.12], [0, 0.45], (y, x) => ({ p: [x, y, 8.855], n: [0, 0, -1] })))
  })
  endWall(kit, endZ, phone, false)
  return lit(kit, phone)
}
// Before the cab: the same wall, but behind its glass it is dark.
export function insideCab(phone) {
  const kit = pile()
  endWall(kit, bulkhead, phone, true)
  return lit(kit, phone)
}
function endWall(kit, z, phone, cab) {
  const n = phone ? 2 : 5, up = (u, v, h) => [u, v, z - h], turn = (nu, nv, h) => [nu, nv, -h], wall = (u, v) => ({ p: [u, v, z], n: [0, 0, -1] })
  kit.both(() => {
    const hole = [0.355, 0.935, 1.095, 1.915, 0.23]
    kit.add(L.end, sheetWithHole([0.32, 0, inner, wallTop], hole, wall, { n }))
    niche(kit, hole, n, 0.5, up, turn)
    kit.add(L.end, net([0, 1], steps(0, 1, cove.length + 1), (t, k) => {
      const [x, y] = curve([...cove, [0.43, 2.12], [0, 2.12]], k * (cove.length + 1))
      return { p: [x, wallTop + (max(wallTop, y) - wallTop) * t, z], n: [0, 0, -1] }
    }))
    if (cab) kit.add(L.glass, pane([0.4, 0.98, 1.05, 1.87, 0.1], (u, v) => ({ p: [u, v, z + 0.045], n: [0, 0, -1] }), { n }))
    kit.box(L.skirt, 0.785, 0.045, z - 0.006, 0.93, 0.09, 0.014)
    if (!phone) for (const [x, y] of [[0.36, 1.86], [0.36, 0.7], [1.2, 1.86], [1.2, 1.1]]) kit.add(L.screw, new T.ConeGeometry(0.0075, 0.004, 6, 1, true), x, y, z - 0.002, { rx: -PI / 2 })
  })
  kit.add(L.end, net([1.85, wallTop], [-0.33, 0.33], (v, u) => wall(u, v)))
  // The door with its window, handle and lock.
  const w = [-0.17, 1.02, 0.17, 1.72, 0.12], at = (u, v, h) => [u, v, z - 0.004 - h]
  kit.add(L.endDoor, sheetWithHole([-0.295, 0.02, 0.295, 1.85], w, (u, v) => ({ p: [u, v, z - 0.004], n: [0, 0, -1] }), { n }))
  frames(kit, [-0.31, 0.0, 0.31, 1.865, 0.07], at, turn, [[-0.02, -0.004, L.wall], [-0.014, 0.012, L.wall], [0.004, 0.012, L.wall], [0.012, 0.0, L.rubber], [0.022, 0.0, L.rubber]], n)
  frames(kit, w, at, turn, [[-0.026, 0, L.rubber], [-0.02, 0.01, L.rubber], [0.004, 0.01, L.rubber], [0.004, -0.06, L.rubber]], n)
  if (cab) kit.add(L.glass, pane(w, (u, v) => ({ p: [u, v, z + 0.04], n: [0, 0, -1] }), { n }))
  kit.box(L.steel, -0.235, 0.95, z - 0.02, 0.05, 0.16, 0.02, { soft: 0.006 })
  kit.rod(L.steel, -0.235, 0.98, z - 0.03, -0.235, 0.98, z - 0.07, 0.009, { sides: 6 })
  kit.rod(L.steel, -0.235, 0.98, z - 0.07, -0.13, 0.975, z - 0.07, 0.009, { sides: 6 })
  if (!phone) for (const y of [0.35, 1.5]) kit.rod(L.steelDark, 0.3, y - 0.05, z - 0.016, 0.3, y + 0.05, z - 0.016, 0.011, { sides: 6 })
  const quad = (look, cell, x, y, wide, high, off = 0.005) => {
    const s = surface()
    s.quad(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => s.dot([x - (i * wide) / 2, y + (j * high) / 2, z - off], [0, 0, -1], [i < 0 ? cell.u0 : cell.u1, j < 0 ? cell.v0 : cell.v1])))
    kit.add(look, s.shape)
  }
  quad(L.picture, cells.strip1, 0, 1.985, 0.62, 0.104)
  quad(L.print, cells.smoke, -0.74, 1.68, 0.13, 0.13, cab ? -0.035 : -0.045)
  // The extinguisher hangs in the corner.
  const x = -1.13
  kit.rod(L.red, x, 1.28, z - 0.1, x, 1.6, z - 0.1, 0.052, { sides: phone ? 7 : 12 })
  kit.rod(L.red, x, 1.6, z - 0.1, x, 1.635, z - 0.1, 0.052, { sides: phone ? 7 : 12, r1: 0.02 })
  kit.rod(L.dark, x, 1.63, z - 0.1, x, 1.69, z - 0.1, 0.017, { sides: 6 })
  kit.box(L.dark, x + 0.03, 1.69, z - 0.1, 0.11, 0.016, 0.022)
  kit.add(L.dark, tube([[x + 0.02, 1.665, z - 0.1], [x + 0.085, 1.62, z - 0.1], [x + 0.07, 1.4, z - 0.1]], 0.008, { sides: 5, bend: 0.05 }))
  kit.box(L.steelDark, x, 1.42, z - 0.075, 0.12, 0.02, 0.15)
}

// ------------------------------------------------------------------ the simple inside
export function insideSimple(ends) {
  const kit = pile(), [z0, z1] = [ends[0] === 'front' ? -bulkhead : -endZ, ends[1] === 'front' ? bulkhead : endZ], dull = Object.fromEntries(Object.entries(L).map(([k, v]) => [k, { ...v, rough: max(0.8, v.rough ?? 0), wave: 0, metal: 0 }]))
  const l = (z1 - z0) / 2, m = (z0 + z1) / 2
  kit.add(dull.floor, net([-inner, 0, inner], steps(z0, z1, 4), (x, z) => ({ p: [x, 0, z], n: [0, 1, 0], uv: [x / 2.5 + 0.5, z / 4.6] })))
  kit.box(dull.lamp, 0, 2.06, m, 0.24, 0.06, 2 * l - 0.4)
  kit.both((mirror) => {
    kit.add(dull.ceiling, downwards(along([[1.25, 1.9], [1.2, 2.03], [1, 2.08], [0.56, 2.05], [0.44, 2.08], [0, 2.118]], z0, z1)))
    kit.box(dull.steelDark, 0.5, 2.05, m, 0.09, 0.012, 2 * l)
    kit.box(dull.rail, 0.72, 1.8, m, 0.034, 0.034, 2 * l - 0.3)
    const wall = (v0, v1, u0, u1) => kit.add(dull.wall, net([v0, v1], [u0, u1], (v, u) => flat(u, v)))
    const benchAt = (a, b, w) => {
      kit.box(dull.cushion, 0.98, 0.4, (a + b) / 2, 0.44, 0.1, b - a)
      kit.box(dull.cushion, 1.19, 0.7, (a + b) / 2, 0.08, 0.5, b - a)
      kit.box(dull.box, 1.06, 0.17, (a + b) / 2, 0.36, 0.34, b - a)
      for (const z of w) kit.add(dull.wing, new T.ExtrudeGeometry(wingShape(), { depth: 0.024, bevelEnabled: false }), 0, 0, z - 0.012)
    }
    for (const c of bays) {
      const a = c - 1.61, b = c + 1.61
      wall(0, 1, a, b)
      wall(1.8, 1.9, a, b)
      wall(1, 1.8, a, c - 0.8)
      wall(1, 1.8, c + 0.8, b)
      benchAt(c - 1.39, c + 1.39, [c - 1.41, c + 1.41])
    }
    for (const [end, e] of [[ends[0], -1], [ends[1], 1]]) if (end !== 'front') {
      const f = (v0, v1, a, b) => wall(v0, v1, min(e * a, e * b), max(e * a, e * b))
      f(0, 1, 7.59, endZ)
      f(1.85, 1.9, 7.59, endZ)
      f(1, 1.85, 7.59, 8.3)
      f(1, 1.85, 8.95, endZ)
      benchAt(min(e * 7.82, e * 9.2), max(e * 7.82, e * 9.2), [e * 7.8])
    }
    for (const c of doors) {
      wall(1.88, 1.9, c - leaf, c + leaf)
      for (const e of [-1, 1]) {
        kit.move = e < 0 ? (mirror > 0 ? moves.rightBack : moves.leftBack) : mirror > 0 ? moves.rightOn : moves.leftOn
        const [a, y0, b, y1, r] = leafWindow
        kit.add(dull.door, sheetWithHole(e > 0 ? [c, 0.01, c + 0.72, 1.9] : [c - 0.72, 0.01, c, 1.9], e > 0 ? [c + a, y0, c + b, y1, r] : [c - b, y0, c - a, y1, r], (u, v) => ({ p: [1.286, v, u], n: [-1, 0, 0] }), { n: 2 }))
        kit.move = 0
      }
    }
    // The walls at the ends, with their windows left open towards the next car.
    for (const [end, e, z] of [[ends[0], -1, z0], [ends[1], 1, z1]]) {
      const f = (x0, y0, x1, y1, look = dull.wall) => kit.add(look, net([y0, y1], [x0, x1], (v, u) => ({ p: [u, v, z], n: [0, 0, -e] })))
      if (end === 'front') f(0, 0, inner, 2.08)
      else {
        f(0.3, 0, inner, 1)
        f(0.3, 1.85, inner, 2.08)
        f(0.3, 1, 0.42, 1.85)
        f(1.03, 1, inner, 1.85)
        f(0, 1.72, 0.3, 2.1, dull.endDoor)
        f(0.17, 1.02, 0.3, 1.72, dull.endDoor)
      }
      f(0, 0, 0.3, end === 'front' ? 1.85 : 1.02, dull.endDoor)
    }
  })
  return lit(kit, true)
}

// ------------------------------------------------------------------ pictures
export function insideSheet() {
  const roll = dice(31), face = '"Noto Sans Armenian","Inter",sans-serif'
  const map = painted(1024, 1024, (g) => {
    const cell = (k, draw) => {
      const [x, y, w, h] = spots[k]
      g.save()
      g.beginPath()
      g.rect(x, y, w, h)
      g.clip()
      g.translate(x, y)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      draw(w, h)
      g.restore()
    }
    const sheet = (kind) => (w, h) => {
      g.fillStyle = '#f2f0ea'
      g.fillRect(0, 0, w, h)
      g.translate(7, 7)
      g.beginPath()
      g.rect(0, 0, w - 14, h - 14)
      g.clip()
      g.textBaseline = 'alphabetic'
      posters[kind]?.(g, w - 14, h - 14)
    }
    cell('poster0', sheet('opera'))
    cell('poster1', sheet('museum'))
    cell('poster2', sheet('sevan'))
    cell('rules', (w, h) => {
      g.fillStyle = '#f6f4ee'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#4b2e83'
      g.fillRect(8, 8, w - 16, 44)
      g.fillStyle = '#fff'
      g.font = `700 21px ${face}`
      g.fillText('ՄԵՏՐՈՅԻ ԿԱՆՈՆՆԵՐԸ', w / 2, 31, w - 34)
      // The line with its ten stations.
      g.strokeStyle = '#d8232a'
      g.lineWidth = 5
      g.beginPath()
      g.moveTo(30, 66)
      g.lineTo(168, 92)
      g.lineTo(212, 92)
      g.moveTo(168, 92)
      g.lineTo(206, 108)
      g.stroke()
      for (let i = 0; i < 9; i++) {
        g.fillStyle = '#fff'
        g.strokeStyle = '#d8232a'
        g.lineWidth = 2.4
        g.beginPath()
        g.arc(i < 8 ? 30 + i * 19.7 : 212, i < 8 ? 66 + i * 3.7 : 92, 4, 0, 7)
        g.fill()
        g.stroke()
      }
      g.fillStyle = 'rgba(50,48,60,.75)'
      for (let y = 124; y < h - 22; y += 9.5) {
        const first = ((y - 124) / 9.5 | 0) % 4 === 0
        g.fillRect(first ? 18 : 26, y, (first ? 0.86 : 0.55 + roll() * 0.28) * (w - 40), first ? 4 : 3)
      }
      g.strokeStyle = '#c23a30'
      g.lineWidth = 5
      g.strokeRect(3, 3, w - 6, h - 6)
    })
    // Quiet strips above the doors: the skyline, a reminder, the line.
    cell('strip0', (w, h) => {
      const s = g.createLinearGradient(0, 0, 0, h)
      s.addColorStop(0, '#e8c9a8')
      s.addColorStop(1, '#f3e6d2')
      g.fillStyle = s
      g.fillRect(0, 0, w, h)
      const shape = (c, pts) => {
        g.fillStyle = c
        g.beginPath()
        for (const [x, y] of pts) g.lineTo(x * w, y * h)
        g.fill()
      }
      shape('#a9b2c4', [[0.45, 1], [0.6, 0.55], [0.68, 0.28], [0.72, 0.24], [0.78, 0.5], [0.84, 0.62], [0.89, 0.5], [0.95, 0.75], [1, 0.9], [1, 1]])
      shape('#f8f3ea', [[0.655, 0.36], [0.68, 0.28], [0.72, 0.24], [0.75, 0.37], [0.72, 0.36], [0.7, 0.42]])
      for (let i = 0; i < 24; i++) shape(i % 3 ? '#b9785c' : '#a4634a', [[i / 40, 1], [i / 40, 0.62 - 0.1 * ((i * 7) % 4)], [i / 40 + 0.024, 0.62 - 0.1 * ((i * 7) % 4)], [i / 40 + 0.024, 1]])
      g.fillStyle = '#6d3b2a'
      g.font = `700 25px ${face}`
      g.fillText('ԲԱՐԵՎ, ԵՐԵՎԱՆ', w * 0.27, h * 0.24)
    })
    cell('strip1', (w, h) => {
      g.fillStyle = '#34487c'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#d9b36a'
      g.fillRect(0, 0, 12, h)
      g.fillStyle = '#f4efe2'
      g.font = `700 24px ${face}`
      g.fillText('ԶԻՋԵՔ ՏԵՂԸ ՏԱՐԵՑՆԵՐԻՆ', w / 2 + 6, h * 0.36, w - 44)
      g.font = `700 16px ${face}`
      g.fillStyle = '#c9d0e2'
      g.fillText('Please offer your seat to older people', w / 2 + 6, h * 0.73, w - 44)
    })
    cell('strip2', (w, h) => {
      g.fillStyle = '#f4f2ec'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#d8232a'
      g.lineWidth = 7
      g.beginPath()
      g.moveTo(26, 30)
      g.lineTo(w - 26, 30)
      g.moveTo(w - 82, 30)
      g.lineTo(w - 48, 62)
      g.lineTo(w - 26, 62)
      g.stroke()
      ;['Բարեկամություն', 'Մ. Բաղրամյան', 'Երիտասարդական', 'Հանրապետության հր.', 'Զ. Անդրանիկ', 'Սասունցի Դավիթ', 'Գործարանային', 'Շենգավիթ', 'Գ. Նժդեհ'].forEach((name, i) => {
        const x = 26 + (i * (w - 52)) / 8
        g.fillStyle = '#fff'
        g.lineWidth = 3
        g.beginPath()
        g.arc(x, 30, 6.5, 0, 7)
        g.fill()
        g.stroke()
        g.fillStyle = '#24222c'
        g.font = `700 8px ${face}`
        g.fillText(name, max(28, min(w - 28, x)), i % 2 ? 13 : 49, 58)
      })
      g.fillText('Չարբախ', w - 28, 75, 50)
    })
    // Vinyl that thousands have sat on: the cover's colour comes from the car.
    cell('vinyl', (w, h) => {
      g.fillStyle = '#fbf6f0'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 90; i++) {
        const x = (0.16 + 0.34 * (i % 3) + (roll() - 0.5) * 0.3) * w, y = h * (0.2 + roll() * 0.6), r = 14 + roll() * 40, s = g.createRadialGradient(x, y, 1, x, y, r)
        s.addColorStop(0, `rgba(${roll() > 0.4 ? '70,56,40' : '255,235,200'},${0.05 + roll() * 0.07})`)
        s.addColorStop(1, 'rgba(70,56,40,0)')
        g.fillStyle = s
        g.fillRect(x - r, y - r, 2 * r, 2 * r)
      }
      for (let i = 0; i < 40; i++) {
        g.strokeStyle = `rgba(60,42,28,${0.05 + roll() * 0.12})`
        g.lineWidth = 0.6 + roll()
        const x = roll() * w, y = roll() * h
        g.beginPath()
        g.moveTo(x, y)
        g.quadraticCurveTo(x + roll() * 30 - 15, y + roll() * 20, x + roll() * 60 - 30, y + roll() * 34)
        g.stroke()
      }
      // The seams at the ends and along the front edge.
      g.fillStyle = 'rgba(60,40,24,.35)'
      for (const x of [3, w - 5]) g.fillRect(x, 0, 2, h)
      const s = g.createLinearGradient(0, 0, 0, h)
      s.addColorStop(0, 'rgba(40,26,14,.4)')
      s.addColorStop(0.16, 'rgba(40,26,14,0)')
      s.addColorStop(0.86, 'rgba(40,26,14,0)')
      s.addColorStop(1, 'rgba(40,26,14,.35)')
      g.fillStyle = s
      g.fillRect(0, 0, w, h)
    })
    cell('slots', (w, h) => {
      g.fillStyle = '#dfe0da'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#141311'
      g.fillRect(5, 3, w - 10, h - 6)
      g.fillStyle = '#a9aaa4'
      for (let i = 1; i < 5; i++) g.fillRect(5, 3 + (i * (h - 6)) / 5 - 1, w - 10, 1.8)
    })
    cell('intercom', (w, h) => {
      g.fillStyle = '#e4e5e2'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#b9bab6'
      g.fillRect(4, 4, w - 8, h - 8)
      g.fillStyle = '#2b2c2c'
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) g.fillRect(20 + i * 10, 16 + j * 9, 4, 4)
      g.fillStyle = '#c0301f'
      g.beginPath()
      g.arc(w / 2, 84, 13, 0, 7)
      g.fill()
      g.fillStyle = '#33322f'
      g.font = `700 10px ${face}`
      g.fillText('ՎԱՐՈՐԴ', w / 2, 111)
    })
    cell('note', (w, h) => {
      g.fillStyle = '#f3f3ef'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#5a5a60'
      for (let y = 14; y < h - 10; y += 10) g.fillRect(10, y, (0.5 + roll() * 0.45) * (w - 20), 3.4)
    })
    cell('smoke', (w, h) => {
      g.fillStyle = '#fff'
      g.beginPath()
      g.arc(w / 2, h / 2, w * 0.49, 0, 7)
      g.fill()
      g.fillStyle = '#222'
      g.fillRect(w * 0.22, h * 0.5, w * 0.5, h * 0.09)
      g.strokeStyle = '#c8281e'
      g.lineWidth = w * 0.09
      g.beginPath()
      g.arc(w / 2, h / 2, w * 0.42, 0, 7)
      g.moveTo(w * 0.2, h * 0.2)
      g.lineTo(w * 0.8, h * 0.8)
      g.stroke()
    })
    for (const [k, draw] of Object.entries(ornamentPictures)) cell(k, (w, h) => draw(g, w, h))
    // White letters and pictures on the glass.
    cell('lean', (w, h) => {
      g.fillStyle = '#f3f4f2'
      g.font = `700 50px ${face}`
      g.letterSpacing = '9px'
      g.fillText('ՉՀԵՆՎԵԼ', w / 2 + 4, h * 0.53, w - 10)
      g.letterSpacing = '0px'
    })
    cell('kindly', (w, h) => {
      g.fillStyle = '#eef0ee'
      ;['Նստատեղեր', 'հաշմանդամների, մեծահասակների', 'և երեխաներով ուղևորների', 'համար'].forEach((text, i) => {
        g.font = `700 29px ${face}`
        g.fillText(text, w / 2, 34 + i * 54, w - 8)
      })
    })
    cell('seats', (w, h) => {
      for (let i = 0; i < 4; i++) {
        g.save()
        g.translate(i * 100 + 2, 4)
        g.fillStyle = '#f4f4f1'
        g.beginPath()
        g.roundRect(0, 0, 94, 96, 9)
        g.fill()
        g.fillStyle = g.strokeStyle = '#1e1a2a'
        g.lineWidth = 9
        g.lineCap = g.lineJoin = 'round'
        // Somebody on a seat, seen from the side.
        g.beginPath()
        g.arc(42, 17, 8, 0, 7)
        g.fill()
        g.beginPath()
        g.moveTo(40, 33)
        g.lineTo(38, 58)
        g.lineTo(58, 60)
        g.lineTo(60, 84)
        g.stroke()
        g.lineWidth = 4
        g.beginPath()
        g.moveTo(26, 36)
        g.lineTo(28, 67)
        g.lineTo(46, 69)
        g.lineTo(46, 86)
        g.stroke()
        g.beginPath()
        if (i === 0) g.arc(49, 46, 8, 0, 7), g.fill()
        if (i === 1) g.arc(60, 38, 6, 0, 7), g.fill(), g.beginPath(), g.moveTo(58, 46), g.lineTo(56, 56), (g.lineWidth = 7), g.stroke()
        if (i === 2) g.moveTo(44, 40), g.lineTo(66, 48), g.moveTo(70, 44), g.lineTo(72, 86), g.stroke()
        if (i === 3) (g.lineWidth = 8), g.moveTo(58, 60), g.lineTo(80, 66), g.stroke()
        g.restore()
      }
    })
  }, { repeat: false })
  map.premultiplyAlpha = true
  return map
}
// Linoleum that has carried half the city: dull at the edges, worn light in the middle,
// with bolted hatches near the bogies.
export function floorPicture(tint = [220, 190, 162]) {
  const roll = dice(5), map = painted(512, 1024, (g, W, H) => {
    g.fillStyle = `rgb(${tint})`
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 900; i++) {
      const x = roll() * W, y = roll() * H, r = 8 + roll() * 46, mid = 1 - abs(x / W - 0.5) * 2
      g.fillStyle = `rgba(${roll() < 0.35 + mid * 0.35 ? '222,208,190' : '104,86,70'},${0.02 + roll() * 0.035})`
      for (const d of [-H, 0, H]) {
        g.beginPath()
        g.ellipse(x, y + d, r * 0.5, r * 1.3, 0, 0, 7)
        g.fill()
      }
    }
    // Scuffs of shoes, mostly before the doors (the doors are at the middle of the picture).
    for (let i = 0; i < 420; i++) {
      const y = roll() < 0.6 ? H / 2 + (roll() - 0.5) * H * 0.36 : roll() * H, x = W * (0.14 + roll() * 0.72)
      g.strokeStyle = `rgba(52,40,32,${0.05 + roll() * 0.14})`
      g.lineWidth = 0.7 + roll() * 1.6
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + (roll() - 0.5) * 26, y + (roll() - 0.5) * 34)
      g.stroke()
    }
    for (const e of [0, 1]) {
      const s = g.createLinearGradient(e ? W : 0, 0, e ? W * 0.72 : W * 0.28, 0)
      s.addColorStop(0, 'rgba(60,46,36,.5)')
      s.addColorStop(1, 'rgba(60,46,36,0)')
      g.fillStyle = s
      g.fillRect(0, 0, W, H)
    }
    g.fillStyle = 'rgba(62,48,38,.36)'
    for (const x of [W * 0.335, W * 0.665]) g.fillRect(x, 0, 1.4, H)
    // Hatches: a thin gap, a steel edge, a bolt in every corner and a lock.
    const m = H / 4.6, hatch = (x, y, w, h) => {
      g.strokeStyle = 'rgba(58,46,36,.55)'
      g.lineWidth = 2.2
      g.strokeRect(x, y, w, h)
      g.strokeStyle = 'rgba(226,214,198,.35)'
      g.lineWidth = 1.2
      g.strokeRect(x + 3, y + 3, w - 6, h - 6)
      for (const [i, j] of [[0.08, 0.08], [0.92, 0.08], [0.08, 0.92], [0.92, 0.92], [0.5, 0.5]]) {
        g.fillStyle = i === 0.5 ? 'rgba(84,70,58,.8)' : 'rgba(104,90,78,.8)'
        g.beginPath()
        g.arc(x + w * i, y + h * j, i === 0.5 ? 5 : 2.6, 0, 7)
        g.fill()
      }
    }
    hatch(W * 0.19, 1.45 * m, W * 0.19, 0.42 * m)
    hatch(W * 0.405, 1.45 * m, W * 0.19, 0.42 * m)
    hatch(W * 0.62, 1.45 * m, W * 0.19, 0.42 * m)
    hatch(W * 0.36, 2.74 * m, W * 0.28, 0.56 * m)
    // Damp steps in from the doors.
    for (const x of [0, W]) {
      const s = g.createRadialGradient(x, H / 2, 4, x, H / 2, W * 0.5)
      s.addColorStop(0, 'rgba(58,44,34,.42)')
      s.addColorStop(1, 'rgba(58,44,34,0)')
      g.fillStyle = s
      g.fillRect(0, H * 0.3, W, H * 0.4)
    }
  })
  return map
}
