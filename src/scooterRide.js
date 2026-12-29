import * as T from 'three'
import { scene } from './engine.js'
import { ground } from './terrain.js'
import { blocks, borrow, closest } from './breaking.js'
import { deck, grips, scooterModel } from './scooterModel.js'
import { face, reachFor } from './reachFor.js'
import { delta } from './actors.js'
import { crashes, rolling } from './scooterPlan.js'
import { ragdoll } from './ragdoll.js'
import { impact, scooterHum } from './sound.js'

const spot = new T.Vector3(), pole = new T.Vector3(), whole = new T.Quaternion(), turned = new T.Quaternion(), angle = new T.Euler()
// How a hand that hangs down, palm to the leg, has to turn to lie on a bar in front.
const holds = [1, -1].map((s) => {
  const basis = (fingers, palm) => {
    const z = new T.Vector3(...fingers).normalize(), x = new T.Vector3(...palm).cross(z).normalize()
    return new T.Matrix4().makeBasis(x, z.clone().cross(x), z)
  }
  const hanging = basis([-s * 0.079, -1, 0.189], [-s * 0.87, 0, -0.49]), lying = basis([-s * 0.12, -0.42, 0.9], [0, -0.9, -0.42])
  return new T.Quaternion().setFromRotationMatrix(lying.multiply(hanging.invert()))
})
// The electric scooters on the pavements, to ride. Whoever takes one stands on a copy of
// it, and the one at the kerb is gone until nobody is near. Where he gets off it stays.
// free(x, z): is there room for him to slide to? warn(p, heading): people ahead step aside.
export function scooterRide(player, { free = () => true, warn = () => {} } = {}) {
  const near = 1.35
  const state = rolling()
  let model, mesh, active = false, steered = false, lean = 0, wait = 0, braking = 0
  let fall = null, loose = null
  // How far the bar is turned, how hard he is pushed forwards, and the kick that starts it.
  let bar = 0, push = 0, kick = 0, shake = 0
  // He has joints like the people in the streets, so he can fall like them.
  const body = { group: player.group, root: player.bones[0].parent, bones: player.named }
  const last = { x: 0, z: 0 }
  function show(tint) {
    if (!model) {
      model = scooterModel()
      mesh = model.group
      scene.add(mesh)
    }
    model.tint(tint ?? 0xffffff)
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
      state.speed = bar = push = kick = 0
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
      model.turn(0.35, 0)
      model.brake(false)
      body.root.position.z = 0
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
      if (before < 0.4 && state.speed > before && !kick) kick = 0.001
      if (kick) kick = kick < 1 ? kick + dt / 0.62 : state.speed < 0.4 ? 1 : 0
      const soft = 1 - Math.exp(-dt * 6)
      push += (Math.max(-1, Math.min(1, (state.speed - before) / Math.max(dt, 0.001) / 8)) - push) * soft
      bar += (-u * (0.1 + 0.42 / (1 + Math.abs(state.speed) * 0.35)) - bar) * soft
      model.turn(bar, state.speed * dt)
      model.brake(before > 0.5 && v < -0.1)
      shake += dt * Math.abs(state.speed)
      if ((wait -= dt) < 0 && state.speed > 4.5) (wait = 0.25), warn(player.pos, state.heading)
      lean += (u * Math.min(0.24, Math.abs(state.speed) * 0.024) - lean) * (1 - Math.exp(-dt * 7))
    },
    // May he ride from there to here? Not over another scooter, or a stand for bicycles.
    blocked: (x0, z0, p) => blocks(x0, z0, p.x, p.z, p.y, Math.sin(state.heading), Math.cos(state.heading), state.speed),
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
    // Both hands on the bar, feet one behind the other and turned a little, knees soft.
    pose() {
      const { bones, group } = player, { root } = body
      const fast = Math.min(1, Math.abs(state.speed) / 13), brake = Math.max(0, -push), pull = Math.max(0, push)
      // The road comes through the board, more the faster he goes.
      const rough = fast * (0.004 * Math.sin(shake * 5.1) + 0.003 * Math.sin(shake * 8.7))
      const kicking = kick < 1 ? Math.sin(Math.PI * kick) : 0
      root.rotation.set(0, 0, 0)
      root.position.set(0, 0.89 - 0.045 * fast - 0.05 * brake - 0.035 * kicking + rough, -0.09 - 0.05 * brake)
      bones[0].rotation.set(0, -0.42 * (1 - kicking), 0)
      bones[1].rotation.set(0.09 + 0.1 * fast + 0.09 * pull + 0.1 * kicking - 0.03 * brake, 0.2 * (1 - kicking), 0)
      bones[2].rotation.set(0.07 + 0.06 * fast, 0.2 * (1 - kicking), 0)
      // He looks ahead, and into the turn.
      bones[3].rotation.set(-0.12 - 0.12 * fast - 0.08 * pull, bar * 0.9, -lean * 0.6)
      group.updateWorldMatrix(true, true)
      const around = group.getWorldQuaternion(whole)
      const climb = mesh.rotation.z
      // From the scooter to the figure on it, whose front is +Z.
      const place = (v) => {
        const x = v.x * Math.cos(climb) - v.y * Math.sin(climb), y = v.x * Math.sin(climb) + v.y * Math.cos(climb)
        return group.localToWorld(v.set(-v.z, y + 0.01, x))
      }
      for (const [j, k] of [[0, 1], [1, -1]]) {
        const arm = 4 + j * 3, leg = 10 + j * 3
        // The left foot in front, the right one behind. That one kicks off.
        spot.set(j ? -0.27 : 0.045, deck + 0.092, j ? 0.012 : -0.012)
        let aim = j ? -0.62 : -0.2, toes = 0
        if (j && kick && kick < 1) {
          const s = kick
          spot.x += s < 0.3 ? s * 1.5 : 0.45 - (s - 0.3) * 1.35 + (s > 0.7 ? (s - 0.7) * 1.65 : 0)
          spot.y -= 0.2 * Math.min(1, Math.sin(Math.PI * s) * 1.5)
          spot.z += 0.15 * Math.min(1, Math.sin(Math.PI * s) * 1.8)
          aim *= 1 - kicking
          toes = s > 0.45 ? 0.7 * Math.sin((Math.PI * (s - 0.45)) / 0.55) : 0
        }
        bones[leg].rotation.set(0, 0, 0)
        bones[leg + 1].rotation.set(0, 0, 0)
        pole.set(k * 0.12 + (j ? -0.35 * (1 - kicking) : -0.05), 0, 1).applyQuaternion(around)
        reachFor(bones[leg], bones[leg + 1], bones[leg + 2], place(spot), pole)
        face(bones[leg + 2], turned.setFromEuler(angle.set(toes - climb, aim, 0, 'YXZ')).premultiply(around))
        // The palm lies on the grip from above and behind, the fingers close around it.
        model.onBar(spot, -0.07, grips.y + 0.052, -k * grips.z)
        bones[arm].rotation.set(0, 0, 0)
        bones[arm + 1].rotation.set(0, 0, 0)
        pole.set(k * 0.75, -0.7, -0.35).applyQuaternion(around)
        reachFor(bones[arm], bones[arm + 1], bones[arm + 2], place(spot), pole)
        face(bones[arm + 2], turned.setFromEuler(angle.set(0, bar, 0, 'YXZ')).multiply(holds[j]).premultiply(around))
      }
      player.grasp(1)
      player.fitSleeves()
    },
  }
  return own
}
