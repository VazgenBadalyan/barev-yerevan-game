import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { elevation } from '../src/elevation.js'
import { saryan, makeNetwork } from '../src/streets.js'
import { muralView, studioDoor } from '../src/saryanPlan.js'
import { wineLane, wineLaneWalls, furnishWineLane } from '../src/sarianYards.js'
import { studyFace } from '../src/yardFronts.js'

const net = makeNetwork(JSON.parse(readFileSync(new URL('../public/map/kentron.json', import.meta.url))))
const p = (u, v) => wineLane.world(u, v)
function path(points, r = 0.49) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i]
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 12)
    for (let j = 0; j <= steps; j++) {
      const x = a.x + ((b.x - a.x) * j) / steps,
        z = a.z + ((b.z - a.z) * j) / steps,
        y = elevation(x, z)
      const q = wineLane.local(x, z)
      assert.ok(!net.solid(x, z, y) && !net.contact(x, z, r, y), JSON.stringify({ i, r, ...q }))
    }
  }
}
test('Saryan mural is a walking stop, connected to both small courts and the museum arch', () => {
  assert.ok(saryan.includes(muralView))
  assert.ok(muralView.lookout.visit)
  path([
    muralView.lookout,
    p(3, 6),
    p(2.9, -7.3),
    p(-8.5, -15.86),
    p(-14, -20.2),
    p(-19, -24),
    p(-23.4, -24),
    p(-19, -28),
    p(-17.35, -39.1),
  ])
  path([muralView.lookout, p(17, 23.7), p(17, 31), p(16.7, 36.4), p(15.45, 47.2)])
  path([muralView.lookout, studioDoor.lookout])
  path([saryan[0].walk.at(-1), studioDoor.lookout])
  path([p(3, 14), p(3, 2), p(2.9, -6.3)], 1.17)
})
test('Terrace, tree trunks, barrier post and garden walls have solid footprints and unique tile owners', () => {
  const build = (owns) => {
    const boxes = [],
      stone = [],
      trees = []
    furnishWineLane(boxes, stone, trees, owns)
    return [...boxes, ...stone, ...trees]
  }
  const whole = build(() => true)
  const split = [...build((x) => x < -6504), ...build((x) => x >= -6504)]
  const sort = (a) => a.map((t) => JSON.stringify(t)).sort()
  assert.deepEqual(sort(whole), sort(split))
  assert.ok(whole.length > 100 && whole.length < 370)
  for (const [x, y, z, w, h, d, ...etc] of whole) {
    assert.ok([x, y, z].every(Number.isFinite))
    if (w != null && h != null) assert.ok([w, h, d].every((v) => v > 0) && etc.every(Number.isFinite))
  }
  for (const q of wineLaneWalls) {
    const pos = p(q.x, q.z)
    assert.ok(net.solid(pos.x, pos.z, elevation(pos.x, pos.z)))
  }
  for (const [u, v] of [
    [5.78, 4.28],
    [22.5, 27.79],
    [-1.05, -3.6],
  ]) {
    const { x, z } = p(u, v)
    assert.ok(net.contact(x, z, 0.49, elevation(x, z)))
  }
})
test('The painted return, glazed café and each house use their own elevations', () => {
  const get = (id) => net.blocks.find((b) => b.id === id)
  const trace = (id, k) => {
    const b = get(id),
      a = b.pts[k],
      d = b.pts[(k + 1) % b.pts.length]
    const width = Math.hypot(a.x - d.x, a.z - d.z)
    let windows = 0,
      quads = 0
    const wall = {
      panel(x, y, t, z, w, color, kind) {
        assert.ok(t > y && w > 0 && [x, y, t, z, w, color, kind].every(Number.isFinite))
        if (kind >= 6 && kind <= 14) windows++
      },
      quad(p, m, c) {
        assert.ok([...p.flat(), m, c].every(Number.isFinite))
        quads++
      },
    }
    studyFace(b, k)(
      b,
      k,
      wall,
      width,
      b.h,
      () => 0,
      () => false,
    )
    return { windows, quads }
  }
  assert.ok(trace(482805046, 3).quads >= 50)
  assert.equal(trace(1050741366, 1).windows, 2)
  assert.equal(trace(1050741366, 2).windows, 3)
  assert.ok(trace(492137875, 12).windows >= 9)
  assert.ok(trace(965341049, 1).windows >= 3)
  for (const k of [4, 5, 6, 7]) assert.ok(trace(965339309, k).windows > 0)
})
