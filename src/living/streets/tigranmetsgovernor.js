// Hanrapetutyan 37, the government house of the First Republic between Hanrapetutyan
// Street, Tigran Mets Avenue and Melik-Adamyan Street: two high floors of black tuff with
// a stone parapet, and on top of them the white floors of a later time with round columns,
// blue glass and red brown bands.
//
// Seen in a photo on Wikimedia Commons (Government building of the First Republic of
// Armenia, 2016): the corner of Tigran Mets and Melik-Adamyan with both wings. Worked out
// from it with the 17.1 m of the map: black up to 9.6 m, bands at 14 and 17 m. In the photo
// the top floor over the avenue stands further back and only the corner has it in front.
// The roof of the map is one level, so here it runs through. The long front on Hanrapetutyan
// Street and the yard repeat the same order, nobody has seen them. The round board of the
// pizzeria is plain, without the mark of the firm.
import { noise } from '../kit.js'

const house = 31663181
// How much a front that stands forward has to grow at each corner, tangent of half the turn.
const turns = { '5-6': 0.335, '6-0': 0.325, '0-1': 0.53, '1-2': 0.268, '2-3': 1.09, '3-4': 0.08, '4-5': 1.13 }
const ring = [5, 6, 0, 1, 2, 3, 4]

export const takes = [[house, ...ring]]
export const places = [
  { name: 'Hanrapetutyan 37, Tigran Mets Avenue', wall: [house, 6], plan: { few: [1.6, 4.5, 7.4, 23.7], bays: [[8.6, 22.4, 4]], low: [1.6, 4.5, 7.4, 10.4, 13.4, 16.4, 19.4, 22.6], balcony: [4.5, 5.2], round: 20.9 } },
  { name: 'Hanrapetutyan 37, Melik-Adamyan Street', wall: [house, 5], plan: { few: [1.7, 4.2, 21.7, 24.4, 27.1], bays: [[5.7, 19.7, 4]], low: [1.7, 4.4, 7.2, 9.9, 15.3, 18.2, 21.7, 24.4, 27.1], door: 12.5, balcony: [12.5, 4.2], sign: [22.8, 'Տաշիր պիցցա'] } },
  { name: 'Hanrapetutyan 37, main front, left', wall: [house, 2], half: 0, plan: { few: [1.7, 4.4], bays: [[6.2, 16.7, 3]], low: [1.7, 4.5, 7.3, 10.2, 18.4], door: 21.35, bank: 14.4 } },
  { name: 'Hanrapetutyan 37, main front, right', wall: [house, 2], half: 1, plan: { few: [26, 38.8, 41.5], bays: [[27.6, 37.2, 3]], low: [24.4, 27.2, 30, 32.8, 35.6, 38.6, 41.5], balcony: [30, 7.4] } },
  { name: 'Hanrapetutyan 37, corner stones', wall: [house, 0], plan: { low: [], few: [], bays: [] } },
  { name: 'Hanrapetutyan 37, corner stones 2', wall: [house, 1], plan: { low: [], few: [], bays: [] } },
  { name: 'Hanrapetutyan 37, yard', wall: [house, 3], plan: { few: [2.2, 5.8, 9.4, 13, 16.6, 20.2, 24], bays: [], low: [2.2, 5.8, 9.4, 13, 16.6, 20.2, 24], plain: true } },
  { name: 'Hanrapetutyan 37, yard corner', wall: [house, 4], plan: { few: [3], bays: [], low: [3], plain: true } },
]
export function build(at, place, kit) {
  draw(at, kit, place)
}

const black = 0x514945 // tuff, nearly black with a brown breath
const joint = 0x2f2a28
const deep = 0x453d3a // mouldings of the black part
const white = 0xe3dfd2 // plaster
const red = 0x8e4b3b // painted bands
const wood = 0x6d3a28 // window frames everywhere
const blue = 0x35506b // glass between the columns
const ledge = 9.55 // where the white part begins
const out = 0.32 // how far the black walls stand before the white ones

