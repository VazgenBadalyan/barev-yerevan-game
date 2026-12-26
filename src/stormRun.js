// The rules of "Thunderstorm accelerator". No pictures here, so tests can play it.
//
// A cosmic particle hits an atom of the air and becomes a shower of many. The counts
// in the detectors tell where it came down. A thundercloud works the other way: its
// field speeds up electrons, the counters climb for some minutes, and a lightning
// stroke can end it at once. The game squeezes these minutes into seconds.
import { chance } from './aragatsGround.js'
import { detectors } from './stationArray.js'

const { exp, floor, hypot, max, min, PI, sin, cos } = Math
export const close = 24, quick = 50, enough = 0.7, green = [68, 112]
// Boxes a short run away from the house, down the slope.
const weak = [12, 7, 13, 14, 10]

export function shower(seed) {
  const box = detectors.find((d) => d.id === weak[seed % weak.length]), off = 15 + chance(seed, 602) * 6
  // The silent box must be the closest, with another one not far behind it.
  let best = null
  for (let k = 0; k < 24; k++) {
    const a = (chance(seed, 601) + k / 24) * PI * 2, x = box.x + cos(a) * off, z = box.z + sin(a) * off
    const next = min(...detectors.filter((d) => d !== box).map((d) => hypot(d.x - x, d.z - z)))
    if (next > off + 4 && (!best || next < 40 || next < best.next)) best = { x, z, next }
    if (best?.next < 40) break
  }
  const { x, z } = best, counts = detectors.map((d, i) => (d === box ? 0 : floor(1400 * exp(-hypot(d.x - x, d.z - z) / 30) * (0.92 + chance(seed, i, 603) * 0.16))))
  return { x, z, counts, silent: detectors.indexOf(box) }
}
const names = [['east', 1, 0], ['west', -1, 0], ['south', 0, 1], ['north', 0, -1]]
export const towards = (dx, dz) => names.map(([n, x, z]) => [n, x * dx + z * dz]).sort((a, b) => b[1] - a[1])[0][0]

export function stormRun() {
  const s = { phase: '', seed: 0, tries: 0, wrong: 0, balls: 0, repair: 0, dark: 0, heat: null, tap: false, coughs: 0, burst: 0, end: 0, saved: 0, stars: null, air: null }
  const go = (from, to) => s.phase === from && !!(s.phase = to)
  return {
    s,
    begin() {
      const seed = s.air ? s.seed + 1 : s.seed
      Object.assign(s, { phase: 'balls', seed, tries: 0, wrong: 0, balls: 0, repair: 0, dark: 0, heat: null, tap: false, coughs: 0, burst: 0, end: 10 + chance(seed, 604) * 5, saved: 0, stars: null, air: shower(seed) })
    },
    // A break of the rack: how many balls came apart.
    split(n) {
      if (n < 6) return false
      s.balls = n
      return go('balls', 'centre')
    },
    // Where did it come down? Null when it is right, else how far off and which way.
    centre(x, z) {
      s.tries++
      const dx = s.air.x - x, dz = s.air.z - z, off = hypot(dx, dz)
      if (off <= close) {
        go('centre', 'silent')
        return null
      }
      return { off, way: towards(dx, dz) }
    },
    silent(i) {
      if (i !== s.air.silent) return !!(s.wrong++, false)
      return go('silent', 'repair')
    },
    fix() {
      return s.phase === 'repair' && ++s.repair >= 3 ? go('repair', 'calm') : false
    },
    blackout: () => go('calm', 'dark'),
    // The diesel: fuel, glow plugs, then the starter while they are hot but not burnt.
    diesel() {
      if (s.phase !== 'dark') return ''
      if (!s.tap) return (s.tap = true), 'tap'
      if (s.heat === null) return (s.heat = 20), 'heat'
      if (s.heat >= green[0] && s.heat <= green[1]) return go('dark', 'back'), 'runs'
      s.heat = null
      s.coughs++
      return 'coughs'
    },
    listen: () => go('back', 'burst'),
    // The share of extra particles right now, 0 to 1.
    get level() {
      const t = min(1, s.burst / s.end)
      return s.phase === 'burst' ? t * t * (3 - 2 * t) : 0
    },
    save() {
      if (s.phase !== 'burst') return false
      s.saved = this.level
      return this.rate()
    },
    rate() {
      s.stars = { shower: s.tries <= 2 && !s.wrong, power: s.dark <= quick, burst: s.saved >= enough }
      return go('burst', 'tea')
    },
    tick(dt) {
      if (s.phase === 'dark') {
        s.dark += dt
        if (s.heat !== null && (s.heat += dt * 21) > 112) {
          s.heat = null
          s.coughs++
          return 'burnt'
        }
      }
      if (s.phase === 'burst' && (s.burst += dt) >= s.end) {
        // The field is gone. Only the first part was written down by itself.
        s.saved = max(s.saved, 0.35)
        this.rate()
        return 'cut'
      }
      return ''
    },
    get total() {
      return s.stars ? +s.stars.shower + +s.stars.power + +s.stars.burst : 0
    },
    stop() {
      s.phase = ''
    },
  }
}
