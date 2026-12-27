import './animalName.css'
import { Vector3 } from 'three'

// Many dogs of the centre have a name that the whole street knows. It appears over them
// when you stand close and look at them for a moment.
export function animalName(parent, camera) {
  const box = document.createElement('div')
  box.className = 'animalName'
  box.translate = false
  box.hidden = true
  parent.append(box)
  const at = new Vector3()
  let who = null, seen = 0, high = 0
  return function update(dt, animal, hide = false) {
    const next = hide ? null : animal
    if (next && next !== who && seen <= 0) {
      who = next
      high = 0
      const names = who.plan.name
      box.textContent = names[document.documentElement.lang] ?? names.en
    }
    // Comes softly, goes softly.
    seen = Math.max(0, Math.min(1, seen + (next && next === who ? dt * 1.8 : -dt * 3.5)))
    if (!seen || !who) {
      if (!box.hidden) box.hidden = true
      who = seen ? who : null
      return
    }
    const tall = who.high * (who.weight > 0.5 && who.name !== 'sit' ? 1.05 : 1.55) + 0.16
    high = high ? high + (tall - high) * Math.min(1, dt * 4) : tall
    at.set(who.x, who.y + high, who.z).project(camera)
    const x = innerWidth * 0.5 * (1 + at.x), y = innerHeight * 0.5 * (1 - at.y)
    box.hidden = at.z <= -1 || at.z >= 1 || x < 40 || x > innerWidth - 40 || y < 72 || y > innerHeight - 38
    if (box.hidden) return
    box.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-100%)`
    box.style.opacity = seen * seen * (3 - 2 * seen)
  }
}
