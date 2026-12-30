// The ceiling of the "2800" train, made for a birthday of the city: rosettes, stepped stars,
// swirls and rows of lions in the colours of the wall paintings of Erebuni. Drawn anew for
// the game. Everything lies on the sheet of pictures for the insides.
import { surface } from './metroTrainShapes.js'

const { PI, abs, ceil, cos, floor, hypot, max, min, round } = Math

// Where the pictures lie: x, y, w, h in dots of 1024.
export const ornamentSpots = { star: [510, 774, 256, 246], square: [772, 828, 120, 120], swirl: [772, 952, 120, 68], lions: [896, 828, 124, 96], rosette: [896, 930, 90, 90] }

// Panels under the ceiling. cove: the outline from the wall to the air slots, free(z): no
// picture of a door is there.
export function ornament(kit, look, cells, cove, [z0, z1], phone, free) {
  const point = (t) => {
    const i = min(cove.length - 2, max(0, floor(t))), a = cove[i], b = cove[i + 1], k = t - i, l = hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
    return { x: a[0] + (b[0] - a[0]) * k + n[0] * 0.003, y: a[1] + (b[1] - a[1]) * k + n[1] * 0.003, n }
  }
  // One row of pictures: from t0 to t1 on the outline, each about long metres.
  const row = (cell, t0, t1, long, parts, skip = () => false) => {
    const n = max(1, round((z1 - z0) / long)), d = (z1 - z0) / n, s = surface()
    for (let i = 0; i < n; i++) {
      const a = z0 + i * d, b = a + d
      if (skip((a + b) / 2)) continue
      s.weave([a, b].map((z, side) => Array.from({ length: parts + 1 }, (_, j) => {
        const q = point(t0 + ((t1 - t0) * j) / parts)
        return s.dot([q.x, q.y, z], [q.n[0], q.n[1], 0], [side ? cell.u1 : cell.u0, cell.v0 + ((cell.v1 - cell.v0) * j) / parts])
      })))
    }
    kit.add(look, s.shape)
  }
  kit.both(() => {
    row(cells.rosette, 0.35, 1.75, 0.2, 2, (z) => !free(z))
    row(cells.star, 1.9, 4.72, 0.66, phone ? 3 : 6)
    row(cells.swirl, 4.74, 5.06, 0.14, 1)
    row(cells.lions, 5.08, 5.94, 0.19, 1)
    const n = ceil((z1 - z0) / 0.29), d = (z1 - z0) / n, s = surface(), c = cells.square
    for (let i = 0; i < n; i++) s.quad(...[[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => s.dot([0.14 + u * 0.285, 2.1155, z0 + (i + v) * d], [0, -1, 0], [u ? c.u1 : c.u0, v ? c.v1 : c.v0])))
    kit.add(look, s.shape)
  })
}

const red = '#a82a26', plum = '#4b1f2e', gold = '#d8a02c', ochre = '#c79a3a', teal = '#4c777a', dark = '#1f2326', pale = '#e9dccb'
const area = (g, colour, points) => {
  g.fillStyle = colour
  g.beginPath()
  for (const [x, y] of points) g.lineTo(x, y)
  g.fill()
}
// A diamond with steps, as threads make it.
const stepped = (g, colour, x, y, r, n) => {
  g.fillStyle = colour
  const s = r / n
  for (let i = -n + 1; i < n; i++) g.fillRect(x - (n - abs(i)) * s, y + (i - 0.5) * s, 2 * (n - abs(i)) * s, s + 0.4)
}
const leaf = (g, colour, x, y, a, near, far, wide) => {
  g.save()
  g.translate(x, y)
  g.rotate(a)
  g.fillStyle = colour
  g.beginPath()
  g.moveTo(near, 0)
  g.quadraticCurveTo((near + far) / 2, -wide, far, 0)
  g.quadraticCurveTo((near + far) / 2, wide, near, 0)
  g.fill()
  g.restore()
}
export const ornamentPictures = {
  // Teal ground, a stepped star with leaves; gold borders with dark and red squares.
  star(g, w, h) {
    g.fillStyle = teal
    g.fillRect(0, 0, w, h)
    const x = w / 2, y = h / 2
    for (let i = 0; i < 4; i++) leaf(g, i % 2 ? gold : dark, x, y, PI / 4 + (i * PI) / 2, 34, 104, 20)
    for (const e of [-1, 1]) {
      stepped(g, plum, x + e * 62, y, 27, 5)
      stepped(g, pale, x + e * 72, y, 16, 4)
      for (const k of [0, 11]) area(g, dark, [[x - 12, y + e * (64 + k)], [x, y + e * (54 + k)], [x + 12, y + e * (64 + k)], [x + 12, y + e * (70 + k)], [x, y + e * (60 + k)], [x - 12, y + e * (70 + k)]])
    }
    stepped(g, plum, x, y, 48, 7)
    stepped(g, red, x, y, 38, 6)
    stepped(g, gold, x, y, 19, 4)
    for (const e of [0, 1]) {
      g.fillStyle = gold
      g.fillRect(0, e ? h - 26 : 0, w, 26)
      for (let i = 0; i < 8; i++) {
        g.fillStyle = i % 2 ? dark : red
        g.fillRect((i + 0.28) * (w / 8), e ? h - 18 : 8, w / 18, 10)
      }
    }
  },
  square(g, w, h) {
    g.fillStyle = '#b9a03c'
    g.fillRect(0, 0, w, h)
    g.fillStyle = dark
    g.fillRect(8, 8, w - 16, h - 16)
    g.fillStyle = ochre
    g.fillRect(10, 10, w - 20, h - 20)
    for (let i = 0; i < 9; i++) for (const [x, y] of [[i, 0], [i, 8], [0, i], [8, i]]) {
      g.fillStyle = i % 2 ? dark : red
      g.fillRect(14 + x * 10.6, 14 + y * 10.6, 6, 6)
    }
    g.strokeStyle = dark
    g.lineWidth = 1.6
    g.strokeRect(23, 23, w - 46, h - 46)
    for (let i = 0; i < 4; i++) {
      leaf(g, dark, w / 2, h / 2, PI / 4 + (i * PI) / 2, 5, 46, 6)
      leaf(g, red, w / 2, h / 2, (i * PI) / 2, 9, 31, 9)
      leaf(g, gold, w / 2, h / 2, (i * PI) / 2, 17, 28, 4)
    }
    stepped(g, red, w / 2, h / 2, 9, 3)
  },
  swirl(g, w, h) {
    g.fillStyle = red
    g.fillRect(0, 0, w, h)
    g.lineCap = 'round'
    for (let i = 0; i < 2; i++) for (const [c, wide] of [[plum, 13], [gold, 5]]) {
      g.strokeStyle = c
      g.lineWidth = wide
      g.beginPath()
      g.arc((i + 0.5) * (w / 2), h / 2, 15, 0.4, 5.2)
      g.stroke()
    }
    g.fillStyle = gold
    g.fillRect(0, 0, w, 4)
    g.fillRect(0, h - 4, w, 4)
  },
  // A lion that walks along the frieze.
  lions(g, w, h) {
    g.fillStyle = plum
    g.fillRect(0, 0, w, h)
    g.fillStyle = gold
    g.fillRect(0, 0, w, 5)
    g.fillRect(0, h - 5, w, 5)
    g.save()
    g.translate(8, 12)
    g.fillStyle = g.strokeStyle = '#e6c06a'
    g.beginPath()
    g.ellipse(56, 34, 33, 12, 0, 0, 7)
    g.fill()
    g.beginPath()
    g.arc(24, 24, 15, 0, 7)
    g.fill()
    g.fillRect(4, 22, 14, 9)
    for (const [x, lean] of [[30, -7], [42, 5], [74, -6], [86, 6]]) area(g, '#e6c06a', [[x - 5, 38], [x + 5, 38], [x + 4 + lean, 72], [x - 5 + lean, 72]])
    g.lineWidth = 3.4
    g.beginPath()
    g.moveTo(88, 32)
    g.quadraticCurveTo(108, 26, 100, 8)
    g.stroke()
    g.strokeStyle = plum
    g.lineWidth = 1.8
    for (let i = 0; i < 7; i++) {
      g.beginPath()
      g.arc(24, 24, 11, i * 0.9, i * 0.9 + 0.4)
      g.stroke()
    }
    g.restore()
  },
  rosette(g, w, h) {
    g.fillStyle = '#ebe8df'
    g.fillRect(0, 0, w, h)
    for (let i = 0; i < 24; i++) leaf(g, i % 2 ? dark : '#55504e', w / 2, h / 2, (i * PI) / 12, 15, 38 + 2 * cos(i), 2.6)
    g.fillStyle = red
    g.beginPath()
    g.arc(w / 2, h / 2, 11, 0, 7)
    g.fill()
    g.fillStyle = gold
    g.beginPath()
    g.arc(w / 2, h / 2, 4, 0, 7)
    g.fill()
  },
}
