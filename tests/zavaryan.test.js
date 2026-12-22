import assert from 'node:assert/strict'
import { test } from 'node:test'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork, east, south } from '../src/streets.js'
import { narShops } from '../src/narDosPlan.js'
import { showroomFront } from '../src/showroomFronts.js'
import { zavaryanTrees } from '../src/zavaryanFronts.js'
const net = makeNetwork(data)
test('Zavaryan and Kochar trunks have clearance from mapped walls and roads', () => {
  for (const [u, v] of zavaryanTrees) {
    const x = u + east,
      z = v + south
    const rd = net.nearest(x, z, false)
    assert.ok(
      rd.d - rd.edge.street.w / 2 > 1.46 && !net.solid(x, z) && !net.contact(x, z, 1.6),
      [u, v].join(','),
    )
  }
})
test('The five individual showrooms fit the mapped party walls and carry their own signs', () => {
  const signs = [],
    visited = []
  for (const shop of narShops) {
    const block = net.blocks.find((b) => b.id === shop.id)
    let n = 0
    const f = {
      panel(x, lo, hi, z, w, c, k) {
        assert.ok(w > 0 && hi > lo && [x, lo, hi, z, w, c, k].every(Number.isFinite), shop.no)
        n++
      },
      quad(pts, k, c) {
        assert.ok(pts.flat().every(Number.isFinite) && Number.isFinite(k + c))
        n++
      },
    }
    const outline = (h, tint, detail) => {
      assert.ok(h <= block.h + 0.001 && h > block.h * 0.7)
      for (let i = 0; i < block.pts.length; i++) {
        const a = block.pts[i],
          b = block.pts[(i + 1) % block.pts.length]
        detail(
          { ...f, dir: Math.atan2(b.z - a.z, b.x - a.x) - shop.f.angle },
          Math.hypot(b.x - a.x, b.z - a.z),
        )
      }
    }
    if (showroomFront(f, outline, shop, (_, name) => signs.push(name))) {
      assert.ok(n > 70)
      const matches = block.pts.some((a, k) => {
        const b = block.pts[(k + 1) % block.pts.length]
        return (
          Math.abs(Math.hypot(b.x - a.x, b.z - a.z) - shop.w) < 0.16 &&
          Math.hypot((a.x + b.x) * 0.5 - shop.f.origin.x, (a.z + b.z) * 0.5 - shop.f.origin.z) < 0.21
        )
      })
      assert.ok(matches, shop.no)
      visited.push(shop.no)
    }
  }
  assert.deepEqual(visited, ['60', '71Ա', '66', '68', '70'])
  for (const title of ['ԻԴԵԱԼ', 'ԿԵՐԱՄԱՐԿԵՏ', '≪ CERAMIC CITY', 'ԼԻԱ', 'MARIA LUCE'])
    assert.ok(signs.includes(title))
})
