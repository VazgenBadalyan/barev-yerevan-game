// What each kind of drinking fountain looks like, from close by (fine) and from beyond 25
// metres. Metres; x right, z to the person who drinks, y up from the floor. The sizes come
// from photographs, see ideas/animals/PULPULAKS.md. How much room each one takes and where
// its water is stands in pulpulakSizes.js, keep the two together.
import { Clay, circle, grow, signs, square, stuff } from './pulpulakClay.js'
import { northSpots, sevenRing } from './pulpulakSizes.js'

const { sin, cos, PI, abs } = Math
const TAU = 2 * PI
const under = -0.14 // stones go into the ground, the street is never quite level

const grey = 0x74777a, tray = 0x54575a

// A stone that gets wider or narrower to the top, with a square tray in it.
function upright(clay, { foot, top, high, hollow, deep = 0.045, colour = grey, kind = stuff.basalt, c = [0.007, 0.007], oval, sign, drip = 0.55, more = 5, rim = 0.004 }) {
  const { fine } = clay
  const n = fine ? more : 1, steps = fine ? 7 : 1
  const ring = (k) => square(foot[0] + (top[0] - foot[0]) * k, foot[1] + (top[1] - foot[1]) * k, c[0] + (c[1] - c[0]) * k, n)
  const levels = [{ y: under, ring: ring(0), run: high / drip }]
  for (let i = 0; i <= steps; i++) {
    const k = i / steps, y = k * (high - rim)
    levels.push({ y, ring: ring(k), run: (high - y) / drip, wet: 0 })
  }
  const look = { colour, stuff: kind, sign }
  const edge = square(top[0] - 2 * rim, top[1] - 2 * rim, c[1], n)
  const inside = oval ? circle(1, fine ? 32 : 12).map(([x, z]) => [(x * hollow[0]) / 2, (z * hollow[1]) / 2]) : square(hollow[0], hollow[1], 0.012, fine ? 2 : 1)
  levels.push({ y: high, ring: edge, run: -1, wet: 0.55 })
  if (!fine) {
    levels.push({ y: high, ring: inside, wet: 1, colour: tray })
    clay.loft(look, levels)
    return clay.pool(inside, high - 0.004, 0x3d4042)
  }
  const slope = oval ? 0.72 : 0.94
  levels.push(
    { y: high, ring: grow(inside, 1.02), wet: 0.8 },
    { y: high - 0.006, ring: inside, wet: 1, colour: tray },
    { y: high - deep * 0.6, ring: grow(inside, oval ? 0.92 : 0.97), wet: 1 },
    { y: high - deep, ring: grow(inside, slope), wet: 1 },
  )
  clay.loft(look, levels)
  return clay.pool(grow(inside, slope + 0.03), high - deep + 0.012, 0x4b4a45)
}

const pillar = (clay) => {
  upright(clay, { foot: [0.25, 0.25], top: [0.3, 0.3], high: 0.92, hollow: [0.225, 0.225], colour: 0x64645f, drip: 0.75 })
  clay.nozzle(0, 0.875, 0, 0.085)
}
const slab = (sign, oval) => (clay) => {
  upright(clay, {
    foot: [0.31, 0.2], top: [0.45, 0.26], high: 0.95, hollow: oval ? [0.36, 0.185] : [0.375, 0.185], deep: oval ? 0.06 : 0.05, oval, sign,
    colour: 0x686a6b, drip: 0.62, more: 6,
  })
  clay.nozzle(0, oval ? 0.895 : 0.905, 0, oval ? 0.07 : 0.075, { r: 0.015, ...(oval && { colour: 0x6d6558 }) })
}

// Half a ball on a pillar that is a cross from above.
const bowl = (clay) => {
  const { fine } = clay
  const a = 0.21, b = 0.13, m = fine ? 0.012 : 0
  const cross = fine
    ? [[b, a - m], [b, b + m], [b + m, b], [a - m, b], [a, b - m], [a, m - b], [a - m, -b], [b + m, -b], [b, -b - m], [b, m - a], [b - m, -a], [m - b, -a], [-b, m - a], [-b, -b - m], [-b - m, -b], [m - a, -b], [-a, m - b], [-a, b - m], [m - a, b], [-b - m, b], [-b, b + m], [-b, a - m], [m - b, a], [b - m, a]]
    : [[b, a], [b, b], [a, b], [a, -b], [b, -b], [b, -a], [-b, -a], [-b, -b], [-a, -b], [-a, b], [-b, b], [-b, a]]
  const steps = fine ? [under, 0, 0.12, 0.26, 0.4, 0.62] : [under, 0.62]
  clay.loft({ colour: 0x77736d, stuff: stuff.plain }, steps.map((y) => ({ y, ring: cross, run: 0.5 + (0.6 - y) * 0.9 })))
  const n = fine ? 48 : 14
  const outside = fine
    ? [[0.02, 0.556], [0.17, 0.558], [0.235, 0.572], [0.3, 0.604], [0.355, 0.648], [0.398, 0.7], [0.426, 0.752], [0.439, 0.802], [0.44, 0.815]]
    : [[0.02, 0.556], [0.24, 0.575], [0.4, 0.7], [0.44, 0.815]]
  const inside = fine
    ? [[0.434, 0.82, 0.25], [0.33, 0.82, 0.5], [0.232, 0.82, 0.95], [0.224, 0.812, 1], [0.21, 0.77, 1], [0.17, 0.735, 1], [0.1, 0.722, 1]]
    : [[0.434, 0.82, 0.3], [0.23, 0.82, 1]]
  clay.turned({ colour: 0x4d4e50, stuff: stuff.lava }, [...outside.map(([r, y]) => [r, y, 0, 0.25 + (0.82 - y) * 2.8]), ...inside], n)
  clay.pool(circle(fine ? 0.2 : 0.23, fine ? 32 : 12), fine ? 0.757 : 0.817, 0x2b2c2b)
  clay.nozzle(0, 0.735, 0, 0.1, { r: 0.016 })
}

