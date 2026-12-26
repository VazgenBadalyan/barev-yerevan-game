import { Color } from 'three'
import { glazing } from './types/sovietParts.js'

// Some hand made fronts leave a black board where the photo showed something in deep
// shade: an open loggia, a garage, the way into a yard. In the sun of the game a black
// board is a hole in the house. This looks for such boards after the drawing is done
// and puts there what belongs to that place: glass or a wall with a window behind an
// open loggia, a gate of sheet steel, a door, a barred window.
const dark = 0.03
const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b
const stir = (n) => {
  n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d)
  n = Math.imul(n ^ (n >>> 12), 0x297a2d39)
  return (n ^ (n >>> 15)) >>> 0
}
const steel = [0x4f6157, 0x66564b, 0x74787a, 0x7c4a3e, 0x4b6076, 0x8d897c, 0x5d6b52],
  boards = [0x7a5238, 0x694632, 0x85674c]
// Black on purpose, as on the photos: the black cafe at Buzand 34, the open book stall
// and the open fronts of the car service.
const meant = new Set([1063692910, 1193176060])
const near = new Color(),
  far = new Color()

const share = (d, o) => Math.max(0, Math.min(d.r, o.r) - Math.max(d.l, o.l)) * Math.max(0, Math.min(d.hi, o.hi) - Math.max(d.lo, o.lo))
// Which boards are bare. "flats" is every upright panel of the wall, from frontDress.js.
export function gapsOf(f, house, wall, flats, boxes) {
  const { colors } = f.b.writer,
    found = []
  if (meant.has(house.id)) return found
  for (const d of flats) {
    if (d === wall || d.kind !== 21 || d.gone) continue
    const w = d.r - d.l,
      h = d.hi - d.lo
    if (w < 0.9 || h < 1 || w * h < 1.4 || d.z > 0.5) continue
    const i = d.n * 3
    if (luma(colors[i], colors[i + 1], colors[i + 2]) > dark) continue
    // How much of it lies behind something else, and whether that is a row of bars.
    let over = 0,
      bars = 0
    for (const o of flats) {
      if (o === d || o.z <= d.z + 0.002 || o.l >= d.r || o.r <= d.l || o.lo >= d.hi || o.hi <= d.lo) continue
      if (o.r - o.l < 0.13) bars += o.hi - o.lo > 0.5 * h ? 1 : 0
      else if (o.hi - o.lo > 0.2) over += share(d, o)
    }
    for (const o of boxes) {
      if (o.z <= d.z) continue
      const q = { l: o.x - o.w / 2, r: o.x + o.w / 2, lo: o.y - o.h / 2, hi: o.y + o.h / 2 }
      if (q.l >= d.r || q.r <= d.l || q.lo >= d.hi || q.hi <= d.lo) continue
      if (o.w < 0.13) bars += o.h > 0.5 * h ? 1 : 0
      else if (o.h > 0.2 && o.z < 0.6) over += share(d, q)
    }
    if (over > 0.3 * w * h) continue
    d.barred = bars > 4
    found.push(d)
  }
  return found
}

