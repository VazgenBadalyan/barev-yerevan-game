// The body at work: sits at the wheel or at the table, or stands before the kiln, bends as
// far as needed, and puts both hands exactly where the clay is. It runs after player.move,
// which has set the figure of hero.js to standing.
import * as T from 'three'
const { clamp, damp } = T.MathUtils
const { sin, cos, sqrt, max, abs, atan2, asin } = Math
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)

// The place on a hand that touches, in the measures of workClothes.js: x to the thumb,
// y to the back of the hand, z to the fingertips.
export const touch = {
  palm: [0, -0.026, 0.05],
  fingers: [0.004, -0.03, 0.112],
  tips: [0.012, -0.062, 0.128],
  pinch: [0.026, -0.064, 0.112],
  // The point of the brush, see brush() below.
  brush: [0.0185, -0.1, 0.1375],
}

export function craftPose(player, clothes) {
  const { named, bones, group } = player, root = bones[0].parent
  const axis = V(), pole = V(), elbow = V(), local = V(), from = V(), to = V(), hold = V(), wrist = V(), out = V(), goal = V()
  const parent = new T.Quaternion(), q = new T.Quaternion(), turn = new T.Quaternion(), wanted = new T.Quaternion(), basis = new T.Matrix4(), euler = new T.Euler(0, 0, 0, 'YXZ')
  const bx = V(), by = V(), bz = V(), high = named.Hips.position.y, back = named.Hips.position.z
  const inHand = { L: clothes.hands.L.quaternion.clone().invert(), R: clothes.hands.R.quaternion.clone().invert() }
  // The middle joint bends towards `pole`, the end comes to `goal`.
  function limb(upper, lower, end, goal, towards, weight) {
    const scale = root.scale.y
    upper.parent.updateWorldMatrix(true, false)
    upper.parent.getWorldQuaternion(parent)
    from.copy(upper.position).applyMatrix4(upper.parent.matrixWorld)
    const a = lower.position.length() * scale, c = end.position.length() * scale
    axis.subVectors(goal, from)
    // Never quite stretched.
    const far = axis.length(), d = clamp(far, abs(a - c) + 0.01, (a + c) * 0.985)
    axis.normalize()
    const along = (a * a - c * c + d * d) / (2 * d)
    pole.copy(towards).addScaledVector(axis, -axis.dot(towards)).normalize()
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
    lower.updateWorldMatrix(false, true)
    return far - d
  }
  function stand(b, world, weight) {
    b.parent.getWorldQuaternion(parent)
    b.quaternion.slerp(turn.copy(parent.invert()).multiply(world), weight)
    b.updateWorldMatrix(false, true)
  }
  const body = (x, y, z, to) => {
    const s = sin(group.rotation.y), c = cos(group.rotation.y)
    return to.set(c * x + s * z, y, -s * x + c * z)
  }
  // hand: { at, normal (from the clay to the back of the hand), along (where the fingers
  // point), touch, elbow: [out, up, ahead], weight }
  function lay(k, hand) {
    const sign = k === 'L' ? 1 : -1, w = hand.weight ?? 1
    if (w <= 0.001) return 0
    by.copy(hand.normal).normalize()
    bz.copy(hand.along).addScaledVector(by, -by.dot(hand.along)).normalize()
    bx.crossVectors(by, bz)
    wanted.setFromRotationMatrix(basis.makeBasis(bx, by, bz))
    const [x, y, z] = hand.touch ?? touch.palm, scale = root.scale.y
    wrist.copy(hand.at).addScaledVector(bx, x * sign * scale).addScaledVector(by, -y * scale).addScaledVector(bz, -z * scale)
    const [side, up, ahead] = hand.elbow ?? [0.8, -0.7, -0.15]
    body(side * sign, up, ahead, out)
    const short = limb(named['UpperArm_' + k], named['LowerArm_' + k], named['Hand_' + k], wrist, out.clone(), w)
    stand(named['Hand_' + k], wanted.multiply(inHand[k]), w)
    return short
  }
  const now = { bow: 0, side: 0, sink: 0, turn: 0 }
  let fresh = true
  const self = {
    now,
    // The next picture starts in its pose and does not glide into it.
    cut: () => (fresh = true),
    rest() {
      named.Hips.position.setY(high).setZ(back)
    },
    // seat: how high the chair is, or nothing for standing. bow: how far the back is bent.
    // side: leaning to the left (+) or right. twist: the chest turned to the left (+).
    // feet: two places on the ground, from the middle of the body. face: where he looks.
    apply({ seat, bow = 0.2, side = 0, twist = 0, sink = 0, feet, L, R, face, smile = 0, dt = 0.016 }) {
      const k = fresh ? 99 : 5
      now.bow = damp(now.bow, bow, k, dt)
      now.side = damp(now.side, side, k, dt)
      now.turn = damp(now.turn, twist, k, dt)
      now.sink = damp(now.sink, sink, k, dt)
      fresh = false
      self.rest()
      const hips = named.Hips, floor = group.position.y
      group.updateWorldMatrix(true, false)
      player.obj.updateWorldMatrix(false, false)
      root.updateWorldMatrix(false, true)
      if (seat || now.sink) {
        from.setFromMatrixPosition(hips.matrixWorld)
        if (seat) from.y = floor + seat + 0.075
        else {
          // Bent knees: the hips go a little down and back.
          from.y -= now.sink
          from.add(body(0, 0, -now.sink * 0.6, hold))
        }
        hips.position.copy(root.worldToLocal(from))
      }
      // Sitting, the pelvis tips a little; the back does the rest.
      const b = now.bow
      hips.quaternion.setFromEuler(euler.set(b * 0.3, 0, now.side * -0.2))
      named.Spine.quaternion.setFromEuler(euler.set(b * 0.36, now.turn * 0.4, now.side * -0.4))
      named.Chest.quaternion.setFromEuler(euler.set(b * 0.34, now.turn * 0.6, now.side * -0.4))
      hips.updateWorldMatrix(false, true)
      if (seat || now.sink || feet) for (const [i, k2] of [[0, 'L'], [1, 'R']]) {
        const sign = i ? -1 : 1, [x, y, z, tip = 0, open = 0.1] = feet?.[i] ?? (seat ? [sign * 0.17, 0.1, 0.36] : [sign * 0.12, 0.1, 0])
        body(x, y, z, goal).add(group.position)
        // Knees go up and apart when one sits, forward when one stands.
        body(sign * (seat ? 0.34 : 0.1), seat ? 0.7 : 0, 1, out)
        limb(named['UpperLeg_' + k2], named['LowerLeg_' + k2], named['Foot_' + k2], goal, out.clone(), 1)
        wanted.setFromEuler(euler.set(tip, group.rotation.y + sign * open, 0))
        stand(named['Foot_' + k2], wanted, 1)
      }
      if (face) {
        const head = named.Head
        head.parent.getWorldQuaternion(parent)
        from.setFromMatrixPosition(head.matrixWorld)
        from.y += 0.12
        local.subVectors(face, from).normalize().applyQuaternion(parent.invert())
        turn.setFromEuler(euler.set(clamp(-asin(clamp(local.y, -1, 1)), -0.6, 0.62), clamp(atan2(local.x, local.z), -0.95, 0.95), 0))
        head.quaternion.copy(turn)
        head.updateWorldMatrix(false, true)
      }
      const short = [L ? lay('L', L) : 0, R ? lay('R', R) : 0]
      if (player.expression) player.expression.x = max(player.expression.x, smile)
      clothes.fit()
      return short
    },
  }
  return self
}

