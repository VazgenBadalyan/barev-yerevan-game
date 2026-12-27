import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import made from '../src/carWalls.json' with { type: 'json' }
import { carWall } from '../src/carWalls.js'
import { crossingsOf } from '../src/walkPlan.js'
import { signalHeads } from '../src/signalHeads.js'
import * as city from '../src/streets.js'
import { ground } from '../src/terrain.js'

// Traffic lights move when a street gets wider or narrower, and src/carWalls.json does not
// follow by itself. Then a car drives through the pole and stops at nothing beside it.
const file = (name) => readFileSync(new URL('../public/map/' + name, import.meta.url), 'utf8')
globalThis.window = {}
globalThis.location = { search: '', hash: '' }
globalThis.fetch = async (url) => new Response(file(/roofs/.test(url) ? 'roofs.json' : 'kentron.json'))
await city.loadStreets()

const boxes = []
signalHeads(new T.Group(), boxes, () => true)
const drawn = boxes.filter(([, , , w, h]) => h > 4 && w < 0.13).map(([x, , z]) => [x, z])
for (const c of crossingsOf(city.streets)) for (const p of c.posts) if (p) drawn.push([p.x, p.z])

const listed = []
{
  const [dx, dz, w, d, , , h] = made.boxes
  let x = 0, z = 0
  for (let i = 0; i < w.length; i++) {
    x += dx[i]
    z += dz[i]
    // As thick and as high as the mast of a traffic light, large or small, or a walk light.
    if (Math.max(w[i], d[i]) < 8 && [626, 417, 324].some((v) => Math.abs(h[i] - v) < 3)) listed.push([x / 100, z / 100])
  }
}
const beside = (list, [x, z]) => list.some(([a, b]) => Math.hypot(a - x, b - z) < 0.3)

test('No car stops at a traffic light that has moved away', () => {
  assert.ok(drawn.length > 600 && listed.length > 30)
  assert.deepEqual(listed.filter((p) => !beside(drawn, p)), [])
})

test('Cars stop at the traffic lights beside Republic Square', () => {
  const near = drawn.filter(([x, z]) => Math.hypot(x + 6150, z - 3850) < 380)
  assert.ok(near.length > 20, near.length + '')
  assert.deepEqual(near.filter(([x, z]) => !carWall(x, z, 0.93, ground(x, z)) && !city.streets.contact(x, z, 0.93, ground(x, z))), [])
})
