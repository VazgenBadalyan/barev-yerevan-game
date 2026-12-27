// The twin houses at the crossing of Nalbandyan and Tumanyan Streets: numbers 21 and 23,
// painted red and salmon with trims of black tuff. Each stands around a small court that
// opens to the crossing: three floors in the middle, wings of two floors, and in both
// corners a dark portal with an arched window over white stairs.
//
// Seen in photos on Wikimedia Commons: "Նալբանդյան փող. 21, բնակելի շենք" and "Bnakeli
// Nalbandyan 21" (1) to (3), "Building, Nalbandyan 23" and (1), (2) by Armineaghayan, 2013
// and 2015, and "Yerevan 21 Nalbandian St." 01 to 05, "Yerevan 23 Nalbandian St." 01, 02
// by Beko, 2013. Guesses are marked: the street end of number 23 towards Nalbandyan.
const one = 31869257
const wing = 582499571 // its right wing, a building of its own on the map
const other = 32804448

export const takes = [
  [one, 1, 2, 3, 4],
  [wing, 3, 4],
  [other, 0, 1, 2, 3, 10],
]
// Both courts are paved. Beds and washing lines of an ordinary yard have no place here.
export const clear = [
  { from: [-5676, 3434], to: [-5650, 3434.5], width: 15, keep: ['trees', 'lamps'], pave: true },
  { from: [-5631, 3398], to: [-5632, 3414], width: 14, keep: ['trees', 'lamps'], pave: true },
]
const red = { wall: 0xd29884, trim: 0x5c5551 }
const salmon = { wall: 0xd3a288, trim: 0x5c5551 }
export const places = [
  { name: 'Nalbandyan 21, middle of the court', wall: [one, 4], left: [one, 3], right: [wing, 3], part: middle, paint: red, balcony: [2] },
  { name: 'Nalbandyan 21, left wing', wall: [one, 3], part: flank, paint: red, open: -1 },
  { name: 'Nalbandyan 21, right wing', wall: [wing, 3], part: flank, paint: red, open: 1, shop: 'ՍՐՃԱՐԱՆ' },
  { name: 'Nalbandyan 21, Nalbandyan Street', wall: [one, 2], part: end, paint: red, open: 1, number: '21', words: ['ՀԱԳՈՒՍՏ', 'ՏՈՒՐԻԶՄ'] },
  { name: 'Nalbandyan 21, side to number 19', wall: [one, 1], part: plain, paint: red },
  { name: 'Nalbandyan 21, Tumanyan Street', wall: [wing, 4], part: end, paint: red, open: -1, number: '21', words: ['ԳՐԱՏՈՒՆ', 'ՍՐՃԱՐԱՆ'] },
  { name: 'Fountain before Nalbandyan 21', spot: [-5666.3, 3434.4], look: 276, part: fountain },
  { name: 'Nalbandyan 23, middle of the court', wall: [other, 1], left: [other, 0], right: [other, 2], part: middle, paint: salmon, balcony: [0, 2], shop: true },
  { name: 'Nalbandyan 23, left wing', wall: [other, 0], part: flank, paint: salmon, open: -1 },
  { name: 'Nalbandyan 23, right wing', wall: [other, 2], part: flank, paint: salmon, open: 1 },
  { name: 'Nalbandyan 23, Tumanyan Street', wall: [other, 10], part: end, paint: salmon, open: 1, number: '23', words: ['ԾԱՂԻԿՆԵՐ', 'ԽԱՆՈՒԹ'] },
  { name: 'Nalbandyan 23, Nalbandyan Street', wall: [other, 3], part: end, paint: salmon, open: -1, number: '23', words: ['ՍՐՃԱՐԱՆ', 'ՀԱԳՈՒՍՏ'] },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const basalt = 0x767069 // rough foot
const slab = 0x8c8880
const white = 0xd2ccc0 // rails and stairs
const brick = 0xb28d72
const base = 1.4 // foot, and the landings before the portals
const rows = [[2.15, 2], [5.75, 1.95], [9.15, 1.85]]
const cut = 1.75 // the portals cut the corners of the court this far from them

function shifted(w, kit, z, from = 0, to = w.length, height = w.height) {
  const [a, b] = [from, to].map((x) => {
    const p = w.at(x, z)
    return [p.x, p.z]
  })
  const l = kit.line(a, b, height)
  l.Y = w.Y
  return l
}
// Smooth paint on a rough foot, two black belts between the floors, a black eave.
function skin(w, { wall, trim }, eave = w.height) {
  const L = w.length
  w.stone({ tone: wall, kind: 'plaster' })
  w.plinth({ tone: basalt, top: base, out: 0.1, kind: 'rough', course: 0.46 })
  w.band({ y: base, h: 0.14, out: 0.13, tone: trim })
  belts(w, trim, 0, L)
  w.cornice({ y: eave, h: 0.5, out: 0.62, tone: trim })
}
function belts(w, tone, from, to) {
  w.band({ y: 5, h: 0.12, out: 0.07, tone, from, to })
  w.band({ y: 5.6, h: 0.14, out: 0.1, tone, from, to })
}
function pane(w, x, j, o = {}) {
  const [y, h] = rows[j]
  w.window({ x, y, w: 1.12, h, frame: 'white', sill: null, seed: x * 3 + j * 7, ...o })
}
// Stone rail between two points of a wall frame, also on a slope.
function rail(w, kit, [x0, y0, z0], [x1, y1, z1], tone = white) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels
  const l = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(2, Math.round(l / 0.27)),
    [u, v] = [(-(z1 - z0) / l) * 0.09, ((x1 - x0) / l) * 0.09]
  for (const [lo, hi, level] of [[0, 0.1, MIDDLE], [0.68, 0.82, ALWAYS]])
    for (const s of [1, -1]) {
      const p = [[x0 + u * s, y0 + lo, z0 + v * s], [x1 + u * s, y1 + lo, z1 + v * s], [x1 + u * s, y1 + hi, z1 + v * s], [x0 + u * s, y0 + hi, z0 + v * s]]
      w.quad(s > 0 ? p : [p[1], p[0], p[3], p[2]], tone, { level })
      if (s > 0) w.quad([p[3], p[2], [x1 - u, y1 + hi, z1 - v], [x0 - u, y0 + hi, z0 - v]], tone, { level })
    }
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      [x, y, z] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t]
    w.post({ x, y: y + 0.1, z, r: 0.05, top: 0.085, h: 0.26, sides: 4, tone, level: NEAR })
    w.post({ x, y: y + 0.36, z, r: 0.085, top: 0.045, h: 0.32, sides: 4, tone, level: NEAR })
  }
}
const newel = (w, x, y, z, tone = white) => w.box({ x, y: y - 0.1, z: z - 0.14, w: 0.28, h: 1.02, d: 0.28, tone, faces: 'flrkt' })

