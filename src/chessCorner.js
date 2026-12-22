import { chessCorner } from './crossroadsPlan.js'
import { box, orb, cone, cyl, shade, label, decal } from './engine.js'

const basalt = 0x504945,
  tuf = 0xc48869,
  walnut = 0x773c26,
  cream = 0xffebbe,
  iron = 0x262724
// Cast pieces at two sizes, both for play and the sculptures behind the table.
export function figure(type, x, y, z, s, colour, dir) {
  const ring = (level, r, h) => cyl(colour, x, y + s * level, z, r * s, h * s)
  const cap = (level, w, h = w) => orb(colour, x, y + level * s, z, w * s, h * s, w * s)
  ring(0.056, 0.255, 0.112)
  cap(0.137, 0.472, 0.169)
  cone(colour, x, y + s * 0.412, z, s * 0.199, s * 0.553)
  ring(0.427, 0.111, 0.48)
  ring(0.602, 0.184, 0.076)
  if (type === 'p') cap(0.766, 0.356)
  if (type === 'n') {
    orb(colour, x, y + 0.848 * s, z, 0.32 * s, 0.634 * s, 0.362 * s, undefined, dir * 0.28)
    orb(colour, x, y + 0.931 * s, z + 0.161 * dir * s, 0.218 * s, 0.269 * s, 0.392 * s, undefined, dir * 0.42)
    for (const k of [-1, 1])
      cone(colour, x + k * 0.084 * s, y + 1.165 * s, z - 0.02 * s * dir, s * 0.065, s * 0.205)
  }
  if (type === 'r') {
    ring(0.725, 0.204, 0.221)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      box(
        colour,
        x + s * 0.161 * Math.sin(a),
        y + 0.88 * s,
        z + s * 0.161 * Math.cos(a),
        s * 0.113,
        s * 0.121,
        s * 0.097,
        null,
        0,
        a,
      )
    }
  }
  if (type === 'b') {
    cap(0.82, 0.339, 0.42)
    cap(1.041, 0.112)
  }
  if (type === 'k' || type === 'q') {
    cone(colour, x, y + 0.755 * s, z, 0.194 * s, 0.331 * s, Math.PI)
    ring(0.91, 0.2, 0.079)
    cap(0.965, 0.274, 0.132)
    if (type === 'k') {
      box(colour, x, y + 1.129 * s, z, 0.085 * s, 0.244 * s, 0.084 * s)
      box(colour, x, y + 1.155 * s, z, 0.254 * s, 0.073 * s, 0.084 * s)
    } else cap(1.051, 0.137)
  }
}
export function parkBoard(build) {
  return build(chessCorner, 'Շախմատ · Circular Park', () => {
    shade(0, 0.015, 0, 3.5, 2.1)
    for (const sign of [-1, 1]) {
      const x = 1.218 * sign
      for (const side of [-1, 1]) {
        box(basalt, x, 0.195, side * 0.53, 0.404, 0.415, 0.155)
        box(iron, x, 0.404, side * 0.53, 0.526, 0.069, 0.158)
      }
      for (let j = -2; j <= 2; j++)
        box(j % 2 ? 0x9e5232 : 0x834026, x + j * 0.107, 0.47, 0, 0.098, 0.066, 1.423)
    }
    cyl(basalt, 0, 0.082, 0, 0.416, 0.17)
    cyl(tuf, 0, 0.415, 0, 0.287, 0.558)
    cyl(basalt, 0, 0.663, 0, 0.378, 0.065)
    box(tuf, 0, 0.754, 0, 1.198, 0.142, 1.198)
    box(basalt, 0, 0.834, 0, 1.286, 0.064, 1.286)
    box(walnut, 0, 0.879, 0, 1.194, 0.032, 1.194)
    box(0xd49c50, 0, 0.897, 0, 1.068, 0.011, 1.068)
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const x = (j - 3.5) * 0.131,
          z = (i - 3.5) * 0.131
        box((i + j) % 2 ? 0x653525 : 0xead09f, x, 0.909, z, 0.131, 0.015, 0.131)
        const type = j === 1 || j === 6 ? 'p' : j === 0 || j === 7 ? 'rnbqkbnr'[i] : null
        if (type) figure(type, x, 0.918, z, 0.127, j < 2 ? cream : iron, j < 2 ? 1 : -1)
      }
    box(0x8c3425, 0, 0.987, -0.566, 0.336, 0.177, 0.106)
    for (const k of [-1, 1]) {
      cyl(iron, k * 0.078, 1.091, -0.566, 0.025, 0.045)
      cyl(cream, k * 0.078, 0.989, -0.506, 0.065, 0.017, Math.PI / 2)
      box(iron, k * 0.078, 1, -0.492, 0.006, 0.056, 0.005, null, 0, 0, k * 0.737)
    }
    shade(6.05, 0.02, -1.427, 4.3, 2.376)
    box(basalt, 6.05, 0.189, -1.427, 3.09, 0.391, 1.36)
    box(tuf, 6.05, 0.406, -1.427, 3.13, 0.072, 1.39)
    decal(label('ՇԱԽՄԱՏ', '#443834', '#ffe9ba', 5), 6.05, 0.202, -0.738, 1.235, 0.241)
    for (const [type, x, scale, colour] of [
      ['r', 5.09, 1.14, iron],
      ['k', 6.05, 1.18, cream],
      ['n', 7.01, 1.081, iron],
    ])
      figure(type, x, 0.445, -1.427, scale, colour, 1)
  })
}
