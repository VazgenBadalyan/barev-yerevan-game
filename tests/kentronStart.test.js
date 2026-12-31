import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { nearbyStreets } from '../src/living/nearby.js'
import { nextBlocks } from '../src/streaming.js'
import { builder } from '../src/perfBuild.js'
import { districtTravel } from '../src/districtTravel.js'
import { duringLoad } from '../src/nextRegion.js'
import { routeGraph } from '../src/routeGraph.js'
import { nextTurn } from '../src/driveRoute.js'
import { addressMatch, searchAddresses } from '../src/mapData.js'
import { key as addressKey } from '../src/address.js'
import { landSections } from '../src/openLandMap.js'
import { plotKeys } from '../tools/plot-keys.mjs'
import { driveSpeed } from '../tools/drive-pauses.mjs'

test('Delayed phone launch keeps the packaged manifest and entry after the inline script ends', async () => {
  const source = readFileSync(new URL('../web/load.js',import.meta.url),'utf8')
  for (const old of [false, true]) {
  const scripts = [], urls = []
  const document = {
    currentScript:{dataset:{game:'./assets/game-abc.js',city:'./map/city/index.bin'}},
    createElement:()=>({}), head:{append:e=>scripts.push(e.src)},
  }
  let resume
  const sandbox = {
    document, window:{addEventListener(){}}, phone:true, canvas:{getContext:()=>({})},
    watchPhoneStart:()=>({recovery:true}), remembered:()=>1, fromAragats:1, clearing:2500,
    setTimeout(fn,ms) { assert.equal(ms,2500); resume=fn },
    steady:fn=>fn(), fetch:url=>{urls.push(url);return new Promise(()=>{})},
    ...(!old && { DecompressionStream }),
  }
  runInNewContext(source.slice(source.indexOf('function boot()'),source.indexOf('waitingRoom(document'))+'\nboot()',sandbox)
  document.currentScript=null
  assert.deepEqual(urls,[])
  resume()
  // iPhones before iOS 16.4 cannot unpack it and take the plain list.
  assert.deepEqual(urls,['./map/city/index.' + (old ? 'json' : 'bin')])
  assert.deepEqual(scripts,['./assets/game-abc.js'])
  }
})

test('Only drawing code near the approach loads, even with repeated and negative tile keys', async () => {
  const calls = []
  const bank = nearbyStreets(name=>{calls.push(name); return {name}},144,575)
  const rows = [{name:'square',pieces:[[-43*2000+26],[-42*2000+26]]},{name:'north',pieces:[[-49*2000+5]]}]
  const here = {x:-6154,z:3770}
  await Promise.all([bank.prepare(rows,here),bank.prepare(rows,here)])
  assert.deepEqual(calls,['square'])
  assert.ok(bank.ready([rows[0]]))
  assert.equal(bank.ready([rows[1]]),false)
  await bank.prepare(rows,{x:-6941,z:807})
  assert.deepEqual(calls,['square','north'])
  assert.ok(bank.ready(rows))
  for (const p of [here,{x:-6941,z:807}]) assert.equal([...landSections(p)].length,4)
})

test('An unavailable eastern block cannot starve its ready neighbours',()=>{
  const ready = ({i,j}) => i>=0 && i<4 && j>=0 && j<4
  const results = nextBlocks(511,216,144,new Map([[6001,true]]),1,0,330,false,ready)
  assert.equal(results.length,1)
  assert.ok(ready(results[0]))
})
test('A discarded tile closes its pending drawing pass exactly once',()=>{
  let disposed = 0
  const draw = builder(function*(){try {yield} finally {disposed++}},0)
  assert.equal(draw({i:1,j:2},false),false)
  draw.cancel()
  draw.cancel()
  assert.equal(disposed,1)
})
test('Cancellation wins over a stalled centre import and its eventual late completion',async()=>{
  const request = new AbortController()
  let finish, installed = false
  const result = duringLoad(request.signal,new Promise(resolve=>{finish=resolve})).then(()=>{installed=true})
  request.abort()
  await assert.rejects(result,{name:'AbortError'})
  finish()
  await new Promise(setImmediate)
  assert.equal(installed,false)
})
test('Cancelling upstairs never requests Avan',()=>{
  const requests = []
  const trip = districtTravel({
    ready:()=>false, here:()=>({x:208,z:22,scene:'apartment'}), reset(){},cancel(){},
    view:{show(){},hide(){}},load(p){requests.push(p);return new Promise(()=>{})},
  })
  trip.request({x:-6207,z:3815},'Square',()=>assert.fail())
  trip.back()
  assert.equal(requests.length,1)
  assert.equal(trip.busy,false)
})
test('A streamed junction keeps the turn direction and the outgoing street',()=>{
  const graph=routeGraph({
    names:[['First Street',''],['Second Street','']],
    points:[0,0,300,0,600,0,300,400],
    ways:[[0,8,0,1,[0,1,2]],[1,8,0,1,[1,3]]],count:3,
  })
  const path=graph.route({x:-6000,z:3000},{x:-5970,z:3030})
  assert.match(nextTurn(path).text,/Right in 30 m · Second/)
  assert.ok(path.every(p=>!p.links))
})
test('Search finds Cyrillic names and letter-only house numbers from the real index',async()=>{
  const lookup=searchAddresses(async name=>JSON.parse(readFileSync(new URL('../public/map/'+name+'.json',import.meta.url))))
  for(const key of ['улицаачаряна39/25','charagaytainդ']) assert.ok((await lookup.lookup(key)).has(key),key)
})
test('Former plot URLs follow the original corner when a ring splits, with no ambiguous guesses',()=>{
  const part = (x,z)=>[123,5,[x,z,21,8,10,4]]
  const old = [part(10,4)]
  assert.deepEqual(plotKeys(old,[part(21,8),[123,4,[5,6,2,3,4,5]]]),{'123,10,4':'123,21,8'})
  assert.deepEqual(plotKeys(old,[part(21,8),part(22,8)]),{})
  const aliases = JSON.parse(readFileSync(new URL('../public/map/plotKeys.json',import.meta.url)))
  assert.equal(aliases['901278719,9878,31834'],'901278719,9882,31834')
})
test('A fast hyphenated district drive uses the same speed in reports and capture',()=>{
  assert.equal(driveSpeed('nor-nork-fast'),148)
  assert.equal(driveSpeed('nor-nork'),34)
})

