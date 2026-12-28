// Pushkin 56, a house of two high floors in dark stone at the corner of Parpetsi Street,
// long the seat of the pharmacies of the city: fluted pillars, pink plaster under the
// windows, a red metal roof with little gabled windows.
//
// Drawn after three photos by XenonX88 of September 2013 (Commons, "Դեղատների գլխավոր
// վարչության շենքը 1.JPG" to "3.JPG", CC BY-SA 3.0). They show the side to Parpetsi
// Street. Its length on the map gave the measure: widths and heights are right to about
// 0.15 m. The pharmacy on the Pushkin side stands on the open map.
// Guess: how the bays follow each other on the longer Pushkin side, which the photos
// show only from the end, and that nothing was repainted since.
import { noise } from '../kit.js'

const house = 82681426
export const takes = [[house, 0, 1]]
export const places = [
  { name: 'Pushkin 56, side to Parpetsi Street', wall: [house, 1], part: 'side' },
  { name: 'Pushkin 56, front, left half', wall: [house, 0], part: 0 },
  { name: 'Pushkin 56, front, right half', wall: [house, 0], part: 1 },
]

const stone = 0x6a6863 // grey that is nearly black in the shade
const light = 0x7b7974 // frames and mouldings
const deep = 0x4d4b48 // flutes, foot
const pink = 0x99716c
const red = 0x8f4745 // roof and rain pipes
const foot = 0.87 // upper edge of the basalt
const top = 10.6
const edge = 0.96 // axis of the pillars at the corners
const pair = 5.72 // two windows between two pillars

export function build(w, { part }, kit) {
  if (part === 'side') {
    // Two windows, the door, two windows.
    const door = w.length - 2 * (edge + pair)
    front(w, 0, w.length, [edge, edge + pair, edge + pair + door, w.length - edge], ['pair', 'door', 'pair'], kit)
    // The brass plate of the office beside the door.
    w.box({ x: edge + pair + 0.62, y: 2.35, w: 0.42, h: 0.3, d: 0.05, tone: 'brass', kind: 'metal', faces: 'flrt', level: kit.levels.MIDDLE })
    roof(w, [4.95, w.length / 2, w.length - 4.95], 0, w.length, [1, 1], kit)
    return
  }
  // Pushkin Street: two windows and then one, again and again. The pharmacy has the bay
  // in the middle.
  const one = (w.length - 2 * edge - 4 * pair) / 3,
    a = edge + pair,
    b = a + one,
    c = b + pair,
    [d, e, f] = [c, b, a].map((x) => w.length - x)
  if (part) {
    front(w, d, w.length, [d, e, f, w.length - edge], ['pair', 'single', 'pair'], kit)
    roof(w, [(d + e) / 2, (e + f) / 2, f + pair / 2], d, w.length, [0, 1], kit)
  } else {
    front(w, 0, d, [edge, a, b, c, d], ['pair', 'single', 'pair', 'door'], kit, 'pharmacy')
    roof(w, [a - pair / 2, (a + b) / 2, (b + c) / 2, (c + d) / 2], 0, d, [1, 0], kit)
    shop(w, (c + d) / 2, kit)
  }
}

