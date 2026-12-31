import * as T from 'three'
import { centre, angle } from './republicPlan.js'
import { crown, skirt, treeActive, winter } from './season.js'
import { fairyLights } from './fairyLights.js'

const turn = Math.PI * 2
const tip = crown + 1.3
const radius = (h) => 0.16 + (skirt - 0.72) * ((crown - h) / (crown - 2)) ** 0.94
const polar = (r, a, y) => [r * Math.cos(a), y, r * Math.sin(a)]
const honey = [1, 0.59, 0.19],
  ivory = [1, 0.88, 0.61],
  amber = [1, 0.34, 0.045],
  gold = [1, 0.69, 0.27],
  ice = [0.22, 0.72, 1]

// All boughs, the embroidered drum and the folded star share one solid mesh.
function sculpture(group, phone, random) {
  const positions = [],
    colors = []
  const triangle = (a, b, c, ca, cb = ca, cc = ca) => {
    positions.push(...a, ...b, ...c)
    colors.push(...ca, ...cb, ...cc)
  }
  const red = [0.34, 0.014, 0.024],
    bronze = [0.95, 0.45, 0.086],
    shadow = [0.064, 0.012, 0.018]
  const ring = (bottom, r1, top, r2, color, edge) => {
    for (let i = 0; i < 112; i++) {
      const a = (turn * i) / 112,
        b = (turn * (i + 1)) / 112
      const p = polar(r1, a, bottom),
        q = polar(r1, b, bottom)
      const u = polar(r2, a, top),
        v = polar(r2, b, top)
      triangle(p, q, u, color, color, edge)
      triangle(q, u, v, color, edge, edge)
    }
  }
  ring(-0.22, skirt, 0.22, skirt, shadow, red)
  ring(0.22, skirt, 0.32, skirt - 0.17, honey, bronze)
  ring(0.32, skirt - 0.17, 1.8, skirt - 0.17, red, shadow)
  ring(1.8, skirt - 0.17, 1.94, skirt, bronze, honey)
  ring(1.94, skirt, 2.02, 0, [0.54, 0.64, 0.76], [0.086, 0.09, 0.14])
  for (let i = 0; i < 40; i++) {
    const a = (turn * i) / 40
    for (let j = 0; j < 8; j++) {
      const point = (k) => {
        const d = k % 2 ? 0.31 : 0.565
        return polar(
          skirt - 0.135,
          a + (d * Math.cos((turn * k) / 8)) / skirt,
          1.05 + d * Math.sin((turn * k) / 8),
        )
      }
      triangle(polar(skirt - 0.11, a, 1.05), point(j), point(j + 1), j % 2 ? honey : bronze)
    }
  }

  const pine = [0.005, 0.028, 0.019]
  ring(1.99, radius(2) - 0.6, crown, 0, pine, [0.018, 0.066, 0.038])
  const tiers = phone ? 34 : 47
  for (let row = 0; row < tiers; row++) {
    const h = 2.1 + ((crown - 2.45) * row) / tiers
    const n = Math.ceil(radius(h) * (phone ? 6 : 9)) + 9
    for (let j = 0; j < n; j++) {
      const a = (turn * (j + row * 0.38 + random() * 0.42)) / n
      const length = Math.min(crown - h, 1.28 + random() * 0.87)
      const r = radius(h),
        y = h + random() * 0.32
      const tip = polar(r + 0.04 + random() * 0.43, a, y - 0.13)
      const stem = polar(Math.max(0.01, r - 0.73), a, h + length)
      const spine = polar(r + 0.04, a, y + length * 0.52)
      const light = 0.16 + 0.34 * random()
      const fir = [0.036 * light, 0.153 * light, 0.095 * light]
      const dust = random() < 0.24 ? [0.205 * light, 0.289 * light, 0.312 * light] : fir
      for (const side of [-1, 1]) {
        const fin = polar(r - 0.05, a + ((side * turn) / n) * 0.91, y + 0.23)
        triangle(stem, fin, spine, pine, fir, dust)
        triangle(tip, spine, fin, fir, dust, pine)
        if (!phone) {
          const spray = polar(r + 0.37, a + ((side * turn) / n) * 0.45, y + 0.09)
          triangle(spine, spray, fin, dust, fir, pine)
        }
      }
    }
  }
  // Eight rays, with a raised centre on both sides. Orient the face towards
  // the museum and give the short side view a second pair of gold facets.
  ring(crown - 0.49, 0.16, crown + 0.83, 0.12, bronze, honey)
  const star = (a) => {
    const r = a % 2 ? 0.4 : a % 4 ? 0.92 : 1.42
    const x = r * Math.cos((a * turn) / 16)
    return [x * Math.cos(angle), tip + r * Math.sin((a * turn) / 16), x * Math.sin(angle)]
  }
  for (const side of [-1, 1]) {
    const point = [-Math.sin(angle) * 0.4 * side, tip, Math.cos(angle) * 0.4 * side]
    for (let j = 0; j < 16; j++)
      triangle(point, star(j), star(j + 1), [5, 3, 0.94], j % 2 ? bronze : [3, 1.65, 0.34], honey)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const fir = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  fir.name = 'Republic Square • Christmas tree'
  group.add(fir)
}

function ornaments(group, phone, random) {
  const count = phone ? 260 : 450
  const balls = new T.InstancedMesh(
    new T.SphereGeometry(1, phone ? 6 : 9, phone ? 4 : 6),
    new T.MeshStandardMaterial({ roughness: 0.24, metalness: 0.44, envMapIntensity: 1.55 }),
    count,
  )
  const palette = [0xb30b19, 0xee1b2e, 0xffad34, 0xffda72, 0xfff2d0].map((c) => new T.Color(c))
  const transform = new T.Matrix4()
  for (let i = 0; i < count; i++) {
    const h = 2.43 + 27 * (1 - Math.sqrt(random()))
    const size = (0.11 + 0.17 * random()) * (1 - h * 0.016)
    transform.makeScale(size, size * 1.03, size)
    transform.setPosition(...polar(radius(h) + 0.22, i * 2.4, h))
    balls.setMatrixAt(i, transform)
    balls.setColorAt(i, palette[i % palette.length])
  }
  group.add(balls)
}

export function winterSquare(scene, phone) {
  // Save the arcade transforms, never the Front objects. Each Front points
  // back to a Stone builder with its entire building's vertex arrays.
  const fronts = []
  function arch({ X, Z, cos, sin, width }, r, spring, height) {
    fronts.push({ X, Z, cos, sin, width, r, spring, height })
  }
  let clock
  function tower({ X, Z, cos, sin }) {
    clock = { X, Z, cos, sin }
  }
  let square
  function update(t, nearby, darkness) {
    if (!nearby || !winter.value) {
      if (square) square.visible = false
      return
    }
    if (!square) {
      square = buildSquare(phone, fronts, clock)
      fronts.length = 0
      scene.add(square)
    }
    square.visible = true
    square.update(t, darkness)
  }
  return { arch, tower, update }
}

// The front of the clock tower: a net of golden lights around the clock and the
// gateway, with pale blue stars, and strings round the columns above.
const towerStars = [
  [-4.9, 19.4],
  [4.7, 20.5],
  [-3.9, 15.6],
  [3.6, 16.2],
  [5.7, 14.6],
  [-5.8, 13.6],
  [0.2, 13.8],
  [-4.1, 11.3],
  [4.2, 11.9],
  [0.1, 11],
  [-2.4, 9.9],
  [3.1, 9.9],
  [-5.4, 7.2],
  [5.2, 7.9],
]
function towerLights(phone, random, put) {
  const step = phone ? 0.62 : 0.42
  for (let y = 0.7; y < 22.6; y += step)
    for (let x = -6.5; x < 6.6; x += step) {
      const u = x + (random() - 0.5) * step * 0.9,
        v = y + (random() - 0.5) * step * 0.9
      if (Math.abs(u) < 4 && (v < 6 || Math.hypot(u, v - 6) < 4)) continue
      if (Math.hypot(u, v - 18.64) < 2.95) continue
      if (towerStars.some(([X, Y]) => Math.hypot(u - X, v - Y) < 0.62)) continue
      put(u, v, 0.14, random() < 0.7 ? gold : random() < 0.8 ? honey : ice, 0.5)
    }
  for (const [x, y] of towerStars)
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.22 : 0.52,
        a = (turn * i) / 10 + turn / 4
      put(x + r * Math.cos(a), y + r * Math.sin(a), 0.2, ice, 0.78)
    }
  const ring = phone ? 30 : 48
  for (let i = 0; i < ring; i++)
    put(2.78 * Math.cos((turn * i) / ring), 18.64 + 2.78 * Math.sin((turn * i) / ring), 0.2, honey, 0.72)
  for (let x = -6.9; x <= 6.9; x += step * 0.8) put(x, 29.75, 0.75, honey, 0.8)
  for (let k = -2; k <= 2; k++)
    for (let y = 23.7; y < 29.1; y += step * 0.55)
      put(k * 2.65 + 0.4 * (random() - 0.5) * 1.6, y, -0.2, random() < 0.75 ? gold : ivory, 0.5)
}

