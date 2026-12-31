import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { centre, cityPoint, overlook } from '../src/republicPlan.js'
import {
  winter,
  treeActive,
  changeSeason,
  initialSeason,
  updateSeason,
  treeContact,
  skirt,
} from '../src/season.js'
import { winterSquare } from '../src/winterSquare.js'
import { snowfall } from '../src/snowfall.js'

beforeEach(() => {
  winter.value = 0
  treeActive.value = 0
})

test('first visits and invalid preferences open in winter, then remember only explicit choices', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const values = new Map()
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) },
    })
    assert.equal(initialSeason(), 1)
    assert.equal(values.size, 0)
    values.set('yerevan.season.v2', 'invalid')
    assert.equal(initialSeason(), 1)
    changeSeason(overlook, 1)
    assert.equal(initialSeason(), 1)
    changeSeason(centre, 1)
    assert.equal(treeActive.value, 1)
    assert.equal(winter.value, 1)
    changeSeason(overlook, 0)
    assert.equal(initialSeason(), 0)
    for (const point of [overlook, centre, cityPoint(0, 34)]) updateSeason(point)
    assert.equal(winter.value, 0)
    assert.equal(treeActive.value, 0)
    Object.defineProperty(globalThis, 'localStorage', {
      get() {
        throw new Error('denied')
      },
    })
    changeSeason(overlook)
    assert.equal(winter.value, 1)
    assert.equal(initialSeason(), 1)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('the city opens in winter, and whoever chose summer finds summer again', async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const values = new Map([['yerevan.season', 'winter']])
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { getItem: (key) => values.get(key), setItem: (key, value) => values.set(key, value) },
    })
    const first = await import('../src/season.js?first-visit')
    assert.equal(first.winter.value, 1)
    assert.ok(first.treeContact(centre.x, centre.z, 1))
    assert.deepEqual([...values], [['yerevan.season', 'winter']])
    first.changeSeason(overlook, 0)
    const next = await import('../src/season.js?chose-summer')
    assert.equal(next.winter.value, 0)
    assert.equal(next.treeContact(centre.x, centre.z, 1), null)
    next.changeSeason(overlook, 1)
    assert.equal(next.initialSeason(), 1)
    assert.equal(values.get('yerevan.season'), 'winter')
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})

test('the trunk protects walkers, vehicles and the camera without obstructing traffic or the highlight', () => {
  changeSeason(overlook, 1)
  const hit = treeContact(centre.x + skirt + 0.15, centre.z, 0.28)
  assert.ok(Math.abs(hit.x - 0.15) < 1e-6)
  assert.equal(hit.z, 0)
  assert.ok(treeContact(centre.x, centre.z + skirt + 0.64, 0.88, 1))
  assert.equal(treeContact(centre.x, centre.z + skirt + 0.64, 0.88, 20), null)
  for (const p of [overlook, cityPoint(0, 16), cityPoint(0, -16), { x: -6187.8, z: 3817.5 }])
    assert.equal(treeContact(p.x, p.z, 3), null)
})

test('a player or car already in the footprint can exit before the tree appears', () => {
  assert.equal(treeContact(centre.x, centre.z, 1), null)
  changeSeason(centre)
  updateSeason(cityPoint(0, 8))
  assert.equal(treeActive.value, 0)
  assert.equal(treeContact(centre.x, centre.z, 1), null)
  updateSeason(cityPoint(0, 14))
  assert.equal(treeActive.value, 1)
  assert.ok(treeContact(centre.x, centre.z, 1))
})

for (const phone of [false, true])
  test((phone ? 'mobile' : 'desktop') + ' winter batches stay small and vanish in summer', () => {
    const scene = new Scene()
    const snow = snowfall(scene, phone)
    const decoration = winterSquare(scene, phone)
    decoration.arch({ width: 10, X: centre.x, Z: centre.z, cos: 1, sin: 0 }, 3, 8, 21)
    const visible = () => {
      let draws = 0,
        triangles = 0,
        points = 0
      scene.traverseVisible((o) => {
        if (!o.geometry) return
        draws++
        const count = o.geometry.attributes.position.count
        if (o.isPoints) points += count
        else triangles += ((o.geometry.index?.count ?? count) * (o.count ?? 1)) / 3
        o.geometry.computeBoundingSphere()
        assert.ok(Number.isFinite(o.geometry.boundingSphere.radius))
      })
      return { draws, triangles, points }
    }
    changeSeason(overlook, 1)
    decoration.update(1, true, 0.88)
    snow.update(1, true)
    const { draws, triangles, points } = visible()
    assert.equal(draws, 5)
    assert.ok(triangles < (phone ? 22000 : 60000), String(triangles))
    assert.ok(points < (phone ? 11500 : 21000), String(points))
    decoration.update(2, false, 0.88)
    assert.equal(visible().draws, 1)
    snow.update(2, false)
    assert.equal(visible().draws, 0)
    changeSeason(overlook)
    decoration.update(3, true, 0.88)
    snow.update(3, true)
    assert.equal(visible().draws, 0)
  })

