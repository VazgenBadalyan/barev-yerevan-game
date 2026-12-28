// The gate of the avenue at the Victory Bridge: two houses of orange tuff with seven
// rows of windows in the middle and lower wings, Hakob Paronyan 1 and Mashtots 4, and
// the hollow corner with columns of Mashtots 3.
//
// Seen in photos of 23artashes on Wikimedia Commons (May 2019): Mashtots Avenue
// (Yerevan) 23, 24, 34, 36, 37 (Paronyan 1), 36 and 38 (Mashtots 4), 17, 20, 22, 25
// (the grey foot, the arches, the round balcony) and 29, 33 (the corner of number 3).
// Sizes: the fronts of the towers are 22 m on the map, in the straight picture 38 their
// height is 1.14 times that, so 25 m. Floors are 3.5 m apart. The wings have a cornice
// at 17 m. The back walls and everything marked "guess" were not seen.
const paronyan1 = 1009503965
const mashtots4 = 218664812
const mashtots3 = 218635811

export const takes = [
  [paronyan1, 1, 2],
  [mashtots4, 6, 7, 8],
  [mashtots3, 1, 2, 3, 4],
]
export const places = [
  { name: 'Paronyan 1, tower', wall: [paronyan1, 2], part: tower1 },
  { name: 'Paronyan 1, roof of the tower', wall: [paronyan1, 2], part: crown1 },
  { name: 'Paronyan 1, avenue, left', wall: [paronyan1, 1], half: 0, part: wing1 },
  { name: 'Paronyan 1, avenue, right', wall: [paronyan1, 1], half: 1, part: wing1 },
  { name: 'Mashtots 4, tower', wall: [mashtots4, 7], part: tower4 },
  { name: 'Mashtots 4, roof of the tower', wall: [mashtots4, 7], part: crown4 },
  { name: 'Mashtots 4, Grigor Lusavorich Street', wall: [mashtots4, 6], part: flank4 },
  { name: 'Mashtots 4, avenue, left', wall: [mashtots4, 8], half: 0, part: wing4 },
  { name: 'Mashtots 4, avenue, right', wall: [mashtots4, 8], half: 1, part: wing4 },
  { name: 'Mashtots 3, hollow corner', wall: [mashtots3, 4], part: hollow },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const orange = 0xc09a80 // sawn tuff in the sun
const deep = 0xa3826d // bands, rings, balcony stones
const grey = 0x6f6c69 // rough blocks of the foot
const smooth = 0x8b8783 // grey stone round the shop arches
const pink = 0xc99c8e // rails and columns of the open floors
const glazing = 'white'
const old = 0x5d4130 // wooden windows nobody has changed

// A second wall z metres before a wall, with the same y = 0.
function before(w, kit, z, from = 0, to = w.length, height = w.height) {
  const [a, b] = [from, to].map((x) => {
    const p = w.at(x, z)
    return [p.x, p.z]
  })
  const l = kit.line(a, b, height)
  l.Y = w.Y
  return l
}
// The floors above the old roof. Its edge at 17 m reaches 0.11 m out of the wall, so
// they stand 0.2 m forward, on a ledge. The windows in them are shallow for the same reason.
function above(w, kit, from, to, bottom, top) {
  const u = before(w, kit, 0.2, from, to, top)
  u.stone({ tone: orange, bottom, top })
  w.box({ x: (from + to) / 2, y: bottom, z: 0, w: to - from, h: top - bottom, d: 0.195, tone: orange, kind: 'ashlar', course: 0.42, faces: 'lr' })
  w.band({ y: bottom - 0.16, h: 0.2, out: 0.32, tone: deep, from, to })
  return u
}
const frameOf = (i, j) => ((i * 5 + j * 3) % 4 ? glazing : old)
const evenly = (n, gap, middle) => Array.from({ length: n }, (_, i) => middle + (i - (n - 1) / 2) * gap)

// A round window head with a stone ring that rests on a band, as on all top floors.
function round(w, x, y, o = {}) {
  const width = o.w ?? 1.05
  w.window({ x, y, w: width, h: o.h ?? 2.05, arch: true, frame: o.frame ?? glazing, sill: null, seed: o.seed ?? x * 3, depth: o.depth ?? 0.2 })
  w.ring({ x, y: y + (o.h ?? 2.05) - width / 2, r: width / 2 + 0.2, t: 0.17, out: 0.06, tone: deep })
}
// Iron balcony on a stone slab with a door behind it.
function perch(w, x, y, o = {}) {
  w.window({ x, y: y + 0.02, w: 1.2, h: o.h ?? 2.5, arch: o.arch ?? 0, panes: 'vent', sill: null, frame: o.frame ?? glazing, seed: x + y })
  if (o.arch) w.ring({ x, y: y + (o.h ?? 2.5) - 0.6, r: 0.78, t: 0.17, out: 0.06, tone: deep })
  w.balcony({ x, y, w: o.w ?? 2.1, out: 0.85, h: 0.95, style: 'iron', tone: deep })
}
// The foot: rough blocks, a flat course on top. It follows the slope below y = 0.
// gaps: [middle, radius] of the arches that cut through its upper course.
function foot(w, from, to, top, gaps = []) {
  w.plinth({ tone: grey, top, from, to, out: 0.12, course: 0.45 })
  let x = from
  for (const [m, r] of [...gaps, ...w.passages.map((q) => [(q.from + q.to) / 2, (q.to - q.from) / 2]), [to + 9, 9]].sort((a, b) => a[0] - b[0])) {
    const end = Math.min(to, m - r)
    if (m + r < x) continue
    if (end > x + 0.05) w.band({ y: top, h: 0.16, out: 0.16, tone: smooth, from: x, to: end })
    x = m + r
  }
}
// A shop under a round arch of two orange rings on grey piers.
function vault(w, x, r, top, goods) {
  const lo = w.grade(x, 0.3) + 0.05
  w.display({ x, y: 0.05, w: 2 * r, h: top - lo, arch: true, goods, frame: 'aluminium', bays: 3, transom: 0, sill: null })
  for (const k of [0.02, 0.26]) w.ring({ x, y: top - r, r: r + k, t: 0.22, out: 0.2 - k * 0.3, tone: k > 0.1 ? orange : deep })
}
function eaves(w, from, to, y, big = 1) {
  w.cornice({ y, h: 0.75 * big, out: 0.6 * big, tone: deep, teeth: true, from, to })
}
const drain = (w, x, top) => w.pipe({ x, to: top, tone: 0x9a9793 })

// ---- Hakob Paronyan 1 ----
const side = 6.3 // each flank of the tower, one window wide
const high = 25 // cornice of the tower
const mid = 20 // terraces on the flanks

function tower1(w, kit) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels
  const L = w.length,
    [l, r] = [side, L - side],
    m = L / 2,
    xs = evenly(5, 3.55, m)
  w.stone({ tone: orange, from: 0, to: L, top: mid })
  w.stone({ tone: orange, from: l, to: r, bottom: mid, top: high })
  foot(w, 0, l, 1.75)
  foot(w, r, L, 1.75, [[L - l * 0.5, 0.75]])
  // Flanks: one narrow window on every floor, a round one on top.
  for (const x of [l * 0.5, L - l * 0.5]) {
    for (const [j, y] of [5.8, 9.2, 12.6].entries()) w.window({ x, y, w: 0.95, h: 1.75, frame: frameOf(j, 1), sill: null, seed: y })
  }
  for (const [a, b] of [[0, l], [r, L]]) round(above(w, kit, a, b, 15.4, mid), l * 0.5, 16, { w: 0.9, h: 1.8, depth: 0.06 })
  w.door({ x: L - l * 0.5, w: 1.5, h: 2.5, style: 'wood', frame: old, y: 0.05 })
  // The front stands a little forward. Its five tall niches run over three floors, the
  // wall in them is n.
  const f = before(w, kit, 0.46, l, r, high),
    n = before(w, kit, 0.16, l, r, 18.4),
    c = xs.map((x) => x - l)
  n.stone({ tone: orange, bottom: 8.2, top: 18.35 })
  f.stone({ tone: smooth, kind: 'rough', course: 0.5, top: 2.2 })
  f.stone({ tone: orange, bottom: 2.2, top: high })
  for (const x of c) f.hole({ x, y: 8.3, w: 1.9, h: 10, arch: true, depth: 0.3, tone: deep })
  for (const [i, x] of c.entries()) {
    f.window({ x, y: 5.6, w: 1.25, h: 1.8, sill: null, frame: frameOf(i, 0), seed: i })
    round(f, x, 20.2, { w: 1.05, h: 1.95, seed: i + 40 })
    for (const [k, t] of [[0, 0.16], [0.26, 0.16]]) f.ring({ x, y: 17.35, r: 0.95 + k, t, out: 0.09 - k * 0.12, tone: deep })
    for (const s of [-1, 1]) f.box({ x: x + s * 1.03, y: 9.3, w: 0.17, h: 8.05, d: 0.1, tone: deep, faces: 'flr', level: MIDDLE })
    // Stone boxes with carved fronts, the balconies of the first row in the niches.
    f.box({ x, y: 8.05, w: 2.9, h: 0.95, d: 0.75, tone: deep })
    f.quad([[x - 1.3, 8.2, 0.77], [x + 1.3, 8.2, 0.77], [x + 1.3, 8.85, 0.77], [x - 1.3, 8.85, 0.77]], deep, { kind: 'carved', uv: [[0, 3], [3, 3], [3, 3.999], [0, 3.999]], level: MIDDLE })
  }
  for (const [i, x] of c.entries()) {
    n.window({ x, y: 9, w: 1.35, h: 2.4, depth: 0.12, panes: 'vent', frame: frameOf(i, 2), sill: null, seed: i + 10 })
    n.window({ x, y: 12.4, w: 1.35, h: 1.9, depth: 0.12, frame: frameOf(i, 1), sill: null, seed: i + 20 })
    n.window({ x, y: 15.1, w: 1.25, h: 2.45, depth: 0.03, arch: true, panes: 'cross', frame: glazing, sill: null, seed: i + 30 })
    n.sheet(x, 15.1, 0.02, 1.25, 0.75, 'white', NEAR)
  }
  // The row of rings under the roof stands on a carved frieze.
  f.band({ y: 18.95, h: 0.62, out: 0.05, tone: deep, carved: 'vine' })
  f.band({ y: 19.95, h: 0.14, out: 0.12, tone: deep })
  for (const x of evenly(4, 3.55, c[2])) f.box({ x, y: 21.45, w: 2.1, h: 0.14, d: 0.07, tone: deep, faces: 'flrtb', level: MIDDLE })
  for (const [x, s] of [[l, 'l'], [r, 'r']]) w.box({ x, y: -0.3, w: 0.02, h: high + 0.3, d: 0.45, tone: orange, kind: 'ashlar', course: 0.42, faces: s })
  f.ends = [0.5, 0.5]
  eaves(f, 0, f.length, high, 1.15)
  f.box({ x: f.length / 2, y: high, z: -0.6, w: f.length + 0.1, h: 0.75, d: 0.7, tone: orange, kind: 'ashlar', faces: 'flrkt', level: ALWAYS })
  // Shops: three wide arches on grey piers.
  for (const [i, x] of evenly(5, 3.55, f.length / 2).entries())
    if (i % 2 === 0) vault(f, x, 1.3, 4.1, ['office', 'bank', 'office'][i / 2])
    else f.window({ x, y: 2.45, w: 0.8, h: 1.1, frame: old, grille: true, sill: null })
  f.sign({ x: c[2], y: 4.55, w: 2.9, h: 0.5, text: 'ԽԱՆՈՒԹ', style: 'letters', fg: '#b3372c' }) // guess: the photo has a red board that cannot be read
  drain(w, 0.35, mid - 0.7)
  drain(w, r + 0.3, high - 0.9)
  eaves(w, 0, l, mid)
  eaves(w, r, L, mid)
}
// What stands above the old roof, seen from all sides.
function crown(w, l, r, deepBody, { left = true, right = true } = {}) {
  const base = w.height - 0.4,
    m = (l + r) / 2
  w.box({ x: m, y: base, z: -deepBody, w: r - l, h: high - base, d: deepBody - 0.02, tone: orange, kind: 'ashlar', course: 0.42, faces: 'lrk' })
  w.box({ x: m, y: high, z: -deepBody, w: r - l, h: 0.75, d: deepBody - 0.3, tone: orange, faces: 'lrk' })
  w.box({ x: m, y: high + 0.45, z: -deepBody + 0.2, w: r - l - 0.4, h: 0.1, d: deepBody - 0.7, tone: 0x77706a, kind: 'metal', faces: 't' })
  // The stair house behind it, as high as the front.
  for (const [on, x, s] of [[left, l, -1], [right, r, 1]]) {
    if (!on) continue
    const wide = side
    w.box({ x: x + (s * wide) / 2, y: base, z: -8, w: wide, h: mid - base, d: 7.98, tone: orange, kind: 'ashlar', course: 0.42, faces: 'lrkt' })
    w.box({ x: x + s * wide * 0.4, y: mid, z: -8.2, w: wide * 0.8, h: high - mid - 1.4, d: 3.4, tone: orange, kind: 'ashlar', course: 0.42, faces: 'flrkt' })
  }
}
function terraceTop(w, x0, x1, kit) {
  const { NEAR, MIDDLE } = kit.levels,
    m = (x0 + x1) / 2
  // Railing, posts and a tin roof over the terrace, green in tubs.
  w.box({ x: m, y: mid + 0.95, z: -0.35, w: x1 - x0 - 0.3, h: 0.05, d: 0.05, tone: 'iron', faces: 'flrtb', level: MIDDLE })
  for (const x of evenly(7, (x1 - x0 - 0.5) / 6, m)) w.box({ x, y: mid, z: -0.34, w: 0.03, h: 0.95, d: 0.03, tone: 'iron', faces: 'flr', level: NEAR })
}
function crown1(w, kit) {
  const L = w.length
  crown(w, side, L - side, 13)
  for (const [a, b] of [[0, side], [L - side, L]]) terraceTop(w, a, b, kit)
  const { MIDDLE } = kit.levels
  // Right: a tin roof on thin posts. Left: bushes in tubs.
  w.box({ x: L - side / 2, y: mid + 2.5, z: -4.6, w: side - 0.4, h: 0.07, d: 4.2, tone: 0x7f8487, faces: 'flrtb', kind: 'metal' })
  for (const x of [L - side + 0.5, L - 0.5]) w.post({ x, y: mid, z: -0.7, r: 0.04, h: 2.5, tone: 'iron', level: MIDDLE })
  for (const [i, x] of evenly(5, 1.15, side / 2).entries()) w.spot(0, 0).box({ x, y: mid + 0.05, z: -1.5, w: 1.1, h: 0.8 + ((i * 7) % 4) * 0.22, d: 0.9, tone: 0x46592f, kind: 'plaster', faces: 'flrkt', level: MIDDLE })
}

