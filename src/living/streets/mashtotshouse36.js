// Mashtots Avenue 36, the corner with Pushkin Street, and Pushkin 35 that goes on from it:
// three floors of dark brown tuff, the top floor in rose plaster, a narrow flattened
// corner with a balcony on each floor and a pharmacy below.
//
// Measured in one picture of February 2023 (Wikimedia Commons), taken from across the
// avenue 45 m north of the corner. Its lines give the camera and all sizes to about
// 0.2 m. The real house is about 15.6 m high, the game has 13.8 m, so everything here is
// the real size times 0.885. A second picture of January 2023 shows the pavement on
// Pushkin by night. Seen: the avenue side up to s 17, Pushkin up to s 30. What lies
// beyond carries the rhythm on and is marked "guess".
import { noise } from '../kit.js'

const h36 = 218703436
const h35 = 82550815

export const takes = [
  [h36, 3, 4, 5],
  [h35, 2],
]
// The old trees, lawns and benches. Lamps and signals stay.
export const clear = [
  { from: [-6317.4, 3155.7], to: [-6278, 3191.5], width: 8.8, keep: ['lamps'], pave: true },
  { from: [-6313.5, 3153.5], to: [-6329, 3152.5], width: 11, keep: ['lamps'], pave: true },
  { from: [-6329, 3154.2], to: [-6349.5, 3176.4], width: 8, keep: ['lamps'], pave: true },
]
export const places = [
  { name: 'Mashtots 36, flattened corner', wall: [h36, 4], part: corner },
  { name: 'Mashtots 36, avenue, stairs and balconies', wall: [h36, 5], part: avenue },
  { name: 'Mashtots 36, avenue, far end', wall: [h36, 5], part: avenueEnd },
  { name: 'Mashtots 36, side to Pushkin', wall: [h36, 3], part: pushkin },
  { name: 'Pushkin 35, right half', wall: [h35, 2], part: next },
  { name: 'Pushkin 35, left half', wall: [h35, 2], part: nextEnd },
  { name: 'roof terrace', wall: [h36, 3], part: terrace },
  { name: 'roof of 35', wall: [h35, 2], part: tinRoof },
  { name: 'roof on the avenue', wall: [h36, 5], part: roofs },
  { name: 'pavement at the corner', wall: [h36, 4], part: pavement },
  { name: 'pavement on Pushkin', wall: [h36, 3], part: verge },
  { name: 'pavement at 35', wall: [h35, 2], part: vergeEnd },
  { name: 'pavement on the avenue', wall: [h36, 5], part: kerbside },
]
export function build(at, place, kit) {
  // The walls of the map lie behind the new ones, see "Fronts". They only close the house.
  if (!at.closed && place.name[0] !== 'p' && place.name[0] !== 'r') at.stone({ tone: low, kind: 'plaster', out: -0.7 })
  place.part(kit, kit.levels)
}

const low = 0x8a7a6f // grey-brown tuff on the avenue, which has the sun in the picture
const sooty = 0x665c57 // the same stone behind the balconies, black with smoke
const foot = 0x4b4745 // smooth dark slabs at the pavement
const smoky = 0x675853 // the same stone in the shade, on Pushkin and in the corner
const rose = 0xc6a69d // plaster of the top floor in the shade
const warm = 0xdbb99f // and on the avenue
const pale = 0xc3b0a0 // the same wall behind the balconies
const cream = 0xbfa67f
const tan = 0x9c7d6f // number 35, browner
const frieze = 0x8a6e63 // the course under the roof
const ledge = 0x8c7f76
const belt = 0x4a3f39
const gutter = 0x35312f
const slab = 0x8c7b70
const brown = 0x5b3a2b // window frames
const iron = 0x2b2a2c
const white = 0xd9d9d5
const grey = 0x8b8b8a

// Heights above the pavement
const roof = 13.8
const beltY = 10.05
const friezeY = 13.12
const ledgeY = 4.62
const footY = 1.05
// Windows as [lower edge, upper edge], doors stand on the floors of the balconies
const floor2 = [4.9, 6.27]
const floor3 = [7.95, 9.38]
const floor4 = [11.4, 12.66]
const landing = { 2: 4.02, 3: 6.88, 4: 10.72 }

// ---- Fronts ----
// On the map the flattened corner is 4.2 m wide. In the picture it is 2.5 m (in our
// scale), and that makes the house. So both long walls run on for 1.2 m and the corner
// stands 0.85 m further out. s is the way along a wall from there, away from the corner.
const P = { o: [-6321.83, 3157.65], d: [0.7403, 0.6723], n: [0.6723, -0.7403], left: true, coat: { stone: smoky, upper: rose } } // Pushkin
const A = { o: [-6324.32, 3157.75], d: [-0.6787, 0.7344], n: [-0.7344, -0.6787], coat: { stone: low, upper: warm } } // avenue
const step = 0.28 // the long parts stand a little before the corner part
const endP = 55.2
const endA = 29.87
const end36 = 15.35 // here Pushkin 35 begins on the map
const spot = ({ o, d, n }, s, out = 0) => [o[0] + d[0] * s + n[0] * out, o[1] + d[1] * s + n[1] * out]
// A piece of wall from s = from to s = to. w.u() turns s into the x of that wall.
function front(kit, side, from, to, out = 0) {
  const [a, b] = [spot(side, from, out), spot(side, to, out)],
    w = side.left ? kit.line(b, a, roof) : kit.line(a, b, roof)
  w.Y = 0
  w.coat = side.coat
  w.u = (s) => (side.left ? to - s : s - from)
  w.mid = (a, b) => w.u((a + b) / 2)
  return w
}
function chamfer(kit) {
  const w = kit.line(P.o, A.o, roof)
  w.Y = 0
  w.coat = P.coat
  w.u = (x) => x
  w.mid = (a, b) => (a + b) / 2
  return w
}

// Where a point of the map lies as seen from a frame
function local(w, [x, z]) {
  const [dx, dz] = [x - w.X, z - w.Z]
  return [dx * w.cos + dz * w.sin, -dx * w.sin + dz * w.cos]
}

// ---- Walls ----
// Brown stone, rose plaster above it, the ledges between them.
function shell(w, { from = 0, to = w.length, plaster = [[from, to, w.coat.upper]], tone = w.coat.stone } = {}, { MIDDLE }) {
  const x = (from + to) / 2,
    l = to - from
  w.stone({ tone, course, from, to, top: beltY })
  for (const [a, b, tone] of plaster) w.stone({ tone, kind: 'plaster', from: Math.min(a, b), to: Math.max(a, b), bottom: beltY, top: friezeY })
  w.stone({ tone: frieze, course: 0.36, from, to, bottom: friezeY })
  w.stone({ tone: foot, kind: 'plaster', from, to, top: footY, out: 0.04 })
  w.box({ x, y: ledgeY, w: l, h: 0.13, d: 0.07, tone: belt, faces: 'flrb', level: MIDDLE })
  w.box({ x, y: ledgeY + 0.13, w: l, h: 0.1, d: 0.14, tone: ledge, faces: 'flrtb' })
  w.box({ x, y: beltY - 0.05, w: l, h: 0.17, d: 0.1, tone: belt, faces: 'flrb', level: MIDDLE })
  w.box({ x, y: beltY + 0.12, w: l, h: 0.12, d: 0.2, tone: belt, faces: 'flrb' })
  w.quad([[from, beltY + 0.24, 0.2], [to, beltY + 0.24, 0.2], [to, beltY + 0.34, 0], [from, beltY + 0.34, 0]], ledge, { kind: 'plaster' })
}
// The blocks of this wall are light and dark ones in a jumble. Once all windows are
// drawn, about every fifth gets its own tone, between the windows.
const course = 0.28
// The same colour, darker or lighter
const shade = (tone, k) => [16, 8, 0].reduce((all, bit) => all + (Math.min(255, Math.round(((tone >> bit) & 255) * k)) << bit), 0)
const mix = [1.13, 0.86, 1.07, 0.9, 1.19, 0.82, 1.1, 0.93]
function jumble(w, { from = 0, to = w.length, tone = w.coat.stone, share = 0.2 }, { MIDDLE }) {
  const cell = 0.74,
    k = (n) => noise(w.seed + n * 0.77)
  for (let row = 4; row < 35; row++)
    for (let i = 0; i < Math.floor((to - from) / cell); i++) {
      const id = row * 97 + i
      if (k(id) > share) continue
      const l = 0.36 + 0.34 * k(id + 500),
        x = from + i * cell + l / 2 + k(id + 1000) * (cell - l - 0.02),
        y = row * course
      if (w.holes.some((q) => q.l < x + l / 2 + 0.1 && q.r > x - l / 2 - 0.1 && q.lo < y + course && q.hi > y)) continue
      if (y < ledgeY + 0.3 && y + course > ledgeY - 0.05) continue
      w.sheet(x, y + 0.012, 0.016, l, course - 0.024, shade(tone, mix[id % 8]), MIDDLE, 'plaster')
    }
}
// The end of a part that stands before its neighbour.
function edge(w, x, s, deep) {
  w.side(x, -0.3, footY, -deep, 0.04, s, foot, { kind: 'plaster' })
  w.side(x, footY, beltY, -deep, 0, s, w.coat.stone, { kind: 'ashlar', course })
  w.side(x, beltY, friezeY, -deep, 0, s, w.coat.upper, { kind: 'plaster' })
  w.side(x, friezeY, roof, -deep, 0, s, frieze, { kind: 'ashlar', course: 0.36 })
}
// The edge of the roof reaches 0.62 m out: brown boards below, a dark gutter in front.
const over = 0.62
function eave(w, from, to, z, { MIDDLE }) {
  w.box({ x: (from + to) / 2, y: 13.58, z: -0.5, w: to - from, h: 0.16, d: z + 0.5, tone: gutter, kind: 'metal', faces: 'flr' })
  w.quad([[from, 13.5, 0], [to, 13.5, 0], [to, 13.58, z], [from, 13.58, z]], 0x6d594c, { kind: 'wood', shade: 0.7 })
  w.quad([[from, 13.74, z], [to, 13.74, z], [to, 13.98, -0.6], [from, 13.98, -0.6]], 0x5b5654, { kind: 'metal' })
  w.box({ x: (from + to) / 2, y: 13.66, z, w: to - from, h: 0.09, d: 0.07, tone: 0x4a4543, kind: 'metal', faces: 'ftb', level: MIDDLE })
}
// The glass picks curtains and night lamps by a number, see materials.js: from 0.86 on
// the pane is bare. In the picture most of them are dark. lit: a lamp burns at night.
function seedFor(w, x, y, bare, lit) {
  for (let i = 0; i < 300; i++) {
    const n = noise(w.seed + x * 3.1 + y * 17.3 + i),
      v = (n * 3.7) % 1
    if (n > 0.02 && n < 0.97 && (bare ? v > 0.87 : v < 0.7) && (n * 17.3) % 1 > 0.55 === lit) return i
  }
  return 0
}
// A window from a to b with the heights [y, top].
function pane(w, a, b, [y, top], o = {}) {
  const x = w.mid(a, b),
    k = noise(a * 7.7 + y * 3.1)
  w.window({ x, y, w: Math.abs(b - a), h: top - y, depth: 0.17, sill: null, frame: brown, seed: seedFor(w, x, y, k > 0.3, k * 7 % 1 > 0.55), ...o })
}
// A flat strip where the next house begins (guess). It hides the belts of that house,
// which reach 0.35 m into this wall.
function joint(w, x) {
  w.pier({ x, w: 0.4, bottom: footY, top: beltY, out: 0.13, tone: w.coat.stone, course, cap: false })
  w.pier({ x, w: 0.4, bottom: beltY, top: 13.5, out: 0.13, tone: w.coat.upper, kind: 'plaster', cap: false })
  w.box({ x, y: -0.4, w: 0.4, h: footY + 0.4, d: 0.17, tone: foot, kind: 'plaster', faces: 'flrt' })
}
// A rain pipe with the box that collects the water under the roof.
function pipe(w, x, { from = 0.1, to = 12.9, tone = iron, top = w.coat.upper } = {}, { MIDDLE }) {
  w.box({ x, y: from, z: 0.05, w: 0.12, h: beltY - from, d: 0.11, tone, kind: 'metal', faces: 'flr' })
  if (to < 12) return
  w.box({ x, y: beltY, z: 0.05, w: 0.12, h: to - beltY, d: 0.11, tone: top, kind: 'metal', faces: 'flr' })
  w.box({ x, y: beltY - 0.12, z: 0.03, w: 0.21, h: 0.42, d: 0.24, tone: grey, kind: 'metal', faces: 'flrtb', level: MIDDLE })
  w.quad([[x - 0.09, to, 0.17], [x + 0.09, to, 0.17], [x + 0.16, 13.35, 0.68], [x - 0.16, 13.35, 0.68]], top, { kind: 'metal' })
  for (const s of [-1, 1]) w.quad([[x + s * 0.09, to - 0.02, 0.05], [x + s * 0.09, to, 0.17], [x + s * 0.16, 13.35, 0.68], [x + s * 0.16, 13.35, 0.34]], top, { kind: 'metal', level: MIDDLE })
  w.box({ x, y: 13.35, z: 0.36, w: 0.36, h: 0.3, d: 0.34, tone: 0x7f736f, kind: 'metal', faces: 'flrtb' })
}