// The corner of the court: a slanted dark portal, an arched window, a raised room on top.
function portal(p, kit, { wall, trim }) {
  const { MIDDLE } = kit.levels,
    W = p.length,
    m = W / 2,
    H = p.height
  p.stone({ tone: wall, kind: 'plaster', top: H + 2.1 })
  p.plinth({ tone: basalt, top: base, out: 0.08, kind: 'rough' })
  // Dark blocks from the landing to the eave.
  for (const s of [-1, 1]) p.box({ x: m + s * 1.08, y: base, w: 0.56, h: 7.05, d: 0.16, tone: trim, kind: 'ashlar', course: 0.5, faces: 'flrt' })
  p.box({ x: m, y: 4.35, w: 1.62, h: 0.5, d: 0.14, tone: trim, kind: 'ashlar', course: 0.5, faces: 'fb' })
  p.box({ x: m, y: 7.95, w: 1.62, h: 0.5, d: 0.1, tone: trim, kind: 'ashlar', course: 0.5, faces: 'fb' })
  // The kit would add steps to a door this high, so it is a tall window with a wooden foot.
  p.window({ x: m, y: base + 0.08, w: 1.5, h: 2.85, panes: 'cross', frame: 0x4a3429, sill: null, goods: 'lobby', depth: 0.32 })
  for (const s of [-1, 1]) p.box({ x: m + s * 0.37, y: base + 0.1, z: -0.3, w: 0.7, h: 1, d: 0.07, tone: 0x4a3429, kind: 'wood', faces: 'f' })
  rail(p, kit, [m - 0.8, 4.85, 0.06], [m + 0.8, 4.85, 0.06], 0xb98f7e)
  p.window({ x: m, y: 5.68, w: 1.45, h: 2.3, arch: true, panes: 'cross', frame: 'white', sill: null, goods: 'home' })
  p.cornice({ y: H, h: 0.5, out: 0.55, tone: trim })
  // Raised room with one window under a sloping sheet roof.
  p.box({ x: m, y: H - 0.1, z: -3, w: W, h: 2.2, d: 2.98, tone: wall, kind: 'plaster', faces: 'lrk' })
  p.window({ x: m, y: H + 0.35, w: 0.95, h: 1.3, frame: 'white', sill: null, depth: 0.1 })
  p.quad([[-0.25, H + 2.05, 0.45], [W + 0.25, H + 2.05, 0.45], [W + 0.25, H + 2.7, -3.1], [-0.25, H + 2.7, -3.1]], 0x6d6660, { kind: 'metal' })
  p.box({ x: m, y: H + 1.93, z: 0, w: W + 0.5, h: 0.13, d: 0.46, tone: trim, faces: 'flrb' })
  // Landing with an arch under it.
  const f = shifted(p, kit, 1.7, -0.1, W + 0.1, base)
  f.stone({ tone: basalt, kind: 'rough', course: 0.4, bottom: -0.4, top: base })
  f.hole({ x: f.length / 2, y: -0.3, w: 1.7, h: 1.25, arch: true, depth: 0.35, tone: 0x3a3735 })
  f.quad([[f.length / 2 - 0.86, -0.3, -0.34], [f.length / 2 + 0.86, -0.3, -0.34], [f.length / 2 + 0.86, 1, -0.34], [f.length / 2 - 0.86, 1, -0.34]], 0x2b2927, { level: MIDDLE })
  p.box({ x: m, y: -0.3, z: 0, w: W + 0.2, h: base + 0.29, d: 1.66, tone: basalt, kind: 'rough', faces: 'lr' })
  p.box({ x: m, y: base - 0.02, z: 0, w: W + 0.3, h: 0.1, d: 1.78, tone: slab, faces: 'flrt' })
  p.solid({ x: m, z: 0.85, w: W, d: 1.6, h: base, name: 'landing' })
}

