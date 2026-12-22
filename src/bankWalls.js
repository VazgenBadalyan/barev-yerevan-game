// Aram 54 and Yeznik Koghbatsi 47. The old three-storey elevations turn
// the corner over two map polygons. The courtyard has four shorter floors.
// Distances are in metres. Sources and inferred parts are in ARAM.md.
import { band, casement, ledge, opening, row, sides, iron, linen } from './amiryanStone.js'
import { vines } from './sarmenFronts.js'
import { ac } from './amiryanWest.js'

const dark = 0x49423e,
  stone = 0x796b5d,
  sand = 0xb79f83,
  wall = 0x917f6e
function grille(f, x, lo, h, width, d) {
  row(9, width, (u) => band(f, u, lo + h / 2, d, 0.027, h, iron), x)
  for (const y of [0.075, 0.68, 0.81, 0.944]) band(f, x, lo + y * h, d + 0.018, width, 0.035, iron)
}
function pipe(f, x, h, d = 0.29) {
  ledge(f, x, h / 2, d, 0.096, h, 0.105, 0x706763)
  for (const y of [1, 4.15, 8.27, 12.4]) if (y < h) band(f, x, y, d + 0.015, 0.148, 0.071, 0xa08c77)
}
function arch(f, x, y, r, base, trim) {
  opening(f, x, base, y, r, r, 0.289, 0.202, trim, 0.186, 0x656c66)
  casement(f, x, base, r * 1.95, y - base, 0.121, Math.round(200 + x), linen, 0x8da4a5)
  band(f, x, y, 0.227, r * 1.995, 0.082, linen)
  for (const a of [-0.88, 0, 0.88]) {
    const tip = [x + Math.sin(a) * r, y + Math.cos(a) * r, 0.206]
    f.quad([[x - 0.034, y, 0.206], [x + 0.034, y, 0.206], tip, [tip[0] - 0.052, tip[1], 0.206]], 21, linen)
  }
}
function hatch(f, x) {
  const slope = (y) => 1.09 - y * 0.73
  for (const [w, y0, y1, col] of [
    [1.893, 0.097, 0.941, dark],
    [1.74, 0.16, 0.88, 0xaba999],
  ]) {
    const pt = (s, y) => [x + w * s * 0.5, y, slope(y) + (col === dark ? 0 : 0.012)]
    f.quad([pt(-1, y0), pt(1, y0), pt(1, y1), pt(-1, y1)], 21, col)
  }
  for (const u of [x - 0.943, x + 0.943])
    f.quad(
      [
        [u, 0.06, 0.07],
        [u, 0.06, 1.04],
        [u, 0.94, 0.411],
        [u, 0.94, 0.07],
      ],
      21,
      iron,
    )
}
function clinicDoor(f, x) {
  for (let j = 0; j < 3; j++)
    ledge(f, x, 0.079 + j * 0.161, 1.186 - j * 0.309, 2.482, 0.162, 1.127 - j * 0.309, 0xbcb2a1)
  f.panel(x, 0.471, 3.844, 0.178, 2.381, dark, 21)
  for (const s of sides) {
    const u = x + s * 0.529
    f.panel(u, 0.489, 3.491, 0.196, 1.034, 0x754333, 21)
    f.panel(u, 1.292, 3.244, 0.218, 0.786, 0x748586, 7)
    band(f, u, 0.897, 0.235, 0.752, 0.411, 0x552f21)
    band(f, x + s * 0.122, 1.42, 0.255, 0.045, 0.397, 0xca9e5b)
  }
  // Shallow, translucent-looking curved hood and a green projecting sign.
  for (let j = 0; j < 12; j++) {
    const pt = (k, d) => [
      x + 1.381 * Math.cos((k * Math.PI) / 12),
      3.612 + 0.669 * Math.sin((k * Math.PI) / 12),
      d,
    ]
    f.quad(
      [pt(j, 0.17), pt(j, 1.59), pt(j + 1, 1.59), pt(j + 1, 0.17)],
      21,
      j % 3 === 0 ? 0x84928b : 0xb4b4a9,
    )
  }
  ledge(f, x - 1.53, 3.35, 1.197, 0.176, 1.39, 1.11, 0x22514c)
  for (const s of sides) {
    const u = x - 1.53 + s * 0.092
    for (const [depth, height] of [
      [0.58, 0.14],
      [0.14, 0.58],
    ]) {
      const pt = (a, b) => [u, 3.36 + a * height, 0.65 + b * depth]
      f.quad([pt(-0.5, -0.5), pt(0.5, -0.5), pt(0.5, 0.5), pt(-0.5, 0.5)], 21, 0xe3eee1)
    }
  }
  ledge(f, x + 1.712, 2.108, 0.296, 0.832, 0.55, 0.191, 0xb29965)
}

