// The trains that pass on the open line, light enough for the city: one shape for a car with
// a cab, one for a car without, one plain shape from far. Every car says for itself which
// paint it wears and which of its lamps burn. Sizes and paints: ideas of the real 81-717.
import * as T from 'three'
import { phone } from './engine.js'
import { carsOf, cover, farEnd, mouth, pitch, rail, sill, track } from './metroRailsPlan.js'
import { lineMaterial, liveries, made, Pile } from './metroRailsKit.js'

const { min, max, hypot, sin, abs } = Math
const { plain, ribbed, lit, lamp, glass } = made
// o: which paint of the train the face takes, see paints in metroRailsKit.js.
const body = { c: 0x808080, k: ribbed, o: 1, s: 0.1 }, door = { c: 0x808080, k: plain, o: 2 }, belt = { c: 0xffffff, k: plain, o: 3 }, second = { c: 0xffffff, k: plain, o: 4 }, edge = { c: 0xffffff, k: plain, o: 5 }, roof = { c: 0x808080, k: ribbed, o: 6, s: 0.5 }, frame = { c: 0xffffff, k: plain, o: 7 }
const rubber = { c: 0x17171a, k: plain }, pane = { c: 0x1b1f24, k: lit }, dim = { c: 0x14161b, k: glass }, alu = { c: 0xd9d7cd, k: plain }, iron = { c: 0x2b2622, k: plain }, rust = { c: 0x4a3a2f, k: plain }, black = { c: 0x17181b, k: plain }, apron = { c: 0x807f71, k: plain }
const half = 1.35, L = 18.8, doors = [-6.9, -2.3, 2.3, 6.9], wide = 1.38
// Half the width of the car at a height.
const width = (y) => (y < 0.15 ? 1.3 + ((y + 0.22) / 0.37) * 0.05 : y < 2 ? half : y < 2.12 ? half - (y - 2) * 0.25 : 1.32)

