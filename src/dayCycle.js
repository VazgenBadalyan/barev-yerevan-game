// A full city day takes 32 minutes of unpaused play. The show is a temporary override.
const stops = [9 * 60, 14 * 60, 18 * 60 + 42, 21 * 60]
const names = ['Morning', 'Afternoon', 'Golden hour', 'Night']
const smooth = (a, b, v) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export function cityClock() {
  return {
    minutes: stops[2],
    index: 2,
    names,
    morning: 0,
    noon: 0,
    darkness: 0,
    skip() {
      this.minutes = stops[(this.index + 1) % stops.length]
      this.advance(0)
      return names[this.index]
    },
    advance(dt) {
      this.minutes = (this.minutes + dt * 0.75) % 1440
      const h = this.minutes / 60
      this.index = h < 6 || h >= 20.5 ? 3 : h < 11 ? 0 : h < 17 ? 1 : 2
      this.darkness = 1 - smooth(5, 7, h) + smooth(18.8, 21, h)
      this.morning = (1 - this.darkness) * (1 - smooth(9.5, 12, h))
      this.noon = smooth(9.5, 12, h) * (1 - smooth(15.5, 18.6, h))
    },
    time(show) {
      const m = show ? stops[3] : Math.floor(this.minutes)
      return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')
    },
  }
}