// A round shaft with a wave cut in it, under a square head.
const column = (clay) => {
  const { fine } = clay, n = fine ? 40 : 12, more = fine ? 4 : 1
  clay.block({ colour: 0x86827a, stuff: stuff.plain }, 0.62, 0.62, under, 0.08 - under, { c: 0.01, more, wet: 0.3 })
  const shaft = { colour: 0x928d82, stuff: stuff.plain, sign: { kind: signs.waves, side: 'round' } }
  clay.turned(shaft, fine ? [[0.2, 0.07, 0, 1.3], [0.2, 0.4, 0, 0.9], [0.2, 0.75, 0, 0.4]] : [[0.2, 0.07, 0, 1.3], [0.2, 0.75, 0, 0.4]], n)
  const head = { colour: 0x8f8a7f, stuff: stuff.plain, sign: { kind: signs.arches, side: 'round', y: 0.745 } }
  const hole = circle(0.212, fine ? 36 : 12)
  clay.loft(head, [
    { y: 0.74, ring: square(0.38, 0.38, 0.01, more) },
    { y: 0.74, ring: square(0.5, 0.5, 0.012, more), run: 0.55 },
    { y: 0.8, ring: square(0.55, 0.55, 0.012, more), run: 0.35 },
    { y: 0.912, ring: square(0.6, 0.6, 0.012, more), run: 0.05 },
    { y: 0.92, ring: square(0.588, 0.588, 0.012, more), wet: 0.35 },
    { y: 0.92, ring: hole, wet: 1, colour: tray, sign: null },
    ...(fine ? [{ y: 0.9, ring: grow(hole, 0.97), wet: 1 }, { y: 0.86, ring: grow(hole, 0.9), wet: 1 }] : []),
  ])
  clay.pool(fine ? grow(hole, 0.94) : hole, fine ? 0.88 : 0.917, 0x45463f)
  clay.nozzle(0, 0.855, 0, 0.1, { r: 0.016, colour: 0xc9c9c2 })
}

const vase = (clay) => {
  const n = clay.fine ? 36 : 12, look = { colour: 0xb3a596, stuff: stuff.marble }
  const wide = [
    [0.108, under], [0.106, 0.01], [0.118, 0.12], [0.146, 0.28], [0.174, 0.43], [0.19, 0.55], [0.193, 0.6], [0.191, 0.632],
    [0.178, 0.645], [0.18, 0.655], [0.168, 0.69], [0.142, 0.727], [0.118, 0.75], [0.112, 0.775], [0.118, 0.8], [0.148, 0.818], [0.152, 0.83], [0.152, 0.858], [0.146, 0.87],
  ].filter((_, i) => clay.fine || i % 3 === 0 || i === 18)
  clay.turned(look, [
    ...wide.map(([r, y]) => [r, y, 0, (0.87 - y) / 0.7]),
    [0.102, 0.87, 0.9], [0.098, 0.862, 1], [0.09, 0.835, 1],
  ], n)
  clay.pool(circle(0.097, n), 0.848, 0x5a5248)
  clay.nozzle(0, 0.84, 0, 0.07, { r: 0.017 })
}
// The other vase: a square foot runs into a round shoulder, which leaves four long
// triangles. Their edges stand out a little.
const facets = (clay) => {
  const { fine } = clay, n = fine ? 48 : 12, look = { colour: 0x564b43, stuff: stuff.plain }
  const h = 0.122, r = 0.198, low = 0.02, apex = 0.7
  const round = (y) => [y, (0.9 - y) / 0.8]
  clay.loft(look, [{ y: under, ring: square(2 * h - 0.01, 2 * h - 0.01, 0.002, 1), run: 1.2 }, { y: low, ring: square(2 * h, 2 * h, 0.002, 1), run: 1.1 }])
  for (let side = 0; side < 4; side++) {
    const s = sin((side * PI) / 2), c = cos((side * PI) / 2)
    const at = (u, y, d, run) => [u * c + d * s, y, d * c - u * s, 0, run, u + side * 0.3, 0, 0]
    // The flat triangle, in steps so that the streaks on it are not bent.
    const steps = fine ? 5 : 1, edge = 0.007
    const flat = (k, out) => {
      const y = low + (apex - low) * k, w = (h - out) * (1 - k)
      return [y, w, h + (r * 1.01 - h) * k + (out ? 0 : edge * (1 - k))]
    }
    for (let i = 0; i < steps; i++) {
      const [y0, w0, d0] = flat(i / steps, 0.007), [y1, w1, d1] = flat((i + 1) / steps, 0.007)
      clay.quad(at(-w0, y0, d0, round(y0)[1]), at(w0, y0, d0, round(y0)[1]), at(w1, y1, d1, round(y1)[1]), at(-w1, y1, d1, round(y1)[1]), { ...look, colour: 0x72655a, group: side + 1 })
      if (!fine) continue
      const [, v0, e0] = flat(i / steps, 0), [, v1, e1] = flat((i + 1) / steps, 0)
      for (const m of [-1, 1]) {
        const p = [at(m * w0, y0, d0, 1), at(m * v0, y0, e0, 1), at(m * v1, y1, e1, 1), at(m * w1, y1, d1, 1)]
        clay.quad(...(m < 0 ? p.reverse() : p), { ...look, colour: 0x857a6d, group: 9 })
      }
    }
    // The part of a cone between two triangles, from one corner of the foot.
    const fan = fine ? 12 : 3
    for (let i = 0; i < fan; i++) {
      const [a, b] = [i, i + 1].map((k) => ((side + k / fan) * PI) / 2)
      const top = (g) => [sin(g) * r, apex, cos(g) * r, 0, round(apex)[1], g * r, 0, 0]
      const [cx, cz] = [h * s + h * c, h * c - h * s]
      clay.tri([cx, low, cz, 0, 1.1, ((a + b) / 2) * r, 0, 0], top(b), top(a), look)
    }
  }
  clay.loft(look, [
    { y: apex, ring: circle(r, n), run: 0.25 },
    { y: 0.77, ring: circle(0.203, n), run: 0.14, colour: 0x47413c },
    { y: 0.82, ring: circle(0.194, n), run: 0.07 },
    { y: 0.862, ring: circle(0.168, n), run: 0.02 },
    { y: 0.875, ring: circle(0.15, n), wet: 0.7 },
    { y: 0.875, ring: circle(0.108, n), wet: 1 },
    { y: 0.84, ring: circle(0.095, n), wet: 1 },
  ])
  clay.pool(circle(0.103, n), 0.856, 0x332d2a)
  clay.nozzle(0, 0.845, 0, 0.07, { r: 0.017 })
}

