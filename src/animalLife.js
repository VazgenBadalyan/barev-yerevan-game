// A dog or a cat that lives: it goes somewhere, lies down, looks at things, wags and
// breathes. What it wants to do next decides its mind (dogMind.js, catMind.js).
import { Beast, skeletonOf } from './animalHerd.js'
import { animals } from './animalFacts.js'
import { Gait } from './animalGait.js'
import { at, blend, clamp, ease, mirrored, numbers } from './animalPose.js'

const { sin, cos, atan2, hypot, min, max, PI, abs, exp } = Math
export const turnTo = (from, to) => {
  const d = (to - from) % (2 * PI)
  return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d
}
// Between standing and these lies another posture. Nobody drops flat at once.
const between = { side: 'lie', curl: 'lie', rest: 'lie', tuck: 'lie', over: 'rise' }
const floorOf = (name) => (between[name] ? 2 : name === 'lie' || name === 'loaf' ? 1 : 0)
// Seconds from one posture to the next.
const takes = { sit: 0.9, lie: 1.25, side: 1.3, curl: 1.4, rest: 0.9, bow: 0.7, sniff: 0.6, look: 0.5, stand: 0.8, drink: 0.8, loaf: 1.1, crouch: 0.6, rise: 0.75, over: 0.8 }
const scratch = new Float32Array(numbers)

// A posture as this body takes it: animalFacts.js knows how deep each one sinks until it
// rests on the ground (measured by tools/animals/settle.mjs).
const fitted = new Map()
export function fit(body, name, postures, turned = false) {
  const key = body + '/' + name + (turned ? '/turned' : '')
  if (!fitted.has(key)) {
    if (turned) return fitted.set(key, mirrored(fit(body, name, postures))).get(key)
    const p = Float32Array.from(postures[name]), change = animals[body].settle?.[name] ?? {}
    for (const [k, v] of Object.entries(change)) p[at[k]] += v
    fitted.set(key, p)
  }
  return fitted.get(key)
}

