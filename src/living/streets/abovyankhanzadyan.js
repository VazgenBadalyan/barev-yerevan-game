// Yegor Khanzadyan's house, Abovyan 3/1 at the corner of Pushkin Street: nearly black tuff in
// deep rows, a bay on the corner, the wide arched window under a gable towards Pushkin and
// the red glass room of the restaurant on Abovyan.
//
// Seen on "Abovyan street, Yerevan 22" (2019) and "Abovyan str. Yegor Khanzadyan's house
// 01" to "06" (2015), all by 23artashes, CC BY-SA 4.0. Heights are measured in the first
// picture, good to about 0.3 m. The corner of the real house is cut off and has the green
// door in it. The map has a sharp corner, so the door stands just beside it.
// Guesses: the windows behind the trees in the middle of the front, the wall left of the
// gable. The signs only say what is sold.
const house = 473409345

export const takes = [[house, 0, 1]]
export const clear = [{ from: [-5965.2, 3455.6], to: [-5958.8, 3449], width: 4 }]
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
const green = 0x1f4a3a
const red = 0x691d25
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
function pair(w, x, y, h, { MIDDLE }) {
  w.window({ x, y, w: 1.9, h, panes: 'two', frame: tan, sill: ledge, surround: ledge, goods: 'office' })
  w.box({ x, y, z: -0.16, w: 0.34, h, d: 0.12, tone: tan, faces: 'flr', level: MIDDLE })
  w.box({ x, y: y + h - 0.24, z: -0.16, w: 0.48, h: 0.18, d: 0.16, tone: tan, faces: 'flrb', level: MIDDLE })
}

function abovyan(w, kit) {
  const { MIDDLE } = kit.levels
  const top = { y: upper, h: 2.6, frame: tan, sill: ledge, surround: ledge }
  w.windows({ ...top, at: [4, 6.6, 9.2, 11.8], w: 1.25 })
  w.windows({ ...top, at: [14.2, 17.3, 22.7, 25.4], w: 1.55 })
  w.window({ ...top, x: 20, y: 5.45, h: 3.1, w: 1.45 })
  w.balcony({ x: 20, y: 5.4, w: 2.5, out: 0.95, style: 'iron', tone: ledge })
  // The green door beside the corner, a panel of patterned tiles above it.
  w.door({ x: 1.35, w: 1.4, h: 2.5, y: 0.3, style: 'wood', leaves: 2, frame: green, goods: 'restaurant', surround: ledge })
  w.band({ y: 3.25, h: 1.1, out: 0.06, tone: 0x5d8288, carved: 'flower', from: 0.65, to: 2.05 })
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
  glassRoom(w, 2.7, 11.9, kit)
}
// The red room in front of the house: a panel below, small panes, a sloping roof.
function glassRoom(w, from, to, kit) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    out = 2.3,
    n = 5,
    step = (to - from) / n,
    mid = (from + to) / 2,
    low = Math.min(...[from, to].map((x) => w.grade(x, out))) - 0.1
  w.solid({ x: mid, z: out / 2, w: to - from, d: out, h: 3, name: 'terrace' })
  const roof = (z) => 4.15 - (z / out) * 1.05
  const o = out + 0.25
  w.quad([[from - 0.12, roof(o), o], [to + 0.12, roof(o), o], [to + 0.12, roof(0), 0.04], [from - 0.12, roof(0), 0.04]], red, { kind: 'cloth' })
  w.box({ x: mid, y: roof(o) - 0.34, z: o - 0.06, w: to - from + 0.24, h: 0.34, d: 0.07, tone: red, kind: 'cloth', faces: 'fklrb', level: ALWAYS })
  for (const [x, s] of [[from, -1], [to, 1]]) {
    const [a, b] = s < 0 ? [0.03, out] : [out, 0.03]
    w.quad([[x, low, a], [x, low, b], [x, roof(b) - 0.02, b], [x, roof(a) - 0.02, a]], red, { kind: 'plaster' })
    w.glass(x + s * 0.03, 1.05, out / 2, out - 0.35, 1.75, { goods: 'restaurant', depth: 6, side: -s })
    for (const z of [0.55, 1.15, 1.75]) w.box({ x: x + s * 0.045, y: 1.05, z: z - 0.03, w: 0.05, h: 1.75, d: 0.06, tone: red, faces: 'lrk', level: NEAR })
    w.box({ x: x + s * 0.045, y: 1.9, z: 0.2, w: 0.05, h: 0.06, d: out - 0.4, tone: red, faces: 'lrtb', level: NEAR })
  }
  w.box({ x: mid, y: low, z: out - 0.1, w: to - from, h: 1 - low, d: 0.14, tone: red, kind: 'plaster', faces: 'flrt', level: ALWAYS })
  w.glass(mid, 1, out, to - from, roof(out) - 1.05, { goods: 'restaurant', depth: 3.4 })
  for (let i = 0; i <= n; i++) w.box({ x: from + i * step, y: low, z: out - 0.04, w: 0.13, h: roof(out) - low, d: 0.13, tone: red, faces: 'flr', level: ALWAYS })
  for (let i = 0; i < n; i++)
    for (const k of [1, 2]) w.box({ x: from + (i + k / 3) * step, y: 1, z: out - 0.02, w: 0.05, h: roof(out) - 1, d: 0.06, tone: red, faces: 'flr', level: MIDDLE })
  for (const y of [1.65, 2.3]) w.box({ x: mid, y, z: out - 0.02, w: to - from, h: 0.05, d: 0.06, tone: red, faces: 'ftb', level: MIDDLE })
}

