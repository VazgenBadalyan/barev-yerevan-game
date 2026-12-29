import * as T from 'three'
import { ragdoll } from './ragdoll.js'
import { face, reachFor } from './reachFor.js'

// Coming down from high up. Arms and legs go looking for something to hold. From the height of
// a tall wall he lands on one knee and a hand. From higher he crashes, lies there, and gets up.
export const heavy = 2.1, crash = 4.3
const { min, max, sin, cos, PI, exp, hypot } = Math
const smooth = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
export const landing = (drop) => (drop >= crash ? 'crash' : drop >= heavy ? 'heavy' : null)
// How deep he is in the knees, from 0 to 1, a while after a heavy landing.
export const recover = 0.95
export const kneel = (t) => smooth(-0.04, 0.11, t) * (1 - smooth(0.36, recover, t))

const at = new T.Vector3(), pole = new T.Vector3(), whole = new T.Quaternion(), turned = new T.Quaternion(), angle = new T.Euler()

// free(x, z): is there room to slide to? floor(x, z, y): what is under him there.
export function falling(player, { free, floor }) {
  const { bones, group } = player, root = bones[0].parent
  const body = { group, root, bones: player.named }
  let most = 0, fall = null, knee = 9, flail = 0, time = 0, sinking = 0
  const last = { x: 0, z: 0 }
  // From this pose of a joint towards another.
  const towards = (i, x, y, z, w) => bones[i].quaternion.slerp(turned.setFromEuler(angle.set(x, y, z, 'XYZ')), w)
  const own = {
    // He lies on the ground, or gets up from it.
    get down() { return !!fall },
    // On one knee, before he can walk again.
    get kneeling() { return knee < 0.5 },
    // Every frame on foot. Tells how far he fell when he comes down: how much air there was
    // under him. Down a stair that is less than from his highest point to where he lands.
    watch(air, speed) {
      sinking = air > 0 ? max(0, -speed) : 0
      if (air > 0) return (most = max(most, air)), 0
      const drop = most
      most = 0
      return drop
    },
    land(drop, velocity) {
      const how = landing(drop)
      if (how === 'heavy') knee = 0
      if (how === 'crash') {
        const { x, z } = group.position, l = hypot(velocity.x, velocity.z), a = group.rotation.y
        // He pitches forwards over his feet.
        const on = max(1.6, min(4, l)), dx = l > 0.5 ? velocity.x / l : sin(a), dz = l > 0.5 ? velocity.z / l : cos(a)
        fall = { velocity: new T.Vector3(dx * on, -min(7, Math.sqrt(24 * drop) * 0.6), dz * on), doll: null, lies: false }
        last.x = x
        last.z = z
      }
      return how
    },
    // Something throws him off his feet: over the edge too, if there is one.
    trip(velocity) {
      if (fall) return
      const { x, z } = group.position
      fall = { velocity: new T.Vector3(velocity.x, velocity.y ?? 1, velocity.z), doll: null, lies: false }
      last.x = x
      last.z = z
      peak = null
    },
    stop() {
      if (fall) root.position.x = root.position.z = 0
      fall = null
      most = 0
      knee = 9
    },
    // After the walk has set his joints.
    pose(dt, p) {
      time += dt
      if (fall) {
        // Somebody took him elsewhere.
        if (hypot(p.x - last.x, p.z - last.z) > 4) return own.stop()
        fall.doll ??= ragdoll(body, fall.velocity)
        const under = (q) => floor(q.x, q.z, p.y)
        if (!fall.lies) {
          const from = { x: p.x, z: p.z }, back = new T.Vector3()
          fall.lies = fall.doll.fall(dt, under, (q) => (free(q.x, q.z) ? ((from.x = q.x), (from.z = q.z), null) : back.set(from.x - q.x, 0, from.z - q.z)))
        } else {
          const x = p.x, z = p.z, open = free(x, z), up = fall.doll.rise(dt, under)
          // Getting up he shifts his feet, but never into the wall he lies next to.
          if (open && !free(p.x, p.z)) {
            if (free(x, p.z)) p.x = x
            else if (free(p.x, z)) p.z = z
            else (p.x = x), (p.z = z)
            p.y = under(p)
          }
          if (up) fall = null
        }
        last.x = p.x
        last.z = p.z
        player.fitSleeves()
        return
      }
      const goal = smooth(5.6, 8.6, sinking)
      flail += (goal - flail) * (1 - exp(-dt * (goal > flail ? 9 : 22)))
      if (flail > 0.01) {
        const w = flail, q = time * 9.5
        towards(1, 0.22, 0.12 * sin(q * 0.5), 0.08 * sin(q), w)
        for (const [i, k, s] of [[4, 1, 0], [7, -1, 2.2]]) {
          towards(i, -1.15 + 0.75 * sin(q + s), 0, k * (1.25 + 0.4 * cos(q + s)), w)
          towards(i + 1, -0.75 - 0.35 * sin(q + s + 1), 0, 0, w)
        }
        for (const [i, s] of [[10, 0], [13, PI]]) {
          towards(i, -0.62 + 0.55 * sin(q * 0.72 + s), 0, i === 10 ? 0.12 : -0.12, w)
          towards(i + 1, 1 + 0.45 * sin(q * 0.72 + s + 1.2), 0, 0, w)
        }
        player.fitSleeves()
      }
      if (knee < recover) {
        knee += dt
        const w = kneel(knee)
        if (w < 0.005) return
        root.position.y += (0.45 - root.position.y) * w
        towards(0, 0.42, -0.25, 0, w)
        towards(1, 0.4, 0.1, 0, w)
        towards(2, 0.22, 0.15, 0, w)
        towards(3, -0.5, 0, 0, w)
        group.updateWorldMatrix(true, true)
        const around = group.getWorldQuaternion(whole)
        // Where the joints end up without this, and where they should be.
        const put = (upper, x, y, z, px, py, pz) => {
          at.set(x, y, z)
          group.localToWorld(at)
          pole.setFromMatrixPosition(bones[upper + 2].matrixWorld)
          at.lerp(pole, 1 - w)
          reachFor(bones[upper], bones[upper + 1], bones[upper + 2], at, pole.set(px, py, pz).applyQuaternion(around))
        }
        put(10, 0.17, 0.1, 0.3, 0.3, 0.3, 1)
        face(bones[12], turned.setFromEuler(angle.set(0, 0.2, 0, 'YXZ')).premultiply(around))
        put(13, -0.14, 0.19, -0.3, -0.25, -0.35, 1)
        face(bones[15], turned.setFromEuler(angle.set(0.95 * w, -0.1, 0, 'YXZ')).premultiply(around))
        // One hand on the ground, the other thrown back.
        put(7, -0.2, 0.1, 0.52, -0.8, 0.2, -0.4)
        put(4, 0.62, 0.72, -0.28, 0.4, -0.2, -1)
        player.fitSleeves()
      }
    },
  }
  return own
}
