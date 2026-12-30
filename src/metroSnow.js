// Snow on a place that is a model and not ground: one thin sheet with uneven edges in one
// mesh. sheet.quad(...corners) with corners [x, y, z, how thick it lies from 0 to 1], and
// sheet.done(name) gives the mesh. Whoever draws it shows it in winter only.
import * as T from 'three'
import { mesh, std } from './engine.js'

let stuff
export function snowSheet(seed = 17) {
  const pos = [], col = [], index = []
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const quad = (...corners) => {
    const n = pos.length / 3
    for (const [x, y, z, a] of corners) {
      const c = 0.93 + chance() * 0.07
      pos.push(x, y, z)
      col.push(0.71 * c, 0.8 * c, 0.91 * c, a)
    }
    index.push(n, n + 1, n + 2)
    if (corners.length > 3) index.push(n, n + 2, n + 3)
  }
  const done = (name) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(col, 4))
    g.setIndex(index)
    g.computeVertexNormals()
    stuff ??= std(0xffffff, { vertexColors: true, transparent: true, depthWrite: false, roughness: 0.92, side: T.DoubleSide })
    const m = mesh(g, stuff, 0, 0, 0, false)
    m.name = name
    return m
  }
  return { quad, chance, done }
}
