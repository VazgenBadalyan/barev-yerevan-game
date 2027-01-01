// "Where is Narek?", the tow truck chase: only rules and numbers, so that they can
// be played through without a picture. Metres and seconds.
//
// Narek gets married today, but he partied too hard and sleeps on the roof of his
// pink wedding rental car while a tow truck carries it round the centre. Stay close and honk until he wakes, then get in front and brake.
const { max, min, hypot, sqrt } = Math
export const reach = 17 // how near a honk must be to wake him
export const yard = 4250 // the pound is this far along the route
export const nose = 3.75, tail = 3.65
const cruise = 15.5, scared = 17.5
// How far away you may be, and for how many seconds more.
export const leash = 50, grace = 3
// A push of the truck that takes this many m/s off you throws him from the roof. Awake he holds on tighter.
const rams = { sleep: 6, awake: 8 }

export const sleepTalk = [
  [0.22, 'Mmm… five more minutes, mam…'],
  [0.45, 'Who keeps honking…'],
  [0.7, 'Ugh, I feel sick… I’m about to throw up…'],
]
// What Aram shouts out of the window meanwhile, and what the driver thinks of it.
export const shouts = [
  [0, 'Aram', 'Nar! Nar, wake up!'],
  [0.24, 'Driver', 'What are you honking for, brother? I’m just doing my job.'],
  [0.5, 'Aram', 'Man, how did you fall asleep on that?'],
]
// Everybody may finish his sentence: seconds for a line.
const takes = (line) => 0.9 + line.length * 0.055
export const scolds = ['Careful, there’s a man on that car!', 'Sorry, Narek!', 'Careful, that car is only rented!']

export function chase() {
  const c = {
    phase: 'sleep', s: 3, v: 0, wake: 0, block: 0, time: 0, away: 0, dents: 0, honks: 0, shouted: 0,
    close: false, off: false, line: '', who: '', said: 9, spoken: 0, stars: 0, hurt: 0,
  }
  let quiet = 0
  const say = (who, line) => { c.who = who; c.line = line; c.said = 0 }
  // One press of the horn. Nearer is louder. Says whether he heard it.
  c.honk = (d) => {
    c.honks++
    if (c.phase !== 'sleep' || quiet > 0 || d > reach) return false
    quiet = 0.38
    c.wake = min(1, c.wake + 0.022 + 0.026 * (1 - d / reach))
    const next = sleepTalk[c.spoken], shout = shouts[c.shouted]
    if (c.said < takes(c.line) && c.wake < 1) return true
    // They take turns.
    if (next && c.wake >= next[0] && !(shout && c.shouted <= c.spoken && c.wake >= shout[0])) { say('Narek', next[1]); c.spoken++ }
    else if (shout && c.wake >= shout[0]) { say(shout[1], shout[2]); c.shouted++ }
    if (c.wake >= 1) { c.phase = 'awake'; say('Narek', 'Where am I?! Stop! STOP!') }
    return true
  }
  // hard: how much speed it cost, in m/s.
  c.hit = (onTruck, hard = 0) => {
    if (!c.running) return
    if (onTruck && hard > rams[c.phase]) {
      c.dents++
      c.phase = 'fell'
      return say('Narek', 'Ow! …Aram? Is it Sunday already?')
    }
    if (c.hurt > 0) return
    c.hurt = 1.2
    c.dents++
    if (onTruck) c.wake = max(0, c.wake - (c.phase === 'sleep' ? 0.08 : 0))
    say('Aram', scolds[(c.dents - 1) % scolds.length])
  }
  Object.defineProperty(c, 'running', { enumerable: true, get: () => c.phase === 'sleep' || c.phase === 'awake' })
  // `ahead` and `side`: where the player's car is, seen from the driver of the truck.
  // `room` is free road to whatever else is in his way, and `lead` how fast that goes.
  // The player's own car gives up.
  c.wreck = () => {
    if (c.running) c.phase = 'wrecked'
  }
  c.step = (dt, { ahead, side, speed, bend = 0, room = Infinity, lead = 0 }) => {
    const d = hypot(ahead, side)
    c.said += dt
    quiet -= dt
    c.hurt = max(0, c.hurt - dt)
    if (!c.running) { c.v = max(0, c.v - 9 * dt); c.s += c.v * dt; return c }
    // He only pulls out slowly until you are behind him, and not before you drive at all.
    c.close ||= d < 28 || c.time > 12
    c.off ||= speed > 2 || c.close
    if (c.off) c.time += dt
    if (c.phase === 'sleep') c.wake = max(0, c.wake - 0.008 * dt)
    // A driver in a hurry, but not one who can be lost at the first red light.
    let want = c.phase === 'awake' ? scared : cruise
    if (ahead < 0) want *= d > 95 ? 0.6 : d > 41 ? 0.74 : d > 30 ? 0.87 : d < 14 ? 1.06 : 1
    want = max(5.2, want - bend * 13)
    if (!c.close) want = min(want, c.off ? 6 : 0)
    // Whoever drives in front of him as fast as he does is no reason to brake. Only once
    // Narek shouts from the roof can he be stopped, by somebody who really slows down.
    const before = ahead > nose && ahead < 24 && Math.abs(side) < 2.9
    c.block = before && speed < 6 && c.phase === 'awake' ? min(1, c.block + dt / 2.6) : max(0, c.block - dt / 1.6)
    want *= 1 - c.block
    // How fast he may be to stop in time behind what moves with this speed.
    const behind = (left, pace) => sqrt(pace * pace + 2 * 7 * max(0, left))
    want = min(want, behind(room, lead))
    if (before) {
      const safe = behind(ahead - nose - 2.6, speed)
      // Before that he does not wait for anybody, he pushes past.
      want = min(want, c.phase === 'awake' ? safe : max(2.4, safe))
    }
    c.v = c.v < want ? min(want, c.v + 4.2 * dt) : max(want, c.v - 9 * dt)
    c.s += c.v * dt
    if (c.block >= 1 && c.v < 0.7) {
      c.phase = 'saved'
      c.stars = c.dents <= 2 && c.time < 180 ? 3 : c.dents <= 5 && c.time < 270 ? 2 : 1
      say('Narek', 'Aram?! …What time is it?')
    }
    c.away = d > leash ? c.away + dt : 0
    if (c.away > grace) c.phase = 'lost'
    if (c.s > yard) c.phase = 'yard'
    return c
  }
  return c
}

// Things that fall off the truck: a cone or a spare tyre, thrown to one side.
export function tumble(o, dt, floor) {
  if (o.still) return
  o.vy -= 9.81 * dt
  o.x += o.vx * dt
  o.y += o.vy * dt
  o.z += o.vz * dt
  const f = floor(o.x, o.z) + o.r
  if (o.y <= f) {
    o.y = f
    o.vy = o.vy < -1.2 ? -o.vy * (o.kind === 'tyre' ? 0.5 : 0.28) : 0
    const k = Math.exp(-dt * (o.kind === 'tyre' ? 0.7 : 2.6))
    o.vx *= k
    o.vz *= k
  }
  o.spin += dt * hypot(o.vx, o.vz) * (o.kind === 'tyre' ? 2.6 : 1.7)
  if (hypot(o.vx, o.vz) < 0.25 && o.vy === 0) o.still = true
}