function front(w, from, to, axes, bays, kit, goods = 'office') {
  const { MIDDLE, NEAR } = kit.levels
  const l = to - from,
    x = (from + to) / 2
  w.stone({ tone: stone, course: 0.55, from, to, top })
  w.plinth({ tone: deep, kind: 'rough', course: 0.3, top: foot, out: 0.13, from, to })
  // Entablature: a low step, teeth, two broad mouldings.
  w.box({ x, y: 9.5, w: l, h: 0.34, d: 0.13, tone: light, faces: 'flrb', level: MIDDLE })
  w.box({ x, y: 9.84, w: l, h: 0.3, d: 0.3, tone: stone, faces: 'flrb' })
  w.box({ x, y: 10.14, w: l + 0.02, h: 0.18, d: 0.52, tone: light, faces: 'flrb' })
  w.box({ x, y: 10.32, w: l + 0.02, h: 0.3, d: 0.68, tone: stone, faces: 'flrtb' })
  const teeth = Math.round(l / 0.24)
  for (let i = 0; i < teeth; i++) w.box({ x: from + ((i + 0.5) * l) / teeth, y: 9.72, z: 0.13, w: 0.11, h: 0.12, d: 0.09, tone: light, faces: 'frb', level: NEAR })
  for (const u of axes) if (u !== from) pillar(w, u, kit)
  for (const [i, kind] of bays.entries()) {
    const [a, b] = [axes[i], axes[i + 1]],
      m = (a + b) / 2,
      [l0, r0] = [a + 0.42, b - 0.42]
    // Pink plaster in the two belts under the windows.
    w.sheet((l0 + r0) / 2, 5.52, 0.018, r0 - l0, 0.8, pink, undefined, 'plaster')
    if (kind === 'pair') {
      w.sheet(m, foot, 0.018, r0 - l0, 0.52, pink, undefined, 'plaster')
      axis(w, m - 1.35, a + 1, kit)
      axis(w, m + 1.35, a + 2, kit)
      spout(w, m, kit)
    } else if (kind === 'single') {
      w.sheet(m, foot, 0.018, r0 - l0, 0.52, pink, undefined, 'plaster')
      axis(w, m, a + 3, kit)
    } else if (kind === 'door') {
      above(w, m, 1, kit)
      w.door({ x: m, w: 1.5, h: 2.55, y: 0.1, fanlight: 1.62, style: 'glass', leaves: 2, frame: 'white', goods })
      lintel(w, m, kit)
    }
  }
}
// A fluted pillar over both floors with foot, belt and head.
function pillar(w, x, { MIDDLE, NEAR }) {
  w.box({ x, y: foot, w: 0.98, h: 0.3, d: 0.24, tone: light, faces: 'flrt', level: MIDDLE })
  for (const [y, h] of [[foot, 4.65], [6.05, 3]]) {
    w.box({ x, y, w: 0.76, h, d: 0.13, tone: stone, faces: 'flrt' })
    for (const s of [-0.27, -0.135, 0, 0.135, 0.27]) w.sheet(x + s, y + (y > 2 ? 0.1 : 0.4), 0.15, 0.055, h - (y > 2 ? 0.2 : 0.55), deep, NEAR)
  }
  w.box({ x, y: 9.05, w: 0.9, h: 0.14, d: 0.2, tone: light, faces: 'flrb', level: MIDDLE })
  w.box({ x, y: 9.19, w: 0.8, h: 0.2, d: 0.15, tone: stone, faces: 'flr', level: MIDDLE })
  w.box({ x, y: 9.39, w: 1, h: 0.2, d: 0.24, tone: light, faces: 'flrtb' })
}
// By day most panes are dark, some have curtains at their sides, a few a net curtain.
// The seed decides, see the glass in materials.js.
function pane(w, { seed = 0, ...o }) {
  const kind = noise(seed * 1.7 + o.x * 0.9),
    [from, to] = kind < 0.52 ? [0.88, 0.99] : kind < 0.84 ? [0.4, 0.7] : [0.02, 0.36]
  let k = 0
  for (; k < 200; k++) {
    const q = noise(w.seed + o.x * 3.1 + o.y * 17.3 + seed + k),
      hung = (q * 3.7) % 1
    if (q > 0.02 && q < 0.97 && hung > from && hung < to) break
  }
  w.window({ ...o, seed: seed + k })
}
const frames = ['white', 'white', 'white', 0x5b4a40]
// The window of the upper floor on its sill.
function above(w, x, n, { MIDDLE }) {
  pane(w, { x, y: 6.5, w: 1.4, h: 2.42, panes: 'cross', frame: frames[Math.floor(noise(n * 3.7) * 4)], sill: null, surround: light, seed: n, depth: 0.22 })
  sill(w, x, 6.33, { MIDDLE })
}
function sill(w, x, y, { MIDDLE }) {
  w.box({ x, y, w: 2.3, h: 0.15, d: 0.2, tone: light, faces: 'flrtb', level: MIDDLE })
  for (const s of [-1, 1]) w.box({ x: x + s * 1, y: y - 0.17, w: 0.18, h: 0.17, d: 0.13, tone: light, faces: 'flrb', level: MIDDLE })
}
// The straight stone roof over an opening of the lower floor.
function lintel(w, x, { MIDDLE }, wide = 2.5) {
  w.box({ x, y: 5.06, w: wide - 0.25, h: 0.17, d: 0.14, tone: stone, faces: 'flrb', level: MIDDLE })
  w.box({ x, y: 5.23, w: wide, h: 0.25, d: 0.3, tone: light, faces: 'flrtb' })
}
function axis(w, x, n, kit) {
  above(w, x, n, kit)
  pane(w, { x, y: 1.56, w: 1.4, h: 2.84, panes: 'cross', sill: null, surround: light, seed: n + 11, depth: 0.22 })
  sill(w, x, 1.39, kit)
  lintel(w, x, kit)
  // White bars before the lower windows.
  for (let i = 1; i < 7; i++) w.box({ x: x - 0.7 + (i * 1.4) / 7, y: 1.6, z: -0.09, w: 0.02, h: 2.76, d: 0.02, tone: 0xd9d4c8, faces: 'fr', level: kit.levels.NEAR })
  if (noise(n * 5.3) > 0.72) w.aircon({ x: x - 0.35, y: 6.5 })
}
// A broad red rain pipe under a funnel at the edge of the roof.
function spout(w, x, { MIDDLE }) {
  w.post({ x, y: 0.55, z: 0.13, r: 0.085, h: 8.95, tone: red, sides: 6, kind: 'metal' })
  w.post({ x, y: 9.5, z: 0.13, r: 0.085, top: 0.12, h: 0.3, tone: red, sides: 6, kind: 'metal', level: MIDDLE })
  w.limb([x, 9.75, 0.15], [x, 10.3, 0.62], 0.11, 0.14, { tone: red, kind: 'metal', sides: 6, level: MIDDLE })
  w.box({ x, y: 10.28, z: 0.48, w: 0.42, h: 0.42, d: 0.32, tone: red, kind: 'metal', faces: 'flrtb', level: MIDDLE })
  w.limb([x, 0.6, 0.13], [x, 0.42, 0.34], 0.085, 0.095, { tone: red, kind: 'metal', sides: 6, level: MIDDLE })
}
function shop(w, x, { levels: { MIDDLE } }) {
  w.sign({ x, y: 4.52, z: 0.03, w: 2.3, h: 0.5, text: 'ԴԵՂԱՏՈՒՆ', style: 'letters', fg: '#d8f0da', lit: true })
  w.sign({ x: x + 1.05, y: 2.9, w: 0.7, h: 0.7, text: '+', style: 'hanging', bg: 0x2f7a4a, fg: '#ffffff', lit: true })
  w.sheet(x, 4.45, 0.02, 2.5, 0.62, 0x2f6a45, MIDDLE)
  // Its name on the map
  w.sign({ x: x - 1.15, y: 2.3, w: 0.62, h: 0.3, text: 'Arpharmacia Pharmacy', style: 'board', bg: 0x2f6a45, fg: '#f1f6ee' })
}