// ---- Balconies ----
// The open front and sides of a balcony as pieces [middle x, middle z, length, front?].
const rims = (l, r, out) => [[(l + r) / 2, out, r - l, true], [l, out / 2, out, false], [r, out / 2, out, false]]
function plate(w, l, r, y, out, { thick = 0.2, tone = slab }) {
  w.box({ x: (l + r) / 2, y: y - thick, w: r - l, h: thick, d: out, tone, kind: 'plaster', faces: 'flrt' })
  w.quad([[l, y - thick, 0], [r, y - thick, 0], [r, y - thick, out], [l, y - thick, out]], tone, { kind: 'plaster', shade: 0.35 })
}
function rails(w, l, r, y, out, heights, tone, thick, level) {
  for (const v of heights)
    for (const [x, z, n, face] of rims(l + 0.04, r - 0.04, out - 0.05)) w.box({ x, y: y + v, z: face ? z - thick / 2 : z - n / 2, w: face ? n + thick : thick, h: thick, d: face ? thick : n, tone, kind: 'metal', faces: face ? 'fktb' : 'lrtb', level })
}
// Upright bars. belly: how far they bend out. Every fourth one is still there from afar.
function bars(w, l, r, y, out, { h = 0.85, gap = 0.14, tone = iron, belly = 0, open = '' }, { MIDDLE, NEAR }) {
  for (const [i, [x, z, n, face]] of rims(l + 0.04, r - 0.04, out - 0.05).entries()) {
    if (open.includes('flr'[i])) continue
    const m = Math.max(2, Math.round(n / gap)),
      side = face ? 0 : x < (l + r) / 2 ? -1 : 1
    for (let j = 0; j <= m; j++) {
      const t = (j / m - 0.5) * n,
        [u, v] = face ? [x + t, z] : [x, z + t],
        o = { sides: 3, tone, kind: 'metal', level: j % 4 ? NEAR : MIDDLE }
      if (!belly) w.limb([u, y, v], [u, y + h, v], 0.011, 0.011, o)
      else {
        const bend = [u + side * belly, y + h * 0.3, v + (face ? belly : 0)]
        w.limb([u, y, v], bend, 0.012, 0.012, o)
        w.limb(bend, [u, y + h, v], 0.012, 0.012, o)
      }
    }
  }
}
// A double door on a balcony
const door = (w, a, b, y, top, o) => pane(w, a, b, [y, top], { panes: 'two', ...o })

// ---- The flattened corner ----
function corner(kit, L) {
  const { MIDDLE, NEAR } = L,
    w = chamfer(kit),
    wide = w.length
  shell(w, {}, L)
  // The two short pieces beside it, up to the pipes
  const p = front(kit, P, 0, 1.95),
    a = front(kit, A, 0, 2.95)
  shell(p, {}, L)
  shell(a, {}, L)
  roofCorner(w, L)

  // Doors and balconies. The lower two are thin iron, the top one is newer.
  door(w, 0.64, 1.78, landing[4], 12.72, { frame: 0x4d2a1f })
  door(w, 0.68, 1.72, landing[3], 9.36, { frame: 0x7a6a50 })
  door(w, 0.68, 1.72, landing[2], 6.3, { frame: 0x4d3a30 })
  w.sheet(1.2, 8.2, -0.13, 0.86, 1.06, 0x957f56, MIDDLE, 'cloth')
  const o = { thick: 0.15, tone: 0x9d8c84 }
  for (const f of [2, 3, 4]) plate(w, 0.16, 2.3, landing[f], 0.72, o)
  for (const f of [2, 3]) {
    rails(w, 0.16, 2.3, landing[f], 0.72, [0.9, 0.08], iron, 0.035, MIDDLE)
    bars(w, 0.16, 2.3, landing[f], 0.72, { h: 0.92 }, L)
  }
  // The top one has a pattern of nested squares.
  const rust = 0x5d4037
  rails(w, 0.16, 2.3, landing[4], 0.72, [0.9, 0.06], rust, 0.035, 0)
  for (const x of [0.2, 0.62, 1.84, 2.26]) w.limb([x, landing[4], 0.67], [x, landing[4] + 0.9, 0.67], 0.018, 0.018, { sides: 4, tone: rust, kind: 'metal' })
  for (const [l, r] of [[0.28, 0.54], [0.7, 1.76], [1.92, 2.18]])
    for (const v of [0.22, 0.72]) w.box({ x: (l + r) / 2, y: landing[4] + v, z: 0.655, w: r - l, h: 0.025, d: 0.025, tone: rust, faces: 'fktb', level: NEAR })
  for (const x of [0.28, 0.54, 0.7, 1.76, 1.92, 2.18]) w.box({ x, y: landing[4] + 0.22, z: 0.655, w: 0.025, h: 0.5, d: 0.025, tone: rust, faces: 'flrk', level: NEAR })
  // The small tiled canopy over it, and a plain sheet one floor below
  canopy(w, 0.02, 2.42, { y: 13.62, back: 0.56, z: 1.0, front: 12.98, tone: 0x7d8389, under: 0xb08f82, rows: 4 }, L)
  w.box({ x: 1.35, y: 9.66, w: 1.9, h: 0.05, d: 0.75, tone: 0xa8a49c, kind: 'metal', faces: 'flrtb', level: MIDDLE })

  // Pushkin side of the corner: no windows, only air conditioners
  for (const y of [6.05, 9.1, 11.85]) p.aircon({ x: p.u(0.62), y })
  pipe(p, p.u(1.84), {}, L)

  // Avenue side: one wide window on each floor
  const three = { panes: 'three' }
  pane(a, 0.67, 2.2, floor4, three)
  pane(a, 0.67, 2.15, [7.95, 9.5], { ...three, frame: 0x8b7b66 })
  pane(a, 0.75, 2.2, floor2, three)
  pharmacy(p, w, a, wide, L)
  for (const q of [p, w, a]) jumble(q, {}, L)
}
// A sloping canopy between l and r. y: at the wall, front: its lower front edge.
function canopy(w, l, r, { y, z, back = 0, front: lo, tone, under, rows = 4, fringe = 0.14 }, { MIDDLE, NEAR }) {
  const x = (l + r) / 2
  w.quad([[l, lo, z], [r, lo, z], [r, y, back], [l, y, back]], tone, { kind: 'metal' })
  // Rows of tiles
  for (let i = 1; i < rows; i++) {
    const t = i / rows
    w.box({ x, y: lo + (y - lo) * t - 0.01, z: z + (back - z) * t - 0.03, w: r - l, h: 0.035, d: 0.06, tone, kind: 'metal', faces: 'ft', level: MIDDLE })
  }
  // A fringe of round tongues along the front
  const n = Math.max(2, Math.round((r - l) / 0.22))
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => l + ((r - l) * k) / n)
    w.quad([[a + 0.03, lo - fringe, z], [b - 0.03, lo - fringe, z], [b, lo, z], [a, lo, z]], tone, { kind: 'metal', level: NEAR, shade: 0.9 })
  }
  w.sheet(x, lo - fringe * 0.7, z - 0.01, r - l, fringe * 0.7, tone, MIDDLE, 'metal')
  // The boarded underside and the two ends
  w.quad([[l, lo - 0.02, 0], [r, lo - 0.02, 0], [r, lo - 0.02, z - 0.02], [l, lo - 0.02, z - 0.02]], under, { kind: 'wood', shade: 0.8 })
  for (const [u, s] of [[l, -1], [r, 1]]) {
    const q = [[u, lo, 0], [u, lo, z], [u, y, back], [u, y, 0]]
    w.quad(s > 0 ? [q[1], q[0], q[2], q[3]] : q, under, { kind: 'plaster' })
  }
}
// The roof where the three walls meet. The edge turns with them, and a flat piece
// closes the gap to the old roof, whose corner lies 0.85 m further back.
function roofCorner(w, { MIDDLE }) {
  const to = (side, s, out) => local(w, spot(side, s, out))
  // How far the edge line moves along the walls at the two bends
  const bend = (angle) => over * Math.tan(((angle / 2) * Math.PI) / 180)
  const [bp, ba] = [bend(42.2), bend(47.3)]
  const line = [to(P, 1.95, over), [-bp, over], [w.length + ba, over], to(A, 2.95, over)]
  const back = [to(P, 1.95, -0.6), to(P, 1.3, -0.6), to(A, 1.2, -0.6), to(A, 2.95, -0.6)]
  const wall = [to(P, 1.95, 0), [0, 0], [w.length, 0], to(A, 2.95, 0)]
  for (let i = 0; i < 3; i++) {
    const [a, b, c, d, e, f] = [line[i], line[i + 1], back[i + 1], back[i], wall[i + 1], wall[i]]
    w.quad([[a[0], 13.58, a[1]], [b[0], 13.58, b[1]], [b[0], 13.74, b[1]], [a[0], 13.74, a[1]]], gutter, { kind: 'metal' })
    w.quad([[f[0], 13.5, f[1]], [e[0], 13.5, e[1]], [b[0], 13.58, b[1]], [a[0], 13.58, a[1]]], 0x6d594c, { kind: 'wood', shade: 0.7 })
    w.quad([[a[0], 13.74, a[1]], [b[0], 13.74, b[1]], [c[0], 13.98, c[1]], [d[0], 13.98, d[1]]], 0x5b5654, { kind: 'metal' })
  }
  // Red tin on the corner, before the grey end of the old roof, and a satellite dish
  const tin = 0x8f4a3a,
    [k, m] = [to(P, 1.3, 0.05), to(A, 1.25, 0.05)]
  w.quad([[-0.5, 13.92, -0.2], [2.8, 13.92, -0.2], [m[0], 14.0, m[1]], [k[0], 14.64, k[1]]], tin, { kind: 'metal' })
  w.quad([[k[0], 13.9, k[1]], [-0.5, 13.92, -0.2], [k[0], 14.64, k[1]], [k[0], 14.64, k[1]]], tin, { kind: 'metal' })
  dish(w, 1.75, 14.62, -0.35, 0.42, MIDDLE)
}
function dish(w, x, y, z, r, level) {
  w.disc({ x, y, z, r, tone: 0xb4aea6, sides: 12, upright: true })
  w.disc({ x, y, z: z - 0.03, r, tone: 0x6b6763, sides: 12, upright: true, level })
  w.limb([x, 13.8, z - 0.1], [x, y, z - 0.04], 0.03, 0.03, { sides: 4, tone: 0x4a4745, kind: 'metal', level })
  w.limb([x, y - r * 0.9, z], [x + 0.05, y - 0.1, z + 0.42], 0.012, 0.012, { sides: 3, tone: 0x4a4745, kind: 'metal', level })
}

