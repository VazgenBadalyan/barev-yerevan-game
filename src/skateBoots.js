// Three kinds of skates, made of simple shapes with colours in their corners, so that one
// material serves all of them: the black and red ones to borrow, black hockey skates with
// white laces, white figure skates with a brown sole. One skate stands with its blade on
// y 0, the toe looks to +z, the ankle is over the origin.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const { PI, sin, cos, abs, sqrt, max, min } = Math
const smooth = T.MathUtils.smoothstep
// From the blade on the ice to the sole of the foot inside, and the middle of the blade
// in front of the ankle.
export const lift = 0.082, middle = 0.045

const looks = {
  rental: { shell: 0x15161a, cuff: 0x202227, tongue: 0xb3261f, lace: 0x2b2c30, sole: 0x1b1c20, holder: 0x24262b, mark: 0xd8d8d6, buckle: 0xc33127, blade: 0x9aa3a8, lining: 0x33353a },
  hockey: { shell: 0x131417, cuff: 0x1b1c20, tongue: 0x26272b, lace: 0xe9e8e2, sole: 0x17181b, holder: 0x111215, mark: 0xb9bbbd, buckle: 0, blade: 0xaab3b8, lining: 0x3b3a38 },
  figure: { shell: 0xf0eee8, cuff: 0xece9e2, tongue: 0xe6e2d8, lace: 0xfaf9f5, sole: 0x5b3423, holder: 0xa7b0b5, mark: 0xdcd8ce, buckle: 0, blade: 0xb4bdc2, lining: 0xcfc6b8 },
}
const paint = (g, hex, shade = () => 1) => {
  const c = new T.Color(hex), p = g.attributes.position, out = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const k = shade(p.getX(i), p.getY(i), p.getZ(i))
    out.set([c.r * k, c.g * k, c.b * k], i * 3)
  }
  g.setAttribute('color', new T.BufferAttribute(out, 3))
  g.deleteAttribute('uv')
  return g.index ? g.toNonIndexed() : g
}
const box = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => new T.BoxGeometry(w, h, d).applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)))
// Rings one over the other or one behind the other, closed to a skin.
function skin(rings, around = 18) {
  const pos = [], index = []
  for (const [k, ring] of rings.entries())
    for (let i = 0; i < around; i++) {
      pos.push(...ring((i / around) * PI * 2))
      if (!k) continue
      const a = (k - 1) * around + i, b = (k - 1) * around + ((i + 1) % around)
      index.push(a, b, a + around, b, b + around, a + around)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setIndex(index)
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
  g.computeVertexNormals()
  return g
}

// fine: the pair one looks at from near. The others and phones get the same shape with half the corners.
export function bootGeometry(kind = 'rental', { side = 1, fine = false } = {}) {
  const round = fine ? 20 : 10
  const q = looks[kind], parts = [], figure = kind === 'figure', y0 = lift
  // The shoe: slices from the heel to the toe. Each slice is [z, half width, height, base].
  const slices = [[-0.092, 0.012, 0.05, 0.02], [-0.086, 0.036, 0.088, 0.004], [-0.06, 0.047, 0.115, 0], [-0.02, 0.0505, 0.128, 0], [0.03, 0.053, 0.116, 0], [0.075, 0.057, 0.094, 0], [0.12, 0.059, 0.078, 0], [0.16, 0.055, 0.068, 0.002], [0.188, 0.043, 0.056, 0.006], [0.206, 0.024, 0.042, 0.012], [0.212, 0.006, 0.028, 0.018]]
  const bend = (z) => side * -0.008 * smooth(z, 0, 0.2)
  parts.push(paint(skin(slices.map(([z, w, h, b]) => (a) => {
    // Flat below, round above.
    const c = cos(a), s = sin(a), up = s > 0 ? s ** 0.8 : -(abs(s) ** 0.45)
    return [-c * w * (s < 0 ? 0.94 : 1) + bend(z), y0 + b + (h - b) * (up + 1) / 2, z]
  }).reverse(), round), q.shell, (x, y, z) => 0.86 + 0.24 * smooth(y, y0, y0 + 0.1) - (z > 0.13 && !figure ? 0.12 : 0)))
  // The cuff round the ankle, a little open in front where the tongue looks out.
  const cuff = figure ? 0.262 : 0.235
  const tube = [[0.075, 0.049, 0.074, 0.006], [0.12, 0.0455, 0.064, -0.004], [0.165, 0.0445, 0.057, -0.009], [0.21, 0.047, 0.057, -0.011], [cuff, 0.049, 0.058, -0.012], [cuff + 0.004, 0.044, 0.053, -0.012], [cuff - 0.012, 0.036, 0.045, -0.011], [cuff - 0.014, 0.001, 0.001, -0.011]]
  parts.push(paint(skin(tube.map(([h, w, d, z]) => (a) => {
    const front = max(0, sin(a)) ** 6
    return [cos(a) * w, y0 + h - front * 0.012 * smooth(h, 0.15, cuff), z + sin(a) * d * (1 - 0.08 * front)]
  }).reverse(), round), q.cuff, (x, y) => (y > y0 + cuff - 0.001 ? 0.7 : 0.92 + 0.2 * smooth(y, y0 + 0.08, y0 + cuff))))
  // Tongue, higher than the cuff and leaning forwards.
  parts.push(paint(skin([[0.1, 0.03, 0.078], [0.16, 0.031, 0.056], [0.22, 0.034, 0.052], [cuff + 0.028, 0.033, 0.056], [cuff + 0.036, 0.024, 0.054]].map(([h, w, z]) => (a) => [cos(a) * w, y0 + h + 0.004 * sin(a), z + sin(a) * 0.009]).reverse(), fine ? 10 : 6), q.tongue))
  // Laces: short bars across, from the toes up to the ankle.
  for (let i = 0; i < 8; i += fine ? 1 : 2) {
    const t = i / 7, z = T.MathUtils.lerp(0.118, 0.046, min(1, t * 1.4)) - 0.004 * max(0, t - 0.7), h = t < 0.7 ? 0.081 + t * 0.075 : 0.133 + (t - 0.7) * 0.28
    parts.push(paint(box(0.052 - 0.006 * t, 0.0055, 0.007, bend(z), y0 + h, z + (t < 0.7 ? 0 : 0.018), -0.6, 0, i % 2 ? 0.16 : -0.16), q.lace))
  }
  if (q.lace === looks.hockey.lace || figure) for (const s of [-1, 1]) parts.push(paint(box(0.05, 0.006, 0.006, s * 0.02, y0 + 0.205, 0.062, 0, s * 0.5, s * 0.5), q.lace))
  // The strap with its buckle that rental skates have over the ankle.
  if (q.buckle) {
    parts.push(paint(box(0.1, 0.02, 0.012, 0, y0 + 0.176, 0.05, -0.2), q.shell, () => 1.5))
    parts.push(paint(box(0.012, 0.028, 0.034, side * 0.053, y0 + 0.176, 0.034, -0.2), q.buckle))
    for (const s of [-1, 1]) parts.push(paint(box(0.004, 0.03, 0.05, s * 0.0535, y0 + 0.058, -0.02, 0.35), q.buckle), paint(box(0.003, 0.008, 0.042, s * 0.0575, y0 + 0.05, 0.075, 0.12), q.mark))
  } else if (!figure) for (const s of [-1, 1]) parts.push(paint(box(0.003, 0.012, 0.05, s * 0.0525, y0 + 0.06, -0.01, 0.3), q.mark))
  // Sole.
  if (figure) {
    parts.push(paint(box(0.086, 0.011, 0.15, bend(0.12), y0 - 0.005, 0.115), q.sole))
    parts.push(paint(box(0.07, 0.034, 0.075, 0, y0 - 0.013, -0.048), q.sole), paint(box(0.075, 0.009, 0.08, 0, y0 - 0.0045, 0.02, 0.05), q.sole))
    for (const [z, h, l] of [[0.115, 0.03, 0.05], [-0.052, 0.022, 0.034]]) parts.push(paint(box(0.05, 0.004, 0.066, 0, y0 - (z < 0 ? 0.031 : 0.012), z), q.holder), paint(box(0.007, h, l, 0, y0 - (z < 0 ? 0.031 : 0.012) - h / 2, z), q.holder))
  } else {
    parts.push(paint(box(0.082, 0.01, 0.27, bend(0.06) * 0.5, y0 - 0.004, 0.056), q.sole))
    // The holder under it: two feet and a bridge between them.
    for (const [z, l] of [[0.135, 0.085], [-0.035, 0.08]]) {
      const g = new T.CylinderGeometry(0.031, 0.008, 0.044, fine ? 12 : 7, 1)
      g.scale(1, 1, l / 0.05)
      g.translate(0, y0 - 0.029, z)
      parts.push(paint(g, q.holder))
    }
    parts.push(paint(box(0.012, 0.018, 0.27, 0, y0 - 0.047, 0.05), q.holder))
  }
  // The blade, long and a little round at its ends.
  const shape = new T.Shape(), a = figure ? -0.118 : -0.105, b = figure ? 0.197 : 0.205, high = figure ? 0.026 : 0.024
  shape.moveTo(a + 0.004, high)
  shape.quadraticCurveTo(a - 0.002, 0.006, a + 0.022, 0.0012)
  shape.quadraticCurveTo((a + b) / 2, -0.0012, b - 0.03, 0.0012)
  shape.quadraticCurveTo(b + 0.001, 0.004, b, high + (figure ? 0.004 : 0.008))
  shape.lineTo(a + 0.004, high)
  const steel = new T.ExtrudeGeometry(shape, { depth: 0.0042, bevelEnabled: false, curveSegments: fine ? 5 : 2 })
  steel.rotateY(-PI / 2)
  steel.translate(0.0021, 0, 0)
  parts.push(paint(steel, q.blade, (x, y) => (y < 0.004 ? 1.5 : 1)))
  if (figure) for (let i = 0; i < 4; i++) parts.push(paint(box(0.0045, 0.007, 0.004, 0, 0.007 + i * 0.006, b - 0.003 + i * 0.0006, 0.7), q.blade))
  // White snow that the ice leaves on the blade.
  const g = mergeGeometries(parts.map((part) => {
    if (!part.attributes.normal) part.computeVertexNormals()
    return part
  }))
  g.computeBoundingSphere()
  return g
}
let shared = null
// One material for all of them, also for other things in that corner of the world.
export const bootMaterial = () => (shared ??= new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.12, envMapIntensity: 0.8 }))

