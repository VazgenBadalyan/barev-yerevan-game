import test from 'node:test'
import assert from 'node:assert/strict'
import { Ground, yardSpace, coverYard, dice, bits } from '../src/yardPlan.js'
import { byteCache } from '../src/nextRegion.js'

test('Remembered tree, shrub and lamp footprints match the original ground grid', () => {
  const random = dice(487)
  for (const i of [-73, -40, -1, 0, 1, 99]) for (const j of [-1, 0, 22, 83]) {
    const expected = new Ground(i, j), actual = new Ground(i, j)
    const positions = () => Array.from({ length: 618 }, () => [
      expected.x - 4 + random()*176, expected.z - 4 + random()*176,
    ])
    const wood = positions()
    wood.low = positions()
    const poles = positions().map(([x,z]) => ({x,z}))
    for (const u of [-1.1, -.7, 0, .4, 1.1, 165.35, 166.9, 167.95, 168, 168.4, 169.1]) {
      for (const v of [-1, 0, .4, .8, 33.2, 167.6, 168.8]) {
        wood.push([expected.x+u,expected.z+v])
        poles.push({x:expected.x+v,z:expected.z+u})
      }
    }
    for(const [x,z] of [...wood,...wood.low]) expected.disc(x,z,1.1,bits.tree)
    for(const q of poles) expected.disc(q.x,q.z,1,bits.keep)
    const replay = yardSpace(actual,wood,poles)
    assert.ok(replay.length <= wood.length + wood.low.length + poles.length)
    coverYard(actual, replay)
    assert.deepEqual(actual.cells,expected.cells)
  }
})

test('Empty yards, trees and steps all fit the shared allowance', () => {
  const memory = byteCache(1024*1024)
  for (let i = 0; i < 19000; i++) {
    memory.put('steps:'+i, { wall: 0, dir:1, byteLength:128 })
    memory.put('yard:'+i, { cells: new Uint32Array(), byteLength:192 })
  }
  assert.equal(memory.take('steps:0'),undefined)
  assert.ok(memory.stats().size <= 1024*1024)
  assert.ok(memory.stats().files < 8200)
  assert.equal(memory.take('steps:18999').wall,0)
})
