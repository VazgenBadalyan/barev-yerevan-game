// The houses around the tower of Khanjyan 9/3, as in three street views of 2024:
// Pavstos Buzand 1/4 with its outside stair, Firdusi 80 with the arched windows, the
// yard before them, and the long school, Khanjyan 9.
//
// Measured, not traced: the places of the three cameras were worked out from the tower
// and from the corners on the map. The two pictures from the north see the same points of
// the first two houses, and the lines meet within 0.1 to 0.5 m. All heights are metres
// of the real houses. Number 1/4 is 8.6 m high and number 80 8.3 m, the map has 7.3 m
// for both, so this file adds the missing piece and the real, flatter roofs.
//
// Seen: the stair wall of 1/4 and the end of its street wall next to it, the north wall
// of 80 up to the green tree and the top of its side wall, the first 50 m of the school.
// "guess" marks the rest.
import { noise } from '../kit.js'

const buzand = 566063300,
  firdusi = 133270771,
  school = 31822891,
  // Firdusi 78. The map has a house of 11 by 10 metres here and the game made a clothes
  // shop of it. In the view of 2024 cars stand on this spot. As long as it is on the map
  // it looks like the low dark houses that show behind the booth in that picture.
  hut = 997873246

export const takes = [
  [buzand, 2, 3],
  [firdusi, 2, 3],
  [school, 2, 3],
  [hut, 0, 1, 2, 3],
]
// Only the trees before the school. The real ones are thin and stand further apart.
export const clear = [{ from: [-5844.4, 4239.4], to: [-5787.6, 4221.7], width: 6.4, keep: ['lamps', 'furniture'] }]
export const places = [
  { name: 'Buzand 1/4, stair wall', wall: [buzand, 3], part: 'stairWall' },
  { name: 'Buzand 1/4, street wall', wall: [buzand, 2], part: 'streetWall' },
  { name: 'Firdusi 80, house with the gallery', wall: [firdusi, 3], part: 'gallery' },
  { name: 'Firdusi 80, arched windows', wall: [firdusi, 3], part: 'arches' },
  { name: 'Firdusi 80, side wall at the stair', wall: [firdusi, 2], part: 'sideWall' },
  { name: 'covered stair and sheet fence', wall: [buzand, 3], part: 'sheets' },
  { name: 'yard of Firdusi Street', spot: [-5841, 4081.6], look: 184, part: 'yard' },
  { name: 'striped rail of the car park', spot: [-5822.75, 4088.65], look: 224.6, part: 'guard' },
  { name: 'Firdusi 78, towards the booth', wall: [hut, 2], part: 'hutWall', side: 2 },
  { name: 'Firdusi 78, towards the yard', wall: [hut, 1], part: 'hutWall', side: 1 },
  { name: 'Firdusi 78, towards number 1/3', wall: [hut, 3], part: 'hutWall', side: 3 },
  { name: 'Firdusi 78, back', wall: [hut, 0], part: 'hutWall', side: 0 },
  { name: 'school, left third', wall: [school, 3], part: 'schoolWall', from: 0, to: 20 },
  { name: 'school, entrance', wall: [school, 3], part: 'schoolWall', from: 20, to: 41.6, entrance: true },
  { name: 'school, right third', wall: [school, 3], part: 'schoolWall', from: 41.6, to: 63.48 },
  { name: 'school, west end', wall: [school, 2], part: 'schoolEnd' },
  { name: 'school garden, left', wall: [school, 3], part: 'garden', from: 0, to: 32 },
  { name: 'school garden, right', wall: [school, 3], part: 'garden', from: 32, to: 63.48 },
]
export function build(at, place, kit) {
  parts[place.part](at, kit.levels, place)
}

// ---- Pavstos Buzand 1/4 ----
// The upper floor is newer and lighter, the stone below is darker and patchy. Both are
// sawn slabs with joints one can hardly see, so the wall is smooth and single slabs of
// another tone show the rows.
const tuff = 0xa37b5e,
  worn = 0x8b6a54,
  change = 4.62,
  slab = { kind: 'plaster' },
  soffit = 0xb9ad99,
  concrete = 0xa2958c,
  black = 0x25262a
