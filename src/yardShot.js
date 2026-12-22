import { frame, hill } from './sites.js'
import { pitch, throwMark } from './marketQuarter.js'

export const basketCourts = [
  { pitch, throwMark, hoop: 9.36 },
  ...[-1, 1].map((s) => {
    const p = hill.world(86, 116.52)
    const court = frame(p.x, p.z, hill.angle + (s * Math.PI) / 2)
    return { pitch: court, throwMark: court.world(0, -6.76), hoop: 10.093 }
  }),
]
export function freeThrows() {
  let location = basketCourts[0]

  let time = null,
    flight = null,
    streak = 0,
    hold = null
  const nearby = (p) =>
    basketCourts.find(
      ({ throwMark: m }) => Math.abs(p.x - m.x) < 1.45 && Math.hypot(p.x - m.x, p.z - m.z) < 1.45,
    )
  const zone = (p) => !!nearby(p)
  const power = (t) => Math.cos((t - time) * 3.57)
  return {
    zone,
    angle(p) {
      return nearby(p)?.pitch.angle
    },
    get court() {
      return location.pitch
    },
    hint(t) {
      if (flight) return 'Free throw · ' + streak + ' in a row'
      if (time == null) return 'Take a free throw'
      return (
        'Shoot on green  <i class="throwGauge"><b style="left:' +
        Math.round(50 + 48 * power(t)) +
        '%"></b></i>'
      )
    },
    tap(p, t) {
      if (flight || !zone(p)) return
      if (time == null) {
        location = nearby(p)
        time = t
        hold = location.pitch.local(p.x, p.z)
        return
      }
      const { x, z } = location.pitch.local(p.x, p.z),
        offset = power(t)
      flight = { x, z, start: t + 0.18, offset, hit: Math.abs(offset) <= 0.225 }
      time = null
    },
    update(p, t, enabled) {
      const { throwMark } = location
      if (!enabled || nearby(p) !== location) time = null
      if (time != null) hold = location.pitch.local(p.x, p.z)
      if (flight?.done && t - flight.start > 1.9) flight = null
      if (!enabled || Math.abs(throwMark.x - p.x) > 24 || Math.abs(throwMark.z - p.z) > 24) {
        flight = null
        streak = 0
      }
      if (!flight || flight.done || t - flight.start < 1.03) return null
      flight.done = true
      streak = flight.hit ? streak + 1 : 0
      return { hit: flight.hit, streak, reward: streak && streak % 3 === 0 ? 500 : 0 }
    },
    pose(t, player) {
      if (time != null) player.shoot(Math.min(1, (t - time) * 5), 0)
      if (flight && t < flight.start + 0.42)
        player.shoot(Math.min(1, (flight.start + 0.42 - t) * 3.3), Math.min(1, 1 + (t - flight.start) / 0.18))
    },
    ball(t) {
      if (time != null) return [hold.x, 1.63, hold.z - 0.422]
      if (!flight) return null
      const { x, z, start, offset, hit } = flight,
        f = (t - start) / 1.03
      if (f < 0) return [x, 1.96 + ((1.03 * f) / 0.18) * 0.33, z - 0.38 + ((1.03 * f) / 0.18) * 0.042]
      if (f > 1.84) return null
      const u = Math.min(1, f),
        dt = Math.max(0, f - 1) * 1.03
      const dx = (hit ? 0.32 : 0.98) * offset
      const y = 1.96 + 1.09 * u + 5.19 * u * (1 - u)
      // A miss rebounds from the board. A made shot drops through the net.
      return [
        x * (1 - u) + dx * u + dx * dt,
        Math.max(0.12, y - (hit ? 3.97 : 0.6) * dt - 4.905 * dt * dt),
        (z - 0.38) * (1 - u) - location.hoop * u + (hit ? -0.48 : 1.84) * dt,
      ]
    },
  }
}
export const gameOfThree = freeThrows()