// ---- The pharmacy at the corner ----
const paper = 0xdcdfe2
const ink = '#33307c'
function pharmacy(p, w, a, wide, L) {
  const { MIDDLE, NEAR } = L,
    [y, h, out] = [2.98, 0.56, 0.36]
  // One white band round the corner. Its ends meet at the two bends. On Pushkin it runs
  // on before the pipe and the wall that stands forward there.
  const bendP = out * Math.tan((21.1 * Math.PI) / 180),
    bendA = out * Math.tan((23.6 * Math.PI) / 180)
  for (const [q, l, r] of [[p, p.u(1.95) - 0.55, p.u(0) + bendP], [w, -bendP, wide + bendA], [a, -bendA, a.u(2.72)]]) q.box({ x: (l + r) / 2, y, z: out - 0.16, w: r - l, h, d: 0.16, tone: paper, faces: 'flrtb' })
  const words = (q, x, v, width, height, text, o = {}) => {
    const z = out + 0.012
    q.words([[x - width / 2, v, z], [x + width / 2, v, z], [x + width / 2, v + height, z], [x - width / 2, v + height, z]], { text, fg: ink, w: width, h: height, lit: true, ...o })
  }
  words(p, p.mid(0.72, 2.42), y + 0.05, 1.7, 0.46, 'ԴԵՂԱՏՈՒՆ')
  words(a, a.mid(0.12, 1.82), y + 0.05, 1.7, 0.46, 'ԴԵՂԱՏՈՒՆ')
  for (const x of [0.42, 2.02]) words(w, x, y + 0.26, 0.74, 0.22, 'PHARMACY')
  for (const [q, l, r, v] of [[p, 0.05, 0.6, 0.27], [w, 0.05, 0.78, 0.2], [w, 1.66, 2.42, 0.2]]) q.box({ x: q.mid(l, r), y: y + v, z: out, w: r - l, h: 0.025, d: 0.012, tone: 0x4a4790, faces: 'f', level: NEAR })
  // The round shield at the end carries the name in plain letters, not the emblem.
  const x = a.mid(2.05, 2.75)
  for (const [r, tone, z] of [[0.4, paper, 0.5], [0.36, 0x4a4790, 0.516], [0.325, paper, 0.532]]) a.disc({ x, y: y + 0.32, z, r, tone, sides: 16, upright: true, level: r > 0.38 ? 0 : MIDDLE })
  a.post({ x, y: y + 0.1, z: 0.4, r: 0.09, h: 0.4, tone: paper, level: MIDDLE })
  a.words([[x - 0.27, y + 0.17, 0.545], [x + 0.27, y + 0.17, 0.545], [x + 0.27, y + 0.47, 0.545], [x - 0.27, y + 0.47, 0.545]], { text: 'ԳԵԴԵՈՆ\nՌԻԽՏԵՐ', fg: ink, font: 'narrow', w: 0.54, h: 0.3, lit: true, level: MIDDLE })
  // The green cross stands off the band.
  cross(w, 1.23, y + 0.36, L)

  // Door in the corner, tall white windows on both sides of it
  w.door({ x: 1.2, w: 1.12, h: 2.05, y: 0.02, depth: 0.24, style: 'glass', frame: white, goods: 'pharmacy', fanlight: 0.62 })
  w.box({ x: 1.2, y: 2.05, z: -0.2, w: 1.12, h: 0.26, d: 0.1, tone: paper, faces: 'fb', level: MIDDLE })
  tall(a, 0.35, 2.35, { y: 0.74, h: 2.2, transom: 0.4 }, L)
  // A white film on the lower right pane
  a.sheet(a.mid(1.42, 2.28), 0.8, -0.17, 0.82, 0.98, 0xc9ced6, MIDDLE)
  machine(w, 2.16, 0.5, 1.84, { tone: 0x4a4b50, head: paper, screen: 0x46617c, z: 0.12 }, L)

  // The other bank machine stands in a steel case on the Pushkin side, a window above it.
  p.window({ x: p.mid(0.35, 1.45), y: 2.33, w: 1.1, h: 0.62, depth: 0.17, panes: 'two', frame: white, sill: null, seed: seedFor(p, p.mid(0.35, 1.45), 2.33, true, true) })
  const box = p.mid(0.25, 1.75)
  p.box({ x: box, y: 0, w: 1.5, h: 2.26, d: 0.4, tone: 0x77797b, kind: 'metal', faces: 'flrt' })
  p.box({ x: box, y: 1.94, z: 0.36, w: 1.62, h: 0.34, d: 0.1, tone: 0x8f9192, kind: 'metal' })
  p.words([[box - 0.7, 1.99, 0.475], [box + 0.4, 1.99, 0.475], [box + 0.4, 2.23, 0.475], [box - 0.7, 2.23, 0.475]], { text: 'ԲԱՆԿՈՄԱՏ', fg: '#26282b', w: 1.1, h: 0.24, level: MIDDLE })
  p.sheet(box - 0.02, 0.9, 0.412, 0.92, 0.98, 0x3f8a4d, MIDDLE)
  p.sheet(box - 0.02, 0.96, 0.426, 0.8, 0.86, 0xb9bdbd, MIDDLE)
  p.sheet(box - 0.02, 1.16, 0.44, 0.5, 0.42, 0x39465a, MIDDLE)
  p.sheet(box - 0.02, 1.02, 0.44, 0.4, 0.08, 0x55585c, NEAR)
}
// A window of white frames up to the band, as in a shop of the nineties. Its glass is
// dark by day, a lamp burns behind it at night.
function tall(w, s0, s1, { y, h, transom, frame = white }, { MIDDLE }) {
  const x = w.mid(s0, s1),
    l = Math.abs(s1 - s0),
    z = -0.2
  w.hole({ x, y, w: l, h, depth: 0.2 })
  w.glass(x, y, z, l, h, { goods: 'home', depth: 3, seed: seedFor(w, x, y, true, true) })
  for (const u of [-1, 1]) w.sheet(x + u * (l / 2 - 0.05), y, z + 0.03, 0.1, h, frame)
  w.sheet(x, y, z + 0.03, 0.09, h, frame)
  for (const v of [y, y + h - transom, y + h - 0.08]) w.sheet(x, v, z + 0.032, l, 0.09, frame, MIDDLE)
}
function cross(w, x, y, { MIDDLE, NEAR }) {
  const neon = 0x35d873,
    dark = 0x1d2a26,
    [r, t, z] = [0.31, 0.12, 0.54]
  for (const [a, b] of [[r, t], [t, r]]) w.box({ x, y: y - b, z: 0.43, w: 2 * a, h: 2 * b, d: z - 0.43 + (a > b ? 0.003 : 0), tone: dark })
  // The tube along its rim
  const rim = [[-t, -r], [t, -r], [t, -t], [r, -t], [r, t], [t, t], [t, r], [-t, r], [-t, t], [-r, t], [-r, -t], [-t, -t]]
  for (const [i, [a, b]] of rim.entries()) {
    const [c, d] = rim[(i + 1) % rim.length]
    w.box({ x: x + (a + c) / 2, y: y + Math.min(b, d) - 0.018, z, w: Math.abs(a - c) + 0.036, h: Math.abs(b - d) + 0.036, d: 0.02, tone: neon, kind: 'glow', faces: 'f', level: MIDDLE })
  }
  w.words([[x - 0.29, y - 0.09, z + 0.022], [x + 0.29, y - 0.09, z + 0.022], [x + 0.29, y + 0.09, z + 0.022], [x - 0.29, y + 0.09, z + 0.022]], { text: 'ԴԵՂԱՏՈՒՆ', fg: '#3de07c', font: 'narrow', w: 0.58, h: 0.18, lit: true, level: NEAR })
  w.box({ x, y: y - 0.03, z: 0.34, w: 0.08, h: 0.06, d: 0.1, tone: iron, level: NEAR })
}
function machine(w, x, wide, h, { tone, head, screen, z }, { MIDDLE, NEAR }) {
  w.box({ x, y: 0, w: wide, h, d: z, tone, kind: 'metal', faces: 'flrt' })
  w.sheet(x, h - 0.42, z + 0.014, wide, 0.42, head, MIDDLE)
  w.sheet(x, 1.0, z + 0.014, wide * 0.74, 0.3, screen, MIDDLE)
  for (const y of [0.86, 0.66]) w.sheet(x, y, z + 0.014, wide * 0.5, 0.05, 0x1e2024, NEAR)
  w.sheet(x + 0.1, 0.4, z + 0.014, 0.18, 0.2, 0xa9adb0, NEAR)
}

