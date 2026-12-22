import test from 'node:test'
import assert from 'node:assert/strict'
import { Euler, PerspectiveCamera, Vector3, Vector4 } from 'three'
import data from '../public/map/kentron.json' with { type: 'json' }
import { terraces } from '../src/terraces.js'
import { setNeighbours, terracePair, terracePose, supperConversation } from '../src/terraceTalk.js'
import { makeNetwork } from '../src/streets.js'
import { ground } from '../src/terrain.js'

const net = makeNetwork(data)
const groups = terraces.flatMap((v, n) => [-1, 1].map(side => terracePair(v, n, side)))
function friends(seats) {
  const pair = seats.map(({ x, z }) => ({
    body: {
      pos: new Vector3(x, ground(x, z), z),
      group: { userData: {}, scale: { y: .94 } },
      eyes: 1.63, portrait(value) { this.near = value },
    },
  }))
  setNeighbours(pair, seats)
  return pair
}

test('all evening pairs stand clear of roads, door centres and mapped walls', () => {
  assert.equal(groups.length, 22)
  assert.equal(new Set(groups.flat().flatMap(a => a.lines)).size, 44)
  for (const [i, seats] of groups.entries()) {
    const { key, site } = terraces[Math.floor(i / 2)]
    const [a, b] = seats
    assert.notEqual(a.name, b.name)
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > .9)
    assert.equal(a.dusk, b.dusk)
    if (i % 2) assert.ok(a.dusk > groups[i - 1][0].dusk)
    for (const { x, z } of seats) {
      assert.ok(Math.abs(site.local(x, z).x) > 1.5, key)
      assert.ok(!net.solid(x, z, ground(x, z)) && !net.contact(x, z, .32, ground(x, z)), key)
      for (const e of net.near(x, z)) {
        const dx = x - e.a.x, dz = z - e.a.z
        const t = Math.max(0, Math.min(e.length, e.nx * dx + e.nz * dz))
        assert.ok(Math.hypot(dx - t * e.nx, dz - t * e.nz) >= e.street.w / 2, key)
      }
    }
  }
})

test('either friend starts the exchange and their neighbour replies once, both framed', () => {
  for (const seats of groups) for (const i of [0, 1]) {
    const chat = supperConversation(), pair = friends(seats)
    const a = pair[i].body, b = pair[1 - i].body
    const duration = chat.start(a, 11)
    assert.ok(duration > 5 && duration < 8)
    assert.equal(a.group.userData.marketLine, seats[i].lines[0])
    const said = [], say = (...line) => said.push(line)
    chat.update(13, say)
    assert.equal(said.length, 0)
    for (const aspect of [.62, 1.4, 1.78]) {
      const cam = new PerspectiveCamera(60, aspect)
      assert.equal(chat.view(cam, () => true), false)
      assert.equal(chat.view(cam, () => false), true)
      for (const friend of [a, b]) {
        const head = friend.pos.clone()
        head.y += friend.eyes - (friend.terrace.seat ? .39 : 0)
        head.project(cam)
        assert.ok(Math.abs(head.x) < .89 && Math.abs(head.y) < .72)
      }
    }
    chat.update(15, say)
    chat.update(15.1, say)
    assert.equal(said.length, 1)
    assert.deepEqual(said[0].slice(0, 2), [b.group.userData.localName, seats[i].lines[1]])
    assert.equal(a.terrace.table.current, pair[1 - i])
    chat.close()
    assert.equal(a.terrace.table.current, null)
    assert.equal(b.near, false)
    assert.equal(chat.view(), false)
  }
})

test('cancel on splash, departure or contact and allow normal conversations afterwards', () => {
  const [a, b] = friends(groups[0])
  const chat = supperConversation()
  for (const status of ['wet', 'hit', 'chase', 'inactive']) {
    assert.ok(chat.start(a.body, 0))
    b[status] = true
    assert.equal(chat.update(4, assert.fail), false)
    chat.close()
    assert.equal(chat.start(a.body, 0), undefined)
    b[status] = false
  }
  b.body.pos.x += 6
  assert.equal(chat.start(a.body, 3), undefined)
  assert.equal(chat.start({}, 6), undefined)
})

test('Dargett guests stay seated while gesturing or reacting', () => {
  const seats = groups.filter(q => q[0].seat)
  assert.equal(seats.length, 2)
  for (const group of seats) for (const person of friends(group)) {
    const body = person.body
    body.root = { position: {} }
    body.canLift = true
    body.expression = new Vector4()
    for (const reacting of [true, false]) {
      const bones = ['Head', 'Chest', 'Spine']
      for (const s of ['L','R']) for (const b of ['UpperLeg', 'LowerLeg', 'Foot', 'UpperArm', 'LowerArm'])
        bones.push(b + '_' + s)
      body.bones = Object.fromEntries(bones.map(key => [key, { rotation: new Euler() }]))
      terracePose(person, .05, reacting)
      assert.ok(Math.abs((body.root.position.y - .065) * body.group.scale.y - .553) < .001)
      assert.ok(body.bones.LowerLeg_L.rotation.x > 1.4)
      assert.ok(body.bones.UpperLeg_R.rotation.x < -1.3)
      assert.ok(body.expression.toArray().every(Number.isFinite))
    }
  }
})
