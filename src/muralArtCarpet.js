// The Armenian carpet of 1828 that is painted on the road where Abovyan and Pushkin
// Street meet. Everything here is measured in hundredths of its red-to-red length, the
// middle of the carpet is 0,0 and the long side runs from left to right.
import { chance } from './muralBrush.js'

const X = 50.3, Y = 24.25 // half the length, half the width
const red = '#e46656', blue = '#2f7a9a', band = '#3b95be', navy = '#33416a',
  line = '#66608f', white = '#f0ebe1', cream = '#eadfca', sky = '#3cc2d2', shade = '#2c5d7e', moth = '#3a70ad', tick = '#33505c'
const { PI, abs, sign, round, hypot, atan2 } = Math

function poly(c, points, paint) {
  c.fillStyle = paint
  c.beginPath()
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
  c.fill()
}
// A frame that lies "in" from the edge of the carpet.
function frame(c, from, to, paint) {
  c.strokeStyle = paint
  c.lineWidth = to - from
  c.lineJoin = 'miter'
  const d = (from + to) / 2
  c.strokeRect(-X + d, -Y + d, 2 * (X - d), 2 * (Y - d))
}
// White strokes of a hand's length on a red line, all the way round.
function dashes(c, from, to) {
  frame(c, from, to, '#b9474d')
  const d = (from + to) / 2, step = 3.72
  c.fillStyle = white
  for (const [half, other, flat] of [[X - d, Y - d, true], [Y - d, X - d, false]]) {
    const n = round((2 * half) / step), l = (2 * half) / n
    for (const s of [-1, 1])
      for (let i = 0; i < n; i++) {
        const a = -half + (i + 0.25) * l
        if (flat) c.fillRect(a, s * other - (to - from) / 2, l / 2, to - from)
        else c.fillRect(s * other - (to - from) / 2, a, to - from, l / 2)
      }
  }
}
// The four sides as one: "along" runs to the right for somebody who stands on that side
// and looks at the middle, "out" points to the edge.
const sides = [
  { long: true, put: (c) => {} },
  { long: true, put: (c) => c.rotate(PI) },
  { long: false, put: (c) => c.rotate(-PI / 2) },
  { long: false, put: (c) => c.rotate(PI / 2) },
]
function each(c, draw) {
  for (const [i, s] of sides.entries()) {
    c.save()
    s.put(c)
    draw(s.long, i)
    c.restore()
  }
}
// The outer band: a line that turns like a river, and in every bend a moth on a thread.
function moths(c) {
  const lo = 1.24, hi = 3.26, step = 3.16
  each(c, (long, side) => {
    const half = long ? X : Y, y0 = (long ? Y : X) - hi, y1 = (long ? Y : X) - lo
    const n = round((2 * half - 2 * hi + 0.2) / step), l = (2 * half - 2 * hi) / n
    c.strokeStyle = line
    c.lineWidth = 0.24
    c.lineJoin = 'miter'
    c.beginPath()
    for (let i = 0; i <= n; i++) {
      const x = -half + hi + i * l, y = i % 2 ? y0 + 0.17 : y1 - 0.17
      if (i) c.lineTo(x, i % 2 ? y1 - 0.17 : y0 + 0.17)
      else c.moveTo(x, y)
      if (i < n) c.lineTo(x, y)
    }
    c.stroke()
    for (let i = 0; i < n; i++) {
      const x = -half + hi + (i + 0.5) * l, up = i % 2 ? -1 : 1
      // the thread goes to the closed side of the bend, left and right in turns
      const way = (i + side) % 4 < 2 ? 1 : -1
      mothAt(c, x - way * 0.12, (y0 + y1) / 2 - up * 0.1, way, up, (i + side) % 4 === 1 ? moth : i % 2 ? cream : white)
    }
  })
}
function mothAt(c, x, y, way, up, paint) {
  c.save()
  c.translate(x, y)
  c.scale(way, up)
  c.strokeStyle = line
  c.lineWidth = 0.22
  c.beginPath()
  c.moveTo(0, 0)
  c.lineTo(1.12, 0.84)
  c.stroke()
  // three wings, each a fan with a slanting end, and a thin cut between them
  for (const [u, v] of [[-1, 1], [-1, -1], [1, -1]]) poly(c, [[-0.16 * u, 0.02 * v], [0.07 * u, 0.9 * v], [0.34 * u, 0.94 * v], [0.98 * u, 0.42 * v], [0.98 * u, 0.09 * v], [0.02 * u, -0.16 * v]], paint)
  c.restore()
}
// The blue band. Between two crosses a slanting bar and two triangles; the triangles
// take their colour from the cross next to them.
const by = { W: shade, T: '#cf4f55', R: cream }
function crosses(c) {
  const lo = 4.2, hi = 6.52, wide = hi - lo
  each(c, (long, side) => {
    const mid = (long ? Y : X) - (lo + hi) / 2, half = (long ? X : Y) - lo
    // the place of the first cross and the colours, as the painters left them
    const [first, step, row] = [[-39.9, 7.7, 'WTRWWTRWWTR'], [-42.5, 7.69, 'RWWTRWWTRWWT'], [-13.1, 7.1, 'WWTRW'], [-13.1, 7.1, 'WWTRW']][side]
    const list = [...row].map((k, i) => [first + i * step, k])
    c.save()
    c.translate(0, mid)
    list.forEach(([x, k], i) => {
      const tone = k === 'W' ? white : k === 'T' ? sky : '#d9545a', a = 0.36
      c.fillStyle = tone
      c.fillRect(x - a * 2.75, -a, a * 5.5, a * 2)
      c.fillRect(x - a, -a * 2.75, a * 2, a * 5.5)
      c.fillStyle = navy
      c.fillRect(x - a * 0.86, -a * 0.86, a * 1.72, a * 1.72)
      const next = list[i + 1]
      if (!next) return
      const m = (x + next[0]) / 2, w = i % 2 ? 1 : -1, h = wide / 2 - 0.12, r = (next[0] - x) / 7.72
      bar(c, m, w * r, h, '#d0565e')
      tri(c, m - 1.42 * r, w * h, -w, by[k])
      tri(c, m + 1.42 * r, -w * h, w, by[next[1]])
    })
    // what is left at both ends
    for (const s of [-1, 1]) {
      const x = list.at(s < 0 ? 0 : -1)[0], room = half - abs(x), h = wide / 2 - 0.12
      if (room > 5) bar(c, x + s * 3.9, s, h, '#d0565e')
      if (room > 5) tri(c, x + s * 5.3, -h, 1, shade)
      if (room > 3) tri(c, x + s * 2.3, h, -1, by[list.at(s < 0 ? 0 : -1)[1]])
    }
    c.restore()
  })
}
function bar(c, x, way, h, paint) {
  const a = 0.95 * way, t = 0.36
  poly(c, [[x - a - t, -h], [x - a + t, -h], [x + a + t, h], [x + a - t, h]], paint)
}
function tri(c, x, y, way, paint) {
  poly(c, [[x - 0.88, y], [x + 0.88, y], [x, y + way * 0.98]], paint)
}
// The white band around the middle goes in and out like stairs. A quarter is written
// down, from the middle to the right end, the rest is the same in the mirror.
const outer = [[0, -9.8], [2.75, -9.8], [2.75, -12.75], [15.6, -12.75], [15.6, -9.8], [20.45, -9.8], [20.45, -12.75], [32.3, -12.75], [41.55, -3.5]]
const inner = [[0, -7], [4.1, -7], [4.1, -10.15], [14.2, -10.15], [14.2, -7], [22, -7], [22, -10.15], [32, -10.15], [39.95, -2.65]]
function whole(q) {
  const top = [...q.slice(1).reverse().map(([x, y]) => [-x, y]), ...q.slice(1)]
  return [...top, ...[...top].reverse().map(([x, y]) => [x, -y])]
}
function stairs(c) {
  c.lineJoin = 'miter'
  c.strokeStyle = navy
  c.lineWidth = 0.8
  c.beginPath()
  whole(outer).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.closePath()
  c.stroke()
  poly(c, whole(outer), white)
  poly(c, whole(inner), blue)
  // red fir branches in the level parts
  for (const s of [-1, 1]) {
    for (const [a, b, y] of [[-31.6, -22.4, 11.42], [-13.9, -4.6, 11.42], [4.5, 13.9, 11.42], [22.2, 32.6, 11.42]]) branch(c, a, b, s * y, '#cf3338')
    for (const [a, b] of [[-19.9, -15.9], [-2.4, 2.4], [15.9, 20]]) branch(c, a, b, s * 8.42, '#cf3338')
    // dark combs in the steps
    for (const x of [-21.65, -15.25, -3.8, 3.1, 14.55, 20.85]) comb(c, [x, s * 7.35], [x, s * 12.4], 0.62, 0.62, tick)
    // and along the slanting sides
    for (const k of [-1, 1]) comb(c, [k * 33.1, s * 11.55], [k * 40.3, s * 4.25], 0.6, -k * s * 0.9, tick, 0)
  }
  for (const k of [-1, 1]) {
    poly(c, [[k * 40.2, -4], [k * 40.62, -3.75], [k * 40.62, 3.75], [k * 40.2, 4]], '#cf3338')
    for (let y = -3.5; y < 3.7; y += 0.62) poly(c, [[k * 40.55, y], [k * 41.2, y - 0.42], [k * 41.2, y - 0.2], [k * 40.55, y + 0.3]], '#bb3a40')
  }
}
function branch(c, a, b, y, paint) {
  c.fillStyle = paint
  c.fillRect(a, y - 0.2, b - a, 0.4)
  const n = round((b - a) / 0.86), l = (b - a) / n
  for (let i = 0; i < n; i++) {
    const x = a + (i + 1) * l
    poly(c, [[x, y - 0.12], [x - 0.42, y - 0.12], [x - 0.98, y - 0.95]], paint)
    poly(c, [[x - 0.08, y + 0.1], [x - 0.36, y + 0.1], [x - 0.86, y + 0.86], [x - 0.7, y + 0.86]], '#a63c42')
  }
}
// A thin line with teeth.
function comb(c, a, b, gap, reach, paint, slant = 0.5) {
  const l = hypot(b[0] - a[0], b[1] - a[1]), u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l, n = round(l / gap)
  c.strokeStyle = paint
  c.lineCap = 'butt'
  c.lineWidth = 0.1
  c.beginPath()
  c.moveTo(...a)
  c.lineTo(...b)
  c.stroke()
  for (let i = 0; i < n; i++) {
    const x = a[0] + u * (i + 0.5) * gap, y = a[1] + v * (i + 0.5) * gap, k = slant * abs(reach)
    const tip = [x - v * reach - u * k, y + u * reach - v * k]
    poly(c, [[x - u * 0.12, y - v * 0.12], [x + u * 0.12, y + v * 0.12], tip], paint)
  }
}
// One eight-sided medal; "half" is half of its width.
function medal(c, x, half) {
  const k = half / 7, s = (h, w, a, b) => [[-a, -h], [a, -h], [w, -b], [w, b], [a, h], [-a, h], [-w, b], [-w, -b]]
  c.save()
  c.translate(x, 0)
  poly(c, s(7.05, half + 0.05, 2.45 * k, 2.62), white)
  poly(c, s(6.72, half - 0.3, 2.3 * k, 2.5), '#3a2438')
  poly(c, s(6.5, half - 0.52, 2.2 * k, 2.42), red)
  c.scale(k, 1)
  // everything inside lies on its corner
  c.rotate(PI / 4)
  const q = 2.22, far = 4.5, t = 0.16, ink = '#2b6ba4'
  c.fillStyle = ink
  for (const d of [-q, q]) {
    c.fillRect(-far, d - t, 2 * far, 2 * t)
    c.fillRect(d - t, -far, 2 * t, 2 * far)
  }
  // two little squares on every side, each split into red and blue. The blue half looks
  // away from the long axis of the carpet, so its lower edge is level.
  for (const [u, v] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const out = u + v
    c.fillRect(u ? u * ((q + far) / 2) - (far - q) / 2 : -0.14, v ? v * ((q + far) / 2) - (far - q) / 2 : -0.14, u ? far - q - 0.12 : 0.28, v ? far - q - 0.12 : 0.28)
    for (const k of [-1, 1]) {
      const x = u ? u * 3.42 : k * 1.17, y = v ? v * 3.42 : k * 1.17, m = 0.84
      poly(c, [[x + out * m, y + out * m], [x - out * m, y + out * m], [x + out * m, y - out * m]], '#2468a0')
    }
  }
  // the big blue wedges above and below
  for (const u of [-1, 1]) poly(c, [[u * q, u * q], [u * far, u * q], [u * q, u * far]], '#1f6a9e')
  c.fillStyle = sky
  c.fillRect(-q + t, -q + t, 2 * (q - t), 2 * (q - t))
  // the cream field with its teeth
  const m = 1.32
  c.fillStyle = cream
  c.fillRect(-m, -m, 2 * m, 2 * m)
  for (let i = 0; i < 4; i++) {
    c.save()
    c.rotate((i * PI) / 2)
    for (let j = 0; j < 6; j++) {
      const u = -m + ((j + 0.5) * 2 * m) / 6
      poly(c, [[u - 0.22, m - 0.02], [u + 0.22, m - 0.02], [u, m + 0.42]], white)
    }
    c.restore()
  }
  c.rotate(-PI / 4)
  // the small red sign in the middle
  poly(c, [[-1.4, 0.16], [-0.8, -0.22], [-0.5, -0.22], [-0.45, -0.5], [0.45, -0.5], [0.5, -0.22], [0.8, -0.22], [1.4, 0.16], [0.8, 0.3], [0.5, 0.3], [0.45, 0.58], [-0.45, 0.58], [-0.5, 0.3], [-0.8, 0.3]], '#c5423f')
  poly(c, [[-0.12, -0.55], [0.12, -0.55], [0, -0.1]], cream)
  poly(c, [[-0.12, 0.62], [0.12, 0.62], [0, 0.18]], cream)
  c.restore()
}
// The open wedges between the medals, made of small teeth.
function wedge(c, x, size) {
  c.save()
  c.translate(x, 0)
  c.scale(size, 1)
  for (const s of [-1, 1]) {
    c.save()
    c.scale(1, s)
    const row = (at, end, w, n, paint, back) => {
      if (back) {
        c.strokeStyle = back
        c.lineWidth = w
        c.lineCap = 'butt'
        c.beginPath()
        c.moveTo(at, 0)
        c.lineTo(end, end - at)
        c.stroke()
      }
      for (let i = 0; i < n; i++) {
        const u = at + ((i + 0.15) * (end - at)) / n, d = ((end - at) / n) * 0.8, h = w * 0.36
        poly(c, [[u - h, u - at + h], [u + d - h, u + d - at + h], [u + d + h, u + d - at - h], [u + h, u - at - h]], paint)
      }
    }
    row(0, 4.9, 0.72, 9, white, '#6d3048')
    // a white line with teeth to the inside, and the same again in red
    for (const [at, end, paint, n] of [[1.25, 4.95, white, 8], [2.5, 4.95, '#c5444e', 5]]) {
      const l = end - at
      poly(c, [[at, 0], [end, l], [end, l - 0.3], [at + 0.3, 0]], paint)
      for (let i = 0; i < n; i++) {
        const u = at + (i * l) / n, d = l / n
        poly(c, [[u + 0.2, u - at], [u + d + 0.2, u + d - at], [u + d + 0.42, u + d * 0.3 - at]], paint)
      }
    }
    c.restore()
  }
  poly(c, [[3.7, 0], [4.95, -1.25], [4.95, 1.25]], white)
  poly(c, [[4.25, 0], [4.95, -0.7], [4.95, 0.7]], '#1d5f86')
  for (const y of [-0.45, 0, 0.45]) poly(c, [[4.95, y - 0.16], [4.95, y + 0.16], [4.5, y]], white)
  c.restore()
}

