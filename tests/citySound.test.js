import test from 'node:test'
import assert from 'node:assert/strict'
import { birdsong, busy, chirps, loud, passing, place, roar } from '../src/citySoundPlan.js'
import { greenery, treesNear, watersNear } from '../src/cityEars.js'
import { citySound } from '../src/citySound.js'
import { waters } from '../src/waterPlaces.js'

test('a sound is on its own side and louder when near', () => {
  const me = { x: 0, y: 0, z: 0 }, ahead = { x: 0, z: 1 }
  // Facing +z in this world, the right hand points to -x.
  assert.ok(place(me, ahead, { x: -6, z: 1 }).pan > 0.5 && place(me, ahead, { x: 6, z: 1 }).pan < -0.5)
  assert.ok(loud(4, 9) > loud(30, 9) * 3)
})
test('a passing car is foreseen, a parked one is not', () => {
  const me = { x: 0, z: 0 }
  assert.deepEqual(passing(me, { x: -30, z: 5 }, 10, 0), { t: 3, d: 5 })
  assert.ok(passing(me, { x: 30, z: 5 }, 10, 0).t < 0)
  assert.equal(passing(me, { x: -30, z: 5 }, 0, 0), null)
})
test('the hours, the season and the streets are heard', () => {
  assert.ok(busy(18) > busy(4) * 3)
  assert.equal(birdsong(1, false), 0)
  assert.ok(birdsong(6, false) > birdsong(13, false) && birdsong(9, true) < birdsong(9, false))
  assert.ok(roar([{ d: 5, w: 14 }]) > roar([{ d: 80, w: 14 }]) * 3)
})
test('birds sing in the parks and hardly at all between houses', () => {
  const lawn = { type: 'park', w: 1, pts: [{ x: 0, z: 0 }, { x: 140, z: 0 }, { x: 140, z: 140 }, { x: 0, z: 140 }] }
  const net = { features: (i, j) => (i === 0 && j === 0 ? [lawn, { ...lawn, w: 2 }] : []) }
  const inside = greenery(net, { x: 70, z: 70 }), beside = greenery(net, { x: -20, z: 70 }), away = greenery(net, { x: -90, z: 70 })
  assert.equal(inside.share, 1)
  assert.ok(beside.share > 0.05 && beside.share < 0.5 && beside.x > 0)
  assert.equal(away.share, 0)
  assert.ok(chirps(1, 0) > chirps(0, 5) * 8)
})
test('trees and water are looked up around the player', () => {
  const tiles = new Map([[-42 * 2000 + 19, { wood: [[-5990, 2760, 9, 0], [-5910, 2760, 9, 0]] }]])
  assert.equal(treesNear(tiles, { x: -5985, z: 2770 }).length, 1)
  assert.equal(treesNear(null, { x: 0, z: 0 }).length, 0)
  assert.ok(waters.length > 30 && waters.every((q) => Number.isFinite(q.x + q.z)))
})
test('the fountains are silent in winter, the drinking springs are not', () => {
  const jet = waters.find((q) => q.kind === 'fountain'), tap = waters.find((q) => q.kind === 'spring' && q.x < 0)
  assert.ok(watersNear(jet, 0).includes(jet))
  assert.ok(!watersNear(jet, 1).some((q) => q.kind === 'fountain'))
  assert.ok(watersNear({ y: 0, ...tap }, 1).includes(tap))
})
test('a recording is downloaded only when it is about to be heard', async () => {
  const param = () => ({ value: 0, setTargetAtTime() {}, cancelScheduledValues() {} })
  const node = () => ({ gain: param(), frequency: param(), Q: param(), pan: param(), playbackRate: param(), connect() {}, disconnect() {}, start() {}, stop() {} })
  const ctx = { currentTime: 0, createGain: node, createBiquadFilter: node, createStereoPanner: node, createBufferSource: node }
  const asked = [], sound = citySound(ctx, node(), { load: async (name) => (asked.push(name), { duration: 20 }) })
  const view = {
    p: { x: 0, y: 0, z: 0 }, ahead: { x: 0, z: 1 }, hour: 9, winter: false, high: 0, cars: [], trees: [], waters: [],
    roads: [{ d: 5, w: 14 }], green: { x: 0, z: 0, share: 0 },
  }
  const wait = async (more) => { for (let i = 0; i < 4; i++) sound.update(0.2, { ...view, ...more }), await null, await null }
  assert.deepEqual(asked, [])
  await wait()
  assert.deepEqual(asked, ['street'])
  assert.deepEqual(sound.playing.beds, ['street'])
  await wait({ waters: [{ x: 3, y: 0, z: 0, kind: 'fountain', size: 1 }] })
  assert.deepEqual(asked, ['street', 'water'])
  await wait({ green: { x: 0, z: 0, share: 1 } })
  assert.deepEqual(asked, ['street', 'water', 'birds'])
  // A car on its way past brings the sounds of cars.
  const car = { pos: { x: -30, y: 0, z: 5 } }
  for (let i = 0; i < 12; i++) (car.pos.x += 2), await wait.call(null, { cars: [{ car }] })
  assert.ok(asked.includes('pass1'))
})
