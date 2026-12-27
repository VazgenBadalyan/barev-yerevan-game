import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { insidePolygon, makeNetwork, size } from '../src/streets.js'
import { aprons, forecourts, isStreet, look } from '../src/roadPlan.js'
import { elevation } from '../src/elevation.js'
import { keys } from '../src/groundCover.js'
import { moulding } from '../src/wallTints.js'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const map = makeNetwork(JSON.parse(read('../public/map/kentron.json')))
const rgb = (n) => [n >> 16, (n >> 8) & 255, n & 255]

test('Frames and cornices of tuff are no painted orange', () => {
  for (const tint of [0xd68a4e, 0xe09a5c, 0xc98650]) {
    const [r, g, b] = rgb(tint),
      [r1, g1, b1] = rgb(moulding(tint))
    assert.equal(r1, r, 'as light as before')
    assert.ok(r1 - b1 < 0.78 * (r - b), `${tint.toString(16)} is ${moulding(tint).toString(16)}`)
    assert.ok(r1 > g1 && g1 > b1, 'still a warm stone')
    assert.ok(g1 >= g)
    // A front may hand on what it was given.
    assert.equal(moulding(moulding(tint)), moulding(tint))
  }
  // Pale stone, red paint, dark wood, green and grey stay what they are.
  for (const tint of [0xe5d6c0, 0xa23a34, 0x5a3a24, 0x5f7a68, 0x9b9d98]) assert.equal(moulding(tint), tint)
  assert.equal(moulding(undefined), undefined)
})

test('Slabs of rose tuff are paving for the ground shader', () => {
  // See surfaceGLSL in groundCover.js: a tone with much red draws brown concrete, a dark one a yard.
  const linear = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)
  const metro = read('../src/metroFountain.js')
  const from = metro.indexOf('metroPaving')
  const tones = [keys.tuff, ...metro.slice(from, from + 3000).match(/#[0-9a-f]{6}/g).filter((c) => c !== '#efd9b8')] // the thin yellow strip for the blind
  assert.ok(tones.length > 3)
  for (const tone of tones) {
    const [r, g, b] = rgb(parseInt(tone.slice(1), 16)).map(linear)
    assert.ok(r - b < 0.102, tone + ' is too red')
    assert.ok(r + g + b > 0.8, tone + ' is too dark')
  }
})

function around(x, z, r) {
  const seen = new Set()
  for (let i = Math.floor((x - r) / size); i <= Math.floor((x + r) / size); i++)
    for (let j = Math.floor((z - r) / size); j <= Math.floor((z + r) / size); j++) for (const f of map.features(i, j)) seen.add(f)
  const all = [...seen],
    roads = all.filter((f) => f.type === 'road' && isStreet(f)),
    blocks = all.filter((f) => f.type === 'block')
  return { roads, blocks, laid: [...aprons(roads), ...forecourts(blocks, roads, all.filter((f) => f.type === 'path'))] }
}

test('The pavement of the southern centre reaches from the kerb to the wall', () => {
  // A way along the houses of lower Mashtots, Kochar Street and Kajaznuni Street.
  for (const [name, x, z, dir] of [['Mashtots', -7060, 3960, 45], ['Kochar', -5848.8, 4640.4, 7], ['Kajaznuni', -5684.6, 4448.3, 178]]) {
    const { blocks, laid } = around(x, z, 60),
      a = (dir * Math.PI) / 180,
      side = name === 'Kochar' ? -1 : 1
    let steps = 0,
      wall = false
    for (let d = 0; d < 12 && !wall; d += 0.25) {
      const p = [x + Math.sin(a) * 3 - side * -Math.cos(a) * d, z - Math.cos(a) * 3 + side * Math.sin(a) * d]
      wall = blocks.some((b) => insidePolygon(b.pts, ...p))
      if (wall) break
      steps++
      assert.ok(laid.some((q) => insidePolygon(q.pts, ...p)), `${name}: bare ground ${d} m beside the camera`)
    }
    assert.ok(wall && steps > 3, name + ' has a house')
  }
})

test('The southern centre is paved like the centre, but not down the bank of the gorge', () => {
  const streets = [...new Set(map.edges.map((e) => e.street))]
  const middle = (f) => f.pts[f.pts.length >> 1]
  for (const en of ['Mesrop Mashtots Avenue', 'Movses Khorenatsi Street', 'Vardanants Street', 'Khanjyan Street', 'Agatangeghos Street'])
    for (const f of streets.filter((f) => f.en === en && f.w >= 7 && Math.hypot(middle(f).x + 5900, middle(f).z - 4050) < 900)) assert.ok(look(f).inner, en)
  for (const { pts } of aprons(streets.filter((f) => isStreet(f) && Math.hypot(middle(f).x + 5900, middle(f).z - 4050) < 1400))) {
    const mid = (p, q) => elevation((p.x + q.x) / 2, (p.z + q.z) / 2)
    assert.ok(Math.abs(mid(pts[0], pts[1]) - mid(pts[2], pts[3])) < 3.2)
  }
})

test('Every wall on the list of blank walls is a wall of that house', () => {
  const list = JSON.parse(read('../src/plainWalls.json')),
    parts = new Map()
  for (const b of map.blocks) (parts.get(b.id) ?? parts.set(b.id, []).get(b.id)).push(b)
  for (const [id, walls] of Object.entries(list))
    for (const [k, long] of walls)
      assert.ok(
        parts.get(+id)?.some(({ pts }) => k < pts.length && Math.abs(Math.hypot(pts[k].x - pts[(k + 1) % pts.length].x, pts[k].z - pts[(k + 1) % pts.length].z) - long) < 0.2),
        `${id} wall ${k}`,
      )
})
