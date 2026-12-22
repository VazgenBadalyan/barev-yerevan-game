import { Matrix4, Quaternion, Vector3, MathUtils } from 'three'

// Aram faces +Z. His right shoulder is on the negative X side of the chest.
// Build frames from the lengths and axes of his relaxed scan, including
// its slightly bent elbow. Only the three local rotations are animated.
export function greetingRig(bones) {
  const [arm, forearm, hand] = bones.slice(7, 10)
  const x = new Vector3(),
    y = new Vector3(),
    z = new Vector3()
  const frame = new Matrix4()
  const q = () => new Quaternion()
  const upper = q(),
    lower = q(),
    palm = q(),
    local = q()
  function byArm(direction, forward, rotation) {
    y.copy(direction).normalize().negate()
    x.crossVectors(y, forward).normalize()
    z.crossVectors(x, y)
    return rotation.setFromRotationMatrix(frame.makeBasis(x, y, z))
  }
  function byPalm(direction, normal, rotation) {
    y.copy(direction).normalize().negate()
    z.crossVectors(normal, y).normalize()
    x.crossVectors(y, z)
    return rotation.setFromRotationMatrix(frame.makeBasis(x, y, z))
  }
  const forward = new Vector3(0, 0, 1),
    right = new Vector3(1, 0, 0)
  const bindArm = byArm(forearm.position, forward, q()).invert()
  const bindElbow = byPalm(hand.position, right, q()).invert()
  const bindHand = byPalm(new Vector3(0.079, -1, 0.189), new Vector3(0.87, 0, -0.49), q()).invert()
  const bicep = new Vector3(),
    radius = new Vector3(),
    fingers = new Vector3(),
    normal = new Vector3()
  let progress = 0,
    age = 0
  return (dt, active, ready = 0) => {
    if (!progress && !active) return 0
    age += dt
    progress = MathUtils.clamp(progress + dt * (active ? 2.25 : -2.66), 0, 1)
    if (!progress) {
      age = 0
      return 0
    }
    const fade = MathUtils.smoothstep(progress, 0, 1) * (1 - MathUtils.smoothstep(ready, 0, 0.48))
    const beat = 2 * Math.PI * 1.53 * (age - 0.48)
    const swing = Math.sin(beat) * MathUtils.smoothstep(age, 0.39, 0.66)
    const breath = Math.sin(beat * 0.5)
    bicep.set(-0.69, -0.445 + 0.037 * breath, 0.57)
    radius.set(0.07 + 0.173 * swing, 0.929, 0.362 + 0.042 * breath)
    fingers.set(0.081 + 0.423 * Math.sin(beat - 0.34) * MathUtils.smoothstep(age, 0.4, 0.67), 1, 0.093)
    byArm(bicep, radius, upper).multiply(bindArm)
    byPalm(radius, normal.set(0.46, 0, 1), lower).multiply(bindElbow)
    byPalm(fingers, normal.set(0.13, 0.012, 1), palm).multiply(bindHand)
    // Blend with the current stride and convert the two child frames back
    // to parent space. The arm never inherits a second copy of the swing.
    arm.quaternion.slerp(upper, fade)
    forearm.quaternion.slerp(local.copy(upper).invert().multiply(lower), fade)
    hand.quaternion.slerp(local.copy(lower).invert().multiply(palm), fade)
    return fade
  }
}
