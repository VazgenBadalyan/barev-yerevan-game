import { cityPoint } from './republicPlan.js'

// Lilit is the first orange-shirted rival, standing just off the walk from
// the square. Her greeting and the opt-in action are deliberately separate.
export const lilit = { ...cityPoint(3.24, -77.55), style: 2, serial: 0, tile: 1, shirt: 0xff5b18 }
export const joinRadius = 3.65
const call = { hy: 'Վարդավա՜ռ։', en: 'Think you can stay dry?', mood: 'tease' }

export function fountainWelcome(host) {
  let greeted = false
  function approach(p, yaw, free, say) {
    const q = host.body.pos
    const dx = q.x - p.x,
      dz = q.z - p.z
    const d2 = dx * dx + dz * dz
    if (d2 > 14 * 14) greeted = false
    if (
      greeted ||
      !free ||
      d2 > 6.4 * 6.4 ||
      !host.body.group.visible ||
      host.hit ||
      host.wet ||
      host.hello ||
      Math.abs(p.y - q.y) > 1 ||
      dx * Math.sin(yaw) - dz * Math.cos(yaw) < 0.6 * Math.sqrt(d2)
    )
      return
    greeted = true
    host.hello = 2.15
    say(host, call)
  }
  function canJoin(body, p) {
    if (body !== host.body || host.hit || host.wet || !body.group.visible) return false
    const q = body.pos
    // A car can knock a resident out of the water court. Keep the ordinary
    // conversation available until she returns to the fountain apron.
    return (
      Math.abs(p.y - q.y) < 1 &&
      Math.hypot(q.x - lilit.x, q.z - lilit.z) < 0.8 &&
      Math.hypot(q.x - p.x, q.z - p.z) < joinRadius
    )
  }
  return { host, approach, canJoin }
}