const table = (clay) => {
  const { fine } = clay, more = fine ? 4 : 1
  const look = { colour: 0xa99a7d, stuff: stuff.travertine }
  clay.block({ ...look, colour: 0x8f7d5d }, 0.42, 0.42, under, 0.05 - under, { more, wet: 0.7 })
  const w = [0.35, 0.33]
  if (fine) {
    // One shallow sunken panel on each side of the body.
    clay.loft(look, [{ y: 0.05, ring: square(w[0], w[0], 0.004, 1), run: 1.1 }, { y: 0.62, ring: square(w[0], w[0], 0.004, 1), run: 0.5 }])
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2, s = sin(a), c = cos(a)
      const at = (u, y, d) => [u * c + d * s, y, -u * s + d * c, 0, 0.5 + (0.62 - y), u + i, 0, 0]
      const o = [[-0.125, 0.11], [0.125, 0.11], [0.125, 0.565], [-0.125, 0.565]], d = 0.1752
      // The frame around the panel stands out by a finger's breadth.
      const rim = [[-0.175, 0.05], [0.175, 0.05], [0.175, 0.62], [-0.175, 0.62]]
      for (let k = 0; k < 4; k++) {
        const m = (k + 1) % 4
        clay.quad(at(...rim[k], d + 0.012), at(...rim[m], d + 0.012), at(...o[m], d + 0.012), at(...o[k], d + 0.012), look)
        clay.quad(at(...o[k], d + 0.012), at(...o[m], d + 0.012), at(o[m][0] * 0.95, o[m][1] + (k > 0 && k < 3 ? -0.006 : 0.006), d), at(o[k][0] * 0.95, o[k][1] + (k > 1 ? -0.006 : 0.006), d), { ...look, colour: 0x9c8d6e })
      }
    }
  } else clay.block(look, 0.37, 0.37, 0.05, 0.57, { run: 0.5 })
  clay.block({ ...look, colour: 0xaf9f80 }, 0.41, 0.41, 0.62, 0.032, { more, run: 0.5 })
  if (fine) clay.block({ ...look, colour: 0x4d4334 }, 0.3, 0.3, 0.65, 0.03)
  const plate = 0.58, hole = circle(0.15, fine ? 36 : 12)
  clay.loft(look, [
    { y: 0.672, ring: square(0.33, 0.33, 0.005, more), run: 0.6 },
    { y: 0.73, ring: square(0.335, 0.335, 0.005, more), run: 0.55 },
    { y: 0.735, ring: square(0.39, 0.39, 0.006, more), run: 0.5 },
    { y: 0.752, ring: square(0.43, 0.43, 0.006, more), run: 0.45 },
    { y: 0.78, ring: square(0.52, 0.52, 0.008, more), run: 0.4 },
    { y: 0.782, ring: square(plate - 0.012, plate - 0.012, 0.01, more), colour: 0xb5a68a, run: 0.3 },
    { y: 0.79, ring: square(plate, plate, 0.01, more), run: 0.15 },
    { y: 0.843, ring: square(plate, plate, 0.01, more), run: 0 },
    { y: 0.85, ring: square(plate - 0.012, plate - 0.012, 0.01, more), wet: 0.12 },
    { y: 0.85, ring: hole, wet: 0.8, colour: 0xa59472 },
    { y: 0.836, ring: grow(hole, 0.72), wet: 1 },
    { y: 0.831, ring: grow(hole, 0.42), wet: 1 },
  ].filter((_, i) => fine || ![1, 2, 4, 6, 10].includes(i)))
  // An iron grate with the mouth in its middle.
  clay.pool(circle(0.072, fine ? 24 : 8), 0.8335, 0x1c1a17)
  if (fine) for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12
    clay.block({ colour: 0x3a3631, stuff: stuff.metal }, 0.011, 0.011, 0.828, 0.0085, { x: sin(a) * 0.048, z: cos(a) * 0.048, c: 0.002 })
  }
  clay.nozzle(0, 0.83, 0, 0.042, { r: 0.012 })
}

