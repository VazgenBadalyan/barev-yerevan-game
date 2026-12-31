import { hill } from '../src/sites.js'
import { elevation } from '../src/elevation.js'
import { facades, abovyanHeights } from '../src/republicPlan.js'
import { northBuildings } from '../src/northPlan.js'
import { civicIds } from '../src/civicPlan.js'
import { east, south, size } from '../src/streets.js'

// These façades are built together on the first central visit, even when a
// traveller reaches the Opera before the Square. Only their exact rings and
// heights are needed. The regular tile still owns rendering and collision data.
export function historicOutlines(blocks) {
  return blocks.filter(({id})=>facades.has(id)||abovyanHeights.has(id)||northBuildings.has(id)
    ||id===1556397989||id===991664993).map(({id,h,pts})=>({id,h,pts}))
}

// Past the ordinary rendering grid at the Cascade and Nork lookouts, one
// low-cost shell per plot. Omit wall schedules, addresses and roof surveys.
export function farOutlines(blocks) {
  const tiles={}
  for(const b of blocks) {
    if (b.curb || b.custom || civicIds.has(b.id) || b.yardUse?.pavilion) continue
    const a=b.pts[0]
    const {x,z}=hill.local(a.x,a.z)
    const nork=a.x>east-312 && a.x<east+2350 && a.z>south-1070 && a.z<south+1440
    if (!nork && (Math.abs(x)>695 || z < -210 || z>790)) continue
    const key=Math.floor(a.x/size)*2000+Math.floor(a.z/size)
    const base=Math.max(...b.pts.map(p=>elevation(p.x,p.z)))
    const ring=b.pts.flatMap(p=>[Math.round((p.x-east)*10),Math.round((p.z-south)*10)])
    ;(tiles[key]??=[]).push([Math.round((base+b.h)*10),Math.round((base-8)*10),...ring])
  }
  return tiles
}
