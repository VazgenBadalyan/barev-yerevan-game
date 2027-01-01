// The end of "Where is Narek?": the truck has stopped. The driver gets out and wonders about the
// honking, Narek wonders where he is, climbs down and runs to the barber's. One thing at a time.
import { ground } from './terrain.js'
import { crane, person, poses, set } from './weddingDay/stage.js'
import { bed } from './towTruck.js'

const { sin, cos, max, min, atan2 } = Math
const smooth = (k) => { k = max(0, min(1, k)); return k * k * (3 - 2 * k) }
// Who says what, and where one looks meanwhile.
export const beats = [
  { shot: 'wide', hold: 1.1 },
  { who: 'Driver', text: 'What are you honking for, brother? I’m just doing my job.', shot: 'driver' },
  { who: 'Aram', text: 'There’s a man on your car, can’t you see?', shot: 'aram', act: 'point' },
  { who: 'Driver', text: 'I’ve seen him. He’s been up there since morning, singing. I told him to get down, he said it’s nice here, you drive.', shot: 'driver', act: 'up' },
  { who: 'Driver', text: 'I only tow the car. What’s on top is none of my business.', shot: 'driver', act: 'shrug' },
  { who: 'Narek', text: 'Aram, jan… why am I on a car?', shot: 'roof', act: 'head' },
  { who: 'Aram', text: 'You tell me. You’re getting married today, remember?', shot: 'aram', act: 'open' },
  { who: 'Narek', text: 'We were drinking with the guys last night… then I wanted to see Ararat. I couldn’t see it from down there, so I climbed up.', shot: 'roof', act: 'far' },
  { who: 'Aram', text: 'And you fell asleep?', shot: 'aram' },
  { who: 'Narek', text: 'I was really tired.', shot: 'roof', act: 'head' },
  { who: 'Narek', text: 'Aram?! …What time is it?', shot: 'roof' },
  { who: 'Narek', text: 'Oh man, it’s eleven, I’m late for the barber’s. Gotta go, I’ll call you.', shot: 'roof', act: 'watch' },
  { who: 'Aram', text: 'Go, quick, don’t be late.', shot: 'away', act: 'wave' },
  { shot: 'away', hold: 0.9 },
]

// From here on the talk is with Narek, and from here on he is on his way.
const awake = beats.findIndex((b) => b.who === 'Narek'), gone = beats.findIndex((b) => b.act === 'wave')

