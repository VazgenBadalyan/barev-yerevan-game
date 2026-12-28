// Walking, trotting and running on four paws. A paw that stands on the ground stays where
// it is, in the world, until it is lifted; the body moves on above it. Nothing slides.
import { at, clamp, ease, mix } from './animalPose.js'

const { sin, cos, sqrt, max, min, PI, abs, hypot, floor, exp } = Math
const frac = (v) => v - floor(v)
const order = ['FL', 'FR', 'HL', 'HR']
// When each paw touches down, as a share of the stride, and how long it stays.
const gaits = {
  walk: { start: [0.25, 0.75, 0, 0.5], down: 0.64, lift: 0.1 },
  trot: { start: [0.5, 1, 0, 0.5], down: 0.47, lift: 0.17 },
  run: { start: [0.5, 0.62, 0, 0.12], down: 0.3, lift: 0.26 },
}

export class Gait {
  // body: what skeleton() made; size: how large this animal is against its body.
  constructor(body, size = 1) {
    this.body = body
    this.size = size
    this.high = body.high * size
    this.phase = 0
    this.pace = 0 // 0 stands, 1 walks, 2 trots, 3 runs, and everything between
    this.moving = false
    this.feet = order.map((key) => {
      const leg = body.legs.find((l) => l.key === key)
      return { leg, x: 0, y: 0, z: 0, fromX: 0, fromZ: 0, fromY: 0, up: 0, tip: 0, down: true, since: 0, base: leg.base }
    })
    this.bob = this.nod = this.sway = this.lean = 0
  }
  // Puts all paws below the body at once.
  land(x, z, yaw, ground) {
    const c = cos(yaw), s = sin(yaw)
    for (const f of this.feet) {
      const [gx, , gz] = f.leg.ground
      f.x = x + (gx * c + gz * s) * this.size
      f.z = z + (gz * c - gx * s) * this.size
      f.y = ground(f.x, f.z)
      f.down = true
      f.up = f.tip = 0
    }
    this.moving = false
    this.phase = 0
  }
  // speed in metres a second, turn in radians a second. ground(x, z) gives the height.
  // Returns the height at which the body stands.
  update(dt, x, z, yaw, speed, turn, ground) {
    const h = this.high, size = this.size, c = cos(yaw), s = sin(yaw)
    // The same gait at the same speed for its size: small dogs trot when large ones walk.
    const quick = speed / sqrt(9.81 * h)
    const wish = quick < 0.02 ? 0 : quick < 0.55 ? 1 : quick < 1.45 ? 2 : 3
    this.pace += clamp(wish - this.pace, -dt * 4, dt * 4)
    // Standing, but a paw is not where it should be: one or two steps on the spot.
    let off = 0
    for (const f of this.feet) {
      const [gx, , gz] = f.leg.ground
      off = max(off, hypot(f.x - x - (gx * c + gz * s) * size, f.z - z - (gz * c - gx * s) * size))
    }
    const still = speed < 0.03
    if (!still || off > h * 0.16) this.moving = true
    else if (this.moving && off < h * 0.07 && this.feet.every((f) => f.down)) this.moving = false
    const p = max(1, this.pace), a = p < 2 ? gaits.walk : gaits.trot, b = p < 2 ? gaits.trot : gaits.run, t = p < 2 ? ease((p - 1) * 1.6 - 0.3) : ease(p - 2)
    const down = mix(a.down, b.down, t), lift = mix(a.lift, b.lift, t) * h
    // Strides a second: longer strides first, then quicker ones.
    const beat = still ? 1.5 / sqrt(h / 0.55) : clamp((0.62 + quick * 1.55 - max(0, quick - 1) * 0.7) / sqrt(h / 0.55) * 1.05, 0.7, 4.2)
    if (this.moving) this.phase = frac(this.phase + dt * beat)
    const time = 1 / beat
    let sum = 0
    this.feet.forEach((f, i) => {
      const [gx, , gz] = f.leg.ground
      const at = frac(this.phase - mix(a.start[i], b.start[i], t))
      const homeX = (gx * c + gz * s) * size, homeZ = (gz * c - gx * s) * size
      if (this.moving && at >= down) {
        const share = (at - down) / (1 - down)
        if (f.down) {
          f.down = false
          f.since = share
          f.fromX = f.x
          f.fromZ = f.z
          f.fromY = f.y
        }
        const q = clamp((share - f.since) / max(0.05, 1 - f.since), 0, 1), left = (1 - share) * (1 - down) * time
        // It comes down half a step ahead of its place, where the body will be by then.
        const ahead = speed * (left + (down * time) / 2), yawThen = yaw + turn * (left + (down * time) / 2)
        const cc = cos(yawThen), ss = sin(yawThen)
        const tx = x + s * ahead + (gx * cc + gz * ss) * size, tz = z + c * ahead + (gz * cc - gx * ss) * size
        const e = q * q * (3 - 2 * q)
        f.x = mix(f.fromX, tx, e)
        f.z = mix(f.fromZ, tz, e)
        const floorHere = mix(f.fromY, ground(tx, tz), ease(q * 1.4))
        f.y = floorHere
        const weak = still ? 0.55 : 1
        f.up = sin(PI * min(1, q ** 0.8)) * lift * weak * (f.leg.front ? 1 : 0.85)
        f.tip = (f.leg.front ? 1.15 : 0.85) * sin(PI * min(1, q * 1.25)) * mix(0.55, 1, clamp(quick * 1.6, 0, 1)) * weak * (q < 0.8 ? 1 : 0)
      } else {
        if (!f.down) {
          f.down = true
          f.y = ground(f.x, f.z)
        }
        f.up = 0
        // Before it leaves the ground the heel goes up first.
        const end = this.moving && !still ? clamp((at / down - 0.72) / 0.28, 0, 1) : 0
        f.tip += ((f.leg.front ? 0.25 : 0.42) * end * end - f.tip) * min(1, dt * 26)
      }
      sum += f.y
      void homeX
      void homeZ
    })
    // What the trunk does along the way.
    const on = this.moving && !still ? 1 : 0, w = this.phase * PI * 2, run = clamp(p - 2, 0, 1), trot = clamp(p - 1, 0, 1) * (1 - run)
    this.on = (this.on ?? 0) + (on - (this.on ?? 0)) * (1 - exp(-dt * 6))
    this.bob = this.on * (0.011 * cos(2 * w + 0.6) * (1 - trot) * (1 - run) + 0.03 * trot * cos(2 * w - 0.4) + 0.05 * run * cos(w - 2.4) - 0.02 * trot)
    this.nod = this.on * (0.035 * cos(2 * w + 2.4) * (1 - run) + 0.1 * run * sin(w + 0.4))
    this.sway = this.on * 0.055 * sin(w + 0.3) * (1 - run)
    this.lean = this.on * 0.035 * sin(w - 0.4) * (1 - run)
    this.rock = this.on * run * 0.13 * sin(w - 0.9)
    this.fold = this.on * run * 0.22 * cos(w - 0.5)
    return sum / 4
  }
  // Writes paws and trunk into the numbers of a posture that stands. y is the height of
  // the ground below the body, steep how much the body follows a slope.
  write(p, x, y, z, yaw, steep = 0) {
    const c = cos(yaw), s = sin(yaw), size = this.size, h = this.body.high
    for (const f of this.feet) {
      const [bx, by, bz, bt] = f.base, dx = (f.x - x) / size, dz = (f.z - z) / size
      p[bx] += (dx * c - dz * s - f.leg.ground[0]) / h
      p[bz] += (dx * s + dz * c - f.leg.ground[2]) / h
      p[by] += (f.up + f.y - y) / size / h
      p[bt] += f.tip
    }
    p[at.y] += this.bob
    p[at.pitch] += this.rock + steep
    p[at.arch] += this.fold
    p[at.neck] += this.nod - this.rock * 0.6 - this.fold * 0.4
    p[at.head] -= this.nod * 0.6
    p[at.bend] += this.sway
    p[at.roll] += this.lean
    p[at.twist] -= this.lean * 1.6
    p[at.tailSway] += this.sway * 1.6
    return p
  }
}
void abs
