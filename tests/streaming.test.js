import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { nextBlocks, blockMargin, blockRest, selectPlaneDetail, treeBuckets, streetFixtures, primeDrive } from '../src/streaming.js'
import { axleLayout, detailedCar, trafficGeometry } from '../src/trafficGeometry.js'
import { rearTrim } from '../src/coachwork.js'

test('a jump across a four-way tile seam builds all adjacent ground on arrival', () => {
  const seen = new Set()
  const next = () => nextBlocks(0, 0, 144, seen, 0, 1, 484)
  const batch = next()
  assert.equal(batch.length, 4)
  for (const { i, j, urgent } of batch) {
    assert.ok(urgent)
    seen.add(i * 2000 + j)
  }
  assert.deepEqual(seen, new Set([0, -1, -2000, -2001]))
  assert.equal(next().length, 1)
  for (let i = 0; i < 49; i++) {
    const work = next()
    if (!work.length) break
    const { i: col, j: row } = work[0]
    const key = col * 2000 + row
    assert.equal(seen.has(key), false)
    assert.ok(Math.hypot(col + 0.5, row + 0.5) * 144 < 484)
    seen.add(key)
  }
  assert.deepEqual(next(), [])
})
test('the opening primes a limited area, then prioritizes streets ahead', () => {
  const loaded = new Set()
  const next = (prime = false) => nextBlocks(72, 72, 144, loaded, 1, 0, 484, prime)
  assert.deepEqual(
    next().map(({ i, j }) => [i, j]),
    [[0, 0]],
  )
  assert.equal(next(true).length, 9)
  loaded.add(0)
  assert.deepEqual(
    next().map(({ i, j }) => [i, j]),
    [[1, 0]],
  )
  assert.ok(next(true).every(({ weight }) => weight <= 252 ** 2))
})
test('tree groups clear old cells, retain per-species limits and reuse nearby lists', () => {
  const cells = new Map()
  const a = [-4, 4, 0, 1],
    b = [2, 4, 0, 1],
    c = [4, 4, 0, 1],
    d = [210, 60, 0, 2]
  treeBuckets([a, b, d, c], 1, 2, cells)
  assert.deepEqual([...cells.values()], [[a], [b]])
  const reusable = cells.get(0)
  treeBuckets([c, d], 1, 2, cells)
  assert.deepEqual([...cells.values()], [[c]])
  assert.equal(cells.get(0), reusable)
  treeBuckets([a, b, d], 2, 2, cells)
  assert.deepEqual([...cells.values()], [[d]])
})
test('world-space fixture groups switch on at a jump without reparenting indoor or moving meshes', () => {
  const scene = new T.Scene(),
    indoor = new T.Group()
  scene.add(indoor)
  function column(x, z, parent = scene) {
    const m = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 1)
    m.setMatrixAt(0, new T.Matrix4().makeTranslation(x, 0, z))
    parent.add(m)
    return m
  }
  const near = column(-6000, 3800),
    far = column(-5000, 3400),
    interior = column(-10, 60, indoor)
  const fitting = column(-5700, 3800)
  fitting.userData.range = 246
  const update = streetFixtures(scene, [near, far, interior, fitting])
  const camera = new T.PerspectiveCamera(55, 1.5, 0.1, 524)
  camera.position.set(-6000, 2, 3800)
  update(camera, 0.004)
  assert.equal(interior.parent, indoor)
  assert.equal(near.parent.visible, true)
  assert.equal(far.parent.visible, false)
  assert.equal(fitting.parent.visible, false)
  camera.position.set(-5000, 2, 3400)
  update(camera, 0.004)
  assert.equal(far.parent.visible, true)
  assert.equal(near.parent.visible, false)
  camera.far = 1700
  camera.position.y = 70
  update(camera, 0.0019)
  assert.equal(near.parent.visible, true)
})
test('the drive preview restores the scene, viewport and shadow flags even if a draw fails', () => {
  const camera = new T.PerspectiveCamera(54, 1.5, 0.1, 500)
  camera.position.set(-20, 4, 5)
  const scene = new T.Scene(),
    group = new T.Group()
  const car = { group, detail: () => {} }
  scene.add(group)
  let clip = new T.Vector4(5, 7, 200, 140),
    enabled = false
  const r = {
    shadowMap: { autoUpdate: true },
    getScissor: (box) => box.copy(clip),
    setScissor: (...a) => {
      clip = a[0]?.isVector4 ? a[0].clone() : new T.Vector4(...a)
    },
    getScissorTest: () => enabled,
    setScissorTest: (v) => {
      enabled = v
    },
    render(world, view) {
      assert.equal(world.children.length, 2)
      assert.equal(view.userData.drivePreview, true)
      assert.equal(r.shadowMap.autoUpdate, false)
      assert.equal(enabled, true)
      assert.deepEqual(clip.toArray(), [0, 0, 1, 1])
      throw new Error('preview failed')
    },
  }
  assert.throws(() => primeDrive(r, scene, camera, car, { x: 50, z: 90, yaw: 1 }), /preview failed/)
  assert.equal(enabled, false)
  assert.equal(r.shadowMap.autoUpdate, true)
  assert.deepEqual(clip.toArray(), [5, 7, 200, 140])
  assert.deepEqual(scene.children, [group])
  assert.deepEqual(camera.position.toArray(), [-20, 4, 5])
  assert.equal(camera.fov, 54)
  assert.equal(camera.userData.drivePreview, undefined)
})
test('a car on the detail boundary does not oscillate between meshes', () => {
  for (const smooth of [false, true]) {
    const enter = smooth ? 15 : 20
    assert.equal(detailedCar(false, (enter - 1) ** 2, smooth), true)
    assert.equal(detailedCar(false, (enter + 2) ** 2, smooth), false)
    assert.equal(detailedCar(true, (enter + 2) ** 2, smooth), true)
    assert.equal(detailedCar(true, (enter + 6) ** 2, smooth), false)
  }
})
test('wheel contact points are retained with independent steering parents', () => {
  const car = new T.Group()
  for (const label of ['FL', 'FR', 'RL', 'RR']) {
    const wheel = new T.Group(),
      mount = label[0] === 'F' ? new T.Group() : wheel
    wheel.name = 'wheel_' + label
    if (wheel !== mount) {
      mount.name = 'steer_' + label
      mount.add(wheel)
    }
    mount.position.set(label[1] === 'L' ? 0.8 : -0.8, 0.34, label[0] === 'F' ? 1.5 : -1.4)
    car.add(mount)
  }
  assert.deepEqual(
    axleLayout(car).map(({ x, z, rest }) => [x, z, rest]),
    [
      [0.8, 1.5, 0.34],
      [-0.8, 1.5, 0.34],
      [0.8, -1.4, 0.34],
      [-0.8, -1.4, 0.34],
    ],
  )
})
test('distant cars batch by function and keep both rear glass and plates outside the body', () => {
  const root = new T.Group()
  for (const name of ['paint_body', 'light_front', 'lamp_red', 'glass', 'leather']) {
    const m = new T.Mesh(new T.PlaneGeometry(0.9, 0.3), new T.MeshStandardMaterial({ name }))
    m.position.set(0, 1.32, -2.19)
    if (name === 'glass') {
      m.name = 'glass_rear_1'
      m.position.z += 0.009
    }
    if (name === 'paint_body') m.scale.x = -1
    root.add(m)
  }
  const parts = new Map(trafficGeometry(root, [2.32, 0.88, 2.33, 0.56], true))
  assert.deepEqual([...parts.keys()].sort(), ['brake', 'head', 'paint', 'trim'])
  const trim = parts.get('trim').attributes.position
  assert.equal(trim.count, 12)
  assert.ok(trim.getZ(0) < -2.19)
  assert.ok(trim.getZ(4) < -2.32)
  assert.ok(trim.getZ(8) > 2.33)
  const paint = parts.get('paint')
  const [a, b, c] = [0, 1, 2].map((i) =>
    new T.Vector3().fromBufferAttribute(paint.attributes.position, paint.index.getX(i)),
  )
  assert.ok(new T.Triangle(a, b, c).getNormal(new T.Vector3()).z > 0.99)
})
test('each car body reuses a single small trim mesh, with independent transforms', () => {
  const trims = Array.from({ length: 7 }, (_, i) => rearTrim(i))
  assert.equal(new Set(trims.map((p) => p.geometry)).size, 4)
  assert.equal(trims[4].geometry, trims[5].geometry)
  assert.notEqual(trims[4], trims[5])
  for (const { geometry: g } of trims) {
    assert.ok(g.index.count / 3 < 1800)
    g.computeBoundingBox()
    assert.ok(g.boundingBox.max.z < -1.6 && g.boundingBox.min.y > 0.18)
    assert.ok(g.attributes.normal.array.every(Number.isFinite))
  }
})
test('far blocks leave room for a few frames, but never wait long', () => {
  assert.equal(blockRest(100, 110), 130)
  assert.equal(blockRest(100, 150), 250)
  assert.equal(blockRest(0, 900), 1060)
})

