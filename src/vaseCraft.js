// The rules of "A vase of your own": how clay gives way under two hands, when it runs true,
// how a brush keeps to its line, what the fire needs, and what it is all worth in the end.
// No pictures here, so that tests can make a vase as well. Lengths are centimetres.
import { krunkOutline } from './vaseLetters.js'

const { PI, abs, max, min, sin, exp, hypot, sqrt } = Math
const clamp = (v, a = 0, b = 1) => max(a, min(b, v))
const ease = (t) => ((t = clamp(t)), t * t * (3 - 2 * t))
const glide = (a, b, k, dt) => b + (a - b) * exp(-k * dt)

// ---- The vase to reach: her round one, 15 centimetres high ----
export const goal = krunkOutline.map(([r, y]) => [r * 100, y * 100])
const reads = (pts, y) => {
  if (y <= pts[0][1]) return pts[0][0]
  for (let i = 1; i < pts.length; i++) {
    const [r0, y0] = pts[i - 1], [r1, y1] = pts[i]
    if (y <= y1) return y1 - y0 < 1e-6 ? r1 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0)
  }
  return pts.at(-1)[0]
}
// On the wheel it still stands on a broad foot. That is cut away when it is dry.
const skirt = 3.2
export const goalOnWheel = (share) => {
  const y = share * 15, r = reads(goal, y), low = clamp(1 - y / skirt)
  return r + (6.1 - r) * low * low * (3 - 2 * low) * 0.92
}

// ---- Pressing the clay ----
export const presses = 5
export function kneading() {
  const s = { count: 0, last: -9, even: 0, time: 0 }
  return {
    s,
    tick: (dt) => void (s.time += dt),
    // A calm rhythm: about one press a second. Gives how deep the hands go in.
    press() {
      const wait = s.time - s.last
      if (wait < 0.34 || s.count >= presses) return 0
      const calm = !s.count ? 1 : clamp(1 - max(0, 0.6 - wait) / 0.4 - max(0, wait - 2.4) / 4, 0.3)
      s.even += calm
      s.count++
      s.last = s.time
      return 0.6 + 0.4 * calm
    },
    get done() {
      return s.count >= presses && s.time - s.last > 0.75
    },
    get share() {
      return s.count ? s.even / s.count : 0
    },
  }
}

// ---- Until it runs quietly ----
export function centring(seed = 1) {
  const s = { spin: 0, off: 1, lean: 0.12, time: 0, quiet: 0, good: 0, worked: 0 }
  // How firmly the clay wants to be held. It changes slowly, like everything on a wheel.
  const wants = () => 0.56 + 0.15 * sin(s.worked * 0.52 + seed) + 0.05 * sin(s.worked * 1.21 + seed * 2)
  return {
    s, wants,
    // How far from right the pressure may be. It gets kinder with time.
    get room() {
      return 0.13 + min(0.14, max(0, s.time - 22) * 0.012)
    },
    // pedal: the wheel turns. push: −1…1, softer or firmer. to: a pressure given by a finger.
    tick(dt, { pedal, push = 0, to } = {}) {
      s.time += dt
      s.spin = glide(s.spin, pedal ? 1 : 0, pedal ? 1.9 : 0.9, dt)
      if (pedal) s.worked += dt
      s.lean = to === undefined ? clamp(s.lean + push * dt * 0.62) : glide(s.lean, clamp(to), 12, dt)
      const miss = abs(s.lean - wants())
      s.good = clamp(1 - (miss - this.room) / 0.12)
      s.off *= exp(-dt * 0.36 * s.good * s.spin)
      // Too firm, and it is pushed out of the middle again.
      if (s.lean > wants() + this.room + 0.12 && s.spin > 0.4) s.off = min(1, s.off + dt * 0.09)
      s.quiet = s.off < 0.07 ? s.quiet + dt : 0
    },
    get done() {
      return s.quiet > 0.5
    },
    get share() {
      return clamp(1 - (s.off - 0.07) / 0.93)
    },
    // −1 too soft, 0 right, 1 too firm
    get says() {
      return s.good > 0.6 ? 0 : s.lean < wants() ? -1 : 1
    },
    get mark() {
      return clamp(1 - (s.time - 13) / 45, 0.35)
    },
  }
}

