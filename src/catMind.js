// The cats of the yards: they sit where they can see everything, wash, sleep where it is
// warm, and keep their distance. In winter the bonnet of a parked car is the best place.
import { Creature } from './animalLife.js'
import { postures } from './catPostures.js'
import { at, clamp } from './animalPose.js'
import { closer, sipping } from './animalBowl.js'

const { sin, cos, atan2, hypot, min, PI, random } = Math
const some = (a, b) => a + (b - a) * random()
const pick = (table) => {
  const list = Object.entries(table).filter(([, w]) => w > 0)
  let left = random() * list.reduce((s, [, w]) => s + w, 0)
  for (const [name, w] of list) if ((left -= w) <= 0) return name
  return list[0][0]
}

export class Cat extends Creature {
  // plan: { name, x, z, body, size, look, temper: 'tame'|'wary', range, car }
  constructor(plan, world) {
    super(plan.body, plan.look, plan.size ?? 1, postures, world.ground)
    this.plan = plan
    this.tail = plan.tail ?? null
    this.earsAre = plan.ears ?? null
    this.world = world
    this.home = { x: plan.x, z: plan.z }
    this.range = plan.range ?? 8
    this.temper = plan.temper ?? 'wary'
    this.pace = 0.55
    this.doing = 'rest'
    this.close = 0
    this.bored = some(3, 15)
  }
  get known() {
    return this.plan.known > this.world.time
  }
  settle() {
    const w = this.world
    if (this.plan.car || (w.winter && random() < 0.4)) {
      const bonnet = w.bonnet(this.home.x, this.home.z, 16)
      if (bonnet) {
        this.put(bonnet.x, bonnet.z, bonnet.yaw + some(-0.6, 0.6), random() < 0.5 ? 'loaf' : 'curl', bonnet.y)
        this.perch = bonnet
        this.time = some(40, 120)
        this.doing = 'rest'
        return true
      }
    }
    const spot = w.restSpot(this.home.x, this.home.z, this.range, this.high) ?? w.findOpen(this.home.x, this.home.z, 7)
    if (!spot) return false
    this.put(spot.x, spot.z, spot.yaw ?? random() * 2 * PI, pick(this.resting()))
    this.time = some(8, 50)
    return true
  }
  resting() {
    const cold = this.world.winter
    return { sit: cold ? 1 : 2.4, loaf: cold ? 3 : 2, curl: cold ? 2.4 : 1.2, side: cold ? 0 : 1 }
  }
  decide() {
    const w = this.world, down = this.name !== 'stand'
    this.extra = this.gaze = null
    this.wag = this.mood = this.ears = 0
    if (this.perch) {
      this.take(pick({ loaf: 2, curl: 2, sit: 1 }))
      this.time = some(30, 90)
      return
    }
    const tap = !this.drank && w.tap(this, 22)
    const next = pick({ rest: down ? 2 : 3.4, wash: 1.6, walk: 1.5, watch: 1.4, stretch: down ? 0.6 : 0, drink: tap ? 0.4 : 0 })
    this.doing = next
    if (next === 'rest') {
      this.take(pick(this.resting()))
      this.time = some(20, 80)
    } else if (next === 'wash') {
      this.take('sit')
      this.time = some(8, 18)
      this.wash = 0
      this.extra = washing
    } else if (next === 'watch') {
      this.take(random() < 0.6 ? 'sit' : 'loaf')
      this.gaze = w.sight(this.x, this.z, 12, this)
      this.ears = 1
      this.time = some(5, 14)
    } else if (next === 'stretch') {
      this.take('bow')
      this.time = 2.4
    } else if (next === 'drink') {
      this.drank = 120
      this.then = () => {
        this.facing = tap.yaw
        this.water = tap
        this.sip = tap.bow ? sipping(tap.bow) : lapping
        this.doing = 'drinking'
        this.time = some(6, 12)
      }
      this.go(tap.x, tap.z, this.pace)
      this.time = 60
    } else this.wander()
  }
  wander() {
    const w = this.world
    this.doing = 'walk'
    for (let i = 0; i < 9; i++) {
      const a = random() * 2 * PI, d = some(1.5, this.range), x = this.home.x + sin(a) * d, z = this.home.z + cos(a) * d
      if (hypot(x - this.x, z - this.z) < 1.5 || !w.open(x, z, 0.2) || !w.clear(this.x, this.z, x, z)) continue
      this.then = () => this.decide()
      this.time = 50
      this.go(x, z, this.pace * some(0.85, 1.2))
      return
    }
    this.take('sit')
    this.doing = 'rest'
    this.time = some(8, 20)
  }
  // From the bonnet to the ground, and away. must: there is no bonnet any more, so it
  // jumps wherever there is room.
  jumpOff(x, z, must = false) {
    const w = this.world, away = atan2(this.x - x, this.z - z)
    const down = (q, yaw) => {
      this.leap = { t: 0, x0: this.x, y0: this.y, z0: this.z, x1: q.x, y1: w.ground(q.x, q.z), z1: q.z }
      this.perch = null
      this.yaw = yaw
      this.take('stand', 2.5)
      this.doing = 'leap'
      this.time = 3
    }
    for (const turn of must ? [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1, PI] : [0, 0.7, -0.7, 1.4, -1.4]) {
      const q = { x: this.x + sin(away + turn) * 2.4, z: this.z + cos(away + turn) * 2.4 }
      if (w.open(q.x, q.z, 0.2)) return down(q, away + turn)
    }
    if (must) down(w.findOpen(this.x, this.z, 6, 0.2) ?? this, this.yaw)
  }
  startle(x, z, far = 6) {
    if (this.perch) return this.jumpOff(x, z)
    if (this.doing === 'flee' && this.goal) return
    const w = this.world, away = atan2(this.x - x, this.z - z)
    for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6])
      for (const d of [far, far * 0.6]) {
        const a = away + turn, q = { x: this.x + sin(a) * d, z: this.z + cos(a) * d }
        if (!w.open(q.x, q.z, 0.2) || !w.clear(this.x, this.z, q.x, q.z)) continue
        this.doing = 'flee'
        this.extra = this.gaze = null
        this.ears = -0.8
        this.then = () => {
          this.facing = atan2(x - this.x, z - this.z)
          this.take('crouch')
          this.doing = 'watch'
          this.gaze = { x, y: this.y + 1.2, z }
          this.ears = 0.8
          this.time = some(3, 7)
        }
        this.time = 9
        return this.go(q.x, q.z, 3.4)
      }
  }
  meet(dt) {
    const p = this.world.player, d = hypot(p.x - this.x, p.z - this.z)
    this.away = d
    if (this.bored > 0) this.bored -= dt
    if (this.world.away || this.doing === 'flee' || this.doing === 'leap') return
    const tame = this.temper === 'tame' || this.known, scare = tame ? 0.6 : 1.5, quick = p.speed
    if (d < scare + quick * (p.driving ? 0.5 : 0.45) && (quick > (tame ? 2.2 : 0.6) || (!tame && d < 1.1))) return this.startle(p.x, p.z)
    const dog = this.world.dogNear(this.x, this.z, 3.2)
    if (dog && this.doing !== 'drinking') return this.startle(dog.x, dog.z, 8)
    if (d < 7 && !p.driving && this.name !== 'curl' && this.name !== 'side') {
      this.watching = true
      this.gaze = { x: p.x, y: p.y + 1.6, z: p.z }
      this.ears = 0.6
      this.close += dt
      if (tame && d < 4.5 && quick < 0.6 && this.close > 3 && this.bored <= 0 && this.world.clear(this.x, this.z, p.x, p.z, 0.8)) {
        // Tail up, once around the legs, and gone again.
        this.bored = some(50, 120)
        this.doing = 'walk'
        this.mood = 1
        const a = atan2(this.x - p.x, this.z - p.z), ring = [0.9, 2.2, 3.6].map((t) => ({ x: p.x + sin(a + t) * 0.55, z: p.z + cos(a + t) * 0.55 }))
        const on = () => {
          const q = ring.shift()
          if (!q || !this.world.open(q.x, q.z, 0.12)) return this.wander()
          this.then = on
          this.go(q.x, q.z, this.pace)
        }
        this.time = 25
        on()
      }
    } else {
      if (this.watching) this.watching = this.gaze = null
      this.close = 0
    }
  }
  // It has had enough: some steps away, and it washes as if nothing had been.
  leave(x, z) {
    const w = this.world, away = atan2(this.x - x, this.z - z)
    this.bored = 60
    for (const turn of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8])
      for (const d of [3, 1.8]) {
        const q = { x: this.x + sin(away + turn) * d, z: this.z + cos(away + turn) * d }
        if (!w.open(q.x, q.z, 0.2) || !w.clear(this.x, this.z, q.x, q.z)) continue
        this.doing = 'walk'
        this.ears = -0.3
        this.time = 20
        this.then = () => {
          this.doing = 'wash'
          this.take('sit')
          this.time = some(8, 14)
          this.wash = this.ears = 0
          this.extra = washing
        }
        return this.go(q.x, q.z, 0.75)
      }
    this.decide()
  }
  live(dt) {
    this.meet(dt)
    if (this.drank > 0) this.drank -= dt
    else this.drank = 0
    this.time -= dt
    if ((this.doing === 'walk' || this.doing === 'flee' || this.doing === 'drink') && !this.goal && this.name === 'stand') {
      const then = this.then
      this.then = null
      then ? then() : this.decide()
    } else if (this.doing === 'drinking') {
      if (closer(this, this.water, dt) && this.facing == null && this.name !== 'drink' && this.time > 1) this.take('drink')
      this.lap = (this.lap ?? 0) + dt * 22
      this.extra = this.sip ?? lapping
      if (this.time < 0) this.decide()
    } else if (this.time < 0 && this.settled) {
      this.stop()
      this.decide()
    }
  }
  update(dt) {
    if (this.leap) return this.jump(dt)
    // Somebody has pushed the car or driven away with it.
    if (this.perch && (this.felt = (this.felt ?? 0) - dt) < 0) {
      this.felt = 0.2
      if (this.perch.still?.() === false) return this.jumpOff(this.world.player.x, this.world.player.z, true)
    }
    this.care ? this.care(dt) : this.live(dt)
    if (this.goal && this.speed > 0.1) {
      this.feel = (this.feel ?? 0) - dt
      if (this.feel < 0) {
        this.feel = 0.25
        const l = min(0.35 + this.speed * 0.2, this.left)
        if (!this.world.open(this.x + sin(this.yaw) * l, this.z + cos(this.yaw) * l, 0.1)) this.stop()
      }
    }
    super.update(dt)
  }
  jump(dt) {
    const q = this.leap, t = (q.t = Math.min(1, q.t + dt / 0.42))
    this.x = q.x0 + (q.x1 - q.x0) * t
    this.z = q.z0 + (q.z1 - q.z0) * t
    this.y = q.y0 + (q.y1 - q.y0) * t * t + 0.25 * sin(PI * t) * (1 - t)
    this.gait.land(this.x, this.z, this.yaw, () => this.y)
    super.update(dt)
    if (t >= 1) {
      this.leap = null
      this.doing = 'walk'
      this.startle(this.world.player.x, this.world.player.z)
    }
  }
}
function lapping(p, _, me) {
  p[at.jaw] += me.weight * (0.1 + 0.07 * sin(me.lap ?? 0))
}
// Washes a forepaw, then with the paw over the ear.
function washing(p, dt, me) {
  me.wash = (me.wash ?? 0) + dt
  const w = me.name === 'sit' ? clamp((me.wash - 0.8) * 2, 0, 1) * clamp((me.time - 0.2) * 2.5, 0, 1) : 0
  if (!w) return
  const over = sin(me.wash * 0.9) > 0.25 ? 1 : 0, beat = sin(me.wash * (over ? 5 : 9))
  me.over = (me.over ?? 0) + (over - (me.over ?? 0)) * Math.min(1, dt * 5)
  p[at.neck] += w * (0.35 + 0.1 * me.over)
  p[at.head] += w * (0.4 + 0.07 * beat)
  p[at.headYaw] += w * (0.15 + 0.25 * me.over)
  p[at.headRoll] -= w * 0.3 * me.over
  p[at.yFL] += w * (0.86 + 0.18 * me.over + 0.05 * beat)
  p[at.zFL] += w * (0.34 + 0.02 * beat)
  p[at.xFL] -= w * 0.12 * (1 - me.over)
  p[at.tipFL] += w * 1.5
}
