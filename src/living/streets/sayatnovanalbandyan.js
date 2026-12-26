// Sayat-Nova 25 and 27/25 at Nalbandyan Street, built in 1928 for the housing cooperative
// "Ararat": cream plaster between bands of red stone with carved panels, red stair towers
// with tall windows, iron balconies, a high foot of rough basalt.
//
// Seen in photos on Wikimedia Commons: Residential house, Sayat-Nova Nalbandyan crossroad
// (Armenian World, September 2025, the side on Nalbandyan Street), Yerevan 25 Sayat Nova ave
// and ave 01 (Beko, 2013, both sides), the carved plate and eaves in the photos of Beko of
// 2021. Heights are measured in the straight photo of 2013, one metre of railing as the
// scale: 17.7 m to the edge of the roof, the map had 13.8.
// Guesses: the bays that stand behind the plane tree on the avenue, number 25 repeats the
// house at the corner, today's shops on the avenue side.
const house = 217810447,
  next = 217810443

export const takes = [[house, 0, 1], [next, 0]]
export const places = [
  { name: 'Sayat-Nova 27/25, avenue, left part', wall: [house, 0], parts: [bays(0, 14.1, 5, [1, 3]), stairs(14.1, 18, 'door')], first: true },
  { name: 'Sayat-Nova 27/25, avenue, corner part', wall: [house, 0], parts: [bays(18, 28.75, 4, [1], { shop: 'cellar' })], last: true },
  { name: 'Sayat-Nova 27/25, Nalbandyan Street', wall: [house, 1], parts: [bays(0, 18.1, 6, [1, 4], { shop: 'black', lead: 0.9 }), stairs(18.1, 22.4, 'plain'), bays(22.4, 26.72, 2, [1], { shop: 'none' })], first: true, last: true, corner: true },
  { name: 'Sayat-Nova 25', wall: [next, 0], parts: [bays(0, 8, 3, [1]), stairs(8, 11.9, 'door'), bays(11.9, 22.51, 4, [2], { shop: 'style' })], first: true, last: true },
]
function bays(from, to, count, decks, more = {}) {
  return { from, to, count, decks, ...more }
}
function stairs(from, to, foot) {
  return { from, to, foot, tower: true }
}

const H = 17.7
const cream = 0xdccaa2,
  chalk = 0xd8d4c8, // the ground floor, painted white
  red = 0x8f5843,
  deepRed = 0x7d4538, // carved panels
  foot = 0x6c6965,
  tin = 0x4a3531,
  slab = 0x8c6a58,
  frames = ['white', 0xe9e6df, 0x8a6242, 'white', 0xdcd8cc]
const base = 2.25 // top of the basalt

export function build(at, place, kit) {
  for (const p of place.parts) (p.tower ? stair : front)(at, kit, p, place)
  const from = place.parts[0].from,
    to = place.parts.at(-1).to
  eaves(at, kit, from, to, [from < 0.1 && place.corner ? 0.35 : 0, to > at.length - 0.1 && !place.corner && at.building.id === house ? 0.35 : 0])
}

