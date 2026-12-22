import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { east, south, makeNetwork, distance } from '../src/streets.js'
import { addressIndex, key } from '../src/address.js'
import { ground } from '../src/terrain.js'
import { walkingLeg } from '../src/driveRoute.js'
import { nalbandyanHomes } from '../src/nalbandyanHomes.js'
import { civicIds } from '../src/civicPlan.js'
import { crossHomes } from '../src/crossroadsPlan.js'
import { facades } from '../src/republicPlan.js'
import { libraryId } from '../src/metroCourt.js'
import {
  hotelSite,
  hotelOutline,
  entranceX,
  myHotel,
  myHotelId,
  upperStops,
  notebookGame,
  notebookStop,
  notebookWalk,
  extraTrees,
  treesInYard,
  streetWalks,
  lobbyHeight,
} from '../src/nalbandyanPlan.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const world = (x, z) => ({ x: east + x, z: south + z })
function roadMargin(x, z) {
  const r = net.nearest(x, z)
  return r.d - r.edge.street.w / 2
}
function checkWalk(a, b, sidewalk = false) {
  const n = Math.ceil(distance(a, b) / 0.1)
  for (let i = 0; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n
    const why = [x - east, z - south].join(', ')
    assert.ok(!net.contact(x, z, 0.47) && !net.solid(x, z), why)
    if (sidewalk) assert.ok(roadMargin(x, z) > 0.4, why)
    for (const [u, v] of extraTrees) assert.ok(Math.hypot(x - east - u, z - south - v) > 0.8, why)
  }
}
test('Every surface piece of Nalbandyan and its lane has a selected design and the named stops resolve by address', () => {
  const blocks = net.blocks.filter(
    (b) => /^Nalbandyan Street( lane)?$/i.test(b.profile.en) && b.id !== libraryId,
  )
  assert.equal(blocks.length, 58)
  for (const { id } of blocks)
    assert.ok(
      [nalbandyanHomes, civicIds, crossHomes, facades].some((set) => set.has(id)),
      String(id),
    )
  const book = addressIndex(net)
  for (const q of upperStops) {
    const address = q.aliases.find((a) => a.startsWith('Nalbandyan')) || q.name
    const entry = book.matches.get(key(address))
    assert.equal(entry?.id, q.id, address)
    assert.equal(book.locate(entry).name, q.name)
  }
})
test('Nalbandyan tree trunks clear the traffic lanes and all four pavement routes', () => {
  for (const [i, [u, v]] of extraTrees.entries()) {
    const { x, z } = world(u, v)
    assert.ok(roadMargin(x, z) > 0.65, [u, v].join(','))
    if (i >= treesInYard.length) assert.ok(!net.solid(x, z))
  }
  for (const [, u, v, s, t] of streetWalks) checkWalk(world(u, v), world(s, t), true)
})
test('My Hotel follows the mapped walls and has steps, a continuous ramp and a pedestrian doorway', () => {
  const hotel = net.blocks.find((b) => b.id === myHotelId)
  assert.equal(hotel.pts.length, hotelOutline.length)
  for (const p of hotel.pts)
    assert.ok(hotelOutline.some(([u, v]) => distance(hotelSite.world(u, v), p) < 0.03))
  const height = (u, v) => {
    const p = hotelSite.world(u, v)
    return ground(p.x, p.z)
  }
  for (const [v, h] of [
    [2.2, 0.146],
    [1.7, 0.292],
    [1, lobbyHeight],
    [-3.19, lobbyHeight],
  ])
    assert.ok(Math.abs(height(entranceX, v) - h) < 0.001)
  for (let v = 0.05; v < 2.32; v += 0.05)
    assert.ok(Math.abs(height(5.37, v) - lobbyHeight * (1 - v / 2.328)) < 0.001)
  const door = hotelSite.world(entranceX, 0),
    counter = hotelSite.world(entranceX, -3.83)
  assert.ok(net.contact(door.x, door.z, 1.1))
  assert.ok(net.contact(counter.x, counter.z, 0.45))
  checkWalk(myHotel.lookout, myHotel.walk.at(-1))
})
test('The route from the desk to the three doors stays walkable around every turn', () => {
  const start = myHotel.walk.at(-1)
  let prev = start
  for (const p of notebookWalk) {
    const path = walkingLeg(prev, start, notebookWalk)
    assert.equal(path.at(-1), notebookStop.lookout)
    checkWalk(prev, p)
    prev = p
  }
})
test('The notebook can only be collected at reception and pays once at the university', () => {
  const game = notebookGame(),
    desk = myHotel.walk.at(-1),
    student = notebookStop.lookout
  assert.equal(game.interact(student), undefined)
  assert.equal(game.interact(myHotel.lookout), undefined)
  assert.match(game.hint(desk), /Pick up/)
  assert.equal(game.interact(desk).destination, notebookStop)
  assert.match(game.hint(desk), /directions/)
  assert.equal(game.interact(desk).reward, undefined)
  assert.match(game.hint(student), /Return/)
  assert.equal(game.interact(student).reward, 1000)
  assert.equal(game.interact(student), undefined)
  assert.equal(game.interact(desk).destination, undefined)
  assert.equal(game.state, 'returned')
})
