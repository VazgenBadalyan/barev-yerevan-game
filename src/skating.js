// How one skates on wild ice, and what a programme is worth. No pictures here, so that
// tests can skate whole programmes.
//
// A blade runs along its length and holds against the side. Whoever leans stands on an
// edge, and the edge draws a curve: the faster, the wider. Speed comes from pushes and
// goes away very slowly. Everything that is done is carried by that speed.
//
// Time runs in steps of its own (1 / 120 s), so a slow phone and a fast computer skate
// the same line. Directions (course) as in the city's compass: 0 north, PI / 2 east.
const { PI, sin, cos, tan, abs, min, max, hypot, exp, sqrt, round, sign, atan2, floor } = Math
const TAU = PI * 2
export const pace = 1 / 120
export const pull = 9
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
export const wrap = (a) => atan2(sin(a), cos(a))
const ease = (t) => t * t * (3 - 2 * t)

export const top = 7.4 // the fastest one gets by pushing, metres a second
const deepest = 0.47 // the strongest lean, radians: 27 degrees
const hydroLean = 0.8

// What counts. The points are those of a clean move done for the first time.
export const moves = {
  glide: { name: 'Long edge', points: 15 },
  crossovers: { name: 'Crossovers', points: 20 },
  swizzle: { name: 'Backward swizzles', points: 15 },
  backcross: { name: 'Backward crossovers', points: 30 },
  clown: { name: 'One leg up', points: 15 },
  hop: { name: 'Little jump', points: 15 },
  halfturn: { name: 'Half-turn jump', points: 35 },
  three: { name: 'Three-turn', points: 30 },
  stop: { name: 'Hockey stop', points: 20 },
  spin: { name: 'Two-foot spin', points: 35 },
  onefoot: { name: 'One-foot spin', points: 55 },
  spiral: { name: 'Spiral', points: 45 },
  duck: { name: 'Shoot the duck', points: 50 },
  hydro: { name: 'Low glide', points: 55 },
  waltz: { name: 'Waltz jump', points: 60 },
  single: { name: 'Single jump', points: 80 },
  axel: { name: 'Axel', points: 110 },
  double: { name: 'Double jump', points: 140 },
  circle: { name: 'A circle', points: 40 },
  eight: { name: 'A figure eight', points: 90 },
  spot: { name: 'A beautiful spot', points: 25 },
}
// The second time a move is worth less, and so on.
export const novelty = [1, 0.65, 0.4, 0.25, 0.15]
export const most = 5 // the highest factor of a combination
export const length = 110 // seconds of a programme
// One star for coming, two for a real programme of at least three things, three for one with many points and with
// different things in it.
export const stars = [0, 700, 2200]
export const variety = 5
export const starsFor = (points, kinds = variety) => 1 + +(points >= stars[1] && kinds >= 3) + +(points >= stars[2] && kinds >= variety)

const free = { on: true, snow: 0, edge: 999, inward: 0 }

