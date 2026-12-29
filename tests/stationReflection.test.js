import assert from 'node:assert/strict'
import test from 'node:test'
import { preparePoolReflection } from '../src/poolReflection.js'

function start(parallel = true, reach) {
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
  const step = preparePoolReflection(renderer,scene,pool,global,reach,() => (tick+=4))
  return {events,step,renderer,pool,global,materials,finish:()=>{ready=true}}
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

test('a late street and the first camera turn join the warmup before the pool draws', () => {
  const {step, pool, materials, events, finish} = start()
  step(200, 0)
  step(180, .1)
  const mesh = name => ({name, material: {}, layers: {test: () => true}})
  materials.push(mesh('far houses'))
  finish()
  for (let i = 2; i <= 7; i++) step(95, i / 10)
  assert.equal(events.filter(n => n === 'far houses').length, 1)
  materials.push(mesh('shelter glass'))
  pool.onBeforeRender()
  assert.equal(events.includes('mirror'), false)
  assert.equal(events.includes('shelter glass'), false)
  for (let i = 8; i <= 12; i++) step(80, i / 10)
  pool.onBeforeRender()
  assert.deepEqual(events.slice(-2), ['shelter glass', 'mirror'])
  assert.equal(events.filter(n => n === 1).length, 1)
})

test('continuously arriving pedestrians cannot keep the water blank', () => {
  const {step, pool, materials, events, finish} = start()
  finish()
  for (let i = 0; i < 26; i++) {
    materials.push({name: 'walker' + i, material: {}, layers: {test: () => true}})
    step(100, i / 60)
    pool.onBeforeRender()
  }
  assert.ok(events.includes('mirror'))
  assert.ok(pool.material.uniforms.mirrored.value > 0)
})

test('The park pond starts on its own approach and drops unfinished requests on departure', () => {
  const {events, step, pool, finish} = start(true, 180)
  step(191, 0)
  step(182, 1)
  assert.deepEqual(events, [])
  step(178, 1.1)
  assert.equal(events.length, 64)
  step(188, 1.2)
  pool.onBeforeRender()
  assert.equal(events.length, 64)
  step(179, 2)
  step(169, 2.1)
  finish()
  step(130, 2.2)
  step(119, 2.6)
  pool.onBeforeRender()
  assert.equal(events.at(-1), 'mirror')
  assert.equal(pool.material.uniforms.mirrored.value, 1)
})
