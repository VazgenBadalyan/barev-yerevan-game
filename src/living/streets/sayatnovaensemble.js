// Sayat-Nova 3, 5 and 7, one group of the 1940s in plum coloured tuff: a high middle
// house with ten blind arches over two floors and pairs of round windows under the roof,
// a lower wing on each side with a row of small arched windows above the cornice, and at
// Teryan Street a corner with open loggias.
//
// Seen in photos on Wikimedia Commons: Sayat-Nova 3-7 buildings 02 and 03 (Armenian World,
// 30 September 2025), Yerevan Sayat-Nova 3-7 1, 2, 3 (Beko, 2013), Sayat Nova Avenue
// (Yerevan) 01, 11, 18 (23artashes, 2019). Heights are measured in the photo of 2013 along
// the right edge of the middle house, with the 15.4 m of the map for the cornice of the wings.
// Guesses: the third face of the corner on Teryan Street repeats the first one, number 3
// carries on the rhythm of number 7, goods in the windows.
const west = 820116223, // number 3
  middle = 820116224, // number 5
  corner = 493510221 // number 7

export const takes = [[west, 0], [middle, 0], [corner, 0, 1, 2]]
export const places = [
  { name: 'Sayat-Nova 5, bays 1 to 5', wall: [middle, 0], part: arcade, from: 0, to: 5 },
  { name: 'Sayat-Nova 5, bays 6 to 10', wall: [middle, 0], part: arcade, from: 5, to: 10 },
  { name: 'Sayat-Nova 3', wall: [west, 0], part: wing, bays: 6, flip: true },
  { name: 'Sayat-Nova 7, avenue', wall: [corner, 0], part: wing, bays: 7, tower: 5.4 },
  { name: 'Sayat-Nova 7, corner', wall: [corner, 1], part: chamfer },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const stone = 0x8c7369,
  cut = 0x7f675d, // sills, rings, cornices
  dark = 0x5d5955, // basalt of the foot and the door arches
  pale = 0xe9e6df,
  brown = 0x6d4a34,
  yolk = 0xd8bd78 // plaster inside the loggias
const belt = 8.45, // moulding between the second and the third floor
  roofline = 15.4
const frames = [pale, brown, pale, 'white', pale, brown, 0x9a6a3a]

// ---- Pieces both houses use ----

// A round column that stands half in the wall.
function shaft(w, x, y, h, r, z = 0) {
  const n = 5,
    p = (i, v) => {
      const a = (-0.5 + i / n) * Math.PI
      return [x + Math.sin(a) * r, v, z + Math.cos(a) * r]
    }
  for (let i = 0; i < n; i++) w.quad([p(i, y), p(i + 1, y), p(i + 1, y + h), p(i, y + h)], cut, { kind: 'ashlar', course: 0.62 })
}
// A carved arch that stands out from the wall.
function carved(w, x, y, r, t, out, tone = cut) {
  const n = 14,
    p = (i, k, z) => {
      const a = Math.PI * (1 - i / n)
      return [x + Math.cos(a) * k, y + Math.sin(a) * k, z]
    }
  for (let i = 0; i < n; i++) {
    w.quad([p(i, r, out), p(i + 1, r, out), p(i + 1, r + t, out), p(i, r + t, out)], tone, { kind: 'carved', uv: [[i / 4, 0], [(i + 1) / 4, 0], [(i + 1) / 4, 0.98], [i / 4, 0.98]] })
    w.quad([p(i, r + t, 0), p(i, r + t, out), p(i + 1, r + t, out), p(i + 1, r + t, 0)], tone, { level: w.kit.levels.MIDDLE })
    w.quad([p(i, r, out), p(i, r, 0), p(i + 1, r, 0), p(i + 1, r, out)], tone, { level: w.kit.levels.MIDDLE, shade: 0.75 })
  }
}
// Stone balusters between two rails, flat before a window.
function rail(w, x, y, wide, z, h = 0.78) {
  const { MIDDLE, NEAR } = w.kit.levels
  w.box({ x, y: y + h - 0.13, z: z - 0.1, w: wide, h: 0.13, d: 0.22, tone: cut })
  w.box({ x, y, z: z - 0.09, w: wide, h: 0.12, d: 0.2, tone: cut, faces: 'ft', level: MIDDLE })
  const n = Math.round(wide / 0.25)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n - 0.5) * wide
    w.post({ x: u, y: y + 0.12, z, r: 0.05, top: 0.085, h: 0.24, tone: cut, sides: 4, level: MIDDLE })
    w.post({ x: u, y: y + 0.36, z, r: 0.085, top: 0.045, h: h - 0.49, tone: cut, sides: 4, level: NEAR })
  }
}
// A balcony with a plain stone front on two brackets.
function pulpit(w, x, y, wide = 2.5, deep = 0.85) {
  const { MIDDLE, NEAR } = w.kit.levels
  w.box({ x, y: y - 0.16, w: wide + 0.14, h: 0.18, d: deep + 0.08, tone: cut, faces: 'flrtb' })
  for (const s of [-1, 1]) {
    w.box({ x: x + s * wide * 0.36, y: y - 0.44, w: 0.3, h: 0.28, d: deep * 0.72, tone: cut, faces: 'flrb', level: MIDDLE })
    w.box({ x: x + s * wide * 0.36, y: y - 0.68, w: 0.3, h: 0.24, d: deep * 0.36, tone: cut, faces: 'flrb', level: MIDDLE })
    w.box({ x: x + s * (wide / 2 - 0.07), y, w: 0.14, h: 0.86, d: deep - 0.1, tone: stone, faces: 'lrt' })
  }
  w.box({ x, y, z: deep - 0.14, w: wide, h: 0.86, d: 0.14, tone: stone, faces: 'fklr' })
  w.box({ x, y: y + 0.86, z: deep - 0.2, w: wide + 0.1, h: 0.1, d: 0.26, tone: cut, faces: 'fktb', level: MIDDLE })
  w.sheet(x, y + 0.16, deep + 0.012, wide - 0.5, 0.52, cut, NEAR, 'plaster')
}
// Moulding, a row of brackets, a wide slab. y is the upper edge.
function eaves(w, y, h, out, from, to, more = [0, 0]) {
  const { MIDDLE } = w.kit.levels
  const slab = (k) => ({ x: (from - more[0] * k + to + more[1] * k) / 2, w: to - from + (more[0] + more[1]) * k })
  w.box({ ...slab(0.24), y: y - h, h: h * 0.32, d: out * 0.24, tone: cut, faces: 'flrb' })
  w.box({ ...slab(1), y: y - h * 0.34, h: h * 0.34, d: out, tone: cut, faces: 'flrtb' })
  const n = Math.round((to - from) / 0.56)
  for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: y - h * 0.7, w: 0.26, h: h * 0.36, d: out * 0.78, tone: cut, faces: 'flrb', level: MIDDLE })
}
// A shop door or window with a round head in a ring of basalt.
function gate(w, x, wide, top, o = {}) {
  const lo = w.grade(x, 0.5),
    { door = false, goods = 'office', frame = 'iron', grille = false, ring = dark } = o
  if (door) w.door({ x, w: wide, h: top - lo - 0.02, y: lo + 0.02, style: 'glass', arch: true, frame, goods, depth: 0.32 })
  else w.window({ x, y: lo + 1.05, w: wide, h: top - lo - 1.05, arch: true, panes: 'cross', frame, sill: ring, goods, depth: 0.28, grille })
  carvedPlain(w, x, top - wide / 2, wide / 2, 0.32, 0.12, ring)
  for (const s of [-1, 1]) w.box({ x: x + s * (wide / 2 + 0.16), y: lo - 0.2, w: 0.32, h: top - wide / 2 - lo + 0.2, d: 0.12, tone: ring, kind: 'ashlar', course: 0.45, faces: 'flr' })
}
function carvedPlain(w, x, y, r, t, out, tone) {
  w.ring({ x, y, r, t, out, tone })
  const n = 12,
    p = (i, k, z) => {
      const a = Math.PI * (1 - i / n)
      return [x + Math.cos(a) * k, y + Math.sin(a) * k, z]
    }
  for (let i = 0; i < n; i++) {
    w.quad([p(i, r + t, 0), p(i, r + t, out), p(i + 1, r + t, out), p(i + 1, r + t, 0)], tone, { level: w.kit.levels.MIDDLE })
    w.quad([p(i, r, out), p(i, r, 0), p(i + 1, r, 0), p(i + 1, r, out)], tone, { level: w.kit.levels.MIDDLE, shade: 0.75 })
  }
}
// A wide portal under a straight lintel on two brackets.
function portal(w, x, wide, h, o) {
  w.display({ x, w: wide, y: 0.12, h, frame: 'iron', bays: 3, transom: 0.7, room: 2.6, ...o })
  const y = w.grade(x, 0.5) + 0.12 + h
  w.box({ x, y: y + 0.12, w: wide + 0.9, h: 0.26, d: 0.16, tone: 0x8d8880, faces: 'flrtb', level: w.kit.levels.MIDDLE })
  w.box({ x, y: y + 0.38, w: wide + 1.2, h: 0.2, d: 0.42, tone: 0x8d8880, faces: 'flrtb' })
}

