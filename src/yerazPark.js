import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { mat, box, cyl, cone, orb, scene, std, mesh, label, decal, withSeed, PI } from './engine.js'
import { flowers, bench } from './cascade.js'
import { Stone, masonry } from './stonework.js'
import { deck as base, lake, waterLevel } from './yerazGround.js'
import { cover, flat } from './yerazHouses.js'
import { level, park } from './yerazPlan.js'

// Yeraz park: the long lake with its swan boats, the timber deck, the café
// house, the white pavilion, the red heart and the tree café.
const y = (x, z) => level(x, z) - base
const surface = waterLevel - base
function water(time) {
  const shape = new T.Shape(lake.map(([x, z]) => new T.Vector2(x, -z)))
  const material = std(0x2c5a50, { roughness: 0.07, metalness: 0.12 })
  material.onBeforeCompile = (s) => {
    s.uniforms.time = time
    s.vertexShader = 'varying vec2 ripple;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nripple=position.xy;')
    s.fragmentShader = 'uniform float time; varying vec2 ripple;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `
      vec2 q=ripple;
      vec2 slope=.030*vec2(sin(q.x*1.9+q.y*.8+time*1.3),cos(q.y*2.2-q.x*.6+time*1.1));
      slope+=.018*vec2(sin(q.x*4.3-q.y*3.1-time*1.9),cos(q.y*5.1+q.x*2.7+time*2.3));
      slope*=1.-smoothstep(30.,260.,length(vViewPosition));
      normal=normalize((viewMatrix*vec4(normalize(vec3(slope.x,1.,slope.y)),0.)).xyz);`)
  }
  const sheet = mesh(new T.ShapeGeometry(shape), material, 0, surface, 0, false)
  sheet.rotation.x = -PI / 2
  sheet.receiveShadow = true
  sheet.name = 'Yeraz park · lake'
}
function painted(geometry, color, x, py, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, py, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)))
  const c = new T.Color(color),
    n = g.attributes.position.count,
    data = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) c.toArray(data, i * 3)
  g.setAttribute('color', new T.BufferAttribute(data, 3))
  return g
}
// One pedal boat in the shape of a swan, shared by the whole fleet.
function swanBoats(time) {
  const ball = () => new T.SphereGeometry(1, 14, 9)
  const white = 0xf6f4ec
  const neck = new T.CatmullRomCurve3([[0, 0.5, 1.25], [0, 1.15, 1.62], [0, 1.85, 1.42], [0, 2.18, 1.6]].map((p) => new T.Vector3(...p)))
  const parts = [
    painted(ball(), white, 0, 0.18, 0, 0.92, 0.42, 1.75),
    painted(ball(), white, 0.72, 0.55, -0.15, 0.2, 0.42, 1.05, 0, 0.1, 0.25),
    painted(ball(), white, -0.72, 0.55, -0.15, 0.2, 0.42, 1.05, 0, -0.1, -0.25),
    painted(ball(), white, 0, 0.62, -1.55, 0.36, 0.42, 0.42, -0.6),
    painted(new T.TubeGeometry(neck, 14, 0.15, 7), white, 0, 0, 0, 1, 1, 1),
    painted(ball(), white, 0, 2.22, 1.68, 0.2, 0.2, 0.28),
    painted(new T.ConeGeometry(0.09, 0.36, 8), 0xe3762c, 0, 2.17, 2.06, 1, 1, 1, PI / 2),
    painted(ball(), 0x26211f, 0.16, 2.27, 1.8, 0.03, 0.03, 0.03),
    painted(ball(), 0x26211f, -0.16, 2.27, 1.8, 0.03, 0.03, 0.03),
    painted(new T.BoxGeometry(1.15, 0.5, 0.12), 0x2b7db0, 0, 0.88, -0.55, 1, 1, 1, -0.2),
    painted(new T.BoxGeometry(1.15, 0.1, 0.5), 0x2b7db0, 0, 0.62, -0.28, 1, 1, 1),
  ]
  const routes = [
    // centre, radii, speed, phase; still boats wait at the deck.
    [712, -250, 15, 11, 0.05, 0], [712, -250, 15, 11, 0.05, 3.3], [722, -214, 13, 13, -0.06, 1.2], [735, -176, 7, 9, 0.07, 4],
    [746.6, -186, 0, 0, 0, 0.9], [748.2, -180.6, 0, 0, 0, 1], [750, -175.4, 0, 0, 0, 0.8], [753.6, -166.4, 0, 0, 0, 0.6],
  ]
  const fleet = new T.InstancedMesh(mergeGeometries(parts), std(0xffffff, { vertexColors: true, roughness: 0.5 }), routes.length)
  fleet.frustumCulled = false
  fleet.castShadow = true
  fleet.name = 'Yeraz park · swan boats'
  const tints = [0xffffff, 0xffe3ea, 0xffffff, 0xdff0ff, 0xffffff, 0xffe9c8, 0xffffff, 0xffe3ea]
  tints.forEach((c, i) => fleet.setColorAt(i, new T.Color(c)))
  scene.add(fleet)
  const pose = new T.Object3D()
  return () => {
    const t = time.value
    routes.forEach(([x, z, a, b, w, phase], i) => {
      const k = t * w + phase
      pose.position.set(x + a * Math.cos(k), surface + 0.03 * Math.sin(t * 1.1 + i), z + b * Math.sin(k))
      pose.rotation.y = w ? Math.atan2(-a * Math.sin(k) * w, b * Math.cos(k) * w) : -phase - 0.6
      pose.rotation.z = 0.02 * Math.sin(t * 0.9 + i * 2)
      pose.updateMatrix()
      fleet.setMatrixAt(i, pose.matrix)
    })
    fleet.instanceMatrix.needsUpdate = true
  }
}
function banks(b) {
  // Stone rim. The low west wall follows the mapped edge of the lake.
  lake.forEach((a, i) => {
    const c = lake[(i + 1) % lake.length],
      f = b.edge(a, c)
    for (const [out, turn] of [[0.28, 0], [-0.28, PI]])
      f.shift(0, out, turn).panel(0, surface - 1.1, surface + 0.36, 0, f.width + 0.3, 0xcfc8bb, 27.3)
    cover(f, [[-f.width / 2 - 0.2, surface + 0.36, -0.34], [f.width / 2 + 0.2, surface + 0.36, -0.34], [f.width / 2 + 0.2, surface + 0.36, 0.34], [-f.width / 2 - 0.2, surface + 0.36, 0.34]], 0xe2dccf)
  })
}
function deck(b) {
  const h = surface + 0.12,
    ring = park.deck
  flat(b, ring, null, h, 0x9c744f)
  ring.forEach((a, i) => {
    const f = b.edge(a, ring[(i + 1) % ring.length])
    f.panel(0, h - 0.7, h, 0, f.width, 0x70513a, 21)
    // Ship's side towards the water, open to the promenade.
    if (i === 1 || i === 2) return
    for (const k of [0.45, 0.8]) f.panel(0, h + k, h + k + 0.1, 0, f.width, 0x8b6243, 21)
    const n = Math.ceil(f.width / 1.6)
    for (let k = 0; k <= n; k++) f.panel((k / n - 0.5) * f.width, h, h + 0.98, 0.02, 0.1, 0x5f4431, 21)
  })
  // Plank joints, a long bed of reeds and the red snack counter.
  for (let i = 0; i < 24; i++) {
    const t = (i + 0.5) / 24,
      z = -191 + t * 27.6
    const left = z < -171.2 ? 748.8 + ((z + 190.4) / 19.2) * 4.4 : 753.4 + ((z + 171.2) / 8.2) * 4.4,
      right = z < -176 ? 759.4 + ((z + 193) / 17) * 6 : 765.4 - ((z + 176) / 13.6) * 2.2
    cover(b.frame((left + right) / 2, z), [[(left - right) / 2, h + 0.012, 0], [(right - left) / 2, h + 0.012, 0], [(right - left) / 2, h + 0.012, 0.05], [(left - right) / 2, h + 0.012, 0.05]], 0x68492f)
  }
  box(0xb8322c, 754.4, h + 0.6, -188.4, 4.6, 1.2, 1.4)
  box(0xf4efe4, 754.4, h + 1.24, -188.4, 4.9, 0.1, 1.7)
  for (const k of [-1, 1]) cyl(0x3a3432, 754.4 + 2.2 * k, h + 1.9, -188.9, 0.04, 1.4)
  box(0xb8322c, 754.4, h + 2.6, -188.6, 5.2, 0.12, 2.2, null, 0.12)
  for (const [x, z] of [[752.6, -184], [757.6, -168.4]]) {
    cyl(0x6b4a32, x, h + 3.6, z, 0.1, 7.2)
    box(0x6b4a32, x, h + 5.4, z, 3.4, 0.1, 0.1, null, 0, 0.9)
  }
  for (let i = 0; i <= 14; i++) {
    const t = i / 14
    orb(mat.bulb, 752.6 + 5 * t, h + 6.9 - 4.4 * t * (1 - t), -184 + 15.6 * t, 0.13, 0.13, 0.13, null, 0, 0, 0, false)
  }
}
function plaza(b) {
  const [x, z] = park.plaza,
    h = y(x, z) + 0.05,
    f = b.frame(x, z)
  const point = (a, r) => [Math.cos(a) * r, y(x + Math.cos(a) * r, z + Math.sin(a) * r) + 0.06, Math.sin(a) * r]
  for (let i = 0; i < 28; i++) {
    const [a, c] = [(i * PI) / 14, ((i + 1) * PI) / 14]
    for (const [r, q, tint] of [[1.8, 4.4, 0xc79a83], [4.4, 5.6, 0xe5dbc9], [5.6, 6.3, 0xb7826c]])
      cover(f, [point(a, r), point(c, r), point(c, q), point(a, q)], i % 2 ? tint : 0xd9c9b4)
  }
  flowers(x, h, z, 3, 3, 0xd6353c, 0.4)
  for (const a of [0.4, 2.5, 4.6]) bench(x + 7.4 * Math.cos(a), h - 0.05, z + 7.4 * Math.sin(a), Math.cos(a) > 0 ? 1 : -1)
}
// Dark timber house with a steep roof down to the first floor.
function chalet(b) {
  const f = b.frame(796.1, -180.5, Math.atan2(22, 6.9)),
    g = y(796.1, -180.5) - 0.1,
    L = 11.5,
    W = 6.5
  const timber = 0x6d4a33,
    dark = 0x4a3223
  for (const [dx, dz, turn, len] of [[0, W, 0, 2 * L], [0, -W, PI, 2 * L], [L, 0, -PI / 2, 2 * W], [-L, 0, PI / 2, 2 * W]]) {
    const s = f.shift(dx, dz, turn)
    s.panel(0, g - 1.4, g + 0.6, 0.04, len, 0xb5aca0, 27.2)
    s.panel(0, g + 0.4, g + 4.1, 0, len, timber, 21)
    for (let i = 0; i < 12; i++) s.panel(0, g + 0.62 + i * 0.29, g + 0.66 + i * 0.29, 0.015, len, dark, 21)
    const n = Math.round(len / 3)
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * len
      if (turn === 0 && i === 3) {
        s.panel(x, g, g + 2.6, 0.05, 1.5, 0xa33227, 21)
        s.panel(x, g + 1, g + 2.3, 0.07, 1, 0xe6b877, 6.3)
      } else {
        s.panel(x, g + 0.9, g + 3.1, 0.04, 2.1, 0xe9d7b8, 21)
        s.panel(x, g + 1.02, g + 2.98, 0.06, 1.86, 0xffd9a0, 6.32 + (i % 5))
      }
    }
    if (Math.abs(Math.sin(turn)) > 0.5) {
      // Glazed gable.
      s.quad([[-W, g + 4.1, 0], [W, g + 4.1, 0], [0, g + 11.6, 0], [0, g + 11.6, 0]], 21, timber)
      for (const k of [-1.1, 1.1]) s.panel(k, g + 5, g + 7.6, 0.03, 1.8, 0xffd9a0, 7.3)
      for (const k of [-1, 1]) s.quad([[k * (W + 0.9), g + 3, 0.7], [k * (W + 0.5), g + 3, 0.7], [0, g + 11.5, 0.7], [0, g + 11.95, 0.7]], 21, 0xe9dcc4)
    }
  }
  for (const k of [-1, 1])
    cover(f, [[-L - 0.7, g + 3, k * (W + 0.95)], [L + 0.7, g + 3, k * (W + 0.95)], [L + 0.7, g + 11.9, 0], [-L - 0.7, g + 11.9, 0]], k > 0 ? 0x3e4246 : 0x4a4f53)
  const front = f.shift(-2, W, 0)
  front.sign(label('JINGLE  BELLS', '#7c1f22', '#ffe7b8', 5), 0, g + 3.26, 1.02, 4.4, 0.7)
  for (let i = -9; i <= 9; i++) {
    const [x, z] = f.point(i * 1.2, W + 0.98)
    orb(mat.bulb, x, g + 2.95, z, 0.12, 0.12, 0.12, null, 0, 0, 0, false)
  }
}
function pavilions(b) {
  // White pyramid roof on slim posts, with its dark pool round two sides.
  const [x, z] = park.pavilion,
    f = b.frame(x, z, -0.372),
    g = y(x, z)
  cover(f, [[-11, g + 0.05, -10.5], [11, g + 0.05, -10.5], [11, g + 0.05, 10.5], [-11, g + 0.05, 10.5]], 0xe4dccb)
  for (const [out, turn, w] of [[10.5, 0, 22], [10.5, PI, 22], [11, PI / 2, 21], [11, -PI / 2, 21]])
    f.shift(-out * Math.sin(turn), out * Math.cos(turn), turn).panel(0, g - 0.6, g + 0.05, 0, w, 0xcdc4b4, 21)
  cover(f, [[-9.4, g + 0.09, -8.8], [6, g + 0.09, -8.8], [6, g + 0.09, -6.6], [-9.4, g + 0.09, -6.6]], 0x23423f)
  cover(f, [[-9.4, g + 0.09, -6.6], [-7.2, g + 0.09, -6.6], [-7.2, g + 0.09, 5], [-9.4, g + 0.09, 5]], 0x23423f)
  const r = 6.6
  for (const [a, c] of [[[-r, -r], [r, -r]], [[r, -r], [r, r]], [[r, r], [-r, r]], [[-r, r], [-r, -r]]]) {
    cover(f, [[a[0], g + 3.7, a[1]], [c[0], g + 3.7, c[1]], [0, g + 6.4, 0], [0, g + 6.4, 0]], 0xf7f5ee)
    f.quad([[c[0], g + 3.35, c[1]], [a[0], g + 3.35, a[1]], [a[0], g + 3.72, a[1]], [c[0], g + 3.72, c[1]]], 21, 0xe9e5da)
    f.box(0xf2efe6, a[0] * 0.95, g + 1.8, a[1] * 0.95, 0.18, 3.6, 0.18)
  }
  for (const [u, v] of [[-3, -2.4], [2.6, -2], [-2.4, 2.8], [3, 3]]) {
    f.box(0x8a5f40, u, g + 0.74, v, 1.5, 0.07, 0.85)
    f.box(0x3a3432, u, g + 0.37, v, 0.1, 0.72, 0.1)
    for (const k of [-1, 1]) f.box(0x8a5f40, u, g + 0.44, v + 0.85 * k, 1.5, 0.07, 0.36)
  }
  // Tensile sail, high along the middle.
  const ring = [[730.5, -121.4], [731.6, -99.4], [740.4, -99.9], [739.3, -121.9]],
    top = y(735.5, -110)
  const s = b.frame(0, 0)
  const peak = [[735, -118], [736, -103.4]]
  const p = (q, h) => [q[0], top + h, q[1]]
  cover(s, [p(ring[0], 4), p(ring[1], 4.4), p(peak[1], 8), p(peak[0], 8.6)], 0xf8f7f2)
  cover(s, [p(ring[3], 4.4), p(ring[2], 4), p(peak[1], 8), p(peak[0], 8.6)], 0xefeee8)
  cover(s, [p(ring[0], 4), p(ring[3], 4.4), p(peak[0], 8.6), p(peak[0], 8.6)], 0xf3f2ec)
  cover(s, [p(ring[1], 4.4), p(ring[2], 4), p(peak[1], 8), p(peak[1], 8)], 0xf3f2ec)
  for (const [u, v] of ring) cyl(0xe9e8e2, u, top + 2.1, v, 0.09, 4.3)
  for (const [i, q] of peak.entries()) cyl(0xe9e8e2, q[0], top + 4.2, q[1], 0.12, i ? 7.8 : 8.5)
}
function heart(b) {
  const [x, z] = park.heart,
    g = y(x, z),
    f = b.frame(x, z, 0.4)
  for (const k of [-1, 1]) {
    f.shift(0, k * 1, k > 0 ? 0 : PI).panel(0, g - 0.4, g + 0.62, 0, 2.8, 0xf1ede4, 21)
    f.shift(k * 1.4, 0, (-k * PI) / 2).panel(0, g - 0.4, g + 0.62, 0, 2, 0xe2ddd2, 21)
  }
  cover(f, [[-1.4, g + 0.62, -1], [1.4, g + 0.62, -1], [1.4, g + 0.62, 1], [-1.4, g + 0.62, 1]], 0xf6f3ec)
  for (let i = 0; i < 9; i++) f.box(0x9c744f, 0, g + 0.07, 1.3 + i * 0.44, 1.9, 0.1, 0.38)
  const s = new T.Shape()
  s.moveTo(0, 0)
  s.bezierCurveTo(-0.5, 0.75, -1.65, 1.35, -1.65, 2.3)
  s.bezierCurveTo(-1.65, 3.25, -0.45, 3.5, 0, 2.6)
  s.bezierCurveTo(0.45, 3.5, 1.65, 3.25, 1.65, 2.3)
  s.bezierCurveTo(1.65, 1.35, 0.5, 0.75, 0, 0)
  const shape = new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.2, bevelSegments: 4, curveSegments: 14 })
  const o = mesh(shape, std(0xc91f2b, { roughness: 0.3, emissive: 0x2a0205 }), x + 0.25 * Math.sin(0.4), g + 0.7, z - 0.25 * Math.cos(0.4), true)
  o.rotation.y = -0.4
  o.name = 'Yeraz park · heart'
}
function piano(b) {
  const [x, z] = park.piano,
    g = y(x, z),
    f = b.frame(x, z, 0.5)
  f.box(0xb81d26, 0, g + 0.95, -0.2, 1.6, 0.34, 2)
  f.box(0xb81d26, 0, g + 0.9, 1, 1.6, 0.2, 0.46)
  f.box(0xf7f4ea, 0, g + 1.02, 1.05, 1.3, 0.05, 0.24)
  for (let i = -5; i <= 5; i++) if (i % 3) f.box(0x1b1817, i * 0.115, g + 1.06, 1, 0.05, 0.04, 0.14, 0, false)
  for (const [u, v] of [[-0.65, 0.9], [0.65, 0.9], [0, -1]]) f.box(0x8e151d, u, g + 0.4, v, 0.12, 0.8, 0.12)
  f.box(0xc9252f, -0.35, g + 1.62, -0.25, 1.62, 0.05, 1.9, 0.72)
  f.box(0xb81d26, 0, g + 0.46, 1.9, 0.9, 0.1, 0.38)
  for (const k of [-1, 1]) f.box(0x3a1a1a, 0.36 * k, g + 0.22, 1.9, 0.07, 0.44, 0.3)
}
function treeCafe() {
  const [x, z] = park.tree,
    g = y(x, z)
  for (const [r, h, at] of [[2.75, 5, 2.5], [2.15, 4.6, 5.2], [1.5, 4, 8]]) cone(0x1f4f33, x, g + at, z, r, h)
  for (let i = 0; i < 120; i++) {
    const t = i / 120,
      a = i * 0.62,
      r = 2.68 * (1 - t) + 0.18
    orb(i % 5 ? mat.bulb : 0xd23a35, x + r * Math.cos(a), g + 0.6 + t * 9.3, z + r * Math.sin(a), i % 5 ? 0.13 : 0.3, i % 5 ? 0.13 : 0.3, i % 5 ? 0.13 : 0.3, null, 0, 0, 0, false)
  }
  orb(mat.bulb, x, g + 10.4, z, 0.6)
  box(0x8c2a24, x, g + 1.1, z + 2.5, 1.3, 2.2, 0.5)
  box(0x3a2418, x, g + 1.05, z + 2.77, 0.95, 1.95, 0.04)
  decal(label('CHRISTMAS TREE  CAFÉ', '#5b1a19', '#ffe3a6', 6), x, g + 2.55, z + 2.8, 2.5, 0.42)
}
function lights() {
  // Winter market gate and the lamp strings of the promenade.
  const [x, z] = park.neon,
    g = y(x, z)
  for (const k of [-1, 1]) cyl(0x2f3032, x + 3.6 * k, g + 2.3, z, 0.08, 4.6)
  box(0x191a22, x, g + 4.1, z, 7.2, 1.15, 0.12)
  for (const k of [0, 1]) decal(label('WINTER  PARK', '#191a22', '#ff7fb2', 6.4), x, g + 4.1, z + (k ? -0.07 : 0.07), 6.9, 1.05, k * PI)
  const posts = [[768.5, -166], [768, -180], [765.8, -194], [762.4, -208], [758.6, -222], [754.6, -236], [750.4, -250]]
  posts.forEach(([u, v], i) => {
    const h = y(u, v)
    cyl(0x2f3032, u, h + 2.1, v, 0.05, 4.2)
    orb(mat.bulb, u, h + 4.25, v, 0.34)
    if (!i) return
    const [a, c] = posts[i - 1],
      o = y(a, c)
    for (let k = 1; k < 12; k++) {
      const t = k / 12
      orb(mat.bulb, a + (u - a) * t, o + (h - o) * t + 4.1 - 2.6 * t * (1 - t), c + (v - c) * t, 0.11, 0.11, 0.11, null, 0, 0, 0, false)
    }
  })
  for (const [u, v, k] of [[771.2, -186, 1], [769, -200, 1], [764.6, -216, 1], [757, -244, 1], [792, -132, 1], [787, -104, -1]]) bench(u, y(u, v), v, k)
}
export function yerazPark() {
  const time = { value: 0 }
  let sail
  withSeed(5511, () => {
    const b = new Stone(masonry(), true, 0, (x, z) => ({ x, z }), true)
    banks(b)
    deck(b)
    plaza(b)
    chalet(b)
    pavilions(b)
    heart(b)
    piano(b)
    b.finish('Yeraz park')
    treeCafe()
    lights()
    water(time)
    sail = swanBoats(time)
  })
  return (t) => {
    time.value = t
    sail()
  }
}
