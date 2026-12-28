import { Mason } from './matenadaranMason.js'
import { colours, round } from './matenadaranHall.js'
import { annex } from './matenadaranPlan.js'

// The research building behind the museum, opened in 2011: an arcaded wing that runs from
// the hall to a round tower of columns and glass, a garage with grass on its roof, and a
// long block above Koryun Street. Its walls stand on the outline of the open map, its
// heights are read from two photographs. Places are those of the court, heights from the
// datum. It stays lower than the roof of the hall, so from the avenue one hardly sees it.
const PI = Math.PI, stone = 0x83868a, light = 0x8f9295, tower = [60, -94.3], roofs = { wing: 14.5, body: 19.9, garage: 3.6 }

// A plain wall from p to q; z looks out. Openings are [middle, foot, width, height, round].
function wall(m, p, q, low, high, openings = [], deep = 0.3) {
  const du = q[0] - p[0], dv = q[1] - p[1], w = Math.hypot(du, dv)
  m.at(p[0], p[1], Math.atan2(-dv, du), () => {
    const rings = openings.map(([c, foot, wide, tall, arch]) => {
      const r = wide / 2
      return arch ? [[c - r, foot], [c + r, foot], ...round(c, foot + tall - r, r, 0, PI, 8)] : [[c - r, foot], [c + r, foot], [c + r, foot + tall], [c - r, foot + tall]]
    })
    m.set('ashlar', stone, 0.35)
    m.face([[0, low, 0], [w, low, 0], [w, high, 0], [0, high, 0]], { holes: rings.map((q2) => q2.map(([a, b]) => [a, b, 0])) })
    for (const ring of rings) {
      m.set('slab', light)
      for (let i = 0; i < ring.length; i++) {
        const [a, b] = ring[i], [c, d] = ring[(i + 1) % ring.length]
        m.face([[a, b, 0], [a, b, -deep], [c, d, -deep], [c, d, 0]], { shade: [1, 0.7, 0.7, 1] })
      }
      m.set('metal', 0x1b2127)
      m.face(ring.map(([a, b]) => [a, b, -deep]))
    }
  })
  return w
}
const roof = (m, ring, y, tint = colours.roof, kind = 'roof') => m.set(kind, tint).face(ring.map(([u, v]) => [u, y, v]))
const against = (ring) => ring.reduce((s, [a, b], i) => { const [c, d] = ring[(i + 1) % ring.length]; return s + a * d - c * b }, 0) < 0 ? ring : [...ring].reverse()

export function annexStones(m = new Mason()) {
  m.glow = () => 0.04
  wing(m)
  body(m)
  round_(m)
  garage(m)
  return m
}

// Fourteen bays: narrow pilasters, a round headed window in each and an open foot.
function wing(m) {
  const a = [20.8, -50.4], b = [54.7, -84.7], w = Math.hypot(b[0] - a[0], b[1] - a[1]), n = 14, step = w / n, top = roofs.wing
  const mid = (i) => (i + 0.5) * step
  wall(m, a, b, 2, top, Array.from({ length: n }, (_, i) => [[mid(i), 10.9, 1.25, 2.5, true], [mid(i), 7, 2.5, 2.3]]).flat(), 0.45)
  m.at(a[0], a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]), () => {
    m.set('slab', light)
    for (let i = 0; i <= n; i++) m.box(Math.max(0, i * step - 0.16), Math.min(w, i * step + 0.16), 6.8, 12.8, 0, 0.16, { skip: 'bu' })
    for (let i = 0; i < n; i++) {
      const out = round(mid(i), 12.75, 1.05, PI, 0, 10), into = round(mid(i), 12.75, 0.86, PI, 0, 10), face = Array(11).fill([0, 0, 1]), uv = (k) => out.map((_, j) => [j * 0.3, k])
      m.strip(out.map((p) => [...p, 0.12]).reverse(), into.map((p) => [...p, 0.12]).reverse(), face, face, uv(0.2), uv(0))
      const up = round(0, 0, 1, PI, 0, 10).map(([p, q]) => [p, q, 0])
      m.strip(out.map((p) => [...p, 0]).reverse(), out.map((p) => [...p, 0.12]).reverse(), [...up].reverse(), [...up].reverse(), uv(0), uv(0.1))
    }
  })
  m.set('slab', light)
  m.sweep([a, b], [[0, top - 0.35], [0.14, top - 0.3], [0.14, top], [-0.5, top]], { ends: false })
  wall(m, [6.4, -51.5], a, 4, top)
  wall(m, [32.7, -78.1], [6.4, -51.5], 4, top)
  roof(m, [[6.4, -51.5], [20.8, -50.4], [54.7, -84.7], [53, -88.5], [29.1, -91], [30.1, -84], [32.7, -78.1]], top - 0.05)
  // Air conditioners and a low wall on the roof.
  m.set('plaster', 0xa9abab)
  for (const [u, v, s] of [[30, -70, 1.1], [35, -77, 1.4], [40, -80, 1], [44, -82, 1.2]]) m.box(u - s, u + s, top, top + 0.9, v - 0.8, v + 0.8)
}

