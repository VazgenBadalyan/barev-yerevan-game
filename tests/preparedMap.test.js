import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildMap, target, source } from '../tools/build-map.mjs'
import { buildingKeys, checkKeys, checkSurveys } from '../tools/check-surveys.mjs'

test('Every survey, visit and far roof still resolves to the intended part of a building', () => {
  const city = JSON.parse(readFileSync(target))
  assert.ok(checkSurveys(city) > 20000)
  const keys = buildingKeys(city)
  const [id,,[x,z]] = city.blocks[0]
  const gone = [id,x,z].join(',')
  keys.delete(gone)
  for (const key of [gone, gone.replaceAll(',', ':')]) {
    assert.throws(() => checkKeys(keys, JSON.stringify({[key]: []}), 'survey'), /missing building part/)
  }
})

test('The finished map includes all changes to the raw extract and corrections', () => {
  const snapshot = JSON.parse(readFileSync(source))
  assert.equal(snapshot.timestamp, '2026-12-16T21:21:18Z')
  const expected = buildMap()
  assert.ok(readFileSync(target, 'utf8') === expected, 'Finished map is stale. Run npm run map.')
})

test('All 361 trolleybus sections follow their roads after an expansion', async () => {
  const { wiredRoads } = await import('../tools/wired-roads.mjs')
  const { roads } = JSON.parse(readFileSync(target))
  const saved = JSON.parse(readFileSync(new URL('../src/streetFurnitureWires.json', import.meta.url)))
  assert.equal(saved.length,361)
  assert.deepEqual(wiredRoads(roads),saved)
  const reversed = roads.slice().reverse()
  assert.deepEqual(wiredRoads(reversed),saved.map(i=>roads.length-1-i).reverse())
  const missing = roads.slice()
  missing.splice(saved[0],1)
  assert.throws(()=>wiredRoads(missing),/Review trolleybus survey/)
})
