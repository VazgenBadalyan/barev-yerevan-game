import * as T from 'three'
import yerazBlocks from './yerazBlocks.json' with { type: 'json' }
import {
  box,
  orb,
  cyl,
  shade,
  solid,
  beginProp,
  endProp,
  tree,
  scene,
  mat,
  mesh,
  decal,
  paint,
  label,
  std,
  flat,
  PI,
  TAU,
  rnd,
  pick,
} from './engine.js'
import { bench, flowers } from './cascade.js'
import { X, F } from './interior.js'
import { apartment } from './home.js'

const pink = 0xde9987,
  rose = 0xcf8779,
  honey = 0xe6a170,
  ivory = 0xffe9c9,
  iron = 0x282c32
const base = 4.25,
  storey = 3.15
export const erazBlocks = []
export const districtCars = [
  [194, 94.6, 1],
  [178, 94.6, -1],
  [151, 94.6, 1],
  [235, 94.6, -1],
  [266, 94.6, 1],
  [191, 109.3, -1],
  [243, 109.3, 1],
  [167, 109.3, 1],
  [286, 109.3, -1],
]
function reflection(arched, light = false) {
  const tex = paint(256, 384, (c, w, h) => {
    c.beginPath()
    if (arched) c.arc(128, 127, 127, PI, 2 * PI)
    else (c.moveTo(0, 0), c.lineTo(w, 0))
    c.lineTo(w, h)
    c.lineTo(0, h)
    c.closePath()
    c.clip()
    c.fillStyle = '#3f302a'
    c.fillRect(0, 0, w, h)
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, light ? '#ffe2a0' : '#7694ac')
    g.addColorStop(0.48, light ? '#c49361' : '#415368')
    g.addColorStop(1, light ? '#674434' : '#28303a')
    c.fillStyle = g
    c.fillRect(9, 9, w - 18, h - 18)
    for (let i = 0; i < 10; i++) {
      const y = rnd(162, 280)
      c.fillStyle = '#25212b50'
      c.fillRect(i * 26, y, 26, h - y)
      for (let j = y + 9; j < h; j += 21) {
        c.fillStyle = '#eddab921'
        c.fillRect(i * 26 + 6, j, 14, 11)
      }
    }
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#eee7ce25'
      c.fillRect(10 + i * 9, 35, 5, h)
      c.fillRect(w - 15 - i * 9, 35, 5, h)
    }
    c.fillStyle = '#3f302a'
    c.fillRect(124, 0, 8, h)
    if (arched) c.fillRect(0, 126, w, 8)
    c.lineWidth = 19
    c.strokeStyle = '#553e32'
    c.stroke()
  })
  return std(0xffffff, { map: tex, alphaTest: 0.45, roughness: 0.44, emissive: light ? 0x553117 : 0x0b1016 })
}

