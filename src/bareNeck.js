// The hero's own neck was made to stand in the collar of his jacket: the red of a collar is
// left on the skin low down, and a loose edge stands off at the sides and behind. With the
// jacket on the hook all this can be seen. So the loose edge is left out for that time, and
// a neck of plain skin goes from the T-shirt up to the beard and in under the hair.
import * as T from 'three'
import { panel, section } from './armenShirt.js'

const { sin, cos, atan2, hypot, abs, exp, PI } = Math
const { smoothstep: fade, clamp } = T.MathUtils
// The middle of the neck, in the measures of the clothes (the rest pose of workClothes.js).
const middle = -0.035
// [height, how far the skin is from the middle: in front, at the side, behind]
const cut = [
  [0.6, 0.0702, 0.0726, 0.0715], [0.63, 0.0708, 0.0727, 0.0716], [0.655, 0.0717, 0.0727, 0.0716], [0.672, 0.0725, 0.0726, 0.071],
  [0.688, 0.074, 0.0722, 0.0694], [0.702, 0.0765, 0.0714, 0.067], [0.716, 0.08, 0.071, 0.0645], [0.73, 0.083, 0.0702, 0.0622],
  // The skull comes out over it from here on: it is wider there and has the hair.
  [0.742, 0.085, 0.0668, 0.0602], [0.755, 0.086, 0.065, 0.058], [0.768, 0.086, 0.062, 0.055], [0.782, 0.08, 0.056, 0.05],
]
const between = (row, a) => {
  // Behind the ears it turns in sooner than a round pipe would.
  const c = cos(a), k = c > 0 ? c * c : abs(c) ** 1.25
  return row[2] + ((c > 0 ? row[1] : row[3]) - row[2]) * k
}
// Straight lines from point to point: [where, how much].
const along = (list, x) => {
  let i = 0
  while (i < list.length - 2 && list[i + 1][0] < x) i++
  const [p, a] = list[i], [q, b] = list[i + 1]
  return a + (b - a) * clamp((x - p) / (q - p), 0, 1)
}
// a: 0 in front, PI behind. How high the new skin goes, and over what length it ends softly:
// in front into the beard, at the side on the skin that he has there himself. Behind it goes in
// under the hair and needs no such end.
const tops = [[0.62, 0.692], [0.9, 0.714], [1.15, 0.738], [1.4, 0.748], [1.9, 0.753], [2.25, 0.79]]
const softs = [[0.62, 0.02], [1.57, 0.016], [2.25, 0.006]]
// From how far out on it is the loose edge and not the neck itself.
const edges = [[1.4, 0.0755], [1.9, 0.069], [2.3, 0.0625]]