// ---- The avenue ----
function avenue(kit, L) {
  const { MIDDLE, NEAR } = L
  stairs(kit, 2.95, L)
  // Balcony bay, up to the next pipe
  const w = front(kit, A, 7.05, 16.95)
  shell(w, { tone: sooty, plaster: [[0, w.u(13.3), 0xcfc4b8], [w.u(13.3), w.length, warm]] }, L)
  eave(w, 0, w.length, over, L)
  balconyBay(w, 7.05, L)
  pipe(w, w.u(7.2), { from: 4.1 }, L)
  // Its water crosses to the pipe beside the door.
  w.limb([w.u(7.2), 4.05, 0.1], [w.u(6.0), 3.72, 0.1 + step], 0.07, 0.07, { tone: grey, kind: 'metal' })
  pipe(w, w.u(16.85), {}, L)

  // Two tall windows with frames of pale stone, worn mesh before their lower half
  const stone = 0x94867f
  for (const [i, [a, b]] of [[7.35, 8.62], [9.47, 10.72]].entries()) {
    const [y, h, x, l] = [0.68, 2.44, w.mid(a, b), b - a]
    w.hole({ x, y, w: l, h, depth: 0.32 })
    w.glass(x, y, -0.32, l, h, { goods: 'phones', depth: 3, near: false })
    w.box({ x: x + l * 0.3, y, z: -0.32, w: 0.1, h, d: 0.05, tone: iron, faces: 'flr', level: MIDDLE })
    for (const [d, t] of [[0, 0.09], [0.1, 0.17]]) {
      for (const s of [-1, 1]) w.box({ x: x + s * (l / 2 + d + t / 2), y: 0.62, w: t, h: h + 0.06 + d, d: 0.06 + d * 0.5, tone: stone, kind: 'plaster', faces: 'flr' })
      w.box({ x, y: y + h + d, w: l + 2 * (d + t), h: t, d: 0.06 + d * 0.5, tone: stone, kind: 'plaster', faces: 'flrtb' })
    }
    w.quad([[x - l / 2, y + 0.05, -0.05], [x + l / 2, y + 0.05, -0.05], [x + l / 2, y + 0.8, -0.05], [x - l / 2, y + 0.8, -0.05]], 0x75736f, { kind: 'carved', level: NEAR, uv: [[0, 1], [1.2, 1], [1.2, 1.999], [0, 1.999]] })
    for (const v of [0.02, 0.82]) w.box({ x, y: y + v, z: -0.07, w: l, h: 0.04, d: 0.05, tone: 0x8f8d88, kind: 'metal', level: MIDDLE })
    w.sheet(x - 0.02, y + 0.84, -0.27, 0.4 + 0.2 * i, 0.5, 0xb9b8b2, NEAR)
  }
  // RenAlex, electronics, has its pin here in the map data of December 2026.
  w.sign({ x: w.mid(7.35, 10.72), y: 3.42, w: 1.9, h: 0.36, text: 'RenAlex', style: 'letters', fg: '#d8d6d0' })
  w.aircon({ x: w.u(7.0) + 0.16, y: 1.12 })
  // Orange paint and a small shop in the basement below them
  const orange = 0xae6440
  w.stone({ tone: orange, kind: 'plaster', from: w.u(8.75), to: w.length, top: 0.6, out: 0.07 })
  w.box({ x: w.mid(7.7, 8.7), y: 0, z: 0.03, w: 0.9, h: 0.36, d: 0.06, tone: 0xb9b6ae, faces: 'flrt', level: MIDDLE })
  w.sheet(w.mid(7.7, 8.7), 0.02, 0.1, 0.72, 0.28, 0x24272a, MIDDLE)
  w.box({ x: w.mid(7.35, 8.3), y: 0.38, z: 0.05, w: 0.95, h: 0.24, d: 0.05, tone: 0x57c23c, kind: 'glow', level: MIDDLE })
  tavern(w, L)
  jumble(w, { tone: sooty }, L)
}
// The stair bay stands forward. Its windows lie between the floors.
function stairs(kit, from, L, { real = true } = {}) {
  const { MIDDLE, NEAR } = L,
    w = front(kit, A, from, from + 4.1, step),
    s = (v) => from + v
  shell(w, {}, L)
  eave(w, 0, w.length, over - step, L)
  edge(w, 0, -1, step)
  edge(w, w.length, 1, step)
  const metal = { frame: 0xc3c8c6 }
  pane(w, s(1.25), s(2.5), [11.35, 12.7], { panes: 'cross', ...metal })
  pane(w, s(1.2), s(2.45), [8.57, 9.5], { panes: 'two', ...metal })
  for (const [y, top] of [[5.86, 8.02], [3.15, 5.2]]) {
    pane(w, s(1.2), s(2.45), [y, top], { panes: 'two', ...metal, seed: seedFor(w, w.mid(s(1.2), s(2.45)), y, true, true) })
    w.sheet(w.mid(s(1.2), s(2.45)), y + (top - y) * 0.5, -0.125, 1.25, 0.09, metal.frame, MIDDLE)
  }
  w.box({ x: w.mid(s(1.1), s(2.55)), y: 3.02, z: 0, w: 1.45, h: 0.12, d: 0.08, tone: ledge, level: MIDDLE })
  pipe(w, w.u(s(0.08)), { from: real ? 3.05 : 0.1 }, L)
  w.door({ x: w.mid(s(1.12), s(2.4)), w: 1.28, h: 1.98, y: 0.17, depth: 0.22, style: 'iron', frame: 0x2f363d, steps: 'granite' })
  w.sheet(w.mid(s(1.12), s(2.4)) - 0.06, 1.46, -0.17, 0.98, 0.6, 0x14171b, MIDDLE)
  jumble(w, {}, L)
  w.box({ x: w.mid(s(1.6), s(2.2)), y: 2.42, w: 0.55, h: 0.24, d: 0.12, tone: 0xb5b3aa, level: MIDDLE })
  if (!real) return
  // A silver pipe runs across, over the door and down beside it.
  const tube = (a, b) => w.limb(a, b, 0.075, 0.075, { sides: 6, tone: 0xa5a29d, kind: 'metal' })
  tube([w.u(s(0.08)), 3.1, 0.1], [w.u(s(0.2)), 2.95, 0.12])
  tube([w.u(s(0.2)), 2.95, 0.12], [w.u(s(2.75)), 2.52, 0.12])
  tube([w.u(s(2.75)), 2.52, 0.12], [w.u(s(2.95)), 2.3, 0.12])
  tube([w.u(s(2.95)), 2.3, 0.12], [w.u(s(2.95)), 0.05, 0.12])
  tube([w.u(s(3.05)), 3.72, 0.1], [w.u(s(2.95)), 2.3, 0.12])
  // Two lamps like ears on the wall
  for (const u of [0.95, 3.35]) for (const [d, y] of [[-0.12, 4.72], [0.1, 4.5]]) w.box({ x: w.u(s(u)) + d, y, z: 0.05, w: 0.22, h: 0.13, d: 0.22, tone: 0xaaa59b, level: NEAR })
  // Liberty pub: a round shield over a case of boards left of the door
  const x = w.u(s(0.52))
  w.box({ x, y: 0, w: 0.95, h: 1.02, d: 0.42, tone: 0x7c4327, kind: 'wood', faces: 'flr' })
  w.box({ x, y: 1.02, w: 1.03, h: 0.13, d: 0.48, tone: 0xa2867a, kind: 'plaster', faces: 'flrtb' })
  w.quad([[x - 0.42, 1.15, 0.4], [x + 0.42, 1.15, 0.4], [x + 0.3, 2.1, 0.06], [x - 0.3, 2.1, 0.06]], 0x8f8279, { kind: 'plaster' })
  for (const k of [-1, 1]) w.quad([[x + k * 0.42, 1.15, 0], [x + k * 0.42, 1.15, 0.4], [x + k * 0.3, 2.1, 0.06], [x + k * 0.3, 2.1, 0]], 0x8f8279, { kind: 'plaster', level: MIDDLE })
  w.post({ x: x - 0.1, y: 1.5, z: 0.22, r: 0.05, h: 0.3, tone: iron, level: MIDDLE })
  for (const [r, tone, z] of [[0.47, 0xb99a2e, 0.46], [0.36, 0x22402c, 0.475]]) w.disc({ x: x - 0.1, y: 1.66, z, r, tone, sides: 16, upright: true })
  w.disc({ x: x - 0.1, y: 1.66, z: 0.44, r: 0.47, tone: 0x3d3a22, sides: 16, upright: true, level: MIDDLE })
  w.words([[x - 0.42, 1.55, 0.49], [x + 0.22, 1.55, 0.49], [x + 0.22, 1.77, 0.49], [x - 0.42, 1.77, 0.49]], { text: 'Լիբերթի', fg: '#d9b93f', w: 0.64, h: 0.22, lit: true, level: MIDDLE })
}
// Two windows and two doors on each floor, the doors on long balconies. at: its left end
function balconyBay(w, at, L, { real = true } = {}) {
  const { MIDDLE, NEAR } = L,
    s = (v) => at + v,
    pale = { frame: 0xc9cbc8 }
  pane(w, s(0.35), s(1.5), floor4, pale)
  door(w, s(2.7), s(3.5), landing[4], 12.6, pale)
  door(w, s(6.1), s(6.95), landing[4], 12.6, pale)
  pane(w, s(7.85), s(8.9), floor4, pale)
  pane(w, s(0.1), s(1.25), [7.92, 9.36], pale)
  door(w, s(2.25), s(3.35), landing[3], 9.2, pale)
  door(w, s(6.1), s(6.9), landing[3], 9.2, { frame: 0x6b5343 })
  pane(w, s(8.15), s(9.0), floor3, { frame: 0x6b5343 })
  pane(w, s(0.12), s(1.3), floor2)
  door(w, s(2.25), s(3.45), landing[2], 6.28)
  door(w, s(6.15), s(6.9), landing[2], 6.28, pale)
  pane(w, s(8.0), s(8.95), [4.86, 6.2], pale)
  const [l, r] = [w.u(s(1.95)), w.u(s(8.6))],
    cut = w.u(s(5.25))
  for (const [f, out] of [[2, 0.95], [3, 0.95], [4, 1.02]]) {
    const y = landing[f]
    plate(w, l, r, y, out, { thick: 0.19, tone: f === 4 ? 0x97857a : 0x86766b })
    // The left flat has a black railing, the right one thin grey bars.
    const plain = 0x8f8b85
    rails(w, l, cut, y, out, [0.88, 0.1], iron, 0.045, MIDDLE)
    bars(w, l, cut, y, out, { h: 0.9, belly: f === 4 ? 0.08 : 0, open: 'r' }, L)
    rails(w, cut + 0.05, r, y, out, [0.84, 0.1], plain, 0.03, MIDDLE)
    bars(w, cut + 0.05, r, y, out, { h: 0.86, gap: 0.2, tone: plain, open: 'l' }, L)
  }
  if (!real) {
    for (const [u, y] of [[2.2, 11.9], [5.4, 8.9], [7.4, 5.4]]) w.aircon({ x: w.u(s(u)), y })
    return
  }
  // A bent white sheet over the top balcony, on thin ribs
  const [a, b] = [w.u(s(1.5)), w.u(s(5.3))],
    arc = (i) => [13.1 - 0.42 * (i / 4) ** 2, 0.05 + 0.95 * Math.sin((i / 4) * 1.4)]
  for (let i = 0; i < 4; i++) {
    const [[y, z], [v, q]] = [arc(i), arc(i + 1)]
    w.quad([[a, v, q], [b, v, q], [b, y, z], [a, y, z]], 0xcfcac2, { kind: 'cloth' })
    for (let j = 0; j < 5; j++) w.limb([a + ((b - a) * j) / 4, v - 0.03, q], [a + ((b - a) * j) / 4, y - 0.03, z], 0.014, 0.014, { sides: 3, tone: iron, kind: 'metal', level: NEAR })
  }
  for (const [u, y] of [[2.3, 12.02], [5.65, 12.0], [4.55, 8.85], [2.62, 5.62], [7.35, 4.15], [8.25, 4.15]]) w.aircon({ x: w.u(s(u)), y })
  // Dry vines on the top balcony, washing and plants
  const k = (n) => noise(n * 3.3 + 5)
  for (let i = 0; i < 12; i++) {
    const [x, y, z, q] = [w.u(s(4.4 + k(i) * 1.3)), landing[4] + 0.3 + k(i + 40) * 1.1, 0.35 + k(i + 80) * 0.5, 0.32]
    w.leaves([[x - q, y - q, z], [x + q, y - q, z + 0.1], [x + q, y + q, z + 0.1], [x - q, y + q, z]], [0x8a8a5c, 0xa39f72, 0x6f7a48][i % 3], 4 + (i % 2), i % 3 ? NEAR : MIDDLE)
  }
  w.sheet(w.u(s(4.05)), landing[4] + 0.12, 0.82, 0.55, 0.5, 0x4d6787, MIDDLE, 'cloth')
}
// The beer house at the end of the picture: yellow frames, dark glass, an orange foot.
// Of its sign only the first letters can be read, so it carries the plain word.
function tavern(w, { MIDDLE, NEAR }) {
  const yellow = 0xc4ab63,
    [l, r] = [w.u(10.95), w.length - 0.02],
    y = 0.7
  for (const [a, b] of [[12.55, 14.15], [14.65, 16.25]]) {
    const x = w.mid(a, b)
    w.hole({ x, y, w: b - a, h: 2.3, depth: 0.2, tone: yellow })
    w.glass(x, y, -0.2, b - a, 2.3, { goods: 'bar', depth: 3 })
    w.sheet(x + 0.42, y, -0.17, 0.07, 2.3, yellow, MIDDLE)
  }
  const bar = (a, b, lo, hi, d = 0.05) => w.box({ x: w.mid(a, b), y: lo, w: b - a, h: hi - lo, d, tone: yellow, faces: 'flrtb' })
  for (const [a, b] of [[10.95, 11.35], [12.2, 12.55], [14.15, 14.65], [16.25, 16.6]]) bar(a, b, 0.6, 3.0)
  bar(11.35, 12.2, 0.6, 0.72)
  bar(12.55, 14.15, 0.6, 0.7)
  bar(14.65, 16.25, 0.6, 0.7)
  w.box({ x: (l + r) / 2, y: 3.02, w: r - l, h: 0.5, d: 0.14, tone: yellow, faces: 'flrtb' })
  const x = w.mid(12.4, 15.9)
  w.words([[x - 1.45, 3.08, 0.152], [x + 1.45, 3.08, 0.152], [x + 1.45, 3.46, 0.152], [x - 1.45, 3.46, 0.152]], { text: 'ԳԱՐԵՋԱՏՈՒՆ', fg: '#6b3a22', w: 2.9, h: 0.38, lit: true })
  // Red letters down the post in the middle, a red poster and basement windows below
  for (let i = 0; i < 7; i++) w.sheet(w.u(14.4), 0.85 + i * 0.29, 0.064, 0.13, 0.17, 0xa8332b, NEAR)
  w.box({ x: w.mid(12.6, 14.0), y: 0.14, z: 0.07, w: 1.3, h: 0.44, d: 0.03, tone: 0xb8605a, level: MIDDLE })
  for (const u of [11.6, 15.4]) w.box({ x: w.u(u), y: 0.1, z: 0.05, w: 0.8, h: 0.4, d: 0.035, tone: 0x2a2523, level: MIDDLE })
}
// Guess: nobody has seen the avenue side beyond s 17. A second front door is on the map
// at s 21.3, so the stair bay stands there, between single windows like at the corner.
function avenueEnd(kit, L) {
  stairs(kit, 20.6, L, { real: false })
  const w = front(kit, A, 16.95, 20.6),
    v = front(kit, A, 24.7, endA)
  for (const [q, columns] of [[w, [[18.1, 19.5]]], [v, [[25.5, 26.75], [27.75, 29.0]]]]) {
    shell(q, {}, L)
    eave(q, 0, q.length, over, L)
    for (const [i, [a, b]] of columns.entries()) {
      pane(q, a, b, floor4, { panes: 'three' })
      pane(q, a, b, floor3, { frame: i ? 0xc9cbc8 : brown })
      pane(q, a, b, floor2, { panes: 'three' })
      tall(q, a, b, { y: 0.74, h: 2.2, transom: 0.5 }, L)
    }
  }
  w.aircon({ x: w.u(17.6), y: 8.2 })
  v.aircon({ x: v.u(27.2), y: 5.2 })
  pipe(v, v.u(24.85), {}, L)
  joint(v, v.length - 0.21)
  w.sign({ x: w.u(20.1), y: 2.6, w: 0.5, h: 0.32, text: '36', style: 'plate' })
  for (const q of [w, v]) jumble(q, {}, L)
}

