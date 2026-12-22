// Lower Paronyan. Facade coordinates run left to right from the opposite
// pavement. All masonry shares the street tile's batch and distance culling.
import { band, ledge, casement, opening, row, sides, iron, linen } from './amiryanStone.js'
import { wall, curtain, topRail, doors } from './assemblyFronts.js'
import { ac } from './amiryanWest.js'
const stone = 0xaf8069,
  ochre = 0xb86e43,
  shale = 0x66565a,
  rust = 0x884737,
  gold = 0xdeb988
function shops(f, w, g, busy, n, shade) {
  row(n, w, (x, i) => {
    if (busy(x, (w / n) * 0.42)) return
    doors(f, x, g(x), 2.84, w / n - 0.57, iron, 12 + ((i + 2) % 8))
    ledge(f, x, 3.05, 0.48, w / n - 0.25, 0.44, 0.47, shade[i % shade.length])
  })
}
// 8. The open loggias wrap around the outer piers with a curved lip.
function wave(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, gold)
  shops(f, w, g, busy, 7, [rust, 0x367e72, 0x676d8d])
  ledge(f, 0, 3.57, 0.88, w, 0.43, 0.88, 0xa47560)
  for (let j = 1; j < 11; j++) {
    const y = 3.84 + (j - 1) * 3.2
    row(11, w - 1, (x, i) => {
      casement(f, x, y + 0.66, 1.34, 1.93, 0.115, 3 * i + j)
      if (i === 5 && j % 3 === 1) ac(f, x + 1.12, y + 1.86)
    })
    for (const s of sides) {
      const mid = s * w * 0.275,
        width = w * 0.365
      band(f, mid, y + 1.33, 0.09, width, 2.89, 0x614741)
      row(4, width, (u, i) => casement(f, u, y + 0.19, 1.69, 2.28, 0.16, i + j, 0x6d5443), mid)
      const pt = (i, t) => [
        mid + width * (i / 10 - 0.5),
        y + t,
        0.12 + 1.36 * Math.sin((Math.PI * i) / 10) ** 0.39,
      ]
      for (let i = 0; i < 10; i++)
        for (const [a, c, col] of [
          [-0.19, 0.09, stone],
          [0.09, 0.94, 0xe8c891],
          [0.94, 1.02, 0x966445],
        ]) {
          f.quad(
            [pt(i, a), pt(i + 1, a), pt(i + 1, c), pt(i, c)],
            21,
            col,
            null,
            0.84 + 0.14 * Math.cos(i * 0.36),
          )
          if (a < 0)
            f.quad(
              [pt(i, a), pt(i + 1, a), [pt(i + 1, a)[0], y + a, 0.045], [pt(i, a)[0], y + a, 0.045]],
              21,
              stone,
              null,
              0.45,
            )
        }
    }
  }
}
// Open slab edges and dark recessed bays on the tall block at 4.
function slab(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0x876859)
  shops(f, w, g, busy, 4, [shale, iron])
  for (let j = 0; j < 13; j++) {
    const y = 3.55 + j * 3.235
    f.panel(0, y, y + 3.18, 0.08, w - 0.12, 0x423939, 21)
    row(6, w, (x, i) => {
      if ((i + 2 * j) % 7 < 3) curtain(f, x, y + 0.08, w / 6 - 0.35, 2.87, 0.142, 3, 0x737c87)
      ledge(f, x - w / 12 + 0.17, y + 1.5, 0.62, 0.34, 3.1, 0.61, stone, 1)
    })
    for (const s of sides) {
      const reach = j % 3 === 0 ? 0.93 : s === 1 ? 1.33 : 0.73
      ledge(f, s * w * 0.25, y + 0.34, reach, w / 2, 0.98, reach, 0xce9f86, 1)
      band(f, s * w * 0.25, y + 0.86, reach + 0.027, w / 2, 0.084, linen)
    }
  }
}
function booth(b, k, f, w, h, g, busy) {
  wall(f, w, h, g, 0x998980)
  shops(f, w, g, busy, 4, [0x813f44, 0x53525a])
  ledge(f, 0, h - 0.45, 0.66, w, 0.77, 0.63, 0xc4bfb4)
  band(f, 0, h - 0.12, 0.687, w, 0.085, shale)
}
// Apartments at 2 and 6 have very different ends and eaves.
function tenement(b, k, f, w, h, g, busy) {
  const end = b.id === 218664821
  wall(f, w, h, g, end ? 0xc58357 : 0xb66b47)
  const a = w * 0.32
  if (end) f.panel(a, -0.14, h, 0.074, w * 0.36, 0x854a41, 1)
  ledge(f, 0, h - 0.31, 0.55, w, 0.32, 0.52, 0x67443a)
  shops(f, w, g, busy, 12, [0x713b36, 0x67534b, 0x487b73])
  if (end) ledge(f, 1.65, 3.16, 1.24, 6.5, 0.36, 1.2, 0x248780)
  row(15, w - 1, (x, i) => {
    for (let j = 0; j < 3; j++) {
      const y = 4.16 + 3.17 * j
      casement(f, x, y, 1.49, 1.99, 0.129, i + 5 * j, (i + j) % 4 ? 0x886051 : linen)
      if ((3 * i + j * 2) % 11 === 4) ac(f, x + 1.24, y + 1)
      if (!end && [3, 10].includes(i)) {
        ledge(f, x, y - 0.35, 0.95, 3.2, 0.18, 0.92, stone)
        if (j === 2) curtain(f, x, y - 0.28, 3.15, 2.65, 0.93, 4)
        else topRail(f, x, y - 0.22, 0.91, 3.1)
      }
    }
  })
}
function school(b, k, f, w, h, g) {
  const side = b.id === 474442414,
    n = side ? 4 : 12
  wall(f, w, h, g, side ? 0x975743 : 0x955e52)
  for (let j = 0; j < 3; j++) {
    const y = 0.77 + j * 3.27
    row(n, w - 1, (x, i) => {
      casement(f, x, y, side ? 1.52 : 1.95, 2.19, 0.128, i + j, linen)
      if (!side && i % 3 === 0) ledge(f, x - 1.54, h / 2, 0.37, 0.56, h - 0.46, 0.34, 0xad7660, 1)
    })
    ledge(f, 0, y - 0.25, 0.264, w, 0.14, 0.241, stone)
  }
  ledge(f, 0, h - 0.23, 0.68, w, 0.26, 0.66, shale)
}
function corner(b, k, f, w, h, g, busy) {
  const front = k === 2
  wall(f, w, h, g, ochre)
  if (front) ledge(f, 0, h - 0.07, 0.32, w * 0.66, 1.32, 0.3, ochre, 1)
  ledge(f, 0, 0.43, 0.126, w, 1, 0.122, shale, 22)
  row(10, w - 1, (x, i) => {
    const accent = front && i > 1 && i < 8
    if (!busy(x, 1.15)) {
      opening(f, x, g(x) + 0.1, 2.08, 1.24, 0.94, 0.325, 0.167, shale, 0.19, 0x303034)
      for (let t = -3; t <= 3; t++) band(f, x + t * 0.32, 1.26, 0.237, 0.046, 2.33, 0x7a7570)
      band(f, x, 2.07, 0.25, 2.46, 0.082, 0x918579)
    }
    for (let j = 0; j < 3; j++) {
      const y = 4.16 + 3.07 * j
      if (j === 2) opening(f, x, y - 0.082, y + 1.47, 0.754, 0.54, 0.25, 0.185, 0xdf965f)
      casement(f, x, y, 1.29, j === 2 ? 1.5 : 1.89, 0.164, j + 3 * i, 0x593e33)
      if (j < 2 && (i === 2 || i === 7 || (accent && i === 4))) {
        ledge(f, x, y - 0.22, 0.91, 2.27, 0.21, 0.89, 0xd89768, 1)
        topRail(f, x, y - 0.12, 0.86, 2.15)
      } else if ((i + j * 3) % 8 === 2) ac(f, x + 1.12, y + 1.36)
    }
    if (accent) ledge(f, x - 1.53, 8.44, 0.34, 0.33, 9.56, 0.309, 0xd2874e, 1)
  })
  for (const y of [3.47, h - 0.7, h - 0.31])
    ledge(f, 0, y, 0.48, w, 0.237, 0.44, y === 3.47 ? shale : 0x884331)
  row(37, w, (x) => ledge(f, x, h - 0.94, 0.31, 0.24, 0.29, 0.28, 0xce8851))
}
function joined(b, k, f, w, h, g, busy) {
  const pink = b.id === 474442405,
    mid = b.id === 1009131144
  wall(f, w, h, g, pink ? 0x935e57 : mid ? 0xb07361 : 0xa56951)
  const n = pink ? 5 : mid ? 4 : 3,
    dy = (h - 0.5) / n
  row(7, w - 1, (x, i) => {
    if (!busy(x, 1.19)) {
      if (i === 3 || (pink && i === 4)) doors(f, x, g(x), 2.73, 2.05, iron, 9)
      else casement(f, x, g(x) + 0.67, 1.58, 1.94, 0.12, i)
      if (pink && i === 4) for (const s of sides) band(f, x + s * 1.44, 1.47, 0.17, 0.73, 2.86, 0xbf315e)
    }
    for (let j = 1; j < n; j++) {
      const y = j * dy + 0.62
      if (j === n - 1) opening(f, x, y - 0.11, y + 1.41, 0.787, 0.574, 0.258, 0.17, stone)
      casement(f, x, y, 1.34, j === n - 1 ? 1.45 : 1.836, 0.149, i + j, linen)
      if ((i === 1 || i === (pink ? 4 : 5)) && j < n - 1) {
        ledge(f, x, y - 0.35, 1.02, 3.2, 0.21, 0.99, 0x845843, 1)
        if (j === 1 && (pink || mid))
          curtain(f, x, y - 0.234, 3.12, 2.61, 0.971, 4, 0x889899, mid ? 0x447868 : shale)
        else topRail(f, x, y - 0.24, 0.932, 3.07)
      } else if ((i * 3 + j) % 7 === 0) ac(f, x + 1.11, y + 1)
    }
  })
  ledge(f, 0, h - 0.27, 0.49, w, 0.226, 0.47, shale)
}
const walls = new Map([
  [218635816, [wave, 0]],
  [218635821, [tenement, 0]],
  [218635829, [slab, 3, 2]],
  [1042654397, [booth, 0]],
  [218664821, [tenement, 0]],
  [474442414, [school, 4]],
  [218635814, [school, 2]],
  [1009503965, [corner, 2, 3]],
  [1009131144, [joined, 2]],
  [1009131143, [joined, 4]],
  [474442405, [joined, 3]],
])
export function paronyanBend(b, k) {
  const q = walls.get(b.id)
  if (q?.includes(k, 1)) return q[0]
}