export const office = {
  eaves: 8.62, // the roof edge at both ends of the stair wall
  ridge: 9.3, // and in its middle
  soffit: 7.2, // underside of the parapet that hangs over the stair
  over: 1.64, // how far it hangs over
  big: { x: 1.47, y: 5.14, w: 1.72, h: 2.0 },
  small: { x: 8.72, y: 5.35, w: 1.38, h: 1.8 },
  door: { x: 11.3, y: 4.62, w: 1.12, h: 2.45 },
  landings: [
    { from: 0.1, to: 1.35, y: 1.1 },
    { from: 4.4, to: 6.25, y: 2.95 },
    { from: 9, to: 13.2, y: 4.6 },
  ],
  out: 1.55, // outer edge of the stair
  skin: 0.07, // the street wall stands this much before the old one
  // Wide windows of the street wall: the right two are clear in the pictures, the
  // left two only show as a second pair far along the wall.
  street: [3.4, 6.9, 14.95, 18.42],
}
const tint = (colour, k, warm = 0) => [16, 8, 0].reduce((all, bit) => all + (Math.max(0, Math.min(255, Math.round(((colour >> bit) & 255) * k + (bit - 8) * warm))) << bit), 0)
// Slabs that differ from the wall around them, on their rows, clear of the openings.
function slabs(w, { from = 0, to = w.length, lo, hi, out = 0, tone, share, seed, top = () => hi, level }) {
  const row = 0.4
  for (let j = Math.ceil(lo / row); (j + 1) * row < hi; j++)
    for (let x = from + 0.3 * noise(seed + j * 3.3); x < to - 0.3; ) {
      const n = seed + j * 17.3 + x * 2.9,
        wide = Math.min(0.55 + 0.6 * noise(n), to - x),
        [l, r, y] = [x, x + wide, j * row]
      x = r
      if (noise(n + 5) > share || y + row > Math.min(top(l), top(r)) - 0.02) continue
      if (w.holes.some((q) => q.l < r + 0.02 && q.r > l - 0.02 && q.lo < y + row + 0.02 && q.hi > y - 0.02)) continue
      w.quad([[l, y, out + 0.016], [r, y, out + 0.016], [r, y + row, out + 0.016], [l, y + row, out + 0.016]], tint(tone, noise(n + 7) > 0.88 ? 0.88 : 0.91 + 0.16 * noise(n + 9), 0.9 * (noise(n + 3) - 0.5)), { kind: 'plaster', level })
    }
}
// The panes of this house are dark and bare in the pictures. The kit hangs curtains by
// chance, so this looks for a number without them, with the sums of materials.js.
function bare(w, x, y) {
  for (let i = 0; ; i++) if ((noise(w.seed + x * 3.1 + y * 17.3 + i) * 3.7) % 1 > 0.87) return i
}
const dark = (w, o) => w.window({ sill: null, goods: 'home', frame: 0xc9c8c2, ...o, seed: bare(w, o.x, o.y) })
function stairWall(w, { MIDDLE, NEAR }) {
  const { eaves, ridge, soffit: low, over, big, small, door, out } = office,
    L = w.length,
    mid = L / 2
  w.stone({ tone: worn, ...slab, top: change })
  w.stone({ tone: tuff, ...slab, bottom: change, top: low })
  // The hanging parapet with its shallow gable
  const e = -office.skin
  w.quad([[e, low, over], [mid, low, over], [mid, ridge, over], [e, eaves, over]], tuff, slab)
  w.quad([[mid, low, over], [L, low, over], [L, eaves, over], [mid, ridge, over]], tuff, slab)
  w.side(e, low, eaves, 0, over, -1, tuff, slab)
  w.side(L, low, eaves, 0, over, 1, tuff, slab)
  w.quad([[e, low, 0], [L, low, 0], [L, low, over], [e, low, over]], soffit, { kind: 'plaster', shade: 0.86, uv: [[0, 0], [L, 0], [L, over], [0, over]] })
  slabs(w, { from: e, to: L, lo: low, hi: ridge, out: over, tone: tuff, share: 0.5, seed: 4, top: (x) => eaves + (ridge - eaves) * (1 - Math.abs(x - mid) / mid), level: MIDDLE })
  roof(w, { from: 0, to: L, eaves, ridge, front: over + 0.1, back: -20.25, tone: 0x8c9294, edge: 0x3c3834, thick: 0.1 })
  // guess: the two walls nobody sees go up to the same roof
  const back = -20.16
  w.quad([[L + 0.02, low, 0], [L + 0.02, low, back], [L + 0.02, eaves, back], [L + 0.02, eaves, 0]], tuff, slab)
  w.quad([[L, low, back], [mid, low, back], [mid, ridge, back], [L, eaves, back]], tuff, slab)
  w.quad([[mid, low, back], [0, low, back], [0, eaves, back], [mid, ridge, back]], tuff, slab)

  dark(w, { ...big, depth: 0.26, panes: 'three' })
  dark(w, { ...small, depth: 0.26, panes: 'two' })
  // The upper door on the landing, brown with a dark pane above
  const d = -0.24
  w.hole({ ...door, depth: 0.24 })
  w.sheet(door.x, door.y, d, door.w, 2.05, 0x4f3529, 0, 'wood')
  w.glass(door.x, door.y + 2.05, d, door.w, door.h - 2.05, { goods: 'home', depth: 13 })
  for (const s of [-1, 1]) w.box({ x: door.x + s * (door.w / 2 - 0.04), y: door.y, z: d, w: 0.08, h: door.h, d: 0.07, tone: 0x3b271f, faces: 'flr', level: MIDDLE })
  w.box({ x: door.x, y: door.y + 2.02, z: d, w: door.w, h: 0.07, d: 0.07, tone: 0x3b271f, faces: 'ftb', level: MIDDLE })
  w.box({ x: door.x + 0.4, y: door.y + 0.95, z: d + 0.03, w: 0.04, h: 0.16, d: 0.05, tone: 'steel', kind: 'metal', level: NEAR })

  // Air conditioners with their pipes
  w.aircon({ x: 4.62, y: 6.35 })
  w.aircon({ x: 6.62, y: 6.42 })
  for (const [a, b] of [[[4.6, 6.3, 0.05], [4.55, 3.1, 0.05]], [[4.62, 6.28, 0.05], [6.45, 6.36, 0.05]]]) w.limb(a, b, 0.035, 0.035, { sides: 4, tone: 0x3f2c26, kind: 'paint', level: MIDDLE })
  w.aircon({ x: 4.82, y: 1.62 })
  w.box({ x: 3.5, y: 1.05, w: 0.28, h: 0.36, d: 0.14, tone: 0xa9642c, level: NEAR })

  // The brass plate cannot be read in the pictures, so it says the address.
  w.box({ x: 0.68, y: 3.5, w: 1.1, h: 0.7, d: 0.05, tone: 0x4d4024, level: MIDDLE })
  const [l, r] = [0.17, 1.19]
  w.words([[l, 3.54, 0.066], [r, 3.54, 0.066], [r, 4.16, 0.066], [l, 4.16, 0.066]], { text: 'ՓԱՎՍՏՈՍ ԲՈՒԶԱՆԴԻ\n1/4', bg: 0x8d7a43, fg: 0x37301c, font: 'serif', w: 1.02, h: 0.62 })

  // The way in below the stair: a glass door and an open iron gate next to it
  w.door({ x: 6.45, w: 1.3, h: 2.05, y: 0.02, style: 'glass', leaves: 1, frame: 0x34302e, goods: 'home' })
  const gate = { tone: black, kind: 'metal' }
  w.box({ x: 7.98, y: 0.06, z: 0.05, w: 1.36, h: 1.98, d: 0.02, tone: 0x3a2c27, faces: 'f', level: MIDDLE })
  for (const x of [7.33, 8.63]) w.box({ x, y: 0.05, z: 0.09, w: 0.06, h: 2, d: 0.05, ...gate, faces: 'flr', level: MIDDLE })
  for (const y of [0.05, 0.85, 1.45, 2]) w.box({ x: 7.98, y, z: 0.09, w: 1.36, h: 0.05, d: 0.05, ...gate, faces: 'ftb', level: MIDDLE })
  for (let i = 1; i < 8; i++) w.box({ x: 7.33 + i * 0.1625, y: 0.85, z: 0.1, w: 0.02, h: 1.15, d: 0.02, ...gate, faces: 'flr', level: NEAR })
  for (const s of [-1, 1]) w.limb([7.98 - s * 0.62, 0.9, 0.12], [7.98 + s * 0.62, 1.45, 0.12], 0.014, 0.014, { sides: 3, tone: black, kind: 'paint', level: NEAR })
  w.box({ x: 7.98, y: 0.1, z: 0.09, w: 1.24, h: 0.75, d: 0.02, tone: 0x4a2320, kind: 'metal', faces: 'f', level: MIDDLE })

  slabs(w, { from: 0.1, lo: 0.2, hi: change, tone: worn, share: 0.62, seed: 1, level: MIDDLE })
  slabs(w, { from: 0.1, lo: change, hi: low, tone: tuff, share: 0.5, seed: 2, level: MIDDLE })
  stair(w, out, { MIDDLE, NEAR })
  flagpole(w, { MIDDLE, NEAR })
}
// Pale concrete steps with a sawtooth side and black rails of four bars.
function stair(w, out, { MIDDLE, NEAR }) {
  const [foot, half, top] = office.landings
  const back = 0.02
  w.solid({ x: (foot.from + 4.3) / 2, z: out / 2, w: 4.3 - foot.from, d: out, h: 2.6, name: 'stair' })
  w.solid({ x: (foot.from + 3.1) / 2, z: 2.1, w: 3.1 - foot.from, d: 1.1, h: 1.1, name: 'stair' })
  const step = (l, r, y, under, riser) => {
    const [a, b] = under
    w.quad([[l, a, out], [r, b, out], [r, y, out], [l, y, out]], concrete, { kind: 'plaster' })
    w.quad([[l, y, out], [r, y, out], [r, y, back], [l, y, back]], 0x857b75, { kind: 'plaster', level: MIDDLE, uv: [[l, 0], [r, 0], [r, out], [l, out]] })
    if (riser) w.quad([[l, y - riser, back], [l, y - riser, out], [l, y, out], [l, y, back]], 0x91867e, { kind: 'plaster', level: MIDDLE })
  }
  const flight = (from, to, lo, hi, n, under) => {
    const run = (to - from) / (n - 1),
      rise = (hi - lo) / n
    for (let i = 0; i < n - 1; i++) step(from + i * run, from + (i + 1) * run, lo + (i + 1) * rise, [under(from + i * run), under(from + (i + 1) * run)], rise)
    w.quad([[to, hi - rise, back], [to, hi - rise, out], [to, hi, out], [to, hi, back]], 0x91867e, { kind: 'plaster', level: MIDDLE })
  }
  // Undersides: solid down to the ground at first, then a slanting slab
  const first = (x) => (x < 2.5 ? -0.2 : 1.52 + (x - 2.5) * 0.58),
    second = (x) => 2.6 + Math.max(0, x - 6.45) * 0.55
  flight(foot.to, half.from, foot.y, half.y, 11, first)
  flight(half.to, top.from, half.y, top.y, 10, second)
  w.quad([[2.5, -0.2, back], [2.5, -0.2, out], [2.5, 1.52, out], [2.5, 1.52, back]].reverse(), concrete, { kind: 'plaster' })
  const below = (l, a, r, b) => w.quad([[l, a, back], [r, b, back], [r, b, out], [l, a, out]], 0x7d726b, { kind: 'plaster', shade: 0.7 })
  below(2.5, 1.52, half.from, 2.6)
  below(half.from, 2.6, half.to + 0.2, 2.6)
  below(half.to + 0.2, 2.6, top.from, 4.05)
  below(top.from, 4.05, top.to, 4.2)
  step(half.from, half.to, half.y, [2.6, 2.6])
  step(top.from, top.to, top.y, [4.05, 4.2])
  w.side(top.to, 4.2, top.y, back, out, 1, concrete, { kind: 'plaster' })

  // The lower landing. guess: its short flight down to the yard, only the rails are clear
  w.box({ x: (foot.from + foot.to) / 2, y: -0.2, z: back, w: foot.to - foot.from, h: foot.y + 0.2, d: 2.68, tone: concrete, kind: 'plaster', faces: 'flrt' })
  for (let i = 0; i < 6; i++) w.box({ x: foot.to + 0.15 + i * 0.29, y: -0.2, z: out + 0.02, w: 0.3, h: 0.2 + 1.1 - (i + 1) * 0.157, d: 1.1, tone: concrete, kind: 'plaster', faces: 'frt', level: i % 2 ? MIDDLE : 0 })

  const rail = (path, down) => {
    for (const [i, b] of path.entries()) {
      const a = path[i - 1]
      if (a)
        for (const [n, k] of [0, 0.22, 0.44, 0.68].entries()) {
          const r = n ? 0.018 : 0.032
          w.limb([a[0], a[1] - k, a[2]], [b[0], b[1] - k, b[2]], r, r, { sides: 4, tone: black, kind: 'paint', level: n ? MIDDLE : 0 })
        }
      if (b[3] !== 0) w.box({ x: b[0], y: b[1] - down, z: b[2] - 0.025, w: 0.05, h: down, d: 0.05, tone: black, faces: 'flrk', level: MIDDLE })
    }
  }
  const z = out - 0.06
  rail([[foot.from + 0.05, 2.04, z], [foot.to, 2.06, z], [2.85, 2.98, z], [half.from, 3.88, z], [half.to, 3.88, z], [7.6, 4.66, z], [top.from, 5.46, z], [11.2, 5.46, z], [top.to - 0.05, 5.46, z], [top.to - 0.05, 5.46, 0.1, 0]], 1)
  rail([[foot.from + 0.05, 2.04, z], [foot.from + 0.05, 2.04, 2.62], [foot.to, 2.04, 2.62], [3.05, 1, 2.62]], 0.96)
}
// A pole with the state flag, hanging in calm air
function flagpole(w, { MIDDLE, NEAR }) {
  const x = 0.4,
    z = 3.3
  w.solid({ x, z, w: 0.7, d: 0.7, h: 2.5, name: 'flagpole' })
  w.box({ x, y: -0.1, z: z - 0.45, w: 0.9, h: 0.55, d: 0.9, tone: 'granite', kind: 'plaster', faces: 'flrkt' })
  w.post({ x, z, y: 0.4, r: 0.085, top: 0.045, h: 13.4, tone: 0x777a7c, kind: 'metal', sides: 7 })
  w.box({ x, y: 8.05, z: z - 0.04, w: 0.62, h: 0.06, d: 0.08, tone: 'graphite', level: MIDDLE })
  for (const s of [-1, 1]) w.box({ x: x + s * 0.27, y: 7.92, z: z - 0.1, w: 0.2, h: 0.12, d: 0.2, tone: 'graphite', level: NEAR })
  // Red, blue and orange fall in folds towards the corner, so each band is a slanting strip.
  const at = (t, n) => [x - 0.05 - t * 1.15, 13.6 - n * 0.45 - t * (1.4 + 0.6 * t), z + 0.16 * Math.sin(t * 8 + n)]
  for (const [i, colour] of [0xa52a2b, 0x2b3f86, 0xd98a2b].entries())
    for (let j = 0; j < 5; j++) w.quad([at((j + 1) / 5, i + 1), at(j / 5, i + 1), at(j / 5, i), at((j + 1) / 5, i)], colour, { kind: 'cloth', shade: j % 2 ? 0.8 : 1 })
}
// Two slopes over a wall: x along it, the ridge runs away from the street.
function roof(w, { from, to, eaves, ridge, front, back, tone, edge, thick }) {
  const mid = (from + to) / 2,
    out = 0.22,
    drop = ((ridge - eaves) * out) / (mid - from)
  for (const [a, b] of [[[from - out, eaves - drop], [mid, ridge]], [[mid, ridge], [to + out, eaves - drop]]]) {
    w.quad([[a[0], a[1] + thick, front], [b[0], b[1] + thick, front], [b[0], b[1] + thick, back], [a[0], a[1] + thick, back]], tone, { kind: 'metal' })
    w.quad([[a[0], a[1] - 0.02, front], [b[0], b[1] - 0.02, front], [b[0], b[1] + thick, front], [a[0], a[1] + thick, front]], edge)
    w.quad([[b[0], b[1] - 0.02, back], [a[0], a[1] - 0.02, back], [a[0], a[1] + thick, back], [b[0], b[1] + thick, back]], edge)
  }
  for (const [x, s] of [[from - out, -1], [to + out, 1]]) w.side(x, eaves - drop - 0.06, eaves - drop + thick, back, front, s, edge, {})
}
function streetWall(w, { MIDDLE, NEAR }) {
  const L = w.length
  // 7 cm forward: the edge of the old, lower roof would show as a line above the windows.
  w.stone({ tone: worn, ...slab, top: change, out: office.skin })
  w.stone({ tone: tuff, ...slab, bottom: change, top: office.eaves, out: office.skin })
  const [a, b, c, d] = office.street
  for (const x of [a, b, c, d]) dark(w, { x, y: 5.05, w: 2.85, h: 2.15, depth: 0.3, panes: 'three', frame: 0x8d8c86 })
  // guess: the low windows on the left. The two tall openings on the right are seen.
  for (const x of [a, b, 10.6]) dark(w, { x, y: 1.35, w: 1.7, h: 1.6, depth: 0.24, panes: 'two', grille: true })
  dark(w, { x: 14.1, y: 1.05, w: 1.35, h: 2, depth: 0.24, panes: 'two', grille: true })
  w.door({ x: 16.55, w: 1.5, h: 2.35, y: 0.32, fanlight: 0.4, style: 'iron', leaves: 2, frame: 0x4a3a32, steps: 'granite' })
  slabs(w, { to: L - 0.3, lo: 0.4, hi: change, out: office.skin, tone: worn, share: 0.62, seed: 6, level: MIDDLE })
  slabs(w, { to: L - 0.3, lo: change, hi: office.eaves, out: office.skin, tone: tuff, share: 0.5, seed: 7, level: MIDDLE })
  w.aircon({ x: 12.35, y: 2.35 })
  w.aircon({ x: 9.4, y: 6.3 })
  // A pale gutter and the rain pipe down the corner
  w.limb([L - 1.3, 8.5, 0.2], [L + 1.62, 8.54, 0.2], 0.1, 0.1, { sides: 6, tone: soffit, kind: 'paint' })
  w.limb([L - 0.14, 8.45, 0.18], [L - 0.14, 0.15, 0.18], 0.06, 0.06, { sides: 6, tone: 0xa99b84, kind: 'paint' })
  for (const y of [1.6, 3.6, 5.4, 7]) w.box({ x: L - 0.14, y, w: 0.2, h: 0.05, d: 0.26, tone: 0x8c7f6a, level: NEAR })
  w.box({ x: L / 2, y: 0, w: L, h: 0.45, d: 0.12, tone: 0x7d5a47, kind: 'plaster', faces: 'flrt', level: MIDDLE })
}

