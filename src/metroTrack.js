// The track beside a platform: bed, sleepers, two rails, the covered third rail, the trough
// in the middle, the edge of the platform with its line, and the round mouth of a tunnel.
// Rail heads lie at y −1.12, a tunnel has an inner radius of 2.55 around a middle that is
// 1.65 above the rail heads.
import * as T from 'three'

const { PI, sin, cos, max, ceil, abs } = Math
export const railTop = -1.12, tunnel = { r: 2.55, y: railTop + 1.65 }, gauge = 1.52

// Outlines for k.pull or sweep: [[across, up from the rail head], …], from one foot over the
// head to the other foot.
export const railOutline = [[-0.066, -0.17], [-0.066, -0.155], [-0.012, -0.135], [-0.012, -0.045], [-0.036, -0.03], [-0.036, -0.004], [-0.03, 0], [0.03, 0], [0.036, -0.004], [0.036, -0.03], [0.012, -0.045], [0.012, -0.135], [0.066, -0.155], [0.066, -0.17]]
// The wooden or plastic cover over the third rail.
export const thirdOutline = [[-0.13, 0.02], [-0.13, 0.17], [-0.1, 0.2], [0.1, 0.2], [0.13, 0.17], [0.13, 0.02]]

// x: middle of the track. third: on which side the current rail lies, −1 or 1 (away from the platform).
export function track(kit, k, { x = 0, z0 = -50, z1 = 50, third = Math.sign(x) || 1, sleepers = 'concrete', bed = 'concrete', bedWidth = 3.3, colour, deep = railTop - 0.17 } = {}) {
  const m = kit.materials, { phone } = kit, long = abs(z1 - z0), mid = (z0 + z1) / 2, cut = phone ? 4 : 2
  const base = deep - 0.06, stone = colour ?? (bed === 'ballast' ? 0x6b625a : 0x59554f)
  if (bed === 'ballast') k.pull(m.rough, [[x + bedWidth / 2, base - 0.12], [x + bedWidth / 2 - 0.35, deep + 0.035], [x - bedWidth / 2 + 0.35, deep + 0.035], [x - bedWidth / 2, base - 0.12]], z0, z1, { colour: stone, size: 0.9, cut })
  else {
    // Two shoulders of concrete and the trough for water between the rails.
    for (const s of [-1, 1]) k.box(m.rough, x + s * (bedWidth / 4 + 0.22), base - 0.06, mid, bedWidth / 2 - 0.44, 0.18, long, { colour: stone, size: 1.6, cut })
    k.box(m.rough, x, base - 0.42, mid, 0.88, 0.1, long, { colour: 0x35322e, size: 1.6, cut })
    for (const s of [-1, 1]) k.box(m.rough, x + s * 0.43, base - 0.2, mid, 0.02, 0.4, long, { colour: 0x47433d, size: 1.6, cut })
  }
  const n = Math.floor(long / 0.6), wood = sleepers === 'wood'
  for (let i = 0; i < n; i++) {
    const z = Math.min(z0, z1) + (i + 0.5) * (long / n), tone = 0.9 + 0.2 * k.roll()
    if (bed === 'ballast') k.box(m.rough, x, deep + 0.0, z, 2.6, 0.16, 0.24, { colour: new T.Color(wood ? 0x4a3a2c : 0x9a958b).multiplyScalar(tone), size: 1.1, cut: 9 })
    else for (const s of [-1, 1]) k.box(m.rough, x + s * 0.8, deep + 0.012, z, 0.72, 0.06, 0.24, { colour: new T.Color(wood ? 0x4a3a2c : 0x7d786e).multiplyScalar(tone), size: 1.1, cut: 9 })
    if (!phone) for (const s of [-1, 1]) k.box(m.rough, x + s * gauge / 2, deep + 0.05, z, 0.32, 0.035, 0.15, { colour: 0x3b2c22, cut: 9 })
  }
  for (const s of [-1, 1]) {
    const at = x + (s * gauge) / 2, body = railOutline.map(([i, j]) => [at + i, railTop + j])
    k.pull(m.rough, body.slice(0, 5).reverse(), z0, z1, { colour: 0x4a2f22, cut })
    k.pull(m.rough, body.slice(9).reverse(), z0, z1, { colour: 0x4a2f22, cut })
    // The head, bright where the wheels run.
    k.pull(m.metal, body.slice(4, 10).reverse(), z0, z1, { colour: 0xc9c9c6, cut })
  }
  if (third) {
    const at = x + third * (gauge / 2 + 0.69), n = ceil(long / 3)
    k.pull(m.gloss, thirdOutline.map(([i, j]) => [at + i, railTop + j]).reverse(), z0, z1, { colour: 0x5a5148, cut })
    k.box(m.rough, at, railTop + 0.05, mid, 0.07, 0.09, long, { colour: 0x3f2a20, cut: 6 })
    for (let i = 0; i < n; i++) k.box(m.rough, at + third * 0.12, railTop - 0.06, Math.min(z0, z1) + (i + 0.5) * (long / n), 0.07, 0.24, 0.09, { colour: 0x2f2b27, cut: 9 })
  }
}

