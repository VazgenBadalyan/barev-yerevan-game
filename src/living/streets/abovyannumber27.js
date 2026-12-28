// Abovyan 27, the house with the tower at the corner of Isahakyan Street.
// Drawn after a photo of 15 March 2002 by Raffi Kojian (Commons, "Raffi
// Kojian-AM2002-01321.jpg", CC BY 4.0), which shows both wings and the tower from
// across the crossing: a grey arcade, three floors of orange-brown tuff, eight columns
// to Abovyan, five to Isahakyan, and a tower that is one floor higher. The balconies
// stand where the photo has them. Ardshinbank is a shop of the open map at this wall.
// Guess: what the other shops sell, and the colour of the frames today.
import { noise } from '../kit.js'

const house = 217836318
export const takes = [[house, 0, 1, 2, 3, 4]]
export const places = [
  { name: 'Abovyan 27, columns 1 to 4', wall: [house, 4], part: 'near' },
  { name: 'Abovyan 27, columns 5 to 8', wall: [house, 4], part: 'far' },
  { name: 'Abovyan 27, the side to Isahakyan', wall: [house, 0], part: 'side' },
  { name: 'Abovyan 27, the tower', wall: [house, 2], part: 'tower' },
]

const tuff = 0x9f7a60 // orange-brown, the sun adds the orange
const trim = 0x96705a
const dark = 0x7f604f // cornice and balconies, darker from the rain
const grey = 0x7c7670 // the stone of the arcade
const frames = ['white', 'white', 'walnut']
const arcade = 3.45 // its upper edge above the highest ground
const stone = { tone: tuff, course: 0.44 }

export function build(w, { part }, kit) {
  if (part === 'tower') tower(w, kit)
  else if (part === 'side') toIsahakyan(w, kit)
  else toAbovyan(w, part === 'far', kit)
}

