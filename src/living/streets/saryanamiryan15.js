// Amiryan Street 15: the high block of the early 1980s over the shops at Mashtots Avenue.
// Red-brown tuff in upright strips, and round every outer corner a pale concrete balcony
// on each floor, carried by beams whose ends stick out. In the notch between the two
// halves climbs a narrow shaft of bay windows. Everybody closed his balcony differently.
//
// Seen in the photo "Building on Amiryan street, Yerevan.jpg" by Armineaghayan, February
// 2019, Wikimedia Commons, CC BY-SA 4.0. It shows both sides towards the crossing. Guess:
// the two short walls at the outer ends, and which balconies are closed today.
import { noise } from '../kit.js'

const house = 173301841
export const takes = [[house, 4, 5, 6, 7, 8, 9]]
export const places = [
  { name: 'Amiryan 15, south end', wall: [house, 4], right: 1 },
  { name: 'Amiryan 15, side of Mashtots Avenue', wall: [house, 5], left: 1, right: 2, stack: [3.6, 7.4] },
  { name: 'Amiryan 15, notch, left', wall: [house, 6], left: 2 },
  { name: 'Amiryan 15, notch, right', wall: [house, 7], right: 3, shaft: true },
  { name: 'Amiryan 15, side of Amiryan Street', wall: [house, 8], left: 3, right: 4, stack: [4.7, 9.1] },
  { name: 'Amiryan 15, north end', wall: [house, 9], left: 4 },
]

const brown = 0xb48c78
const pale = 0xdccdb4
const rim = 0xeae2d2
const beam = 0xa89c8c
const seam = 0x82685c
const wood = 0x6a3d2a
const first = 9.3 // floor of the lowest balcony, over the roof of the shops
const count = 14
const step = 3.03
const along = 2 // length of a corner balcony on each side
const out = 1.1

export function build(w, place, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    H = w.height,
    L = w.length,
    { left, right, stack, shaft } = place,
    from = left ? along : 0,
    to = right ? L - along : L
  w.stone({ tone: brown, kind: 'plaster', from, to })
  // The wall behind the balconies is painted light.
  for (const [a, b] of [left && [0, along], right && [L - along, L]].filter(Boolean)) {
    w.stone({ tone: brown, kind: 'plaster', from: a, to: b, top: first - 0.2 })
    w.stone({ tone: 0xc9bba6, kind: 'plaster', from: a, to: b, bottom: first - 0.2, top: H - 1 })
    w.stone({ tone: brown, kind: 'plaster', from: a, to: b, bottom: H - 1 })
  }
  w.box({ x: L / 2, y: H - 0.32, z: 0, w: L, h: 0.32, d: 0.14, tone: 0x8f8276, faces: 'flrtb' })
  for (let i = 0; i <= count; i++) {
    const y = first + i * step - 0.12
    if (y < H - 0.5) w.sheet((from + to) / 2, y, 0.02, to - from, 0.045, seam, MIDDLE)
  }
  // Joints between the upright strips of tuff.
  for (let x = from + 0.55; x < to - 0.3; x += 0.62) {
    if ((stack && x > stack[0] - 0.05 && x < stack[1] + 0.05) || (shaft && x < 1.4)) continue
    w.sheet(x, first - 1.2, 0.018, 0.028, H - first + 0.4, seam, NEAR)
  }
  for (let i = 0; i < count; i++) {
    const y = first + i * step
    for (const [corner, x] of [[left, along * 0.5], [right, L - along * 0.5]]) {
      if (!corner) continue
      w.window({ x, y: y + 0.12, w: 1.25, h: 2.05, panes: noise(corner * 7 + i) > 0.5 ? 'two' : 'vent', frame: noise(corner * 3 + i * 5) > 0.45 ? 'white' : wood, sill: null, depth: 0.12, seed: i + corner * 20 })
    }
    if (right) balcony(w, kit, L, y, i, right)
    if (stack) bay(w, kit, stack, y, i)
    if (shaft) notch(w, kit, y, i)
  }
  if (stack || shaft) billboard(w, kit)
}

