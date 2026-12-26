import { glass, letters, plate, windows, stoneBox } from './stationBuildings.js'
import { cyl, orb, mat, PI } from './engine.js'

const sides = [-1, 1],
  iron = 0x343537,
  basalt = 0x756861,
  cream = 0xe3c7a2,
  red = 0xc57853,
  timber = 0x895136,
  slate = 0x373c45
const each = (n, w, draw) => {
  for (let i = 0; i < n; i++) draw(((i + 0.5) / n - 0.5) * w, i)
}
const front = (e) => Math.abs(e.z) < 0.24 && Math.cos(e.dir) > 0.998
function lantern(f, x, y, z) {
  const [u, v] = f.point(x, z)
  cyl(iron, u, y, v, 0.089, 0.433)
  cyl(mat.bulb, u, y + 0.04, v, 0.115, 0.264)
}
// Red brown tuff of the brandy factory, quieter than fresh brick.
const tuff = 0x86604f
function ararat(f, outline, t, q) {
  outline(q.height, tuff, (e, w, h) => {
    // Three successive returns on the rose tuff front.
    if (Math.cos(e.dir) > 0.998 && w > 18) {
      const count = w > 24 ? 4 : 3
      each(count, w - 1.97, (x, i) => {
        const r = Math.min(1.92, ((w - 2) / count) * 0.33)
        t.arch(e, x, 2.34, 12.74, r, 0.14, 0xb98d70, 0x40332d)
        const u = r * 1.48
        glass(e, x, 2.61, u, 10.125, 0.235, 7 + (i % 3), 3, 0x633d2c)
        for (let k = 0; k < 3; k++) e.box(0x75503f, x, 4.48 + 3.07 * k, 0.334, u, 0.361, 0.22)
        for (const s of sides) e.box(0xae8a70, x + s * (r + 0.46), 7.49, 0.259, 0.31, 10.6, 0.346)
        e.panel(x, 15.54, 16.82, 0.153, 1.471, 0x966c56, 33)
      })
      e.panel(0, 0.33, 2.31, 0.115, w, 0x74503f, 33)
      e.box(0xb28d72, 0, 17.581, 0.247, w, 0.288, 0.528)
      e.box(0x956a52, 0, 18.88, 0.325, w + 0.124, 0.565, 0.916)
      each(Math.floor(w / 0.89), w, (x) => e.box(0xa98266, x, 18.407, 0.408, 0.316, 0.521, 0.376))
      return
    }
    if (w > 9) windows(e, w, h, 4, tuff)
  })
  f.box(0x4e3931, 0, 19.516, 0.142, 30.1, 0.465, 0.272)
  for (let i = -6; i <= 6; i++) f.box(iron, i * 2.04, 20.962, 0.109, 0.097, 3.04, 0.139)
  letters(f, 0, 21.32, 0.277, 25.531, 4.261, 'ARARAT', '#ffcf55')
  letters(f, 0, 19.524, 0.318, 28.69, 0.634, 'ԵՐԵՎԱՆԻ ԿՈՆՅԱԿԻ ԳՈՐԾԱՐԱՆ')
  t.tricolor(f, 0, 8.7, 5.23, 3.33)
  t.portal(f, 0, 0, 2.51, 1.677, 1.137, 0x7c5040, false)
  for (const s of sides) {
    f.box(basalt, s * 2.326, 0.438, 0.737, 1.117, 0.869, 1.676)
    lantern(f, s * 2.336, 1.093, 1.087)
  }
}

