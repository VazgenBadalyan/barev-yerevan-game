// Saryan Street 10 and 16, the two tuff houses on both sides of Pushkin Street, and the
// red iron gate between 10 and 12.
//
// No. 16, seen in the photo "Balade du musée Sarian (Erevan) jusqu'à la rue Amiryan - 5.JPG"
// by Benoît Prieur, May 2018, Wikimedia Commons, CC0. It was taken in the street before
// No. 12 and shows the end wall and the first 25 m of the street front: mauve tuff in
// blocks of many tones, no two balconies alike, rain pipes with funnels, a row of blocks
// under the eaves, a corner part that stands a little forward. Guess: the same bays go on
// to the far end, and the ground floor, which a tent and a fire engine hide. Left out: the
// purple advertising mast at the corner, it may be gone by now.
//
// No. 10, seen in the photo "10-12 Saryan St, Yerevan gate.jpg" by Dor Shabashewitz,
// September 2021, Wikimedia Commons, CC BY 4.0: the gate in its plaster wall under roof
// tiles, and beside it rose tuff on rough basalt with ivy. Guess: the rest of the front.
// On the map the gap between the houses is only 1 m, so the wall of the gate stands before
// the first 1.5 m of No. 10.
//
// The names of the shops are those of the map. Where it has none, the sign says what is sold.
import { noise } from '../kit.js'

const house = 217689342
const ten = 482805049
export const takes = [[house, 0, 5], [ten, 1]]
export const places = [
  { name: 'Saryan 16, end wall at Pushkin Street', wall: [house, 0], part: end },
  { name: 'Saryan 16, street front by the corner', wall: [house, 5], part: front, units: [0, 2] },
  { name: 'Saryan 16, street front, middle', wall: [house, 5], part: front, units: [2, 5] },
  { name: 'Saryan 16, street front, far end', wall: [house, 5], part: front, units: [5, 8] },
  { name: 'Saryan 10, street front', wall: [ten, 1], part: rose },
  { name: 'Red gate between Saryan 10 and 12', wall: [ten, 1], part: gate },
]
export function build(at, place, kit) {
  place.part(at, kit, place)
}

const mauve = 0xc4b0a9
const tones = [0xd7c5bb, 0xad9b9a, 0xcbb4ae, 0xa49390, 0xd2bcb2, 0xb8a6a2]
const edge = 0xbba9a3 // mouldings
const below = 0xb1a39e // ground floor
const brown = 0x5f4030
const course = 0.28
const floors = [4.45, 7.53, 10.61, 13.69]
const forward = 0.35 // so far the corner part stands out
const nose = 4.7 // its width
const pitch = (95.76 - nose) / 8 / 4

// Single blocks and pairs in another tone, except where there is an opening.
function patches(w, from, to, bottom, top, z, busy, colours = tones) {
  const { MIDDLE } = w.kit.levels
  for (let j = Math.ceil(bottom / course); j * course < top - 0.6; j += 3)
    for (let i = 0; from + i * 1.25 < to - 0.9; i++) {
      const n = (k) => noise(i * 7.3 + j * 13.1 + from * 3.7 + k * 5.9),
        l = from + i * 1.25 + n(1) * 0.6,
        r = Math.min(to - 0.02, l + 0.36 + n(2) * 0.5),
        y = (j + Math.floor(n(3) * 2.4)) * course,
        t = y + course * (n(4) > 0.62 ? 2 : 1)
      if (t > top || busy.some((b) => l < b[1] + 0.05 && r > b[0] - 0.05 && y < b[3] + 0.05 && t > b[2] - 0.1)) continue
      w.quad([[l, y, z], [r, y, z], [r, t, z], [l, t, z]], colours[Math.floor(n(5) * (colours.length - 0.01))], { kind: 'ashlar', course, level: MIDDLE })
    }
}
function opening(w, busy, o) {
  busy.push([o.x - o.w / 2, o.x + o.w / 2, o.y, o.y + o.h])
  w.window({ sill: edge, depth: 0.2, ...o })
}

