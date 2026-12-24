import { box, orb, cyl, decal, mat, paintNow, std, shade, label, PI, TAU, rnd } from './engine.js'
import { stones, basins, parkBenches } from './khachkarPlan.js'

// Incised paths, light-catching edges and warm, granular tuff. One surface
// per motif shared by the stones, including the carved returns on the sides.
const cuts = []
export function carving(style) {
  if (cuts[style]) return cuts[style]
  const base = ['#ae6447', '#b77554', '#a3533e'][style]
  const map = paintNow(384, 768, (c, w, h) => {
    c.fillStyle = base
    c.fillRect(0, 0, w, h)
    c.translate(w / 2, h / 2)
    c.lineCap = c.lineJoin = 'round'
    function chisel(path, width) {
      for (const [offset, thickness, colour] of [
        [4, 9, '#582a22'],
        [-2, 5, '#e4a575'],
        [0, 0, base],
      ]) {
        c.save()
        c.translate(0, offset)
        c.beginPath()
        path()
        c.lineWidth = width + thickness
        c.strokeStyle = colour
        c.stroke()
        c.restore()
      }
    }
    const rosette = (u, v, r, n) => {
      c.save()
      c.translate(u, v)
      chisel(() => c.arc(0, 0, r, 0, TAU), 6)
      chisel(() => {
        for (let j = 0; j < n; j++) {
          const a = (j * TAU) / n,
            b = ((j + 2.8) * TAU) / n
          c.moveTo(0, 0)
          c.quadraticCurveTo(r * Math.cos(b), r * Math.sin(b), r * 0.92 * Math.cos(a), r * 0.92 * Math.sin(a))
        }
      }, 4)
      c.restore()
    }
    chisel(() => {
      c.rect(-181, -373, 362, 746)
      c.rect(-123, -267, 246, 607)
    }, 7)
    for (let s of [-1, 1]) {
      for (let k of [-1, 1])
        chisel(() => {
          for (let y = -359; y <= 355; y += 3) c.lineTo(s * 152 + k * 15 * Math.sin(((y + 359) * PI) / 36), y)
        }, 5)
      rosette(72 * s, -208, 32, 7 + style)
      chisel(() => {
        c.moveTo(0, 101)
        c.bezierCurveTo(61 * s, 101, 54 * s, 24, 100 * s, 0)
        c.moveTo(0, 78)
        c.bezierCurveTo(47 * s, 63, 3 * s, 22, 49 * s, 0)
      }, 8)
      chisel(() => {
        c.moveTo(0, -128)
        c.lineTo(s * 98, -128)
        c.moveTo(0, -111)
        c.lineTo(s * 98, -111)
        for (let t of [-1, 1]) {
          c.moveTo(73 * s, -118)
          c.quadraticCurveTo(81 * s, -119 + t * 31, 104 * s, -119 + t * 33)
        }
      }, 8)
    }
    chisel(() => {
      for (let s of [-1, 1]) {
        c.moveTo(s * 9, 110)
        c.lineTo(s * 9, -239)
        c.moveTo(s * 37, -249)
        c.quadraticCurveTo(0, -236, 0, -192)
        c.moveTo(s * 37, 125)
        c.quadraticCurveTo(0, 102, 0, 74)
      }
    }, 9)
    for (let j = -2; j <= 2; j++)
      chisel(() => {
        c.moveTo(52 * j, -362)
        c.lineTo(52 * j + 32, -322)
        c.lineTo(52 * j, -282)
        c.lineTo(52 * j - 32, -322)
        c.closePath()
      }, 6)
    rosette(0, 228, 91, 9 + style * 2)
    for (let j = 0; j < 37000; j++) {
      c.fillStyle = j % 3 ? '#42181228' : '#ffe3ad40'
      c.fillRect(rnd() * w - 192, rnd() * h - 384, rnd() * 2.75, rnd() * 3.3)
    }
  })
  return (cuts[style] = std(0xffffff, { map }))
}
function monument() {
  // Broad plinth with a rising flight and a bronze cloak folded down the back.
  const granite = 0xbaaa97
  for (let j = 0; j < 8; j++) box(granite, 0, 0.072 + j * 0.142, -40.1 - j * 0.53, 5.75, 0.152, 13 - j * 1.06)
  box(0xcbbcaa, 0, 1.256, -43.5, 4.59, 0.32, 4.89)
  box(0x867766, 0, 1.452, -43.5, 3.94, 0.114, 4.28)
  decal(label('ԳԱՐԵԳԻՆ ՆԺԴԵՀ', '#a79480', '#382e26', 7.2), 0, 1.25, -41.04, 2.24, 0.292)
  for (let s of [-1, 1]) {
    box(mat.bronze, 0.39 * s, 1.65, -43.1 + s * 0.3, 0.62, 0.34, 1.32)
    cyl(mat.bronze, 0.41 * s, 2.48, -43.37 + s * 0.29, 0.264, 1.88, 0.079 * s)
    orb(mat.bronze, 0.319 * s, 3.67, -43.47 + s * 0.18, 0.85, 1.91, 0.995)
  }
  orb(mat.bronze, 0, 4.76, -43.54, 1.64, 2.36, 1.18)
  for (let j = -6; j <= 6; j++) {
    const a = j * 0.31
    box(
      mat.bronze,
      Math.sin(a) * 1.01,
      3.529,
      -43.53 - Math.cos(a) * 0.923,
      0.44,
      4.3 - 0.1 * Math.cos(a * 4),
      0.38,
      null,
      0.211,
      -a,
      0.033,
    )
  }
  for (let s of [-1, 1]) {
    orb(mat.bronze, s * 0.844, 4.85, -43.5, 0.592, 1.62, 0.689, null, -0.126, 0, 0.13 * s)
    cyl(mat.bronze, 0.85 * s, 4.11, -43.2, 0.245, 1.2, -0.3)
    orb(mat.bronze, 0.85 * s, 3.54, -43.01, 0.351, 0.511, 0.341)
  }
  cyl(mat.bronze, 0, 5.827, -43.43, 0.324, 0.586)
  orb(mat.bronze, 0, 6.29, -43.376, 0.825, 1.116, 0.984)
  orb(mat.bronze, 0, 6.55, -43.523, 0.921, 0.756, 1.031)
  orb(mat.bronze, 0, 6.19, -42.921, 0.131, 0.278, 0.174)
  orb(mat.bronze, 0, 5.987, -42.988, 0.476, 0.142, 0.141)
}
export function khachkarPark(bench, jet) {
  const surfaces = [0, 1, 2].map(carving)
  for (const { x, z, h, side, style } of stones) {
    const color = [0xab6549, 0xbb7757, 0xa05540][style],
      w = h * 0.5
    shade(x, 0.039, z, 1.85, 2.29)
    box(0xbeb2a3, x, 0.14, z, 0.899, 0.28, 1.526)
    box(color, x, 0.27 + h * 0.5, z, 0.377, h, w)
    decal(surfaces[style], x - 0.19 * side, 0.27 + h * 0.5, z, w, h, (-side * PI) / 2)
    for (const k of [-1, 1]) box(color, x - 0.22 * side, h / 2 + 0.27, z + k * (w * 0.47), 0.067, h, 0.038)
    // Relief at the centre of the interlacing.
    box(color, x - 0.217 * side, 0.27 + h * 0.58, z, 0.065, h * 0.442, w * 0.088)
    box(color, x - 0.216 * side, 0.27 + h * 0.654, z, 0.065, 0.087, w * 0.47)
  }
  for (const [x, z] of parkBenches) bench(x, z, Math.sign(x))
  for (const [i, [x, z]] of basins.entries()) {
    const sides = i ? 4 : 8,
      a0 = i ? PI / 4 : 0,
      r = 3.26,
      width = 2 * r * Math.tan(PI / sides)
    if (i) box(mat.water, x, 0.34, z, 6.23, 0.044, 6.23, null, 0, a0)
    else cyl(mat.water, x, 0.334, z, 3.278, 0.044)
    jet(x, z, 0.392)
    for (let j = 0; j < sides; j++) {
      const a = a0 + (j * TAU) / sides
      for (const [y, w, h, d, color] of [
        [0.195, width, 0.384, 0.5, 0xa87c66],
        [0.415, width + 0.16, 0.105, 0.648, 0xd7c4ac],
      ]) {
        box(color, x + Math.sin(a) * r, y, z + Math.cos(a) * r, w, h, d, null, 0, a)
      }
    }
    cyl(0x658989, x, 0.456, z, 0.601, 0.303)
    for (let j = 0; j < 16; j++) {
      const a = (TAU * j) / 16
      orb(
        0xb6dce3,
        x + Math.sin(a) * 1.761,
        0.668,
        z + Math.cos(a) * 1.761,
        0.049,
        1.42,
        0.049,
        null,
        -0.57,
        a,
        0,
        false,
      )
      orb(
        0xe2ffff,
        x + Math.sin(a) * 1.425,
        1.163,
        z + Math.cos(a) * 1.425,
        0.14,
        0.224,
        0.128,
        null,
        0,
        0,
        0,
        false,
      )
    }
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = s * 7.13 - 1.61,
        z = -83.92 - 6.05 * j
      cyl(0x393733, x, 1.71, z, 0.068, 3.428)
      cyl(0x383836, x, 0.359, z, 0.173, 0.67)
      orb(mat.bulb, x, 3.56, z, 0.39)
    }
    for (const x of [-11.7, 2.39]) box(0xc7b7a3, x + 3.225 + s * 3.177, 0.106, -96.14, 0.154, 0.212, 24.68)
  }
  monument()
}
