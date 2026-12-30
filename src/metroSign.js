// The street sign of the metro as it stands at the stairs today: two thin posts that meet
// in a half-round head, a white field with the blue emblem and a blue plate "METRO".
// Drawn after photos of Republic Square and Yeritasardakan.
//
//   metroSign(x, z, yaw, { y, one })     inside a draw() of places.js or civic.js, in its metres
//   metroSignAt(f, x, z, turn, { y, one })   the same in a frame f of stonework.js
//
// Both sides carry the emblem. At yaw 0 they look to +z and -z. y is the ground there.
// one: true stands on a single post in the middle, as at Yeritasardakan. All signs of the
// city share one shape and one material, so a place pays one draw call however many it has.
import * as T from 'three'
import { paint, shape, solid } from './engine.js'
import { evening } from './squareShow.js'

const { PI, cos, sin, hypot } = Math
const size = [0.76, 0.13], // over the posts, and how deep they are
  bar = 0.075, // the posts, seen from the front
  box = [0.84, 0.27], // the head on a single post is a wider and deeper box
  plate = [1.93, 2.15], // the blue plate, metres above the ground
  crown = 2.62 // from here the head is round
const grey = 0x8b9ba3,
  white = 0xf0f2ee,
  blue = 0x1f3f9b,
  edge = 0x152b70,
  concrete = 0xa39f96

// The emblem in hundredths of the field, x to the right and y up, from its middle.
const bend = (points) => new T.SplineCurve(points.map(([x, y]) => new T.Vector2(x, y))).getPoints(points.length * 2)
const ring = () => [
  ...bend([[47, 26], [31, 34], [10, 37], [-11, 33], [-31, 22], [-43, 9], [-47.5, -5], [-45, -18], [-36, -28], [-22, -33], [-6, -31], [10, -21], [20, -9], [27, -2]]),
  ...[[35, -1], [38, 4], [24, 3.4]].map(([x, y]) => new T.Vector2(x, y)),
  ...bend([[24, 3.4], [16, -8], [5, -19], [-9, -25.5], [-23, -26.5], [-34, -22], [-41, -12], [-42, -2], [-37, 9], [-25, 19.5], [-9, 28.5], [10, 32], [28, 29.5], [38, 25.5]]).slice(1),
]
const swing = () => [
  ...[[-21, 18], [-1.5, 19.6]].map(([x, y]) => new T.Vector2(x, y)),
  ...bend([[-15, -10.5], [-5, -8], [4, -1.5], [11.5, 9.5], [17, 21]]),
  ...[[47, 23], [42, 12], [18.6, 11.5]].map(([x, y]) => new T.Vector2(x, y)),
  ...bend([[18.6, 11.5], [12, 1.5], [2, -10.5], [-10, -17.5], [-24, -19.5], [-36.5, -17.2]]).slice(1),
]

