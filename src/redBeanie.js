// The red knitted hat that a guest gets after his first programme on Lake Sevan. It is
// measured on the head of the hero, so it sits close everywhere: over the hair, down to
// the brows in front and lower at the back. He wears it on the lake, and in the city in winter.
import * as T from 'three'

const { PI, sin, cos, max, min, hypot } = Math
const around = 48, thick = 0.007
// Rows from the rim to the crown: elevation, how far off the head, whether it is the fold.
const rows = [[-0.02, 0.001], [-0.03, 0.008], [0.0, 0.0125], [0.12, 0.0135], [0.22, 0.0125], [0.255, 0.006], [0.27, 0.004], [0.42, 0.005], [0.62, 0.007], [0.84, 0.009], [1.06, 0.012], [1.28, 0.013], [1.46, 0.012], [PI / 2, 0.011]]

export function redBeanie(player) {
  const { Head } = player.named
  let skin = null
  player.group.traverse((o) => (skin ??= o.isSkinnedMesh && o.skeleton.bones.includes(Head) ? o : null))
  const inverse = skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(Head)], p = skin.geometry.attributes.position, points = [], v = new T.Vector3()
  let top = 0
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(inverse)
    if (v.y < 0.03) continue
    points.push(v.clone())
    top = max(top, v.y)
  }
  // The middle of the head, a hand under the crown.
  const crown = points.filter((q) => q.y > top - 0.1), zs = crown.map((q) => q.z), mid = new T.Vector3(0, top - 0.115, (max(...zs) + min(...zs)) / 2)
  // The rim is higher in front than at the back.
  const rim = (a) => 0.02 * cos(a) - 0.012
  const way = new T.Vector3(), rays = points.map((q) => q.clone().sub(mid)).filter((q) => q.y > -0.05).map((q) => ({ d: q.length(), n: q.normalize() }))
  const reach = rows.map(([up]) => Array.from({ length: around }, (_, j) => {
    const a = (j / around) * PI * 2
    way.set(sin(a) * cos(up), sin(up), cos(a) * cos(up))
    let far = 0
    for (const { d, n } of rays) if (n.dot(way) > 0.985) far = max(far, d)
    return far
  }))
  // Wool lies smoothly over everything.
  for (let n = 0; n < 3; n++)
    for (const [i, row] of reach.entries()) {
      const was = [...row], lower = reach[max(0, i - 1)], upper = reach[min(rows.length - 1, i + 1)]
      for (let j = 0; j < around; j++) row[j] = max(was[j] * 0.94, (was[j] * 2 + was[(j + 1) % around] + was[(j + around - 1) % around] + lower[j] * 0.5 + upper[j] * 0.5) / 5)
    }
  const pos = [], col = [], index = [], wool = new T.Color(0x9a1c1b)
  rows.forEach(([up, off], i) => {
    const fold = i < 6
    for (let j = 0; j < around; j++) {
      const a = (j / around) * PI * 2, rib = j % 2 ? 0.0012 : -0.0012, r = reach[i][j] + thick + off + rib * (1 - up / 1.7)
      pos.push(mid.x + sin(a) * cos(up) * r, mid.y + sin(up) * r + rim(a) * max(0, 1 - up / 0.9), mid.z + cos(a) * cos(up) * r)
      const k = (j % 2 ? 1 : 0.7) * (fold ? 1.06 : 0.94) * (i === 5 || i === 6 ? 0.6 : 1)
      col.push(wool.r * k, wool.g * k, wool.b * k)
      if (!i) continue
      const x = i * around + j, q = i * around + ((j + 1) % around)
      index.push(x - around, q - around, x, x, q - around, q)
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  const hat = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide }))
  hat.name = 'Red beanie'
  hat.castShadow = true
  hat.visible = false
  Head.add(hat)
  const hair = Head.children.find((o) => o.name === 'Swept hair')
  return {
    hat,
    get on() {
      return hat.visible
    },
    // The loose strands would come through the wool.
    wear(on) {
      if (hat.visible === on) return
      hat.visible = on
      if (hair) hair.visible = !on
    },
  }
}
// One hat for the one hero, wherever he goes.
let own = null
export const beanieOf = (player) => (own ??= redBeanie(player))
// Whether he has earned it.
let won = false
export const earn = () => (won = true)
export const earned = () => {
  try {
    return won || !!JSON.parse(localStorage.getItem('yerevan.sevan.v1'))?.stars
  } catch {
    return false
  }
}
