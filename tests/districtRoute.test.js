import test from 'node:test'
import assert from 'node:assert/strict'
import { districtCourse } from '../tools/district-route.mjs'
import { arabkirArea } from '../src/sites.js'
import { makeNetwork } from '../src/streets.js'
import data from '../public/map/kentron.json' with { type: 'json' }

test('the benchmark crosses the Arabkir boundary both ways and follows the bridge deck', () => {
  const network = makeNetwork(data)
  const course = districtCourse()
  const inArabkir = ([x,z]) => arabkirArea({x,z})
  assert.equal(course.length,3)
  for (const [index, {points}] of course.entries()) {
    const lengths = new Map()
    for (let j=1;j<points.length;j++) {
      const [x,z]=points[j-1],dx=points[j][0]-x,dz=points[j][1]-z
      const {edge,d} = network.nearest(x+dx/2,z+dz/2)
      assert.ok(d < .1)
      assert.ok(!edge.street.one || edge.dx*dx + edge.dz*dz >= 0)
      const road = edge.street.en
      lengths.set(road,(lengths.get(road) || 0) + Math.hypot(dx,dz))
    }
    if (index===2) assert.ok(lengths.get('Davtashen bridge') > 470)
    else {
      assert.equal(inArabkir(points[0]), index===1)
      assert.equal(inArabkir(points.at(-1)),index===0)
      assert.ok(lengths.get('Marshal Baghramyan Avenue')>1000)
      assert.ok(lengths.get('Komitas Avenue')>400)
    }
  }
})

test('the Arabkir replay follows the three reviewed streets in the direction of traffic', () => {
  const network = makeNetwork(data)
  const course = districtCourse('arabkir')
  const sites = [
    [[-8686,2151,6], [-8702,2114,10]],
    [[-7871,1006,22]],
    [[-7369,1400,85], [-7327,1376,90], [-7064,1171,18]],
  ]
  assert.equal(course.length, sites.length)
  for (const [i, {name, points}] of course.entries()) {
    const nearest = sites[i].map(() => Infinity)
    for (let j=1; j<points.length; j++) {
      const [x,z] = points[j-1], dx = points[j][0]-x, dz = points[j][1]-z
      const {edge, d} = network.nearest(x+dx/2,z+dz/2)
      assert.ok(d < .1)
      assert.equal(edge.street.en, name)
      assert.ok(!edge.street.one || edge.dx*dx + edge.dz*dz >= 0)
      for (const [k,[u,v]] of sites[i].entries()) {
        const t = Math.max(0, Math.min(1, ((u-x)*dx+(v-z)*dz)/(dx*dx+dz*dz)))
        nearest[k] = Math.min(nearest[k], Math.hypot(u-x-t*dx,v-z-t*dz))
      }
    }
    for (const [k,[,,limit]] of sites[i].entries()) assert.ok(nearest[k] < limit, name+' at '+nearest[k])
  }
})

test('the address drive preserves the three streets and passes both added buildings in traffic direction', () => {
  const network = makeNetwork(data)
  const route = districtCourse('addresses')
  assert.deepEqual(route.slice(0,3), districtCourse('arabkir'))
  assert.deepEqual(route.slice(3).map(r => r.building), [49858049, 1312655673])
  for (const {name, points, building} of route.slice(3)) {
    const {pts} = network.blocks.find(b => b.id === building)
    let distance = Infinity, length = 0
    for (let i = 1; i < points.length; i++) {
      const [x,z] = points[i-1], dx = points[i][0]-x, dz = points[i][1]-z
      const {edge,d} = network.nearest(x+dx/2,z+dz/2)
      assert.ok(d < .1)
      assert.equal(edge.street.en, name)
      assert.ok(!edge.street.one || edge.dx*dx + edge.dz*dz >= 0)
      length += Math.hypot(dx,dz)
      for (const p of pts) {
        const t = Math.max(0,Math.min(1,((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz)))
        distance = Math.min(distance,Math.hypot(p.x-x-t*dx,p.z-z-t*dz))
      }
    }
    assert.ok(length > 100 && length < 200)
    assert.ok(distance < (building === 49858049 ? 10 : 80))
  }
})
