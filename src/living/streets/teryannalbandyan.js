// The west side of Nalbandyan Street opposite the metro garden of Republic Square:
// number 3 of golden tuff with ten tall arches under the roof, number 5, red walls
// behind six banded columns of pale stone, and number 7, ochre tuff on a dark rough foot.
//
// Seen in photos on Wikimedia Commons: "2014 Erywań, Ulica Nalbandiana 3" by Marcin Konsek
// (number 3 straight from the front, all sizes come from it: 39.2 m of the map are 1044
// points there, so 26.6 points are a metre) and "Nalbandyan street, Yerevan" 18, 44, 45, 47
// and 49 by 23artashes, March 2019 (number 5, the left three
// bays of number 7).
// Guesses are marked: the end of number 3 on Aram Street, the bays of number 7 further
// to the right, the shops of today.
const three = '475880208,27,6831'
const five = 412964768
const seven = 137377158

export const takes = [
  [three, 0, 1],
  [five, 0],
  [seven, 1],
]
export const places = [
  { name: 'Nalbandyan 3, left half', wall: [three, 1], half: 0, part: golden },
  { name: 'Nalbandyan 3, right half', wall: [three, 1], half: 1, part: golden },
  { name: 'Nalbandyan 3, end on Aram Street', wall: [three, 0], part: goldenEnd },
  { name: 'Nalbandyan 5, columns', wall: [five, 0], part: columns },
  { name: 'Nalbandyan 5, bay over the drive', wall: [five, 0], part: gate },
  { name: 'Nalbandyan 7, left half', wall: [seven, 1], half: 0, part: ochre },
  { name: 'Nalbandyan 7, right half', wall: [seven, 1], half: 1, part: ochre },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const gold = 0xcfa880 // sawn tuff in the sun
const deep = 0xb48f6b // rings, belts, columns
const foot = 0x8a8580
const red = 0xc98a7d // painted walls of number 5
const pale = 0xddd4c4 // its columns
const slate = 0x807b76 // its foot and portal
const old = 0x5d4130 // wooden windows nobody has changed
const frameOf = (i) => ((i * 7) % 5 < 3 ? 'white' : old)

// The same wall, z metres before (or behind) its face.
function shifted(w, kit, z, from = 0, to = w.length, height = w.height) {
  const [a, b] = [from, to].map((x) => {
    const p = w.at(x, z)
    return [p.x, p.z]
  })
  const l = kit.line(a, b, height)
  l.Y = w.Y
  return l
}
// Balcony with a round front: a slab, a rail and thin bars.
function bow(w, kit, x, y, wide, out, tone) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    n = 8
  const p = (i, r = 1) => {
    const a = Math.PI * (1 - i / n)
    return [x + (Math.cos(a) * wide * r) / 2, Math.sin(a) * out * r]
  }
  for (let i = 0; i < n; i++) {
    const [[a, c], [b, d]] = [p(i), p(i + 1)],
      [[e, g], [f, h]] = [p(i, 0.72), p(i + 1, 0.72)]
    w.quad([[a, y - 0.16, c], [b, y - 0.16, d], [b, y, d], [a, y, c]], tone)
    w.quad([[a, y, c], [b, y, d], [x, y, 0], [x, y, 0]], tone, { level: MIDDLE })
    w.quad([[e, y - 0.42, g * 0.8], [f, y - 0.42, h * 0.8], [b, y - 0.16, d], [a, y - 0.16, c]], tone, { shade: 0.8 })
    w.quad([[a, y + 0.93, c], [b, y + 0.93, d], [b, y + 0.98, d], [a, y + 0.98, c]], 'iron', { kind: 'metal', level: ALWAYS })
    w.quad([[a, y + 0.1, c], [b, y + 0.1, d], [b, y + 0.13, d], [a, y + 0.13, c]], 'iron', { kind: 'metal', level: MIDDLE })
  }
  for (let i = 1; i < 16; i++) {
    const [u, v] = p(i / 2)
    w.box({ x: u, y, z: v - 0.02, w: 0.02, h: 0.95, d: 0.02, tone: 'iron', faces: 'flr', level: NEAR })
  }
}

