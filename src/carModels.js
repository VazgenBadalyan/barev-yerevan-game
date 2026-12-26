// The modelled cars in public/models/fleet.glb (tools/cars.mjs) as bodies of the
// fleet: stretched to the numbers of carBodies.js, on wheels with real spokes. The
// code-made bodies of carShapes.js roll on the same wheels. Without the file, or
// far away, everything is made by code.
import * as T from 'three'
import { buildBody, buildWheels, kinds } from './carShapes.js'
import { nivaCar } from './carNiva.js'

const width = { position: 3, normal: 4, tint: 4, part: 4 }
// Reads one mesh of the file as plain lists of numbers.
function parts(models, name) {
  const node = models?.scene.getObjectByName(name),
    g = node?.geometry
  if (!g) return null
  const n = g.attributes.position.count,
    whole = (a, k, scale) => {
      const out = new Array(n * k)
      for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) out[i * k + q] = Math.round(a.getComponent(i, q) * scale)
      return out
    }
  const position = new Float32Array(n * 3)
  // Whole numbers in the file, 4096 to the metre.
  for (let i = 0; i < n; i++) for (let q = 0; q < 3; q++) position[i * 3 + q] = g.attributes.position.getComponent(i, q) / 4096
  return { n, position, normal: whole(g.attributes.normal, 3, 127), tint: whole(g.attributes._tint, 4, 255), part: whole(g.attributes._part, 4, 255), index: g.index.array, facts: node.userData }
}
const kept = new Map()
const read = (models, name) => {
  if (!kept.has(name)) kept.set(name, parts(models, name))
  return kept.get(name)
}

class Heap {
  constructor() {
    this.position = []
    this.normal = []
    this.tint = []
    this.part = []
    this.index = []
  }
  add(mesh, place, turn, { wheel = 0, dress } = {}) {
    const from = this.position.length / 3,
      p = [0, 0, 0]
    for (let i = 0; i < mesh.n; i++) {
      for (let q = 0; q < 3; q++) p[q] = mesh.position[i * 3 + q]
      place(p)
      this.position.push(p[0], p[1], p[2])
      for (let q = 0; q < 3; q++) p[q] = mesh.normal[i * 3 + q]
      turn(p)
      const l = 127 / (Math.hypot(...p) || 1)
      this.normal.push(Math.round(p[0] * l), Math.round(p[1] * l), Math.round(p[2] * l), 0)
      const t = i * 4
      let rgb = [mesh.tint[t], mesh.tint[t + 1], mesh.tint[t + 2]]
      if (dress && mesh.tint[t + 3] === kinds.metal) rgb = dress(rgb)
      this.tint.push(...rgb, mesh.tint[t + 3])
      this.part.push(mesh.part[t], mesh.part[t + 1], wheel, 0)
    }
    for (const i of mesh.index) this.index.push(from + i)
  }
  // Takes over what buildBody or buildWheels made.
  join(g) {
    const from = this.position.length / 3
    for (const name of Object.keys(width)) for (const v of g.attributes[name].array) this[name].push(v)
    for (const i of g.index.array) this.index.push(from + i)
    g.dispose()
  }
  done() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(this.position), 3))
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(this.normal), 4, true))
    g.setAttribute('tint', new T.BufferAttribute(new Uint8Array(this.tint), 4, true))
    g.setAttribute('part', new T.BufferAttribute(new Uint8Array(this.part), 4, true))
    g.setIndex(new T.BufferAttribute(new Uint16Array(this.index), 1))
    g.computeBoundingBox()
    g.computeBoundingSphere()
    return g
  }
}

// Bright trim becomes black on some cars, and dull on the working ones.
const dresses = {
  dark: ([r, g, b]) => (r > 200 ? [26, 27, 29] : [r, g, b]),
}
const same = () => {}

// The room for the shapes of all cars together: corners, and entries in the list of
// faces. Computers keep three levels of each car, phones only the two lighter ones.
export const room = { computer: [420000, 1300000], phone: [130000, 420000] }

export function carGeometry(b, level, models) {
  // Panel by panel up to where nobody can see that any more.
  if (b.panels && level < 2) return nivaCar(level)
  const body = b.model && read(models, `${b.model}-${level}`)
  const rims = level < 2 && (b.rims ?? b.model)
  const wheel = rims && read(models, `${rims}-wheel-${level}`)
  if (!body && !wheel) return buildBody(b, level)
  const heap = new Heap()
  if (body) {
    const { wide, rear, nose, high } = read(models, b.model + '-0').facts
    const x = b.wide / wide,
      y = b.high / high,
      z = b.long / (nose - rear),
      mid = (nose + rear) / 2
    heap.add(
      body,
      (p) => ((p[0] *= x), (p[1] *= y), (p[2] = (p[2] - mid) * z)),
      (n) => ((n[0] /= x), (n[1] /= y), (n[2] /= z)),
      { dress: dresses[b.dress] },
    )
  } else heap.join(buildBody(b, level, { wheels: false }))
  if (wheel) {
    let out = 0
    for (let i = 0; i < wheel.n; i++) out = Math.max(out, wheel.position[i * 3])
    const r = b.wheel
    for (const [k, z] of b.axles.entries())
      for (const side of [1, -1]) {
        // The wheels on the right are the same ones, turned round.
        const x = side * (b.wide / 2 - (b.inset ?? 0.035) - out * r)
        heap.add(
          wheel,
          (p) => ((p[0] = x + side * p[0] * r), (p[1] = r + p[1] * r), (p[2] = z + side * p[2] * r)),
          side > 0 ? same : (n) => ((n[0] = -n[0]), (n[2] = -n[2])),
          { wheel: 1 + k * 2 + (side > 0 ? 0 : 1) },
        )
      }
  } else heap.join(buildWheels(b, level))
  return heap.done()
}
