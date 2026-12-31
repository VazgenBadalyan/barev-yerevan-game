import { distanceUpTo } from './distance.js'
import { sprayDuck } from './albaPlan.js'
import { khorovats, atGrill, brazier, sprayCoals } from './khorovats.js'
import { sprayNote } from './isahakyanPlan.js'
import { waterSurface } from './basin.js'
import { jet } from './jet.js'
import { onSteps } from './sites.js'
import { inCentre, streets } from './streets.js'
import { carWall } from './carWalls.js'
import * as T from 'three'
import { camera, obstacles, V, PI, clamp, damp, scene, flat, mesh, phone, std } from './engine.js'
import { ground, tyreSurface } from './terrain.js'
import { elevation } from './elevation.js'
import { stoneUnder } from './kerbFeel.js'
import { rescue } from './tipping.js'
import { engineSmoke, harm, mend, pedal, smokes } from './carHealth.js'
import { evening } from './squareShow.js'
import { propel, recoil, skidOn, stallOn, stepCount, suspension, slideAlong } from './dynamics.js'
import { clampTo, meet, strike } from './crash.js'
import { dist } from './actors.js'
import { blaster } from './waterKit.js'
import { lob, thrownFX } from './snowballs.js'
import { treeContact, winter } from './season.js'
import { winterContact } from './winterPlan.js'
import { actionSound, impact, knockSound, splashSound } from './sound.js'
import { parks } from './city.js'
import { postAt } from './posts.js'
import { debris, limits } from './debris.js'
import { hit as breaks, lying, moving, update as updateBroken, world as broken } from './breaking.js'
import { knockPerson, react, shoved, sparks, weight } from './knocked.js'
import { overlapOf } from './trafficFlow.js'
import { dent } from './dents.js'

const lawn = (x, z) =>
  Math.abs(x) < 6.5 && !inCentre(x, z) && parks.some(([center, length]) => Math.abs(z - center) < length / 2)
const forward = (a) => V(Math.sin(a), 0, -Math.cos(a))
const carDir = (v) => forward(PI - v.group.rotation.y)
function surface(x, z, wheel, y) {
  tyreSurface(x, z, wheel, y)
  // Not on a bridge, on steps or in a court above or below the street.
  const stone = inCentre(x, z) && stoneUnder(x, z)
  if (stone && Math.abs(wheel.floor - elevation(x, z)) < 0.2) wheel.floor += stone
  if (lawn(x, z)) wheel.floor = 0.082
}
const ease = (a) => {
  const u = clamp(a, 0, 1)
  return u * u * (3 - 2 * u)
}
const near = (x, z, o, r) => Math.abs(x - o.x) < o.w + r && Math.abs(z - o.z) < o.d + r
const overlapsHeight = (o, y) => y < o.top - 0.07 && y > o.y - 1.45
const radius = 0.93
const probes = [-1.32, 0, 1.32]
// The same for one car. A crushed nose or tail is shorter.
const circles = ({ body: b }) => (b?.crushed?.[0] || b?.crushed?.[1] ? [-1.32 + b.crushed[1], 0, 1.32 - b.crushed[0]] : probes)
// From the middle of a car to its outer circles. A van or a bus is longer.
export const reach = (v) => Math.max(1.32, (v.long ?? 0) / 2 - 0.96)

export function chaseSurface(cars, blocked, rail) {
  // Check the same solid geometry and vehicles as the player, at the
  // pedestrian's elevation. A chase never follows a jump over a railing.
  return function chaseFloor(x, z, previous) {
    const y = ground(x, z, previous)
    if (Math.abs(y - previous) > 0.32 || blocked(x, z, 0.275, y) || (y < 3.24 && rail.blocked(x, z, 0.28))) return
    for (const v of cars) {
      if (Math.abs(v.pos.x - x) > 3 || Math.abs(v.pos.z - z) > 3 || y + 1.72 < v.pos.y) continue
      if (carDeck(v, x, z, 0.245) > y + 0.27) return
    }
    return y
  }
}

export function onMap(x, z, r = 0) {
  if (inCentre(x, z)) return streets.contains(x, z)
  if (x > 109 - r)
    return (
      (x <= 296 - r && z > 93 + r && z < 111 - r) ||
      (x >= 130 + r && x <= 296 - r && z >= 8 + r && z <= 169 - r)
    )
  return z >= -324 + r && z <= 172 - r && x >= -109 + r && (z >= 0 || Math.abs(x) <= 24.13 - r)
}

// Project local vehicle coordinates onto the world for collision and walking.
export function carDeck(v, x, z, margin = 0) {
  const a = v.group.rotation.y,
    dx = x - v.pos.x,
    dz = z - v.pos.z
  const left = dx * Math.cos(a) - dz * Math.sin(a)
  const front = dx * Math.sin(a) + dz * Math.cos(a)
  const end = v.name === 'hatchback' ? 2.04 : Math.max(2.28, (v.long ?? 0) / 2)
  if (Math.abs(left) > 0.94 + margin || Math.abs(front) > end + margin) return -Infinity
  const roof = v.roof * v.obj.scale.y
  const hood = ease((front - 0.56) / 0.99)
  const rear = ease((-front - 1.08) / (v.name === 'SUV' || (v.half && v.roof > 1.52) ? 1.49 : 0.93))
  const height = roof * (1 - hood * 0.42 - rear * 0.34)
  return v.pos.y + (height - front * Math.sin(v.group.rotation.x) + left * Math.sin(v.group.rotation.z))
}

// The body of a car seen from above, for overlapOf() and meet().
const seen = (v, x = v.pos.x, z = v.pos.z, turn = v.group.rotation.y) => ({
  x, y: v.pos.y, z, ux: Math.sin(turn), uz: Math.cos(turn), long: v.long ?? 4.6, wide: v.wide ?? 1.8,
})
// Would a car that is pushed there get into another one? Out of one it may always go.
export function pushedInto(car, cars, x, z, turn) {
  const now = seen(car),
    then = seen(car, x, z, turn)
  return cars.find((v) => {
    if (v === car || Math.abs(v.pos.x - x) > 14 || Math.abs(v.pos.z - z) > 14) return false
    const other = seen(v),
      deep = overlapOf(then, other)
    return deep > 0.0005 && deep > overlapOf(now, other) + 1e-7
  })
}