// ---- Balconies, everybody has built his own ----
function balcony(w, kit, x, y, style, z = 0) {
  const { MIDDLE, NEAR } = kit.levels,
    wide = 2.45,
    out = 0.95,
    slab = 0xc3aea6
  if (style === 'round') {
    const p = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 7) * Math.PI
      return [x - Math.cos(a) * (wide / 2), z + Math.min(1, Math.sin(a) * 1.25) * out]
    })
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [p[i - 1], p[i]]
      w.quad([[a[0], y - 0.16, a[1]], [b[0], y - 0.16, b[1]], [b[0], y + 0.95, b[1]], [a[0], y + 0.95, a[1]]], 0xd2bdb4, { kind: 'plaster' })
      w.quad([[a[0], y - 0.16, z], [b[0], y - 0.16, z], [b[0], y - 0.16, b[1]], [a[0], y - 0.16, a[1]]], slab, { shade: 0.75 })
      w.quad([[a[0], y + 0.95, a[1]], [b[0], y + 0.95, b[1]], [b[0] * 0.94 + x * 0.06, y + 0.95, b[1] - 0.08], [a[0] * 0.94 + x * 0.06, y + 0.95, a[1] - 0.08]], 0xe0cec5, { level: MIDDLE })
    }
    return
  }
  w.box({ x, y: y - 0.16, z, w: wide, h: 0.16, d: out, tone: slab, faces: 'flrtb', kind: 'plaster' })
  if (style === 'stone') {
    // Heavy balustrade on two brackets.
    for (const s of [-0.85, 0.85]) w.box({ x: x + s, y: y - 0.56, z, w: 0.26, h: 0.4, d: out * 0.72, tone: slab, faces: 'flrb', level: MIDDLE })
    w.box({ x, y: y + 0.82, z: z + out - 0.2, w: wide, h: 0.14, d: 0.2, tone: 0xd8c4ba, faces: 'fktb' })
    for (const s of [-1, 1]) w.box({ x: x + s * (wide / 2 - 0.09), y: y + 0.82, z, w: 0.18, h: 0.14, d: out - 0.2, tone: 0xd8c4ba, faces: 'lrtb' })
    for (let i = 0; i <= 8; i++) w.box({ x: x + (i / 8 - 0.5) * (wide - 0.18), y, z: z + out - 0.17, w: 0.15, h: 0.82, d: 0.13, tone: 0xd2beb4, faces: 'flr', level: i % 8 ? MIDDLE : kit.levels.ALWAYS })
    for (const s of [-1, 1]) for (const v of [0.12, 0.42]) w.box({ x: x + s * (wide / 2 - 0.09), y, z: z + v, w: 0.13, h: 0.82, d: 0.13, tone: 0xd2beb4, faces: 'flr', level: MIDDLE })
    return
  }
  if (style === 'glazed') {
    w.box({ x, y, z, w: wide, h: 0.95, d: out, tone: 0xd9d6cf, faces: 'flr', kind: 'plaster' })
    w.glass(x, y + 0.95, z + out, wide, 1.45, { goods: 'home', depth: 3 })
    for (const s of [-1, 1]) w.glass(x + (s * wide) / 2, y + 0.95, z + out / 2, out, 1.45, { goods: 'home', depth: 3, side: -s })
    w.box({ x, y: y + 2.4, z, w: wide + 0.12, h: 0.1, d: out + 0.08, tone: 0x8b8d8c, faces: 'flrtb', kind: 'metal' })
    for (let i = 0; i <= 4; i++) w.sheet(x + (i / 4 - 0.5) * (wide - 0.06), y + 0.95, z + out + 0.02, 0.06, 1.45, 0xe8e6df, MIDDLE)
    w.sheet(x, y + 0.93, z + out + 0.025, wide, 0.07, 0xe8e6df, MIDDLE)
    return
  }
  if (style === 'iron') {
    const rail = 0x2b2826
    w.box({ x, y: y + 0.92, z: z + out - 0.06, w: wide, h: 0.05, d: 0.05, tone: rail, faces: 'fktb', kind: 'metal' })
    for (const s of [-1, 1]) w.box({ x: x + s * (wide / 2 - 0.03), y: y + 0.92, z, w: 0.05, h: 0.05, d: out - 0.06, tone: rail, faces: 'lrtb', kind: 'metal' })
    for (let i = 0; i <= 17; i++) w.box({ x: x + (i / 17 - 0.5) * (wide - 0.04), y, z: z + out - 0.05, w: 0.022, h: 0.92, d: 0.02, tone: rail, faces: 'f', level: NEAR })
    for (const s of [-1, 1]) for (let i = 1; i < 6; i++) w.box({ x: x + s * (wide / 2 - 0.03), y, z: z + (i / 6) * out - 0.05, w: 0.02, h: 0.92, d: 0.022, tone: rail, faces: s < 0 ? 'l' : 'r', level: NEAR })
    return
  }
  // Sheets of metal or boards on a frame.
  const colour = { grey: 0x9aa3a8, dark: 0x4a322b, white: 0xd6d2ca }[style]
  w.box({ x, y: y + 0.03, z: z + out - 0.05, w: wide - 0.02, h: 0.86, d: 0.04, tone: colour, faces: 'fk', kind: style === 'dark' ? 'wood' : 'metal' })
  for (const s of [-1, 1]) w.box({ x: x + s * (wide / 2 - 0.03), y: y + 0.03, z, w: 0.04, h: 0.86, d: out - 0.03, tone: colour, faces: 'lr', kind: style === 'dark' ? 'wood' : 'metal' })
  w.box({ x, y: y + 0.89, z: z + out - 0.08, w: wide + 0.04, h: 0.05, d: 0.09, tone: 0x6b6764, faces: 'fktb', kind: 'metal', level: MIDDLE })
  for (let i = 1; i < 9; i++) w.sheet(x + (i / 9 - 0.5) * wide, y + 0.03, z + out + 0.012, 0.025, 0.86, style === 'dark' ? 0x33231e : 0x7f888c, NEAR)
}
// The tin roof over a balcony of the top floor.
function tin(w, kit, x, y, z = 0) {
  const { MIDDLE } = kit.levels,
    [l, r] = [x - 1.4, x + 1.4]
  w.quad([[l, y, z + 1.25], [r, y, z + 1.25], [r, y + 0.28, z], [l, y + 0.28, z]], 0x5b5350, { kind: 'metal' })
  w.quad([[r, y - 0.04, z + 1.25], [l, y - 0.04, z + 1.25], [l, y + 0.24, z], [r, y + 0.24, z]], 0x4b4340, { shade: 0.8 })
  w.box({ x, y: y - 0.05, z: z + 1.22, w: 2.8, h: 0.07, d: 0.04, tone: 0x6d6562, faces: 'f', level: MIDDLE })
  for (const s of [-1, 1]) w.limb([x + s * 1.15, y - 1.25, z + 0.9], [x + s * 1.15, y + 0.02, z + 1.15], 0.02, 0.02, { sides: 3, tone: 0x4b4340, kind: 'metal', level: MIDDLE })
}
function eaves(w, kit, l, r, z = 0) {
  const { NEAR } = kit.levels,
    H = w.height,
    x = (l + r) / 2,
    n = Math.round((r - l) / 0.52)
  w.box({ x, y: H - 0.86, z, w: r - l, h: 0.16, d: 0.12, tone: edge, faces: 'flrb' })
  for (let i = 0; i < n; i++) w.box({ x: l + ((i + 0.5) * (r - l)) / n, y: H - 0.66, z, w: 0.25, h: 0.26, d: 0.36, tone: 0xad9b95, faces: 'flrb', level: NEAR })
  w.box({ x, y: H - 0.4, z, w: r - l, h: 0.3, d: 0.52, tone: edge, faces: 'flrtb' })
  w.box({ x, y: H - 0.1, z, w: r - l, h: 0.08, d: 0.6, tone: 0x5d504d, faces: 'flrtb', kind: 'metal' })
}
function rain(w, kit, x, z = 0) {
  const { MIDDLE } = kit.levels
  w.post({ x, y: 4.15, z: z + 0.12, r: 0.065, h: w.height - 5.7, sides: 5, tone: 0xb4b2ac, kind: 'metal', level: MIDDLE })
  w.post({ x, y: w.height - 1.55, z: z + 0.16, r: 0.07, top: 0.19, h: 0.4, sides: 5, tone: 0xa9a7a1, kind: 'metal', level: MIDDLE })
}

