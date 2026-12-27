// The monument to Admiral Isakov on its terrace above the avenue, at the corner of
// Amerikyan Street. Drawn after "Embassy of the United States, Yerevan.jpg" on Commons
// (CC0), a photo taken from the slope behind it: a bronze man in a long greatcoat, the
// hood on his back, one arm hanging, the other hand in the pocket, on a block of grey
// granite that grows wider to the top and stands on rough stones. Beside it a low group
// of dark slabs, round the paving stone balls with a chain between them.
// The place is sure: the map has the paving and the ring of paths round the monument.
// Guesses: the size (3.9 m for the figure), the face, which only shows from behind in
// the photo, the words on the granite, and the exact number of stone balls.

const middle = [-8634.4, 5025.7]
export const takes = []
export const places = [
  // He looks west over his terrace, to the junction.
  { name: 'Admiral Isakov', spot: middle, look: 105, part: 'figure' },
  // From here on x is east and z is south, as on the map.
  { name: 'the terrace of the monument', spot: middle, look: 0, part: 'edge' },
]
const bronze = 0x5d5042,
  dark = 0x4c4137,
  granite = 0x8e8c87,
  slab = 0x55524e

// Rings one above the other: [height, half width, half depth, how far forward].
function loft(at, rings, { sides = 16, tone, kind = 'plaster', y = 0, x = 0, z = 0, turn = 0, folds = 0, level }) {
  const p = ([h, w, d, f = 0], i) => {
    const a = ((i + turn) * 2 * Math.PI) / sides,
      r = 1 + (i % 2 ? folds : -folds) * Math.max(0, 1 - h / 2.4)
    return [x + Math.sin(a) * w * r, y + h, z + f + Math.cos(a) * d * r]
  }
  for (let k = 0; k + 1 < rings.length; k++)
    for (let i = 0; i < sides; i++) at.quad([p(rings[k], i), p(rings[k], i + 1), p(rings[k + 1], i + 1), p(rings[k + 1], i)], tone, { kind, level })
}
const ball = (n, w, h, d, f = 0, y = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (i / n - 0.5)
    return [y + Math.sin(a) * h, Math.max(0.002, Math.cos(a) * w), Math.max(0.002, Math.cos(a) * d), f]
  })

