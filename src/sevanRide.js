// The way there, half a minute: over the last rise of the road, where the lake comes up
// between the hills, along its shore, off onto the white track, and down to the ice. First
// you look out beside the driver, then the car is seen from outside. E skips it.
import * as T from 'three'
import { crewCar } from './sevanCar.js'
import { drawMark, dressGuide } from './sevanBrand.js'
import { outingPeople } from './outingPeople.js'
import { pile, place, surface } from './sevanShapes.js'

const { PI, sin, cos, min, max, exp, atan2, hypot, abs, sign, random } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
const ease = (t) => t * t * (3 - 2 * t)
const damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt))

// What the driver tells, and when. All of it is in the facts of the group.
const lines = [
  [1.2, ['Գրեթե հասանք։ Երևանից յոթանասուն կիլոմետր է։', 'Almost there. It is seventy kilometres from Yerevan.'], 4.4],
  [7, ['Ահա և Սևանը՝ 1900 մետր բարձրության վրա։', 'And there is Sevan, 1,900 metres up.'], 4.2],
  [13, ['Սեզոնը կարճ է՝ ամիսուկես, երկու ամիս։', 'The season is short: a month and a half, two at most.'], 4.2],
  [19.4, ['Տեղն ամեն անգամ սառույցն է որոշում։', 'It is the ice that chooses the place, every time.'], 4.2],
  [26, ['Այսօր թափանցիկ է և ամուր։ Մենք ստուգել ենք։', 'Today it is clear and strong. We have checked.'], 4.4],
]

// What one sees of the car from inside: the board, the wheel, the posts, the edge of the roof.
function cabin(wheelAt) {
  const b = pile(), dark = 0x232529, soft = 0x2d3034
  // The body of the car is closed at the height of the doors: from there on up it is dark.
  b.box(1.66, 0.02, 2.9, 0, 1.185, -0.62, 0x191b1e, { r: 0 })
  b.box(1.52, 0.13, 0.5, 0, 1.215, 0.72, dark, { r: 0.05, rough: 0.95 })
  b.box(0.46, 0.09, 0.24, 0.38, 1.28, 0.66, dark, { r: 0.04 })
  b.box(0.26, 0.11, 0.03, 0, 1.29, 0.6, 0x0d1013, { rough: 0.25, rx: -0.2 })
  b.box(0.42, 0.012, 0.012, -0.4, 1.2, 0.468, 0x5b5e62)
  for (const s of [-1, 1]) {
    b.rod([s * 0.76, 1.12, 1.03], [s * 0.62, 1.72, 0.4], 0.034, dark)
    b.rod([s * 0.62, 1.72, 0.42], [s * 0.62, 1.74, -1.1], 0.05, dark)
    b.rod([s * 0.83, 1.15, 1.0], [s * 0.85, 1.15, -1.0], 0.05, dark)
  }
  b.rod([-0.64, 1.715, 0.42], [0.64, 1.715, 0.42], 0.045, dark)
  b.box(0.22, 0.07, 0.02, 0, 1.6, 0.42, 0x101215)
  // The two seats.
  for (const x of [-0.38, 0.38]) {
    b.box(0.44, 0.5, 0.12, x, 1.22, -0.2, soft, { r: 0.05 })
    b.box(0.26, 0.15, 0.09, x, 1.53, -0.22, soft, { r: 0.04 })
  }
  const group = new T.Group(), body = new T.Mesh(b.done(), surface()), wheel = new T.Group(), w = pile()
  w.add(new T.TorusGeometry(0.185, 0.015, 8, 30), 0x17181b, 0.6)
  w.box(0.34, 0.035, 0.02, 0, 0, 0, 0x202226)
  w.box(0.035, 0.18, 0.02, 0, -0.09, 0, 0x202226)
  wheel.add(new T.Mesh(w.done(), body.material))
  wheel.position.set(wheelAt[0], 1.27, 0.5)
  wheel.rotation.set(-0.5, 0, 0)
  // The mark of the group swings under the mirror.
  const tag = document.createElement('canvas')
  tag.width = tag.height = 96
  const g = tag.getContext('2d')
  g.fillStyle = '#137579'
  g.beginPath()
  for (let k = 0; k < 8; k++) g.lineTo(48 + 47 * sin((k * PI) / 4), 48 - 47 * cos((k * PI) / 4))
  g.fill()
  drawMark(g, 48, 48, 35, '#ffffff')
  const map = new T.CanvasTexture(tag)
  map.colorSpace = T.SRGBColorSpace
  const charm = new T.Group(), sign2 = new T.Mesh(new T.PlaneGeometry(0.062, 0.062), new T.MeshBasicMaterial({ map, transparent: true, side: T.DoubleSide }))
  sign2.position.y = -0.1
  charm.position.set(0, 1.57, 0.44)
  charm.add(sign2, new T.Mesh(new T.CylinderGeometry(0.0012, 0.0012, 0.075, 4).translate(0, -0.035, 0), sign2.material.clone()))
  charm.children[1].material.map = null
  group.add(body, wheel, charm)
  return { group, wheel, charm }
}