// ---- Shops ----
// d display, D wide display, | door. The widths fill the shop from left to right.
function shop(w, kit, { x, wide, plan, goods, text, style = 'board', bg = 'iron', fg = '#f4ecdc', font = 'plain', clad, kind = 'plaster', awning, stripe, frame = 'iron' }) {
  const l = x - wide / 2,
    size = { d: 1, D: 1.6, '|': 0.62 },
    sum = [...plan].reduce((s, c) => s + size[c], 0),
    one = (wide - 0.3) / sum
  w.stone({ tone: clad, kind, course: 0.4, from: l, to: l + wide, bottom: -0.2, top: 3.95, out: 0.07 })
  let u = l + 0.15
  for (const c of plan) {
    const W = one * size[c],
      m = u + W / 2
    if (c === '|') w.door({ x: m, w: Math.min(1.5, W - 0.24), h: 2.5, style: 'glass', frame, goods, fanlight: 0.45 })
    else w.display({ x: m, w: W - 0.22, y: 0.42, h: 2.5, goods, frame, bays: c === 'D' ? 2 : 1, sill: 'basalt' })
    u += W
  }
  w.sign({ x, y: 3.24, z: 0.09, w: Math.min(wide - 0.5, style === 'letters' ? 3.6 : wide - 0.4), h: 0.56, text, style, bg, fg, font })
  if (awning) w.awning({ x, y: 3.2, w: wide - 0.3, out: 1.25, drop: 0.5, tone: awning, stripe })
}

