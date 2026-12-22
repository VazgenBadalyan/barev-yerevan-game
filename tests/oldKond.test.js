import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, pins, kond, distance } from '../src/streets.js'
import { ground } from '../src/terrain.js'
import { addressIndex, key } from '../src/address.js'
import {
  kondHomes,
  kondVisit,
  rustaveliHouse,
  rustaveliFace,
  markRustaveliDoor,
} from '../src/rustaveliHomes.js'
import {
  hayat,
  hayatId,
  axis,
  yardLevel,
  lip,
  rise,
  cafeView,
  orderHere,
  paintedWalk,
  tables,
  stools,
  trunk,
  inHayat,
} from '../src/hayatPlan.js'
import { checkFront } from './checkFront.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const homes = net.blocks.filter((b) => ['Kond', 'Kond Street'].includes(b.profile.en))
const book = addressIndex(net)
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
test('Kond walls fit the actual footprint edges and keep the mural on the blank wall of No. 142', () => {
  assert.equal(homes.length, 187)
  assert.equal(kondHomes.size, 186)
  for (const b of homes) {
    if (b.id === hayatId) continue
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
    const profile = { ...b.profile, pin: 23, gate: undefined }
    markRustaveliDoor({ ...b, profile })
    assert.equal(profile.gate, undefined)
  }
  assert.equal(kondHomes.get(470392570).faces[6], 'mmmm')
})
test('176 approaches connect to a road, have a safe starting view and face the drawn gate', () => {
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
  assert.equal(routes, 176)
  assert.equal(lanes, 7)
  const found = book.matches.get(key('Kond 142'))
  assert.equal(found.id, 470392570)
  assert.equal(book.matches.get(key('Կոնդ 142'))?.id, found.id)
  assert.deepEqual(book.locate(found).walk, kondVisit(found.id).walk)
})
test('Painted lanes leads from No. 142 all the way down to the coffee counter', () => {
  assert.ok(kond.includes(paintedWalk))
  let p = paintedWalk.lookout
  let length = 0
  for (const q of paintedWalk.walk) {
    pass(p, q, 'lane')
    length += distance(p, q)
    p = q
  }
  assert.equal(p, orderHere)
  assert.ok(length > 215 && length < 345, length)
  const cafe = kond.find((q) => q.id === hayatId)
  assert.match(cafe.guide, /courtyard counter/)
  assert.equal(distance(cafe.entrance, p), 0)
  assert.equal(distance(cafe.walk[0], cafeView), 0)
  assert.equal(distance(cafe.cafe, p), 0)
  assert.ok(distance(cafeView, p) > 18)
  pass(cafeView, p, 'entry')
})
test('Kondi Hayat has four steps, a walkable portal and solid café furniture', () => {
  for (let i = 0; i < lip.length; i++) {
    const p = hayat.world(axis, lip[i] - 0.023)
    assert.ok(inHayat(p))
    assert.equal(ground(p.x, p.z), yardLevel + (4 - i) * rise)
  }
  for (const [x, z] of [...tables, ...stools, trunk, [axis, -14]]) {
    const p = hayat.world(x, z)
    assert.ok(net.solid(p.x, p.z, yardLevel))
  }
  const gate = hayat.world(axis, -0.085)
  assert.ok(net.contact(gate.x, gate.z, 0.85, yardLevel))
  assert.ok(!net.contact(gate.x, gate.z, 0.46, yardLevel))
})
