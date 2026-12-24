import * as T from 'three'
import { Stone, masonry } from './stonework.js'
import { mat, box, cyl, shade, orb, std, decal, mesh, label, paint, paintNow, PI, TAU, rnd } from './engine.js'
import {
  hotelOutline,
  hotelSite,
  seats,
  reception,
  lobbyHeight,
  notebook,
  treesInYard,
  topiary,
} from './nalbandyanPlan.js'

const cream = 0xe4d1ae,
  brass = 0xb88953,
  dark = 0x343336,
  oak = 0x835336,
  bone = 0xfff5d7
const sides = [-1, 1]
const lamp = () => std(0xffedcc, { emissive: 0xffe4a1, emissiveIntensity: 1.23 })
function hotelMark(indoor) {
  const map = paint(512, 334, (c, w, h) => {
    if (!indoor) {
      c.beginPath()
      c.moveTo(256, 1)
      c.lineTo(337, 27)
      c.lineTo(337, 126)
      c.lineTo(256, 187)
      c.lineTo(175, 126)
      c.lineTo(175, 27)
      c.closePath()
      c.fillStyle = '#7451b3'
      c.fill()
    }
    c.textAlign = 'center'
    c.strokeStyle = '#fff6db'
    c.lineWidth = 7
    c.beginPath()
    c.moveTo(206, 120)
    c.lineTo(206, 51)
    c.quadraticCurveTo(256, 143, 306, 51)
    c.lineTo(306, 120)
    c.stroke()
    c.fillStyle = indoor ? '#f7eed2' : '#38364a'
    c.font = 'bold 82px "Inter Variable", sans-serif'
    c.fillText('MY HOTEL', 256, 276, 489)
    c.font = '500 32px "Inter Variable",sans-serif'
    c.fillText('Y E R E V A N', 256, 323)
  })
  return std(0xffffff, {
    map,
    transparent: true,
    alphaTest: 0.21,
    emissiveMap: map,
    emissive: indoor ? 0xe5ae8a : 0x373347,
  })
}
function slab(y, height, tint) {
  const base = new T.Shape(hotelOutline.map(([x, z]) => new T.Vector2(x, -z)))
  const geo = new T.ExtrudeGeometry(base, { depth: height, bevelEnabled: false })
  geo.rotateX(-PI / 2)
  mesh(geo, std(tint), 0, y, 0)
}
function hotelShell(light) {
  const stone = new Stone(masonry(), false, 0, (x, z) => ({ x, z }))
  for (const [i, a] of hotelOutline.entries()) {
    const f = stone.edge(a, hotelOutline[(i + 1) % hotelOutline.length])
    const w = f.width
    if (i !== 0) {
      f.panel(0, -0.16, 3.72, 0, w, cream, 1)
      f.panel(0, -0.18, 0.78, 0.016, w, 0x786e66, 22)
    }
    f.panel(0, 3.65, 7.76, 0.019, w, 0xffecc5, 24)
    f.panel(0, 7.72, 10.12, 0.015, w, 0x43464b, 21)
    f.box(dark, 0, 7.693, 0.136, w + 0.172, 0.198, 0.489)
    f.box(0x2e3339, 0, 10.132, 0.06, w + 0.16, 0.146, 0.233)
    const count = i === 0 ? 3 : Math.floor(w / 3.18)
    for (let j = 0; j < count; j++) {
      const x = ((j + 0.5) * w) / count - w / 2
      for (let k = 0; k < 3; k++) {
        if ((i === 0 && k === 0) || (i === 0 && k === 2 && j !== 1)) continue
        const y = k === 2 ? 8.074 : 1.185 + k * 3.629,
          l = k === 2 ? 1.27 : 2.01,
          h = k === 2 ? 1.461 : 1.859
        const warm = (i + j + k) % 3 === 1
        f.box(0x443433, x, y + h * 0.5, 0.052, l + 0.227, h + 0.219, 0.121)
        // A lit curtain sits behind each timber sash.
        f.panel(x, y, y + h, 0.119, l, warm ? 0xe4aa7c : 0x92adba, 7 + ((j + k) % 4))
        for (const u of [-0.5, -0.155, 0.155, 0.5]) f.box(oak, x + u * l, y + h * 0.5, 0.149, 0.086, h, 0.089)
        f.box(0x786451, x, y - 0.132, 0.196, l + 0.465, 0.144, 0.459)
        if (i === 0 && k === 1) {
          f.box(0x875a40, x, y + 0.06, 0.264, 1.909, 0.227, 0.308)
          for (let v = 0; v < 20; v++) {
            const [X, Z] = f.point(x + rnd(-0.89, 0.89), 0.325)
            orb(v % 3 === 0 ? 0xb53940 : 0x394629, X, y + rnd(0.213, 0.475), Z, 0.122, 0.149, 0.106)
          }
        }
      }
    }
  }
  stone.finish('My Hotel · court façades')
  slab(3.44, 0.23, cream)
  slab(10.09, 0.146, 0x43424a)
  for (let i = 0; i < 11; i++) box(0xb19d82, 0, 3.852 + i * 0.344, 0.027, 15.384, 0.019, 0.036)
  box(0x4a4945, 0, 3.633, 0.715, 15.44, 0.182, 1.912)
  box(0xf1dfc2, 0, 3.509, 0.714, 15.44, 0.119, 1.82)
  for (let i = -3; i <= 3; i++) {
    cyl(light, i * 2.25, 3.436, 1.013, 0.089, 0.034)
    shade(i * 2.25, 0.011, 0.865, 1.6, 0.79)
  }
  decal(hotelMark(false), 5.099, 6.978, 0.182, 2.358, 1.538)
  // Recessed opening below the overhang, two fixed sidelights.
  box(cream, -3.046, 1.714, -0.113, 9.284, 3.44, 0.226)
  box(cream, 6.628, 1.718, -0.113, 2.124, 3.448, 0.226)
  box(cream, 3.6, 3.295, -0.113, 4.028, 0.367, 0.226)
  box(0x8a8077, -3.056, 0.342, 0.04, 9.282, 0.731, 0.148)
  box(0x8a8077, 6.66, 0.342, 0.04, 2.05, 0.731, 0.148)
  for (let j = 0; j < 7; j++) box(0xbcaa91, -3.056, 0.784 + j * 0.396, 0.01, 9.285, 0.021, 0.04)
  for (const x of [-5.411, -3.286]) {
    box(oak, x, 2.014, 0.041, 2.074, 1.845, 0.125)
    for (let j = 0; j < 3; j++) box(0x544d47, x + (j - 1) * 0.63, 2.014, 0.108, 0.562, 1.629, 0.04)
  }
  const glass = std(0x779398, { transparent: true, opacity: 0.36, roughness: 0.22, depthWrite: false })
  for (const u of [1.62, 2.621, 4.74, 5.563]) box(dark, u, 1.819, -0.073, 0.068, 2.711, 0.103)
  for (const x of [2.126, 5.154]) {
    box(glass, x, 1.798, -0.073, 0.89, 2.683, 0.042)
    box(0xeee6d3, x, 1.472, -0.03, 0.881, 0.041, 0.025)
  }
  box(0x685c4d, 3.61, 3.068, -0.073, 4.021, 0.123, 0.171)
  box(brass, 0.316, 2.051, 0.045, 1.54, 0.646, 0.065)
  decal(label('47/1   ՆԱԼԲԱՆԴՅԱՆ', '#9c7847', '#fbf0da', 3.63), 0.316, 2.051, 0.086, 1.47, 0.405)
}
function garden() {
  // Pavers run from the alley to a three-step stone landing. The grass
  // island ends short of the entrance so the topiary leaves a passage.
  box(mat.floor, 0, 0.014, 8.246, 15.21, 0.054, 16.58, 0xaaa49c)
  box(mat.grass, -2.51, 0.09, 9.86, 8.871, 0.096, 12.33, 0x98ab70)
  for (const s of sides) {
    box(0xc9bda7, -2.51 + s * 4.44, 0.089, 9.856, 0.129, 0.179, 12.521)
    box(0xc9bda7, -2.51, 0.089, 9.856 + s * 6.166, 8.99, 0.176, 0.124)
    box(0x60564a, s * 7.547, 0.215, 8.29, 0.17, 0.433, 16.58)
    for (const y of [0.52, 1.42, 1.834]) box(0x344640, s * 7.547, y, 8.29, 0.066, 0.074, 16.58)
    for (let j = 0; j <= 65; j++) {
      const stout = j % 5 === 0
      box(0x324943, s * 7.547, 1.111, j * 0.255, stout ? 0.103 : 0.029, 1.557, stout ? 0.092 : 0.029)
    }
  }
  for (let [x, w] of [
    [-2.864, 9.44],
    [6.81, 1.6],
  ]) {
    box(0x534942, x, 0.15, 16.532, w, 0.301, 0.143)
    for (let j = 0; j < w / 0.197; j++)
      box(0x435247, x - w / 2 + j * 0.197, 0.888, 16.532, 0.027, 1.481, 0.033)
    for (const y of [0.56, 1.48]) box(0x414d49, x, y, 16.532, w, 0.057, 0.06)
  }
  for (const x of [1.85, 6.01]) {
    box(0x69625b, x, 0.855, 16.531, 0.19, 1.71, 0.193)
    box(0xe5dab3, x, 1.728, 16.531, 0.203, 0.119, 0.209)
  }
  for (let i = 0; i < 3; i++) {
    const d = 2.328 - i * 0.502
    box(mat.floor, 3.303, 0.073 + i * 0.146, d / 2, 3.445, 0.146, d, 0xd8d8d8)
    box(0x696362, 3.303, 0.118 + i * 0.146, d, 3.445, 0.035, 0.034)
  }
  box(mat.floor, 5.411, 0.219, 1.164, 0.768, 0.081, 2.366, 0xb0aaa0, 0.186)
  for (const [x, z] of treesInYard) shade(x, 0.135, z, 4.52, 3.612, 0.446)
  const [x, z] = topiary
  box(0x726761, x, 0.264, z, 1.24, 0.457, 1.226)
  cyl(oak, x, 1.177, z, 0.055, 1.665)
  orb(0x435223, x, 1.998, z, 1.243, 1.081, 1.243)
  for (let i = 0; i < 47; i++) {
    const a = (TAU * i) / 47,
      b = rnd(-0.98, 0.98)
    orb(
      i % 3 === 0 ? 0x718237 : 0x486423,
      x + 0.544 * Math.cos(a) * Math.cos(b),
      1.996 + Math.sin(b) * 0.5,
      z + 0.544 * Math.sin(a) * Math.cos(b),
      0.271,
    )
  }
  for (let i = 0; i < 13; i++) {
    const px = -6.79 + 0.597 * i,
      pz = 15.631
    orb(0x455b21, px, 0.402, pz, 0.647, 0.456, 0.625)
    for (let j = 0; j < 4; j++)
      orb(
        [0xe4c7a0, 0xca5f54, 0xcd4656][j % 3],
        px + rnd(-0.231, 0.231),
        0.638,
        pz + rnd(-0.156, 0.156),
        0.096,
      )
  }
  decal(label('MY HOTEL   ｜   47/1', '#42335d', '#f0e7cf', 5), 0.49, 1.182, 16.59, 2.09, 0.413)
}
function lobby(light) {
  const [x, z, w, d, h] = reception
  box(mat.floor, 1.839, lobbyHeight - 0.077, -3.397, 7.922, 0.154, 6.81, 0xeee1c8)
  box(0xbda484, 1.84, 1.811, -6.86, 7.99, 3.72, 0.174)
  box(0x684535, 3.435, 1.943, -6.737, 4.7, 3.04, 0.113)
  for (let i = 0; i <= 21; i++)
    box(i % 3 ? 0x704935 : 0x765039, 3.435 + (i - 10.5) * 0.211, 1.934, -6.644, 0.201, 3.046, 0.061)
  decal(hotelMark(true), 3.8, 2.678, -6.585, 1.644, 1.074)
  box(cream, -2.182, 1.763, -3.38, 0.164, 3.58, 6.819)
  box(cream, 5.89, 1.763, -3.38, 0.202, 3.58, 6.819)
  box(0x8d6a4d, 5.785, 0.531, -3.38, 0.051, 0.18, 6.819)
  box(0x2e2826, -0.535, 1.652, -6.716, 1.51, 2.427, 0.257)
  box(oak, -0.535, 1.645, -6.538, 1.354, 2.333, 0.119)
  cyl(brass, -0.94, 1.416, -6.431, 0.047, 0.135, PI * 0.5)
  for (let i = 0; i < 9; i++) box(0xc6b49d, -1.991, 1.921, -0.36 - i * 0.619, 0.09, 3.037, 0.04)
  for (let i = -1; i <= 1; i++) {
    const u = 2.96 + i * 2.091
    box(light, u, 3.426, -2.89, 0.872, 0.037, 0.256)
  }
  box(0xe4d4bb, x, lobbyHeight + h / 2, z, w, h, d)
  box(oak, x, lobbyHeight + h - 0.061, z + 0.009, w + 0.172, 0.143, d + 0.187)
  box(0x71513b, x, 0.513, z, w + 0.02, 0.155, d + 0.018)
  for (let i = 0; i < 12; i++) box(0xc5af8c, x + (i - 5.5) * 0.287, 1.006, z + d / 2, 0.014, 0.79, 0.023)
  box(0x392f27, 2.497, 1.624, z, 0.412, 0.25, 0.206)
  box(0x393536, 2.487, 1.885, z, 0.871, 0.459, 0.072, undefined, 0.091)
  cyl(brass, 3.181, 1.562, -4.35, 0.097, 0.05)
  orb(brass, 3.181, 1.605, -4.35, 0.167, 0.092, 0.167)
  cyl(brass, 3.181, 1.668, -4.35, 0.019, 0.043)
  const vase = 4.683
  cyl(0x756455, vase, 1.729, z, 0.148, 0.373)
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24,
      r = rnd(0.05, 0.27)
    orb(
      i % 3 ? 0x53642d : 0x9c872a,
      vase + Math.sin(a) * r,
      1.97,
      z + Math.cos(a) * r,
      0.118,
      0.49,
      0.123,
      undefined,
      0.689,
      a,
    )
    orb(
      [0xf6d79e, 0xe79c68, 0xc64a38, 0xe9dbc5][i % 4],
      vase + Math.sin(a) * r * 1.29,
      2.221 + rnd(-0.142, 0.102),
      z + Math.cos(a) * r * 1.29,
      0.146,
    )
  }
  for (let [u, v] of seats) {
    for (let s of sides) {
      box(0x473733, u, 0.811, v + s * 0.401, 0.916, 0.529, 0.127)
      box(0x9d8969, u, 0.573, v + s * 0.31, 0.766, 0.234, 0.061)
    }
    box(0x463c38, u, 0.748, v, 0.789, 0.258, 0.758)
    box(0x413735, u - 0.322, 1.011, v, 0.199, 0.923, 0.818)
    box(0x89724f, u - 0.195, 1.06, v, 0.17, 0.398, 0.529, undefined, 0, 0, 0.12)
  }
  cyl(0x79553d, -0.89, 0.862, -2.56, 0.413, 0.094)
  cyl(iron, -0.89, 0.661, -2.56, 0.059, 0.41)
  box(0x926743, -0.898, 0.945, -2.557, 0.256, 0.053, 0.329, undefined, 0, 0.315)
  box(0x825345, 5.76, 2.021, -2.983, 0.042, 1.125, 2.66)
  decal(wallArt(), 5.731, 2.021, -2.983, 2.5, 0.985, -PI / 2)
}
const iron = 0x454245
function wallArt() {
  return std(0xffffff, {
    map: paintNow(640, 255, (c, w, h) => {
      const sky = c.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#406275')
      sky.addColorStop(0.66, '#f1b076')
      c.fillStyle = sky
      c.fillRect(0, 0, w, h)
      c.beginPath()
      c.arc(141, 116, 46, 0, TAU)
      c.fillStyle = '#ffde97'
      c.fill()
      for (let i = 0; i < 2; i++) {
        c.fillStyle = i ? '#625267' : '#785965'
        c.beginPath()
        c.moveTo(0, 238)
        const px = i ? 418 : 239,
          py = i ? 37 : 88
        for (let x = 0; x < w; x += 3)
          c.lineTo(x, py + Math.pow(Math.abs(x - px), 0.804) * 1.729 + Math.sin(x * 0.12) * 2 + rnd(-2, 2))
        c.lineTo(w, 260)
        c.fill()
        c.fillStyle = '#f6decb'
        c.beginPath()
        c.moveTo(px - 48, py + 38)
        c.lineTo(px, py)
        c.lineTo(px + 46, py + 36)
        for (let x = 38; x >= -48; x -= 6) c.lineTo(px + x, py + 18 + rnd(0, 19))
        c.fill()
      }
      for (let i = 0; i < 60; i++) {
        const x = i * 11,
          y = rnd(173, 223)
        c.fillStyle = i % 2 ? '#664443' : '#af7055'
        c.fillRect(x, y, 14, h - y)
        c.fillStyle = '#ffde9f'
        for (let j = 0; j < 3; j++) c.fillRect(x + 3, y + 4 + j * 11, 4, 6)
      }
    }),
  })
}
export function makeMyHotel(build) {
  const object = build(
    hotelSite,
    'My Hotel Yerevan · 47/1',
    () => {
      const light = lamp()
      hotelShell(light)
      garden()
      lobby(light)
    },
    0,
  )
  const book = new T.Group()
  book.position.set(3.815, 1.561, -4.766)
  book.rotation.y = -0.234
  object.add(book)
  const cover = std(0x2678de)
  mesh(new T.BoxGeometry(0.388, 0.037, 0.298), std(bone), 0, 0, 0, true, book)
  for (const side of sides)
    mesh(new T.BoxGeometry(0.398, 0.012, 0.308), cover, 0, 0.023 * side, 0, true, book)
  mesh(new T.BoxGeometry(0.03, 0.058, 0.311), cover, -0.192, 0, 0, true, book)
  mesh(new T.BoxGeometry(0.019, 0.066, 0.317), std(brass), 0.151, 0, 0, true, book)
  return (p) => {
    object.visible = Math.hypot(p.x - hotelSite.origin.x, p.z - hotelSite.origin.z) < 258
    book.visible = notebook.state === 'desk'
  }
}
