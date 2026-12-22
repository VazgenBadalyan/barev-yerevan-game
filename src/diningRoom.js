import { sign } from './lavashSigns.js'
import * as T from 'three'
import { box, orb, cyl, mesh, shade, PI, TAU, decal, rnd, pick, std, scene } from './engine.js'
import { cabinetX, hostTable, tables } from './diningPlan.js'
import { diner, server, dumpling, waiter } from './diners.js'

const iron = 0x302927,
  ceramic = 0xfaf3e5,
  bottle = 0x183626,
  brass = 0xc49a5c
export const lavashVenue = { doors: [], updates: [] }
export function spot(m, x, y, z, w) {
  decal(m.glow, x, y, z, w, w)
}
export function plant(m, x, y, z, h, n = 21) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4,
      l = rnd(0.35, 0.91) * h,
      r = 0.29 * l
    orb(
      pick([0x374923, 0x668035, 0x475927, 0x234326, 0x819746]),
      x + r * Math.sin(a),
      y + l * 0.38,
      z + r * Math.cos(a),
      0.154 * l,
      l,
      0.067 * l,
      null,
      rnd(0.35, 1.11),
      a,
      0,
      false,
    )
  }
}
function vase(m, x, y, z, h) {
  cyl(0xb4643b, x, y + 0.19 * h, z, 0.184 * h, 0.38 * h)
  cyl(0x8d482d, x, y + 0.358 * h, z, 0.21 * h, 0.074 * h)
  cyl(iron, x, y + 0.4 * h, z, 0.18 * h, 0.019)
  plant(m, x, y + h * 0.37, z, h, 39)
}
export function chair(m, x, z, a, y = 0) {
  const at = (mat, u, h, v, w, l, d, rx = 0) =>
    box(
      mat,
      x + u * Math.cos(a) + v * Math.sin(a),
      y + h,
      z + v * Math.cos(a) - u * Math.sin(a),
      w,
      l,
      d,
      null,
      rx,
      a,
    )
  for (let s of [-1, 1]) {
    at(iron, s * 0.194, 0.224, 0.18, 0.038, 0.448, 0.037, -0.119)
    at(iron, s * 0.194, 0.427, -0.18, 0.038, 0.855, 0.04, -0.054)
  }
  const painted = Math.cos(x * 3.03 + z * 2.585) > 0.047
  at(painted ? 0x35524b : m.oak, 0, 0.812, -0.225, 0.471, 0.103, 0.041, -0.11)
  for (const k of [-1, 1])
    at(painted ? 0x33463f : 0x6d4d32, 0.124 * k, 0.654, -0.211, 0.023, 0.262, 0.022, -0.12)
  at(m.oak, 0, 0.432, 0, 0.482, 0.044, 0.457)
  at(0x796656, 0, 0.473, 0, 0.461, 0.056, 0.441)
  shade(x, y + 0.022, z, 0.91, 0.84)
}
function glass(m, x, y, z) {
  cyl(m.glass, x, y + 0.085, z, 0.036, 0.158)
  cyl(0xbca996, x, y + 0.011, z, 0.036, 0.009)
  cyl(0x962c18, x, y + 0.048, z, 0.031, 0.073)
  cyl(0xc85d36, x, y + 0.085, z, 0.031, 0.003)
}
function crockery(x, y, z, r) {
  shade(x, y - 0.009, z, r * 3.5, r * 3.46)
  cyl(0x49302a, x, y + 0.003, z, r * 0.927, 0.006)
  cyl(ceramic, x, y + 0.013, z, r, 0.015)
  cyl(0x407371, x, y + 0.021, z, r * 0.923, 0.003)
  cyl(ceramic, x, y + 0.024, z, r * 0.89, 0.004)
}
export function setTable(m, x, z, y, type, angle = 0) {
  const c = Math.cos(angle),
    s = Math.sin(angle)
  crockery(x, y, z, 0.149)
  const ax = x - 0.208 * c,
    az = z + 0.208 * s
  box(0xf5e7cd, ax, y + 0.009, az, 0.092, 0.015, 0.208, null, 0, angle)
  box(0x9a3322, ax, y + 0.017, az, 0.094, 0.003, 0.035, null, 0, angle)
  for (let i of [1, -1])
    box(0xcdc3b6, x + 0.186 * c * i, y + 0.025, z - 0.186 * s * i, 0.014, 0.01, 0.21, null, 0, angle)
  if (type === 'khinkali') glass(m, x + 0.395 * c, y, z - 0.116 * c)
  else glass(m, x + 0.164 * c - 0.205 * s, y, z - 0.164 * s - 0.205 * c)
  if (type === 'soup') {
    cyl(0x913919, x, y + 0.067, z, 0.114, 0.09)
    cyl(0xc67734, x, y + 0.114, z, 0.109, 0.007)
    for (let j = 0; j < 10; j++)
      orb(
        j % 2 ? 0xe9daae : 0x4e6827,
        x + rnd(-0.05, 0.05),
        y + 0.118,
        z + rnd(-0.06, 0.06),
        0.021,
        0.009,
        0.019,
      )
  } else if (type === 'dolma') {
    for (let i = 0; i < 8; i++)
      cyl(
        i % 2 ? 0x585d25 : 0x45441d,
        x + ((i % 4) - 1.5) * 0.042,
        y + 0.049 + Math.floor(i / 4) * 0.038,
        z,
        0.022,
        0.13,
        PI / 2,
      )
    orb(0xfff5d3, x, y + 0.107, z, 0.118, 0.04, 0.066)
  } else if (type === 'grill') {
    for (let i = -1; i <= 1; i++) {
      cyl(0xc79652, x + i * 0.046, y + 0.045, z, 0.004, 0.27, PI / 2)
      for (let j = -2; j <= 2; j++)
        box(
          j === 1 ? 0xb9371a : pick([0x91421f, 0x77371f, 0x9d552b]),
          x + i * 0.046,
          y + 0.069,
          z + j * 0.041,
          0.046,
          0.049,
          0.043,
          null,
          0.25,
          rnd(-0.39, 0.39),
          0.29,
        )
    }
    orb(0xa42611, x + 0.093, y + 0.058, z, 0.061)
  } else if (type === 'salad') {
    cyl(0x255c5a, x, y + 0.042, z, 0.125, 0.04)
    for (let j = 0; j < 38; j++) {
      const a = j * 2.4,
        r = 0.1 * Math.sqrt(j / 38)
      orb(
        pick([0x617f23, 0xf2e0b9, 0xb52511, 0xb93713, 0x43682b]),
        x + r * Math.cos(a),
        y + 0.095 - r * 0.34,
        z + r * Math.sin(a),
        0.051,
        0.041,
        0.039,
        null,
        0.33,
        a,
      )
    }
  }
}
function centerpiece(m, x, z, y) {
  cyl(bottle, x, y + 0.105, z, 0.043, 0.211)
  cyl(bottle, x, y + 0.229, z, 0.017, 0.119)
  cyl(0xe2c993, x, y + 0.103, z, 0.044, 0.09)
  cyl(0x902c1b, x, y + 0.28, z, 0.019, 0.04)
  for (let i of [-1, 1]) {
    cyl(i < 0 ? 0xaba49c : 0x45342b, x + i * 0.092, y + 0.044, z, 0.03, 0.088)
    orb(brass, x + i * 0.092, y + 0.087, z, 0.059, 0.046, 0.059)
  }
}
function pendant(m, x, z, y, r) {
  const h = 3.88 - y
  cyl(iron, x, y + h * 0.5, z, 0.01, h)
  cyl(iron, x, 3.797, z, 0.076, 0.122)
  const rim = [
    [1, 0],
    [0.993, 0.147],
    [0.943, 0.423],
    [0.813, 0.765],
    [0.571, 1.11],
    [0.344, 1.348],
    [0.254, 1.478],
    [0.132, 1.503],
    [0.01, 1.503],
  ]
  const shade = new T.LatheGeometry(
    rim.map(([u, v]) => new T.Vector2(u * r, v * r)),
    24,
  )
  mesh(shade, m.woven, x, y, z, false)
  for (const [w, l] of [
    [1, 0],
    [0.95, 0.376],
    [0.244, 1.477],
  ])
    mesh(new T.TorusGeometry(w * r, 0.01, 5, 30), m.oak, x, y + r * l, z, false).rotation.x = PI / 2
  for (let j = 0; j < 18; j++) {
    const a = (j * TAU) / 18
    for (let k = 0; k < 6; k += 2) {
      const [r1, h1] = rim[k],
        [r2, h2] = rim[k + 2]
      box(
        0x826341,
        x + Math.sin(a) * r * (r1 + r2) * 0.5,
        y + r * (h1 + h2) * 0.5,
        z + Math.cos(a) * r * (r1 + r2) * 0.5,
        0.009,
        r * Math.hypot(h2 - h1, r2 - r1),
        0.011,
        null,
        Math.atan2(r2 - r1, h2 - h1),
        a,
      )
    }
  }
  orb(m.amber, x, y + 0.119, z, 0.164, 0.198, 0.164)
  cyl(m.amber, x, y + 0.05, z, r * 0.489, 0.009)
  spot(m, x, y + 0.063, z + 0.281, r * 3.55)
}
function table(m, x, z, w, d) {
  box(m.oak, x, 0.763, z, w, 0.078, d)
  box(0x3e2820, x, 0.709, z, w - 0.081, 0.076, d - 0.08)
  for (let i of [-1, 1])
    for (let j of [-1, 1])
      box(iron, x + i * (w * 0.5 - 0.117), 0.374, z + j * (d * 0.5 - 0.101), 0.055, 0.697, 0.055)
  shade(x, 0.035, z, w * 1.95, d * 1.86)
}
function bread(m, x, z, y) {
  cyl(m.oak, x, y + 0.049, z, 0.141, 0.091)
  cyl(0x3c2115, x, y + 0.086, z, 0.131, 0.026)
  for (let j = 0; j < 4; j++) {
    const a = j * 0.503
    box(0xe1b16f, x, y + 0.116 + j * 0.019, z, 0.235, 0.023, 0.143, null, 0.08, a, 0.106)
    for (let k = 0; k < 26; k++)
      orb(
        0x965c2e,
        x + rnd(-0.064, 0.064),
        y + 0.131 + j * 0.019,
        z + rnd(-0.053, 0.053),
        rnd(0.004, 0.018),
        0.003,
        0.009,
      )
  }
}
function host(m) {
  const { x, z } = hostTable
  table(m, x, z, 1.6, 1.098)
  chair(m, x, z - 0.783, 0, 0.038)
  chair(m, x, z + 0.81, PI, 0.038)
  lavashVenue.updates.push(diner(x, z - 0.783, 0, 0.038, 6, 15, 1, 'khinkali', 0xffffff))
  pendant(m, x, z, 2.337, 0.449)
  box(0x853a29, x, 0.804, z, 0.623, 0.008, 1.14)
  for (let sign of [-1, 1])
    for (let i = 0; i < 19; i++) {
      box(0xdcb678, x + sign * 0.276, 0.81, z - 0.519 + i * 0.057, 0.033, 0.003, 0.033, null, 0, PI / 4)
      box(0x5a2119, x + sign * 0.276, 0.812, z - 0.519 + i * 0.057, 0.019, 0.002, 0.019, null, 0, PI / 4)
    }
  setTable(m, x, z - 0.349, 0.812, 'khinkali', PI)
  setTable(m, x, z + 0.355, 0.812, 'khinkali')
  crockery(x, 0.812, z, 0.242)
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7
    const u = 0.156 * Math.cos(a),
      v = z + 0.156 * Math.sin(a)
    shade(u, 0.821, v, 0.19, 0.195)
    dumpling(u, 0.839, v, 0.064)
    for (let j = 0; j < 19; j++) {
      const b = j * 2.4,
        r = rnd(0.022, 0.051)
      orb(
        0x684938,
        u + r * Math.cos(b),
        0.839 + 0.064 * (1.13 - (1.19 * r) / 0.064) + 0.02,
        v + r * Math.sin(b),
        0.0028,
      )
    }
  }
  dumpling(x, 0.84, z, 0.076)
  const serving = [
    [-0.063, 0.392],
    [0.063, 0.392],
    [0, 0.291],
  ].map(([u, v]) => dumpling(x + u, 0.84, z + v, 0.056))
  lavashVenue.updates.push((dt, t, cue, talking, q, seat, finished) => {
    for (const item of serving) item.visible = !finished
  })
  // The other piece on his plate moves with his hand.
  dumpling(x + 0.059, 0.84, z - 0.357, 0.054)
  centerpiece(m, 0.49, z - 0.08, 0.802)
  crockery(-0.481, 0.802, z, 0.141)
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4,
      r = 0.104 * Math.sqrt(i / 12),
      u = -0.481 + r * Math.cos(a),
      v = z + r * Math.sin(a)
    orb(i % 3 ? 0xa7341d : 0x4c6222, u, 0.871 - r * 0.24, v, 0.058, 0.046, 0.052, null, 0, a)
    for (let k = 0; k < 4; k++)
      orb(0x4b6722, u, 0.89 - r * 0.24, v, 0.055, 0.004, 0.013, null, 0, a + k * 1.042)
  }
  bread(m, 0.533, z + 0.29, 0.803)
  for (const u of [-0.204, 0.204]) {
    for (let j = -1; j <= 1; j++) box(0xdad3ce, u + j * 0.006, 0.844, z - 0.264, 0.003, 0.003, 0.042)
  }
  vase(m, -0.634, 0.802, z - 0.237, 0.264)
  // Small moving wisps above the shared platter.
  const steam = new T.SpriteMaterial({
    map: m.glow.map,
    color: 0xfff3df,
    transparent: true,
    opacity: 0.21,
    depthWrite: false,
  })
  for (let i = 0; i < 6; i++) {
    const w = new T.Sprite(steam)
    scene.add(w)
    lavashVenue.updates.push((dt, t) => {
      const k = (t * 0.53 + i / 6) % 1
      w.position.set(
        0.112 * Math.sin(i * 4.3) + 0.039 * Math.sin(t * 3 + i),
        0.931 + 0.236 * k,
        z + 0.103 * Math.cos(i),
      )
      w.scale.set(0.128, 0.292, 0.091).multiplyScalar(Math.sin(k * PI))
    })
  }
}

