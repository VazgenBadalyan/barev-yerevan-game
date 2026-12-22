// Tumanyan 9 to 11/4. Keep the stone, shutters and glazing in the block
// mesh. Only the lettering and courtyard furniture need a close pass.
import { band, ledge, row, sides, iron } from './amiryanStone.js'
import { wall } from './assemblyFronts.js'
import { highCourt, awning } from './fourStreets.js'

const slate = 0x595859, rust = 0x9b5139, navy = 0x27374b, white = 0xf6eee0
function steps(f, x, w, n) {
  for (let i = 0; i < n; i++) {
    const depth = 0.84 + 0.31 * (n - i - 1)
    ledge(f, x, i * 0.142 + 0.008, depth, w - 0.16 * i, 0.176, depth, 0x918980)
  }
}
export function gaidz(b, k, f, w, h, g) {
  wall(f, w, h, g, 0xf5dbac, 25)
  ledge(f, 0, 0.134, 0.123, w, 0.442, 0.1, slate)
  for (const [x, width, door] of [[-6.32, 1.33], [-3.75, 1.41, true], [-0.21, 1.96], [4.89, 3.29, true]]) {
    const y = door ? 0.234 : 0.921
    const top = 2.78
    const height = top - y
    band(f, x, y + height / 2, 0.1, width + 0.28, height + 0.26, slate)
    f.panel(x, y, top, 0.116, width, 0x837770, door ? 12 : 8)
    ledge(f, x, top + 0.124, 0.188, 0.234, 0.216, 0.144, slate)
    for (const side of sides) {
      row(door ? 6 : 5, height + 0.18, (t) => {
        ledge(f, x + side * (width / 2 + 0.15), y + height / 2 + t, 0.17, 0.288, 0.178, 0.12, slate)
      })
    }
    if (door) {
      band(f, x, 1.53, 0.146, 0.071, 2.58, iron)
      if (x < 0) {
        band(f, x - 0.371, 1.515, 0.159, 0.68, 2.54, 0x40251d)
        band(f, x - 0.277, 1.524, 0.17, 0.087, 2.374, 0xe4d2b7)
      }
      steps(f, x, width + 1.86, 2)
    } else {
      row(Math.floor(width / 0.19), width, (u) => band(f, u, 1.85, 0.182, 0.041, height, iron), x)
      ledge(f, x, y - 0.06, 0.234, width + 0.429, 0.128, 0.214, slate)
    }
  }
  awning(f, 0, 3.38, w + 0.082, 1.114, rust)
  ledge(f, 0, 3.21, 1.112, w, 0.136, 1.11, 0x766961)
}
export function browUp(b, k, f, w, h, g) {
  wall(f, w, h, g, white)
  const a = w / 2
  band(f, 0, 1.808, 0.108, w - 0.576, 3.107, 0x353432)
  row(4, w - 0.74, (x, i) => {
    f.panel(x, 0.43, 3.265, 0.123, (w - 0.74) / 4 - 0.046, 0xe9ede3, [17, 7, 9, 17][i], 0.95)
    if (i === 1 || i === 2) band(f, x * 0.19, 1.623, 0.19, 0.047, 0.871, 0xd4c7ac)
  })
  for (const s of sides) {
    ledge(f, s * (a - 0.188), 1.851, 0.314, 0.35, 3.738, 0.304, white)
    const points = [[0, h + 0.937, 0.22], [s * a, h - 0.012, 0.22]]
    f.quad([...points, [s * a, h - 0.105, 0.22], [0, h - 0.105, 0.22]], 21, white)
    f.quad([...points, [s * a, h - 0.161, 0.24], [0, h + 0.793, 0.24]], 21, iron)
  }
  ledge(f, 0, 3.372, 1.246, w - 0.26, 0.206, 1.226, 0x22232a)
  steps(f, 0, 4.07, 3)
}
export function mandarin(b, k, f, w, h, g) {
  highCourt(b, k, f, w, h, g, [null, 0xa47a6f, 13, 'wwbbsbbw', 0xd4bdb0])
  ledge(f, 0, 2.075, 0.4, 10.5, 4.204, 0.31, 0xb68575, 0)
  band(f, 0, 1.641, 0.413, 6.39, 3.31, 0x28282c)
  row(4, 6.24, (x, i) => {
    f.panel(x, i === 0 || i === 3 ? 0.87 : 0.135, 3.15, 0.433, 1.49, 0xb9b1a2, [8, 7, 7, 8][i])
    if (i === 0 || i === 3) f.panel(x, 0, 0.76, 0.478, 1.534, 0xae7e6b, 0)
    else band(f, x * 0.211, 1.52, 0.483, 0.049, 0.774, 0xd8cca9)
  })
  ledge(f, 0, 3.499, 2.353, 9.23, 0.646, 2.341, navy)
  ledge(f, 0, 3.165, 2.337, 9.155, 0.067, 1.966, 0xd4c5a9)
  for (const x of [-3.46, 0, 3.46]) {
    row(11, 2.054, (u) => band(f, u, 5.956, 0.924, 0.026, 1.91, iron), x)
    for (const y of [5.02, 6.871]) band(f, x, y, 0.929, 2.073, 0.047, iron)
  }
}