// ground(x, z) → { on, snow, edge, inward }: is there ice, how much snow lies on it, how
// far is it to the markers, and which way leads back to the middle.
export function skating({ ground = () => free } = {}) {
  const s = {
    x: 0, z: 0, y: 0, course: 0, speed: 0, vy: 0,
    lean: 0, // to the right is positive
    turned: 0, // how the body is turned against the way it goes: PI is backwards
    back: false, mode: 'skate',
    stroke: 0, side: 1, pushing: 0, // where in the push, with which leg, how strongly
    bend: 0, // knees bent for a jump
    spiral: 0, low: 0, duck: 0, clown: 0, swizzle: 0, stopping: 0, landing: 0, wobble: 0, sway: 0,
    whirl: 0, arms: 0, foot: 0, // a spin: how fast, arms in, one foot
    t: 0, snow: 0, on: true, edge: 999, spray: 0, scrape: 0,
    doing: null, // the move that is going on: { id, share, points }
  }
  // plain: the brake only stops, for the first steps.
  const input = { push: 0, brake: 0, steer: 0, jump: false, spin: false, spiral: false, low: false, plain: false }
  const last = { x: 0, z: 0, y: 0, course: 0, turned: 0, lean: 0 }
  const show = { ...last }
  let rest = 0, events = [], under = free, look = 0
  let fish = false, braked = -1, stopFrom = 0, stopSide = 1, brakeUsed = false, jumpUsed = false, spinUsed = false
  let turn = null // a quick turn of the body: { from, to, t, long }
  let flight = null, spinning = null, fell = 0, chosen = false, warned = false, still = 0
  const held = { spiral: 0, low: 0, lean: 0, clown: 0, glide: 0, cross: 0, back: 0, swizzle: 0 }
  const paid = { glide: false, cross: false, back: false, swizzle: false }

  // ---- What it is worth
  const used = new Map()
  const score = { points: 0, best: null, chain: [], factor: 1, longest: 0, done: [], open: true }
  const tell = (type, more) => events.push({ type, ...more })
  const worth = (id, quality = 1, joined = !score.chain.includes(id)) => {
    const again = novelty[min(novelty.length - 1, used.get(id) ?? 0)]
    const factor = min(most, score.chain.length + +joined)
    return { points: max(5, round((moves[id].points * quality * again * max(1, factor)) / 5) * 5), factor: max(1, factor) }
  }
  function pay(id, quality = 1, more = {}) {
    const joined = !score.chain.includes(id), { points, factor } = worth(id, quality, joined)
    if (joined) score.chain.push(id)
    used.set(id, (used.get(id) ?? 0) + 1)
    score.factor = factor
    score.longest = max(score.longest, score.chain.length)
    if (score.open) {
      score.points += points
      score.done.push(id)
      if (!score.best || points > score.best.points) score.best = { id, points, name: more.name ?? moves[id].name }
    }
    tell('move', { id, name: moves[id].name, points, factor, quality, again: used.get(id) - 1, ...more })
  }
  function loose(why) {
    if (score.chain.length > 1) tell('chain', { count: score.chain.length, why })
    score.chain = []
    score.factor = 1
  }

  // ---- The line on the ice: circles and eights
  const trail = []
  let turnedSoFar = 0, lastRing = null, sinceMark = 0
  function mark(h) {
    if (s.mode !== 'skate' || s.speed < 1 || !s.on) {
      if (s.mode !== 'air') trail.length = 0
      return
    }
    sinceMark += s.speed * h
    if (sinceMark < 0.25) return
    sinceMark = 0
    trail.push({ x: s.x, z: s.z, a: turnedSoFar, t: s.t })
    if (trail.length > 420) trail.shift()
    const now = trail.at(-1)
    // Go back along the line to where it was one whole turn ago. The curve must have gone
    // one way all the time, and come back to itself.
    for (let i = trail.length - 2; i >= 0; i--) {
      const q = trail[i], bent = now.a - q.a
      if (abs(bent) < TAU * 0.97) continue
      let cx = 0, cz = 0
      const n = trail.length - i
      for (let k = i; k < trail.length; k++) {
        cx += trail[k].x / n
        cz += trail[k].z / n
      }
      let near = Infinity, far = 0
      for (let k = i; k < trail.length; k++) {
        const r = hypot(trail[k].x - cx, trail[k].z - cz)
        near = min(near, r)
        far = max(far, r)
      }
      const r = (near + far) / 2, gap = hypot(now.x - q.x, now.z - q.z)
      if (r > 1 && r < 16 && gap < r * 0.75 && near > far * 0.5) ring({ x: cx, z: cz, r, way: sign(bent), from: q.t, t: s.t, line: trail.slice(i).map((k) => [k.x, k.z]) })
      break
    }
  }
  function ring(now) {
    const before = lastRing
    trail.length = 0
    const pair = before && before.way !== now.way && now.from - before.t < 6 && abs(hypot(now.x - before.x, now.z - before.z) / (now.r + before.r) - 1) < 0.55
    if (pair) {
      lastRing = null
      return pay('eight', 1, { line: [...before.line, ...now.line], x: now.x, z: now.z })
    }
    lastRing = now
    pay('circle', 1, { line: now.line, x: now.x, z: now.z, r: now.r })
  }

  // ---- Moving
  const leaning = () => (abs(s.lean) > 0.06 ? sign(s.lean) : abs(input.steer) > 0.2 ? sign(input.steer) : s.side)
  function face(to, long, way) {
    // The body turns to a new side of the way, the short way round or as it is asked to.
    let by = wrap(to - s.turned)
    if (way && abs(by) > 0.6 && sign(by) !== way) by += way * TAU
    turn = { from: s.turned, by, t: 0, long }
  }
  function goBack(back, quick = 0.3, way = 0) {
    s.back = back
    face(back ? PI : 0, quick, way)
  }
  function settle(h) {
    if (turn) {
      turn.t = min(1, turn.t + h / turn.long)
      s.turned = turn.from + turn.by * ease(turn.t)
      if (turn.t < 1) return
      turn = null
    }
    const goal = s.back ? PI : 0
    s.turned = goal + wrap(s.turned - goal) * exp(-h * 9)
  }
  function take(h) {
    // Off the ice.
    const charge = clamp(s.bend, 0.15, 1), v = min(s.speed, 7)
    s.mode = 'air'
    s.vy = 1.95 + 0.85 * charge + 0.08 * v
    s.y = 0.0001
    turn = null
    flight = { from: s.turned, back: s.back, w: 0, rate: TAU * (1.34 + 0.2 * v + 0.62 * charge), way: 0, free: 0, long: (2 * s.vy) / pull, t: 0, charge }
    s.pushing = 0
    tell('jump', { power: charge })
  }
  function fly(h) {
    const f = flight
    f.t += h
    s.y += s.vy * h - (pull / 2) * h * h
    s.vy -= pull * h
    const left = max(h, (s.vy + sqrt(max(0, s.vy * s.vy + 2 * pull * max(0, s.y)))) / pull)
    const wish = abs(input.steer) > 0.3 ? sign(input.steer) : 0
    if (wish && !f.way && left > 0.12) f.way = wish
    if (f.way && wish === f.way) {
      f.w += (f.way * f.rate - f.w) * (1 - exp(-h / 0.13))
      f.free = 0
    } else if (f.way) {
      // Letting go opens the arms, and the body looks for the way to land: backwards
      // best, as skaters do, or else forwards.
      f.free += h
      const guess = s.turned + f.w * left * 0.6
      if (f.goal === undefined) {
        let best = Infinity
        for (let k = floor(guess / PI) - 2; k <= floor(guess / PI) + 3; k++) {
          const ahead = (k * PI - s.turned) * f.way, off = abs(k * PI - guess) - (k % 2 ? 1.5 : 0)
          if (ahead > -0.5 && ahead < abs(f.rate) * left * 1.05 + 0.35 && off < best) [best, f.goal] = [off, k * PI]
        }
        f.goal ??= round(guess / PI) * PI
      }
      const need = (f.goal - s.turned) / max(0.03, left)
      f.w += (clamp(need, -f.rate * 1.1, f.rate * 1.1) - f.w) * (1 - exp(-h / 0.045))
    }
    s.turned += f.w * h
    s.whirl = f.w
    s.lean *= exp(-h * 5)
    if (s.y > 0) return
    land(f)
  }
  function land(f) {
    s.y = 0
    s.vy = 0
    s.mode = 'skate'
    const nearest = round(s.turned / PI) * PI, off = abs(s.turned - nearest)
    const turns = abs(nearest - f.from) / TAU, half = round(turns * 2)
    // The last bit is turned on the blade. For more turns there is less of it.
    const wrong = max(0, off - (half > 3 ? 0.38 : 0.55))
    s.back = round(nearest / PI) % 2 !== 0
    s.whirl = 0
    flight = null
    chosen = false
    const thick = s.snow > 0.75 && s.speed > 2.5
    if (wrong > 0.95 || (thick && half > 1)) return fall(thick ? 'snow' : 'turn')
    s.landing = 1
    held.after = 0
    const clean = wrong < 0.45
    tell('land', { power: 0.5 + f.charge * 0.5, clean })
    if (!clean) {
      s.wobble = 1
      s.speed *= 0.72
    } else s.speed *= 0.96
    const id = half <= 0 ? 'hop' : half === 1 ? (f.back ? 'halfturn' : 'waltz') : half === 2 ? 'single' : half === 3 ? (f.back ? 'single' : 'axel') : 'double'
    // A higher and longer one looks better.
    pay(id, clean ? 0.9 + 0.2 * f.charge : 0.55, { turns: half / 2, clean })
  }
  function whirl(h) {
    const q = spinning
    q.t += h
    s.speed *= exp(-h / 0.42)
    if (q.out === undefined) {
      s.foot += ((q.strong && q.t > 1.9 ? 1 : 0) - s.foot) * (1 - exp(-h * 5))
      s.arms += ((q.t > 0.85 ? 1 : 0) - s.arms) * (1 - exp(-h * 3.2))
      q.store *= exp(-h * (0.13 + 0.03 * s.snow))
      const w = q.store / (1 - 0.56 * s.arms)
      s.whirl = q.way * w * min(1, q.t / 0.3)
      s.turned += s.whirl * h
      q.turns += abs(s.whirl * h) / TAU
      s.doing = q.turns > 1.2 ? { id: s.foot > 0.5 ? 'onefoot' : 'spin', share: clamp(q.turns / 9), ...worth(s.foot > 0.5 ? 'onefoot' : 'spin', spinWorth(q)) } : null
      const tired = w < TAU * 0.85 && q.t > 1.6
      if (input.spin && !tired) return
      // The way out: the arms open and the body comes round once more until it goes
      // backwards along the way it came.
      q.clean = !tired
      const goal = PI, ahead = ((((goal - s.turned) * q.way) % TAU) + TAU) % TAU
      q.out = 0
      q.from = s.turned
      q.by = ahead < 1.1 ? ahead + TAU : ahead
      q.long = max(0.32, (2 * q.by) / max(3, abs(s.whirl) + 1.5))
      return
    }
    q.out = min(1, q.out + h / q.long)
    const e = 1 - (1 - q.out) ** 2
    s.turned = q.from + q.way * q.by * e
    s.whirl = ((q.way * q.by * 2 * (1 - q.out)) / q.long)
    s.arms *= exp(-h * 9)
    if (q.out > 0.55) s.foot *= exp(-h * 9)
    if (q.turns > 1) s.speed += (min(2.2, 1.1 + 0.2 * q.entry) - s.speed) * (1 - exp(-h * 5))
    if (q.out < 1) return
    s.mode = 'skate'
    s.back = true
    chosen = false
    s.whirl = s.arms = s.foot = 0
    s.turned = PI
    s.landing = q.turns > 1 ? 1 : 0.3
    s.doing = null
    spinning = null
    if (q.turns < 1.4) return
    if (!q.clean) s.wobble = 1
    pay(q.one ? 'onefoot' : 'spin', spinWorth(q), { turns: floor(q.turns), clean: q.clean })
  }
  const spinWorth = (q) => clamp(0.55 + q.turns / 11, 0.6, 1.6) * (q.clean === false ? 0.6 : 1)
  function fall(why) {
    s.mode = 'fall'
    fell = 0
    turn = null
    s.wobble = s.landing = s.bend = s.spiral = s.low = s.clown = 0
    s.doing = null
    for (const k in held) held[k] = 0
    loose('fall')
    tell('fall', { why })
  }

  function skate(h) {
    const { push, brake, steer } = input, v = s.speed, back = s.back
    // A pose that is held: one at a time.
    const wantLow = input.low && s.on && s.snow < 0.6 && v > 1.4, wantSpiral = !wantLow && input.spiral && s.on && v > (s.spiral > 0.5 ? 1.5 : 2.2)
    const wantClown = !wantLow && input.spiral && !wantSpiral && s.on && v > 0.7
    const go = (key, on, quick) => (s[key] += ((on ? 1 : 0) - s[key]) * (1 - exp(-h * quick)))
    go('spiral', wantSpiral, wantSpiral ? 3.6 : 5)
    go('low', wantLow, wantLow ? 4.4 : 5)
    go('clown', wantClown && s.spiral < 0.3, 4.5)
    hold('spiral', wantSpiral && s.spiral > 0.6, h)
    hold('clown', wantClown && s.clown > 0.6, h)
    if (wantLow) held.lean += (abs(s.lean) - held.lean) * min(1, h / max(0.1, held.low))
    go('duck', wantLow && abs(steer) < 0.3 && abs(s.lean) < 0.24, 4)
    hold('low', wantLow && s.low > 0.6, h)
    const posed = max(s.spiral, s.low, s.clown)

    // Bending the knees for a jump.
    if (input.jump && !jumpUsed && s.on && !wantLow && !wantSpiral) {
      s.bend = min(1, s.bend + h / 0.42)
      held.jump = (held.jump ?? 0) + h
      // Whoever curves with bent knees turns round first and jumps from backwards, as
      // skaters do for a single and a double.
      if (!back && !turn && held.jump > 0.24 && abs(steer) > 0.5 && v > 2.4) {
        goBack(true, 0.3, sign(steer))
        chosen = false
        tell('turn', { quiet: true })
      }
    } else if (s.bend > 0) {
      const ready = !input.jump && !jumpUsed && held.jump > 0
      held.jump = 0
      if (ready && s.on) return take(h)
      s.bend = max(0, s.bend - h * 5)
    }
    if (!input.jump) jumpUsed = false

    // Into a spin.
    if (input.spin && !spinUsed && s.on && s.snow < 0.7 && posed < 0.5 && s.bend < 0.1) {
      spinUsed = true
      const way = abs(steer) > 0.2 ? sign(steer) : abs(s.lean) > 0.08 ? sign(s.lean) : -1
      s.mode = 'spin'
      turn = null
      s.landing = 0
      s.pushing = 0
      spinning = { t: 0, way, turns: 0, store: TAU * (0.86 + 0.11 * min(v, 5.5)), strong: v > 1.4, entry: v, get one() { return this.strong && this.t > 2.6 } }
      return tell('spin', { way })
    }
    if (!input.spin) spinUsed = false

    // The brake: a short touch while gliding turns you round, a longer one stops you.
    if (brake > 0.4 && s.on) {
      if (!brakeUsed) {
        braked = 0
        brakeUsed = true
        stopFrom = v
      }
      if (braked >= 0) braked += h
      if (braked > 0.2 && v > 1.1 && !fish) {
        braked = -1
        s.mode = 'stop'
        stopFrom = v
        stopSide = leaning() || 1
        s.landing = 0
        face(back ? PI - stopSide * PI / 2 : stopSide * PI / 2, 0.22)
        return tell('scrape', { power: clamp(v / 6) })
      }
    } else {
      if (braked >= 0 && braked < 0.2 && v > 1.6 && s.on && !turn && !input.plain) {
        chosen = !back
        goBack(!back, 0.3, leaning())
        tell('turn', {})
        if (v > 2.2) pay('three', clamp(0.8 + (v - 2.2) * 0.1, 0.8, 1.15))
      }
      braked = -1
      brakeUsed = false
    }
    // Standing still and pulling back: small fish shapes, backwards.
    if (brake > 0.4 && braked > 0.2 && v <= 1.1) fish = !input.plain
    if (brake <= 0.4) fish = false
    const swizzle = fish && s.on
    if (swizzle && !back) {
      chosen = true
      goBack(true, 0.5)
    }
    s.swizzle += ((swizzle && s.back ? 1 : 0) - s.swizzle) * (1 - exp(-h * 6))

    // After a jump or a spin the first push turns you forwards again. Who has turned
    // round by himself stays that way.
    s.landing = s.landing > 0 ? max(0, s.landing - h / 1.15) : 0
    if (back && !chosen && !turn && push > 0.3 && s.landing < 0.25 && s.bend < 0.05 && !input.jump) goBack(false, 0.45, leaning())

    // Pushing: long strokes, left and right in turn, or over the other foot in a curve.
    const strong = s.on && posed < 0.2 && s.bend < 0.2 && s.landing < 0.35 && !swizzle ? push : 0
    s.pushing += (strong - s.pushing) * (1 - exp(-h * (strong > s.pushing ? 7 : 3.4)))
    const rate = s.swizzle > 0.5 ? 0.9 : v < 2 ? 0.8 : 0.66
    if (s.pushing > 0.02 || s.swizzle > 0.05) {
      const before = s.stroke
      s.stroke += h * rate * clamp(max(s.pushing, s.swizzle) * 1.6)
      if (floor(before * 2) !== floor(s.stroke * 2)) {
        s.side = floor(s.stroke * 2) % 2 ? -1 : 1
        tell('push', { side: s.side, power: clamp(v / 6, 0.3, 1) * max(s.pushing, s.swizzle) })
      }
    }
    const p = (s.stroke * 2) % 1, beat = p > 0.06 && p < 0.66 ? sin(((p - 0.06) / 0.6) * PI) ** 2 * 3.33 : 0
    const limit = back ? top * 0.72 : top
    let gain = 2.35 * s.pushing * max(0, 1 - (v / limit) ** 2) * beat
    if (s.swizzle > 0.3 && v < 2.2) gain = 1.5 * beat * s.swizzle
    if (!s.on) gain = v < 1.3 ? 3 * push : 0

    // What the ice takes back. A strong edge takes a little more.
    const drag = 0.085 + 0.0042 * v * v + 0.16 * (s.lean / deepest) ** 2 + 1.5 * s.snow * clamp(v / 1.5) + (s.on ? 0 : v > 1.2 ? 7 : 2.4 * (push ? 0 : 1)) + (braked >= 0 && !s.swizzle ? 0.8 : 0) + s.clown * 0.05 - s.spiral * 0.03
    s.speed = max(0, v + (gain - drag) * h)
    if (s.speed < 0.02 && !gain) s.speed = 0

    // The edge.
    const hard = s.low > 0.4 ? hydroLean : deepest * (1 - 0.55 * s.spiral) * (1 - 0.6 * s.clown) * (1 - 0.35 * s.landing)
    const goal = steer * hard * clamp(v / 3, 0.12, 1)
    s.lean += (goal - s.lean) * (1 - exp(-h / (s.low > 0.4 ? 0.3 : 0.24)))
    let w = (9.81 * tan(min(s.lean * sign(s.lean), 0.62)) * sign(s.lean)) / max(v, 2.3)
    w = clamp(w, -1.9, 1.9) * (1 - 0.3 * s.low)
    // Almost standing one simply steps round.
    w += steer * 1.7 * clamp(1 - v / 1.8)
    if (s.edge < 14 && s.on) {
      // Near the markers and near the shore the curve leads back by itself.
      const near = clamp((14 - s.edge) / 12) * clamp(v), off = wrap(under.inward - s.course)
      if (!warned && !under.shore && abs(off) > 1 && v > 1) {
        warned = true
        tell('markers', {})
      }
      if (abs(off) > 0.4) w += clamp(off, -1, 1) * 1.9 * near
      if (s.edge < 0) s.speed = min(s.speed, max(1.2, 3 + s.edge * 0.3))
    } else if (s.edge > 24) warned = false
    s.course += w * h
    turnedSoFar += w * h
    settle(h)

    // Moves that come by themselves from skating well.
    const quiet = push < 0.1 && !swizzle && posed < 0.2 && s.bend < 0.05 && s.landing < 0.05 && s.on
    long('glide', quiet && v > 2.6 && abs(s.lean) > 0.13, h, 1.1)
    long('cross', !s.back && s.pushing > 0.7 && abs(s.lean) > 0.2 && v > 2.4, h, 1.3, 'crossovers')
    long('back', s.back && s.pushing > 0.7 && v > 2, h, 2.4, 'backcross')
    long('swizzle', s.swizzle > 0.7 && v > 0.8, h, 2.2)

    // A combination lives as long as the skating flows.
    if (s.speed < 1 && s.bend < 0.1) {
      still += h
      if (still > 1.5 && score.chain.length) loose('still')
    } else still = 0
  }
  // A pose that brings more the longer it is held, up to a point.
  const poses = {
    spiral: { value: (t) => clamp(0.55 + t * 0.32, 0, 1.7), least: 0.9, which: () => 'spiral' },
    clown: { value: () => 1, least: 0.8, which: () => 'clown' },
    low: { value: (t) => clamp(0.55 + t * 0.36, 0, 1.7), least: 0.9, which: () => (held.lean > 0.24 ? 'hydro' : 'duck') },
  }
  function hold(key, on, h) {
    const { value, least, which } = poses[key]
    if (on) {
      held[key] += h
      if (held[key] > 0.25) s.doing = { id: which(), share: clamp(held[key] / 3.6), ...worth(which(), value(held[key])) }
    } else if (held[key] > 0) {
      const t = held[key], id = which()
      held[key] = 0
      s.doing = null
      if (t >= least) pay(id, value(t), { held: t })
      if (key === 'low') held.lean = 0
    }
  }
  function long(key, on, h, need, id = key) {
    if (!on) {
      held[key] = max(0, held[key] - h * 4)
      if (!held[key]) paid[key] = false
      return
    }
    held[key] += h
    if (held[key] < need || paid[key]) return
    paid[key] = true
    held[key] = 0.6
    pay(id)
  }
  function stop(h) {
    s.stopping = min(1, s.stopping + h / 0.2)
    settle2(h)
    s.pushing *= exp(-h * 8)
    s.lean *= exp(-h * 6)
    s.speed = max(0, s.speed - 6.4 * s.stopping * h)
    s.spray = s.stopping * clamp(s.speed / 4)
    if (s.speed > 0.12 && input.brake > 0.4) return
    const done = s.speed <= 0.12
    s.mode = 'skate'
    s.stopping = 0
    s.spray = 0
    // Standing sideways one simply looks along the blades. Else the glide goes on.
    if (done) {
      s.course += wrap(s.turned)
      s.turned = 0
      s.back = false
      chosen = false
      tell('stopped')
      if (stopFrom > 3) {
        pay('stop', clamp(stopFrom / 5.5, 0.7, 1.2))
        loose('stop')
      }
    } else face(s.back ? PI : 0, 0.25)
  }
  function settle2(h) {
    if (!turn) return
    turn.t = min(1, turn.t + h / turn.long)
    s.turned = turn.from + turn.by * ease(turn.t)
    if (turn.t >= 1) turn = null
  }
  function lie(h) {
    fell += h
    s.speed = max(0, s.speed - (1.1 + 1.2 * s.speed) * h)
    s.lean *= exp(-h * 6)
    s.y = 0
    const goal = round(s.turned / TAU) * TAU
    s.turned += wrap(goal - s.turned) * (1 - exp(-h * 3))
    s.back = false
    if (fell < 2.5) return
    s.mode = 'skate'
    fell = 0
    s.speed = min(s.speed, 0.6)
    for (const k of ['jump']) held[k] = 0
    jumpUsed = input.jump
    spinUsed = input.spin
    tell('up', {})
  }
  function tick(h) {
    Object.assign(last, { x: s.x, z: s.z, y: s.y, course: s.course, turned: s.turned, lean: s.lean })
    s.t += h
    if (look-- <= 0) {
      look = 3
      under = ground(s.x, s.z) ?? free
      s.on = under.on
      s.snow = under.on ? under.snow ?? 0 : 0
      s.edge = under.edge ?? 999
    }
    s.wobble = s.wobble < 0.01 ? 0 : s.wobble * exp(-h * 2.1)
    if (s.mode === 'air') fly(h)
    else if (s.mode === 'spin') whirl(h)
    else if (s.mode === 'fall') lie(h)
    else if (s.mode === 'stop') stop(h)
    else skate(h)
    s.x += sin(s.course) * s.speed * h
    s.z -= cos(s.course) * s.speed * h
    mark(h)
  }

  const self = {
    s, input, score, show,
    get fallen() {
      return s.mode === 'fall' ? fell : 0
    },
    get flight() {
      return flight && { ...flight, share: clamp(flight.t / flight.long) }
    },
    // The next pictures: time is dealt out in equal steps, and what is shown lies between
    // the last two.
    step(dt) {
      rest += min(dt, 0.25)
      while (rest >= pace) {
        rest -= pace
        tick(pace)
      }
      const k = rest / pace
      for (const key in last) show[key] = last[key] + (s[key] - last[key]) * k
      return show
    },
    // What has happened since you asked the last time.
    take() {
      const list = events
      events = []
      return list
    },
    put(x, z, course, speed = 0) {
      Object.assign(s, { x, z, course, speed, y: 0, vy: 0, lean: 0, turned: 0, back: false, mode: 'skate', pushing: 0, bend: 0, spiral: 0, low: 0, duck: 0, clown: 0, swizzle: 0, stopping: 0, landing: 0, wobble: 0, whirl: 0, arms: 0, foot: 0, spray: 0, doing: null })
      turn = flight = spinning = null
      trail.length = 0
      look = rest = 0
      for (const k in held) held[k] = 0
      Object.assign(last, { x, z, y: 0, course, turned: 0, lean: 0 })
      Object.assign(show, last)
    },
    // Something stands in the way: out of it, and along it.
    bump(nx, nz, deep) {
      s.x += nx * deep
      s.z += nz * deep
      const vx = sin(s.course) * s.speed, vz = -cos(s.course) * s.speed, into = vx * nx + vz * nz
      if (into >= 0) return
      const ux = vx - nx * into * 1.15, uz = vz - nz * into * 1.15, speed = hypot(ux, uz)
      if (into < -2.6 && s.mode === 'skate') {
        s.wobble = 1
        tell('bump', { power: clamp(-into / 6) })
      }
      s.speed = speed * 0.94
      if (speed > 0.05) {
        const course = atan2(ux, -uz)
        s.course += wrap(course - s.course)
      }
    },
    spot(name) {
      pay('spot', 1, { name })
    },
    // Counting begins, or ends.
    begin() {
      used.clear()
      Object.assign(score, { points: 0, best: null, chain: [], factor: 1, longest: 0, done: [], open: true })
      lastRing = null
      trail.length = 0
    },
    end() {
      // What is going on when the music ends counts as well.
      for (const key in poses) hold(key, false, 0)
      if (spinning && spinning.out === undefined && spinning.turns >= 1.4) pay(spinning.one ? 'onefoot' : 'spin', spinWorth(spinning), { turns: floor(spinning.turns), clean: true })
      score.open = false
      const kinds = new Set(score.done).size
      return { points: score.points, best: score.best, longest: score.longest, kinds, stars: starsFor(score.points, kinds) }
    },
    fall,
  }
  return self
}
