import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { streetSigns, streetExtras } from '../src/shopPlan.js'
import { shopAlignment } from '../src/shopAlignment.js'
import { venuePrep } from '../src/venuePrep.js'
import { plotId } from '../src/plotVisit.js'
import study from '../src/tumanyanStops.json' with { type: 'json' }
import views from '../previews/Kentron/Tumanyan/Fronts.json' with { type: 'json' }
import { elevation } from '../src/elevation.js'

const net = makeNetwork(data)
test('Rounded shop centres move only outwards, without moving their gameplay pins', () => {
  const signs = streetSigns(data.shops).concat(streetExtras),
    original = JSON.stringify(signs)
  const offset = shopAlignment(net.blocks, signs)
  let moved = 0
  for (const [id, x, z, nx, nz, w] of signs) {
    const d = offset(id, east + x / 10, south + z / 10, nx, nz, w)
    assert.ok(d >= 0 && d < 0.078)
    if (d > 0) moved++
    if (id === 32850119) assert.ok(d > 0.05 && d < 0.06)
  }
  // Gaidz has lettering on the door mesh. The imported shop pin must
  // survive, but a second full-width sign would cover the stone surrounds.
  const gaidz = ([id, , , , , , , , name]) => id === 1015155509 && name === 'Lahmajun Gaidz'
  assert.ok(data.shops.some(gaidz))
  assert.ok(!signs.some(gaidz))
  const tower = ([id]) => id === 532973770
  assert.deepEqual(data.shops.filter(tower).map((q) => q[8]).sort(), ['Brioni', 'Canali'])
  assert.ok(!signs.some(tower))
  assert.equal(moved, 572 + 13 + 7 + 2 + 35 + 10 + 20 + 16 + 5 + 63 + 1) // One more on the Nubarashen extension.
  assert.equal(JSON.stringify(signs), original)
  assert.equal(offset(32850119, 0, 0, 0, 1, 3), 0)
})
test('All comparison cameras start clear of car lanes and walls on the intended block', () => {
  const ids = new Set(net.blocks.map((b) => plotId(b, east, south)))
  assert.equal(views.length, 19)
  for (const r of views) {
    const key = [r.id, r.x, r.z].join(',')
    assert.ok(ids.has(key))
    const [u, v, yaw, pitch] = study[key],
      x = east + u,
      z = south + v,
      y = elevation(x, z)
    assert.deepEqual(study[key], r.pose)
    assert.ok(Number.isFinite(yaw) && pitch > -1 && pitch < 0.8)
    assert.ok(!net.contact(x, z, 0.71, y) && !net.solid(x, z, y), r.title)
    const p = net.nearest(x, z)
    assert.ok(p.d - p.edge.street.w / 2 > 0.8, r.title)
  }
})
test('On approach each frame queues at most one representative shader or texture', () => {
  const operations = [],
    cam = {},
    mirror = { camera: {}, getRenderTarget: () => 1 }
  let target = 0
  const renderer = {
    extensions: { has: () => true },
    getRenderTarget: () => target,
    setRenderTarget: (t) => {
      target = t
    },
    compile: (obj, c) => {
      assert.equal(target, c === cam ? 0 : 1)
      operations.push('compile')
    },
    initTexture: () => operations.push('map'),
  }
  const material = { map: { image: {} }, customProgramCacheKey: () => 3 }
  const root = {
    traverse: (visit) => {
      for (let i = 0; i < 7; i++) visit({ isMesh: true, material })
    },
  }
  const prep = venuePrep(renderer, cam, {}, root, 195, mirror)
  prep(600)
  assert.equal(operations.length, 0)
  for (let i = 1; i <= 6; i++) {
    prep(275)
    assert.equal(target, 0)
    assert.equal(operations.length, Math.min(i, 3))
  }
  assert.deepEqual(operations, ['compile', 'compile', 'map'])
  const fast = venuePrep(renderer, cam, {}, root, 195, mirror)
  fast(2)
  fast(245)
  assert.equal(operations.length, 3)
})
