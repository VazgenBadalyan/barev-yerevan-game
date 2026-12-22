import * as T from 'three'
import { screenBays } from './paronyanPlan.js'

// Folded precast sections. Turn every second unit upside down. Its
// flared foot fills the gap left by the one resting on a narrow base.
export function screenGeometry(level) {
  const pts = [],
    rgb = []
  const colour = new T.Color()
  function face(a, b, c, d, hex, tone) {
    pts.push(...a, ...b, ...c, ...a, ...c, ...d)
    colour.set(hex).multiplyScalar(tone)
    for (let i = 0; i < 6; i++) rgb.push(colour.r, colour.g, colour.b)
  }
  const ribs = [
    [0, 0.12, 0.052],
    [0.038, 0.185, 0.083],
    [0.12, 0.23, 0.13],
    [0.73, 0.74, 0.6],
    [0.81, 0.81, 0.606],
    [0.921, 0.82, 0.531],
    [0.973, 0.778, 0.473],
    [1, 0.604, 0.305],
  ]
  for (const [i, bay] of screenBays(level).entries()) {
    const { x, w, y } = bay
    const tone = 0.93 + 0.032 * (i % 4)
    for (const [z, otherZ, tint] of [
      [0.23, -0.23, 0xaa9280],
      [-0.23, 0.23, 0x897565],
    ]) {
      const side = x - (z > 0 ? w : -w)
      face([x - w, y - 0.51, z], [x + w, y - 0.51, z], [x + w, y + 0.21, z], [x - w, y + 0.21, z], tint, 1)
      face(
        [side, y - 0.51, z],
        [side, y - 0.51, otherZ],
        [side, y + 0.21, otherZ],
        [side, y + 0.21, z],
        tint,
        0.9,
      )
    }
    face(
      [x - w, y + 0.21, -0.23],
      [x + w, y + 0.21, -0.23],
      [x + w, y + 0.21, 0.23],
      [x - w, y + 0.21, 0.23],
      0xbab19c,
      1,
    )
    for (const flip of [false, true]) {
      if (flip && i === 49) continue
      const xx = x + (flip ? w : 0)
      const ring = ([t, a, b]) => {
        const yy = y + 0.21 + (flip ? 1 - t : t) * 2.23
        const p = (u, d) => [xx + u, yy, d]
        return [
          p(-a, 0.152),
          p(-b, -0.07),
          p(b, -0.07),
          p(a, 0.152),
          p(a, -0.04),
          p(b, -0.21),
          p(-b, -0.21),
          p(-a, -0.04),
        ]
      }
      let prev = ring(ribs[0])
      for (let j = 1; j < ribs.length; j++) {
        const next = ring(ribs[j])
        for (let k = 0; k < prev.length; k++) {
          const l = (k + 1) % prev.length
          if ((k !== 1 && k !== 5) || j === 1 || j === 6 || j === 7)
            face(
              prev[k],
              prev[l],
              next[l],
              next[k],
              k === 3 || k === 7 ? 0xffebae : k < 3 ? 0xcfa349 : 0xc6a055,
              tone,
            )
        }
        // Return the lip into the recess, including the underside.
        if (j === 1 || j === 5) {
          face(next[1], next[2], next[5], next[6], 0x927642, tone)
        }
        for (const k of [1, 2])
          if (j >= 2 && j <= 5) face(prev[k], next[k], next[7 - k], prev[7 - k], 0xbda168, tone)
        if (j === 1 || j === ribs.length - 1) {
          const a = j === 1 ? prev : next
          for (const k of [0, 1, 2]) face(a[k], a[k + 1], a[6 - k], a[7 - k], 0xf4d58d, tone)
        }
        prev = next
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  return g
}
