import * as T from 'three'
import { mesh, phone, planted, std, tree } from './engine.js'
import { handOver, smallNumbers } from './smallNumbers.js'
import { elevation } from './elevation.js'
import { at, bays, bins, cabinets, kiosk, pit, poplars, wallTrees } from './alphabetWallPlan.js'

// What stands around the wall of the letters: old trees with white feet, white poplars
// behind it, a square bed, two grey cabinets and the black kiosk at the upper end.
class Pieces {
  list = []
  add(geometry, color, matrix) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    g.applyMatrix4(matrix)
    const c = new T.Color(color)
    g.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: g.attributes.position.count }, () => [c.r, c.g, c.b]).flat(), 3))
    this.list.push(g)
  }
  // A box in a frame: metres along, up and before, turned like a bay of the wall.
  box(frame, u, y, d, w, h, deep, color) {
    this.add(new T.BoxGeometry(w, h, deep), color, frame.clone().multiply(new T.Matrix4().makeTranslation(u, y + h / 2, d)))
  }
  finish(name, material, parent, shadow) {
    const count = this.list.reduce((n, g) => n + g.attributes.position.count, 0)
    const g = new T.BufferGeometry()
    for (const [key, size] of [['position', 3], ['normal', 3], ['color', 3]]) {
      const all = new Float32Array(count * size)
      let n = 0
      for (const q of this.list) {
        all.set(q.attributes[key].array, n)
        n += q.attributes[key].array.length
      }
      g.setAttribute(key, new T.BufferAttribute(all, size))
    }
    g.computeBoundingSphere()
    if (phone) handOver(smallNumbers(g))
    const m = mesh(g, material, 0, 0, 0, shadow, parent)
    m.name = name
    return m
  }
}
const frameAt = ([x, z], y, [tx, tz], [ox, oz]) => new T.Matrix4().makeRotationY(-Math.atan2(tz, tx)).setPosition(x - ox, y, z - oz)

export function letterPlace(o) {
  const origin = bays[0].a
  const paint = new Pieces(), glass = new Pieces()
  for (const [x, z, h, kind, lime] of [...wallTrees, ...poplars]) {
    tree(x, elevation(x, z) - 0.05, z, h, kind, x * 7 + z, false)
    // The trunk is washed with lime up to the knee, like most street trees of the city.
    planted.at(-1).lime = lime
  }

  // The bed of the young plane: a kerb of grey stone, its corners cut in.
  {
    const q = bays.find((b) => b.letter?.hy === 'Խ')
    const f = frameAt(pit.at, elevation(...pit.at), q.t, origin)
    const r = pit.half
    for (const s of [-1, 1]) {
      paint.box(f, 0, -0.1, s * r, 2 * r - 0.5, 0.19, 0.12, 0x8d8b86)
      paint.box(f, s * r, -0.1, 0, 0.12, 0.19, 2 * r - 0.5, 0x8d8b86)
      for (const k of [-1, 1]) {
        paint.box(f, s * (r - 0.13), -0.1, k * (r - 0.31), 0.38, 0.19, 0.12, 0x86847f)
        paint.box(f, s * (r - 0.31), -0.1, k * (r - 0.13), 0.12, 0.19, 0.38, 0x908e89)
      }
    }
    paint.box(f, 0, -0.1, 0, 2 * r - 0.1, 0.125, 2 * r - 0.62, 0x5b4c3f)
    paint.box(f, 0, -0.1, 0, 2 * r - 0.62, 0.123, 2 * r - 0.1, 0x5b4c3f)
  }

  // Cabinets of the telephone company: a grey foot, a pale box, two doors, a small roof.
  for (const { q, u, d, w, h } of cabinets) {
    const p = at(q, u, d)
    const f = frameAt(p, elevation(...p), q.t, origin)
    paint.box(f, 0, -0.2, 0, w - 0.04, 0.36, 0.36, 0x77797a)
    paint.box(f, 0, 0.16, 0, w, h - 0.2, 0.4, 0xb9bfb8)
    paint.box(f, 0, h - 0.04, 0.01, w + 0.05, 0.045, 0.47, 0xaab0aa)
    paint.box(f, 0, 0.2, 0.2, 0.012, h - 0.28, 0.006, 0x5f6462)
    for (const s of [-1, 1]) {
      paint.box(f, (s * w) / 4, 0.23, 0.203, w / 2 - 0.05, h - 0.34, 0.012, 0xc2c8c1)
      for (let k = 0; k < 4; k++) paint.box(f, (s * w) / 4, h - 0.24 - k * 0.035, 0.212, w / 4, 0.012, 0.004, 0x6c716e)
    }
    paint.box(f, 0.05, 0.16 + h * 0.42, 0.215, 0.022, 0.13, 0.02, 0x3d4141)
  }

  // A round bin of black iron with a rim.
  for (const p of bins) {
    const y = elevation(...p)
    const put = (g, c, h) => paint.add(g, c, new T.Matrix4().makeTranslation(p[0] - origin[0], y + h, p[1] - origin[1]))
    put(new T.CylinderGeometry(0.24, 0.2, 0.56, 16, 1, true), 0x25282b, 0.36)
    put(new T.CylinderGeometry(0.225, 0.19, 0.56, 16, 1, true).scale(-1, 1, 1), 0x15171a, 0.36)
    for (const [r, h] of [[0.255, 0.64], [0.235, 0.42], [0.22, 0.1]]) put(new T.CylinderGeometry(r, r, 0.045, 16), h < 0.6 ? 0x1b1e21 : 0x2d3135, h)
    put(new T.CylinderGeometry(0.16, 0.2, 0.1, 12), 0x22252a, 0.02)
  }

  house(paint, glass, origin)
  paint.finish('around the letters', std(0xffffff, { vertexColors: true, roughness: 0.72, metalness: 0.08 }), o, true)
  glass.finish('black glass of the kiosk', std(0xffffff, { vertexColors: true, roughness: 0.1, metalness: 0.72 }), o, false)
}

