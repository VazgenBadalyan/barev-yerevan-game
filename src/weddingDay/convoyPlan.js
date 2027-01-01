// "The convoy": you drive in front, three cars follow in your tracks. Rules and numbers.
const { hypot, max, min } = Math

export const crew = [
  { who: 'Uncle Vahan', car: 'niva', color: 0xe9e4d4, line: 'I have the dhol! Drive, drive! And honk!' },
  { who: 'Gagik', car: 'gclass', color: 0x1b1d20, line: 'I’m behind Vahan. I can hear nothing but Vahan.' },
  { who: 'Aunt Anahit', car: 'lada07', color: 0xd9c9a4, line: 'Not so fast, jan, I have six salads on the back seat!' },
]
export const gap = 9.5, top = 15.5, lostAt = 150, back = 30, par = 270, late = 420
export const joyGoal = 1

// Your tracks, a point for each metre and a half. Followers drive over them.
export function tracks() {
  const list = []
  return {
    list,
    get length() { return list.length ? list.at(-1).s : 0 },
    add(x, z, y = 0) {
      const last = list.at(-1), d = last ? hypot(x - last.x, z - last.z) : 0
      // Put somewhere else (R, or a new start): the way there is a straight line.
      if (!last || d >= 1.5) list.push({ x, z, y, s: (last?.s ?? 0) + d })
    },
    at(s, out = {}) {
      if (!list.length) return out
      let a = 0, b = list.length - 1
      while (b - a > 1) { const m = (a + b) >> 1; list[m].s <= s ? (a = m) : (b = m) }
      const p = list[a], q = list[b], k = q.s > p.s ? max(0, min(1, (s - p.s) / (q.s - p.s))) : 0
      out.x = p.x + (q.x - p.x) * k
      out.z = p.z + (q.z - p.z) * k
      out.y = p.y + (q.y - p.y) * k
      return out
    },
    // The place on it that is nearest to somebody, not behind `from`.
    near(x, z, from = 0) {
      let best = Infinity, s = from
      for (const q of list) {
        if (q.s < from) continue
        const d = hypot(q.x - x, q.z - z)
        if (d < best) (best = d), (s = q.s)
      }
      return { s, d: best }
    },
  }
}
export function convoy() {
  const c = { time: 0, joy: 0, honks: 0, phase: 'drive', stars: 0, line: '', who: '', said: 9, cars: crew.map((q, i) => ({ ...q, s: 0, v: 0, lost: false, i })), gone: 0 }
  let quiet = 0
  const say = (who, line) => { c.who = who; c.line = line; c.said = 0 }
  c.say = say
  c.set = (head) => { for (const q of c.cars) (q.s = head - gap * (q.i + 1)), (q.v = 0), (q.lost = false) }
  // people: how many on the pavement hear it. The more often in a row, the less they care.
  c.honk = (people, near) => {
    c.honks++
    // Whoever lost you finds you by the horn.
    for (const q of c.cars) if (q.lost && near(q) < back) {
      q.lost = false
      say(q.who, ['There you are! I followed a different wedding!', 'Finally! I was already at the cemetery road!', 'I stopped for a coffee, jan. Two minutes.'][q.i])
      return 'found'
    }
    if (quiet > 0) return 'again'
    quiet = 1.1
    c.joy = min(1, c.joy + 0.008 + 0.009 * min(4, people))
    return people ? 'wave' : 'honk'
  }
  // head: where you are on your tracks. room(i): free road in front of car i. far(i): how far it is from you.
  c.step = (dt, head, room, far) => {
    if (c.phase !== 'drive') return null
    c.time += dt
    c.said += dt
    quiet -= dt
    let ahead = head, event = null
    for (const q of c.cars) {
      if (q.lost) { q.v = max(0, q.v - 8 * dt); q.s += q.v * dt; continue }
      const want = ahead - gap - q.s
      // They keep the distance, brake in time, and do not fly.
      let v = max(0, min(top + (want > 45 ? 6 : want > 20 ? 3 : 0), want * 0.9))
      const free = room(q.i)
      v = min(v, Math.sqrt(2 * 6 * max(0, free)))
      q.v += max(-9 * dt, min(3.6 * dt, v - q.v))
      q.s += q.v * dt
      ahead = q.s
      if (head - q.s > lostAt + q.i * gap || far(q.i) > lostAt * 1.6) {
        q.lost = true
        c.gone++
        event = { kind: 'lost', who: q }
        say(q.who, ['Where are you?! I’m turning left. Is it left?', 'I lost you at the lights. These people drive like my mother.', 'Aram, jan? The salads and I are alone.'][q.i])
        // The one behind him now follows the car before.
      }
    }
    if (c.time > late) c.phase = 'late'
    return event
  }
  Object.defineProperty(c, 'together', { get: () => c.cars.filter((q) => !q.lost).length })
  c.arrive = (dents) => {
    if (!c.together) { c.phase = 'alone'; return 0 }
    c.phase = 'done'
    const all = c.together === c.cars.length
    c.stars = all && c.joy >= 0.7 && c.time < par && dents <= 6 ? 3 : all || (c.together === 2 && c.joy >= 0.5) ? 2 : 1
    return c.stars
  }
  return c
}
