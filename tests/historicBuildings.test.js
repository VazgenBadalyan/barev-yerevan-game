import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import names from '../src/publicBuildings.json' with { type: 'json' }
import views from '../src/historicStops.json' with { type: 'json' }
import archive from '../previews/Kentron/Historic-views.json' with { type: 'json' }
import { historicFronts, historicElevation } from '../src/historicFronts.js'
import { makeNetwork, east, south } from '../src/streets.js'
import { addressGuide } from '../src/addressGuide.js'
import { streetExtras } from '../src/shopPlan.js'
import { wallEntries } from '../src/entrances.js'
import { plotId } from '../src/plotVisit.js'
import { elevation } from '../src/elevation.js'
const net = makeNetwork(data)
const vis = net.blocks.filter((b) => historicFronts.has(b.id))
test('Public labels use the registered buildings and keep photo records distinct from names', () => {
  const ids = new Set(net.blocks.map((b) => b.id))
  let cnt = 0
  for (const [k, v] of Object.entries(names)) {
    assert.ok(ids.has(+k))
    assert.ok(v.local || v.en || v.detail)
    if (v.en || v.local) cnt++
    assert.ok(!Object.keys(v).some((key) => !['en', 'local', 'record', 'detail'].includes(key)))
  }
  assert.equal(cnt, 341)
  assert.equal(archive.length, 83)
  assert.equal(new Set(archive.map((a) => a.id)).size, archive.length)
  for (const a of archive) {
    const entry = names[a.id]
    assert.equal(a.record, entry.record)
    assert.equal(a.detail, entry.detail)
    assert.ok(a.file.length > 6 && !a.file.includes('://'))
  }
})
test('Every new heritage stop starts safely on foot facing its own information point', () => {
  const guide = addressGuide(net.blocks, streetExtras)
  assert.equal(vis.length, 34)
  assert.equal(vis.length, Object.keys(views).length)
  const missed = []
  for (const b of vis) {
    const [a, c, heading, pitch, tx, tz, nx, nz] = views[plotId(b, east, south)],
      x = east + a,
      z = south + c,
      y = elevation(x, z)
    const rd = net.nearest(x, z, false, y)
    assert.ok(!net.solid(x, z, y) && !net.contact(x, z, 0.7, y), String(b.id))
    assert.ok(rd.d > rd.edge.street.w / 2 + 0.79)
    assert.ok(Number.isFinite(heading) && Math.abs(pitch) <= 0.5)
    assert.ok((a - tx) * nx + (c - tz) * nz > 0)
    const found = []
    guide.nearby(x, z, (q) => found.push(q))
    const stop = found.find((q) => q.id === b.id)
    if (!stop?.story.includes('archive photo')) missed.push(b.id)
    assert.ok(!stop?.story.includes('undefined'))
  }
  assert.deepEqual(missed, [])
})
test('Heritage trims form finite surfaces with positive spans on the selected walls, including hills', () => {
  let count = 0
  for (const b of vis) {
    const plan = historicFronts.get(b.id),
      p = b.profile
    const base = Math.max(...b.pts.map((q) => elevation(q.x, q.z)))
    for (const k of plan.edges) {
      const a = b.pts[k],
        d = b.pts[(k + 1) % b.pts.length]
      const width = Math.hypot(a.x - d.x, a.z - d.z)
      let calls = 0
      const grade = (x) =>
        elevation(
          a.x + (d.x - a.x) * (0.5 + (p.sign * x) / width),
          a.z + (d.z - a.z) * (0.5 + (p.sign * x) / width),
        )
      const wall = {
        panel(x, lo, hi, z, w, color, kind) {
          assert.ok(
            [x, lo, hi, z, w, color, kind].every(Number.isFinite) && w > 0 && hi > lo,
            b.id + ' ' + [x, lo, hi, z, w, color, kind],
          )
          calls++
        },
        quad(v, kind, ink) {
          assert.equal(v.length, 4)
          assert.ok([...v.flat(), kind, ink].every(Number.isFinite))
          calls++
        },
      }
      const clear = () => false
      historicElevation(
        plan,
        wall,
        width,
        base,
        b.h,
        p.floors || Math.round(b.h / 3.36),
        grade,
        wallEntries(p, k, clear),
        clear,
      )
      assert.ok(calls > 30 && calls < 7600, b.id + ' panels ' + calls)
      count++
    }
  }
  assert.equal(
    count,
    [...historicFronts.values()].reduce((n, q) => n + q.edges.length, 0),
  )
})
