import assert from 'node:assert/strict'
import test from 'node:test'
import { prepareStationPool } from '../src/stationReflection.js'

function start(parallel = true) {
  const events = []
  let ready = false
  const old = {isReady:()=>{throw Error('ordinary program')}}
  const fresh = {isReady:()=>ready, getUniforms(){assert.ok(ready)}}
  const renderer = {
    extensions:{has:()=>parallel}, info:{programs:[old]}, target:'city',
    getRenderTarget(){return this.target},
    setRenderTarget(a){this.target = a},
    compile(objects, camera, world){
      assert.equal(this.target,'reflection')
      world.traverseVisible(q => assert(q.isLight))
      objects.traverse(q => events.push(q.name))
      if (!this.info.programs.includes(fresh)) this.info.programs.push(fresh)
    }
  }
  const pool = {
    camera:{layers:{}}, material:{uniforms:{}}, getRenderTarget:()=> 'reflection',
    onBeforeRender(){events.push(this === pool ? 'mirror' : 'bad')}
  }
  const materials = Array.from({length:65}, (_,n) => ({name:n,material:{},layers:{test:()=>true}}))
  const scene = {traverseVisible(use){
    use({isLight:true})
    use({name:'hidden',material:{},layers:{test:()=>false}})
    use(pool)
    materials.forEach(use)
  }}
  let tick = 0
  const global = {value:1}
  const step = prepareStationPool(renderer,scene,pool,global,() => (tick+=4))
  return {events,step,renderer,pool,global,finish:()=>{ready=true}}
}
test('station reflections prepare in bounded batches and leave global lights and targets alone', () => {
  const {events,step,renderer,pool,global,finish} = start()
  step(500,1)
  assert.equal(events.length,0)
  step(310,1.1)
  assert.equal(events.length,64)
  assert.equal(renderer.target,'city')
  step(180,1.2)
  assert.equal(events.length,65)
  step(105,1.3)
  pool.onBeforeRender()
  assert.equal(events.length,65)
  assert.equal(global.value,1)
  finish()
  step(90,1.4)
  step(80,1.6)
  assert(pool.material.uniforms.mirrored.value > 0 && pool.material.uniforms.mirrored.value < 1)
  pool.onBeforeRender()
  assert.equal(events.at(-1),'mirror')
  step(78,2)
  assert.equal(pool.material.uniforms.mirrored.value,1)
  global.value = 0
  step(80,3)
  assert.equal(pool.material.uniforms.mirrored.value,0)
})
test('a missed turn drops partial work, released programs are ignored and readiness is bounded', () => {
  const {step,renderer,pool,events} = start()
  step(310,1)
  step(420,2)
  renderer.info.programs.length = 0
  step(310,3)
  assert.equal(events.length,128)
  step(290,3.1)
  renderer.info.programs.length = 0
  step(100,3.2)
  step(100,4)
  pool.onBeforeRender()
  assert.equal(events.at(-1),'mirror')
  const retry = start()
  retry.step(60,0)
  retry.step(60,2.1)
  retry.step(60,2.8)
  retry.pool.onBeforeRender()
  assert.equal(retry.events.at(-1),'mirror')
})
test('non-parallel drivers keep the standard reflection and errors restore the previous target', () => {
  const plain = start(false)
  plain.step(60,0)
  plain.pool.onBeforeRender()
  assert.deepEqual(plain.events,['mirror'])
  const {renderer,step} = start()
  renderer.compile = () => {throw Error('lost')}
  assert.throws(() => step(310,0),/lost/)
  assert.equal(renderer.target,'city')
})

test('a new mobile scene is sampled after the main camera assigns its reflection layer', () => {
  const {step,renderer,events} = start()
  renderer.info.render = {frame:22}
  step(100,0)
  step(100,0.02)
  assert.equal(events.length,0)
  renderer.info.render.frame++
  step(100,0.04)
  assert.equal(events.length,64)
  step(500,1)
  step(100,2)
  assert.equal(events.length,64)
  renderer.info.render.frame++
  step(100,2.02)
  assert.equal(events.length,128)
})

test('first-use lookups follow readiness and stay within the frame allowance', () => {
  const {step,renderer,finish} = start()
  step(240,0)
  step(200,.03)
  const seen = []
  const extra = [1,2,3].map(i => ({isReady:()=>true,getUniforms(){seen.push(i)}}))
  renderer.info.programs.push(...extra)
  step(180,.06)
  assert.deepEqual(seen,[1])
  // The third program belongs to a block that has already unloaded.
  renderer.info.programs.pop()
  finish()
  for (let i = 1; i <= 5; i++) step(160,.06+i*.03)
  assert.deepEqual(seen,[1,2])
})
