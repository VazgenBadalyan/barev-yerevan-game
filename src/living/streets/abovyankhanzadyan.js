// Yegor Khanzadyan's house, Abovyan 3/1 at the corner of Pushkin Street: nearly black tuff in
// deep rows, a bay on the cut corner with the door below it, and the wide arched window under
// a gable towards Pushkin. In front of it lies the painted carpet, see muralPlan.js.
//
// Seen on "Abovyan street, Yerevan 22" (2019) and "Abovyan str. Yegor Khanzadyan's house
// 01" to "06" (2015), all by 23artashes, CC BY-SA 4.0, and on a photo of spring 2026: the red
// glass room of the restaurant and the green door are gone, the shop of today has its name on
// the bay. Heights are measured in the first picture, good to about 0.3 m. The map has a
// sharp corner, so the wall with the door stands across it.
// Guesses: the windows behind the trees in the middle of the front, the shops at its right.
const house = 473409345

export const takes = [[house, 0, 1]]
export const places = [
  { name: 'Khanzadyan house, Abovyan Street', wall: [house, 1], part: abovyan },
  { name: 'Khanzadyan house, Pushkin Street', wall: [house, 0], part: pushkin },
  { name: 'Khanzadyan house, bay on the corner', wall: [house, 1], part: bay },
]
export function build(at, place, kit) {
  place.part(at, kit)
}

const tuff = 0x544c47
const ledge = 0x6b615a
const sunk = 0x25201e
const foot = 0x625c57
const tan = 0xc0a582 // frames of the windows
const lit = 0xd6b27c // the wood of the new windows
const gold = '#c9a45c'
const belt = 4.75
const upper = 5.95 // sills of the upper floor

// The rows: a dark groove every half metre, left out where a window is.
function rows(w, from, to, low, high, { MIDDLE }) {
  const n = Math.round((high - low) / 0.52)
  for (let i = 1; i < n; i++) {
    const y = low + (i * (high - low)) / n
    let x = from
    const cuts = w.holes.filter((q) => q.lo < y + 0.12 && q.hi > y - 0.06 && q.r > from && q.l < to).sort((p, q) => p.l - q.l)
    for (const [l, r] of [...cuts.map((q) => [q.l - 0.14, q.r + 0.14]), [to, to]]) {
      if (l - x > 0.1) {
        w.quad([[x, y, 0.025], [l, y, 0.025], [l, y + 0.07, 0.025], [x, y + 0.07, 0.025]], sunk, { level: MIDDLE })
        w.quad([[x, y - 0.045, 0.025], [l, y - 0.045, 0.025], [l, y, 0.025], [x, y, 0.025]], ledge, { level: MIDDLE })
      }
      x = Math.max(x, r)
    }
  }
}
function shell(w, kit) {
  const L = w.length
  w.stone({ tone: tuff, course: 0.52 })
  w.plinth({ tone: foot, kind: 'ashlar', top: 0.95, out: 0.09 })
  w.band({ y: belt, h: 0.3, out: 0.16, tone: ledge })
  w.band({ y: belt + 0.72, h: 0.14, out: 0.1, tone: ledge })
  w.cornice({ y: w.height, h: 0.62, out: 0.6, tone: 0x5c544e, teeth: true })
  rows(w, 0.05, L - 0.05, 1.05, belt - 0.05, kit.levels)
  rows(w, 0.05, L - 0.05, belt + 0.9, w.height - 0.62, kit.levels)
}
// Two casements with a flat pillar between them, as on the ground floor to Pushkin.
function pair(w, x, y, h, { MIDDLE }, wide = 1.6) {
  w.window({ x, y, w: wide, h, panes: 'two', frame: lit, sill: ledge, surround: ledge, goods: 'gallery' })
  w.box({ x, y, z: -0.16, w: 0.3, h, d: 0.12, tone: lit, faces: 'flr', level: MIDDLE })
  w.box({ x, y: y + h - 0.24, z: -0.16, w: 0.44, h: 0.18, d: 0.16, tone: lit, faces: 'flrb', level: MIDDLE })
}

