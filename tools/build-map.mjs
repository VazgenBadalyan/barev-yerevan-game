// Rebuild from the checked-in snapshot. Never fetch a replacement extract.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkSurveys } from './check-surveys.mjs'
import { finishBuildings } from './finish-buildings.mjs'

export const source = new URL('./map-source/kentron.json', import.meta.url)
export const target = new URL('../public/map/kentron.json', import.meta.url)

// Some axis-aligned gate normals point along negative zero. Preserve those,
// too, so even atan2 returns exactly the same result after deserializing.
export const stringify = data => JSON.stringify(data, (_, v) => Object.is(v, -0) ? JSON.rawJSON('-0') : v)
export function buildExtension() {
  const folder = new URL('../work/kentron/expansion/', import.meta.url)
  const entrances = new URL('entrances.json', folder)
  const read = url => JSON.parse(readFileSync(url))
  const map = finishBuildings(read(new URL('reconciled.json', folder)), undefined, read(entrances))
  checkSurveys(map, entrances)
  return stringify(map)
}
export function buildMap() {
  const map = finishBuildings(JSON.parse(readFileSync(source)))
  checkSurveys(map)
  return stringify(map)
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(target, process.argv.includes('--extension') ? buildExtension() : buildMap())
}