// truck: its group. body: Narek on the roof. hero: Aram. say(who, text): shows and plays it, and
// tells how long it takes.
export function ending({ truck, body, hero, blocked, say }) {
  const film = crane(), driver = person({ style: 6, tile: 12, serial: 2 }), groom = person({ style: 3, tile: 14, serial: 1 })
  let i = -1, left = 0, age = 0, t = 0, side = -1, shot = '', leap = null, act = ''
  // Metres beside the truck: across (away from it), along (towards its front).
  const at = (across, along) => {
    const a = truck.rotation.y, x = across * side
    return { x: truck.position.x + cos(a) * x + sin(a) * along, z: truck.position.z - sin(a) * x + cos(a) * along }
  }
  const put = (o) => ({ ...o, y: ground(o.x, o.z, truck.position.y) })
  const face = (from, to) => atan2(to.x - from.x, to.z - from.z)
  let man = null, me = null, land = null, seen = false
  function begin() {
    // On the pavement, or across from it where that is full.
    const free = (s) => { side = s; return [[2.2, 1.5], [3.2, -0.5], [2.6, -3], [3, -6]].filter(([u, v]) => { const q = at(u, v); return !blocked(q.x, q.z) }).length }
    side = free(-1) >= free(1) ? -1 : 1
    man = put(at(2.1, 1.7)), me = put(at(3.5, -0.3)), land = put(at(2.3, -2.6))
    driver.put(man.x, man.z, face(man, me), man.y)
    driver.look(me)
    driver.pose((b) => {
      if (act === 'shrug') { const k = smooth(age * 2.5) - smooth((age - 2.4) * 2.5); for (const [s, q] of [['L', 1], ['R', -1]]) (set(b['UpperArm_' + s], -0.35 * k, 0, 0.55 * q * k), set(b['LowerArm_' + s], -1.25 * k, 0, 0.5 * q * k)) } else if (act === 'up') {
        // A thumb over his shoulder, up to the roof.
        poses.crossed(b)
        const k = smooth((age - 0.8) * 2.5) - smooth((age - 3.6) * 2.5)
        set(b.UpperArm_R, -0.62 - 0.5 * k, -0.1 * (1 - k), -0.12 - 0.6 * k), set(b.LowerArm_R, -1.45 - 0.5 * k, 0, 0.95 * (1 - k))
      } else poses.crossed(b)
    })
    // At the wheel his figure is put away.
    seen = hero.group.visible
    hero.group.visible = true
    hero.pos.set(me.x, me.y, me.z)
    hero.group.rotation.set(0, face(me, man), 0)
  }
  function next() {
    const b = beats[++i]
    if (!b) return false
    if (i === 1) begin()
    if (b.shot !== shot) film.cut()
    shot = b.shot
    act = b.act ?? ''
    age = 0
    left = b.text ? say(b.who, b.text) + 0.3 : (say(''), b.hold)
    if (b.who === 'Driver') driver.talks(left)
    return true
  }
  // Aram's arms.
  function gesture(dt) {
    hero.move(dt, 0)
    const n = hero.named, k = smooth(age * 3)
    if (!n?.UpperArm_R) return
    const to = i < awake ? man : i < gone ? body.pos : groom.pos
    const a = face(hero.pos, to), g = hero.group.rotation
    g.y += atan2(sin(a - g.y), cos(a - g.y)) * min(1, dt * 7)
    if (i >= awake && i < gone) n.Head.rotation.x -= 0.34
    if (act === 'point') (set(n.UpperArm_R, -2.25 * k, 0, -0.35 * k), set(n.LowerArm_R, -0.25, 0, 0))
    if (act === 'open') for (const [s, q] of [['L', 1], ['R', -1]]) (set(n['UpperArm_' + s], -0.5 * k, 0, 0.45 * q * k), set(n['LowerArm_' + s], (-1.05 - 0.15 * sin(t * 6)) * k, 0, 0.35 * q * k))
    if (act === 'wave') (set(n.UpperArm_R, -0.4 * k, 0, -2.4 * k), set(n.LowerArm_R, 0, 0, 0.4 * sin(t * 9)))
    hero.fitSleeves?.()
  }
  return {
    // Narek on the roof, calm by now. k: how far he sits up.
    sit(b) {
      for (const [s, q] of [['L', 1], ['R', -1]]) {
        set(b['UpperLeg_' + s], -1.5, 0, 0.12 * q), set(b['LowerLeg_' + s], 0.95, 0, 0)
        set(b['UpperArm_' + s], -0.5, 0, 0.16 * q), set(b['LowerArm_' + s], -0.55, 0, 0)
      }
      // He looks down to the one who talks to him.
      b.Head.rotation.y += -side * 0.55 * (i >= awake ? 1 : 0.3)
      b.Head.rotation.x += 0.3
      if (act === 'head') (set(b.UpperArm_R, -1.9, 0, -0.45), set(b.LowerArm_R, -1.75, 0, 0.2 + 0.12 * sin(t * 7)))
      // There it was, somewhere behind the houses.
      if (act === 'far') { const k = smooth((age - 3) * 1.6) - smooth((age - 6.5) * 1.6); set(b.UpperArm_R, -0.5 - 1.15 * k, 0, -0.16 - 0.35 * k), set(b.LowerArm_R, -0.55 + 0.45 * k, 0, 0) }
      if (act === 'watch') (set(b.UpperArm_L, -1.05, 0, -0.1), set(b.LowerArm_L, -1.35, 0, -0.65), (b.Head.rotation.y *= 0.3), (b.Head.rotation.x += 0.2))
    },
    get onFoot() { return i >= 1 },
    // True while he is not on the roof any more.
    get down() { return !!leap },
    tick(dt) {
      t += dt
      age += dt
      if (i < 0 || (left -= dt) <= 0) if (!next()) return false
      if (i >= 1) gesture(dt)
      // He looks at his watch, and off he goes: down from the roof, and along the street.
      if (act === 'watch' && !leap && age > 1.9) {
        leap = { k: 0, x: body.pos.x, y: body.pos.y, z: body.pos.z }
        groom.put(leap.x, leap.z, face(leap, land), leap.y)
        body.group.visible = false
      }
      if (leap && leap.k < 1) {
        leap.k = min(1, leap.k + dt / 0.75)
        const k = leap.k, q = groom.pos
        q.set(leap.x + (land.x - leap.x) * k, leap.y + (land.y - leap.y) * k + 1.5 * k * (1 - k), leap.z + (land.z - leap.z) * k)
        groom.pose((b) => { for (const s of ['L', 'R']) (set(b['UpperLeg_' + s], -0.9, 0, 0), set(b['LowerLeg_' + s], 1.1, 0, 0), set(b['UpperArm_' + s], -0.5, 0, s === 'L' ? 1.2 : -1.2)) })
        if (k === 1) {
          groom.pose(null)
          groom.go([-7, -14, -24, -40].map((v) => { const o = at(3.1, v); return { x: o.x, z: o.z } }), 4.1)
        }
      }
      driver.tick(dt)
      groom.tick(dt)
      const y = truck.position.y
      if (shot === 'wide') {
        const a = at(7.5, 6.5), b = at(0, -0.6)
        film.look(dt, { x: a.x, y: y + 3.1, z: a.z }, { x: b.x, y: y + 1.6, z: b.z }, 48)
      } else if (shot === 'driver') {
        const a = at(5.1, -1.1)
        film.look(dt, { x: a.x, y: me.y + 1.72, z: a.z }, { x: man.x, y: man.y + 1.3, z: man.z }, 44)
      } else if (shot === 'aram') {
        const a = at(3.95, 2.1)
        film.look(dt, { x: a.x, y: man.y + 1.75, z: a.z }, { x: me.x, y: me.y + 1.38, z: me.z }, 44)
      } else if (shot === 'roof') {
        const a = at(5.6, 1.5), q = leap ? groom.pos : body.pos, up = leap ? 1.1 : 1.35
        film.look(dt, { x: a.x, y: me.y + 2.5, z: a.z }, { x: q.x, y: q.y + up, z: q.z }, 46, 4)
      } else {
        const a = at(4.9, 3), b = at(2.9, -6)
        film.look(dt, { x: a.x, y: me.y + 1.95, z: a.z }, { x: b.x, y: me.y + 1.1, z: b.z }, 48)
      }
      return true
    },
    skip() { left = 0 },
    hide() { driver.hide(), groom.hide(), i >= 1 && (hero.group.visible = seen) },
    // After the last word the picture stays.
    rest(dt) {
      t += dt
      age += dt
      act = ''
      gesture(dt)
      driver.tick(dt)
      groom.tick(dt)
      const a = at(5.4, 4), b = at(2.6, -5), y = truck.position.y
      film.look(dt, { x: a.x, y: y + 2.7, z: a.z }, { x: b.x, y: y + 0.4, z: b.z }, 50, 1.5)
    },
  }
}