// ---- Pushkin ----
const plum = { frame: 0x4a352c }
const snow = { frame: 0xcfd1ce }
function pushkin(kit, L) {
  const { MIDDLE, NEAR } = L,
    w = front(kit, P, 1.95, end36, step),
    u = w.u
  shell(w, { plaster: [[u(1.95), u(4.55), rose], [u(4.55), u(9.5), cream], [u(9.5), 0, pale]] }, L)
  edge(w, w.length, 1, step)
  eave(w, u(8.9), w.length, over - step, L)
  // Top floor: a window beside the pipe, then a balcony of 12 m with two flats
  pane(w, 3.08, 4.06, floor4, plum)
  door(w, 4.77, 5.75, landing[4], 12.55, { frame: 0x8b6b58 })
  threePart(w, 6.95, 8.7, landing[4], 12.5, L)
  door(w, 10.95, 11.5, landing[4], 12.5, plum)
  pane(w, 13.25, 14.15, [11.55, 12.55], { ...plum, panes: 'two' })
  w.box({ x: w.mid(11.75, 12.6), y: 10.4, w: 0.85, h: 2.7, d: 0.1, tone: 0xb39c82, kind: 'plaster', faces: 'flr' })
  w.box({ x: u(6.3), y: 12.3, z: 0, w: 0.3, h: 0.1, d: 0.14, tone: iron, level: NEAR })
  longBalcony(w, L)
  // Second flat from the corner on the floor below: an awning, a black screen, white bars
  pane(w, 3.1, 4.08, floor3, { frame: 0x9b8a7a })
  pane(w, 5.0, 5.68, floor3, { frame: 0x9b8a7a })
  threePart(w, 7.12, 8.5, landing[3], 9.16, L)
  w.aircon({ x: u(6.3), y: 8.5 })
  const [l, r, y, cut] = [u(12.45), u(7.0), landing[3] - 0.05, u(9.35)]
  plate(w, l, r, y, 0.95, { thick: 0.24, tone: 0x857a70 })
  rails(w, cut, r, y, 0.95, [1.02, 0.12], 0x6d625a, 0.05, MIDDLE)
  for (const [a, b] of [[0.04, 0.5], [0.52, 0.97]]) w.box({ x: cut + (r - cut) * ((a + b) / 2), y: y + 0.18, z: 0.87, w: (r - cut) * (b - a), h: 0.78, d: 0.04, tone: 0x5d544d, faces: 'fk' })
  w.box({ x: r - 0.06, y: y + 0.18, z: 0.05, w: 0.04, h: 0.78, d: 0.8, tone: 0x5d544d, faces: 'lr' })
  rails(w, l, cut - 0.04, y, 0.95, [1.02, 0.1], 0xb8b4b4, 0.045, MIDDLE)
  bars(w, l, cut - 0.04, y, 0.95, { h: 1.04, gap: 0.12, tone: 0xb8b4b4, open: 'r' }, L)
  // A white lattice taller than a man at its end
  for (let i = 0; i <= 8; i++) w.box({ x: cut - 0.05 - i * 0.125, y, z: 0.9, w: 0.03, h: 2.05, d: 0.03, tone: 0xc4c0c0, faces: 'flr', level: i % 2 ? NEAR : MIDDLE })
  for (const v of [1.02, 2.02]) w.box({ x: cut - 0.55, y: y + v, z: 0.9, w: 1.05, h: 0.05, d: 0.04, tone: 0xc4c0c0, level: MIDDLE })
  w.box({ x: cut, y, w: 0.05, h: 2.55, d: 0.9, tone: 0x1f1c1c, faces: 'flrk' })
  w.quad([[u(9.45), 9.42, 0.98], [u(6.3), 9.42, 0.98], [u(6.3), 9.86, 0], [u(9.45), 9.86, 0]], 0xa7a5a0, { kind: 'metal' })
  w.box({ x: w.mid(6.3, 9.45), y: 9.36, z: 0.95, w: 3.15, h: 0.07, d: 0.04, tone: 0xb4b1ab, faces: 'fkb', level: MIDDLE })
  w.post({ x: u(7.3), y, z: 0.45, r: 0.24, h: 0.85, tone: 0x39424d, level: MIDDLE })
  // White windows left of it. The dark stripe between the two is an old flue.
  pane(w, 13.56, 14.5, [7.36, 9.38], snow)
  w.box({ x: w.mid(12.05, 12.55), y: footY, w: 0.42, h: 8.9, d: 0.12, tone: 0x3d3632, kind: 'plaster', faces: 'flr' })

  // First floor. The two windows on the right are in the picture, trees hide the others.
  pane(w, 3.1, 4.05, floor2, plum)
  pane(w, 4.98, 5.95, floor2, plum)
  w.aircon({ x: u(5.0), y: 6.12 })
  for (const [a, b] of [[8.0, 9.0], [10.4, 11.4], [13.5, 14.5]]) pane(w, a, b, [4.9, 6.25], a === 8 ? plum : snow)

  // Ground floor: the big window of the pharmacy, flowers under a high window, a bakery
  tall(w, 3.47, 5.54, { y: 0.58, h: 2.72, transom: 0.62 }, L)
  w.disc({ x: u(3.95), y: 1.92, z: -0.155, r: 0.17, tone: 0x4a4790, sides: 12, upright: true, level: NEAR })
  w.disc({ x: u(3.95), y: 1.92, z: -0.145, r: 0.13, tone: 0x6f8d86, sides: 12, upright: true, level: NEAR })
  w.aircon({ x: u(3.0), y: 2.14 })
  w.window({ x: w.mid(6.5, 8.6), y: 2.66, w: 2.1, h: 0.64, depth: 0.17, panes: 'three', frame: snow.frame, sill: null, goods: 'home', seed: 4 })
  w.aircon({ x: u(6.62), y: 2.04 })
  w.aircon({ x: u(6.5), y: 2.72 })
  w.box({ x: w.mid(7.2, 8.75), y: 2.06, w: 1.55, h: 0.54, d: 0.12, tone: 0xa9bfae })
  w.words([[u(8.68), 2.12, 0.132], [u(7.27), 2.12, 0.132], [u(7.27), 2.54, 0.132], [u(8.68), 2.54, 0.132]], { text: 'ԾԱՂԻԿՆԵՐ', fg: '#2f5a43', w: 1.41, h: 0.42, lit: true })
  w.display({ x: w.mid(6.75, 8.65), w: 1.9, y: 1.06, h: 0.92, goods: 'flowers', frame: snow.frame, sill: null, bays: 2, depth: 0.2 })
  // Bake is on the OpenStreetMap at this wall. A kiosk and trees hide it in the picture,
  // only a tall window with a pale frame shows at s 10.6. The rest is a guess.
  w.display({ x: w.mid(10.15, 11.05), w: 0.95, y: 0.98, h: 2.1, goods: 'bakery', frame: snow.frame, sill: 'basalt' })
  w.door({ x: u(11.61), w: 0.85, h: 2.15, y: 0.17, style: 'glass', goods: 'bakery', frame: 0x4a352c, fanlight: 0.55 })
  w.sign({ x: w.mid(9.95, 11.95), y: 3.22, w: 1.9, h: 0.46, text: 'Bake', style: 'letters', font: 'serif', fg: '#e3cfa6' })
  // The door under a green awning, white neon beside it (the word cannot be read)
  const teal = 0x2f4d4b
  w.awning({ x: w.mid(13.3, end36 - 0.02), y: 3.62, w: 2, out: 0.9, drop: 0.42, tone: teal, valance: 0.12 })
  w.display({ x: w.mid(13.65, 14.6), w: 0.95, y: 0.96, h: 2.2, goods: 'optics', frame: 0x8f9a98, sill: null })
  w.aircon({ x: u(13.02), y: 2.62 })
  jumble(w, {}, L)
}
// A brown door between two fixed panes, the left one wide
function threePart(w, a, b, y, top, { MIDDLE }) {
  const x = w.mid(a, b),
    l = b - a,
    h = top - y,
    z = -0.17,
    wood = 0x7a4a30
  w.hole({ x, y, w: l, h, depth: 0.17 })
  w.glass(x, y, z, l, h, { goods: 'home', depth: 13.4, seed: seedFor(w, x, y, true, true) })
  for (const u of [0, 0.42, 0.78, 1]) w.sheet(x - l / 2 + 0.05 + u * (l - 0.1), y, z + 0.03, 0.09, h, wood)
  for (const v of [0, h - 0.09]) w.sheet(x, y + v, z + 0.032, l, 0.09, wood, MIDDLE)
  w.sheet(x + l * 0.1, y, z + 0.034, l * 0.36, 0.7, wood, MIDDLE, 'wood')
}
// The balcony along the whole top floor, 4.57 to 16.8. It is drawn in one piece, also
// where it hangs before number 35.
function longBalcony(w, L) {
  const { MIDDLE, NEAR } = L,
    u = w.u,
    [l, cut, r] = [u(16.8), u(9.5), u(4.57)],
    out = 1.0,
    y = landing[4] - 0.03
  plate(w, l, r, y, out, { thick: 0.26, tone: 0x8f7d73 })
  // Right flat: brown sheets between posts, a grey tiled canopy with a pale ceiling
  const sheet = 0x5d5049
  rails(w, cut, r, y, out, [0.68], 0x6b5d55, 0.05, 0)
  for (let i = 0; i < 3; i++) {
    const [a, b] = [i, i + 1].map((k) => cut + ((r - cut) * k) / 3)
    w.box({ x: b - 0.03, y, z: out - 0.08, w: 0.05, h: 0.7, d: 0.05, tone: 0x6b5d55, faces: 'flrk', level: MIDDLE })
    w.box({ x: (a + b) / 2, y: y + 0.1, z: out - 0.08, w: b - a - 0.16, h: 0.46, d: 0.03, tone: sheet, faces: 'fk' })
  }
  w.box({ x: r - 0.06, y: y + 0.1, z: 0.08, w: 0.03, h: 0.46, d: out - 0.25, tone: sheet, faces: 'lr' })
  w.box({ x: cut, y, w: 0.05, h: 2.1, d: out - 0.04, tone: 0x1b191a, faces: 'flrk' })
  canopy(w, cut - 0.02, u(4.35), { y: 13.48, z: 1.24, front: 12.86, tone: 0x6d7176, under: 0xb3a184, rows: 5, fringe: 0.16 }, L)
  // Left flat: bars that belly out, thin posts, red tiles
  rails(w, l, cut - 0.05, y, out, [0.7, 0.08], 0x4d4543, 0.04, MIDDLE)
  bars(w, l, cut - 0.05, y, out, { h: 0.72, gap: 0.16, tone: 0x4d4543, belly: 0.05, open: 'r' }, L)
  for (const s of [16.72, 15.05, 13.25, 11.4]) w.box({ x: u(s), y, z: out - 0.09, w: 0.055, h: 2.0, d: 0.055, tone: 0x3a302d, faces: 'flrk' })
  canopy(w, u(16.98), cut - 0.02, { y: 13.5, z: 1.2, front: 12.72, tone: 0x8a4030, under: 0x9c8674, rows: 6, fringe: 0.1 }, L)
  w.sheet(u(16.66), y + 0.1, 0.4, 0.05, 1.9, 0x9d8c84, NEAR)
}
// Number 35 up to the middle. Its top floor is in the picture, the windows below show
// through the trees.
function next(kit, L) {
  const { MIDDLE } = L,
    w = front(kit, P, end36, 35.3, step),
    u = w.u
  shell(w, { plaster: [[u(end36), u(16.9), pale], [u(16.9), 0, tan]] }, L)
  eave(w, 0, u(17.3), over - step, L)
  // The end of the long balcony
  door(w, 15.6, 16.35, landing[4], 12.56, plum)
  pane(w, 15.62, 16.48, [7.67, 9.35], snow)
  pane(w, 15.62, 16.48, [4.9, 6.25], snow)
  w.door({ x: w.mid(15.95, 17.0), w: 1.05, h: 2.1, y: 0.34, style: 'glass', goods: 'optics', fanlight: 0.5, frame: 0x8f9a98 })
  w.sign({ x: w.mid(15.75, 17.05), y: 3.12, w: 1.25, h: 0.36, text: 'ԽԱՆՈՒԹ', style: 'letters', fg: '#e8efe4' })
  // A dark flue and a silver pipe between the houses
  w.box({ x: w.mid(17.15, 17.65), y: footY, w: 0.4, h: 8.9, d: 0.12, tone: 0x3b3431, kind: 'plaster', faces: 'flr' })
  pipe(w, u(17.4), { from: 0.1, to: 9, tone: 0xa5a19c }, L)
  w.box({ x: u(17.4), y: 0.1, z: 0.12, w: 0.11, h: 9.6, d: 0.11, tone: 0xa5a19c, kind: 'metal', faces: 'flr', level: MIDDLE })
  pane(w, 18.77, 19.93, floor4, snow)
  pane(w, 21.45, 22.15, [11.28, 12.62], { frame: 0x9d9a90 })
  pane(w, 23.05, 24.1, [11.33, 12.62], { frame: 0x8b7b6a })
  pane(w, 18.66, 19.78, [7.47, 9.38], { frame: 0x9d8f84 })
  pane(w, 21.05, 21.8, floor3, plum)
  pane(w, 23.0, 24.0, floor3, plum)
  pane(w, 18.7, 19.75, floor2, plum)
  pane(w, 21.0, 21.85, floor2, plum)
  pane(w, 22.6, 23.8, [5.1, 6.27], { ...plum, seed: seedFor(w, w.mid(22.6, 23.8), 5.1, false, true) })
  pipe(w, u(21.2), { from: 4.9, tone: 0x8b8580, top: 0x917465 }, L)
  // The front door is on the map here, two steps up.
  w.door({ x: w.mid(18.7, 19.8), w: 1.1, h: 2.05, y: 0.17, style: 'iron', frame: 0x2c2624, surround: null })
  w.sign({ x: w.mid(18.0, 18.5), y: 2.6, w: 0.5, h: 0.32, text: '35', style: 'plate' })
  for (const [a, b] of [[20.1, 21.85], [22.9, 24.05]]) pane(w, a, b, [0.93, 3.1], { frame: 0xa99a82, panes: 'two', goods: 'home' })
  // A glazed balcony with a white side begins here on the top floor.
  pane(w, 25.3, 26.3, [landing[4], 12.55], snow)
  w.balcony({ x: w.mid(26.6, 30.3), y: landing[4], w: 3.7, out: 0.95, style: 'glazed', tone: 0x9b9590, rail: 0x8c8a88, h: 1.75 })
  w.balcony({ x: w.mid(25.1, 26.5), y: landing[4], w: 1.4, out: 0.85, style: 'iron', tone: 0x8c8a88 })
  row(w, [25.4, 28.0, 30.6, 33.2], [2, 3], L)
  row(w, [33.2], [4], L)
  burger(w, L)
  jumble(w, { share: 0.17 }, L)
}
// Plain windows one above the other
function row(w, columns, floors, L) {
  for (const [i, s] of columns.entries())
    for (const f of floors) pane(w, s - 0.55, s + 0.55, [floor2, floor3, floor4][f - 2], [plum, snow, { frame: 0x8b7b6a }][(i * 2 + f) % 3])
}
// Pitstop Burger: a white glazed room before the wall. The night picture shows its red
// letters and stairs beside it, map data of December 2026 still has it at number 35.
function burger(w, { MIDDLE }) {
  const [l, r] = [w.u(34.9), w.u(28.9)],
    x = (l + r) / 2,
    out = 1.1,
    y = 0.62
  w.box({ x, y: -0.2, w: r - l, h: y + 0.2, d: out, tone: 0x4c4a4b, kind: 'plaster', faces: 'flrt' })
  w.box({ x, y: 3.02, w: r - l + 0.1, h: 0.62, d: out + 0.05, tone: 0xb9b8bd, faces: 'flrtb' })
  w.glass(x, y, out - 0.06, r - l, 2.4, { goods: 'fastfood', depth: 3.4 })
  for (const s of [-1, 1]) w.glass(x + (s * (r - l)) / 2, y, (out - 0.06) / 2, out - 0.06, 2.4, { goods: 'fastfood', depth: 3, side: -s, near: false })
  for (let i = 0; i <= 5; i++) w.box({ x: l + 0.05 + (i / 5) * (r - l - 0.1), y, z: out - 0.08, w: 0.08, h: 2.4, d: 0.07, tone: 0xb9b8bd, faces: 'flr', level: i % 5 ? MIDDLE : 0 })
  w.solid({ x, z: out / 2, w: r - l, d: out, h: 3, name: 'glazed room' })
  // Beside it steps with steel rails lead up to the door.
  const [d, deep] = [w.u(27.85), 1.25]
  w.door({ x: d, w: 1, h: 2.1, y, style: 'glass', goods: 'fastfood', frame: 0xb9b8bd, fanlight: 0.35, steps: 'granite' })
  for (const k of [-0.74, 0.74]) {
    w.limb([d + k, y + 0.85, 0.05], [d + k, 0.9, deep], 0.022, 0.022, { sides: 4, tone: grey, kind: 'metal' })
    for (const [v, z] of [[y, 0.1], [0, deep]]) w.limb([d + k, 0, z], [d + k, v + 0.88, z], 0.022, 0.022, { sides: 4, tone: grey, kind: 'metal', level: MIDDLE })
  }
  const z = out + 0.062
  w.words([[x - 1.6, 3.1, z], [x + 1.6, 3.1, z], [x + 1.6, 3.56, z], [x - 1.6, 3.56, z]], { text: 'Pitstop Burger', fg: '#b5352b', w: 3.2, h: 0.46, lit: true })
}
// Guess: the rhythm of the first half runs on to number 33. Rien-à-Porter and Abu Hagop
// are on the map at these places, their look is a guess.
function nextEnd(kit, L) {
  const w = front(kit, P, 35.3, endP, step),
    u = w.u
  shell(w, { plaster: [[0, w.length, tan]] }, L)
  edge(w, 0, -1, step)
  eave(w, 0, w.length, over - step, L)
  row(w, [36.9, 39.3, 46.2, 48.6, 53.6], [2, 3, 4], L)
  for (const f of [3, 4]) {
    door(w, 41.4, 42.4, landing[f], f === 4 ? 12.6 : 9.2, snow)
    door(w, 43.6, 44.6, landing[f], f === 4 ? 12.6 : 9.2, plum)
    w.balcony({ x: w.mid(40.9, 45.1), y: landing[f], w: 4.2, out: 0.95, style: 'iron', tone: 0x8f7d73 })
  }
  for (const s of [41.9, 44.1]) pane(w, s - 0.55, s + 0.55, floor2, plum)
  pane(w, 50.7, 51.8, floor4, snow)
  pane(w, 50.7, 51.8, floor3, plum)
  pane(w, 50.7, 51.8, floor2, plum)
  for (const s of [35.6, 49.9]) pipe(w, u(s), { tone: 0x8b8580, top: 0x917465 }, L)
  for (const [s, y] of [[38.1, 8.4], [47.4, 11.8], [52.7, 5.3]]) w.aircon({ x: u(s), y })
  const shop = { frame: 0x3a3533, y: 0.62, h: 2.35 }
  w.sign({ x: u(38.9), y: 3.3, w: 4.4, h: 0.56, text: 'Rien-à-Porter', style: 'letters', font: 'serif', fg: '#e6dccb' })
  for (const s of [37.1, 40.7]) w.display({ ...shop, x: u(s), w: 1.9, goods: 'clothes' })
  w.door({ x: u(38.9), w: 1.2, h: 2.2, y: 0.17, style: 'glass', goods: 'clothes', fanlight: 0.5 })
  for (const s of [43.4, 45.8, 48.2]) pane(w, s - 0.6, s + 0.6, [0.93, 3.1], { frame: 0xa99a82, goods: 'home' })
  w.sign({ x: u(52.3), y: 3.3, w: 3.6, h: 0.56, text: 'Abu Hagop', style: 'board', bg: 0x7a2a24, fg: '#f0dfb8' })
  w.door({ x: u(51.2), w: 1.1, h: 2.2, y: 0.17, style: 'glass', goods: 'cafe', fanlight: 0.5 })
  w.display({ ...shop, x: u(53.3), w: 2.2, goods: 'cafe', bays: 2 })
  jumble(w, { share: 0.13 }, L)
}