for (const phone of [false, true])
  test((phone ? 'mobile' : 'desktop') + ' builds winter graphics only where needed and reuses them', () => {
    const scene = new Scene()
    const snow = snowfall(scene, phone)
    const decorations = winterSquare(scene, phone)
    const buffers = () => {
      const found = []
      scene.traverse((obj) => {
        if (obj.geometry) found.push(obj.geometry)
      })
      return found
    }
    const front = { width: 10, X: centre.x, Z: centre.z, cos: 0, sin: 1 }
    decorations.arch(front, 3, 8, 21)
    front.X += 100 // The building builder can be reused after registration.
    decorations.update(0, true, 0)
    snow.update(0, true)
    assert.equal(buffers().length, 0, 'even hidden geometry costs memory at startup')

    changeSeason(overlook, 1)
    decorations.update(1, false, 0)
    snow.update(1, false)
    assert.equal(buffers().length, 0, 'indoors and far from the square')
    snow.update(2, true)
    assert.equal(buffers().length, 1, 'outdoor snow alone')
    snow.hide()
    assert.equal(scene.getObjectByName('Snowfall').visible, false)
    snow.update(3, true)
    decorations.update(3, true, 1)
    const first = buffers()
    assert.equal(first.length, 5)
    assert.ok(scene.getObjectByName('Republic Square • Christmas tree'))
    const arch = scene.getObjectByName('Republic Square • winter').children.find((o) => o.isPoints)
    const position = arch.geometry.attributes.position
    assert.ok(Math.abs(position.getX(0) - 0.65) < 1e-5)
    assert.equal(position.getZ(0), 5)
    for (let i = 0; i < 6; i++) {
      changeSeason(overlook)
      decorations.update(4 + i, true, 0.5)
      snow.update(4 + i, true)
      const current = buffers()
      assert.equal(current.length, first.length)
      first.forEach((geometry, j) => assert.equal(current[j], geometry))
      assert.equal(scene.getObjectByName('Snowfall').visible, Boolean(winter.value))
      assert.equal(scene.getObjectByName('Republic Square • winter').visible, Boolean(winter.value))
    }
  })

test('the square lights cover the clock tower, leave its dial and doorway free, and stay few', () => {
  changeSeason(overlook, 1)
  // How many lights each kind of screen drew before the tower had any.
  for (const [phone, most] of [
    [true, 9246],
    [false, 16640],
  ]) {
    const scene = new Scene()
    const square = winterSquare(scene, phone)
    square.tower({ X: centre.x + 80, Z: centre.z - 70, cos: 1, sin: 0 })
    square.update(0, true, 1)
    const arch = scene.getObjectByName('Republic Square • winter').children.find((o) => o.isPoints)
    const { array } = arch.geometry.attributes.position
    let count = 0
    for (let i = 0; i < array.length; i += 3) {
      const x = array[i] - 80,
        y = array[i + 1]
      assert.ok(Math.abs(x) < 7.2 && y > 0 && y < 30, 'on the tower')
      assert.ok(Math.hypot(x, y - 18.64) > 2.7, 'not on the dial')
      assert.ok(Math.abs(x) > 3.9 || Math.hypot(x, Math.max(0, y - 6)) > 3.9, 'not in the doorway')
      count++
    }
    assert.ok(count > 500)
    let all = 0
    scene.traverse((o) => {
      if (o.isPoints) all += o.geometry.attributes.position.count
    })
    assert.ok(all < most, all + ' lights')
  }
})

test('a summer mission borrows the season and does not lose the winter somebody chose', async () => {
  const kept = new Map()
  const before = globalThis.localStorage
  globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) }
  try {
    const season = await import('../src/season.js?borrowed')
    const p = { x: 9e3, z: 9e3 }
    season.changeSeason(p, 1)
    assert.equal(season.initialSeason(), 1)
    season.changeSeason(p, 0, false)
    assert.equal(season.winter.value, 0)
    assert.equal(season.initialSeason(), 1, 'after a reload it is winter again')
    season.changeSeason(p, 1, false)
    assert.equal(season.winter.value, 1)
  } finally {
    if (before === undefined) delete globalThis.localStorage
    else globalThis.localStorage = before
  }
})
