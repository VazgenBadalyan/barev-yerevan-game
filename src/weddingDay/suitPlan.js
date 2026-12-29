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
// Big sheets on racks, turned to face her. The place behind one, marked on the roof, is the
// only place up there where she cannot see him.
export const covers = [
  { u: 4.0, v: 3.35, look: 0 },
  { u: 1.35, v: 1.3, look: 1 },
  { u: -3.85, v: 5.7, look: 2 },
  { u: -5.75, v: 3.55, look: 0 },
]
export const cover = { wide: 2.1, high: 1.95, near: 0.12, far: 1.75 }
// The balcony: a place on the wall, the way out of it, and how far it reaches.
export const balcony = { u: -12.6, v: 7.9, nu: R, nv: -R, floor: 4.2, deep: 1.75, wide: 4.4, walk: 1.1 }
const out = (d, along = 0) => ({ u: balcony.u + balcony.nu * d + R * along, v: balcony.v + balcony.nv * d + R * along })
export const rail = (along = 0) => out(1.35, along)
export const inside = out(-1.1)
// away: from her, through the middle of the sheet.
for (const c of covers) {
  const q = rail(), l = hypot(c.u - q.u, c.v - q.v)
  Object.assign(c, { du: (c.u - q.u) / l, dv: (c.v - q.v) / l })
}
// Which sheet he stands behind, or -1.
export const behind = (u, v) => covers.findIndex((c) => {
  const a = (u - c.u) * c.du + (v - c.v) * c.dv, b = (v - c.v) * c.du - (u - c.u) * c.dv
  return a > cover.near && a < cover.far && Math.abs(b) < cover.wide / 2
})
// The line, from her end to the pole. s: metres from her.
const near = out(1.95), far = { u: 7.4, v: 0.95 }
export const line = { from: near, to: far, long: hypot(far.u - near.u, far.v - near.v), y: 5.62 }
export const onLine = (s) => ({ u: near.u + ((far.u - near.u) * s) / line.long, v: near.v + ((far.v - near.v) * s) / line.long })
// The three that count, and where they hang at first. She has taken in what gets to `taken`.
export const suits = {
  blue: { s: 17, color: 0x5fa8d6, name: 'The powder blue one', says: 'That’s my uncle’s suit, from 1978. He got famous in it. Not the good kind of famous.' },
  velvet: { s: 13.6, color: 0x7b1e4b, name: 'The velvet one', says: 'Velvet. With gold buttons. Like I’m a sofa.' },
  black: { s: 9.9, color: 0x1b1c22, name: 'The black one', says: 'That’s the one, Aram! Give it here!' },
}
export const taken = 1.1, tug = 1.45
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
// Can she see him? On a roof: unless he is behind a sheet. In the yard: unless a garage is in
// the way.
export function sees(from, to) {
  if (to.y > 1.6 && topAt(to.u, to.v, to.y + 0.1) > 1) return behind(to.u, to.v) < 0
  const a = { u: from.u, v: from.v, y: balcony.floor + 1.45 }, b = { u: to.u, v: to.v, y: to.y + 1.1 }
  for (let i = 1; i < 24; i++) {
    const k = i / 24, u = a.u + (b.u - a.u) * k, v = a.v + (b.v - a.v) * k, y = a.y + (b.y - a.y) * k
    if (blocks.some((q) => y < q.top && Math.abs(u - q.u) < q.w / 2 && Math.abs(v - q.v) < q.d / 2)) return false
  }
  return true
}

export const scolds = [
  'Hey, boy! Whose washing are you trying to steal?',
  'I know your mother!',
  'You get down from there!',
  'I have more slippers than you have hair!',
  'Get down! You’ll fall and hurt yourself!',
  'Vartan! Vartan, bring the big pan!',
  'In my day even the thieves had manners!',
]
// The pan has its own line; the others when they fit, none twice before all were said.
export function scolding(said, { carrying = '', y = 0 } = {}) {
  const all = [0, 1, 2, 3, 4, 6], plain = said.filter((i) => i !== 5)
  if (!plain.length) return 0
  const round = plain.slice(plain.length - (plain.length % all.length)), left = all.filter((i) => !round.includes(i))
  return [[6, carrying], [4, y > 2], [2, y > 1]].find(([i, now]) => now && left.includes(i))?.[0] ?? left[0]
}

