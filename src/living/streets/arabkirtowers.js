// The two stepped towers at the head of the Northern Ray (Hyusisayin Charagayt): every
// floor reaches further out, until the two almost touch high above the lane.
//
// Seen in photos on Wikimedia Commons: Northern Ray by Tiia Monto, Northern Ray
// (Hyusisayin jarakayt), Arabkir by Spetsnaz1991. Counted there: about 13 floors with
// white balconies over a foot of two floors, an open storey under the roof slab, seven
// steps of one floor each from the fifth floor on, three straight floors on top. In the
// photos the towers stand at an angle to each other; here they follow the straight
// outlines of the map, 25 m apart at the foot and 3.5 m at the top. The north side and
// the ground floor are not in the photos and a guess.
//
// Below them the row houses of the lane, seen in the second photo and in A housing
// development in Arabkir - panoramio by serouj: warm tuff in many shades, tall arches of
// open loggias under flat roofs, a wide arch in the middle, slim windows in pairs, small
// gardens behind walls of basalt, globe lamps, pale cobbles. Which house has which
// opening is a guess, the walls away from the lane keep the look of houseFacts.
import { noise } from '../kit.js'

const east = 168360103 // number 17
const west = 168360111 // number 18
// The row houses from the towers down: left of the lane and right of it. Wall 0 looks
// down the hill, wall 2 up, walls 1 and 3 look at the lane.
const left = [473145727, 473145723, 473145720, 473145717, 473145716, 473145715]
const right = [473145742, 473145741, 473145740, 473145738, 473145737, 473145733, 473145730]
export const takes = [[east], [west], ...left.map((id) => [id, 0, 1, 2]), ...right.map((id) => [id, 0, 2, 3])]
// The lane itself, paved with pale cobbles.
export const clear = [
  { from: [-5880.3, 1332], to: [-5869.3, 1180], width: 8, pave: true },
  { from: [-5880.3, 1332], to: [-5869.3, 1180], width: 21, keep: ['lamps'] },
]
// The walls of both outlines: 2 the south face, 0 and 4 the two shoulders 6 m behind it,
// 1 and 3 the short walls between, 5 the east side, 6 the north side, 7 the west side.
export const places = [east, west].flatMap((id) => [
  { name: 'tower, south face', wall: [id, 2], part: south, id },
  { name: 'tower, south balconies', wall: [id, 2], part: balconies, id, bare: true },
  { name: 'tower, roof', wall: [id, 2], part: roof, id, bare: true },
  { name: 'tower, east side', wall: [id, 5], part: id === east ? outer : inner, id },
  { name: 'tower, west side', wall: [id, 7], part: id === east ? inner : outer, id },
  { name: 'tower, north side', wall: [id, 6], part: north, id },
  ...[0, 1, 3, 4].map((k) => ({ name: 'tower, foot ' + k, wall: [id, k], part: footWall, id, k })),
]).concat(
  [left, right].flatMap((list, r) =>
    list.flatMap((id, n) => [
      { name: 'row house ' + id + ', lane', wall: [id, r ? 3 : 1], part: lane, up: !r, n: n + r * 7 },
      { name: 'row house ' + id + ', lower end', wall: [id, 0], part: end, up: !!r, n: n + r * 7 },
      { name: 'row house ' + id + ', upper end', wall: [id, 2], part: end, up: !r, n: n + r * 7 + 1 },
    ]),
  ),
)
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const tuff = 0x9f827d // rose tuff with a touch of violet
const deep = 0x85706c // the same in the shade of the balconies
const pale = 0xcdc5b6 // concrete of the balconies
const grey = 0x7d7873
const base = 6.6
const f = 3.15
const floors = 13
const eave = base + floors * f
const top = eave + 3.4
const wide = 40.7
const step = 1.55
const out = 1.25 // the piers stand so far before the back wall of the balconies
const back = 21.3 // from the south face to the north face
const y0 = (i) => base + i * f
const more = (i) => step * Math.max(0, Math.min(7, i - 2)) // how far floor i reaches out
const reach = (i) => wide + more(i)
const side = [-1, 1]
// Floors with the same reach are drawn as one piece.
const runs = [[0, 3], ...[3, 4, 5, 6, 7, 8].map((i) => [i, i + 1]), [9, floors]]

