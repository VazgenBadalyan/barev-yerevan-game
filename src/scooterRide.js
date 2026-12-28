import * as T from 'three'
import { scene } from './engine.js'
import { ground } from './terrain.js'
import { borrow, closest } from './breaking.js'
import { oneShape } from './streetFurnitureShapes.js'
import { delta } from './actors.js'
import { rolling } from './scooterPlan.js'

// The electric scooters on the pavements, to ride. Whoever takes one stands on a copy of
// it, and the one at the kerb is gone until nobody is near. Where he gets off it stays.
export function scooterRide(player) {
  const near = 1.35
  const state = rolling()
  let mesh, active = false, steered = false, lean = 0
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
    ready: (p) => !active && (mine(p) || !!closest('scooter', p.x, p.z, near, p.y)),
    take(p) {
      if (!mine(p)) {
        const found = closest('scooter', p.x, p.z, near, p.y)
        if (!found) return false
        borrow(found)
        show(found.q.tint)
      }
      active = steered = true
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
    },
    // u to the right, v ahead, like on foot. Sets how he moves and where he looks.
    steer(dt, u, v, quick, velocity) {
      steered = true
      state.step(dt, u, v, quick)
      velocity.x = Math.sin(state.heading) * state.speed
      velocity.z = Math.cos(state.heading) * state.speed
      player.group.rotation.y = state.heading
      lean += (u * Math.min(0.2, Math.abs(state.speed) * 0.022) - lean) * (1 - Math.exp(-dt * 7))
    },
    // Something was in the way: it has only the speed it really had.
    went(actual) {
      if (Math.abs(state.speed) > actual + 0.5) state.speed = Math.sign(state.speed) * actual
    },
    follow: (yaw, dt) => yaw + delta(yaw, Math.PI - state.heading) * (1 - Math.exp(-dt * 5)),
    // Every picture, after he has moved.
    tick(p) {
      if (!active) return
      // A story, the metro or a trip across the map took him away: it stays where it was.
      if (!steered || Math.hypot(p.x - last.x, p.z - last.z) > 4) return own.leave()
      steered = false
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
