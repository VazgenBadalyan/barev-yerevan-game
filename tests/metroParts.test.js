import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { floorPlan } from '../src/outingPlan.js'
import { stops } from '../src/metroLine.js'
import { has } from '../src/metroAlphabet.js'
import { turnstiles } from '../src/metroTurnstiles.js'

// engine.js opens a window with pictures. The parts only want to know if this is a phone.
registerHooks({
  resolve: (name, context, next) => (name === './engine.js' ? { url: 'data:text/javascript,export const phone = false', shortCircuit: true } : next(name, context)),
})
const { escalator, escalatorSize } = await import('../src/metroEscalator.js')

// A heap and materials that take everything and draw nothing.
const nothing = () => new Proxy(function () {}, { get: (_, name) => (name === Symbol.toPrimitive ? () => 0 : nothing()), set: () => true, apply: () => nothing() })
globalThis.document ??= { createElement: nothing }
const hall = () => ({ plan: floorPlan(), paint: { all: [], lit: () => ({ uniforms: {} }) }, phone: false, materials: nothing(), signs: null })

// Somebody who stands still on the steps and only goes where they take him.
function stand(kit, e, lane, u, seconds) {
  const p = e.at(e.laneX(lane), u), dt = 1 / 60
  for (let t = 0; t < seconds; t += dt) {
    e.update(dt, p)
    const under = kit.plan.under(p.x, p.z, p.y + 0.05)
    assert.ok(under, `lane ${lane}: no floor at ${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}`)
    assert.ok(Math.abs(under.y - p.y) < 0.42, `lane ${lane}: a jump of ${(under.y - p.y).toFixed(2)} m`)
    p.y = under.y
    const carry = under.floor.carry
    if (carry) (p.x += carry[0] * dt), (p.z += carry[2] * dt)
  }
  return p
}

test('the escalator brings everybody to the right end, whatever way it looks', () => {
  for (const [yaw, rise] of [[0, 12], [Math.PI, 18], [Math.PI / 2, 6]]) {
    const kit = hall(), e = escalator(kit, nothing(), { x: 3, z: -7, y: 1, yaw, rise, lanes: ['down', 'up', 'up'], lamps: null, vault: false })
    const time = e.run / 1.3 + 4
    for (const u of [2, e.run / 2, e.run - 2]) {
      assert.ok(Math.abs(stand(kit, e, 0, u, time).y - 1) < 0.02, `down from ${u.toFixed(1)} m, yaw ${yaw}`)
      for (const lane of [1, 2]) assert.ok(Math.abs(stand(kit, e, lane, u, time).y - 1 - rise) < 0.02, `up from ${u.toFixed(1)} m, yaw ${yaw}`)
    }
  }
})

test('a hall can ask for the size before it builds', () => {
  const kit = hall(), e = escalator(kit, nothing(), { rise: 15, lanes: ['down', 'up'], lamps: null, vault: false }), size = escalatorSize({ rise: 15, lanes: 2 })
  assert.ok(Math.abs(e.run - size.run) < 1e-6)
  assert.ok(Math.abs(e.width - size.width) < 1e-6)
})

test('a row of gates lets people in and out', () => {
  const block = () => {}, spot = (x, z, yaw, i, j) => [x + i, z + j]
  for (const count of [3, 4, 5, 6, 8]) {
    const { gates } = turnstiles(hall(), nothing(), { spot, block, barrier: block, heard: block })
    const { passes, width } = gates(nothing(), { count, kind: 'plain' })
    assert.equal(passes.length, count)
    assert.ok(passes.some((q) => q.way === 'in') && passes.some((q) => q.way === 'out'), `${count} gates`)
    assert.ok(width / count > 0.8, 'wide enough to walk through')
  }
})

test('every station name can be written in metal letters', () => {
  for (const { id, hy, ru } of stops) for (const name of [hy, ru]) for (const char of name.toUpperCase().replace(/[\s\-–.«»]/g, '')) assert.ok(has(char), `${id}: ${char} in ${name}`)
})