function abovyan(w, kit) {
  const { MIDDLE } = kit.levels
  const top = { y: upper, h: 2.6, frame: tan, sill: ledge, surround: ledge }
  w.windows({ ...top, at: [4, 6.6, 9.2, 11.8], w: 1.25 })
  w.windows({ ...top, at: [14.2, 17.3, 22.7, 25.4], w: 1.55 })
  w.window({ ...top, x: 20, y: 5.45, h: 3.1, w: 1.45 })
  w.balcony({ x: 20, y: 5.4, w: 2.5, out: 0.95, style: 'iron', tone: ledge })
  for (const x of [3.7, 6.5, 9.2, 11.6]) pair(w, x, 1.55, 2.3, kit.levels, 1.45)
  // Shops of the right half.
  w.door({ x: 13.4, w: 1.3, h: 2.5, style: 'wood', goods: 'carpets' })
  w.display({ x: 14.9, w: 1.1, y: 0.7, h: 2.3, goods: 'carpets', frame: 0x4a2f22 })
  w.sign({ text: 'ԳՈՐԳԵՐ', x: 14.1, y: 3.7, z: 0.06, w: 2.5, h: 0.5, style: 'letters', fg: '#c5352c' })
  w.display({ x: 17.3, w: 1.9, y: 0.95, h: 2.5, goods: 'menswear', frame: 0xa9783f })
  w.door({ x: 20, w: 1.5, h: 2.6, style: 'wood', leaves: 2, frame: 0xa9783f, goods: 'menswear' })
  w.display({ x: 22.7, w: 1.9, y: 0.95, h: 2.5, goods: 'menswear', frame: 0xa9783f })
  w.display({ x: 25.4, w: 1.8, y: 0.95, h: 2.5, goods: 'papered', frame: 0xa9783f })
  shell(w, kit)
  w.box({ x: 20, y: 3.62, z: 0, w: 7.6, h: 0.82, d: 0.1, tone: 0x2b2725, faces: 'flrtb', level: MIDDLE })
  w.sign({ text: 'ՏՂԱՄԱՐԴՈՒ ՀԱԳՈՒՍՏ', x: 20, y: 3.76, z: 0.13, w: 6.4, h: 0.52, style: 'letters', fg: gold, font: 'serif' })
  for (const x of [12.7, 15.85]) w.pipe({ x, from: 0.3, to: w.height - 0.6, tone: 0x3b3531 })
}
function pushkin(w, kit) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    H = w.height,
    // the gable: middle, half its width
    x = 10.5,
    half = 3.6
  const wide = 3.7,
    tall = 3.15,
    rise = 1.25
  w.window({ x, y: upper - 0.1, w: wide, h: tall, panes: 'one', frame: tan, sill: ledge, surround: tan, arch: rise, goods: 'office' })
  for (const u of [1.2, 3.9, 6]) w.window({ x: u, y: 6.1, w: u > 5 ? 0.9 : 1, h: 1.75, frame: tan, sill: ledge, surround: ledge })
  w.window({ x: 16.3, y: upper, w: 1.7, h: 2.6, frame: tan, sill: ledge, surround: ledge })
  pair(w, x, 1.55, 2.4, kit.levels)
  pair(w, 16.3, 1.55, 2.4, kit.levels)
  for (const u of [1.2, 3.75]) w.window({ x: u, y: 1.25, w: 1, h: 2.65, frame: lit, sill: ledge, surround: ledge, goods: 'gallery' })
  w.door({ x: 5.85, w: 1.1, h: 2.9, style: 'glass', frame: 'iron', goods: 'lobby' })
  shell(w, kit)
  // Bars of the arched window. The upper ones fan out like the real ones do not quite.
  const spring = upper - 0.1 + tall - rise
  for (let i = 1; i < 8; i++) {
    const u = i / 4 - 1
    const high = tall - rise + rise * Math.sqrt(1 - u * u)
    w.box({ x: x + (u * wide) / 2, y: upper - 0.1, z: -0.16, w: i % 2 ? 0.05 : 0.1, h: high - 0.05, d: 0.05, tone: tan, faces: 'flr', level: i % 2 ? NEAR : MIDDLE })
  }
  for (const [y, t] of [[upper + 0.52, 0.05], [upper + 1.15, 0.05], [spring - 0.05, 0.12]]) w.box({ x, y, z: -0.16, w: wide - 0.05, h: t, d: 0.06, tone: tan, faces: 'ftb', level: t > 0.1 ? MIDDLE : NEAR })
  // Flat pillars at both ends of the gable, then the gable itself and a small roof behind it.
  for (const s of [-1, 1]) w.pier({ x: x + s * (half - 0.35), w: 0.7, bottom: 0.95, top: H - 0.6, out: 0.17, tone: tuff, course: 0.52, cap: false })
  const peak = H + 2.05,
    out = 0.5
  const p = (u, y, z) => [x + u, y, z]
  w.quad([p(-half, H - 0.02, 0.2), p(half, H - 0.02, 0.2), p(0, peak, 0.2), p(0, peak, 0.2)], tuff, { kind: 'ashlar', course: 0.52, level: ALWAYS })
  for (const s of [-1, 1]) {
    const e = half + 0.45,
      lowest = H - 0.05
    // the sloping cornice: its face, its underside and the roof
    const face = [p(s * e, lowest, out), p(0, peak, out), p(0, peak + 0.42, out), p(s * e, lowest + 0.36, out)]
    const under = [p(s * e, lowest, out), p(s * e, lowest, 0), p(0, peak, 0), p(0, peak, out)]
    const roof = [p(s * e, lowest + 0.36, out), p(0, peak + 0.42, out), p(0, peak + 0.42, -5.5), p(s * e, lowest + 0.36, -5.5)]
    w.quad(s < 0 ? face : [...face].reverse(), 0x5c544e, { level: ALWAYS })
    w.quad(s < 0 ? [...under].reverse() : under, 0x3d3733, { level: MIDDLE })
    w.quad(s < 0 ? roof : [...roof].reverse(), 0x6a6765, { kind: 'metal', level: ALWAYS })
  }
  w.disc({ x, y: H + 0.85, z: 0.23, r: 0.42, sides: 14, tone: sunk, upright: true, level: MIDDLE })
  w.pipe({ x: x + half + 0.3, from: 0.3, to: H - 0.6, tone: 0x3b3531 })
  w.pipe({ x: x - half - 0.3, from: 0.3, to: H - 0.6, tone: 0x3b3531 })
}

