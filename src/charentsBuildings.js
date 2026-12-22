import * as T from 'three'
import { box, cyl, orb, paint, std, flat, decal, PI, TAU, shade } from './engine.js'
import { Stone } from './stonework.js'
import { glass, plate, letters } from './stationBuildings.js'
import { vineLeaves } from './marketDetails.js'
import { roses, school, nuryan, eria, lunchCart, breakfastCart } from './charentsPlan.js'

const iron = 0x302929,
  cedar = 0x643721,
  brass = 0xc99f54,
  cream = 0xffebca,
  sides = [-1, 1]
const make = (stone) => new Stone(stone, false, 0, (x, z) => ({ x, z }))
const bar = (color, x, y, X, Y, z, w = 0.05) =>
  box(
    color,
    (x + X) / 2,
    (y + Y) / 2,
    z,
    Math.hypot(X - x, Y - y) + 0.015,
    w,
    w,
    null,
    0,
    0,
    Math.atan2(Y - y, X - x),
  )
function shell(b, x, z, w, d, h, tint, kind = 22, level = 0) {
  const faces = []
  box(tint, x, (level + h) / 2 - 0.12, z - d / 2, w - 0.06, h - level + 0.24, d - 0.06)
  for (const [u, v, l, a] of [
    [x, z, w, 0],
    [x - w / 2, z - d / 2, d, PI / 2],
    [x, z - d, w, PI],
    [x + w / 2, z - d / 2, d, -PI / 2],
  ]) {
    const f = b.frame(u, v, a)
    f.panel(0, level - 0.25, h, 0.01, l, tint, kind, 0.87)
    faces.push(f)
  }
  return faces
}
function windowRows(f, w, h, bays, levels, base = 0) {
  for (let i = 0; i < bays; i++)
    for (let j = 0; j < levels; j++) {
      const pitch = (h - base) / levels,
        y = base + j * pitch
      f.window(
        ((i + 0.5 - bays / 2) * w) / bays,
        y + 0.81,
        y + pitch - 0.69,
        Math.min((w / bays) * 0.51, 1.61),
        0.044,
        i + j,
      )
    }
}
function balcony(f, x, y, z, w) {
  f.box(cedar, x, y, z - 0.48, w, 0.19, 1.23)
  f.box(iron, x, y + 1.07, z, w, 0.07, 0.079)
  f.box(iron, x, y + 0.21, z, w, 0.046, 0.061)
  const n = Math.round(w / 0.25)
  for (let i = 0; i <= n; i++) {
    const u = x + w * (i / n - 0.5)
    f.box(iron, u, y + 0.58, z, 0.035, 0.95, 0.047)
    if (i % 2 === 1) f.box(brass, u, y + 0.81, z, 0.102, 0.102, 0.04, PI * 0.25, false)
  }
}
function restaurant(stone) {
  const b = make(stone)
  const [front, side, back] = shell(b, -6.75, 0, 19.5, 12.88, 7.7, 0xf2d3a5, 1)
  const flatRoof = 0x815443
  box(flatRoof, -6.75, 7.71, -6.42, 20.18, 0.23, 13.47)
  for (const [h, d, m] of [
    [7.51, 0.48, 0xb68854],
    [7.39, 0.25, 0xf4d7a3],
    [0.38, 0.095, 0x785c48],
  ])
    front.box(m, 0, h, 0.03, 19.61, 0.156, d)
  windowRows(side, 12.88, 7.38, 4, 2)
  windowRows(back, 19.4, 7.38, 6, 2)
  for (let i = -2; i <= 2; i++) {
    const u = i * 3.82
    front.arch(u, 5.84, 0.728, 4.06, 6.8, 1.76, 0.12, 'glass', 0.06)
    front.box(iron, u, 4.97, 0.197, 0.052, 1.82, 0.061)
    front.box(iron, u, 5.8, 0.197, 1.46, 0.077, 0.062)
    front.box(0xb39573, u, 3.991, 0.144, 1.85, 0.127, 0.37)
    if (i !== 0) glass(front, u, 0.74, 1.66, 1.98, 0.06, 10, 2, iron)
  }
  const x = -6.75
  front.box(iron, 0, 1.452, 0.045, 2.11, 2.91, 0.164)
  for (const s of sides) {
    front.box(0x872326, s * 0.461, 1.415, 0.14, 0.902, 2.76, 0.106)
    for (let j = 0; j < 3; j++) front.box(0x5c1720, s * 0.461, 0.504 + 0.89 * j, 0.202, 0.752, 0.739, 0.055)
    front.box(brass, 0.138 * s, 1.19, 0.27, 0.062, 0.415, 0.095)
  }
  plate(front, -1.94, 5.01, 0.217, 1.826, 0.524, 'ՉԱՐԵՆՑԻ  28', '#ffefd3', '#892429')
  plate(front, -2.32, 2.04, 0.21, 0.478, 0.29, '28', '#274765')
  box(0xb9a78f, x, 0.02, 2.66, 19.5, 0.071, 5.34)
  for (let k = 0; k < 14; k++) {
    for (let i = -1; i <= 1; i++)
      box((i + k) % 2 ? 0xab9e8a : 0xc8bca9, x + i * 0.974, 0.02, 5.63 + 0.788 * k, 0.964, 0.095, 0.779)
  }
  for (let j = 0; j < 2; j++) box(0x96836d, x, 0.08 + j * 0.094, 0.7 - 0.34 * j, 2.51, 0.122, 1.48 - 0.66 * j)
  // A separate high wing beyond the garden wall.
  const [t, west, rear, east] = shell(b, 9.72, 0, 13.44, 12.72, 13.8, 0xb28d77, 0)
  windowRows(t, 13.44, 13.7, 4, 3, 3.54)
  windowRows(west, 12.7, 13.7, 4, 2, 7.7)
  windowRows(east, 12.7, 13.7, 4, 4)
  windowRows(rear, 13.44, 13.7, 4, 4)
  for (let i = -1; i <= 1; i++) glass(t, i * 4.24, 0.26, 3.92, 2.79, 0.085, 13 + i, 3)
  for (let i = 0; i < 3; i++) balcony(t, 0, 3.61 + i * 3.34, 1.04, 5.53)
  t.cornice(13.47, 13.35)
  // Open iron gate flanked by ball lamps on square posts.
  for (const s of sides) {
    const p = x + s * 5.3
    box(0xb79973, p, 0.245, 5.12, 8.9, 0.49, 0.28)
    box(0xe3ceb0, p, 0.519, 5.12, 8.93, 0.082, 0.34)
    for (const y of [0.674, 1.331]) box(iron, p, y, 5.12, 8.9, 0.049, 0.053)
    for (let i = 0; i < 41; i++) {
      const a = p + (i - 20) * 0.218,
        top = 1.41 + 0.164 * Math.cos((i * PI) / 5)
      box(iron, a, (0.5 + top) / 2, 5.12, 0.031, top - 0.5, 0.04)
      box(iron, a, top, 5.12, 0.078, 0.078, 0.054, null, 0, 0, PI / 4)
    }
    box(0xcba578, x + s * 9.6, 0.51, 2.575, 0.32, 1.02, 5.15)
    for (const k of [0.95, 5.29, 9.63]) {
      const u = x + s * k
      box(iron, u, 0.822, 5.12, 0.153, 1.644, 0.161)
      cyl(brass, u, 1.63, 5.12, 0.115, 0.134)
      orb(cream, u, 1.832, 5.12, 0.328)
    }
  }
  b.finish('Charentsi 28 · stone house and shops')
}
// Paint petals into a single cutout material. The fence is made from
// staggered crossing branches, with the vines continuing up the masonry.
function floweringBranch() {
  const map = paint(384, 384, (c) => {
    for (let i = 0; i < 215; i++) {
      const a = i * 2.39996,
        r = Math.sqrt(i / 215) * 155
      c.save()
      c.translate(192 + r * Math.cos(a), 192 + r * Math.sin(a))
      c.rotate(a + 1.337 * Math.sin(i))
      c.fillStyle = ['#23442a', '#375918', '#5a801d', '#739137', '#2c6326'][i % 5]
      c.beginPath()
      c.ellipse(0, 0, 24, 12, 0, 0, TAU)
      c.fill()
      c.fillStyle = '#baca674b'
      c.fillRect(-19, 0, 38, 1.4)
      c.restore()
    }
    for (let i = 0; i < 19; i++) {
      c.save()
      c.translate(192 + Math.sin(i * 2.37) * 34 * Math.sqrt(i), 192 + Math.cos(i * 2.37) * 34 * Math.sqrt(i))
      c.rotate(i * 3.9)
      for (let j = 0; j < 12; j++) {
        c.rotate(2.4)
        c.fillStyle = ['#740e23', '#b91c38', '#e61c36', '#fa3943', '#ef6263', '#ad1128'][Math.floor(j / 2)]
        c.beginPath()
        c.ellipse(0, 14 - j, 13 - j * 0.67, 9 - j * 0.44, 0, 0, TAU)
        c.fill()
      }
      c.restore()
    }
  })
  return std(0xffffff, { map, side: T.DoubleSide, alphaTest: 0.4 })
}
function garden() {
  const flower = floweringBranch(),
    leaf = vineLeaves(),
    x = -6.75
  for (const s of sides) {
    for (let i = 0; i < 21; i++) {
      const u = x + s * (1.61 + i * 0.379),
        y = 1.07 + 0.246 * Math.sin(i * 0.77 + s) + 0.14 * Math.cos(i * 2)
      decal(leaf, u, y, 5.03, 1.38, 1.55, 0.787)
      decal(
        i % 3 === 1 ? leaf : flower,
        u,
        y,
        5.26 + 0.12 * Math.cos(i),
        1.22,
        1.25,
        -0.421 + 0.33 * Math.sin(i),
      )
      if (i % 2 === 0) decal(flower, u, y + 0.25, 5.3, 1.05, 0.91, 1.1)
    }
    for (let j = 0; j < 36; j++) {
      // Asymmetric growth keeps the house plaque and door handles clear.
      const y = 0.62 + 0.164 * j,
        r = 0.56 + 0.263 * Math.cos(j * 1.58 + s)
      if (y < 3.48 || s > 0) {
        const u = x + s * (1.58 + 0.25 * Math.sin(j * 0.48 + s) + Math.max(0, j - 22) * 0.295)
        decal(leaf, u, y, 0.395 + 0.061 * Math.sin(j), r, 0.893 * r, 0.34 * Math.cos(j))
      }
      if (j > 12 && j < 30)
        decal(
          leaf,
          x + s * 0.263 * (j - 12),
          3.246 + 0.28 * Math.sin(j * 0.427 + s),
          0.302 + 0.01 * j,
          r * 1.36,
          r,
          0.23,
        )
      if (j % 3)
        decal(
          leaf,
          x + s * (5.94 + 0.31 * Math.sin(j * 0.33) + 0.44 * Math.cos(j * 2.36 + s)),
          y,
          0.32 + 0.14 * Math.sin(j),
          1.59 * r,
          1.75 * r,
          0.36 * Math.sin(j),
        )
    }
    plant(x + 2.18 * s, 0.71, 1.49)
    table(x + s * 4.95, 2.3, false)
  }
  serviceCart(lunchCart, false)
  shade(x, 0.056, 1.85, 19.2, 6.6)
}

