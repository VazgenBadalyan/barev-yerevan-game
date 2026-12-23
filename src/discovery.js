import { english } from './words.js'
import { Vector3 } from 'three'
import { ground } from './terrain.js'
import { bakery } from './cakePlan.js'
import { lavashEntrance } from './diningPlan.js'
import { tapRange } from './pulpulakTrail.js'
import { lavashDoor } from './sites.js'
import { invitations, nearestTap } from './invitations.js'

// One unobstructed invitation at a time. Never mark a counter through a wall.
export function discovery(hud, camera, streets, book) {
  const marker = document.createElement('div')
  marker.id = 'invitationHint'
  marker.hidden = true
  hud.append(marker)
  const pos = new Vector3(),
    view = new Vector3(),
    ray = new Vector3()
  const sites = [{ place: bakery.origin, name: 'Wedding Express', id: 'cake' }]
  for (const q of invitations) {
    const place = q.id === 'khinkali' ? lavashDoor : q.place ?? q.spot
    if (!place) continue
    sites.push({ place, name: q.title, id: q.id })
    if (q.door) sites.push({ place: q.door, name: q.title, id: q.id })
  }
  let next = 0
  return (p, hidden, time) => {
    if (hidden) {
      marker.hidden = true
      return
    }
    if (time < next) return
    next = time + 0.045
    let best = 23,
      label = '',
      left,
      top
    function check(q, name, id) {
      if (!q || (id !== 'water' && book.done.has(id))) return
      if (id === 'khinkali' && lavashEntrance(p)) return
      const d = Math.hypot(q.x - p.x, q.z - p.z)
      if (d > best || d < (id === 'water' ? tapRange(q) : 3.68)) return
      pos.set(q.x, ground(q.x, q.z) + (id === 'water' ? 1.55 : 2.08), q.z)
      view.copy(pos).project(camera)
      if (view.z >= 1 || view.z < 0 || Math.abs(view.x) > 0.72 || view.y > 0.55 || view.y < -0.49) return
      ray.subVectors(pos, camera.position)
      const length = ray.length()
      if (streets.rayDistance(camera.position, ray.normalize(), length) < length - 0.5) return
      label = name + '   ·   ' + Math.ceil(d) + ' m'
      left = (view.x + 1) * 50
      top = (1 - view.y) * 50
      best = d
    }
    for (const q of sites) check(q.place, q.name, q.id)
    const tap = nearestTap(p)
    check(tap, tap.seven ? 'Seven Springs' : 'Pulpulak', 'water')
    marker.hidden = !label
    if (label) {
      if (english(marker) !== label) marker.textContent = label
      marker.style.left = left + '%'
      marker.style.top = top + '%'
    }
  }
}
