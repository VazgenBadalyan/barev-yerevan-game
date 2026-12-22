import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { makeNetwork, campus, distance } from '../src/streets.js'
import { elevation } from '../src/elevation.js'
import { panelIndex } from '../src/panelIndex.js'
import { courtHome, courtFront, courtTitles } from '../src/courtHomes.js'
import { observatoryStop, buildObservatory, observatoryID, telescope } from '../src/observatory.js'
import survey from '../src/courtSurvey.json' with { type: 'json' }
const net = makeNetwork(JSON.parse(readFileSync('public/map/kentron.json')))
const plots = net.blocks.filter((b) => b.profile?.court)

test('Unlabelled properties keep distinct rings, measured entries and clearance for each wall', () => {
  assert.equal(plots.length, 1547)
  assert.equal(plots.length, Object.keys(survey).length)
  let doors = 0,
    edges = 0,
    shut = 0,
    signs = new Set()
  for (const { id, profile: p, pts, h } of plots) {
    const q = courtHome(id, p, h)
    assert.equal(p.hy || p.en, '')
    assert.equal(p.number, '')
    assert.equal(q.edges.length, pts.length)
    if (q.front >= 0) assert.ok(+q.edges[q.front])
    if (q.entries)
      for (const [k, v] of Object.entries(q.entries)) {
        assert.ok(+q.edges[k])
        assert.ok(v.every((offset) => offset >= 0 && offset <= 100))
        doors += v.length
      }
    const top = Math.max(...pts.map((t) => elevation(t.x, t.z))) + h
    for (const [k, a] of pts.entries()) {
      const d = pts[(k + 1) % pts.length],
        width = distance(a, d)
      const base = Math.max(elevation(a.x, a.z), elevation(d.x, d.z))
      const grade = (x) =>
        elevation(
          (a.x + d.x) * 0.5 + (p.sign * (d.x - a.x) * x) / width,
          (a.z + d.z) * 0.5 + (p.sign * (d.z - a.z) * x) / width,
        )
      let count = 0
      function finite(args) {
        assert.ok(args.every(Number.isFinite), String(id))
        count++
      }
      const f = {
        width,
        panel: (...args) => {
          finite(args)
          assert.ok(args[2] > args[1] && args[4] > 0, id + ' pane ' + args)
        },
        quad: (ps) => finite(ps.flat()),
      }
      const box = (...args) => {
        finite(args)
        assert.ok(
          args.slice(3, 6).every((x) => x > 0),
          id + ' trim ' + args,
        )
      }
      const plate = (...args) => {
        finite(args)
        signs.add(id)
        assert.ok(courtTitles[args[0]])
      }
      courtFront(q, k, f, box, plate, base, top, grade, () => false)
      edges++
      if (q.edges[k] === '0') {
        assert.equal(count, 0)
        shut++
      }
    }
  }
  assert.equal(doors, 85)
  assert.equal(edges, 8481)
  assert.equal(shut, 963)
  for (const id of [1174041842, 1300700540, 1303472476, 1346290390]) assert.ok(signs.has(id))
})

test('YSU Observatory map stop and park approach are clear', () => {
  assert.ok(campus.includes(observatoryStop))
  assert.match(observatoryStop.guide, /Exterior view/)
  assert.ok(net.blocks.find((q) => q.id === observatoryID))
  const p = observatoryStop.lookout
  const r = net.nearest(p.x, p.z, true)
  assert.ok(r.d < 55)
  for (let i = 0; i <= 100; i++) {
    const x = r.x + (p.x - r.x) * i * 0.01,
      z = r.z + (p.z - r.z) * i * 0.01
    assert.ok(!net.contact(x, z, 0.55) && !net.solid(x, z))
  }
  assert.ok(Math.abs(telescope.local(p.x, p.z).x) < 0.6)
  let top = 0,
    count = 0
  buildObservatory(
    {
      frame: () => ({
        quad: (ps, kind, color) => {
          assert.ok(Number.isFinite(kind) && Number.isFinite(color))
          assert.equal(ps.length, 4)
          assert.ok(ps.flat().every(Number.isFinite))
          for (const [, y] of ps) top = Math.max(top, y)
          count++
        },
      }),
    },
    0,
  )
  assert.ok(top > 15 && top < 16)
  assert.ok(count > 1000 && count < 5000)
})

test('Masonry indices reuse only the diagonal within each individual face', () => {
  for (const n of [4, 2000, 65532, 65536, 112004]) {
    const ix = panelIndex(n)
    assert.equal(ix.length, n * 1.5)
    assert.equal(ix.BYTES_PER_ELEMENT, n < 65536 ? 2 : 4)
    for (let j = 0; j < n; j += 4) {
      let i = j * 1.5
      assert.ok(
        ix[i] === j &&
          ix[i + 1] === j + 1 &&
          ix[i + 2] === j + 2 &&
          ix[i + 3] === j &&
          ix[i + 4] === j + 2 &&
          ix[i + 5] === j + 3,
      )
    }
    assert.ok(48 * n + ix.byteLength <= 48 * ix.length * 0.75)
  }
})