// She looks and pulls, then goes in with what she has got. Who she notices gets slippers, and
// after every third the pan. A slipper throws him off his feet. The pan ends it.
export const slippers = 3, calmed = 7
export function theft(random = Math.random) {
  const s = {
    time: 0, phase: 'steal', mode: 'look', left: 4.4, notice: 0, seen: false, moved: 0, ever: false, hits: 0, stars: 0,
    carrying: '', gone: [], thrown: [], told: [], line: '', said: 9, down: 0, her: { along: 0, ...rail() }, wind: 0, pull: 1.5,
  }
  let count = 0, wait = 0, lost = 0
  const say = (i) => { s.told.push(i); s.line = scolds[i]; s.said = 0 }
  const angry = () => {
    if (s.mode === 'angry') return
    s.mode = 'angry'
    s.ever = true
    s.notice = 1
    count = lost = 0
    wait = s.carrying ? 0.35 : 0.9
    say(scolding(s.told, { carrying: s.carrying }))
  }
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
    s.left -= dt
    if (s.mode === 'in' && s.left <= 0) {
      s.mode = 'look'
      s.left = 3.7 + random() * 0.9
      s.pull = 1.5
      event = { kind: 'out' }
      if (s.carrying) angry()
    } else if (s.mode === 'look' && s.left <= 0) {
      s.mode = 'in'
      s.left = 5.2 + random() * 1.3
      event = { kind: 'in' }
    }
    if (s.pull > 0 && s.mode === 'look') {
      const d = min(dt, s.pull)
      s.pull -= d
      s.moved += (tug * d) / 1.5
      for (const k of Object.keys(suits)) if (s.hanging(k) && suits[k].s - s.moved <= taken) (s.gone.push(k), (event = { kind: 'taken', suit: k }))
      if (s.gone.includes('black') && !s.carrying) return (s.phase = 'gone'), event
    }
    const out = s.mode !== 'in', wish = max(-balcony.walk, min(balcony.walk, (me.u - balcony.u) * R * 0.12 + (me.v - balcony.v) * R * 0.12))
    if (out) s.her.along += max(-dt, min(dt, wish - s.her.along))
    Object.assign(s.her, rail(s.her.along))
    const far = hypot(me.u - s.her.u, me.v - s.her.v)
    // Standing in the yard is no crime. The washing is.
    const guilty = me.y > 1.6 || !!s.carrying
    s.hidden = me.y > 1.6 && behind(me.u, me.v) >= 0
    s.seen = out && guilty && far < 44 && sees(s.her, me)
    if (s.mode === 'look') {
      s.notice = s.seen ? s.notice + dt / 1.1 : max(0, s.notice - dt * 0.6)
      if (s.notice >= 1) (angry(), (event = { kind: 'seen' }))
    } else if (s.mode === 'in') s.notice = max(0, s.notice - dt * 0.3)
    if (s.mode === 'angry') {
      lost = s.seen ? 0 : lost + dt
      if (lost > calmed && !s.carrying && !s.wind) {
        s.mode = 'in'
        s.left = 5
        s.notice = 0.35
        event = { kind: 'in' }
      }
      wait -= dt
      const pan = count % (slippers + 1) === slippers
      if (s.wind && (s.wind -= dt) <= 0) s.wind = 0
      if (wait <= 0 && s.seen && s.down <= 0) {
        if (pan && !s.warned) {
          // She calls for it first. That is the time to get out of the way.
          s.warned = true
          s.wind = wait = 1.7
          say(5)
          event = { kind: 'pan' }
        } else {
          const flight = pan ? 1.35 : 0.85 + far * 0.026, lead = flight * (pan ? 0.35 : 0.5 + random() * 0.35), a = random() * 2 * PI, off = random() * (pan ? 0.3 : 0.6)
          s.thrown.push({
            kind: pan ? 'pan' : 'slipper', reach: pan ? 1.15 : 0.85, flight, age: 0, spin: random() * 6, from: { u: s.her.u, v: s.her.v, y: balcony.floor + 1.7 },
            to: { u: me.u + me.vu * lead + cos(a) * off, v: me.v + me.vv * lead + sin(a) * off, y: me.y },
          })
          s.warned = false
          count++
          wait = pan ? 2.8 : (s.carrying ? 0.8 : 1.7) + random() * 0.5
          if (!pan && s.said > 4) say(scolding(s.told, { carrying: s.carrying, y: me.y }))
          event = { kind: 'throw', with: pan ? 'pan' : 'slipper' }
        }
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
    // Now it is personal. The wheel squeaks, and she is out in a moment.
    if (s.mode !== 'in') angry()
    else s.left = min(s.left, 1.3)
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
