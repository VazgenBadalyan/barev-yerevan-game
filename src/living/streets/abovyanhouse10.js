// Abovyan Street 10: the long cream house on the corner of Pushkin Street, with
// orange-brown window surrounds and the dark blue awnings of PHNX.
//
// Measured in two pictures: from across the crossing (March 2025) for all from the
// memorial plate to the corner and for the side to Pushkin Street, and from the front of
// number 12 (December 2021) for the five windows on the left. The camera places were
// worked out from them, the length of 34.35 m on the map gives the scale.
// The street falls by a metre along the real house: the foot is 0.45 m high on the left
// and 1.5 m at the corner. Here the ground is flat, so the foot is 1.1 m high everywhere
// and all above keeps its real distance from it. That makes the cornice 10.4 m high. The
// house of the map ends at 9.2 m, so it gets a roof of its own.
// Not to be seen in the pictures: the door on the left behind a poster box, the foot of the
// glass porch and the last 2.5 m on Pushkin Street. They are marked "guess".
import { noise } from '../kit.js'

const house = 119521897

export const takes = [[house, 0, 3]]
export const clear = [{ from: [-5933.5, 3447], to: [-5954.9, 3470.9], width: 3.4 }]
export const places = [
  { name: 'left of the plate', wall: [house, 3], part: 'left' },
  { name: 'middle with the glass porch', wall: [house, 3], part: 'middle' },
  { name: 'corner on Abovyan', wall: [house, 3], part: 'right' },
  { name: 'side to Pushkin Street', wall: [house, 0], part: 'side' },
  { name: 'roof', wall: [house, 3], part: 'roof' },
  { name: 'old trees on the left', wall: [house, 3], part: 'trees', from: 0, to: 2 },
  { name: 'almond at the porch', wall: [house, 3], part: 'trees', from: 2, to: 3 },
  { name: 'almond at the awnings', wall: [house, 3], part: 'trees', from: 3, to: 4 },
  { name: 'tree with the knot', wall: [house, 3], part: 'trees', from: 4, to: 5 },
  { name: 'post and strings of light', wall: [house, 3], part: 'lights' },
]
export function build(at, place, kit) {
  parts[place.part](at, kit, place)
}

const upper = 0xc6baa5 // cream plaster, a little greyer above the band
const lower = 0xc8b38d // below the band it is warmer
const trim = 0x835b3b // orange-brown surrounds, bands and cornice
const shade = 0x6b482f // the same paint where it lies deeper
const plate = 0x553226 // tin on the sills
const foot = 0x523730 // dark red-brown plinth
const white = 0xd9d4c6 // window frames
const stone = 0xcdc0a6 // balusters
const cloth = 0x171c36 // awnings
const lamps = 0x1d1d1f

// Heights from the picture: sills, glass, hoods and bands
const low = { sill: 1.8, glass: 1.86, bar: 2.46, light: 3.09, crown: 3.62, hood: 4.03, top: 4.28 }
const high = { sill: 6.45, glass: 6.51, bar: 7.12, light: 7.93, crown: 8.43, hood: 8.91, top: 9.09 }
const line = 5.05 // the upper band, where the paler plaster begins
const eaves = 10.42
// Middles of the windows, from left to right. The two numbers behind each pick what is seen
// through the glass below and upstairs. Below all is dark by day and lit at night, as in the
// pictures. Upstairs some have curtains, and at night not everybody is at home.
const left = [[3.95, 22, 7], [6.05, 2, 12], [8.12, 26, 2], [10.25, 11, 13]],
  middle = [[18.75, 2, 0], [20.78, 45, 14]],
  right = [[22.93, 13, 1], [25.07, 14, 7], [27.13, 25, 3]]
const plateSide = 14.43, // the two wide windows with a balcony above
  cornerSide = 31.35,
  entry = 1.35 // the door on the left
const side = [[1.3, 9, 6], [3.4, 67, 3], [7.2, 0, 1], [9.25, 33, 3], [11.4, 3, 24]] // the last is a guess
const half = 0.475, // half an opening
  leg = 0.275

const parts = {
  left(w, kit) {
    shell(w, 0, 11.25, { door: [entry - 1.125, entry + 1.125] })
    row(w, kit, left)
    highWindow(w, 0.95, kit, { seed: 4 })
    entrance(w, entry, kit)
    pipe(w, 11.25)
    for (const x of [5, 9.2]) tube(w, x, 1.25, kit)
    for (const x of [5, 9.2]) spot(w, x, kit)
  },
  middle(w, kit) {
    shell(w, 11.25, 21.8)
    memorial(w, 12.02, kit)
    wideWindow(w, plateSide, kit, { seed: 10 })
    balconyDoor(w, plateSide, kit, { seed: 7 })
    porch(w, 17.05, kit)
    row(w, kit, middle)
    pipe(w, 21.8)
    tube(w, 11.62, 1.3, kit)
  },
  right(w, kit) {
    shell(w, 21.8, w.length, { ends: [0, 1] })
    row(w, kit, right, (i) => ({ awning: true, letters: i !== 1, box: i ? 'full' : 'empty' }))
    wideWindow(w, cornerSide, kit, { seed: 8, awning: true })
    balconyDoor(w, cornerSide, kit, { seed: 39, awning: true, rail: true })
    w.aircon({ x: 28.74, y: 8.6 })
    for (const x of [23.97, 26.1]) tube(w, x, 1.25, kit)
    for (const x of [23.97, 26.1, 33.6]) spot(w, x, kit)
    for (const x of [29.8, 32.92]) tube(w, x, 7.4, kit)
    number(w, 33.48, kit)
  },
  side(w, kit) {
    shell(w, 0, w.length, { ends: [1, 0] })
    for (const [i, [x, below, above]] of side.entries()) {
      lowWindow(w, x, kit, { seed: below, awning: true, letters: i !== 1 && i !== 3, box: 'full' })
      if (i === 3) balconyDoor(w, x, kit, { seed: above, awning: true, narrow: true })
      else highWindow(w, x, kit, { seed: above, awning: true })
    }
    // Two small air conditioners below the cornice and a large one
    for (const x of [5.35, 6.45]) w.aircon({ x, y: 8.98 })
    w.box({ x: 5.95, y: 7.72, z: 0.12, w: 0.95, h: 1, d: 0.42, tone: 0xd9d6cc, faces: 'flrtb', level: kit.levels.MIDDLE })
    w.disc({ x: 5.85, y: 8.22, z: 0.56, r: 0.36, sides: 10, tone: 0x3f4446, upright: true, level: kit.levels.NEAR })
    w.box({ x: 5.95, y: 7.66, z: 0, w: 1.05, h: 0.06, d: 0.56, tone: 0x8d8674, faces: 'flrtb', level: kit.levels.NEAR })
    for (const x of [2.35, 5.3, 8.22]) tube(w, x, 1.25, kit)
    for (const x of [2.35, 5.3]) spot(w, x, kit)
    // Cellar openings in the foot. The fourth is a guess, only its edge is seen.
    for (const x of [3.7, 5.75, 7.6, 9.5]) w.box({ x, y: 0.08, z: 0.07, w: 0.82, h: 0.56, d: 0.02, tone: 0x2b1714, faces: 'f' })
  },
  roof,
  trees(w, kit, { from, to }) {
    for (const q of trees.slice(from, to)) tree(w, q, kit.levels)
  },
  lights(w, kit) {
    w.lantern({ x: 33.1, z: 2.6, turn: 12, style: 'wheel', lamps: [0, 6, 9] })
    if (kit.pen.dry) return
    cables(w, kit.levels)
    bulbs(w, kit.levels)
  },
}

