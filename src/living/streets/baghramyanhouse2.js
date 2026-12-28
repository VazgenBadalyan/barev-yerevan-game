// Baghramyan 2 with Moskovyan 18, the long house where the avenue begins. Drawn after
// photos on Commons: "Baghramyan Ave. Yerevan 2.jpg" and "3.jpg" by Hovic Armenia, 2005
// (CC BY 2.0), "Baghramyan avenue, Yerevan 38.jpg" (corner of Moskovyan Street) and
// "30.jpg" (the hollow corner at Isahakyan Street) by 23artashes, 2019 (CC BY-SA 4.0).
// One roof line for all three mapped parts: a foot of rough dark stone over the shops and
// a low second floor, then three floors of ochre tuff. Every eighteen metres a bay stands
// out, with a round niche over two floors and a small gable, and between two bays there
// are five columns of windows, the middle three with long balconies.
// Shop names: open map data. Guess: what stands on the third floor behind the trees, the
// side to Isahakyan Street behind its corner, and the shop windows between the names.
import { noise } from '../kit.js'

const corner = 33169074, // Moskovyan 18
  lower = 217848034, // Baghramyan 2, the half by the Opera
  upper = 217848039 // Baghramyan 2, the half by Isahakyan Street
export const takes = [
  [corner, 0, 1],
  [lower, 0],
  [upper, 0, 6, 7, 8, 9, 10],
]
// The avenue has no middle strip: photos from 2005 to 2019 show six lanes and a double
// line. The map has two one-way roads two or three metres apart, and the game plants a row
// of trees between them. These lines run there, from Isahakyan Street to Kievyan Street.
const middle = [
  [[-6154, 2497], [-6199.5, 2427], [-6234.5, 2382.5], [-6283, 2339], [-6323, 2314.5]],
  [[-6341.5, 2305.5], [-6381, 2289], [-6416, 2279], [-6620, 2244]],
  [[-6641, 2241], [-6882.5, 2205]],
  [[-6904.5, 2201.5], [-7171.5, 2186.5]],
  [[-7200.5, 2184], [-7235.5, 2178.5], [-7271.5, 2167], [-7305, 2150.5], [-7360.5, 2111.5], [-7479.5, 2012]],
  [[-7547, 1956], [-7555.5, 1952.5], [-7622, 1897.5]],
  [[-7638.5, 1884], [-7683.5, 1847], [-7730.5, 1808.5], [-7748, 1793], [-7780, 1763.5]],
]
export const clear = middle.flatMap((line) => line.slice(1).map((to, i) => ({ from: line[i], to, width: 6, keep: ['lamps', 'furniture'] })))
// x of the gabled bays, the plain columns and the columns with balconies on each wall.
export const places = [
  { name: 'Moskovyan 18, to the square', wall: [corner, 1], bays: [8.6, 24.8], plain: [5.4, 11.8, 21.6, 28, 32.2], long: [[15.1, 18.3]], from: 0, to: 34.5 },
  { name: 'the corner by the Opera', wall: [corner, 0], bays: [2.7], plain: [], long: [] },
  { name: 'Baghramyan 2, gable 4 and the shops below', wall: [lower, 0], from: 20.7, bays: [25.25], plain: [22.2, 28.3, 39.85], long: [[31.2, 34.1, 37]] },
  { name: 'Baghramyan 2, gable 3', wall: [lower, 0], to: 20.7, bays: [7.05], plain: [4.02, 10.08], long: [[13.1, 16.15, 19.2]], single: [0.98] },
  { name: 'Baghramyan 2, gable 2', wall: [upper, 0], from: 21.05, bays: [25.6], plain: [22.56, 28.63], long: [[31.67, 34.7, 37.73]] },
  { name: 'Baghramyan 2, gable 1', wall: [upper, 0], to: 21.05, bays: [7.4], plain: [3.9, 10.43], long: [[13.46, 16.5, 19.53]] },
  { name: 'the hollow corner', wall: [upper, 10], plain: [1.6], long: [[4.9]] },
  { name: 'the hollow corner, middle', wall: [upper, 9], plain: [], long: [[1.55, 4.45]] },
  { name: 'the hollow corner, left', wall: [upper, 8], plain: 2, long: [] },
  { name: 'the step at Isahakyan Street', wall: [upper, 7], plain: [], long: [] },
  { name: 'Baghramyan 2, to Isahakyan Street', wall: [upper, 6], plain: 10, long: [] },
]

