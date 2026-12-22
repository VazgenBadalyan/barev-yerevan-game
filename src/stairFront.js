import { band, ledge, row, iron } from './amiryanStone.js'
import { wall, curtain } from './assemblyFronts.js'

function kiosk(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x684733, 21)
  ledge(f, 0, h - 0.617, 0.174, w + 0.05, 1.218, 0.15, 0xc89548)
  row(Math.ceil(w / 0.14), w, (u) => band(f, u, h - 0.61, 0.185, 0.016, 1.174, 0x9b6737))
  ledge(f, 0, h - 1.224, 0.214, w, 0.086, 0.202, iron)
  curtain(f, 0, 0.35, w - 0.23, h - 1.68, 0.127, 5, 0x77716e, iron)
  ledge(f, 0, 0.206, 0.235, w, 0.46, 0.219, 0x574944)
  if (k === 2) {
    ledge(f, 0, h - 1.38, 0.551, w, 0.095, 0.53, 0xaa4325)
    band(f, 0, h - 1.48, 0.554, w, 0.157, 0xc15931)
    row(4, w - 0.51, (u) => {
      band(f, u, 1.103, 0.188, 0.813, 0.71, 0x975036)
      for (let i = 0; i < 4; i++) band(f, u, 0.961 + i * 0.084, 0.205, 0.46, 0.019, 0xdec393)
    })
  }
}
function garage(b, k, f, w, h, g) {
  wall(f, w, h, g, 0x9c9386)
  ledge(f, 0, h - 0.25, 0.196, w, 0.192, 0.144, 0x797776)
  if (k === 4) row(4, w - 0.51, (x) => band(f, x, h - 0.831, 0.099, 1.312, 0.846, 0x403b39))
}
export function stairFront(b, k) {
  if (b.id === 1050741365 && k < 3) return kiosk
  if (b.id === 1515355733) return garage
  return null
}
