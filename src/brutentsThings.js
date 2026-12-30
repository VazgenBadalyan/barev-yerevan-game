// What lies and stands where in the workshop. The order on the shelves follows the pictures
// of the real place: blue vases on the wide boards at the right, bare white pieces on the
// racks, grey bottles below the long table, moulds in the corner by the windows, jars and the
// sun plate at the left.
import * as T from 'three'
import { phone } from './engine.js'
import { clay } from './brutentsPieces.js'

const { PI } = Math

// p: from pieces(). Gives a list of small jobs, so that the page can breathe between them.
export function fillRoom({ p, spots, shelves }) {
  const r = p.roll, few = (n) => (phone ? Math.ceil(n * 0.6) : n), near = (v, by = 0.01) => v + (r() - 0.5) * 2 * by
  const { matte, gloss, steel, sheet } = p.on
  const pale = [0xf1ebe3, 0xefe8df, 0xeae2d8, 0xf3eee7]
  const bisque = () => pale[(r() * 4) | 0]
  // A row along z or x. each(i, x, y, z) puts one piece.
  const row = (n, from, to, each) => {
    for (let i = 0; i < n; i++) each(i, from.map((v, k) => near(v + ((to[k] - v) * (i + 0.5)) / n, k === 1 ? 0 : 0.008)))
  }
  const rx = 3.55, z1 = 5.8

  return [
    // ------------------------------------------------------------ the blue vases
    () => {
      const [low, mid, top] = shelves.sets.wide.ys
      p.at(rx, top, -2.72, 0.16)
      p.bare('middle', 0x1c2c50, true)
      p.dried('red', 0.1, 0.95)
      for (const [z, kind] of [[-2.42, 'big'], [-2.13, 'big'], [-1.86, 'middle'], [-1.6, 'big'], [-1.3, 'big'], [-1.0, 'big']]) {
        p.at(near(rx, 0.015), top, near(z), kind === 'big' ? 0.2 : 0.15, { ry: PI / 2 + near(0, 0.6) })
        p.krunk(kind)
      }
      p.at(rx, top, -0.74, 0.2)
      p.flask(0x6d5b50)
      p.dried('red', 0.17, 1.05)
      for (const [z, kind] of [[-2.78, 'small'], [-2.68, 'small'], [-2.55, 'small'], [-2.36, 'middle'], [-2.13, 'middle'], [-1.89, 'middle'], [-1.62, 'big'], [-1.33, 'middle'], [-1.06, 'big'], [-0.76, 'big']]) {
        p.at(near(rx, 0.015), mid, near(z), kind === 'big' ? 0.2 : kind === 'middle' ? 0.15 : 0.06, { ry: PI / 2 + near(0, 0.6) })
        p.krunk(kind)
      }
      for (const z of [-2.8, -2.72, -2.63, -2.55, -2.46]) {
        p.at(near(rx, 0.05), low, near(z), 0.06, { ry: PI / 2 + near(0, 0.6) })
        p.krunk('small')
      }
      p.at(rx, low, -2.28, 0.17, { ry: 1.9 })
      p.teapot()
      for (const z of [-2.07, -1.97]) {
        p.at(near(rx, 0.03), low, z, 0.07)
        p.dented()
      }
      for (const [i, z] of [-1.76, -1.53, -1.28].entries()) {
        p.at(rx, low, z, 0.17, { ry: PI / 2 + i * 0.3 })
        p.krunk('middle')
        p.add(gloss, new T.CylinderGeometry(0.014, 0.017, 0.022, 12), { y: 0.158, colour: clay.ivory }).add(gloss, new T.SphereGeometry(0.0115, 10, 8), { y: 0.176, colour: clay.ivory })
        if (i === 1) p.dried('yellow', 0.13, 1)
      }
      p.at(rx, low, -0.98, 0.2, { ry: PI / 2 })
      p.krunk('big')
      p.at(rx, low, -0.74, 0.06, { ry: PI / 2 })
      p.krunk('small')
    },
    // ------------------------------------------------------------ the boards by the windows
    () => {
      const [a, b, c, d] = shelves.sets.near.ys
      row(few(6), [rx, d, -4.62], [rx, d, -4.02], (i, q) => (p.at(...q, 0.07), i % 3 === 2 ? p.cup(clay.dry, matte, false) : p.bowl(0.043, clay.dry)))
      p.at(rx, d, -3.9, 0.12)
      p.pipe(0xd8cdbc, 0.09, 0.05)
      p.dried('cream', 0.07, 1)
      p.at(rx, d, -3.66, 0.2)
      p.flask()
      p.dried('red', 0.17, 0.85)
      row(few(5), [rx, d, -3.5], [rx, d, -3.06], (i, q) => (p.at(...q, 0.07), i % 2 ? p.dented() : p.cup()))
      row(few(4), [rx, c, -4.62], [rx, c, -4.2], (i, q) => (p.at(...q, 0.07), p.cup(bisque(), matte)))
      for (let i = 0; i < 4; i++) {
        p.at(rx, c + i * 0.017, -4.02, 0.05)
        p.plate(0.115, i % 2 ? clay.ivory : bisque(), i % 2 ? gloss : matte, undefined, i < 3)
      }
      p.at(rx, c, -3.72, 0.2)
      p.looys(0.82, clay.ivory, 1)
      p.at(rx, c, -3.5, 0.1)
      p.looys(0.36, clay.ivory, 2)
      row(few(3), [rx, c, -3.4], [rx, c, -3.06], (i, q) => (p.at(...q, 0.07), p.bowl(0.05, clay.ivory, gloss)))
      // One plate stands against the wall, painted with olive twigs.
      p.at(3.65, b + 0.12, -4.1, 0.24, { ry: -PI / 2, rx: -0.16 })
      p.add(sheet, new T.CircleGeometry(0.125, 28), { z: 0.012, uv: p.card('toon') }).add(gloss, new T.CylinderGeometry(0.135, 0.12, 0.014, 28), { rx: PI / 2, z: 0.002, colour: clay.ivory })
      row(few(4), [rx, b, -4.62], [rx, b, -4.28], (i, q) => (p.at(...q, 0.07), i % 2 ? p.dented(clay.ivory) : p.cup(clay.ivory)))
      p.at(rx, b, -3.14, 0.15)
      p.bare('middle', clay.dry)
      for (const [i, z] of [-4.5, -4.22, -3.94].entries()) for (let j = 0; j < 3 - (i % 2); j++) {
        p.at(rx, a + j * 0.036, z, 0.08)
        p.bowl(0.088, i === 1 ? clay.ivory : bisque(), i === 1 ? gloss : matte)
      }
      row(few(3), [rx, a, -3.76], [rx, a, -3.1], (i, q) => (p.at(...q, 0.17), i === 1 ? p.teapot(bisque(), matte) : p.bare('middle', bisque())))
      // The corner rack.
      const { x, z, boards } = shelves.corner
      for (const [i, y] of boards.entries()) for (let k = 0; k < 4; k++) {
        p.at(near(x), y, z - 0.26 + k * 0.17, 0.1)
        ;[() => p.bowl(0.07, bisque()), () => p.plate(0.08, bisque()), () => p.bare('middle', bisque())][(i + k) % 3]()
      }
    },
    // ------------------------------------------------------------ under the windows
    () => {
      const { h } = shelves.counter, z = -5.5
      // Rolls of paper and a bag of plaster at the left end.
      for (let i = 0; i < 5; i++) {
        p.at(-2.15 + (i % 2) * 0.03, h + 0.035 + (i > 2 ? 0.062 : 0), -5.66 + (i % 3) * 0.075, 0.07, { ry: 0.06 * (i - 2) })
        p.add(matte, new T.CylinderGeometry(0.034, 0.034, 0.34, 14), { rz: PI / 2, colour: [0xe8e4da, 0xd8d3c8, 0xc4557a, 0xefece4, 0xcfc9bd][i] })
      }
      row(few(7), [-1.86, h, -5.6], [-1.36, h, -5.6], (i, q) => (p.at(...q, 0.06), p.jar([0xb5342c, 0x2d4f9a, 0xe9e4da, 0x24262a][i % 4], ['label', 'label2', 'label3'][i % 3], 1 + (i % 2) * 0.35)))
      p.at(-1.45, h, -5.4, 0.2)
      p.brushes(few(12))
      p.at(-1.62, h, -5.38, 0.06)
      p.paint()
      p.at(-1.28, h, -5.36, 0.07)
      p.add(gloss, new T.SphereGeometry(0.024, 14, 10), { y: 0.024, colour: 0xa02026 }).add(gloss, new T.CylinderGeometry(0.0025, 0.007, 0.05, 8), { y: 0.064, colour: 0x5c8a72 })
      // Bowls and spheres in rows, as they come out of the kiln.
      for (let j = 0; j < 3; j++) row(few(6), [-1.12, h, -5.36 - j * 0.135], [-0.22, h, -5.36 - j * 0.135], (i, q) => (p.at(...q, 0.08), j === 2 ? p.bare('middle', bisque()) : p.bowl(0.052, bisque())))
      // Coloured with raw stain: they look like chalk until they are fired.
      const chalk = [0xe6d5d0, 0xd3d9da, 0xe0d2d4, 0xe8dfcd, 0xcfd9d9, 0xebded6]
      row(few(6), [-0.12, h, -5.6], [0.78, h, -5.6], (i, q) => (p.at(...q, 0.15), i % 3 === 1 ? p.bottle(chalk[i]) : p.bare('middle', chalk[i])))
      row(few(4), [-0.08, h, -5.36], [0.5, h, -5.36], (i, q) => (p.at(...q, 0.06), p.bare('small', chalk[(i + 2) % 6])))
      // Bottles in a line behind them, close to the wall.
      row(few(11), [-0.2, h, -5.725], [0.95, h, -5.725], (i, q) => (p.at(...q, 0.165), p.bottle([0xeadfd8, 0xe6d8d2, 0xeee6dd][i % 3])))
      // Small moulds and plates between the jars and the wall.
      for (const [x, n, wide] of [[-1.98, 3, 0.085], [-1.74, 3, 0.075], [-1.5, 2, 0.09]]) for (let j = 0; j < n; j++) p.at(near(x, 0.004), h + j * 0.079, near(-5.7, 0.003), 0.078), p.drumMould(wide * (j % 2 ? 0.96 : 1), 0.078, j < n - 1)
      for (let j = 0; j < 7; j++) p.at(near(0.92, 0.004), h + j * 0.0155, near(-5.42, 0.004), 0.05), p.plate(0.115, bisque(), matte, undefined, j < 6)
      p.at(1.08, h, z, 0.16)
      p.bare('middle', clay.ivory)
      p.dried('willow', 0.13, 1)
      row(few(6), [1.3, h, -5.36], [2.45, h, -5.36], (i, q) => {
        const n = 1 + ((i * 2) % 3 ? 1 : 0)
        for (let j = 0; j < n; j++) {
          const tall = [0.075, 0.1, 0.088][i % 3]
          p.at(q[0], h + j * (tall + 0.001), q[2], tall)
          i % 4 === 3 ? p.mould(0.17, tall, 0.2, false) : p.drumMould(0.078 + (i % 2) * 0.012, tall, j < n - 1)
        }
      })
      row(few(6), [1.26, h, -5.64], [2.48, h, -5.64], (i, q) => {
        const n = 2 + (i % 2)
        for (let j = 0; j < n; j++) p.at(q[0], h + j * 0.091, q[2], 0.09), i % 3 === 1 ? p.mould(0.18, 0.09, 0.2, false) : p.drumMould(0.086 - (i % 2) * 0.01, 0.09, j < n - 1)
      })
      for (let i = 0; i < 6; i++) {
        p.at(2.6 + (i > 2 ? 0.28 : 0), h + (i % 3) * 0.02, z + 0.02, 0.06)
        p.plate(0.12, bisque(), matte, undefined, i % 3 < 2)
      }
      row(few(4), [2.98, h, -5.66], [3.3, h, -5.4], (i, q) => (p.at(...q, 0.1), p.pipe(bisque(), 0.1, 0.034)))
      // On the sill: cups and jars, dark against the sky.
      const { sill } = shelves, zs = -5.93
      row(few(8), [-2.2, sill, zs], [-1.3, sill, zs], (i, q) => (p.at(...q, 0.07), i % 3 ? p.cup(bisque(), matte, i % 2 === 0) : p.bare('small', bisque())))
      row(few(6), [-1.08, sill, zs], [-0.52, sill, zs], (i, q) => (p.at(...q, 0.08), p.jar([0xe9e4da, 0x34383e, 0xb5342c][i % 3], 'label' + ['', '2', '3'][i % 3], 1.6)))
      row(few(9), [1.75, sill, zs], [3.15, sill, zs], (i, q) => (p.at(...q, 0.09), i % 2 ? p.pipe(bisque(), 0.07, 0.03) : p.bowl(0.04, bisque())))
    },
    // ------------------------------------------------------------ the corner with the moulds
    () => {
      const { x, z, boards } = shelves.nook
      boards.forEach((y, j) => {
        if (j === boards.length - 1) {
          for (let i = 0; i < 3; i++) {
            p.at(x - 0.28 + i * 0.27, y, z, 0.12, { ry: near(0, 0.15) })
            i === 1 ? p.box(0.24, 0.16, 0.24) : p.mould(0.2, 0.12, 0.28, false)
          }
          return
        }
        const wide = [0.2, 0.25, 0.17][j % 3], n = Math.floor(0.82 / (wide + 0.015))
        for (let i = 0; i < n; i++) for (let q = 0; q < (j % 2 ? 2 : 1 + ((i + j) % 2)); q++) {
          const tall = j % 2 ? 0.16 : 0.18
          p.at(x - 0.41 + (i + 0.5) * (0.82 / n), y + q * (tall + 0.004), near(z + 0.03, 0.02), tall, { ry: near(0, 0.05) })
          p.mould(wide, tall, 0.34, r() < 0.6)
        }
      })
      // Two towers of the heavy ones on the floor.
      for (const [q, n] of [[-4.55, 5], [-4.17, 3]]) for (let i = 0; i < n; i++) {
        p.at(near(-3.5, 0.008), i * 0.182, near(q, 0.008), 0.18, { ry: near(0, 0.06) })
        p.mould(0.33, 0.18, 0.33, i % 2 === 0)
      }
      // A plaster board leans on the wall, where the clay is laid to dry.
      p.at(-3.6, 0.0, -3.62, 0.5, { ry: PI / 2, rx: -0.17 })
      p.add(matte, new T.BoxGeometry(0.5, 0.52, 0.03), { y: 0.26, colour: 0xa9a49b })
    },
    // ------------------------------------------------------------ the racks before the orange wall
    () => {
      for (const [n, { x, z, boards }] of shelves.racks.entries()) boards.forEach((y, j) => {
        const kind = (j + n * 2) % 6, spot = (i, k, tall) => p.at(near(x + 0.1 - k * 0.19, 0.006), y, near(z - 0.27 + i * 0.135, 0.005), tall)
        if (j === boards.length - 1) for (let i = 0; i < 9; i++) {
          p.at(x + 0.02, y + (i % 5) * 0.016, z - 0.16 + (i > 4 ? 0.3 : 0), 0.05)
          p.plate(i > 4 ? 0.12 : 0.14, bisque(), matte, undefined, i % 5 < 3)
        }
        else if (kind < 3) for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) spot(i, k, 0.13), p.bare('racked', bisque())
        else if (kind === 3) for (let k = 0; k < 2; k++) for (let i = 0; i < 5; i++) spot(i, k, 0.16), p.bottle(bisque(), 0.95)
        else if (kind === 4) {
          for (let i = 0; i < 5; i++) spot(i * 0.62, i % 2, 0.2), p.pipe(bisque(), 0.19 - (i % 2) * 0.03, 0.038)
          for (let i = 0; i < 4; i++) p.at(x + 0.03, y + i * 0.035, z + 0.22, 0.06), p.bowl(0.085, bisque())
        } else {
          p.at(x + 0.02, y, z - 0.18, 0.2)
          p.bare('big', bisque())
          p.at(x + 0.05, y, z + 0.02, 0.2)
          p.flask(bisque())
          p.at(x + 0.03, y, z + 0.22, 0.24)
          p.looys(0.9, bisque(), 3)
        }
      })
      // Round boards for the kiln lean where they were put down.
      for (const [x, z, turn] of [[-1.72, 4.72, PI], [-1.18, 4.86, PI - 0.5]]) {
        p.at(x, 0.255, z, 0.5, { ry: turn, rx: -0.2 })
        p.add(matte, new T.CylinderGeometry(0.25, 0.25, 0.022, phone ? 20 : 36), { rx: PI / 2, colour: 0xe9e7e1 })
      }
      p.at(-3.2, 0, 3.12, 0.12)
      p.box(0.3, 0.12, 0.3, false)
    },
    // ------------------------------------------------------------ the left wall
    () => {
      const wall = -3.7
      for (const [i, z] of [-3.96, -3.37, -2.82].entries()) {
        // Two or three bags hang on each hook.
        for (let k = 0; k < (i === 2 ? 1 : 3); k++) {
          p.at(wall + 0.03 + k * 0.03, 1.27 - k * 0.012, z + k * 0.018, 0.3, { ry: PI / 2, rz: (k - 1) * 0.015 })
          i === 2 ? p.bag(0.27, 0.25) : p.bag()
        }
        p.at(wall, 1.49, z, 0.02, { ry: 0 })
        p.add(steel, new T.CylinderGeometry(0.005, 0.005, 0.12, 8), { x: 0.06, rz: PI / 2, colour: 0x55585c })
      }
      // A cloud of small photos.
      const cloud = [[0, 0], [1, 0], [2, 0], [3, 0], [-1, 0], [0, 1], [1, 1], [2, 1], [-1, 1], [3, 1], [0, 2], [1, 2], [2, 2], [0, -1], [1, -1], [2, -1], [3, -1], [-1, -1], [1, -2], [2, -2], [0, 3], [4, 0], [-2, 0], [2, 3]]
      cloud.forEach(([a, b], i) => {
        p.at(wall + 0.006, 2.02 + b * 0.118 + near(0, 0.012) + (a % 2) * 0.03, -3.28 - a * 0.112 + near(0, 0.012), 0.1, { ry: PI / 2, rz: near(0, 0.09) })
        p.print('photo' + i, 0.074, 0.091)
      })
      for (const [name, z, y, w, h] of [['sketch', 0.52, 1.62, 0.15, 0.2], ['sketch2', 0.52, 1.36, 0.15, 0.195]]) {
        p.at(wall + 0.007, y, z, 0.2, { ry: PI / 2, rz: near(0, 0.03) })
        p.print(name, w, h)
      }
      // The board with the sun plate. Seen from the room it reads from left to right.
      const { x, y } = shelves.board
      for (let i = 0; i < 4; i++) p.at(x + 0.05, y, 0.27 - i * 0.056, 0.06), p.jar(0xeeebe4, 'label', 1.05)
      for (let i = 0; i < 6; i++) p.at(x - 0.03 + (i % 2) * 0.004, y + (i > 2 ? 0.083 : 0), 0.0 - (i % 3) * 0.066 + 0.05, 0.08), p.jar(i % 3 ? 0x274a96 : 0xc13a2a, i % 3 ? 'label2' : 'label3', 1.45)
      p.at(x - 0.035, y, -0.3, 0.26, { ry: PI / 2, rx: -0.14 })
      p.print('book', 0.19, 0.265, { y: 0.1325 }).add(matte, new T.BoxGeometry(0.19, 0.265, 0.006), { y: 0.1325, z: -0.0045, colour: 0xe4e2dc })
      p.at(x + 0.02, y, -0.41, 0.2)
      p.brushes(few(8), 0xb9a888, 0.22)
      p.at(x + 0.06, y, -0.505, 0.2)
      p.brushes(few(9), clay.ivory, 0.16)
      p.at(x - 0.045, y + 0.2, -0.8, 0.4, { ry: PI / 2, rx: -0.12 })
      p.add(matte, new T.CylinderGeometry(0.2, 0.2, 0.012, phone ? 28 : 48), { rx: PI / 2, colour: 0xeeebe6 }).add(sheet, new T.CircleGeometry(0.192, phone ? 28 : 48), { z: 0.0085, uv: p.card('plate') })
      p.at(x + 0.055, y, -1.04, 0.08, { ry: PI / 2, rx: -0.2 })
      p.print('card', 0.13, 0.073, { y: 0.0365 })
      p.at(x, y, -1.27, 0.22)
      p.flask(0xe9e4da)
      p.dried('gold', 0.18, 1.15)
      p.at(x + 0.02, y, -1.6, 0.17)
      p.looys(0.62, 0xdccfb8, 5)
      p.at(x + 0.02, y, -1.82, 0.06, { ry: 1 })
      p.krunk('small')
      // Discs of glass on a thread, they catch the light.
      for (let i = 0; i < 9; i++) {
        p.at(x + 0.1, y - 0.1 - i * 0.092, 0.3 + 0.01 * Math.sin(i), 0.03, { ry: PI / 2 + near(0, 0.7) })
        p.add(gloss, new T.CylinderGeometry(0.024 + (i % 3) * 0.007, 0.024 + (i % 3) * 0.007, 0.002, 18), { rx: PI / 2, colour: [0x9cc6cf, 0xc7bcd8, 0xb7d6c8][i % 3] })
      }
      p.at(x + 0.1, y - 0.86, 0.3, 0.7)
      p.add(matte, new T.CylinderGeometry(0.0009, 0.0009, 0.86, 4), { y: 0.43, colour: 0xd8d6d0 })
      // Drums and buckets on the floor below.
      p.at(-3.4, 0, 0.36, 0.62)
      p.drum()
      p.at(-3.42, 0, -0.22, 0.3)
      p.bucket(0.15, 0.3, 0xecebe6, 0x9d9a95, 0xe4e3dd)
      p.at(-3.12, 0, 0.12, 0.2)
      p.bucket(0.12, 0.2, 0xe9e7e0, 0xa39e97)
      p.at(-3.45, 0.32, -0.22, 0.1)
      p.bowl(0.1, 0xcf6f86, gloss)
    },
    // ------------------------------------------------------------ the long table
    () => {
      const { y } = spots.table, x = -1.95
      p.at(x - 0.14, y, -1.02, 0.15, { ry: 1 })
      p.paint()
      p.at(x + 0.24, y, -1.32, 0.15)
      p.dotted()
      p.brushes(few(10), null, 0.75)
      p.at(x - 0.1, y, -1.52, 0.15)
      p.bare('middle', bisque())
      p.rings()
      p.at(x + 0.16, y, -1.78, 0.14)
      p.turntable(0.12, 0.13)
      p.at(x + 0.16, y + 0.13, -1.78, 0.09)
      p.dented(clay.raw, matte)
      p.at(x + 0.36, y, -1.98, 0.05, { ry: 0.5 })
      p.sponge()
      p.at(x - 0.02, y, -2.1, 0.06)
      p.paint(0x8b6fa0)
      p.at(x + 0.33, y, -0.93, 0.05, { ry: 0.4 })
      p.wire()
      for (let i = 0; i < 3; i++) p.at(x - 0.32 + i * 0.03, y, -1.3 - i * 0.05, 0.02, { ry: 1.2 + near(0, 0.3) }), p.tool(i)
      p.at(x + 0.08, y, -0.98, 0.05, { ry: 0.2 })
      p.pin()
      p.at(x - 0.36, y, -2.62, 0.17)
      p.bare('racked', bisque())
      // Grey bottles below, still damp. They stand close together.
      const low = shelves.low
      for (let i = 0; i < few(11); i++) for (let k = 0; k < 3; k++) {
        if (r() < 0.08) continue
        p.at(near(low.x + 0.32 - k * 0.115, 0.006), low.y, near(-2.72 + i * 0.118 * (phone ? 1.6 : 1), 0.006), 0.165)
        p.bottle([0x8d8a87, 0x959290, 0x86837f][(i + k) % 3])
      }
      for (let i = 0; i < few(6); i++) p.at(near(low.x + 0.28 - (i % 2) * 0.17), low.y, -1.24 + (i >> 1) * 0.19, 0.17), p.bare('middle', i % 3 ? clay.raw : clay.dry)
      p.at(low.x + 0.1, low.y, -0.42, 0.2)
      p.bucket(0.13, 0.2, 0xd9d6cd, 0x8f8b86)
      p.at(low.x - 0.22, low.y, -0.5, 0.16)
      p.lump(0.09)
      p.at(low.x - 0.1, 0, -0.45, 0.1)
      p.add(gloss, new T.CylinderGeometry(0.24, 0.19, 0.09, 24), { y: 0.045, colour: 0xb8bcbd })
    },
    // ------------------------------------------------------------ the other table and the wheel
    () => {
      const { y } = spots.writing
      p.at(2.5, y, -1.62, 0.1)
      p.plate(0.13, clay.ivory, gloss, 'toon')
      p.at(2.46, y, -2.1, 0.12)
      p.bowl(0.12, clay.ivory, gloss)
      for (let i = 0; i < 4; i++) p.egg(i)
      p.at(2.12, y, -0.62, 0.16, { ry: 0.35 })
      p.box(0.27, 0.15, 0.27, false)
      p.at(2.12, y + 0.045, -0.62, 0.17, { ry: 0.9 })
      p.teapot()
      p.at(1.82, y, -0.4, 0.07, { ry: 2 })
      p.dented()
      for (let i = 0; i < 2; i++) p.at(2.5, y + i * 0.176, -0.42, 0.17, { ry: 0.05 + i * 0.12 }), p.box(0.25, 0.175, 0.25)
      p.at(2.52, y, -2.36, 0.2)
      p.brushes(few(8), 0xe8c9c4, 0.25)
      p.at(1.8, y, -2.36, 0.06)
      p.jar(0x274a96, 'label2', 1.4)
      p.at(1.9, y, -2.4, 0.06)
      p.jar(0xeeebe4, 'label', 1.4)
      p.at(2.2, y, -2.3, 0.02, { ry: 0.6 })
      p.tool(1)
      // Under it: a crate of boxes and a bag of rags.
      p.at(2.3, 0, -0.95, 0.4, { ry: 0.1 })
      p.box(0.38, 0.3, 0.38)
      p.at(1.96, 0, -1.72, 0.25)
      p.add(matte, new T.SphereGeometry(0.15, 12, 9), { y: 0.11, s: [1, 0.8, 1.1], colour: 0x7aa77c })
      // By the wheel.
      const w = spots.wheel
      p.at(w.x - 0.215, w.y - 0.0845, w.z - 0.265, 0.1)
      p.toolCup()
      p.at(w.x - 0.21, w.y - 0.0845, w.z + 0.265, 0.05, { ry: 0.7 })
      p.sponge(0xe6cf32)
      p.at(0.17, 0.46, -4.66, 0.1)
      p.bowl(0.105, 0xb5b2dc, gloss)
      p.add(gloss, new T.CircleGeometry(0.09, 22), { y: 0.075, rx: -PI / 2, colour: 0xa5a29c })
      p.at(0.3, 0.46, -4.72, 0.05, { ry: 0.5 })
      p.sponge(0xe2c93a)
      p.at(-0.24, 0, -3.42, 0.2)
      p.bucket(0.13, 0.24, 0xe6e4dc, 0x8f8c87)
    },
    // ------------------------------------------------------------ glaze, boxes, the door
    () => {
      // Feet of the furniture on the floor.
      const { long, strong } = shelves
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        p.shade(long.x + a * (long.w / 2 - 0.055), 0, long.z + b * (long.d / 2 - 0.055), 0.05)
        p.shade(strong.x + a * (strong.w / 2 - 0.13), 0, strong.z + b * (strong.d / 2 - 0.2), 0.065)
        p.shade(0.13 + a * 0.215, 0, spots.wheel.z + b * 0.275, 0.032)
        p.shade(3.2 + a * 0.26, 0, 1.32 + b * 0.68, 0.04)
      }
      p.shade(long.x, 0, long.z, long.w * 0.62, long.d * 0.52, 0.42)
      p.shade(strong.x, 0, strong.z, strong.w * 0.6, strong.d * 0.52, 0.42)
      p.shade(3.2, 0, 1.32, 0.36, 0.8, 0.6)
      p.shade(3.42, 0, 3.2, 0.3, 0.7, 0.8)
      for (const { x, z } of shelves.racks) p.shade(x, 0, z, 0.27, 0.38, 0.8)
      p.shade(shelves.nook.x, 0, shelves.nook.z, 0.46, 0.27, 0.8)
      p.shade(0.45, 0, -5.16, 2.9, 0.06, 0.8)
      for (const [x, z] of shelves.chairs) p.shade(x, 0, z, 0.24, 0.24, 0.4)
      p.shade(2.05, 0, -4.15, 0.42, 0.46, 0.3)
      p.shade(spots.kiln.x, 0, spots.kiln.z, 0.38, 0.38, 1)
      const g = shelves.glaze, { y } = shelves.bench
      p.at(g.x, y, g.z, g.y + 0.05 - y)
      p.vat(g.radius, g.y + 0.05 - y, g.y - y)
      p.at(3.3, y, 1.46, 0.26)
      p.bucket(0.135, 0.27, 0xe6e4dd, 0, 0x5f86a8)
      p.at(3.28, y, 1.8, 0.24)
      p.bucket(0.125, 0.24, 0xe9e7e1, 0, 0xe3e2dc)
      p.at(3.05, y, 1.86, 0.1)
      p.bowl(0.075, 0xc9d2d8, gloss)
      p.at(3.28, y + 0.29, 1.46, 0.05, { ry: 0.7 })
      p.sponge(0xc9b24a)
      // A sieve and a whisk hang over it.
      p.at(3.685, 1.42, 1.35, 0.2, { ry: -PI / 2 })
      p.add(steel, new T.TorusGeometry(0.085, 0.006, 6, 22), { z: 0.02, colour: 0xc4c6c6 }).add(matte, new T.CircleGeometry(0.083, 20), { z: 0.017, colour: 0x9fa3a3 }).add(p.on.pine, new T.CylinderGeometry(0.008, 0.008, 0.14, 8), { y: 0.155, z: 0.02, colour: 0xcaa066 })
      p.at(3.69, 1.36, 1.72, 0.2, { ry: -PI / 2 })
      p.add(p.on.pine, new T.CylinderGeometry(0.009, 0.007, 0.26, 8), { z: 0.016, colour: 0xb98a52 }).add(steel, new T.SphereGeometry(0.04, 10, 8), { y: -0.17, z: 0.03, s: [1, 1.3, 0.5], colour: 0xb9bcbc })
      // The chest with boxes that wait for somebody.
      const c = shelves.chest
      for (const [z, w, h, up] of [[2.82, 0.3, 0.2, 0], [2.82, 0.26, 0.16, 0.203], [3.2, 0.34, 0.24, 0]]) p.at(c.x, c.y + up, z, h, { ry: near(0, 0.08) }), p.box(w, h, w)
      p.at(c.x, c.y + 0.145, 3.62, 0.3, { ry: -PI / 2 + 0.2 })
      p.bag(0.27, 0.27)
      for (const z of [2.86, 3.24, 3.6]) p.at(3.42, 0.114, z, 0.25, { ry: near(0, 0.05) }), p.box(0.32, 0.26, 0.32)
      // Cardboard and fresh clay by the back wall.
      for (const [x, z, y0, w, h, turn] of [[0.32, 5.5, 0, 0.5, 0.36, 0.05], [0.34, 5.52, 0.363, 0.42, 0.28, -0.1]]) {
        p.at(x, y0, z, h, { ry: turn })
        p.add(matte, new T.BoxGeometry(w, h, w * 0.8), { y: h / 2, colour: 0xc09a70 }).add(matte, new T.BoxGeometry(0.05, 0.002, w * 0.802), { y: h + 0.002, colour: 0xd9bf98 })
      }
      for (const [x, y, z, turn] of [[0.84, 0, 5.53, PI], [0.85, 0.144, 5.52, PI + 0.08], [0.83, 0.288, 5.54, PI - 0.06], [0.84, 0, 5.28, PI + 0.12]]) p.at(x, y, z, 0.14, { ry: turn }), p.sack()
      // Drawings and lists on a board of cork.
      p.at(0.6, 1.5, z1 - 0.012, 0.6, { ry: PI })
      p.add(matte, new T.BoxGeometry(0.96, 0.64, 0.012), { colour: 0xc49a6c })
      for (const q of [-1, 1]) p.add(p.on.pine, new T.BoxGeometry(1, 0.026, 0.022), { y: q * 0.33, colour: 0xe2c79c }).add(p.on.pine, new T.BoxGeometry(0.026, 0.64, 0.022), { x: q * 0.487, colour: 0xe2c79c })
      for (const [name, x, y, w, h, turn] of [['sketch', -0.33, 0.06, 0.2, 0.267, 0.03], ['sketch2', -0.09, 0.02, 0.2, 0.26, -0.04], ['card', 0.13, 0.17, 0.16, 0.09, 0.05], ['toon', 0.35, 0.13, 0.17, 0.17, -0.03], ['photo3', 0.1, -0.04, 0.08, 0.1, -0.06], ['photo9', 0.21, -0.07, 0.08, 0.1, 0.04], ['photo14', 0.34, -0.12, 0.08, 0.1, 0.09], ['photo20', 0.09, -0.2, 0.08, 0.1, 0.05]]) p.print(name, w, h, { x, y, z: 0.0075, rz: turn }).add(gloss, new T.SphereGeometry(0.006, 8, 6), { x, y: y + h * 0.42, z: 0.011, colour: [0xc13a2a, 0x274a96, 0xe0b23c][(x * 100) & 1] })
      // Every glaze on a small tile first: how it comes out of the fire.
      p.at(3.688, 1.62, 0.2, 0.5, { ry: -PI / 2 })
      p.add(p.on.pine, new T.BoxGeometry(0.62, 0.5, 0.018), { colour: 0xe6d3b2 })
      const tones = [0xf3efe6, 0xe9dcc4, 0xcfd9dc, 0xa9bfcb, 0x7f9fbe, 0x4a6fa8, 0x274a96, 0x1c2c5a, 0xd9c7a0, 0xb99a6a, 0xa9b89a, 0x6f8a72, 0x44604f, 0xd9a99a, 0xb8604a, 0x8a3428, 0x5f4a40, 0x2b2a2c, 0xe3e3df, 0xc9ccd3]
      tones.forEach((colour, i) => p.add(gloss, new T.BoxGeometry(0.075, 0.075, 0.008), { x: -0.23 + (i % 5) * 0.115, y: 0.165 - ((i / 5) | 0) * 0.112, z: 0.014, rz: near(0, 0.05), colour }))
      // Two drawings in frames over the shelf by the door.
      for (const [name, z, y, w, h] of [['toon', 2.78, 2.08, 0.3, 0.3], ['sketch', 3.42, 2.12, 0.27, 0.36]]) {
        p.at(3.684, y, z, 0.4, { ry: -PI / 2, rz: near(0, 0.008) })
        p.add(p.on.pine, new T.BoxGeometry(w + 0.16, h + 0.16, 0.018), { colour: 0xd9b98a }).add(matte, new T.BoxGeometry(w + 0.125, h + 0.125, 0.004), { z: 0.0085, colour: 0xf4f1ea })
        p.print(name, w, h, { z: 0.0125 })
      }
      p.at(3.56, 1.4, 4.17, 0.12)
      p.pipe(clay.ivory, 0.08, 0.026)
      p.dried('green', 0.05, 0.45)
    },
  ]
}