function noy(f, outline, t, q) {
  const wall = 0x878076
  function works(e, w, h) {
    if (w > 18 && Math.abs(e.z) < 0.2 && Math.cos(e.dir) > 0.99) return
    if (w < 3.2) return
    e.panel(0, -0.56, 1.62, 0.089, w, 0x564e49, 1)
    e.box(0x77685c, 0, h - 0.932, 0.252, w, 0.271, 0.64)
    const n = Math.max(1, Math.round(w / 5.86))
    each(n, w, (x, i) => {
      const r = Math.min((w / n) * 0.354, 1.985)
      t.arch(e, x, 1.584, h - 5.761, r, 0.143, 0xa1978a, 0x504d47)
      e.panel(x, 1.684, h - 5.766, 0.19, 1.92 * r, 0x696159)
      glass(e, x, 3.128, Math.min(1.69, r * 1.22), 3.175, 0.246, 8, 2, iron)
      e.box(basalt, x, 2.93, 0.298, Math.min(2.13, 1.5 * r), 0.298, 0.611)
      if (i % 4 === 1) e.panel(x, 7.42, 8.614, 0.254, r, cream, 3)
    })
  }
  outline(q.height, wall, works)
  outline(q.height, wall, works, 474177533)
  outline(14.9, 0x78685e, works, 474177535)
  // Three deep blind arches across the angled corner facing the bridge.
  f.panel(0, -0.7, 17.14, 0.176, 38.95, 0x928678)
  for (const i of [-1, 0, 1]) {
    const x = i * 9.32
    t.arch(f, x, 0.7, 8.022, 4.095, 0.357, 0xb19f89, 0x3c3b37)
    t.arch(f, x, 1.1, 7.963, 3.711, 0.412, 0x756e65, 0x776f65)
    f.panel(x, 0.16, 8.28, 0.476, 7.24, 0x665f55)
    t.arch(f, x, 0.035, 4.035, 1.406, 0.57, cream, 0x313034)
    for (let k = -4; k <= 4; k++) f.box(0x7b6652, x + 0.29 * k, 2.102, 0.622, 0.063, 3.87, 0.089)
    f.box(0x342d28, x, 0.214, 0.692, 3.12, 0.431, 0.228)
  }
  each(9, 26.75, (x) => t.arch(f, x, 13.25, 14.52, 0.874, 0.306, 0xc2af92, 0x3c393a))
  for (const s of sides) {
    stoneBox(f, s * 16.614, -0.32, 0.383, 4.613, 17.31, 1.156, 0x91867a)
    for (const y of [1.41, 11.31, 13.13, 16.94]) f.box(0xb7a48d, s * 16.614, y, 1, 4.932, 0.386, 0.722)
    t.rosette(f, s * 16.614, 14.948, 1.126, 1.229)
    for (const [r, z, m] of [
      [1.826, 1.051, iron],
      [1.666, 1.144, 0xd3a352],
      [1.53, 1.21, 0xefdbad],
    ]) {
      const [u, v] = f.point(s * 16.614, z)
      cyl(m, u, 18.947, v, r, 0.17, PI * 0.5, 0, f.yaw)
    }
    letters(f, s * 16.614, 18.952, 1.411, 2.429, 0.921, '1877', '#754423')
  }
  f.box(0xb9a993, 0, 17.057, 0.513, 38.96, 0.36, 1.14)
  f.box(0x443c35, 0, 17.752, 0.363, 28.212, 1.166, 0.224)
  letters(f, 0, 17.776, 0.535, 27.211, 1.01, 'BRANDY  WINE  VODKA  FACTORY', '#ffba74')
  for (let i = -6; i <= 6; i++) f.box(iron, i * 2, 19.279, 0.187, 0.08, 3.917, 0.081)
  letters(f, 0, 20.81, 0.346, 11.466, 5.33, 'NOY', '#ed4330')
  for (const s of sides)
    letters(f, 9.47 * s, 20.446, 0.318, 6.88, 1.526, s < 0 ? 'YEREVAN' : 'ARARAT', '#ec563f')
  t.tricolor(f, -5.49, 11.15, 1.729, 2.332)
}
function tower(f, outline, t, q) {
  // Each side of the tower follows the eight-sided plan within the works.
  outline(q.height, 0x70685e, (e, w, h) => {
    each(2, w * 0.84, (x) => {
      for (let j = 0; j < 6; j++) glass(e, x, 16.842 + j * 3.442, 1.13, 1.693, 0.159, 6, 1, iron)
    })
    each(3, w * 0.86, (x) => t.arch(e, x, 38.16, 45.233, 0.432, 0.143, 0xb5a187))
    for (const y of [17.09, 37.67, 46.84, 47.674]) e.box(0xaba194, 0, y, 0.232, w + 0.15, 0.37, 0.767)
  })
  f.box(basalt, 0, 49.01, -5.353, 8.23, 1.061, 7.927)
}
function viva(f, outline, t, q) {
  const dark = 0x514340
  outline(q.height, 0xb6755b, (e, w, h) => {
    if (w < 4) return
    const n = Math.max(1, Math.round(w / 4.316))
    each(n, w, (x, i) => {
      const d = w / n
      e.box(0xa2644d, x - d * 0.46, 21.848, 0.268, 0.491, 43.791, 0.742)
      for (let k = 0; k < 13; k++) {
        const y = 0.169 + 3.326 * k
        glass(e, x, y + 0.362, d * 0.774, 2.499, 0.183, 7 + (i % 3), 3, dark)
        e.box(0xdc9979, x, y + 0.239, 0.308, d * 0.774, 0.31, 0.355)
      }
    })
    e.box(0x9d644d, 0, h - 0.597, 0.275, w, 0.726, 0.88)
  })
  f.box(0x762729, 0, 4.337, 1.221, 12.11, 0.51, 2.64)
  glass(f, 0, 0.065, 10.428, 4.01, 0.855, 11, 5, slate)
  letters(f, 0, 42.377, 0.728, 13.512, 3.02, 'Viva', '#ff3739')
}