// Two polished prisms, the low one for children (and every dog).
const pair = (clay) => {
  const { fine } = clay
  for (const [x, z, w, h, r, colour] of [[0.17, 0, 0.28, 0.95, 0.1, 0x4b4d50], [-0.14, 0.06, 0.3, 0.66, 0.12, 0x434548]]) {
    const more = fine ? 3 : 1, hole = circle(r, fine ? 24 : 8, x, z)
    clay.loft({ colour, stuff: stuff.polished }, [
      { y: under, ring: square(w, w, 0.008, more, x, z), run: 1.4 },
      { y: h - 0.17, ring: square(w, w, 0.008, more, x, z), run: 0.35 },
      { y: h - 0.006, ring: square(w - 0.012, w - 0.012, 0.062, more, x, z), run: 0 },
      { y: h, ring: square(w - 0.024, w - 0.024, 0.058, more, x, z), wet: 0.5 },
      { y: h, ring: hole, wet: 1, colour: 0x45484b },
      ...(fine ? [{ y: h - 0.03, ring: grow(hole, 0.9, x, z), wet: 1 }, { y: h - 0.046, ring: grow(hole, 0.6, x, z), wet: 1 }] : []),
    ])
    clay.pool(fine ? grow(hole, 0.92, x, z) : hole, h - (fine ? 0.026 : 0.003), 0x303234, x, z)
    clay.nozzle(x, h - 0.045, z, 0.085, { r: 0.013 })
  }
}

// A stone with a cross, a pipe out of it and a basin in front.
const wall = (clay) => {
  const { fine } = clay, more = fine ? 6 : 1
  const red = { colour: 0x7d6b64, stuff: stuff.tuff }
  clay.block({ ...red, colour: 0x5f524c }, 0.84, 0.74, under, 0.14 - under, { z: 0.02, c: 0.012, more, wet: 0.35 })
  const sign = { kind: signs.khachkar, y: 1.14, size: 0.3 }
  clay.loft({ ...red, sign }, [
    { y: 0.13, ring: square(0.6, 0.23, 0.008, more, 0, -0.16) },
    { y: 0.6, ring: square(0.605, 0.23, 0.008, more, 0, -0.16) },
    { y: 1.2, ring: square(0.612, 0.23, 0.008, more, 0, -0.16) },
    { y: 1.74, ring: square(0.62, 0.232, 0.008, more, 0, -0.16) },
    { y: 1.75, ring: square(0.66, 0.29, 0.008, more, 0, -0.145) },
    { y: 1.89, ring: square(0.67, 0.31, 0.008, more, 0, -0.14) },
    { y: 1.9, ring: square(0.65, 0.29, 0.008, more, 0, -0.14) },
    { y: 1.9, ring: square(0.01, 0.01, 0.001, more, 0, -0.14) },
  ])
  const hole = square(0.5, 0.29, 0.03, fine ? 3 : 1, 0, 0.18)
  clay.loft({ ...red, colour: 0x6c5c55 }, [
    { y: 0.13, ring: square(0.62, 0.42, 0.01, more, 0, 0.165), run: 0.9 },
    { y: 0.4, ring: square(0.66, 0.46, 0.01, more, 0, 0.17), run: 0.1 },
    { y: 0.452, ring: square(0.66, 0.46, 0.01, more, 0, 0.17), run: 0 },
    { y: 0.46, ring: square(0.645, 0.445, 0.01, more, 0, 0.17), wet: 0.75 },
    { y: 0.46, ring: hole, wet: 1, colour: 0x5d4038 },
    { y: 0.4, ring: grow(hole, 0.94, 0, 0.18), wet: 1 },
  ])
  clay.pool(grow(hole, 0.97, 0, 0.18), 0.43, 0x2f2a27, 0, 0.17)
  // The pipe, with a collar where it leaves the stone.
  const n = fine ? 10 : 5, along = (r, z) => Array.from({ length: n }, (_, i) => [sin((i * TAU) / n) * r, 0.86 + cos((i * TAU) / n) * r, z])
  const steps = fine ? [[0.03, -0.05], [0.03, -0.035], [0.015, -0.034], [0.015, 0.075], [0.012, 0.076], [0.011, 0.04]] : [[0.015, -0.05], [0.015, 0.075], [0.001, 0.075]]
  for (let i = 0; i + 1 < steps.length; i++) {
    const p = along(...steps[i]), q = along(...steps[i + 1])
    for (let k = 0; k < n; k++) {
      const m = (k + 1) % n, c = ([x, y, z]) => [x, y, z, 0, -1, 0, 0, 0]
      clay.quad(c(p[k]), c(q[k]), c(q[m]), c(p[m]), { colour: 0xa08a5a, stuff: stuff.metal })
    }
  }
}

// ------------------------------------------------------------ the well-known ones

