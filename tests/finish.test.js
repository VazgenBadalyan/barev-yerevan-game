import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { PerspectiveCamera, Scene } from 'three'
import { finishing } from '../src/finish.js'

function stage() {
  const programs = [], looks = new Map(), drawn = []
  let target = null
  const renderer = {
    info: { programs }, capabilities: { maxSamples: 4 }, shadowMap: { enabled: true }, autoClear: true,
    getContext: () => ({ isContextLost: () => false }), getScissorTest: () => false,
    getRenderTarget: () => target, setRenderTarget: (q) => (target = q),
    getDrawingBufferSize: (size) => size.set(800, 600),
    properties: { get: (m) => looks.get(m) ?? (looks.set(m, {}), looks.get(m)) },
    compile(q) {
      const program = { ready: false, isReady() { return this.ready } }
      programs.push(program)
      renderer.properties.get(q.material).currentProgram = program
    },
  }
  const finish = finishing(renderer, { value: 0 }), camera = new PerspectiveCamera(), scene = new Scene()
  const picture = () => ((drawn.length = 0), finish.render((q) => drawn.push(q), scene, camera, false), drawn.length)
  return { finish, camera, programs, picture }
}

test('A talk is drawn like the street until its own program is ready', () => {
  const { finish, programs, picture } = stage(), plain = picture()
  finish.focus = true
  assert.equal(picture(), plain)
  assert.equal(programs.length, 1, 'it is asked for')
  picture()
  assert.equal(programs.length, 1, 'once')
  programs[0].ready = true
  assert.equal(picture(), plain + 1)
})

test('Where nobody can tell when a program is ready, the last step is not left out for ever', () => {
  const { finish, camera, programs, picture } = stage()
  assert.equal(finish.prepare().length, 3)
  assert.equal(finish.wanted(camera), false)
  finish.trust()
  assert.equal(finish.wanted(camera), true)
  const plain = picture()
  finish.focus = true
  assert.equal(picture(), plain + 1)
  assert.ok(programs.length > 3)
})
