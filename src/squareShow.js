import { inShahumyan } from './shahumyanPlan.js'
import { basin as pool, centre } from './republicPlan.js'
import { showMusic } from './sound.js'

import { winter } from './season.js'
import { cityClock } from './dayCycle.js'
const sky = cityClock()
if (winter.value) {
  sky.minutes = 20 * 60 + 19
  sky.advance(0)
}
export const daylight = {
  get minutes() {
    return sky.minutes
  },
  get index() {
    return sky.index
  },
  names: sky.names,
  morning: sky.morning,
  noon: sky.noon,
  skip: () => sky.skip(),
  // The time it was when the page had to open anew. No slow change from another one.
  resume(minutes) {
    sky.minutes = minutes
    sky.advance(0)
    evening.value = sky.darkness
    this.morning = sky.morning
    this.noon = sky.noon
  },
  time: (showing) => sky.time(showing),
}
export const evening = { value: sky.darkness }
export const pulse = { value: 0 }
export const show = { active: false }
export function nearSquare(p) {
  return Math.hypot(p.x - centre.x, p.z - centre.z) < 185
}
export function tickShow(p, dt, riding) {
  if (!nearSquare(p) && !inShahumyan(p)) show.active = false
  const d = Math.hypot(p.x - pool.x, p.z - pool.z)
  const level = show.active && !riding ? Math.max(0, Math.min(1, (167 - d) / 102)) : 0
  const beat = showMusic(level)
  pulse.value += (beat - pulse.value) * Math.min(1, dt * 13)
  if (!show.active) sky.advance(dt)
  const blend = (a, target) => a + Math.sign(+target - a) * Math.min(dt * 0.91, Math.abs(+target - a))
  evening.value = blend(evening.value, show.active ? 1 : sky.darkness)
  daylight.morning = blend(daylight.morning, show.active ? 0 : sky.morning)
  daylight.noon = blend(daylight.noon, show.active ? 0 : sky.noon)
}