// ---- Firdusi 80 ----
// Both halves are one house. In the pictures it stands 2.6 m further left and 3 m further
// back than on the map, so x = 0 here is its real left corner.
const soot = 0x665a4b,
  stucco = 0x6f6757,
  rust = 0x5f4139,
  sheet = 0x9fa6a8
export const old = {
  split: 4.7, // the stucco house ends and the tuff begins
  tops: [11.5, 12.6], // slanting top of the stucco house, left and right
  eaves: 8.3,
  ridge: 10.4,
  arches: [6.6, 8.6, 10.6, 12.6, 15.35],
  upper: { y: 5.36, w: 1.16, h: 1.98 },
  low: { y: 1.38, w: 1.1, h: 1.68 },
  floor: 4.15, // of the gallery and of the iron balcony
}
function gallery(w, { MIDDLE, NEAR }) {
  const R = old.split,
    [l, r] = old.tops,
    deep = -6 // guess
  const o = { kind: 'plaster' }
  w.stone({ tone: stucco, kind: 'plaster', to: R })
  w.quad([[0, 7.3, 0], [R, 7.3, 0], [R, 10.58, 0], [0, 10.58, 0]].map((p, i) => (i > 1 ? [p[0], 9, 0] : p)), stucco, o)
  // The pale roof edge of the mapped house comes 6 cm through the wall here.
  w.box({ x: R / 2, y: 6.9, w: R, h: 0.85, d: 0.09, tone: stucco, kind: 'plaster', faces: 'flrtb' })
  // The upper window sits in the piece above the mapped wall, so it is built by hand.
  const win = { x: 2.93, y: 9.03, w: 1.85, h: 1.57 },
    [a, b] = [win.x - win.w / 2, win.x + win.w / 2],
    head = win.y + win.h,
    slope = (x) => l + ((r - l) * x) / R
  w.quad([[0, 9, 0], [a, 9, 0], [a, slope(a), 0], [0, l, 0]], stucco, o)
  w.quad([[b, 9, 0], [R, 9, 0], [R, r, 0], [b, slope(b), 0]], stucco, o)
  w.quad([[a, head, 0], [b, head, 0], [b, slope(b), 0], [a, slope(a), 0]], stucco, o)
  w.quad([[a, 9, 0], [b, 9, 0], [b, 9, -0.15], [a, 9, -0.15]], stucco, o)
  w.side(a, 9, head, -0.15, 0, 1, stucco, o)
  w.side(b, 9, head, -0.15, 0, -1, stucco, o)
  w.quad([[a, head, -0.15], [b, head, -0.15], [b, head, 0], [a, head, 0]], stucco, { ...o, shade: 0.7 })
  w.glass(win.x, 9, -0.15, win.w, head - 9, { goods: 'home' })
  for (const u of [-0.9, -0.3, 0.3, 0.9]) w.sheet(win.x + u, 9, -0.12, 0.08, head - 9, 'white', MIDDLE)
  for (const y of [9, head - 0.08]) w.sheet(win.x, y, -0.12, win.w, 0.08, 'white', MIDDLE)
  for (let i = 1; i < 13; i++) w.box({ x: a + (i * win.w) / 13, y: 9, z: 0.02, w: 0.018, h: head - 9, d: 0.018, tone: 0xb9b6ac, faces: 'flr', level: NEAR })
  // The other three sides of the top floor and its roof. guess: how deep it is
  w.quad([[0, 7, deep], [0, 7, 0], [0, l, 0], [0, l, deep]], stucco, o)
  w.quad([[R, 7.5, 0], [R, 7.5, deep], [R, r, deep], [R, r, 0]], stucco, o)
  w.quad([[R, 7, deep], [0, 7, deep], [0, l, deep], [R, r, deep]], stucco, o)
  w.quad([[-0.15, l + 0.02, 0.16], [R + 0.15, r + 0.04, 0.16], [R + 0.15, r + 0.04, deep - 0.1], [-0.15, l + 0.02, deep - 0.1]], sheet, { kind: 'metal' })
  w.quad([[-0.15, l - 0.1, 0.16], [R + 0.15, r - 0.08, 0.16], [R + 0.15, r + 0.04, 0.16], [-0.15, l + 0.02, 0.16]], 0x4a4a48)
  w.side(-0.15, l - 0.1, l + 0.02, deep - 0.1, 0.16, -1, 0x4a4a48, {})
  w.pipe({ x: 0.12, from: 0.3, to: l - 0.15, tone: 0x4f4a44 })

  // Upper floor: an orange door behind a gallery of red sheet
  const y = old.floor,
    out = 1.5,
    g = [0.35, 4.95],
    gw = g[1] - g[0],
    gx = (g[0] + g[1]) / 2
  const door = { x: 3.95, y: y + 0.05, w: 0.9, h: 2.5 }
  w.hole({ ...door, depth: 0.16 })
  w.sheet(door.x, door.y, -0.16, door.w, 2.05, 0x9c5a28, 0, 'wood')
  w.glass(door.x, door.y + 2.05, -0.16, door.w, 0.45, { goods: 'home' })
  for (const u of [-0.42, 0, 0.42]) w.sheet(door.x + u, door.y, -0.14, 0.05, 2.05, 0x6d3d1c, NEAR, 'wood')
  for (const v of [0.6, 1.3, 2]) w.sheet(door.x, door.y + v, -0.135, door.w, 0.06, 0x6d3d1c, NEAR, 'wood')
  w.box({ x: 1.6, y: 6.55, w: 0.16, h: 0.26, d: 0.14, tone: 0x2b2826, level: NEAR })
  w.box({ x: gx, y: y - 0.16, z: 0, w: gw, h: 0.16, d: out, tone: 0x57423a, kind: 'wood', faces: 'flrtb' })
  ribs(w, [g[0], y - 0.05, out], [g[1], y - 0.05, out], 1.08, 9, 0x735048, 0x4a322c, MIDDLE)
  ribs(w, [g[1], y - 0.05, out], [g[1], y - 0.05, 0.14], 1.08, 9, 0x735048, 0x4a322c, MIDDLE)
  // Sheet roof over it and thin red posts
  const front = 1.86,
    hi = 7.76,
    lo = 7.24
  w.quad([[0.2, lo, front], [5.1, lo, front], [5.1, hi, 0.02], [0.2, hi, 0.02]], sheet, { kind: 'metal' })
  w.quad([[0.2, hi - 0.05, 0.02], [5.1, hi - 0.05, 0.02], [5.1, lo - 0.05, front], [0.2, lo - 0.05, front]], 0x5b5f60, { kind: 'metal', shade: 0.75 })
  w.quad([[0.2, lo - 0.07, front], [5.1, lo - 0.07, front], [5.1, lo, front], [0.2, lo, front]], 0xc3c8c8)
  for (let i = 0; i < 24; i++) w.box({ x: 0.3 + i * 0.205, y: lo - 0.075, z: front - 0.01, w: 0.09, h: 0.085, d: 0.03, tone: 0x868c8d, faces: 'fb', level: NEAR })
  ribs(w, [0.2, lo - 0.55, 0.05], [0.2, lo - 0.55, front], 0.62, 5, sheet, 0x6f7576, MIDDLE)
  for (const x of [g[0] + 0.12, 2.65, g[1] - 0.12]) {
    w.box({ x, y: 0, z: out - 0.12, w: 0.08, h: lo, d: 0.08, tone: rust, faces: 'flrk', level: MIDDLE })
    w.solid({ x, z: out - 0.08, w: 0.16, d: 0.16, h: 3, name: 'post' })
  }
  w.window({ x: 3.15, y: 1.65, w: 1.25, h: 1.65, depth: 0.14, panes: 'two', frame: 0xc9c5b8, sill: null })
}
// The wall behind the covered stair. In the picture its upper half is bare stucco without
// a window. guess: the dark stone further back, where the lower part of the house begins.
function sideWall(w) {
  const at = w.length - 6,
    out = 0.07
  w.stone({ tone: soot, course: 0.36, to: at, top: old.eaves + 0.15, out })
  w.stone({ tone: stucco, kind: 'plaster', from: at, top: old.tops[0], out })
  w.pipe({ x: at + 0.2, from: 0.3, to: old.eaves, tone: 0x4f4a44 })
}
// Corrugated sheet between two points, as strips that catch the light by turns.
function ribs(w, [x, y, z], [u, v, t], h, n, light, dark, level) {
  for (let i = 0; i < n; i++) {
    const a = (i * h) / n,
      b = a + h / n / 2,
      c = a + h / n
    w.quad([[x, y + a, z], [u, v + a, t], [u, v + b, t], [x, y + b, z]], light, { kind: 'metal', level })
    w.quad([[x, y + b, z], [u, v + b, t], [u, v + c, t], [x, y + c, z]], dark, { kind: 'metal', level })
  }
  if (level) w.quad([[x, y, z], [u, v, t], [u, v + h, t], [x, y + h, z]].map(([p, q, s]) => [p, q, s - 0.02]), dark, { kind: 'metal' })
}
function arches(w, { MIDDLE, NEAR }) {
  const from = old.split,
    to = w.length,
    out = 0.14,
    { upper, low, eaves, ridge } = old
  const o = { tone: soot, course: 0.36, from, to, out }
  w.stone({ ...o, top: eaves })
  // Two ledges between the floors and a plain one under the roof
  w.band({ y: 3.7, h: 0.16, out: out + 0.12, tone: 0x5b4c42, from, to })
  w.box({ x: (from + to) / 2, y: 4.02, z: out, w: to - from, h: 0.07, d: 0.05, tone: 0x5b4c42, faces: 'ftb', level: MIDDLE })
  w.band({ y: 7.9, h: 0.14, out: out + 0.1, tone: 0x5b4c42, from, to })
  for (const [i, x] of old.arches.entries()) {
    const balconyDoor = i === 2,
      y = balconyDoor ? old.floor + 0.2 : upper.y
    w.window({ x, y, w: upper.w, h: upper.y + upper.h - y, arch: true, depth: 0.22, panes: 'cross', sill: balconyDoor ? null : 0x5b4c42, grille: i < 2, seed: bare(w, x, y) })
    // White bars of the two left windows, a ring of wedge stones over all of them
    w.ring({ x, y: upper.y + upper.h - upper.w / 2, r: upper.w / 2 + 0.12, t: 0.26, out: out + 0.05, tone: i % 2 ? 0x5a4a40 : 0x615046 })
    if (i < 4) w.window({ x, ...low, depth: 0.2, panes: 'two', frame: 0xb9b2a0, sill: 0x5b4c42, grille: true, seed: bare(w, x, low.y) })
  }
  // A narrow iron gate where the fifth window would be
  w.door({ x: 15.35, w: 0.95, h: 2.05, y: 0.06, depth: 0.25, style: 'iron', frame: 0x4b4641 })
  // The balcony: a box of grey sheet iron
  const b = { x: 11.35, w: 3.05, y: old.floor + 0.16, out: 0.95 }
  w.box({ x: b.x, y: b.y - 0.12, w: b.w, h: 0.12, d: out + b.out, tone: 0x4c4742, faces: 'flrb' })
  w.box({ x: b.x, y: b.y, z: out + b.out - 0.04, w: b.w, h: 0.92, d: 0.04, tone: 0x63696c, kind: 'metal', faces: 'fkt' })
  for (const s of [-1, 1]) w.box({ x: b.x + s * (b.w / 2 - 0.02), y: b.y, z: out, w: 0.04, h: 0.92, d: b.out - 0.04, tone: 0x63696c, kind: 'metal', faces: 'lrt' })
  for (let i = 1; i < 12; i++) w.box({ x: b.x - b.w / 2 + (i * b.w) / 12, y: b.y, z: out + b.out, w: 0.03, h: 0.92, d: 0.02, tone: 0x4d5356, faces: 'flr', level: NEAR })
  // Red board and white sheet roof. guess: its far slope and the strip above the other walls
  const back = -12.24,
    mid = back / 2,
    over = 0.55
  w.box({ x: (from + to) / 2, y: eaves - 0.02, z: 0, w: to - from, h: 0.1, d: over, tone: 0x3c302a, faces: 'fb' })
  w.box({ x: (from + to) / 2 + 0.1, y: eaves + 0.06, z: over - 0.05, w: to - from + 0.2, h: 0.12, d: 0.06, tone: 0x6f3a2e, faces: 'flrb' })
  const white = 0xd5d6d2,
    r = to + 0.25
  w.quad([[from, eaves + 0.18, over], [r, eaves + 0.18, over], [r, ridge, mid], [from, ridge, mid]], white, { kind: 'metal' })
  w.quad([[r, eaves + 0.18, back - 0.3], [0, eaves + 0.18, back - 0.3], [0, ridge, mid], [r, ridge, mid]], white, { kind: 'metal' })
  w.quad([[from, ridge, mid], [from, ridge, mid], [0, ridge, mid], [0, eaves + 1.3, -3]].map((p, i) => (i === 1 ? [from, eaves + 1.3, -3] : p)).reverse(), white, { kind: 'metal' })
  const strip = { kind: 'ashlar', course: 0.36 }
  w.quad([[to, 7.2, 0], [to, 7.2, back], [to, eaves + 0.2, back], [to, eaves + 0.2, 0]], soot, strip)
  w.quad([[to, eaves + 0.2, 0], [to, eaves + 0.2, back], [to, ridge, mid], [to, ridge, mid]], soot, strip)
  w.quad([[to, 7.2, back], [0, 7.2, back], [0, eaves + 0.2, back], [to, eaves + 0.2, back]], soot, strip)
  w.quad([[0, 7.2, back], [0, 7.2, -5.9], [0, ridge, mid], [0, eaves + 0.2, back]], soot, strip)
  w.limb([to - 0.35, eaves - 0.1, out + 0.1], [to - 0.35, 0.3, out + 0.1], 0.06, 0.06, { sides: 6, tone: 0x5d6060, kind: 'paint' })
}