function buildSquare(phone, fronts, clock) {
  let seed = 9876
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const time = { value: 0 },
    night = { value: 0 }
  const square = new T.Group(),
    tree = new T.Group()
  square.name = 'Republic Square • winter'
  square.position.set(centre.x, 0, centre.z)
  square.add(tree)
  const arches = [],
    lamps = []
  for (const { X, Z, cos, sin, width, r, spring, height } of fronts) {
    const light = (x, y, d, size) => {
      arches.push(X + x * cos + d * sin - centre.x, y, Z - x * sin + d * cos - centre.z)
      lamps.push(...(random() > 0.3 ? honey : ivory), size)
    }
    const step = phone ? 0.5 : 0.33
    for (let x = -width / 2; x < width / 2; x += step) {
      light(x, height + 0.12, 0.65, 1.14)
      light(x, height - 4.93, 0.61, 0.84)
      for (let j = 1; j < 2 + random() * 3; j++) light(x, height - 0.3 * j, 0.65, 0.45)
    }
    for (let a = 0; a < Math.PI; a += step / (r + 0.26))
      light((r + 0.26) * Math.cos(a), spring + (r + 0.26) * Math.sin(a), 0.46, 1.14)
    for (let y = 1; y < spring; y += step) for (const side of [-1, 1]) light(side * (r + 0.26), y, 0.53, 1.14)
  }
  if (clock)
    towerLights(phone, random, (x, y, d, color, size) => {
      const { X, Z, cos, sin } = clock
      arches.push(X + x * cos + d * sin - centre.x, y, Z - x * sin + d * cos - centre.z)
      lamps.push(...color, size)
    })
  square.add(fairyLights(arches, lamps, time, night))
  sculpture(tree, phone, random)
  ornaments(tree, phone, random)
  tree.add(treeLights(phone, random, time, night))
  square.update = (t, darkness) => {
    tree.visible = !!treeActive.value
    time.value = t
    night.value = darkness
  }
  return square
}