// u runs along a face from the outer edge of the tower to the inner one.
function frame(w, X) {
  const span = (a, b) => [Math.min(X(a), X(b)), Math.max(X(a), X(b))]
  return {
    span,
    face(a, b, y, high, z, tone, o) {
      const [l, r] = span(a, b)
      w.quad([[l, y, z], [r, y, z], [r, y + high, z], [l, y + high, z]], tone, o)
    },
    // A narrow face that looks along u: 1 to the inner edge, -1 to the outer one.
    cheek(u, y, high, z, d, to, tone, o) {
      const x = X(u),
        right = X(u + 1) > x === to > 0
      const [a, b] = right ? [z + d, z] : [z, z + d]
      w.quad([[x, y, a], [x, y, b], [x, y + high, b], [x, y + high, a]], tone, o)
    },
    under(a, b, y, z, d, tone, o = {}) {
      const [l, r] = span(a, b)
      w.quad([[l, y, z], [r, y, z], [r, y, z + d], [l, y, z + d]], tone, { shade: 0.72, ...o })
    },
    over(a, b, y, z, d, tone, o) {
      const [l, r] = span(a, b)
      w.quad([[l, y, z + d], [r, y, z + d], [r, y, z], [l, y, z]], tone, o)
    },
    // A window with a white frame, flat, for high floors.
    pane(u, y, ww, h, z, seed, level) {
      const x = X(u)
      w.sheet(x, y - 0.07, z, ww + 0.14, h + 0.14, 0xdad6cc, w.kit.levels.MIDDLE)
      w.glass(x, y, z + 0.02, ww, h, { goods: 'home', depth: 3.4, seed, level })
      w.sheet(x, y, z + 0.04, 0.07, h, 0xdad6cc, w.kit.levels.MIDDLE)
    },
  }
}
const along = { [east]: (x) => (u) => 33.1 - u, [west]: () => (u) => -7.5 + u }
const o = { kind: 'ashlar', course: 0.6 }
const B = [4.6, 11.2] // the stack of short balconies
const D = 15.2 // here the long ones begin

