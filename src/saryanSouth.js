import { frame } from './sites.js'
import { band, ledge, row, sides, iron } from './amiryanStone.js'

// Each blind end faces the pavement at a different angle. The first two
// carry original graphic interpretations of the coloured and tonal murals.
// They are part of the same wall batch, with no extra image requests.
function paint(f, x, base, scale) {
  let layer = 0.106
  return (c, points) => {
    layer += 0.002
    const pts = points.map(([u, v]) => [x + scale * u, base + scale * v, layer])
    f.quad(pts, 21, c)
  }
}
function jersey(f) {
  const brush = paint(f, 0.24, 8.64, 1.14)
  const skin = 0xd79576,
    shade = 0x985643,
    dark = 0x312626
  brush(0xb0b7ad, [
    [-2, 0],
    [2, 0],
    [2.68, 4.4],
    [-2.68, 4.4],
  ])
  brush(0x2e495c, [
    [-2, 0],
    [-1.22, 0],
    [-1.1, 4.51],
    [-2.63, 4.52],
  ])
  brush(0xc85344, [
    [1.18, 0],
    [2, 0],
    [2.63, 4.4],
    [1.24, 4.52],
  ])
  brush(0xe5ad40, [
    [-2, 0],
    [2, 0],
    [2.14, 0.57],
    [-2.14, 0.57],
  ])
  brush(0x394256, [
    [-1.3, 4.49],
    [0, 3.63],
    [1.32, 4.5],
    [0, 4.89],
  ])
  brush(shade, [
    [-0.85, 4.67],
    [0, 3.89],
    [0.77, 4.67],
    [0.54, 5.43],
  ])
  brush(skin, [
    [-0.81, 5.06],
    [0.42, 4.68],
    [0.97, 6.29],
    [-0.82, 6.43],
  ])
  brush(dark, [
    [-0.93, 5.74],
    [-0.47, 6.15],
    [1.04, 6],
    [0.67, 6.67],
  ])
  brush(dark, [
    [0.61, 5.97],
    [0.85, 5.38],
    [1, 5.58],
    [1.04, 6.09],
  ])
  brush(0x78453b, [
    [-0.76, 5.64],
    [-0.27, 5.52],
    [0.59, 5.53],
    [0.4, 5.69],
  ])
  brush(shade, [
    [-0.28, 5.36],
    [0.11, 5.27],
    [0.03, 5.58],
    [-0.17, 5.62],
  ])
  brush(dark, [
    [-0.54, 5.04],
    [0.26, 4.95],
    [0.44, 5.12],
    [-0.61, 5.16],
  ])
  brush(0x294051, [
    [-3.42, 3],
    [-2.02, 2.54],
    [-1.99, 4.44],
    [-2.59, 4.54],
  ])
  brush(0xd34738, [
    [2.02, 2.75],
    [3.53, 2.96],
    [2.61, 4.43],
    [2.01, 4.41],
  ])
  brush(shade, [
    [-2.91, 1.2],
    [-2.19, 1.21],
    [-2.05, 2.62],
    [-3.4, 3.06],
  ])
  brush(skin, [
    [2.17, 1.19],
    [2.83, 1.31],
    [3.48, 2.99],
    [2.08, 2.69],
  ])
  brush(shade, [
    [-2.97, 1.2],
    [1.49, 1.64],
    [2.08, 2.42],
    [-2.73, 2.1],
  ])
  brush(skin, [
    [2.84, 1.28],
    [2.84, 2.14],
    [-2.27, 2.66],
    [-1.98, 2.07],
  ])
}
function singer(f) {
  const brush = paint(f, 1.15, 10.55, 1.09),
    shadow = 0x3c3734,
    light = 0xb69b7d,
    mid = 0x756354
  brush(shadow, [
    [-3.48, 0.45],
    [2.01, 0],
    [0.25, 3.41],
    [-2.19, 2.58],
  ])
  brush(light, [
    [-0.73, 2.71],
    [0.57, 1.42],
    [0.37, 2.77],
    [-1.16, 3.63],
  ])
  brush(mid, [
    [-1.13, 3.37],
    [0.72, 2.39],
    [1.44, 3.15],
    [0.74, 4.85],
  ])
  brush(light, [
    [-0.27, 3.41],
    [1, 2.67],
    [1.41, 3.63],
    [0.31, 4.81],
  ])
  brush(shadow, [
    [-1.19, 3.21],
    [-0.12, 3.34],
    [0.51, 4.79],
    [-0.86, 4.59],
  ])
  brush(shadow, [
    [-1.38, 4.29],
    [1.32, 4.23],
    [0.59, 5.23],
    [-0.59, 5.26],
  ])
  brush(shadow, [
    [0.48, 3.75],
    [1.28, 3.61],
    [1.36, 3.89],
    [0.3, 3.92],
  ])
  brush(shadow, [
    [1.04, 3.03],
    [1.31, 2.91],
    [1.4, 3.04],
    [0.94, 3.16],
  ])
  brush(shadow, [
    [1.55, 2.83],
    [3.33, 1.3],
    [3.47, 1.41],
    [1.73, 3.05],
  ])
  brush(0x514844, [
    [1.36, 2.8],
    [1.69, 2.46],
    [2.09, 2.97],
    [1.72, 3.28],
  ])
}
const ends = new Map([
  [49735113, [0, 0x986962]],
  [49735110, [3, 0x87726c]],
  [49735108, [0, 0x897975]],
  [49735102, [0, 0x9d837a]],
])
export function towerEnd(id, k, f, w, h) {
  const spec = ends.get(id)
  if (!spec || spec[0] !== k) return false
  const plinth = 2.36
  f.panel(0, -0.31, plinth, 0.031, w, 0x726865, 27)
  f.panel(0, plinth, h, 0.029, w, 0x674e46, 21)
  const step = (h - plinth) / 11
  for (let j = 0; j < 11; j++)
    row(5, w, (x, i) => {
      const y = plinth + step * j
      f.panel(
        x,
        y + 0.022,
        y + step - 0.023,
        0.061,
        w / 5 - 0.043,
        spec[1] + ((id + j * 7 + i * 3 + i * j) % 5) * 0x030303,
        1,
        0.92,
      )
    })
  ledge(f, 0, plinth, 0.208, w, 0.147, 0.167, 0x58463e)
  ledge(f, 0, h - 0.17, 0.16, w, 0.19, 0.141, 0x897969)
  row(4, w - 1.43, (x) => {
    band(f, x, 0.749, 0.112, 0.83, 0.424, iron)
    for (let i = 0; i < 5; i++) band(f, x, 0.59 + i * 0.079, 0.134, 0.8, 0.023, 0x786759)
  })
  if (id === 49735113) jersey(f)
  if (id === 49735110) singer(f)
  return true
}