function redBridge(f, outline, t, q) {
  outline(q.height, 0xe7d3b4, (e, w) => {
    if (front(e)) return
    const n = Math.floor(w / 4.31)
    each(n, w, (x, i) => {
      for (const y of [0.22, 4.62]) {
        glass(e, x, y, 2.87, 3.368, 0.168, 8 + (i % 3), 3, iron)
        e.box(basalt, x, y - 0.09, 0.646, w / n, 0.243, 1.44)
        t.rail(e, x, y, 1.301, w / n)
      }
    })
  })
  each(9, 41, (x, i) => {
    if (i === 4) return
    for (const y of [1, 5.19]) f.window(x, y, y + 2.379, 2.31, 0.118, i)
    stoneBox(f, x - 2.092, -0.39, 0.26, 0.36, 9.57, 0.561, 0xbc8c66)
  })
  glass(f, 0, 0, 4.508, 4, 0.38, 11, 4, iron)
  f.box(0x624535, 0, 4.344, 1.44, 8.75, 0.26, 3.12)
  for (const s of sides) stoneBox(f, s * 3.958, -0.2, 2.618, 0.391, 4.621, 0.41, 0xae815d)
  plate(f, 0, 4.845, 2.98, 8.52, 0.942, 'RED BRIDGE   •   YEREVAN', '#5b3023')
  f.box(0x6d4b40, 0, 9.351, 0.232, 41.961, 0.426, 0.814)
}
function tavern(f, outline, t, q) {
  outline(q.height, 0xb77754, (e, w) => {
    if (w < 15) {
      windows(e, w, 7, 2)
      return
    }
    const n = 7
    for (let k = 0; k < 2; k++) {
      const y = 3.514 * k
      each(n, w - 0.55, (x, i) => {
        glass(e, x, y + 0.26, 3.52, 2.932, 0.21, k ? 9 : 13, 4, timber)
        e.box(0x704129, x - 1.97, y + 1.674, 1.408, 0.21, 3.54, 0.239)
        e.box(timber, x, y + 0.064, 0.804, 4.092, 0.211, 1.73)
        if (!k && i === 3) return
        for (let j = 0; j < 5; j++) e.box(0xb47241, x, y + 0.244 + j * 0.182, 1.471, 3.896, 0.104, 0.114)
        lantern(e, x, y + 2.93, 1.368)
      })
      e.box(0x74432b, 0, y + 3.45, 0.944, w + 0.42, 0.227, 2.217)
    }
    e.box(0xad532b, 0, 7.38, 0.79, w + 0.576, 0.551, 2.46)
    for (const s of sides)
      for (let j = 0; j < 17; j++) {
        const x = s * (12.49 + Math.sin(j * 3.87) * 1.167),
          z = 1.583 + Math.cos(j * 1.12) * 0.534
        const [a, b] = e.point(x, z)
        orb(j % 2 ? 0x537128 : 0x385726, a, 6.272 + Math.sin(j * 1.75) * 0.852, b, 1.314, 1.242, 1.043)
      }
  })
  plate(f, 0, 3.797, 2.18, 9.744, 0.944, 'ՊԱՆԴՈԿ  ԵՐԵՎԱՆ   •   ԳԵՏԱՓԻՆ', '#653622')
  for (const s of sides)
    for (const k of [-1, 1]) {
      const x = s * (6.21 + k * 2.02),
        z = 3.338
      const [a, b] = f.point(x, z)
      cyl(timber, a, 0.454, b, 0.105, 0.861)
      cyl(0x976341, a, 0.895, b, 0.62, 0.103)
      for (const i of sides) {
        f.box(timber, x + i * 0.82, 0.44, z, 0.456, 0.104, 0.455)
        f.box(0x653823, x + i * 0.994, 0.532, z, 0.057, 1.036, 0.442)
      }
    }
}
function diocese(f, outline, t, q) {
  outline(q.height, 0xb07961, (e, w) => {
    const n = Math.round(w / 3.81)
    each(n, w, (x, i) => {
      if (front(e) && Math.abs(x) < 3.22) return
      for (const y of [0.63, 4.116, 7.665, 11.233]) {
        if (y > 11) t.arch(e, x, y, 12.866, 0.804, 0.156, cream)
        else e.window(x, y, y + 2.345, 1.628, 0.116, i)
      }
    })
    e.box(0xd9ad87, 0, 10.774, 0.14, w, 0.249, 0.55)
    e.box(cream, 0, 14.439, 0.268, w, 0.251, 0.797)
  })
  for (let i = -1; i <= 1; i++) {
    t.arch(f, i * 2.357, 0.122, 3.573, 0.97, 0.521, cream, 0x5c3529)
    t.arch(f, i * 2.357, 6.16, 9.188, 0.839, 0.262, cream)
    t.arch(f, i * 2.357, 11.234, 12.877, 0.718, 0.256, cream)
  }
  f.box(0xc1886d, 0, 5.499, 1.01, 7.547, 0.412, 2.21)
  t.rail(f, 0, 5.66, 2.048, 7.56)
}
const factories = { ararat, noy, tower, viva, red: redBridge, tavern, diocese }
export const riverDraw = (q, t) => (f, outline) => factories[q.key](f, outline, t, q)