const mapped = [
  { x: 82.1, wide: 6.3, plan: 'd|D', goods: 'restaurant', text: 'Նավատ', style: 'letters', fg: '#e8c98a', font: 'serif', clad: 0x3f5a5c, frame: 'bronze' },
  { x: 54.92, wide: 7.9, plan: 'D|D', goods: 'bakery', text: 'Գրտնակ', bg: 0x7a3324, clad: 0xd9c7a6, frame: 'walnut', awning: 0x9a4a31, stripe: 0xe6d8bd },
  { x: 48.06, wide: 5.3, plan: 'D|', goods: 'salon', text: 'Curation', style: 'letters', fg: '#3d3b39', font: 'light', clad: 0xe2dcd2, frame: 'steel' },
  { x: 33.76, wide: 7.1, plan: 'D|D', goods: 'clothes', text: 'Romina', style: 'letters', fg: '#f0e7da', font: 'serif', clad: 0x4b4543 },
]
const plain = [
  { x: 91.9, wide: 5.4, plan: 'd|d', goods: 'flowers', text: 'ԾԱՂԻԿՆԵՐ', bg: 0x4f6b47, clad: 0x8c7771, kind: 'ashlar', awning: 0x4c7f9e },
  { x: 73.4, wide: 6.6, plan: 'D|d', goods: 'wine', text: 'ԳԻՆԻ', style: 'letters', fg: '#e9d6b4', clad: 0x5a2b30, frame: 'brass' },
  { x: 64.4, wide: 6.2, plan: 'd|D', goods: 'cafe', text: 'ՍՈՒՐՃ', bg: 0x2f2a28, clad: 0xa48f86, kind: 'ashlar', awning: 0x33302e },
  { x: 41.1, wide: 5.6, plan: 'D|', goods: 'optics', text: 'ՕՊՏԻԿԱ', bg: 0x2c5a86, clad: 0xcfc9c0, frame: 'white' },
  { x: 24.4, wide: 6.4, plan: 'd|D', goods: 'grocery', text: 'ՄԹԵՐՔ', bg: 0x3c7a45, clad: 0xb7a59b, kind: 'ashlar', awning: 0x3c7a45, stripe: 0xe9e4d8 },
  { x: 15.6, wide: 5.6, plan: '|D', goods: 'shoes', text: 'ԿՈՇԻԿ', style: 'letters', fg: '#3a2c26', clad: 0xc9b7a8 },
  { x: 6, wide: 7, plan: 'D|d', goods: 'bar', text: 'ՍՐՃԱՐԱՆ', bg: 0x6b3b2c, clad: 0x8a746c, kind: 'ashlar', awning: 0x8d3b33, frame: 'walnut' },
]