function south(w, kit, { id }) {
  const { MIDDLE } = kit.levels,
    g = w.grade(w.length / 2)
  w.stone({ tone: deep, course: 0.6 })
  // The foot: tall panes between piers of grey stone, a door in the middle.
  const n = 5,
    bay = w.length / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * bay,
      y = i === 2 ? g + 0.03 : g + 0.5
    w.hole({ x, y, w: bay - 1, h: 5.4 - y, depth: 0.3, tone: grey })
    if (kit.pen.dry) continue
    if (i === 2) w.glass(x, y, -0.28, bay - 1, 3 - y, { goods: 'lobby', depth: 6, seed: i })
    else w.sheet(x, y, -0.28, bay - 1, 3 - y, 0x75858d, 0, 'metal')
    w.sheet(x, 3, -0.28, bay - 1, 2.4, i % 2 ? 0x8797a0 : 0x7c8d96, 0, 'metal')
    w.box({ x, y: 2.9, z: -0.28, w: bay - 1, h: 0.35, d: 0.1, tone: 0x4b4744, kind: 'metal' })
    for (const u of [-1, 0, 1]) w.box({ x: x + u * (bay / 2 - 0.55), y, z: -0.28, w: 0.08, h: 5.4 - y, d: 0.09, tone: 0x3d3b3a, kind: 'metal', faces: 'flr', level: MIDDLE })
  }
  if (kit.pen.dry) return
  for (let i = 0; i <= n; i++) w.box({ x: Math.min(w.length - 0.35, Math.max(0.35, i * bay)), y: g - 0.3, z: 0, w: 0.7, h: base - g + 0.3, d: 0.9, tone: grey, ...o, faces: 'flr' })
  const s = frame(w, along[id]())
  // The floors: a shaded back wall, before it piers of rose tuff with single windows.
  for (const [a, b] of runs) {
    const y = y0(a),
      h = (b - a) * f,
      end = reach(a)
    s.face(0, end, y, h, 0.03, deep, o)
    s.face(end - 1.5, end, y, h, out, tuff, o)
    s.cheek(end - 1.5, y, h, 0.03, out - 0.03, -1, tuff, { ...o, shade: 0.9 })
    s.cheek(end, y, h, 0.03, out - 0.03, 1, tuff, o)
    if (a >= 3) s.under(reach(a - 1), end, y, -back, back + out, deep)
  }
  for (const [a, b] of [[0, B[0]], [B[1], D]]) {
    s.face(a, b, base, eave - base, out, tuff, o)
    for (const [u, to] of [[a, -1], [b, 1]]) s.cheek(u, base, eave - base, 0.03, out - 0.03, to, tuff, { ...o, shade: 0.9 })
    for (let i = 0; i < floors; i++) for (const v of side) s.pane((a + b) / 2 + v * 0.95, y0(i) + 0.95, 1.05, 1.5, out + 0.01, i * 7 + a)
  }
  s.under(0, wide, base, 0, out, pale)
}
function balconies(w, kit, { id }) {
  if (kit.pen.dry) return
  const { MIDDLE, NEAR } = kit.levels,
    s = frame(w, along[id]()),
    z = out + 0.14
  for (let i = 0; i < floors; i++) {
    const y = y0(i),
      end = reach(i) - 1.5
    for (const [a, b] of [B, [D, end]]) {
      s.face(a, b, y - 0.22, 1.2, z, a === B[0] && noise(i * 3.1 + (id === east ? 0 : 5)) > 0.86 ? 0xb99784 : pale, { kind: 'plaster' })
      s.under(a, b, y - 0.22, 0.03, z - 0.03, pale)
      s.over(a, b, y + 0.98, z - 0.14, 0.14, pale, { level: MIDDLE })
      s.over(a, b, y + 0.02, 0.03, z - 0.17, 0x9a928a, { level: NEAR })
      const n = Math.round((b - a) / 3.2),
        bay = (b - a) / n
      for (let j = 0; j < n; j++) {
        const u = a + (j + 0.5) * bay,
          q = noise(i * 5.7 + j * 2.3 + a)
        s.pane(u, y + 0.1, bay * 0.72, 2.25, 0.05, i * 11 + j)
        // Now and then a balcony is closed with panes.
        if (q > 0.86) {
          w.glass(along[id]()(u), y + 0.98, z - 0.08, bay, f - 1.2, { goods: 'home', depth: 3, seed: j })
          for (const e of [-0.5, -0.17, 0.17, 0.5]) w.sheet(along[id]()(u + e * bay), y + 0.98, z - 0.05, 0.07, f - 1.2, 0xe0ddd4, MIDDLE)
        } else if (q < 0.16) w.box({ x: along[id]()(u + bay * 0.36), y: y + 1.6, z: 0.06, w: 0.8, h: 0.55, d: 0.32, tone: 0xdcd9d0, level: NEAR })
        // Thin walls part the balconies of two flats.
        if (j) s.cheek(a + j * bay, y, f - 0.25, 0.05, z - 0.2, 1, 0xb5a79d, { level: MIDDLE })
        if (j) s.cheek(a + j * bay, y, f - 0.25, 0.05, z - 0.2, -1, 0xb5a79d, { level: MIDDLE })
      }
    }
  }
}
// The open storey under the roof slab and what stands on it.
function roof(w, kit, { id }) {
  if (kit.pen.dry) return
  const { MIDDLE } = kit.levels,
    X = along[id](),
    s = frame(w, X),
    end = reach(floors - 1),
    lip = 0.35
  // A pale beam along the last floor, dark panes behind pillars.
  for (const z of [out + 0.02]) s.face(0, end, eave - 0.3, 0.75, z, pale, { kind: 'plaster' })
  s.over(0, end, eave + 0.45, 0, out, pale)
  s.face(0, end, eave, 3.4, 0.05, 0x5c5452)
  for (let u = 2; u < end - 1; u += 4.2) w.glass(X(u + 1.4), eave + 0.6, 0.07, 3.2, 2.2, { goods: 'home', depth: 4, seed: u })
  for (let u = 0.4; u < end + 0.2; u += 4.15) w.box({ x: X(Math.min(u, end - 0.4)), y: eave + 0.4, z: out - 0.75, w: 0.7, h: 3, d: 0.7, tone: tuff, faces: 'flrk' })
  for (let v = 5; v < back; v += 5.4) for (const u of [0.4, end - 0.4]) w.box({ x: X(u), y: eave, z: -v, w: 0.7, h: 3.4, d: 0.7, tone: tuff, faces: 'flrk', level: MIDDLE })
  // Behind the pillars the storey is set back where it reaches past the outline.
  const u1 = end - 1.2,
    z1 = 1.2 - back
  s.cheek(u1, eave, 3.4, z1, 0.05 - z1, 1, 0x5c5452)
  s.over(u1, end, eave + 0.02, -back, back + 0.05, pale)
  s.over(wide, end, eave + 0.02, -back, 1.2, pale)
  const [n0, n1] = s.span(wide - 0.05, u1)
  w.quad([[n1, eave, z1], [n0, eave, z1], [n0, top, z1], [n1, top, z1]], 0x5c5452)
  for (let u = wide + 0.4; u < end; u += 4.15) w.box({ x: X(u), y: eave, z: -back, w: 0.7, h: 3.4, d: 0.7, tone: tuff, faces: 'flrk', level: MIDDLE })
  const [l, r] = s.span(-lip, end + lip)
  w.box({ x: (l + r) / 2, y: top, z: -back - lip - out, w: r - l, h: 0.6, d: back + 2 * (lip + out), tone: pale, kind: 'plaster', faces: 'flrktb' })
  // The rooms of the lifts, a raised edge and aerials.
  const [a, b] = s.span(4, 19)
  w.box({ x: (a + b) / 2, y: top + 0.6, z: -15, w: b - a, h: 2.7, d: 12.5, tone: pale, kind: 'plaster', faces: 'flrkt' })
  w.box({ x: (a + b) / 2, y: top + 3.3, z: -13, w: (b - a) * 0.55, h: 1.6, d: 8, tone: 0xbdb5a6, kind: 'plaster', faces: 'flrkt' })
  for (const [u, z, h] of [[20.5, -6, 4.6], [6, -8, 6.5], [30, -12, 2.6]]) w.post({ x: X(u), z, y: top + 0.5, r: 0.07, h, tone: 0xa9aaa6, sides: 4, kind: 'metal' })
}
// The straight side towards the city. In both frames the south end hangs 7.5 m past the
// corner of the outline.
function ends(id, w) {
  const south = 6.2 + out
  return w.length && id ? { [east]: [-south, 15.1], [west]: [0, 15.1 + south] } : null
}
function outer(w, kit, { id }) {
  w.stone({ tone: tuff, course: 0.6 })
  w.plinth({ tone: grey, kind: 'ashlar', course: 0.6, top: 0.9 })
  w.windows({ y: 2.2, at: [3, 7.5, 12], w: 1.6, h: 1.7, frame: 'graphite', goods: 'office' })
  if (kit.pen.dry) return
  const [l, r] = ends(id, w)[id],
    s = frame(w, (u) => u)
  s.face(l, r, base, top - base, 0.03, tuff, o)
  for (let i = 0; i < floors; i++) for (const [j, u] of [0.12, 0.26, 0.5, 0.64, 0.88].entries()) s.pane(l + (r - l) * u, y0(i) + 0.95, j === 4 ? 0.8 : 1.4, 1.5, 0.04, i * 5 + j)
}
function inner(w, kit, { id }) {
  w.stone({ tone: tuff, course: 0.6 })
  w.plinth({ tone: grey, kind: 'ashlar', course: 0.6, top: 0.9 })
  w.windows({ y: 2.2, at: [4, 11], w: 2.2, h: 1.7, frame: 'graphite', panes: 'three', goods: 'office' })
  if (kit.pen.dry) return
  // The frame of the inner side is the one of the other tower's outer side.
  const [l, r] = ends(id, w)[id === east ? west : east],
    s = frame(w, (u) => u)
  for (const [a, b] of runs) {
    const z = more(a) + 0.03
    s.face(l, r, y0(a), (b - a) * f + (b === floors ? 0 : 0), z, tuff, o)
    for (let i = a; i < b; i++) for (const [j, u] of [0.22, 0.5, 0.78].entries()) s.pane(l + (r - l) * u, y0(i) + 0.95, j === 1 ? 0.9 : 1.5, 1.5, z + 0.01, i * 5 + j)
  }
}
function north(w, kit, { id }) {
  w.stone({ tone: tuff, course: 0.6 })
  w.plinth({ tone: grey, kind: 'ashlar', course: 0.6, top: 0.9 })
  const { MIDDLE } = kit.levels,
    X = id === east ? (u) => u : (u) => w.length - u,
    s = frame(w, X)
  w.windows({ y: 3.9, at: [2.5, 7, 11.5, 29, 33.5, 38], w: 1.8, h: 1.6, frame: 'graphite', goods: 'office' })
  w.windows({ y: 1.2, at: [2.5, 7, 11.5, 29, 33.5, 38], w: 1.8, h: 1.5, frame: 'graphite', goods: 'office', grille: true })
  w.door({ x: w.length / 2, w: 2.6, h: 2.5, y: 0.05, style: 'glass', fanlight: 0.6, surround: 'granite' })
  w.box({ x: w.length / 2, y: 3.5, z: 0, w: 5, h: 0.3, d: 1.8, tone: pale })
  if (kit.pen.dry) return
  for (const [a, b] of runs) {
    const y = y0(a),
      end = reach(a)
    s.face(0, end, y, (b - a) * f, 0.03, tuff, o)
    for (let i = a; i < b; i++) {
      const v = y0(i)
      for (let u = 2.4, j = 0; u < end - 1.4; u += 3.7, j++) {
        const open = j === 2 || j === 3 || j === 7 || j === 8
        s.pane(u, v + (open ? 0.15 : 0.95), open ? 2.5 : 1.5, open ? 2.2 : 1.5, 0.04, i * 9 + j)
      }
      for (const u of [11.65, 30.15]) {
        s.face(u - 3.4, u + 3.4, v - 0.2, 1.15, 1.2, pale, { kind: 'plaster' })
        s.under(u - 3.4, u + 3.4, v - 0.2, 0.03, 1.17, pale)
        for (const e of side) s.cheek(u + e * 3.4, v - 0.2, 1.15, 0.03, 1.17, e, pale)
        s.over(u - 3.4, u + 3.4, v + 0.95, 1.05, 0.15, pale, { level: MIDDLE })
      }
    }
  }
}
// The walls of the foot. Over the two shoulders the floors above rest on pillars.
function footWall(w, kit, { id, k }) {
  w.stone({ tone: grey, course: 0.6 })
  if (k === 1 || k === 3) return
  const L = w.length
  w.display({ x: L / 2, w: L - 2.6, h: 2.6, y: 0.4, goods: k ? 'office' : 'lobby', bays: Math.round(L / 2), frame: 'graphite' })
  // The far end of the shoulder: left on wall 0, right on wall 4.
  const x = k ? L - 0.5 : 0.5,
    z = 6.2 + out - 0.5
  w.solid({ x, z, w: 0.9, d: 0.9, h: base, name: 'pillar' })
  if (kit.pen.dry) return
  const g = w.grade(x, z)
  w.box({ x, y: g - 0.3, z: z - 0.4, w: 0.8, h: base - g + 0.3, d: 0.8, tone: grey, ...o, faces: 'flrk' })
  w.quad([[0, base, 0], [L, base, 0], [L, base, 6.2 + out], [0, base, 6.2 + out]], pale, { shade: 0.75 })
}

