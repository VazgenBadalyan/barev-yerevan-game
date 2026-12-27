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
// The roof seen from the air stays, unless the fact names another shape.
export function attachFact(building, fact) {
  building.fact = fact
  if (fact.roof) {
    delete building.roofSurvey
    delete building.earlierRoof
    delete building.profile.roofLevel
  }
  if (fact.roofColor == null) return
  for (const k of ['roofSurvey', 'earlierRoof'])
    if (building[k]) building[k] = building[k].map((v, i) => (i === 1 ? fact.roofColor : i === 8 ? [] : v))
}

// Numbers of the wall material, see facadeMaterial.js.
const surfaces = {
  tuff: 32, sandstone: 32, stone: 33, limestone: 34, concrete: 37, plaster: 36, cement_block: 39, brick: 41, bricks: 41,
  metal: 42, metal_plates: 42, wood: 43,
}
export const surfaceOf = (fact) => fact?.surface ?? surfaces[fact?.material]

// Plain words a shop may carry, and what stands behind its glass: 12 to 20 are
// the pictures of src/shopSheet.js, 57 to 63 the single trades of src/shopGlass.js,
// 0 is dark glass.
export const goods = {
  coffee: 12, bread: 13, restaurant: 14, menswear: 15, clothes: 16, bags: 17, books: 18, jewellery: 19, phones: 20, glass: 0,
  pharmacy: 57, flowers: 58, fruit: 59, optics: 60, beauty: 61, bank: 62, grocery: 63,
}
export const shopWords = {
  ՍՈՒՐՃ: 'coffee', COFFEE: 'coffee', ՍՐՃԱՐԱՆ: 'coffee', КАФЕ: 'restaurant', ՌԵՍՏՈՐԱՆ: 'restaurant', ՀԱՑ: 'bread',
  ՀԱԳՈՒՍՏ: 'clothes', ԿՈՇԻԿ: 'bags', ԳՐԱՏՈՒՆ: 'books', ՈՍԿԻ: 'jewellery', ՀԵՌԱԽՈՍ: 'phones', ԽԱՆՈՒԹ: 'grocery',
  ԴԵՂԱՏՈՒՆ: 'pharmacy', АПТЕКА: 'pharmacy', ՎԱՐՍԱՎԻՐԱՆՈՑ: 'beauty', ԾԱՂԻԿՆԵՐ: 'flowers', ՕՊՏԻԿԱ: 'optics', ՄՐԳԵՐ: 'fruit',
  ԲԱՆԿ: 'bank',
}
export const goodsOf = (shop) => goods[shop.goods] ?? goods[shopWords[shop.word]] ?? 0
// The shops a fact puts on wall k, or null when it says nothing about shops and
// the type may choose by itself. An empty list means: no shops here.
export const shopsOn = ({ fact, profile }, k) => fact?.shops?.filter((s) => (s.edge ?? profile.front) === k) ?? null
// Which of them takes a bay of the wall, both from 0 to 1, left to right.
export const shopAt = (list, from, to) =>
  list.find((s) => Math.min(to, s.to) - Math.max(from, s.from) >= Math.min(to - from, s.to - s.from) * 0.5)