// Wall-mounted baskets of ivy on the plaster piers and beside the windows.
function ivy(m, x, y, z, a, count = 6) {
  const u = Math.cos(a),
    v = Math.sin(a)
  const point = (s, d) => [x + u * s + v * d, z - v * s + u * d]
  const [bx, bz] = point(0, 0.147)
  cyl(0x5b5344, bx, y, bz, 0.169, 0.199)
  for (const h of [-0.085, 0, 0.085]) cyl(iron, bx, y + h, bz, 0.175, 0.016)
  for (let i = 0; i < count; i++) {
    const n = 8 + Math.floor(rnd(0, 10)),
      sway = rnd(-0.057, 0.057)
    for (let j = 0; j < n; j++) {
      const s = (i / count - 0.5) * 0.348 + j * sway + 0.073 * Math.cos(i + j * 0.542),
        h = 0.131 + 0.082 * Math.sin(0.67 * j) - 0.057 * j
      const [lx, lz] = point(s, 0.221 - 0.075 * Math.cos(i + j * 0.246))
      orb(
        pick([0x506640, 0x607b44, 0x7b9045, 0x415b29, 0x586b34]),
        lx,
        y + h,
        lz,
        0.098,
        0.118,
        0.035,
        null,
        0.263,
        a + 0.4 * Math.cos(j * 4),
        j % 2 ? 0.55 : -0.55,
        false,
      )
    }
  }
}
function cabinet(m, x, z) {
  box(m.boards, x, 0.451, z, 0.709, 0.826, 0.67)
  for (let j = 0; j < 3; j++) {
    const y = 0.242 + 0.243 * j
    box(0xb1a595, x, y, z + 0.342, 0.676, 0.213, 0.024)
    box(0xe6dfd1, x, y, z + 0.358, 0.663, 0.198, 0.024)
    box(iron, x, y, z + 0.396, 0.129, 0.022, 0.057)
  }
  box(ceramic, x, 0.922, z, 0.759, 0.085, 0.721)
  cyl(iron, x, 1.288, z, 0.025, 0.663)
  cyl(iron, x, 0.996, z, 0.123, 0.065)
  box(m.boards, x, 1.642, z, 0.446, 0.338, 0.324)
  for (const sign of [-1, 1]) {
    box(m.amber, x, 1.642, z + sign * 0.172, 0.426, 0.292, 0.028)
    for (let k = 0; k < 3; k++) box(m.oak, x, 1.548 + k * 0.096, z + sign * 0.197, 0.474, 0.029, 0.033)
  }
  spot(m, x, 1.644, z + 0.239, 0.877)
}
function framedPictures(m) {
  // Place individual prints in the alcove, each in its own shadowbox.
  const prints = [
    [20, 40, 80, 82],
    [144, 39, 114, 72],
    [302, 62, 78, 57],
    [18, 168, 76, 57],
    [141, 169, 118, 63],
    [311, 171, 81, 57],
    [24, 283, 85, 38],
    [158, 280, 89, 38],
    [294, 264, 103, 45],
    [21, 357, 86, 43],
    [147, 353, 118, 49],
    [316, 349, 60, 48],
  ]
  for (let i = 0; i < prints.length; i++) {
    const [u, v, w, h] = prints[i],
      row = Math.floor(i / 3),
      col = i % 3
    const artwork = m.gallery.clone()
    const map = m.gallery.map.clone()
    map.repeat.set((w - 12) / 410, (h - 11) / 410)
    map.offset.set((u + 5) / 410, 1 - (v + h - 6) / 410)
    map.needsUpdate = true
    artwork.map = artwork.emissiveMap = map
    const x = [-0.863, 0.012, 0.885][col] + (row % 2 ? 0.055 : -0.042),
      y = 2.695 - 0.414 * row + 0.033 * Math.sin(i * 3.415)
    const width = col === 1 ? 0.691 : 0.463,
      height = row === 2 ? 0.249 : 0.31
    box(0x4b3b32, x - 0.013, y - 0.022, -12.695, width + 0.025, height + 0.03, 0.021)
    box(i % 3 === 1 ? 0xb09267 : 0x705139, x, y, -12.666, width, height, 0.04)
    box(0xe6dbbe, x, y, -12.64, width - 0.043, height - 0.046, 0.015)
    decal(artwork, x, y, -12.626, width - 0.085, height - 0.09)
  }
}
function diningNook(m) {
  // The plaster opening, two white service chests and the framed photographs
  // are on the axis of the dining room. The green sign is on the bar return.
  const plaster = m.plaster,
    grey = 0x8d8b80
  box(grey, 0, 1.94, -12.79, 3.748, 3.82, 0.176)
  framedPictures(m)
  box(0x9f7d48, 0, 0.684, -12.348, 3.41, 0.819, 0.248, null, -0.124)
  box(0xba935d, 0, 0.464, -12.128, 3.44, 0.133, 0.652)
  box(iron, 0, 0.211, -12.245, 3.375, 0.41, 0.449)
  for (let j = 0; j < 7; j++) {
    box(0x977b56, (j - 3) * 0.48, 0.818, -12.181, 0.47, 0.463, 0.146, null, -0.12)
  }
  for (const s of [-1, 1]) {
    ivy(m, s * 1.373, 2.181, -12.548, 0, 4)
    orb(0x66685c, s * 1.361, 0.733, -11.973, 0.536, 0.413, 0.276, null, -0.299, -s * 0.164, s * 0.25)
    const x = s * cabinetX
    box(plaster, x, 1.824, -11.625, 0.445, 3.636, 2.127)
    box(0x55625a, x, 0.5, -10.552, 0.453, 0.989, 0.13)
    box(0x647262, x, 1.019, -10.487, 0.48, 0.068, 0.186)
    cabinet(m, x, -10.163)
    ivy(m, x, 2.959, -10.539, 0)
    pendant(m, s * 0.856, -11.887, 2.453, 0.213)
  }
  box(plaster, 0, 3.467, -11.632, 4.55, 0.621, 2.145)
  box(0x51473e, 0, 3.146, -10.603, 4.55, 0.084, 0.244)
  box(m.amber, 0, 3.127, -11.217, 3.346, 0.034, 0.047)
  box(m.teal, -3.586, 1.936, -12.548, 3.023, 3.843, 0.236)
  decal(sign(false, 'bar'), -3.578, 2.186, -12.407, 1.923, 0.848)
  box(m.oak, -3.585, 0.912, -12.212, 2.963, 0.092, 0.619)
  for (const x of [-4.734, -3.991, -2.96, -2.471]) vase(m, x, 0.969, -12.143, rnd(0.298, 0.48))
}
function crossPanel(m, x, z, w) {
  const h = 0.837
  box(m.boards, x, 0.485, z, w, h, 0.092)
  for (const s of [-1, 1]) {
    box(iron, x + s * w * 0.498, 0.48, z + 0.064, 0.031, h, 0.048)
    box(iron, x, 0.48, z + 0.065, Math.hypot(w, h), 0.026, 0.036, null, 0, 0, s * Math.atan2(h, w))
  }
}
function wineRack(m, x, z, a) {
  const u = Math.cos(a),
    v = Math.sin(a)
  function at(o, s, y, d, w, h, l) {
    box(o, x + s * u + d * v, y, z - s * v + d * u, w, h, l, null, 0, a)
  }
  for (let i = 0; i < 3; i++) {
    const r = (i - 1) * 0.851
    if (i === 1) decal(m.wine, x + r * u + 0.126 * v, 1.772, z - r * v + 0.126 * u, 0.816, 1.764, a)
    else
      for (let j = 0; j < 4; j++) {
        for (const k of [-1, 1]) {
          box(
            0xe7ded1,
            x + r * u + 0.181 * v,
            1.25 + j * 0.4,
            z - r * v + 0.181 * u,
            0.871,
            0.027,
            0.282,
            null,
            0,
            a,
            k * 0.467,
          )
        }
        for (let k = -2; k <= 2; k++) {
          const s = r + 0.117 * k,
            d = 0.294,
            h = 1.149 + j * 0.4 + 0.05 * Math.abs(k)
          cyl(bottle, x + s * u + d * v, h, z - s * v + d * u, 0.051, 0.248, PI / 2, a)
          cyl(0xa97c4c, x + s * u + 0.42 * v, h, z - s * v + 0.42 * u, 0.026, 0.024, PI / 2, a)
        }
      }
    at(ceramic, r, 0.463, 0.194, 0.821, 0.862, 0.368)
  }
  for (let i = 0; i < 4; i++) at(0xe7e2d9, (i - 1.5) * 0.851, 1.421, 0.216, 0.07, 2.821, 0.362)
  for (const y of [0.914, 2.799]) at(ceramic, 0, y, 0.196, 2.739, 0.098, 0.45)
}

