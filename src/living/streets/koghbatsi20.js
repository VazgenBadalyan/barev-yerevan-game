// Yeznik Koghbatsi Street 20, the house with the painted woman on its end wall, and the
// stone podium of the tower beside it. After a photo from 2025: six equal gables, arched
// windows, two long brown balconies. The picture itself is in muralPlan.js.
import { noise } from '../kit.js'

const house = 464791035,
  gables = 6,
  valley = 13.8, // the height of the eaves
  peak = 15.55,
  plaster = 0xcfb199,
  trim = 0xb99c86,
  rail = 0x4a2e27,
  sheet = 0x9aa0a1

export const takes = [[house, 2, 3]]
// No poster box and no power boxes in front of the picture.
export const clear = [{ from: [-6411, 3466], to: [-6423.4, 3475.2], width: 7, keep: ['trees', 'lamps'] }]
export const places = [
  { name: 'Koghbatsi 20, painted end', wall: [house, 2] },
  { name: 'Koghbatsi 20, near half', wall: [house, 3], half: 0 },
  { name: 'Koghbatsi 20, far half', wall: [house, 3], half: 1 },
  { name: 'podium of the tower', spot: [-6410, 3468.5], look: 132, podium: true },
]

export function build(at, place, kit) {
  if (place.podium) return podium(kit)
  if (place.wall[1] === 2) {
    at.stone({ tone: plaster, kind: 'plaster' })
    at.box({ x: at.length / 2, y: valley - 0.02, w: at.length, h: 0.1, d: 0.32, tone: sheet, kind: 'metal' })
    return
  }
  front(at, place.half, kit.levels)
}

function front(at, half, { MIDDLE, NEAR, FAR }) {
  const wide = at.length / gables,
    from = half * 3 * wide,
    to = from + 3 * wide
  at.stone({ tone: plaster, kind: 'plaster', from, to, bottom: 3.2 })
  at.stone({ tone: 0xb7a48f, kind: 'plaster', from, to, top: 3.2 })
  at.plinth({ from, to, top: 0.45, tone: 'granite' })
  for (let i = half * 3; i < half * 3 + 3; i++) {
    const l = i * wide,
      m = l + wide / 2,
      r = l + wide
    at.quad([[l, valley, 0], [r, valley, 0], [m, peak, 0], [m, peak, 0]], plaster, { kind: 'plaster' })
    // the roof of each gable runs back over the whole house
    const back = -9.7,
      eave = 0.34
    at.quad([[l, valley, eave], [l, valley, back], [m, peak, back], [m, peak, eave]].reverse(), sheet, { kind: 'metal' })
    at.quad([[m, peak, eave], [m, peak, back], [r, valley, back], [r, valley, eave]].reverse(), sheet, { kind: 'metal', shade: 0.9 })
    at.quad([[r, valley, back], [l, valley, back], [m, peak, back], [m, peak, back]], plaster, { kind: 'plaster' })
    for (const [a, b, c, d] of [[l, valley, m, peak], [m, peak, r, valley]]) {
      at.quad([[a, b - 0.2, eave], [c, d - 0.2, eave], [c, d, eave], [a, b, eave]], 0x6d6a68, { kind: 'metal' })
      at.quad([[a, b - 0.2, 0], [c, d - 0.2, 0], [c, d - 0.2, eave], [a, b - 0.2, eave]], 0x8d8078, { level: MIDDLE })
    }
    if (i) at.pipe({ x: l, from: 0.2, to: valley - 0.3, tone: 0x8d8a86 })
    const at3 = [1.2, 2.86, 4.5].map((x) => l + x)
    at3.forEach((x, k) => {
      const luck = noise(i * 7.3 + k * 2.1)
      at.window({ x, y: 11.2, w: 0.92, h: 1.86, arch: true, panes: 'two', frame: 0x4b362c, sill: null, surround: trim, seed: i * 5 + k })
      for (const [y, h] of [[7.44, 2.75], [3.4, 2.95]]) at.window({ x, y, w: 1.02, h, arch: true, panes: luck > 0.7 ? 'one' : 'two', frame: 0x3f2c25, sill: null, surround: trim, goods: y < 4 && i > 0 && i < 4 ? 'restaurant' : 'home', seed: i * 11 + k })
      if (k < 2 && luck > 0.18) at.aircon({ x: x + 0.86, y: 12.2 + 0.25 * k })
      if (k < 2 && noise(i * 3.7 + k) > 0.35) at.aircon({ x: x + 0.84, y: 9.0 })
      if (k < 2 && noise(i * 5.1 + k) > 0.6) at.aircon({ x: x + 0.84, y: 5.3 })
    })
    at.band({ y: 10.72, h: 0.12, out: 0.05, tone: trim, from: l, to: r })
  }
  // The two balconies run along the whole front, past the last gable they end.
  const end = Math.min(to, at.length - 0.4),
    w = end - from
  for (const y of [3.22, 7.28]) {
    const out = 1.25
    at.box({ x: from + w / 2, y: y - 0.2, w, h: 0.2, d: out, tone: 0xa89282, faces: 'flrtb' })
    at.box({ x: from + w / 2, y: y - 0.26, z: out - 0.1, w, h: 0.26, d: 0.12, tone: 0x5a4038, faces: 'fb' })
    const bar = (v, t) => at.box({ x: from + w / 2, y: y + v, z: out - 0.05, w, h: t, d: 0.05, tone: rail, faces: 'fktb', kind: 'metal' })
    bar(1, 0.06)
    bar(0.1, 0.04)
    at.sheet(from + w / 2, y + 0.1, out - 0.03, w, 0.9, 0x6d5348, FAR)
    const n = Math.round(w / 1.4)
    for (let i = 0; i <= n; i++) {
      const x = from + (i * w) / n
      at.box({ x, y, z: out - 0.06, w: 0.05, h: 1.06, d: 0.06, tone: rail, faces: 'flrk', kind: 'metal', level: MIDDLE })
      if (i === n) break
      const lattice = !half && !i
      for (let j = 1; j < 9; j++) at.box({ x: x + (j * w) / n / 9, y: y + 0.12, z: out - 0.04, w: 0.018, h: 0.9, d: 0.018, tone: lattice ? 0xcdbcae : rail, faces: 'flr', level: NEAR })
    }
    for (const [x, on] of [[from + 0.02, !half], [end - 0.02, half]]) {
      if (!on) continue
      for (const v of [0.1, 1]) at.box({ x, y: y + v, w: 0.05, h: 0.05, d: out, tone: rail, faces: 'lrtb', kind: 'metal' })
      for (let j = 1; j < 8; j++) at.box({ x, y: y + 0.1, z: (j * out) / 8, w: 0.02, h: 0.9, d: 0.02, tone: j < 9 && !half ? 0xcdbcae : rail, faces: 'flrk', level: NEAR })
    }
    // brackets
    for (let x = from + 0.6; x < end; x += 2.8) at.box({ x, y: y - 0.42, w: 0.14, h: 0.24, d: 0.8, tone: 0x8f7c6d, faces: 'flrb', level: MIDDLE })
  }
  street(at, half, wide, MIDDLE)
}

