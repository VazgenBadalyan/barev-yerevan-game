// The end of Israyelyan Street 21 near the church of Saint Sarkis, with the painting of
// Grigor Narekatsi. After a photo of May 2026. The picture itself is in muralPlan.js.
// Three walls of the map: a narrow plastered one, the blind painted one and the wing of
// brown tuff. The photo ends 2.9 m into the wing, the rest of it is a guess.
import { noise } from '../kit.js'

const house = 218635815,
  tuff = 0x65544f,
  dark = 0x553d37,
  plaster = 0x8f857e,
  cable = 0x2a2322

export const takes = [[house, 1, 2, 3]]
export const clear = [{ from: [-7146.4, 3827.6], to: [-7153.4, 3818.2], width: 9.4, keep: ['lamps'] }]
export const places = [
  { name: 'Israyelyan 21, painted end', wall: [house, 2] },
  { name: 'Israyelyan 21, plastered side', wall: [house, 1], part: 'left' },
  { name: 'Israyelyan 21, tuff wing', wall: [house, 3], part: 'wing' },
]

export function build(at, place, kit) {
  if (place.part === 'left') left(at, kit.levels)
  else if (place.part === 'wing') wing(at, kit.levels)
  else end(at, kit.levels)
}

function end(at, { MIDDLE, NEAR }) {
  const l = at.length,
    top = at.height
  at.stone({ tone: 0xb8957f, kind: 'plaster', to: l, top: 1.45 })
  at.stone({ tone: 0xe0d2bf, kind: 'plaster', bottom: 1.45, top: 15.32 })
  at.stone({ tone: 0x5b3a35, kind: 'plaster', bottom: 15.32 })
  // the brown paint runs down beside the painting
  at.sheet(l - 0.06, 6, 0.02, 0.12, 9.4, 0x5b3a35, MIDDLE, 'plaster')
  // what is left of a brick wall on the roof
  const brick = { tone: 0x84503c, kind: 'ashlar', course: 0.085 }
  for (const [x, w, y, h] of [[2.32, 1.08, 15.31, 1.66], [4.2, 1.96, 15.31, 1.6], [2.2, 0.8, 16.97, 0.1], [4.62, 1.1, 16.91, 0.11]]) at.box({ x, y, z: -0.36, w, h, d: 0.385, ...brick, faces: 'flrkt' })
  at.box({ x: 3.04, y: 15.31, z: -0.3, w: 0.36, h: 0.82, d: 0.32, tone: 0x7a6258, kind: 'rough', faces: 'flrt' })
  // the roof looks out a little over the rest
  for (const [a, b] of [[0, 1.76], [5.2, l]]) at.box({ x: (a + b) / 2, y: top - 0.12, z: -0.1, w: b - a, h: 0.14, d: 0.24, tone: 0x302725, kind: 'metal', faces: 'flrtb' })
  // a cellar window with bars, inside the painting
  at.hole({ x: 2.2, y: 1.965, w: 0.88, h: 0.41, depth: 0.3, tone: 0x16120f })
  at.sheet(2.2, 1.965, -0.27, 0.88, 0.41, 0x16120f)
  for (let i = 0; i < 8; i++) at.post({ x: 1.82 + i * 0.108, y: 1.96, z: 0.02, r: 0.009, h: 0.42, tone: 0x1d1a1b, sides: 4, level: NEAR })
  for (const y of [2.06, 2.27]) at.box({ x: 2.2, y, z: 0.03, w: 0.9, h: 0.018, d: 0.015, tone: 0x1d1a1b, faces: 'ftb', level: NEAR })
  // coolers, two of them painted with the wall
  at.aircon({ x: 1.14, y: 14, tone: 0xcfa92c })
  at.aircon({ x: 0.45, y: 8.42, tone: 0x6fa6cb })
  at.box({ x: 0.87, y: 8.46, z: 0.12, w: 0.03, h: 0.5, d: 0.3, tone: 0xc65a35, level: NEAR })
  at.aircon({ x: 9.42, y: 7.62, tone: 0xb9b45a })
  // The pipe of a kitchen: painted below, see pipes in muralPlan.js, grey above.
  const vent = 9.6
  at.post({ x: vent, y: 15.28, z: 0.1, r: 0.115, h: 0.85, tone: 0x6d463d, sides: 10, kind: 'metal' })
  at.post({ x: vent, y: 16.13, z: 0.1, r: 0.115, h: 2.05, tone: 0x9aa09c, sides: 10, kind: 'metal' })
  at.post({ x: vent, y: 18.18, z: 0.1, r: 0.2, h: 0.3, tone: 0x81878a, sides: 10, kind: 'metal' })
  at.disc({ x: vent, y: 18.485, z: 0.1, r: 0.2, sides: 10, tone: 0x4c5052 })
  for (const y of [9.4, 11, 12.7]) at.box({ x: vent, y, z: 0.02, w: 0.3, h: 0.03, d: 0.21, tone: 0x3b4a55, faces: 'flrtb', level: NEAR })
  // Four lamps on rods look down at the painting.
  for (const x of [1.79, 4.03, 6.4, 8.69]) {
    at.limb([x + 0.12, 15.36, 0.05], [x, 16.35, 0.5], 0.016, 0.016, { sides: 4, tone: cable, kind: 'metal', level: MIDDLE })
    at.box({ x: x + 0.12, y: 15.34, z: 0.02, w: 0.34, h: 0.03, d: 0.05, tone: cable, level: NEAR })
    at.quad([[x - 0.16, 16.32, 0.42], [x + 0.16, 16.32, 0.42], [x + 0.16, 16.5, 0.62], [x - 0.16, 16.5, 0.62]], 0x8f8468, { kind: 'metal', level: MIDDLE })
    at.quad([[x + 0.16, 16.34, 0.4], [x - 0.16, 16.34, 0.4], [x - 0.16, 16.52, 0.6], [x + 0.16, 16.52, 0.6]], 0x4f4b45, { kind: 'metal', level: MIDDLE })
  }
  // cables in dark pipes, others hang across the wall from house to house
  for (const [x, lo, hi] of [[6.47, 3.5, 8.8], [7.77, 3.5, 11.5], [5.3 + 1.24, 0.75, 3.4]]) at.post({ x, y: lo, z: 0.045, r: 0.014, h: hi - lo, tone: cable, sides: 4, level: MIDDLE })
  const wire = (points, r = 0.009) => {
    for (let i = 1; i < points.length; i++) at.limb(points[i - 1], points[i], r, r, { sides: 4, tone: cable, kind: 'metal', level: MIDDLE })
  }
  wire([[0, 6.02, 0.06], [4, 5.98, 0.06], [8.1, 5.96, 0.06], [l, 5.05, 0.08]], 0.012)
  for (const [y, z] of [[3.42, 0.05], [3.37, 0.075], [3.46, 0.08]]) wire([[0, y - 0.13, z], [2.6, y - 0.13, z], [5.4, y + 0.05, z], [l, y, z]])
  for (const y of [4.25, 4.05]) wire([[0, y, 0.05], [3.2, y - 0.2, 0.05], [6.5, y - 0.22, 0.05], [l, y + 0.2, 0.05]], 0.005)
  for (let i = 0; i < 3; i++) at.disc({ x: 0.55 + i * 0.03, y: 3.12 - i * 0.03, z: 0.06 + i * 0.012, r: 0.19 - i * 0.03, sides: 10, upright: true, tone: i % 2 ? 0x3a6d97 : cable, level: NEAR })
  // old pipes that stick out of the wall and were painted over
  at.limb([8.15, 8.85, 0], [8.1, 8.95, 0.42], 0.055, 0.055, { sides: 7, tone: 0x8a4a2e, kind: 'metal', level: MIDDLE })
  at.limb([8.72, 10.05, 0], [8.7, 10.15, 0.4], 0.05, 0.05, { sides: 7, tone: 0xb79a35, kind: 'metal', level: MIDDLE })
  at.limb([4.5, 2.52, 0.05], [2.1, 2.86, 0.3], 0.045, 0.045, { sides: 6, tone: 0x6d3d2e, kind: 'metal', level: MIDDLE })
  // a street lamp on an arm
  at.limb([0.95, 3.85, 0.02], [0.72, 4.3, 0.7], 0.022, 0.022, { sides: 5, tone: 0x3a3a3b, kind: 'metal', level: MIDDLE })
  at.box({ x: 0.66, y: 4.28, z: 0.66, w: 0.16, h: 0.07, d: 0.42, tone: 0x55595b, kind: 'metal', level: MIDDLE })
}

