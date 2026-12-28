import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { paint, std } from './engine.js'

// How a car is dressed for a wedding in Armenia: ribbons over the bonnet, flowers and two
// gold rings on it, bows on the door handles, and the names of the couple at the back.
// The measures are those of the off-roader (gclass in carBodies.js): +Z is its nose, +X its
// left side. One drawing for all of it and one for the names.
const satin = 0xfffaf2, gold = 0xe2b13c
const bonnet = [[1.0, 1.27], [1.2, 1.25], [1.6, 1.235], [1.8, 1.23], [2.0, 1.215], [2.16, 1.165], [2.215, 1.09], [2.235, 0.98], [2.235, 0.84]]

export function weddingDecor() {
  const parts = []
  const put = (g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const flat = g.index ? g.toNonIndexed() : g
    flat.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)))
    flat.deleteAttribute('uv')
    const c = new T.Color(color), n = flat.attributes.position.count, tones = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(tones, i * 3)
    flat.setAttribute('color', new T.BufferAttribute(tones, 3))
    parts.push(flat)
  }
  // A band along these places. across: where its width points to.
  function ribbon(points, across, wide, color = satin) {
    const position = [], index = []
    for (const [i, p] of points.entries()) {
      const [a, b, c] = across
      position.push(p[0] - a * wide / 2, p[1] - b * wide / 2, p[2] - c * wide / 2, p[0] + a * wide / 2, p[1] + b * wide / 2, p[2] + c * wide / 2)
      if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((position.length / 3) * 2), 2))
    g.setIndex(index)
    g.computeVertexNormals()
    put(g, color)
  }
  // Two loops, a knot and two tails that hang down. It looks to +Z before it is turned.
  function bow(x, y, z, size, turn, color = satin) {
    const c = Math.cos(turn), s = Math.sin(turn)
    const at = (u, v, w) => [x + u * c + w * s, y + v, z - u * s + w * c]
    for (const k of [-1, 1]) {
      const loop = new T.TorusGeometry(0.42 * size, 0.13 * size, 5, 12).scale(1, 0.62, 0.7)
      put(loop, color, ...at(k * 0.44 * size, 0.06 * size, 0.1 * size), 0, turn, k * 0.35)
      const tail = [0, 0.4, 0.8, 1.2].map((d) => at(k * (0.08 + d * 0.3) * size, -d * size, (0.08 + 0.05 * Math.sin(d * 5)) * size))
      ribbon(tail, [c, 0, -s], 0.26 * size, color)
    }
    put(new T.SphereGeometry(0.17 * size, 8, 6), color, ...at(0, 0.03 * size, 0.14 * size))
  }

  // From both corners of the windscreen to the middle of the grille, and down over it.
  for (const k of [-1, 1])
    ribbon(bonnet.map(([z, y]) => [k * 0.74 * Math.max(0, 1 - (z - 1) / 1.15), y + 0.014, z + (z > 2.2 ? 0.012 : 0)]), [1, 0, 0], 0.11)
  bow(0, 1.1, 2.25, 0.2, 0)
  // Along the sides under the windows, with a bow on each door handle.
  for (const k of [-1, 1]) {
    ribbon([[k * 0.91, 1.17, 0.98], [k * 0.91, 1.15, 0.2], [k * 0.91, 1.15, -0.8], [k * 0.91, 1.17, -2.15]], [0, 1, 0], 0.05)
    for (const z of [-0.12, -1.02]) bow(k * 0.915, 1.13, z, 0.13, (k * Math.PI) / 2)
  }
  // The bouquet: a frill of tulle, leaves, and white and red roses in a dome.
  put(new T.ConeGeometry(0.36, 0.1, 18, 1, true), 0xffffff, 0, 1.275, 1.7, Math.PI)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    put(new T.ConeGeometry(0.055, 0.2, 4).scale(1, 1, 0.3), i % 2 ? 0x3f6b35 : 0x557f43, 0.27 * Math.cos(a), 1.3, 1.7 + 0.27 * Math.sin(a), Math.PI / 2.4, Math.PI / 2 - a, 0)
  }
  for (const [ring, n, r, y] of [[0, 1, 0, 1.45], [1, 6, 0.115, 1.42], [2, 11, 0.225, 1.35]])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.4, red = (i + ring) % 3 === 0
      const x = r * Math.cos(a), z = 1.7 + r * Math.sin(a)
      put(new T.IcosahedronGeometry(0.066, 1), red ? 0xb3122e : 0xfff3ea, x, y, z, i, ring, 0)
      put(new T.TorusGeometry(0.036, 0.017, 4, 8), red ? 0x8d0c22 : 0xf3dccb, x, y + 0.05, z, Math.PI / 2, 0, 0)
    }
  // Two rings, one through the other.
  for (const k of [-1, 1]) put(new T.TorusGeometry(0.15, 0.017, 8, 30), gold, k * 0.095, 1.42, 1.24, -0.18, k * 0.42, 0)
  bow(0, 1.27, 1.25, 0.11, 0)

  const group = new T.Group()
  group.name = 'Wedding decor'
  const dress = new T.Mesh(mergeGeometries(parts), std(0xffffff, { vertexColors: true, roughness: 0.42, side: T.DoubleSide }))
  dress.castShadow = dress.receiveShadow = true
  for (const g of parts) g.dispose()
  // On the cover of the spare wheel.
  const names = paint(256, 256, (c) => {
    c.fillStyle = '#fffaf2'
    c.beginPath()
    c.arc(128, 128, 126, 0, Math.PI * 2)
    c.fill()
    c.lineWidth = 7
    c.strokeStyle = '#d9a93a'
    c.beginPath()
    c.arc(128, 128, 113, 0, Math.PI * 2)
    c.stroke()
    c.fillStyle = '#b3122e'
    c.beginPath()
    c.moveTo(128, 158)
    c.bezierCurveTo(70, 118, 92, 84, 128, 110)
    c.bezierCurveTo(164, 84, 186, 118, 128, 158)
    c.fill()
    c.fillStyle = '#3a2a24'
    c.textAlign = 'center'
    c.font = 'italic 700 46px "Noto Sans Armenian", sans-serif'
    c.fillText('Անի', 128, 82)
    c.fillText('Նարեկ', 128, 204)
  })
  const cover = new T.Mesh(new T.CircleGeometry(0.31, 28), std(0xffffff, { map: names, roughness: 0.55, transparent: true }))
  cover.position.set(-0.07, 1.0, -2.565)
  cover.rotation.y = Math.PI
  group.add(dress, cover)
  return group
}