// ---- Walls ----
// ends: 1 where bands and cornice go round the free corner of the house. door: from where to
// where the foot stops for the entrance.
function shell(w, from, to, { ends: [a, b] = [0, 0], door } = {}) {
  w.stone({ tone: lower, kind: 'plaster', from, to, top: line })
  w.stone({ tone: upper, kind: 'plaster', from, to, bottom: line, top: 9.1 })
  // The roof of the map ends at 9.46 m and sticks out of the wall by 0.06 m. The plaster
  // comes forward to cover it. Its underside is closed, or the sky shines through.
  w.stone({ tone: upper, kind: 'plaster', from, to: to + b * 0.08, bottom: 9.1, top: eaves, out: 0.08 })
  w.quad([[from - a * 0.08, 9.1, 0], [to + b * 0.08, 9.1, 0], [to + b * 0.08, 9.1, 0.08], [from - a * 0.08, 9.1, 0.08]], 0x97999c, { kind: 'plaster' })
  w.stone({ tone: foot, kind: 'plaster', from, to: to + b * 0.07, top: 1.02, out: 0.07 })
  // Where a neighbour stands lower, the ends of the cornice show. They cover the plaster.
  const [first, last] = [from - (from || a ? 0 : 0.02), to + (b || to < w.length ? 0 : 0.02)]
  const run = (y, h, out, tone, level, [l, r] = [first - a * out, last + b * out]) => w.box({ x: (l + r) / 2, y, w: r - l, h, d: out, tone, level, faces: 'flrtb' })
  const { MIDDLE } = w.kit.levels
  for (const part of door ? [[from, door[0]], [door[1], to]] : [undefined]) {
    run(1.02, 0.05, 0.09, foot, MIDDLE, part)
    run(1.07, 0.07, 0.13, 0x5f4034, undefined, part)
  }
  run(4.5, 0.05, 0.05, shade, MIDDLE)
  run(4.55, 0.09, 0.1, trim)
  run(line, 0.08, 0.08, shade, MIDDLE)
  run(line + 0.08, 0.13, 0.17, trim)
  run(9.58, 0.13, 0.15, trim)
  // The deep cornice in three steps with an edge of tin
  run(9.9, 0.12, 0.22, trim, MIDDLE)
  run(10.02, 0.14, 0.4, shade)
  run(10.16, 0.2, 0.56, trim)
  run(10.36, eaves - 10.36, 0.6, 0x4d3a30)
}
function pipe(w, x) {
  w.box({ x, y: 0.12, z: 0.05, w: 0.13, h: 9.8, d: 0.15, tone: trim, faces: 'flr' })
}
// Two flat strips beside an opening, each with a raised outer edge. They reach 6 mm into it
// and hide the edge of the plaster.
function legs(w, x, wide, from, to, { ALWAYS, MIDDLE }, out = 0.06) {
  for (const s of [-1, 1]) {
    w.box({ x: x + s * (wide - 0.006 + leg / 2), y: from, w: leg, h: to - from, d: out, tone: trim, faces: 'flr', level: ALWAYS })
    w.box({ x: x + s * (wide + leg - 0.045), y: from, w: 0.09, h: to - from, d: out + 0.05, tone: trim, faces: 'flr', level: MIDDLE })
  }
}
// A small cornice that spreads towards its upper edge.
function hood(w, x, y, top, wide, { ALWAYS, MIDDLE }) {
  const [a, b] = [wide / 2 - 0.2, wide / 2],
    mid = top - 0.07,
    [near, far] = [0.09, 0.25]
  w.quad([[x - a, y, near], [x + a, y, near], [x + b, mid, far], [x - b, mid, far]], shade, { level: ALWAYS })
  w.quad([[x - a, y, 0], [x - a, y, near], [x - b, mid, far], [x - b, mid, 0]], trim, { level: MIDDLE })
  w.quad([[x + a, y, near], [x + a, y, 0], [x + b, mid, 0], [x + b, mid, far]], trim, { level: MIDDLE })
  w.box({ x, y: mid, w: wide, h: top - mid, d: far, tone: trim, faces: 'flrt', level: ALWAYS })
}
function sill(w, x, y, wide, { MIDDLE }) {
  w.box({ x, y: y - 0.04, z: 0, w: wide, h: 0.04, d: 0.2, tone: plate, faces: 'flrt', level: MIDDLE })
  w.box({ x, y: y - 0.12, z: 0, w: wide - 0.06, h: 0.08, d: 0.15, tone: trim, faces: 'flrb', level: MIDDLE })
}
const bars = (w, z, list, level) => {
  for (const [x, y, wide, h] of list) w.sheet(x, y, z, wide, h, white, level)
}
const bow = (x, wide, spring, rise, n = 6) => Array.from({ length: n + 1 }, (_, i) => [x + (i / n - 0.5) * wide, spring + rise * (1 - ((2 * i) / n - 1) ** 2)])