function hotel(stone) {
  const b = make(stone)
  const [rear, , back] = shell(b, 0, -9.95, 14.75, 3.34, 7.38, 0xc27d5a, 23)
  const left = shell(b, -6.12, 0, 2.5, 9.96, 7.38, 0xb76e54, 23)
  const right = shell(b, 6.12, 0, 2.5, 9.96, 4.02, 0xe6aa6f, 25)
  const [top] = shell(b, 0, 0, 9.76, 1.47, 7.38, 0xffdea6, 24, 3.43)
  windowRows(top, 9.72, 7.21, 3, 1, 3.44)
  windowRows(back, 14.7, 7.21, 4, 2)
  windowRows(left[1], 9.84, 7.21, 3, 2)
  windowRows(rear, 9.68, 7.1, 3, 1, 3.36)
  balcony(top, 0, 3.53, 0.52, 9.82)
  balcony(left[3], -0.36, 3.23, 1.01, 8.77)
  windowRows(left[3], 9.68, 7.18, 3, 1, 3.34)
  box(0x6f3829, 0, 7.4, -11.6, 15.01, 0.205, 3.73)
  box(0x76392e, -6.12, 7.4, -4.9, 2.76, 0.205, 10.31)
  box(0x76392e, 0, 7.4, -0.757, 9.78, 0.205, 1.927)
  box(0x76392e, 6.16, 4.03, -4.9, 2.98, 0.22, 10.27)
  box(0xb7a98e, 0, -0.04, -5.06, 9.76, 0.147, 10.19)
  for (const s of sides) {
    const [gate] = shell(b, s * 2.99, 0, 3.81, 0.88, 3.45, 0xc18562, 23)
    gate.window(0, 0.75, 2.68, 1.49, 0.052, 6)
    for (let i = 0; i < 6; i++) gate.box(iron, (i - 2.5) * 0.245, 1.72, 0.202, 0.028, 1.96, 0.039)
    const wing = s < 0 ? left : right
    for (let i = 0; i < wing.length; i++)
      if (i !== 3 && i !== 1) wing[i].box(0x77534a, 0, 0.26, 0.04, 2.5, 0.521, 0.14)
    glass(wing[0], 0, 0.812, 1.257, 1.64, 0.062, 8, 2)
    top.box(cedar, s * 1.16, 1.67, 0.049, 0.183, 3.34, 0.25)
    top.box(brass, s * 1.16, 2.93, 0.049, 0.234, 0.11, 0.31)
    for (let i = 0; i < 6; i++) top.box(0x623e2a, s * 1.01, 1.37, -0.85 + i * 0.133, 0.088, 2.72, 0.085)
  }
  top.box(cedar, 0, 3.12, -0.524, 2.34, 0.56, 1.42)
  plate(top, 0, 3.112, 0.235, 2.87, 0.53, 'N U R Y A N', '#264837')
  plate(top, 1.534, 1.88, 0.215, 0.597, 0.341, '76/1', '#284754')
  for (let i = 0; i < 9; i++) top.box(cedar, -4.74 + i * 1.183, 3.244, 0.306, 0.09, 0.204, 0.897)
  rear.box(iron, 0, 0.158, 0.042, 9.76, 0.326, 0.176)
  rear.box(0x652f1e, 0, 3.21, 0.09, 9.76, 0.22, 0.553)
  rear.panel(0, 0.33, 3.123, 0.11, 9.76, 0xebbb86, 24)
  for (let j = 1; j < 15; j++) rear.box(0xb48450, 0, 0.33 + j * 0.195, 0.117, 9.76, 0.013, 0.021, 0, false)
  for (let i = 1; i < 15; i++)
    rear.box(0x926944, -4.865 + i * 0.649, 1.734, 0.118, 0.014, 2.773, 0.019, 0, false)
  letters(rear, 0, 1.879, 0.175, 5.085, 0.92, 'N U R Y A N', '#52792c')
  letters(rear, 0, 1.2, 0.175, 2.77, 0.28, 'Y E R E V A N')
  for (const x of [-3.34, 2.89]) left[3].window(x, 0.87, 2.53, 1.27)
  const door = left[3]
  door.arch(-0.33, 2.08, 0.765, 0, 2.98, 1.77, 0.19, 'gate', 0.065)
  for (let i = -4; i <= 4; i++) door.box(iron, -0.33 + 0.17 * i, 1.041, 0.221, 0.055, 2.084, 0.071)
  for (const y of [0.478, 1.46]) door.box(brass, -0.33, y, 0.245, 1.47, 0.04, 0.072)
  for (let i = 0; i < 5; i++) right[1].box(0x6c4b30, -4.08 + i * 2, 1.928, 0.049, 0.124, 3.81, 0.136)
  b.finish('Nuryan · breakfast court')
}
export function table(x, z, breakfast) {
  const cloth = breakfast ? 0xe7b27f : 0xb04739
  const w = breakfast ? 1.18 : 1.58
  box(cedar, x, 0.746, z, w, 0.074, 0.83)
  box(cloth, x, 0.792, z, w + 0.024, 0.019, 0.576)
  shade(x, 0.058, z, 2.16, 1.47)
  for (const s of sides) {
    for (const t of sides) box(cedar, x + s * (w / 2 - 0.084), 0.418, z + 0.331 * t, 0.061, 0.723, 0.061)
    const a = x + s * (0.368 + w / 2)
    const yellow = breakfast ? 0xffc339 : 0x395447
    box(yellow, a, 0.521, z, 0.41, 0.046, 0.431)
    for (const u of sides) {
      for (const v of sides) box(iron, a + 0.173 * u, 0.285, z + 0.18 * v, 0.024, 0.473, 0.026)
      box(iron, a + s * 0.185, 0.663, z + 0.164 * u, 0.028, 0.604, 0.028)
      box(yellow, a + s * 0.201, 0.915, z + 0.108 * u, 0.042, 0.293, 0.192, null, u * 0.293)
    }
    const t = x + s * w * 0.298
    cyl(cream, t, 0.817, z, 0.162, 0.03)
    cyl(0x396859, t, 0.835, z, 0.138, 0.008)
    cyl(cream, t, 0.846, z, 0.128, 0.013)
    for (let j = -1; j <= 1; j++)
      orb(breakfast ? 0xd59041 : 0x717128, t + j * 0.063, 0.877, z, 0.066, 0.062, 0.158, null, 0, 0.28)
    cyl(cream, t, 0.822, z + 0.253, 0.071, 0.023)
    cyl(0xf8dfcb, t, 0.876, z + 0.253, 0.051, 0.086)
    cyl(0x3c1f11, t, 0.919, z + 0.253, 0.042, 0.007)
  }
  cyl(0xf6d68a, x, 0.889, z - 0.19, 0.064, 0.176)
  for (let i = -1; i <= 1; i++) {
    bar(0x597433, x, 0.951, x + i * 0.061, 1.105 - 0.037 * i, z - 0.192, 0.014)
    orb(0xd83522, x + 0.061 * i, 1.106 - 0.037 * i, z - 0.191, 0.072)
  }
  cyl(0xa1492b, x, 0.832, z + 0.144, 0.099, 0.04)
  for (let j = 0; j < 4; j++)
    orb(0xf4ce8f, x + 0.04 * Math.sin(j * 2), 0.853 + j * 0.021, z + 0.146, 0.12, 0.045, 0.082)
}
export function plant(x, z, size, ground = 0.05) {
  shade(x, ground, z, size * 1.21, size * 0.791)
  cyl(0x96583c, x, ground + 0.21 * size, z, 0.232 * size, 0.42 * size)
  cyl(0xbf764f, x, ground + 0.397 * size, z, 0.266 * size, 0.09 * size)
  cyl(0x34231f, x, ground + 0.45 * size, z, 0.215 * size, 0.026 * size)
  for (let i = 0; i < 9; i++) {
    const a = i * 2.39,
      h = 0.49 + 0.245 * Math.sin(i * 4.71)
    orb(
      i % 2 ? 0x406428 : 0x759038,
      x + 0.112 * size * Math.sin(a),
      ground + size * (0.44 + h * 0.32),
      z + 0.112 * size * Math.cos(a),
      0.13 * size,
      h * size,
      0.054 * size,
      null,
      0.65,
      a,
      0,
      false,
    )
  }
}
const glow = flat(0xffe4a7)
function terrace() {
  serviceCart(breakfastCart, true)
  for (const s of sides) {
    for (const z of [-3.85, -7.29]) table(s * 2.71, z, true)
    plant(s * 3.89, -9.253, 1.31)
    plant(s * 3.54, -1.63, 1.08)
    plant(s * 1.65, 0.303, 0.83)
    for (let i = 0; i < 4; i++) plant(s * 1.3 + i * 0.62 - 1, 0.251, 0.5, 3.63)
  }
  for (let z = -1; z >= -10; z--) box(0x95856e, 0, 0.036, z, 9.62, 0.009, 0.014)
  for (let i = -5; i <= 5; i++) box(0x95856e, i * 0.92, 0.036, -5, 0.012, 0.01, 9.93)
  for (let j = 0; j < 3; j++) {
    const z = -2.12 - j * 3.121
    const line = (i) => 3.142 + 0.017 * (i - 7) ** 2
    for (let i = 0; i < 14; i++) {
      const u = -4.844 + i * 0.692,
        y = line(i)
      bar(iron, u, y, u + 0.692, line(i + 1), z, 0.017)
      box(iron, u, y - 0.066, z, 0.047, 0.136, 0.046)
      orb(glow, u, y - 0.171, z, 0.101, 0.15, 0.101)
    }
  }
  shade(0, 0.043, -9.49, 10.42, 2.485)
}