// ---- Nalbandyan 3 ----
const step = 3.64 // from arch to arch
const first = 3.8 // middle of the first one
const arch = 1.22 // half the width of a niche
const spring = 17.75 // where the arches begin
const back = -0.38 // the wall inside the niches
const sill3 = 12.35 // stone belt under the niches

// One bay from the pavement to the cornice.
function bay(w, inner, kit, x, i, off = 0) {
  const { MIDDLE } = kit.levels
  const u = x - off
  // First floor plain, second floor with a small iron balcony.
  w.window({ x, y: 6.1, w: 1.28, h: 1.8, frame: frameOf(i), sill: gold, seed: i })
  w.window({ x, y: 8.75, w: 1.3, h: 2.65, panes: 'vent', frame: frameOf(i + 1), sill: null, seed: i + 20 })
  w.balcony({ x, y: 8.65, w: 2.15, out: 0.72, h: 0.98, style: 'iron', tone: deep })
  // The niche of the two top floors: windows in a wall further back.
  w.hole({ x, y: sill3, w: arch * 2, h: spring + arch - sill3, depth: -back, arch, tone: gold })
  inner.window({ x: u, y: sill3 + 0.25, w: 1.38, h: 2.35, depth: 0.1, panes: 'two', frame: frameOf(i + 2), sill: null, seed: i + 40 })
  inner.window({ x: u, y: 15.98, w: 1.25, h: 2.55, depth: 0.1, arch: true, panes: 'cross', frame: frameOf(i + 3), sill: null, seed: i + 60 })
  // Stone rail between the columns.
  w.box({ x, y: sill3, z: -0.1, w: 2.44, h: 0.1, d: 0.2, tone: 0xd2b78f, level: MIDDLE })
  w.box({ x, y: sill3 + 0.66, z: -0.1, w: 2.44, h: 0.11, d: 0.22, tone: 0xd2b78f })
  for (let k = 0; k < 11; k++) w.post({ x: x - 1.1 + k * 0.22, y: sill3 + 0.1, r: 0.06, top: 0.045, h: 0.56, sides: 4, tone: 0xd2b78f, level: MIDDLE })
  bow(w, kit, x, 15.95, 2.3, 0.78, deep)
  for (const [k, out] of [[0, 0.03], [0.17, 0.08], [0.34, 0.13]]) w.ring({ x, y: spring, r: arch + k, t: 0.15, out, tone: k === 0.17 ? gold : deep })
}
// Two thin half columns between the arches, with one carved head.
function shafts(w, kit, x, both = true) {
  const { MIDDLE } = kit.levels
  for (const s of both ? [-1, 1] : [0]) w.post({ x: x + s * 0.19, y: sill3, z: 0.03, r: 0.145, h: spring - sill3 - 0.35, sides: 6, tone: gold })
  w.box({ x, y: sill3, w: both ? 0.78 : 0.42, h: 0.3, d: 0.24, tone: deep, level: MIDDLE })
  w.box({ x, y: spring - 0.38, w: both ? 0.7 : 0.4, h: 0.2, d: 0.24, tone: deep })
  w.box({ x, y: spring - 0.18, w: both ? 0.86 : 0.5, h: 0.18, d: 0.32, tone: deep })
}
// A shop under a round arch, glazed down to the foot.
function vault(w, x, goods, frame) {
  w.display({ x, y: 0.42, w: 2.3, h: 3.62, arch: true, goods, frame, bays: 2, sill: slate })
  w.ring({ x, y: 2.89, r: 1.15, t: 0.2, out: 0.05, tone: deep })
}
function crown3(w, kit, from, to) {
  const { MIDDLE } = kit.levels
  w.cornice({ h: 0.95, out: 0.75, tone: deep, teeth: true, from, to })
  w.band({ y: 11.9, h: 0.42, out: 0.2, tone: deep, from, to })
  w.band({ y: 11.62, h: 0.14, out: 0.1, tone: deep, from, to })
  w.plinth({ tone: foot, top: 0.42, out: 0.1, kind: 'ashlar', course: 0.42, from, to })
  // Rusty sheet metal along the edge of the roof, as on so many houses here.
  const H = w.height
  return (a, b) => {
    w.quad([[a, H, -0.35], [b, H, -0.35], [b, H + 0.95, -0.5], [a, H + 0.95, -0.5]], 0x9b5c40, { kind: 'metal' })
    for (let x = a + 1.2; x < b; x += 2.4) w.box({ x, y: H, z: -0.36, w: 0.07, h: 1, d: 0.07, tone: 0x6d4636, faces: 'flr', level: MIDDLE })
  }
}
const shops3 = ['restaurant', 'cafe', 'menswear', 'clothes', 'office', 'office', 'papered', 'grocery', 'grocery']
function golden(w, kit, { half }) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    cut = first + 4.5 * step,
    [from, to] = half ? [cut, w.length] : [0, cut],
    H = w.height
  w.stone({ tone: gold, from, to })
  const inner = shifted(w, kit, back, from, to, spring + arch + 0.1)
  inner.stone({ tone: gold, bottom: sill3 - 0.05, top: spring + arch + 0.05 })
  const rust = crown3(w, kit, from, to)
  for (let i = half ? 5 : 0; i < (half ? 10 : 5); i++) {
    const x = first + i * step
    bay(w, inner, kit, x, i, from)
    if (i < 9) vault(w, x, shops3[i], i === 0 ? old : 'iron')
    if (i !== (half ? 9 : 4)) shafts(w, kit, x + step / 2)
  }
  if (half) {
    shafts(w, kit, from) // on the seam of the two halves
    shafts(w, kit, first + 9.5 * step - 0.1, false)
    // No shop in the last bay: a square window, and a stone in memory of somebody.
    w.window({ x: 36.6, y: 2.75, w: 1.35, h: 1.3, panes: 'one', frame: 'graphite', sill: null })
    w.box({ x: 35.1, y: 1.6, w: 0.55, h: 0.8, d: 0.05, tone: 0x5a4336, level: NEAR })
    // A glazed room on the roof.
    w.box({ x: 27.2, y: H, z: -4.6, w: 6.6, h: 1.55, d: 3.7, tone: 0xb78a5c, kind: 'plaster', faces: 'flrkt' })
    w.box({ x: 34.2, y: H, z: -4.8, w: 7.2, h: 2.1, d: 3.9, tone: 0x8d6a4a, kind: 'plaster', faces: 'lrkt' })
    w.box({ x: 34.2, y: H + 2.1, z: -5, w: 7.6, h: 0.12, d: 4.5, tone: 0x55504c, faces: 'flrtbk' })
    w.glass(34.2, H + 0.5, -0.89, 7.1, 1.6, { goods: 'home' })
    w.sheet(34.2, H, -0.88, 7.2, 0.5, 0x8d6a4a, ALWAYS, 'plaster')
    for (let k = 0; k <= 6; k++) w.box({ x: 30.6 + k * 1.2, y: H, z: -0.9, w: 0.08, h: 2.1, d: 0.06, tone: old, faces: 'flr', level: MIDDLE })
  } else {
    shafts(w, kit, first - step / 2, false)
    rust(2.2, cut)
    // The carved flower beside the first arch.
    w.disc({ x: 0.95, y: 19.35, z: 0.05, r: 0.36, tone: deep, sides: 12, upright: true, level: MIDDLE })
    w.disc({ x: 0.95, y: 19.35, z: 0.07, r: 0.17, tone: gold, sides: 8, upright: true, level: MIDDLE })
  }
  if (half) rust(cut, 23.8)
  // Salad House is on the map, 8 m from this end. The other names of today are not known.
  if (!half) {
    w.sign({ x: first + step, y: 4.5, w: 3.3, h: 0.72, text: 'SALAD HOUSE', style: 'board', bg: '#14532d' })
    w.sign({ x: first + 2.5 * step, y: 4.5, w: 5.9, h: 0.72, text: 'ՀԱԳՈՒՍՏ', style: 'board', bg: '#1b1b1d' }) // guess: clothes were sold here in 2014
    w.sign({ x: 0.95, y: 3.1, w: 0.5, h: 0.32, text: '3', style: 'plate' })
    w.sign({ x: first, y: 4.55, w: 2.4, h: 0.55, text: 'ՌԵՍՏՈՐԱՆ', style: 'letters', fg: '#b3372c' })
  } else w.sign({ x: first + 7.5 * step, y: 4.45, w: 5.2, h: 0.6, text: 'ԽԱՆՈՒԹ', style: 'board', bg: 'wine' }) // a food shop in 2019
  for (const [x, y] of half ? [[23.7, 6.2], [27.4, 13.6], [34.7, 11.1]] : [[8.8, 9.7], [5.7, 7.4], [10.6, 5.6], [15.5, 5.6]]) w.aircon({ x, y })
  w.pipe({ x: half ? 38.95 : 0.3, to: H - 0.9, tone: 0x8d877f })
}
// Guess: the short end goes on as the front does, with three bays.
function goldenEnd(w, kit) {
  const L = w.length
  w.stone({ tone: gold })
  const inner = shifted(w, kit, back, 0, L, spring + arch + 0.1)
  inner.stone({ tone: gold, bottom: sill3 - 0.05, top: spring + arch + 0.05 })
  crown3(w, kit, 0, L)(0.3, L - 0.3)
  for (const i of [0, 1, 2]) {
    const x = L / 2 + (i - 1) * step
    bay(w, inner, kit, x, i + 3)
    if (i === 1) vault(w, x, 'restaurant', old)
    else w.window({ x, y: 1.5, w: 1.5, h: 1.9, frame: old, sill: slate, seed: i })
    shafts(w, kit, x + step / 2, i < 2)
  }
  shafts(w, kit, L / 2 - 1.5 * step, false)
}

