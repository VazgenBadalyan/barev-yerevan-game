import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { studyFace, yardFacade } from '../src/yardFronts.js'
import { returnStudy } from '../src/centralReturns.js'
import { sideStudy } from '../src/passageSides.js'
import { plotVisit } from '../src/plotVisit.js'

const net = makeNetwork(data)
function trace(b, k, block = false) {
  const a = b.pts[k],
    d = b.pts[(k + 1) % b.pts.length]
  const dx = d.x - a.x,
    dz = d.z - a.z,
    w = Math.hypot(dx, dz)
  const grade = (x) =>
    elevation(a.x + dx * (0.5 + (x * b.profile.sign) / w), a.z + dz * (0.5 + (x * b.profile.sign) / w))
  const base = Math.max(...b.pts.map((p) => elevation(p.x, p.z)))
  const panels = []
  let surfaces = 0
  const wall = {
    panel(x, low, top, depth, width, tint, kind) {
      assert.ok([x, low, top, depth, width, tint, kind].every(Number.isFinite))
      assert.ok(
        width > 0 && top > low && Math.abs(x) + width / 2 <= w / 2 + 0.001 && top <= base + b.h + 0.001,
        [b.id, k, x, low, top, width, w].join(','),
      )
      panels.push({ low: low - base, kind, depth })
      surfaces++
    },
    quad(pts, kind, tint) {
      assert.ok([...pts.flat(), kind, tint].every(Number.isFinite))
      assert.ok(pts.every(([x, y]) => Math.abs(x) <= w / 2 + 0.001 && y <= base + b.h + 0.001))
      surfaces++
    },
  }
  assert.ok(yardFacade(b, k, wall, w, base, b.h, grade, () => block))
  return { surfaces, panels, windows: panels.filter((p) => p.kind >= 6 && p.kind <= 18) }
}

test('Central return walls follow the individual plot, clear existing studies and fit the near mesh', () => {
  let count = 0,
    total = 0
  const seen = new Set()
  for (const b of net.blocks) {
    let batch = 0
    for (const k of b.pts.keys()) {
      const draw = returnStudy(b, k)
      if (!draw) continue
      assert.ok(!b.passageWalls?.has(k) && !sideStudy(b, k))
      assert.equal(studyFace(b, k), draw)
      const { surfaces } = trace(b, k)
      assert.ok(surfaces >= 2)
      assert.ok(trace(b, k, true).surfaces <= surfaces)
      batch += surfaces
      seen.add(b.id)
      count++
    }
    assert.ok(batch < 2100, b.id + ' ' + batch)
    total += batch
  }
  assert.equal(seen.size, 38)
  assert.equal(count, 128)
  assert.ok(total < 11000, 'Budget for the seven streets ' + total)
})

test('Party walls are blind, lower roofs suppress openings and the narrow stair lights wrap Abovyan 4', () => {
  const byId = (id) => net.blocks.find((b) => b.id === id)
  assert.equal(trace(byId(217836316), 3).windows.length, 0)
  const corner = byId(475880209)
  for (let k = 3; k <= 6; k++) assert.equal(trace(corner, k).windows.length, 9)
  assert.ok(trace(corner, 12).windows.every((p) => p.low > 15))
  const rear = trace(byId(32804178), 4)
  assert.ok(rear.windows.length > 40 && rear.windows.every((p) => p.low > 3))
  const shop = byId(827838817)
  assert.equal(trace(shop, 4).windows.length, 3)
  assert.equal(trace(shop, 4, true).windows.length, 2)
  const v = plotVisit(net, shop)
  assert.ok(v.face === 4 && Math.hypot(v.x + 5096.92, v.z - 2507.74) < 0.5)
})
test('Tumanyan 11A has a separate open drive and outward wall on both wings', () => {
  const wings = net.blocks.filter((b) => b.id === 217810438)
  assert.equal(wings.length, 2)
  for (const b of wings) {
    const [passage] = b.passageWalls.keys()
    assert.ok(!returnStudy(b, passage))
    assert.ok(trace(b, passage === 1 ? 2 : 1).windows.length >= 50)
  }
})
