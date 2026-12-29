// Small shapes for the place at the Saryan steps. All of them go into the one
// mesh of a Stone, so that a hundred rails cost no draw call of their own.
export const steel = 0x47525e,
  honed = 0x8a8d91,
  coping = 0x70747a

const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
// Texture coordinates in metres, as the walls count them.
function lay(f, points, kind, color, shade = 1) {
  const [p, q, , s] = points,
    u = span(p, q) / 6.9,
    v = span(p, s) / 6.1,
    x = ((p[0] + p[2]) / 6.9) % 1,
    y = p[1] / 6.1
  f.quad(points, kind, color, [[x, y], [x + u, y], [x + u, y + v], [x, y + v]], shade)
}
export { lay }
// A box between two corners. sides: which faces are drawn (front, right, back, left, top, under).
export function block(f, x0, x1, y0, y1, z0, z1, color, kind = 47, sides = 'frblt') {
  if (y1 <= y0) return
  if (sides.includes('f')) lay(f, [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], kind, color)
  if (sides.includes('r')) lay(f, [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], kind, color)
  if (sides.includes('b')) lay(f, [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], kind, color)
  if (sides.includes('l')) lay(f, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], kind, color)
  if (sides.includes('t')) lay(f, [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], kind, color)
  if (sides.includes('u')) lay(f, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], kind, color, 0.7)
}
// A square bar from one point to another, w wide and h high.
export function beam(f, a, b, w, h, color, kind = 21) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d),
    flat = Math.hypot(d[0], d[2])
  const side = flat < 1e-4 ? [w / 2, 0, 0] : [(-d[2] / flat) * (w / 2), 0, (d[0] / flat) * (w / 2)]
  const up = flat < 1e-4 ? [0, 0, h / 2] : [(-d[1] * d[0]) / flat / l, flat / l, (-d[1] * d[2]) / flat / l].map((v) => (v * h) / 2)
  const at = (p, i, j) => [0, 1, 2].map((k) => p[k] + side[k] * i + up[k] * j)
  const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  for (let k = 0; k < 4; k++) {
    const p = ring[k],
      q = ring[(k + 1) % 4]
    f.quad([at(a, ...q), at(a, ...p), at(b, ...p), at(b, ...q)], kind, color)
  }
  f.quad(ring.map((p) => at(a, ...p)), kind, color)
  f.quad([...ring].reverse().map((p) => at(b, ...p)), kind, color)
}
// A flat piece of ground, given as four corners of (x, z) and a height for each.
export function floor(f, x0, x1, z0, z1, height, color, kind = 47) {
  lay(f, [[x0, height(x0, z1), z1], [x1, height(x1, z1), z1], [x1, height(x1, z0), z0], [x0, height(x0, z0), z0]], kind, color)
}
// The same by its middle and size, in the order of Stone.box, but inside the mesh.
export function crate(f, color, x, y, z, w, h, d) {
  block(f, x - w / 2, x + w / 2, y - h / 2, y + h / 2, z - d / 2, z + d / 2, color, 21, 'frbltu')
}
