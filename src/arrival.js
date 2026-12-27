import { yard, hill, inCentre } from './sites.js'
import { overlook } from './republicPlan.js'
import { komitas } from './komitasPlan.js'
import { peekSpot } from './sameSpot.js'

// Decide this before requesting geometry. Reading a crash recovery point must
// leave the one-shot record intact until game() has restored the whole visit.
export function arrivalSite(location, page) {
  const back = peekSpot(page)
  if (back && inCentre(back.x)) return {x:back.x,z:back.z}
  const params=new URLSearchParams(location.search)
  const start=params.get('start')
  if (start==='adonts') return yard.world(208,114.12)
  if (start==='yeraz' || start==='yeraz-courts') return yard.world(188,72)
  if (start==='komitas') return komitas[2].lookout
  if (start==='plot') {
    const key=params.get('plot')?.split(',').map(Number)
    if (key?.length===3 && key.every(Number.isFinite)) return {x:-6000+key[1]/10,z:3000+key[2]/10}
  }
  if (start==='story' || start==='descent') return hill.origin
  return overlook
}
