import { parliament } from './kozernPlan.js'

// The open-day promenade is ten metres wide. Keep the game away from
// both the open gate leaves and the stairs leading to the chamber.
export function atBike(p) {
  const { x, z } = parliament.local(p.x, p.z)
  return Math.abs(x - 0.84) < 4.9 && z >= 96 && z <= 109
}
export const stride = 1.55
export const rideTime = 5 * stride
export function bikeLeg(phase) {
  // Foot sits on the ball of the pedal. Solve the upper and lower
  // links independently for each pedal, keeping the sole level.
  const y = 0.368 + 0.145 * Math.cos(phase),
    z = 0.128 + 0.145 * Math.sin(phase)
  const dy = 0.946 - 0.073 - y - 0.102,
    dz = z - 0.098 + 0.027
  const a = Math.hypot(0.412, 0.006),
    b = Math.hypot(0.365, 0.016)
  const d = Math.min(a + b - 0.001, Math.hypot(dy, dz))
  const knee = Math.acos((d * d - a * a - b * b) / (2 * a * b))
  const thigh = Math.atan2(dz, dy) + Math.acos((a * a + d * d - b * b) / (2 * a * d))
  const upper = -thigh + Math.atan2(0.006, 0.412)
  const lower = knee - Math.atan2(0.006, 0.412) - Math.atan2(0.016, 0.365)
  return { y, z, upper, lower, foot: -upper - lower }
}
export const crowdMoment = (t) => 0.5 - 0.5 * Math.cos(t * 2.04)
export const sauceMoment = (t) => 0.5 + 0.5 * Math.sin(3.7 * t - 0.94)
export function bikeRound() {
  let best = 0
  const s = { phase: 'off', t: 0 }
  const next = (phase) => {
    s.phase = phase
    s.t = 0
  }
  const start = () => {
    Object.assign(s, { hits: 0, tries: 0, framed: false, clean: false, paid: 0, result: 0 })
    next('ride')
  }
  function tick(dt) {
    s.t += dt
    if (s.phase === 'ride') {
      const slot = Math.min(4, Math.floor(s.t / stride))
      if (s.tries < slot) s.tries = slot
      if (s.t >= rideTime) next('selfie')
    } else if (s.phase === 'bite' && s.t >= 2.85) {
      s.result = 100 * s.hits + 250 * Number(s.framed) + 250 * Number(s.clean)
      s.paid = Math.max(0, s.result - best)
      best = Math.max(best, s.result)
      next('done')
    }
  }
  function tap() {
    if (s.phase === 'ride') {
      const slot = Math.floor(s.t / stride)
      if (s.tries > slot) return
      s.tries = slot + 1
      if (Math.abs(s.t / stride - slot - 0.5) < 0.175) {
        s.hits++
        return 'hit'
      }
      return 'miss'
    }
    if (s.phase === 'selfie' && s.t >= 0.62) {
      s.framed = crowdMoment(s.t) > 0.76
      next('sauce')
      return 'capture'
    }
    if (s.phase === 'sauce' && s.t > 0.35) {
      s.clean = Math.abs(sauceMoment(s.t) - 0.5) < 0.18
      next('bite')
      return 'bite'
    }
    if (s.phase === 'done') start()
  }
  return { s, start, tap, tick, stop: () => next('off') }
}
