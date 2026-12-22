import { paint, std, mat } from './engine.js'
import {
  iron,
  linen,
  gold,
  sides,
  row,
  crown,
  band,
  ledge,
  opening,
  casement,
  balustrade,
} from './amiryanStone.js'

const peach = 0xfac29d,
  light = 0xffdfbe,
  copper = 0x94452c
// Small transparent lettering, including the little ladle above each
// restaurant name. The menu boards share a single print.
export function type(f, x, y, z, w, h, words, ink, subtitle = '', ladle = false) {
  const map = paint(512, Math.max(48, Math.ceil((512 * h) / w)), (c, W, H) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = ink
    if (ladle) {
      c.strokeStyle = ink
      c.lineWidth = 8
      c.beginPath()
      c.arc(W * 0.482, H * 0.16, 19, 0, Math.PI)
      c.fill()
      c.beginPath()
      c.moveTo(W * 0.505, H * 0.16)
      c.lineTo(W * 0.555, 4)
      c.stroke()
    }
    c.font = 'bold ' + Math.floor(H * (subtitle ? 0.53 : 0.9)) + 'px Georgia, serif'
    c.fillText(words, W * 0.5, H * (ladle ? 0.52 : subtitle ? 0.36 : 0.526), W * 0.98)
    if (subtitle) {
      c.font = 'bold ' + Math.floor(H * 0.162) + 'px sans-serif'
      c.fillText(subtitle, W * 0.5, H * 0.895, W * 0.93)
    }
  })
  f.sign(std(0xffffff, { map, alphaTest: 0.38 }), x, y, z, w, h)
}
function drain(f, x, h) {
  f.box(copper, x, h / 2, 0.167, 0.148, h, 0.161)
  for (let y = 0.36; y < h; y += 2.8) band(f, x, y, 0.259, 0.19, 0.062, iron)
}
function hotelPortal(f, h) {
  opening(f, 0, 0.19, 9.72, 3.52, 3.48, 0.33, 0.46, light, 0.228, 0xb07952)
  opening(f, 0, 0.19, 9.72, 2.935, 2.91, 0.405, 0.33, peach, 0.276, 0x945e40)
  opening(f, 0, 0.19, 9.72, 2.48, 2.45, 0.445, 0.172, light, 0.294, 0x252732)
  for (const s of sides) {
    ledge(f, s * 3.56, 0.39, 0.56, 1.456, 0.716, 0.52, peach, 1)
    ledge(f, s * 3.56, 0.77, 0.61, 1.49, 0.13, 0.58, light)
    casement(f, 2.39 * s, 14.32, 1.24, 1.91, 0.076, 3, light)
  }
  casement(f, 0, 14.32, 1.24, 1.91, 0.076, 5, light)
  band(f, 0, 5.25, 0.33, 5.366, 0.77, peach)
  for (const y of [0.18, 5.73]) {
    f.panel(0, y, y + 4.56, 0.181, 4.31, 0x809099, 10, 0.47)
    for (const u of [-2.1, -1.01, 0, 1.01, 2.1]) f.panel(u, y, y + 4.56, 0.243, 0.094, iron, 21)
    for (const t of [0.03, 3.18, 4.51]) band(f, 0, y + t, 0.246, 4.31, 0.13, iron)
  }
  ledge(f, 0, 0.09, 0.62, 5.7, 0.18, 0.6, 0x746053)
  band(f, 0, 19.494, 0.122, 10.16, 3.43, 0x593e34)
  row(5, 9.67, (x, i) => casement(f, x, 18.144, 1.07, 2.44, 0.154, i, 0x906c57))
  row(6, 11.55, (x) => f.pillar(x, 0.498, 17.68, h - 0.45, 0.298, 0xd4a17e))
  ledge(f, 0, 17.641, 0.868, f.width, 0.328, 0.865, light, 1)
}
function marriott(f, i, h, small) {
  const w = f.width
  if (small && i === 3) return false
  if ((!small && i === 21) || (small && (i === 0 || i === 2))) {
    f.panel(0, -0.62, h, 0, w + 0.01, peach, 1)
    f.panel(0, -0.1, 0.717, 0.026, w, 0x887361, 1)
    row(4, w, (x, j) => {
      for (const y of [6.36, 11.592, 16.9]) casement(f, x, y, 1.631, 2.737, 0.076, j, linen)
    })
    ledge(f, 0, 4.579, 0.291, w, 0.197, 0.304, peach)
    crown(f, 0, h, w, light)
    return true
  }
  if (!small && (i < 14 || i > 20)) return false
  f.panel(0, -0.6, h, 0, w + 0.022, peach, 1)
  f.panel(0, -0.24, 0.65, 0.038, w + 0.01, 0x806458, 1)
  if (w < 2) return true
  if (i === 18) hotelPortal(f, h)
  if (i === 20) {
    // The street wing starts 10.26 m to the left of Sherep. Leave
    // its ground level free for the restaurant's own local frame.
    const origin = 10.26 - w / 2
    for (const y of [6.36, 11.592, 16.9])
      row(6, 26.4, (x, j) => casement(f, x, y, 1.762, 2.738, 0.08, j + Math.round(y), linen, 0xbec5ba))
    ledge(f, 0, 5.39, 0.378, w, 0.242, 0.38, 0xc58e71)
    ledge(f, 0, 5.563, 0.328, w, 0.092, 0.33, light)
    for (const x of [-9.89, 15.553]) drain(f, x + origin, h)
    casement(f, origin + 13.04, 0.84, 1.982, 3.349, 0.123, 1, 0x614130)
    // The narrow passage separates the court polygons below the hotel.
    // Keep a clear opening and bridge only the upper storeys.
    const bridge = w / 2 + 2.84
    ledge(f, bridge, (h + 4.54) / 2, 0.01, 5.72, h - 4.54, 2.55, peach, 1)
    for (const y of [6.36, 11.592, 16.9]) casement(f, bridge, y, 1.73, 2.738, 0.08, Math.round(y), linen)
    ledge(f, bridge, 4.62, 0.354, 5.71, 0.26, 0.36, 0xa47960)
    crown(f, bridge, h, 5.7, light)
  }
  if (i === 15 || i === 16) {
    row(i === 15 ? 2 : 3, w, (x, j) => {
      f.panel(x, 1.02, 4.38, 0.061, 1.94, 0xb87f61, 1)
      f.panel(x, 1.23, 4.19, 0.111, 1.568, 0xaeae9b, 21, 0.72)
      for (const y of [6.73, 14.43, 18.5]) casement(f, x, y, 1.321, 2.27, 0.087, j + 1, 0xdaae7f)
    })
    if (i === 16)
      type(f, 0, 12.56, 0.256, 7.67, 1.34, 'Armenia   Marriott', '#9e1b2e', 'H O T E L     Y E R E V A N')
  }
  if (i === 18) drain(f, w / 2 - 0.14, h)
  crown(f, 0, h, w, light, i === 18 ? 0.92 : 0.47)
  return true
}
function government(f, i, h) {
  if (i > 2) return false
  const stone = 0xffeed4,
    w = f.width
  f.panel(0, -0.7, h, 0, w + 0.016, stone, 1)
  f.panel(0, -0.31, 0.91, 0.036, w + 0.009, 0x978876, 1)
  if (i === 0) {
    opening(f, 0.14, 0.1, 10.09, 2.894, 2.892, 0.346, 0.418, stone, 0.268, 0x392e2b)
    f.panel(0.14, 0.14, 9.948, 0.119, 5.565, 0x786859, 10, 0.52)
    for (const s of sides) {
      f.panel(0.14 + s * 0.626, 0.161, 2.863, 0.195, 1.219, 0x6b3d28, 25)
      band(f, 0.14 + s * 0.177, 1.524, 0.235, 0.079, 0.714, gold)
    }
    for (const x of [-2.728, -1.323, 0.14, 1.613, 3.004]) f.panel(x, 0, 9.959, 0.178, 0.119, 0x805238, 21)
    for (const y of [2.974, 5.667, 10.01]) band(f, 0.14, y, 0.21, 5.822, 0.239, 0xcdb594)
    for (const s of sides) {
      ledge(f, 0.14 + s * 3.34, 5.13, 0.463, 0.599, 10.26, 0.47, stone, 1)
      ledge(f, 0.14 + s * 3.34, 10.06, 0.552, 0.896, 0.41, 0.55, stone)
    }
    row(3, 4.04, (x) => opening(f, x, 13.99, 14.99, 0.381, 0.38, 0.227, 0.117, stone, 0.153))
    row(7, 10.59, (x) => {
      opening(f, x, 16.617, 19.452, 0.491, 0.49, 0.242, 0.142, stone, 0.146, 0x3c3230)
      band(f, x, 18.098, 0.166, 1, 0.071, 0xaf7951)
    })
    ledge(f, 0, 16.146, 0.286, w, 0.202, 0.28, 0xe4cfad)
  } else if (i === 2) {
    for (const [a, b, r] of [
      [1.342, 3.66, 0.685],
      [7.92, 10.16, 0.718],
      [13.52, 14.683, 0.447],
    ]) {
      opening(f, 2.69, a, b, r, r, 0.217, 0.137, stone, 0.139, 0x52362d)
      band(f, 2.69, a + (b - a) * 0.693, 0.183, r * 2, 0.068, 0x9e744c)
    }
    f.panel(2.69, 16.483, 20.262, 0.139, 2.78, 0x80664e, 1, 0.48)
    balustrade(f, 2.69, 16.375, 0.416, 2.926, 0xd8be99, 0.71)
    ledge(f, 2.69, 7.606, 0.753, 2.05, 0.531, 0.746, 0xc7b18d, 1)
    balustrade(f, 2.69, 7.922, 0.721, 1.976, 0xd6ba90, 0.52)
  }
  if (w > 2) crown(f, 0, h, w, stone)
  return true
}
export function amiryanReturn(f, id, i, h, n) {
  if (id === 31854855) return marriott(f, i, h, n === 4)
  if (id === 31624091) return government(f, i, h)
  return false
}
export function sherep(f) {
  for (const x of [-6.34, 0, 6.32]) {
    const w = x === 0 ? 3.52 : 3.371
    f.panel(x, 0.025, 4.581, 0.166, w + 0.264, 0x744c3c, 1)
    f.panel(x, 0.138, 4.416, 0.222, w, 0x211f20, 21)
    f.panel(x, 0.197, 4.311, 0.251, w - 0.176, x === 0 ? 0x544843 : 0x443f3d, x === 0 ? 14 : 10, 0.375)
    for (const k of [-1, 0, 1])
      f.panel(x + k * w * 0.463, 0.16, 4.34, 0.301, k === 0 ? 0.062 : 0.112, iron, 21)
    band(f, x, 3.142, 0.315, w, 0.115, iron)
    ledge(f, x, 0.083, 0.435, w + 0.193, 0.144, 0.41, 0x5f5349)
    for (const s of sides) if (x === 0) f.box(gold, s * 0.15, 1.389, 0.359, 0.044, 0.86, 0.041)
  }
  // Recessed smoked-glass doors, brass hardware and two short lamps
  // over the lettering, with the downpipe on the hotel side.
  for (const k of sides) {
    f.box(iron, k * 1.648, 2.274, 0.325, 0.185, 4.425, 0.175)
    f.box(0x4b3227, k * 3.19, 3.566, 0.273, 0.106, 0.099, 0.627)
    f.box(0x382b25, k * 3.19, 3.49, 0.562, 0.968, 0.115, 0.164)
    f.box(mat.bulb, k * 3.19, 3.429, 0.562, 0.908, 0.025, 0.124)
    f.box(gold, k * 0.17, 1.504, 0.431, 0.053, 1.14, 0.051)
    f.box(0x392d28, k * 0.815, 0.19, 0.358, 1.523, 0.166, 0.054)
    f.box(0x3f2822, k * 3.25, 0.34, 0.128, 2.91, 0.623, 0.193)
    for (let i = 0; i < 5; i++) f.box(0x825849, k * (2.26 + 0.48 * i), 0.353, 0.231, 0.445, 0.547, 0.035)
  }
  f.box(0x833d29, -8.704, 4.459, 0.15, 0.124, 8.919, 0.171)
  f.box(0x453128, 0, 0.097, 0.427, 3.433, 0.136, 0.488)
  const print = paint(256, 512, (c, W, H) => {
    c.fillStyle = '#f2e1bf'
    c.fillRect(0, 0, W, H)
    c.fillStyle = '#512e22'
    c.font = 'bold 38px Georgia'
    c.fillText('SHEREP', 38, 68)
    c.fillRect(25, 95, 201, 3)
    for (let j = 0; j < 14; j++) {
      c.fillRect(27, 122 + j * 25, 75 + ((j * 29) % 79), 4)
      c.fillRect(201, 122 + j * 25, 24, 4)
    }
  })
  const menu = std(0xffffff, { map: print })
  for (const s of sides) {
    type(
      f,
      s * 3.192,
      2.628,
      0.175,
      2.245,
      0.979,
      s < 0 ? 'ՇԵՐԵՓ' : 'SHEREP',
      '#2e1a12',
      s < 0 ? 'Ռ Ե Ս Տ Ո Ր Ա Ն' : 'R E S T A U R A N T',
      true,
    )
    const q = f.shift(s * 3.978, 1.544, s * 0.163)
    q.box(iron, 0, 0.822, 0, 0.823, 1.642, 0.091)
    q.box(iron, 0, 0.048, 0, 0.939, 0.087, 0.511)
    q.sign(menu, 0, 0.879, 0.056, 0.732, 1.471)
    q.box(mat.bulb, 0, 1.621, 0.077, 0.758, 0.022, 0.061)
  }
}