// Shops and the lit way in under the first balcony.
function street(at, half, wide, MIDDLE) {
  const post = (x) => {
    at.post({ x, y: at.grade(x, 1) - 0.1, z: 1, r: 0.17, h: 3.1 - at.grade(x, 1), tone: 0xcdb79c, sides: 10, kind: 'plaster' })
    at.solid({ x, z: 1, w: 0.36, d: 0.36, h: 3 })
  }
  if (!half) {
    at.display({ x: 1.35, w: 1.9, y: 0.35, h: 2.3, goods: 'bar', frame: 0x7a3420 })
    at.door({ x: 3.2, w: 1.2, h: 2.4, style: 'glass', goods: 'bar', frame: 0x7a3420 })
    at.box({ x: 2.3, y: 2.72, w: 3.7, h: 0.3, d: 0.1, tone: 0xb4582c })
    at.box({ x: 2.3, y: 2.66, z: 0.02, w: 3.6, h: 0.05, d: 0.12, tone: 0xffb45e, kind: 'glow' })
    at.display({ x: 8.1, w: 3.1, y: 0.4, h: 2.25, goods: 'wine', frame: 'iron', bays: 2 })
    at.door({ x: 10.45, w: 1.1, h: 2.35, style: 'glass', goods: 'restaurant' })
    at.display({ x: 13.7, w: 3.9, y: 0.4, h: 2.25, goods: 'restaurant', frame: 'iron', bays: 3 })
    at.awning({ x: 8.6, y: 2.98, w: 5.2, out: 1.5, drop: 0.5, tone: 0xd9d2c4 })
    // on the balcony railing
    at.box({ x: 9.6, y: 3.42, z: 1.27, w: 2.9, h: 0.72, d: 0.06, tone: 0xe9e4d8 })
    at.sign({ text: 'GINI PIG', x: 9.6, y: 3.5, z: 1.34, w: 2.5, h: 0.56, style: 'letters', fg: '#3a3331', font: 'serif', lit: false })
    for (const x of [5.6, 11.6]) post(x)
    return
  }
  const s = 3 * wide
  at.display({ x: s + 1.9, w: 2.7, y: 0.4, h: 2.3, goods: 'grocery', frame: 'graphite', bays: 2 })
  at.door({ x: s + 4.1, w: 1, h: 2.35 })
  at.display({ x: s + 7.4, w: 3, y: 0.4, h: 2.3, goods: 'flowers', frame: 'graphite', bays: 2 })
  at.awning({ x: s + 2.6, y: 2.98, w: 4.6, out: 1.4, drop: 0.5, tone: 0xcfc7b8 })
  at.awning({ x: s + 7.4, y: 2.98, w: 3.4, out: 1.4, drop: 0.5, tone: 0x8f3f33 })
  at.sign({ text: 'ԾԱՂԻԿՆԵՐ', x: s + 7.4, y: 3.02, z: 1.27, w: 2.2, h: 0.4, style: 'letters', fg: '#f0e7d6', lit: true })
  at.door({ x: s + 10.6, w: 1.1, h: 2.35, style: 'wood' })
  at.display({ x: s + 14, w: 4.4, y: 0.3, h: 2.5, goods: 'cafe', frame: 0x8b2f26, bays: 4, transom: 0.5 })
  for (const x of [s + 9.4, s + 11.8]) post(x)
}