// ---- On the roofs ----
// The terrace somebody built over the long balcony: a rough parapet, railings hung with
// white cloth, a dark roof on one side and a wall of pale blocks at its end.
function terrace(kit, { MIDDLE, NEAR }) {
  const w = front(kit, P, 2, 19, step - 0.12),
    u = w.u,
    wall = 0x92766f,
    parts = [[17.3, 12.55, 14.5, 0.14], [12.55, 8.9, 14.58, 0.26]]
  for (const [a, b, top, z] of parts) {
    w.box({ x: w.mid(b, a), y: 13.46, z: z - 0.4, w: a - b, h: top - 13.46, d: 0.4, tone: wall, kind: 'plaster', faces: 'flrkt' })
    // Lime runs down from the terrace.
    for (let i = 0; i < 6; i++) {
      const h = 0.25 + 0.5 * noise(a + i * 3.1)
      w.sheet(u(b + (a - b) * ((i + 0.3 + 0.5 * noise(a * 3 + i)) / 6)), top - h - 0.05, z + 0.015, 0.05 + 0.12 * noise(i * 7 + b), h, 0xb7a59d, NEAR, 'plaster')
    }
  }
  // Railings, 0.75 m high
  for (const [a, b, z] of [[16.0, 13.05, 0.02], [11.6, 9.0, 0.14]]) {
    const y = 14.52
    for (const v of [0.02, 0.4, 0.74]) w.box({ x: w.mid(b, a), y: y + v, z, w: a - b, h: 0.035, d: 0.035, tone: iron, faces: 'fktb', level: v > 0.5 ? 0 : MIDDLE })
    const n = Math.round((a - b) / 0.3)
    for (let i = 0; i <= n; i++) w.box({ x: u(b + ((a - b) * i) / n), y, z, w: 0.025, h: 0.76, d: 0.025, tone: iron, faces: 'flrk', level: i % 3 ? NEAR : MIDDLE })
    for (const [c, d] of [[0.08, 0.44], [0.52, 0.86]]) w.sheet(w.mid(b + (a - b) * c, b + (a - b) * d), y + 0.03, z + 0.05, (a - b) * (d - c), 0.7, 0xc3c7cb, 0, 'cloth')
  }
  // A grey duct with a chimney
  w.box({ x: w.mid(11.65, 12.95), y: 14.4, z: -0.7, w: 1.3, h: 1.35, d: 0.78, tone: 0x62626a, kind: 'metal', faces: 'flrt' })
  w.post({ x: u(12.4), y: 15.7, z: -0.3, r: 0.13, h: 1.7, tone: 0x85807c, kind: 'metal' })
  // The roof: up from the street, then flat. A dark room lies under it.
  const [l, r] = [u(13.1), u(8.75)],
    dark = 0x3b3a39
  const slope = [[0.75, 15.72], [-1.7, 17.0], [-5.2, 17.35]]
  for (let i = 1; i < slope.length; i++) {
    const [[z, y], [q, v]] = [slope[i - 1], slope[i]]
    w.quad([[l, y, z], [r, y, z], [r, v, q], [l, v, q]], 0x4b4946)
    w.quad([[l, y - 0.12, z], [r, y - 0.12, z], [r, v - 0.12, q], [l, v - 0.12, q]], dark, { kind: 'metal', shade: 0.6 })
    for (const x of [l, r]) w.quad([[x, y - 0.14, z], [x, v - 0.14, q], [x, v, q], [x, y, z]], dark, { kind: 'metal' })
  }
  w.sheet((l + r) / 2, 15.58, 0.75, r - l, 0.14, dark)
  w.sheet((l + r) / 2, 13.8, -1.6, r - l, 3.1, 0x2c2a2a)
  w.box({ x: l + 0.06, y: 13.8, z: -5.2, w: 0.12, h: 3.2, d: 3.6, tone: 0x5b524c, kind: 'plaster', faces: 'l' })
  w.sheet(w.mid(9.1, 10.4), 14, -1.55, 1.3, 2.6, 0x7a6a58, MIDDLE, 'plaster')
  // The end wall, seen from the crossing: pale blocks up to a slanting edge
  const x = u(8.9),
    blocks = { kind: 'ashlar', course: 0.24 },
    pale = 0xcabfa8
  const end = (points, tone, o) => w.quad(points.map(([z, y]) => [x, y, -z]), tone, o)
  end([[-0.12, 13.5], [1.9, 13.5], [1.9, 16.8], [-0.12, 14.62]], pale, blocks)
  end([[1.9, 13.5], [2.8, 13.5], [2.8, 16.9], [1.9, 16.8]], pale, blocks)
  end([[2.8, 13.5], [5.2, 13.5], [5.2, 17.3], [2.8, 16.95]], 0xbfb39a, { kind: 'plaster' })
  gable(kit, { MIDDLE, NEAR })
  // Plants hang over the railings.
  for (let i = 0; i < 16; i++) {
    const s = i < 9 ? 13.2 + noise(i) * 2.4 : 9.1 + noise(i) * 1.6,
      y = (i < 9 ? 15.45 : 15.6) + noise(i + 30) * 0.5,
      q = 0.3
    w.leaves([[u(s) - q, y - q, -0.3], [u(s) + q, y - q, -0.12], [u(s) + q, y + q, -0.12], [u(s) - q, y + q, -0.3]], [0x3f4a30, 0x55603c][i % 2], 4 + (i % 2), i % 3 ? NEAR : MIDDLE)
  }
  // On number 35: a dish on its red foot
  dish(w, u(18.6), 14.4, -0.8, 0.5, MIDDLE)
}
// The old roof ends in a gable right above this wall. It takes the look of what shows
// here in the picture: a wall of pale blocks, dark laths, a big air conditioner.
function gable(kit, { MIDDLE, NEAR }) {
  const w = front(kit, P, 0, 17, 0),
    u = w.u,
    z = 0.05,
    face = (points, tone, o, d = 0) => w.quad(points.map(([s, y]) => [u(s), y, z + d]), tone, o)
  face([[15.35, 13.7], [8.9, 13.7], [8.9, 15.62], [15.35, 13.95]], 0xcabfa8, { kind: 'plaster' })
  face([[8.9, 13.7], [6.05, 13.7], [6.05, 15.98], [8.9, 15.62]], 0xcabfa8, { kind: 'ashlar', course: 0.24 })
  face([[6.05, 13.7], [1.3, 13.7], [1.3, 14.62], [6.05, 15.98]], 0xbfb39a, { kind: 'plaster' })
  face([[6.05, 15.05], [2.75, 13.78], [2.0, 14.72], [6.05, 15.94]], 0x37312f, { kind: 'wood' }, 0.03)
  for (let i = 0; i < 17; i++) {
    const s = 5.95 - i * 0.215,
      y = 15.05 - (6.05 - s) * 0.385
    face([[s, y - 0.05], [s - 0.1, y - 0.1], [s - 0.1, y + 0.98 - i * 0.012], [s, y + 1 - i * 0.012]], [0x8f8578, 0x6f665c][i % 2], { kind: 'wood', level: i % 2 ? NEAR : MIDDLE }, 0.05)
  }
  // It stands on an iron frame above the laths.
  const x = w.mid(3.1, 4.35)
  w.box({ x, y: 14.95, z: -0.5, w: 1.25, h: 1.5, d: 0.6, tone: 0xb8b5ac, faces: 'flrktb' })
  for (let i = 0; i < 8; i++) w.box({ x: x - 0.12, y: 15.12 + i * 0.15, z: 0.1, w: 0.85, h: 0.08, d: 0.012, tone: 0x4a4a4a, faces: 'f', level: MIDDLE })
  for (const k of [-0.5, 0.5]) w.box({ x: x + k, y: 13.9, z: -0.1, w: 0.05, h: 1.06, d: 0.05, tone: iron, faces: 'flr', level: MIDDLE })
}
// Number 35. The map gives it one more storey behind the edge of the roof. In the picture
// there is only sky, so tin as pale as the other roofs leans against that storey.
function tinRoof(kit, { MIDDLE, NEAR }) {
  const w = front(kit, P, 16.2, endP, 0),
    [l, r] = [w.u(54.3), w.u(16.2)],
    tin = 0xb4b9bd,
    [lo, hi, z] = [13.9, 16.8, -1.12]
  w.quad([[l, lo, 0.15], [r, lo, 0.15], [r, hi, z], [l, hi, z]], tin, { kind: 'metal' })
  w.quad([[l, hi, z], [r, hi, z], [r, hi + 0.04, z - 0.4], [l, hi + 0.04, z - 0.4]], tin, { kind: 'metal' })
  for (const x of [l, r]) w.quad([[x, lo, 0.15], [x, lo, z], [x, hi, z], [x, hi, z]], tin, { kind: 'metal' })
  w.quad([[r, 13.7, z], [r, 13.7, -17.4], [r, hi, -17.4], [r, hi, z]], 0x8d7a70, { kind: 'plaster' })
  // Standing seams
  for (let i = 1; i < 32; i++) {
    const x = l + ((r - l) * i) / 32
    w.quad([[x, lo, 0.15], [x, lo + 0.05, 0.19], [x, hi + 0.05, z + 0.04], [x, hi, z]], 0x9a9fa3, { kind: 'metal', level: i % 2 ? NEAR : MIDDLE })
  }
}
// The avenue side of the roof: a pale blue railing, two dormers, a chimney, aerials
function roofs(kit, { MIDDLE, NEAR }) {
  const w = front(kit, A, 0, endA),
    blue = 0x8fa9bd,
    z = -0.75
  for (const v of [14.0, 14.35, 14.68]) w.box({ x: w.mid(6.1, 17.3), y: v, z, w: 11.2, h: 0.035, d: 0.035, tone: blue, faces: 'fktb', level: v > 14.5 ? 0 : MIDDLE })
  for (let i = 0; i <= 44; i++) w.box({ x: w.u(6.1 + i * 0.2545), y: 13.85, z, w: 0.028, h: 0.85, d: 0.028, tone: blue, faces: 'flrk', level: i % 4 ? NEAR : MIDDLE })
  for (const [s, tone] of [[5.35, 0x8b9196], [17.7, 0x8a8378]]) {
    const x = w.u(s)
    w.box({ x, y: 13.8, z: -3.4, w: 0.95, h: 0.92, d: 3, tone, kind: 'metal', faces: 'flr' })
    for (const k of [-1, 1]) w.quad([[x + k * 0.56, 14.68, -0.32], [x + k * 0.56, 14.68, -3.4], [x, 15.05, -3.4], [x, 15.05, -0.32]], 0x74716c, { kind: 'metal' })
    w.quad([[x - 0.5, 14.7, -0.38], [x + 0.5, 14.7, -0.38], [x, 15.03, -0.38], [x, 15.03, -0.38]], tone, { kind: 'metal' })
    w.sheet(x, 13.95, -0.385, 0.66, 0.68, 0x1c1c1e, MIDDLE)
    for (const d of [-0.1, 0.12]) w.sheet(x + d, 13.95, -0.37, 0.04, 0.68, 0x4c4a46, NEAR)
  }
  w.box({ x: w.mid(6.4, 7.9), y: 13.8, z: -1.9, w: 1.45, h: 1.15, d: 0.8, tone: 0x857f6f, kind: 'plaster', faces: 'flrkt' })
  w.box({ x: w.u(11.3), y: 13.8, z: -1.7, w: 0.34, h: 1.05, d: 0.34, tone: 0x9c968b, kind: 'plaster', faces: 'flrkt', level: MIDDLE })
  for (const [s, h, n] of [[7.05, 2.7, 3], [12.7, 2.4, 2], [2.1, 2.2, 3]]) {
    const o = { sides: 4, tone: 0x3d3634, kind: 'metal', level: MIDDLE }
    w.limb([w.u(s), 13.8, -1.6], [w.u(s) - 0.12, 13.8 + h, -1.6], 0.022, 0.018, o)
    for (let i = 0; i < n; i++) w.limb([w.u(s) - 0.7 + i * 0.1, 13.65 + h - i * 0.3, -1.6], [w.u(s) + 0.5 - i * 0.1, 13.72 + h - i * 0.3, -1.5], 0.01, 0.01, { ...o, sides: 3, level: NEAR })
  }
}