// Open between the four short runs at the side roads and the yard paths.
// Map coordinates here are in metres relative to the Kentron origin.
const rails = [
  [-859, 361, -857.9, 383],
  [-856, 408, -854.7, 425],
  [-849, 451, -843.2, 466],
  [-835.5, 486, -826, 506],
].map(([x, z, u, v]) => ({
  site: frame((u + x) / 2 - 6000, (z + v) / 2 + 3000, Math.atan2(v - z, u - x)),
  length: Math.hypot(u - x, v - z),
}))
const grove = [
  [-855, 370, 6.5, 1],
  [-848.7, 377.7, 7.6, 0],
  [-843.6, 381.2, 5.1, 1],
  [-839.4, 386.3, 7, 0],
  [-825.9, 374.8, 7, 0],
  [-814.6, 371.8, 8, 1],
  [-852.5, 419.2, 8.4, 0],
  [-847.5, 426.8, 9.6, 1],
  [-844.3, 456.7, 8.7, 0],
  [-840, 466.8, 7.5, 1],
  [-824, 472.6, 8, 0],
  [-813.8, 466, 10, 1],
  [-832, 485, 9, 0],
  [-824, 492, 9.8, 1],
  [-817.3, 486.1, 7, 0],
  [-810.5, 482.3, 11, 1],
  [-822.9, 500, 8, 1],
]
export const towerWalls = rails.map(({ site, length }) => [
  site,
  [{ x: 0, z: 0, w: length / 2, d: 0.185, y: -0.1, top: 0.96 }],
])
towerWalls.push([
  frame(-6000, 3000, 0),
  grove.map(([x, z]) => ({ x, z, w: 0.18, d: 0.18, y: -0.1, top: 2.22 })),
])
export function furnishTowers(items, stone, trees, owns) {
  for (const { site, length } of rails) {
    function box(x, y, w, h, d, tint, roll = 0, list = items) {
      const p = site.world(x, 0)
      if (owns(p.x, p.z)) list.push([p.x, y, p.z, w, h, d, -site.angle, tint, roll])
    }
    const white = 0xdcd9cd
    box(0, 0.095, length, 0.244, 0.32, 0x806a60, 0, stone)
    box(0, 0.252, length, 0.088, 0.382, 0xaba195)
    for (const s of sides) {
      const x = s * (length / 2 - 0.18)
      box(x, 0.457, 0.36, 0.94, 0.381, 0xa29180, 0, stone)
      box(x, 0.961, 0.433, 0.091, 0.439, white)
    }
    const n = Math.round((length - 0.72) / 1.44),
      span = (length - 0.72) / n
    row(n, length - 0.72, (x) => {
      for (const s of sides) {
        box(x + s * span * 0.493, 0.609, 0.054, 0.65, 0.085, white)
        box(x + s * span * 0.25, 0.608, 0.046, 0.588, 0.075, white)
        box(x, 0.612 + s * 0.312, span, 0.059, 0.086, white)
        for (const t of sides)
          box(x + s * 0.147, 0.612 + t * 0.147, 0.436, 0.05, 0.079, white, (-s * t * Math.PI) / 4)
      }
    })
  }
  for (const [u, v, h, type] of grove) {
    const x = u - 6000,
      z = v + 3000
    if (!owns(x, z)) continue
    for (let i = trees.length - 1; i >= 0; i--)
      if ((trees[i][0] - x) ** 2 + (trees[i][1] - z) ** 2 < 5) trees.splice(i, 1)
    trees.push([x, z, h, type])
  }
}
