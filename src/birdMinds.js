// The birds of Yerevan as they live in the city: a few pigeons on a square, crows on a lawn,
// a blackbird under a bush, sparrows between the tables, swifts racing over the roofs. A
// Flock is one such group. On the ground every bird decides for itself what it does next;
// in the air they follow one way together, each at its own place and in its own time. The
// way is looked for beforehand, step by step, so that nobody flies through a house and no
// single picture takes long.
//
// This file knows nothing about the page: the class that draws a bird (Beast of
// animalHerd.js) comes in from outside, so that the tests run without it.
import { animals } from './animalFacts.js'
import { at, numbers, posture, shiftHead, skeleton } from './birdPose.js'
import { beat, coatOf, glide, kinds, posturesOf } from './birdPostures.js'

const { sin, cos, atan2, hypot, min, max, PI, abs, exp, sqrt, random, round, floor } = Math
const some = (a, b) => a + (b - a) * random()
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v)
const soft = (t) => ((t = t < 0 ? 0 : t > 1 ? 1 : t), t * t * (3 - 2 * t))
const turnTo = (from, to) => {
  const d = (to - from) % (2 * PI)
  return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d
}
const none = posture()

// ------------------------------------------------------------------ one bird

const ground = 0, air = 1
class Bird {
  constructor(flock, index, Beast) {
    const k = flock.kind
    this.flock = flock
    this.index = index
    this.size = some(0.95, 1.05) * (k.scale ?? 1)
    const look = flock.plan.look
    this.look = (Array.isArray(look) ? look[index % look.length] : look) ?? coatOf(flock.name, index)
    this.beast = new Beast(k.body, this.look, this.size)
    this.beast.shade = [k.shade[0], k.shade[1], 1]
    this.high = flock.skeleton.high * this.size
    this.mode = ground
    this.here = true // false: gone for the night
    this.x = this.y = this.z = this.yaw = 0
    this.speed = this.wish = 0
    this.goalX = this.goalZ = 0
    this.going = false
    this.act = 'look'
    this.left = some(0.2, 3)
    this.to = none
    this.quick = 9
    this.now = Float32Array.from(flock.postures.stand)
    this.pecks = 0
    this.peckAt = 0
    this.gazeYaw = this.gazePitch = this.gazeRoll = 0
    this.headYaw = this.headPitch = this.headRoll = 0
    this.gazeLeft = 0
    this.breath = some(0, 6)
    this.shake = 0
    this.floor = 0
    this.facts = flock.facts // for world.tap
    this.aside = 0
    this.water = null
    this.thirst = some(5, 200)
    this.sips = this.tries = 0
    // The feet: where each stands in the city, where it comes from and goes to.
    this.feet = [0, 1].map((i) => ({ side: i ? -1 : 1, x: 0, z: 0, yaw: 0, y: 0, fromX: 0, fromZ: 0, toX: 0, toZ: 0, toYaw: 0, fromYaw: 0, up: 0 }))
    this.step = 0
    this.odd = index % 2
    this.moving = false
    this.hop = 0
    this.hopLong = 0
    // In the air: how far along the way, its place beside it.
    this.s = this.v = 0
    this.wait = 0
    this.beatAt = some(0, 6)
    this.tempo = some(0.93, 1.07)
    this.gliding = 0
    this.changes = some(0.5, 2)
    this.power = 1
    this.fromX = this.fromY = this.fromZ = 0
    this.endX = this.endY = this.endZ = 0
    this.lands = false
    const a = index * 2.4, r = k.apart * sqrt(index + 0.3)
    this.besideX = sin(a) * r
    this.besideY = cos(a) * r * 0.6
    this.behind = some(0, 1)
    this.sway = some(0, 6)
    this.flyYaw = this.flyPitch = this.roll = 0
  }

  // ---------------------------------------------------------------- on the ground