// ---- Raising and rounding ----
export const rings = 28
const lump = { r: 6.1, h: 6.4 }, tall = 16.4, thin = 0.3
export function throwing() {
  const r = new Float32Array(rings), bump = new Float32Array(64)
  const s = {
    part: 'open', high: lump.h, hole: 0, hand: { y: lump.h, r: 1.2, press: 0, fast: 0 },
    sway: 0, time: 0, partTime: 0, helped: 0, help: 0, still: 0, passes: 0, back: false, rest: 0,
  }
  // A round loaf at first.
  const loaf = (t) => lump.r * sqrt(max(0, 1 - (t * 0.985) ** 3.4)) * (0.97 + 0.03 * t)
  for (let i = 0; i < rings; i++) r[i] = loaf(i / (rings - 1))
  const before = Float32Array.from(r)
  const at = (y) => {
    const q = clamp(y / s.high) * (rings - 1), i = min(rings - 2, Math.floor(q))
    return r[i] + (r[i + 1] - r[i]) * (q - i)
  }
  const area = () => {
    let sum = 0
    for (let i = 1; i < rings; i++) sum += PI * (r[i] + r[i - 1]) * hypot(r[i] - r[i - 1], s.high / (rings - 1))
    return sum
  }
  const clay = 470
  const self = {
    s, r, bump, at,
    get wall() {
      return clamp(clay / area(), 0.12, 2.4)
    },
    // How near it is to the vase in mind, 0 to 1. The foot is cut later and does not count.
    get share() {
      let sum = 0, n = 0
      for (let i = 0; i <= 20; i++) {
        const t = 0.16 + (0.84 * i) / 20
        // The mouth is small, and one looks at it first.
        const counts = t > 0.93 ? 2.2 : 1
        sum += abs(at(t * s.high) / s.high - goalOnWheel(t) / 15) * counts
        n += counts
      }
      const size = clamp(1 - max(0, 12.4 - s.high) / 4 - max(0, s.high - 18.5) / 5)
      return clamp(1 - (sum / n - 0.013) / 0.17) * size
    },
    get mark() {
      return clamp(self.share * 1.04 - s.sway * 0.1)
    },
    // Where it is farthest from the vase in mind: 'belly', 'mouth', 'low' or ''.
    get lacks() {
      const miss = (t) => goalOnWheel(t) / 15 - at(t * s.high) / s.high
      const belly = max(miss(0.4), miss(0.5), miss(0.6)), mouth = -min(miss(0.94), miss(0.99))
      if (belly > 0.05) return 'belly'
      if (mouth > 0.035) return 'mouth'
      if (-min(miss(0.4), miss(0.6)) > 0.06) return 'wide'
      return ''
    },
    // How high somebody may put a hand.
    get top() {
      return s.high
    },
    // Two ways to work. Keys: up −1…1 along the wall, out −1…1. A finger or a mouse:
    // to { y, r }, the place of the outer hand in the picture; the wall comes after it.
    tick(dt, { up = 0, out = 0, to = null } = {}) {
      s.time += dt
      s.partTime += dt
      const { hand } = s, wasY = hand.y, wall = self.wall
      // At the rim there is nothing more to pull: the hands go back to the foot by themselves,
      // and the next pass begins there. Also when somebody lets go on the way up.
      if (s.part !== 'raise' || to || up < 0) s.back = false
      else if ((up > 0 && hand.y >= s.high - 0.05) || (!up && !out && s.still > 0.25 && hand.y > s.high * 0.6)) s.back = true
      if (s.back) {
        hand.y = max(0.8, hand.y - 18 * dt)
        if (hand.y <= 0.8) s.back = false
        up = out = 0
      }
      const works = !!(up || out || to)
      s.still = works ? 0 : s.still + dt
      hand.press = glide(hand.press, works ? 1 : 0, works ? 14 : 5, dt)
      if (s.part === 'open') {
        // Both thumbs go down in the middle, and the clay opens.
        const down = to ? clamp((s.high * (1 - 0.78 * s.hole) - to.y) * 0.6, 0, 1.2) : max(0, -up, abs(out) * 0.8)
        s.hole = min(1, s.hole + down * dt * 0.42)
        const e = ease(s.hole)
        s.high = lump.h - 0.5 * e
        for (let i = 0; i < rings; i++) {
          const t = i / (rings - 1), bowl = 6.15 - 0.5 * t - 0.75 * max(0, t - 0.86) / 0.14
          r[i] = before[i] + (bowl - before[i]) * e
        }
        hand.y = s.high * (1 - 0.72 * s.hole)
        hand.r = 1.1 + e
        hand.fast = down
        for (let i = 0; i < bump.length; i++) bump[i] = max(bump[i], 0.35 * e)
        if (s.hole >= 1) self.go('raise')
        return
      }
      let fast = 0
      if (s.part !== 'done') {
        // The hand along the wall.
        const speed = s.part === 'raise' ? 6.6 : 7.5
        const wanted = to ? clamp(to.y, 0.35, s.high) : clamp(hand.y + up * speed * dt, 0.35, s.high)
        const step = to ? clamp((wanted - hand.y) * min(1, dt * 16), -26 * dt, 26 * dt) : wanted - hand.y
        hand.y += step
        fast = abs(step) / max(dt, 1e-3)
        // Up along the wall, and it grows; as far as there is clay to give.
        const give = clamp((wall - thin) / 0.35)
        if (step > 0 && works) {
          const more = step * (s.part === 'raise' ? (to ? 0.5 : 0.38) : hand.y > s.high - 1.4 ? 0.22 : 0.035) * give * clamp(((s.part === 'raise' ? 19.5 : 16.4) - s.high) / 1.4)
          s.high += more
          hand.y += more * (hand.y / s.high)
          if (s.part === 'raise') {
            // Pulled between two fingers it comes in towards a cylinder.
            for (let i = 0; i < rings; i++) {
              const t = i / (rings - 1), tube = 6.05 - 0.95 * ease(t * 1.4)
              r[i] += (tube - r[i]) * min(1, step * 0.075)
            }
          }
        }
        // Out and in.
        const here = at(hand.y)
        let wish = out * 0.62
        // Near the line in your mind the hands go more carefully.
        const line = (goalOnWheel(hand.y / s.high) / 15) * s.high
        // A finger on a small screen covers what it does. Close to the line the clay meets it half-way.
        if (to && to.r !== undefined) wish = clamp(to.r + (line - to.r) * (s.part === 'round' ? 0.6 * exp(-(((to.r - line) / 1.5) ** 2)) : 0) - here, -1.7, 1.7)
        const near = 1 - 0.55 * exp(-(((here - line) / 0.5) ** 2))
        const toLine = (line - here) * wish > 0
        if (!to && toLine) wish *= near
        const soft = s.part === 'raise' ? 0.45 : 1
        let d = wish * min(1, dt * (to ? 9 : 3.6)) * soft
        if (d > 0) d *= clamp((wall - thin * 0.8) / 0.12, 0.12, 1)
        if (abs(d) > 1e-6) {
          const wide = to ? 2.6 : 2.3, reach = hand.y > s.high * 0.8 ? wide - 5 * (hand.y / s.high - 0.8) : wide
          for (let i = 0; i < rings; i++) {
            const y = (i / (rings - 1)) * s.high, w = exp(-(((y - hand.y) / reach) ** 2))
            r[i] = clamp(r[i] + d * w, i > rings - 4 ? 1.75 : 2.2, 10.6)
          }
          // It sinks a little when the belly goes out.
          if (d > 0) s.high -= d * 0.07
          fast += (abs(d) / max(dt, 1e-3)) * 1.6
        }
        hand.r = at(hand.y)
        // What was sharp gets round, as under a wet sponge.
        const calm = works ? 0.9 : 0.25, a = Float32Array.from(r)
        for (let i = 1; i < rings - 1; i++) r[i] += ((a[i - 1] + a[i + 1]) / 2 - a[i]) * min(0.45, dt * 5 * calm)
        r[rings - 1] += (2 * a[rings - 2] - a[rings - 3] - a[rings - 1]) * min(0.2, dt * 1.2 * calm)
        r[rings - 1] = max(1.75, r[rings - 1])
        // Fingers leave rings: deep ones when they hurry, hardly any when they take their time.
        if (works) {
          const q = clamp(hand.y / s.high) * (bump.length - 1)
          for (let i = 0; i < bump.length; i++) {
            const w = exp(-(((i - q) / 3.4) ** 2))
            bump[i] += (clamp(fast / 13, 0.12, 1) - bump[i]) * w * min(1, dt * 7)
          }
        }
        // Whoever hurries makes it sway.
        s.sway = clamp(s.sway + dt * (clamp((fast - 10) / 14) * 1.5 + (wall < thin * 1.1 && works ? 0.35 : 0)))
        s.sway *= exp(-dt * (works ? 0.42 : 0.95))
      }
      hand.fast = glide(hand.fast, fast, 9, dt)
      if (wasY < s.high * 0.86 && hand.y >= s.high * 0.86) s.passes++
      // Somebody who has done this a thousand times lays her hands over yours.
      if (s.help > 0) {
        s.help = max(0, s.help - dt)
        const k = 1 - exp(-dt * 0.62)
        for (let i = 0; i < rings; i++) r[i] += (goalOnWheel(i / (rings - 1)) - r[i]) * k
        s.high += (15 - s.high) * k
        s.sway *= exp(-dt * 2)
      }
      if (s.part === 'raise' && s.high >= tall - 1.4) self.go('round')
    },
    go(part) {
      s.part = part
      s.partTime = 0
      if (part === 'raise') s.hand.y = 0.8
      if (part === 'round') s.hand.y = s.high * 0.48
    },
    askHelp() {
      if (s.help > 0 || s.part !== 'round') return false
      s.helped++
      s.help = 2.2
      return true
    },
    get good() {
      // Whoever has worked at it for a while need not get it that exactly.
      return s.part === 'round' && self.share > 0.95 - 0.11 * clamp((s.partTime - 30) / 60)
    },
    // What stands on the wheel now: [[r, y], …] from the foot to the mouth.
    outline: () => Array.from(r, (q, i) => [q, (i / (rings - 1)) * s.high]),
    finish() {
      s.part = 'done'
      return trimmed(self.outline())
    },
  }
  return self
}