const frame = (n) => frames[Math.floor(noise(n) * 3)]
function shell(w, from, to, top = w.height) {
  w.stone({ tone: grey, course: 0.5, from, to, top: arcade })
  w.stone({ ...stone, from, to, bottom: arcade, top })
  w.plinth({ tone: 'darkBasalt', kind: 'plaster', top: -0.35, out: 0.07, from, to })
}
// Belts and eaves of the wings.
function edges(w, from, to, { MIDDLE }) {
  w.band({ y: arcade - 0.18, h: 0.2, out: 0.12, tone: grey, from, to })
  w.band({ y: 4.35, h: 0.12, out: 0.06, tone: trim, from, to })
  w.cornice({ h: 0.42, out: 0.7, tone: dark, from, to })
  w.box({ x: (from + to) / 2, y: w.height - 0.95, w: to - from, h: 0.14, d: 0.07, tone: trim, faces: 'fb', level: MIDDLE })
  const n = Math.round((to - from) / 0.72)
  for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: w.height - 0.62, w: 0.26, h: 0.24, d: 0.34, tone: dark, faces: 'flrb', level: MIDDLE })
}
// A round arch of the arcade with a shop behind it. All tops are level, the street is not.
function arch(w, x, goods, { width = 2.6, top = 2.95, door = false } = {}) {
  const y = 0.36,
    h = top - w.grade(x) - y
  if (door) w.door({ x, w: 1.5, h: 2.4, fanlight: Math.max(0.2, top - w.grade(x, 0.6) - 0.02 - 2.4 - 0.75), arch: true, style: 'glass', goods })
  else w.display({ x, w: width, y, h, arch: true, bays: 2, transom: width / 2 + 0.05, goods, frame: 'bronze' })
  const r = (door ? 1.5 : width) / 2
  w.ring({ x, y: top - r, r, t: 0.3, out: 0.05, tone: 0x6d6761 })
}
// A short stone balcony with a closed front, on two brackets.
function box(w, x, y, width, out, { MIDDLE, NEAR }) {
  w.box({ x, y, w: width, h: 0.78, d: out, tone: dark, kind: 'plaster', faces: 'flrtb' })
  w.box({ x, y: y + 0.78, w: width + 0.14, h: 0.1, d: out + 0.07, tone: trim, faces: 'flrtb', level: MIDDLE })
  for (let i = 0; i < 3; i++) w.sheet(x + ((i - 1) * width) / 3, y + 0.14, out + 0.012, width / 3 - 0.16, 0.48, trim, NEAR)
  for (const s of [-1, 1]) {
    w.box({ x: x + s * (width / 2 - 0.16), y: y - 0.32, w: 0.24, h: 0.32, d: out * 0.8, tone: dark, faces: 'flrb', level: MIDDLE })
    w.box({ x: x + s * (width / 2 - 0.16), y: y - 0.66, w: 0.24, h: 0.34, d: out * 0.45, tone: dark, faces: 'flrb', level: MIDDLE })
  }
}
// An open balcony eleven metres up. The one of the kit has four times the triangles,
// for bars that one could touch.
function iron(w, x, width, out, { MIDDLE, NEAR }) {
  const y = 10.9,
    h = 0.88,
    rail = 0x4a3a30
  w.box({ x, y: y - 0.18, w: width, h: 0.18, d: out, tone: dark, faces: 'flrtb' })
  for (const s of [-1, 1]) {
    const u = x + s * (width / 2 - 0.05)
    w.box({ x: x + s * (width / 2 - 0.3), y: y - 0.52, w: 0.2, h: 0.34, d: out * 0.6, tone: dark, faces: 'flrb', level: MIDDLE })
    w.box({ x: u, y: y + h - 0.05, w: 0.05, h: 0.05, d: out - 0.05, tone: rail, faces: 'lrb', level: MIDDLE })
    for (const z of [0.04, 0.2, 0.36]) w.box({ x: u, y, z, w: 0.02, h: h - 0.05, d: 0.02, tone: rail, faces: 'lr', level: NEAR })
  }
  w.box({ x, y: y + h - 0.05, z: out - 0.08, w: width - 0.04, h: 0.05, d: 0.05, tone: rail, faces: 'fkb' })
  w.box({ x, y: y + 0.08, z: out - 0.07, w: width - 0.08, h: 0.035, d: 0.03, tone: rail, faces: 'fb', level: MIDDLE })
  const n = Math.round(width / 0.17)
  for (let i = 0; i <= n; i++) w.box({ x: x + (i / n - 0.5) * (width - 0.1), y, z: out - 0.07, w: 0.024, h: h - 0.05, d: 0.02, tone: rail, faces: 'fk', level: NEAR })
}
// One column of windows. low: closed stone balcony on the third floor. high: an open
// one under the round window of the fourth.
function column(w, x, n, { low = false, high = false }, kit) {
  const pane = { x, w: 1.2, panes: 'cross', sill: dark }
  w.window({ ...pane, y: 4.6, h: low ? 1.75 : 1.85, arch: low, frame: frame(n), seed: n })
  if (low) for (const s of [-1, 1]) w.pier({ x: x + s * 0.92, w: 0.3, bottom: 4.47, top: 6.25, out: 0.14, tone: trim, kind: 'plaster' })
  w.window({ ...pane, y: low ? 7.8 : 8, h: low ? 2.1 : 1.9, sill: low ? null : dark, frame: frame(n + 0.3), seed: n + 9 })
  if (low) box(w, x, 6.86, 2.15, 0.62, kit.levels)
  w.window({ ...pane, y: high ? 10.95 : 11.3, h: high ? 2.35 : 2, arch: true, sill: high ? null : dark, frame: frame(n + 0.6), seed: n + 18 })
  if (high) iron(w, x, 1.8, 0.6, kit.levels)
}

