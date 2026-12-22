import { frame } from './sites.js'

// The cake rides on a sprung stand. Use acceleration in the car's own
// frame so a smooth fast straight is safer than hard braking or cornering.
export const pickup = { x: -7008.5, z: 3817.8, yaw: -0.58 }
// A fictional pastry cart on the paved corner of lower Paronyan. Facing
// the street leaves the path between the cart and the kerb open.
const apron = frame(pickup.x, pickup.z, pickup.yaw)
const counter = apron.world(13.65, -15.55)
export const bakery = frame(counter.x, counter.z, pickup.yaw + Math.PI / 2)
export function atBakery(p) {
  return (
    Math.abs(p.x - counter.x) < 3.68 &&
    Math.abs(p.y) < 1.6 &&
    Math.hypot(p.x - counter.x, p.z - counter.z) < 3.68
  )
}
export function cartHit(x, z, r, y) {
  if (Math.abs(x - counter.x) > 3 || Math.abs(z - counter.z) > 3 || y > 1.8) return false
  const q = bakery.local(x, z)
  return (
    (Math.abs(q.x) < 1.17 + r && Math.abs(q.z) < 0.43 + r) || Math.hypot(q.x + 0.49, q.z + 0.76) < 0.29 + r
  )
}
export const stops = [
  { x: -7311, z: 3548, name: 'Paronyan bend' },
  { x: -7161.26, z: 3076.13, name: 'Dvin' },
]
export function delivery(rush = false) {
  const s = {
    rush,
    left: rush ? 65 : 100,
    elapsed: 0,
    layers: 3,
    damage: 0,
    caught: 0,
    grace: 0,
    alert: 0,
    leg: 0,
    ready: false,
    complete: false,
    tip: 0,
    notice: '',
    for: 0,
    roll: 0,
    pitch: 0,
    stars: 0,
  }
  let speed = 0,
    dr = 0,
    dp = 0,
    collision = 0
  function note(line, t = 2.3) {
    s.notice = line
    s.for = t
  }
  function hit(amount) {
    if (s.complete || s.grace > 0 || s.alert > 0 || !s.layers) return
    s.damage = Math.min(1, s.damage + amount)
    if (s.damage >= 1) {
      s.alert = 1.65
      note(s.caught ? 'No saves left!' : 'Catch the cake!', 1.65)
    } else if (amount > 0.1) note('Arsen   “That was the expensive bit!”')
  }
  function catchTier() {
    if (!s.alert || s.caught || s.complete) return false
    s.alert = 0
    s.caught = 1
    s.grace = 1.6
    s.damage = 0.12
    note('Saved!   “Nobody saw that.”')
    return true
  }
  function recover() {
    if (s.complete || !s.layers) return
    speed = 0
    s.elapsed += 6
    s.left -= 6
    s.ready = false
    note('Back on the road   +6 s')
  }
  function step(dt, p, v, yawRate, air, load) {
    if (s.complete || !s.layers) return
    s.elapsed += dt
    s.left -= dt
    const side = v * yawRate,
      forward = (v - speed) / Math.max(0.001, dt)
    speed = v
    const limit = (x) => Math.max(-1, Math.min(1, x))
    dr += dt * (limit(side / 15) * 19 - 64 * s.roll - 7 * dr)
    dp += dt * (limit(forward / 18) * 16 - 64 * s.pitch - 7 * dp)
    s.roll += dt * dr
    s.pitch += dt * dp
    collision = Math.max(0, collision - dt)
    s.grace = Math.max(0, s.grace - dt)
    s.for = Math.max(0, s.for - dt)
    if (s.alert > 0) {
      s.alert = Math.max(0, s.alert - dt)
      if (!s.alert) {
        s.layers--
        s.grace = 1.45
        s.damage = 0
        note(
          s.layers === 2 ? 'Arsen  “It was always two tiers, right?”' : 'Arsen  “We can call it a cupcake.”',
        )
      }
    } else {
      const strain = Math.max(Math.abs(side) / 12, Math.abs(forward) / 17, air * 3.4)
      if (strain > 1) hit(dt * Math.min(1.1, (strain - 1) * 0.54))
      else if (strain < 0.67) s.damage = Math.max(0, s.damage - dt * 0.073)
    }
    const q = stops[s.leg],
      d = Math.hypot(p.x - q.x, p.z - q.z)
    if (!s.leg && d < 26 && load > 0.12) {
      s.leg++
      note(s.layers === 3 ? 'Arsen   “Still standing! Now up to Dvin.”' : 'Arsen   “Don’t lose the rest!”')
    } else if (s.leg === 1) {
      s.ready = d < 14 && Math.abs(v) < 1.5 && load > 0.2 && !s.alert && !!s.layers
    }
  }
  function finish() {
    if (!s.ready || s.complete || !s.layers || s.alert) return false
    s.complete = true
    s.tip = 300 * s.layers + (s.left >= 0 ? (rush ? 1000 : 400) : 0)
    s.stars = 1 + Number(s.layers === 3) + Number(s.left >= 0)
    return true
  }
  return {
    s,
    step,
    finish,
    recover,
    catchTier,
    impact() {
      if (!collision) {
        hit(rush ? 0.46 : 0.32)
        collision = 1.45
      }
    },
  }
}
