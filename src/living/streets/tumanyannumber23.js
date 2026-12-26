// Tumanyan 23, the brown corner house with the round tower at Koghbatsi Street.
//
// Drawn after a photo of August 2025 by Armenian World (Commons, "Tumanyan street 23,
// Yerevan.jpg", CC BY-SA 4.0): the side to Tumanyan Street, the corner and the first
// fifteen metres to Koghbatsi Street stand as they do there. The widths were worked out
// from the length of the wall on the map, the heights from the width of the corner, so
// they may be wrong by half a metre.
// Guess: the rest of the long side, which trees hide, and all of it below three metres.
import { noise } from '../kit.js'

const house = 614287923
export const takes = [[house, 6, 7, 8, 9]]
export const places = [
  { name: 'Tumanyan 23, the corner with the round tower', wall: [house, 6], part: 'corner' },
  { name: 'Tumanyan 23, Koghbatsi Street, near half', wall: [house, 9], part: 0 },
  { name: 'Tumanyan 23, Koghbatsi Street, far half', wall: [house, 9], part: 1 },
]

const tuff = 0x92817a // brown, hardly red: the shade of the street adds the red
const rough = 0x87756e // the hewn blocks of the pillars
const black = 0x4a4341 // carved heads of the pillars
const eaves = 0x665d59
const clay = 0x90493f // paint of the dome
const awning = 0x8a2b2c
const top = 13
const heads = 10.85 // lower edge of the carved heads
const step = 0.28 // how far the end parts stand out

export function build(w, { part }, kit) {
  if (part === 'corner') corner(w, kit)
  else long(w, part, kit)
}

