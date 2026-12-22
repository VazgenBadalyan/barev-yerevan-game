import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, saryan, east, south } from '../src/streets.js'
import { plotVisit, plotId } from '../src/plotVisit.js'
import { washId, wash, washFace, washLabels, depth, soffit, opening } from '../src/saryanWash.js'
import { towerWalls, furnishTowers, towerEnd } from '../src/saryanSouth.js'
import { autoWash } from '../src/saryanPlan.js'
const net = makeNetwork(data)
const b = net.blocks.find((b) => b.id === washId)
function clear(points, r) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      v = points[i]
    const n = Math.ceil(Math.hypot(v.x - a.x, v.z - a.z) * 6)
    for (let j = 0; j <= n; j++) {
      const x = a.x + ((v.x - a.x) * j) / n,
        z = a.z + ((v.z - a.z) * j) / n
      assert.ok(!net.solid(x, z, 0) && !net.contact(x, z, r, 0), `blocked at ${x},${z}`)
    }
  }
}
test('VV Auto Wash keeps the eight original corners and opens onto the service drive', () => {
  assert.equal(b.pts.length, 8)
  assert.equal(plotId(b, east, south), '1042654424,-7996,4570')
  for (const k of [2, 3]) {
    const p = wash.local(b.pts[k].x, b.pts[k].z)
    assert.ok(Math.abs(p.z) < 0.01 && Math.abs(p.x) > opening + 1.3)
  }
  assert.equal(plotVisit(net, b).face, 2)
  assert.ok(saryan.includes(autoWash))
  clear(autoWash.walk, 0.61)
  const car = (points) =>
    clear(
      points.map(([u, v]) => wash.world(u, v)),
      1.18,
    )
  car([
    [24, 1.4],
    [6, 2.08],
    [0.2, 6],
    [0, 5.1],
    [0, -4.5],
  ])
  car([
    [0, -4.5],
    [0, 6],
    [-4.96, 14.24],
  ])
  for (const [u, v, y] of [
    [0, -depth - 0.25, 0],
    [opening + 0.32, -2, 0],
    [-opening - 0.32, -2, 0],
    [0, -3, soffit + 0.1],
  ]) {
    const p = wash.world(u, v)
    assert.ok(net.solid(p.x, p.z, y))
  }
})
test('Door leaves, wash signs and tiled walls keep the clearance shown in the map', () => {
  const w = Math.hypot(5, 5.5),
    labels = [],
    walls = []
  washFace(
    b,
    2,
    {
      panel(x, y, top, z, width) {
        if (z > -0.1 && y < soffit - 0.02) assert.ok(Math.abs(x) - width / 2 >= opening - 0.001)
      },
      quad(pts) {
        if (
          pts.every(([x]) => x === pts[0][0]) &&
          Math.abs(pts[0][0]) === opening &&
          pts.some(([, , z]) => z === -depth)
        )
          walls.push(pts[0][0])
      },
    },
    w,
    b.h,
    () => 0,
  )
  assert.deepEqual(walls, [-opening, opening])
  washLabels((...q) => labels.push(q), w)
  assert.equal(labels.filter(([id]) => id === 'autoWash').length, 2)
  assert.ok(labels.some(([id, , , , , z]) => id === 'washHy' && z < -6))
})
test('The four street ends have stone panels in place of basement shop windows', () => {
  const hits = []
  for (const b of net.blocks)
    for (const k of b.pts.keys()) {
      const a = b.pts[k],
        d = b.pts[(k + 1) % b.pts.length]
      if (
        towerEnd(
          b.id,
          k,
          {
            panel(x, y, t, z, w, c, kind) {
              assert.ok(kind < 6 || kind > 18)
            },
            quad() {},
          },
          Math.hypot(a.x - d.x, a.z - d.z),
          b.h,
        )
      )
        hits.push([b.id, k])
    }
  assert.deepEqual(hits.sort(), [
    [49735102, 0],
    [49735108, 0],
    [49735110, 3],
    [49735113, 0],
  ])
})
test('The Saryan railings and tree trunks have matching solids outside the road', () => {
  const posts = [],
    stone = [],
    trees = []
  furnishTowers(posts, stone, trees, () => true)
  assert.equal(trees.length, 17)
  for (const [site, parts] of towerWalls)
    for (const { x: u, z: v } of parts) {
      const { x, z } = site.world(u, v),
        r = net.nearest(x, z)
      assert.ok(r.d > r.edge.street.w * 0.5 + 1)
      assert.ok(net.solid(x, z, 0))
      assert.ok([...stone, ...trees].some((q) => q[0] === x && q[q.length === 4 ? 1 : 2] === z))
    }
})
