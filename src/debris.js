// What flies about when a car knocks something over: leaves of a tree, splinters, the paper
// from a bin, snow. All of it is one batch and one draw call, and no draw call at all while
// nothing flies. A piece lands, lies for a few seconds and shrinks away.
import * as T from 'three'

const { cos, max, min, random, sin } = Math
// Size of a piece, how much the air holds it, how long it lies, and its colours.
const kinds = {
  leaf: { size: [0.1, 0.006, 0.075], air: 3.4, lies: 9, tones: [0x4d6b2c, 0x5f7d33, 0x3f5a28, 0x7d8c3a, 0x93903f] },
  twig: { size: [0.34, 0.018, 0.018], air: 0.9, lies: 9, tones: [0x4a3a2c, 0x5b4734, 0x3a2e25] },
  splinter: { size: [0.2, 0.025, 0.035], air: 0.5, lies: 8, tones: [0xc09a63, 0xa9824f, 0xd0ad78] },
  paper: { size: [0.16, 0.008, 0.11], air: 2.6, lies: 12, tones: [0xd8d3c6, 0xb9c4cb, 0xb8583e, 0x4f7f9d, 0xd9b84a] },
  snow: { size: [0.09, 0.07, 0.09], air: 1.7, lies: 1.2, tones: [0xdfe7ef, 0xcfdae6] },
}
export const limits = { phone: 90, computer: 220 }

export function debris(scene, most, ground = () => 0) {
  let next = 0
  const pieces = [],
    m = new T.Matrix4(),
    p = new T.Vector3(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    s = new T.Vector3(),
    color = new T.Color()
  // There from the start and hidden, so that cityPrep.js can prepare it: otherwise the
  // first hit stutters while the browser makes the graphics program.
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), most)
  mesh.name = 'Leaves and splinters'
  mesh.frustumCulled = false
  mesh.raycast = () => {}
  mesh.setColorAt(0, color)
  mesh.count = 0
  mesh.visible = false
  scene.add(mesh)
  // many pieces of a kind from around (x, y, z), thrown along (vx, vz) metres a second.
  function burst(kind, many, x, y, z, { wide = 0.4, high = 0.4, vx = 0, vz = 0, up = 1.6, spread = 1.6 } = {}) {
    const { tones, lies } = kinds[kind],
      floor = ground(x, z, y)
    for (let k = 0; k < many; k++) {
      const a = random() * 6.283,
        r = wide * random() ** 0.5,
        share = 0.4 + 0.6 * random()
      // The oldest one goes when there are too many.
      const at = pieces.length < most ? pieces.length : next++ % most
      pieces[at] = {
        kind: kinds[kind], floor, x: x + r * cos(a), y: y + high * (random() - 0.5), z: z + r * sin(a),
        vx: vx * share + spread * cos(a) * random(), vy: up * (0.3 + random()), vz: vz * share + spread * sin(a) * random(),
        turn: a, spin: (random() - 0.5) * 14, roll: random() * 6.283, size: 0.7 + 0.6 * random(), left: lies * (0.7 + 0.5 * random()), tone: tones[Math.floor(random() * tones.length)],
      }
    }
  }
  function tick(dt) {
    if (!pieces.length) return
    let n = 0
    for (const o of pieces) {
      const lying = o.y <= o.floor + 0.02
      if (lying) {
        o.left -= dt
        if (o.left <= 0) continue
      } else {
        const air = Math.exp(-dt * o.kind.air)
        o.vx *= air
        o.vz *= air
        o.vy = o.vy * air - 9.8 * dt
        // A leaf sails from side to side.
        if (o.kind.air > 2) o.vx += sin(o.roll * 2) * dt * 2.4
        o.x += o.vx * dt
        o.y = max(o.floor + 0.015, o.y + o.vy * dt)
        o.z += o.vz * dt
        o.turn += o.spin * dt * 0.4
        o.roll += o.spin * dt
      }
      pieces[n++] = o
    }
    pieces.length = n
    next = min(next, n)
    mesh.count = n
    mesh.visible = n > 0
    for (let k = 0; k < n; k++) {
      const o = pieces[k],
        flat = o.y <= o.floor + 0.02,
        [w, h, d] = o.kind.size,
        z = o.size * min(1, o.left * 1.4)
      mesh.setMatrixAt(k, m.compose(p.set(o.x, o.y, o.z), q.setFromEuler(e.set(flat ? 0 : o.roll, o.turn, 0)), s.set(w * z, h * z, d * z)))
      mesh.setColorAt(k, color.setHex(o.tone))
    }
    for (const a of [mesh.instanceMatrix, mesh.instanceColor]) {
      a.clearUpdateRanges()
      a.addUpdateRange(0, n * a.itemSize)
      a.needsUpdate = true
    }
  }
  return { burst, tick, get count() { return pieces.length } }
}