  stand(x, z, yaw) {
    this.x = x
    this.z = z
    this.yaw = yaw
    this.floor = this.y = this.flock.world.ground(x, z)
    this.mode = ground
    this.speed = 0
    this.going = false
    for (const f of this.feet) this.plant(f, 0)
  }
  // Puts a foot down where it belongs, "ahead" metres before the hip.
  plant(f, ahead) {
    const q = this.flock.stance, u = sin(this.yaw), w = cos(this.yaw), side = f.side * q.x * this.size, z = q.z * this.size + ahead
    f.x = f.fromX = f.toX = this.x + u * z + w * side
    f.z = f.fromZ = f.toZ = this.z + w * z - u * side
    f.yaw = f.toYaw = f.fromYaw = this.yaw
    f.y = f.up = 0
  }
  aim(f, ahead) {
    const q = this.flock.stance, yaw = this.yaw, u = sin(yaw), w = cos(yaw), side = f.side * q.x * this.size * 0.75, z = q.z * this.size + ahead
    f.toX = this.x + u * z + w * side
    f.toZ = this.z + w * z - u * side
    f.toYaw = yaw
  }
  take(act, seconds, posture, quick = 8) {
    this.act = act
    this.left = seconds
    this.to = this.flock.postures[posture] ?? none
    this.quick = quick
  }
  go(x, z, pace) {
    this.goalX = x
    this.goalZ = z
    this.wish = pace
    this.going = true
    const k = this.flock.kind
    this.take('go', 0.6 + (hypot(x - this.x, z - this.z) / pace) * 1.6, pace > k.walk * 1.5 ? 'run' : 'walk', 9)
  }
  // What next?
  decide() {
    const f = this.flock, k = f.kind, w = f.world, night = w.night > 0.55
    this.going = false
    if (f.wary > 0 && !night) return this.take('alert', some(0.6, 1.8), 'alert', 12)
    if (night) return this.take('sleep', some(20, 60), random() < 0.5 ? 'doze' : 'tuck', 2)
    const cold = w.winter ? 1 : 0
    if (k.drinks && !cold && f.time > this.thirst && w.tap) {
      this.thirst = f.time + some(15, 40)
      const t = w.tap(this, 14)
      if (t && !t.stone && hypot(t.x - f.plan.x, t.z - f.plan.z) < f.range + 4 && !f.taken(t.x, t.z, k.room * 0.6, this)) {
        this.go(t.x, t.z, k.walk * 1.15)
        this.water = t
        this.thirst = f.time + some(90, 260)
        this.sips = 2 + floor(random() * 3)
        this.tries = 0
        return
      }
    }
    let p = random() * (k.feeds + 1.5 + k.preens + 0.5 + cold * 0.8 + k.walks)
    if ((p -= k.feeds) < 0) return this.feed()
    if ((p -= 1.5) < 0) return this.take('look', some(0.8, 3.5), cold && random() < 0.6 ? 'cold' : 'stand')
    if ((p -= k.preens) < 0) return this.take('preen', some(3, 9), random() < 0.65 ? 'preenWing' : 'preenBreast', 6)
    if ((p -= 0.5 + cold * 0.8) < 0) return this.take('rest', some(6, 20), random() < 0.3 ? 'tuck' : 'doze', 2.5)
    this.stroll()
  }
  // Down to the water and up again. Pigeons suck with the beak in it, the others lift the
  // head to swallow.
  sip() {
    const t = this.water, down = this.act !== 'drink'
    if (hypot(t.x - this.x, t.z - this.z) > 0.25 && this.tries++ < 5) return this.go(t.x, t.z, this.flock.kind.walk)
    if (this.tries > 5 || (down && this.sips-- <= 0)) {
      this.water = null
      return this.decide()
    }
    if (down) this.take('drink', this.flock.kind.drinks * some(0.8, 1.4), 'drink', 7)
    else this.take('swallow', some(0.6, 1.4), 'swallow', 8)
  }
  // A place near the others where it finds the next crumb.
  stroll(reach = 1) {
    const f = this.flock, k = f.kind
    for (let i = 0; i < 3; i++) {
      const a = this.yaw + (random() - 0.5) * 2.6, d = some(k.strolls[0], k.strolls[1]) * reach
      let x = this.x + sin(a) * d, z = this.z + cos(a) * d
      // Not too far from the middle of the group.
      const off = hypot(x - f.x, z - f.z)
      if (off > f.wide) {
        x = f.x + ((x - f.x) / off) * f.wide * some(0.3, 0.9)
        z = f.z + ((z - f.z) / off) * f.wide * some(0.3, 0.9)
      }
      if (f.taken(x, z, k.room, this) || !f.world.clear(this.x, this.z, x, z, 0, k.fits)) continue
      return this.go(x, z, k.walk * some(0.75, 1.1))
    }
    this.take('look', some(0.8, 2), 'stand')
  }
  feed() {
    this.take('feed', some(2, 6), 'feed', 10)
    this.pecks = 1 + floor(random() * this.flock.kind.pecks)
    this.peckAt = -some(0, 0.4)
  }
  // Out of the way of somebody who comes near.
  avoid(x, z, pace) {
    const f = this.flock, k = f.kind, away = atan2(this.x - x, this.z - z)
    for (const turn of aside) {
      const a = away + turn * this.feet[this.odd].side, d = some(0.8, 1.6) * k.steps
      const gx = this.x + sin(a) * d, gz = this.z + cos(a) * d
      if (!f.world.clear(this.x, this.z, gx, gz, 0, k.fits)) continue
      this.go(gx, gz, pace)
      this.left = 2
      return true
    }
    return false
  }
  walkOn(dt) {
    const f = this.flock, k = f.kind
    this.left -= dt
    let want = 0, aimed = this.yaw
    if (this.going) {
      const dx = this.goalX - this.x, dz = this.goalZ - this.z, d = hypot(dx, dz)
      if (d < 0.03 + this.speed * 0.05 || this.left < 0) {
        this.going = false
        this.left = min(this.left, 0)
      } else {
        aimed = atan2(dx, dz)
        want = min(this.wish, 0.12 + d * 4)
      }
    }
    if (this.left <= 0 && !this.hop) {
      // After some steps most often a peck.
      if (this.water) this.sip()
      else if (this.act === 'go' && random() < k.finds) this.feed()
      else if (this.act === 'feed' && random() < k.on) this.stroll(0.6)
      else this.decide()
    }
    const turns = this.going || (this.water && this.act !== 'go')
    if (turns && !this.going) aimed = this.water.yaw
    const off = turnTo(this.yaw, aimed)
    if (k.hops) this.hopOn(dt, want, off)
    else {
      want *= clamp(1.2 - abs(off) * 0.9, 0.1, 1)
      if (this.slow > f.time) want = min(want, 0.06)
      const change = want > this.speed ? 3.2 : 5
      this.speed += clamp(want - this.speed, -dt * change, dt * change)
      if (this.speed < 0.02 && !want) this.speed = 0
      this.yaw += clamp(off * 7, -5, 5) * dt * (turns ? 1 : 0)
      this.x += sin(this.yaw) * this.speed * dt
      this.z += cos(this.yaw) * this.speed * dt
      this.stepOn(dt)
    }
    if (this.speed > 0 || this.hop) {
      this.floorAt = (this.floorAt ?? 0) - dt
      if (this.floorAt < 0) {
        this.floorAt = 0.12
        const y = f.world.ground(this.x, this.z)
        if (y > -1e3 && y < 1e5) this.floorTo = y
        // Somebody stands in the way: that is far enough.
        if (this.going && !k.hops && f.inWay(this, k.step * 1.5)) {
          this.going = false
          this.speed *= 0.4
        }
      }
    }
    this.floor += ((this.floorTo ?? this.floor) - this.floor) * min(1, dt * 14)
    this.y = this.floor
  }
  // One foot after the other. The standing one never moves over the ground.
  stepOn(dt) {
    const k = this.flock.kind, long = k.step * this.size, v = this.speed
    if (v > 0.03 || this.step > 0) {
      const time = clamp(long / max(v, 0.08), 0.06, 0.32)
      const f = this.feet[this.odd], o = this.feet[1 - this.odd]
      if (this.step === 0) {
        f.fromX = f.x
        f.fromZ = f.z
        f.fromYaw = f.yaw
      }
      this.step += dt / time
      const swing = 0.82, t = min(1, this.step / swing)
      // It aims at where the body will be: half a step before the hip.
      const rest = max(0, swing - this.step) * time
      this.aim(f, v * rest + long * 0.58 * min(1, v / (k.walk * 0.6)))
      const e = soft(t)
      f.x = f.fromX + (f.toX - f.fromX) * e
      f.z = f.fromZ + (f.toZ - f.fromZ) * e
      f.yaw = f.fromYaw + turnTo(f.fromYaw, f.toYaw) * e
      f.up = sin(PI * t)
      o.up = 0
      if (this.step >= 1) {
        f.up = 0
        this.step = 0
        this.odd = 1 - this.odd
      }
      this.moving = true
    } else if (this.moving || this.astray()) {
      // Stops: brings the feet back side by side.
      const f = this.feet[this.odd]
      this.moving = this.astray()
      if (this.moving) {
        this.step = 1e-6
        f.fromX = f.x
        f.fromZ = f.z
        f.fromYaw = f.yaw
      }
    }
  }
  astray() {
    const f = this.feet[this.odd], q = this.flock.stance, u = sin(this.yaw), w = cos(this.yaw), side = f.side * q.x * this.size
    const x = this.x + u * q.z * this.size + w * side, z = this.z + w * q.z * this.size - u * side
    return hypot(f.x - x, f.z - z) > this.flock.kind.step * 0.3
  }
  // Both feet together: a jump, a short rest, the next jump.
  hopOn(dt, want, off) {
    const k = this.flock.kind
    if (this.hop > 0) {
      const t0 = this.hop
      this.hop = min(1, this.hop + dt / k.hopTime)
      const go = (this.hop - t0) * this.hopLong
      this.x += sin(this.yaw) * go
      this.z += cos(this.yaw) * go
      this.yaw += this.hopTurn * (this.hop - t0)
      this.speed = this.hopLong / k.hopTime
      for (const f of this.feet) {
        const e = soft((this.hop - 0.1) / 0.8)
        f.x = f.fromX + (f.toX - f.fromX) * e
        f.z = f.fromZ + (f.toZ - f.fromZ) * e
        f.yaw = f.fromYaw + turnTo(f.fromYaw, f.toYaw) * e
        f.up = sin(PI * e)
      }
      if (this.hop >= 1) {
        this.hop = 0
        this.speed = 0
        this.pause = random() < 0.25 ? some(0.12, 0.5) : some(0.02, 0.07) / max(0.5, this.wish / k.walk)
      }
      return
    }
    this.pause = (this.pause ?? 0) - dt
    if (!want || this.pause > 0) return
    const far = hypot(this.goalX - this.x, this.goalZ - this.z)
    this.hop = 1e-4
    this.hopTurn = clamp(off, -1.3, 1.3)
    this.hopLong = min(far, k.step * this.size * clamp(this.wish / k.walk, 0.8, 1.7)) * clamp(1.2 - abs(off) * 0.7, 0.15, 1)
    if (this.flock.inWay(this, this.hopLong)) {
      this.hop = 0
      this.going = false
      return
    }
    const x = this.x, z = this.z, yaw = this.yaw
    // Where the feet will be: jump there for a moment.
    this.x += sin(yaw + this.hopTurn / 2) * this.hopLong
    this.z += cos(yaw + this.hopTurn / 2) * this.hopLong
    this.yaw += this.hopTurn
    for (const f of this.feet) {
      f.fromX = f.x
      f.fromZ = f.z
      f.fromYaw = f.yaw
      this.aim(f, 0)
    }
    this.x = x
    this.z = z
    this.yaw = yaw
  }

