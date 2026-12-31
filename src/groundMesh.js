// The pilot's southern streets used one plane at the local datum. An outer
// district can now sit well below it. Check every 12 m survey post,
// including the last shared row and column, before taking that shortcut.
// A tile is 144 m wide and its origin is on the same grid as the survey.
export function streetCuts(x,z,size,height) {
  for (let v=z;v<=z+size;v+=12)
    for (let u=x;u<=x+size;u+=12)
      if (height(u,v)!==0) return 48
  return 1
}

// The ground of a tile as it is drawn: a net of triangles, not the smooth hill
// of elevation(). Flat things on a street are cut along these triangles, so
// that they lie on the asphalt everywhere and never sink in or float.

// "position" and "normal" belong to a PlaneGeometry of cuts x cuts pieces
// whose corner is at 0, 0. u runs east and v south, in metres.
export function groundNet(geometry, size, cuts) {
  const position = geometry.attributes.position.array,
    normal = geometry.attributes.normal.array
  const step = size / cuts,
    row = cuts + 1
  let low = Infinity,
    high = -Infinity
  for (let i = 2; i < position.length; i += 3) {
    low = Math.min(low, position[i])
    high = Math.max(high, position[i])
  }
  const flat = high - low < 0.0005
  function height(u, v) {
    if (flat) return low
    const i = Math.min(cuts - 1, Math.max(0, Math.floor(u / step))),
      j = Math.min(cuts - 1, Math.max(0, Math.floor(v / step)))
    const a = u / step - i,
      b = v / step - j,
      n = (j * row + i) * 3 + 2
    const east = position[n + 3],
      south = position[n + row * 3]
    if (a + b <= 1) {
      const p = position[n]
      return p + a * (east - p) + b * (south - p)
    }
    const p = position[n + row * 3 + 3]
    return p + (1 - a) * (south - p) + (1 - b) * (east - p)
  }
  // The same light as on the ground around it.
  function light(u, v, out, at) {
    if (flat) {
      out[at] = out[at + 1] = 0
      out[at + 2] = 1
      return
    }
    const n = (Math.min(cuts, Math.max(0, Math.round(v / step))) * row + Math.min(cuts, Math.max(0, Math.round(u / step)))) * 3
    out[at] = normal[n]
    out[at + 1] = normal[n + 1]
    out[at + 2] = normal[n + 2]
  }
  return { size, step, cuts, flat, low, high, height, light }
}

// Cuts a polygon at a * x + b * z = k. A corner is [u, v, ...more numbers],
// the other numbers change evenly along an edge. Answers [below, above].
function cut(poly, a, b, k) {
  const below = [],
    above = []
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i],
      q = poly[(i + 1) % poly.length]
    const f = a * p[0] + b * p[1] - k,
      g = a * q[0] + b * q[1] - k
    if (f <= 0) below.push(p)
    if (f >= 0) above.push(p)
    if ((f < 0 && g > 0) || (f > 0 && g < 0)) {
      const t = f / (f - g)
      const m = p.map((x, n) => x + (q[n] - x) * t)
      below.push(m)
      above.push(m)
    }
  }
  return [below, above]
}
function slices(poly, a, b, step, use) {
  let lo = Infinity,
    hi = -Infinity
  for (const p of poly) {
    const d = a * p[0] + b * p[1]
    lo = Math.min(lo, d)
    hi = Math.max(hi, d)
  }
  let rest = poly
  for (let k = Math.floor(lo / step + 1e-7) + 1; k * step < hi - 1e-6; k++) {
    const [below, above] = cut(rest, a, b, k * step)
    if (below.length > 2) use(below)
    rest = above
    if (rest.length < 3) return
  }
  use(rest)
}
// Hands over the pieces of a polygon inside the tile, one per triangle.
export function drape(net, poly, use) {
  const { size, step, flat } = net
  let inside = poly
  if (poly.some((p) => p[0] < 0 || p[0] > size || p[1] < 0 || p[1] > size)) {
    inside = cut(inside, 1, 0, 0)[1]
    if (inside.length > 2) inside = cut(inside, 1, 0, size)[0]
    if (inside.length > 2) inside = cut(inside, 0, 1, 0)[1]
    if (inside.length > 2) inside = cut(inside, 0, 1, size)[0]
    if (inside.length < 3) return
  }
  if (flat) return use(inside)
  slices(inside, 1, 0, step, (a) => slices(a, 0, 1, step, (b) => slices(b, 1, 1, step, use)))
}
// Places along a straight line where it passes from one triangle to the next.
export function crossings(net, u, v, du, dv, length) {
  const at = [0, length]
  if (net.flat) return at
  for (const [a, b] of [[1, 0], [0, 1], [1, 1]]) {
    const start = a * u + b * v,
      slope = a * du + b * dv
    if (Math.abs(slope) < 1e-5) continue
    const lo = Math.min(start, start + slope * length),
      hi = Math.max(start, start + slope * length)
    for (let k = Math.floor(lo / net.step) + 1; k * net.step < hi; k++) at.push((k * net.step - start) / slope)
  }
  return at.sort((p, q) => p - q)
}