function paint(f, o, low, high) {
  const { colors } = f.b.writer
  for (let j = 0; j < 4; j++) {
    const c = j > 1 ? high : low,
      i = (o.n + j) * 3
    colors[i] = c.r
    colors[i + 1] = c.g
    colors[i + 2] = c.b
  }
}
// Fills them. True if something new was drawn and the wall has to be read again.
export function fillGaps(f, house, base, flats, bent, boxes) {
  const gaps = gapsOf(f, house, flats[0], flats, boxes)
  for (const d of gaps) {
    const x = (d.l + d.r) / 2,
      w = d.r - d.l,
      h = d.hi - d.lo,
      z = d.z + 0.013,
      foot = house.grade ? house.grade(x) : base.lo + 0.7,
      up = d.lo - foot
    const seed = stir((house.id | 0) + Math.round(x * 7) * 131 + Math.round(d.lo * 3) * 7919)
    if (d.barred && up < 1.5) {
      // One looks through the bars into a passage, and it gets darker towards its vault.
      near.setHex(0x8b8076)
      far.setHex(0x4d4640)
      paint(f, d, near, far)
      continue
    }
    if (up > 2.1) loggia(f, base, d, seed, z)
    else if (up > 0.45 || h < 1.8) {
      const n = Math.max(1, Math.round(w / 2.6))
      for (let i = 0; i < n; i++) f.panel(d.l + (w * (i + 0.5)) / n, d.lo + 0.03, d.hi - 0.03, z, w / n - 0.12, 0xdedbd2, up < 1.6 ? 56 : 48)
      near.setHex(base.tint).multiplyScalar(0.8)
      paint(f, d, near, near)
    } else if (w > 2.05) {
      const colour = steel[seed % steel.length]
      // A garage has a gate of its height. Above a high one stands old steel glazing.
      const top = h > 3.3 ? Math.min(d.hi - 0.75, Math.max(foot + 2.6, d.lo + 2.5)) : d.hi - 0.04
      f.panel(x, d.lo, top, z, w - 0.1, colour, 42, 0.86)
      f.panel(x, d.lo, top, z + 0.012, 0.05, 0x35373a, 21)
      if (w > 4.6) for (const s of [-0.25, 0.25]) f.panel(x + s * w, d.lo, top, z + 0.012, 0.04, 0x35373a, 21)
      if (top < d.hi - 0.4) f.panel(x, top + 0.1, d.hi - 0.04, z, w - 0.1, 0x6d6a63, 52)
      near.setHex(0x595c5b)
      paint(f, d, near, near)
      // The dark half round over it is the head of the same gate.
      const { colors } = f.b.writer
      near.setHex(colour).multiplyScalar(0.72)
      for (const o of bent) {
        const i = o.n * 3
        if (o.kind === 21 && o.l > d.l - 0.1 && o.r < d.r + 0.1 && o.lo > d.hi - 0.6 && o.hi < d.hi + w * 0.8 && Math.abs(o.z - d.z) < 0.1 && luma(colors[i], colors[i + 1], colors[i + 2]) < dark) paint(f, o, near, near)
      }
    } else {
      const wood = seed % 3 === 0,
        top = h > 2.65 ? d.lo + 2.2 : d.hi - 0.05
      f.panel(x, d.lo, top, z, w - 0.12, wood ? boards[seed % 3] : steel[(seed >>> 5) % steel.length], wood ? 43 : 21, 0.9)
      f.panel(x + w * 0.3, d.lo + 0.95, d.lo + 1.2, z + 0.03, 0.05, 0xc9c5b8, 21)
      if (top < d.hi - 0.35) f.panel(x, top + 0.08, d.hi - 0.05, z, w - 0.12, 0xd9d4c8, 48)
      near.setHex(0x6b655d)
      paint(f, d, near, near)
    }
  }
  return gaps.length > 0
}
// High up it is a loggia. Two of three families have closed theirs with glass, behind
// the others one sees the wall of the room in the shade, its window and the door.
function loggia(f, base, d, seed, z) {
  const w = d.r - d.l,
    h = d.hi - d.lo,
    n = Math.max(1, Math.round(w / (w < 4.6 ? 4.6 : 3.1))),
    span = w / n,
    chest = h > 2.35 ? 0.92 : 0
  near.setHex(base.tint).multiplyScalar(0.62)
  far.setHex(base.tint).multiplyScalar(0.26)
  paint(f, d, near, far)
  for (let i = 0; i < n; i++) {
    const x = d.l + span * (i + 0.5),
      s = stir(seed + i * 977)
    if (n > 1 && i) f.panel(d.l + span * i, d.lo, d.hi, z + 0.02, 0.17, base.tint, 32, 0.9)
    if (s % 8 < 5) {
      if (chest) f.panel(x, d.lo, d.lo + chest, z, span - 0.17, s & 64 ? 0xb9b4a6 : base.tint, s & 64 ? 42 : 36, 0.95)
      glazing(f, x, d.lo + chest, d.hi - 0.03, z, span - 0.17, s >>> 3)
      continue
    }
    const wide = Math.min(1.5, span * 0.42),
      side = s & 8 ? 1 : -1
    f.panel(x + side * span * 0.18, d.lo + (chest ? 0.85 : 0.12), d.hi - 0.42, z, wide, 0xecebe6, 48)
    if (span > 2.5) f.panel(x - side * span * 0.24, d.lo + 0.02, d.hi - 0.42, z, 0.78, 0xecebe6, 48)
    if (chest) f.panel(x, d.lo, d.lo + chest, z + 0.05, span - 0.17, s & 32 ? 0xa3a69f : base.tint, s & 32 ? 42 : 36, 0.95)
  }
}
