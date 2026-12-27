import { label, paint, std, TAU } from './engine.js'
import { row, ledge, band, iron, sides } from './amiryanStone.js'
import {
  galleries,
  columns,
  stonePiers,
  curve,
  porchDepth,
  halfWidth,
  screenZ,
  spanRadius,
  spring,
} from './shukaPlan.js'

// The open metalwork sits behind a recessed stone vault. Keep the large
// openings modelled and put the small repeated flowers in one bitmap.
function bronzeScreen() {
  const map = paint(1024, 512, (c, w, h) => {
    const grd = c.createLinearGradient(0, 0, 0, h)
    grd.addColorStop(0, '#231917')
    grd.addColorStop(0.55, '#392c1d')
    grd.addColorStop(1, '#161e23')
    c.fillStyle = grd
    c.fillRect(0, 0, w, h)
    c.lineJoin = 'round'
    for (let y = 0; y <= h; y += 42) {
      for (let x = 0; x <= w + 20; x += 42) {
        const a = x + (y % 84 ? 21 : 0)
        c.save()
        c.translate(a, y)
        c.strokeStyle = '#bf995d'
        c.lineWidth = 2.6
        for (let j = 0; j < 8; j++) {
          c.rotate(Math.PI / 4)
          c.beginPath()
          c.moveTo(0, 2)
          c.bezierCurveTo(-12, 11, -3, 18, 0, 22)
          c.bezierCurveTo(4, 17, 11, 10, 0, 2)
          c.stroke()
        }
        c.beginPath()
        c.arc(0, 0, 5, 0, TAU)
        c.fillStyle = '#debd83'
        c.fill()
        c.restore()
      }
    }
    c.strokeStyle = '#967044'
    c.lineWidth = 3
    for (let i = 0; i <= 8; i++) {
      c.beginPath()
      c.moveTo(i * 128, 0)
      c.lineTo(i * 128, h)
      c.stroke()
    }
    c.globalCompositeOperation = 'destination-in'
    c.beginPath()
    c.arc(w / 2, h, 510, 0, TAU)
    c.fill()
  })
  return std(0xffffff, { map, alphaTest: 0.49, roughness: 0.68 })
}
// Grey-rose tuff in sawn blocks, as in the photo of 2023: File:Yerevan Central Covered
// Market known as Pak Shuka.jpg by Poshotenk, CC BY-SA 4.0. Mouldings a shade darker.
const rose = 0xa88c82,
  tuff = 32