// ---- Windows ----
// Windows below and upstairs in line. look(i): what else the window has.
function row(w, kit, list, look) {
  for (const [i, [x, below, above]] of list.entries()) {
    lowWindow(w, x, kit, { ...look?.(i), seed: below })
    highWindow(w, x, kit, { ...look?.(i), seed: above })
  }
}
// Ground floor: a flat arch inside a square surround, plaster between the two.
function lowWindow(w, x, kit, { seed, awning, letters, box }) {
  const { MIDDLE } = kit.levels,
    deep = 0.24,
    wide = half * 2,
    rise = 0.15,
    { glass, crown } = low
  w.hole({ x, y: glass, w: wide, h: crown - glass, depth: deep, tone: trim })
  w.glass(x, glass, -deep, wide, crown - glass, { seed })
  const arch = bow(x, wide, crown - rise, rise),
    ring = bow(x, wide + 0.02, crown - rise + 0.11, rise),
    pane = bow(x, wide, crown - rise - 0.1, rise)
  for (let i = 1; i < arch.length; i++) {
    const [[a, b], [c, d]] = [arch[i - 1], arch[i]]
    w.quad([[a, b, 0], [c, d, 0], [c, crown + 0.002, 0], [a, crown + 0.002, 0]], lower, { kind: 'plaster' })
    w.quad([[a, b, -deep], [c, d, -deep], [c, d, 0.05], [a, b, 0.05]], shade, { level: MIDDLE })
    w.quad([[a, b, 0.05], [c, d, 0.05], [...ring[i], 0.05], [...ring[i - 1], 0.05]], trim, { level: MIDDLE })
    w.quad([[...pane[i - 1], 0.03 - deep], [...pane[i], 0.03 - deep], [c, d, 0.03 - deep], [a, b, 0.03 - deep]], white, { level: MIDDLE })
  }
  casement(w, x, low, crown - rise - 0.05, deep, kit.levels)
  legs(w, x, half, low.sill, low.hood, kit.levels)
  hood(w, x, low.hood, low.top, 2, kit.levels)
  sill(w, x, low.sill, 1.66, kit.levels)
  // Fluted ends of the surround hang below the sill.
  for (const s of [-1, 1]) {
    w.box({ x: x + s * 0.62, y: 1.52, w: 0.17, h: 0.16, d: 0.13, tone: trim, faces: 'flrb', level: MIDDLE })
    w.box({ x: x + s * 0.62, y: 1.32, w: 0.13, h: 0.2, d: 0.06, tone: trim, faces: 'flrb', level: MIDDLE })
  }
  if (awning) {
    w.awning({ x, y: 3.96, w: 1.14, out: 0.52, drop: 0.32, tone: cloth, valance: 0.25 })
    if (letters) words(w, x, 3.39, 0.53, 0.86, 0.25, 'P H N X', { fg: '#f3efe6', level: MIDDLE })
  }
  if (box) flowers(w, x, 1.3, box === 'full', kit.levels)
}
// White frame: two leaves below, one pane above them.
function casement(w, x, { glass, bar, light }, top, deep, { MIDDLE, NEAR }) {
  const z = 0.03 - deep
  bars(w, z, [[x - half + 0.045, glass, 0.09, top - glass], [x + half - 0.045, glass, 0.09, top - glass], [x, glass, half * 2, 0.1], [x, light, half * 2, 0.09]], MIDDLE)
  bars(w, z + 0.015, [[x, glass, 0.11, light - glass]], MIDDLE)
  bars(w, z, [[x - half / 2, bar, half, 0.04], [x + half / 2, bar, half, 0.04]], NEAR)
}
// Upstairs: a flat lintel, plaster above it, no box.
function highWindow(w, x, kit, { seed, awning }) {
  const deep = 0.24,
    { glass, crown } = high
  w.hole({ x, y: glass, w: half * 2, h: crown - glass, depth: deep, tone: trim })
  w.glass(x, glass, -deep, half * 2, crown - glass, { seed })
  casement(w, x, high, crown, deep, kit.levels)
  bars(w, 0.03 - deep, [[x, crown - 0.08, half * 2, 0.08]], kit.levels.MIDDLE)
  w.box({ x, y: crown, w: half * 2, h: 0.1, d: 0.045, tone: trim, faces: 'ftb', level: kit.levels.MIDDLE })
  legs(w, x, half, high.sill, high.hood, kit.levels)
  hood(w, x, high.hood, high.top, 1.78, kit.levels)
  sill(w, x, high.sill, 1.66, kit.levels)
  if (awning) w.awning({ x, y: 8.86, w: 1.14, out: 0.46, drop: 0.32, tone: cloth, valance: 0.24 })
}
// Three lights in one opening. centre: half the width of the middle one.
function lights(w, x, wide, [from, bar, light, to], deep, seed, { MIDDLE, NEAR }) {
  const z = 0.03 - deep,
    c = 0.5
  w.hole({ x, y: from, w: wide * 2, h: to - from, depth: deep, tone: trim })
  w.glass(x, from, -deep, wide * 2, to - from, { seed })
  bars(w, z, [[x - wide + 0.05, from, 0.1, to - from], [x + wide - 0.05, from, 0.1, to - from], [x, from, wide * 2, 0.1], [x, to - 0.1, wide * 2, 0.1], [x, light, wide * 2, 0.09]], MIDDLE)
  bars(w, z + 0.015, [[x - c, from, 0.14, to - from], [x + c, from, 0.14, to - from], [x, from, 0.11, light - from]], MIDDLE)
  bars(w, z, [[x - (wide + c) / 2, bar, wide - c, 0.04], [x + (wide + c) / 2, bar, wide - c, 0.04]], NEAR)
  // The upper middle pane ends in a flat arch.
  const pane = bow(x, 2 * c, to - 0.24, 0.15, 6)
  for (let i = 1; i < pane.length; i++) w.quad([[...pane[i - 1], z + 0.01], [...pane[i], z + 0.01], [pane[i][0], to - 0.05, z + 0.01], [pane[i - 1][0], to - 0.05, z + 0.01]], white, { level: NEAR })
}
// The wide window of the ground floor under its low curved arch.
function wideWindow(w, x, kit, { seed, awning }) {
  const { ALWAYS, MIDDLE } = kit.levels
  lights(w, x, 1, [low.glass, low.bar, low.light, 3.6], 0.24, seed, kit.levels)
  w.box({ x, y: 3.6, w: 2, h: 0.11, d: 0.045, tone: trim, faces: 'ftb', level: MIDDLE })
  legs(w, x, 1, low.sill, 3.9, kit.levels)
  w.box({ x, y: 3.9, w: 2.72, h: 0.05, d: 0.12, tone: shade, faces: 'flrb', level: MIDDLE })
  w.box({ x, y: 3.95, w: 3, h: 0.06, d: 0.17, tone: trim, faces: 'flrt' })
  const outer = bow(x, 3, 3.98, 0.51, 10),
    inner = bow(x, 2.56, 3.98, 0.32, 10)
  for (let i = 1; i < outer.length; i++) {
    const [a, b, c, d] = [inner[i - 1], inner[i], outer[i], outer[i - 1]]
    w.quad([[...a, 0.2], [...b, 0.2], [...c, 0.2], [...d, 0.2]], trim, { level: ALWAYS })
    w.quad([[...a, 0], [...b, 0], [...b, 0.2], [...a, 0.2]], shade, { level: MIDDLE })
    w.quad([[...d, 0.2], [...c, 0.2], [...c, 0], [...d, 0]], trim, { level: MIDDLE })
  }
  // A cream console holds the middle of the arch.
  w.box({ x, y: 4.3, w: 0.36, h: 0.19, d: 0.25, tone: lower, faces: 'flrb', level: MIDDLE })
  w.box({ x, y: 4.18, w: 0.24, h: 0.12, d: 0.17, tone: lower, faces: 'flrb', level: MIDDLE })
  sill(w, x, low.sill, 2.76, kit.levels)
  for (const s of [-1, 1]) w.box({ x: x + s * 1.15, y: 1.34, w: 0.16, h: 0.34, d: 0.09, tone: trim, faces: 'flrb', level: MIDDLE })
  if (!awning) return
  w.awning({ x, y: 3.9, w: 2.06, out: 0.52, drop: 0.36, tone: cloth, valance: 0.27 })
  flowers(w, x + 0.05, 2.1, true, kit.levels)
}
// Upstairs a glazed door between two side lights, and the balcony before it.
function balconyDoor(w, x, kit, { seed, awning, narrow, rail }) {
  const wide = narrow ? half : 1,
    floor = 5.62
  if (narrow) {
    const deep = 0.24
    w.hole({ x, y: floor, w: 2 * half, h: high.crown - floor, depth: deep, tone: trim })
    w.glass(x, floor, -deep, 2 * half, high.crown - floor, { seed })
    casement(w, x, { ...high, glass: floor }, high.crown, deep, kit.levels)
    bars(w, 0.03 - deep, [[x, high.crown - 0.08, 2 * half, 0.08]], kit.levels.MIDDLE)
  } else lights(w, x, 1, [floor, high.bar, 7.87, 8.4], 0.24, seed, kit.levels)
  legs(w, x, wide, floor, high.hood, kit.levels)
  w.box({ x, y: high.crown, w: wide * 2, h: 0.1, d: 0.045, tone: trim, faces: 'ftb', level: kit.levels.MIDDLE })
  hood(w, x, high.hood, high.top + 0.02, wide * 2 + 0.86, kit.levels)
  if (awning) w.awning({ x, y: 8.86, w: wide * 2 + 0.1, out: 0.5, drop: 0.34, tone: cloth, valance: 0.24 })
  balcony(w, x, narrow ? 3 : 3.4, floor, rail, kit.levels)
}
// Turned balusters on a slab that gets thinner towards the wall.
function balcony(w, x, wide, y, rail, { MIDDLE, NEAR, FAR }) {
  const out = 1
  w.box({ x, y: y - 0.08, w: wide + 0.06, h: 0.08, d: out + 0.03, tone: stone, faces: 'flrtb' })
  w.box({ x, y: y - 0.26, w: wide, h: 0.18, d: out, tone: trim, faces: 'flr' })
  const [l, r, low] = [x - wide / 2, x + wide / 2, y - 0.26]
  w.quad([[l + 0.3, low - 0.12, 0], [r - 0.3, low - 0.12, 0], [r, low, out], [l, low, out]], shade, { level: MIDDLE })
  for (const s of [-1, 1]) w.quad([[x + s * (wide / 2 - 0.3), low - 0.12, 0], [x + (s * wide) / 2, low, out], [x + (s * wide) / 2, low, 0], [x + (s * wide) / 2, low, 0]], shade, { level: MIDDLE })
  // [middle, distance from the wall, length, along the wall?]
  const sides = [[x, out - 0.11, wide, true], [l + 0.11, out / 2, out, false], [r - 0.11, out / 2, out, false]]
  const lathe = [[0.07, 0.05], [0.2, 0.09], [0.4, 0.035], [0.55, 0.06]]
  for (const [u, z, long, front] of sides) {
    const beam = (v, h, t, level) => w.box(front ? { x: u, y: y + v, z: z - t / 2, w: long, h, d: t, tone: stone, faces: 'fktb', level } : { x: u, y: y + v, z: z - long / 2, w: t, h, d: long - 0.02, tone: stone, faces: 'lrtb', level })
    beam(0, 0.07, 0.2, MIDDLE)
    beam(0.55, 0.13, 0.22)
    const n = Math.round((long - 0.4) / 0.25)
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) / n - 0.5) * (long - 0.4)
      for (let j = 1; j < lathe.length; j++) w.post({ x: front ? u + s : u, z: front ? z : z + s, y: y + lathe[j - 1][0], r: lathe[j - 1][1], top: lathe[j][1], h: lathe[j][0] - lathe[j - 1][0], tone: stone, sides: 4, level: NEAR })
    }
    if (front) w.sheet(u, y + 0.07, z, long, 0.5, 0xa0927a, FAR)
  }
  for (const u of [l + 0.12, r - 0.12]) w.box({ x: u, y, z: out - 0.24, w: 0.24, h: 0.71, d: 0.25, tone: stone, faces: 'flrkt', level: MIDDLE })
  if (!rail) return
  // The upper edge of a glass screen that stands on the stone rail
  const edge = { tone: 0x9fae9f, kind: 'metal', level: MIDDLE }
  w.box({ ...edge, x, y: y + 1.17, z: out - 0.13, w: wide - 0.1, h: 0.035, d: 0.03, faces: 'fktb' })
  for (const u of [l + 0.06, r - 0.06]) {
    w.box({ ...edge, x: u, y: y + 1.17, z: 0.02, w: 0.03, h: 0.035, d: out - 0.13, faces: 'lrtb' })
    w.box({ ...edge, x: u, y: y + 0.68, z: out - 0.13, w: 0.025, h: 0.5, d: 0.025, faces: 'flrk' })
  }
}
// A white box below the sill, with dark heather in it.
function flowers(w, x, wide, full, { MIDDLE, NEAR }) {
  const y = 1.36,
    back = 0.21
  w.box({ x, y, z: back, w: wide, h: 0.25, d: 0.24, tone: 0xdedbd0, faces: 'flrb', level: MIDDLE })
  w.quad([[x - wide / 2, y + 0.24, back + 0.24], [x + wide / 2, y + 0.24, back + 0.24], [x + wide / 2, y + 0.24, back], [x - wide / 2, y + 0.24, back]], 0x352c22, { level: MIDDLE })
  if (!full) return
  const n = Math.round(wide / 0.2)
  for (let i = 0; i < n; i++) {
    const k = (j) => noise(x * 3 + i * 7.3 + j),
      u = x + ((i + 0.5) / n - 0.5) * (wide + 0.1),
      r = 0.17 + 0.06 * k(1),
      z = back + 0.12,
      h = 0.2 + 0.12 * k(2)
    w.leaves([[u - r, y + 0.2, z - 0.06], [u + r, y + 0.2, z + 0.1], [u + r, y + 0.25 + h, z + 0.16], [u - r, y + 0.25 + h, z]], 0x3f4430, 'twigs', i % 2 ? NEAR : MIDDLE)
    // Some hang over the edge.
    w.leaves([[u + r, y + 0.27, back + 0.2], [u - r, y + 0.27, back + 0.2], [u - r, y + 0.27 - h * 0.7, back + 0.29], [u + r, y + 0.27 - h * 0.7, back + 0.29]], 0x4b4a34, 'twigs', NEAR)
  }
}

