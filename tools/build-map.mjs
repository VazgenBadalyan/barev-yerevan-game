// Rebuild from the checked-in snapshot. Never fetch a replacement extract.
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkSurveys } from './check-surveys.mjs'
import { finishBuildings } from './finish-buildings.mjs'

import { wiredRoads } from './wired-roads.mjs'
import { source, entrances } from './map-snapshot.mjs'
export { source }
export const target = new URL('../public/map/kentron.json', import.meta.url)

// Some axis-aligned gate normals point along negative zero. Preserve those,
// too, so even atan2 returns exactly the same result after deserializing.
export const stringify = data => JSON.stringify(data, (_, v) => Object.is(v, -0) ? JSON.rawJSON('-0') : v)
export function buildMap(raw = source, doors = entrances) {
  const read = url => JSON.parse(readFileSync(url))
  const map = finishBuildings(read(raw), undefined, read(doors))
  checkSurveys(map, doors)
  return stringify(map)
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const extend = process.argv.includes('--extension')
  const folder = new URL('../work/kentron/expansion/', import.meta.url)
  const raw = extend ? new URL('reconciled.json', folder) : source
  const doors = extend ? new URL('entrances.json', folder) : entrances
  const output = buildMap(raw, doors)
  const wires = wiredRoads(JSON.parse(output).roads)
  if (extend) {
    copyFileSync(raw, source)
    copyFileSync(doors, entrances)
  }
  writeFileSync(target, output)
  writeFileSync(new URL('../src/streetFurnitureWires.json', import.meta.url), JSON.stringify(wires)+'\n')
}
