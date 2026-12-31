import test from 'node:test'
import assert from 'node:assert/strict'
import {arrivalSite,outlook} from '../src/arrival.js'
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
  const {setStorySet,onStreetMap}=await import('../src/sites.js')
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
    // Store the record before waitingSpot reads its comparison clock.
    // A lazy timestamp inside getItem can put the save in the future.
    const saved=JSON.stringify({...q,kept:Date.now()})
    const page={sessionStorage:{getItem:()=>saved}}
    assert.deepEqual(arrivalSite({search:''},page),{x,z})
  }
  assert.equal(builds,0)
  const overlap = [[0,-324],[-109,172],[296,169],[208,52],[208,26]]
  for (const [x,z] of overlap) {
    assert.ok(inCentre(x,z))
    assert.equal(upstairs({x,z,y:180}),false)
    assert.equal(storyYard({x,z}),false)
    home.update(0,{x,z})
    assert.deepEqual(arrivalSite({search:'?start=wish&at='+[x,z,0,0]},{}),{x,z})
  }
  assert.equal(builds,0)
  setStorySet(true)
  try {
    for (const [x,z] of overlap) {
      assert.equal(inCentre(x,z),false)
      assert.ok(onStreetMap(x,z))
      home.update(0,{x,z})
      assert.deepEqual(arrivalSite({search:'?start=wish&at='+[x,z,0,0]},{}),{x,z})
    }
    assert.ok(inCentre(-5290,-20))
    assert.equal(storyYard({x:208,z:52}),true)
    assert.equal(upstairs({x:208,z:26,y:16}),true)
    assert.equal(upstairs({x:208,z:26,y:0}),false)
    assert.equal(builds,1)
  } finally {
    setStorySet(false)
  }
  assert.equal(home.use({x:208,z:26},{}),false)
})

test('Apartment recovery selects the mapped lift while an Avan visit at the same x,z stays on its hill',async()=>{
  const {entrance,savedApartment}=await import('../src/sites.js')
  const loc = {x:208,z:26}
  const back = q=>{
    const saved=JSON.stringify({...loc,...q,kept:Date.now()})
    return arrivalSite({search:''},{sessionStorage:{getItem:()=>saved}})
  }
  assert.deepEqual(back({scene:'apartment'}),entrance)
  assert.deepEqual(back({y:16.85}),entrance)
  assert.deepEqual(back({}),loc)
  assert.deepEqual(back({y:181}),loc)
  assert.deepEqual(back({y:16.85,scene:'city'}),loc)
  assert.equal(savedApartment({...loc,x:235,y:16.85}),false)
})

test('The mapped lift can create the room on demand and Avan cannot retrigger it',async()=>{
  const {inCentre}=await import('../src/sites.js')
  const {storyHome}=await import('../src/storyHome.js')
  let uses=0
  const home=storyHome(()=>({use(){uses++;return true}}),inCentre)
  const lobby={x:208,z:27.6,y:0}
  assert.equal(home.use(lobby,{}),false)
  assert.equal(home.use(lobby,{},true),true)
  assert.equal(home.use(lobby,{}),false)
  assert.equal(uses,1)
})

test('what the first picture shows is known before the city is built',()=>{
  const link=(search,hash='')=>outlook({search,hash},{})
  const near='?start=wish&at=-5293.4,-20.5,15,0'
  assert.equal(link(''),'screen')
  // The buttons of the front page, links whose place is gone, and a name on the big screen.
  for (const search of ['?start=wish','?start=card','?start=vardavar','?start=wish&at=invalid','?start=card&card=nobody-knows-it','?start=screen&id=c_1']) assert.equal(link(search),'museum',search)
  for (const search of ['?start=metro',near,'?start=card&card='+pins[0][0]]) assert.equal(link(search),'streets',search)
  assert.equal(link('','#somewhere'),'streets')
  for (const search of ['?start=aragats','?start=wish&at=-34000,-30000,0,0']) assert.equal(link(search),'',search)
})

test('a reload shows the place where the player stood',()=>{
  const back=(spot,search='')=>outlook({search,hash:''},{sessionStorage:{getItem:()=>JSON.stringify({kept:Date.now(),...spot})}})
  const street={x:-5293,y:0,z:-20}
  assert.equal(back(street),'streets')
  assert.equal(back(street,'?start=aragats'),'streets')
  assert.equal(back({...street,up:[false]}),'','on the way up')
  assert.equal(back({x:-34000,z:-30000}),'','on the mountain')
  assert.equal(back({x:204,y:16.85,z:26,scene:'apartment'}),'','at home')
})
