// The parked cars of the yards as one sees them from afar, in metres: forward is +z, the
// ground is 0. Without badges: an old Lada saloon, a Niva, an Opel hatchback, a Mercedes
// and a Toyota saloon, a big Japanese jeep.
// yardPaint.js draws glass, lamps and doors from the same numbers.
//
// skin: cross-sections from tail to nose, each [z, underside, shoulder, top, half
// width at the door, at the shoulder, at the top]. "glass" says between which two
// sections the rear window and the windscreen lie.
export const span = 5.3, // length, height and width that one sheet can hold
  tall = 1.95,
  broad = 1.96
const saloon = (b) => ({
  seams: [
    [[b.doors[0], b.belt], [b.doors[0], 0.34]],
    [[b.doors[1], b.belt], [b.doors[1], 0.3], [b.doors[2], 0.3], [b.doors[2], b.belt]],
    [[b.doors[0], 0.34], [b.doors[1], 0.3]],
  ],
  handles: [[b.doors[0] + 0.32, b.belt - 0.1], [b.doors[1] + 0.2, b.belt - 0.1]],
  ...b,
})
export const bodies = [
  saloon({
    name: 'lada', long: 4.12, wide: 1.62, high: 1.43, wheel: 0.3, axles: [1.27, -1.15], belt: 0.9, sill: 0.27, old: true, bumper: 'dark', trim: 0.55, chrome: true,
    doors: [-0.92, -0.1, 0.86], bonnet: [0.98, 1.98],
    skin: [
      [-2.0, 0.4, 0.86, 0.9, 0.76, 0.75, 0.66], [-1.93, 0.28, 0.9, 0.95, 0.8, 0.78, 0.7], [-1.33, 0.24, 0.92, 0.97, 0.81, 0.79, 0.7], [-0.98, 0.22, 0.92, 1.38, 0.81, 0.79, 0.58],
      [-0.2, 0.22, 0.92, 1.43, 0.81, 0.79, 0.6], [0.36, 0.22, 0.91, 1.39, 0.81, 0.79, 0.58], [0.95, 0.24, 0.9, 0.95, 0.81, 0.78, 0.7], [1.9, 0.28, 0.85, 0.9, 0.8, 0.77, 0.7], [2.0, 0.42, 0.82, 0.86, 0.76, 0.74, 0.68],
    ],
    glass: [2, 5],
    windows: [[[-1.05, 0.96], [-0.86, 1.33], [-0.16, 1.36], [-0.16, 0.95]], [[-0.06, 0.95], [-0.06, 1.36], [0.32, 1.34], [0.72, 0.95]]],
    screen: [0.99, 1.35, 0.66, 0.54], rear: [1.0, 1.35, 0.62, 0.52],
    lamp: [0.1, 0.6, 0.8], lampIn: 0.42, tail: [0.09, 0.6, 0.82, 0.44], grille: [0.41, 0.6, 0.82, 22], bump: [0.4, 0.54], plate: [0.4, 0.62],
  }),
  {
    name: 'niva', long: 3.74, wide: 1.68, high: 1.64, wheel: 0.35, axles: [1.13, -1.07], belt: 1.04, sill: 0.4, old: true, bumper: 'dark', round: true,
    doors: [-0.42, 0.72], bonnet: [0.86, 1.78],
    seams: [[[-0.42, 1.04], [-0.42, 0.44], [0.72, 0.44], [0.72, 1.04]]],
    handles: [[-0.27, 0.94]],
    skin: [
      [-1.8, 0.52, 1.0, 1.06, 0.78, 0.77, 0.7], [-1.74, 0.42, 1.04, 1.1, 0.82, 0.79, 0.72], [-1.42, 0.38, 1.05, 1.58, 0.84, 0.8, 0.62], [-0.5, 0.36, 1.05, 1.64, 0.84, 0.8, 0.63],
      [0.24, 0.36, 1.04, 1.59, 0.84, 0.8, 0.61], [0.78, 0.38, 1.02, 1.08, 0.84, 0.8, 0.72], [1.68, 0.42, 0.98, 1.03, 0.82, 0.78, 0.7], [1.8, 0.54, 0.92, 0.97, 0.78, 0.76, 0.68],
    ],
    glass: [1, 4],
    windows: [[[-1.5, 1.1], [-1.32, 1.52], [-0.5, 1.55], [-0.5, 1.09]], [[-0.38, 1.09], [-0.38, 1.55], [0.2, 1.53], [0.62, 1.09]]],
    screen: [1.12, 1.55, 0.7, 0.57], rear: [1.14, 1.54, 0.68, 0.58],
    lamp: [0.06, 0.72, 0.94], lampIn: 0.42, tail: [0.07, 0.62, 0.98, 0.62], grille: [0.4, 0.68, 0.94, 12], bump: [0.5, 0.62], plate: [0.46, 0.66],
  },
  saloon({
    name: 'astra', long: 4.11, wide: 1.71, high: 1.42, wheel: 0.31, axles: [1.24, -1.36], belt: 0.93, sill: 0.24, bumper: 'body', trim: 0.5,
    doors: [-1.0, -0.12, 0.92], bonnet: [1.12, 1.86],
    skin: [
      [-2.04, 0.36, 0.84, 0.9, 0.7, 0.7, 0.62], [-1.94, 0.22, 0.97, 1.02, 0.82, 0.8, 0.68], [-1.52, 0.2, 0.96, 1.34, 0.85, 0.82, 0.58], [-0.5, 0.19, 0.95, 1.42, 0.855, 0.83, 0.6],
      [0.16, 0.19, 0.94, 1.38, 0.855, 0.83, 0.59], [1.0, 0.2, 0.9, 0.96, 0.85, 0.81, 0.7], [1.72, 0.22, 0.76, 0.81, 0.8, 0.76, 0.66], [1.98, 0.24, 0.62, 0.66, 0.68, 0.64, 0.54], [2.05, 0.3, 0.5, 0.54, 0.56, 0.54, 0.46],
    ],
    glass: [1, 4],
    windows: [[[-1.56, 1.02], [-1.4, 1.28], [-1.1, 1.32], [-1.06, 1.0]], [[-1.0, 1.0], [-1.04, 1.32], [-0.16, 1.36], [-0.12, 0.98]], [[-0.02, 0.98], [-0.06, 1.36], [0.16, 1.33], [0.82, 0.96]]],
    screen: [0.98, 1.35, 0.7, 0.56], rear: [1.03, 1.32, 0.66, 0.55],
    lamp: [0.42, 0.62, 0.77], lampIn: 0.36, tail: [0.16, 0.74, 1.0, 0.58], grille: [0.32, 0.64, 0.74, 3], bump: [0.34, 0.56], plate: [0.44, 0.5],
  }),
  saloon({
    name: 'benz', long: 4.68, wide: 1.79, high: 1.43, wheel: 0.325, axles: [1.42, -1.36], belt: 0.93, sill: 0.23, bumper: 'body', trim: 0.5, chrome: true,
    doors: [-1.0, -0.06, 1.0], bonnet: [1.18, 2.12],
    skin: [
      [-2.32, 0.36, 0.86, 0.9, 0.74, 0.74, 0.62], [-2.2, 0.22, 0.95, 1.0, 0.86, 0.83, 0.7], [-1.62, 0.2, 0.96, 1.02, 0.89, 0.86, 0.72], [-0.98, 0.19, 0.96, 1.36, 0.895, 0.87, 0.58],
      [-0.3, 0.18, 0.95, 1.43, 0.895, 0.87, 0.6], [0.3, 0.18, 0.94, 1.38, 0.895, 0.87, 0.59], [1.08, 0.2, 0.92, 0.97, 0.89, 0.85, 0.74], [2.02, 0.22, 0.8, 0.85, 0.85, 0.8, 0.68], [2.26, 0.24, 0.72, 0.76, 0.74, 0.7, 0.58], [2.34, 0.32, 0.6, 0.64, 0.62, 0.6, 0.5],
    ],
    glass: [2, 5],
    windows: [[[-1.38, 1.01], [-1.0, 1.3], [-0.14, 1.36], [-0.12, 0.99]], [[-0.02, 0.99], [-0.04, 1.37], [0.28, 1.34], [0.9, 0.97]]],
    screen: [0.99, 1.35, 0.74, 0.56], rear: [1.04, 1.33, 0.7, 0.54],
    lamp: [0.3, 0.6, 0.77], lampIn: 0.42, tail: [0.2, 0.68, 0.88, 0.5], grille: [0.36, 0.58, 0.8, 5], bump: [0.32, 0.56], plate: [0.4, 0.74], hatch: [-0.5, 0.0],
  }),
  saloon({
    name: 'camry', long: 4.72, wide: 1.8, high: 1.47, wheel: 0.33, axles: [1.42, -1.34], belt: 0.96, sill: 0.24, bumper: 'body',
    doors: [-1.02, -0.04, 1.04], bonnet: [1.26, 2.02],
    skin: [
      [-2.34, 0.38, 0.92, 0.97, 0.74, 0.73, 0.62], [-2.2, 0.24, 1.02, 1.07, 0.86, 0.83, 0.7], [-1.74, 0.21, 1.01, 1.08, 0.89, 0.86, 0.7], [-0.92, 0.19, 0.98, 1.41, 0.9, 0.87, 0.58],
      [-0.25, 0.18, 0.97, 1.47, 0.9, 0.87, 0.6], [0.32, 0.18, 0.96, 1.43, 0.9, 0.87, 0.59], [1.22, 0.2, 0.92, 0.98, 0.89, 0.85, 0.72], [2.0, 0.22, 0.78, 0.83, 0.82, 0.78, 0.64], [2.26, 0.24, 0.66, 0.7, 0.7, 0.66, 0.54], [2.36, 0.32, 0.54, 0.58, 0.56, 0.54, 0.46],
    ],
    glass: [2, 5],
    windows: [[[-1.46, 1.05], [-0.98, 1.34], [-0.12, 1.41], [-0.1, 1.01]], [[0.0, 1.01], [-0.02, 1.41], [0.3, 1.38], [1.0, 1.0]]],
    screen: [1.0, 1.39, 0.74, 0.56], rear: [1.1, 1.38, 0.68, 0.54],
    lamp: [0.46, 0.62, 0.79], lampIn: 0.4, tail: [0.22, 0.78, 1.0, 0.46], grille: [0.42, 0.58, 0.7, 4], bump: [0.32, 0.55], plate: [0.42, 0.8],
  }),
  saloon({
    name: 'jeep', long: 4.7, wide: 1.86, high: 1.83, wheel: 0.385, axles: [1.42, -1.3], belt: 1.12, sill: 0.42, bumper: 'body', trim: 0.62,
    doors: [-1.02, -0.02, 1.0], bonnet: [1.2, 2.1], rails: [-1.8, 0.3],
    skin: [
      [-2.3, 0.5, 1.08, 1.16, 0.8, 0.8, 0.72], [-2.22, 0.42, 1.14, 1.24, 0.88, 0.85, 0.76], [-2.0, 0.38, 1.15, 1.75, 0.91, 0.88, 0.66], [-0.7, 0.36, 1.14, 1.83, 0.92, 0.89, 0.67],
      [0.36, 0.36, 1.13, 1.78, 0.92, 0.89, 0.66], [1.08, 0.36, 1.1, 1.17, 0.92, 0.87, 0.78], [2.02, 0.4, 1.02, 1.08, 0.88, 0.83, 0.72], [2.26, 0.44, 0.9, 0.95, 0.8, 0.77, 0.66], [2.34, 0.54, 0.74, 0.79, 0.72, 0.7, 0.6],
    ],
    glass: [1, 4],
    windows: [[[-2.02, 1.2], [-1.86, 1.68], [-1.14, 1.72], [-1.1, 1.18]], [[-1.02, 1.18], [-1.02, 1.72], [-0.1, 1.74], [-0.08, 1.17]], [[0.02, 1.17], [0.0, 1.74], [0.34, 1.7], [0.9, 1.15]]],
    screen: [1.18, 1.72, 0.76, 0.62], rear: [1.24, 1.7, 0.7, 0.6],
    lamp: [0.3, 0.76, 0.98], lampIn: 0.5, tail: [0.16, 0.76, 1.16, 0.7], grille: [0.46, 0.72, 0.98, 5], bump: [0.5, 0.68], plate: [0.56, 0.92],
  }),
]