// ---- The middle house ----
function arcade(w, kit, { from: a, to: b }) {
  const { MIDDLE } = kit.levels,
    n = 10,
    p = w.length / n,
    H = 19.6,
    from = a * p,
    to = b * p,
    R = p / 2 - 0.72, // half the opening between two pairs of columns
    foot = belt + 0.28,
    cap = 12.95, // upper edge of the capitals, where the arches spring
    deep = 0.34
  w.stone({ tone: stone, course: 0.36, from, to, top: Math.max(H, w.height) })
  w.plinth({ tone: dark, top: 1.45, course: 0.42, out: 0.1, from, to })
  // The wall behind the arches, a third of a metre further in.
  const back = kit.line(...[from, to].map((x) => [w.at(x, -deep).x, w.at(x, -deep).z]), H)
  back.Y = w.Y
  back.stone({ tone: stone, course: 0.36, bottom: foot - 0.1, top: cap + R + 0.05 })
  for (let i = a; i < b; i++) {
    const x = (i + 0.5) * p,
      u = x - from,
      frame = frames[(i * 3) % 7]
    w.hole({ x, y: foot, w: 2 * R, h: cap + R - foot, depth: deep, arch: R })
    back.window({ x: u, y: foot + 0.3, w: 1.55, h: 2.3, frame, sill: null, seed: i })
    back.window({ x: u, y: 12.05, w: 1.95, h: 2.02, arch: true, panes: i > 2 && i < 5 ? 'cross' : 'two', frame: frames[(i * 2) % 3 ? 0 : 3], sill: cut, seed: i + 20 })
    rail(w, x, foot + 0.04, 2 * R - 0.04, 0)
    carved(w, x, cap, R, 0.4, 0.15)
    // Two small round windows under the roof.
    for (const s of [-1, 1]) w.window({ x: x + s * 0.56, y: 15.6, w: 0.8, h: 1.7, arch: true, panes: 'one', frame: frames[(i * 5 + 1) % 7], sill: null, seed: i * 2 + s + 40, depth: 0.24 })
    w.box({ x, y: 15.5, w: 2.15, h: 0.1, d: 0.1, tone: cut, level: MIDDLE })
    // Second floor: single windows, some with a stone balcony.
    const deck = [1, 3, 6, 8].includes(i)
    w.window({ x, y: deck ? 5 : 5.3, w: 1.5, h: deck ? 2.3 : 2, frame: frames[(i * 4 + 2) % 7], sill: deck ? null : cut, seed: i + 60 })
    if (deck) pulpit(w, x, 4.92)
    if (i > 7) w.awning({ x, y: 7.95, w: 2, out: 0.95, drop: 0.55, tone: 0x5d5148, style: 'round' })
    if ([0, 5, 8].includes(i)) w.aircon({ x: x + 1.55, y: 5.65 })
    if (i === 5) w.aircon({ x: x + 1.35, y: 16.4 })
    // Ground floor.
    if (i === 2) portal(w, x, 2.5, 2.75, { goods: 'clothes' })
    else if (i === 7) portal(w, x, 2.3, 2.75, { goods: 'office' })
    else if (i === 1 || i === 8) gate(w, x, 1.55, 3.5, { door: true, goods: i === 8 ? 'bar' : 'lobby' })
    else gate(w, x, 1.45, 3.45, { goods: i === 9 ? 'bar' : 'office', grille: i < 5 && i !== 4 })
  }
  // Pairs of columns, a single one at each end, under carved capitals.
  for (let i = a; i <= b; i++) {
    const x = i * p,
      end = i === 0 || i === n
    if (!end && i === b) continue // the next place draws it
    if (!end && i === a && a > 0) half(w, x)
    else if (!end) half(w, x)
    else {
      const u = i ? w.length - 0.36 : 0.36
      shaft(w, u, foot + 0.18, cap - 0.9 - foot - 0.18, 0.31)
      capital(w, u, 0.72)
    }
  }
  function half(w, x) {
    for (const s of [-1, 1]) shaft(w, x + s * 0.35, foot + 0.18, cap - 0.9 - foot - 0.18, 0.31)
    capital(w, x, 1.46)
  }
  function capital(w, x, wide) {
    w.box({ x, y: foot, w: wide, h: 0.18, d: 0.4, tone: cut, level: MIDDLE })
    w.box({ x, y: cap - 0.9, w: wide, h: 0.12, d: 0.38, tone: cut, faces: 'flrtb', level: MIDDLE })
    w.box({ x, y: cap - 0.78, w: wide, h: 0.6, d: 0.36, tone: cut, faces: 'lr' })
    w.quad([[x - wide / 2, cap - 0.78, 0.36], [x + wide / 2, cap - 0.78, 0.36], [x + wide / 2, cap - 0.18, 0.36], [x - wide / 2, cap - 0.18, 0.36]], cut, { kind: 'carved', uv: [[0, 2], [wide / 1.5, 2], [wide / 1.5, 2.98], [0, 2.98]] })
    w.box({ x, y: cap - 0.18, w: wide + 0.1, h: 0.18, d: 0.44, tone: cut, faces: 'flrtb' })
  }
  w.box({ x: (from + to) / 2, y: belt - 0.12, w: to - from, h: 0.16, d: 0.18, tone: cut, faces: 'flrb', level: MIDDLE })
  w.box({ x: (from + to) / 2, y: belt + 0.04, w: to - from, h: 0.24, d: 0.42, tone: cut, faces: 'flrtb' })
  eaves(w, H, 1.45, 0.95, from, to, [a ? 0 : 0.35, b < n ? 0 : 0.35])
  if (!a) {
    w.sign({ x: 1.7 * p + 0.35, y: 3.9, w: 2.4, h: 0.4, text: 'ԽԱՆՈՒԹ', style: 'letters', fg: '#d8cfc2' })
    // The light roof of the flat on top.
    w.box({ x: 14.6, y: H, z: -4.4, w: 13.5, h: 0.95, d: 3.4, tone: 0xc9cbc8, kind: 'metal', faces: 'flrt' })
    w.pipe({ x: 0.14, from: 0.4, to: 18, tone: 0x8f8b86 })
  } else {
    w.sign({ x: 8.62 * p + 1.4, y: 3.72, w: 2.6, h: 0.46, text: 'ՅԱՆԿԻ ՓԱԲ', bg: 0x3a2a20, fg: '#e9d9b8' })
    w.pipe({ x: w.length - 0.14, from: 0.4, to: 18, tone: 0x8f8b86 })
  }
}

