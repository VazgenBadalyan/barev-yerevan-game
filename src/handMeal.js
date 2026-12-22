import * as T from 'three'
import { mealSound } from './sound.js'

// In camera space, the plate stays low while the serving moves toward the mouth.
// This stays attached to the live street or hall, so passers-by keep moving.
export function handMeal(scene, grill = false) {
  const root = new T.Group()
  scene.add(root)
  root.visible = false
  const mats = new Map()
  function part(parent, shape, color, x, y, z) {
    if (!mats.has(color)) mats.set(color, new T.MeshStandardMaterial({ color, roughness: 0.55 }))
    const mesh = new T.Mesh(shape, mats.get(color))
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }
  const disk = (p, r, h, c, y) => part(p, new T.CylinderGeometry(r, r * 0.91, h, 52), c, 0, y, 0)
  const ring = (p, r, w, c, y) => {
    const o = part(p, new T.TorusGeometry(r, w, 7, 48), c, 0, y, 0)
    o.rotation.x = Math.PI / 2
    return o
  }
  const plate = new T.Group(),
    cup = new T.Group(),
    pieces = []
  root.add(plate, cup)
  // The fork follows the current bite from the rim all the way to the camera.
  const fork = new T.Group()
  plate.add(fork)
  const steel = 0xd2d5d0
  part(fork, new T.BoxGeometry(0.014, 0.006, 0.224), steel, 0, 0.002, 0.143)
  part(fork, new T.BoxGeometry(0.028, 0.008, 0.152), 0x823e20, 0, 0.002, 0.231)
  part(fork, new T.BoxGeometry(0.031, 0.005, 0.022), steel, 0, 0.002, 0.032)
  for (let k = 0; k < 4; k++)
    part(fork, new T.BoxGeometry(0.003, 0.004, 0.039), steel, (k - 1.5) * 0.008, 0, 0.003)
  fork.rotation.y = 0.85
  fork.rotation.x = 0.21
  disk(plate, 0.112, 0.012, 0xf7eee2, 0)
  ring(plate, 0.108, 0.005, 0x085568, 0.006)
  ring(plate, 0.098, 0.0016, 0xb98a42, 0.008)
  for (let i = 0; i < 3; i++) {
    const p = new T.Group()
    plate.add(p)
    pieces.push(p)
    if (grill) {
      // Uneven grilled cubes with a seared edge, red onion and herbs.
      const meat = new T.BoxGeometry(0.054, 0.046, 0.051, 4, 3, 4)
      const pos = meat.attributes.position
      const v = new T.Vector3(), core = new T.Vector3()
      const limit = new T.Vector3(0.018, 0.014, 0.016)
      const min = limit.clone().negate()
      for (let j = 0; j < pos.count; j++) {
        v.fromBufferAttribute(pos, j)
        const rough = Math.sin(180 * v.x + 241 * v.z + 81 * v.y + i)
        core.copy(v).clamp(min, limit)
        v.sub(core).setLength(0.009 + 0.0018 * rough).add(core)
        pos.setXYZ(j, v.x, v.y, v.z)
      }
      meat.computeVertexNormals()
      part(p, meat, [0x974222, 0xc5642f, 0x813914][i], 0, 0.03, 0)
      for (let j = -1; j <= 1; j++) {
        const char = part(p, new T.BoxGeometry(0.004, 0.002, 0.039), 0x411a11, j * 0.012, 0.053, 0)
        char.rotation.y = 0.23
      }
      ring(p, 0.018, 0.002, 0xe6b3b6, 0.057)
      for (let j = 0; j < 5; j++)
        part(
          p,
          new T.OctahedronGeometry(0.005),
          0x427528,
          0.018 * Math.cos(j * 2),
          0.058,
          0.018 * Math.sin(j * 2),
        )
    } else {
      part(p, new T.BoxGeometry(0.053, 0.034, 0.066), 0xe9b56c, 0, 0.025, 0)
      part(p, new T.BoxGeometry(0.054, 0.013, 0.067), 0xa77642, 0, 0.024, 0)
      part(p, new T.BoxGeometry(0.055, 0.008, 0.067), 0xd68c33, 0, 0.042, 0)
      for (let j = -2; j <= 2; j++) {
        const ridge = part(
          p,
          new T.BoxGeometry(0.004, 0.003, 0.055),
          j % 2 ? 0xf3be5f : 0xa4551e,
          j * 0.009,
          0.046,
          0,
        )
        ridge.rotation.y = 0.154
      }
    }
    p.position.set((i - 1) * 0.059, 0, i === 1 ? -0.028 : 0.013)
    p.rotation.y = 0.22 * i - 0.22
  }
  cup.visible = !grill
  disk(cup, 0.049, 0.084, 0xfbf1df, 0)
  ring(cup, 0.048, 0.003, 0xe4bb69, 0.042)
  ring(cup, 0.047, 0.003, 0x095e6b, 0.026)
  const coffee = disk(cup, 0.045, 0.002, 0x35180f, 0.044)
  const foam = ring(cup, 0.042, 0.0025, 0xc08450, 0.045)
  const handle = part(cup, new T.TorusGeometry(0.025, 0.005, 9, 24), 0xffecd4, 0.053, 0, 0)
  handle.scale.x = 0.82
  let last = -1
  return {
    root,
    render(camera, age) {
      root.visible = true
      const duration = grill ? 7.8 : 12.5
      const scale = Math.min(1, camera.aspect * 1.1)
      root.position.copy(camera.position)
      root.quaternion.copy(camera.quaternion)
      root.scale.setScalar(scale)
      const f = Math.min(1, age * 2, (duration - age) * 2)
      const drop = (1 - f) * 0.32
      plate.position.set(grill ? 0 : -0.083, -0.149 - drop + 0.004 * Math.sin(age * 2), -0.46)
      plate.rotation.x = grill ? 0.37 : 0.246
      const stamps = grill ? [1.43, 3.71, 6.26] : [1.62, 6.43, 10.73]
      const rise = (t) => Math.max(0, Math.min(1, 1.48 - Math.abs(age - t) * 1.57))
      let cue = 0
      fork.visible = false
      pieces.forEach((p, i) => {
        const t = stamps[i],
          a = rise(t)
        p.visible = age < t + 0.17
        p.position.y = a * 0.109
        p.position.x = (i - 1) * 0.059 * (1 - a) + (grill ? 0 : 0.083) * a
        p.position.z = (i === 1 ? -0.028 : 0.013) + a * 0.315
        p.scale.setScalar(1 - 0.86 * T.MathUtils.smoothstep(age, t - 0.06, t + 0.18))
        const distance = Math.abs(age - t)
        if (distance < 1.16) {
          fork.visible = true
          fork.position.copy(p.position)
          fork.position.y += 0.04 + 0.066 * T.MathUtils.smoothstep(distance, 0.82, 1.15)
          fork.rotation.y = 0.74 + 0.36 * a
          fork.rotation.x = 0.14 + 0.33 * a
          fork.position.x += 0.39 * T.MathUtils.smoothstep(distance, 0.89, 1.15)
        }
        if (age >= t) cue++
      })
      const lift = Math.max(rise(3.91), rise(8.64))
      cup.position.set(0.102 * (1 - lift), -0.109 - drop + 0.059 * lift, -0.42 + 0.264 * lift)
      cup.rotation.x = 0.24 + 0.44 * lift
      const sips = Number(age > 3.91) + Number(age > 8.64)
      coffee.scale.x = coffee.scale.z = 1 - 0.16 * sips
      foam.visible = !sips
      if (!grill) cue += sips
      if (cue !== last && cue) mealSound(!grill && cue % 2 === 0 ? 'sip' : 'plate')
      last = cue
    },
  }
}
