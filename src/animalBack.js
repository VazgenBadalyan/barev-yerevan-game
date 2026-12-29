// Where the fur of an animal is just now, so that a hand can lie on it: along the line from
// the crown of its head to its rump. The measures come from tools/animals/backs.mjs.
import backs from './animalBacks.json' with { type: 'json' }
import { bones } from './animalPose.js'
import { skeletonOf } from './animalHerd.js'
import { fourLegs } from './animalRig.js'

const { sin, cos, max, min, hypot, floor, PI, exp } = Math
const turns = [-90, -60, -30, 0, 30, 60, 90].map((a) => (a * PI) / 180)
const J = fourLegs.at
const p = [0, 0, 0]
function skinned(s, by, x, y, z) {
  p[0] = p[1] = p[2] = 0
  for (const [j, w] of by) {
    const t = s.turn[j], o = s.place[j], r = s.rest[j], a = x - r[0], b = y - r[1], c = z - r[2]
    p[0] += w * (o[0] + t[0] * a + t[1] * b + t[2] * c)
    p[1] += w * (o[1] + t[3] * a + t[4] * b + t[5] * c)
    p[2] += w * (o[2] + t[6] * a + t[7] * b + t[8] * c)
  }
  return p
}
// All five places of an animal in the world. toward: { x, z } of the one who strokes it;
// the hand lies on top, a little on his side.
export function backOf(animal, toward, out = []) {
  const s = bones(skeletonOf(animal.body), animal.beast.numbers), si = sin(animal.yaw), co = cos(animal.yaw), k = animal.size
  const plump = animal.beast.look.plump ?? 0
  const dx = toward.x - animal.x, dz = toward.z - animal.z, d = hypot(dx, dz) || 1
  // His direction as the body sees it.
  const lx = (dx * co - dz * si) / d, lz = (dx * si + dz * co) / d
  backs[animal.body].forEach((q, i) => {
    const up = [0, q.way[2], -q.way[1]]
    let x = 0, y = 0, z = 0, cx = 0, cy = 0, cz = 0, sum = 0
    const middle = skinned(s, q.by, ...q.at)
    cx = middle[0]; cy = middle[1]; cz = middle[2]
    const wide = max(0.02, q.r[3])
    turns.forEach((a, n) => {
      const r = q.r[n] + plump, u = sin(a) * r, v = cos(a) * r
      skinned(s, q.by, q.at[0] + u, q.at[1] + up[1] * v, q.at[2] + up[2] * v)
      const w = exp(((p[1] - cy) * 1 + ((p[0] - cx) * lx + (p[2] - cz) * lz) * 0.45) / (wide * 0.16))
      x += p[0] * w; y += p[1] * w; z += p[2] * w
      sum += w
    })
    x /= sum; y /= sum; z /= sum
    let nx = x - cx, ny = y - cy, nz = z - cz
    const l = hypot(nx, ny, nz) || 1
    // The mean of points on a bow lies a little inside it.
    const r = max(l, wide * 0.93 + plump) * k
    nx /= l; ny /= l; nz /= l
    const o = (out[i] ??= { at: { x: 0, y: 0, z: 0 }, n: { x: 0, y: 1, z: 0 } })
    const bx = cx * k + nx * r, by = cy * k + ny * r, bz = cz * k + nz * r
    o.at.x = animal.x + bx * co + bz * si
    o.at.y = animal.y + by
    o.at.z = animal.z - bx * si + bz * co
    o.n.x = nx * co + nz * si
    o.n.y = ny
    o.n.z = -nx * si + nz * co
  })
  return out
}
// Between two of the five places: 0 the crown of the head, 4 the rump.
export function along(line, t, at, n) {
  const i = min(3, max(0, floor(t))), k = min(1, max(0, t - i)), a = line[i], b = line[i + 1]
  for (const c of ['x', 'y', 'z']) {
    at[c] = a.at[c] + (b.at[c] - a.at[c]) * k
    n[c] = a.n[c] + (b.n[c] - a.n[c]) * k
  }
  const l = hypot(n.x, n.y, n.z) || 1
  n.x /= l; n.y /= l; n.z /= l
}
// Where the mouth is, ahead of the middle of the body and above the ground, for a posture.
export function mouthOf(animal, numbers) {
  const s = bones(skeletonOf(animal.body), numbers), q = s.place[J.jaw], t = s.turn[J.jaw], l = 0.09 * (s.high / 0.5) ** 0.6
  return { ahead: (q[2] + t[8] * l) * animal.size, y: (q[1] + t[5] * l) * animal.size, x: (q[0] + t[2] * l) * animal.size }
}
export const headOf = (animal, out) => {
  const s = bones(skeletonOf(animal.body), animal.beast.numbers), q = s.place[J.head], si = sin(animal.yaw), co = cos(animal.yaw), k = animal.size
  return Object.assign(out, { x: animal.x + (q[0] * co + q[2] * si) * k, y: animal.y + q[1] * k, z: animal.z + (q[2] * co - q[0] * si) * k })
}