// Dry and hard, the broad foot is cut away: from the wall it goes in to a small ring.
// Gives the outline in metres, as vaseLetters.js reads it.
export function trimmed(pts) {
  const high = pts.at(-1)[1], cut = skirt * (high / 15), wall = reads(pts, cut), own = reads(goal, skirt), k = wall / own, out = []
  for (const [r, y] of goal) if (y < skirt - 0.35) out.push([max(2.2, r * (y < 0.6 ? 0.35 + 0.65 * k : k)), (y * high) / 15])
  const n = 22
  for (let i = 0; i <= n; i++) {
    const y = cut + ((high - cut) * i) / n
    out.push([reads(pts, y), y])
  }
  // The mouth is rounded off a little.
  const [r, y] = out.at(-1)
  out[out.length - 1] = [r + 0.12, y - 0.14]
  out.push([r - 0.02, y])
  return out.map(([a, b]) => [+(a / 100).toFixed(4), +(b / 100).toFixed(4)])
}

// ---- The fire ----
export const fires = [1000, 1250]
export function dial(wanted) {
  const s = { degrees: 0, click: 0 }
  return {
    s, wanted,
    // The knob holds a little at every fifty degrees.
    turn(by) {
      const was = Math.round(s.degrees / 50), near = abs(s.degrees - Math.round(s.degrees / 50) * 50) < 6
      s.degrees = clamp(s.degrees + by * (near ? 0.62 : 1), 0, 1300)
      return Math.round(s.degrees / 50) !== was
    },
    get right() {
      return abs(s.degrees - wanted) <= 25
    },
    get mark() {
      return clamp(1 - (abs(s.degrees - wanted) - 25) / 250)
    },
  }
}

