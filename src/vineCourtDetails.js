import { box, cyl, orb, PI, decal, shade } from './engine.js'
import { courtGrade, courtStairs } from './vineCourtPlan.js'

const iron = 0x413c39,
  ochre = 0xbea16a,
  dark = 0x58423a,
  pine = 0x886246
function twinFlights() {
  for (const { x, z, y, count, depth, rise } of courtStairs) {
    const width = 1.126
    const timber = x < 0 ? 0x8d7968 : 0x846747
    for (let i = 0; i < count; i++) {
      const top = y + (i + 1) * rise,
        mid = z - (i + 0.5) * depth
      box(i % 3 === 1 ? 0x826c58 : timber, x, top - 0.047, mid, width, 0.089, depth + 0.023)
      box(0xc2a882, x, top - 0.032, mid + depth * 0.49, width, 0.029, 0.027)
    }
    const angle = Math.atan2(rise, depth)
    for (const sign of [-1, 1]) {
      const side = x + sign * 0.593,
        len = Math.hypot(rise, depth) * count,
        mid = z - (count * depth) / 2
      box(iron, side - sign * 0.078, 1.661 - (count * rise) / 2 - 0.083, mid, 0.107, 0.144, len, null, angle)
      for (const k of [0, count / 2, count]) cyl(iron, side, y + rise * k + 0.418, z - k * depth, 0.028, 1.04)
      cyl(
        x < 0 ? iron : 0xc3bba4,
        side,
        1.661 - (count * rise) / 2 + 0.9,
        mid,
        0.036,
        len + 0.246,
        PI / 2 + angle,
      )
      cyl(iron, side, 1.661 - (count * rise) / 2 + 0.59, mid, 0.014, len, PI / 2 + angle)
    }
    box(timber, x, 1.595, -3.72, width, 0.132, 0.464)
  }
}
function bench(x, z, len, c, angle = 0) {
  const y = courtGrade(x, z),
    s = Math.sin(angle),
    a = Math.cos(angle)
  function slat(u, v, t, w, h, d, m) {
    box(m, x + u * a + t * s, y + v, z - u * s + t * a, w, h, d, null, 0, angle)
  }
  for (let i = -2; i <= 2; i++) slat(0, 0.471, i * 0.11, len, 0.067, 0.106, i === 1 ? pine : c)
  for (const sign of [-1, 1]) {
    for (const r of [-1, 1]) slat(sign * len * 0.404, 0.189, r * 0.182, 0.11, 0.516, 0.094, dark)
    slat(0, 0.356, sign * 0.232, len - 0.077, 0.143, 0.047, iron)
  }
  shade(x, y + 0.012, z, len * 1.055, 0.81, angle)
}
function canopy(leaf) {
  const vine = 0x634b32
  const branches = [
    [-0.957, -1.41, 4.143],
    [1.06, 4.581, 3.407],
  ]
  for (const [x, z, h] of branches) {
    const y = courtGrade(x, z)
    cyl(iron, x, (h + y) * 0.5, z, 0.033, h - y + 0.21)
    for (let i = 0; i < 4; i++) {
      const d = i === 0 ? 0.092 : 0.059
      cyl(
        vine,
        x + 0.132 * Math.sin(i * 1.642),
        y + (h - y) * (0.12 + i * 0.25),
        z + 0.061,
        d,
        (h - y) * 0.324,
        0,
        0,
        i % 2 ? 0.231 : -0.188,
      )
    }
    cyl(vine, x - 0.784, h - 0.122, z, 0.07, 1.679, 0, 0, 1.291)
    cyl(iron, -1.303, h, z, 0.024, 7.992, 0, 0, PI / 2)
  }
  for (let i = 0; i < 7; i++) {
    const x = -4.24 + i * 1.013
    cyl(i === 3 ? pine : iron, x, 3.807, 1.331, 0.018, 9.237, PI / 2 + 0.122)
  }
  // Keep a patch of sky amid the leaves, with clusters hanging below
  // the tendrils. Share the grapevine material with the Rustaveli passage.
  for (let i = 0; i < 61; i++) {
    const a = i * 2.39996,
      r = Math.sqrt(i / 60)
    const x = -0.693 + 3.953 * r * Math.cos(a),
      z = 0.863 + 4.832 * r * Math.sin(a)
    if (x < -2.367 && z > 0.192 && z < 2.368) continue
    const y = 3.982 - z * 0.122 + Math.cos(a * 4.01) * 0.124
    decal(leaf, x, y, z, 1.672, 1.46, a, -PI / 2 + 0.468 * Math.cos(a * 1.42))
    if (i % 4) continue
    cyl(vine, x, y - 0.135, z, 0.014, 0.312)
    for (let j = 0; j < 8; j++) {
      const s = 0.078 * (1 - j * 0.089)
      orb(
        i % 3 === 0 ? 0x958740 : 0x533855,
        x + s * Math.cos(j * 2.31),
        y - 0.226 - j * 0.026,
        z + s * Math.sin(j * 2.31),
        0.083,
        0.108,
        0.083,
      )
    }
  }
}
function objects() {
  const x = 2.95,
    z = -1.02
  const y = courtGrade(x, z)
  box(pine, x, y + 0.757, z, 1.314, 0.061, 0.462)
  box(0xad412f, x, y + 0.8, z, 1.341, 0.027, 0.488)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) box(dark, x + 0.522 * a, y + 0.336, z + b * 0.183, 0.07, 0.795, 0.072)
  for (let i = 0; i < 5; i++)
    orb(
      i % 2 ? 0xc98826 : 0x952b21,
      x - 0.317 + i * 0.125,
      y + 0.867,
      z + 0.085 * Math.sin(i * 1.88),
      0.127,
      0.118,
      0.132,
    )
  const terracotta = 0x965537
  for (const [u, v] of [
    [1.349, 7.695],
    [1.118, 7.283],
    [1.27, 8.112],
    [-2.628, -3.122],
  ]) {
    const g = courtGrade(u, v)
    cyl(terracotta, u, g + 0.156, v, 0.172, 0.365)
    cyl(0xb77852, u, g + 0.307, v, 0.19, 0.077)
    cyl(0x523725, u, g + 0.351, v, 0.163, 0.012)
    for (let i = 0; i < 6; i++) {
      const a = i * 2.441
      orb(
        i % 2 ? 0x536835 : 0x76823a,
        u + 0.131 * Math.sin(a),
        g + 0.454,
        v + 0.13 * Math.cos(a),
        0.158,
        0.397,
        0.084,
        undefined,
        0.625,
        a,
      )
    }
  }
  // The south wall has a rough ladder propped against it.
  for (const a of [-1, 1]) box(0x71553b, -0.158 + a * 0.237, 1.414, 10.434, 0.059, 3.446, 0.062, null, 0.177)
  for (let i = 0; i < 11; i++) box(pine, -0.158, 0.09 + i * 0.273, 10.174 + i * 0.048, 0.553, 0.042, 0.059)
  for (let i = 0; i < 2; i++) cyl(iron, -1.48, 4.192 + i * 0.235, 4.561, 0.016, 13.029, PI / 2)
  for (const sign of [-1, 1]) cyl(0x847e70, -6.001, 0.009, 4.88 + sign * 0.176, 0.24, 0.517)
}
export function vineYardDetails(leaf) {
  twinFlights()
  bench(-0.934, -3.302, 2.532, ochre)
  bench(-7.398, 1.302, 2.314, 0xc4af7b, PI / 2)
  canopy(leaf)
  objects()
}
