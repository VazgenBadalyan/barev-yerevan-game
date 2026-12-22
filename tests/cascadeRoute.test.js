import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, artsWalk, distance } from '../src/streets.js'
import { hill } from '../src/sites.js'
import { ground } from '../src/terrain.js'
import { kozern, atAssembly } from '../src/kozernPlan.js'
import { stands } from '../src/driverPlan.js'
import { courtGuide } from '../src/courtAccess.js'
import { aniAtGarden, filmByCat, gtAtGarden, gardenCircuit, parliamentWalk } from '../src/cascadeRoute.js'

const net = makeNetwork(data)
const taxi = stands.find(s => s.name === 'Parliament')
function clear(p, r) {
  const h = ground(p.x, p.z)
  assert.ok(Number.isFinite(h) && p.x < -2000)
  assert.ok(!net.contact(p.x, p.z, r, h), JSON.stringify(p))
  for (const s of stands) assert.ok(distance(p, s) > 2.55 + r, s.name + ' stand')
}

test('Ani, the film by the cat and the GT circuit share the mapped garden', () => {
  for (const p of [aniAtGarden, filmByCat, hill.world(-9.1, 36.8)]) clear(p, .39)
  assert.ok(distance(filmByCat, hill.world(13.6, 22.19)) < 3)
  assert.ok(distance(gtAtGarden, gardenCircuit.at(-1)) < 3)
  const route = [gtAtGarden, ...gardenCircuit]
  for (const [i, b] of gardenCircuit.entries()) {
    const a = route[i], length = distance(a,b)
    for (let j = 0; j < length; j += .25) {
      clear({ x: a.x + (b.x - a.x) * j / length, z: a.z + (b.z - a.z) * j / length }, 1.25)
    }
  }
})

test('Hold W from the Cascade turn to the Assembly gate, clear of the taxi at both speeds', () => {
  const route = artsWalk.find(q => q.name === 'Cascade to Parliament')
  assert.equal(route, parliamentWalk)
  assert.equal(route.walk.at(-1), kozern[0].lookout)
  assert.ok(taxi)
  const turn = hill.local(route.walk[4].x, route.walk[4].z)
  assert.ok(turn.x < -65 && turn.z > 90)
  for (const speed of [3.86, 7.5]) {
    const guide = courtGuide()
    guide.start(route)
    const p = { ...route.lookout }
    let dx = 0, dz = 0
    const dt = .05
    for (let t = 0; t < 200 && !guide.arrived; t += dt) {
      const step = guide.update(dt, p, route, true, false, speed)
      assert.ok(step)
      dx += (Math.sin(step.angle)*step.speed - dx) * (1 - Math.exp(-23*dt))
      dz += (-Math.cos(step.angle)*step.speed - dz) * (1 - Math.exp(-23*dt))
      p.x += dx*dt
      p.z += dz*dt
      clear(p, .39)
    }
    assert.ok(guide.arrived && distance(p, route) < .23 && !atAssembly(p))
  }
})
