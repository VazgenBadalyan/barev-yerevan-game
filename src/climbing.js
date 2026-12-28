import * as T from 'three'
import { climbPlan, vault } from './climbPlan.js'
import { face, reachFor } from './reachFor.js'

// Over a wall or up onto it. Three ways, by height: a hand on it and the legs swing past,
// hands on top and push up, or a jump to the edge, hang, and pull up.
// Each way is a few places for the hips, hands and feet, measured from the edge of the wall:
// d forwards over it, h up from its top, s to his left. The joints follow from those.
const stand = 0.88, sole = 0.093
const { min, max, sin, cos, PI } = Math
const clamp = (v) => min(1, max(0, v))
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
// A soft curve through [time, value] pairs that never swings past them.
export function curve(keys, t) {
  let i = 0
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++
  const slope = (k) => {
    if (k <= 0 || k >= keys.length - 1) return 0
    const a = (keys[k][1] - keys[k - 1][1]) / (keys[k][0] - keys[k - 1][0]), b = (keys[k + 1][1] - keys[k][1]) / (keys[k + 1][0] - keys[k][0])
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
  }
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], l = t1 - t0, x = clamp((t - t0) / l)
  return a + (b - a) * x * x * (3 - 2 * x) + l * x * (1 - x) * ((1 - x) * slope(i) - x * slope(i + 1))
}

// Lead foot, other foot: [time, d, h, pitch of the toes, s]. Hands: when they hold the edge.
export function moves({ edge, height, top, y, far, onTop }) {
  const start = -height, low = y - top
  if (!onTop && height <= vault) {
    const end = max(low + stand, -0.1)
    return {
      time: 0.66, end,
      d: [[0, -edge], [0.2, -max(0.36, edge * 0.62)], [0.52, 0.02], [0.8, far * 0.75], [1, far]],
      h: [[0, start + stand], [0.18, start + 0.76], [0.52, 0.42], [0.8, max(end + 0.04, 0.12)], [1, end]],
      pitch: [[0, 0.05], [0.2, 0.42], [0.5, 0.62], [0.8, 0.3], [1, 0.06]],
      roll: [[0, 0], [0.2, 0.05], [0.5, -0.5], [0.8, -0.12], [1, 0]],
      feet: [
        [[0, -edge, start, 0, -0.1], [0.17, -edge + 0.12, start, 0.5, -0.12], [0.44, -0.02, 0.2, 0.7, -0.42], [0.66, far * 0.8, 0.12, 0.35, -0.3], [0.94, far + 0.1, end - stand, 0, -0.1], [1, far + 0.1, end - stand, 0, -0.1]],
        [[0, -edge, start, 0, 0.1], [0.24, -edge + 0.2, start, 0.7, 0.06], [0.54, -0.05, 0.17, 0.8, -0.26], [0.76, far * 0.72, 0.06, 0.4, -0.06], [1, far - 0.08, end - stand, 0, 0.1]],
      ],
      hold: [[0.14, 0.26, 0.58, 0.74], null],
    }
  }
  const tall = height > 1.75, time = 0.62 + 0.36 * max(0, height - 0.6)
  // Deep enough to take the weight, not further than his arms reach.
  const hang = max(start + 0.92, -1.0), end = onTop ? low + stand : max(low + stand, -0.12)
  const wall = (h) => max(start, h)
  return {
    time, end,
    d: [[0, -edge], [0.12, -max(0.4, min(edge, 0.5))], [0.32, -0.36], [0.56, -0.27], [0.75, onTop ? 0.02 : 0.05], [1, far]],
    h: [[0, start + stand], [0.12, start + 0.7], [0.32, hang], [0.56, 0.02], [0.75, onTop ? 0.42 : 0.34], [1, end]],
    pitch: [[0, 0.05], [0.12, 0.4], [0.32, tall ? 0.02 : 0.25], [0.56, 0.42], [0.72, 0.85], [1, 0.04]],
    roll: [[0, 0], [0.6, 0], [0.74, onTop ? -0.08 : -0.22], [1, 0]],
    feet: [
      [[0, -edge, start, 0, -0.1], [0.16, -edge, start, 0.5, -0.1], [0.34, -0.17, wall(hang - 0.7), -0.7, -0.12], [0.5, -0.17, wall(-0.62), -0.8, -0.13], [0.66, -0.1, 0.16, 0.1, -0.17], [0.78, onTop ? far + 0.02 : 0.3, onTop ? low : 0.08, 0, -0.12], [1, far + 0.04, end - stand, 0, -0.1]],
      [[0, -edge, start, 0, 0.1], [0.16, -edge, start, 0.5, 0.1], [0.32, -0.17, wall(hang - 0.8), -0.6, 0.11], [0.45, -0.17, wall(-0.8), -0.8, 0.12], [0.66, -0.17, -0.5, -0.5, 0.12], [0.84, -0.04, 0.14, 0.6, 0.13], [0.96, far - 0.05, end - stand + 0.03, 0.1, 0.1], [1, far - 0.05, end - stand, 0, 0.1]],
    ],
    hold: [[0.1, 0.27, onTop ? 0.64 : 0.74, onTop ? 0.8 : 0.9], [0.1, 0.27, onTop ? 0.6 : 0.68, onTop ? 0.76 : 0.84]],
  }
}

