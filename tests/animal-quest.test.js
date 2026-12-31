// The way of "Water for a friend" through its steps, without a city around it.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { registerHooks } from 'node:module'
import dogs from '../src/animalQuestPlan.json' with { type: 'json' }

// The animals think without a picture, so the graphics may stay away.
const graphics = 'data:text/javascript,' + encodeURIComponent('export const phone = false, evening = { value: 0 }, scene = null, renderer = null, paint = null, warmUp = null')
registerHooks({ resolve: (name, from, next) => (/\/(engine|squareShow)\.js$/.test(name) ? { url: graphics, shortCircuit: true } : next(name, from)) })
const { animalQuest } = await import('../src/animalQuest.js')
const { follower } = await import('../src/animalFollow.js')
const { Cat } = await import('../src/catMind.js')

function city(more = {}) {
  const first = dogs[0], player = { x: first.come[0][0], y: 0, z: first.come[0][1], vx: 0, vz: 0, speed: 0, driving: false }
  const world = { player, time: 0, ground: () => 0, clear: () => true, open: () => true, bare: () => true, road: () => false, findOpen: (x, z) => ({ x, z }) }
  const nav = { destination: null, select: (q) => (nav.destination = q) }
  const animals = { awake: new Map(), world }, care = { task: null }
  const guide = { active: false, start: () => {} }
  const quest = animalQuest({ animals, care, camera: new T.PerspectiveCamera(), nav, guide, travel() {}, here: () => true, cars: () => [], leaveStory() {}, call() {}, toast() {}, changed() {}, win: () => true, ...more })
  const arrive = () => {
    const q = quest.state.q, me = { plan: { name: q.name }, x: player.x + 2, y: 0, z: player.z, high: 0.5, yaw: 0, doing: 'rest', time: 0, full: 0, stop() {}, take() {}, goHome() {} }
    animals.awake.set(me.plan, me)
    return me
  }
  return { quest, nav, care, player, arrive }
}

test('a way that the player chose on the map stays, and the dog waits for its end', () => {
  const { quest, nav, care, arrive } = city(), own = { x: 1, z: 1 }
  nav.destination = { x: 9, z: 9 }
  quest.start()
  assert.ok(nav.destination.paws, 'who starts the mission wants to go to the dog')
  const me = arrive()
  quest.step(0.1, false)
  assert.equal(quest.state.stage, 'food')
  nav.select(own)
  care.onFed(me)
  assert.equal(quest.state.stage, 'lead')
  assert.equal(nav.destination, own)
  quest.step(0.1, false)
  assert.equal(nav.destination, own)
  nav.select(null)
  quest.step(0.1, false)
  assert.ok(nav.destination.paws)
  // Once shown it is up to him: a way he closes does not come back.
  nav.select(null)
  quest.step(0.1, false)
  assert.equal(nav.destination, null)
})
test('while the dog eats, nobody is asked to feed it', () => {
  const { quest, arrive } = city()
  quest.start()
  const me = arrive()
  quest.step(0.1, false)
  assert.match(quest.tip(false), /^F {3}Feed/)
  me.care = () => {}
  assert.match(quest.tip(false), /is eating$/)
})
test('another job ends it, and without animals it does not begin', () => {
  let busy = false
  const { quest } = city({ elsewhere: () => busy })
  quest.start()
  busy = true
  quest.step(0.1, false)
  assert.equal(quest.pending, false)
  const phone = city({ missing: () => true })
  assert.match(phone.quest.start(), /no room/)
  assert.equal(phone.quest.pending, false)
  assert.equal(phone.quest.missing, true)
})
test('a dog that could not come after a call can be called again', () => {
  const me = { plan: {}, x: 0, y: 0, z: 0, high: 0.5, yaw: 0, pace: 1, speed: 0, name: 'stand', stop() {}, take() {}, go() {}, put() {} }
  const world = { clear: () => false, open: () => false, bare: () => false, road: () => false }
  const walk = follower(me, { world, player: { x: 12, y: 0, z: 0, vx: 0, vz: 0, speed: 0 }, cars: () => [], unseen: () => false })
  walk.call()
  for (let t = 0; t < 19; t += 0.1) walk.step(0.1)
  assert.equal(walk.called, true)
  for (let t = 0; t < 2; t += 0.1) walk.step(0.1)
  assert.equal(walk.called, false)
})
test('a cat leaves the bonnet when somebody pushes the car away', () => {
  for (const room of [true, false]) {
    let there = true
    const perch = { x: 5, y: 0.9, z: 5, yaw: 0, still: () => there }
    const world = { winter: true, time: 0, player: { x: 0, y: 0, z: 0, speed: 0 }, ground: () => 0, bonnet: () => perch, open: () => room, clear: () => room, findOpen: () => null, restSpot: () => null, somebody: () => null, sight: () => null, dogNear: () => null, tap: () => null }
    const cat = new Cat({ body: 'cat', x: 5, z: 5, car: true }, world)
    assert.ok(cat.settle())
    for (let i = 0; i < 20; i++) cat.update(0.05)
    assert.equal(cat.perch, perch)
    assert.ok(cat.y > 0.8)
    there = false
    for (let i = 0; i < 40; i++) cat.update(0.05)
    assert.equal(cat.perch, null)
    assert.ok(cat.y < 0.1, 'it is down on the ground: ' + cat.y)
  }
})

test('checking a distant dog leaves the mission, story and navigation untouched',()=>{
  const actions=[]
  const {quest,nav}=city({here:()=>false,travel:q=>actions.push(q),leaveStory:()=>actions.push('leave')})
  const old=nav.destination={x:1,z:1}
  const target=quest.travelTarget()
  assert.ok(target)
  assert.equal(quest.pending,false)
  assert.equal(nav.destination,old)
  assert.deepEqual(actions,[])
  quest.start()
  assert.equal(actions[0],'leave')
  assert.deepEqual(target,{x:actions[1].x,z:actions[1].z})
})
