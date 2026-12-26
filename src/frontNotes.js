import { isStone } from './wallCode.js'
import * as T from 'three'

// More than ten thousand houses have a front drawn by hand. Those drawings date
// from a time when a window was a flat picture: each one lays a black border
// behind the window and a cross of thin bars over it. The windows of today have
// frames of their own, and with both a street looks like a comic strip.
// While a wall is drawn, this keeps the last few pieces in mind. The border turns
// into the reveal of the wall, cut from its own stone, and the bars are left out.
const near = 0.08
const col = new T.Color(),
  cream = new T.Color(0xe6dac6)
const ring = (n) => Array.from({ length: n }, () => ({}))
// The same few hundred colours come back all the time.
const known = new Map()
const luma = (tint) => {
  let v = known.get(tint)
  if (v === undefined) {
    col.set(tint)
    known.set(tint, (v = col.r * 0.3 + col.g * 0.59 + col.b * 0.11))
  }
  return v
}
export class FrontNotes {
  constructor() {
    this.panes = ring(6)
    this.pieces = ring(12)
    this.walls = ring(8)
    // The first stone of a wall is the wall itself. Tall frames of stone around
    // the windows would soon push it out of the ring.
    this.base = {}
    this.p = this.q = this.w = 0
    // Most walls have only windows of the new kind: then there is nothing to do.
    this.old = false
    this.house = 0
  }
  // A new wall. Nothing of the one before may be mixed up with it.
  wall(house) {
    this.house = house
    this.old = false
    for (const o of this.panes) o.f = null
    for (const o of this.pieces) o.f = null
    for (const o of this.walls) o.f = null
    this.base.f = null
  }
  put(list, i, f, l, r, lo, hi, z, tint, kind, at) {
    const o = list[i]
    o.f = f
    o.l = l
    o.r = r
    o.lo = lo
    o.hi = hi
    o.z = z
    o.tint = tint
    o.kind = kind
    o.at = at
  }
  onPane(f, l, r, lo, hi, z, deep) {
    if (!this.old) return false
    for (const o of this.panes)
      if (
        o.f === f &&
        z > o.z - 0.02 &&
        z < o.z + deep &&
        l > o.l - near &&
        r < o.r + near &&
        lo > o.lo - near &&
        hi < o.hi + near
      )
        return true
    return false
  }
  stone(f, l, r, lo, hi, z, tint, kind, at) {
    if (!this.base.f) this.put([this.base], 0, f, l, r, lo, hi, z, tint, kind, at)
    if (hi - lo > 2.4 && r - l > 1.5) this.put(this.walls, this.w++ % 8, f, l, r, lo, hi, z, tint, kind, at)
    else this.put(this.pieces, this.q++ % 12, f, l, r, lo, hi, z, tint, kind, at)
  }
  plain(f, l, r, lo, hi, z, tint, at) {
    if (r - l < 0.3 || hi - lo < 0.4) return
    // A whole storey of paint is a wall, a smaller piece may be a border.
    if (hi - lo > 2.4 && r - l > 4) this.put(this.walls, this.w++ % 8, f, l, r, lo, hi, z, tint, 21, at)
    else this.put(this.pieces, this.q++ % 12, f, l, r, lo, hi, z, tint, 21, at)
  }
  pane(f, l, r, lo, hi, z, kind, writer) {
    // Only the old numbers: whoever uses the new windows has done without borders.
    if (kind >= 12 && kind !== 55) return
    this.old = true
    this.put(this.panes, this.p++ % 6, f, l, r, lo, hi, z, 0, kind, 0)
    if (kind === 55 || !writer) return
    // Often a light frame lies between the glass and the black, or two dark ones
    // lie on each other: look at all of them.
    for (let i = 1; i <= 12; i++) {
      const o = this.pieces[(this.q - i + 1200) % 12]
      if (!o || o.f !== f || o.z >= z || o.z < z - 0.3) continue
      if (o.l > l + 0.01 || o.r < r - 0.01 || o.lo > lo + 0.01 || o.hi < hi - 0.01) continue
      if (o.r - o.l > r - l + 0.75 || o.hi - o.lo > hi - lo + 0.85) return
      o.f = null
      if (luma(o.tint) <= 0.14) this.reveal(o, writer, f)
    }
  }
  // The stone the window is cut into.
  around(o, f) {
    const x = (o.l + o.r) / 2,
      y = (o.lo + o.hi) / 2
    for (let i = 1; i <= 8; i++) {
      const w = this.walls[(this.w - i + 800) % 8]
      if (w.f === f && w.l <= x && w.r >= x && w.lo <= y && w.hi >= y && w.z <= o.z + 0.01) return w
    }
    const w = this.base
    return w.f === f && w.l <= x && w.r >= x && w.lo <= y && w.hi >= y ? w : null
  }
  // Boxes around a window: thick chocolate brown casings become stone as well.
  casing(f, l, r, lo, hi, z, tint) {
    if (!this.old || z > 0.5 || (r - l > 0.3 && hi - lo > 0.3) || luma(tint) > 0.12) return tint
    for (const o of this.panes) {
      if (o.f !== f || l < o.l - 0.5 || r > o.r + 0.5 || lo < o.lo - 0.45 || hi > o.hi + 0.45) continue
      if (l > o.l - near && r < o.r + near && lo > o.lo - near && hi < o.hi + near) return tint
      const wall = this.around(o, f)
      if (!wall) return tint
      const own = col.set(tint).lerp(new T.Color(wall.tint), 0.72)
      return own.getHex()
    }
    return tint
  }
  reveal(o, writer, f) {
    const wall = this.around(o, f)
    if (!wall) return
    const kind = isStone(wall.kind) ? wall.kind : 21
    col.set(wall.tint)
    // One house in four has frames of a paler stone.
    const pale = this.house % 4 === 1
    if (pale) col.lerp(cream, 0.45)
    for (let j = 0; j < 4; j++) {
      const n = o.at + j,
        i = n * 3
      // Its head lies in the shade, its foot catches the light.
      const light = j > 1 ? (pale ? 0.8 : 0.5) : pale ? 1 : 0.92
      writer.colors[i] = col.r * light
      writer.colors[i + 1] = col.g * light
      writer.colors[i + 2] = col.b * light
      writer.ids[n] = kind
      if (kind !== 21) {
        writer.tex[n * 2] = ((j === 0 || j === 3 ? o.l : o.r) + o.z + f.x * 0.74 + f.z * 0.34) / 6.9
        writer.tex[n * 2 + 1] = (j > 1 ? o.hi : o.lo) / 6.1
      }
    }
  }
}
