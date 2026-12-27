import assert from 'node:assert/strict'
import test from 'node:test'
import { buildingParts, buildingPart, regionalIndex } from '../src/cityRecords.js'
import { cityCues } from '../src/cityCues.js'
import { east, south, makeNetwork } from '../src/streets.js'
import { sourceCity } from '../tools/split-city.mjs'
import { plotId } from '../src/plotVisit.js'

test('A replacement region invalidates the guide and building lookup, preserving split wings', () => {
  const net = {blocks:[{id:3,pts:[{x:east,z:south}]},{id:3,pts:[{x:east+1,z:south}]}]}
  const counter = regionalIndex(net, current => ({size:current.blocks.length}))
  const old = counter()
  assert.equal(counter(),old)
  assert.equal(buildingParts(net,3).length,2)
  assert.equal(buildingPart(net,'3,10,0',east,south),net.blocks[1])
  net.blocks = []
  assert.equal(counter().size,0)
  assert.equal(buildingPart(net,'3,10,0',east,south),undefined)
})

test('Lightweight positions for signs, walks, shops and the street atlas survive a map change', () => {
  const net = makeNetwork(sourceCity().data)
  for (const block of net.blocks) {
    if (block.curb) continue
    const key = plotId(block,east,south)
    assert.equal(buildingPart(net,key,east,south),block)
  }
  const cues = cityCues(net)
  assert.doesNotThrow(() => JSON.stringify(cues))
  // The pavement survey moves a junction, leaving space for one more
  // post. Identify that layout from the actual lane coordinates.
  const paving = [...net.vertices.values()].some(({x,z}) =>
    Math.abs(x*10-Math.round(x*10))>1e-6 || Math.abs(z*10-Math.round(z*10))>1e-6)
  for(const [,,x,z] of cues.posts) {
    assert.ok(!net.solid(x,z))
    assert.ok(net.nearest(x,z).d>=3.4)
  }
  net.forget()
  assert.equal(cues.walks.length,34)
  assert.equal(cues.assembly.length,4)
  assert.equal(cues.posts.length,paving?1673:1672)
  assert.equal(cues.lines.length,58)
  assert.equal(cues.rails.length,175)
  assert.equal(cues.shops.signs.length,cues.shops.offsets.length)
  assert.ok(cues.shops.offsets.some(v=>v>0))
  assert.ok(cues.shops.offsets.every(Number.isFinite))
})
