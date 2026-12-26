import * as T from 'three'

// Several coloured pieces in one mesh, so that an old cannon is one draw call.
const c = new T.Color()
export function painted(geometry, tint) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry,
    n = g.attributes.position.count,
    col = new Float32Array(3 * n)
  c.set(tint)
  for (let i = 0; i < n; i++) c.toArray(col, 3 * i)
  g.setAttribute('color', new T.BufferAttribute(col, 3))
  return g
}
export function joined(parts) {
  const g = new T.BufferGeometry()
  for (const key of ['position', 'normal', 'color']) {
    const all = parts.map((p) => p.attributes[key].array),
      out = new Float32Array(all.reduce((s, a) => s + a.length, 0))
    let at = 0
    for (const a of all) {
      out.set(a, at)
      at += a.length
    }
    g.setAttribute(key, new T.BufferAttribute(out, 3))
  }
  g.computeBoundingSphere()
  return g
}