// ---- The brush ----
// How far the pencil line leaves its row, in centimetres. turn: radians round the vase.
export const pencil = (row, turn) => 0.2 * sin(turn * 2 + row * 2.1) + 0.07 * sin(turn * 5 + row * 4.3)
export const ownRows = 3
// lines: the first rows of written(…).lines; place(pos) → { row, turn } of the letter there.
export function brushing(lines, place) {
  const s = { pos: lines[0].from, hold: 0, y: 0, ink: 1, dips: 0, dipping: 0, line: 0, wet: 0, letters: 0, row: 0, miss: 0, moving: 0 }
  const end = lines.at(-1).to
  // What the player did, for the vase that is kept: how far off the line, in millimetres.
  const drift = lines.map(() => [])
  return {
    s, drift, end,
    get want() {
      const { row, turn } = place(s.pos)
      return pencil(row, turn)
    },
    dip() {
      if (s.dipping > 0) return false
      s.dipping = 1.05
      s.dips++
      return true
    },
    // hold: the brush is on the vase. move: −1…1. to: a height given by a finger.
    tick(dt, { hold, move = 0, to } = {}) {
      if (this.done) return
      if (s.dipping > 0) {
        s.dipping = max(0, s.dipping - dt)
        if (s.dipping < 0.45) s.ink = glide(s.ink, 1, 12, dt)
        s.moving = glide(s.moving, 0, 14, dt)
        return
      }
      s.y = to === undefined ? clamp(s.y + move * dt * 0.95, -0.8, 0.8) : glide(s.y, clamp(to, -0.8, 0.8), 13, dt)
      s.moving = glide(s.moving, hold ? 1 : 0, hold ? 5 : 16, dt)
      if (s.moving < 0.04) return
      const was = s.pos
      s.pos = min(end, s.pos + dt * 3.3 * s.moving)
      s.ink = max(0, s.ink - dt * 0.07 * s.moving)
      const { row, share } = place(s.pos)
      s.row = row
      s.miss = abs(s.y - this.want)
      // One letter after the other is looked at when it is done.
      if (Math.floor(s.pos) !== Math.floor(was)) {
        s.letters++
        s.line += clamp(1 - (s.miss - 0.09) / 0.24)
        s.wet += clamp(s.ink / 0.16)
        drift[row][Math.round(share * 23)] = Math.round((s.y - this.want) * 10)
      }
    },
    // From nearly black to nearly nothing.
    get dark() {
      return 0.05 + 0.72 * s.ink ** 0.8
    },
    get done() {
      return s.pos >= end
    },
    get share() {
      return (s.pos - lines[0].from) / (end - lines[0].from)
    },
    get mark() {
      // Whoever writes three rows by hand has earned something, however crooked they are.
      return s.letters ? clamp(((s.line * 0.72 + s.wet * 0.28) / s.letters - 0.12) / 0.8, 0.2 * clamp(s.letters / 20)) : 0
    },
  }
}

