import test from 'node:test'
import assert from 'node:assert/strict'
import {arrivalSite} from '../src/arrival.js'
import {keptSpot} from '../src/sameSpot.js'
import {overlook} from '../src/republicPlan.js'
import pins from '../src/cardPins.json' with {type:'json'}
test('choose local geometry for a message or plot before building the city',()=>{
  const arrive=search=>arrivalSite({search},{})
  assert.deepEqual(arrive('?start=wish&at=-5293.4,-20.5,15,0'),{x:-5293.4,z:-20.5})
  assert.deepEqual(arrive('?start=plot&plot=123,7066,-30205'),{x:-5293.4,z:-20.5})
  assert.deepEqual(arrive('?start=wish&at=-34000,-30000,0,0'),overlook)
  assert.deepEqual(arrive('?start=wish&at=invalid'),overlook)
  const [id,x,z]=pins.find(([,x,z])=>x<-1250 && x>-10000)
  assert.deepEqual(arrive('?start=card&card='+id),{x,z})
})
test('a phone return from Aragats uses the saved district once and keeps the game state',()=>{
  const value={x:-5293,z:-20,kept:Date.now(),from:'aragats',cash:2356}
  let data=JSON.stringify(value)
  const page={sessionStorage:{getItem:()=>data,removeItem:()=>{data=null}}}
  assert.deepEqual(arrivalSite({search:'?start=square'},page),{x:value.x,z:value.z})
  assert.deepEqual(keptSpot(page),value)
  assert.equal(keptSpot(page),null)
})

test('Named street tours open their own region without an intermediate square visit',async()=>{
  const {startPlaces}=await import('../tools/start-places.mjs')
  const starts=startPlaces()
  assert.ok(Object.keys(starts).length>=79)
  for (const [place,[x,z]] of Object.entries(starts)) {
    const q=arrivalSite({search:'?start='+place},{},starts)
    assert.deepEqual(q,{x,z},place)
    assert.ok(x<-1250 && Number.isFinite(z),place)
  }
  assert.deepEqual(arrivalSite({search:'?start=toString'},{},starts),overlook)
})

test('Nor Nork links and recovery select the eastern streets while the story keeps its own terrain',async()=>{
  const {inCentre,storyClearance,storyYard,upstairs}=await import('../src/sites.js')
  const {storyHome}=await import('../src/storyHome.js')
  const {packSpot}=await import('../src/wishLink.js')
  const {elevation}=await import('../src/elevation.js')
  let builds=0
  const home=storyHome(()=>{builds++;return {update(){}}},inCentre)
  for(const [x,z] of [[-1126.8,1705.7],[-947,643],[986,2863]]) {
    const q={x,z,yaw:.02,pitch:0}
    assert.ok(inCentre(x,z) && storyClearance(x,z)>288)
    assert.equal(storyYard(q),false)
    assert.equal(upstairs({...q,y:150}),false)
    home.update(0,q)
    assert.equal(home.use(q,{}),false)
    const at=packSpot(q).join(',')
    assert.deepEqual(arrivalSite({search:'?start=wish&at='+at},{}),{x,z})
    const page={sessionStorage:{getItem:()=>JSON.stringify({...q,kept:Date.now()})}}
    assert.deepEqual(arrivalSite({search:''},page),{x,z})
  }
  assert.equal(builds,0)
  for(const [x,z] of [[0,-324],[-109,172],[296,169],[208,52]]) {
    assert.equal(inCentre(x,z),false)
    assert.equal(elevation(x,z),0)
    assert.deepEqual(arrivalSite({search:'?start=wish&at='+[x,z,0,0]},{}),overlook)
    home.update(0,{x,z})
  }
  assert.equal(storyYard({x:208,z:52}),true)
  assert.equal(upstairs({x:208,z:52,y:16}),true)
  assert.equal(upstairs({x:208,z:52,y:0}),false)
  assert.equal(builds,1)
})
