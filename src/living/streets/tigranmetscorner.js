// The corner of Agatangeghos Street and Tigran Mets Avenue, Agatangeghos 29: brown tuff,
// an orange cornice round four floors, a fifth floor only at the corner, tall columns with
// balconies between them, a small gable and a yellow lantern on the roof.
//
// Seen in a photo on Wikimedia Commons (Building on the crossroad of Agatangeghos and Tigran
// Mets, 2019). Worked out from it with the floors as a measure: windows 2.65 m apart, floors
// 3.25 m, cornice at 14.2 m, parapet of the corner at 17.8 m. In the photo the corner is a
// little narrower than on the map, where it is 8 m wide. The long wall towards the cathedral
// further left than four windows, and the back, were not seen and repeat the same rhythm.
import { noise } from '../kit.js'

const house = 473426849

export const takes = [[house, 1, 2]]
export const places = [
  { name: 'Agatangeghos 29, left half', wall: [house, 1], half: 0, part: wing },
  { name: 'Agatangeghos 29, right half', wall: [house, 1], half: 1, part: wing },
  { name: 'Agatangeghos 29, corner', wall: [house, 2], part: corner },
  { name: 'Agatangeghos 29, fifth floor and lantern', wall: [house, 1], part: crown },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const brown = 0xad8d74 // sawn tuff, the kit draws it darker than it is written
const rough = 0x937868 // blocks of the ground floor
const orange = 0xd79f76 // painted cornice
const cap = 0x80675a // top moulding, sills
const yellow = 0xcdb078 // plaster of the lantern
const black = 0x24211f
const raised = 7.1 // how far the fifth floor reaches along Agatangeghos Street
const gap = 2.65
const floors = [4.85, 8.1, 11.35]
const top = 17.8

// Single blocks a shade lighter or darker, as in every wall of this street.
function patches(w, kit, count, x0, x1, lo, hi) {
  if (kit.pen.dry) return
  for (let i = 0; i < count; i++) {
    const wide = 0.5 + noise(i + 9) * 0.5,
      x = x0 + wide / 2 + noise(i * 1.7 + w.length + x0) * (x1 - x0 - wide),
      y = Math.ceil((lo + noise(i * 3.1 + 5) * (hi - lo - 0.42)) / 0.42) * 0.42
    if (w.holes.some((q) => x + wide / 2 > q.l - 0.05 && x - wide / 2 < q.r + 0.05 && y + 0.42 > q.lo - 0.05 && y < q.hi + 0.05)) continue
    w.sheet(x, y + 0.01, 0.012, wide, 0.4, [0xc3a086, 0x9b7b65, 0xb99579, 0xa38169][i % 4], kit.levels.MIDDLE, 'plaster')
  }
}
// White plastic nearly everywhere, small panes in a few old frames.
const pane = (w, x, y, i, j, o = {}) => w.window({ x, y, w: 1.22, h: 1.72, panes: (i * 5 + j * 3) % 7 === 2 ? 'cross' : 'two', frame: (i * 3 + j) % 8 === 5 ? 0x6b4630 : 'white', sill: cap, seed: i * 9 + j * 31, ...o })
const doorway = (w, x, y, i, j) => w.window({ x, y: y - 0.8, w: 1.12, h: 2.52, panes: 'vent', frame: 'white', sill: null, seed: i * 9 + j * 31 })

// A shop in a black frame, its board above.
function shop(w, x, wide, text, goods, fg = '#f3efe6') {
  w.box({ x, y: 2.86, w: wide + 0.5, h: 0.78, d: 0.16, tone: black })
  w.display({ x, w: wide, y: 0.28, h: 2.5, goods, frame: 'iron', bays: Math.max(2, Math.round(wide / 1.3)), sill: null })
  w.sign({ x, y: 2.93, z: 0.15, w: Math.min(wide - 0.1, 0.56 * text.length + 0.5), h: 0.64, text, style: 'letters', fg })
}

function wing(w, kit, { half }) {
  const L = w.length,
    end = L - raised,
    cut = end - 6.5 * gap,
    [from, to] = half ? [cut, L] : [0, cut]
  w.stone({ tone: brown, from, to, bottom: 3.95 })
  w.stone({ tone: rough, kind: 'rough', course: 0.45, from, to, top: 3.95 })
  w.plinth({ tone: 0x75695f, top: 0.5, from, to })
  w.band({ y: 3.95, h: 0.2, out: 0.1, tone: cap, from, to })
  // Thirteen windows, every other one with a balcony, then the two of the raised corner.
  for (let i = 0; i < 13; i++) {
    const x = end - (i + 0.5) * gap
    if (x < from || x > to) continue
    for (const [j, y] of floors.entries()) {
      if (i % 2 === 0 || (i === 11 && j === 1)) pane(w, x, y, i, j)
      else {
        doorway(w, x, y, i, j)
        // The lowest ones are only a row of stone balusters before the door.
        if (j) w.balcony({ x, y: y - 0.82, w: 1.95, out: 0.72, h: 0.92, style: 'iron', tone: cap })
        else {
          w.box({ x, y: y - 0.92, w: 1.75, h: 0.14, d: 0.3, tone: orange })
          for (let k = -3; k <= 3; k++) w.post({ x: x + k * 0.24, y: y - 0.78, z: 0.15, r: 0.075, top: 0.06, h: 0.74, sides: 4, tone: 0xc4977a, level: kit.levels.MIDDLE })
          w.box({ x, y: y - 0.05, w: 1.75, h: 0.12, d: 0.27, tone: orange })
        }
      }
      if ((i * 7 + j * 5) % 6 === 1) w.aircon({ x: x + gap / 2, y: y + 0.55 })
    }
  }
  if (half) for (const [i, x] of [end + 2.15, end + 4.8].entries()) for (const [j, y] of floors.entries()) pane(w, x, y, i, j + 3, { panes: 'cross' })
  w.cornice({ y: 14.28, h: 0.62, out: 0.5, tone: orange, from, to })
  patches(w, kit, 70, from + 0.4, to - 0.4, 4.2, 13.4)
  if (half) {
    w.pipe({ x: end, from: 0.2, to: 13.7, tone: 0x39322e })
    shop(w, 33.51, 5.3, 'Bloom', 'flowers')
    shop(w, 24.2, 3.4, 'ՀԱԳՈՒՍՏ', 'clothes')
    w.door({ x: 28.3, w: 1.15, h: 2.4, style: 'iron', surround: cap, y: 0.02 })
    w.window({ x: 39.6, y: 1.15, w: 1.2, h: 1.7, frame: 0x3a3a3c, sill: cap, goods: 'office', grille: true })
  } else {
    shop(w, 11.79, 6.6, 'Հայկ Օպտիկա', 'optics')
    shop(w, 4.1, 3, 'ԿՈՇԻԿ', 'shoes')
    w.door({ x: 17.1, w: 1.15, h: 2.4, style: 'iron', surround: cap, y: 0.02 })
  }
}

// The corner itself. Three tall openings over three floors, the wall in them is n.
function corner(w, kit) {
  const { MIDDLE } = kit.levels,
    L = w.length,
    m = L / 2,
    step = 2.3,
    xs = [m - step, m, m + step],
    lo = 4.35,
    hi = 13.05,
    back = 0.62
  w.stone({ tone: brown, bottom: 3.95 })
  w.stone({ tone: rough, kind: 'rough', course: 0.45, top: 3.95 })
  w.plinth({ tone: 0x75695f, top: 0.5 })
  w.band({ y: 3.95, h: 0.2, out: 0.1, tone: cap })
  const [a, b] = [m - 1.5 * step + 0.2, m + 1.5 * step - 0.2],
    p = w.at(a, -back),
    q = w.at(b, -back)
  const n = kit.line([p.x, p.z], [q.x, q.z], hi)
  n.Y = w.Y
  n.stone({ tone: 0x97775f, bottom: lo - 0.1, top: hi + 0.05 })
  for (const [i, x] of xs.entries()) {
    w.hole({ x, y: lo, w: step - 0.42, h: hi - lo, depth: back, tone: 0x97775f })
    for (const [j, y] of floors.entries()) {
      n.window({ x: x - a, y: y - 0.45, w: 1.2, h: 2.1, depth: 0.1, panes: 'vent', frame: 'white', sill: null, seed: i + j * 5 })
      if (j) {
        w.box({ x, y: y - 1.02, z: -back, w: step - 0.42, h: 0.2, d: back - 0.05, tone: cap, faces: 'ftb' })
        // Stone balusters below, iron rails on top.
        if (j === 1) for (let k = -3; k <= 3; k++) w.post({ x: x + k * 0.25, y: y - 0.82, z: -0.12, r: 0.075, top: 0.06, h: 0.72, sides: 4, tone: 0xcb9f80, level: MIDDLE })
        w.box({ x, y: y - 0.1, z: -0.2, w: step - 0.42, h: j === 1 ? 0.12 : 0.05, d: 0.16, tone: j === 1 ? orange : black, faces: 'ftb' })
        if (j === 2) for (let k = -7; k <= 7; k++) w.box({ x: x + k * 0.125, y: y - 0.82, z: -0.14, w: 0.018, h: 0.72, d: 0.018, tone: black, faces: 'flr', level: kit.levels.NEAR })
      } else {
        for (let k = -3; k <= 3; k++) w.post({ x: x + k * 0.25, y: lo, z: -0.12, r: 0.075, top: 0.06, h: 0.62, sides: 4, tone: 0xcb9f80, level: MIDDLE })
        w.box({ x, y: lo + 0.62, z: -0.24, w: step - 0.42, h: 0.12, d: 0.24, tone: orange, faces: 'ftb' })
      }
    }
  }
  // Round columns with square heads before the piers.
  for (const x of [m - 1.5 * step, m - step / 2, m + step / 2, m + 1.5 * step]) {
    w.box({ x, y: 4.15, w: 0.62, h: 0.3, d: 0.34, tone: cap })
    w.post({ x, y: 4.45, z: 0.06, r: 0.24, top: 0.21, h: hi - 4.45 - 0.42, sides: 10, tone: 0xb8937a, kind: 'plaster' })
    w.box({ x, y: hi - 0.42, w: 0.62, h: 0.42, d: 0.36, tone: cap })
  }
  w.cornice({ y: 14.28, h: 0.62, out: 0.5, tone: orange })
  patches(w, kit, 8, 0.1, L - 0.1, 13.1, 13.7)
  shop(w, m, 5.4, 'ՍՈՒՐՃ', 'cafe', '#e8483a')
}

// The fifth floor above the old roof, 0.2 m forward of it, with the gable and the lantern.
function crown(w, kit) {
  const { ALWAYS, MIDDLE } = kit.levels,
    v = kit.wall(house, 2),
    L = w.length,
    low = 14.05
  // Points of the other wall in the frame of this one.
  const here = (x, z) => {
    const p = v.at(x, z),
      [dx, dz] = [p.x - w.X, p.z - w.Z]
    return [dx * w.cos + dz * w.sin, -dx * w.sin + dz * w.cos]
  }
  const end = here(v.length, 0.2),
    deep = here(v.length - 1.5, -11.4),
    from = L - raised
  const line = (at, x0, x1) => {
    const [p, q] = [at.at(x0, 0.2), at.at(x1, 0.2)],
      l = kit.line([p.x, p.z], [q.x, q.z], top)
    l.Y = w.Y
    return l
  }
  const a = line(w, from, L + 0.07),
    b = line(v, -0.07, v.length)
  for (const f of [a, b]) {
    f.stone({ tone: brown, bottom: low, top })
    f.box({ x: f.length / 2, y: 16.72, w: f.length, h: 0.3, d: 0.16, tone: cap, faces: 'flrtb' })
    f.box({ x: f.length / 2, y: 17.02, w: f.length, h: 0.14, d: 0.28, tone: cap, faces: 'flrtb' })
  }
  for (const [i, x] of [2.15, 4.8].entries()) a.window({ x, y: 14.72, w: 1.22, h: 1.65, depth: 0.06, panes: 'cross', sill: null, seed: i })
  const m = b.length / 2
  for (const x of [m - 2.3, m, m + 2.3]) b.window({ x, y: 14.72, w: x === m ? 1.25 : 0.95, h: 1.6, depth: 0.06, panes: 'two', sill: null, seed: x })
  for (const f of [a, b]) patches(f, kit, 12, 0.2, f.length - 0.2, 14.3, 16.6)
  // Gable over the middle window with a blind round head in it.
  const [wide, peak] = [2.05, 18.75]
  b.quad([[m - wide, top, 0.02], [m + wide, top, 0.02], [m, peak, 0.02], [m, peak, 0.02]], brown, { kind: 'ashlar', course: 0.42 })
  for (const s of [-1, 1]) {
    const [l, r] = s < 0 ? [[m - wide - 0.3, 17.0], [m, peak + 0.05]] : [[m, peak + 0.05], [m + wide + 0.3, 17.0]],
      t = 0.27
    b.quad([[l[0], l[1], 0.3], [r[0], r[1], 0.3], [r[0], r[1] + t, 0.3], [l[0], l[1] + t, 0.3]], cap)
    b.quad([[l[0], l[1] + t, 0.3], [r[0], r[1] + t, 0.3], [r[0], r[1] + t, 0], [l[0], l[1] + t, 0]], cap)
    b.quad([[l[0], l[1], 0], [r[0], r[1], 0], [r[0], r[1], 0.3], [l[0], l[1], 0.3]], cap, { shade: 0.7 })
  }
  b.ring({ x: m, y: 16.55, r: 0.72, t: 0.16, out: 0.04, tone: cap })
  // Sides and back of the fifth floor and its flat roof, in the frame of the long wall.
  const s = { kind: 'ashlar', course: 0.42 },
    [ex, ez] = end,
    [dx, dz] = deep,
    lid = 17.55
  w.quad([[from, low, dz], [from, low, 0.2], [from, top, 0.2], [from, top, dz]], brown, s)
  w.quad([[ex, low, ez], [dx, low, dz], [dx, top, dz], [ex, top, ez]], brown, s)
  w.quad([[dx, low, dz], [from, low, dz], [from, top, dz], [dx, top, dz]], brown, s)
  // The inner side of the parapet and the tin behind it.
  w.quad([[from, lid, 0.15], [L, lid, 0.15], [dx, lid, dz], [from, lid, dz]], 0x6f6a66, { kind: 'metal' })
  w.quad([[L, lid, 0.15], [ex - 0.05, lid, ez], [dx, lid, dz], [dx, lid, dz]], 0x6f6a66, { kind: 'metal' })
  // Thin rail along the edge, for the men who clear the snow.
  for (const f of [a, b]) f.box({ x: f.length / 2, y: top + 0.62, z: -0.5, w: f.length - 0.6, h: 0.035, d: 0.035, tone: 0x55504c, faces: 'fktb', level: MIDDLE })
  for (const f of [a, b]) for (let i = 0; i <= 4; i++) f.box({ x: 0.3 + (i / 4) * (f.length - 0.6), y: lid, z: -0.5, w: 0.035, h: top + 0.62 - lid, d: 0.035, tone: 0x55504c, faces: 'flrk', level: MIDDLE })
  // The lantern stands square to the avenue behind the gable.
  const size = 3.9,
    foot = v.spot(v.length / 2 - 0.3, -5.3)
  foot.Y = w.Y
  const eaves = 23.7
  foot.box({ x: 0, y: lid - 0.05, z: -size / 2, w: size, h: eaves - lid, d: size, tone: yellow, kind: 'plaster', faces: 'flrk', level: ALWAYS })
  foot.box({ x: 0, y: lid - 0.05, z: -size / 2 - 0.12, w: size + 0.24, h: 0.45, d: size + 0.24, tone: 0xa98c60, kind: 'plaster', faces: 'flrkt', level: MIDDLE })
  for (const [turn, high] of [[0, true], [90, false], [180, false], [270, true]]) {
    const side = foot.spot(0, 0, turn),
      z = size / 2
    side.Y = w.Y
    for (const x of [-1.2, 0, 1.2]) {
      // Blind arches: a darker field and its round head.
      side.sheet(x, lid + 0.75, z + 0.02, 0.82, 4.1, 0xb4965f, MIDDLE, 'plaster')
      side.disc({ x, y: lid + 4.85, z: z + 0.02, r: 0.41, tone: 0xb4965f, sides: 12, upright: true, level: MIDDLE })
      if (!x) side.sheet(x, lid + 3.9, z + 0.035, high ? 0.55 : 0.45, high ? 0.8 : 0.6, 0x2c2622, MIDDLE)
    }
    side.box({ x: 0, y: eaves - 0.5, z: z - 0.05, w: size + 0.3, h: 0.16, d: 0.17, tone: 0xb99a66, level: MIDDLE })
    side.box({ x: 0, y: eaves - 0.12, z: z - 0.05, w: size + 0.76, h: 0.14, d: 0.42, tone: 0x5a4a40, faces: 'flrtb' })
    const e = size / 2 + 0.36
    side.quad([[-e, eaves + 0.02, e], [e, eaves + 0.02, e], [0.24, eaves + 1.0, 0.24], [-0.24, eaves + 1.0, 0.24]], 0x57504b, { kind: 'metal' })
  }
  foot.box({ x: 0, y: eaves + 0.95, z: -0.26, w: 0.52, h: 0.6, d: 0.52, tone: yellow, kind: 'plaster', faces: 'flrkt' })
  // The aerial every photo of this corner shows.
  foot.post({ x: 0, y: eaves + 1.5, r: 0.045, top: 0.03, h: 4.4, sides: 4, tone: 0x3c3a38, kind: 'metal' })
  for (const [y, l] of [[26, 1.9], [26.8, 1.5], [27.6, 1.1], [28.4, 0.9]]) foot.box({ x: 0, y: y + 0.4, w: l, h: 0.03, d: 0.03, tone: 0x3c3a38, faces: 'fktb', level: MIDDLE })
}
