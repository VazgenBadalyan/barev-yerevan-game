import * as T from 'three'
import { mat, mesh, paint, std, tree } from './engine.js'
import { winter } from './season.js'
import { elevation } from './elevation.js'
import { lawnGreen } from './cascadeGarden.js'
import { bushes, court, kerb, laneLevel, level, stage, stageEdge, streetLevel as low } from './matenadaranPlan.js'

// What is green before the Matenadaran.

// Lawn on the two beds beside the stage: a patch of grass that leans against the wall.
function lawns() {
  const turf = mat.grass.clone()
  turf.color.multiply(lawnGreen)
  turf.onBeforeCompile = mat.grass.onBeforeCompile
  const position = [], index = [], uv = []
  for (const s of [-1, 1]) {
    const first = position.length / 3, n = 8, m = 5
    for (let i = 0; i <= n; i++) {
      const v = 15.62 + (4.75 * i) / n, far = kerb.reduce((u, [a, b], k) => (k && v >= kerb[k - 1][1] ? kerb[k - 1][0] + ((a - kerb[k - 1][0]) * Math.min(1, (v - kerb[k - 1][1]) / (b - kerb[k - 1][1]))) : u), kerb[0][0]) - 0.1, near = Math.min(far, stageEdge(v) + 0.02)
      for (let j = 0; j <= m; j++) {
        const u = near + ((far - near) * j) / m, bank_ = 0.1 * Math.sin((Math.PI * j) / m)
        position.push(s * u, Math.max(laneLevel(u, v) + 0.14, low + stage.rise - 0.02) + bank_, v)
        uv.push((s * u) / 3, v / 3)
        if (i && j) { const d = first + i * (m + 1) + j, q = [d - m - 2, d - 1, d, d - m - 2, d, d - m - 1]; index.push(...(s > 0 ? q : [...q].reverse())) }
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  mesh(g, turf, 0, 0, 0, false).name = 'Lawn beside Mashtots'
}

// The spreading junipers before the right lane: sprays of needles that lean outwards, all
// bushes in one mesh. A dark heart keeps them closed.
function spray() {
  return paint(256, 256, (c, w, h) => {
    let seed = 77
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    c.lineCap = 'round'
    const twig = (x, y, turn, long, deep) => {
      const u = x + Math.sin(turn) * long, v = y - Math.cos(turn) * long
      c.strokeStyle = deep ? '#3c3a24' : ['#3f5a2c', '#4d6b33', '#5b7a3a', '#35502a', '#6d8a45'][Math.floor(rnd() * 5)]
      c.lineWidth = deep ? 1.2 + deep : 3.4
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo((x + u) / 2 + 3 * (rnd() - 0.5), (y + v) / 2, u, v)
      c.stroke()
      if (!deep) return
      const n = deep > 1 ? 8 : 9
      for (let i = 0; i < n; i++) {
        const t = 0.18 + (0.86 * i) / n, side = i % 2 ? 1 : -1
        twig(x + (u - x) * t, y + (v - y) * t, turn + side * (0.35 + 0.35 * rnd()), long * (deep > 1 ? 0.46 : 0.34) * (1.15 - 0.5 * t) * (0.8 + 0.4 * rnd()), deep - 1)
      }
    }
    for (let i = 0; i < 11; i++) { const t = (i / 10 - 0.5) * 1.25; twig(w / 2 + t * 46, h - 3, t * 0.95, h * (0.93 - 0.3 * Math.abs(t)) * (0.62 + 0.14 * rnd()), 2) }
  })
}
function junipers() {
  const map = spray(), needles = std(0xffffff, { map, side: T.DoubleSide, alphaTest: 0.42, roughness: 1, vertexColors: true })
  needles.onBeforeCompile = (s) => {
    s.uniforms.winter = winter
    s.fragmentShader = 'uniform float winter;\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.79,.88),winter*.62*smoothstep(.62,1.05,vColor.r));')
      // The needles are lit like the round bush, not like the flat card.
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;')
  }
  const position = [], normal = [], uv = [], color = [], index = []
  bushes.forEach(([u, v, r, h], b) => {
    const noise = (k) => { const s = Math.sin(b * 37.7 + k * 12.9) * 43758.5; return s - Math.floor(s) }
    const base = level(u, v) + 0.06
    for (let k = 0; k < 34; k++) {
      // Rings of cards: the outer ones lean far out, the inner ones stand up.
      const ring = k < 14 ? 0 : k < 26 ? 1 : 2, turn = k * 2.399 + noise(k), lean = [0.95, 0.52, 0.12][ring] + 0.2 * (noise(k + 50) - 0.5)
      const long = h * [0.95, 0.98, 0.94][ring] * (0.85 + 0.25 * noise(k + 9)), wide = long * 0.92, foot = r * [0.32, 0.2, 0.1][ring]
      const a = [Math.sin(turn), Math.cos(turn)], side = [Math.cos(turn), -Math.sin(turn)], first = position.length / 3
      for (const [p, q] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) {
        const out = foot + q * long * Math.sin(lean) * (r / (h * 0.62)), up = q * long * Math.cos(lean) * 0.96
        const x = a[0] * out + side[0] * p * wide, z = a[1] * out + side[1] * p * wide
        position.push(u + x, base + up, Math.min(v + z * 0.92, 22.15))
        const n = new T.Vector3(x, (up - h * 0.3) * 1.2 + 0.25, z).normalize()
        normal.push(n.x, n.y, n.z)
        uv.push(p + 0.5, q)
        const light = (0.42 + 0.72 * (up / h)) * (0.86 + 0.28 * noise(k + 3))
        color.push(light, light, light * 0.95)
      }
      index.push(first, first + 1, first + 2, first, first + 2, first + 3)
    }
  })
  const g = new T.BufferGeometry()
  for (const [key, list, size] of [['position', position, 3], ['normal', normal, 3], ['uv', uv, 2], ['color', color, 3]]) g.setAttribute(key, new T.Float32BufferAttribute(list, size))
  g.setIndex(index)
  const m = mesh(g, needles, 0, 0, 0)
  m.name = 'Junipers before the Matenadaran'
  m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: 0.42, side: T.DoubleSide })
}
export function green() {
  lawns()
  junipers()
}

// Junipers and trees of heaven along the steps, where the open map has them. Planted in the
// coordinates of the city.
export const garden = [
  [-3.9, 42.3, 6.2, 8], [-4.2, 45.4, 6.5, 8], [-3.8, 50.8, 5.8, 8], [-4.6, 54.8, 13, 7], [-6.9, 47.8, 7.5, 6], [-10.4, 53.1, 5.4, 8], [-12.6, 44.2, 7, 6],
  [6.4, 43.6, 6.4, 8], [7, 47.4, 6.5, 8], [7.8, 51.4, 6.5, 8], [8.2, 56, 6.3, 8], [9.8, 46, 12, 7], [11.2, 48.4, 9.5, 7],
]
export function museumGarden() {
  for (const [u, v, h, kind] of garden) {
    const p = court.world(u, v)
    tree(p.x, elevation(p.x, p.z) - 0.05, p.z, h, kind, u * 7 + v, false)
  }
}
