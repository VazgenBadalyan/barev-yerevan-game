import { narrow } from './panelIndex.js'

// The small pieces that frontDress.js adds to a wall (sills, reveals, mouldings, rails)
// were boxes once, and streetDetail.js left the boxes away in the distance. As a part
// of the wall mesh they would be drawn for a whole block of houses, 250 m away. So
// they get an index of their own for every quarter of a block. The corners stay in
// the buffers of the wall, and nothing has to be written again.
const span = 72
// How far the middle and the small pieces are seen, in metres, the same as for boxes.
const reach = [141, 76]

// 0 is a piece of the wall itself and drawn at any distance. 1 is drawn with the glazing
// bars, 2 and 3 only close by. For the squares of the two sides of a quad.
export function tierOf(a, b) {
  const long = a > b ? a : b,
    broad = a > b ? b : a
  return long > 16 || broad > 0.26 ? 1 : broad > 0.029 || long > 6.8 ? 2 : 3
}
function write(list, k, n) {
  list[k] = n
  list[k + 1] = n + 1
  list[k + 2] = n + 2
  list[k + 3] = n
  list[k + 4] = n + 2
  list[k + 5] = n + 3
}

// The index of a wall with such pieces, in the order of panelIndex.js: first what is
// drawn at any distance, after "coarse" the narrow strips and the large pieces. And one
// index for every quarter of a block with the middle pieces first and then the small ones.
let picked = new Uint32Array(8192),
  whose = new Uint16Array(8192)
export function sortOut({ pos, ids, tier, count }) {
  const quads = count / 4
  if (picked.length < quads) {
    picked = new Uint32Array(quads * 2)
    whose = new Uint16Array(quads * 2)
  }
  let fine = 0
  for (let q = 0; q < quads; q++) if (tier[q] > 1) fine++
  const Numbers = count < 65536 ? Uint16Array : Uint32Array,
    index = new Numbers((quads - fine) * 6),
    cells = []
  let start = 0,
    end = index.length,
    many = 0,
    u = NaN,
    v = NaN,
    cell = null
  for (let q = 0; q < quads; q++) {
    const n = q * 4,
      t = tier[q],
      i = n * 3
    if (t < 2) {
      if (t === 1 || (ids[n] === 21 && narrow(pos, i))) write(index, (end -= 6), n)
      else {
        write(index, start, n)
        start += 6
      }
      continue
    }
    const x = Math.floor(pos[i] / span),
      z = Math.floor(pos[i + 2] / span)
    if (x !== u || z !== v) {
      u = x
      v = z
      cell = cells.find((c) => c.x === x && c.z === z)
      if (!cell) cells.push((cell = { x, z, n: cells.length, middle: 0, small: 0, low: [Infinity, Infinity, Infinity], high: [-Infinity, -Infinity, -Infinity] }))
    }
    if (t === 2) cell.middle++
    else cell.small++
    picked[many] = q
    whose[many++] = cell.n
    const { low, high } = cell
    // What stands upright reaches from its first corner to the third.
    for (let j = i, step = pos[i + 1] === pos[i + 7] ? 3 : 6; j < i + 12; j += step) {
      const a = pos[j],
        b = pos[j + 1],
        c = pos[j + 2]
      if (a < low[0]) low[0] = a
      if (a > high[0]) high[0] = a
      if (b < low[1]) low[1] = b
      if (b > high[1]) high[1] = b
      if (c < low[2]) low[2] = c
      if (c > high[2]) high[2] = c
    }
  }
  for (const c of cells) {
    c.ends = [c.middle * 6, (c.middle + c.small) * 6]
    c.list = new Numbers(c.ends[1])
    c.small = c.ends[0]
    c.middle = 0
  }
  for (let j = 0; j < many; j++) {
    const q = picked[j],
      c = cells[whose[j]]
    if (tier[q] === 2) {
      write(c.list, c.middle, q * 4)
      c.middle += 6
    } else {
      write(c.list, c.small, q * 4)
      c.small += 6
    }
  }
  return { index, coarse: start, cells }
}

// So many corners of a cell are drawn for somebody at x, z.
export function detail({ low, high, ends }, x, z, smooth = false) {
  const dx = Math.max(low[0] - x, 0, x - high[0]),
    dz = Math.max(low[2] - z, 0, z - high[2]),
    d = (dx * dx + dz * dz) * (smooth ? 1.8 : 1)
  return d < reach[1] ** 2 ? ends[1] : d < reach[0] ** 2 ? ends[0] : 0
}
