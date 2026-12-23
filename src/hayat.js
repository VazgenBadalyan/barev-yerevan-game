import { coffeeTray } from './hayatCoffee.js'
import * as T from 'three'
import { box, cyl, orb, mesh, PI, shade, label, decal, paint, std, flat, twin, textures } from './engine.js'
import { Stone } from './stonework.js'
import { glass } from './stationBuildings.js'
import { vineLeaves } from './marketDetails.js'
import { axis, lip, rise, shell, stools, tables, trunk } from './hayatPlan.js'

const wood = 0x67402a,
  cedar = 0x945833,
  shellWhite = 0xf6edce,
  copper = 0xbd6236,
  teal = 0x316661,
  ink = 0x36291e
const both = [-1, 1]
function cafeSign() {
  const map = paint(512, 362, (c) => {
    c.fillStyle = '#fffbf2'
    c.fillRect(0, 0, 512, 362)
    c.fillStyle = '#353634'
    c.font = '600 56px Georgia,serif'
    c.textAlign = 'center'
    c.fillText('KONDI_HAYAT', 256, 86, 444)
    c.fillStyle = '#476f52'
    c.font = '47px Georgia,serif'
    c.fillText('C A F E', 256, 315)
    c.translate(176, 163)
    c.strokeStyle = '#586641'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(70, 31, 173, -1)
    c.stroke()
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? -1 : 1
      c.fillStyle = ['#486746', '#749566', '#668c53'][i % 3]
      c.beginPath()
      c.ellipse(11 + i * 17, 6 + 5 * Math.sin(i * 0.42) + s * 21, 35, 10, s * 0.61, 0, 2 * PI)
      c.fill()
    }
  })
  return std(0xffffff, { map })
}

function passage(b) {
  const f = b.frame(0, 0)
  // The upper room bridges the lane entry, with a projecting balcony.
  for (const [i, [x, z, w, d, h]] of shell.entries()) {
    const m = i === 5 ? cedar : i === 6 ? teal : i === 4 ? 0xc9a387 : 0xab8970
    box(m, x, (h - 1.58) / 2, z, w, h + 1.58, d)
    for (const side of both) {
      const wall = f.shift(x, z + side * (d / 2 + 0.008), side < 0 ? PI : 0)
      wall.panel(0, -1.5, h, 0, w, shellWhite, i === 6 ? 25 : i < 2 ? 24 : i === 4 ? 23 : 22)
      if (i < 2) {
        wall.panel(0, -1.36, 1.36, 0.01, w, 0xe0c7a6, 22)
        glass(wall, 0, 1.63, 1.45, 1.22, 0.02, 9 + i, 2, wood)
        wall.box(cedar, 0, 1.6, 0.092, 1.72, 0.085, 0.19)
        glass(wall, 0, 4.1, 1.83, 1.69, 0.025, 7 + i, 3, wood)
      }
      f.shift(x + side * (w / 2 + 0.009), z, (-side * PI) / 2).panel(
        0,
        -1.49,
        h,
        0,
        d,
        0xf1e1ca,
        i > 1 ? 22 : 23,
      )
    }
    if (i < 5) box(0x776658, x, h + 0.04, z, w + 0.22, 0.108, d + 0.23)
  }

  box(wood, axis, 4.9, -2.34, 2.64, 3.17, 4.68)
  f.panel(axis, 3.32, 6.49, 0.012, 2.61, 0xedd3b7, 24)
  glass(f, axis, 3.56, 1.81, 2.31, 0.038, 8, 3, wood)
  box(wood, 0.75, 3.36, 0.37, 9.69, 0.23, 1.23)
  box(wood, 0.75, 6.46, 0.37, 9.69, 0.23, 1.23)
  box(0x77685b, 0.75, 6.563, -1.76, 9.69, 0.097, 6.12)
  for (let i = 0; i < 59; i++) {
    const x = -3.966 + i * 0.162
    box(0x8f8277, x, 6.61, -1.76, 0.047, 0.068, 6.13)
    box(cedar, x, 3.903, 0.893, 0.06, 0.99, 0.067)
    box(wood, x, 3.965, 0.899, 0.104, 0.173, 0.084, null, 0, 0, PI / 4)
  }
  box(wood, 0.75, 4.414, 0.884, 9.61, 0.108, 0.142)
  for (let j = 0; j < 8; j++) {
    const x = -3.944 + j * 1.338
    box(wood, x, 4.88, 0.88, 0.137, 3.11, 0.132)
    box(cedar, x, 3.18, 0.366, 0.145, 0.204, 1.22)
    for (const s of both) box(cedar, x + s * 0.25, 6.106, 0.884, 0.085, 0.693, 0.095, null, 0, 0, -s * 0.79)
  }
  for (let j = 0; j < 9; j++) box(cedar, axis, 3.274, -0.24 - j * 0.521, 2.55, 0.181, 0.138)
  for (const s of both) {
    const x = axis + s * 1.24
    box(wood, x, 1.91, -0.014, 0.141, 3.04, 0.174)
    box(teal, x, 1.81, -0.653, 0.15, 2.47, 1.2)
    for (let j = 0; j < 9; j++) box(0x508681, x - s * 0.084, 1.81, -0.107 - j * 0.13, 0.02, 2.45, 0.031)
    for (const y of [1, 2.48]) box(ink, x - s * 0.114, y, -0.653, 0.058, 0.069, 1.22)
  }
  const pole = -0.26
  cyl(wood, pole, 1.84, 0.237, 0.082, 3.15)
  box(ink, pole + 0.412, 3.149, 0.264, 1.02, 0.046, 0.052)
  for (const x of [0.034, 0.58]) box(ink, x, 2.993, 0.262, 0.015, 0.31, 0.015)
  box(wood, 0.31, 2.43, 0.254, 1.231, 0.882, 0.082)
  decal(cafeSign(), 0.31, 2.43, 0.302, 1.211, 0.863)
  cyl(ink, 0.761, 3.016, 0.27, 0.139, 0.073)
  orb(0xffdaa2, 0.761, 2.949, 0.27, 0.109)
  decal(label('253', '#184c53', '#fff5ce', 1.5), 2.945, 2.47, 0.06, 0.373, 0.248)
  // Hang framed views of the city in the covered passage.
  for (let j = 0; j < 3; j++)
    for (const s of both) {
      const z = -1.9 - 0.99 * j,
        x = axis + 1.218 * s
      box(wood, x, 1.964 - j * 0.104, z, 0.074, 0.598, 0.829)
      box(0xe8dfcb, x - 0.045 * s, 1.964 - j * 0.104, z, 0.023, 0.532, 0.765)
      const photo = f.shift(x - 0.062 * s, z, (s * PI) / 2)
      photo.panel(0, 1.753 - j * 0.104, 2.173 - j * 0.104, 0, 0.63, 0xb28d65, 8 + j)
    }
}

