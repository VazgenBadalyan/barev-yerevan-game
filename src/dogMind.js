// What a street dog of Yerevan does all day: it sleeps in the sun, watches people, makes a
// round through its few houses, drinks at the pulpulak and sometimes walks along with
// somebody. It knows its street and is hardly ever in a hurry.
import { Creature, turnTo } from './animalLife.js'
import { postures } from './animalPostures.js'
import { at, clamp, ease } from './animalPose.js'
import { reaching, stepping } from './animalDrink.js'
import { closer, sipping } from './animalBowl.js'
import { skeletonOf } from './animalHerd.js'

const { sin, cos, atan2, hypot, min, PI, abs, random } = Math
const some = (a, b) => a + (b - a) * random()
// Picks by weight: { lie: 3, sit: 1 }.
const pick = (table) => {
  const list = Object.entries(table).filter(([, w]) => w > 0)
  let left = random() * list.reduce((s, [, w]) => s + w, 0)
  for (const [name, w] of list) if ((left -= w) <= 0) return name
  return list[0][0]
}

export class Dog extends Creature {
  // plan: { name, x, z, body, size, look, temper: 'friendly'|'calm'|'shy', range, mate }
  constructor(plan, world) {
    super(plan.body, plan.look, plan.size ?? 1, postures, world.ground)
    this.plan = plan
    this.tail = plan.tail ?? null
    this.earsAre = plan.ears ?? null
    this.world = world
    this.home = { x: plan.x, z: plan.z }
    this.range = plan.range ?? 14
    this.temper = plan.temper ?? 'calm'
    this.doing = 'rest'
    this.bored = some(4, 20) // until it cares about the player again
    this.close = 0
    this.pace = 0.82 + 0.35 * this.high
  }
  // Has he given it food not long ago? See animalCare.js.
  get known() {
    return this.plan.known > this.world.time
  }
  // The first moment: it has been here for a long time already.
  settle() {
    const spot = this.world.restSpot(this.home.x, this.home.z, this.range * 0.5, this.high) ?? this.world.findOpen(this.home.x, this.home.z, 9)
    if (!spot) return false
    // By day every third one is on its feet when you come.
    const up = random() < (this.world.night > 0.6 ? 0.08 : 0.34), how = up ? 'stand' : pick(this.resting()), yaw = spot.yaw ?? random() * 2 * PI
    this.put(spot.x, spot.z, yaw, how)
    for (const turn of [0.5, -0.5, 1, -1, 1.6, 2.2, 3.1]) if (!this.room(how)) this.put(spot.x, spot.z, yaw + turn, how)
    if (!this.room(how)) this.put(spot.x, spot.z, yaw, 'curl')
    this.doing = 'rest'
    this.time = up ? some(0.2, 3) : some(6, 45)
    return true
  }
  // Is there room here for the whole length of it, and for its legs when it lies on its side?
  room(how) {
    if (how !== 'lie' && how !== 'rest' && how !== 'side') return true
    const w = this.world, s = sin(this.yaw), c = cos(this.yaw), l = this.high * 0.95, k = this.high * (this.turned ? -0.75 : 0.75)
    return w.open(this.x + s * l, this.z + c * l, 0.06) && w.open(this.x - s * l, this.z - c * l, 0.06) && (how !== 'side' || w.open(this.x + c * k, this.z - s * k, 0.06))
  }
  resting() {
    const cold = this.world.winter, night = this.world.night > 0.6
    return { lie: 3, rest: 1.7, side: cold ? 0.2 : night ? 1 : 1.7, curl: cold ? 2.4 : night ? 2.6 : 0.7, sit: night ? 0.3 : 1.9, stand: night ? 0.1 : 0.9 }
  }
  decide() {
    const w = this.world, down = this.weight > 0.5, night = w.night > 0.6
    this.extra = null
    this.gaze = null
    this.mood = 0
    this.wag = 0
    const tap = !this.drank && w.tap(this, 38)
    const next = pick({
      rest: down ? 2.2 : 3,
      stroll: night ? 0.7 : 2,
      sniff: down ? 0 : 1.1,
      scratch: 0.5,
      stretch: down && this.settled ? 0.8 : 0.1,
      watch: 1.1,
      drink: tap ? (w.winter ? 0.25 : this.plan.thirsty ? 1.8 : 0.9) : 0,
    })
    this.doing = next
    if (next === 'rest') {
      const how = pick(this.resting())
      // Not in the middle of the way: it first goes to where it likes to lie.
      const spot = !down && random() < 0.75 ? w.restSpot(this.home.x, this.home.z, this.range * 0.6, this.high) : null
      if (spot && hypot(spot.x - this.x, spot.z - this.z) > 1 && this.wayTo(spot)) {
        this.then = () => this.lieDown(how)
        this.walk(spot, this.pace)
        this.time = 60
      } else this.lieDown(how)
    } else if (next === 'stroll') this.stroll()
    else if (next === 'sniff') {
      this.take('sniff')
      this.time = some(2.5, 6)
    } else if (next === 'watch') {
      if (this.weight < 0.5) this.take(random() < 0.6 ? 'sit' : 'look')
      else if (this.name !== 'lie' && this.name !== 'sit') this.take('lie')
      this.gaze = w.sight(this.x, this.z, 16, this)
      this.ears = 1
      this.time = some(4, 11)
    } else if (next === 'stretch') {
      this.take('bow')
      this.time = 2.6
      this.after = 'stand'
    } else if (next === 'scratch') {
      this.take('sit')
      this.time = some(4, 6)
      this.itch = 0
      this.extra = scratching
    } else if (next === 'drink') {
      this.drank = 90
      this.then = () => {
        this.facing = tap.yaw
        this.water = tap
        this.doing = 'drinking'
        this.time = some(6, 11)
      }
      this.walk(tap, this.pace)
      this.time = 70
    }
  }
  lieDown(how) {
    this.doing = 'rest'
    if (!this.room(how)) how = 'curl'
    this.take(how)
    this.time = how === 'stand' ? some(3, 8) : how === 'sit' ? some(8, 22) : this.world.night > 0.6 ? some(25, 80) : some(16, 50)
    this.ears = 0
  }
  wayTo(q) {
    return this.world.clear(this.x, this.z, q.x, q.z)
  }
  walk(q, pace) {
    this.doing = 'walk'
    this.route = [q]
    this.go(q.x, q.z, pace)
  }
  stroll() {
    const w = this.world
    this.doing = 'walk'
    // A few places in a row, home again at last.
    for (let i = 0; i < 9; i++) {
      const a = random() * 2 * PI, d = some(3, this.range), x = this.home.x + sin(a) * d, z = this.home.z + cos(a) * d
      if (hypot(x - this.x, z - this.z) < 2.5 || !w.open(x, z, 0.3) || !w.clear(this.x, this.z, x, z)) continue
      this.then = () => (random() < 0.45 ? this.stroll() : random() < 0.5 ? (this.take('sniff'), (this.doing = 'sniff'), (this.time = some(2, 5))) : this.decide())
      this.time = 60
      this.go(x, z, this.pace * some(0.9, 1.15) * (random() < 0.12 ? 1.9 : 1))
      return
    }
    this.lieDown('sit')
  }
  // Something comes too fast, or water hits: a few quick steps aside.
  startle(x, z, far = 5, pace = 2.6) {
    if (this.doing === 'flee' && this.goal) return
    const w = this.world, away = atan2(this.x - x, this.z - z)
    for (const turn of [0, 0.5, -0.5, 1, -1, 1.6, -1.6])
      for (const d of [far, far * 0.6]) {
        const a = away + turn, q = { x: this.x + sin(a) * d, z: this.z + cos(a) * d }
        if (!w.open(q.x, q.z, 0.3) || !w.clear(this.x, this.z, q.x, q.z)) continue
        this.doing = 'flee'
        this.extra = null
        this.ears = -1
        this.mood = -0.8
        this.wag = 0
        this.gaze = null
        this.then = () => {
          this.facing = atan2(x - this.x, z - this.z)
          this.doing = 'watch'
          this.ears = 1
          this.gaze = { x, y: this.y + 1.2, z }
          this.time = some(3, 6)
        }
        this.time = 12
        this.go(q.x, q.z, pace)
        return
      }
  }
  // Somebody pushes against it. For a while it does not care, then it makes room.
  touched() {
    if (this.lead) return
    this.pushed = (this.pushed ?? 0) + 1
    if (this.pushed < 45 || this.doing === 'flee' || !this.settled) return
    this.pushed = 0
    this.startle(this.world.player.x, this.world.player.z, 1.8, 0.9)
  }
  // The player and what the dog thinks of him.
  meet(dt) {
    const w = this.world, temper = this.known ? 'friendly' : this.temper, p = w.player, d = hypot(p.x - this.x, p.z - this.z), quick = p.speed
    this.away = d
    if (this.bored > 0) this.bored -= dt
    if (w.away || w.tending) return
    // Cars and runners that come straight at it.
    const coming = p.vx * (this.x - p.x) + p.vz * (this.z - p.z) > 0.55 * d * quick
    if (coming && d < (p.driving ? 3 + quick * 0.7 : 1.1 + quick * 0.28) && quick > (p.driving ? 1.2 : 3.4)) return this.startle(p.x, p.z, p.driving ? 5 : 3, p.driving ? 3.6 : 2.2)
    if (this.doing === 'flee' || this.doing === 'drinking') return
    const eyes = { x: p.x, y: p.y + (p.driving ? 1 : 1.6), z: p.z }
    if (this.doing === 'greet' || this.doing === 'follow') {
      this.gaze = d < 9 ? eyes : null
      this.ears = 0.6
      this.wag = d < 4 ? 1 : 0.4
      this.mood = 0.7
      return this.company(dt, d, p)
    }
    if (d > 8 || p.driving) {
      this.close = 0
      if (this.watching) this.watching = this.gaze = null
      return
    }
    const asleep = this.name === 'side' || this.name === 'curl'
    this.close += dt * (quick < 1.8 ? 1 : 0.2)
    if (asleep) {
      // An ear, then the head. Only friends make it get up.
      if (d < 3 && this.close > 1.4 && this.settled) this.take('lie')
      return
    }
    if (d < 7 && (this.doing === 'rest' || this.doing === 'watch' || this.doing === 'sniff') && this.bored < 8) {
      this.watching = true
      this.gaze = eyes
      this.ears = temper === 'shy' ? -0.4 : 0.7
      this.wag = temper === 'friendly' && d < 4.5 ? 0.75 : temper === 'calm' && d < 2.5 ? 0.35 : 0
      if (this.name === 'rest' && d < 5 && this.settled) this.take('lie')
      if (temper === 'shy' && d < 1.7) return this.startle(p.x, p.z, 3.5, 1.5)
      if (temper !== 'shy' && this.close > (temper === 'friendly' ? 1.6 : 4.5) && d < 5 && quick < 1 && this.bored <= 0 && w.clear(this.x, this.z, p.x, p.z, 1)) {
        this.doing = 'greet'
        this.extra = null
        this.time = some(9, 17)
        this.friend = 0
      }
    }
  }
  // It has come to say barev. It stands or sits before the player, and may walk along.
  company(dt, d, p) {
    const w = this.world, gone = hypot(this.x - this.home.x, this.z - this.home.z)
    const near = 0.75 + this.high * 0.7
    if (this.doing === 'greet') {
      if (d > near + 0.55 && !this.goal) {
        const a = atan2(this.x - p.x, this.z - p.z)
        if (this.name === 'sit' && d < near + 1) return
        this.go(p.x + sin(a) * near, p.z + cos(a) * near, d > 3 ? 1.8 * this.pace : this.pace)
      } else if (this.goal && d < near + 0.12) this.stop()
      else if (!this.goal && this.speed < 0.05) {
        const off = turnTo(this.yaw, atan2(p.x - this.x, p.z - this.z))
        if (this.name === 'stand' && abs(off) > 0.35) this.facing = this.yaw + off
        this.friend += dt
        if (this.friend > 2.4 && this.name === 'stand' && abs(off) < 0.5) this.take('sit')
      }
      if (p.speed > 0.8 && this.friend > 1 && d > near + 0.9) {
        this.doing = 'follow'
        this.time = some(14, 38)
      }
    } else {
      // A little behind and beside, as dogs do.
      const back = 1.5 + this.high, side = this.plan.left ? 0.9 : -0.9
      const l = p.speed > 0.4 ? 1 / p.speed : 0
      const x = l ? p.x - p.vx * l * back + p.vz * l * side : this.x, z = l ? p.z - p.vz * l * back - p.vx * l * side : this.z
      this.check = (this.check ?? 0) - dt
      if (this.check < 0) {
        this.check = 0.35
        if (d > back + 0.5 && l) {
          if (!w.clear(this.x, this.z, x, z, 0.5)) this.lost = (this.lost ?? 0) + 1
          else {
            this.lost = 0
            this.go(x, z, clamp(p.speed * (0.8 + d * 0.12), this.pace, 4.6))
          }
        } else if (!l && d < back + 1.2) this.stop()
      }
      if (gone > 75 || d > 22 || (this.lost ?? 0) > 5 || !w.open(this.x, this.z, 0.1)) this.time = 0
    }
    if ((this.time -= dt) < 0) {
      this.lost = 0
      this.bored = some(40, 90)
      this.wag = this.mood = this.ears = 0
      this.gaze = null
      this.goHome()
    }
  }
  goHome() {
    const far = hypot(this.x - this.home.x, this.z - this.home.z)
    if (far < this.range * 1.2) return this.decide()
    // Back along the way it came, in stages.
    const w = this.world, a = atan2(this.home.x - this.x, this.home.z - this.z)
    for (const turn of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3])
      for (const d of [9, 5]) {
        const x = this.x + sin(a + turn) * d, z = this.z + cos(a + turn) * d
        if (!w.open(x, z, 0.28) || !w.clear(this.x, this.z, x, z)) continue
        this.doing = 'walk'
        this.then = () => this.goHome()
        this.time = 40
        return this.go(x, z, this.pace * 1.5)
      }
    // No way to be seen from here: this is a good place too.
    this.home = { x: this.x, z: this.z }
    this.decide()
  }
  // One moment of its own life.
  live(dt) {
    this.meet(dt)
    if (this.drank > 0) this.drank -= dt
    else this.drank = 0
    const social = this.doing === 'greet' || this.doing === 'follow'
    if (!social) {
      this.time -= dt
      if ((this.doing === 'walk' || this.doing === 'flee') && !this.goal && this.name === 'stand') {
        const then = this.then
        this.then = null
        then ? then() : this.decide()
      } else if (this.doing === 'drinking') this.drinking(dt)
      else if (this.time < 0 && this.settled) {
        if (this.after) {
          this.take(this.after)
          this.after = null
          this.time = some(1, 3)
        } else {
          this.stop()
          this.decide()
        }
      }
    }
  }
  update(dt) {
    // Under his hand, on the way with him (animalQuest.js), or its own life.
    this.care ? this.care(dt) : this.lead ? this.lead(dt) : this.live(dt)
    // Somebody in the way: wait a moment, then another idea.
    if (this.goal && this.speed > 0.1) {
      this.feel = (this.feel ?? 0) - dt
      if (this.feel < 0) {
        this.feel = 0.22
        const l = min(0.45 + this.high * 0.6 + this.speed * 0.25, this.left), x = this.x + sin(this.yaw) * l, z = this.z + cos(this.yaw) * l
        if (!this.care && this.world.somebody(x, z, 0.42, this)) this.speed *= 0.35
        else if (!this.bold && !this.world.open(x, z, 0.16)) {
          this.stop()
          this.speed *= 0.3
          if (this.doing === 'walk') this.then = null
        }
      }
    }
    super.update(dt)
  }
  // Both paws on the rim: the posture for this stone, from where the dog stands now.
  upTo(q) {
    const d = hypot(q.x - this.x, q.z - this.z), a = atan2(this.x - q.x, this.z - q.z)
    return reaching(skeletonOf(this.body), this.size, { edge: d - q.edge(a), water: d, rim: q.ground + q.rim - this.y, high: q.ground + min(q.water, q.rim + 0.13) - this.y })
  }
  drinking(dt) {
    if (!closer(this, this.water, dt) || this.facing != null || !this.water) return
    const up = this.own && (this.name === 'rise' || this.name === 'over'), busy = up || this.name === 'drink'
    if (!busy && this.time > 1) {
      this.own = this.water.stone ? this.upTo(this.water.stone) : null
      if (this.own) {
        this.take('over')
        this.time += 3
        this.extra = (p, _, me) => {
          stepping(p, me)
          if (me.name === 'over') p[at.jaw] += ease(me.part) * (0.2 + 0.12 * sin(me.lap ?? 0))
        }
      } else if (this.water.stone) {
        // It does not get there after all.
        this.water = null
        this.doing = 'sniff'
        this.take('look')
        this.time = some(2, 4)
        return
      } else {
        this.take('drink')
        const wet = this.water.y - this.y
        this.extra = this.water.bow ? sipping(this.water.bow) : (p, _, me) => lapping(p, wet, me)
      }
    }
    this.lap = (this.lap ?? 0) + dt * 17
    if (this.time < 1 && busy && this.settled) {
      if (!up && !this.water.bow) this.extra = null
      this.take('stand')
    }
    if ((this.time -= dt) < 0 && this.name === 'stand' && this.settled) {
      this.water = this.own = this.extra = null
      this.doing = 'watch'
      this.time = some(1, 3)
    }
  }
}
// The tongue goes about three times a second, the head hardly moves.
function lapping(p, height, me) {
  const w = me.weight
  p[at.jaw] += w * (0.16 + 0.1 * sin(me.lap ?? 0))
  p[at.head] += w * 0.02 * sin(me.lap ?? 0)
  // Higher water needs less of a bow.
  const up = clamp((height / me.high) * 0.9, 0, 1.1) * w
  p[at.neck] -= up * 0.8
  p[at.front] -= up * 0.2
}
// A hind leg behind the ear, a few quick strokes, a pause.
function scratching(p, dt, me) {
  me.itch = (me.itch ?? 0) + dt
  const w = me.name === 'sit' ? clamp((me.itch - 1.1) * 2.5, 0, 1) * clamp((me.time - 0.2) * 2.5, 0, 1) : 0
  if (!w) return
  const beat = sin(me.itch * 34) * (sin(me.itch * 2.1) > -0.35 ? 1 : 0.15)
  p[at.headRoll] -= 0.45 * w
  p[at.headYaw] += 0.5 * w
  p[at.neck] += 0.25 * w
  p[at.roll] += 0.12 * w
  p[at.yHL] += w * (0.98 + 0.07 * beat)
  p[at.zHL] += w * (0.42 + 0.05 * beat)
  p[at.xHL] += w * 0.16
  p[at.tipHL] += w * (1.1 + 0.25 * beat)
}