function shell(f) {
  const R = spanRadius,
    z = porchDepth
  const slabs = 42
  // Each wedge has a front, two concentric courses and a soffit running
  // back to the screen. The street sees actual depth as it passes the arch.
  for (let i = 0; i < slabs; i++) {
    const a = (Math.PI * i) / slabs,
      b = (Math.PI * (i + 1)) / slabs
    const p = curve(a, R + 0.78, z),
      q = curve(b, R + 0.78, z)
    f.quad([p, [p[0], 21.43, z], [q[0], 21.43, z], q], tuff, rose)
    for (const [r, t, d, c] of [
      [R, 0.22, z + 0.11, 0x6f5a52],
      [R + 0.22, 0.146, z + 0.052, 0xb0968b],
      [R + 0.366, 0.268, z + 0.109, 0x7a6259],
      [R + 0.634, 0.17, z + 0.177, 0xa58a80],
    ]) {
      f.quad(
        [curve(a, r, d), curve(a, r + t, d), curve(b, r + t, d), curve(b, r, d)],
        36,
        c,
        null,
        i % 3 === 0 ? 0.73 : 0.94,
      )
      f.quad(
        [curve(a, r, d), curve(b, r, d), curve(b, r, z - 0.044), curve(a, r, z - 0.044)],
        36,
        c,
        null,
        0.52,
      )
    }
    for (let j = 0; j < 3; j++) {
      const d = screenZ + ((z - screenZ) * j) / 3,
        e = screenZ + ((z - screenZ) * (j + 1)) / 3
      f.quad([curve(a, R, d), curve(a, R, e), curve(b, R, e), curve(b, R, d)], 36, j % 2 ? 0x7c645b : 0x876d63)
      const t = (a + b) * 0.5,
        mid = (d + e) * 0.5
      f.quad(
        [
          curve(a + 0.007, R - 0.017, mid),
          curve(t, R - 0.017, d + 0.058),
          curve(b - 0.007, R - 0.017, mid),
          curve(t, R - 0.017, e - 0.058),
        ],
        36,
        0x57443d,
      )
    }
  }
  f.quad(
    [
      [-halfWidth, 21.43, 0.05],
      [halfWidth, 21.43, 0.05],
      [halfWidth, 21.43, z],
      [-halfWidth, 21.43, z],
    ],
    21,
    0x88665a,
  )
  for (const { x, w } of stonePiers) {
    const s = Math.sign(x)
    f.panel(s * (halfWidth + R + 0.78) * 0.5, -0.093, 21.43, z, halfWidth - R - 0.78, rose, tuff)
    f.panel(x, -0.088, spring, z + 0.019, 2 * w, 0x8a7067, tuff)
    for (const u of [s * halfWidth, s * R]) {
      const top = Math.abs(u) === halfWidth ? 21.43 : spring
      f.quad(
        [
          [u, -0.098, -0.035],
          [u, top, -0.035],
          [u, top, z],
          [u, -0.098, z],
        ],
        tuff,
        rose,
      )
    }
    f.panel(s * 18.88, 3.061, 7.032, z + 0.051, 1.622, 0x483834, 21)
    row(4, 1.516, (u) => band(f, u, 5.061, z + 0.066, 0.035, 3.899, 0xc2a382), s * 18.88)
    for (let j = 1; j <= 8; j++) band(f, s * 18.88, 3.061 + j * 0.441, z + 0.067, 1.575, 0.038, 0xbb9267)
  }
  for (const [y, w, d, h, c] of [
    [20.644, 43.89, z + 0.302, 0.18, 0xa58a80],
    [20.994, 44.01, z + 0.54, 0.435, 0x74605a],
    [21.32, 44.281, z + 0.798, 0.218, 0x937a71],
  ]) {
    ledge(f, 0, y, d, w, h, d - 0.058, c, 36)
  }
  row(15, 41.41, (x, i) => {
    const u = 2.765,
      tint = i % 2 ? 0xa0867c : 0x94796f
    f.panel(x, 17.958, 20.562, z + 0.043, u, tint, tuff, 0.92)
    ledge(f, x + u * 0.5, 20.121, z + 0.192, 0.181, 1.001, 0.189, 0x7a645b)
    const r = 0.468
    for (let j = 0; j < 9; j++) {
      const a = (j * Math.PI) / 9,
        b = ((j + 1) * Math.PI) / 9
      f.quad(
        [
          [x, 18.852, z + 0.087],
          [x + r * Math.cos(a), 18.852 + r * Math.sin(a), z + 0.087],
          [x + r * Math.cos(b), 18.852 + r * Math.sin(b), z + 0.087],
          [x, 18.852, z + 0.087],
        ],
        21,
        0x38322d,
      )
    }
    f.panel(x, 18.072, 18.853, z + 0.092, 2 * r, 0x4c5254, 8, 0.52)
    band(f, x, 18.665, z + 0.123, 0.064, 1.18, iron)
  })
}
function glass(f) {
  const z = screenZ + 0.146
  f.sign(bronzeScreen(), 0, spring + spanRadius * 0.5, screenZ, spanRadius * 2, spanRadius)
  row(12, 29.24, (x, i) => {
    const door = i >= 4 && i < 8
    f.panel(x, 0.01, 3.511, z, 2.47, iron, 21)
    f.panel(
      x,
      0.142,
      3.31,
      z + 0.032,
      2.363,
      door ? 0x6a6861 : 0x709ca6,
      door ? 9 : 29.27,
      door ? 0.53 : 0.94,
    )
    if (door) {
      band(f, x, 1.7, z + 0.07, 0.078, 3.257, iron)
      for (const s of sides) band(f, x + s * 0.135, 1.281, z + 0.098, 0.036, 0.475, 0xce9c60)
    } else {
      band(f, x, 0.5, z + 0.07, 2.408, 0.11, 0x40585b)
      for (let j = 0; j < 8; j++) band(f, x - 0.984 + j * 0.279, 2.151, z + 0.07, 0.021, 2.226, 0x88b6b9)
    }
    band(f, x + 1.179, 1.698, z + 0.072, 0.09, 3.333, iron)
  })
  ledge(f, 0, 3.477, 1.853, 29.57, 0.196, 1.291, 0xaa9a7c)
  ledge(f, 0, 3.326, 1.906, 29.67, 0.13, 0.228, iron)
  f.sign(label('ԵՐԵՎԱՆ ՍԻԹԻ', '#342922', '#f2d9a3', 8), 0, 3.509, 1.947, 6.292, 0.717)
  for (const s of sides) {
    ledge(f, s * 4.578, 1.696, 1.721, 0.195, 3.351, 0.53, iron)
    ledge(f, s * 4.569, 0.586, 1.934, 0.431, 1.138, 1.206, 0x66443b)
    ledge(f, s * 17.899, 8.331, 3.828, 2.119, 3.001, 0.175, 0x7f433c)
    f.sign(label('ՓԱԿ ՇՈՒԿԱ', '#6a4234', '#f1dbb1', 3), s * 17.899, 8.394, 3.848, 1.927, 0.64)
  }
}
// Small bunches of hanging flowers over the doors in the 2016 panorama.
// Triangular petals and tilted leaves share the stonework draw call.
function garland(f) {
  const palette = [0xe4929b, 0x9e2e4a, 0xecbdbe, 0xcb455b, 0xf4d6c7]
  const arc = (t, d) => [4.532 * Math.cos(t), 3.106 + 3.56 * Math.sin(t), d]
  const rng = (i) => 0.5 + Math.sin(i * 1523.21) * 0.5
  for (let j = 0; j < 54; j++) {
    const t = (j * Math.PI) / 54,
      u = ((j + 1) * Math.PI) / 54
    const [x, y] = arc(t, 0),
      [xx, yy] = arc(u, 0)
    const base = 2.176
    f.quad(
      [
        [x, y - 0.145, base],
        [xx, yy - 0.145, base],
        [xx, yy + 0.145, base],
        [x, y + 0.145, base],
      ],
      21,
      0x325137,
    )
    for (let i = 0; i < 10; i++) {
      const seed = 10 * j + i
      const a = x + 0.46 * (rng(seed) - 0.5),
        b = y + 0.31 * (rng(63 + seed) - 0.51) - rng(j) * i * 0.136,
        d = base + 0.29 * rng(314 + seed)
      const r = 0.153 - 0.005 * i
      const tone = i % 3 === 0 ? (i % 2 === 0 ? 0x326239 : 0x6d863c) : palette[(i + j) % palette.length]
      f.quad(
        [
          [a - r, b + 0.014, d],
          [a - 0.03, b + r * 1.41, d + 0.06],
          [a + r, b + 0.097, d - 0.06],
          [a, b - r * 0.931, d + 0.163],
        ],
        21,
        tone,
        null,
        0.77,
      )
    }
  }
}
export function coveredMarket(f, outline, arch) {
  outline(21.42, 0xcbaea4, (e, w) => {
    if (e.z > -2 && w > 32) return
    e.cornice(w, 21.4, 0.46, 0x655046)
    row(Math.floor(w / 4.3), w, (x, i) => {
      arch(e, x, 3, 11.56, 0.97, 0.19, 0x544942)
      e.panel(x, 0.07, 2.81, 0.11, 2.94, 0xe2d0b9, 15 + (i % 5))
    })
  })
  flanks(f)
  crown(f)
  shell(f)
  glass(f)
  garland(f)
}
// Keep the two mapped driveways open below the elevated flanking bays.
function flanks(f) {
  for (const { x, w, z, d, ceiling, top } of galleries) {
    const width = w * 2
    ledge(f, x, (ceiling + top) / 2, z + d - 0.938, width, top - ceiling, 2 * d - 1.022, rose, tuff)
    for (const y of [ceiling + 0.252, top - 0.22])
      ledge(f, x, y, z + d, width + 0.271, 0.455, 1.486, 0x7f685f, 36)
    ledge(f, x, top + 0.128, z + d + 0.318, width + 0.399, 0.259, 1.746, 0x9c8379)
    const n = 3,
      span = width / n
    row(
      n,
      width,
      (u) => {
        f.panel(u, ceiling + 0.624, top - 1.528, z + d - 0.874, span - 0.476, 0x4a3931, 21)
        f.panel(u, ceiling + 1.511, top - 1.852, z + d - 0.82, span - 1.201, 0x534b43, 7, 0.58)
        row(4, span - 0.765, (t) => band(f, t, ceiling + 1.366, z + d, 0.299, 1.088, 0xe1b54f), u)
        ledge(f, u, ceiling + 2.01, z + d + 0.126, span, 0.143, 0.863, 0xc6974e)
      },
      x,
    )
    row(
      4,
      4 * span,
      (u) => {
        const topY = top - 1.423
        ledge(f, u, (topY + ceiling) / 2, z + d - 0.039, 0.867, topY - ceiling, 1.134, 0xa88c82, tuff)
        ledge(f, u, topY, z + d + 0.073, 1.072, 0.297, 1.083, 0x957c72, 36)
      },
      x,
    )
    ledge(f, x, top - 0.874, z + d - 0.115, width, 0.949, 1.122, 0x9f847a, tuff)
  }
  for (const { x, w, d, z, top } of columns) ledge(f, x, top * 0.5, z + d, w * 2, top, d * 2, 0x947a70, tuff)
}
// Roof silhouettes in the 2024 street view. Wheat sheaves and fruit.
function crown(f) {
  const gilt = 0xe2af40
  row(11, 33.51, (x, i) => {
    const z = 2.799
    ledge(f, x, 21.603, z, 1.417, 0.223, 0.662, 0x877764)
    if (i % 3 === 1) {
      for (let j = -2; j <= 2; j++) {
        const u = x + j * 0.41
        f.quad(
          [
            [x - 0.114, 21.678, z],
            [u - 0.182, 23.097, z],
            [u + 0.183, 23.097, z],
            [x + 0.114, 21.678, z],
          ],
          21,
          gilt,
        )
        for (let v = 0; v < 3; v++)
          for (const s of sides) {
            let y = 22.843 + v * 0.252
            f.quad(
              [
                [u, y, z + 0.066],
                [u + s * 0.196, y + 0.434, z + 0.093],
                [u + s * 0.299, y + 0.291, z + 0.06],
                [u, y - 0.069, z + 0.07],
              ],
              21,
              0xf3ca5b,
            )
          }
      }
    } else {
      const pt = (t) => [x + 0.876 * Math.cos(t), 22.559 + 0.936 * Math.sin(t), z + 0.04]
      for (let k = 0; k < 10; k++)
        f.quad(
          [
            pt((k * Math.PI) / 10),
            pt(((k + 1) * Math.PI) / 10),
            pt((-(k + 1) * Math.PI) / 10),
            pt((-k * Math.PI) / 10),
          ],
          21,
          i % 4 === 0 ? 0xc9912d : 0xffce66,
          null,
          0.77,
        )
      f.quad(
        [
          [x, 23.119, z],
          [x + 0.129, 23.66, z],
          [x + 0.712, 23.933, z],
          [x + 0.576, 23.43, z],
        ],
        21,
        0x82a53e,
      )
    }
  })
}