// ---- Doors ----
// Guess: a poster box hides all below the dark board under this hood.
function entrance(w, x, kit) {
  const { MIDDLE } = kit.levels
  w.door({ x, w: 1.7, h: 2.5, y: 0.02, style: 'wood', depth: 0.3, fanlight: 0.86 })
  legs(w, x, 0.85, 0.02, low.hood, kit.levels, 0.1) // they stand before the foot of the wall
  hood(w, x, low.hood, low.top, 2.4, kit.levels)
  w.box({ x, y: 3.4, w: 1.86, h: 0.6, d: 0.14, tone: 0x3a2822, faces: 'flrtb', level: MIDDLE })
}
// A bowed porch of bluish glass between dark posts. Its door is a guess.
function porch(w, x, kit) {
  const { MIDDLE, NEAR, ALWAYS } = kit.levels,
    [wide, back, deep, top] = [0.95, 0.24, 0.55, 3.88],
    n = 8
  w.solid({ x, z: 0.4, w: 2.2, d: 0.8, h: 4, name: 'porch' })
  kit.doors.push({ ...w.at(x, 1.35), nx: -w.sin, nz: w.cos, name: 'glass porch' })
  if (kit.pen.dry) return
  for (const s of [-1, 1]) w.box({ x: x + s * (wide + 0.1), y: 0, w: 0.2, h: 4.06, d: back + 0.06, tone: 0x3d3a37, kind: 'metal', faces: 'flrt' })
  const at = (i, r = 0) => {
    const a = Math.PI * (1 - i / n)
    return [x + Math.cos(a) * (wide + r), back + Math.sin(a) * (deep + r)]
  }
  const ring = (i, r, y, h, tone, level) => {
    const [[a, b], [c, d]] = [at(i - 1, r), at(i, r)]
    w.quad([[a, y, b], [c, y, d], [c, y + h, d], [a, y + h, b]], tone, { kind: 'metal', level })
  }
  for (let i = 1; i <= n; i++) {
    const door = i === 4 || i === 5
    ring(i, 0, 0.1, top - 0.1, [0x688583, 0x739596, 0x7ea2a9, 0x6f94a0, 0x779ca8, 0x6d8fa6, 0x5f809c, 0x4e6883][i - 1], ALWAYS)
    ring(i, 0.03, 0, 0.12, 0x3d3a37, MIDDLE)
    ring(i, 0.03, top, 0.05, 0x2b2a29, MIDDLE)
    ring(i, 0.05, top + 0.05, 0.14, 0xa9aaa6, ALWAYS)
    const [[a, b], [c, d]] = [at(i - 1, 0.05), at(i, 0.05)]
    w.quad([[a, top + 0.19, b], [c, top + 0.19, d], [x, top + 0.19, 0], [x, top + 0.19, 0]], 0x7d7f7c, { level: MIDDLE })
    if (door) ring(i, 0.02, 2.3, 0.06, 0x3d3a37, MIDDLE)
    if (i < n) {
      const [u, z] = at(i)
      w.box({ x: u, y: 0.1, z: z - 0.01, w: 0.03, h: i > 2 && i < 6 ? 2.24 : top - 0.1, d: 0.035, tone: i > 2 && i < 6 ? 0x3d3a37 : 0x8fa3a4, faces: 'flr', kind: 'metal', level: i > 2 && i < 6 ? MIDDLE : NEAR })
    }
  }
  const [u, z] = at(4)
  for (const s of [-1, 1]) w.box({ x: u + s * 0.09, y: 1, z: z + 0.02, w: 0.025, h: 0.5, d: 0.05, tone: 'steel', kind: 'metal', level: NEAR })
}