// Republic Square, 1965: seven round bowls in a ring on one drum.
const seven = (clay) => {
  const { fine } = clay, n = fine ? 30 : 12
  // Basalt slabs around it, flush with the square so that nobody stands inside them.
  const slabs = { colour: 0x5b5d60, stuff: stuff.basalt, sign: { kind: signs.slabs, side: 'top' } }
  clay.loft(slabs, [
    { y: -0.05, ring: square(4.5, 4.5, 0.01, 1) },
    { y: 0.024, ring: square(4.5, 4.5, 0.01, 1), wet: 0 },
    { y: 0.03, ring: square(4.488, 4.488, 0.01, 1), wet: 0 },
    ...(fine ? [{ y: 0.03, ring: circle(1.05, 24), wet: 0.35 }] : []),
    { y: 0.03, ring: circle(0.69, fine ? 24 : 12), wet: 0.9 },
  ])
  const drum = fine ? [[0.7, 0], [0.7, 0.2], [0.7, 0.42], [0.69, 0.5]] : [[0.7, 0], [0.7, 0.5]]
  clay.turned({ colour: 0x625a50, stuff: stuff.lava }, drum.map(([r, y]) => [r, y, 0.35, 0.25 + (0.5 - y) * 0.9]), fine ? 40 : 14)
  // The floor between the bowls: seven petals, thin water, brown and green from iron and moss.
  const m = fine ? 56 : 14
  if (fine) {
    const petal = (k, y) => ({
      y: (x, z) => y + 0.016 * k * abs(cos(3.5 * Math.atan2(x, z))),
      ring: circle(0.07 + 0.47 * k, m),
      wet: 1,
    })
    const floor = { stuff: stuff.water, cut: 1 }
    const rows = [petal(1, 0.55), petal(0.72, 0.557), petal(0.4, 0.56), petal(0, 0.566)]
    ;[0x33381f, 0x4f3c22, 0x453a27].forEach((colour, i) => clay.loft({ ...floor, colour }, [rows[i], rows[i + 1]]))
    clay.turned({ colour: 0xa89a7e, stuff: stuff.metal }, [[0.07, 0.562], [0.062, 0.578], [0.045, 0.59], [0.022, 0.597], [0, 0.598]], 16)
  } else clay.pool(circle(0.54, m), 0.56, 0x66582f, 0, 0, 1)
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7, x = sin(a) * sevenRing, z = cos(a) * sevenRing
    const stone = { colour: 0x686566, stuff: stuff.lava }
    const out = fine
      ? [[0.05, 0.282], [0.16, 0.291], [0.245, 0.333], [0.297, 0.402], [0.325, 0.487], [0.336, 0.6], [0.336, 0.828]]
      : [[0.05, 0.282], [0.23, 0.32], [0.33, 0.54], [0.336, 0.828]]
    const rim = fine
      ? [[0.329, 0.837, 0.5, -1, 0x6f6b62], [0.31, 0.84, 0.55], [0.238, 0.84, 0.85, -1, 0x5f6144], [0.229, 0.833, 1], [0.222, 0.79, 1, -1, 0x4c4e44], [0.205, 0.735, 1], [0.17, 0.7, 1]]
      : [[0.33, 0.84, 0.75], [0.23, 0.84, 1]]
    clay.turned(stone, [...out.map(([r, y]) => [r, y, 0, (0.84 - y) / 0.6]), ...rim], n, x, z)
    clay.pool(circle(fine ? 0.21 : 0.229, fine ? 28 : 10, x, z), fine ? 0.738 : 0.836, 0x2b2c29, x, z)
    // A stone foot brown with iron, and a bronze cup of ribs on it.
    const foot = fine ? [[0.112, 0.7], [0.098, 0.745], [0.08, 0.8], [0.073, 0.838], [0.066, 0.843], [0.03, 0.843]] : [[0.1, 0.8], [0.072, 0.84], [0.001, 0.845]]
    clay.turned({ colour: 0x7d5a34, stuff: stuff.lava }, foot.map(([r, y]) => [r, y, 0.9]), fine ? 18 : 8, x, z)
    const bronze = { colour: 0x5a5533, stuff: stuff.metal }
    if (fine) {
      const ribs = 11
      clay.turned(bronze, [[0.036, 0.842], [0.037, 0.858], [0.01, 0.862]], 10, x, z)
      clay.turned(bronze, [[0.062, 0.893], [0.068, 0.9], [0.0675, 0.916], [0.053, 0.917], [0.0605, 0.893]], 18, x, z)
      for (let k = 0; k < ribs; k++) {
        const b = (k * TAU) / ribs, s = sin(b), c = cos(b)
        const at = (r, y, t) => [x + s * r + c * t, y, z + c * r - s * t, 0, -1, 0, 0, 0]
        for (const [p, q, t] of [[[0.034, 0.852], [0.052, 0.868], 0.007], [[0.052, 0.868], [0.0625, 0.897], 0.0055]]) {
          clay.quad(at(...p, -t), at(...p, t), at(...q, t), at(...q, -t), bronze)
          clay.quad(at(p[0] - 0.006, p[1] + 0.004, t), at(p[0] - 0.006, p[1] + 0.004, -t), at(q[0] - 0.006, q[1] + 0.002, -t), at(q[0] - 0.006, q[1] + 0.002, t), bronze)
        }
      }
      clay.nozzle(x, 0.86, z, 0.125, { r: 0.0165, colour: 0x8c7648, ball: 0.0135 })
    } else {
      clay.turned(bronze, [[0.036, 0.842], [0.067, 0.905], [0.001, 0.9]], 8, x, z)
      clay.nozzle(x, 0.86, z, 0.13, { r: 0.014, colour: 0xa58a52 })
    }
  }
}