// ---- Parts of every front ----
// Belt, frieze, brackets and eaves. a and b are metres added at the ends, so that the
// eaves of two walls meet at a corner.
function crown(f, from, to, a, b, { MIDDLE }) {
  const line = (y, h, d, tone, level) => {
    const l = from - a * d,
      r = to + b * d
    f.box({ x: (l + r) / 2, y, w: r - l, h, d, tone, faces: 'flrtb', level })
  }
  line(11.78, 0.1, 0.06, tuff, MIDDLE)
  line(12.42, 0.2, 0.42, eaves)
  line(12.62, 0.38, 0.62, eaves)
  const n = Math.max(2, Math.round((to - from) / 1.05))
  for (let i = 0; i < n; i++) f.box({ x: from + ((i + 0.5) * (to - from)) / n, y: 12.22, w: 0.26, h: 0.2, d: 0.34, tone: eaves, faces: 'flrb', level: MIDDLE })
}
// The low wall above the eaves of the end parts, with one sunk panel.
function parapet(f, from, to) {
  const x = (from + to) / 2,
    l = to - from
  f.box({ x, y: top, z: -5, w: l, h: 0.92, d: 5.02, tone: tuff, kind: 'ashlar', faces: 'flr' })
  f.box({ x, y: top + 0.92, z: -5, w: l + 0.2, h: 0.14, d: 5.14, tone: eaves, faces: 'flrtb' })
  f.sheet(x, top + 0.24, 0.035, 1.6, 0.44, 0x6a544d)
}
// A pillar of hewn blocks. head: with a black carved head and a strip that hangs from it.
function pillar(f, from, to, { head = true, a = 0, b = 0, strips = [(from + to) / 2] } = {}, { MIDDLE }) {
  f.stone({ tone: rough, kind: 'rough', course: 0.46, from, to, top: head ? heads : top - 0.6, out: 0.07 })
  if (!head) return
  const d = 0.16,
    [l, r] = [from - 0.06 - a * d, to + 0.06 + b * d]
  f.box({ x: (l + r) / 2, y: heads, w: r - l, h: 0.74, d, tone: black, kind: 'carved', faces: 'flrb' })
  f.box({ x: (l + r) / 2, y: heads + 0.74, w: r - l + 0.12, h: 0.16, d: d + 0.07, tone: black, faces: 'flrtb', level: MIDDLE })
  for (const x of strips) f.box({ x, y: 8.95, w: 0.32, h: heads - 8.95, d: 0.13, tone: black, faces: 'flrb' })
}
// A rain pipe with a broad funnel.
function gutter(f, x, tone, { MIDDLE }) {
  f.pipe({ x, from: 0.2, to: 11.9, tone })
  f.box({ x, y: 11.8, w: 0.4, h: 0.62, d: 0.3, tone, kind: 'metal', faces: 'flrb', level: MIDDLE })
}
// By day most panes are dark, some have curtains at their sides, a few a net curtain.
// The seed decides, see the glass in materials.js.
function pane(w, { seed = 0, ...o }) {
  const kind = noise(seed * 1.7 + o.x * 0.9),
    [from, to] = kind < 0.52 ? [0.88, 0.99] : kind < 0.84 ? [0.4, 0.7] : [0.02, 0.36]
  let k = 0
  for (; k < 200; k++) {
    const q = noise(w.seed + o.x * 3.1 + o.y * 17.3 + seed + k),
      hung = (q * 3.7) % 1
    if (q > 0.02 && q < 0.97 && hung > from && hung < to) break
  }
  w.window({ ...o, seed: seed + k })
}
const glazing = { panes: 'one', frame: 'white', sill: eaves, depth: 0.24 }
// Three high windows side by side on both upper floors, under a flat arch of wedges.
function group(f, x, n, { MIDDLE, NEAR }) {
  for (const s of [-1, 0, 1]) {
    const u = x + s * 1.3
    pane(f, { ...glazing, x: u, y: 5.2, w: 0.84, h: 2.3, seed: n + s })
    f.sheet(u, 6.75, -0.2, 0.84, 0.07, 'white', NEAR)
    pane(f, { ...glazing, x: u, y: 8.7, w: 0.84, h: 2.05, seed: n + s + 5 })
    if (n % 3 === 1) f.sheet(u, 10.1, -0.2, 0.84, 0.06, 'white', NEAR)
    f.quad([[u - 0.17, 7.52, 0.03], [u + 0.17, 7.52, 0.03], [u + 0.17 + s * 0.1, 8.05, 0.03], [u - 0.17 + s * 0.1, 8.05, 0.03]], rough, { kind: 'rough', level: MIDDLE })
  }
}
// The same three on the ground floor, as the window of a restaurant.
function trio(f, x, goods, door) {
  for (const s of [-1, 0, 1]) {
    if (door && !s) f.door({ x, w: 0.98, h: 2.3, fanlight: 1.15, style: 'wood', frame: 0x5a3a28, goods })
    else f.display({ x: x + s * 1.3, w: 0.98, y: 0.5, h: 3.05, goods, frame: 0x5a3a28, transom: 0.95 })
  }
}
function base(f, from, to, grey = true) {
  f.stone({ tone: tuff, course: 0.46, from, to, top })
  if (grey) f.plinth({ tone: 0x57504d, kind: 'rough', course: 0.45, top: 0.45, out: 0.1, from, to })
  f.band({ y: 4.28, h: 0.22, out: 0.09, tone: eaves, from, to })
}
// An end part in its own frame, 28 cm before the wall.
function forward(f, from, to, kit) {
  const p = (x) => {
    const q = f.at(x, step)
    return [q.x, q.z]
  }
  const g = kit.line(p(from), p(to), top)
  g.Y = f.Y
  base(g, 0, g.length)
  for (const s of [0, 1]) g.quad(s ? [[g.length, -0.3, 0], [g.length, -0.3, -step], [g.length, top, -step], [g.length, top, 0]] : [[0, -0.3, -step], [0, -0.3, 0], [0, top, 0], [0, top, -step]], tuff, { kind: 'ashlar', course: 0.46 })
  crown(g, 0, g.length, 0.6, 0.6, kit.levels)
  parapet(g, 0, g.length)
  return g
}

