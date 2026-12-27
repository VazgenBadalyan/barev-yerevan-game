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
