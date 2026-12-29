import { westSites } from './kondPlan.js'
import { frame, yard } from './sites.js'
import { campusTap } from './campusCourt.js'
import { courtTap } from './abovyanCourt.js'
import sites from './drinkingWater.json' with { type: 'json' }
import walkUps from './walkUpWater.json' with { type: 'json' }
import { cityPoint } from './republicPlan.js'
import { water } from './aznavourPlan.js'
import { springs as yardSprings } from './yerazYards.js'
export const taps = sites.map(([id, x, z, street]) => ({
  id,
  x: x - 6000,
  z: z + 3000,
  street,
  seven: id === 663429310,
}))
// Sidewalks and narrow lanes may have a clear approach on only one side.
// They serve drinks and count on an active trail, but aren't fast-travel targets.
for (const [id, x, z, street] of walkUps)
  taps.push({ id, x: x - 6000, z: z + 3000, street, walkUp: true })
// Northern Avenue has its own, a long stone with seven mouths beside Europe Square.
taps.push({ id: 10916150756, x: -6025.2, z: 3318.4, street: 'Northern Avenue', walkUp: true })
// Fountains in the yards of Yeraz, placed from a second map.
export const yerazTaps = yardSprings.map(([id, u, v]) => ({
  id,
  ...yard.world(u, v),
  street: 'Nikoghayos Adonts Street',
  walkUp: true,
}))
taps.push(...yerazTaps)
// A photo-located carved fountain. Keep it separate from imported map IDs.
taps.push(courtTap, campusTap)
taps.unshift({ ...water.origin, id: 0, street: 'Aznavour Square', existing: true })
// Snap the map node to the centre of the seven existing bowls on the plaza.
export const springs = Object.assign(
  taps.find((q) => q.seven),
  cityPoint(-33.3, -141.6),
  { existing: true },
)
// Fixtures are rounded to decimetres in the main map. The finer OSM
// survey can round either way at a half-decimetre, so compare by position.
export const workingTap = (x, z) => taps.some((q) => Math.abs(q.x - x) < 0.15 && Math.abs(q.z - z) < 0.15)
export function nearestTap(p, except) {
  let best = null,
    gap = Infinity
  for (const q of taps) {
    if (except && (q.walkUp || except.has(q.id))) continue
    const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2
    if (d < gap) {
      gap = d
      best = q
    }
  }
  return best
}
function stop(x, z, u, v, pitch = 0.11) {
  return { x: x - 6000, z: z + 3000, visit: true, pitch, yaw: Math.atan2(u - x, z - v) }
}
export const nardiTable = { x: -6057, z: 3716 }
// Wedding Express drops you by the curb. Walkers can also enter through
// any of the five glass doors, across the forecourt from the drop-off.
const dvin = westSites.find((q) => q.key === 'dvin')
const lobby = frame(dvin.x - 6000, dvin.z + 3000, dvin.angle)
function atDvinDoor(p) {
  if (Math.abs(p.x - lobby.origin.x) > 9 || Math.abs(p.z - lobby.origin.z) > 9) return false
  const { x, z } = lobby.local(p.x, p.z)
  return Math.abs(x) < 5.6 && z >= 0 && z < 5
}
export const invitations = [
  {
    id: 'nardi',
    title: 'Courtyard nardi',
    hint: 'Join the game behind the History Museum.',
    place: nardiTable,
    spot: stop(-55.25, 714.15, -56.52, 716.59, -0.13),
    greeting: 'Areg   “Բարև, ջան։ I saved you a seat.”',
    prompt: 'Play short or long nardi',
  },
  { id: 'khinkali', title: 'Khinkali with Armen', hint: 'Walk into Lavash and join Armen at his table.' },
  {
    id: 'wedding',
    title: 'A wedding at Dvin',
    hint: 'Join the kochari, eat khorovats, toast the couple and cut the cake.',
    spot: stop(dvin.u, dvin.v, dvin.x, dvin.z, dvin.pitch),
    door: lobby.world(0, 2.2),
    greeting: 'Mane   “You made it! Come in, the band’s playing.”',
    prompt: 'Join the wedding at Dvin',
  },
  {
    id: 'water',
    title: 'Pulpulak trail',
    hint: 'Drink from three different fountains. Start at Seven Springs.',
  },
  { id: 'paws', title: 'Water for a friend', hint: 'Feed a street dog and walk to the nearest pulpulak together.' },
]
export function invitationAt(p) {
  return invitations.find((q) => {
    if (!q.prompt) return false
    if (q.id === 'wedding' && atDvinDoor(p)) return true
    // Nardi starts at the board from any side, even away from the arrival spot.
    const c = q.place ?? q.spot
    return Math.abs(p.x - c.x) < 4 && Math.hypot(p.x - c.x, p.z - c.z) < 3.6
  })
}
// The book is local to a play session. A replay can never pay twice.
export function stampBook() {
  const done = new Set(),
    drank = new Set()
  return {
    done,
    drank,
    stamp(id) {
      if (done.has(id) || !invitations.some((q) => q.id === id)) return false
      done.add(id)
      return true
    },
    drink(q) {
      if (!q) return false
      drank.add(q.id)
      return drank.size === 3 && this.stamp('water')
    },

  }
}
