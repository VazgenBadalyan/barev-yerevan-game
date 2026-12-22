import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { addressGuide } from '../src/addressGuide.js'
import { makeNetwork } from '../src/streets.js'
import data from '../public/map/kentron.json' with { type: 'json' }
import { courtSite, metroFlights, pointOnFlight, lower } from '../src/metroCourt.js'
import { stations, metroApproach, platformAt } from '../src/metroPlan.js'
import { pulseAt, pulseSeconds, kochariStep } from '../src/kochari.js'
import { reception } from '../src/weddingStory.js'
import { streetExtras } from '../src/shopPlan.js'

test('No floor-only Pinkberry card. Archive stories, passages and intentional façade stops remain available', () => {
  const net = makeNetwork(data)
  const raw = addressGuide(net.blocks, streetExtras)
  const guide = addressGuide(net.blocks, streetExtras, true)
  const door = net.blocks.find((b) => b.id === 1299235229).profile.door
  const markers = (book) => {
    const list = []
    book.nearby(door.x + 4 * door.nx, door.z + 4 * door.nz, (q) => list.push(q))
    return list
  }
  assert.ok(markers(raw).some((q) => q.name === 'Pinkberry'))
  assert.ok(!markers(guide).some((q) => q.name === 'Pinkberry'))
  assert.ok(guide.count < raw.count * 0.1)
  const seen = new Set()
  for (const b of net.blocks) {
    const d = b.profile?.door
    if (!d) continue
    guide.nearby(d.x + 4 * d.nx, d.z + 4 * d.nz, (q) => {
      if (q.story.includes('archive photo')) seen.add('archive')
      if (q.way) seen.add('passage')
      assert.doesNotMatch(q.story, /^\d+ floors?\. Map data/)
    })
  }
  assert.ok(seen.has('archive') && seen.has('passage'))
})
test('Three stairways guide pedestrians down. A station prompt hands off to E at each actual door', () => {
  for (const f of metroFlights) {
    const p = courtSite.world(...pointOnFlight(f, -6))
    assert.match(metroApproach({ ...p, y: 0 }).label, /Walk down/)
    assert.equal(platformAt({ ...p, y: 0 }), -1)
  }
  assert.equal(metroApproach({ x: 0, z: 0, y: 0 }), null)
  for (const [i, station] of stations.entries()) {
    const { door, depth, f, x } = station
    const p = f.world(x, depth + (i === 2 ? -7 : 7))
    assert.equal(metroApproach({ ...p, y: door.y }).label, 'Metro entrance')
    assert.equal(metroApproach(door), null)
    assert.equal(platformAt(door), i)
    if (i === 2) {
      assert.equal(door.y, lower)
      assert.equal(metroApproach({ ...door, y: 0 }), null)
    }
  }
})
test('A full recording loops on an eight-beat boundary and the demonstration can cross that loop', () => {
  for (const [name, credit] of [
    ['wedding-ride', 'Avetisyan Ani'],
    ['yard-dance', 'Benoît Prieur'],
  ]) {
    const audio = readFileSync(new URL('../public/music/' + name + '.mp3', import.meta.url))
    assert.ok(audio.includes(Buffer.from(credit)))
    assert.ok(audio.includes(Buffer.from('commons.wikimedia.org')))
  }
  const duration = 60.58
  assert.equal(pulseAt(duration, duration), 96)
  const s = reception()
  s.syncMusic(0, { seconds: duration - 0.18, duration })
  s.choose(0)
  const seen = []
  for (let j = 1; j <= 220; j++) {
    const e = s.event
    s.tick(1 / 60, { seconds: duration - 0.18 + j / 60, duration })
    if (e !== s.event) seen.push(s.move)
  }
  assert.deepEqual(seen, s.pattern)
  assert.equal(s.phase, 'dance')
  assert.deepEqual(kochariStep(0), kochariStep(96))
  assert.ok(pulseSeconds > 0.6 && pulseSeconds < 0.65)
})
