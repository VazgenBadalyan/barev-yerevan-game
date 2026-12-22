import { flat, paint } from './engine.js'
import { band, ledge, row, sides } from './amiryanStone.js'

// 12/1. The branch photo shows the front counter. The fittings behind it,
// staff door, side panels and in-game menu are interpretations.
const charcoal = 0x272629,
  trim = 0x494a48,
  steel = 0xc6c3b9,
  warm = 0xffe0a5
function sign(w, h, draw) {
  return flat(0xffffff, { map: paint(w, h, draw), transparent: true, alphaTest: 0.25 })
}
function mast(ctx) {
  ctx.fillStyle = '#d60b26'
  ctx.fillRect(0, 0, 180, 256)
  ctx.fillStyle = '#fff9e9'
  ctx.beginPath()
  ctx.moveTo(57, 104)
  ctx.lineTo(123, 104)
  ctx.lineTo(114, 179)
  ctx.lineTo(66, 179)
  ctx.fill()
  ctx.fillRect(51, 94, 78, 7)
  ctx.strokeStyle = ctx.fillStyle
  ctx.lineWidth = 6
  ctx.beginPath()
  ctx.moveTo(90, 86)
  ctx.bezierCurveTo(70, 64, 111, 66, 94, 44)
  ctx.stroke()
  ctx.font = '900 87px Arial, sans-serif'
  ctx.fillText('COFFEE', 215, 124, 365)
  ctx.fillText('HOUSE', 215, 205, 335)
}
function boards(ctx) {
  ctx.fillStyle = '#c0e6f9'
  ctx.fillRect(0, 0, 512, 448)
  ctx.fillStyle = '#86c0dd'
  ctx.fillRect(0, 0, 248, 448)
  ctx.fillStyle = '#212324'
  ctx.fillRect(248, 0, 12, 448)
  ctx.textAlign = 'center'
  ctx.font = 'bold 29px sans-serif'
  ctx.fillText('ՍԱՌԸ ԼԱՏՏԵ', 124, 60, 213)
  ctx.fillText('ՍՈՒՐՃ', 384, 60)
  ctx.fillStyle = '#794732'
  ctx.beginPath()
  ctx.moveTo(59, 142)
  ctx.lineTo(188, 142)
  ctx.lineTo(173, 321)
  ctx.lineTo(74, 321)
  ctx.fill()
  ctx.fillStyle = '#f6e4c0'
  ctx.fillRect(56, 130, 135, 22)
  ctx.fillRect(69, 202, 110, 63)
  ctx.fillStyle = '#c52631'
  ctx.fillRect(110, 209, 31, 48)
  ctx.fillStyle = '#27323a'
  ctx.fillText('1 000 ֏', 124, 392)
  for (const [i, drink] of ['ESPRESSO', 'ICED LATTE', 'COFFEE + GATA'].entries()) {
    const y = 134 + i * 108
    ctx.font = 'bold 24px sans-serif'
    ctx.fillText(drink, 382, y, 212)
    ctx.font = '21px sans-serif'
    ctx.fillText(['600 ֏', '1 000 ֏', '1 400 ֏'][i], 382, y + 31)
    ctx.fillRect(319, y + 51, 126, 2)
  }
}
export function coffeeFace(f, h, j) {
  const w = f.width
  if (j !== 1) {
    f.panel(0, 0, h, 0, w, charcoal, 21)
    const n = Math.round(w / 1.1)
    row(n, w, (x, i) => {
      const door = j === 3 && i === 2
      f.panel(x, door ? 0.11 : 0.26, h - 0.52, 0.016, w / n - 0.052, door ? trim : 0x515453, 21)
      if (door) band(f, x - 0.28, 1.04, 0.033, 0.23, 0.048, steel)
      else if (j !== 3) f.panel(x, 1.13, h - 0.68, 0.036, w / n - 0.16, 0x737e83, 7, 0.46)
    })
    ledge(f, 0, h - 0.22, 0.11, w + 0.12, 0.43, 0.13, charcoal)
    return
  }
  // Recess the rear wall so the person serving is inside the hatch.
  const left = -w / 2,
    right = w / 2,
    start = left + 1.62
  f.panel(0, 0, h, -1.63, w, 0x574036, 21)
  ledge(f, 0, h - 0.23, 0.64, w + 0.22, 0.47, 2.32, charcoal)
  band(f, 0, h - 0.078, 0.65, w + 0.22, 0.037, steel)
  for (const s of sides) ledge(f, s * (right - 0.09), 1.45, 0.04, 0.18, 2.9, 1.7, trim)
  for (const x of [-1.58, 1.58]) band(f, x, h + 0.29, 0.033, 0.07, 0.62, charcoal)
  f.sign(sign(600, 256, mast), 0, h + 0.5, 0.084, 2.32, 0.99)
  // Back bar, light strips, syrups and a machine on the right.
  for (const y of [1.23, 1.78, 2.28]) {
    ledge(f, 1.24, y, -1.32, 6.4, 0.078, 0.32, 0x9c7656)
    band(f, 1.24, y - 0.043, -1.3, 6.32, 0.034, warm)
    if (y > 2) continue
    row(
      17,
      2.76,
      (x, i) => {
        const c = [0x44573b, 0x854823, 0x91403a, 0x474639, 0xd89347][(i * 3) % 5]
        const top = y + 0.29 + 0.035 * (i % 3)
        f.panel(x, y + 0.033, top, -1.4, 0.127, c, 21)
        f.panel(x, top, top + 0.087, -1.4, 0.058, c, 21)
        band(f, x, y + 0.169, -1.38, 0.12, 0.095, 0xf3d7b6)
      },
      1.68,
    )
  }
  ledge(f, 1.13, h - 0.512, -0.11, 5.16, 0.045, 0.14, 0xfff1c9)
  ledge(f, 2.66, 1.4, -0.012, 1.26, 0.5, 0.59, 0x363732)
  ledge(f, 2.66, 1.47, 0.022, 1.2, 0.27, 0.046, steel)
  band(f, 2.66, 1.56, 0.032, 1.1, 0.02, 0x94231f)
  row(
    4,
    0.76,
    (x, i) => {
      ledge(f, x, 1.742, -0.07, 0.145, 0.198 + i * 0.018, 0.15, 0xf3dfca)
      band(f, x, 1.742, -0.06, 0.073, 0.082, 0xb5262a)
    },
    2.65,
  )
  // Grouted red tiles, light under the counter and brushed kickplate.
  const span = right - start,
    cx = start + span / 2
  ledge(f, cx, 0.52, 0.054, span, 1.04, 0.42, 0x681c25)
  for (let i = 0; i < 3; i++)
    row(
      29,
      span,
      (x, k) => {
        band(
          f,
          x,
          0.382 + i * 0.25,
          0.067,
          span / 29 - 0.014,
          0.239,
          [0xa01023, 0xab1222, 0x9d101e, 0xb51827][(k * 3 + i) % 4],
        )
      },
      cx,
    )
  ledge(f, cx, 0.174, 0.085, span, 0.16, 0.12, steel)
  ledge(f, cx, 1.08, 0.263, span, 0.098, 0.58, 0xd6cabc)
  band(f, cx, 1.026, 0.246, span, 0.024, 0xffecd7)
  ledge(f, start + 1.12, 1.96, -0.09, 2.27, 1.72, 0.29, charcoal)
  f.sign(sign(512, 448, boards), start + 1.12, 1.939, -0.063, 2.17, 1.584)
  ledge(f, left + 0.86, 1.41, 0.084, 1.54, 2.83, 1.78, trim)
  band(f, left + 0.86, 1.51, 0.096, 1.27, 2.44, warm)
  band(f, left + 0.86, 1.54, 0.105, 1.16, 2.22, 0xb48d68)
  band(f, left + 0.86, 1.63, 0.117, 0.96, 1.17, 0x712329)
  f.sign(sign(600, 256, mast), left + 0.86, 1.62, 0.138, 0.84, 0.36)
  for (const x of [left + 0.62, left + 1.08]) band(f, x, 0.77, 0.119, 0.26, 0.35, charcoal)
}
