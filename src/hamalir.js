import * as T from 'three'
import { box, cyl, orb, mesh, std, PI, mat, label, paint, tree, vegetation } from './engine.js'
import { lay, Slabs } from './sighthillsSlabs.js'
import { stoneMesh } from './sighthillsStone.js'
import { elevation } from './elevation.js'
import { flights, hamalir, profile, summitY } from './westHill.js'

// After photographs: white limestone, a dark grey green skin of metal plates,
// long ramps of rose brown tuff with pale kerbs, and the tuff relief.
const cream = 0xd2ccc0,
  white = 0xdcd7cb,
  slate = 0x566059,
  copper = 0x84695e,
  kerb = 0xbdb7ab,
  teak = 0x6c4a3b,
  metal = 0x353842
const sides = [-1, 1]
const clock = { value: 0 }
export function hamalirTime(t) {
  clock.value = t
}
function link(a, b, w, h, color, shadow = true) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    l = Math.hypot(dx, dy, dz)
  box(
    color,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
    w,
    h,
    l + 0.027,
    null,
    -Math.asin(dy / l),
    Math.atan2(dx, dz),
    0,
    shadow,
  )
}
// A continuous double-curved surface with a shared grid for ribs and glazing.
let plates
// Overlapping metal plates, drawn once for all roofs.
function skin() {
  plates ??= paint(128, 128, (g) => {
    g.fillStyle = '#ffffff'
    g.fillRect(0, 0, 128, 128)
    for (let j = 0; j < 4; j++)
      for (let i = -1; i < 4; i++) {
        const x = i * 32 + (j % 2) * 16,
          k = ((i + 4) * 7 + j * 5) % 4
        g.fillStyle = ['#f4f6f5', '#e6eae8', '#fbfbfb', '#dde2e0'][k]
        g.fillRect(x, j * 32, 32, 32)
        g.fillStyle = 'rgba(20,26,24,.42)'
        g.fillRect(x, j * 32 + 29, 32, 3)
        g.fillRect(x, j * 32, 1.6, 30)
      }
  })
  plates.wrapS = plates.wrapT = T.RepeatWrapping
  plates.anisotropy = 4
  return plates
}
function shell(point, u, v, tint, cover) {
  const pos = [],
    uv = [],
    index = []
  for (let j = 0; j <= v; j++)
    for (let i = 0; i <= u; i++) {
      const p = pos.length / 3
      pos.push(...point(i / u, j / v))
      if (cover) uv.push((i / u) * cover[0], (j / v) * cover[1])
      if (i * j) index.push(p - u - 2, p - u - 1, p, p - u - 2, p, p - 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  if (cover) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  mesh(g, std(tint, { side: T.DoubleSide, roughness: 0.7, map: cover ? skin() : null }))
}
function ribbon(p, n, w, h, c, shadow = true) {
  let a = p(0)
  for (let i = 1; i <= n; i++) {
    const b = p(i / n)
    link(a, b, w, h, c, shadow)
    a = b
  }
}
function relief(f) {
  // Staggered hammered plates and raised, individually faceted bronze figures.
  let seed = 123
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = -11; i <= 11; i++) {
    const a = i * 0.071,
      z = 76.92 - 39.16 * (1 - Math.cos(a))
    const e = f.shift(39.16 * Math.sin(a), z, -a)
    e.box(teak, 0, 10.48, 0, 2.92, 6.916, 0.52)
    for (let j = 0; j < 6; j++)
      e.box(j % 3 ? 0x815743 : 0x79503e, 0, 7.61 + j * 1.15, 0.289, 2.763, 1.126, 0.178)
    e.box(0xbfb7a9, 0, 13.98, 0.041, 2.873, 0.149, 0.85)
    for (let k = -1; k <= 1; k++) {
      const x = k * 0.878,
        h = 1.044 + random() * 1.94,
        y = 7.66 + random() * 2.39
      const tint = [0x93654d, 0x9c6f56, 0x865a45, 0x8d604a][Math.floor(random() * 4)]
      const d = 0.416 + random() * 0.154
      e.box(tint, x, y + h / 2, d, 0.539, h, 0.356, random() * 0.388 - 0.194)
      e.box(0x9a6e57, x, y + h + 0.272, d + 0.063, 0.364, 0.486, 0.437, 0.477)
      for (let s of sides) {
        e.box(
          tint,
          x + 0.356 * s,
          y + h - 0.284 + random() * 0.39,
          d + 0.042,
          0.181,
          0.946,
          0.228,
          s * (0.256 + random() * 1.3),
        )
        e.box(tint, x + s * 0.247, y - 0.331, d, 0.229, 0.711, 0.287, s * 0.37)
      }
    }
  }
}
function front(f) {
  const frontEdge = (x) => 71.1 + 18.76 * Math.pow(Math.abs(x) / 44, 2)
  const height = (x) => 31 - 8.98 * Math.abs(x / 45) - 17.56 * (x / 45) ** 2
  for (let j = -24; j <= 24; j++) {
    const x = j * 1.83,
      y = height(x),
      z = frontEdge(x)
    if (y < 1) continue
    const e = f.shift(x, z, Math.atan(0.01938 * x))
    // White limestone closes both ends of the front, glass the middle.
    if (Math.abs(j) > 12) {
      e.panel(0, 0, y, 0.001, 2.57, 0xc9c4b9, 34)
      continue
    }
    e.panel(0, 0, y, 0.001, 2.57, 0x5c6b70, 51)
    e.box(0x9b978d, 0.875, y / 2, 0.177, 0.081, y, 0.214)
    for (let level = 2; level < y; level += 2.3) e.box(metal, 0, level, 0.142, 2.566, 0.092, 0.191)
    if (Math.abs(x) < 20) e.box(cream, 0, 20.947, 0.84, 2.19, 2.572, 1.92)
  }
  f.box(0x473e37, 0, 2.788, 72.08, 52.31, 5.59, 1.471)
  f.box(cream, 0, 6.039, 74.7, 66.55, 1.778, 6.38)
  for (let j = -10; j <= 10; j++) {
    const x = j * 2.413
    f.panel(x, 0.119, 4.891, 72.852, 2.303, 0x463e33, 8)
    f.box(0xc58e4b, x - 1.14, 2.426, 72.944, 0.09, 4.824, 0.091)
    if (j % 2 === 0) f.box(0xcda165, x + 0.81, 1.32, 73.022, 0.079, 0.99, 0.098)
  }
  for (let i = -3; i <= 3; i++) f.pillar(i * 9.04, 76.27, 0.027, 5.37, 0.837, cream)
  f.sign(
    label('ԿԱՐԵՆ  ԴԵՄԻՐՃՅԱՆԻ  ԱՆՎԱՆ  ՄԱՐԶԱՀԱՄԵՐԳԱՅԻՆ  ՀԱՄԱԼԻՐ', '#d8ccbd', '#403128', 18),
    0,
    6.079,
    77.927,
    26.693,
    1.393,
  )
  relief(f)
  for (let s of sides) {
    const ramp = (i, v) => [
      s * i * (49 + 9 * v),
      31.42 + 4.36 * Math.sin((v * PI) / 2) - 8.1 * i - 23.26 * i * i,
      71.7 + 36.4 * i * i - v * (71.7 + 66.4 * i * i),
    ]
    shell(ramp, 32, 26, slate, [14, 17])
    ribbon((i) => ramp(i, 0), 40, 1.9, 1.35, white)
    for (let i = 1; i <= 79; i++) {
      const u = i / 80
      ribbon((v) => ramp(u, v), 9, 0.081, 0.12, 0x4b534e, false)
    }
    const ledge = (i, k) => [s * (i * 52.31 + k * 13.94), 34.98 * (1 - i * i) + 1.61, 104.68 * i - k * 7.03]
    shell(ledge, 36, 6, 0x84695e)
    for (let k of [0, 1]) ribbon((i) => ledge(i, k), 40, 1.35, 2.57, kerb)
    for (let j = 0; j < 9; j++) ribbon((i) => ledge(i, (j + 0.5) / 9), 19, 0.087, 0.14, 0x6d564d, false)
    for (let j = -4; j <= 4; j++) {
      const x = s * (43.4 + j * 0.49)
      f.box(cream, x, 4.1, 70.6 + j * 1.22, 2.7, 8.172, 1.57)
    }
  }
  for (let i = -6; i <= 6; i++)
    f.box(0xb28954, i * 0.283, 31.75 + 0.8 * Math.cos(i * 0.23), 72, 0.266, 1.59, 0.236, -i * 0.142)
}
function sideShell(s) {
  // Cantilevered side roofs rise towards their pointed outside tips.
  const wing = (u, v) => {
    const t = 2 * u - 1,
      b = Math.abs(t)
    return [s * (36 + (s > 0 ? 54 : 40) * v * (1 - 0.54 * b)), 18 + 15 * v - (17 + 11 * v) * b * b, 53 * t]
  }
  const wall = (u, v) => {
    const [x, y, z] = wing(u, 0.684)
    return [x - s * 5.5 * (1 - v), y * v, z]
  }
  shell(wing, 42, 18, 0x8d938e)
  shell(wall, 43, 16, 0x454f52)
  ribbon((u) => wing(u, 1), 44, 1.69, 1.71, cream)
  for (let j = 0; j < 42; j++) {
    const u = j / 42
    link(wall(u, 0), wall(u, 1), 0.116, 0.18, metal, false)
    if (j % 3 === 0) link(wing(u, 0.664), wing(u, 1), 0.686, 1.97, white)
  }
  for (let i = 1; i < 7; i++) ribbon((u) => wall(u, i / 7), 32, 0.119, 0.119, metal, false)
  for (let i = 0; i <= 1; i++) link(wing(i, 0), wing(i, 1), 2.21, 2.016, cream)
}
function steps() {
  for (let i = 0; i < flights.length; i++) {
    const { a, b, top, rise, tread, count } = flights[i]
    const end = top - rise * count
    for (const s of sides) {
      for (let j = 0; j < count; j++) {
        const y = top - j * rise,
          z = a + tread * (j + 0.5)
        box(0xa8a298, s * 14.62, y - 0.212, z, 10.25, 0.476, tread + 0.008)
        box(0xc9c3b7, s * 14.62, y - 0.013, z + tread * 0.489, 10.25, 0.071, 0.097, null, 0, 0, 0, false)
      }
      const next = flights[i + 1]?.a || b + 0.43
      box(0xaea89e, s * 14.62, end - 0.167, (b + next) / 2, 10.25, 0.386, next - b + 0.01)
      for (const x of [9.513, 19.77]) {
        link([s * x, top + 0.29, a], [s * x, end + 0.29, b], 0.444, 0.71, cream)
        box(cream, s * x, end + 0.27, (b + next) / 2, 0.466, 0.651, next - b)
      }
      for (let j = 0; j < 2; j++) {
        const d = a + (b - a) * (0.06 + j * 0.5),
          y = profile(d)
        ribbon((v) => [s * (19.73 - 2.42 * v * v), y + 5.414 * (2 * v - v * v), d], 11, 0.097, 0.113, metal)
        box(mat.bulb, s * 17.32, y + 5.343, d, 1.054, 0.182, 0.367)
      }
    }
  }
}
function cascade() {
  const water = new T.ShaderMaterial({
    uniforms: { time: clock },
    side: T.DoubleSide,
    vertexShader: `varying vec2 pos;void main(){pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 pos;uniform float time;
  void main(){
    vec2 cell=mod(pos,2.)-1.;
    float ripple=sin(length(cell)*24.-time*5.+.83*sin(pos.y*9.+pos.x*6.+time));
    float light=.06*ripple+.17*pow(max(0.,ripple),6.)+.31*exp(-6.*length(cell));
    gl_FragColor=vec4(vec3(.132,.434,.492)+light,1.);
  }`,
  })
  for (let [i, { a, b, top, rise, count }] of flights.entries()) {
    const y = top - rise * count * 0.58 + 0.127,
      z = (a + b) / 2
    const width = i % 3 ? 14 : 10
    const basin = b - a - 2.23
    box(0x8b867e, 0, y - 1.632, z, 18.99, 3.19, b - a + 2.14)
    mesh(new T.PlaneGeometry(width, basin), water, 0, y, z).rotation.x = -PI / 2
    for (let side of sides) {
      box(cream, side * (width * 0.5 + 0.241), y + 0.057, z, 0.493, 0.277, basin + 0.93)
      box(cream, 0, y + 0.081, z + side * (basin / 2 + 0.216), width, 0.262, 0.483)
    }
    if (i % 3 === 0) {
      for (let k = -3; k <= 3; k++) {
        box(0x67635d, k * 2, y + 0.811, z - 5, 1.477, 1.74, 1.6)
        box(white, k * 2, y + 1.769, z - 4.829, 1.68, 0.207, 2.09)
        box(0x78b6bb, k * 2, y + 0.845, z - 3.76, 0.97, 1.687, 0.07)
      }
    } else {
      for (let j = -width / 2 + 1; j < width / 2; j += 2)
        for (let k = -3; k <= 3; k += 2) {
          cyl(0x9dddeb, j, y + 0.366, z + k, 0.036, 0.814)
          orb(0xe8f6f2, j, y + 0.786, z + k, 0.126, 0.138, 0.12)
        }
    }
    for (let side of sides) if (i % 2) box(0x8f7265, side * 7.77, y + 0.208, z, 1.366, 0.692, 4.36)
  }
}
export function sportsHall(f) {
  steps()
  cascade()
  front(f)
  for (let s of sides) sideShell(s)
  back(f)
  pavement()
  park()
}
// Behind, a pointed dome of the same plates comes down to the ground. A glass
// lift climbs its middle, with a row of round windows on both sides.
const dome = (r, a) => [53 * r * Math.sin(a), 35.2 * (1 - Math.pow(r, 2.4)), -4 - 97 * r * Math.cos(a)]
function back(f) {
  const rear = f.shift(0, -106, PI)
  for (const s of sides) {
    shell((i, k) => dome(k, s * i * PI * 0.5), 26, 20, slate, [20, 26])
    for (let i = 1; i < 14; i++) ribbon((v) => dome(0.06 + 0.94 * v, (s * i * PI) / 28), 10, 0.16, 0.2, 0x4d5650, false)
    // The ramps leave the dome at half its height, as seen from the park.
    const run = (i, k) => [s * (i * 58 + k * 13.94), 27 * (1 - Math.pow(i, 1.4)) + 1.61, -98 * i + k * 7.03]
    shell(run, 28, 5, copper)
    for (let k of [0, 1]) ribbon((i) => run(i, k), 32, 1.59, 2.48, kerb)
    for (let j = -3; j <= 3; j++) cyl(0x6b6862, j * 1.791 + s * 34.7, 4.231, -77, 0.578, 8.462)
  }
  // The lift: a strip of glass on the back of the dome, wider than deep.
  const strip = (u, v) => {
    const [, y, z] = dome(0.1 + 0.9 * v, 0)
    return [(u - 0.5) * 4.4, y + 0.55, z - 0.75]
  }
  const glass = strip
  shell(glass, 1, 18, 0x9fb0ab)
  for (const x of [0, 0.5, 1]) ribbon((v) => strip(x, v), 14, x === 0.5 ? 0.12 : 0.32, 0.5, x === 0.5 ? 0x4b534e : 0xb9b6ad)
  for (let j = 1; j < 18; j++) link(strip(0, j / 18), strip(1, j / 18), 0.1, 0.3, 0x4b534e, false)
  for (let j = -7; j <= 7; j++) {
    if (Math.abs(j) < 2) continue
    const [x, y, z] = dome(0.55, j * 0.075)
    box(0xb9b6ad, x, y + 0.1, z - 0.1, 1.25, 1.05, 0.7, null, 0.5, j * -0.075)
    box(0x20272a, x, y + 0.14, z - 0.2, 0.9, 0.72, 0.7, null, 0.5, j * -0.075)
  }
  // The low building along the foot, with long level bands.
  rear.box(0x8b887f, 0, 2.6, 0.6, 88, 5.2, 9.4)
  rear.box(cream, 0, 5.3, 1.2, 91.2, 0.9, 11.4)
  rear.box(0x7b6156, 0, 3.55, 5.5, 88.3, 0.5, 0.5)
  for (let j = -18; j <= 18; j++) rear.panel(j * 2.391, 0.35, 3.2, 5.34, 2.229, 0x4d5a5e, 51)
  rear.box(cream, 0, 3.6, 7.4, 16, 0.4, 4.6)
  for (const x of [-7, -2.4, 2.4, 7]) rear.box(cream, x, 1.7, 9.2, 0.5, 3.4, 0.5)
}
// Garden slabs of many corners in rose, grey blue and ochre, as on the photographs.
function pavement() {
  const b = new Slabs(),
    ring = [],
    step = PI / 36
  for (let a = 0.27 * PI; a <= 0.7301 * PI; a += step) ring.push([100.5 * Math.cos(a), 100.5 * Math.sin(a)])
  const edge = [-44, -33, -22, -11, 0, 11, 22, 33, 44].map((x) => [x, 71.4 + 18.4 * Math.pow(Math.abs(x) / 44, 2)])
  b.floor([...ring, ...edge], 0.03, lay.crazy, 0x8c8680)
  stoneMesh(b, 'Square in front of the sports hall', false).userData.range = 420
}
// The park behind: a low wall around the empty basin, trees on both sides.
function park() {
  const lift = (x, z) => {
    const p = hamalir.world(x, z)
    return elevation(p.x, p.z) - summitY
  }
  for (const s of sides) {
    for (let j = 0; j < 7; j++) {
      const z = -148 - j * 4
      box(0x85817a, s * 12.4, lift(s * 12.4, z) + 0.1, z, 0.5, 0.66, 4.02)
    }
    for (let j = 0; j < 5; j++) {
      const x = -10 + j * 5,
        z = -160 + s * 14
      box(0x85817a, x, lift(x, z) + 0.1, z, 5.02, 0.6, 0.5)
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (26.5 + (j % 2) * 1.5),
        z = -131 - j * 17
      tree(x, lift(x, z) - 0.1, z, [9.5, 7.4, 11, 8.2][(j + (s > 0 ? 1 : 0)) % 4], s < 0 && j % 2 === 0 ? 2 : [4, 1, 7][j % 3], j * 1.3, false)
      vegetation.at(-1).userData.site = hamalir.world(x, z)
    }
  }
}