  poseGround(dt) {
    const f = this.flock, k = f.kind, p = this.beast.numbers, now = this.now, to = this.to, e = 1 - exp(-dt * this.quick)
    for (let i = 0; i < numbers; i++) now[i] += (to[i] - now[i]) * e
    p.set(now)
    // Pecks: down fast, up a little slower.
    if (this.act === 'feed' && this.pecks > 0) {
      this.peckAt += dt / k.peckTime
      const t = this.peckAt
      if (t > 0) {
        const d = t < 0.35 ? soft(t / 0.35) : 1 - soft((t - 0.35) / 0.45), q = f.postures.peck, r = f.postures.feed
        for (let i = 0; i < 18; i++) p[i] += (q[i] - r[i]) * d
        if (t > 1) {
          this.pecks--
          this.peckAt = -some(0.1, 1.4)
        }
      }
    }
    // The eyes jump from one thing to the next and are still in between.
    const calm = this.act === 'sleep' || this.act === 'rest', busy = this.act === 'preen' || this.act === 'feed' || this.act === 'drink'
    this.gazeLeft -= dt
    if (this.gazeLeft < 0) {
      this.gazeLeft = some(0.25, calm ? 4 : 1.5)
      const g = calm || busy ? 0.15 : this.speed > 0 ? 0.25 : 1
      this.gazeYaw = (random() - 0.5) * 1.9 * g
      this.gazePitch = (random() - 0.55) * 0.4 * g
      this.gazeRoll = random() < 0.25 ? (random() - 0.5) * 0.7 * g : 0
      const w = f.wary > 0 ? f.threat : null
      // They look at danger with one eye, so sideways.
      if (w && !busy) this.gazeYaw = clamp(turnTo(this.yaw, atan2(w.x - this.x, w.z - this.z)) + (this.odd ? 0.9 : -0.9), -1.5, 1.5)
    }
    const jump = 1 - exp(-dt * 26)
    this.headYaw += (this.gazeYaw - this.headYaw) * jump
    this.headPitch += (this.gazePitch - this.headPitch) * jump
    this.headRoll += (this.gazeRoll - this.headRoll) * jump
    p[at.neckYaw] += this.headYaw * 0.35
    p[at.headYaw] += this.headYaw * 0.65
    p[at.head] += this.headPitch
    p[at.headRoll] += this.headRoll
    this.breath += dt * (calm ? 3 : 7)
    p[at.puff] += 0.008 * sin(this.breath)
    if (this.act === 'preen') {
      const t = this.breath * 3.2
      p[at.head] += 0.12 * sin(t) * (sin(t * 0.21) > -0.2 ? 1 : 0)
      p[at.neckYaw] += 0.06 * sin(t * 0.37)
    }
    // Shakes its feathers now and then.
    if (this.shake > 0) {
      this.shake -= dt
      const s = sin(this.shake * 60) * min(1, this.shake * 4)
      p[at.roll] += 0.12 * s
      p[at.puff] += 0.14 * min(1, this.shake * 4)
      p[at.tailYaw] += 0.4 * s
    } else if (random() < dt * 0.02 && this.speed === 0 && !busy) this.shake = 0.7
    // The tail: magpies and blackbirds lift it when they have stopped.
    if (k.flicks) {
      this.flick = (this.flick ?? 0) - dt
      if (this.flick < -some(2, 9)) this.flick = 0.9
      if (this.flick > 0) p[at.tail] += k.flicks * sin(PI * soft(1 - this.flick / 0.9))
    }
    // The feet stay where they are in the city.
    const u = sin(this.yaw), w = cos(this.yaw), size = this.size * f.skeleton.high, q = f.stance
    let bob = 0
    for (let i = 0; i < 2; i++) {
      const o = this.feet[i], from = i ? at.xR : at.xL, dx = o.x - this.x, dz = o.z - this.z
      p[from] = (dx * w - dz * u) / size - (o.side * q.x) / f.skeleton.high
      p[from + 2] = (dx * u + dz * w) / size - q.z / f.skeleton.high
      p[from + 1] = (o.up * k.lift * (this.hop ? 1.2 : 1)) / f.skeleton.high
      p[from + 3] = o.up * 0.75
      p[from + 4] = turnTo(this.yaw, o.yaw)
      p[from + 5] = 0
      bob += o.up
    }
    if (this.hop) {
      p[at.y] += (4 * k.leap * this.hop * (1 - this.hop)) / f.skeleton.high
      p[at.pitch] -= 0.18 * cos(PI * this.hop)
    } else if (this.speed > 0.03) {
      // The head stays where it is in the world while the body goes on, then it jerks forward.
      const long = k.step * this.size, t = this.step
      if (k.nods) {
        const back = t < 0.68 ? 0.5 - t / 0.68 : -0.5 + soft((t - 0.68) / 0.32)
        shiftHead(f.skeleton, p, 0, (back * long * 0.6 * k.nods * min(1, this.speed / (k.walk * 0.5))) / this.size)
      }
      p[at.y] += 0.03 * bob
      // Crows rock from side to side.
      p[at.roll] += k.rocks * (this.odd ? 1 : -1) * bob
      p[at.yaw] += k.rocks * 0.7 * (this.odd ? 1 : -1) * bob
    }
    const b = this.beast
    b.position.set(this.x, this.y, this.z)
    b.floor = this.floor
    b.yaw = this.yaw
    b.pitch = b.roll = 0
    b.fresh = true
  }

  // ---------------------------------------------------------------- in the air

