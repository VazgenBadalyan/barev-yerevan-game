// "The suit": rules and measures, without a picture. Narek's suit was washed last night and
// hangs on the roofs of the garages in a courtyard. Metres in the frame of the yard
// (places.js): u to the right, v away from the player, feet at 0.
const { hypot, max, min, sin, cos, PI } = Math

// What one stands on and climbs: [middle u, v, width, depth, top].
export const blocks = [
  { kind: 'crates', u: -9.1, v: 1.4, w: 1.7, d: 1.4, top: 1.05 },
  { kind: 'garage', u: -4.9, v: 2.2, w: 6, d: 4.4, top: 2.5, paint: 0x3f6f63, number: '14' },
  { kind: 'garage', u: 2.9, v: 2.2, w: 6, d: 4.4, top: 2.5, paint: 0x7a4334, number: '15' },
  { kind: 'shed', u: 8.1, v: 3.9, w: 4.4, d: 4.4, top: 4.7 },
  { kind: 'doves', u: 8.9, v: 4.7, w: 2.3, d: 2.3, top: 6.8 },
]
// The three on the lines. The nearer, the worse.
export const suits = {
  blue: { u: -5.6, v: 2.4, y: 2.5, color: 0x5fa8d6, name: 'The powder blue one', says: 'That’s my uncle’s suit, from 1978. He got famous in it. Not the good kind of famous.' },
  velvet: { u: 3.2, v: 2.4, y: 2.5, color: 0x7b1e4b, name: 'The velvet one', says: 'Velvet. With gold buttons. Like I’m a sofa.' },
  black: { u: 8.9, v: 4.7, y: 6.8, color: 0x1b1c22, name: 'The black one', says: 'That’s the one, Aram! Give it here!' },
}
export const narek = { u: -9.6, v: -6.4 }
export const start = { u: -8.2, v: -7.4 }
// Her step, and how far she walks along it.
export const porch = { u: 0.4, v: -5.6, w: 5.6, d: 1.5, top: 0.45, walk: 2.1 }
export const par = 150, late = 330, limit = 7

// Is something solid at this place for somebody with his feet at y?
export function solidAt(u, v, r, y) {
  for (const b of blocks) if (y < b.top - 0.08 && Math.abs(u - b.u) < b.w / 2 + r && Math.abs(v - b.v) < b.d / 2 + r) return true
  return y < porch.top - 0.08 && Math.abs(u - porch.u) < porch.w / 2 + r && Math.abs(v - porch.v) < porch.d / 2 + r
}
export function topAt(u, v, y) {
  let top = -Infinity
  for (const b of [...blocks, porch]) if (b.top <= y + 0.32 && b.top > top && Math.abs(u - b.u) < b.w / 2 && Math.abs(v - b.v) < b.d / 2) top = b.top
  return top
}
// Can she see him? A line from her eyes to his chest, through no garage.
export function sees(from, to) {
  const a = { u: from.u, v: from.v, y: porch.top + 1.45 }, b = { u: to.u, v: to.v, y: to.y + 1.2 }
  for (let i = 1; i < 24; i++) {
    const k = i / 24, u = a.u + (b.u - a.u) * k, v = a.v + (b.v - a.v) * k, y = a.y + (b.y - a.y) * k
    if (blocks.some((q) => y < q.top && Math.abs(u - q.u) < q.w / 2 && Math.abs(v - q.v) < q.d / 2)) return false
  }
  return true
}

