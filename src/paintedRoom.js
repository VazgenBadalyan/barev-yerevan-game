import * as T from 'three'
import { box, cyl, orb, mesh, PI, TAU, paint, flat, std, decal, shade } from './engine.js'
import { mansion } from './hanraPlan.js'

// Painted wall panels share a single canvas. Narrow bands, gilded frames,
// crystal pendants and the deep ceiling moulding are separate reliefs.
const gold = '#ebba6d',
  ivory = '#ffe5b1',
  teal = '#217a7d',
  blue = '#193449',
  red = '#ab3f2f',
  wine = '#672a30',
  ink = '#331a24'
const colors = [gold, ivory, teal, red]
function flower(c, x, y, r, n, a, b) {
  c.save()
  c.translate(x, y)
  c.fillStyle = a
  c.strokeStyle = ink
  c.lineWidth = r * 0.053
  for (let i = 0; i < n; i++) {
    c.rotate(TAU / n)
    c.beginPath()
    c.ellipse(0, r * 0.55, r * 0.19, r * 0.45, 0, 0, TAU)
    c.fill()
    c.stroke()
  }
  c.fillStyle = b
  c.beginPath()
  c.arc(0, 0, r * 0.27, 0, TAU)
  c.fill()
  c.stroke()
  c.restore()
}
function leaf(c, x, y, h, w, color) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.moveTo(0, 0)
  for (let s of [1, -1]) {
    if (s < 0) c.moveTo(0, 0)
    c.bezierCurveTo(s * w * 0.127, -h * 0.39, s * w * 1.29, -h * 0.44, 0, -h)
  }
  c.lineWidth = 3
  c.strokeStyle = ink
  c.stroke()
  c.beginPath()
  c.moveTo(0, 0)
  c.bezierCurveTo(w * 0.127, -h * 0.39, w * 1.29, -h * 0.44, 0, -h)
  c.bezierCurveTo(-w * 1.29, -h * 0.44, -w * 0.127, -h * 0.39, 0, 0)
  c.fillStyle = color
  c.fill()
  c.restore()
}
function rug(c, x, y, w, h) {
  c.save()
  c.translate(x, y)
  c.scale(w / 536, h / 400)
  c.fillStyle = red
  c.fillRect(-268, -200, 536, 400)
  for (let i = 0; i < 4; i++) {
    c.lineWidth = 12 - i * 2
    c.strokeStyle = [gold, ink, teal, ivory][i]
    c.strokeRect(-260 + 10 * i, -194 + 10 * i, 520 - i * 20, 388 - i * 20)
  }
  for (let j = -4; j <= 4; j++)
    for (let i = -6; i <= 6; i++) {
      const a = (i + j + 12) % 4
      flower(c, i * 35, j * 34, 14, 6, colors[a], wine)
    }
  for (let i = 0; i < 8; i++) {
    c.rotate(PI / 4)
    leaf(c, 0, 0, 146, 107, blue)
    leaf(c, 0, 0, 127, 87, gold)
    flower(c, 0, -91, 24, 8, teal, wine)
  }
  flower(c, 0, 0, 86, 12, wine, ivory)
  flower(c, 0, 0, 58, 12, teal, gold)
  for (const s of [-1, 1]) for (const t of [-1, 1]) flower(c, s * 171, t * 106, 52, 10, blue, red)
  c.restore()
}
function bouquet(c, x, y) {
  c.save()
  c.translate(x, y)
  leaf(c, 0, 0, 401, 302, teal)
  leaf(c, 0, 0, 384, 268, ivory)
  for (let i = 0; i < 15; i++) {
    c.save()
    c.translate(0, -79)
    c.rotate(0.097 * (i - 7))
    const h = 246 - Math.abs(i - 7) * 16 - (i % 3) * 26
    c.strokeStyle = '#3e5338'
    c.lineWidth = 5
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(0, -h)
    c.stroke()
    for (let k = 0; k < 3; k++) {
      c.save()
      c.translate(0, -h * (0.25 + 0.185 * k))
      c.rotate(k % 2 ? -0.87 : 0.87)
      leaf(c, 0, 0, 43, 13, '#346a56')
      c.restore()
    }
    flower(c, 0, -h, 19 + 7 * (i % 2), 7, i % 3 ? red : wine, gold)
    c.restore()
  }
  c.fillStyle = wine
  c.beginPath()
  c.ellipse(0, -73, 48, 39, 0, 0, TAU)
  c.fill()
  c.fillRect(-30, -130, 60, 63)
  c.fillRect(-41, -46, 82, 13)
  c.fillStyle = gold
  c.fillRect(-37, -134, 74, 9)
  flower(c, 0, -74, 33, 9, gold, teal)
  c.restore()
}
function wallArt(c, w, h) {
  c.fillStyle = blue
  c.fillRect(0, 0, w, h)
  for (let i = -1; i < 14; i++)
    for (let j = 0; j < 5; j++) {
      const x = 119 * i + (j % 2) * 60,
        y = 669 + j * 107
      leaf(c, x, y, 191, 82, gold)
      leaf(c, x, y - 7, 176, 73, (i + j) % 2 ? teal : wine)
      leaf(c, x, y - 26, 132, 47, (i + j) % 2 ? blue : ivory)
      flower(c, x, y - 93, 21, 8, (i + j) % 2 ? ivory : red, gold)
    }
  c.fillStyle = wine
  c.fillRect(0, 0, w, 493)
  for (let j = 0; j < 15; j++)
    for (let i = 0; i < 44; i++) flower(c, i * 36, j * 33, 17, 7, i % 3 ? gold : teal, ink)
  for (const x of [124, 386, 1150, 1412]) bouquet(c, x, 486)
  rug(c, 768, 255, 495, 442)
  for (const y of [53, 494, 1005]) {
    c.fillStyle = ink
    c.fillRect(0, y - 21, w, 42)
    c.fillStyle = gold
    for (const j of [-1, 1]) c.fillRect(0, y + j * 21, w, 6)
    for (let i = 0; i < 37; i++) flower(c, i * 43, y, 19, 7, i % 2 ? teal : red, ivory)
  }
  // Dark falloff towards the corners and ceiling.
  const g = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, 914)
  g.addColorStop(0, '#fff7bd1a')
  g.addColorStop(0.76, '#46110c15')
  g.addColorStop(1, '#2a111298')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
}
function mirrors(c, w, h) {
  c.scale(w / 800, h / 500)
  for (let i = -1; i < 2; i++) {
    const x = 400 + i * 227,
      y = i ? 211 : 126,
      r = i ? 83 : 126
    c.save()
    c.beginPath()
    c.moveTo(x - r, 500)
    c.lineTo(x - r, y + 10)
    c.quadraticCurveTo(x - r, y - 64, x, y - 110)
    c.quadraticCurveTo(x + r, y - 64, x + r, y + 10)
    c.lineTo(x + r, 500)
    c.fillStyle = gold
    c.fill()
    for (const [color, thick] of [
      [ink, 39],
      [gold, 32],
      [wine, 27],
      ['#a86939', 14],
      [gold, 5],
    ]) {
      c.lineWidth = thick
      c.strokeStyle = color
      c.stroke()
    }
    c.clip()
    for (let j = 0; j < 23; j++)
      for (let k = -5; k < 6; k++) {
        const u = x + (k + (j % 2) * 0.5) * 28,
          v = j * 24
        c.save()
        c.translate(u, v)
        c.scale(1.169, 1)
        c.rotate(PI / 4)
        const reflection = [
          '#dfbc94',
          '#92adae',
          '#dae3d9',
          '#d79a64',
          '#6b797a',
          '#cdd1cb',
          '#9e8988',
          '#857669',
        ]
        c.fillStyle =
          reflection[
            (901 + Math.round(2 * Math.sin(u * 0.086) + 3 * Math.cos(v * 0.039) + Math.random() * 3)) % 8
          ]
        c.fillRect(-8.5, -8.5, 17.1, 17.1)
        c.fillStyle = '#fffcebcc'
        c.fillRect(-8.5, -8.5, 17, 1.4)
        c.fillStyle = '#44221c'
        c.fillRect(-8.5, 7, 17, 1.4)
        c.restore()
      }
    c.restore()
  }
}
let lamps, murals, facets
export function illuminate(age) {
  const glow = age < 0 ? 0 : Math.min(1, age * 1.9)
  lamps.color.setRGB(1 + 0.68 * glow, 0.568 + 0.51 * glow, 0.271 + 0.42 * glow)
  murals.color.setRGB(0.64 + 0.53 * glow, 0.54 + 0.434 * glow, 0.51 + 0.37 * glow)
  facets.color.setRGB(0.67 + 0.67 * glow, 0.65 + 0.49 * glow, 0.61 + 0.41 * glow)
}
function chandelier() {
  const brass = std(0xdd9d4a, { metalness: 0.36, roughness: 0.26 }),
    x = 3.12,
    z = -4.13
  lamps = flat(0xffdda9)
  cyl(brass, x, 4.085, z, 0.043, 1.149)
  for (const [r, y] of [
    [0.393, 4.574],
    [0.165, 4.177],
    [0.112, 4.061],
    [0.21, 3.673],
    [0.137, 3.481],
    [0.085, 3.16],
  ]) {
    cyl(brass, x, y, z, r, 0.084)
  }
  for (let [r, y] of [
    [0.362, 3.41],
    [0.319, 3.273],
    [0.651, 3.505],
  ]) {
    mesh(new T.TorusGeometry(r, 0.021, 6, 40), brass, x, y, z).rotation.x = PI / 2
  }
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8
    const point = (r, y) => [x + r * Math.cos(a), y, z + r * Math.sin(a)]
    for (let j = 0; j < 6; j++) {
      const t = (j * PI) / 12
      orb(brass, ...point(0.387 * Math.cos(t), 3.41 - 0.263 * Math.sin(t)), 0.057, 0.084, 0.057)
    }
    const r = i % 2 ? 0.656 : 0.963
    for (const [rx, y] of [
      [r, 3.41],
      [r * 0.745, 3.29],
    ])
      orb(facets, ...point(rx, y), 0.054, 0.184, 0.054)
    if (i % 2) continue
    // Bent brass arm, rising from the bowl to an opal shade.
    const path = new T.CatmullRomCurve3(
      [
        [0.142, 3.635],
        [0.448, 3.754],
        [0.706, 3.518],
        [0.929, 3.519],
        [0.937, 3.706],
      ].map(([p, h]) => new T.Vector3(...point(p, h))),
    )
    mesh(new T.TubeGeometry(path, 13, 0.024, 5, false), brass)
    cyl(brass, ...point(0.937, 3.7), 0.105, 0.089)
    orb(lamps, ...point(0.937, 3.821), 0.268, 0.209, 0.268)
    cyl(brass, ...point(0.937, 3.925), 0.13, 0.015)
    for (let j = 0; j < 8; j++)
      orb(facets, ...point(0.295 + 0.07 * j, 3.36 + 0.011 * (j - 3.5) ** 2), 0.049, 0.052, 0.052)
  }
}
export function furnishRoom() {
  const pine = 0x59311f,
    cream = 0xffe7bb,
    bronze = 0xaa7740,
    windowLight = flat(0xffe5b3)
  murals = flat(0xffffff, { map: paint(1536, 1024, wallArt) })
  facets = flat(0xffffff, { map: paint(768, 480, mirrors), alphaTest: 0.18 })
  const carpet = flat(0xd1ac8f, { map: paint(768, 512, (c, w, h) => rug(c, w / 2, h / 2, w, h)) })
  box(pine, 2.91, 0.034, -4.25, 5.86, 0.066, 7.59)
  box(cream, 2.91, 4.65, -4.25, 5.86, 0.128, 7.59)
  for (let i = 0; i < 29; i++) {
    box(i % 3 ? 0x985639 : 0x8c5032, 0.106 + i * 0.199, 0.068, -4.25, 0.196, 0.016, 7.59)
  }
  decal(carpet, 2.745, 0.084, -4.182, 5.42, 3.861, PI / 2, -PI / 2)
  decal(murals, 5.777, 2.26, -4.25, 7.59, 4.535, -PI / 2)
  decal(facets, 5.742, 1.182, -4.18, 3.78, 2.23, -PI / 2)
  for (const z of [-4.18 - 1.674, -4.18 + 1.674, -4.18 - 0.637, -4.18 + 0.637]) {
    box(pine, 5.702, 0.896, z, 0.136, 1.635, 0.111)
    box(bronze, 5.628, 0.81, z, 0.044, 1.42, 0.041)
  }
  for (const s of [-1, 1]) {
    const z = -4.25 + 3.772 * s
    decal(murals, 2.88, 2.26, z, 5.803, 4.526, s === 1 ? PI : 0)
    for (const [y, h, d] of [
      [0.137, 0.143, 0.103],
      [2.324, 0.069, 0.081],
      [4.414, 0.151, 0.243],
      [4.575, 0.083, 0.382],
    ]) {
      box(y > 4 ? cream : bronze, 2.88, y, z, 5.83, h, d)
      if (s > 0 || y > 3) box(y > 4 ? cream : bronze, 2.882 + s * 2.89, y, -4.25, d, h, 7.61)
    }
    // Narrow panels on both sides of the entrance.
    decal(murals, 0.017, 2.264, s > 0 ? -1.682 : -6.659, 2.536, 4.525, PI / 2)
    if (s === 1)
      for (let i = 0; i < 2; i++) {
        const x = 2.136 + i * 1.91
        box(pine, x, 2.196, -0.513, 1.647, 2.96, 0.149)
        box(windowLight, x, 2.196, -0.603, 1.462, 2.802, 0.036)
        for (let j = -1; j <= 1; j++) box(pine, x + j * 0.47, 2.187, -0.636, 0.047, 2.824, 0.06)
        for (let j = -2; j < 3; j++) box(pine, x, 2.185 + j * 0.49, -0.63, 1.46, 0.041, 0.084)
        box(cream, x, 0.676, -0.631, 1.716, 0.096, 0.362)
      }
    for (let i = 0; i < 28; i++) orb(cream, 2.889 + s * 2.792, 4.33, -7.912 + i * 0.268, 0.261, 0.355, 0.196)
    for (let i = 0; i < 20; i++) orb(cream, 0.266 + i * 0.274, 4.33, z - s * 0.051, 0.19, 0.349, 0.238)
  }
  box(pine, 0.004, 3.756, -4.084, 0.149, 1.734, 2.48)
  decal(carpet, 0.089, 3.795, -4.084, 2.246, 1.347, PI / 2)
  for (const z of [-5.401, -2.768]) box(bronze, 0.027, 1.491, z, 0.147, 2.949, 0.183)
  cyl(bronze, 3.12, 4.558, -4.13, 0.818, 0.042)
  cyl(cream, 3.12, 4.535, -4.13, 0.756, 0.024)
  shade(3.105, 0.077, -4.12, 1.405, 1.271)
  chandelier()
  illuminate(-1)
}
// No teleport. Start on the visitor's side of the opening. In the
// passage the lens tracks along the clear centre line of the doorway.
export function roomTour(camera, start, age) {
  const ease = (t) => {
    const u = Math.min(1, Math.max(0, t))
    return u * u * (3 - 2 * u)
  }
  const glide = ease((age - 0.24) / 4.1),
    look = ease((age - 3.2) / 2.63)
  const anchor =
    start.x < 0.4
      ? { x: -1.82, z: -4.102 }
      : { x: Math.min(start.x, 1.45), z: Math.max(-6.5, Math.min(-1.29, start.z)) }
  const eye = mansion.world(
    anchor.x + (1.021 - anchor.x) * glide,
    anchor.z + (-4.1 - anchor.z) * glide - 0.412 * look,
  )
  const target = mansion.world(5.765 - 2.163 * look, -4.121 + 0.452 * look)
  camera.position.set(eye.x, 1.547 + 0.198 * glide, eye.z)
  camera.lookAt(target.x, 2.241 + 0.241 * glide + 1.024 * look, target.z)
  camera.fov = 67 + 2 * glide - 8 * look
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