// ---- Nalbandyan 5 ----
const line5 = [4.7, 8.9, 13.1, 17.3, 21.5, 25.7] // middles of the columns
const base5 = 2.2 // top of the grey foot
const cap5 = 14 // top of the columns
const rows5 = [[2.95, 2.45], [7.9, 2.3], [11.75, 1.85]]

function pairs(w, x, i, skip = []) {
  for (const [j, [y, h]] of rows5.entries())
    if (!skip.includes(j)) for (const s of [-1, 1]) w.window({ x: x + s * 0.72, y, w: 0.98, h, frame: 'white', sill: null, grille: j === 0, goods: (i * 2 + j + (s > 0)) % 4 ? 'home' : 'office', seed: i * 5 + j * 11 + s })
}
function entablature(w, from, to, out, H) {
  w.box({ x: (from + to) / 2, y: cap5, w: to - from, h: 1.45, d: out, tone: pale, kind: 'plaster', faces: 'flrb' })
  w.box({ x: (from + to) / 2, y: cap5 + 0.62, w: to - from, h: 0.08, d: out + 0.06, tone: pale, faces: 'flrtb', level: 1 })
  w.cornice({ y: H, h: 0.85, out: out + 0.62, tone: pale, from, to })
}
function modillions(w, from, to, out, H, level) {
  const n = Math.round((to - from) / 0.72)
  for (let i = 0; i < n; i++) w.box({ x: from + ((i + 0.5) * (to - from)) / n, y: H - 0.62, z: out, w: 0.3, h: 0.26, d: 0.42, tone: pale, faces: 'flrb', level })
}
// A shaft of stone drums with the scrolls of a Greek head.
function drum(w, kit, x, square) {
  const { MIDDLE, ALWAYS } = kit.levels
  const z = 0.32
  w.box({ x, y: base5, w: 1.62, h: 0.34, d: 1.02, tone: pale, faces: 'flrt' })
  if (square) w.box({ x, y: base5 + 0.34, w: 1.24, h: cap5 - base5 - 1.0, d: 0.72, tone: pale, kind: 'ashlar', course: 0.44, faces: 'flr' })
  else {
    w.post({ x, y: base5 + 0.34, z, r: 0.68, top: 0.6, h: 0.18, sides: 12, tone: pale, level: MIDDLE })
    w.post({ x, y: base5 + 0.34, z, r: 0.6, top: 0.52, h: cap5 - base5 - 1.0, sides: 12, tone: pale, kind: 'ashlar' })
    // Every second drum stands out a little.
    for (let y = base5 + 0.6; y < base5 + 6.4; y += 0.8) w.post({ x, y, z, r: 0.645, top: 0.645, h: 0.4, sides: 12, tone: pale, level: MIDDLE })
  }
  w.box({ x, y: cap5 - 0.68, w: 1.1, h: 0.36, d: 0.86, tone: pale, level: ALWAYS })
  for (const s of [-1, 1]) {
    w.disc({ x: x + s * 0.52, y: cap5 - 0.42, z: 0.9, r: 0.24, tone: 0xcabfa9, sides: 10, upright: true, level: MIDDLE })
    w.disc({ x: x + s * 0.52, y: cap5 - 0.42, z: 0.915, r: 0.1, tone: 0x9c917e, sides: 8, upright: true, level: kit.levels.NEAR })
  }
  w.box({ x, y: cap5 - 0.22, w: 1.42, h: 0.22, d: 1, tone: pale })
}
function columns(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    H = w.height,
    L = w.length,
    [l, r] = [line5[0] - 0.8, L]
  w.stone({ tone: red, kind: 'plaster' })
  w.stone({ tone: slate, kind: 'ashlar', course: 0.45, top: base5, out: 0.14 })
  // Left of the columns one window in a wall with flat grooves.
  for (const [y, h] of rows5) w.window({ x: 2.1, y, w: 1.15, h, frame: 'white', sill: null, grille: y < 4, seed: y })
  for (let y = base5 + 0.5; y < 13.6; y += 0.62) w.sheet(1.95, y, 0.012, 3.9, 0.045, 0xa86a5e, NEAR)
  for (const [i, x] of line5.entries()) {
    drum(w, kit, x, i === 0 || i === 5)
    if (i === 5) continue
    const m = x + 2.1
    pairs(w, m, i, i === 2 ? [0] : [])
    if (i === 2) continue
    // Wide low windows of the cellar behind bent bars.
    w.window({ x: m, y: 0.22, w: 2.1, h: 1.15, arch: 0.35, panes: 'three', frame: 'iron', sill: null, grille: true, goods: 'papered', seed: i })
  }
  // The dark portal with a stone balcony on top.
  const m = (line5[2] + line5[3]) / 2
  w.door({ x: m, w: 1.75, h: 2.6, y: 0.17, fanlight: 0.9, style: 'wood', frame: old, depth: 0.45 })
  for (const s of [-1, 1]) w.box({ x: m + s * 1.22, y: 0, w: 0.62, h: 4.15, d: 0.62, tone: slate, kind: 'ashlar', course: 0.5, faces: 'flr' })
  w.box({ x: m, y: 4.15, w: 3.06, h: 0.42, d: 0.68, tone: slate, faces: 'flrtb' })
  w.window({ x: m, y: 4.62, w: 1.35, h: 2, frame: 'white', sill: null, goods: 'office' })
  w.balcony({ x: m, y: 4.72, w: 2.9, out: 0.95, h: 0.92, style: 'stone', tone: 0x9a948a })
  entablature(w, 0, l, 0.2, H)
  entablature(w, l, r, 0.92, H)
  modillions(w, 0, l, 0.2, H, NEAR)
  modillions(w, l, r, 0.92, H, MIDDLE)
  for (const [x, y] of [[8.05, 10.95], [9.8, 7.3], [12.4, 10.95], [13.95, 7.25], [18.2, 10.95], [18.2, 7.25], [3.4, 11.9], [1.1, 6.9], [6.1, 2.3]]) w.aircon({ x, y })
  w.sign({ x: 6.8, y: 1.55, z: 0.15, w: 2.6, h: 0.5, text: 'EIGHTY EIGHT', style: 'board', bg: 'wine' }) // a shop the map lists here
  w.sign({ x: 0.9, y: 3.4, w: 0.5, h: 0.32, text: '5', style: 'plate' })
  w.sheet(19.4, 1.5, 0.16, 2.2, 0.55, 0xdfe3dc, NEAR)
  w.pipe({ x: 0.2, to: H - 0.9, tone: 0xb9b7b2 })
}
// The last bay goes over the drive to the yard and ends at the wall of number 7. On the
// map there is a gap, in the photos the street wall is closed.
function gate(w, kit) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    H = w.height,
    L = w.length
  const far = kit.wall(seven, 1),
    d = Math.hypot(far.X - w.at(L).x, far.Z - w.at(L).z),
    deepness = 9
  far.holes.length = 0
  const f = shifted(w, kit, 0, L, L + d, H)
  const m = d / 2
  f.hole({ x: m, y: -0.4, w: 4.7, h: 4.6, depth: 0.6, tone: slate })
  f.stone({ tone: red, kind: 'plaster', bottom: -0.3 })
  f.stone({ tone: slate, kind: 'ashlar', course: 0.45, top: base5, out: 0.14 })
  for (const [y, h] of [[4.75, 1.5], rows5[1], rows5[2]]) for (const x of [1.6, 3.05]) f.window({ x, y, w: 0.98, h, frame: 'white', sill: null, seed: x + y })
  // Ceiling, back and flat roof of the bridge.
  f.quad([[0, 4.2, -deepness], [d, 4.2, -deepness], [d, 4.2, -0.6], [0, 4.2, -0.6]], 0x8f8a83, { kind: 'plaster', shade: 0.7 })
  f.box({ x: m, y: 4.2, z: -deepness, w: d, h: H - 4.2, d: 0.02, tone: 0xb98778, kind: 'plaster', faces: 'k' })
  f.quad([[0, H - 0.05, 0], [d, H - 0.05, 0], [d, H - 0.05, -deepness], [0, H - 0.05, -deepness]], 0x7d7871, { level: ALWAYS })
  for (const [x, s] of [[0.65, 1], [d - 0.65, -1]]) f.side(x, -0.3, 4.2, -deepness, 0, s, 0x8f8a83, { kind: 'plaster', level: ALWAYS })
  entablature(f, 0, d, 0.2, H)
  modillions(f, 0, d, 0.2, H, NEAR)
  f.aircon({ x: 0.55, y: 11.6 })
  f.aircon({ x: 4.4, y: 8 })
  f.pipe({ x: d - 0.25, to: H - 0.9, tone: 0x8d877f })
  void MIDDLE
}