// A balcony that runs round the outer corner at the right end of a wall.
function balcony(w, kit, L, y, i, corner) {
  const { MIDDLE, NEAR } = kit.levels,
    n = noise(corner * 23.7 + i * 4.9),
    lo = y - 0.22,
    hi = y + 1.02,
    line = [[L - along, 0], [L - along, out], [L + out, out], [L + out, -along], [L, -along]],
    tone = n > 0.8 ? 0xd3c3a6 : n < 0.15 ? 0xc9bda9 : pale
  for (let k = 1; k < line.length; k++) {
    const [a, b] = [line[k - 1], line[k]]
    w.quad([[a[0], lo, a[1]], [b[0], lo, b[1]], [b[0], hi, b[1]], [a[0], hi, a[1]]], tone, { kind: 'plaster' })
  }
  // Rim, whitewashed on some floors, and the ceiling of the balcony below.
  const edge = n > 0.55 ? rim : 0xc2b39b
  w.box({ x: L + (out - along) / 2, y: hi, z: out - 0.14, w: along + out, h: 0.07, d: 0.16, tone: edge, faces: 'fktlr', level: MIDDLE })
  w.box({ x: L + out - 0.06, y: hi, z: -along, w: 0.16, h: 0.07, d: along + out - 0.14, tone: edge, faces: 'lrtk', level: MIDDLE })
  const under = [0xb7a88f, 0xa9b8a8, 0xc7a77e, 0xa3978a, 0xb98a72][Math.floor(noise(corner * 5 + i * 2.3) * 4.99)]
  w.quad([[L - along, lo, 0], [L + out, lo, 0], [L + out, lo, out], [L - along, lo, out]], under, { shade: 0.8 })
  w.quad([[L, lo, -along], [L + out, lo, -along], [L + out, lo, 0], [L, lo, 0]], under, { shade: 0.8 })
  // Two beams on each side with their ends in the open.
  const reach = out + 0.3,
    m = along * 0.42
  w.box({ x: L - m, y: lo - 0.3, z: 0, w: 0.26, h: 0.3, d: reach, tone: beam, faces: 'flrbt', level: MIDDLE })
  w.box({ x: L + reach / 2, y: lo - 0.3, z: -m - 0.13, w: reach, h: 0.3, d: 0.26, tone: beam, faces: 'fkrbt', level: MIDDLE })
  w.box({ x: L - m, y: lo - 0.02, z: out + 0.02, w: 0.26, h: 0.42, d: 0.28, tone: beam, faces: 'flrt', level: MIDDLE })
  w.box({ x: L + out + 0.16, y: lo - 0.02, z: -m - 0.13, w: 0.28, h: 0.42, d: 0.26, tone: beam, faces: 'fkrt', level: MIDDLE })
  if (i < 4) {
    // Stone cups for flowers on the lowest beams.
    w.post({ x: L - m, y: lo + 0.4, z: out + 0.16, r: 0.06, top: 0.2, h: 0.2, sides: 6, tone: 0xb9ac99, level: NEAR })
    w.post({ x: L + out + 0.16, y: lo + 0.4, z: -m, r: 0.06, top: 0.2, h: 0.2, sides: 6, tone: 0xb9ac99, level: NEAR })
  }
  if (n < 0.17 || (corner === 3 && !i)) {
    // Closed with windows of its own.
    const colour = i % 2 ? 'white' : wood,
      h = step - 1.62,
      v = hi + 0.07,
      wide = along + out
    w.glass(L + (out - along) / 2, v, out - 0.06, wide, h, { goods: 'home', depth: 3 })
    w.glass(L + out - 0.06, v, (out - along) / 2, wide, h, { goods: 'home', depth: 3, side: -1 })
    w.box({ x: L + (out - along) / 2, y: v + h, z: 0, w: wide + 0.1, h: 0.07, d: out + 0.06, tone: 0x5d4a40, faces: 'flrtb', level: MIDDLE })
    w.box({ x: L + out / 2 + 0.03, y: v + h, z: -along, w: out + 0.06, h: 0.07, d: along, tone: 0x5d4a40, faces: 'krtb', level: MIDDLE })
    for (let k = 0; k <= 4; k++) {
      const u = (k / 4) * (wide - 0.07) + 0.035
      w.sheet(L - along + u, v, out - 0.04, 0.07, h, colour, MIDDLE)
      w.box({ x: L + out - 0.05, y: v, z: out - u - 0.035, w: 0.02, h, d: 0.07, tone: colour, faces: 'r', level: MIDDLE })
    }
  } else if (n > 0.9) w.box({ x: L - 0.4, y: hi - 0.55, z: out + 0.02, w: 0.7, h: 0.75, d: 0.02, tone: [0xb6473c, 0x5d7ba0, 0xe5dfd2][i % 3], kind: 'cloth', faces: 'fk', level: NEAR })
}

