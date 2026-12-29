import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Many small parts in one drawing, each with its own colour in its corners.
export function painted() {
  const parts = []
  return {
    put(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
      const flat = g.index ? g.toNonIndexed() : g
      flat.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)))
      flat.deleteAttribute('uv')
      const c = new T.Color(color), n = flat.attributes.position.count, tones = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) c.toArray(tones, i * 3)
      flat.setAttribute('color', new T.BufferAttribute(tones, 3))
      parts.push(flat)
    },
    done() {
      const all = mergeGeometries(parts)
      for (const g of parts) g.dispose()
      return all
    },
  }
}