// ---- The bucket ----
export function glazing() {
  const s = { deep: 0, most: 0, under: 0, lets: false, time: 0 }
  return {
    s,
    tick(dt, hold) {
      s.time += dt
      s.deep = clamp(s.deep + (hold ? dt / 1.15 : -dt / 0.95))
      s.most = max(s.most, s.deep)
      if (s.deep > 0.97) s.under += dt
      // Whoever lets go too early may push it down again. Up in the air it is over, unless it
      // has hardly been in there.
      if (!hold && (s.most > 0.97 || (s.most > 0.4 && s.deep <= 0))) s.lets = true
    },
    get done() {
      return s.lets && s.deep <= 0
    },
    // How much of it is covered, and how much too much there is on it.
    get coat() {
      return s.most > 0.97 ? 1 : s.most
    },
    get runs() {
      return clamp((s.under - 3.2) / 2.6)
    },
    get mark() {
      return clamp(1 - (1 - this.coat) * 1.6 - this.runs * 0.6, 0.1)
    },
  }
}

// ---- What it is worth ----
export const starsFor = (points) => (points >= 80 ? 3 : points >= 55 ? 2 : 1)
// Every mark from 0 to 1.
export function worth({ knead = 0, centre = 0, shape = 0, letters = 0, glaze = 0, fire = 0 }) {
  const parts = {
    shape: Math.round(40 * clamp(shape)),
    letters: Math.round(40 * clamp(letters)),
    care: Math.round(3 * clamp(knead) + 7 * clamp(centre) + 6 * clamp(glaze) + 4 * clamp(fire)),
  }
  const points = parts.shape + parts.letters + parts.care
  return { ...parts, points, stars: starsFor(points) }
}

// ---- Your own vases ----
export const shelfKey = 'yerevan.vases.v1', shelfRoom = 6
const fine = (v) => v && Array.isArray(v.outline) && v.outline.length > 5 && v.outline.length < 60 &&
  v.outline.every((p) => Array.isArray(p) && p[0] > 0 && p[0] < 0.2 && p[1] >= 0 && p[1] < 0.3)
export function readShelf(text) {
  try {
    const list = JSON.parse(text ?? '[]')
    return Array.isArray(list) ? list.filter(fine).slice(-shelfRoom) : []
  } catch {
    return []
  }
}
export const putOnShelf = (list, vase) => [...list, vase].slice(-shelfRoom)
