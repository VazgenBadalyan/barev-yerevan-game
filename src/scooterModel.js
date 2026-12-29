import * as T from 'three'
import { painted } from './painted.js'

// The scooter somebody rides, seen from close by: the bar steers, the wheels turn and the
// lamps burn. +X is its front, +Z its right side, and it stands on y = 0. The ones at the
// kerb are drawn in streetFurnitureShapes.js and are simpler.
const rubber = 0x17181a, dark = 0x232528, steel = 0x9da2a6, rim = 0x4a4e52
const radius = 0.115
// The steering turns around a tube that leans back.
const rake = 0.19, foot = [0.4, 0.27], tube = 0.94
export const deck = 0.222
// Where the hands hold it, on the part that steers.
export const grips = { y: tube, z: 0.235 }

function wheel() {
  const { put, done } = painted()
  put(new T.TorusGeometry(radius - 0.026, 0.026, 10, 28), rubber)
  put(new T.CylinderGeometry(0.07, 0.07, 0.03, 24), rim, 0, 0, 0, Math.PI / 2)
  put(new T.CylinderGeometry(0.03, 0.03, 0.062, 14), steel, 0, 0, 0, Math.PI / 2)
  // Spokes, so that one sees it turn.
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    put(new T.BoxGeometry(0.05, 0.014, 0.038), steel, 0.05 * Math.cos(a), 0.05 * Math.sin(a), 0, 0, 0, a)
  }
  return done()
}
const plate = (points, wide) => {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  return new T.ExtrudeGeometry(shape, { depth: wide, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -wide / 2)
}
const curved = (points, r) => new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), 14, r, 8)
// Bent over a wheel in the middle of it all, from one angle to another.
const fender = (from, to) => {
  const g = new T.CylinderGeometry(radius + 0.014, radius + 0.014, 0.068, 12, 1, true, 0, to - from)
  return g.rotateX(Math.PI / 2).rotateZ(from + Math.PI / 2)
}

