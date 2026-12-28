import { museumShops } from './museumPlan.js'
import { centreShops } from './centrePlan.js'
import { eastShops } from './eastPlan.js'
import { westShops } from './kondPlan.js'
import { southShops } from './stationPlan.js'
import { counters as crossCounters } from './crossroadsPlan.js'
import { aramCounters } from './aramPlan.js'
import { upperCounters } from './upperPlan.js'
import { customWindow } from './mashtotsPlan.js'
import { customStores } from './oldTownPlan.js'
import { civicIds } from './civicPlan.js'
import { shopsByHand, barSign } from './saryanStairPlan.js'
import { facades, abovyanHeights } from './republicPlan.js'
import { northBuildings } from './northPlan.js'

import extras from './dailyShops.json' with { type: 'json' }
import openPlaces from './openPlaces.json' with { type: 'json' }

export const archedDress = (id, name) => id === 473403654 && name === 'Asantore Dress'

// Leave the passage at Mher Mkrtchyan 10 clear. The sign spans the
// neighbouring bay on the same straight wall, offset from the door.
export function shopBay(line) {
  // The Aram-facing return at No. 30 has vents and three narrow windows.
  // Keep the shop on the side entrance, clear of the two compressors.
  if (line[0] === 532825047 && line[8] === 'Andrew')
    return [line[0], -3432, 4045, 0.7263, 0.6874, 4.03, 0.49, ...line.slice(7)]
  // The bar above the Saryan steps: its closed side starts behind the terrace.
  if (line[0] === 1050240946 && line[8] === 'Big Chef') return [line[0], ...barSign, ...line.slice(3, 5), 6, ...line.slice(6)]
  if (line[0] !== 284419364 || line[1] !== -2434 || line[2] !== 11172) return line
  const bay = line.slice()
  bay[1] = -2402
  bay[2] = 11154
  bay[5] = 5.188
  return bay
}
export function streetSigns(shops) {
  const counters = [
    ...upperCounters,
    ...aramCounters,
    ...crossCounters,
    ...southShops,
    ...westShops,
    ...eastShops,
    ...centreShops,
    ...museumShops,
  ]
  return shops.map(shopBay).filter(
    ([id, x, z, , , , , , title]) =>
      !(id === 1015155509 && title === 'Lahmajun Gaidz') &&
      !(id === 470727771 && title === 'Minas') &&
      !customWindow(id, x / 10, z / 10) &&
      !counters.some((q) => q.id === id && Math.hypot(q.x - x / 10, q.z - z / 10) < 0.36) &&
      // Tawouk's small orange sign and its two windows are built into the street wall.
      !(id === 464941052 && title === 'Թաուկ') &&
      // The Isakov bakery now models both returns of the shop.
      id !== 442659080 &&
      !(id === 32804175 && title === 'Լավաշ') &&
      !customStores.has(id) &&
      (!civicIds.has(id) || shopsByHand.has(id)) &&
      !facades.has(id) &&
      !abovyanHeights.has(id) &&
      !northBuildings.has(id),
  )
}

// Always reserve the same walls in the door and shop passes.
export const dailySigns = streetSigns(extras)
// More real shops, from Overture Maps. Same rows, see tools/openPlaces.py.
export const streetExtras = dailySigns.concat(streetSigns(openPlaces))
