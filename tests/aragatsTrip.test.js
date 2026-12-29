import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import * as T from 'three'
import { free } from '../src/aragatsFree.js'
import { aragatsGround } from '../src/aragatsGround.js'
import { tiles } from '../src/aragatsLand.js'
import { alone } from './alone.js'

// The loading page has tests of its own, in aragatsLoading.test.js.
const page = () => ({ show() {}, at() {}, hide() {}, prepare() {}, failed() {} })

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
    if (!mountain.test(name) || ['aragats.js', 'aragatsCode.js', 'aragatsLoading.js', 'aragatsTaxi.js', 'aragatsRoad.js', 'aragatsFree.js'].includes(name))
      assert.doesNotMatch(readFileSync('src/' + name, 'utf8'), heavy, name)
  assert.match(readFileSync('tools/site.mjs', 'utf8'), /map:.*aragats/, 'a released site has its map')
})
test('The city hears when you set off, and again when the mountain is out of memory', async () => {
  globalThis.document = { getElementById: () => ({ hidden: false }) }
  const turn = () => new Promise((ok) => setTimeout(ok))
  try {
    const away = [], freed = []
    const visit = () => ({ begin() {}, close() {}, dispose: () => new Promise((ok) => freed.push(ok)) })
    const { aragatsTrip } = await alone('aragats.js', { aragatsVisit: { aragatsVisit: visit }, aragatsLoading: { aragatsLoading: page }, 'aragats.css': {} })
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
test('A phone that let go of Yerevan opens it anew, and the mountain makes room first', async () => {
  globalThis.document = { getElementById: () => ({ hidden: false }) }
  try {
    const seen = [], next = { id: 'khinkali' }
    let freed, letGo = false, reopened
    const visit = () => ({
      begin: (...how) => void seen.push(['begin', ...how]),
      close: () => seen.push('close'),
      dispose: () => new Promise((ok) => (freed = ok)),
    })
    const { aragatsTrip } = await alone('aragats.js', { aragatsVisit: { aragatsVisit: visit }, aragatsLoading: { aragatsLoading: page }, 'aragats.css': {} })
    const back = new Promise((ok) => (reopened = ok))
    const trip = aragatsTrip({ away: (yes) => seen.push(yes), cityReady: () => true, leave: () => seen.push('in the city'), alone: () => letGo, reopen: reopened })
    await trip.begin()
    // It turned back while Yerevan was still there.
    assert.equal(trip.leave(), true)
    freed()
    await trip.cleared
    await null
    assert.deepEqual(seen.splice(0), [true, ['begin', false, null, null], 'close', 'in the city', false])
    await trip.begin(true)
    letGo = true
    // Another mission up here needs no Yerevan.
    trip.again('storm')
    assert.deepEqual(seen.splice(0), [true, ['begin', true, null, null], 'close', ['begin', false, 'storm']])
    assert.equal(trip.leave(next), false)
    // Pressing it twice changes nothing, and nobody may draw the city meanwhile.
    assert.equal(trip.leave(), false)
    trip.again('storm')
    trip.tick(0.1)
    assert.equal(trip.active, true)
    let done = false
    back.then(() => (done = true))
    await new Promise((ok) => setTimeout(ok, 150))
    assert.equal(done, false, 'the mountain is still in memory')
    freed()
    assert.equal(await back, next)
    assert.deepEqual(seen, ['close'])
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
