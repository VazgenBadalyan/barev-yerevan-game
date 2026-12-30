// Skates on: you sit in the green chair, bend down and pull the laces tight, three times on
// the left and three times on the right, in your own calm rhythm. Then a knot, and up.
import * as T from 'three'
import { spots } from './sevanPlan.js'

const { PI, sin, cos, min, max, exp, atan2 } = Math
const damp = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt))
const ease = (t) => t * t * (3 - 2 * t)
export const pulls = 6

// side 1: the left foot. pull: 0 hands at the laces, 1 pulled tight.
function bent(side, pull, seat) {
  const near = side > 0 ? 'L' : 'R', far = side > 0 ? 'R' : 'L'
  return {
    h: seat, drop: 1, pz: -0.44, hp: 0.7 - 0.2 * pull, sp: 0.98 - 0.26 * pull, side: 0.1 * side, tw: 0.16 * side, nod: 0.72 - 0.2 * pull, look: 0.12 * side,
    ['x' + near]: 0.12, ['z' + near]: 0.05, ['y' + near]: 0.09, ['toe' + near]: -0.3, ['out' + near]: 0.1, ['on' + near]: 1,
    ['x' + far]: 0.16, ['z' + far]: -0.12, ['out' + far]: 0.22, ['on' + far]: 1,
    ['ax' + near]: 0.02 + 0.34 * pull, ['ay' + near]: -0.88 + 0.36 * pull, ['az' + near]: 0.2 + 0.1 * pull, ['e' + near]: 0.5 + 0.4 * pull,
    ['ax' + far]: -0.52 + 0.5 * pull, ['ay' + far]: -0.84 + 0.36 * pull, ['az' + far]: 0.22 + 0.1 * pull, ['e' + far]: 0.5 + 0.4 * pull,
  }
}
const resting = (seat) => ({ h: seat, drop: 1, pz: -0.44, hp: 0.02, sp: 0.16, nod: -0.02, xL: 0.12, xR: 0.13, zL: 0.0, zR: -0.04, outL: 0.16, outR: 0.2, axL: 0.1, ayL: -0.62, azL: 0.6, axR: 0.1, ayR: -0.62, azR: 0.6 })
const rising = { h: 0.8, pz: -0.05, hp: 0.5, sp: 0.3, nod: 0.1, xL: 0.13, xR: 0.13, zL: 0.06, zR: -0.04, outL: 0.25, outR: 0.25, axL: 0.6, ayL: -0.6, azL: 0.5, axR: 0.6, ayR: -0.6, azR: 0.4 }
const upright = { h: 0.94, hp: 0.06, sp: 0.1, xL: 0.13, xR: 0.13, zL: 0.03, zR: -0.03, outL: 0.22, outR: 0.22, axL: 0.8, ayL: -0.42, azL: 0.25, axR: 0.8, ayR: -0.42, azR: 0.25 }

// skater: the rig of the player (sevanSkater.js).
export function lacing({ stage, world, skater, sounds }) {
  const { chair } = spots, { group, pose, boots } = skater, floor = world.ground(chair.x, chair.z)
  const fx = sin(chair.yaw), fz = -cos(chair.yaw)
  let t = 0, done = 0, pull = 0, pulling = 0, phase = 'sit', wait = 0, close = 0
  // The feet stand in front of the chair, the hips over the seat.
  const at = { x: chair.x + fx * 0.44, z: chair.z + fz * 0.44 }
  const seat = 0.55
  boots.visible(false)
  // The two ends of the lace, from the tongue of the skate to the hands.
  const cord = new T.CylinderGeometry(0.0024, 0.0024, 1, 5).translate(0, 0.5, 0), wool = new T.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.9 })
  const ends = [new T.Mesh(cord, wool), new T.Mesh(cord, wool)], from = new T.Vector3(), to = new T.Vector3(), upwards = new T.Vector3(0, 1, 0)
  for (const o of ends) {
    o.visible = false
    group.parent?.add(o)
  }
  function tie(now) {
    const side = now % 2 ? -1 : 1, boot = boots.meshes[side > 0 ? 0 : 1], { named } = stage.player
    group.updateWorldMatrix(true, true)
    for (const [i, name] of ['Hand_L', 'Hand_R'].entries()) {
      const o = ends[i]
      o.visible = phase === 'pull' || phase === 'knot'
      if (!o.visible) continue
      boot.localToWorld(from.set(i ? -0.02 : 0.02, 0.245, 0.07))
      named[name].localToWorld(to.set(0, -0.085, 0.015))
      o.position.copy(from)
      to.sub(from)
      const long = to.length()
      o.quaternion.setFromUnitVectors(upwards, to.divideScalar(long || 1))
      o.scale.set(1, long, 1)
    }
  }
  function place(step = 0) {
    group.position.set(at.x + fx * step, floor, at.z + fz * step)
    group.rotation.y = PI - chair.yaw
  }
  place()
  return {
    get done() {
      return done
    },
    get phase() {
      return phase
    },
    // Which side is next: 1 left, -1 right.
    get side() {
      return done % 2 ? -1 : 1
    },
    press() {
      if (phase !== 'pull' || pulling > 0.35) return false
      pulling = 1
      done++
      sounds.lace(done)
      if (done >= pulls) {
        phase = 'knot'
        wait = 1.5
      }
      return true
    },
    update(dt) {
      t += dt
      const quick = 1 - exp(-dt * 7)
      if (phase === 'sit') {
        pose.put(resting(seat), t < 0.05 ? 1 : quick)
        if (t > 0.7) boots.visible(true)
        if (t > 1.2) phase = 'pull'
      } else if (phase === 'pull' || phase === 'knot') {
        pulling = max(0, pulling - dt * 1.9)
        pull = damp(pull, pulling > 0.25 ? 1 : 0, pulling > 0.25 ? 14 : 6, dt)
        const now = phase === 'knot' ? pulls - 1 : pulling > 0.05 ? done - 1 : done
        pose.put(bent(now % 2 ? -1 : 1, phase === 'knot' ? 0.18 + 0.16 * sin(t * 13) : pull, seat), quick)
        tie(now)
        if (phase === 'knot') {
          const before = wait
          wait -= dt
          if (before > 0.9 && wait <= 0.9) sounds.lace(8)
          if (wait <= 0) {
            phase = 'up'
            t = 0
            for (const o of ends) o.removeFromParent()
            cord.dispose()
            wool.dispose()
          }
        }
      } else if (phase === 'up') {
        place(0.18 * ease(min(1, t / 1.1)))
        pose.put(t < 0.55 ? rising : upright, 1 - exp(-dt * (t < 0.55 ? 5 : 6)))
        if (t > 1.3) phase = 'done'
      }
      stage.player.expression.w = damp(stage.player.expression.w, phase === 'up' || phase === 'done' ? 0.8 : 0.45, 3, dt)
    },
    // From the front and close, the camp behind you; a little nearer with every pull.
    view(camera, dt) {
      close = damp(close, phase === 'up' || phase === 'done' ? 0 : 0.45 + done * 0.07, 2.2, dt)
      const turn = 0.5 - 0.1 * close, far = 3 - 1.15 * close, x = at.x + sin(chair.yaw + turn) * far, z = at.z - cos(chair.yaw + turn) * far
      camera.position.set(x, floor + 1.1 - 0.28 * close, z)
      const high = floor + 0.86 - 0.44 * close
      camera.rotation.set(atan2(high - camera.position.y, far), -(chair.yaw + turn + PI), 0, 'YXZ')
      camera.fov = 42
      camera.near = 0.1
      return true
    },
  }
}