// The wing on the avenue. One section after the other, as in photos 23 and 24.
function wing1(w, kit, { half }) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    cut = 21.6,
    [from, to] = half ? [cut, w.length] : [0, cut]
  w.stone({ tone: orange, from, to })
  foot(w, from, to, 1.9, half ? [[39, 1.15]] : [])
  eaves(w, from, to, H)
  const row = (x, j, o) => w.window({ x, y: [2.7, 5.9, 9.3][j], w: 1.15, h: j ? 1.85 : 1.5, sill: null, frame: frameOf(x | 0, j), grille: j === 0, seed: x + j * 9, ...o })
  const pairs = (x) => {
    for (const s of [-1, 1]) round(w, x + s * 0.78, 12.9, { w: 0.95, seed: x + s })
    w.band({ y: 12.7, h: 0.16, out: 0.12, tone: deep, from: x - 1.6, to: x + 1.6 })
    for (const j of [0, 1, 2]) row(x, j)
  }
  const tall = (x) => {
    perch(w, x, 12.4, { arch: 0.6, h: 2.6 })
    perch(w, x, 8.9)
    row(x, 1)
    row(x, 0)
  }
  // An open round-headed niche over two floors with iron railings.
  const niche = (x) => {
    w.hole({ x, y: 12.3, w: 1.9, h: 3.3, arch: true, depth: 0.45, tone: deep })
    w.ring({ x, y: 14.65, r: 1.05, t: 0.2, out: 0.08, tone: deep })
    w.sheet(x, 12.3, -0.45, 1.9, 3.3, 0x7c4c30, MIDDLE)
    w.sheet(x, 12.35, -0.42, 1.1, 2.3, 0x3a2f2a, MIDDLE)
    w.balcony({ x, y: 12.25, w: 2.3, out: 0.7, h: 0.95, style: 'iron', tone: deep })
    perch(w, x, 8.8)
    row(x, 1, { grille: true })
    row(x, 0)
  }
  if (!half) {
    // Left of the drive the house end with open round loggias.
    for (const x of [2.6, 5.4]) {
      round(w, x, 12.9, { w: 1.35, h: 2.3 })
      for (const j of [1, 2]) row(x, j, { w: 1.35 })
      row(x, 0)
    }
    w.balcony({ x: 4, y: 12.3, w: 5.6, out: 0.9, h: 1, style: 'stone', tone: deep })
    w.balcony({ x: 4, y: 8.9, w: 5.6, out: 0.9, h: 1, style: 'stone', tone: deep })
    drain(w, 8.2, H - 0.8)
    tall(9.9)
    // The arch over the drive.
    for (const q of w.passages) {
      const x = (q.from + q.to) / 2
      w.ring({ x, y: q.top - 0.5, r: 1.45, rise: 1.2, t: 0.3, out: 0.14, tone: smooth })
      pairsAbove(x)
    }
    niche(18.4)
    drain(w, 20.9, H - 0.8)
  } else {
    pairs(24.4)
    niche(27.6)
    drain(w, 30, H - 0.8)
    // Three rings side by side near the tower, a hood over the middle door.
    for (const [i, x] of [32.4, 35.7, 39].entries()) {
      round(w, x, 12.7, { w: 1.35, h: 2.3, seed: i })
      for (const j of [1]) row(x, j)
      if (i === 1) row(x, 2)
      else perch(w, x, 8.9, { w: 1.9 })
      if (i !== 2) row(x, 0)
    }
    w.band({ y: 12.45, h: 0.16, out: 0.12, tone: deep, from: 31, to: 40.4 })
    for (const x of [34.05, 37.35]) w.box({ x, y: 14.3, w: 1.75, h: 0.16, d: 0.07, tone: deep, faces: 'flrtb', level: MIDDLE })
    // The round-headed door with coloured glass.
    vault(w, 39, 1.15, 3.6, 'gallery')
    drain(w, 41.6, H - 0.8)
  }
  function pairsAbove(x) {
    for (const s of [-1, 1]) round(w, x + s * 0.78, 12.9, { w: 0.95, seed: x + s })
    w.band({ y: 12.7, h: 0.16, out: 0.12, tone: deep, from: x - 1.6, to: x + 1.6 })
    for (const j of [1, 2]) row(x, j)
  }
}

