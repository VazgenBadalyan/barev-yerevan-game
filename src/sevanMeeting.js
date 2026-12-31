// In winter, in front of the Komitas Conservatory: the green car of Scream of Soul with its
// boot open and skates in it, and a guide who waits for everybody who wants to come along
// to Lake Sevan. Nothing of it is loaded before you are near.
import { frame } from './sites.js'
import { winter } from './season.js'
import { agreed, askedTwice } from './outingPlaces.js'
import { beanieOf, earned } from './redBeanie.js'
import { late } from './lateCode.js'

const carCode = late(() => import('./sevanMeetingCar.js'))

const { sin, cos, hypot } = Math
// On the wide pavement across the street, the front of the Conservatory behind it. The car
// looks south like the lane beside it, the boot is open to the north.
export const meeting = { x: -5866.4, z: 2757, yaw: -3.057 }
export const invite = 'Go skating on Lake Sevan'
const near = 95

export function sevanMeeting({ scene, streets, ground, phone, player, speak, go }) {
  if (!agreed.sevan) return { text: invite, go, tick: (p, dt, t, prompt) => prompt }
  const { x, z, yaw } = meeting, solid = { down: true }, fx = sin(yaw), fz = -cos(yaw)
  // Beside the open boot, a step onto the pavement (to the right of the car).
  const guideAt = { x: x - fx * 2.9 - fz * 1.0, z: z - fz * 2.9 + fx * 1.0 }
  streets.registerSite(frame(x, z, yaw), [{ x: 0, z: 0, w: 0.95, d: 2.35, y: 0, top: 1.9, of: solid }])
  let made = null, asked = askedTwice(), hello = false, season = null
  return {
    text: invite,
    go,
    // Once a picture. Gives the words for the prompt: its own when you stand there.
    tick(p, dt, t, prompt, free) {
      const d = hypot(p.x - x, p.z - z), here = !!winter.value && d < near
      solid.down = !winter.value || !made
      // The red hat from the lake stays on in town, as long as it is winter.
      if (winter.value !== season) {
        season = winter.value
        if (earned()) beanieOf(player).wear(!!season)
      }
      if (here && !asked) {
        asked = true
        carCode().then(({ meetingCar }) => (made = meetingCar({ scene, ground, phone, at: meeting, guideAt })), (error) => {
          // Without a connection he is simply not there yet.
          console.warn(error)
          setTimeout(() => (asked = false), 10e3)
        })
      }
      if (!made) return prompt
      made.group.visible = here
      if (!here) {
        hello = false
        return prompt
      }
      if (d < 40) made.crowd.update(dt, t, p)
      const close = hypot(p.x - guideAt.x, p.z - guideAt.z)
      const behind = hypot(p.x - x + fx * 3, p.z - z + fz * 3)
      if (close < 7 && free && !hello) {
        hello = true
        made.guide.wave = 2
        speak(made.guide, { hy: 'Բարև՛։ Գնո՞ւմ ենք Սևան', en: 'Hello! Shall we go to Sevan?' })
      }
      return free && (close < 2.8 || behind < 2.4) ? invite : prompt
    },
  }
}