// ---- The wing along Abovyan Street, 39.6 m ----
const eight = Array.from({ length: 8 }, (_, i) => 5.95 + i * 4.42)
function toAbovyan(w, far, kit) {
  const middle = 21.45,
    [from, to] = far ? [middle, w.length] : [0, middle]
  shell(w, from, to)
  edges(w, from, to, kit.levels)
  for (const [i, x] of eight.entries()) if (x > from && x < to) column(w, x, i + 3, { low: i % 2 === 1, high: i % 2 === 0 }, kit)
  const name = (x, text, width, more) => w.sign({ x, y: 2.93, w: width * 1.25, h: 0.42, text, style: 'letters', fg: '#e8dcc6', ...more })
  if (far) {
    arch(w, eight[4], 'pharmacy', { door: true })
    arch(w, eight[5], 'pharmacy')
    name(eight[4] + 2.2, 'ԴԵՂԱՏՈՒՆ', 2, { fg: '#cfe6d2' })
    arch(w, eight[6], 'wine', { door: true })
    arch(w, eight[7], 'wine')
    name(eight[6] + 2.2, 'ԳԻՆԻ', 1.6)
    w.pipe({ x: w.length - 0.3, from: -0.2, to: 14.2, tone: 0x6d5a4e })
    for (const [x, y] of [[26, 5], [34.8, 8.4]]) w.aircon({ x, y })
    return
  }
  column(w, 2.15, 2, {}, kit)
  arch(w, 2.15, 'office', { width: 2.3 })
  // Where the wing begins the wall stood a little further out. A flat pillar here.
  w.pier({ x: 3.72, w: 0.4, bottom: arcade, top: w.height - 0.95, out: 0.12, cap: false, ...stone })
  w.pipe({ x: 3.4, from: -0.6, to: 14.2, tone: 0x7a3f30 })
  arch(w, eight[0], 'flowers', { door: true })
  arch(w, eight[1], 'flowers')
  name(eight[0] + 2.2, 'ԾԱՂԻԿՆԵՐ', 2.1)
  arch(w, eight[2], 'bank', { door: true })
  arch(w, eight[3], 'bank')
  w.sign({ x: 17.1, y: 2.95, w: 3.4, h: 0.42, text: 'Արդշինբանկ', style: 'letters', fg: '#e08a3a' })
  for (const [x, y] of [[8.1, 8.3], [12.6, 5.1], [17.1, 11.6]]) w.aircon({ x, y })
}

// ---- The wing along Isahakyan Street, 28.8 m ----
function toIsahakyan(w, kit) {
  shell(w, 0, w.length)
  edges(w, 0, w.length, kit.levels)
  const five = [2.9, 7.6, 12.3, 17, 21.7]
  for (const [i, x] of five.entries()) column(w, x, i + 14, { low: i === 3, high: i === 0 || i === 4 }, kit)
  column(w, 26.7, 20, {}, kit)
  w.pier({ x: 24.4, w: 0.4, bottom: arcade, top: w.height - 0.95, out: 0.12, cap: false, ...stone })
  w.pipe({ x: 24.8, from: -0.6, to: 14.2, tone: 0x7a3f30 })
  w.window({ x: 2.9, y: 0.9, w: 1, h: 1.7, panes: 'two', frame: 'walnut', sill: 'basalt', grille: true })
  arch(w, five[1], 'grocery')
  arch(w, five[2], 'grocery', { door: true })
  w.sign({ x: 9.95, y: 2.93, w: 2.2, h: 0.42, text: 'ԽԱՆՈՒԹ', style: 'letters', fg: '#e8dcc6' })
  arch(w, five[3], 'salon', { door: true })
  arch(w, five[4], 'salon')
  w.sign({ x: 19.35, y: 2.93, w: 2.4, h: 0.42, text: 'ՎԱՐՍԱՎԻՐԱՆՈՑ', style: 'letters', fg: '#e8dcc6' })
  arch(w, 26.6, 'cafe', { width: 2.2 })
  for (const [x, y] of [[5.2, 11.7], [14.6, 8.3], [19.4, 5]]) w.aircon({ x, y })
}

