import test from 'node:test'
import assert from 'node:assert/strict'
import { gzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { gunzip } from '../src/gunzip.js'
import { lateCode } from '../src/lateCode.js'
import { roughGround } from '../src/roughGround.js'
import rough from '../src/roughGround.json' with { type: 'json' }
import { elevation } from '../src/elevation.js'
import { crossingsOf } from '../src/walkPlan.js'
import { whenNear } from '../src/whenNear.js'
import { readSpot } from '../src/wishSpot.js'
import { districtTravel } from '../src/districtTravel.js'
import { districtLabels, districtStops } from '../src/districtMap.js'
import { makeNetwork } from '../src/streets.js'
import { openSquares } from '../tools/split-city.mjs'
import { quarryOf, streetTint } from '../src/oldTints.js'

test('A browser that cannot unpack files itself still gets the streets', async (t) => {
  const words = 'Աբովյան '.repeat(500), packed = new Uint8Array(gzipSync(words)).slice().buffer
  assert.equal(new TextDecoder().decode(await gunzip(packed)), words)
  const own = globalThis.DecompressionStream
  t.after(() => (globalThis.DecompressionStream = own))
  delete globalThis.DecompressionStream
  const plain = await gunzip(packed)
  assert.ok(plain instanceof ArrayBuffer)
  assert.equal(new TextDecoder().decode(plain), words)
})

test('Pieces that late scripts share arrive once, and never bring a second game', async (t) => {
  const site = 'https://yerevanbarev.com/assets/', running = site + 'index-Ab_1.js?again=2'
  const texts = {
    'one-A.js': 'import{a}from"./index-Ab_1.js";import{b}from"./both-C.js";export{a,b}',
    'two-B.js': "import'./both-C.js';import{a}from'./index-Ab_1.js'",
    'both-C.js': 'import{x}from"./index-Ab_1.js";export const b=x,w=new URL("worker.js",import.meta.url)',
  }
  const made = [], asked = []
  t.mock.method(URL, 'createObjectURL', (blob) => (made.push(blob.text()), 'blob:' + made.length))
  t.mock.method(URL, 'revokeObjectURL', () => {})
  const late = lateCode({ running, get: async (url) => url, ask: async (url) => (asked.push(url), { ok: true, text: async () => texts[url.split('/').pop()] }) })
  const first = (name) => Object.assign(() => assert.fail(), { toString: () => `()=>Ke(()=>import("./${name}"),[],import.meta.url)` })
  await Promise.all([late(first('one-A.js'))(), late(first('two-B.js'))()])
  assert.equal(asked.filter((url) => url.endsWith('both-C.js')).length, 1)
  const all = (await Promise.all(made)).join('\n')
  assert.doesNotMatch(all, /\.\/index|\.\/both|import\.meta/)
  assert.ok(all.includes(`new URL("worker.js","${site}both-C.js")`))
  assert.equal(all.split(JSON.stringify(running)).length, 4)
})

test('The land far away has the height of its district', () => {
  const at = roughGround(rough)
  // Avan, Nor Nork, Malatia-Sebastia, Shengavit, Nubarashen: a cliff or a wall before.
  for (const name of ['Avan', 'Nor Nork', 'Malatia-Sebastia', 'Shengavit', 'Nubarashen', 'Ajapnyak', 'Erebuni']) {
    const { x, z } = districtStops.find((q) => q.name === name)
    for (const [u, v] of [[0, 0], [700, 0], [-700, 0], [0, 700], [0, -700]]) {
      const y = at(x + u, z + v)
      if (y !== undefined) assert.ok(Math.abs(y - elevation(x + u, z + v)) < 9, [name, u, v, y, elevation(x + u, z + v)].join(' '))
    }
  }
  // Republic Square belongs to the exact survey of the old city.
  assert.equal(at(-6280, 3804), undefined)
  const wheel = {}
  const { x, z } = districtStops.find((q) => q.name === 'Avan')
  const y = at(x, z, wheel)
  assert.ok(Math.abs((at(x, z + 1) - y) + wheel.grade) < 0.01)
  assert.ok(Math.abs((at(x + 1, z) - y) + wheel.gradeX) < 0.01)
})

test('A hillside without a road is a place too, and what lies outside is not', () => {
  const index = { side: 576, squares: { '0_0': { local: true, shared: [] } } }
  const outline = [{ x: 0, z: 0 }, { x: 1300, z: 0 }, { x: 1300, z: 500 }, { x: 0, z: 500 }]
  assert.equal(openSquares(index, (x, z) => x >= 0 && x < 1300 && z >= 0 && z < 500, outline), 2)
  assert.deepEqual(Object.keys(index.squares), ['0_0', '1_0', '2_0'])
  assert.deepEqual(index.squares['1_0'], { local: false, shared: [] })
})

test('The lights for people follow the player into another part of the city', () => {
  const map = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
  const streets = makeNetwork(map)
  const before = crossingsOf(streets), pole = before.find((c) => c.posts[0]).posts[0]
  assert.ok(before.length > 100)
  assert.equal(crossingsOf(streets), before)
  Object.assign(pole, { kind: 'walkPost', down: true })
  // The streets stay the same object, only what is in them is new.
  streets.signals = { ...streets.signals, arms: [...streets.signals.arms] }
  const after = crossingsOf(streets)
  assert.notEqual(after, before)
  assert.ok(after.some((c) => c.posts.includes(pole)), 'a pole that was knocked over stays down')
})

test('A sight waits for its own street, unless it is made to be seen from afar', () => {
  let here = false, built = 0
  const group = whenNear({ userData: {} }, () => built++, () => here)
  group.visible = true
  // Whoever turns its wheel in every picture has to see that there is none yet.
  assert.deepEqual([group.visible, built], [false, 0])
  here = true
  group.visible = true
  group.visible = true
  assert.deepEqual([group.visible, built], [true, 1])
  group.visible = false
  assert.equal(group.visible, false)
  const far = whenNear({ userData: {} }, () => built++)
  far.visible = true
  assert.equal(built, 2)
})

test('A message on a bench keeps its height in the high and the low districts', () => {
  assert.equal(readSpot(['-1662', '1339', '0', '0', '411.5']).y, 411.5)
  assert.equal(readSpot(['-11959', '4205', '0', '0', '-97.4']).y, -97.4)
})

test('Streets that did not come ask whether the site was renewed', async () => {
  const asked = []
  const travel = districtTravel({
    view: { show() {}, hide() {}, progress() {}, fail: () => asked.push('shown') }, ready: () => false, cancel() {}, reset() {}, restore() {},
    here: () => ({ x: 0, z: 0 }), load: async () => { throw Error('gone') }, failed: (still, error) => asked.push(still(), error.message),
  })
  travel.request({ x: 1, z: 1 }, 'Avan', () => {})
  await new Promise((ok) => setTimeout(ok, 5))
  assert.deepEqual(asked, ['shown', true, 'gone'])
})

test('Names on the map of districts speak the language of the player', () => {
  const atlas = { districts: [[1, 'Avan', 'Ավան', 0, 0], [2, 'Nor Nork', 'Նոր Նորք', 900, 900]] }
  const words = (...how) => districtLabels(atlas, 1, how[0], (word) => word.length * 9, [], how[1]).flatMap((q) => q.words)
  assert.deepEqual(words(false, (name) => ({ Avan: 'Аван', 'Nor Nork': 'Нор-Норк' })[name]), ['Аван', 'Нор-Норк'])
  assert.deepEqual(words(true), ['Ավան', 'Նոր Նորք'])
  assert.deepEqual(words(false), ['Avan', 'Nor Nork'])
})

test('A house keeps its stone, near and far', () => {
  const style = { floors: 4 }
  const pale = (id, quarry) => streetTint({ id, profile: {}, quarry }, style, 0xe0d8d0)
  const colours = new Set([0, 1, 2, 3, 4].map((quarry, i) => pale(910001 + i * 20, quarry)))
  assert.ok(colours.size > 3)
  assert.equal(quarryOf(1), undefined)
})

test('The houses of the first city keep the stone they had', async () => {
  const { city } = await import('../src/houseFacts/node.mjs')
  const { default: first } = await import('../tools/map-source/first-stones.json', { with: { type: 'json' } })
  let id = 0
  const had = new Map(first.ids.map((step, k) => [(id += step), Number(first.stones[k])]))
  assert.equal(had.size, first.stones.length)
  const { streets, character, deal, quarryOf } = await city()
  deal(had)
  const counts = [0, 0]
  for (const b of streets.blocks) {
    if (!b.pts?.length || b.curb) continue
    character(b)
    const stone = quarryOf(b.id)
    if (stone === undefined) continue
    if (had.has(b.id)) assert.equal(stone, had.get(b.id), 'house ' + b.id)
    else assert.ok(stone >= 0 && stone < 5)
    counts[had.has(b.id) ? 0 : 1]++
  }
  assert.ok(counts[0] > 1000, counts.join())
})
