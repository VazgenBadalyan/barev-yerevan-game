import test from 'node:test'
import assert from 'node:assert/strict'
import { makeNetwork } from '../src/streets.js'
import { sourceCity } from '../tools/split-city.mjs'
import { transitSegments } from '../tools/transit.mjs'
import { transitNear } from '../src/transit.js'
import { timetable } from '../src/busLines.js'
import { bring, take, reclaim } from '../src/breaking.js'
import { carWalls } from '../src/carWalls.js'
import { retireTiles } from '../src/citySquares.js'
import { findBlock } from '../src/living/plan.js'
import { decodeVista } from '../src/vistaData.js'

test('Buses keep their runs but use the current junctions after each change of region', () => {
  const net = makeNetwork(sourceCity().data)
  const local = net.near
  net.busNear = transitNear(transitSegments(net))
  const clock = timetable(net)
  const run = clock.runs[0], s = run.s
  const leg = run.way.legs.findLast(q=>q.s<=s)
  const p = leg.edge.a
  assert.ok(!leg.edge.a.links)
  assert.equal(clock.due(run.body,p,10000).length,0)
  net.busNear = local
  clock.reconnect()
  assert.equal(run.s,s)
  const driver = clock.due(run.body,p,10000).find(v=>v.run===run)
  assert.ok(driver.edge.a.links.length && driver.edge.b.links.length)
  assert.equal(net.matchRoad(driver.edge),driver.edge)
  run.driver = driver
  net.busNear = transitNear(transitSegments(net))
  clock.reconnect()
  assert.equal(run.driver,driver)
  clock.leave(driver)
  assert.ok(Math.abs(run.s-s)<1e-7)
  assert.equal(clock.due(run.body,p,10000).length,0)
})

test('A bench shared by successive regions stops cars until its tile leaves', () => {
  const blank = () => carWalls({boxes:Array.from({length:7},()=>[]),posts:Array.from({length:4},()=>[])})
  const before=blank(), after=blank()
  const q={ x:9, z:13, c:1, s:0, w:1, d:.6, low:-1, top:1 }
  before.bring(42,[q])
  before.restoreInto(after)
  before.restoreInto(after)
  assert.ok(after.standsIn(9,13,.93,0))
  after.take(42)
  assert.ok(!after.standsIn(9,13,.93,0))
  assert.ok(before.standsIn(9,13,.93,0))
})

test('A region change drops the old list and keeps knocked-down objects passable', () => {
  const walls = x => carWalls({ boxes:[[x],[0],[20],[20],[0],[0],[100]], posts:[[],[],[],[]] })
  const old = walls(800), next = walls(900)
  const q = { x:9, y:0, z:0, angle:0, rule:{ foot:[0.4,0.4] } }
  bring('shared bench', [q])
  try {
    old.claim(q, 0.4, 0.4)
    old.restoreInto(next)
    assert.equal(next.standsIn(8,0,.93,0), false)
    assert.equal(next.standsIn(9,0,.93,0), true)
    reclaim({ resident:()=>true }, next)
    q.down = true
    assert.equal(next.standsIn(9,0,.93,0), false)
  } finally {
    q.down = false
    take('shared bench')
  }
})

test('A distant view keeps the original wall attributes, roof steps and tree heights', () => {
  const bytes = new ArrayBuffer(28+24*3+2*3+14)
  new Int32Array(bytes,0,7).set([2,107,3,1,0,3,3])
  new Int16Array(bytes,28,12).set([-231,16,112,1])
  new Uint16Array(bytes,28+16*3,12).set([0,17,4096,26])
  new Uint16Array(bytes,28+24*3,3).set([2,-1,-1])
  new Int16Array(bytes,28+24*3+6,7).set([-1200,103,725,3,0,0,-1200])
  const view = decodeVista(bytes,-300,120)
  assert.equal(view.position[0],-231)
  assert.equal(view.wall[2],4096)
  assert.deepEqual(view.index,new Uint16Array([2,1,0]))
  const high = new ArrayBuffer(28+24*65537+12)
  new Int32Array(high,0,7).set([2,107,65537,0,0,3,3])
  new Uint32Array(high,28+24*65537,3).set([65536,-65536,17])
  assert.deepEqual(decodeVista(high,0,0).index,new Uint32Array([65536,0,17]))
  assert.deepEqual(view.steps,[0,3,3])
  assert.equal(view.trees[0].y,95)
  assert.equal(view.trees[0][0],-312)
  assert.throws(()=>decodeVista(bytes.slice(0,-1),0,0))
})

test('A jump retires unfinished façades before the next frame, keeping shared tiles', () => {
  const block = {id:475880211}, shared = {id:100}
  const net = {blocks:[block, shared]}
  const tiles = new Map([[1,{i:-42,j:24,wall:block.id}],[2,{i:-43,j:23,wall:shared.id}]])
  const removed = []
  assert.equal(findBlock(net,block.id),block)
  net.blocks = [shared,{id:200}]
  assert.equal(findBlock(net,200),net.blocks[1])
  assert.throws(()=>findBlock(net,block.id),/No building/)
  const resident = (x,z) => x === -6120 && z === 3384
  for (let frame=0;frame<2;frame++) {
    retireTiles(tiles,144,resident,slot=>removed.push(slot.wall))
    for (const slot of tiles.values()) assert.equal(findBlock(net,slot.wall),shared)
  }
  assert.deepEqual(removed,[block.id])
  assert.equal(tiles.size,1)
})
