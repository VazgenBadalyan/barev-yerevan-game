import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { nivaAxles, nivaDriver, nivaShade, nivaShape, nivaStep, nivaWheel } from '../src/niva.js'
import { block, curve, panel, rounded } from '../src/panels.js'
import { niva, serviceBody } from '../src/serviceFleet.js'

const parts = (shape) => [...Object.values(shape).flat()]
const count = (g) => g.index.count / 3
const cost = (shape) => ['paint', 'fittings', 'glass', 'head', 'brake'].reduce((n, k) => n + count(shape[k]), 0) + 2 * (count(shape.wheels[0]) + count(shape.wheels[1]))
test('The Niva beside you stays within the budget of a special car, and the distant one is far lighter', () => {
  assert.ok(cost(nivaShape('near')) < 24000, String(cost(nivaShape('near'))))
  assert.ok(cost(nivaShape('far')) < 6500, String(cost(nivaShape('far'))))
  assert.ok(count(nivaDriver()) < 1600)
})
test('Both shapes are whole, and have the size of the real car', () => {
  for (const kind of ['near', 'far']) {
    const shape = nivaShape(kind),
      all = new T.Box3()
    for (const g of parts(shape)) {
      for (const name of ['position', 'normal']) assert.ok(g.attributes[name].array.every(Number.isFinite), kind + ' ' + name)
      assert.ok(Math.max(...g.index.array) < g.attributes.position.count)
    }
    for (const g of [shape.paint, shape.fittings]) all.union(new T.Box3().setFromBufferAttribute(g.attributes.position))
    // 3.74 m from bumper to bumper on the real one, 1.64 m high.
    assert.ok(all.max.z - all.min.z > 3.55 && all.max.z - all.min.z < 3.8)
    assert.ok(all.max.y > 1.59 && all.max.y < 1.68)
    const [left, right] = shape.wheels.map((g) => new T.Box3().setFromBufferAttribute(g.attributes.position))
    for (const w of [left, right]) assert.ok(Math.abs(w.min.y + nivaAxles()[0].rest) < 0.006, 'the tyre stands on the road')
  }
})
test('The painted panels face the street', () => {
  // A ray from outside must meet the front of the metal on every side.
  const car = new T.Mesh(nivaShape('near').paint, new T.MeshBasicMaterial())
  for (const [from, to] of [
    [[4, 0.7, 0], [0, 0.7, 0]],
    [[-4, 0.7, 0], [0, 0.7, 0]],
    [[0, 5, 1.1], [0, 0, 1.1]],
    [[0.3, 5, -0.6], [0.3, 0, -0.6]],
    [[0.3, 0.62, 5], [0.3, 0.62, 0]],
    [[0.2, 0.95, -5], [0.2, 0.95, 0]],
  ]) {
    const a = new T.Vector3(...from),
      hit = new T.Raycaster(a, new T.Vector3(...to).sub(a).normalize()).intersectObject(car)[0]
    assert.ok(hit, String(from))
    assert.ok(hit.distance < 5 && hit.face.normal.dot(new T.Vector3(...from).normalize()) > 0.2, String(from))
  }
})
test('The careful shape arrives step by step while the simple one stays in view', () => {
  const root = serviceBody(niva, () => null, nivaAxles(), [], [], [])
  const body = root.getObjectByName('Niva body')
  assert.equal(body.geometry, nivaShape('far').paint)
  for (let i = 0; i < 40 && body.geometry === nivaShape('far').paint; i++) root.userData.near(true)
  assert.equal(body.geometry, nivaShape('near').paint)
  root.userData.near(false)
  assert.equal(body.geometry, nivaShape('far').paint)
  assert.equal(nivaStep('near'), false)
})
test('Only a moving Niva has somebody at the wheel, on the left', () => {
  const root = serviceBody(niva, () => null, nivaAxles(), [], [], [])
  const driver = () => root.getObjectByName('Niva driver')
  root.userData.drive(null)
  assert.equal(driver(), undefined)
  root.userData.drive('local')
  assert.equal(driver().visible, true)
  const local = driver()
  const aram = new T.Group()
  root.userData.drive(aram)
  root.userData.drive(aram)
  assert.equal(local.visible, false)
  assert.equal(aram.parent, root)
  assert.equal(root.children.filter((o) => o === aram).length, 1)
  root.userData.drive(null)
  assert.equal(aram.parent, null)
  assert.equal(driver().visible, false)
  root.userData.drive('local')
  assert.equal(driver(), local)
  assert.equal(local.visible, true)
  assert.ok(nivaWheel[0] > 0.3)
})
test('The shade under the car fades out before its edge and is darkest at the tyres', () => {
  const g = nivaShade(),
    { position, color } = g.attributes
  let under = 0,
    edge = 0
  for (let i = 0; i < position.count; i++) {
    const [x, z, a] = [Math.abs(position.getX(i)), Math.abs(position.getY(i)), color.getW(i)]
    if (x > 1.2 || z > 2.25) edge = Math.max(edge, a)
    for (const axle of nivaAxles()) if (Math.hypot(position.getX(i) - axle.x, -position.getY(i) - axle.z) < 0.12) under = Math.max(under, a)
  }
  assert.equal(edge, 0)
  assert.ok(under > 0.7 && under < 0.95, String(under))
})
test('Panels keep their openings and curves pass through the measured points', () => {
  const g = panel([[0, 0], [2, 0], [2, 1], [0, 1]], [[[0.5, 0.3], [1.5, 0.3], [1.5, 0.7], [0.5, 0.7]]], 0.2, (a, b) => [a, b, 0], [0, 0, 1], 0.5)
  let area = 0
  const p = (i) => new T.Vector3().fromBufferAttribute(g.attributes.position, g.index.getX(i))
  for (let i = 0; i < g.index.count; i += 3) area += new T.Triangle(p(i), p(i + 1), p(i + 2)).getArea()
  assert.ok(Math.abs(area - 1.6) < 1e-6, String(area))
  const f = curve([[0, 1], [1, 3], [2, 2]])
  for (const [t, v] of [[0, 1], [1, 3], [2, 2]]) assert.ok(Math.abs(f(t) - v) < 1e-9)
  assert.ok(f(0.9) <= 3 && f(1.1) <= 3)
  assert.equal(count(block(1, 1, 1, 0.1)), 44)
  assert.ok(rounded([[0, 0], [1, 0], [1, 1]], 0.1, 3).length === 12)
})

test('changing Nivas moves the same Aram, even when the old car updates later', () => {
  const first = serviceBody(niva, () => null, nivaAxles(), [], [], [])
  const next = serviceBody(niva, () => null, nivaAxles(), [], [], [])
  const aram = new T.Group()
  first.userData.drive(aram)
  next.userData.drive(aram)
  first.userData.drive(null)
  assert.equal(aram.parent, next)
  assert.equal(first.children.includes(aram), false)
  next.userData.drive('local')
  assert.equal(aram.parent, null)
  assert.equal(next.getObjectByName('Niva driver').visible, true)
})