// The cathedral has a separate open bell tower to the south. Its four
// corner shafts leave daylight between the bells and the nave.
export function belfry(f) {
  const stone = 0xde996b
  for (const x of sides)
    for (const z of sides) {
      const p = f.shift(1.696 * x, 1.696 * z)
      stoneBox(p, 0, 0, 0, 0.72, 18.49, 0.72, stone)
      p.box(0xb9754f, 0, 0.38, 0, 1.064, 0.759, 1.064)
      p.box(cream, 0, 13.611, 0, 0.927, 0.301, 0.914)
    }
  for (let side = 0; side < 4; side++) {
    const e = f.shift(0, 0, (PI * side) / 2)
    for (const y of [11.9, 17.28]) {
      for (let j = 0; j < 18; j++) {
        const a = (j * PI) / 18,
          b = ((j + 1) * PI) / 18
        const pt = (k, r) => [Math.cos(k) * r, y + Math.sin(k) * r, 2.069]
        e.quad([pt(a, 1.382), pt(a, 1.983), pt(b, 1.983), pt(b, 1.382)], 1, stone)
        const back = (k) => [1.382 * Math.cos(k), y + 1.382 * Math.sin(k), 1.315]
        e.quad([pt(a, 1.382), back(a), back(b), pt(b, 1.382)], 1, 0xb77551)
      }
    }
    e.box(stone, 0, 14.108, 1.702, 4.135, 1.271, 0.713)
    e.panel(0, 13.662, 14.46, 2.073, 0.784, 0x935937, 3)
  }
  const [x, z] = f.point(0, 0)
  cyl(mat.bronze, x, 16.99, z, 0.642, 1.48)
  cyl(mat.bronze, x, 16.218, z, 0.941, 0.237)
  f.box(0xc68658, 0, 19.191, 0, 4.512, 0.288, 4.512)
  for (let i = 0; i < 8; i++)
    f.box(0x976248, 0, 19.421 + 0.168 * i, 0, 4.52 - 0.534 * i, 0.188, 4.52 - 0.534 * i)
  f.box(iron, 0, 21.017, 0, 0.103, 1.617, 0.104)
  f.box(iron, 0, 21.365, 0, 0.946, 0.104, 0.106)
}
