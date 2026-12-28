// Abovyan 3, the house of the AOKS (Armenian Society for Friendship and Cultural
// Relations), a merchant's house of nearly black tuff with two domed corner bays.
//
// Measured in a photo of the whole front (December 2021) with a camera fitted to it,
// good to about 0.2 m. The real street falls by 0.7 m towards the left, the game is
// flat: the heights are those above the lower end, so the door lies a little deeper in
// the plinth than the real one. The details come from close photos of 2015 to 2021.
// "guess" marks what no photo shows.
import { noise } from '../kit.js'

const house = 473409346

// The front. The sides stand close to the neighbours: the photos show the first metres of
// both, dark stone without shops. Further back they are a guess.
export const takes = [[house, 0, 1, 2]]
// The ordinary trees and lamps at the kerb make room for those in the photo.
export const clear = [{ from: [-5942.9, 3435.6], to: [-5924.3, 3415.3], width: 7 }]
export const places = [
  { name: 'Abovyan 3, seven axes in the middle', wall: [house, 1], part: 'middle' },
  { name: 'Abovyan 3, left bay', wall: [house, 1], part: 'left' },
  { name: 'Abovyan 3, right bay with the door', wall: [house, 1], part: 'right' },
  { name: 'Abovyan 3, pavement', wall: [house, 1], part: 'pavement' },
  { name: 'Abovyan 3, side to the alley', wall: [house, 0], part: 'alleySide' },
  { name: 'Abovyan 3, side to number 3/2', wall: [house, 2], part: 'plainSide' },
]
export function build(at, place, kit) {
  parts[place.part](at, kit)
}

const tuff = 0x55524b // the stone of the walls
const trim = 0x605b53 // mouldings, a little worn and paler
const shade = 0x4a4741 // around raised fields, behind columns
const cut = 0x2d2a26 // grooves
const carving = 0x7c766c // carved fields, the picture makes them darker
const foot = 0x86888c // the grey blocks of the plinth
const slab = 0x84878d // the stone of the balconies, bluish
const wood = 0xe6c3ae // window frames, pink beige
const pale = 0xe8dfd6 // the round frames, nearly white
const tin = 0x8c7d74 // the scales of the domes
const ridge = 0x7d6a5c // its rounded edges
const star = 0xa39482 // the frames of its small windows
const mast = 0xb39c80

// Heights above the pavement
const level = { plinth: 1.02, sill: 1.95, belt: 4.72, ledge: 5.42, upper: 6.31, frieze: 9.72, top: 10.66, bay: 12 }
const bay = { w: 5.4, out: 1.35, deep: 4.2, eaves: 0.58 } // front, step before the wall, side of the tower, cornice
const middle = 12.95
const axes = [-6.66, -4.49, -2.32, 0, 2.32, 4.49, 6.66].map((x) => middle + x)
const pair = [-1, 1]

// ---- Pieces ----
// The front half of a round post, for columns that stand at a wall.
function half(w, { x, y, z = 0, r, top = r, h, tone = tuff, sides = 4, level }) {
  const p = (i, q, v) => {
    const a = Math.PI * (i / sides - 0.5)
    return [x + Math.sin(a) * q, y + v, z + Math.cos(a) * q]
  }
  for (let i = 0; i < sides; i++) w.quad([p(i, r, 0), p(i + 1, r, 0), p(i + 1, top, h), p(i, top, h)], tone, { kind: 'plaster', level })
}
function column(w, x, y, h, z, { MIDDLE, NEAR }, r = 0.075) {
  half(w, { x, y: y + 0.12, z, r, h: h - 0.32, level: MIDDLE })
  half(w, { x, y, z, r: r * 1.45, top: r * 1.1, h: 0.12, level: NEAR })
  half(w, { x, y: y + h - 0.2, z, r, top: r * 1.6, h: 0.13, sides: 3, tone: trim, level: NEAR })
  w.box({ x, y: y + h - 0.07, z, w: r * 3.2, h: 0.07, d: r * 1.7, tone: trim, faces: 'flrb', level: NEAR })
}
// Three round ribs in a groove. They run over all pillars of the house.
function ribs(w, x, width, ys, z, { MIDDLE, NEAR }) {
  for (const y of ys) {
    w.sheet(x, y - 0.1, z + 0.012, width, 0.2, shade, MIDDLE)
    for (const v of [-0.088, -0.024, 0.04]) w.box({ x, y: y + v, z, w: width - 0.03, h: 0.048, d: 0.05, tone: trim, faces: 'flrtb', level: NEAR })
  }
}
// A run of moulding: a list of [lower edge, height, how far out].
function run(w, from, to, steps, z, level, tone = trim, sides = '') {
  for (const [y, h, out] of steps) {
    const l = from - (sides.includes('l') ? out : 0),
      r = to + (sides.includes('r') ? out : 0)
    w.box({ x: (l + r) / 2, y, z, w: r - l, h, d: out, tone, kind: 'plaster', faces: 'ftb' + sides, level })
  }
}
// Carved stone in one to four rows. row: 0 braid, 1 flower, 2 vine, 3 fan
function carved(w, x, y, z, width, h, row, { rows = 1, upright = false, tone = carving, level } = {}) {
  const long = upright ? h : width,
    t = (upright ? width : h) / rows,
    n = row === 1 ? Math.round(long / t) / 6 : Math.max(1, Math.round(long / t / 2) / 2)
  // Without the plain edge that three of the four rows have below them
  const [lo, hi] = [row + (row < 3 ? 0.17 : 0.001), row + 0.999]
  const uv = upright ? [[0, lo], [0, hi], [n, hi], [n, lo]] : [[0, lo], [n, lo], [n, hi], [0, hi]]
  for (let i = 0; i < rows; i++) {
    const [l, b, u, v] = upright ? [x - width / 2 + i * t, y, t, h] : [x - width / 2, y + i * t, width, t]
    w.quad([[l, b, z], [l + u, b, z], [l + u, b + v, z], [l, b + v, z]], tone, { kind: 'carved', level, uv })
  }
}
// A raised field with a dark line around it.
function field(w, x, y, z, width, h, { MIDDLE, NEAR }) {
  w.sheet(x, y, z + 0.012, width, h, shade, MIDDLE)
  w.box({ x, y: y + 0.05, z, w: width - 0.1, h: h - 0.1, d: 0.05, tone: trim, faces: 'flrtb', level: NEAR })
}
// The long six-sided stone on the foot of a pillar.
function lozenge(w, x, y, z, { NEAR }, a = 0.2) {
  const p = [[x - a, y, z], [x - a * 0.5, y - 0.1, z], [x + a * 0.5, y - 0.1, z], [x + a, y, z], [x + a * 0.5, y + 0.1, z], [x - a * 0.5, y + 0.1, z]]
  const q = p.map(([u, v]) => [x + (u - x) * 0.72, y + (v - y) * 0.6, z + 0.05])
  for (let i = 0; i < 6; i++) w.quad([p[i], p[(i + 1) % 6], q[(i + 1) % 6], q[i]], i > 0 && i < 4 ? shade : trim, { level: NEAR })
  for (const [i, j, k, l] of [[0, 1, 2, 3], [0, 3, 4, 5]]) w.quad([q[i], q[j], q[k], q[l]], trim, { level: NEAR })
}
// The melon-shaped stone balls under the cornice.
function ball(w, x, y, z, r, { NEAR, MIDDLE }) {
  const big = r > 0.1,
    rings = big ? [[-1, 0.2], [-0.6, 0.78], [0, 1], [0.6, 0.78], [0.9, 0.25]] : [[-1, 0.25], [-0.2, 1], [0.9, 0.2]]
  for (let i = 1; i < rings.length; i++) {
    const [[lo, q], [hi, top]] = [rings[i - 1], rings[i]]
    half(w, { x, y: y + lo * r, z, r: q * r, top: top * r, h: (hi - lo) * r, sides: big ? 5 : 4, tone: trim, level: big ? MIDDLE : NEAR })
  }
}
// A turned shape from rings: height, radius.
function turned(w, x, y, z, rings, o) {
  for (let i = 1; i < rings.length; i++) {
    const [[lo, r], [hi, top]] = [rings[i - 1], rings[i]]
    w.post({ x, y: y + lo, z, r, top, h: hi - lo, ...o })
  }
}
// A stone bracket that ends in a small hanging drop.
function bracket(w, x, y, z, d, { MIDDLE, NEAR }) {
  w.box({ x, y, z, w: 0.17, h: 0.2, d, tone: trim, faces: 'flrb', level: MIDDLE })
  turned(w, x, y - 0.19, z + d - 0.1, [[0, 0.012], [0.09, 0.05], [0.19, 0.085]], { sides: 5, tone: trim, level: NEAR })
  w.box({ x, y: y - 0.34, z, w: 0.08, h: 0.3, d: 0.05, tone: trim, faces: 'flr', level: NEAR })
}
// The cornice of the house with the row of pointed stone tabs that hangs from it.
function eaves(w, from, to, y, out, z, { ALWAYS, MIDDLE }, sides = '') {
  const l = (d) => from - (sides.includes('l') ? d : 0),
    r = (d) => to + (sides.includes('r') ? d : 0),
    slab = (y, h, d, o) => w.box({ x: (l(d) + r(d)) / 2, y, z, w: r(d) - l(d), h, d, kind: 'plaster', ...o })
  slab(y - 0.34, 0.12, out - 0.16, { tone: tuff, faces: 'flrb', level: MIDDLE })
  slab(y - 0.22, 0.22, out, { tone: trim, faces: 'flrtb', level: ALWAYS })
  const n = Math.round((r(out) - l(out)) / 0.27),
    step = (r(out) - l(out)) / n,
    f = z + out - 0.04
  for (let i = 0; i < n; i++) {
    const c = l(out) + (i + 0.5) * step
    w.quad([[c - 0.075, y - 0.4, f], [c + 0.075, y - 0.4, f], [c + step / 2, y - 0.22, f], [c - step / 2, y - 0.22, f]], trim, { level: MIDDLE })
  }
}