const shapes = new Map()
export function signGeometry(one = false) {
  if (shapes.has(one)) return shapes.get(one)
  const [wide, deep] = one ? box : size, inside = wide / 2 - bar
  const pos = [], tint = [], uv = [], glow = [], index = [], c = new T.Color()
  // The picture has the word below and plain white above, for everything with one colour.
  const put = (x, y, z, colour, shine, u = 0.5, v = 0.9) => {
    pos.push(x, y, z)
    c.setHex(colour)
    tint.push(c.r, c.g, c.b)
    uv.push(u, v)
    glow.push(shine)
    return pos.length / 3 - 1
  }
  // Corners against the clock, seen from the side that shows.
  const quad = (a, b, d, e, colour, shine = 0, at) => {
    const n = [a, b, d, e].map((p, i) => put(...p, colour, shine, ...(at?.[i] ?? [])))
    index.push(n[0], n[1], n[2], n[0], n[2], n[3])
  }
  const block = (x, y, z, w, h, d, colour) => {
    const [l, r, lo, hi, b, f] = [x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2]
    quad([l, lo, f], [r, lo, f], [r, hi, f], [l, hi, f], colour)
    quad([r, lo, b], [l, lo, b], [l, hi, b], [r, hi, b], colour)
    quad([r, lo, f], [r, lo, b], [r, hi, b], [r, hi, f], colour)
    quad([l, lo, b], [l, lo, f], [l, hi, f], [l, hi, b], colour)
    quad([l, hi, f], [r, hi, f], [r, hi, b], [l, hi, b], colour)
    quad([l, lo, b], [r, lo, b], [r, lo, f], [l, lo, f], colour)
  }
  const low = one ? plate[0] - bar : 0.1
  for (const s of [-1, 1]) block(s * (wide / 2 - bar / 2), low, 0, bar, crown - low, deep, grey)
  // The round head, and the bar under the plate.
  const steps = 14
  const at = (i, r, z) => [r * cos((PI * i) / steps), crown + r * sin((PI * i) / steps), z]
  for (let i = 0; i < steps; i++) {
    const o = wide / 2
    for (const [z, a, b] of [[deep / 2, i, i + 1], [-deep / 2, i + 1, i]]) quad(at(a, inside, z), at(a, o, z), at(b, o, z), at(b, inside, z), grey)
    quad(at(i, o, deep / 2), at(i, o, -deep / 2), at(i + 1, o, -deep / 2), at(i + 1, o, deep / 2), grey)
    quad(at(i + 1, inside, deep / 2), at(i + 1, inside, -deep / 2), at(i, inside, -deep / 2), at(i, inside, deep / 2), grey)
  }
  block(0, plate[0] - bar, 0, inside * 2, bar * 0.8, deep * 0.8, grey)
  if (one) {
    block(0, 0.06, 0, 0.11, plate[0] - bar - 0.06, 0.11, grey)
    block(0, 0, 0, 0.42, 0.06, 0.42, grey)
  } else block(0, 0, 0, wide + 0.24, 0.1, 0.34, concrete)
  const middle = (crown + inside + plate[1]) / 2 - 0.015
  for (const s of [1, -1]) {
    const face = s * (deep / 2 - 0.025)
    // The white field, a flat fan.
    const heart = put(0, crown, face, white, 1)
    const line = [[inside, plate[1]], ...Array.from({ length: steps + 1 }, (_, i) => [inside * cos((PI * i) / steps), crown + inside * sin((PI * i) / steps)]), [-inside, plate[1]], [inside, plate[1]]].map(([x, y]) => put(x * s, y, face, white, 1))
    for (let i = 1; i < line.length; i++) index.push(heart, line[i - 1], line[i])
    const w = inside * s
    quad([-w, plate[0], face], [w, plate[0], face], [w, plate[1], face], [-w, plate[1], face], 0xffffff, 0.85, [[0, 0], [1, 0], [1, 0.75], [0, 0.75]])
    // The emblem stands out a little and throws its edge to the side.
    const unit = (inside * 2) / 100, front = face + s * 0.032
    for (const outline of [ring(), swing()]) {
      const flat = outline.map((p) => [p.x * unit * s, middle + p.y * unit])
      const first = flat.map(([x, y]) => put(x, y, front, blue, 0.6))[0]
      for (const [a, b, d] of T.ShapeUtils.triangulateShape(outline, [])) {
        const p = outline[a], q = outline[b], r = outline[d], turns = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x) > 0
        index.push(first + a, ...(turns ? [first + b, first + d] : [first + d, first + b]))
      }
      const round = T.ShapeUtils.area(outline) > 0
      for (let i = 0; i < flat.length; i++) {
        let p = flat[i], q = flat[(i + 1) % flat.length]
        if (hypot(p[0] - q[0], p[1] - q[1]) < 1e-5) continue
        if (round !== s > 0) [p, q] = [q, p]
        if (s < 0) [p, q] = [q, p]
        quad([...p, face], [...q, face], [...q, front], [...p, front], edge, 0.15)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('shine', new T.Float32BufferAttribute(glow, 1))
  g.setIndex(index)
  g.computeVertexNormals()
  g.name = 'metro sign'
  shapes.set(one, g)
  return g
}

let material
export function signMaterial() {
  if (material) return material
  const map = paint(256, 128, (c, w, h) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#24449f'
    c.fillRect(0, h * 0.25, w, h * 0.75)
    c.fillStyle = '#f4f6f4'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = `900 ${Math.round(h * 0.45)}px "Inter Variable","Inter",Arial,sans-serif`
    c.fillText('METRO', w / 2, h * 0.64, w * 0.84)
    // Four screws hold the plate.
    c.fillStyle = '#16295f'
    for (const x of [0.035, 0.965]) for (const y of [0.32, 0.93]) c.fillRect(w * x - 2, h * y - 2, 4, 4)
  })
  material = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.46, metalness: 0.05 })
  material.name = 'metro sign'
  // The box behind the white field is lit after dark.
  material.onBeforeCompile = (s) => {
    s.uniforms.dusk = evening
    s.vertexShader = 'attribute float shine; varying float shown;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n shown=shine;')
    s.fragmentShader = 'uniform float dusk; varying float shown;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*shown*dusk*.95;')
  }
  material.customProgramCacheKey = () => 'metro sign'
  return material
}

export function metroSign(x, z, yaw = 0, { y = 0, one = false } = {}) {
  shape(signGeometry(one), signMaterial(), x, y, z, 0, yaw)
  // A narrow wall across the way, whichever way the sign is turned.
  const w = one ? 0.24 : size[0] + 0.12
  const wall = solid(x, z, w, 0.3, y, 3)
  wall.angle = -yaw
  return wall
}
export function metroSignAt(f, x, z, turn = 0, options) {
  const [X, Z] = f.point(x, z)
  return metroSign(X, Z, f.yaw + turn, options)
}