test('the nearest two plane trees get detailed branches across both planting IDs', () => {
  const points = [1, 3, 1, 0, 4, 2, 1, 0, 1].map((kind, d) => [d, 0, 10, kind, d, { id: d }])
  selectPlaneDetail(points)
  assert.deepEqual(points.map(p => p[3]), [0, 3, 0, 1, 4, 2, 1, 1, 1])
  points.reverse()
  selectPlaneDetail(points)
  assert.deepEqual(points.map(p => p[3]), [0, 0, 1, 2, 4, 1, 1, 3, 1])
  for (const p of points) assert.equal(p[0], p[5].id)
  const far = [[0, 0, 10, 0, 40], [0, 0, 10, 1, 41]]
  selectPlaneDetail(far)
  assert.deepEqual(far.map(p => p[3]), [1, 1])
})

test('only a departing phone camera releases the extra ring behind it early', () => {
  const view = new Array(16).fill(0)
  view[10] = 1
  const margin = (x, z, vx, vz, phone = true) => blockMargin(phone, x, z, view, vx, vz)
  assert.equal(margin(0, 365, 0, -4), 20)
  assert.equal(margin(0, 365, 0, -4, false), 74)
  assert.equal(margin(0, 365, 0, 4), 74) // reversing toward it
  assert.equal(margin(0, 365, 0, 0), 74)
  assert.equal(margin(360, 0, -4, 0), 74)
  assert.equal(margin(360, 113, -4, 0), 74)
  assert.equal(margin(0, -365, 0, 4), 74)
  assert.equal(margin(0, 365, Infinity, -Infinity), 74) // first view after a jump
  view[10] = -1
  assert.equal(margin(0, 365, 0, -4), 74) // looking back
  assert.equal(margin(0, -365, 0, 4), 20)
})

test('the reduced margin never reaches a visible corner or an active build square', () => {
  const view = new Array(16).fill(0)
  let released = 0
  for (let i = 0; i < 64; i++) {
    const angle = i * Math.PI / 32
    view[8] = Math.sin(angle)
    view[10] = Math.cos(angle)
    for (let x = -396; x <= 396; x += 18) for (let z = -396; z <= 396; z += 18) {
      const margin = blockMargin(true, x, z, view, -view[8] * 8, -view[10] * 8)
      if (margin === 74 || Math.hypot(x, z) <= 330 + margin) continue
      released++
      assert.ok(Math.hypot(x, z) > 350)
      for (const u of [-72, 72]) for (const v of [-72, 72])
        assert.ok((x + u) * view[8] + (z + v) * view[10] > 0)
    }
  }
  assert.ok(released > 0)
})