// ---- The tower: three broad faces, half a metre before the walls of the map ----
const top = 19.4
function tower(w, kit) {
  // The walls of the house behind it stay closed.
  const walls = [kit.wall(house, 1), w, kit.wall(house, 3)]
  for (const q of walls) q.stone({ ...stone, top: q.height })
  // Corners in the frame of the middle wall, from left to right.
  const out = 0.55,
    corner = walls.flatMap((q) => [q.at(0), q.at(q.length)]).map(({ x, z }) => [x - w.X, z - w.Z])
  const [p1, p2] = [corner[0], corner[1]],
    [p4, p3] = [corner[5], corner[4]]
  // Moves the side a-b outwards and gives the point e metres before a and where it
  // meets the front.
  const shift = (a, b, s) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      n = [-d[1] * s, d[0] * s]
    const from = [a[0] + n[0] * out - d[0] * 0.35, a[1] + n[1] * out - d[1] * 0.35],
      t = (out - from[1]) / d[1]
    return [from, [from[0] + d[0] * t, out]]
  }
  const [q1, q2] = shift(p1, p2, 1),
    [q4, q3] = shift(p4, p3, -1)
  const deep = -5.6
  const ring = [[q1[0], deep], q1, q2, q3, q4, [q4[0], deep]]
  const game = ([x, z]) => {
    const p = w.at(x, z)
    return [p.x, p.z]
  }
  const faces = [1, 2, 3].map((i) => {
    const f = kit.line(game(ring[i]), game(ring[i + 1]), top)
    f.Y = w.Y
    return f
  })
  // Half of the turn at each corner, so that belts and eaves meet in a clean joint.
  const slope = ring.map((p, i) => {
    if (!i || i === ring.length - 1) return 0
    const a = Math.atan2(p[1] - ring[i - 1][1], p[0] - ring[i - 1][0]),
      b = Math.atan2(ring[i + 1][1] - p[1], ring[i + 1][0] - p[0])
    return Math.tan((a - b) / 2)
  })
  const { MIDDLE } = kit.levels
  // A belt round the tower. sides: also along the two walls that go back.
  const belt = (y, h, d, tone, { sides = false, under = true, level } = {}) => {
    for (let i = sides ? 0 : 1; i < (sides ? 5 : 4); i++) {
      const a = ring[i],
        b = ring[i + 1],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
        at = (x, z, v) => [a[0] + u[0] * x - u[1] * z, v, a[1] + u[1] * x + u[0] * z]
      const s = -d * slope[i],
        e = l + d * slope[i + 1]
      w.quad([at(s, d, y), at(e, d, y), at(e, d, y + h), at(s, d, y + h)], tone, { level })
      w.quad([at(s, d, y + h), at(e, d, y + h), at(l, 0, y + h), at(0, 0, y + h)], tone, { level: MIDDLE })
      if (under) w.quad([at(0, 0, y), at(l, 0, y), at(e, d, y), at(s, d, y)], tone, { level: MIDDLE, shade: 0.75 })
    }
  }
  belt(arcade - 0.18, 0.2, 0.12, grey)
  belt(4.35, 0.12, 0.07, trim)
  belt(14.95, 0.16, 0.08, trim, { sides: true })
  belt(top - 1.02, 0.16, 0.08, trim, { sides: true, level: MIDDLE })
  belt(top - 0.42, 0.16, 0.42, dark, { sides: true })
  belt(top - 0.26, 0.26, 0.78, dark, { sides: true })
  // Flanks and back above the roofs of the wings, and a low roof with a small peak.
  const wall = (a, b, bottom, o) => w.quad([[a[0], bottom, a[1]], [b[0], bottom, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]], tuff, { kind: 'ashlar', course: 0.44, ...o })
  wall(ring[0], q1, arcade)
  wall(q4, ring[5], arcade)
  for (const [a, b] of [[ring[0], q1], [q4, ring[5]]]) w.quad([[a[0], -1.6, a[1]], [b[0], -1.6, b[1]], [b[0], arcade, b[1]], [a[0], arcade, a[1]]], grey, { kind: 'ashlar', course: 0.5 })
  wall(ring[5], ring[0], 13)
  const mid = [(q1[0] + q4[0]) / 2, top + 1.05, (deep + out) / 2]
  for (let i = 0; i < 6; i++) {
    const a = ring[i],
      b = ring[(i + 1) % 6]
    w.quad([[a[0], top, a[1]], [b[0], top, b[1]], mid, mid], 0x6f4a3a, { kind: 'metal' })
  }
  // Two narrow round windows in each flank as well.
  for (const [q, s] of [[q1, 1], [q4, -1]]) for (const z of [-1.55, -2.65]) {
    w.glass(q[0] - s * 0.02, 15.7, q[1] + z, 0.72, 1.95, { goods: 'home', side: s })
    w.box({ x: q[0] - s * 0.04, y: 15.6, z: q[1] + z - 0.45, w: 0.1, h: 0.1, d: 0.9, tone: dark, level: MIDDLE })
  }

  for (const [i, f] of faces.entries()) {
    const l = f.length,
      x = l / 2,
      main = i === 1
    f.stone({ tone: grey, course: 0.5, top: arcade })
    f.stone({ ...stone, bottom: arcade, top })
    f.plinth({ tone: 'darkBasalt', kind: 'plaster', top: -0.35, out: 0.07 })
    f.solid({ x, z: -0.27, w: l, d: 0.55, h: 4, name: 'tower' })
    // Ground floor: the great arch of the shop in the middle, two smaller beside it.
    if (main) {
      f.door({ x, w: 2.5, h: 2.35, fanlight: 0.35, arch: true, style: 'glass', goods: 'cafe', frame: 'bronze' })
      f.ring({ x, y: 1.55, r: 1.25, t: 0.42, out: 0.08, tone: 0x6d6761 })
      f.sign({ x, y: 3.02, w: 2.6, h: 0.32, text: 'ՍՐՃԱՐԱՆ', style: 'letters', fg: '#d9a441' })
      for (const s of [-1, 1]) f.lamp({ x: x + s * 1.95, y: 1.2 })
    } else arch(f, x, 'cafe', { width: Math.min(2, l - 1.1) })
    const width = main ? 1.45 : 1.15,
      pane = { x, w: width, panes: 'cross', sill: null, frame: 'white' }
    // Second floor: a round window over a carved panel.
    f.window({ ...pane, y: 4.6, h: 1.8, arch: true, sill: dark, surround: trim, seed: i })
    // Third floor: a closed stone balcony before a high window.
    f.window({ ...pane, y: 7.8, h: 2.15, seed: i + 5, frame: 'walnut' })
    box(f, x, 6.86, main ? 2.6 : Math.min(2.1, l - 0.9), 0.6, kit.levels)
    // Fourth floor: a round window deep in a great double arch.
    f.window({ ...pane, y: 10.95, h: 2.6, arch: true, seed: i + 9 })
    iron(f, x, width + 0.8, 0.62, kit.levels)
    const r = l / 2 - 0.62
    f.ring({ x, y: 12.35, r, rise: 1.75, t: 0.26, out: 0.16, tone: trim })
    f.ring({ x, y: 12.35, r: r + 0.26, rise: 2.01, t: 0.14, out: 0.1, tone: dark })
    // The storey above the roofs: two round windows side by side.
    for (const s of [-0.53, 0.53]) f.window({ x: x + s, y: 15.7, w: 0.74, h: 2, arch: true, panes: 'two', frame: 'white', sill: dark, seed: i * 3 + s })
    f.post({ x, y: 15.7, z: 0.02, r: 0.1, h: 1.6, sides: 6, tone: trim, level: MIDDLE })
  }
  // Round shafts at the corners of the tower, with broad heads under the arches.
  for (const [x, z] of [q1, q2, q3, q4]) {
    w.post({ x, z: z - 0.06, y: 4.47, r: 0.3, h: 7.1, sides: 10, tone: tuff, kind: 'plaster' })
    w.post({ x, z: z - 0.06, y: 11.57, r: 0.3, top: 0.62, h: 0.42, sides: 8, tone: dark })
    w.post({ x, z: z - 0.06, y: 11.99, r: 0.62, h: 0.34, sides: 8, tone: dark })
    w.disc({ x, z: z - 0.06, y: 12.33, r: 0.62, tone: dark, level: MIDDLE })
  }
}