const at = new T.Vector3(), rest = new T.Vector3(), pole = new T.Vector3(), whole = new T.Quaternion(), turned = new T.Quaternion(), angle = new T.Euler()
// How a hand that hangs down has to turn to lie flat, and to hook over an edge above him.
const palms = [1, -1].map((s) => {
  const basis = (fingers, palm) => {
    const z = new T.Vector3(...fingers).normalize(), x = new T.Vector3(...palm).cross(z).normalize()
    return new T.Matrix4().makeBasis(x, z.clone().cross(x), z)
  }
  const back = basis([-s * 0.079, -1, 0.189], [-s * 0.87, 0, -0.49]).invert()
  const to = (fingers, palm) => new T.Quaternion().setFromRotationMatrix(basis(fingers, palm).multiply(back))
  return { flat: to([-s * 0.25, -0.05, 1], [0, -1, 0]), hook: to([-s * 0.05, 0.75, 0.66], [0, -0.66, 0.75]) }
})

export function climbing(player, world) {
  const { bones, group } = player, root = bones[0].parent
  // The dark spot under him belongs on the ground.
  const spot = group.children.find((o) => o.isMesh)
  let plan = null, how, from, t = 0
  const last = { x: 0, z: 0 }
  const forward = (d, side = 0) => [from.x + sin(plan.angle) * (plan.edge + d) + cos(plan.angle) * side, from.z + cos(plan.angle) * (plan.edge + d) - sin(plan.angle) * side]
  const place = (v, d, h, side) => { const [x, z] = forward(d, side); return v.set(x, plan.top + h, z) }
  const own = {
    get active() { return !!plan },
    get time() { return how?.time },
    // Starts, if there is something to climb that way.
    start(p, facing, reach) {
      const found = climbPlan(p, facing, world, reach)
      if (!found) return false
      plan = found
      how = moves(plan)
      from = { x: p.x, y: p.y, z: p.z, turn: group.rotation.y }
      Object.assign(last, { x: p.x, z: p.z })
      t = 0
      return true
    },
    stop() {
      plan = null
      if (spot) spot.visible = true
      root.position.x = root.position.z = 0
    },
    // Moves him along. At the end: how high he still is above the ground, or 0.
    step(dt, p) {
      // Somebody took him elsewhere.
      if (Math.hypot(p.x - last.x, p.z - last.z) > 0.5) return own.stop(), { drop: 0, angle: group.rotation.y }
      t = min(1, t + dt / how.time)
      const [x, z] = forward(curve(how.d, t)), y1 = plan.top + how.end - stand
      p.x = last.x = x
      p.z = last.z = z
      p.y = from.y + (y1 - from.y) * smooth(0.12, 0.92, t)
      const d = plan.angle - from.turn
      group.rotation.y = from.turn + Math.atan2(sin(d), cos(d)) * smooth(0, 0.2, t)
      if (t < 1) return null
      p.y = y1
      const { y, angle } = plan
      own.stop()
      return { drop: max(0, y1 - y), angle }
    },
    pose() {
      if (!plan) return
      if (spot) spot.visible = false
      const hip = curve(how.h, t), pitch = curve(how.pitch, t)
      root.rotation.set(0, 0, 0)
      root.position.set(0, plan.top + hip - group.position.y + 0.065, 0.037)
      bones[0].rotation.set(pitch * 0.55, 0, curve(how.roll, t))
      bones[1].rotation.set(pitch * 0.3, 0, 0)
      bones[2].rotation.set(pitch * 0.15, 0, 0)
      // His eyes stay on where he is going.
      bones[3].rotation.set(-pitch * 0.6 - (hip < -0.2 ? 0.3 * smooth(-0.2, -0.8, hip) : 0) * smooth(0, 0.2, t), 0, 0)
      group.updateWorldMatrix(true, true)
      const around = group.getWorldQuaternion(whole)
      for (const [j, k] of [[0, 1], [1, -1]]) {
        const arm = 4 + j * 3, leg = 10 + j * 3, foot = how.feet[1 - j]
        const track = (n) => curve(foot.map((key) => [key[0], key[n]]), t)
        const toes = track(3)
        bones[leg].rotation.set(0, 0, 0)
        bones[leg + 1].rotation.set(0, 0, 0)
        place(at, track(1), track(2) + sole + 0.12 * max(0, toes), track(4))
        pole.set(k * 0.22, 0.15, 1).applyQuaternion(around)
        reachFor(bones[leg], bones[leg + 1], bones[leg + 2], at, pole)
        face(bones[leg + 2], turned.setFromEuler(angle.set(toes, k * 0.12, 0, 'YXZ')).premultiply(around))
        // Between hanging at his side and holding the edge.
        const hold = how.hold[j]
        const grip = hold ? smooth(hold[0], hold[1], t) * (1 - smooth(hold[2], hold[3], t)) : 0
        const above = smooth(-0.55, -0.1, hip)
        place(at, -0.04 + 0.1 * above, 0.02 + 0.045 * above, k * 0.25)
        rest.set(k * 0.36, 0.02 - 0.1 * pitch, 0.12 + 0.22 * pitch).multiplyScalar(0.97)
        rest.y += plan.top + hip - group.position.y + 0.1
        group.localToWorld(rest)
        // The way up goes in front of him, not through his chest.
        at.lerp(rest, 1 - grip)
        const lift = sin(PI * grip) * 0.12
        at.x -= sin(plan.angle) * lift
        at.z -= cos(plan.angle) * lift
        bones[arm].rotation.set(0, 0, 0)
        bones[arm + 1].rotation.set(0, 0, 0)
        pole.set(k * 0.8, -0.35 - 0.2 * above, -0.5).applyQuaternion(around)
        reachFor(bones[arm], bones[arm + 1], bones[arm + 2], at, pole)
        turned.copy(palms[j].hook).slerp(palms[j].flat, above).premultiply(around)
        bones[arm + 2].getWorldQuaternion(own.wrist).slerp(turned, grip)
        face(bones[arm + 2], own.wrist)
      }
      player.grasp(0.45 * smooth(0.1, 0.27, t) * (1 - smooth(0.7, 0.9, t)))
      player.fitSleeves()
    },
    wrist: new T.Quaternion(),
  }
  return own
}