export function interactions(people, garage, fleet, onNote, onCoals, onDuck, onSplash, { onStartled = () => {}, onFall = () => {}, onLand } = {}) {
  const cars = garage.concat(fleet.map((v) => v.car))
  const props = new Set()
  const { effect, spark, tick: tickSparks } = sparks(scene)
  const water = thrownFX(scene)
  // One removable sprayer for the current car. Its swivel and nozzle
  // follow the roof when the suspension pitches or the car takes a jump.
  const mount = new T.Group()
  mount.visible = false
  scene.add(mount)
  const pump = mesh(blaster(), std(0xffffff, { vertexColors: true, roughness: 0.42 }), 0, 0, 0, true, mount)
  pump.scale.setScalar(1.22)
  mesh(new T.CylinderGeometry(0.113, 0.181, 0.287, 12), std(0x116f94), 0, -0.19, 0, true, mount)
  mesh(new T.CylinderGeometry(0.196, 0.202, 0.053, 16), std(0xffc824), 0, -0.285, 0, true, mount)
  const socket = (own) => own.group.localToWorld(V(-0.21, own.roof * own.obj.scale.y + 0.201, 0.26))
  // In winter the driver throws from the window, over the roof.
  const window = (own) => own.group.localToWorld(V(0.66, own.roof * own.obj.scale.y + 0.06, 0.2))
  function swivel(own, sight, enabled, snow = false) {
    mount.visible = !!own && enabled && !snow
    if (own && enabled && snow) return window(own)
    if (!mount.visible) return null
    mount.position.copy(socket(own))
    if (sight) pump.lookAt(sight.point)
    return pump.localToWorld(V(0, 0, 0.39))
  }

  const smoke = engineSmoke(scene)
  let engineTime = 0
  const flash = document.getElementById('contact')
  const going = V()
  let mine = null, // the car that somebody drives, and how fast
    shake = 0,
    swing = 0,
    cooldown = 0,
    impacts = 0,
    hitTime = 0
  function crash(at, speed) {
    if (speed < 1.25 || cooldown > 0) return
    const amount = clamp(speed / 16, 0.24, 1.2)
    if (speed > 3.5) impacts++
    actionSound('crash', amount)
    spark(at, amount * 2.3)
    shake = Math.max(shake, amount * 0.127)
    cooldown = 0.15
  }
  // Lamps, signs and bins that a car takes along, see breaking.js.
  Object.assign(broken, {
    most: phone ? 12 : 24,
    ground,
    wall: (x, z, r, y) => (inCentre(x, z) ? streets.contact(x, z, r, y, true) : null),
    lane(x, z) {
      if (!inCentre(x, z)) return false
      const { d, edge } = streets.nearest(x, z)
      return d < edge.street.w / 2 + 0.3
    },
    fell({ q, rule }, speed, x, z) {
      knockSound(rule.sound, clamp(speed / 20, 0.15, 1) * (rule.tall && rule.mass > 50 ? 1 : 0.7))
      if (speed > 7 && ['metal', 'plate', 'tin'].includes(rule.sound)) spark(V(x, q.y + 0.5, z), clamp(speed / 22, 0.2, 0.9))
      // The way it goes: a pole that bends has it on its hinge.
      const { hinge, vx: u, vz: v } = q.down.body,
        l = Math.hypot(u, v) || 1,
        way = hinge ?? { x: u / l, z: v / l },
        [vx, vz] = [way.x * speed * 0.6, way.z * speed * 0.6]
      if (rule.litter) bits.burst('paper', few(14), x, q.y + 0.6, z, { vx, vz, up: 2.6 })
      if (rule.rooted) {
        bits.burst('splinter', few(12), x, q.y + 0.35, z, { vx, vz, up: 2, wide: 0.15 })
        shed(q, rule, rule.size[1] * 0.6, few(26))
      } else if (rule.leaves) bits.burst(winter.value ? 'twig' : 'leaf', few(14), x, q.y + 0.8, z, { vx, vz })
      // Torn off, the top of a lamp comes down where the lamp stood.
      if (rule.tall && rule.mass > 50) makeWay(q, way, hinge ? 1 : 4, rule.size[1])
      // A gentle touch is no crash, as in crash().
      if (speed > 3.5) impacts++
      onFall(rule.what)
    },
    // It stands, but the crown lets go of some leaves, or of its snow.
    shook({ q, rule }, speed) {
      if (!rule.rooted || speed < 4) return
      const wide = rule.more[0] || 1,
        out = { wide: wide * 1.4, high: wide * 1.4, spread: 0.7, up: 0.2 },
        many = few(clamp(speed * 1.1, 5, 20)),
        kind = winter.value > 0.5 ? 'snow' : rule.evergreen ? 'twig' : 'leaf'
      bits.burst(kind, many, q.x, q.y + rule.size[1] * 0.62, q.z, out)
    },
    // The trunk or the pole hits the ground.
    landed({ q, rule }) {
      const { x, y, z } = q.down.body,
        far = Math.hypot(x - camera.position.x, z - camera.position.z)
      if (far < 60) knockSound(rule.rooted ? 'thud' : rule.sound, clamp(1 - far / 60, 0.1, 1) * clamp(rule.mass / 300, 0.3, 1))
      if (rule.rooted) shed(q, rule, y - q.y + 0.4, few(30))
      if (mine && far < 25) shake = Math.max(shake, clamp(rule.mass / 9000, 0.01, 0.05))
    },
  })
  const bits = debris(scene, phone ? limits.phone : limits.computer, ground),
    few = (n) => Math.ceil(phone ? n * 0.45 : n)
  // What comes down from a crown: leaves, or snow and twigs. A fir keeps its needles.
  function shed({ y, down: { body: b } }, rule, high, many) {
    const snow = winter.value > 0.5,
      twigs = snow || rule.evergreen,
      out = { wide: rule.more[0] * 1.3, high: rule.more[0] * 1.6, spread: 2, up: 0.8 }
    if (snow) bits.burst('snow', many, b.x, y + high, b.z, out)
    bits.burst(twigs ? 'twig' : 'leaf', twigs ? Math.ceil(many / 3) : many, b.x, y + high, b.z, out)
  }
  // Whoever walks where a pole or a tree comes down takes two quick steps to the side.
  let said = 0
  function makeWay({ x, z }, { x: nx, z: nz }, behind, high, wide = 2) {
    for (const actor of people) {
      if (!actor.route || actor.route.stands || actor.inactive || actor.hit) continue
      const { pos } = actor.body,
        ahead = (pos.x - x) * nx + (pos.z - z) * nz,
        beside = (pos.x - x) * nz - (pos.z - z) * nx
      if (ahead < -behind || ahead > high + 1.5 || Math.abs(beside) > wide || actor.dodge) continue
      const side = Math.sign(beside) || 1
      actor.dodge = { x: nz * side, z: -nx * side, left: (2.4 - Math.abs(beside)) / 3.4 }
      if (performance.now() - said < 9000) continue
      said = performance.now()
      onStartled(actor)
    }
  }
  function stepAside(actor, dt) {
    const { dodge } = actor,
      { pos } = actor.body,
      way = Math.min(dt, dodge.left) * 3.4,
      x = pos.x + dodge.x * way,
      z = pos.z + dodge.z * way
    dodge.left -= dt
    if (dodge.left <= 0 || actor.hit) actor.dodge = null
    if (actor.hit || !inCentre(x, z) || streets.contact(x, z, 0.3, pos.y)) return
    pos.set(x, ground(x, z, pos.y), z)
    actor.body.group.position.copy(pos)
  }
  // worst: how much damage your car can take, 1 is a dead engine. See carHealth.js.
  const api = { worst: 1 }
  // What the car loses when something gives way before it. s: which end of it was hit.
  function breakThrough(car, X, Y, Z, s, dir, velocity) {
    const lost = breaks(X, Z, radius, Y, s, dir, velocity, car.mass)
    if (!lost) return
    const b = car.body
    velocity.x += lost.x
    velocity.z += lost.z
    b.yawRate = clampTo(b.yawRate + lost.w, 3.4)
    b.pitchRate += clamp(lost.hard * 0.06, 0, 0.4) * Math.sign(s)
    skidOn(b, lost.hard)
    harm(car, lost.hard, api.worst)
    const l = Math.hypot(lost.x, lost.z) || 1
    crush(car, clamp(lost.hard * 0.045, 0, 0.25), lost.x / l, lost.z / l, lost.px, lost.pz, 0.45)
    shake = Math.max(shake, clamp(lost.hard * 0.028, 0, 0.13))
  }
  function knockProp(o, dir, force) {
    if (o.down) return
    o.down = { time: 0, dir: dir.clone().setY(0).normalize(), travel: clamp(force * 0.13, 0.73, 3.8) }
    props.add(o)
  }
  const transform = new T.Matrix4(),
    part = new T.Matrix4()
  function topple(dt, p) {
    for (const o of props) {
      const h = o.down,
        t = (h.time += dt)
      if (t >= 20 && (near(p.x, p.z, o, 7) || garage.some((v) => near(v.pos.x, v.pos.z, o, 3)))) {
        h.time = 19
        continue
      }
      if (t > 1.1 && t < 20) continue
      const k = ease(t / 0.45) * (1 - ease((t - 20) / 0.78))
      const { x, z } = h.dir
      const a = k * (1.49 + 0.24 * Math.sin(Math.min(t, 0.9) * 15) * (1 - Math.min(1, t)))
      const shift = h.travel * k
      const lift = o.kind === 'table' ? 1.44 : o.kind === 'bench' ? 0.43 : o.kind === 'post' ? 0.087 : 0.18
      transform.makeTranslation(-o.x, -o.y, -o.z)
      transform.premultiply(part.makeRotationAxis(V(z, 0, -x), a))
      transform.premultiply(
        part.makeTranslation(
          o.x + x * shift,
          o.y + lift * k + Math.sin(PI * Math.min(1, t / 0.46)) * 0.27,
          o.z + z * shift,
        ),
      )
      for (const { mesh, i, matrix, flat } of o.parts) {
        if (flat) continue
        mesh.setMatrixAt(i, part.multiplyMatrices(transform, matrix))
        mesh.instanceMatrix.needsUpdate = true
      }
      if (t >= 20.78) {
        o.down = null
        props.delete(o)
      }
    }
  }

  function slide(x, z, p) {
    const y = ground(x, z, p.y)
    if (
      onMap(x, z, 0.18) &&
      (!inCentre(x, z) || !streets.contact(x, z, 0.2, y, true)) &&
      Math.abs(y - ground(p.x, p.z, p.y)) < 0.55 &&
      !obstacles.some((o) => !o.down && near(x, z, o, 0.19) && overlapsHeight(o, y))
    )
      return y
  }
  // From now on it slides with this speed (v) and turns (spin) until it comes to rest.
  function shove(car, v, spin) {
    const line = fleet.find((entry) => entry.car === car)
    // A struck driver stops where the body settles. Pulling it immediately
    // back to the lane can drag it straight through the player's vehicle.
    if (line?.central) {
      line.stopped = true
      line.rolling = 0
    }
    if (v.length() > 24) v.setLength(24)
    car.hit = { time: 0, line, v, spin: clampTo(spin, 3) }
  }
  const still = { light: 0, x: 0, z: 0, w: 0, rx: 0, rz: 0 }
  function coast(car, dt) {
    const { hit: h, pos: p } = car
    h.time += dt
    car.body.pull = 0
    const x = p.x + h.v.x * dt,
      z = p.z + h.v.z * dt
    const dir = carDir(car)
    // The spin turns the picture, which turns the other way round than yaw.
    const own = { light: 1 / car.mass, x: h.v.x, z: h.v.z, w: -h.spin, rx: 0, rz: 0 }
    let danger = false
    for (const s of probes) {
      const X = x + dir.x * s,
        Z = z + dir.z * s
      // It takes along what stands in its way, like the player's car.
      const lost = inCentre(X, Z) && breaks(X, Z, 0.9, p.y, s, dir, own, car.mass)
      if (lost) {
        own.x += lost.x
        own.z += lost.z
        own.w = clampTo(own.w + lost.w, 3)
      }
      const into = (wall) => wall && wall.x * h.v.x + wall.z * h.v.z < 0 && Math.hypot(wall.x, wall.z) > 1e-6 && V(wall.x, 0, wall.z).normalize()
      const wall = inCentre(X, Z) && (into(streets.contact(X, Z, 0.9, p.y, true)) || into(carWall(X, Z, 0.9, p.y)) || into(postAt(X, Z, 0.9, p.y, true)))
      if (wall) {
        own.rx = dir.x * s - wall.x * 0.9
        own.rz = dir.z * s - wall.z * 0.9
        crush(car, deepOf(strike(own, still, wall.x, wall.z)), wall.x, wall.z, X - wall.x * 0.9, Z - wall.z * 0.9)
        danger = true
      } else if (!onMap(X, Z, 0.9) || obstacles.some((o) => !o.down && near(X, Z, o, 0.86) && overlapsHeight(o, ground(X, Z, p.y)))) {
        own.x *= -0.18
        own.z *= -0.18
        danger = true
      }
      if (danger) break
    }
    // It stops at the next car and does not slide through it. A hard one it pushes on.
    const turn = car.group.rotation.y,
      spun = turn + h.spin * dt
    const next = !danger && pushedInto(car, cars, x, z, turn)
    if (next) {
      const place = meet(seen(car, x, z), seen(next)),
        going = next.hit?.v,
        other = { light: next.bus || next === mine ? 0 : 1 / next.mass, x: going?.x ?? 0, z: going?.z ?? 0, w: -(next.hit?.spin ?? 0), rx: place.x - next.pos.x, rz: place.z - next.pos.z }
      own.rx = place.x - p.x
      own.rz = place.z - p.z
      if (strike(own, other, place.nx, place.nz) > 1.2 && other.light) shove(next, V(other.x, 0, other.z), -other.w)
    } else if (!danger) {
      p.x = x
      p.z = z
      if (!pushedInto(car, cars, x, z, spun)) car.group.rotation.y = spun
      else own.w = 0
    }
    h.v.set(own.x, 0, own.z)
    h.spin = clampTo(-own.w, 3)
    // Tyres roll on easily and slide sideways badly.
    const ahead = h.v.dot(dir), aside = h.v.clone().addScaledVector(dir, -ahead)
    h.v.copy(dir).multiplyScalar(ahead * Math.exp(-dt * 1.7)).addScaledVector(aside, Math.exp(-dt * 3.6))
    // It does not creep on for ever, into the next car.
    if (h.v.lengthSq() < 0.01) h.v.set(0, 0, 0)
    h.spin *= Math.exp(-dt * 2.7)
    car.update(dt, h.v.length(), 0, true)
    const steps = stepCount(dt)
    for (let i = 0; i < steps; i++) suspension(car, PI - car.group.rotation.y, h.v, dt / steps, surface)
    // It stays the way it came to rest. A driver steers back to the lane when driving on.
    const { over, tip, load } = car.body
    if (h.time > 1.55 && h.v.length() < 0.3 && (over || (!tip && load > 0.2)) && Math.abs(car.body.vertical) < 0.3) car.hit = null
  }

  // Something heavy that follows its own line, like the tow truck, has moved to where it is
  // now. Whoever stands there is pushed out of it, with a dent. load: what it carries.
  // held: somebody has no room to give way, so it has to stop. x and z: what that does to the
  // speed of the player's car.
  const beside = [],
    ploughed = { held: null, x: 0, z: 0 }
  // How fast a car goes that nobody sits in here: knocked away, or in the traffic.
  const paceOf = (v) => {
    if (v.hit) return v.hit.v
    const line = fleet.find((q) => q.car === v)
    return carDir(v).multiplyScalar(line ? (line.rolling ?? line.speed ?? 0) : 0)
  }
  function plough(by, vx, vz, load) {
    const done = ploughed
    done.held = null
    done.x = done.z = 0
    // It runs in every picture of the chase, and nearly all cars are far away.
    beside.length = 0
    for (const v of cars)
      if (v !== by && v !== load && Math.abs(v.pos.x - by.pos.x) < 22 && Math.abs(v.pos.z - by.pos.z) < 22) beside.push(v)
    if (!beside.length) return done
    const body = seen(by)
    // meet() lets bodies touch a little, and here the bumper stands out.
    body.long += 0.35
    body.wide += 0.1
    // Nothing pushes a bus, nor the hidden end of a long one.
    const heavy = (v) => v.bus || v.hidden
    for (const v of beside) {
      const place = meet(seen(v), body)
      if (!place || place.deep < 0.005) continue
      const { nx, nz, deep } = place,
        x = v.pos.x + nx * (deep + 0.01),
        z = v.pos.z + nz * (deep + 0.01),
        dir = carDir(v)
      const into = (wall) => wall && wall.x * nx + wall.z * nz < -1e-6
      const next = pushedInto(v, beside, x, z, v.group.rotation.y)
      const shut = heavy(v) || next || circles(v).some((s) => {
        const X = x + dir.x * s,
          Z = z + dir.z * s
        if (!inCentre(X, Z)) return !onMap(X, Z, 0.9) || obstacles.some((o) => !o.down && near(X, Z, o, 0.86) && overlapsHeight(o, v.pos.y))
        return into(streets.contact(X, Z, 0.88, v.pos.y, true)) || into(carWall(X, Z, 0.88, v.pos.y)) || into(postAt(X, Z, 0.88, v.pos.y, true))
      })
      const own = v === mine ? going : paceOf(v),
        closing = (vx - own.x) * nx + (vz - own.z) * nz
      if (closing > 0.2) {
        const at = V(place.x, v.pos.y + 0.6, place.z)
        if (cooldown <= 0 && !v.hidden) harm(v, closing, v === mine ? api.worst : 0.9)
        crash(at, closing)
        crush(v, deepOf(closing) * 0.65, nx, nz, place.x, place.z, 0.8)
        // A car in the way of this one goes along, or the row would never open.
        const push = V(nx, 0, nz).multiplyScalar(closing * 1.05)
        for (const q of next && next !== mine && !heavy(next) ? [v, next] : [v]) {
          if (q === mine) (done.x += push.x), (done.z += push.z)
          else if (!heavy(q)) shove(q, push.clone().add(q === v ? own : paceOf(q)), q.hit?.spin ?? 0)
        }
      }
      if (shut) done.held = v
      else (v.pos.x = x), (v.pos.z = z)
    }
    return done
  }

  // Resolve the nearest contact along the ray, including scenery between the player and an actor.
  function trace(origin, dir, range, own, ignoreBody) {
    let best = inCentre(origin.x, origin.z) ? streets.rayDistance(origin, dir, range) : range,
      victim = null,
      vehicle = null,
      obstacle = null
    const ray = new T.Ray(origin, dir),
      box = new T.Box3(),
      point = V()
    function check(center, w, h, d) {
      box.min.set(center.x - w, center.y - h, center.z - d)
      box.max.set(center.x + w, center.y + h, center.z + d)
      if (!ray.intersectBox(box, point)) return false
      const distance = point.distanceTo(origin)
      if (distance >= best) return false
      best = distance
      return true
    }
    for (const actor of people) {
      if (actor.inactive || actor.body === ignoreBody) continue
      const p = actor.body.pos
      const r = dist(origin, p)
      if (r > range + 1) continue
      const pad = 0.07
      const down = actor.hit && actor.hit.force > 6 && actor.hit.time > 0.32 && actor.hit.time < 2
      if (
        check(p.clone().add(V(0, down ? 0.33 : 0.95, 0)), 0.33 + pad, (down ? 0.32 : 0.94) + pad, 0.33 + pad)
      )
        victim = actor
    }
    for (const v of cars) {
      if (v === own || dist(origin, v.pos) > range + 3) continue
      const a = carDir(v)
      for (const s of probes) {
        if (
          check(
            v.pos
              .clone()
              .addScaledVector(a, s)
              .add(V(0, v.roof * v.obj.scale.y * 0.5, 0)),
            0.97,
            v.roof * v.obj.scale.y * 0.5,
            0.97,
          )
        ) {
          vehicle = v
          victim = null
        }
      }
    }
    for (const o of obstacles) {
      if (o.down || !near(origin.x, origin.z, o, best + 0.1)) continue
      const pad = 0.035
      if (check(V(o.x, (o.y + o.top) / 2, o.z), o.w + pad, (o.top - o.y) / 2 + pad, o.d + pad)) {
        obstacle = o
        vehicle = victim = null
      }
    }
    for (let d = 0.24; d < best; d += 0.29) {
      ray.at(d, point)
      const waterLine = point.y < 0.38 ? waterSurface(point.x, point.z) : null
      if (
        point.y < (waterLine ?? ground(point.x, point.z, point.y) + 0.05) ||
        (winter.value &&
          (treeContact(point.x, point.z, 0.03, point.y) || winterContact(point.x, point.z, 0.03, point.y)))
      ) {
        best = d
        obstacle = vehicle = victim = null
        break
      }
    }
    // The grill remains a surface after the challenge. Only the flare
    // state consumes the hit for scoring.
    const coals = sprayCoals(origin, dir, best)
    if (coals != null) return { point: ray.at(coals, V()), coals: true, hit: true }
    const duck = sprayDuck(origin, dir, best)
    if (duck) return { point: ray.at(duck.t, V()), duck, hit: true }
    const note = sprayNote(origin, dir, best)
    if (note) return { point: ray.at(note.t, V()), note, hit: true }
    return { point: ray.at(best, V()), victim, vehicle, obstacle, hit: best < range }
  }
  function confirm(point, center = false) {
    ;((impacts = 0), (hitTime = 0.14))
    flash.hidden = false
    const screen = center ? V() : point.clone().project(camera)
    flash.style.left = (screen.x + 1) * 50 + '%'
    flash.style.top = (1 - screen.y) * 50 + '%'
  }
  const caster = new T.Raycaster()
  const center = new T.Vector2()
  // Pick what is under the reticle, then check the path from the avatar.
  // A wall between the character and camera target must still stop the spray.
  function sight(p, own, mouse, assist, targets) {
    caster.setFromCamera(mouse || center, camera)
    const ray = caster.ray
    const from = own ? socket(own) : p.clone().add(V(0, 1.42, 0))
    if (targets) {
      let best = Infinity,
        target = null
      for (const m of targets) {
        if (!m.visible) continue
        const diff = m.position.clone().sub(ray.origin)
        const along = diff.dot(ray.direction)
        if (along <= 0) continue
        const gap = ray.distanceToPoint(m.position)
        if (gap > (assist ? Math.max(0.55, along * 0.36) : 0.5)) continue
        const score = assist ? gap / along : along
        if (score < best) {
          best = score
          target = m
        }
      }
      const point = target ? target.position.clone() : ray.at(16, V())
      return { point, target, hit: !!target, dir: point.clone().sub(from).normalize() }
    }
    let pick = trace(ray.origin, ray.direction, 26, own)
    if (assist && !own && khorovats.phase === 'flare' && atGrill(p)) {
      pick = { point: V(brazier.x, brazier.y, brazier.z), coals: true }
    }
    if (assist && !pick.duck && !pick.coals && !pick.note && !pick.victim && !pick.vehicle) {
      let score = 0.145
      for (const actor of people) {
        if (actor.inactive) continue
        const spot = actor.body.pos.clone().add(V(0, 1, 0))
        const diff = spot.clone().sub(from)
        const d = diff.length()
        const offset = ray.distanceToPoint(spot) / (d + 3)
        if (d > 18 || d < 0.3 || diff.dot(ray.direction) < 0.1 || offset >= score) continue
        const clear = trace(from, diff.normalize(), d + 0.2, own)
        if (clear.victim !== actor) continue
        score = offset
        pick = { point: spot }
      }
    }
    const dir = pick.point.clone().sub(from)
    const length = dir.length()
    if (length < 0.05 || dir.dot(ray.direction) < 0) dir.copy(ray.direction)
    dir.normalize()
    const contact = trace(from, dir, Math.min(18, length + 0.24), own)
    contact.dir = dir
    contact.blocked =
      (contact.hit || !!pick.victim || !!pick.vehicle) &&
      !contact.duck &&
      !contact.coals &&
      !contact.note &&
      !contact.vehicle &&
      !contact.victim &&
      from.distanceTo(contact.point) < length - 0.6
    return contact
  }

  // A water jet never enters the car or pedestrian collision solver.
  function spray(result, p, own, tip, precise, snow = false) {
    const { point, victim, vehicle, obstacle, hit, target } = result
    const start = tip
    const distance = start.distanceTo(point)
    const { duration, high } = (snow ? lob : jet)(distance)
    splashSound(snow ? 'throw' : 'jet', 0)
    water[snow ? 'snow' : 'arc'](
      start,
      point,
      0.84,
      duration,
      high,
      0,
      () => {
        if (!hit || p.distanceTo(point) > 35) return false
        splashSound(snow ? 'puff' : 'splash', victim || target ? 0.36 : 0.17)
        onLand?.(point)
        if (result.note) onNote?.(result.note.i)
        if (result.coals) onCoals?.()
        if (result.duck) onDuck?.(result.duck.i)
        if (result.duck || result.coals || result.note || victim || vehicle || obstacle?.parts || target)
          confirm(point, precise)
        if (victim && !victim.hit && !victim.inactive && !victim.chase && !victim.wet && dist(victim.body.pos, point) < 1.5) {
          onSplash(victim, p, !!own)
        }
        if (!victim && !vehicle && !target) return 'still'
      },
      p,
    )
  }

  function returnSplash(body, p) {
    if (!body.canLift || !body.group.visible || dist(body.pos, p) > 8) return
    const hand = body.bones.LowerArm_R.localToWorld(V(0, -0.31, 0.02))
    const reply = p.clone().add(V(0, 1.1, 0))
    const dir = reply.clone().sub(hand).normalize()
    const path = trace(hand, dir, hand.distanceTo(reply), null, body)
    const end = path.hit ? path.point : reply
    const snow = !!winter.value
    water[snow ? 'snow' : 'arc'](hand, end, 0.76, 0.38, 0.68, 0, () => {
      if (dist(end, p) < 1.24 && Math.abs(end.y - p.y) < 2.1) splashSound(snow ? 'puff' : 'splash', 0.47)
    })
  }

  // postAt() tells how deep a circle is in a trunk. slideAlong() wants what is left of it.
  function trunkAt(x, z, y) {
    const post = postAt(x, z, radius, y, true)
    if (!post) return null
    const deep = Math.hypot(post.x, post.z),
      k = Math.max(0.001, radius - deep) / deep
    return { x: post.x * k, z: post.z * k }
  }
  // The other cars that the own one is in, at this place and turned like this. As if each
  // were a wall, see slideAlong().
  function bodies(car, beside, x, z, d) {
    if (!beside.length) return []
    const own = seen(car, x, z, Math.atan2(d.x, d.z))
    return beside.map((v) => {
      const hit = meet(own, seen(v)),
        far = hit && Math.max(0.001, radius - hit.deep)
      return hit && { x: hit.nx * far, z: hit.nz * far }
    })
  }
  function along(car, velocity, dir, before, h, free, beside) {
    const p = car.pos,
      pitch = Math.sin(car.group.rotation.x)
    const next = slideAlong(p, velocity, dir, before, h, circles(car), radius, (x, z, s, d) => [
      streets.contact(x, z, radius, p.y - pitch * s, true),
      trunkAt(x, z, p.y - pitch * s),
      !free && carWall(x, z, radius, p.y - pitch * s, p.x + before.x * s, p.z + before.z * s),
      ...(s ? [] : bodies(car, beside, x, z, d)),
    ])
    if (!next || circles(car).some((s) => !onMap(next.x + dir.x * s, next.z + dir.z * s, radius))) return false
    p.x = next.x
    p.z = next.z
    return true
  }
  // A car that came down from a jump among steps or posts would be held from all sides.
  // It is free until it is off them.
  function landedAmong(car, before, pitch) {
    const b = car.body,
      p = car.pos
    const some = (test) => circles(car).some((s) => test(p.x + before.x * s, p.z + before.z * s, radius, p.y - pitch * s))
    if (b.hang > 0.2) b.jumped = true
    if (b.hang) return false
    if (b.jumped) b.among = some(carWall.standsIn)
    else if (b.among) b.among = some(carWall)
    b.jumped = false
    return b.among
  }
  // Metres ahead of the middle of a car and to its left, for a point in the world.
  const local = (v, x, z) => {
    const a = v.group.rotation.y, X = x - v.pos.x, Z = z - v.pos.z
    return [X * Math.sin(a) + Z * Math.cos(a), X * Math.cos(a) - Z * Math.sin(a)]
  }
  // The car as somebody who was just hit by it feels it.
  function bumper(v, velocity) {
    const half = (v.long ?? 4.6) / 2, wide = (v.wide ?? 1.8) / 2
    return (q, r) => {
      if (Math.abs(q.x - v.pos.x) > half + 1 || Math.abs(q.z - v.pos.z) > half + 1) return null
      const [ahead, side] = local(v, q.x, q.z)
      const nose = half - v.body.crushed[0] + r - ahead, tail = half - v.body.crushed[1] + r + ahead, flank = wide + r - Math.abs(side)
      if (nose <= 0 || tail <= 0 || flank <= 0) return null
      const up = carDeck(v, q.x, q.z, r) + r - q.y
      if (!(up > 0)) return null
      const a = v.group.rotation.y, sin = Math.sin(a), cos = Math.cos(a), left = side < 0 ? -1 : 1
      const least = Math.min(nose, tail, flank)
      const [x, z] = least === flank ? [cos * left * flank, -sin * left * flank]
        : least === nose ? [sin * nose, cos * nose] : [-sin * tail, -cos * tail]
      return { x, z, up, vx: velocity.x, vz: velocity.z, sx: cos * left, sz: -sin * left }
    }
  }
  // People move between drive calls. A hit changes velocity but leaves
  // their position in place until the next crowd update. Preserve actor
  // order and refresh even mid-step if a slide leaves the covered square.
  const candidates = []
  const reach = 1.25, margin = 4
  let centreX, centreZ
  function peopleAt(x, z) {
    if (Math.abs(x - centreX) <= margin && Math.abs(z - centreZ) <= margin) return candidates
    centreX = x
    centreZ = z
    candidates.length = 0
    for (const actor of people) {
      if (actor.inactive) continue
      const p = actor.body.pos
      if (Math.abs(p.x - x) <= margin + reach && Math.abs(p.z - z) <= margin + reach) candidates.push(actor)
    }
    return candidates
  }

  // Whoever stands in front of a car at this place falls. s: which end of the car it is.
  function knockDown(car, s, X, Y, Z, motion, force, velocity) {
    if (force < 0.38) return
    const at = V(X, Y + 0.59, Z)
    for (const actor of peopleAt(X, Z)) {
      if (actor.inactive) continue
      const q = actor.body.pos
      if (
        actor.hit?.time < 0.88 ||
        q.y - Y > 1.56 ||
        Y - q.y > 1.48 ||
        distanceUpTo(at, q, reach) > reach
      )
        continue
      impacts++
      knockPerson(actor, shoved(X, Z, q, motion), force, bumper(car, velocity))
      impact()
      // A person weighs something: the nose dips, the car slows down and pulls to that side.
      // A light car feels it more.
      const lost = weight(force) * clamp(1680 / car.mass, 0.4, 1.35), b = car.body, way = carDir(car)
      const aside = clamp((q.x - X) * -way.z + (q.z - Z) * way.x, -0.9, 0.9)
      velocity.multiplyScalar(1 - lost / Math.max(force, 0.1))
      b.pitchRate += Math.sign(s || 1) * clamp(lost * 0.4, 0, 0.7)
      b.rollRate += aside * lost * 0.3
      b.yawRate += aside * lost * 0.12
      shake = Math.max(shake, clamp(0.03 + lost * 0.035, 0, 0.1))
      if (force > 5) actionSound('crash', clamp(force / 60, 0.1, 0.32))
    }
  }

  // How deep a hit at this speed goes into the metal, in metres.
  const deepOf = (closing) => clamp((closing - 3) * 0.031, 0, 0.5)
  // The metal keeps what it took. (nx, nz) points out of the thing into the car, a is where
  // the car points, as the rotation of its picture.
  function crush(v, deep, nx, nz, x, z, wide = 0, a = v.group.rotation.y) {
    if (deep < 0.015) return
    const c = Math.cos(a), s = Math.sin(a), dx = x - v.pos.x, dz = z - v.pos.z
    const X = -(nx * c - nz * s), Z = -(nx * s + nz * c)
    const lost = dent(v, { x: X, z: Z, deep, wide, at: (dx * c - dz * s) * Z - (dx * s + dz * c) * X })
    // A shorter nose meets the next wall later.
    const end = Z > 0.7 ? 0 : Z < -0.7 ? 1 : -1, { crushed } = v.body
    if (lost && end >= 0) crushed[end] = Math.min(0.5, crushed[end] + lost)
  }

  // Everything the car runs into in this moment pushes back where it touches. That is what
  // turns the nose along a wall, and swings a car around that is hit at a corner.
  function push(car, velocity, { x, z, dir, before }, walls, beside) {
    const b = car.body,
      own = { light: 1 / car.mass, x: velocity.x, z: velocity.z, w: b.yawRate, rx: 0, rz: 0 }
    let touched = walls.length > 0,
      hard = 0
    const hit = (closing, at, front) => {
      if (closing > hard) hard = closing
      // The same blow goes on for a few steps and counts once.
      if (cooldown <= 0) harm(car, closing, api.worst)
      if (closing > 0.6) b.pitchRate += clamp(closing * 0.032, 0, 0.65) * front
      crash(at, closing)
    }
    for (const v of beside) {
      const place = meet(seen(car, x, z, Math.atan2(dir.x, dir.z)), seen(v))
      if (!place) continue
      const { nx, nz } = place,
        entry = fleet.find((q) => q.car === v)
      const going = v.hit?.v ?? (entry ? carDir(v).multiplyScalar(entry.rolling ?? entry.speed) : V())
      const other = { light: 1 / v.mass, x: going.x, z: going.z, w: -(v.hit?.spin ?? 0), rx: place.x - v.pos.x, rz: place.z - v.pos.z }
      own.rx = place.x - x
      own.rz = place.z - z
      const closing = strike(own, other, nx, nz)
      const was = meet(seen(car, car.pos.x, car.pos.z, Math.atan2(before.x, before.z)), seen(v))
      if (!closing && !(was ? place.deep > was.deep + 0.0005 : place.deep > 0.0005)) continue
      touched = true
      if (!closing) continue
      // A bus hardly notices.
      if (!v.bus) shove(v, V(other.x, 0, other.z), -other.w)
      // The two share the damage.
      const deep = deepOf(closing) * 0.65
      crush(car, deep, nx, nz, place.x, place.z, 0.8, PI - Math.atan2(dir.x, -dir.z))
      crush(v, deep, -nx, -nz, place.x, place.z, 0.8)
      // Whoever was hit can still drive away.
      if (cooldown <= 0 && !v.hidden) harm(v, closing, 0.9)
      hit(closing, V(place.x, car.pos.y + 0.59, place.z), Math.sign(own.rx * dir.x + own.rz * dir.z))
    }
    // Twice, because the push at one end can press the other end against the wall.
    for (let round = 0; round < 2; round++)
      for (const { s, normal: n, y, post } of walls) {
        own.rx = dir.x * s - n.x * radius
        own.rz = dir.z * s - n.z * radius
        const closing = strike(own, { light: 0, x: 0, z: 0, w: 0, rx: 0, rz: 0 }, n.x, n.z, 0.45, post ? recoil : undefined)
        if (post) stallOn(b, closing)
        // A trunk or a post leaves a narrow dent.
        crush(car, deepOf(closing), n.x, n.z, x + dir.x * s - n.x * radius, z + dir.z * s - n.z * radius, post ? 0.45 : 0, PI - Math.atan2(dir.x, -dir.z))
        if (closing) hit(closing, V(x + dir.x * s - n.x * 0.8, y + 0.59, z + dir.z * s - n.z * 0.8), Math.sign(s))
      }
    if (!touched) return false
    // Pushed at the wheels, the roof goes on. A tall car trips over a kerb.
    b.rollRate -= clamp(((own.x - velocity.x) * -dir.z + (own.z - velocity.z) * dir.x) * (0.7 / (car.ride?.tip ?? 28)), -0.5, 0.5)
    velocity.x = own.x
    velocity.z = own.z
    b.yawRate = clampTo(own.w, 3.4)
    skidOn(b, hard)
    return true
  }

  function drive(car, dt, velocity, yaw, steer, throttle, boost, drift) {
    const p = car.pos,
      b = car.body
    mine = car
    centreX = Infinity
    const steps = stepCount(dt),
      h = dt / steps
    let landing = 0,
      flight = 0
    engineTime += dt
    throttle = pedal(car, throttle, velocity.x * Math.sin(yaw) - velocity.z * Math.cos(yaw), engineTime)
    for (let n = 0; n < steps; n++) {
      const before = forward(yaw)
      const a = propel(b, velocity, yaw, steer, throttle, boost, drift, h, car.name === 'electric GT', car.ride)
      const dir = forward(a)
      const x = p.x + velocity.x * h,
        z = p.z + velocity.z * h
      const motion = velocity.clone().normalize(),
        force = velocity.length()
      const pitch = Math.sin(car.group.rotation.x)
      const free = landedAmong(car, before, pitch)
      const walls = []
      for (const s of circles(car)) {
        const X = x + dir.x * s,
          Z = z + dir.z * s
        const Y = p.y - pitch * s
        const ox = p.x + before.x * s,
          oz = p.z + before.z * s
        // First what gives way, then what stops the car. The other way round it would hit an
        // invisible wall where the lamp is already falling.
        if (inCentre(X, Z)) breakThrough(car, X, Y, Z, s, dir, velocity)
        let normal = null,
          post = false
        if (!onMap(X, Z, radius)) {
          normal = V(
            !onMap(X, oz, radius) ? Math.sign(ox - X) : 0,
            0,
            !onMap(ox, Z, radius) ? Math.sign(oz - Z) : 0,
          ).normalize()
          if (!normal.lengthSq()) normal = motion.clone().negate()
        }
        if (inCentre(X, Z)) {
          const into = (wall) => wall && wall.x * (X - ox) + wall.z * (Z - oz) < 0 && V(wall.x, 0, wall.z).normalize()
          // Trees and lamp posts are as hard as walls.
          normal =
            into(streets.contact(X, Z, radius, Y, true)) ||
            into(!free && carWall(X, Z, radius, Y, ox, oz)) ||
            normal
          if (!normal) post = !!(normal = into(postAt(X, Z, radius, Y, true)))
        } else
          for (const o of obstacles) {
            if (o.down || !near(X, Z, o, radius) || !overlapsHeight(o, Y)) continue
            if (o.ledge && (Z >= oz || Y >= o.top - 0.45)) continue
            if (o.rail && Y > ground(o.x, Z) + 0.99) continue
            const dx = X - clamp(X, o.x - o.w, o.x + o.w),
              dz = Z - clamp(Z, o.z - o.d, o.z + o.d)
            const d = Math.hypot(dx, dz)
            if (d >= radius) continue
            if (o.parts && force > 0.38) {
              knockProp(o, motion, force)
              crash(V(o.x, o.y + 0.43, o.z), Math.max(force * 0.56, 2))
            } else if (dx * (X - ox) + dz * (Z - oz) < -1e-8) {
              normal = V(dx, 0, dz).normalize()
              break
            }
          }
        if (normal) walls.push({ s, normal, y: Y, post })
        else knockDown(car, s, X, Y, Z, motion, force, velocity)
      }
      const beside = cars.filter((v) => v !== car && Math.abs(v.pos.x - x) < 14 && Math.abs(v.pos.z - z) < 14 && Math.abs(v.pos.y - p.y) < 1.65 && Math.hypot(v.pos.x - x, v.pos.z - z) < ((v.long ?? 4.6) + (car.long ?? 4.6)) / 2 + 1)
      const touched = push(car, velocity, { x, z, dir, before }, walls, beside)
      if (touched) {
        // The knock has changed how it moves and turns, so it goes there instead. It turns
        // along a wall, and only where there is no room at all it stands.
        const turned = yaw + b.yawRate * h,
          nose = forward(turned)
        if (along(car, velocity, nose, before, h, free, beside)) {
          yaw = turned
          for (const { s } of walls) knockDown(car, s, p.x + nose.x * s, p.y - pitch * s, p.z + nose.z * s, motion, force, velocity)
        } else b.yawRate *= 0.4
      } else {
        p.x = x
        p.z = z
        yaw = a
      }
      const airborne = b.hang
      const hit = suspension(car, yaw, velocity, h, surface)
      rescue(b, steer, velocity.length(), h)
      if (b.fell) {
        b.fell = false
        harm(car, 9, api.worst)
      }
      if (b.tip && !b.load) {
        // Metal on asphalt.
        const v = velocity.length()
        velocity.multiplyScalar(Math.max(0, v - 6 * h) / (v || 1))
        b.yawRate *= Math.exp(-1.3 * h)
      }
      if (hit > 2.45 && hit > landing) {
        landing = hit
        flight = Math.max(flight, airborne)
        crash(p.clone().add(V(0, 0.14, 0)), hit * 1.16)
        velocity.multiplyScalar(1 - clamp((hit - 2.45) * 0.015, 0, 0.36))
      }
    }
    going.copy(velocity)
    return { speed: velocity.x * Math.sin(yaw) - velocity.z * Math.cos(yaw), yaw, landing, flight }
  }
  // What has fallen moves on, and cars push it. The own one comes first, it counts most.
  const around = []
  function fallen(dt, p) {
    around.length = 0
    if (moving.length || lying.length) {
      if (mine) around.push([mine, going.x, going.z])
      for (const v of cars) {
        if (v === mine || Math.abs(v.pos.x - p.x) > 130 || Math.abs(v.pos.z - p.z) > 130) continue
        const line = v.hit ? null : fleet.find((q) => q.car === v),
          speed = line ? (line.rolling ?? line.speed ?? 0) : 0
        if (v.hit) around.push([v, v.hit.v.x, v.hit.v.z])
        else if (speed > 0.5) around.push([v, Math.sin(v.group.rotation.y) * speed, Math.cos(v.group.rotation.y) * speed])
        // Something may come down on a car that stands there.
        else if (moving.some(({ q: { down: { body: b } } }) => Math.abs(b.x - v.pos.x) < 14 && Math.abs(b.z - v.pos.z) < 14)) around.push([v, 0, 0])
      }
    }
    updateBroken(dt, p, around, unseen)
  }
  // Is a place out of the picture, with room to spare? Whoever looks down from above sees all.
  function unseen(x, z) {
    const e = camera.matrixWorld.elements,
      flatly = Math.hypot(e[8], e[10])
    if (flatly < 0.35) return false
    const u = x - e[12],
      v = z - e[14]
    return -(u * e[8] + v * e[10]) < 0.25 * flatly * Math.hypot(u, v)
  }
  function update(dt, p) {
    if (mine?.pos !== p) mine = null
    fallen(dt, p)
    cooldown -= dt
    shake = damp(shake, 0, 7, dt)
    swing = shake < 0.002 ? 0 : swing + dt
    if (hitTime > 0 && (hitTime -= dt) <= 0) flash.hidden = true
    water.tick(dt)
    for (const actor of people) {
      if (actor.hit) react(actor, dt, slide, ground)
      if (actor.dodge) stepAside(actor, dt)
      if (actor.wet) actor.wet = Math.max(0, actor.wet - dt)
    }
    for (const v of cars) {
      if (v.hit) coast(v, dt)
      if (v.harm > smokes && dist(v.pos, p) < 110) smoke.from(v, dt, 1 - 0.8 * evening.value)
      // Traffic comes back repaired, once it is out of sight.
      if (v.harm && !garage.includes(v) && dist(v.pos, p) > 120) mend(v)
    }
    topple(dt, p)
    tickSparks(dt)
    smoke.tick(dt, globalThis.innerHeight)
    bits.tick(dt)
  }
  // The camera swings a few times and comes to rest. Who asked the system for less motion
  // sees hardly any of it.
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  function jolt() {
    if (shake < 0.002) return
    const far = shake * (calm.matches ? 0.12 : 1)
    camera.position.x += far * Math.sin(swing * 47)
    camera.position.y += far * 0.7 * Math.sin(swing * 61 + 0.6)
    camera.updateMatrixWorld()
  }
  const leaf = new T.BoxGeometry(0.12, 0.023, 0.077)
  const grass = flat(0x8ba541),
    dirt = flat(0x8e6c43)
  const tracks = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    flat(0x261d19, { transparent: true, opacity: 0.29, depthWrite: false }),
    240,
  )
  const mark = new T.Object3D()
  tracks.frustumCulled = false
  tracks.count = 0
  let slot = 0,
    dustTime = 0
  scene.add(tracks)
  function tyres(car, velocity, drift, dt) {
    const speed = velocity.length(), slide = drift ? 1 : car.body.slide || 0
    const p = car.pos
    if ((!inCentre(p.x, p.z) && p.z < 1.8) || onSteps(p.x, p.z) || car.body.load < 0.05 || Math.abs(speed) < 3)
      return
    dustTime -= dt
    const dir = carDir(car)
    for (const side of [-1, 1]) {
      const x = p.x - dir.x * 1.41 + dir.z * 0.78 * side,
        z = p.z - dir.z * 1.41 - dir.x * 0.78 * side
      if (lawn(x, z)) {
        if (dustTime > 0) continue
        const v = V(Math.random() - 0.5, 1.9 + Math.random(), Math.random() - 0.5).addScaledVector(
          dir,
          -speed * 0.16,
        )
        const bit = effect(leaf, Math.random() > 0.42 ? grass : dirt, V(x, 0.17, z), 0.34, v)
        bit.rotation.set(Math.random(), Math.random() * 3, Math.random())
      } else if (slide > 0.2) {
        mark.position.set(x, 0.021, z)
        // Along the way the tyre went, not the way the car points.
        mark.rotation.set(-PI / 2, Math.atan2(velocity.x, velocity.z), 0, 'YXZ')
        mark.scale.set(0.09 + 0.072 * slide, Math.abs(speed) * dt + 0.08, 1)
        mark.updateMatrix()
        tracks.setMatrixAt(slot, mark.matrix)
        slot = (slot + 1) % tracks.instanceMatrix.count
        tracks.count = Math.min(tracks.count + 1, tracks.instanceMatrix.count)
        tracks.instanceMatrix.needsUpdate = true
      }
    }
    if (dustTime <= 0) dustTime = 0.055
  }
  Object.assign(api, {
    cars,
    drive,
    mend,
    // Somebody comes along quickly on a scooter.
    comingThrough: (p, heading) => makeWay(p, { x: Math.sin(heading), z: Math.cos(heading) }, 0, 5, 1.1),
    // The car that has driven into somebody at this place, or nothing.
    ranInto: (p) => cars.find((v) => Math.abs(v.pos.x - p.x) < 4 && Math.abs(v.pos.z - p.z) < 4 && Math.abs(v.pos.y - p.y) < 1.5 && carDeck(v, p.x, p.z, 0.22) > p.y + 0.3),
    shove,
    plough,
    sight,
    swivel,
    spray,
    returnSplash,
    update,
    jolt,
    tyres,
  })
  Object.defineProperty(api, 'impacts', { get: () => impacts })
  return api
}