// The kiosk: black glass between dark posts, three steps of a heavy dark cornice, and a
// foot of basalt with a step before it.
function house(paint, glass, origin) {
  const [a, b, c] = kiosk.pts
  const wide = Math.hypot(b[0] - a[0], b[1] - a[1]),
    long = Math.hypot(c[0] - b[0], c[1] - b[1])
  const middle = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]
  const heights = kiosk.pts.map((p) => elevation(...p))
  const y = Math.max(...heights) + 0.16,
    low = Math.min(...heights) - 0.4
  // "along" looks up the avenue, "before" to the street.
  const t = [(c[0] - b[0]) / long, (c[1] - b[1]) / long]
  const f = frameAt(middle, 0, t, origin)
  const L = long, W = wide
  paint.box(f, 0, low, 0, L + 0.5, y - low, W + 0.5, 0x6b6a68)
  paint.box(f, 0, low, 0.45, L + 0.4, y - 0.17 - low, W + 0.5, 0x7a7976)
  paint.box(f, 0, y, 0, L - 0.16, 0.28, W - 0.16, 0x323a44)
  const top = y + kiosk.h - 0.85
  glass.box(f, 0, y + 0.28, 0, L - 0.24, top - y - 0.28, W - 0.24, 0x3a4854)
  for (const s of [-1, 1]) {
    for (const u of [-L / 2 + 0.08, -L / 6, L / 6, L / 2 - 0.08]) paint.box(f, u, y, s * (W / 2 - 0.09), 0.09, top - y, 0.1, 0x38424f)
    for (const u of [0]) paint.box(f, s * (L / 2 - 0.09), y, u, 0.1, top - y, 0.08, 0x38424f)
    paint.box(f, 0, y + 1.02, s * (W / 2 - 0.1), L - 0.2, 0.06, 0.08, 0x323b46)
  }
  // Blinds and shelves behind the glass, seen faintly.
  for (const k of [-1, 0, 1]) glass.box(f, (k * L) / 3, y + 1.15, W / 2 - 0.105, L / 3 - 0.2, top - y - 1.3, 0.012, k ? 0x4a5661 : 0x56626c)
  for (const [k, out, h] of [[0, 0.06, 0.24], [1, 0.16, 0.12], [2, 0.3, 0.2], [3, 0.42, 0.1], [4, 0.36, 0.06]]) {
    const up = [0, 0.24, 0.36, 0.56, 0.66][k]
    paint.box(f, 0, top + up, 0, L + 2 * out, h, W + 2 * out, [0x2b3745, 0x3a4859, 0x2b3747, 0x455467, 0x363e48][k])
  }
}