function paving() {
  // The promenade descends through the tunnel. Both walking height and the
  // visible step noses are taken from the same four risers.
  for (let i = 0; i < 4; i++) {
    const y = rise * (4 - i),
      d = lip[i] - lip[i + 1]
    box(0xaa947d, axis, y - 0.25, (lip[i] + lip[i + 1]) / 2, 2.61, 0.5, d + 0.004)
    box(0xd9c9ae, axis, y - 0.034, lip[i + 1], 2.6, 0.068, 0.091)
    for (let j = 0; j < 4; j++)
      box(0x918371, axis + (j - 1.5) * 0.511, y + 0.004, lip[i] - d * 0.5, 0.012, 0.007, d)
  }
  box(0x948571, 0.12, -0.936, -11.55, 8.61, 1.85, 13.9)
  const map = twin(textures.concrete_pavement_02)
  map.wrapT = map.wrapS = T.RepeatWrapping
  map.repeat.set(2.37, 3.72)
  map.needsUpdate = true
  decal(std(0xffebcc, { map, emissive: 0x463729 }), 0.12, 0, -11.55, 8.61, 13.9, 0, -PI / 2)
}
function vineTree(leaves) {
  const [x, z] = trunk
  cyl(0xb79b78, x, 0.105, z, 0.81, 0.209)
  cyl(0x573c26, x, 0.212, z, 0.73, 0.069)
  cyl(0xf4ead7, x, 0.636, z, 0.226, 1.26, 0, 0, -0.04)
  cyl(wood, x + 0.1, 1.75, z, 0.19, 1.13, 0, 0, -0.092)
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      r = 1.67 + (i % 3) * 0.63
    const cx = x + 0.17 + Math.sin(a) * r,
      cz = z + Math.cos(a) * r,
      cy = 3.65 + i * 0.227
    const h = Math.hypot(cy - 2, r)
    box(
      wood,
      (x + 0.17 + cx) / 2,
      (cy + 2) / 2,
      (z + cz) / 2,
      0.137,
      h,
      0.142,
      null,
      Math.atan2(r, cy - 2),
      a,
    )
    for (let j = 0; j < 7; j++) {
      const b = j * 2.23 + i
      decal(
        leaves,
        cx + Math.cos(b) * 0.92,
        cy + 0.51 * Math.sin(3 * b),
        cz + Math.sin(b) * 0.996,
        2.62,
        2.35,
        b,
        0.59 + (j % 4) * 0.47,
      )
    }
  }
  for (const s of both) {
    for (let i = 0; i < 12; i++) {
      const u = s > 0 ? 4 : -3.86,
        v = -4.91 - 0.927 * i
      decal(leaves, u, 2.95 + 0.43 * Math.sin(i), v, 2.13, 1.91, i * 0.92, 0.61)
      decal(leaves, u, 2.087 + 0.67 * Math.cos(i * 1.945), v, 1.2, 1.92, s * 1.481, 0.216)
      if (i % 3 === 0) {
        cyl(copper, u, 0.276, v, 0.282, 0.568)
        cyl(0xb25336, u, 0.517, v, 0.317, 0.112)
        decal(leaves, u, 0.859, v, 1.13, 0.97, s * 1.123)
        decal(leaves, u, 0.862, v, 1.13, 1.01, 0.12)
      }
    }
  }
}