// ---- The street front ----
const rows = ['BBoo', 'BBoo', 'oBBo', 'BooB', 'BBoo', 'oBoB', 'BBoo', 'ooBo']
const kinds = ['grey', 'iron', 'dark', 'round', 'white', 'iron', 'glazed', 'grey', 'stone', 'iron']
function front(w, kit, { units: [a, b] }) {
  const H = w.height,
    L = w.length,
    c = (u) => L - u, // u counts from the corner
    near = a ? nose + a * 4 * pitch : 0,
    far = b === 8 ? L : nose + b * 4 * pitch,
    [l, r] = [c(far), c(near)],
    busy = [],
    middle = a ? r : c(nose)
  w.stone({ tone: below, course: 0.42, from: l, to: r, top: 4.05 })
  w.plinth({ from: l, to: r, top: 0.42, out: 0.04 })
  w.stone({ tone: mauve, course, from: l, to: middle, bottom: 4.05 })
  w.box({ x: (l + middle) / 2, y: 4, z: 0, w: middle - l, h: 0.2, d: 0.2, tone: edge, faces: 'flrtb' })
  w.box({ x: (l + middle) / 2, y: floors[2] - 0.2, z: 0, w: middle - l, h: 0.2, d: 0.12, tone: edge, faces: 'flrtb' })
  eaves(w, kit, l, middle)
  if (!a) {
    // The corner part: one window on each floor.
    const m = c(nose / 2)
    w.stone({ tone: mauve, course, from: c(nose), to: L, bottom: 4.05, out: forward })
    for (const [v, h] of [[4, 0.2], [floors[2] - 0.2, 0.2]]) w.box({ x: m, y: v, z: 0, w: nose, h, d: forward + 0.12, tone: edge, faces: 'flrtb' })
    for (const [j, y] of floors.entries()) opening(w, busy, { x: m, y: y + 0.92, w: 1.3, h: 1.6, panes: 'two', frame: j === 1 || j === 2 ? brown : 'white', seed: j })
    patches(w, c(nose) + 0.05, L, 4.3, H - 0.9, forward + 0.02, busy)
    eaves(w, kit, c(nose), L, forward)
    rain(w, kit, c(nose) - 0.2)
  }
  for (let i = a; i < b; i++)
    for (let k = 0; k < 4; k++) {
      const x = c(nose + (i * 4 + k + 0.5) * pitch)
      for (const [j, y] of floors.entries()) {
        const n = noise(i * 31 + k * 7 + j * 3.3),
          frame = n > 0.55 ? brown : 'white'
        if (rows[i][k] === 'B' && (j || i % 3 === 1)) {
          let style = kinds[(i * 5 + k * 3 + j * 7) % kinds.length]
          if (!i && k === 0) style = ['iron', 'stone', 'glazed', 'round'][j]
          if (!i && k === 1) style = ['iron', 'stone', 'iron', 'round'][j]
          opening(w, busy, { x, y: y + 0.08, w: 1.55, h: 2.3, panes: 'three', frame, sill: null, seed: i * 9 + k + j })
          balcony(w, kit, x, y, style)
          if (j === 3) tin(w, kit, x, y + 2.42)
        } else {
          opening(w, busy, { x, y: y + 0.92, w: n > 0.4 ? 1.35 : 1.6, h: 1.6, panes: n > 0.4 ? 'two' : 'three', frame, seed: i * 9 + k + j })
          if (n > 0.86) w.aircon({ x: x + 1.12, y: y + 0.75 })
        }
      }
    }
  for (let i = a + 1; i <= b; i++) if (i < 8) rain(w, kit, c(nose + i * 4 * pitch) + (i === b ? 0.2 : 0))
  patches(w, l, middle, 4.35, H - 0.9, 0.02, busy)
  for (const s of [...mapped, ...plain]) {
    // A shop belongs to the piece its middle stands in.
    if (s.x > l && s.x <= r) shop(w, kit, s)
  }
  if (b === 8) w.terrace({ x: 5.6, z: 2.1, columns: 2, gap: 2.7, umbrella: 0x8d3b33 })
  if (!a) w.terrace({ x: 81.4, z: 2.1, columns: 2, gap: 2.6, umbrella: 0x55777a })
  if (!a) w.sign({ x: L - 0.9, y: 2.7, z: 0.02, w: 0.5, h: 0.32, text: '16', style: 'plate' })
}

// ---- The end wall ----
function end(w, kit) {
  const H = w.height,
    L = w.length,
    busy = [],
    columns = [4.55, 7.9, 11.2]
  w.stone({ tone: below, course: 0.42, top: 4.05 })
  w.plinth({ top: 0.42, out: 0.04 })
  w.stone({ tone: mauve, course, bottom: 4.05 })
  for (const v of [4, floors[2] - 0.2]) w.box({ x: L / 2, y: v, z: 0, w: L, h: 0.2, d: 0.13, tone: edge, faces: 'flrtb' })
  eaves(w, kit, 0, L)
  for (const [i, x] of columns.entries())
    for (const [j, y] of floors.entries()) {
      const frame = j === 2 ? brown : 'white'
      if (i === 1 && j) {
        opening(w, busy, { x, y: y + 0.08, w: 1.4, h: 2.3, panes: 'three', frame, sill: null, seed: j })
        balcony(w, kit, x, y, ['', 'iron', 'dark', 'grey'][j])
      } else opening(w, busy, { x, y: y + 0.92, w: i === 2 ? 1.35 : 1.6, h: 1.65, panes: i === 0 ? 'three' : 'two', frame, grille: i === 1, seed: i * 4 + j })
    }
  tin(w, kit, 7.9, floors[3] + 2.42)
  w.aircon({ x: 9.65, y: floors[2] + 0.75 })
  rain(w, kit, L - 0.3)
  patches(w, 0.02, L, 4.35, H - 0.9, 0.02, busy)
  shop(w, kit, { x: 4.1, wide: 7.9, plan: 'D|D', goods: 'restaurant', text: 'ՕՍՏ', style: 'letters', fg: '#f3e6cf', font: 'serif', clad: 0x4a4a44, frame: 'bronze' })
  for (const x of [10.6, 13.4]) w.window({ x, y: 1.15, w: 1.4, h: 1.7, panes: 'two', frame: brown, sill: edge, grille: true, goods: 'office', seed: x })
}