// ---- Small things on the wall ----
// Black tubes that light the wall up and down.
function tube(w, x, y, { MIDDLE, NEAR }) {
  w.post({ x, y, z: 0.17, r: 0.055, h: 0.3, sides: 6, tone: lamps, level: MIDDLE })
  w.box({ x, y: y + 0.11, w: 0.07, h: 0.08, d: 0.13, tone: lamps, level: NEAR })
  for (const v of [-0.004, 0.304]) w.disc({ x, y: y + v, z: 0.17, r: 0.045, sides: 6, tone: 0xffdc9c, kind: 'glow', level: NEAR })
}
// Small floodlights that stand on the band.
function spot(w, x, { MIDDLE }) {
  w.box({ x, y: line + 0.21, z: 0.03, w: 0.14, h: 0.13, d: 0.11, tone: lamps, faces: 'flrt', level: MIDDLE })
}
// Lettering from the middle x. Twice the real size asks for sharper letters.
const words = (w, x, y, z, wide, h, text, more) => w.words([[x - wide / 2, y, z], [x + wide / 2, y, z], [x + wide / 2, y + h, z], [x - wide / 2, y + h, z]], { text, w: 2 * wide, h: 2 * h, ...more })
// The dark round plate with the street and the number, two narrow ones and a small number.
function number(w, x, { MIDDLE, NEAR }) {
  const brown = 0x33191a
  w.disc({ x, y: 2.6, z: 0.045, r: 0.34, sides: 16, tone: brown, upright: true, level: MIDDLE })
  w.disc({ x, y: 2.6, z: 0.02, r: 0.36, sides: 16, tone: 0x6e5a4c, upright: true, level: MIDDLE })
  w.box({ x, y: 2.5, z: 0.045, w: 0.62, h: 0.2, d: 0.012, tone: 0xcfccc2, faces: 'flrtb', level: MIDDLE })
  for (const [y, h, wide, text] of [[2.82, 0.075, 0.38, 'ԱԲՈՎՅԱՆ'], [2.71, 0.11, 0.2, '10'], [2.385, 0.11, 0.2, '10'], [2.3, 0.075, 0.38, 'ABOVYAN']]) words(w, x, y, 0.055, wide, h, text, { fg: '#efe6d6', level: NEAR })
  for (const [y, h, wide, text] of [[2.15, 0.095, 0.6, 'ԱԲՈՎՅԱՆ ՓՈՂՈՑ'], [2.04, 0.095, 0.6, 'ABOVYAN STREET'], [1.84, 0.16, 0.28, '10']]) {
    w.box({ x: x + 0.04, y, w: wide, h, d: 0.02, tone: 0x2a2827, faces: 'flrtb', level: MIDDLE })
    words(w, x + 0.04, y, 0.028, wide, h, text, { fg: '#ddd6c8', level: NEAR })
  }
}
// The memorial plate, in both languages as on the real one (picture of 2017).
function memorial(w, x, { MIDDLE }) {
  const [y, wide, h] = [2.42, 1.24, 0.64]
  w.box({ x, y, w: wide, h, d: 0.05, tone: 0x3d4046, faces: 'flrtb' })
  const rows = [
    [-0.34, ['ԱՅՍ ՏԱՆԸ', '1928 Թ.', 'ԻՋԵՎԱՆԵԼ Է', 'ՌՈՒՍ ՄԵԾ ԳՐՈՂ', 'ՄԱՔՍԻՄ ԳՈՐԿԻՆ']],
    [0.34, ['В ЭТОМ ДОМЕ', 'В 1928 ГОДУ', 'ГОСТИЛ ВЕЛИКИЙ', 'РУССКИЙ ПИСАТЕЛЬ', 'МАКСИМ ГОРЬКИЙ']],
  ]
  for (const [u, list] of rows) for (const [i, text] of list.entries()) words(w, x + u, y + 0.5 - i * 0.1, 0.058, 0.52, 0.1, text, { fg: '#a6a8a8', font: 'light', level: MIDDLE })
  w.quad([[x, y + 0.1, 0.058], [x + 0.05, y + 0.32, 0.058], [x, y + 0.56, 0.058], [x - 0.05, y + 0.32, 0.058]], 0x74777b, { level: MIDDLE })
}

