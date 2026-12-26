import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DirectionalLight, Group, Mesh, PerspectiveCamera, Scene, BoxGeometry } from 'three'
import { phoneScenery, phoneMirror, reflectedScenery } from '../src/phoneScenery.js'
import { frameBudget, pixelRatio } from '../src/frameBudget.js'
import { restful } from '../src/rest.js'

test('Normal mobile play paces 30 fps across refresh rates and avoids bursts after interruptions', () => {
  for (const rate of [30, 60, 90, 120]) {
    const pace = restful(0, true)
    const run = (from, busy) => {
      let count = 0
      for (let i = 0; i < rate; i++) {
        const now = from + i * 1000 / rate + 0.3 * Math.sin(i)
        if (!pace.skip(now, true, busy)) count++
      }
      return count
    }
    assert.equal(run(0, true), 30)
    assert.equal(run(1000, true), 30)
    assert.equal(pace.skip(4000, true, true), false)
    assert.equal(pace.skip(4016, true, true), true)
    assert.equal(run(10000, false), 20)
    assert.equal(pace.resting, true)
    pace.touch(11000)
    assert.equal(pace.skip(11001, true, false), false)
    assert.equal(pace.resting, false)
  }
})

test('Phone frame budgets preserve detail at 30 fps and recover from sustained load', () => {
  const b = frameBudget('Auto', true)
  const render = (frames, fps) => {
    for (let i = 0; i < frames; i++) b.sample(1000 / fps)
  }
  render(600, 30)
  assert.equal(b.scale, 1)
  render(120, 18)
  assert.ok(b.scale < 1)
  render(1200, 30)
  assert.equal(b.scale, 1)
  assert.equal(pixelRatio(430, 932, 3, false, 1, true), 1.15)
  assert.equal(pixelRatio(932, 430, 3, true, 1, true), 1)
  assert.equal(pixelRatio(430, 932, 3, false, 1), 1.5)
})

test('Phone shadows are drawn again with the sun and on the way, not in every picture', () => {
  const scene = new Scene(), sun = new DirectionalLight(), camera = new PerspectiveCamera()
  const wall = new Mesh(new BoxGeometry(20, 12, 12)), walker = new Group(), body = new Mesh()
  const otherPool = new Mesh()
  otherPool.isReflector = true
  sun.castShadow = true
  wall.castShadow = body.castShadow = body.receiveShadow = true
  walker.userData.contactShadow = true
  walker.add(body)
  scene.add(sun, wall, walker, otherPool)
  let time = 0
  let intensity = 1
  const prepare = phoneScenery(scene, sun, camera, () => time, () => intensity)
  function refresh(view = camera) {
    sun.shadow.needsUpdate = false
    prepare(null, scene, view)
    return sun.shadow.needsUpdate
  }
  assert.equal(sun.shadow.autoUpdate, false)
  assert.equal(refresh(new PerspectiveCamera()), false)
  assert.equal(refresh(), true)
  assert.equal(wall.castShadow, true)
  assert.equal(wall.layers.isEnabled(reflectedScenery), true)
  assert.equal(sun.layers.isEnabled(reflectedScenery), true)
  assert.equal(otherPool.layers.isEnabled(reflectedScenery), false)
  assert.equal(body.castShadow, false)
  assert.equal(body.receiveShadow, true)
  assert.equal(body.layers.isEnabled(reflectedScenery), false)
  assert.equal(body.layers.isEnabled(0), true)
  time = 300
  const newWall = new Mesh(new BoxGeometry(15, 10, 10))
  scene.add(newWall)
  sun.target.position.x += 5
  sun.position.x += 5
  assert.equal(refresh(), false)
  assert.equal(newWall.layers.isEnabled(reflectedScenery), false)
  sun.target.position.x += 25
  sun.position.x += 25
  assert.equal(refresh(), true)
  assert.equal(newWall.layers.isEnabled(reflectedScenery), true)
  sun.position.x += 4
  assert.equal(refresh(), false)
  time = 950
  assert.equal(refresh(), true)
  intensity = 0
  time = 2000
  assert.equal(refresh(), false)
  intensity = 0.5
  assert.equal(refresh(), true)
  assert.equal(sun.shadow.intensity, 0.5)
})

test('Water keeps a stable reflection at rest and refreshes immediately on travel and rotation', () => {
  const mirror = phoneMirror(), view = new PerspectiveCamera()
  assert.equal(mirror(view, 0), true)
  assert.equal(mirror(view, .25), false)
  assert.equal(mirror(view, .5), true)
  view.position.x += .3
  view.updateMatrixWorld()
  assert.equal(mirror(view, .55), false)
  assert.equal(mirror(view, .63), true)
  view.position.z += 17
  view.updateMatrixWorld()
  assert.equal(mirror(view, .66), true)
  view.rotation.y = 1
  view.updateMatrixWorld()
  assert.equal(mirror(view, .69), true)
  view.aspect = .5
  assert.equal(mirror(view, .72), true)
  view.fov = 35
  assert.equal(mirror(view, .74), true)
  assert.equal(mirror(view, 0), true)
})