// ---- Windows ----
// The number of a home decides its curtains and its light, see materials.js. In the
// photos the panes are dark and bare. This finds a number without curtains, or with
// drapes at the sides for every third window.
function bare(w, x, y, n) {
  for (let i = n * 40; ; i++) {
    const s = noise(w.seed + x * 3.1 + y * 17.3 + i),
      kind = (s * 3.7) % 1,
      lit = (s * 17.3) % 1 > 0.52
    if (s > 0.02 && s < 0.97 && (n % 3 ? kind > 0.88 : kind > 0.42 && kind < 0.7) && lit === n % 5 < 3) return i
  }
}
// The horseshoe window: a round head wider than the slim part below it, with two
// crossed squares of white bars in it. r is the radius of the round frame.
function horseshoe(w, { x, sill, cy, r, pinch = 0.57, deep = 0.32, seed = 0, mullion = true }, L) {
  const R = r + 0.07,
    low = cy - r * pinch,
    neck = Math.sqrt(1 - pinch * pinch) * r,
    z = -deep,
    first = -Math.asin((r * pinch) / R)
  w.hole({ x, y: sill, w: neck * 2, h: low - sill, depth: 0 })
  w.hole({ x, y: low, w: R * 2, h: cy + R - low, depth: 0 })
  if (w.kit.pen.dry) return
  const right = [first, first / 2, ...[0, 1, 2, 3, 4, 5, 6].map((i) => (i * Math.PI) / 12)]
  const turn = [...right, ...right.slice(0, -1).reverse().map((a) => Math.PI - a)]
  const on = (a, q, v) => [x + Math.cos(a) * q, cy + Math.sin(a) * q, v]
  const edge = (a) => {
    const c = Math.cos(a),
      s = Math.sin(a)
    if (s < 0) return [x + Math.sign(c) * R, cy + s * R, 0]
    const k = R / Math.max(Math.abs(c), s)
    return [x + c * k, cy + s * k, 0]
  }
  w.glass(x, sill, z, r * 2, cy + r - sill, { seed: bare(w, x, sill, seed) })
  for (let i = 1; i < turn.length; i++) {
    const [a, b] = [turn[i - 1], turn[i]]
    w.quad([on(b, R, 0), on(a, R, 0), edge(a), edge(b)], tuff, { kind: 'ashlar', course: 0.42 })
    w.quad([on(b, r, z), on(a, r, z), on(a, R, 0), on(b, R, 0)], i > 3 && i < 14 ? cut : shade, { kind: 'plaster', level: L.MIDDLE })
    w.quad([on(b, R, 0.04), on(a, R, 0.04), on(a, R + 0.075, 0.04), on(b, R + 0.075, 0.04)], trim, { level: L.MIDDLE })
    w.quad([on(b, r - 0.075, z + 0.05), on(a, r - 0.075, z + 0.05), on(a, r, z + 0.05), on(b, r, z + 0.05)], pale, { level: L.MIDDLE })
  }
  const stone = { kind: 'plaster', level: L.MIDDLE }
  for (const s of pair) {
    w.side(x + s * neck, sill, low, z, 0, -s, tuff, stone)
    const u = [x + s * neck, x + s * R].sort((a, b) => a - b)
    w.quad([[u[0], low, 0], [u[1], low, 0], [u[1], low, z], [u[0], low, z]], trim, stone)
  }
  // Star and coloured corners
  const bar = ([a, b], [c, d], t, tone, level, v = 0.045) => {
    const m = Math.hypot(c - a, d - b),
      [n, o] = [(-(d - b) / m) * t * 0.5, ((c - a) / m) * t * 0.5]
    w.quad([[x + a - n, cy + b - o, z + v], [x + c - n, cy + d - o, z + v], [x + c + n, cy + d + o, z + v], [x + a + n, cy + b + o, z + v]], tone, { level })
  }
  const q = r - 0.05
  for (let i = 0; i < 4; i++) for (const o of [0, 0.5]) {
    const [a, b] = [i + o, i + o + 1].map((k) => (k * Math.PI) / 2)
    bar([Math.cos(a) * q, Math.sin(a) * q], [Math.cos(b) * q, Math.sin(b) * q], 0.036, pale, L.MIDDLE)
  }
  const k = q * Math.SQRT1_2,
    m = q - k
  for (const s of pair) for (const t of pair) w.quad([[x + s * k, cy + t * k, z + 0.03], [x + s * m, cy + t * k, z + 0.03], [x + s * k, cy + t * m, z + 0.03], [x + s * k, cy + t * k, z + 0.03]], 0x5a6685, { level: L.MIDDLE })
  // The slim part: its two panes end in a point that carries the star.
  const join = low - 0.16 - cy
  for (const s of pair) {
    w.sheet(x + s * (neck - 0.045), sill, z + 0.05, 0.09, low - sill, wood, L.MIDDLE)
    if (!mullion) continue
    bar([s * neck, join], [s * neck * 0.45, join], 0.075, wood, L.MIDDLE, 0.055)
    bar([s * neck * 0.5, join], [0, join - neck * 0.5], 0.085, wood, L.MIDDLE, 0.056)
  }
  w.sheet(x, sill, z + 0.05, neck * 2, 0.1, wood, L.MIDDLE)
  if (mullion) w.box({ x, y: sill, z: z + 0.02, w: 0.085, h: cy + join - neck * 0.5 - sill, d: 0.06, tone: wood, faces: 'flr', level: L.MIDDLE })
  else w.sheet(x, cy + join, z + 0.05, neck * 2, 0.08, wood, L.MIDDLE)
}
// What carries the round head on both sides: a stepped block and a slim column.
function shoulders(w, x, neck, to, sill, low, L, columns = [neck + (to - neck) / 2]) {
  for (const s of pair) {
    const u = x + (s * (neck + to)) / 2,
      width = to - neck
    for (const [y, h, d] of [[low - 0.1, 0.1, 0.12], [low - 0.34, 0.24, 0.07], [low - 0.42, 0.08, 0.11]]) w.box({ x: u, y, w: width, h, d, tone: trim, faces: 'flrtb', kind: 'plaster', level: h < 0.2 ? L.NEAR : L.MIDDLE })
    w.sheet(u, sill, 0.012, width, low - 0.42 - sill, shade, L.MIDDLE)
    for (const c of columns) column(w, x + s * c, sill + 0.02, low - 0.44 - sill, 0.03, L)
  }
}
// The rounded shoulders of an opening: stone before it, dark underside.
function rounded(w, x, width, top, back, r, { NEAR }) {
  for (const s of pair) {
    const p = (i, z) => {
      const a = (i * Math.PI) / 6
      return [x + s * (width / 2 - r * (1 - Math.cos(a))), top - r * (1 - Math.sin(a)), z]
    }
    const corner = [x + (s * width) / 2, top, 0]
    for (let i = 0; i < 3; i++) {
      w.quad([corner, p(i, 0), p(i + 1, 0), p(i + 1, 0)], tuff, { kind: 'plaster' })
      w.quad([p(i, 0), p(i, back), p(i + 1, back), p(i + 1, 0)], shade, { level: NEAR })
    }
  }
}
// The windows of the ground floor: rounded shoulders, a stone roll above, columns at
// the sides, two square flowers and a flat gable.
function lower(w, { x, y = 2, width = 1.12, h = 2.18, seed = 0, wide = 0.24, door = false }, L) {
  const z = -0.26,
    top = y + h
  if (!door) {
    w.hole({ x, y, w: width, h, depth: -z })
    w.glass(x, y, z, width, h, { seed: bare(w, x, y, seed) })
    const { MIDDLE, NEAR } = L,
      f = z + 0.05,
      part = 0.64
    for (const s of pair) {
      w.sheet(x + s * (width / 2 - 0.05), y, f, 0.1, h, wood, MIDDLE)
      // Sash bars, no two windows alike
      const u = x + s * width * 0.24
      if ((seed + (s > 0 ? 1 : 0)) % 3 === 0 && width < 1.5) w.sheet(u, y + h * 0.5, f, width * 0.4, 0.05, wood, NEAR)
      if ((seed + (s > 0 ? 2 : 0)) % 4 === 1 && width < 1.5) w.sheet(u, y + h * 0.17, f, width * 0.4, 0.05, wood, NEAR)
    }
    w.sheet(x, y, f, width, 0.09, wood, MIDDLE)
    w.sheet(x, top - 0.12, f, width, 0.12, wood, MIDDLE)
    w.box({ x, y, z: f - 0.02, w: 0.1, h: width > 1.5 ? h : h * part, d: 0.06, tone: wood, faces: 'flr', level: MIDDLE })
    w.box({ x, y: y + h * part, z: f - 0.02, w: width, h: 0.08, d: 0.05, tone: wood, faces: 'ftb', level: MIDDLE })
    for (const s of pair) {
      const p = (a, b) => [x + s * (width / 2 - a), top - b, f + 0.01]
      w.quad([p(0, 0), p(0, 0.46), p(0.17, 0.17), p(0.46, 0)], wood, { level: MIDDLE })
    }
    rounded(w, x, width, top, z, 0.3, L)
  }
  const { MIDDLE, NEAR } = L,
    roll = Math.max(0.7, width * 0.62),
    side = width / 2 + wide / 2 + 0.02
  // The roll lies in a cut above the opening.
  w.sheet(x, top + 0.02, 0.012, roll + 0.12, 0.3, shade, MIDDLE)
  const p = (a) => [Math.sin(a) * 0.09, Math.cos(a) * 0.09]
  for (let i = 0; i < 3; i++) {
    const [a, b] = [p(Math.PI * (i / 3)), p(Math.PI * ((i + 1) / 3))]
    w.quad([[x - roll / 2, top + 0.17 + b[1], b[0]], [x + roll / 2, top + 0.17 + b[1], b[0]], [x + roll / 2, top + 0.17 + a[1], a[0]], [x - roll / 2, top + 0.17 + a[1], a[0]]], trim, { kind: 'plaster', level: MIDDLE })
  }
  for (const s of pair) {
    const u = x + s * side
    w.sheet(u, y, 0.012, wide, h - 0.12, shade, MIDDLE)
    column(w, u, y + 0.02, h - 0.12, 0.02, L, 0.07)
    w.box({ x: u, y: top + 0.08, w: 0.25, h: 0.25, d: 0.06, tone: trim, faces: 'lrtb', level: NEAR })
    carved(w, u, top + 0.08, 0.062, 0.25, 0.25, 1, { tone: trim, level: NEAR })
    // Flat gable
    const g = Math.min(0.95, width * 0.46)
    w.quad([[x + s * g, top + 0.36, 0.012], [x + s * (g + 0.1), top + 0.36, 0.012], [x, top + 0.53, 0.03], [x, top + 0.49, 0.03]], trim, { level: NEAR })
  }
}
// A stone box of a balcony on a heavy slab whose underside slopes back to the wall.
function balcony(w, x, y, width, out, z, L) {
  const { ALWAYS, MIDDLE, NEAR } = L,
    l = x - width / 2,
    r = x + width / 2,
    f = z + out
  w.box({ x, y, z, w: width, h: 0.3, d: out, tone: slab, kind: 'plaster', faces: 'flr' })
  const [a, b, c, d] = [[l, y, f], [r, y, f], [r - 0.35, y - 0.42, z], [l + 0.35, y - 0.42, z]]
  w.quad([d, c, b, a], cut, { kind: 'plaster', level: ALWAYS })
  for (const [p, q, s] of [[a, d, l], [c, b, r]]) w.quad([p, q, [s, y, z], [s, y, z]], cut, { kind: 'plaster', level: MIDDLE })
  w.box({ x, y: y + 0.3, z, w: width - 0.08, h: 0.52, d: out - 0.04, tone: tuff, kind: 'plaster', faces: 'flr' })
  w.box({ x, y: y + 0.82, z, w: width + 0.1, h: 0.13, d: out + 0.05, tone: trim, kind: 'plaster', faces: 'flrtb' })
  w.box({ x, y: y + 0.74, z, w: width, h: 0.08, d: out, tone: trim, faces: 'flrb', level: NEAR })
  field(w, x, y + 0.36, f - 0.04, width * 0.62, 0.34, L)
  for (const s of pair) {
    // The same field on the sides
    const u = x + s * (width / 2 - 0.04)
    const p = (v, h, e) => [u + s * e, y + h, z + v]
    w.quad([p(out * 0.25, 0.38, 0.012), p(out * 0.8, 0.38, 0.012), p(out * 0.8, 0.68, 0.012), p(out * 0.25, 0.68, 0.012)], cut, { level: MIDDLE })
    w.quad([p(out * 0.32, 0.43, 0.03), p(out * 0.73, 0.43, 0.03), p(out * 0.73, 0.63, 0.03), p(out * 0.32, 0.63, 0.03)], trim, { level: NEAR })
  }
}