function body(m) {
  const top = roofs.body, { at, along: [a, b] } = annex, end = [75.6, -158.8]
  // The street side: small windows, tall ones between pilasters, arches, a glazed storey.
  const n = 15, w = Math.hypot(end[0] - at[0], end[1] - at[1]), from = 3.2, step = (w - from) / n, mid = (i) => from + (i + 0.5) * step
  wall(m, at, end, -2, top, Array.from({ length: n }, (_, i) => [[mid(i), 0.7, 1.1, 1.3], [mid(i), 3.3, 2.2, 2.8], [mid(i), 8.7, 1.7, 2.5, true], [mid(i), 14.7, 2.5, 3.2]]).flat(), 0.5)
  m.at(at[0], at[1], Math.atan2(-(end[1] - at[1]), end[0] - at[0]), () => {
    m.set('slab', light)
    for (let i = 0; i <= n; i++) m.box(from + i * step - 0.28, from + i * step + 0.28, -2, 9.6, 0, 0.35, { skip: 'bu' })
    m.box(from - 0.3, w + 0.2, 13.4, 14.1, 0, 0.5, { skip: 'bu' })
    m.box(from - 0.3, w + 0.2, 12.9, 13.4, 0, 0.22, { skip: 'bu' })
  })
  const rest = [end, [78, -158.2], [79.1, -162.7], [73.6, -164], [74.8, -169], [62.9, -171.8], [64.1, -176.1], [53.2, -179.2], [50.1, -168], [48.1, -168.5], [34.6, -111.4], [28.7, -113], [27, -108.8], [25.2, -100.8], [24.5, -96], [25, -92.6], [27, -91]]
  for (let i = 1; i < rest.length; i++) wall(m, rest[i - 1], rest[i], i < 6 ? -2 : 12, top)
  // The side towards the museum over the roof of the wing.
  const near = [53.4, -88.4], long = Math.hypot(near[0] - 27, near[1] + 91), slit = (c) => [c, 15.4, 0.75, 2.7]
  wall(m, [27, -91], near, 10, top, [2.2, 3.9, 5.6, 16.8, 17.9, 23, 24.1].map(slit))
  const ring = [[...near], at, ...rest]
  roof(m, against(ring), top - 0.05)
  m.set('slab', light)
  m.sweep([...[...rest].reverse().slice(0, 0), [27, -91], near], [[0, top - 0.4], [0.12, top - 0.35], [0.12, top + 0.12], [-0.4, top + 0.12], [-0.4, top - 0.1]], { ends: false })
  m.sweep([at, end], [[0, top - 0.5], [0.3, top - 0.4], [0.3, top + 0.12], [-0.4, top + 0.12], [-0.4, top - 0.1]], { ends: false })
  // Rooms for the stairs on the roof, skylights, long plates in the sun.
  m.set('ashlar', stone, 0.2)
  m.box(41, 51, top - 0.1, top + 2.2, -98, -92, { top: 'roof' })
  m.set('metal', 0x44545c)
  m.lathe(46, -95, [[1.9, top + 2.2], [0.03, top + 3.3]], 4)
  for (const [u, v] of [[36, -108], [36.6, -113], [47, -112], [47.6, -117]]) { m.set('plaster', 0x9b9d9d); m.box(u - 1.8, u + 1.8, top - 0.1, top + 0.6, v - 0.8, v + 0.8) }
}