// ---- The row houses of the lane ----
const ochre = [0xbd9069, 0xb39870, 0xcb9f79, 0xba8662, 0xd2ab84, 0xb08c67]
const brown = 0x54402f
const basalt = 0x6f6c67
// Stones of another shade, as in every wall of mixed tuff, but not over an opening.
function mixed(w, n, count) {
  for (let i = 0; i < count; i++) {
    const wide = 0.5 + noise(n * 7 + i * 5.3) * 0.5,
      x = 0.6 + noise(n * 3.1 + i * 2.9) * (w.length - 1.2),
      y = 0.8 + Math.floor(noise(n * 1.7 + i * 7.1) * 23) * 0.4
    if (w.holes.some((q) => x + wide / 2 > q.l - 0.1 && x - wide / 2 < q.r + 0.1 && y + 0.4 > q.lo - 0.1 && y < q.hi + 0.1)) continue
    w.sheet(x, y, 0.016, wide, 0.385, ochre[Math.floor(noise(n + i * 3.7) * 6)], w.kit.levels.MIDDLE, 'plaster')
  }
}
// An open arch of a loggia: dark inside, a glass door far behind, an iron rail.
function loggia(w, kit, x, y, wide, high, tone, o = {}) {
  const { MIDDLE, NEAR } = kit.levels
  w.hole({ x, y, w: wide, h: high, depth: 1, arch: wide / 2, tone })
  if (kit.pen.dry) return
  w.sheet(x, y, -0.98, wide, high, brown, 0, 'plaster')
  if (o.door) w.glass(x, y, -0.96, wide * 0.6, high * 0.66, { goods: 'home', depth: 3, seed: x + y, level: MIDDLE })
  w.box({ x, y: y + 0.85, z: -0.14, w: wide, h: 0.06, d: 0.06, tone: 0x2f2b29, kind: 'metal', faces: 'ft', level: NEAR })
  for (let i = 1, m = Math.round(wide / 0.16); i < m; i++) w.sheet(x - wide / 2 + (i * wide) / m, y, -0.11, 0.025, 0.86, 0x2f2b29, NEAR, 'metal')
}
// A window that keeps its brown frame for people who stand near.
function slim(w, kit, { x, y, w: wide, h, arch = false, seed = 0 }) {
  const { NEAR } = kit.levels
  w.hole({ x, y, w: wide, h, depth: 0.22, tone: 0x8a6a4c })
  if (kit.pen.dry) return
  // A small round head needs only four pieces of stone.
  for (let i = 0; arch && i < 4; i++) {
    const p = (k) => [x - (Math.cos((k * Math.PI) / 4) * wide) / 2, y + h - wide / 2 + (Math.sin((k * Math.PI) / 4) * wide) / 2, 0]
    const [b, c] = [p(i), p(i + 1)]
    w.quad([b, c, [c[0], y + h, 0], [b[0], y + h, 0]], toneOf(w), { kind: 'ashlar', course: 0.4 })
  }
  w.glass(x, y, -0.2, wide, h, { goods: 'home', seed })
  for (const s of side) w.sheet(x + s * (wide / 2 - 0.035), y, -0.17, 0.07, h, 0x5a4030, NEAR)
  for (const v of [0, h * 0.68]) w.sheet(x, y + v, -0.165, wide, 0.07, 0x5a4030, NEAR)
  if (wide > 0.8) w.sheet(x, y, -0.16, 0.06, h, 0x5a4030, NEAR)
}
// Two slim arched windows under one moulding.
function pair(w, kit, x, y, high, trim, seed) {
  for (const s of side) slim(w, kit, { x: x + s * 0.4, y, w: 0.56, h: high, arch: true, seed: seed + s })
  if (kit.pen.dry) return
  w.ring({ x, y: y + high - 0.15, r: 0.86, t: 0.13, out: 0.08, tone: trim })
  w.box({ x, y: y - 0.16, z: 0, w: 1.7, h: 0.14, d: 0.12, tone: trim, faces: 'flrt', level: kit.levels.NEAR })
}
// The wide arch: a dark pane, or a lattice of tuff.
function wideArch(w, kit, x, y, wide, high, tone, lattice) {
  w.hole({ x, y, w: wide, h: high, depth: 0.5, arch: wide / 2, tone })
  if (kit.pen.dry) return
  if (!lattice) w.glass(x, y, -0.48, wide, high, { goods: 'home', depth: 4, seed: x })
  else w.sheet(x, y, -0.48, wide, high, 0x6b5236, 0, 'plaster')
  if (!lattice) return void [-1, 1].forEach((s) => w.sheet(x + (s * wide) / 6, y, -0.45, 0.07, high, 0x5b4331, kit.levels.NEAR, 'wood'))
  for (let i = 0; i < 5; i++) w.sheet(x, y + (i * high) / 5, -0.42, wide, 0.09, 0xcfa468, kit.levels.MIDDLE, 'plaster')
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) w.sheet(x - wide / 2 + ((i + (j % 2 ? 0.3 : 0.75)) * wide) / 5, y + (j * high) / 5, -0.43, 0.09, high / 5, 0xcfa468, kit.levels.MIDDLE, 'plaster')
}
// u runs from the lower end of the house up the hill. A place with "up" has it from
// left to right.
const toneOf = (w) => w.building.fact?.wall ?? 0xc49b78
function lane(w, kit, { up, n }) {
  const L = w.length,
    X = up ? (u) => u : (u) => L - u,
    wall = toneOf(w),
    trim = 0xd6b18c,
    odd = n % 2
  w.stone({ tone: wall, course: 0.4 })
  w.plinth({ tone: basalt, kind: 'ashlar', course: 0.5, top: Math.max(w.grade(0), w.grade(L)) + 0.35 })
  for (let i = 0; i < 4; i++) loggia(w, kit, X(2 + i * 1.95 + odd * 0.7), 6.75, 1.3, 3.1, wall, { door: i === 1 || i === 2 })
  pair(w, kit, X(2.3), 3.55, 1.75, trim, n * 5)
  pair(w, kit, X(11.9), 4, 1.75, trim, n * 5 + 2)
  if (!odd) pair(w, kit, X(12.2), 7.3, 1.75, trim, n * 5 + 3)
  else slim(w, kit, { x: X(12.6), y: 7.4, w: 0.9, h: 1.5, seed: n })
  wideArch(w, kit, X(7), 3.35, 2.7, 2.1, wall)
  for (const v of [-0.62, 0, 0.62]) slim(w, kit, { x: X(2.3) + v, y: 0.75, w: 0.4, h: 1.55, seed: n + v })
  for (const v of [-0.35, 0.35]) slim(w, kit, { x: X(10.6) + v, y: 0.95, w: 0.5, h: 1.45, seed: n + 3 + v })
  w.door({ x: X(6.9), w: 1.15, h: 2.3, y: 0.06, style: 'wood' })
  garden(w, kit, X, n)
  if (kit.pen.dry) return
  mixed(w, n, 24)
  w.band({ y: w.height - 0.2, h: 0.2, out: 0.06, tone: trim })
  w.sign({ x: X(5.7), y: w.grade(X(5.7)) + 2.1, w: 0.4, h: 0.26, text: String(w.building.profile.number), style: 'plate' })
}
// The ends that look down and up the hill, with one tall arch at the corner to the lane.
function end(w, kit, { up, n }) {
  const L = w.length,
    X = up ? (u) => u : (u) => L - u,
    wall = toneOf(w),
    trim = 0xd6b18c
  w.stone({ tone: wall, course: 0.4 })
  w.plinth({ tone: basalt, kind: 'ashlar', course: 0.5, top: Math.max(w.grade(0), w.grade(L)) + 0.35 })
  loggia(w, kit, X(1.8), 6.1, 1.9, 3.8, wall, { door: true })
  wideArch(w, kit, X(6.6), 2.9, 2.8, 1.9, wall, n % 3 === 0)
  pair(w, kit, X(1.8), 3.1, 1.7, trim, n * 3)
  for (const u of [5.1, 8.2]) slim(w, kit, { x: X(u), y: 7.1, w: 0.95, h: 1.75, arch: true, seed: n + u })
  for (const u of [1.4, 2.2, 8.4]) slim(w, kit, { x: X(u), y: 0.55, w: 0.5, h: 1.4, seed: n * 2 + u })
  if (kit.pen.dry) return
  w.ring({ x: X(1.8), y: 6.1 + 3.8 - 0.95, r: 1.1, t: 0.14, out: 0.08, tone: trim })
  mixed(w, n + 40, 12)
  w.band({ y: w.height - 0.2, h: 0.2, out: 0.06, tone: trim })
}
// A strip of garden behind a low wall that climbs with the lane in steps.
function garden(w, kit, X, n) {
  const { MIDDLE } = kit.levels,
    L = w.length,
    z = 3.4
  for (const [a, b] of [[0, 3], [3, 6.1], [7.7, 11.3], [11.3, L]]) {
    const [p, q] = [X(a), X(b)],
      wide = b - a,
      x = (p + q) / 2,
      g = [w.grade(p, z), w.grade(q, z)],
      lo = Math.min(...g) - 0.25,
      top = Math.max(...g) + 0.75
    w.solid({ x, z, w: wide, d: 0.4, h: 1, name: 'garden wall' })
    if (kit.pen.dry) continue
    w.box({ x, y: lo, z: z - 0.2, w: wide, h: top - lo, d: 0.4, tone: basalt, kind: 'ashlar', course: 0.4, faces: 'flrk' })
    w.box({ x, y: top, z: z - 0.26, w: wide + 0.05, h: 0.09, d: 0.52, tone: 0x8b8781, faces: 'flrkt' })
  }
  w.hedge({ x: X(3.2), z: 2.5, w: 4.6, d: 0.7, h: 0.9, tone: 0x46602f })
  if (n % 3) for (const u of [8.8, 10, 11.2]) w.bush({ x: X(u), z: 2.3, r: 0.5, h: 0.9 + noise(n + u) * 0.5 })
  else w.hedge({ x: X(10.4), z: 2.5, w: 4.2, d: 0.7, h: 1.1, tone: 0x51692f })
  // Spruces stand in the gaps between the houses, more of them on the left side.
  if (n < 7 || n % 3 === 0) w.tree({ x: X(L + 3.6), z: 1.6, h: 6.5 + noise(n * 3.3) * 3, kind: 'spruce', solid: true, grate: false })
  if (kit.pen.dry) return
  const x = X(5.6),
    y = w.grade(x, z) + 0.75
  w.post({ x, z, y, r: 0.035, h: 1, tone: 0x26272a, sides: 5, kind: 'metal', level: MIDDLE })
  for (const [v, r, t, h] of [[1, 0.07, 0.15, 0.09], [1.09, 0.15, 0.15, 0.1], [1.19, 0.15, 0.06, 0.1]]) w.post({ x, z, y: y + v, r, top: t, h, tone: 0xefe9da, sides: 9, kind: 'glow', level: MIDDLE })
}