// ---- Between the two houses: a stair under white sheets, and a fence of grey sheet ----
export const fence = { from: [13.15, 0.35], to: [12.25, 7.2], h: 2.55 }
function sheets(w, { MIDDLE, NEAR }) {
  const [a, b] = [fence.from, fence.to],
    long = Math.hypot(b[0] - a[0], b[1] - a[1]),
    turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
  w.solid({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, w: long, d: 0.12, h: fence.h, turn, name: 'fence' })
  const f = w.spot(a[0], a[1], turn)
  // Its front looks to the street, which is the left side seen from the wall.
  f.quad([[0, 0, -0.03], [long, 0, -0.03], [long, fence.h, -0.03], [0, fence.h, -0.03]].reverse(), 0x565957, { kind: 'metal' })
  const n = 17
  for (const z of [0, -0.06])
    for (let i = 0; i < n; i++) {
      const y = 0.04 + (i * (fence.h - 0.05)) / n,
        h = (fence.h - 0.05) / n
      f.quad([[1, y, z], [long, y, z], [long, y + h * 0.55, z], [1, y + h * 0.55, z]], 0x7c7f7b, { kind: 'metal', level: MIDDLE })
      f.quad([[1, y + h * 0.55, z], [long, y + h * 0.55, z], [long, y + h, z], [1, y + h, z]], 0x4c4f4d, { kind: 'metal', level: MIDDLE })
    }
  // The first metre is a sheet with upright ribs.
  for (let i = 0; i < 8; i++) f.box({ x: 0.07 + i * 0.125, y: 0, z: -0.05, w: 0.07, h: fence.h - 0.05, d: 0.06, tone: 0x6d706d, kind: 'metal', faces: 'fklr', level: MIDDLE })
  for (const x of [0.03, 1, long]) f.box({ x, y: 0, z: -0.09, w: 0.06, h: fence.h + 0.03, d: 0.12, tone: 0x3d3f3e, kind: 'metal', faces: 'flrkt', level: MIDDLE })
  f.box({ x: long / 2, y: fence.h - 0.02, z: -0.06, w: long, h: 0.04, d: 0.09, tone: 0x8f9290, kind: 'metal', faces: 'fkt' })

  // Two dark cars stand side by side before the fence.
  w.car({ x: 8.9, z: 4.65, turn: 88, tone: 0x3b3e42 })
  w.car({ x: 11.15, z: 4.8, turn: 92, tone: 0x22252a })

  // First flight up along the fence, a landing at the corner, the second to the gallery.
  // The ends are where the pictures have them, the way to the gallery is longer here.
  const low = [14.35, 0, 5.4],
    turnAt = [13.95, 2.9, 0.75],
    high = [16.05, old.floor, 4.2]
  w.solid({ x: 14.15, z: 3, w: 1, d: 4.6, h: 2, turn: 0, name: 'stair' })
  flight(w, low, turnAt, 0.95, 16, { MIDDLE, NEAR })
  flight(w, turnAt, high, 0.85, 7, { MIDDLE, NEAR })
  w.box({ x: 14, y: 2.84, z: 0.1, w: 1.15, h: 0.08, d: 1.2, tone: 0x4c2a25, kind: 'metal', faces: 'flrtbk' })
  cover(w, [14.55, 2.5, 5.7], [13.95, 5.1, 0.7], 1.15)
  cover(w, [13.95, 5.62, 0.55], [15.9, 6.95, 4], 1)
  for (const [x, z, y] of [[13.55, 0.75, 5.1], [14.5, 1.3, 4.9], [13.95, 5.2, 2.7], [14.9, 5.2, 2.7]]) w.box({ x, y: 0, z, w: 0.07, h: y, d: 0.07, tone: rust, faces: 'flrk', level: MIDDLE })
}
const across = (a, b, wide) => {
  const [dx, dz] = [b[0] - a[0], b[2] - a[2]],
    l = Math.hypot(dx, dz)
  return [(-dz / l) * (wide / 2), (dx / l) * (wide / 2)]
}
// A white sheet roof that slants with the stair, with a grey side board
function cover(w, a, b, wide) {
  const [x, z] = across(a, b, wide)
  const p = (q, s, y = 0) => [q[0] + s * x, q[1] + y, q[2] + s * z]
  w.quad([p(a, 1), p(b, 1), p(b, -1), p(a, -1)], 0xd8d7d0, { kind: 'metal' })
  for (const s of [-1, 1]) {
    const side = [p(a, s, -0.2), p(b, s, -0.2), p(b, s), p(a, s)]
    w.quad(s > 0 ? side : [side[1], side[0], side[3], side[2]], 0xa9aaa4)
  }
  w.quad([p(a, -1, -0.2), p(a, 1, -0.2), p(a, 1), p(a, -1)], 0xa9aaa4)
}
// Open iron steps between two stringers, with red rails
function flight(w, a, b, wide, n, { MIDDLE, NEAR }) {
  const [x, z] = across(a, b, wide)
  const p = (t, s, y = 0) => [a[0] + (b[0] - a[0]) * t + s * x, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t + s * z]
  for (const s of [-1, 1]) {
    w.quad([p(0, s, -0.12), p(1, s, -0.12), p(1, s, 0.12), p(0, s, 0.12)], 0x5b2f28, { kind: 'metal' })
    for (const y of [0.95, 0.65, 0.35]) w.limb(p(0, s, y), p(1, s, y), 0.02, 0.02, { sides: 4, tone: 0x7a4036, kind: 'paint', level: MIDDLE })
    for (let i = 0; i <= n; i += 4) w.limb(p(Math.min(1, i / n), s), p(Math.min(1, i / n), s, 0.95), 0.022, 0.022, { sides: 4, tone: 0x5b2f28, kind: 'paint', level: NEAR })
  }
  for (let i = 0; i < n; i++) {
    const [t, u] = [i / n, (i + 0.85) / n],
      y = ((b[1] - a[1]) * (i + 1)) / n + a[1]
    const q = (v, s) => [...p(v, s)].map((k, j) => (j === 1 ? y : k))
    w.quad([q(t, 1), q(u, 1), q(u, -1), q(t, -1)], 0x5f4a42, { kind: 'metal', level: MIDDLE })
  }
}