// The round tower: a drum of glass behind columns, a balcony, a storey with wide windows
// and the thin ring of a roof that floats over it.
function round_(m) {
  const [u, v] = tower, top = roofs.body, half = { from: 2.9, turn: 3.6 }, sides = 30
  const ring = (profile, tint = light, kind = 'slab', n = sides) => { m.set(kind, tint); m.lathe(u, v, profile, n, half) }
  ring([[9, -2], [9, 5.9], [8.6, 5.9], [8.6, 5], [6.6, 5]], stone, 'ashlar')
  ring([[6.9, 5], [6.9, 14.1]], 0x20272d, 'metal')
  ring([[6.95, 9.2], [7.05, 9.2], [7.05, 9.45], [6.95, 9.45]], 0x6d7376, 'metal')
  ring([[7.2, 7], [8.7, 7], [8.7, 7.7], [8.4, 7.7], [8.4, 7.2], [6.9, 7.2]])
  ring([[6.8, 14.1], [9.05, 14.1], [9.05, 14.3], [9.15, 14.4], [9.15, 15.3], [9.05, 15.55], [8.85, 15.55], [8.85, 14.8], [7.9, 14.8]])
  ring([[7.7, 14.8], [7.7, 18.2]], 0x232a30, 'metal')
  ring([[7.95, 14.8], [7.95, 15.7], [7.7, 15.7]])
  ring([[7.7, 18.1], [8.05, 18.1], [8.05, 18.6], [8.35, 18.8], [8.35, 19.3], [8.6, 19.5], [8.6, top], [0, top]])
  const at = (k, n) => half.from - (half.turn * k) / n, count = 11
  for (let k = 0; k < count; k++) {
    const t = at(k + 0.4, count), x = u + Math.sin(t) * 8.05, z = v + Math.cos(t) * 8.05
    m.set('ashlar', light, 0.2)
    m.lathe(x, z, [[0.52, 0], [0.52, 14.1]], 10)
    m.lathe(u + Math.sin(t) * 7.75, v + Math.cos(t) * 7.75, [[0.36, 14.8], [0.36, 18.1]], 8)
    m.set('metal', 0xb3b8ba)
    m.pipe([[u + Math.sin(t) * 7.9, top - 0.1, v + Math.cos(t) * 7.9], [u + Math.sin(t) * 8.6, 20.75, v + Math.cos(t) * 8.6]], 0.09, 5)
  }
  ring([[7.6, 20.72], [9.6, 20.78], [9.7, 20.9], [9.6, 21.05], [7.5, 21], [7.6, 20.72]], 0xb9bdbf, 'metal')
  m.set('metal', 0x47616b)
  m.lathe(u, v, [[3.4, top], [0.05, top + 1.7]], 4)
}

function garage(m) {
  const ring = annex.garage, top = roofs.garage
  for (let i = 0; i < ring.length; i++) wall(m, ring[i], ring[(i + 1) % ring.length], -3, top, i === 0 ? [[5.6, 0.1, 2.2, 2.6, true]] : i === 1 ? [[21, 0, 2.6, 2.5], [25, 0, 2.6, 2.5]] : [])
  roof(m, against(ring), top - 0.12, 0x59692f, 'soil')
  m.set('slab', light)
  m.sweep(ring, [[0.08, top - 0.25], [0.08, top + 0.08], [-0.35, top + 0.08], [-0.35, top - 0.14]], { closed: true })
  m.set('ashlar', stone, 0.4)
  for (const [u, v] of [[38, -52], [41.5, -53.5]]) m.box(u - 1.3, u + 1.3, top - 0.1, top + 1.2, v - 0.9, v + 0.9, { top: 'slab' })
}