// ---- Mashtots 4 ----
function tower4(w, kit) {
  const { ALWAYS, MIDDLE } = kit.levels
  const L = w.length,
    m = L / 2,
    xs = evenly(5, 3.86, m)
  // The two top floors are cut by five big arches, the three in the middle open. They
  // stand a little forward, so that the old roof at 17 m does not cut through them.
  const out = 0.4
  w.stone({ tone: orange, top: 15.9 })
  w.stone({ tone: orange, bottom: 15.9, top: high, out })
  foot(w, 0, L, 1.6, [[m, 1.7], [m - 4.4, 0.85], [m + 4.4, 0.85]])
  for (const [i, x] of xs.entries()) {
    w.window({ x, y: 5.5, w: 1.25, h: 1.8, frame: frameOf(i, 1), sill: null, seed: i })
    if (i === 1 || i === 3) perch(w, x, 8.4)
    else w.window({ x, y: 9, w: 1.25, h: 1.85, frame: frameOf(i, 2), sill: null, seed: i + 9 })
    if (i === 1 || i === 3) perch(w, x, 11.9, { arch: 0.6, h: 2.6 })
    else round(w, x, 12.5, { w: 1.25, h: 1.95, seed: i + 5 })
    // Under the roof
    const open = i > 0 && i < 4
    w.hole({ x, y: 16.2, w: 2.9, h: 6.3, arch: true, depth: 0, tone: deep })
    w.sheet(x, 16.2, 0.12, 2.9, 6.3, open ? 0xc39488 : 0xb18563, ALWAYS, 'plaster')
    for (const [j, y] of [16.35, 19.75].entries()) {
      w.glass(x, y, 0.15, 1.2, 1.9, { goods: 'home', seed: i * 3 + j })
      for (const s of [-1, 0, 1]) w.sheet(x + s * 0.57, y, 0.18, 0.07, 1.9, 'white', MIDDLE)
    }
    if (open) w.balcony({ x, y: 19.4, w: 2.86, out: out + 0.12, h: 0.95, style: 'stone', tone: pink })
    w.ring({ x, y: 21.05, r: 1.5, t: 0.26, out: out + 0.09, tone: deep })
  }
  // Slim columns between the open arches.
  for (const x of evenly(4, 3.86, m)) {
    w.post({ x, y: 16.4, z: out + 0.1, r: 0.16, h: 4.3, tone: pink, sides: 8, level: MIDDLE })
    w.box({ x, y: 20.7, z: out, w: 0.75, h: 0.35, d: 0.34, tone: deep, level: MIDDLE })
  }
  w.band({ y: 15.7, h: 0.4, out: out + 0.16, tone: deep })
  // One wide arch in the middle, small ones beside it.
  vault(w, m, 1.7, 4, 'bank')
  for (const s of [-1, 1]) vault(w, m + s * 4.4, 0.85, 3.2, 'office')
  w.sign({ x: m, y: 4.3, w: 2.6, h: 0.5, text: 'ԲԱՆԿ', style: 'board', bg: 'navy' }) // the photo has a blue board that cannot be read
  w.ends = [0.4, 0.4]
  eaves(w, 0, L, high, 1.5)
  w.box({ x: m, y: high, z: -0.6, w: L + 0.05, h: 0.6, d: 0.65 + out, tone: orange, kind: 'ashlar', faces: 'flrkt', level: ALWAYS })
}
function crown4(w, kit) {
  const L = w.length,
    { MIDDLE } = kit.levels
  crown(w, 0, L, 9.5, { left: false, right: false })
  for (const x of [L * 0.38, L * 0.52]) w.box({ x, y: high + 0.6, z: -5, w: 0.7, h: 1.1, d: 0.7, tone: 0xb7aca0, faces: 'flrkt', level: MIDDLE })
}
// The house beside the tower: a floor higher than the wing, round balconies in the
// corner, a stone rail and a tin roof on top. Photo 38 shows it on both sides.
function bend(w, kit, from, to, round4, windows) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    wide = to - from,
    m = (from + to) / 2
  const u = above(w, kit, from, to, 15.2, mid)
  w.box({ x: m, y: H - 0.4, z: -8, w: wide, h: mid - H + 0.4, d: 7.98, tone: orange, kind: 'ashlar', course: 0.42, faces: 'lrkt' })
  eaves(w, from, to, mid)
  w.balcony({ x: m, y: mid + 0.02, w: wide - 0.2, out: 0.3, h: 0.95, style: 'stone', tone: pink })
  w.box({ x: m, y: mid + 2.4, z: -4.4, w: wide - 0.5, h: 0.07, d: 4, tone: 0x7f8487, faces: 'flrtb', kind: 'metal' })
  for (const x of [from + 0.6, to - 0.6]) w.post({ x, y: mid, z: -0.7, r: 0.04, h: 2.4, tone: 'iron', level: MIDDLE })
  for (const y of [4.6, 8.3, 11.8, 15.3]) {
    w.post({ x: round4, y: y - 0.25, z: 0, r: 1.15, h: 0.25, tone: deep, sides: 12 })
    w.disc({ x: round4, y, z: 0, r: 1.15, tone: deep, sides: 12, level: MIDDLE })
    w.post({ x: round4, y, z: 0, r: 1.12, h: 0.92, tone: y < 5 ? pink : 0xb58a69, sides: 12 })
    const [wall, left, depth] = y > 15 ? [u, from, 0.06] : [w, 0, 0.2]
    wall.window({ x: round4 - left, y: y + 0.02, w: 1, h: 2.4, depth, panes: 'one', sill: null, seed: y })
  }
  for (const [i, x] of windows.entries()) {
    for (const y of [5.6, 9.1]) w.window({ x, y, w: 0.9, h: 1.8, sill: null, frame: frameOf(4 + i, y | 0), seed: y + i })
    u.window({ x: x - from, y: 16.6, w: 0.9, h: 1.8, depth: 0.06, sill: null, frame: frameOf(4 + i, 2), seed: i + 16 })
    round(w, x, 12.6, { w: 0.9, h: 1.9, seed: i })
  }
  return u
}
function flank4(w, kit) {
  const L = w.length
  w.stone({ tone: orange })
  foot(w, 0, L, 1.6, [[3.2, 1.2]])
  const u = bend(w, kit, 0, L, L - 1.35, [2.5, 3.94])
  for (const y of [5.6, 9.1, 12.6]) w.window({ x: 6.2, y, w: 0.9, h: 1.8, sill: null, frame: frameOf(2, y | 0), seed: y + 7 })
  u.window({ x: 6.2, y: 16.6, w: 0.9, h: 1.8, depth: 0.06, sill: null, seed: 23 })
  vault(w, 3.2, 1.2, 3.7, 'office')
  w.window({ x: 6.2, y: 2.2, w: 0.9, h: 1.4, sill: null, grille: true, frame: old })
  drain(w, 0.3, mid - 0.8)
}
function wing4(w, kit, { half }) {
  const { MIDDLE } = kit.levels,
    L = w.length,
    H = w.height,
    cut = 23.6,
    [from, to] = half ? [cut, L] : [0, cut]
  w.stone({ tone: orange, from, to })
  foot(w, from, to, 1.7, half ? [[30.8, 1.4], [39.8, 1.4], [35.4, 0.98]] : [[10.1, 1.4], [19.7, 1.4]])
  eaves(w, half ? cut : 6.4, to, H)
  const line = [5.6, 8.9]
  const plain = (x, k = 0) => {
    for (const [j, y] of line.entries()) w.window({ x, y, w: 1.2, h: 1.85, frame: frameOf(x | 0, j + k), sill: null, seed: x + j })
  }
  if (!half) {
    // The end beside the tower: one floor higher, round balconies in the corner.
    bend(w, kit, 0, 6.4, 1.3, [3.68, 5.12])
    // Arched windows with a common ledge, then a stack of balconies.
    for (const x of [8.6, 11.6]) {
      round(w, x, 12.7, { w: 1.2 })
      plain(x)
    }
    w.band({ y: 12.5, h: 0.16, out: 0.12, tone: deep, from: 7.4, to: 12.8 })
    perch(w, 15, 12.3, { arch: 0.6, h: 2.6 })
    perch(w, 15, 8.7)
    w.window({ x: 15, y: 5.6, w: 1.2, h: 1.85, sill: null })
    for (const x of [18.2, 21.2]) {
      round(w, x, 12.7, { w: 1.2 })
      plain(x, 1)
    }
    w.band({ y: 12.5, h: 0.16, out: 0.12, tone: deep, from: 17, to: 22.4 })
    drain(w, 6.6, H - 0.8)
    for (const x of [10.1, 19.7]) vault(w, x, 1.4, 3.9, x < 15 ? 'clothes' : 'office')
    for (const x of [7.6, 13.4, 16.6]) w.window({ x, y: 2.1, w: 1, h: 1.5, sill: null, grille: true, frame: old })
    w.sign({ x: 10.1, y: 4.2, w: 2.8, h: 0.45, text: 'ՀԱԳՈՒՍՏ', style: 'letters', fg: '#e9dcc6' })
  } else {
    perch(w, 26, 12.3, { arch: 0.6, h: 2.6 })
    perch(w, 26, 8.7)
    w.window({ x: 26, y: 5.6, w: 1.2, h: 1.85, sill: null })
    for (const [i, x] of [29.4, 32.3, 38.4, 41.3].entries()) {
      round(w, x, 12.7, { w: 1.2 })
      plain(x, i)
    }
    for (const [a, b] of [[28.2, 33.5], [37.2, 42.5]]) w.band({ y: 12.5, h: 0.16, out: 0.12, tone: deep, from: a, to: b })
    perch(w, 35.4, 12.3, { arch: 0.6, h: 2.6 })
    perch(w, 35.4, 8.7)
    w.window({ x: 35.4, y: 5.6, w: 1.2, h: 1.85, sill: null })
    round(w, 44.4, 12.7, { w: 1.2 })
    plain(44.4)
    drain(w, 24.2, H - 0.8)
    drain(w, 36.9, H - 0.8)
    vault(w, 30.8, 1.4, 3.9, 'books')
    vault(w, 39.8, 1.4, 3.9, 'optics')
    w.door({ x: 35.4, w: 1.5, h: 2.6, style: 'wood', y: 0.05, surround: smooth })
    for (const x of [26.4, 28, 33.6, 37.2, 42.6]) w.window({ x, y: 2.1, w: 0.95, h: 1.5, sill: null, grille: true, frame: old })
    w.sign({ x: 30.8, y: 4.2, w: 2.6, h: 0.45, text: 'ԳՐՔԵՐ', style: 'letters', fg: '#e9dcc6' })
    w.sign({ x: 39.8, y: 4.2, w: 2.8, h: 0.45, text: 'ՕՊՏԻԿԱ', style: 'letters', fg: '#e9dcc6' })
  }
  // Air conditioners and dishes, as many as anywhere in the city.
  for (const [x, y] of [[13.3, 9.4], [20, 6], [30.9, 9.6], [43, 6.4]]) if (x > from && x < to) w.aircon({ x, y })
}