const tuff = 0xa78a67 // ochre, the evening sun makes it orange
const edge = 0x8f7859 // belts, cornice and sills, darker from the rain
const foot = 0x625d56 // rough basalt
const rail = 0x3b322c
const belt = 7.95 // where the tuff begins
const floors = [9.05, 12.4, 15.75] // sills of the third to the fifth floor
const slabs = [8.3, 11.72, 15.07]
const stone = { tone: tuff, course: 0.4 }
const frames = ['white', 'white', 'white', 'walnut']
const frame = (n) => frames[Math.floor(noise(n) * 4)]

export function build(w, place, kit) {
  const from = place.from ?? 0,
    to = place.to ?? w.length,
    { bays = [], long, single = [] } = place,
    plain = Array.isArray(place.plain) ? place.plain : Array.from({ length: place.plain }, (_, i) => ((i + 0.5) * w.length) / place.plain)
  w.stone({ tone: foot, kind: 'rough', course: 0.48, from, to, top: belt })
  w.stone({ ...stone, from, to, bottom: belt })
  w.band({ y: belt - 0.1, h: 0.3, out: 0.13, tone: edge, from, to })
  crown(w, from, to, bays, kit)
  for (const [i, x] of plain.entries()) column(w, x, i + from)
  for (const x of single) column(w, x, x, { door: true })
  for (const row of long) {
    for (const x of row) if (x > from && x < to) column(w, x, x * 1.7, { door: true })
    gallery(w, row, kit.levels)
  }
  for (const x of bays) bay(w, x, kit.levels)
  street(w, place.name, from, to)
}

