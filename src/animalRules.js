// The rules of petting, feeding and leading street animals. Plain numbers, no pictures.
const { hypot, min, max } = Math

// How near he has to be to stroke and to feed, and how long an animal remembers him (s).
export const reach = { pet: 2.4, feed: 5.5, known: 480 }

// What the prompts say. A dog the street has a name for is called by it.
export const callIt = (a) => a.plan.name?.en ?? (a.body === 'kitten' ? 'the kitten' : a.facts.cat ? 'the cat' : 'the dog')
// Does it let itself be stroked now?
export function mayPet(a, time = 0) {
  if (a.care || a.perch != null || a.leap || a.speed > 0.7) return false
  if (['flee', 'drinking', 'leap'].includes(a.doing)) return false
  if ((a.sulks ?? 0) > time) return false
  if (a.facts.cat) return (a.temper === 'tame' || a.known) && a.name !== 'curl' && a.name !== 'side'
  return (a.temper !== 'shy' || a.known) && a.name !== 'side' && a.name !== 'curl'
}
export const mayFeed = (a) => !a.care && a.perch == null && !a.leap && !(a.full > a.world.time) && a.doing !== 'flee' && a.doing !== 'drinking'

// Is the way across free for the next seconds? Whoever is further away has the time to brake
// for it. cars: [{ x, z, vx, vz }]; from a to b at this pace.
export function gapFor(cars, a, b, pace, room = 2.9, soon = 2.6) {
  const l = hypot(b.x - a.x, b.z - a.z), lasts = min(soon, l / pace + 1)
  for (const c of cars) {
    const v = hypot(c.vx, c.vz)
    for (let t = 0; t <= lasts; t += 0.25) {
      const k = min(1, (t * pace) / l), x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k
      // A car may also be quicker or slower than now.
      for (const s of v > 1 ? [0.75, 1, 1.2] : [1]) if (hypot(c.x + c.vx * s * t - x, c.z + c.vz * s * t - z) < (v > 1 ? room : 2)) return false
    }
  }
  return true
}

// Which dog next: the nearest one, but not one he has already helped while others are left.
export function nextDog(list, p, helped = new Set()) {
  const fresh = list.filter((q) => !helped.has(q.name.en))
  let best = null, least = Infinity
  for (const q of fresh.length ? fresh : list) {
    const d = hypot(q.come[0][0] - p.x, q.come[0][1] - p.z)
    if (d < least) (least = d), (best = q)
  }
  return best
}
export const starsFor = (left) => max(1, 3 - left)
