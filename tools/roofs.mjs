// node tools/roofs.mjs : divides the roof studies in two. The game brings the ones that
// can be seen from the first square. The others arrive in a file of their own once the
// city stands, see loadRoofs in src/streets.js. Run it again after changing either file.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { civicIds } from '../src/civicPlan.js'
import { atTheStart } from '../src/roofRange.js'

const here = (path) => fileURLToPath(new URL('../' + path, import.meta.url))
export const files = ['src/earlierRoofs.json', 'public/map/roofs.json']
const entries = (path) => {
  try {
    return Object.entries(JSON.parse(readFileSync(here(path))))
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}
export const near = (key) => {
  const [id, x, z] = key.split(',').map(Number)
  return civicIds.has(id) || atTheStart(x / 10, z / 10)
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const all = new Map(files.flatMap(entries))
  const write = (path, list) =>
    writeFileSync(here(path), '{\n' + list.map(([key, roof]) => JSON.stringify(key) + ':' + JSON.stringify(roof)).join(',\n') + '\n}\n')
  const kept = [...all].filter(([key]) => near(key))
  write(files[0], kept)
  write(files[1], [...all].filter(([key]) => !near(key)))
  console.log(kept.length, 'of', all.size, 'roofs come with the game')
}
