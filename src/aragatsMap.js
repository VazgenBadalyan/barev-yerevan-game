// The radar and the large map of Aragats, drawn like those of Yerevan.
import { say } from './words.js'
import { smooth } from './aragatsGround.js'

const { PI, hypot, min, max } = Math
const clamp = (x, a, b) => min(b, max(a, x))
const gold = '#ffcf50'

function line(c, path, color, width, fill = false) {
  c.beginPath()
  for (const [x, z] of path) c.lineTo(x, z)
  c.lineJoin = c.lineCap = 'round'
  c.lineWidth = width
  c[fill ? 'fillStyle' : 'strokeStyle'] = color
  c[fill ? 'fill' : 'stroke']()
}
function dot(c, x, z, color, r) {
  c.beginPath()
  c.arc(x, z, r, 0, PI * 2)
  c.fillStyle = color
  c.fill()
  c.strokeStyle = '#16202d'
  c.lineWidth = r * 0.3
  c.stroke()
}
function arrow(c, x, z, yaw, k) {
  c.save()
  c.translate(x, z)
  c.rotate(yaw)
  c.scale(k, k)
  line(c, [[0, -17], [12, 12], [0, 7], [-12, 12], [0, -17]], '#172635', 3)
  line(c, [[0, -17], [12, 12], [0, 7], [-12, 12]], '#fff', 0, true)
  c.restore()
}
// Contour lines from the measured heights, one step per call.
function contour(ground, level) {
  const { near: n } = ground, out = [], cross = (a, b) => (level - a) / (b - a)
  for (let j = 0; j + 1 < n.h; j++)
    for (let i = 0; i + 1 < n.w; i++) {
      const a = n.at(i, j), b = n.at(i + 1, j), d = n.at(i, j + 1), e = n.at(i + 1, j + 1), q = []
      if (min(a, b, d, e) >= level || max(a, b, d, e) < level) continue
      if (a < level !== b < level) q.push([i + cross(a, b), j])
      if (b < level !== e < level) q.push([i + 1, j + cross(b, e)])
      if (d < level !== e < level) q.push([i + cross(d, e), j + 1])
      if (a < level !== d < level) q.push([i, j + cross(a, d)])
      for (let k = 0; k + 1 < q.length; k += 2) out.push(q[k], q[k + 1])
    }
  return out.map(([i, j]) => [n.x0 + i * n.cell, n.z0 + j * n.cell])
}

export function aragatsMap(ground) {
  const { near: n, track, road, lake, top, map } = ground
  const houses = map.buildings.map((b) => Array.from({ length: b.ring.length / 2 }, (_, i) => [b.ring[i * 2], b.ring[i * 2 + 1]]))
  // The slopes in the city's colours: park green below, stone above, a little shade.
  const relief = document.createElement('canvas')
  relief.width = n.w
  relief.height = n.h
  const ctx = relief.getContext('2d'), plate = ctx.createImageData(n.w, n.h)
  for (let j = 0; j < n.h; j++)
    for (let i = 0; i < n.w; i++) {
      const h = clamp(n.at(i, j) / 560, 0, 1), snow = 0.42 * smooth(0.4, 0.66, ground.snow(n.x0 + i * n.cell, n.z0 + j * n.cell))
      const l = clamp(0.86 + (n.at(i + 1, j) - n.at(i - 1, j) - (n.at(i, j + 1) - n.at(i, j - 1))) / 110, 0.5, 1.3)
      const rgb = [[58, 78], [92, 88], [80, 96]].map(([a, b]) => (a + (b - a) * h) * l * (1 - snow) + 205 * snow)
      plate.data.set([...rgb, 255], (j * n.w + i) * 4)
    }
  ctx.putImageData(plate, 0, 0)
  const lines = []
  for (let level = -100; level < 720; level += 50) lines.push(new Path2D(contour(ground, level).map(([x, z], i) => (i % 2 ? 'L' : 'M') + x.toFixed(0) + ' ' + z.toFixed(0)).join('')))

  // k: pixels of a picture for one on the radar. s: pixels for one metre.
  function draw(c, s, k, { p, yaw, car, cab, goal, messages = [] }) {
    c.imageSmoothingEnabled = true
    c.drawImage(relief, n.x0 - n.cell / 2, n.z0 - n.cell / 2, n.w * n.cell, n.h * n.cell)
    c.strokeStyle = '#ffffff1f'
    c.lineWidth = (1.1 * k) / s
    for (const path of lines) c.stroke(path)
    line(c, lake, '#378198', 0, true)
    line(c, road.line, '#a0aab3', max(5.4, (4 * k) / s))
    line(c, track.line, gold, max(3.2, (4.4 * k) / s))
    for (const ring of houses) line(c, ring, '#d5d0c4', 0, true)
    dot(c, top.x, top.z, '#ff5b3e', (9 * k) / s)
    for (const q of messages) dot(c, q.x, q.z, q.color, (6 * k) / s)
    if (cab) dot(c, cab.x, cab.z, gold, (8 * k) / s)
    if (goal) dot(c, goal.x, goal.z, gold, (11 * k) / s)
    if (car) dot(c, car.x, car.z, '#59e1e7', (8 * k) / s)
    arrow(c, p.x, p.z, yaw, (1.44 * 1.6 * k) / s)
  }
  return {
    radar(canvas, view) {
      const c = canvas.getContext('2d'), w = canvas.width, s = w / 330
      c.save()
      c.fillStyle = '#283743'
      c.fillRect(0, 0, w, w)
      c.translate(w / 2, w / 2)
      c.rotate(-view.yaw)
      c.scale(s, s)
      c.translate(-view.p.x, -view.p.z)
      draw(c, s, 1, view)
      // The peak stays on the rim until it is near, so you always know the way.
      const to = view.goal || top, dx = to.x - view.p.x, dz = to.z - view.p.z, d = hypot(dx, dz), rim = 146
      if (d > rim) dot(c, view.p.x + (dx / d) * rim, view.p.z + (dz / d) * rim, view.goal ? gold : '#ff5b3e', 10)
      c.restore()
    },
    // The whole climb lies on its side: the lake on the left, the crater on the right.
    large(canvas, view) {
      const c = canvas.getContext('2d'), { width: w, height: h } = canvas, s = w / 4700
      c.save()
      c.fillStyle = '#283743'
      c.fillRect(0, 0, w, h)
      const at = (x, z) => [w / 2 + (-1750 - z) * s, h / 2 + (x + 60) * s]
      c.translate(w / 2, h / 2)
      c.scale(s, s)
      c.rotate(PI / 2)
      c.translate(60, 1750)
      draw(c, s, 1.5, view)
      c.restore()
      c.font = "700 25px 'Inter Variable', 'Noto Sans Armenian', sans-serif"
      c.lineWidth = 6
      c.strokeStyle = '#101823'
      c.fillStyle = 'white'
      const name = (x, z, text, dx = 0, dy = -24) => {
        const [u, v] = at(x, z)
        c.textAlign = 'center'
        // Long names stay on the map.
        const half = c.measureText(text).width / 2 + 14, left = max(half, min(w - half, u + dx))
        c.strokeText(text, left, v + dy)
        c.fillText(text, left, v + dy)
      }
      name((ground.lakeBox[0] + ground.lakeBox[1]) / 2, (ground.lakeBox[2] + ground.lakeBox[3]) / 2, say('Lake Kari · 3,190 m'), 0, -86)
      name(top.x, top.z, say('Southern peak · 3,879 m'), 0, 56)
      const [a, b] = [w - 90, 92]
      c.textAlign = 'center'
      c.fillText('N →', a, b)
    },
  }
}