// ---- The long wall between the bays ----
const lowRibs = [2.32, 2.82, 3.32, 3.82, 4.32]
const footing = [[level.plinth + 0.05, 0.2, 0.16], [1.74, 0.09, 0.09], [1.83, 0.12, 0.17]]
const beltLow = [[level.belt, 0.13, 0.08]]
const ledge = [[5.2, 0.1, 0.12], [5.3, 0.12, 0.24]]
const sill = [[6.12, 0.08, 0.08], [6.2, 0.11, 0.17]]

function base(w, from, to, tone = tuff) {
  w.stone({ tone, course: 0.42, from, to })
  w.plinth({ tone: foot, kind: 'ashlar', course: 0.4, out: 0.13, top: level.plinth, from, to })
}
// All mouldings that run along a wall. sides: 'l', 'r' where the run ends free
function lines(w, from, to, z, L, sides = '', gap = null) {
  for (const [a, b, side] of gap ? [[from, gap[0], sides[0]], [gap[1], to, sides[1]]] : [[from, to, sides]]) run(w, a, b, footing, z, L.MIDDLE, trim, side)
  run(w, from, to, beltLow, z, L.MIDDLE, trim, sides)
  run(w, from, to, ledge, z, L.ALWAYS, trim, sides)
  run(w, from, to, sill, z, L.MIDDLE, trim, sides)
}
// One pillar from the sill of the ground floor to the frieze.
function pillar(w, x, width, z, d, L) {
  const f = z + d,
    stone = { x, z, w: width, d, tone: tuff, kind: 'ashlar', course: 0.42, faces: 'flr' }
  w.box({ ...stone, y: level.plinth, h: level.belt - level.plinth })
  w.box({ ...stone, y: level.belt, h: level.frieze - level.belt })
  ribs(w, x, width, lowRibs, f, L)
  ribs(w, x, width, [9.06, 9.5], f, L)
  carved(w, x, level.belt + 0.15, f + 0.012, width - 0.08, 0.26, 0, { level: L.MIDDLE })
  lozenge(w, x, 5.78, f, L)
  lozenge(w, x, 1.5, f, L)
  carved(w, x, 6.55, f + 0.012, width * 0.56, 1.3, 2, { upright: true, level: L.MIDDLE })
  for (const [y, h, e] of [[7.98, 0.08, 0.05], [8.38, 0.1, 0.07]]) w.box({ x, y, z: f, w: width + 0.06, h, d: e, tone: trim, faces: 'flrtb', kind: 'plaster', level: L.MIDDLE })
  for (const [y, h, e] of [...footing, ...beltLow, ...ledge, ...sill]) w.box({ x, y, z: f, w: width + 0.04, h, d: e, tone: trim, faces: 'flrtb', kind: 'plaster', level: L.MIDDLE })
}
function middlePart(w, kit) {
  const L = kit.levels,
    { ALWAYS, MIDDLE, NEAR, FAR } = L,
    from = bay.w,
    to = w.length - bay.w
  base(w, 0, w.length)
  lines(w, from, to, 0, L)
  carved(w, middle, level.belt + 0.15, 0.02, to - from, 0.26, 0, { level: MIDDLE })
  run(w, from, to, [[level.frieze, 0.12, 0.09]], 0, MIDDLE)
  for (const [i, x] of axes.entries()) {
    const centre = i === 3,
      r = centre ? 0.6 : 0.64,
      pinch = centre ? 0.36 : 0.57,
      neck = r * Math.sqrt(1 - pinch * pinch),
      cy = 8.85
    horseshoe(w, { x, sill: level.upper, cy, r, pinch, seed: i * 3 }, L)
    shoulders(w, x, neck, 0.775, level.upper, cy - r * pinch, L)
    lower(w, { x, seed: i }, L)
    field(w, x, 5.56, 0, 1.3, 0.44, L)
    field(w, x, 1.34, 0, 1.3, 0.34, L)
    if (centre) continue
    carved(w, x, 9.9, 0.03, 1.36, 0.26, 0, { level: MIDDLE })
    for (const s of pair) ball(w, x + s * 0.76, 9.56, 0.02, 0.07, L)
  }
  // Pillars between the axes. The outer two stand half behind the bays.
  const between = [1, 2, 5, 6].map((i) => (axes[i - 1] + axes[i]) / 2)
  for (const x of between) {
    pillar(w, x, 0.62, 0, 0.08, L)
    carved(w, x, 9.88, 0.1, 0.2, 0.3, 1, { level: NEAR })
    for (const s of pair) bracket(w, x + s * 0.2, 10.14, 0, 0.44, L)
  }
  // Cornice, the row of small horseshoes on it and the four stone posts with a ball
  for (const [a, b] of [[from, middle - 1.48], [middle + 1.48, to]]) {
    eaves(w, a, b, level.top, 0.62, 0, L)
    const n = Math.round((b - a) / 0.25),
      y = level.top,
      z = 0.5
    w.box({ x: (a + b) / 2, y, z: z - 0.06, w: b - a, h: 0.06, d: 0.12, tone: trim, faces: 'ftk', level: MIDDLE })
    w.sheet((a + b) / 2, y + 0.06, z, b - a, 0.2, trim, FAR)
    for (let i = 0; i < n; i++) {
      const x = a + ((i + 0.5) * (b - a)) / n
      if (between.some((p) => Math.abs(p - x) < 0.34)) continue
      w.sheet(x, y + 0.05, z, 0.11, 0.1, trim, MIDDLE)
      w.quad([[x - 0.06, y + 0.13, z], [x + 0.06, y + 0.13, z], [x + 0.105, y + 0.21, z], [x - 0.105, y + 0.21, z]], trim, { level: MIDDLE })
      w.quad([[x - 0.105, y + 0.21, z], [x + 0.105, y + 0.21, z], [x + 0.03, y + 0.32, z], [x - 0.03, y + 0.32, z]], trim, { level: MIDDLE })
    }
  }
  roofEdge(w, from, to, level.top)
  for (const x of between) {
    const y = level.top,
      z = 0.34
    w.box({ x, y, z, w: 0.42, h: 0.56, d: 0.3, tone: tuff, kind: 'plaster', faces: 'flrk' })
    w.box({ x, y: y + 0.56, z: z - 0.05, w: 0.6, h: 0.1, d: 0.4, tone: trim, kind: 'plaster', faces: 'flrktb', level: MIDDLE })
    w.box({ x, y: y + 0.66, z: z + 0.02, w: 0.34, h: 0.12, d: 0.26, tone: tuff, faces: 'flrkt', level: MIDDLE })
    w.box({ x, y: y + 0.08, z: z + 0.3, w: 0.2, h: 0.36, d: 0.03, tone: trim, faces: 'flrt', level: NEAR })
    turned(w, x, y + 0.78, z + 0.15, [[0, 0.08], [0.09, 0.14], [0.17, 0.12], [0.23, 0.03]], { tone: trim, level: MIDDLE })
  }
  raised(w, L)
  for (const x of [from + 0.14, to - 0.14]) gutter(w, x, L)
  // The two bays and the sunken yard between them, which has a fence.
  for (const x of [bay.w / 2, w.length - bay.w / 2]) w.solid({ x, z: bay.out / 2, w: bay.w, d: bay.out, h: 6, name: 'bay' })
}
// The flat roof of the map and its pink rim stand higher than our cornices. Grey tin
// rises from the cornice and hides both. It is as pale as the tall house behind it, which
// is what the ornaments stand against in the photo.
function roofEdge(w, from, to, y) {
  const top = 12.16
  for (const [lo, z, hi, back] of [[y, 0.3, top, 0.14], [top, 0.14, top, -0.14]]) w.quad([[from, lo, z], [to, lo, z], [to, hi, back], [from, hi, back]], 0xbdb4a8, { kind: 'plaster' })
}
// The narrow middle part: two strong pillars, a deep niche and a cornice of its own.
function raised(w, L) {
  const { MIDDLE, NEAR } = L,
    out = 0.4,
    width = 0.66,
    side = 0.82 + width / 2,
    lid = 10.1
  for (const s of pair) {
    const x = middle + s * side
    pillar(w, x, width, 0, out, L)
    ball(w, x, 10.32, out, 0.17, L)
    bracket(w, x - 0.14, 10.98, out, 0.36, L)
    bracket(w, x + 0.18, 10.98, out, 0.36, L)
  }
  const block = { x: middle, w: 2 * (0.82 + width), tone: tuff, kind: 'ashlar', course: 0.42 }
  for (const s of pair) w.box({ ...block, x: middle + s * side, w: width, y: level.frieze, h: lid - level.frieze, d: out, faces: 'flr' })
  w.box({ ...block, y: lid, h: 11.5 - lid, z: -0.8, d: 0.8 + out, faces: 'flrb' })
  carved(w, middle, 10.18, out + 0.012, 1.5, 0.5, 2, { level: MIDDLE })
  run(w, middle - 1.48, middle + 1.48, [[10.74, 0.12, 0.08]], out, MIDDLE, trim, 'lr')
  for (const x of [-0.55, 0, 0.55]) carved(w, middle + x, 10.92, out + 0.012, 0.42, 0.24, 1, { level: NEAR })
  eaves(w, middle - 1.48, middle + 1.48, 11.55, 0.6, out, L, 'lr')
  // Parapet with a flat gable
  const f = out + 0.42,
    y = 11.55
  w.box({ x: middle, y, z: f - 0.3, w: 2.7, h: 0.36, d: 0.3, tone: tuff, kind: 'plaster', faces: 'flrtk' })
  for (const z of [f + 0.02, f - 0.32]) w.quad([[middle - 0.85, y + 0.3, z], [middle + 0.85, y + 0.3, z], [middle, y + 0.76, z], [middle, y + 0.76, z]], tuff, { kind: 'plaster' })
  for (const s of pair) w.quad([[middle + s * 0.98, y + 0.32, f + 0.08], [middle + s * 0.98, y + 0.32, f - 0.36], [middle, y + 0.82, f - 0.36], [middle, y + 0.82, f + 0.08]], trim, { kind: 'plaster' })
  balcony(w, middle, 5.22, 2.4, 0.95, 0.15, L)
}
// Rain pipe with a wide mouth in the corner beside a bay.
function gutter(w, x, { MIDDLE, NEAR }) {
  const o = { tone: 0x575b5a, kind: 'metal', level: MIDDLE }
  w.post({ x, y: 0.1, z: 0.32, r: 0.075, h: 8.9, ...o })
  w.limb([x, 8.95, 0.32], [x, 10.15, 0.72], 0.08, 0.1, { ...o, sides: 6 })
  w.post({ x, y: 10.12, z: 0.72, r: 0.12, top: 0.21, h: 0.2, sides: 8, ...o })
  for (const y of [2.2, 5, 7.6]) w.post({ x, y, z: 0.32, r: 0.095, h: 0.08, ...o, level: NEAR })
}