// ---- Roof ----
// Two low slopes of grey tin. They cover the roof of the map, whose ridge lies at 11 m and
// runs from end to end. At the back its walls end at 9.2 m, plaster closes the gap.
function roof(w) {
  const o = 0.56,
    e = eaves - 0.01,
    ridge = 11.12,
    b = [34.706, -12.798],
    c = [-0.042, -13.246]
  const face = (list, tone, more) => w.quad(list.map(([x, z, y]) => [x, y, z]), tone, more)
  const [p, q] = [[-0.05, -6.76, ridge], [w.length + 0.62, -6.05, ridge]],
    [l, r] = [[-0.05, o, e], [w.length + o, o, e]],
    [m, n] = [[b[0] + o, b[1] - 0.02, e], [c[0], c[1] - 0.15, e]]
  face([l, r, q, p], 0x737678)
  face([m, n, p, q], 0x6d7072)
  face([r, m, q, q], 0x7c7f80)
  face([n, l, p, p], 0x7c7f80)
  const strip = ([x, z], [u, v], y) => face([[x, z, y], [u, v, y], [u, v, e], [x, z, e]], upper, { kind: 'plaster' })
  strip(b, c, 9.1)
  strip([c[0] + 0.02, c[1]], [0.02, 0], 8.5)
}