// ---- The wings ----
function wing(w, kit, { bays, flip = false, tower = 0 }) {
  const { MIDDLE } = kit.levels,
    L = w.length,
    top = Math.max(17, w.height),
    end = L - tower,
    p = end / bays
  w.stone({ tone: stone, course: 0.36, top })
  w.plinth({ tone: dark, top: 0.95, course: 0.42, out: 0.1, to: end })
  for (let i = 0; i < bays; i++) {
    const x = (i + 0.5) * p,
      j = flip ? bays - 1 - i : i,
      frame = frames[(j * 3 + 1) % 7]
    // Fourth floor, round heads: a balcony, a niche with balusters, a balcony.
    const niche = j === 3,
      deck = j === 1 || j === 5
    if (niche) {
      w.hole({ x, y: 11.55, w: 2.5, h: 3, depth: 0.42, arch: 1.25 })
      const b = kit.line(...[-1.3, 1.3].map((u) => [w.at(x + u, -0.42).x, w.at(x + u, -0.42).z]), top)
      b.Y = w.Y
      b.stone({ tone: stone, course: 0.36, bottom: 11.4, top: 14.6 })
      b.window({ x: 1.3, y: 11.7, w: 1.4, h: 2.2, arch: true, frame: 0xb99a52, sill: null, seed: j })
      carved(w, x, 13.3, 1.25, 0.24, 0.1)
      rail(w, x, 11.58, 2.46, 0)
      w.box({ x, y: 11.4, w: 2.8, h: 0.18, d: 0.2, tone: cut, faces: 'flrtb', level: MIDDLE })
    } else w.window({ x, y: 11.75, w: 1.28, h: 1.95, arch: true, frame, sill: deck ? null : cut, seed: j })
    if (deck) {
      if (j === 1) pulpit(w, x, 11.5, 2.2, 0.75)
      else w.balcony({ x, y: 11.5, w: 2.2, out: 0.8, h: 0.9, style: 'stone', tone: cut })
    }
    // Third floor.
    const low = j === 1 || j === 5
    w.window({ x, y: low ? 8.8 : 9.3, w: 1.35, h: low ? 2.35 : 1.85, frame: frames[(j * 2 + 3) % 7], sill: low ? null : cut, seed: j + 10 })
    if (low) rail(w, x, 8.75, 1.34, -0.06, 0.72)
    if (niche) rail(w, x, 8.75, 2.4, 0.12, 0.72)
    // Second floor.
    const step = j === 1 || j === 5
    w.window({ x, y: step ? 5.05 : 5.4, w: 1.38, h: step ? 2.25 : 1.9, frame: frames[(j * 5) % 7], sill: step ? null : cut, seed: j + 20, grille: j === 6 })
    if (step) pulpit(w, x, 4.95, 2.4, 0.8)
    if (j === 6) w.awning({ x, y: 7.75, w: 1.9, out: 0.6, drop: 0.5, tone: 0x86202a })
    if ([0, 1, 4].includes(j)) w.aircon({ x: x + p * 0.42, y: 12.3 })
    if (j === 3 || j === 0) w.aircon({ x: x + p * 0.44, y: 9.6 })
    if (j === 1 || j === 5) w.aircon({ x: x - p * 0.4, y: 6.1 })
    // Ground floor.
    if (j === 3) {
      w.door({ x, w: 1.7, h: 2.5, style: 'wood', leaves: 2, fanlight: 0.4, surround: dark })
      const y = w.grade(x, 0.5) + 2.95
      w.box({ x, y, w: 3, h: 0.24, d: 0.36, tone: dark, faces: 'flrtb' })
      w.box({ x, y: y - 0.18, w: 2.6, h: 0.18, d: 0.18, tone: dark, faces: 'flrb', level: MIDDLE })
    } else if (j === 2) {
      gate(w, x, 1.55, 3.3, { door: true, goods: 'salon' })
      w.awning({ x, y: 3.7, w: 2.1, out: 1.1, drop: 0.95, tone: 0xb8b2a4, style: 'round' })
    } else gate(w, x, 1.5, 3.3, { door: j === 1 || j === 5 || j === 6, goods: ['clothes', 'jewellery', 'salon', 'lobby', 'office', 'jewellery', 'jewellery'][j] })
    // Attic: groups of four small arched windows above the cornice.
    for (let k = 0; k < 3; k++) {
      const u = (i + (k + 0.5) / 3) * p
      if ((i * 3 + k) % 5 < 4) w.window({ x: u, y: 15.62, w: 0.72, h: 0.98, arch: true, panes: 'one', frame: Math.floor((i * 3 + k) / 5) % 2 ? 0xa98d4e : pale, sill: null, seed: i * 3 + k + 40, depth: 0.14 })
    }
  }
  w.box({ x: end / 2, y: belt - 0.1, w: end, h: 0.14, d: 0.14, tone: cut, faces: 'flrb', level: MIDDLE })
  w.box({ x: end / 2, y: belt + 0.04, w: end, h: 0.2, d: 0.28, tone: cut, faces: 'flrtb' })
  eaves(w, roofline, 0.95, 0.62, 0, end)
  w.box({ x: end / 2, y: top - 0.14, w: end, h: 0.16, d: 0.3, tone: 0x8f8780, kind: 'metal', faces: 'flrtb', level: MIDDLE })
  if (!tower) return
  // In the real street the jeweller sits in the last bays before the corner.
  w.sign({ x: 5.5 * p + 0.6, y: 3.75, w: 2.8, h: 0.42, text: 'ԶԱՐԴ ԷԼԻՏ', style: 'letters', fg: '#d9b77a' })
  w.pipe({ x: end - 0.1, from: 0.5, to: 14.6, tone: 0x8f8b86 })
  loggia(w, kit, end, L, 0)
}
function chamfer(w, kit) {
  w.stone({ tone: stone, course: 0.36, top: Math.max(17, w.height) })
  loggia(w, kit, 0, w.length, 1)
  const side = kit.wall(corner, 2)
  side.stone({ tone: stone, course: 0.36, top: Math.max(17, side.height) })
  loggia(side, kit, 0, side.length, 2)
}
// One face of the corner: a big arch below, a window with a red awning, an open loggia
// of two floors under a round arch.
function loggia(w, kit, from, to, face) {
  const { MIDDLE } = kit.levels,
    m = (from + to) / 2,
    R = 1.28,
    foot = belt + 0.3,
    cap = 12.75,
    floor = 11.1,
    deep = 1.7,
    top = Math.max(17, w.height)
  w.plinth({ tone: dark, top: 0.75, course: 0.42, out: 0.12, from, to })
  // Ground floor.
  gate(w, m, 1.9, 3.35, { door: face === 1, goods: 'bank', frame: 0xdfe4e2 })
  w.window({ x: m, y: 5.45, w: 1.5, h: 1.75, panes: 'three', frame: 'iron', sill: cut, grille: true, seed: face })
  w.awning({ x: m, y: 7.75, w: 2, out: 0.6, drop: 0.5, tone: 0x86202a })
  w.box({ x: m, y: 4.95, w: 1.8, h: 0.12, d: 0.12, tone: cut, level: MIDDLE })
  // The opening and the yellow room behind it.
  w.hole({ x: m, y: foot, w: 2 * R, h: cap + R - foot, depth: deep, arch: R, tone: yolk })
  if (!kit.pen.dry) {
    const wall = (x, y, wide, h) => w.sheet(x, y, -deep, wide, h, yolk, undefined, 'plaster')
    // Doors and windows stand on the back wall, so it needs no openings.
    wall(m, foot, 2 * R, cap + R - foot)
    for (const [y, h] of [[foot + 0.05, 2.05], [floor + 0.06, 2.1]]) {
      const x = m + (face === 1 ? -0.25 : 0.3)
      w.glass(x, y, -deep + 0.05, 1.3, h, { seed: y + face })
      for (const s of [-1, 0, 1]) w.box({ x: x + s * 0.64, y, z: -deep, w: 0.07, h, d: 0.09, tone: pale, faces: 'flr', level: MIDDLE })
      w.box({ x, y: y + h, z: -deep, w: 1.36, h: 0.08, d: 0.09, tone: pale, faces: 'fb', level: MIDDLE })
    }
    w.box({ x: m, y: floor - 0.24, z: -deep, w: 2 * R, h: 0.24, d: deep - 0.12, tone: 0xcdb98a, kind: 'plaster', faces: 'fbt' })
  }
  // Below a planted parapet, above a thin iron railing.
  rail(w, m, foot, 2 * R - 0.02, -0.02, 0.62)
  w.box({ x: m, y: foot + 0.62, z: -0.2, w: 2 * R, h: 0.12, d: 0.34, tone: 0x7a4a3a, faces: 'flrt', level: MIDDLE })
  if (!kit.pen.dry)
    for (let i = 0; i < 5; i++) {
      const x = m + (i / 4 - 0.5) * 2.2
      w.leaves([[x - 0.34, foot + 0.6, 0.06], [x + 0.34, foot + 0.6, 0.1], [x + 0.34, foot + 1.12, 0.12], [x - 0.34, foot + 1.12, 0.04]], 0x5d7f3a, 'twigs', MIDDLE)
    }
  w.box({ x: m, y: floor + 0.92, z: -0.2, w: 2 * R, h: 0.05, d: 0.05, tone: 'iron', level: MIDDLE })
  for (let i = 1; i < 16; i++) w.box({ x: m + (i / 16 - 0.5) * 2 * R, y: floor, z: -0.19, w: 0.022, h: 0.92, d: 0.022, tone: 'iron', faces: 'flr', level: kit.levels.NEAR })
  carved(w, m, cap, R, 0.34, 0.16)
  // Columns at the opening, piers at the corners, a carved belt over both.
  for (const s of [-1, 1]) {
    const x = m + s * (R + 0.3),
      half = (to - from) / 2 - R
    shaft(w, x, foot, cap - 0.8 - foot, 0.27)
    w.box({ x: m + s * (R + half / 2), y: cap - 0.8, w: half, h: 0.12, d: 0.34, tone: cut, faces: 'flrtb', level: MIDDLE })
    const l = m + s * (R + half / 2) - half / 2,
      r = l + half
    w.quad([[l, cap - 0.68, 0.31], [r, cap - 0.68, 0.31], [r, cap - 0.14, 0.31], [l, cap - 0.14, 0.31]], cut, { kind: 'carved', uv: [[0, 2], [half / 1.4, 2], [half / 1.4, 2.98], [0, 2.98]] })
    w.box({ x: m + s * (R + half / 2), y: cap - 0.68, w: half, h: 0.54, d: 0.31, tone: cut, faces: 'lr', level: MIDDLE })
    w.box({ x: m + s * (R + half / 2), y: cap - 0.14, w: half, h: 0.14, d: 0.38, tone: cut, faces: 'flrtb' })
  }
  w.box({ x: m, y: belt - 0.1, w: to - from + 0.14, h: 0.14, d: 0.16, tone: cut, faces: 'flrb', level: MIDDLE })
  w.box({ x: m, y: belt + 0.04, w: to - from + 0.2, h: 0.22, d: 0.34, tone: cut, faces: 'flrtb' })
  eaves(w, 16.05, 1.15, 0.78, from, to, [face ? 0.38 : 0.05, face < 2 ? 0.38 : 0.05])
  // The glazed flat on the roof of the corner.
  w.sheet(m, 16.05, 0.012, to - from, top - 16.05, 0x6f625a, undefined, 'plaster')
  for (let i = 0; i < 4; i++) w.sheet(from + ((i + 0.5) * (to - from)) / 4, 16.2, 0.03, (to - from) / 4 - 0.18, top - 16.42, 0x76858b, MIDDLE, 'metal')
}
