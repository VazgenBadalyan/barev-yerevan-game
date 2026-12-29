import { readFileSync, readdirSync } from 'node:fs'
import { entrances } from './map-snapshot.mjs'

export function buildingKeys(data) {
  return new Set([...data.blocks, ...data.supplements].map(([id,,[x,z]]) => [id,x,z].join(',')))
}

// Include literal keys in the hand-authored plans and walking targets as well
// as the survey dictionaries. A source way can be split into multiple parts.
export function checkKeys(keys, text, name) {
  let count = 0
  for (const [, raw] of text.matchAll(/['"`](-?\d{4,}[,:]-?\d+[,:]-?\d+)['"`]/g)) {
    if (!keys.has(raw.replaceAll(':', ','))) throw Error(name+' refers to missing building part '+raw)
    ++count
  }
  return count
}
export function checkSurveys(data, doors = entrances) {
  const keys = buildingKeys(data)
  let checked = 0
  for (const dir of ['../src/', './surveys/']) {
    const root = new URL(dir, import.meta.url)
    for (const file of readdirSync(root)) {
      if (!/\.(js|json)$/.test(file)) continue
      // Road cuts move a few entrance keys. Check the actual input to the
      // compiler. The unchanged two-district survey still runs on its own map.
      const url = file === 'entranceSurvey.json' && doors ? doors : new URL(file,root)
      checked += checkKeys(keys, readFileSync(url,'utf8'), file)
    }
  }
  const roofs = new URL('../public/map/roofs.json', import.meta.url)
  checked += checkKeys(keys, readFileSync(roofs,'utf8'), 'roofs.json')
  const ids = new Set(data.blocks.map(b => b[0]))
  const plots = new URL('../src/cascadePlots.json', import.meta.url)
  for (const id of Object.keys(JSON.parse(readFileSync(plots)))) {
    if (!ids.has(+id)) throw Error('Cascade survey refers to missing building '+id)
    ++checked
  }
  return checked
}
