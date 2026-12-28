import test from 'node:test'
import assert from 'node:assert/strict'
import { byteCache, batchFiles, nextRegion, canReuse, hasRoad, buildInFrames } from '../src/nextRegion.js'
import { regionSteps, prepareRegion } from '../src/cityStream.js'
import { routeGraph } from '../src/routeGraph.js'
import { splitCity,sourceCity } from '../tools/split-city.mjs'
import { areaAt } from '../src/region.js'
import { squareFiles } from '../src/citySquares.js'
import routes from '../public/map/routes.json' with {type:'json'}

test('ahead, planned turn, side road and immediate return are covered without extending the back',()=>{
  const squares={}
  for(let i=-5;i<6;i++)for(let j=-5;j<6;j++)squares[i+'_'+j]={local:true,shared:[]}
  const grid={squares,side:288}
  const p={x:148,z:148}
  const start=nextRegion(grid,p,{x:0,z:0})
  const drive=nextRegion(grid,p,{x:42,z:0},[p,{x:148,z:786}],3900)
  for(const key of start.active)assert.ok(drive.active.includes(key))
  assert.ok(drive.active.length>start.active.length)
  assert.ok(drive.active.includes('3_0') && drive.active.includes('0_3'))
  assert.ok(!drive.active.includes('-3_0') && !drive.active.includes('0_-3'))
  assert.ok(hasRoad(grid,drive.active,{x:288,z:290},100))
  assert.ok(!hasRoad(grid,drive.active,{x:-555,z:18},100))
})
test('the backtrack cache retains only its byte budget and recently used pages',()=>{
  const cache=byteCache(16)
  cache.put('a',new Uint8Array(8))
  cache.put('b',new Uint8Array(8))
  assert.ok(cache.take('a'))
  cache.put('c',new Uint8Array(6))
  assert.equal(cache.take('b'),undefined)
  assert.equal(cache.stats().size,14)
  cache.put('a',new Uint8Array(1))
  assert.equal(cache.stats().size,7)
  cache.clear()
  assert.equal(cache.stats().files,0)
})
test('cancelled construction stops before the next batch',async()=>{
  const c=new AbortController()
  let called=0
  const work=(function*(){called++;yield;called++})()
  c.abort()
  await assert.rejects(buildInFrames(work,c.signal),{name:'AbortError'})
  assert.equal(called,0)
})
test('staged and synchronous street indices agree, with no mutation of active data',()=>{
  const {index,files}=splitCity(sourceCity())
  const graph=routeGraph(routes)
  const p={x:-6830,z:2305}
  const active=areaAt(index,p.x,p.z)
  const pages=new Map(squareFiles(index,active).map(id=>[id,files.get(id)]))
  const args=[index,pages,active,graph,{},p]
  const current=prepareRegion(...args)
  const steps=regionSteps(...args)
  const before=current.net.edges.length
  let count=0,part
  do {
    part=steps.next()
    assert.equal(current.net.edges.length,before)
    count++
  }while(!part.done)
  assert.ok(count>10)
  assert.deepEqual(part.value.net.blocks.map(b=>b.id),current.net.blocks.map(b=>b.id))
  assert.equal(part.value.net.edges.length,before)
  const edge=current.net.edges[0]
  current.net.forget()
  assert.equal(current.net.edges.length,0)
  assert.equal(edge.a.links.length,0)
  assert.equal(part.value.net.edges.length,before)
})

test('A distant parcel does not force a rebuild until it approaches a predicted view',()=>{
  const index={side:576,squares:{'0_0':{local:true,shared:['east']}},
    parcels:{east:[780,0,860,100]}}
  const still={x:0,z:0}
  const original=nextRegion(index,{x:0,z:50},still)
  assert.ok(!original.files.includes('east'))
  const covered=(x,z,r)=>780-x>r
  const near=nextRegion(index,{x:100,z:50},still)
  assert.ok(near.files.includes('east'))
  assert.ok(canReuse(original.key,covered,near))
  assert.ok(!canReuse(original.key,covered,nextRegion(index,{x:100,z:50},{x:34,z:0})))
  assert.ok(!canReuse(original.key,covered,nextRegion(index,{x:165,z:50},still)))
  assert.ok(canReuse(near.key,()=>true,original))
  assert.ok(!canReuse(undefined,undefined,original))
  index.squares['1_0']={local:true,shared:[]}
  assert.ok(!canReuse(near.key,()=>true,nextRegion(index,{x:100,z:50},still)))
})

test('a batch larger than the cache reuses roads and roofs before admitting misses',()=>{
  const cache=byteCache(12)
  const wanted=batchFiles(['east','south','west'])
  assert.ok(wanted.has('east-roofs') && !wanted.has('north-roofs'))
  const page=new Uint8Array(4)
  for(const key of ['east-roofs','north','east']) cache.put(key,page)
  cache.put('south',page,wanted)
  cache.put('west',page,wanted)
  assert.equal(cache.take('north'),undefined)
  assert.equal(cache.take('west'),undefined)
  for(const key of ['east-roofs','east','south'])assert.equal(cache.take(key),page)
  assert.equal(cache.stats().size,12)
  cache.put('west',page,new Set(['west','east']))
  assert.equal(cache.take('west'),page)
  assert.equal(cache.take('east-roofs'),undefined)
  assert.equal(cache.stats().size,12)
})

test('one retreating square can wait for the next rebuild without delaying new streets',()=>{
  const index={side:576,squares:{}}
  for(let i=0;i<5;i++)index.squares[i+'_0']={local:true,shared:[]}
  const plan=(x,speed=34)=>nextRegion(index,{x,z:200},{x:speed,z:0})
  const a=plan(1170)
  const keep=(b,covered=()=>true,active=a.active,key=a.key)=>canReuse(key,covered,b,active,index)
  const b=plan(1200)
  assert.ok(a.active.includes('0_0')&&!b.active.includes('0_0'))
  assert.ok(keep(b))
  assert.ok(!keep(b,()=>false))
  assert.ok(!keep(b,undefined,a.active.concat('4_0')))
  assert.ok(!keep(b,undefined,a.active.map(id=>id==='1_0'?'4_0':id)))
  assert.ok(!keep(b,undefined,a.active,a.key.replace('|','/centre|')))
  assert.ok(!keep(plan(1200,0)))
  assert.ok(!keep(plan(1280)))
  assert.ok(!keep(plan(1700)))
})
