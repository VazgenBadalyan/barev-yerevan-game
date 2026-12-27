// A blue and white city bus of Yerevan, drawn from photographs taken on
// Baghramyan Avenue (see CREDITS.md). Metres, +z is the nose, +x the driver's side,
// the wheels stand on y = 0. Writes the careful and the light model:
//   node tools/blue-bus.mjs
import fs from 'node:fs'
import * as T from 'three'
import { MeshoptEncoder } from 'meshoptimizer'
import { writer, looks, rgb } from './local-cars.mjs'

await MeshoptEncoder.ready
const W = 1.2, nose = 4.28, tail = -4.28, straight = [-4.02, 3.5]
const axle = { front: 2.02, rear: -2.26, r: 0.475, side: 0.99 }, arch = 0.585
const low = 0.3, skirt = 0.7, waist = 1.26, eave = 2.66, gutter = 2.9
const { abs, sin, cos, PI, max, min } = Math
const shades = { ...looks, skirt: [0x2876c6, 0.08, 0.32], bronze: [0x5a4632, 0.2, 0.5], label: [0xe9e6d8, 0, 0.6] }

// The nose: rounded in plan, leaning back above the waist.
const lean = (y) => (y > 1.1 ? 0.075 * (y - 1.1) + 0.05 * max(0, (y - 2.35) / 0.55) ** 2 : y < 0.6 ? 0.12 * (0.6 - y) : 0)
const face = (x, y) => [x, y, straight[1] + (nose - straight[1]) * (1 - min(1, abs(x) / W) ** 3.1) ** (1 / 3.1) - lean(y)]
const back = (x, y) => [x, y, straight[0] - (straight[0] - tail) * (1 - min(1, abs(x) / W) ** 5) ** (1 / 5) + 0.03 * max(0, y - 1.3)]
const ease = (t) => ((t = min(1, max(0, t))), t * t * (3 - 2 * t))

