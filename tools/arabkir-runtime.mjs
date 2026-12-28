// Read exactly what the simulation receives, including the second roof pass,
// custom roadside buildings and suppressed duplicate outlines.
import { readFileSync } from 'node:fs'
import { makeNetwork, east, south } from '../src/streets.js'
import { yard } from '../src/sites.js'
import { doubled, houseAt } from '../src/yerazPlan.js'
import { courtVisit } from '../src/courtAccess.js'
import { plotId, plotVisit } from '../src/plotVisit.js'
const map = name => JSON.parse(readFileSync(new URL('../public/map/'+name+'.json',import.meta.url)))
const city = makeNetwork(map('kentron'))
city.addRoofs(map('roofs'))
const ids = new Set(JSON.parse(readFileSync(0)))
const localRing = ring => ring.map(([u,v]) => {
  const p = yard.world(u,v)
  return [+(p.x-east).toFixed(3), +(p.z-south).toFixed(3)]
})
const records = city.blocks.filter(b=>ids.has(b.id)).map(b=>{
  const p=b.profile ?? {}
  const house=houseAt.get(b.id)
  const plot=plotId(b,east,south)
  const visit=!doubled.has(b.id) && !!(courtVisit(b,plot,east,south) ?? plotVisit(city,b))
  return {
    roofRings:house?.roof?.sections.map(s=>localRing(s.ring)),
    sections:house?.roof?.sections?.map(s=>[s.id,s.floors,s.h]),
    fact:b.fact && {source:b.fact.source, floors:b.fact.floors, type:b.fact.type, design:b.fact.design},
    study:p.court?.floors, id:b.id, plot, visit, height:b.h, floors:p.floors, estimate:p.estimate,
    street:p.en || p.hy, number:p.number, entrance:!!(p.pin || p.entrances?.length || house?.portals.length),
    // Only export recorded thresholds. The generated middle of an
    // unmarked frontage is not evidence that a door is there.
    thresholds:(p.entrances ?? (p.pin && p.door ? [p.door] : [])).map(q=>
      [+(q.x-east).toFixed(2),+(q.z-south).toFixed(2)]),
    roof:p.roof || (b.earlierRoof || b.roofSurvey ? 'survey' : ''),
    model:doubled.has(b.id)?'alias':house?'Yeraz':b.curb?'kerb site':'block',
    points:b.pts.map(p=>[+(p.x-east).toFixed(3),+(p.z-south).toFixed(3)]),
    base:b.upperWing?.base,
    towers:b.upperWing?.towers?.map(t=>({name:t.name,levels:t.levels,height:t.height,
      ring:t.pts.map(p=>[+(p.x-east).toFixed(3),+(p.z-south).toFixed(3)])})),
    upper:b.upperWing?.pts?.map(p=>[+(p.x-east).toFixed(3),+(p.z-south).toFixed(3)]),
    inner:b.courts?.map(c=>c.pts.map(p=>[+(p.x-east).toFixed(3),+(p.z-south).toFixed(3)])),
    courts:b.courts?.length || (house?.garden ? 1 : 0)
  }
})
process.stdout.write(JSON.stringify(records))