// Staggered tuff courses, each with a slightly different mineral colour.
function tuff() {
  const map = paint(1024, 1024, (c, w, h) => {
    c.fillStyle = '#ac948c'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 12; j++)
      for (let i = -1; i < 6; i++) {
        const x = ((i + 0.5 * (j % 2)) * w) / 6,
          y = (j * h) / 12
        c.fillStyle = pick(['#f0e7e3', '#e3d1c8', '#fbede7', '#eed8d9', '#e8dfdc', '#e5d5ce', '#ede8df'])
        c.fillRect(x + 0.85, y + 0.74, w / 6 - 1.55, h / 12 - 1.33)
        for (let n = 0; n < 170; n++) {
          c.fillStyle = pick(['#83382915', '#e8896916', '#65191209', '#fffff426'])
          c.fillRect(x + rnd(0, w / 6 - 17), y + rnd(0, h / 12), rnd(1, 17), rnd(0.5, 3.1))
        }
      }
    for (let n = 0; n < 62000; n++) {
      c.fillStyle = pick(['#8b61552e', '#fff5ef73', '#482a1b30'])
      c.fillRect(rnd(0, w), rnd(0, h), rnd(0.4, 2.2), rnd(0.3, 1.8))
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  const m = std(0xffffff, { map })
  m.onBeforeCompile = mat.wall.onBeforeCompile
  m.customProgramCacheKey = mat.wall.customProgramCacheKey
  return m
}
export function buildFronts(mapped = false) {
  const stone = tuff()
  const glass = [reflection(false), reflection(false, true)],
    arch = reflection(true)
  const fan = paint(128, 128, (c) => {
    c.fillStyle = '#dadbcd'
    c.fillRect(0, 0, 128, 128)
    c.strokeStyle = '#909797'
    c.lineWidth = 4
    for (let i = 0; i < 13; i++) {
      c.beginPath()
      c.arc(64, 64, 3 + i * 4, 0, TAU)
      c.stroke()
    }
    for (let i = 0; i < 6; i++) {
      c.fillStyle = '#777d79'
      c.fillRect(62, 7, 4, 113)
      c.translate(64, 64)
      c.rotate(PI / 6)
      c.translate(-64, -64)
    }
  })
  const grille = std(0xffffff, { map: fan })
  // Local +Z is the outward normal. Each bay has a physical reveal, sill and balcony rail.
  function facade(x, z, angle, width, floors, tint, main = false, shops = false, gates = []) {
    const cs = Math.cos(angle),
      sn = Math.sin(angle)
    const b = (m, u, h, d, w, y, l, t, rot = 0) =>
      box(m, x + cs * u + sn * d, h, z - sn * u + cs * d, w, y, l, t, 0, angle, rot)
    const sign = (m, u, h, d, w, y) => decal(m, x + cs * u + sn * d, h, z - sn * u + cs * d, w, y, angle)
    const count = Math.round(width / 3.35),
      span = width / count,
      top = base + floors * storey
    for (const h of [base - 0.18, base + 0.1, top - 0.1, top + 0.14])
      b(mat.wall, 0, h, 0.15, width + 0.32, 0.19, 0.45, h > 5 ? tint : 0xb4a495)
    if (main) {
      for (const d of [-1, 1]) {
        b(stone, d * 6.611, F + 1.54, 0.05, 0.281, 3.15, 0.3, tint)
      }
      b(stone, 0, F + 2.915, 0.126, 13.467, 0.58, 0.297, tint)
      b(stone, 0, F - 0.111, 0.106, 13.461, 0.233, 0.267, tint)
      b(stone, -2.05, F - 0.115, 1.04, 8.04, 0.269, 2.221, tint)
      b(stone, -2.05, F + 3.11, 1.04, 8.04, 0.202, 2.221, tint)
      for (const v of [-5.925, 1.828]) b(stone, v, F + 1.51, 1.96, 0.275, 3.16, 0.268, tint)
    }
    const portal = main ? 0 : -100
    for (let i = 0; i < count; i++) {
      const u = (i - (count - 1) / 2) * span
      const tower = i === 1 || i === count - 2 || Math.abs(u) < 1.72
      const balcony = i % 5 === 1 || i % 5 === 2 || tower
      if (Math.abs(u - portal) > 4.4 && !gates.some(g => Math.abs(z - sn * u - g.a[1]) < 3.22)) {
        if (i % 3 === 1 || !shops) {
          sign(arch, u, 1.81, 0.056, 2.06, 3.49)
          for (let a = 0; a < 13; a++) {
            const theta = (PI * (a + 0.5)) / 13
            b(
              mat.wall,
              u + 1.1 * Math.cos(theta),
              2.46 + 1.1 * Math.sin(theta),
              0.091,
              0.174,
              0.271,
              0.164,
              0xc3b4a8,
              theta,
            )
          }
          for (const k of [-1, 1]) b(mat.wall, u + k * 1.1, 1.2, 0.09, 0.17, 2.43, 0.16, 0xccbfb0)
        } else {
          sign(glass[i % 2], u, 1.51, 0.053, span - 0.12, 2.97)
          b(mat.dark, u, 3.46, 0.21, span, 0.92, 0.5)
        }
      }
      const relief = tower ? 0.34 : 0.07
      if (tower) {
        b(mat.wall, u, top + 0.38, 0, span + 0.1, 0.84, 0.7, tint)
        for (const k of [-1, 1])
          b(mat.wall, u + k * span * 0.25, top + 0.92, 0.11, span * 0.53, 0.18, 0.88, tint, -k * 0.24)
      }
      for (let j = 0; j < floors; j++) {
        const y = base + j * storey
        if (main && j === 4 && Math.abs(u) < 6.6) continue
        const upper = j === floors - 1 && tower
        const deep = balcony && i % 2 === 1
        const windowW = balcony ? 2.05 : 1.69
        const offset = deep ? 1.15 : relief
        if (deep) {
          b(0x5e4b49, u, y + 1.5, 0.026, span - 0.14, 3.05, 0.05)
          for (const k of [-1, 1])
            b(mat.wall, u + k * (span / 2 - 0.125), y + 1.54, 0.54, 0.25, 3.12, 1.15, tint)
          b(mat.wall, u, y + 3.04, 0.57, span, 0.24, 1.23, tint)
        } else if (tower) b(stone, u, y + 1.56, 0.116, span, 3.16, 0.34, tint)
        const depth = deep ? 0.065 : relief + 0.028
        const height = upper ? 2.73 : balcony ? 2.46 : 1.7
        const yc = y + (balcony ? height * 0.5 + 0.18 : 1.68)
        sign(upper ? arch : glass[+(rnd() < 0.093)], u, yc, depth + 0.018, windowW, height)
        b(mat.wall, u, yc - height * 0.5 - 0.035, depth, windowW + 0.19, 0.112, 0.27, 0xe1b29c)
        if (balcony) {
          const w = deep ? span - 0.35 : 2.16
          b(mat.wall, u, y + 0.15, offset + 0.06, w + 0.08, 0.22, 0.39, ivory)
          b(mat.wall, u, y + 1, offset + 0.12, w + 0.1, 0.125, 0.26, ivory)
          for (let n = 0; n < 8; n++) {
            const h = u + ((n - 3.5) * w) / 8
            b(ivory, h, y + 0.595, offset + 0.128, 0.076, 0.73, 0.081)
            b(ivory, h, y + 0.51, offset + 0.128, 0.128, 0.235, 0.131)
          }
          if (deep && rnd() < 0.45) {
            b(0x925440, u + 0.23, y + 1.1, offset + 0.02, 1.26, 0.2, 0.26)
            for (let l = 0; l < 6; l++)
              orb(
                pick([0x466526, 0x718339, 0xb43642]),
                x + cs * (u - 0.29 + l * 0.2) + sn * offset,
                y + 1.27,
                z - sn * (u - 0.29 + l * 0.2) + cs * offset,
                0.36,
                0.28,
                0.34,
              )
          }
        } else if (rnd() < 0.39) {
          b(0xe4dfcf, u + 0.84, y + 0.4, 0.3, 0.77, 0.49, 0.5)
          sign(grille, u + 0.74, y + 0.39, 0.565, 0.406, 0.406)
        }
      }
    }
    if (shops) {
      const brands = [
        ['ՀԱՑԱՏՈՒՆ', '#663c31'],
        ['BLOOM   flowers', '#345747'],
        ['ՍՈՒՐՃ   /   COFFEE', '#322926'],
        ['ՄԱՐԿԵՏ', '#773935'],
        ['APRIKOT', '#91482d'],
        ['ԴԵՂԱՏՈՒՆ   +', '#286347'],
      ]
      for (let n = 0; n < count - 1; n += 3) {
        const [logo, col] = brands[(n / 3 + Math.round(x)) % brands.length]
        const u = (n + 1.5 - count / 2) * span
        b(col, u, 3.55, 0.345, span * 2.76, 0.71, 0.38)
        sign(label(logo, col, '#ffecd3', 7), u, 3.55, 0.541, 4.53, 0.65)
        b(col, u, 2.91, 0.71, span * 2.42, 0.104, 1.48)
        for (let r = -9; r <= 9; r++) b(0xffe7c4, u + r * 0.41, 2.89, 1.42, 0.125, 0.139, 0.13)
      }
    }
  }
  function block(x, z, w, d, floors, tint, faces, main = false) {
    const h = base + floors * storey
    const gates = mapped && d === 58
      ? yerazBlocks[10790277].portals.filter(g => (g.a[0] < X) === (x < X)).sort((a,b) => a.a[1] - b.a[1])
      : []
    if (!mapped) erazBlocks.push([x, z, w, d])
    function mass(X, Y, Z, W, H, D, color) {
      box(stone, X, Y + H / 2, Z, W, H, D, color)
      solid(X, Z, W, D, Y, H)
    }
    if (main) {
      // Leave a real opening in the ground floor and the apartment level.
      for (const k of [-1, 1]) {
        mass(x + k * (w / 4 + 2.35), 0, z, w / 2 - 4.7, base, d, 0xa8a09d)
        mass(x + k * (w / 4 + 3.35), F, z, w / 2 - 6.7, storey, d, tint)
      }
      mass(x, 0, z - 5, 9.4, base, 6, 0x9a938e)
      solid(x, 31.9, 3.17, 0.15, 0, 3).carsOnly = true
      mass(x, base, z, w, F - base - 0.07, d, tint)
      mass(x, F + storey, z, w, h - F - storey, d, tint)
    } else {
      let start = z - d / 2
      const section = end => {
        if (end - start > 0.01) mass(x, 0, (start + end) / 2, w, base, end - start, 0xaba49d)
      }
      for (const g of gates) {
        section(g.a[1] - g.width / 2)
        start = g.a[1] + g.width / 2
      }
      section(z + d / 2)
      mass(x, base, z, w, h - base, d, tint)
    }
    box(mat.wall, x, h + 0.08, z, w + 0.58, 0.34, d + 0.56, tint)
    box(0x77655e, x, h + 0.29, z, w + 0.61, 0.135, d + 0.63)
    box(mat.wall, x, h + 1.07, z, w * 0.44, 1.65, d * 0.59, tint)
    for (const a of faces) {
      const ax = Math.sin(a),
        az = Math.cos(a),
        side = Math.abs(ax) > 0.5
      facade(
        x + (ax * w) / 2,
        z + (az * d) / 2,
        a,
        side ? d : w,
        floors,
        tint,
        main && a === 0,
        !mapped && Math.abs(z + (az * d) / 2 - 102) < 18,
        gates,
      )
    }
  }
  block(X, 24, 68, 16, 8, pink, [0], true)
  for (const k of [-1, 1]) {
    block(X + k * (mapped ? 39.5 : 41.5), 45, mapped ? 11 : 15, 58, 8, k < 0 ? honey : rose, [
      (-k * PI) / 2,
      (k * PI) / 2,
    ])
    block(X + k * (mapped ? 30 : 35), 81, mapped ? 29 : 38, 14, 7, pink, [0, PI, (-k * PI) / 2])
    if (mapped) continue
    block(X + k * 68, 47, 16, 62, 8, rose, [0, (-k * PI) / 2])
    block(X + k * 47, 125, 55, 16, 7, k > 0 ? honey : pink, [PI, 0, (-k * PI) / 2])
    block(X + k * 81, 142, 13, 50, 8, pink, [PI, (-k * PI) / 2])
  }
  if (mapped) return
  block(X, 157, 80, 15, 5, rose, [PI])
  // Frame the T-junction with a stepped row of apartment blocks.
  for (let n = 0; n < 6; n++) {
    block(312 + (n % 2) * 1.8, 18 + n * 31, 20, 30.95, [6, 7, 5, 7, 6, 8][n], n % 2 ? pink : rose, [-PI / 2])
  }
}

function globes(x, z) {
  beginProp()
  cyl(iron, x, 1.46, z, 0.069, 2.92)
  for (const [r, h, y] of [
    [0.17, 0.3, 0.15],
    [0.11, 0.69, 0.44],
    [0.11, 0.14, 2.33],
    [0.11, 0.12, 2.9],
  ])
    cyl(iron, x, y, z, r, h)
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2
    for (let j = 0; j < 7; j++) {
      const t = ((j + 0.5) * PI) / 7
      cyl(
        iron,
        x + Math.cos(a) * (0.32 - 0.32 * Math.cos(t)),
        2.42 + 0.37 * Math.sin(t),
        z - Math.sin(a) * (0.32 - 0.32 * Math.cos(t)),
        0.024,
        0.18,
        0,
        a,
        -t,
      )
    }
    cyl(iron, x + 0.64 * Math.cos(a), 2.44, z - 0.64 * Math.sin(a), 0.091, 0.075)
    orb(mat.bulb, x + 0.64 * Math.cos(a), 2.265, z - 0.64 * Math.sin(a), 0.32)
  }
  orb(mat.bulb, x, 3.12, z, 0.395)
  endProp(x, z, 0.29, 0.29, 0, 3.25, 'lamp')
  shade(x, 0, z, 1.25, 1.17)
}

function street() {
  box(mat.floor, 215, -0.16, 91, 178, 0.304, 177)
  box(mat.road, 205, -0.052, 102, 178, 0.1, 12.8)
  for (let x = 119; x < 302; x += 5) {
    box(0xeae1cc, x, 0.012, 102, 2.3, 0.018, 0.104)
    for (const s of [-1, 1]) {
      box(mat.wall, x, 0.062, 102 + s * 8.48, 5, 0.14, 0.21)
      if (x < 199 || x > 219) box(0xfffcdf, x, 0.016, 102 + s * 7.32, 0.11, 0.016, 2.11)
    }
  }
  for (let z = 96.4; z < 108; z += 1.07) box(0xf1ebdc, X, 0.014, z, 4.5, 0.019, 0.55)
  for (const i of [144, 167, 199, 218, 246, 269, 292]) {
    for (const z of [91.5, 112.5]) {
      tree(i, 0, z, rnd(6.3, 9.4), 0)
      box(mat.grass, i, 0.06, z, 1.61, 0.16, 1.7)
    }
  }
  for (const x of [158, 183, 225, 255, 282]) for (const z of [92, 112]) globes(x, z)
  for (const k of [-1, 1]) {
    const x = X + 7.4 * k
    box(mat.wall, x, 0.68, 88.4, 6.4, 1.36, 1.42, 0x9d8879)
    solid(x, 88.4, 6.4, 1.42, 0, 1.36)
    decal(label(k < 0 ? 'Ե Ր Ա Զ' : 'Y E R A Z', '#544038', '#fff1c6', 5.6), x, 0.79, 89.13, 5.78, 1.07)
    flowers(x, 0.03, 90.32, 6, 1.59, 0xe86d3c)
    for (const i of [0, 1, 2, 3]) {
      const post = X + (2.6 + i * 3.1) * k
      beginProp()
      cyl(mat.dark, post, 0.42, 92, 0.084, 0.84)
      cyl(mat.gold, post, 0.69, 92, 0.089, 0.054)
      endProp(post, 92, 0.168, 0.168, 0, 0.84, 'post')
    }
  }
  for (const x of [144, 214.8, 279]) {
    cyl(iron, x, 1.73, 93.15, 0.052, 3.46)
    decal(label('Ն. ԱԴՈՆՑԻ ՓՈՂՈՑ', '#174065', '#f9f9ed', 6.8), x, 3.14, 93.23, 3.16, 0.53)
    decal(label('N. ADONTS ST.', '#174065', '#f9f9ed', 6.8), x, 2.7, 93.23, 3.16, 0.414)
    solid(x, 93.15, 0.13, 0.13, 0, 3)
  }
  for (const x of [135, 287]) {
    cyl(iron, x, 2.1, 95, 0.077, 4.2)
    decal(label('ԵՐԱԶ   ↑   ADONTS', '#1d504e', '#fffbdd', 6), x, 3.6, 95, 4.4, 0.81, -PI / 2)
    decal(label('ԿԱՍԿԱԴ   ↑   CASCADE', '#1d504e', '#fffbdd', 6), x + 0.06, 3.6, 95, 4.4, 0.81, PI / 2)
  }
  // A pocket garden between the opposite rows of apartments.
  for (const k of [-1, 1]) {
    box(mat.grass, X + k * 6.6, 0.043, 131, 8.7, 0.102, 28)
    for (let i = 0; i < 5; i++) {
      tree(X + k * 8, 0, 120 + i * 5.3, rnd(4, 7), 2)
      flowers(X + k * 4.3, 0.083, 120 + i * 5.3, 2.4, 3, i % 2 ? 0xffdb42 : 0xea423c, 0.36)
    }
  }
  for (let i = 0; i < 14; i++) {
    const x = 131 + i * 13
    tree(x, 0, 7, rnd(7, 13), 1)
    tree(x, 0, 170, rnd(9, 14), 1)
  }
  box(mat.road, 291, -0.048, 90, 10.26, 0.101, 174)
  for (let z = 11; z < 175; z += 5) {
    if (Math.abs(z - 102) > 9) box(0xe7dec5, 291, 0.013, z, 0.114, 0.015, 2.42)
    if (Math.abs(z - 102) > 10) box(mat.wall, 285.7, 0.073, z, 0.207, 0.146, 5)
    box(mat.wall, 296.23, 0.073, z, 0.19, 0.147, 5)
  }
  for (const z of [93, 111]) for (let j = -4; j <= 4; j++) box(0xf7eee0, 291 + j, 0.016, z, 0.523, 0.02, 3.43)
  for (let z = 12; z < 175; z += 14) {
    tree(298, 0, z, 9, 1)
    globes(297.32, z + 7)
    bench(299.9, 0, z + 7, 1)
  }
  for (const x of [28, 88]) {
    cyl(iron, x, 2.123, 95.41, 0.069, 4.23)
    decal(label('ԵՐԱԶ    /    YERAZ    ↑', '#1c5654', '#fff4db', 5.6), x, 3.84, 95.4, 4.2, 0.791, -PI / 2)
    decal(
      label('ԿԱՍԿԱԴ    /    CASCADE    ↑', '#1c5654', '#fff4db', 5.6),
      x + 0.033,
      3.84,
      95.4,
      4.2,
      0.791,
      PI / 2,
    )
    solid(x, 95.41, 0.17, 0.17, 0, 4)
  }
}
export function courtyard(mapped = false) {
  box(mat.brick, X, 0.001, 61, 7.9, 0.012, 57)
  for (const k of [-1, 1]) {
    for (const s of [-1, 1]) box(mat.wall, X + s * 3.7, 0.013, 60, 0.18, 0.018, 54, 0xb9a189)
    for (const z of mapped ? [42, 57] : [45, 68]) {
      const half = mapped ? 6.6 : 8.35
      const x = X + 16.6 * k
      box(mat.grass, x, 0.026, z + 2, 22.6, 0.102, half * 2 + 0.1)
      for (const a of [-1, 1]) {
        const xx = x + 11.27 * a
        box(mat.wall, xx, 0.084, z + 2, 0.21, 0.166, half * 2 + 0.24, 0xb2a798)
        box(mat.grass, xx, 0.34, z + 2, 0.49, 0.57, half * 2 + 0.24, 0x789244)
        for (let j = 0; j < 34; j++)
          orb(mat.grass, xx, rnd(0.53, 0.66), z + 2 - half + 0.05 + j * (half * 2 - 0.2) / 33, 0.65, 0.42, 0.76, 0x638536, 0, 0, 0, false)
        box(mat.wall, x, 0.082, z + 2 + half * a, 22.53, 0.17, 0.19, 0xb4a892)
        tree(x + k * 6 * a, 0, z + 3, rnd(6.8, 10.4), a < 0 ? 0 : 4)
        solid(x + k * 6 * a, z + 3, 0.64, 0.64, 0, 4)
      }
      for (let j = 0; j < 6; j++) {
        const xx = X + k * rnd(7.2, 10.4),
          zz = z + 2 + (j - 2.5) * (mapped ? 2.06 : 2.44)
        const h = rnd(1.2, 3.25)
        tree(xx, 0, zz, h, 3)
        flowers(X + 6.68 * k, 0.08, zz, 1.43, 2.13, j % 2 ? 0xffa51e : 0xdb3246, 0.53)
      }
      for (let j = 0; j < 5; j++) {
        const xx = x + 3.6 * k,
          zz = z - 2 + j * 1.87
        orb(mat.grass, xx, 0.57, zz, 1.88, 1.3, 1.74, 0x83994d)
      }
    }
    for (const z of [38.4, 55, 62, 78.4, 86]) globes(X + k * 4.63, z)
    for (const z of [44, 50.6, 65.2, mapped ? 68 : 73]) bench(X + k * 4.56, 0, z, k)
    for (const z of [42, 53, 64]) tree(X + 29.52 * k, 0, z, rnd(5, 8), 1)
    for (const z of mapped ? [] : [121, 130, 142]) {
      tree(X + 13.4 * k, 0, z, 8, 0)
      bench(X + 11.78 * k, 0, z, k)
      globes(X + 9.47 * k, z + 2)
    }
  }
  // Playhouse with a slide, climbing rungs and covered platform.
  const x = X - 14,
    z = mapped ? 62 : 68
  box(0xc18c61, x, 0.12, z, 5.7, 0.1, 6.9)
  for (const k of [-1, 1])
    for (const a of [-1, 1]) cyl(0xed843c, x + k * 0.91, 1.48, z + a * 0.87, 0.069, 2.96)
  box(0xe5c697, x, 1.38, z, 2.04, 0.17, 1.94)
  for (const k of [-1, 1]) box(0x338a5e, x + k * 0.59, 3.2, z, 1.46, 0.13, 2.6, null, 0, 0, -k * 0.6)
  for (let i = 0; i < 5; i++) box(0xefc551, x, 0.22 + i * 0.27, z - 1.12, 1.12, 0.086, 0.31)
  for (const k of [-1, 1]) box(0xffb734, x + 0.43 * k, 0.99, z + 2.12, 0.11, 0.39, 2.94, null, 0.46)
  box(0xd75832, x, 0.8, z + 2.12, 0.86, 0.11, 2.94, null, 0.46)
  solid(x, z + 1, 2, 4.6)
}
export function eraz() {
  street()
  buildFronts()
  courtyard()
  return apartment()
}
