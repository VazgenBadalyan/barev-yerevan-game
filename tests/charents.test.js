import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, pins, charents, distance } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { addressIndex, key } from '../src/address.js'
import { charentsCottages, kondVisit, rustaveliHouse, rustaveliFace } from '../src/rustaveliHomes.js'
import { charentsHomes } from '../src/charentsHomes.js'
import {
  charentsYard,
  charentsWalkers,
  inHotelLane,
  breakfast,
  charentsLunch,
  nuryan,
  roses,
  lunchCart,
  breakfastCart,
} from '../src/charentsPlan.js'
import { kingHouse, kingFace, plotKey } from '../src/kingPapHomes.js'
import { charentsFace } from '../src/charentsFronts.js'
import { civicIds } from '../src/civicPlan.js'
import { crossHomes } from '../src/crossroadsPlan.js'
import { checkFront } from './checkFront.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const pieces = net.blocks.filter((b) => b.profile.en.startsWith('Charents Street'))
const homes = pieces.filter((b) => charentsCottages.has(b.id))
const book = addressIndex(net)
test('Zigzag keeps the mapped four levels and renders the taller shop and apartments', () => {
  const b = pieces.find((q) => q.id === 174010346)
  assert.equal(b.profile.floors, 4)
  assert.equal(b.h, 24.4)
  assert.equal(civicIds.has(b.id), false)
})

test('the Charents 1 steps start at the street even when the rear is four metres higher', () => {
  const b = pieces.find((q) => q.id === 544115991)
  let bottom = Infinity,
    top = -Infinity
  const f = {
    quad() {},
    panel(x, y, Y, z, w) {
      if (w > 6.8 && w < 6.84 && z > 1.4) bottom = Math.min(y, bottom)
      if (w > 5 && w < 6 && z === 0.03) top = Math.max(Y, top)
    },
  }
  charentsFace(b, 10)(b, 10, f, 17.4, b.h, () => -3.9)
  assert.ok(Math.abs(bottom + 3.9) < 0.02)
  assert.ok(Math.abs(top - b.h) < 0.01)
})
function pass(a, b, id) {
  const n = Math.max(1, Math.ceil(distance(a, b) / 0.14))
  let h = ground(a.x, a.z)
  for (let i = 0; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n
    const where = id + ' at ' + [x + 6000, z - 3000]
    assert.ok(!net.contact(x, z, 0.46, h) && !net.solid(x, z, h), where)
    const y = ground(x, z, h)
    assert.ok(Math.abs(y - h) < 0.31, where + ' height ' + [y, h])
    h = y
  }
}
test('Charents and the three lanes use the right design for every section and split wing', () => {
  assert.equal(pieces.length, 326)
  const inset = pieces.filter(b => b.curb)
  assert.deepEqual(inset.map(b => b.id), [972572116])
  assert.equal(inset[0].profile.number, '155')
  const original = pieces.filter(b => !b.curb)
  assert.equal(original.length, 325)
  for (const { id } of original)
    assert.ok(
      [charentsCottages, charentsHomes, civicIds, crossHomes].some((m) => m.has(id)),
      String(id),
    )
  const bigger = pieces.filter((b) => charentsHomes.has(b.id))
  assert.equal(new Set(bigger.map(plotKey)).size, 45)
  for (const b of bigger) {
    const q = kingHouse(b)
    assert.ok(q.charents)
    assert.equal(q.surfaces.length, b.pts.length)
    assert.ok(q.surfaces[q.edge], String(b.id))
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    let i = 0
    checkFront(b, (id, primary, w) => kingFace(q, i++, w))
  }
})
test('275 small houses have one gate on an exposed wall and finite window and balcony geometry', () => {
  assert.equal(homes.length, 275)
  for (const b of homes) {
    const q = rustaveliHouse(b)
    if (b.profile.floors) assert.equal(q.floors, b.profile.floors)
    const gates = Object.values(q.faces).join('').match(/[agd]/g) || []
    assert.equal(gates.length, q.approach ? 1 : 0)
    for (const [k, line] of Object.entries(q.faces)) {
      assert.match(line, /^[.gadwsifm]+$/)
      const w = distance(b.pts[k], b.pts[(Number(k) + 1) % b.pts.length])
      assert.ok(w / line.length > 1.67, b.id + ' on ' + k)
    }
    if (q.gallery != null) assert.ok(q.floors > 1 && q.faces[q.gallery], String(b.id))
    let i = 0
    checkFront(b, () => rustaveliFace(q, i++))
  }
})
test('275 approaches connect to a road, have a safe starting view and face the drawn gate', () => {
  let routes = 0,
    lanes = 0
  for (const { profile: p, id } of homes) {
    const s = kondVisit(id)
    if (!s) continue
    routes++
    const view = s.lookout || s
    if (s.lookout) lanes++
    const r = net.nearest(view.x, view.z)
    assert.ok(r.d - r.edge.street.w * 0.5 > 0.49, String(id))
    const road = net.nearest(s.curb.x, s.curb.z)
    assert.ok(net.route(pins[2], road).length, String(id))
    let a = road
    for (const b of s.walk) {
      pass(a, b, id)
      a = b
    }
    const { gate: g } = p
    assert.ok(Math.abs(Math.sin(Math.atan2(g.x - a.x, a.z - g.z) - s.yaw)) < 0.016, String(id))
    pass(a, { x: g.x + g.nx * 0.97, z: g.z + g.nz * 0.97 }, id)
  }
  assert.equal(routes, 275)
  assert.equal(lanes, 12)
})
test('All eight stops have a safe approach from the road, including both food stops', () => {
  assert.equal(charents.length, 8)
  for (const q of charents) {
    const r = net.nearest(q.x, q.z)
    assert.ok(r.d - r.edge.street.w / 2 > 0.495, q.name)
    const drop = net.nearest(q.x, q.z, true)
    assert.ok(net.route(pins[2], drop).length, q.name)
    let a = drop
    for (const b of q.walk) {
      pass(a, b, q.name)
      a = b
    }
    if (q.cafe) {
      assert.equal(charentsYard(a), q.name)
      assert.equal(distance(a, q.cafe), 0)
      assert.equal(book.locate(book.matches.get(key(q.aliases[1]))).id, q.id)
    }
  }
  for (const [f, , x, z, u, v] of charentsWalkers) pass(f.world(x, z), f.world(u, v), 'walker')
})
test('Both service carts stop the player within ordering distance and the hotel lane uses the near camera', () => {
  for (const [q, site, cart] of [
    [breakfast, nuryan, breakfastCart],
    [charentsLunch, roses, lunchCart],
  ]) {
    const centre = site.world(cart.x, cart.z)
    assert.ok(net.solid(centre.x, centre.z))
    assert.ok(distance(centre, q.cafe) < 1.4)
    for (const dish of q.cafe.items) assert.ok(dish[1] <= 2500 && dish[2] > 0)
  }
  assert.ok(inHotelLane(breakfast.lookout))
  assert.ok(!inHotelLane(charentsLunch.lookout))
})
