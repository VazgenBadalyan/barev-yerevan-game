import test from 'node:test'
import assert from 'node:assert/strict'
import { Texture, TextureLoader } from 'three'
import { groundStream } from '../src/groundStream.js'
import { byteCache } from '../src/nextRegion.js'
import { groundFrame } from '../src/groundPages.js'

// Feed the same nonblocking query lifecycle as WebGL. A late decode must
// never resurrect a texture from the other end of a journey.
test('Far ground keeps a fallback during occlusion, travel, decode and context recovery', async t => {
  const original = {window: globalThis.window, Image:globalThis.Image}
  t.after(() => {
    for (const [key,val] of Object.entries(original)) {
      if (val === undefined) delete globalThis[key]
      else globalThis[key] = val
    }
  })
  globalThis.window = {}
  const decodes = [], requests = []
  globalThis.Image = class {
    decode() { return new Promise(resolve=>decodes.push(resolve)) }
  }
  t.mock.method(TextureLoader.prototype,'load',()=>new Texture())
  t.mock.method(globalThis,'fetch',async (url,{signal})=>{
    requests.push({url,signal})
    return new Response(new Uint8Array([0]))
  })
  let visible = false, ready = false, lost = false, queries = 0
  const gl = {
    ANY_SAMPLES_PASSED:1, QUERY_RESULT_AVAILABLE:2, QUERY_RESULT:3,
    createQuery:()=>({}), beginQuery(){queries++}, endQuery(){},
    deleteQuery(){queries--}, isContextLost:()=>lost,
    getQueryParameter(q, code) {
      if (code === this.QUERY_RESULT_AVAILABLE) return ready
      assert.ok(ready && !lost)
      return visible
    },
  }
  const domElement = new EventTarget()
  const renderer = {domElement,getContext:()=>gl}
  const camera = {far:1180}
  const material = texture => ({texture, dispose(){this.disposed=true}})
  const cache = byteCache(16)
  const ground = groundStream(renderer, camera, true, material, cache)
  const mesh = {material:ground.coarse}, here = {x:groundFrame.x,z:groundFrame.z}, away = {x:-5000,z:4000}
  const draw = (view=camera) => {
    mesh.onBeforeRender(renderer,null,view)
    mesh.onAfterRender()
  }
  const detach = ground.attach(mesh,0)
  const checkBatch = (expected, space = true) => {
    let included = false
    ground.collect({reset(){},add(){included = space; return space}})
    assert.equal(included, expected)
    assert.equal(mesh.visible, !expected)
  }
  ground.update(here,true)
  checkBatch(false)
  draw({})
  assert.equal(queries,0)
  draw()
  ground.update(here,true)
  assert.equal(queries,1)
  checkBatch(true)
  checkBatch(false, false)
  assert.equal(requests.length,0)
  ready = true
  ground.update(here,true)
  assert.equal(queries,0)
  assert.equal(requests.length,0)
  checkBatch(true)
  const clock=t.mock.method(performance,'now',()=>100000)
  ground.update(here,true)
  checkBatch(false)
  draw()
  lost = true
  ground.update(here,true)
  queries = 0
  lost = false
  domElement.dispatchEvent(new Event('webglcontextrestored'))
  visible = true
  const load = async () => {
    draw()
    ground.update(here,true)
    await new Promise(setImmediate)
    assert.equal(queries,0)
    assert.equal(mesh.material,ground.coarse)
    assert.equal(decodes.length,1)
    checkBatch(false)
    return decodes.shift()
  }
  const late = await load()
  assert.equal(requests[0].url,'./map/city/ground-small-0.webp')
  ground.update(away,true)
  assert.ok(requests[0].signal.aborted)
  late()
  await new Promise(setImmediate)
  assert.equal(mesh.material,ground.coarse)
  assert.equal(cache.stats().files, 0)
  const finish = await load()
  finish()
  await new Promise(setImmediate)
  const detail = mesh.material
  assert.notEqual(detail,ground.coarse)
  checkBatch(false)
  let released = false
  detail.texture.addEventListener('dispose',()=>{released=true})
  ground.update(here,true)
  draw()
  assert.equal(queries,0)
  ground.update(away,true)
  assert.ok(released && detail.disposed)
  assert.equal(mesh.material,ground.coarse)
  assert.equal(cache.stats().size, 1)
  const again = await load()
  again()
  await new Promise(setImmediate)
  assert.equal(requests.length, 2)
  assert.equal(cache.stats().hits, 1)
  assert.notEqual(mesh.material, detail)
  assert.notEqual(mesh.material, ground.coarse)
  const old = mesh.material
  detach()
  assert.equal(mesh.material, ground.coarse)
  assert.ok(old.disposed)
  draw()
  assert.equal(queries, 0)
  const cancel = ground.attach(mesh,0)
  draw()
  assert.equal(queries, 1)
  cancel()
  assert.equal(queries, 0)
  const retire = ground.attach(mesh,0)
  const finishLate = await load()
  retire()
  const replacement = ground.attach(mesh,1)
  finishLate()
  await new Promise(setImmediate)
  assert.equal(mesh.material, ground.coarse)
  replacement()
  clock.mock.restore()
})
