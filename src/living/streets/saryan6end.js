// The end wall of Saryan Street 6 with the painting "Motherhood", and the small cafe with
// its brown shingle roof below it. After two photos of 2025 and 2026. The picture itself
// is in muralPlan.js, its holes are the windows here.
const house = 482805046,
  cafe = 1050741366,
  yellow = 0xefc752,
  wood = 0x5a3426,
  shingle = 0x5b413b

export const takes = [[house, 3], [cafe, 1, 2, 3]]
// Nothing stood between the photographers and the wall.
export const clear = [{ from: [-6508, 2763.4], to: [-6496.5, 2754.6], width: 9, keep: ['lamps'] }]
export const places = [
  { name: 'Saryan 6, painted end', wall: [house, 3] },
  { name: 'cafe below the painting', wall: [cafe, 2], part: 'front' },
  { name: 'cafe, street side', wall: [cafe, 1], part: 'side' },
  { name: 'cafe, yard side', wall: [cafe, 3], part: 'side' },
]

export function build(at, place, kit) {
  if (place.part === 'front') return front(at, kit.levels)
  if (place.part === 'side') return side(at)
  end(at, kit.levels)
}
function end(at, { MIDDLE, NEAR }) {
  const l = at.length,
    top = at.height
  at.stone({ tone: yellow, kind: 'plaster' })
  // a low gable, the metal roof runs back over the house
  const m = l * 0.495,
    peak = top + 0.55,
    back = -23,
    out = 0.32,
    sheet = 0x6d6157
  at.quad([[0, top, 0], [l, top, 0], [m, peak, 0], [m, peak, 0]], yellow, { kind: 'plaster' })
  at.quad([[l, top, back], [0, top, back], [m, peak, back], [m, peak, back]], yellow, { kind: 'plaster' })
  for (const [a, b, c, d] of [[-0.25, top - 0.02, m, peak], [m, peak, l + 0.25, top - 0.02]]) {
    at.quad([[a, b, out], [c, d, out], [c, d, back], [a, b, back]], sheet, { kind: 'metal' })
    at.quad([[a, b - 0.16, out], [c, d - 0.16, out], [c, d, out], [a, b, out]], 0x5d3f2b, { kind: 'metal' })
    at.quad([[a, b - 0.16, 0], [c, d - 0.16, 0], [c, d - 0.16, out], [a, b - 0.16, out]], 0xb98d3c, { level: MIDDLE, shade: 0.8 })
  }
  // the three windows of the painting
  at.window({ x: 7.29, y: 11.9, w: 1.16, h: 1.28, panes: 'one', frame: 0x8f959a, sill: null, goods: 'home' })
  at.window({ x: 7.4, y: 9.19, w: 2.18, h: 1.3, panes: 'one', frame: 0xe4e1da, sill: null, goods: 'office', seed: 3 })
  at.window({ x: 7.6, y: 6.25, w: 2.14, h: 1.58, panes: 'one', frame: 0xa86a4a, sill: null, goods: 'cafe', seed: 5 })
  const bar = (x, y, w, h, tone, z = -0.16) => at.box({ x, y, z, w, h, d: 0.05, tone, faces: 'flrtb', level: MIDDLE })
  bar(7.27, 11.9, 0.09, 1.28, 0xe4e1da)
  bar(7.34, 11.94, 0.05, 1.2, 0xa81f3a)
  bar(6.98, 9.19, 0.09, 1.3, 0xe4e1da)
  bar(7.06, 9.21, 0.05, 1.26, yellow)
  bar(7.72, 9.19, 0.12, 1.3, 0xa81f3a)
  bar(7.81, 9.21, 0.05, 1.26, yellow)
  bar(8.42, 9.19, 0.11, 1.3, 0xa81f3a)
  bar(8.1, 10.41, 0.72, 0.08, 0xa81f3a)
  for (const x of [7.12, 7.6, 8.12]) bar(x, 6.25, 0.1, 1.58, 0xb26f4c)
  bar(7.6, 6.98, 2.1, 0.06, 0xb26f4c)
  at.box({ x: 7.6, y: 7.83, w: 2.34, h: 0.1, d: 0.1, tone: 0x54362a })
  for (const [x, y, w] of [[7.29, 13.18, 1.4], [7.4, 10.49, 2.36]]) at.box({ x, y, w, h: 0.07, d: 0.09, tone: yellow, faces: 'flrtb', level: MIDDLE })
  // painted over like the wall itself
  for (const [x, y] of [[1.78, 10.28], [5.86, 10.32]]) at.aircon({ x, y, tone: 0xd8b444 })
  at.aircon({ x: 4.62, y: 6.42, tone: 0xd8b444 })
  for (const x of [1.36, 2.55]) at.aircon({ x, y: 6.02 })
  // pipes at both corners, the one in the middle carries the painting, see muralPlan.js
  at.pipe({ x: 0.02, from: 0.2, to: top - 0.1, tone: 0xc08a5c })
  const vent = 4.88
  at.post({ x: vent, y: top + 0.2, z: 0.14, r: 0.12, h: 1.15, tone: 0xa9adae, sides: 10, kind: 'metal' })
  at.limb([vent, top + 1.3, 0.14], [vent - 0.3, top + 1.5, 0.14], 0.12, 0.12, { sides: 8, tone: 0xa9adae, kind: 'metal' })
  // silver ducts that turn round the right corner
  at.limb([l + 0.26, 7.2, -0.3], [l + 0.26, 11.4, -0.3], 0.19, 0.19, { sides: 9, tone: 0xb3b7b8, kind: 'metal' })
  at.limb([l + 0.26, 11.35, -0.3], [l + 0.26, 11.6, -1.3], 0.19, 0.19, { sides: 9, tone: 0xb3b7b8, kind: 'metal' })
  // the aerials on the roof
  for (const [x, h] of [[3.9, 1.5], [4.4, 1.9]]) {
    at.post({ x, y: top + 0.3, z: -0.8, r: 0.02, h, tone: 'steel', sides: 4, level: MIDDLE })
    for (let i = 0; i < 5; i++) at.box({ x, y: top + h - 0.1 + i * 0.09, z: -0.8, w: 0.9 - i * 0.12, h: 0.015, d: 0.015, tone: 'steel', level: NEAR })
  }
}

