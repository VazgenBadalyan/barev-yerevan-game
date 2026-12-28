import { bakeryRow } from './moskovyanLane.js'
import { shopAlignment } from './shopAlignment.js'
import { streetSigns, streetExtras, archedDress } from './shopPlan.js'
import { shopColor } from './dailyShops.js'
import { shopTaken } from './living/plan.js'
import { elevation } from './elevation.js'
import { paint } from './engine.js'
import * as city from './streets.js'
import { letterSheet } from './shopLetters.js'
import { shopMaterial, shopShadow } from './shopMaterial.js'
import { ShopSheet } from './shopSheet.js'
import { drawSpecial, specialOf } from './shopSpecial.js'
import { design, drawFront, lettersOf } from './shopFronts.js'
import { drawTerrace, planTerraces, standTerraces } from './shopTerraces.js'
import { drawStreetName, fallingSign, planStreetNames, plateWords } from './streetNames.js'
import { bring, take } from './breaking.js'

const { east, south, size } = city
// Every signed shop of the map with its place on the wall, ready to draw.
export function placeShops(net) {
  // The inferred shop centre on Paronyan overlaps all three oil bays.
  // Preserve its map record. Draw the photographed doors in paronyanRow.
  // At Pushkin 38 an inferred storefront would cover the memorial plaque.
  // At 34A the original shop pin gets its own grilles and two signboards.
  const signs = streetSigns(net.data.shops).concat(streetExtras)
    .filter(([id]) => id !== 1193176060 && id !== 168367696 && id !== bakeryRow)
    .filter((line) => !shopTaken(line))
  const offsetFromWall = shopAlignment(net.blocks, signs)
  return signs.map(([id, X, Z, nx, nz, w, d, kind, name, role, node]) => {
    const seed = (id + Math.abs(X) * 3 + Math.abs(Z) * 17) % 10007
    let accent = role ? shopColor(role, name) : null
    if (id === 416540117 && name === 'Նոյան Տապան') kind = 18
    if (id === 218664808 && name === 'նեքստ') {
      // Align the sign with the two middle bays between the poster cases.
      X = -5961
      Z = 4937
      name = 'next'
      w = 6.48
      d = 0.25
      accent = '#18181c'
    }
    if ((id === 218664806 || id === 532546013) && ['Մայ Բրենդ', 'My brand'].includes(name)) {
      name = 'M Y   B R A N D'
      accent = '#18181c'
    }
    // Leave room for the long restaurant arcade along this shared frontage.
    if (id === 32804175 && name === 'ՄԱՏՏԵՐԻԵԼ') {
      X += 27
      Z += 26
      w = 2.96
    }
    const forward = offsetFromWall(id, east + X / 10, south + Z / 10, nx, nz, w)
    return {
      id, x: east + 0.1 * X + nx * forward, z: south + 0.1 * Z + nz * forward,
      nx, nz, w, d, kind, name, role: role || '', node, seed, accent,
      special: specialOf(id, node, name, archedDress(id, name)),
    }
  })
}
// Where visitors are put on their feet. No table may stand there.
export function visitedPlaces(places = city) {
  const list = []
  for (const value of Object.values(places))
    if (Array.isArray(value)) for (const q of value) if (q && Number.isFinite(q.x) && Number.isFinite(q.z)) list.push(q, ...(q.cafe?.x ? [q.cafe] : []))
  return list
}

// One picture of letters for the city and one mesh per street tile: fronts of
// shops, tables outside and the signs with the names of the streets.
export function shopBatches() {
  const net = city.streets,
    shops = placeShops(net),
    terraces = planTerraces(net, shops, visitedPlaces()),
    names = planStreetNames(net)
  standTerraces(net, terraces)
  const letters = letterSheet(shops.flatMap((q) => lettersOf(design(q))).concat(plateWords(names)), paint)
  const material = shopMaterial(letters.picture),
    shadow = shopShadow(letters.picture)
  const tiles = new Map()
  const put = (x, z, draw) => {
    const key = Math.floor(x / size) * 2000 + Math.floor(z / size)
    if (!tiles.has(key)) tiles.set(key, [])
    tiles.get(key).push(draw)
  }
  for (const q of shops) put(q.x, q.z, (sheet) => (q.special ? drawSpecial(sheet.on(q), q, letters.find) : drawFront(sheet.on(q), q, letters.find)))
  for (const t of terraces) put(t.shop.x, t.shop.z, (sheet) => drawTerrace(sheet.on(t.shop, t.base), t))
  // The signs with the names of streets can be knocked over, so each says which corners it has.
  for (const s of names) put(s.x, s.z, (sheet, loose) => {
    const from = sheet.position.length / 3
    drawStreetName((site) => sheet.on(site, elevationOf(s)), s, letters.find)
    loose.push([s, from, sheet.position.length / 3 - from])
  })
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
  return Object.assign(batch, { shops })
}
const elevationOf = (s) => (s.y ??= elevation(s.x, s.z))
