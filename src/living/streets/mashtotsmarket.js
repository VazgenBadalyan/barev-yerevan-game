// Two houses beside the covered market: the long stone house Mashtots 8 with its tall
// turquoise windows, and Mashtots 5B with three arches on clustered columns, a corner
// with a ring arch and an open loggia on the roof.
//
// Seen in photos of 23artashes on Wikimedia Commons (May 2019): Mashtots Avenue
// (Yerevan) 02, 04, 07 (number 8), 15, 18, 21, 27, 28, 37 (number 5B).
// Number 8: eight bays on 57.26 m, three windows each. Floors 3.65 m apart above a
// ground floor of 5.3 m. Number 5B: 28 pixels are a metre in photo 27 (the corner is
// 7.86 m on the map). What stands behind the trees and the side wall are guesses.
const eight = '33045819,-9114,7990'
const five = 543673139

export const takes = [
  [eight, 0, 4],
  [five, 1, 2, 3, 4],
]
export const places = [
  { name: 'Mashtots 8, left half', wall: [eight, 4], half: 0, part: ribs },
  { name: 'Mashtots 8, right half', wall: [eight, 4], half: 1, part: ribs },
  { name: 'Mashtots 8, blind side', wall: [eight, 0], part: blind },
  { name: 'Mashtots 5B, left half', wall: [five, 1], part: old5 },
  { name: 'Mashtots 5B, three arches', wall: [five, 1], part: arches5 },
  { name: 'Mashtots 5B, corner', wall: [five, 3], part: corner5 },
  { name: 'Mashtots 5B, loggia on the roof', wall: [five, 3], part: loggia5 },
  { name: 'Mashtots 5B, side', wall: [five, 4], part: side5 },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

// ---- Mashtots 8 ----
const brown = 0x8b7d76
const ledge = 0x7f7069
const mirror = [0x74c9d8, 0x7accd6, 0x6bbfce] // glass that shows the sky
const under = [0x66988c, 0x72a08c, 0x5f8d84] // and the trees
const bays = 8
const shops = [
  ['ՍՐՃԱՐԱՆ', 'cafe'],
  ['ՀԱԳՈՒՍՏ', 'clothes'],
  ['ԿՈՇԻԿ', 'shoes'],
  ['ՌԵՍՏՈՐԱՆ', 'restaurant'],
  ['ԾԱՂԻԿՆԵՐ', 'flowers'],
  ['ԿԱՐԱՈԿԵ', 'bar'],
  ['ՕՊՏԻԿԱ', 'optics'],
  ['ՍՈՒՐՃ', 'cafe'],
]
function ribs(w, kit, { half }) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    bay = w.length / bays,
    H = w.height,
    first = half ? 4 : 0,
    from = first * bay,
    to = from + 4 * bay,
    step = 2.12,
    pane = 1.36,
    floors = [5.75, 9.4, 13.05]
  w.stone({ tone: brown, from, to })
  w.plinth({ tone: 0x6d6a67, top: 0.55, from, to })
  for (let i = first; i < first + 4; i++) {
    const m = (i + 0.5) * bay
    // Ribs: two slim ones between the windows, a pair at the joint of two bays.
    for (const x of [-step / 2, step / 2]) w.box({ x: m + x, y: 5.3, w: 0.74, h: H + 0.05 - 5.3, d: 0.3, tone: brown, kind: 'ashlar', faces: 'flr' })
    for (const s of [-1, 1]) {
      w.box({ x: m + s * (bay / 2 - 0.43), y: 4.7, w: 0.7, h: H + 0.05 - 4.7, d: 0.3, tone: brown, kind: 'ashlar', faces: 'flrb' })
      w.box({ x: m + s * (bay / 2 - 0.43), y: 4.45, w: 0.55, h: 0.25, d: 0.24, tone: ledge, faces: 'flrb', level: MIDDLE })
    }
    for (const [k, u] of [-step, 0, step].entries()) {
      const x = m + u
      for (const [j, y] of floors.entries()) {
        const n = i * 7 + k * 3 + j * 5,
          tones = j ? mirror : under
        // A few rooms with light behind the mirror glass.
        if (n % 9 === 4) w.glass(x, y, 0.03, pane + 0.04, 2.65, { goods: 'office', seed: n })
        else w.sheet(x, y, 0.03, pane + 0.04, 2.65, tones[n % 3], ALWAYS, 'metal')
        w.sheet(x, y + (n % 4 ? 1.15 : 0.85), 0.05, pane, 0.07, 0x2f3a3c, MIDDLE)
        if (n % 4 === 0) w.sheet(x, y + 1.5, 0.05, pane, 0.07, 0x2f3a3c, NEAR)
        for (const s of [-1, 1]) w.sheet(x + s * 0.66, y, 0.045, 0.06, 2.65, 0x2f3a3c, NEAR)
      }
      // Blocks under each window stand out a little, the top ones rise over the edge.
      w.box({ x, y: 5.32, w: 1.5, h: 0.43, d: 0.4, tone: ledge, kind: 'ashlar', faces: 'flrtb' })
      for (const y of [8.4, 12.05]) w.box({ x, y, w: 1.5, h: 1, d: 0.38, tone: ledge, kind: 'ashlar', faces: 'flrtb' })
      w.box({ x, y: 15.7, w: 1.5, h: H + 0.45 - 15.7, d: 0.46, tone: brown, kind: 'ashlar', faces: 'flrtb' })
      w.box({ x, y: H - 0.1, z: -0.5, w: 1.5, h: 0.55, d: 0.5, tone: brown, faces: 'lrkt', level: MIDDLE })
    }
    // One wide round arch in each bay.
    const lo = w.grade(m, 0.3),
      r = 2.25,
      top = 4.05
    w.display({ x: m, y: 0.06, w: 2 * r, h: top - lo - 0.06, arch: true, goods: shops[i][1], frame: 'iron', bays: 4, room: 4.5, depth: 0.5, sill: null })
    w.ring({ x: m, y: top - r, r: r + 0.02, t: 0.72, out: 0.05, tone: ledge })
    w.box({ x: m, y: lo + 2.45, z: -0.48, w: 2 * r - 0.1, h: 0.09, d: 0.08, tone: 'iron', level: MIDDLE })
    for (const s of [-1, 1]) w.box({ x: m + s * 0.12, y: lo + 0.95, z: -0.44, w: 0.04, h: 0.5, d: 0.05, tone: 'steel', kind: 'metal', level: NEAR })
    w.sign({ x: m, y: 4.46, w: i % 3 ? 2.6 : 3, h: 0.54, text: shops[i][0], style: i % 3 === 0 ? 'board' : 'letters', bg: ['iron', 'wine', 'navy'][i % 3], fg: '#ece4d4' })
    w.lamp({ x: m + bay / 2 - (i === bays - 1 ? 0.5 : 0.43), y: 3.7, style: 'globe' })
  }
  if (half) w.pipe({ x: from + 0.01, from: 0.4, to: H - 0.2, tone: 0xb9b6ae })
  // The arched metal roof over the middle, seen over the edge.
  const l = w.length * 0.17,
    r = w.length * 0.74,
    n = 14,
    at = (i) => {
      const u = i / n
      return [l + (r - l) * u, H + 0.25 + 2.1 * (1 - (2 * u - 1) ** 2)]
    }
  for (let i = 0; i < n; i++) {
    const [a, y] = at(i),
      [b, v] = at(i + 1)
    if ((a + b) / 2 < from || (a + b) / 2 >= to) continue
    w.quad([[a, y - 0.05, -0.9], [b, v - 0.05, -0.9], [b, v + 0.12, -0.9], [a, y + 0.12, -0.9]], 0x7d3630, { kind: 'metal' })
    w.quad([[a, y - 0.5, -0.9], [b, v - 0.5, -0.9], [b, v - 0.4, -0.9], [a, y - 0.4, -0.9]], 0x7d3630, { kind: 'metal', level: MIDDLE })
    w.quad([[a, y + 0.12, -0.9], [b, v + 0.12, -0.9], [b, v + 0.12, -13], [a, y + 0.12, -13]], 0x74443d, { kind: 'metal' })
    w.quad([[b, H - 0.4, -13], [a, H - 0.4, -13], [a, y + 0.12, -13], [b, v + 0.12, -13]], 0x5b3a35)
    w.quad([[a, H - 0.4, -1.4], [b, H - 0.4, -1.4], [b, v + 0.05, -1.4], [a, y + 0.05, -1.4]], 0x4a3431)
  }
}
// The end towards Lusavorich Street has no windows, only stones that stand out.
function blind(w, kit) {
  const { MIDDLE } = kit.levels,
    H = w.height
  w.stone({ tone: brown })
  w.stone({ tone: brown, bottom: H, top: H + 0.35 })
  w.plinth({ tone: 0x6d6a67, top: 0.55 })
  for (const [x, y, a, b] of [[5.2, 8.2, 0.5, 1.6], [5.8, 9.4, 0.5, 1.8], [6.4, 7.2, 0.5, 1.7], [6.4, 10.7, 0.5, 1.4], [7, 8.7, 0.5, 2.1], [7.6, 7.9, 0.5, 1.3], [7.6, 10.4, 0.5, 1.7], [8.2, 9.1, 0.5, 1.5], [5.5, 11.6, 0.9, 0.5], [7.3, 6.5, 0.9, 0.5]])
    w.box({ x, y, w: a, h: b, d: 0.2, tone: ledge, kind: 'ashlar', level: MIDDLE })
  w.pipe({ x: w.length - 0.4, tone: 0x9a9793 })
}

