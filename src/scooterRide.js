import * as T from 'three'
import { scene } from './engine.js'
import { ground } from './terrain.js'
import { borrow, closest } from './breaking.js'
import { oneShape } from './streetFurnitureShapes.js'
import { delta } from './actors.js'
import { crashes, rolling } from './scooterPlan.js'
import { ragdoll } from './ragdoll.js'
import { impact, scooterHum } from './sound.js'

// The electric scooters on the pavements, to ride. Whoever takes one stands on a copy of
// it, and the one at the kerb is gone until nobody is near. Where he gets off it stays.
// free(x, z): is there room for him to slide to? warn(p, heading): people ahead step aside.
export function scooterRide(player, { free = () => true, warn = () => {} } = {}) {
  const near = 1.35
  const state = rolling()
  let mesh, active = false, steered = false, lean = 0, wait = 0, braking = 0
  let fall = null, loose = null
  // He has joints like the people in the streets, so he can fall like them.
  const body = { group: player.group, root: player.bones[0].parent, bones: player.named }
  const last = { x: 0, z: 0 }
  function show(tint) {
    if (!mesh) {
      mesh = new T.Mesh(oneShape('scooter'), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.15 }))
      mesh.name = 'Scooter'
      mesh.castShadow = mesh.receiveShadow = true
      mesh.rotation.order = 'YXZ'
      scene.add(mesh)
    }
    mesh.material.color.setHex(tint ?? 0xffffff)
    mesh.visible = true
  }
  const mine = (p) => mesh?.visible && Math.hypot(mesh.position.x - p.x, mesh.position.z - p.z) < near && Math.abs(mesh.position.y - p.y) < 1
  const own = {
    get active() {
      return active
    },
    // On the ground after a crash. Nothing else can be done until he is up again.
    get falling() {
      return !!fall
    },
    get speed() {
      return active ? state.speed : 0
    },
    ready: (p) => !active && !fall && (mine(p) || !!closest('scooter', p.x, p.z, near, p.y)),
    take(p) {
      if (!mine(p)) {
        const found = closest('scooter', p.x, p.z, near, p.y)
        if (!found) return false
        borrow(found)
        show(found.q.tint)
      }
      active = steered = true
      loose = null
      lean = 0
      state.speed = 0
      state.heading = player.group.rotation.y
      last.x = p.x
      last.z = p.z
      return true
    },
    leave() {
      if (!active) return
      active = false
      state.speed = 0
      mesh.rotation.x = 0.07 // on its stand
      scooterHum(0, 0)
    },
    // Thrown off, with this speed over the ground. Never far: nobody wants to see that.
    crash(x, z) {
      if (!active) return
      const hard = Math.min(7.5, 2.6 + Math.hypot(x, z) * 0.45), l = Math.hypot(x, z) || 1
      own.leave()
      player.group.rotation.z = 0
      fall = { velocity: new T.Vector3((x / l) * hard, 0, (z / l) * hard), doll: null, down: false }
      loose = { x: x * 0.35, z: z * 0.35, spin: (Math.random() - 0.5) * 7, side: Math.random() < 0.5 ? -1 : 1 }
      impact()
    },
    // One picture of falling and getting up, in place of walking.
    tumble(dt, p) {
      player.obj.position.y = 0.007
      player.move(dt, 0)
      if (Math.hypot(p.x - last.x, p.z - last.z) > 4) {
        body.root.position.x = body.root.position.z = 0
        return (fall = null)
      }
      const under = (q) => ground(q.x, q.z, p.y)
      fall.doll ??= ragdoll(body, fall.velocity)
      if (!fall.down) {
        const from = { x: p.x, z: p.z }, back = new T.Vector3()
        fall.down = fall.doll.fall(dt, under, (q) => (free(q.x, q.z) ? ((from.x = q.x), (from.z = q.z), null) : back.set(from.x - q.x, 0, from.z - q.z)))
      } else if (fall.doll.rise(dt, under)) fall = null
      player.fitSleeves()
      last.x = p.x
      last.z = p.z
    },
    // u to the right, v ahead, like on foot. Sets how he moves and where he looks.
    steer(dt, u, v, quick, velocity) {
      steered = true
      const before = state.speed
      state.step(dt, u, v, quick)
      velocity.x = Math.sin(state.heading) * state.speed
      velocity.z = Math.cos(state.heading) * state.speed
      player.group.rotation.y = state.heading
      braking = before > 3 && v < -0.1 ? 1 : 0
      if ((wait -= dt) < 0 && state.speed > 4.5) (wait = 0.25), warn(player.pos, state.heading)
      lean += (u * Math.min(0.24, Math.abs(state.speed) * 0.024) - lean) * (1 - Math.exp(-dt * 7))
    },
    // Something was in the way: it has only the speed it really had. At a wall he falls.
    went(actual) {
      if (crashes(state.speed, actual)) return own.crash(Math.sin(state.heading) * state.speed, Math.cos(state.heading) * state.speed)
      if (Math.abs(state.speed) > actual + 0.5) state.speed = Math.sign(state.speed) * actual
    },
    follow: (yaw, dt) => yaw + delta(yaw, Math.PI - state.heading) * (1 - Math.exp(-dt * 5)),
    // Every picture, after he has moved.
    tick(p, dt) {
      if (loose) {
        // It slides on, on its side.
        const slow = Math.exp(-dt * 2.6)
        const x = mesh.position.x + loose.x * dt, z = mesh.position.z + loose.z * dt
        if (free(x, z)) (mesh.position.x = x), (mesh.position.z = z)
        mesh.position.y = ground(mesh.position.x, mesh.position.z, mesh.position.y) + 0.08
        mesh.rotation.y += loose.spin * dt
        mesh.rotation.x += (loose.side * 1.42 - mesh.rotation.x) * (1 - Math.exp(-dt * 9))
        loose.x *= slow
        loose.z *= slow
        loose.spin *= slow
        if (Math.hypot(loose.x, loose.z) < 0.05) loose = null
      }
      if (!active) return
      // A story, the metro or a trip across the map took him away: it stays where it was.
      if (!steered || Math.hypot(p.x - last.x, p.z - last.z) > 4) return own.leave()
      steered = false
      // The tyres whistle when it brakes hard.
      scooterHum(state.speed, braking)
      last.x = p.x
      last.z = p.z
      const x = Math.sin(state.heading) * 0.46, z = Math.cos(state.heading) * 0.46
      const climb = Math.atan2(ground(p.x + x, p.z + z, p.y) - ground(p.x - x, p.z - z, p.y), 0.92)
      mesh.position.set(p.x, p.y + 0.01, p.z)
      mesh.rotation.set(lean, state.heading - Math.PI / 2, Math.max(-0.5, Math.min(0.5, climb)))
      player.group.rotation.z = lean
    },
    // Both hands on the bar, one foot before the other.
    pose() {
      const { bones } = player
      for (const [j, k] of [[0, 1], [1, -1]]) {
        const arm = 4 + j * 3, leg = 10 + j * 3
        bones[arm].rotation.set(-0.42, 0, -k * 0.05)
        bones[arm + 1].rotation.set(-0.36, 0, 0)
        bones[leg].rotation.x -= 0.16 * k
        // The board is narrow.
        bones[leg].rotation.z = -0.075 * k
        bones[leg + 2].rotation.x += 0.16 * k
      }
      player.fitSleeves()
    },
  }
  return own
}