// ---- The side to Tumanyan Street and the corner ----
function corner(w, kit) {
  const back = kit.wall(house, 9)
  // The house of the map has a small round corner. The real one is a flat face through
  // its outermost point. The walls of the map stay closed, but behind the new windows.
  for (const q of [w, kit.wall(house, 7), kit.wall(house, 8)]) q.stone({ tone: 0x3b322f, top, out: -0.6 })
  const a = w.at(w.length),
    b = back.at(0),
    tip = kit.wall(house, 8).at(0)
  const dir = (p, q) => {
    const l = Math.hypot(q.x - p.x, q.z - p.z)
    return [(q.x - p.x) / l, (q.z - p.z) / l]
  }
  const face = dir(a, b)
  // Where a street front, made longer, meets the face through the tip.
  const meet = (p, d) => {
    const cross = d[0] * face[1] - d[1] * face[0],
      t = ((tip.x - p.x) * face[1] - (tip.z - p.z) * face[0]) / cross
    return [p.x + d[0] * t, p.z + d[1] * t]
  }
  const left = meet(a, dir(w.at(0), a)),
    right = meet(b, dir(back.at(1), b))
  const wing = kit.line([w.X, w.Z], left, top),
    f = kit.line(left, right, top),
    rest = kit.line(right, [b.x, b.z], top)
  for (const q of [wing, f, rest]) q.Y = w.Y
  // How the eaves of two faces meet: half of the turn between them.
  const [m1, m2] = [[wing, f], [f, rest]].map(([p, q]) => Math.tan((((q.look - p.look + 540) % 360) - 180) * -0.5 * (Math.PI / 180)))

  // Tumanyan Street: a part that stands out, then the wall with the restaurant.
  const cut = 7.7
  base(wing, cut, wing.length)
  const g = forward(wing, 0, cut, kit)
  pillar(g, 0, 1.1, { strips: [0.55] }, kit.levels)
  pillar(g, cut - 1.75, cut, { strips: [cut - 0.55] }, kit.levels)
  group(g, 3.55, 1, kit.levels)
  trio(g, 3.55, 'restaurant', true)
  pillar(wing, cut, cut + 0.75, {}, kit.levels)
  pillar(wing, wing.length - 0.95, wing.length, { b: m1 }, kit.levels)
  crown(wing, cut, wing.length, 0, m1, kit.levels)
  const mid = (cut + 0.75 + wing.length - 0.95) / 2
  group(wing, mid, 5, kit.levels)
  trio(wing, mid, 'restaurant')
  for (const [q, x, width] of [[g, 3.55, 4.6], [wing, mid, 4.5]]) q.awning({ x, y: 3.35, w: width, out: 1.3, drop: 0.5, tone: awning, valance: 0.24 })
  wing.sign({ x: wing.length - 0.75, y: 2.1, z: 0.1, w: 1.1, h: 0.42, text: 'MEAT', style: 'letters', fg: '#ffb52e', lit: true })
  g.sign({ x: 6.9, y: 2.75, w: 0.62, h: 0.2, text: 'Թումանյան փողոց', style: 'plate' })
  gutter(wing, cut + 0.12, 0x7a4a40, kit.levels)
  gutter(g, 0.12, 0x7a4a40, kit.levels)

  // The corner: a wooden door, a balcony, a window of one pane.
  const l = f.length,
    x = l / 2,
    { MIDDLE, NEAR } = kit.levels
  base(f, 0, l, false)
  crown(f, 0, l, m1, m2, kit.levels)
  pillar(f, 0, x - 1.12, { a: m1, strips: [0.38, x - 1.42] }, kit.levels)
  pillar(f, x + 1.12, l, { b: m2, strips: [x + 1.42, l - 0.38] }, kit.levels)
  f.door({ x, w: 2.05, h: 2.35, fanlight: 1.35, style: 'wood', leaves: 2, frame: 0x7a4a2a, goods: 'restaurant' })
  f.sheet(x, 2.42, -0.2, 2.05, 0.16, 0x7a4a2a, MIDDLE)
  pane(f, { ...glazing, x, y: 4.72, w: 2, h: 2.75, panes: 'three', sill: null, seed: 3 })
  f.sheet(x, 6.7, -0.2, 2, 0.09, 'white', MIDDLE)
  f.balcony({ x, y: 4.62, w: 4, out: 0.95, h: 0.95, tone: 0x4c4341, rail: 0x2b2726 })
  pane(f, { ...glazing, x, y: 8.65, w: 1.95, h: 2.15, seed: 4 })
  f.solid({ x, z: 0.05, w: l, d: 0.3, h: 4, name: 'corner' })
  for (const s of [-1, 1]) f.lamp({ x: x + s * 1.35, y: 2.6 })

  // The first bit of Koghbatsi Street, up to where the wall of the map begins.
  base(rest, 0, rest.length, false)
  pillar(rest, 0, 0.95, { a: m2 }, kit.levels)
  crown(rest, 0, rest.length, m2, 0, kit.levels)
  tower(f, kit)
}

