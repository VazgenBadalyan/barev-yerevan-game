// Run with Node 24. Each sample starts in a new process and measures the live
// graph, with raw inputs released as in loadStreets. No browser or network.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const map = 'public/map/kentron.json'
const roofs = 'public/map/roofs.json'
const sample = process.argv[2] === '--sample'
const dir = resolve(process.argv[sample ? 3 : 2] || '.')
const read = name => readFileSync(resolve(dir, name))
const measure = () => {
  for (let n = 0; n < 3; n++) global.gc()
  const { heapUsed, arrayBuffers } = process.memoryUsage()
  return { heapUsed, arrayBuffers }
}
if (sample) {
  const initial = measure()
  const { makeNetwork } = await import(pathToFileURL(resolve(dir, 'src/streets.js')))
  const imported = measure()
  function build() {
    const data = JSON.parse(read(map))
    const city = makeNetwork(data)
    city.officialNames = [...data.names, ...data.streetBook, ...data.gardens.map(([, en, hy]) => [en, hy])]
    for (const key of ['blocks', 'supplements', 'details', 'layouts', 'profiles', 'roads', 'paths', 'parks', 'markings', 'roadClass']) delete data[key]
    return city
  }
  const city = build()
  const built = measure()
  city.addRoofs(JSON.parse(read(roofs)))
  const roofed = measure()
  console.log(JSON.stringify({ initial, imported, built, roofed, blocks: city.blocks.length, edges: city.edges.length }))
} else {
  const git = (...args) => execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim()
  const hashes = Object.fromEntries([map, roofs].map(name => [name, createHash('sha256').update(read(name)).digest('hex')]))
  const runs = Array.from({ length: 5 }, () => JSON.parse(execFileSync(process.execPath,
    ['--expose-gc', fileURLToPath(import.meta.url), '--sample', dir], { encoding: 'utf8' })))
  const memory = (start, end, key) => {
    const values = runs.map(run => (run[end][key] - (start ? run[start][key] : 0)) / 1048576).sort((a,b) => a - b)
    const [min,,median,,max] = values.map(x => +x.toFixed(3))
    return { median, min, max }
  }
  const summary = (key) => ({
    initial: memory(null, 'initial', key), afterImport: memory(null, 'imported', key),
    importCost: memory('initial','imported',key), network: memory('imported','built',key),
    networkWithRoofs: memory('imported','roofed',key), totalIncrease: memory('initial','roofed',key),
  })
  console.log(JSON.stringify({
    commit: git('rev-parse','HEAD'), dirty: !!git('status','--porcelain','--','src','public/map'),
    node: process.version, hashes, heapMiB: summary('heapUsed'), buffersMiB: summary('arrayBuffers'), runs,
  }, null, 2))
}
