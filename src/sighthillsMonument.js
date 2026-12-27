import * as T from 'three'
import { mat, mesh, paint, PI, std } from './engine.js'
import { hill } from './sites.js'
import { deckHeight as H, shaft } from './monumentWalk.js'
import { monumentStone, pedestal, stele } from './sighthillsMonumentPlan.js'
import { stoneMesh } from './sighthillsStone.js'

// The reliefs of the plinth, drawn after photographs of the real ones: trees
// of life with rosettes in sunk fields, and a row of half suns at the foot.
function carvings() {
  const w = 1024,
    h = 512
  return paint(w, h, (g) => {
    g.clearRect(0, 0, w, h)
    g.lineCap = 'round'
    // Everything is drawn three times: shadow above left, light below right, stone between.
    const cut = (draw) => {
      for (const [dx, dy, tint] of [[-1.7, -1.7, 'rgba(24,24,30,.62)'], [1.5, 1.6, 'rgba(236,236,244,.55)'], [0, 0, 'rgba(136,134,142,.96)']]) {
        g.save()
        g.translate(dx, dy)
        g.strokeStyle = g.fillStyle = tint
        draw()
        g.restore()
      }
    }
    const rosette = (x, y, r, n = 10) =>
      cut(() => {
        g.lineWidth = r * 0.3
        g.beginPath()
        for (let i = 0; i < n; i++) {
          const a = (i * 2 * PI) / n
          g.moveTo(x + r * 0.3 * Math.cos(a), y + r * 0.3 * Math.sin(a))
          g.lineTo(x + r * Math.cos(a), y + r * Math.sin(a))
        }
        g.stroke()
      })
    // Leaves rise from the foot in nested bows and carry flowers.
    const life = (x, foot, s, heads, field) => {
      if (field) {
        g.fillStyle = 'rgba(66,65,72,.55)'
        const l = x - 0.62 * s,
          t = foot - 2.0 * s
        g.beginPath()
        g.moveTo(l, foot - 0.3 * s)
        g.lineTo(l, t)
        g.arc(x - 0.31 * s, t, 0.31 * s, PI, 0)
        g.arc(x + 0.31 * s, t, 0.31 * s, PI, 0)
        g.lineTo(x + 0.62 * s, foot - 0.3 * s)
        g.quadraticCurveTo(x + 0.5 * s, foot + 0.1 * s, x, foot + 0.14 * s)
        g.quadraticCurveTo(x - 0.5 * s, foot + 0.1 * s, l, foot - 0.3 * s)
        g.fill()
      }
      cut(() => {
        g.lineWidth = Math.max(2, 0.05 * s)
        g.beginPath()
        g.moveTo(x, foot)
        g.lineTo(x, foot - 1.75 * s)
        for (const k of [-1, 1])
          for (let i = 1; i <= 5; i++) {
            const u = i * 0.1 * s * k
            g.moveTo(x, foot - 0.02 * s)
            g.bezierCurveTo(x + u, foot - 0.05 * s, x + u, foot - 0.4 * s, x + u * 0.92, foot - (1.25 - 0.13 * i) * s)
          }
        g.stroke()
      })
      for (const [dx, dy, r] of heads) rosette(x + dx * s, foot - dy * s, r * s)
      rosette(x, foot + 0.02 * s, 0.1 * s, 8)
    }
    const three = [[-0.31, 1.95, 0.24], [0.31, 1.95, 0.24], [0, 2.2, 0.16]],
      one = [[0, 1.9, 0.26]]
    life(128, 262, 58, one, true)
    life(384, 318, 88, three, true)
    life(384 - 78, 372, 22, one)
    life(384 + 78, 372, 22, one)
    life(640, 330, 94, three, true)
    life(896, 270, 62, one, true)
    life(640, 74, 24, one)
    life(850, 376, 34, one)
    life(942, 376, 34, one)
    life(100, 372, 30, one)
    life(168, 372, 30, one)
    // Joints of the slabs.
    g.fillStyle = 'rgba(40,40,46,.55)'
    for (const x of [256, 512, 768]) g.fillRect(x - 1, 0, 2, h)
    for (const [x, y] of [[0, 118], [256, 96], [512, 186], [768, 130], [0, 300], [768, 292]]) g.fillRect(x, y, 256, 2)
    g.fillRect(0, 392, w, 2)
    // Half suns under round arches.
    for (let i = 0; i < 4; i++) {
      const x = 128 + i * 256,
        y = 508
      cut(() => {
        g.lineWidth = 7
        g.beginPath()
        g.arc(x, y, 104, PI, 0)
        g.stroke()
        g.lineWidth = 5
        g.setLineDash([5, 8])
        g.beginPath()
        g.arc(x, y, 92, PI, 0)
        g.stroke()
        g.setLineDash([])
      })
      cut(() => {
        g.lineWidth = 5
        g.beginPath()
        for (let k = 0; k <= 10; k++) {
          const a = PI * (0.08 + 0.084 * k)
          g.moveTo(x + 14 * Math.cos(a), y - 66 + 14 * Math.sin(a))
          g.lineTo(x + 50 * Math.cos(a), y - 66 + 50 * Math.sin(a))
        }
        g.stroke()
      })
      rosette(x, y - 66, 13, 8)
    }
    // The band under the cornice.
    g.fillStyle = 'rgba(48,47,54,.5)'
    g.fillRect(0, 0, w, 4)
    g.fillRect(0, 34, w, 2)
  })
}
function reliefs(place) {
  const { half, high } = pedestal,
    pos = [],
    uv = [],
    d = half + 0.012
  for (let k = 0; k < 4; k++) {
    const turn = (u, y) => [...[[u, y, d], [d, y, -u], [-u, y, -d], [-d, y, u]][k]]
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
      pos.push(...turn((u - 0.5) * 2 * half, H + 0.47 + v * (high - 0.48)))
      uv.push(u, v)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  const m = std(0xb4b2b6, { map: carvings(), transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 })
  const o = place(mesh(g, m, 0, 0, 0, false))
  o.name = 'Trees of life'
  o.userData.range = 160
}
// A leaf of gilded metal between the wings of the capital.
function leaf(place) {
  const g = new T.OctahedronGeometry(1, 2),
    p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i),
      w = 0.66 * (1 - 0.35 * y)
    p.setXYZ(i, p.getX(i) * w + 0.12 * y * y, y * 2.9, p.getZ(i) * 0.7 * w)
  }
  g.computeVertexNormals()
  const o = place(mesh(g, mat.gold, 0, 0, 0, true))
  o.position.y = H + stele.top + 2.6
  o.name = 'Golden leaf'
}
export function monument() {
  const p = hill.local(shaft.x - 6000, shaft.z + 3000)
  const place = (o) => {
    o.position.set(p.x, 0, p.z)
    o.rotation.y = hill.angle
    return o
  }
  place(stoneMesh(monumentStone(), 'Monument above the Cascade'))
  reliefs(place)
  leaf(place)
}