// ---- No. 10 ----
const pink = 0xd7b59f
const blush = [0xe1c9b4, 0xcba58e, 0xdabda8, 0xc49d87, 0xe2ceba]
const grey = 0xc2bbb4
const upper = [4.2, 7.25, 10.3]
const shops = [
  { x: 25.04, wide: 6.3, plan: 'D|d', goods: 'bar', text: 'Zanzibar', style: 'letters', fg: '#f0d9a8', font: 'script', clad: 0x3c4a3f, frame: 'walnut' },
  { x: 8.3, wide: 5.8, plan: 'd|D', goods: 'souvenirs', text: 'ՀՈՒՇԱՆՎԵՐՆԵՐ', bg: 0x7b3a2e, clad: 0xc6b3a6, kind: 'ashlar', frame: 'walnut' },
  { x: 14.6, wide: 5.4, plan: 'D|', goods: 'gallery', text: 'ԱՐՎԵՍՏ', style: 'letters', fg: '#33302d', font: 'light', clad: 0xded8ce },
  { x: 19.6, wide: 3.6, plan: '|d', goods: 'jewellery', text: 'ԱՐԾԱԹ', bg: 0x35383c, clad: 0xb9a196, kind: 'ashlar', awning: 0x5b6157 },
  { x: 31.2, wide: 5, plan: 'd|', goods: 'salon', text: 'ՎԱՐՍԱՎԻՐԱՆՈՑ', bg: 0x4a4f57, clad: 0xb9a196, kind: 'ashlar' },
]
function rose(w, kit) {
  const { MIDDLE } = kit.levels,
    H = w.height,
    L = w.length,
    busy = [],
    bay = L / 10
  w.stone({ tone: pink, course: 0.36 })
  w.stone({ tone: 0xa9a6a1, kind: 'rough', course: 0.45, from: 1.5, to: 5.2, bottom: -0.2, top: 1.34, out: 0.1 })
  w.box({ x: 3.35, y: 1.34, z: 0, w: 3.7, h: 0.22, d: 0.13, tone: grey, faces: 'flrt', kind: 'plaster' })
  w.plinth({ from: 5.2, top: 0.42, out: 0.04 })
  w.box({ x: L / 2, y: 3.98, z: 0, w: L, h: 0.18, d: 0.16, tone: grey, faces: 'flrtb' })
  w.box({ x: L / 2, y: H - 0.72, z: 0, w: L, h: 0.14, d: 0.1, tone: grey, faces: 'flrb' })
  w.cornice({ h: 0.46, out: 0.5, tone: grey })
  for (let i = 0; i < 10; i++)
    for (const [j, y] of upper.entries()) {
      const x = (i + 0.5) * bay,
        n = noise(i * 17 + j * 5.7 + 3),
        frame = n > 0.6 ? brown : 'white'
      if ('.B..BB..B.'[i] === 'B') {
        opening(w, busy, { x, y: y + 0.08, w: 1.5, h: 2.3, panes: 'two', frame, sill: null, surround: 0xddd0c4, seed: i + j * 11 })
        balcony(w, kit, x, y, ['iron', 'iron', 'dark', 'glazed', 'iron', 'white', 'iron'][(i * 2 + j * 3) % 7])
        if (j === 2) tin(w, kit, x, y + 2.42)
      } else {
        opening(w, busy, { x, y: y + 0.9, w: 1.35, h: 1.6, panes: n > 0.35 ? 'two' : 'three', frame, sill: grey, surround: 0xddd0c4, seed: i + j * 11 })
        if (n > 0.82) w.aircon({ x: x + 1.2, y: y + 0.7 })
      }
      if (n < 0.12) w.box({ x, y: y + 0.72, z: 0.02, w: 1.1, h: 0.18, d: 0.2, tone: 0x8d5a45, level: MIDDLE })
    }
  for (const x of [0.25, 5 * bay + 0.05 - bay * 2, L - 0.25]) rain(w, kit, x)
  for (const s of shops) shop(w, kit, s)
  busy.push([1.5, 5.2, -1, 1.6], ...shops.map((s) => [s.x - s.wide / 2, s.x + s.wide / 2, -1, 4.2]), [0, L, 3.9, 4.2])
  patches(w, 0.1, L, 0.6, H - 0.7, 0.02, busy, blush)
  // Ivy: thick over the basalt, thin shoots up to the first floor.
  for (let i = 0; i < 46; i++) {
    const n = (k) => noise(i * 9.1 + k * 4.7),
      high = i > 30,
      x = high ? 1.9 + n(1) * 2.8 : 3 + n(1) * 1.6,
      y = high ? 1.9 + n(2) * 2.1 : 0.05 + n(2) * 1.6,
      s = high ? 0.35 + n(3) * 0.3 : 0.5 + n(3) * 0.35,
      z = 0.17 + n(4) * 0.16,
      t = (n(5) - 0.5) * 0.24
    w.leaves([[x - s, y - 0.1, z - t], [x + s, y - 0.1, z + t], [x + s, y + s * 1.5, z + t * 0.4], [x - s, y + s * 1.5, z - t * 0.4]], [0x4c6838, 0x5a753c, 0x6c8745][i % 3], 'clump', i % 3 ? MIDDLE : kit.levels.ALWAYS)
  }
  w.terrace({ x: 24.2, z: 2, columns: 2, gap: 2.8, umbrella: 'lime' })
  w.box({ x: 3.8, y: 0, z: 0, w: 2.7, h: 0.12, d: 0.62, tone: 'granite', faces: 'flrt', level: MIDDLE })
}

