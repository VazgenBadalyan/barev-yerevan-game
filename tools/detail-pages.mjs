import { workSites } from '../src/missingHouses.js'
// Resolve single ownership of walls against the complete city, before
// partitioning. A street may name houses on opposite sides of a page edge.
import { readdirSync } from 'node:fs'
import { accept, reset, survey } from '../src/living/plan.js'
import { placeShops, visitedPlaces } from '../src/shopSites.js'
import { design, lettersOf } from '../src/shopFronts.js'
import { planStreetNames, plateWords } from '../src/streetNames.js'
import { planTerraces } from '../src/shopTerraces.js'
import { frame } from '../src/sites.js'
import { size } from '../src/streets.js'

export async function streetPages(net) {
  const directory = new URL('../src/living/streets/', import.meta.url)
  const living = [], parking = []
  reset()
  for (const file of readdirSync(directory).sort()) {
    if (!file.endsWith('.js') || file === 'example.js') continue
    const name = file.slice(0, -3)
    const module = await import(new URL(file, directory))
    const s = survey(name, module, net)
    accept(s)
    net.registerSite(frame(0, 0, 0), s.solids)
    const walls = Array.from(s.walls, ([key, {b, k, left, right}]) => [key, {b:{id:b.id}, k, left, right}])
    const pieces = s.pieces.map(({key, walls}) => [key, walls])
    const { covers, trees, doors, solids, lanterns, clear, cars } = s
    const points = []
    for (const [key] of pieces) {
      const i = Math.round(key / 2000), j = key - i * 2000
      points.push([i * size, j * size], [(i+1)*size, (j+1)*size])
    }
    for (const {from, to} of clear) points.push(from, to)
    for (const {x, z} of [...doors, ...solids, ...cars]) points.push([x,z])
    for (const [x,z] of [...trees, ...lanterns]) points.push([x,z])
    for (const [, {left, right}] of walls) points.push([left.x,left.z],[right.x,right.z])
    const xs = points.map(p=>p[0]), zs = points.map(p=>p[1])
    const box = [Math.min(...xs)-20,Math.min(...zs)-20,Math.max(...xs)+20,Math.max(...zs)+20]
    if (!box.every(Number.isFinite)) throw Error('Invalid street limits for '+name)
    living.push({box, row:{name, walls, covers, pieces, trees, doors, solids, lanterns, clear}})
    parking.push(...cars)
  }
  const fronts = placeShops(net)
  const terraces = planTerraces(net, fronts, visitedPlaces())
  const plates = planStreetNames(net)
  const words = fronts.flatMap(q => lettersOf(design(q))).concat(plateWords(plates))
  const letters = [...new Map(words.map(word=>[JSON.stringify(word),word])).values()]
  reset()
  // A crane's sweep depends on neighbouring buildings. Settle it using
  // the full survey, then keep each site and its fences in the same page.
  const works = workSites.map(row => {
    const points = [...row.rings,...row.yards].flatMap(q=>q.pts)
    const xs = points.map(p=>p.x), zs = points.map(p=>p.z)
    return { row, box:[Math.min(...xs)-40,Math.min(...zs)-40,Math.max(...xs)+40,Math.max(...zs)+40] }
  })
  return { living, works, fronts, terraces, plates, letters, parking }
}
