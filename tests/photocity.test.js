// Places outside the centre as photos show them: what somebody would notice who knows them.
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork } from '../src/streets.js'
import { quarry } from '../src/wallTints.js'
import komitas from '../src/houseFacts/komitas.js'
import { Pen } from '../src/living/pen.js'
import { findBlock, newKit, run } from '../src/living/plan.js'
import * as curve from '../src/living/streets/barekamutyuncurve.js'
import * as ivy from '../src/living/streets/arshakuniatsivy.js'
import * as station from '../src/living/streets/tigranmetsstation.js'
import * as fifty from '../src/living/streets/baghramyanfifty.js'
import * as kond from '../src/living/streets/kondparonyan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const rgb = (c) => [c >> 16, (c >> 8) & 255, c & 255]
const red = (c) => rgb(c)[0] - rgb(c)[2]
const block = (name) => findBlock(net, String(name).includes(',') ? name : +name)
// Builds one place on paper: the wall or spot, its solids, its highest point, its leaves
function build(module, name) {
  const place = module.places.find((p) => p.name === name)
  assert.ok(place, 'no place "' + name + '"')
  const kit = newKit(net, new Pen()),
    at = run(module, place, kit),
    { pos, count } = kit.pen.stone
  let top = -Infinity
  for (let i = 1; i < count * 3; i += 3) top = Math.max(top, pos[i])
  return { place, at, top: top - at.Y, solids: kit.solids, leaves: kit.pen.leaf.count }
}
const names = (module) => module.places.map((p) => p.name)

test('the hollow house at Barekamutyun has five floors and is dark red', () => {
  const b = block(98621612)
  assert.ok(b.h > 17, 'only ' + b.h + ' m high')
  assert.equal(b.fact.floors, 5)
  assert.ok(red(b.fact.wall) > 50)
})
test('the house under the ivy on Arshakuniats has leaves all along its front', () => {
  for (const name of ['the arches, north half', 'the arches, south half']) assert.ok(build(ivy, name).leaves > 300, name)
})
test('one can drive under the footbridge of Arshakuniats, its piers stand off the road', () => {
  const { at, solids, top } = build(ivy, 'the footbridge')
  assert.ok(solids.length >= 4)
  for (const s of solids) {
    const near = net.nearest(s.x, s.z)
    assert.ok(near.d > near.edge.street.w / 2, s.living + ' stands on the road')
  }
  assert.ok(top > Math.max(at.grade(-18), at.grade(16)) + 7, 'a lorry would not fit under it')
})
test('69 and 71 at the station square have the same red brown stone', () => {
  const [a, b] = ['543276840,-3700,32401', '543277151,-3780,32928'].map((id) => rgb(block(id).fact.wall))
  assert.ok(a.every((v, i) => Math.abs(v - b[i]) < 12))
  assert.ok(names(station).length >= 4)
})
test('the three brown houses at Baghramyan 50 turn a gable to the avenue', () => {
  for (const name of ['Baghramyan 50', 'Baghramyan 50G', 'Baghramyan 50A']) {
    const { at, top } = build(fifty, name)
    assert.ok(top - at.height > 3, name + ' has no gable')
    assert.equal(new Set(at.holes.filter((q) => q.lo > 0.5).map((q) => Math.round(q.lo / 2.8))).size, 3, name + ' has three rows of windows')
  }
})
test('nobody walks through the stone wall below them, and it has one gap', () => {
  const parts = ['the stone wall, upper half', 'the stone wall, lower half'].map((name) => build(fifty, name).solids.filter((s) => s.living === 'stone wall'))
  for (const p of parts) assert.ok(p.length >= 5)
  const edge = (list, f) => f(...list.map((s) => s.x))
  const gap = edge(parts[1], Math.min) - edge(parts[0], Math.max) - 2.4
  assert.ok(gap > 1.2 && gap < 6, 'a gap of ' + gap.toFixed(1) + ' m')
})
test('Kond shows a room on the roof, an open floor and doors to Paronyan Street', () => {
  const front = build(kond, 'the long house, vines and glass')
  assert.ok(front.top > front.at.height + 2.2)
  assert.ok(front.leaves > 40)
  const open = build(kond, 'the long house, washing')
  assert.ok(open.at.holes.some((q) => q.r - q.l > 6 && q.lo > 2), 'the open floor is missing')
})
test('Saint Gregory is of warm sandy stone, not white', () => {
  const text = readFileSync(new URL('../src/sightsouthDome.js', import.meta.url), 'utf8')
  const [r, g, b] = rgb(Number(text.match(/tuff = (0x[0-9a-f]{6})/)[1]))
  assert.ok(r - b > 70 && r > g && g > b)
  assert.ok((r * 0.3 + g * 0.59 + b * 0.11) / 255 < 0.62)
})
test('the red row of Azatutyan keeps the colours of its photos', () => {
  for (const id of ['167949751', '119516094,10883,-25448', '119516106', '167949762']) {
    const tone = komitas[id].wall
    assert.equal(quarry(tone), tone, id)
    assert.ok(red(tone) > 60, id)
  }
})
