import { glass, windows, letters, plate } from './stationBuildings.js'
import { mat, orb } from './engine.js'
const iron = 0x313030,
  ivory = 0xf0d6b3,
  grey = 0x776a60,
  bronze = 0x99734d
const sides = [-1, 1]
function lobby(f, w, d, metal = iron) {
  glass(f, 0, 0.072, w, 3.3, 0.096, 13, 4, metal)
  glass(f, 0, 0.051, 2.38, 2.631, 0.238, 9, 2, metal)
  for (const side of sides) {
    f.box(metal, side * 0.127, 1.21, 0.387, 0.047, 0.73, 0.081)
    f.box(metal, side * (w / 2 - 0.084), 1.766, 0.243, 0.184, 3.53, 0.467)
  }
  f.box(metal, 0, 3.317, d * 0.5, w + 0.154, 0.158, d)
  f.box(0xe8c69b, 0, 3.222, d * 0.5, w - 0.064, 0.036, d - 0.146)
}
function lamp(e, x, y, z) {
  const [X, Z] = e.point(x, z)
  e.box(bronze, x, y, z - 0.068, 0.126, 0.34, 0.19)
  for (const s of sides) orb(mat.bulb, X, y + s * 0.201, Z, 0.084, 0.057, 0.086)
}
function nacho(f) {
  const frame = 0x604935,
    roof = 0x4d4744
  f.panel(0, 14.48, 16.88, 0.061, 27.29, roof, 21)
  for (let i = -2; i <= 2; i++) {
    const x = i * 5.28
    if (i) glass(f, x, 0.374, 4.43, 2.706, 0.103, 12 + ((i + 2) % 3), 2, frame)
    for (let j = 0; j < 3; j++) {
      const y = 4.47 + j * 3.496
      for (const s of sides) {
        const u = x + s * 0.572
        glass(f, u, y, 0.822, 1.69, 0.083, 7 + ((j + 3 + i) % 4), 1, frame)
        f.box(ivory, u, y - 0.046, 0.147, 1.099, 0.093, 0.326)
      }
    }
    const w = i % 2 === 0 ? 4.03 : 1.327
    glass(f, x, 14.823, w, 1.638, 0.293, i === 0 ? 13 : 10, i % 2 === 0 ? 3 : 1, frame)
    for (const s of sides) {
      f.box(roof, x + s * (w * 0.5 + 0.027), 15.61, 0.327, 0.127, 1.904, 0.476)
      f.box(
        roof,
        x + s * w * 0.25,
        16.736,
        0.384,
        Math.hypot(0.448, w / 2) + 0.146,
        0.166,
        0.692,
        -s * Math.atan2(0.448, w / 2),
      )
    }
  }
  for (let i = -3; i < 3; i++) {
    const x = (i + 0.5) * 5.28
    f.box(0xd5b78c, x, 8.9, 0.134, 0.276, 11.27, 0.326)
    for (let j = 0; j < 4; j++) lamp(f, x, 3.73 + j * 3.42, 0.433)
  }
  for (const h of [3.412, 7.12, 10.588, 14.419]) f.box(ivory, 0, h, 0.16, 27.22, 0.145, 0.413)
  lobby(f, 5.05, 2.073, bronze)
  plate(f, 0, 3.758, 2.112, 4.982, 0.759, 'NACHO HOTEL', '#475348', '#ffe89a')
}
function anga(f, t) {
  const trim = 0xd8b593
  lobby(f, 9.37, 1.16)
  for (const s of sides) glass(f, s * 2.257, 4.216, 3.9, 2.19, 0.16, 10, 2)
  letters(f, 0, 3.811, 0.389, 8.491, 0.65, 'ԱՆԳԱ ՀՅՈՒՐԱՆՈՑ    ANGA HOTEL', '#cea669')
  for (const y of [7.136, 10.36, 13.58]) {
    for (const x of [-3, 0, 3]) {
      glass(f, x, y + 0.133, 1.56, 2.413, 0.122, 8, 2, iron)
      f.box(trim, x, y + 2.703, 0.13, 1.912, 0.183, 0.292)
      f.box(ivory, x, y, 0.58, 2.386, 0.209, 1.243)
      t.rail(f, x, y + 0.111, 1.143, 2.378)
      for (const s of sides) {
        f.box(iron, x + s * 1.161, y + 1.007, 0.632, 0.068, 0.072, 1.104)
        for (let j = 0; j < 5; j++)
          f.box(iron, x + s * 1.161, y + 0.541, 0.182 + j * 0.211, 0.045, 0.95, 0.045)
      }
    }
  }
  for (const y of [6.864, 16.624, 20.27]) f.box(ivory, 0, y, 0.126, 10.16, 0.337, 0.476)
  for (const s of sides)
    for (let j = 0; j < 29; j++) f.box(trim, s * 4.716, 3.65 + j * 0.574, 0.112, 0.476, 0.493, 0.289)
  glass(f, 0, 17.27, 7.41, 1.843, 0.129, 9, 5, grey)
}
function konyak(f) {
  const stone = 0xb09d87,
    slate = 0x595654
  f.panel(0, -0.6, 4.156, 0.051, 12.83, grey, 22)
  f.panel(0, 4.143, 25.48, 0.036, 4.67, slate, 22)
  for (const x of [-4.03, -1.14, 1.14, 4.03]) {
    for (let j = 0; j < 6; j++) {
      const y = 4.442 + 3.472 * j
      glass(f, x, y, 1.559, 2.771, 0.184, 9 + (j % 3), 1, iron)
      f.box(iron, x, y + 1.988, 0.236, 1.577, 0.082, 0.074)
    }
    if (Math.abs(x) > 3) glass(f, x, 0.451, 2.422, 2.896, 0.141, 9, 2)
  }
  for (const s of sides) {
    f.box(stone, s * 2.588, 11.193, 0.409, 0.758, 14.49, 0.974)
    f.box(0xccb199, s * 5.714, 14.658, 0.155, 1.11, 21.28, 0.383)
    f.box(stone, s * 2.468, 1.763, 0.58, 0.746, 3.571, 1.201)
  }
  f.box(stone, 0, 18.077, 0.414, 5.916, 0.731, 0.991)
  f.box(iron, 0, 25.375, 0.116, 12.896, 0.249, 0.719)
  lobby(f, 4.151, 1.532, bronze)
  plate(f, 0, 3.794, 1.54, 5.728, 0.817, 'KONYAK HOTEL', '#443529', '#ffd89c')
}
function bella(f, t) {
  // The end bay wraps a pale signboard around a dark, glazed corner.
  const brown = 0x524440,
    apricot = 0xeed4a3
  for (const x of [-9.34, -6.62, -3.9, -1.18, 1.54]) {
    glass(f, x, 0.265, 2.27, 2.832, 0.113, 13, 2, brown)
    t.arch(f, x, 4.089, 5.78, 0.882, 0.072, apricot, brown)
    glass(f, x, 4.102, 1.68, 1.689, 0.206, 8, 2, brown)
    glass(f, x, 8.924, 1.947, 2.16, 0.094, 9, 3, brown)
  }
  f.box(ivory, -4.08, 8.153, 0.142, 14.891, 0.186, 0.387)
  letters(f, -4.03, 7.42, 0.232, 10.867, 0.806, 'ՀՅՈՒՐԱՆՈՑ   ·   HOTEL BELLA', '#8d3825')
  f.panel(7.129, 0, 12.691, 0.102, 8.777, brown, 22)
  for (const side of sides) {
    const e = f.shift(7.11 + side * 2.801, 0.512, -side * 0.214)
    for (let j = 0; j < 3; j++) glass(e, 0, 0.266 + j * 4.152, 2.86, 4.081, 0.143, 7 + j, 3, brown)
  }
  f.box(apricot, 7.11, 8.08, 0.731, 2.737, 9.079, 0.408)
  letters(f, 7.11, 11.202, 0.959, 2.495, 0.576, 'HOTEL', '#383638')
  letters(f, 7.11, 10.412, 0.961, 2.361, 0.852, 'Bella', '#901f1f')
  const door = f.shift(7.11, 0)
  lobby(door, 3.549, 1.87, brown)
}
export function hotelDraw(q, tools) {
  const [fn, wall, floors] = {
    nacho: [nacho, 0xe6c69b, 5],
    bella: [bella, 0xefdaaa, 3],
    anga: [anga, 0xe9ccad, 6],
    konyak: [konyak, 0xd7bda0, 7],
  }[q.key]
  return (f, outline) => {
    outline(q.height, wall, (edge, w, h) => {
      if (Math.abs(edge.z) < 0.24 && Math.cos(edge.dir) > 0.998) return
      windows(edge, w, h, floors, wall)
    })
    fn(f, tools)
  }
}