// ---- The corner bays ----
// A wall of its own between two points of the frame of the house.
function wallAt(kit, at, [a, b], [c, d], height) {
  const p = at.at(a, b),
    q = at.at(c, d)
  return kit.line([p.x, p.z], [q.x, q.z], height)
}
// The upper part of a pillar of a bay: columns on a foot, blocks, a carved square, a ball.
function head(w, x, width, columns, L) {
  const { MIDDLE } = L,
    d = 0.1
  w.box({ x, y: level.upper, w: width, h: 0.36, d, tone: tuff, kind: 'plaster', faces: 'flrt' })
  for (const c of columns) column(w, x + c, 6.67, 1.75, 0.05, L, 0.09)
  for (const s of pair) w.sheet(x + (s * (columns.at(-1) + columns.at(columns.length / 2))) / 2, 6.67, 0.012, columns.length > 2 ? 0.52 : 0.3, 1.75, shade, MIDDLE)
  for (const [y, h, e] of [[8.42, 0.1, 0.18], [8.52, 0.34, 0.1], [8.86, 0.12, 0.2]]) w.box({ x, y, w: width + (e > 0.1 ? 0.06 : 0), h, d: e, tone: trim, kind: 'plaster', faces: 'flrtb', level: MIDDLE })
  w.box({ x, y: 8.98, w: width, h: level.bay - 9.2, d: 0.06, tone: tuff, kind: 'ashlar', course: 0.42, faces: 'flr' })
  const s = Math.min(1.08, width * 0.76)
  w.sheet(x, 9.06, 0.072, s + 0.12, 1.2, shade, MIDDLE)
  carved(w, x, 9.12, 0.085, s, 1.08, 2, { rows: 3, tone: carving, level: MIDDLE })
  ball(w, x, 10.68, 0.06, 0.19, L)
}
// Frieze and cornice of a bay, on a front from 0 to its length.
function crownBay(w, from, to, L, sides) {
  run(w, from, to, [[10.3, 0.1, 0.1], [11.0, 0.13, 0.13]], 0, L.MIDDLE, trim, '')
  // The front has two brackets above each pillar with a braid between them.
  const c = (from + to) / 2,
    n = sides ? 5 : Math.round((to - from) / 0.6),
    step = sides ? 0.51 : (to - from) / n
  for (let i = 0; i < n; i++) carved(w, c + (i - (n - 1) / 2) * step, 11.18, 0.075, 0.4, 0.28, 1, { level: L.NEAR })
  for (const x of sides ? [from + 0.14, from + 1.34, to - 1.34, to - 0.14] : [from + 0.3, c, to - 0.3]) bracket(w, x, 11.46, 0.03, 0.38, L)
  if (sides) for (const x of [from + 0.74, to - 0.74]) carved(w, x, 11.18, 0.075, 0.9, 0.28, 0, { level: L.NEAR })
  eaves(w, from, to, level.bay, bay.eaves, 0, L, sides)
}
// The front of a bay. ground() draws what stands between its two lower pillars.
function bayFront(w, kit, seed, ground, gap) {
  const L = kit.levels,
    side = 1.25,
    top = 1.5
  base(w, 0, w.length)
  w.hole({ x: bay.w / 2, y: level.upper, w: bay.w - 2 * top, h: 10.3 - level.upper, depth: 0.3 })
  lines(w, 0, w.length, 0, L, 'lr', gap)
  carved(w, bay.w / 2, level.belt + 0.15, 0.02, bay.w, 0.26, 0, { level: L.MIDDLE })
  for (const s of pair) {
    const x = bay.w / 2 + s * (bay.w / 2 - side / 2)
    w.box({ x, y: level.plinth, w: side, h: level.belt - level.plinth, d: 0.06, tone: tuff, kind: 'ashlar', course: 0.42, faces: 'flr' })
    ribs(w, x, side, lowRibs, 0.06, L)
    lozenge(w, x, 5.78, 0.01, L, 0.36)
    lozenge(w, x, 1.5, 0.06, L, 0.36)
    head(w, bay.w / 2 + s * (bay.w / 2 - top / 2), top, [-0.62, -0.34, 0.34, 0.62], L)
  }
  ground(w, L)
  // The niche with the large horseshoe window
  const back = wallAt(kit, w, [top, -0.3], [bay.w - top, -0.3], 10.3),
    x = back.length / 2,
    r = 0.76,
    cy = 9.12
  back.stone({ tone: tuff, bottom: level.upper })
  horseshoe(back, { x, sill: level.upper, cy, r, deep: 0.2, seed }, L)
  shoulders(back, x, r * 0.82, back.length / 2, level.upper, cy - r * 0.57, L, [0.76, 1.02])
  for (const s of pair) ball(back, x + s * 0.98, 10, 0.02, 0.07, L)
  carved(w, bay.w / 2, 10.45, 0.03, bay.w - 2 * top - 0.2, 0.46, 2, { level: L.MIDDLE })
  crownBay(w, 0, w.length, L, 'lr')
  balcony(w, bay.w / 2, 5.74, 2.9, 0.95, 0, L)
}
// The narrow side of a bay towards the middle, with its slim window next to the pipe.
function bayInner(w, kit, front, seed) {
  const L = kit.levels,
    sign = front ? 1 : -1, // on which end the street is
    street = front ? w.length : 0,
    x = street - sign * (w.length - 0.52),
    pier = 0.46,
    u = street - sign * (pier / 2)
  base(w, 0, w.length)
  lines(w, 0, w.length, 0, L)
  carved(w, w.length / 2, level.belt + 0.15, 0.02, w.length, 0.26, 0, { level: L.MIDDLE })
  ribs(w, w.length / 2, w.length, lowRibs, 0.01, L)
  ribs(w, u, pier, [9.2, 9.6, 10, 10.4], 0.02, L)
  horseshoe(w, { x, sill: level.upper, cy: 8.72, r: 0.36, deep: 0.24, seed, mullion: false }, L)
  shoulders(w, x, 0.295, 0.44, level.upper, 8.515, L)
  carved(w, u, 6.6, 0.03, 0.3, 1.5, 2, { upright: true, level: L.MIDDLE })
  crownBay(w, 0, w.length, L, '')
}
// A low gable of stone that stands on the cornice, with short level ends.
function gable(w, x, half, low, top, y, z, { MIDDLE, NEAR }) {
  const line = [[-1, 0], [-1, low], [-0.76, low], [0, top], [0.76, low], [1, low], [1, 0]].map(([u, v]) => [x + u * half, y + v])
  for (let i = 1; i < line.length; i++) {
    const [[a, b], [c, d]] = [line[i - 1], line[i]]
    w.quad([[a, b, z + 0.06], [c, d, z + 0.06], [c, d, z - 0.2], [a, b, z - 0.2]], trim, { kind: 'plaster', level: MIDDLE })
    if (a === c) continue
    w.quad([[a, y, z], [c, y, z], [c, d, z], [a, b, z]], tuff, { kind: 'plaster', level: MIDDLE })
    w.quad([[a, b - 0.09, z + 0.03], [c, d - 0.09, z + 0.03], [c, d, z + 0.06], [a, b, z + 0.06]], trim, { level: NEAR })
  }
}
// Roof of a bay: a four-sided dome of tin scales with rounded ridges. On the cornice before
// it stand a carved gable, a small one at each corner and a leaf of stone on the corner
// itself. Above the gable a round window in a star, on top a mast.
function dome(at, x, z, w, d, L) {
  const { ALWAYS, MIDDLE, NEAR } = L,
    s = at.spot(x, z),
    y = level.bay
  s.Y = at.Y
  // The box under it, above the flat roof of the map
  s.box({ y: y - 1, z: -d / 2 + 0.01, w: w - 0.02, h: 1, d: d - 0.02, tone: tuff, kind: 'plaster', faces: 'lrk' })
  s.box({ y: y - 0.22, z: -d / 2 - bay.eaves, w: w + 2 * bay.eaves, h: 0.22, d, tone: trim, kind: 'plaster', faces: 'lrkbt', level: ALWAYS })
  s.box({ y, z: -d / 2 - 0.1, w: w + 0.2, h: 0.24, d: d + 0.2, tone: tuff, kind: 'plaster', faces: 'flrkt' })
  // Half width as a share, height
  const shape = [[0.98, 0.2], [0.86, 0.5], [0.87, 1.1], [0.81, 1.75], [0.66, 2.4], [0.44, 2.9], [0.2, 3.2], [0.04, 3.32]]
  const corner = ([k, h], i) => {
    const [u, v] = [[-1, 1], [1, 1], [1, -1], [-1, -1]][i % 4]
    return [(u * k * w) / 2, y + h, (v * k * d) / 2]
  }
  for (let j = 1; j < shape.length; j++)
    for (let i = 0; i < 4; i++) {
      const [a, b, c, e] = [corner(shape[j - 1], i), corner(shape[j - 1], i + 1), corner(shape[j], i + 1), corner(shape[j], i)]
      // Turned by 45 degrees the courses of stone read as diagonal scales.
      const long = i % 2 ? 2 : 0
      const uv = [a, b, c, e].map((p) => [(p[long] + p[1]) * 0.7071 + 40, (p[1] - p[long]) * 0.7071 + 40])
      s.quad([a, b, c, e], tin, { kind: 'ashlar', course: 0.27, uv })
      if (j < 7) s.limb(a, e, 0.05, 0.05, { sides: 4, tone: ridge, kind: 'metal', level: MIDDLE })
    }
  for (const e of pair) turned(s, e * (w / 2 + 0.36), y, d / 2 + 0.36, [[0, 0.08], [0.2, 0.17], [0.4, 0.13], [0.6, 0.02]], { sides: 4, tone: trim, level: MIDDLE })
  // The side towards the yard stays plain, nobody sees it.
  for (const [turn, size, long] of [[0, d / 2, w], [90, w / 2, d], [270, w / 2, d]]) {
    const q = s.spot(0, 0, turn),
      f = size + 0.36,
      k = long / w
    q.Y = s.Y
    gable(q, 0, 1.5 * k, 0.34, 0.92, y, f, L)
    for (const e of pair) {
      gable(q, e * (long / 2 - 0.52), 0.54 * k, 0.16, 0.58, y, f, L)
      carved(q, e * 0.55 * k, y + 0.1, f + 0.012, 0.42 * k, 0.3, 3, { level: NEAR })
    }
    carved(q, 0, y + 0.12, f + 0.014, 0.54, 0.54, 1, { level: NEAR })
    // The star is a short tube that comes out of the slope of the dome.
    const p = (i, r, z) => [Math.sin((i * Math.PI) / 8) * r, y + 1.95 + Math.cos((i * Math.PI) / 8) * r, z],
      r = (i) => (i % 2 ? 0.34 : 0.45),
      front = size * 0.86
    for (let i = 0; i < 16; i++) {
      const [a, b] = [r(i), r(i + 1)]
      q.quad([p(i, 0.2, front), p(i + 1, 0.2, front), p(i + 1, b, front), p(i, a, front)], star, { kind: 'plaster', level: MIDDLE })
      q.quad([p(i, a, front), p(i + 1, b, front), p(i + 1, b, size * 0.64), p(i, a, size * 0.64)], star, { kind: 'plaster', level: MIDDLE })
      if (i % 4 === 0) q.quad([p(0, 0, front - 0.03), p(i + 4, 0.22, front - 0.03), p(i + 2, 0.22, front - 0.03), p(i, 0.22, front - 0.03)], 0x171314, { level: MIDDLE })
    }
  }
  s.box({ y: y + 3.25, z: -0.05, w: 0.1, h: 1.15, d: 0.1, tone: mast, kind: 'wood', faces: 'flrk', level: ALWAYS })
  s.box({ y: y + 3.95, z: -0.1, w: 0.24, h: 0.1, d: 0.2, tone: mast, kind: 'wood', level: NEAR })
  for (const e of pair) s.limb([0, y + 4.35, 0], [e * 0.24, y + 4.5 + e * 0.08, 0], 0.03, 0.02, { sides: 3, tone: mast, kind: 'wood', level: NEAR })
}
// The side of the left tower towards the alley. Its ground floor window and the group of
// figures are in the photos, the floor above follows the front (guess).
function alley(w, kit) {
  const L = kit.levels,
    x = 1.65
  base(w, 0, w.length)
  lines(w, 0, w.length, 0, L, 'l')
  carved(w, w.length / 2, level.belt + 0.15, 0.02, w.length, 0.26, 0, { level: L.MIDDLE })
  lower(w, { x, seed: 5 }, L)
  field(w, x, 1.34, 0, 1.3, 0.34, L)
  field(w, x, 5.56, 0, 1.3, 0.44, L)
  for (const [u, side, columns] of [[0.4, 0.8, [-0.24, 0.24]], [w.length - 0.625, 1.25, [-0.48, 0.48]]]) {
    w.box({ x: u, y: level.plinth, w: side, h: level.belt - level.plinth, d: 0.06, tone: tuff, kind: 'ashlar', course: 0.42, faces: 'flr' })
    ribs(w, u, side, lowRibs, 0.06, L)
    lozenge(w, u, 1.5, 0.06, L, 0.3)
    lozenge(w, u, 5.78, 0.01, L, 0.3)
    head(w, u, side, columns, L)
  }
  horseshoe(w, { x, sill: level.upper, cy: 8.95, r: 0.64, deep: 0.25, seed: 2 }, L)
  shoulders(w, x, 0.525, 0.8, level.upper, 8.585, L)
  carved(w, x, 10.45, 0.03, 1.4, 0.46, 2, { level: L.MIDDLE })
  crownBay(w, 0, w.length, L, '')
  // The plinth is deeper on this side and carries the figures.
  w.box({ x: w.length / 2, y: -0.2, z: 0.13, w: w.length, h: level.plinth + 0.2, d: 0.25, tone: foot, kind: 'ashlar', course: 0.4, faces: 'flrt' })
  figures(w, x + 0.25, level.plinth, 0.12, L)
}
// Five men under a cloth, carved from one reddish stone, 0.8 m wide. Only their shapes.
function figures(w, x, y, z, { MIDDLE, NEAR }) {
  const stone = 0x6f5a4e,
    dark = 0x4d3f38,
    o = { tone: stone, kind: 'plaster', level: MIDDLE }
  w.box({ x, y, z, w: 0.8, h: 0.12, d: 0.36, tone: stone, kind: 'rough', course: 0.3, faces: 'flrt', level: MIDDLE })
  // The stone behind them, rounded at the top like a cloth over their heads
  const rim = [[-0.4, 0.1], [-0.45, 0.5], [-0.3, 0.66], [-0.05, 0.84], [0.1, 0.83], [0.3, 0.62], [0.42, 0.34], [0.38, 0.1]]
  for (let i = 1; i < rim.length; i++) {
    const [[a, b], [c, d]] = [rim[i - 1], rim[i]]
    w.quad([[x + a, y + b, z + 0.12], [x, y + 0.1, z + 0.12], [x, y + 0.1, z + 0.12], [x + c, y + d, z + 0.12]], dark, o)
    w.quad([[x + a, y + b, z - 0.1], [x + a, y + b, z + 0.24], [x + c, y + d, z + 0.24], [x + c, y + d, z - 0.1]], stone, o)
  }
  // Place of the head, size, whether one sees more than the head
  for (const [u, v, f, size, body] of [[0, 0.56, 0.27, 1.2, 1], [-0.27, 0.5, 0.25, 0.95, 1], [-0.17, 0.64, 0.17, 0.95, 0], [0.24, 0.57, 0.2, 1, 1], [0.05, 0.72, 0.13, 0.8, 0]]) {
    const r = 0.074 * size,
      put = (rings, z, o) => turned(w, x + u, y, z, rings, { tone: stone, kind: 'plaster', level: MIDDLE, sides: 8, ...o })
    put([[0, 0.6], [0.6, 0.95], [1.4, 1], [2.05, 0.7], [2.3, 0.1]].map(([h, q]) => [v + h * r, q * r]), z + f)
    if (!body) continue
    put([[0.1, 0.12], [0.28, 0.13], [v - 0.12, 0.125], [v - 0.02, 0.085], [v + 0.02, 0.04]].map(([h, q]) => [h, q * size]), z + f - 0.06)
    // Arms that rest on the knees, thighs, shins
    for (const s of pair)
      for (const [[a, b, c], [d, e, g], r, top] of [
        [[0.1, v - 0.06, -0.04], [0.13, 0.3, 0.1], 0.042, 0.032],
        [[0.05, 0.2, 0], [0.12, 0.26, 0.14], 0.065, 0.055],
        [[0.12, 0.28, 0.13], [0.09, 0.1, 0.11], 0.055, 0.045],
      ]) w.limb([x + u + s * a * size, y + b, z + f + c], [x + u + s * d * size, y + e, z + f + g], r, top, { sides: 6, tone: stone, kind: 'plaster', level: NEAR })
  }
}