function draw(w, kit, { plan, half, wall: [, k] }) {
  const { MIDDLE, NEAR } = kit.levels,
    L = w.length,
    i = ring.indexOf(k),
    before = turns[ring[(i + 6) % 7] + '-' + k],
    after = turns[k + '-' + ring[(i + 1) % 7]],
    cut = 23,
    from = half ? cut : 0,
    to = half === 0 ? cut : L
  // The wall of the map, white above and dark behind the black front.
  w.stone({ tone: white, kind: 'plaster', from, to, bottom: ledge - 0.1 })
  w.stone({ tone: deep, kind: 'plaster', from, to, top: ledge - 0.1 })
  // A long strip round the corners, z metres before the wall.
  const strip = (y, h, d, tone, o = {}) => {
    const l = from - (from ? 0 : before * d),
      r = to + (to === L ? after * d : 0)
    w.box({ x: (l + r) / 2, y, w: r - l, h, d, tone, faces: 'flrtb', ...o })
  }
  const p = w.at(from ? from : -before * out, out),
    q = w.at(to === L ? L + after * out : to, out),
    shift = from ? from : -before * out
  const f = kit.line([p.x, p.z], [q.x, q.z], ledge)
  f.Y = w.Y
  const X = (x) => x - shift // from the wall to the black front
  f.stone({ tone: black, course: 0.52 })
  f.plinth({ tone: 0x5d5450, kind: 'ashlar', top: 1.25, out: 0.12, course: 0.42 })

  // ---- Two black floors ----
  for (const [n, x] of plan.low.entries()) {
    f.window({ x: X(x), y: 1.75, w: 1.15, h: 2.2, panes: 'vent', frame: wood, sill: deep, goods: plan.sign && x > 20 ? 'restaurant' : n % 3 === 1 ? 'office' : undefined, seed: n })
    f.window({ x: X(x), y: 5.95, w: 1.15, h: 2.35, panes: 'vent', frame: wood, sill: null, goods: n % 4 === 2 ? 'office' : undefined, seed: n + 30 })
    if (plan.plain) continue
    // Key stone below, shelf and flat brackets above.
    f.box({ x: X(x), y: 3.95, w: 0.34, h: 0.46, d: 0.09, tone: deep, level: MIDDLE })
    f.box({ x: X(x), y: 8.42, w: 1.75, h: 0.13, d: 0.2, tone: deep, level: MIDDLE })
    for (const s of [-1, 1]) f.box({ x: X(x) + s * 0.7, y: 5.75, w: 0.2, h: 2.67, d: 0.07, tone: deep, faces: 'flr', level: MIDDLE })
    f.box({ x: X(x), y: 5.62, w: 1.75, h: 0.16, d: 0.18, tone: deep, level: MIDDLE })
  }
  if (plan.bank) {
    f.display({ x: X(plan.bank), y: 0.9, w: 4.3, h: 2.75, goods: 'bank', frame: 'graphite', bays: 3, sill: null })
    f.sign({ x: X(plan.bank), y: 3.95, w: 4, h: 0.55, text: 'Արցախբանկ', style: 'letters', fg: '#efe9dc' })
    f.window({ x: X(plan.bank), y: 5.95, w: 1.5, h: 2.35, panes: 'three', frame: wood, sill: null, goods: 'office', seed: 77 })
  }
  if (plan.door) {
    // The way in: a tall round arch with glass above the leaves, two lamps, a window over it.
    f.door({ x: X(plan.door), w: 1.9, h: 2.5, arch: true, fanlight: 0.1, style: 'wood', frame: wood, y: 0.12 })
    f.ring({ x: X(plan.door), y: 2.75, r: 1.0, t: 0.34, out: 0.09, tone: deep })
    for (const s of [-1, 1]) f.lamp({ x: X(plan.door) + s * 1.75, y: 2.6 })
    f.window({ x: X(plan.door), y: 5.55, w: 1.3, h: 2.75, panes: 'vent', frame: wood, sill: null, goods: 'office', seed: 5 })
  }
  if (plan.balcony) f.balcony({ x: X(plan.balcony[0]), y: 5.32, w: plan.balcony[1], out: 1, h: 0.95, style: 'iron', tone: deep })
  if (plan.sign) f.sign({ x: X(plan.sign[0]), y: 4.45, w: 3.6, h: 0.5, text: plan.sign[1], style: 'letters', fg: '#e9b23a' })
  if (!kit.pen.dry) grooves(f, kit)
  // Course between the floors, cornice on brackets, parapet with posts and iron between them.
  strip(4.95, 0.3, out + 0.16, deep)
  strip(8.86, 0.22, out + 0.14, deep, { level: MIDDLE })
  if (!plan.plain) for (let n = 0; n < Math.round((to - from) / 0.72); n++) f.box({ x: X(from + (n + 0.5) * 0.72), y: 9.02, w: 0.24, h: 0.3, d: 0.4, tone: deep, faces: 'flrb', level: NEAR })
  strip(9.3, 0.26, out + 0.55, deep)
  if (!plan.plain) {
    const posts = Math.max(1, Math.round((to - from) / 4.6))
    const l = from - (from ? 0 : before * (out + 0.3)),
      r = to + (to === L ? after * (out + 0.3) : 0)
    const railing = (x, wide) => {
      for (const y of [9.72, 10.22]) w.box({ x, y, z: out + 0.24, w: wide, h: 0.04, d: 0.03, tone: 'iron', faces: 'ftb', level: MIDDLE })
      const n = Math.round(wide / 0.32)
      for (let j = 0; j < n; j++)
        for (const s of [-1, 1]) {
          const x0 = x - wide / 2 + (j + 0.5) * (wide / n),
            e = (s * wide) / n / 2
          w.quad([[x0 - e - 0.012, 9.74, out + 0.26], [x0 - e + 0.012, 9.74, out + 0.26], [x0 + e + 0.012, 10.23, out + 0.26], [x0 + e - 0.012, 10.23, out + 0.26]], 'iron', { level: NEAR })
        }
    }
    for (let j = 0; j <= posts; j++) {
      const x = l + (j / posts) * (r - l)
      w.box({ x: Math.min(r - 0.3, Math.max(l + 0.3, x)), y: 9.56, z: out + 0.02, w: 0.62, h: 0.76, d: 0.42, tone: deep, faces: 'flrk' })
      w.box({ x: Math.min(r - 0.3, Math.max(l + 0.3, x)), y: 10.3, z: out - 0.02, w: 0.74, h: 0.12, d: 0.5, tone: black, faces: 'flrkt' })
      if (j === posts || r - l < 2) continue
      const a = Math.max(l + 0.62, x + 0.31),
        b = Math.min(r - 0.62, x + (r - l) / posts - 0.31)
      // Two of three fields are stone, the third is a lattice, as at the corner in the photo.
      if ((j + k) % 3 === 0) railing((a + b) / 2, b - a)
      else w.box({ x: (a + b) / 2, y: 9.56, z: out + 0.1, w: b - a, h: 0.62, d: 0.26, tone: black, kind: 'ashlar', course: 0.31, faces: 'fkt' })
    }
  }

  // ---- The white floors ----
  const frame = { w: 0.98, frame: wood, sill: null, panes: 'two' }
  for (const [n, x] of plan.few.entries()) {
    w.window({ ...frame, x, y: 9.95, h: 1.25, seed: n + 3 })
    w.window({ ...frame, x, y: 11.75, h: 1.62, seed: n + 13 })
    w.window({ ...frame, x, y: 14.75, h: 1.45, seed: n + 23 })
  }
  for (const [l, r, n] of plan.bays) {
    const bay = (r - l) / n,
      low = 9.75,
      high = 13.55,
      z = -0.62
    w.hole({ x: (l + r) / 2, y: low, w: r - l, h: high - low, depth: 0.62, tone: white })
    w.quad([[l, low, z], [r, low, z], [r, high, z], [l, high, z]], blue, { kind: 'metal' })
    for (let j = 0; j < n; j++) {
      const x = l + (j + 0.5) * bay
      // Lighter panes in the upper half, where the sky stands in the glass.
      w.sheet(x, low + 1.35, z + 0.015, bay - 0.2, 1.1, 0x44637f, MIDDLE, 'metal')
      w.sheet(x, low + 2.5, z + 0.015, bay - 0.2, 1.25, 0x5b7d99, MIDDLE, 'metal')
      for (const y of [low + 1.3, low + 2.45]) w.box({ x, y, z, w: bay, h: 0.07, d: 0.09, tone: 0x1f2a35, faces: 'ftb', level: MIDDLE })
      for (const s of [-1, 1]) w.box({ x: x + s * (bay / 2 - 0.42), y: low, z, w: 0.1, h: high - low, d: 0.11, tone: 0x1f2a35, faces: 'flr', level: MIDDLE })
      w.window({ ...frame, x, y: 14.75, h: 1.45, seed: j + 41 })
    }
    for (let j = 0; j <= n; j++) w.post({ x: Math.min(r - 0.36, Math.max(l + 0.36, l + j * bay)), y: low, z: -0.2, r: 0.36, h: high - low, tone: white, sides: 12, kind: 'plaster' })
  }
  // Two double bands: painted moulding, white wall, painted moulding.
  for (const [y, d] of [[13.72, 0.2], [14.28, 0.3], [16.32, 0.2], [16.86, 0.34]]) {
    strip(y, 0.15, d * 0.6, red, { level: MIDDLE })
    strip(y + 0.15, 0.14, d, red)
  }
  // Air conditioners and rain pipes, nobody hides them here.
  if (!plan.plain && plan.few.length) w.pipe({ x: from ? to - 0.4 : from + 0.45, from: 10.2, to: 16.8, tone: 0xcfcabd })
  if (plan.round) board(w, kit, plan.round)
}

