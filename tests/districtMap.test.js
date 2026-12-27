import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {addresses, graphData} from '../tools/atlas.mjs'
import {sourceCity} from '../tools/split-city.mjs'
import {makeNetwork} from '../src/streets.js'
import {addressIndex} from '../src/address.js'
import {decodeAddress,initial,searchAddresses} from '../src/mapData.js'
import {fitDistricts} from '../src/districtMap.js'
import {stringify} from '../tools/build-map.mjs'

const read = name => readFileSync(new URL('../public/map/'+name+'.json',import.meta.url),'utf8')
const net = makeNetwork(sourceCity().data)

test('Atlas includes all 12 district outlines, labels inside city bounds and main roads',()=>{
  const atlas=JSON.parse(read('districts'))
  assert.equal(atlas.timestamp,net.data.timestamp)
  assert.equal(new Set(atlas.districts.map(d=>d[0])).size,12)
  assert.equal(new Set(atlas.districts.map(d=>d[1])).size,12)
  const {x,z,scale}=fitDistricts(atlas,1680,822)
  for(const [,title,hy,u,v,rings] of atlas.districts) {
    assert.ok(rings.length && title && hy)
    assert.ok(Math.abs(u-x)*scale<840 && Math.abs(v-z)*scale<411)
    for(const ring of rings) assert.deepEqual(ring.slice(-2),ring.slice(0,2))
  }
  assert.ok(atlas.roads.length>500)
})

test('All address aliases and safe visits survive independent address lookup',()=>{
  const {matches,locate}=addressIndex(net)
  const shards=addresses(net)
  assert.ok(read('routes')===stringify(graphData(net)),'Roads are stale. Run npm run atlas.')
  let total=0
  for (const [letter,shard] of shards) {
    assert.ok(read('search/'+letter)===stringify(shard),'Address index is stale. Run npm run atlas.')
    const {keys,entries}=JSON.parse(read('search/'+letter))
    for(const [key,index] of keys) {
      const entry=matches.get(key)
      assert.equal(initial(key),letter)
      assert.ok(entry,key)
      const {door,...target}=locate(entry)
      const {name,hy,id,destination}=decodeAddress(entries[index])
      assert.deepEqual([name,hy,id],[entry.name,entry.hy,entry.id])
      assert.deepEqual(destination,target,key)
      ++total
    }
  }
  assert.equal(total,matches.size)
})

test('Only the requested address shard loads and late answers never replace a newer search',async()=>{
  const calls=[]
  const client=searchAddresses((path,signal)=>new Promise(resolve=>calls.push({path,signal,resolve})))
  assert.equal(calls.length,0)
  const one=client.lookup('abovyan')
  const next=client.lookup('aram')
  assert.equal(one,next)
  assert.equal(calls.length,1)
  const two=client.lookup('tumanyan')
  assert.ok(calls[0].signal.aborted)
  assert.equal(calls[1].path,'search/74')
  calls[1].resolve(JSON.parse(read(calls[1].path)))
  assert.ok((await two).size)
  calls[0].resolve(JSON.parse(read(calls[0].path)))
  await one
  assert.equal(two,client.lookup('teryian'))
  client.close()
})