const made = new Map()
const shape = (kind, side, fine) => {
  const key = kind + side + fine
  if (!made.has(key)) made.set(key, bootGeometry(kind, { side, fine }))
  return made.get(key)
}
// Puts a pair on the feet of the hero or of somebody of the streets. Returns { off(), sole }.
export function wearSkates(body, kind = 'rental', fine = false) {
  const bones = body.named ?? body.bones, own = [], slim = [0.45, 0.5, 0.42]
  let sole = 0.1
  for (const [name, side] of [['Foot_L', 1], ['Foot_R', -1]]) {
    const foot = bones[name], worn = foot.children.find((q) => q.name === 'Skate')
    // Somebody who has his skates on keeps them.
    if (worn) {
      own.push(worn)
      continue
    }
    const mesh = new T.Mesh(shape(kind, side, fine), bootMaterial())
    // The sole lies about ten centimetres under the ankle in every figure of the game. The
    // shoe they wear in town goes inside: it gets much smaller, and the skate stays as it is.
    foot.scale.set(...slim)
    mesh.scale.set(1.08 / slim[0], 1 / slim[1], 1.04 / slim[2])
    mesh.position.set(0, (-sole - lift) / slim[1], 0.004 / slim[2])
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.name = 'Skate'
    foot.add(mesh)
    own.push(mesh)
  }
  return {
    meshes: own, sole,
    visible(on) {
      for (const mesh of own) {
        mesh.visible = on
        on ? mesh.parent.scale.set(...slim) : mesh.parent.scale.set(1, 1, 1)
      }
    },
    off() {
      for (const mesh of own) {
        mesh.parent?.scale.set(1, 1, 1)
        mesh.removeFromParent()
      }
    },
  }
}
// The world is taken apart when the player leaves: nothing of it may stay in here.
export function forgetBoots() {
  for (const g of made.values()) g.dispose()
  made.clear()
  shared?.dispose()
  shared = null
}