function counter(m) {
  for (let i = 0; i < 3; i++) {
    const x = -10.081 + 2.121 * i
    if (i === 1) decal(m.wine, x, 1.889, -12.76, 2.129, 2.59)
    else box(m.boards, x, 1.894, -12.771, 2.126, 2.803, 0.123)
    box(iron, x - 1.05, 1.693, -12.642, 0.075, 3.379, 0.284)
    for (let j = 0; j < 3; j++) {
      const y = 0.943 + j * 0.818
      box(m.oak, x, y, -12.58, 2.119, 0.064, 0.436)
      box(m.amber, x, y - 0.03, -12.395, 2.06, 0.026, 0.048)
      for (let h = 0; h < 7; h++) {
        const a = x - 0.881 + h * 0.291
        cyl(pick([0xb85322, 0x72492f, bottle, 0x987334]), a, y + 0.159, -12.456, 0.094, 0.25)
        cyl(brass, a, y + 0.292, -12.456, 0.096, 0.028)
      }
    }
    pendant(m, x, -10.19, 2.367, 0.288)
    plant(m, x, 3.28, -12.51, 0.581, 60)
  }
  for (const x of [-8.18, 3.64]) {
    const w = x < 0 ? 6.13 : 3.42,
      z = x < 0 ? -10.283 : -11.463
    if (x < 0) {
      for (let b = 0; b < 6; b++) crossPanel(m, x + ((b - 2.5) * w) / 6, z + 0.361, w / 6)
      box(iron, x, 0.479, z - 0.068, w, 0.919, 0.752)
    } else {
      box(m.teal, x, 0.489, z, w, 0.944, 0.856)
      box(m.amber, x, 1.38, z - 0.371, w, 0.039, 0.035)
    }
    box(m.oak, x, 0.961, z, w + 0.119, 0.1, 0.94)
    box(m.glass, x, 1.216, z + 0.394, w, 0.475, 0.052, null, -0.217)
    box(m.glass, x, 1.445, z, w, 0.035, 0.83)
    box(iron, x, 1.471, z + 0.395, w, 0.035, 0.034)
    box(m.amber, x, 1.449, z + 0.37, w, 0.019, 0.025)
    for (let i = -0.5; i <= 0.51; i += 0.25) box(iron, x + w * i, 1.227, z + 0.406, 0.038, 0.49, 0.04)
    for (let j = 0; j < 8; j++) {
      const a = x + (w * (j - 3.5)) / 8
      box(ceramic, a, 1.029, z, w / 8 - 0.047, 0.046, 0.609)
      for (let i = 0; i < 15; i++)
        orb(
          pick([0xa84e25, 0x808628, 0xd49a3f, 0xce6542, 0x62802a, 0x97311c]),
          a + rnd(-0.137, 0.137),
          1.096 + rnd(0, 0.07),
          z + rnd(-0.21, 0.21),
          0.112,
          0.117,
          0.127,
        )
    }
  }
  decal(m.pantry, 3.71, 2.147, -12.799, 3.114, 2.712)
  lavashVenue.updates.push(server(), waiter())
}
function shell(m) {
  box(m.floor, -2.9, 0.003, -6.447, 17.299, 0.065, 13.046)
  box(0x302927, -2.9, 3.933, -6.447, 17.34, 0.186, 13.25)
  box(m.plaster, -2.905, 1.931, -13.061, 17.22, 3.82, 0.29)
  for (const s of [-1, 1]) {
    const x = s < 0 ? -11.39 : 5.513,
      a = (-s * PI) / 2
    box(m.plaster, x, 1.991, -6.467, 0.225, 3.95, 13.05)
    box(0x475b54, x - s * 0.153, 0.531, -6.467, 0.104, 1.043, 13.075)
    for (const y of [0.161, 0.996, 1.072]) box(0x526962, x - s * 0.185, y, -6.467, 0.112, 0.066, 13.075)
    for (const [i, z] of [-2.128, -6.276, -10.381].entries()) {
      if (i === 1) wineRack(m, x - s * 0.124, z, a)
      else if (i === 2) {
        for (let j = -1; j <= 1; j++) ivy(m, x - s * 0.226, 2.3 + 0.32 * Math.cos(j * PI), z + j * 0.718, a)
      } else {
        box(m.teal, x - s * 0.128, 1.983, z, 0.053, 1.892, 1.708)
        decal(m.gallery, x - s * 0.167, 2.01, z, 1.536, 1.586, a)
      }
      box(m.plaster, x - s * 0.141, 1.857, z + 1.832, 0.147, 3.701, 0.227)
      ivy(m, x - s * 0.213, 2.699, z + 1.737, a)
      ivy(m, x - s * 0.213, 3.37, z + 0.689, a, 4)
    }
  }
  diningNook(m)
  for (let i = 0; i < 19; i++) {
    const x = -11.143 + i * 0.894
    box(0x282728, x, 3.786, -6.46, 0.064, 0.146, 12.88)
  }
  for (let i = 0; i < 6; i++) {
    const z = -0.768 - 2.254 * i
    box(iron, -2.9, 3.689, z, 17.2, 0.276, 0.185)
    box(iron, -2.9, 3.548, z, 17.2, 0.042, 0.288)
  }
  for (const x of [-10.725, -8.395, -5.151, 3.046, 4.719]) ivy(m, x, 3.16, -12.339, 0, 6)
  for (const x of [-9.624, -6.854, -4.095, 3.78]) {
    box(0x3e534a, x, 3.407, -0.16, 2.079, 0.095, 0.321)
    ivy(m, x, 3.326, -0.25, PI, 5)
  }
  const silver = std(0x9b968d, { roughness: 0.42, metalness: 0.59 })
  for (const x of [-9.226, -4.968, 1.531]) {
    cyl(silver, x, 3.391, -6.427, 0.213, 12.86, PI / 2)
    for (let i = 0; i < 13; i++) cyl(iron, x, 3.391, -0.21 - i, 0.226, 0.032, PI / 2)
  }
  for (const x of [-9.06, -6.93, -4.83, -1.593, 1.313, 3.988]) {
    for (const z of [-2.382, -5.715, -9.221]) {
      box(iron, x, 3.582, z, 0.143, 0.294, 0.167)
      box(m.amber, x, 3.417, z, 0.111, 0.022, 0.132)
      spot(m, x, 3.411, z + 0.108, 0.743)
    }
  }
}
export function diningRoom(m) {
  shell(m)
  counter(m)
  const cast = [
    [2, 1],
    [3, 8],
    [4, 13],
    [7, 7],
    [6, 11],
    [5, 5],
    [3, 14],
    [2, 6],
    [5, 2],
    [4, 12],
    [7, 4],
    [3, 11],
    [6, 8],
    [0, 3],
    [2, 3],
    [3, 14],
  ]
  const shirts = [0xeee6dc, 0x545d84, 0x946b45, 0x87a69d, 0xf9eada, 0xbb6368, 0x768158]
  for (const [i, [x, z, a, b]] of tables.entries()) {
    if ([0, 3, 4].includes(i)) {
      cyl(m.oak, x, 0.769, z, 0.617, 0.065)
      cyl(iron, x, 0.728, z, 0.567, 0.042)
      cyl(iron, x, 0.418, z, 0.069, 0.658)
      cyl(iron, x, 0.08, z, 0.352, 0.072)
      shade(x, 0.036, z, 2.268, 2.079)
    } else table(m, x, z, 1.136, 1.057)
    centerpiece(m, x, z - 0.344, 0.803)
    if (i % 3 === 2) vase(m, x, 0.803, z + 0.327, 0.281)
    else bread(m, x, z + 0.281, 0.803)
    const extra = i % 2 ? -1 : 1
    chair(m, x, z + extra * 0.807, extra === 1 ? PI : 0, 0.038)
    pendant(m, x, z, rnd(2.194, 2.368), rnd(0.343, 0.454))
    for (let j = 0; j < 2; j++) {
      const s = j ? 1 : -1,
        [model, tile] = cast[i * 2 + j]
      const angle = (-s * PI) / 2 + (i % 2 ? 0.129 : -0.129),
        dish = j ? b : a
      chair(m, x + s * 0.806, z, angle, 0.038)
      setTable(m, x + s * 0.367, z, 0.804, dish, angle)
      lavashVenue.updates.push(
        diner(x + s * 0.806, z, angle, 0.038, model, tile, i * 2 + j + 2, dish, shirts[(i * 3 + j) % 7]),
      )
    }
  }
  for (const [i, x] of [-5, 2.85].entries()) {
    const [model, tile] = cast[14 + i]
    lavashVenue.updates.push(diner(x, 2.58 - 0.702, 0, 0.072, model, tile, 18 + i, 'grill', shirts[i + 2]))
  }
  for (const x of [-7.59, -2.732, 2.621]) pendant(m, x, -0.982, 2.528, 0.29)
  host(m)
}