  // Joins the others on the way, after "wait" seconds.
  start(wait) {
    this.wait = wait
    this.leaving = true
    this.water = null
    this.lands = false
    this.take('alert', wait + 1, 'alert', 14)
    this.going = false
  }
  lift() {
    const f = this.flock, k = f.kind
    this.leaving = false
    this.mode = air
    this.s = 0
    this.v = 1.6
    this.fromX = this.x - f.wayX(0)
    this.fromY = this.y - f.wayY(0)
    this.fromZ = this.z - f.wayZ(0)
    this.power = 1
    this.beatAt = PI * 1.2
    this.flyYaw = this.yaw
    this.flyPitch = this.roll = 0
    this.gliding = 0
    this.changes = some(1.2, 2.4)
    this.pace = some(0.94, 1.06)
    this.now[at.open] = 0
    this.speed = k.speed
    this.hop = 0
  }
  flyOn(dt) {
    if (this.flock.parting) return this.partOn(dt)
    const f = this.flock, k = f.kind, all = f.wayLong, left = all - this.s
    // Slow at the start, slow before the ground.
    let want = k.speed * this.pace
    if (!f.endless) want = min(want, sqrt(1.4 + 2 * k.brakes * max(0, left)))
    this.v += clamp(want - this.v, -k.brakes * 1.6 * dt, k.speeds * dt)
    this.s += this.v * dt
    if (f.endless) this.s %= all
    const s = min(this.s, all), t = f.time
    // Its own place beside the way, that slowly changes; near both ends all come together.
    const free = f.endless ? 1 : soft(s / 9) * soft(left / 9) * f.tight
    const drift = this.sway, besides = (this.besideX + 0.5 * k.apart * sin(t * 0.7 + drift)) * free, side = (this.besideY + 0.4 * k.apart * sin(t * 0.9 + drift * 2)) * free
    // Low over the ground nobody flies lower than the way leaves room for.
    const above = f.endless || side > 0 ? side : max(side, -0.4 * max(0, f.over(s)))
    const u = f.dirX(s), w = f.dirZ(s), a = 1 - soft(s / 7), b = this.lands ? soft((s - all + 8) / 8) : 0
    let x = f.wayX(s) + w * besides + this.fromX * a + this.endX * b, z = f.wayZ(s) - u * besides + this.fromZ * a + this.endZ * b
    let y = f.wayY(s) + above + this.fromY * a + this.endY * b
    if (this.come > 0) {
      // From far away and high up into the round.
      const c = soft((this.come -= dt / 16))
      x += sin(f.outYaw) * 170 * c
      y += 30 * c
      z += cos(f.outYaw) * 170 * c
    }
    const dx = x - this.x, dy = y - this.y, dz = z - this.z, along = hypot(dx, dz)
    this.x = x
    this.y = y
    this.z = z
    if (dt > 0) {
      const yaw = along > 1e-4 ? atan2(dx, dz) : this.flyYaw, turn = turnTo(this.flyYaw, yaw), fast = 1 - exp(-dt * 9)
      this.flyYaw += turn * fast
      const lean = clamp(((turn * fast) / dt) * this.v * -0.085, -1.05, 1.05)
      this.roll += (lean - this.roll) * (1 - exp(-dt * 5))
      const climb = atan2(dy, max(along, 0.2 * dt))
      this.flyPitch += (clamp(-climb, -0.9, 0.7) - this.flyPitch) * (1 - exp(-dt * 6))
    }
    this.yaw = this.flyYaw
    if (!f.endless && this.s >= all - 0.02) this.land()
  }
  // Evening in the sky: everybody turns to the same side and is gone behind the roofs.
  partOn(dt) {
    const f = this.flock, k = f.kind, turn = clamp(turnTo(this.flyYaw, f.outYaw + 0.22 * sin(this.sway + f.time * 0.2)) * 1.1, -0.7, 0.7)
    this.turning = (this.turning ?? 0) + (turn - (this.turning ?? 0)) * min(1, dt * 1.6)
    this.rising = (this.rising ?? 0) + ((this.blocked ? 5 : 0.7) - (this.rising ?? 0)) * min(1, dt * 1.5)
    this.v += clamp(k.speed * 1.05 * this.pace - this.v, -3 * dt, 3 * dt)
    this.flyYaw += this.turning * dt
    this.yaw = this.flyYaw
    this.x += sin(this.flyYaw) * this.v * dt
    this.y += this.rising * dt
    this.z += cos(this.flyYaw) * this.v * dt
    this.roll += (clamp(this.turning * this.v * -0.085, -1.05, 1.05) - this.roll) * (1 - exp(-dt * 5))
    this.flyPitch += (-this.rising / this.v - this.flyPitch) * (1 - exp(-dt * 3))
    if (hypot(this.x - f.plan.x, this.z - f.plan.z) < f.range + 170) return
    this.here = false
    this.beast.show(false)
  }
  land() {
    const f = this.flock
    this.mode = ground
    if (f.leaves) {
      this.here = false
      this.beast.show(false)
      return
    }
    this.x = f.wayX(f.wayLong) + (this.lands ? this.endX : 0)
    this.z = f.wayZ(f.wayLong) + (this.lands ? this.endZ : 0)
    this.stand(this.x, this.z, this.flyYaw)
    // The last posture of the air goes over into standing.
    this.now.set(this.beast.numbers)
    for (const i of [at.xL, at.xR]) for (let k = 0; k < 6; k++) this.now[i + k] = 0
    this.floorTo = this.floor
    this.take(f.kind.flicks ? 'look' : 'alert', some(0.7, 2), 'stand', 12)
    this.shut = 1
  }
  poseAir(dt) {
    const f = this.flock, k = f.kind, p = this.beast.numbers, now = this.now, left = f.endless ? 99 : f.wayLong - this.s
    const slow = left < k.brakeAt, rising = !f.endless && this.s < k.rise
    const to = slow ? f.postures.brake : rising ? f.postures.climb : f.postures.fly, e = 1 - exp(-dt * (rising ? 16 : 7))
    for (let i = 0; i < numbers; i++) now[i] += (to[i] - now[i]) * e
    // Wing beats and pauses.
    this.changes -= dt
    if (this.changes < 0) {
      this.gliding = this.gliding ? 0 : 1
      this.changes = this.gliding ? some(k.pause[0], k.pause[1]) : some(k.burst[0], k.burst[1])
    }
    const still = this.gliding && !rising && !slow, strong = rising || slow ? 1 : k.strong
    this.power += ((still ? 0 : strong) - this.power) * (1 - exp(-dt * (k.shuts ? 30 : 9)))
    this.beatAt += dt * 2 * PI * k.beats * this.tempo * (rising ? 1.15 : 1)
    p.set(now)
    // Small birds shut their wings between two bursts and shoot along.
    const shut = still && k.shuts
    this.open = (this.open ?? 1) + ((shut ? 0.42 : 1) - (this.open ?? 1)) * (1 - exp(-dt * 30))
    if (shut || this.open < 0.98) p[at.openL] = p[at.openR] = min(p[at.openL], this.open)
    beat(p, this.beatAt, this.power, k.folds, k.swing)
    glide(p, k.vee * (1 - this.power), 0.16 * (1 - this.power))
    // The head keeps level and looks into the curve.
    p[at.headRoll] -= this.roll * 0.55
    p[at.neckYaw] -= this.roll * 0.12
    p[at.fan] += abs(this.roll) * k.steers
    const b = this.beast
    b.position.set(this.x, this.y - f.skeleton.high * this.size * 0.4 * soft(left / 3), this.z)
    b.floor = this.floor
    b.yaw = this.flyYaw
    b.pitch = this.flyPitch * (slow ? 0.25 : rising ? 0.5 : 0.75)
    b.roll = this.roll
    b.fresh = true
  }
  update(dt) {
    if (!this.here) return
    if (this.leaving && (this.wait -= dt) <= 0) {
      if (this.wait > -0.13 && !this.ducked) {
        // One moment on bent legs.
        this.ducked = true
        this.take('crouch', 1, 'crouch', 26)
      } else if (this.wait <= -0.13) {
        this.ducked = false
        this.lift()
      }
    }
    if (this.mode === ground) {
      if (!this.leaving || this.hop) this.walkOn(dt)
      this.poseGround(dt)
    } else {
      this.flyOn(dt)
      if (this.mode === air) this.poseAir(dt)
      else if (this.here) this.poseGround(0)
    }
  }
}
const aside = [0.5, -0.5, 1.2, -1.2, 2, -2]

// ------------------------------------------------------------------ the group

