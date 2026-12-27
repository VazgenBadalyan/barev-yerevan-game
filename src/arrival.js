import { readSpot } from './wishLink.js'
import { onAragats } from './aragatsSpot.js'
import pins from './cardPins.json' with {type:'json'}
import { yard, hill, inCentre } from './sites.js'
import { overlook } from './republicPlan.js'
import { komitas } from './komitasPlan.js'
import { peekSpot } from './sameSpot.js'

// Decide this before requesting geometry. Reading a crash recovery point must
// leave the one-shot record intact until game() has restored the whole visit.
export function arrivalSite(location, page) {
  const back = peekSpot(page)
  if (back && inCentre(back.x) && !onAragats(back)) return {x:back.x,z:back.z}
  const params=new URLSearchParams(location.search)
  const start=params.get('start')
  if (start==='wish' || start==='card') {
    const pin=start==='card'?pins.find(([id])=>id===params.get('card')):null
    const q=pin?{x:pin[1],z:pin[2]}:readSpot((params.get('at')||'').split(','))
    if(q && inCentre(q.x) && !onAragats(q))return {x:q.x,z:q.z}
  }
  if (start==='adonts') return yard.world(208,114.12)
  if (start==='yeraz' || start==='yeraz-courts') return yard.world(188,72)
  if (start==='komitas') return komitas[2].lookout
  if (start==='plot') {
    const key=params.get('plot')?.split(',').map(Number)
    if (key?.length===3 && key.every(Number.isFinite)) return {x:-6000+key[1]/10,z:3000+key[2]/10}
  }
  if (['story','descent','limone'].includes(start)) return hill.origin
  if (start==='obelisk')return {x:-5950,z:1976}
  if (start==='divers' || start==='upper')return hill.world(-1,-245)
  if (start==='brusov-wing')return {x:-6321,z:2806}
  return overlook
}