function treeLights(phone, random, time, night) {
  const points = [],
    bulbs = []
  const light = (point, color, size) => {
    points.push(...point)
    bulbs.push(...color, size)
  }
  // As on the square in December 2026: small golden lights in close level
  // rows, from the drum to the star, so that little of the green shows.
  const rows = phone ? 40 : 52,
    gap = phone ? 0.165 : 0.106
  for (let k = 0; k < rows; k++) {
    const y = 2.12 + ((crown - 2.4) * k) / rows,
      n = Math.ceil((turn * (radius(y) + 0.3)) / gap),
      start = turn * random()
    for (let j = 0; j < n; j++) {
      const a = start + (turn * (j + 0.6 * random())) / n
      const h = y + 0.1 * Math.abs(Math.sin(a * 11 + k)) + 0.2 * random()
      const kind = random()
      light(
        polar(radius(h) + 0.16 + 0.3 * random(), a, h),
        kind < 0.62 ? gold : kind < 0.8 ? ivory : kind < 0.985 ? honey : ice,
        0.38 + 0.26 * random(),
      )
    }
  }
  for (const y of [0.31, 1.91])
    for (let i = 0; i < 160; i++) light(polar(skirt + 0.03, (turn * i) / 160, y), honey, 0.46)
  for (let i = 0; i < 8; i++) {
    const a = (turn * i) / 8
    const x = (i % 2 ? 0.92 : 1.42) * Math.cos(a)
    light(
      [x * Math.cos(angle), tip + (i % 2 ? 0.92 : 1.42) * Math.sin(a), x * Math.sin(angle)],
      ivory,
      0.8,
    )
  }
  for (const side of [-1, 1])
    light([-Math.sin(angle) * side * 0.44, tip, Math.cos(angle) * side * 0.44], gold, 4.6)
  return fairyLights(points, bulbs, time, night)
}
