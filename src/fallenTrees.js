// Which trees a car can knock over, and what stays of them. The trunk decides: a young tree
// breaks at 25 km/h, one of 40 cm at 80, and only the thickest old ones stop every car. Fruit trees
// never break, above all the apricots. Those that stand still tremble, see shaken().
import * as T from 'three'
import { species, nameOf } from './treeShapes.js'
import { trunk } from './posts.js'
import { lying, moving } from './breaking.js'

const { min, PI, round, sin } = Math
// How thick in centimetres, and the km/h a normal car needs there.
const steps = [[0, 25], [20, 30], [30, 45], [40, 80], [55, 105], [70, 140]]
export function speedFor(cm) {
  for (let k = 1; k < steps.length; k++) {
    const [a, from] = steps[k - 1],
      [b, to] = steps[k]
    if (cm <= b) return from + ((cm - a) / (b - a)) * (to - from)
  }
  return Infinity
}

// Where a car can touch a tree that falls or lies: the trunk every half metre, and around it
// the thick boughs. x, y, z and how far it reaches there.
function spineOf(r, h, wide) {
  const at = [], thick = []
  for (let y = 0.25; y < h * 0.92; y += 0.45) {
    const k = y / h
    at.push(0, y, 0)
    thick.push(Math.max(r, k < 0.34 ? 0 : wide * 0.34 * min(1, (k - 0.3) * 5) * min(1, (1 - k) * 3)))
  }
  return { at, thick }
}
// Trees of about the same size share their rule, so there are never more than a few hundred.
const rules = new Map()
export function treeRule(kind, h) {
  const name = nameOf(kind),
    r = trunk(kind, h)
  if (!r) return null
  const cm = round(r * 200),
    high = round(h),
    key = name + ' ' + cm + ' ' + high
  if (!rules.has(key)) {
    const from = name === 'fruit' ? Infinity : speedFor(cm),
      wide = (species[name].wide * h) / species[name].h
    // The boughs give way: a fallen tree lies a bit lower than its crown is wide.
    const ring = (y, w) => [[w, y, 0], [-w, y, 0], [0, y, w], [0, y, -w]]
    rules.set(key, {
      from,
      mass: Math.max(16, 520 * PI * r * r * h),
      size: [r, h * 0.94, r],
      more: [...ring(h * 0.45, wide * 0.42), ...ring(h * 0.78, wide * 0.3)],
      foot: [r, r],
      spine: spineOf(r, h, wide),
      middle: 0.45,
      sound: 'tree',
      what: 'tree',
      tall: true,
      rooted: true,
      leaves: true,
      evergreen: !!species[name].evergreen,
    })
  }
  return rules.get(key)
}

// Every tree with a trunk gets a thing for breaking.js. cards: their pictures far away, in
// the order of the list, and from: the place of the first one there.
export function treeThings(list, looks, cards, from = 0) {
  list.forEach((tree, nth) => {
    const rule = treeRule(tree[3], tree[2])
    if (!rule) return
    const { x, y, z, turn } = looks(tree)
    tree.thing = { kind: 'tree', x, y, z, angle: turn, rule, tree, cards, nth: from + nth }
  })
}
// Far away a tree is a picture that always looks to the camera, so a fallen one has none.
export function hideCard({ cards, nth, down }) {
  const data = cards.instanceMatrix.array,
    at = nth * 16
  if (!data[at] === !!down) return
  // The height of the picture waits in a place that the material does not read.
  ;[data[at], data[at + 7]] = [data[at + 7], data[at]]
  cards.instanceMatrix.addUpdateRange(at, 16)
  cards.instanceMatrix.needsUpdate = true
}

const most = 40
// Splintered wood on a piece of trunk, one metre wide and high.
function stump() {
  const position = [],
    color = [],
    sides = 9
  const put = (a, r, y, tone) => {
    position.push(Math.cos(a) * r, y, sin(a) * r)
    color.push(...tone)
  }
  const bark = [0.23, 0.18, 0.14],
    wood = [0.74, 0.58, 0.38],
    edge = (k) => 0.74 + 0.26 * sin(k * 5.1 + 1)
  for (let k = 0; k < sides; k++) {
    const a = (k / sides) * 2 * PI,
      b = ((k + 1) / sides) * 2 * PI,
      m = (k + 1) % sides
    put(a, 0.62, 0, bark), put(a, 0.5, edge(k), bark), put(b, 0.5, edge(m), bark)
    put(a, 0.62, 0, bark), put(b, 0.5, edge(m), bark), put(b, 0.62, 0, bark)
    put(a, 0.5, edge(k), wood), put(0, 0, 0.66, wood), put(b, 0.5, edge(m), wood)
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
  g.computeVertexNormals()
  return g
}
export function stumps(scene) {
  // Hidden until a tree falls, but there from the start, see debris.js.
  const mesh = new T.InstancedMesh(stump(), new T.MeshLambertMaterial({ vertexColors: true }), most),
    m = new T.Matrix4()
  mesh.name = 'Tree stumps'
  mesh.frustumCulled = false
  mesh.receiveShadow = true
  mesh.raycast = () => {}
  mesh.count = 0
  mesh.visible = false
  scene.add(mesh)
  return () => {
    const fallen = moving.concat(lying).filter((e) => e.rule.rooted)
    mesh.count = min(most, fallen.length)
    for (let k = 0; k < mesh.count; k++) {
      const { q, rule } = fallen[k],
        w = rule.foot[0] * 2
      mesh.setMatrixAt(k, m.makeScale(w, 0.2 + w * 0.5, w).setPosition(q.x, q.y, q.z))
    }
    mesh.visible = mesh.count > 0
    mesh.instanceMatrix.needsUpdate = true
  }
}
