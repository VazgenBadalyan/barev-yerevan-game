// Stones cut by hand for the houses of Republic Square: blocks, bands that may
// climb, rings of arches and slender columns. "f" is a front of stonework.js.
// Everything is a flat face of the wall itself, no box and no extra material.
const PI = Math.PI
export const shadow = 0x5b5349
// "wall" is the kind of masonry: 1 for the pale stone, 0 for the pink tuff.
export function mason(f, { stone = 0xd5cdbd, light = 0xe6decd, dark = 0xa39a8a, teeth = light, wall = 1, capital = 2 } = {}) {
  const quad = (p, tint = stone, kind = 1, uv = null, shade = 1) => f.quad(p, kind === 1 ? wall : kind, tint, uv, shade)
  // Front, top, underside and the two ends.
  function block(l, r, lo, hi, back, z, tint = light) {
    quad([[l, lo, z], [r, lo, z], [r, hi, z], [l, hi, z]], tint)
    quad([[l, hi, z], [r, hi, z], [r, hi, back], [l, hi, back]], tint)
    quad([[l, lo, back], [r, lo, back], [r, lo, z], [l, lo, z]], shadow)
    quad([[l, lo, back], [l, lo, z], [l, hi, z], [l, hi, back]], tint, 1, null, 0.8)
    quad([[r, lo, z], [r, lo, back], [r, hi, back], [r, hi, z]], tint, 1, null, 0.8)
  }
  // The same along a line of [x, height]. "size" is the length of one piece of a carved band.
  function run(line, lo, hi, back, z, tint, kind = 1, size = 0) {
    let way = 0
    for (let i = 0; i + 1 < line.length; i++) {
      const [l, a] = line[i], [r, c] = line[i + 1], next = way + Math.hypot(r - l, c - a)
      const u = [way / (size || 1), next / (size || 1)]
      quad(
        [[l, a + lo, z], [r, c + lo, z], [r, c + hi, z], [l, a + hi, z]],
        tint, kind, size ? [[u[0], 0.01], [u[1], 0.01], [u[1], 0.99], [u[0], 0.99]] : null,
      )
      quad([[l, a + hi, z], [r, c + hi, z], [r, c + hi, back], [l, a + hi, back]], tint)
      quad([[l, a + lo, back], [r, c + lo, back], [r, c + lo, z], [l, a + lo, z]], shadow)
      way = next
    }
    const [[l, a], [r, c]] = [line[0], line.at(-1)]
    quad([[l, a + lo, back], [l, a + lo, z], [l, a + hi, z], [l, a + hi, back]], tint, 1, null, 0.8)
    quad([[r, c + lo, z], [r, c + lo, back], [r, c + hi, back], [r, c + hi, z]], tint, 1, null, 0.8)
  }
  const turn = (n, i) => (PI * i) / n
  // Half a ring between two radii, flat, or turned inwards when both are the same.
  function ring(x, y, r, R, z, Z, tint, { shade = 1, kind = 1, n = 14 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = turn(n, i), c = turn(n, i + 1)
      const at = (t, q, d) => [x + q * Math.cos(t), y + q * Math.sin(t), d]
      const u = [(a * R) / 1.1, (c * R) / 1.1]
      quad([at(c, r, z), at(a, r, z), at(a, R, Z), at(c, R, Z)], tint, kind, kind === 1 ? null : [[u[1], 0.02], [u[0], 0.02], [u[0], 0.98], [u[1], 0.98]], shade)
    }
  }
  // The wall above an arch, up to a level or to a line that depends on x.
  function spandrel(x, y, r, z, top, { n = 14, tint = stone, kind = 1 } = {}) {
    const high = typeof top === 'function' ? top : () => top
    for (let i = 0; i < n; i++) {
      const [a, c] = [turn(n, i), turn(n, i + 1)].map((t) => [x + r * Math.cos(t), y + r * Math.sin(t)])
      quad([[c[0], c[1], z], [a[0], a[1], z], [a[0], high(a[0]), z], [c[0], high(c[0]), z]], tint, kind)
    }
  }
  // Half a disc, for the top of a window or the back of a recess.
  function fan(x, y, r, z, tint, { kind = 21, n = 10, shade = 1 } = {}) {
    for (let i = 0; i < n; i++) {
      const [a, c] = [turn(n, i), turn(n, i + 1)].map((t) => [x + r * Math.cos(t), y + r * Math.sin(t), z])
      quad([[x, y, z], [x, y, z], a, c], tint, kind, null, shade)
    }
  }
  // Half a round column, its capital opens towards the block above it.
  function shaft(x, z, r, foot, head, { sides = 4, cap = 0.36, wide = 1.45 } = {}) {
    const mid = head - cap
    for (let i = 0; i < sides; i++) {
      const [p, q] = [i + 1, i].map((k) => turn(sides, k)).map((t) => [x + r * Math.cos(t), z + r * Math.sin(t)])
      const tone = i === 0 || i === sides - 1 ? 0xc5bcab : light
      quad([[p[0], foot, p[1]], [q[0], foot, q[1]], [q[0], mid, q[1]], [p[0], mid, p[1]]], tone)
      const out = ([u, v]) => [x + (u - x) * wide, head, z + (v - z) * wide]
      quad([[p[0], mid, p[1]], [q[0], mid, q[1]], out(q), out(p)], light, capital, capital === 1 ? null : [[0, 0], [0.5, 0], [0.5, 1], [0, 1]])
    }
  }
  return { quad, block, run, ring, spandrel, fan, shaft, stone, light, dark, teeth }
}