function left(at, { MIDDLE, NEAR }) {
  const l = at.length,
    top = at.height
  at.stone({ tone: plaster, kind: 'plaster', bottom: 0 })
  at.stone({ tone: 0x977263, kind: 'plaster', top: 1.6, out: 0.012 })
  // the third floor was closed with tuff, a lighter strip in its middle
  const lo = 9.42,
    hi = 12.33
  at.sheet(l * 0.18 + 0.02, lo, 0.02, l * 0.36, hi - lo, 0x604a45, MIDDLE, 'ashlar')
  at.sheet(l * 0.5, lo, 0.022, l * 0.28, hi - lo, 0x7d6154, MIDDLE, 'ashlar')
  at.sheet(l * 0.82 - 0.02, lo, 0.02, l * 0.36, hi - lo, 0x604a45, MIDDLE, 'ashlar')
  for (const x of [l * 0.36, l * 0.64]) at.box({ x, y: lo, w: 0.035, h: hi - lo, d: 0.04, tone: 0x7c3a2c, faces: 'flr', level: NEAR })
  for (const [y, h, out] of [[12.33, 0.2, 0.06], [9.22, 0.2, 0.06], [6.1, 0.05, 0.02]]) at.band({ y, h, out, tone: 0x93857a })
  // a thin red line around the panel above
  for (const x of [0.03, l - 0.12]) at.box({ x, y: 12.55, w: 0.05, h: 2.75, d: 0.035, tone: 0x7c3a2c, faces: 'flr', level: MIDDLE })
  at.box({ x: l / 2, y: 12.53, w: l, h: 0.05, d: 0.05, tone: 0x7c3a2c, faces: 'ft', level: MIDDLE })
  // boards under the roof
  at.sheet(l / 2, 15.42, 0.03, l, top - 15.42, 0x7d6852, MIDDLE, 'wood')
  for (let i = 0; i < 12; i++) at.box({ x: ((i + 0.5) * l) / 12, y: 15.42, z: 0.03, w: 0.02, h: top - 15.42, d: 0.015, tone: 0x54442f, faces: 'flr', level: NEAR })
  at.box({ x: l / 2, y: 15.32, w: l, h: 0.11, d: 0.12, tone: 0x5a4335, kind: 'wood', faces: 'flrtb' })
  at.box({ x: l / 2, y: top - 0.06, z: -0.1, w: l + 0.1, h: 0.13, d: 0.42, tone: 0x302725, kind: 'metal', faces: 'flrtb' })
  // a flue, an old water pipe and the cables from the painted wall
  at.limb([2.75, 14.2, 0], [2.6, 14.65, 0.35], 0.04, 0.04, { sides: 7, tone: 0x8d8a86, kind: 'metal', level: MIDDLE })
  at.limb([2.2, 5.05, 0], [2.2, 5.12, 0.22], 0.09, 0.09, { sides: 8, tone: 0x9a948c, kind: 'metal', level: MIDDLE })
  at.limb([0.4, 5.6, 0.05], [2.1, 5.55, 0.05], 0.015, 0.015, { sides: 4, tone: cable, kind: 'metal', level: NEAR })
  at.limb([2.1, 5.55, 0.05], [l, 6.02, 0.06], 0.015, 0.015, { sides: 4, tone: cable, kind: 'metal', level: NEAR })
  at.limb([0, 3.25, 0.05], [l, 3.29, 0.05], 0.015, 0.015, { sides: 4, tone: cable, kind: 'metal', level: NEAR })
}

