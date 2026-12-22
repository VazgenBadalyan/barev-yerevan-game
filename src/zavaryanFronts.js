import { row, band, ledge, casement, iron, linen, sides } from './amiryanStone.js'
import { ac, dish, gable, lattice } from './amiryanWest.js'
const limestone = 0xd6c3a5,
  zinc = 0x858383,
  rust = 0x925234,
  plum = 0x6b4440
const panels = [0xaa9c87, 0x907360, 0xc6bbab, 0x868381, 0x937a6b]

export function zavaryanFace(b, k) {
  switch (b.id) {
    case 1230184:
      return k === 19 && school
    case 820418978:
      return (k === 0 || k === 4) && garage
    case 257620773:
      return [4, 5, 7].includes(k) && slab
    case 1133882758:
      return k < 3 && garage
    case 578816802:
      return k === 1 && attic
    case 475919809:
      return [0, 1, 3].includes(k) && appliance
    case 578816758:
    case 578816779:
      return (k === 3 || k === 0) && houses
    case 488889209:
    case 488889210:
      return k === (b.id === 488889210 ? 8 : 2) && workshops
  }
}
function school(b, k, f, w, h) {
  f.panel(0, -0.23, h, 0.056, w, 0xa58071, 0)
  ledge(f, 0, h - 0.143, 0.474, w, 0.304, 0.45, 0xb2aa9a)
  ledge(f, 0, 0.38, 0.281, w, 0.833, 0.25, 0x706259, 22)
  row(15, w - 1.14, (x, i) => {
    for (let j = 0; j < 3; j++) {
      const y = j * 3.431
      if (j === 0 && Math.abs(i - 7) < 2) {
        f.panel(x, 0.02, 2.809, 0.195, 2.84, 0x46505a, 8)
        for (const s of sides) band(f, x + 1.302 * s, 1.415, 0.24, 0.067, 2.819, linen)
        band(f, x, 1.424, 0.246, 0.064, 2.678, linen)
      } else {
        casement(f, x, y + 0.859, j === 0 ? 1.961 : 2.292, 2.198, 0.174, i + j, 0xe8e9e4)
        band(f, x - 0.336, y + 1.964, 0.232, 0.064, 2.121, linen)
        band(f, x, y + 1.583, 0.234, 2.104, 0.052, linen)
      }
    }
  })
  ledge(f, 0, 3.155, 2.04, 24.485, 0.233, 2.076, 0x847772)
  ledge(f, 0, 3.415, 2.133, 24.544, 0.272, 0.196, limestone)
  row(9, 26.67, (x, i) => {
    if (i === 4) return
    ledge(f, x, 1.516, 1.981, 0.265, 3.034, 0.289, 0x89725a, 1)
    ledge(f, x, 0.28, 2.037, 0.352, 0.574, 0.398, 0x685349)
  })
  for (const s of sides) {
    ledge(f, 12.194 * s, 5.127, 0.322, 0.168, 10.254, 0.173, zinc)
    ledge(f, w * 0.49 * s, 5.19, 0.258, 0.436, 10.406, 0.233, 0xbd9487, 1)
  }
}
function garage(b, k, f, w, h) {
  const run = b.id === 1133882758
  const n = Math.round(w / (run ? 3.46 : 3.234)),
    span = w / n
  f.panel(0, -0.188, h, 0.04, w, 0x967864, 22)
  ledge(f, 0, h - 0.069, 0.318, w, 0.184, 0.43, run ? zinc : plum)
  row(n, w, (x, i) => {
    const steel = run
      ? [0xd8d7c8, 0xc9b8a3, 0xe0dcd1, 0xb2aca2][i % 4]
      : [0x796a5c, 0xa89280, 0x403b3b, 0xaaa39b, 0x7d685c, 0xc0af99][i % 6]
    const width = span - 0.12,
      cap = h - 0.228 - (i % 4 === 0 ? 0.207 : 0)
    f.panel(x, 0.008, cap, 0.119, width, iron, 21)
    for (const d of sides) {
      const u = x + d * width * 0.25
      f.panel(u, 0.077, cap - 0.084, 0.141, width * 0.494, steel, 21, 0.81)
      if (!run || i % 5 === 1) {
        band(f, u, cap * 0.822, 0.165, width * 0.489, 0.074, iron)
        band(f, u, 0.298, 0.165, width * 0.49, 0.052, zinc)
      }
      for (const y of [0.623, cap - 0.422])
        band(f, x + d * (width * 0.5 - 0.087), y, 0.183, 0.16, 0.069, plum)
    }
    if (i % 4 === 2) {
      f.panel(x - 0.34, 0.193, 2.157, 0.166, 1.047, iron, 21)
      f.panel(x - 0.34, 0.241, 2.113, 0.173, 0.956, steel, 21)
    }
    band(f, x + 0.107, 1.075, 0.209, 0.113, 0.174, iron)
    ledge(f, x - 0.08, 1.07, 0.26, 0.073, 0.139, 0.153, zinc)
    if (i % 4 === 1) band(f, x + 0.62, 2.314, 0.212, 0.316, 0.164, 0xe0dfd2)
  })
}
function slab(b, k, f, w, h, grade, busy) {
  const long = k === 7,
    n = long ? 27 : k === 4 ? 6 : 2,
    bay = w / n
  f.panel(0, -0.4, h, 0.061, w, 0xb59481, 22)
  ledge(f, 0, h - 0.173, 0.409, w, 0.279, 0.409, 0x897667, 1)
  if (k === 5) {
    for (let j = 1; j < 9; j++) band(f, 0, (j * h) / 9, 0.119, w, 0.079, 0x816954)
    ledge(f, -w * 0.27, h * 0.49, 0.207, 0.141, h * 0.98, 0.165, plum)
    return
  }
  const floor = h / 9
  row(n, w, (x, i) => {
    const rail = long ? i % 7 === 2 || i % 7 === 3 || i % 7 === 0 : i > 0 && i < 5
    for (let j = 0; j < 9; j++) {
      const y = floor * j,
        seed = i * 7 + j * 13
      if (!j && busy(x, bay * 0.41)) continue
      if (long && j === 0 && i % 7 === 1) {
        ledge(f, x, 1.229, 0.143, 1.703, 2.53, 0.171, 0x57463b)
        f.panel(x, grade(x), 2.212, 0.157, 1.216, 0x5f656a, 21)
        ledge(f, x, 2.56, 1.104, 2.183, 0.158, 1.143, zinc)
        continue
      }
      if (!rail || j === 0) {
        f.panel(x, y + 0.871, y + 2.616, 0.118, 1.694, 0x7d868e, 6 + (seed % 6))
        for (const s of sides) band(f, x + 0.823 * s, y + 1.708, 0.159, 0.051, 1.715, limestone)
        band(f, x, y + 0.839, 0.181, 1.933, 0.098, limestone)
        if (j && seed % 10 === 2) ac(f, x + 0.97, y + 0.449)
        if (!j) row(6, 1.662, (u) => band(f, u, y + 1.72, 0.187, 0.027, 1.736, iron), x)
        continue
      }
      const closed = (j + i) % 5 !== 1,
        d = closed ? 1.096 : 0.862,
        col = panels[seed % panels.length]
      ledge(f, x, y + 0.052, d + 0.066, bay + 0.012, 0.176, d + 0.087, 0x9d8673, 1)
      if (closed) {
        ledge(f, x, y + 0.624, d, bay - 0.039, 1.04, d, col, seed % 3 === 1 ? 1 : 22)
        ledge(f, x, y + floor - 0.212, d, bay - 0.031, 0.44, d, col, 22)
        for (const s of sides)
          ledge(f, x + s * (bay / 2 - 0.071), y + floor * 0.56, d, 0.115, floor * 0.702, d, col)
        f.panel(x, y + 1.107, y + floor - 0.396, d - 0.067, bay - 0.243, 0x94a3a9, 6 + (seed % 6))
        row(
          4,
          bay - 0.261,
          (u) => band(f, u, y + 2.05, d - 0.044, 0.054, 1.82, seed % 3 === 1 ? plum : linen),
          x,
        )
        if (seed % 13 === 2) ac(f, x + 0.597, y + 0.657, d + 0.395)
        if (seed % 19 === 5) dish(f, x - 0.57, y + 0.722, d + 0.54)
      } else {
        f.panel(x, y + 0.186, y + 2.927, 0.121, bay - 0.315, 0x696467, 8)
        band(f, x, y + 0.986, d, bay, 0.056, iron)
        row(12, bay, (u) => band(f, u, y + 0.533, d, 0.031, 0.921, iron), x)
        if (seed % 2 === 0) f.panel(x + 0.29, y + 0.214, y + 0.978, d + 0.058, 1.115, 0x885447, 21)
      }
    }
  })
  for (let j = 1; j < 9; j++) band(f, 0, j * floor, 0.119, w, 0.055, 0x73584f)
}
function attic(b, k, f, w, h) {
  f.panel(0, 0, h, 0.065, w, 0xc99774, 1)
  gable(f, 0, h - 0.11, w * 0.508, 2.87, 0xd8b180, 0.16, -0.13)
  for (let i = -1; i <= 1; i++) f.panel(i * 1.124, h - 0.051, h + 1.301, 0.215, 0.908, 0x816c60, 8)
  row(4, w - 0.71, (x, i) => {
    casement(f, x, 4.264, 1.63, 1.853, 0.133, i, linen)
    f.panel(x, 0, 2.871, 0.169, 2.178, 0x62372c, 21)
    if (i === 2 || i === 1) f.panel(x, 0.171, 2.592, 0.196, 1.968, 0x666368, 8)
  })
  ledge(f, 0, 3.189, 0.512, w, 0.308, 0.53, tobacco)
  lattice(f, -2.637, 3.711, 3.583, 1.141)
}
const tobacco = 0x6c4933
function appliance(b, k, f, w, h) {
  const plaster = 0xcbbeb0
  f.panel(0, -0.144, h, 0.041, w, plaster, 1)
  ledge(f, 0, 4.943, 0.747, w, 3.876, 0.75, 0xe5ded0, 27)
  ledge(f, 0, 3.038, 0.809, w, 0.29, 0.869, zinc)
  ledge(f, 0, h - 0.184, 0.844, w, 0.373, 0.898, limestone)
  const n = Math.max(2, Math.round(w / 4))
  row(n, w, (x, i) => {
    const width = w / n - 0.311
    if (k === 0) {
      ledge(f, x, 1.429, 0.183, width, 2.872, 0.212, 0x767272)
      for (let j = 0; j < 19; j++) band(f, x, 0.157 + j * 0.14, 0.2, width, 0.094, 0xaca69e)
      if (i % 2) ac(f, x, 5.188, 1.122)
    } else if (k === 3) {
      f.panel(x, 0.14, 2.835, 0.162, width, 0x797573, 21)
      band(f, x, 2.561, 0.208, width, 0.098, iron)
    }
  })
  if (k === 1) {
    const x = -w * 0.34
    ledge(f, x, 6.096, 0.855, 1.749, 1.332, 0.107, iron)
    for (let i = 0; i < 24; i++) {
      const a = (Math.PI * i) / 12
      band(f, x + 0.561 * Math.cos(a), 6.096 + 0.405 * Math.sin(a), 0.866, 0.148, 0.065, linen)
    }
    band(f, x, 6.106, 0.87, 0.567, 0.078, linen)
    band(f, x, 5.975, 0.87, 0.083, 0.276, linen)
  }
}
function houses(b, k, f, w, h) {
  const corner = b.id === 578816758
  f.panel(0, -0.251, h, 0.034, w, corner ? 0xa37a64 : 0x9d7258, 22)
  ledge(f, 0, h - 0.11, 0.489, w + 0.156, 0.242, 0.886, 0x795141)
  row(k === 0 ? 2 : 3, w - 0.537, (x, i) => {
    casement(f, x, h - 2.834, 1.369, 1.744, 0.112, i + 2, plum)
    if (i !== 2) {
      casement(f, x, 0.789, 1.405, 1.69, 0.134, i, linen)
      row(6, 1.48, (u) => band(f, u, 1.618, 0.234, 0.035, 1.824, iron), x)
    } else {
      ledge(f, x, 1.426, 0.167, w * 0.275, 2.928, 0.173, tobacco)
      band(f, x, 1.369, 0.196, 0.036, 2.673, iron)
    }
  })
  if (k === 3) {
    if (!corner) lattice(f, -1.676, h - 3.113, 5.4, 1.13, tobacco)
    else {
      ledge(f, 0, h - 0.406, 0.241, w, 0.672, 0.227, 0x604336)
      row(17, w - 0.29, (x) => band(f, x, h - 0.375, 0.265, 0.066, 0.521, tobacco))
    }
    ledge(f, 0, 3.178, 0.499, w, 0.122, 0.145, 0xbe864f)
    for (const s of sides) ledge(f, s * (w / 2 - 0.17), 1.588, 0.511, 0.083, 3.198, 0.147, 0xc98646)
  }
}
function workshops(b, k, f, w, h) {
  const east = b.id === 488889210,
    n = east ? 6 : 3
  f.panel(0, -0.077, h, 0.117, w, 0x614e41, 21)
  row(n, w, (x, i) => {
    const span = w / n
    f.panel(x, 0, 2.776, 0.159, span - 0.179, 0x2a2625, 21)
    if (i % 3 !== 2) {
      for (const s of sides) {
        f.panel(x + s * span * 0.238, 0.135, 2.66, 0.181, span * 0.45, 0x526772, 29.31)
        row(4, 2.954, (u, j) => {
          band(f, x + s * span * 0.237, 1.383 + u, 0.216, span * 0.423, 0.048, linen)
          if (j < 3)
            row(
              5,
              span * 0.416,
              (a, r) =>
                band(
                  f,
                  a,
                  1.576 + u,
                  0.241,
                  span * 0.059,
                  0.334,
                  [0xc09340, 0xa75336, 0x55574e, 0x637575][(j + i + r) % 4],
                ),
              x + s * span * 0.238,
            )
        })
      }
    } else {
      for (let v = 0; v < 3; v++) band(f, x, 2.166 + v * 0.21, 0.179, span - 0.214, 0.185, 0x777167)
      band(f, x, 0.08, 0.339, span - 0.16, 0.155, zinc)
    }
    ledge(f, x - span / 2 + 0.128, 1.46, 0.38, 0.236, 2.978, 0.384, zinc)
  })
  const l = w * 0.45
  for (const s of sides) {
    const x = w * 0.243 * s
    ledge(f, x, 3.321, 0.495, w * 0.483, 1.012, 0.53, east && s > 0 ? 0xb39872 : 0x393536)
    if (east && s === 1) {
      for (let i = -3; i <= 3; i++) ledge(f, x + i * 1.99, 4.555, 0.232, 0.057, 1.18, 0.072, zinc)
      band(f, x, 5.147, 0.236, l, 0.072, zinc)
    }
    ledge(f, x, h - 0.132, 0.646, w * 0.483, 0.252, 0.693, 0x938678)
    for (const v of [-0.3, 0, 0.3]) band(f, x + l * v, 2.72, 0.493, l * 0.236, 0.04, 0xffe5a9)
  }
}