// Northern Avenue: one long speckled slab that seems to float, cones with steel balls on it.
const north = (clay) => {
  const { fine } = clay
  const stone = { colour: 0x565b5c, stuff: stuff.granite }
  clay.block({ colour: 0x3b3e40, stuff: stuff.granite }, 1, 2.5, under, 0.52 - under, { c: 0.004 })
  clay.block({ ...stone, colour: 0x595e5e }, 1.46, 0.75, under, 0.38 - under, { z: -1.455, c: 0.004, more: fine ? 4 : 1 })
  const w = 1.46, d = 3, y = 0.8, e = 0.004
  clay.loft(stone, [
    { y: 0.5, ring: square(1, 2.5, 0.004) },
    { y: 0.5, ring: square(w - 2 * e, d - 2 * e, 0.004), run: 1.3 },
    { y: 0.5 + e, ring: square(w, d, 0.004), run: 1.25 },
    { y: y - e, ring: square(w, d, 0.004), run: 0.4 },
    { y, ring: square(w - 2 * e, d - 2 * e, 0.004), wet: 0.5 },
  ])
  const X = w / 2 - e, Z = d / 2 - e, zs = [-Z, -0.705, 0, 0.705, Z]
  const at = (x, z, wet) => [x, y, z, wet, -1, 0, 0, 0]
  const top = { ...stone, colour: 0x4d5355 }
  for (const side of [-1, 1]) for (let k = 0; k < 4; k++) {
    const x0 = side < 0 ? -X : 0, x1 = side < 0 ? 0 : X, z0 = zs[k], z1 = zs[k + 1]
    const spot = northSpots.find(([x, z]) => x > x0 && x < x1 && z > z0 && z < z1)
    if (!spot) {
      clay.quad(at(x0, z1, 0.5), at(x1, z1, 0.5), at(x1, z0, 0.5), at(x0, z0, 0.5), top)
      continue
    }
    const [x, z] = spot, m = fine ? 5 : 2
    const frame = []
    for (const [p, q] of [[[x, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]], [[x0, z1], [x, z1]]])
      for (let i = 0; i < m; i++) frame.push([p[0] + ((q[0] - p[0]) * i) / m, p[1] + ((q[1] - p[1]) * i) / m])
    const n = fine ? 26 : 12
    clay.loft(top, [
      { y, ring: frame, wet: 0.5 },
      { y, ring: circle(0.256, n, x, z), wet: 1 },
      { y: y - 0.006, ring: circle(0.244, n, x, z), wet: 1, colour: 0x5a5a48 },
      ...(fine ? [{ y: y - 0.024, ring: circle(0.205, n, x, z), wet: 1 }] : []),
      { y: y - 0.03, ring: circle(0.15, n, x, z), wet: 1 },
    ])
    // The dish is full to a finger below the slab.
    const inner = circle(0.15, n, x, z), outer = circle(0.232, n, x, z)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, c = ([u, v], edge) => [u, y - 0.012, v, 1, edge, 0, u - x, v - z]
      clay.quad(c(outer[i], 1), c(outer[j], 1), c(inner[j], 0.4), c(inner[i], 0.4), { colour: 0x33332a, stuff: stuff.water, cut: 1 })
    }
    const cone = fine ? [[0.162, 0.77], [0.158, 0.782], [0.05, 0.897], [0.03, 0.92]] : [[0.162, 0.77], [0.03, 0.92]]
    clay.turned({ colour: 0x565b5d, stuff: stuff.granite }, cone.map(([r, h]) => [r, h, 0.85]), fine ? 26 : 10, x, z)
    const ball = 0.035, up = fine ? 5 : 3
    clay.turned({ colour: 0xc9cdd0, stuff: stuff.metal }, Array.from({ length: up + 1 }, (_, i) => {
      const a = PI * (0.3 + (0.7 * i) / up)
      return [sin(a) * ball, 0.94 - cos(a) * ball]
    }), fine ? 14 : 6, x, z)
  }
  // On the eighth place a flat relief of joined strokes. Not the real letters.
  if (fine) for (const [x, z, long, wide, turn] of [[0.27, -0.35, 0.44, 0.045, 0], [0.38, -0.35, 0.44, 0.045, 0], [0.49, -0.35, 0.44, 0.045, 0], [0.38, -0.545, 0.265, 0.045, 1], [0.435, -0.155, 0.155, 0.045, 1]])
    clay.block({ colour: 0x5a6061, stuff: stuff.granite }, turn ? long : wide, turn ? wide : long, 0.795, turn ? 0.0245 : 0.025, { x, z, c: 0.003, wet: 0.3 })
}

// Baghramyan Avenue: a flower cut in deep, edges cut off, more so at the foot.
const flower = (clay) => {
  upright(clay, {
    foot: [0.38, 0.2], top: [0.46, 0.25], high: 0.95, hollow: [0.39, 0.18], deep: 0.05, c: [0.034, 0.007],
    colour: 0x5c5f61, drip: 0.95, more: 6, sign: { kind: signs.flower, y: 0.755, size: 0.135 },
  })
  clay.nozzle(0, 0.9, 0, 0.1, { r: 0.0125, colour: 0xb9b8b2 })
}

