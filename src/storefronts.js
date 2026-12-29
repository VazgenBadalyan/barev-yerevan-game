import { onRegion } from './cityStream.js'
import { placeShops, visitedPlaces } from './shopSites.js'
export { placeShops, visitedPlaces }
import { elevation } from './elevation.js'
import { paint } from './engine.js'
import * as city from './streets.js'
import { letterSheet } from './shopLetters.js'
import { shopMaterial, shopShadow } from './shopMaterial.js'
import { ShopSheet } from './shopSheet.js'
import { drawSpecial } from './shopSpecial.js'
import { design, drawFront, lettersOf } from './shopFronts.js'
import { drawTerrace, planTerraces, standTerraces } from './shopTerraces.js'
import { drawStreetName, fallingSign, planStreetNames, plateWords } from './streetNames.js'
import { bring, take } from './breaking.js'

const { size } = city

// One picture of letters for the city and one mesh per street tile: fronts of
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
  const letters = letterSheet(net.cues?.letters ?? shops.flatMap(q => lettersOf(design(q))).concat(plateWords(names)), paint)
  const material = shopMaterial(letters.picture),
    shadow = shopShadow(letters.picture)
  const tiles = new Map()
  const put = (x, z, draw) => {
    const key = Math.floor(x / size) * 2000 + Math.floor(z / size)
    if (!tiles.has(key)) tiles.set(key, [])
    tiles.get(key).push(draw)
  }
  const fill = () => {
    tiles.clear()
    for (const q of shops) put(q.x, q.z, (sheet) => (q.special ? drawSpecial(sheet.on(q), q, letters.find) : drawFront(sheet.on(q), q, letters.find)))
    for (const t of terraces) put(t.shop.x, t.shop.z, (sheet) => drawTerrace(sheet.on(t.shop, t.base), t))
    // The signs with the names of streets can be knocked over, so each says which corners it has.
    for (const s of names) put(s.x, s.z, (sheet, loose) => {
      const from = sheet.position.length / 3
      drawStreetName((site) => sheet.on(site, elevationOf(s)), s, letters.find)
      loose.push([s, from, sheet.position.length / 3 - from])
    })
  }
  if (net.detail) onRegion(current => {
    if (shops !== current.detail.fronts) plan()
    fill()
  })
  else fill()
  const batch = (i, j, group) => {
    const list = tiles.get(i * 2000 + j)
    if (!list) return
    const sheet = new ShopSheet(),
      loose = []
    for (const draw of list) draw(sheet, loose)
    const mesh = sheet.mesh(material, shadow)
    if (mesh) group.add(mesh)
    if (!loose.length) return
    const skin = mesh.geometry
    bring(skin, loose.map(([s, from, count]) => fallingSign(s, elevationOf(s), { skin, from, count })))
    skin.addEventListener('dispose', () => take(skin))
  }
  // The New Year decorations hang on the same fronts, see winterStreets.js.
  return Object.defineProperty(batch, 'shops', { get: () => shops })
}
const elevationOf = (s) => (s.y ??= elevation(s.x, s.z))
