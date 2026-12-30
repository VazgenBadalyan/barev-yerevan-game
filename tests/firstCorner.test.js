import assert from 'node:assert/strict'
import test from 'node:test'
import { readdirSync, readFileSync } from 'node:fs'
import { firstCorner, firstCounts, lastFirst } from '../src/firstCorner.js'

test('The first corner of a triangle counts where the browser can do that, and nowhere else', () => {
  const said = [],
    gl = { getExtension: (name) => (said.push(name), { FIRST_VERTEX_CONVENTION_WEBGL: 0x8e4d, provokingVertexWEBGL: (q) => said.push(q) }) }
  firstCorner(gl)
  assert.equal(firstCounts, true)
  assert.deepEqual(said, ['WEBGL_provoking_vertex', 0x8e4d])
  firstCorner({ getExtension: () => null })
  assert.equal(firstCounts, false)
})

test('A turned triangle has its last corner first and still looks to the same side', () => {
  const index = lastFirst(Uint16Array.of(0, 1, 2, 7, 5, 6))
  assert.deepEqual([...index], [2, 0, 1, 6, 7, 5])
})

// The game asks for the first corner, a browser that cannot do it takes the last one. So the
// three corners of every triangle have to agree on such a value.
test('Every value that is one for a whole triangle has been looked at', () => {
  const known = {
      'animalPaint.js': 'beastStuff beastRow', // the corners differ: turned in animalHerd.js
      'carPaint.js': 'carNow carOwn carMark carIs', // one car
      'facadeMaterial.js': 'surfaceType', // one patch of a wall
      'farCity.js': 'vHouse', // one house
      'foliage.js': 'vApart', // how far a leaf is, any corner will do
      'living/materials.js': 'surface box out3', // one piece of a wall, one room, one pane
      'metroTunnel.js': 'vKind vCell', // one face of a tunnel, one piece of twelve metres: see metroCorners.test.js
      'metroYardsKit.js': 'vKind', // one face beside the open line: see metroCorners.test.js
      'metroRailsKit.js': 'railMark railCar', // one face of the open metro line, one car of a train
      'shopMaterial.js': 'shopPart', // one shop front
      'yardLife.js': 'yardKind', // one thing in a yard
    },
    found = {},
    folder = new URL('../src/', import.meta.url)
  for (const file of readdirSync(folder, { recursive: true }).sort()) {
    if (!file.endsWith('.js')) continue
    const names = [...readFileSync(new URL(file, folder), 'utf8').matchAll(/\bflat\s+(?:varying|in|out)\s+(?:(?:high|medium|low)p\s+)?\w+\s+([\w\s,]+);/g)].flatMap((m) => m[1].split(',').map((q) => q.trim()))
    if (names.length) found[file] = [...new Set(names)].join(' ')
  }
  assert.deepEqual(found, known, 'a new one: do the three corners of its triangles agree? See firstCorner.js')
})
