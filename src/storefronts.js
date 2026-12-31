import { onRegion } from './cityStream.js'
import { placeShops, visitedPlaces } from './shopSites.js'
export { placeShops, visitedPlaces }
import { elevation } from './elevation.js'
import { paint, renderer } from './engine.js'
import * as city from './streets.js'
import { streetLetters } from './shopLetters.js'
import { shopMaterial, shopShadow } from './shopMaterial.js'
import { ShopSheet } from './shopSheet.js'
import { drawSpecial } from './shopSpecial.js'
import { design, drawFront, lettersOf } from './shopFronts.js'
import { drawTerrace, planTerraces, standTerraces } from './shopTerraces.js'
import { drawStreetName, fallingSign, planStreetNames, plateWords } from './streetNames.js'
import { bring, take } from './breaking.js'

const { size } = city

// One local picture of letters and one mesh per active street tile: fronts of
// shops, tables outside and the signs with the names of the streets.
export function shopBatches() {
  const net = city.streets
  let shops, terraces, names
  function plan() {
    shops = net.detail?.fronts ?? placeShops(net)
    terraces = net.detail?.terraces ?? planTerraces(net, shops, visitedPlaces())
    names = net.detail?.plates ?? planStreetNames(net)
    standTerraces(net, terraces)
  }
  plan()
  const lettersFor = streetLetters(paint)
  // The program of the shop fronts goes with the last material that uses it, and making
  // it again costs a pause in the middle of a drive. So the last pair that was drawn stays.
  let last
  function retire(mesh) {
    const pair = [mesh.material, mesh.customDepthMaterial]
    if (last && !renderer.properties.get(mesh.material).currentProgram) return pair.forEach((m) => m.dispose())
    last?.forEach((m) => m.dispose())
    last = pair
  }
  const tiles = new Map()
  function tile({x, z}) {
    const key = Math.floor(x / size) * 2000 + Math.floor(z / size)
    if (!tiles.has(key)) tiles.set(key, {fronts: [], tables: [], signs: []})
    return tiles.get(key)
  }
  const fill = () => {
    tiles.clear()
    for (const q of shops) tile(q).fronts.push(q)
    for (const t of terraces) tile(t.shop).tables.push(t)
    for (const s of names) tile(s).signs.push(s)
  }
  if (net.detail) onRegion(current => {
    if (shops !== current.detail.fronts) plan()
    fill()
  })
  else fill()
  const batch = (i, j, group) => {
    const list = tiles.get(i * 2000 + j)
    if (!list) return
    const {fronts, tables, signs} = list
    const words = fronts.flatMap(q => lettersOf(design(q))).concat(plateWords(signs))
    const {picture, find} = lettersFor(words)
    const sheet = new ShopSheet(), loose = []
    for (const q of fronts) {
      if (q.special) drawSpecial(sheet.on(q), q, find)
      else drawFront(sheet.on(q), q, find)
    }
    for (const t of tables) drawTerrace(sheet.on(t.shop, t.base), t)
    for (const s of signs) {
      const from = sheet.position.length / 3
      drawStreetName(site => sheet.on(site, elevationOf(s)), s, find)
      loose.push([s, from, sheet.position.length / 3 - from])
    }
    if (!sheet.index.length) return picture.dispose()
    const mesh = sheet.mesh(shopMaterial(picture), shopShadow(picture))
    group.add(mesh)
    const skin = mesh.geometry
    skin.addEventListener('dispose', () => {
      picture.dispose()
      retire(mesh)
    })
    if (!loose.length) return
    bring(skin, loose.map(([s, from, count]) => fallingSign(s, elevationOf(s), { skin, from, count })))
    skin.addEventListener('dispose', () => take(skin))
  }
  // The New Year decorations hang on the same fronts, see winterStreets.js.
  return Object.defineProperty(batch, 'shops', { get: () => shops })
}
const elevationOf = (s) => (s.y ??= elevation(s.x, s.z))