// A round brush with a long soft point, as calligraphers use it. It hangs in the right hand.
export function brush(hand) {
  const g = new T.Group(), tip = V(...touch.brush), web = V(0.0435, 0.013, 0.067), dir = web.clone().sub(tip).normalize()
  const lathe = (pts, n = 14) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), n)
  const wood = new T.MeshStandardMaterial({ color: 0x6b2f1c, roughness: 0.35 }), metal = new T.MeshStandardMaterial({ color: 0xc8b27a, metalness: 0.9, roughness: 0.3 }), hair = new T.MeshStandardMaterial({ color: 0x2a1c3c, roughness: 0.5 })
  const add = (geometry, material) => {
    const m = new T.Mesh(geometry, material)
    m.castShadow = true
    g.add(m)
    return m
  }
  const point = add(lathe([[0, 0], [0.0006, 0.002], [0.0016, 0.007], [0.0026, 0.013], [0.0029, 0.018], [0.0024, 0.023]]), hair)
  add(lathe([[0.0025, 0.021], [0.0027, 0.0225], [0.003, 0.036], [0.0033, 0.037], [0.0033, 0.039], [0.0029, 0.04]]), metal)
  add(lathe([[0.0028, 0.039], [0.0036, 0.05], [0.0042, 0.075], [0.0037, 0.12], [0.0028, 0.18], [0.0018, 0.212], [0, 0.214]]), wood)
  g.position.copy(tip)
  g.quaternion.setFromUnitVectors(V(0, 1, 0), dir)
  g.visible = false
  hand.add(g)
  return {
    group: g, hair, point,
    // The hairs give way: 0 hovers, 1 pressed down.
    press(k) {
      point.scale.set(1 + 0.5 * k, 1 - 0.16 * k, 1 + 0.25 * k)
      point.position.y = 0.0036 * k
    },
    free() {
      g.removeFromParent()
      for (const m of g.children) {
        m.geometry.dispose()
        m.material.dispose()
      }
    },
  }
}
