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
