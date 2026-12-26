// The water pistol on Aragats. The pistol, the stream, the aim and the replies are
// the ones from Yerevan; only the ground, the stones and the houses are others.
import * as T from 'three'
import { clamp, mesh, std } from './engine.js'
import { actionSound, splashSound } from './sound.js'
import { blaster, waterFX } from './waterKit.js'
import { jet } from './jet.js'
import { react, sparks } from './knocked.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const probes = [-1.32, 0, 1.32]
const middle = new T.Vector2()

export function aragatsWater({ world, people, cars, camera, flash, onSplash }) {
  const { ground, scene, stones, buildings } = world
  const water = waterFX(scene)
  const chips = sparks(scene)
  let hitTime = 0, cooldown = 0
  // On the roof of the car you drive, as in the city.
  const mount = new T.Group()
  mount.visible = false
  scene.add(mount)
  const pump = mesh(blaster(), std(0xffffff, { vertexColors: true, roughness: 0.42 }), 0, 0, 0, true, mount)
  pump.scale.setScalar(1.22)
  mesh(new T.CylinderGeometry(0.113, 0.181, 0.287, 12), std(0x116f94), 0, -0.19, 0, true, mount)
  mesh(new T.CylinderGeometry(0.196, 0.202, 0.053, 16), std(0xffc824), 0, -0.285, 0, true, mount)
  const roof = (car) => car.roof * car.obj.scale.y
  const socket = (car) => car.group.localToWorld(V(-0.21, roof(car) + 0.201, 0.26))
  function swivel(own, sight, enabled) {
    mount.visible = !!own && enabled
    if (!mount.visible) return null
    mount.position.copy(socket(own))
    if (sight) pump.lookAt(sight.point)
    return pump.localToWorld(V(0, 0, 0.39))
  }

  // A house, a stone, the slope or the lake at one place in the air.
  function stopped({ x, y, z }) {
    const floor = ground.height(x, z)
    if (y < (ground.offshore(x, z) > 0 ? Math.max(0.02, floor) : floor + 0.05)) return true
    if (y > floor + 14) return false
    let hit = false
    buildings.contact(x, z, 0.03, () => (hit = true))
    stones.solid(x, z, 0.03, (a, b, c, s) => {
      if (y < s.y + s.r * 0.7) hit = true
    })
    return hit
  }
  function trace(origin, dir, range, own, ignoreBody) {
    const ray = new T.Ray(origin, dir), box = new T.Box3(), point = V()
    let best = range, victim = null, vehicle = null
    const check = (x, y, z, w, h) => {
      box.min.set(x - w, y - h, z - w)
      box.max.set(x + w, y + h, z + w)
      if (!ray.intersectBox(box, point)) return false
      const d = point.distanceTo(origin)
      if (d >= best) return false
      best = d
      return true
    }
    for (const actor of people.people) {
      if (!actor.shown || actor.body === ignoreBody) continue
      const { pos } = actor.body
      if (Math.hypot(pos.x - origin.x, pos.z - origin.z) > range + 1) continue
      const down = (actor.hit && actor.hit.force > 6 && actor.hit.time > 0.32 && actor.hit.time < 2) || actor.pose === 'sit'
      const tall = actor.pose === 'sit' ? 0.66 : down ? 0.32 : 0.94
      if (check(pos.x, pos.y + tall + 0.01, pos.z, 0.4, tall + 0.07)) victim = actor
    }
    for (const car of cars()) {
      if (car === own || !car.group.visible || car.pos.distanceTo(origin) > range + 3) continue
      const a = Math.PI - car.group.rotation.y, half = roof(car) / 2
      for (const s of probes)
        if (check(car.pos.x + Math.sin(a) * s, car.pos.y + half, car.pos.z - Math.cos(a) * s, 0.97, half)) {
          vehicle = car
          victim = null
        }
    }
    for (let d = 0.24; d < best; d += 0.29)
      if (stopped(ray.at(d, point))) {
        best = d
        victim = vehicle = null
        break
      }
    return { point: ray.at(best, V()), victim, vehicle, hit: best < range }
  }
  const caster = new T.Raycaster()
  // First what is under the reticle, then whether the water gets there from the hand.
  function sight(p, own, mouse, assist) {
    caster.setFromCamera(mouse || middle, camera)
    const { ray } = caster, from = own ? socket(own) : p.clone().add(V(0, 1.42, 0))
    let pick = trace(ray.origin, ray.direction, 26, own)
    if (assist && !pick.victim && !pick.vehicle) {
      let score = 0.145
      for (const actor of people.people) {
        if (!actor.shown) continue
        const spot = actor.body.pos.clone().add(V(0, 1, 0)), diff = spot.clone().sub(from), d = diff.length()
        const offset = ray.distanceToPoint(spot) / (d + 3)
        if (d > 18 || d < 0.3 || diff.dot(ray.direction) < 0.1 || offset >= score) continue
        if (trace(from, diff.normalize(), d + 0.2, own).victim !== actor) continue
        score = offset
        pick = { point: spot }
      }
    }
    const dir = pick.point.clone().sub(from), length = dir.length()
    if (length < 0.05 || dir.dot(ray.direction) < 0) dir.copy(ray.direction)
    dir.normalize()
    const contact = trace(from, dir, Math.min(18, length + 0.24), own)
    contact.dir = dir
    contact.blocked =
      (contact.hit || !!pick.victim || !!pick.vehicle) && !contact.vehicle && !contact.victim &&
      from.distanceTo(contact.point) < length - 0.6
    return contact
  }
  function confirm(point, center) {
    hitTime = 0.14
    flash.hidden = false
    const q = center ? V() : point.clone().project(camera)
    flash.style.left = (q.x + 1) * 50 + '%'
    flash.style.top = (1 - q.y) * 50 + '%'
  }
  function spray({ point, victim, vehicle, hit }, p, own, tip, precise) {
    const { duration, high } = jet(tip.distanceTo(point))
    splashSound('jet', 0)
    water.arc(tip, point, 0.84, duration, high, 0, () => {
      if (!hit || p.distanceTo(point) > 35) return false
      splashSound('splash', victim ? 0.36 : 0.17)
      if (victim || vehicle) confirm(point, precise)
      const q = victim?.body.pos
      if (victim && !victim.hit && victim.shown && !victim.chase && !victim.wet && Math.hypot(q.x - point.x, q.z - point.z) < 1.5)
        onSplash(victim, p, !!own)
    }, p)
  }
  // Somebody throws some back.
  function toss(body, p) {
    if (!body.canLift || !body.group.visible || Math.hypot(body.pos.x - p.x, body.pos.z - p.z) > 8) return
    const hand = body.bones.LowerArm_R.localToWorld(V(0, -0.31, 0.02)), reply = p.clone().add(V(0, 1.1, 0))
    const path = trace(hand, reply.clone().sub(hand).normalize(), hand.distanceTo(reply), null, body)
    const end = path.hit ? path.point : reply
    water.arc(hand, end, 0.76, 0.38, 0.68, 0, () => {
      if (Math.hypot(end.x - p.x, end.z - p.z) < 1.24 && Math.abs(end.y - p.y) < 2.1) splashSound('splash', 0.47)
    })
  }
  // Where somebody who was hit may slide, and where somebody who runs after you may go.
  function free(x, z, y, step) {
    const floor = ground.height(x, z)
    if (!ground.open(x, z, 0.2) || Math.abs(floor - y) > step) return
    let clear = true
    const no = () => (clear = false)
    buildings.contact(x, z, 0.25, no)
    stones.solid(x, z, 0.2, no)
    return clear ? floor : undefined
  }
  return {
    sight, spray, swivel, toss,
    chaseFloor(x, z, y) {
      for (const car of cars()) if (car.group.visible && Math.hypot(car.pos.x - x, car.pos.z - z) < 1.5) return
      return free(x, z, y, 0.32)
    },
    // Sound and sparks of a crash. Returns how much it shakes the camera.
    crash(at, speed) {
      if (speed < 1.25 || cooldown > 0) return 0
      const amount = clamp(speed / 16, 0.24, 1.2)
      actionSound('crash', amount)
      chips.spark(at, amount * 2.3)
      cooldown = 0.15
      return amount * 0.127
    },
    update(dt) {
      if (hitTime > 0 && (hitTime -= dt) <= 0) flash.hidden = true
      cooldown -= dt
      water.tick(dt)
      chips.tick(dt)
      for (const actor of people.people) {
        if (actor.hit) react(actor, dt, (x, z, q) => free(x, z, q.y, 0.55), ground.height)
        if (actor.wet) actor.wet = Math.max(0, actor.wet - dt)
      }
    },
    reset() {
      water.reset()
      mount.visible = false
      flash.hidden = true
    },
  }
}