function pushkin(w, kit) {
  const { ALWAYS, MIDDLE, NEAR } = kit.levels,
    H = w.height,
    // the gable: middle, half its width
    x = 9.4,
    half = 4.4
  const wide = 4.2,
    tall = 3.15,
    rise = 1.25
  w.window({ x, y: upper - 0.1, w: wide, h: tall, panes: 'one', frame: tan, sill: ledge, surround: tan, arch: rise, goods: 'office' })
  w.window({ x: 2.4, y: upper, w: 1.2, h: 2.4, frame: tan, sill: ledge, surround: ledge })
  w.window({ x: 15.9, y: upper, w: 1.7, h: 2.6, frame: tan, sill: ledge, surround: ledge })
  pair(w, x, 1.55, 2.4, kit.levels)
  pair(w, 15.9, 1.55, 2.4, kit.levels)
  w.door({ x: 2.4, w: 1.9, h: 2.9, style: 'iron', leaves: 2, frame: 'iron', surround: ledge })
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
    f.window({ x: f.length / 2, y: upper + 0.05, w: i === 1 ? 1.45 : 1.05, h: 2.65, frame: 0xd8cdb8, sill: ledge, surround: ledge })
    f.stone({ tone: tuff, course: 0.52, bottom: floor, top })
    f.band({ y: floor, h: 0.24, out: 0.1, tone: 0x5b2a26 })
    f.band({ y: upper - 0.4, h: 0.16, out: 0.08, tone: ledge })
    f.band({ y: 9, h: 0.12, out: 0.06, tone: ledge })
    f.box({ x: f.length / 2, y: top - 0.62, w: f.length + 0.5, h: 0.2, d: 0.28, tone: 0x5c544e, faces: 'flrb', level: MIDDLE })
    f.box({ x: f.length / 2, y: top - 0.42, w: f.length + 1, h: 0.42, d: 0.55, tone: 0x5c544e, faces: 'flrtb', level: ALWAYS })
  }
  const flat = (y, k = 1) => plan.map(([x, z]) => [0.2 + (x - 0.2) * k, y, -0.2 + (z + 0.2) * k])
  w.quad(flat(top - 0.02), 0x6a6765, { kind: 'metal' })
  w.quad(flat(floor).reverse(), 0x3a1f1c)
  // The wooden foot narrows down to the wall.
  const [up, down] = [flat(floor - 0.01), flat(floor - 0.75, 0.45)]
  for (let i = 0; i < 3; i++) w.quad([down[i], down[i + 1], up[i + 1], up[i]], 0x5b2a26, { kind: 'wood', level: ALWAYS })
  w.lamp({ x: 1.35, y: 4.5, style: 'spot' })
}
