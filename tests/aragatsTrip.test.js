import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import * as T from 'three'
import { free } from '../src/aragatsFree.js'
import { aragatsGround } from '../src/aragatsGround.js'
import { tiles } from '../src/aragatsLand.js'
import { alone } from './alone.js'

test('Leaving Aragats frees what was made there and keeps what Yerevan uses', () => {
  const gone = []
  const watch = (name, q) => (q.addEventListener('dispose', () => gone.push(name)), q)
  const shared = watch('shared', new T.BufferGeometry()), own = watch('own', new T.BufferGeometry())
  const picture = watch('picture', new T.Texture()), hidden = watch('hidden', new T.Texture())
  const look = watch('look', new T.MeshBasicMaterial({ map: picture }))
  look.userData.grain = hidden
  const target = watch('target', new T.WebGLRenderTarget(4, 4))
  const mirror = new T.ShaderMaterial({ uniforms: { mirror: { value: target.texture } } })
  const city = new T.Scene().add(new T.Mesh(shared, new T.MeshBasicMaterial()))
  const mountain = new T.Scene().add(new T.Mesh(shared, look), new T.Mesh(own, mirror), watch('crowd', new T.InstancedMesh(own, look, 2)))
  free([mountain], [city])
  assert.deepEqual(gone.sort(), ['crowd', 'hidden', 'look', 'own', 'picture', 'target'])
  assert.equal(mountain.children.length, 0)
})
test('The city never carries the mountain: its code loads on the way there', () => {
  const heavy = /from '\.\/(aragats(Visit|World|Land|Ground|Station|People|Khash|Storm|Water|Map)|station(Rooms|Table|Array)|stormSky|mushegh)\.js'/
  const mountain = /^(aragats|station|storm|mushegh|khashRun|billiards)/
  for (const name of readdirSync('src').filter((q) => q.endsWith('.js')))
    if (!mountain.test(name) || ['aragats.js', 'aragatsTaxi.js', 'aragatsRoad.js', 'aragatsFree.js'].includes(name))
      assert.doesNotMatch(readFileSync('src/' + name, 'utf8'), heavy, name)
  assert.match(readFileSync('tools/site.mjs', 'utf8'), /map:.*aragats/, 'a released site has its map')
})
test('The city hears when you set off, and again when the mountain is out of memory', async () => {
  const part = () => ({ classList: { toggle() {} }, setAttribute() {}, append() {}, remove() {}, hidden: false })
  globalThis.document = { getElementById: part, createElement: part, body: part() }
  const turn = () => new Promise((ok) => setTimeout(ok))
  try {
    const away = [], freed = []
    const visit = () => ({ begin() {}, close() {}, dispose: () => new Promise((ok) => freed.push(ok)) })
    const { aragatsTrip } = await alone('aragats.js', { aragatsVisit: { aragatsVisit: visit }, 'aragats.css': {} })
    const trip = aragatsTrip({ away: (yes) => away.push(yes), cityReady: () => true, leave() {} })
    await trip.begin()
    trip.leave()
    await turn()
    assert.deepEqual(away, [true], 'the mountain is still there')
    // Off again before it is gone.
    const second = trip.begin()
    freed[0]()
    await second
    await turn()
    assert.deepEqual(away, [true, true])
    trip.leave()
    freed[1]()
    await turn()
    assert.deepEqual(away, [true, true, false])
    // Turning back before the mountain has loaded.
    trip.begin()
    trip.leave()
    await turn()
    assert.deepEqual(away, [true, true, false, true, false])
  } finally {
    delete globalThis.document
  }
})
test('The land is made again when the browser gives the graphics back', () => {
  const ground = aragatsGround(JSON.parse(readFileSync('public/map/aragats.json', 'utf8')))
  const scene = new T.Group(), land = tiles(ground, scene, new T.MeshBasicMaterial(), true), here = { x: 0, z: 0 }
  const finish = () => {
    do land.update(here, 50)
    while (land.left)
  }
  const seen = () => scene.children.filter((q) => q.visible)
  const whole = (q) => Object.values(q.geometry.attributes).every((a) => a.array)
  finish()
  const before = seen().length
  // What three.js does when it draws a tile for the first time.
  for (const q of seen()) for (const a of Object.values(q.geometry.attributes)) a.onUploadCallback()
  assert.ok(before && !seen().some(whole), 'the copies are gone')
  land.again()
  assert.equal(scene.children.length, 0)
  finish()
  assert.equal(seen().length, before)
  assert.ok(seen().every(whole), 'there is something to send to the graphics card')
})