// Cornice with small brackets. It stops where a bay carries its own gable.
function crown(w, from, to, bays, { levels }) {
  const y = w.height,
    cuts = [from, ...bays.flatMap((x) => [x - 2.05, x + 2.05]), to]
  for (let i = 0; i < cuts.length; i += 2) {
    const [l, r] = [cuts[i], cuts[i + 1]]
    if (r - l < 0.1) continue
    w.cornice({ y, h: 0.62, out: 0.72, tone: edge, from: l, to: r })
    const n = Math.round((r - l) / 0.62)
    for (let k = 0; k < n; k++) w.box({ x: l + ((k + 0.5) * (r - l)) / n, y: y - 0.78, w: 0.2, h: 0.26, d: 0.42, tone: edge, faces: 'flrb', level: levels.NEAR })
  }
}
function column(w, x, n, { door = false } = {}) {
  for (const [i, y] of floors.entries()) {
    // The third floor has no balconies, its windows look the same everywhere.
    const tall = door && i > 0
    w.window({ x, y: tall ? slabs[i] : y, w: 1.24, h: tall ? 2.55 : 1.98, panes: 'cross', frame: frame(n + i * 7), sill: tall ? null : edge, seed: n * 3 + i })
  }
}
// A long balcony before three windows, on the fourth and on the fifth floor.
function gallery(w, row, { MIDDLE, NEAR }) {
  const l = row[0] - 1.35,
    r = row.at(-1) + 1.35,
    out = 0.95
  for (const [k, y] of slabs.slice(1).entries()) {
    const x = (l + r) / 2,
      s = r - l
    w.box({ x, y: y - 0.2, w: s, h: 0.2, d: out, tone: edge, faces: 'flrtb' })
    for (const u of [l + 0.25, ...row.slice(1).map((v, i) => (v + row[i]) / 2), r - 0.25]) {
      w.box({ x: u, y: y - 0.46, w: 0.22, h: 0.26, d: out * 0.75, tone: edge, faces: 'flrb', level: MIDDLE })
      w.box({ x: u, y: y - 0.7, w: 0.22, h: 0.24, d: out * 0.4, tone: edge, faces: 'flrb', level: MIDDLE })
    }
    bars(w, l, r, y, out, MIDDLE, NEAR)
    // Some neighbours closed their part of the railing with boards.
    for (const [i, u] of row.entries())
      if (noise(u * 3.3 + k * 9) > 0.62) w.sheet(u, y + 0.06, out - 0.02, s / row.length - 0.14, 0.78, [0x8b6a4c, 0x9a9184, 0x6f7a6d][(i + k) % 3], MIDDLE)
  }
}
function bars(w, l, r, y, out, MIDDLE, NEAR, h = 0.95) {
  const x = (l + r) / 2
  for (const v of [h - 0.05, 0.08]) w.box({ x, y: y + v, z: out - 0.07, w: r - l, h: 0.045, d: 0.045, tone: rail, faces: 'fkt', level: v > 0.5 ? undefined : MIDDLE })
  for (const u of [l + 0.03, r - 0.03]) {
    w.box({ x: u, y: y + h - 0.05, w: 0.045, h: 0.045, d: out - 0.05, tone: rail, faces: 'lrt', level: MIDDLE })
    for (const z of [0.05, 0.3, 0.55]) if (z < out - 0.15) w.box({ x: u, y, z, w: 0.02, h: h - 0.05, d: 0.02, tone: rail, faces: 'lr', level: NEAR })
  }
  const n = Math.round((r - l) / 0.16)
  for (let i = 0; i <= n; i++) w.box({ x: l + 0.03 + (i / n) * (r - l - 0.06), y, z: out - 0.06, w: 0.022, h: h - 0.05, d: 0.02, tone: rail, faces: 'fk', level: NEAR })
}
// The bay: two flat piers, a niche with a round head over two floors, a gable on top.
const bayFoot = slabs[1] - 0.25
function bay(w, x, levels) {
  const { MIDDLE } = levels,
    top = w.height,
    out = 0.32,
    half = 1.85,
    r = 1.08,
    head = 18.7,
    deep = -0.85
  w.stone({ ...stone, from: x - half, to: x + half, bottom: bayFoot, top: top - 0.05, out })
  w.hole({ x, y: slabs[1], w: 2 * r, h: head - slabs[1], arch: r, depth: 0.85, tone: edge })
  w.ring({ x, y: head - r, r: r + 0.06, t: 0.24, out: out + 0.05, tone: edge })
  // The wall at the back of the niche with its doors
  w.sheet(x, slabs[1], deep - 0.01, 2 * r, head - slabs[1], 0x89724f, undefined, 'plaster')
  for (const [i, y] of slabs.slice(1).entries()) {
    const h = i ? 2.5 : 2.4
    w.glass(x, y + 0.02, deep + 0.03, 1.3, h, { goods: 'home', seed: x + i, depth: 3.4 })
    for (const u of [-0.63, 0, 0.63]) w.sheet(x + u, y, deep + 0.06, 0.07, h, i ? 'white' : 'walnut', MIDDLE)
    for (const v of [h * 0.72, h - 0.05]) w.sheet(x, y + v, deep + 0.06, 1.33, 0.07, i ? 'white' : 'walnut', MIDDLE)
  }
  w.box({ x, y: slabs[2] - 0.2, z: deep, w: 2 * r - 0.01, h: 0.2, d: out - deep + 0.16, tone: edge, faces: 'ftb' })
  bars(w, x - r + 0.02, x + r - 0.02, slabs[2], out + 0.16, MIDDLE, levels.NEAR, 0.85)
  // Balcony at the foot of the niche
  w.box({ x, y: slabs[1] - 0.25, w: 2 * half + 0.1, h: 0.25, d: 1.15, tone: edge, faces: 'flrtb' })
  for (const s of [-1, 1]) {
    w.box({ x: x + s * 1.35, y: slabs[1] - 0.58, w: 0.34, h: 0.34, d: 0.92, tone: edge, faces: 'flrb', level: MIDDLE })
    w.box({ x: x + s * 1.35, y: slabs[1] - 0.95, w: 0.34, h: 0.38, d: 0.5, tone: edge, faces: 'flrb', level: MIDDLE })
  }
  bars(w, x - half + 0.03, x + half - 0.03, slabs[1], 1.15, MIDDLE, levels.NEAR)
  w.window({ x, y: floors[0], w: 1.24, h: 1.7, panes: 'cross', frame: frame(x), sill: edge, seed: x })
  // The gable: a flat pentagon and two slanting cornices that meet at its top
  const g = 2.05,
    rise = 1.15,
    y = top - 0.62
  for (const s of [-1, 1]) {
    const face = [[x, y, out], [x + g, y, out], [x + g, top - 0.3, out], [x, top + rise - 0.3, out]]
    w.quad(s > 0 ? face : face.map(([u, v, z]) => [2 * x - u, v, z]).reverse(), tuff, { kind: 'plaster' })
    const slope = (z, v0, v1, z2 = z) => [[x, top + rise + v0, z], [x + g + 0.12, top - 0.02 + v0, z], [x + g + 0.12, top - 0.02 + v1, z2], [x, top + rise + v1, z2]]
    const put = (points, more) => w.quad(s > 0 ? points : points.map(([u, v, z]) => [2 * x - u, v, z]).reverse(), edge, more)
    put(slope(0.98, -0.2, 0)) // the front edge
    put(slope(0.74, -0.42, -0.2), { level: MIDDLE })
    put(slope(out, -0.42, -0.42, 0.74), { shade: 0.75 })
    put(slope(0.74, -0.2, -0.2, 0.98), { shade: 0.75, level: MIDDLE })
    put(slope(0.98, 0, 0, -2.6)) // the little roof
    // Its outer cheek, down to the straight cornice
    const u = x + s * (g + 0.12)
    const cheek = [[u, top - 0.45, 0], [u, top - 0.45, 0.98], [u, top - 0.02, 0.98], [u, top - 0.02, 0]]
    w.quad(s > 0 ? cheek.map((p) => p).reverse() : cheek, edge, { level: MIDDLE })
  }
}

