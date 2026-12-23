import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { Mesh, BoxGeometry, MeshBasicMaterial, PerspectiveCamera, Scene, Texture } from 'three'
import { openingView } from '../src/opening.js'

function stage(parallel = true) {
  const sent = []
  const programs = []
  let clock = 0
  const renderer = {
    extensions: { has: () => parallel },
    info: { programs },
    target: null,
    getRenderTarget: () => renderer.target,
    setRenderTarget: (q) => (renderer.target = q),
    initTexture: (q) => {
      sent.push(q)
      clock += 9
    },
    compile: (list) => list.traverse(() => programs.push({ ready: false, isReady: () => programs.ready })),
  }
  const scene = new Scene(),
    camera = new PerspectiveCamera(50, 1, 0.1, 100)
  const map = new Texture({ width: 4, height: 4 })
  map.needsUpdate = true
  const seen = new Mesh(new BoxGeometry(), new MeshBasicMaterial({ map }))
  seen.position.z = -5
  const behind = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
  behind.position.z = 5000
  scene.add(seen, behind)
  scene.updateMatrixWorld(true)
  return { renderer, scene, camera, programs, sent, map, tick: (ms) => (clock += ms), opening: openingView(renderer, scene, () => clock) }
}

test('The first view waits for its programs and textures, then never waits again', () => {
  const q = stage()
  assert.equal(q.opening.hold(q.camera), true)
  assert.equal(q.programs.length, 1, 'only what is near the player is prepared')
  q.opening.drew()
  assert.equal(q.opening.open, false, 'that pass only asked for the programs')
  assert.equal(q.opening.waiting, true)
  assert.deepEqual(q.sent, [q.map])
  assert.ok(q.opening.done > 0 && q.opening.done < 1)
  q.programs.ready = true
  assert.equal(q.opening.waiting, false)
  assert.equal(q.opening.open, false, 'nothing has been drawn yet')
  q.opening.drew()
  assert.equal(q.opening.open, true)
  assert.equal(q.opening.done, 1)
  assert.equal(q.opening.hold(q.camera), false)
})
test('A browser that never answers, or cannot prepare side by side, still opens the city', () => {
  const stuck = stage()
  stuck.opening.hold(stuck.camera)
  assert.equal(stuck.opening.waiting, true)
  stuck.tick(30000)
  assert.equal(stuck.opening.waiting, false)
  const old = stage(false)
  assert.equal(old.opening.hold(old.camera), false)
  assert.equal(old.opening.waiting, false)
  assert.equal(old.opening.open, false)
  old.opening.drew()
  assert.equal(old.opening.open, true)
})
