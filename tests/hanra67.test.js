import { test } from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/map/kentron.json' with { type: 'json' }
import { makeNetwork } from '../src/streets.js'
import { kingHouse } from '../src/kingPapHomes.js'
import { hanra67, mosaic, mural } from '../src/hanra67.js'
import { passageWall } from '../src/passageFront.js'
const net = makeNetwork(data)
const wings = net.blocks.filter((b) => b.id === 31856527)
test('Hanrapetutyan 67 has white flats, a mosaic wing and a low gateway between them', () => {
  assert.deepEqual(wings.map((b) => kingHouse(b).type).sort(), ['mosaic', 'plaster'])
  const q = net.passages.find((p) => p.way === 781357892)
  assert.equal(q.form, 'plaster')
  assert.ok(q.width > 4 && q.width < 4.6, String(q.width))
  assert.ok(q.peak - q.grade > 4.2 && q.peak - q.grade < 5)
  assert.equal(q.rise, 0)
  // The moved wall still belongs to the outline used for collisions.
  assert.ok(wings.some((b) => b.pts.includes(q.pts[0]) && b.pts.includes(q.pts[3])))
})
test('Mosaic pieces fill the band without gaps at its rim', () => {
  const pieces = []
  mosaic((pts, kind, tone) => pieces.push([pts, tone]), 2, 4, 5, 6, 0.05, 9)
  assert.ok(pieces.length > 40 && new Set(pieces.map(([, c]) => c)).size > 5)
  let area = 0
  for (const [pts, tone] of pieces) {
    assert.ok(mural.includes(tone))
    for (const [x, y] of pts) assert.ok(x >= -1.001 && x <= 5.001 && y >= 3.999 && y <= 5.001)
    area += pts.reduce((n, [x, y], i) => n + x * pts[(i + 1) % 4][1] - pts[(i + 1) % 4][0] * y, 0) / 2
  }
  assert.ok(Math.abs(area - 6) < 0.001)
})
test('The colourful wall is inside the gateway, under the mosaic wing only', () => {
  const count = (wall) => {
    let n = 0
    const f = { width: 14, panel() {}, quad: (p, k, c) => (n += mural.includes(c)) }
    const b = { frame: () => f, edge: () => ({ ...f, width: 4.4, quad() {} }) }
    passageWall(b, f, wall, 0xe4e0d5, 1, 14, 0)
    return n
  }
  const walls = wings.flatMap((b) => [...b.passageWalls.values()])
  assert.equal(count(walls.find((w) => w.owner)), 0)
  assert.ok(count(walls.find((w) => !w.owner)) > 20)
})
test('Every storey of both wings gets windows', () => {
  for (const [type, k, w] of [['mosaic', 0, 25], ['mosaic', 2, 24.6], ['plaster', 1, 13.5]]) {
    const heights = new Set()
    const none = () => {}
    const t = { block: none, strip: none, door: none, canopy: none, balcony: none, quad: none,
      panel: (c, x, lo, hi, z, l, kind) => kind >= 6 && kind < 12 && heights.add(Math.floor((lo - 3.5) / 3.2)) }
    hanra67({ id: 31856527, type, k, clearance: 2, primary: true, floors: 4, bays: 3, pattern: 'osb', grade: () => 0 }, w, 13.8, () => false, t)
    for (const floor of [0, 1, 2]) assert.ok(heights.has(floor), type + ' ' + floor)
  }
})
test('The yard side has windows on the ground floor too', () => {
  for (const [type, k, pattern] of [['mosaic', 5, 'www'], ['plaster', 3, 'wbww']]) {
    let n = 0
    const none = () => {}
    const t = { block: none, strip: none, door: none, canopy: none, balcony: none, quad: none,
      panel: (c, x, lo, hi, z, l, kind) => (n += kind >= 6 && kind < 12 && hi < 3.3) }
    hanra67({ id: 31856527, type, k, clearance: 2, primary: false, floors: 4, bays: pattern.length, pattern, grade: () => 0 }, 14, 13.8, () => false, t)
    assert.equal(n, pattern.length, type)
  }
})
