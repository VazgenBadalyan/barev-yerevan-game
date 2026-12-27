// The centre after real photos: houses drawn by hand on the wall the map gives them, and
// strong painted walls that keep their paint.
import test from 'node:test'
import assert from 'node:assert/strict'
import { graniteWall, basaltWall } from '../src/avenueStone.js'
import { quarry, moulding } from '../src/wallTints.js'
import photocentre from '../src/houseFacts/photocentre.js'
import * as khanzadyan from '../src/living/streets/abovyankhanzadyan.js'
import * as sayatnova from '../src/living/streets/abovyansayatnova.js'

// Records every plate and box of a wall.
function sheet() {
  const seen = []
  return {
    seen,
    panel(x, lo, hi, z, w) {
      assert.ok([x, lo, hi, z, w].every(Number.isFinite) && hi > lo && w > 0, [x, lo, hi, z, w].join())
      seen.push([x - w / 2, x + w / 2, lo, hi, z])
    },
    box(tone, x, y, z, w, h, d) {
      assert.ok([tone, x, y, z, w, h, d].every(Number.isFinite) && w > 0 && h > 0 && d > 0)
      seen.push([x - w / 2, x + w / 2, y - h / 2, y + h / 2, z + d / 2])
    },
  }
}

test('Both ends of Northern Avenue cover their walls and stay beside them', () => {
  for (const w of [1.4, 6, 24, 48]) {
    const f = sheet()
    graniteWall(f, 30, w)
    assert.ok(f.seen.some(([l, r, lo, hi]) => l <= -w / 2 && r >= w / 2 && hi >= 30))
    for (const [l, r, , , z] of f.seen) assert.ok(l > -w / 2 - 0.7 && r < w / 2 + 0.7 && z < 0.6)
  }
  for (const [edge, w] of [[0, 9], [1, 48], [2, 48], [3, 20], [4, 3]]) {
    const f = sheet()
    basaltWall(f, 15, w, edge)
    assert.deepEqual(f.seen[0].slice(2, 4), [0, 15])
    for (const [l, r, , hi, z] of f.seen) assert.ok(l > -w / 2 - 1.4 && r < w / 2 + 1.4 && hi < 24 && z < 1.9, [edge, l, r, hi, z].join())
  }
})

test('The red and orange plaster of the centre keeps its paint', () => {
  for (const tone of [0xb9603d, 0xad5230, 0x9d6656, 0x99574d]) assert.equal(quarry(tone), tone)
  for (const tone of [0x9d6656, 0x815144]) assert.equal(moulding(tone), tone)
})

test('A house drawn by hand is drawn once, and its fact says where it was seen', () => {
  const walls = [khanzadyan, sayatnova].flatMap((s) => s.takes.flatMap(([id, ...ks]) => ks.map((k) => id + '/' + k)))
  assert.equal(new Set(walls).size, walls.length)
  assert.ok(walls.includes('473409345/0') && walls.includes('473409345/1'))
  for (const [id, fact] of Object.entries(photocentre)) assert.match(fact.source, /Commons/, id)
})
