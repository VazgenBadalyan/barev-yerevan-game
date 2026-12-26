// Three houses of Teryan Street that everybody knows by their shape.
// Number 62, the house of the specialists at the corner of Moskovyan Street: a round
// corner of white double columns over three floors, on two dark floors of rough tuff.
// Number 66 behind the ring park: two stone wings with blue glass edges, and between them
// a hollow front of white curved balconies.
// Number 69 across the street from 62: cream blocks between tall pilasters of polished
// rose marble, white domed awnings, glass gables in the roof.
//
// Seen in photos on Wikimedia Commons: "Residential House for Professionals" by
// Armineaghayan, June 2019 (number 62), "Жилой дом в Ереване" by Давид26, March 2022
// (number 66), and "Teryan Street 69 building, Kentron, Yerevan, June 2023" by
// Textfabrikant (number 69, with the names it carried then). Guesses are marked: how the pattern of number 62 goes on far from the
// corner, the outer steps of number 66.
const round = 217850628
const hollow = 168367914
const marble = 820111173

export const takes = [
  [round, 7, 8, 9, 10, 11],
  [hollow, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
  [marble, 1],
]
export const places = [
  { name: 'Teryan 62, round corner', wall: [round, 9], part: corner },
  { name: 'Teryan 62, Teryan Street by the corner', wall: [round, 11], part: wing, side: 1, from: 0, to: 33 },
  { name: 'Teryan 62, Teryan Street, far half', wall: [round, 11], part: wing, side: 1, from: 33, to: 64.3 },
  { name: 'Teryan 62, Moskovyan Street by the corner', wall: [round, 7], part: wing, side: -1, from: 0, to: 33 },
  { name: 'Teryan 62, Moskovyan Street, far half', wall: [round, 7], part: wing, side: -1, from: 33, to: 63.55 },
  { name: 'Teryan 66, hollow front', wall: [hollow, 8], part: bow },
  { name: 'Teryan 66, left wing', wall: [hollow, 2], part: tower, glass: 1, xs: [8.6], open: 4.6 },
  { name: 'Teryan 66, left wing, inner side', wall: [hollow, 3], part: tower, glass: -1, xs: [6.4, 10] },
  { name: 'Teryan 66, right wing, inner side', wall: [hollow, 12], part: tower, glass: 1, xs: [3.4, 7] },
  { name: 'Teryan 66, right wing', wall: [hollow, 13], part: tower, glass: -1, xs: [6.5] },
  { name: 'Teryan 66, right wing, step', wall: [hollow, 14], part: tower, xs: [] },
  { name: 'Teryan 66, right wing, balconies', wall: [hollow, 15], part: tower, xs: [8.3], open: 3.2 },
  { name: 'Teryan 66, right wing, last step', wall: [hollow, 16], part: tower, xs: [] },
  { name: 'Teryan 66, right wing, end', wall: [hollow, 17], part: tower, xs: [2.9] },
  { name: 'Teryan 69', wall: [marble, 1], part: marbled },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

function shifted(w, kit, z, from = 0, to = w.length, height = w.height) {
  const [a, b] = [from, to].map((x) => {
    const p = w.at(x, z)
    return [p.x, p.z]
  })
  const l = kit.line(a, b, height)
  l.Y = w.Y
  return l
}
// A point of the map in the frame of a wall: [x, z].
function local(w, p) {
  const o = w.at(0, 0),
    a = w.at(1, 0),
    b = w.at(0, 1),
    d = [p.x - o.x, p.z - o.z]
  return [d[0] * (a.x - o.x) + d[1] * (a.z - o.z), d[0] * (b.x - o.x) + d[1] * (b.z - o.z)]
}
// The corners of a row of walls, moved z metres to the front.
function along(walls, z, from = 0, to = walls.at(-1).length) {
  const out = [walls[0].at(from, z)]
  for (let i = 1; i < walls.length; i++) {
    const [p, q] = [walls[i - 1].at(walls[i - 1].length, z), walls[i].at(0, z)],
      o = walls[i].at(0, 0),
      m = { x: (p.x + q.x) / 2 - o.x, z: (p.z + q.z) / 2 - o.z },
      k = (z * z) / (m.x * m.x + m.z * m.z)
    out.push({ x: o.x + m.x * k, z: o.z + m.z * k })
  }
  out.push(walls.at(-1).at(to, z))
  return out
}

// ---- Teryan 62 ----
const plaster = 0xb7a497
const dark = 0x6b6561 // rough tuff of the two lower floors
const black = 0x57514c // cornice
const white = 0xf1ede5
const floors = [5.9, 9.2, 12.5]
const crown = 16 // underside of the cornice
const reach = 4.2 // so far the columns go on along both streets
const bays = 7

// Stone rail between two points on one height.
function rail(w, kit, x0, x1, y, z, tone = white) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    x = (x0 + x1) / 2,
    l = x1 - x0,
    n = Math.max(2, Math.round(l / 0.27))
  w.box({ x, y, z: z - 0.1, w: l, h: 0.1, d: 0.2, tone, faces: 'ft', level: MIDDLE })
  w.box({ x, y: y + 0.72, z: z - 0.12, w: l, h: 0.14, d: 0.24, tone, faces: 'ftbk', level: ALWAYS })
  for (let i = 0; i < n; i++) {
    const u = x0 + ((i + 0.5) * l) / n
    w.post({ x: u, y: y + 0.1, z, r: 0.05, top: 0.09, h: 0.28, sides: 4, tone, level: NEAR })
    w.post({ x: u, y: y + 0.38, z, r: 0.09, top: 0.045, h: 0.34, sides: 4, tone, level: NEAR })
  }
}
// White shafts, one or two, under one leafy head.
function shafts(w, kit, x, z, bottom, top, n = 2, r = 0.24) {
  const { MIDDLE } = kit.levels,
    gap = n > 1 ? r * 1.35 : 0,
    wide = n > 1 ? 1.12 : r * 2.4
  for (const s of n > 1 ? [-1, 1] : [0]) {
    w.post({ x: x + s * gap, y: bottom, z, r: r * 1.25, top: r * 1.05, h: 0.22, sides: 8, tone: white, level: MIDDLE })
    w.post({ x: x + s * gap, y: bottom, z, r, top: r * 0.88, h: top - bottom - 1, sides: 8, tone: white })
  }
  for (const [y, h, grow] of [[top - 1.02, 0.34, 0], [top - 0.68, 0.36, 0.1], [top - 0.32, 0.32, 0.22]]) {
    const [a, d] = [wide + grow, r * 2.2 + grow]
    w.box({ x, y, z: z - d / 2, w: a, h, d, tone: white, faces: 'flrb' })
  }
  w.quad([[x - wide / 2, top - 1, z + r * 1.1 + 0.02], [x + wide / 2, top - 1, z + r * 1.1 + 0.02], [x + wide / 2 + 0.06, top - 0.33, z + r * 1.1 + 0.09], [x - wide / 2 - 0.06, top - 0.33, z + r * 1.1 + 0.09]], 0xf1ede5, { kind: 'carved', uv: [[0, 2], [2, 2], [2, 2.999], [0, 2.999]], level: MIDDLE })
}
function corner(w9, kit) {
  const { ALWAYS, MIDDLE } = kit.levels
  const walls = [7, 8, 9, 10, 11].map((k) => (k === 9 ? w9 : kit.wall(round, k))),
    L = walls[0].length
  for (const w of walls.slice(1, 4)) {
    w.stone({ tone: plaster, kind: 'plaster', bottom: 5.8 })
    w.stone({ tone: dark, kind: 'rough', course: 0.45, top: 5.8 })
  }
  // The line of the columns, cut into equal bays.
  const line = along(walls, 1.05, L - reach, reach),
    lengths = line.slice(1).map((p, i) => Math.hypot(p.x - line[i].x, p.z - line[i].z)),
    all = lengths.reduce((a, b) => a + b, 0)
  const at = (s) => {
    let i = 0
    while (i < lengths.length - 1 && s > lengths[i]) s -= lengths[i++]
    const t = s / lengths[i]
    return [line[i].x + (line[i + 1].x - line[i].x) * t, line[i].z + (line[i + 1].z - line[i].z) * t]
  }
  const marks = Array.from({ length: bays + 1 }, (_, i) => at((all * i) / bays))
  const top = w9.height
  for (let i = 0; i < bays; i++) {
    const f = kit.line(marks[i], marks[i + 1], top)
    f.Y = w9.Y
    const W = f.length,
      m = W / 2
    // Rough foot with a low window, over it a dark open floor with a white rail.
    f.stone({ tone: dark, kind: 'rough', course: 0.45, top: 2 })
    f.quad([[-0.1, 2, 0], [W + 0.1, 2, 0], [W + 0.1, 2, -1.6], [-0.1, 2, -1.6]], 0x85807a)
    if (i !== 3) f.window({ x: m, y: 0.55, w: 1.5, h: 0.95, panes: 'two', frame: 'iron', sill: null, goods: i % 2 ? 'bar' : 'cafe', seed: i, depth: 0.15 })
    rail(f, kit, 0.55, W - 0.55, 2, -0.12)
    f.box({ x: m, y: 5.25, z: -1.1, w: W + 0.1, h: 0.65, d: 1.1, tone: dark, kind: 'ashlar', course: 0.65, faces: 'fb' })
    // Slabs of the three balconies.
    for (const y of floors) {
      f.box({ x: m, y: y - 0.02, z: -1.4, w: W + 0.16, h: 0.14, d: 1.44, tone: y > 6 ? 0xb8afa3 : 0x85807a, faces: 'ftb' })
      if (y > 6) f.box({ x: m, y: y - 0.24, z: -0.3, w: W, h: 0.22, d: 0.3, tone: plaster, faces: 'fbk', level: MIDDLE })
      rail(f, kit, 0.62, W - 0.62, y + 0.12, -0.14)
    }
    // Ceiling and the heavy black cornice.
    f.box({ x: m, y: crown, z: -1.4, w: W + 0.2, h: 0.02, d: 1.5, tone: 0xb3a89b, faces: 'b' })
    f.box({ x: m, y: crown, z: 0, w: W + 0.12, h: 0.42, d: 0.16, tone: plaster, faces: 'fb' })
    f.box({ x: m, y: crown + 0.42, z: 0, w: W + 0.2, h: 0.3, d: 0.42, tone: black, faces: 'fb' })
    f.box({ x: m, y: crown + 0.72, z: -1.5, w: W + 0.42, h: 0.42, d: 2.3, tone: black, faces: 'ftb' })
    const n = Math.round(W / 0.62)
    for (let j = 0; j < n; j++) f.box({ x: ((j + 0.5) * W) / n, y: crown + 0.5, z: 0.42, w: 0.26, h: 0.22, d: 0.26, tone: black, faces: 'flrb', level: MIDDLE })
    f.solid({ x: m, z: -0.55, w: W, d: 1, h: 2, name: 'foot' })
    // Doors and windows in the wall behind, in the middle of the bay as near as they fit.
    const c = f.at(m, -1.05)
    let best = null
    for (const w of walls) {
      const [x, z] = local(w, c),
        off = Math.abs(z) + Math.max(0, 0.9 - x, x - w.length + 0.9) * 2
      if (!best || off < best[0]) best = [off, w, Math.min(w.length - 0.85, Math.max(0.85, x))]
    }
    const [, w, x] = best
    w.window({ x, y: 2.1, w: 1.5, h: 2.6, panes: 'three', frame: 0x4a3a30, sill: null, goods: 'restaurant', seed: i })
    for (const [j, y] of floors.entries()) w.window({ x, y: y + 0.14, w: 1.4, h: 2.35, panes: (i + j) % 3 ? 'vent' : 'two', frame: (i * 3 + j) % 4 ? 'white' : 0x6a4a35, sill: null, seed: i * 5 + j })
  }
  // The ends of the round part.
  for (const [k, x, s] of [[0, 0, -1], [bays - 1, null, 1]]) {
    const f = kit.line(marks[k], marks[k + 1], top)
    f.Y = w9.Y
    const X = x ?? f.length
    f.side(X, -0.4, 2, -1.05, 0, s, dark, { kind: 'rough', course: 0.45, level: ALWAYS })
    f.side(X, crown + 0.72, crown + 1.14, -1.05, 0.8, s, black, { level: ALWAYS })
  }
  // Dark piers with the double columns on top.
  for (const [i, p] of marks.entries()) {
    const [a, b] = [marks[Math.max(0, i - 1)], marks[Math.min(bays, i + 1)]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      t = [((b[0] - a[0]) / l) * 0.6, ((b[1] - a[1]) / l) * 0.6]
    const q = kit.line([p[0] - t[0], p[1] - t[1]], [p[0] + t[0], p[1] + t[1]], top)
    q.Y = w9.Y
    q.box({ x: 0.6, y: -0.3, z: -0.75, w: 1.05, h: 7.2, d: 0.86, tone: dark, kind: 'ashlar', course: 0.55, faces: 'flrt' })
    q.box({ x: 0.6, y: 6.9, z: -0.8, w: 1.18, h: 0.16, d: 0.98, tone: 0x7a746f, faces: 'flrt' })
    shafts(q, kit, 0.6, -0.32, 7.06, crown + 0.05, i && i < bays ? 2 : 1, 0.25)
  }
  // The name of the grill house is on the map; the letters stand on the foot.
  const mid = kit.line(marks[3], marks[4], top)
  mid.Y = w9.Y
  mid.sign({ x: mid.length / 2, y: 0.75, w: 2.7, h: 0.75, text: 'MR. GYROS', style: 'letters', fg: '#d3332b' })
}

function wing(w, kit, { side, from, to }) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    c = (u) => (side > 0 ? u : w.length - u) // u: metres from the corner
  const [l, r] = [c(from), c(to)].sort((a, b) => a - b)
  w.stone({ tone: plaster, kind: 'plaster', bottom: 5.8, from: l, to: r })
  w.stone({ tone: dark, kind: 'rough', course: 0.45, top: 5.8, from: l, to: r })
  w.band({ y: 5.72, h: 0.26, out: 0.2, tone: dark, from: l, to: r })
  w.band({ y: crown - 0.1, h: 0.5, out: 0.12, tone: plaster, from: l, to: r })
  w.box({ x: (l + r) / 2, y: crown + 0.4, z: 0, w: r - l, h: 0.32, d: 0.42, tone: black, faces: 'flrb' })
  w.box({ x: (l + r) / 2, y: crown + 0.72, z: 0, w: r - l, h: H - crown - 0.68, d: 0.8, tone: black, faces: 'flrtb' })
  const n = Math.round((r - l) / 0.62)
  for (let j = 0; j < n; j++) w.box({ x: l + ((j + 0.5) * (r - l)) / n, y: crown + 0.5, z: 0.42, w: 0.26, h: 0.22, d: 0.26, tone: black, faces: 'flrb', level: kit.levels.NEAR })
  const inside = (u) => u > from + 0.01 && u < to - 0.01
  if (!from) w.sign({ x: c(5), y: 4.6, w: 0.5, h: 0.32, text: '62', style: 'plate' })
  const single = (u, i) => {
    if (!inside(u)) return
    for (const [j, y] of [6.95, 10.2, 13.45].entries()) w.window({ x: c(u), y, w: 1.2, h: 1.8, frame: (i + j) % 4 ? 'white' : 0x6a4a35, sill: white, seed: i * 9 + j })
    lower(u, i)
  }
  // Two floors of rough tuff: a low window in the foot, a tall one with a rail over it.
  function lower(u, i, wide = 1.35) {
    w.window({ x: c(u), y: 2.55, w: wide, h: 2.3, panes: 'three', frame: 0x4a3a30, sill: null, goods: i % 3 ? 'home' : 'office', seed: i })
    w.box({ x: c(u), y: 2.2, z: 0, w: wide + 0.9, h: 0.2, d: 0.42, tone: 0x85807a, faces: 'flrtb' })
    rail(w, kit, c(u) - wide / 2 - 0.35, c(u) + wide / 2 + 0.35, 2.4, 0.3)
    if (!shops[side].some(([v]) => Math.abs(v - u) < 2.45)) w.window({ x: c(u), y: 0.5, w: 1.3, h: 1, frame: 'iron', sill: null, goods: 'papered', seed: i })
  }
  // A tall window between two slim columns over the two top floors.
  const twin = (u, i) => {
    if (!inside(u)) return
    const x = c(u)
    w.window({ x, y: 9.55, w: 1.45, h: 5.2, panes: 'cross', frame: 'white', sill: null, seed: i })
    w.box({ x, y: 9.2, z: 0, w: 2.9, h: 0.26, d: 0.62, tone: white, faces: 'flrtb' })
    for (const s of [-1, 1]) {
      w.box({ x: x + s * 1.1, y: 8.75, z: 0, w: 0.3, h: 0.45, d: 0.45, tone: white, faces: 'flrb', level: MIDDLE })
      shafts(w, kit, x + s * 1.1, 0.33, 9.46, crown - 0.02, 1, 0.2)
    }
    w.window({ x, y: 6.95, w: 1.3, h: 1.5, frame: 'white', sill: white, seed: i })
    lower(u, i)
  }
  // Open rooms behind four double columns.
  const loggia = (u0, count, i) => {
    const bay = 3.2,
      wide = bay * count,
      m = u0 + wide / 2
    if (!inside(m)) return
    const x = c(m),
      [a, b] = [x - wide / 2, x + wide / 2]
    w.hole({ x, y: floors[0] + 0.2, w: wide, h: crown - floors[0] - 0.3, depth: 1.4, tone: plaster })
    const back = shifted(w, kit, -1.4, a - 0.02, b + 0.02, crown)
    back.stone({ tone: plaster, kind: 'plaster', bottom: floors[0], top: crown })
    for (const [j, y] of floors.entries()) {
      w.box({ x, y: y + (j ? -0.12 : 0.06), z: -1.4, w: wide, h: j ? 0.26 : 0.16, d: j ? 1.42 : 1.6, tone: 0xb8afa3, faces: 'ftb' })
      for (let k = 0; k < count; k++) {
        back.window({ x: 0.02 + bay * (k + 0.5), y: y + 0.22, w: 1.3, h: 2.25, panes: (k + j + i) % 3 ? 'vent' : 'two', frame: (k + j) % 4 ? 'white' : 0x6a4a35, sill: null, depth: 0.1, seed: i * 7 + k * 3 + j })
        rail(w, kit, a + bay * k + 0.5, a + bay * (k + 1) - 0.5, y + (j ? 0.14 : 0.22), -0.16)
      }
    }
    for (let k = 0; k <= count; k++) {
      const X = Math.min(b - 0.35, Math.max(a + 0.35, a + bay * k))
      w.box({ x: X, y: floors[0] + 0.1, z: -0.7, w: k % count ? 1.1 : 0.7, h: 1, d: 0.78, tone: dark, kind: 'ashlar', course: 0.5, faces: 'flrt' })
      shafts(w, kit, X, -0.3, 6.95, crown - 0.1, k % count ? 2 : 1, 0.22)
    }
    for (let k = 0; k < count; k++) lower(side > 0 ? u0 + bay * (k + 0.5) : u0 + bay * (count - k - 0.5), k + i)
  }
  single(6.1, 1)
  twin(9.4, 2)
  single(12.7, 3)
  loggia(14.9, 4, 4)
  single(30.1, 5)
  // Guess: from here the same pattern once more.
  twin(35.2, 6)
  single(38.6, 7)
  loggia(40.8, 4, 1)
  single(56, 2)
  single(59.3, 3)
  if (w.length > 64) single(62.4, 4)
  for (const u of [7.8, 33.4]) if (inside(u)) w.pipe({ x: c(u), to: crown, tone: 0xa7a39c })
  for (const [u, y] of [[11, 7.4], [29, 10.8], [37, 3.4], [57.6, 7.2]]) if (inside(u)) w.aircon({ x: c(u), y })
  for (const [u, text, goods, bg] of shops[side])
    if (inside(u)) {
      w.door({ x: c(u) - 1.25, w: 1.05, h: 1.95, goods })
      w.display({ x: c(u) + 0.5, w: 2.1, y: 0.35, h: 1.45, goods, frame: 'iron', bays: 2 })
      // A flat canopy carries the name, in front of the slabs of the floor above.
      w.box({ x: c(u), y: 2, z: 0, w: 3.7, h: 0.47, d: 0.46, tone: 'iron', faces: 'flrtb' })
      w.sign({ x: c(u), y: 2.02, z: 0.48, w: 3.6, h: 0.42, text, style: 'board', bg })
    }
}
// Shops in the foot: [metres from the corner, name, goods, colour of the board]. The names
// and places are those of the map; the two plain words at 47 m are a guess.
const shops = {
  1: [[15.6, 'ԺԻՆԳՅԱԼՈՎ ՀԱՑ', 'bakery', '#2f5a35'], [31, 'ՄԵԼԱՆՏԵ', 'clothes', '#1b1b1d'], [47.2, 'ԳՐԱՏՈՒՆ', 'books', 'navy']],
  [-1]: [[24, 'LAHMAJO', 'restaurant', 'wine'], [47.2, 'ՍՐՃԱՐԱՆ', 'cafe', '#3a2a22']],
}

// ---- Teryan 66 ----
const slabs = 0xbab3b2 // pinkish grey stone
const rim = 0xe9e7e4
const storey = 3.12
const first = 9.7 // floor of the first row of balconies
const rows = 10
const blue = 'graphite'
// Panes that only mirror the sky, no two of the same blue.
const mirrors = [0x8fb9d2, 0x7fa9c4, 0x9cc6dc, 0x86b2cb]
function mirror(w, x, y, wide, high, n, seed, z) {
  for (let i = 0; i < n; i++) w.sheet(x - wide / 2 + ((i + 0.5) * wide) / n, y, z, wide / n - 0.07, high, mirrors[(seed * 5 + i * 3 + ((seed * i) % 7)) % 4], 0, 'metal')
}

// One face of the two wings: blue glass at the inner edge, a column of windows, open
// balconies, and big windows in the two high floors at the foot.
function tower(w, kit, { glass = 0, xs, open }) {
  const L = w.length,
    H = w.height
  w.stone({ tone: slabs, course: 0.62 })
  w.band({ y: H - 0.35, h: 0.35, out: 0.12, tone: rim })
  const pane = Math.min(4.8, L * 0.32)
  for (let k = 0; k < rows; k++) {
    const y = first + k * storey
    if (glass) {
      // Two rows of blue panes on every floor, a room behind one of them.
      const x = glass > 0 ? L - pane / 2 - 0.12 : pane / 2 + 0.12,
        lit = (k * 2 + (glass > 0 ? 1 : 0)) % 3,
        part = pane / 3
      w.sheet(x, y - 0.9, 0.02, pane, storey, 0x39464f, 0, 'metal')
      mirror(w, x, y - 0.86, pane, 1.1, 3, k, 0.05)
      mirror(w, x, y + 0.3, pane, 1.84, 3, k + 4, 0.05)
      w.glass(x + (lit - 1) * part, y + 0.3, 0.08, part - 0.07, 1.84, { goods: 'home', depth: 13.4, seed: k })
    }
    for (const x of xs) w.window({ x, y: y + 0.7, w: 1.55, h: 1.5, frame: 'white', sill: null, seed: k * 3 + x })
    if (open) {
      w.hole({ x: open, y: y + 0.08, w: 4.2, h: 2.7, depth: 1.3, tone: slabs })
      w.box({ x: open, y: y - 0.2, z: 0, w: 4.4, h: 1.15, d: 0.9, tone: slabs, kind: 'ashlar', course: 0.62, faces: 'flrtb' })
    }
  }
  if (open) {
    const back = shifted(w, kit, -1.3, open - 2.12, open + 2.12, H)
    back.stone({ tone: 0x8f847d, kind: 'plaster', bottom: first, top: first + rows * storey })
    for (let k = 0; k < rows; k++) back.window({ x: 2.12, y: first + k * storey + 0.2, w: 2.2, h: 2.2, panes: 'three', frame: 'white', sill: null, depth: 0.08, seed: k })
  }
  // The foot: two rows of tall windows, some with posters behind the glass.
  for (const [i, x] of (L > 12 ? [2.6, 8.2, 13] : L > 7 ? [L * 0.28, L * 0.74] : L > 5 ? [L / 2] : []).entries()) {
    const lo = Math.max(w.grade(x) + 0.7, -2.6)
    w.window({ x, y: 5, w: 1.75, h: 2.9, panes: 'one', frame: blue, sill: null, goods: 'office', seed: i })
    w.window({ x, y: lo, w: 1.75, h: 3.1, panes: 'one', frame: blue, sill: null, goods: i % 2 ? 'papered' : 'clothes', seed: i + 5 })
  }
}
function bow(w8, kit) {
  const { ALWAYS, MIDDLE } = kit.levels
  const walls = [4, 5, 6, 7, 8, 9, 10, 11].map((k) => (k === 8 ? w8 : kit.wall(hollow, k)))
  const H = w8.height
  const last = first + rows * storey
  for (const [i, w] of walls.entries()) {
    const L = w.length
    w.stone({ tone: 0x4a565e, kind: 'plaster', bottom: -2.9, top: last })
    w.stone({ tone: slabs, course: 0.62, bottom: last })
    const parts = L > 4 ? 3 : 2
    for (let k = 0; k < rows; k++) {
      const y = first + k * storey + 0.05,
        lit = (i * 2 + k) % 4
      mirror(w, L / 2, y, L, 2.75, parts, i * 3 + k, 0.03)
      if (lit < parts) w.glass(((lit + 0.5) * L) / parts, y, 0.06, L / parts - 0.07, 2.75, { goods: 'home', depth: 13.4, seed: i * 11 + k })
    }
    w.window({ x: L / 2, y: 4.5, w: L - 0.12, h: 3.6, panes: 'two', frame: blue, sill: null, depth: 0.06, goods: 'office', seed: i })
    if (i !== 4) w.window({ x: L / 2, y: w.grade(L / 2) + 0.1, w: L - 0.12, h: 4.1, panes: 'two', frame: blue, sill: null, depth: 0.06, goods: 'lobby', seed: i })
    else w.door({ x: L / 2, w: 2.6, h: 2.6, leaves: 2, fanlight: 1, frame: 'aluminium', goods: 'lobby' })
  }
  // Curved rims, all in the frame of one wall.
  // The bow leaves the wings at a flat angle: the rims run on until they meet them.
  const lean = [walls[0].look - kit.wall(hollow, 3).look, kit.wall(hollow, 12).look - walls.at(-1).look].map((a) => Math.tan((((a + 540) % 360) - 180) * (Math.PI / 180)))
  const at = (z) => along(walls, z, -z / lean[0], walls.at(-1).length + z / lean[1]).map((p) => local(w8, p))
  const inner = along(walls, 0.02).map((p) => local(w8, p))
  const ring = (y, h, out, tone, { top = true, under = true, level = ALWAYS } = {}) => {
    const edge = at(out)
    for (let i = 0; i < edge.length - 1; i++) {
      const [[a, b], [c, d]] = [edge[i], edge[i + 1]],
        [[e, f], [g, j]] = [inner[i], inner[i + 1]]
      w8.quad([[a, y, b], [c, y, d], [c, y + h, d], [a, y + h, b]], tone, { kind: 'plaster', level })
      if (under) w8.quad([[e, y, f], [g, y, j], [c, y, d], [a, y, b]], tone, { shade: 0.82, kind: 'plaster', level })
      if (top) w8.quad([[a, y + h, b], [c, y + h, d], [g, y + h, j], [e, y + h, f]], tone, { kind: 'plaster', level: MIDDLE })
    }
  }
  ring(3.4, 0.75, 2.3, rim)
  ring(7.6, 1.15, 1.7, rim)
  for (let k = 0; k < rows; k++) {
    ring(first + k * storey - 0.42, 0.95, 1.5, rim)
  }
  ring(last - 0.35, 1.5, 1.6, slabs)
  // White posts and beams of the open top floor.
  const front = at(0.35)
  for (const [i, [x, z]] of front.entries()) if (i % 2 === 0) w8.box({ x, y: last + 1, z: z - 0.25, w: 0.5, h: H + 2.6 - last - 1, d: 0.5, tone: rim, faces: 'flrk' })
  ring(H + 2.2, 0.55, 0.7, rim)
  // Fountain before the door: a blue bowl with a white figure.
  const [fx, fz] = [w8.length / 2 - 0.6, 11],
    g = w8.grade(fx, fz)
  w8.post({ x: fx, y: g - 0.1, z: fz, r: 1.9, h: 0.55, sides: 14, tone: 0x9b938c, kind: 'ashlar' })
  w8.disc({ x: fx, y: g + 0.38, z: fz, r: 1.75, sides: 14, tone: 0x6d99a8 })
  w8.post({ x: fx, y: g + 0.3, z: fz, r: 0.24, h: 0.8, sides: 8, tone: 0x9fb7bf })
  w8.post({ x: fx, y: g + 1.1, z: fz, r: 0.3, top: 0.72, h: 0.25, sides: 10, tone: 0x6d99a8 })
  w8.post({ x: fx, y: g + 1.3, z: fz, r: 0.3, top: 0.17, h: 0.85, sides: 8, tone: rim })
  w8.post({ x: fx, y: g + 2.1, z: fz, r: 0.2, top: 0.15, h: 0.4, sides: 8, tone: rim })
  w8.post({ x: fx, y: g + 2.5, z: fz, r: 0.11, top: 0.09, h: 0.24, sides: 8, tone: rim })
  w8.solid({ x: fx, z: fz, w: 3.4, d: 3.4, h: 0.8, name: 'fountain' })
  for (const s of [-1, 1]) w8.hedge({ x: fx + s * 4.6, z: fz + 1, w: 4, d: 0.9, h: 0.9 })
}

// ---- Teryan 69 ----
const blocks = 0xdbd3bf // split cream stone
// Polished grey-brown marble: "Teryan Street 69 building, Kentron, Yerevan, June 2023", Textfabrikant.
const rose = 0x988a82
const roseDark = 0x847770
const oak = 0x8f6242
const gold = '#d9b25c'

// A white awning like a quarter of a ball.
function dome(w, x, y, wide, out, high) {
  const n = 8,
    m = 3,
    p = (i, j) => {
      const a = Math.PI * (1 - i / n),
        b = (j / m) * (Math.PI / 2)
      return [x + (Math.cos(a) * Math.cos(b) * wide) / 2, y + Math.sin(b) * high, Math.sin(a) * Math.cos(b) * out + 0.02]
    }
  for (let i = 0; i < n; i++) {
    const [[a, , b], [c, , d]] = [p(i, 0), p(i + 1, 0)]
    w.quad([[a, y - 0.24, b], [c, y - 0.24, d], [c, y, d], [a, y, b]], 0xe9e4d6, { kind: 'cloth' })
    for (let j = 0; j < m; j++) w.quad([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)], 0xf0ecdf, { kind: 'cloth', shade: i % 2 ? 0.96 : 1 })
  }
}
// A tall flat pillar with two grooves and a head of round leaves.
function pilaster(w, kit, x, wide, out, top) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels
  w.box({ x, y: 0, w: wide + 0.14, h: 0.62, d: out + 0.08, tone: roseDark, faces: 'flrt', level: ALWAYS })
  w.box({ x, y: 0.62, w: wide, h: top - 1.4, d: out, tone: rose, faces: 'flr' })
  for (const s of [-1, 1]) w.sheet(x + s * wide * 0.27, 0.95, out + 0.015, 0.05, top - 2.1, 0x5f5550, NEAR)
  w.box({ x, y: top - 0.78, w: wide + 0.1, h: 0.4, d: out + 0.05, tone: rose, faces: 'flrb' })
  w.box({ x, y: top - 0.38, w: wide + 0.24, h: 0.38, d: out + 0.13, tone: roseDark, faces: 'flrb' })
  for (const s of [-1, 0, 1]) w.disc({ x: x + (s * wide) / 3.1, y: top - 0.8, z: out + 0.02, r: wide / 6.4, tone: rose, sides: 10, upright: true, level: MIDDLE })
}
function marbled(w, kit) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels
  const L = w.length,
    H = w.height,
    m = L / 2,
    belt = 9.75, // underside of the great cornice
    core = 3.1, // from the middle to the two strong piers
    half = [2.85, 7.1, 11.35]
  const cols = [...half, ...half.map((x) => L - x).reverse()]
  w.stone({ tone: blocks, course: 0.44 })
  w.plinth({ tone: roseDark, top: 0.55, out: 0.06, kind: 'plaster' })
  // Pilasters over three floors, the two in the middle wider and further out.
  for (const x of [0.66, 4.98, 9.22, L - 9.22, L - 4.98, L - 0.66]) pilaster(w, kit, x, x < 1 || x > L - 1 ? 1.3 : 1.12, 0.22, belt)
  for (const s of [-1, 1]) pilaster(w, kit, m + s * core, 1.75, 0.55, belt)
  // The great cornice steps forward with the piers.
  const step = (from, to, out) => {
    const c = (from + to) / 2,
      wide = to - from
    w.box({ x: c, y: belt, w: wide, h: 0.62, d: out, tone: rose, faces: 'flrb' })
    w.box({ x: c, y: belt + 0.62, w: wide + 0.12, h: 0.16, d: out + 0.2, tone: roseDark, faces: 'flrtb' })
    w.box({ x: c, y: belt + 0.78, w: wide + 0.3, h: 0.2, d: out + 0.42, tone: rose, faces: 'flrtb' })
  }
  step(0, m - core - 0.95, 0.3)
  step(m + core + 0.95, L, 0.3)
  step(m - core - 0.95, m + core + 0.95, 0.62)
  for (const [i, x] of cols.entries()) {
    const right = i > 2
    // Ground floor: warm shops on the left, a bank on the right.
    if (i === 4) {
      w.door({ x, w: 1.9, h: 2.45, y: 0.12, leaves: 2, fanlight: 0.55, style: 'wood', frame: oak, goods: 'bank', depth: 0.3 })
    } else if (i === 5) {
      // The niche with the cash machine.
      w.hole({ x, y: 0.55, w: 2.1, h: 2.75, depth: 0.5, tone: 0xe3d9a8 })
      const back = shifted(w, kit, -0.5, x - 1.1, x + 1.1, 3.4)
      back.stone({ tone: 0xe3d9a8, kind: 'plaster', bottom: 0.5, top: 3.35 })
      back.box({ x: 1.1, y: 0.55, w: 0.85, h: 1.75, d: 0.28, tone: 0x8d9094, kind: 'metal', faces: 'flrt' })
      back.sheet(1.1, 1.42, 0.3, 0.5, 0.36, 0x7fb0c4, ALWAYS, 'glow')
      back.sheet(1.1, 1.05, 0.31, 0.6, 0.18, 0x3a3f45, NEAR)
    } else w.display({ x, y: 0.55, w: 1.85, h: 2.75, goods: right ? 'office' : i === 1 ? 'restaurant' : 'cafe', frame: oak, bays: 1, transom: right ? 0.7 : 0, sill: roseDark })
    dome(w, x, 3.18, 2.35, 1.15, 0.82)
    for (const s of [-1, 1]) w.box({ x: x + s * 1.1, y: 2.75, w: 0.05, h: 0.4, d: 0.3, tone: 'iron', level: NEAR })
    // Two floors of brown windows, dark key stones over the lower ones.
    w.window({ x, y: 4.42, w: 1.72, h: 2.02, panes: 'three', frame: oak, sill: blocks, goods: i === 4 ? 'office' : 'home', seed: i })
    w.quad([[x - 0.2, 6.5, 0.08], [x + 0.2, 6.5, 0.08], [x + 0.33, 7.05, 0.08], [x - 0.33, 7.05, 0.08]], rose, { level: MIDDLE })
    w.window({ x, y: 7.35, w: 1.72, h: 1.78, panes: 'three', frame: oak, sill: blocks, goods: i === 3 ? 'office' : 'home', seed: i + 9 })
    // The low top floor behind the cornice, some with an iron rail.
    w.window({ x, y: 11.05, w: 2.5, h: 1.72, panes: 'three', frame: 'graphite', sill: null, goods: i === 1 ? 'office' : 'home', seed: i + 19 })
    if (i % 5 === 4 || i === 0 || i === 5) {
      w.box({ x, y: 11.72, z: 0.02, w: 2.5, h: 0.04, d: 0.05, tone: 'iron', level: MIDDLE })
      for (let k = 0; k < 17; k++) w.box({ x: x - 1.2 + k * 0.15, y: 11.05, z: 0.02, w: 0.025, h: 0.68, d: 0.025, tone: 'iron', faces: 'flr', level: NEAR })
    }
  }
  for (const x of [0.5, 4.98, 9.22, L - 9.22, L - 4.98, L - 0.5]) w.pier({ x, w: 0.62, bottom: belt + 0.98, top: H - 0.5, out: 0.12, tone: rose })
  // Middle: a wooden gate and two arched doors with balconies in an iron pattern.
  w.box({ x: m - 1.62, y: 0, w: 0.5, h: belt, d: 0.14, tone: rose, faces: 'fr' })
  w.box({ x: m + 1.62, y: 0, w: 0.5, h: belt, d: 0.14, tone: rose, faces: 'fl' })
  w.door({ x: m, w: 1.9, h: 2.5, y: 0.3, leaves: 2, fanlight: 0.62, arch: 0.45, style: 'wood', frame: oak, goods: 'lobby', depth: 0.35 })
  for (const [k, y] of [4.15, 7.15].entries()) {
    w.window({ x: m, y, w: 1.5, h: 2.35 - k * 0.12, arch: 0.4, panes: 'vent', frame: oak, sill: null, goods: 'lobby', seed: k + 3 })
    curl(w, kit, m, y - 0.02, 2.9, 0.95)
  }
  w.window({ x: m, y: 11.05, w: 2.6, h: 1.6, panes: 'three', frame: oak, sill: null, seed: 31 })
  w.sign({ x: m - 1.2, y: belt + 0.04, z: 0.62, w: 2.2, h: 0.54, text: 'ՏԱՇԻՐ', style: 'letters', fg: gold })
  w.sign({ x: m + 1.2, y: belt + 0.04, z: 0.62, w: 2.2, h: 0.54, text: 'ТАШИР', style: 'letters', fg: gold })
  // Gilded letters one below the other on two pilasters.
  for (const [x, text] of [[L - 9.22, 'ՀԱՅԲԻԶՆԵՍԲԱՆԿ'], [L - 4.98, 'ARMBUSINESSBANK']]) {
    const tall = 0.41
    for (const [i, letter] of [...text].entries()) {
      const y = 8.35 - (i + 1) * tall
      w.words([[x - 0.24, y, 0.27], [x + 0.24, y, 0.27], [x + 0.24, y + tall, 0.27], [x - 0.24, y + tall, 0.27]], { text: letter, fg: gold, font: 'serif', w: 0.48, h: tall, lit: true })
    }
    w.box({ x, y: 1.1, z: 0.2, w: 0.62, h: 0.85, d: 0.05, tone: 0xc7a24e, level: MIDDLE })
  }
  // A small board for the pizza house the map lists here.
  w.sign({ x: 0.62, y: 2.35, z: 0.24, w: 1, h: 0.62, text: 'Տաշիր Պիցցա', style: 'hanging', bg: 'wine' })
  // The top cornice, a gable with a round window, and a roof of dark red tiles.
  for (const [a, b] of [[0, m - core - 0.4], [m + core + 0.4, L]]) {
    w.box({ x: (a + b) / 2, y: H - 0.5, w: b - a, h: 0.28, d: 0.2, tone: rose, faces: 'flrb' })
    w.box({ x: (a + b) / 2, y: H - 0.22, w: b - a, h: 0.22, d: 0.42, tone: roseDark, faces: 'flrtb' })
    w.quad([[a, H, 0], [b, H, 0], [b, H + 2.1, -3.2], [a, H + 2.1, -3.2]], 0x8a6a6a, { kind: 'metal' })
  }
  for (const x of cols) gable(w, kit, x, H, 2.7, 1.35)
  const c = core + 0.4,
    eave = H + 1.1,
    peak = H + 2.35
  w.quad([[m - c, H - 0.5, 0.16], [m + c, H - 0.5, 0.16], [m + c, eave, 0.16], [m - c, eave, 0.16]], blocks, { kind: 'ashlar', course: 0.44 })
  w.quad([[m - c, eave, 0.16], [m + c, eave, 0.16], [m + 0.001, peak, 0.16], [m - 0.001, peak, 0.16]], blocks, { kind: 'ashlar', course: 0.44 })
  for (const s of [-1, 1]) {
    w.box({ x: m + s * (c - 0.25), y: H - 0.3, z: 0.16, w: 0.5, h: 1.4, d: 0.12, tone: rose, faces: 'flr' })
    // Raking cornice, side wall and roof of the gable.
    const [p, q] = [[m + s * (c + 0.3), eave - 0.1], [m, peak]]
    const [a, b] = s < 0 ? [p, q] : [q, p]
    w.quad([[a[0], a[1], 0.5], [b[0], b[1], 0.5], [b[0], b[1] + 0.3, 0.5], [a[0], a[1] + 0.3, 0.5]], rose)
    w.quad([[a[0], a[1], 0.16], [b[0], b[1], 0.16], [b[0], b[1], 0.5], [a[0], a[1], 0.5]], roseDark, { shade: 0.8 })
    w.quad([[a[0], a[1] + 0.3, 0.5], [b[0], b[1] + 0.3, 0.5], [b[0], b[1] + 0.3, -4], [a[0], a[1] + 0.3, -4]], 0x8a6a6a, { kind: 'metal' })
    w.side(m + s * c, H - 0.5, eave, -4, 0.16, -s, blocks, { kind: 'plaster', level: ALWAYS })
  }
  const r = 1.25,
    n = 12
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => Math.PI * (1 - k / n)),
      at = (t, q, z) => [m + Math.cos(t) * q, H - 0.05 + Math.sin(t) * q, z]
    w.quad([at(a, r, 0.24), at(b, r, 0.24), at(b, r + 0.24, 0.24), at(a, r + 0.24, 0.24)], rose, { level: MIDDLE })
    w.quad([[m, H - 0.05, 0.2], [m, H - 0.05, 0.2], at(b, r, 0.2), at(a, r, 0.2)], 0x5d7685, { kind: 'metal' })
  }
  for (const u of [-0.42, 0.42]) w.box({ x: m + u, y: H - 0.05, z: 0.18, w: 0.07, h: 1.17, d: 0.06, tone: oak, faces: 'flr', level: MIDDLE })
  w.box({ x: m, y: H - 0.12, z: 0.16, w: 2.6, h: 0.08, d: 0.1, tone: oak, faces: 'ft', level: MIDDLE })
  w.sign({ x: L - 0.66, y: 3.2, z: 0.23, w: 0.5, h: 0.32, text: '69', style: 'plate' })
}
// A gable of glass that stands out of the roof.
function gable(w, kit, x, y, wide, high) {
  const h = wide / 2,
    z = -0.12
  w.quad([[x - h, y, z], [x + h, y, z], [x + 0.001, y + high, z], [x - 0.001, y + high, z]], 0x7f9db0, { kind: 'metal' })
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [[x - h - 0.12, y - 0.02], [x, y + high]] : [[x, y + high], [x + h + 0.12, y - 0.02]]
    w.quad([[a[0], a[1], z + 0.14], [b[0], b[1], z + 0.14], [b[0], b[1] + 0.17, z + 0.14], [a[0], a[1] + 0.17, z + 0.14]], 0xb9c0c2, { kind: 'metal' })
    w.quad([[a[0], a[1] + 0.17, z + 0.14], [b[0], b[1] + 0.17, z + 0.14], [b[0], b[1] + 0.17, -2.6], [a[0], a[1] + 0.17, -2.6]], 0xa9b0b2, { kind: 'metal' })
  }
  for (const u of [-0.45, 0.45]) w.box({ x: x + u, y, z: z + 0.03, w: 0.06, h: high * (1 - 0.45 / h) - 0.05, d: 0.05, tone: 'graphite', faces: 'flr', level: kit.levels.MIDDLE })
}
// Balcony with a bent front and curls of iron.
function curl(w, kit, x, y, wide, out) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    n = 8
  const p = (i, r = 1) => {
    const a = Math.PI * (1 - i / n)
    return [x + (Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6 * wide * r) / 2, Math.sin(a) ** 0.7 * out * r]
  }
  w.box({ x, y: y - 0.2, w: wide + 0.1, h: 0.2, d: out + 0.05, tone: rose, faces: 'flrtb' })
  w.box({ x, y: y - 0.45, w: wide * 0.8, h: 0.25, d: out * 0.6, tone: roseDark, faces: 'flrb' })
  for (let i = 0; i < n; i++) {
    const [[a, c], [b, d]] = [p(i), p(i + 1)]
    for (const [v, t, level] of [[0.95, 0.06, ALWAYS], [0.1, 0.04, MIDDLE], [0.62, 0.03, NEAR]]) w.quad([[a, y + v, c], [b, y + v, d], [b, y + v + t, d], [a, y + v + t, c]], 'iron', { kind: 'metal', level })
  }
  for (let i = 1; i < 16; i++) {
    const [u, v] = p(i / 2)
    w.box({ x: u, y, z: v - 0.02, w: 0.022, h: 0.97, d: 0.022, tone: 'iron', faces: 'flr', level: NEAR })
    if (i % 2) w.disc({ x: u, y: y + 0.38, z: v + 0.02, r: 0.09, tone: 'iron', upright: true, level: NEAR })
  }
}