// The round room on the roof: sixteen windows between short columns under a flat dome.
function tower(f, kit) {
  if (kit.pen.dry) return
  const { MIDDLE, NEAR } = kit.levels
  const n = 16,
    x = f.length / 2,
    z = -5
  const p = (i, r, y) => {
    const a = ((i + 0.5) * 2 * Math.PI) / n
    return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]
  }
  // One ring of the tower from radius r at y to radius s at v.
  const hoop = (r, y, s, v, tone, o) => {
    for (let i = 0; i < n; i++) f.quad([p(i, r, y), p(i + 1, r, y), p(i + 1, s, v), p(i, s, v)], tone, o)
  }
  const wall = { kind: 'ashlar', course: 0.4 }
  hoop(4.4, top - 0.4, 4.4, 14.05, tuff, wall)
  hoop(4.4, 14.05, 4.56, 14.09, eaves, { level: MIDDLE, shade: 0.8 })
  hoop(4.56, 14.09, 4.56, 14.22, eaves)
  hoop(4.56, 14.22, 4.1, 14.24, eaves)
  hoop(4.1, 15.72, 4.44, 15.72, eaves, { shade: 0.7, level: MIDDLE })
  hoop(4.44, 15.72, 4.44, 16.28, tuff, wall)
  hoop(4.44, 16.28, 4.78, 16.36, eaves, { shade: 0.75 })
  hoop(4.78, 16.36, 4.78, 16.62, eaves)
  hoop(4.78, 16.62, 4.6, 16.68, eaves, { level: MIDDLE })
  hoop(4.6, 16.66, 3.75, 17.4, clay)
  hoop(3.75, 17.4, 2.2, 18.1, clay)
  hoop(2.2, 18.1, 0, 18.4, clay)
  // A little sunk window low in the drum, over the balcony.
  f.sheet(x, 13.3, z + 4.42, 1.3, 0.5, 0x5a4741, MIDDLE)
  const spot = (q) => {
    const g = f.at(q[0], q[2])
    return [g.x, g.z]
  }
  for (let i = 0; i < n; i++) {
    const g = kit.line(spot(p(i, 4.12, 0)), spot(p(i + 1, 4.12, 0)), 2)
    g.Y = f.Y
    const u = g.length / 2
    g.glass(u, 14.24, 0, g.length, 1.48, { goods: 'home', seed: i })
    for (const s of [-1, 1]) g.sheet(u + s * (u - 0.29), 14.24, 0.03, 0.1, 1.48, 'white', MIDDLE)
    g.sheet(u, 14.24, 0.03, 0.08, 1.48, 'white', MIDDLE)
    g.sheet(u, 15.62, 0.03, g.length, 0.1, 'white', NEAR)
    const [cx, , cz] = p(i, 4.24, 0)
    f.post({ x: cx, y: 14.22, z: cz, r: 0.2, top: 0.18, h: 1.36, sides: 6, tone: rough, kind: 'plaster' })
    f.post({ x: cx, y: 15.56, z: cz, r: 0.2, top: 0.27, h: 0.16, sides: 6, tone: eaves, level: MIDDLE })
  }
}

