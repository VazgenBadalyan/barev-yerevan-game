import test from 'node:test'
import assert from 'node:assert/strict'
import {districtTravel} from '../src/districtTravel.js'

function trip() {
  const current={x:30,z:12,place:'Square'}
  const requests=[],changes=[],shown=[]
  let buttons,active=current
  const manager=districtTravel({
    ready:q=>q.x===active.x,here:()=>({...current}),cancel(){},reset(){},
    view:{show:name=>shown.push(name),hide:()=>shown.push('hide'),progress(){},
      fail:(_,retry,back)=>{buttons={retry,back}}},
    load:q=>new Promise((yes,no)=>requests.push({q,done:()=>{active=q;yes(true)},fail:no})),
    restore:q=>changes.push('restore'+q.x)
  })
  const jump=x=>manager.request({x,z:20},String(x),()=>changes.push(x))
  return {manager,jump,requests,changes,shown,buttons:()=>buttons}
}
const turn=()=>new Promise(resolve=>setImmediate(resolve))
test('a quick change cancels the first arrival and reports the new destination immediately',async()=>{
  const t=trip()
  t.jump(60)
  t.jump(70)
  assert.deepEqual(t.shown,['60','70'])
  assert.equal(t.manager.origin.x,30)
  t.requests[0].done()
  await turn()
  assert.deepEqual(t.changes,[])
  t.requests[1].done()
  await turn()
  assert.deepEqual(t.changes,[70])
  assert.equal(t.manager.busy,false)
})
test('retry keeps the old position until the surface exists',async()=>{
  const t=trip()
  t.jump(90)
  t.requests[0].fail(Error('offline'))
  await turn()
  assert.ok(t.manager.busy)
  assert.deepEqual(t.changes,[])
  t.buttons().retry()
  t.requests[1].done()
  await turn()
  assert.deepEqual(t.changes,[90])
})
test('return cancels a failed travel without moving the player',async()=>{
  const t=trip()
  t.jump(50)
  t.requests[0].fail(Error('offline'))
  await turn()
  t.buttons().back()
  assert.equal(t.manager.busy,false)
  assert.deepEqual(t.changes,[])
})
test('a missing road stops movement and can return to the last safe point',async()=>{
  const t=trip()
  t.manager.barrier({x:95,z:50},{x:30,z:12})
  t.requests[0].fail(Error('offline'))
  await turn()
  t.manager.back()
  assert.deepEqual(t.changes,['restore30'])
})
test('a replacement trip cancelled at a road barrier restores the last safe position',()=>{
  const t=trip()
  t.manager.barrier({x:52,z:20},{x:30,z:12})
  t.jump(75)
  t.manager.back()
  assert.deepEqual(t.changes,['restore30'])
  assert.equal(t.manager.busy,false)
})