function side(p, s, cab) {
  // Seen from outside: z runs to the left on the right side of the car.
  const face = (z0, z1, y0, y1, look, out = 0) => {
    const a = s * (width(y0) + out), b = s * (width(y1) + out)
    if (s > 0) p.quad([a, y0, z1], [a, y0, z0], [b, y1, z0], [b, y1, z1], look)
    else p.quad([a, y0, z0], [a, y0, z1], [b, y1, z1], [b, y1, z0], look)
  }
  let from = -L / 2
  const window = (z, w) => {
    face(z - w / 2 - 0.05, z + w / 2 + 0.05, 0.99, 1.87, alu, 0.012)
    face(z - w / 2, z + w / 2, 1.03, 1.83, pane, 0.02)
    if (w > 1) face(z - w / 2, z + w / 2, 1.54, 1.57, alu, 0.026)
  }
  for (const z of [...doors, null]) {
    const to = z === null ? L / 2 : z - wide / 2
    face(from, to, -0.22, 0.15, body)
    face(from, to, 0.15, 0.39, belt)
    face(from, to, 0.39, 0.72, second)
    face(from, to, 0.72, 0.99, belt)
    face(from, to, 0.99, 1.97, body)
    if (to - from > 3) window((from + to) / 2, 1.62)
    if (z === null) break
    // Two leaves a little behind the skin, each with its tall window.
    face(z - wide / 2, z + wide / 2, -0.12, 1.92, door, -0.045)
    face(z - wide / 2, z + wide / 2, 1.92, 1.97, rubber, -0.01)
    face(z - wide / 2, z + wide / 2, -0.22, -0.1, iron, 0.03)
    for (const e of [-1, 1]) {
      face(z + e * 0.345 - 0.205, z + e * 0.345 + 0.205, 0.96, 1.83, rubber, -0.035)
      face(z + e * 0.345 - 0.165, z + e * 0.345 + 0.165, 1, 1.79, pane, -0.028)
      face(z + e * (wide / 2 - 0.015) - 0.02, z + e * (wide / 2 - 0.015) + 0.02, 0, 1.92, rubber, -0.02)
    }
    face(z - 0.018, z + 0.018, 0, 1.9, rubber, -0.03)
    from = z + wide / 2
  }
  face(-L / 2, L / 2, 1.97, 2.12, edge)
  for (const e of cab ? [1] : [-1, 1]) window(e * 8.42, 0.62)
  if (cab) {
    face(-9.12, -8.52, -0.1, 1.9, door, 0.01)
    face(-9, -8.64, 1, 1.8, rubber, 0.016)
    face(-8.97, -8.67, 1.03, 1.77, dim, 0.022)
  }
}
function top(p) {
  const line = [[1.32, 2.12], [1.24, 2.29], [0.98, 2.42], [0.5, 2.485], [0, 2.5]], all = [...line.map(([x, y]) => [-x, y]), ...line.slice(0, -1).reverse()]
  for (let i = 1; i < all.length; i++) {
    const [a, b] = [all[i - 1], all[i]]
    p.quad([a[0], a[1], L / 2], [b[0], b[1], L / 2], [b[0], b[1], -L / 2], [a[0], a[1], -L / 2], roof)
  }
  // Air scoops along both shoulders, open to one side.
  for (const s of [-1, 1])
    for (let i = 0; i < 13; i++) {
      const z = -8.1 + i * 1.35, x = s * 0.93
      p.quad([x - 0.17, 2.36, z + 0.45], [x + 0.17, 2.36, z + 0.45], [x + 0.17, 2.56, z - 0.45], [x - 0.17, 2.56, z - 0.45], roof)
      p.quad([x + 0.17, 2.34, z - 0.45], [x - 0.17, 2.34, z - 0.45], [x - 0.17, 2.56, z - 0.45], [x + 0.17, 2.56, z - 0.45], rubber)
      const out = s * 0.17 + x
      const f = [[out, 2.3, z + 0.45], [out, 2.3, z - 0.45], [out, 2.56, z - 0.45]]
      p.tri(...(s > 0 ? f : [f[1], f[0], f[2]]), roof)
    }
}
// Rows across an end of the car. way: −1 the front, 1 the back. z: how far out at a height.
function rows(p, way, list, z) {
  for (const [y0, y1, a0, a1, look, out = 0] of list) {
    const q = [[a0, y0], [a1, y0], [a1, y1], [a0, y1]].map(([a, y]) => {
      const w = y > 2.12 ? 1.32 - (y - 2.12) * 1.5 : width(y)
      return [a * w, y, way * (z(y, abs(a)) + out)]
    })
    p.quad(...(way > 0 ? q : [q[1], q[0], q[3], q[2]]), look)
  }
}
function back(p, way) {
  const z = () => L / 2
  rows(p, way, [[-0.22, 0.15, -1, 1, body], [0.15, 0.39, -1, 1, belt], [0.39, 0.72, -1, 1, second], [0.72, 0.99, -1, 1, belt], [0.99, 2.12, -1, 1, body], [2.12, 2.46, -1, 1, roof],
    [-0.1, 1.9, -0.24, 0.24, door, 0.02], [1, 1.8, -0.14, 0.14, dim, 0.03], [0.99, 1.86, -0.9, -0.36, rubber, 0.012], [0.99, 1.86, 0.36, 0.9, rubber, 0.012], [1.02, 1.82, -0.87, -0.39, pane, 0.02], [1.02, 1.82, 0.39, 0.87, pane, 0.02]], z)
}
function front(p) {
  // Nearly flat, a little round to both sides, leaning back above the ledge.
  const z = (y, a) => L / 2 + 0.16 - 0.14 * a * a - max(0, y - 0.87) * 0.12, n = 4
  const cols = (y0, y1, a0, a1, look, out) => Array.from({ length: n }, (_, i) => [y0, y1, a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n, look, out])
  const post = 0.83
  rows(p, -1, [
    ...cols(-0.35, 0.06, -0.98, -0.34, apron), ...cols(-0.35, 0.06, 0.34, 0.98, apron), ...cols(-0.1, 0.06, -0.34, 0.34, apron),
    ...cols(0.06, 0.47, -1, 1, belt), ...cols(0.47, 0.72, -post, post, black), ...cols(0.72, 1.94, -post, post, dim), ...cols(1.94, 2.28, -post, post, { ...dim, c: 0x0c0d10 }), ...cols(2.28, 2.5, -1, 1, roof),
    ...cols(0.47, 2.28, -1, -post, frame), ...cols(0.47, 2.28, post, 1, frame),
    [0.4, 0.47, -0.95, 0.95, second, 0.01],
  ], z)
  // The ledge below the glass, the lamps, the red ones of the last car inside the sign.
  p.box(0, 0.78, -L / 2 - 0.13, 2.28, 0.19, 0.22, black)
  for (const s of [-1, 1]) {
    for (const x of [0.78, 0.97]) p.quad([s * x + 0.075, 0.5, -L / 2 - 0.13], [s * x - 0.075, 0.5, -L / 2 - 0.13], [s * x - 0.075, 0.65, -L / 2 - 0.13], [s * x + 0.075, 0.65, -L / 2 - 0.13], { c: 0xffefcf, k: lamp, o: 9 })
    p.disc(s * 0.98, 2.1, -L / 2 - 0.02, 0.075, { c: 0xff2a1a, k: lamp, o: 8 }, { way: -1, n: 8 })
    const w = [[s * 1.02, 0.4, -L / 2 - 0.05], [s * 0.1, 0.1, -L / 2 - 0.18], [s * 0.1, 0.17, -L / 2 - 0.18], [s * 0.75, 0.42, -L / 2 - 0.1]]
    p.quad(...(s > 0 ? w : w.reverse()), second)
    p.box(s * 1.42, 1.58, -L / 2 - 0.12, 0.1, 0.5, 0.17, rubber, { skip: '' })
    p.rod([s * 1.2, 2.18, -L / 2 + 0.08], [s * 1.42, 1.8, -L / 2 - 0.12], 0.02, rubber, 3)
  }
  p.rod([0.05, 0.95, -L / 2 - 0.19], [0.62, 1.62, -L / 2 - 0.09], 0.014, rubber, 3)
  // Two white figures in the corner of the glass: the number of the round.
  for (const x of [-0.62, -0.79]) for (const [a, b, w, h] of [[0, 1, 0.11, 0.022], [0, -1, 0.11, 0.022], [1, 0.5, 0.022, 0.1], [-1, 0.5, 0.022, 0.1], [1, -0.5, 0.022, 0.1], [-1, -0.5, 0.022, 0.1]].slice(0, x > -0.7 ? 6 : 5)) p.box(x + a * 0.055, 1.07 + b * 0.11, -L / 2 - 0.115, w, h, 0.006, { c: 0xe8f4ff, k: lamp }, { skip: 'btlrf' })
}
function under(p) {
  p.box(0, -0.26, 0, 2.5, 0.12, L - 0.5, iron, { skip: 't' })
  for (const [x, z, w, h, d] of [[-0.75, -2.6, 0.8, 0.5, 1.7], [0.72, -2.2, 0.85, 0.42, 2.3], [-0.72, 0.4, 0.85, 0.56, 2.1], [0.78, 1.2, 0.7, 0.5, 1.6], [-0.7, 3.1, 0.9, 0.4, 1.3], [0.74, 3.4, 0.8, 0.52, 1.5]]) p.box(x, -0.3 - h / 2, z, w, h, d, luckOf(z) ? iron : rust, { skip: 't' })
  for (const b of [-6.3, 6.3]) {
    p.box(0, -0.62, b, 2.1, 0.2, 0.5, iron, { skip: '' })
    for (const s of [-1, 1]) {
      p.box(s * 1.02, -0.62, b, 0.16, 0.22, 2.9, rust, { skip: '' })
      p.box(s * 1.24, -0.86, b, 0.12, 0.09, 2.2, { c: 0x6b5334, k: plain }, { skip: '' })
      for (const e of [-1.05, 1.05]) {
        p.disc(s * 0.82, sillWheel, b + e, 0.39, { c: 0x4e463f, k: plain }, { axis: 'x', way: s, n: 12 })
        p.disc(s * 0.835, sillWheel, b + e, 0.17, rust, { axis: 'x', way: s, n: 8 })
        p.box(s * 1.0, -0.72, b + e, 0.24, 0.26, 0.3, iron, { skip: '' })
      }
    }
  }
  for (const s of [-1, 1]) p.rod([0, -0.34, s * (L / 2 - 0.3)], [0, -0.34, s * (L / 2 + 0.2)], 0.12, rust, 6)
}
const sillWheel = 0.39 - sill
const luckOf = (z) => sin(z * 41) > 0
function car(cab) {
  const p = new Pile()
  side(p, -1, cab)
  side(p, 1, cab)
  top(p)
  if (cab) front(p)
  else back(p, -1)
  back(p, 1)
  under(p)
  return p.done()
}
// From far a car is its colours and a lit band.
function block() {
  const p = new Pile(), band = (y0, y1, look) => p.box(0, (y0 + y1) / 2, 0, 2 * half, y1 - y0, L, look, { skip: 'tb' })
  band(-1, -0.22, iron)
  band(-0.22, 0.15, body)
  band(0.15, 0.39, belt)
  band(0.39, 0.72, second)
  band(0.72, 0.99, belt)
  band(0.99, 1.83, pane)
  band(1.83, 2.12, body)
  p.quad([-half, 2.12, L / 2], [0, 2.5, L / 2], [0, 2.5, -L / 2], [-half, 2.12, -L / 2], roof)
  p.quad([0, 2.5, L / 2], [half, 2.12, L / 2], [half, 2.12, -L / 2], [0, 2.5, -L / 2], roof)
  for (const z of doors) for (const s of [-1, 1]) {
    const x = s * (half + 0.03), a = z + (s * wide) / 2, b = z - (s * wide) / 2
    p.quad([x, -0.1, a], [x, -0.1, b], [x, 1.92, b], [x, 1.92, a], door)
  }
  return p.done()
}