// Saint Sarkis: three crosses side by side, the small ones on a quarter of a ring.
const sarkis = (clay) => {
  const { fine } = clay, more = fine ? 4 : 1
  const stone = { colour: 0x73736f, stuff: stuff.basalt }
  const deep = 0.3, half = deep / 2
  const hole = (x, w, h) => {
    const ring = square(w - 0.09, deep - 0.09, 0.012, fine ? 2 : 1, x)
    return [
      { y: h, ring: square(w - 0.012, deep - 0.012, 0.006, more, x), wet: 0.6, sign: null },
      { y: h, ring, wet: 1, colour: tray },
      ...(fine ? [{ y: h - 0.05, ring: grow(ring, 0.94, x), wet: 1 }] : []),
    ]
  }
  clay.block({ ...stone, colour: 0x66655f }, 0.64, 0.32, under, 0.1 - under, { more, wet: 0.45 })
  clay.loft({ ...stone, sign: { kind: signs.fans, y: 0.576, size: 0.21 } }, [
    { y: 0.1, ring: square(0.46, deep, 0.006, more), run: 1.7 },
    { y: 0.5, ring: square(0.46, deep, 0.006, more), run: 1.35 },
    { y: 0.944, ring: square(0.46, deep, 0.006, more), run: 0.2 },
    ...hole(0, 0.46, 0.95),
  ])
  clay.pool(square(0.36, 0.2, 0.012), fine ? 0.915 : 0.946, 0x3d3b36)
  clay.nozzle(0, 0.905, 0, 0.075)
  for (const side of [-1, 1]) {
    const x = side * 0.41
    clay.loft({ ...stone, colour: 0x7a7a76, sign: { kind: signs.fans, y: 0.612, x, size: 0.138 } }, [
      { y: 0.42, ring: square(0.36, deep - 0.02, 0.006, more, x), run: 1.6 },
      { y: 0.834, ring: square(0.36, deep - 0.02, 0.006, more, x), run: 0.2 },
      ...hole(x, 0.36, 0.84),
    ])
    clay.pool(square(0.255, 0.195, 0.012, 1, x), fine ? 0.806 : 0.836, 0x45403a, x)
    clay.nozzle(x, 0.795, 0, 0.075)
    // The sweep below: from the outer edge of the side stone in to the foot.
    const n = fine ? 9 : 2, z = half - 0.012
    const line = Array.from({ length: n + 1 }, (_, i) => {
      const a = ((i / n) * PI) / 2
      return [side * (0.59 - 0.33 * sin(a)), 0.1 + 0.32 * cos(a)]
    })
    const p = (u, y, w) => [u, y, w, 0, 1, u, 0, 0]
    for (let i = 0; i < n; i++) {
      const [a, b] = [line[i], line[i + 1]], inner = side * 0.225
      const front = [p(...a, z), p(inner, a[1], z), p(inner, b[1], z), p(...b, z)], back = front.map(([u, y, w, ...o]) => [u, y, -w, ...o])
      const under2 = [p(...a, -z), p(...a, z), p(...b, z), p(...b, -z)]
      if (side < 0) front.reverse(), under2.reverse()
      else back.reverse()
      clay.quad(...front.map((q) => q), stone)
      clay.quad(...back, stone)
      clay.quad(...under2, stone)
    }
  }
}

// Saint Hovhannes in Kond: wide at the foot, narrow above, a groove down the front.
const kond = (clay) => {
  const { fine } = clay, more = fine ? 6 : 1
  const ring = (k) => square(0.55 - 0.17 * k, 0.3 - 0.04 * k, 0.01, more)
  const levels = [{ y: under, ring: ring(0), run: 1.4 }]
  for (const y of fine ? [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.892] : [0, 0.892]) levels.push({ y, ring: ring(y / 0.9), run: (0.9 - y) / 0.75 })
  clay.loft({ colour: 0x6f7273, stuff: stuff.basalt, sign: { kind: signs.leaves, y: 0.45, size: 0.3 } }, [
    ...levels,
    { y: 0.9, ring: grow(ring(1), 0.97), wet: 0.8 },
    { y: 0.9, ring: circle(0.1, fine ? 24 : 8), wet: 1, sign: null },
  ])
  // A small round cup on top.
  clay.turned({ colour: 0x5d6164, stuff: stuff.lava }, [[0.1, 0.898, 1], [0.094, 0.935, 1], [0.088, 0.94, 1], [0.074, 0.939, 1], [0.066, 0.92, 1]], fine ? 24 : 8)
  clay.pool(circle(0.072, fine ? 20 : 8), 0.93, 0x34373a)
  clay.nozzle(0, 0.915, 0, 0.045, { r: 0.012 })
}

// Tsitsernakaberd: a trough with three trays on three legs.
const trays = (clay) => {
  const { fine } = clay, more = fine ? 6 : 1
  const stone = { colour: 0x8b8d8b, stuff: stuff.basalt }
  for (const x of [-0.56, 0, 0.56]) clay.loft(stone, [
    { y: under, ring: square(0.36, 0.38, 0.006, more, x), run: 1.5 },
    { y: 0.53, ring: square(0.38, 0.4, 0.006, more, x), run: 1 },
  ])
  const w = 1.87, d = 0.62, y = 0.85
  clay.loft({ ...stone, colour: 0x949694 }, [
    { y: 0.52, ring: square(0.4, 0.2, 0.006, more) },
    { y: 0.52, ring: square(1.75, 0.54, 0.006, more), run: 0.9 },
    { y: 0.844, ring: square(w, d, 0.006, more), run: 0.05 },
    { y, ring: square(w - 0.012, d - 0.012, 0.006, more), wet: 0.35 },
  ])
  // The top is a frame round three holes.
  const X = w / 2 - 0.006, Z = d / 2 - 0.006, a = 0.255, b = 0.225
  const at = (x, z, wet = 0.4) => [x, y, z, wet, -1, x, 0, 0]
  const flat = { ...stone, colour: 0x949694 }
  for (const s of [-1, 1]) clay.quad(at(-X, s > 0 ? Z : -b), at(X, s > 0 ? Z : -b), at(X, s > 0 ? b : -Z), at(-X, s > 0 ? b : -Z), flat)
  const cuts = [-X, -0.6 - a, a - 0.6, -a, a, 0.6 - a, 0.6 + a, X]
  for (let i = 0; i < 8; i += 2) clay.quad(at(cuts[i], b), at(cuts[i + 1], b), at(cuts[i + 1], -b), at(cuts[i], -b), flat)
  for (const x of [-0.6, 0, 0.6]) {
    const hole = square(2 * a, 2 * b, 0.0005, 1, x)
    clay.loft({ ...stone, colour: 0x6c6d68 }, [{ y, ring: hole, wet: 1 }, { y: y - 0.09, ring: grow(hole, 0.72, x), wet: 1 }, { y: y - 0.1, ring: grow(hole, 0.5, x), wet: 1 }])
    clay.pool(grow(hole, 0.78, x), y - 0.072, 0x4a463c, x)
    clay.nozzle(x, y - 0.1, 0, 0.125, { r: 0.015 })
  }
}