export function sevanRide({ stage, world, scene, sounds, hud, spray, phone }) {
  const { road } = world, { p, player } = stage, car = crewCar({ phone }), room = cabin(car.inside.wheel), camera0 = new T.Vector3()
  scene.add(car.group)
  car.group.add(room.group)
  car.group.rotation.order = 'YXZ'
  world.mirrored(car.group)
  const panes = []
  car.group.traverse((o) => o.isMesh && o.material.transparent && o.material.opacity > 0.4 && o.material.opacity < 0.8 && panes.push(o))
  // The driver, in the teal pullover of the guides.
  const [dx, dy, dz] = car.inside.driver, crowd = outingPeople(car.group, null)
  const driver = crowd.add({ style: 3, face: 4, serial: 3, x: dx, y: dy - 0.2, z: dz, yaw: PI, pose: 'sit', seat: 0.03, solid: false, greets: false, dress: (body) => dressGuide(body) })
  driver.posed = ({ body: { bones } }, dt, t) => {
    for (const s of ['L', 'R']) {
      const f = s === 'L' ? 1 : -1
      bones['UpperArm_' + s].rotation.set(-0.98, 0, 0.02 * f)
      bones['LowerArm_' + s].rotation.set(-0.72, 0, -0.16 * f)
    }
    // Now and then a look over to you.
    bones.Head.rotation.y -= 0.5 * max(0, sin(t * 0.7) - 0.75) * 4
  }
  const beside = { x: dx, y: dy, z: dz }

  // The four pictures. from, to: metres along the road; pace: how the metres are dealt out.
  const { turnoff, length } = road, a = {}, b = {}
  const shots = [
    { long: 10, from: turnoff - 1050, to: turnoff - 830, inside: true },
    { long: 7.5, from: turnoff - 345, to: turnoff - 205, view: along },
    { long: 6.5, from: turnoff - 38, to: turnoff + 27, pace: (u) => u * (1.32 - 0.32 * u), view: turning },
    { long: 7.5, from: length - 92, to: length, pace: (u) => 1 - (1 - u) ** 1.7, view: coming },
  ]
  let i = 0, t = 0, all = 0, told = 0, s = shots[0].from, speed = 20, bump = 0, over = false, glance = 0
  const off = { yaw: 0, pitch: 0, rest: 9 }
  function drive(at, dt) {
    const ds = at - s
    s = at
    road.at(max(0, s - 1.35), a)
    road.at(min(length, s + 1.35), b)
    const yaw = atan2(b.x - a.x, -(b.z - a.z)), flat = hypot(b.x - a.x, b.z - a.z) || 1, { group } = car
    const rough = s > turnoff + 6 ? 1 : 0
    bump = damp(bump, rough * (random() - 0.5) * 0.05 * clamp(speed / 6), 14, dt)
    group.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + abs(bump) * 0.4, (a.z + b.z) / 2)
    group.rotation.set(-atan2(b.y - a.y, flat) + bump * 0.3, PI - yaw, bump * 0.6)
    if (dt > 0 && ds >= 0 && ds < 5) speed = ds / dt
    const ahead = road.at(min(length, s + 4), {}), bend = atan2(sin(ahead.yaw - yaw), cos(ahead.yaw - yaw))
    for (const w of car.wheels) {
      w.rotation.x += ds / 0.385
      if (w.userData.steer) w.userData.steer.rotation.y = damp(w.userData.steer.rotation.y, clamp(-bend * 0.9, -0.5, 0.5), 8, dt)
    }
    room.wheel.rotation.z = damp(room.wheel.rotation.z, clamp(bend * 5, -2, 2), 5, dt)
    room.charm.rotation.z = 0.12 * sin(all * 3.1) * clamp(speed / 20)
    p.set(group.position.x, group.position.y, group.position.z)
    if (rough && speed > 1.5 && spray && random() < dt * 30) {
      const side = random() < 0.5 ? 0.75 : -0.75, x = group.position.x - sin(yaw) * 1.5 + cos(yaw) * side, z = group.position.z + cos(yaw) * 1.5 + sin(yaw) * side
      spray.puff(x, z, -sin(yaw), cos(yaw), 1, { v: 1.5, up: 0.9, wide: 0.5, size: 0.26, life: 1, a: 0.3 })
    }
    return yaw
  }
  let yaw = 0
  const look = (camera, x, y, z) => {
    camera.lookAt(camera0.set(x, y, z))
    camera.updateMatrixWorld()
  }
  // Beside the car, and then up like a bird, until the whole lake lies behind the hills.
  function along(camera, u) {
    const { x, y, z } = car.group.position, k = ease(clamp(u * 1.15 - 0.12)), back = -8 - 10 * k, side = 9 + 7 * k, high = 1.8 + 15 * k
    // To the right of the way: there the land lies, to the left the water.
    const cx = x + sin(yaw) * back + cos(yaw) * side, cz = z - cos(yaw) * back + sin(yaw) * side
    camera.position.set(cx, max(world.ground(cx, cz) + 1.2, y + high), cz)
    look(camera, x + sin(yaw) * (2.5 + 8 * k) + cos(yaw) * -10 * k, y + 1.3, z - cos(yaw) * (2.5 + 8 * k) - sin(yaw) * 10 * k)
    camera.fov = 46 + 4 * k
  }
  // From the corner where the white track begins.
  function turning(camera, u) {
    const q = road.at(turnoff + 30, {}), cx = q.x + 7, cz = q.z + 7, { x, y, z } = car.group.position
    camera.position.set(cx, world.ground(cx, cz) + 1.5 + 0.5 * u, cz)
    look(camera, x, y + 0.9, z)
    camera.fov = 44 - 6 * u
  }
  // Low over the ice: the car comes down to the shore.
  function coming(camera, u) {
    const q = road.at(length, {}), cx = q.x + 15 - 3 * ease(u), cz = q.z + 15.5 - 3 * ease(u), { x, y, z } = car.group.position
    camera.position.set(cx, 0.75 + 0.5 * u, cz)
    look(camera, x, y + 1.1, z)
    camera.fov = 40
  }
  function within(camera, u, dt) {
    const { group } = car, head = 0.012 * sin(all * 2.3) * clamp(speed / 15)
    camera0.set(car.inside.guest[0], 1.43 + head, 0.0).applyMatrix4(group.matrixWorld)
    camera.position.copy(camera0)
    off.rest += dt
    if (off.rest > 2) off.yaw *= exp(-dt * 0.8)
    // When the lake comes up one looks over to it.
    glance = damp(glance, u > 0.5 ? -0.42 : -0.16, 0.9, dt)
    // A phone held upright sees more of the sky and less of the dashboard.
    const upright = camera.aspect < 1 ? 1 : 0
    camera.rotation.set(-0.045 + 0.13 * upright + off.pitch, -(yaw + glance + off.yaw), 0, 'YXZ')
    camera.fov = 62 + 14 * upright - 16 * ease(clamp((u - 0.5) / 0.4))
  }
  return {
    get over() {
      return over
    },
    begin() {
      if (world.camp?.car) world.camp.car.group.visible = false
      player.group.visible = false
      drive(shots[0].from, 0.016)
    },
    turn(x, y) {
      off.yaw = clamp(off.yaw + x, -1.2, 1.2)
      off.pitch = clamp(off.pitch + y, -0.4, 0.3)
      off.rest = 0
    },
    skip() {
      if (all > 0.8) over = true
    },
    update(dt) {
      if (over) return
      all += dt
      t += dt
      let shot = shots[i]
      if (t >= shot.long) {
        if (i === shots.length - 1) {
          // It stands. The boot opens for a moment before the picture goes.
          speed = 0
          if (t > shot.long + 1.6) over = true
        } else {
          t -= shot.long
          shot = shots[++i]
          s = shot.from
        }
      }
      const u = clamp(t / shot.long)
      yaw = drive(shot.from + (shot.to - shot.from) * (shot.pace?.(u) ?? u), dt)
      room.group.visible = !!shot.inside
      for (const o of panes) o.visible = !shot.inside
      crowd.update(dt, all, beside)
      if (told < lines.length && all > lines[told][0]) {
        hud.ride(lines[told][1], lines[told][2])
        told++
      }
      sounds.drive(speed, s > turnoff + 6 ? 1 : 0.12)
    },
    view(camera, dt) {
      car.group.updateMatrixWorld()
      const shot = shots[i], u = clamp(t / shot.long)
      camera.near = shot.inside ? 0.06 : 0.12
      shot.inside ? within(camera, u, dt) : shot.view(camera, u, dt)
      return true
    },
    end() {
      hud.ride(null)
      sounds.drive(0, 0)
      crowd.clear()
      if (world.camp?.car) world.camp.car.group.visible = true
      player.group.visible = true
      car.group.removeFromParent()
      car.dispose()
    },
  }
}