function panel(w, x, y, wide, h, z = 0.035) {
  const n = Math.max(0.5, Math.round(wide / h) / 4)
  w.quad([[x - wide / 2, y, z], [x + wide / 2, y, z], [x + wide / 2, y + h, z], [x - wide / 2, y + h, z]], deepRed, { kind: 'carved', uv: [[0, 2], [n, 2], [n, 2.98], [0, 2.98]] })
}
function front(w, kit, { from, to, count, decks, shop = 'plain', lead = 0 }) {
  const { MIDDLE } = kit.levels,
    x0 = from + lead,
    p = (to - x0) / count,
    white = shop === 'black' || shop === 'cellar'
  w.stone({ tone: cream, kind: 'plaster', from, to, top: Math.max(H, w.height) })
  w.stone({ tone: foot, kind: 'rough', course: 0.44, from, to, top: base, out: 0.13 })
  if (white) w.stone({ tone: chalk, kind: 'plaster', from, to, bottom: base, top: 5.45, out: 0.02 })
  // The two bands of red stone.
  for (const [lo, hi] of [[8.62, 10.82], [16.12, 17]]) w.stone({ tone: red, course: 0.55, from, to, bottom: lo, top: hi, out: 0.05 })
  w.box({ x: (from + to) / 2, y: 9.82, w: to - from, h: 0.13, d: 0.13, tone: red, faces: 'flrtb', level: MIDDLE })
  for (let i = 0; i < count; i++) {
    const x = x0 + (i + 0.5) * p,
      deck = decks.includes(i),
      k = i + Math.round(from),
      wide = deck ? 1.12 : 1.15
    // Upper floors: a tall door with a balcony or a window.
    for (const [f, [floor, h]] of [[5.68, 2.82], [10.4, 2.36], [13.86, 2.2]].entries()) {
      const frame = frames[(k * 2 + f * 3) % 5]
      if (deck) {
        w.window({ x, y: floor + 0.06, w: wide, h, panes: f === 1 ? 'cross' : 'two', frame, sill: null, seed: k + f * 9, depth: 0.18 })
        w.balcony({ x, y: floor, w: 2.65, out: 1.05, h: f ? 0.98 : 1.02, style: 'iron', tone: f === 1 ? 0xb9b2a6 : slab, rail: 'iron' })
        if (f === 0)
          for (const s of [-1, 1]) if (!kit.pen.dry) w.limb([x + s * 1.3, floor + 0.05, 1.02], [x + s * 1.38, floor + 0.5, 1.16], 0.02, 0.02, { sides: 3, tone: 'iron', level: kit.levels.NEAR })
      } else w.window({ x, y: floor + 0.76, w: wide, h: h - 0.7, panes: f === 2 ? 'cross' : 'two', frame, sill: f === 1 ? null : 0xc9b583, seed: k + f * 9, depth: 0.18 })
      if (!deck && (k + f * 2) % 5 === 2) w.aircon({ x: x + p / 2, y: floor + 1.75 })
    }
    // Carved panels, a long one beside a short one.
    for (const [y, h] of [[8.86, 0.72], [16.24, 0.62]]) {
      panel(w, x - p * 0.2, y, p * 0.5, h, 0.065)
      panel(w, x + p * 0.29, y, p * 0.27, h, 0.065)
    }
    // Ground floor above the basalt, behind it the cellar with its own windows.
    const black = shop === 'black' && i < 4
    w.window({ x, y: base + 0.06, w: 1.18, h: 2.1, panes: black ? 'one' : 'two', frame: black ? 0x8a4f34 : 'white', sill: black ? null : 0xb8b2a4, goods: black ? 'carpets' : shop === 'style' && i < 2 ? 'clothes' : 'office', seed: k + 60, depth: 0.2 })
    if (black) {
      w.awning({ x, y: 5.05, w: 1.35, out: 0.62, drop: 0.45, tone: 0x26262a })
    } else if (shop === 'cellar') w.awning({ x, y: 5.05, w: 1.45, out: 0.6, drop: 0.4, tone: 0x86202a })
    else if (shop === 'style' && i < 2) w.awning({ x, y: 5.05, w: 1.5, out: 0.7, drop: 0.45, tone: 0x3d4a52 })
    if (i % 2 === 0 || shop === 'cellar') {
      const lo = Math.max(0.2, w.grade(x, 0.4) + 0.3)
      if (base - 0.5 - lo > 0.5) w.window({ x, y: lo, w: 1.35, h: base - 0.4 - lo, panes: 'two', frame: shop === 'cellar' ? 0x7a4a2c : 'iron', sill: null, goods: shop === 'cellar' ? 'restaurant' : 'office', seed: k + 80, depth: 0.26, grille: shop !== 'cellar' })
    }
    if (shop === 'black' && i % 2) w.aircon({ x: x + p / 2, y: base + 0.5 })
  }
  if (shop === 'cellar') {
    // The restaurant in the cellar announces itself with a wooden board.
    w.sign({ x: x0 + 2.5 * p, y: base + 0.02, z: 0.16, w: 5.2, h: 0.4, text: 'ԿՈՎԿԱՍԻ ԳԵՐՈՒՀԻ', bg: 0x6a4426, fg: '#e8c987', font: 'serif' })
  }
  if (shop === 'style') w.sign({ x: x0 + p, y: 5.08, z: 0.03, w: 2.6, h: 0.42, text: 'ԻՆ ՍՏԱՅԼ', style: 'letters', fg: '#3a4046' })
  if (shop === 'black') w.pipe({ x: from + 0.2, from: 0.5, to: 16, tone: 0xa9a59c })
  if (from > 0.1 || to < w.length - 0.1) w.pipe({ x: from > 0.1 ? from + 0.12 : to - 0.12, from: 0.5, to: 17, tone: 0x9a9791 })
}
// The red tower of a stair: one tall window for two landings.
function stair(w, kit, { from, to, foot: kind }) {
  const { MIDDLE } = kit.levels,
    m = (from + to) / 2,
    out = 0.42,
    top = Math.max(H, w.height)
  w.stone({ tone: red, course: 0.5, from, to, top, out })
  w.stone({ tone: foot, kind: 'rough', course: 0.44, from, to, top: 0.9, out: out + 0.05 })
  for (const [y, h] of [[12.75, 3.2], [9.95, 2.3], [6.3, 1.9], [3.75, 1.9]]) {
    w.window({ x: m, y, w: 1.6, h, panes: 'cross', frame: 0xd9d6cc, sill: null, goods: 'lobby', seed: y, depth: 0.16 - 0 })
    // The panes stand near the face of the tower, not deep in the wall.
    for (let j = 1; j < h / 0.95; j++) w.box({ x: m, y: y + j * 0.95, z: -0.12, w: 1.6, h: 0.06, d: 0.05, tone: 0xd9d6cc, faces: 'ftb', level: MIDDLE })
  }
  panel(w, m, 16.24, 1.7, 0.62, out + 0.015)
  for (const s of [-1, 1]) panel(w, m + s * 1.32, 8.7, 0.72, 1.2, out + 0.015)
  w.box({ x: m, y: 9.82, w: to - from, h: 0.13, d: out + 0.08, tone: red, faces: 'flrtb', level: MIDDLE })
  const lo = w.grade(m, 0.7)
  w.door({ x: m, w: 1.45, h: 2.35, y: lo + 0.04, style: 'iron', leaves: 2, frame: 0x3a3330, depth: 0.3 })
  w.box({ x: m, y: lo + 2.5, w: 2.1, h: 0.14, d: out + 0.35, tone: 0x7a706a, faces: 'flrtb', level: MIDDLE })
  if (kind === 'door') w.lamp({ x: m + 1.15, y: lo + 2.1, style: 'spot' })
  // Two chimneys of red stone over the stair.
  for (const s of [-1, 1]) {
    w.box({ x: m + s * (to - from) * 0.33, y: top - 0.1, z: -1.5, w: 1, h: 1.35, d: 1.1, tone: red, kind: 'ashlar', course: 0.4, faces: 'flrkt' })
    w.box({ x: m + s * (to - from) * 0.33, y: top + 1.25, z: -1.58, w: 1.16, h: 0.1, d: 1.26, tone: tin, faces: 'flrkt', level: MIDDLE })
  }
}
// A flat tin edge on carved brackets.
function eaves(w, kit, from, to, more) {
  const { MIDDLE } = kit.levels,
    m = (from - more[0] + to + more[1]) / 2,
    wide = to - from + more[0] + more[1]
  w.box({ x: m, y: H - 0.24, w: wide, h: 0.12, d: 0.92, tone: red, faces: 'flrb' })
  w.box({ x: m, y: H - 0.12, w: wide, h: 0.16, d: 1, tone: tin, kind: 'metal', faces: 'flrtb' })
  const n = Math.round((to - from) / 1.36)
  for (let i = 0; i < n; i++) {
    const x = from + ((i + 0.5) * (to - from)) / n
    w.box({ x, y: H - 0.58, w: 0.52, h: 0.34, d: 0.78, tone: red, faces: 'flrb', level: MIDDLE })
    w.box({ x, y: H - 0.72, w: 0.4, h: 0.14, d: 0.5, tone: red, faces: 'flrb', level: MIDDLE })
  }
}