// ---- Nalbandyan 7 ----
const ochreTone = 0xcfa97c
const brown = 0xb18d66
const foot7 = 5.1 // top of the rough grey ground floor
// Guess from the fourth bay on: niches over two floors change with plain bays.
const plan7 = 'NpNppNNppNpN'

function ochre(w, kit, { half }) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    n = plan7.length,
    [l, r] = [0.9, w.length - 0.9],
    gap = (r - l) / n,
    cut = w.length / 2,
    [from, to] = half ? [cut, w.length] : [0, cut]
  w.stone({ tone: ochreTone, bottom: foot7, from, to })
  w.stone({ tone: 0x85807b, kind: 'rough', course: 0.5, top: foot7, from, to })
  w.band({ y: foot7 - 0.12, h: 0.24, out: 0.13, tone: 0x918b86, from, to })
  w.band({ y: 11.7, h: 0.34, out: 0.17, tone: brown, from, to })
  w.cornice({ y: H, h: 0.95, out: 0.72, tone: brown, teeth: true, from, to })
  const deep7 = -0.3,
    inner = shifted(w, kit, deep7, from, to, H - 1)
  inner.stone({ tone: ochreTone, bottom: 12, top: H - 1.05 })
  for (let i = half ? n / 2 : 0; i < (half ? n : n / 2); i++) {
    const x = l + gap * (i + 0.5),
      u = x - from,
      niche = plan7[i] === 'N'
    // Rough ground floor: low windows behind bars, doors in the third and tenth bay.
    if (i === 2 || i === 9) {
      w.door({ x, w: 1.7, h: 2.55, y: 0.04, fanlight: 0.8, style: 'iron', frame: 0x4d5257, depth: 0.35 })
      for (const s of [-1, 1]) w.box({ x: x + s * 1.15, y: 0, w: 0.42, h: 3.75, d: 0.2, tone: 0x918b86, faces: 'flr' })
      w.box({ x, y: 3.75, w: 2.9, h: 0.4, d: 0.26, tone: 0x918b86, faces: 'flrtb' })
    } else w.window({ x, y: 1.35, w: 1.2, h: 2.1, frame: i % 3 ? old : 'white', sill: null, grille: i % 2 === 0, goods: 'office', seed: i })
    w.window({ x, y: 5.75, w: 1.25, h: 1.95, frame: frameOf(i + 1), sill: null, seed: i + 7 })
    if (niche) w.window({ x, y: 8.95, w: 1.25, h: 1.95, frame: frameOf(i), sill: null, seed: i + 17 })
    else {
      w.window({ x, y: 8.65, w: 1.25, h: 2.45, panes: 'vent', frame: frameOf(i), sill: null, seed: i + 17 })
      w.balcony({ x, y: 8.55, w: 2.2, out: 0.75, h: 0.95, style: 'iron', tone: brown })
    }
    if (niche) {
      w.hole({ x, y: 12.05, w: 2.05, h: 5.85, depth: -deep7, arch: 1.02, tone: ochreTone })
      inner.window({ x: u, y: 12.75, w: 1.3, h: 2.1, depth: 0.1, frame: frameOf(i + 2), sill: null, seed: i + 27 })
      inner.window({ x: u, y: 15.35, w: 1.15, h: 2.15, depth: 0.1, arch: true, panes: 'cross', frame: old, sill: null, seed: i + 37 })
      bow(w, kit, x, 15.25, 2, 0.75, brown)
      for (const [k, out] of [[0.02, 0.05], [0.2, 0.09]]) w.ring({ x, y: 16.88, r: 1.02 + k, t: 0.17, out, tone: k > 0.1 ? ochreTone : brown })
      for (const s of [-1, 1]) {
        w.post({ x: x + s * 1.13, y: 12.05, z: 0.03, r: 0.12, h: 4.5, sides: 6, tone: ochreTone })
        w.box({ x: x + s * 1.13, y: 16.5, w: 0.34, h: 0.3, d: 0.22, tone: brown, level: MIDDLE })
      }
    } else {
      w.window({ x, y: 12.75, w: 1.25, h: 2.1, frame: frameOf(i + 2), sill: null, seed: i + 27 })
      w.window({ x, y: 15.75, w: 1.15, h: 1.85, arch: true, frame: frameOf(i + 4), sill: brown, seed: i + 37 })
    }
    // Low stone rail under the windows of the third floor.
    const z = niche ? -0.08 : 0.12
    w.box({ x, y: 12.62, z: z - 0.1, w: 1.95, h: 0.12, d: 0.22, tone: 0xc6b69f, faces: 'flrtb' })
    for (let k = 0; k < 8; k++) w.post({ x: x - 0.85 + k * 0.243, y: 12.06, z, r: 0.055, top: 0.075, h: 0.56, sides: 4, tone: 0xc6b69f, level: MIDDLE })
  }
  for (const [x, y] of half ? [[25.1, 6.3], [31.8, 12.2], [36, 9.1], [42.4, 6]] : [[1, 13], [4.2, 9.6], [8, 5.9], [15.6, 9.2], [19, 12.9]]) w.aircon({ x, y })
  w.pipe({ x: half ? w.length - 0.35 : 0.35, to: H - 0.9, tone: 0x5c6064 })
  if (!half) {
    w.sign({ x: 0.95, y: 3.4, w: 0.5, h: 0.32, text: '7', style: 'plate' })
    w.sign({ x: 2.7, y: 3.9, w: 1.7, h: 0.55, text: 'ԲԱՆԿ', style: 'board', bg: 'wine' }) // a red board in 2019, its word is a guess
  }
}