function textile() {
  const map = paint(512, 512, (c) => {
    c.fillStyle = '#842134'
    c.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 12; j++)
      for (let k = 0; k < 12; k++) {
        c.save()
        c.translate(((j + 0.5) * 512) / 12, ((k + 0.5) * 512) / 12)
        c.rotate(PI / 4)
        c.fillStyle = '#b63237'
        c.fillRect(-13, -13, 26, 26)
        c.fillStyle = (j + k) % 2 ? '#ce6d44' : '#e1b682'
        c.fillRect(-7, -7, 14, 14)
        c.fillStyle = '#752334'
        c.fillRect(-4, -4, 8, 8)
        c.restore()
      }
    c.strokeStyle = '#ffd594'
    c.lineWidth = 5
    for (const d of [5, 39]) c.strokeRect(d, d, 512 - 2 * d, 512 - 2 * d)
  })
  // Square woven cloth on a round top, with the corners hanging lower.
  const cloth = new T.PlaneGeometry(1.27, 1.27, 30, 30),
    p = cloth.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getY(i),
      r = Math.hypot(x, z),
      a = Math.atan2(x, z),
      drop = Math.max(0, r - 0.466)
    const f = drop ? (0.466 + drop * (0.21 + 0.091 * Math.cos(20 * a) + 0.079 * Math.sin(14 * a))) / r : 1
    p.setXYZ(i, x * f, 0.753 - 0.94 * drop, -z * f)
  }
  cloth.computeVertexNormals()
  return [cloth, std(0xffffff, { map, side: T.DoubleSide })]
}
function cup(x, y, z) {
  cyl(shellWhite, x, y + 0.013, z, 0.085, 0.018)
  cyl(shellWhite, x, y + 0.049, z, 0.049, 0.069)
  cyl(0x361e13, x, y + 0.084, z, 0.044, 0.002)
  cyl(copper, x, y + 0.072, z, 0.05, 0.006)
  orb(shellWhite, x + 0.052, y + 0.055, z, 0.041, 0.042, 0.013)
}
function garden() {
  const [g, m] = textile()
  for (const [i, [x, z]] of tables.entries()) {
    shade(x, 0.007, z, 1.69, 1.66)
    cyl(wood, x, 0.369, z, 0.1, 0.71)
    cyl(ink, x, 0.703, z, 0.46, 0.07)
    mesh(g, m, x, 0, z).rotation.y = i * 0.571
    cyl(0x548479, x, 0.821, z, 0.056, 0.139)
    for (let k = 0; k < 7; k++) {
      const a = k * 2.419
      cyl(0x5b8536, x + 0.036 * Math.sin(a), 0.919, z + 0.037 * Math.cos(a), 0.004, 0.17, 0.49, a)
      orb(
        [0xfff1c8, 0xfcb32f, 0xf05529][k % 3],
        x + 0.074 * Math.sin(a),
        0.999 + 0.041 * Math.sin(a * 3),
        z + 0.073 * Math.cos(a),
        0.058,
      )
    }
    for (const s of both) cup(x + (i ? 0 : s * 0.27), 0.754, z + (i ? s * 0.27 : 0))
  }
  for (const [i, [x, z]] of stools.entries()) {
    shade(x, 0, z, 0.75, 0.77)
    cyl(0x71543e, x, 0.221, z, 0.209, 0.431)
    for (let j = 0; j < 9; j++) {
      const a = j * 0.6981
      cyl(j % 2 ? 0x916952 : wood, x + 0.193 * Math.cos(a), 0.208, z + 0.191 * Math.sin(a), 0.025, 0.412)
    }
    cyl(0xcda77c, x, 0.419, z, 0.204, 0.04)
    const m = [0xc64131, 0x326758, 0x294568, 0xa83428, 0xc58222][i % 5]
    box(m, x, 0.463, z, 0.387, 0.058, 0.384, null, 0, i * 0.33)
    box(m, x, 0.493, z, 0.362, 0.03, 0.361, null, 0, i * 0.33)
  }
}
function stall(b, leaves) {
  const f = b.frame(0, -16.03)
  f.panel(1.164, 0.194, 2.715, 0.04, 4.858, 0x31251d, 21)
  for (const [n, y] of [1.179, 1.759, 2.37].entries()) {
    box(cedar, 1.138, y, -15.79, 4.746, 0.074, 0.396)
    for (let j = 0; j < 11; j++) {
      const x = j * 0.417 - 0.956
      if (j >= 4 && j <= 7) continue
      const kind = (j + n * 4) % 5
      if (kind === 2) {
        for (let k = 0; k < 4; k++) cup(x, y + 0.038 + k * 0.068, -15.742)
        continue
      }
      if (kind === 4) continue
      const h = 0.155 + 0.1 * kind
      cyl([0x945331, 0xb35c36, 0x4b6b59, 0x8d2e1f][(j + n) % 4], x, y + 0.036 + h / 2, -15.77, 0.113, h)
      cyl(0xe0ac72, x, y + 0.053 + h, -15.77, 0.102, 0.039)
      cyl(0xfce2b9, x, y + 0.04 + h * 0.51, -15.77, 0.114, h * 0.33)
    }
  }
  const board = paint(512, 440, (c) => {
    c.fillStyle = '#213d38'
    c.fillRect(0, 0, 512, 440)
    c.strokeStyle = '#fcde9b'
    c.lineWidth = 4
    c.strokeRect(12, 12, 488, 416)
    c.fillStyle = '#f7f1d1'
    c.textAlign = 'center'
    c.font = 'italic 53px Georgia,serif'
    c.fillText('Kondi Hayat', 256, 101)
    c.font = '34px "Noto Sans Armenian",sans-serif'
    c.fillText('Սուրճ   •   650 ֏', 256, 181)
    c.fillText('Գաթա   •   700 ֏', 256, 242)
    c.fillText('Գաթա և սուրճ  •  1100 ֏',256,303)
    c.font = 'italic 33px Georgia,serif'
    c.fillStyle = '#e9c783'
    c.fillText('Անուշ լինի՜', 256, 375)
  })
  box(wood, 1.322, 1.774, -15.52, 1.603, 1.41, 0.107)
  decal(std(0xffffff, { map: board }), 1.322, 1.774, -15.452, 1.549, 1.354)
  for (const s of both) box(wood, 1.113 + s * 2.369, 1.49, -13.81, 0.139, 2.99, 0.152)
  box(wood, 1.11, 2.964, -14.768, 5.02, 0.199, 3.43)
  box(cedar, 1.11, 1.03, -13.93, 5.042, 0.102, 0.948)
  for (let i = 0; i < 22; i++)
    box(i % 2 === 0 ? wood : cedar, i * 0.218 - 1.173, 0.51, -13.538, 0.202, 0.958, 0.074)
  decal(label('ԿՈՆԴԻ ՀԱՅԱԹ', '#265047', '#ffe0a6', 5.1), 1.11, 2.719, -13.197, 2.323, 0.472)
  for (let i = 0; i < 12; i++)
    decal(leaves, -1.3 + 0.421 * i, 3.119 + 0.2 * Math.cos(i), -13.351, 0.812, 1.067, i * 0.28, 0.167)
  for (let j = 0; j < 2; j++) glass(f, -2.732 + 4.9 * j, 3.57, 1.53, 1.343, 0.061, 9 + j, 3, teal)
  for (const x of [1.67, 1.96, 2.25]) cup(x, 1.084, -13.76)
  coffeeTray()
  const glow = flat(0xffdd95)
  for (let k = 0; k < 3; k++) {
    const z = -6.67 - 2.866 * k
    for (let i = 0; i < 16; i++) {
      const x = 0.55 * i - 4.012,
        y = 2.993 + 0.035 * x * x
      box(ink, x, y, z, 0.565, 0.019, 0.019, null, 0, 0, Math.atan(0.07 * x))
      if (i % 2) continue
      cyl(ink, x, y - 0.079, z, 0.031, 0.158)
      orb(glow, x, y - 0.186, z, 0.115, 0.141, 0.115)
    }
  }
}
export function drawHayat(stone) {
  const b = new Stone(stone, false, 0, (x, z) => ({ x, z }))
  paving()
  passage(b)
  b.finish('Կոնդի հայաթ')
}
export function furnishHayat(stone) {
  const b = new Stone(stone, false, 0, (x, z) => ({ x, z })),
    leaves = vineLeaves()
  vineTree(leaves)
  garden()
  stall(b, leaves)
  b.finish('Կոնդի հայաթ')
}