// Metres between two points of the way, and how many at most: for a flight over a square and
// for the long rounds over the roofs.
const gap = 0.8, longest = 420, longestSky = 1200
export class Flock {
  // plan: { kind, x, z, count, range, look, gather }, see kinds in birdPostures.js. Beast: the class of
  // animalHerd.js. facts: the bodies, animalFacts.js.
  constructor(plan, world, Beast, facts = animals) {
    this.plan = plan
    this.name = plan.kind
    this.kind = { ...kinds[plan.kind], ...(plan.gather ? kinds.gather : null) }
    const body = facts[this.kind.body]
    if (!body) throw new Error('no such bird: ' + this.kind.body)
    this.world = world
    this.facts = body
    this.skeleton = skeletonFor(body)
    this.postures = posturesOf(this.kind.manner ?? this.kind.body, this.skeleton, body)
    const foot = this.skeleton.rest[this.skeleton.legs[0].low]
    this.stance = { x: foot[0], z: foot[2] }
    this.x = plan.x
    this.z = plan.z
    this.y = 0
    this.range = plan.range ?? this.kind.range
    this.birds = Array.from({ length: plan.count ?? round(some(...this.kind.usual)) }, (_, i) => new Bird(this, i, Beast))
    this.wide = this.kind.room * (0.7 + 1.15 * sqrt(this.birds.length)) + 0.3
    this.endless = !!this.kind.endless
    this.wanted = false
    this.time = some(0, 20)
    this.think = some(0, 0.2)
    this.owed = 0
    this.frame = index++
    this.wary = 0
    this.calm = some(20, 60)
    this.threat = { x: 0, z: 0 }
    this.flying = false
    this.leaves = false
    this.parting = false
    this.outYaw = 0
    this.away = false // all of them are gone for now
    // For others who look at it as at one animal.
    this.speed = 0
    this.high = this.skeleton.high * 2
    // The way that is flown, and the next one that is being looked for.
    const most = (this.endless ? longestSky : longest) * 3
    this.way = new Float32Array(most)
    this.wayLong = 0
    this.next = new Float32Array(most)
    this.nextLong = 0
    this.nextGood = false
    this.nextAge = 0
    this.tight = this.nextTight = 1
    this.nextEnd = { x: 0, z: 0, y: 0 }
    this.tries = 0
    this.spots = Array.from(this.birds, () => ({ x: 0, z: 0 }))
  }

  // Everybody finds a place around the middle.
  settle() {
    const w = this.world
    if (this.gone()) {
      for (const b of this.birds) b.here = false
      this.away = true
      if (this.endless) return true
    }
    if (this.endless) return this.takeSky()
    const at = this.freePlace(this.plan.x, this.plan.z, this.range)
    if (!at) return false
    this.x = at.x
    this.z = at.z
    this.y = w.ground(this.x, this.z)
    this.scatter(this.x, this.z)
    this.birds.forEach((b, i) => {
      b.stand(this.spots[i].x, this.spots[i].z, some(-PI, PI))
      b.floorTo = b.floor
      b.decide()
      b.now.set(b.to)
      b.left *= random()
    })
    return true
  }
  freePlace(x, z, reach) {
    const w = this.world, k = this.kind
    if (w.open(x, z, k.fits + 0.25)) return { x, z }
    for (let i = 0; i < 30; i++) {
      const a = random() * 2 * PI, d = reach * sqrt(random()), px = x + sin(a) * d, pz = z + cos(a) * d
      if (w.open(px, pz, k.fits + 0.25)) return { x: px, z: pz }
    }
    return null
  }
  // A place for each bird around x, z, none on top of another.
  scatter(x, z) {
    for (let i = 0; i < this.birds.length; i++) this.spot(i, x, z)
  }
  spot(i, x, z) {
    const k = this.kind, w = this.world, q = this.spots[i]
    for (let t = 0; t < 14; t++) {
      const a = i * 2.4 + t * 1.3 + this.frame, d = this.wide * sqrt((i + random()) / this.birds.length) * (t > 8 ? 0.6 : 1)
      const px = x + sin(a) * d, pz = z + cos(a) * d
      let near = false
      for (let j = 0; j < i && !near; j++) near = hypot(this.spots[j].x - px, this.spots[j].z - pz) < k.room * (t > 8 ? 0.5 : 0.8)
      if (near || !w.open(px, pz, k.fits)) continue
      q.x = px
      q.z = pz
      return true
    }
    // No room: close to the middle, in a ring.
    const a = i * 2.4, d = k.room * 0.55 * sqrt(i + 0.2)
    q.x = x + sin(a) * d
    q.z = z + cos(a) * d
    if (!w.open(q.x, q.z, 0.05)) (q.x = x + sin(a) * 0.12 * sqrt(i)), (q.z = z + cos(a) * 0.12 * sqrt(i))
    return false
  }
  taken(x, z, r, but) {
    for (const b of this.birds) {
      if (b === but || !b.here || b.mode !== ground) continue
      if (hypot(b.x - x, b.z - z) < r * 0.8 || (b.going && hypot(b.goalX - x, b.goalZ - z) < r * 0.7)) return true
    }
    return false
  }
  // Not here at this time of the year or of the day.
  gone() {
    const k = this.kind, w = this.world
    if (k.season === 'summer' && w.winter) return true
    if (k.season === 'winter' && !w.winter) return true
    if (this.plan.gather) return !(w.night > 0.15 && w.night < 0.6)
    return !k.sleeps && w.night > (k.until ?? 0.5)
  }
  show(on) {
    this.wanted = on
    for (const b of this.birds) b.beast.show(on && b.here)
  }
  startle(x = this.x, z = this.z) {
    this.threat.x = x
    this.threat.z = z
    this.flush(0.35)
  }

  // ---------------------------------------------------------------- the way through the air