// ---- Ground floor and the low floor over it ----
const signs = {
  'Moskovyan 18, to the square': [
    { x: 4.95, w: 5.6, goods: 'fastfood', text: 'Cascade shawarma', bg: '#7a2c20' },
    { x: 13.9, w: 4.8, goods: 'bank', text: 'Ինեկոբանկ', bg: '#1f5b46' },
    { x: 21.6, w: 4.6, goods: 'office' },
    { x: 29.2, w: 4.8, goods: 'optics', text: 'ՕՊՏԻԿԱ', bg: '#26374f' },
  ],
  'Baghramyan 2, gable 4 and the shops below': [
    { x: 23.9, w: 3.2, goods: 'office' },
    { x: 29.98, w: 3.9, goods: 'jewellery', text: 'Gioielli', bg: '#2b2624' },
    { x: 36.33, w: 5.9, goods: 'grocery', text: 'Evrika', bg: '#8c2f25' },
  ],
  'Baghramyan 2, gable 3': [
    { x: 4, w: 3.4, goods: 'office' },
    { x: 10.4, w: 3.6, goods: 'flowers', text: 'ԾԱՂԻԿՆԵՐ', bg: '#2f4a3a' },
    { x: 16.8, w: 3.6, goods: 'pharmacy', text: 'ԴԵՂԱՏՈՒՆ', bg: '#24614a' },
  ],
  'Baghramyan 2, gable 2': [
    { x: 25.85, w: 3.8, goods: 'restaurant', text: 'Takri', bg: '#6a3a25' },
    { x: 32.2, w: 5.4, goods: 'restaurant', text: 'Samurai', bg: '#2a2628' },
  ],
  'Baghramyan 2, gable 1': [
    { x: 5.49, w: 3.4, goods: 'restaurant', text: 'Storia', bg: '#3a4a45' },
    { x: 12.34, w: 6.6, goods: 'cafe', text: 'Papaya', bg: '#b4632c' },
  ],
  'Baghramyan 2, to Isahakyan Street': [
    { x: 4, w: 4.6, goods: 'office' },
    { x: 14.4, w: 5.8, goods: 'restaurant', text: 'ՑԷՕ3', bg: '#2a2a2c' },
    { x: 24.4, w: 4.2, goods: 'cafe', text: 'ՍՐՃԱՐԱՆ', bg: '#5a3a28' },
  ],
}
function street(w, name, from, to) {
  const shops = signs[name] ?? []
  for (const { x, w: s, goods, text, bg } of shops) {
    // Glass from the pavement to the lintel: a door between two windows
    const side = (s - 1.5) / 2
    for (const k of [-1, 1]) if (side > 0.8) w.display({ x: x + k * (s / 2 - side / 2 + 0.03), w: side - 0.06, y: 0.42, h: 3.1, goods, frame: 'graphite', bays: side > 1.8 ? 2 : 1, transom: 0.7 })
    w.door({ x, w: 1.4, h: 2.4, fanlight: 1.1, goods, frame: 'graphite' })
    if (!text) continue
    w.sign({ x, y: 3.78, w: Math.min(s, text.length * 0.42 + 1.2), h: 0.55, text, bg, lit: true })
  }
  // The low floor: small windows in the rough stone, over and between the shops
  const n = Math.round((to - from) / 3.05)
  for (let i = 0; i < n; i++) {
    const x = from + ((i + 0.5) * (to - from)) / n
    if (w.length > 3) w.window({ x, y: 5.75, w: 1.2, h: 1.55, panes: 'two', frame: frame(x * 2.3), sill: null, goods: 'office', seed: x })
  }
  // Rain pipes beside the bays
  if (to === w.length && w.length > 10) w.pipe({ x: w.length - 0.25, from: 0.1, to: w.height - 0.8, tone: 0x8d8f90 })
  for (const x of [from + 2.4, from + 11.3]) if (x < to - 1 && noise(x) > 0.3) w.aircon({ x: x + 0.35, y: 8.35 })
}
