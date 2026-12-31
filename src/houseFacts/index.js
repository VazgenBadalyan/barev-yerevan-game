// Corrections to single houses, written down from photos of the real ones, by
// OpenStreetMap id. Every street has a file of its own, see README.md.
import mashtots from './mashtots.js'
import abovyan from './abovyan.js'
import tumanyan from './tumanyan.js'
import baghramyan from './baghramyan.js'
import komitas from './komitas.js'
import sayatnova from './sayatnova.js'
import tigranmets from './tigranmets.js'
import teryan from './teryan.js'
import saryan from './saryan.js'
import isakov from './isakov.js'
import arabkir from './arabkir.js'
import hills from './hills.js'
import sights from './sights.js'
import missing from './missing.js'
import lefthouses from './lefthouses.js'
import southcentre from './southcentre.js'
import eastside from './eastside.js'
import photocity from './photocity.js'
import photocentre from './photocentre.js'

export const files = {
  mashtots, abovyan, tumanyan, baghramyan, komitas, sayatnova, tigranmets, teryan, saryan, isakov, arabkir, hills,
  sights, missing, lefthouses, southcentre, eastside, photocity, photocentre,
}
const facts = new Map()
// The first file that names a house wins. The test says when there is a second.
export function add(list, over = false) {
  for (const [name, fact] of Object.entries(list)) if (over || !facts.has(name)) facts.set(name, fact)
}
for (const list of Object.values(files)) add(list)

// Some numbers belong to several outlines. Those have the first corner of the
// outline in their name as well, '217834435,2428,2068', house.mjs prints it.
export const factOf = (id, corner) =>
  facts.size ? (facts.get(id + ',' + corner[0] + ',' + corner[1]) ?? facts.get(String(id))) : undefined

// Metres from floor to floor where a fact gives the floors, but no height.
const storey = { stalin: 3.6, soviet: 3, tower: 3.2, low: 3.1 }
// Puts what the fact says into the address record and answers the height.
export function fitFact(fact, profile, height) {
  const { floors, type } = fact
  let h = fact.height ?? height
  if (floors) {
    // The height of the map stays as long as the floors fit into it.
    if (fact.height == null && (h / floors < 2.7 || h / floors > 4.4)) h = +(floors * (storey[type] ?? 3.24) + 0.85).toFixed(2)
    profile.floors = floors
    profile.estimate = 0
  }
  if (fact.wall != null) profile.wallColor = fact.wall
  if (fact.roofColor != null) profile.roofColor = fact.roofColor
  if (fact.material) profile.material = fact.material
  if (fact.roof) profile.roof = fact.roof
  return h
}
export * from '../factWalls.js'