  sample(k, s) {
    const f = clamp(s / gap, 0, this.wayLong / gap), i = min(floor(f), round(this.wayLong / gap) - 1), t = f - i, q = this.way
    if (this.endless) {
      const n = round(this.wayLong / gap), a = q[((i - 1 + n) % n) * 3 + k], b = q[(i % n) * 3 + k], c = q[((i + 1) % n) * 3 + k], d = q[((i + 2) % n) * 3 + k]
      return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
    }
    const last = round(this.wayLong / gap), b = q[i * 3 + k], c = q[min(last, i + 1) * 3 + k], a = i > 0 ? q[(i - 1) * 3 + k] : 2 * b - c, d = i + 2 <= last ? q[(i + 2) * 3 + k] : 2 * c - b
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  }
  wayX(s) { return this.sample(0, s) }
  wayY(s) { return this.sample(1, s) }
  wayZ(s) { return this.sample(2, s) }
  // How high the way is over the ground, about.
  over(s) {
    const a = this.way[1], b = this.way[round(this.wayLong / gap) * 3 + 1]
    return this.wayY(s) - a - (b - a) * min(1, s / this.wayLong)
  }
  dirX(s) { return this.dir(s, 0) }
  dirZ(s) { return this.dir(s, 2) }
  // Where the way leads here: from a little behind to a little ahead, so that it turns
  // smoothly and those who fly far beside it do not jerk in a curve.
  dir(s, k) {
    const h = this.endless ? 6 : 1, x = this.line(0, s + h) - this.line(0, s - h), z = this.line(2, s + h) - this.line(2, s - h)
    return (k ? z : x) / (hypot(x, z) || 1)
  }
  line(k, s) {
    const n = round(this.wayLong / gap), f = this.endless ? (((s / gap) % n) + n) % n : clamp(s / gap, 0, n), i = min(floor(f), n - 1), j = this.endless ? (i + 1) % n : i + 1
    const a = this.way[i * 3 + k]
    return a + (this.way[j * 3 + k] - a) * (f - i)
  }
  // Draws one proposal for the next flight and looks whether the air is free there. Called
  // a few times a second until one is good, so that it never costs much at once.
  search(leaving = false) {
    const k = this.kind, w = this.world, n = this.tries++
    const px = w.player.x, pz = w.player.z, danger = atan2(this.x - px, this.z - pz)
    // Where to land: here again or somewhere near, not at somebody's feet.
    const home = this.plan, e = this.nextEnd
    if (!leaving) {
      let found = false
      for (let i = 0; i < 4 && !found; i++) {
        const a = random() * 2 * PI, d = i === 0 && n % 3 === 0 ? 0 : this.range * sqrt(random())
        const x = home.x + sin(a) * d, z = home.z + cos(a) * d
        if (hypot(x - px, z - pz) < k.leave[1] + 2.5 || !w.open(x, z, k.fits + 0.2) || w.somebody(x, z, 1.6, this)) continue
        e.x = x
        e.z = z
        e.y = w.ground(x, z)
        found = true
      }
      if (!found) return false
    }
    const far = hypot(e.x - this.x, e.z - this.z), direct = !leaving && far > k.near && random() > k.rounds
    const out = direct ? atan2(e.x - this.x, e.z - this.z) : danger + some(-1, 1) * min(PI, 0.7 + n * 0.12)
    pointCount = 0
    const y0 = w.ground(this.x, this.z), up = k.climbs
    point(this.x, y0, this.z)
    // A yard or a lane: steep up between the walls, over the roofs and steep down again.
    const steep = n > 3 && n % 2 === 0
    if (steep) this.climbOut(out, y0, some(9, 13) + (n % 14) * 1.3, leaving)
    else if (direct) {
      // Low and straight, a little bow.
      const top = some(k.low[0], k.low[1]) + n * 0.4, bow = some(-0.16, 0.16) * far, nx = cos(out), nz = -sin(out), m = max(e.y, y0) + top
      point(this.x + sin(out) * 1.4, y0 + min(top * 0.55, 1.4 * up), this.z + cos(out) * 1.4)
      if (far > 9) {
        point(this.x + (e.x - this.x) * 0.3 + nx * bow * 0.8, m, this.z + (e.z - this.z) * 0.3 + nz * bow * 0.8)
        point(this.x + (e.x - this.x) * 0.62 + nx * bow, m, this.z + (e.z - this.z) * 0.62 + nz * bow)
      } else point(this.x + (e.x - this.x) * 0.5 + nx * bow, m, this.z + (e.z - this.z) * 0.5 + nz * bow)
    } else {
      const high = some(k.high[0], k.high[1]) + (n % 9) * 2, r = some(k.circle[0], k.circle[1]) * (1 - 0.1 * (n % 6)), side = random() < 0.5 ? 1 : -1
      const u = sin(out), v = cos(out)
      point(this.x + u * 1.8, y0 + 1.8 * up, this.z + v * 1.8)
      point(this.x + u * 5, y0 + min(high * 0.7, 5 * up), this.z + v * 5)
      const qx = this.x + u * 5 + v * r * side, qz = this.z + v * 5 - u * r * side, first = atan2(this.x + u * 5 - qx, this.z + v * 5 - qz)
      if (leaving) {
        for (let i = 1; i <= 5; i++) point(this.x + u * (5 + i * 9) + v * side * i * i * 0.8, y0 + min(high * (0.8 + i * 0.5), (5 + i * 6) * up), this.z + v * (5 + i * 9) - u * side * i * i * 0.8)
      } else {
        const whole = some(k.laps[0], k.laps[1]) * 8
        let i = 1, a = first
        for (; i < 26; i++) {
          a = first + (i * PI * side) / 4
          const x = qx + sin(a) * r, z = qz + cos(a) * r, rise = soft((i + 2) / 5), y = y0 + high * (0.62 + 0.38 * rise) + sin(i * 1.3 + n) * 0.7
          point(x, y, z)
          // Leaves the round when it looks towards the place.
          const look = a + (PI / 2) * side, to = atan2(e.x - x, e.z - z)
          if (i >= whole && (abs(turnTo(look, to)) < 0.75 || i > whole + 8)) break
        }
      }
    }
    if (!leaving && !steep) {
      // Into the landing: from where the last point lies.
      const lx = points[pointCount * 3 - 3], ly = points[pointCount * 3 - 2], lz = points[pointCount * 3 - 1], dx = e.x - lx, dz = e.z - lz, d = hypot(dx, dz) || 1
      const glideIn = min(d * 0.55, 7)
      if (d > 5) point(e.x - (dx / d) * glideIn, min(ly, e.y + glideIn * 0.42), e.z - (dz / d) * glideIn)
      if (d > 2) point(e.x - (dx / d) * 1.3, e.y + 0.42, e.z - (dz / d) * 1.3)
      point(e.x, e.y, e.z)
    }
    // Between houses, where nothing is found, they fly closer together.
    this.nextTight = clamp(1.3 - n * 0.05, 0.2, 1)
    this.nextLong = lay(this.next, false)
    if (!this.nextLong || !this.free(this.next, this.nextLong)) return false
    this.nextGood = true
    this.nextAge = 0
    this.nextLeaves = leaving
    this.nextOut = out
    this.spotted = 0
    this.tries = 0
    return true
  }
  climbOut(out, y0, high, leaving) {
    const u = sin(out), v = cos(out), up = (d, h) => point(this.x + u * d, y0 + h, this.z + v * d)
    up(0.8, 1.1)
    up(1.8, 3.4)
    up(3, high * 0.55)
    up(5, high * 0.92)
    if (leaving) {
      for (let i = 1; i < 6; i++) up(5 + i * 9, high + i * 2)
      return
    }
    // It comes down from any side, where there is room.
    const e = this.nextEnd, from = random() * 2 * PI, a = sin(from), b = cos(from), top = max(y0, e.y) + high, down = (d, y) => point(e.x + a * d, y, e.z + b * d)
    const far = hypot(e.x + a * 9 - this.x - u * 5, e.z + b * 9 - this.z - v * 5)
    if (far > 14) point((this.x + u * 5 + e.x + a * 9) / 2, top + 1, (this.z + v * 5 + e.z + b * 9) / 2)
    down(9, top)
    down(5, e.y + high * 0.72)
    down(2.8, e.y + high * 0.32)
    down(1, e.y + 0.75)
    down(0, e.y)
  }
  // Is the air free along the way, and beside it, where the others fly? The ends lie on the
  // ground, there a bird needs less room.
  free(list, long) {
    const n = round(long / gap), w = this.world, sky = this.endless, wide = this.kind.apart * (sqrt(this.birds.length) + 0.5) * this.nextTight
    for (const step of coarse)
      for (let i = sky ? 0 : step === 1 ? 1 : 2; i < n; i += step) {
        const x = list[i * 3], y = list[i * 3 + 1], z = list[i * 3 + 2], s = i * gap, end = sky ? 99 : min(s, long - s)
        if (end > 5) {
          if (!w.air(x, z, y, 0.6)) return false
          if (step === 1) continue
          const j = min(n - 1, i + 1), h = max(0, i - 1), dx = list[j * 3] - list[h * 3], dz = list[j * 3 + 2] - list[h * 3 + 2], l = hypot(dx, dz) || 1
          const m = wide * soft(end / 9), u = (dz / l) * m, v = (-dx / l) * m, low = y - m * 0.5
          if (!w.air(x + u, z + v, low, 0.5) || !w.air(x - u, z - v, low, 0.5)) return false
        } else {
          const up = y - w.ground(x, z)
          if (up < -0.02 || (up > 0.45 && !w.air(x, z, y, 0.25))) return false
        }
      }
    return true
  }
  // Up and away, one after the other: those next to the danger first.
  flush(hurry = 0.6) {
    if (this.flying || this.endless || this.away) return false
    if (!this.nextGood) {
      for (let i = 0; i < 5 && !this.nextGood; i++) this.search()
      if (!this.nextGood) {
        // Nothing found yet: it goes on looking, and until then they run.
        this.eager = 3
        for (const b of this.birds) if (b.here) this.dodge(b, this.threat.x, this.threat.z, true)
        return false
      }
    }
    this.eager = 0
    this.takeWay()
    const t = this.threat
    for (const b of this.birds) {
      if (!b.here) continue
      const d = hypot(b.x - t.x, b.z - t.z)
      b.start(min(1.6, d * 0.06 * hurry * 2 + random() * hurry * this.kind.late))
    }
    return true
  }
  takeWay() {
    const old = this.way
    this.way = this.next
    this.next = old
    this.wayLong = this.nextLong
    this.nextGood = false
    this.leaves = this.nextLeaves
    this.tight = this.nextTight
    this.endX = this.nextEnd.x
    this.endZ = this.nextEnd.z
    this.flying = true
    this.spotted = 0
  }

