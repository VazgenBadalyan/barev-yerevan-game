import { grill } from './hillsidePlan.js'
import { elevation } from './elevation.js'

export const brazier = { ...grill.world(0, 1.71), y: elevation(grill.origin.x, grill.origin.z) + 1.16 }
export function atGrill(p) {
  if (Math.abs(p.x - brazier.x) > 6 || Math.abs(p.z - brazier.z) > 6) return false
  const { x, z } = grill.local(p.x, p.z)
  return Math.abs(x) < 2.79 && z >= 2.12 && z < 6.4
}
// Fire can be cooled by an ordinary water jet. Both camera and nozzle
// trace against this zone with the nearest obstruction as the range limit.
export function sprayCoals(origin, dir, range) {
  const dx = brazier.x - origin.x,
    dz = brazier.z - origin.z
  if (Math.abs(dx) > range + 1 || Math.abs(dz) > range + 1) return null
  const dy = brazier.y - origin.y,
    t = dx * dir.x + dy * dir.y + dz * dir.z
  if (t <= 0 || t > range + 0.025) return null
  const p = grill.local(origin.x + t * dir.x, origin.z + t * dir.z)
  return Math.abs(p.x) < 1.1 && p.z > 0.92 && p.z < 2.04 && Math.abs(dy - t * dir.y) < 0.532 ? t : null
}
export function cookout() {
  let start = 0,
    phase = 'idle',
    turned = -10,
    steam = -10,
    round = 0,
    score = 0
  const progress = (t) => (t - start) / (round ? 2.38 : 3.12)
  const reset = () => {
    phase = 'idle'
    score = round = 0
    turned = steam = -10
  }
  return {
    get phase() {
      return phase
    },
    get round() {
      return round
    },
    get flipped() {
      return turned
    },
    get steam() {
      return steam
    },
    get active() {
      return phase !== 'idle'
    },
    heat(t) {
      return phase === 'flare' ? 1 : phase === 'turn' ? progress(t) : 0
    },
    hint(t) {
      if (phase === 'flare') return 'Spray the coals'
      if (phase === 'served') return 'Անուշ լինի՜'
      if (phase !== 'turn') return 'Grill khorovats'
      const position = Math.floor(Math.max(0, Math.min(100, progress(t) * 100)))
      return (
        'Turn on green  ·  ' +
        (round + 1) +
        '/2  <i class="throwGauge"><b style="left:' +
        position +
        '%"></b></i>'
      )
    },
    tap(t) {
      if (phase === 'idle') {
        phase = 'turn'
        start = t
        return
      }
      if (phase !== 'turn') return
      const fraction = progress(t)
      if (fraction < 0.39) return { text: 'Too soon! Let it brown.' }
      if (fraction > 0.61) {
        reset()
        return { text: 'A little too crisp. Try another skewer!' }
      }
      score += Math.round(100 * (1 - Math.abs(fraction - 0.5) / 0.11))
      turned = start = t
      if (round === 0) {
        phase = 'flare'
        return { text: 'Flare-up! Spray the coals with K.' }
      }
      phase = 'served'
      const reward = 500 + Math.max(0, score) * 5
      return { text: 'Անուշ լինի՜   ·   +֏' + reward.toLocaleString('en-US'), reward }
    },
    splash(t) {
      steam = t
      if (phase !== 'flare' || t - start >= 5) return
      start = t
      round = 1
      phase = 'turn'
      return { text: 'One last turn on green!' }
    },
    update(t, near) {
      if (phase === 'idle') return
      if (!near || (phase === 'served' && t - start > 2)) {
        reset()
        return
      }
      if ((phase === 'flare' && t - start >= 5) || (phase === 'turn' && progress(t) > 0.77)) {
        reset()
        return { text: 'A little too crisp. Try another skewer!' }
      }
    },
  }
}
export const khorovats = cookout()