// skeleton: that of the clothes, with the same joints as the body.
export function bareNeck(body, skeleton) {
  const g = body.geometry, p = g.attributes.position, { skinIndex: who, skinWeight: much } = g.attributes
  const { bones, boneInverses } = body.skeleton, head = bones.findIndex((b) => /head/i.test(b.name)), chest = bones.indexOf(bones[head].parent)
  // The body was measured with the head a little lower than the clothes were.
  const lift = new T.Matrix4().copy(skeleton.boneInverses[head]).invert().multiply(boneInverses[head]), back = body.bindMatrix.clone().invert(), v = new T.Vector3(), q = new T.Vector3()
  // Where a corner of the body is, in the measures of the clothes, and how much it is held by the head.
  let held = 0
  const place = (i, to) => {
    to.fromBufferAttribute(p, i)
    held = 0
    for (let k = 0; k < 4; k++) if (who.getComponent(i, k) === head) held += much.getComponent(i, k)
    return to.lerp(q.copy(to).applyMatrix4(body.bindMatrix).applyMatrix4(lift).applyMatrix4(back), held)
  }
  const loose = () => {
    const a = abs(atan2(v.x, v.z - middle)), r = hypot(v.x, v.z - middle)
    if (a < 1.25 || v.y < 0.672 || v.y > 0.742) return false
    // Low down behind nothing of it is wanted.
    return r > (v.y > (a > 1.9 ? 0.718 : 0.7) ? along(edges, a) : 0.05)
  }
  // The body without the loose edge, and beside it the skin that is left between jaw and nape.
  // The body has no list of corners of its own.
  const rest = [], left = [], share = new Float32Array(32), count = new Float32Array(32), three = [new T.Vector3(), new T.Vector3(), new T.Vector3()]
  if (!g.index) for (let i = 0; i < p.count; i += 3) {
    let off = false
    if (p.getY(i) > 0.6 && p.getY(i) < 0.8) {
      for (let k = 0; k < 3; k++) {
        v.copy(place(i + k, three[k]))
        off = loose() || off
        const bin = Math.floor((v.y - 0.6) / 0.005)
        if (bin < 0 || bin > 31) continue
        share[bin] += held
        count[bin]++
      }
      // The rolled edge itself: it does not look outwards as the skin of a neck does.
      const [c1, c2, c3] = three, a = abs(atan2(c1.x + c2.x + c3.x, c1.z + c2.z + c3.z - 3 * middle)), high = (c1.y + c2.y + c3.y) / 3
      if (a > 0.95 && high > 0.66 && high < 0.745 && hypot(c1.x, c1.z - middle) < 0.083) {
        q.subVectors(c2, c1).cross(v.subVectors(c3, c1)).normalize()
        const out = Math.sign(c1.x + c2.x + c3.x) * q.x * sin(a) + q.z * cos(a)
        off ||= out < 0.6
      }
      // What is all under the new skin is not wanted either: it would look through when he turns.
      off ||= three.every((c) => {
        const a = abs(atan2(c.x, c.z - middle))
        return c.y < 0.726 && c.y < along(tops, a) - along(softs, a) - 0.004 && hypot(c.x, c.z - middle) < (a > 0.95 ? 0.083 : 0.074)
      })
      if (!off && high > 0.68 && high < 0.785) left.push(three.map((c) => c.clone()))
    }
    if (!off) rest.push(i, i + 1, i + 2)
  }
  // How much the head holds the neck at each height, so that the new skin moves as the old one.
  const bins = [[0.6, 0]]
  for (let i = 0; i < 32; i++) if (count[i]) bins.push([0.6025 + i * 0.005, share[i] / count[i]])
  const holds = (h) => (bins.length > 4 ? along(bins, h) : fade(h, 0.627, 0.713))
  const list = rest.length ? new T.BufferAttribute(new Uint16Array(rest), 1) : null
  // How far out the own skin is at this height and in this direction, or nothing.
  const own = (h, a) => {
    const dx = sin(a), dz = cos(a)
    let far = 0
    for (const c of left) {
      const cross = []
      for (let k = 0; k < 3; k++) {
        const m = c[k], n = c[(k + 1) % 3]
        if (m.y > h === n.y > h) continue
        const t = (h - m.y) / (n.y - m.y)
        cross.push([m.x + (n.x - m.x) * t, m.z + (n.z - m.z) * t - middle])
      }
      if (cross.length < 2) continue
      const [[x, z], [x2, z2]] = cross, side = x * dz - z * dx, side2 = x2 * dz - z2 * dx
      if (side > 0 === side2 > 0) continue
      const t = side / (side - side2), r = (x + (x2 - x) * t) * dx + (z + (z2 - z) * t) * dz
      if (r > far && r < 0.082) far = r
    }
    return far
  }
  // The new skin, corner by corner: rows upwards, columns round the neck. offs says how much
  // further out it has to be than the plain neck to lie on the own skin.
  const rows = 40, cols = 44, wide = cols + 1, mine = new Float32Array(wide * (rows + 1)), high = [], plain = [], turn = (j) => (2 * PI * j) / cols - PI
  for (let i = 0; i <= rows; i++) {
    const row = section(cut, i / rows), [h] = row
    high.push(h)
    for (let j = 0; j <= cols; j++) {
      const a = abs(turn(j))
      // Two flat strings from behind the ears down to the pit of the throat.
      const string = 0.0014 * exp(-(((a - 1.75 + (0.74 - h) * 8) / 0.24) ** 2)) * fade(h, 0.61, 0.64) * (1 - fade(h, 0.7, 0.73))
      plain.push(between(row, a) + string)
      if (h > 0.695 && a > 0.7) mine[i * wide + j] = own(h, turn(j))
    }
  }
  const near = (i, j, f) => {
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (i + y >= 0 && i + y <= rows) f((i + y) * wide + ((j + x + cols) % cols))
  }
  let offs = Float32Array.from(mine, (r, k) => (r ? r + 0.0007 - plain[k] : NaN))
  // Over the gaps, and then smooth, so that no dent is left where the own skin ends.
  for (let n = 0; n < 9; n++) offs = offs.map((o, k) => {
    if (n < 6 && !Number.isNaN(o)) return o
    let sum = 0, count = 0
    near(Math.floor(k / wide), k % wide, (q) => Number.isNaN(offs[q]) || ((sum += offs[q]), count++))
    return count ? sum / count : o
  })
  const clear = new Float32Array(mine.length)
  // How many steps it is from each corner to a place without own skin.
  let far = Float32Array.from(mine, (r) => (r ? 9 : 0))
  for (let n = 0; n < 4; n++) far = far.map((d, k) => {
    near(Math.floor(k / wide), k % wide, (q) => (d = Math.min(d, far[q] + 1)))
    return d
  })
  const skin = panel(new T.Group(), null, rows, cols, (t, u) => {
    const i = Math.round(t * rows), j = Math.round(u * cols), k = i * wide + j, a = turn(j), b = abs(a), h = high[i], top = along(tops, b)
    // At its upper end it lies close on the own skin, but not behind: there it goes in under the hair.
    const behind = fade(b, 1.8, 2.2), close = fade(h, top - 0.052, top - 0.03) * fade(b, 0.75, 1.05) * (1 - behind)
    const r = plain[k] + (Number.isNaN(offs[k]) ? 0 : offs[k]) * close
    // It ends softly there. Behind it gets thin where it goes in, so that no line can be seen.
    let soft = 1 - fade(h, top - along(softs, b), top)
    if (behind && mine[k]) soft *= 1 - behind * (1 - fade(r - mine[k], 0.0002, 0.0042))
    // But where he has no skin of his own near by, one would see through him. From there it
    // gets thin step by step, or the rough edge of the own skin would show.
    const gap = b > 1 ? clamp(1 - (far[k] - 1) * 0.28, 0, 1) : 0
    clear[k] = Math.max(soft, far[k] > 1 ? gap * (1 - behind) : gap)
    const shade = 0.97 - 0.12 * (1 - fade(h, 0.6, 0.65))
    return [sin(a) * r, h, middle + cos(a) * r, shade, u, t]
  }, { closed: true, inside: true }).geometry
  const at = skin.attributes.position, tone = new Float32Array(at.count * 4), ids = [], weights = []
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i), shade = skin.attributes.color.getX(i)
    tone.set([shade, shade, shade, clear[i]], i * 4)
    // As the own neck does: from the jaw up all of it goes with the head.
    const part = holds(y)
    ids.push(head, chest, 0, 0)
    weights.push(part, 1 - part, 0, 0)
  }
  skin.setAttribute('color', new T.BufferAttribute(tone, 4))
  skin.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  skin.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  return {
    skin,
    // bare: whether the jacket is off
    show(bare) {
      if (list) g.setIndex(bare ? list : null)
    },
  }
}