function leftBay(at, kit) {
  const front = wallAt(kit, at, [0, bay.out], [bay.w, bay.out], level.bay)
  bayFront(front, kit, 4, (w, L) => {
    lower(w, { x: bay.w / 2, y: 2, width: 2, h: 2.4, wide: 0.28, seed: 9 }, L)
    field(w, bay.w / 2, 1.34, 0, 2.2, 0.34, L)
  })
  bayInner(wallAt(kit, at, [bay.w, bay.out], [bay.w, 0], level.bay), kit, false, 1)
  const back = bay.out - bay.deep
  alley(wallAt(kit, at, [0, back], [0, bay.out], level.bay), kit)
  // The mapped wall runs back at a slant. This closes the tower behind.
  at.quad([[1.9, -0.3, back], [0, -0.3, back], [0, level.bay, back], [1.9, level.bay, back]], tuff, { kind: 'ashlar', course: 0.42 })
  for (const [x, z, w, d] of [[0.3, -0.7, 0.8, 1.4], [0.55, -2.1, 1.3, 1.5]]) at.solid({ x, z, w, d, h: 6, name: 'tower' })
  // The deep plinth with the figures
  at.solid({ x: -0.22, z: bay.out - bay.deep / 2, w: 0.44, d: bay.deep, h: 1.9, name: 'plinth' })
  dome(at, bay.w / 2, bay.out - bay.deep / 2, bay.w, bay.deep, kit.levels)
}
function rightBay(at, kit) {
  const l = at.length,
    from = l - bay.w,
    L = kit.levels
  bayFront(wallAt(kit, at, [from, bay.out], [l, bay.out], level.bay), kit, 8, entrance, [bay.w / 2 - 0.84, bay.w / 2 + 0.84])
  bayInner(wallAt(kit, at, [from, 0], [from, bay.out], level.bay), kit, true, 6)
  // Plain on the side of number 3/2: the ribs of the front end at the corner.
  const end = wallAt(kit, at, [l, bay.out], [l, 0], level.bay)
  base(end, 0, end.length)
  lines(end, 0, end.length, 0, L)
  crownBay(end, 0, end.length, L, '')
  dome(at, l - bay.w / 2, bay.out - bay.deep / 2, bay.w, bay.deep, L)
}

