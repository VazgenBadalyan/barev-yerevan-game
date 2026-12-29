// Turns a rounded shape that is written as a distance into a mesh, for bronze
// figures that would look like stacked balls when made of spheres.
const { min, max, abs, hypot, sqrt } = Math
// Joins two shapes with a soft seam of the width k.
export const soft = (a, b, k) => {
  const h = max(k - abs(a - b), 0) / k
  return min(a, b) - h * h * k * 0.25
}
// Cuts b out of a.
export const carve = (a, b, k = 0.02) => -soft(-a, b, k)
export const egg = (x, y, z, cx, cy, cz, rx, ry, rz) => {
  const u = x - cx,
    v = y - cy,
    w = z - cz,
    k = hypot(u / rx, v / ry, w / rz),
    q = hypot(u / (rx * rx), v / (ry * ry), w / (rz * rz))
  return q < 1e-6 ? -min(rx, ry, rz) : (k * (k - 1)) / q
}
// A limb from a to b with two thicknesses.
export const limb = (x, y, z, a, b, ra, rb) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    u = x - a[0],
    v = y - a[1],
    w = z - a[2]
  const t = max(0, min(1, (u * dx + v * dy + w * dz) / (dx * dx + dy * dy + dz * dz)))
  return hypot(u - dx * t, v - dy * t, w - dz * t) - ra - (rb - ra) * t
}
export const slab = (x, y, z, cx, cy, cz, hx, hy, hz, r) => {
  const u = abs(x - cx) - hx + r,
    v = abs(y - cy) - hy + r,
    w = abs(z - cz) - hz + r
  return hypot(max(u, 0), max(v, 0), max(w, 0)) + min(max(u, v, w), 0) - r
}
// A trunk given by its widths from the bottom to the top: [y, from x, to x, middle z, half depth].
export const trunk = (rows) => (x, y, z) => {
  let i = 1
  while (i < rows.length - 1 && y > rows[i][0]) i++
  const a = rows[i - 1],
    b = rows[i]
  let t = max(0, min(1, (y - a[0]) / (b[0] - a[0])))
  t = t * t * (3 - 2 * t)
  const l = a[1] + (b[1] - a[1]) * t,
    r = a[2] + (b[2] - a[2]) * t,
    c = a[3] + (b[3] - a[3]) * t,
    d = a[4] + (b[4] - a[4]) * t,
    w = (r - l) / 2,
    u = (x - (l + r) / 2) / w,
    v = (z - c) / d
  // Between an ellipse and a box, as shoulders are.
  const side = (sqrt(sqrt(u * u * u * u + v * v * v * v + u * u * v * v)) - 1) * min(w, d)
  const end = max(rows[0][0] - y, y - rows.at(-1)[0])
  return max(side, end)
}

// One corner per cell that the surface runs through (surface nets).
// The visitor can arrive directly. On a drive, yield between slices so
// sampling and lighting a detailed figure can share the frame budget.
export function finish(work) {
  let part
  do part = work.next()
  while (!part.done)
  return part.value
}
export function net(...args) {
  return finish(netSteps(...args))
}
export function* netSteps(f, [x0, y0, z0], [x1, y1, z1], step) {
  const nx = Math.ceil((x1 - x0) / step) + 1,
    ny = Math.ceil((y1 - y0) / step) + 1,
    nz = Math.ceil((z1 - z0) / step) + 1,
    v = new Float32Array(nx * ny * nz).fill(9),
    at = (i, j, k) => i + nx * (j + ny * k)
  // Look at blocks of five cells first: far from the surface there is nothing to do.
  const n = 5,
    reach = step * n * 0.87 + step * 1.8
  for (let k = 0; k < nz; k += n)
    for (let j = 0; j < ny; j += n)
      for (let i = 0; i < nx; i += n) {
        if (!i) yield
        const h = ((n - 1) * step) / 2
        const d = f(x0 + i * step + h, y0 + j * step + h, z0 + k * step + h)
        const near = abs(d) < reach
        for (let c = k; c < min(nz, k + n); c++)
          for (let b = j; b < min(ny, j + n); b++)
            for (let a = i; a < min(nx, i + n); a++)
              v[at(a, b, c)] = near ? f(x0 + a * step, y0 + b * step, z0 + c * step) : d
      }
  const cell = new Int32Array(nx * ny * nz).fill(-1),
    pos = [],
    index = []
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        if (!i && !j) yield
        let sx = 0, sy = 0, sz = 0, m = 0
        const cut = (a, b, da, db) => {
          const p = v[at(i + a[0], j + a[1], k + a[2])],
            q = v[at(i + b[0], j + b[1], k + b[2])]
          if (p < 0 === q < 0) return
          const t = p / (p - q)
          sx += a[0] + (b[0] - a[0]) * t
          sy += a[1] + (b[1] - a[1]) * t
          sz += a[2] + (b[2] - a[2]) * t
          m++
        }
        const first = v[at(i, j, k)] < 0
        let mixed = false
        for (let q = 1; q < 8 && !mixed; q++) mixed = v[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))] < 0 !== first
        if (!mixed) continue
        for (const [a, b] of edges) cut(a, b)
        cell[at(i, j, k)] = pos.length / 3
        pos.push(x0 + (i + sx / m) * step, y0 + (j + sy / m) * step, z0 + (k + sz / m) * step)
      }
  const quad = (a, b, c, d, turn) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return
    if (turn) index.push(a, c, b, a, d, c)
    else index.push(a, b, c, a, c, d)
  }
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        if (i === 1 && j === 1) yield
        const p = v[at(i, j, k)] < 0
        if (p !== v[at(i + 1, j, k)] < 0) quad(cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j, k)], cell[at(i, j - 1, k)], !p)
        if (p !== v[at(i, j + 1, k)] < 0) quad(cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k)], cell[at(i, j, k - 1)], !p)
        if (p !== v[at(i, j, k + 1)] < 0) quad(cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i, j, k)], cell[at(i - 1, j, k)], !p)
      }
  return { pos, index }
}
const edges = []
for (let a = 0; a < 8; a++)
  for (const bit of [1, 2, 4])
    if (!(a & bit)) edges.push([a, a | bit].map((c) => [c & 1, (c >> 1) & 1, c >> 2]))

// Normals from the shape itself, and how open the sky is above each corner.
export function shade(...args) {
  return finish(shadeSteps(...args))
}
export function* shadeSteps(f, pos, reach = 0.55) {
  const normal = [],
    open = [],
    e = 0.03
  for (let i = 0; i < pos.length; i += 3) {
    if (i % 192 === 0) yield
    const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]]
    let a = f(x + e, y, z) - f(x - e, y, z),
      b = f(x, y + e, z) - f(x, y - e, z),
      c = f(x, y, z + e) - f(x, y, z - e)
    const l = hypot(a, b, c) || 1
    a /= l; b /= l; c /= l
    normal.push(a, b, c)
    const d = f(x + a * reach, y + b * reach, z + c * reach)
    open.push(max(0, min(1, d / reach)))
  }
  return { normal, open }
}
