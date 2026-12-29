import { test } from 'node:test'
import assert from 'node:assert/strict'
import { carWalls } from '../src/carWalls.js'
import { consist, stops, track, trainWalls } from '../src/railwayPlan.js'

const none = (n) => Array.from({ length: n }, () => [])

test('A car stops at every coach and the engine, and nowhere before or behind them', () => {
  const hit = carWalls({ boxes: none(7), posts: none(4) })
  for (const { s } of stops) {
    hit.bring('train', trainWalls(s))
    // d metres along the track from the middle of the train, off metres beside it.
    const at = (d, off = 0) => {
      const p = track(s + d, off)
      return hit(p.x, p.z, 0.93, 0)
    }
    for (const [d, length] of consist) for (const along of [-0.45, 0, 0.45]) for (const side of [-1, 1]) {
      assert.ok(at(d + along * length, side * 1.9), 'beside it')
      assert.equal(at(d + along * length, side * 2.3), null, 'further away')
    }
    const [last, engine] = [consist[0], consist.at(-1)]
    assert.ok(at(last[0] - last[1] / 2 - 0.7) && at(engine[0] + engine[1] / 2 + 0.7), 'at both ends')
    assert.equal(at(last[0] - last[1] / 2 - 1.1), null, 'behind the last coach')
    assert.equal(at(engine[0] + engine[1] / 2 + 1.1), null, 'before the engine')
  }
  hit.bring('train', trainWalls(stops[0].s + 60))
  const { x, z } = track(stops[0].s + consist[0][0])
  assert.equal(hit(x, z, 0.93, 0), null, 'it has gone')
})