// The red roof with its windows: steep up from the edge of the cornice, then nearly flat.
// turn: whether it goes round the corner at the left and at the right end.
function roof(w, list, from, to, turn, { levels: { MIDDLE, NEAR } }) {
  if (w.kit.pen.dry) return
  const edge = 0.62, // the gutter
    lo = top + 0.03,
    hi = top + 1.72,
    back = -1.15
  const at = (z, y) => {
    // Round a corner the slope comes in from both sides alike.
    return [
      [from - (turn[0] ? z : 0), y, z],
      [to + (turn[1] ? z : 0), y, z],
    ]
  }
  const o = { kind: 'metal' }
  const strip = (p, q, tone = red) => w.quad([p[0], p[1], q[1], q[0]], tone, o)
  strip(at(edge, lo), at(edge, lo + 0.07))
  strip(at(edge, lo + 0.07), at(back, hi))
  strip(at(back, hi), at(back - 2.6, hi + 0.1))
  // Behind it the roof of the map lies lower.
  strip(at(back - 2.6, hi + 0.1), at(back - 2.62, top - 0.3), 0x6d3432)
  const n = Math.round((to - from) / 0.75),
    slope = (hi - lo - 0.07) / (edge - back)
  for (let i = 1; i < n; i++) {
    const u = from + (i * (to - from)) / n,
      // The seams at a corner end where the slope turns.
      room = Math.min(turn[0] ? u - from + edge : 9, turn[1] ? to - u + edge : 9, edge - back),
      z = edge - room,
      y = lo + 0.07 + room * slope
    w.quad([[u - 0.03, lo + 0.09, edge], [u + 0.03, lo + 0.09, edge], [u + 0.03, y + 0.02, z], [u - 0.03, y + 0.02, z]], 0x743836, { ...o, level: NEAR })
  }
  for (const x of list) {
    const z = 0.28,
      y = top + 0.32,
      h = 0.98,
      r = 0.6
    w.box({ x, y, z: -1.5, w: r * 2, h, d: 1.5 + z, tone: red, kind: 'metal', faces: 'flr' })
    w.quad([[x - r, y + h, z], [x + r, y + h, z], [x, y + h + 0.28, z], [x, y + h + 0.28, z]], red, o)
    for (const s of [-1, 1]) {
      const [l, m] = [[x + s * (r + 0.1), y + h - 0.02], [x, y + h + 0.32]]
      const q = [[l[0], l[1], z + 0.1], [m[0], m[1], z + 0.1], [m[0], m[1], -1.9], [l[0], l[1], -1.9]]
      w.quad(s > 0 ? q : [q[1], q[0], q[3], q[2]], 0x7d3d3b, o)
    }
    w.glass(x, y + 0.08, z + 0.012, 0.84, 0.82, { goods: 'home', depth: 3.4, seed: Math.round(x * 7) })
    for (const s of [-1, 0, 1]) w.sheet(x + s * 0.39, y + 0.08, z + 0.03, 0.07, 0.82, 0xd8d2c4, MIDDLE)
    for (const v of [0.08, 0.84]) w.sheet(x, y + v, z + 0.03, 0.84, 0.07, 0xd8d2c4, MIDDLE)
  }
}
