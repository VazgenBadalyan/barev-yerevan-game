import { band, ledge, row, sides, iron } from './amiryanStone.js'
import { courtDatum } from './vineCourtPlan.js'

// The house numbers stop at the mouth of the courtyard. Match the
// unnumbered walls to footprint edges, never the nearest street address.
const walls = new Map([
  [1194993212, [0]], // two stairways
  [991664977, [0, 1]], // flank at 212
  [1194993206, [3]], // timber threshold under the grapevine
  [1194993205, [7, 9]],
  [1193227388, [3, 4, 5]], // basalt and lean-to
  [1193227389, [3]], // far end
  [1194993208, [3]],
])
const taupe = 0x9a8a74,
  ochre = 0xb7a075,
  milk = 0xe7ddc7,
  zinc = 0x949594,
  ironwood = 0x594837,
  jade = 0x506f67
export function vineWall(id, k) {
  return walls.get(id)?.includes(k)
}
function tin(f, x, y, w, z, paint) {
  ledge(f, x, y, z, w, 0.117, z - 0.011, paint, 25)
  row(Math.ceil(w / 0.121), w, (u) => band(f, u, y, z + 0.011, 0.061, 0.135, 0x5d5752), x)
}
function light(f, x, y, width, h, paint, n, j = 0) {
  ledge(f, x, y + h * 0.5, 0.146, width + 0.128, h + 0.139, 0.131, 0x554c46)
  f.panel(x, y, y + h, 0.169, width, 0x99a3a4, 7 + (j % 4))
  row(n, width, (u) => band(f, u - (width / n) * 0.5, y + h * 0.5, 0.187, 0.076, h, paint), x)
  band(f, x + width * 0.5, y + h * 0.5, 0.187, 0.073, h, paint)
  for (const dy of [0, 0.756, 1]) band(f, x, y + dy * h, 0.194, width, 0.071, paint)
  ledge(f, x, y - 0.037, 0.292, width + 0.206, 0.091, 0.26, paint)
}
function oldDoor(f, x, y, w, h, c) {
  ledge(f, x, y + h * 0.5, 0.134, w + 0.196, h + 0.114, 0.112, 0x372e26)
  f.panel(x, y, y + h, 0.174, w, c, 21)
  row(6, w, (u) => band(f, u - w / 12, y + h * 0.5, 0.187, 0.009, h, ironwood), x)
  for (const t of [0.14, 0.87]) band(f, x, y + t * h, 0.19, w, 0.092, c)
  ledge(f, x - w * 0.35, y + 0.907, 0.238, 0.048, 0.216, 0.06, ironwood)
  band(f, x - w * 0.288, y + 0.961, 0.253, 0.151, 0.025, milk)
}
export function courtyardFace(b, k, f, w, top, grade) {
  const id = b.id,
    y = grade(0),
    root = courtDatum
  const stone = id === 1193227388 && k === 3
  const north = id === 1194993212
  const plaster = stone ? 0x908579 : north ? 0xb39d7b : id === 991664977 ? 0xc2b8a0 : 0xd6c1a8
  f.panel(0, Math.min(grade(-w / 2), grade(w / 2)) - 0.61, top, 0.04, w, plaster, stone ? 22 : 24)
  f.panel(0, y - 0.6, y + 0.422, 0.06, w, 0x908271, 22)
  if (w < 1.45) return
  const roof = north ? root + 3.859 : Math.min(top - 0.133, y + 3.095)
  tin(f, 0, roof, w + 0.093, 0.618, id === 991664977 ? jade : zinc)
  ledge(f, 0, roof - 0.175, 0.296, w, 0.219, 0.27, ironwood)
  if (north) {
    const hi = root + 1.663
    f.panel(0, y - 0.12, hi, 0.086, w, 0x847262, 22)
    for (const s of sides) {
      oldDoor(f, s * 2.113, hi, 0.854, 1.933, s === 1 ? 0xb68263 : jade)
      light(f, s * 0.946, hi + 0.598, 1.01, 1.16, s === 1 ? milk : jade, 2)
    }
    tin(f, -0.061, hi - 0.04, 2.899, 1.279, 0xa8aaa1)
    f.panel(0, hi - 0.924, hi - 0.161, 0.127, 1.916, 0x594337, 25)
    for (const s of sides) ledge(f, s * 1.441, hi - 0.668, 1.139, 0.072, 1.295, 0.099, ironwood)
    for (let j = 0; j < 3; j++) band(f, (j - 1) * 1.743, roof - 0.878, 0.251, 0.081, 1.801, 0x967e5b)
  } else if (id === 991664977) {
    const long = k === 0
    const x = long ? -1.263 : 1.218
    if (long) {
      light(f, x, y + 0.94, 0.926, 1.358, 0xc9b293, 2)
      light(f, x + 1.677, y + 0.863, 1.988, 1.38, zinc, 3)
      for (let i = 0; i < 4; i++) band(f, 0, y + 2.359 + i * 0.108, 0.17, w, 0.058, taupe)
    } else {
      light(f, -0.96, y + 0.847, 1.629, 1.334, jade, 3)
      oldDoor(f, w / 4, y + 0.146, 1.038, 2.089, 0xa6865d)
    }
    ledge(f, 0, y + 4.633, 0.314, w, 2.964, 0.267, 0x77634c, 25)
    row(long ? 4 : 2, w - 0.42, (x, i) => {
      f.panel(x, y + 3.692, y + 5.824, 0.337, 1.514, 0xa9b1ac, 7 + i)
      for (const j of [-1, 0, 1]) band(f, x + 0.733 * j, y + 4.756, 0.357, 0.055, 2.17, j === 0 ? jade : milk)
    })
    tin(f, 0, y + 6.109, w + 0.086, 0.669, zinc)
  } else if (stone) {
    // Irregular white joints between the dark blocks.
    for (let j = 0; j < 8; j++) {
      const lo = y + j * 0.352
      row(j % 2 ? 6 : 7, w, (x, i) => {
        const span = w / (j % 2 ? 6 : 7)
        f.panel(
          x,
          lo,
          lo + 0.323,
          0.084,
          span - 0.027,
          [0x665950, 0x62594e, 0x625b52, 0x6c6057][(i + j * 3) % 4],
          27,
        )
      })
    }
    oldDoor(f, 0.668, y + 0.242, 0.979, 2.184, 0x443d36)
    light(f, -0.733, y + 0.904, 1.543, 1.539, milk, 2)
    tin(f, 0.324, y + 2.749, 3.277, 0.961, iron)
  } else if (id === 1193227388) {
    light(f, 0, y + 0.94, w * 0.737, 1.383, milk, 3)
    band(f, 0, y + 2.745, 0.17, w, 0.213, jade)
  } else if (id === 1194993206) {
    light(f, -0.618, y + 0.876, 1.352, 1.234, milk, 2)
    oldDoor(f, 0.755, y + 0.247, 0.818, 2.072, 0x8a412b)
    tin(f, 0.061, y + 2.614, w, 0.755, 0x8f8271)
    ledge(f, 0.754, y + 0.103, 0.531, 1.327, 0.271, 0.54, taupe)
  } else if (id === 1193227389) {
    const x = 1.811
    oldDoor(f, x, y + 0.133, 1.12, 2.082, 0x82827a)
    light(f, -1.86, y + 0.928, 1.676, 1.367, iron, 2)
    ledge(f, 0, roof + 0.091, 0.372, w, 0.073, 0.38, zinc)
    for (let j = 0; j < 5; j++) f.panel(-4.04 + j * 0.214, y + 0.144, y + 2.508, 0.142, 0.211, 0xa19e88, 25)
  } else {
    if (w > 2.72) light(f, 0, y + 0.918, 1.775, 1.311, ochre, 2)
    else oldDoor(f, 0, y + 0.1, 0.989, 2.02, 0x99704a)
  }
}
