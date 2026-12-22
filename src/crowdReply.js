import './crowdReply.css'
import { Vector3 } from 'three'

// One caption per scene, even when a bucket catches a whole group.
export function crowdReply(parent, camera) {
  const box = document.createElement('div')
  const phrase = document.createElement('b'), gloss = document.createElement('span')
  box.className = 'crowdReply'
  box.hidden = true
  box.append(phrase, gloss)
  parent.append(box)
  const at = new Vector3()
  let speaker, line, left = 0
  function clear() {
    if (speaker) parent.classList.remove('hasReply')
    speaker = line = null
    left = 0
    box.hidden = true
  }
  function say(who, reply) {
    if (left > 0 && (line.mood === 'mad' || (left > 0.88 && reply.mood !== 'mad'))) return
    speaker = who
    line = reply
    left = reply.mood === 'mad' ? 2.35 : 1.92
    phrase.textContent = line.hy
    gloss.textContent = line.en
    box.classList.toggle('annoyed', reply.mood === 'mad')
  }
  function update(dt, hide = false) {
    if (!speaker) return
    if (hide || (left -= dt) <= 0) return clear()
    const body = speaker.body
    const pos = body?.pos || speaker
    at.set(pos.x, (pos.y || 0) + (body?.eyes || 1.64) + 0.39, pos.z).project(camera)
    const x = innerWidth * 0.5 * (1 + at.x), y = innerHeight * 0.5 * (1 - at.y)
    box.hidden = (body && !body.group.visible) || at.z <= -1 || at.z >= 1 ||
      x < 18 || x > innerWidth - 18 || y < 72 || y > innerHeight - 38
    parent.classList.toggle('hasReply', !box.hidden)
    if (box.hidden) return
    const inset = Math.min(132, innerWidth * 0.45)
    const center = Math.max(inset, Math.min(x, innerWidth - inset))
    box.style.transform = 'translate3d(' + Math.round(center) + 'px,' + Math.round(y) + 'px,0) translate(-50%,-100%)'
    box.style.opacity = Math.min(1, left * 5)
  }
  return { say, update, clear }
}
