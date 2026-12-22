import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PerspectiveCamera, Vector3 } from 'three'
import { distance, makeNetwork } from '../src/streets.js'
import { market, marketWalks, counterAt, stalls } from '../src/vernissagePlan.js'
import { neighbours } from '../src/marketLife.js'
import { atCounter, counterClosed, counterDistance, counterView, serve } from '../src/marketSales.js'

const people = [...marketWalks, ...neighbours]
const counters = people.flatMap(({ p, yaw, role }, i) => {
  if (role !== 'offer') return []
  const body = { pos: { ...p, y: 0 }, eyes: 1.62, group: { userData: {} } }
  atCounter({ body, facing: yaw }, i)
  return [body]
})

test('Sellers work behind a counter with a clear spot facing each one', () => {
  const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
  const camera = new PerspectiveCamera()
  const occupied = people.filter(p => !p.speed && p.role !== 'offer')
  assert.equal(counters.length, 35)
  for (const body of counters) {
    const { pos, counter } = body
    const here = market.local(pos.x, pos.z)
    const front = d => ({ x: pos.x + d * counter.x, z: pos.z + d * counter.z })
    const reach = front(2.06)
    if (counter.type !== 'antiques') {
      assert.ok(net.solid(pos.x, pos.z), JSON.stringify(here))
      assert.equal(counterAt(here.x, here.z).type, counter.type)
    } else assert.ok(Math.abs(here.z - 39) < .1)
    assert.ok(!net.contact(reach.x, reach.z, .41), JSON.stringify(here))
    assert.ok(occupied.every(a => distance(a.p, reach) > .82), JSON.stringify(here))
    assert.ok(counterDistance(body, reach) < .82)
    assert.equal(counterDistance(body, front(-1.92)), Infinity)
    assert.equal(counterDistance(body, front(3)), Infinity)
    for (const aspect of [16 / 9, 390 / 844]) {
      camera.aspect = aspect
      assert.ok(counterView(camera, body, (x, z, r, y) => net.contact(x, z, r, y) || net.solid(x, z, y)))
      const eyes = new Vector3(pos.x, body.eyes, pos.z).project(camera)
      assert.ok(Math.abs(eyes.x) < .1 && eyes.y > .1 && eyes.y < .68)
    }
  }
})

test('The camera stall and three signed counters keep their goods and stay staffed after dark', () => {
  assert.equal(counterAt(-3.764, 43.58).type, 'cameras')
  for (const [key, , , side, z] of stalls) assert.equal(counterAt(3.764 * side, z).type, key)
  const visible = phase => counters.filter(b => !counterClosed(b, phase))
  assert.ok(visible(0).length < counters.length)
  assert.equal(visible(1).length, counters.length)
  assert.ok(visible(2).length > counters.length / 2)
  assert.deepEqual(visible(3).map(b => b.counter.type).sort(), ['art', 'cameras', 'coffee', 'rugs'])
})

test('An active conversation survives closing, a second visit and the next morning', () => {
  const seller = counters.find(b => b.counter.type === 'ceramics')
  assert.equal(counterClosed(seller, 1), false)
  const data = seller.group.userData, afternoon = data.marketLine
  assert.match(afternoon, /jug/)
  data.talking = true
  assert.equal(counterClosed(seller, 1), false)
  data.talking = false
  assert.equal(counterClosed(seller, 1), false)
  assert.notEqual(data.marketLine, afternoon)
  data.talking = true
  const line = data.marketLine
  assert.equal(counterClosed(seller, 3), false)
  assert.equal(data.marketLine, line)
  data.talking = false
  assert.equal(counterClosed(seller, 3), true)
  counterClosed(seller, 0)
  assert.match(data.marketLine, /pomegranate/)
})

test('Counter staff can acknowledge a visitor without pulling a hand out of a pocket', () => {
  for (const canLift of [false, true]) {
    const joint = () => ({ rotation: { x: 0, y: 0, z: 0 } })
    const bones = { Head: joint(), Chest: joint(), Spine: joint(), UpperArm_R: joint(), LowerArm_R: joint() }
    const body = { canLift, bones, expression: { w: 0 } }
    serve(body, .78, 1)
    assert.ok(body.expression.w > .4)
    assert.equal(bones.LowerArm_R.rotation.x < 0, canLift)
    assert.ok(bones.UpperArm_R.rotation.x >= -.4)
  }
})