export function build(at, place, kit) {
  if (place.part === 'edge') return edge(at, kit.levels)
  const { NEAR, MIDDLE } = kit.levels
  // Rough stones, the granite block, its flat top.
  loft(at, [[-0.3, 1.32, 1.32], [0.3, 1.24, 1.24], [0.48, 1.02, 1.02]], { sides: 7, tone: 0x6f6c68, kind: 'rough' })
  const block = { sides: 8, turn: 0.5, tone: granite, kind: 'paint' }
  loft(at, [[0.4, 0.98, 0.98], [1.32, 1.22, 1.22], [1.45, 1.22, 1.22], [1.45, 0.02, 0.02]], block)
  const face = (r) => r * Math.cos(Math.PI / 8) + 0.02
  // The sides lean out by 12 cm between 0.4 m and 1.32 m.
  for (const [text, y] of [['ԱԴՄԻՐԱԼ', 1.03], ['ԻՍԱԿՈՎ', 0.85]]) {
    const z = (h) => face(0.98 + ((h - 0.4) / 0.92) * 0.24)
    at.words([[-0.42, y, z(y)], [0.42, y, z(y)], [0.42, y + 0.17, z(y + 0.17)], [-0.42, y + 0.17, z(y + 0.17)]], { text, w: 0.84, h: 0.17, fg: '#3a352f', font: 'serif', level: NEAR })
  }
  at.solid({ w: 2.5, d: 2.5, h: 5, name: 'monument' })

  // The greatcoat is widest at the hem, more so at his back.
  const y = 1.45,
    metal = { tone: bronze, y }
  loft(at, [
    [0, 0.68, 0.66, -0.12], [0.4, 0.62, 0.58, -0.08], [1, 0.55, 0.49, -0.04], [1.6, 0.51, 0.43, 0], [2.1, 0.52, 0.42, 0.02],
    [2.55, 0.57, 0.41, 0.02], [2.82, 0.6, 0.39, 0], [3, 0.55, 0.35, -0.02], [3.12, 0.36, 0.28, -0.01], [3.22, 0.2, 0.21, 0.02], [3.34, 0.17, 0.18, 0.04],
  ], { ...metal, sides: 20, folds: 0.055 })
  // The hood lies on the shoulders.
  loft(at, ball(6, 0.5, 0.26, 0.24, -0.26, 2.93), { ...metal, sides: 14, tone: dark })
  loft(at, ball(5, 0.33, 0.13, 0.3, -0.05, 3.13), { ...metal, sides: 14, tone: dark })
  // Head: jaw, brow, crown.
  loft(at, [[3.27, 0.09, 0.1, 0.13], [3.34, 0.15, 0.18, 0.1], [3.46, 0.18, 0.225, 0.06], [3.58, 0.195, 0.24, 0.04], [3.7, 0.19, 0.235, 0.02], [3.81, 0.14, 0.175, 0.01], [3.88, 0.05, 0.06, 0]], { ...metal, sides: 14 })
  for (const k of [-1, 1]) {
    const nose = [[0, y + 3.46, 0.345], [k * 0.045, y + 3.465, 0.26], [k * 0.012, y + 3.6, 0.27], [0, y + 3.6, 0.285]]
    at.quad(k > 0 ? nose : nose.reverse(), bronze, { kind: 'metal', level: NEAR })
    at.box({ x: k * 0.195, y: y + 3.46, z: 0, w: 0.03, h: 0.11, d: 0.07, tone: dark, kind: 'metal', level: NEAR })
    // Collar and the open edge of the coat.
    at.limb([k * 0.2, y + 3.2, 0.12], [k * 0.04, y + 2.6, 0.42], 0.085, 0.05, { tone: dark, kind: 'plaster' })
  }
  at.limb([0.03, y + 2.65, 0.42], [0.06, y + 0.05, 0.52], 0.03, 0.03, { tone: dark, kind: 'metal', level: MIDDLE })
  const arm = (a, b, r, s) => at.limb(a.map((v, i) => v + (i === 1 ? y : 0)), b.map((v, i) => v + (i === 1 ? y : 0)), r, s, { sides: 8, tone: bronze, kind: 'plaster' })
  // His right arm hangs down and holds a roll of paper.
  arm([-0.52, 2.93, 0], [-0.7, 2.05, -0.04], 0.19, 0.17)
  arm([-0.7, 2.1, -0.04], [-0.67, 1.42, 0.14], 0.175, 0.14)
  arm([-0.67, 1.45, 0.13], [-0.66, 1.24, 0.2], 0.1, 0.08)
  arm([-0.66, 1.3, -0.08], [-0.66, 1.26, 0.46], 0.065, 0.065)
  // The other hand is in the pocket, with the elbow out.
  arm([0.52, 2.93, 0], [0.88, 2.12, -0.22], 0.19, 0.17)
  arm([0.88, 2.16, -0.22], [0.52, 1.6, 0.12], 0.175, 0.13)
  for (const [x, h, z] of [[-0.55, 2.86, 0], [0.55, 2.86, 0], [-0.7, 2.07, -0.04], [0.88, 2.13, -0.22]])
    loft(at, ball(4, 0.19, 0.19, 0.19), { sides: 8, tone: bronze, y: y + h, x, z })

  // The dark slabs, 2.8 m to the north, turned to the path that comes from the avenue.
  const s = at.spot(...north(2.85), 115)
  s.box({ y: 0, z: -0.36, w: 2.4, h: 0.09, d: 0.76, tone: 0x77736d })
  for (const x of [-0.79, 0.79]) s.box({ x, y: 0.09, z: -0.25, w: 0.5, h: 1.05, d: 0.5, tone: slab, faces: 'flrk' })
  s.box({ y: 1.14, z: -0.25, w: 2.08, h: 0.28, d: 0.5, tone: 0x6a6762, faces: 'flrktb' })
  s.box({ y: 0.09, z: 0.26, w: 0.96, h: 1.5, d: 0.16, tone: 0x484542, faces: 'flrkt' })
  s.solid({ w: 2.4, d: 0.8, h: 1.5, name: 'monument' })
}
// A point straight north of the figure, in the frame of the figure (look 105).
const north = (d) => {
  const a = (105 * Math.PI) / 180
  return [-d * Math.sin(a), -d * Math.cos(a)]
}

// Stone balls with a chain along the avenue and round the far side. The two paths of the
// map come in between: one from the avenue in the north-east, one from the junction.
const rows = [
  [[-8636, 5015.9], [-8647, 5023.7]],
  [[-8641.6, 5033.2], [-8635.6, 5031.4], [-8629.2, 5030.4], [-8625.4, 5026.3]],
]
function edge(at, { NEAR, MIDDLE }) {
  for (const row of rows) {
    const posts = []
    for (let i = 0; i + 1 < row.length; i++) {
      const [a, b] = [row[i], row[i + 1]],
        n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.7))
      for (let k = i ? 1 : 0; k <= n; k++) posts.push([a[0] + ((b[0] - a[0]) * k) / n - middle[0], a[1] + ((b[1] - a[1]) * k) / n - middle[1]])
    }
    for (const [i, [x, z]] of posts.entries()) {
      const g = at.grade(x, z)
      at.box({ x, y: g, z: z - 0.17, w: 0.34, h: 0.28, d: 0.34, tone: granite, faces: 'flrkt', level: MIDDLE })
      loft(at, ball(5, 0.16, 0.16, 0.16), { sides: 8, tone: 0x9b9993, kind: 'paint', x, y: g + 0.42, z, level: NEAR })
      at.solid({ x, z, w: 0.36, d: 0.36, h: 0.6, name: 'post' })
      const next = posts[i + 1]
      if (!next) continue
      const link = (t) => [x + (next[0] - x) * t, g + 0.36 - Math.sin(Math.PI * t) * 0.17, z + (next[1] - z) * t]
      for (let k = 0; k < 6; k++) at.limb(link(k / 6), link((k + 1) / 6), 0.022, 0.022, { sides: 4, tone: 0x34322f, kind: 'metal', level: NEAR })
    }
  }
}
