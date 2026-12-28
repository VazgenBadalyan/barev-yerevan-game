// What he carries for the animals of the street: a small paper bag of dry food, the heap he
// pours from it, and a bowl for water where a fountain is too high.
import * as T from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { scene, phone } from './engine.js'
import { palmTurn } from './animalCarePose.js'

const grains = phone ? 26 : 42
export function careThings() {
  let bag = null, heap = null, bowl = null
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3()
  const falls = Array.from({ length: grains }, (_, i) => {
    const a = i * 2.4, r = 0.075 * Math.sqrt((i + 0.5) / grains), layer = 1 - r / 0.075
    return { x: Math.sin(a) * r, z: Math.cos(a) * r, y: 0.006 + 0.012 * layer * ((i * 7) % 3) * 0.6, turn: i * 1.7, size: 0.85 + 0.3 * ((i * 5) % 7) / 7, at: i / grains, gone: ((i * 11) % grains) / grains }
  })
  function make() {
    // Kraft paper: a flat bag with a folded bottom, creased, its mouth pulled open.
    const g = new T.CylinderGeometry(0.046, 0.04, 0.15, 14, 9, true), p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const h = p.getY(i) / 0.15 + 0.5, a = Math.atan2(p.getX(i), p.getZ(i))
      // Four soft edges below, round at the top, crumpled in between.
      const square = 1 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))), k = 1 + (square - 1) * 0.75 * (1 - h)
      const crease = 1 + 0.05 * Math.sin(a * 5 + h * 9) * h + 0.035 * Math.sin(h * 31 + a * 2)
      p.setXYZ(i, p.getX(i) * k * crease * 1.05, p.getY(i) + 0.006 * Math.sin(a * 3) * h, p.getZ(i) * k * crease * (0.72 - 0.12 * h))
    }
    const round = mergeVertices(g.deleteAttribute('uv').deleteAttribute('normal'))
    round.computeVertexNormals()
    const base = new T.CircleGeometry(0.043, 14).rotateX(Math.PI / 2).scale(1.2, 1, 0.8).translate(0, -0.074, 0)
    bag = new T.Mesh(round, new T.MeshStandardMaterial({ color: 0x5d4e40, roughness: 1, side: T.DoubleSide }))
    bag.add(new T.Mesh(base, bag.material))
    bag.name = 'food bag'
    bag.castShadow = true
    bag.visible = false
    const grain = new T.IcosahedronGeometry(0.0072, 0).scale(1, 0.6, 1)
    heap = new T.InstancedMesh(grain, new T.MeshStandardMaterial({ color: 0x6f4526, roughness: 0.9, flatShading: true }), grains)
    heap.name = 'dry food'
    heap.frustumCulled = false
    heap.receiveShadow = true
    heap.visible = false
    const side = [[0.0, 0.006], [0.062, 0.006], [0.074, 0.012], [0.088, 0.042], [0.094, 0.05], [0.098, 0.05], [0.097, 0.046], [0.082, 0.006], [0.078, 0.0]].map(([x, y]) => new T.Vector2(x, y))
    bowl = new T.Group()
    bowl.add(new T.Mesh(new T.LatheGeometry(side, 28), new T.MeshStandardMaterial({ color: 0xb9bdc0, roughness: 0.32, metalness: 0.75, side: T.DoubleSide })))
    const water = new T.Mesh(new T.CircleGeometry(0.083, 24).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x5f7a80, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.72 }))
    water.position.y = 0.036
    bowl.add(water)
    bowl.children[0].castShadow = true
    bowl.name = 'water bowl'
    bowl.visible = false
    scene.add(heap, bowl)
  }
  return {
    // amount: how much of the heap has left the bag; left: how much is not eaten yet.
    pour(place, from, amount, left) {
      if (!heap) make()
      heap.visible = amount > 0 && left > 0
      if (!heap.visible) return
      falls.forEach((g, i) => {
        const t = Math.max(0, Math.min(1, (amount - g.at * 0.8) / 0.2)), there = t > 0 && g.gone < left + 1e-6 ? 1 : 0
        v.set(place.x + g.x, place.y + g.y, place.z + g.z)
        if (from && t < 1) v.set(from.x + (v.x - from.x) * t, from.y + (v.y - from.y) * t * t, from.z + (v.z - from.z) * t)
        q.setFromEuler(e.set(g.turn * 0.4, g.turn + t * 3, 0))
        heap.setMatrixAt(i, m.compose(v, q, s.setScalar(there * g.size)))
      })
      heap.instanceMatrix.needsUpdate = true
    },
    // The bag in a hand (a joint of the figure), its mouth tipped by `tilt`.
    hold(hand, on, tilt = 0) {
      if (!bag) make()
      if (on && bag.parent !== hand) hand.add(bag)
      bag.visible = on
      if (!on) return
      // The palm of the right hand looks along +x, the fingers along -y.
      bag.position.set(0.042, -0.085, -0.019)
      bag.rotation.set(tilt, palmTurn, 0, 'YXZ')
    },
    mouthOfBag(out) {
      return bag.localToWorld(out.set(0, 0.07, 0))
    },
    bowl(place) {
      if (!bowl) make()
      bowl.visible = !!place
      if (place) bowl.position.set(place.x, place.y + 0.004, place.z)
    },
    clear() {
      if (!bag) return
      bag.visible = heap.visible = bowl.visible = false
    },
  }
}
