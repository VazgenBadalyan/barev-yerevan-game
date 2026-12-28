// Two surfaces of different colour in one plane of a wall fight for every pixel and
// flicker when one walks. From fifty metres the depth of the picture cannot tell two
// millimetres from nothing, from ninety not even eight. The hand made fronts are full
// of such pairs: a shop board on a base, a frame on a panel. This runs once over a
// wall that is ready and draws what lies in front a little nearer to the street.
const gap = 0.009,
  most = 0.03,
  cell = 2.5
// Kept from wall to wall. The numbers of one piece stand together: its left and right
// edge, its lower and upper one, how far it stood out and how far it does now.
let room = 0,
  P,
  order
const cells = []
export function apart(f, from) {
  const writer = f.b.writer,
    { pos, ids, colors, count } = writer,
    { X, cos, sin } = f,
    zero = f.Z,
    n = (count - from) >> 2
  writer.apart = count
  if (n < 2) return 0
  if (room < n) {
    room = n * 2
    P = new Float64Array(room * 6)
    order = new Float64Array(room)
  }
  let size = 0,
    left = Infinity
  for (let q = 0, i = from * 3; q < n; q++, i += 12) {
    const y = pos[i + 1],
      up = pos[i + 7]
    // Upright, with two level edges, and not turned out of the wall.
    if (y - pos[i + 4] > 0.001 || pos[i + 4] - y > 0.001 || up - pos[i + 10] > 0.001 || pos[i + 10] - up > 0.001 || (up - y < 0.03 && y - up < 0.03)) continue
    const ax = pos[i] - X,
      az = pos[i + 2] - zero,
      bx = pos[i + 3] - X,
      bz = pos[i + 5] - zero,
      z = ax * sin + az * cos,
      z1 = bx * sin + bz * cos
    if (z - z1 > 0.002 || z1 - z > 0.002) continue
    const u = ax * cos - az * sin,
      v = bx * cos - bz * sin
    if (v - u < 0.03 && u - v < 0.03) continue
    const z2 = (pos[i + 6] - X) * sin + (pos[i + 8] - zero) * cos
    if (z - z2 > 0.002 || z2 - z > 0.002) continue
    const k = q * 6
    P[k] = u < v ? u : v
    P[k + 1] = u < v ? v : u
    P[k + 2] = y < up ? y : up
    P[k + 3] = y < up ? up : y
    P[k + 4] = P[k + 5] = z
    if (P[k] < left) left = P[k]
    // From the wall to the street, and what was drawn later in front of what was there.
    order[size++] = Math.round((z + 50) * 1e4) * 1048576 + q
  }
  order.subarray(0, size).sort()
  let moved = 0
  for (let c = 0; c < cells.length; c++) cells[c].length = 0
  for (let s = 0; s < size; s++) {
    const q = order[s] % 1048576,
      k = q * 6,
      l = P[k] + 0.03,
      r = P[k + 1] - 0.03,
      a = P[k + 2] + 0.03,
      b = P[k + 3] - 0.03,
      was = P[k + 4],
      two = Math.floor((P[k + 1] - left) / cell),
      n = from + q * 4
    let z = was
    for (let c = Math.floor((P[k] - left) / cell); c <= two; c++) {
      while (cells.length <= c) cells.push([])
      const column = cells[c]
      for (let j = column.length - 1; j >= 0; j--) {
        const o = column[j]
        if (P[o + 4] < was - gap - most) break
        if (P[o + 5] + gap <= z || P[o] >= r || P[o + 1] <= l || P[o + 2] >= b || P[o + 3] <= a) continue
        const m = from + (o / 6) * 4,
          g = m * 3,
          h = n * 3
        if (Math.floor(ids[m]) === Math.floor(ids[n]) && Math.abs(colors[g] - colors[h]) + Math.abs(colors[g + 1] - colors[h + 1]) + Math.abs(colors[g + 2] - colors[h + 2]) < 0.03) continue
        z = P[o + 5] + gap
      }
      column.push(k)
    }
    const by = Math.min(most, z - was)
    if (by < 0.0005) continue
    P[k + 5] = was + by
    for (let j = n * 3; j < n * 3 + 12; j += 3) {
      pos[j] += by * sin
      pos[j + 2] += by * cos
    }
    moved++
  }
  return moved
}
