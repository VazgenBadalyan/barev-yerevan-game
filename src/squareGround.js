import { inShahumyan } from './shahumyanPlan.js'
import { centre, angle, cityPoint } from './republicPlan.js'
import { box, cyl, orb, mat, PI, shade, tree } from './engine.js'
import { streets } from './streets.js'

function axes(c) {
  c.save()
  c.translate(centre.x, centre.z)
  c.rotate(angle)
}
function rect(c, color, x, z, w, h) {
  c.fillStyle = color
  c.fillRect(x - w / 2, z - h / 2, w, h)
}
function line(c, color, w) {
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
// The street centres describe the traffic lanes. Widen the paved aprons
// between the five mouths of the square to match the aerial view.
export function underlay(c) {
  axes(c)
  c.fillStyle = '#bfb2a0'
  c.beginPath()
  c.roundRect(-114, -68, 232, 131, 51)
  c.fill()
  rect(c, '#cbbfad', 6, -92, 99, 93)
  c.restore()
}
const dark = '#6a625f',
  chalk = '#e8dcca'
function diamond(c, x, z, a, b, tint) {
  c.beginPath()
  c.moveTo(x - a, z)
  c.lineTo(x, z - b)
  c.lineTo(x + a, z)
  c.lineTo(x, z + b)
  c.closePath()
  c.fillStyle = tint
  c.fill()
}
function carpet(c) {
  c.save()
  c.rotate(0.021)
  c.beginPath()
  c.roundRect(-54, -13.15, 108, 26.3, 13)
  c.fillStyle = '#aea098'
  c.fill()
  line(c, '#d9cbb9', 0.63)
  c.clip()
  for (let j = -13; j <= 13; j++) {
    rect(c, j % 2 ? '#aca198' : '#a69a90', 0, j, 108, 0.96)
  }
  for (let k = -2; k <= 2; k++) {
    const u = k * 21.12
    for (const [w, h, t] of [
      [14.5, 12.8, chalk],
      [11.5, 9.31, dark],
      [10.91, 8.68, '#c3aa93'],
      [8.1, 6.5, chalk],
      [6.92, 5.46, '#947e73'],
      [4.33, 3.58, '#83716a'],
      [2.95, 2.4, '#b2b3af'],
    ])
      diamond(c, u, 0, w, h, t)
    for (const side of [-1, 1]) {
      diamond(c, u + side * 7.34, 0, 2.32, 2.22, chalk)
      diamond(c, u, side * 8.2, 2, 1.6, '#947c67')
    }
  }
  for (let k = -2; k < 2; k++) {
    for (const s of [-1, 1]) {
      const x = k * 21.12 + 10.56,
        y = s * 8.27
      diamond(c, x, y, 5.63, 4.52, chalk)
      diamond(c, x, y, 3.69, 3.12, '#756658')
      diamond(c, x, y, 2.88, 2.31, '#868484')
      diamond(c, x, y, 1.27, 1.17, '#d6af8b')
    }
  }
  c.restore()
}
function crossing(c, x, z, a, width) {
  c.save()
  c.translate(x, z)
  c.rotate(a)
  rect(c, '#c2a14f', 0, -2.43, width + 0.72, 0.29)
  rect(c, '#c2a14f', 0, 2.43, width + 0.72, 0.29)
  for (let k = -width / 2 + 0.4; k <= width / 2; k += 1.02) rect(c, '#f1e9d9', k, 0, 0.49, 4.6)
  rect(c, '#e4ddc8', 0, -4.3, width, 0.34)
  c.restore()
}
// Flared connections between the oval and both arms of each avenue.
// Keep the same asphalt colour and centreline positions as the street tiles.
function carriageway(c) {
  c.fillStyle = '#686b72'
  c.beginPath()
  c.moveTo(-48, -69)
  c.quadraticCurveTo(-48, -48, -39, -48)
  c.lineTo(38, -48)
  c.quadraticCurveTo(45, -48, 44, -67)
  c.lineTo(64, -67)
  c.bezierCurveTo(60, -34, 65, -4, 96, 1.5)
  c.lineTo(97, 21)
  c.bezierCurveTo(62, 21, 50, 28, 40, 59)
  c.lineTo(32, 57)
  c.quadraticCurveTo(37, 41, 25, 41)
  c.lineTo(-21, 41)
  c.quadraticCurveTo(-29, 41, -30, 56)
  c.lineTo(-39, 56)
  c.bezierCurveTo(-39, 41, -52, 32, -94, 19.5)
  c.lineTo(-94, 0.1)
  c.bezierCurveTo(-74, -9, -57, -25, -60, -68)
  c.closePath()
  c.fill()
  c.beginPath()
  c.roundRect(-75, -39, 150, 77, 34)
  c.fill()
  // Curbed gardens between the short service lanes and the oval.
  for (const ring of [
    [
      [-86, -14],
      [-83, -26],
      [-76, -35],
      [-67, -38],
      [-64, -36],
      [-78, -17],
      [-84, -11],
    ],
    [
      [67, -34],
      [71, -35],
      [81, -23],
      [80, -19],
      [73, -16],
      [68, -25],
    ],
    [
      [-25, 47],
      [27, 47],
      [22, 62],
      [-28, 62],
    ],
  ]) {
    c.lineJoin = 'round'
    c.beginPath()
    for (const [x, z] of ring) c.lineTo(x, z)
    c.closePath()
    line(c, '#514e4c', 1.3)
    line(c, '#e8d6bd', 0.97)
    c.fillStyle = '#69834b'
    c.fill()
  }
  // Worn turning arrows at the lane splits.
  for (const [x, z, a] of [
    [-72, 15, 0],
    [74, -1, PI],
    [-55, -52, PI * 0.5],
    [57, -52, PI * 0.5],
    [-33, 51, PI * 0.5],
    [37, 49, -PI * 0.43],
  ]) {
    c.save()
    c.translate(x, z)
    c.rotate(a)
    c.fillStyle = '#ddd9cd'
    c.beginPath()
    c.moveTo(-2.3, -0.18)
    for (const [u, v] of [
      [0.6, -0.18],
      [0.6, -0.79],
      [2.38, 0],
      [0.6, 0.79],
      [0.6, 0.18],
      [-2.3, 0.18],
    ])
      c.lineTo(u, v)
    c.closePath()
    c.fill()
    c.restore()
  }
}
export function plaza(c) {
  axes(c)
  carriageway(c)
  c.save()
  c.translate(7, -92)
  c.rotate(-0.038)
  rect(c, '#cdbfb1', 0, -1, 78, 83)
  for (let j = 0; j < 3; j++) {
    for (let i = -5; i <= 5; i++) {
      const x = i * 6.76,
        y = 10.92 + j * 10.52
      for (const [w, h, col] of [
        [6.8, 10.76, '#eee5d4'],
        [5.63, 9.58, '#7c7370'],
        [4.19, 8.14, '#e7dbc5'],
        [3.17, 7.12, '#847972'],
        [2.13, 6.08, '#c2b8a8'],
      ])
        rect(c, col, x, y, w, h)
    }
  }
  for (const side of [-1, 1]) {
    for (const x of [35.13, 37.6]) rect(c, dark, x * side, -15, 0.48, 39)
    for (let i = -5; i <= 5; i++) {
      rect(c, dark, i * 6.25, -40.1, 6, 0.34)
      rect(c, chalk, i * 6.25, -43.77, 5.76, 5.76)
      rect(c, '#857b73', i * 6.25, -43.77, 4.74, 4.74)
      rect(c, '#c3ad94', i * 6.25, -43.77, 3.69, 3.69)
    }
  }
  c.restore()
  // Granite promenade and parking band clear of the through lanes.
  for (const side of [-1, 1]) {
    const z = side === 1 ? 37 : -37
    for (let i = -12; i < 13; i++) {
      if (side === 1 && Math.abs(i) > 9) continue
      rect(c, '#eaddc4', i * 2.74, z, 0.108, 4.95)
    }
  }
  for (const r of [18.3, 22.2, 26.1, 30]) {
    c.setLineDash([3.35, 4.18])
    c.beginPath()
    c.roundRect(-40 - r, -r, 80 + 2 * r, r * 2, r)
    line(c, '#dfdbce', 0.139)
    c.setLineDash([])
  }
  carpet(c)
  crossing(c, -55.5, -69, -0.072, 8.1)
  crossing(c, 59, -69, 0.076, 11.1)
  crossing(c, -91, 9.4, -PI / 2, 20.2)
  crossing(c, 90, 11, PI / 2, 20.5)
  crossing(c, -36.54, 67, 0.29, 10.9)
  crossing(c, 35.7, 61, 0.28, 7.7)
  c.restore()
}
export function lamp(x, z, a = 0) {
  const p = cityPoint(x, z)
  cyl(0x372f29, p.x, 2.57, p.z, 0.083, 5.14)
  for (const [y, r, h] of [
    [0.21, 0.29, 0.42],
    [0.86, 0.17, 1],
    [1.41, 0.2, 0.13],
    [4.24, 0.16, 0.24],
    [4.45, 0.17, 0.15],
    [5.16, 0.125, 0.35],
  ])
    cyl(0x514031, p.x, y, p.z, r, h)
  for (let i = -1; i < 4; i++) {
    const b = a + i * PI * 0.5,
      r = i < 0 ? 0 : 0.62
    const X = p.x + r * Math.cos(b),
      Z = p.z + r * Math.sin(b),
      y = i < 0 ? 5.74 : 5.04
    if (i >= 0) box(0x473527, (p.x + X) / 2, 4.39, (p.z + Z) / 2, 0.74, 0.081, 0.081, null, 0, -b, 0.23)
    cyl(0x3f3326, X, y - 0.31, Z, 0.119, 0.29)
    orb(mat.bulb, X, y, Z, 0.36, 0.53, 0.36)
    cyl(0x372e23, X, y + 0.224, Z, 0.155, 0.081)
    cyl(0x372e23, X, y + 0.318, Z, 0.038, 0.156)
  }
  shade(p.x, 0.008, p.z, 1.35, 1.35)
}
function bench(x, z, ry) {
  const p = cityPoint(x, z),
    a = -angle - ry
  function seat(m, y, d, w, h, l, v = 0) {
    box(m, p.x + Math.sin(a) * d, y, p.z + Math.cos(a) * d, w, h, l, null, v, a)
  }
  for (let i = 0; i < 5; i++) seat(i % 2 ? 0x935539 : 0xb87a4b, 0.48, -0.22 + i * 0.105, 2.24, 0.065, 0.094)
  for (let i = 0; i < 3; i++) seat(0x985c38, 0.65 + i * 0.123, -0.24 - i * 0.02, 2.24, 0.103, 0.05, -0.18)
  for (const k of [-1, 1]) {
    const X = p.x + Math.cos(a) * 0.91 * k,
      Z = p.z - Math.sin(a) * 0.91 * k
    box(0x343434, X, 0.235, Z, 0.09, 0.46, 0.46, null, 0, a)
    box(0x353535, X, 0.61, Z, 0.071, 0.065, 0.5, null, 0, a)
    box(0x393938, X - 0.27 * Math.sin(a), 0.666, Z - 0.27 * Math.cos(a), 0.072, 0.61, 0.086, null, 0, a)
    shade(X, 0.009, Z, 0.36, 0.78, a)
  }
  shade(p.x, 0.007, p.z, 2.75, 1.18, a)
}
function planter(x, z) {
  const p = cityPoint(x, z)
  shade(p.x, 0.007, p.z, 1.64, 1.64)
  cyl(0x544f47, p.x, 0.35, p.z, 0.6, 0.7)
  cyl(0x9b9180, p.x, 0.708, p.z, 0.656, 0.09)
  orb(0x455328, p.x, 0.832, p.z, 1.29, 0.49, 1.29)
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4,
      r = 0.54 * Math.sqrt((i + 1) / 15)
    orb(
      i % 3 === 0 ? 0xffcab9 : 0xbf292d,
      p.x + Math.sin(a) * r,
      1.072 - r * 0.15,
      p.z + Math.cos(a) * r,
      0.19,
      0.15,
      0.16,
      0,
      0,
      0,
      null,
      false,
    )
  }
}
function signals(x, z, a) {
  const p = cityPoint(x, z)
  cyl(0x393939, p.x, 1.81, p.z, 0.063, 3.62)
  box(0x242422, p.x, 3.26, p.z, 0.42, 1.22, 0.37, null, 0, a)
  for (let j = 0; j < 3; j++) {
    const [X, Z] = [p.x + 0.201 * Math.sin(a), p.z + 0.201 * Math.cos(a)]
    const active = Math.abs(x) > 80 ? 0 : 2
    orb(
      j === active ? (j === 0 ? 0xff392f : 0x31f493) : 0x302f30,
      X,
      3.629 - j * 0.37,
      Z,
      0.289,
      0.289,
      0.097,
      0,
      a,
    )
    box(0x262625, X, 3.799 - j * 0.37, Z, 0.37, 0.047, 0.36, null, 0, a)
  }
}
export function ornaments() {
  for (const x of [-30, 46]) {
    for (const z of [-86, -104, -122]) lamp(x, z)
    for (const z of [-95, -113]) bench(x, z, x < 0 ? -PI / 2 : PI / 2)
  }
  for (const x of [-26, -13, 28, 41]) {
    lamp(x, -53)
    planter(x, -78)
    bench(x, -56, PI)
  }
  for (const x of [-20, -8, 24, 36]) planter(x, -84)
  for (const [x, z] of [
    [-71, -29],
    [-90, -4],
    [-63, 51],
    [61, 51],
    [96, -23],
    [69, -52],
    [-36, -130],
    [47, -131],
  ])
    lamp(x, z)
  for (const [x, z, a] of [
    [-47, -64, PI],
    [44, -63, PI],
    [-86, 22, PI / 2],
    [84, -8, -PI / 2],
    [-44, 63, 0],
    [30, 58, 0],
  ])
    signals(x, z, a - angle)
  // Street trees follow each arcade and the planted median. Let the
  // crowns spread beyond their grates, leaving the shop windows visible.
  for (const [x, z] of [
    [-102, -13],
    [-99, -25],
    [-94, -34],
    [-84, -44],
    [-77, -51],
    [-81, -23],
    [-72, -33],
    [-73, 45],
    [-84, 40],
    [-94, 32],
    [73, -52],
    [83, -42],
    [94, -33],
    [102, -21],
    [106, -10],
    [72, -26],
    [63, 55],
    [75, 50],
    [91, 38],
    [99, 30],
    [25, 53],
    [-22, 52],
    [-13, 53],
    [15, 53],
    [-36, 72],
    [7, 83],
    [-11, 88],
    [19, 69],
    [-11, 71],
    [72, -82],
    [73, -92],
    [74, -102],
    [76, -112],
    [-64, -93],
    [-64, -108],
    [-63, -123],
  ]) {
    const p = cityPoint(x, z)
    const nearest = streets.nearest(p.x, p.z)
    if (inShahumyan(p) || nearest.d < nearest.edge.street.w * 0.5 + 0.9 || streets.solid(p.x, p.z)) continue
    const h = 5.47 + Math.sin(x * z) * 0.47
    tree(p.x, 0, p.z, h, Math.abs(x + z) % 2, x)
    cyl(0x544c44, p.x, 0.028, p.z, 0.917, 0.056)
    cyl(0x3d3834, p.x, 0.06, p.z, 0.72, 0.032)
  }
  for (const x of [-25, -10, 9, 24]) lamp(x, 44)
  for (const x of [-17, -4, 4, 17]) bench(x, 44, PI)
  for (const [x, z] of [
    [-49, 52],
    [-71, 49],
    [56, 59],
    [81, 48],
    [-103, -22],
    [101, -28],
    [69, -65],
    [69, -80],
  ])
    planter(x, z)
}
