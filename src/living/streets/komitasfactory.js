// Azatutyan Avenue 24 and 24/1: the red tuff house of the old factory with shops behind
// round arches, and beside it the office cube behind a screen of concrete lattice.
//
// Seen in photos of 23artashes on Wikimedia Commons (1 March 2019): Azatutyan ave.,
// Yerevan 03 to 09. The cube has eight rows of panels, each two squares high, over an
// open ground floor; 24 squares on the long side, 16 on the short one. In every square
// four arcs meet in the middle. The red house has four tall floors, its end towards the
// cube five lower ones. Names on the boards of 2019 are left out, plain words stay.
// Guesses: ground floor of the cube, and the walls that look at the yard.
const red = '167949745,12256,-26287'
const cube = 167949739
const wing = 167949730

export const takes = [
  [red, 8, 9],
  [cube, 0, 1, 2, 3],
  [wing, 6, 7],
]
export const places = [
  { name: 'Azatutyan 24, end of five floors', wall: [red, 9], part: tall },
  { name: 'Azatutyan 24, arches', wall: [red, 9], part: arches },
  { name: 'Azatutyan 24, gate and stairs', wall: [red, 9], part: gate },
  { name: 'Azatutyan 24, corner', wall: [red, 8], part: corner },
  { name: 'Azatutyan 24, trees', wall: [red, 9], part: trees },
  { name: 'Azatutyan 24/1, avenue', wall: [cube, 3], part: screen, squares: 16, bay: true },
  { name: 'Azatutyan 24/1, right side', wall: [cube, 0], part: screen, squares: 24 },
  { name: 'Azatutyan 24/1, back', wall: [cube, 1], part: screen, squares: 16 },
  { name: 'Azatutyan 24/1, left side', wall: [cube, 2], part: screen, squares: 24, roof: true },
  { name: 'Azatutyan 24/9, tower', wall: [wing, 7], part: watch },
  { name: 'Azatutyan 24/9, tower side', wall: [wing, 6], part: watchSide },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

// ---- The red house ----
const tuff = 0x9b6957
const shade = 0x755044 // ledges and cornices
const wood = 0x5f4232
const end = 10.6 // the part with five floors
const gateAt = 34.4
const frames = [wood, 'white', wood, 0xd6d0c4, 'white']
const pick = (i, j) => frames[(i * 3 + j * 2) % 5]

// Five floors on three axes; arched windows and a round one above a heavy ledge.
function five(w, kit, l, r) {
  const { MIDDLE } = kit.levels,
    m = (l + r) / 2,
    step = Math.min(3.35, (r - l) / 3),
    top = 18.7
  w.stone({ tone: tuff, from: l, to: r, course: 0.5 })
  w.box({ x: m, y: w.height - 0.02, z: -9, w: r - l, h: top - w.height, d: 9, tone: tuff, kind: 'ashlar', course: 0.5, faces: 'flrkt' })
  for (const [k, u] of [-step, 0, step].entries()) {
    const x = m + u
    for (const [j, y] of [4.75, 7.85, 10.95].entries()) w.window({ x, y, w: 1.2, h: 1.85, frame: pick(k, j), sill: shade, seed: k + j * 4 })
    if (k !== 1) w.window({ x, y: 14.35, w: 1.05, h: 2.1, arch: true, frame: pick(k, 3), sill: null, seed: k + 20 })
  }
  // The round window is only a dark pane with a ring, it is above the block.
  w.disc({ x: m, y: 15.6, z: 0.02, r: 0.5, tone: 0x39413f, sides: 12, upright: true, kind: 'metal' })
  for (const a of [0, Math.PI]) {
    if (kit.pen.dry) break
    for (let i = 0; i < 6; i++) {
      const p = (n, q) => [m + Math.cos(a + (n * Math.PI) / 6) * q, 15.6 + Math.sin(a + (n * Math.PI) / 6) * q, 0.06]
      w.quad([p(i, 0.5), p(i, 0.72), p(i + 1, 0.72), p(i + 1, 0.5)], shade, { level: MIDDLE })
    }
  }
  w.band({ y: 13.35, h: 0.42, out: 0.4, tone: shade, from: l, to: r })
  w.band({ y: 13.1, h: 0.25, out: 0.2, tone: shade, from: l, to: r })
  w.box({ x: m, y: 13.77, z: 0, w: 3, h: 0.3, d: 0.75, tone: shade })
  for (const y of [7.35, 10.45]) w.balcony({ x: m, y, w: 2.1, out: 0.85, style: y > 9 ? 'iron' : 'stone', tone: shade })
  w.box({ x: m, y: top - 0.5, z: -9.4, w: r - l + 0.9, h: 0.5, d: 9.95, tone: shade, faces: 'flrktb' })
  w.box({ x: m, y: top - 0.8, z: 0, w: r - l, h: 0.3, d: 0.25, tone: shade, faces: 'flrb', level: MIDDLE })
}
function tall(w, kit) {
  five(w, kit, 0, end)
  const m = end / 2
  for (const u of [-3.35, 3.35]) w.window({ x: m + u, y: 1.1, w: 1.35, h: 2.1, frame: 'white', sill: shade, goods: 'office', seed: u })
  w.door({ x: m, w: 1.5, h: 2.6, fanlight: 0.75, style: 'glass', frame: 'white', surround: shade })
  w.sign({ x: m - 3.3, y: 3.62, w: 3.1, h: 0.6, text: 'ԴԵՂԱՏՈՒՆ', style: 'board', bg: 0xd8d5cf, fg: '#b5304a' })
  w.sign({ x: m + 3.3, y: 3.62, w: 3.1, h: 0.6, text: 'ՍՐՃԱՐԱՆ', style: 'board', bg: 0xd8d5cf, fg: '#b5304a' })
  w.sign({ x: m + 1.3, y: 2.1, w: 0.5, h: 0.32, text: '24', style: 'plate' })
  w.aircon({ x: m - 2.2, y: 6 })
  w.pipe({ x: end - 0.15, tone: 0x6d3a33 })
}
const sills = [5.45, 9.2, 13.05]
function row(w, x, i, wide = 1.45) {
  for (const [j, y] of sills.entries()) w.window({ x, y, w: wide, h: j === 2 ? 2.25 : 2.05, arch: j === 2, frame: pick(i, j), sill: shade, seed: i * 5 + j })
}
function edge(w, from, to) {
  w.cornice({ y: w.height + 0.15, h: 0.95, out: 0.55, tone: shade, teeth: true, from, to })
}
function arches(w) {
  const to = 27
  w.stone({ tone: tuff, from: end, to, course: 0.5 })
  edge(w, end, to)
  const goods = ['clothes', 'clothes', 'grocery', 'grocery']
  for (const [i, x] of [12.9, 16.8, 20.8, 24.8].entries()) {
    row(w, x, i)
    // The street falls, the tops of the arches stay on one line.
    w.display({ x, w: 2.7, y: 0.25, h: 2.75 - w.grade(x), arch: true, goods: goods[i], frame: 0xd8d4ca, bays: 2, transom: 1.4, sill: 0x8b8780 })
    w.ring({ x, y: 1.65, r: 1.36, t: 0.3, out: 0.07, tone: shade })
  }
  w.sign({ x: 14.85, y: 3.72, w: 5, h: 0.7, text: 'ՀԱՆՐԱԽԱՆՈՒԹ', style: 'board', bg: 0xd8d5cf, fg: '#b5304a' })
  w.sign({ x: 22.8, y: 3.72, w: 4, h: 0.7, text: 'ՄԹԵՐՔ', style: 'board', bg: 0xb32833, fg: '#f6efe6' })
  for (const y of sills.slice(0, 2)) w.balcony({ x: 20.8, y: y - 0.5, w: 2.3, out: 0.85, style: 'stone', tone: shade })
  w.aircon({ x: 22.4, y: 6.6 })
  w.aircon({ x: 18.4, y: 10.6 })
  w.pipe({ x: 18.8, tone: 0x6d3a33 })
}
function gate(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    from = 27,
    L = w.length,
    H = w.height,
    grey = 0x716d6a
  w.stone({ tone: tuff, from, to: L, course: 0.5 })
  edge(w, from, 41.6)
  for (const [i, x] of [28.9, 32.6, 36.3, 40].entries()) row(w, x, i + 1)
  w.balcony({ x: 28.9, y: sills[1] - 0.5, w: 2.3, out: 0.85, style: 'stone', tone: shade })
  // Two shops under one black canopy.
  // Everything on this side follows the ground, which is two metres lower than at the
  // other end of the house.
  const s1 = w.grade(29.2) + 3.85
  w.box({ x: 29.2, y: s1, w: 4.2, h: 0.62, d: 1.2, tone: 0x1f2022, kind: 'metal' })
  w.sign({ x: 28.2, y: s1 + 0.07, z: 1.2, w: 1.9, h: 0.46, text: 'ՋԵՌՈՒՑՈՒՄ', style: 'letters', fg: '#eeeae0' })
  w.sign({ x: 30.3, y: s1 + 0.07, z: 1.2, w: 1.9, h: 0.46, text: 'ՀՈՎԱՑՈՒՄ', style: 'letters', fg: '#eeeae0' })
  w.display({ x: 28.3, w: 2, y: 0.2, h: 3.5, transom: 0.8, goods: 'machines', frame: 0xc9c5bb, bays: 2 })
  w.door({ x: 30.4, w: 1.4, h: 2.7, fanlight: 0.9, style: 'glass', frame: 0xc9c5bb })
  // The gate of dark stone with an arch over the way in.
  const g = w.grade(gateAt, 0.5)
  w.box({ x: gateAt - 2.05, y: g - 0.2, w: 1, h: 5.3, d: 0.5, tone: grey, kind: 'ashlar', faces: 'flr' })
  w.box({ x: gateAt + 2.05, y: g - 0.2, w: 1, h: 5.3, d: 0.5, tone: grey, kind: 'ashlar', faces: 'flr' })
  w.box({ x: gateAt, y: g + 5.1, w: 5.4, h: 0.75, d: 0.65, tone: grey, kind: 'ashlar' })
  w.box({ x: gateAt, y: g + 5.85, w: 5.8, h: 0.22, d: 0.85, tone: grey })
  w.sheet(gateAt, g + 2.9, 0.12, 3.12, 2.2, grey, 0, 'ashlar')
  for (const [r, z] of [[1.15, 0.2], [0.85, 0.16]]) w.ring({ x: gateAt, y: g + 3.35, r, t: 0.2, out: z, tone: 0x5c5956 })
  w.sheet(gateAt, g - 0.1, 0.02, 3.12, 3, 0x1d1c1c)
  w.box({ x: gateAt, y: g + 2.75, z: 0.02, w: 3.1, h: 0.18, d: 0.3, tone: grey })
  for (const s of [-1, 1]) w.box({ x: gateAt + s * 1.4, y: g - 0.2, z: 0.02, w: 0.32, h: 3, d: 0.3, tone: grey, faces: 'flr' })
  // The stair tower: open landings one above the other in a frame of stone.
  const m = 45,
    top = H + 2.2
  w.box({ x: m, y: H - 0.02, z: -6, w: 6, h: top - H, d: 6, tone: tuff, kind: 'ashlar', course: 0.5, faces: 'flrkt' })
  w.box({ x: m, y: top - 0.45, z: -6.3, w: 6.7, h: 0.45, d: 6.75, tone: shade })
  for (const [j, y] of [5.4, 9, 12.6, 1.75].entries()) {
    w.hole({ x: m, y, w: 3, h: 3, depth: 1.1, arch: j === 2 ? 1.5 : 0, tone: 0x6d4538 })
    w.sheet(m, y, -1.1, 3, 3, 0x4c332b)
    w.glass(m, y + 0.05, -1.06, 1.2, 2.2, { goods: 'lobby', seed: j })
    w.box({ x: m, y: y + 0.92, z: -0.1, w: 3, h: 0.07, d: 0.07, tone: 'iron', faces: 'ftb' })
    for (let i = 1; i < 14; i++) w.box({ x: m - 1.5 + (i * 3) / 14, y, z: -0.08, w: 0.03, h: 0.94, d: 0.03, tone: 'iron', faces: 'f', level: NEAR })
    w.box({ x: m, y: y - 0.28, w: 3.5, h: 0.28, d: 0.16, tone: shade, level: MIDDLE })
  }
  w.display({ x: 40.6, w: 3, y: 0.3, h: 3.3, transom: 0.8, goods: 'carpets', frame: 'iron', bays: 2 })
  w.sign({ x: 40.6, y: w.grade(40.6) + 3.8, w: 3.2, h: 0.55, text: 'ԳՈՐԳԵՐ', style: 'board', bg: 'iron', fg: '#eadfca' })
  w.door({ x: m, w: 1.4, h: 2.5, style: 'iron', surround: shade })
  w.pipe({ x: 41.8, tone: 0x6d3a33 })
}
// Old planes and a few younger trees along the kerb, as in photo 04.
function trees(w) {
  for (const [x, h, kind] of [[8.6, 10.2, 'plane'], [18.8, 11.4, 'plane'], [30.6, 8.4, 'maple'], [38.2, 10.6, 'plane']]) w.tree({ x, z: 6.3, h, kind })
}
function corner(w, kit) {
  const L = w.length
  five(w, kit, 0, L)
  for (const x of [L / 2 - 3.35, L / 2 + 3.35]) w.window({ x, y: 1.1, w: 1.35, h: 2.1, frame: 'white', sill: shade, grille: true, goods: 'office', seed: x })
  w.door({ x: L / 2, w: 1.4, h: 2.5, style: 'wood', surround: shade })
}

// ---- The cube behind its lattice ----
const cast = 0xaca291 // sunlit concrete
const joint = 0x8d8577
const rows = 8
function screen(w, kit, { squares, bay, roof }) {
  const { MIDDLE, NEAR } = kit.levels,
    L = w.length,
    H = w.height,
    foot = 3.9,
    z = 0.42,
    side = 0.55,
    c = (L - 2 * side) / squares,
    h = (H - foot) / (rows * 2),
    n = rows * 2,
    t = 0.15
  // Dark glass stands behind the lattice, an open ground floor under it.
  w.stone({ tone: 0x4a4640, kind: 'plaster', bottom: foot - 0.1 })
  w.stone({ tone: 0x6f6a63, kind: 'plaster', top: foot - 0.1, out: 0 })
  w.box({ x: L / 2, y: foot - 0.35, w: L + 2 * z, h: 0.35, d: z, tone: joint, faces: 'fb' })
  const doors = Math.round(L / 6)
  for (let i = 0; i < doors; i++) {
    const x = ((i + 0.5) * L) / doors
    if (i === doors >> 1) w.door({ x, w: 1.9, h: 2.6, fanlight: 1, style: 'glass', frame: 'iron' })
    else w.display({ x, w: 4.4, y: 0.4, h: Math.min(4.2, 2.9 - w.grade(x)), transom: 1, goods: i % 2 ? 'office' : 'lobby', frame: 'iron', bays: 3 })
    const g = Math.min(0, w.grade((i * L) / doors + 0.25, 0.3)) - 0.3
    w.box({ x: (i * L) / doors + 0.25, y: g, w: 0.5, h: foot - 0.3 - g, d: 0.3, tone: joint, faces: 'flr' })
  }
  if (kit.pen.dry) return
  const X = (i) => side + i * c,
    Y = (j) => foot + j * h
  // A faint light floor line in the glass behind.
  for (let j = 0; j < rows; j++) w.sheet(L / 2, Y(2 * j) + 0.1, 0.02, L - 1, 0.5, 0x5f5a52, MIDDLE)
  // Upright bars, level bars, and slanting ones that run over the whole wall.
  for (let i = 0; i <= squares; i++) w.sheet(X(i), foot, z, t, H - foot, cast)
  for (let j = 0; j <= n; j++) w.sheet(L / 2, Y(j) - t / 2, z + 0.004, L, j % 2 ? t : t + 0.1, cast)
  for (let j = 2; j < n; j += 2) w.sheet(L / 2, Y(j) - 0.02, z + 0.012, L, 0.05, 0x5b554c, MIDDLE)
  const v = (t * 0.6 * Math.hypot(c, h)) / c
  for (let d = -n + 1; d < squares; d++) {
    const a = Math.max(0, d),
      b = Math.min(squares, d + n)
    for (const back of [0, 1]) {
      const y = (i) => (back ? H - (i - d) * h : Y(i - d))
      const [p, q] = [y(a), y(b)]
      w.quad([[X(a), p - v, z - 0.01 - back * 0.006], [X(b), q - v, z - 0.01 - back * 0.006], [X(b), q + v, z - 0.01 - back * 0.006], [X(a), p + v, z - 0.01 - back * 0.006]], cast)
    }
  }
  // Four arcs meet in each square: a pointed star where the bars cross.
  for (let i = 0; i < squares; i++)
    for (let j = 0; j < n; j++) {
      const [x, y] = [X(i + 0.5), Y(j + 0.5)]
      const [a, b] = [c * 0.17, h * 0.17]
      w.quad([[x - a, y, z - 0.004], [x, y - b, z - 0.004], [x + a, y, z - 0.004], [x, y + b, z - 0.004]], cast, { level: MIDDLE })
    }
  // The thickness of the panels, seen from the side.
  for (let i = 0; i <= squares; i++)
    for (const s of [-1, 1]) {
      const x = X(i) + (s * t) / 2,
        q = [[x, foot, s < 0 ? 0.1 : z], [x, foot, s < 0 ? z : 0.1], [x, H, s < 0 ? z : 0.1], [x, H, s < 0 ? 0.1 : z]]
      w.quad(q, joint, { level: MIDDLE })
    }
  for (let j = 1; j <= n; j++) w.quad([[0, Y(j) - t / 2, 0.05], [L, Y(j) - t / 2, 0.05], [L, Y(j) - t / 2, z], [0, Y(j) - t / 2, z]], joint, { level: NEAR, shade: 0.7 })
  // Smooth corners and a flat rim.
  for (const s of [-1, 1]) w.box({ x: L / 2 + s * (L / 2 + z / 2 - side / 2), y: foot, w: side + z, h: H - foot, d: z + 0.02, tone: cast, kind: 'plaster', faces: 'flr' })
  w.box({ x: L / 2, y: H, z: -0.5, w: L + 2 * z, h: 0.22, d: 0.5 + z + 0.03, tone: cast, faces: 'flrkt' })
  if (bay) {
    // The dark case with round corners near the top.
    w.box({ x: 7.4, y: 21.2, z, w: 3.4, h: 5.2, d: 1.1, tone: 0x34383b, kind: 'metal' })
    for (const [u, y] of [[-0.75, 21.7], [0.75, 21.7], [-0.75, 24], [0.75, 24]]) w.sheet(7.4 + u, y, z + 1.11, 1.1, 1.8, 0x171a1c, MIDDLE)
  }
  if (!roof) return
  w.box({ x: L / 2, y: H, z: -20, w: 9, h: 2.4, d: 7, tone: joint, faces: 'flrkt' })
  w.disc({ x: 12, y: H + 2, z: -6, r: 1.1, tone: 0xd4d3cd, sides: 12, upright: true })
  w.post({ x: 12, y: H, z: -6.2, r: 0.07, h: 2, tone: 0xa9aaa6, sides: 4 })
  for (const x of [22, 26]) w.post({ x, y: H, z: -24, r: 0.06, h: 3.4, tone: 0xa9aaa6, sides: 4 })
}

// ---- The tower of 24/9 ----
const orange = 0xa36d58
const up = 20.6
function watch(w, kit) {
  const L = w.length,
    H = w.height
  w.stone({ tone: orange, course: 0.5 })
  w.box({ x: L / 2, y: H - 0.02, z: -9.5, w: L, h: up - H, d: 9.5, tone: orange, kind: 'ashlar', course: 0.5, faces: 'flrkt' })
  for (const [j, y] of [5, 8.4, 11.8].entries())
    for (const x of [L / 2 - 3.4, L / 2, L / 2 + 3.4]) w.window({ x, y, w: 1.35, h: 1.95, arch: j === 2, frame: pick(x | 0, j), sill: shade, seed: x + j })
  lantern(w, kit, L, [L / 2 - 1.5, L / 2, L / 2 + 1.5])
  w.window({ x: L / 2, y: 1, w: 1.6, h: 2.2, frame: 'white', sill: shade, goods: 'office' })
  w.door({ x: L / 2 + 3.4, w: 1.4, h: 2.5, style: 'iron', surround: shade })
  w.window({ x: L / 2 - 3.4, y: 1, w: 1.6, h: 2.2, frame: 'white', sill: shade, goods: 'office', seed: 4 })
  w.pipe({ x: 0.3, tone: 0x8f8b86 })
}
// Small windows in threes under a broad flat roof.
function lantern(w, kit, L, xs) {
  const { MIDDLE } = kit.levels
  for (const x of xs) {
    w.sheet(x, 17.4, 0.02, 0.85, 1.75, 0x4d5a5e, 0, 'metal')
    w.sheet(x, 17.4, 0.04, 0.07, 1.75, 0xd5d1c7, MIDDLE)
    w.box({ x, y: 17.26, w: 1.1, h: 0.14, d: 0.14, tone: shade, level: MIDDLE })
  }
  w.box({ x: L / 2, y: up - 0.42, z: -9.9, w: L + 1.9, h: 0.42, d: 10.9, tone: 0x7d5a4a })
  w.box({ x: L / 2, y: up - 0.8, z: 0, w: L, h: 0.38, d: 0.35, tone: shade, faces: 'flrb', level: MIDDLE })
}
function watchSide(w) {
  const L = w.length
  w.stone({ tone: orange, course: 0.5 })
  for (const [j, y] of [5, 8.4, 11.8].entries()) w.window({ x: L / 2, y, w: 1.35, h: 1.95, arch: j === 2, frame: 'white', sill: shade, seed: j })
  for (const x of [L - 4.6, L - 3.2, L - 1.8]) {
    w.sheet(x, 17.4, 0.02, 0.85, 1.75, 0x4d5a5e, 0, 'metal')
    w.box({ x, y: 17.26, w: 1.1, h: 0.14, d: 0.14, tone: shade })
  }
}
