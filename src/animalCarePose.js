// Aram on one knee beside a dog or a cat: one foot flat, the other knee on the ground, the
// back bent as far as the animal is low, and the hand exactly on its fur. It bends the
// figure of hero.js after that one has done its walking, so it only runs while he cares
// for an animal.
import * as T from 'three'
// From three and not from engine.js: the test runs without a browser.
const { clamp, damp } = T.MathUtils

const { sin, cos, sqrt, max, min, atan2, asin, PI, hypot } = Math
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const smooth = (t) => ((t = clamp(t, 0, 1)), t * t * (3 - 2 * t))
// From the wrist to the middle of the palm, and from the middle of the hand to its skin.
const palm = 0.082, thick = 0.021
export const palmTurn = 0.513
const twistLeft = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), palmTurn), twistRight = twistLeft.clone().invert()

export function carePose(player) {
  const { named, bones, group } = player,
    root = bones[0].parent
  const axis = V(), pole = V(), elbow = V(), local = V(), from = V(), to = V(), side = V(), ahead = V(), up = V(0, 1, 0), hold = V()
  const parent = new T.Quaternion(), q = new T.Quaternion(), turn = new T.Quaternion(), basis = new T.Matrix4(), euler = new T.Euler()
  const bx = V(), by = V(), bz = V()
  const place = (b, out) => out.setFromMatrixPosition(b.matrixWorld)
  // One arm or leg: the middle joint bends towards `out`, the end comes to `goal`.
  function limb(upper, lower, end, goal, out, weight) {
    const scale = root.scale.y
    upper.parent.updateWorldMatrix(true, false)
    upper.parent.getWorldQuaternion(parent)
    from.copy(upper.position).applyMatrix4(upper.parent.matrixWorld)
    const a = lower.position.length() * scale, c = end.position.length() * scale
    axis.subVectors(goal, from)
    const d = clamp(axis.length(), Math.abs(a - c) + 0.01, a + c - 0.002)
    axis.normalize()
    const along = (a * a - c * c + d * d) / (2 * d)
    pole.copy(out).addScaledVector(axis, -axis.dot(out)).normalize()
    elbow.copy(from).addScaledVector(axis, along).addScaledVector(pole, sqrt(max(0, a * a - along * along)))
    to.copy(from).addScaledVector(axis, d)
    local.subVectors(elbow, from).normalize().applyQuaternion(q.copy(parent).invert())
    turn.setFromUnitVectors(hold.copy(lower.position).normalize(), local)
    upper.quaternion.slerp(turn, weight)
    upper.updateWorldMatrix(false, false)
    upper.getWorldQuaternion(parent)
    from.copy(lower.position).applyMatrix4(upper.matrixWorld)
    local.subVectors(to, from).normalize().applyQuaternion(q.copy(parent).invert())
    turn.setFromUnitVectors(hold.copy(end.position).normalize(), local)
    lower.quaternion.slerp(turn, weight)
    lower.updateWorldMatrix(false, false)
    lower.getWorldQuaternion(parent)
    return from.copy(end.position).applyMatrix4(lower.matrixWorld)
  }
  // Turns a joint so that it stands in the world as `wanted`.
  function stand(b, wanted, weight) {
    b.parent.getWorldQuaternion(parent)
    b.quaternion.slerp(turn.copy(parent.invert()).multiply(wanted), weight)
    b.updateWorldMatrix(false, true)
  }
  const flat = new T.Quaternion(), wrist = V(), away = V(), tip = V(), shoulder = V()
  const feet = [V(), V()], idle = [V(), V()]
  // hand: { at, normal, along (where the fingers point), weight, curl }
  function lay(sign, hand) {
    const s = sign > 0 ? '_L' : '_R', w = hand.weight
    if (w <= 0.001) return
    place(named['UpperArm' + s], shoulder)
    const n = hand.normal
    // The fingers point away from him, over the back, and a little to where the hand goes.
    away.subVectors(hand.at, shoulder).setY(0).normalize().multiplyScalar(0.8)
    if (hand.along) away.addScaledVector(hand.along, 0.55)
    away.addScaledVector(n, -away.dot(n)).normalize()
    wrist.copy(hand.at).addScaledVector(n, thick).addScaledVector(away, -palm)
    side.set(cos(group.rotation.y), 0, -sin(group.rotation.y)).multiplyScalar(sign * 0.75).addScaledVector(up, -1)
    limb(named['UpperArm' + s], named['LowerArm' + s], named['Hand' + s], wrist, side, w)
    // The palms look inwards and a little back, see hands() in playerArms.js.
    bx.copy(n).multiplyScalar(sign > 0 ? 1 : -1)
    by.copy(away).negate()
    bz.crossVectors(bx, by).normalize()
    basis.makeBasis(bx, by, bz)
    stand(named['Hand' + s], q.setFromRotationMatrix(basis).multiply(sign > 0 ? twistLeft : twistRight).clone(), w)
  }
  const state = { weight: 0, deep: 0, lean: 0.5 }
  // His walk moves the figure as a whole and never puts the hips back.
  const { y: hipsHigh, z: hipsBack } = named.Hips.position
  return {
    state,
    rest: () => named.Hips.position.setY(hipsHigh).setZ(hipsBack),
    // weight: 0 stands, 1 kneels. deep: 0 upright on the knee, 1 low on the heel.
    // lean: how far the back is bent. face: where he looks. smile: 0 to 1.
    apply({ weight, deep = 0.3, lean = 0.5, onKnee, right, face, smile = 0, dt = 0.016 }) {
      state.deep = damp(state.deep, deep, 4, dt)
      state.lean = damp(state.lean, lean, 4, dt)
      const w = smooth(weight), yaw = group.rotation.y, s = sin(yaw), c = cos(yaw)
      this.rest()
      if (w <= 0.001) return
      group.updateWorldMatrix(true, false)
      player.obj.updateWorldMatrix(false, false)
      root.updateWorldMatrix(false, true)
      const floor = group.position.y
      place(named.Foot_L, idle[0])
      place(named.Foot_R, idle[1])
      // The hips go down and back, the back leans forward.
      const hips = named.Hips, high = 0.445 - 0.115 * state.deep, back = -0.2 - 0.06 * state.deep
      place(hips, from)
      const drop = smooth(weight * 1.05)
      const target = tip.set(group.position.x + s * back, floor + high, group.position.z + c * back)
      from.lerp(target, drop)
      root.worldToLocal(from)
      hips.position.copy(from)
      hips.quaternion.slerp(turn.setFromEuler(euler.set(0.16 + 0.2 * state.lean, 0, 0)), w)
      // Up and down he leans a little more than he does below.
      const bow = state.lean + 0.55 * sin(PI * w) * (1 - state.lean * 0.5)
      named.Spine.quaternion.slerp(turn.setFromEuler(euler.set(0.06 + 0.5 * bow, 0, 0)), w)
      named.Chest.quaternion.slerp(turn.setFromEuler(euler.set(0.02 + 0.42 * bow, 0, 0)), w)
      hips.updateWorldMatrix(false, true)
      // The left foot stands in front, the right knee touches the ground behind it.
      const put = (out, x, y, z) => out.set(group.position.x + c * x + s * z, floor + y, group.position.z - s * x + c * z)
      put(feet[0], 0.115, 0.1, 0.17)
      put(feet[1], -0.13, 0.175, -0.5)
      ahead.set(s, 0, c)
      for (const [i, k] of [[0, '_L'], [1, '_R']]) {
        const step = smooth(weight * 1.6 - (i ? 0 : 0.35)), foot = feet[i]
        foot.lerpVectors(idle[i], hold.copy(foot), step)
        foot.y += 0.05 * sin(PI * step)
        pole.set(0, 0, 0)
        const out = side.set(c, 0, -s).multiplyScalar(i ? -0.12 : 0.22).add(ahead)
        if (i) out.addScaledVector(up, -0.9 * w)
        limb(named['UpperLeg' + k], named['LowerLeg' + k], named['Foot' + k], foot.clone(), out.clone(), min(1, w * 5))
        // One sole lies flat, the other foot stands on its tip.
        euler.set(i ? 1.2 * step : 0, yaw, 0, 'YXZ')
        stand(named['Foot' + k], flat.setFromEuler(euler).clone(), min(1, w * 5))
        euler.order = 'XYZ'
      }
      if (onKnee) {
        // The other hand lies on the knee that is up.
        place(named.LowerLeg_L, onKnee.at)
        onKnee.at.x -= s * 0.035
        onKnee.at.z -= c * 0.035
        onKnee.at.y += 0.058
        onKnee.normal.set(s * 0.3, 0.954, c * 0.3)
        lay(1, onKnee)
      }
      if (right) lay(-1, right)
      if (face) {
        const head = named.Head
        head.parent.getWorldQuaternion(parent)
        place(head, from)
        from.y += 0.12
        local.subVectors(face, from).normalize().applyQuaternion(parent.invert())
        euler.set(clamp(-asin(clamp(local.y, -1, 1)), -0.6, 0.55), clamp(atan2(local.x, local.z), -0.95, 0.95), 0, 'YXZ')
        head.quaternion.slerp(turn.setFromEuler(euler), w)
        euler.order = 'XYZ'
      }
      if (smile) player.expression.w = max(player.expression.w, smile * w)
      player.fitSleeves?.()
    },
    // How far the hand of this side gets from its shoulder.
    reach: () => (named.LowerArm_R.position.length() + named.Hand_R.position.length()) * root.scale.y + palm * 0.8,
    shoulder: (sign, out) => place(named[sign > 0 ? 'UpperArm_L' : 'UpperArm_R'], out),
    hand: (sign) => named[sign > 0 ? 'Hand_L' : 'Hand_R'],
    distance: (a, b) => hypot(a.x - b.x, a.z - b.z),
  }
}