const brick = { tone: 0x8a543d, kind: 'ashlar', course: 0.13 }
function front(at, { MIDDLE, NEAR }) {
  const l = at.length
  at.stone(brick)
  at.display({ x: 3.7, w: 4.5, y: 1.05, h: 1.75, goods: 'bakery', frame: 0x3a241c, bays: 3, sill: null, room: 3.4 })
  at.box({ x: 3.7, y: at.grade(3.7) + 0.95, w: 4.7, h: 0.08, d: 0.36, tone: 0x2d211c })
  at.sheet(3.7, at.grade(3.7) + 0.08, 0.03, 4.6, 0.86, wood, MIDDLE, 'wood')
  // folding shutters and a picture of a burger beside the counter
  at.sheet(0.78, at.grade(0.8) + 0.06, 0.04, 1.2, 2.7, 0x5d392a, MIDDLE, 'wood')
  for (let i = 0; i < 9; i++) at.box({ x: 0.78, y: at.grade(0.8) + 0.2 + i * 0.28, z: 0.04, w: 1.14, h: 0.05, d: 0.03, tone: 0x4a2c20, faces: 'ftb', level: NEAR })
  roof(at, l)
  // a roof on posts in front
  const out = 2.1,
    y = 2.95
  for (const x of [1, 4.3, l + 0.35]) {
    at.box({ x, y: at.grade(x, out) - 0.1, z: out - 0.09, w: 0.17, h: y - at.grade(x, out) + 0.12, d: 0.17, tone: 0x6b3f2e, kind: 'wood', faces: 'flrk' })
    // The others stand on the low wall of sarianYards.js, which nobody can walk through.
    if (x > l) at.solid({ x, z: out, w: 0.2, d: 0.2, h: 2.8 })
  }
  at.box({ x: l / 2 + 0.1, y, z: out - 0.1, w: l + 0.9, h: 0.24, d: 0.18, tone: 0x6b3f2e, kind: 'wood', faces: 'flrktb' })
  at.quad([[-0.3, y + 0.14, out], [l + 0.5, y + 0.14, out], [l + 0.5, y + 0.3, 0], [-0.3, y + 0.3, 0]].reverse(), 0xcfc8ba, { kind: 'plaster', shade: 0.9 })
  for (let i = 0; i < 12; i++) at.box({ x: 0.1 + i * 0.56, y: y + 0.08, z: 0, w: 0.05, h: 0.09, d: out - 0.1, tone: 0xa79f92, faces: 'lrb', level: NEAR })
  // plant boxes on the same low wall, so they need no wall of their own
  for (const x of [1.6, 3, 5.6]) {
    const y = at.grade(x, out)
    at.box({ x, y, z: out + 0.09, w: 1.15, h: 0.42, d: 0.32, tone: 0x4a3027, kind: 'wood', faces: 'flrt' })
    for (let i = 0; i < 6; i++) {
      const u = x + ((i >> 1) - 1) * 0.36,
        c = i % 2 ? 0.22 : 0.17,
        e = i % 2 ? 0.12 : -0.14
      at.leaves([[u - c, y + 0.36, out + 0.25 - e], [u + c, y + 0.36, out + 0.25 + e], [u + c, y + 0.86, out + 0.25 + e], [u - c, y + 0.86, out + 0.25 - e]], 0x5f7f3c, 'twigs', MIDDLE)
    }
  }
  for (let i = 0; i < 7; i++) at.post({ x: 0.2 + i * 0.95, y: y - 0.12, z: out - 0.1, r: 0.045, h: 0.1, tone: 0xffe0a4, kind: 'glow', level: NEAR })
}
function roof(at, l) {
  const eave = 3.32,
    peak = 5.25,
    high = 4.55, // the roof leans on the house behind
    a = -0.65,
    b = l + 0.7,
    f = 2.35,
    k = -4.4,
    r = -2.5,
    m = 1.7,
    n = l - 1.7
  const o = (points, w, h) => at.quad(points, shingle, { kind: 'ashlar', course: 0.16, uv: [[0, 0], [w, 0], [w * 0.75, h], [w * 0.25, h]] })
  o([[a, eave, f], [b, eave, f], [n, peak, r], [m, peak, r]], b - a, 4.2)
  o([[b, high, k], [a, high, k], [m, peak, r], [n, peak, r]], b - a, 2.2)
  o([[a, high, k], [a, eave, f], [m, peak, r], [m, peak, r]], f - k, 2.9)
  o([[b, eave, f], [b, high, k], [n, peak, r], [n, peak, r]], f - k, 2.9)
  const edge = 0x4b3028
  at.box({ x: (a + b) / 2, y: eave - 0.16, z: f - 0.04, w: b - a, h: 0.2, d: 0.07, tone: edge, faces: 'fktb' })
  for (const x of [a, b]) {
    at.quad([[x, eave - 0.2, k], [x, eave - 0.2, f], [x, eave, f], [x, high, k]], 0x5d392a, { kind: 'wood' })
    at.quad([[x, eave - 0.2, k], [x, eave - 0.2, f], [x, eave, f], [x, high, k]].reverse(), 0x5d392a, { kind: 'wood' })
  }
}
function side(at) {
  const l = at.length
  at.stone(brick)
  at.window({ x: l / 2, y: 1.1, w: Math.min(2.4, l - 1.4), h: 1.5, panes: 'three', frame: 0x3a241c, sill: null, goods: 'cafe', seed: 2 })
}
