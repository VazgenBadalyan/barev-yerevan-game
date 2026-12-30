import test from 'node:test'
import assert from 'node:assert/strict'
import { routes, stops } from '../src/metroLine.js'
import { halls } from '../src/metroHalls.js'
import { course, floorOverRail, railAt, single } from '../src/metroCourse.js'

const all = Object.entries(routes)
test('the line never climbs more than a metro train can, and never with a jerk', () => {
  for (const [name, route] of all) {
    let before = course(route, 0)
    for (let s = 1; s < route.way.length; s++) {
      const q = course(route, s)
      assert.ok(Math.abs(q.slope) < 0.042, `${name} ${s}: ${q.slope}`)
      assert.ok(Math.abs(q.slope - before.slope) < 0.0026, `${name} ${s}: a bump`)
      assert.ok(Math.abs(q.y - before.y - q.slope) < 0.003, `${name} ${s}: height and slope do not fit`)
      assert.ok(Math.abs(q.side - before.side) < 0.09, `${name} ${s}: the tracks part too fast, ${q.side - before.side}`)
      before = q
    }
  }
})
test('trains stand level, and the tracks lie where the platform is', () => {
  for (const [name, route] of all)
    for (const { i, s } of route.stops)
      for (let d = -55; d <= 55; d += 5) {
        const q = course(route, s + d), home = course(route, s)
        assert.ok(Math.abs(q.y - home.y) < 0.01, `${name} ${stops[i].id} ${d}`)
        assert.ok(Math.abs(q.side - halls[stops[i].id].track) < 1e-6, `${name} ${stops[i].id} ${d}`)
      }
})
test('there is room between two trains, and in two round tunnels', () => {
  for (const [name, route] of all)
    for (let s = 0; s < route.way.length; s += 4) {
      if (name === 'shuttle' && s > single - 150) continue
      const { side } = course(route, s)
      assert.ok(side >= 2.25, `${name} ${s}: ${side}`)
    }
})
test('it leaves the tunnel deep, passes over the street and under the sidings', () => {
  const at = (z) => routes.main.way.nearest(routes.main.way.points.reduce((a, p) => (Math.abs(p[1] - z) < Math.abs(a[1] - z) && p[0] > -6700 && p[1] > 4900 ? p : a), [0, 1e9])[0], z).s
  assert.ok(railAt(routes.main, at(5037)) < -5.8)
  assert.ok(railAt(routes.main, at(5419)) > 4.8)
  assert.ok(railAt(routes.main, at(6130)) < -3.9)
  assert.ok(Math.abs(course(routes.main, at(6375)).y - 1.2 - floorOverRail) < 0.02)
})
test('the shuttle has one track beyond the switch', () => {
  for (let s = single + 1; s < 11090; s += 50) assert.equal(course(routes.shuttle, s).side, 0)
})
