import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { flockAt, pigeons } from '../src/pigeons.js'
import { size, useStreets } from '../src/streets.js'
import { prepareViews } from '../src/cityPrep.js'

test('one shared flock can warm up on approach without spawning any birds early', () => {
  const bench = {kind:'bench', x:-7300, z:8400}
  while (!flockAt(bench)) bench.x++
  const i = Math.floor(bench.x / size), j = Math.floor(bench.z / size)
  useStreets({pool:[], fixtures:(a,b) => a===i && b===j ? [bench] : []})
  const scene = new Scene()
  const step = pigeons(scene, new Map())
  const at = d => ({x:bench.x+d,z:bench.z})
  const warmed = []
  const ask = bird => warmed.push(bird)
  step(at(250), 0, false, ask)
  assert.equal(scene.children.length, 0)
  step(at(200), 0.1, false, ask)
  step(at(165), 0.2, false, ask)
  assert.equal(warmed.length, 1)
  assert.equal(scene.children[0], warmed[0])
  assert.equal(warmed[0].visible, false)
  const phone = new Scene()
  pigeons(phone, new Map())(at(180), 0, true)
  assert.equal(phone.children.length, 0)
})

test('preparing an actor requests both views and restores the target on a failed compilation', () => {
  const calls = []
  const renderer = {
    target:'original',
    getRenderTarget(){return this.target},
    setRenderTarget(t){this.target=t},
    compile(group,camera){group.traverse(o=>calls.push([o,camera,this.target]))},
  }
  const mirror = {camera:'reflection', getRenderTarget:()=> 'water'}
  prepareViews(renderer, {}, 'screen', ['bird'], mirror)
  assert.deepEqual(calls,[['bird','reflection','water'],['bird','screen','original']])
  renderer.compile = () => { throw Error('interrupted') }
  assert.throws(()=>prepareViews(renderer, {}, 'screen', ['bird'], mirror), /interrupted/)
  assert.equal(renderer.target,'original')
})
