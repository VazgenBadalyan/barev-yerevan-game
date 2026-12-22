// Positive x runs towards the south goal. The shot result is resolved
// at the line, independent of the rendered frame rate.
export const mark = 41.5,
  ballRadius = 0.111
export function shot(direction, pitch) {
  const speed = 22,
    angle = Math.min(0.63, Math.max(0.046, 0.215 + pitch * 0.89))
  return {
    x: mark,
    y: 0.033 + ballRadius,
    z: 0,
    vx: speed * Math.cos(angle) * Math.cos(direction),
    vy: speed * Math.sin(angle),
    vz: speed * Math.cos(angle) * Math.sin(direction),
    time: 0,
  }
}
export function playShot(b, dt) {
  let event = ''
  while (dt > 1e-7) {
    const t = Math.min(dt, 1 / 120)
    dt -= t
    b.time += t
    const damp = Math.exp(-t * 0.133)
    b.vx *= damp
    b.vz *= damp
    b.vy = b.vy * damp - 9.81 * t
    const last = b.x
    b.x += t * b.vx
    b.y += t * b.vy
    b.z += t * b.vz
    if (b.y < 0.033 + ballRadius) {
      b.y = 0.033 + ballRadius
      b.vy = -b.vy * 0.47
      b.vx *= 0.817
      b.vz *= 0.817
    }
    if (!b.result) {
      const posts = Math.abs(Math.abs(b.z) - 3.66) < ballRadius + 0.061 && b.y < 2.62
      const bar = Math.abs(b.y - 2.48) < ballRadius + 0.061 && Math.abs(b.z) < 3.74
      if ((posts || bar) && Math.abs(b.x - 52.5) < 0.157) {
        event = posts ? 'Off the post' : 'Off the bar'
        b.vx *= -0.58
      } else if (last <= 52.5 + ballRadius && b.x > 52.5 + ballRadius) {
        event =
          b.y < 2.44 - ballRadius + 0.033 && Math.abs(b.z) < 3.66 - ballRadius
            ? 'Goal'
            : b.y > 2.4
              ? 'Over the bar'
              : 'Wide'
      } else if (b.time > 1.49) event = 'Wide'
      if (event) b.result = event
    }
    if (b.result === 'Goal') {
      if (b.x > 54.07) {
        b.vx = -Math.abs(b.vx * 0.138)
        b.x = 54.07
        b.vy *= 0.214
      }
      if (Math.abs(b.z) > 3.546) {
        b.z = Math.sign(b.z) * 3.546
        b.vz *= -0.24
      }
      if (b.y > 2.36) {
        b.y = 2.36
        b.vy = -Math.abs(b.vy * 0.16)
      }
    }
  }
  return event
}
