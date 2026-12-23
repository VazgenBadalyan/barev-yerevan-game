import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
const slow = { normals: T.BufferGeometry.prototype.computeVertexNormals, sphere: T.BufferGeometry.prototype.computeBoundingSphere }
const { quickNormals, quickSphere } = await import('../src/quickGeometry.js')

const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`)
function same(make) {
  const a = make(),
    b = make()
  slow.normals.call(a)
  quickNormals(b)
  slow.sphere.call(a)
  quickSphere(b)
  assert.equal(b.attributes.normal.count, a.attributes.normal.count)
  for (let i = 0; i < a.attributes.normal.count; i++)
    for (const q of ['getX', 'getY', 'getZ']) near(b.attributes.normal[q](i), a.attributes.normal[q](i))
  near(b.boundingSphere.radius, a.boundingSphere.radius)
  near(b.boundingSphere.center.distanceTo(a.boundingSphere.center), 0)
}
test('gives the same light directions and sizes as the library', () => {
  same(() => new T.SphereGeometry(3, 9, 7).translate(4, -2, 1))
  same(() => new T.TorusKnotGeometry(2, 0.5, 40, 6).toNonIndexed())
  same(() => {
    const g = new T.BoxGeometry(1, 2, 3)
    g.deleteAttribute('normal')
    return g
  })
  // A flat triangle has no direction at all.
  same(() => new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 2, 0, 0], 3)))
})
test('leaves unusual shapes to the library', () => {
  same(() => {
    const g = new T.PlaneGeometry(2, 2, 3, 3)
    g.setAttribute('position', new T.Int16BufferAttribute(Array.from(g.attributes.position.array, (v) => v * 9), 3))
    return g
  })
  same(() => {
    const g = new T.PlaneGeometry(2, 2)
    g.morphAttributes.position = [new T.Float32BufferAttribute([0, 0, 9, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3)]
    return g
  })
})
test('every shape in the game uses the quick way', () => {
  const g = new T.BoxGeometry()
  assert.notEqual(g.computeVertexNormals, slow.normals)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  near(g.boundingSphere.radius, Math.sqrt(0.75))
})