export class Creature {
  constructor(body, look, size, postures, ground) {
    this.beast = new Beast(body, look, size)
    this.body = body
    this.size = size
    this.facts = animals[body]
    // How this one carries its tail and ears, where that differs from its body.
    this.tail = this.earsAre = null
    this.postures = postures
    this.own = null // postures made for one moment: { name: numbers }, such as at one pulpulak
    this.ground = ground
    this.high = this.beast.high
    this.gait = new Gait(skeletonOf(body), size)
    this.x = this.z = this.y = 0
    this.near = { body: { pos: this } } // for the people who walk around it
    this.yaw = 0
    this.speed = this.wish = 0
    this.turning = 0
    this.goal = null
    this.name = 'stand'
    this.from = Float32Array.from(fit(body, 'stand', postures))
    this.now = Float32Array.from(this.from)
    this.to = this.from
    this.part = 1
    this.lasts = 1
    this.queue = []
    this.weight = 0 // how much of a posture without steps
    this.gaze = null // { x, y, z } or null
    this.lookYaw = this.lookPitch = 0
    this.glance = { yaw: 0, pitch: 0, left: 0 }
    this.wag = 0
    this.wagging = 0
    this.wagTime = this.breath = Math.random() * 6
    this.pant = 0
    this.ears = 0 // -1 laid back, 0 at ease, 1 pricked
    this.earsNow = 0
    this.flick = [0, 0]
    this.mood = 0 // -1 tail low, 1 tail high
    this.moodNow = 0
    this.lie = 0
    this.lid = 0 // 1: eyes shut
    this.bliss = 0 // half shut, because somebody strokes it
    this.blink = Math.random() * 6
    this.extra = null // (numbers, time) => more movement on top, such as scratching
    this.awake = 1
  }
  put(x, z, yaw, posture = 'stand', y = this.ground(x, z)) {
    Object.assign(this, { x, z, y, yaw, speed: 0, wish: 0, goal: null, name: posture, part: 1, queue: [] })
    this.turned = Math.random() < 0.5
    this.from = Float32Array.from(fit(this.body, posture, this.postures, this.turned))
    this.to = this.from
    this.weight = posture === 'stand' ? 0 : 1
    this.gait.land(x, z, yaw, this.ground)
  }
  // Takes a posture, by way of others where a body needs that.
  take(name, quick = 1) {
    if (name === this.name && !this.queue.length) return
    this.queue.length = 0
    this.quick = quick
    // On which side it is going to lie.
    if (this.name === 'stand') this.turned = Math.random() < 0.5
    const deep = floorOf(this.name)
    if (deep === 2 && between[this.name] !== name && name !== this.name) this.queue.push(between[this.name])
    if (between[name] && (this.queue.at(-1) ?? this.name) !== between[name] && deep !== 2) this.queue.push(between[name])
    if (this.queue.at(-1) !== name) this.queue.push(name)
    this.next()
  }
  next() {
    const name = this.queue.shift()
    if (!name) return
    this.from = Float32Array.from(this.now)
    this.startWeight = this.weight
    this.to = this.own?.[name] ?? fit(this.body, name, this.postures, this.turned)
    this.lasts = ((takes[name === 'stand' ? this.name : name] ?? 0.8) * (0.8 + this.high * 0.5)) / (this.quick ?? 1)
    this.name = name
    this.part = 0
  }
  get settled() {
    return this.part >= 1 && !this.queue.length
  }
  get standing() {
    return this.name === 'stand' && this.part > 0.7
  }
  // Goes there; gets up first where it lies.
  go(x, z, pace) {
    this.goal = { x, z, pace }
    if (this.name !== 'stand') this.take('stand', pace > 1.6 ? 1.7 : 1)
  }
  stop() {
    this.goal = null
  }
  get left() {
    return this.goal ? hypot(this.goal.x - this.x, this.goal.z - this.z) : 0
  }
  update(dt) {
    // Where to.
    let want = 0, aim = this.yaw
    if (this.goal && this.standing) {
      const dx = this.goal.x - this.x, dz = this.goal.z - this.z, d = hypot(dx, dz)
      aim = atan2(dx, dz)
      if (d < 0.12 + this.speed * 0.12) this.goal = null
      else want = min(this.goal.pace, 0.25 + d * 1.5)
    } else if (this.facing != null && this.standing) {
      aim = this.facing
      if (abs(turnTo(this.yaw, aim)) < 0.08) this.facing = null
    }
    const off = turnTo(this.yaw, aim)
    // First turn, then go. Quick animals turn in a wider bow.
    want *= clamp(1.25 - abs(off) * 0.85, 0.12, 1)
    this.speed += clamp(want - this.speed, -dt * 4.5, dt * (want > 2 ? 3.4 : 1.7))
    if (this.speed < 0.01) this.speed = 0
    const most = (this.speed > 2 ? 2.9 : 2.3) / (0.7 + this.high * 0.5)
    const turn = clamp(off * 3.4, -most, most) * (this.goal || abs(off) > 0.02 ? 1 : 0)
    this.turning += (turn - this.turning) * min(1, dt * 7)
    if (this.standing) this.yaw += this.turning * dt
    this.x += sin(this.yaw) * this.speed * dt
    this.z += cos(this.yaw) * this.speed * dt
    // Posture.
    if (this.part < 1) {
      this.part = min(1, this.part + dt / this.lasts)
      if (this.part >= 1) this.queue.length && this.next()
    }
    const k = ease(this.part), target = this.name === 'stand' ? 0 : 1
    this.weight = this.part >= 1 ? target : (this.startWeight ?? 0) + (target - (this.startWeight ?? 0)) * k
    blend(this.now, this.from, this.to, k)
    if (this.weight >= 1 && this.gaitLoose !== false) {
      // On the ground nothing holds the paws; it gets up onto fresh ones.
      this.gait.land(this.x, this.z, this.yaw, this.ground)
      this.gaitLoose = false
    }
    if (this.weight < 1) this.gaitLoose = true
    let floor = this.y
    if (this.weight < 1) floor = this.gait.update(dt, this.x, this.z, this.yaw, this.standing ? this.speed : 0, this.standing ? this.turning : 0, this.ground)
    else if (this.moved) floor = this.ground(this.x, this.z)
    if (this.perch == null) this.y += (floor - this.y) * min(1, dt * 12)
    this.pose(dt)
  }
  pose(dt) {
    const p = this.beast.numbers, w = this.weight
    if (w < 1) {
      scratch.set(this.now)
      this.gait.write(scratch, this.x, this.y, this.z, this.yaw)
      w > 0 ? blend(p, scratch, this.now, w) : p.set(scratch)
    } else p.set(this.now)
    // The eyes: at something, or wandering about.
    let yaw = 0, pitch = 0
    const sleepy = this.name === 'side' || this.name === 'curl' || this.name === 'tuck' || (this.name === 'rest' && !this.gaze)
    if (this.gaze && !sleepy) {
      const dx = this.gaze.x - this.x, dz = this.gaze.z - this.z, d = max(0.3, hypot(dx, dz))
      const head = this.y + this.high * (this.name === 'lie' || this.name === 'loaf' ? 0.75 : 1.3)
      yaw = clamp(turnTo(this.yaw, atan2(dx, dz)), -1.75, 1.75)
      pitch = clamp(-atan2(this.gaze.y - head, d), -0.75, 0.7)
      if (abs(yaw) > 1.7) yaw *= 0.4
    } else if (!sleepy && this.name !== 'sniff' && this.name !== 'drink' && this.name !== 'over' && this.name !== 'rise') {
      const g = this.glance
      g.left -= dt
      if (g.left < 0) {
        g.left = 1.2 + Math.random() * 5
        const lively = this.speed > 0.1 ? 0.3 : 1
        g.yaw = (Math.random() - 0.5) * 2.1 * lively
        g.pitch = (Math.random() - 0.4) * 0.35 * lively
      }
      yaw = g.yaw
      pitch = g.pitch
    }
    const quick = 1 - exp(-dt * (this.gaze ? 7 : 4))
    this.lookYaw += (yaw - this.lookYaw) * quick
    this.lookPitch += (pitch - this.lookPitch) * quick
    p[at.neckYaw] += this.lookYaw * 0.5
    p[at.headYaw] += this.lookYaw * 0.45
    p[at.neck] += this.lookPitch * 0.4
    p[at.head] += this.lookPitch * 0.6
    p[at.headRoll] += this.tilt ?? 0
    p[at.bend] += clamp(this.turning * 0.16, -0.35, 0.35) * (1 - w)
    // Tail: how it is carried, and the wagging. A friendly cat puts it straight up.
    const slow = 1 - exp(-dt * 4)
    this.moodNow += (this.mood - this.moodNow) * slow
    this.wagging += (this.wag - this.wagging) * slow
    this.wagTime += dt * (5 + 9 * this.wagging)
    const carry = this.tail ?? this.facts.tail ?? {}, wave = sin(this.wagTime)
    const up = (1 - w) * 1 + w * (this.name === 'sit' ? 0.1 : 0)
    p[at.tail] += up * ((carry.up ?? 0.15) + this.moodNow * (this.facts.cat && this.moodNow > 0 ? 2 : 0.5) + this.speed * 0.05)
    p[at.curl] += up * (carry.curl ?? 0.1) + this.moodNow * 0.06
    p[at.tailYaw] += this.wagging * 0.5 * wave
    p[at.tailSway] += this.wagging * 0.34 * sin(this.wagTime - 0.7) + 0.04 * sin(this.wagTime * 0.13)
    if (this.wagging > 0.3) p[at.bend] -= 0.05 * this.wagging * wave
    // Ears: as they are carried, laid back or pricked, and now and then a flick.
    const own = this.earsAre ?? this.facts.ears ?? {}
    this.earsNow += (this.ears - this.earsNow) * (1 - exp(-dt * 8))
    const back = max(0, -this.earsNow), high = max(0, this.earsNow)
    for (const [i, side] of [[0, 'L'], [1, 'R']]) {
      if (this.flick[i] > 0) this.flick[i] = max(0, this.flick[i] - dt)
      else if (Math.random() < dt * 0.09) this.flick[i] = 0.28
      const f = this.flick[i] ? sin((this.flick[i] / 0.28) * PI * 3) * 0.3 : 0
      p[at['ear' + side]] += (own.ear ?? 0) + back * 0.9 - high * 0.12 + f
      p[at['out' + side]] += (own.out ?? 0.1) * (1 - high * 0.25) + back * 0.35 + abs(f) * 0.5
      p[at['fold' + side]] += (own.fold ?? 0) * (own.fold > 0 ? 1 - high * 0.2 : 1)
    }
    // Breath.
    this.breath += dt * (this.pant > 0.05 ? 16 * this.pant + 3 : sleepy ? 1.5 : 2.4)
    const deep = sin(this.breath)
    p[at.arch] += deep * (this.pant > 0.05 ? 0.008 : 0.014)
    if (this.pant > 0.05) p[at.jaw] += this.pant * (0.3 + 0.05 * deep)
    this.extra?.(p, dt, this)
    const b = this.beast
    // The eyes fall shut in its sleep, open a little when somebody comes, and blink.
    this.lid += (max(sleepy && this.settled ? (this.gaze ? 0.5 : 1) : 0, this.bliss) - this.lid) * min(1, dt * 3)
    this.blink -= dt
    if (this.blink < -0.16) this.blink = 1.5 + Math.random() * 5
    b.lid = this.blink < 0 ? max(this.lid, sin((-this.blink / 0.16) * PI)) : this.lid
    b.position.set(this.x, this.y, this.z)
    b.floor = this.y
    b.yaw = this.yaw
    b.shade[2] = 1
    b.shade[0] = 0.72 - 0.08 * w
    b.shade[1] = 0.3 + 0.14 * w
    b.shade[3] = 0
    if (this.name === 'over' || this.name === 'rise' || (this.own && this.part < 1)) {
      // Up on its hind legs it has only two paws on the ground.
      const up = clamp((-p[at.pitch] - 0.2) * 1.4, 0, 1)
      b.shade[0] *= 1 - 0.55 * up
      b.shade[3] = (p[at.zHL] - 0.45) * up
    }
    b.fresh = true
  }
}