function classrooms(stone) {
  const b = make(stone)
  const [front, left, rear, right] = shell(b, 0, 0, 42.76, 22.84, 11.625, 0xe0be93, 0)
  for (const f of [left, right]) windowRows(f, 22.84, 11.15, 7, 3)
  windowRows(rear, 42.7, 11.15, 14, 3)
  for (let i = -6; i <= 6; i++) {
    const x = i * 3.196
    for (let j = 0; j < 3; j++) {
      if (Math.abs(i) < 2 && j === 0) continue
      glass(front, x, 1.25 + 3.462 * j, 2.211, 2.05, 0.087, 6 + ((i + 6 + j) % 6), 3, 0xece0c9)
      front.box(0x9a7867, x, 1.16 + 3.462 * j, 0.098, 2.49, 0.165, 0.28)
    }
  }
  for (const s of sides) {
    front.box(0xbe9169, 5.036 * s, 5.64, 0.18, 0.457, 11.31, 0.68)
    front.pillar(3.83 * s, 1.793, 0.28, 3.851, 0.239)
    front.panel(2.833 * s, 0.379, 3.98, 0.059, 2.32, 0x9a6e53, 22)
  }
  glass(front, 0, 0.42, 3.256, 2.952, 0.111, 9, 4)
  front.box(0x9a7053, 0, 3.846, 1.014, 9.593, 0.66, 2.61)
  plate(front, 0, 3.854, 2.419, 8.94, 0.556, 'ԽՐԻՄՅԱՆ ՀԱՅՐԻԿԻ ԱՆՎԱՆ ԴՊՐՈՑ   № 10', '#5d4839')
  for (let j = 0; j < 3; j++)
    front.box(0xad9e8b, 0, 0.095 + j * 0.167, 1.686 - j * 0.208, 9.78, 0.154, 3.372 - j * 0.416)
  front.box(0xcbbbad, 0, 0.125, 9.78, 5.74, 0.136, 13.18)
  // Long zinc hipped roof with shallow standing seams.
  const A = [-21.87, 11.66, 0.46],
    B = [21.87, 11.66, 0.46],
    C = [21.87, 11.66, -23.3],
    D = [-21.87, 11.66, -23.3],
    L = [-11.12, 13.7, -11.42],
    R = [11.12, 13.7, -11.42]
  for (const [i, pts] of [
    [A, B, R, L],
    [B, C, R, R],
    [C, D, L, R],
    [D, A, L, L],
  ].entries())
    front.quad(pts, 21, [0x8d9397, 0x777a7c, 0x687075, 0x929192][i])
  for (const side of [front, left, right, rear])
    side.box(0x887466, 0, 11.425, 0.14, side === left || side === right ? 23.18 : 43.45, 0.38, 0.654)
  for (const s of sides) {
    const x = s * 12.188
    for (const y of [0.58, 1.485]) front.box(iron, x, y, 12.7, 18.54, 0.063, 0.078)
    front.box(0xa38b79, x, 0.258, 12.7, 18.54, 0.421, 0.312)
    for (let j = -32; j <= 32; j++) front.box(iron, x + j * 0.287, 1.032, 12.7, 0.035, 1.177, 0.04)
    for (let j = -2; j <= 2; j++) front.box(0xc09975, x + 4.606 * j * s, 0.921, 12.7, 0.43, 1.784, 0.485)
  }
  b.finish('School No. 10')
}
function suite(stone) {
  const b = make(stone),
    f = b.frame(0, 0)
  const warm = flat(0xffdea3)
  f.box(0x68594f, 0, 2.09, 0.301, 6.03, 4.18, 0.45)
  glass(f, 0, 0.167, 4.536, 3.32, 0.54, 15, 6, iron)
  for (const s of sides) {
    f.box(0x524941, s * 2.714, 2.157, 0.696, 0.702, 4.175, 1.044)
    f.box(warm, s * 2.79, 2.101, 1.227, 0.031, 3.86, 0.025)
    f.box(brass, s * 0.152, 1.46, 0.692, 0.038, 0.997, 0.085)
    plant(s * 2.07, 1.032, 1.336)
  }
  f.box(0x524941, 0, 3.95, 0.674, 6.137, 0.706, 1.079)
  f.box(warm, 0, 4.042, 1.227, 5.612, 0.036, 0.027)
  letters(f, 0, 3.369, 0.717, 2.673, 0.426, 'E R I A', '#fac679')
  letters(f, 0, 2.932, 0.72, 2.383, 0.216, 'S U I T E   H O T E L')
  b.finish('Eria Suite · lobby entrance')
}
export function charentsBuildings(build, stone, sights) {
  for (const [site, name, draw] of [
    [roses, 'Չարենցի 28', restaurant],
    [nuryan, 'Նուրյան', hotel],
    [school, 'Դպրոց թիվ 10', classrooms],
  ])
    sights.push(build(site, name, () => draw(stone), 0))
  return [
    build(roses, 'Վարդեր', garden, 0),
    build(nuryan, 'Նախաճաշ', terrace, 0),
    build(eria, 'Էրիա', () => suite(stone), 0),
  ]
}
// Tabletop cut-ins use the actual tray on the cart. There is no separate
// scene or teleport. Looking away or walking immediately restores control.
function serviceCart({ x, z }, hotel) {
  const wood = hotel ? 0x98583a : 0x6a3823,
    cloth = hotel ? 0xe6cc91 : 0xb44731
  box(wood, x, 0.586, z, 1.94, 0.871, 0.755)
  for (let j = -9; j <= 9; j++)
    box(j % 2 ? wood : cedar, x + 0.098 * j, 0.586, z + 0.381, 0.089, 0.826, 0.042)
  box(0x432a21, x, 1.025, z, 2.17, 0.078, 0.842)
  for (let j = -3; j <= 3; j++) box(0xb07a4f, x, 1.071, z + 0.118 * j, 2.11, 0.038, 0.114)
  box(cloth, x, 1.093, z, 1.38, 0.009, 0.845)
  for (const s of sides) {
    cyl(iron, x + 0.798 * s, 0.198, z + 0.366, 0.186, 0.047, PI / 2)
    cyl(brass, x + 0.798 * s, 0.198, z + 0.396, 0.133, 0.041, PI / 2)
    cyl(iron, x + 0.798 * s, 0.198, z + 0.419, 0.051, 0.035, PI / 2)
    for (const u of [0.56, 0.635]) box(cream, x + u * s, 1.099, z, 0.021, 0.003, 0.844)
    plant(x + 0.886 * s, z - 0.175, 0.453, 1.088)
  }
  const u = x - 0.308,
    v = z + 0.071
  const dish = (px, pz, r, tint) => {
    cyl(tint, px, 1.124, pz, r, 0.046)
    cyl(cream, px, 1.148, pz, r * 0.94, 0.009)
    cyl(tint, px, 1.154, pz, r * 0.856, 0.008)
  }
  dish(u, v, 0.21, hotel ? 0x333436 : 0x326268)
  if (hotel) {
    cyl(0xb4421b, u, 1.163, v, 0.166, 0.01)
    box(iron, u - 0.231, 1.146, v + 0.1, 0.221, 0.036, 0.057, null, 0, 0.36)
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = 0.027 * Math.sqrt(i)
      orb(
        i % 3 ? 0xe4532c : 0xba3019,
        u + r * Math.cos(a),
        1.177,
        v + r * Math.sin(a),
        0.067,
        0.026,
        0.052,
        null,
        0,
        a,
      )
    }
    for (const s of sides) {
      const t = u + 0.063 * s
      orb(0xffedc5, t, 1.194, v + 0.041 * s, 0.162, 0.031, 0.145)
      orb(0xffae15, t, 1.212, v + 0.041 * s, 0.066, 0.036, 0.069)
    }
  } else {
    cyl(0xdfc383, u, 1.163, v, 0.165, 0.01)
    for (let i = -2; i <= 2; i++) {
      const t = u + i * 0.059
      const l = 0.241 - 0.019 * i * i
      orb(i % 2 ? 0x6b7323 : 0x596124, t, 1.19, v, 0.074, 0.074, l)
      for (let j = -2; j <= 2; j++)
        orb(0x778032, t, 1.194, v + j * 0.12 * l, 0.075, 0.068, 0.011, null, 0, Math.sin(i + j) * 0.4)
    }
    cyl(0xefeadb, u + 0.146, 1.178, v - 0.104, 0.068, 0.07)
    cyl(0xfff7dd, u + 0.146, 1.214, v - 0.104, 0.058, 0.01)
  }
  for (let j = 0; j < 23; j++)
    orb(
      j % 2 ? 0x638633 : 0x486529,
      u + 0.127 * Math.cos(j * 5),
      1.23,
      v + 0.106 * Math.sin(j * 1.03),
      0.012,
      0.007,
      0.029,
      null,
      0,
      j,
    )
  for (let j = 0; j < 4; j++)
    orb(0xe3ad65, x + 0.013 * j, 1.12 + 0.021 * j, z - 0.264, 0.257, 0.035, 0.117, null, 0, j * 0.18)
  const t = x + 0.299
  dish(t, v, 0.128, 0x317e75)
  if (hotel) {
    cyl(cream, t, 1.207, v, 0.067, 0.112)
    cyl(0x4d281c, t, 1.266, v, 0.058, 0.008)
    cyl(0x2e190f, t, 1.271, v, 0.052, 0.005)
    for (let j = 0; j < 12; j++)
      orb(cream, t + 0.075 + 0.029 * Math.sin(j * 0.524), 1.205 + 0.037 * Math.cos(j * 0.524), v, 0.013)
    cyl(0xddc199, t - 0.181, 1.139, v - 0.046, 0.069, 0.077)
    cyl(0xb7561b, t - 0.181, 1.183, v - 0.046, 0.062, 0.011)
    for (let i = 0; i < 5; i++)
      orb(
        0xf49023,
        t - 0.18 + 0.032 * Math.sin(i * 1.3),
        1.188,
        v - 0.046 + 0.028 * Math.cos(i * 1.3),
        0.043,
        0.027,
        0.034,
      )
  } else {
    cyl(0xe6dabc, t, 1.166, v, 0.071, 0.031)
    cyl(0xdb771d, t, 1.257, v, 0.067, 0.171)
    cyl(0xfba038, t, 1.346, v, 0.071, 0.012)
    for (let j = 0; j < 3; j++)
      orb(
        0xffb23e,
        t + Math.sin(j * 2.09) * 0.033,
        1.353,
        v + Math.cos(j * 2.09) * 0.033,
        0.066,
        0.038,
        0.063,
      )
    for (let i = 0; i < 3; i++)
      orb(
        0xf19722,
        t - 0.175 + 0.044 * Math.sin(i * 3),
        1.147,
        v + 0.092 * Math.cos(i * 3),
        0.103,
        0.091,
        0.092,
      )
  }
}
export function mealView(camera, age, dish, hotel) {
  const { x, z } = hotel ? breakfastCart : lunchCart,
    site = hotel ? nuryan : roses
  const f = 0.5 - 0.5 * Math.cos((age * PI) / 3.85)
  const centre = x + (dish ? 0.219 : -0.219)
  const eye = site.world(centre + 0.232 - 0.298 * f, z + 0.592 - 0.073 * f),
    target = site.world(centre, z + 0.032)
  camera.position.set(eye.x, 1.73 + 0.145 * f, eye.z)
  camera.lookAt(target.x, 1.138, target.z + 0.054)
  camera.fov = 40 - 3 * f
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
}
