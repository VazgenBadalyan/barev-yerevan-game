import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera, Vector3 } from 'three'
import { aragatsOrigin, fromAragats, onAragats, toAragats } from '../src/aragatsSpot.js'
import { messageView } from '../src/messageView.js'
import { packSpot, readSpot, readWish, wishLink } from '../src/wishLink.js'
import { aragatsDots, cardDots, cardStops } from '../src/cityCards.js'
import { city } from '../src/cityWishes.js'
import { shelf } from '../src/wishShelf.js'
import { nearestView } from '../server/messagePage.js'
import views from '../server/views.json' with { type: 'json' }
import kentron from '../public/map/kentron.json' with { type: 'json' }
import { aragatsGround } from '../src/aragatsGround.js'
import { makeNetwork } from '../src/streets.js'

const ground = aragatsGround(JSON.parse(readFileSync('public/map/aragats.json')))
const near = (a, b, by) => assert.ok(Math.abs(a - b) < by, a + ' is not ' + b)

test('The mountain and Yerevan never share a spot on the map of the messages', () => {
  const { near: field } = ground
  for (const x of [field.x0, field.x0 + field.w * field.cell])
    for (const z of [field.z0, field.z0 + field.h * field.cell]) assert.ok(onAragats(fromAragats({ x, z })), x + ' ' + z)
  // No street of the city reaches the circle that belongs to the mountain.
  const { contains } = makeNetwork(kentron)
  assert.ok(contains(-6154, 3770))
  for (let x = -9000; x <= 9000; x += 150)
    for (let z = -9000; z <= 9000; z += 150) {
      const q = fromAragats({ x, z })
      assert.ok(!onAragats(q) || !contains(q.x, q.z), x + ' ' + z)
    }
  for (const [name, x, z] of views) if (!name.startsWith('aragats')) assert.ok(!onAragats({ x, z }), name)
})

test('A spot on the mountain comes back from a link and from the server where it was', () => {
  const { top } = ground
  for (const [x, z] of [[-4, 9], [top.x, top.z], [-812.4, -1503.7]]) {
    const spot = { ...fromAragats({ x, z }), yaw: 1.1, pitch: -0.1 }
    const saved = readSpot(packSpot(spot).join(',').split(','))
    const url = new URL(wishLink('https://city.example/', { wish: 'Cold wind', name: 'Ani', place: 'Lake Kari', spot }))
    for (const q of [saved, readWish(url.search, url.hash).spot]) {
      assert.ok(onAragats(q))
      const back = toAragats(q)
      near(back.x, x, 0.06)
      near(back.z, z, 0.06)
      near(back.yaw, 1.1, 0.01)
    }
  }
})

test('A bubble stands on the screen where its place is, on the mountain and in Yerevan', () => {
  const at = (camera, x, y, z) => {
    camera.position.set(x, y, z)
    camera.rotation.set(-0.1, 0.7, 0, 'YXZ')
    camera.updateMatrixWorld()
    return camera
  }
  const home = at(new PerspectiveCamera(56, 1.6, 0.1, 9000), -6000, 4, 3000),
    away = at(new PerspectiveCamera(48, 1.6, 0.1, 17000), 12, 9, -40)
  const asked = []
  const view = messageView({ camera: home, floor: (...q) => (asked.push(q), 7), clear: () => 'city' })
  const spot = new Vector3(-6010, 5, 2985)
  assert.deepEqual(spot.clone().project(view), spot.clone().project(home))
  assert.equal(view.floor(-6010, 2985, 3), 7)
  assert.deepEqual(asked, [[-6010, 2985, 3]])
  assert.equal(view.clear(), 'city')
  // Nothing in Yerevan knows the height of the mountain.
  assert.equal(view.floor(aragatsOrigin.x, aragatsOrigin.z), 0)

  view.follow({ camera: away, floor: (x, z) => x + z, clear: () => 'mountain' })
  assert.ok(view.onMountain)
  const local = new Vector3(2, 10, -60),
    seen = new Vector3(...Object.values(fromAragats({ x: 2, y: 10, z: -60 }))).project(view),
    real = local.clone().project(away)
  for (const k of 'xyz') near(seen[k], real[k], 1e-6)
  near(view.floor(aragatsOrigin.x + 2, aragatsOrigin.z - 60), -58, 1e-6)
  assert.equal(view.floor(-6010, 2985), 0)
  assert.equal(view.clear(), 'mountain')

  view.follow(null)
  assert.ok(!view.onMountain)
  assert.deepEqual(spot.clone().project(view), spot.clone().project(home))
})

test('Messages from the mountain stay off the maps of Yerevan, and the other way round', async () => {
  const high = [aragatsOrigin.x - 4, aragatsOrigin.z + 9, 0, 0],
    low = [-6154, 3770.4, 45.8, 5.7]
  const pins = [['w_aaaaaaaaaa', ...high], ['w_bbbbbbbbbb', ...low]]
  const { fetch } = globalThis
  globalThis.fetch = async () => ({ ok: true, json: async () => pins })
  try {
    await city.open('https://city.example')
  } finally {
    globalThis.fetch = fetch
  }
  const mine = shelf.save({ id: 'w_cccccccccc', wish: 'We slept in the car here', name: 'Aram', place: 'Lake Kari', spot: readSpot([aragatsOrigin.x + 20, aragatsOrigin.z, 0, 0]) }).card
  assert.deepEqual(aragatsDots().map((q) => [Math.round(q.x), Math.round(q.z)]).sort(), [[-4, 9], [20, 0]].sort())
  assert.ok(cardDots().every((q) => !onAragats(q)))
  assert.ok(cardDots().some((q) => q.x === low[0]))
  assert.ok(cardStops({ x: -6000, z: 3000 }).every((q) => !onAragats(q)))
  shelf.remove(mine.id)
  assert.equal(aragatsDots().length, 1)
})

test('The page of a message from the mountain shows the mountain', () => {
  const { top, track } = ground
  const spots = [[-4, 9], [top.x, top.z], ...track.line.filter((_, i) => i % 40 === 0)]
  for (const [x, z] of spots)
    for (const yaw of [0, 2, 4]) assert.match(nearestView({ ...fromAragats({ x, z }), yaw }), /^\/views\/aragats-/, x + ' ' + z)
  // Nobody in Yerevan gets one of them.
  for (const [, x, z] of views.filter(([name]) => !name.startsWith('aragats'))) assert.ok(!nearestView({ x, z, yaw: 0 }).includes('aragats'))
})