// What she has within reach, and what she thinks of you. Louder each time.
export const kinds = ['slipper', 'potato', 'snow', 'slipper', 'pan', 'potato', 'snow']
export const scolds = [
  'Hey, boy! Whose washing are you trying to steal?',
  'I know your mother!',
  'You get down from there!',
  'I have more slippers than you have hair!',
  'Get down! You’ll fall and hurt yourself!',
  'Vartan! Vartan, bring the big pan!',
  'In my day even the thieves had manners!',
]
// What fits the moment comes first; nothing twice before she has said it all.
export function scolding(said, { carrying = '', y = 0, next = '' } = {}) {
  if (said.length % scolds.length === 0) return 0
  const left = scolds.map((_, i) => i).filter((i) => !said.slice(said.length - (said.length % scolds.length)).includes(i))
  const fits = [[5, next === 'pan'], [6, carrying], [4, y > 4], [2, y > 1]]
  return fits.find(([i, now]) => now && left.includes(i))?.[0] ?? left[0]
}
export function climb(random = Math.random) {
  const s = {
    time: 0, hits: 0, calm: 9, seen: false, carrying: '', phase: 'climb', stars: 0, thrown: [], line: '', said: 9, hurt: 0,
    her: { u: porch.u, v: porch.v }, told: [], hush: false,
  }
  let next = 0
  const say = (line) => { s.line = line; s.said = 0 }
  // me: { u, v, y, vu, vv }. Says what happened in this moment, or nothing.
  s.step = (dt, me) => {
    if (s.phase !== 'climb') return null
    s.time += dt
    s.said += dt
    s.hurt = max(0, s.hurt - dt)
    // She walks along her step to where she sees him best.
    const wish = max(-porch.walk, min(porch.walk, me.u - porch.u))
    s.her.u += max(-dt * 1.1, min(dt * 1.1, porch.u + wish - s.her.u))
    const near = hypot(me.u - s.her.u, me.v - s.her.v)
    s.seen = near < 26 && sees(s.her, me)
    // Standing in the yard is no crime. The washing is.
    const guilty = me.y > 1.6 || !!s.carrying
    let event = null
    s.calm = s.seen && guilty ? s.calm - dt : max(s.calm, 1.1)
    if (s.calm <= 0) {
      // Angrier with every minute, and with every suit.
      s.calm = max(1.35, 3.1 - s.time * 0.007 - (s.carrying ? 0.7 : 0)) * (0.85 + random() * 0.3)
      const flight = 0.95 + near * 0.032, lead = flight * (0.55 + random() * 0.3), wide = random() * 2 * PI, off = random() * 0.55
      const to = { u: me.u + me.vu * lead + cos(wide) * off, v: me.v + me.vv * lead + sin(wide) * off, y: me.y }
      s.thrown.push({ kind: kinds[next % kinds.length], from: { u: s.her.u, v: s.her.v, y: porch.top + 1.7 }, to, flight, age: 0, spin: random() * 6 })
      // hush: somebody is still talking.
      if (next === 0 || (next % 2 === 0 && !s.hush) || (kinds[(next + 1) % kinds.length] === 'pan' && !s.hush && !s.told.slice(-3).includes(5))) {
        const i = scolding(s.told, { carrying: s.carrying, y: me.y, next: kinds[(next + 1) % kinds.length] })
        s.told.push(i)
        say(scolds[i])
      }
      next++
      event = { kind: 'throw' }
    }
    for (const o of s.thrown) {
      const before = o.age
      o.age += dt
      if (before >= o.flight || o.age < o.flight) continue
      const du = me.u - o.to.u, dv = me.v - o.to.v
      if (s.hurt <= 0 && hypot(du, dv) < 0.85 && Math.abs(me.y - o.to.y) < 1.1) {
        s.hits++
        s.hurt = 1.4
        o.hit = true
        const l = hypot(o.to.u - o.from.u, o.to.v - o.from.v) || 1
        event = { kind: 'hit', with: o.kind, u: (o.to.u - o.from.u) / l, v: (o.to.v - o.from.v) / l }
      } else event ??= { kind: 'miss' }
    }
    s.thrown = s.thrown.filter((o) => o.age < o.flight + 2.5)
    if (s.hits >= limit) s.phase = 'caught'
    else if (s.time > late) s.phase = 'late'
    return event
  }
  s.near = (me) => Object.keys(suits).find((k) => k !== s.carrying && Math.abs(me.y - suits[k].y) < 0.6 && hypot(me.u - suits[k].u, me.v - suits[k].v) < 1.35) ?? ''
  s.take = (k) => {
    s.carrying = k
    // Now it is personal.
    s.calm = min(s.calm, 1)
  }
  s.home = (me) => hypot(me.u - narek.u, me.v - narek.v) < 2.4 && me.y < 1
  s.give = () => {
    s.phase = 'done'
    s.stars = s.carrying !== 'black' ? 1 : s.hits <= 2 && s.time < par ? 3 : 2
    return s.stars
  }
  return s
}
// Where something thrown is, `age` seconds after it left her hand.
export function flying(o) {
  const k = min(1, o.age / o.flight), g = 9.81, rise = (o.to.y + 0.1 - o.from.y + (g * o.flight * o.flight) / 2) / o.flight, t = k * o.flight
  return { u: o.from.u + (o.to.u - o.from.u) * k, v: o.from.v + (o.to.v - o.from.v) * k, y: o.from.y + rise * t - (g * t * t) / 2, down: k >= 1 }
}
