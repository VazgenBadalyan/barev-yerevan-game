// "The suit": rules and measures, without a picture. Narek lost his wedding suit at nardi.
// Now it hangs on Auntie's line, which runs from her balcony over two garages to a pole. She
// pulls it in piece by piece. Metres in the frame of the yard (places.js): u to the right,
// v away from the player, feet at 0.
const { hypot, max, min, cos, sin, PI } = Math
const R = Math.SQRT1_2

// What one stands on and climbs.
export const blocks = [
  { kind: 'crates', u: 6.85, v: 2.5, w: 1.7, d: 1.4, top: 1.5 },
  { kind: 'garage', u: 2.9, v: 2.3, w: 6, d: 4.4, top: 3.7, paint: 0x7a4334, number: '15' },
  { kind: 'garage', u: -4.9, v: 4.6, w: 6, d: 4.4, top: 3.7, paint: 0x3f6f63, number: '14' },
]
// Too high to climb from the ground: the crates are the only way up.
export const roof = 3.7
// The balcony: a place on the wall, the way out of it, and how far it reaches.
export const balcony = { u: -12.6, v: 7.9, nu: R, nv: -R, floor: 4.2, deep: 1.75, wide: 4.4, walk: 1.1 }
const out = (d, along = 0) => ({ u: balcony.u + balcony.nu * d + R * along, v: balcony.v + balcony.nv * d + R * along })
export const rail = (along = 0) => out(1.35, along)
// The line, from her end to the pole. s: metres from her.
const near = out(1.95), far = { u: 13.5, v: -0.87 }
export const line = { from: near, to: far, long: hypot(far.u - near.u, far.v - near.v), y: 5.62 }
export const onLine = (s) => ({ u: near.u + ((far.u - near.u) * s) / line.long, v: near.v + ((far.v - near.v) * s) / line.long })
// The three that count. At first they hang over the yard, out of reach: her pulling brings them
// over the roofs, and then to her. She has taken in what gets to `taken`.
export const suits = {
  blue: { s: 25, color: 0x5fa8d6, name: 'The powder blue one', says: 'That’s my uncle’s suit, from 1978. He got famous in it. Not the good kind of famous.' },
  velvet: { s: 23.2, color: 0x7b1e4b, name: 'The velvet one', says: 'Velvet. With gold buttons. Like I’m a sofa.' },
  black: { s: 21.2, color: 0x1b1c22, name: 'The black one', says: 'That’s the one, Aram! Give it here!' },
}
export const taken = 1.1, tug = 1.9
// Where a second try begins.
export const start = { u: 8.2, v: -9.8 }

export function solidAt(u, v, r, y) {
  for (const b of blocks) if (y < b.top - 0.08 && Math.abs(u - b.u) < b.w / 2 + r && Math.abs(v - b.v) < b.d / 2 + r) return true
  return y < 1.4 && hypot(u - far.u, v - far.v) < 0.06 + r
}
export function topAt(u, v, y) {
  let top = -Infinity
  for (const b of blocks) if (b.top <= y + 0.32 && b.top > top && Math.abs(u - b.u) < b.w / 2 && Math.abs(v - b.v) < b.d / 2) top = b.top
  return top
}
// Can she hit him? On a roof always. In the yard: unless a garage is in the way.
export function sees(from, to) {
  if (to.y > 1.6 && topAt(to.u, to.v, to.y + 0.1) > 1) return true
  const a = { u: from.u, v: from.v, y: balcony.floor + 1.45 }, b = { u: to.u, v: to.v, y: to.y + 1.1 }
  for (let i = 1; i < 24; i++) {
    const k = i / 24, u = a.u + (b.u - a.u) * k, v = a.v + (b.v - a.v) * k, y = a.y + (b.y - a.y) * k
    if (blocks.some((q) => y < q.top && Math.abs(u - q.u) < q.w / 2 && Math.abs(v - q.v) < q.d / 2)) return false
  }
  return true
}

export const scolds = [
  'Hey, boy! Whose washing are you trying to steal?',
  'Aren’t you Karine’s boy? I know your mother!',
  'You get down from there!',
  'Vartan, bring my slippers, and hurry up!',
  'Come down, boy, you’ll fall and hurt yourself!',
  'Vartan! Vartan, bring the big pan!',
]
// The pan has its own line; the others when they fit, none twice before all were said.
export function scolding(said, { y = 0 } = {}) {
  const all = [0, 1, 2, 3, 4], plain = said.filter((i) => i !== 5)
  if (!plain.length) return 0
  const round = plain.slice(plain.length - (plain.length % all.length)), left = all.filter((i) => !round.includes(i))
  return [[4, y > 2], [2, y > 1]].find(([i, now]) => now && left.includes(i))?.[0] ?? left[0]
}