// ---- The yard ----
function yard(at, levels) {
  kiosk(at, levels)
  const { MIDDLE } = levels
  // The tall bare tree with last year's seeds, and an old post for the wires
  const s = (x, z) => {
    const [dx, dz] = [x - at.X, z - at.Z]
    return { x: dx * at.cos + dz * at.sin, z: -dx * at.sin + dz * at.cos }
  }
  tree(at, { ...s(-5836.7, 4090.4), h: 14.6, r: 0.2, fork: 3.9, limbs: 6, wide: 3.7, bark: 0x74665a, leaf: [0x7d5136, 0x93603d, 0x6a4732], many: 7, size: 0.1, sprigs: 6, clump: true, seed: 3 }, levels)
  const p = s(-5839.2, 4088)
  at.solid({ ...p, w: 0.3, d: 0.3, h: 3, name: 'post' })
  at.post({ ...p, y: -0.1, r: 0.14, top: 0.1, h: 8.8, tone: 0x8d8473, kind: 'bark' })
  at.box({ ...p, y: 8.1, w: 0.9, h: 0.07, d: 0.07, tone: 0x4c453c, level: MIDDLE })
  // Green tree before the end of number 80, where the lines of both pictures meet
  tree(at, { ...s(-5847.1, 4104.6), h: 11, r: 0.15, fork: 0.7, limbs: 8, wide: 3.9, bark: 0x4d4437, leaf: [0x596335, 0x6d773f, 0x848b52], many: 26, size: 0.27, sprigs: 3, low: 0.36, seed: 8 }, levels)
  // The tree with dry brown leaves over the roof of the booth. The picture gives its
  // direction and width. Its distance is a guess, it has to stand clear of number 78.
  tree(at, { ...s(-5844.4, 4093.1), h: 12, r: 0.17, fork: 3.2, limbs: 8, wide: 5.2, bark: 0x5f5145, leaf: [0x84674f, 0x725742, 0x957c62], many: 18, size: 0.19, sprigs: 4, low: 0.55, seed: 21 }, levels)
}
// The booth of the car park: boards with small print on the left, a machine on the right
function kiosk(at, { MIDDLE, NEAR }) {
  const w = 5.7,
    d = 2.9,
    wall = 0xa08a63
  at.solid({ z: -d / 2, w, d, h: 2.3, name: 'kiosk' })
  const h = 2.12
  at.quad([[-w / 2, -0.1, -d], [-w / 2, -0.1, 0], [-w / 2, h, 0], [-w / 2, h + 0.4, -d]], wall, { kind: 'plaster' })
  at.quad([[w / 2, -0.1, 0], [w / 2, -0.1, -d], [w / 2, h + 0.4, -d], [w / 2, h, 0]], wall, { kind: 'plaster' })
  at.quad([[w / 2, -0.1, -d], [-w / 2, -0.1, -d], [-w / 2, h + 0.4, -d], [w / 2, h + 0.4, -d]], wall, { kind: 'plaster' })
  at.quad([[-w / 2, -0.1, 0], [w / 2, -0.1, 0], [w / 2, h, 0], [-w / 2, h, 0]], wall, { kind: 'plaster' })
  // Boards
  const x0 = -1.42
  at.box({ x: x0, y: 0.05, w: 2.6, h: 1.95, d: 0.07, tone: 0xb9b4a6, faces: 'flrt' })
  for (const u of [-0.86, 0, 0.86]) {
    at.box({ x: x0 + u, y: 0.12, z: 0.07, w: 0.8, h: 1.8, d: 0.03, tone: 0x8f938e, faces: 'flrt', level: MIDDLE })
    if (u) for (let i = 0; i < 15; i++) at.sheet(x0 + u - 0.03 * (i % 3), 0.3 + i * 0.105, 0.115, 0.62 - 0.06 * (i % 3), 0.035, 0x5d625f, NEAR)
  }
  at.sheet(x0, 0.2, 0.115, 0.62, 0.95, 0x23282c, MIDDLE, 'metal')
  // The machine in its niche
  at.box({ x: 2.05, y: 0, w: 1.15, h: 1.98, d: 0.12, tone: 0x3a3a39, kind: 'metal', faces: 'flrt' })
  at.sheet(1.98, 0.55, 0.135, 0.72, 1.25, 0x8d8a80, MIDDLE, 'metal')
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) at.sheet(1.75 + j * 0.155, 0.75 + i * 0.26, 0.15, 0.1, 0.17, [0xa8512f, 0xc2a24b, 0x5a6d4d, 0x77604a][(i + j * 3) % 4], NEAR)
  // Wavy white sheets on top
  const f = 0.5,
    n = 34
  for (let i = 0; i < n; i++) {
    const l = -w / 2 - 0.3 + (i * (w + 0.6)) / n,
      r = l + (w + 0.6) / n,
      [a, b] = i % 2 ? [0.07, 0] : [0, 0.07]
    at.quad([[l, h + 0.02 + a, f], [r, h + 0.02 + b, f], [r, h + 0.51 + b, -d - 0.25], [l, h + 0.51 + a, -d - 0.25]], [0xd2d2cc, 0xb3b4af, 0xc6c5bd, 0xa7a8a4][(i % 2) + 2 * (noise(i * 0.7) > 0.7)], { kind: 'plaster' })
  }
  at.box({ y: h - 0.05, z: f - 0.04, w: w + 0.6, h: 0.08, d: 0.05, tone: 0x8b8a84, faces: 'fbk' })
  at.quad([[w / 2 + 0.3, h - 0.02, f], [-w / 2 - 0.3, h - 0.02, f], [-w / 2 - 0.3, h + 0.05, 0], [w / 2 + 0.3, h + 0.05, 0]].reverse(), 0x6d6a62, { shade: 0.7 })
}