// The stack in the middle of a side: one half closed, the other an open balcony.
function bay(w, kit, [l, r], y, i) {
  const { MIDDLE, NEAR } = kit.levels,
    m = l + (r - l) * 0.52,
    n = noise(i * 6.1 + w.length),
    lo = y - 0.22,
    hi = y + 1.02,
    deep = 0.95,
    x = (l + r) / 2,
    h = step - 1.24
  w.box({ x, y: lo, z: 0, w: r - l, h: hi - lo, d: deep, tone: n > 0.7 ? 0xcfc0a5 : pale, kind: 'plaster', faces: 'flrb' })
  w.sheet(x, hi - 0.02, deep + 0.02, r - l, 0.07, n > 0.5 ? rim : 0xc2b39b, MIDDLE)
  // The closed half.
  const colour = n > 0.62 ? wood : 'white'
  w.glass((l + m) / 2 + 0.2, hi, deep - 0.04, m - l - 0.4, h, { goods: 'home', depth: 3 })
  w.box({ x: l + 0.2, y: hi, z: 0, w: 0.4, h, d: deep, tone: i % 3 ? 0x98807b : pale, kind: 'plaster', faces: 'fl' })
  w.box({ x: m + 0.04, y: hi, z: 0, w: 0.08, h, d: deep, tone: 0xc4b7a2, faces: 'fr' })
  for (let k = 0; k < 4; k++) w.sheet(l + 0.44 + (k / 3) * (m - l - 0.48), hi, deep - 0.02, 0.07, h, colour, MIDDLE)
  // The open half with its door, or closed as well.
  if (n < 0.35) {
    w.glass((m + r) / 2, hi, deep - 0.05, r - m, h, { goods: 'home', depth: 3 })
    w.glass(r, hi, deep / 2, deep, h, { goods: 'home', depth: 3, side: -1 })
    for (let k = 0; k < 4; k++) w.sheet(m + 0.12 + (k / 3) * (r - m - 0.16), hi, deep - 0.03, 0.06, h, 'white', MIDDLE)
  } else w.window({ x: (m + r) / 2, y: y + 0.12, w: 1.3, h: 2.05, panes: 'two', frame: 'white', sill: null, depth: 0.12, seed: i })
  w.box({ x: m + 0.35, y: lo - 0.28, z: deep - 0.3, w: 0.28, h: 0.72, d: 0.62, tone: beam, faces: 'flrbt', level: MIDDLE })
  w.box({ x: m + 1.05, y: lo + 0.18, z: deep, w: 0.9, h: 0.16, d: 0.02, tone: 0x5f564d, faces: 'f', level: NEAR })
}

// Bay windows in the inner corner of the notch.
function notch(w, kit, y, i) {
  const { MIDDLE } = kit.levels,
    s = 1.35,
    lo = y - 0.45,
    hi = y + 0.95,
    h = step - 1.4,
    open = noise(i * 3.3) > 0.72,
    colour = noise(i * 8.7) > 0.5 ? wood : 'white'
  w.box({ x: s / 2, y: lo, z: 0, w: s, h: hi - lo, d: s, tone: i % 4 === 2 ? 0xc2b49b : 0xcfc0a8, kind: 'plaster', faces: 'fr' })
  w.quad([[0, lo, 0], [s, lo, 0], [s, lo, s], [0, lo, s]], 0x93a596, { shade: 0.8, level: MIDDLE })
  if (open) {
    w.box({ x: s / 2, y: hi, z: 0, w: s - 0.5, h, d: s - 0.5, tone: 0x5b4c43, faces: 'fr' })
    return
  }
  w.glass(s / 2, hi, s - 0.03, s, h, { goods: 'home', depth: 3 })
  w.glass(s - 0.03, hi, s / 2, s, h, { goods: 'home', depth: 3, side: -1 })
  for (const u of [0.04, s / 2, s - 0.04]) {
    w.sheet(u, hi, s - 0.01, 0.07, h, colour, MIDDLE)
    w.box({ x: s - 0.02, y: hi, z: u - 0.035, w: 0.02, h, d: 0.07, tone: colour, faces: 'r', level: MIDDLE })
  }
}

// The iron frame along the edge of the roof. Its letters are gone.
function billboard(w, kit) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    L = w.length,
    n = Math.round(L / 1.9),
    o = { tone: 0x5b3a36, kind: 'metal', level: MIDDLE }
  for (const v of [0.35, 1.45]) w.box({ x: L / 2, y: H + v, z: -0.35, w: L - 0.2, h: 0.06, d: 0.06, ...o, faces: 'fkt' })
  for (let i = 0; i <= n; i++) {
    const x = 0.1 + (i / n) * (L - 0.2)
    w.box({ x, y: H - 0.1, z: -0.35, w: 0.05, h: 1.6, d: 0.05, ...o, faces: 'flrk' })
    if (i) w.limb([x - (L - 0.2) / n, H + 0.38, -0.32], [x, H + 1.45, -0.32], 0.022, 0.022, { sides: 3, ...o })
  }
}
