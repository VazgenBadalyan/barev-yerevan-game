import { furnishing } from './vernissageArt.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {
  mat,
  paint, paintNow,
  PI,
  TAU,
  box,
  orb,
  cyl,
  scene,
  decal,
  std,
  flat,
  shade,
  solid,
  mesh,
  rnd,
  pick,
  textures,
  label,
} from './engine.js'

export const X = 208,
  Z = 22,
  F = 16.85
const iron = 0x282c32,
  ivory = 0xffe5ca,
  birch = 0xd6ac78,
  walnut = 0x945731,
  linen = 0xefe0c7,
  milk = 0xfff5df,
  dark = 0x282429,
  gold = 0xb28b4b,
  green = 0x425b48,
  clay = 0xb65738
const plaster = 0xf6e5cf
function oak() {
  const texture = paintNow(1024, 512, (c, w, h) => {
    c.fillStyle = '#806140'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 16; j++) {
      const shift = 211 * (j % 4)
      for (let i = -2; i <= 2; i++) {
        const x = i * 512 + shift,
          y = j * 32
        c.fillStyle = pick(['#e8caa2', '#f1d3ad', '#e5c29a', '#edcda9', '#ddba96'])
        c.fillRect(x, y, 511, 31)
        for (let n = 0; n < 140; n++) {
          c.fillStyle = pick(['#fffcde37', '#834e281c', '#834e2823', '#75422114'])
          c.fillRect(x + rnd(0, 397), y + rnd(0, 31), rnd(3, 114), rnd(0.14, 1.2))
        }
      }
    }
  })
  return std(0xffffff, { map: texture, roughness: 0.57 })
}
function carpet() {
  const map = paint(1024, 1536, (c, w, h) => {
    const cream = '#f5d9a0',
      red = '#a33b33',
      navy = '#1c3743',
      ochre = '#dd8e4d',
      aqua = '#5d9190'
    function rosette(x, y, r, n, m) {
      c.save()
      c.translate(x, y)
      for (const [s, col] of [
        [1, n],
        [0.85, m],
        [0.68, n],
        [0.43, ochre],
        [0.3, navy],
        [0.16, cream],
      ]) {
        c.fillStyle = col
        c.beginPath()
        for (let i = 0; i < 16; i++) {
          const a = (i * PI) / 8,
            rad = (i % 2 ? 0.62 : 1) * s * r
          c.lineTo(Math.sin(a) * rad, Math.cos(a) * rad)
        }
        c.closePath()
        c.fill()
      }
      c.restore()
    }
    for (const [d, color] of [
      [0, navy],
      [12, cream],
      [22, red],
      [48, ochre],
      [58, navy],
      [141, cream],
      [151, navy],
      [170, red],
    ]) {
      c.fillStyle = color
      c.fillRect(d, d, w - 2 * d, h - 2 * d)
    }
    for (let i = 100; i < 1490; i += 74) for (const x of [99, 925]) rosette(x, i, 38, cream, aqua)
    for (let i = 174; i < 914; i += 75) for (const y of [99, 1437]) rosette(i, y, 36, cream, red)
    for (let j = 0; j < 3; j++) {
      const y = 366 + j * 401
      rosette(512, y, 225, cream, navy)
      for (const x of [259, 765]) {
        rosette(x, y, 67, ochre, navy)
        for (const s of [-1, 1]) rosette(x, y + s * 121, 54, aqua, cream)
      }
    }
    for (let y = 0; y < h; y += 3) {
      c.fillStyle = '#160d0b39'
      c.fillRect(0, y, w, 1)
    }
    for (let x = 0; x < w; x += 4) {
      c.fillStyle = '#fff5c516'
      c.fillRect(x, 0, 1, h)
    }
  })
  return std(0xffffff, { map })
}
function landscape() {
  const map = paintNow(768, 492, (c, w, h) => {
    c.fillStyle = '#eec886'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#df5e39'
    c.beginPath()
    c.arc(462, 156, 94, 0, TAU)
    c.fill()
    const path = (color, ...pairs) => {
      c.fillStyle = color
      c.beginPath()
      for (const [x, y] of pairs) c.lineTo(x, y)
      c.closePath()
      c.fill()
    }
    path(
      '#526070',
      [0, 338],
      [168, 175],
      [280, 262],
      [389, 191],
      [468, 115],
      [516, 97],
      [589, 179],
      [768, 307],
      [768, 492],
      [0, 492],
    )
    path('#ffefd4', [356, 219], [468, 115], [516, 97], [619, 201], [516, 156], [478, 180], [467, 159])
    path('#fdedcf', [98, 241], [168, 175], [221, 218], [164, 203])
    path('#864232', [0, 308], [173, 337], [398, 259], [590, 314], [768, 273], [768, 492], [0, 492])
    for (let i = 0; i < 82; i++) {
      const x = rnd(-30, 720),
        y = rnd(308, 451)
      c.fillStyle = pick(['#c76b45', '#e9aa6a', '#72372a', '#27424a', '#974631'])
      c.fillRect(x, y, 59, 170)
      c.fillStyle = '#f8d49d'
      for (let j = 0; j < 3; j++) c.fillRect(x + 7 + j * 15, y + 12, 8, 13)
    }
    for (let i = 0; i < 20000; i++) {
      c.fillStyle = pick(['#602d2415', '#fff1b52b'])
      c.fillRect(rnd(0, w), rnd(0, h), 3, 2)
    }
  })
  return std(0xffffff, { map, emissive: 0x281007 })
}
function printArt(kind) {
  const map = paintNow(640, 420, (c, w, h) => {
    const oval = (x, y, r, t, fill, angle = 0) => {
      c.fillStyle = fill
      c.beginPath()
      c.ellipse(x, y, r, t, angle, 0, TAU)
      c.fill()
    }
    const teal = '#23545b',
      paper = '#f8e7be'
    c.fillStyle = paper
    c.fillRect(0, 0, w, h)
    if (kind === 'fruit') {
      c.fillStyle = '#c99d69'
      c.fillRect(18, 18, w - 36, h - 36)
      for (const [x, y, r] of [
        [192, 253, 88],
        [332, 171, 113],
        [456, 285, 84],
      ]) {
        oval(x + r * 0.63, y - r * 0.98, r * 0.61, r * 0.21, '#4d5733', -0.43)
        oval(x - r * 0.6, y - r * 0.86, r * 0.51, r * 0.24, '#5e6932', 0.38)
        oval(x, y, r, r * 0.97, '#982a28')
        oval(x - r * 0.02, y + r * 0.03, r * 0.83, r * 0.82, paper)
        for (let i = 0; i < 67; i++) {
          const a = i * 2.399,
            v = 0.712 * r * Math.sqrt(i / 67)
          oval(
            x + v * Math.cos(a),
            y + v * Math.sin(a),
            r * 0.082,
            r * 0.073,
            i % 3 ? '#972c2e' : '#ce4c39',
            a,
          )
        }
      }
    } else {
      c.fillStyle = teal
      c.fillRect(0, 0, 640, 420)
      c.fillStyle = '#a7c6bf'
      c.fillRect(0, 0, 640, 238)
      oval(446, 134, 77, 77, '#ffb34c')
      for (let j = 0; j < 3; j++) {
        c.fillStyle = ['#809294', '#537878', '#2d5a65'][j]
        c.beginPath()
        c.moveTo(0, 245)
        for (let x = 0; x <= 645; x += 5)
          c.lineTo(x, 167 + j * 24 + Math.sin(x * 0.017 + j) * 29 + Math.sin(x * 0.035) * 6)
        c.lineTo(w, 286)
        c.fill()
      }
      c.fillStyle = '#337483'
      c.fillRect(0, 239, w, 112)
      for (let i = 0; i < 94; i++) {
        c.fillStyle = pick(['#82b2b4', '#b1c5b1', '#467478'])
        c.fillRect(rnd(0, 634), rnd(245, 350), rnd(18, 64), rnd(1, 4))
      }
      c.fillStyle = paper
      c.font = '700 28px "Noto Sans Armenian"'
      c.textAlign = 'center'
      c.fillText('Ս Ե Վ Ա Ն     /     S E V A N', 320, 398)
    }
    for (let i = 0; i < 11013; i++) {
      c.fillStyle = i % 2 ? '#521b1b17' : '#fffbd525'
      c.fillRect(rnd(0, w), rnd(0, h), 2, 2)
    }
  })
  return std(0xffffff, { map })
}
function woven() {
  return std(0xffffff, {
    map: paintNow(256, 256, (c, w, h) => {
      c.fillStyle = '#e9e7df'
      c.fillRect(0, 0, w, h)
      for (let j = 0; j < 256; j += 2)
        for (let i = 0; i < 256; i += 2) {
          c.fillStyle = pick(['#67574633', '#ffffff83', '#99886c49', '#513e2d44'])
          c.fillRect(i, j, 1.25, 1.86)
        }
    }),
    roughness: 0.98,
  })
}