// The same stepped plinth, oversized keystones and middle cornice run on
// both sides of the join in the mapped footprints.
export function clinicStreet(f, w, h, corner) {
  f.panel(0, -0.41, h, 0.042, w, stone, 1)
  const n = corner ? 7 : 13,
    step = w / n
  ledge(f, 0, 0.314, 0.169, w, 0.69, 0.16, dark, 22)
  for (const [y, z, t] of [
    [4.63, 0.248, 0.22],
    [4.92, 0.494, 0.269],
    [10.96, 0.261, 0.19],
    [11.21, 0.635, 0.245],
    [h - 0.44, 0.401, 0.44],
    [h - 0.081, 0.62, 0.171],
  ])
    ledge(f, 0, y, z, w + 0.025, t, z - 0.025, y === 11.21 ? 0x776354 : stone, 1)
  row(n, w, (x, i) => {
    const door = !corner && i === 7
    // Deep horizontal joints in the black tuff below the stringcourse.
    for (let j = 0; j < 10; j++) {
      const y = 0.834 + j * 0.377
      const relief = j % 2 ? 0.126 : 0.15
      if (!door && (j < 1 || j > 8)) band(f, x, y, relief, step - 0.024, 0.346, j === 0 ? stone : 0x867565)
      else
        for (const s of sides)
          band(
            f,
            x + s * (step * 0.5 - 0.315),
            y,
            relief,
            0.599,
            0.346,
            (i + j) % 3 === 1 ? 0x8d7e6c : 0x82705d,
          )
    }
    if (door) clinicDoor(f, x)
    else {
      casement(f, x, 1.052, 1.696, 2.886, 0.169, i, 0x99948a, 0x7b8583)
      grille(f, x, 1.047, 2.872, 1.784, 0.264)
      if (!corner && i > 7 && i < 12) hatch(f, x)
    }
    band(f, x, 4.19, 0.236, 0.44, 0.427, sand)
    arch(f, x, 9.008, 0.966, 5.794, 0x98836a)
    const top = 11.966
    casement(f, x, top, 1.91, h - top - 1.332, 0.15, i + 1, linen, 0x9eaeb3)
    ledge(f, x, h - 1.093, 0.309, 2.451, 0.133, 0.271, 0x968167)
    ledge(f, x, 11, 0.314, 0.258, 0.507, 0.284, dark)
    if (!corner && [1, 5, 6, 9, 11].includes(i)) ac(f, x - 1.425, 8.317, 0.656)
    if (!corner && [3, 5, 9].includes(i)) ac(f, x - 1.38, 2.622, 0.652)
    if (i === 1 || (!corner && i === 10)) pipe(f, x - step * 0.48, h - 0.18, 0.539)
  })
  if (!corner) {
    const width = step * 4.55
    ledge(f, -step * 3.47, 11.331, 1.018, width, 0.18, 0.982, stone)
    row(41, width, (x) => band(f, x, 11.883, 1.009, 0.035, 0.97, iron), -step * 3.47)
    for (const y of [11.53, 12.13, 12.346]) band(f, -step * 3.47, y, 1.022, width, 0.052, iron)
  }
}
function inside(f, w, h, k, back, backOpening = [0, w]) {
  const passage = k === 0 && !back
  const n = Math.max(1, Math.round(w / 3.661))
  f.panel(0, -0.42, h, 0.051, w, back ? 0x9d8374 : 0x948275, 1)
  ledge(f, 0, 0.34, 0.146, w, 0.726, 0.119, 0x695950, 22)
  ledge(f, 0, h - 0.157, 0.346, w + 0.048, 0.291, 0.332, 0x73695e)
  row(n, w, (x, i) => {
    for (let j = 0; j < 4; j++) {
      const y = (j * (h - 0.38)) / 4
      if (!j && passage) continue
      if (!j && k === 6 && !back) {
        const [a, d] = backOpening
        if (x + w / 2 >= a - 1.3 && x + w / 2 <= d + 1.3) continue
      }
      if (!j && i === 1 && n > 4) {
        ledge(f, x, 1.36, 0.224, 1.808, 2.722, 0.162, dark)
        f.panel(x, 0.22, 2.52, 0.252, 1.576, 0x474743, 21)
        f.panel(x, 1.373, 2.317, 0.271, 1.27, 0xb2b8b9, 7)
        ledge(f, x, 2.871, 0.931, 2.151, 0.127, 0.91, 0x7a7772)
        continue
      }
      const glass = (j + i) % 5 === 1 ? 0xbaa681 : 0x939e9b
      casement(f, x, y + 0.98, 1.69, 1.842, 0.102, i + 2 * j, 0xe6dbc4, glass)
      band(f, x - 0.29, y + 1.902, 0.157, 0.042, 1.824, linen)
      if ((i + j * 2) % 4 === 0 && j > 0) ac(f, x - 1.28, y + 2.647)
      if (!j) grille(f, x, 0.96, 1.887, 1.747, 0.251)
    }
  })
  if (w > 9) pipe(f, w * 0.315, h - 0.41)
  if (passage) {
    const x = 14.67 - w / 2
    // Lower edge clears the soffit. The lettering and canopy are batched
    // separately with the freestanding courtyard furniture.
    ledge(f, x, 4.207, 0.294, 4.646, 1.024, 0.272, 0x254899)
    for (const s of [-1, 1]) ledge(f, x + s * 2.528, 1.87, 0.241, 0.211, 3.74, 0.196, stone)
    for (const u of [-w * 0.384, -w * 0.248, w * 0.163, w * 0.287, w * 0.413])
      casement(f, u, 1.14, 1.64, 1.872, 0.117, 1, linen)
  }
}
// The yellow-grey return of the maternity hospital frames the left side
// of the drive. Small grilles sit almost at pavement level.
function maternity(f, w, h, k) {
  const side = k === 5
  f.panel(0, -0.44, h, 0.062, w, 0xab9075, 1)
  const n = side ? 4 : 14
  ledge(f, 0, 0.677, 0.171, w, 1.454, 0.151, 0x887261, 1)
  for (let i = 0; i < 8; i++) band(f, 0, 1.562 + i * 0.412, 0.084, w, 0.026, 0x736454)
  for (const y of [1.563, 4.942, h - 0.247]) ledge(f, 0, y, 0.236, w, 0.176, 0.211, 0x90755e)
  row(n, w, (x, i) => {
    if (i % 2 === Number(side) || i === n - 1) {
      opening(f, x, 0.049, 0.876, 1.163, 0.251, 0.252, 0.155, stone, 0.146, 0x503c36)
      grille(f, x, 0.028, 0.966, 2.151, 0.277)
    }
    if (!side) arch(f, x, 3.366, 1.203, 1.988, 0x9f876f)
    else {
      if (i === 2) opening(f, x, 1.726, 3.353, 0.881, 0.74, 0.181, 0.199, stone, 0.08, 0x8d7158)
      else if (i !== 0) {
        casement(f, x, 1.92, 1.53, 1.923, 0.156, i, 0xa29b88)
        grille(f, x, 1.88, 1.993, 1.631, 0.225)
      }
    }
    for (let j = 0; j < 2; j++) {
      if (side && i === 0) continue
      const wide = !side && i % 4 === 0
      casement(f, x, 5.371 + j * 2.52, wide ? 2.01 : 1.436, 1.733, 0.121, i + j, linen)
      if (j === 1 && i % 4 === 3) ac(f, x - 1.362, 9.417)
    }
    if (!side) ledge(f, x, h - 0.572, 0.36, 0.206, 0.417, 0.351, stone)
  })
  pipe(f, side ? -w * 0.5 + 0.387 : w * 0.5 - 0.374, h - 0.23, 0.361)
}
// The recessed bay (10), cut corner (11) and wall with the vine (12)
// are three sides of Mashtots 22. Keep the clinic next door separate.
function innerWard(b, k, f, w, h) {
  const bays = { 8: 8, 10: 3, 11: 2, 12: 7 }[k]
  const step = (h - 0.47) / 3
  f.panel(0, -0.4, h, 0.047, w, 0xffd5bd, 27.382)
  ledge(f, 0, 0.294, 0.118, w, 0.704, 0.093, 0x937e72, 1)
  ledge(f, 0, h - 0.082, 0.293, w, 0.142, 0.28, 0x857369)
  row(bays, w, (x, i) => {
    const service = k === 12 && i > 3
    for (let j = 0; j < 3; j++) {
      if (!j && k === 10) continue
      const y = 1.038 + j * step
      const width = service ? (i === 4 ? 1.545 : 0.953) : 1.961
      const low = y + (service && j ? 0.948 : 0)
      const hi = y + 2.154
      f.panel(x, low - 0.078, hi + 0.084, 0.074, width + 0.126, 0x755b52, 21)
      f.panel(x, low - 0.016, hi, 0.098, width, 0xece7da, 21)
      f.panel(x, low + 0.063, hi - 0.063, 0.116, width - 0.128, 0x89979b, 6 + ((i * 3 + j) % 6))
      if (!service) {
        band(f, x, hi - 0.728, 0.149, width, 0.058, linen)
        for (const s of sides) band(f, x + s * 0.329, low + 0.703, 0.151, 0.063, 1.42, linen)
        if ((i + j) % 3) band(f, x, hi - 0.362, 0.132, width - 0.082, 0.621, 0x646362)
        if (!(i % 3) || (j === 2 && k === 10)) ac(f, x - 1.303, hi - 0.419, 0.614)
      } else band(f, x, (low + hi) / 2, 0.15, 0.054, hi - low, linen)
      ledge(f, x, low - 0.048, 0.198, width + 0.128, 0.071, 0.152, 0xc3b1a0)
    }
  })
  pipe(f, -w * (k === 12 ? 0.348 : 0.468), h - 0.12)
  if (k !== 12) return
  const x = -w * 0.187
  for (let i = 0; i < 16; i++) {
    const y = 0.26 + (i * (h - 0.43)) / 15
    vines(f, x + 0.175 * Math.sin(i), y, i === 5 || i === 6 ? 6.02 : 1.52 + 0.42 * Math.sin(i * 2.6), 0.39, i)
  }
}
const maternityFace = (b, k, f, w, h) => maternity(f, w, h, k)
const clinicFace = (b, k, f, w, h) => clinicStreet(f, w, h, false)
const courtFace = (b, k, f, w, h) => inside(f, w, h, k, false, b.footway?.openings.get(6)?.[0])
export function bankStudy(b, k) {
  if (b.id === 33292330 && (k === 8 || k === 10 || k === 11 || k === 12)) return innerWard
  if (b.id === 33292330 && (k === 4 || k === 5)) return maternityFace
  if (b.id !== 82550763 || k === 4 || k === 7) return
  return k === 5 ? clinicFace : courtFace
}
export function rearStudy(b, k, f, w, h) {
  if (k !== 0 && k !== 1 && k !== 2) return inside(f, w, h, k, true)
  // The two roof runs turn a short corner. Keep high service lights
  // on the return and an enclosed link on the narrow west bay. The
  // window spacing here is inferred from the plan, not a photo match.
  const link = k === 0,
    turn = k === 1
  f.panel(0, -0.25, h, 0.053, w, link ? 0xc7b09f : 0xbca599, 27.14)
  ledge(f, 0, 0.458, 0.158, w, 1.027, 0.147, 0x796258, 22)
  ledge(f, 0, h - 0.196, 0.452, w + 0.044, 0.303, 0.428, 0x8a7971)
  const step = (h - 0.512) / 4
  row(turn ? 2 : link ? 6 : 7, w, (x, i) => {
    for (let j = 0; j < 4; j++) {
      const y = j * step
      if (turn) casement(f, x, y + 1.639, 1.184, 1.036, 0.103, i, linen)
      else if (link && j > 0) {
        const width = w / 6 - 0.408
        f.panel(x, y + 0.809, y + 2.738, 0.101, width, 0x64676a, 21)
        row(
          3,
          width - 0.083,
          (u) =>
            f.panel(u, y + 0.893, y + 2.643, 0.118, (width - 0.083) / 3 - 0.057, 0x8e9998, 6 + ((i + j) % 6)),
          x,
        )
        band(f, x, y + 2.216, 0.143, width, 0.064, linen)
        ledge(f, x, y + 0.793, 0.226, width + 0.082, 0.11, 0.171, 0xb49988)
      } else if (!j && !link && i === 3) {
        ledge(f, x, 1.323, 0.138, 2.147, 2.774, 0.101, 0x423b37)
        for (const s of sides) f.panel(x + s * 0.46, 0.175, 2.532, 0.153, 0.856, 0x587476, 8)
        ledge(f, x, 2.834, 1.234, 2.898, 0.152, 1.166, 0x536058)
      } else {
        casement(f, x, y + 1.003, 1.773, 1.688, 0.119, i + j, linen)
        if (!j) grille(f, x, 0.981, 1.737, 1.856, 0.216)
        else if ((i * 2 + j) % 5 === 1) ac(f, x - 0.92, y + 0.46)
      }
    }
  })
  pipe(f, w * 0.464, h - 0.279)
}