const room = 9 // cars of one kind that can be in the picture at once
export function trainFleet(group) {
  const kinds = [], m = new T.Matrix4(), at = new T.Vector3(), up = new T.Vector3(0, 1, 0), ax = new T.Vector3(), ay = new T.Vector3(), az = new T.Vector3()
  let made_ = false
  function make() {
    made_ = true
    const material = lineMaterial(true)
    for (const g of [car(true), car(false), block()]) {
      const o = new T.InstancedMesh(g, material, room), look = new T.InstancedBufferAttribute(new Float32Array(room * 4), 4)
      g.setAttribute('car', look)
      look.setUsage(T.DynamicDrawUsage)
      o.instanceMatrix.setUsage(T.DynamicDrawUsage)
      o.frustumCulled = false
      o.receiveShadow = true
      o.count = 0
      o.visible = false
      group.add(o)
      kinds.push({ o, look })
    }
    kinds[0].o.castShadow = kinds[1].o.castShadow = !phone
  }
  const sharp = phone ? 65 : 135
  return {
    get triangles() { return kinds.map(({ o }) => o.geometry.index.count / 3) },
    kinds,
    update(trains, p, t) {
      if (!trains.length && !made_) return
      if (!made_) make()
      for (const k of kinds) k.n = 0
      for (const q of trains) {
        const s = q.dir > 0 ? -1 : 1, n = carsOf[q.look], paint = liveries.indexOf(q.look)
        for (let i = 0; i < n; i++) {
          const z = q.z + q.dir * ((n - 1) / 2 - i) * pitch
          // Under the ground nobody sees it.
          if (z < mouth - 36 || z > farEnd + 24 || (z > cover.from + 9.7 && z < cover.to - 9.7)) continue
          const back = i === n - 1 && n > 1, a = z - 6.3, b = z + 6.3
          const near = hypot(track(z, s) - p.x, z - p.z) < sharp, kind = kinds[!near ? 2 : i === 0 || back ? 0 : 1]
          if (kind.n >= room) continue
          // From one bogie to the other; the cab looks ahead, that of the last car back.
          const way = q.dir * (back ? -1 : 1)
          az.set(track(b, s) - track(a, s), rail(b) - rail(a), b - a).normalize().multiplyScalar(-way)
          ax.crossVectors(up, az).normalize()
          // It rocks a little on the joints of the rails.
          ax.y += 0.006 * min(1, q.v / 9) * sin(t * 3.1 + i * 1.7 + q.n)
          ay.crossVectors(az, ax).normalize()
          m.makeBasis(ax.normalize(), ay, az)
          at.set((track(a, s) + track(b, s)) / 2, (rail(a) + rail(b)) / 2 + sill, z)
          m.setPosition(at)
          kind.o.setMatrixAt(kind.n, m)
          kind.look.setXYZW(kind.n, paint, 1, i === 0 ? 1 : 0, back ? 1 : 0)
          kind.n++
        }
      }
      for (const k of kinds) {
        k.o.count = k.n
        k.o.visible = k.n > 0
        if (k.n) k.o.instanceMatrix.needsUpdate = k.look.needsUpdate = true
      }
    },
  }
}
