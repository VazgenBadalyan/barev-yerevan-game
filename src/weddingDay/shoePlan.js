// "The stolen shoe": five guests, one thief, and then a run around the block.
const { max, min, hypot } = Math

export const guests = [
  { name: 'Karo', style: 3, tile: 11, serial: 2 },
  { name: 'Nune', style: 5, tile: 0, serial: 2 },
  { name: 'Levon', style: 4, tile: 9, serial: 2 },
  { name: 'Gago', style: 6, tile: 11, serial: 1 },
  { name: 'Siranush', style: 7, tile: 4, serial: 1 },
]
// Everybody tells the truth, only the thief lies. What one may say about the others:
const kinds = [
  { holds: (t, a) => t !== a, text: (n, a) => `It wasn’t ${n[a]}. We were in the kochari line together.` },
  { holds: (t, a, b) => t === a || t === b, text: (n, a, b) => `I saw a hand under the table. It was ${n[a]} or ${n[b]}.` },
  { holds: (t, a, b) => t !== a && t !== b, text: (n, a, b) => `${n[a]} and ${n[b]} never left the khorovats. Not them.` },
]
export function mystery(random = Math.random) {
  const names = guests.map((q) => q.name), n = names.length, any = (k) => Math.floor(random() * k)
  for (let tries = 0; tries < 400; tries++) {
    const thief = any(n)
    const said = names.map((_, i) => {
      // The honest ones say something that is so, the thief something that is not.
      for (let k = 0; k < 60; k++) {
        const kind = any(3), others = names.map((q, j) => j).filter((j) => j !== i), a = others.splice(any(others.length), 1)[0], b = others[any(others.length)]
        if (kinds[kind].holds(thief, a, b) === (i !== thief)) return { kind, a, b }
      }
      return null
    })
    if (said.includes(null)) continue
    const fits = names.map((_, t) => t).filter((t) => said.every((q, i) => kinds[q.kind].holds(t, q.a, q.b) === (i !== t)))
    // Only one of them can be the liar, and it should not be a gift.
    if (fits.length !== 1 || said.filter((q) => q.kind === 1).length > 2) continue
    return { thief, said, lines: said.map((q) => kinds[q.kind].text(names, q.a, q.b)) }
  }
  return { thief: 0, said: [], lines: names.map(() => '…') }
}
// Round the hotel, from the front door to the yard at the back.
export const route = [[-7150, 3083], [-7160, 3106], [-7180, 3130], [-7196, 3150], [-7190, 3162], [-7176, 3174], [-7166, 3186], [-7150, 3194], [-7123, 3194], [-7116, 3186], [-7108, 3178], [-7099, 3170], [-7088, 3160], [-7062, 3140], [-7046, 3121]]
export const denials = [
  'Me? Look at my feet. I can’t even find my own shoes.',
  'How dare you. I am the aunt of the second violin!',
  'I would have asked for more than a shoe.',
  'I stole a khinkali. Only a khinkali.',
  'Check my bag, jan. It’s all dolma.',
]
// ---------------------------------------------------------------- the run
// He runs along his way, throws what he finds behind him, and gets a stitch now and then.
// The first steps belong to him: nobody expects a guest to run.
export const headstart = 2.4
export const caught = 1.75, lostAt = 48, grace = 5
// How fast Aram runs, in m/s. The thief is measured by that.
export const sprint = 7.5
export function pursuit(length, random = Math.random) {
  const r = { s: 0, v: 0, time: 0, away: 0, phase: 'run', breath: 13 + random() * 4, puff: 0, drop: 4, line: '', said: 9, slips: 0 }
  let lines = 0
  const says = ['You’ll never… hff… take me… hff…', 'It’s tradition! TRADITION!', 'I did not think this through!', 'Thirty thousand and she gets it back! Twenty! Ten!', 'My mother told me to do sports!']
  // d: how far you are behind him. hers: how fast you are.
  r.step = (dt, d) => {
    if (r.phase !== 'run') return null
    r.time += dt
    r.said += dt
    let event = null
    if (r.puff > 0) {
      r.puff -= dt
      if (r.puff <= 0) r.breath = 9 + random() * 4
    } else if ((r.breath -= dt) <= 0) {
      r.puff = 2 + random() * 0.8
      r.line = says[lines++ % says.length]
      r.said = 0
      event = 'puff'
    }
    // A little faster than you while he has air, never out of sight if you keep running.
    const want = r.time < headstart ? 1.25 * sprint : r.puff > 0 ? 0.42 * sprint : d < 5 ? 1.07 * sprint : d < 14 ? 0.99 * sprint : d < 26 ? 0.84 * sprint : 0.6 * sprint
    r.v += max(-7 * dt, min((r.time < headstart ? 14 : 5) * dt, want - r.v))
    r.s += r.v * dt
    // The end of his way: a wall, and nothing left to throw.
    if (r.s >= length) (r.s = length), (r.v = 0), (r.puff = 1), (r.breath = 9)
    if ((r.drop -= dt) <= 0 && d < 16 && !(r.puff > 0)) {
      r.drop = 3.4 + random() * 3
      event ??= 'drop'
    }
    r.away = d > lostAt ? r.away + dt : 0
    if (d < caught && r.time > headstart) r.phase = 'caught'
    else if (r.away > grace) r.phase = 'lost'
    return event
  }
  return r
}
export const stars = (wrong, time) => (!wrong && time < 60 ? 3 : wrong <= 1 && time < 110 ? 2 : 1)
export const nearest = (list, x, z) => list.reduce((a, b) => (hypot(a.x - x, a.z - z) < hypot(b.x - x, b.z - z) ? a : b))