// The middle of the court: three floors, the third one on top of the roof of the block.
function middle(w, kit, { left, right, paint, balcony, shop }) {
  const { ALWAYS, MIDDLE } = kit.levels,
    L = w.length,
    H = w.height,
    top = 12.3
  const { wall, trim } = paint
  w.stone({ tone: wall, kind: 'plaster' })
  w.plinth({ tone: basalt, top: base, out: 0.1, kind: 'rough', course: 0.46 })
  w.band({ y: base, h: 0.14, out: 0.13, tone: trim })
  belts(w, trim, cut, L - cut)
  const xs = Array.from({ length: 4 }, (_, i) => cut + ((i + 0.5) * (L - 2 * cut)) / 4)
  // Third floor, a hand's breadth forward so that the edge of the old roof stays hidden.
  const u = shifted(w, kit, 0.2, cut - 0.3, L - cut + 0.3, top),
    k = cut - 0.3
  u.stone({ tone: wall, kind: 'plaster', bottom: H - 0.55, top })
  w.box({ x: L / 2, y: H - 0.55, z: -9, w: L - 2 * k, h: top - H + 0.55, d: 9.2, tone: wall, kind: 'plaster', faces: 'lrk' })
  w.box({ x: L / 2, y: H - 0.55, z: 0, w: L - 2 * k, h: 0.02, d: 0.2, tone: trim, faces: 'b' })
  for (const [i, x] of xs.entries()) {
    const perch = balcony.includes(i) || (i === 3 && balcony.includes(0))
    for (const j of [0, 1]) if (j || !shop || i > 1) pane(w, x, j, { grille: shop && !j, goods: j ? 'home' : 'office' })
    if (perch) {
      u.window({ x: x - k, y: 8.98, w: 1.1, h: 2.05, panes: 'vent', frame: 'white', sill: null, depth: 0.12, seed: i })
      u.balcony({ x: x - k, y: 8.95, w: 2.3, out: 0.95, h: 0.95, style: 'iron', tone: wall })
    } else {
      u.window({ x: x - k, y: 9.15, w: 1.1, h: 1.85, frame: 'white', sill: null, depth: 0.12, seed: i })
      u.box({ x: x - k, y: 9.02, w: 1.35, h: 0.12, d: 0.1, tone: trim, faces: 'flrtb', level: MIDDLE })
    }
    // Black key stones.
    u.box({ x: x - k, y: 11.05, w: 0.3, h: 0.42, d: 0.11, tone: trim, faces: 'flrb', level: MIDDLE })
    if (i < 2 || !shop) w.window({ x, y: 0.3, w: 1.05, h: 0.75, panes: 'two', frame: 'white', sill: null, grille: i % 2 === 1, goods: 'papered', seed: i })
  }
  if (shop) {
    // A shop across two windows, clothes were sold here in 2013.
    const x = (xs[0] + xs[1]) / 2
    w.window({ x, y: 2, w: 3.7, h: 2.3, panes: 'three', frame: 'iron', sill: null, goods: 'clothes' })
    w.sign({ x, y: 4.36, w: 3.9, h: 0.56, text: 'ՀԱԳՈՒՍՏ', style: 'board', bg: '#1a1b1d' })
  }
  // Low hipped roof of sheet metal and brick chimneys.
  const [a, b, z0, z1, r] = [k - 0.55, L - k + 0.55, 0.8, -9.5, 1.5],
    ridge = [a + 4.2, b - 4.2]
  u.cornice({ y: top, h: 0.5, out: 0.62, tone: trim })
  const sheet = 0x77716a
  const hip = (...q) => w.quad(q, sheet, { kind: 'metal', level: ALWAYS })
  hip([a, top, z0], [b, top, z0], [ridge[1], top + r, -4.3], [ridge[0], top + r, -4.3])
  hip([b, top, z1], [a, top, z1], [ridge[0], top + r, -4.3], [ridge[1], top + r, -4.3])
  hip([a, top, z1], [a, top, z0], [ridge[0], top + r, -4.3], [ridge[0], top + r, -4.3])
  hip([b, top, z0], [b, top, z1], [ridge[1], top + r, -4.3], [ridge[1], top + r, -4.3])
  for (const [x, wide] of [[L * 0.3, 0.8], [L * 0.52, 1.5], [L * 0.76, 0.9]]) {
    w.box({ x, y: top + 0.5, z: -3.7, w: wide, h: 1.9, d: 0.75, tone: brick, kind: 'ashlar', course: 0.14, faces: 'flrk' })
    w.box({ x, y: top + 2.4, z: -3.8, w: wide + 0.2, h: 0.16, d: 0.95, tone: brick, faces: 'flrktb' })
  }
  // Both corners.
  const [wl, wr] = [kit.wall(...left), kit.wall(...right)]
  const point = (at, x) => {
    const q = at.at(x)
    return [q.x, q.z]
  }
  for (const s of [-1, 1]) {
    const p = s < 0 ? kit.line(point(wl, wl.length - cut), point(w, cut), H) : kit.line(point(w, L - cut), point(wr, cut), H)
    p.Y = w.Y
    portal(p, kit, paint)
    stairs(w, kit, s < 0 ? (x) => x : (x) => L - x, s)
  }
  w.aircon({ x: L / 2, y: 7.9 })
  w.pipe({ x: cut + 0.12, from: 1.6, to: 8.6, tone: 0xa9a7a3 })
  w.pipe({ x: L - cut - 0.12, from: 1.6, to: 8.6, tone: 0xa9a7a3 })
}
// Stairs from the landing along the wall, down towards the middle.
function stairs(w, kit, fx, s) {
  const { ALWAYS, MIDDLE } = kit.levels,
    n = 7,
    go = 0.28,
    x0 = cut + 0.95,
    zs = [0.12, 1.62]
  const wide = zs[1] - zs[0]
  const block = (from, to, h, level) => w.box({ x: (fx(from) + fx(to)) / 2, y: -0.3, z: zs[0], w: Math.abs(to - from), h: h + 0.3, d: wide, tone: basalt, kind: 'plaster', faces: s < 0 ? 'frt' : 'flt', level })
  block(cut - 0.2, x0, base + 0.07, ALWAYS)
  for (let i = 0; i < n; i++) block(x0 + i * go, x0 + (i + 1) * go, (base * (n - i)) / (n + 1), ALWAYS)
  const foot = x0 + n * go
  rail(w, kit, [fx(x0 - 0.1), base + 0.08, zs[1]], [fx(foot), 0.18, zs[1]])
  newel(w, fx(foot + 0.1), 0.05, zs[1])
  newel(w, fx(x0 - 0.2), base + 0.08, zs[1])
  // The rail on the landing, along the slanted front.
  const c = 0.42 * 1.62 // the corner of the landing seen from the wall
  rail(w, kit, [fx(cut + c - 0.12), base + 0.08, 1.52], [fx(x0 - 0.2), base + 0.08, zs[1]])
  rail(w, kit, [fx(cut + c - 0.1), base + 0.08, 1.52], [fx(cut + c - 3.05), base + 0.08, 1.52 + 1.3])
  newel(w, fx(cut + c - 3.05), base + 0.08, 1.52 + 1.3)
  w.solid({ x: (fx(cut) + fx(foot)) / 2, z: 0.85, w: foot - cut, d: wide + 0.15, h: 1.2, name: 'stairs' })
  void MIDDLE
}

