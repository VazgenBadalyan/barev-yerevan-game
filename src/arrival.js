import { readSpot } from './wishLink.js'
import { onAragats } from './aragatsSpot.js'
import pins from './cardPins.json' with {type:'json'}
import { yard, hill, onStreetMap, savedApartment, entrance } from './sites.js'
import { overlook } from './republicPlan.js'
import { komitas } from './komitasPlan.js'
import { waitingSpot } from './sameSpot.js'

// Decide this before requesting geometry. Reading a crash recovery point must
// leave the one-shot record intact until game() has restored the whole visit.
export function arrivalSite(location, page, starts, plotKey) {
  const back = waitingSpot(page)
  if (savedApartment(back)) return entrance
  if (back && onStreetMap(back.x, back.z) && !onAragats(back)) return {x:back.x,z:back.z}
  const params=new URLSearchParams(location.search)
  const start=params.get('start')
  if (start==='wish' || start==='card') {
    const pin=start==='card'?pins.find(([id])=>id===params.get('card')):null
    const q=pin?{x:pin[1],z:pin[2]}:readSpot((params.get('at')||'').split(','))
    if(q && onStreetMap(q.x, q.z) && !onAragats(q))return {x:q.x,z:q.z}
  }
  if (starts && Object.hasOwn(starts,start)) {
    const [x,z]=starts[start]
    return {x,z}
  }
  if (start==='adonts') return yard.world(208,114.12)
  if (start==='yeraz' || start==='yeraz-courts') return yard.world(188,72)
  if (start==='komitas') return komitas[2].lookout
  if (start==='plot') {
    const key=(plotKey ?? params.get('plot'))?.split(',').map(Number)
    if (key?.length===3 && key.every(Number.isFinite)) return {x:-6000+key[1]/10,z:3000+key[2]/10}
  }
  if (start==='limone') return hill.world(-19.8,64)
  if (start==='story' || start==='descent') return hill.origin
  if (start==='obelisk')return {x:-5950,z:1976}
  if (start==='divers')return hill.world(-1,-235)
  if (start==='upper')return hill.world(-21.95,-292)
  if (start==='brusov-wing')return {x:-6321,z:2806}
  return overlook
}