// The bay stands across the corner. Its corners in the frame of the wall to Abovyan.
const plan = [[0, -1.8], [-1.3, -0.5], [0.5, 1.3], [1.8, 0]]
function bay(w, kit) {
  const { ALWAYS, MIDDLE } = kit.levels,
    H = w.height,
    floor = 4.55,
    top = H + 0.12
  const points = plan.map(([x, z]) => w.at(x, z))
  for (let i = 0; i < 3; i++) {
    const [a, b] = [points[i], points[i + 1]]
    const f = kit.line([a.x, a.z], [b.x, b.z], top)
    if (i === 1) f.window({ x: f.length / 2, y: upper + 0.05, w: 1.35, h: 2.65, frame: 0xe4ddd0, sill: ledge, surround: ledge })
    f.stone({ tone: tuff, course: 0.52, bottom: floor, top })
    f.band({ y: floor, h: 0.24, out: 0.1, tone: ledge })
    f.band({ y: upper - 0.4, h: 0.16, out: 0.08, tone: ledge })
    f.band({ y: 9, h: 0.12, out: 0.06, tone: ledge })
    f.box({ x: f.length / 2, y: top - 0.62, w: f.length + 0.5, h: 0.2, d: 0.28, tone: 0x5c544e, faces: 'flrb', level: MIDDLE })
    f.box({ x: f.length / 2, y: top - 0.42, w: f.length + 1, h: 0.42, d: 0.55, tone: 0x5c544e, faces: 'flrtb', level: ALWAYS })
    if (i === 1) f.sign({ text: 'pabló', x: f.length / 2, y: 4.92, z: 0.02, w: 1.15, h: 0.46, style: 'letters', fg: '#f1efe9', font: 'serif' })
  }
  const flat = (y, k = 1, list = plan) => list.map(([x, z]) => [0.2 + (x - 0.2) * k, y, -0.2 + (z + 0.2) * k])
  w.quad(flat(top - 0.02), 0x6a6765, { kind: 'metal' })
  w.quad(flat(floor).reverse(), 0x2c2826)
  corner(w, kit, floor)
}
// The cut corner below the bay: the door with a black board over it and three steps.
const cut = [[0, -1.45], [-1.05, -0.4], [0.4, 1.05], [1.45, 0]]
function corner(w, kit, top) {
  const { MIDDLE } = kit.levels
  const points = cut.map(([x, z]) => w.at(x, z))
  for (let i = 0; i < 3; i++) {
    const [a, b] = [points[i], points[i + 1]]
    const f = kit.line([a.x, a.z], [b.x, b.z], top)
    if (i === 1) {
      f.door({ x: f.length / 2, y: 0.34, w: 1.3, h: 2.55, style: 'glass', leaves: 1, frame: 'iron', goods: 'gallery', steps: 0x8d8983 })
      f.box({ x: f.length / 2, y: 3.0, w: 1.34, h: 0.75, d: 0.05, tone: 0x151414, faces: 'flrtb' })
    }
    f.stone({ tone: tuff, course: 0.52, top })
    f.plinth({ tone: foot, kind: 'ashlar', top: 0.95, out: 0.06 })
    rows(f, 0.02, f.length - 0.02, 1.05, top - 0.3, kit.levels)
    if (i === 1) for (const s of [-1, 1]) f.box({ x: f.length / 2 + s * 0.92, y: 3.9, w: 0.2, h: 0.65, d: 0.3, tone: ledge, faces: 'flrb', level: MIDDLE })
  }
  w.spot(-0.1, 0.1, 45).solid({ w: 2.05, d: 0.66, h: 3, name: 'corner' })
}