// The edge of a platform. x: where the platform ends (|x| = track − 1.45), side: the
// direction of the track from there, 1 or −1. The strip is `wide` metres deep; your own
// floor begins behind it, at x − side × wide. It adds no floor to the plan: lay one floor
// over the whole platform yourself.
export function platformEdge(kit, k, { x, side = Math.sign(x) || 1, z0 = -50, z1 = 50, wide = 1.1, line = 'yellow', lineAt = 0.55, lineWide = 0.11, grooves = false, stone = 0x8d8a84, material, below = 0x2c2a28, y = 0, size = 1.2 } = {}) {
  const m = kit.materials, { phone } = kit, long = abs(z1 - z0), mid = (z0 + z1) / 2, stuff = material ?? m.stone, cut = phone ? 3 : 1.5
  const slab = (from, to, options) => k.box(stuff, x - side * (from + to) / 2, y - 0.05, mid, to - from, 0.1, long, { size, cut, colour: stone, ...options })
  if (line) {
    const paintOf = line === 'yellow' ? 0xe8c400 : line === 'red' ? 0xb5362c : line
    slab(0, lineAt)
    k.box(m.gloss, x - side * (lineAt + lineWide / 2), y - 0.05, mid, lineWide, 0.1, long, { cut, colour: paintOf })
    slab(lineAt + lineWide, wide)
  } else slab(0, wide)
  if (grooves) for (const i of [0.1, 0.16, 0.22]) k.box(m.rough, x - side * i, y + 0.002, mid, 0.018, 0.004, long, { colour: 0x3a3834, cut: 6 })
  // The lip, and the dark wall under it that stands back.
  k.box(stuff, x - side * 0.1, y - 0.14, mid, 0.2, 0.08, long, { size, cut, colour: stone })
  k.box(m.rough, x - side * 0.42, y - 0.72, mid, 0.1, 1.1, long, { size: 2, cut, colour: below })
}

// The mouth of a tunnel in the end wall of a hall: a piece of wall with a round hole, a ring
// that stands out and the first metre of the tube. x: middle of the track, z: the face of the
// wall, yaw: where it looks (0 or PI). span: [x0, x1], how far the wall goes, in the hall.
export function tunnelMouth(kit, k, { x = 0, z, yaw = 0, w = 6.2, span = [x - w / 2, x + w / 2], top = 4, bottom = -1.9, material, wall = 0xd9d6cc, size = 2, ring = 0x9a978f, ringWide = 0.32, ringOut = 0.08, deep = 0.9, inside = 0x35332f } = {}) {
  const m = kit.materials, { phone } = kit, { r, y } = tunnel, parts = phone ? 28 : 48, turned = cos(yaw) > 0
  k.into(x, y, z, PI - yaw)
  // In this frame the wall looks to +z, and its x runs against the hall's when yaw is 0.
  const [left, right] = turned ? [x - span[1], x - span[0]] : [span[0] - x, span[1] - x], low = bottom - y, high = top - y
  // The part of a circle that lies inside the wall. The rest is cut off straight.
  const circle = (q, from = 0) => Array.from({ length: parts + 1 }, (_, i) => [q * cos(from - (i * 2 * PI) / parts), q * sin(from - (i * 2 * PI) / parts)])
  const kept = ([i, j], e = 0.002) => [max(left + e, Math.min(right - e, i)), max(low + e, Math.min(high - e, j))]
  if (wall !== null) {
    const plane = new T.Shape([[left, low], [right, low], [right, high], [left, high]].map(([i, j]) => new T.Vector2(i, j))), hole = []
    for (const q of circle(r + ringWide * 0.5).slice(1)) {
      const [i, j] = kept(q), last = hole.at(-1)
      if (!last || abs(last.x - i) + abs(last.y - j) > 1e-3) hole.push(new T.Vector2(i, j))
    }
    plane.holes.push(new T.Path(hole))
    k.add(material ?? m.stone, new T.ShapeGeometry(plane, 1), 0, 0, 0, { colour: wall, size })
  }
  const outer = circle(r + ringWide, -PI / 2).map((q) => kept(q, 0)), inner = circle(r, -PI / 2)
  // The face of the ring, piece by piece, so that it ends where the wall ends.
  const p = [], n = [], uv = [], idx = []
  inner.forEach((q, i) => {
    const a = kept(q, 0), b = outer[i]
    p.push(...a, ringOut, ...b, ringOut)
    n.push(0, 0, 1, 0, 0, 1)
    uv.push(...a, ...b)
    if (i) idx.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1)
  })
  const face = new T.BufferGeometry()
  face.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  face.setAttribute('normal', new T.Float32BufferAttribute(n, 3))
  face.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  face.setIndex(idx.reverse())
  k.add(m.stone, face, 0, 0, 0, { colour: ring, size })
  k.pull(m.stone, outer, 0, ringOut, { smooth: true, colour: ring, size })
  k.pull(m.rough, inner, -deep, ringOut, { smooth: true, inward: true, colour: inside, size: 2 })
  k.out()
}