  // ---------------------------------------------------------------- the endless ways of the sky

  // A closed way over the roofs, with curves of different width.
  takeSky(arrive = false) {
    const k = this.kind
    if (!this.nextGood) {
      for (let i = 0; i < 16 && !this.nextGood; i++) this.searchSky()
      if (!this.nextGood) return false
    }
    const old = this.way
    this.way = this.next
    this.next = old
    this.wayLong = this.nextLong
    this.nextGood = false
    this.flying = true
    this.parting = false
    this.outYaw = some(-PI, PI)
    const all = this.wayLong
    this.birds.forEach((b, i) => {
      // A few tight groups, one behind the other.
      const group = i % max(1, round(this.birds.length / k.together))
      b.mode = air
      b.here = true
      b.s = (all * (group * 0.31 + this.frame * 0.17) + b.behind * k.train) % all
      b.v = k.speed
      b.pace = 1 + 0.03 * sin(group * 2.1) + some(-0.012, 0.012)
      b.now.set(this.postures.fly)
      b.power = k.strong
      b.fromX = b.fromY = b.fromZ = b.endX = b.endY = b.endZ = 0
      b.x = this.wayX(b.s)
      b.y = this.wayY(b.s)
      b.z = this.wayZ(b.s)
      b.flyYaw = b.yaw = atan2(this.dirX(b.s), this.dirZ(b.s))
      b.floor = -50
      b.come = arrive ? 1 : 0
      b.turning = b.rising = 0
      b.blocked = false
      b.flyOn(0)
      b.poseAir(0)
    })
    return true
  }
  searchSky() {
    const k = this.kind, w = this.world, n = this.tries++, y0 = w.ground(this.plan.x, this.plan.z), count = 12, turn = random() * 2 * PI, bend = random() * 2 * PI, side = random() < 0.5 ? 1 : -1
    pointCount = 0
    // Between high houses: every new try goes higher and nearer to the middle.
    const base = some(k.high[0], k.high[1]) + (n % 16) * 2.5, wide = this.range * (1 - 0.025 * (n % 16))
    for (let i = 0; i < count; i++) {
      const a = turn + (side * i * 2 * PI) / count, r = wide * (0.68 + 0.2 * sin(2 * a + bend) + 0.1 * sin(3 * a - bend * 2) + some(-0.02, 0.02))
      point(this.plan.x + sin(a) * r, y0 + base + 0.16 * base * sin(a + bend * 3) + some(-0.03, 0.03) * base, this.plan.z + cos(a) * r)
    }
    this.nextTight = 1
    this.nextLong = lay(this.next, true)
    if (!this.nextLong || !this.free(this.next, this.nextLong)) return false
    this.nextGood = true
    this.tries = 0
    return true
  }

  // ---------------------------------------------------------------- what they notice