// Which of them a car of the fleet (carBodies.js) looks like from afar.
const likes = {
  lada: 'lada07 priora', niva: 'niva nivaUp', astra: 'astra tiida zafira', benz: 'w211 w203',
  jeep: 'rav4 rx cx5 gclass song id4 modely l9 zeekr',
}
const simple = new Map(Object.entries(likes).flatMap(([name, list]) => list.split(' ').map((q) => [q, bodies.findIndex((b) => b.name === name)])))
const saloonShape = bodies.findIndex((b) => b.name === 'camry')
export const simpleOf = (body) => simple.get(body) ?? saloonShape

// Folds a body for the distance: corners, normals, colours and places on the sheet. The
// painted sheet does the rest. Close by the real cars of carFleet.js stand there instead.
// "lay" is the first car sheet of yardPaint.js, the wheels have the one behind the last car.
export function buildCar(shape, n, lay) {
  const b = bodies[n],
    layer = lay + n
  const U = (z) => (z + span / 2) / span
  const on = {
    side: (x, y, z) => [U(z), ((1 - y / tall) * 182) / 512],
    top: (x, y, z) => [U(z), (182 + ((x + broad / 2) / broad) * 182) / 512],
    nose: (x, y) => [((x + broad / 2) / broad) * 0.5, (364 + 148 * (1 - y / tall)) / 512],
    tail: (x, y) => [((-x + broad / 2) / broad) * 0.5 + 0.5, (364 + 148 * (1 - y / tall)) / 512],
  }
  // Half a section, from the sill to the middle of the roof.
  const ring = ([z, lo, mid, hi, w0, , w2]) => [
    [w0 * 0.94, lo, z],
    [w0, lo + (mid - lo) * 0.55, z],
    [w2, hi - Math.min(0.045, (hi - mid) * 0.3), z],
    [0, hi + 0.024, z],
  ]
  const [g0, g1] = b.glass,
    end = b.skin.length - 1
  // A sloping nose needs the section where the lamps begin, a square one the last.
  const brow = b.skin[end][0] - b.skin[end - 2][0] < 0.5 ? end - 2 : end - 1
  const picked = [...new Set([0, g0, g0 + 1, g1, g1 + 1, brow, end])],
    rings = picked.map((k) => ring(b.skin[k])),
    kinds = picked.map((k) => b.glass.indexOf(k)),
    last = rings.length - 1
  const lampTop = b.lamp[2] + 0.04,
    tailTop = b.tail[2] + 0.04
  // Which drawing a face shows: whatever it looks at. Lamps and grille reach round
  // the corners and up the slope of the bonnet.
  const drawing = (pts) => {
    const u = [0, 1, 2].map((q) => pts[1][q] - pts[0][q]),
      v = [0, 1, 2].map((q) => pts[2][q] - pts[0][q])
    const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
      l = Math.hypot(...m) || 1,
      low = Math.min(...pts.map((p) => p[1])),
      nz = m[2] / l
    if (nz > 0.4 && low < lampTop - 0.05) return 'nose'
    if (nz < -0.4 && low < tailTop - 0.05) return 'tail'
    return Math.abs(m[1] / l) > 0.6 ? 'top' : 'side'
  }
  for (const s of [1, -1]) {
    const m = (p) => [p[0] * s, p[1], p[2]]
    const face = (p, q, r, t, where) => {
      const list = s > 0 ? [p, q, r, t] : [p, t, r, q]
      shape.face(list.map(m), list.map(m).map((v) => on[where](...v)), { layer, slot: 1, mode: 1, smooth: 0.62 })
    }
    for (let k = 0; k < last; k++) {
      const a = rings[k],
        d = rings[k + 1]
      for (let q = 0; q < a.length - 1; q++) {
        // From the third corner upwards a section belongs to the window, not to the pillar.
        const where = kinds[k] < 0 ? drawing([a[q], a[q + 1], d[q + 1]]) : q > 1 ? (kinds[k] ? 'nose' : 'tail') : 'side'
        face(a[q], a[q + 1], d[q + 1], d[q], where)
      }
    }
    for (const [k, where] of [[0, 'tail'], [last, 'nose']]) {
      const a = rings[k],
        foot = [0, a[0][1], a[0][2]],
        top = a.at(-1)
      // Strips from the skin to the middle, so that the lamps are not bent.
      for (let q = 0; q < a.length - 2; q++) {
        const inner = (p) => (p === a[0] ? foot : [0, Math.min(p[1], top[1]), p[2]])
        const quad = [inner(a[q]), a[q], a[q + 1], inner(a[q + 1])]
        const pts = (!!k === s > 0 ? quad : quad.reverse()).map(m)
        shape.face(pts, pts.map((v) => on[where](...v)), { layer, slot: 1, mode: 1, smooth: 0.62 })
      }
    }
    const rim = b.old ? n % 2 : 2 + (n % 2),
      N = 6
    for (const z of b.axles) {
      const p = (q) => [s * (b.wide / 2 + 0.012), b.wheel + Math.cos((q / N) * 6.2832) * b.wheel, z + Math.sin((q / N) * 6.2832) * b.wheel]
      const uv = (q) => [((rim % 2) + 0.5 + Math.sin((q / N) * 6.2832) * 0.48) / 2, (Math.floor(rim / 2) + 0.5 - Math.cos((q / N) * 6.2832) * 0.48) / 2]
      for (let q = 1; q < N - 1; q++) {
        const row = s > 0 ? [0, q + 1, q] : [q, q + 1, 0]
        shape.face(row.map(p), row.map(uv), { layer: lay + bodies.length })
      }
    }
  }
  return shape
}
