import * as T from 'three'
import { armenFace } from './armenFace.js'
import { arrival, faces, models, textures } from './engine.js'
import { figure } from './peopleBody.js'
import { peopleMaterial } from './peopleMaterial.js'

// Armen, the host at the khinkali table, on the shirt and arms made for the table
// (armenShirt.js). His real face is in armenFace.js. Where his portrait is missing, as in
// the public project, an older man with a short grey beard takes his place.
const style = 4
const own = figure(style)
const collar = 0.54
const size = 1.07

const joint = Object.keys(own.joints).indexOf('Chest'), top = Object.keys(own.joints).indexOf('Head')

// Sews a strip of skin to the open edge at the nape and returns its new corners.
function hem(source, out, points) {
  const zone = source.attributes._zone, edges = new Map(), more = [], below = new Map()
  const name = (i) => points.get(i).map((v) => Math.round(v * 5000)).join()
  for (let i = 0; i < out.length; i += 3) {
    if (zone.getX(out[i])) continue
    for (let k = 0; k < 3; k++) {
      const a = out[i + k], b = out[i + ((k + 1) % 3)], key = [name(a), name(b)].sort().join('|')
      edges.set(key, edges.has(key) ? null : [a, b])
    }
  }
  const lower = (i) => {
    if (!below.has(i)) {
      const [x, , z] = points.get(i)
      below.set(i, source.attributes.position.count + more.length)
      more.push({ from: i, to: [x * 0.96, 0.585, z < -0.03 ? z - 0.005 : z] })
    }
    return below.get(i)
  }
  for (const edge of edges.values()) {
    if (!edge || !edge.every((i) => { const [, y, z] = points.get(i); return y > 0.59 && y < 0.68 && z < 0.05 })) continue
    const [a, b] = edge
    out.push(b, a, lower(a), b, lower(a), lower(b))
  }
  return more
}

// Head and neck of the first person of the file, without the body. place says
// where a point goes: his head is a little larger than in the street.
export function headOnly(source, place = (x, y, z) => [x, y, z]) {
  const { position: p, _zone: zone } = source.attributes, all = source.index.array, out = []
  const mine = (i) => [0, 4, 5, 6].includes(zone.getX(i)) && [0, 10].includes(zone.getW(i)) && p.getY(i) > collar && Math.abs(p.getX(i)) < (p.getY(i) < 0.62 ? 0.085 : 0.14)
  for (let i = 0; i < all.length; i += 3) if (mine(all[i]) && mine(all[i + 1]) && mine(all[i + 2])) out.push(all[i], all[i + 1], all[i + 2])
  const points = new Map()
  for (const i of new Set(out)) {
    let x = p.getX(i), z = p.getZ(i)
    const y = p.getY(i), k = zone.getX(i) ? 0 : 1 - T.MathUtils.smoothstep(y, 0.63, 0.722)
    // His neck is as thick as the collar of the shirt.
    x *= 1 + 0.18 * k
    z = -0.03 + (z + 0.03) * (1 + (z < -0.03 ? 1 : 0.05) * k)
    points.set(i, [x, y, z])
  }
  // The suit of the street hid his nape, so the skin ends above this lower
  // collar. From that edge it goes on down into the shirt.
  const more = hem(source, out, points)
  const count = p.count + more.length, g = new T.BufferGeometry()
  for (const key of ['normal', 'uv', 'skinIndex', 'skinWeight', '_zone', '_face']) {
    const { array, itemSize: n, normalized } = source.attributes[key], longer = new array.constructor(count * n)
    longer.set(array.subarray(0, p.count * n))
    for (const [k, { from }] of more.entries()) {
      const to = (p.count + k) * n
      // The lower end hangs on the chest: the neck stretches when he looks down.
      if (key === 'skinIndex') longer.set([joint, 0, 0, 0], to)
      else if (key === 'skinWeight') longer.set([normalized ? (array instanceof Uint16Array ? 65535 : 255) : 1, 0, 0, 0], to)
      else longer.set(array.subarray(from * n, from * n + n), to)
    }
    g.setAttribute(key, new T.BufferAttribute(longer, n, normalized))
  }
  // The nape follows the head only at the hair. Otherwise it swings forward
  // when he bends over the plate, and the neck of the shirt comes through.
  const { skinIndex: who, skinWeight: much } = g.attributes
  for (const [i, [, y, z]] of points) {
    if (zone.getX(i) || y > 0.74 || z > 0.02) continue
    let head = 0
    for (let k = 0; k < 4; k++) if (who.getComponent(i, k) === top) head += much.getComponent(i, k)
    const behind = 1 - T.MathUtils.smoothstep(z, -0.05, 0.02)
    head = T.MathUtils.lerp(head, Math.min(head, T.MathUtils.smoothstep(y, 0.63, 0.74)), behind)
    who.setXYZW(i, top, joint, 0, 0)
    much.setXYZW(i, head, 1 - head, 0, 0)
  }
  const at = new T.BufferAttribute(new Float32Array(count * 3), 3)
  for (const [i, q] of points) at.setXYZ(i, ...place(...q))
  for (const [k, { to }] of more.entries()) at.setXYZ(p.count + k, ...place(...to))
  g.setAttribute('position', at)
  g.setIndex(out)
  // Only the head counts, not the corners of the body it shares the list with.
  g.boundingSphere = new T.Sphere(new T.Vector3(...place(0, 0.74, 0)), 0.26)
  return g
}

// expression: lids, jaw, eyes, smile. The answer is what the meal adds:
// x a glance down at the plate, y raised brows and a grin.
export function armenHead(head, expression) {
  if (textures.armen) return armenFace(head, expression)
  const acting = new T.Vector2(), shown = new T.Vector4()
  const chest = head.parent, at = head.position.clone(), [, y, z] = own.joints.Head
  const place = (a, b, c) => [a * size + at.x, (b - y) * size + 0.032 + at.y, (c - z) * size + at.z]
  arrival(faces[style], ({ scene } = models[faces[style]]) => {
    const model = scene.getObjectByProperty('isMesh', true)
    const material = peopleMaterial(model.material, {
      hair: 0x68625c, top: 0xffffff, bottom: 0x222222, shoes: 0x222222, shirt: 0xffffff, scarf: 0, bag: 0,
      expression: shown, eye: place(...own.eye), jaw: place(...own.jaw), looseHair: true, skin: 0xe4ecee, serial: 12, style,
      coat: { value: new T.Color() }, muffler: { value: new T.Color() },
    })
    const face = new T.SkinnedMesh(headOnly(model.geometry, place), material)
    face.name = 'Armen · face'
    face.castShadow = face.receiveShadow = true
    face.boundingSphere = face.geometry.boundingSphere
    // The neck bends between the shoulders and the head.
    const bones = Object.keys(own.joints).map((name) => (name === 'Head' ? head : chest))
    const back = new T.Matrix4().makeTranslation(-at.x, -at.y, -at.z)
    face.bind(new T.Skeleton(bones, bones.map((b) => (b === head ? back : new T.Matrix4()))), new T.Matrix4())
    face.onBeforeRender = () => {
      const { x: down, y: grin } = acting
      shown.set(Math.max(expression.x, 0.42 * down), expression.y, expression.z * (1 - down), Math.max(expression.w * (1 - 0.6 * down), grin))
    }
    chest.add(face)
    // A name to find the place of the head by.
    const mark = new T.Object3D()
    mark.name = 'Armen · head'
    head.add(mark)
  })
  return acting
}
