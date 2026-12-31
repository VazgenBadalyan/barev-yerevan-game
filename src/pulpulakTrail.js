import { walkingLeg } from './driveRoute.js'
import { nearestTap, springs } from './invitations.js'

// Pavements and crossings around the museum. The final point on each
// walk faces the spout, outside its collision radius.
const abovyan = 11495546096
const aram = 5619162222
const legs = [
  [springs.id, abovyan, -Math.PI / 2, 2.42,
    [[-6139, 3670], [-6137, 3665], [-6146, 3657], [-6130.12, 3645]]],
  [abovyan, aram, 0.78, 1.6,
    [[-6107, 3615], [-6098.6, 3606.5], [-6086.9, 3617.3], [-6003, 3689], [-5979, 3718], [-5976.6, 3736.52]]],
]
const distance = (p, q) => Math.hypot(p.x - q.x, p.z - q.z)
export const tapRange = (q) => q.seven ? 2.84 : 2.156
export const tapName = (q) => q.seven ? 'Seven Springs' : q.street || 'Pulpulak'

export function fountainWalk(p, from, to) {
  const leg = legs.find(([a, b]) => a === from?.id && b === to.id)
  if (!leg || distance(p, from) > tapRange(from)) return
  const [, , exit, radius, path] = leg
  const walk = [{ x: p.x, z: p.z }]
  // Approach from any bowl. Walk around the stone, never through it.
  const angle = Math.atan2(p.x - from.x, p.z - from.z)
  const turn = Math.atan2(Math.sin(exit - angle), Math.cos(exit - angle))
  const steps = Math.ceil(Math.abs(turn) / 0.55)
  for (let i = 0; i <= steps; i++) {
    const a = angle + turn * i / (steps || 1)
    walk.push({ x: from.x + radius * Math.sin(a), z: from.z + radius * Math.cos(a) })
  }
  for (const [x, z] of path) walk.push({ x, z })
  const end = walk.at(-1)
  end.visit = true
  return { walk, drop: walk[0], yaw: Math.atan2(to.x - end.x, end.z - to.z), pitch: -0.18 }
}

// The selected route owns the active trail. Selecting another destination
// pauses it without turning a casual drink into a mission or changing the map.
export function pulpulakTrail(book, nav, guide, travel) {
  let next = null, last = null, jumps = 0, jumped = false, path = null
  const active = () => !!next && !!nav.destination?.water
  const stars = () => Math.max(1, 3 - jumps)
  function show(p) {
    // Rejoin the same pavement after pausing halfway. An off-route player
    // keeps normal map directions and full steering.
    let directions = fountainWalk(p, last, next)
    if (!directions && path && distance(p, next) > tapRange(next)) {
      const walk = walkingLeg(p, path.drop, path.walk)
      if (walk) directions = { ...path, drop: walk[0], walk }
    }
    if (directions) path = directions
    const route = { ...directions, x: next.x, z: next.z, lookout: next, water: true }
    nav.select(route, tapName(next))
    if (route.walk) guide.start(route)
  }
  return {
    get pending() { return !!next },
    get active() { return active() },
    get target() { return next && tapName(next) },
    get stars() { return stars() },
    tip(p, driving) {
      const d = distance(p, next)
      if (driving) return d < 12 ? 'Stop and get out to drink' : null
      if (d < tapRange(next)) return 'E  Drink   ·   J  Trail options'
      if (guide.active) return 'Hold W to follow   ·   Shift to sprint'
      if (d < 55) return 'Follow the marker   ·   J  Trail options'
      return null
    },
    canJump(near) {
      return !!next && !next.walkUp && book.drank.size > 0 && !jumped && near !== next
    },
    travelTarget(action, near) {
      if (action === 'leave') return
      if (!next || action === 'restart') {
        const first = !next && !book.done.has('water') && near
        if (!first && near !== springs) return springs
      } else if (action === 'jump' && this.canJump(near)) return next
    },
    choose(action, p, near) {
      if (action === 'leave') {
        if (active()) nav.select(null, '')
        return 'Trail paused   ·   J to resume'
      }
      const target = this.travelTarget(action, near)
      let message = next && !active() ? 'Trail resumed' : undefined
      if (!next || action === 'restart') {
        if (next) message = 'Trail restarted   ·   Seven Springs'
        book.drank.clear()
        jumps = 0
        jumped = false
        last = path = null
        next = target || near || springs
        if (target) travel(target)
      } else if (target) {
        message = 'Fast travel   ·   −1 ★'
        jumps++
        jumped = true
        path = last = null
        travel(next)
      } else if (active() && guide.active) return
      show(p)
      return message
    },
    drink(q, p) {
      if (!active()) {
        const invite = q.seven && !next && !book.done.has('water') ? '   ·   J for the trail' : ''
        return { message: (q.seven ? 'Seven Springs' : 'Սառը ջուր') + '   ·   18 s sprint boost' + invite }
      }
      if (book.drank.has(q.id)) return { message: 'Already visited   ·   Find another fountain' }
      const first = book.drink(q)
      if (book.drank.size === 3) {
        next = last = path = null
        nav.select(null, '')
        const rating = stars()
        return {
          first, stars: rating,
          message: '★'.repeat(rating) + '☆'.repeat(3 - rating) + '   Ապրե՛ս։   3 / 3 fountains' + (first ? '   ·   +֏ 700' : ''),
        }
      }
      path = null
      last = q
      jumped = false
      next = nearestTap(p, book.drank)
      show(p)
      return { message: 'Սառը ջուր   ·   18 s sprint boost' }
    },
  }
}
