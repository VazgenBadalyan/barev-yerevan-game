import * as T from 'three'
import { V, clamp, mesh, std } from './engine.js'
import { blaster } from './waterKit.js'

function makeSprayer(parent) {
  const unit = new T.Group()
  parent.add(unit)
  const prop = mesh(
    blaster(),
    std(0xffffff, { vertexColors: true, roughness: 0.37 }),
    0,
    0.02,
    0.015,
    true,
    unit,
  )
  prop.scale.setScalar(0.76)
  const tip = new T.Object3D()
  tip.position.z = 0.392
  prop.add(tip)
  return { unit, tip }
}

// Solve the two arm chains in the character's local frame. Each elbow follows
// an outward/downward pole, preserving both limb lengths through the transition.
export function aimRig(root, bones) {
  const { unit, tip } = makeSprayer(root)
  const torsoPose = new T.Quaternion(),
    torsoOffset = V(),
    q = new T.Quaternion(),
    inv = new T.Quaternion()
  const axis = V(),
    pole = V(),
    local = V(),
    elbow = V()
  function reach(b, goal, weight, side, tilt) {
    const upper = bones[b],
      lower = bones[b + 1],
      hand = bones[b + 2]
    const origin = upper.position.clone().applyQuaternion(torsoPose).add(torsoOffset)
    axis.subVectors(goal, origin)
    const a = lower.position.length(),
      c = hand.position.length()
    const d = clamp(axis.length(), 0.08, a + c - 0.001)
    axis.normalize()
    const along = (a * a - c * c + d * d) / (2 * d)
    pole.set(side * 0.67, -1, -0.08)
    pole.addScaledVector(axis, -axis.dot(pole)).normalize()
    elbow
      .copy(origin)
      .addScaledVector(axis, along)
      .addScaledVector(pole, Math.sqrt(Math.max(0, a * a - along * along)))
    inv.copy(torsoPose).invert()
    local.subVectors(elbow, origin).normalize().applyQuaternion(inv)
    q.setFromUnitVectors(lower.position.clone().normalize(), local)
    upper.quaternion.slerp(q, weight)
    inv.premultiply(q.invert())
    local.subVectors(goal, elbow).normalize().applyQuaternion(inv)
    q.setFromUnitVectors(hand.position.clone().normalize(), local)
    lower.quaternion.slerp(q, weight)
    inv.premultiply(q.invert())
    q.setFromEuler(new T.Euler(-0.43 - tilt, side * -0.16, side * 0.27, 'YXZ')).premultiply(inv)
    hand.quaternion.slerp(q, weight)
  }
  const matrix = new T.Matrix4()
  function pose(amount, tilt, kick, lowering, side) {
    unit.visible = amount > 0.035
    if (!unit.visible) return
    matrix.identity()
    for (let i = 0; i <= 2; i++) {
      bones[i].updateMatrix()
      matrix.multiply(bones[i].matrix)
    }
    torsoPose.setFromRotationMatrix(matrix)
    torsoOffset.setFromMatrixPosition(matrix)
    kick *= 0.24
    const angle = clamp(tilt, -0.93, 0.85) + kick * 0.092 - 0.72 * lowering
    const length = 0.464 - 0.05 * kick - 0.125 * lowering
    const y = 0.605 + Math.sin(angle) * length + 0.017 * kick - 0.043 * lowering
    const z = -0.025 + Math.cos(angle) * length
    const reachSide = -0.116 * side
    reach(7, V(reachSide - 0.057, y - 0.026, z + 0.055), amount, -1, angle)
    reach(4, V(reachSide + 0.029, y - 0.044, z + 0.024 - 0.035 * lowering), amount, 1, angle)
    // Follow the wrist as the arms come up and settle.
    for (let i = 7; i <= 9; i++) {
      bones[i].updateMatrix()
      matrix.multiply(bones[i].matrix)
    }
    unit.position.setFromMatrixPosition(matrix)
    unit.position.add(V(0.046, 0.025, 0.048).applyAxisAngle(V(1, 0, 0), -angle))
    unit.rotation.set(-angle, 0.027, -0.31 * lowering, 'YXZ')
    unit.scale.setScalar(Math.min(1, amount * 2))
  }
  function shoot(weight, lift) {
    unit.visible = false
    matrix.identity()
    for (let j = 0; j < 3; j++) {
      bones[j].updateMatrix()
      matrix.multiply(bones[j].matrix)
    }
    torsoPose.setFromRotationMatrix(matrix)
    torsoOffset.setFromMatrixPosition(matrix)
    for (const side of [-1, 1]) {
      const goal = V(0.126 * side, 0.643 + 0.338 * lift, 0.334 - 0.115 * lift)
      reach(side > 0 ? 4 : 7, goal, weight, side, 0.42 + 0.36 * lift)
    }
  }
  return { pose, tip, shoot }
}