  feel(dt) {
    const w = this.world, k = this.kind, p = w.player
    this.wary = max(0, this.wary - dt)
    this.calm += dt
    this.nextAge += dt
    const gone = this.gone()
    if (this.endless) {
      if (gone && !this.away) {
        if (!this.parting) {
          this.parting = true
          this.outYaw = some(-PI, PI)
        }
        // A high house in the way: higher.
        let left = 0
        for (const b of this.birds)
          if (b.here) {
            left++
            b.blocked = !w.air(b.x + sin(b.flyYaw) * 14, b.z + cos(b.flyYaw) * 14, b.y - 1, 1.2) || !w.air(b.x + sin(b.flyYaw) * 28, b.z + cos(b.flyYaw) * 28, b.y, 1.2)
          }
        if (!left) this.vanish()
      } else if (!gone && this.away) {
        if (!this.nextGood) this.searchSky()
        else if (this.takeSky(true)) {
          this.away = false
          this.show(this.wanted)
        }
      }
      return
    }
    if (this.away) {
      if (!gone && hypot(p.x - this.plan.x, p.z - this.plan.z) > 26 && this.settleAgain()) this.show(this.wanted)
      return
    }
    // Looks for places to land while it flies.
    if (this.flying) {
      for (let i = 0; i < 2 && this.spotted < this.birds.length && !this.leaves; i++) {
        const j = this.spotted++, b = this.birds[j]
        this.spot(j, this.endX, this.endZ)
        b.endX = this.spots[j].x - this.endX
        b.endZ = this.spots[j].z - this.endZ
        // The last metres to its own place must be free too, otherwise it lands near the middle.
        for (let back = 1; back < 7; back += 1.5) {
          const s = max(0, this.wayLong - back), e = soft((8 - back) / 8), x = this.wayX(s) + b.endX * e, z = this.wayZ(s) + b.endZ * e, y = this.wayY(s)
          if (y > w.ground(x, z) + 0.45 ? w.air(x, z, y, 0.3) : w.open(x, z, 0.2)) continue
          b.endX *= 0.3
          b.endZ *= 0.3
          break
        }
        const y = w.ground(this.endX + b.endX, this.endZ + b.endZ)
        b.endY = y - this.way[round(this.wayLong / gap) * 3 + 1]
        b.lands = true
      }
      let up = 0, here = 0
      for (const b of this.birds) if (b.here) here++, (up += b.mode === air || b.leaving ? 1 : 0)
      if (!here) (this.away = true), (this.flying = false)
      else if (!up) {
        this.flying = false
        this.calm = 0
      }
      this.middle()
      return
    }
    this.middle()
    this.part()
    if (this.eager > 0) {
      this.eager -= dt
      if (this.nextGood || this.search()) return this.flush(0.35)
    }
    const d = hypot(p.x - this.x, p.z - this.z)
    // Evening: they go. Nobody near sees it, or they simply fly off.
    if (gone) {
      if (d > 38) return this.vanish()
      if (!this.nextGood || !this.nextLeaves) {
        this.nextGood = false
        if (!this.search(true)) return
      }
      this.threat.x = p.x
      this.threat.z = p.z
      this.flush(1.6)
      return
    }
    // Keeps a way ready, one proposal each time.
    if (d < 45) {
      if (this.nextGood && (this.nextLeaves || this.nextAge > 14 || abs(turnTo(this.nextOut, atan2(this.x - p.x, this.z - p.z))) > 2.2)) this.nextGood = false
      if (!this.nextGood) this.search()
    }
    // Danger. Somebody who stands still may come closer than somebody who runs.
    const run = p.driving ? p.speed > 1.5 : p.speed > 2.7, slow = p.speed < 0.25, tame = k.sleeps && w.night > 0.55 ? 0.6 : 1
    const flee = (run ? k.leave[1] * 1.55 + 1.2 : slow ? k.leave[0] * 0.55 : k.leave[0]) * tame, shy = (run ? k.leave[1] * 2.2 : slow ? k.leave[0] * 0.9 : k.leave[1]) * tame
    let nearest = Infinity
    if (d < shy + this.wide + 2)
      for (const b of this.birds) {
        if (!b.here) continue
        const q = hypot(b.x - p.x, b.z - p.z)
        nearest = min(nearest, q)
        if (q < shy) this.dodge(b, p.x, p.z, q < (flee + shy) / 2)
      }
    if (nearest < shy * 1.35) this.warn(p.x, p.z)
    if (nearest < flee) {
      this.warn(p.x, p.z)
      return this.flush(run ? 0.35 : 0.7)
    }
    // Dogs, cats and people who pass: one bird after the other looks round.
    const b = this.birds[(this.turn = (this.turn + 1) % this.birds.length)]
    if (!b.here) return
    const dog = w.dogNear?.(b.x, b.z, k.leave[1] * 0.8 + 1.2)
    if (dog && (dog.speed ?? 0) > 0.1) {
      this.warn(dog.x, dog.z)
      return this.flush(0.4)
    }
    const other = w.somebody(b.x, b.z, k.passers, this)
    if (other && other !== p) {
      this.warn(other.x, other.z)
      this.dodge(b, other.x, other.z, false)
      // Shy ones do not wait for the next step.
      if (hypot(other.x - b.x, other.z - b.z) < k.passers * 0.4 && random() < 0.25) this.flush(0.8)
    } else if (this.calm > k.stays && w.night < 0.5 && random() < 0.02) {
      // Sometimes they go for no reason that we know.
      this.threat.x = this.x + some(-2, 2)
      this.threat.z = this.z + some(-2, 2)
      this.flush(1)
    }
  }
  // Would somebody be too near this bird after "far" metres, and nearer than now?
  inWay(me, far) {
    const x = me.x + sin(me.yaw) * far, z = me.z + cos(me.yaw) * far, r = this.kind.room * 0.45
    for (const b of this.birds) {
      if (b === me || !b.here || b.mode !== ground) continue
      const d = hypot(b.x - x, b.z - z)
      if (d < r && d < hypot(b.x - me.x, b.z - me.z)) return true
    }
    return false
  }
  // Two who came too close: one of them makes room.
  part() {
    const k = this.kind, list = this.birds
    for (let i = 1; i < list.length; i++)
      for (let j = 0; j < i; j++) {
        const a = list[i], b = list[j]
        if (!a.here || !b.here || a.mode !== ground || b.mode !== ground) continue
        const x = a.x - b.x, z = a.z - b.z, d = x * x + z * z
        if (d > k.room * k.room * 0.25) continue
        // Who looks at the other one stops first and turns away on the spot.
        if (sin(a.yaw) * x + cos(a.yaw) * z < 0) a.slow = this.time + 0.3
        if (sin(b.yaw) * x + cos(b.yaw) * z > 0) b.slow = this.time + 0.3
        const c = a.going || !b.going ? a : b, o = c === a ? b : a
        if (c.leaving || c.aside > this.time) continue
        c.aside = this.time + 0.7
        c.water = null
        c.avoid(o.x, o.z, k.walk * 1.1)
      }
  }
  warn(x, z) {
    this.threat.x = x
    this.threat.z = z
    if (this.wary <= 0) for (const b of this.birds) if (b.act === 'rest' || b.act === 'preen' || b.act === 'look') b.left = min(b.left, random() * 0.8)
    this.wary = 1.4
  }
  dodge(b, x, z, fast) {
    if (b.leaving || b.mode !== ground || (b.act === 'go' && b.left > 0.5 && b.fled)) return
    const k = this.kind
    b.water = null
    b.fled = b.avoid(x, z, fast ? k.run : k.walk * 1.2)
  }
  middle() {
    let x = 0, y = 0, z = 0, n = 0
    for (const b of this.birds) if (b.here) (x += b.x), (y += b.y), (z += b.z), n++
    if (!n) return
    x /= n
    z /= n
    // On the ground the group drifts only slowly and stays near its home.
    const e = this.flying ? 1 : 0.02, off = hypot(this.plan.x - x, this.plan.z - z)
    this.x += (x - this.x) * e
    this.z += (z - this.z) * e
    this.y = y / n
    if (!this.flying && off > this.range) {
      this.x += (this.plan.x - this.x) * 0.02
      this.z += (this.plan.z - this.z) * 0.02
    }
  }
  vanish() {
    this.away = true
    this.flying = this.parting = false
    for (const b of this.birds) {
      b.here = false
      b.beast.show(false)
    }
  }
  settleAgain() {
    for (const b of this.birds) b.here = true
    this.flying = this.leaves = false
    this.x = this.plan.x
    this.z = this.plan.z
    if (!this.settle()) {
      for (const b of this.birds) b.here = false
      return false
    }
    this.away = false
    return true
  }
  update(dt) {
    // Far ones need not move in every picture.
    this.owed += dt
    const p = this.world.player, d = hypot(p.x - this.x, p.z - this.z), rest = d > 60 ? 3 : d > 28 ? 2 : 1
    if (++this.frame % rest) return
    dt = min(0.1, this.owed)
    this.owed = 0
    this.time += dt
    if ((this.think -= dt) < 0) {
      this.feel(0.2 - this.think)
      this.think = 0.2
    }
    if (this.away) return
    for (const b of this.birds) b.update(dt)
  }
}
let index = 0
Flock.prototype.turn = 0
Flock.prototype.spotted = Flock.prototype.eager = 0
const coarse = [4, 1]

// The points of a proposal, and the way laid through them with a point every "gap" metres.
const points = new Float32Array(40 * 3), fine = new Float32Array(3)
let pointCount = 0
function point(x, y, z) {
  if (pointCount > 38) return
  points[pointCount * 3] = x
  points[pointCount * 3 + 1] = y
  points[pointCount * 3 + 2] = z
  pointCount++
}
function curve(i, t, closed) {
  const n = pointCount, g = (j) => (closed ? (j + n) % n : j) * 3
  for (let k = 0; k < 3; k++) {
    const b = points[g(i) + k], c = points[g(i + 1) + k], a = !closed && i === 0 ? 2 * b - c : points[g(i - 1) + k], d = !closed && i + 2 >= n ? 2 * c - b : points[g(i + 2) + k]
    // Points at different distances: a softer curve than usual, it never swings over.
    fine[k] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  }
}
function lay(out, closed) {
  let n = 0, x = points[0], y = points[1], z = points[2], rest = gap
  out[0] = x
  out[1] = y
  out[2] = z
  const last = closed ? pointCount : pointCount - 1, limit = out.length / 3 - 2
  for (let i = 0; i < last; i++)
    for (let j = 1; j <= 24; j++) {
      curve(i, j / 24, closed)
      let l = hypot(fine[0] - x, fine[1] - y, fine[2] - z)
      while (l >= rest) {
        const t = rest / l
        x += (fine[0] - x) * t
        y += (fine[1] - y) * t
        z += (fine[2] - z) * t
        l -= rest
        rest = gap
        if (++n >= limit) return 0
        out[n * 3] = x
        out[n * 3 + 1] = y
        out[n * 3 + 2] = z
      }
      rest -= l
      x = fine[0]
      y = fine[1]
      z = fine[2]
    }
  if (n < 4) return 0
  if (!closed) {
    // The end lies exactly on the ground.
    for (let k = 0; k < 3; k++) out[n * 3 + k] = points[(pointCount - 1) * 3 + k]
  }
  return (closed ? n + 1 : n) * gap
}

const known = new Map()
function skeletonFor(body) {
  if (!known.has(body)) known.set(body, skeleton(body.joints))
  return known.get(body)
}