// ---- Koghbatsi Street, 62 m ----
function long(w, half, kit) {
  const { MIDDLE } = kit.levels,
    middle = w.length / 2
  // Both halves are the same, seen in a mirror. m gives the place of a metre.
  const m = (x) => (half ? w.length - x : x)
  const part = (a, b) => [m(a), m(b)].sort((p, q) => p - q)
  w.stone({ tone: tuff, course: 0.46, from: part(0, middle)[0], to: part(0, middle)[1], top })
  const [r0, r1] = part(0, 5.9)
  w.band({ y: 4.28, h: 0.22, out: 0.09, tone: eaves, from: r0, to: r1 })
  crown(w, r0, r1, 0, 0, kit.levels)
  group(w, m(2.25), 7 + half, kit.levels)
  pillar(w, ...part(4.85, 5.9), {}, kit.levels)
  gutter(w, m(5.72), 0x8a8683, kit.levels)
  trio(w, m(2.25), half ? 'books' : 'sweets', true)
  w.awning({ x: m(2.25), y: 3.35, w: 4.3, out: 1.2, drop: 0.5, tone: awning, valance: 0.24 })
  if (half) w.sign({ x: m(2.25), y: 3.62, z: 0.02, w: 2.6, h: 0.5, text: 'Սեբեոս', style: 'board', bg: 'walnut', fg: '#f0e4c8' })
  else w.sign({ x: m(2.25), y: 3.62, z: 0.02, w: 2.6, h: 0.5, text: 'Cool Boba', style: 'letters', fg: '#f4e6ee' })

  // The part that stands out: single broad windows between hewn pillars.
  const [a, b] = part(5.9, 15.9)
  const g = forward(w, a, b, kit)
  const wide = [2.35, 5, 7.65]
  pillar(g, 0, 1.45, { strips: [0.4, 1.05] }, kit.levels)
  pillar(g, 8.55, 10, { strips: [8.95, 9.6] }, kit.levels)
  for (const x of [3.67, 6.32]) pillar(g, x - 0.42, x + 0.42, {}, kit.levels)
  for (const [i, x] of wide.entries()) {
    pane(g, { ...glazing, x, y: 5.2, w: 1.4, h: 2.3, panes: 'cross', seed: i + half * 9 })
    pane(g, { ...glazing, x, y: 8.7, w: 1.4, h: 2.05, panes: 'two', seed: i + 20 + half * 9 })
    pane(g, { ...glazing, x, y: 1.25, w: 1.4, h: 2.5, panes: 'cross', frame: 0x5a3a28, seed: i + 40 + half * 9 })
    g.quad([[x - 0.2, 7.52, 0.03], [x + 0.2, 7.52, 0.03], [x + 0.28, 8.05, 0.03], [x - 0.28, 8.05, 0.03]], rough, { kind: 'rough', level: MIDDLE })
  }
  for (const [x, y] of half ? [[7, 4.6]] : [[3.6, 8], [6.4, 4.55]]) g.aircon({ x, y })

  // The quiet middle: three times three windows, a door in the axis of each half.
  const [c, d] = part(15.9, middle)
  w.plinth({ tone: 0x57504d, kind: 'rough', course: 0.45, top: 0.6, out: 0.1, from: c, to: d })
  w.band({ y: 4.28, h: 0.22, out: 0.09, tone: eaves, from: c, to: d })
  crown(w, c, d, 0, 0, kit.levels)
  const bay = (d - c) / 3
  for (let i = 0; i < 3; i++) {
    const x = c + (i + 0.5) * bay
    group(w, x, i * 4 + half * 2 + 11, kit.levels)
    for (const s of [-1, 0, 1]) {
      if (i === 1 && !s) w.door({ x, w: 1.1, h: 2.35, fanlight: 0.9, style: 'wood', frame: 0x4d3226, goods: 'lobby' })
      else pane(w, { ...glazing, x: x + s * 1.3, y: 1.35, w: 0.84, h: 2.3, frame: i === 1 ? 'white' : 0x5a3a28, seed: i * 3 + s, grille: i === 2 })
    }
    if (i) pillar(w, c + i * bay - 0.42, c + i * bay + 0.42, { head: false }, kit.levels)
  }
  w.aircon({ x: c + bay * 1.5 + 2.05, y: 8 })
}
