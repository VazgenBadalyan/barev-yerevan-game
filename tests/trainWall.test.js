import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { carWalls } from '../src/carWalls.js'

const none = (n) => Array.from({ length: n }, () => [])

test('The wall of a coach turns with it and goes when it drives on', () => {
  // The coach is built with a renderer, so take its measures from the file.
  const line = readFileSync(new URL('../src/heritageTrain.js', import.meta.url), 'utf8').match(/export const coachWall = (.*)/)[1]
  const coachWall = new Function('return ' + line)()
  const hit = carWalls({ boxes: none(7), posts: none(4) }), turn = 0.6
  // Four and a half metres ahead of the middle, as three.js turns it about the y axis.
  const ahead = (l) => [100 + Math.sin(turn) * l, 50 + Math.cos(turn) * l], beside = (l) => [100 + Math.cos(turn) * l, 50 - Math.sin(turn) * l]
  hit.bring('train', [coachWall(100, 50, turn)])
  assert.ok(hit(...ahead(5.4), 0.93, 0) && hit(...ahead(-5.4), 0.93, 0))
  assert.ok(hit(...beside(1.9), 0.93, 0) && hit(...beside(-1.9), 0.93, 0))
  assert.equal(hit(...ahead(5.8), 0.93, 0), null)
  assert.equal(hit(...beside(2.2), 0.93, 0), null)
  hit.bring('train', [coachWall(140, 50, turn)])
  assert.equal(hit(...beside(1.9), 0.93, 0), null)
})