function build(fine) {
  const by = new Map()
  const add = (kind, g) => {
    if (g.index) g = g.toNonIndexed()
    if (!by.has(kind)) by.set(kind, [])
    by.get(kind).push(g)
  }
  // A curved sheet: p(x, y) between two edges that may themselves curve. out: how far it stands proud.
  function sheet(kind, p, xs, from, to, rows, out = 0) {
    const at = (x, y) => new T.Vector3(...p(x, y)), way = p === back ? -1 : 1, pos = [], nor = []
    const corner = (x, t) => {
      const y = from(x) + (to(x) - from(x)) * t, q = at(x, y), e = 0.004, side = x > 0 ? -1 : 1
      // Steep corners need the neighbour further in, towards the middle.
      const n = at(x + e * side, y).sub(q).multiplyScalar(side).cross(at(x, y + e).sub(q)).normalize().multiplyScalar(way)
      return [q.addScaledVector(n, out), n]
    }
    for (let i = 1; i < xs.length; i++)
      for (let j = 0; j < rows; j++) {
        const [a, b, c, d] = [corner(xs[i - 1], j / rows), corner(xs[i], j / rows), corner(xs[i], (j + 1) / rows), corner(xs[i - 1], (j + 1) / rows)]
        for (const [q, n] of way > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]) pos.push(...q), nor.push(...n)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
    add(kind, g)
  }
  const across = (...cuts) => {
    const n = fine ? 7 : 3, list = []
    cuts.forEach((c, i) => {
      if (i) for (let j = 1; j <= n; j++) list.push(cuts[i - 1] + ((c - cuts[i - 1]) * j) / n)
      else list.push(c)
    })
    return list
  }
  // More steps where the corner turns.
  const wide = [-1, 1].flatMap((s) => (s < 0 ? [-W, -1.195, -1.18, -1.15, -1.1] : [1.1, 1.15, 1.18, 1.195, W])), inner = across(-1.04, -0.5, 0, 0.5, 1.04)
  const xs = [...wide.slice(0, 5), ...inner, ...wide.slice(5)], k = (v) => () => v
  const bumper = (x) => skirt - 0.06 + 0.06 * ease(abs(x) / W), mask = (x) => 0.98 + 0.42 * ease((abs(x) - 0.72) / 0.46), sill = (x) => max(1.2, mask(x) + 0.06)
  sheet('skirt', face, xs, k(low), bumper, fine ? 5 : 2)
  sheet('paint', face, xs, bumper, mask, fine ? 5 : 2)
  sheet('trim_gloss', face, xs, mask, sill, 2)
  sheet('trim_gloss', face, xs.filter((x) => x <= -1.03), sill, k(gutter), fine ? 9 : 4)
  sheet('trim_gloss', face, xs.filter((x) => x >= 1.03), sill, k(gutter), fine ? 9 : 4)
  sheet('glass', face, inner, sill, k(2.5), fine ? 9 : 3)
  sheet('trim_gloss', face, inner, k(2.5), k(gutter), fine ? 5 : 2)
  sheet('skirt', back, xs, k(low), k(skirt), 1)
  sheet('paint', back, xs, k(skirt), k(1.42), 1)
  sheet('trim_gloss', back, xs, k(1.42), k(eave), 1)
  sheet('glass', back, across(-0.92, 0, 0.92), k(1.56), k(2.42), 1, 0.006)
  sheet('skirt', back, xs, k(eave), k(gutter), 1)
  for (const s of [-1, 1]) {
    const span = (a, b, n = fine ? 6 : 3) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).map((x) => x * s).sort((a, b) => a - b)
    // The slanted headlamps, and the lamps behind.
    const lamp = (x) => 0.63 + 0.3 * ((abs(x) - 0.66) / 0.5)
    sheet('trim_gloss', face, span(0.62, 1.17), (x) => lamp(x) - 0.03, (x) => lamp(x) + 0.17, 2, 0.006)
    sheet('light_front', face, span(0.69, 1.14), (x) => lamp(x) + 0.005, (x) => lamp(x) + 0.13, 2, 0.013)
    sheet('lamp_red', back, span(0.96, 1.14, 3), k(0.86), k(1.34), 1, 0.012)
    if (fine) sheet('light_front', face, span(0.78, 0.88, 2), k(0.4), k(0.49), 1, 0.01)
  }
  // The flat sides, cut out round the wheels.
  const panel = (kind, side, y0, y1, z0, z1, out = 0, holes = false) => {
    const s = new T.Shape(), seg = fine ? 20 : 8
    s.moveTo(z0, y0)
    if (holes)
      for (const c of [axle.rear, axle.front]) {
        const lo = y0 - axle.r, hi = y1 - axle.r
        if (lo >= arch) continue
        const a0 = PI - Math.asin(max(-1, lo / arch))
        if (hi >= arch) {
          for (let i = 0; i <= seg; i++) { const a = a0 + ((PI - a0) - a0) * (i / seg); s.lineTo(c + cos(a) * arch, axle.r + sin(a) * arch) }
        } else {
          // The arch goes through the whole band: two pieces, drawn as one with a slit.
          const a1 = PI - Math.asin(hi / arch)
          for (let i = 0; i <= seg / 2; i++) { const a = a0 + (a1 - a0) * (i / (seg / 2)); s.lineTo(c + cos(a) * arch, axle.r + sin(a) * arch) }
          for (let i = seg / 2; i >= 0; i--) { const a = PI - (a0 + (a1 - a0) * (i / (seg / 2))); s.lineTo(c + cos(a) * arch, axle.r + sin(a) * arch) }
        }
      }
    s.lineTo(z1, y0), s.lineTo(z1, y1), s.lineTo(z0, y1)
    const g = new T.ShapeGeometry(s)
    // From the drawing (z, y) to the side of the bus.
    const p = g.attributes.position, idx = g.index
    for (let i = 0; i < p.count; i++) p.setXYZ(i, side * (W + out), p.getY(i), p.getX(i))
    if (side > 0) for (let i = 0; i < idx.count; i += 3) { const t = idx.getX(i); idx.setX(i, idx.getX(i + 1)), idx.setX(i + 1, t) }
    g.computeVertexNormals()
    add(kind, g)
  }
  const [z0, z1] = straight
  for (const s of [-1, 1]) {
    panel('skirt', s, low, skirt, z0, z1, 0, true)
    // The arch tops reach into the white: one strip as high as they go, one above.
    panel('paint', s, skirt, 1.1, z0, z1, 0, true)
    panel('paint', s, 1.1, waist, z0, z1)
    panel('trim_gloss', s, waist, eave, z0, z1)
    panel('skirt', s, eave, gutter, z0, z1)
    // Windows: the band is all black, the panes only a little lighter.
    const doors = s < 0 ? [[2.66, 3.44], [-1.46, -0.3]] : []
    const panes = s > 0 ? [[2.5, 3.42], [1.2, 2.38], [-0.1, 1.1], [-1.4, -0.2], [-2.7, -1.5], [-3.8, -2.8]] : [[1.2, 2.52], [-0.18, 1.1], [-2.7, -1.56], [-3.8, -2.8]]
    for (const [a, b] of panes) {
      const driver = s > 0 && a > 2.4
      panel('glass', s, driver ? 1.36 : waist + 0.1, eave - 0.14, a, b, 0.004)
      if (!fine) continue
      const m = (a + b) / 2 + 0.12
      for (const [y0, y1, u0, u1] of [[1.72, 1.75, m - 0.22, m + 0.22], [2.4, 2.43, m - 0.22, m + 0.22], [1.72, 2.43, m - 0.22, m - 0.19], [1.72, 2.43, m + 0.19, m + 0.22], [1.75, 2.4, m - 0.012, m + 0.012]]) panel('trim_matte', s, y0, y1, u0, u1, 0.012)
    }
    for (const [a, b] of doors) {
      panel('trim_gloss', s, low + 0.05, eave - 0.03, a, b, 0.006)
      const mid = (a + b) / 2
      for (const [u, v] of b - a > 1 ? [[a + 0.07, mid - 0.03], [mid + 0.03, b - 0.07]] : [[a + 0.07, b - 0.07]]) panel('glass', s, low + 0.2, eave - 0.14, u, v, 0.011)
      if (fine) panel('trim_matte', s, low + 0.05, eave - 0.03, mid - 0.012, mid + 0.012, 0.014)
    }
    if (fine) {
      if (s < 0) for (let i = 0; i < 7; i++) panel('trim_matte', s, 0.8 + i * 0.055, 0.835 + i * 0.055, -3.82, -3.36, 0.006)
      else for (let i = 0; i < 6; i++) panel('bronze', s, 1.32 + i * 0.05, 1.345 + i * 0.05, -3.78, -2.84, 0.01)
      // Timetables by the door, the maker's name and small orange markers.
      if (s < 0) for (const [y, a, b] of [[1.36, 0.0, 0.5], [1.86, 1.4, 1.58]]) panel('label', s, y, y + (b - a > 0.3 ? 0.62 : 0.26), a, b, 0.016)
      panel('trim_matte', s, 1.13, 1.19, 1.02, 1.36, 0.004)
      for (const z of [-3.1, -1.1, 0.4, 1.2]) panel('amber', s, 0.76, 0.81, z, z + 0.1, 0.006)
    }
    // Gutters over the arches, and a dark lining behind the wheels.
    for (const c of [axle.front, axle.rear]) {
      const dip = Math.asin((axle.r - low) / arch), seg = fine ? 20 : 8, pos = []
      const wall = new T.CircleGeometry(arch, seg, -dip, PI + 2 * dip)
      wall.rotateY((s * PI) / 2).translate(s * (W - 0.5), axle.r, c)
      add('trim_matte', wall)
      for (let i = 0; i < seg; i++) {
        const at = (n, x) => { const t = -dip + ((PI + 2 * dip) * n) / seg; return [s * x, axle.r + sin(t) * arch, c + cos(t) * arch] }
        pos.push(...at(i, W), ...at(i + 1, W), ...at(i + 1, W - 0.5), ...at(i, W), ...at(i + 1, W - 0.5), ...at(i, W - 0.5))
      }
      const liner = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      liner.computeVertexNormals()
      add('trim_matte', liner)
    }
    // Mirrors on their arms.
    const box = (kind, w, h, d, x, y, z, tilt = 0) => add(kind, new T.BoxGeometry(w, h, d).rotateY(tilt).translate(s * x, y, z))
    box('trim_matte', 0.34, 0.035, 0.035, 1.24, 2.42, 4.02), box('trim_matte', 0.035, 0.035, 0.5, 1.08, 2.42, 3.85)
    box('trim_matte', 0.19, 0.4, 0.13, 1.4, 2.2, 4.04), box('mirror_glass', 0.15, 0.34, 0.01, 1.4, 2.2, 3.97)
  }
  // The roof closes in rings from the gutter upwards.
  const rim = []
  const turn = fine ? 1 : 2
  xs.forEach((x, i) => i % turn && i !== xs.length - 1 ? 0 : rim.push(face(x, gutter)))
  for (const x of [...xs].reverse().filter((_, i, l) => !(i % turn) || i === l.length - 1)) rim.push(back(x, gutter))
  const ring = (d, y) => rim.map(([x, , z]) => [x * (1 - d / W), y, z - Math.sign(z) * d])
  const rings = [ring(0, gutter), ring(0.03, 2.96), ring(0.1, 3.0), ring(0.3, 3.025), ring(1.19, 3.04)], pos = []
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < rim.length; i++) {
      const a = rings[j - 1][i], b = rings[j - 1][(i + 1) % rim.length], c = rings[j][(i + 1) % rim.length], d = rings[j][i]
      pos.push(...a, ...c, ...b, ...a, ...d, ...c)
    }
  let top = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  top.computeVertexNormals()
  // Make sure it faces the sky.
  if (top.attributes.normal.getY(top.attributes.normal.count - 1) < 0) {
    const p = top.attributes.position.array
    for (let i = 0; i < p.length; i += 9) for (let m = 0; m < 3; m++) [p[i + 3 + m], p[i + 6 + m]] = [p[i + 6 + m], p[i + 3 + m]]
    top.computeVertexNormals()
  }
  add('skirt', top)
  // Cooling and gas tanks under blue covers.
  function cover(a, b, half, h, end) {
    const zs = [[a, 0.02], [a + end * 0.4, h * 0.72], [a + end, h], [b - end, h], [b - end * 0.4, h * 0.72], [b, 0.02]], cut = [[-1, 0], [-0.97, 0.55], [-0.86, 0.92], [-0.7, 1], [0.7, 1], [0.86, 0.92], [0.97, 0.55], [1, 0]], pos = []
    const at = (i, j) => [cut[j][0] * half, 3.0 + zs[i][1] * cut[j][1], zs[i][0]]
    for (let i = 1; i < zs.length; i++)
      for (let j = 1; j < cut.length; j++) {
        const p = at(i - 1, j - 1), q = at(i, j - 1), r = at(i, j), t = at(i - 1, j)
        pos.push(...p, ...q, ...r, ...p, ...r, ...t)
      }
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.computeVertexNormals()
    add('skirt', g)
  }
  cover(0.55, 3.2, 0.78, 0.2, 0.5), cover(-2.7, 0.4, 0.86, 0.36, 0.42), cover(-3.8, -3.3, 0.5, 0.14, 0.16)
  if (fine) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) add('trim_matte', new T.BoxGeometry(0.012, 0.09, 0.045).translate(s * 0.775, 3.09, 1.95 + i * 0.085))
  const floor = new T.PlaneGeometry(2.3, 7.5).rotateX(PI / 2).translate(0, low + 0.01, 0)
  add('trim_matte', floor)
  if (fine) {
    for (const [x, a] of [[-0.12, 0.5], [0.72, 0.62]]) {
      const l = 0.72, g = new T.BoxGeometry(0.02, l, 0.02).translate(0, l / 2, 0).rotateZ(a)
      const [, , z] = face(x, 1.45)
      add('trim_matte', g.translate(x, 1.16, z + 0.03))
    }
  }
  // One wheel, its outside towards +x.
  const wheel = new Map(), lathe = (kind, points) => {
    const g = new T.LatheGeometry(points.map(([r, x]) => new T.Vector2(r, x)), fine ? 28 : 12).rotateZ(-PI / 2)
    wheel.set(kind, [...(wheel.get(kind) ?? []), g.toNonIndexed()])
  }
  lathe('tire', [[0.28, -0.13], [0.45, -0.13], [axle.r, -0.1], [axle.r, 0.1], [0.45, 0.13], [0.3, 0.125]])
  lathe('rim_machined', [[0.3, 0.125], [0.285, 0.09], [0.24, 0.03], [0.2, 0.04], [0.13, 0.055], [0.12, 0.1], [0.0001, 0.105]])
  if (fine) for (let i = 0; i < 8; i++) wheel.get('tire').push(new T.CircleGeometry(0.028, 8).rotateY(PI / 2).translate(0.052, sin((i * PI) / 4) * 0.215, cos((i * PI) / 4) * 0.215).toNonIndexed())
  return { body: by, wheel }
}
const join = (list) => {
  const n = list.reduce((s, g) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), same = new Map(), P = [], N = [], idx = new Uint32Array(n)
  let at = 0
  for (const g of list) pos.set(g.attributes.position.array, at * 3), nor.set(g.attributes.normal.array, at * 3), (at += g.attributes.position.count)
  for (let i = 0; i < n; i++) {
    const p = [...pos.subarray(i * 3, i * 3 + 3)], q = [...nor.subarray(i * 3, i * 3 + 3)], key = p.map((v) => v.toFixed(4)) + '|' + q.map((v) => v.toFixed(2))
    if (!same.has(key)) same.set(key, P.length / 3), P.push(...p), N.push(...q)
    idx[i] = same.get(key)
  }
  return { pos: Float32Array.from(P), nor: Float32Array.from(N), uv: new Float32Array((P.length / 3) * 2), idx }
}
for (const [suffix, fine] of [['', true], ['-far', false]]) {
  const { body, wheel } = build(fine), w = writer(), mats = new Map()
  const material = (kind) => {
    if (!mats.has(kind)) {
      const [hex, metallicFactor, roughnessFactor] = shades[kind]
      mats.set(kind, w.g.materials.push({ name: kind === 'paint' ? 'paint_body' : kind, ...(kind !== 'paint' && { doubleSided: true }), pbrMetallicRoughness: { baseColorFactor: [...rgb(hex), 1], metallicFactor, roughnessFactor } }) - 1)
    }
    return mats.get(kind)
  }
  const root = w.g.nodes.push({ name: 'blue-bus', children: [] }) - 1
  const parts = [...body].map(([kind, list]) => [material(kind), join(list), false])
  w.g.nodes[root].children.push(w.mesh('body', parts))
  const right = [...wheel].map(([kind, list]) => [material(kind), join(list), false])
  const other = right.map(([m, q]) => [m, { ...q, pos: q.pos.map((v, i) => (i % 3 ? v : -v)), nor: q.nor.map((v, i) => (i % 3 ? v : -v)), idx: Uint32Array.from(q.idx, (_, i) => q.idx[i - (i % 3) + [0, 2, 1][i % 3]]) }, false])
  for (const [id, s, z] of [['FL', 1, axle.front], ['FR', -1, axle.front], ['RL', 1, axle.rear], ['RR', -1, axle.rear]]) {
    const mesh = w.mesh('wheel_' + id + '_mesh', (s > 0 ? right : other).map(([m, q]) => [m, { ...q, idx: q.idx.slice() }, false])), at = [s * axle.side, axle.r, z]
    const spin = w.g.nodes.push({ name: 'wheel_' + id, children: [mesh], ...(z > 0 ? {} : { translation: at }) }) - 1
    w.g.nodes[root].children.push(z > 0 ? w.g.nodes.push({ name: 'steer_' + id, translation: at, children: [spin] }) - 1 : spin)
  }
  const bytes = w.save('public/models/local-car-blue-bus' + suffix + '.glb')
  console.log(suffix || 'near', bytes, [...parts, ...right, ...right, ...right, ...right].reduce((n, [, q]) => n + q.idx.length / 3, 0), 'triangles')
}
const file = 'src/localCars.json', all = JSON.parse(fs.readFileSync(file))
all['blue-bus'] = {
  name: 'Blue city bus', bus: true, roof: 3.05, mass: 8600, half: 4.28, stance: [axle.side, axle.r, axle.front, axle.rear],
  plate: [4.29, 0.56, 4.29, 0.44], lamps: [0.95, 0.8, 4.0, 1.05, 1.1, -4.2],
  // Where the route number shines: height, depth, width and height of the front board, then the one by the door.
  boards: [2.69, face(0, 2.69)[2] + 0.012, 1.5, 0.2, 1.5, 0.75, 0.62, 0.13],
}
all['green-bus'].boards = [2.66, 5.93, 2.05, 0.256, 2.39, 2.98, 1.7, 0.212]
fs.writeFileSync(file, JSON.stringify(all, null, 1) + '\n')
