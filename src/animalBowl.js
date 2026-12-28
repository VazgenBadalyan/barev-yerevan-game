// Drinking from a bowl with a rim: the animal stands just before it and bows until its mouth
// is at the water behind the rim. high: of the water over its paws, in metres. Returns what
// has to be added to the posture "drink" and how far in front of the animal its mouth is.
import { fit } from './animalLife.js'
import { at } from './animalPose.js'
import { mouthOf } from './animalBack.js'

const { abs, hypot } = Math
export function bowing(me, high) {
  const base = fit(me.body, 'drink', me.postures), p = Float32Array.from(base), h = me.high
  let best = null, least = Infinity
  const attempt = (neck, head, front, pitch, y) => {
    p.set(base)
    p[at.neck] = neck
    p[at.head] = head
    p[at.front] = front
    p[at.pitch] = pitch
    p[at.y] = y
    // The paws stay under it, or they would stand in the stone.
    p[at.zFL] = 0.0
    p[at.zFR] = -0.05
    const m = mouthOf(me, p)
    // At the water, far enough in front, and looking down.
    const bad = abs(m.y - high - 0.012) / h * 4 + Math.max(0, 0.78 - m.ahead / h) * 2.2 + abs(neck + head - 0.75) * 0.12 + abs(pitch - 0.1) * 0.3 + front * 0.1
    if (bad < least) (least = bad), (best = { neck, head, front, pitch, y, ahead: m.ahead, off: hypot(m.y - high) })
  }
  for (let neck = 0; neck < 1.5; neck += 0.1) for (let head = -0.5; head < 0.7; head += 0.15) for (const front of [0, 0.15, 0.3]) for (const pitch of [0, 0.12, 0.24]) attempt(neck, head, front, pitch, -0.05)
  for (const d of [0.05, 0.025, 0.012]) for (let i = 0; i < 3; i++) for (const k of ['neck', 'head', 'pitch']) for (const way of [-1, 1]) { const q = { ...best, [k]: best[k] + way * d }; attempt(q.neck, q.head, q.front, q.pitch, q.y) }
  attempt(best.neck, best.head, best.front, best.pitch, best.y)
  p[at.neck] = best.neck; p[at.head] = best.head; p[at.front] = best.front; p[at.pitch] = best.pitch
  const more = p.map((v, i) => v - base[i])
  return { more, ahead: best.ahead, off: best.off }
}
// On top of the posture "drink": the bow, and the tongue three times a second.
export const sipping = (bow) => (p, _, me) => {
  const w = me.weight
  for (let i = 0; i < p.length; i++) p[i] += w * bow.more[i]
  p[at.jaw] += w * (0.16 + 0.1 * Math.sin(me.lap ?? 0))
  p[at.head] += w * 0.02 * Math.sin(me.lap ?? 0)
}
// The last centimetres while it turns to the water. True as soon as it stands right.
export function closer(me, spot, dt) {
  if (!spot?.bow) return true
  const k = Math.min(1, dt * 3), dx = spot.x - me.x, dz = spot.z - me.z
  if (hypot(dx, dz) < 0.02 || me.name !== 'stand') return true
  me.x += dx * k
  me.z += dz * k
  return false
}