// Open room behind an arch on the top floor of the wings, on their street side.
function loggia(w, kit, x, wide, paint) {
  const y = 5.75,
    h = 2.5
  w.hole({ x, y, w: wide, h, arch: 0.75, depth: 1.1, tone: paint.wall })
  const back = shifted(w, kit, -1.1, x - wide / 2 - 0.02, x + wide / 2 + 0.02, 8.4)
  back.stone({ tone: 0xb9a08e, kind: 'plaster', bottom: y - 0.05, top: 8.35 })
  back.window({ x: back.length / 2, y: y + 0.02, w: 1.1, h: 2, panes: 'vent', frame: 'white', sill: null, depth: 0.08 })
  w.quad([[x - wide / 2, y, -1.1], [x - wide / 2, y, 0], [x + wide / 2, y, 0], [x + wide / 2, y, -1.1]].reverse(), slab)
  rail(w, kit, [x - wide / 2, y, -0.12], [x + wide / 2, y, -0.12], 0xb3aca0)
}
// Two floors on the court side. The bay at the street end is an open arch upstairs.
function flank(w, kit, { paint, open, shop }) {
  const L = w.length,
    H = w.height
  skin(w, paint)
  const n = L > 11 ? 3 : 2,
    [from, to] = open > 0 ? [cut + 0.6, L - 0.4] : [0.4, L - cut - 0.6]
  // open: 1 when the street end is on the right side.
  const xs = Array.from({ length: n }, (_, i) => from + ((i + 0.5) * (to - from)) / n)
  const last = open > 0 ? n - 1 : 0
  for (const [i, x] of xs.entries()) {
    if (i === last) {
      loggia(w, kit, x, 2.1, paint)
      if (shop) {
        w.awning({ x, y: 3.3, w: 3, out: 1.1, drop: 0.4, tone: 'wine' })
        w.display({ x, w: 2.6, y: 0.4, h: 2.3, goods: 'cafe', frame: 'iron', bays: 2 })
        w.sign({ x, y: 3.4, w: 2.8, h: 0.5, text: shop, style: 'board', bg: 'iron' })
        continue
      }
    } else pane(w, x, 1)
    pane(w, x, 0, { goods: i ? 'home' : 'office' })
    w.window({ x, y: 0.3, w: 1.1, h: 0.75, frame: 'white', sill: null, goods: 'papered', seed: i })
  }
  w.aircon({ x: (xs[0] + xs[1]) / 2, y: 2.3 })
  chimney(w, kit, L * 0.45, H)
}
// The ends at the streets: two shops in the dark foot, open arches on the court side.
function end(w, kit, { paint, open, words, number }) {
  const { MIDDLE } = kit.levels,
    { wall, trim } = paint,
    L = w.length,
    H = w.height,
    half = L / 2,
    c = (u) => (open > 0 ? u : L - u) // u runs from the neighbour to the court
  w.stone({ tone: wall, kind: 'plaster' })
  w.stone({ tone: basalt, kind: 'rough', course: 0.46, top: 2.5, out: 0.1 })
  belts(w, trim, 0, L)
  w.cornice({ y: H, h: 0.5, out: 0.62, tone: trim })
  const goods = { ՀԱԳՈՒՍՏ: 'clothes', ՏՈՒՐԻԶՄ: 'office', ԳՐԱՏՈՒՆ: 'books', ՍՐՃԱՐԱՆ: 'cafe', ԾԱՂԻԿՆԵՐ: 'flowers', ԽԱՆՈՒԹ: 'grocery' }
  for (const [i, text] of words.entries()) {
    const x = c(half * (i + 0.5))
    w.display({ x: x + 0.65, w: half * 0.46, y: 0.35, h: 1.85, goods: goods[text] ?? 'office', frame: 'iron', bays: 2 })
    w.door({ x: x - half * 0.29, w: 1.05, h: 2.15, goods: goods[text] ?? 'office' })
    w.sign({ x, y: 2.5, w: half - 0.5, h: 0.62, text, style: 'board', bg: i ? '#1f1f22' : '#b56a35' })
    // First floor, low windows above the shops.
    for (const s of [-1, 1]) w.window({ x: x + s * half * 0.24, y: 3.4, w: 1.1, h: 1.5, frame: 'white', sill: null, seed: i * 3 + s })
  }
  for (const s of [-1, 1]) pane(w, c(half * 0.5) + s * half * 0.24, 1)
  for (const s of [-1, 1]) loggia(w, kit, c(half * 1.5) + s * half * 0.235, half * 0.4, paint)
  w.pipe({ x: c(half), to: H - 0.5, tone: 0xa9a7a3 })
  w.box({ x: c(half * 1.5), y: 5.75, w: 0.3, h: 1.75, d: 0.09, tone: trim, faces: 'flr', level: MIDDLE })
  chimney(w, kit, L * 0.3, H)
  w.sign({ x: c(0.45), y: 3.7, w: 0.5, h: 0.32, text: number, style: 'plate' })
}
// A plain side with small windows.
function plain(w, kit, { paint }) {
  skin(w, paint)
  const L = w.length
  for (const [i, u] of [0.12, 0.33, 0.55, 0.78].entries()) {
    pane(w, L * u, 1, i % 3 ? {} : { w: 0.8, h: 1.3 })
    if (i !== 1) pane(w, L * u, 0, { goods: 'home' })
  }
  w.pipe({ x: L * 0.44, to: w.height - 0.4, tone: 0xa9a7a3 })
  chimney(w, kit, L * 0.6, w.height)
}
function chimney(w, kit, x, H) {
  w.box({ x, y: H, z: -4, w: 1.3, h: 2.6, d: 0.8, tone: brick, kind: 'ashlar', course: 0.14, faces: 'flrk', level: kit.levels.ALWAYS })
  w.box({ x, y: H + 2.6, z: -4.1, w: 1.5, h: 0.16, d: 1, tone: brick, faces: 'flrktb', level: kit.levels.MIDDLE })
}