// The smooth grey stone of the tower stands further out than the map says, right up to
// the painted wall: big black shop windows and one large window above each.
function podium(kit) {
  const out = 1.4,
    ox = -0.743 * out,
    oz = -0.669 * out,
    more = 1.24 // over the narrow way between the two houses, one can still walk through
  const at = kit.line([-6399.9 + ox, 3460.1 + oz], [-6417.5 + ox - 0.669 * more, 3479.6 + oz + 0.743 * more], 12.3)
  const { ALWAYS, MIDDLE } = kit.levels,
    l = at.length,
    stone = 0x8f8c86
  at.solid({ x: (l - more) / 2, z: -out / 2, w: l - more, d: out, h: 12 })
  at.hole({ x: l - more / 2 - 0.02, y: at.grade(l) - 0.4, w: more - 0.12, h: 3, depth: 0.5, tone: 0x5a5856 })
  at.stone({ tone: stone, kind: 'ashlar', course: 0.62 })
  at.plinth({ tone: 0x6d6a66, kind: 'ashlar', top: 0.3, out: 0.03, to: l - more })
  at.quad([[0, 12.3, 0], [l, 12.3, 0], [l, 12.3, -out], [0, 12.3, -out]], 0x7c7a76, { kind: 'plaster', level: ALWAYS })
  at.quad([[0, -1, -out], [0, -1, 0], [0, 12.3, 0], [0, 12.3, -out]], stone, { kind: 'ashlar', course: 0.62 })
  at.quad([[l, -1, 0], [l, -1, -out], [l, 12.3, -out], [l, 12.3, 0]], stone, { kind: 'ashlar', course: 0.62 })
  at.box({ x: l / 2, y: 12.22, w: l, h: 0.16, d: 0.06, tone: 0x5a5856, faces: 'ftb', level: MIDDLE })
  const bays = 4,
    free = l - 2.5
  for (let i = 0; i < bays; i++) {
    const m = ((i + 0.5) * free) / bays + 0.3,
      w = free / bays - 1.5
    if (i === 1) {
      at.door({ x: m - w / 2 + 0.75, w: 1.4, h: 2.7, fanlight: 1.9, style: 'glass', goods: 'clothes' })
      at.display({ x: m + 0.85, w: w - 1.7, y: 0.42, h: 4.6, goods: 'clothes', bays: 2, transom: 1.9, room: 5 })
    } else at.display({ x: m, w, y: 0.42, h: 4.6, goods: ['tableware', '', 'shoes', 'jewellery'][i], bays: 3, transom: 1.9, room: 5 })
    at.box({ x: m, y: 5.2, w: w + 0.5, h: 0.72, d: 0.62, tone: 0x232325, kind: 'metal' })
    at.window({ x: m, y: 7.2, w, h: 3.5, panes: 'three', frame: 'iron', sill: null, surround: 0x2b2b2d, goods: 'office', depth: 0.25, seed: i })
  }
}
