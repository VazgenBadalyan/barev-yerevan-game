// The night of the second firing: Mane and you at the windows, two small cups of coffee and
// the lights of the city. The painters have gone home.
import * as T from 'three'

const { sin, PI } = Math
const { smoothstep: fade } = T.MathUtils
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)

export function vaseEvening(kit, scene) {
  const { room } = kit, { mane, fill } = room, me = { x: -0.42, y: 0, z: -4.62, yaw: -1.2 }, other = { x: -1.24, z: -4.7, yaw: 1.05 }
  const white = new T.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.16, envMap: room.env }), brown = new T.MeshStandardMaterial({ color: 0x20100a, roughness: 0.2 })
  const wall = new T.LatheGeometry([[0, 0.002], [0.016, 0], [0.018, 0.003], [0.0235, 0.02], [0.027, 0.045], [0.0275, 0.052], [0.0262, 0.052], [0.0245, 0.042], [0.02, 0.01], [0, 0.008]].map(([r, y]) => new T.Vector2(r, y)), 28), top = new T.CircleGeometry(0.0245, 24), ring = new T.TorusGeometry(0.0105, 0.0026, 8, 18)
  function cup() {
    const g = new T.Group(), coffee = new T.Mesh(top, brown), ear = new T.Mesh(ring, white)
    coffee.rotation.x = -PI / 2
    coffee.position.y = 0.042
    ear.position.set(0.029, 0.028, 0)
    g.add(new T.Mesh(wall, white), coffee, ear)
    for (const o of g.children) o.castShadow = true
    return g
  }
  const mine = cup(), hers = cup(), home = {}, at = V(), turn = new T.Quaternion(), others = room.crowd.people.filter((q) => q !== mane)
  // The light for people comes from the window by day. At night it comes softly from the lamps
  // in the room behind the camera, or one would not see their faces.
  const byDay = fill.position.clone(), byNight = V(0.6, 1.5, 3), warm = new T.Color(0.5, 0.41, 0.33)
  let on = false
  // Now and then a sip, not both at once.
  const sip = (t) => {
    const k = ((t % 6.4) - 3.4) / 2.6
    return k > 0 && k < 1 ? sin(k * PI) ** 0.6 : 0
  }
  function begin() {
    on = true
    scene.add(mine)
    const { body } = mane
    Object.assign(home, { at: body.pos.clone(), home: mane.home, pose: mane.pose, solid: mane.solid, posed: mane.posed })
    mane.posed = null
    body.pos.set(other.x, 0, other.z)
    mane.home = PI - other.yaw
    mane.solid = false
    body.bones.Hand_R.add(hers)
    hers.position.set(-0.006, -0.088, 0.036)
    for (const q of others) q.hidden = true
  }
  const self = {
    me, from: V(-0.72, 1.52, -2.35), near: V(-0.8, 1.52, -2.75), to: V(-0.83, 1.42, -4.8),
    // Before the black: Mane puts down what is in her hands.
    ready: () => mane.holds?.(false),
    live(dt, t) {
      const { body } = mane, hour = room.hour, dark = 1 - fade(hour, 0.22, 0.36) * (1 - fade(hour, 0.68, 0.84))
      if (!on) begin()
      fill.position.copy(byNight)
      fill.color.lerp(warm, 0.75 * dark)
      fill.intensity = 1.3 + 1.9 * dark
      // What they hold is only hidden when they are looked at once more.
      for (const q of others) if (q.body.group.visible) {
        q.body.group.visible = false
        q.posed?.(q, 0, t)
      }
      body.group.rotation.y = PI - other.yaw
      const a = sip(t), b = sip(t + 3.1), { bones } = body
      bones.UpperArm_R.rotation.set(-0.22 - 0.62 * b, 0, 0.1)
      bones.LowerArm_R.rotation.set(-1.42 - 0.72 * b, 0, -0.42)
      bones.Fingers_R?.rotation.set(-0.9, 0, 0)
      bones.UpperArm_L.rotation.set(-0.28, 0, 0.06)
      bones.LowerArm_L.rotation.set(-1.25, 0, -0.75)
      body.root.updateWorldMatrix(true, true)
      // Level in the hand, however the arm is held.
      hers.quaternion.copy(bones.Hand_R.getWorldQuaternion(turn)).invert()
      at.copy(kit.at(me, 0.3, -0.1, 1.17)).lerp(kit.at(me, 0.185, -0.012, 1.455), a)
      mine.position.copy(at)
      mine.rotation.y = PI - me.yaw + 2.4
      kit.body({
        bow: 0.02, face: V(other.x, 1.52, other.z), smile: 0.38,
        R: { at: V().copy(at).add(kit.way(me, -0.004, -0.029, 0.03)), normal: kit.way(me, -0.15, -1, 0.1), along: kit.way(me, 0.86, 0.42, 0.16), touch: [0.012, -0.045, 0.1], mix: { hold: 0.62, cup: 0.38 }, elbow: [0.5, -1, -0.2], quick: 20 },
      }, dt)
    },
    end() {
      if (!on) return
      on = false
      fill.position.copy(byDay)
      mine.removeFromParent()
      hers.removeFromParent()
      for (const q of others) q.hidden = false
      mane.body.pos.copy(home.at)
      Object.assign(mane, { home: home.home, pose: home.pose, solid: home.solid, posed: home.posed })
      mane.body.group.rotation.y = home.home
      mane.holds?.(true)
    },
    free() {
      self.end()
      mane.holds?.(true)
      for (const o of [wall, top, ring, white, brown]) o.dispose()
    },
  }
  return self
}
