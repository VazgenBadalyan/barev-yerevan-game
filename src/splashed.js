// What people do when you splash them: laugh, throw some back, or run after you.
// Yerevan and Aragats share it.
import { splashPose, replyPose } from './sleeves.js'
import { winter } from './season.js'
import { splashReplies, beginChase, chaseStep } from './splashReplies.js'

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const delta = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

// cold: this place has a winter. Mount Aragats is always in July.
export function splashed(cold = false) {
  const lines = splashReplies(Math.random, () => cold && winter.value)
  let runner
  function splash(person, p, carShot) {
    const line = lines.next()
    person.wet = 1.8
    person.hello = 0
    person.mood = line.mood
    const { body } = person
    const mobile = !carShot && person.speed > 0 && !person.stair &&
      (!person.role || person.role === 'walk' || person.role === 'browse') &&
      !body.group.userData.talking && Math.abs(p.y - body.pos.y) < 1.75
    if (line.mood === 'mad' && mobile && !runner && dist(body.pos, p) < 13) {
      runner = person
      person.chase = beginChase(body.pos, body.group.rotation.y)
    }
    person.released = false
    person.flick = mobile && !person.chase && (line.mood === 'flick' || line.mood === 'mad')
    return line
  }

  function pursue(person, dt, p, floorAt, toss, interrupt) {
    const s = person.chase, body = person.body
    const x = body.pos.x, z = body.pos.z
    const release = chaseStep(s, body.pos, p, dt, floorAt, interrupt || !body.group.visible)
    const returning = s.phase === 'return'
    if (s.phase === 'done') {
      if (s.time < 0.5) body.group.rotation.y = s.angle
      person.chase = runner = null
      person.wet = person.pace = person.elapsed = 0
      person.flick = false
      return false
    }
    const angle = returning ? Math.atan2(body.pos.x - x, body.pos.z - z) : Math.atan2(p.x - x, p.z - z)
    if (s.speed > 0 || !returning)
      body.group.rotation.y += delta(body.group.rotation.y, angle) * (1 - Math.exp(-dt * 11))
    body.move(dt, s.speed)
    if (s.phase === 'start') splashPose(body, 1.8 - s.time)
    if (!returning) replyPose(body, 'mad', s.time, s.phase === 'throw' ? s.wind : 0)
    if (release) toss(body, p)
    return true
  }
  return { lines, splash, pursue }
}
// The recoil and the reply, after the ordinary pose.
export function drenched(person, p, toss, interrupt) {
  const { body } = person, age = 1.8 - person.wet
  splashPose(body, person.wet)
  replyPose(body, person.mood, age, person.flick ? Math.max(0, age - 0.41) : 0)
  if (person.flick && !person.released && age >= 0.8) {
    person.released = true
    if (!interrupt) toss(body, p)
  }
}
