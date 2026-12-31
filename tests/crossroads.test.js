import { isMissing } from '../src/missingHouses.js'
import { key, addressIndex } from '../src/address.js'
import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  makeNetwork,
  tumanyan,
  sayatNova,
  pins,
  distance,
  insidePolygon,
  east,
  south,
} from '../src/streets.js'
import { crossSites, crossHomes, dedicated, crossFace, chessCorner, counters } from '../src/crossroadsPlan.js'
import { frame } from '../src/sites.js'
import { civicIds, civicParking } from '../src/civicPlan.js'
import { northBuildings, avenueCoords } from '../src/northPlan.js'
import { aramHomes } from '../src/aramPlan.js'
import { abovyanHeights } from '../src/republicPlan.js'
import { oldTown } from '../src/oldTownPlan.js'
import { checkFront } from './checkFront.js'
import { challenges, newGame, reply } from '../src/parkGame.js'
import { access, rideFrame, tumanyanLift, floorY } from '../src/tashirPlan.js'
const data = JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url)))
const net = makeNetwork(data)
function clear(path, name) {
  for (let j = 1; j < path.length; j++) {
    const a = path[j - 1],
      b = path[j],
      n = Math.ceil(distance(a, b) / 0.24) || 1
    for (let k = 0; k <= n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n,
        z = a.z + ((b.z - a.z) * k) / n
      assert.ok(!net.solid(x, z) && !net.contact(x, z, 0.452), name + ' at ' + [x - east, z - south])
    }
  }
}
test('both streets, including spelling variants, have parcel and frontage assignments', () => {
  for (const [name, n] of [
    ['Tumanyan Street', 72],
    ['Sayat-Nova Avenue', 54],
  ]) {
    // The western backdrop includes another Tumanyan Street beyond
    // Yerevan. Only the central street has the custom Kentron façades.
    const blocks = net.blocks.filter((b) => b.profile.en?.toLowerCase() === name.toLowerCase() &&
      !isMissing(b.id) && net.contains(b.profile.door.x,b.profile.door.z))
    assert.equal(blocks.length, n)
    assert.ok(blocks.every((b) => b.profile.en === name))
    for (const { id } of blocks)
      assert.ok(
        [crossHomes, dedicated, civicIds, northBuildings, aramHomes, abovyanHeights, oldTown].some((m) =>
          m.has(id),
        ),
        String(id),
      )
  }
  const seen = new Set()
  for (const b of net.blocks.filter((b) => crossHomes.has(b.id))) {
    assert.ok(!civicIds.has(b.id))
    checkFront(b, crossFace)
    seen.add(b.id)
  }
  assert.deepEqual(seen, new Set(crossHomes.keys()))
})
test('Capitalisation in the English source cannot split one street in the address guide', () => {
  const labels = new Map()
  for (const {profile:p} of net.blocks) {
    if (!p?.en || !p.hy) continue
    const id = p.hy + ' | ' + p.en.toLowerCase()
    if (labels.has(id)) assert.equal(p.en, labels.get(id))
    labels.set(id, p.en)
  }
  assert.ok(labels.size > 50)
})
test('Both original Sayat-Nova spellings resolve to one address in English and Armenian', () => {
  const { matches } = addressIndex(net)
  for (const no of [6, 10, 12, 14, 20, 23, 25]) {
    const a = matches.get(key('Sayat-Nova Avenue ' + no))
    assert.ok(a)
    assert.equal(a.name, 'Sayat-Nova Avenue ' + no)
    for (const s of ['Sayat Nova avenu ' + no, no + ' Sayat Nova', 'Սայաթ-Նովայի պողոտա ' + no])
      assert.equal(matches.get(key(s))?.id, a.id, s)
  }
})
test('landmark fronts face out of their footprints at the assigned height', () => {
  assert.equal(crossSites.length, 9)
  for (const q of crossSites) {
    const pieces = net.blocks.filter((b) => b.id === q.id)
    for (const b of pieces) assert.equal(b.h, q.height, q.name)
    const site = frame(east + q.x, south + q.z, q.angle)
    for (const sign of [-1, 1]) {
      const p = site.world(0, 0.674 * sign)
      assert.equal(
        pieces.some((b) => insidePolygon(b.pts, p.x, p.z)),
        sign < 0,
        q.name,
      )
    }
  }
})
test('routes from Cascade reach clear pavement and the food, books and chess interactions', () => {
  const stops = [...tumanyan, ...sayatNova]
  assert.equal(stops.length, 32)
  const parked = civicParking(net, [...new Set([...pins, ...stops])])
  for (const q of stops) {
    const p = q.walk.at(-1),
      d = q.curb || q.entrance || p,
      drop = net.nearest(d.x, d.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    const near = net.nearest(p.x, p.z)
    assert.ok(near.d - near.edge.street.w / 2 > 0.49, q.name)
    assert.ok(
      parked.every((c) => distance(c, p) > 7.99),
      q.name,
    )
    clear([drop, d, p], q.name)
    if (q.cafe) {
      assert.ok(q.cafe.books || q.cafe.items.length === 2)
      assert.ok(distance(q.entrance, q.cafe) < 0.01)
    }
  }
  for (const q of counters) {
    assert.ok(
      data.shops.some(([id, x, z]) => id === q.id && Math.hypot(q.x - x / 10, q.z - z / 10) < 0.36),
      q.name,
    )
  }
  const p = sayatNova.find((q) => q.chess).walk[0]
  assert.ok(distance(chessCorner.origin, p) < 2.65)
  assert.ok(net.solid(chessCorner.origin.x, chessCorner.origin.z))
})
test('the Tumanyan lift opens at both landings, shuts for travel and turns the camera towards the exit', () => {
  assert.equal(tumanyan.at(-1), tumanyanLift)
  const { g } = access({ ...tumanyanLift.walk[0], y: 0 })
  assert.ok(g.lift)
  for (const up of [true, false]) {
    const pose = (t) => rideFrame(g, up, t)
    assert.ok(pose(0.14).opening > 0.99 && pose(0.86).opening > 0.99)
    assert.equal(pose(0).y, up ? floorY : 0)
    assert.equal(pose(1).y, up ? 0 : floorY)
    assert.ok(Math.abs(pose(1).yaw - pose(0).yaw - Math.PI) < 0.001)
    for (let n = 0; n <= 100; n++) {
      const p = pose(n / 100)
      if (p.y < 0 && p.y > floorY) {
        assert.equal(p.opening, 0)
        assert.ok(Math.abs(avenueCoords(p)[1] - g.v) < 0.036)
      }
      if (Math.abs(avenueCoords(p)[1] - g.top) < 0.25) assert.ok(p.opening > 0.95)
    }
  }
})
test('each park puzzle has a unique mate and a legal reply cannot change the player history', () => {
  assert.equal(challenges.length, 3)
  for (const [i, mate] of ['Re8#', 'Nf7#', 'Bb2#'].entries()) {
    const game = newGame(i)
    assert.deepEqual(
      game.moves().filter((m) => m.endsWith('#')),
      [mate],
    )
    game.move(mate)
    assert.ok(game.isCheckmate())
    assert.equal(reply(game), null)
  }
  const game = newGame()
  game.move('e4')
  const fen = game.fen(),
    next = reply(game, () => 0)
  assert.equal(game.fen(), fen)
  assert.deepEqual(game.history(), ['e4'])
  game.move(next)
  assert.equal(game.turn(), 'w')
  const fool = newGame()
  for (const san of ['f3', 'e5', 'g4']) fool.move(san)
  assert.equal(reply(fool).san, 'Qh4#')
})

test('The second Tumanyan Street in the backdrop does not redirect the central address', () => {
  const matches = addressIndex(net).matches
  assert.equal(matches.get(key('Tumanyan Street 2')).id,217810440)
  for (const id of [594622883,594622887]) {
    const {door,en} = net.blocks.find(b=>b.id===id).profile
    assert.equal(en,'Tumanyan Street')
    assert.equal(net.contains(door.x,door.z),false)
  }
})