// A yellow and white pipe on short legs keeps cars off the yard. It runs from the flag
// pole along the road, with room for people between the two. A red and white post and a road sign, seen from behind, end it.
export const rail = { long: 10.5, y: 0.35, stripes: 21 }
function guard(at, { MIDDLE, NEAR }) {
  const { long, y, stripes } = rail,
    step = long / stripes
  at.solid({ x: long / 2, w: long, d: 0.22, h: y + 0.1, name: 'rail' })
  for (let i = 0; i < stripes; i++) at.limb([i * step, y, 0], [(i + 1) * step, y, 0], 0.1, 0.1, { sides: 6, tone: i % 2 ? 0xe4e2da : 0xdba936, kind: 'paint', level: MIDDLE })
  for (const x of [0, long]) at.box({ x, y: y - 0.08, z: -0.08, w: 0.02, h: 0.16, d: 0.16, tone: 0x8c7434, faces: 'lr', level: NEAR })
  for (let x = 0.4; x < long; x += 2.75) at.box({ x, z: -0.05, w: 0.1, h: y, d: 0.1, tone: 0x4b4841, faces: 'flrk', level: MIDDLE })
  at.box({ x: 0.7, y: -0.05, z: -0.2, w: 1.5, h: 0.24, d: 0.4, tone: 0x4a463f, kind: 'plaster', faces: 'flrkt', level: MIDDLE })
  const post = long + 0.75
  at.solid({ x: post, w: 0.26, d: 0.26, h: 1, name: 'post' })
  for (let i = 0; i < 5; i++) at.post({ x: post, y: i * 0.2, r: 0.11, h: 0.2, tone: i % 2 ? 0xe9e7e2 : 0xc2331f, sides: 7, level: MIDDLE })
  at.disc({ x: post, y: 1, r: 0.11, tone: 0xc2331f, sides: 8, level: NEAR })
  const s = at.spot(long + 1.75, -0.25, 170 - at.look)
  s.solid({ w: 0.16, d: 0.16, h: 2.5, name: 'sign post' })
  s.post({ r: 0.035, h: 3.05, tone: 0x9a9c9b, kind: 'metal', level: MIDDLE })
  for (const x of [-0.19, 0.19]) s.box({ x, y: 2.66, z: -0.06, w: 0.35, h: 0.42, d: 0.02, tone: 0x8f9290, kind: 'metal', faces: 'fklrtb', level: MIDDLE })
  const plate = (r, z, colour, back) => {
    const p = [[0, 2.32 - r, z], [0, 2.32 - r, z], [r * 0.87, 2.32 + r / 2, z], [-r * 0.87, 2.32 + r / 2, z]]
    s.quad(back ? p.map(([x, u, v]) => [-x, u, v]) : p, colour, { kind: 'metal', level: MIDDLE })
  }
  plate(0.42, -0.04, 0x8f9290)
  plate(0.42, -0.055, 0xb3261c, true)
  plate(0.27, -0.07, 0xe9e7e2, true)
}
// Firdusi 78: rough stone with old plaster, planks, a patched sheet roof. All of it follows
// the low houses behind the booth in the picture, which stand further back in reality.
function hutWall(w, { MIDDLE, NEAR }, { side }) {
  const L = w.length,
    o = { kind: 'rough', course: 0.27 }
  w.stone({ tone: 0x665b4e, ...o })
  if (side === 2) {
    w.stone({ tone: 0x74706a, kind: 'plaster', to: 5.2, top: 1.75, out: 0.03 })
    w.stone({ tone: 0x443a32, kind: 'wood', from: 5.2, bottom: 0.9, out: 0.06 })
    w.door({ x: 3.5, w: 1.05, h: 2.05, style: 'iron', frame: 0x57483c })
    for (const x of [6.7, 9]) dark(w, { x, y: 1.75, w: 0.85, h: 1.15, depth: 0.14, panes: 'two', frame: 0x8a8578, sill: null })
    w.sign({ x: 2.4, y: 2.25, w: 0.5, h: 0.3, text: '78', style: 'plate' })
  } else if (side === 1) {
    w.stone({ tone: 0x8a7354, ...o, to: 5.6, bottom: 1.5, top: 3.3, out: 0.02 })
    w.stone({ tone: 0x6f6c66, kind: 'plaster', to: 5.6, top: 1.5, out: 0.03 })
    w.door({ x: 7.6, w: 2.5, h: 2.35, style: 'iron', leaves: 2, frame: 0x3f6147 })
  } else if (side === 3) {
    w.stone({ tone: 0x74706a, kind: 'plaster', to: L, top: 1.4, out: 0.03 })
    for (const x of [2.4, 7.4]) dark(w, { x, y: 1.75, w: 0.95, h: 1.15, depth: 0.16, panes: 'two', frame: 0x8a8578, sill: null, grille: true })
  }
  // An apron of old sheet hides the pale cornice the game gives the house
  const [out, lo, hi] = [0.62, 3.72, 4.5]
  for (let i = 0, n = 8; i < n; i++) {
    const wide = (L + 2 * out) / n
    w.box({ x: -out + (i + 0.5) * wide, y: lo + 0.08 * noise(side * 5 + i), z: out - 0.02 * (i % 2) - 0.03, w: wide, h: hi - lo - 0.08, d: 0.03, tone: [0x5c554c, 0x635d55, 0x554e46, 0x6d5548][Math.floor(noise(side * 9 + i * 1.7) * 3.99)], kind: 'metal', faces: 'fb' })
  }
  w.quad([[-out, lo + 0.1, 0], [L + out, lo + 0.1, 0], [L + out, lo + 0.1, out], [-out, lo + 0.1, out]], 0x3b342d, { shade: 0.7, level: MIDDLE })
  if (side !== 2) return
  // Two flat slopes, dark, with lighter sheets where they were mended
  const back = -10.2 - out,
    mid = -5.1,
    top = 5.7,
    m = { kind: 'metal' }
  const strip = (l, r, a, b, tone, up = 0, level) => {
    const y = (z) => hi + ((top - hi) * (z > mid ? out - z : z - back)) / (out - mid) + up
    const p = [[l, y(a), a], [r, y(a), a], [r, y(b), b], [l, y(b), b]]
    w.quad(a > b ? p : [p[1], p[0], p[3], p[2]], tone, { ...m, level })
  }
  strip(-out, L + out, out, mid, 0x5f5b55)
  strip(-out, L + out, back, mid, 0x5f5b55)
  for (const [x, s] of [[-out, -1], [L + out, 1]]) {
    const p = [[x, hi, back], [x, hi, out], [x, top, mid], [x, top, mid]]
    w.quad(s < 0 ? p : [p[1], p[0], p[2], p[3]], 0x4d453d, { kind: 'wood' })
  }
  for (const [l, wide, a, b, tone] of [[0.4, 3.6, 0.7, -3.4, 0xb4b2aa], [5.2, 1.7, -1.2, -5, 0x837d74], [8.4, 2.6, 0.7, -2.6, 0x6f3f31], [1.4, 4.4, back + 0.1, -6.5, 0x8f8b83], [8, 2.2, back + 0.1, -7.6, 0xb0aea7]]) strip(l, l + wide, a, b, tone, 0.03, MIDDLE)
  w.limb([8.9, 5.2, -4.2], [8.9, 7, -4.2], 0.09, 0.08, { sides: 6, tone: 0x3e3a36, kind: 'paint', level: MIDDLE })
}

// ---- The school, Khanjyan 9 ----
// In the picture the entrance is 29.5 m from the left corner, on the map 35.1 m, where the
// game also has its steps. The steps stay, so the gaps between the windows are 1.19 times
// as wide on the left. Number and rhythm of the windows are the real ones.
const rock = 0x85705f,
  greyRock = 0x7d756b,
  pale = 0xd8d5cc
const axis = 35.12,
  left = (x) => axis - (29.5 - x) * 1.19,
  right = (x) => axis + (x - 29.5) * 0.94
