import { ShapeUtils, Vector2 } from 'three'
import { elevation } from './elevation.js'
import { band, casement, ledge, linen, iron, row } from './amiryanStone.js'
import { ac } from './amiryanWest.js'

// The inner perimeter and number of levels come from the map. Only
// overhead imagery is available here. Interior finishes are interpretations.
const finishes = {
  1178476: [0xc0947c, 0x604b46, 3.26],
  1230184: [0xe5c3ad, 0x833b33, 3.45],
  1230185: [0xf6d6a3, 0x36544f, 2.91],
  2887670: [0xb1aaa1, 0x435566, 4.46],
  5751923: [0xb9775e, 0x584548, 3.1],
  9481874: [0xf4dab6, 0x712c2c, 3.62],
  13999706: [0xd1b7a0, 0x6e5855, 3.18],
  17274381: [0xf2dfc5, 0xab8161, 3.28],
  20424610: [0xe3c797, 0x6b574b, 3.8],
}
function seat(f, x, base, z) {
  for (const a of [-0.77, 0.77]) ledge(f, x + a, base + 0.22, z, 0.092, 0.44, 0.44, iron)
  for (let i = 0; i < 4; i++) ledge(f, x, base + 0.46, z - i * 0.14, 2, 0.075, 0.125, 0xac633a)
  for (let i = 0; i < 2; i++) ledge(f, x, base + 0.69 + i * 0.16, z - 0.47, 2, 0.136, 0.066, 0x8d4e28)
  for (const a of [-0.77, 0.77]) ledge(f, x + a, base + 0.606, z - 0.53, 0.062, 0.592, 0.05, iron)
}
function planter(f, x, base, z, w) {
  ledge(f, x, base + 0.176, z, w, 0.352, 0.68, 0x977361, 0)
  ledge(f, x, base + 0.37, z + 0.033, w + 0.086, 0.092, 0.76, 0xc6ad94, 1)
  ledge(f, x, base + 0.417, z - 0.061, w - 0.1, 0.014, 0.57, 0x493728)
  row(
    Math.max(4, Math.round(w * 3.4)),
    w - 0.45,
    (u, i) => {
      const c = i % 3 === 0 ? 0x45532b : i % 2 === 0 ? 0x707333 : 0x566232
      for (let j = 0; j < 7; j++) {
        const t = 2.4 * j + i * 4,
          y = base + 0.42,
          v = z - 0.334
        const a = 0.34 * Math.sin(t),
          b = 0.29 * Math.cos(t),
          h = 0.35 + 0.158 * Math.sin(i + 2.665 * j)
        f.quad(
          [
            [u + b * 0.23, y, v - a * 0.25],
            [u - b * 0.23, y, v + a * 0.25],
            [u + a - b * 0.154, y + h * 0.8, v + b + a * 0.15],
            [u + a * 1.06, y + h, v + b * 1.07],
          ],
          21,
          c,
          null,
          1.51,
        )
      }
    },
    x,
  )
}
// Mher Mkrtchyan 15 has a blue cap in the aerial view. Fit two ranks
// of glazing to its four corners, sharing the ridge and every glazing bar.
function lantern(f, pts, top) {
  const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t)
  const [a, b, c, d] = pts.map((p) => [p.x, top + 0.44, p.z])
  const lo = mix(a, b, 0.5),
    hi = mix(d, c, 0.5)
  lo[1] = hi[1] = top + 2.21
  for (const [l, r, mid] of [
    [a, b, lo],
    [c, d, hi],
  ]) {
    f.quad([l, r, mid, mid], 21, 0x6791ad)
  }
  for (const [l, r] of [
    [a, d],
    [b, c],
  ]) {
    function at(t, u, up = 0) {
      const pt = mix(mix(l, r, t), mix(lo, hi, t), u)
      pt[1] += up
      return pt
    }
    for (let j = 0; j < 11; j++) {
      const k = j / 11,
        h = (j + 1) / 11
      f.quad([at(k, 0), at(h, 0), at(h, 1), at(k, 1)], 21, j % 3 === 0 ? 0x729dbc : 0x6693ac, null, 1.22)
      f.quad(
        [at(k, 0, -0.09), at(k + 0.009, 0, -0.09), at(k + 0.009, 1, -0.09), at(k, 1, -0.09)],
        21,
        0x283341,
      )
      f.quad(
        [at(k, 0, 0.035), at(k + 0.006, 0, 0.035), at(k + 0.006, 1, 0.035), at(k, 1, 0.035)],
        21,
        0x364750,
      )
    }
    for (const u of [0, 0.33, 0.66, 0.98])
      f.quad([at(0, u, 0.025), at(1, u, 0.025), at(1, u + 0.02, 0.025), at(0, u + 0.02, 0.025)], 21, 0x384653)
  }
}
// The long southern well at Voskerichnery 1 shows two different surfaces
// below the roof. Leave its shorter neighbour open down to the service yard.
function serviceRoof(f, base) {
  const w = f.width
  ledge(f, 0, base + 0.412, 14.14, w - 0.56, 0.805, 13.99, 0x747978)
  for (const x of [-w * 0.5 + 0.39, w * 0.5 - 0.39])
    ledge(f, x, base + 0.841, 14.17, 0.22, 0.31, 14.1, 0x484443)
  for (const z of [1, 8.5, 14.13]) ledge(f, 0, base + 0.85, z, w - 0.47, 0.19, 0.19, 0x575659)
  row(32, w - 0.6, (x, i) => {
    ledge(f, x, base + 0.831, 14.07, 0.063, 0.06, 13.63, 0x9ea399)
    if (i % 4 === 2) {
      ledge(f, x, base + 1.034, 12.33, 1.07, 0.42, 1.06, 0x55534e)
      ledge(f, x, base + 1.292, 12.431, 1.29, 0.124, 1.31, 0x9fa09d)
    }
  })
  for (const x of [-w * 0.43, -w * 0.394, w * 0.27]) {
    ledge(f, x, base + 1.06, 6.82, 2.91, 0.66, 3.31, 0x5d6261)
    ledge(f, x, base + 1.415, 6.86, 3.08, 0.09, 3.39, 0xc6c5b5)
    row(11, 2.81, (u) => ledge(f, u, base + 1.478, 6.77, 0.135, 0.051, 3.15, 0x585b60), x)
  }
}
export function drawInnerCourts(b, building, style, top) {
  const { id, profile } = building
  const [wall, accent, bay] = finishes[id] ?? [style.tint, 0x725951, 3.5],
    expo = id === 2887670,
    hotel = id === 13999706
  const floors = profile.floors || profile.estimate || Math.round(building.h / 3.42)
  for (const court of building.courts) {
    const { pts } = court,
      world = b.frame(0, 0)
    // Interpolate the slope at each boundary. A raised landing levels the
    // internal paving where the ground rises along Baghramyan and Teryan.
    const base = Math.max(...pts.map((p) => elevation(p.x, p.z))) + 0.145
    const height = (top - base) / floors
    const floor = pts.map((p) => [p.x, base, p.z])
    for (const [i, j, k] of ShapeUtils.triangulateShape(
      pts.map((p) => new Vector2(p.x, p.z)),
      [],
    )) {
      const q = [floor[i], floor[j], floor[k], floor[k]]
      world.quad(
        q,
        1,
        expo ? 0x746d68 : hotel ? 0xdbcbb5 : 0xaea08d,
        q.map(([x, , z]) => [x / 6, z / 6]),
      )
    }
    if (hotel) lantern(world, pts, top)
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k],
        d = pts[(k + 1) % pts.length]
      const f = b.edge([a.x, a.z], [d.x, d.z]),
        w = f.width
      if (expo && k === 2 && w > 90) serviceRoof(f, base)
      const count = Math.max(1, Math.round(w / bay)),
        span = w / count
      f.panel(
        0,
        Math.min(elevation(a.x, a.z), elevation(d.x, d.z)) - 1,
        top + 0.08,
        0,
        w + 0.004,
        wall,
        id === 1178476 ? 0 : 1,
      )
      f.panel(0, base - 0.01, base + 0.62, 0.018, w, accent, 0, 0.85)
      ledge(f, 0, top - 0.13, 0.225, w, 0.29, 0.228, accent)
      ledge(f, 0, top + 0.038, 0.293, w, 0.076, 0.3, linen)
      // The Arabkir wells have a surveyed perimeter, with no reference
      // for individual openings. Reuse the exterior finish and a simple
      // window rhythm. Keep the sightlines clear in the narrow returns.
      if (!finishes[id]) {
        if (w > 1.8) for (let j = 0; j < floors; j++) {
          const y = base + j * height
          row(count, w, x => {
            const width = Math.min(span * 0.53, 1.7)
            f.panel(x, y + height * 0.24, y + height * 0.8, 0.04, width, linen, 21)
            f.panel(x, y + height * 0.27, y + height * 0.77, 0.07, width - 0.14, 0x404e59, 21)
            f.panel(x, y + height * 0.27, y + height * 0.77, 0.09, 0.056, linen, 21)
          })
        }
        continue
      }
      if (hotel) f.panel(0, top, top + 0.46, 0, w, accent, 21)
      for (let j = 0; j < floors; j++) {
        const y = base + height * j
        if (j) band(f, 0, y, 0.031, w, expo ? 0.38 : 0.145, accent)
        row(count, w, (x, i) => {
          const seed = k * 17 + i * 23 + j * 13
          const door = j === 0 && i === Math.floor(count / 2) && k % 2 === 0
          const width = span * (expo ? 0.884 : hotel ? 0.55 : 0.578)
          if (expo && w < 40 && j === 0 && i % 3 === 1) {
            ledge(f, x, base + 1.445, 0.108, width, 2.89, 0.13, 0x4e5154)
            for (let n = 0; n < 16; n++)
              band(f, x, base + 0.1 + n * 0.167, 0.135, width - 0.3, 0.135, 0x838485)
            for (const s of [-1, 1])
              ledge(f, x + s * width * 0.44, base + 0.413, 1.06, 0.164, 0.84, 0.16, 0xd9a953)
          } else if (door) {
            ledge(f, x, y + 1.242, 0.117, Math.min(2.15, width + 0.3), 2.49, 0.12, accent)
            const size = Math.min(1.87, width)
            f.panel(x, y + 0.163, y + 2.318, 0.129, size, 0x688294, 8)
            band(f, x, y + 1.17, 0.152, 0.074, 2.3, linen)
            band(f, x, y + 1.07, 0.16, size, 0.1, accent)
            ledge(f, x, y + 2.57, 0.782, Math.min(2.442, width + 0.639), 0.116, 0.8, accent)
          } else if (expo) {
            f.panel(x, y + 0.69, y + height - 0.429, 0.03, width, 0x839aaa, 6 + (seed % 4), 0.8)
            band(f, x, y + 1.7, 0.047, 0.085, height - 0.96, accent)
            if (j === 0 && i % 4 === 2) ac(f, x + span * 0.37, y + 0.44)
          } else {
            casement(
              f,
              x,
              y + height * 0.222,
              width,
              height * 0.566,
              0.054,
              seed,
              id === 1178476 ? 0xad927d : hotel ? iron : linen,
            )
            if ((id === 20424610 || id === 5751923) && seed % 7 === 2) ac(f, x + 0.15, y + 0.42)
          }
        })
      }
      if (w > 4) {
        const x = -w / 2 + 0.258
        ledge(f, x, (base + top) / 2, 0.19, 0.12, top - base, 0.139, 0x675d54)
        for (let i = 0; i < floors; i++) band(f, x, base + height * (i + 0.59), 0.205, 0.2, 0.095, iron)
      }
      if (w > 6.84 && !expo) {
        if (k % 2 === 0) seat(f, -w * 0.303, base, 1.396)
        else planter(f, w * 0.22, base, 1.069, Math.min(w * 0.427, 4))
      }
    }
  }
}