// Horizontal joints of the black blocks, left out where a window or door is.
function grooves(f, kit) {
  for (let y = 1.77; y < 8.8; y += 0.52) {
    let x = 0
    for (const q of f.holes.filter((q) => q.lo < y + 0.05 && q.hi > y).sort((a, b) => a.l - b.l).concat({ l: f.length, r: f.length })) {
      if (q.l - x > 0.1) f.sheet((x + q.l) / 2, y, 0.012, q.l - x, 0.045, joint, kit.levels.MIDDLE)
      x = Math.max(x, q.r)
    }
  }
  // A few blocks weathered lighter.
  for (let i = 0; i < f.length * 1.5; i++) {
    const wide = 0.6 + noise(i + 3) * 0.5,
      x = wide / 2 + noise(i * 1.9 + f.length) * (f.length - wide),
      y = 1.77 + Math.floor(noise(i * 2.7 + 8) * 13) * 0.52
    if (f.holes.some((q) => x + wide / 2 > q.l - 0.3 && x - wide / 2 < q.r + 0.3 && y + 0.55 > q.lo && y < q.hi)) continue
    f.sheet(x, y + 0.05, 0.01, wide, 0.46, [0x5d544f, 0x47403c, 0x655a53][i % 3], kit.levels.MIDDLE, 'plaster')
  }
}
// The red round board on two legs at the kerb.
function board(w, kit, x) {
  const z = 2.4,
    g = w.grade(x, z)
  for (const s of [-1, 1]) w.post({ x: x + s * 0.3, y: g, z, r: 0.05, h: 1.35, tone: 0x9a2a22, kind: 'metal' })
  const s = w.spot(x, z)
  s.Y = w.Y
  for (const [d, turn] of [[0.09, 0], [0.09, 180]]) {
    const side = s.spot(0, 0, turn)
    side.Y = w.Y
    side.disc({ x: 0, y: g + 2.15, z: d, r: 0.95, tone: 0xe0a32e, sides: 20, upright: true })
    side.disc({ x: 0, y: g + 2.15, z: d + 0.02, r: 0.84, tone: 0xb23327, sides: 20, upright: true })
    side.words([[-0.7, g + 1.8, d + 0.04], [0.7, g + 1.8, d + 0.04], [0.7, g + 2.5, d + 0.04], [-0.7, g + 2.5, d + 0.04]], { text: 'ՏԱՇԻՐ\nՊԻՑՑԱ', fg: '#f6d9a0', w: 1.4, h: 0.7 })
  }
  w.solid({ x, z, w: 1, d: 0.3, h: 3 })
}
