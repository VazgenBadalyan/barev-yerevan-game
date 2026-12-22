// Each sample is a droplet at a particular age. Use the nozzle speed
// and orientation at launch so a pressure change travels along the jet.
const tau = Math.PI * 2
export const gravity = 9.81
export function flight(v, age) {
  return age * (v - 0.5 * gravity * age)
}
export function signature(t, sector, i) {
  const swing = Math.sin(t * 1.53 + i * 0.57)
  const phase = (t * Math.PI) / 12
  return (
    3.1 +
    1.61 * swing +
    1.41 * Math.sin(phase * 3 + (sector * Math.PI) / 2) +
    0.78 * Math.cos(t * 4.16 + i * 0.26)
  )
}
export function fountains() {
  const history = Array.from({ length: 4 }, () => new Float32Array(240))
  const times = [-90, -90, -90, -90]
  let prev = -1
  return {
    times,
    play(i, t) {
      if (i >= 0 && i < 4) times[i] = t
    },
    update(t, beat) {
      const now = Math.floor(t * 60)
      for (let k = prev + 1; k <= now; k++)
        for (let i = 0; i < 4; i++) {
          const dt = k / 60 - times[i]
          history[i][k % 240] =
            2.08 * beat + (dt >= 0 && dt < 0.92 ? 6.89 * Math.sin((Math.PI * (dt + 0.14)) / 1.06) : 0)
        }
      prev = now
    },
    jet(t, i, j, group, life, out) {
      const age = life * 3.43,
        at = t - age
      const sector = i % 4,
        power = at <= 0 ? 0 : history[sector][Math.floor(at * 60) % 240]
      const ring = group === 0,
        fan = group === 1
      const angle = (tau * i) / (ring ? 52 : fan ? 32 : 16)
      const depth = ring ? 7.45 : fan ? 5.22 : 1.2
      const swirl = Math.sin(0.76 * at + angle * 3)
      const high = ring
        ? signature(at, sector, i)
        : fan
          ? 2.21 + 1.41 * swirl
          : 5.12 + 2.92 * Math.cos(1.024 * at + angle * 2)
      const speed = Math.sqrt(2 * gravity * Math.max(0.5, high + power * (fan ? 0.78 : 1)))
      const v = ring ? -1.87 - 1.96 * Math.sin(at * 1.2) : fan ? 1.02 : 1.008
      const u = ring ? 1.48 * swirl : fan ? 1.21 * Math.cos(1.8 * at) : 0.89
      const jitter = age * age * 0.102
      const r = depth + age * v + Math.sin(j * 237.03 + i) * jitter
      const d = age * u + Math.cos(j * 91.33 - i * 27) * jitter
      out[0] = r * Math.cos(angle) - d * Math.sin(angle)
      out[1] = flight(speed, age) + Math.sin(j * 22.774 + i) * jitter
      out[2] = r * Math.sin(angle) + d * Math.cos(angle)
      out[3] = power
      return out
    },
  }
}
