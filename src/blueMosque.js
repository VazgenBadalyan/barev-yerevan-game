import { hedgeMaterial } from './hedge.js'
import * as T from 'three'
import { cyl, mesh, orb, cone, paint, std, tree, vegetation, TAU } from './engine.js'
import { row, band, ledge, sides, iron } from './amiryanStone.js'
import { pointed, treesInCourt, blueSite, pool, benches } from './bluePlan.js'

// Bare red brick with light joints, glazed tiles only on the portal and domes.
const clay = 0xbf8167,
  brick = 0xb0745a,
  stone = 0xcdad95,
  dark = 0x613b28,
  honey = 0xb68143,
  cyan = 0x2b8d9c
const lapis = '#224571',
  gold = '#e3ac52'
function star(c, x, y, r, tone, inside) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  for (let i = 0; i < 16; i++) {
    const a = (TAU * i) / 16,
      rad = i % 2 ? r * 0.581 : r
    c.lineTo(rad * Math.sin(a), rad * Math.cos(a))
  }
  c.closePath()
  c.fillStyle = tone
  c.fill()
  c.strokeStyle = lapis
  c.lineWidth = Math.max(1, r * 0.06)
  c.stroke()
  c.fillStyle = inside
  c.beginPath()
  c.arc(0, 0, 0.263 * r, 0, TAU)
  c.fill()
  c.restore()
}
function motif(c, x, y, r) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  c.strokeStyle = lapis
  c.lineWidth = 0.044
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4)
    c.beginPath()
    c.moveTo(0, 0.22)
    c.bezierCurveTo(0.438, 0.531, 0.139, 0.91, 0, 1)
    c.bezierCurveTo(-0.139, 0.91, -0.438, 0.531, 0, 0.22)
    c.fillStyle = i % 2 ? '#e3c37a' : gold
    c.fill()
    c.stroke()
    c.fillStyle = '#aa6635'
    c.beginPath()
    c.arc(0, 0.57, 0.073, 0, TAU)
    c.fill()
  }
  c.restore()
  star(c, x, y, r * 0.367, lapis, '#e9cc75')
}
function mosaic(c, w, h) {
  c.lineWidth = 1
  c.fillStyle = '#392c2129'
  for (let i = 0; i < w; i += 9) c.fillRect(i, 0, 1, h)
  for (let i = 0; i < h; i += 9) c.fillRect(0, i, w, 1)
}
function drum(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, '#70bac3')
  g.addColorStop(0.52, '#2596b2')
  g.addColorStop(1, '#1e5485')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  for (let j = 0; j < 3; j++) {
    const x = (j * w) / 3 + w / 6
    c.save()
    c.translate(x, 242)
    c.scale(0.77, 1.04)
    motif(c, 0, 0, 77)
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4)
      star(c, 0, 81, 13, '#ebcd72', lapis)
    }
    c.restore()
    c.strokeStyle = lapis
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(x - w / 6, 175)
    c.quadraticCurveTo(x - 36, 132, x, 86)
    c.quadraticCurveTo(x + 36, 132, x + w / 6, 175)
    c.stroke()
    star(c, x, 99, 15, gold, lapis)
  }
  for (let y of [28, 342, 393, 445]) {
    c.fillStyle = lapis
    c.fillRect(0, y - 5, w, 10)
    c.fillStyle = gold
    c.fillRect(0, y - 2, w, 4)
  }
  for (let i = 0; i < 24; i++) {
    const x = ((i + 0.5) * w) / 24
    star(c, x, 368, 17, gold, lapis)
    c.fillStyle = i % 2 ? '#eddb9d' : '#528598'
    c.beginPath()
    c.moveTo(x - 14, 402)
    c.lineTo(x, 429)
    c.lineTo(x + 14, 402)
    c.lineTo(x + 14, 414)
    c.lineTo(x, 439)
    c.lineTo(x - 14, 414)
    c.fill()
  }
  mosaic(c, w, h)
}
function cupola(f) {
  const tex = paint(768, 512, drum)
  tex.wrapS = T.RepeatWrapping
  tex.repeat.x = 4
  const tile = std(0xffffff, { map: tex, roughness: 0.41, metalness: 0.068 })
  const points = [
    [6.23, 7.23],
    [6.382, 8.807],
    [6.572, 9.953],
    [6.568, 10.45],
    [6.562, 10.783],
    [6.512, 11.462],
    [6.371, 12.337],
    [6.131, 13.328],
    [5.727, 14.317],
    [5.218, 15.307],
    [4.572, 16.172],
    [3.872, 16.982],
    [3.103, 17.669],
    [2.303, 18.33],
    [1.407, 18.961],
    [0.55, 19.395],
    [0.01, 19.726],
  ]
  const surface = new T.LatheGeometry(
    points.map(([x, y]) => new T.Vector2(x, y)),
    64,
  )
  mesh(surface, tile, 0, 0, -6.822)
  cyl(0x8d6039, 0, 20.162, -6.822, 0.059, 1.564)
  for (let i = 0; i < 4; i++) orb(0xd7ae60, 0, 19.626 + i * 0.306, -6.822, 0.32 - i * 0.049)
  for (const s of sides) {
    orb(0xa36c58, 11.066 * s, 6.514, -5.982, 8.121, 4.191, 8.184)
    cyl(0xb78064, 11.066 * s, 6.611, -5.982, 4.088, 0.472)
  }
}
// Glazed borders and a real opening in the tile surround. The arc
// coordinates are shared by the cutout, masonry reveal and wood trim.
function portalTile(c, w, h) {
  // Yellow and blue stars on tiles of a pale grey green.
  c.fillStyle = '#d3d6c6'
  c.fillRect(0, 0, w, h)
  for (let j = 0; j < 14; j++)
    for (let i = 0; i < 14; i++) {
      const x = i * 78 + (j % 2 ? 39 : 0),
        y = j * 77
      c.strokeStyle = '#cfa23f'
      c.lineWidth = 7
      c.beginPath()
      c.arc(x, y, 42, 0, TAU)
      c.stroke()
      star(c, x, y, 25, j % 2 ? '#2d5c97' : '#57a3a6', j % 2 ? '#dfe3d8' : gold)
    }
  const frame = (x, y, a, b, bg, edge, line) => {
    c.fillStyle = bg
    c.fillRect(x, y, a, b)
    c.strokeStyle = edge
    c.lineWidth = line
    c.strokeRect(x, y, a, b)
  }
  for (let side of [0, 1]) {
    const x = side ? w - 151 : 0
    frame(x, 8, 151, h - 8, '#c3cdc4', '#2d5c97', 8)
    frame(x + 22, 13, 107, h - 22, '#dfe2d5', '#cfa23f', 6)
    for (let j = 0; j < 12; j++) {
      star(c, x + 75, 53 + 83 * j, 45, j % 2 ? '#2d5c97' : '#cfa23f', j % 2 ? '#e9deab' : '#2d5c97')
      star(c, x + 75, 97 + 83 * j, 13, '#e9deab', lapis)
    }
  }
  frame(145, 34, w - 290, 172, '#dfe2d5', '#2d5c97', 9)
  for (let s = 0; s < 2; s++) {
    const x = 159 + s * 359
    frame(x, 48, 346, 139, '#2f6399', '#d9dccb', 7)
    motif(c, x + 173, 118, 59)
    for (let d of [-1, 1])
      for (let i = 1; i <= 2; i++) star(c, x + 173 + d * (i * 52 + 29), 118, 20, gold, lapis)
  }
  frame(0, 0, w, 32, '#42949d', gold, 4)
  for (let i = 0; i < 32; i++) star(c, 16 + 32 * i, 16, 12, '#f0c870', lapis)
  mosaic(c, w, h)
  c.globalCompositeOperation = 'destination-out'
  c.fillStyle = '#fff'
  c.beginPath()
  c.moveTo(181, h)
  for (let j = -24; j <= 24; j++) {
    const [x, y] = pointed(j / 24, 4.47, 5.63, 2.48)
    c.lineTo((x / 13.84 + 0.5) * w, h - (y * h) / 10.89)
  }
  c.lineTo(w - 181, h)
  c.closePath()
  c.fill()
}
function doorway(f) {
  f.box(clay, 0, 5.633, 0.383, 14.5, 11.375, 1.183)
  f.sign(
    std(0xffffff, { map: paint(1024, 1024, portalTile), alphaTest: 0.5, roughness: 0.553 }),
    0,
    5.445,
    1.498,
    13.84,
    10.89,
  )
  // A foot of dark basalt on both sides of the door.
  for (const s of sides) {
    f.box(0x5b5855, s * 6.02, 0.5, 1.02, 2.52, 1.06, 1.2)
    f.box(0x716d69, s * 6.02, 1.06, 1.04, 2.58, 0.1, 1.26)
  }
  ledge(f, 0, 11.098, 1.65, 14.852, 0.288, 0.79, 0xae7251, 1)
  ledge(f, 0, 10.857, 1.727, 14.934, 0.088, 0.84, cyan)
  const edge = (t, r, z) => [...pointed(t, r, 5.63, 2.48 + (r - 4.47) * 0.82), z]
  for (let i = -12; i < 12; i++) {
    const u = i / 12,
      v = (i + 1) / 12
    f.quad(
      [edge(u, 4.47, 1.013), edge(v, 4.47, 1.013), [v * 4.47, 0.041, 1.013], [u * 4.47, 0.041, 1.013]],
      21,
      0x372f29,
    )
    f.quad([edge(u, 4.47, 1.009), edge(v, 4.47, 1.009), edge(v, 4.47, 1.505), edge(u, 4.47, 1.505)], 1, dark)
    for (const [r, width, z, c] of [
      [4.28, 0.187, 1.28, honey],
      [4.473, 0.168, 1.56, dark],
      [4.641, 0.111, 1.577, 0xc1914f],
    ])
      f.quad([edge(u, r, z), edge(v, r, z), edge(v, r + width, z), edge(u, r + width, z)], 21, c)
  }
  for (const s of sides) {
    ledge(f, s * 4.513, 2.814, 1.53, 0.291, 5.633, 0.555, dark)
    ledge(f, s * 4.349, 2.812, 1.34, 0.169, 5.644, 0.281, honey)
  }
  row(8, 8.656, (x, i) => {
    const cap = pointed((Math.abs(x) + 0.523) / 4.47, 4.47, 5.63, 2.47)[1] - 0.204
    f.panel(x, 0.219, cap, 1.042, 1.024, 0x6e7f8f, 9, 0.4)
    ledge(f, x - 0.54, cap * 0.5, 1.244, 0.127, cap, 0.19, honey)
    if (i === 3 || i === 4) return
    f.panel(x, 0.112, 1.088, 1.224, 1.028, 0x9a632d, 21)
    for (let j = 0; j < 4; j++) band(f, x - 0.39 + j * 0.265, 3.676, 1.21, 0.028, 0.781, honey)
  })
  for (const y of [1.127, 2.284, 3.197, 4.068, 5.728]) ledge(f, 0, y, 1.291, 8.78, 0.125, 0.199, honey)
  f.panel(0, 0.059, 3.106, 1.308, 2.005, 0x291f1b, 21)
  for (const s of sides) ledge(f, s * 1.072, 1.564, 1.356, 0.136, 3.151, 0.221, honey)
}
function niche(e, x, w, h, i, warm) {
  const r = 0.391 * w,
    spring = 0.58 * h,
    rise = 0.235 * h
  const span = (t, z, extra = 0) => [x + t * (r + extra), pointed(t, r, spring, rise + extra)[1], z]
  for (let j = -5; j < 5; j++) {
    const a = j / 5,
      b = (j + 1) / 5
    e.quad(
      [span(a, 0.099), span(b, 0.099), [x + b * r, 0.235, 0.099], [x + a * r, 0.235, 0.099]],
      41,
      warm ? 0x9c6552 : 0x8f5b4a,
    )
    e.quad([span(a, 0.101), span(b, 0.101), span(b, 0.459), span(a, 0.459)], 41, 0xb87d63)
    e.quad(
      [span(a, 0.461), span(b, 0.461), span(b, 0.461, 0.194), span(a, 0.461, 0.194)],
      1,
      i % 2 === 0 ? 0xd59c81 : 0xc18e72,
    )
  }
  for (const s of sides) ledge(e, x + s * (r + 0.096), spring * 0.49, 0.46, 0.19, spring, 0.412, 0xc89878, 1)
  if (i % 3 !== 1) {
    e.panel(x, 0.163, 3.019, 0.14, 1.585, 0x482f2a, 21)
    for (const s of sides) e.panel(x + s * 0.365, 0.82, 2.749, 0.174, 0.67, 0x736767, 7, 0.49)
    band(e, x, 1.672, 0.202, 1.471, 0.053, dark)
  } else {
    ledge(e, x, 1.083, 0.29, 1.365, 0.16, 0.191, stone, 1)
    e.panel(x, 1.179, 1.861, 0.134, 1.212, 0x4a352e, 1)
  }
  ledge(e, x, 0.211, 0.684, w - 0.06, 0.278, 0.651, stone, 1)
}
function wing(e, w, h) {
  const n = Math.max(1, Math.round(w / 4.971))
  e.panel(0, -0.029, h, 0.051, w, brick, 41)
  if (w > 3.47) row(n, w, (x, i) => niche(e, x, w / n, h, i, Math.abs(e.z - 36) < 12))
  ledge(e, 0, h - 0.221, 0.533, w + 0.07, 0.291, 0.535, 0x91402e, 1)
  ledge(e, 0, h - 0.066, 0.602, w + 0.091, 0.098, 0.574, 0xb04b39)
}
function prayerHall(e, w, h) {
  const main = w > 42
  e.panel(0, -0.029, h, 0.051, w, brick, 41)
  if (main)
    row(13, w, (x, i) => {
      if (i >= 5 && i <= 7 && e.z > -3) return
      niche(e, x, w / 13, h, i, true)
    })
  else if (w > 8) row(3, w, (x, i) => niche(e, x, w / 3, h, i, false))
  e.cornice(w, h, 0.314, clay)
}
// One dithered leaf silhouette, repeated at varied angles. The crossed
// clusters break up the outline from above and along the garden paths.
function shrubs(f, x, z, len, m) {
  const n = Math.ceil(len / 0.986)
  f.box(0x425526, x, 0.395, z, 0.894, 0.793, len)
  for (let j = 0; j < n; j++) {
    const v = z + len * ((j + 0.5) / n - 0.5)
    for (const s of sides) {
      const p = f.shift(x + s * 0.405, v, Math.PI / 2 + s * 0.17 * Math.cos(j * 3.21))
      p.sign(m, 0, 0.64 + 0.04 * Math.sin(47 * j), 0, 1.716, 1.58)
    }
    f.shift(x, v, Math.sin(j * 2) * 0.262).sign(m, 0, 0.715, 0, 1.47, 1.72)
  }
}
function garden(f) {
  const leaves = hedgeMaterial()
  const { w, d, z, top } = pool
  f.box(0x88816b, 0, 0.073, z, w * 2, 0.151, d * 2)
  // A tiled pool wall, visible waterline and pale stone coping.
  f.box(0x486e63, 0, 0.244, z, w * 2 - 0.318, 0.093, d * 2 - 0.318)
  for (const s of sides) {
    for (const [y, h, t, tint] of [
      [0.223, 0.446, 0.17, 0x5073a7],
      [top - 0.046, 0.092, 0.28, 0xd8ccaf],
    ]) {
      f.box(tint, s * (w - 0.125), y, z, t, h, d * 2 + 0.035)
      f.box(tint, 0, y, z + s * (d - 0.125), w * 2 - 0.109, h, t)
    }
    f.box(stone, s * w, 0.196, z, 0.076, 0.386, d * 2)
    f.box(stone, 0, 0.196, z + s * d, w * 2, 0.386, 0.068)
    for (const u of [z - d + 0.212, z + d - 0.212]) {
      const x = s * (w - 0.158)
      cyl(iron, x, 0.889, u, 0.034, 0.845)
      cyl(0xb69c5e, x, 1.261, u, 0.116, 0.118)
    }
  }
  for (const [x, y, h, k] of treesInCourt) {
    // Local coordinates here. The street network owns the world-space trunks.
    tree(x, 0, y, h, k, x + y, false)
    vegetation.at(-1).userData.site = blueSite.world(x, y)
  }
  // Keep a clear path on each side of the pool, and a transverse walk
  // between the near end and the two low garden beds by the entrance.
  for (const s of sides) {
    for (const [x, z, len] of [
      [3.14, 15.07, 14.7],
      [10.173, 14.811, 9.34],
      [11.296, 39.861, 12.51],
      [7.11, 60.72, 9.21],
    ]) {
      shrubs(f, x * s, z, len, leaves)
    }
    for (let j = 0; j < 2; j++) {
      const x = s * (8.01 + j * 2.401)
      for (let i = 0; i < 9; i++) {
        const v = 27.2 + i * 0.39
        f.shift(x, v, i * 0.67).sign(leaves, 0, 0.231, 0, 0.761, 0.594)
        orb(0x537132, x, 0.218, v, 0.685, 0.481, 0.625, undefined, 0, i * 0.22, 0, false)
        orb(
          i % 3 ? 0xecbdad : 0xb23158,
          x + Math.sin(i * 2) * 0.187,
          0.48,
          v,
          0.151,
          0.112,
          0.146,
          undefined,
          0,
          0,
          0,
          false,
        )
      }
    }
  }
  for (const q of benches) {
    const e = f.shift(q.x, q.z, q.z < 25 ? 0 : Math.PI)
    for (const u of sides) ledge(e, u * 0.834, 0.27, 0.282, 0.085, 0.552, 0.514, iron)
    for (let j = 0; j < 4; j++) {
      ledge(e, 0, 0.448, 0.233 - j * 0.137, 2.242, 0.067, 0.124, 0x905439)
      ledge(e, 0, 0.554 + j * 0.108, -0.242, 2.242, 0.094, 0.055, 0x9f6237)
    }
  }
  for (const z0 of [8.44, 18.73, 54.11]) {
    const span = z0 === 54.11 ? 8.41 : 9.125
    f.box(0x705c4c, 0, 0.056, z0, 0.98, 0.118, span)
    for (const s of sides) f.box(stone, s * 0.55, 0.092, z0, 0.139, 0.185, span)
    row(
      18,
      span - 0.139,
      (u, i) => {
        orb(
          i % 3 === 0 ? 0x688342 : 0x56743b,
          0.153 * Math.sin(i * 1.719),
          0.21 + (i % 4) * 0.04,
          u,
          0.533,
          0.421,
          0.487,
          undefined,
          0,
          0,
          0,
          false,
        )
        f.shift(0, u, i * 0.71).sign(leaves, 0, 0.287, 0, 0.837, 0.659)
        if (i % 2 === 0) orb(0xe8b1ac, 0.081, 0.472, u, 0.113, 0.118, 0.113, undefined, 0, 0, 0, false)
      },
      z0,
    )
  }
}
export function mosque(f, outline) {
  outline(6.79, clay, prayerHall)
  for (const id of [33045820, 235841247]) outline(5.72, clay, wing, id)
  cupola(f)
  doorway(f)
  const x = 24.27,
    z = -6.2
  cyl(clay, x, 10.711, z, 1.13, 21.46)
  for (let i = 0; i < 32; i++)
    cyl(i % 2 ? cyan : 0x2a5c7a, x, 5.72 + 0.34 * i, z, 1.149, 0.091, 0, 0, 0, undefined, false)
  for (const [r, y, h, c] of [
    [1.28, 16.96, 0.226, honey],
    [1.44, 17.21, 0.312, clay],
    [1.663, 17.49, 0.224, cyan],
    [1.879, 17.718, 0.203, 0x436283],
    [1.646, 20.784, 0.276, honey],
    [1.884, 21.017, 0.163, cyan],
  ])
    cyl(c, x, y, z, r, h)
  for (let i = 0; i < 12; i++)
    cyl(
      0x825134,
      x + 1.512 * Math.sin((TAU * i) / 12),
      19.3,
      z + 1.512 * Math.cos((TAU * i) / 12),
      0.086,
      3.193,
    )
  cone(0x39748a, x, 22.169, z, 1.88, 2.284)
  cyl(honey, x, 23.558, z, 0.052, 0.772)
  garden(f)
}
