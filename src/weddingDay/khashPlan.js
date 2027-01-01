// "Khash at seven": four people who danced until five, one car, a warm pot that does not
// wait. Whoever drives like yesterday gets it on the carpet. Rules and numbers.
const { abs, max, min, hypot } = Math

export const riders = [
  { who: 'Narek', weak: 1, eases: 0.05, lines: ['I’m fine.', 'I’m a married man now. Married men don’t…', 'Aram. Aram. Stop the world.'], sick: 'Not on the suit. Not on the… too late.' },
  { who: 'Uncle Vahan', weak: 0.72, eases: 0.045, lines: ['Drive, drive! In the army we ate khash in a tank!', 'Who put so many corners into this city?', 'I am not sick. I am remembering something.'], sick: 'That was the dolma. The dolma was old.' },
  { who: 'Gagik', weak: 0.9, eases: 0.06, lines: ['I sold a door yesterday. Best day of my life.', 'My head has its own kochari.', 'Hrach, hold my hair. I have no hair. Hold it anyway.'], sick: 'Sorry about the seat. It was a nice seat.' },
  { who: 'Karo', weak: 1.18, eases: 0.055, lines: ['It’s very bright. Who left Yerevan on?', 'Why is the road moving sideways?', 'Window. Window. WINDOW.'], sick: 'I would like to walk from here.' },
]
export const fresh = 9, par = 300, cold = 430
// Braking and corners feel worse than a steady pull. Below `ease` nobody notices.
const ease = 2.4
export function ride() {
  const r = { time: 0, phase: 'drive', stars: 0, sick: 0, window: 0, ready: 0, line: '', who: '', said: 9, g: 0, riders: riders.map((q) => ({ ...q, bad: 0.12, told: 0, out: false })) }
  let pull = 0, lean = 0
  const say = (who, line) => { r.who = who; r.line = line; r.said = 0 }
  // along, side: what they feel, in m/s². bump: how much speed a hit cost.
  r.step = (dt, along, side, bump = 0) => {
    if (r.phase !== 'drive') return null
    r.time += dt
    r.said += dt
    r.window = max(0, r.window - dt)
    r.ready = max(0, r.ready - dt)
    // A stomach is slow: small corrections of the wheel cancel each other out.
    pull += (along - pull) * min(1, dt * 3.2)
    lean += (side - lean) * min(1, dt * 3.2)
    r.g = hypot(pull < 0 ? pull * 0.85 : pull * 0.5, lean * 0.6)
    const over = max(0, r.g - ease)
    let event = null
    for (const q of r.riders) {
      if (q.out) continue
      const air = r.window > 0 ? 3.2 : 1
      q.bad = min(1, max(0, q.bad + over * 0.042 * q.weak * dt * (r.window > 0 ? 0.5 : 1) + bump * 0.028 * q.weak - (over ? 0 : q.eases * air * dt)))
      const level = q.bad > 0.78 ? 2 : q.bad > 0.48 ? 1 : 0
      if (level > q.told && r.said > 1.6) (q.told = level), say(q.who, q.lines[level])
      if (level < q.told && q.bad < q.told * 0.3) q.told = level
      if (q.bad >= 1) {
        q.out = true
        r.sick++
        say(q.who, q.sick)
        event = { kind: 'sick', who: q }
      }
    }
    if (r.sick >= 3) r.phase = 'mess'
    else if (r.time > cold) r.phase = 'cold'
    return event
  }
  // Fresh air for everybody, for a few seconds.
  r.open = () => {
    if (r.ready > 0 || r.phase !== 'drive') return false
    r.window = 4.5
    r.ready = 4.5 + fresh
    return true
  }
  r.arrive = () => {
    r.phase = 'done'
    r.stars = !r.sick && r.time < par ? 3 : r.sick <= 1 ? 2 : 1
    return r.stars
  }
  Object.defineProperty(r, 'worst', { get: () => max(...r.riders.map((q) => (q.out ? 0 : q.bad))) })
  return r
}