// Round granite basin with a smaller one in it, benches, and white curved posts with wires
// for the vines.
function fountain(g, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    stone = 0x837b76
  const bowl = (r, y, h, sides) => {
    g.post({ y, r, h, sides, tone: stone, kind: 'ashlar' })
    const n = sides
    for (let i = 0; i < n; i++) {
      const [a, b] = [i, i + 1].map((q) => (q * 2 * Math.PI) / n),
        p = (t, k) => [Math.sin(t) * k, y + h, Math.cos(t) * k]
      g.quad([p(a, r), p(b, r), p(b, r - 0.3), p(a, r - 0.3)], 0x99918b)
    }
  }
  bowl(2.3, -0.1, 0.62, 16)
  g.disc({ y: 0.34, r: 2.02, tone: 0x5d6e70, sides: 16 })
  bowl(1.15, 0.1, 0.85, 12)
  g.disc({ y: 0.82, r: 0.88, tone: 0x5d6e70, sides: 12 })
  g.post({ y: 0.5, r: 0.24, h: 1.05, sides: 8, tone: stone })
  g.post({ y: 1.52, r: 0.28, top: 0.42, h: 0.16, sides: 8, tone: stone, level: MIDDLE })
  g.solid({ w: 4.2, d: 4.2, h: 0.5, name: 'fountain' })
  for (const [x, z, turn] of [[-6.2, -4.8, 0], [4.6, -5.6, 0]]) g.bench({ x, z, turn, tone: 0x7d4a30 })
  // Bushes by the stairs and two trees, as in the photos.
  for (const [x, z] of [[-9.6, -7.4], [2.2, -9.2], [8.8, -6.6]]) g.bush({ x, z, r: 0.75, h: 1.5 })
  for (const [x, z, h] of [[-4.6, -6.6, 8.5], [8.6, 0.5, 7.5]]) g.tree({ x, z, h, kind: 'maple' })
  // Pergola before the right portal.
  for (const x of [3.4, 6.6]) {
    let last = [x, 0, -5.2]
    for (const [y, z] of [[1.1, -5.05], [1.9, -5.15], [2.45, -5.6], [2.65, -6.4]]) {
      g.limb(last, [x, y, z], 0.1, 0.09, { tone: 0xd6d1c5, kind: 'paint', sides: 5 })
      last = [x, y, z]
    }
  }
  for (const [y, z] of [[2.05, -5.25], [2.5, -5.7], [2.68, -6.35]]) g.box({ x: 5, y, z, w: 3.6, h: 0.03, d: 0.03, tone: 'iron', level: NEAR })
}
