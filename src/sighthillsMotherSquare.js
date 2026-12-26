// The square around Mother Armenia: grey slabs in front of the stairs, the
// axis to the edge of the hill, and the low star with the eternal flame.
import { frame } from './sites.js'
import { lay, Slabs } from './sighthillsSlabs.js'

export const mother = frame(-5176, 1872, 0.792)

const { cos, PI, sin } = Math
const grey = 0x77756f,
  dark = 0x57565a,
  black = 0x2f2f33
export const square = {
  flame: { z: 41, r: 2.6 },
  // Where the slabs lie: a loop around the tower and the way to the view.
  outline: [[-14.3, 33.4], [-3.6, 33.2], [-3.6, 37], [3.9, 37], [3.9, 33.1], [20.4, 32.4], [25, 26.6], [29.6, 20], [26, -24.2], [-26.4, -21.4], [-24.4, 21]],
  stone() {
    const b = new Slabs(),
      { flame, outline } = this,
      hole = [[-17.8, 19.6], [17.8, 19.6], [17.8, -16.4], [-17.8, -16.4]]
    b.floor(outline, 0.03, lay.net, grey, { holes: [hole] })
    // Around the fire and on to the terrace above the city.
    b.floor([[-6.2, 37], [6.4, 37], [6.4, 45.4], [2.6, 45.4], [2.8, 54], [-2.4, 54], [-2.2, 45.4], [-6.2, 45.4]], 0.035, lay.lanes, dark)
    const ring = (r, turn = 0, n = 8) => Array.from({ length: n }, (_, i) => [r * cos(turn + (i * 2 * PI) / n), flame.z + r * sin(turn + (i * 2 * PI) / n)])
    b.prism(ring(flame.r, PI / 8), 0, 0.2, lay.plain, dark, { cap: dark })
    b.prism(ring(flame.r - 0.5, PI / 8), 0.2, 0.36, lay.plain, black, { cap: black })
    // A bronze star with the burner in its middle.
    for (let i = 0; i < 10; i++) {
      const p = (k) => {
        const a = PI / 2 + (k * PI) / 5,
          r = k % 2 ? 0.5 : 1.25
        return [r * cos(a), 0.37, flame.z + r * sin(a)]
      }
      b.face([[0, 0.56, flame.z], p(i + 1), p(i)], [[0, 0], [1, 0], [1, 1]], lay.plain, 0x6b5330)
    }
    return b
  },
}