// The long sides in the two gaps between the houses: the stone and the lines of the front.
function longSide(w, L, from, to, crown) {
  base(w, 0, w.length)
  lines(w, from, to, 0, L)
  carved(w, (from + to) / 2, level.belt + 0.15, 0.02, to - from, 0.26, 0, { level: L.MIDDLE })
  eaves(w, crown, to, 11.55, 0.4, 0, L)
  roofEdge(w, crown, to, 11.55)
}
// Behind the left tower. Its plain windows go on in the rhythm of the tower (guess).
function alleySide(w, kit) {
  const to = w.length - 3.3,
    row = { count: 6, from: 0.5, to: to - 0.5, w: 1.1, frame: wood, sill: null }
  longSide(w, kit.levels, 0, to, 0)
  w.windows({ ...row, y: 2, h: 2.18, arch: 0.3, panes: 'cross' })
  w.windows({ ...row, y: level.upper, h: 3.1, arch: true })
}
// Towards number 3/2 the photo shows stone without windows.
function plainSide(w, kit) {
  longSide(w, kit.levels, 0, w.length, bay.deep - bay.out)
}

// The entrance: two carved leaves with arched glass, a carved beam and a fanlight with a
// broken round gable and a vase.
function entrance(w, L) {
  const { ALWAYS, MIDDLE, NEAR } = L,
    x = bay.w / 2,
    width = 1.66,
    y = 0.3,
    top = 4.3,
    deep = 0.5,
    z = -deep,
    dark = 0x2d2927,
    shine = 0x4c4541
  w.hole({ x, y, w: width, h: top - y, depth: deep })
  lower(w, { x, y: 2, width, h: top - 2, wide: 0.3, door: true }, L)
  w.kit.doors.push({ ...w.at(x, 1.4), name: 'door of the AOKS' })
  // Two low steps
  for (const [i, d] of [[0, 0.75], [1, 0.4]]) w.box({ x, y: -0.1, z: 0, w: 2.6 - i * 0.4, h: 0.25 + i * 0.15, d, tone: 'granite', kind: 'plaster', faces: 'flrt', level: i ? ALWAYS : MIDDLE })
  for (const s of pair) {
    // Stone cheeks beside the opening, cut from the plinth and the dado
    w.box({ x: x + s * (width / 2 + 0.17), y: level.plinth, w: 0.34, h: 0.9, d: 0.1, tone: tuff, kind: 'plaster', faces: 'flr', level: MIDDLE })
  }
  rounded(w, x, width, top, -0.3, 0.34, L)
  if (w.kit.pen.dry) return
  const beam = 3.08,
    fan = 3.5
  w.sheet(x, y, z, width, top - y, dark, ALWAYS, 'wood')
  const strip = (u, v, sw, h, d, tone = dark, level = MIDDLE, faces = 'flrtb') => w.box({ x: u, y: v, z, w: sw, h, d, tone, kind: 'wood', faces, level })
  // Beam with its rows of carving
  strip(x, beam, width, 0.1, 0.1)
  carved(w, x, beam + 0.1, z + 0.08, width, 0.2, 3, { tone: shine, level: MIDDLE })
  strip(x, beam + 0.3, width, 0.12, 0.14, shine)
  // Fanlight
  w.glass(x, fan, z + 0.01, width - 0.16, top - fan - 0.1, { seed: bare(w, x, fan, 1) })
  for (const s of pair) {
    const arc = (i, r) => {
      const a = (i / 5) * Math.PI * 0.46
      return [x + s * Math.cos(a) * r, fan + 0.05 + Math.sin(a) * r * 1.15, z + 0.06]
    }
    for (let i = 0; i < 5; i++) w.quad([arc(i, 0.4), arc(i, 0.53), arc(i + 1, 0.53), arc(i + 1, 0.4)], shine, { kind: 'wood', level: MIDDLE })
    strip(x + s * 0.68, fan, 0.3, 0.07, 0.08)
    strip(x + s * (width / 2 - 0.05), y, 0.1, top - y, 0.12)
  }
  strip(x, fan, 0.17, 0.32, 0.12, shine)
  for (const [v, a, b, h] of [[0.32, 0.05, 0.1, 0.1], [0.42, 0.1, 0.04, 0.09], [0.51, 0.02, 0.005, 0.14]]) half(w, { x, y: fan + v, z: z + 0.06, r: a, top: b, h, tone: shine, level: NEAR })
  strip(x, top - 0.1, width, 0.1, 0.1)
  // Leaves
  const leaf = width / 2 - 0.1
  for (const s of pair) {
    const u = x + s * (leaf / 2 + 0.015),
      glass = [1.52, 2.62],
      g = 0.44
    w.glass(u, glass[0], z + 0.015, g, glass[1] - glass[0], { depth: 13, seed: bare(w, u, glass[0], 4) })
    for (const e of pair) {
      // The round head of the glass
      const c = (i) => {
        const a = (i / 3) * (Math.PI / 2)
        return [u + e * Math.cos(a) * (g / 2), glass[1] - g / 2 + Math.sin(a) * (g / 2), z + 0.03]
      }
      for (let i = 0; i < 3; i++) w.quad([c(i), c(i + 1), [c(i + 1)[0], glass[1] + 0.01, z + 0.03], [u + (e * g) / 2 + e * 0.01, glass[1] + 0.01, z + 0.03]], dark, { kind: 'wood', level: MIDDLE })
      strip(u + e * (leaf / 2 - 0.055), 1.5, 0.065, 1.12, 0.05, shine, NEAR, 'flr')
      strip(u + e * (leaf / 2 - 0.055), 2.62, 0.09, 0.09, 0.06, shine, NEAR)
      strip(u + e * (leaf / 2 - 0.055), 0.42, 0.065, 0.86, 0.045, shine, NEAR, 'flr')
    }
    strip(u, 1.42, leaf, 0.06, 0.06, shine, NEAR)
    strip(u, 1.28, leaf, 0.07, 0.07, shine, MIDDLE)
    strip(u, 2.74, leaf, 0.06, 0.07, shine, MIDDLE)
    for (let i = 0; i < 4; i++) {
      // Round hood above each leaf
      const a = [i, i + 1].map((k) => (k * Math.PI) / 4),
        p = (t, r) => [u + Math.cos(t) * r, 2.8 + Math.sin(t) * r * 0.72, z + 0.05]
      w.quad([p(a[1], 0.27), p(a[0], 0.27), p(a[0], 0.33), p(a[1], 0.33)], shine, { kind: 'wood', level: NEAR })
    }
    // Lower panel with a raised stone-like point
    strip(u, 0.5, leaf - 0.26, 0.7, 0.04, shine, MIDDLE)
    strip(u, 0.57, leaf - 0.38, 0.56, 0.055, dark, NEAR)
    const m = [u, 0.85, z + 0.12],
      q = [[u - 0.06, 0.72], [u + 0.06, 0.72], [u + 0.06, 0.98], [u - 0.06, 0.98]].map(([a, b]) => [a, b, z + 0.056])
    for (let i = 0; i < 4; i++) w.quad([q[i], q[(i + 1) % 4], m, m], shine, { level: NEAR })
    // Curved handle
    w.limb([x + s * 0.05, 1.62, z + 0.1], [x + s * 0.17, 1.46, z + 0.12], 0.018, 0.018, { sides: 4, tone: 'brass', kind: 'metal', level: NEAR })
    w.limb([x + s * 0.17, 1.46, z + 0.12], [x + s * 0.36, 1.41, z + 0.1], 0.018, 0.018, { sides: 4, tone: 'brass', kind: 'metal', level: NEAR })
  }
  strip(x, y, 0.05, beam - y, 0.06, shine, MIDDLE, 'flr')
  // The lamp under the lintel
  w.post({ x, y: top - 0.2, z: -0.22, r: 0.08, top: 0.14, h: 0.14, sides: 8, tone: 0xffe2ad, kind: 'glow', level: MIDDLE })
  w.post({ x, y: top - 0.07, z: -0.22, r: 0.16, h: 0.07, sides: 8, tone: 'iron', level: MIDDLE })
  // Two bronze plates with the name of the society, words read in the photos
  const plate = (v, rows) => {
    const u = bay.w - 0.78,
      pw = 0.86,
      ph = 0.36
    w.box({ x: u, y: v, z: 0.05, w: pw, h: ph, d: 0.05, tone: 0x77704f, kind: 'metal', faces: 'flrtb', level: MIDDLE })
    for (const [i, text] of rows.entries()) {
      const lo = v + ph - 0.13 - i * 0.105
      w.words([[u - pw / 2 + 0.03, lo, 0.108], [u + pw / 2 - 0.03, lo, 0.108], [u + pw / 2 - 0.03, lo + 0.1, 0.108], [u - pw / 2 + 0.03, lo + 0.1, 0.108]], { text, fg: '#c9bf93', w: pw - 0.06, h: 0.1, level: NEAR })
    }
  }
  plate(3.39, ['ARMENIAN SOCIETY FOR', 'FRIENDSHIP AND CULTURAL', 'RELATIONS WITH FOREIGN COUNTRIES'])
  plate(2.89, ['ԱՐՏԱՍԱՀՄԱՆՅԱՆ ԵՐԿՐՆԵՐԻ ՀԵՏ', 'ԲԱՐԵԿԱՄՈՒԹՅԱՆ ԵՎ ՄՇԱԿՈՒԹԱՅԻՆ', 'ԿԱՊԻ ՀԱՅԿԱԿԱՆ ԸՆԿԵՐՈՒԹՅՈՒՆ'])
}