function* draw(b) {
  const { c } = b, r = chance(1828)
  c.fillStyle = navy
  c.fillRect(-X, -Y, 2 * X, 2 * Y)
  frame(c, 1.2, 3.3, red)
  frame(c, 4.18, 6.55, band)
  c.fillStyle = red
  c.fillRect(-X + 7.45, -Y + 7.45, 2 * (X - 7.45), 2 * (Y - 7.45))
  dashes(c, 0.5, 0.85)
  dashes(c, 3.55, 3.86)
  dashes(c, 6.82, 7.15)
  yield
  moths(c)
  yield
  crosses(c)
  yield
  stairs(c)
  yield
  for (const [x, size] of [[-19.9, 0.94], [-2.35, 0.97], [15.95, 1]]) wedge(c, x, size)
  medal(c, -28.35, 7)
  medal(c, -8.9, 5.7)
  yield
  medal(c, 8.8, 5.8)
  medal(c, 28.3, 7)
  yield
  // the rollers left the paint thicker here and thinner there
  for (let i = 0; i < 90; i++) {
    const x = r(-X, X), y = r(-Y, Y), s = r(1.5, 7), g = c.createRadialGradient(x, y, 0, x, y, s), k = r() > 0.5 ? '255,236,226' : '30,12,30'
    g.addColorStop(0, `rgba(${k},.06)`)
    g.addColorStop(1, `rgba(${k},0)`)
    c.fillStyle = g
    c.fillRect(x - s, y - s, 2 * s, 2 * s)
  }
}
export const carpet = { units: [-X, -Y, X, Y], draw }
