import { bakeryRow } from './moskovyanLane.js'
import { shopAlignment } from './shopAlignment.js'
import { streetSigns, streetExtras, archedDress } from './shopPlan.js'
import { shopColor } from './dailyShops.js'
import { shopTaken } from './living/plan.js'
import * as city from './streets.js'
import { specialOf } from './shopSpecial.js'

const { east, south } = city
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
