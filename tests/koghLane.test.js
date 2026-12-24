import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import farRoofs from '../public/map/roofs.json' with { type: 'json' }
import { makeNetwork, east, south, kogh } from '../src/streets.js'
import { addressIndex, key } from '../src/address.js'
import { courtVisit, courtApproach, courtLeg } from '../src/courtAccess.js'
import { plotId } from '../src/plotVisit.js'
import { koghLane, yardHouse } from '../src/koghLane.js'
import { streetSigns } from '../src/shopPlan.js'
import { checkStudiedWalls } from './checkStudiedWalls.js'

const net = makeNetwork(data)
net.addRoofs(farRoofs)
const houses = [534599511, 534599512]
test('The Koghbatsi lane keeps twelve photographed walls and eight inferred courtyard walls', () => {
  const { ids, faces } = checkStudiedWalls(net, (b, k) => houses.includes(b.id) ? yardHouse : koghLane(b, k))
  assert.deepEqual(ids, new Set([...houses, 464941052, 464941051, 464941050, 671617440, 1435962125, 464791035, 464791034]))
  assert.equal(faces, 20)
  assert.ok(net.blocks.find(b => b.id === 464941050).h < 5, 'Low eave by the dish at No. 43')
})
test('The lane starts beside Tawouk and the two routes end at different houses', () => {
  const grill = kogh.find(q => q.aliases.includes('Tawouk'))
  assert.equal(grill.id, 464941052)
  assert.ok(!streetSigns(data.shops).some(([id, , , , , , , , title]) => id === grill.id && title === 'Թաուկ'))
  const routes = houses.map((id, i) => {
    const b = net.blocks.find(b => b.id === id)
    const plot = plotId(b, east, south)
    assert.ok(b.courtOnly)
    assert.equal(b.earlierRoof[0], 'C')
    const q = kogh.find(q => q.id === id)
    assert.equal(q.name, 'Buzand ' + (45 + 2*i) + ' courtyard')
    assert.match(q.guide, /approximate/)
    const visit = courtVisit(b, plot, east, south)
    assert.ok(q.courtRoute)
    // A walker across the street should take the lane, even if the road
    // network sends a driver around the block to reach that exact kerb.
    const leg = courtLeg(grill.lookout, q.walk, net)
    const length = leg.slice(1).reduce((sum, p, j) => sum + Math.hypot(p.x - leg[j].x, p.z - leg[j].z), 0)
    assert.ok(length > 45 && length < 80)
    assert.equal(q.walk.at(-1), q.lookout)
    assert.ok(q.walk.at(-1).visit)
    assert.deepEqual(q.walk.map(({ x, z }) => ({ x, z })), visit.path)
    const { walk } = courtApproach(visit, net, plot)
    assert.deepEqual(walk.map(({ x, z }) => ({ x, z })), visit.path)
    assert.ok(Math.abs(visit.yaw - q.lookout.yaw) < .02)
    return walk
  })
  assert.deepEqual(routes[0][0], routes[1][0])
  const [a, b] = routes.map(r => r.at(-1))
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 18)
  assert.equal(addressIndex(net).matches.get(key('Pavstos Buzand 45')).id, 532546020)
})