// ---- Pavement ----
const bark = 0x75675a
const dry = [0x8a5a3c, 0x7a5236, 0x94704a]
// A bare tree of February. limbs: paths of points from the foot of the trunk. Branches,
// twigs and their thin ends grow from them by themselves. Only a few dry leaves are left.
function tree(w, x, z, { r, limbs, turn = 0, tone = bark, many = 1, twigs = 5 }, { MIDDLE, NEAR, CAST }) {
  const s = w.spot(x, z, turn),
    k = (n) => noise(s.seed + n * 1.31)
  s.solid({ w: 0.4, d: 0.4, h: 2.5, name: 'tree' })
  if (w.kit.pen.dry) return
  // A flat sliver is enough for the thinnest ones.
  const sliver = ([a, b, c], [d, e, f], t, level) => s.quad([[a - t, b, c - t], [a + t, b, c + t], [d, e, f], [d, e, f]], tone, { kind: 'bark', level })
  const from = (p, turn, up, l) => [p[0] + Math.cos(turn) * l, p[1] + up * l, p[2] + Math.sin(turn) * l]
  for (const [i, path] of limbs.entries()) {
    const wide = i ? r * 0.68 : r,
      t = (n) => wide * (1 - (n / path.length) * (i ? 0.85 : 0.5))
    for (let j = 1; j < path.length; j++) {
      const b = path[j]
      // Each piece begins a little inside the one before, or the bends show a crack.
      s.limb(path[j - 1].map((v, h) => v - (b[h] - v) * 0.06), b, t(j - 1), t(j), { tone, sides: i ? 5 : 7 })
      if (!i || j < 2) continue
      for (let n = 0; n < 3; n++) {
        const id = i * 31 + j * 7 + n * 3,
          f = k(id) * 2 + n * 2.1,
          l = (1 + 1.1 * k(id + 1)) * (1.2 - 0.08 * j),
          e = from(b, f, 0.45 + 0.6 * k(id + 2), l)
        s.limb(b, e, t(j) * 0.5, 0.012, { tone, sides: 4, level: n ? MIDDLE : 0 })
        for (let m = 0; m < twigs; m++) {
          const c = b.map((v, h) => v + (e[h] - v) * (0.32 + (0.68 * m) / (twigs - 1))),
            o = f + (m % 2 ? 1 : -1) * (0.5 + 0.7 * k(id + m + 5)),
            tip = from(c, o, 0.35 + 0.8 * k(id + m + 13), 0.45 + 0.55 * k(id + m + 9))
          s.limb(c, tip, 0.011, 0.004, { tone, sides: 3, level: m % 2 ? CAST : MIDDLE })
          for (const g of [0.45, 0.75]) sliver(c.map((v, h) => v + (tip[h] - v) * g), from(tip, o + (g < 0.6 ? 0.9 : -0.8), 0.5, 0.32), 0.005, NEAR)
          if (k(id + m + 21) > 0.2 * many) continue
          const q = 0.055,
            [u, v] = [Math.cos(o) * q, Math.sin(o) * q]
          s.leaves([[tip[0] - u, tip[1] - 2 * q, tip[2] - v], [tip[0] + u, tip[1] - 2 * q, tip[2] + v], [tip[0] + u, tip[1], tip[2] + v], [tip[0] - u, tip[1], tip[2] - v]], dry[(id + m) % 3], 4, NEAR)
        }
      }
    }
  }
}
// The big one at the crossing, drawn after the picture: it forks at eye height.
const big = {
  r: 0.27,
  twigs: 8,
  limbs: [
    [[0, -0.1, 0], [-0.03, 0.8, 0], [0.02, 1.65, 0]],
    [[0, 1.5, 0], [-0.55, 2.6, 0.1], [-0.8, 3.5, 0.2], [-1.35, 4.6, 0.1], [-2.0, 5.9, -0.3], [-2.9, 7.3, -0.4]],
    [[0, 1.55, 0], [0.08, 2.4, -0.2], [-0.2, 3.6, -0.5], [-0.1, 4.8, -0.9], [-0.5, 6.3, -1.1], [-0.35, 7.9, -1.4]],
    [[0.05, 1.6, 0], [0.5, 2.8, 0.2], [0.66, 3.9, 0.4], [0.65, 4.9, 0.8], [1.3, 6.2, 1.2], [1.9, 7.6, 1.5]],
    [[0.6, 3.6, 0.35], [1.4, 4.7, 0], [2.3, 5.5, -0.2], [3.1, 6.7, -0.5]],
  ],
}
// The ones along Pushkin lean over the street. away: how far
const leaning = (away, h) => ({
  r: 0.17,
  limbs: [
    [[0, -0.1, 0], [-0.25, 1.3, away * 0.12], [-0.5, 2.5, away * 0.3]],
    [[-0.5, 2.45, away * 0.3], [-1.0, 3.4, away * 0.5], [-1.5, 4.5, away * 0.7], [-2.1, 5.5, away * 0.9]],
    [[-0.5, 2.5, away * 0.3], [-0.4, 3.5, away * 0.6], [-0.6, 4.7, away * 0.9], [-0.5, h, away * 1.2]],
    [[-0.45, 2.4, away * 0.3], [0.3, 3.3, away * 0.3], [1.1, 4.3, away * 0.2], [1.6, 5.4, away * 0.4]],
  ],
})
function pavement(kit, L) {
  const { MIDDLE, NEAR } = L,
    w = chamfer(kit)
  // The corner now stands before the old one.
  w.solid({ x: w.length / 2, z: -0.43, w: 3.3, d: 0.84, h: 4, name: 'corner' })
  tree(w, 1.0, 6.1, big, L)
  // A low bed with a stone kerb and a few small shrubs round the tree
  const bed = w.spot(3.9, 6.7, 6)
  for (const [x, z, l, d] of [[0, 0.72, 7.6, 0.18], [0, -0.72, 7.6, 0.14], [-3.72, 0, 0.16, 1.44], [3.72, 0, 0.16, 1.44]]) bed.box({ x, y: -0.05, z: z - d / 2, w: l, h: z > 0.5 ? 0.24 : 0.19, d, tone: z > 0.5 ? 0x4f4c4a : 0x807a74, kind: 'plaster', faces: 'fklrt' })
  bed.quad([[-3.7, 0.1, 0.66], [3.7, 0.1, 0.66], [3.7, 0.1, -0.66], [-3.7, 0.1, -0.66]], 0x4a3c30, { kind: 'plaster' })
  for (let i = 0; i < 13; i++) {
    const [x, z, q] = [-1.6 + i * 0.41 + noise(i) * 0.2, 0.1 + noise(i + 9) * 0.4, 0.16 + 0.1 * noise(i + 20)]
    for (const [a, b] of [[q, 0], [0, q]]) bed.leaves([[x - a, 0.08, z - b], [x + a, 0.08, z + b], [x + a, 0.1 + q * 2.4, z + b], [x - a, 0.1 + q * 2.4, z - b]], i % 4 ? 0x56633c : 0x6e5a3f, 'twigs', b ? NEAR : MIDDLE)
  }
  // Bench and bin stand behind it, both dark.
  w.bench({ x: 3.5, z: 4.85, turn: 184, tone: 0x5a2a20 })
  w.box({ x: 5.25, y: 0, z: 4.68, w: 0.46, h: 0.62, d: 0.44, tone: 0x2a2523, kind: 'wood', faces: 'flrk' })
  w.box({ x: 5.25, y: 0.62, z: 4.64, w: 0.54, h: 0.07, d: 0.52, tone: 0x1f1d1c, level: MIDDLE })
  w.solid({ x: 5.25, z: 4.9, w: 0.5, d: 0.5, h: 0.7, name: 'bin' })
  tree(w, ...local(w, [-6330.37, 3151.6]), { ...plane(0.75, 7.4), turn: 40 }, L)
  mast(w, L)
}
// The grey mast of the trolleybus wires with its boxes. A bundle of cables sags from it
// across the corner of the house to the post on Pushkin.
const mastAt = [-6330.2, 3154.3]
const postAt = [-6315.35, 3154.67]
function mast(w, { MIDDLE, NEAR }) {
  const [a, b] = [local(w, mastAt), local(w, postAt)],
    m = w.spot(...a, 30)
  m.solid({ w: 0.34, d: 0.34, h: 4, name: 'mast' })
  m.post({ r: 0.16, top: 0.11, h: 9.3, tone: 0x9a9894, sides: 8, kind: 'plaster' })
  for (const [x, y, h] of [[0.2, 6.6, 0.7], [-0.2, 6.0, 0.4], [0.2, 5.1, 0.55], [-0.18, 7.5, 0.3]]) m.box({ x, y, z: -0.1, w: 0.2, h, d: 0.2, tone: 0x9b9995, level: MIDDLE })
  for (const [y, tone] of [[1.5, 0xb7b9bb], [1.15, 0xa66a5a]]) m.sheet(0, y, 0.17, 0.24, 0.32, tone, NEAR)
  for (const [i, [y, v, sag]] of [[8.2, 8.0, 0.35], [8.1, 7.3, 0.6], [7.5, 7.7, 0.45], [7.3, 6.7, 0.9], [6.9, 6.9, 0.5], [6.6, 7.2, 1.3], [6.5, 6.3, 0.4]].entries()) {
    const point = (t) => [a[0] + (b[0] - a[0]) * t, y + (v - y) * t - sag * 4 * t * (1 - t), a[1] + (b[1] - a[1]) * t + 0.06 * (i - 3)]
    for (let j = 0; j < 8; j++) w.limb(point(j / 8), point((j + 1) / 8), 0.014, 0.014, { sides: 3, tone: i % 3 ? 0x3a3633 : 0x8d8578, kind: 'paint', level: MIDDLE })
  }
}
function kerbside(kit, L) {
  const { MIDDLE } = L,
    w = front(kit, A, 0, endA)
  // The case of an air conditioner and the round lid over the pharmacy's cellar
  w.box({ x: w.u(1.0), y: 0, z: 0.05, w: 1.35, h: 0.72, d: 0.5, tone: 0x57534f, kind: 'metal', faces: 'flrt' })
  w.disc({ x: w.u(0.75), y: 0.36, z: 0.565, r: 0.27, tone: 0x1f1f20, upright: true, level: MIDDLE })
  const [l, r] = [w.u(1.75), w.u(3.0)],
    arc = Array.from({ length: 6 }, (_, i) => [0.15 + 0.85 * Math.cos((i * Math.PI) / 10), 0.62 * Math.sin((i * Math.PI) / 10)])
  for (let i = 1; i < arc.length; i++) {
    const [[z, y], [q, v]] = [arc[i - 1], arc[i]]
    w.quad([[l, y, z], [r, y, z], [r, v, q], [l, v, q]], 0x837f77, { kind: 'plaster' })
    for (const x of [l, r]) w.quad([[x, 0, q], [x, 0, z], [x, y, z], [x, v, q]], 0x6b6761, { kind: 'plaster', level: MIDDLE })
  }
  w.solid({ x: w.u(1.0), z: 0.3, w: 1.35, d: 0.5, h: 0.72, name: 'case' })
  w.solid({ x: (l + r) / 2, z: 0.55, w: r - l, d: 0.9, h: 0.6, name: 'cellar lid' })
  w.solid({ x: w.u(3.47), z: step + 0.24, w: 1, d: 0.48, h: 1.1, name: 'boards' })
  // More trees like the pale one at the corner, a guess
  for (const [i, s] of [9.6, 17.6, 25.4].entries()) tree(w, w.u(s), 6.4, plane(0.35 - 0.15 * i, 7.6 + 0.6 * i), L)
}
// They lean along the avenue. a: how far, h: height
function plane(a, h) {
  return {
    r: 0.17,
    tone: 0x9a8b78,
    many: 0.6,
    limbs: [
      [[0, -0.1, 0], [a * 0.5, 1.6, 0], [a * 1.3, 3.2, 0.1]],
      [[a * 1.3, 3.1, 0.1], [a * 1.4, 4.3, 0.4], [a + 0.3, 5.6, 0.8], [a + 0.7, 6.8, 1.0], [a + 0.6, h, 1.4]],
      [[a * 1.3, 3.2, 0.1], [a * 2.4, 4.4, -0.2], [a * 3.4, 5.6, -0.5], [a * 4.4, 6.9, -0.6]],
      [[a * 1.2, 3.0, 0.1], [a - 0.6, 4.2, 0.2], [a - 1.4, 5.3, 0.3], [a - 1.8, 6.6, 0.1]],
    ],
  }
}
// Pushkin: leaning trees behind a clipped hedge with a low iron fence, as by night in the
// second picture. The way from the street to the doors stays open.
const kerb = 7.35
function hedges(w, spans, { MIDDLE, NEAR }) {
  for (const [a, b] of spans) {
    const x = w.mid(a, b),
      l = b - a,
      z = kerb + 0.5
    w.hedge({ x, z: kerb, w: l, d: 0.7, h: 0.62, tone: 0x5c5f3e })
    w.box({ x, y: 0.62, z, w: l, h: 0.04, d: 0.04, tone: iron, faces: 'fktb', level: MIDDLE })
    w.box({ x, y: 0.12, z, w: l, h: 0.03, d: 0.03, tone: iron, faces: 'fktb', level: NEAR })
    const n = Math.round(l / 1.6)
    for (let i = 0; i <= n; i++) w.box({ x: x + (i / n - 0.5) * (l - 0.05), y: -0.05, z, w: 0.05, h: 0.74, d: 0.05, tone: iron, faces: 'flrk', level: MIDDLE })
    for (let i = 0; i < l / 0.22; i++) w.box({ x: x - l / 2 + 0.1 + i * 0.22, y: 0.12, z: z + 0.01, w: 0.015, h: 0.5, d: 0.015, tone: iron, faces: 'fk', level: NEAR })
  }
}
function verge(kit, L) {
  const { MIDDLE } = L,
    w = front(kit, P, 0, 20),
    u = w.u
  hedges(w, [[6.2, 11.6], [13.4, 17.6]], L)
  for (const [s, z, away, h] of [[2.2, 5.3, 1.1, 6.6], [4.1, 6.8, 1.3, 6.9], [8.2, 6.7, 1.0, 6.4], [12.6, 6.5, 1.2, 7.0], [17.0, 6.5, 1.0, 6.7]]) tree(w, u(s), z, { ...leaning(away, h), tone: 0x54483f }, L)
  flowerStall(w, 3.9, 3.5, L)
  // A concrete post with the lamp of the street, a yellow one, and two cabinets behind them
  const m = w.spot(...local(w, postAt))
  m.solid({ w: 0.3, d: 0.3, h: 4, name: 'mast' })
  m.post({ r: 0.12, top: 0.09, h: 8.2, tone: 0x85807a, sides: 8, kind: 'plaster' })
  m.post({ x: 0.5, z: 0.1, r: 0.07, h: 5.2, tone: 0xa08a3c, sides: 6, kind: 'metal' })
  m.limb([0, 8.1, 0], [-0.2, 8.5, 1.5], 0.045, 0.04, { sides: 5, tone: grey, kind: 'metal' })
  m.box({ x: -0.2, y: 8.44, z: 1.4, w: 0.26, h: 0.13, d: 0.65, tone: grey, kind: 'metal' })
  m.quad([[-0.3, 8.435, 1.45], [-0.1, 8.435, 1.45], [-0.1, 8.435, 1.98], [-0.3, 8.435, 1.98]], 0xffe2ad, { kind: 'glow', level: MIDDLE })
  for (const [s, wide, y, h, tone] of [[3.25, 0.5, 0, 1.85, 0x8d95a3], [3.68, 0.34, 0, 1.45, 0x2b2c2f], [3.68, 0.34, 1.45, 0.36, 0xa79c88]]) w.box({ x: u(s), y, z: 5.7, w: wide, h, d: 0.45, tone, kind: 'metal', faces: 'flrkt' })
  w.solid({ x: u(3.43), z: 5.93, w: 0.86, d: 0.45, h: 1.85, name: 'cabinet' })
}
// The flower seller at the corner: a wine-red roof bent in a wave, on green posts
function flowerStall(w, s, z, { MIDDLE, NEAR }) {
  const q = w.spot(w.u(s), z),
    deep = 0.95,
    wave = [[-1.55, 1.93], [-1.25, 2.14], [-0.9, 2.31], [-0.5, 2.4], [-0.1, 2.36], [0.25, 2.27], [0.7, 2.31], [1.2, 2.3], [1.6, 2.22]],
    wine = 0x7a2230,
    green = { sides: 4, tone: 0x2c4238, kind: 'metal' }
  q.solid({ w: 2.4, d: 1.1, h: 1.1, name: 'flower stall' })
  for (let i = 1; i < wave.length; i++) {
    const [[a, y], [b, v]] = [wave[i - 1], wave[i]]
    q.quad([[a, y, deep], [b, v, deep], [b, v + 0.06, -deep], [a, y + 0.06, -deep]], 0x94606a, { kind: 'cloth' })
    for (const k of [-1, 1]) q.quad([[a, y - 0.16, k * deep], [b, v - 0.16, k * deep], [b, v + 0.02, k * deep], [a, y + 0.02, k * deep]], wine, { kind: 'cloth' })
  }
  for (const a of [-1.25, 1.25]) for (const k of [-1, 1]) q.limb([a, 0, k * 0.5], [a, 2.12, k * 0.5], 0.03, 0.03, green)
  for (const a of [-1.25, 1.25]) q.limb([a, 2.1, -0.9], [a, 2.1, 0.9], 0.025, 0.025, { ...green, level: MIDDLE })
  // Buckets on two steps with yellow, rose and white flowers
  q.box({ y: 0, z: -0.45, w: 2.3, h: 0.72, d: 0.4, tone: 0x3d3a36, faces: 'flrkt' })
  q.box({ y: 0, z: -0.05, w: 2.3, h: 0.36, d: 0.5, tone: 0x3d3a36, faces: 'flrt' })
  for (let i = 0; i < 14; i++) {
    const [a, y, c] = [-1 + (i % 7) * 0.33, i < 7 ? 0.72 : 0.36, i < 7 ? -0.26 : 0.2]
    q.post({ x: a, y, z: c, r: 0.09, top: 0.12, h: 0.24, tone: i % 3 ? 0x2f3c38 : 0x74787a, sides: 5, level: NEAR })
    for (const t of [0.3, 1.9]) q.leaves([[a - 0.2 * Math.cos(t), y + 0.18, c - 0.2 * Math.sin(t)], [a + 0.2 * Math.cos(t), y + 0.18, c + 0.2 * Math.sin(t)], [a + 0.24 * Math.cos(t), y + 0.66, c + 0.24 * Math.sin(t)], [a - 0.24 * Math.cos(t), y + 0.66, c - 0.24 * Math.sin(t)]], 0x8a8a6a, 'flowers', t < 1 ? MIDDLE : NEAR)
  }
  q.disc({ x: 0.2, y: 2.14, z: 0.4, r: 0.1, tone: 0xfff0cf, kind: 'glow', level: MIDDLE })
}
function vergeEnd(kit, L) {
  const w = front(kit, P, 17, endP)
  hedges(w, [[20.6, 27.4], [35.8, 38], [40, 49.6]], L)
  for (const [i, s] of [21.6, 26.2, 30.9, 35.4, 40, 44.6, 49.2, 53.6].entries()) tree(w, w.u(s), 6.5, { ...leaning(0.8 + 0.5 * noise(i + 3), 6.3 + 0.9 * noise(i + 8)), turn: (i % 3) * 14 - 14, tone: 0x54483f }, L)
}
