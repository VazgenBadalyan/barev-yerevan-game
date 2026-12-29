// Temporary space used while one streamed tile is being built. Positions
// stay double precision until panelIndex has classified the narrow strips.
// The final geometry always owns its arrays, even if the tile is evicted.
export class PanelWriter {
  constructor(capacity = 4096) {
    this.count = 0
    this.tiers = false
    this.grow(capacity)
  }
  grow(capacity) {
    this.capacity = capacity
    for (const [name, stride] of [
      ['pos', 3],
      ['colors', 3],
      ['tex', 2],
      ['ids', 1],
    ]) {
      const array = name === 'pos' ? new Float64Array(stride * capacity) : new Float32Array(stride * capacity)
      if (this[name]) array.set(this[name])
      this[name] = array
    }
    // One number for four corners, see frontCells.js.
    const tier = new Uint8Array(capacity / 4)
    if (this.tier) tier.set(this.tier)
    this.tier = tier
  }
  vertex(frame, x, y, z, kind, color, shade, u, v) {
    if (this.count === this.capacity) this.grow(this.capacity * 2)
    const n = this.count++,
      i = n * 3
    this.pos[i] = frame.X + x * frame.cos + z * frame.sin
    this.pos[i + 1] = y
    this.pos[i + 2] = frame.Z - x * frame.sin + z * frame.cos
    this.colors[i] = color.r * shade
    this.colors[i + 1] = color.g * shade
    this.colors[i + 2] = color.b * shade
    this.ids[n] = kind
    this.tex[n * 2] = u ?? (x + z + frame.x * 0.74 + frame.z * 0.34) / 6.9
    this.tex[n * 2 + 1] = v ?? y / 6.1
  }
  // Upright and as flat as the wall: only two places on the map, two heights. The
  // caller adds which part of the picture it shows. Answers with the first corner.
  upright(frame, l, r, lo, hi, z, kind, color, shade) {
    while (this.count + 4 > this.capacity) this.grow(this.capacity * 2)
    const n = this.count,
      { pos, colors, ids } = this,
      { cos, sin } = frame
    this.count += 4
    const x0 = frame.X + l * cos + z * sin,
      z0 = frame.Z - l * sin + z * cos,
      x1 = frame.X + r * cos + z * sin,
      z1 = frame.Z - r * sin + z * cos
    let i = n * 3
    pos[i] = pos[i + 9] = x0
    pos[i + 2] = pos[i + 11] = z0
    pos[i + 3] = pos[i + 6] = x1
    pos[i + 5] = pos[i + 8] = z1
    pos[i + 1] = pos[i + 4] = lo
    pos[i + 7] = pos[i + 10] = hi
    colors[i] = colors[i + 3] = color.r
    colors[i + 1] = colors[i + 4] = color.g
    colors[i + 2] = colors[i + 5] = color.b
    colors[i + 6] = colors[i + 9] = color.r * shade
    colors[i + 7] = colors[i + 10] = color.g * shade
    colors[i + 8] = colors[i + 11] = color.b * shade
    ids[n] = ids[n + 1] = ids[n + 2] = ids[n + 3] = kind
    return n
  }
  rectangle(frame, l, r, lo, hi, z, kind, color, shade, repeat) {
    const n = this.upright(frame, l, r, lo, hi, z, kind, color, shade),
      { tex } = this
    let u0 = 0.004,
      u1 = repeat - 0.004,
      v0 = 0.006,
      v1 = 0.994
    if (kind >= 22) {
      u0 = l / 4.8
      u1 = r / 4.8
      v0 = lo / 4.8
      v1 = hi / 4.8
    } else if (!(kind >= 2)) {
      const at = z + frame.x * 0.74 + frame.z * 0.34
      u0 = (l + at) / 6.9
      u1 = (r + at) / 6.9
      v0 = lo / 6.1
      v1 = hi / 6.1
    }
    const i = n * 2
    tex[i] = tex[i + 6] = u0
    tex[i + 2] = tex[i + 4] = u1
    tex[i + 1] = tex[i + 3] = v0
    tex[i + 5] = tex[i + 7] = v1
  }
}
// Every piece is a flat quad with four corners of its own, drawn as the triangles
// 0 1 2 and 0 2 3. That makes its normals two cross products, and one for a piece that
// stands upright. The general way of three.js, which looks up each corner through the
// index, took a third of the time a wall needs. Folded quads get the same smooth
// diagonal as before. One byte for each axis (and one that fills up to four) is exact
// to half a degree and takes a third of the space.
// All in one walk over the corners: the positions in the precision of the renderer,
// the normals, and a ball around the box around everything (middle and radius).
export function seal(pos, count, take) {
  const position = take ? take(Float32Array, count * 3) : new Float32Array(count * 3),
    normal = take ? take(Int8Array, count * 4) : new Int8Array(count * 4)
  let l = Infinity,
    r = -Infinity,
    lo = Infinity,
    hi = -Infinity,
    back = Infinity,
    front = -Infinity
  for (let i = 0, n = 0; n < count * 4; i += 12, n += 16) {
    const ax = (position[i] = pos[i]),
      ay = (position[i + 1] = pos[i + 1]),
      az = (position[i + 2] = pos[i + 2]),
      bx = (position[i + 3] = pos[i + 3]),
      by = (position[i + 4] = pos[i + 4]),
      bz = (position[i + 5] = pos[i + 5]),
      cx = (position[i + 6] = pos[i + 6]),
      cy = (position[i + 7] = pos[i + 7]),
      cz = (position[i + 8] = pos[i + 8]),
      dx = (position[i + 9] = pos[i + 9]),
      dy = (position[i + 10] = pos[i + 10]),
      dz = (position[i + 11] = pos[i + 11])
    if (ax < l) l = ax
    if (ax > r) r = ax
    if (cx < l) l = cx
    if (cx > r) r = cx
    if (ay < lo) lo = ay
    if (ay > hi) hi = ay
    if (cy < lo) lo = cy
    if (cy > hi) hi = cy
    if (az < back) back = az
    if (az > front) front = az
    if (cz < back) back = cz
    if (cz > front) front = cz
    if (ay === by && cy === dy && ax === dx && az === dz && bx === cx && bz === cz && cy !== ay) {
      // (b - a) x (c - a) without the parts that are nothing.
      const up = cy > ay ? 1 : -1,
        x = (az - bz) * up,
        z = (bx - ax) * up,
        k = 127 / (Math.sqrt(x * x + z * z) || 1),
        u = x * k + (x < 0 ? -0.5 : 0.5),
        w = z * k + (z < 0 ? -0.5 : 0.5)
      normal[n] = normal[n + 4] = normal[n + 8] = normal[n + 12] = u
      normal[n + 2] = normal[n + 6] = normal[n + 10] = normal[n + 14] = w
      continue
    }
    if (bx < l) l = bx
    if (bx > r) r = bx
    if (dx < l) l = dx
    if (dx > r) r = dx
    if (by < lo) lo = by
    if (by > hi) hi = by
    if (dy < lo) lo = dy
    if (dy > hi) hi = dy
    if (bz < back) back = bz
    if (bz > front) front = bz
    if (dz < back) back = dz
    if (dz > front) front = dz
    const px = (by - ay) * (cz - az) - (bz - az) * (cy - ay),
      py = (bz - az) * (cx - ax) - (bx - ax) * (cz - az),
      pz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax),
      qx = (cy - ay) * (dz - az) - (cz - az) * (dy - ay),
      qy = (cz - az) * (dx - ax) - (cx - ax) * (dz - az),
      qz = (cx - ax) * (dy - ay) - (cy - ay) * (dx - ax)
    unit(normal, n + 4, px, py, pz)
    unit(normal, n + 12, qx, qy, qz)
    unit(normal, n, px + qx, py + qy, pz + qz)
    normal[n + 8] = normal[n]
    normal[n + 9] = normal[n + 1]
    normal[n + 10] = normal[n + 2]
  }
  const ball = count ? [(l + r) / 2, (lo + hi) / 2, (back + front) / 2, Math.hypot(r - l, hi - lo, front - back) / 2] : [0, 0, 0, -1]
  return { position, normal, ball, box: [[l, lo, back], [r, hi, front]] }
}
// Into a list of bytes: they cut off what stands behind the point.
function unit(out, i, x, y, z) {
  const k = 127 / (Math.sqrt(x * x + y * y + z * z) || 1)
  out[i] = x * k + (x < 0 ? -0.5 : 0.5)
  out[i + 1] = y * k + (y < 0 ? -0.5 : 0.5)
  out[i + 2] = z * k + (z < 0 ? -0.5 : 0.5)
}
// Reading a colour takes three powers, and a city has only a few hundred of them.
const known = new Map()
export function linear(color, tint) {
  if (typeof tint !== 'number') return color.set(tint)
  const was = known.get(tint)
  if (was !== undefined) {
    color.r = was[0]
    color.g = was[1]
    color.b = was[2]
    return color
  }
  color.set(tint)
  if (known.size > 4000) known.clear()
  known.set(tint, [color.r, color.g, color.b])
  return color
}
let spare, rest
export function acquireWriter() {
  const storage = spare ?? new PanelWriter()
  spare = undefined
  return storage
}
export function releaseWriter(storage) {
  storage.count = 0
  if (storage.tiers) storage.tier.fill(0)
  storage.tiers = false
  // Avoid retaining a very large one-off landmark in the pool.
  if (storage.capacity > 262144) return
  spare = storage
  // Somebody who stands still needs no new walls. The next tile makes a fresh one.
  clearTimeout(rest)
  rest = setTimeout(() => (spare = undefined), 4000)
  rest.unref?.()
}