export function scooterModel() {
  const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.2 })
  const plain = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.25, side: T.DoubleSide })
  const white = new T.MeshBasicMaterial({ color: 0xfff6dc }), red = new T.MeshBasicMaterial({ color: 0x9c1410 })
  const group = new T.Group(), front = new T.Group()
  group.name = 'Scooter'
  group.rotation.order = 'YXZ'
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(geometry, material)
    m.position.set(x, y, z)
    m.castShadow = m.receiveShadow = material === paint || material === plain
    parent.add(m)
    return m
  }
  // The board with its battery, and the neck up to the steering.
  const body = painted(), trim = painted()
  body.put(plate([[-0.37, 0.15], [0.24, 0.15], [0.35, 0.2], [0.42, 0.29], [0.395, 0.315], [0.31, 0.21], [-0.37, 0.205]], 0.128), 0xffffff)
  trim.put(new T.BoxGeometry(0.6, 0.007, 0.128), dark, -0.05, 0.2165, 0)
  for (let i = 0; i < 9; i++) trim.put(new T.BoxGeometry(0.012, 0.003, 0.11), 0x3d4043, -0.31 + i * 0.065, 0.2205, 0)
  trim.put(new T.BoxGeometry(0.44, 0.03, 0.1), dark, -0.06, 0.133, 0)
  for (const k of [-1, 1]) {
    body.put(new T.BoxGeometry(0.17, 0.026, 0.012), 0xffffff, -0.41, 0.145, k * 0.048, 0, 0, 0.35)
    trim.put(new T.CylinderGeometry(0.016, 0.016, 0.02, 8), steel, -0.46, radius, k * 0.05, Math.PI / 2)
    // Reflectors.
    trim.put(new T.BoxGeometry(0.06, 0.018, 0.004), 0xe08a1c, 0.2, 0.178, k * 0.0735)
  }
  trim.put(fender(0.5, 2.7), dark, -0.46, radius, 0)
  trim.put(curved([[-0.12, 0.15, -0.05], [-0.16, 0.1, -0.075], [-0.27, 0.085, -0.082]], 0.008), steel)
  add(group, body.done(), paint)
  add(group, trim.done(), plain)
  const stop = add(group, new T.BoxGeometry(0.014, 0.03, 0.05), red, -0.592, 0.16, 0)
  const wheels = [add(group, wheel(), plain, -0.46, radius)]

  // Everything that steers. Its own y runs up the tube.
  front.position.set(foot[0], foot[1], 0)
  const post = painted(), bar = painted()
  post.put(new T.CylinderGeometry(0.023, 0.03, tube, 14), 0xffffff, 0, tube / 2, 0)
  post.put(new T.CylinderGeometry(0.037, 0.037, 0.1, 14), 0xffffff, 0, 0.03, 0)
  bar.put(new T.CylinderGeometry(0.0375, 0.0375, 0.018, 14), dark, 0, 0.086, 0)
  bar.put(new T.CylinderGeometry(0.029, 0.029, 0.05, 12), dark, 0, tube - 0.03, 0)
  bar.put(new T.CylinderGeometry(0.0145, 0.0145, 0.5, 10), dark, 0, tube, 0, Math.PI / 2)
  bar.put(new T.BoxGeometry(0.085, 0.022, 0.056), 0x111214, -0.008, tube + 0.021, 0, 0, 0, 0.3)
  bar.put(new T.BoxGeometry(0.05, 0.003, 0.036), 0x6fd6c0, -0.014, tube + 0.033, 0, 0, 0, 0.3)
  for (const k of [-1, 1]) {
    bar.put(new T.CylinderGeometry(0.019, 0.019, 0.115, 12), rubber, 0, tube, k * grips.z, Math.PI / 2)
    bar.put(new T.CylinderGeometry(0.023, 0.023, 0.008, 12), rubber, 0, tube, k * (grips.z + 0.06), Math.PI / 2)
    // Brake levers, and a cable down to the tube.
    bar.put(curved([[0.012, tube, k * 0.15], [0.042, tube - 0.008, k * 0.17], [0.05, tube - 0.014, k * 0.27]], 0.0055), steel)
    bar.put(curved([[0.02, tube, k * 0.14], [0.07, tube + 0.01, k * 0.07], [0.05, tube - 0.1, k * 0.012], [0.026, tube - 0.24, 0]], 0.0045), rubber)
  }
  bar.put(new T.BoxGeometry(0.04, 0.05, 0.045), dark, 0.035, tube - 0.075, 0)
  // The fork stands straight over the wheel.
  const hub = new T.Vector3(0.46 - foot[0], radius - foot[1], 0).applyAxisAngle(new T.Vector3(0, 0, 1), -rake)
  for (const k of [-1, 1]) post.put(curved([[0, 0, k * 0.022], [hub.x * 0.45, hub.y * 0.4, k * 0.044], [hub.x, hub.y, k * 0.046]], 0.011), 0xffffff)
  bar.put(fender(0.35, 2.3), dark, hub.x, hub.y, 0)
  front.rotation.order = 'ZYX'
  front.rotation.z = rake
  add(front, post.done(), paint)
  add(front, bar.done(), plain)
  add(front, new T.CylinderGeometry(0.017, 0.017, 0.008, 14).rotateZ(Math.PI / 2), white, 0.058, tube - 0.075, 0)
  wheels.push(add(front, wheel(), plain, hub.x, hub.y))
  group.add(front)

  return {
    group, front,
    tint: (hex) => paint.color.setHex(hex),
    // angle: of the bar, positive to the left. way: how far it rolled.
    turn(angle, way) {
      front.rotation.y = angle
      for (const w of wheels) w.rotation.z -= way / radius
    },
    brake: (on) => stop.material.color.setHex(on ? 0xff3a24 : 0x9c1410),
    // A place on the part that steers, seen from the whole scooter.
    onBar(out, x, y, z) {
      front.updateMatrix()
      return out.set(x, y, z).applyMatrix4(front.matrix)
    },
  }
}