// ---- The red gate ----
const red = 0xe0716c
function gate(w, kit) {
  const { MIDDLE, NEAR } = kit.levels,
    [l, r, z] = [-0.82, 1.56, 0.56],
    [a, b] = [l, r].map((x) => w.at(x, z)).map((p) => [p.x, p.z]),
    g = kit.line(a, b, 3.12),
    x = 1.5,
    wide = 1.36,
    spring = 2.28,
    R = wide / 2,
    iron = { tone: red, kind: 'metal' }
  g.Y = w.Y
  g.stone({ tone: 0xcfc8bd, kind: 'plaster', bottom: -0.25, top: 3.12 })
  g.hole({ x, y: 0, w: wide, h: spring + R, depth: 0.32, arch: true, tone: 0x262b20 })
  w.quad([[r, -0.25, z], [r, -0.25, 0], [r, 3.12, 0], [r, 3.12, z]], 0xcfc8bd, { kind: 'plaster' })
  w.solid({ x: (l + r) / 2, z: z / 2, w: r - l, d: z, h: 3, name: 'wall of the red gate' })
  // The yard is dark and full of green.
  g.sheet(x, 0, -0.3, wide, spring + R, 0x232a1e)
  for (const [u, v, s] of [[-0.3, 0.9, 0.5], [0.35, 1.5, 0.5], [0, 2.3, 0.45], [0.3, 0.4, 0.4]]) g.leaves([[x + u - s, v - 0.4, -0.27], [x + u + s, v - 0.4, -0.27], [x + u + s, v + s, -0.27], [x + u - s, v + s, -0.27]], 0x4d6c34, 'clump', MIDDLE)
  // A ribbon of iron along a line of points.
  const ribbon = (points, t = 0.022, level = NEAR, deep = -0.1, colour = red) => {
    for (let i = 1; i < points.length; i++) {
      const [[p, q], [u, v]] = [points[i - 1], points[i]],
        d = Math.hypot(u - p, v - q) || 1,
        [n, m] = [((q - v) / d) * t * 0.5, ((u - p) / d) * t * 0.5]
      g.quad([[p - n, q - m, deep], [u - n, v - m, deep], [u + n, v + m, deep], [p + n, q + m, deep]], colour, { kind: 'metal', level })
    }
  }
  const curl = (cx, cy, rad, from, to, n = 6) => Array.from({ length: n + 1 }, (_, i) => {
    const t = ((from + ((to - from) * i) / n) * Math.PI) / 180
    return [cx + Math.cos(t) * rad, cy + Math.sin(t) * rad]
  })
  g.box({ x, y: 0.05, z: -0.16, w: 0.62, h: spring - 0.08, d: 0.05, ...iron, faces: 'flr' })
  for (const u of [-0.31, 0.31]) g.box({ x: x + u, y: 0.03, z: -0.14, w: 0.045, h: spring, d: 0.06, tone: 0xc9605c, kind: 'metal', faces: 'flr' })
  for (const u of [-1, 1]) g.box({ x: x + u * (R - 0.025), y: 0.02, z: -0.14, w: 0.05, h: spring, d: 0.06, ...iron, faces: 'flr' })
  for (const v of [0.03, spring - 0.03]) g.box({ x, y: v, z: -0.14, w: wide, h: 0.06, d: 0.06, ...iron, faces: 'ftb' })
  // Scrolls on both sides of the leaf.
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const m = x + s * 0.485,
        v = 0.2 + i * 0.235
      ribbon([[m - 0.16, v], [m + 0.16, v]], 0.02, MIDDLE)
      ribbon(curl(m - s * 0.02, v + 0.075, 0.07, 90 + s * 90, 90 - s * 130))
      ribbon(curl(m - s * 0.02, v - 0.075, 0.07, -90 - s * 90, -90 + s * 130))
      ribbon([[m + s * 0.03, v], [m + s * 0.085, v]], 0.05, NEAR, -0.095)
    }
  // The fan over the leaf.
  ribbon(curl(x, spring, R - 0.03, 0, 180, 12), 0.05, MIDDLE)
  ribbon(curl(x, spring, 0.27, 0, 180, 8), 0.04, MIDDLE)
  for (let i = 0; i < 6; i++) {
    const [p, q] = curl(x, spring, 0.26, i * 30, i * 30 + 30, 1)
    g.quad([[x, spring, -0.11], [...p, -0.11], [...q, -0.11], [x, spring, -0.11]], 0xc25a56, { kind: 'metal', level: MIDDLE })
  }
  for (let i = 1; i < 8; i++) {
    const [p] = curl(x, spring, 0.27, i * 22.5, 0),
      [q] = curl(x, spring, R - 0.03, i * 22.5, 0)
    ribbon([p, q], 0.022, MIDDLE)
  }
  for (let i = 0; i < 8; i++) {
    const [p] = curl(x, spring, 0.5, i * 22.5 + 11.25, 0)
    ribbon(curl(...p, 0.055, i * 40, i * 40 + 300, 6), 0.016)
  }
  // Ornament on the leaf.
  const mark = (points) => ribbon(points, 0.03, NEAR, -0.088, 0x9c4440)
  g.disc({ x, y: 1.17, z: -0.08, r: 0.085, tone: 0x9c4440, sides: 8, upright: true, kind: 'metal', level: MIDDLE })
  mark([[x, 1.28], [x, 1.9]])
  mark([[x - 0.2, 1.17], [x + 0.2, 1.17]])
  for (const s of [-1, 1]) {
    mark(curl(x + s * 0.045, 1.9, 0.045, 90 + s * 90, 90 - s * 130))
    mark(curl(x + s * 0.2, 1.215, 0.045, -90, 180 * s))
    mark([[x + s * 0.06, 1.05], [x + s * 0.075, 0.95], [x + s * 0.075, 0.5], [x + s * 0.19, 0.4]])
    mark(curl(x + s * 0.19, 0.355, 0.045, 90, 90 - s * 250))
  }
  // A black sheet door with old posters, set in the same wall.
  g.box({ x: 0.4, y: 0.04, z: 0, w: 0.72, h: 1.86, d: 0.04, tone: 0x26282b, kind: 'metal', faces: 'flrt' })
  g.box({ x: 0.4, y: 1.9, z: 0, w: 0.86, h: 0.12, d: 0.09, tone: 0xc3bbae, kind: 'plaster', faces: 'flrtb', level: MIDDLE })
  for (const [u, v, W, h, c] of [[0.22, 1.45, 0.24, 0.32, 0xd9d3c6], [0.5, 1.25, 0.28, 0.36, 0xd3cf45], [0.25, 1.02, 0.2, 0.28, 0xc9c2b4], [0.6, 1.5, 0.2, 0.28, 0xb9473b], [0.55, 0.9, 0.16, 0.2, 0xd9d3c6]]) g.sheet(u, v, 0.055, W, h, c, NEAR)
  // Round roof tiles along the top.
  const depth = z + 0.14
  w.box({ x: (l + r) / 2, y: 3.12, z: 0, w: r - l, h: 0.06, d: z + 0.04, tone: 0xb0806f, faces: 'flrtb' })
  const tiles = 9,
    step = (r - l) / tiles
  for (let i = 0; i < tiles; i++) {
    const c = l + (i + 0.5) * step,
      colour = [0xcf9c86, 0xc48d76, 0xd8ad9a][Math.floor(noise(i * 3.7) * 2.99)],
      p = (k) => [c - Math.cos((k / 4) * Math.PI) * step * 0.52, Math.sin((k / 4) * Math.PI) * 0.11]
    for (let k = 0; k < 4; k++) {
      const [m, n] = [p(k), p(k + 1)]
      w.quad([[m[0], 3.16 + m[1], depth], [n[0], 3.16 + n[1], depth], [n[0], 3.3 + n[1], 0], [m[0], 3.3 + m[1], 0]], colour, { kind: 'plaster', level: MIDDLE })
      w.quad([[c, 3.16, depth], [n[0], 3.16 + n[1], depth], [m[0], 3.16 + m[1], depth], [c, 3.16, depth]], 0x8a5b4c, { level: NEAR })
    }
  }
  for (const [u, v, s] of [[-0.45, 3.6, 0.7], [-0.1, 4.1, 0.6], [0.3, 3.5, 0.5]]) w.leaves([[u - s, v - 0.5, 0.12], [u + s, v - 0.5, 0.2], [u + s, v + s, 0.16], [u - s, v + s, 0.1]], 0x6d8c42, 'clump', MIDDLE)
}
