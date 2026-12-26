import * as T from 'three'

// Cut stone of the sights on the hills: paving, walls and steps of one sight in
// one draw call. Every corner carries where it lies on its wall or floor in
// metres, and the number of the way the stones are laid. The joints are drawn
// by the shader, so a floor of 90 by 50 metres is two triangles.
export const lay = {
  // Nets of narrow bands every two metres, filled with slabs of two sizes.
  net: 0,
  // Long lanes with cross joints that never meet. x runs across the lanes.
  lanes: 1,
  // Upright strips of slabs of uneven height. y is up.
  strips: 2,
  // Courses of tuff, lighter and darker blocks next to each other.
  blocks: 3,
  // Big sawn slabs in courses with pale joints.
  slabs: 4,
  // One piece: steps, kerbs, cornices, concrete.
  plain: 5,
  // Rings around a middle.
  rings: 6,
  // Many cornered garden slabs in pink, grey and ochre.
  crazy: 7,
}
const c = new T.Color()
export class Slabs {
  constructor() {
    this.pos = []
    this.col = []
    this.at = []
  }
  // Corners against the clock as seen from outside. at: metres on the stone.
  face(points, at, way, tint, glow = 0) {
    c.set(tint)
    for (let i = 2; i < points.length; i++)
      for (const k of [0, i - 1, i]) {
        this.pos.push(...points[k])
        this.col.push(c.r, c.g, c.b)
        this.at.push(at[k][0], at[k][1], way, glow)
      }
  }
  // A flat floor from an outline of [x, z], with holes. turn: the way the slabs run.
  floor(outline, y, way, tint, { turn = 0, holes = [], glow = 0, about = [0, 0] } = {}) {
    const v = (p) => new T.Vector2(p[0], -p[1])
    const ring = outline.map(v),
      gaps = holes.map((h) => h.map(v))
    if (T.ShapeUtils.isClockWise(ring)) ring.reverse()
    for (const g of gaps) if (!T.ShapeUtils.isClockWise(g)) g.reverse()
    const all = [ring, ...gaps].flat(),
      s = Math.sin(turn),
      o = Math.cos(turn)
    for (const tri of T.ShapeUtils.triangulateShape(ring, gaps)) {
      const at = tri.map((k) => {
        const x = all[k].x - about[0],
          z = -all[k].y - about[1]
        return [x * o + z * s, z * o - x * s]
      })
      this.face(tri.map((k) => [all[k].x, y, -all[k].y]), at, way, tint, glow)
    }
  }
  // A wall from a to b on the ground, seen from its right side when one walks from a to b.
  wall(a, b, lo, hi, way, tint, glow = 0, start = 0) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    this.face(
      [[a[0], lo, a[1]], [b[0], lo, b[1]], [b[0], hi, b[1]], [a[0], hi, a[1]]],
      [[start, lo], [start + l, lo], [start + l, hi], [start, hi]],
      way, tint, glow,
    )
  }
  // Walls around an outline of [x, z], a roof on top when cap is a colour, and
  // the underside when it juts out over people's heads.
  prism(outline, lo, hi, way, tint, { cap = null, under = null, glow = 0 } = {}) {
    let area = 0
    outline.forEach(([x, z], i) => {
      const q = outline[(i + 1) % outline.length]
      area += x * q[1] - q[0] * z
    })
    // Against the clock on a map with z to the south, so that walls look outwards.
    const ring = area > 0 ? [...outline].reverse() : outline
    let run = 0
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]
      this.wall(a, b, lo, hi, way, tint, glow, run)
      run += Math.hypot(b[0] - a[0], b[1] - a[1])
    })
    if (cap != null) this.floor(outline, hi, lay.plain, cap, { glow })
    if (under != null) {
      const from = this.pos.length / 9
      this.floor(outline, lo, lay.plain, under, { glow })
      for (let i = from; i < this.pos.length / 9; i++)
        for (let k = 0; k < 3; k++) {
          const a = i * 9 + 3 + k, b = i * 9 + 6 + k, t = this.pos[a]
          this.pos[a] = this.pos[b]
          this.pos[b] = t
        }
    }
  }
  // A block with its middle at x, z, standing on lo. No bottom.
  block(x, z, w, d, lo, hi, way, tint, { turn = 0, top = way, cap = tint, glow = 0, inset = 0 } = {}) {
    const s = Math.sin(turn),
      o = Math.cos(turn),
      p = (u, v) => [x + u * o - v * s, z + u * s + v * o]
    const foot = [p(-w / 2, d / 2), p(w / 2, d / 2), p(w / 2, -d / 2), p(-w / 2, -d / 2)],
      head = inset ? [p(inset - w / 2, d / 2 - inset), p(w / 2 - inset, d / 2 - inset), p(w / 2 - inset, inset - d / 2), p(inset - w / 2, inset - d / 2)] : foot
    let u = (x + z) * 0.37
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4,
        l = i % 2 ? d : w
      this.face(
        [[foot[i][0], lo, foot[i][1]], [foot[j][0], lo, foot[j][1]], [head[j][0], hi, head[j][1]], [head[i][0], hi, head[i][1]]],
        [[u, lo], [u + l, lo], [u + l - inset, hi], [u + inset, hi]],
        way, tint, glow,
      )
      u += l
    }
    this.face(head.map((q) => [q[0], hi, q[1]]), head, top, cap, glow)
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3))
    g.setAttribute('slab', new T.Float32BufferAttribute(this.at, 4))
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
}