// ---- Pavement ----
const fence = 2 // from the wall
function pavement(w, kit) {
  const L = kit.levels,
    { ALWAYS, MIDDLE, NEAR, FAR } = L,
    from = bay.w,
    to = w.length - bay.w
  // The sunken yard before the seven axes, behind a kerb, two sheds and a fence
  w.solid({ x: (from + to) / 2, z: 1.05, w: to - from, d: 2.1, h: 1.1, name: 'yard' })
  w.box({ x: (from + to) / 2, y: -0.1, z: fence - 0.12, w: to - from, h: 0.26, d: 0.24, tone: 'basalt', kind: 'plaster', faces: 'fkt' })
  w.quad([[from, 0.03, fence - 0.1], [to, 0.03, fence - 0.1], [to, 0.03, 0.1], [from, 0.03, 0.1]], 0x4d4a48, { kind: 'plaster' })
  const brown = 0x6e6163,
    lid = 0xa39ca4
  for (const x of [7.8, 10.4]) {
    const wide = 1.62,
      f = fence + 0.02
    w.box({ x, y: 0, z: f - 1, w: wide, h: 1.58, d: 1, tone: brown, kind: 'metal', faces: 'flrk' })
    w.sheet(x, 0.1, f + 0.012, 0.025, 1.45, cut, MIDDLE)
    w.box({ x: x + 0.1, y: 0.95, z: f, w: 0.04, h: 0.1, d: 0.04, tone: 'iron', level: NEAR })
    const p = (u, y, z) => [x + (u * (wide + 0.24)) / 2, y, f - 0.5 + z]
    for (const s of pair) w.quad([p(-1, 1.56, s * 0.66), p(1, 1.56, s * 0.66), p(1, 1.86, 0), p(-1, 1.86, 0)], lid, { kind: 'metal' })
    for (const u of pair) w.quad([p(u, 1.56, 0.66), p(u, 1.56, -0.66), p(u, 1.86, 0), p(u, 1.86, 0)], brown, { kind: 'metal', level: MIDDLE })
  }
  peacocks(w, 9.1, fence - 0.1, L)
  // Fence: posts of stone, thin bars that end in a curl
  const posts = [11.45, 15.2, 18.9]
  for (const x of posts) {
    w.box({ x, y: 0, z: fence - 0.17, w: 0.36, h: 0.82, d: 0.34, tone: 'basalt', kind: 'rough', course: 0.4, faces: 'flrk' })
    w.box({ x, y: 0.82, z: fence - 0.2, w: 0.44, h: 0.1, d: 0.4, tone: 'basalt', kind: 'plaster', faces: 'flrkt', level: MIDDLE })
  }
  for (const [a, b] of [[posts[0] + 0.18, posts[1] - 0.18], [posts[1] + 0.18, posts[2] - 0.18], [posts[2] + 0.18, to]]) {
    const x = (a + b) / 2,
      n = Math.round((b - a) / 0.17)
    for (const y of [0.22, 0.62]) w.box({ x, y, z: fence - 0.02, w: b - a, h: 0.035, d: 0.035, tone: 'iron', faces: 'fktb', level: y > 0.5 ? ALWAYS : MIDDLE })
    w.sheet(x, 0.2, fence, b - a, 0.45, 'iron', FAR)
    for (let i = 0; i < n; i++) {
      const u = a + ((i + 0.5) * (b - a)) / n,
        tall = i % 2 ? 0.8 : 0.72
      w.box({ x: u, y: 0.16, z: fence - 0.01, w: 0.022, h: tall - 0.16, d: 0.022, tone: 'iron', faces: 'flr', level: MIDDLE })
      if (i % 2) w.box({ x: u + 0.035, y: tall - 0.03, z: fence - 0.01, w: 0.09, h: 0.03, d: 0.022, tone: 'iron', faces: 'ftb', level: NEAR })
    }
  }
  // Soil at the kerb around the old trees, a young one and the lantern
  for (const [a, b] of [[-0.6, 2.7], [9.3, 18.4]]) w.quad([[a, 0.015, 9.2], [b, 0.015, 9.2], [b, 0.015, 7.7], [a, 0.015, 7.7]], 0x5a4a3b, { kind: 'plaster', level: MIDDLE })
  for (const [x, h, lean, thick] of [[1.05, 11, -0.25, 1], [10.4, 12, -0.15, 1], [13.1, 11.5, -0.3, 1.05], [17.3, 9, -0.5, 0.65]]) pruned(w, x, 8.4, h, lean, L, thick)
  w.lantern({ x: 8, z: 8.5, style: 'wheel' })
}
// The trees of this street are cut back hard every few years: a thick trunk, some
// stumps and long thin shoots. The photos of December show them bare, and so one sees
// the house through them.
function pruned(w, x, z, h, lean, { MIDDLE, CAST }, thick = 1) {
  const s = w.spot(x, z),
    k = (n) => noise(s.seed + n * 1.7)
  s.solid({ w: 0.4, d: 0.4, h: 2.5, name: 'tree' })
  if (w.kit.pen.dry) return
  const bark = { tone: 0x4f4b47 },
    fork = [lean, h * 0.27, (k(1) - 0.5) * 0.2],
    r = 0.24 * thick
  // The trunk gets thicker again where it was cut.
  const neck = fork.map((v) => v * 0.8),
    cap = [fork[0], fork[1] + r, fork[2]]
  s.limb([0, -0.1, 0], neck, r * 1.15, r * 0.84, { ...bark, sides: 7 })
  s.limb(neck, fork, r * 0.84, r * 0.96, { ...bark, sides: 7 })
  s.limb(fork, cap, r * 0.96, r * 0.5, { ...bark, sides: 7, level: MIDDLE })
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + k(2) * 6,
      stump = [fork[0] + Math.cos(a) * h * 0.075, h * (0.38 + 0.08 * k(3 + i)), fork[2] + Math.sin(a) * h * 0.075]
    s.limb(fork, stump, r * 0.72, r * 0.55, { ...bark, sides: 6 })
    for (let j = 0; j < 3; j++) {
      const b = a + (j - 1) * 0.9 + (k(6 + i * 3 + j) - 0.5) * 0.5,
        out = h * (0.09 + 0.05 * k(20 + i * 3 + j)),
        tip = [stump[0] + Math.cos(b) * out, h * (0.72 + 0.27 * k(30 + i * 3 + j)), stump[2] + Math.sin(b) * out],
        mid = [0, 1, 2].map((q) => stump[q] + (tip[q] - stump[q]) * 0.5 + (q === 1 ? 0 : (k(40 + i * 3 + j + q) - 0.5) * 0.4 * thick))
      s.limb(stump, mid, r * 0.26, r * 0.16, { ...bark, sides: 4 })
      s.limb(mid, tip, r * 0.16, r * 0.05, { ...bark, sides: 3, level: MIDDLE })
      for (let t = 0; t < 5; t++) {
        const from = mid.map((v, q) => v + (tip[q] - v) * (t / 5)),
          c = b + (t % 2 ? 1 : -1) * (0.7 + 0.5 * k(50 + i * 9 + j * 3 + t)),
          l = h * (0.08 + 0.06 * k(90 + i * 9 + j * 3 + t)),
          to = [from[0] + Math.cos(c) * l * 0.8, from[1] + l * 1.1, from[2] + Math.sin(c) * l * 0.8],
          side = (f, turn, up) => s.limb(from.map((v, q) => v + (to[q] - v) * f), [from[0] + (to[0] - from[0]) * f + Math.cos(c + turn) * l * 0.5, from[1] + (to[1] - from[1]) * f + l * up, from[2] + (to[2] - from[2]) * f + Math.sin(c + turn) * l * 0.5], 0.011, 0.004, { ...bark, sides: 3, level: MIDDLE })
        s.limb(from, to, 0.02, 0.006, { ...bark, sides: 3, level: CAST })
        side(0.35, 1.2, 0.5)
        side(0.6, -1, 0.7)
      }
    }
  }
}
// The dark stone with two peacocks that stands in an iron frame between the sheds.
function peacocks(w, x, z, { ALWAYS, MIDDLE, NEAR }) {
  const y = 0.42,
    dark = 0x453b37
  w.box({ x, y, z, w: 0.66, h: 1, d: 0.1, tone: dark, kind: 'plaster', faces: 'flrtkb' })
  // The birds look at the house, the street sees the plain back of the stone.
  for (const s of pair) {
    for (const [v, h] of [[0.02, 0.24], [0.8, 0.17]]) w.quad([[x + s * 0.32, y + v, z - 0.012], [x + s * 0.18, y + v, z - 0.012], [x + s * 0.18, y + v + h, z - 0.012], [x + s * 0.32, y + v + h, z - 0.012]], dark, { kind: 'carved', level: NEAR, uv: [[0, 1.001], [0.25, 1.001], [0.25, 1.999], [0, 1.999]] })
    for (let i = 0; i < 7; i++) {
      const a = -0.5 + i * 0.36,
        c = [x + s * 0.12, y + 0.5]
      const p = (t, r) => [c[0] + s * Math.cos(t) * r, c[1] + Math.sin(t) * r, z - 0.012]
      w.quad([p(a - 0.05, 0.05), p(a + 0.05, 0.05), p(a + 0.11, 0.19), p(a - 0.11, 0.19)], 0x6a5e57, { level: NEAR })
    }
    // Iron scrolls that hold it
    const line = [[0.36, 0.28], [0.36, 0.62], [0.42, 0.74], [0.36, 0.9], [0.36, 1.2], [0.42, 1.36], [0.47, 1.2]]
    for (let i = 1; i < line.length; i++) w.limb([x + s * line[i - 1][0], line[i - 1][1], z + 0.05], [x + s * line[i][0], line[i][1], z + 0.05], 0.014, 0.014, { sides: 3, tone: 'iron', kind: 'metal', level: NEAR })
  }
  for (const v of [0.24, 0.36]) w.box({ x, y: v, z: z + 0.04, w: 0.96, h: 0.025, d: 0.025, tone: 'iron', faces: 'fktb', level: v > 0.3 ? ALWAYS : MIDDLE })
}

const parts = { middle: middlePart, left: leftBay, right: rightBay, pavement, alleySide, plainSide }