test('A lost drawing module shows each solid once and can load on a later approach',async t=>{
  const {fallbackSolids} = await import('../src/living/nearby.js')
  const row = {name:'park',pieces:[[0],[0],[2000]],solids:[
    {x:32,z:24}, {x:152,z:24}, {x:53,z:27,carsOnly:true}, {x:75,z:18,living:'car'},
  ]}
  assert.deepEqual(row.pieces.map((_,i)=>fallbackSolids(row,144,i).map(p=>p.x)), [[32],[],[152]])
  let calls=0
  t.mock.method(console, 'warn', ()=>{})
  const bank=nearbyStreets(async name=>{
    if(++calls===1) throw Error('lost request')
    return {name}
  },144,528)
  const p={x:140,z:9}
  await bank.prepare([row],p)
  assert.ok(bank.ready([row]))
  assert.equal(bank.modules.has(row.name),false)
  await bank.prepare([row],p)
  assert.equal(calls,2)
  assert.equal(bank.modules.get(row.name).name,'park')
})

test('Standalone search ignores unavailable shards instead of retrying the filesystem',async t=>{
  const previous=globalThis.window
  t.after(()=>{ if(previous===undefined)delete globalThis.window;else globalThis.window=previous })
  globalThis.window={bundleFiles:{'map/search/61.json':'blob:example'}}
  const seen=[]
  const bank=searchAddresses(async name=>{seen.push(name);return {keys:[],entries:[]}})
  await bank.lookup('whitepoplar')
  await bank.lookup('xyglass')
  await bank.lookup('arami')
  assert.deepEqual(seen,['search/61'])
})

test('One survey can run at a time and a failed map install restores every output', async t=>{
  const {withSurveyLock, installSet} = await import('../tools/stage-district.mjs')
  const {mkdtempSync,mkdirSync,writeFileSync,rmSync}=await import('node:fs')
  const {tmpdir}=await import('node:os')
  const {join}=await import('node:path')
  const dir=mkdtempSync(join(tmpdir(),'barev-survey-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  assert.throws(()=>withSurveyLock(dir,()=>withSurveyLock(dir,()=>{})),{code:'EEXIST'})
  assert.equal(withSurveyLock(dir,()=>true),true)
  const stage=join(dir,'stage')
  mkdirSync(stage)
  for(const name of ['roads','walls'])writeFileSync(join(dir,name),'original '+name)
  writeFileSync(join(stage,'roads'),'new roads')
  assert.throws(()=>installSet(dir,stage,['roads','walls']),{code:'ENOENT'})
  for(const name of ['roads','walls'])assert.equal(readFileSync(join(dir,name),'utf8'),'original '+name)
  mkdirSync(join(dir,'public/map/search'),{recursive:true})
  writeFileSync(join(dir,'public/map/search/index.json'),'{}')
  assert.throws(()=>installSet(dir,stage,['public/map/search']),/Unrecognised/)
})

test('A yielded central build restores the playable graph and never resumes after teardown',()=>{
  const source = readFileSync(new URL('../src/cityStream.js',import.meta.url),'utf8')
  const live = {registerSite(){}}, net = {registerSite(){}}
  let grid=0
  const context={streets:live,current:true,useStreets(s){context.streets=s},DOMException}
  const step = runInNewContext(source.slice(source.indexOf('function centreStep('),source.indexOf('async function replace('))+'\ncentreStep',context)
  const region={net,activate(){grid=1;return ()=>{grid=0}}}
  const steps=(function*(){
    assert.equal(grid,1)
    assert.equal(context.streets,net)
    assert.equal(net.registerSite,live.registerSite)
    yield .5
    throw Error('draw failed')
  })()
  assert.equal(step(region,steps).value,.5)
  assert.equal(grid,0)
  assert.equal(context.streets,live)
  assert.notEqual(net.registerSite,live.registerSite)
  assert.throws(()=>step(region,steps),/draw failed/)
  assert.equal(context.streets,live)
  assert.equal(grid,0)
  context.current=null
  assert.throws(()=>step(region,steps),{name:'AbortError'})
  assert.ok(source.indexOf('prepareCentre.build(')<source.lastIndexOf('install({...region'))
})

test('A numbered street differs from a house with the same normalised key',async()=>{
  const addresses=searchAddresses(async name=>JSON.parse(readFileSync(new URL('../public/map/'+name+'.json',import.meta.url))))
  for(const [name,id] of [['Bagrevand 19 Street',539860383],['Lepsius 1-st Street',151543080],['Հյուսիսային ճառագայթ 2',168360105]]) {
    const key=addressKey(name)
    const matches=await addresses.lookup(key)
    assert.equal(addressMatch(matches,key).id,id)
    assert.equal(addressMatch(matches,key,name)?.id,id===168360105 ? id : undefined)
  }
})
