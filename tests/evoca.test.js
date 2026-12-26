import { test } from 'node:test'
import assert from 'node:assert/strict'
import { bank, bankId, lobby } from '../src/evocaPlan.js'
import { evocaExterior } from '../src/evocaFront.js'
import { ground } from '../src/terrain.js'
import { makeNetwork } from '../src/streets.js'
import data from '../public/map/kentron.json' with { type: 'json' }
import farRoofs from '../public/map/roofs.json' with { type: 'json' }

const net = makeNetwork(data)
net.addRoofs(farRoofs)
const block = net.blocks.find((b) => b.id === bankId)

test('Hanrapetutyan 44/2 has six clear treads and a landing aligned to the mapped entrance', () => {
  const point = bank.local(block.profile.door.x, block.profile.door.z)
  assert.ok(Math.abs(point.x) < 1.53 && Math.abs(point.z - lobby.door) < 0.24)
  const bottom = lobby.landing + lobby.steps * lobby.run
  for (let i = 0; i <= lobby.steps; i++) {
    for (const offset of [-2, 0, 2]) {
      const { x, z } = bank.world(offset, bottom - (i - 0.5) * lobby.run)
      const y = ground(x, z, 0)
      assert.ok(Math.abs(y - i * lobby.rise) < 0.001)
      assert.ok(!net.contact(x, z, 0.34, y))
    }
  }
  const side = bank.world(lobby.half - 0.12, lobby.landing + 0.4)
  assert.ok(net.contact(side.x, side.z, 0.33, 0.47))
  const { x, z } = bank.world(0, lobby.door + 0.52)
  assert.equal(ground(x, z, 0), lobby.rise * lobby.steps)
  assert.ok(!net.solid(x, z, 0.88))
  const start = bank.world(0, bottom)
  const edge = net.nearest(start.x, start.z, false, 0)
  assert.ok(edge.d - edge.edge.street.w / 2 > 0.95)
})
test('Eight stone faces share one sign, one rooflight and four raised roof sections', () => {
  let faces = 0,
    signs = 0,
    polys = 0
  const batch = {
    frame() {
      faces++
      return {
        panel(x, lo, hi, z, w, paint, kind) {
          assert.ok(Number.isFinite(x + lo + hi + z + w + paint + kind) && hi > lo && w > 0)
          polys++
        },
        quad(p, kind, paint) {
          assert.ok(p.length === 4 && p.flat().every(Number.isFinite) && Number.isFinite(paint + kind))
          polys++
        },
      }
    },
  }
  evocaExterior(batch, block, (_, key) => {
    assert.equal(key, 'evoca')
    signs++
  })
  assert.equal(signs, 1)
  assert.equal(faces, 8)
  assert.ok(polys > 500 && polys < 2800)
  const [, , , , , trim, top] = block.earlierRoof
  assert.equal(trim.length, 0)
  assert.equal(top.filter((x) => x[0] === 'pavilion').length, 4)
  assert.equal(top.find((x) => x[0] === 'oculus')[3], 587)
  const hall = net.blocks.find((b) => b.id === 31728629)
  assert.deepEqual(
    hall.earlierRoof[6].map((a) => a.slice(3, 5)),
    [
      [2612, 2562],
      [2540, 2582],
      [2370, 2456],
      [2527, 2406],
      [2175, 2199],
    ],
  )
})