export function fittings() {
  const oakMat = oak(),
    fabric = woven(),
    rug = carpet(),
    art = landscape()
  const fruitPrint = printArt('fruit'),
    lakePrint = printArt('lake')
  const photoMat = flat(0xffffff, { map: art.map })
  const steel = std(0xb7b3a6, { metalness: 0.6, roughness: 0.321 })
  const roundedMats = new Map()
  const interiorLights = []
  let y0 = F
  const b = (m, x, y, z, w, h, d, tint, ax = 0, ay = 0, az = 0) =>
    box(m, X + x, y0 + y, Z + z, w, h, d, tint, ax, ay, az)
  const c = (m, x, y, z, r, h, ax = 0, ay = 0, az = 0) => cyl(m, X + x, y0 + y, Z + z, r, h, ax, ay, az)
  const o = (m, x, y, z, w, h, d, ax = 0, ay = 0, az = 0) =>
    orb(m, X + x, y0 + y, Z + z, w, h, d, null, ax, ay, az)
  const panel = (m, x, y, z, w, h, rot = 0, ax = 0) => decal(m, X + x, y0 + y, Z + z, w, h, rot, ax)
  const shadow = (x, z, w, d, y = 0) => shade(X + x, y0 + y, Z + z, w, d)
  const stop = (x, z, w, d, h = 1.1) => solid(X + x, Z + z, w, d, y0, h)
  function rounded(color, x, y, z, w, h, d, r = 0.06, rx = 0, ry = 0, rz = 0) {
    if (!roundedMats.has(color)) roundedMats.set(color, std(color, { map: fabric.map, roughness: 0.83 }))
    const item = mesh(new RoundedBoxGeometry(w, h, d, 2, r), roundedMats.get(color), X + x, y0 + y, Z + z)
    item.rotation.set(rx, ry, rz)
    return item
  }
  function light(x, y, z, intensity, range, color = 0xffdca7) {
    const lamp = new T.PointLight(color, intensity, range, 1.75)
    lamp.position.set(X + x, y0 + y, Z + z)
    interiorLights.push([lamp, y0])
  }
  function pendant(x, z, h = 2.21, scale = 1) {
    c(dark, x, 2.985, z, 0.117, 0.06)
    c(dark, x, (3 + h) / 2, z, 0.013, 3 - h)
    c(mat.gold, x, h + 0.16 * scale, z, 0.053 * scale, 0.189 * scale)
    o(mat.bulb, x, h, z, 0.38 * scale, 0.38 * scale, 0.38 * scale)
  }
  function pot(x, z, s = 1, y = 0) {
    c(0xcdb79d, x, y + 0.218 * s, z, 0.25 * s, 0.43 * s)
    c(0x504634, x, y + 0.439 * s, z, 0.237 * s, 0.018 * s)
    c(0xe4d3b8, x, y + 0.429 * s, z, 0.271 * s, 0.06 * s)
    for (let i = 0; i < 18; i++) {
      const a = i * 2.399,
        u = Math.sin(a),
        v = Math.cos(a),
        h = rnd(0.36, 1.13)
      c(0x3d5634, x + u * s * 0.082, y + (0.45 + h * 0.45) * s, z + v * s * 0.082, 0.012 * s, h * s, 0.19, a)
      o(
        pick([0x38593c, 0x678449, 0x719257, 0x365f4a]),
        x + u * s * 0.22,
        y + (0.42 + h) * s,
        z + v * s * 0.22,
        0.21 * s,
        0.52 * s,
        0.064 * s,
        rnd(0.46, 1.22),
        a,
      )
    }
    shadow(x, z, s * 1.12, s * 0.86, y)
  }
  function wall(x, z, w, d, h = 3.02, color = plaster) {
    b(color, x, h / 2, z, w, h, d)
    b(0xd8cabc, x, 0.059, z, w + 0.035, 0.118, d + 0.035)
    b(0xfef5df, x, h - 0.059, z, w + 0.05, 0.118, d + 0.05)
    if (d < 0.28 && w > 0.75) shadow(x, z, w * 1.32, 0.72)
    if (w < 0.28 && d > 0.75) shadow(x, z, 0.67, d * 1.35)
    stop(x, z, w, d, h)
  }
  function framed(x, y, z, w, h, angle = 0, artwork = art) {
    const nx = Math.sin(angle),
      nz = Math.cos(angle)
    b(walnut, x, y, z, w, h, 0.057, null, 0, angle)
    panel(artwork, x + 0.033 * nx, y, z + 0.033 * nz, w - 0.09, h - 0.09, angle)
  }
  function table(x, z, w, d, h = 0.78) {
    b(oakMat, x, h - 0.05, z, w, 0.095, d, 0xbb8858)
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        b(0x6d482e, x + i * (w / 2 - 0.1), h * 0.48, z + j * (d / 2 - 0.1), 0.062, h * 0.96, 0.062)
        shadow(x + i * (w / 2 - 0.1), z + j * (d / 2 - 0.1), 0.24, 0.24)
      }
    shadow(x, z, w * 1.74, d * 1.8)
    stop(x, z, w, d, h)
  }
  function seat(x, z, k, color) {
    rounded(color, x, 0.47, z, 0.52, 0.112, 0.485)
    rounded(color, x, 0.733, z + 0.229 * k, 0.53, 0.576, 0.115, 0.07, -k * 0.1)
    for (const a of [-1, 1])
      for (const j of [-1, 1]) b(walnut, x + 0.19 * a, 0.23, z + j * 0.177, 0.039, 0.46, 0.039)
    shadow(x, z, 0.87, 0.71)
    stop(x, z, 0.46, 0.47, 0.78)
  }
  function books(x, y, z, n, angle = 0) {
    for (let j = 0; j < n; j++) {
      const h = rnd(0.19, 0.32)
      b(
        pick([0xb34a39, 0x26474a, 0x635174, 0xf3bd6d, 0xf3e3cb]),
        x + j * 0.068 * Math.cos(angle),
        y + h / 2,
        z - j * 0.068 * Math.sin(angle),
        0.059,
        h,
        0.18,
        null,
        0,
        angle,
      )
    }
  }
  function coffee(x, y, z) {
    c(milk, x, y + 0.012, z, 0.121, 0.022)
    c(0xe1cfb4, x, y + 0.068, z, 0.068, 0.106)
    c(0x3e2017, x, y + 0.123, z, 0.061, 0.005)
    o(milk, x + 0.071, y + 0.071, z, 0.073, 0.054, 0.04)
  }
  function wardrobe(x, z, w, depth) {
    b(oakMat, x, 1.32, z, w, 2.64, depth, 0x977158)
    for (let j = 0; j < 3; j++) {
      const dz = z + ((j - 1) * depth) / 3
      b(0xc6b8a2, x - w * 0.5 - 0.015, 1.36, dz, 0.06, 2.51, depth / 3 - 0.023)
      b(mat.gold, x - w * 0.5 - 0.057, 1.14, dz + 0.18, 0.032, 0.46, 0.024)
    }
    shadow(x, z, w * 2, depth * 1.45)
    stop(x, z, w, depth, 2.64)
  }
  function bed(x, z, w, tint) {
    // Bed head against the east wall, with a folded quilt and two rows of pillows.
    b(oakMat, x, 0.26, z, 2.16, 0.34, w, 0x8c593b)
    rounded(0xa79882, x + 1.09, 0.69, z, 0.175, 1.26, w + 0.2)
    rounded(milk, x, 0.519, z, 2.08, 0.27, w, 0.096)
    rounded(linen, x - 0.25, 0.649, z, 1.61, 0.214, w + 0.055, 0.09)
    rounded(tint, x - 0.711, 0.717, z, 0.65, 0.157, w + 0.08, 0.068)
    for (const k of [-1, 1]) {
      rounded(milk, x + 0.718, 0.797, z + k * w * 0.232, 0.49, 0.236, w * 0.434, 0.127, 0, 0, 0.27)
      rounded(tint, x + 0.477, 0.871, z + k * w * 0.222, 0.245, 0.481, 0.56, 0.11, 0.07, k * 0.06, 0.25)
      const zz = z + k * (w * 0.5 + 0.39)
      b(oakMat, x + 0.81, 0.324, zz, 0.48, 0.56, 0.56, 0x987250)
      b(mat.gold, x + 0.55, 0.457, zz, 0.035, 0.033, 0.14)
      c(mat.gold, x + 0.78, 0.68, zz, 0.13, 0.047)
      c(mat.gold, x + 0.78, 0.861, zz, 0.027, 0.34)
      c(mat.bulb, x + 0.78, 1, zz, 0.16, 0.238)
      shadow(x + 0.79, zz, 1, 0.99)
      stop(x + 0.81, zz, 0.49, 0.52, 0.78)
    }
    shadow(x, z, 3.97, w * 2.13)
    stop(x, z, 2.14, w, 0.84)
    panel(rug, x - 0.59, 0.016, z, 2.33, w + 1.45, 0, -PI / 2)
    if (z > 4) framed(6.478, 1.94, z, 1.73, 1.049, -PI / 2, lakePrint)
    else {
      b(oakMat, 6.37, 1.754, z, 0.29, 0.055, 1.652, 0xb47744)
      books(6.348, 1.784, z + 0.121, 10, PI / 2)
      pot(6.324, z + 0.612, 0.438, 1.787)
      b(dark, 6.31, 1.94, z - 0.596, 0.117, 0.313, 0.179)
    }
  }
  function windowWall(x, z, w, dir = 1, open = false) {
    const h = 2.74
    b(0xf6e6d3, x, 2.87, z, w, 0.32, 0.185)
    if (!open) {
      b(plaster, x, 0.339, z, w, 0.68, 0.142)
      b(0xd8ccbb, x, 0.693, z, w + 0.04, 0.059, 0.264)
      stop(x, z, w, 0.16, 2.8)
    }
    for (const s of [-1, 1]) b(dark, x + s * w * 0.5, h * 0.5, z, 0.063, h, 0.115)
    if (!open) {
      for (const u of [-0.25, 0.25]) b(dark, x + u * w, 1.73, z, 0.052, 2.02, 0.105)
      b(dark, x, 2.29, z, w, 0.051, 0.081)
      c(mat.gold, x, 2.79, z - 0.187 * dir, 0.023, w + 0.31, 0, 0, PI / 2)
      for (const s of [-1, 1])
        for (let i = 0; i < 7; i++) {
          const xx = x + s * (w / 2 - 0.091 - i * 0.057)
          o(0xf1e4cf, xx, 1.435, z - (0.21 + 0.037 * Math.sin(i * 2)) * dir, 0.123, 2.765, 0.144)
          b(fabric, xx, 1.43, z - dir * 0.18, 0.077, 2.674, 0.062, 0xf6ead9)
        }
    }
  }
  function lobby() {
    y0 = 0
    b(mat.wall, 0, 0.018, 7, 9.4, 0.042, 6, 0xddcebd)
    wall(0, 4, 9.4, 0.22, 4.25, 0xb9a797)
    for (const k of [-1, 1]) {
      wall(4.59 * k, 7, 0.21, 6, 4.25, 0xddc7ac)
      wall(3.15 * k, 9.91, 3.1, 0.24, 4.25, 0xcfc2b0)
      for (let i = 0; i < 16; i++) b(oakMat, k * (1.7 + 0.08 * i), 1.91, 10.09, 0.048, 3.74, 0.131, 0x785136)
      pot(k * 2.01, 10.8, 1.26)
      stop(k * 2.01, 10.8, 0.57, 0.57)
      b(iron, k * 1.52, 1.47, 10, 0.102, 2.98, 0.18)
      c(0xb39569, k * 1.8, 3.42, 10.14, 0.055, 0.45)
      o(mat.bulb, k * 1.8, 3.27, 10.17, 0.276, 0.276, 0.276)
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 4; i++) {
          const x = k * (1.49 + i * 0.71),
            y = 0.74 + j * 0.323
          b(0x7d756b, x, y, 4.204, 0.68, 0.296, 0.2)
          b(mat.dark, x, y + 0.035, 4.314, 0.41, 0.041, 0.018)
          b(milk, x, y - 0.063, 4.313, 0.191, 0.047, 0.02)
          c(mat.gold, x + 0.23, y - 0.063, 4.313, 0.025, 0.017, PI / 2)
        }
    }
    b(0x382f2a, 0, 3.56, 10.039, 3.18, 1.24, 0.21)
    b(0x45382e, 0, 3.82, 10.36, 9.59, 0.224, 2.15)
    b(mat.bulb, 0, 3.692, 11.31, 9.41, 0.031, 0.061)
    panel(label('Ե Ր Ա Զ    /    Y E R A Z', '#382e29', '#ffe1a5', 6.2), 0, 3.343, 10.169, 3, 0.52)
    panel(label('ՄՈՒՏՔ   3', '#39312e', '#ffd699', 3.8), 3.66, 1.83, 10.048, 1.27, 0.39)
    b(mat.dark, -1.766, 1.38, 10.211, 0.245, 0.42, 0.071)
    b(mat.bulb, -1.766, 1.46, 10.26, 0.174, 0.095, 0.011)
    for (const i of [-1, 1])
      for (const j of [5.5, 8.6]) {
        c(mat.bulb, i * 2.47, 4.151, j, 0.156, 0.04)
      }
    b(0x302c2c, 0, 0.052, 9, 2.9, 0.025, 1.5)
    panel(label('ԲԱՐԻ ԳԱԼՈՒՍՏ', '#302c2c', '#dfb885', 6), 0, 0.069, 9, 2.13, 0.42, 0, -PI / 2)
    for (const s of [-1, 1]) {
      pot(s * 3.86, 5.29, 1.41)
      stop(s * 3.86, 5.29, 0.71, 0.71)
      framed(s * 4.438, 1.814, 7.412, 2.421, 1.531, (-s * PI) / 2, s === 1 ? lakePrint : art)
      for (let n = 0; n < 15; n++)
        b(oakMat, s * (1.04 + n * 0.237), 2.67, 4.156, 0.117, 1.138, 0.097, 0x805533)
      b(mat.bulb, s * 2.711, 2.088, 4.222, 3.389, 0.042, 0.048)
      for (const n of [0, 1]) {
        b(0x956443, s * 3.91, 0.269, 7.02 + n * 1.543, 0.69, 0.464, 1.498)
        rounded(0x486151, s * 3.91, 0.548, 7.02 + n * 1.543, 0.736, 0.178, 1.508)
      }
      stop(s * 3.91, 7.79, 0.718, 3.05)
    }
    panel(label('ՄՈՒՏՔ    3     /     YERAZ', '#302926', '#ffdda8', 6), 0, 3.02, 4.297, 2.2, 0.394)
    light(0, 3.46, 7, 18, 8)
    light(-3, 2.66, 8, 6, 5)
    y0 = F
    wall(0, -3.82, 5.1, 0.22)
    for (const k of [-1, 1]) {
      wall(2.53 * k, -1.9, 0.19, 3.82, 3.03, 0xe4d4c3)
      framed(2.4 * k, 1.68, -1.88, 1.5, 0.98, (-k * PI) / 2)
      pot(1.88 * k, -0.63, 0.96)
    }
    b(mat.wall, 0, -0.051, -1.9, 5.18, 0.112, 3.8, 0xd5c5b1)
    panel(rug, 0, 0.016, -1.71, 1.45, 2.68, 0, -PI / 2)
    light(0, 2.49, -1.76, 11, 5)
    pendant(0, -1.73, 2.6, 0.81)
    for (const y of [0, F]) {
      y0 = y
      const z = y === 0 ? 4.14 : -3.68
      b(0x292b2b, 0, 1.3, z, 2.1, 2.6, 0.166)
      for (let k of [-1, 1]) {
        b(steel, k * 0.442, 1.17, z + 0.092, 0.861, 2.34, 0.048)
        b(mat.gold, k * 0.982, 1.22, z + 0.12, 0.054, 2.42, 0.051)
      }
      b(dark, 1.194, 1.23, z + 0.102, 0.178, 0.39, 0.082)
      o(mat.bulb, 1.194, 1.24, z + 0.157, 0.082, 0.082, 0.05)
      panel(
        label(y === 0 ? '▲    6' : '▼    1', '#1f2527', '#ffc26f', 2.84),
        0,
        2.466,
        z + 0.105,
        0.491,
        0.174,
      )
    }
  }
  function shell() {
    b(0xcdab84, 0, -0.066, 5, 13.39, 0.129, 10.05)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        b(oakMat, -5.0175 + i * 3.345, -0.021, 1.25 + j * 2.5, 3.345, 0.054, 2.5, 0xe9d9bf)
    b(milk, 0, 3.074, 3, 13.43, 0.143, 14.2)
    for (const k of [-1, 1]) {
      wall(k * 6.6, 5, 0.19, 10)
      if (k < 0) wall(k * 3.69, 0, 5.94, 0.17)
      else {
        wall(1.83, 0, 2.22, 0.17)
        windowWall(4.041, 0, 2.21, -1)
        wall(5.903, 0, 1.53, 0.17)
      }
      b(oakMat, k * 0.733, 1.183, 0, 0.109, 2.367, 0.262, 0x694232)
    }
    b(plaster, 0, 2.688, 0, 1.45, 0.646, 0.169)
    b(walnut, 0, 2.345, 0, 1.59, 0.099, 0.246)
    panel(label('24', '#534535', '#ffe5ab', 1.29), 1.077, 1.576, -0.102, 0.324, 0.269, PI)
    // The corridor leads directly to the open balcony. Bedrooms open on the right of the plan.
    wall(2, 0.44, 0.17, 0.88)
    wall(2, 3.86, 0.17, 3.6)
    wall(2, 8.41, 0.17, 3.18)
    wall(4.32, 4.8, 4.5, 0.165)
    wall(-3.87, 1.73, 0.154, 3.47)
    wall(-2.58, 3.42, 2.64, 0.154)
    wall(-1.32, 0.544, 0.159, 1.09)
    wall(-1.32, 2.818, 0.159, 1.31)
    for (const [x, z, w] of [
      [2, 1.47, 1.18],
      [2, 6.24, 1.16],
      [-1.32, 1.626, 1.07],
    ]) {
      b(plaster, x, 2.653, z, 0.181, 0.71, w + 0.08)
      b(oakMat, x, 2.31, z, 0.24, 0.096, w + 0.143, 0x845535)
      for (const k of [-1, 1]) b(oakMat, x, 1.148, z + k * w * 0.5, 0.238, 2.31, 0.073, 0x8f6244)
    }
    wall(-6.17, 10, 0.88, 0.17)
    windowWall(-3.21, 10, 5.12)
    windowWall(0.18, 10, 1.66, 1, true)
    wall(1.56, 10, 1.1, 0.17)
    wall(2.63, 10, 1.14, 0.17)
    windowWall(4.32, 10, 2.25)
    wall(6.04, 10, 1.22, 0.17)
    panel(rug, 0, 0.016, 1.94, 1.39, 2.8, 0, -PI / 2)
    b(oakMat, 1.62, 0.48, 3.44, 0.565, 0.902, 2.27, 0xae704d)
    stop(1.62, 3.44, 0.565, 2.27)
    b(0x49372e, 1.88, 1.83, 3.44, 0.067, 1.53, 1.27)
    b(0x8ba1a5, 1.838, 1.83, 3.44, 0.028, 1.405, 1.163)
    pot(1.61, 3.92, 0.32, 0.94)
    books(1.58, 0.961, 3.032, 6, PI / 2)
    for (const z of [1.07, 3.73, 6.08, 8.45]) c(mat.bulb, 0, 2.984, z, 0.099, 0.038)
    light(0, 2.52, 2.73, 9, 6)
    framed(-1.207, 1.6, 2.82, 0.79, 0.716, PI / 2)
    b(mat.wall, -2.05, -0.077, 10.984, 7.9, 0.153, 2.02, 0xe0c9a9)
    for (const k of [-1, 1]) {
      b(mat.wall, -2.05 + k * 3.94, 0.56, 11, 0.19, 1.12, 2.13)
      stop(-2.05 + k * 3.94, 11, 0.19, 2.13)
    }
    for (let n = 0; n < 34; n++) {
      const x = -5.883 + n * 0.233
      c(ivory, x, 0.497, 11.942, 0.044, 0.868)
      c(ivory, x, 0.418, 11.942, 0.082, 0.25)
    }
    for (const y of [0.074, 0.987]) b(mat.wall, -2.05, y, 11.951, 7.91, 0.151, 0.217)
    stop(-2.05, 11.95, 7.88, 0.19)
    c(mat.dark, -3.36, 0.396, 10.96, 0.048, 0.772)
    c(oakMat, -3.36, 0.77, 10.96, 0.525, 0.07)
    stop(-3.36, 10.96, 0.82, 0.82)
    coffee(-3.27, 0.815, 10.95)
    seat(-4.339, 10.92, -1, 0x9a5d36)
    pot(-5.46, 11.34, 0.97)
    pot(1.45, 11.43, 0.85)
  }

  function kitchen() {
    b(0xbca88e, -6.132, 0.46, 2.32, 0.71, 0.89, 4.42)
    stop(-6.132, 2.32, 0.71, 4.42, 1)
    b(0xffecd7, -6.126, 0.933, 2.32, 0.8, 0.077, 4.43)
    for (let i = 0; i < 6; i++) {
      const z = 0.48 + 0.729 * i
      b(oakMat, -5.748, 0.486, z, 0.065, 0.829, 0.712, 0xaf7548)
      b(mat.gold, -5.7, 0.757, z, 0.052, 0.032, 0.289)
      b(0xd1d3bf, -6.289, 2.145, z, 0.442, 1.132, 0.713)
      b(milk, -6.042, 2.145, z, 0.051, 1.101, 0.688)
      b(mat.gold, -6.011, 1.73, z, 0.034, 0.19, 0.033)
    }
    b(mat.bulb, -6.194, 1.548, 2.297, 0.24, 0.036, 4.35)
    b(0x808888, -6.071, 0.981, 1.465, 0.487, 0.024, 0.675)
    b(0x494c4a, -6.071, 0.993, 1.465, 0.38, 0.012, 0.57)
    c(mat.gold, -6.344, 1.165, 1.46, 0.026, 0.397)
    b(mat.gold, -6.242, 1.345, 1.46, 0.229, 0.053, 0.05)
    b(dark, -6.04, 0.987, 3.198, 0.577, 0.031, 0.681)
    for (const k of [-1, 1])
      for (const a of [-1, 1]) {
        c(0x545356, -6.05 + k * 0.139, 1.01, 3.21 + a * 0.162, 0.109, 0.012)
        c(0x292828, -6.05 + k * 0.139, 1.017, 3.21 + a * 0.162, 0.099, 0.008)
      }
    b(dark, -5.704, 0.53, 3.38, 0.063, 0.637, 0.709)
    b(0x373b42, -5.661, 0.49, 3.38, 0.034, 0.422, 0.555)
    b(mat.gold, -5.632, 0.722, 3.38, 0.052, 0.038, 0.52)
    c(0xbc7448, -6, 1.128, 3.37, 0.121, 0.199)
    c(dark, -5.84, 1.199, 3.378, 0.017, 0.255, 0, 0, PI / 2)
    b(0x767776, -4.787, 1.11, 0.524, 1, 2.19, 0.85)
    b(0xb1aca3, -4.787, 1.476, 0.954, 0.989, 1.438, 0.062)
    b(0xbebcb2, -4.787, 0.387, 0.954, 0.989, 0.712, 0.062)
    b(0x614d3f, -5.167, 1.343, 1.026, 0.044, 0.672, 0.048)
    pot(-6.127, 4.225, 0.397, 0.979)
    coffee(-5.968, 0.98, 3.937)
    light(-5.194, 1.89, 2.76, 6.5, 4.3)
    table(-4.47, 5.451, 2.05, 0.949)
    for (const k of [-1, 1])
      for (const i of [-1, 1]) {
        seat(-4.47 + k * 0.547, 5.456 + i * 0.606, i, green)
        c(milk, -4.47 + k * 0.55, 0.795, 5.456 + i * 0.267, 0.154, 0.026)
        c(0xa0825c, -4.47 + k * 0.55, 0.809, 5.456 + i * 0.267, 0.135, 0.006)
      }
    c(walnut, -4.47, 0.821, 5.449, 0.25, 0.079)
    for (let j = 0; j < 9; j++)
      o(
        j % 2 ? 0xad1d21 : 0xff973c,
        -4.47 + rnd(-0.141, 0.141),
        0.945,
        5.45 + rnd(-0.134, 0.134),
        0.159,
        0.167,
        0.164,
      )
    for (const s of [-1, 0, 1]) pendant(-4.47 + s * 0.589, 5.451, 2.09 + 0.11 * s, 0.94)
    light(-4.47, 1.87, 5.394, 7.7, 4.1)
  }

  function lounge() {
    panel(furnishing('rugs', rug), -3.88, 0.016, 8.237, 3.98, 2.928, PI / 2, -PI / 2)
    shadow(-2.328, 8.04, 2.6, 4.34)
    rounded(0x9a876c, -2.188, 0.286, 8.017, 1.028, 0.378, 3.279)
    rounded(0xd0bb9a, -1.824, 0.637, 8.039, 0.351, 0.751, 3.28, 0.113)
    stop(-2.18, 8.03, 1, 3.26, 0.925)
    for (const k of [-1, 0, 1]) {
      rounded(0xe0cba6, -2.314, 0.502, 8.018 + k * 0.969, 0.812, 0.257, 0.943, 0.109)
      rounded(0xe2d0af, -2.088, 0.858, 8.036 + k * 0.975, 0.283, 0.719, 0.976, 0.112, 0, 0, -0.16)
    }
    for (const s of [-1, 1]) {
      rounded(0xc1ab8d, -2.197, 0.589, 8.023 + s * 1.534, 1.067, 0.51, 0.231, 0.102)
      rounded(
        s === 1 ? clay : green,
        -2.212,
        0.86,
        8.078 + s * 1.123,
        0.326,
        0.592,
        0.545,
        0.104,
        s * 0.19,
        0.103,
        -0.254,
      )
    }
    rounded(0xe0cba6, -2.99, 0.437, 9.076, 0.753, 0.364, 1.04, 0.104)
    stop(-2.97, 9.084, 0.722, 1.014)
    table(-4.049, 8.112, 0.92, 1.623, 0.418)
    b(0x243c39, -4.023, 0.454, 8.39, 0.335, 0.063, 0.437)
    b(0xcd8b59, -4.037, 0.514, 8.42, 0.295, 0.054, 0.392, null, 0, -0.189)
    coffee(-3.948, 0.43, 7.756)
    b(oakMat, -6.162, 0.328, 8.144, 0.59, 0.575, 2.759, 0x926745)
    for (const k of [-1, 0, 1]) b(oakMat, -5.856, 0.331, 8.144 + k * 0.912, 0.043, 0.453, 0.886, 0xb37c4c)
    stop(-6.162, 8.144, 0.59, 2.759, 0.62)
    for (let j = 0; j < 38; j++) b(oakMat, -6.477, 1.433, 6.862 + j * 0.071, 0.104, 2.846, 0.043, 0x91613f)
    b(dark, -6.325, 1.477, 8.09, 0.133, 1.237, 2.157)
    const screen = flat(0xffffff, { map: textures.ararat })
    const tv = mesh(new T.PlaneGeometry(2.078, 1.157), screen, X - 6.249, F + 1.477, Z + 8.09, false)
    tv.rotation.y = PI / 2
    b(0x17191c, -6.029, 0.685, 8.057, 0.166, 0.123, 1.409)
    pot(-6.113, 9.218, 0.469, 0.623)
    books(-6.081, 0.631, 7.634, 6, PI / 2)
    framed(1.873, 1.72, 8.197, 1.82, 1.136, -PI / 2, photoMat)
    b(oakMat, 1.57, 0.418, 8.237, 0.527, 0.773, 1.711, 0x8f5c42)
    stop(1.57, 8.237, 0.527, 1.711, 0.81)
    b(dark, 1.536, 0.861, 8.208, 0.463, 0.116, 0.692)
    c(0x1d1e20, 1.537, 0.932, 8.184, 0.192, 0.023)
    c(clay, 1.537, 0.947, 8.184, 0.063, 0.013)
    b(mat.gold, 1.534, 0.969, 8.357, 0.302, 0.029, 0.021, null, 0, 0.34)
    for (const z of [7.582, 8.868]) {
      b(0x493629, 1.572, 1.008, z, 0.367, 0.421, 0.303)
      c(0x252529, 1.384, 0.949, z, 0.112, 0.032, 0, 0, PI / 2)
      c(mat.gold, 1.384, 1.139, z, 0.042, 0.032, 0, 0, PI / 2)
    }
    pot(1.375, 9.483, 0.847)
    pot(-5.987, 9.786, 0.815)
    pendant(-3.965, 8.047, 2.478, 1.45)
    light(-3.952, 2.329, 8.04, 11, 6)
    light(-0.124, 2.53, 9.24, 8, 5, 0xffefd9)
    framed(-6.451, 1.856, 5.496, 1.293, 0.893, PI / 2, furnishing('art', fruitPrint))
    return tv
  }
  function bedrooms() {
    bed(5.193, 7.51, 1.915, green)
    bed(5.202, 2.937, 1.413, 0xa45638)
    wardrobe(6.066, 5.713, 0.73, 1.412)
    wardrobe(6.071, 0.841, 0.72, 1.336)
    table(3.656, 0.578, 1.683, 0.682)
    seat(3.582, 1.239, 1, 0x84765c)
    b(0x484845, 3.494, 0.819, 0.663, 0.603, 0.024, 0.322)
    b(dark, 3.497, 1.004, 0.502, 0.606, 0.389, 0.023, null, -0.15)
    panel(art, 3.497, 1.022, 0.517, 0.566, 0.321, 0, -0.15)
    books(4.026, 0.79, 0.421, 6)
    pot(2.994, 0.548, 0.309, 0.79)
    framed(3.813, 1.644, 4.686, 1.797, 1.088, PI, fruitPrint)
    framed(3.295, 1.67, 4.926, 1.542, 1.045, 0, fruitPrint)
    pot(2.655, 9.35, 1.167)
    for (const z of [2.66, 7.552]) {
      pendant(4.252, z, 2.47, 1.17)
      light(4.222, 2.34, z, 11.65, 5.5)
      light(5.75, 1.211, z + 0.91, 1.8, 2.9)
    }
  }
  function bath() {
    b(mat.wall, -2.613, 0.013, 1.691, 2.411, 0.031, 3.31, 0xcdd4c9)
    b(0x90958b, -3.27, 0.066, 1.025, 0.928, 0.1, 1.794)
    b(mat.gold, -3.253, 2.135, 0.149, 0.033, 0.54, 0.032)
    c(mat.gold, -3.252, 2.32, 0.399, 0.017, 0.5, PI / 2)
    c(0x9f8758, -3.253, 2.248, 0.612, 0.18, 0.055)
    b(0x99afa9, -2.797, 1.111, 0.61, 0.029, 2.224, 0.989)
    stop(-2.797, 0.61, 0.039, 0.989, 2.227)
    b(oakMat, -2.93, 0.49, 2.953, 1.21, 0.83, 0.609, 0x96684a)
    rounded(milk, -2.93, 0.978, 2.96, 1.061, 0.193, 0.547)
    o(0xc0c9c2, -2.93, 1.07, 2.967, 0.731, 0.021, 0.339)
    b(mat.gold, -2.909, 1.177, 3.163, 0.032, 0.211, 0.04)
    b(mat.gold, -2.909, 1.279, 3.115, 0.032, 0.027, 0.137)
    c(mat.gold, -2.935, 1.828, 3.277, 0.496, 0.074, PI / 2)
    c(0x36837c, -3.315, 1.206, 3.017, 0.058, 0.251)
    c(mat.gold, -3.315, 1.336, 3.017, 0.034, 0.069)
    b(mat.bulb, -2.935, 2.477, 3.181, 0.789, 0.049, 0.096)
    for (let i = 0; i < 2; i++)
      rounded(i ? 0xb98359 : 0xe1ccb0, -2.129, 1.17 - i * 0.05, 3.207, 0.246, 0.706, 0.083, 0.056)
    c(0x8b9fa1, -2.935, 1.828, 3.223, 0.46, 0.056, PI / 2)
    stop(-2.93, 2.953, 1.21, 0.6)
    rounded(milk, -1.943, 0.46, 0.231, 0.545, 0.899, 0.229)
    o(milk, -1.94, 0.329, 0.56, 0.511, 0.493, 0.67)
    o(0xfaf2ec, -1.94, 0.535, 0.56, 0.53, 0.115, 0.686)
    stop(-1.94, 0.505, 0.54, 0.767)
    light(-2.454, 2.26, 1.656, 6, 4)
  }
  lobby()
  shell()
  kitchen()
  bedrooms()
  bath()
  const tv = lounge()
  const lights = Array.from({ length: 4 }, () => {
    const lamp = new T.PointLight(0xffdac1, 0, 5, 1.75)
    scene.add(lamp)
    return lamp
  })
  return {
    tv,
    photoMat,
    illumination(p) {
      const inside = Math.abs(p.x - X) < 13 && Math.abs(p.z - Z) < 18
      if (!inside) {
        for (const l of lights) l.visible = false
        return
      }
      const local = interiorLights.filter(([light, floor]) => Math.abs(p.y - floor) < 2).map(([lamp]) => lamp)
      local.sort((a, b) => a.position.distanceToSquared(p) - b.position.distanceToSquared(p))
      lights.forEach((light, i) => {
        const src = local[i]
        light.visible = !!src
        if (src) {
          light.position.copy(src.position)
          light.color.copy(src.color)
          light.intensity = src.intensity
          light.distance = src.distance
        }
      })
    },
  }
}
