import * as T from 'three'
import { mesh, flat, PI, TAU, paint, paintNow, mat, std, orb } from './engine.js'
import { letters, stoneBox } from './stationBuildings.js'
import { sectors } from './eastPlan.js'
const cream = 0xefd4ac,
  tuff = 0xd3a08e,
  dark = 0x433634,
  iron = 0x69645e,
  sides = [-1, 1]

// One canvas for the cut grass, chalk lines, running lanes and lane numbers.
export function turf(f) {
  const map = paint(3072, 2048, (c, W, H) => {
    c.scale(W / 228, H / 152)
    c.translate(114, 76)
    function lap(r, color, fill = false) {
      c.beginPath()
      c.arc(-47, 0, r, PI / 2, PI * 1.5)
      c.arc(47, 0, r, -PI / 2, PI / 2)
      c.closePath()
      if (fill) {
        c.fillStyle = color
        c.fill()
      } else {
        c.strokeStyle = color
        c.lineWidth = 0.09
        c.stroke()
      }
    }
    c.fillStyle = '#79675a'
    c.fillRect(-114, -76, 228, 152)
    lap(47.3, '#914932', true)
    for (let i = 0; i <= 8; i++) lap(36.78 + i * 1.199, '#ead5b4')
    c.fillStyle = '#f2ebde'
    c.fillRect(42, 36.65, 0.108, 9.78)
    c.font = 'bold .942px sans-serif'
    for (let k = 1; k <= 8; k++) c.fillText(k, 42.61, 36.51 + 1.193 * k)
    lap(36.69, '#3a6c36', true)
    for (let j = 0; j < 20; j++) {
      c.fillStyle = j % 2 ? '#538c46' : '#467c37'
      c.fillRect(-52.5 + j * 5.25, -34, 5.25, 68)
    }
    for (let i = 0; i < 126000; i++) {
      const x = Math.random() * 106 - 53,
        y = Math.random() * 71 - 35
      c.fillStyle = i % 2 ? '#14321a28' : '#baeb5236'
      c.fillRect(x, y, 0.049, 0.107)
    }
    c.strokeStyle = c.fillStyle = '#fffbe9'
    c.lineWidth = 0.163
    c.strokeRect(-52.5, -34, 105, 68)
    c.fillRect(-0.079, -34, 0.158, 68)
    function curve(x, y, r, a = 0, b = TAU) {
      c.beginPath()
      c.arc(x, y, r, a, b)
      c.stroke()
    }
    curve(0, 0, 9.15)
    curve(0, 0, 0.17)
    for (const s of sides) {
      c.save()
      c.scale(s, 1)
      c.strokeRect(36, -20.16, 16.5, 40.32)
      c.strokeRect(47, -9.16, 5.5, 18.32)
      curve(41.5, 0, 0.146)
      curve(41.5, 0, 9.15, PI - 0.92, PI + 0.92)
      curve(52.5, -34, 1, PI / 2, PI)
      curve(52.5, 34, 1, PI, PI * 1.5)
      c.restore()
    }
  })
  const material = std(0xffffff, { map, roughness: 0.926 })
  // Clip the pitch texture to the track so the corners never cover nearby roads.
  const shape = new T.Shape()
  shape.absarc(47, 0, 46.92, -PI / 2, PI / 2, false)
  shape.absarc(-47, 0, 46.92, PI / 2, PI * 1.5, false)
  shape.closePath()
  const geo = new T.ShapeGeometry(shape, 48)
  const { position, uv } = geo.attributes
  for (let j = 0; j < position.count; j++)
    uv.setXY(j, position.getX(j) / 228 + 0.5, position.getY(j) / 152 + 0.5)
  const [cx, cz] = f.point(0, -80)
  mesh(geo, material, cx, 0.033, cz).rotation.x = -PI / 2
  goalFrames(f, 52.5, -80)
}
export function goalFrames(f, end, center) {
  for (const s of sides) {
    const e = f.shift(s * end, center, (s * PI) / 2)
    for (const d of sides) {
      e.box(0xffffff, d * 3.66, 1.23, 0, 0.128, 2.458, 0.126)
      e.box(cream, d * 3.66, 0.069, -0.981, 0.074, 0.083, 2.015)
      for (let j = 0; j < 13; j++) e.box(0xd0d6c7, d * 3.66, 1.23, -j * 0.144, 0.016, 2.442, 0.016, 0, false)
    }
    e.box(0xffffff, 0, 2.481, 0, 7.446, 0.136, 0.138)
    for (let j = 0; j <= 40; j++) {
      const x = (j - 20) * 0.183
      e.box(0xe4e9db, x, 1.23, -1.743, 0.016, 2.441, 0.017, 0, false)
      e.box(0xe4e9db, x, 2.43, -0.873, 0.016, 0.017, 1.746, 0, false)
    }
    for (let j = 0; j <= 15; j++) {
      e.box(0xe4e9db, 0, j * 0.162, -1.743, 7.321, 0.017, 0.017, 0, false)
      for (const d of sides) e.box(0xe4e9db, d * 3.66, j * 0.162, -0.874, 0.018, 0.017, 1.749, 0, false)
    }
  }
}
// The curved wall to the street goes on in the rhythm of the west front: basalt foot,
// a pier at every seam, a barred arch and small windows between them, two courses.
function outerWall(f, a, b, i) {
  const turn = (b[0] - a[0]) * (a[1] + 80) - (b[1] - a[1]) * a[0] < 0
  const e = turn ? f.b.edge(b, a) : f.b.edge(a, b),
    w = e.width
  if (w < 3 || (a[1] > -40 && Math.abs(a[0]) < 47.1 && Math.abs(b[0]) < 47.1)) return
  e.panel(0, 0, 1.42, 0.05, w, 0x77716c, 40)
  e.panel(0, 1.42, 12.76, 0.02, w, 0xc39e8e, 32)
  e.box(0xb18c7d, -w / 2, 6.38, 0.13, 0.86, 12.76, 0.42)
  e.panel(0, 6.72, 7.08, 0.1, w - 0.86, 0xd8bba9, 36)
  e.panel(0, 11.94, 12.76, 0.14, w - 0.86, 0xd8bba9, 36)
  const half = 1.42,
    spring = 4.1,
    rim = half + 0.3
  e.panel(0, 1.42, spring, 0.05, 2 * rim, 0xd8bba9, 36)
  e.panel(0, 1.42, spring, 0.08, 2 * half, i % 3 ? 0x5b5450 : 0x6a5a4c, i % 3 ? 56 : 43)
  const n = 8,
    p = (k, r, z) => [Math.cos((k * PI) / n) * r, spring + Math.sin((k * PI) / n) * r, z]
  for (let k = 0; k < n; k++) {
    e.quad([[0, spring, 0.05], p(k, rim, 0.05), p(k + 1, rim, 0.05), [0, spring, 0.05]], 21, 0xd8bba9)
    e.quad([[0, spring, 0.08], p(k, half, 0.08), p(k + 1, half, 0.08), [0, spring, 0.08]], 21, 0x3f3936)
  }
  for (const x of [-0.27, 0, 0.27]) e.panel(x * w, 8.32, 10.42, 0.06, 0.96, 0x6b625c, 50)
}
function stands(f) {
  for (const [i, { at, bt }] of sectors.entries()) {
    const arc = (end, r, y) => {
      const [x, z] = end(r)
      return [x, y, z]
    }
    const strip = (r, y, R, Y, tint, kind = 21) =>
      f.quad([arc(at, r, y), arc(bt, r, y), arc(bt, R, Y), arc(at, R, Y)], kind, tint, null, 0.85)
    strip(46.59, 0, 46.59, 1.453, 0xe3cdab)
    for (let j = 0; j < 20; j++) {
      const r = 46.59 + j * 1.111,
        y = 1.45 + j * 0.532
      strip(r, y, r + 1.111, y, 0x81756c)
      strip(r + 1.111, y, r + 1.111, y + 0.532, 0x91847c)
      // Stepped seat backs with narrow aisles and a concrete gangway at row ten.
      if (j === 10) continue
      const color = [0xdd8935, 0x465eaa, 0xb7352d][Math.floor(j * 0.146)]
      const start = arc(at, r + 0.831, y + 0.53),
        end = arc(bt, r + 0.831, y + 0.53)
      const n = Math.round(Math.hypot(end[0] - start[0], end[2] - start[2]) / 0.641)
      const point = (l, h) => [
        start[0] + ((end[0] - start[0]) * l) / n,
        y + h,
        start[2] + ((end[2] - start[2]) * l) / n,
      ]
      for (let k = i % 3 === 0 ? 1 : 0; k < n; k++)
        f.quad(
          [point(k, 0.061), point(k + 0.928, 0.061), point(k + 0.828, 0.849), point(k + 0.082, 0.849)],
          21,
          color,
        )
    }
    strip(68.81, 0, 68.81, 12.761, tuff, 0)
    outerWall(f, at(68.81), bt(68.81), i)
    strip(68.81, 12.761, 68.81, 14.18, cream)
    strip(68.81, 14.18, 69.11, 14.18, cream)
    strip(69.11, 14.18, 69.11, 16.662, 0x352f2c)
    strip(69.11, 16.662, 69.11, 17.11, cream)
    const [a, b] = at(69.21)
    f.pillar(a, b, 14, 16.75, 0.248, cream)
    if (i % 2 === 0) {
      const [x, z] = at(68.13)
      f.box(iron, x, 15.47, z, 0.433, 8.991, 0.449)
    }
    strip(42, 19.91, 72, 18.81, 0x4b4b4c)
    strip(42, 19.91, 42, 20.22, 0x958c87)
    // Light sheet metal, one field a little darker than the next.
    strip(42, 20.22, 72, 19.25, i % 2 ? 0xb3b7b9 : 0xa9adb0)
    const e = f.b.edge(at(42), at(72))
    e.box(iron, 0, 18.992, 0, 30, 0.207, 0.186, -0.035)
    for (let j = 0; j < 10; j++)
      e.box(0xaba092, (j - 4.5) * 3, 18.969 - j * 0.088, 0, 3.65, 0.207, 0.196, j % 2 ? 0.55 : -0.55)
  }
  // Tunnel through the centre, open at both ends. The seats bridge its roof.
  for (const k of sides) {
    const e = f.shift(k * 4.709, -16.75, (k * PI) / 2)
    e.panel(0, -0.23, 5.68, 0, 33.55, 0xb08474, 0)
    e.box(cream, 0, 1.12, 0.036, 33.51, 0.19, 0.123)
    for (let j = 0; j < 7; j++) {
      const x = span(j, 7, 33.49)
      e.box(0x522e27, x, 2.78, 0.21, 0.311, 5.559, 0.42)
      e.box(mat.bulb, x, 4.749, 0.45, 0.21, 0.112, 0.415)
    }
  }
  f.box(0x4f403a, 0, 5.662, -16.74, 9.61, 0.242, 33.55)
  f.box(0x745e55, 0, -0.153, -14, 9.42, 0.381, 38.196)
  for (let j = 0; j < 8; j++) {
    f.box(mat.bulb, 0, 5.511, -1.58 - j * 4.263, 2.47, 0.087, 0.361)
  }
  f.shift(0, -33.399, PI).panel(0, 5.47, 10.78, 0.051, 9.412, tuff, 0)
  f.box(tuff, 0, 10.71, -21, 9.41, 0.549, 24.647)
}
const span = (i, n, w) => w * ((i + 0.5) / n - 0.5)
function westStand(f, t) {
  for (const d of sides) {
    const wing = f.shift(37.35 * d, 0)
    stoneBox(wing, 0, -0.43, -7, 65.3, 13.52, 14, tuff)
    wing.panel(0, -0.14, 1.53, 0.034, 65.36, 0x766a61, 22)
    for (let i = 0; i < 10; i++) {
      const x = d * (3.09 + i * 6.438 - 32.65)
      t.arch(wing, x, 0.094, 3.41, 2.131, 0.186, 0xc08270, 0x322a26)
      for (let k = -6; k <= 6; k++) wing.box(iron, x + k * 0.323, 1.789, 0.267, 0.054, 3.54, 0.104)
      for (let k = 0; k < 3; k++) wing.box(iron, x, 0.161 + k * 1.671, 0.274, 4.267, 0.082, 0.077)
      t.rosette(wing, x, 7.345, 0.184, 0.439)
    }
    wing.panel(0, 9.178, 13.164, 0.037, 65.158, 0x332c28, 21)
    for (let i = 0; i < 24; i++) wing.pillar(span(i, 24, 65.29), 0.148, 9.045, 13.28, 0.346, cream)
    for (const h of [8.951, 13.265, 13.7]) wing.box(cream, 0, h, 0.196, 65.341, 0.364, 0.862)
    wing.box(dark, 0, 13.913, -3.56, 65.331, 0.56, 8.4)
    for (const j of [0, 1]) {
      const x = d * (17.72 + j * 34.131)
      stoneBox(f, x, 0.146, 0.276, 3.305, 14.236, 1.027, tuff)
      t.pediment(f.shift(x, 0.803), 3.544, 14.362, 1.402, cream)
      t.arch(f, x, 7.639, 11.863, 1.006, 0.868, rose, 0x815751)
      f.box(cream, x, 9.457, 1.141, 0.737, 3.278, 0.61, 0.043)
      orb(cream, x, 11.404, 1.22, 0.333, 0.464, 0.369)
    }
    for (const j of [0, 1, 2, 3, 4]) {
      const x = d * (7.55 + j * 14.882)
      const e = f.shift(x, -8, PI / 2)
      e.box(iron, 0, 15.821, 0, 0.523, 5.16, 0.52)
      for (let k = 0; k < 7; k++)
        e.box(cream, k * 2.33 - 7, 16.59, 0.18, 4.42, 0.164, 0.164, k % 2 ? -0.98 : 0.98)
    }
  }
  f.panel(0, 5.519, 14.409, 0.102, 9.417, tuff)
  f.box(cream, 0, 14.406, 0.218, 9.962, 0.428, 0.709)
  t.tricolor(f, 0, 19.054, 0.231, 3.144)
  f.box(tuff, 0, 7.363, 0.461, 33.123, 2.167, 0.694)
  letters(f, 0, 7.475, 0.862, 32.327, 1.162, 'ՀԱՆՐԱՊԵՏԱԿԱՆ  ՄԱՐԶԱԴԱՇՏ', '#fce1ad')
  for (let j = -11; j <= 11; j++) {
    const x = j * 6.111
    f.box(cream, x, 18.836, -3.017, 0.316, 0.327, 16.67)
    f.box(iron, x, 17.426, -3.013, 0.257, 0.26, 16.69)
    f.box(mat.bulb, x, 17.137, 2.417, 2.659, 0.39, 0.634)
  }
  f.box(0xa3a7aa, 0, 18.942, -4, 144, 0.361, 18.737)
  f.box(iron, 0, 17.373, 5.212, 142.834, 0.227, 0.235)
  for (let i = 0; i < 94; i++)
    f.box(cream, span(i, 94, 142.9), 18.094, 5.216, 2.112, 0.113, 0.145, i % 2 ? 0.788 : -0.788)
}
const rose = 0xe6b194
let scoreboard
export function showPenalties(goals, tries) {
  if (!scoreboard) return
  const canvas = scoreboard.image,
    c = canvas.getContext('2d')
  c.fillStyle = '#172423'
  c.fillRect(0, 0, 768, 202)
  c.fillStyle = '#ffd96a'
  c.textAlign = 'center'
  c.font = 'bold 65px "Noto Sans Armenian", sans-serif'
  c.fillText('ԵՐԵՎԱՆ   •   11 Մ', 384, 75, 720)
  c.font = 'bold 91px "Inter Variable", sans-serif'
  c.fillText(goals + '   /   ' + tries, 384, 170, 704)
  scoreboard.needsUpdate = true
}
export function stadium(f, t) {
  scoreboard = paintNow(768, 202, () => {})
  showPenalties(0, 0)
  const screen = flat(0xffffff, { map: scoreboard })
  turf(f)
  stands(f)
  westStand(f, t)
  for (const s of sides) {
    const end = f.shift(s * 108, -80, (s * PI) / 2)
    end.box(0x212926, 0, 14.217, 0.26, 20.15, 6.14, 1.14)
    end.sign(screen, 0, 14.292, 1.14, 18.782, 4.93)
    for (const d of sides) {
      const tower = end.shift(d * 39, 19, -d * 0.642)
      for (let j = -1; j <= 1; j += 2) tower.box(iron, j * 1.261, 17.32, 0, 0.257, 34.711, 0.254, j * 0.018)
      for (let j = 0; j < 13; j++)
        tower.box(iron, 0, 1.285 + j * 2.59, 0, 3.573, 0.173, 0.151, j % 2 ? 0.782 : -0.782)
      tower.box(iron, 0, 35.21, 0, 9.394, 4.87, 0.66)
      for (let i = -5; i <= 5; i++)
        for (let j = -2; j <= 2; j++)
          tower.box(mat.bulb, i * 0.79, 35.173 + j * 0.896, 0.46, 0.647, 0.728, 0.285)
    }
  }
}