// Half a ring of stone around (x, y), from radius r to r + w, standing out by d.
function ring(at, x, y, r, w, d, tone, level, n = 14) {
  const p = (i, k, z) => {
    const a = Math.PI * (1 - i / n)
    return [x + Math.cos(a) * k, y + Math.sin(a) * k, z]
  }
  for (let i = 0; i < n; i++) {
    at.quad([p(i, r, d), p(i + 1, r, d), p(i + 1, r + w, d), p(i, r + w, d)], tone, { kind: 'rough', level })
    at.quad([p(i + 1, r + w, 0), p(i, r + w, 0), p(i, r + w, d), p(i + 1, r + w, d)], tone, { kind: 'rough', level, shade: 0.95 })
    at.quad([p(i, r, 0), p(i + 1, r, 0), p(i + 1, r, d), p(i, r, d)], tone, { kind: 'rough', level, shade: 0.7 })
  }
}

function wing(at, levels) {
  const { MIDDLE, NEAR } = levels,
    l = at.length,
    top = at.height,
    end = 2.9, // here the photo ends
    m = 1.45
  at.stone({ tone: tuff, kind: 'ashlar', course: 0.29 })
  // tuff of many browns
  for (let j = 0; j < 38; j++)
    for (let i = 0; i < 7; i++) {
      const luck = noise(j * 7.7 + i * 3.1)
      if (luck < 0.52) continue
      const w = 0.32 + noise(j + i * 9.4) * 0.16,
        x = 0.24 + i * 0.41 + noise(j * 2.3) * 0.16,
        y = 0.02 + j * 0.29 + (j > 20 ? 4.35 : 0)
      if (x + w / 2 > end || y > 15.1) continue
      if (y + 0.29 > 9.3 && Math.abs(x - m) < 1.45 && y < 12.1) continue
      if (y + 0.29 > 6 && Math.abs(x - m) < 0.9 && y < 12.1) continue
      at.sheet(x, y, 0.021, w, 0.275, [0x745e56, 0x574745, 0x7d6960, 0x6b5751, 0x4e3f3f][Math.floor(luck * 97) % 5], NEAR, 'rough')
    }
  // the great cornice with its small teeth
  const crown = (a, b, y) => {
    at.box({ x: (a + b) / 2, y, w: b - a, h: 0.12, d: 0.07, tone: tuff, kind: 'rough', faces: 'flrtb' })
    at.box({ x: (a + b) / 2, y: y + 0.12, w: b - a, h: 0.28, d: 0.05, tone: dark, kind: 'rough', faces: 'flr' })
    const n = Math.round((b - a) / 0.2)
    for (let i = 0; i < n; i++) at.box({ x: a + ((i + 0.5) * (b - a)) / n, y: y + 0.17, z: 0.04, w: 0.105, h: 0.2, d: 0.12, tone: 0x826a61, kind: 'rough', faces: 'flrb', level: MIDDLE })
    at.box({ x: (a + b) / 2, y: y + 0.4, w: b - a + 0.1, h: 0.24, d: 0.3, tone: 0x7b6157, kind: 'ashlar', course: 0.24, faces: 'flrtb' })
    at.box({ x: (a + b) / 2, y: y + 0.64, w: b - a + 0.24, h: 0.13, d: 0.42, tone: 0x6b5551, kind: 'rough', faces: 'flrtbk' })
    at.box({ x: (a + b) / 2, y: y + 0.77, w: b - a + 0.34, h: 0.06, d: 0.5, tone: 0x302725, kind: 'metal', faces: 'flrtbk' })
  }
  crown(0, l, top - 0.83)
  // top floor: a round window between two pillars, under a wide arch
  const spring = 10.9
  at.window({ x: m, y: 9.46, w: 1.02, h: 1.95, panes: 'one', frame: 0x7b4a30, sill: null, arch: true, depth: 0.34, goods: 'home', seed: 4 })
  at.box({ x: m, y: spring - 0.05, z: -0.24, w: 1, h: 0.06, d: 0.05, tone: 0x7b4a30, kind: 'wood', faces: 'ftb', level: MIDDLE })
  ring(at, m, spring, 0.52, 0.16, 0.1, 0x6e5951, MIDDLE)
  ring(at, m, spring, 0.68, 0.32, 0.05, 0x7b6359, MIDDLE)
  ring(at, m, spring, 1, 0.1, 0.13, 0x6b5451, MIDDLE)
  ring(at, m, spring, 1.1, 0.08, 0.08, 0x745e58, MIDDLE)
  for (const s of [-1, 1]) {
    const x = m + s * 0.95,
      w = 0.8
    // pillar, capital with two curls, slab
    at.box({ x: m + s * 0.92, y: 6.45, w: 0.58, h: 3.85, d: 0.09, tone: 0x6e574f, kind: 'ashlar', course: 0.29, faces: 'flrt' })
    at.box({ x, y: spring - 0.6, w: w - 0.1, h: 0.45, d: 0.13, tone: 0x644e49, kind: 'rough', faces: 'flrtb' })
    at.box({ x, y: spring - 0.15, w, h: 0.15, d: 0.2, tone: 0x725c55, kind: 'rough', faces: 'flrtb' })
    for (const u of [-0.22, 0.22]) {
      const curl = [[0.17, 0.14, 0x765f55], [0.13, 0.15, 0x4c3a36], [0.095, 0.16, 0x765f55], [0.055, 0.17, 0x4c3a36], [0.03, 0.18, 0x765f55]]
      curl.forEach(([r, z, tone], i) => at.disc({ x: x + u, y: spring - 0.34, z, r, tone, sides: 12, upright: true, kind: 'rough', level: i ? NEAR : MIDDLE }))
    }
    for (let i = 0; i < 3; i++) at.box({ x: x - 0.06 + i * 0.06, y: spring - 0.5, z: 0.13, w: 0.03, h: 0.26, d: 0.02, tone: 0x4c3a36, faces: 'flr', level: NEAR })
  }
  // black iron with scrolls, its plate stands out over the lower window
  const iron = 0x221d1e,
    grid = (y, h, out, w, slab) => {
      at.box({ x: m, y: y - 0.07, w: w + 0.1, h: 0.07, d: out, tone: slab, kind: 'metal', faces: 'flrtb' })
      for (const v of [0.05, h * 0.62, h]) at.box({ x: m, y: y + v, z: out - 0.05, w, h: 0.025, d: 0.025, tone: iron, faces: 'fktb', level: MIDDLE })
      for (const s of [-1, 1]) at.box({ x: m + (s * w) / 2, y: y + h, w: 0.025, h: 0.025, d: out, tone: iron, faces: 'lrtb', level: MIDDLE })
      const n = Math.round(w / 0.11)
      for (let i = 0; i <= n; i++) at.box({ x: m - w / 2 + (i * w) / n, y, z: out - 0.045, w: 0.016, h, d: 0.016, tone: iron, faces: 'flr', level: NEAR })
      for (let i = 0; i < 4; i++) at.disc({ x: m - w / 2 + ((i + 0.5) * w) / 4, y: y + h * 0.36, z: out - 0.026, r: 0.055, sides: 8, upright: true, tone: iron, level: NEAR })
    }
  grid(9.5, 0.8, 0.34, 1.16, 0x2f2726)
  // scrolls stand on the rail, up to the arch
  for (const s of [-1, 1])
    for (const [a, b, c, d] of [[0.02, 0, 0.2, 0.34], [0.2, 0.34, 0.36, 0.16], [0.36, 0.16, 0.5, 0.3], [0.5, 0.3, 0.56, 0]])
      at.limb([m + s * a, 10.3 + b, 0.29], [m + s * c, 10.3 + d, 0.29], 0.01, 0.01, { sides: 4, tone: iron, kind: 'metal', level: NEAR })
  // the floor below: a brown door behind a rail that bends out
  for (const d of [-1, 1]) at.sheet(m + d * 0.53, 6.45, 0.015, 0.2, 2.95, dark, MIDDLE, 'rough')
  at.sheet(m, 9.06, 0.015, 1.26, 0.33, dark, MIDDLE, 'rough')
  at.window({ x: m, y: 6.5, w: 0.84, h: 2.55, panes: 'one', frame: 0x8a5a3a, sill: null, depth: 0.3, goods: 'home', seed: 9 })
  at.box({ x: m, y: 8.38, z: -0.2, w: 0.84, h: 0.07, d: 0.06, tone: 0x8a5a3a, kind: 'wood', faces: 'ftb', level: MIDDLE })
  at.box({ x: m, y: 6.2, w: end, h: 0.25, d: 0.24, tone: 0x705b54, kind: 'rough', faces: 'flrtb' })
  for (const x of [0.25, 1, 1.45, 1.9, 2.65]) at.box({ x, y: x === 0.25 || x === 2.65 ? 5.72 : 6.02, w: x === 0.25 || x === 2.65 ? 0.42 : 0.17, h: x === 0.25 || x === 2.65 ? 0.48 : 0.18, d: 0.16, tone: 0x7b6359, kind: 'rough', faces: 'flrb', level: MIDDLE })
  at.box({ x: m, y: 7.45, z: 0.2, w: 1.24, h: 0.03, d: 0.03, tone: 0x4a3b38, faces: 'fktb', level: MIDDLE })
  for (let i = 0; i <= 10; i++) {
    const x = m - 0.62 + i * 0.124,
      bend = [[7.46, 0.21], [7.1, 0.19], [6.8, 0.36], [6.6, 0.38], [6.46, 0.22]]
    for (let k = 1; k < bend.length; k++) at.limb([x, ...bend[k - 1]], [x, ...bend[k]], 0.01, 0.01, { sides: 4, tone: 0x4a3b38, kind: 'metal', level: NEAR })
  }
  // a small steel chimney, the cables and the grey rain pipe where the photo ends
  at.limb([0.62, 5.25, 0], [0.62, 5.3, 0.2], 0.05, 0.05, { sides: 7, tone: 0x9b9d9c, kind: 'metal', level: NEAR })
  at.post({ x: 0.62, y: 5.3, z: 0.2, r: 0.085, h: 0.24, tone: 0xb4b6b5, sides: 9, kind: 'metal', level: MIDDLE })
  at.limb([0, 5.05, 0.08], [1.9, 5.2, 0.05], 0.015, 0.015, { sides: 4, tone: cable, kind: 'metal', level: NEAR })
  at.limb([0, 3.42, 0.06], [l, 3.38, 0.06], 0.02, 0.02, { sides: 4, tone: cable, kind: 'metal', level: NEAR })
  at.pipe({ x: end + 0.06, from: 0.15, to: top - 0.85, tone: 0x9aa0a2 })
  // a guess: one more window on each floor, plain as the wall is
  for (const [y, h, k] of [[9.7, 1.7, 1], [6.6, 1.75, 2], [3.4, 1.75, 3]]) at.window({ x: 4.05, y, w: 1.15, h, panes: 'two', frame: k === 2 ? 0x7b4a30 : 0xcfc8bd, sill: 0x705b54, surround: 0x6b5551, seed: k + 20 })
  at.window({ x: 4.05, y: 12.75, w: 1.15, h: 1.6, panes: 'two', frame: 0x7b4a30, sill: 0x705b54, surround: 0x6b5551, seed: 31 })
}
