import { BufferGeometry, Float32BufferAttribute } from 'three'
import { box, mesh, paint, solid, std } from './engine.js'
import { face as wallTop } from './matenadaranPlan.js'
import { grain } from './basaltGrain.js'
import { figure, lit } from './sightcentreMonuments.js'
import { alphabet, cut, lineWidth } from './matenadaranLetters.js'
import { eagle, koryun, mashtots, pedestal, scholars as persons, seat, shift, slab, stageTop, tall, terrace, wallFront, words } from './matenadaranStatuesPlan.js'

// The sculptures before the Matenadaran: Mashtots, Koryun, the slab with the letters, the
// carved words and the eagle on the lettering wall, and the six scholars above. "f" is
// the frame of the court; all numbers live in matenadaranStatuesPlan.js.
const carved = (w, h, draw) => std(0xffffff, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: paint(w, h, draw) })

const basalt = (color, size) => grain(lit(std(color, { roughness: 0.93, metalness: 0 }), 0.3), size)

export function monument(f) {
  const [du, dy, dv] = shift.monument, floor = stageTop + dy, wall = wallFront + dv
  const rough = basalt(0x7d8184), plain = basalt(0x767a7c)
  // The slab, and its letters in four columns of nine.
  const top = slab.top + dy, high = top - floor, x = slab.u + du, front = wall + slab.deep
  box(rough, x, floor + high / 2, wall + slab.deep / 2, slab.w, high, slab.deep)
  const px = 400, field = slab.letters.top + slab.letters.row * 9 + 0.62
  const letters = carved(slab.w * px, field * px, (c, w, h) => {
    alphabet.forEach((l, i) => cut(c, l, slab.letters.at[(i / 9) | 0] * px, (slab.letters.top + (i % 9) * slab.letters.row) * px, slab.letters.high * px))
    c.fillStyle = 'rgba(48,49,48,.6)'
    for (const y of slab.joints) c.fillRect(0, y * px, w, 2.4)
  })
  f.sign(letters, x, top - field / 2, front + 0.006, slab.w, field)
  // The seat: a low block of large stones, he sits on it with his feet over its edge.
  const bench = seat.u + du
  box(plain, bench, floor + seat.high / 2, wall + (seat.from + seat.to) / 2, seat.w, seat.high, seat.to - seat.from)
  const joints = carved(530, 220, (c, w, h) => {
    c.fillStyle = 'rgba(48,49,48,.6)'
    for (const a of [0.36, 0.76]) c.fillRect(a * w, 0, 2, h)
  })
  f.sign(joints, bench, floor + seat.high / 2, wall + seat.to + 0.006, seat.w, seat.high)
  // Nobody walks through the stones: the seat with Mashtots, the slab, and Koryun.
  solid(bench, wall + (seat.from + seat.to) / 2, seat.w, seat.to - seat.from, floor, 5.4)
  solid(x, wall + slab.deep / 2, slab.w, slab.deep, floor, high)
  solid(koryun.u + du + 0.2, wall + koryun.v, 1.7, 1.05, floor, 3)
  figure(mashtots.figure, mashtots.u + du, floor + seat.high - 0.03, wall + mashtots.v, { close: 40, scale: mashtots.size, yaw: mashtots.yaw, title: mashtots.name[0] })
  figure(koryun.figure, koryun.u + du, floor - 0.03, wall + koryun.v, { close: 40, scale: koryun.size, yaw: koryun.yaw, title: koryun.name[0] })
  figure(eagle.figure, eagle.u + du, eagle.y + dy, wall, { close: 18, scale: eagle.size, title: eagle.name[0] })
  // The words on the wall, the second line further in than the first.
  const [a, b] = words.u, wide = b - a, k = 270, rows = words.y.map((y) => words.y[0] - y)
  const sentence = carved(wide * k, (rows.at(-1) + words.high * 1.4) * k, (c, w) => {
    const size = (w * 100) / Math.max(...words.lines.map(lineWidth)) / k
    const letter = Math.min(words.high, size)
    words.lines.forEach((line, i) => cut(c, line, w - (lineWidth(line) * letter * k) / 100 - 4, (rows[i] + 0.03) * k, letter * k))
  })
  const tallness = rows.at(-1) + words.high * 1.4
  f.sign(sentence, (a + b) / 2 + du, words.y[0] + dy + words.high / 2 - tallness / 2, wall + 0.012, wide, tallness)
}

export function scholars(f) {
  const [du, dy, dv] = shift.scholars, v = pedestal.v + dv, ground = terrace + dy
  const [, sh] = pedestal.sole, { front, out, w, foot, from, letter: h } = pedestal
  // The six carved names are one picture and one mesh, a row for each.
  const px = 520, high = h * 1.3, wide = w - 0.1, row = Math.ceil(high * px)
  const names = carved(wide * px, row * persons.length, (c, cw) => persons.forEach((q, i) => {
    const size = Math.min(h * px, ((cw - 8) * 100) / lineWidth(q.carved)), long = (lineWidth(q.carved) * size) / 100
    cut(c, q.carved, (cw - long) / 2, i * row + 0.1 * h * px, size, { deep: 0.86, line: 7.4 })
  }))
  const position = [], normal = [], uv = [], index = [], n = persons.length
  const top = ground + foot - pedestal.cap - pedestal.neck - 0.23 + high / 2, face = front + dv + 0.006
  for (const [i, q] of persons.entries()) {
    // The block with its cap and the sole is one piece with the wall, see matenadaranHall.js.
    const u = q.u + du, back = wallTop + dv, a = position.length / 3
    solid(u, (front + out + back) / 2 + dv, w + out * 2, front + out - back, ground + from, foot - from + tall)
    for (const [x, y] of [[0, 1], [1, 1], [1, 0], [0, 0]]) {
      position.push(u + (x - 0.5) * wide, top - y * high, face)
      normal.push(0, 0, 1)
      uv.push(x, 1 - (i + y) / n)
    }
    index.push(a, a + 1, a + 2, a, a + 2, a + 3)
    figure(q.figure, u, ground + foot + sh - 0.025, v, { scale: (tall - sh) / 1.76, title: q.name[0], close: 23 })
  }
  const g = new BufferGeometry()
  for (const [key, list, size] of [['position', position, 3], ['normal', normal, 3], ['uv', uv, 2]]) g.setAttribute(key, new Float32BufferAttribute(list, size))
  g.setIndex(index)
  mesh(g, names, 0, 0, 0, false).name = 'Carved names'
}
