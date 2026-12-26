// Rio Mall, Papazyan 8, between Hrachya Kochar Street, Vahram Papazyan Street and
// the car park on its south side.
//
// Seen in photos on Wikimedia Commons (2018 and 2019): Rio Mall, Yerevan (1) and (2),
// Rio Mall Yerevan (1), (2) and (6) by Armineaghayan, Rio Mall, Yerevan by GeoO. The
// white door beside the south corner is about 2.3 m high and the wall is seven doors
// high: 16 m. The street climbs, so on Kochar Street only 12.5 m of it stand over the
// ground, as the people in the photo show. The mall has three faces. To Kochar Street: tall arched windows in frames
// of dark stone, a dark portal in the middle, a ribbon of glass under the roof. To
// Papazyan Street: two more of these windows, a long wall of glass, then a blank
// stone wall with six big posters. To the car park: a dark arcade between two screens.
// The three back sides are not in any photo: plain stone with service doors is a guess.
// The words on posters and screens are plain words, not the ones of the photos.
import { noise } from '../kit.js'

const mall = 50900022
export const takes = [[mall]]
export const places = [
  { name: 'mall, Kochar Street, left bays', wall: [mall, 11], part: north, from: 0, to: 26.9 },
  { name: 'mall, Kochar Street, portal and right bays', wall: [mall, 11], part: north, from: 26.9, to: 0 },
  { name: 'mall, Papazyan Street, arched windows', wall: [mall, 0], part: bays, from: 0, to: 19 },
  { name: 'mall, Papazyan Street, wall of glass 1', wall: [mall, 0], part: curtain, from: 19, to: 62 },
  { name: 'mall, Papazyan Street, wall of glass 2', wall: [mall, 0], part: curtain, from: 62, to: 109 },
  { name: 'mall, Papazyan Street, posters', wall: [mall, 0], part: posters, from: 109, to: 0 },
  { name: 'mall, car park, arcade', wall: [mall, 1], part: south },
  { name: 'mall, roof', wall: [mall, 0], part: roof },
  ...[2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({ name: 'mall, back ' + k, wall: [mall, k], part: back, seed: k })),
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const slabs = 0xc4b9a7 // travertine
const pale = 0xd0c6b5
const brown = 0x43342f // polished stone of the arcade
const violet = 0x64575e // dark stone on Kochar Street
const foot = 0x77777a
const gold = 0xa88a4a
const course = 0.62
const top = 11.6 // over the highest ground, at the north corner
const low = -4.3 // the ground at the car park
const side = [-1, 1]

// A net of thin golden bars before a pane.
function bars(w, kit, x, y, z, wide, high, columns, rows, colour = gold) {
  const { MIDDLE, NEAR } = kit.levels
  for (let i = 0; i <= columns; i++) {
    const edge = i === 0 || i === columns
    w.sheet(x - wide / 2 + (i * wide) / columns + (i === 0 ? 0.05 : i === columns ? -0.05 : 0), y, z, edge ? 0.1 : 0.06, high, colour, edge ? 0 : MIDDLE, 'metal')
  }
  for (let j = 0; j <= rows; j++) w.sheet(x, y + (j * (high - 0.08)) / rows, z + 0.005, wide, 0.08, colour, j % rows ? NEAR : MIDDLE, 'metal')
}
// By day the tall panes throw back the sky, blue grey, every pane a little different.
// A few stay lit from inside.
const sky = [0x8d9ca4, 0x98a6ad, 0x82929b, 0xa3afb4, 0x8a99a2]
function mirror(w, kit, x, y, z, wide, high, columns, rows, seed = 0) {
  w.sheet(x, y, z, wide, high, sky[Math.floor(noise(seed * 1.7 + x) * 3)], 0, 'metal')
  for (let i = 0; i < columns; i++)
    for (let j = 0; j < rows; j++) {
      const q = noise(seed * 5.1 + x * 0.7 + i * 3.7 + j * 9.3),
        lit = q > 0.95
      if (q < 0.3) continue
      w.sheet(x - wide / 2 + ((i + 0.5) * wide) / columns, y + (j * high) / rows, z + 0.012, wide / columns, high / rows, lit ? 0x8f7c5e : sky[Math.floor(q * 17) % 5], kit.levels.MIDDLE, lit ? 'glow' : 'metal')
    }
}
// Strings of small lamps run along the edges of the house and are lit at night.
function string(w, kit, points) {
  for (let i = 1; i < points.length; i++) {
    const [[x0, y0], [x1, y1]] = [points[i - 1], points[i]]
    const z = points[i][2] ?? 0.05
    if (x0 === x1) w.sheet(x0, Math.min(y0, y1), z, 0.05, Math.abs(y1 - y0), 0xe2d8c0, kit.levels.MIDDLE, 'glow')
    else w.sheet((x0 + x1) / 2, y0, z, Math.abs(x1 - x0), 0.05, 0xe2d8c0, kit.levels.MIDDLE, 'glow')
  }
}
// A letter of the roof sign, built of thick bars: strokes as [x0, y0, x1, y1] in
// parts of its width and height.
function letter(w, x, y, wide, high, strokes, colour, z) {
  const t = high * 0.2,
    d = 0.45
  for (const [a, b, c, e] of strokes) {
    const [x0, y0, x1, y1] = [x + a * wide, y + b * high, x + c * wide, y + e * high]
    const l = Math.hypot(x1 - x0, y1 - y0),
      [nx, ny] = [(-(y1 - y0) / l) * (t / 2), ((x1 - x0) / l) * (t / 2)]
    const q = [[x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny], [x0 + nx, y0 + ny]]
    const at = (p, v) => [p[0], p[1], v]
    w.quad(q.map((p) => at(p, z + d / 2)), colour, { kind: 'glow' })
    w.quad([q[1], q[0], q[3], q[2]].map((p) => at(p, z - d / 2)), colour, { kind: 'glow' })
    for (let i = 0; i < 4; i++) {
      const [p, r] = [q[i], q[(i + 1) % 4]]
      w.quad([at(p, z - d / 2), at(r, z - d / 2), at(r, z + d / 2), at(p, z + d / 2)], colour, { shade: 0.62, level: w.kit.levels.MIDDLE })
    }
  }
}
// The strokes of the letters Р, И and О.
const round = (n, l, r, b, t) =>
  Array.from({ length: n }, (_, i) => [i, i + 1].flatMap((k) => {
    const a = (k * 2 * Math.PI) / n + Math.PI / n
    return [(l + r) / 2 + (Math.cos(a) * (r - l)) / 2, (b + t) / 2 + (Math.sin(a) * (t - b)) / 2]
  }))
const R = [[0.1, 0, 0.1, 1], [0.1, 0.92, 0.6, 0.92], [0.6, 0.92, 0.86, 0.72], [0.86, 0.72, 0.6, 0.48], [0.6, 0.48, 0.1, 0.48]]
const I = [[0.1, 0, 0.1, 1], [0.1, 0.1, 0.9, 0.9], [0.9, 0, 0.9, 1]]
const O = round(8, 0.08, 0.92, 0.08, 0.92)
function name(w, x, y, high, z) {
  const wide = high * 0.82,
    step = high * 1.08
  if (w.kit.pen.dry) return
  for (const [i, [strokes, colour]] of [[R, 0xbd4d8a], [I, 0x3d8f9f], [O, 0xd29a35]].entries()) letter(w, x + (i - 1.5) * step + (step - wide) / 2, y, wide, high, strokes, colour, z)
  for (const u of [-1.2, -0.4, 0.4, 1.2]) w.box({ x: x + u * step, y: y - 0.6, z: z - 0.4, w: 0.08, h: 0.7, d: 0.6, tone: 0x55585b, faces: 'flrk', level: w.kit.levels.MIDDLE })
}
// Everything a face of this house has: the stone, a grey foot, a light edge on top.
function shell(w, kit, from, to, { foot: high = 0.5 } = {}) {
  w.stone({ tone: slabs, course, from, to })
  if (high != null) w.plinth({ tone: foot, kind: 'ashlar', course: 0.55, top: high, out: 0.05, from, to })
  w.band({ y: top - 0.3, h: 0.3, out: 0.12, tone: pale, from, to })
}

// ---- Kochar Street and the corner to Papazyan Street ----
// One bay: a frame of dark stone from the ground, in it a light panel with a tall
// arched window, above it a small deep window.
function bay(w, kit, c, { door = false, shop = null } = {}) {
  const { MIDDLE, NEAR } = kit.levels
  w.stone({ tone: violet, course: 0.8, from: c - 3.25, to: c + 3.25, top: 8, out: 0.12 })
  w.stone({ tone: pale, course: 0.9, from: c - 2.4, to: c + 2.4, top: 5.6, out: 0.18 })
  const wide = 3.7,
    g = Math.min(w.grade(c - 2), w.grade(c + 2)),
    y = g + (door ? 2.95 : 0.35),
    high = 4.7 - y
  w.hole({ x: c, y, w: wide, h: high, depth: 0.42, arch: 0.5 })
  w.hole({ x: c, y: 5.95, w: wide, h: 1.3, depth: 0.7 })
  if (door) w.hole({ x: c, y: g + 0.02, w: 3, h: 2.6, depth: 0.42 })
  if (kit.pen.dry) return
  if (shop) w.glass(c, y, -0.4, wide, 3, { goods: shop.goods, depth: 7 })
  mirror(w, kit, c, shop ? y + 3 : y, -0.4, wide, shop ? high - 3 : high, 4, shop ? 1 : door ? 3 : 5)
  bars(w, kit, c, y, -0.36, wide, high, 4, door ? 3 : 5)
  mirror(w, kit, c, 5.95, -0.68, wide, 1.3, 3, 1, 4)
  bars(w, kit, c, 5.95, -0.64, wide, 1.3, 3, 1)
  // Wedge stones over the arch.
  for (let i = 0; i < 9; i++) {
    const p = (k, v) => [c + ((k - 4.5) / 4.5) * (1.85 + v * 0.28), 4.22 + Math.sin((k * Math.PI) / 9) * 0.5 * (1 - v) + v * 1.1, 0.19]
    w.quad([p(i, 0.05), p(i + 1, 0.05), p(i + 1, 1), p(i, 1)], i % 2 ? 0xcfc3ad : 0xdad0bc, { kind: 'plaster', level: MIDDLE })
  }
  for (const s of side) {
    string(w, kit, [[c + s * 3.25, g + 0.4], [c + s * 3.25, 8], [c, 8]].map(([a, b]) => [a, b, 0.14]))
    w.sheet(c + s * 1.87, y, 0.2, 0.05, high - 0.5, 0xe2d8c0, NEAR, 'glow')
  }
  if (door) {
    w.glass(c, g + 0.02, -0.38, 3, 2.6, { goods: 'lobby', depth: 6, near: false })
    bars(w, kit, c, g + 0.02, -0.34, 3, 2.6, 4, 1)
    w.box({ x: c, y: g + 2.62, z: 0, w: 3.7, h: 0.34, d: 1.1, tone: gold, kind: 'metal' })
  }
  if (shop?.text) w.sign({ x: c, y: g + 3.5, z: -0.34, w: 3.2, h: 0.55, text: shop.text, style: 'letters', fg: '#f3ead6', font: 'serif' })
}
// The ribbon of glass under the roof.
function ribbon(w, kit, from, to) {
  const wide = to - from,
    x = (from + to) / 2
  w.hole({ x, y: 8.45, w: wide, h: 1.45, depth: 0.18 })
  if (kit.pen.dry) return
  mirror(w, kit, x, 8.45, -0.16, wide, 1.45, Math.round(wide / 1.15), 1, 7)
  bars(w, kit, x, 8.45, -0.12, wide, 1.45, Math.round(wide / 1.15), 1)
}
function north(w, kit, { from, to }) {
  const L = w.length
  to ||= L
  shell(w, kit, from, to)
  w.band({ y: 10.05, h: 0.3, out: 0.3, tone: pale, from, to })
  if (!kit.pen.dry) string(w, kit, [[from, 10, 0.31], [to, 10, 0.31]])
  const c = 32.2
  if (!from) {
    for (const x of [6.9, 14.9, 22.9]) bay(w, kit, x)
    ribbon(w, kit, 2.9, 26.7)
    return
  }
  for (const [i, x] of [41.5, 49.5, 57.5].entries()) bay(w, kit, x, i === 2 ? { shop: { goods: 'cafe', text: 'The Brunch' } } : {})
  ribbon(w, kit, 37.7, L - 0.02)
  portal(w, kit, c)
  if (kit.pen.dry) return
  name(w, c, top + 0.7, 3.4, -1.6)
  string(w, kit, [[L - 0.05, -1.7], [L - 0.05, 8.4]])
}
// The dark portal in the middle: a wide window over a revolving door.
function portal(w, kit, c) {
  const { MIDDLE, NEAR } = kit.levels,
    out = 0.55,
    g = w.grade(c)
  w.stone({ tone: violet, course: 0.8, from: c - 5.25, to: c + 5.25, top: 10.05, out })
  w.stone({ tone: pale, course: 0.9, from: c - 3.6, to: c + 3.6, top: 8.1, out: out + 0.06 })
  const sill = g + 3.05,
    high = 7.2 - sill
  w.hole({ x: c, y: sill, w: 5.2, h: high, depth: 0.3 })
  w.hole({ x: c, y: g + 0.02, w: 5.2, h: 2.75, depth: 0.3 })
  if (kit.pen.dry) return
  // Green leaves are printed on the pane.
  mirror(w, kit, c, sill, -0.28, 5.2, high, 4, 4, 2)
  for (let i = 0; i < 22; i++) {
    const [a, b, q] = [noise(i * 3.3), noise(i * 7.1), noise(i * 1.9)]
    const x = c + (a - 0.5) * 4.2,
      y = sill + 0.2 + b * (high - 1.6) * (a > 0.3 && a < 0.7 ? 0.35 : 1),
      r = 0.35 + q * 0.4,
      s = q > 0.5 ? 1 : -1
    w.quad([[x, y, -0.25], [x + s * r * 0.9 + 0.2, y + r * 0.5, -0.25], [x + s * r * 1.3, y + r * 1.7, -0.25], [x - s * r * 0.1 - 0.2, y + r, -0.25]], q > 0.7 ? 0x9cb36a : q > 0.35 ? 0x4f8a5b : 0x6aa7a0, { level: MIDDLE })
  }
  bars(w, kit, c, sill, -0.2, 5.2, high, 4, 4)
  // The revolving door and the panes beside it.
  w.glass(c, g + 0.02, -0.28, 5.2, 2.75, { goods: 'lobby', depth: 9, near: false })
  for (const x of [c - 2.55, c - 1.6, c + 1.6, c + 2.55]) w.box({ x, y: g, z: -0.28, w: 0.1, h: 2.75, d: 0.12, tone: gold, kind: 'metal', faces: 'flr' })
  w.box({ x: c, y: g + 2.5, z: -0.2, w: 5.2, h: 0.3, d: 1.1, tone: gold, kind: 'metal' })
  for (let i = -4; i <= 4; i++) w.box({ x: c + Math.sin(i * 0.33) * 1.5, y: g, z: -0.3 + Math.cos(i * 0.33) * 0.95, w: 0.07, h: 2.5, d: 0.07, tone: gold, kind: 'metal', faces: 'flr', level: i % 2 ? NEAR : MIDDLE })
  for (const s of side) {
    string(w, kit, [[c + s * 5.25, g + 0.4], [c + s * 5.25, 10], [c, 10]].map(([a, b]) => [a, b, out + 0.02]))
    w.sheet(c + s * 2.62, sill, out + 0.08, 0.05, high, 0xe2d8c0, NEAR, 'glow')
  }
}
function bays(w, kit, { from, to }) {
  shell(w, kit, from, to, { foot: -1.6 })
  w.band({ y: 10.05, h: 0.3, out: 0.3, tone: pale, from, to })
  bay(w, kit, 6)
  bay(w, kit, 14, { door: true })
  ribbon(w, kit, 0.02, 17.6)
  if (kit.pen.dry) return
  string(w, kit, [[from, 10, 0.31], [to, 10, 0.31]])
  w.box({ x: 18.6, y: w.grade(18.6) - 0.2, z: 0, w: 0.7, h: 3.6 - w.grade(18.6), d: 0.35, tone: gold, kind: 'metal' })
}

// ---- Papazyan Street: the wall of glass ----
const shops = [
  { x: 30.1, w: 9.4, text: 'iSpace', goods: 'phones' },
  { x: 47.3, w: 10.4, text: 'Skechers', goods: 'shoes' },
  { x: 81.2, w: 11.4, text: 'UNO Shoes', goods: 'shoes' },
  { x: 99, w: 7.6, text: 'Aray', goods: 'menswear' },
]
function curtain(w, kit, { from, to }) {
  const { MIDDLE, NEAR } = kit.levels
  shell(w, kit, from, to, { foot: null })
  const dark = from > 50, // the far half has a tinted pane behind dark bars
    end = dark ? to - 0.4 : to,
    high = 3.3, // the upper edge of the glass, and of the bay with the entrance
    peak = 7,
    n = Math.round((end - from) / 5.2),
    step = (end - from) / n
  const lo = (x) => Math.min(w.grade(x - step / 2), w.grade(x + step / 2)) + 0.25
  const tall = dark ? n - 1 : 1 // one bay goes up to the first floor
  for (let i = 0; i < n; i++) {
    const x = from + (i + 0.5) * step,
      y = lo(x)
    w.hole({ x, y, w: step + 0.001, h: (i === tall ? peak : high) - y, depth: 0.12, tone: gold })
  }
  if (kit.pen.dry) return
  for (let i = 0; i < n; i++) {
    const x = from + (i + 0.5) * step,
      y = lo(x),
      up = i === tall ? peak : high,
      mid = y + 2.9,
      shop = shops.find((s) => Math.abs(s.x - x) < s.w / 2)
    if (shop || i === tall) w.glass(x, y, -0.1, step, 2.9, { goods: shop?.goods ?? 'lobby', depth: 6, seed: i })
    else mirror(w, kit, x, y, -0.1, step, 2.9, 4, 2, i + 20)
    mirror(w, kit, x, mid, -0.1, step, high - mid, 4, 2, i)
    if (up > high) mirror(w, kit, x, high, -0.1, step, up - high, 4, 2, i + 80)
    const tone = dark ? 0x3f3a33 : gold
    for (let j = 0; j < 4; j++) w.box({ x: x - step / 2 + (j * step) / 4, y, z: -0.1, w: j ? 0.07 : 0.1, h: up - y, d: 0.13, tone, kind: 'metal', faces: 'flr', level: j ? MIDDLE : 0 })
    for (const v of [y, y + 1.45, mid, (mid + high) / 2, ...(up > high ? [high - 0.05, (high + up) / 2] : [])]) w.sheet(x, v, -0.06, step, v === mid ? 0.12 : 0.07, tone, v === mid ? 0 : v === y ? MIDDLE : NEAR, 'metal')
    if (i === tall) {
      for (const s of side) w.box({ x: x + (s * step) / 2, y: high, z: 0, w: 0.35, h: up - high + 0.2, d: 0.3, tone: gold, kind: 'metal' })
      w.box({ x, y: up, z: 0, w: step + 0.3, h: 0.25, d: 0.3, tone: gold, kind: 'metal' })
      // The way in under a flat roof.
      w.box({ x, y: y + 2.6, z: 0, w: step, h: 0.28, d: 1.5, tone: gold, kind: 'metal' })
      for (const s of side) w.box({ x: x + s * 1.4, y, z: -0.06, w: 0.09, h: 2.6, d: 0.12, tone: 0x2f2d2b, kind: 'metal', faces: 'flr' })
    }
  }
  w.box({ x: (from + end) / 2, y: high, z: 0, w: end - from, h: 0.14, d: 0.12, tone: gold, kind: 'metal' })
  w.plinth({ tone: foot, kind: 'ashlar', course: 0.55, from, to: end, top: Math.max(w.grade(from), w.grade(end)) + 0.3, out: 0.04 })
  if (dark) w.box({ x: to - 0.2, y: low - 0.2, z: 0, w: 0.4, h: 7.2 - low, d: 0.3, tone: gold, kind: 'metal', faces: 'flr' })
  for (const s of shops) if (s.x > from && s.x < to) w.sign({ x: s.x, y: lo(s.x) + 3.15, z: 0.02, w: Math.min(4.6, 0.62 * s.text.length + 0.6), h: 0.8, text: s.text, style: 'letters', fg: '#f4efe2' })
}

// ---- Papazyan Street: the blank wall with six posters ----
const sheets = [
  { bg: '#4a6f9e', fg: '#f3f1ea', text: 'ԿԻՆՈ', art: 0 },
  { bg: '#3fa3b8', fg: '#f6f3e8', text: 'ԽԱՂԵՐ', art: 1 },
  { bg: '#b3ad74', fg: '#4a4a35', text: 'ՍՐՃԱՐԱՆ', art: 2 },
  { bg: '#2c3f6e', fg: '#f0c9a0', text: 'ԳՐՔԵՐ', art: 0 },
  { bg: '#c98b93', fg: '#5a2f3a', text: 'ՀԱԳՈՒՍՏ', art: 2 },
  { bg: '#d9d5c9', fg: '#35618f', text: 'ՆՎԵՐՆԵՐ', art: 1 },
]
function posters(w, kit, { from }) {
  const { MIDDLE, NEAR } = kit.levels,
    L = w.length,
    slot = L - 5.2
  shell(w, kit, from, L, { foot: low + 1.1 })
  // A deep slot with a tall pane close to the corner.
  const sill = low + 3.6
  w.hole({ x: slot, y: sill, w: 3.2, h: 8.3, depth: 1.1 })
  w.door({ x: L - 11.6, w: 1.1, h: 2.3, y: 0.05, style: 'iron', frame: 0xd8d4ca })
  // A small shop with a window to the street, its place is on the map.
  w.display({ x: 118.2, w: 4.6, h: 2.5, y: 0.35, goods: 'fastfood', bays: 3, frame: 'graphite' })
  w.door({ x: 122.4, w: 1.2, style: 'glass', goods: 'fastfood' })
  w.sign({ x: 119.6, y: w.grade(119.6) + 3.2, z: 0, w: 5, h: 0.7, text: 'Մր.Գիրոս', style: 'board', bg: 0x2b4a6b, fg: '#f4f0e4' })
  if (kit.pen.dry) return
  mirror(w, kit, slot, sill, -1.08, 3.2, 8.3, 3, 6)
  bars(w, kit, slot, sill, -1.02, 3.2, 8.3, 3, 6)
  string(w, kit, [[slot - 1.68, sill - 0.08], [slot - 1.68, sill + 8.33], [slot + 1.68, sill + 8.33]])
  string(w, kit, [[slot + 1.68, sill + 8.33], [slot + 1.68, sill - 0.08], [slot - 1.68, sill - 0.08]])
  string(w, kit, [[L - 0.04, low + 1.1], [L - 0.04, top - 0.3]])
  // In the photos they reach down to the street. Since then a low shop has been built
  // before this wall, so they hang higher and are smaller: whole, not cut off by its roof.
  const m = 0.66
  for (const [i, s] of sheets.entries()) {
    const x = slot - 8.4 - (5 - i) * 9.1,
      [y, wide, high] = [6.95, 3.5 * m, 6.3 * m],
      z = 0.2
    w.box({ x, y: y - 0.1, z: 0, w: wide + 0.2, h: high + 0.2, d: 0.17, tone: 0x8b8e8f, kind: 'metal' })
    w.sheet(x, y, z, wide, high, s.bg)
    const o = { level: MIDDLE }
    const fg = parseInt(s.fg.slice(1), 16)
    const at = (u, v, out) => [x + u * m, y + v * m, z + out]
    if (s.art === 0) {
      w.disc({ x: x + 0.3 * m, y: y + 3.9 * m, z: z + 0.02, r: 1.15 * m, tone: fg, sides: 14, upright: true, level: MIDDLE })
      w.disc({ x: x + 0.3 * m, y: y + 3.9 * m, z: z + 0.03, r: 0.55 * m, tone: s.bg, sides: 12, upright: true, level: MIDDLE })
      w.sheet(x, y + 2.1 * m, z + 0.02, wide - 0.4, 0.1, fg, MIDDLE)
    } else if (s.art === 1) {
      for (let k = 0; k < 5; k++) w.sheet(x + (k * 0.55 - 1.1) * m, y + 2.2 * m, z + 0.02, 0.38 * m, (1.1 + noise(i * 5 + k) * 2.4) * m, k % 2 ? fg : 0xd9a24c, MIDDLE)
    } else {
      w.quad([at(-1.2, 2.3, 0.02), at(0.5, 2.3, 0.02), at(0.9, 4.9, 0.02), at(-0.5, 5.4, 0.02)], fg, o)
      w.quad([at(0.3, 2.3, 0.03), at(1.4, 2.3, 0.03), at(1.1, 4.1, 0.03), at(0.5, 4.1, 0.03)], 0xe6dcc6, o)
    }
    w.words([at(-1.6, 0.55, 0.02), at(1.6, 0.55, 0.02), at(1.6, 1.55, 0.02), at(-1.6, 1.55, 0.02)], { text: s.text, fg: s.fg, w: 3.2, h: 1, level: MIDDLE })
  }
  for (const x of [L - 1.2, 150, 128]) {
    w.box({ x, y: low + 3.1, z: 0, w: 0.08, h: 0.08, d: 0.45, tone: 0xd9d7d0, level: NEAR })
    w.box({ x, y: low + 3, z: 0.3, w: 0.13, h: 0.13, d: 0.32, tone: 0xe4e2dc, faces: 'flrtb', level: NEAR })
  }
}

// ---- The car park side ----
function south(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    L = w.length,
    mid = L / 2,
    half = 12.9, // half of the dark arcade
    pier = 1.7,
    slotY = low + 12.7,
    deep = 0.6
  const b = low, // everything here is counted from the ground of the car park
    foot1 = b + 1.15
  shell(w, kit, 0, L, { foot: foot1 })
  w.stone({ tone: brown, course: 0.75, from: mid - half, to: mid + half, top: slotY, out: 0.2 })
  const inner = mid - half - pier
  for (const s of side) w.hole({ x: mid + s * (half + inner / 2), y: foot1, w: inner, h: slotY - foot1, depth: deep })
  w.hole({ x: mid, y: slotY + 0.001, w: L - 2 * pier, h: 1.1, depth: 1 })
  const g = w.grade(mid)
  for (const i of [-1, 0, 1]) {
    const x = mid + i * 8.6
    w.hole({ x, y: b + (i ? 3.9 : 3.75), w: 5.2, h: i ? 7 : 7.15, depth: 0.75, arch: 0.75 })
    w.hole({ x, y: i ? foot1 : g + 0.02, w: 5.2, h: i ? 2.5 : 3, depth: i ? 0.35 : 0.75, tone: i ? pale : brown })
  }
  if (kit.pen.dry) return
  const o = { kind: 'ashlar', course }
  // The set back walls and the screens in front of them.
  for (const s of side) {
    const [l, r] = [mid + s * (half + inner / 2) - inner / 2, mid + s * (half + inner / 2) + inner / 2]
    w.quad([[l, foot1, -deep], [r, foot1, -deep], [r, slotY, -deep], [l, slotY, -deep]], slabs, o)
    const x = (l + r) / 2,
      [wide, high, y, z] = [6.3, 8.3, b + 3.6, 0.36]
    w.box({ x, y, z: -deep, w: wide, h: high, d: z + deep, tone: 0x8a5436, kind: 'metal' })
    const f = (e, d) => [[x - wide / 2 + e, y + e, d], [x + wide / 2 - e, y + e, d], [x + wide / 2 - e, y + high - e, d], [x - wide / 2 + e, y + high - e, d]]
    w.words(f(0.16, z + 0.01), { text: s < 0 ? 'ԲԱՐԻ\nԳԱԼՈՒՍՏ' : 'ԲԱՐԻ\nԳՆՈՒՄՆԵՐ', bg: s < 0 ? 0x4355b8 : 0x7b56a8, fg: '#f2eefb', w: wide - 0.3, h: high - 0.3, lit: true })
    for (let i = 0; i < 4; i++) w.sheet(x + (i - 1.5) * 1.5, y + 0.7 + (i % 2) * 0.35, z + 0.02, 1.1, 0.5, [0xc55c93, 0x47a0ac, 0xd9a03f, 0x7fae5c][i], MIDDLE, 'glow')
    for (const v of [1, 2.2, 3.4, 4.6, 5.8, 7]) w.box({ x: x - wide / 2 - 0.02, y: y + v, z: -0.3, w: 0.05, h: 0.7, d: 0.4, tone: 0x5a3524, faces: 'l', level: NEAR })
  }
  // The dark slot under the roof edge, its piers and small lamps.
  w.sheet(mid, slotY, -0.98, L - 2 * pier, 1.1, 0x2f2a28)
  for (const x of [-half - inner / 2, -half, -4.3, 4.3, half, half + inner / 2]) w.box({ x: mid + x, y: slotY, z: -0.98, w: 0.75, h: 1.1, d: 1, tone: slabs, kind: 'ashlar', course, faces: 'flr' })
  for (let i = 0; i < 15; i++) w.sheet(mid + ((i - 7) * (L - 8)) / 14, slotY + 0.95, -0.4, 0.16, 0.08, 0xfff0cc, NEAR, 'glow')
  for (const i of [-1, 0, 1]) {
    const x = mid + i * 8.6,
      y = b + (i ? 3.9 : 3.75),
      high = i ? 7 : 7.15
    mirror(w, kit, x, y, -0.72, 5.2, high, 5, 5, i)
    bars(w, kit, x, y, -0.66, 5.2, high, 5, 5)
    if (i) w.quad([[x - 2.6, foot1, -0.34], [x + 2.6, foot1, -0.34], [x + 2.6, foot1 + 2.5, -0.34], [x - 2.6, foot1 + 2.5, -0.34]], pale, { kind: 'ashlar', course: 0.8 })
    // The frame of each bay stands out a little and carries lamps on its edge.
    for (const s of side) {
      w.box({ x: x + s * 3.75, y: g - 0.2, z: 0.2, w: 0.9, h: slotY - g + 0.2, d: 0.22, tone: 0x3a2d29, kind: 'ashlar', course: 0.75, faces: 'flr' })
      string(w, kit, [[x + s * 3.28, foot1], [x + s * 3.28, slotY - 0.5]].map(([p, q]) => [p, q, 0.44]))
      string(w, kit, [[x + s * 4.18, foot1], [x + s * 4.18, slotY - 0.5]].map(([p, q]) => [p, q, 0.44]))
    }
    w.box({ x, y: slotY - 0.8, z: 0.2, w: 8.4, h: 0.8, d: 0.22, tone: 0x3a2d29, kind: 'ashlar', course: 0.75, faces: 'fb' })
  }
  // Glass doors under a golden roof.
  w.glass(mid, g + 0.02, -0.72, 5.2, 3, { goods: 'lobby', depth: 9, near: false })
  for (const x of [-2.55, -1.3, 0, 1.3, 2.55]) w.box({ x: mid + x, y: g, z: -0.72, w: 0.1, h: 3, d: 0.12, tone: 0x2a2523, kind: 'metal', faces: 'flr', level: MIDDLE })
  w.box({ x: mid, y: g + 3, z: -0.6, w: 7.4, h: 0.55, d: 2.9, tone: gold, kind: 'metal' })
  for (let i = -2; i <= 2; i++) w.quad([[mid + i * 1.3 - 0.15, g + 2.98, 0.9], [mid + i * 1.3 + 0.15, g + 2.98, 0.9], [mid + i * 1.3 + 0.15, g + 2.98, 1.2], [mid + i * 1.3 - 0.15, g + 2.98, 1.2]], 0xfff0cc, { kind: 'glow', level: NEAR })
  for (const x of [0.04, L - 0.04]) string(w, kit, [[x, foot1], [x, top - 0.3]])
  string(w, kit, [[0, top - 0.34, 0.14], [L, top - 0.34, 0.14]])
  name(w, mid + 1.5, top + 0.7, 3.8, -1.8)
}

// ---- Behind and above ----
function back(w, kit, { seed }) {
  const L = w.length
  shell(w, kit, 0, L, { foot: Math.max(w.grade(0), w.grade(L)) + 0.8 })
  if (L < 20) return
  for (let x = 9, i = 0; x < L - 6; x += 12.5, i++) {
    const q = noise(seed * 13 + i * 3.7)
    if (q > 0.55) w.door({ x, w: 1.3, h: 2.3, y: 0.05, style: 'iron' })
    else if (q < 0.25) w.door({ x, w: 3.2, h: 3.1, y: 0.02, style: 'iron', leaves: 2 })
    w.window({ x: x + 4.5, y: 7.4, w: 2.4, h: 1.1, frame: 'graphite', sill: null, panes: 'three', goods: 'office', seed: i })
    if (kit.pen.dry) continue
    w.box({ x: x + 5, y: 2.6 + q * 2, z: 0, w: 1.5, h: 0.9, d: 0.25, tone: 0x9a9c9c, kind: 'metal', level: kit.levels.MIDDLE })
  }
  for (let x = 3; x < L; x += 25) w.pipe({ x, from: w.grade(x) + 0.1, to: top - 0.4, tone: 0xa9a294 })
}
// A long glass ridge gives light to the inner street of the mall.
function roof(w, kit) {
  if (kit.pen.dry) return
  const [a, b, y, z] = [22, 152, top + 0.02, -21]
  for (const s of side) {
    const q = [[a, y + 1, z + s * 4], [b, y + 1, z + s * 4], [b, y + 3.2, z], [a, y + 3.2, z]]
    w.quad(s > 0 ? q : [q[1], q[0], q[3], q[2]], 0x8fa6b2, { kind: 'metal' })
    const c = [[a, y, z + s * 4], [b, y, z + s * 4], [b, y + 1, z + s * 4], [a, y + 1, z + s * 4]]
    w.quad(s > 0 ? c : [c[1], c[0], c[3], c[2]], 0xc9c7c0)
    for (let x = a; x <= b; x += 6.5) {
      const r = [[x - 0.12, y + 1.03, z + s * 4], [x + 0.12, y + 1.03, z + s * 4], [x + 0.12, y + 3.24, z], [x - 0.12, y + 3.24, z]]
      w.quad(s > 0 ? r : [r[1], r[0], r[3], r[2]], 0xdedcd5, { level: kit.levels.MIDDLE })
    }
  }
  w.quad([[a, y, z - 4], [a, y, z + 4], [a, y + 3.2, z], [a, y + 3.2, z]], 0x9db0ba, { kind: 'metal' })
  w.quad([[b, y, z + 4], [b, y, z - 4], [b, y + 3.2, z], [b, y + 3.2, z]], 0x9db0ba, { kind: 'metal' })
  for (const [x, d, wide, deep] of [[12, -9, 5, 3.4], [60, -9, 7, 3], [104, -34, 6, 4], [130, -9, 8, 3.4], [160, -30, 5, 5]]) w.box({ x, y: top, z: d - deep, w: wide, h: 2, d: deep, tone: 0xb3b4b0, kind: 'metal', faces: 'flrtk' })
}