// Tsitsernakaberd: a high and a low block that grow out of each other, a row of buds round
// the high one, a row of rings round the low one.
const stepped = (clay) => {
  const { fine } = clay, more = fine ? 5 : 1
  const look = { colour: 0x868a8c, stuff: stuff.plain }
  // [left and right at the floor, at the top, depth at the floor, at the top, height, sign]
  for (const [a, b, c, d, w, e, high, kind, step] of [
    [-0.75, 0.03, -0.56, -0.02, 0.62, 0.48, 1, signs.drops, 0.1],
    [-0.02, 0.75, -0.02, 0.6, 0.58, 0.44, 0.78, signs.rings, 0.1],
  ]) {
    const ring = (y, less = 0) => {
      const k = y / high, l = a + (c - a) * k + less, r = b + (d - b) * k - less
      return square(r - l, w + (e - w) * k - 2 * less, 0.008, more, (l + r) / 2)
    }
    const y = high - 0.18, x = (c + d) / 2, hole = circle(0.15, fine ? 28 : 8, x)
    const sign = { kind, side: 'round', y, size: step }
    clay.loft(look, [
      { y: under, ring: ring(0), run: 1.6 },
      ...(fine ? [0.25, 0.5].map((k) => ({ y: high * k, ring: ring(high * k), run: (1 - k) * 1.5 })) : []),
      { y, ring: ring(y), run: 0.32 },
      { y: y + 0.004, ring: ring(y + 0.004, 0.009), run: 0.3, sign: fine ? sign : null },
      { y: y + 0.1, ring: ring(y + 0.1, 0.009), run: 0.14, sign: null },
      { y: y + 0.104, ring: ring(y + 0.104), run: 0.13 },
      { y: high - 0.006, ring: ring(high - 0.006), run: 0.02 },
      { y: high, ring: ring(high, 0.006), wet: 0.4 },
      { y: high, ring: hole, wet: 1, colour: 0x5f6364 },
      ...(fine ? [{ y: high - 0.045, ring: grow(hole, 0.86, x), wet: 1 }, { y: high - 0.055, ring: grow(hole, 0.6, x), wet: 1 }] : []),
    ])
    clay.pool(fine ? grow(hole, 0.88, x) : hole, high - (fine ? 0.036 : 0.003), 0x474a49, x)
    clay.nozzle(x, high - 0.055, 0, 0.095, { r: 0.012 })
  }
}

// The stone of "Caring": grey bands run down it, a carved border goes round its head.
const caring = (clay) => {
  const { fine } = clay, more = fine ? 6 : 1
  const look = { colour: 0x8b8781, stuff: stuff.banded }, h = 0.89
  const ring = (k) => square(0.3 + 0.08 * k, 0.3 + 0.08 * k, 0.006, more)
  const sign = { kind: signs.loops, side: 'round', y: h + 0.008 }
  const hole = square(0.33, 0.33, 0.015, fine ? 2 : 1)
  clay.loft(look, [
    { y: under, ring: ring(0), run: 1.7 },
    ...(fine ? [0, 0.3, 0.6] : [0]).map((k) => ({ y: h * k, ring: ring(k), run: 1.6 - 1.2 * k })),
    { y: h, ring: ring(1), run: 0.42 },
    { y: h + 0.006, ring: square(0.4, 0.4, 0.006, more), run: 0.4, sign: fine ? sign : null, colour: 0x7d7973 },
    { y: h + 0.158, ring: square(0.41, 0.41, 0.006, more), run: 0.03, sign: null },
    { y: h + 0.164, ring: square(0.398, 0.398, 0.006, more), wet: 0.5 },
    { y: h + 0.164, ring: hole, wet: 1, colour: 0x5a5853 },
    ...(fine ? [{ y: h + 0.12, ring: grow(hole, 0.96), wet: 1 }] : []),
  ])
  clay.pool(fine ? grow(hole, 0.97) : hole, h + (fine ? 0.13 : 0.16), 0x474641)
  clay.nozzle(0, h + 0.11, 0, 0.085, { colour: 0x9b978c })
}

const shapes = {
  pillar,
  'pillar on a step'(clay) {
    pillar(clay)
    clay.block({ colour: 0x85837d, stuff: stuff.plain }, 0.92, 0.92, under, 0.05 - under, { c: 0.02, more: clay.fine ? 5 : 1, wet: 0.3 })
  },
  'slab eternity': slab({ kind: signs.eternity, y: 0.7, size: 0.108 }, true),
  'slab cross': slab({ kind: signs.cross, y: 0.66, size: 0.12 }, false),
  'slab plain': slab(null, false),
  bowl, column, vase, 'vase facets': facets, table, pair, wall,
  seven, north, flower, sarkis, kond, trays, stepped, caring,
}
export const kinds = Object.keys(shapes)
// What all of them need, near and far, with little to spare: a phone holds it all the time.
export const room = { corners: 40000, entries: 118000 }
const wear = { seven: 0.006, north: 0, table: 0.007, vase: 0, trays: 0.007, wall: 0.012, bowl: 0.008, pair: 0.002, column: 0.012 }
export function shape(kind, fine) {
  const clay = new Clay(fine, wear[kind] ?? 0.01)
  shapes[kind](clay)
  return clay.geometry()
}
