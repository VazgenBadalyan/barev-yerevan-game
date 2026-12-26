import { box, cyl, orb, cone, paint, label, std, shade, PI } from './engine.js'
import { homeland, joy, pioneer, bore, portals, railHeights } from './railwayPlan.js'
import { elevation } from './elevation.js'
import { Stone } from './stonework.js'
const peach = 0xdea678,
  tuff = 0xd69b72,
  pale = 0xffebca,
  slate = 0x655c56,
  zinc = 0xa1a09c,
  bronze = 0x745235
const pair = [-1, 1]
const roofs = (f, cx, z, w, d, y, h, color = zinc) => {
  const a = w / 2,
    b = d / 2,
    c = Math.max(0, a - b),
    r = [
      [cx - a, y, z - b],
      [cx - a, y, z + b],
      [cx + a, y, z + b],
      [cx + a, y, z - b],
    ]
  const l = [cx - c, y + h, z],
    u = [cx + c, y + h, z]
  f.quad([r[0], r[1], l, l], 21, color, null, 0.74)
  f.quad([r[1], r[2], u, l], 21, color, null, 0.84)
  f.quad([r[2], r[3], u, u], 21, color, null, 0.71)
  f.quad([r[3], r[0], l, u], 21, color, null, 0.85)
  f.box(slate, cx, y, z, w, 0.181, d)
  f.box(pale, cx, y - 0.201, z, w - 0.18, 0.251, d - 0.219)
  for (let side of pair)
    for (let k = -1; k <= 1; k++) {
      const x = cx + k * c
      f.quad(
        [
          [x - 0.036, y, z + side * b],
          [x + 0.036, y, z + side * b],
          [x + 0.036, y + h + 0.034, z],
          [x - 0.036, y + h + 0.034, z],
        ],
        21,
        slate,
      )
    }
}
// Open arched soffits with the depth of each stone reveal modelled separately.
function arcade(f, x, y, spring, r, d, tint = peach) {
  const side = (a, v, z) => [x + Math.cos(a) * v, spring + Math.sin(a) * v, z]
  for (let j = 0; j < 18; j++) {
    const a = (PI * j) / 18,
      b = a + PI / 18
    const u = side(a, r, 0),
      v = side(b, r, 0),
      z = 0.029
    f.quad([u, v, [v[0], y, 0], [u[0], y, 0]], 1, tint)
    f.quad([side(a, r, -d), side(b, r, -d), v, u], 1, tint, null, 0.55)
    f.quad(
      [side(a, r, z), side(b, r, z), side(b, r + 0.105, z), side(a, r + 0.105, z)],
      1,
      j % 2 ? pale : 0xe7c8ab,
    )
  }
}
function roundLight(f, x, y, z, r, mat) {
  f.sign(mat, x, y, z, r * 2, r * 2)
}
function clock() {
  return std(0xffffff, {
    map: paint(384, 384, (c) => {
      c.translate(192, 192)
      for (let [r, color] of [
        [191, '#624933'],
        [179, '#e3b56a'],
        [167, '#fff4d9'],
      ]) {
        c.beginPath()
        c.arc(0, 0, r, 0, 2 * PI)
        c.fillStyle = color
        c.fill()
      }
      c.fillStyle = '#66372a'
      for (let j = 0; j < 60; j++) {
        c.rotate(PI / 30)
        c.fillRect(j % 5 ? -2 : -5, -159, j % 5 ? 4 : 10, j % 5 ? 10 : 26)
      }
      for (let [a, l] of [
        [1.14, 91],
        [-1.76, 139],
      ]) {
        c.save()
        c.rotate(a)
        c.fillRect(-6, -l, 12, l + 19)
        c.restore()
      }
      c.fillRect(-10, -10, 20, 20)
    }),
    transparent: true,
    alphaTest: 0.4,
  })
}
function fan() {
  const map = paint(640, 320, (c) => {
    c.translate(320, 320)
    for (let j = 0; j < 3; j++) {
      const radius = 319 - j * 89,
        n = j === 0 ? 23 : j === 1 ? 17 : 9
      for (let i = 0; i < n; i++) {
        const a = PI * (1 + i / n)
        c.beginPath()
        c.moveTo(0, 0)
        c.arc(0, 0, radius, a, a + PI / n)
        c.closePath()
        c.fillStyle = ['#34698b', '#49baca', '#e5a843', '#2e4977', '#749f5b', '#89bec9', '#b05f42'][
          ((i + 3) * 3 + j) % 7
        ]
        c.fill()
        c.strokeStyle = '#152938'
        c.lineWidth = 7
        c.stroke()
      }
      c.beginPath()
      c.arc(0, 0, radius - 1, PI, PI * 2)
      c.stroke()
    }
    c.fillStyle = '#f3cc75'
    c.beginPath()
    c.arc(0, 0, 56, PI, PI * 2)
    c.fill()
  })
  return std(0xffffff, { map, emissiveMap: map, emissive: 0x76664c, alphaTest: 0.25, transparent: true })
}
function rail(f, w, y, z, n) {
  f.box(pale, 0, y + 0.064, z, w, 0.129, 0.239)
  f.box(pale, 0, y + 0.902, z, w, 0.106, 0.232)
  for (let j = 0; j <= n; j++) {
    const x = w * (j / n - 0.5)
    if (j % 6 === 0) {
      f.box(pale, x, y + 0.519, z, 0.185, 1.019, 0.243)
      continue
    }
    f.box(pale, x, y + 0.481, z, 0.069, 0.758, 0.078)
    f.box(pale, x, y + 0.314, z, 0.129, 0.233, 0.124)
    f.box(pale, x, y + 0.71, z, 0.099, 0.132, 0.107)
  }
}
function hayrenik(f, outline, level, arch) {
  const light = fan(),
    watch = clock()
  f.box(peach, 0, 3.7, -6.071, 17.11, 7.66, 12.149)
  f.box(tuff, 0, 8.23, -6.064, 8.23, 5.112, 12.23)
  const crown = f.shift(0, -6.04)
  roofs(f, 0, -6.04, 18.201, 12.969, 7.68, 1.187)
  roofs(f, 0, -6.04, 9.29, 13.142, 11.046, 1.183)
  crown.box(tuff, 0, 12.376, 0, 4.199, 5.573, 4.199)
  roofs(f, 0, -6.04, 4.834, 4.834, 15.089, 1.123, slate)
  cone(0xa6abb3, 0, 17.799, -6.04, 1.372, 4.86)
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2,
      e = crown.shift(-Math.sin(a) * 2.117, Math.cos(a) * 2.117, a)
    e.panel(0, 11.223, 14.879, 0.012, 4.25, tuff)
    for (let s of pair) e.box(peach, s * 1.978, 13.478, 0.058, 0.204, 3.221, 0.197)
    arch(e, 0, 12.019, 13.316, 1.161, 0.156, pale, 0xc88368)
    roundLight(e, 0, 13.332, 0.256, 1.029, watch)
  }
  cyl(bronze, 0, 20.271, -6.04, 0.05, 1.689)
  orb(0xe5b956, 0, 20.887, -6.04, 0.143)
  for (let side of pair) {
    const front = side > 0 ? f : f.shift(0, -12.138, PI)
    const base = side > 0 ? 1.32 : 0.16
    front.panel(0, 0.013, 7.449, 0.026, 17.121, peach)
    front.panel(0, 0, base, 0.064, 17.123, 0x9b705b, 22)
    for (let s of pair) {
      const x = 1.734 * s
      arch(front, x, base, 4.192, 1.469, 0.146, pale, 0x463431)
      front.panel(x, base, 4.194, 0.223, 2.832, 0x312927, 21)
      for (let j of pair) {
        front.panel(x + j * 0.684, base + 0.113, 3.943, 0.246, 1.254, 0x85624a, 25)
        front.box(0x34272a, x + j * 0.667, 3.418, 0.268, 0.89, 0.814, 0.032)
        front.box(bronze, x + j * 0.15, 2.379, 0.321, 0.067, 0.507, 0.068)
      }
      front.sign(light, x, 4.931, 0.303, 2.911, 1.456)
      front.pillar(3.412 * s, 0.282, base, 4.23, 0.21, pale)
      for (let j of [-1, 0, 1]) {
        const x = s * (6.23 + j * 0.817)
        front.window(x, 2.046, 5.303, 0.711, 0.099, 7 + j, false)
        front.box(pale, x, 3.666, 0.21, 0.051, 3.2, 0.057)
      }
      front.box(pale, s * 6.235, 1.99, 0.154, 2.717, 0.204, 0.358)
    }
    front.pillar(0, 0.244, base, 4.184, 0.188, pale)
    front.sign(label('Հ Ա Յ Ր Ե Ն Ի Ք', '#724930', '#ffebbb', 8), 0, 6.368, 0.178, 5.766, 0.703)
    front.box(pale, 0, 7.369, 0.34, 8.83, 0.299, 1.49)
    front.panel(0, 7.492, 10.828, 0.071, 8.231, tuff)
    for (let j = -1; j <= 1; j++) arch(front, j * 2.206, 7.56, 9.407, 0.871, 0.133, pale, 0x524039)
    rail(front, 7.634, 7.511, 1.006, 36)
    for (let j = -2; j <= 2; j++) front.box(pale, j * 1.536, 7.055, 0.44, 0.292, 0.428, 0.941)
  }
  for (let s of pair) {
    const x = s * 10.882
    f.box(0xab8574, x, 0.582, -7.129, 4.711, 1.47, 14.166)
    f.box(pale, x, 1.342, -7.094, 4.762, 0.134, 14.199)
    roofs(f, x, -7.06, 5.471, 14.974, 6.812, 1.074)
    for (let side of pair) {
      const e = f.shift(x, side === 1 ? -0.039 : -14.145, side === 1 ? 0 : PI)
      for (let j of [-1, 1]) arcade(e, j * 1.166, 6.679, 5.332, 1.178, 0.413)
      for (let j of [-1, 0, 1]) e.pillar(2.337 * j, -0.207, 1.356, 5.356, 0.176, pale)
      rail(e, 4.593, 1.43, -0.199, 18)
    }
    const e = f.shift(s * 13.199, -7.09, (-s * PI) / 2)
    for (let k = -2; k <= 2; k++) arcade(e, k * 2.786, 6.741, 5.125, 1.397, 0.429)
    for (let k = -2.5; k < 3; k++) e.pillar(k * 2.793, -0.191, 1.357, 5.177, 0.203, pale)
    rail(e, 13.938, 1.432, -0.188, 54)
  }
  for (let i = 0; i < 8; i++) {
    const z = 5.51 - 0.397 * (i + 0.5),
      h = 0.165 * (i + 1)
    f.box(0xb59781, 0, h * 0.5, z, 6.536, h, 0.4)
    f.box(0xe7c9a9, 0, h - 0.033, z + 0.028, 6.574, 0.076, 0.418)
    for (let s of pair) f.box(pale, s * 3.228, h - 0.05, z, 0.302, 0.742, 0.408)
  }
  f.box(0xd6b69b, 0, 0.626, 1.126, 6.636, 1.388, 2.365)
  for (let s of pair) {
    const x = s * 3.275
    f.box(pale, x, 1.043, 1.614, 0.318, 1.531, 2.221)
    f.box(pale, x, 1.837, 1.622, 0.419, 0.142, 2.439)
  }
}
function stopHouse(f, outline, h, name, color) {
  const trim = 0xe7d7bd
  outline(h, color, (e, w) => {
    if (w < 3) return
    const n = Math.max(1, Math.round(w / 3.274))
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w
      e.window(x, 0.933, 3.392, Math.min(1.65, (w / n) * 0.7), 0.11, i, false)
      e.box(0x513b2b, x, 0.877, 0.163, 1.931, 0.129, 0.322)
    }
    e.panel(0, 3.916, 4.193, 0.103, w, trim, 3)
  })
  f.box(0x473a36, 0, 3.769, 0.878, 8.533, 0.173, 2.116)
  f.sign(label(name, '#234842', '#ffebc2', 6), 0, 4.47, 0.197, 5.158, 0.859)
  for (let s of pair) f.pillar(s * 3.557, 1.651, 0, 3.746, 0.135, trim)
  f.panel(0, 0, 3.58, 0.29, 2.48, 0x664336, 25)
  f.box(pale, 0, 1.665, 0.363, 0.09, 3.337, 0.057)
}
function trainBore(f) {
  // A real opening runs the length of the stone shell.
  const r = 2.362,
    h = 2.325,
    L = 40.85
  for (let s of pair) f.box(0x5e5047, s * 4.194, 2.32, L / 2, 3.709, 5.532, L)
  f.box(0x746558, 0, 5.374, L / 2, 12.033, 1.254, L)
  for (let i = 0; i < 20; i++) {
    let a = (i * PI) / 20,
      b = a + PI / 20
    const edge = (u, z) => [Math.cos(u) * r, h + Math.sin(u) * r, z]
    f.quad([edge(a, 0), edge(b, 0), edge(b, L), edge(a, L)], 21, i % 2 ? 0x413e3b : 0x4d4843)
  }
  for (let i = 0; i <= 2; i++) {
    f.box(0xffe0a6, 0, h + r - 0.078, (L * (i + 0.5)) / 3, 0.318, 0.083, 0.657)
  }
  for (let s of pair) {
    const e = f.shift(0, s === 1 ? L : 0, s === 1 ? 0 : PI)
    arcade(e, 0, 6.302, h, r, 0.263, 0xab8d71)
    for (let side of pair) {
      e.panel(side * 4.21, -0.254, 6.287, 0.032, 3.69, 0xb39379, 22)
      e.box(tuff, side * (r + 0.124), h * 0.5, 0.073, 0.218, h, 0.213)
    }
    e.box(0x977459, 0, 6.337, 0, 12.408, 0.361, 0.668)
    e.sign(label('1956', '#655247', '#eed9b3', 2.18), 0, 5.497, 0.113, 1.313, 0.61)
  }
}
const site = (i, frame, draw) => [i, frame.origin.x + 6000, frame.origin.z - 3000, frame.angle, draw]
export function railwayModels(arch) {
  return [
    site(223848657, homeland, (f, o, l) => hayrenik(f, o, l, arch)),
    site(419019122, joy, (f, o) => {
      stopHouse(f, o, railHeights.get(419019122), 'ՈՒՐԱԽՈՒԹՅՈՒՆ', 0xdaaa7a)
      roofs(f, 0, -4.225, 11.59, 9.538, 5.941, 1.896, 0x436458)
    }),
    site(842336049, pioneer, (f, o) => {
      stopHouse(f, o, 6.4, 'ՊԻՈՆԵՐԱԿԱՆ', 0xbf8565)
      roofs(f, 0, -5.243, 30.12, 11.726, 6.604, 2.544, 0x796453)
    }),
    site(1150316341, bore, trainBore),
  ]
}
export function underpasses(build, stone) {
  return portals.map((site, i) =>
    build(site, 'Կոնդի թունել', () => {
      const b = new Stone(stone, false, 0, (x, z) => ({ x, z }))
      const f = b.frame(0, 0)
      f.box(0x605755, 0, 2.173, -0.916, 6.247, 4.788, 1.872)
      f.panel(0, -0.234, 4.623, 0.046, 6.236, 0xc4a488, 22)
      const r = 1.914
      // The tunnel behind the arch, drawn as it is seen from the pavement: five lengths of
      // vault, each smaller and darker, with a lamp in the crown.
      const eye = 1.55,
        far = [1, 0.74, 0.55, 0.41, 0.31, 0.23]
      const rim = [[r, -0.127], ...Array.from({ length: 13 }, (_, k) => [r * Math.cos((k * PI) / 12), 2.183 + r * Math.sin((k * PI) / 12)]), [-r, -0.127]]
      const inner = (k, j) => [rim[k][0] * far[j], eye + (rim[k][1] - eye) * far[j], 0.068]
      const shade = (hex, by) => [16, 8, 0].reduce((sum, n) => sum | (Math.round(((hex >> n) & 255) * by) << n), 0)
      for (let j = 0; j < 5; j++) {
        const dark = [1, 0.74, 0.54, 0.38, 0.26][j]
        for (let k = 0; k < rim.length; k++) {
          const n = (k + 1) % rim.length,
            floor = n === 0,
            up = Math.sin((Math.min(12, Math.max(0, k - 0.5)) * PI) / 12)
          f.quad([inner(k, j), inner(n, j), inner(n, j + 1), inner(k, j + 1)], 21, shade(floor ? 0x5b5751 : 0x7c6c5a, dark * (floor ? 1 : 0.72 + 0.28 * up)))
        }
      }
      // Its far end lies in the dark.
      for (let k = 0; k < rim.length; k++) f.quad([[0, eye, 0.068], inner(k, 5), inner((k + 1) % rim.length, 5), [0, eye, 0.068]], 21, 0x14110f)
      for (let k = 0; k < 24; k++) {
        const a = (k * PI) / 24,
          d = ((k + 1) * PI) / 24
        const at = (u, r, z) => [r * Math.cos(u), 2.183 + r * Math.sin(u), z]
        f.quad(
          [at(a, r, 0.106), at(a, r + 0.371, 0.106), at(d, r + 0.371, 0.106), at(d, r, 0.106)],
          1,
          k % 2 ? 0xd4b599 : 0xae8e71,
        )
      }
      for (let s of pair) {
        f.box(tuff, s * 2.114, 1.071, 0.116, 0.351, 2.255, 0.301)
        f.box(0x3b3937, s * 1.651, 0.434, 0.82, 0.119, 0.949, 0.119)
        f.box(0xeab74f, s * 1.651, 0.728, 0.82, 0.122, 0.072, 0.121)
      }
      f.box(slate, 0, 4.671, -0.813, 6.559, 0.222, 2.244)
      f.sign(
        label(i ? 'ՍԱՐՅԱՆ   •   SARYAN' : 'ՄԱՆԿԱԿԱՆ ԵՐԿԱԹՈՒՂԻ    •    RAILWAY', '#195754', '#fff4c9', 8.78),
        0,
        4.939,
        0.304,
        4.592,
        0.581,
      )
      for (let i = 0; i < 5; i++) {
        const s = (far[i] + far[i + 1]) / 2
        f.box(0xf3dca8, 0, eye + (2.183 + r - eye) * s, 0.075, 0.42 * s, 0.09 * s, 0.03)
      }
      // The back and the ends stand on the pavement of Saryan Street: the same stone, a
      // darker foot, and on the back a walled up arch as wide as the open one in front.
      const back = f.shift(0, -1.852, PI)
      for (const [e, w] of [
        [back, 6.236],
        [f.shift(3.124, -0.916, -PI / 2), 1.86],
        [f.shift(-3.124, -0.916, PI / 2), 1.86],
      ]) {
        e.panel(0, -0.234, 4.56, 0.026, w, 0xc4a488, 22)
        e.panel(0, -0.234, 0.62, 0.05, w, 0x86705f, 22)
      }
      for (let k = 0; k < 14; k++) {
        const [u, v] = [k, k + 1].map((n) => (n * PI) / 14)
        const at = (a, r) => [r * Math.cos(a), 2.183 + r * Math.sin(a), 0.074]
        back.quad([at(u, r), at(u, r + 0.371), at(v, r + 0.371), at(v, r)], 1, k % 2 ? 0xd4b599 : 0xae8e71)
      }
      for (let s of pair) back.panel(s * (r + 0.186), 0.62, 2.183, 0.074, 0.371, 0xc3a285, 1)
      b.finish('Pedestrian arch')
    }),
  )
}