// ---- Mashtots 3, the hollow corner ----
// Four short walls on the map. Rough dark stone with round shop arches below, over it
// tall round columns before a yellow wall with small stone balconies.
const rough = 0x86766e
const column = 0xa38d84
const yellow = 0xcdb88c
const pinkish = 0xbd9a91
function hollow(first, kit) {
  const { MIDDLE } = kit.levels,
    walls = [1, 2, 3].map((k) => kit.wall(mashtots3, k)).concat(first),
    H = first.height,
    floor = 4.9,
    beam = H - 1.5
  for (const [k, w] of walls.entries()) {
    const L = w.length
    w.stone({ tone: rough, kind: 'rough', course: 0.45, top: floor })
    w.stone({ tone: column, bottom: beam })
    w.band({ y: floor - 0.3, h: 0.34, out: 0.28, tone: 0x8d827a })
    w.cornice({ y: H, h: 0.8, out: 0.55, tone: 0x94857b, teeth: true })
    w.band({ y: beam, h: 0.2, out: 0.1, tone: 0x94857b })
    // The yellow wall, 0.5 m behind the columns, and the ledge it stands on.
    // Behind a hollow corner the back wall is a little wider than the front.
    const back = -0.5,
      [l, r] = [k ? -0.15 : 0, k < 3 ? L + 0.15 : L]
    w.hole({ x: L / 2, y: floor, w: L, h: beam - floor, depth: 0 })
    if (!kit.pen.dry) {
      w.quad([[l, floor, back], [r, floor, back], [r, beam, back], [l, beam, back]], yellow, { kind: 'plaster' })
      w.quad([[0, floor, 0], [L, floor, 0], [r, floor, back], [l, floor, back]], 0x94857b, { level: MIDDLE })
      w.quad([[l, beam, back], [r, beam, back], [L, beam, 0], [0, beam, 0]], yellow, { level: MIDDLE, shade: 0.75 })
    }
    const spots = k === 3 ? [1.75, 4.75] : [L / 2]
    for (const x of spots) {
      for (const [j, y] of [floor + 0.35, floor + 3.5, floor + 6.6].entries()) {
        if (y + 2 > beam) continue
        w.glass(x, y, back + 0.02, 1.15, 2, { goods: 'home', seed: x + j + k * 5 })
        for (const s of [-1, 0, 1]) w.sheet(x + s * 0.54, y, back + 0.04, 0.07, 2, 'white', MIDDLE)
        if (j) w.balcony({ x, y: y - 0.05, w: 1.7, out: 0.42, h: 0.85, style: 'stone', tone: pinkish })
      }
      w.balcony({ x, y: floor + 0.04, w: Math.min(2.3, L - 0.7), out: 0.14, h: 0.95, style: 'stone', tone: pinkish })
      vault3(w, x, k === 3 ? 1.15 : Math.min(1.2, L / 2 - 0.45), ['phones', 'office', 'optics', 'clothes'][k])
    }
    // A column wherever two walls meet, one more in the long wall.
    for (const x of k === 3 ? [0, 3.25] : [0]) shaft(w, x)
  }
  // Both ends: a plain strip of the same tuff that closes the loggia.
  const [a, b] = [walls[0], walls[3]]
  a.box({ x: 0.3, y: floor, z: -0.5, w: 0.6, h: beam - floor, d: 0.62, tone: column, kind: 'ashlar', course: 0.42, faces: 'flr' })
  b.box({ x: b.length - 0.3, y: floor, z: -0.5, w: 0.6, h: beam - floor, d: 0.62, tone: column, kind: 'ashlar', course: 0.42, faces: 'flr' })
  b.sign({ x: 4.75, y: 3.95, w: 2.6, h: 0.45, text: 'Euro Clothes', style: 'board', bg: 'wine' })
  function shaft(w, x) {
    if (w === walls[0]) return
    w.box({ x, y: floor, z: -0.3, w: 0.85, h: 0.3, d: 0.6, tone: 0x94857b, level: MIDDLE, faces: 'flrt' })
    w.post({ x, y: floor + 0.3, z: 0, r: 0.36, top: 0.31, h: beam - floor - 0.95, tone: column, sides: 12, kind: 'ashlar' })
    w.post({ x, y: beam - 0.65, z: 0, r: 0.32, top: 0.5, h: 0.45, tone: 0x94857b, sides: 8, level: MIDDLE })
    w.box({ x, y: beam - 0.22, z: -0.48, w: 0.98, h: 0.22, d: 0.96, tone: 0x94857b, level: MIDDLE })
  }
  function vault3(w, x, r, goods) {
    const lo = w.grade(x, 0.3) + 0.05
    w.display({ x, y: 0.05, w: 2 * r, h: 3.7 - lo, arch: true, goods, frame: 'white', bays: 2, sill: null })
    w.ring({ x, y: 3.7 - r, r: r + 0.02, t: 0.38, out: 0.1, tone: 0x8c766c })
  }
}
