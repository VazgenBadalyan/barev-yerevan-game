import { mat, orb, cyl, shade, label, PI } from './engine.js'
import { ends, seatRows } from './squarePatioPlan.js'
import { cafeGuests } from './tamanyan.js'

const wood = 0x925134,
  brass = 0xc79249,
  linen = 0xe9dfc8,
  red = 0x842135
function disc(f, m, x, y, z, r, h) {
  const [a, b] = f.point(x, z)
  cyl(m, a, y, b, r, h)
}
function umbrella(f, x) {
  const z = 1.34
  disc(f, linen, x, 1.52, z, 0.048, 3.04)
  disc(f, 0x473834, x, 0.07, z, 0.32, 0.105)
  for (let i = 0; i < 4; i++) {
    const q = f.shift(x, z, (i * PI) / 2)
    // Stitched red canvas over four ivory ribs, with a raised vent.
    q.quad(
      [
        [-1.928, 2.58, 1.928],
        [1.928, 2.58, 1.928],
        [0.19, 3.04, 0.19],
        [-0.19, 3.04, 0.19],
      ],
      21,
      i % 2 ? 0x97283b : red,
      null,
      0.75,
    )
    q.box(red, 0, 2.524, 1.925, 3.86, 0.125, 0.037)
    q.box(0xcb955f, 0, 2.475, 1.948, 3.86, 0.014, 0.014)
    q.shift(0, 0, PI / 4).box(linen, 1.354, 2.79, 0, 2.75, 0.042, 0.054, -0.17)
    q.box(linen, 0.736, 2.558, 0, 1.55, 0.042, 0.037, 0.31)
    q.box(mat.bulb, 0.05, 2.37, 1.75, 0.53, 0.037, 0.044)
  }
  f.box(red, x, 3.074, z, 0.53, 0.081, 0.53)
  disc(f, brass, x, 3.166, z, 0.054, 0.112)
}
function planter(f, x, z, w) {
  f.box(wood, x, 0.345, z, w, 0.689, 0.427)
  f.box(0xe7d6b5, x, 0.357, z + 0.221, w - 0.22, 0.384, 0.031)
  f.box(0xf1c78c, x, 0.356, z + 0.242, w - 0.295, 0.303, 0.01)
  for (const k of [-1, 1]) {
    f.box(0x482f21, x + k * (w * 0.5 - 0.031), 0.347, z, 0.052, 0.73, 0.448)
    f.box(brass, x + k * (w * 0.5 - 0.031), 0.72, z, 0.071, 0.035, 0.48)
  }
  f.box(0x342821, x, 0.7, z, w + 0.02, 0.045, 0.399)
  for (let j = 0; j < 13; j++) {
    const [a, b] = f.point(x + (w * (j - 6)) / 14, z + 0.067 * Math.sin(j * 4.4))
    const t = (1 + Math.cos(j * 2.39 + x)) * 0.5
    orb(
      [0x818e39, 0x425a29, 0x748132, 0x547033][j % 4],
      a,
      0.918 + t * 0.047,
      b,
      0.23,
      0.41 + t * 0.258,
      0.29,
      null,
      0,
      j,
      Math.sin(j) * 0.34,
      false,
    )
  }
}
function table(f, x) {
  const z = 1.98
  const [a, b] = f.point(x, z)
  shade(a, 0.017, b, 2, 1.25, f.yaw)
  disc(f, 0x383230, x, 0.4, z, 0.059, 0.79)
  f.box(0x6a4127, x, 0.754, z, 0.85, 0.069, 0.77)
  for (let i = -3; i <= 3; i++) f.box(i % 3 ? 0x9e6443 : wood, x + i * 0.118, 0.805, z, 0.114, 0.035, 0.774)
  for (let k of [-1, 1]) {
    const u = x + k * 0.703
    f.box(0xd4ad82, u, 0.453, z, 0.47, 0.093, 0.49)
    for (let j of [-1, 1]) {
      f.box(0x44332b, u - k * 0.19, 0.217, z + 0.19 * j, 0.036, 0.452, 0.034, -k * 0.12)
      f.box(0x44332b, u + k * 0.212, 0.45, z + 0.19 * j, 0.036, 0.926, 0.034, k * 0.043)
    }
    for (let j = 0; j < 5; j++)
      f.box(j % 2 ? 0xb48e73 : 0xd4ad82, u + k * 0.218, 0.686 + j * 0.054, z, 0.061, 0.047, 0.49)
    disc(f, linen, x + k * 0.239, 0.838, z, 0.13, 0.024)
    disc(f, linen, x + k * 0.239, 0.896, z, 0.06, 0.109)
    disc(f, 0x331a0e, x + k * 0.239, 0.954, z, 0.051, 0.011)
  }
  disc(f, brass, x, 0.938, z - 0.194, 0.064, 0.24)
  disc(f, mat.bulb, x, 1.09, z - 0.194, 0.101, 0.119)
}
export function buildSquarePatio(hotel) {
  const f = hotel.edge(...ends),
    guests = cafeGuests(null)
  f.box(0x4e3c33, 0, 3.44, -2.48, 16.37, 0.27, 5.47)
  f.box(0xbda180, 0, 3.641, -2.48, 16.48, 0.13, 5.6)
  f.box(0x5a4639, 0, 0.009, 1.76, 15.86, 0.012, 3.65)
  for (let j = -4; j <= 4; j++) {
    const x = j * 1.78
    f.panel(x, 0.12, 3.28, -0.17, 1.76, j % 2 ? 0xb8a8a5 : 0xaca49f, j % 3 ? 15 : 14)
    f.box(0x342720, x - 0.885, 1.68, -0.069, 0.085, 3.31, 0.137)
    f.box(0x402f29, x, 2.63, -0.068, 1.78, 0.079, 0.15)
    f.box(mat.bulb, x, 3.281, 0.021, 1.74, 0.044, 0.052)
  }
  for (let k of [-1, 1]) {
    f.box(brass, 0.147 * k, 1.158, 0.028, 0.044, 0.83, 0.05)
    for (let i = 0; i < 4; i++) planter(f, k * (1.83 + i * 1.755), 3.53, 1.735)
    for (let i = 0; i < 2; i++) {
      const side = f.shift(k * 7.81, 1.01 + i * 1.62, (-k * PI) / 2)
      planter(side, 0, 0, 1.598)
      for (const j of [-1, 1]) side.box(0x575755, j * 0.776, 1.247, 0, 0.044, 1.103, 0.064)
      side.box(0x808787, 0, 1.792, 0, 1.59, 0.024, 0.048)
      // Faint frosted safety stripes on the windbreak.
      for (const y of [1.35, 1.404]) side.box(0xc6d0cc, 0, y, 0, 1.58, 0.018, 0.016)
    }
    for (const i of [1.98, 5.93]) umbrella(f, k * i)
  }
  for (const x of seatRows) {
    table(f, x)
    if (x === -3.93 || x === 6.31) guests.table(f, x, 1.98)
  }
  f.sign(
    label('THE  SQUARE     •     RESTAURANT  &  TERRACE', '#432d29', '#fff1ce', 12),
    0,
    3.493,
    0.307,
    6.68,
    0.462,
  )
  f.sign(label('THE  SQUARE', '#882435', '#fff1ce', 6), 0, 1.759, 0.093, 1.54, 0.237)
  return guests.update
}