// The tree canopy concentrates around the perimeter, the gaps between
// school wings and the service lane. Leave a broad open apron at the doors.
export const zavaryanTrees = [
  [247, 1824, 9, 1],
  [258, 1828.5, 10, 1],
  [260, 1819.5, 8.5, 3],
  [275, 1816, 8.1, 1],
  [280, 1815, 9.74, 1],
  [288, 1813, 9.5, 1],
  [293, 1810, 8.1, 3],
  [253.6, 1843, 8.63, 1],
  [295, 1839, 10.5, 1],
  [300, 1845, 8.28, 1],
  [308, 1872, 9.17, 1],
  [315, 1882, 9.6, 1],
  [319, 1890, 8.24, 3],
  [331, 1839, 10.42, 1],
  [337, 1833, 7.4, 1],
  [332, 1815, 8, 1],
  [351, 1877, 8.16, 1],
  [355, 1884, 7.95, 3],
  [342, 1872, 10.5, 1],
  [324.5, 1896, 8, 1],
  [224.8, 1842.4, 8, 1],
  [232.1, 1864.6, 8.1, 1],
  [240.1, 1888.7, 7.45, 1],
  [245.2, 1903.4, 8.5, 1],
]
export function paveZavaryan(c, east, south) {
  c.save()
  c.translate(east + 275.45, south + 1854.4)
  c.rotate(-0.318)
  c.fillStyle = '#948b83'
  c.fillRect(-23.12, -35.1, 47, 35.48)
  c.fillStyle = '#8c837b'
  c.fillRect(-22.97, -34.67, 46.07, 33.28)
  c.fillStyle = '#c0b7a9'
  c.fillRect(-13.65, -3.05, 27.3, 4.3)
  for (let i = -13; i < 14; i++) {
    c.fillStyle = '#877966'
    c.fillRect(i, -3, 0.045, 4)
  }
  c.fillStyle = '#a59c90'
  c.fillRect(-3.15, -35.08, 6.3, 32.19)
  for (const s of sides) {
    c.fillStyle = '#a99f8e'
    c.fillRect(s * 12.9 - 9, -35.46, 18, 5.16)
    c.fillStyle = '#82825a'
    c.fillRect(s * 12.9 - 8.66, -35.17, 17.34, 4.58)
  }
  c.fillStyle = '#968e81'
  c.fillRect(23, -34.84, 12.64, 45.73)
  c.fillStyle = '#828159'
  c.fillRect(25, -18.84, 8.34, 27.86)
  c.fillRect(49, -18, 20, 25)
  c.fillRect(49, 19, 21, 32)
  c.fillRect(24, 21, 9, 27)
  c.restore()
  c.save()
  c.translate(east + 232, south + 1838.6)
  c.rotate(-0.315)
  c.fillStyle = '#938b80'
  c.fillRect(-12, -26, 12.4, 107.28)
  c.fillStyle = '#81796f'
  c.fillRect(-8.74, -24, 7.62, 104.47)
  c.fillStyle = '#8f8863'
  for (let i = 0; i < 5; i++) c.fillRect(-11.52, i * 16.13, 2.47, 12.31)
  c.restore()
}