// ---- Along the kerb ----
// The pavement is 6 m wide there and 3 m here. Trees and post stand closer to the wall,
// on the lines on which the photographers saw them.
// Limbs as [radius below, radius above, points from the foot of the tree]. The first is the
// trunk, thick: how many of them carry no twigs. twigs: how many on every other limb, long:
// their length. The two almonds are in blossom in March 2025. The others are old and bare:
// two on the left, much cut back, and one before the corner window with a thick knot.
const trees = [
  {
    x: 2.35,
    z: 2.55,
    thick: 1,
    twigs: 11,
    long: 1.8,
    limbs: [
      [0.3, 0.23, [[0, -0.1, 0], [0.1, 1.2, 0], [-0.4, 2.3, 0], [-1.05, 3.05, 0]]],
      [0.17, 0.05, [[-0.85, 2.85, 0], [-0.2, 4.3, 0.1], [0.3, 5.8, 0], [-0.25, 7.2, -0.2], [-0.7, 8.5, -0.2]]],
      [0.15, 0.05, [[-1, 2.95, 0], [-1.7, 3.5, 0.1], [-2.55, 4.6, 0.3], [-3.3, 5.3, 0.4], [-4, 5.6, 0.4]]],
      [0.14, 0.04, [[-1.02, 3, 0], [-1.45, 3.9, -0.1], [-2.1, 5.3, -0.3], [-2.8, 6.4, -0.3], [-2.6, 8, -0.1]]],
      [0.1, 0.03, [[0.26, 5.6, 0], [1.1, 7.1, 0.2], [2.4, 8.4, 0.3]]],
    ],
  },
  {
    x: 7.1,
    z: 2.6,
    thick: 2,
    twigs: 11,
    long: 1.8,
    limbs: [
      [0.31, 0.27, [[0, -0.1, 0], [-0.02, 1.3, 0], [-0.05, 2.6, 0], [-0.07, 3.7, 0]]],
      [0.24, 0.18, [[-0.07, 3.65, 0], [0, 5.2, 0], [0.05, 6.9, 0]]],
      [0.17, 0.1, [[-0.1, 3.5, 0], [-1, 4.15, 0.2], [-2.1, 5.3, 0.4], [-2.75, 6.1, 0.4]]],
      [0.13, 0.04, [[0.03, 6.75, 0], [-0.5, 7.3, 0.1], [-1.6, 8.3, 0.2]]],
      [0.13, 0.04, [[0.05, 6.8, 0], [0.12, 8.3, -0.1], [0, 9.6, -0.1]]],
      [0.13, 0.04, [[0.07, 6.75, 0], [0.55, 7.4, 0.1], [1.2, 8.9, 0.2]]],
    ],
  },
  {
    x: 16.05,
    z: 2.6,
    thick: 1,
    twigs: 19,
    long: 1.8,
    bloom: true,
    limbs: [
      [0.15, 0.11, [[0, -0.1, 0], [-0.1, 1.4, 0], [-0.05, 2.6, 0], [0.35, 3.7, 0]]],
      [0.1, 0.03, [[0.35, 3.65, 0], [0.55, 5, 0.1], [1, 6.4, 0.2], [1.6, 7.7, 0.1]]],
      [0.07, 0.02, [[0.33, 3.6, 0], [-0.3, 4.8, -0.2], [-0.8, 6.1, -0.3], [-0.9, 7.4, -0.2]]],
      [0.05, 0.015, [[0.5, 4.5, 0.05], [1.7, 5.3, 0.4], [2.7, 6.2, 0.5]]],
      [0.05, 0.015, [[0.08, 4.1, -0.1], [-1.1, 4.9, 0.3], [-2.2, 5.7, 0.4]]],
    ],
  },
  {
    x: 22.85,
    z: 2.6,
    thick: 1,
    twigs: 19,
    long: 1.95,
    bloom: true,
    limbs: [
      [0.16, 0.12, [[0, -0.1, 0], [-0.05, 1.2, 0], [-0.03, 2.5, 0], [0.14, 3.8, 0]]],
      [0.11, 0.03, [[0.14, 3.75, 0], [0.4, 5.2, 0.1], [0.9, 6.7, 0.2], [1.4, 8.4, 0.2]]],
      [0.08, 0.02, [[0.12, 3.7, 0], [-0.55, 4.9, -0.2], [-1.1, 6.4, -0.3], [-1.1, 8.1, -0.2]]],
      [0.06, 0.015, [[-0.35, 4.5, -0.1], [-1.8, 5.3, 0.3], [-3, 6.3, 0.4]]],
      [0.06, 0.015, [[0.35, 4.9, 0.1], [1.6, 5.6, 0.5], [2.7, 6.6, 0.6]]],
    ],
  },
  {
    x: 30.6,
    z: 2.98,
    slim: 0.2, // a guided walk stops right beside it
    thick: 1,
    knot: true,
    twigs: 12,
    long: 2,
    limbs: [
      [0.23, 0.18, [[0, -0.1, 0], [0.05, 1.1, 0], [0.04, 2, 0], [-0.17, 2.75, 0], [-0.24, 3.5, 0], [-0.21, 4.6, 0], [-0.32, 5.75, 0]]],
      [0.13, 0.03, [[-0.36, 5.6, 0], [-0.5, 6.1, 0.1], [-0.72, 7.4, 0.2], [-0.79, 8.7, 0.3], [-1.1, 10.2, 0.2]]],
      [0.14, 0.03, [[-0.28, 5.6, 0], [-0.14, 6.2, 0], [-0.03, 7.2, -0.2], [0.25, 8.6, -0.2], [0.75, 10.6, 0]]],
      [0.05, 0.02, [[-0.7, 7.6, 0.2], [-1.7, 8.3, 0.5], [-2.8, 8.7, 0.7]]],
      [0.05, 0.02, [[0.08, 7.8, -0.2], [1.3, 8.6, 0.3], [2.4, 9, 0.5]]],
    ],
  },
]
const bark = 0x3b312b
function tree(w, { x, z, thick, twigs, long, knot, bloom, limbs, slim = Math.max(0.28, 2 * limbs[0][0]) }, levels) {
  const { ALWAYS, MIDDLE, NEAR, FAR } = levels,
    s = w.spot(x, z)
  s.solid({ w: slim, d: slim, h: 2.5, name: 'tree' })
  if (w.kit.pen.dry) return
  s.quad([[-0.55, 0.014, 0.12], [0.55, 0.014, 0.12], [0.55, 0.014, -0.8], [-0.55, 0.014, -0.8]], 0x4d3e2f, { kind: 'plaster', level: MIDDLE })
  if (knot) {
    // The stump of a limb sawn off long ago, swollen and full of short shoots
    const swell = [[0.03, 1.45, 0, 0.18], [0.1, 1.85, 0.01, 0.21], [0.16, 2.1, 0.02, 0.24], [0.19, 2.27, 0.03, 0.23], [0.21, 2.38, 0.03, 0.15], [0.21, 2.42, 0.03, 0.02]]
    for (const [i, [a, b, c, r]] of swell.slice(1).entries()) s.limb(swell[i].slice(0, 3), [a, b, c], swell[i][3], r, { sides: 11, tone: bark })
    for (let i = 0; i < 70; i++) {
      const [turn, r, h] = [i * 2.4, 0.2 * Math.sqrt(noise(i)), 0.12 + 0.2 * noise(i + 50)],
        [c, d] = [Math.cos(turn) * r, Math.sin(turn) * r]
      s.limb([0.2 + c, 2.24, 0.03 + d], [0.21 + c * 1.7, 2.28 + h, 0.03 + d * 1.7], 0.011, 0.004, { sides: 3, tone: i % 3 ? bark : 0x5a4a3e, level: NEAR })
    }
  }
  for (const [i, [r, end, path]] of limbs.entries()) {
    const way = smooth(path, i < thick ? 4 : 2),
      n = way.length - 1
    // Each piece reaches a little into the next one, so that no gap opens at a bend.
    for (let j = 0; j < n; j++) s.limb(way[j], way[j + 1].map((v, k) => v + (v - way[j][k]) * 0.06), r + ((end - r) * j) / n, r + ((end - r) * (j + 1)) / n, { sides: i < thick ? 9 : 5, tone: bark, level: i > 3 ? MIDDLE : ALWAYS })
    if (i < thick) continue
    for (let k = 0; k < twigs; k++) twig(s, way, (k + 1) / twigs, x * 13 + i * 31 + k * 5.7, long, bloom, levels)
    // From far away pale clumps stand for the flowers.
    if (bloom) for (const [j, [a, y, b]] of path.slice(1).entries()) {
      const wide = 0.75 + 0.3 * noise(x + i * 3 + j),
        turn = noise(i * 7 + j * 3 + x) * 3,
        [c, d] = [Math.cos(turn) * wide, Math.sin(turn) * wide]
      s.leaves([[a - c, y - wide, b - d], [a + c, y - wide, b + d], [a + c, y + wide, b + d], [a - c, y + wide, b - d]], 0xffe3ea, 4 + (j % 2), FAR)
    }
  }
}
// More points on the way, so that a limb bends without edges.
function smooth(path, n) {
  return path.flatMap((b, i) => {
    if (!i) return [b]
    const a = path[i - 1],
      [o, c] = [path[i - 2] ?? a, path[i + 1] ?? b]
    return Array.from({ length: n }, (_, j) => {
      const t = (j + 1) / n
      return a.map((v, k) => v + 0.5 * t * (b[k] - o[k] + t * (2 * o[k] - 5 * v + 4 * b[k] - c[k] + t * (3 * (v - b[k]) + c[k] - o[k]))))
    })
  })
}
// A thin twig that turns upwards, with two side shoots. In blossom small pale flowers
// sit all along it.
function twig(s, path, share, seed, long, bloom, { MIDDLE, NEAR }) {
  const k = (j) => noise(seed + j * 1.9),
    t = (0.2 + 0.8 * share) * (path.length - 1),
    j = Math.min(path.length - 2, Math.floor(t)),
    root = path[j].map((v, i) => v + (path[j + 1][i] - v) * (t - j))
  // The angle by which one seed follows the other spreads the twigs around the limb.
  const a = seed * 2.4,
    l = long * (0.55 + 0.6 * k(2)) * (1.15 - 0.4 * share)
  const go = ([x, y, z], turn, length, rise) => {
    const flat = Math.sqrt(1 - rise * rise) * length
    return [x + Math.cos(a + turn) * flat, y + length * rise, z + Math.sin(a + turn) * flat * 0.8]
  }
  const b = go(root, 0, l * 0.4, 0.3 + 0.35 * k(4)),
    c = go(b, k(5) * 0.6 - 0.3, l * 0.35, 0.5 + 0.35 * k(6)),
    d = go(c, k(9) * 0.8 - 0.4, l * 0.3, 0.6 + 0.35 * k(10)),
    e = go(b, 0.9, l * 0.4, 0.3 + 0.5 * k(8)),
    f = go(c, -0.9, l * 0.35, 0.4 + 0.5 * k(7))
  for (const [p, q, r, top, level] of [[root, b, 0.02, 0.014, MIDDLE], [b, c, 0.014, 0.009, NEAR], [c, d, 0.009, 0.004, NEAR], [b, e, 0.01, 0.004, NEAR], [c, f, 0.008, 0.004, NEAR]]) s.limb(p, q, r, top, { sides: 3, tone: bark, level })
  if (!bloom) return
  for (const [h, [p, q, n]] of [[root, b, 5], [b, c, 9], [c, d, 10], [b, e, 9], [c, f, 9]].entries())
    for (let i = 0; i < n; i++) {
      const m = (g) => noise(seed * 3.1 + h * 17.3 + i * 2.7 + g * 0.61),
        r = 0.036 + 0.032 * m(1),
        [u, v] = [m(2) * 6.28, (m(3) - 0.5) * 2.4],
        at = p.map((o, g) => o + (q[g] - o) * ((i + 0.7) / n) + (m(4 + g) - 0.5) * 0.15)
      const [cu, su, cv, sv] = [Math.cos(u) * r, Math.sin(u) * r, Math.cos(v) * r, Math.sin(v)]
      const corner = (g, o) => [at[0] + cu * g - su * sv * o, at[1] + cv * o, at[2] + su * g + cu * sv * o]
      s.quad([corner(-1, -0.45), corner(0.45, -1), corner(1, 0.45), corner(-0.45, 1)], [0xe6d8d6, 0xd9c3c6, 0xeee6e1][i % 3], { level: NEAR })
    }
}
// Black cables run from the post to the house and to the tree. A spare coil hangs below the lamps.
function cables(w, { MIDDLE, NEAR }) {
  const post = [33.1, 5.6, 2.6]
  for (const [to, sag] of [[[34.2, 4.6, 0.09], 0.05], [[21.8, 5.5, 0.19], 0.5], [[21.8, 7.6, 0.19], 0.35], [[30.29, 5.4, 2.95], 0.12]]) string(w, post, to, sag, 8, MIDDLE)
  for (let i = 0; i < 9; i++) {
    const at = (j) => [33.1 + Math.sin(j * 0.7) * 0.3, 5.1 + Math.cos(j * 0.7) * 0.36, 2.76]
    w.limb(at(i), at(i + 1), 0.025, 0.025, { sides: 3, tone: 'iron', kind: 'paint', level: NEAR })
  }
}
const hang = (a, b, sag, t) => a.map((v, i) => v + (b[i] - v) * t - (i === 1 ? 4 * sag * t * (1 - t) : 0))
function string(w, a, b, sag, n, level) {
  for (let i = 0; i < n; i++) w.limb(hang(a, b, sag, i / n), hang(a, b, sag, (i + 1) / n), 0.012, 0.012, { sides: 3, tone: 'iron', kind: 'paint', level })
}
// Light bulbs from tree to tree, as far as the glass porch.
function bulbs(w, { MIDDLE, NEAR }) {
  for (const [a, b, n] of [[[0.2, 3.95, 0.3], [2.1, 4.1, 2.55], 5], [[2.1, 4.1, 2.55], [7.1, 4.15, 2.55], 12], [[7.1, 4.15, 2.55], [11.3, 4.35, 0.3], 10], [[11.3, 4.35, 0.3], [16.4, 3.7, 2.5], 12]]) {
    string(w, a, b, 0.25, 6, MIDDLE)
    for (let i = 0; i < n; i++) {
      const [x, y, z] = hang(a, b, 0.25, (i + 0.5) / n)
      w.post({ x, z, y: y - 0.17, r: 0.02, top: 0.045, h: 0.08, sides: 4, tone: 0xffcf74, kind: 'glow', level: MIDDLE })
      w.post({ x, z, y: y - 0.09, r: 0.045, top: 0.015, h: 0.08, sides: 4, tone: 0xffcf74, kind: 'glow', level: NEAR })
    }
  }
}