export const lyceum = {
  axis,
  top: 10.6,
  ridge: 13.75, // of the white roof, worked out from how much of it shows over the eaves
  deep: 6.2, // from the street wall back to the ridge
  change: 2.45, // the grey foot ends, the brown stone begins
  floors: [{ y: 0.24, h: 1.5 }, { y: 3.46, h: 1.6 }, { y: 7.46, h: 1.72 }],
  // Threes of windows, 2.3 m apart in reality
  columns: [2.75, 5, 7.3, 10.4, 12.65, 14.9, 18.3, 20.4, 22.7].map(left).concat([37.8, 40, 42.4, 45.9, 48.2, 50.5, 53.5, 55.8, 58.05].map(right)),
  narrow: left(25.25),
  beside: 38.6, // the window right of the entrance
  pipes: [left(1.6), left(24), 41.35],
}
function schoolWall(w, { MIDDLE, NEAR }, { from, to, entrance }) {
  const { top, change, floors, columns, narrow, beside, pipes } = lyceum
  w.stone({ tone: greyRock, kind: 'rough', course: 0.34, from, to, top: change })
  w.stone({ tone: rock, kind: 'rough', course: 0.34, from, to, bottom: change, top })
  const inside = (x) => x > from && x < to
  const bars = (x, wide) => {
    // Pale bars before the windows of the basement
    const { y, h } = floors[0],
      n = Math.round(wide / 0.13)
    for (let i = 0; i <= n; i++) w.box({ x: x - wide / 2 + (i * wide) / n, y: y - 0.04, z: 0.03, w: 0.022, h: h + 0.08, d: 0.022, tone: 0xa9bcc0, faces: 'flr', level: NEAR })
    for (const v of [0.02, h * 0.5, h - 0.06]) w.box({ x, y: y + v, z: 0.035, w: wide + 0.04, h: 0.035, d: 0.022, tone: 0xa9bcc0, faces: 'ftb', level: MIDDLE })
  }
  const column = (x, wide, list = floors, seed = 0) => {
    for (const [i, q] of list.entries()) {
      const low = q === floors[0]
      w.window({ x, ...q, w: wide, depth: 0.22, panes: wide < 1 ? 'one' : q === floors[2] ? 'cross' : 'two', sill: low ? null : pale, goods: 'home', seed: seed + i * 31 })
      if (low) bars(x, wide)
    }
  }
  for (const [i, x] of columns.entries()) if (inside(x)) column(x, 1.36, floors, i * 7)
  if (inside(narrow)) column(narrow, 0.72, floors, 90)
  for (const x of pipes)
    if (inside(x)) {
      w.pipe({ x, from: 0.4, to: top - 0.25, tone: 0x8d8c86 })
      w.box({ x, y: top - 0.36, z: 0.02, w: 0.3, h: 0.3, d: 0.26, tone: 0x77766f, kind: 'metal', level: MIDDLE })
    }
  if (entrance) {
    // White double door with a dark pane above, on the landing of the old steps
    const y = 1.95,
      door = { x: 34.75, w: 1.75, h: 3.05 }
    w.hole({ ...door, y, depth: 0.3 })
    w.glass(door.x, y + 2.28, -0.3, door.w, door.h - 2.28, { goods: 'lobby', depth: 3 })
    w.sheet(door.x, y, -0.3, door.w, 2.28, 0xd9d9d4, 0, 'paint')
    for (const u of [-0.84, 0, 0.84]) w.box({ x: door.x + u, y, z: -0.3, w: 0.08, h: door.h, d: 0.06, tone: 0xe0dfd8, faces: 'flr', level: MIDDLE })
    for (const v of [0, 0.95, 2.24, door.h - 0.08]) w.box({ x: door.x, y: y + v, z: -0.3, w: door.w, h: 0.08, d: 0.055, tone: 0xe0dfd8, faces: 'ftb', level: MIDDLE })
    for (const s of [-1, 1]) w.box({ x: door.x + s * 0.14, y: y + 0.85, z: -0.25, w: 0.035, h: 0.4, d: 0.05, tone: 'steel', kind: 'metal', level: NEAR })
    // The name plate. Its words are from the map, in the picture they are too small.
    w.box({ x: 36.45, y: 3.35, w: 0.72, h: 0.52, d: 0.03, tone: 0x4a4a48, level: MIDDLE })
    w.words([[36.12, 3.38, 0.046], [36.78, 3.38, 0.046], [36.78, 3.84, 0.046], [36.12, 3.84, 0.046]], { text: 'ԴՊՐՈՑ 3\nՄանուկ Աբեղյան', bg: 0x5a5a57, fg: '#e8e2d2', w: 0.66, h: 0.46, level: MIDDLE })
    // Upper floor: a wide glazed door on a long balcony with a pale iron rail
    dark(w, { x: 34.4, y: 6.1, w: 2.05, h: 3.05, depth: 0.22, panes: 'three', frame: 'white' })
    whiteRoof(w)
    w.balcony({ x: 35.35, y: 6.02, w: 5.8, out: 1.25, h: 0.95, style: 'iron', tone: 0x9b8d80, rail: 0xc3cdd0 })
    column(beside, 1.3, floors.slice(1), 95)
  }
  // Rough faces stand out from the wall and throw a line of shade. That is what one sees
  // of this stone from the other side of the street.
  const row = 0.34
  for (let j = 0; (j + 1) * row < top - 0.25; j++)
    for (let x = from + noise(j * 3.1 + from) * 0.8; x < to - 0.5; ) {
      const n = j * 13.7 + x * 3.1,
        [l, r, y] = [x, x + 0.45 + 0.5 * noise(n), j * row]
      x = r + 0.03
      if (noise(n + 4) > 0.36 || r > to || y < 0.1 || (y < change && y + row > change)) continue
      if (w.holes.some((q) => q.l < r + 0.14 && q.r > l - 0.14 && q.lo < y + row + 0.12 && q.hi > y - 0.05) || pipes.some((p) => p > l - 0.2 && p < r + 0.2) || (r > 35.9 && l < 37 && y > 3 && y < 4)) continue
      const out = 0.03 + 0.04 * noise(n + 2)
      w.quad([[l, y + 0.04, out], [r, y + 0.04, out], [r, y + row - 0.02, out], [l, y + row - 0.02, out]], tint(y < change ? greyRock : rock, 0.84 + 0.4 * noise(n + 7), 0.8 * (noise(n + 1) - 0.5)), { kind: 'rough', course: row, level: MIDDLE })
      w.sheet((l + r) / 2, y - 0.015, 0.018, r - l, 0.06, y < change ? 0x4a453e : 0x47392f, MIDDLE)
    }
  // No cornice: a thin dark board, a gutter and the white sheet of the roof
  const x = (from + to) / 2
  w.box({ x, y: top - 0.16, z: 0, w: to - from, h: 0.12, d: 0.34, tone: 0x453d38, faces: 'fb' })
  w.box({ x, y: top - 0.05, z: 0.3, w: to - from, h: 0.12, d: 0.12, tone: 0x6e6c67, kind: 'metal', faces: 'ftb' })
}
// The steep roof of white sheet that stands out over the eaves. Seen: its front slope and
// the hip on the left. guess: the ridge, the back and the older sheet on the right.
function whiteRoof(w) {
  const { length: L } = w,
    { top, ridge, deep } = lyceum,
    eave = top + 0.09,
    f = 0.42,
    o = { kind: 'metal' },
    hip = 3.4,
    part = 24.5,
    [white, old] = [0xdcdbd4, 0xb5a998]
  const strip = (l, r, tone, a = l, b = r) => {
    w.quad([[l, eave, f], [r, eave, f], [b, ridge, -deep], [a, ridge, -deep]], tone, o)
    w.quad([[r, eave, -2 * deep - f], [l, eave, -2 * deep - f], [a, ridge, -deep], [b, ridge, -deep]], tone, o)
  }
  strip(-0.3, part, white, hip)
  strip(part, L + 0.3, old, part, L - hip)
  for (const [x, a, s] of [[-0.3, hip, -1], [L + 0.3, L - hip, 1]]) {
    const [p, q] = [[x, eave, f], [x, eave, -2 * deep - f]]
    w.quad([...(s > 0 ? [p, q] : [q, p]), [a, ridge, -deep], [a, ridge, -deep]], s > 0 ? old : white, o)
  }
  // Newer sheets between the old ones, and the seams of the white ones
  const on = (t) => [eave + (ridge - eave) * t + 0.02, f - (deep + f) * t]
  const patch = (x, wide, t, u, tone, level) => {
    const [[a, b], [c, d]] = [on(t), on(u)]
    w.quad([[x, a, b], [x + wide, a, b], [x + wide, c, d], [x, c, d]], tone, { ...o, level })
  }
  for (const [x, wide, t, u] of [[26.5, 3.2, 0, 0.62], [33.4, 5.5, 0.3, 1], [41, 2.2, 0, 1], [46.6, 6.4, 0, 0.55], [55, 2.4, 0.2, 1]]) patch(x, wide, t, u, 0xccc4b6, w.kit.levels.MIDDLE)
  for (let x = hip + 0.6; x < L - hip; x += 1.9) patch(x, 0.05, 0, 1, 0xa7a59c, w.kit.levels.NEAR)
}
function schoolEnd(w, { MIDDLE }) {
  const L = w.length,
    top = lyceum.top
  // Smaller, smoother stones than on the street side, and no window in sight
  w.stone({ tone: 0x978470, course: 0.34, top })
  w.box({ x: L / 2, y: top - 0.16, w: L + 0.3, h: 0.16, d: 0.3, tone: 0x453d38, faces: 'flrb' })
  w.aircon({ x: L - 1.5, y: 8.2 })
  // The big pipe comes down the corner and swings away from it above the shop
  const o = { sides: 6, tone: 0x8f918e, kind: 'metal' }
  for (const [a, b] of [[[L - 0.2, 10.75, 0.16], [L - 0.2, 6.6, 0.16]], [[L - 0.2, 6.6, 0.16], [L - 1.5, 5.6, 0.16]], [[L - 1.5, 5.6, 0.16], [L - 1.5, 0.2, 0.16]]]) w.limb(a, b, 0.11, 0.11, o)
  w.box({ x: L - 0.2, y: 10.7, z: 0.03, w: 0.32, h: 0.1, d: 0.28, tone: 0x55534f, level: MIDDLE })
}
function garden(w, levels, { from, to }) {
  const inside = ({ x }) => x > from && x <= to
  for (const q of trees) if (inside(q)) tree(w, { ...q, z: q.z }, levels)
  for (const [x, z, r, h, tone] of [
    [2.7, 6.3, 1.15, 1.9, 0x3f4c2c],
    [6.9, 6.5, 0.95, 1.6, 0x6d7842],
    [12.9, 7, 1.05, 2, 0x707b48],
    [26.3, 6.6, 0.7, 1.3, 0x56633a],
    [39.2, 6.4, 0.8, 1.2, 0x5a673b],
    [44.5, 6.4, 1.1, 1.9, 0x667240],
  ])
    if (inside({ x })) shrub(w, { x, z, r, h, tone }, levels)
  for (const [x, wide] of [[9.6, 4.4], [17.6, 6.6], [27.9, 6], [48.5, 5], [56, 5]]) if (inside({ x })) w.hedge({ x, z: 7.2, w: wide, d: 0.8, h: 0.6, tone: 0x57633a })
}
// Seen in the picture: the first five. The other two stand on the map, their shape is a guess.
const spring = [0x62642f, 0x76773f, 0x8b8850]
export const trees = [
  { x: 6.5, z: 4.8, h: 10.2, r: 0.13, fork: 0.5, limbs: 5, wide: 3.4, low: 0.5, leaf: spring, many: 13, size: 0.24, seed: 11 },
  { x: 11.6, z: 4.5, h: 12.6, r: 0.24, fork: 5.6, limbs: 5, wide: 2.6, leaf: spring, many: 13, size: 0.24, seed: 12 },
  { x: 14.8, z: 5, h: 9, r: 0.14, fork: 1.4, limbs: 4, wide: 2.7, low: 0.5, leaf: spring, many: 11, size: 0.23, seed: 13 },
  { x: 28.6, z: 4.7, h: 10.3, r: 0.2, fork: 4.7, limbs: 6, wide: 2.9, leaf: spring, many: 3, size: 0.2, sprigs: 5, seed: 14 },
  { x: 40.9, z: 4.5, h: 9, r: 0.1, fork: 1, limbs: 4, wide: 2.4, low: 0.5, leaf: spring, many: 11, size: 0.23, seed: 15 },
  { x: 49.6, z: 5.3, h: 9.6, r: 0.14, fork: 2, limbs: 5, wide: 2.8, leaf: spring, many: 11, size: 0.24, seed: 16 },
  { x: 56, z: 5.3, h: 10, r: 0.15, fork: 2.6, limbs: 5, wide: 2.8, leaf: spring, many: 11, size: 0.24, seed: 17 },
]
// A loose shrub: small clumps on half a ball, a few large ones far away.
function shrub(w, { x, z, r, h, tone }, { CAST, FAR }) {
  const s = w.spot(x, z)
  s.solid({ w: r * 1.3, d: r * 1.3, h, name: 'bush' })
  for (const [n, size, level] of [[42, 0.4, CAST], [9, 0.72, FAR]])
    for (let i = 0; i < n; i++) {
      const k = (j) => noise(s.seed + i * 5.9 + j * 1.3 + level),
        up = (i + 0.5) / n,
        a = i * 2.4 + k(1),
        flat = Math.sqrt(1 - up * up) * r * (0.62 + 0.25 * k(2)),
        c = [Math.cos(a) * flat, 0.12 + up * h * (0.68 + 0.2 * k(3)), Math.sin(a) * flat],
        e = r * size * (0.75 + 0.5 * k(4)),
        [turn, tilt] = [k(5) * 6.3, (k(6) - 0.5) * 1.8]
      const p = (g, v) => [c[0] + (Math.cos(turn) * g - Math.sin(turn) * Math.sin(tilt) * v) * e, Math.max(0, c[1] + Math.cos(tilt) * v * e), c[2] + (Math.sin(turn) * g + Math.cos(turn) * Math.sin(tilt) * v) * e]
      s.leaves([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], tint(tone, 0.78 + 0.45 * up * k(7) + 0.1), 4 + (i % 2), level, undefined, [0, 0, 0])
    }
}
// An open tree: limbs that rise and spread from the fork, twigs, and loose leaves at
// their ends. fork: height where the trunk parts, wide: reach of the limbs, low: how high
// the lowest limb ends, as a share of the whole tree.
function tree(w, { x, z, h, r, fork, limbs, wide, bark = 0x43382f, leaf, many, size, sprigs = 2, low = 0.74, clump, seed }, levels) {
  const s = w.spot(x, z)
  s.solid({ w: 0.36, d: 0.36, h: 2.5, name: 'tree' })
  const { ALWAYS, MIDDLE } = levels,
    k = (n) => noise(seed * 13.7 + n * 1.31)
  const foot = [(k(1) - 0.5) * fork * 0.12, fork, (k(2) - 0.5) * fork * 0.12]
  s.limb([0, -0.1, 0], foot, r * 1.25, r, { sides: 7, tone: bark })
  for (let i = 0; i < limbs; i++) {
    const a = (i * 2 * Math.PI) / limbs + k(3 + i) * 0.9,
      reach = wide * (0.55 + 0.45 * k(20 + i)),
      top = h * (low + (1 - low) * (low < 0.7 ? ((i * 3) % limbs) / (limbs - 1) : k(40 + i)))
    const on = (t, turn = 0, more = 0) => [foot[0] + Math.cos(a + turn) * (reach * t ** 0.8 + more), fork + (top - fork) * t, foot[2] + Math.sin(a + turn) * (reach * t ** 0.8 + more)]
    const [knee, elbow, tip] = [on(0.38, 0.12), on(0.7, -0.08), on(1)]
    s.limb(foot, knee, r * 0.62, r * 0.42, { tone: bark, level: i % 2 ? MIDDLE : ALWAYS })
    s.limb(knee, elbow, r * 0.42, r * 0.24, { sides: 4, tone: bark, level: MIDDLE })
    s.limb(elbow, tip, r * 0.24, r * 0.07, { sides: 4, tone: bark, level: MIDDLE })
    const ends = [tip]
    for (const [j, [from, t]] of [[knee, 0.62], [knee, 0.72], [elbow, 0.86], [elbow, 0.96]].entries()) {
      const end = on(t, (j % 2 ? 1 : -1) * (0.35 + 0.3 * k(60 + i * 5 + j)), wide * 0.18)
      s.limb(from, end, r * 0.2, r * 0.05, { sides: 3, tone: bark, level: levels.CAST })
      ends.push(end)
    }
    for (const [j, end] of ends.entries()) {
      const tips = Array.from({ length: sprigs }, (_, m) => {
        const e = (n) => noise(seed * 5.1 + i * 23 + j * 7 + m * 1.7 + n) - 0.5
        return [end[0] + e(1) * wide * 0.62, end[1] + (e(2) + 0.35) * h * 0.13, end[2] + e(3) * wide * 0.62]
      })
      for (const tip of tips) s.limb(end, tip, r * 0.08, r * 0.035, { sides: 3, tone: bark, level: levels.NEAR })
      loose(s, end, tips, { leaf, many, size, clump, seed: seed + i * 7 + j }, levels)
    }
  }
}
// Leaves sit along the twigs and dry seed heads at their very ends, none in the open air.
function loose(s, end, tips, { leaf, many, size, clump, seed }, { NEAR, CAST, FAR }) {
  for (const [n, big, level] of [[many, 1, NEAR], [Math.ceil(many / 3), 1.15, CAST], [Math.ceil(many / 6), clump ? 1.6 : 2.6, FAR]])
    for (let i = 0; i < n; i++) {
      const k = (j) => noise(seed * 3.7 + level * 17 + i * 5.3 + j * 0.9),
        tip = tips[i % tips.length],
        t = clump ? 1 : 0.1 + 0.95 * k(1),
        off = clump ? 0.1 : size * 3
      const c = end.map((v, j) => v + (tip[j] - v) * t + (k(8 + j) - 0.5) * off)
      const [turn, tilt, e] = [k(4) * 6.3, (k(5) - 0.5) * 2.4, size * big * (0.75 + 0.5 * k(6))]
      const p = (g, v) => [c[0] + (Math.cos(turn) * g - Math.sin(turn) * Math.sin(tilt) * v) * e, c[1] + Math.cos(tilt) * v * e, c[2] + (Math.sin(turn) * g + Math.cos(turn) * Math.sin(tilt) * v) * e]
      s.leaves([p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], leaf[Math.floor(k(7) * 2.99)], clump || level === FAR ? 4 + (i % 2) : 'twigs', level, undefined, [end[0], end[1] - 2, end[2]])
    }
}

const parts = { stairWall, streetWall, gallery, arches, sideWall, sheets, yard, guard, hutWall, schoolWall, schoolEnd, garden }