// ---- Mashtots 5B ----
const tuff = 0xb59f94 // rosy grey blocks
const dark = 0x97867d // ledges, columns
const wood = 0x8a5a33
const cut = 38.2 // here the part with the three arches begins
const row = [5.2, 9.5, 13.5] // sills of the upper floors
const ring = (w, x, y, r, t = 0.2, out = 0.08, tone = dark) => w.ring({ x, y, r, t, out, tone })
const frameOf = (i, j) => [wood, 'white', wood, 0xcfc6b8, 'white'][(i * 2 + j) % 5]
function top5(w, from, to, H, wall = 1.1) {
  w.cornice({ y: H, h: 0.85, out: 0.6, tone: dark, teeth: true, from, to })
  w.box({ x: (from + to) / 2, y: H, z: -0.45, w: to - from, h: wall, d: 0.45, tone: tuff, kind: 'ashlar', faces: 'flrkt' })
}
function shop(w, x, wide, text, goods, bg = 'iron') {
  w.display({ x, w: wide, y: 0.12, h: 2.75, goods, frame: 'iron', bays: Math.max(2, Math.round(wide / 1.5)), sill: 'basalt' })
  w.sign({ x, y: 3.35 + Math.max(0, w.grade(x)), w: wide + 0.3, h: 0.62, text, style: 'board', bg, fg: bg === 'white' ? '#2f7a4f' : '#f2ece0' })
}
function old5(w, kit) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    n = 9,
    b = cut / n
  w.stone({ tone: tuff, from: 0, to: cut })
  w.stone({ tone: 0x8a7b74, kind: 'rough', course: 0.5, out: 0.06, top: 4.45, from: 0, to: cut })
  w.band({ y: 4.45, h: 0.24, out: 0.16, tone: dark, from: 0, to: cut })
  top5(w, 0, cut, H, 0.35)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * b
    if (i % 2 === 0) {
      // Pairs of windows under one flat arch.
      for (const s of [-0.72, 0.72]) {
        w.window({ x: x + s, y: row[0], w: 0.95, h: 1.95, frame: frameOf(i, 0), sill: null, grille: i === 4, seed: i + s })
        w.window({ x: x + s, y: row[1], w: 0.95, h: 2.05, arch: true, frame: frameOf(i, 1), sill: null, seed: i + s + 3 })
        w.window({ x: x + s, y: row[2], w: 0.9, h: 1.8, arch: true, frame: frameOf(i, 2), sill: null, seed: i + s + 6 })
      }
      ring(w, x, 11.15, 1.5, 0.24)
      w.band({ y: row[2] - 0.16, h: 0.14, out: 0.1, tone: dark, from: x - 1.5, to: x + 1.5 })
    } else {
      // Between them doors to iron balconies, one of them glazed in by its owner.
      for (const [j, y] of row.entries()) {
        const closed = (i === 3 && j === 1) || (i === 7 && j === 2)
        w.window({ x, y: y - 0.1, w: 1.15, h: 2.3, arch: j === 2, panes: 'vent', frame: frameOf(i, j), sill: null, seed: i * 3 + j })
        w.balcony({ x, y: y - 0.12, w: 2.2, out: 0.9, h: closed ? 1 : 0.95, style: closed ? 'glazed' : 'iron', tone: dark })
      }
    }
    if (i % 3 === 1) w.aircon({ x: x + 1.65, y: 9.9 - (i % 2) * 4 })
  }
  for (const x of [b * 1, b * 5, b * 7]) w.pipe({ x, from: 0.3, to: H - 0.9, tone: 0x8f8b86 })
  // Names of the shops as the map has them.
  shop(w, 5.2, 5, 'Ալֆա Ֆարմ', 'pharmacy', 'green')
  shop(w, 15.6, 4.6, 'Gabrieli', 'shoes', 'graphite')
  shop(w, 28.4, 6.4, 'Roberto Piraloff', 'menswear', 'iron')
  shop(w, 35.6, 3.2, 'ՍՈՒՐՃ', 'cafe', 'wine')
  w.door({ x: 10.2, w: 1.5, h: 2.5, style: 'wood', arch: true, surround: dark })
  w.door({ x: 21.6, w: 1.5, h: 2.5, style: 'iron', arch: true, surround: dark })
  for (const x of [12.1, 19.2, 23.8]) w.window({ x, y: 1.5, w: 0.95, h: 1.6, frame: wood, grille: true, sill: null })
  for (const [x, y] of [[9.8, 12.2], [26.9, 8.4]]) w.disc({ x, y, z: 0.45, r: 0.42, tone: 0xd2cfc8, sides: 8, upright: true, level: MIDDLE })
}
// Round shafts side by side with a small capital each.
function shafts(w, kit, x, count, lo, hi) {
  const { MIDDLE, NEAR } = kit.levels
  for (let k = 0; k < count; k++) {
    const u = x + (k - (count - 1) / 2) * 0.33
    w.post({ x: u, y: lo, z: 0.04, r: 0.145, h: hi - lo, tone: tuff, sides: 8 })
    w.post({ x: u, y: hi - 0.03, z: 0.04, r: 0.145, top: 0.2, h: 0.3, tone: dark, sides: 6, level: NEAR })
  }
  w.box({ x, y: hi + 0.22, w: count * 0.33 + 0.16, h: 0.26, d: 0.3, tone: dark, faces: 'flrtb', level: MIDDLE })
  w.box({ x, y: lo - 0.22, w: count * 0.33 + 0.12, h: 0.24, d: 0.26, tone: dark, level: MIDDLE })
}
function arches5(w, kit) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    L = w.length,
    axes = [4.4, 8.05, 11.7].map((x) => cut + x),
    spring = 11.25
  w.stone({ tone: tuff, from: cut, to: L })
  w.stone({ tone: 0x8a7b74, kind: 'rough', course: 0.5, out: 0.06, top: 4.45, from: cut, to: L })
  w.band({ y: 4.45, h: 0.24, out: 0.2, tone: dark, from: cut, to: L })
  top5(w, cut, L, H, 1.2)
  for (const [i, x] of axes.entries()) {
    const wide = i === 1
    for (const s of wide ? [0] : [-0.72, 0.72]) {
      const width = wide ? 1.7 : 0.98
      w.window({ x: x + s, y: row[0], w: width, h: 2, panes: wide ? 'three' : 'two', frame: wood, sill: null, seed: i + s })
      w.window({ x: x + s, y: row[1], w: width, h: wide ? 2.6 : 2.15, arch: wide ? 0.8 : true, panes: wide ? 'cross' : 'two', frame: wood, sill: null, seed: i + s + 2 })
      w.window({ x: x + s, y: row[2], w: wide ? 1.7 : 0.92, h: wide ? 2.05 : 1.75, arch: wide ? 0.7 : true, frame: wood, sill: null, seed: i + s + 4 })
    }
    ring(w, x, spring + 0.45, 1.42, 0.17, 0.1)
    ring(w, x, spring + 0.45, 1.62, 0.17, 0.17, tuff)
  }
  // A frame of clustered columns over two floors carries the arches.
  for (const [x, n] of [[cut + 0.85, 2], [cut + 2.35, 2], [(axes[0] + axes[1]) / 2, 3], [(axes[1] + axes[2]) / 2, 3], [axes[2] + 2.05, 2]]) shafts(w, kit, x, n, 4.9, spring)
  w.band({ y: row[2] - 0.2, h: 0.16, out: 0.14, tone: dark, from: cut + 0.4, to: L - 0.2 })
  w.aircon({ x: axes[0], y: 8.6 })
  w.aircon({ x: axes[1] + 1.45, y: 14.3 })
  w.pipe({ x: cut + 0.12, from: 0.3, to: H - 0.9, tone: 0x9a9590 })
  shop(w, cut + 5.1, 6.2, 'Bogatto', 'menswear', 'iron')
  shop(w, cut + 10.9, 3.4, 'RG Pharm', 'pharmacy', 'white')
  w.window({ x: L - 1.2, y: 1.5, w: 0.95, h: 1.6, frame: wood, grille: true, sill: null })
  w.door({ x: cut + 0.95, w: 1.1, h: 2.4, style: 'iron' })
  w.lamp({ x: cut + 13.1, y: 3, style: 'lantern' })
  w.disc({ x: cut + 7.2, y: H + 1.6, z: -0.2, r: 0.5, tone: 0xd2cfc8, sides: 8, upright: true, level: MIDDLE })
}
// The deep arch of four rings that runs down to the shops.
function portal(w, x, kit) {
  const { MIDDLE } = kit.levels,
    y = 10.35
  for (const [k, r] of [0.95, 1.22, 1.49].entries()) {
    const out = 0.05 + k * 0.07,
      tone = k % 2 ? tuff : dark
    w.ring({ x, y, r, t: 0.27, out, tone })
    for (const s of [-1, 1]) w.box({ x: x + s * (r + 0.135), y: 4.7, w: 0.27, h: y - 4.7, d: out, tone, faces: 'flr', level: MIDDLE })
  }
  w.window({ x, y: 9.4, w: 1.55, h: 2, arch: 0.75, panes: 'cross', frame: wood, sill: null, seed: x })
  // Below it an open balcony with a white wall.
  w.hole({ x, y: 5.2, w: 1.55, h: 2.6, depth: 0.9, tone: 0xcfc8ba })
  w.sheet(x, 5.2, -0.9, 1.55, 2.6, 0xcfc8ba)
  w.glass(x - 0.1, 5.75, -0.87, 1, 1.5, { goods: 'home' })
  for (const u of [-0.6, -0.1, 0.4]) w.sheet(x + u, 5.75, -0.85, 0.07, 1.5, 'white', MIDDLE)
  w.box({ x, y: 6.05, z: -0.06, w: 1.55, h: 0.05, d: 0.05, tone: 'iron', level: MIDDLE })
  for (const s of [-1.45, 1.45]) w.window({ x: x + s, y: 13.35, w: 0.9, h: 1.75, arch: true, frame: wood, sill: null, seed: s })
}
function corner5(w, kit) {
  const L = w.length,
    H = w.height
  const step = kit.wall(five, 2)
  step.stone({ tone: tuff })
  w.stone({ tone: tuff })
  w.stone({ tone: 0x8a7b74, kind: 'rough', course: 0.5, out: 0.06, top: 4.3 })
  w.ends = [0, 0.5]
  w.cornice({ y: H, h: 0.85, out: 0.6, tone: dark, teeth: true })
  portal(w, L / 2, kit)
  w.display({ x: L / 2, w: 4.4, y: 0.1, h: 2.7, goods: 'phones', frame: 'white', bays: 3 })
  w.sign({ x: L / 2, y: 3.3, w: L - 0.3, h: 0.8, text: 'ՀԵՌԱԽՈՍ', style: 'lightbox', bg: 0x3f8f3c, fg: '#f4f7ee' })
}
// Four open walls on the roof around a dark core.
function loggia5(w, kit) {
  const { ALWAYS, MIDDLE } = kit.levels,
    L = w.length,
    D = 7.9,
    base = w.height - 0.3,
    e = 0.15,
    corner = [[e, -e], [L - e, -e], [L - e, -D], [e, -D]]
  if (!kit.pen.dry) w.box({ x: L / 2, y: base, z: -D + 1.3, w: L - 2.7, h: 4, d: D - 2.6, tone: 0x3d3430, kind: 'plaster', faces: 'flrk' })
  for (const [k, [a, b]] of [[0, 1], [1, 2], [2, 3], [3, 0]].entries()) {
    const [p, q] = [corner[a], corner[b]].map(([x, z]) => {
      const g = w.at(x, z)
      return [g.x, g.z]
    })
    const l = kit.line(p, q, w.height + 5)
    l.Y = w.Y
    l.stone({ tone: tuff, bottom: base, top: w.height + 4.35 })
    l.box({ x: l.length / 2, y: w.height + 0.62, w: l.length + 0.2, h: 0.16, d: 0.1, tone: dark, level: MIDDLE })
    l.ends = [0.4, 0.4]
    l.cornice({ y: w.height + 4.6, h: 0.6, out: 0.4, tone: dark, teeth: k !== 2 })
    if (k === 2) continue
    const n = 5,
      gap = l.length / (n + 0.35)
    for (let i = 0; i < n; i++) {
      const x = l.length / 2 + (i - (n - 1) / 2) * gap
      l.hole({ x, y: w.height + 0.8, w: 1.02, h: 2.9, arch: true, depth: 0.4 })
      if (i) l.box({ x: x - gap / 2, y: w.height + 3.05, w: gap - 1, h: 0.18, d: 0.07, tone: dark, level: MIDDLE })
    }
  }
  // Two flat steps close the roof, a dish stands on it.
  w.box({ x: L / 2, y: w.height + 4.55, z: -D, w: L, h: 0.12, d: D - 0.1, tone: 0x77726d, faces: 'flrkt', level: ALWAYS })
  w.box({ x: L / 2, y: w.height + 4.6, z: -D + 0.8, w: L - 1.6, h: 0.75, d: D - 1.7, tone: dark, faces: 'flrkt' })
  w.post({ x: 1.3, y: w.height + 5.3, z: -1.6, r: 0.05, h: 0.7, tone: 'steel', level: MIDDLE })
  w.disc({ x: 1.3, y: w.height + 6.4, z: -1.4, r: 0.85, tone: 0xcfccc5, sides: 10, upright: true, level: MIDDLE })
}
function side5(w, kit) {
  const H = w.height,
    L = w.length,
    D = 7.9
  // Its left end is the corner with the loggia: the same portal once more.
  w.stone({ tone: tuff })
  w.stone({ tone: 0x8a7b74, kind: 'rough', course: 0.5, out: 0.06, top: 4.3 })
  w.ends = [0.5, 0]
  w.cornice({ y: H, h: 0.85, out: 0.6, tone: dark, teeth: true })
  portal(w, D / 2, kit)
  for (let i = 0; i < 5; i++) {
    const x = D + 1.8 + i * 3.1
    if (x > L - 1) break
    for (const [j, y] of row.entries()) w.window({ x, y, w: 1.1, h: 1.95, arch: j === 2, frame: frameOf(i, j), sill: null, seed: i * 3 + j })
    w.window({ x, y: 1.6, w: 1.1, h: 1.6, frame: wood, grille: true, sill: null })
  }
  w.pipe({ x: D + 0.2, from: 0.3, to: H - 0.9, tone: 0x8f8b86 })
}
