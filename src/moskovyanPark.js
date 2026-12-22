// The coffee shop has its back to Moskovyan. Edge 2 looks out over the water.
// Keep these panels in the building batch so even the small kiosks can light up.
import { band, ledge, row, sides } from './amiryanStone.js'
import { wall, curtain } from './assemblyFronts.js'

const graphite = 0x24282b,
  oak = 0xb98c62,
  pewter = 0x424845

export function pondCafe(b, k, f, w, h, g) {
  if (k !== 2) wall(f, w, h, g, graphite, 21)
  const span = w - 0.109,
    front = k === 2
  if (front) {
    const width = span / 7
    row(7, span, (x, i) => {
      // The panes are transparent meshes in the terrace group.
      if (i === 3 || i === 4)
        band(f, x + (i === 3 ? 1 : -1) * width * 0.392, 1.25, 0.16, 0.039, 0.48, 0x92948b)
      else band(f, x, 0.798, 0.127, width, 0.066, graphite)
      ledge(f, x - width / 2, 1.41, 0.19, 0.078, 2.706, 0.134, graphite)
    })
    f.panel(0, -0.39, 2.789, -5.03, w, 0xa99683, 21)
    ledge(f, 0, 2.641, 0.29, w, 0.101, 0.21, graphite)
    for (const s of sides) ledge(f, s * (w * 0.5 - 0.094), 1.4, 0.202, 0.157, 2.743, 0.178, graphite)
  } else if (k === 0) {
    row(6, w, (x, i) => {
      if (i === 0 || i === 5) curtain(f, x, 0.1, w / 6 - 0.092, 2.62, 0.14, 2, 0x849694, graphite)
      else {
        const width = w / 6
        band(f, x, 1.38, 0.096, width - 0.033, 2.59, pewter)
        row(7, width, (u) => band(f, u, 1.334, 0.115, 0.034, 2.416, 0x505452), x)
      }
    })
  } else {
    curtain(f, 0, 0.154, w - 0.216, 2.552, 0.132, 4, 0x7b8c90, graphite)
    ledge(f, 0, 0.549, 0.178, w - 0.15, 0.831, 0.174, graphite)
  }
  ledge(f, 0, h - 0.346, 0.42, w + 0.162, 0.71, 0.406, graphite)
  ledge(f, 0, 0.067, 0.287, w + 0.051, 0.176, 0.281, 0x17191a)
}

export function blueKiosk(b, k, f, w, h, g) {
  const blue = 0x466173,
    trim = 0x95a2a3
  wall(f, w, h, g, blue, 21)
  row(18, w, (x) => band(f, x, 1.26, 0.057, 0.028, 2.965, 0x304453))
  if (k === 3 || k === 2) {
    f.panel(0, 0.998, 2.472, 0.124, w - 0.583, 0xf3d9a1, 14, 0.88)
    for (const x of [-0.415, 0, 0.415]) band(f, x * w, 1.738, 0.177, 0.062, 1.519, graphite)
    ledge(f, 0, 0.973, 0.474, w - 0.32, 0.086, 0.47, oak)
    ledge(f, 0, 2.57, 0.647, w - 0.129, 0.157, 0.642, 0x335064)
  } else if (k === 1) {
    ledge(f, 0, 1.154, 0.106, 1.244, 2.312, 0.079, trim)
    f.panel(0, 0.037, 2.221, 0.12, 1.09, blue, 21)
    f.panel(0, 1.003, 2.126, 0.146, 0.948, 0x658291, 8)
    band(f, 0.397, 1, 0.18, 0.04, 0.251, 0xc0c5bf)
  }
  for (const s of sides) ledge(f, s * (w / 2 - 0.086), 1.56, 0.143, 0.141, 3.154, 0.131, trim)
  ledge(f, 0, h - 0.23, 0.353, w + 0.177, 0.357, 0.317, pewter)
  ledge(f, 0, h - 0.034, 0.413, w + 0.231, 0.085, 0.402, trim)
}

export function cornerPavilion(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xa8a8a3, 21)
  const bay = w / 5
  row(5, w, (x, i) => {
    band(f, x, 1.466, 0.06, bay - 0.031, 2.911, 0xcecdbe)
    if (k === 0 && i > 2) {
      f.panel(x, 0.106, 2.72, 0.083, bay - 0.031, 0x8f8a83, 9)
      band(f, x, 0.847, 0.13, 0.045, 0.402, 0xc1baba)
    } else {
      band(f, x, 1.44, 0.09, bay, 0.372, 0x2b7468)
      for (let j = 0; j < 9; j++) band(f, x, 0.093 + j * 0.139, 0.094, bay - 0.021, 0.019, 0x968e7d)
    }
  })
  for (const s of sides) ledge(f, s * (w / 2 - 0.044), 1.51, 0.171, 0.096, 3.191, 0.147, graphite)
  ledge(f, 0, h - 0.538, 0.297, w + 0.068, 0.518, 0.278, 0xb62d26)
  ledge(f, 0, h - 0.151, 0.316, w + 0.183, 0.301, 0.305, 0x595c56)
  ledge(f, 0, 0.088, 0.203, w + 0.081, 0.193, 0.193, 0x71685f)
}