// She pulls in her washing until somebody climbs. From then on she never looks away. Slippers, and after every fifth
// the pan. But pulling in the line takes both her hands: while she pulls, nothing flies. That is
// the time to run. A slipper throws him off his feet. The pan ends it.
export const slippers = 5, pulling = 2.3
export function theft(random = Math.random) {
  const s = {
    time: 0, phase: 'steal', left: 0, next: 0.9, pull: 0, seen: false, spotted: false, moved: 0, hits: 0, stars: 0,
    carrying: '', gone: [], thrown: [], told: [], line: '', said: 9, down: 0, her: { along: 0, ...rail() }, wind: 0,
  }
  let count = 0, wait = 0.7, called = false
  const say = (i) => { s.told.push(i); s.line = scolds[i]; s.said = 0 }
  s.at = (k) => onLine(suits[k].s - s.moved)
  s.hanging = (k) => k !== s.carrying && !s.gone.includes(k)
  // me: { u, v, y, vu, vv }. Says what happened in this moment, or nothing.
  s.step = (dt, me) => {
    s.time += dt
    s.said += dt
    s.down = max(0, s.down - dt)
    if (s.phase === 'out' && (s.left -= dt) <= 0) s.phase = 'caught'
    if (s.phase !== 'steal') return null
    let event = null
    if (!s.spotted && (me.y > 1.2 || s.carrying)) {
      s.spotted = true
      say(scolding(s.told))
      event = { kind: 'seen' }
      // She drops the line.
      s.pull = 0
      s.next = 5.5
    }
    // With a suit in his hand she lets go of the line and only throws.
    if (s.pull > 0) {
      const d = min(dt, s.pull)
      s.pull -= d
      s.moved += (tug * d) / pulling
      for (const k of Object.keys(suits)) if (s.hanging(k) && suits[k].s - s.moved <= taken) (s.gone.push(k), (event = { kind: 'taken', suit: k }))
      if (s.gone.includes('black') && !s.carrying) return (s.phase = 'gone'), event
    } else if (!s.carrying && (s.next -= dt) <= 0 && !called) {
      s.pull = pulling
      s.next = s.spotted ? 5.6 + random() * 1.4 : 3.2 + random()
      wait = pulling + 0.45
      event ??= { kind: 'pull' }
    }
    const wish = max(-balcony.walk, min(balcony.walk, (me.u - balcony.u) * R * 0.12 + (me.v - balcony.v) * R * 0.12))
    s.her.along += max(-dt, min(dt, wish - s.her.along))
    Object.assign(s.her, rail(s.her.along))
    const far = hypot(me.u - s.her.u, me.v - s.her.v)
    // Standing in the yard is no crime. The washing is.
    const guilty = me.y > 1.2 || !!s.carrying
    s.seen = s.spotted && guilty && far < 44 && sees(s.her, me)
    if (guilty || wait > 0.7) wait -= dt
    s.wind = max(0, s.wind - dt)
    if (wait <= 0 && s.seen && s.down <= 0 && !s.pull) {
      const pan = count % (slippers + 1) === slippers
      if (pan && !called) {
        // She calls for it first. That is the time to get out of the way.
        called = true
        s.wind = wait = 1.7
        say(5)
        event = { kind: 'pan' }
      } else {
        const flight = pan ? 1.35 : 0.85 + far * 0.026, lead = flight * (pan ? 0.35 : 0.8 + random() * 0.25), a = random() * 2 * PI, off = random() * (pan ? 0.3 : 0.6)
        s.thrown.push({
          kind: pan ? 'pan' : 'slipper', reach: pan ? 1.15 : 0.85, flight, age: 0, spin: random() * 6, from: { u: s.her.u, v: s.her.v, y: balcony.floor + 1.7 },
          to: { u: me.u + me.vu * lead + cos(a) * off, v: me.v + me.vv * lead + sin(a) * off, y: me.y },
        })
        called = false
        count++
        wait = pan ? 2.8 : (s.carrying ? 0.75 : 0.95) + random() * 0.4
        if (!pan && s.said > 4) say(scolding(s.told, { y: me.y }))
        event = { kind: 'throw', with: pan ? 'pan' : 'slipper' }
      }
    }
    for (const o of s.thrown) {
      const before = o.age
      o.age += dt
      if (before >= o.flight || o.age < o.flight) continue
      const l = hypot(o.to.u - o.from.u, o.to.v - o.from.v) || 1
      if ((s.down <= 0 || o.kind === 'pan') && hypot(me.u - o.to.u, me.v - o.to.v) < o.reach && Math.abs(me.y - o.to.y) < 1.2) {
        o.hit = true
        s.hits++
        s.down = 3
        event = { kind: 'hit', with: o.kind, u: (o.to.u - o.from.u) / l, v: (o.to.v - o.from.v) / l }
        if (o.kind === 'pan') (s.phase = 'out'), (s.left = 2.3)
      } else event ??= { kind: 'miss' }
    }
    s.thrown = s.thrown.filter((o) => o.age < o.flight + 2.5)
    return event
  }
  s.near = (me) => (Math.abs(me.y - roof) > 0.6 || s.down > 0 ? '' : Object.keys(suits).find((k) => {
    const q = s.at(k)
    return s.hanging(k) && hypot(me.u - q.u, me.v - q.v) < 1.4
  }) ?? '')
  s.take = (k) => {
    // The one he had goes back on the line, where this one was.
    if (s.carrying) s.gone.push(s.carrying)
    s.carrying = k
    // Now it is personal. She lets go of the line.
    s.pull = 0
    wait = 0.7
    // He speaks first.
    s.said = -0.5
  }
  s.give = () => {
    s.phase = 'done'
    return (s.stars = s.carrying !== 'black' ? 1 : s.hits ? 2 : 3)
  }
  return s
}
// Where a thing is on its way: a throw that comes down where it was aimed.
export function flying(o) {
  const k = min(1, o.age / o.flight), g = 9.81, rise = (o.to.y + 0.1 - o.from.y + (g * o.flight * o.flight) / 2) / o.flight, t = k * o.flight
  return { u: o.from.u + (o.to.u - o.from.u) * k, v: o.from.v + (o.to.v - o.from.v) * k, y: o.from.y + rise * t - (g * t * t) / 2, down: k >= 1 }
}
