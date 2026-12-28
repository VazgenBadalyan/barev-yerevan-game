// What the tests and tools/house.mjs know about facts. Not part of the game.
import { readdirSync } from 'node:fs'
import { openBuzand } from '../buzandFronts.js'
import { shadeId } from '../abovyanWalk.js'
import { bankId } from '../evocaPlan.js'
import { arcadeBlock } from '../sites.js'
import { fixed } from '../living/plan.js'
import { designs as stalin } from '../types/stalinPlan.js'
import { designs as soviet } from '../types/sovietPlan.js'
import { towerDesigns as tower } from '../types/towerPlan.js'
import { designs as low } from '../types/lowPlan.js'
import { goods, shopWords } from './index.js'

// "guest" is what tuff houses get beside a front by another hand.
export const designs = {
  stalin: Object.keys(stalin).filter((n) => n !== 'guest'),
  soviet,
  tower,
  low: [...low, 'hall'],
}
export const roofs = ['flat', 'hipped', 'gabled', 'pyramidal']
export const materials = [
  'tuff', 'stone', 'limestone', 'sandstone', 'plaster', 'concrete', 'cement_block', 'brick', 'metal', 'wood', 'glass',
]
// A building that does not ask housefronts.js how to look. A fact about it would
// change its height or colour from far away and nothing in the street.
export function ownModel(b) {
  const why = fixed(b)
  if (why) return why
  if (b.id === bankId) return 'the bank of evocaFront.js'
  if (b.id === arcadeBlock) return 'the block with the arcade (kentron.js)'
  if (shadeId(b.id) || openBuzand(b.id)) return 'an open structure without ordinary walls'
}
// Walls that src/living draws itself: name of the building or its number -> walls,
// an empty list means all of them.
export async function livingWalls() {
  const found = new Map(),
    dir = new URL('../living/streets/', import.meta.url)
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'example.js'))
    for (const [name, ...walls] of (await import(new URL(file, dir))).takes ?? [])
      found.set(String(name), { file, walls: [...(found.get(String(name))?.walls ?? []), ...walls] })
  return found
}

const colour = (v) => Number.isInteger(v) && v >= 0 && v <= 0xffffff
const fields = new Set([
  'wall', 'material', 'floors', 'height', 'type', 'design', 'trim', 'base', 'surface', 'roof', 'roofColor', 'shops', 'source',
])
// Everything that is wrong with one fact, in words. b is the building with the
// fact applied, type the type that draws it.
export function faults(fact, b, type) {
  const out = [],
    own = ownModel(b)
  if (own) out.push('has no effect, this is ' + own + '. Remove it')
  for (const k in fact) if (!fields.has(k)) out.push(`there is no field "${k}"`)
  for (const k of ['wall', 'trim', 'base', 'roofColor']) if (fact[k] != null && !colour(fact[k])) out.push(`${k} is not a colour like 0xd9b09c`)
  if (fact.type != null && !designs[fact.type]) out.push(`there is no type "${fact.type}", only ${Object.keys(designs).join(', ')}`)
  if (fact.design != null) {
    if (!fact.type) out.push('a design needs a type as well')
    else if (designs[fact.type] && !designs[fact.type].includes(fact.design)) out.push(`${fact.type} has no design "${fact.design}", only ${designs[fact.type].join(', ')}`)
  }
  for (const k of ['trim', 'base', 'surface']) if (fact[k] != null && !fact.type) out.push(k + ' needs a type as well')
  if (fact.base != null && fact.type === 'soviet') out.push('soviet houses have no base colour')
  if (fact.surface != null && !(fact.surface >= 32 && fact.surface < 48)) out.push('surface is a wall number from 32 to 47, see the table in src/houseFacts/README.md')
  if (fact.roof != null && !roofs.includes(fact.roof)) out.push(`roof is one of ${roofs.join(', ')}`)
  if (fact.material != null && !materials.includes(fact.material)) out.push(`material is one of ${materials.join(', ')}`)
  if (fact.floors != null && !(Number.isInteger(fact.floors) && fact.floors >= 1 && fact.floors <= 40)) out.push('floors is a whole number from 1 to 40')
  if (fact.height != null || fact.floors != null) {
    const one = b.h / (fact.floors ?? b.profile.floors)
    if (fact.height != null && !(fact.height > 2 && fact.height < 160)) out.push('height is in metres')
    else if (Number.isFinite(one) && fact.floors && (one < 2.4 || one > 5.5)) out.push(`${b.h} m for ${fact.floors} floors is ${one.toFixed(1)} m each, 2.4 to 5.5 is possible`)
  }
  if (fact.shops != null) {
    if (!Array.isArray(fact.shops)) out.push('shops is a list')
    else {
      if (type !== 'stalin' && type !== 'soviet') out.push(`shops work for the types stalin and soviet, this house is ${type ?? 'something else'}`)
      for (const s of fact.shops) {
        if (!(s.from >= 0 && s.to <= 1 && s.from < s.to)) out.push('a shop needs from and to between 0 and 1')
        if (s.word != null && !(s.word in shopWords)) out.push(`there is no shop word "${s.word}", only ${Object.keys(shopWords).join(' ')}`)
        if (s.goods != null && !(s.goods in goods)) out.push(`there are no goods "${s.goods}", only ${Object.keys(goods).join(' ')}`)
        if (s.edge != null && !b.pts[s.edge]) out.push(`there is no wall ${s.edge}, the house has 0 to ${b.pts.length - 1}`)
      }
    }
  }
  return out
}
